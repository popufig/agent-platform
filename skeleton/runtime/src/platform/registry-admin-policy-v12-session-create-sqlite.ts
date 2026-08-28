import { randomBytes } from "node:crypto";
import { lstatSync } from "node:fs";
import { isAbsolute } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { StatementSync } from "node:sqlite";

import {
  RegistryWriterErrorV12,
  encodeRegistryRandomIdV12,
} from "./registry-admin-policy-v12.ts";
import type {
  RegistryAcceptedSessionCreateHandleV12,
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedRequestContextV12,
  RegistryAuthenticatedServiceAcceptorV12,
  RegistryAuthenticatedServiceContextV12,
  RegistryCreateSessionInputV12,
  RegistryPreparedWriteResultV12,
  RegistrySessionCreateHandleAuthorityV12,
  RegistrySessionGenesisPortV12,
  RegistrySessionGenesisRequestAcceptorV12,
  RegistrySessionGenesisRequestIssuerV12,
  RegistrySessionGenesisRequestV12,
  RegistrySessionGenesisResultV12,
  RegistryVerifiedWriteHandleComparisonV12,
  RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

const objectCreate = Object.create;
const objectDefineProperty = Object.defineProperty;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetPrototypeOf = Object.getPrototypeOf;
const reflectOwnKeys = Reflect.ownKeys;
const uint8ArraySet = Uint8Array.prototype.set;
const randomBytesIntrinsic = randomBytes;
const databaseLocation = DatabaseSync.prototype.location;
const sessionGenesisConfiguredReservations = new WeakSet<object>();
const sessionGenesisFreshReservations = new WeakSet<object>();
let sessionGenesisConfiguredAdoptionCritical = false;

const INT64_MAX = 9_223_372_036_854_775_807n;
const PLATFORM_ID = /^(?:rwo_|agt_|ses_|asn_|aud_|trc_|ins_|was_|act_|cnv_)[A-Za-z0-9_-]{22}$/;

type SubjectKind = "ACTOR" | "GROUP" | "ROLE";

type SessionAdmission =
  | Readonly<{ readonly kind: "UNAUTHENTICATED"; readonly nowMs: bigint }>
  | Readonly<{ readonly kind: "FORBIDDEN"; readonly nowMs: bigint }>
  | Readonly<{ readonly kind: "INACTIVE_PARENT"; readonly nowMs: bigint }>
  | Readonly<{
      readonly kind: "AUTHORIZED";
      readonly nowMs: bigint;
      readonly authorityExpiresAtMs: bigint;
      readonly matchedSubjectKind: SubjectKind;
      readonly matchedSubjectIssuer: string;
      readonly matchedSubjectId: string;
      readonly authorizationRevision: bigint;
      readonly conversationRevision: bigint;
      readonly conversationAgentRevision: bigint;
      readonly interactionGrantRevision: bigint;
      readonly configVersion: bigint;
      readonly configurationDigest: string;
      readonly resolvedBundleDigest: string;
    }>;

interface SessionIds {
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly sessionId: string;
  readonly traceId: string;
}

interface SessionOccupancy {
  readonly operationIdCount: bigint;
  readonly assertionIdCount: bigint;
  readonly auditEventIdCount: bigint;
  readonly sessionIdCount: bigint;
  readonly traceIdCount: bigint;
}

interface SessionGraph {
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly canonicalRequestBytes: Uint8Array;
  readonly canonicalRequestDigest: Uint8Array;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly executorServicePrincipalId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
  readonly committedAtMs: bigint;
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly matchedSubjectKind: SubjectKind;
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint;
  readonly conversationAgentRevision: bigint;
  readonly interactionGrantRevision: bigint;
  readonly title: string | null;
  readonly status: "ACTIVE";
}

export interface RegistrySessionCreateWriterV12 {
  prepareCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
    operationHandle: string,
  ): Promise<RegistrySessionGenesisResultV12>;
}

export interface RegistrySessionCreateSqliteWriterFactoryInputV12 {
  readonly openFreshClassifierConnection: () => unknown;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly sessionCreateHandleAuthority: RegistrySessionCreateHandleAuthorityV12;
  readonly sessionGenesisRequestIssuer: RegistrySessionGenesisRequestIssuerV12;
  readonly sessionGenesisPort: RegistrySessionGenesisPortV12;
}

interface AuthorizedSessionGenesisRequest extends RegistrySessionGenesisRequestV12 {
  readonly servicePrincipalId: string;
  readonly matchedSubjectKind: SubjectKind;
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint;
  readonly conversationAgentRevision: bigint;
  readonly interactionGrantRevision: bigint;
  readonly registryRequestVerifier: Uint8Array;
}

export interface RegistrySessionGenesisSqliteBridgeFactoryInputV12 {
  readonly openConfiguredWriterConnection: () => unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly sessionGenesisRequestAcceptor: RegistrySessionGenesisRequestAcceptorV12;
}

export interface RegistrySessionGenesisSqliteBridgeLifetimeV12 {
  activateConfiguredWriter(): void;
  close(): void;
}

export interface RegistrySessionGenesisSqliteBridgeV12 {
  readonly sessionGenesisPort: RegistrySessionGenesisPortV12;
  readonly lifetime: RegistrySessionGenesisSqliteBridgeLifetimeV12;
}

function fail(code: RegistryWriterErrorCodeV12, message: string): never {
  throw new RegistryWriterErrorV12(code, message);
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = objectCreate(null) as Result;
  for (const entry of entries) {
    objectDefineProperty(result, entry[0], {
      value: entry[1], enumerable: true, configurable: false, writable: false,
    });
  }
  return objectFreeze(result);
}

function captureExact(
  value: unknown,
  keys: readonly string[],
  label: string,
): Record<string, unknown> {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) {
    fail("INVALID_INPUT", `${label} must be an exact data record`);
  }
  const ownKeys = reflectOwnKeys(value);
  if (ownKeys.length !== keys.length) fail("INVALID_INPUT", `${label} has an inexact shape`);
  const captured = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index]!;
    if (ownKeys[index] !== key) fail("INVALID_INPUT", `${label} has an inexact shape`);
    const descriptor = objectGetOwnPropertyDescriptor(value, key);
    if (
      descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true ||
      descriptor.configurable === true || descriptor.writable === true
    ) {
      fail("INVALID_INPUT", `${label} must use immutable enumerable data properties`);
    }
    captured[key] = descriptor.value;
  }
  return captured;
}

function captureFactory(
  value: unknown,
  keys: readonly string[],
  label: string,
): Record<string, unknown> {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) {
    throw new TypeError(`${label} must be an exact data record`);
  }
  const ownKeys = reflectOwnKeys(value);
  if (ownKeys.length !== keys.length) throw new TypeError(`${label} has an inexact shape`);
  const captured = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index]!;
    if (ownKeys[index] !== key) throw new TypeError(`${label} has an inexact shape`);
    const descriptor = objectGetOwnPropertyDescriptor(value, key);
    if (descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true) {
      throw new TypeError(`${label} must use enumerable data properties`);
    }
    captured[key] = descriptor.value;
  }
  return captured;
}

function ownBytes(value: unknown, length: number, label: string): Uint8Array {
  if (objectGetPrototypeOf(value) !== Uint8Array.prototype || (value as Uint8Array).byteLength !== length) {
    fail("INVALID_INPUT", `${label} must be an exact ${length}-byte Uint8Array`);
  }
  const source = value as Uint8Array;
  if (
    source.buffer instanceof SharedArrayBuffer ||
    (source.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    fail("INVALID_INPUT", `${label} backing store is not stable`);
  }
  const copy = new Uint8Array(length);
  try { Reflect.apply(uint8ArraySet, copy, [source]); } catch { fail("INVALID_INPUT", `${label} is detached`); }
  return copy;
}

function copyBytes(value: Uint8Array): Uint8Array {
  const result = new Uint8Array(value.byteLength);
  Reflect.apply(uint8ArraySet, result, [value]);
  return result;
}

function sameBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.byteLength !== right.byteLength) return false;
  let difference = 0;
  for (let index = 0; index < left.byteLength; index += 1) difference |= left[index]! ^ right[index]!;
  return difference === 0;
}

function bytesToHex(value: Uint8Array): string {
  let result = "";
  for (let index = 0; index < value.byteLength; index += 1) result += value[index]!.toString(16).padStart(2, "0");
  return result;
}

function hexToBytes(value: unknown, label: string): Uint8Array {
  if (typeof value !== "string" || !/^[0-9a-f]{64}$/.test(value)) {
    fail("CORRUPT_STORED_STATE", `${label} is not a canonical digest`);
  }
  const result = new Uint8Array(32);
  for (let index = 0; index < 32; index += 1) result[index] = Number.parseInt(value.slice(index * 2, index * 2 + 2), 16);
  return result;
}

function boundedText(value: unknown, minimum: number, maximum: number, label: string): string {
  if (typeof value !== "string" || value.includes("\0")) fail("INVALID_INPUT", `${label} is invalid`);
  const length = Buffer.byteLength(value, "utf8");
  if (length < minimum || length > maximum) fail("INVALID_INPUT", `${label} is outside its byte bounds`);
  return value;
}

function platformId(value: unknown, prefix: string, label: string): string {
  if (typeof value !== "string" || !PLATFORM_ID.test(value) || !value.startsWith(prefix)) {
    fail("INVALID_INPUT", `${label} is invalid`);
  }
  return value;
}

function int64(value: unknown, minimum: bigint, label: string): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    fail("CORRUPT_STORED_STATE", `${label} is outside the integer domain`);
  }
  return value;
}

function sessionInput(value: RegistryCreateSessionInputV12): RegistryCreateSessionInputV12 {
  const captured = captureExact(value, ["conversationId", "agentId", "title"], "Session-create input");
  const title = captured.title;
  if (title !== null) boundedText(title, 1, 512, "Session title");
  return exactRecord([
    ["conversationId", platformId(captured.conversationId, "cnv_", "conversation id")],
    ["agentId", platformId(captured.agentId, "agt_", "Agent id")],
    ["title", title],
  ]) as RegistryCreateSessionInputV12;
}

function captureRequest(value: RegistryAuthenticatedRequestContextV12): RegistryAuthenticatedRequestContextV12 {
  const captured = captureExact(value, [
    "orgId", "applicationId", "installationId", "authSessionId",
    "actorId", "providerIssuer", "expiresAtMs",
  ], "authenticated request context");
  return exactRecord([
    ["orgId", boundedText(captured.orgId, 1, 1_024, "organization id")],
    ["applicationId", boundedText(captured.applicationId, 1, 1_024, "application id")],
    ["installationId", platformId(captured.installationId, "ins_", "installation id")],
    ["authSessionId", platformId(captured.authSessionId, "was_", "auth session id")],
    ["actorId", platformId(captured.actorId, "act_", "actor id")],
    ["providerIssuer", boundedText(captured.providerIssuer, 1, 1_024, "provider issuer")],
    ["expiresAtMs", int64(captured.expiresAtMs, 0n, "request expiry")],
  ]) as RegistryAuthenticatedRequestContextV12;
}

function captureService(value: RegistryAuthenticatedServiceContextV12): RegistryAuthenticatedServiceContextV12 {
  const captured = captureExact(value, ["servicePrincipalId"], "authenticated service context");
  return exactRecord([
    ["servicePrincipalId", boundedText(captured.servicePrincipalId, 1, 1_024, "service principal id")],
  ]) as RegistryAuthenticatedServiceContextV12;
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function pragmaInteger(
  database: DatabaseSync,
  name:
    | "foreign_keys"
    | "recursive_triggers"
    | "ignore_check_constraints"
    | "defer_foreign_keys"
    | "trusted_schema"
    | "query_only"
    | "synchronous",
): bigint {
  const row = bigintStatement(database, `PRAGMA ${name}`).get() as Record<string, unknown> | undefined;
  const value = row?.[name];
  if (typeof value !== "bigint") throw new TypeError(`Session ${name} PRAGMA is not an integer`);
  return value;
}

function requireNodeDatabaseDriverArm(
  value: unknown,
  role: "configured writer" | "fresh classifier",
): DatabaseSync {
  if (
    typeof value !== "object" || value === null ||
    objectGetPrototypeOf(value) !== DatabaseSync.prototype
  ) {
    throw new TypeError(`Session ${role} must be an exact node:sqlite DatabaseSync`);
  }
  return value as DatabaseSync;
}

function captureDirectMainLocation(
  database: DatabaseSync,
  role: "configured writer" | "fresh classifier",
): unknown {
  let mainLocation: unknown;
  try {
    mainLocation = Reflect.apply(databaseLocation, database, ["main"]);
  } catch {
    throw new TypeError(`Session ${role} must be a direct open node:sqlite DatabaseSync`);
  }
  return mainLocation;
}

function assertExactNodeDatabasePolicy(
  database: DatabaseSync,
  mainLocation: unknown,
  role: "configured writer" | "fresh classifier",
): string {
  if (!database.isOpen || database.isTransaction) {
    throw new TypeError(`Session ${role} must be open outside a transaction`);
  }
  const databaseList = database.prepare("PRAGMA database_list").all() as Record<string, unknown>[];
  const journalMode = database.prepare("PRAGMA journal_mode").get() as Record<string, unknown> | undefined;
  const expectedQueryOnly = role === "configured writer" ? 0n : 1n;
  let exactDiskFile = false;
  if (typeof mainLocation === "string") {
    try {
      const status = lstatSync(mainLocation);
      exactDiskFile = status.isFile() && !status.isSymbolicLink();
    } catch {
      exactDiskFile = false;
    }
  }
  if (
    typeof mainLocation !== "string" || mainLocation.length === 0 || mainLocation === ":memory:" ||
    mainLocation.includes("\0") || Buffer.byteLength(mainLocation, "utf8") > 4_096 || !isAbsolute(mainLocation) ||
    !exactDiskFile ||
    databaseList.length !== 1 || databaseList[0]?.name !== "main" ||
    databaseList[0]?.file !== mainLocation || journalMode?.journal_mode !== "wal" ||
    pragmaInteger(database, "foreign_keys") !== 1n ||
    pragmaInteger(database, "recursive_triggers") !== 1n ||
    pragmaInteger(database, "ignore_check_constraints") !== 0n ||
    pragmaInteger(database, "defer_foreign_keys") !== 0n ||
    pragmaInteger(database, "trusted_schema") !== 0n ||
    pragmaInteger(database, "query_only") !== expectedQueryOnly ||
    pragmaInteger(database, "synchronous") !== 2n
  ) {
    throw new TypeError(`Session ${role} disk/main/PRAGMA policy is not exact`);
  }
  return mainLocation;
}

function reserveConfiguredWriter(opener: () => unknown): Readonly<{
  readonly database: DatabaseSync;
  readonly mainLocation: unknown;
}> {
  if (sessionGenesisConfiguredAdoptionCritical) {
    throw new TypeError("Session genesis configured writer adoption is reentrant");
  }
  sessionGenesisConfiguredAdoptionCritical = true;
  try {
    const database = requireNodeDatabaseDriverArm(
      Reflect.apply(opener, undefined, []),
      "configured writer",
    );
    if (
      sessionGenesisConfiguredReservations.has(database) ||
      sessionGenesisFreshReservations.has(database)
    ) {
      throw new TypeError("Session genesis configured writer identity is already owned");
    }
    const mainLocation = captureDirectMainLocation(database, "configured writer");
    sessionGenesisConfiguredReservations.add(database);
    return objectFreeze({ database, mainLocation });
  } finally {
    sessionGenesisConfiguredAdoptionCritical = false;
  }
}

function openFreshReadOnly(
  opener: () => unknown,
  seenConnections: WeakSet<DatabaseSync>,
  configuredWriter?: DatabaseSync,
  configuredWriterLocation?: string,
): DatabaseSync {
  let opened: unknown;
  try { opened = Reflect.apply(opener, undefined, []); }
  catch { fail("UNAVAILABLE", "Session fresh connection could not be opened"); }
  let database: DatabaseSync | undefined;
  let reserved = false;
  try {
    database = requireNodeDatabaseDriverArm(opened, "fresh classifier");
    if (
      database === configuredWriter || seenConnections.has(database) ||
      sessionGenesisConfiguredReservations.has(database) ||
      sessionGenesisFreshReservations.has(database)
    ) {
      throw new TypeError("Session fresh classifier connection is not fresh");
    }
    const mainLocation = captureDirectMainLocation(database, "fresh classifier");
    seenConnections.add(database);
    sessionGenesisFreshReservations.add(database);
    reserved = true;
    const location = assertExactNodeDatabasePolicy(
      database,
      mainLocation,
      "fresh classifier",
    );
    if (configuredWriterLocation !== undefined && location !== configuredWriterLocation) {
      throw new TypeError("Session fresh classifier main database does not match the configured writer");
    }
    return database;
  } catch (primaryError) {
    if (reserved && database !== undefined && database.isOpen) {
      try {
        database.close();
        if (database.isOpen) throw new Error("Session fresh classifier remained open after close");
      } catch (cleanupError) {
        throw new AggregateError(
          [primaryError, cleanupError],
          "Session fresh classifier adoption and cleanup both failed",
        );
      }
    }
    fail("UNAVAILABLE", "Session fresh opener returned a non-fresh connection");
  }
}

function withSnapshot<Result>(
  opener: () => unknown,
  seenConnections: WeakSet<DatabaseSync>,
  body: (database: DatabaseSync) => Result,
  configuredWriter?: DatabaseSync,
  configuredWriterLocation?: string,
): Result {
  const database = openFreshReadOnly(
    opener,
    seenConnections,
    configuredWriter,
    configuredWriterLocation,
  );
  let primary: unknown;
  try {
    database.exec("BEGIN");
    return body(database);
  } catch (error) {
    primary = error;
    throw error;
  } finally {
    const cleanup: unknown[] = [];
    if (database.isTransaction) {
      try { database.exec("ROLLBACK"); } catch (error) { cleanup.push(error); }
    }
    try {
      database.close();
      if (database.isOpen) throw new Error("Session snapshot classifier remained open after close");
    } catch (error) { cleanup.push(error); }
    if (cleanup.length > 0) {
      if (primary !== undefined) throw new AggregateError([primary, ...cleanup], "Session snapshot and cleanup failed");
      throw new AggregateError(cleanup, "Session snapshot cleanup failed");
    }
  }
}

const SESSION_ADMISSION_SQL = `WITH
  args AS MATERIALIZED (
    SELECT ? AS org_id, ? AS application_id, ? AS installation_id,
           ? AS auth_session_id, ? AS actor_id, ? AS provider_issuer,
           ? AS service_principal_id, ? AS conversation_id, ? AS agent_id
  ),
  clock AS MATERIALIZED (
    SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
  ),
  identity AS MATERIALIZED (
    SELECT clock.now_ms,
           min(auth.expires_at_ms, auth.provider_expires_at_ms) AS authority_expires_at_ms,
           auth.issuer, auth.org_id, auth.application_id, auth.installation_id,
           auth.auth_session_id, auth.actor_id
    FROM args, clock
    JOIN main.web_auth_sessions AS auth
      ON auth.org_id COLLATE BINARY = args.org_id COLLATE BINARY
     AND auth.application_id COLLATE BINARY = args.application_id COLLATE BINARY
     AND auth.installation_id COLLATE BINARY = args.installation_id COLLATE BINARY
     AND auth.auth_session_id COLLATE BINARY = args.auth_session_id COLLATE BINARY
     AND auth.actor_id COLLATE BINARY = args.actor_id COLLATE BINARY
     AND auth.issuer COLLATE BINARY = args.provider_issuer COLLATE BINARY
    JOIN main.web_application_installations AS installation
      ON installation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND installation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
     AND installation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    JOIN main.platform_actor_identities AS actor
      ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
     AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    JOIN main.platform_service_principals AS service
      ON service.service_principal_id COLLATE BINARY = args.service_principal_id COLLATE BINARY
    WHERE auth.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND auth.created_at_ms <= clock.now_ms
      AND clock.now_ms < auth.expires_at_ms
      AND clock.now_ms < auth.provider_expires_at_ms
    LIMIT 1
  ),
  conversation_state AS MATERIALIZED (
    SELECT conversation.current_revision AS conversation_revision
    FROM args, identity
    JOIN main.web_conversations AS conversation
      ON conversation.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND conversation.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND conversation.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND conversation.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
    JOIN main.web_conversation_revisions AS revision
      ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
     AND revision.revision IS conversation.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
    LIMIT 1
  ),
  membership_state AS MATERIALIZED (
    SELECT membership.current_revision AS conversation_agent_revision
    FROM args, identity, conversation_state
    JOIN main.web_conversation_agents AS membership
      ON membership.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND membership.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND membership.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND membership.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
     AND membership.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
    JOIN main.web_conversation_agent_revisions AS revision
      ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
     AND revision.revision IS membership.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
    LIMIT 1
  ),
  agent_state AS MATERIALIZED (
    SELECT agent.current_config_version AS config_version,
           configuration.configuration_digest, configuration.resolved_bundle_digest
    FROM args, identity, membership_state
    JOIN main.platform_agents AS agent
      ON agent.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND agent.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
     AND agent.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
     AND agent.current_config_version IS NOT NULL
    JOIN main.platform_agent_config_versions AS configuration
      ON configuration.org_id COLLATE BINARY = agent.org_id COLLATE BINARY
     AND configuration.agent_id COLLATE BINARY = agent.agent_id COLLATE BINARY
     AND configuration.config_version IS agent.current_config_version
    LIMIT 1
  ),
  grant_candidates AS MATERIALIZED (
    SELECT 0 AS priority, selector.subject_kind, selector.subject_issuer,
           selector.subject_id, selector.current_revision AS authorization_revision
    FROM args, identity, membership_state
    JOIN main.web_interaction_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND selector.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
     AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'SESSION_CREATE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY IS 'ACTOR' COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY IS '' COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = identity.actor_id COLLATE BINARY
    JOIN main.web_interaction_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
    UNION ALL
    SELECT CASE subject.subject_kind WHEN 'GROUP' THEN 1 ELSE 2 END,
           selector.subject_kind, selector.subject_issuer, selector.subject_id,
           selector.current_revision
    FROM args, identity, membership_state
    JOIN main.web_auth_session_subjects AS subject
      ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IN ('GROUP' COLLATE BINARY, 'ROLE' COLLATE BINARY)
    JOIN main.web_interaction_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND selector.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND selector.conversation_id COLLATE BINARY = args.conversation_id COLLATE BINARY
     AND selector.agent_id COLLATE BINARY = args.agent_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'SESSION_CREATE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY = subject.subject_kind COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY = identity.issuer COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = subject.subject_id COLLATE BINARY
    JOIN main.web_interaction_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  ),
  chosen AS MATERIALIZED (
    SELECT subject_kind, subject_issuer, subject_id, authorization_revision
    FROM grant_candidates
    ORDER BY priority, subject_issuer COLLATE BINARY, subject_id COLLATE BINARY
    LIMIT 1
  )
SELECT CASE
         WHEN identity.now_ms IS NULL THEN 'UNAUTHENTICATED'
         WHEN conversation_state.conversation_revision IS NULL THEN 'FORBIDDEN'
         WHEN membership_state.conversation_agent_revision IS NULL THEN 'FORBIDDEN'
         WHEN chosen.subject_kind IS NULL THEN 'FORBIDDEN'
         WHEN agent_state.config_version IS NULL THEN 'INACTIVE_PARENT'
         ELSE 'AUTHORIZED'
       END AS kind,
       clock.now_ms, identity.authority_expires_at_ms,
       chosen.subject_kind AS matched_subject_kind,
       chosen.subject_issuer AS matched_subject_issuer,
       chosen.subject_id AS matched_subject_id,
       chosen.authorization_revision,
       conversation_state.conversation_revision,
       membership_state.conversation_agent_revision,
       chosen.authorization_revision AS interaction_grant_revision,
       agent_state.config_version, agent_state.configuration_digest,
       agent_state.resolved_bundle_digest
FROM clock
LEFT JOIN identity ON 1 = 1
LEFT JOIN conversation_state ON 1 = 1
LEFT JOIN membership_state ON 1 = 1
LEFT JOIN chosen ON 1 = 1
LEFT JOIN agent_state ON 1 = 1`;

const SELECT_PROFILE_SQL = `SELECT registry_request_key_verifier
FROM main.web_registry_request_key_profiles
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND application_id COLLATE BINARY = ? COLLATE BINARY
  AND installation_id COLLATE BINARY = ? COLLATE BINARY`;

const SELECT_OCCUPANCY_SQL = `SELECT
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE operation_id COLLATE BINARY = ? COLLATE BINARY) AS operation_id_count,
  (SELECT count(*) FROM main.platform_actor_assertions
    WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY) AS assertion_id_count,
  (SELECT count(*) FROM main.platform_actor_audit_events
    WHERE audit_event_id COLLATE BINARY = ? COLLATE BINARY) AS audit_event_id_count,
  (SELECT count(*) FROM main.platform_sessions
    WHERE session_id COLLATE BINARY = ? COLLATE BINARY) AS session_id_count,
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE trace_id COLLATE BINARY = ? COLLATE BINARY) AS trace_id_count`;

const SELECT_GRAPH_SQL = `SELECT
  operation.operation_id, operation.org_id, operation.application_id,
  operation.installation_id, operation.auth_session_id, operation.actor_id,
  operation.canonical_request_bytes, operation.canonical_request_digest,
  operation.assertion_id, operation.audit_event_id, operation.trace_id,
  operation.executor_service_principal_id, operation.issued_at_ms,
  operation.expires_at_ms, operation.committed_at_ms,
  operation.conversation_id, operation.agent_id, operation.session_id,
  operation.config_version, operation.configuration_digest,
  operation.resolved_bundle_digest,
  assertion.matched_subject_kind, assertion.matched_subject_issuer,
  assertion.matched_subject_id, assertion.authorization_revision,
  assertion.conversation_revision, assertion.conversation_agent_revision,
  assertion.interaction_grant_revision,
  session.title, session.status,
  assertion.action AS assertion_action,
  assertion.authorization_plane,
  assertion.authorizing_action AS assertion_authorizing_action,
  audit.audit_action,
  binding.write_operation_id AS binding_operation_id
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_sessions AS session
  ON session.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND session.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND session.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
JOIN main.web_session_bindings AS binding
  ON binding.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND binding.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
 AND binding.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
 AND binding.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
 AND binding.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND binding.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY
  AND operation.authorizing_action COLLATE BINARY IS 'SESSION_CREATE' COLLATE BINARY
  AND operation.fact_kind COLLATE BINARY IS 'SESSION_BINDING' COLLATE BINARY
  AND operation.session_binding_fact_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
  AND assertion.action COLLATE BINARY IS 'SESSION_CREATE' COLLATE BINARY
  AND assertion.authorization_plane COLLATE BINARY IS 'INTERACTION' COLLATE BINARY
  AND assertion.authorizing_action COLLATE BINARY IS 'SESSION_CREATE' COLLATE BINARY
  AND assertion.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
  AND assertion.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
  AND assertion.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
  AND assertion.auth_session_id COLLATE BINARY = operation.auth_session_id COLLATE BINARY
  AND assertion.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
  AND assertion.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
  AND assertion.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
  AND assertion.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
  AND assertion.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
  AND assertion.expires_at_ms = operation.expires_at_ms
  AND assertion.created_at_ms = operation.committed_at_ms
  AND audit.audit_action COLLATE BINARY IS 'SESSION_CREATED' COLLATE BINARY
  AND audit.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
  AND audit.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
  AND audit.executor_service_principal_id COLLATE BINARY = operation.executor_service_principal_id COLLATE BINARY
  AND audit.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
  AND audit.created_at_ms = operation.committed_at_ms
  AND audit.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
  AND audit.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
  AND audit.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
  AND audit.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
  AND audit.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
  AND audit.config_version = operation.config_version
  AND audit.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
  AND audit.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY
  AND session.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
  AND session.created_config_version = operation.config_version
  AND session.created_configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
  AND session.created_resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY
  AND session.created_by_actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
  AND session.created_by_actor_assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  AND session.created_trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
  AND session.created_at_ms = operation.committed_at_ms
  AND binding.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY`;

const INSERT_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations(
  operation_id, org_id, application_id, installation_id,
  auth_session_id, actor_id, authorizing_action, fact_kind,
  canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id, executor_service_principal_id,
  issued_at_ms, expires_at_ms, committed_at_ms,
  agent_id, session_id, conversation_id,
  config_version, configuration_digest, resolved_bundle_digest,
  session_binding_fact_operation_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'SESSION_CREATE', 'SESSION_BINDING',
  ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
  ?, ?, ?, ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions(
  assertion_id, org_id, application_id, installation_id,
  auth_session_id, actor_id, write_operation_id,
  action, authorization_plane, authorizing_action,
  agent_id, session_id, conversation_id,
  matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision, conversation_revision,
  conversation_agent_revision, interaction_grant_revision,
  expected_target_revision, expected_agent_row_version,
  trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?, ?, ?,
  'SESSION_CREATE', 'INTERACTION', 'SESSION_CREATE',
  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, ?, ?, ?
)`;

const INSERT_SESSION_SQL = `INSERT INTO main.platform_sessions(
  org_id, agent_id, session_id, title, status,
  created_config_version, created_configuration_digest,
  created_resolved_bundle_digest, created_by_actor_id,
  created_by_actor_assertion_id, created_trace_id, created_at_ms
) VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events(
  audit_event_id, actor_assertion_id, write_operation_id,
  audit_action, org_id, actor_id, executor_service_principal_id,
  trace_id, created_at_ms, fact_revision,
  application_id, installation_id, conversation_id, agent_id, session_id,
  config_version, configuration_digest, resolved_bundle_digest,
  asset_version_id, asset_kind, asset_digest,
  policy_action, subject_kind, subject_issuer, subject_id, resulting_status
) VALUES (
  ?, ?, ?, 'SESSION_CREATED', ?, ?, ?, ?, ?, NULL,
  ?, ?, ?, ?, ?, ?, ?, ?,
  NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
)`;

const INSERT_BINDING_SQL = `INSERT INTO main.web_session_bindings(
  org_id, agent_id, session_id, application_id,
  installation_id, conversation_id, write_operation_id
) VALUES (?, ?, ?, ?, ?, ?, ?)`;

function selectAdmission(
  database: DatabaseSync,
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
  input: RegistryCreateSessionInputV12,
): SessionAdmission {
  const row = bigintStatement(database, SESSION_ADMISSION_SQL).get(
    request.orgId, request.applicationId, request.installationId,
    request.authSessionId, request.actorId, request.providerIssuer,
    servicePrincipalId, input.conversationId, input.agentId,
  ) as Record<string, unknown> | undefined;
  if (row === undefined || typeof row.kind !== "string") {
    fail("CORRUPT_STORED_STATE", "Session admission did not produce one result");
  }
  const nowMs = int64(row.now_ms, 0n, "database time");
  if (row.kind === "UNAUTHENTICATED" || row.kind === "FORBIDDEN" || row.kind === "INACTIVE_PARENT") {
    return objectFreeze({ kind: row.kind, nowMs });
  }
  if (row.kind !== "AUTHORIZED") fail("CORRUPT_STORED_STATE", "Session admission kind is invalid");
  const kind = row.matched_subject_kind;
  if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
    fail("CORRUPT_STORED_STATE", "Session authorization subject kind is invalid");
  }
  const issuer = boundedText(row.matched_subject_issuer, kind === "ACTOR" ? 0 : 1, 1_024, "matched issuer");
  const subjectId = boundedText(row.matched_subject_id, 1, 1_024, "matched subject id");
  if (kind === "ACTOR" && (issuer !== "" || subjectId !== request.actorId)) {
    fail("CORRUPT_STORED_STATE", "Session actor subject is not exact");
  }
  return objectFreeze({
    kind: "AUTHORIZED",
    nowMs,
    authorityExpiresAtMs: int64(row.authority_expires_at_ms, 0n, "authority expiry"),
    matchedSubjectKind: kind,
    matchedSubjectIssuer: issuer,
    matchedSubjectId: subjectId,
    authorizationRevision: int64(row.authorization_revision, 1n, "authorization revision"),
    conversationRevision: int64(row.conversation_revision, 1n, "conversation revision"),
    conversationAgentRevision: int64(row.conversation_agent_revision, 1n, "membership revision"),
    interactionGrantRevision: int64(row.interaction_grant_revision, 1n, "interaction revision"),
    configVersion: int64(row.config_version, 1n, "configuration version"),
    configurationDigest: bytesToHex(hexToBytes(row.configuration_digest, "configuration digest")),
    resolvedBundleDigest: bytesToHex(hexToBytes(row.resolved_bundle_digest, "resolved bundle digest")),
  });
}

function requireAdmission(value: SessionAdmission): Extract<SessionAdmission, { readonly kind: "AUTHORIZED" }> {
  if (value.kind === "UNAUTHENTICATED") fail("UNAUTHENTICATED", "current Registry request identity is unavailable");
  if (value.kind === "FORBIDDEN") fail("FORBIDDEN", "current request is not authorized for SESSION_CREATE");
  if (value.kind === "INACTIVE_PARENT") fail("INACTIVE_PARENT", "Agent has no exact ACTIVE current configuration");
  if (value.nowMs >= value.authorityExpiresAtMs) fail("UNAUTHENTICATED", "current Registry authority has expired");
  return value;
}

function sameAdmission(
  accepted: RegistryAcceptedSessionCreateHandleV12 | AuthorizedSessionGenesisRequest,
  admission: Extract<SessionAdmission, { readonly kind: "AUTHORIZED" }>,
): boolean {
  return accepted.matchedSubjectKind === admission.matchedSubjectKind &&
    accepted.matchedSubjectIssuer === admission.matchedSubjectIssuer &&
    accepted.matchedSubjectId === admission.matchedSubjectId &&
    accepted.authorizationRevision === admission.authorizationRevision &&
    accepted.conversationRevision === admission.conversationRevision &&
    accepted.conversationAgentRevision === admission.conversationAgentRevision &&
    accepted.interactionGrantRevision === admission.interactionGrantRevision &&
    accepted.configVersion === admission.configVersion &&
    bytesToHex(accepted.configurationDigest) === admission.configurationDigest &&
    bytesToHex(accepted.resolvedBundleDigest) === admission.resolvedBundleDigest;
}

function selectProfile(database: DatabaseSync, request: RegistryAuthenticatedRequestContextV12): Uint8Array | null {
  const row = database.prepare(SELECT_PROFILE_SQL).get(
    request.orgId, request.applicationId, request.installationId,
  ) as Record<string, unknown> | undefined;
  if (row === undefined) return null;
  const value = row.registry_request_key_verifier;
  if (objectGetPrototypeOf(value) !== Uint8Array.prototype || (value as Uint8Array).byteLength !== 32) {
    fail("CORRUPT_STORED_STATE", "stored Registry request-key verifier is invalid");
  }
  return copyBytes(value as Uint8Array);
}

function selectOccupancy(database: DatabaseSync, ids: SessionIds): SessionOccupancy {
  const row = bigintStatement(database, SELECT_OCCUPANCY_SQL).get(
    ids.operationId, ids.assertionId, ids.auditEventId, ids.sessionId, ids.traceId,
  ) as Record<string, unknown> | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "Session id occupancy is unavailable");
  return objectFreeze({
    operationIdCount: int64(row.operation_id_count, 0n, "operation occupancy"),
    assertionIdCount: int64(row.assertion_id_count, 0n, "assertion occupancy"),
    auditEventIdCount: int64(row.audit_event_id_count, 0n, "audit occupancy"),
    sessionIdCount: int64(row.session_id_count, 0n, "Session occupancy"),
    traceIdCount: int64(row.trace_id_count, 0n, "trace occupancy"),
  });
}

function noOccupancy(value: SessionOccupancy): boolean {
  return value.operationIdCount === 0n && value.assertionIdCount === 0n &&
    value.auditEventIdCount === 0n && value.sessionIdCount === 0n && value.traceIdCount === 0n;
}

function selectGraph(database: DatabaseSync, operationId: string): SessionGraph | null {
  const row = bigintStatement(database, SELECT_GRAPH_SQL).get(operationId) as Record<string, unknown> | undefined;
  if (row === undefined) return null;
  if (
    row.assertion_action !== "SESSION_CREATE" || row.authorization_plane !== "INTERACTION" ||
    row.assertion_authorizing_action !== "SESSION_CREATE" || row.audit_action !== "SESSION_CREATED" ||
    row.binding_operation_id !== row.operation_id || row.status !== "ACTIVE"
  ) fail("CORRUPT_STORED_STATE", "stored Session graph discriminator is invalid");
  const subjectKind = row.matched_subject_kind;
  if (subjectKind !== "ACTOR" && subjectKind !== "GROUP" && subjectKind !== "ROLE") {
    fail("CORRUPT_STORED_STATE", "stored Session subject kind is invalid");
  }
  const bytes = row.canonical_request_bytes;
  const digest = row.canonical_request_digest;
  if (objectGetPrototypeOf(bytes) !== Uint8Array.prototype || objectGetPrototypeOf(digest) !== Uint8Array.prototype) {
    fail("CORRUPT_STORED_STATE", "stored Session canonical request is invalid");
  }
  return objectFreeze({
    operationId: row.operation_id as string,
    orgId: row.org_id as string,
    applicationId: row.application_id as string,
    installationId: row.installation_id as string,
    authSessionId: row.auth_session_id as string,
    actorId: row.actor_id as string,
    canonicalRequestBytes: copyBytes(bytes as Uint8Array),
    canonicalRequestDigest: copyBytes(digest as Uint8Array),
    assertionId: row.assertion_id as string,
    auditEventId: row.audit_event_id as string,
    traceId: row.trace_id as string,
    executorServicePrincipalId: row.executor_service_principal_id as string,
    issuedAtMs: int64(row.issued_at_ms, 0n, "stored issue time"),
    expiresAtMs: int64(row.expires_at_ms, 0n, "stored expiry"),
    committedAtMs: int64(row.committed_at_ms, 0n, "stored commit time"),
    conversationId: row.conversation_id as string,
    agentId: row.agent_id as string,
    sessionId: row.session_id as string,
    configVersion: int64(row.config_version, 1n, "stored configuration version"),
    configurationDigest: bytesToHex(hexToBytes(row.configuration_digest, "stored configuration digest")),
    resolvedBundleDigest: bytesToHex(hexToBytes(row.resolved_bundle_digest, "stored bundle digest")),
    matchedSubjectKind: subjectKind,
    matchedSubjectIssuer: row.matched_subject_issuer as string,
    matchedSubjectId: row.matched_subject_id as string,
    authorizationRevision: int64(row.authorization_revision, 1n, "stored authorization revision"),
    conversationRevision: int64(row.conversation_revision, 1n, "stored conversation revision"),
    conversationAgentRevision: int64(row.conversation_agent_revision, 1n, "stored membership revision"),
    interactionGrantRevision: int64(row.interaction_grant_revision, 1n, "stored interaction revision"),
    title: row.title as string | null,
    status: "ACTIVE",
  });
}

function idsFromAccepted(value: RegistryAcceptedSessionCreateHandleV12): SessionIds {
  return objectFreeze({
    operationId: value.operation.operationId,
    assertionId: value.operation.assertionId,
    auditEventId: value.operation.auditEventId,
    sessionId: value.sessionId,
    traceId: value.operation.traceId,
  });
}

function exactGraph(
  graph: SessionGraph,
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
  accepted: RegistryAcceptedSessionCreateHandleV12 | AuthorizedSessionGenesisRequest,
  input: RegistryCreateSessionInputV12,
): boolean {
  const operation = accepted.operation;
  return graph.operationId === operation.operationId &&
    graph.orgId === request.orgId && graph.orgId === operation.orgId &&
    graph.applicationId === request.applicationId && graph.applicationId === operation.applicationId &&
    graph.installationId === request.installationId && graph.installationId === operation.installationId &&
    graph.authSessionId === request.authSessionId && graph.authSessionId === operation.authSessionId &&
    graph.actorId === request.actorId && graph.actorId === operation.actorId &&
    sameBytes(graph.canonicalRequestBytes, operation.requestCanonicalBytes) &&
    sameBytes(graph.canonicalRequestDigest, operation.requestDigest) &&
    graph.assertionId === operation.assertionId &&
    graph.auditEventId === operation.auditEventId &&
    graph.traceId === operation.traceId &&
    graph.executorServicePrincipalId === servicePrincipalId &&
    graph.issuedAtMs === operation.issuedAtMs && graph.expiresAtMs === operation.expiresAtMs &&
    graph.committedAtMs >= graph.issuedAtMs && graph.committedAtMs < graph.expiresAtMs &&
    graph.conversationId === input.conversationId && graph.conversationId === operation.conversationId &&
    graph.agentId === input.agentId && graph.agentId === operation.agentId &&
    graph.sessionId === accepted.sessionId && graph.sessionId === operation.sessionId &&
    graph.configVersion === accepted.configVersion &&
    graph.configurationDigest === bytesToHex(accepted.configurationDigest) &&
    graph.resolvedBundleDigest === bytesToHex(accepted.resolvedBundleDigest) &&
    graph.matchedSubjectKind === accepted.matchedSubjectKind &&
    graph.matchedSubjectIssuer === accepted.matchedSubjectIssuer &&
    graph.matchedSubjectId === accepted.matchedSubjectId &&
    graph.authorizationRevision === accepted.authorizationRevision &&
    graph.conversationRevision === accepted.conversationRevision &&
    graph.conversationAgentRevision === accepted.conversationAgentRevision &&
    graph.interactionGrantRevision === accepted.interactionGrantRevision &&
    graph.title === input.title && graph.status === "ACTIVE";
}

function resultFromGraph(
  kind: "CREATED" | "REPLAYED",
  graph: SessionGraph,
): RegistrySessionGenesisResultV12 {
  return exactRecord([
    ["kind", kind],
    ["operationId", graph.operationId],
    ["orgId", graph.orgId],
    ["agentId", graph.agentId],
    ["sessionId", graph.sessionId],
    ["applicationId", graph.applicationId],
    ["installationId", graph.installationId],
    ["conversationId", graph.conversationId],
    ["configVersion", graph.configVersion.toString()],
    ["configurationDigest", graph.configurationDigest],
    ["resolvedBundleDigest", graph.resolvedBundleDigest],
  ]) as RegistrySessionGenesisResultV12;
}

function validatePortResult(
  value: RegistrySessionGenesisResultV12,
  accepted: RegistryAcceptedSessionCreateHandleV12,
  request: RegistryAuthenticatedRequestContextV12,
  input: RegistryCreateSessionInputV12,
): void {
  const captured = captureExact(value, [
    "kind", "operationId", "orgId", "agentId", "sessionId", "applicationId",
    "installationId", "conversationId", "configVersion", "configurationDigest",
    "resolvedBundleDigest",
  ], "Session genesis result");
  if (
    (captured.kind !== "CREATED" && captured.kind !== "REPLAYED") ||
    captured.operationId !== accepted.operation.operationId || captured.orgId !== request.orgId ||
    captured.agentId !== input.agentId || captured.sessionId !== accepted.sessionId ||
    captured.applicationId !== request.applicationId || captured.installationId !== request.installationId ||
    captured.conversationId !== input.conversationId || captured.configVersion !== accepted.configVersion.toString() ||
    captured.configurationDigest !== bytesToHex(accepted.configurationDigest) ||
    captured.resolvedBundleDigest !== bytesToHex(accepted.resolvedBundleDigest)
  ) fail("CORRUPT_STORED_STATE", "Session genesis port returned a non-exact result");
}

function minimum(values: readonly bigint[]): bigint {
  let result = values[0]!;
  for (let index = 1; index < values.length; index += 1) if (values[index]! < result) result = values[index]!;
  return result;
}

function freshIds(): SessionIds {
  return objectFreeze({
    operationId: encodeRegistryRandomIdV12("WRITE_OPERATION", randomBytesIntrinsic(16)),
    assertionId: encodeRegistryRandomIdV12("ACTOR_ASSERTION", randomBytesIntrinsic(16)),
    auditEventId: encodeRegistryRandomIdV12("ACTOR_AUDIT_EVENT", randomBytesIntrinsic(16)),
    sessionId: encodeRegistryRandomIdV12("SESSION", randomBytesIntrinsic(16)),
    traceId: encodeRegistryRandomIdV12("TRACE", randomBytesIntrinsic(16)),
  });
}

function captureMethod(target: unknown, name: string, label: string): Function {
  if ((typeof target !== "object" && typeof target !== "function") || target === null) {
    throw new TypeError(`${label} is invalid`);
  }
  const descriptor = objectGetOwnPropertyDescriptor(target, name);
  if (descriptor === undefined || !("value" in descriptor) || typeof descriptor.value !== "function") {
    throw new TypeError(`${label}.${name} must be an own data method`);
  }
  return descriptor.value;
}

function authorizedGenesisRequest(
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
  accepted: RegistryAcceptedSessionCreateHandleV12,
  input: RegistryCreateSessionInputV12,
  verifier: Uint8Array,
): AuthorizedSessionGenesisRequest {
  return exactRecord([
    ["request", request], ["operation", accepted.operation], ["orgId", request.orgId],
    ["agentId", input.agentId], ["sessionId", accepted.sessionId],
    ["applicationId", request.applicationId], ["installationId", request.installationId],
    ["conversationId", input.conversationId], ["title", input.title],
    ["configVersion", accepted.configVersion],
    ["configurationDigest", copyBytes(accepted.configurationDigest)],
    ["resolvedBundleDigest", copyBytes(accepted.resolvedBundleDigest)],
    ["servicePrincipalId", servicePrincipalId],
    ["matchedSubjectKind", accepted.matchedSubjectKind],
    ["matchedSubjectIssuer", accepted.matchedSubjectIssuer],
    ["matchedSubjectId", accepted.matchedSubjectId],
    ["authorizationRevision", accepted.authorizationRevision],
    ["conversationRevision", accepted.conversationRevision],
    ["conversationAgentRevision", accepted.conversationAgentRevision],
    ["interactionGrantRevision", accepted.interactionGrantRevision],
    ["registryRequestVerifier", copyBytes(verifier)],
  ]) as AuthorizedSessionGenesisRequest;
}

function captureAcceptedSessionGenesisRequest(value: unknown): AuthorizedSessionGenesisRequest {
  const captured = captureExact(value, [
    "request", "operation", "orgId", "agentId", "sessionId", "applicationId",
    "installationId", "conversationId", "title", "configVersion",
    "configurationDigest", "resolvedBundleDigest", "servicePrincipalId",
    "matchedSubjectKind", "matchedSubjectIssuer", "matchedSubjectId",
    "authorizationRevision", "conversationRevision", "conversationAgentRevision",
    "interactionGrantRevision", "registryRequestVerifier",
  ], "accepted Session genesis request");
  const request = captureRequest(captured.request as RegistryAuthenticatedRequestContextV12);
  const operation = captured.operation as RegistryVerifiedWriteHandleComparisonV12;
  if (
    (typeof operation !== "object" && typeof operation !== "function") || operation === null ||
    captured.orgId !== request.orgId || captured.applicationId !== request.applicationId ||
    captured.installationId !== request.installationId || operation.orgId !== request.orgId ||
    operation.applicationId !== request.applicationId || operation.installationId !== request.installationId ||
    operation.authSessionId !== request.authSessionId || operation.actorId !== request.actorId ||
    operation.action !== "SESSION_CREATE" || operation.factKind !== "SESSION_BINDING" ||
    operation.conversationId !== captured.conversationId || operation.agentId !== captured.agentId ||
    operation.sessionId !== captured.sessionId
  ) fail("INVALID_INPUT", "accepted Session genesis request scope is not exact");
  const kind = captured.matchedSubjectKind;
  if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
    fail("INVALID_INPUT", "accepted Session subject kind is invalid");
  }
  return exactRecord([
    ["request", request], ["operation", operation], ["orgId", request.orgId],
    ["agentId", platformId(captured.agentId, "agt_", "Agent id")],
    ["sessionId", platformId(captured.sessionId, "ses_", "Session id")],
    ["applicationId", request.applicationId], ["installationId", request.installationId],
    ["conversationId", platformId(captured.conversationId, "cnv_", "conversation id")],
    ["title", captured.title], ["configVersion", int64(captured.configVersion, 1n, "configuration version")],
    ["configurationDigest", ownBytes(captured.configurationDigest, 32, "configuration digest")],
    ["resolvedBundleDigest", ownBytes(captured.resolvedBundleDigest, 32, "resolved bundle digest")],
    ["servicePrincipalId", boundedText(captured.servicePrincipalId, 1, 1_024, "service principal id")],
    ["matchedSubjectKind", kind],
    ["matchedSubjectIssuer", boundedText(captured.matchedSubjectIssuer, kind === "ACTOR" ? 0 : 1, 1_024, "matched issuer")],
    ["matchedSubjectId", boundedText(captured.matchedSubjectId, 1, 1_024, "matched subject id")],
    ["authorizationRevision", int64(captured.authorizationRevision, 1n, "authorization revision")],
    ["conversationRevision", int64(captured.conversationRevision, 1n, "conversation revision")],
    ["conversationAgentRevision", int64(captured.conversationAgentRevision, 1n, "membership revision")],
    ["interactionGrantRevision", int64(captured.interactionGrantRevision, 1n, "interaction revision")],
    ["registryRequestVerifier", ownBytes(captured.registryRequestVerifier, 32, "Registry request verifier")],
  ]) as AuthorizedSessionGenesisRequest;
}

function assertAcceptedScope(
  accepted: RegistryAcceptedSessionCreateHandleV12,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  input: RegistryCreateSessionInputV12,
): void {
  const operation = accepted.operation;
  if (
    operation.orgId !== request.orgId || operation.actorId !== request.actorId ||
    operation.authSessionId !== request.authSessionId || operation.applicationId !== request.applicationId ||
    operation.installationId !== request.installationId || operation.conversationId !== input.conversationId ||
    operation.agentId !== input.agentId || operation.sessionId !== accepted.sessionId ||
    accepted.servicePrincipalId !== service.servicePrincipalId ||
    accepted.requestApplicationId !== request.applicationId ||
    accepted.requestInstallationId !== request.installationId ||
    accepted.conversationId !== input.conversationId || accepted.agentId !== input.agentId ||
    accepted.title !== input.title
  ) fail("INVALID_INPUT", "Session-create handle scope does not match the request");
}

export function createRegistrySessionCreateSqliteWriterV12(
  input: RegistrySessionCreateSqliteWriterFactoryInputV12,
): RegistrySessionCreateWriterV12 {
  const captured = captureFactory(input, [
    "openFreshClassifierConnection", "requestAcceptor", "serviceAcceptor",
    "sessionCreateHandleAuthority",
    "sessionGenesisRequestIssuer", "sessionGenesisPort",
  ], "Session-create writer factory input");
  if (typeof captured.openFreshClassifierConnection !== "function") {
    throw new TypeError("Session-create fresh classifier opener is invalid");
  }
  const openFreshClassifierConnection = captured.openFreshClassifierConnection as () => unknown;
  const seenConnections = new WeakSet<DatabaseSync>();
  const requestAcceptor = captured.requestAcceptor as RegistryAuthenticatedRequestAcceptorV12;
  const serviceAcceptor = captured.serviceAcceptor as RegistryAuthenticatedServiceAcceptorV12;
  const genesisIssuer = captured.sessionGenesisRequestIssuer as RegistrySessionGenesisRequestIssuerV12;
  const genesisPort = captured.sessionGenesisPort as RegistrySessionGenesisPortV12;
  const acceptRequest = captureMethod(requestAcceptor, "accept", "request acceptor");
  const acceptService = captureMethod(serviceAcceptor, "accept", "service acceptor");
  const issueGenesis = captureMethod(genesisIssuer, "issue", "Session genesis issuer");
  const createGenesis = captureMethod(genesisPort, "createSessionGenesis", "Session genesis port");
  const authority = captured.sessionCreateHandleAuthority as RegistrySessionCreateHandleAuthorityV12;
  captureMethod(authority, "issue", "Session-create handle authority");
  captureMethod(authority, "accept", "Session-create handle authority");
  captureMethod(authority, "registryRequestVerifier", "Session-create handle authority");
  const writer = objectCreate(null) as RegistrySessionCreateWriterV12;

  const contexts = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
  ): readonly [RegistryAuthenticatedRequestContextV12, RegistryAuthenticatedServiceContextV12] => {
    let requestRaw: unknown;
    let serviceRaw: unknown;
    try {
      requestRaw = Reflect.apply(acceptRequest, requestAcceptor, [requestValue]);
      serviceRaw = Reflect.apply(acceptService, serviceAcceptor, [serviceValue]);
    } catch {
      fail("UNAUTHENTICATED", "Registry request provenance was rejected");
    }
    return objectFreeze([
      captureRequest(requestRaw as RegistryAuthenticatedRequestContextV12),
      captureService(serviceRaw as RegistryAuthenticatedServiceContextV12),
    ]);
  };

  const checkProfile = (
    database: DatabaseSync,
    request: RegistryAuthenticatedRequestContextV12,
  ): Uint8Array => {
    const expected = authority.registryRequestVerifier(
      request.orgId, request.applicationId, request.installationId,
    );
    const stored = selectProfile(database, request);
    if (stored === null || !sameBytes(stored, expected)) {
      fail("CORRUPT_STORED_STATE", "Registry request-key profile is absent or not exact");
    }
    return expected;
  };

  const disclose = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    accepted: RegistryAcceptedSessionCreateHandleV12,
    createInput: RegistryCreateSessionInputV12,
    kind: "CREATED" | "REPLAYED",
  ): RegistrySessionGenesisResultV12 => withSnapshot(
    openFreshClassifierConnection,
    seenConnections,
    (database) => {
    const admission = requireAdmission(selectAdmission(database, request, service.servicePrincipalId, createInput));
    if (!sameAdmission(accepted, admission)) fail("FORBIDDEN", "current SESSION_CREATE authority changed");
    checkProfile(database, request);
    const graph = selectGraph(database, accepted.operation.operationId);
    if (graph === null || !exactGraph(graph, request, service.servicePrincipalId, accepted, createInput)) {
      fail("CORRUPT_STORED_STATE", "committed Session graph is not exact");
    }
      return resultFromGraph(kind, graph);
    },
  );

  objectDefineProperty(writer, "prepareCreateSession", {
    enumerable: true,
    value: function prepareCreateSession(
      this: RegistrySessionCreateWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      inputValue: RegistryCreateSessionInputV12,
    ): RegistryPreparedWriteResultV12 {
      if (this !== writer) throw new TypeError("invalid Session-create writer receiver");
      const acceptedContexts = contexts(requestValue, serviceValue);
      const request = acceptedContexts[0];
      const service = acceptedContexts[1];
      const createInput = sessionInput(inputValue);
      const state = withSnapshot(openFreshClassifierConnection, seenConnections, (database) => {
        const admission = requireAdmission(selectAdmission(
          database, request, service.servicePrincipalId, createInput,
        ));
        checkProfile(database, request);
        return admission;
      });
      const expiresAtMs = minimum([
        state.nowMs + 300_000n, state.authorityExpiresAtMs, request.expiresAtMs,
      ]);
      if (expiresAtMs <= state.nowMs) fail("UNAUTHENTICATED", "authority expires before Session handle issue");
      const ids = freshIds();
      return authority.issue(exactRecord([
        ["request", request], ["servicePrincipalId", service.servicePrincipalId],
        ["input", createInput], ["operationId", ids.operationId],
        ["assertionId", ids.assertionId], ["auditEventId", ids.auditEventId],
        ["sessionId", ids.sessionId], ["traceId", ids.traceId],
        ["matchedSubjectKind", state.matchedSubjectKind],
        ["matchedSubjectIssuer", state.matchedSubjectIssuer],
        ["matchedSubjectId", state.matchedSubjectId],
        ["authorizationRevision", state.authorizationRevision],
        ["conversationRevision", state.conversationRevision],
        ["conversationAgentRevision", state.conversationAgentRevision],
        ["interactionGrantRevision", state.interactionGrantRevision],
        ["configVersion", state.configVersion],
        ["configurationDigest", hexToBytes(state.configurationDigest, "configuration digest")],
        ["resolvedBundleDigest", hexToBytes(state.resolvedBundleDigest, "resolved bundle digest")],
        ["issuedAtMs", state.nowMs], ["expiresAtMs", expiresAtMs],
      ]) as unknown as Parameters<RegistrySessionCreateHandleAuthorityV12["issue"]>[0]);
    },
  });

  objectDefineProperty(writer, "commitCreateSession", {
    enumerable: true,
    value: async function commitCreateSession(
      this: RegistrySessionCreateWriterV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      serviceValue: RegistryAuthenticatedServiceContextV12,
      inputValue: RegistryCreateSessionInputV12,
      operationHandle: string,
    ): Promise<RegistrySessionGenesisResultV12> {
      if (this !== writer) throw new TypeError("invalid Session-create writer receiver");
      const acceptedContexts = contexts(requestValue, serviceValue);
      const request = acceptedContexts[0];
      const service = acceptedContexts[1];
      const createInput = sessionInput(inputValue);
      const accepted = authority.accept(operationHandle, createInput);
      assertAcceptedScope(accepted, request, service, createInput);
      const ids = idsFromAccepted(accepted);
      const preflight = withSnapshot(openFreshClassifierConnection, seenConnections, (database) => {
        const admission = requireAdmission(selectAdmission(
          database, request, service.servicePrincipalId, createInput,
        ));
        if (!sameAdmission(accepted, admission)) fail("FORBIDDEN", "SESSION_CREATE authority changed after prepare");
        const verifier = checkProfile(database, request);
        const occupancy = selectOccupancy(database, ids);
        if (!noOccupancy(occupancy)) {
          const graph = selectGraph(database, ids.operationId);
          if (graph !== null && exactGraph(graph, request, service.servicePrincipalId, accepted, createInput)) {
            if (admission.nowMs < accepted.operation.issuedAtMs || admission.nowMs >= accepted.operation.expiresAtMs) {
              fail("IDEMPOTENCY_EXPIRED", "Session-create replay is outside its handle interval");
            }
            return objectFreeze({ replay: true as const, verifier, admission });
          }
          fail("CORRUPT_STORED_STATE", "Session-create ids are partially or non-exactly occupied");
        }
        if (admission.nowMs < accepted.operation.issuedAtMs || admission.nowMs >= accepted.operation.expiresAtMs) {
          fail("IDEMPOTENCY_EXPIRED", "Session-create handle is outside its commit interval");
        }
        return objectFreeze({ replay: false as const, verifier, admission });
      });
      if (preflight.replay) return disclose(request, service, accepted, createInput, "REPLAYED");
      const genesisRequest = authorizedGenesisRequest(
        request, service.servicePrincipalId, accepted, createInput, preflight.verifier,
      );
      let capability: unknown;
      try { capability = Reflect.apply(issueGenesis, genesisIssuer, [genesisRequest]); }
      catch (error) {
        if (error instanceof RegistryWriterErrorV12) throw error;
        fail("UNAVAILABLE", "Session genesis capability could not be issued");
      }
      let portResult: RegistrySessionGenesisResultV12;
      try {
        portResult = await Reflect.apply(createGenesis, genesisPort, [capability]) as RegistrySessionGenesisResultV12;
      } catch (error) {
        throw error;
      }
      validatePortResult(portResult, accepted, request, createInput);
      return disclose(
        request, service, accepted, createInput,
        portResult.kind === "CREATED" ? "CREATED" : "REPLAYED",
      );
    },
  });

  return objectFreeze(writer);
}

/**
 * The 142-object Registry graph owns only the Registry Session spine. The B1
 * transcript/workspace/PSE/SESSION_LAZY/allocator parents are deliberately not
 * synthesized here: a later platform assembly must extend the private genesis
 * port at the marked insertion boundary before the audit event and final binding.
 */
export function createRegistrySessionGenesisSqliteBridgeV12(
  input: RegistrySessionGenesisSqliteBridgeFactoryInputV12,
): RegistrySessionGenesisSqliteBridgeV12 {
  const captured = captureFactory(input, [
    "openConfiguredWriterConnection", "openFreshClassifierConnection",
    "sessionGenesisRequestAcceptor",
  ], "Session genesis SQLite bridge factory input");
  const openConfiguredWriterConnection = captured.openConfiguredWriterConnection;
  const openFreshClassifierConnection = captured.openFreshClassifierConnection;
  const sessionGenesisRequestAcceptor = captured.sessionGenesisRequestAcceptor;
  if (typeof openConfiguredWriterConnection !== "function") {
    throw new TypeError("Session genesis configured writer opener is invalid");
  }
  if (typeof openFreshClassifierConnection !== "function") {
    throw new TypeError("Session genesis fresh classifier opener is invalid");
  }
  const acceptorOwnKeys =
    (typeof sessionGenesisRequestAcceptor === "object" ||
      typeof sessionGenesisRequestAcceptor === "function") &&
      sessionGenesisRequestAcceptor !== null
      ? reflectOwnKeys(sessionGenesisRequestAcceptor)
      : null;
  if (
    acceptorOwnKeys === null || acceptorOwnKeys.length !== 1 ||
    acceptorOwnKeys[0] !== "accept"
  ) {
    throw new TypeError("Session genesis request acceptor is not exact");
  }
  const acceptDescriptor = objectGetOwnPropertyDescriptor(sessionGenesisRequestAcceptor, "accept");
  if (
    acceptDescriptor === undefined || !("value" in acceptDescriptor) ||
    acceptDescriptor.enumerable !== true || acceptDescriptor.configurable === true ||
    acceptDescriptor.writable === true || typeof acceptDescriptor.value !== "function"
  ) {
    throw new TypeError("Session genesis request acceptor must expose one own data method");
  }
  const acceptSessionGenesisRequest = acceptDescriptor.value as (value: unknown) => RegistrySessionGenesisRequestV12;
  const seenConnections = new WeakSet<DatabaseSync>();
  type OwnerState = "DORMANT" | "ACTIVATING" | "ACTIVE" | "CLOSING" | "DISCARDED";
  let state: OwnerState = "DORMANT";
  let configuredOpenerConsumed = false;
  let writerDatabase: DatabaseSync | null = null;
  let activeCreate: ((requestCapability: unknown) => Promise<RegistrySessionGenesisResultV12>) | null = null;
  let operationInProgress = false;
  let closeFailure: unknown;
  let hasCloseFailure = false;
  const port = objectCreate(null) as RegistrySessionGenesisPortV12;
  const lifetime = objectCreate(null) as RegistrySessionGenesisSqliteBridgeLifetimeV12;
  const portBrand = new WeakSet<object>();
  const lifetimeBrand = new WeakSet<object>();

  const activateConfiguredWriter = (): void => {
    if (state !== "DORMANT" || configuredOpenerConsumed) {
      throw new TypeError("Session genesis configured writer cannot be activated");
    }
    state = "ACTIVATING";
    configuredOpenerConsumed = true;
    let candidate: DatabaseSync | null = null;
    try {
      const reserved = reserveConfiguredWriter(openConfiguredWriterConnection as () => unknown);
      candidate = reserved.database;
      const database = candidate;
      const configuredWriterLocation = assertExactNodeDatabasePolicy(
        database,
        reserved.mainLocation,
        "configured writer",
      );

      const admissionStatement = bigintStatement(database, SESSION_ADMISSION_SQL);
      const profileStatement = database.prepare(SELECT_PROFILE_SQL);
      const occupancyStatement = bigintStatement(database, SELECT_OCCUPANCY_SQL);
      const graphStatement = bigintStatement(database, SELECT_GRAPH_SQL);
      const insertOperation = bigintStatement(database, INSERT_OPERATION_SQL);
      const insertAssertion = database.prepare(INSERT_ASSERTION_SQL);
      const insertSession = database.prepare(INSERT_SESSION_SQL);
      const insertAudit = database.prepare(INSERT_AUDIT_SQL);
      const insertBinding = database.prepare(INSERT_BINDING_SQL);

  const configuredAdmission = (
    request: RegistryAuthenticatedRequestContextV12,
    servicePrincipalId: string,
    createInput: RegistryCreateSessionInputV12,
  ): SessionAdmission => {
    const row = admissionStatement.get(
      request.orgId, request.applicationId, request.installationId,
      request.authSessionId, request.actorId, request.providerIssuer,
      servicePrincipalId, createInput.conversationId, createInput.agentId,
    ) as Record<string, unknown> | undefined;
    if (row === undefined || typeof row.kind !== "string") {
      fail("CORRUPT_STORED_STATE", "Session admission did not produce one result");
    }
    const nowMs = int64(row.now_ms, 0n, "database time");
    if (row.kind === "UNAUTHENTICATED" || row.kind === "FORBIDDEN" || row.kind === "INACTIVE_PARENT") {
      return objectFreeze({ kind: row.kind, nowMs });
    }
    if (row.kind !== "AUTHORIZED") fail("CORRUPT_STORED_STATE", "Session admission kind is invalid");
    const kind = row.matched_subject_kind;
    if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
      fail("CORRUPT_STORED_STATE", "Session authorization subject kind is invalid");
    }
    return objectFreeze({
      kind: "AUTHORIZED", nowMs,
      authorityExpiresAtMs: int64(row.authority_expires_at_ms, 0n, "authority expiry"),
      matchedSubjectKind: kind,
      matchedSubjectIssuer: row.matched_subject_issuer as string,
      matchedSubjectId: row.matched_subject_id as string,
      authorizationRevision: int64(row.authorization_revision, 1n, "authorization revision"),
      conversationRevision: int64(row.conversation_revision, 1n, "conversation revision"),
      conversationAgentRevision: int64(row.conversation_agent_revision, 1n, "membership revision"),
      interactionGrantRevision: int64(row.interaction_grant_revision, 1n, "interaction revision"),
      configVersion: int64(row.config_version, 1n, "configuration version"),
      configurationDigest: bytesToHex(hexToBytes(row.configuration_digest, "configuration digest")),
      resolvedBundleDigest: bytesToHex(hexToBytes(row.resolved_bundle_digest, "resolved bundle digest")),
    });
  };

  const configuredProfile = (request: RegistryAuthenticatedRequestContextV12): Uint8Array | null => {
    const row = profileStatement.get(
      request.orgId, request.applicationId, request.installationId,
    ) as Record<string, unknown> | undefined;
    if (row === undefined) return null;
    const value = row.registry_request_key_verifier;
    if (objectGetPrototypeOf(value) !== Uint8Array.prototype || (value as Uint8Array).byteLength !== 32) {
      fail("CORRUPT_STORED_STATE", "stored Registry request-key verifier is invalid");
    }
    return copyBytes(value as Uint8Array);
  };

  const configuredOccupancy = (ids: SessionIds): SessionOccupancy => {
    const row = occupancyStatement.get(
      ids.operationId, ids.assertionId, ids.auditEventId, ids.sessionId, ids.traceId,
    ) as Record<string, unknown>;
    return objectFreeze({
      operationIdCount: int64(row.operation_id_count, 0n, "operation occupancy"),
      assertionIdCount: int64(row.assertion_id_count, 0n, "assertion occupancy"),
      auditEventIdCount: int64(row.audit_event_id_count, 0n, "audit occupancy"),
      sessionIdCount: int64(row.session_id_count, 0n, "Session occupancy"),
      traceIdCount: int64(row.trace_id_count, 0n, "trace occupancy"),
    });
  };

  const configuredGraph = (operationId: string): SessionGraph | null => {
    const row = graphStatement.get(operationId) as Record<string, unknown> | undefined;
    if (row === undefined) return null;
    if (
      row.assertion_action !== "SESSION_CREATE" || row.authorization_plane !== "INTERACTION" ||
      row.assertion_authorizing_action !== "SESSION_CREATE" || row.audit_action !== "SESSION_CREATED" ||
      row.binding_operation_id !== row.operation_id || row.status !== "ACTIVE"
    ) fail("CORRUPT_STORED_STATE", "stored Session graph discriminator is invalid");
    const subjectKind = row.matched_subject_kind;
    if (subjectKind !== "ACTOR" && subjectKind !== "GROUP" && subjectKind !== "ROLE") {
      fail("CORRUPT_STORED_STATE", "stored Session subject kind is invalid");
    }
    const bytes = row.canonical_request_bytes as Uint8Array;
    const digest = row.canonical_request_digest as Uint8Array;
    return objectFreeze({
      operationId: row.operation_id as string, orgId: row.org_id as string,
      applicationId: row.application_id as string, installationId: row.installation_id as string,
      authSessionId: row.auth_session_id as string, actorId: row.actor_id as string,
      canonicalRequestBytes: copyBytes(bytes), canonicalRequestDigest: copyBytes(digest),
      assertionId: row.assertion_id as string, auditEventId: row.audit_event_id as string,
      traceId: row.trace_id as string, executorServicePrincipalId: row.executor_service_principal_id as string,
      issuedAtMs: int64(row.issued_at_ms, 0n, "stored issue time"),
      expiresAtMs: int64(row.expires_at_ms, 0n, "stored expiry"),
      committedAtMs: int64(row.committed_at_ms, 0n, "stored commit time"),
      conversationId: row.conversation_id as string, agentId: row.agent_id as string,
      sessionId: row.session_id as string, configVersion: int64(row.config_version, 1n, "stored config"),
      configurationDigest: bytesToHex(hexToBytes(row.configuration_digest, "stored config digest")),
      resolvedBundleDigest: bytesToHex(hexToBytes(row.resolved_bundle_digest, "stored bundle digest")),
      matchedSubjectKind: subjectKind, matchedSubjectIssuer: row.matched_subject_issuer as string,
      matchedSubjectId: row.matched_subject_id as string,
      authorizationRevision: int64(row.authorization_revision, 1n, "stored authorization revision"),
      conversationRevision: int64(row.conversation_revision, 1n, "stored conversation revision"),
      conversationAgentRevision: int64(row.conversation_agent_revision, 1n, "stored membership revision"),
      interactionGrantRevision: int64(row.interaction_grant_revision, 1n, "stored interaction revision"),
      title: row.title as string | null, status: "ACTIVE",
    });
  };

  const disclosePort = (
    request: AuthorizedSessionGenesisRequest,
    createInput: RegistryCreateSessionInputV12,
    kind: "CREATED" | "REPLAYED",
  ): RegistrySessionGenesisResultV12 => withSnapshot(
    openFreshClassifierConnection as () => unknown,
    seenConnections,
    (fresh) => {
      const graph = selectGraph(fresh, request.operation.operationId);
      if (graph === null || !exactGraph(
        graph, request.request, request.servicePrincipalId, request, createInput,
      )) fail("CORRUPT_STORED_STATE", "Session genesis graph is not exact after commit");
      return resultFromGraph(kind, graph);
    },
    database,
    configuredWriterLocation,
  );

  const createActive = async function createActiveSessionGenesis(
    requestCapability: unknown,
  ): Promise<RegistrySessionGenesisResultV12> {
      const accepted = Reflect.apply(
        acceptSessionGenesisRequest,
        sessionGenesisRequestAcceptor,
        [requestCapability],
      );
      const request = captureAcceptedSessionGenesisRequest(accepted);
      const createInput = sessionInput(exactRecord([
        ["conversationId", request.conversationId], ["agentId", request.agentId], ["title", request.title],
      ]) as RegistryCreateSessionInputV12);
      const ids: SessionIds = objectFreeze({
        operationId: request.operation.operationId,
        assertionId: request.operation.assertionId,
        auditEventId: request.operation.auditEventId,
        sessionId: request.sessionId,
        traceId: request.operation.traceId,
      });
      let transactionOpen = false;
      let commitDispatched = false;
      try {
        database.exec("BEGIN IMMEDIATE");
        transactionOpen = true;
        const admission = requireAdmission(configuredAdmission(
          request.request, request.servicePrincipalId, createInput,
        ));
        if (!sameAdmission(request, admission)) fail("FORBIDDEN", "SESSION_CREATE authority changed before genesis");
        const occupancy = configuredOccupancy(ids);
        if (!noOccupancy(occupancy)) {
          const graph = configuredGraph(ids.operationId);
          if (graph !== null && exactGraph(
            graph, request.request, request.servicePrincipalId, request, createInput,
          )) {
            if (admission.nowMs < request.operation.issuedAtMs || admission.nowMs >= request.operation.expiresAtMs) {
              fail("IDEMPOTENCY_EXPIRED", "Session genesis replay is outside its handle interval");
            }
            database.exec("ROLLBACK");
            transactionOpen = false;
            return disclosePort(request, createInput, "REPLAYED");
          }
          fail("CORRUPT_STORED_STATE", "Session genesis ids are partially or non-exactly occupied");
        }
        if (admission.nowMs < request.operation.issuedAtMs || admission.nowMs >= request.operation.expiresAtMs) {
          fail("IDEMPOTENCY_EXPIRED", "Session genesis handle is outside its commit interval");
        }
        const storedVerifier = configuredProfile(request.request);
        if (storedVerifier === null || !sameBytes(storedVerifier, request.registryRequestVerifier)) {
          fail("CORRUPT_STORED_STATE", "Registry request-key profile changed before Session genesis");
        }
        const configurationDigest = bytesToHex(request.configurationDigest);
        const resolvedBundleDigest = bytesToHex(request.resolvedBundleDigest);
        const committed = insertOperation.get(
          request.operation.operationId, request.orgId, request.applicationId,
          request.installationId, request.request.authSessionId, request.request.actorId,
          request.operation.requestCanonicalBytes, request.operation.requestDigest,
          request.operation.assertionId, request.operation.auditEventId,
          request.operation.traceId, request.servicePrincipalId,
          request.operation.issuedAtMs, request.operation.expiresAtMs,
          request.agentId, request.sessionId, request.conversationId,
          request.configVersion, configurationDigest, resolvedBundleDigest,
          request.operation.operationId,
        ) as Record<string, unknown> | undefined;
        const committedAtMs = int64(committed?.committed_at_ms, 0n, "Session commit time");
        insertAssertion.run(
          request.operation.assertionId, request.orgId, request.applicationId,
          request.installationId, request.request.authSessionId, request.request.actorId,
          request.operation.operationId, request.agentId, request.sessionId,
          request.conversationId, request.matchedSubjectKind, request.matchedSubjectIssuer,
          request.matchedSubjectId, request.authorizationRevision,
          request.conversationRevision, request.conversationAgentRevision,
          request.interactionGrantRevision, request.operation.traceId,
          request.operation.expiresAtMs, committedAtMs,
        );
        insertSession.run(
          request.orgId, request.agentId, request.sessionId, request.title,
          request.configVersion, configurationDigest, resolvedBundleDigest,
          request.request.actorId, request.operation.assertionId,
          request.operation.traceId, committedAtMs,
        );

        // Full B1 extension boundary: transcript → workspace → PSE →
        // SESSION_LAZY → allocator. None of those parent tables are in the
        // Registry 142-object graph, so this provider cannot forge them.

        insertAudit.run(
          request.operation.auditEventId, request.operation.assertionId,
          request.operation.operationId, request.orgId, request.request.actorId,
          request.servicePrincipalId, request.operation.traceId, committedAtMs,
          request.applicationId, request.installationId, request.conversationId,
          request.agentId, request.sessionId, request.configVersion,
          configurationDigest, resolvedBundleDigest,
        );
        // Binding is the Registry fact F and is intentionally last.
        insertBinding.run(
          request.orgId, request.agentId, request.sessionId,
          request.applicationId, request.installationId,
          request.conversationId, request.operation.operationId,
        );
        commitDispatched = true;
        database.exec("COMMIT");
        transactionOpen = false;
      } catch (error) {
        if (!commitDispatched) {
          if (transactionOpen || database.isTransaction) {
            try { database.exec("ROLLBACK"); }
            catch (rollbackError) {
              throw new AggregateError([error, rollbackError], "Session genesis and rollback both failed");
            }
          }
          throw error;
        }
        if (database.isTransaction) {
          try { database.exec("ROLLBACK"); }
          catch { fail("COMMIT_OUTCOME_UNKNOWN", "Session genesis COMMIT and cleanup are unknown"); }
        }
        let graph: SessionGraph | null;
        let occupancy: SessionOccupancy;
        try {
          const classified = withSnapshot(
            openFreshClassifierConnection as () => unknown,
            seenConnections,
            (fresh) => objectFreeze({
              graph: selectGraph(fresh, ids.operationId), occupancy: selectOccupancy(fresh, ids),
            }),
            database,
            configuredWriterLocation,
          );
          graph = classified.graph;
          occupancy = classified.occupancy;
        } catch {
          fail("COMMIT_OUTCOME_UNKNOWN", "Session genesis COMMIT could not be classified");
        }
        if (graph !== null && exactGraph(
          graph, request.request, request.servicePrincipalId, request, createInput,
        )) return disclosePort(request, createInput, "REPLAYED");
        if (!noOccupancy(occupancy)) {
          fail("CORRUPT_STORED_STATE", "Session genesis COMMIT left a non-exact graph");
        }
        fail("COMMIT_OUTCOME_UNKNOWN", "Session genesis COMMIT has no durable exact graph");
      }
      return disclosePort(request, createInput, "CREATED");
  };
      writerDatabase = database;
      activeCreate = createActive;
      state = "ACTIVE";
    } catch (primaryError) {
      let terminalError = primaryError;
      if (candidate !== null && candidate.isOpen) {
        try {
          candidate.close();
          if (candidate.isOpen) throw new Error("Session genesis activation cleanup left its writer open");
        } catch (cleanupError) {
          terminalError = new AggregateError(
            [primaryError, cleanupError],
            "Session genesis activation and cleanup both failed",
          );
          closeFailure = terminalError;
          hasCloseFailure = true;
        }
      }
      writerDatabase = null;
      activeCreate = null;
      state = "DISCARDED";
      throw terminalError;
    }
  };

  objectDefineProperty(port, "createSessionGenesis", {
    enumerable: true,
    value: async function createSessionGenesis(
      this: RegistrySessionGenesisPortV12,
      requestCapability: unknown,
    ): Promise<RegistrySessionGenesisResultV12> {
      if (!portBrand.has(this as object)) {
        throw new TypeError("invalid Session genesis port receiver");
      }
      if (state !== "ACTIVE" || activeCreate === null || writerDatabase === null) {
        throw new TypeError("Session genesis port is not active");
      }
      if (operationInProgress) throw new TypeError("Session genesis port call is reentrant");
      operationInProgress = true;
      try {
        return await Reflect.apply(activeCreate, undefined, [requestCapability]);
      } finally {
        operationInProgress = false;
      }
    },
  });
  portBrand.add(port as object);
  objectFreeze(port);

  objectDefineProperty(lifetime, "activateConfiguredWriter", {
    enumerable: true,
    value: function activateConfiguredWriterMethod(
      this: RegistrySessionGenesisSqliteBridgeLifetimeV12,
    ): void {
      if (!lifetimeBrand.has(this as object)) {
        throw new TypeError("invalid Session genesis lifetime receiver");
      }
      activateConfiguredWriter();
    },
  });
  objectDefineProperty(lifetime, "close", {
    enumerable: true,
    value: function close(this: RegistrySessionGenesisSqliteBridgeLifetimeV12): void {
      if (!lifetimeBrand.has(this as object)) {
        throw new TypeError("invalid Session genesis lifetime receiver");
      }
      if (state === "DISCARDED") {
        if (hasCloseFailure) throw closeFailure;
        return;
      }
      if (state === "ACTIVATING" || state === "CLOSING" || operationInProgress) {
        throw new TypeError("Session genesis lifetime call is reentrant");
      }
      state = "CLOSING";
      const database = writerDatabase;
      writerDatabase = null;
      activeCreate = null;
      try {
        if (database !== null) {
          database.close();
          if (database.isOpen) throw new Error("Session genesis configured writer remained open after close");
        }
        state = "DISCARDED";
      } catch (error) {
        closeFailure = error;
        hasCloseFailure = true;
        state = "DISCARDED";
        throw error;
      }
    },
  });
  lifetimeBrand.add(lifetime as object);
  objectFreeze(lifetime);

  return exactRecord([
    ["sessionGenesisPort", port],
    ["lifetime", lifetime],
  ]) as RegistrySessionGenesisSqliteBridgeV12;
}
