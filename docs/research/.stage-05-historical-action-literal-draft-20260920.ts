// Research-only B3 historical raw-plan unit. Frozen operations helpers are
// mechanically retained here, not a new production owner or a second codec.
// The four enumerated adaptations remove the query callback and retain bigint
// sequence arithmetic; the new body is isolated from current-owner staging.
import { createHash } from 'node:crypto';
import { types } from 'node:util';
import { canonicalEntryPlanV12, entryPlanDigestBytesV12,
  type CanonicalEntryPlanV12, type EntryPlanItemInputV12, type EntryPlanReferenceV12
} from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
export {};

class B3ActionTranscriptErrorV12 extends Error {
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

interface B3ActionIdentityV12 {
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

const ENTRY_DOMAIN = Buffer.from("agent-platform/transcript-entry/v1\0", "ascii");

const ENTRY_COLUMNS = [
  "storage_row_id", "org_id", "agent_id", "session_id", "entry_id", "owner_mutation_id", "action_id",
  "action_entry_ordinal", "mutation_sequence", "publication_version", "visibility", "created_at_ms",
  "committed_at_ms", "parent_entry_id", "entry_type", "entry_timestamp", "message_role", "custom_type",
  "leaf_target_entry_id", "label_target_entry_id", "compaction_first_kept_entry_id",
  "canonical_body_bytes", "entry_content_digest",
] as const;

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

type DecodedRow = Record<string, null | bigint | string | Buffer>;

const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);

const rawBufferGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;

const rawOffsetGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;

const rawLengthGetter = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;

const rawResizableGetter = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;

function fail(code: B3ActionTranscriptErrorV12["code"], message: string): never {
  throw new B3ActionTranscriptErrorV12(code, message);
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

function reconstructEntryRows(
  rows: unknown,
  action: B3ActionIdentityV12,
  ownerMutationId: string,
  firstSequence: bigint,
  expectedCount: number,
  expectedVisibility?: "PENDING" | "ABORTED" | "COMMITTED",
): Readonly<{ plan: CanonicalEntryPlanV12; physicalEntryIds: readonly string[]; visibility: string }> {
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
        row.mutation_sequence !== firstSequence + BigInt(index) || row.visibility !== visibility || !publicationExact ||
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

// Complete raw plan/seal membership for one selected Action. This is NOT the
// source/producer/contributor/visible-reference/mutation-authority validator.
// All four streams come from fixed B3-owned selection in the same snapshot.
function validateHistoricalActionPlansV12(
  action: B3ActionIdentityV12,
  actionRows: unknown,
  firstPlanRows: unknown,
  attemptRows: unknown,
  entryRows: unknown,
): void {
  const actions = decodeRawRows(actionRows, ACTION_COLUMNS);
  const headers = decodeRawRows(firstPlanRows, FIRST_PLAN_COLUMNS);
  const attempts = decodeRawRows(attemptRows, ATTEMPT_COLUMNS);
  const entries = decodeRawRows(entryRows, ENTRY_COLUMNS);
  if (actions.length !== 1 || headers.length !== 1 || attempts.length === 0) {
    fail('STORED_CORRUPTION', 'historical Action has incomplete or duplicate seals');
  }
  exactAction(actions[0]!, action);
  const header = headers[0]!;
  exactScope(header, action);
  if (header.action_id !== action.actionId || typeof header.first_owner_mutation_id !== 'string' ||
      !header.first_owner_mutation_id || !Buffer.isBuffer(header.entry_plan_digest) || header.entry_plan_digest.length !== 32) {
    fail('STORED_CORRUPTION', 'historical first-plan identity or digest is invalid');
  }
  authorityTime(header.sealed_at_ms);
  const count = positiveExactInteger(header.expected_entry_count, 'historical plan count');
  if (action.actionKind !== 'ADMIN_TREE_NAVIGATION' && attempts.length !== 1) {
    fail('STORED_CORRUPTION', 'only navigation may have multiple historical owners');
  }
  const rawByOwner = new Map<string, unknown[]>();
  const storageIds = new Set<bigint>();
  const physicalIds = new Set<string>();
  for (const [index, entry] of entries.entries()) {
    exactScope(entry, action);
    if (entry.action_id !== action.actionId || typeof entry.owner_mutation_id !== 'string' ||
        typeof entry.entry_id !== 'string' || physicalIds.has(entry.entry_id) ||
        typeof entry.storage_row_id !== 'bigint' || entry.storage_row_id <= 0n || storageIds.has(entry.storage_row_id)) {
      fail('STORED_CORRUPTION', 'historical entry identity is foreign or duplicated');
    }
    physicalIds.add(entry.entry_id); storageIds.add(entry.storage_row_id);
    let group = rawByOwner.get(entry.owner_mutation_id);
    if (group === undefined) { group = []; rawByOwner.set(entry.owner_mutation_id, group); }
    // decodeRawRows already proved the input is a dense frozen data array.
    group.push(Object.getOwnPropertyDescriptor(entryRows, String(index))!.value);
  }
  const complete = new Map<string, ReturnType<typeof reconstructEntryRows>>();
  let liveOrPublished = 0;
  for (const attempt of attempts) {
    exactScope(attempt, action);
    if (attempt.action_id !== action.actionId || typeof attempt.owner_mutation_id !== 'string' ||
        !attempt.owner_mutation_id || complete.has(attempt.owner_mutation_id) ||
        attempt.expected_entry_count !== header.expected_entry_count) {
      fail('STORED_CORRUPTION', 'historical attempt identity or count differs');
    }
    exactStoredBytes(attempt.entry_plan_digest, header.entry_plan_digest, 'historical seal digest', 'STORED_CORRUPTION');
    authorityTime(attempt.sealed_at_ms);
    const first = attempt.first_mutation_sequence, next = attempt.next_mutation_sequence;
    if (typeof first !== 'bigint' || typeof next !== 'bigint' || first <= 0n || next - first !== BigInt(count)) {
      fail('STORED_CORRUPTION', 'historical attempt interval differs');
    }
    const rows = rawByOwner.get(attempt.owner_mutation_id);
    if (rows === undefined) fail('STORED_CORRUPTION', 'historical attempt has no complete entries');
    const retained = reconstructEntryRows(Object.freeze(rows), action, attempt.owner_mutation_id, first, count);
    exactStoredBytes(header.entry_plan_digest, entryPlanDigestBytesV12(retained.plan), 'historical raw plan digest', 'STORED_CORRUPTION');
    validateActionShape(action, retained.plan.copyItems());
    validateDerivedBodyFields(retained.plan.copyItems(), retained.physicalEntryIds);
    if (retained.visibility !== 'ABORTED') liveOrPublished++;
    if (liveOrPublished > 1) fail('STORED_CORRUPTION', 'historical Action has competing live or published attempts');
    complete.set(attempt.owner_mutation_id, retained);
  }
  if (rawByOwner.size !== complete.size) fail('STORED_CORRUPTION', 'historical entries have an unsealed owner');
  const first = complete.get(header.first_owner_mutation_id);
  if (first === undefined) fail('STORED_CORRUPTION', 'historical first owner has no complete attempt');
  const firstBytes = Buffer.from(first.plan.copyPreimage());
  for (const retained of complete.values()) {
    if (!firstBytes.equals(Buffer.from(retained.plan.copyPreimage()))) {
      fail('STORED_CORRUPTION', 'historical attempts differ in invariant plan bytes');
    }
  }
  // No current PENDING owner requirement; COMMITTED and all-ABORTED histories
  // are valid local states. Exact mutation outcomes/retry eligibility, proof
  // membership/head, external semantic references and native totality remain
  // independently mandatory. No role or evidence is issued from this body.
}
