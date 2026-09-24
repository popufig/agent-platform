/**
 * Final-v12 B1 Session-genesis owner.
 *
 * The module owns the Workspace allocator and the locked ten-node
 * transaction protocol.  R supplies only its already-authenticated one-use
 * request capability and a fixed parent writer.  Neither surface exposes a
 * database handle, SQL text, a transaction callback, or a partial publisher.
 */
import type { FinalV12CapturedTemporalOwner, FinalV12TemporalOwnerReferralAcceptor, FinalV12TemporalSnapshotGuard } from "./final-v12-unknown-commit-temporal-carrier.ts";
import { types as nativeTypes } from "node:util";
import { createHash } from "node:crypto";
import type {
  RegistrySessionGenesisRequestAcceptorV12,
  RegistrySessionGenesisRequestV12,
  RegistrySessionGenesisResultV12,
} from "./registry-admin-policy-v12.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface B1SessionGenesisSchemaObjectV12 {
  readonly type: "table" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

function schemaObject(
  type: B1SessionGenesisSchemaObjectV12["type"],
  name: string,
  table: string,
  sql: string,
): B1SessionGenesisSchemaObjectV12 {
  return Object.freeze({ type, name, table, sql });
}

const WORKSPACE_ALLOCATOR = "platform_workspace_generation_allocators";

const TABLES = Object.freeze([
  schemaObject("table", WORKSPACE_ALLOCATOR, WORKSPACE_ALLOCATOR,
    `CREATE TABLE platform_workspace_generation_allocators (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  next_manifest_generation INTEGER NOT NULL CHECK (
    typeof(next_manifest_generation) = 'integer' AND next_manifest_generation > 0
  ),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id)
) STRICT, WITHOUT ROWID`),
]);

const TRIGGERS = Object.freeze([
  schemaObject("trigger", "platform_workspace_generation_allocator_birth", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocator_birth
BEFORE INSERT ON platform_workspace_generation_allocators
WHEN NEW.next_manifest_generation IS NOT 1
  OR EXISTS (
    SELECT 1 FROM platform_workspace_generation_allocators AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
  )
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator birth is not exact');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocator_identity_immutable", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocator_identity_immutable
BEFORE UPDATE ON platform_workspace_generation_allocators
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator identity is immutable');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocator_monotonic", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocator_monotonic
BEFORE UPDATE ON platform_workspace_generation_allocators
WHEN typeof(NEW.next_manifest_generation) <> 'integer'
  OR OLD.next_manifest_generation >= 9223372036854775807
  OR NEW.next_manifest_generation IS NOT OLD.next_manifest_generation + 1
  OR NOT EXISTS (
    SELECT 1 FROM platform_workspace_manifest_candidates AS candidate
    WHERE candidate.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
      AND candidate.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
      AND candidate.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
      AND candidate.manifest_generation IS OLD.next_manifest_generation
      AND candidate.state COLLATE BINARY IS 'BUILDING'
  )
BEGIN
  SELECT RAISE(ABORT, 'Workspace allocator advance lacks its exact candidate');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocator_retained", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocator_retained
BEFORE DELETE ON platform_workspace_generation_allocators
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator is retained');
END`),
]);

export const B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS: readonly B1SessionGenesisSchemaObjectV12[] =
  Object.freeze([...TABLES, ...TRIGGERS]);

export const B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "b1-session-genesis-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});

export type B1GenesisRawValueV12 = Readonly<{
  storageClass: "null" | "integer" | "text" | "blob";
  value: null | bigint | Uint8Array;
}>;
export type B1GenesisRawRowV12 = Readonly<Record<string, B1GenesisRawValueV12>>;
/** Fully stepped fixed RAW1 projections, including target/conflict occupants. */
export interface B1GenesisRawGraphV12 {
  readonly operation: readonly B1GenesisRawRowV12[];
  readonly assertion: readonly B1GenesisRawRowV12[];
  readonly session: readonly B1GenesisRawRowV12[];
  readonly transcript: readonly B1GenesisRawRowV12[];
  readonly workspace: readonly B1GenesisRawRowV12[];
  readonly execution: readonly B1GenesisRawRowV12[];
  readonly lazy: readonly B1GenesisRawRowV12[];
  readonly allocator: readonly B1GenesisRawRowV12[];
  readonly audit: readonly B1GenesisRawRowV12[];
  readonly binding: readonly B1GenesisRawRowV12[];
}

export type SessionGenesisClassificationV12 =
  | "CLEAN_PRESTATE"
  | "COMPLETE"
  | "CORRUPT";

export interface B1SessionGenesisObservationV12 {
  readonly kind: "B1_SESSION_GENESIS_OBSERVATION_V12";
}

type NativeValue = null | bigint | string | Uint8Array;
type NativeRow = Readonly<Record<string, NativeValue>>;
type StoredGenesisResult = Omit<RegistrySessionGenesisResultV12, "kind">;
const observations = new WeakMap<B1SessionGenesisObservationV12, Readonly<{
  request: RegistrySessionGenesisRequestV12;
  classification: SessionGenesisClassificationV12;
  result: StoredGenesisResult | null;
}>>();
const GENESIS_NODES = Object.freeze([
  "operation", "assertion", "session", "transcript", "workspace", "execution",
  "lazy", "allocator", "audit", "binding",
] as const);

function dataRecord(value: unknown, keys?: readonly string[]): Record<string, unknown> {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      Object.getPrototypeOf(value) !== null || !Object.isFrozen(value)) throw new TypeError("invalid B1 RAW1 record");
  const names = Reflect.ownKeys(value);
  if (names.some((key) => typeof key !== "string") ||
      (keys && (names.length !== keys.length || keys.some((key) => !names.includes(key))))) {
    throw new TypeError("invalid B1 RAW1 columns");
  }
  for (const key of names) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (!("value" in descriptor) || !descriptor.enumerable) throw new TypeError("B1 RAW1 accessor");
  }
  return value as Record<string, unknown>;
}

function dataArray(value: unknown): readonly unknown[] {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      !Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || !Object.isFrozen(value)) {
    throw new TypeError("invalid B1 RAW1 array");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.length !== value.length + 1) throw new TypeError("B1 RAW1 sparse or extended array");
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) throw new TypeError("B1 RAW1 array accessor");
  }
  return value;
}

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype) as object;
const backingBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;
const backingOffset = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;
const backingLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;
const resizableBuffer = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;
function fixedBytes(value: unknown): Uint8Array {
  if (typeof value !== "object" || value === null || nativeTypes.isProxy(value) ||
      !nativeTypes.isUint8Array(value)) throw new TypeError("invalid B1 RAW1 bytes");
  const buffer = backingBuffer.call(value) as ArrayBuffer;
  if (nativeTypes.isSharedArrayBuffer(buffer) || resizableBuffer.call(buffer)) throw new TypeError("invalid B1 RAW1 byte backing");
  return new Uint8Array(new Uint8Array(buffer, backingOffset.call(value) as number, backingLength.call(value) as number));
}

function nativeRow(value: unknown): NativeRow {
  const raw = dataRecord(value);
  const row = Object.create(null) as Record<string, NativeValue>;
  for (const key of Object.keys(raw)) {
    const cell = dataRecord(raw[key], ["storageClass", "value"]);
    if (cell.storageClass === "null" && cell.value === null) row[key] = null;
    else if (cell.storageClass === "integer" && typeof cell.value === "bigint" &&
        cell.value >= -9223372036854775808n && cell.value <= 9223372036854775807n) row[key] = cell.value;
    else if (cell.storageClass === "blob") row[key] = fixedBytes(cell.value);
    else if (cell.storageClass === "text") {
      const bytes = fixedBytes(cell.value);
      const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
      if (!Buffer.from(text, "utf8").equals(bytes) || text.includes("\0")) throw new TypeError("invalid B1 native TEXT");
      row[key] = text;
    } else throw new TypeError("invalid B1 native storage class/value");
  }
  return Object.freeze(row);
}

function exactRow(row: NativeRow, expected: NativeRow): void {
  const keys = Object.keys(expected);
  if (Object.keys(row).length !== keys.length) throw new TypeError("B1 graph projection is not complete");
  for (const key of keys) {
    const actual = row[key];
    const wanted = expected[key];
    if (wanted instanceof Uint8Array) {
      if (!(actual instanceof Uint8Array) || !Buffer.from(wanted).equals(actual)) throw new TypeError(`B1 byte mismatch: ${key}`);
    } else if (actual !== wanted) throw new TypeError(`B1 correlation mismatch: ${key}`);
  }
}

function positive(value: NativeValue | undefined): bigint {
  if (typeof value !== "bigint" || value < 1n || value > 9223372036854775807n) throw new TypeError("B1 positive INTEGER required");
  return value;
}

// This is the frozen R encoding, not a new request or fact-identity domain.
function frame(value: string | Uint8Array): Uint8Array {
  const bytes = typeof value === "string" ? Buffer.from(value, "utf8") : fixedBytes(value);
  const prefix = new Uint8Array(4);
  new DataView(prefix.buffer).setUint32(0, bytes.length, false);
  return Buffer.concat([prefix, bytes]);
}
function integerBytes(value: bigint): Uint8Array {
  if (value < 0n || value > 9223372036854775807n) throw new TypeError("B1 framed integer outside int64");
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigUint64(0, value, false);
  return bytes;
}
function verifyPreparedBytes(request: RegistrySessionGenesisRequestV12, assertion: NativeRow, service: string): void {
  const optionalRevision = (column: string) => Buffer.concat([Buffer.from([1]), integerBytes(positive(assertion[column]))]);
  const title = request.title === null ? Buffer.from([0]) : Buffer.concat([Buffer.from([1]), frame(request.title)]);
  const body = Buffer.concat([Buffer.from("agent-platform/registry-request/create-session/v1\0"),
    frame(request.conversationId), frame(request.agentId), title]);
  const target = Buffer.concat([Buffer.from([0x0b]), frame(request.conversationId), frame(request.agentId),
    frame(request.sessionId), title, integerBytes(request.configVersion), frame(request.configurationDigest), frame(request.resolvedBundleDigest)]);
  const fact = Buffer.concat([Buffer.from("agent-platform/registry-fact-identity/v1\0"), frame(service),
    frame(request.applicationId), frame(request.installationId), frame("SESSION_CREATE"),
    frame(assertion.matched_subject_kind as string), frame(assertion.matched_subject_issuer as string),
    frame(assertion.matched_subject_id as string), integerBytes(positive(assertion.authorization_revision)),
    optionalRevision("conversation_revision"), optionalRevision("conversation_agent_revision"),
    optionalRevision("interaction_grant_revision"), Buffer.from([0, 0]), frame(target)]);
  if (!body.equals(fixedBytes(request.operation.requestCanonicalBytes)) ||
      !createHash("sha256").update(body).digest().equals(fixedBytes(request.operation.requestDigest)) ||
      !fact.equals(fixedBytes(request.operation.factIdentityCanonicalBytes))) {
    throw new TypeError("B1 stored graph differs from the exact frozen R request or fact bytes");
  }
}

/** Verify every intrinsic ten-node column and request correlation before sealing. */
function validateCompleteGraph(request: RegistrySessionGenesisRequestV12, rows: readonly NativeRow[]): StoredGenesisResult {
  const [operation, assertion, session, transcript, workspace, execution, lazy, allocator, audit, binding] = rows as
    readonly [NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow, NativeRow];
  const handle = request.operation;
  const actor = request.request;
  const scope = { org_id: request.orgId, agent_id: request.agentId, session_id: request.sessionId };
  const web = { application_id: request.applicationId, installation_id: request.installationId, conversation_id: request.conversationId };
  const configuration = Buffer.from(request.configurationDigest).toString("hex");
  const bundle = Buffer.from(request.resolvedBundleDigest).toString("hex");
  if (handle.action !== "SESSION_CREATE" || handle.factKind !== "SESSION_BINDING" ||
      handle.orgId !== scope.org_id || handle.agentId !== scope.agent_id || handle.sessionId !== scope.session_id ||
      handle.applicationId !== web.application_id || handle.installationId !== web.installation_id ||
      handle.conversationId !== web.conversation_id || actor.orgId !== scope.org_id ||
      actor.applicationId !== web.application_id || actor.installationId !== web.installation_id ||
      actor.actorId !== handle.actorId || actor.authSessionId !== handle.authSessionId ||
      configuration.length !== 64 || bundle.length !== 64) throw new TypeError("B1 request correlation differs");
  for (const [value, prefix] of [[scope.agent_id, "agt"], [scope.session_id, "ses"], [web.installation_id, "ins"],
    [web.conversation_id, "cnv"], [actor.actorId, "act"], [actor.authSessionId, "was"],
    [handle.operationId, "rwo"], [handle.assertionId, "asn"], [handle.auditEventId, "aud"], [handle.traceId, "trc"]] as const) {
    if (!new RegExp(`^${prefix}_[A-Za-z0-9_-]{22}$`, "u").test(value)) throw new TypeError("B1 identity grammar differs");
  }
  positive(request.configVersion);
  const time = operation.committed_at_ms;
  const service = operation.executor_service_principal_id;
  if (typeof time !== "bigint" || time < 0n || time < handle.issuedAtMs || time >= handle.expiresAtMs ||
      handle.expiresAtMs - handle.issuedAtMs < 1n || handle.expiresAtMs - handle.issuedAtMs > 300000n ||
      typeof service !== "string" || Buffer.byteLength(service) < 1 || Buffer.byteLength(service) > 1024) {
    throw new TypeError("B1 operation time or executor differs");
  }
  exactRow(operation, {
    operation_id: handle.operationId, ...scope, ...web, auth_session_id: actor.authSessionId, actor_id: actor.actorId,
    authorizing_action: "SESSION_CREATE", fact_kind: "SESSION_BINDING", canonical_request_bytes: handle.requestCanonicalBytes,
    canonical_request_digest: handle.requestDigest, assertion_id: handle.assertionId, audit_event_id: handle.auditEventId,
    trace_id: handle.traceId, executor_service_principal_id: service, issued_at_ms: handle.issuedAtMs,
    expires_at_ms: handle.expiresAtMs, committed_at_ms: time, config_version: request.configVersion,
    configuration_digest: configuration, resolved_bundle_digest: bundle, session_binding_fact_operation_id: handle.operationId,
    target_admin_action: null, target_interaction_action: null, subject_kind: null, subject_issuer: null, subject_id: null,
    desired_status: null, expected_revision: null, resulting_revision: null, expected_agent_current_config_version: null,
    expected_agent_next_config_version: null, expected_agent_row_version: null, expected_agent_display_name: null,
    expected_agent_status: null, expected_agent_creator_actor_id: null, expected_agent_creator_assertion_id: null,
    expected_agent_creator_trace_id: null, expected_agent_created_at_ms: null, expected_agent_updated_at_ms: null,
    asset_version_id: null, asset_kind: null, asset_digest: null, agent_fact_assertion_id: null,
    org_grant_fact_operation_id: null, agent_grant_fact_operation_id: null, config_fact_assertion_id: null,
    asset_fact_assertion_id: null, conversation_fact_operation_id: null, conversation_agent_fact_operation_id: null,
    interaction_grant_fact_operation_id: null,
  });
  const subject = assertion.matched_subject_kind;
  const issuer = assertion.matched_subject_issuer;
  const subjectId = assertion.matched_subject_id;
  if (subject === "ACTOR") {
    if (issuer !== "" || subjectId !== actor.actorId) throw new TypeError("B1 ACTOR subject mismatch");
  } else if ((subject !== "GROUP" && subject !== "ROLE") || typeof issuer !== "string" ||
      typeof subjectId !== "string" || Buffer.byteLength(issuer) < 1 || Buffer.byteLength(issuer) > 1024 ||
      Buffer.byteLength(subjectId) < 1 || Buffer.byteLength(subjectId) > 1024) throw new TypeError("B1 subject mismatch");
  const assertionExpiry = assertion.expires_at_ms;
  if (typeof assertionExpiry !== "bigint" || assertionExpiry <= time || assertionExpiry - time > 300000n ||
      assertionExpiry > actor.expiresAtMs) throw new TypeError("B1 assertion validity differs");
  const grantRevision = positive(assertion.interaction_grant_revision);
  exactRow(assertion, {
    assertion_id: handle.assertionId, ...scope, ...web, auth_session_id: actor.authSessionId, actor_id: actor.actorId,
    write_operation_id: handle.operationId, action: "SESSION_CREATE", authorization_plane: "INTERACTION",
    authorizing_action: "SESSION_CREATE", matched_subject_kind: subject, matched_subject_issuer: issuer,
    matched_subject_id: subjectId, authorization_revision: grantRevision,
    conversation_revision: positive(assertion.conversation_revision),
    conversation_agent_revision: positive(assertion.conversation_agent_revision), interaction_grant_revision: grantRevision,
    expected_target_revision: null, expected_agent_row_version: null, trace_id: handle.traceId,
    expires_at_ms: assertionExpiry, created_at_ms: time,
  });
  verifyPreparedBytes(request, assertion, service);
  exactRow(session, { ...scope, title: request.title, status: "ACTIVE", created_config_version: request.configVersion,
    created_configuration_digest: configuration, created_resolved_bundle_digest: bundle, created_by_actor_id: actor.actorId,
    created_by_actor_assertion_id: handle.assertionId, created_trace_id: handle.traceId, created_at_ms: time });
  exactRow(transcript, { ...scope, transcript_version: 0n, committed_transcript_head: null, publication_mutation_id: null });
  exactRow(workspace, { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null, required_publication_status: null });
  // The PSE birth statement samples its own authority-database clock. It need
  // not share an earlier statement's millisecond or establish wall-clock order.
  const executionTime = execution.updated_at_ms;
  if (typeof executionTime !== "bigint" || executionTime < 0n) throw new TypeError("B1 PSE time must be a database INTEGER");
  exactRow(execution, { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null,
    current_generation: null, next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null,
    current_turn_id: null, current_admin_operation_id: null, ownerless_restoring_session_id: null, committed_transcript_head: null, transcript_version: 0n,
    workspace_manifest_id: null, workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: executionTime,
    workspace_last_used_at_ms: null, workspace_last_use_mutation_id: null });
  // The L0 node is the one route_scopes row, not a second lazy registry.
  // SQLite HEX is uppercase and frames the original identity bytes in one encoding.
  const scopeId = "session-lazy:" + [scope.org_id, scope.agent_id, scope.session_id]
    .map((value) => Buffer.from(value, "utf8").toString("hex").toUpperCase()).join(":");
  exactRow(lazy, { ...scope, scope_id: scopeId, scope_kind: "SESSION_LAZY", state: "IDLE", epoch: 0n,
    current_batch_id: null, next_command_claim_epoch: 1n, created_at_ms: time, updated_at_ms: time,
    published_batch_id: null });
  exactRow(allocator, { ...scope, next_manifest_generation: 1n, created_at_ms: time });
  exactRow(audit, { audit_event_id: handle.auditEventId, actor_assertion_id: handle.assertionId,
    write_operation_id: handle.operationId, audit_action: "SESSION_CREATED", ...scope, ...web, actor_id: actor.actorId,
    executor_service_principal_id: service, trace_id: handle.traceId, created_at_ms: time, fact_revision: null,
    config_version: request.configVersion, configuration_digest: configuration, resolved_bundle_digest: bundle,
    asset_version_id: null, asset_kind: null, asset_digest: null, policy_action: null, subject_kind: null,
    subject_issuer: null, subject_id: null, resulting_status: null });
  exactRow(binding, { ...scope, ...web, write_operation_id: handle.operationId });
  return Object.freeze({ operationId: operation.operation_id as string, orgId: binding.org_id as string,
    agentId: binding.agent_id as string, sessionId: binding.session_id as string, applicationId: binding.application_id as string,
    installationId: binding.installation_id as string, conversationId: binding.conversation_id as string,
    configVersion: (session.created_config_version as bigint).toString(), configurationDigest: session.created_configuration_digest as string,
    resolvedBundleDigest: session.created_resolved_bundle_digest as string });
}

export function sealSessionGenesisObservationV12(
  request: RegistrySessionGenesisRequestV12,
  graph: B1GenesisRawGraphV12,
): B1SessionGenesisObservationV12 {
  let classification: SessionGenesisClassificationV12 = "CORRUPT";
  let result: StoredGenesisResult | null = null;
  try {
    const raw = dataRecord(graph, GENESIS_NODES);
    const rows = GENESIS_NODES.map((name) => dataArray(raw[name]).map(nativeRow));
    if (rows.every((node) => node.length === 0)) classification = "CLEAN_PRESTATE";
    else if (rows.every((node) => node.length === 1)) {
      result = validateCompleteGraph(request, rows.map((node) => node[0]!));
      classification = "COMPLETE";
    }
  } catch { /* A complete obtained snapshot with invalid native values is corruption. */ }
  const observation = Object.freeze({
    kind: "B1_SESSION_GENESIS_OBSERVATION_V12" as const,
  });
  observations.set(observation, Object.freeze({ request, classification, result }));
  return observation;
}

export function classifySessionGenesisV12(
  observation: B1SessionGenesisObservationV12,
): SessionGenesisClassificationV12 {
  const stored = observations.get(observation);
  if (!stored) throw new TypeError("B1 observation was not sealed by its owner");
  return stored.classification;
}

function exactObservation(observation: B1SessionGenesisObservationV12, request: RegistrySessionGenesisRequestV12) {
  const stored = observations.get(observation);
  if (!stored || stored.request !== request) throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 observation belongs to another request");
  return stored;
}

/** Fixed parent methods are provider-owned.  Their order is the B1 authority order. */
export interface B1SessionGenesisDatabaseV12 {
  beginImmediate(): void;
  observeExactGraph(request: RegistrySessionGenesisRequestV12): B1SessionGenesisObservationV12;
  writeCompletedOperation(request: RegistrySessionGenesisRequestV12): void;
  writeActorAssertion(request: RegistrySessionGenesisRequestV12): void;
  writeProductSession(request: RegistrySessionGenesisRequestV12): void;
  writeTranscriptGenesis(request: RegistrySessionGenesisRequestV12): void;
  writeWorkspaceGenesis(request: RegistrySessionGenesisRequestV12): void;
  writeFreshSessionExecution(request: RegistrySessionGenesisRequestV12): void;
  writeSessionLazyScope(request: RegistrySessionGenesisRequestV12): void;
  writeWorkspaceGenerationAllocator(request: RegistrySessionGenesisRequestV12): void;
  writeSessionCreatedAudit(request: RegistrySessionGenesisRequestV12): void;
  writeWebSessionBindingLast(request: RegistrySessionGenesisRequestV12): void;
  /** Every outcome closes or discards the transaction-bearing connection before return. */
  commit(): "COMMITTED" | "KNOWN_ROLLBACK" | "UNKNOWN";
  rollback(): void;
}

export class B1SessionGenesisErrorV12 extends Error {
  constructor(
    readonly code:
      | "INVALID_ROLE"
      | "ALREADY_EXISTS"
      | "STORED_CORRUPTION"
      | "WRITE_FAILED"
      | "COMMIT_OUTCOME_UNKNOWN",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "B1SessionGenesisErrorV12";
  }
}

export interface B1SessionGenesisRoleV12 {
  createTemporalReferralV12(snapshot: FinalV12TemporalSnapshotGuard, capability: unknown): FinalV12CapturedTemporalOwner;
  writeSessionGenesisV12(requestCapability: unknown): Promise<RegistrySessionGenesisResultV12>;
  classifySessionGenesisV12(requestCapability: unknown): SessionGenesisClassificationV12;
  close(): void;
}

/**
 * Mint the sole B1 role for one provider.  Receiver identity, role lifetime and
 * the R-issued request's one-use identity are all checked before backend work.
 */
export function createB1SessionGenesisRoleV12(
  database: B1SessionGenesisDatabaseV12,
  requestAcceptor: RegistrySessionGenesisRequestAcceptorV12,
): B1SessionGenesisRoleV12 {
  const consumedCapabilities = new WeakSet<object>();
  let closed = false;
  const accept = (capability: unknown): RegistrySessionGenesisRequestV12 => {
    if (closed) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 role is closed");
    if ((typeof capability !== "object" && typeof capability !== "function") || capability === null) {
      throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 request capability has no identity");
    }
    if (consumedCapabilities.has(capability)) {
      throw new B1SessionGenesisErrorV12("INVALID_ROLE", "B1 request capability was already consumed");
    }
    const request = requestAcceptor.accept(capability);
    consumedCapabilities.add(capability);
    return request;
  };

  const facade = Object.create(null) as B1SessionGenesisRoleV12;
  Object.defineProperties(facade, {
    createTemporalReferralV12: {
      enumerable: true,
      value: function capture(this: B1SessionGenesisRoleV12, snapshot: FinalV12TemporalSnapshotGuard, capability: unknown): FinalV12CapturedTemporalOwner {
        if (this !== facade || !(!closed)) throw new TypeError("invalid or closed temporal owner");
        const request = accept(capability);
        const referral = Object.freeze(Object.create(null));
        const contributions = new WeakMap<object, unknown>();
        let validated = false, consumed = false, invalidated = false;
        let validatedFrame: unknown;
        const assertSnapshot = snapshot.assertOwnerSnapshotV12;
        const active = (frame: unknown): void => {
          if (invalidated || !(!closed)) throw new TypeError("invalidated or closed temporal owner");
          if (Reflect.apply(assertSnapshot, snapshot, [frame, facade]) !== undefined) {
            throw new TypeError("snapshot guard must complete synchronously");
          }
        };
        const acceptor = Object.create(null) as FinalV12TemporalOwnerReferralAcceptor;
        Object.defineProperties(acceptor, {
validateOwnerReferralV12: { enumerable:true, value:function(candidate:unknown, frame:unknown, ownerKind:"B1"|"B2"|"B3"):void {
            if (ownerKind !== "B1") throw new TypeError("wrong temporal owner slot");
            if (this !== acceptor || candidate !== referral) throw new TypeError("forged or foreign owner referral");
            if (consumed) throw new TypeError("owner referral already consumed");
            active(frame);
            if (validated && frame !== validatedFrame) throw new TypeError("owner referral belongs to another snapshot");
            validatedFrame=frame; validated=true;
          }},
          consumeOwnerReferralV12: { enumerable:true, value:function(candidate:unknown, frame:unknown):unknown {
            if (this !== acceptor || candidate !== referral) throw new TypeError("forged or foreign owner referral");
            if (consumed) throw new TypeError("owner referral already consumed");
            if (!validated || frame !== validatedFrame) throw new TypeError("owner referral requires prior snapshot validation");
            active(frame); consumed=true;
            const observation = exactObservation(database.observeExactGraph(request), request);
            active(frame);
            const contribution=Object.freeze(Object.create(null));
            contributions.set(contribution,observation);
            return contribution;
          }},
          validateOwnerContributionV12: { enumerable:true, value:function(contribution:unknown, frame:unknown):void {
            if (this !== acceptor || typeof contribution !== "object" || contribution === null || !contributions.has(contribution)) {
              throw new TypeError("forged or foreign owner contribution");
            }
            active(frame);
            if (frame !== validatedFrame) throw new TypeError("owner contribution belongs to another snapshot");
          }},
          invalidateOwnerReferralV12: { enumerable:true, value:function(candidate:unknown):void {
            if (this !== acceptor || candidate !== referral) throw new TypeError("forged or foreign owner referral");
            invalidated=true;
          }},
        });
        return Object.freeze({referral,acceptor:Object.freeze(acceptor)});
      },
    },
    writeSessionGenesisV12: {
      enumerable: true,
      value: async function writeSessionGenesisV12(
        this: B1SessionGenesisRoleV12,
        capability: unknown,
      ): Promise<RegistrySessionGenesisResultV12> {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        const request = accept(capability);
        database.beginImmediate();
        let transactionOpen = true;
        try {
          const before = exactObservation(database.observeExactGraph(request), request);
          if (before.classification === "COMPLETE") {
            const result = Object.freeze({ ...before.result!, kind: "REPLAYED" as const });
            database.rollback();
            transactionOpen = false;
            return result;
          }
          if (before.classification === "CORRUPT") {
            throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 ten-node graph is partial or mismatched");
          }
          database.writeCompletedOperation(request);
          database.writeActorAssertion(request);
          database.writeProductSession(request);
          database.writeTranscriptGenesis(request);
          database.writeWorkspaceGenesis(request);
          database.writeFreshSessionExecution(request);
          database.writeSessionLazyScope(request);
          database.writeWorkspaceGenerationAllocator(request);
          database.writeSessionCreatedAudit(request);
          database.writeWebSessionBindingLast(request);
          const after = exactObservation(database.observeExactGraph(request), request);
          if (after.classification !== "COMPLETE") {
            throw new B1SessionGenesisErrorV12("STORED_CORRUPTION", "B1 graph did not close before COMMIT");
          }
          const result = Object.freeze({ ...after.result!, kind: "CREATED" as const });
          // The COMMIT port owns connection disposal from dispatch onward. An
          // exception or malformed response cannot prove rollback or success.
          transactionOpen = false;
          let commitOutcome: ReturnType<B1SessionGenesisDatabaseV12["commit"]>;
          try {
            commitOutcome = database.commit();
          } catch (cause) {
            throw new B1SessionGenesisErrorV12(
              "COMMIT_OUTCOME_UNKNOWN",
              "B1 COMMIT did not return a closed outcome; fresh reopen is required",
              { cause },
            );
          }
          if (commitOutcome !== "COMMITTED" && commitOutcome !== "KNOWN_ROLLBACK") {
            throw new B1SessionGenesisErrorV12(
              "COMMIT_OUTCOME_UNKNOWN",
              "B1 COMMIT outcome is unknown or invalid; fresh reopen is required",
            );
          }
          if (commitOutcome === "KNOWN_ROLLBACK") {
            throw new B1SessionGenesisErrorV12(
              "WRITE_FAILED",
              "B1 COMMIT is known not to have committed",
            );
          }
          return result;
        } catch (cause) {
          if (transactionOpen) {
            try { database.rollback(); } catch { /* preserve the primary failure */ }
          }
          if (cause instanceof B1SessionGenesisErrorV12) throw cause;
          throw new B1SessionGenesisErrorV12("WRITE_FAILED", "B1 Session genesis failed", { cause });
        }
      },
    },
    classifySessionGenesisV12: {
      enumerable: true,
      value: function classify(
        this: B1SessionGenesisRoleV12,
        capability: unknown,
      ): SessionGenesisClassificationV12 {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        const request = accept(capability);
        database.beginImmediate();
        try {
          const classification = exactObservation(database.observeExactGraph(request), request).classification;
          database.rollback();
          return classification;
        } catch (cause) {
          try { database.rollback(); } catch { /* preserve the primary failure */ }
          throw cause;
        }
      },
    },
    close: {
      enumerable: true,
      value: function close(this: B1SessionGenesisRoleV12): void {
        if (this !== facade) throw new B1SessionGenesisErrorV12("INVALID_ROLE", "invalid B1 role receiver");
        closed = true;
      },
    },
  });
  return Object.freeze(facade);
}
