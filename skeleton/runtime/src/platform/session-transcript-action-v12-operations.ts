/** Fixed B3 Action/Transcript operations over one caller-owned transaction. */
import type { FinalV12CapturedTemporalOwner, FinalV12TemporalOwnerReferralAcceptor, FinalV12TemporalSnapshotGuard } from "./final-v12-unknown-commit-temporal-carrier.ts";
import { createHash } from "node:crypto";
import { types } from "node:util";

import {
  canonicalEntryPlanV12,
  entryPlanDigestBytesV12,
  isCanonicalEntryPlanV12,
  type CanonicalEntryPlanV12,
  type EntryPlanItemInputV12,
  type EntryPlanReferenceV12,
} from "./session-transcript-action-v12-codec.ts";

const ENTRY_DOMAIN = Buffer.from("agent-platform/transcript-entry/v1\0", "ascii");

export class B3ActionTranscriptErrorV12 extends Error {
  constructor(
    readonly code:
      | "INVALID_ROLE"
      | "INVALID_INPUT"
      | "WRONG_OWNER"
      | "FOREIGN_SESSION"
      | "STALE_BASE"
      | "ACTION_CONFLICT"
      | "ENTRY_CONFLICT"
      | "STORED_CORRUPTION",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "B3ActionTranscriptErrorV12";
  }
}

export interface B3ActionIdentityV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly actionKind:
    | "TURN_INGRESS_USER"
    | "TURN_STEERING_USER"
    | "TURN_RUNTIME_OUTPUT"
    | "ADMIN_TREE_NAVIGATION";
  readonly authorKind: "ACTOR" | "AGENT";
  readonly originActorId: string;
  readonly originActorAssertionId: string;
  readonly originTraceId: string;
  readonly producerServiceIdentity: string | null;
  readonly contributingActorIdsBytes: Uint8Array;
  readonly roundSeq: number;
  readonly sourceApplicationId: string | null;
  readonly sourceInstallationId: string | null;
  readonly sourceConversationId: string | null;
  readonly sourceEventId: string | null;
  readonly navigationRequestId: string | null;
  readonly actionInputDigest: Uint8Array | null;
}

export interface B3WriteActionAttemptInputV12 {
  readonly action: B3ActionIdentityV12;
  readonly ownerMutationId: string;
  readonly plan: CanonicalEntryPlanV12;
  readonly physicalEntryIds: readonly string[];
}

export interface B3ActionAttemptResultV12 {
  readonly kind: "WRITTEN" | "REPLAYED";
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly firstMutationSequence: number;
  readonly nextMutationSequence: number;
  readonly entryPlanDigest: string;
  readonly physicalEntryIds: readonly string[];
}

export interface B3ActionTranscriptClassificationV12 {
  readonly actionCount: number;
  readonly attemptCount: number;
  readonly entryCount: number;
  readonly effectCount: number;
  readonly auditCount: number;
}

export interface B3ActionTranscriptRoleV12 {
  createTemporalReferralV12(snapshot: FinalV12TemporalSnapshotGuard): FinalV12CapturedTemporalOwner;
  writeActionAttemptV12(input: B3WriteActionAttemptInputV12): B3ActionAttemptResultV12;
  classifyActionTranscriptEffectV12(): B3ActionTranscriptClassificationV12;
  close(): void;
}

export interface B3NavigationBaseV12 {
  readonly transcriptVersion: number;
  readonly physicalHeadEntryId: string | null;
  readonly semanticLeafEntryId: string | null;
}

export interface B3ActionTranscriptFixedStatementsV12 {
  /** Null is a non-current/expired/terminal owner, never an absent sequence to initialize. */
  readNextMutationSequence(ownerMutationId: string): number | null;
  /** Optional exact Action and its complete retained header/seal/source graph. No SQL or handles escape. */
  readRetainedActionGraph(action: B3ActionIdentityV12): B3RetainedActionGraphV12;
  /** Fully stepped ACTOR candidates linked to this owner before the output's original sequence. */
  readContributorActions(ownerMutationId: string, roundSeq: number, beforeMutationSequence: number): readonly B3RawActionRowV12[];
  readNavigationBases(navigationRequestId: string): Readonly<{
    readonly request: B3NavigationBaseV12;
    readonly current: B3NavigationBaseV12;
  }>;
  validateExternalReferences(
    action: B3ActionIdentityV12,
    ownerMutationId: string,
    items: readonly EntryPlanItemInputV12[],
  ): boolean;
  insertActionAndConsumeSource(action: B3ActionIdentityV12): void;
  insertEntry(row: Readonly<{
    readonly action: B3ActionIdentityV12;
    readonly ownerMutationId: string;
    readonly entryId: string;
    readonly actionEntryOrdinal: number;
    readonly mutationSequence: number;
    readonly parentEntryId: string | null;
    readonly entryType: string;
    readonly entryTimestamp: string;
    readonly messageRole: string | null;
    readonly customType: string | null;
    readonly leafTargetEntryId: string | null;
    readonly labelTargetEntryId: string | null;
    readonly compactionFirstKeptEntryId: string | null;
    readonly canonicalBodyBytes: Uint8Array;
    readonly entryContentDigest: Uint8Array;
  }>): void;
  /** Fully stepped RAW1 rows in Action ordinal order, inside the same transaction. */
  readAttemptEntryRows(actionId: string, ownerMutationId: string): readonly B3RawEntryRowV12[];
  insertAttemptSeal(row: Readonly<{
    readonly action: B3ActionIdentityV12;
    readonly ownerMutationId: string;
    readonly expectedEntryCount: number;
    readonly entryPlanDigest: Uint8Array;
    readonly firstMutationSequence: number;
    readonly nextMutationSequence: number;
  }>): void;
  advanceMutationSequence(
    ownerMutationId: string,
    firstMutationSequence: number,
    nextMutationSequence: number,
  ): void;
  insertFirstPlan(row: Readonly<{
    readonly action: B3ActionIdentityV12;
    readonly firstOwnerMutationId: string;
    readonly expectedEntryCount: number;
    readonly entryPlanDigest: Uint8Array;
  }>): void;
  readExactClassification(): Readonly<{
    readonly actionCount: number;
    readonly attemptCount: number;
    readonly firstPlanCount: number;
    readonly entryCount: number;
    readonly effectCount: number;
    readonly auditCount: number;
  }>;
}

export interface B3RawSqlValueV12 {
  readonly storageClass: "null" | "integer" | "text" | "blob";
  /** TEXT is original UTF-8 BLOB bytes, never a driver-decoded string. */
  readonly value: null | bigint | Uint8Array;
}

const ENTRY_COLUMNS = [
  "storage_row_id", "org_id", "agent_id", "session_id", "entry_id", "owner_mutation_id", "action_id",
  "action_entry_ordinal", "mutation_sequence", "publication_version", "visibility", "created_at_ms",
  "committed_at_ms", "parent_entry_id", "entry_type", "entry_timestamp", "message_role", "custom_type",
  "leaf_target_entry_id", "label_target_entry_id", "compaction_first_kept_entry_id",
  "canonical_body_bytes", "entry_content_digest",
] as const;
export type B3RawEntryRowV12 = Readonly<Record<typeof ENTRY_COLUMNS[number], B3RawSqlValueV12>>;

const ACTION_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "action_kind", "author_kind", "origin_actor_id",
  "origin_actor_assertion_id", "origin_trace_id", "producer_service_identity", "contributing_actor_ids_bytes",
  "round_seq", "source_application_id", "source_installation_id", "source_conversation_id", "source_event_id",
  "navigation_request_id", "action_input_digest", "created_at_ms",
] as const;
const FIRST_PLAN_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "first_owner_mutation_id", "expected_entry_count",
  "entry_plan_digest", "sealed_at_ms",
] as const;
const ATTEMPT_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "expected_entry_count",
  "entry_plan_digest", "first_mutation_sequence", "next_mutation_sequence", "sealed_at_ms",
] as const;
const INTERACTION_COLUMNS = [
  "org_id", "agent_id", "session_id", "source_application_id", "source_installation_id", "source_conversation_id",
  "source_event_id", "event_kind", "canonical_request_bytes", "canonical_request_digest", "accepted_owner_mutation_id",
  "queue_ordinal", "origin_actor_id", "origin_actor_assertion_id", "origin_trace_id", "delivery_state", "accepted_at_ms",
] as const;
const NAVIGATION_COLUMNS = [
  "org_id", "agent_id", "session_id", "navigation_request_id", "canonical_request_bytes", "canonical_request_digest",
  "requested_target_entry_id", "canonical_options_bytes", "caller_summary_text", "origin_actor_id",
  "origin_actor_assertion_id", "origin_trace_id", "base_transcript_version", "base_physical_head_entry_id",
  "base_semantic_leaf_entry_id", "first_binding_ordinal", "accepted_at_ms",
] as const;
const PRODUCER_COLUMNS = [
  "org_id", "agent_id", "session_id", "action_id", "owner_mutation_id", "producer_evidence_id",
  "producer_service_identity", "canonical_message_bytes", "canonical_message_digest", "consumption_nonce", "consumed_at_ms",
] as const;
export type B3RawActionRowV12 = Readonly<Record<typeof ACTION_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawFirstPlanRowV12 = Readonly<Record<typeof FIRST_PLAN_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawAttemptRowV12 = Readonly<Record<typeof ATTEMPT_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawInteractionRowV12 = Readonly<Record<typeof INTERACTION_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawNavigationRowV12 = Readonly<Record<typeof NAVIGATION_COLUMNS[number], B3RawSqlValueV12>>;
export type B3RawProducerRowV12 = Readonly<Record<typeof PRODUCER_COLUMNS[number], B3RawSqlValueV12>>;
export interface B3RetainedActionGraphV12 {
  readonly actions: readonly B3RawActionRowV12[];
  readonly firstPlans: readonly B3RawFirstPlanRowV12[];
  readonly attempts: readonly B3RawAttemptRowV12[];
  readonly interactionEvents: readonly B3RawInteractionRowV12[];
  readonly navigationRequests: readonly B3RawNavigationRowV12[];
  readonly runtimeProducers: readonly B3RawProducerRowV12[];
}

interface RoleState {
  readonly statements: B3ActionTranscriptFixedStatementsV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  closed: boolean;
}
const roleStates = new WeakMap<B3ActionTranscriptRoleV12, RoleState>();

function fail(code: B3ActionTranscriptErrorV12["code"], message: string): never {
  throw new B3ActionTranscriptErrorV12(code, message);
}

function requireText(value: unknown, name: string): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) {
    fail("INVALID_INPUT", `${name} must be non-empty NUL-free text`);
  }
  return value;
}

function requireRole(role: B3ActionTranscriptRoleV12): RoleState {
  const state = roleStates.get(role);
  if (!state || state.closed) fail("INVALID_ROLE", "B3 Action/Transcript role is invalid or closed");
  return state;
}

function u64(value: number): Buffer {
  const bytes = Buffer.alloc(8);
  bytes.writeBigUInt64BE(BigInt(value));
  return bytes;
}

function frame(value: Uint8Array | null): Buffer {
  if (value === null) return Buffer.from([0]);
  const bytes = Buffer.from(value);
  return Buffer.concat([Buffer.from([1]), u64(bytes.length), bytes]);
}

function text(value: string | null): Buffer | null {
  return value === null ? null : Buffer.from(value, "utf8");
}

function sameBase(left: B3NavigationBaseV12, right: B3NavigationBaseV12): boolean {
  return left.transcriptVersion === right.transcriptVersion &&
    left.physicalHeadEntryId === right.physicalHeadEntryId &&
    left.semanticLeafEntryId === right.semanticLeafEntryId;
}

function materialize(
  reference: EntryPlanReferenceV12,
  physicalIds: readonly string[],
): string | null {
  if (reference === null) return null;
  if (reference.kind === "EXTERNAL") return reference.entryId;
  return physicalIds[reference.ordinal - 1] ?? fail("INVALID_INPUT", "plan-local reference has no physical id");
}

function digestEntry(
  entryId: string,
  item: EntryPlanItemInputV12,
  physicalIds: readonly string[],
): Buffer {
  const fields = [
    text(entryId),
    text(materialize(item.parent, physicalIds)),
    text(item.entryType),
    text(item.entryTimestamp),
    text(item.messageRole),
    text(item.customType),
    text(materialize(item.leafTarget, physicalIds)),
    text(materialize(item.labelTarget, physicalIds)),
    text(materialize(item.compactionFirstKept, physicalIds)),
    Buffer.from(item.canonicalBodyBytes),
  ];
  const hash = createHash("sha256").update(ENTRY_DOMAIN);
  for (const field of fields) hash.update(frame(field));
  return hash.digest();
}

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const rawBufferGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;
const rawOffsetGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;
const rawLengthGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;
const rawResizableGetter = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;

function rawBytes(value: unknown): Buffer {
  if (types.isProxy(value) || !types.isUint8Array(value)) {
    fail("STORED_CORRUPTION", "RAW1 bytes are not a native byte view");
  }
  try {
    const buffer = rawBufferGetter.call(value) as ArrayBuffer;
    if (!types.isArrayBuffer(buffer) || rawResizableGetter.call(buffer)) {
      fail("STORED_CORRUPTION", "RAW1 bytes require fixed non-shared backing");
    }
    const length = rawLengthGetter.call(value) as number;
    if (length > 16777216) fail("STORED_CORRUPTION", "RAW1 field exceeds its absolute byte bound");
    return Buffer.from(new Uint8Array(buffer, rawOffsetGetter.call(value) as number, length));
  } catch (cause) {
    if (cause instanceof B3ActionTranscriptErrorV12) throw cause;
    throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "RAW1 byte backing cannot be read", { cause });
  }
}

function exactRawRecord(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof value !== "object" || value === null || types.isProxy(value) ||
      Object.getPrototypeOf(value) !== null || !Object.isFrozen(value)) {
    fail("STORED_CORRUPTION", "RAW1 record is not frozen owner-projected data");
  }
  const actual = Reflect.ownKeys(value);
  if (actual.length !== keys.length || actual.some((key, index) => key !== keys[index])) {
    fail("STORED_CORRUPTION", "RAW1 record projection order or fields differ");
  }
  const copy: Record<string, unknown> = Object.create(null);
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (!("value" in descriptor)) fail("STORED_CORRUPTION", "RAW1 field is executable");
    copy[key] = descriptor.value;
  }
  return copy;
}

function decodeRawRow(row: unknown, columns: readonly string[]): Record<string, null | bigint | string | Buffer> {
  const input = exactRawRecord(row, columns);
  const decoded: Record<string, null | bigint | string | Buffer> = Object.create(null);
  for (const column of columns) {
    const cell = exactRawRecord(input[column], ["storageClass", "value"]);
    if (cell.storageClass === "null" && cell.value === null) decoded[column] = null;
    else if (cell.storageClass === "integer" && typeof cell.value === "bigint" &&
      cell.value >= -9223372036854775808n && cell.value <= 9223372036854775807n) decoded[column] = cell.value;
    else if (cell.storageClass === "text") {
      const bytes = rawBytes(cell.value);
      try {
        const value = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
        if (!Buffer.from(value, "utf8").equals(bytes)) fail("STORED_CORRUPTION", "RAW1 text changed on decode");
        decoded[column] = value;
      } catch (cause) {
        throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "RAW1 text is not exact UTF-8", { cause });
      }
    } else if (cell.storageClass === "blob") decoded[column] = rawBytes(cell.value);
    else fail("STORED_CORRUPTION", "RAW1 native storage class/value differs");
  }
  return decoded;
}

/** Seals never stand in for the fully stepped native rows which they describe. */
function reconstructEntryRows(
  statements: B3ActionTranscriptFixedStatementsV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  expectedCount: number,
  expectedVisibility?: "PENDING" | "ABORTED" | "COMMITTED",
): Readonly<{ plan: CanonicalEntryPlanV12; physicalEntryIds: readonly string[]; visibility: string }> {
  const rows = statements.readAttemptEntryRows(action.actionId, ownerMutationId);
  if (!Array.isArray(rows) || types.isProxy(rows) || rows.length !== expectedCount) {
    fail("STORED_CORRUPTION", "staged attempt raw-row cardinality differs");
  }
  const storageIds = new Set<bigint>();
  const decodedRows: Record<string, null | bigint | string | Buffer>[] = [];
  for (let index = 0; index < rows.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(rows, String(index));
    if (!descriptor || !("value" in descriptor)) fail("STORED_CORRUPTION", "raw rows are sparse or executable");
    decodedRows.push(decodeRawRow(descriptor.value, ENTRY_COLUMNS));
  }
  const physicalIds = decodedRows.map((row) => {
    if (typeof row.entry_id !== "string" || !row.entry_id || row.entry_id.includes("\0")) {
      fail("STORED_CORRUPTION", "stored physical entry id is invalid");
    }
    return row.entry_id;
  });
  const visibility = expectedVisibility ?? decodedRows[0]?.visibility;
  if (visibility !== "PENDING" && visibility !== "ABORTED" && visibility !== "COMMITTED") {
    fail("STORED_CORRUPTION", "stored attempt has no closed visibility state");
  }
  if (new Set(physicalIds).size !== expectedCount) fail("STORED_CORRUPTION", "stored physical entry ids repeat");
  const items: EntryPlanItemInputV12[] = [];
  const localOrdinals = new Map(physicalIds.map((id, index) => [id, index + 1]));
  const reference = (value: unknown): EntryPlanReferenceV12 => {
    if (value === null) return null;
    if (typeof value !== "string") fail("STORED_CORRUPTION", "staged reference has the wrong native class");
    const ordinal = localOrdinals.get(value);
    return ordinal === undefined ? { kind: "EXTERNAL", entryId: value } : { kind: "PLAN_LOCAL", ordinal };
  };
  for (let index = 0; index < rows.length; index += 1) {
    const row = decodedRows[index]!;
    const publicationExact = visibility === "COMMITTED"
      ? typeof row.publication_version === "bigint" && row.publication_version > 0n &&
        row.publication_version === decodedRows[0]!.publication_version &&
        typeof row.committed_at_ms === "bigint" && row.committed_at_ms >= 0n
      : row.publication_version === null && row.committed_at_ms === null;
    if (row.org_id !== action.orgId || row.agent_id !== action.agentId || row.session_id !== action.sessionId ||
        row.action_id !== action.actionId || row.owner_mutation_id !== ownerMutationId ||
        row.entry_id !== physicalIds[index] || row.action_entry_ordinal !== BigInt(index + 1) ||
        row.mutation_sequence !== BigInt(firstSequence + index) || row.visibility !== visibility || !publicationExact ||
        typeof row.created_at_ms !== "bigint" || row.created_at_ms < 0n ||
        typeof row.storage_row_id !== "bigint" || row.storage_row_id <= 0n || storageIds.has(row.storage_row_id)) {
      fail("STORED_CORRUPTION", "staged attempt physical identity, interval or visibility differs");
    }
    storageIds.add(row.storage_row_id);
    const item = {
      ordinal: index + 1, parent: reference(row.parent_entry_id), entryType: row.entry_type,
      entryTimestamp: row.entry_timestamp, messageRole: row.message_role, customType: row.custom_type,
      leafTarget: reference(row.leaf_target_entry_id), labelTarget: reference(row.label_target_entry_id),
      compactionFirstKept: reference(row.compaction_first_kept_entry_id), canonicalBodyBytes: row.canonical_body_bytes,
    } as EntryPlanItemInputV12;
    items.push(item);
    // The codec below validates native typed fields before the physical digest is recomputed.
    if (!Buffer.isBuffer(row.entry_content_digest) || row.entry_content_digest.length !== 32) {
      fail("STORED_CORRUPTION", "staged entry-content digest is not exactly 32 raw bytes");
    }
  }
  try {
    const reconstructed = canonicalEntryPlanV12(items);
    for (const [index, item] of reconstructed.copyItems().entries()) {
      const row = decodedRows[index]!;
      if (!(row.entry_content_digest as Buffer).equals(digestEntry(physicalIds[index]!, item, physicalIds))) {
        fail("STORED_CORRUPTION", "staged physical entry-content digest differs");
      }
    }
    return Object.freeze({ plan: reconstructed, physicalEntryIds: Object.freeze(physicalIds), visibility });
  } catch (cause) {
    if (cause instanceof B3ActionTranscriptErrorV12) throw cause;
    throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "staged raw plan cannot be reconstructed", { cause });
  }
}

function verifyStagedEntryRows(
  statements: B3ActionTranscriptFixedStatementsV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  plan: CanonicalEntryPlanV12,
  physicalIds: readonly string[],
): void {
  const stored = reconstructEntryRows(statements, action, ownerMutationId, firstSequence, plan.itemCount, "PENDING");
  if (!Buffer.from(stored.plan.copyPreimage()).equals(Buffer.from(plan.copyPreimage())) ||
      stored.physicalEntryIds.some((id, index) => id !== physicalIds[index])) {
    fail("STORED_CORRUPTION", "staged full plan bytes or physical ids differ from the requested plan");
  }
}

type DecodedRow = Record<string, null | bigint | string | Buffer>;

function decodeRawRows(value: unknown, columns: readonly string[]): readonly DecodedRow[] {
  if (types.isProxy(value) || !Array.isArray(value) || !Object.isFrozen(value) ||
      Reflect.ownKeys(value).length !== value.length + 1) {
    fail("STORED_CORRUPTION", "RAW1 row stream is not a complete frozen dense array");
  }
  const rows: DecodedRow[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !("value" in descriptor)) fail("STORED_CORRUPTION", "RAW1 stream contains an accessor or gap");
    rows.push(decodeRawRow(descriptor.value, columns));
  }
  return rows;
}

function exactScope(row: DecodedRow, action: B3ActionIdentityV12): void {
  if (row.org_id !== action.orgId || row.agent_id !== action.agentId || row.session_id !== action.sessionId) {
    fail("STORED_CORRUPTION", "retained graph crosses its exact Session");
  }
}

function positiveExactInteger(value: unknown, name: string): number {
  if (typeof value !== "bigint" || value <= 0n || value > BigInt(Number.MAX_SAFE_INTEGER)) {
    fail("STORED_CORRUPTION", `${name} is not a positive exact integer`);
  }
  return Number(value);
}

function exactStoredBytes(value: unknown, expected: Uint8Array, name: string, code: "ACTION_CONFLICT" | "STORED_CORRUPTION"): void {
  if (!Buffer.isBuffer(value) || !value.equals(Buffer.from(expected))) fail(code, `${name} bytes differ`);
}

function authorityTime(value: unknown): void {
  if (typeof value !== "bigint" || value < 0n) fail("STORED_CORRUPTION", "retained authority time is invalid");
}

function exactAction(row: DecodedRow, action: B3ActionIdentityV12): void {
  const nullableText = new Set(["producer_service_identity", "source_application_id", "source_installation_id",
    "source_conversation_id", "source_event_id", "navigation_request_id"]);
  for (const column of ACTION_COLUMNS) {
    if (["contributing_actor_ids_bytes", "action_input_digest", "round_seq", "created_at_ms"].includes(column)) continue;
    const value = row[column];
    if (value === null && nullableText.has(column)) continue;
    if (typeof value !== "string" || !value || value.includes("\0") || Buffer.byteLength(value, "utf8") > 1024) {
      fail("STORED_CORRUPTION", `retained Action ${column} has an invalid native text value`);
    }
  }
  if (typeof row.action_id !== "string" || !/^tac_[A-Za-z0-9_-]{22}$/.test(row.action_id) ||
      typeof row.round_seq !== "bigint" || row.round_seq < 0n || row.round_seq > BigInt(Number.MAX_SAFE_INTEGER) ||
      !Buffer.isBuffer(row.contributing_actor_ids_bytes) || row.contributing_actor_ids_bytes.length < 2 ||
      row.contributing_actor_ids_bytes.length > 7425) fail("STORED_CORRUPTION", "retained Action native shape is invalid");
  const interaction = row.action_kind === "TURN_INGRESS_USER" || row.action_kind === "TURN_STEERING_USER";
  const navigation = row.action_kind === "ADMIN_TREE_NAVIGATION";
  const runtime = row.action_kind === "TURN_RUNTIME_OUTPUT";
  const sourcePresent = [row.source_application_id, row.source_installation_id, row.source_conversation_id, row.source_event_id];
  if ((!interaction && !navigation && !runtime) ||
      row.author_kind !== (runtime ? "AGENT" : "ACTOR") ||
      (runtime ? row.producer_service_identity === null : row.producer_service_identity !== null) ||
      (interaction ? sourcePresent.some((value) => value === null) : sourcePresent.some((value) => value !== null)) ||
      (navigation ? row.navigation_request_id === null || row.round_seq !== 0n :
        row.navigation_request_id !== null || row.round_seq <= 0n) ||
      (runtime ? row.action_input_digest !== null : !Buffer.isBuffer(row.action_input_digest) || row.action_input_digest.length !== 32)) {
    fail("STORED_CORRUPTION", "retained Action kind/source/author arm is invalid");
  }
  try {
    const contributors = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(row.contributing_actor_ids_bytes)) as unknown;
    if (!Array.isArray(contributors) || contributors.length > 256 ||
        contributors.some((actor, index) => typeof actor !== "string" || !actor || actor.includes("\0") ||
          (index > 0 && Buffer.compare(Buffer.from(contributors[index - 1]), Buffer.from(actor)) >= 0)) ||
        !Buffer.from(JSON.stringify(contributors)).equals(row.contributing_actor_ids_bytes) ||
        (!runtime && (contributors.length !== 1 || contributors[0] !== row.origin_actor_id))) {
      fail("STORED_CORRUPTION", "retained Action contributor bytes are not exact");
    }
  } catch (cause) {
    if (cause instanceof B3ActionTranscriptErrorV12) throw cause;
    throw new B3ActionTranscriptErrorV12("STORED_CORRUPTION", "retained Action contributors cannot be decoded", { cause });
  }
  const fields = [
    ["org_id", action.orgId], ["agent_id", action.agentId], ["session_id", action.sessionId],
    ["action_id", action.actionId], ["action_kind", action.actionKind], ["author_kind", action.authorKind],
    ["origin_actor_id", action.originActorId], ["origin_actor_assertion_id", action.originActorAssertionId],
    ["origin_trace_id", action.originTraceId], ["producer_service_identity", action.producerServiceIdentity],
    ["round_seq", BigInt(action.roundSeq)], ["source_application_id", action.sourceApplicationId],
    ["source_installation_id", action.sourceInstallationId], ["source_conversation_id", action.sourceConversationId],
    ["source_event_id", action.sourceEventId], ["navigation_request_id", action.navigationRequestId],
  ] as const;
  for (const [column, expected] of fields) {
    if (row[column] !== expected) fail("ACTION_CONFLICT", `retained Action ${column} differs`);
  }
  exactStoredBytes(row.contributing_actor_ids_bytes, action.contributingActorIdsBytes, "Action contributors", "ACTION_CONFLICT");
  if (action.actionInputDigest === null) {
    if (row.action_input_digest !== null) fail("ACTION_CONFLICT", "retained Action input digest differs");
  } else exactStoredBytes(row.action_input_digest, action.actionInputDigest, "Action input digest", "ACTION_CONFLICT");
  authorityTime(row.created_at_ms);
}

function exactRetainedSource(
  graph: Record<string, unknown>, action: B3ActionIdentityV12, ownerMutationId: string,
  plan: CanonicalEntryPlanV12,
): void {
  const events = decodeRawRows(graph.interactionEvents, INTERACTION_COLUMNS);
  const requests = decodeRawRows(graph.navigationRequests, NAVIGATION_COLUMNS);
  const producers = decodeRawRows(graph.runtimeProducers, PRODUCER_COLUMNS);
  if (action.actionKind === "TURN_RUNTIME_OUTPUT") {
    if (events.length !== 0 || requests.length !== 0 || producers.length !== 1) {
      fail("STORED_CORRUPTION", "Runtime Action source arm is not exact-one");
    }
    const source = producers[0]!;
    exactScope(source, action);
    if (source.action_id !== action.actionId || source.owner_mutation_id !== ownerMutationId ||
        source.producer_service_identity !== action.producerServiceIdentity ||
        typeof source.producer_evidence_id !== "string" || !source.producer_evidence_id ||
        !Buffer.isBuffer(source.consumption_nonce) || source.consumption_nonce.length !== 32) {
      fail("STORED_CORRUPTION", "Runtime producer identity or owner differs");
    }
    const message = plan.copyItems()[0]!.canonicalBodyBytes;
    exactStoredBytes(source.canonical_message_bytes, message, "Runtime source message", "STORED_CORRUPTION");
    exactStoredBytes(source.canonical_message_digest, createHash("sha256").update(message).digest(),
      "Runtime source message digest", "STORED_CORRUPTION");
    authorityTime(source.consumed_at_ms);
    return;
  }
  const navigation = action.actionKind === "ADMIN_TREE_NAVIGATION";
  if (producers.length !== 0 || events.length !== (navigation ? 0 : 1) || requests.length !== (navigation ? 1 : 0)) {
    fail("STORED_CORRUPTION", "retained Action source arm is not exact-one");
  }
  const source = (navigation ? requests : events)[0]!;
  exactScope(source, action);
  if (source.origin_actor_id !== action.originActorId || source.origin_actor_assertion_id !== action.originActorAssertionId ||
      source.origin_trace_id !== action.originTraceId || !Buffer.isBuffer(source.canonical_request_bytes) ||
      source.canonical_request_bytes.length < 1 || source.canonical_request_bytes.length > 16760832 ||
      action.actionInputDigest === null) fail("STORED_CORRUPTION", "retained Action source attribution or bytes differ");
  exactStoredBytes(source.canonical_request_digest, action.actionInputDigest, "source digest", "STORED_CORRUPTION");
  authorityTime(source.accepted_at_ms);
  if (navigation) {
    if (source.navigation_request_id !== action.navigationRequestId || source.first_binding_ordinal !== 1n ||
        typeof source.base_transcript_version !== "bigint" || source.base_transcript_version < 0n ||
        !Buffer.isBuffer(source.canonical_options_bytes) || source.canonical_options_bytes.length < 2 ||
        source.canonical_options_bytes.length > 65536 ||
        [source.requested_target_entry_id, source.base_physical_head_entry_id, source.base_semantic_leaf_entry_id]
          .some((value) => value !== null && (typeof value !== "string" || !value || value.includes("\0"))) ||
        (source.caller_summary_text !== null && (typeof source.caller_summary_text !== "string" || !source.caller_summary_text ||
          source.caller_summary_text.includes("\0") || Buffer.byteLength(source.caller_summary_text, "utf8") > 65536))) {
      fail("STORED_CORRUPTION", "navigation Request shape differs");
    }
    const items = plan.copyItems();
    if (items.length !== (source.caller_summary_text === null ? 1 : 2) ||
        (items.length === 2 && JSON.parse(Buffer.from(items[1]!.canonicalBodyBytes).toString("utf8")).summary !== source.caller_summary_text)) {
      fail("STORED_CORRUPTION", "navigation plan does not retain its exact caller summary");
    }
  } else if (source.source_application_id !== action.sourceApplicationId || source.source_installation_id !== action.sourceInstallationId ||
      source.source_conversation_id !== action.sourceConversationId || source.source_event_id !== action.sourceEventId ||
      source.accepted_owner_mutation_id !== ownerMutationId || source.delivery_state !== "CONSUMED" ||
      source.event_kind !== (action.actionKind === "TURN_INGRESS_USER" ? "INGRESS" : "STEERING") ||
      (action.actionKind === "TURN_INGRESS_USER" ? source.queue_ordinal !== null :
        typeof source.queue_ordinal !== "bigint" || source.queue_ordinal <= 0n)) {
    fail("STORED_CORRUPTION", "interaction source identity, ownership or consumed state differs");
  }
}

function resolveRetainedAttempt(
  state: RoleState, input: B3WriteActionAttemptInputV12, nextSequence: number,
): B3ActionAttemptResultV12 | undefined {
  const graph = exactRawRecord(state.statements.readRetainedActionGraph(input.action), [
    "actions", "firstPlans", "attempts", "interactionEvents", "navigationRequests", "runtimeProducers",
  ]);
  const actions = decodeRawRows(graph.actions, ACTION_COLUMNS);
  const headers = decodeRawRows(graph.firstPlans, FIRST_PLAN_COLUMNS);
  const attempts = decodeRawRows(graph.attempts, ATTEMPT_COLUMNS);
  if (actions.length === 0) {
    if (headers.length || attempts.length) fail("STORED_CORRUPTION", "retained attempt graph has no Action");
    return undefined;
  }
  if (actions.length !== 1) fail("STORED_CORRUPTION", "retained Action identity is duplicated");
  exactAction(actions[0]!, input.action);
  if (headers.length !== 1 || attempts.length === 0) {
    fail("STORED_CORRUPTION", "retained Action graph is partial or duplicated");
  }
  const header = headers[0]!;
  exactScope(header, input.action);
  if (header.action_id !== input.action.actionId || typeof header.first_owner_mutation_id !== "string" ||
      !header.first_owner_mutation_id || !Buffer.isBuffer(header.entry_plan_digest) || header.entry_plan_digest.length !== 32) {
    fail("STORED_CORRUPTION", "first-plan anchor or digest is malformed");
  }
  authorityTime(header.sealed_at_ms);
  const count = positiveExactInteger(header.expected_entry_count, "first-plan count");
  if (input.action.actionKind !== "ADMIN_TREE_NAVIGATION" && attempts.length !== 1) {
    fail("STORED_CORRUPTION", "only navigation may retain multiple owner attempts");
  }
  const owners = new Set<string>();
  const allPhysicalIds = new Set<string>();
  const complete = new Map<string, ReturnType<typeof reconstructEntryRows>>();
  let current: DecodedRow | undefined;
  for (const attempt of attempts) {
    exactScope(attempt, input.action);
    if (attempt.action_id !== input.action.actionId || typeof attempt.owner_mutation_id !== "string" ||
        !attempt.owner_mutation_id || owners.has(attempt.owner_mutation_id) || attempt.expected_entry_count !== header.expected_entry_count) {
      fail("STORED_CORRUPTION", "retained attempt key or count differs");
    }
    owners.add(attempt.owner_mutation_id);
    exactStoredBytes(attempt.entry_plan_digest, header.entry_plan_digest, "attempt/header digest", "STORED_CORRUPTION");
    authorityTime(attempt.sealed_at_ms);
    const first = positiveExactInteger(attempt.first_mutation_sequence, "attempt first sequence");
    const next = positiveExactInteger(attempt.next_mutation_sequence, "attempt next sequence");
    if (next - first !== count) fail("STORED_CORRUPTION", "retained attempt interval differs");
    const retained = reconstructEntryRows(state.statements, input.action, attempt.owner_mutation_id, first, count);
    for (const id of retained.physicalEntryIds) {
      if (allPhysicalIds.has(id)) fail("STORED_CORRUPTION", "physical entry identity repeats across retained attempts");
      allPhysicalIds.add(id);
    }
    exactStoredBytes(header.entry_plan_digest, entryPlanDigestBytesV12(retained.plan), "raw plan/header digest", "STORED_CORRUPTION");
    complete.set(attempt.owner_mutation_id, retained);
    if (attempt.owner_mutation_id === input.ownerMutationId) current = attempt;
  }
  const firstPlan = complete.get(header.first_owner_mutation_id);
  if (!firstPlan) fail("STORED_CORRUPTION", "first-plan anchor does not identify a complete attempt");
  const firstBytes = Buffer.from(firstPlan.plan.copyPreimage());
  for (const retained of complete.values()) {
    if (!firstBytes.equals(Buffer.from(retained.plan.copyPreimage()))) {
      fail("STORED_CORRUPTION", "retained attempts do not preserve every first-plan byte");
    }
  }
  if (!firstBytes.equals(Buffer.from(input.plan.copyPreimage()))) fail("ACTION_CONFLICT", "requested plan differs from the immutable first plan");
  if (!current) fail("WRONG_OWNER", "retained Action has no exact attempt under this owner");
  const retained = complete.get(input.ownerMutationId)!;
  if (retained.visibility !== "PENDING") fail("WRONG_OWNER", "this staging role cannot resume a terminal attempt");
  for (const [owner, history] of complete) {
    if (owner !== input.ownerMutationId && history.visibility !== "ABORTED") {
      fail("STORED_CORRUPTION", "a PENDING attempt has a non-aborted predecessor");
    }
  }
  if (nextSequence < positiveExactInteger(current.next_mutation_sequence, "retained next sequence")) {
    fail("STORED_CORRUPTION", "mutation root is behind its retained sealed range");
  }
  if (input.physicalEntryIds.length !== retained.physicalEntryIds.length ||
      retained.physicalEntryIds.some((id, index) => id !== input.physicalEntryIds[index])) {
    fail("ENTRY_CONFLICT", "same-owner replay cannot change physical entry ids");
  }
  exactRetainedSource(graph, input.action, input.ownerMutationId, firstPlan.plan);
  return Object.freeze({
    kind: "REPLAYED", actionId: input.action.actionId, ownerMutationId: input.ownerMutationId,
    firstMutationSequence: positiveExactInteger(current.first_mutation_sequence, "retained first sequence"),
    nextMutationSequence: positiveExactInteger(current.next_mutation_sequence, "retained next sequence"),
    entryPlanDigest: firstPlan.plan.digestHex, physicalEntryIds: retained.physicalEntryIds,
  });
}

function assertContributors(
  state: RoleState, output: B3ActionIdentityV12, ownerMutationId: string, beforeSequence: number,
  mismatchCode: "ACTION_CONFLICT" | "STORED_CORRUPTION",
): void {
  const actors = new Set<string>();
  if (output.authorKind === "ACTOR") actors.add(output.originActorId);
  else {
    const candidates = decodeRawRows(
      state.statements.readContributorActions(ownerMutationId, output.roundSeq, beforeSequence), ACTION_COLUMNS);
    const seenActions = new Set<string>();
    for (const row of candidates) {
      exactScope(row, output);
      if (row.author_kind !== "ACTOR" || typeof row.action_id !== "string" || seenActions.has(row.action_id) ||
          typeof row.round_seq !== "bigint" || row.round_seq <= 0n || row.round_seq > BigInt(output.roundSeq)) {
        fail("STORED_CORRUPTION", "contributor scan contains an ineligible or duplicate Action");
      }
      seenActions.add(row.action_id);
      const action = {
        orgId: row.org_id, agentId: row.agent_id, sessionId: row.session_id, actionId: row.action_id,
        actionKind: row.action_kind, authorKind: row.author_kind, originActorId: row.origin_actor_id,
        originActorAssertionId: row.origin_actor_assertion_id, originTraceId: row.origin_trace_id,
        producerServiceIdentity: row.producer_service_identity, contributingActorIdsBytes: row.contributing_actor_ids_bytes,
        roundSeq: Number(row.round_seq), sourceApplicationId: row.source_application_id,
        sourceInstallationId: row.source_installation_id, sourceConversationId: row.source_conversation_id,
        sourceEventId: row.source_event_id, navigationRequestId: row.navigation_request_id, actionInputDigest: row.action_input_digest,
      } as B3ActionIdentityV12;
      exactAction(row, action);
      const graph = exactRawRecord(state.statements.readRetainedActionGraph(action), [
        "actions", "firstPlans", "attempts", "interactionEvents", "navigationRequests", "runtimeProducers",
      ]);
      const attempts = decodeRawRows(graph.attempts, ATTEMPT_COLUMNS)
        .filter((attempt) => attempt.owner_mutation_id === ownerMutationId);
      if (attempts.length !== 1) fail("STORED_CORRUPTION", "contributor lacks its exact owner attempt");
      const attempt = attempts[0]!;
      const first = positiveExactInteger(attempt.first_mutation_sequence, "contributor first sequence");
      const next = positiveExactInteger(attempt.next_mutation_sequence, "contributor next sequence");
      if (next > beforeSequence) fail("STORED_CORRUPTION", "contributor did not precede the output");
      const stored = reconstructEntryRows(state.statements, action, ownerMutationId, first,
        positiveExactInteger(attempt.expected_entry_count, "contributor count"), "PENDING");
      if (!resolveRetainedAttempt(state, { action, ownerMutationId, plan: stored.plan,
        physicalEntryIds: stored.physicalEntryIds }, beforeSequence)) {
        fail("STORED_CORRUPTION", "contributor graph disappeared before validation");
      }
      actors.add(action.originActorId);
      if (actors.size > 256) fail("INVALID_INPUT", "contributor union exceeds 256 actors");
    }
  }
  const expected = Buffer.from(JSON.stringify([...actors].sort((left, right) =>
    Buffer.compare(Buffer.from(left, "utf8"), Buffer.from(right, "utf8")))));
  if (expected.length > 7425 || !expected.equals(rawBytes(output.contributingActorIdsBytes))) {
    fail(mismatchCode, "Action contributors differ from the complete preceding ACTOR graph");
  }
}

function bodyContainsPhysicalId(body: Uint8Array, ids: ReadonlySet<string>): boolean {
  const visit = (value: unknown): boolean => {
    if (typeof value === "string") return [...ids].some((id) => value.includes(id));
    if (Array.isArray(value)) return value.some(visit);
    if (typeof value === "object" && value !== null) return Object.values(value).some(visit);
    return false;
  };
  try {
    return visit(JSON.parse(Buffer.from(body).toString("utf8")));
  } catch (cause) {
    throw new B3ActionTranscriptErrorV12(
      "INVALID_INPUT",
      "canonical body is no longer valid JSON",
      { cause },
    );
  }
}

function validateActionShape(action: B3ActionIdentityV12, items: readonly EntryPlanItemInputV12[]): void {
  const types = items.map((item) => `${item.entryType}:${item.messageRole ?? ""}`);
  const exact = (...expected: string[]): boolean =>
    types.length === expected.length && types.every((value, index) => value === expected[index]);
  const accepted =
    ((action.actionKind === "TURN_INGRESS_USER" || action.actionKind === "TURN_STEERING_USER") && exact("message:user")) ||
    (action.actionKind === "TURN_RUNTIME_OUTPUT" &&
      (exact("message:assistant") || exact("message:toolResult"))) ||
    (action.actionKind === "ADMIN_TREE_NAVIGATION" &&
      (exact("leaf:") || exact("leaf:", "branch_summary:")));
  if (!accepted) fail("INVALID_INPUT", "entry plan is outside the closed v1 Action matrix");
}

function validateDerivedBodyFields(
  items: readonly EntryPlanItemInputV12[],
  physicalIds: readonly string[],
): void {
  for (const item of items) {
    if (item.entryType === "message" && item.messageRole === "branchSummary") {
      const body = JSON.parse(Buffer.from(item.canonicalBodyBytes).toString("utf8")) as { readonly fromId?: unknown };
      if (body.fromId !== (materialize(item.parent, physicalIds) ?? "root")) {
        fail("INVALID_INPUT", "branchSummary.fromId does not match its semantic parent");
      }
    }
  }
}

function writeEntry(
  statements: B3ActionTranscriptFixedStatementsV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  item: EntryPlanItemInputV12,
  physicalIds: readonly string[],
): void {
  const entryId = physicalIds[item.ordinal - 1] as string;
  const parent = materialize(item.parent, physicalIds);
  const leafTarget = materialize(item.leafTarget, physicalIds);
  const labelTarget = materialize(item.labelTarget, physicalIds);
  const compactionFirstKept = materialize(item.compactionFirstKept, physicalIds);
  statements.insertEntry(Object.freeze({
    action,
    ownerMutationId,
    entryId,
    actionEntryOrdinal: item.ordinal,
    mutationSequence: firstSequence + item.ordinal - 1,
    parentEntryId: parent,
    entryType: item.entryType,
    entryTimestamp: item.entryTimestamp,
    messageRole: item.messageRole,
    customType: item.customType,
    leafTargetEntryId: leafTarget,
    labelTargetEntryId: labelTarget,
    compactionFirstKeptEntryId: compactionFirstKept,
    canonicalBodyBytes: Uint8Array.from(item.canonicalBodyBytes),
    entryContentDigest: digestEntry(entryId, item, physicalIds),
  }));
}

/** B3-private helper: callers cannot mint a permit or reach the SQL facade. */
interface B3EntryWriterPermitV12 { readonly owner: B3ActionTranscriptRoleV12 }
const entryPermits = new WeakMap<B3EntryWriterPermitV12, RoleState>();
export function writeTranscriptEntryV12(
  permit: B3EntryWriterPermitV12,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: number,
  item: EntryPlanItemInputV12,
  physicalIds: readonly string[],
): void {
  const state = entryPermits.get(permit);
  if (!state || state.closed) fail("INVALID_ROLE", "B3 entry-writer permit is invalid");
  writeEntry(state.statements, action, ownerMutationId, firstSequence, item, physicalIds);
}

export function writeActionAttemptV12(
  role: B3ActionTranscriptRoleV12,
  input: B3WriteActionAttemptInputV12,
): B3ActionAttemptResultV12 {
  const state = requireRole(role);
  const action = input.action;
  if (action.orgId !== state.orgId || action.agentId !== state.agentId || action.sessionId !== state.sessionId) {
    fail("FOREIGN_SESSION", "B3 input is outside the role's exact Session");
  }
  requireText(input.ownerMutationId, "ownerMutationId");
  if (!Number.isSafeInteger(action.roundSeq) || action.roundSeq < 0) {
    fail("INVALID_INPUT", "Action round sequence must be an exact nonnegative integer");
  }
  const firstMutationSequence = state.statements.readNextMutationSequence(input.ownerMutationId);
  if (firstMutationSequence === null) fail("WRONG_OWNER", "B3 staging requires the current live owner");
  if (!Number.isSafeInteger(firstMutationSequence) || firstMutationSequence <= 0) {
    fail("STORED_CORRUPTION", "fixed mutation-sequence projection is not positive");
  }
  if (!isCanonicalEntryPlanV12(input.plan)) fail("INVALID_INPUT", "plan was not minted by the B3 codec");
  const items = input.plan.copyItems();
  if (!Array.isArray(input.physicalEntryIds) || input.physicalEntryIds.length !== items.length) {
    fail("INVALID_INPUT", "physical entry id count differs from the sealed plan");
  }
  const physicalIds = input.physicalEntryIds.map((id, index) => requireText(id, `physicalEntryIds[${index}]`));
  if (new Set(physicalIds).size !== physicalIds.length) fail("INVALID_INPUT", "physical entry ids are not unique");
  const ids = new Set(physicalIds);
  if (items.some((item) => bodyContainsPhysicalId(item.canonicalBodyBytes, ids))) {
    fail("INVALID_INPUT", "canonical body contains a same-plan physical entry id");
  }
  validateActionShape(action, items);
  validateDerivedBodyFields(items, physicalIds);
  if (!state.statements.validateExternalReferences(action, input.ownerMutationId, items)) {
    fail("WRONG_OWNER", "B3 Action plan references are not visible under the exact owner");
  }
  if (action.actionKind === "ADMIN_TREE_NAVIGATION") {
    const requestId = action.navigationRequestId ?? fail("INVALID_INPUT", "navigation Action lacks its Request");
    const bases = state.statements.readNavigationBases(requestId);
    if (!sameBase(bases.request, bases.current)) {
      fail("STALE_BASE", "navigation base is stale; no sequence or publication was allocated");
    }
  }
  const retained = resolveRetainedAttempt(state, input, firstMutationSequence);
  if (retained) {
    assertContributors(state, action, input.ownerMutationId, retained.firstMutationSequence, "STORED_CORRUPTION");
    return retained;
  }
  assertContributors(state, action, input.ownerMutationId, firstMutationSequence, "ACTION_CONFLICT");
  const digest = entryPlanDigestBytesV12(input.plan);
  const digestHex = Buffer.from(digest).toString("hex");
  const nextSequence = firstMutationSequence + items.length;
  if (!Number.isSafeInteger(nextSequence)) fail("STORED_CORRUPTION", "mutation sequence interval exceeds exact arithmetic");

  state.statements.insertActionAndConsumeSource(action);

  const permit = Object.freeze({ owner: role });
  entryPermits.set(permit, state);
  try {
    for (const item of items) {
      writeTranscriptEntryV12(permit, action, input.ownerMutationId,
        firstMutationSequence, item, physicalIds);
    }
  } finally {
    entryPermits.delete(permit);
  }

  verifyStagedEntryRows(state.statements, action, input.ownerMutationId,
    firstMutationSequence, input.plan, physicalIds);

  // H1: all entries, then per-attempt seal, then the first-plan header.
  state.statements.insertAttemptSeal(Object.freeze({
    action,
    ownerMutationId: input.ownerMutationId,
    expectedEntryCount: items.length,
    entryPlanDigest: digest,
    firstMutationSequence,
    nextMutationSequence: nextSequence,
  }));
  state.statements.insertFirstPlan(Object.freeze({
    action,
    firstOwnerMutationId: input.ownerMutationId,
    expectedEntryCount: items.length,
    entryPlanDigest: digest,
  }));
  state.statements.advanceMutationSequence(
    input.ownerMutationId,
    firstMutationSequence,
    nextSequence,
  );


  const observedNext = state.statements.readNextMutationSequence(input.ownerMutationId);
  if (observedNext === null) fail("WRONG_OWNER", "B3 owner ceased to be live before staging closed");
  if (observedNext !== nextSequence) fail("STORED_CORRUPTION", "sealed attempt did not advance its exact mutation root");
  const closed = resolveRetainedAttempt(state, input, observedNext);
  if (!closed) fail("STORED_CORRUPTION", "fresh Action graph did not close after both seals");

  return Object.freeze({
    kind: "WRITTEN" as const,
    actionId: action.actionId,
    ownerMutationId: input.ownerMutationId,
    firstMutationSequence,
    nextMutationSequence: nextSequence,
    entryPlanDigest: digestHex,
    physicalEntryIds: Object.freeze([...physicalIds]),
  });
}

export function classifyActionTranscriptEffectV12(
  role: B3ActionTranscriptRoleV12,
): B3ActionTranscriptClassificationV12 {
  const row = requireRole(role).statements.readExactClassification();
  if (!row || Object.values(row).some((value) => !Number.isSafeInteger(value) || value < 0)) {
    fail("STORED_CORRUPTION", "B3 same-snapshot count projection is invalid");
  }
  const actionCount = row.actionCount;
  const attemptCount = row.attemptCount;
  const firstPlanCount = row.firstPlanCount;
  if (firstPlanCount !== actionCount) fail("STORED_CORRUPTION", "B3 Action/first-plan totality is broken");
  return Object.freeze({
    actionCount,
    attemptCount,
    entryCount: row.entryCount,
    effectCount: row.effectCount,
    auditCount: row.auditCount,
  });
}

export function createB3ActionTranscriptRoleV12(
  statements: B3ActionTranscriptFixedStatementsV12,
  scope: Readonly<{ readonly orgId: string; readonly agentId: string; readonly sessionId: string }>,
): B3ActionTranscriptRoleV12 {
  const state: RoleState = {
    statements,
    orgId: requireText(scope.orgId, "orgId"),
    agentId: requireText(scope.agentId, "agentId"),
    sessionId: requireText(scope.sessionId, "sessionId"),
    closed: false,
  };
  const facade = Object.create(null) as B3ActionTranscriptRoleV12;
  Object.defineProperties(facade, {
    createTemporalReferralV12: {
      enumerable: true,
      value: function capture(this: B3ActionTranscriptRoleV12, snapshot: FinalV12TemporalSnapshotGuard): FinalV12CapturedTemporalOwner {
        if (this !== facade || !(!state.closed)) throw new TypeError("invalid or closed temporal owner");

        const referral = Object.freeze(Object.create(null));
        const contributions = new WeakMap<object, unknown>();
        let validated = false, consumed = false, invalidated = false;
        let validatedFrame: unknown;
        const assertSnapshot = snapshot.assertOwnerSnapshotV12;
        const active = (frame: unknown): void => {
          if (invalidated || !(!state.closed)) throw new TypeError("invalidated or closed temporal owner");
          if (Reflect.apply(assertSnapshot, snapshot, [frame, facade]) !== undefined) {
            throw new TypeError("snapshot guard must complete synchronously");
          }
        };
        const acceptor = Object.create(null) as FinalV12TemporalOwnerReferralAcceptor;
        Object.defineProperties(acceptor, {
validateOwnerReferralV12: { enumerable:true, value:function(candidate:unknown, frame:unknown, ownerKind:"B1"|"B2"|"B3"):void {
            if (ownerKind !== "B3") throw new TypeError("wrong temporal owner slot");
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
            const observation = classifyActionTranscriptEffectV12(facade);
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
    writeActionAttemptV12: {
      enumerable: true,
      value: function write(this: B3ActionTranscriptRoleV12, input: B3WriteActionAttemptInputV12) {
        if (this !== facade) fail("INVALID_ROLE", "invalid B3 Action writer receiver");
        return writeActionAttemptV12(facade, input);
      },
    },
    classifyActionTranscriptEffectV12: {
      enumerable: true,
      value: function classify(this: B3ActionTranscriptRoleV12) {
        if (this !== facade) fail("INVALID_ROLE", "invalid B3 classifier receiver");
        return classifyActionTranscriptEffectV12(facade);
      },
    },
    close: {
      enumerable: true,
      value: function close(this: B3ActionTranscriptRoleV12): void {
        if (this !== facade) fail("INVALID_ROLE", "invalid B3 role receiver");
        state.closed = true;
      },
    },
  });
  roleStates.set(facade, state);
  return Object.freeze(facade);
}
