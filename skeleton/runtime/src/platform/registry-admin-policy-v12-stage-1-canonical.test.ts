import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import test from "node:test";

import * as registryApi from "./registry-admin-policy-v12.ts";

import {
  inspectCanonicalRegistryRequestV12,
  RegistryWriterErrorV12,
} from "./registry-admin-policy-v12.ts";

const CREATE_CONVERSATION_DOMAIN = Uint8Array.from(
  Buffer.from("agent-platform/registry-request/create-conversation/v1\0", "utf8"),
);
const frameText = (value: string): Uint8Array => {
  const bytes = Buffer.from(value, "utf8");
  return Uint8Array.from([
    (bytes.byteLength >>> 24) & 0xff,
    (bytes.byteLength >>> 16) & 0xff,
    (bytes.byteLength >>> 8) & 0xff,
    bytes.byteLength & 0xff,
    ...bytes,
  ]);
};
const u64 = (value: bigint): Uint8Array => Uint8Array.from([
  Number((value >> 56n) & 0xffn), Number((value >> 48n) & 0xffn),
  Number((value >> 40n) & 0xffn), Number((value >> 32n) & 0xffn),
  Number((value >> 24n) & 0xffn), Number((value >> 16n) & 0xffn),
  Number((value >> 8n) & 0xffn), Number(value & 0xffn),
]);
const frameBytes = (value: Uint8Array): Uint8Array => Uint8Array.from([
  (value.byteLength >>> 24) & 0xff,
  (value.byteLength >>> 16) & 0xff,
  (value.byteLength >>> 8) & 0xff,
  value.byteLength & 0xff,
  ...value,
]);
const CONFIGURATION_REQUEST = Uint8Array.from([
  ...Buffer.from("agent-platform/registry-request/publish-configuration/v1\0", "utf8"),
  ...frameText("agt_1111111111111111111111"), ...u64(1n), ...frameBytes(Uint8Array.of(1, 2, 3)),
]);

function expectInvalidMessage(run: () => unknown, message: string): void {
  assert.throws(run, (error: unknown) =>
    error instanceof RegistryWriterErrorV12 &&
    error.code === "INVALID_INPUT" &&
    error.message === message);
}

test("canonical request inspection returns frozen route values", () => {
  assert.deepEqual(Object.keys(registryApi).sort(), [
    "RegistryWriterErrorV12",
    "createRegistrySessionCreateHandleAuthorityV12",
    "encodeRegistryRandomIdV12",
    "inspectCanonicalRegistryRequestV12",
  ]);
  assert.equal(typeof registryApi.RegistryWriterErrorV12, "function");
  assert.equal(typeof registryApi.createRegistrySessionCreateHandleAuthorityV12, "function");
  assert.equal(typeof registryApi.encodeRegistryRandomIdV12, "function");
  assert.equal(typeof registryApi.inspectCanonicalRegistryRequestV12, "function");
  const input = Uint8Array.from(CREATE_CONVERSATION_DOMAIN);
  const result = inspectCanonicalRegistryRequestV12(input);
  assert.equal(result.routeTag, 7);
  assert.deepEqual(result.values, []);
  assert.equal(Object.isFrozen(result), true);
  assert.equal(Object.isFrozen(result.values), true);
  input[0] = 0;
  assert.equal(result.routeTag, 7);
});

test("canonical request inspection rejects mutation and unknown tails", () => {
  const mutatedDomain = Uint8Array.from(CREATE_CONVERSATION_DOMAIN);
  mutatedDomain.fill(1, 0, 1);
  expectInvalidMessage(
    () => inspectCanonicalRegistryRequestV12(mutatedDomain),
    "request domain is outside the closed route set",
  );
  const unknownTail = Uint8Array.from([...CREATE_CONVERSATION_DOMAIN, 0]);
  expectInvalidMessage(
    () => inspectCanonicalRegistryRequestV12(unknownTail),
    "canonical bytes contain an unknown tail",
  );
});

test("canonical request inspection detaches byte-valued route fields", () => {
  const input = Uint8Array.from(CONFIGURATION_REQUEST);
  const result = inspectCanonicalRegistryRequestV12(input);
  assert.equal(result.routeTag, 4);
  assert.deepEqual(result.values.slice(0, 2), ["agt_1111111111111111111111", 1n]);
  const payload = result.values[2];
  assert.ok(payload instanceof Uint8Array);
  assert.deepEqual(payload, Uint8Array.of(1, 2, 3));
  input[input.length - 1] = 9;
  assert.deepEqual(payload, Uint8Array.of(1, 2, 3));
  input[input.length - 1] = 3;
  payload[0] = 8;
  const reread = inspectCanonicalRegistryRequestV12(input);
  assert.deepEqual(reread.values[2], Uint8Array.of(1, 2, 3));
});
