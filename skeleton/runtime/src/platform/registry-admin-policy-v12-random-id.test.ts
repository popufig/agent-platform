import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import test from "node:test";

import {
  encodeRegistryRandomIdV12,
  RegistryWriterErrorV12,
} from "./registry-admin-policy-v12.ts";

const RAW = Uint8Array.from([
  0, 1, 2, 3, 4, 5, 6, 7,
  8, 9, 10, 11, 12, 13, 14, 15,
]);
const SUFFIX = "AAECAwQFBgcICQoLDA0ODw";
const VECTORS = [
  ["WRITE_OPERATION", "rwo_"],
  ["ACTOR_ASSERTION", "asn_"],
  ["ACTOR_AUDIT_EVENT", "aud_"],
  ["TRACE", "trc_"],
  ["AGENT", "agt_"],
  ["CONVERSATION", "cnv_"],
  ["SESSION", "ses_"],
  ["TOOL_MANIFEST_VERSION", "tmv_"],
  ["SKILL_VERSION", "skv_"],
] as const;

function expectInvalid(run: () => unknown): RegistryWriterErrorV12 {
  let observed: unknown;
  try {
    run();
  } catch (error) {
    observed = error;
  }
  assert.ok(observed instanceof RegistryWriterErrorV12);
  assert.equal(observed.name, "RegistryWriterErrorV12");
  assert.equal(observed.code, "INVALID_INPUT");
  return observed;
}

test("RegistryWriterErrorV12 preserves its closed semantic code", () => {
  const error = new RegistryWriterErrorV12("INVALID_INPUT", "non-authoritative text");
  assert.ok(error instanceof Error);
  assert.equal(error.name, "RegistryWriterErrorV12");
  assert.equal(error.code, "INVALID_INPUT");
  assert.deepEqual(Object.getOwnPropertyDescriptor(error, "code"), {
    value: "INVALID_INPUT",
    writable: false,
    enumerable: true,
    configurable: false,
  });
  assert.throws(
    () => Object.assign(error, { code: "UNAVAILABLE" }),
    TypeError,
  );
  assert.equal(error.code, "INVALID_INPUT");
});

test("all nine random-id domains have exact deterministic encodings", () => {
  const before = Uint8Array.from(RAW);
  for (const [kind, prefix] of VECTORS) {
    const first = encodeRegistryRandomIdV12(kind, RAW);
    const second = encodeRegistryRandomIdV12(kind, RAW);
    assert.equal(first, `${prefix}${SUFFIX}`);
    assert.equal(second, first);
    assert.equal(first.length, 26);
    assert.doesNotMatch(first, /=/u);
    assert.match(first.slice(4), /^[A-Za-z0-9_-]{22}$/u);
  }
  assert.deepEqual(RAW, before);
});

test("the entropy boundary accepts exact Uint8Array and Node Buffer inputs", () => {
  assert.equal(
    encodeRegistryRandomIdV12("TRACE", Uint8Array.from(RAW)),
    `trc_${SUFFIX}`,
  );
  assert.equal(
    encodeRegistryRandomIdV12("TRACE", Buffer.from(RAW)),
    `trc_${SUFFIX}`,
  );
});

test("the entropy boundary rejects wrong domains, views, and lengths", () => {
  expectInvalid(() => encodeRegistryRandomIdV12(
    "UNKNOWN" as Parameters<typeof encodeRegistryRandomIdV12>[0],
    RAW,
  ));
  expectInvalid(() => encodeRegistryRandomIdV12("TRACE", RAW.slice(0, 15)));
  expectInvalid(() => encodeRegistryRandomIdV12(
    "TRACE",
    Uint8Array.from([...RAW, 16]),
  ));
  expectInvalid(() => encodeRegistryRandomIdV12(
    "TRACE",
    new DataView(RAW.buffer) as unknown as Uint8Array,
  ));
  class DerivedBytes extends Uint8Array {}
  expectInvalid(() => encodeRegistryRandomIdV12("TRACE", new DerivedBytes(RAW)));
});

test("the entropy boundary rejects shared, resizable, and detached backing stores", () => {
  if (typeof SharedArrayBuffer === "function") {
    expectInvalid(() => encodeRegistryRandomIdV12(
      "TRACE",
      new Uint8Array(new SharedArrayBuffer(16)),
    ));
  }

  const ResizableArrayBuffer = ArrayBuffer as unknown as {
    new (length: number, options: { readonly maxByteLength: number }): ArrayBuffer;
  };
  try {
    const resizable = new ResizableArrayBuffer(16, { maxByteLength: 32 });
    expectInvalid(() => encodeRegistryRandomIdV12("TRACE", new Uint8Array(resizable)));
  } catch (error) {
    if (error instanceof RegistryWriterErrorV12) throw error;
  }

  const detachable = RAW.slice().buffer;
  const detachedView = new Uint8Array(detachable);
  structuredClone(detachable, { transfer: [detachable] });
  expectInvalid(() => encodeRegistryRandomIdV12("TRACE", detachedView));
});
