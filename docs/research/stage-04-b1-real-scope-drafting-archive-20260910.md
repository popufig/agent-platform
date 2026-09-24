# Stage-4 B1 sole real scope replacement drafting archive

**Status:** `[V] ISOLATED B1 DECLARATION/RAW-GRAPH REPLACEMENT; [U] COMPLETE B1 AUTHORITY AND ANNEX`

## Selected change and boundary

`[V]` Decision #60 and its accepted supplemental packet §5.1 replace the uncredited
platform_session_lazy_scopes relation with the sole complete route_scopes owner. B1 still sequences ten
nodes in binding-last order; L0 is that real scope row, not an eleventh node or second table. The two
complete literal files below live only in the isolated successor. No repository runtime file, frozen R/P/A
postimage, historical archive, receipt or handoff was overwritten. Decision #62 requires no new SHA reply;
the full Stages 1–16 goal remains active. No Stage-4 completion or Stage-8/9 workflow credit is claimed.

`[V]` The B1 fragment now owns only platform_workspace_generation_allocators and its three local guards.
The old lazy table and all three lazy guards are removed entirely, with no alias, view or migration.
The route schema remains the single physical owner and retains its accepted mutable lifecycle matrix;
the old unconditional lazy UPDATE prohibition is not transferred. Its exact source remains SHA
edcc36a9dc2de4eb1a85ed20e303fa575784985554890aaf2b5fff7985c97877.

`[V]` B1's complete RAW1 observation now includes every real scope column: scope_id, scope_kind, S,
epoch, state, current_batch_id, next_command_claim_epoch, created_at_ms and updated_at_ms. At genesis
these must equal the derived byte-framed id, SESSION_LAZY, exact S, zero, IDLE, NULL, one and the operation
commit time twice. Scope id uses the one uppercase SQLite HEX UTF-8 byte framing already frozen in the
route draft. The classifier derives it from the verified request, never a caller-supplied scope selector.
No new public id API or arbitrary SQL/transaction capability is exposed.

| Former seven-column diagnostic scope | Real L0 disposition |
|---|---|
| org_id, agent_id, session_id | Retain as exact same-Session identity in route_scopes |
| scope_kind, state | Retain SESSION_LAZY / IDLE genesis values; physical lifecycle mutation belongs to route schema |
| scope_epoch | Replace with sole real epoch column, exact zero at birth; no alias column |
| created_at_ms | Retain operation-time identity |
| Missing scope_id, current_batch_id, next_command_claim_epoch, updated_at_ms | Add complete real projection and exact genesis values; no separate authority node |

## Verification and honest limitations

`[V]` Tests-first replacement against the old B1 source produced eleven cases: six failures / five
controls, including both old-table ownership failures and full real-scope graph rejection. Replacing the
source closed those failures. Additional tests mutate every new birth field, omit each of all eleven
scope columns, reject lowercase scope-id aliases and compare derived UTF-8/slash/colon identity bytes
against both actual SQLite HEX implementations. Existing graph tests retain all 1,024 presence masks,
1,022 cross-splices, native storage-class mutations, hostile-container rejection, binding-last order,
request-bound replay and COMMIT-outcome cases. Those backend/RAW1 tests remain semantic controls, not a
real provider, database COMMIT or later-state replay proof.

`[V]` The two old reduced-PSE physical fixture tests were replaced, not relabeled as real-parent tests.
Their replacements install the complete actual PSE and route declarations plus the sole B1 allocator,
assert absence of the old lazy namespace and zero row changes. The old test's permissive standalone
allocator increment is not retained as desired behavior: exact candidate/allocator coupling remains
pending. Real complete-parent allocation/retention tests must replace that former diagnostic credit.

`[V]` Final B1 checks pass 12/12. Combined nine-suite checks pass 200/200, with zero skips/todos,
and the combined strict noUncheckedIndexedAccess typecheck passes. Updated whole-owner inventory is
identical on both engines: 479 explicit objects / 76 tables, zero missing FK parents, zero present-parent
BINARY candidate gaps and zero authority row changes. All 228 table-operation EXPLAIN programs compile
per engine. The count drops by exactly the old lazy table and three guards. Counts are discovery, not
manifest targets or proof that missing cross-owner semantics are enforced.

| Evidence | SHA-256 |
|---|---|
| stage-04-b1-scope-replacement-red-20260910.json | 86bef4b9b2a5e05507a6f0718f27a468acd9652eb35602a0db3c7e34098ba052 |
| stage-04-b1-scope-replacement-evidence-20260910.json | 019aac99a4f80786851be7b195a2a750755c9500648cde245d139748c05bf26f |
| isolated inventory-b1-real-scope.json (2,808,505 bytes) | 2e0f3aa60976fdf145cccabd1f6cb88b2bd83597eabdda501f54a143ab8a5713 |
| .stage-04-successor-inventory.mjs | 61f1e1f16d2c45320e94b89495cfca14467a7eb2e01c7527f1cba8820f875332 |

`[U]` Next implement the separately owned web_session_bindings_b1_genesis_authority_complete guard
without changing R object 089, then close its independent missing-late-node and full real-parent commit
controls. Candidate generation coupling, remaining cross-owner currentness/seal/reverse guards, actual
fixed B1 writer/read projections and replay/fault schedules, B2/B3/carrier/manifest repairs and layout
benchmark remain. No complete-annex external review has been spent. Freeze the complete annex, perform
its single Opus review, repair ordinary findings and only then proceed to formal repository RED/GREEN.
Earlier 483/77 inventories and old-scope pending labels are preserved historical snapshots, not current
state. No new material fork or user-input gate is identified by this replacement.

## Literal postimages

<!-- literal-postimages -->

### src/platform/session-genesis-v12.ts

`[V]` SHA-256 `f25e57ab9881ad9b49ac05ad469ba9a9f1bfc184acebebd765a98caccdf2df43`; 550 LF / 30259 bytes.

```typescript
/**
 * Final-v12 B1 Session-genesis owner.
 *
 * The module owns the Workspace allocator and the locked ten-node
 * transaction protocol.  R supplies only its already-authenticated one-use
 * request capability and a fixed parent writer.  Neither surface exposes a
 * database handle, SQL text, a transaction callback, or a partial publisher.
 */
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
  schemaObject("trigger", "platform_workspace_generation_allocators_birth_no_replace", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_birth_no_replace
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
  schemaObject("trigger", "platform_workspace_generation_allocators_identity_immutable", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_identity_immutable
BEFORE UPDATE ON platform_workspace_generation_allocators
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
BEGIN
  SELECT RAISE(ABORT, 'B1 Workspace allocator identity is immutable');
END`),
  schemaObject("trigger", "platform_workspace_generation_allocators_retained", WORKSPACE_ALLOCATOR,
    `CREATE TRIGGER platform_workspace_generation_allocators_retained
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
  exactRow(workspace, { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null });
  exactRow(execution, { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null,
    current_generation: null, next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null,
    current_turn_id: null, current_admin_operation_id: null, committed_transcript_head: null, transcript_version: 0n,
    workspace_manifest_id: null, workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: time });
  // The L0 node is the one route_scopes row, not a second lazy registry.
  // SQLite HEX is uppercase and frames the original identity bytes without aliases.
  const scopeId = "session-lazy:" + [scope.org_id, scope.agent_id, scope.session_id]
    .map((value) => Buffer.from(value, "utf8").toString("hex").toUpperCase()).join(":");
  exactRow(lazy, { ...scope, scope_id: scopeId, scope_kind: "SESSION_LAZY", state: "IDLE", epoch: 0n,
    current_batch_id: null, next_command_claim_epoch: 1n, created_at_ms: time, updated_at_ms: time });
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
```

### src/platform/session-genesis-v12.test.ts

`[V]` SHA-256 `a2165596148efbff31a06cc52752cd58f0df41c6a5769c8a19434c9285f061ea`; 431 LF / 27675 bytes.

```typescript
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { RegistrySessionGenesisRequestV12 } from "./registry-admin-policy-v12.ts";
import { REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS } from "./registry-admin-policy-v12-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import {
  B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,
  B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS,
  classifySessionGenesisV12,
  createB1SessionGenesisRoleV12,
  sealSessionGenesisObservationV12,
  type B1SessionGenesisDatabaseV12,
  type B1GenesisRawGraphV12,
  type B1GenesisRawRowV12,
} from "./session-genesis-v12.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): void;
  all(sql: string): readonly Record<string, unknown>[];
  begin(): void;
  commit(): void;
  close(): void;
}

// Independent semantic/native fixtures. These do not claim real-parent SQL composition.
const nodeNames = ["operation", "assertion", "session", "transcript", "workspace", "execution",
  "lazy", "allocator", "audit", "binding"] as const;
function fixtureRequest(letter = "a"): RegistrySessionGenesisRequestV12 {
  const id = (prefix: string) => `${prefix}_${letter.repeat(22)}`;
  const request = { orgId: `org-${letter}`, applicationId: `app-${letter}`, installationId: id("ins"),
    authSessionId: id("was"), actorId: id("act"), providerIssuer: "verified", expiresAtMs: 10000n };
  const value: RegistrySessionGenesisRequestV12 = {
    request, operation: {
      action: "SESSION_CREATE", operationId: id("rwo"), assertionId: id("asn"), auditEventId: id("aud"),
      factKind: "SESSION_BINDING", ...request, agentId: id("agt"), sessionId: id("ses"), conversationId: id("cnv"),
      factIdentityCanonicalBytes: Buffer.from(`{"session":"${id("ses")}"}`),
      requestCanonicalBytes: Buffer.from(`{"fixture":"${letter}"}`), requestDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
      traceId: id("trc"), issuedAtMs: 100n, expiresAtMs: 10000n,
    },
    orgId: request.orgId, agentId: id("agt"), sessionId: id("ses"), applicationId: request.applicationId,
    installationId: request.installationId, conversationId: id("cnv"), title: `title-${letter}`,
    configVersion: BigInt(letter.charCodeAt(0)), configurationDigest: new Uint8Array(32).fill(letter.charCodeAt(0)),
    resolvedBundleDigest: new Uint8Array(32).fill(letter.charCodeAt(0) + 1),
  };
  const frame = (value: string | Uint8Array) => {
    const bytes = typeof value === "string" ? Buffer.from(value) : Buffer.from(value);
    const prefix = Buffer.alloc(4); prefix.writeUInt32BE(bytes.length);
    return Buffer.concat([prefix, bytes]);
  };
  const integer = (value: bigint) => { const bytes = Buffer.alloc(8); bytes.writeBigUInt64BE(value); return bytes; };
  const optional = (value: bigint) => Buffer.concat([Buffer.from([1]), integer(value)]);
  const title = Buffer.concat([Buffer.from([1]), frame(value.title!)]);
  const canonical = Buffer.concat([Buffer.from("agent-platform/registry-request/create-session/v1\0"),
    frame(value.conversationId), frame(value.agentId), title]);
  const target = Buffer.concat([Buffer.from([11]), frame(value.conversationId), frame(value.agentId), frame(value.sessionId),
    title, integer(value.configVersion), frame(value.configurationDigest), frame(value.resolvedBundleDigest)]);
  const fact = Buffer.concat([Buffer.from("agent-platform/registry-fact-identity/v1\0"), frame("web-executor"),
    frame(value.applicationId), frame(value.installationId), frame("SESSION_CREATE"), frame("ACTOR"), frame(""),
    frame(value.request.actorId), integer(2n), optional(3n), optional(4n), optional(2n), Buffer.from([0, 0]), frame(target)]);
  return { ...value, operation: { ...value.operation, factIdentityCanonicalBytes: fact,
    requestCanonicalBytes: canonical, requestDigest: createHash("sha256").update(canonical).digest() } };
}

type FixtureValue = string | bigint | Uint8Array | null;
function rawRow(row: Readonly<Record<string, FixtureValue>>): B1GenesisRawRowV12 {
  const result = Object.create(null) as Record<string, unknown>;
  for (const [key, value] of Object.entries(row)) {
    result[key] = Object.freeze(Object.assign(Object.create(null), {
      storageClass: value === null ? "null" : typeof value === "bigint" ? "integer" : typeof value === "string" ? "text" : "blob",
      value: typeof value === "string" ? Buffer.from(value) : value,
    }));
  }
  return Object.freeze(result) as B1GenesisRawRowV12;
}

function fixtureGraph(request: RegistrySessionGenesisRequestV12, present = Array(10).fill(true) as boolean[]): B1GenesisRawGraphV12 {
  const operation = request.operation;
  const scope = { org_id: request.orgId, agent_id: request.agentId, session_id: request.sessionId };
  const web = { application_id: request.applicationId, installation_id: request.installationId, conversation_id: request.conversationId };
  const config = { config_version: request.configVersion, configuration_digest: Buffer.from(request.configurationDigest).toString("hex"),
    resolved_bundle_digest: Buffer.from(request.resolvedBundleDigest).toString("hex") };
  const rows: readonly Readonly<Record<string, FixtureValue>>[] = [
    { operation_id: operation.operationId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, authorizing_action: "SESSION_CREATE", fact_kind: "SESSION_BINDING",
      canonical_request_bytes: operation.requestCanonicalBytes, canonical_request_digest: operation.requestDigest,
      assertion_id: operation.assertionId, audit_event_id: operation.auditEventId, trace_id: operation.traceId,
      executor_service_principal_id: "web-executor", issued_at_ms: 100n, expires_at_ms: 10000n, committed_at_ms: 1000n,
      ...config, session_binding_fact_operation_id: operation.operationId,
      target_admin_action: null, target_interaction_action: null, subject_kind: null, subject_issuer: null, subject_id: null,
      desired_status: null, expected_revision: null, resulting_revision: null, expected_agent_current_config_version: null,
      expected_agent_next_config_version: null, expected_agent_row_version: null, expected_agent_display_name: null,
      expected_agent_status: null, expected_agent_creator_actor_id: null, expected_agent_creator_assertion_id: null,
      expected_agent_creator_trace_id: null, expected_agent_created_at_ms: null, expected_agent_updated_at_ms: null,
      asset_version_id: null, asset_kind: null, asset_digest: null, agent_fact_assertion_id: null,
      org_grant_fact_operation_id: null, agent_grant_fact_operation_id: null, config_fact_assertion_id: null,
      asset_fact_assertion_id: null, conversation_fact_operation_id: null, conversation_agent_fact_operation_id: null,
      interaction_grant_fact_operation_id: null },
    { assertion_id: operation.assertionId, ...scope, ...web, auth_session_id: request.request.authSessionId,
      actor_id: request.request.actorId, write_operation_id: operation.operationId, action: "SESSION_CREATE",
      authorization_plane: "INTERACTION", authorizing_action: "SESSION_CREATE", matched_subject_kind: "ACTOR",
      matched_subject_issuer: "", matched_subject_id: request.request.actorId, authorization_revision: 2n,
      conversation_revision: 3n, conversation_agent_revision: 4n, interaction_grant_revision: 2n,
      expected_target_revision: null, expected_agent_row_version: null, trace_id: operation.traceId,
      expires_at_ms: 10000n, created_at_ms: 1000n },
    { ...scope, title: request.title, status: "ACTIVE", created_config_version: request.configVersion,
      created_configuration_digest: config.configuration_digest, created_resolved_bundle_digest: config.resolved_bundle_digest,
      created_by_actor_id: request.request.actorId, created_by_actor_assertion_id: operation.assertionId,
      created_trace_id: operation.traceId, created_at_ms: 1000n },
    { ...scope, transcript_version: 0n, committed_transcript_head: null, publication_mutation_id: null },
    { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null },
    { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null, current_generation: null,
      next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null, current_turn_id: null,
      current_admin_operation_id: null, committed_transcript_head: null, transcript_version: 0n, workspace_manifest_id: null,
      workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: 1000n },
    { ...scope, scope_id: "session-lazy:" + [request.orgId,request.agentId,request.sessionId]
      .map(value=>Buffer.from(value,"utf8").toString("hex").toUpperCase()).join(":"),
      scope_kind: "SESSION_LAZY", state: "IDLE", epoch: 0n, current_batch_id: null,
      next_command_claim_epoch: 1n, created_at_ms: 1000n, updated_at_ms: 1000n },
    { ...scope, next_manifest_generation: 1n, created_at_ms: 1000n },
    { audit_event_id: operation.auditEventId, actor_assertion_id: operation.assertionId, write_operation_id: operation.operationId,
      audit_action: "SESSION_CREATED", ...scope, ...web, actor_id: request.request.actorId, executor_service_principal_id: "web-executor",
      trace_id: operation.traceId, created_at_ms: 1000n, fact_revision: null, ...config, asset_version_id: null,
      asset_kind: null, asset_digest: null, policy_action: null, subject_kind: null, subject_issuer: null,
      subject_id: null, resulting_status: null },
    { ...scope, ...web, write_operation_id: operation.operationId },
  ];
  return Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
    [name, Object.freeze(present[index] ? [rawRow(rows[index]!)] : [])])))) as B1GenesisRawGraphV12;
}

function replaceNode(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], rows: readonly B1GenesisRawRowV12[]): B1GenesisRawGraphV12 {
  return Object.freeze(Object.assign(Object.create(null), graph, { [name]: Object.freeze(rows) }));
}

function replaceValues(graph: B1GenesisRawGraphV12, name: typeof nodeNames[number], values: Readonly<Record<string, FixtureValue>>) {
  const row = Object.assign(Object.create(null), graph[name][0], rawRow(values)) as B1GenesisRawRowV12;
  return replaceNode(graph, name, [Object.freeze(row)]);
}

test("B1 L0 requires every real scope birth field and the byte-framed Session identity",()=>{
  const request=fixtureRequest(),graph=fixtureGraph(request);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,graph)),"COMPLETE");
  const changes:Readonly<Record<string,FixtureValue>>[]=[{scope_id:"foreign"},{scope_kind:"FLEET"},{state:"ACTIVE"},{epoch:1n},
    {current_batch_id:"batch"},{next_command_claim_epoch:2n},{updated_at_ms:1001n},{created_at_ms:1001n}];
  for(const change of changes)
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,replaceValues(graph,"lazy",change))),"CORRUPT");
  for(const field of Object.keys(graph.lazy[0]!)){
    const row=Object.assign(Object.create(null),graph.lazy[0]);delete row[field];
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,replaceNode(graph,"lazy",[Object.freeze(row)]))),"CORRUPT",field);
  }
  const orgId="org/组织:β";
  const unicode={...request,orgId,request:{...request.request,orgId},operation:{...request.operation,orgId}};
  const unicodeGraph=fixtureGraph(unicode);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(unicode,unicodeGraph)),"COMPLETE");
  const scopeId="session-lazy:"+[orgId,unicode.agentId,unicode.sessionId].map(value=>Buffer.from(value).toString("hex").toUpperCase()).join(":");
  for(const db of [new DatabaseSync(":memory:"),new BetterSqlite3(":memory:")])try{
    const row=db.prepare("SELECT 'session-lazy:' || hex(CAST(? AS BLOB)) || ':' || hex(CAST(? AS BLOB)) || ':' || hex(CAST(? AS BLOB)) AS id").get(orgId,unicode.agentId,unicode.sessionId) as {id:string};
    assert.equal(row.id,scopeId);
  }finally{db.close();}
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(unicode,replaceValues(unicodeGraph,"lazy",{scope_id:scopeId.toLowerCase()}))),"CORRUPT");
});

test("B1 internally matching executor or policy substitution cannot replace the frozen R fact", async (context) => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const service = replaceValues(replaceValues(graph, "operation", { executor_service_principal_id: "different-executor" }),
    "audit", { executor_service_principal_id: "different-executor" });
  const policy = replaceValues(graph, "assertion", { authorization_revision: 9n, interaction_grant_revision: 9n });
  for (const [name, modified] of [["executor", service], ["policy revision", policy]] as const) {
    await context.test(name, () => {
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, modified)), "CORRUPT");
    });
  }
});

test("B1 complete raw graphs reject all 1,022 cross-splices and every native-class mutation", () => {
  const alpha = fixtureRequest("a");
  const beta = fixtureRequest("b");
  const left = fixtureGraph(alpha);
  const right = fixtureGraph(beta);
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, left)), "COMPLETE");
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(beta, right)), "COMPLETE");
  for (let mask = 1; mask < 1023; mask += 1) {
    const mixed = Object.freeze(Object.assign(Object.create(null), Object.fromEntries(nodeNames.map((name, index) =>
      [name, (mask & (1 << index)) ? right[name] : left[name]])))) as B1GenesisRawGraphV12;
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha, mixed)), "CORRUPT", `splice ${mask}`);
  }
  for (const name of nodeNames) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
      replaceNode(left, name, [...left[name], ...left[name]]))), "CORRUPT", `duplicate ${name}`);
    for (const [column, cell] of Object.entries(left[name][0]!)) {
      const wrongCell = Object.freeze(Object.assign(Object.create(null), cell, {
        storageClass: cell.storageClass === "text" ? "blob" : "text",
        value: cell.storageClass === "text" ? cell.value : Buffer.from("wrong-native"),
      }));
      const wrongRow = Object.freeze(Object.assign(Object.create(null), left[name][0], { [column]: wrongCell }));
      assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(alpha,
        replaceNode(left, name, [wrongRow]))), "CORRUPT", `${name}.${column}`);
    }
  }
});

test("B1 raw fixtures enumerate every real owner column without abbreviated projections", () => {
  const tables = ["web_registry_write_operations", "platform_actor_assertions", "platform_sessions",
    "platform_session_transcript_versions", "platform_session_workspace_versions", "platform_session_execution",
    "route_scopes", "platform_workspace_generation_allocators", "platform_actor_audit_events", "web_session_bindings"];
  const objects = [...REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS, ...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
    ...SESSION_EXECUTION_V12_SCHEMA_OBJECTS, ...B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS, ...SESSION_ROUTE_V12_SCHEMA_OBJECTS];
  const graph = fixtureGraph(fixtureRequest());
  for (let index = 0; index < tables.length; index += 1) {
    const table = objects.find((object) => object.type === "table" && object.name === tables[index]);
    assert.ok(table);
    const columns = [...table.sql.matchAll(/^  ([a-z_]+) (?:TEXT|INTEGER|BLOB)\b/gmu)].map((match) => match[1]!);
    assert.deepEqual(Object.keys(graph[nodeNames[index]!][0]!).sort(), columns.sort(), tables[index]);
  }
});

test("B1 raw snapshot rejects hostile containers without running accessors", () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  let called = 0;
  const getterGraph = Object.assign(Object.create(null), graph);
  Object.defineProperty(getterGraph, "operation", { enumerable: true, get() { called += 1; return graph.operation; } });
  Object.freeze(getterGraph);
  const proxy = new Proxy(graph, { ownKeys() { called += 1; return Reflect.ownKeys(graph); } });
  for (const bad of [getterGraph, proxy, Object.freeze({ ...graph })]) {
    assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request, bad)), "CORRUPT");
  }
  const badRows = [...graph.operation];
  Object.defineProperty(badRows, "0", { get() { called += 1; return graph.operation[0]; } });
  assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(request,
    replaceNode(graph, "operation", badRows))), "CORRUPT");
  assert.equal(called, 0);
});

test("B1 sealed replay result is stored-derived, request-bound and performs no writes", async () => {
  const request = fixtureRequest();
  const graph = fixtureGraph(request);
  const sealed = sealSessionGenesisObservationV12(request, graph);
  let rollbacks = 0;
  let begins = 0;
  const forbidden = () => assert.fail("complete replay cannot issue DML or COMMIT");
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate() { begins += 1; }, observeExactGraph: () => sealed,
    writeCompletedOperation: forbidden, writeActorAssertion: forbidden, writeProductSession: forbidden,
    writeTranscriptGenesis: forbidden, writeWorkspaceGenesis: forbidden, writeFreshSessionExecution: forbidden,
    writeSessionLazyScope: forbidden, writeWorkspaceGenerationAllocator: forbidden, writeSessionCreatedAudit: forbidden,
    writeWebSessionBindingLast: forbidden, commit: forbidden, rollback() { rollbacks += 1; },
  };
  // Mutating a borrowed raw byte view after sealing cannot change stored results.
  (graph.session[0]!.created_configuration_digest!.value as Uint8Array).fill(0);
  const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
  const result = await role.writeSessionGenesisV12(Object.freeze({}));
  assert.deepEqual(result, { kind: "REPLAYED", operationId: "rwo_" + "a".repeat(22), orgId: "org-a",
    agentId: "agt_" + "a".repeat(22), sessionId: "ses_" + "a".repeat(22), applicationId: "app-a",
    installationId: "ins_" + "a".repeat(22), conversationId: "cnv_" + "a".repeat(22), configVersion: "97",
    configurationDigest: "61".repeat(32), resolvedBundleDigest: "62".repeat(32) });
  const borrowed = createB1SessionGenesisRoleV12(backend, { accept: () => fixtureRequest() });
  await assert.rejects(borrowed.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "STORED_CORRUPTION");
  assert.equal(begins, 2);
  assert.equal(rollbacks, 2);
  const failedRead = createB1SessionGenesisRoleV12({ ...backend, observeExactGraph() { throw new Error("snapshot read failed"); } },
    { accept: () => request });
  await assert.rejects(failedRead.writeSessionGenesisV12(Object.freeze({})),
    (error: unknown) => typeof error === "object" && error !== null && "code" in error && error.code === "WRITE_FAILED");
  assert.equal(rollbacks, 3);
});

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON"); db.pragma("recursive_triggers=ON"); db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, bindings = []) => { db.prepare(sql).run(...bindings); },
    all: (sql) => db.prepare(sql).all() as Record<string, unknown>[],
    begin: () => db.exec("BEGIN IMMEDIATE"), commit: () => db.exec("COMMIT"), close: () => db.close(),
  };
}

for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`B1 owns only the allocator and consumes the sole complete scope declaration on ${label}`, () => {
    const driver = factory();
    try {
      // Declaration-only evidence. No reduced physical parent or authority DML.
      for(const object of [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS,...SESSION_ROUTE_V12_SCHEMA_OBJECTS])driver.exec(object.sql);
      driver.begin();
      const facade: PublicationMutationSql = {
        execute(sql, bindings = []) { assert.equal(driver.transaction, true); driver.run(sql, bindings); },
        queryOne() { return undefined; }, queryAll() { return []; },
        withSavepoint<Result>(): Result { return assert.fail("B1 fragment cannot request a savepoint"); },
      };
      B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT.install(facade);
      driver.commit();
      assert.deepEqual(B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS.filter((entry) => entry.type === "table").map(o=>o.name),["platform_workspace_generation_allocators"]);
      assert.deepEqual(driver.all("SELECT name FROM main.sqlite_schema WHERE name LIKE 'platform_session_lazy_scopes%'"),[]);
      assert.equal(driver.all("SELECT * FROM pragma_table_xinfo('route_scopes')").length,11);
      assert.equal(driver.all("SELECT total_changes() AS n")[0]!.n,0);
    } finally { driver.close(); }
  });
}

test("B1 classifier exhausts all 1,024 masks and the writer keeps binding last", async () => {
  const request = fixtureRequest();
  const counts = { clean: 0, complete: 0, corrupt: 0 };
  for (let mask = 0; mask < 1024; mask += 1) {
    const presence = Array.from({ length: 10 }, (_, index) => Boolean(mask & (1 << (9 - index))));
    const result = classifySessionGenesisV12(sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ));
    if (result === "CLEAN_PRESTATE") counts.clean += 1;
    else if (result === "COMPLETE") counts.complete += 1;
    else counts.corrupt += 1;
  }
  assert.deepEqual(counts, { clean: 1, complete: 1, corrupt: 1022 });

  const calls: string[] = [];
  let presence = Array(10).fill(false) as boolean[];
  const methodNames = ["operation", "assertion", "session", "transcript", "workspace",
    "execution", "lazy", "allocator", "audit", "binding"];
  const write = (index: number) => () => { calls.push(methodNames[index] as string); presence[index] = true; };
  const backend: B1SessionGenesisDatabaseV12 = {
    beginImmediate: () => calls.push("begin"),
    observeExactGraph: () => sealSessionGenesisObservationV12(
      request, fixtureGraph(request, presence),
    ),
    writeCompletedOperation: write(0), writeActorAssertion: write(1), writeProductSession: write(2),
    writeTranscriptGenesis: write(3), writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
    writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
    writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
    commit: () => { calls.push("commit"); return "COMMITTED"; },
    rollback: () => calls.push("rollback"),
  };
  const capability = Object.freeze({});
  const role = createB1SessionGenesisRoleV12(backend, { accept(value) {
    assert.equal(value, capability); return request;
  } });
  const result = await role.writeSessionGenesisV12(capability);
  assert.equal(result.kind, "CREATED");
  assert.deepEqual(calls, ["begin", ...methodNames, "commit"]);
  assert.throws(() => role.classifySessionGenesisV12(capability), /already consumed/);
});

test("B1 replay, corrupt graph and all three closed COMMIT outcomes are explicit", async () => {
  const request = fixtureRequest();

  const run = async (
    initial: boolean[],
    commit: B1SessionGenesisDatabaseV12["commit"],
  ): Promise<Readonly<{ readonly calls: string[]; readonly error?: unknown; readonly kind?: string }>> => {
    const calls: string[] = [];
    const presence = [...initial];
    const write = (index: number) => () => { calls.push(`write:${index}`); presence[index] = true; };
    const backend: B1SessionGenesisDatabaseV12 = {
      beginImmediate: () => calls.push("begin"),
      observeExactGraph: () => sealSessionGenesisObservationV12(
        request, fixtureGraph(request, presence),
      ),
      writeCompletedOperation: write(0), writeActorAssertion: write(1),
      writeProductSession: write(2), writeTranscriptGenesis: write(3),
      writeWorkspaceGenesis: write(4), writeFreshSessionExecution: write(5),
      writeSessionLazyScope: write(6), writeWorkspaceGenerationAllocator: write(7),
      writeSessionCreatedAudit: write(8), writeWebSessionBindingLast: write(9),
      commit: () => { calls.push("commit"); return commit(); },
      rollback: () => calls.push("rollback"),
    };
    const capability = Object.freeze({});
    const role = createB1SessionGenesisRoleV12(backend, { accept: () => request });
    try {
      const output = await role.writeSessionGenesisV12(capability);
      return Object.freeze({ calls, kind: output.kind });
    } catch (error) {
      return Object.freeze({ calls, error });
    }
  };

  const replay = await run(Array(10).fill(true), () => "COMMITTED");
  assert.equal(replay.kind, "REPLAYED");
  assert.deepEqual(replay.calls, ["begin", "rollback"]);

  const corrupt = await run([true, ...Array(9).fill(false)], () => "COMMITTED");
  assert.equal((corrupt.error as { code?: unknown }).code, "STORED_CORRUPTION");
  assert.deepEqual(corrupt.calls, ["begin", "rollback"]);

  const unknown = await run(Array(10).fill(false), () => "UNKNOWN");
  assert.equal((unknown.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(unknown.calls?.at(-1), "commit");
  assert.equal(unknown.calls?.includes("rollback"), false);

  const rolledBack = await run(Array(10).fill(false), () => "KNOWN_ROLLBACK");
  assert.equal((rolledBack.error as { code?: unknown }).code, "WRITE_FAILED");
  assert.equal(rolledBack.calls?.at(-1), "commit");
  assert.equal(rolledBack.calls?.includes("rollback"), false);

  for (const malformed of [undefined, null, "COMMIT", "committed"]) {
    const invalid = await run(Array(10).fill(false),
      (() => malformed) as B1SessionGenesisDatabaseV12["commit"]);
    assert.equal((invalid.error as { code?: unknown } | undefined)?.code, "COMMIT_OUTCOME_UNKNOWN");
    assert.equal(invalid.kind, undefined);
    assert.equal(invalid.calls.at(-1), "commit");
    assert.equal(invalid.calls.includes("rollback"), false);
  }
  const transportFailure = await run(Array(10).fill(false), () => {
    throw new Error("COMMIT response transport lost after dispatch");
  });
  assert.equal((transportFailure.error as { code?: unknown }).code, "COMMIT_OUTCOME_UNKNOWN");
  assert.equal(transportFailure.calls.at(-1), "commit");
  assert.equal(transportFailure.calls.includes("rollback"), false);
});
```
