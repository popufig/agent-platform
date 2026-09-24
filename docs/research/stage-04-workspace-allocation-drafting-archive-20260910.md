# Stage-4 Workspace allocation guard drafting archive

**Status:** `[V] ISOLATED GUARDS AND NEGATIVE REAL-DML EVIDENCE / [U] COMPLETE CAPTURE GRAPH`

## Accepted invariant and scope

`[V]` Decision #60 and its confirmed supplemental packet sections 4.4/5.2 supersede the earlier
allocator-identity-only freeze. `route-turn-authority.md:7070` onward and `durable-store.md` section 4.2
require a BUILDING candidate at the current per-Session counter, followed by exactly one increment in the
same transaction. The retained candidate/tombstone proves every committed generation. Neither a sandbox
nor a caller supplies allocation authority; the current control-plane mutation and Session selectors do.
This counter is identity, not the current Workspace selector, and never changes the PSE row version.

`[V]` This archive contains four complete isolated postimages in
`/tmp/agent-platform-stage4-successor-20260910.RO2F50/skeleton/runtime/`. Repository runtime files are
unapplied. Decision #62 removes routine SHA replies, not the complete-annex review or formal implementation
gates. The single complete-annex Opus review remains unused. No allocation/capture/PUT/publication/expiry/GC
API, second opener, minter or publisher is exposed; Stage-9 workflows are not implemented here.

## Changes and exact evidence

`[V]` B1 keeps the complete allocator table and birth/identity/retention behavior. The three old plural
draft trigger names are replaced, without aliases, by the named singular contracts
`platform_workspace_generation_allocator_birth`, `_identity_immutable`, and `_retained`.
The new `_monotonic` BEFORE UPDATE guard accepts only integer old+1, below overflow, backed by the same
Session's BUILDING candidate at the consumed old value. Same-value, standalone, skip and decrement writes
reject. The old names survive only in immutable historical archives; final manifest positions must be
recomputed from the complete source set, not copied from an older generation.

`[V]` The Workspace owner adds the accepted `workspace_candidate_generation_birth` BEFORE INSERT and
`workspace_candidate_generation_advance` AFTER INSERT pair. Birth checks current allocator, exact current
Turn or EXCLUSIVE WORKSPACE_CAPTURE Admin, RUNNING/unexpired mutation, current deployment, frozen C,
current/base Workspace selectors, null-safe full mutation/current-route snapshot and the exact RUNNING
CAPTURE operation/generation/attribution. Existing complete FKs and object-key CHECKs remain mandatory.
The AFTER path performs one same-Session exact-counter UPDATE and requires changes() = 1. There is no
MAX reconstruction, PSE write, second counter, stored trigger authorization flag or extra DML target.

`[V]` [Tests-first preparation evidence](stage-04-workspace-allocation-drafting-red-20260910.json)
preserves the source/test preimages and full output: 43 cases, 10 failures and 33 passing controls. Eight
failures identify absent accepted guard declarations; two actual full-parent B1 transactions demonstrate
that a standalone allocator UPDATE wrongly succeeded, one on each driver. These are isolated drafting RED
observations, not the later independent repository implementation RED gate.

`[V]` [Current verification evidence](stage-04-workspace-allocation-drafting-evidence-20260910.json),
SHA-256 `6ac4ed5e0564e19cfe3415659763a308f34b108497d0b38d94d4ab41c614adf6`, records the complete commands,
four source/test pins, full output and inventory identities. Eleven combined suites pass 231/231 with no
skips/todos; broad strict typecheck passes. Both drivers produce identical 483-object / 76-table ledgers,
no missing FK parents or present-parent key gaps, zero inventory row writes, and 228 compiled table-DML
programs per driver. This 483/76 snapshot is not the older retirement snapshot's 483/77.

`[V]` Real B1 committed Sessions now reject same-value, +1, skip and zero counter UPDATEs, both with
recursive triggers ON and OFF. REPLACE, INSERT OR REPLACE, conflict-update UPSERT and DELETE also reject;
every attack preserves exact allocator and execution rows. Turning recursive triggers OFF is a sacrificial
defense-in-depth probe, not an authorized operational connection mode; the test restores ON afterward.

`[V]` Candidate birth and allocator expressions are evaluated by both engines with positive controls,
field substitutions, all fifteen partial/foreign route tuple masks, all three namespace substitutions,
expired leases/claims, wrong owner/purpose/principal/configuration/base state, and int64 overflow boundaries.
The matching route-less Turn, matching routed Turn and matching capture Admin are expression controls only.
They do not construct an admitted real Turn, claim-owned Admin, route or complete candidate transaction.
CTEs are labeled expression probes, never physical fixture parents. Native INTEGER tests do not establish
pre-affinity caller input validation.

## Adversarial disposition

1. `[R]` A merely monotonic counter allowed unbacked consumption. The new guard rejects it on actual
   committed B1 rows in both drivers; existing retention and no-replace guards remain independently active.
2. `[V]` Candidate/owner equality includes org, Agent and Session, frozen C, full nullable route snapshot,
   current PSE owner and base Workspace state. Spliced expressions reject; full physical FK edges compile.
3. `[V]` Positive int64 values cannot overflow into REAL: birth rejects the maximum unadvanceable value,
   and the allocator rejects an old maximum before accepting old+1. A maximum-minus-one consumption remains
   structurally expressible and leaves the terminal counter at maximum.
4. `[V]` The only added data-changing schema path is the explicitly accepted candidate AFTER INSERT update
   to the allocator. Its exact CAS row count is checked. No PSE mutation or automatic publication was added.
5. `[U]` A passing predicate or EXPLAIN is not a committing capture transaction. Real positive capture,
   rollback consuming nothing, committed failure/tombstone non-reuse, and two-connection serialization still
   require the complete admitted Turn/Admin and route/claim/purpose graph. Those gates remain open below.

## Required continuation

`[U]` Finish the retained route/scope currentness and claim-counter guards, purpose-parent XOR/reverse
totality and complete capture-parent authority; then execute actual candidate allocation/rollback/reuse/
concurrency schedules without fake parents or bypassing guards. Complete lifecycle/reconciliation/seal
closure, B1/B2/B3 fixed operations/readers/carriers, exact-layout benchmark and the full position manifest
before freezing the entire Stage-4 annex for its one review. Preserve Stage-6 current-C/ACTIVE/publication
prerequisites. Neither this guard draft nor the current green count closes Stage 4 or advances to Stage 5.
No new material fork or Boss input gate was encountered; the same full Stages 1–16 goal stays active.

## Complete literal drafting postimages

<!-- literal-postimages -->

### src/platform/session-genesis-v12.ts

`[V]` SHA-256 `6fd31f5a78e582e474d759459ca75c578be89b9d0886042c37d49834779d25a8`; 571 LF / 31526 bytes.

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
  exactRow(workspace, { ...scope, workspace_version: 0n, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null });
  // The PSE birth statement samples its own authority-database clock. It need
  // not share an earlier statement's millisecond or establish wall-clock order.
  const executionTime = execution.updated_at_ms;
  if (typeof executionTime !== "bigint" || executionTime < 0n) throw new TypeError("B1 PSE time must be a database INTEGER");
  exactRow(execution, { ...scope, lifecycle_state: "NEW", prepared_route_id: null, current_route_id: null,
    current_generation: null, next_generation: 1n, admission_state: "OPEN", last_lifecycle_reconciliation_id: null,
    current_turn_id: null, current_admin_operation_id: null, committed_transcript_head: null, transcript_version: 0n,
    workspace_manifest_id: null, workspace_version: 0n, cwd: "/workspace", agent_env_json: "{}", row_version: 0n, updated_at_ms: executionTime });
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

### src/platform/session-workspace-v12-schema.ts

`[V]` SHA-256 `280545f5ceeee91886ddcdf127816f747e07b58b27ccd1cdc5de937c4c2e6d9a`; 425 LF / 36513 bytes.

```typescript
/**
 * Isolated Stage-4 complete Workspace declarations and local reject-only guards.
 * Candidate birth and allocator advance are structurally coupled; full cross-owner closure remains annex work.
 * No allocation, PUT, restore, publication, expiry or GC workflow is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionWorkspaceSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionWorkspaceSchemaObjectV12["type"], name: string, table: string, sql: string): SessionWorkspaceSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_WORKSPACE_V12_SCHEMA_OBJECTS: readonly SessionWorkspaceSchemaObjectV12[] = Object.freeze([
  object("table", "workspace_operations", "workspace_operations", `CREATE TABLE workspace_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(operation_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('CAPTURE', 'RESTORE')),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')),
  candidate_generation INTEGER CHECK (candidate_generation IS NULL OR candidate_generation >= 1),
  expected_manifest_id TEXT COLLATE BINARY,
  expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
  principal_kind TEXT COLLATE BINARY NOT NULL CHECK (principal_kind IN ('ACTOR', 'SERVICE')),
  principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  target_route_id TEXT COLLATE BINARY,
  retirement_id TEXT COLLATE BINARY,
  restore_destination_root TEXT COLLATE BINARY CHECK (restore_destination_root IS NULL OR (length(CAST(restore_destination_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_destination_root, char(0)) = 0)),
  restore_staging_root TEXT COLLATE BINARY CHECK (restore_staging_root IS NULL OR (length(CAST(restore_staging_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_staging_root, char(0)) = 0)),
  scope_kind TEXT COLLATE BINARY CHECK (scope_kind IS NULL OR (scope_kind IN ('FLEET', 'SESSION_LAZY'))),
  batch_kind TEXT COLLATE BINARY CHECK (batch_kind IS NULL OR (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY'))),
  scope_id TEXT COLLATE BINARY,
  scope_epoch INTEGER CHECK (scope_epoch IS NULL OR scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY,
  batch_member_ordinal INTEGER CHECK (batch_member_ordinal IS NULL OR batch_member_ordinal >= 0),
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version >= 1),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  startup_deployment_epoch INTEGER CHECK (startup_deployment_epoch IS NULL OR startup_deployment_epoch >= 1),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND instr(immutable_input_digest, char(0)) = 0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),
  error_code TEXT COLLATE BINARY CHECK (error_code IS NULL OR (length(CAST(error_code AS BLOB)) BETWEEN 1 AND 1024 AND instr(error_code, char(0)) = 0)),
  error_detail TEXT COLLATE BINARY CHECK (error_detail IS NULL OR (length(CAST(error_detail AS BLOB)) BETWEEN 1 AND 65536 AND instr(error_detail, char(0)) = 0)),
  started_at_ms INTEGER NOT NULL CHECK (started_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  PRIMARY KEY (operation_id),
  UNIQUE (mutation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, candidate_generation)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_generation)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, expected_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id, route_generation, sandbox_instance_id, startup_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, retirement_id)
    REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND CAST(rotate_child_authority_id AS BLOB) = CAST(operation_id AS BLOB)
      AND (
        (kind COLLATE BINARY = 'CAPTURE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_CAPTURE')
        OR (kind COLLATE BINARY = 'RESTORE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_RESTORE')
      ))
    ),
  CHECK ((kind = 'CAPTURE' AND candidate_generation IS NOT NULL AND scope_kind IS NULL AND scope_id IS NULL AND scope_epoch IS NULL AND batch_kind IS NULL AND batch_id IS NULL AND batch_member_ordinal IS NULL AND target_route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND startup_deployment_epoch IS NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND restore_destination_root IS NULL AND restore_staging_root IS NULL)
    OR (kind = 'RESTORE' AND scope_kind IS NOT NULL AND scope_id IS NOT NULL AND scope_epoch IS NOT NULL AND batch_kind IS NOT NULL AND batch_id IS NOT NULL AND batch_member_ordinal IS NOT NULL AND target_route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND startup_deployment_epoch IS NOT NULL
      AND candidate_generation IS NULL AND retirement_id IS NULL AND restore_destination_root IS NOT NULL AND restore_staging_root IS NOT NULL AND restore_destination_root <> restore_staging_root
      AND ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND rotate_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND rotate_operation_id IS NULL)))),
  CHECK ((state = 'RUNNING' AND finished_at_ms IS NULL AND error_code IS NULL AND error_detail IS NULL) OR (state = 'SUCCEEDED' AND finished_at_ms IS NOT NULL AND error_code IS NULL AND error_detail IS NULL) OR (state IN ('FAILED', 'EXPIRED', 'ABORTED') AND finished_at_ms IS NOT NULL)),
  CHECK (finished_at_ms IS NULL OR finished_at_ms >= started_at_ms)
) STRICT`),
  object("trigger", "workspace_operation_no_replace", "workspace_operations", `CREATE TRIGGER workspace_operation_no_replace
BEFORE INSERT ON workspace_operations
WHEN EXISTS (SELECT 1 FROM workspace_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id AND NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_operation_identity_immutable", "workspace_operations", `CREATE TRIGGER workspace_operation_identity_immutable
BEFORE UPDATE ON workspace_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.operation_id IS NOT OLD.operation_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.kind IS NOT OLD.kind
  OR NEW.expected_manifest_id IS NOT OLD.expected_manifest_id
  OR NEW.expected_workspace_revision IS NOT OLD.expected_workspace_revision
  OR NEW.principal_kind IS NOT OLD.principal_kind
  OR NEW.principal_id IS NOT OLD.principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.target_route_id IS NOT OLD.target_route_id
  OR NEW.retirement_id IS NOT OLD.retirement_id
  OR NEW.restore_destination_root IS NOT OLD.restore_destination_root
  OR NEW.restore_staging_root IS NOT OLD.restore_staging_root
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.startup_deployment_epoch IS NOT OLD.startup_deployment_epoch
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
  OR NEW.candidate_generation IS NOT OLD.candidate_generation
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_operation_retained", "workspace_operations", `CREATE TRIGGER workspace_operation_retained
BEFORE DELETE ON workspace_operations
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_operation_storage_positive", "workspace_operations", `CREATE TRIGGER workspace_operation_storage_positive
AFTER INSERT ON workspace_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'Workspace private rowid must be positive'); END`),
  object("trigger", "workspace_operation_birth_shape", "workspace_operations", `CREATE TRIGGER workspace_operation_birth_shape
BEFORE INSERT ON workspace_operations
WHEN NEW.state <> 'RUNNING'
BEGIN SELECT RAISE(ABORT, 'Workspace operation must begin RUNNING'); END`),
  object("trigger", "workspace_operation_state_monotonic", "workspace_operations", `CREATE TRIGGER workspace_operation_state_monotonic
BEFORE UPDATE ON workspace_operations
WHEN NOT (OLD.state = 'RUNNING' AND (NEW.state = 'RUNNING' OR NEW.state IN ('SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')))
BEGIN SELECT RAISE(ABORT, 'Workspace operation cannot reopen a terminal result'); END`),
  object("table", "platform_workspace_manifest_candidates", "platform_workspace_manifest_candidates", `CREATE TABLE platform_workspace_manifest_candidates (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  manifest_generation INTEGER NOT NULL CHECK (manifest_generation >= 1),
  manifest_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(manifest_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(manifest_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  capture_operation_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY,
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER CHECK (route_deployment_epoch IS NULL OR route_deployment_epoch >= 1),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  base_manifest_id TEXT COLLATE BINARY,
  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version >= 0),
  object_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(object_key AS BLOB)) BETWEEN 1 AND 16384 AND instr(object_key, char(0)) = 0),
  bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bundle_digest AS BLOB)) = 64 AND instr(bundle_digest, char(0)) = 0 AND bundle_digest NOT GLOB '*[^0-9a-f]*'),
  bundle_byte_size INTEGER NOT NULL CHECK (bundle_byte_size BETWEEN 0 AND 1073741824),
  file_count INTEGER NOT NULL CHECK (file_count BETWEEN 0 AND 1000000),
  directory_count INTEGER NOT NULL CHECK (directory_count BETWEEN 0 AND 1000000),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*'),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BUILDING', 'READY', 'ORPHANED', 'DELETING', 'DELETED')),
  claim_secret_hash BLOB CHECK (claim_secret_hash IS NULL OR length(claim_secret_hash) = 32),
  claim_expires_at_ms INTEGER CHECK (claim_expires_at_ms IS NULL OR claim_expires_at_ms >= 0),
  deletion_secret_hash BLOB CHECK (deletion_secret_hash IS NULL OR length(deletion_secret_hash) = 32),
  deletion_claim_expires_at_ms INTEGER CHECK (deletion_claim_expires_at_ms IS NULL OR deletion_claim_expires_at_ms >= 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  ready_at_ms INTEGER CHECK (ready_at_ms IS NULL OR ready_at_ms >= 0),
  orphaned_at_ms INTEGER CHECK (orphaned_at_ms IS NULL OR orphaned_at_ms >= 0),
  deleting_at_ms INTEGER CHECK (deleting_at_ms IS NULL OR deleting_at_ms >= 0),
  deleted_at_ms INTEGER CHECK (deleted_at_ms IS NULL OR deleted_at_ms >= 0),
  PRIMARY KEY (org_id, agent_id, session_id, manifest_generation),
  UNIQUE (org_id, agent_id, session_id, manifest_id),
  UNIQUE (manifest_id),
  UNIQUE (object_key),
  UNIQUE (mutation_id),
  UNIQUE (capture_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_workspace_generation_allocators(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, capture_operation_id, mutation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, route_generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  CHECK (file_count + directory_count <= 1000000),
  CHECK ((route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL) OR (route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL)),
  CHECK (object_key = 'org/' || lower(hex(CAST(org_id AS BLOB))) || '/agent/' || lower(hex(CAST(agent_id AS BLOB))) || '/session/' || lower(hex(CAST(session_id AS BLOB))) || '/manifest-generation/' || CAST(manifest_generation AS TEXT) || '/' || bundle_digest),
  CHECK ((state = 'BUILDING' AND claim_secret_hash IS NOT NULL AND claim_expires_at_ms IS NOT NULL AND claim_expires_at_ms > created_at_ms AND ready_at_ms IS NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'READY' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND ready_at_ms IS NOT NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'ORPHANED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETING' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NOT NULL)),
  CHECK ((state = 'DELETING' AND deletion_secret_hash IS NOT NULL AND deletion_claim_expires_at_ms IS NOT NULL AND deletion_claim_expires_at_ms > deleting_at_ms) OR (state <> 'DELETING' AND deletion_secret_hash IS NULL AND deletion_claim_expires_at_ms IS NULL)),
  CHECK ((ready_at_ms IS NULL OR ready_at_ms >= created_at_ms) AND (orphaned_at_ms IS NULL OR orphaned_at_ms >= created_at_ms) AND (deleting_at_ms IS NULL OR deleting_at_ms >= orphaned_at_ms) AND (deleted_at_ms IS NULL OR deleted_at_ms >= deleting_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "workspace_candidate_no_replace", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_no_replace
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN EXISTS (SELECT 1 FROM platform_workspace_manifest_candidates AS occupied WHERE (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_generation IS NOT NULL AND occupied.manifest_generation IS NEW.manifest_generation)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.object_key IS NOT NULL AND occupied.object_key IS NEW.object_key)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_candidate_identity_immutable", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_identity_immutable
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.manifest_generation IS NOT OLD.manifest_generation
  OR NEW.manifest_id IS NOT OLD.manifest_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.capture_operation_id IS NOT OLD.capture_operation_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.base_manifest_id IS NOT OLD.base_manifest_id
  OR NEW.base_workspace_version IS NOT OLD.base_workspace_version
  OR NEW.object_key IS NOT OLD.object_key
  OR NEW.bundle_digest IS NOT OLD.bundle_digest
  OR NEW.bundle_byte_size IS NOT OLD.bundle_byte_size
  OR NEW.file_count IS NOT OLD.file_count
  OR NEW.directory_count IS NOT OLD.directory_count
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.ready_at_ms IS NOT NULL AND NEW.ready_at_ms IS NOT OLD.ready_at_ms)
  OR (OLD.orphaned_at_ms IS NOT NULL AND NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms)
  OR (OLD.deleting_at_ms IS NOT NULL AND NEW.deleting_at_ms IS NOT OLD.deleting_at_ms)
  OR (OLD.deleted_at_ms IS NOT NULL AND NEW.deleted_at_ms IS NOT OLD.deleted_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_candidate_retained", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_retained
BEFORE DELETE ON platform_workspace_manifest_candidates
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_candidate_state_monotonic", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_state_monotonic
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NOT ((OLD.state = 'BUILDING' AND NEW.state IN ('READY', 'ORPHANED')) OR (OLD.state = 'READY' AND NEW.state = 'ORPHANED') OR (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING') OR (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace candidate state cannot reopen or renew ownership'); END`),
  object("trigger", "workspace_candidate_birth_shape", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_birth_shape
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN NEW.state <> 'BUILDING'
BEGIN SELECT RAISE(ABORT, 'Workspace candidate must begin BUILDING'); END`),
  object("trigger", "workspace_candidate_generation_birth", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_generation_birth
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN NEW.state COLLATE BINARY IS NOT 'BUILDING'
  OR typeof(NEW.manifest_generation) <> 'integer'
  OR NEW.manifest_generation >= 9223372036854775807
  OR NEW.claim_expires_at_ms IS NULL
  OR NEW.claim_expires_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NOT EXISTS (
    SELECT 1 FROM platform_workspace_generation_allocators AS allocator
    JOIN platform_session_execution AS execution
      ON execution.org_id = allocator.org_id AND execution.agent_id = allocator.agent_id
        AND execution.session_id = allocator.session_id
    JOIN mutations AS mutation
      ON mutation.org_id = allocator.org_id AND mutation.agent_id = allocator.agent_id
        AND mutation.session_id = allocator.session_id
    JOIN workspace_operations AS capture
      ON capture.org_id = mutation.org_id AND capture.agent_id = mutation.agent_id
        AND capture.session_id = mutation.session_id AND capture.mutation_id = mutation.turn_id
    JOIN platform_authority_state AS authority ON authority.singleton = 1
    WHERE allocator.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND allocator.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND allocator.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND allocator.next_manifest_generation IS NEW.manifest_generation
      AND mutation.turn_id COLLATE BINARY IS NEW.mutation_id COLLATE BINARY
      AND mutation.status COLLATE BINARY IS 'RUNNING'
      AND mutation.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND mutation.admission_deployment_epoch IS authority.deployment_epoch
      AND NEW.deployment_epoch IS authority.deployment_epoch
      AND mutation.config_version IS NEW.config_version
      AND mutation.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY
      AND mutation.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY
      AND mutation.workspace_base_version IS NEW.base_workspace_version
      AND mutation.workspace_base_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND execution.workspace_version IS NEW.base_workspace_version
      AND execution.workspace_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND mutation.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND mutation.generation IS NEW.route_generation
      AND mutation.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY
      AND mutation.route_deployment_epoch IS NEW.route_deployment_epoch
      AND execution.current_route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND execution.current_generation IS NEW.route_generation
      AND capture.operation_id COLLATE BINARY IS NEW.capture_operation_id COLLATE BINARY
      AND capture.kind COLLATE BINARY IS 'CAPTURE' AND capture.state COLLATE BINARY IS 'RUNNING'
      AND capture.candidate_generation IS NEW.manifest_generation
      AND capture.expected_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND capture.expected_workspace_revision IS NEW.base_workspace_version
      AND capture.trace_id COLLATE BINARY IS mutation.trace_id COLLATE BINARY
      AND (
        (mutation.kind = 'TURN' AND mutation.purpose = 'INTERACTION_TURN' AND mutation.phase IS NULL
          AND execution.current_turn_id COLLATE BINARY IS mutation.turn_id COLLATE BINARY
          AND execution.current_admin_operation_id IS NULL
          AND capture.principal_kind = 'ACTOR' AND EXISTS (
            SELECT 1 FROM platform_actor_assertions AS assertion
            WHERE assertion.assertion_id COLLATE BINARY IS mutation.actor_assertion_id COLLATE BINARY
              AND assertion.org_id = mutation.org_id AND assertion.agent_id = mutation.agent_id
              AND assertion.session_id = mutation.session_id
              AND assertion.actor_id COLLATE BINARY IS capture.principal_id COLLATE BINARY
          ))
        OR (mutation.kind = 'ADMIN' AND mutation.purpose = 'WORKSPACE_CAPTURE' AND mutation.phase = 'EXCLUSIVE'
          AND execution.current_admin_operation_id COLLATE BINARY IS mutation.turn_id COLLATE BINARY
          AND execution.current_turn_id IS NULL
          AND capture.principal_kind = 'SERVICE'
          AND capture.principal_id COLLATE BINARY IS mutation.service_principal_id COLLATE BINARY)
      )
  )
BEGIN SELECT RAISE(ABORT, 'Workspace candidate lacks its exact current allocation owner'); END`),
  object("trigger", "workspace_candidate_generation_advance", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_generation_advance
AFTER INSERT ON platform_workspace_manifest_candidates
BEGIN
  UPDATE platform_workspace_generation_allocators
  SET next_manifest_generation = next_manifest_generation + 1
  WHERE org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND next_manifest_generation IS NEW.manifest_generation;
  SELECT CASE WHEN changes() <> 1 THEN RAISE(ABORT, 'Workspace candidate allocation CAS lost') END;
END`),
  object("trigger", "workspace_candidate_current_proof_reverse_guard", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_current_proof_reverse_guard
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN OLD.state = 'READY' AND NEW.state <> 'READY' AND EXISTS (
  SELECT 1 FROM platform_session_execution AS execution
  JOIN platform_session_workspace_versions AS proof
    ON proof.org_id = execution.org_id AND proof.agent_id = execution.agent_id AND proof.session_id = execution.session_id
    AND proof.workspace_version = execution.workspace_version
  WHERE execution.org_id = OLD.org_id AND execution.agent_id = OLD.agent_id AND execution.session_id = OLD.session_id
    AND proof.workspace_manifest_id IS OLD.manifest_id
)
BEGIN SELECT RAISE(ABORT, 'current Workspace candidate must be detached through a newer proof first'); END`),
  object("index", "workspace_candidates_by_state", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_state ON platform_workspace_manifest_candidates(state, orphaned_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_mutation", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_mutation ON platform_workspace_manifest_candidates(mutation_id, state)`),
  object("index", "workspace_candidates_by_build_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_build_expiry ON platform_workspace_manifest_candidates(state, claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_delete_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_delete_expiry ON platform_workspace_manifest_candidates(state, deletion_claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_operations_by_state", "workspace_operations", `CREATE INDEX workspace_operations_by_state ON workspace_operations(state, started_at_ms, operation_id)`),
  object("trigger", "workspace_candidate_audit_phase", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_audit_phase
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN (NEW.ready_at_ms IS NOT OLD.ready_at_ms AND NOT (OLD.state = 'BUILDING' AND NEW.state = 'READY'))
  OR (NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms AND NOT (OLD.state IN ('BUILDING', 'READY') AND NEW.state = 'ORPHANED'))
  OR (NEW.deleting_at_ms IS NOT OLD.deleting_at_ms AND NOT (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING'))
  OR (NEW.deleted_at_ms IS NOT OLD.deleted_at_ms AND NOT (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace audit times belong to their exact state transition'); END`),
]);
export const SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-workspace-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_WORKSPACE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
```

### src/platform/session-workspace-v12-allocation-guards.test.ts

`[V]` SHA-256 `026de4a679ab83742600724dc050db0a5a1ab546ff74cbb021f4726c1772b632`; 148 LF / 10620 bytes.

```typescript
/** Isolated guard-expression evidence. CTEs are not physical parents or transaction evidence. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS } from "./session-genesis-v12.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_OBJECTS } from "./session-workspace-v12-schema.ts";

type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, Value>;
const objects = [...B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS, ...SESSION_WORKSPACE_V12_SCHEMA_OBJECTS];
function guard(name: string): string {
  const found = objects.find(object => object.name === name);
  assert.ok(found, `missing accepted allocation guard: ${name}`);
  return found.sql;
}
function predicate(name: string): string {
  const sql = guard(name);
  assert.ok(sql.includes("\nWHEN ") && sql.includes("\nBEGIN"));
  return sql.slice(sql.indexOf("\nWHEN ") + 6, sql.indexOf("\nBEGIN"));
}
const S = { org_id: "org", agent_id: "agent", session_id: "session" };
const C = { config_version: 1n, configuration_digest: "a".repeat(64), resolved_bundle_digest: "b".repeat(64) };
function context(): Record<string, Row> {
  return {
    proposed: { ...S, ...C, manifest_generation: 7n, manifest_id: "manifest", mutation_id: "mutation",
      capture_operation_id: "capture", deployment_epoch: 3n, route_id: null, route_generation: null,
      sandbox_instance_id: null, route_deployment_epoch: null, base_manifest_id: null,
      base_workspace_version: 0n, state: "BUILDING", claim_expires_at_ms: 9000000000000000n },
    platform_workspace_generation_allocators: { ...S, next_manifest_generation: 7n },
    mutations: { ...S, ...C, turn_id: "mutation", kind: "TURN", purpose: "INTERACTION_TURN", status: "RUNNING",
      phase: null, admission_deployment_epoch: 3n, lease_deadline_at_ms: 9000000000000000n,
      route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null,
      workspace_base_manifest_id: null, workspace_base_version: 0n,
      actor_assertion_id: "assertion", service_principal_id: null, trace_id: "trace" },
    platform_session_execution: { ...S, current_turn_id: "mutation", current_admin_operation_id: null,
      current_route_id: null, current_generation: null, workspace_manifest_id: null, workspace_version: 0n },
    workspace_operations: { ...S, operation_id: "capture", mutation_id: "mutation", kind: "CAPTURE", state: "RUNNING",
      candidate_generation: 7n, expected_manifest_id: null, expected_workspace_revision: 0n,
      principal_kind: "ACTOR", principal_id: "actor", trace_id: "trace" },
    platform_authority_state: { singleton: 1n, deployment_epoch: 3n },
    platform_actor_assertions: { ...S, assertion_id: "assertion", actor_id: "actor" },
  };
}
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() { return driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:"); }
  test(`${driver}: allocator exposes every accepted identity/coupling guard exactly once`, () => {
    for (const name of ["platform_workspace_generation_allocator_birth", "platform_workspace_generation_allocator_identity_immutable",
      "platform_workspace_generation_allocator_monotonic", "platform_workspace_generation_allocator_retained",
      "workspace_candidate_generation_birth", "workspace_candidate_generation_advance"])
      assert.equal(objects.filter(object => object.name === name).length, 1, name);
  });
  test(`${driver}: exact candidate birth requires the current capture graph, not a matching counter alone`, () => {
    const expression = predicate("workspace_candidate_generation_birth"), db = open();
    try {
      function rejected(rows: Record<string, Row>): number {
        const bindings: Value[] = [];
        const ctes = Object.entries(rows).map(([table, row]) => {
          bindings.push(...Object.values(row));
          return `${table}(${Object.keys(row).join(",")}) AS (VALUES (${Object.keys(row).map(() => "?").join(",")}))`;
        });
        return (db.prepare(`WITH ${ctes.join(",")} SELECT (${expression}) AS rejected FROM proposed AS NEW`).get(...bindings) as { rejected: number }).rejected;
      }
      assert.equal(rejected(context()), 0, "route-less current Turn expression control");
      const admin = context();
      Object.assign(admin.mutations!, { kind: "ADMIN", purpose: "WORKSPACE_CAPTURE", phase: "EXCLUSIVE", actor_assertion_id: null, service_principal_id: "service" });
      Object.assign(admin.platform_session_execution!, { current_turn_id: null, current_admin_operation_id: "mutation" });
      Object.assign(admin.workspace_operations!, { principal_kind: "SERVICE", principal_id: "service" });
      assert.equal(rejected(admin), 0, "current EXCLUSIVE capture Admin expression control");
      for (const [table, field, bad] of [
        ["proposed", "manifest_generation", 8n], ["proposed", "state", "READY"],
        ["proposed", "manifest_generation", 9223372036854775807n],
        ["proposed", "claim_expires_at_ms", 0n], ["proposed", "deployment_epoch", 2n],
        ["proposed", "config_version", 2n], ["proposed", "configuration_digest", "c".repeat(64)],
        ["proposed", "resolved_bundle_digest", "c".repeat(64)], ["proposed", "base_manifest_id", "foreign"],
        ["proposed", "base_workspace_version", 1n], ["proposed", "capture_operation_id", "foreign"],
        ["proposed", "mutation_id", "foreign"], ["proposed", "session_id", "foreign"],
        ["mutations", "status", "COMMITTING"], ["mutations", "lease_deadline_at_ms", 0n],
        ["mutations", "admission_deployment_epoch", 2n], ["mutations", "purpose", "COMPACTION"],
        ["platform_session_execution", "current_turn_id", "foreign"],
        ["platform_session_execution", "current_admin_operation_id", "foreign"],
        ["platform_session_execution", "workspace_version", 1n],
        ["platform_session_execution", "workspace_manifest_id", "foreign"],
        ["workspace_operations", "state", "SUCCEEDED"], ["workspace_operations", "kind", "RESTORE"],
        ["workspace_operations", "candidate_generation", 8n], ["workspace_operations", "principal_id", "foreign"],
        ["workspace_operations", "principal_kind", "SERVICE"], ["workspace_operations", "trace_id", "foreign"],
        ["workspace_operations", "expected_workspace_revision", 1n],
        ["workspace_operations", "expected_manifest_id", "foreign"],
        ["platform_authority_state", "deployment_epoch", 4n],
        ["platform_actor_assertions", "session_id", "foreign"],
        ["platform_actor_assertions", "actor_id", "foreign"],
      ] as const) {
        const rows = context(); rows[table]![field] = bad;
        assert.equal(rejected(rows), 1, `${table}.${field}`);
      }
      for (const table of ["platform_workspace_generation_allocators", "mutations", "platform_session_execution", "workspace_operations", "platform_actor_assertions"])
        for (const field of ["org_id", "agent_id", "session_id"]) {
          const rows = context(); rows[table]![field] = "foreign";
          assert.equal(rejected(rows), 1, `foreign ${table}.${field}`);
        }
      for (const bad of ["RESTORE", "COMPACTION", "STARTUP"]) {
        admin.mutations!.purpose = bad; assert.equal(rejected(admin), 1, bad);
      }
      for (let mask = 1; mask < 16; mask++) {
        const rows = context();
        for (const [i, field] of ["route_id", "route_generation", "sandbox_instance_id", "route_deployment_epoch"].entries())
          if (mask & (1 << i)) rows.proposed![field] = i % 2 ? 1n : "route";
        assert.equal(rejected(rows), 1, `route snapshot splice ${mask}`);
      }
      const routed = context();
      Object.assign(routed.proposed!, { route_id: "route", route_generation: 2n, sandbox_instance_id: "sandbox", route_deployment_epoch: 3n });
      Object.assign(routed.mutations!, { route_id: "route", generation: 2n, sandbox_instance_id: "sandbox", route_deployment_epoch: 3n });
      Object.assign(routed.platform_session_execution!, { current_route_id: "route", current_generation: 2n });
      assert.equal(rejected(routed), 0, "matching current route expression control; FK/route-state closure is separate");
      routed.platform_session_execution!.current_generation = 3n;
      assert.equal(rejected(routed), 1);
    } finally { db.close(); }
  });
  test(`${driver}: allocator update consumes only the exact just-born generation without overflow`, () => {
    const expression = predicate("platform_workspace_generation_allocator_monotonic"), db = open();
    try {
      const q = db.prepare(`WITH platform_workspace_manifest_candidates(org_id,agent_id,session_id,manifest_generation,state) AS (VALUES ('o','a',?,?,?)),
        old_values(org_id,agent_id,session_id,next_manifest_generation) AS (VALUES ('o','a','s',?)),
        new_values(next_manifest_generation) AS (VALUES (?)) SELECT (${expression}) AS rejected FROM old_values AS OLD,new_values AS NEW`);
      const cases: Array<[Value, Value, Value, Value, Value, number]> = [
        ["s", 7n, "BUILDING", 7n, 8n, 0], ["s", 7n, "BUILDING", 8n, 9n, 1],
        ["other", 7n, "BUILDING", 7n, 8n, 1], ["s", 7n, "READY", 7n, 8n, 1],
        ["s", 7n, "BUILDING", 7n, 7n, 1], ["s", 7n, "BUILDING", 7n, 9n, 1],
        ["s", 7n, "BUILDING", 7n, 6n, 1], ["s", 7n, "BUILDING", 7n, null, 1],
        ["s", 7n, "BUILDING", 7n, "8", 1],
        ["s", 9223372036854775806n, "BUILDING", 9223372036854775806n, 9223372036854775807n, 0],
        ["s", 9223372036854775807n, "BUILDING", 9223372036854775807n, 9223372036854775807n, 1],
      ];
      for (const [session, generation, state, old, next, expected] of cases)
        assert.equal((q.get(session, generation, state, old, next) as { rejected: number }).rejected, expected);
    } finally { db.close(); }
  });
  test(`${driver}: only the accepted AFTER INSERT path advances the allocator, never the Session selector`, () => {
    const sql = guard("workspace_candidate_generation_advance");
    assert.match(sql, /AFTER INSERT ON platform_workspace_manifest_candidates/u);
    assert.equal((sql.match(/\bUPDATE\b/gu) ?? []).length, 1);
    assert.match(sql, /UPDATE platform_workspace_generation_allocators/u);
    assert.match(sql, /next_manifest_generation = next_manifest_generation \+ 1/u);
    assert.match(sql, /next_manifest_generation IS NEW\.manifest_generation/u);
    assert.match(sql, /changes\(\) <> 1/u);
    assert.doesNotMatch(sql, /\b(?:MAX|platform_session_execution|INSERT INTO|DELETE FROM)\b/u);
  });
}
```

### src/platform/session-genesis-v12-binding-last.test.ts

`[V]` SHA-256 `6707dcd67bc5038a6e1a9fc53cbd6326c7c535a8101797cf9b1d1d3fc787cdfc`; 144 LF / 14745 bytes.

```typescript
/** Real full-parent B1 transactions in both drivers; no reduced physical parents. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./session-authority-v12-cross-guards.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../deployment-binding-authority-v4-schema.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT } from "./session-proof-ledger-v12-schema.ts";
import { SESSION_EXECUTION_V12_SCHEMA_FRAGMENT } from "./session-execution-v12-schema.ts";
import { B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT } from "./session-genesis-v12.ts";
import { SESSION_MUTATION_V12_SCHEMA_FRAGMENT } from "./session-mutation-v12-schema.ts";
import { SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT } from "./session-interaction-event-v12-schema.ts";
import { SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT } from "./session-tree-navigation-v12-schema.ts";
import { SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT } from "./session-transcript-action-v12-schema.ts";
import { ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT } from "./assertion-consumption-v12.ts";
import { ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT } from "./ordinary-admin-mutation-purposes-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_FRAGMENT } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_FRAGMENT } from "./session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT } from "./session-workspace-v12-schema.ts";
import { SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT } from "./session-retirement-v12-schema.ts";
import type { PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import type { AuthoritySchemaSqlV12 } from "../scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";

const fragments=[SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT,SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,SESSION_ROUTE_V12_SCHEMA_FRAGMENT,
  SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT,SESSION_STARTUP_V12_SCHEMA_FRAGMENT,SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT,
  SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT];

import { createB1RealParentContext } from "./session-genesis-v12-real-parent-test-support.ts";
import { classifySessionGenesisV12, sealSessionGenesisObservationV12, type B1GenesisRawGraphV12 } from "./session-genesis-v12.ts";
import { SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL } from "./session-execution-v12-schema.ts";
type Value=string|bigint|number|Uint8Array|null;
type Row=Record<string,Value>;
const nodeTables=["web_registry_write_operations","platform_actor_assertions","platform_sessions",
  "platform_session_transcript_versions","platform_session_workspace_versions","platform_session_execution",
  "route_scopes","platform_workspace_generation_allocators","platform_actor_audit_events","web_session_bindings"];
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  for(const omit of ["none","transcript","workspace","execution","lazy","allocator","audit","binding","scope-time","allocator-time","execution-cwd"] as const)
    test(`${driver}: actual B1 binding-last ${omit}`,async(t)=>{
      const h=await createB1RealParentContext(t),r=h.genesis,o=r.operation,c=h.context;
      const db=driver==="node:sqlite"?new DatabaseSync(h.databasePath):new BetterSqlite(h.databasePath);
      try{
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
        const publication:PublicationMutationSql={execute(sql,bindings=[]){assert.deepEqual(bindings,[]);db.exec(sql);},queryOne(){assert.fail("no fabricated read");},queryAll(){assert.fail("no fabricated read");},withSavepoint(){assert.fail("no fabricated transaction");}};
        for(const fragment of fragments)fragment.install(publication);
        for(const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT])db.exec(sql);
        const facade:AuthoritySchemaSqlV12={exec(sql){db.exec(sql);},prepare(sql){const q=db.prepare(sql);return{all(...bindings){return q.all(...bindings) as Row[];},get(...bindings){return q.get(...bindings) as Row|undefined;}};}};
        installRotateAuthoritySchemaV12(facade);installScopeClaimRecoveryAuthoritySchemaV12(facade);
        for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)db.exec(object.sql);
        assert.ok(db.prepare("SELECT 1 FROM sqlite_schema WHERE name='web_session_bindings_session_authority_complete'").get(),"frozen R guard remains required");
        function all(sql:string,bindings:readonly Value[]=[]):Row[]{
          const q=db.prepare(sql);if("setReadBigInts" in q)q.setReadBigInts(true);else q.safeIntegers(true);
          return q.all(...bindings) as Row[];
        }
        const baseline=nodeTables.map(table=>all(`SELECT count(*) AS n FROM ${table}`)[0]!.n);
        const baselineRows=nodeTables.map(table=>all(`SELECT * FROM ${table}`));
        function insert(table:string,row:Row,clock=false){
          const databaseTime=(name:string)=>table==="platform_session_execution"&&name==="updated_at_ms";
          const columns=Object.keys(row),values:string[]=columns.map(name=>databaseTime(name)?SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL:"?");
          if(clock){columns.push("committed_at_ms");values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)");}
          db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${values.join(",")})`).run(...Object.entries(row).filter(([name])=>!databaseTime(name)).map(([,value])=>value));
        }
        const S={org_id:r.orgId,agent_id:r.agentId,session_id:r.sessionId};
        const web={application_id:r.applicationId,installation_id:r.installationId,conversation_id:r.conversationId};
        const C={config_version:r.configVersion,configuration_digest:Buffer.from(r.configurationDigest).toString("hex"),resolved_bundle_digest:Buffer.from(r.resolvedBundleDigest).toString("hex")};
        db.exec("BEGIN IMMEDIATE");
        insert("web_registry_write_operations",{...S,...web,operation_id:o.operationId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          authorizing_action:"SESSION_CREATE",fact_kind:"SESSION_BINDING",canonical_request_bytes:o.requestCanonicalBytes,canonical_request_digest:o.requestDigest,
          assertion_id:o.assertionId,audit_event_id:o.auditEventId,trace_id:o.traceId,executor_service_principal_id:c.servicePrincipalId,
          issued_at_ms:o.issuedAtMs,expires_at_ms:o.expiresAtMs,...C,session_binding_fact_operation_id:o.operationId},true);
        const time=all("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?",[o.operationId])[0]!.committed_at_ms;
        assert.equal(typeof time,"bigint");const birthTime=time as bigint;
        insert("platform_actor_assertions",{...S,...web,assertion_id:o.assertionId,auth_session_id:r.request.authSessionId,actor_id:r.request.actorId,
          write_operation_id:o.operationId,action:"SESSION_CREATE",authorization_plane:"INTERACTION",authorizing_action:"SESSION_CREATE",
          matched_subject_kind:"ROLE",matched_subject_issuer:c.issuer,matched_subject_id:c.roleSubjectId,authorization_revision:1n,
          conversation_revision:1n,conversation_agent_revision:1n,interaction_grant_revision:1n,trace_id:o.traceId,expires_at_ms:o.expiresAtMs,created_at_ms:birthTime});
        insert("platform_sessions",{...S,title:r.title,status:"ACTIVE",created_config_version:r.configVersion,created_configuration_digest:C.configuration_digest,
          created_resolved_bundle_digest:C.resolved_bundle_digest,created_by_actor_id:r.request.actorId,created_by_actor_assertion_id:o.assertionId,created_trace_id:o.traceId,created_at_ms:birthTime});
        if(omit!=="transcript")insert("platform_session_transcript_versions",{...S,transcript_version:0n,committed_transcript_head:null,publication_mutation_id:null});
        if(omit!=="workspace")insert("platform_session_workspace_versions",{...S,workspace_version:0n,workspace_manifest_id:null,workspace_state:"ABSENT",publication_mutation_id:null});
        const hasExecution=!["transcript","workspace","execution"].includes(omit);
        if(hasExecution){
          insert("platform_session_execution",{...S,lifecycle_state:"NEW",prepared_route_id:null,current_route_id:null,current_generation:null,next_generation:1n,
            admission_state:"OPEN",last_lifecycle_reconciliation_id:null,current_turn_id:null,current_admin_operation_id:null,committed_transcript_head:null,
            transcript_version:0n,workspace_manifest_id:null,workspace_version:0n,cwd:"/workspace",agent_env_json:"{}",row_version:0n,updated_at_ms:birthTime});
          const scopeTime=omit==="scope-time"?birthTime+1n:birthTime;
          if(omit!=="lazy")insert("route_scopes",{...S,scope_id:"session-lazy:"+[r.orgId,r.agentId,r.sessionId].map(v=>Buffer.from(v).toString("hex").toUpperCase()).join(":"),
            scope_kind:"SESSION_LAZY",epoch:0n,state:"IDLE",current_batch_id:null,next_command_claim_epoch:1n,created_at_ms:scopeTime,updated_at_ms:scopeTime});
          if(omit!=="allocator")insert("platform_workspace_generation_allocators",{...S,next_manifest_generation:1n,created_at_ms:omit==="allocator-time"?birthTime+1n:birthTime});
          if(omit==="execution-cwd")db.exec(`UPDATE platform_session_execution SET cwd='/workspace/changed',row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})`);
        }
        if(omit!=="audit")insert("platform_actor_audit_events",{...S,...web,audit_event_id:o.auditEventId,actor_assertion_id:o.assertionId,write_operation_id:o.operationId,
          audit_action:"SESSION_CREATED",actor_id:r.request.actorId,executor_service_principal_id:c.servicePrincipalId,trace_id:o.traceId,created_at_ms:birthTime,...C});
        const bind=()=>insert("web_session_bindings",{...S,...web,write_operation_id:o.operationId});
        if(omit==="none"){
          bind();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
          const graph=Object.create(null) as Record<string,unknown> & B1GenesisRawGraphV12;
          for(const [index,name]of ["operation","assertion","session","transcript","workspace","execution","lazy","allocator","audit","binding"].entries()){
            const table=nodeTables[index]!;
            const rows=all(`SELECT * FROM ${table} WHERE org_id=? AND agent_id=? AND session_id=?`,[r.orgId,r.agentId,r.sessionId]);
            graph[name]=Object.freeze(rows.map(row=>Object.freeze(Object.assign(Object.create(null),Object.fromEntries(Object.entries(row).map(([key,value])=>[key,Object.freeze(Object.assign(Object.create(null),{
              storageClass:value===null?"null":typeof value==="bigint"?"integer":typeof value==="string"?"text":"blob",value:typeof value==="string"?Buffer.from(value):value}))]))))));
          }
          assert.equal(classifySessionGenesisV12(sealSessionGenesisObservationV12(r,Object.freeze(graph) as B1GenesisRawGraphV12)),"COMPLETE");
          const allocatorBefore=all("SELECT * FROM platform_workspace_generation_allocators");
          const executionBefore=all("SELECT * FROM platform_session_execution");
          for(const recursive of [0,1]){
            db.exec(`PRAGMA recursive_triggers=${recursive}`);
            for(const next of [1n,2n,3n,0n]){
              assert.throws(()=>db.prepare("UPDATE platform_workspace_generation_allocators SET next_manifest_generation=?").run(next),
                /Workspace allocator advance lacks its exact candidate/u,"standalone counter change is not an allocation");
              assert.deepEqual(all("SELECT * FROM platform_workspace_generation_allocators"),allocatorBefore);
              assert.deepEqual(all("SELECT * FROM platform_session_execution"),executionBefore,"allocation identity never changes PSE");
            }
            const allocatorRow=allocatorBefore[0]!;
            const columns=Object.keys(allocatorRow),values=Object.values(allocatorRow);
            for(const verb of ["INSERT OR REPLACE","REPLACE","INSERT"]){
              const suffix=verb==="INSERT"?" ON CONFLICT(org_id,agent_id,session_id) DO UPDATE SET next_manifest_generation=excluded.next_manifest_generation":"";
              assert.throws(()=>db.prepare(`${verb} INTO platform_workspace_generation_allocators (${columns.join(",")}) VALUES (${columns.map(()=>"?").join(",")})${suffix}`).run(...values),
                /B1 Workspace allocator birth is not exact/u);
            }
            assert.throws(()=>db.exec("DELETE FROM platform_workspace_generation_allocators"),/B1 Workspace allocator is retained/u);
            assert.deepEqual(all("SELECT * FROM platform_workspace_generation_allocators"),allocatorBefore);
            assert.deepEqual(all("SELECT * FROM platform_session_execution"),executionBefore);
          }
          db.exec("PRAGMA recursive_triggers=ON");
        }else{
          if(omit==="binding")assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
          else assert.throws(bind,omit==="audit"?/B1 genesis authority graph is incomplete|Registry Session authority graph is incomplete/u:/B1 genesis authority graph is incomplete/u);
          db.exec("ROLLBACK");assert.deepEqual(nodeTables.map(table=>all(`SELECT count(*) AS n FROM ${table}`)[0]!.n),baseline);
          assert.deepEqual(nodeTables.map(table=>all(`SELECT * FROM ${table}`)),baselineRows,"rollback retains exact preexisting rows");
        }
      }finally{if(db instanceof DatabaseSync?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
    });
}
```
