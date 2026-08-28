import { isAbsolute } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { StatementSync } from "node:sqlite";
import { types as utilTypes } from "node:util";

import type {
  RegistryAgentCreateAdmissionV12,
  RegistryAgentCreateCommittedFactV12,
  RegistryAgentCreateConfiguredWriteRoleV12,
  RegistryAgentCreateFreshClassifierRoleFactoryV12,
  RegistryAgentCreateFreshClassifierRoleV12,
  RegistryAgentCreateFreshDisclosureRoleFactoryV12,
  RegistryAgentCreateFreshDisclosureRoleV12,
  RegistryAgentCreateIdentifiersV12,
  RegistryAgentCreateIdOccupancyV12,
  RegistryAgentCreateOperationInsertV12,
  RegistryAuthenticatedRequestContextV12,
  RegistryStoredAgentCreateGraphV12,
} from "./registry-admin-policy-v12.ts";

const objectCreate = Object.create;
const objectDefineProperties = Object.defineProperties;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetPrototypeOf = Object.getPrototypeOf;
const objectPrototype = Object.prototype;
const reflectApply = Reflect.apply;
const reflectOwnKeys = Reflect.ownKeys;
const arrayPush = Array.prototype.push;
const weakSetAdd = WeakSet.prototype.add;
const weakSetHas = WeakSet.prototype.has;
const stringIncludes = String.prototype.includes;
const regExpTest = RegExp.prototype.test;
const uint8ArraySet = Uint8Array.prototype.set;

const INT64_MAX = 9_223_372_036_854_775_807n;
const PLATFORM_ID = /^(?:rwo_|agt_|asn_|aud_|trc_|ins_|was_|act_)[A-Za-z0-9_-]{22}$/;

const AGENT_CREATE_ADMISSION_SQL = `WITH
  clock AS MATERIALIZED (
    SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
  ),
  identity AS MATERIALIZED (
    SELECT
      clock.now_ms AS now_ms,
      min(auth.expires_at_ms, auth.provider_expires_at_ms) AS authority_expires_at_ms,
      auth.issuer AS issuer,
      auth.org_id AS org_id,
      auth.application_id AS application_id,
      auth.installation_id AS installation_id,
      auth.auth_session_id AS auth_session_id,
      auth.actor_id AS actor_id
    FROM clock
    JOIN main.web_auth_sessions AS auth
      ON auth.org_id COLLATE BINARY = ? COLLATE BINARY
     AND auth.application_id COLLATE BINARY = ? COLLATE BINARY
     AND auth.installation_id COLLATE BINARY = ? COLLATE BINARY
     AND auth.auth_session_id COLLATE BINARY = ? COLLATE BINARY
     AND auth.actor_id COLLATE BINARY = ? COLLATE BINARY
     AND auth.issuer COLLATE BINARY = ? COLLATE BINARY
    JOIN main.web_application_installations AS installation
      ON installation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND installation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
     AND installation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    JOIN main.platform_actor_identities AS actor
      ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
     AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
     AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    JOIN main.platform_service_principals AS service
      ON service.service_principal_id COLLATE BINARY = ? COLLATE BINARY
    WHERE auth.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
      AND auth.created_at_ms <= clock.now_ms
      AND clock.now_ms < auth.expires_at_ms
      AND clock.now_ms < auth.provider_expires_at_ms
    LIMIT 1
  ),
  grant_candidates AS MATERIALIZED (
    SELECT
      CASE subject.subject_kind
        WHEN 'ROLE' THEN 2
        WHEN 'GROUP' THEN 1
      END AS priority,
      selector.subject_kind AS subject_kind,
      selector.subject_issuer AS subject_issuer,
      selector.subject_id AS subject_id,
      selector.current_revision AS authorization_revision
    FROM identity
    JOIN main.web_auth_session_subjects AS subject
      ON subject.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND subject.application_id COLLATE BINARY = identity.application_id COLLATE BINARY
     AND subject.installation_id COLLATE BINARY = identity.installation_id COLLATE BINARY
     AND subject.auth_session_id COLLATE BINARY = identity.auth_session_id COLLATE BINARY
     AND subject.subject_kind COLLATE BINARY IN ('ROLE' COLLATE BINARY, 'GROUP' COLLATE BINARY)
    JOIN main.platform_org_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'AGENT_CREATE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY = subject.subject_kind COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY = identity.issuer COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = subject.subject_id COLLATE BINARY
    JOIN main.platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
     AND revision.changed_at_ms <= identity.now_ms
    UNION ALL
    SELECT
      0 AS priority,
      selector.subject_kind AS subject_kind,
      selector.subject_issuer AS subject_issuer,
      selector.subject_id AS subject_id,
      selector.current_revision AS authorization_revision
    FROM identity
    JOIN main.platform_org_admin_action_grants AS selector
      ON selector.org_id COLLATE BINARY = identity.org_id COLLATE BINARY
     AND selector.action COLLATE BINARY IS 'AGENT_CREATE' COLLATE BINARY
     AND selector.subject_kind COLLATE BINARY IS 'ACTOR' COLLATE BINARY
     AND selector.subject_issuer COLLATE BINARY IS '' COLLATE BINARY
     AND selector.subject_id COLLATE BINARY = identity.actor_id COLLATE BINARY
    JOIN main.platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision IS selector.current_revision
     AND revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
     AND revision.changed_at_ms <= identity.now_ms
  ),
  chosen AS MATERIALIZED (
    SELECT subject_kind, subject_issuer, subject_id, authorization_revision
    FROM grant_candidates
    ORDER BY priority, subject_issuer COLLATE BINARY, subject_id COLLATE BINARY
    LIMIT 1
  )
SELECT
  CASE
    WHEN identity.now_ms IS NULL THEN 'UNAUTHENTICATED'
    WHEN chosen.subject_kind IS NULL THEN 'FORBIDDEN'
    ELSE 'AUTHORIZED'
  END AS kind,
  clock.now_ms AS now_ms,
  identity.authority_expires_at_ms AS authority_expires_at_ms,
  chosen.subject_kind AS matched_subject_kind,
  chosen.subject_issuer AS matched_subject_issuer,
  chosen.subject_id AS matched_subject_id,
  chosen.authorization_revision AS authorization_revision
FROM clock
LEFT JOIN identity ON 1 = 1
LEFT JOIN chosen ON 1 = 1`;

const SELECT_REQUEST_KEY_VERIFIER_SQL = `SELECT registry_request_key_verifier
FROM main.web_registry_request_key_profiles
WHERE org_id COLLATE BINARY = ? COLLATE BINARY
  AND application_id COLLATE BINARY = ? COLLATE BINARY
  AND installation_id COLLATE BINARY = ? COLLATE BINARY`;

const INSERT_REQUEST_KEY_PROFILE_SQL = `INSERT INTO main.web_registry_request_key_profiles(
  org_id, application_id, installation_id,
  registry_request_key_verifier,
  created_by_service_principal_id, created_trace_id, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER)
)`;

const SELECT_AGENT_CREATE_ID_OCCUPANCY_SQL = `SELECT
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE operation_id COLLATE BINARY = ? COLLATE BINARY) AS operation_id_count,
  (SELECT count(*) FROM main.platform_agents
    WHERE agent_id COLLATE BINARY = ? COLLATE BINARY) AS agent_id_count,
  (SELECT count(*) FROM main.platform_actor_assertions
    WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY) AS assertion_id_count,
  (SELECT count(*) FROM main.platform_actor_audit_events
    WHERE audit_event_id COLLATE BINARY = ? COLLATE BINARY) AS audit_event_id_count,
  (SELECT count(*) FROM main.web_registry_write_operations
    WHERE trace_id COLLATE BINARY = ? COLLATE BINARY) AS trace_id_count`;

const SELECT_AGENT_CREATE_GRAPH_SQL = `SELECT
  operation.operation_id AS operation_id,
  operation.org_id AS org_id,
  operation.application_id AS application_id,
  operation.installation_id AS installation_id,
  operation.auth_session_id AS auth_session_id,
  operation.actor_id AS actor_id,
  operation.canonical_request_bytes AS canonical_request_bytes,
  operation.canonical_request_digest AS canonical_request_digest,
  operation.assertion_id AS assertion_id,
  operation.audit_event_id AS audit_event_id,
  operation.trace_id AS trace_id,
  operation.executor_service_principal_id AS executor_service_principal_id,
  operation.issued_at_ms AS issued_at_ms,
  operation.expires_at_ms AS expires_at_ms,
  operation.committed_at_ms AS committed_at_ms,
  operation.agent_id AS agent_id,
  assertion.matched_subject_kind AS matched_subject_kind,
  assertion.matched_subject_issuer AS matched_subject_issuer,
  assertion.matched_subject_id AS matched_subject_id,
  assertion.authorization_revision AS authorization_revision,
  agent.display_name AS display_name,
  agent.status AS agent_status,
  agent.created_by_actor_id AS agent_created_by_actor_id,
  agent.created_by_actor_assertion_id AS agent_created_by_assertion_id,
  agent.created_by_write_operation_id AS agent_created_by_operation_id,
  agent.created_trace_id AS agent_created_trace_id,
  agent.created_at_ms AS agent_created_at_ms
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
 AND assertion.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND assertion.auth_session_id COLLATE BINARY = operation.auth_session_id COLLATE BINARY
 AND assertion.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
 AND assertion.action COLLATE BINARY IS 'AGENT_CREATE' COLLATE BINARY
 AND assertion.authorization_plane COLLATE BINARY IS 'ORG_ADMIN' COLLATE BINARY
 AND assertion.authorizing_action COLLATE BINARY IS 'AGENT_CREATE' COLLATE BINARY
 AND assertion.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND assertion.application_id IS NULL
 AND assertion.installation_id IS NULL
 AND assertion.session_id IS NULL
 AND assertion.conversation_id IS NULL
 AND assertion.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
 AND assertion.expires_at_ms IS operation.expires_at_ms
 AND assertion.created_at_ms IS operation.committed_at_ms
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
 AND audit.audit_action COLLATE BINARY IS 'AGENT_CREATED' COLLATE BINARY
 AND audit.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND audit.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
 AND audit.executor_service_principal_id COLLATE BINARY = operation.executor_service_principal_id COLLATE BINARY
 AND audit.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
 AND audit.created_at_ms IS operation.committed_at_ms
 AND audit.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
JOIN main.platform_agents AS agent
  ON agent.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND agent.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND agent.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
 AND agent.created_by_actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY
 AND agent.created_by_actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND agent.created_by_write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
 AND agent.created_trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
 AND agent.created_at_ms IS operation.committed_at_ms
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY
  AND operation.authorizing_action COLLATE BINARY IS 'AGENT_CREATE' COLLATE BINARY
  AND operation.fact_kind COLLATE BINARY IS 'AGENT' COLLATE BINARY
  AND operation.agent_fact_assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  AND operation.session_id IS NULL
  AND operation.conversation_id IS NULL
LIMIT 1`;

const INSERT_AGENT_CREATE_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations(
  operation_id, org_id, application_id, installation_id,
  auth_session_id, actor_id, authorizing_action, fact_kind,
  canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id,
  executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
  agent_id, agent_fact_assertion_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'AGENT_CREATE', 'AGENT',
  ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
  ?, ?
)
RETURNING committed_at_ms`;

const INSERT_AGENT_CREATE_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions(
  assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
  action, authorization_plane, authorizing_action, agent_id,
  matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision, trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, ?, ?, ?,
  'AGENT_CREATE', 'ORG_ADMIN', 'AGENT_CREATE', ?,
  ?, ?, ?, ?, ?, ?, ?
)`;

const INSERT_AGENT_CREATE_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events(
  audit_event_id, actor_assertion_id, write_operation_id, audit_action,
  org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
  agent_id
) VALUES (
  ?, ?, ?, 'AGENT_CREATED', ?, ?, ?, ?, ?, ?
)`;

const INSERT_AGENT_SQL = `INSERT INTO main.platform_agents(
  org_id, agent_id, display_name, status,
  current_config_version, next_config_version, row_version,
  created_by_actor_id, created_by_actor_assertion_id,
  created_by_write_operation_id, created_trace_id,
  created_at_ms, updated_at_ms
) VALUES (
  ?, ?, ?, 'ACTIVE', NULL, 1, 1,
  ?, ?, ?, ?, ?, ?
)`;

const ADMISSION_ROW_KEYS = objectFreeze([
  "kind",
  "now_ms",
  "authority_expires_at_ms",
  "matched_subject_kind",
  "matched_subject_issuer",
  "matched_subject_id",
  "authorization_revision",
]);
const OCCUPANCY_ROW_KEYS = objectFreeze([
  "operation_id_count",
  "agent_id_count",
  "assertion_id_count",
  "audit_event_id_count",
  "trace_id_count",
]);
const GRAPH_ROW_KEYS = objectFreeze([
  "operation_id",
  "org_id",
  "application_id",
  "installation_id",
  "auth_session_id",
  "actor_id",
  "canonical_request_bytes",
  "canonical_request_digest",
  "assertion_id",
  "audit_event_id",
  "trace_id",
  "executor_service_principal_id",
  "issued_at_ms",
  "expires_at_ms",
  "committed_at_ms",
  "agent_id",
  "matched_subject_kind",
  "matched_subject_issuer",
  "matched_subject_id",
  "authorization_revision",
  "display_name",
  "agent_status",
  "agent_created_by_actor_id",
  "agent_created_by_assertion_id",
  "agent_created_by_operation_id",
  "agent_created_trace_id",
  "agent_created_at_ms",
]);

export interface RegistryAgentCreateSqliteProviderInputV12 {
  readonly configuredWriteDatabase: DatabaseSync;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshDisclosureConnection: () => unknown;
}

export interface RegistryAgentCreateSqliteProviderV12 {
  readonly configuredWriteRole: RegistryAgentCreateConfiguredWriteRoleV12;
  readonly openFreshClassifierRole: RegistryAgentCreateFreshClassifierRoleFactoryV12;
  readonly openFreshDisclosureRole: RegistryAgentCreateFreshDisclosureRoleFactoryV12;
}

function fail(message: string): never {
  throw new Error(`Registry Agent-create SQLite provider: ${message}`);
}

function frozenRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = objectCreate(null) as Result;
  const descriptors: PropertyDescriptorMap = objectCreate(null) as PropertyDescriptorMap;
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    descriptors[entry[0]] = { value: entry[1], enumerable: true };
  }
  objectDefineProperties(value, descriptors);
  return objectFreeze(value);
}

function exactRow(
  value: unknown,
  expectedKeys: readonly string[],
  label: string,
): Record<string, unknown> {
  if (value === null || typeof value !== "object" || objectGetPrototypeOf(value) !== null) {
    fail(`${label} is not a null-prototype SQLite row`);
  }
  const keys = reflectOwnKeys(value);
  if (keys.length !== expectedKeys.length) fail(`${label} has an unexpected column count`);
  for (let index = 0; index < keys.length; index += 1) {
    if (keys[index] !== expectedKeys[index]) fail(`${label} has unexpected columns or order`);
    const descriptor = objectGetOwnPropertyDescriptor(value, keys[index]!);
    if (descriptor === undefined || !("value" in descriptor) || !descriptor.enumerable) {
      fail(`${label} exposes a non-data column`);
    }
  }
  return value as Record<string, unknown>;
}

function requireText(value: unknown, minimum: number, maximum: number, label: string): string {
  if (
    typeof value !== "string" ||
    value.length < minimum ||
    value.length > maximum ||
    (reflectApply(stringIncludes, value, ["\0"]) as boolean)
  ) {
    fail(`${label} is outside its text domain`);
  }
  return value;
}

function requirePlatformId(value: unknown, prefix: string, label: string): string {
  if (
    typeof value !== "string" ||
    !(reflectApply(regExpTest, PLATFORM_ID, [value]) as boolean) ||
    value.slice(0, 4) !== prefix
  ) {
    fail(`${label} is outside its id domain`);
  }
  return value;
}

function requireInt64(value: unknown, label: string, minimum = 0n): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    fail(`${label} is outside its INTEGER domain`);
  }
  return value;
}

function copyBytes(value: unknown, minimum: number, maximum: number, label: string): Uint8Array {
  if (
    !(value instanceof Uint8Array) ||
    objectGetPrototypeOf(value) !== Uint8Array.prototype ||
    value.byteLength < minimum ||
    value.byteLength > maximum ||
    value.byteOffset !== 0 ||
    value.byteLength !== value.buffer.byteLength
  ) {
    fail(`${label} is outside its BLOB domain`);
  }
  const owned = new Uint8Array(value.byteLength);
  reflectApply(uint8ArraySet, owned, [value]);
  return owned;
}

function requireSubjectKind(value: unknown): "ACTOR" | "GROUP" | "ROLE" {
  if (value !== "ACTOR" && value !== "GROUP" && value !== "ROLE") {
    fail("matched subject kind is invalid");
  }
  return value;
}

function assertReceiver(brand: WeakSet<object>, value: unknown, label: string): void {
  if (
    value === null ||
    (typeof value !== "object" && typeof value !== "function") ||
    !(reflectApply(weakSetHas, brand, [value as object]) as boolean)
  ) {
    throw new TypeError(`invalid ${label} receiver`);
  }
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function pragmaInteger(database: DatabaseSync, name: string): bigint {
  const statement = bigintStatement(database, `PRAGMA ${name}`);
  const row = exactRow(statement.get(), [name], `PRAGMA ${name}`);
  return requireInt64(row[name], `PRAGMA ${name}`);
}

function assertConfiguredConnection(database: DatabaseSync, queryOnly: 0n | 1n): void {
  if (database.isTransaction) fail("connection must not enter the provider with an open transaction");
  const expected = [
    ["foreign_keys", 1n],
    ["recursive_triggers", 1n],
    ["ignore_check_constraints", 0n],
    ["defer_foreign_keys", 0n],
    ["trusted_schema", 0n],
    ["query_only", queryOnly],
  ] as const;
  for (let index = 0; index < expected.length; index += 1) {
    const entry = expected[index]!;
    if (pragmaInteger(database, entry[0]) !== entry[1]) {
      fail(`connection PRAGMA ${entry[0]} is not ${entry[1]}`);
    }
  }
}

function assertWriteTransaction(database: DatabaseSync): void {
  if (!database.isTransaction) fail("write data method requires the configured transaction");
}

function databaseLocation(database: DatabaseSync, label: string, requireMainOnly: boolean): string {
  const rows = database.prepare("PRAGMA database_list").all() as readonly Record<string, unknown>[];
  const location = database.location("main");
  const mainRows = rows.filter((row) => row.name === "main");
  if (
    mainRows.length !== 1 ||
    (requireMainOnly && rows.length !== 1) ||
    (!requireMainOnly && rows.some((row) => row.name !== "main" && row.name !== "temp")) ||
    typeof location !== "string" || location === ":memory:" || !isAbsolute(location) ||
    location.includes("\0") || new TextEncoder().encode(location).byteLength > 32_768
  ) fail(`${label} must expose exactly one absolute disk-backed main database`);
  return location;
}

function adoptFreshReadConnection(
  opener: () => unknown,
  configuredWriteDatabase: DatabaseSync,
  expectedLocation: string,
  seenConnections: WeakSet<DatabaseSync>,
  label: string,
): DatabaseSync {
  let opened: unknown;
  try { opened = reflectApply(opener, undefined, []); }
  catch { fail(`${label} opener failed`); }
  if (
    opened === null || typeof opened !== "object" || utilTypes.isProxy(opened) ||
    !(opened instanceof DatabaseSync) || objectGetPrototypeOf(opened) !== DatabaseSync.prototype
  ) fail(`${label} opener returned the wrong driver arm`);
  const database = opened;
  if (
    database === configuredWriteDatabase || !database.isOpen || database.isTransaction ||
    (reflectApply(weakSetHas, seenConnections, [database]) as boolean)
  ) fail(`${label} opener returned a non-fresh connection`);
  reflectApply(weakSetAdd, seenConnections, [database]);
  try {
    if (databaseLocation(database, label, true) !== expectedLocation) {
      fail(`${label} opener returned a different database`);
    }
    database.exec(`
      PRAGMA recursive_triggers = ON;
      PRAGMA ignore_check_constraints = OFF;
      PRAGMA defer_foreign_keys = OFF;
      PRAGMA trusted_schema = OFF;
      PRAGMA query_only = ON;
    `);
    assertConfiguredConnection(database, 1n);
    return database;
  } catch (cause) {
    try { database.close(); }
    catch (closeCause) {
      throw new AggregateError(
        [cause, closeCause],
        `${label} adoption and cleanup both failed`,
      );
    }
    throw cause;
  }
}

function captureProviderInput(input: RegistryAgentCreateSqliteProviderInputV12): Readonly<{
  readonly configuredWriteDatabase: DatabaseSync;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshDisclosureConnection: () => unknown;
}> {
  if (input === null || typeof input !== "object" || utilTypes.isProxy(input)) {
    throw new TypeError("Agent-create provider input must be a non-proxy record");
  }
  const prototype = objectGetPrototypeOf(input);
  if (prototype !== null && prototype !== objectPrototype) {
    throw new TypeError("Agent-create provider input has an invalid prototype");
  }
  const keys = reflectOwnKeys(input);
  const expected = [
    "configuredWriteDatabase", "openFreshClassifierConnection", "openFreshDisclosureConnection",
  ] as const;
  if (keys.length !== expected.length || keys.some((key, index) => key !== expected[index])) {
    throw new TypeError("Agent-create provider input fields or order are invalid");
  }
  const values: unknown[] = [];
  for (const key of expected) {
    const descriptor = objectGetOwnPropertyDescriptor(input, key);
    if (descriptor === undefined || !("value" in descriptor) || !descriptor.enumerable) {
      throw new TypeError(`Agent-create provider input.${key} must be an own data property`);
    }
    reflectApply(arrayPush, values, [descriptor.value]);
  }
  if (
    values[0] === null || typeof values[0] !== "object" || utilTypes.isProxy(values[0]) ||
    !(values[0] instanceof DatabaseSync) ||
    objectGetPrototypeOf(values[0]) !== DatabaseSync.prototype
  ) throw new TypeError("configuredWriteDatabase must be a direct node:sqlite DatabaseSync");
  if (
    typeof values[1] !== "function" || utilTypes.isProxy(values[1]) ||
    typeof values[2] !== "function" || utilTypes.isProxy(values[2])
  ) throw new TypeError("Agent-create fresh openers must be direct functions");
  return objectFreeze({
    configuredWriteDatabase: values[0] as DatabaseSync,
    openFreshClassifierConnection: values[1] as () => unknown,
    openFreshDisclosureConnection: values[2] as () => unknown,
  });
}

function parseAdmission(value: unknown): RegistryAgentCreateAdmissionV12 {
  const row = exactRow(value, ADMISSION_ROW_KEYS, "Agent-create admission row");
  const nowMs = requireInt64(row.now_ms, "Agent-create admission clock");
  if (row.kind === "UNAUTHENTICATED") {
    if (
      row.authority_expires_at_ms !== null ||
      row.matched_subject_kind !== null ||
      row.matched_subject_issuer !== null ||
      row.matched_subject_id !== null ||
      row.authorization_revision !== null
    ) fail("unauthenticated admission row carries authority data");
    return frozenRecord([["kind", "UNAUTHENTICATED"]]);
  }
  const authorityExpiresAtMs = requireInt64(
    row.authority_expires_at_ms,
    "Agent-create authority expiry",
  );
  if (nowMs >= authorityExpiresAtMs) fail("Agent-create admission is already expired");
  if (row.kind === "FORBIDDEN") {
    if (
      row.matched_subject_kind !== null ||
      row.matched_subject_issuer !== null ||
      row.matched_subject_id !== null ||
      row.authorization_revision !== null
    ) fail("forbidden admission row carries grant data");
    return frozenRecord([["kind", "FORBIDDEN"]]);
  }
  if (row.kind !== "AUTHORIZED") fail("Agent-create admission kind is invalid");
  const subjectKind = requireSubjectKind(row.matched_subject_kind);
  const subjectIssuer = requireText(row.matched_subject_issuer, 0, 1_024, "matched subject issuer");
  const subjectId = requireText(row.matched_subject_id, 1, 1_024, "matched subject id");
  if (subjectKind === "ACTOR") {
    if (subjectIssuer !== "") fail("ACTOR admission has a non-empty issuer");
    requirePlatformId(subjectId, "act_", "ACTOR admission subject id");
  } else if (subjectIssuer.length === 0) {
    fail("GROUP/ROLE admission has an empty issuer");
  }
  const authorizationRevision = requireInt64(
    row.authorization_revision,
    "Agent-create authorization revision",
    1n,
  );
  return frozenRecord([
    ["kind", "AUTHORIZED"],
    ["nowMs", nowMs],
    ["authorityExpiresAtMs", authorityExpiresAtMs],
    ["matchedSubjectKind", subjectKind],
    ["matchedSubjectIssuer", subjectIssuer],
    ["matchedSubjectId", subjectId],
    ["authorizationRevision", authorizationRevision],
  ]);
}

function parseOccupancy(value: unknown): RegistryAgentCreateIdOccupancyV12 {
  const row = exactRow(value, OCCUPANCY_ROW_KEYS, "Agent-create id-occupancy row");
  return frozenRecord([
    ["operationIdCount", requireInt64(row.operation_id_count, "operation-id count")],
    ["agentIdCount", requireInt64(row.agent_id_count, "agent-id count")],
    ["assertionIdCount", requireInt64(row.assertion_id_count, "assertion-id count")],
    ["auditEventIdCount", requireInt64(row.audit_event_id_count, "audit-event-id count")],
    ["traceIdCount", requireInt64(row.trace_id_count, "trace-id count")],
  ]);
}

function parseGraph(value: unknown): RegistryStoredAgentCreateGraphV12 | null {
  if (value === undefined) return null;
  const row = exactRow(value, GRAPH_ROW_KEYS, "stored Agent-create graph row");
  const operationId = requirePlatformId(row.operation_id, "rwo_", "operation id");
  const orgId = requireText(row.org_id, 1, 1_024, "organization id");
  const applicationId = requireText(row.application_id, 1, 1_024, "application id");
  const installationId = requirePlatformId(row.installation_id, "ins_", "installation id");
  const authSessionId = requirePlatformId(row.auth_session_id, "was_", "auth-session id");
  const actorId = requirePlatformId(row.actor_id, "act_", "actor id");
  const canonicalRequestBytes = copyBytes(
    row.canonical_request_bytes,
    1,
    67_108_864,
    "canonical request bytes",
  );
  const canonicalRequestDigest = copyBytes(
    row.canonical_request_digest,
    32,
    32,
    "canonical request digest",
  );
  const assertionId = requirePlatformId(row.assertion_id, "asn_", "assertion id");
  const auditEventId = requirePlatformId(row.audit_event_id, "aud_", "audit-event id");
  const traceId = requirePlatformId(row.trace_id, "trc_", "trace id");
  const executorServicePrincipalId = requireText(
    row.executor_service_principal_id,
    1,
    1_024,
    "executor service-principal id",
  );
  const issuedAtMs = requireInt64(row.issued_at_ms, "operation issue time");
  const expiresAtMs = requireInt64(row.expires_at_ms, "operation expiry");
  const committedAtMs = requireInt64(row.committed_at_ms, "operation commit time");
  if (!(issuedAtMs <= committedAtMs && committedAtMs < expiresAtMs)) {
    fail("stored Agent-create graph has an invalid time interval");
  }
  const agentId = requirePlatformId(row.agent_id, "agt_", "agent id");
  const matchedSubjectKind = requireSubjectKind(row.matched_subject_kind);
  const matchedSubjectIssuer = requireText(
    row.matched_subject_issuer,
    0,
    1_024,
    "matched subject issuer",
  );
  const matchedSubjectId = requireText(row.matched_subject_id, 1, 1_024, "matched subject id");
  const authorizationRevision = requireInt64(
    row.authorization_revision,
    "authorization revision",
    1n,
  );
  const displayName = requireText(row.display_name, 1, 256, "Agent display name");
  if (row.agent_status !== "ACTIVE") fail("created Agent status is not ACTIVE");
  const agentCreatedByActorId = requirePlatformId(
    row.agent_created_by_actor_id,
    "act_",
    "Agent creator actor id",
  );
  const agentCreatedByAssertionId = requirePlatformId(
    row.agent_created_by_assertion_id,
    "asn_",
    "Agent creator assertion id",
  );
  const agentCreatedByOperationId = requirePlatformId(
    row.agent_created_by_operation_id,
    "rwo_",
    "Agent creator operation id",
  );
  const agentCreatedTraceId = requirePlatformId(
    row.agent_created_trace_id,
    "trc_",
    "Agent creator trace id",
  );
  const agentCreatedAtMs = requireInt64(row.agent_created_at_ms, "Agent creation time");
  return frozenRecord([
    ["operationId", operationId],
    ["orgId", orgId],
    ["applicationId", applicationId],
    ["installationId", installationId],
    ["authSessionId", authSessionId],
    ["actorId", actorId],
    ["canonicalRequestBytes", canonicalRequestBytes],
    ["canonicalRequestDigest", canonicalRequestDigest],
    ["assertionId", assertionId],
    ["auditEventId", auditEventId],
    ["traceId", traceId],
    ["executorServicePrincipalId", executorServicePrincipalId],
    ["issuedAtMs", issuedAtMs],
    ["expiresAtMs", expiresAtMs],
    ["committedAtMs", committedAtMs],
    ["agentId", agentId],
    ["matchedSubjectKind", matchedSubjectKind],
    ["matchedSubjectIssuer", matchedSubjectIssuer],
    ["matchedSubjectId", matchedSubjectId],
    ["authorizationRevision", authorizationRevision],
    ["displayName", displayName],
    ["agentStatus", "ACTIVE"],
    ["agentCreatedByActorId", agentCreatedByActorId],
    ["agentCreatedByAssertionId", agentCreatedByAssertionId],
    ["agentCreatedByOperationId", agentCreatedByOperationId],
    ["agentCreatedTraceId", agentCreatedTraceId],
    ["agentCreatedAtMs", agentCreatedAtMs],
  ]);
}

function admissionBindings(
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
): readonly [string, string, string, string, string, string, string] {
  return objectFreeze([
    requireText(request.orgId, 1, 1_024, "request organization id"),
    requireText(request.applicationId, 1, 1_024, "request application id"),
    requirePlatformId(request.installationId, "ins_", "request installation id"),
    requirePlatformId(request.authSessionId, "was_", "request auth-session id"),
    requirePlatformId(request.actorId, "act_", "request actor id"),
    requireText(request.providerIssuer, 1, 1_024, "request provider issuer"),
    requireText(servicePrincipalId, 1, 1_024, "service-principal id"),
  ]);
}

function idBindings(
  ids: RegistryAgentCreateIdentifiersV12,
): readonly [string, string, string, string, string] {
  return objectFreeze([
    requirePlatformId(ids.operationId, "rwo_", "operation id"),
    requirePlatformId(ids.agentId, "agt_", "agent id"),
    requirePlatformId(ids.assertionId, "asn_", "assertion id"),
    requirePlatformId(ids.auditEventId, "aud_", "audit-event id"),
    requirePlatformId(ids.traceId, "trc_", "trace id"),
  ]);
}

type ReadStatements = Readonly<{
  admission: StatementSync;
  occupancy: StatementSync;
  graph: StatementSync;
}>;

function prepareReadStatements(database: DatabaseSync): ReadStatements {
  return objectFreeze({
    admission: bigintStatement(database, AGENT_CREATE_ADMISSION_SQL),
    occupancy: bigintStatement(database, SELECT_AGENT_CREATE_ID_OCCUPANCY_SQL),
    graph: bigintStatement(database, SELECT_AGENT_CREATE_GRAPH_SQL),
  });
}

function readAdmission(
  statement: StatementSync,
  request: RegistryAuthenticatedRequestContextV12,
  servicePrincipalId: string,
): RegistryAgentCreateAdmissionV12 {
  return parseAdmission(statement.get(...admissionBindings(request, servicePrincipalId)));
}

function readOccupancy(
  statement: StatementSync,
  ids: RegistryAgentCreateIdentifiersV12,
): RegistryAgentCreateIdOccupancyV12 {
  return parseOccupancy(statement.get(...idBindings(ids)));
}

function readGraph(
  statement: StatementSync,
  operationId: string,
): RegistryStoredAgentCreateGraphV12 | null {
  return parseGraph(statement.get(requirePlatformId(operationId, "rwo_", "operation id")));
}

function closeFreshRole(
  database: DatabaseSync,
  closed: WeakSet<object>,
  role: object,
): void {
  let rollbackCause: unknown;
  let closeCause: unknown;
  if (!database.isTransaction) {
    rollbackCause = new Error(
      "Registry Agent-create SQLite provider: fresh role lost its read transaction",
    );
  } else {
    try {
      database.exec("ROLLBACK");
    } catch (cause) {
      rollbackCause = cause;
    }
  }
  try {
    database.close();
  } catch (cause) {
    closeCause = cause;
  }
  reflectApply(weakSetAdd, closed, [role]);
  if (rollbackCause !== undefined && closeCause !== undefined) {
    throw new AggregateError(
      [rollbackCause, closeCause],
      "fresh Agent-create read transaction rollback and close both failed",
    );
  }
  if (rollbackCause !== undefined) throw rollbackCause;
  if (closeCause !== undefined) throw closeCause;
}

function cleanupFreshOpenFailure(database: DatabaseSync, cause: unknown): never {
  let rollbackCause: unknown;
  let closeCause: unknown;
  try {
    if (database.isTransaction) database.exec("ROLLBACK");
  } catch (cleanupCause) {
    rollbackCause = cleanupCause;
  }
  try {
    database.close();
  } catch (cleanupCause) {
    closeCause = cleanupCause;
  }
  if (rollbackCause !== undefined || closeCause !== undefined) {
    const causes: unknown[] = [cause];
    if (rollbackCause !== undefined) causes.push(rollbackCause);
    if (closeCause !== undefined) causes.push(closeCause);
    throw new AggregateError(causes, "fresh Agent-create role setup and cleanup failed");
  }
  throw cause;
}

/**
 * Build the fixed SQLite roles for the Agent-create vertical. The configured
 * writer connection remains caller-owned; every classifier/disclosure open is
 * a distinct read-only and query-only connection to the same database file.
 */
export function createRegistryAgentCreateSqliteProviderV12(
  input: RegistryAgentCreateSqliteProviderInputV12,
): RegistryAgentCreateSqliteProviderV12 {
  const captured = captureProviderInput(input);
  const configuredWriteDatabase = captured.configuredWriteDatabase;
  const expectedLocation = databaseLocation(configuredWriteDatabase, "configured writer", false);
  assertConfiguredConnection(configuredWriteDatabase, 0n);

  // Each role class and each factory has an independent provider-private brand.
  const writeRoleBrand = new WeakSet<object>();
  const classifierFactoryBrand = new WeakSet<object>();
  const classifierRoleBrand = new WeakSet<object>();
  const closedClassifierRoles = new WeakSet<object>();
  const disclosureFactoryBrand = new WeakSet<object>();
  const disclosureRoleBrand = new WeakSet<object>();
  const closedDisclosureRoles = new WeakSet<object>();
  const seenFreshConnections = new WeakSet<DatabaseSync>();

  const writeRead = prepareReadStatements(configuredWriteDatabase);
  const selectVerifier = bigintStatement(
    configuredWriteDatabase,
    SELECT_REQUEST_KEY_VERIFIER_SQL,
  );
  const insertProfile = bigintStatement(configuredWriteDatabase, INSERT_REQUEST_KEY_PROFILE_SQL);
  const insertOperation = bigintStatement(
    configuredWriteDatabase,
    INSERT_AGENT_CREATE_OPERATION_SQL,
  );
  const insertAssertion = bigintStatement(
    configuredWriteDatabase,
    INSERT_AGENT_CREATE_ASSERTION_SQL,
  );
  const insertAudit = bigintStatement(configuredWriteDatabase, INSERT_AGENT_CREATE_AUDIT_SQL);
  const insertAgentStatement = bigintStatement(configuredWriteDatabase, INSERT_AGENT_SQL);

  const writeRole = objectCreate(null) as RegistryAgentCreateConfiguredWriteRoleV12;
  objectDefineProperties(writeRole, {
    beginImmediate: {
      enumerable: true,
      value: function beginImmediate(this: RegistryAgentCreateConfiguredWriteRoleV12): void {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        if (configuredWriteDatabase.isTransaction) fail("configured writer already has a transaction");
        configuredWriteDatabase.exec("BEGIN IMMEDIATE");
      },
    },
    commit: {
      enumerable: true,
      value: function commit(this: RegistryAgentCreateConfiguredWriteRoleV12): void {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        if (!configuredWriteDatabase.isTransaction) fail("configured writer has no transaction to commit");
        configuredWriteDatabase.exec("COMMIT");
      },
    },
    rollback: {
      enumerable: true,
      value: function rollback(this: RegistryAgentCreateConfiguredWriteRoleV12): void {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        if (!configuredWriteDatabase.isTransaction) fail("configured writer has no transaction to roll back");
        configuredWriteDatabase.exec("ROLLBACK");
      },
    },
    isTransactionOpen: {
      enumerable: true,
      value: function isTransactionOpen(this: RegistryAgentCreateConfiguredWriteRoleV12): boolean {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        return configuredWriteDatabase.isTransaction;
      },
    },
    selectAgentCreateAdmission: {
      enumerable: true,
      value: function selectAgentCreateAdmission(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        request: RegistryAuthenticatedRequestContextV12,
        servicePrincipalId: string,
      ): RegistryAgentCreateAdmissionV12 {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        return readAdmission(writeRead.admission, request, servicePrincipalId);
      },
    },
    selectRegistryRequestKeyVerifier: {
      enumerable: true,
      value: function selectRegistryRequestKeyVerifier(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        orgId: string,
        applicationId: string,
        installationId: string,
      ): Uint8Array | null {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        const rowValue = selectVerifier.get(
          requireText(orgId, 1, 1_024, "profile organization id"),
          requireText(applicationId, 1, 1_024, "profile application id"),
          requirePlatformId(installationId, "ins_", "profile installation id"),
        );
        if (rowValue === undefined) return null;
        const row = exactRow(
          rowValue,
          ["registry_request_key_verifier"],
          "Registry request-key profile row",
        );
        return copyBytes(
          row.registry_request_key_verifier,
          32,
          32,
          "Registry request-key verifier",
        );
      },
    },
    insertRegistryRequestKeyProfile: {
      enumerable: true,
      value: function insertRegistryRequestKeyProfile(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        orgId: string,
        applicationId: string,
        installationId: string,
        verifier: Uint8Array,
        servicePrincipalId: string,
        traceId: string,
      ): void {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        assertWriteTransaction(configuredWriteDatabase);
        insertProfile.run(
          requireText(orgId, 1, 1_024, "profile organization id"),
          requireText(applicationId, 1, 1_024, "profile application id"),
          requirePlatformId(installationId, "ins_", "profile installation id"),
          copyBytes(verifier, 32, 32, "Registry request-key verifier"),
          requireText(servicePrincipalId, 1, 1_024, "profile service-principal id"),
          requirePlatformId(traceId, "trc_", "profile trace id"),
        );
      },
    },
    selectAgentCreateIdOccupancy: {
      enumerable: true,
      value: function selectAgentCreateIdOccupancy(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        ids: RegistryAgentCreateIdentifiersV12,
      ): RegistryAgentCreateIdOccupancyV12 {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        return readOccupancy(writeRead.occupancy, ids);
      },
    },
    selectAgentCreateGraph: {
      enumerable: true,
      value: function selectAgentCreateGraph(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        operationId: string,
      ): RegistryStoredAgentCreateGraphV12 | null {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        return readGraph(writeRead.graph, operationId);
      },
    },
    insertAgentCreateOperation: {
      enumerable: true,
      value: function insertAgentCreateOperation(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        value: RegistryAgentCreateOperationInsertV12,
      ): bigint {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        assertWriteTransaction(configuredWriteDatabase);
        const operationId = requirePlatformId(value.operationId, "rwo_", "operation id");
        const assertionId = requirePlatformId(value.assertionId, "asn_", "assertion id");
        const rowValue = insertOperation.get(
          operationId,
          requireText(value.orgId, 1, 1_024, "operation organization id"),
          requireText(value.applicationId, 1, 1_024, "operation application id"),
          requirePlatformId(value.installationId, "ins_", "operation installation id"),
          requirePlatformId(value.authSessionId, "was_", "operation auth-session id"),
          requirePlatformId(value.actorId, "act_", "operation actor id"),
          copyBytes(value.canonicalRequestBytes, 1, 67_108_864, "canonical request bytes"),
          copyBytes(value.canonicalRequestDigest, 32, 32, "canonical request digest"),
          assertionId,
          requirePlatformId(value.auditEventId, "aud_", "audit-event id"),
          requirePlatformId(value.traceId, "trc_", "operation trace id"),
          requireText(
            value.executorServicePrincipalId,
            1,
            1_024,
            "executor service-principal id",
          ),
          requireInt64(value.issuedAtMs, "operation issue time"),
          requireInt64(value.expiresAtMs, "operation expiry"),
          requirePlatformId(value.agentId, "agt_", "operation agent id"),
          assertionId,
        );
        const row = exactRow(rowValue, ["committed_at_ms"], "operation INSERT RETURNING row");
        return requireInt64(row.committed_at_ms, "operation commit time");
      },
    },
    insertAgentCreateAssertion: {
      enumerable: true,
      value: function insertAgentCreateAssertion(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        fact: RegistryAgentCreateCommittedFactV12,
      ): void {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        assertWriteTransaction(configuredWriteDatabase);
        const operation = fact.operation;
        insertAssertion.run(
          requirePlatformId(operation.assertionId, "asn_", "assertion id"),
          requireText(operation.orgId, 1, 1_024, "assertion organization id"),
          requirePlatformId(operation.authSessionId, "was_", "assertion auth-session id"),
          requirePlatformId(operation.actorId, "act_", "assertion actor id"),
          requirePlatformId(operation.operationId, "rwo_", "assertion operation id"),
          requirePlatformId(operation.agentId, "agt_", "assertion agent id"),
          requireSubjectKind(fact.matchedSubjectKind),
          requireText(fact.matchedSubjectIssuer, 0, 1_024, "assertion subject issuer"),
          requireText(fact.matchedSubjectId, 1, 1_024, "assertion subject id"),
          requireInt64(fact.authorizationRevision, "assertion authorization revision", 1n),
          requirePlatformId(operation.traceId, "trc_", "assertion trace id"),
          requireInt64(operation.expiresAtMs, "assertion expiry"),
          requireInt64(fact.committedAtMs, "assertion creation time"),
        );
      },
    },
    insertAgentCreateAuditEvent: {
      enumerable: true,
      value: function insertAgentCreateAuditEvent(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        fact: RegistryAgentCreateCommittedFactV12,
      ): void {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        assertWriteTransaction(configuredWriteDatabase);
        const operation = fact.operation;
        insertAudit.run(
          requirePlatformId(operation.auditEventId, "aud_", "audit-event id"),
          requirePlatformId(operation.assertionId, "asn_", "audit assertion id"),
          requirePlatformId(operation.operationId, "rwo_", "audit operation id"),
          requireText(operation.orgId, 1, 1_024, "audit organization id"),
          requirePlatformId(operation.actorId, "act_", "audit actor id"),
          requireText(
            operation.executorServicePrincipalId,
            1,
            1_024,
            "audit executor service-principal id",
          ),
          requirePlatformId(operation.traceId, "trc_", "audit trace id"),
          requireInt64(fact.committedAtMs, "audit creation time"),
          requirePlatformId(operation.agentId, "agt_", "audit agent id"),
        );
      },
    },
    insertAgent: {
      enumerable: true,
      value: function insertAgent(
        this: RegistryAgentCreateConfiguredWriteRoleV12,
        fact: RegistryAgentCreateCommittedFactV12,
      ): void {
        assertReceiver(writeRoleBrand, this, "Agent-create configured-write role");
        assertWriteTransaction(configuredWriteDatabase);
        const operation = fact.operation;
        const committedAtMs = requireInt64(fact.committedAtMs, "Agent creation time");
        insertAgentStatement.run(
          requireText(operation.orgId, 1, 1_024, "Agent organization id"),
          requirePlatformId(operation.agentId, "agt_", "Agent id"),
          requireText(fact.displayName, 1, 256, "Agent display name"),
          requirePlatformId(operation.actorId, "act_", "Agent creator actor id"),
          requirePlatformId(operation.assertionId, "asn_", "Agent creator assertion id"),
          requirePlatformId(operation.operationId, "rwo_", "Agent creator operation id"),
          requirePlatformId(operation.traceId, "trc_", "Agent creator trace id"),
          committedAtMs,
          committedAtMs,
        );
      },
    },
  });
  reflectApply(weakSetAdd, writeRoleBrand, [writeRole]);
  objectFreeze(writeRole);

  const classifierFactory = objectCreate(null) as RegistryAgentCreateFreshClassifierRoleFactoryV12;
  objectDefineProperties(classifierFactory, {
    open: {
      enumerable: true,
      value: function open(this: RegistryAgentCreateFreshClassifierRoleFactoryV12): RegistryAgentCreateFreshClassifierRoleV12 {
        assertReceiver(classifierFactoryBrand, this, "Agent-create classifier-role factory");
        const database = adoptFreshReadConnection(
          captured.openFreshClassifierConnection,
          configuredWriteDatabase,
          expectedLocation,
          seenFreshConnections,
          "Agent-create classifier",
        );
        try {
          database.exec("BEGIN");
          const statements = prepareReadStatements(database);
          const role = objectCreate(null) as RegistryAgentCreateFreshClassifierRoleV12;
          objectDefineProperties(role, {
            selectAgentCreateIdOccupancy: {
              enumerable: true,
              value: function selectAgentCreateIdOccupancy(
                this: RegistryAgentCreateFreshClassifierRoleV12,
                ids: RegistryAgentCreateIdentifiersV12,
              ): RegistryAgentCreateIdOccupancyV12 {
                assertReceiver(classifierRoleBrand, this, "Agent-create classifier role");
                if (reflectApply(weakSetHas, closedClassifierRoles, [this as object]) as boolean) {
                  fail("classifier role is closed");
                }
                return readOccupancy(statements.occupancy, ids);
              },
            },
            selectAgentCreateGraph: {
              enumerable: true,
              value: function selectAgentCreateGraph(
                this: RegistryAgentCreateFreshClassifierRoleV12,
                operationId: string,
              ): RegistryStoredAgentCreateGraphV12 | null {
                assertReceiver(classifierRoleBrand, this, "Agent-create classifier role");
                if (reflectApply(weakSetHas, closedClassifierRoles, [this as object]) as boolean) {
                  fail("classifier role is closed");
                }
                return readGraph(statements.graph, operationId);
              },
            },
            close: {
              enumerable: true,
              value: function close(this: RegistryAgentCreateFreshClassifierRoleV12): void {
                assertReceiver(classifierRoleBrand, this, "Agent-create classifier role");
                if (reflectApply(weakSetHas, closedClassifierRoles, [this as object]) as boolean) {
                  fail("classifier role is already closed");
                }
                closeFreshRole(database, closedClassifierRoles, this as object);
              },
            },
          });
          reflectApply(weakSetAdd, classifierRoleBrand, [role]);
          return objectFreeze(role);
        } catch (cause) {
          cleanupFreshOpenFailure(database, cause);
        }
      },
    },
  });
  reflectApply(weakSetAdd, classifierFactoryBrand, [classifierFactory]);
  objectFreeze(classifierFactory);

  const disclosureFactory = objectCreate(null) as RegistryAgentCreateFreshDisclosureRoleFactoryV12;
  objectDefineProperties(disclosureFactory, {
    open: {
      enumerable: true,
      value: function open(this: RegistryAgentCreateFreshDisclosureRoleFactoryV12): RegistryAgentCreateFreshDisclosureRoleV12 {
        assertReceiver(disclosureFactoryBrand, this, "Agent-create disclosure-role factory");
        const database = adoptFreshReadConnection(
          captured.openFreshDisclosureConnection,
          configuredWriteDatabase,
          expectedLocation,
          seenFreshConnections,
          "Agent-create disclosure",
        );
        try {
          database.exec("BEGIN");
          const statements = prepareReadStatements(database);
          const role = objectCreate(null) as RegistryAgentCreateFreshDisclosureRoleV12;
          objectDefineProperties(role, {
            selectAgentCreateAdmission: {
              enumerable: true,
              value: function selectAgentCreateAdmission(
                this: RegistryAgentCreateFreshDisclosureRoleV12,
                request: RegistryAuthenticatedRequestContextV12,
                servicePrincipalId: string,
              ): RegistryAgentCreateAdmissionV12 {
                assertReceiver(disclosureRoleBrand, this, "Agent-create disclosure role");
                if (reflectApply(weakSetHas, closedDisclosureRoles, [this as object]) as boolean) {
                  fail("disclosure role is closed");
                }
                return readAdmission(statements.admission, request, servicePrincipalId);
              },
            },
            selectAgentCreateGraph: {
              enumerable: true,
              value: function selectAgentCreateGraph(
                this: RegistryAgentCreateFreshDisclosureRoleV12,
                operationId: string,
              ): RegistryStoredAgentCreateGraphV12 | null {
                assertReceiver(disclosureRoleBrand, this, "Agent-create disclosure role");
                if (reflectApply(weakSetHas, closedDisclosureRoles, [this as object]) as boolean) {
                  fail("disclosure role is closed");
                }
                return readGraph(statements.graph, operationId);
              },
            },
            close: {
              enumerable: true,
              value: function close(this: RegistryAgentCreateFreshDisclosureRoleV12): void {
                assertReceiver(disclosureRoleBrand, this, "Agent-create disclosure role");
                if (reflectApply(weakSetHas, closedDisclosureRoles, [this as object]) as boolean) {
                  fail("disclosure role is already closed");
                }
                closeFreshRole(database, closedDisclosureRoles, this as object);
              },
            },
          });
          reflectApply(weakSetAdd, disclosureRoleBrand, [role]);
          return objectFreeze(role);
        } catch (cause) {
          cleanupFreshOpenFailure(database, cause);
        }
      },
    },
  });
  reflectApply(weakSetAdd, disclosureFactoryBrand, [disclosureFactory]);
  objectFreeze(disclosureFactory);

  return frozenRecord([
    ["configuredWriteRole", writeRole],
    ["openFreshClassifierRole", classifierFactory],
    ["openFreshDisclosureRole", disclosureFactory],
  ]);
}
