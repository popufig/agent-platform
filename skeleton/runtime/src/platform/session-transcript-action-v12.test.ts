import assert from "node:assert/strict";
import test from "node:test";

import {
  canonicalEntryPlanV12,
  parseCanonicalEntryPlanV12,
  type EntryPlanItemInputV12,
  type EntryPlanReferenceV12,
} from "./session-transcript-action-v12-codec.ts";

const TIMESTAMP = "2026-08-20T01:02:03.004Z";
const BODIES = {
  user: '{"content":"hi","timestamp":0}',
  assistant: '{"api":"openai-responses","content":[{"arguments":{"q":"x"},"id":"call_1","name":"lookup","type":"toolCall"}],"model":"gpt-test","provider":"openai","stopReason":"toolUse","timestamp":1,"usage":{"cacheRead":0,"cacheWrite":0,"cost":{"cacheRead":0,"cacheWrite":0,"input":0,"output":0,"total":0},"input":1,"output":2,"totalTokens":3}}',
  tool: '{"content":[{"text":"ok","type":"text"}],"isError":false,"timestamp":2,"toolCallId":"call_1","toolName":"lookup"}',
  leaf: '{}',
  summary: '{"summary":"back"}',
  custom: '{"content":"ui","display":false}',
} as const;
const bytes = (value: string): Uint8Array => Buffer.from(value, "utf8");
const external = (entryId: string): EntryPlanReferenceV12 =>
  Object.freeze({ kind: "EXTERNAL", entryId });
const local = (ordinal: number): EntryPlanReferenceV12 =>
  Object.freeze({ kind: "PLAN_LOCAL", ordinal });

function item(
  ordinal: number,
  entryType: string,
  messageRole: string | null,
  body: string,
  changes: Partial<EntryPlanItemInputV12> = {},
): EntryPlanItemInputV12 {
  return Object.freeze({
    ordinal,
    parent: null,
    entryType,
    entryTimestamp: TIMESTAMP,
    messageRole,
    customType: null,
    leafTarget: null,
    labelTarget: null,
    compactionFirstKept: null,
    canonicalBodyBytes: bytes(body),
    ...changes,
  });
}

test("B3 v1 plan framing reproduces all seven independent goldens", () => {
  const vectors: readonly [string, readonly EntryPlanItemInputV12[], number, string][] = [
    ["G1", [item(1, "message", "user", BODIES.user)], 190,
      "af1af53d31f718068f6a88e34c147a093a4c7febdb7afeaa187f94f338402355"],
    ["G2", [item(1, "message", "user", BODIES.user, { parent: external("ext_head_A") })], 209,
      "2bd9b357869129753dd9d8e2cb9adda8890cda8a181f92d1142eca35de3efbd8"],
    ["G3", [item(1, "message", "assistant", BODIES.assistant, { parent: external("ext_head_A") })], 515,
      "69c369c5870abec1032033346081cbb38578d0dfbb337eef8d07a2ca382481ff"],
    ["G4", [item(1, "message", "toolResult", BODIES.tool, { parent: external("ext_head_A") })], 298,
      "691dba781586e9fb54e3a353d4988cb63a8c5cd19a5b85e9ae56ac0cafd58123"],
    ["G5", [item(1, "leaf", null, BODIES.leaf, { parent: external("ext_head_A") })], 166,
      "06f81cb83bd0f9ea8ab8213524ff49f256143261797b948e2ee8d0084ec08db5"],
    ["G6", [
      item(1, "leaf", null, BODIES.leaf, {
        parent: external("ext_head_A"),
        leafTarget: external("ext_target_A"),
      }),
      item(2, "branch_summary", null, BODIES.summary, { parent: external("ext_target_A") }),
    ], 323, "116fdb455e2b95897af172e8dbf938b8a2a088b15fabffeb925a437676a67dc5"],
    ["G7", [
      item(1, "message", "user", BODIES.user, { parent: external("ext_head_A") }),
      item(2, "custom_message", null, BODIES.custom, {
        parent: local(1),
        customType: "panel",
      }),
    ], 368, "f40ca8df61316ae3ab1f01b3663b07e503eceef93741d5d75984e601b9ebf773"],
  ];
  for (const [name, value, length, digest] of vectors) {
    const plan = canonicalEntryPlanV12(value);
    assert.equal(plan.copyPreimage().byteLength, length, name);
    assert.equal(plan.digestHex, digest, name);
    assert.equal(parseCanonicalEntryPlanV12(plan.copyPreimage()).digestHex, digest, name);
  }
});

test("B3 codec rejects noncanonical, unknown, typed-null and structure-limit inputs", () => {
  const mutable = bytes(BODIES.user);
  const plan = canonicalEntryPlanV12([
    item(1, "message", "user", BODIES.user, { canonicalBodyBytes: mutable }),
  ]);
  mutable.fill(0);
  assert.equal(plan.digestHex,
    "af1af53d31f718068f6a88e34c147a093a4c7febdb7afeaa187f94f338402355");

  assert.throws(() => canonicalEntryPlanV12(new Array(1)), /dense/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", '{"timestamp":0,"content":"hi"}'),
  ]), /canonical JSON/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "unknown", BODIES.user),
  ]), /messageRole/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "custom", null, "{}", { customType: null }),
  ]), /customType/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "leaf", null, '{"unknown":true}'),
  ]), /unknown or missing/);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", '{"content":"\\ud800","timestamp":0}'),
  ]), /surrogate/);

  const accessor = Object.defineProperty({}, "ordinal", {
    enumerable: true,
    get: () => 1,
  });
  for (const key of [
    "parent", "entryType", "entryTimestamp", "messageRole", "customType",
    "leafTarget", "labelTarget", "compactionFirstKept", "canonicalBodyBytes",
  ]) Object.defineProperty(accessor, key, { enumerable: true, value: null });
  assert.throws(() => canonicalEntryPlanV12([accessor]), /data property/);
});

test("B3 codec rejects executable input surfaces before invoking caller code", () => {
  const valid = item(1, "message", "user", BODIES.user);
  let calls = 0;
  const proxy = new Proxy(valid, {
    getPrototypeOf() { calls += 1; return Object.prototype; },
    ownKeys(target) { calls += 1; return Reflect.ownKeys(target); },
  });
  assert.throws(() => canonicalEntryPlanV12([proxy]), /proxy/i);
  assert.equal(calls, 0);
  const array = [valid];
  Object.defineProperty(array, "0", { enumerable: true, get() { calls += 1; return valid; } });
  assert.throws(() => canonicalEntryPlanV12(array), /data property/);
  assert.equal(calls, 0);
  const proxiedArray = new Proxy([valid], { get() { calls += 1; throw new Error("trap"); } });
  assert.throws(() => canonicalEntryPlanV12(proxiedArray), /proxy/i);
  assert.equal(calls, 0);
  const referenceProxy = new Proxy({ kind: "EXTERNAL", entryId: "entry" }, {
    getOwnPropertyDescriptor() { calls += 1; throw new Error("reference trap"); },
  });
  assert.throws(() => canonicalEntryPlanV12([
    { ...valid, parent: referenceProxy },
  ]), /proxy/i);
  assert.equal(calls, 0);
  const body = bytes(BODIES.user);
  Object.defineProperty(body, Symbol.iterator, { get() { calls += 1; throw new Error("iterator"); } });
  Object.defineProperty(body, "buffer", { get() { calls += 1; throw new Error("buffer"); } });
  assert.equal(canonicalEntryPlanV12([{ ...valid, canonicalBodyBytes: body }]).digestHex,
    "af1af53d31f718068f6a88e34c147a093a4c7febdb7afeaa187f94f338402355");
  assert.equal(calls, 0);
});

test("B3 codec rejects invalid scalar references, custom discriminators and unstable byte backing", () => {
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", BODIES.user, { parent: external("bad\ud800") }),
  ]), /surrogate/);
  for (const customType of ["面板", "panel\n", "panel\u007f"]) {
    assert.throws(() => canonicalEntryPlanV12([
      item(1, "custom", null, "{}", { customType }),
    ]), /ASCII/);
  }
  for (const backing of [new SharedArrayBuffer(2), Reflect.construct(ArrayBuffer, [2, { maxByteLength: 4 }])]) {
    const body = new Uint8Array(backing);
    body.set(bytes("{}"));
    assert.throws(() => canonicalEntryPlanV12([
      item(1, "leaf", null, "{}", { canonicalBodyBytes: body }),
    ]), /fixed|shared|resizable/);
    assert.throws(() => parseCanonicalEntryPlanV12(body), /fixed|shared|resizable/);
  }
});

test("B3 canonical body bound accepts the exact maximum and rejects maximum plus one", () => {
  const maximum = 16_760_832;
  const prefix = '{"content":"';
  const suffix = '","timestamp":0}';
  const body = prefix + "x".repeat(maximum - prefix.length - suffix.length) + suffix;
  const plan = canonicalEntryPlanV12([item(1, "message", "user", body)]);
  assert.equal(plan.copyItems()[0]!.canonicalBodyBytes.byteLength, maximum);
  assert.throws(() => canonicalEntryPlanV12([
    item(1, "message", "user", prefix + "x" + body.slice(prefix.length)),
  ]), /bound/);
});
