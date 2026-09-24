/** Canonical v1 Action-entry plan codec selected for final-v12 B3. */
import { createHash } from "node:crypto";
import { types } from "node:util";

const DOMAIN = Buffer.from("agent-platform/transcript-action-plan/v1\0", "ascii");
const MAX_BODY_BYTES = 16_760_832;
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype);
const nativeBuffer = Object.getOwnPropertyDescriptor(typedArrayPrototype, "buffer")!.get!;
const nativeOffset = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")!.get!;
const nativeLength = Object.getOwnPropertyDescriptor(typedArrayPrototype, "byteLength")!.get!;
const nativeResizable = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")!.get!;

export type EntryPlanReferenceV12 =
  | null
  | Readonly<{ readonly kind: "EXTERNAL"; readonly entryId: string }>
  | Readonly<{ readonly kind: "PLAN_LOCAL"; readonly ordinal: number }>;

export interface EntryPlanItemInputV12 {
  readonly ordinal: number;
  readonly parent: EntryPlanReferenceV12;
  readonly entryType: string;
  readonly entryTimestamp: string;
  readonly messageRole: string | null;
  readonly customType: string | null;
  readonly leafTarget: EntryPlanReferenceV12;
  readonly labelTarget: EntryPlanReferenceV12;
  readonly compactionFirstKept: EntryPlanReferenceV12;
  readonly canonicalBodyBytes: Uint8Array;
}

declare const canonicalPlanBrand: unique symbol;
export interface CanonicalEntryPlanV12 {
  readonly [canonicalPlanBrand]: true;
  readonly itemCount: number;
  readonly digestHex: string;
  copyPreimage(): Uint8Array;
  copyItems(): readonly EntryPlanItemInputV12[];
}

interface StoredPlan {
  readonly preimage: Buffer;
  readonly items: readonly EntryPlanItemInputV12[];
  readonly digestHex: string;
}
const storedPlans = new WeakMap<CanonicalEntryPlanV12, StoredPlan>();

function fail(message: string): never {
  throw new TypeError(`invalid B3 entry plan: ${message}`);
}

function captureRecord(value: unknown, names: readonly string[], where: string): Record<string, unknown> {
  if (types.isProxy(value)) fail(`${where} must not be a proxy`);
  if (typeof value !== "object" || value === null) fail(`${where} must be an object`);
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) fail(`${where} must be a plain data object`);
  const keys = Reflect.ownKeys(value);
  if (keys.length !== names.length || keys.some((key) => typeof key !== "string" || !names.includes(key))) {
    fail(`${where} has unknown or missing fields`);
  }
  const output: Record<string, unknown> = Object.create(null);
  for (const name of names) {
    const descriptor = Object.getOwnPropertyDescriptor(value, name);
    if (!descriptor || !("value" in descriptor) || descriptor.enumerable !== true) {
      fail(`${where}.${name} must be an enumerable data property`);
    }
    output[name] = descriptor.value;
  }
  return output;
}

function u64(value: number): Buffer {
  if (!Number.isSafeInteger(value) || value < 0) fail("integer is not a safe unsigned value");
  const result = Buffer.alloc(8);
  result.writeBigUInt64BE(BigInt(value));
  return result;
}

function frame(value: Uint8Array | null): Buffer {
  if (value === null) return Buffer.from([0]);
  const bytes = Buffer.from(value);
  return Buffer.concat([Buffer.from([1]), u64(bytes.length), bytes]);
}

function requireText(value: unknown, where: string, maximum = 1024): string {
  if (typeof value !== "string" || value.length === 0 || value.includes("\0")) fail(`${where} is not text`);
  assertUnicodeScalarText(value, where);
  const bytes = textEncoder.encode(value);
  if (bytes.length > maximum) fail(`${where} exceeds its byte bound`);
  return value;
}

function copyFixedBytes(value: unknown, where: string, maximum = Number.MAX_SAFE_INTEGER): Uint8Array {
  if (types.isProxy(value) || !types.isUint8Array(value)) fail(`${where} must be a fixed Uint8Array`);
  const backing = nativeBuffer.call(value);
  if (!types.isArrayBuffer(backing) || nativeResizable.call(backing)) {
    fail(`${where} must have fixed, non-shared, non-resizable backing`);
  }
  const length = nativeLength.call(value) as number;
  if (length > maximum) fail(`${where} exceeds the selected bound`);
  return new Uint8Array(new Uint8Array(backing, nativeOffset.call(value), length));
}

function nullableText(value: unknown, where: string, maximum = 128): string | null {
  return value === null ? null : requireText(value, where, maximum);
}

function reference(
  value: unknown,
  currentOrdinal: number,
  where: string,
): EntryPlanReferenceV12 {
  if (value === null) return null;
  if (types.isProxy(value)) fail(`${where} must not be a proxy`);
  const captured = captureRecord(value, ["kind", value && typeof value === "object" &&
    Object.prototype.hasOwnProperty.call(value, "ordinal") ? "ordinal" : "entryId"], where);
  if (captured.kind === "EXTERNAL") {
    return Object.freeze({ kind: "EXTERNAL" as const, entryId: requireText(captured.entryId, `${where}.entryId`) });
  }
  if (captured.kind === "PLAN_LOCAL") {
    const ordinal = captured.ordinal;
    if (!Number.isSafeInteger(ordinal) || (ordinal as number) <= 0 || (ordinal as number) >= currentOrdinal) {
      fail(`${where} plan-local ordinal must name an earlier item`);
    }
    return Object.freeze({ kind: "PLAN_LOCAL" as const, ordinal: ordinal as number });
  }
  return fail(`${where}.kind is not closed`);
}

function encodeReference(value: EntryPlanReferenceV12): Buffer {
  if (value === null) return frame(null);
  if (value.kind === "EXTERNAL") {
    return frame(Buffer.concat([Buffer.from([0]), Buffer.from(value.entryId, "utf8")]));
  }
  return frame(Buffer.concat([Buffer.from([1]), u64(value.ordinal)]));
}

function cloneReference(value: EntryPlanReferenceV12): EntryPlanReferenceV12 {
  return value === null ? null : Object.freeze({ ...value });
}

function cloneItem(value: EntryPlanItemInputV12): EntryPlanItemInputV12 {
  return Object.freeze({
    ...value,
    parent: cloneReference(value.parent),
    leafTarget: cloneReference(value.leafTarget),
    labelTarget: cloneReference(value.labelTarget),
    compactionFirstKept: cloneReference(value.compactionFirstKept),
    canonicalBodyBytes: Uint8Array.from(value.canonicalBodyBytes),
  });
}

interface JsonBudget {
  values: number;
  members: number;
}

function assertUnicodeScalarText(value: string, where: string): void {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) fail(`${where} contains an unpaired surrogate`);
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      fail(`${where} contains an unpaired surrogate`);
    }
  }
}

function canonicalJson(value: unknown, depth = 0, budget: JsonBudget = { values: 0, members: 0 }): string {
  if (depth > 64) fail("canonical body exceeds depth 64");
  budget.values += 1;
  if (budget.values > 100_000) fail("canonical body exceeds 100000 values");
  if (value === null || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "string") {
    assertUnicodeScalarText(value, "canonical body string");
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) fail("canonical body contains a non-finite number");
    return JSON.stringify(Object.is(value, -0) ? 0 : value);
  }
  if (Array.isArray(value)) {
    budget.members += value.length;
    if (budget.members > 100_000) fail("canonical body exceeds 100000 members and elements");
    return `[${value.map((entry) => canonicalJson(entry, depth + 1, budget)).join(",")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const keys = Object.keys(value as Record<string, unknown>);
    budget.members += keys.length;
    if (budget.members > 100_000) fail("canonical body exceeds 100000 members and elements");
    for (const key of keys) {
      assertUnicodeScalarText(key, "canonical body key");
      if (textEncoder.encode(key).byteLength > 1024) fail("canonical body key exceeds 1024 UTF-8 bytes");
    }
    const entries = keys.sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson((value as Record<string, unknown>)[key], depth + 1, budget)}`);
    return `{${entries.join(",")}}`;
  }
  return fail("canonical body contains a non-JSON value");
}

function assertExactMembers(
  body: Record<string, unknown>,
  required: readonly string[],
  optional: readonly string[],
  where: string,
): void {
  const allowed = new Set([...required, ...optional]);
  const keys = Object.keys(body);
  if (required.some((key) => !Object.prototype.hasOwnProperty.call(body, key)) ||
      keys.some((key) => !allowed.has(key))) fail(`${where} has unknown or missing members`);
}

function requireBodyText(value: unknown, where: string): void {
  if (typeof value !== "string") fail(`${where} must be text`);
  assertUnicodeScalarText(value, where);
}

function requireBodyTimestamp(value: unknown, where: string): void {
  if (!Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > 8_640_000_000_000_000) {
    fail(`${where} must be a bounded non-negative safe integer`);
  }
}

function requireStringArray(value: unknown, where: string): void {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string") ||
      new Set(value).size !== value.length) fail(`${where} must be a dense duplicate-free text array`);
}

function assertBodyShape(
  body: Record<string, unknown>,
  entryType: string,
  messageRole: string | null,
): void {
  const shape = (required: readonly string[], optional: readonly string[] = []): void =>
    assertExactMembers(body, required, optional, `${entryType}:${messageRole ?? ""} body`);
  if (entryType === "message") {
    if (messageRole === "user") {
      shape(["content", "timestamp"]); requireBodyTimestamp(body.timestamp, "user.timestamp");
    } else if (messageRole === "assistant") {
      shape(["content", "api", "provider", "model", "usage", "stopReason", "timestamp"],
        ["responseModel", "responseId", "diagnostics", "errorMessage"]);
      for (const key of ["api", "provider", "model", "stopReason"] as const) requireBodyText(body[key], `assistant.${key}`);
      requireBodyTimestamp(body.timestamp, "assistant.timestamp");
    } else if (messageRole === "toolResult") {
      shape(["toolCallId", "toolName", "content", "isError", "timestamp"],
        ["details", "addedToolNames"]);
      requireBodyText(body.toolCallId, "toolResult.toolCallId");
      requireBodyText(body.toolName, "toolResult.toolName");
      if (typeof body.isError !== "boolean") fail("toolResult.isError must be boolean");
      if (body.addedToolNames !== undefined) requireStringArray(body.addedToolNames, "toolResult.addedToolNames");
      requireBodyTimestamp(body.timestamp, "toolResult.timestamp");
    } else if (messageRole === "bashExecution") {
      shape(["command", "output", "cancelled", "truncated", "timestamp"],
        ["exitCode", "fullOutputPath", "excludeFromContext"]);
      requireBodyText(body.command, "bashExecution.command");
      requireBodyText(body.output, "bashExecution.output");
      if (typeof body.cancelled !== "boolean" || typeof body.truncated !== "boolean") {
        fail("bashExecution flags must be boolean");
      }
      requireBodyTimestamp(body.timestamp, "bashExecution.timestamp");
    } else if (messageRole === "custom") {
      shape(["content", "display", "timestamp"], ["details"]);
      if (typeof body.display !== "boolean") fail("custom.display must be boolean");
      requireBodyTimestamp(body.timestamp, "custom.timestamp");
    } else if (messageRole === "branchSummary") {
      shape(["summary", "fromId", "timestamp"]);
      requireBodyText(body.summary, "branchSummary.summary");
      requireBodyText(body.fromId, "branchSummary.fromId");
      requireBodyTimestamp(body.timestamp, "branchSummary.timestamp");
    } else if (messageRole === "compactionSummary") {
      shape(["summary", "tokensBefore", "timestamp"]);
      requireBodyText(body.summary, "compactionSummary.summary");
      requireBodyTimestamp(body.tokensBefore, "compactionSummary.tokensBefore");
      requireBodyTimestamp(body.timestamp, "compactionSummary.timestamp");
    }
    return;
  }
  if (entryType === "thinking_level_change") {
    shape(["thinkingLevel"]); requireBodyText(body.thinkingLevel, "thinkingLevel");
  } else if (entryType === "model_change") {
    shape(["provider", "modelId"]); requireBodyText(body.provider, "provider"); requireBodyText(body.modelId, "modelId");
  } else if (entryType === "active_tools_change") {
    shape(["activeToolNames"]); requireStringArray(body.activeToolNames, "activeToolNames");
  } else if (entryType === "compaction") {
    shape(["summary", "tokensBefore"], ["details", "fromHook"]);
    requireBodyText(body.summary, "compaction.summary"); requireBodyTimestamp(body.tokensBefore, "compaction.tokensBefore");
  } else if (entryType === "branch_summary") {
    shape(["summary"], ["details", "fromHook"]); requireBodyText(body.summary, "branch_summary.summary");
  } else if (entryType === "custom") {
    shape([], ["data"]);
  } else if (entryType === "custom_message") {
    shape(["content", "display"], ["details"]);
    if (typeof body.display !== "boolean") fail("custom_message.display must be boolean");
  } else if (entryType === "label") {
    shape([], ["label"]); if (body.label !== undefined) requireBodyText(body.label, "label.label");
  } else if (entryType === "session_info") {
    shape([], ["name"]); if (body.name !== undefined) requireBodyText(body.name, "session_info.name");
  } else if (entryType === "leaf") {
    shape([]);
  }
}

function encodeItem(item: EntryPlanItemInputV12): Buffer {
  return Buffer.concat([
    frame(u64(item.ordinal)),
    encodeReference(item.parent),
    frame(Buffer.from(item.entryType, "utf8")),
    frame(Buffer.from(item.entryTimestamp, "utf8")),
    frame(item.messageRole === null ? null : Buffer.from(item.messageRole, "utf8")),
    frame(item.customType === null ? null : Buffer.from(item.customType, "utf8")),
    encodeReference(item.leafTarget),
    encodeReference(item.labelTarget),
    encodeReference(item.compactionFirstKept),
    frame(item.canonicalBodyBytes),
  ]);
}

function captureItem(value: unknown, expectedOrdinal: number): EntryPlanItemInputV12 {
  const captured = captureRecord(value, [
    "ordinal", "parent", "entryType", "entryTimestamp", "messageRole", "customType",
    "leafTarget", "labelTarget", "compactionFirstKept", "canonicalBodyBytes",
  ], `items[${expectedOrdinal - 1}]`);
  if (captured.ordinal !== expectedOrdinal) fail("items must have dense positive ordinals");
  const body = copyFixedBytes(captured.canonicalBodyBytes, "canonicalBodyBytes", MAX_BODY_BYTES);
  let decodedBody: string;
  try {
    decodedBody = textDecoder.decode(body);
  } catch {
    fail("canonicalBodyBytes must be fatal UTF-8 bytes");
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(decodedBody!);
  } catch {
    fail("canonicalBodyBytes must contain JSON");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed) ||
      canonicalJson(parsed) !== decodedBody!) {
    fail("canonicalBodyBytes must be an exact canonical JSON object");
  }
  const parsedBody = parsed as Record<string, unknown>;
  const entryType = requireText(captured.entryType, "entryType", 128);
  if (!new Set([
    "message", "thinking_level_change", "model_change", "active_tools_change",
    "compaction", "branch_summary", "custom", "custom_message", "label",
    "session_info", "leaf",
  ]).has(entryType)) fail("entryType is not in the closed v1 set");
  const entryTimestamp = requireText(captured.entryTimestamp, "entryTimestamp", 24);
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/u.test(entryTimestamp) ||
      new Date(entryTimestamp).toISOString() !== entryTimestamp) {
    fail("entryTimestamp is not an exact 24-byte UTC timestamp");
  }
  const messageRole = nullableText(captured.messageRole, "messageRole");
  if (messageRole !== null && !new Set([
    "user", "assistant", "toolResult", "bashExecution", "custom",
    "branchSummary", "compactionSummary",
  ]).has(messageRole)) fail("messageRole is not in the closed v1 set");
  if ((entryType === "message") !== (messageRole !== null)) fail("messageRole and entryType do not match");
  const customType = nullableText(captured.customType, "customType");
  if (customType !== null && !/^[\x20-\x7e]+$/u.test(customType)) {
    fail("customType must contain only printable ASCII bytes");
  }
  const customTypeRequired = entryType === "custom" || entryType === "custom_message" || messageRole === "custom";
  if (customTypeRequired !== (customType !== null)) fail("customType does not match the selected custom variant");
  assertBodyShape(parsedBody, entryType, messageRole);
  const leafTarget = reference(captured.leafTarget, expectedOrdinal, "leafTarget");
  const labelTarget = reference(captured.labelTarget, expectedOrdinal, "labelTarget");
  const compactionFirstKept = reference(captured.compactionFirstKept, expectedOrdinal, "compactionFirstKept");
  if (entryType !== "leaf" && leafTarget !== null) fail("leafTarget is enabled only for leaf");
  if ((entryType === "label") !== (labelTarget !== null)) fail("labelTarget and entryType do not match");
  if ((entryType === "compaction") !== (compactionFirstKept !== null)) {
    fail("compactionFirstKept and entryType do not match");
  }
  return Object.freeze({
    ordinal: expectedOrdinal,
    parent: reference(captured.parent, expectedOrdinal, "parent"),
    entryType,
    entryTimestamp,
    messageRole,
    customType,
    leafTarget,
    labelTarget,
    compactionFirstKept,
    canonicalBodyBytes: body,
  });
}

function mint(items: readonly EntryPlanItemInputV12[]): CanonicalEntryPlanV12 {
  if (items.length === 0) fail("plan must contain at least one item");
  const itemFrames = items.map((item) => frame(encodeItem(item)));
  const preimage = Buffer.concat([DOMAIN, frame(u64(items.length)), ...itemFrames]);
  const digestHex = createHash("sha256").update(preimage).digest("hex");
  const facade = Object.create(null) as CanonicalEntryPlanV12;
  Object.defineProperties(facade, {
    itemCount: { enumerable: true, value: items.length },
    digestHex: { enumerable: true, value: digestHex },
    copyPreimage: {
      enumerable: true,
      value: function copyPreimage(this: CanonicalEntryPlanV12): Uint8Array {
        if (this !== facade || !storedPlans.has(facade)) fail("invalid canonical plan receiver");
        return Uint8Array.from(preimage);
      },
    },
    copyItems: {
      enumerable: true,
      value: function copyItems(this: CanonicalEntryPlanV12): readonly EntryPlanItemInputV12[] {
        if (this !== facade || !storedPlans.has(facade)) fail("invalid canonical plan receiver");
        return Object.freeze(items.map(cloneItem));
      },
    },
  });
  storedPlans.set(facade, Object.freeze({ preimage, items, digestHex }));
  return Object.freeze(facade);
}

export function canonicalEntryPlanV12(input: unknown): CanonicalEntryPlanV12 {
  if (types.isProxy(input)) fail("plan must not be a proxy");
  if (!Array.isArray(input)) fail("plan must be an array");
  const lengthDescriptor = Object.getOwnPropertyDescriptor(input, "length");
  if (Reflect.ownKeys(input).length !== input.length + 1 || lengthDescriptor?.value !== input.length) {
    fail("plan array must be dense and contain no extra properties");
  }
  const items: EntryPlanItemInputV12[] = [];
  for (let index = 0; index < input.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(input, String(index));
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      fail(`items[${index}] must be an enumerable data property`);
    }
    items.push(captureItem(descriptor.value, index + 1));
  }
  return mint(items);
}

class Cursor {
  offset = 0;
  constructor(readonly bytes: Buffer) {}
  take(length: number): Buffer {
    if (!Number.isSafeInteger(length) || length < 0 || this.offset + length > this.bytes.length) fail("truncated preimage");
    const output = this.bytes.subarray(this.offset, this.offset + length);
    this.offset += length;
    return output;
  }
  u64(): number {
    const value = this.take(8).readBigUInt64BE();
    if (value > BigInt(Number.MAX_SAFE_INTEGER)) fail("u64 exceeds JavaScript safe integer range");
    return Number(value);
  }
  frame(): Buffer | null {
    const tag = this.take(1)[0];
    if (tag === 0) return null;
    if (tag !== 1) fail("invalid presence tag");
    return this.take(this.u64());
  }
}

function decodeText(bytes: Buffer | null, where: string, nullable = false): string | null {
  if (bytes === null) {
    if (nullable) return null;
    return fail(`${where} is unexpectedly null`);
  }
  let text: string;
  try { text = textDecoder.decode(bytes); } catch { return fail(`${where} is not UTF-8`); }
  return requireText(text, where, where === "entryTimestamp" ? 64 : 1024);
}

function decodeReference(cursor: Cursor, ordinal: number, where: string): EntryPlanReferenceV12 {
  const payload = cursor.frame();
  if (payload === null) return null;
  const tag = payload[0];
  if (tag === 0) {
    return Object.freeze({ kind: "EXTERNAL" as const, entryId: decodeText(payload.subarray(1), where) as string });
  }
  if (tag === 1 && payload.length === 9) {
    const referenceOrdinal = Number(payload.readBigUInt64BE(1));
    if (!Number.isSafeInteger(referenceOrdinal) || referenceOrdinal <= 0 || referenceOrdinal >= ordinal) {
      fail(`${where} does not name an earlier plan ordinal`);
    }
    return Object.freeze({ kind: "PLAN_LOCAL" as const, ordinal: referenceOrdinal });
  }
  return fail(`${where} has an invalid reference tag or length`);
}

export function parseCanonicalEntryPlanV12(input: Uint8Array): CanonicalEntryPlanV12 {
  const bytes = Buffer.from(copyFixedBytes(input, "preimage"));
  if (bytes.length < DOMAIN.length || !bytes.subarray(0, DOMAIN.length).equals(DOMAIN)) fail("domain mismatch");
  const cursor = new Cursor(bytes);
  cursor.offset = DOMAIN.length;
  const countFrame = cursor.frame();
  if (countFrame === null || countFrame.length !== 8) fail("item count frame is invalid");
  const count = Number(countFrame.readBigUInt64BE());
  if (!Number.isSafeInteger(count) || count <= 0) fail("item count is not positive");
  const items: EntryPlanItemInputV12[] = [];
  for (let ordinal = 1; ordinal <= count; ordinal += 1) {
    const itemFrame = cursor.frame();
    if (itemFrame === null) fail("item frame is null");
    const item = new Cursor(itemFrame);
    const ordinalFrame = item.frame();
    if (ordinalFrame === null || ordinalFrame.length !== 8 || Number(ordinalFrame.readBigUInt64BE()) !== ordinal) {
      fail("item ordinal is not dense");
    }
    const captured: EntryPlanItemInputV12 = Object.freeze({
      ordinal,
      parent: decodeReference(item, ordinal, "parent"),
      entryType: decodeText(item.frame(), "entryType") as string,
      entryTimestamp: decodeText(item.frame(), "entryTimestamp") as string,
      messageRole: decodeText(item.frame(), "messageRole", true),
      customType: decodeText(item.frame(), "customType", true),
      leafTarget: decodeReference(item, ordinal, "leafTarget"),
      labelTarget: decodeReference(item, ordinal, "labelTarget"),
      compactionFirstKept: decodeReference(item, ordinal, "compactionFirstKept"),
      canonicalBodyBytes: Uint8Array.from(item.frame() ?? fail("canonical body is null")),
    });
    if (item.offset !== item.bytes.length) fail("item contains trailing bytes");
    items.push(captureItem(captured, ordinal));
  }
  if (cursor.offset !== bytes.length) fail("preimage contains trailing bytes");
  const plan = mint(items);
  if (!Buffer.from(plan.copyPreimage()).equals(bytes)) fail("preimage is not canonical");
  return plan;
}

export function isCanonicalEntryPlanV12(value: unknown): value is CanonicalEntryPlanV12 {
  return typeof value === "object" && value !== null && storedPlans.has(value as CanonicalEntryPlanV12);
}

export function entryPlanDigestBytesV12(plan: CanonicalEntryPlanV12): Uint8Array {
  const stored = storedPlans.get(plan);
  if (!stored) fail("plan was not minted by the B3 codec");
  return Uint8Array.from(Buffer.from(stored.digestHex, "hex"));
}
