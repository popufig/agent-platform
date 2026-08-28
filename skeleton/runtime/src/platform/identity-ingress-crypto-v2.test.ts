import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire, syncBuiltinESMExports } from "node:module";
import test from "node:test";
import { fileURLToPath } from "node:url";

import * as cryptoSurface from "./identity-ingress-crypto-v2.ts";
import {
  IdentityIngressCryptoV2Error,
  captureIdentityIngressRootKeyV2,
  createIdentityIngressCryptoV2,
  type IdentityIngressCryptoV2ErrorCode,
} from "./identity-ingress-crypto-v2.ts";

const ROOT_A = "000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f";
const ROOT_B = "fffefdfcfbfaf9f8f7f6f5f4f3f2f1f0efeeedecebeae9e8e7e6e5e4e3e2e1e0";
const TOKEN_A = "202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f";
const CSRF_A = "404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f";
const INSTALL_A = "ins_AAAAAAAAAAAAAAAAAAAAAA";
const AUTH_A = "was_BBBBBBBBBBBBBBBBBBBBBB";

interface Vector {
  readonly root: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly issuer: string;
  readonly providerSubject: string;
  readonly authSessionId: string;
  readonly rawToken: string;
  readonly rawCsrf: string;
  readonly keys: readonly string[];
  readonly messages: readonly string[];
  readonly macs: readonly string[];
  readonly sessionCredential: string;
  readonly csrfCredential: string;
}

const VECTORS: readonly Vector[] = Object.freeze([
  Object.freeze({
    root: ROOT_A,
    orgId: "org-alpha",
    applicationId: "app-console",
    installationId: INSTALL_A,
    issuer: "https://idp.example.com/tenant-a",
    providerSubject: "00u1abcDEF-_",
    authSessionId: AUTH_A,
    rawToken: TOKEN_A,
    rawCsrf: CSRF_A,
    keys: Object.freeze([
      "5162f1ad7bde593044fee416ffe430e2f1e1d38fa7129c27963c1ea1654879de",
      "41c09829aa42486696c961918f3498500c765bea0e9ab5ebb0ac67307ecaddae",
      "a95dca88cb45eb38527ae0be3a8cf881b025307a99cf40099e41c6226ac2c8cf",
      "48dd723c13faceba240c1683a90b3078d4e5f4c5817f93aebb1ba5420b1c9578",
    ]),
    messages: Object.freeze([
      "6167656e742d706c6174666f726d2f6964656e746974792d696e67726573732d726f6f742d6b65792d76657269666965722f763200000000096f72672d616c7068610000000b6170702d636f6e736f6c650000001a696e735f41414141414141414141414141414141414141414141",
      "6167656e742d706c6174666f726d2f70726f76696465722d7375626a6563742d6c6f6f6b75702f763200000000096f72672d616c7068610000002068747470733a2f2f6964702e6578616d706c652e636f6d2f74656e616e742d610000000c303075316162634445462d5f",
      "6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d746f6b656e2d6469676573742f763200000000096f72672d616c7068610000000b6170702d636f6e736f6c650000001a696e735f4141414141414141414141414141414141414141414100000020202122232425262728292a2b2c2d2e2f303132333435363738393a3b3c3d3e3f",
      "6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d637372662d6469676573742f763200000000096f72672d616c7068610000000b6170702d636f6e736f6c650000001a696e735f414141414141414141414141414141414141414141410000001a7761735f4242424242424242424242424242424242424242424200000020404142434445464748494a4b4c4d4e4f505152535455565758595a5b5c5d5e5f",
    ]),
    macs: Object.freeze([
      "ca3210d334bb3f7b36930b364f803bd060e8fef3c698ae42ef4ea466cc8c0c89",
      "c680be2169c05c586628216ba0538d56f2349322d72015a7627eae7ef4e62f8a",
      "1e71e5b19e5ed2403dd8e3243a997d08692d2684b43ec7297b478aa4a741df5e",
      "02d4bc8e533edaac794e02b95549042a1cccc5f1667ff2002af080e29d2b3969",
    ]),
    sessionCredential: "was2_ICEiIyQlJicoKSorLC0uLzAxMjM0NTY3ODk6Ozw9Pj8",
    csrfCredential: "csrf2_QEFCQ0RFRkdISUpLTE1OT1BRUlNUVVZXWFlaW1xdXl8",
  }),
  Object.freeze({
    root: ROOT_B,
    orgId: "org-é",
    applicationId: "app-e\u0301",
    installationId: "ins_CCCCCCCCCCCCCCCCCCCCCC",
    issuer: "https://login.example.net/oidc",
    providerSubject: "用户-e\u0301-\uFEFF",
    authSessionId: "was_DDDDDDDDDDDDDDDDDDDDDD",
    rawToken: "808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f",
    rawCsrf: "a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf",
    keys: Object.freeze([
      "4cf12021c2542550e5a39c92f005f546dde3dda34bf3def79e07b18970aee8ff",
      "73f4fef71c3454939f632153898c3be133886261d649aea6a4062b7b35c1607d",
      "64ab5405ad61b38daaad9f6ed6aac5c4dd66ead35fba3a3a4aa22363add919ea",
      "923bc95213730e587a32fff5fb0d5c6690ecffc069af17b1386a39b82792e3cf",
    ]),
    messages: Object.freeze([
      "6167656e742d706c6174666f726d2f6964656e746974792d696e67726573732d726f6f742d6b65792d76657269666965722f763200000000066f72672dc3a9000000076170702d65cc810000001a696e735f43434343434343434343434343434343434343434343",
      "6167656e742d706c6174666f726d2f70726f76696465722d7375626a6563742d6c6f6f6b75702f763200000000066f72672dc3a90000001e68747470733a2f2f6c6f67696e2e6578616d706c652e6e65742f6f6964630000000ee794a8e688b72d65cc812defbbbf",
      "6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d746f6b656e2d6469676573742f763200000000066f72672dc3a9000000076170702d65cc810000001a696e735f4343434343434343434343434343434343434343434300000020808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f",
      "6167656e742d706c6174666f726d2f7765622d617574682d73657373696f6e2d637372662d6469676573742f763200000000066f72672dc3a9000000076170702d65cc810000001a696e735f434343434343434343434343434343434343434343430000001a7761735f4444444444444444444444444444444444444444444400000020a0a1a2a3a4a5a6a7a8a9aaabacadaeafb0b1b2b3b4b5b6b7b8b9babbbcbdbebf",
    ]),
    macs: Object.freeze([
      "6fbb7c33751b8b6fbb805eb0ffadd0dca6c722f11914f25baa28a283a1231910",
      "608e79f7b8981dbc1ef66caea9e0ceedd2d2b8b850246ed2346601a33c42d592",
      "e2cd44d3a3bb420171cccfa84b7a03101767ac0a4d4adb9b7f74dc3a2f85a841",
      "0c4f5fac71a164bad66cda37d7e57abc43ed109f7909cf4535ed6b6cd3efaa29",
    ]),
    sessionCredential: "was2_gIGCg4SFhoeIiYqLjI2Oj5CRkpOUlZaXmJmam5ydnp8",
    csrfCredential: "csrf2_oKGio6SlpqeoqaqrrK2ur7CxsrO0tba3uLm6u7y9vr8",
  }),
]);

const SALT = Buffer.from("agent-platform/identity-ingress-key-schedule/v2", "ascii");
const INFOS = [
  "agent-platform/identity-ingress-key-verifier-key/v2",
  "agent-platform/provider-subject-lookup-key/v2",
  "agent-platform/web-auth-session-token-key/v2",
  "agent-platform/web-auth-session-csrf-key/v2",
] as const;
const DOMAINS = [
  "agent-platform/identity-ingress-root-key-verifier/v2",
  "agent-platform/provider-subject-lookup/v2",
  "agent-platform/web-auth-session-token-digest/v2",
  "agent-platform/web-auth-session-csrf-digest/v2",
] as const;

function u32be(value: number): Buffer {
  const output = Buffer.alloc(4);
  output[0] = value >>> 24;
  output[1] = value >>> 16;
  output[2] = value >>> 8;
  output[3] = value;
  return output;
}

function field(value: string | Buffer): Buffer {
  const bytes = typeof value === "string" ? Buffer.from(value, "utf8") : value;
  return Buffer.concat([u32be(bytes.length), bytes]);
}

function referenceKeys(rootHex: string): readonly Buffer[] {
  const prk = createHmac("sha256", SALT).update(Buffer.from(rootHex, "hex")).digest();
  return INFOS.map((info) =>
    createHmac("sha256", prk)
      .update(Buffer.concat([Buffer.from(info, "ascii"), Buffer.from([1])]))
      .digest(),
  );
}

function referenceMessages(vector: Vector): readonly Buffer[] {
  return [
    Buffer.concat([Buffer.from(DOMAINS[0], "ascii"), Buffer.from([0]), field(vector.orgId), field(vector.applicationId), field(vector.installationId)]),
    Buffer.concat([Buffer.from(DOMAINS[1], "ascii"), Buffer.from([0]), field(vector.orgId), field(vector.issuer), field(vector.providerSubject)]),
    Buffer.concat([Buffer.from(DOMAINS[2], "ascii"), Buffer.from([0]), field(vector.orgId), field(vector.applicationId), field(vector.installationId), field(Buffer.from(vector.rawToken, "hex"))]),
    Buffer.concat([Buffer.from(DOMAINS[3], "ascii"), Buffer.from([0]), field(vector.orgId), field(vector.applicationId), field(vector.installationId), field(vector.authSessionId), field(Buffer.from(vector.rawCsrf, "hex"))]),
  ];
}

function hex(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("hex");
}

function freshFactory(rootHex = ROOT_A) {
  return createIdentityIngressCryptoV2(captureIdentityIngressRootKeyV2(Buffer.from(rootHex, "hex")));
}

function expectCryptoError(
  operation: () => unknown,
  code: IdentityIngressCryptoV2ErrorCode,
  path: string,
): IdentityIngressCryptoV2Error {
  let thrown: unknown;
  try {
    operation();
  } catch (error) {
    thrown = error;
  }
  assert.ok(thrown instanceof IdentityIngressCryptoV2Error);
  assert.equal(thrown.code, code);
  assert.equal(thrown.path, path);
  assert.doesNotMatch(thrown.message, /(?:was2_|csrf2_|[a-f0-9]{64})/iu);
  return thrown;
}

function assertNullFrozenKeys(value: object, keys: readonly string[]): void {
  assert.equal(Object.getPrototypeOf(value), null);
  assert.equal(Object.isFrozen(value), true);
  assert.deepEqual(Reflect.ownKeys(value), keys);
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    assert.deepEqual(
      descriptor === undefined ? undefined : {
        enumerable: descriptor.enumerable,
        configurable: descriptor.configurable,
        writable: "writable" in descriptor ? descriptor.writable : undefined,
      },
      { enumerable: true, configurable: false, writable: false },
    );
    if (typeof descriptor?.value === "function") assert.equal(Object.isFrozen(descriptor.value), true);
  }
}

function assertStandaloneBytes(value: Uint8Array): void {
  assert.equal(Object.getPrototypeOf(value), Uint8Array.prototype);
  assert.equal(value.byteOffset, 0);
  assert.equal(value.byteLength, 32);
  assert.equal(value.buffer.byteLength, 32);
  assert.equal(Object.getPrototypeOf(value.buffer), ArrayBuffer.prototype);
  assert.equal((value.buffer as ArrayBuffer & { readonly resizable: boolean }).resizable, false);
}

test("independent RFC5869/framing encoder reproduces both pinned vectors", () => {
  for (const vector of VECTORS) {
    const keys = referenceKeys(vector.root);
    const messages = referenceMessages(vector);
    assert.deepEqual(keys.map(hex), vector.keys);
    assert.deepEqual(messages.map(hex), vector.messages);
    assert.deepEqual(messages.map((value) => value.length), vector === VECTORS[0] ? [111, 107, 142, 171] : [104, 104, 135, 164]);
    assert.deepEqual(messages.map((message, index) => hex(createHmac("sha256", keys[index]!).update(message).digest())), vector.macs);
    assert.equal(`was2_${Buffer.from(vector.rawToken, "hex").toString("base64url")}`, vector.sessionCredential);
    assert.equal(`csrf2_${Buffer.from(vector.rawCsrf, "hex").toString("base64url")}`, vector.csrfCredential);
  }
});

test("salt, info, domain, separator, u32 framing, and field order are load-bearing", () => {
  for (const vector of VECTORS) {
    const root = Buffer.from(vector.root, "hex");
    const exactKeys = referenceKeys(vector.root);
    const exactMessages = referenceMessages(vector);
    const changedPrk = createHmac("sha256", Buffer.from("agent-platform/identity-ingress-key-schedule/v2!", "ascii")).update(root).digest();
    for (let index = 0; index < 4; index += 1) {
      const changedSaltKey = createHmac("sha256", changedPrk)
        .update(Buffer.concat([Buffer.from(INFOS[index]!, "ascii"), Buffer.from([1])]))
        .digest();
      assert.notEqual(hex(changedSaltKey), vector.keys[index]);
      for (let other = 0; other < 4; other += 1) {
        if (other === index) continue;
        const prk = createHmac("sha256", SALT).update(root).digest();
        const wrongInfoKey = createHmac("sha256", prk)
          .update(Buffer.concat([Buffer.from(INFOS[other]!, "ascii"), Buffer.from([1])]))
          .digest();
        assert.notEqual(
          hex(createHmac("sha256", wrongInfoKey).update(exactMessages[index]!).digest()),
          vector.macs[index],
        );
        const wrongDomainMessage = Buffer.concat([
          Buffer.from(DOMAINS[other]!, "ascii"),
          Buffer.from([0]),
          exactMessages[index]!.subarray(Buffer.byteLength(DOMAINS[index]!, "ascii") + 1),
        ]);
        assert.notEqual(
          hex(createHmac("sha256", exactKeys[index]!).update(wrongDomainMessage).digest()),
          vector.macs[index],
        );
      }
      const domainLength = Buffer.byteLength(DOMAINS[index]!, "ascii");
      const missingSeparator = Buffer.concat([
        exactMessages[index]!.subarray(0, domainLength),
        exactMessages[index]!.subarray(domainLength + 1),
      ]);
      assert.notEqual(hex(createHmac("sha256", exactKeys[index]!).update(missingSeparator).digest()), vector.macs[index]);
      const littleEndianLength = Buffer.from(exactMessages[index]!);
      const firstLengthOffset = domainLength + 1;
      littleEndianLength.subarray(firstLengthOffset, firstLengthOffset + 4).reverse();
      assert.notEqual(hex(createHmac("sha256", exactKeys[index]!).update(littleEndianLength).digest()), vector.macs[index]);
      const wrongLength = Buffer.from(exactMessages[index]!);
      wrongLength[firstLengthOffset + 3] = wrongLength[firstLengthOffset + 3]! ^ 1;
      assert.notEqual(hex(createHmac("sha256", exactKeys[index]!).update(wrongLength).digest()), vector.macs[index]);
    }
    const reorderedVerifier = Buffer.concat([
      Buffer.from(DOMAINS[0], "ascii"),
      Buffer.from([0]),
      field(vector.applicationId),
      field(vector.orgId),
      field(vector.installationId),
    ]);
    assert.notEqual(hex(createHmac("sha256", exactKeys[0]!).update(reorderedVerifier).digest()), vector.macs[0]);
  }
});

test("runtime exports and literal production import surface are exact", () => {
  assert.deepEqual(Object.keys(cryptoSurface), [
    "IdentityIngressCryptoV2Error",
    "captureIdentityIngressRootKeyV2",
    "createIdentityIngressCryptoV2",
  ]);
  const source = readFileSync(fileURLToPath(new URL("./identity-ingress-crypto-v2.ts", import.meta.url)), "utf8");
  const imports = source.match(/^import[^;]+;/gmu) ?? [];
  assert.deepEqual(imports, [
    'import { Buffer } from "node:buffer";',
    'import { createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";',
    'import { TextEncoder, types as utilTypes } from "node:util";',
  ]);
  assert.doesNotMatch(source, /(?:import\s*\(|require\s*\(|node:sqlite|process\.|Registry|OIDC|fetch\s*\()/u);
  assert.equal(source.includes(["better", "sqlite3"].join("-")), false);
});

test("root capture is owned, exact, one-use, and provenance-bound", () => {
  class Uint8Subclass extends Uint8Array {}
  const ResizableArrayBuffer = ArrayBuffer as unknown as new (
    byteLength: number,
    options: { maxByteLength: number },
  ) => ArrayBuffer;
  const resizable = new ResizableArrayBuffer(32, { maxByteLength: 64 });
  const detached = new ArrayBuffer(32);
  const detachedView = new Uint8Array(detached);
  structuredClone(detached, { transfer: [detached] });
  for (const bad of [
    null,
    {},
    new Uint8Array(31),
    new Uint8Array(33),
    new Uint16Array(16),
    new DataView(new ArrayBuffer(32)),
    new Uint8Subclass(32),
    new Uint8Array(resizable),
    detachedView,
    new Proxy(new Uint8Array(32), {}),
  ]) {
    expectCryptoError(() => captureIdentityIngressRootKeyV2(bad), "INVALID_ROOT_KEY", "#");
  }
  const shared = new Uint8Array(new SharedArrayBuffer(32));
  expectCryptoError(() => captureIdentityIngressRootKeyV2(shared), "INVALID_ROOT_KEY", "#");
  const backing = Buffer.alloc(64, 7);
  const view = backing.subarray(11, 43);
  const token = captureIdentityIngressRootKeyV2(view);
  assertNullFrozenKeys(token as object, []);
  view.fill(9);
  const crypto = createIdentityIngressCryptoV2(token);
  const expectedKey = referenceKeys("07".repeat(32))[0]!;
  const expectedMessage = Buffer.concat([
    Buffer.from(DOMAINS[0], "ascii"),
    Buffer.from([0]),
    field("x"),
    field("y"),
    field(INSTALL_A),
  ]);
  assert.equal(
    hex(crypto.installationPublisher.keyVerifier({ orgId: "x", applicationId: "y", installationId: INSTALL_A })),
    hex(createHmac("sha256", expectedKey).update(expectedMessage).digest()),
  );
  expectCryptoError(() => createIdentityIngressCryptoV2(token), "INVALID_ROOT_KEY_TOKEN", "#");
  for (const bad of [{}, Object.create(null), new Proxy({}, {})]) {
    expectCryptoError(() => createIdentityIngressCryptoV2(bad), "INVALID_ROOT_KEY_TOKEN", "#");
  }
});

test("stored verifier and CSRF bytes enforce the complete fixed-view matrix", () => {
  class Uint8Subclass extends Uint8Array {}
  const ResizableArrayBuffer = ArrayBuffer as unknown as new (
    byteLength: number,
    options: { maxByteLength: number },
  ) => ArrayBuffer;
  const detachedBacking = new ArrayBuffer(32);
  const detachedView = new Uint8Array(detachedBacking);
  structuredClone(detachedBacking, { transfer: [detachedBacking] });
  const invalidViews: readonly unknown[] = [
    null,
    {},
    new ArrayBuffer(32),
    new DataView(new ArrayBuffer(32)),
    new Uint8Array(31),
    new Uint8Array(33),
    Buffer.alloc(31),
    Buffer.alloc(33),
    new Uint16Array(16),
    new Uint8Subclass(32),
    new Uint8Array(new SharedArrayBuffer(32)),
    new Uint8Array(new ResizableArrayBuffer(32, { maxByteLength: 64 })),
    detachedView,
    new Proxy(new Uint8Array(32), {}),
    Object.create(Uint8Array.prototype),
  ];
  const crypto = freshFactory();
  const namespace = { orgId: "o", applicationId: "a", installationId: INSTALL_A };
  const verifier = crypto.installationPublisher.keyVerifier(namespace);
  const verifierBacking = Buffer.alloc(64, 0xaa);
  verifierBacking.set(verifier, 13);
  crypto.installationVerifier.assertKeyVerifier({ ...namespace, storedVerifierBytes: verifierBacking.subarray(13, 45) });
  crypto.installationVerifier.assertKeyVerifier({ ...namespace, storedVerifierBytes: new Uint8Array(verifier) });
  for (const storedVerifierBytes of invalidViews) {
    expectCryptoError(
      () => crypto.installationVerifier.assertKeyVerifier({ ...namespace, storedVerifierBytes }),
      "CORRUPT_STORED_CRYPTO",
      "#/storedVerifierBytes",
    );
  }

  const issued = crypto.identityCallback.issueWebAuthSession({ ...namespace, authSessionId: AUTH_A });
  const csrfDigest = crypto.callbackMaterial.acceptIssuedWebAuthSession(issued).copyCsrfDigestBytes();
  const csrfBacking = new Uint8Array(80);
  csrfBacking.set(csrfDigest, 17);
  crypto.request.assertCsrf({ ...namespace, authSessionId: AUTH_A, csrfCredential: issued.csrfCredential, storedCsrfDigestBytes: csrfBacking.subarray(17, 49) });
  crypto.request.assertCsrf({ ...namespace, authSessionId: AUTH_A, csrfCredential: issued.csrfCredential, storedCsrfDigestBytes: Buffer.from(csrfDigest) });
  for (const storedCsrfDigestBytes of invalidViews) {
    expectCryptoError(
      () => crypto.request.assertCsrf({ ...namespace, authSessionId: AUTH_A, csrfCredential: issued.csrfCredential, storedCsrfDigestBytes }),
      "CORRUPT_STORED_CRYPTO",
      "#/storedCsrfDigestBytes",
    );
  }
});

test("factory capabilities, detached methods, vector outputs, and projections are exact", () => {
  const vector = VECTORS[0]!;
  const crypto = freshFactory(vector.root);
  assertNullFrozenKeys(crypto, ["installationPublisher", "installationVerifier", "identityCallback", "callbackMaterial", "request", "requestMaterial"]);
  assertNullFrozenKeys(crypto.installationPublisher, ["keyVerifier"]);
  assertNullFrozenKeys(crypto.installationVerifier, ["assertKeyVerifier"]);
  assertNullFrozenKeys(crypto.identityCallback, ["providerSubjectLookup", "issueWebAuthSession"]);
  assertNullFrozenKeys(crypto.callbackMaterial, ["acceptProviderSubjectLookup", "acceptIssuedWebAuthSession"]);
  assertNullFrozenKeys(crypto.request, ["sessionTokenSelector", "assertCsrf"]);
  assertNullFrozenKeys(crypto.requestMaterial, ["acceptSessionTokenSelector"]);

  const keyVerifier = crypto.installationPublisher.keyVerifier;
  const verifier = keyVerifier({ orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId });
  assertStandaloneBytes(verifier);
  assert.equal(hex(verifier), vector.macs[0]);
  crypto.installationVerifier.assertKeyVerifier({ orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId, storedVerifierBytes: verifier });
  verifier.fill(0);
  assert.equal(hex(keyVerifier({ orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId })), vector.macs[0]);

  const provider = crypto.identityCallback.providerSubjectLookup({ orgId: vector.orgId, issuer: vector.issuer, providerSubject: vector.providerSubject });
  assertNullFrozenKeys(provider as object, []);
  const providerMaterial = crypto.callbackMaterial.acceptProviderSubjectLookup(provider);
  assertNullFrozenKeys(providerMaterial, ["orgId", "issuer", "copyLookupBytes"]);
  assert.equal(providerMaterial.orgId, vector.orgId);
  assert.equal(providerMaterial.issuer, vector.issuer);
  const lookupA = providerMaterial.copyLookupBytes();
  const lookupB = providerMaterial.copyLookupBytes();
  assertStandaloneBytes(lookupA);
  assertStandaloneBytes(lookupB);
  assert.equal(hex(lookupA), vector.macs[1]);
  assert.notEqual(lookupA, lookupB);
  lookupA.fill(0);
  assert.equal(hex(lookupB), vector.macs[1]);

  const selector = crypto.request.sessionTokenSelector({ orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId, sessionCredential: vector.sessionCredential });
  assertNullFrozenKeys(selector as object, []);
  const selectorMaterial = crypto.requestMaterial.acceptSessionTokenSelector(selector);
  assertNullFrozenKeys(selectorMaterial, ["orgId", "applicationId", "installationId", "copyTokenDigestBytes"]);
  const selectorBytesA = selectorMaterial.copyTokenDigestBytes();
  const selectorBytesB = selectorMaterial.copyTokenDigestBytes();
  assertStandaloneBytes(selectorBytesA);
  assertStandaloneBytes(selectorBytesB);
  assert.notEqual(selectorBytesA, selectorBytesB);
  assert.equal(hex(selectorBytesA), vector.macs[2]);
  selectorBytesA.fill(0);
  assert.equal(hex(selectorBytesB), vector.macs[2]);
  assert.equal(crypto.request.assertCsrf({ orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId, authSessionId: vector.authSessionId, csrfCredential: vector.csrfCredential, storedCsrfDigestBytes: Buffer.from(vector.macs[3]!, "hex") }), undefined);
});

test("black-box production API reproduces all eight final HMACs", () => {
  for (const vector of VECTORS) {
    const crypto = freshFactory(vector.root);
    assert.equal(
      hex(crypto.installationPublisher.keyVerifier({ orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId })),
      vector.macs[0],
    );
    const provider = crypto.identityCallback.providerSubjectLookup({ orgId: vector.orgId, issuer: vector.issuer, providerSubject: vector.providerSubject });
    assert.equal(hex(crypto.callbackMaterial.acceptProviderSubjectLookup(provider).copyLookupBytes()), vector.macs[1]);
    const selector = crypto.request.sessionTokenSelector({
      orgId: vector.orgId,
      applicationId: vector.applicationId,
      installationId: vector.installationId,
      sessionCredential: vector.sessionCredential,
    });
    assert.equal(hex(crypto.requestMaterial.acceptSessionTokenSelector(selector).copyTokenDigestBytes()), vector.macs[2]);
    crypto.request.assertCsrf({
      orgId: vector.orgId,
      applicationId: vector.applicationId,
      installationId: vector.installationId,
      authSessionId: vector.authSessionId,
      csrfCredential: vector.csrfCredential,
      storedCsrfDigestBytes: Buffer.from(vector.macs[3]!, "hex"),
    });
  }
});

test("every root and namespace component is a load-bearing HMAC input", () => {
  const vector = VECTORS[0]!;
  const crypto = freshFactory(vector.root);
  const verifierInput = { orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId };
  const verifier = hex(crypto.installationPublisher.keyVerifier(verifierInput));
  for (const mutation of [
    { ...verifierInput, orgId: `${vector.orgId}-other` },
    { ...verifierInput, applicationId: `${vector.applicationId}-other` },
    { ...verifierInput, installationId: "ins_ZZZZZZZZZZZZZZZZZZZZZZ" },
  ]) {
    assert.notEqual(hex(crypto.installationPublisher.keyVerifier(mutation)), verifier);
  }
  assert.notEqual(
    hex(freshFactory(ROOT_B).installationPublisher.keyVerifier(verifierInput)),
    verifier,
  );

  const providerInput = { orgId: vector.orgId, issuer: vector.issuer, providerSubject: vector.providerSubject };
  const providerDigest = (input: typeof providerInput): string => {
    const token = crypto.identityCallback.providerSubjectLookup(input);
    return hex(crypto.callbackMaterial.acceptProviderSubjectLookup(token).copyLookupBytes());
  };
  const provider = providerDigest(providerInput);
  for (const mutation of [
    { ...providerInput, orgId: `${vector.orgId}-other` },
    { ...providerInput, issuer: `${vector.issuer}/other` },
    { ...providerInput, providerSubject: `${vector.providerSubject}-other` },
  ]) assert.notEqual(providerDigest(mutation), provider);

  const selectorInput = { ...verifierInput, sessionCredential: vector.sessionCredential };
  const selectorDigest = (input: typeof selectorInput): string => {
    const token = crypto.request.sessionTokenSelector(input);
    return hex(crypto.requestMaterial.acceptSessionTokenSelector(token).copyTokenDigestBytes());
  };
  const selector = selectorDigest(selectorInput);
  for (const mutation of [
    { ...selectorInput, orgId: `${vector.orgId}-other` },
    { ...selectorInput, applicationId: `${vector.applicationId}-other` },
    { ...selectorInput, installationId: "ins_ZZZZZZZZZZZZZZZZZZZZZZ" },
  ]) assert.notEqual(selectorDigest(mutation), selector);

  const csrfBase = {
    ...verifierInput,
    authSessionId: vector.authSessionId,
    csrfCredential: vector.csrfCredential,
    storedCsrfDigestBytes: Buffer.from(vector.macs[3]!, "hex"),
  };
  for (const mutation of [
    { ...csrfBase, orgId: `${vector.orgId}-other` },
    { ...csrfBase, applicationId: `${vector.applicationId}-other` },
    { ...csrfBase, installationId: "ins_ZZZZZZZZZZZZZZZZZZZZZZ" },
    { ...csrfBase, authSessionId: "was_ZZZZZZZZZZZZZZZZZZZZZZ" },
    { ...csrfBase, storedCsrfDigestBytes: Buffer.from(vector.macs[2]!, "hex") },
  ]) expectCryptoError(() => crypto.request.assertCsrf(mutation), "CSRF_MISMATCH", "#/csrfCredential");
  expectCryptoError(
    () => crypto.installationVerifier.assertKeyVerifier({ ...verifierInput, storedVerifierBytes: Buffer.from(vector.macs[1]!, "hex") }),
    "KEY_VERIFIER_MISMATCH",
    "#/storedVerifierBytes",
  );
});

test("token provenance is domain-, factory-, module-, and structure-bound without getters", async () => {
  const a = freshFactory();
  const b = freshFactory();
  const provider = a.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "i", providerSubject: "s" });
  const selector = a.request.sessionTokenSelector({ orgId: "o", applicationId: "a", installationId: INSTALL_A, sessionCredential: VECTORS[0]!.sessionCredential });
  const issued = a.identityCallback.issueWebAuthSession({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A });
  expectCryptoError(() => b.callbackMaterial.acceptProviderSubjectLookup(provider), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => b.callbackMaterial.acceptIssuedWebAuthSession(issued), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => b.requestMaterial.acceptSessionTokenSelector(selector), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.callbackMaterial.acceptIssuedWebAuthSession(provider), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.requestMaterial.acceptSessionTokenSelector(provider), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.callbackMaterial.acceptProviderSubjectLookup(selector), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.callbackMaterial.acceptProviderSubjectLookup({ ...provider }), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.callbackMaterial.acceptIssuedWebAuthSession({ ...issued }), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.requestMaterial.acceptSessionTokenSelector({ ...selector }), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.callbackMaterial.acceptProviderSubjectLookup(Object.create(provider)), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.callbackMaterial.acceptProviderSubjectLookup(new Proxy(provider as object, {})), "INVALID_CRYPTO_TOKEN", "#");
  let getterCalls = 0;
  const forged = Object.defineProperty({}, "orgId", { get() { getterCalls += 1; return "o"; } });
  expectCryptoError(() => a.callbackMaterial.acceptProviderSubjectLookup(forged), "INVALID_CRYPTO_TOKEN", "#");
  assert.equal(getterCalls, 0);

  const foreign = await import(`./identity-ingress-crypto-v2.ts?foreign=${Date.now()}`);
  const foreignFactory = foreign.createIdentityIngressCryptoV2(foreign.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex")));
  const foreignProvider = foreignFactory.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "i", providerSubject: "s" });
  const foreignSelector = foreignFactory.request.sessionTokenSelector({ orgId: "o", applicationId: "a", installationId: INSTALL_A, sessionCredential: VECTORS[0]!.sessionCredential });
  const foreignIssued = foreignFactory.identityCallback.issueWebAuthSession({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A });
  expectCryptoError(() => a.callbackMaterial.acceptProviderSubjectLookup(foreignProvider), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.requestMaterial.acceptSessionTokenSelector(foreignSelector), "INVALID_CRYPTO_TOKEN", "#");
  expectCryptoError(() => a.callbackMaterial.acceptIssuedWebAuthSession(foreignIssued), "INVALID_CRYPTO_TOKEN", "#");
  const foreignRoot = foreign.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex"));
  expectCryptoError(() => createIdentityIngressCryptoV2(foreignRoot), "INVALID_ROOT_KEY_TOKEN", "#");
});

test("operation records are exact data and field/error precedence is closed", () => {
  const crypto = freshFactory();
  const valid = { orgId: "o", applicationId: "a", installationId: INSTALL_A };
  for (const bad of [null, [], new Date(), new Proxy(valid, {}), { ...valid, extra: 1 }, { orgId: "o", applicationId: "a" }, Object.defineProperty({ applicationId: "a", installationId: INSTALL_A }, "orgId", { get() { throw new Error("getter ran"); }, enumerable: true })]) {
    expectCryptoError(() => crypto.installationPublisher.keyVerifier(bad), "INVALID_INPUT", "#");
  }
  expectCryptoError(() => crypto.installationPublisher.keyVerifier({ ...valid, [Symbol("extra")]: true }), "INVALID_INPUT", "#");
  expectCryptoError(
    () => crypto.installationPublisher.keyVerifier(Object.defineProperty({ applicationId: "a", installationId: INSTALL_A }, "orgId", { value: "o", enumerable: false })),
    "INVALID_INPUT",
    "#",
  );
  const nullPrototype = Object.assign(Object.create(null), valid);
  assert.equal(crypto.installationPublisher.keyVerifier(nullPrototype).length, 32);
  expectCryptoError(() => crypto.installationPublisher.keyVerifier({ ...valid, orgId: "" }), "INVALID_INPUT", "#/orgId");
  expectCryptoError(() => crypto.installationPublisher.keyVerifier({ ...valid, orgId: "\0" }), "INVALID_INPUT", "#/orgId");
  expectCryptoError(() => crypto.installationPublisher.keyVerifier({ ...valid, applicationId: "\ud800" }), "INVALID_INPUT", "#/applicationId");
  expectCryptoError(() => crypto.installationPublisher.keyVerifier({ ...valid, installationId: "ins_short" }), "INVALID_INPUT", "#/installationId");

  expectCryptoError(() => crypto.installationVerifier.assertKeyVerifier({ ...valid, storedVerifierBytes: new Uint8Array(31) }), "CORRUPT_STORED_CRYPTO", "#/storedVerifierBytes");
  expectCryptoError(() => crypto.installationVerifier.assertKeyVerifier({ ...valid, storedVerifierBytes: new Uint8Array(32) }), "KEY_VERIFIER_MISMATCH", "#/storedVerifierBytes");
  expectCryptoError(() => crypto.request.assertCsrf({ ...valid, authSessionId: AUTH_A, csrfCredential: "bad", storedCsrfDigestBytes: new Uint8Array(31) }), "CORRUPT_STORED_CRYPTO", "#/storedCsrfDigestBytes");
  expectCryptoError(() => crypto.request.assertCsrf({ ...valid, authSessionId: AUTH_A, csrfCredential: "bad", storedCsrfDigestBytes: new Uint8Array(32) }), "INVALID_CSRF_CREDENTIAL", "#/csrfCredential");
  expectCryptoError(() => crypto.installationPublisher.keyVerifier({ ...valid, keyId: "old" }), "INVALID_INPUT", "#");
});

test("field, retained-byte, credential, HMAC, and mismatch precedence is exact", () => {
  const crypto = freshFactory();
  const valid = { orgId: "o", applicationId: "a", installationId: INSTALL_A };
  expectCryptoError(
    () => crypto.installationVerifier.assertKeyVerifier({ orgId: "", applicationId: "", installationId: "bad", storedVerifierBytes: new Uint8Array(31) }),
    "INVALID_INPUT",
    "#/orgId",
  );
  expectCryptoError(
    () => crypto.installationVerifier.assertKeyVerifier({ orgId: "o", applicationId: "", installationId: "bad", storedVerifierBytes: new Uint8Array(31) }),
    "INVALID_INPUT",
    "#/applicationId",
  );
  expectCryptoError(
    () => crypto.installationVerifier.assertKeyVerifier({ orgId: "o", applicationId: "a", installationId: "bad", storedVerifierBytes: new Uint8Array(31) }),
    "INVALID_INPUT",
    "#/installationId",
  );
  expectCryptoError(
    () => crypto.identityCallback.providerSubjectLookup({ orgId: "", issuer: "", providerSubject: "" }),
    "INVALID_INPUT",
    "#/orgId",
  );
  expectCryptoError(
    () => crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "", providerSubject: "" }),
    "INVALID_INPUT",
    "#/issuer",
  );
  expectCryptoError(
    () => crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "i", providerSubject: "" }),
    "INVALID_INPUT",
    "#/providerSubject",
  );
  expectCryptoError(
    () => crypto.request.sessionTokenSelector({ orgId: "", applicationId: "", installationId: "bad", sessionCredential: "bad" }),
    "INVALID_INPUT",
    "#/orgId",
  );
  expectCryptoError(
    () => crypto.request.assertCsrf({ orgId: "", applicationId: "", installationId: "bad", authSessionId: "bad", csrfCredential: "bad", storedCsrfDigestBytes: new Uint8Array(31) }),
    "INVALID_INPUT",
    "#/orgId",
  );
  expectCryptoError(
    () => crypto.request.assertCsrf({ ...valid, authSessionId: "bad", csrfCredential: "bad", storedCsrfDigestBytes: new Uint8Array(31) }),
    "INVALID_INPUT",
    "#/authSessionId",
  );
  expectCryptoError(
    () => crypto.request.assertCsrf({ ...valid, authSessionId: AUTH_A, csrfCredential: "bad", storedCsrfDigestBytes: new Uint8Array(31) }),
    "CORRUPT_STORED_CRYPTO",
    "#/storedCsrfDigestBytes",
  );
  expectCryptoError(
    () => crypto.request.assertCsrf({ ...valid, authSessionId: AUTH_A, csrfCredential: "bad", storedCsrfDigestBytes: new Uint8Array(32) }),
    "INVALID_CSRF_CREDENTIAL",
    "#/csrfCredential",
  );
});

test("bounded scalar text accepts exact boundaries and rejects oversize before crypto", () => {
  const crypto = freshFactory();
  const nfc = crypto.installationPublisher.keyVerifier({ orgId: "é", applicationId: "a", installationId: INSTALL_A });
  const nfd = crypto.installationPublisher.keyVerifier({ orgId: "e\u0301", applicationId: "a", installationId: INSTALL_A });
  assert.notEqual(hex(nfc), hex(nfd));

  const fieldCases = [
    {
      path: "#/orgId",
      invoke: (value: string) => crypto.installationPublisher.keyVerifier({ orgId: value, applicationId: "a", installationId: INSTALL_A }),
    },
    {
      path: "#/applicationId",
      invoke: (value: string) => crypto.installationPublisher.keyVerifier({ orgId: "o", applicationId: value, installationId: INSTALL_A }),
    },
    {
      path: "#/issuer",
      invoke: (value: string) => crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: value, providerSubject: "s" }),
    },
    {
      path: "#/providerSubject",
      invoke: (value: string) => crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "i", providerSubject: value }),
    },
  ] as const;
  const validBoundaries = ["a", "a".repeat(1024), "é".repeat(512), "😀".repeat(256), "\uFEFF"];
  const invalidBoundaries = [
    "",
    "a".repeat(1025),
    "é".repeat(513),
    "😀".repeat(257),
    "a".repeat(1_000_000),
    "界".repeat(100_000),
    "😀".repeat(100_000),
    "\ud800",
    "\udc00",
    "\ud800a",
    "a\udc00",
    "x\0y",
  ];
  for (const fieldCase of fieldCases) {
    for (const value of validBoundaries) assert.ok(fieldCase.invoke(value));
    for (const value of invalidBoundaries) {
      expectCryptoError(() => fieldCase.invoke(value), "INVALID_INPUT", fieldCase.path);
    }
  }
});

test("both credential parsers reject every noncanonical alias before HMAC", { concurrency: false }, async () => {
  const cryptoNamespace = require("node:crypto") as MutableBuiltin;
  const nativeCreateHmac = cryptoNamespace.createHmac as typeof createHmac;
  let hmacCalls = 0;
  const module = await importWithBuiltinPatch("node:crypto", "createHmac", (...args: Parameters<typeof createHmac>) => {
    hmacCalls += 1;
    return Reflect.apply(nativeCreateHmac, cryptoNamespace, args);
  }, "credential-aliases");
  const crypto = module.createIdentityIngressCryptoV2(module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex")));
  const vector = VECTORS[0]!;
  const base = { orgId: vector.orgId, applicationId: vector.applicationId, installationId: vector.installationId };
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const aliases = (credential: string, prefixLength: number, wrongPrefix: string): readonly unknown[] => {
    const last = credential.at(-1)!;
    const alternatePadBits = alphabet[(alphabet.indexOf(last) + 1) % alphabet.length]!;
    return [
      null,
      new String(credential),
      credential.slice(0, -1),
      `${credential}A`,
      `${wrongPrefix}${credential.slice(prefixLength)}`,
      `${credential.slice(0, -1)}=`,
      `${credential.slice(0, 10)}+${credential.slice(11)}`,
      `${credential.slice(0, 10)}/${credential.slice(11)}`,
      `${credential.slice(0, 10)}%${credential.slice(11)}`,
      `${credential.slice(0, 10)} ${credential.slice(11)}`,
      `${credential.slice(0, 10)}\n${credential.slice(11)}`,
      `${credential.slice(0, 10)}\uFEFF${credential.slice(11)}`,
      ` ${credential}`,
      `${credential} `,
      `${credential.slice(0, -1)}${alternatePadBits}`,
    ];
  };
  const hmacBaseline = hmacCalls;
  const expectFreshError = (invoke: () => unknown, code: string, path: string): void => {
    assert.throws(
      invoke,
      (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === code && error.path === path,
    );
    assert.equal(hmacCalls, hmacBaseline);
  };
  for (const sessionCredential of aliases(vector.sessionCredential, 5, "WAS2_")) {
    expectFreshError(
      () => crypto.request.sessionTokenSelector({ ...base, sessionCredential }),
      "INVALID_SESSION_CREDENTIAL",
      "#/sessionCredential",
    );
  }
  for (const csrfCredential of aliases(vector.csrfCredential, 6, "CSRF2_")) {
    expectFreshError(
      () => crypto.request.assertCsrf({
        ...base,
        authSessionId: vector.authSessionId,
        csrfCredential,
        storedCsrfDigestBytes: Buffer.from(vector.macs[3]!, "hex"),
      }),
      "INVALID_CSRF_CREDENTIAL",
      "#/csrfCredential",
    );
  }
});

type MutableBuiltin = Record<string, unknown>;
const require = createRequire(import.meta.url);

interface BuiltinPatch {
  readonly builtin: "node:crypto" | "node:util";
  readonly property: string;
  readonly replacement: unknown;
}

async function importWithBuiltinPatches(
  patches: readonly BuiltinPatch[],
  tag: string,
): Promise<typeof cryptoSurface> {
  const saved: { namespace: MutableBuiltin; property: string; descriptor: PropertyDescriptor }[] = [];
  try {
    for (const patch of patches) {
      const namespace = require(patch.builtin) as MutableBuiltin;
      const descriptor = Object.getOwnPropertyDescriptor(namespace, patch.property);
      assert.ok(descriptor !== undefined);
      saved.push({ namespace, property: patch.property, descriptor });
      Object.defineProperty(namespace, patch.property, { ...descriptor, value: patch.replacement });
    }
    syncBuiltinESMExports();
    return await import(`./identity-ingress-crypto-v2.ts?${tag}=${Date.now()}-${Math.random()}`);
  } finally {
    for (let index = saved.length - 1; index >= 0; index -= 1) {
      const entry = saved[index]!;
      Object.defineProperty(entry.namespace, entry.property, entry.descriptor);
    }
    syncBuiltinESMExports();
  }
}

async function importWithBuiltinPatch(
  builtin: "node:crypto" | "node:util",
  property: string,
  replacement: unknown,
  tag: string,
): Promise<typeof cryptoSurface> {
  return importWithBuiltinPatches([{ builtin, property, replacement }], tag);
}

test("capture creates exactly one owned root copy and factory clears that exact copy", { concurrency: false }, async () => {
  const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype) as object;
  const setDescriptor = Object.getOwnPropertyDescriptor(typedArrayPrototype, "set");
  const fillDescriptor = Object.getOwnPropertyDescriptor(typedArrayPrototype, "fill");
  assert.ok(setDescriptor !== undefined && typeof setDescriptor.value === "function");
  assert.ok(fillDescriptor !== undefined && typeof fillDescriptor.value === "function");
  const nativeSet = setDescriptor.value as typeof Uint8Array.prototype.set;
  const nativeFill = fillDescriptor.value as typeof Uint8Array.prototype.fill;
  const copyTargets: Uint8Array[] = [];
  const clearedTargets: Uint8Array[] = [];
  try {
    Object.defineProperty(typedArrayPrototype, "set", {
      ...setDescriptor,
      value(this: Uint8Array, source: ArrayLike<number>, offset?: number) {
        copyTargets.push(this);
        return Reflect.apply(nativeSet, this, offset === undefined ? [source] : [source, offset]);
      },
    });
    Object.defineProperty(typedArrayPrototype, "fill", {
      ...fillDescriptor,
      value(this: Uint8Array, value: number, start?: number, end?: number) {
        const result = Reflect.apply(nativeFill, this, [value, start, end]);
        clearedTargets.push(this);
        return result;
      },
    });
    const module = await import(`./identity-ingress-crypto-v2.ts?owned-root=${Date.now()}-${Math.random()}`);
    const copiesBeforeCapture = copyTargets.length;
    const source = Buffer.from(ROOT_A, "hex");
    const token = module.captureIdentityIngressRootKeyV2(source);
    const captureCopies = copyTargets.slice(copiesBeforeCapture);
    assert.equal(captureCopies.length, 1);
    const ownedRoot = captureCopies[0]!;
    assert.notEqual(ownedRoot, source);
    assert.equal(hex(ownedRoot), ROOT_A);
    source.fill(0xff);
    module.createIdentityIngressCryptoV2(token);
    assert.ok(clearedTargets.includes(ownedRoot));
    assert.deepEqual([...ownedRoot], Array(32).fill(0));
  } finally {
    Object.defineProperty(typedArrayPrototype, "set", setDescriptor);
    Object.defineProperty(typedArrayPrototype, "fill", fillDescriptor);
  }
});

test("every reachable root, random, decoded-credential, and HMAC scratch is cleared", { concurrency: false }, async () => {
  const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype) as object;
  const setDescriptor = Object.getOwnPropertyDescriptor(typedArrayPrototype, "set");
  const fillDescriptor = Object.getOwnPropertyDescriptor(typedArrayPrototype, "fill");
  const bufferFromDescriptor = Object.getOwnPropertyDescriptor(Buffer, "from");
  const cryptoNamespace = require("node:crypto") as MutableBuiltin;
  const randomDescriptor = Object.getOwnPropertyDescriptor(cryptoNamespace, "randomBytes");
  const hmacProbe = createHmac("sha256", Buffer.alloc(0));
  const hmacPrototype = Object.getPrototypeOf(hmacProbe) as object;
  hmacProbe.digest();
  const digestDescriptor = Object.getOwnPropertyDescriptor(hmacPrototype, "digest");
  assert.ok(setDescriptor !== undefined && typeof setDescriptor.value === "function");
  assert.ok(fillDescriptor !== undefined && typeof fillDescriptor.value === "function");
  assert.ok(bufferFromDescriptor !== undefined && typeof bufferFromDescriptor.value === "function");
  assert.ok(randomDescriptor !== undefined && typeof randomDescriptor.value === "function");
  assert.ok(digestDescriptor !== undefined && typeof digestDescriptor.value === "function");
  const nativeSet = setDescriptor.value as typeof Uint8Array.prototype.set;
  const nativeFill = fillDescriptor.value as typeof Uint8Array.prototype.fill;
  const nativeBufferFrom = bufferFromDescriptor.value as typeof Buffer.from;
  const nativeDigest = digestDescriptor.value as typeof hmacProbe.digest;
  const copyTargets: Uint8Array[] = [];
  const fillTargets: Uint8Array[] = [];
  const decodedCredentials: Buffer[] = [];
  const nativeDigests: Buffer[] = [];
  const randomValues = [Buffer.from(TOKEN_A, "hex"), Buffer.from(CSRF_A, "hex")];
  let randomIndex = 0;
  let module: typeof cryptoSurface;
  try {
    Object.defineProperty(typedArrayPrototype, "set", {
      ...setDescriptor,
      value(this: Uint8Array, source: ArrayLike<number>, offset?: number) {
        copyTargets.push(this);
        return Reflect.apply(nativeSet, this, offset === undefined ? [source] : [source, offset]);
      },
    });
    Object.defineProperty(typedArrayPrototype, "fill", {
      ...fillDescriptor,
      value(this: Uint8Array, value: number, start?: number, end?: number) {
        const result = Reflect.apply(nativeFill, this, [value, start, end]);
        fillTargets.push(this);
        return result;
      },
    });
    Object.defineProperty(Buffer, "from", {
      ...bufferFromDescriptor,
      value(...args: unknown[]) {
        const result = Reflect.apply(nativeBufferFrom, Buffer, args) as Buffer;
        if (args[1] === "base64url") decodedCredentials.push(result);
        return result;
      },
    });
    Object.defineProperty(hmacPrototype, "digest", {
      ...digestDescriptor,
      value(this: object, ...args: unknown[]) {
        const result = Reflect.apply(nativeDigest, this, args) as Buffer;
        nativeDigests.push(result);
        return result;
      },
    });
    Object.defineProperty(cryptoNamespace, "randomBytes", {
      ...randomDescriptor,
      value(length: number) {
        assert.equal(length, 32);
        const result = randomValues[randomIndex];
        randomIndex += 1;
        if (result === undefined) throw new Error("unexpected random call");
        return result;
      },
    });
    syncBuiltinESMExports();
    module = await import(`./identity-ingress-crypto-v2.ts?clearing=${Date.now()}-${Math.random()}`);
  } finally {
    Object.defineProperty(typedArrayPrototype, "set", setDescriptor);
    Object.defineProperty(typedArrayPrototype, "fill", fillDescriptor);
    Object.defineProperty(Buffer, "from", bufferFromDescriptor);
    Object.defineProperty(hmacPrototype, "digest", digestDescriptor);
    Object.defineProperty(cryptoNamespace, "randomBytes", randomDescriptor);
    syncBuiltinESMExports();
  }

  const assertZero = (value: Uint8Array): void => assert.deepEqual([...value], Array(value.length).fill(0));
  const probeDigestCount = nativeDigests.length;
  const copiesBeforeRoot = copyTargets.length;
  const token = module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex"));
  const rootCopies = copyTargets.slice(copiesBeforeRoot);
  assert.equal(rootCopies.length, 1);
  const crypto = module.createIdentityIngressCryptoV2(token);
  assert.ok(fillTargets.includes(rootCopies[0]!));
  assertZero(rootCopies[0]!);

  let copyStart = copyTargets.length;
  let digestStart = nativeDigests.length;
  const verifier = crypto.installationPublisher.keyVerifier({ orgId: "o", applicationId: "a", installationId: INSTALL_A });
  const verifierCopies = copyTargets.slice(copyStart);
  assert.equal(verifierCopies.length, 2);
  assertZero(verifierCopies[0]!);
  assert.equal(verifierCopies[1], verifier);
  for (const digest of nativeDigests.slice(digestStart)) assertZero(digest);

  copyStart = copyTargets.length;
  digestStart = nativeDigests.length;
  crypto.installationVerifier.assertKeyVerifier({ orgId: "o", applicationId: "a", installationId: INSTALL_A, storedVerifierBytes: verifier });
  const verifierAssertionCopies = copyTargets.slice(copyStart);
  assert.equal(verifierAssertionCopies.length, 2);
  for (const scratch of verifierAssertionCopies) assertZero(scratch);
  for (const digest of nativeDigests.slice(digestStart)) assertZero(digest);

  copyStart = copyTargets.length;
  digestStart = nativeDigests.length;
  const issued = crypto.identityCallback.issueWebAuthSession({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A });
  assert.equal(randomIndex, 2);
  for (const scratch of randomValues) assertZero(scratch);
  assert.equal(copyTargets.slice(copyStart).length, 2);
  for (const digest of nativeDigests.slice(digestStart)) assertZero(digest);
  const issuedMaterial = crypto.callbackMaterial.acceptIssuedWebAuthSession(issued);

  const decodedBeforeSelector = decodedCredentials.length;
  copyStart = copyTargets.length;
  digestStart = nativeDigests.length;
  const selector = crypto.request.sessionTokenSelector({ orgId: "o", applicationId: "a", installationId: INSTALL_A, sessionCredential: issued.sessionCredential });
  assert.equal(decodedCredentials.length, decodedBeforeSelector + 1);
  assertZero(decodedCredentials.at(-1)!);
  assert.equal(copyTargets.slice(copyStart).length, 1);
  for (const digest of nativeDigests.slice(digestStart)) assertZero(digest);
  assert.equal(crypto.requestMaterial.acceptSessionTokenSelector(selector).copyTokenDigestBytes().length, 32);

  const storedCsrf = issuedMaterial.copyCsrfDigestBytes();
  const decodedBeforeCsrf = decodedCredentials.length;
  copyStart = copyTargets.length;
  digestStart = nativeDigests.length;
  crypto.request.assertCsrf({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A, csrfCredential: issued.csrfCredential, storedCsrfDigestBytes: storedCsrf });
  assert.equal(decodedCredentials.length, decodedBeforeCsrf + 1);
  assertZero(decodedCredentials.at(-1)!);
  const csrfAssertionCopies = copyTargets.slice(copyStart);
  assert.equal(csrfAssertionCopies.length, 2);
  for (const scratch of csrfAssertionCopies) assertZero(scratch);
  for (const digest of nativeDigests.slice(digestStart)) assertZero(digest);
  assert.ok(nativeDigests.length > probeDigestCount);
});

test("Object.prototype value pollution cannot turn accessors into data fields", { concurrency: false }, () => {
  const crypto = freshFactory();
  const previous = Object.getOwnPropertyDescriptor(Object.prototype, "value");
  let pollutionGetterCalls = 0;
  let callerGetterCalls = 0;
  const run = (descriptor: PropertyDescriptor): void => {
    try {
      Object.defineProperty(Object.prototype, "value", descriptor);
      const input = {
        applicationId: "a",
        installationId: INSTALL_A,
        get orgId() {
          callerGetterCalls += 1;
          return "o";
        },
      };
      expectCryptoError(() => crypto.installationPublisher.keyVerifier(input), "INVALID_INPUT", "#");
    } finally {
      if (previous === undefined) delete (Object.prototype as Record<string, unknown>).value;
      else Object.defineProperty(Object.prototype, "value", previous);
    }
  };
  run({
    configurable: true,
    get() {
      pollutionGetterCalls += 1;
      return "polluted";
    },
  });
  run({
    configurable: true,
    value: "polluted",
    writable: true,
  });
  assert.equal(pollutionGetterCalls, 0);
  assert.equal(callerGetterCalls, 0);
});

test("semantic errors survive Error/Object prototype descriptor pollution", { concurrency: false }, () => {
  const crypto = freshFactory();
  const previousName = Object.getOwnPropertyDescriptor(Error.prototype, "name");
  const previousCode = Object.getOwnPropertyDescriptor(Object.prototype, "code");
  const previousPath = Object.getOwnPropertyDescriptor(Object.prototype, "path");
  let setterCalls = 0;
  try {
    Object.defineProperty(Error.prototype, "name", {
      value: "polluted",
      configurable: true,
      enumerable: false,
      writable: false,
    });
    for (const key of ["code", "path"] as const) {
      Object.defineProperty(Object.prototype, key, {
        configurable: true,
        set() { setterCalls += 1; },
      });
    }
    let thrown: unknown;
    try {
      crypto.installationPublisher.keyVerifier({ orgId: "", applicationId: "a", installationId: INSTALL_A });
    } catch (error) {
      thrown = error;
    }
    assert.ok(thrown instanceof IdentityIngressCryptoV2Error);
    assert.equal(thrown.name, "IdentityIngressCryptoV2Error");
    assert.equal(thrown.code, "INVALID_INPUT");
    assert.equal(thrown.path, "#/orgId");
    assert.equal(setterCalls, 0);
    assert.deepEqual(Object.getOwnPropertyDescriptor(thrown, "name"), {
      value: "IdentityIngressCryptoV2Error",
      enumerable: false,
      writable: true,
      configurable: true,
    });
    assert.deepEqual(Object.getOwnPropertyDescriptor(thrown, "code"), {
      value: "INVALID_INPUT",
      enumerable: true,
      writable: true,
      configurable: true,
    });
    assert.deepEqual(Object.getOwnPropertyDescriptor(thrown, "path"), {
      value: "#/orgId",
      enumerable: true,
      writable: true,
      configurable: true,
    });
  } finally {
    if (previousName === undefined) delete (Error.prototype as unknown as Record<string, unknown>).name;
    else Object.defineProperty(Error.prototype, "name", previousName);
    for (const [key, descriptor] of [["code", previousCode], ["path", previousPath]] as const) {
      if (descriptor === undefined) delete (Object.prototype as Record<string, unknown>)[key];
      else Object.defineProperty(Object.prototype, key, descriptor);
    }
  }
});

test("every bounded field rejects huge ASCII/BMP/pairs and lone surrogates before its encoder or HMAC", { concurrency: false }, async () => {
  const utilNamespace = require("node:util") as MutableBuiltin;
  const cryptoNamespace = require("node:crypto") as MutableBuiltin;
  const NativeTextEncoder = utilNamespace.TextEncoder as typeof TextEncoder;
  const nativeEncode = NativeTextEncoder.prototype.encode;
  const nativeCreateHmac = cryptoNamespace.createHmac as typeof createHmac;
  let encodeCalls = 0;
  let hmacCalls = 0;
  class CountingTextEncoder {
    readonly delegate = new NativeTextEncoder();
    encode(input?: string): Uint8Array {
      encodeCalls += 1;
      return Reflect.apply(nativeEncode, this.delegate, [input]);
    }
  }
  const module = await importWithBuiltinPatches([
    { builtin: "node:util", property: "TextEncoder", replacement: CountingTextEncoder },
    { builtin: "node:crypto", property: "createHmac", replacement: (...args: Parameters<typeof createHmac>) => {
      hmacCalls += 1;
      return Reflect.apply(nativeCreateHmac, cryptoNamespace, args);
    } },
  ], "bounded");
  const crypto = module.createIdentityIngressCryptoV2(module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex")));
  const cases = [
    ["#/orgId", 0, (value: string) => crypto.installationPublisher.keyVerifier({ orgId: value, applicationId: "a", installationId: INSTALL_A })],
    ["#/applicationId", 1, (value: string) => crypto.installationPublisher.keyVerifier({ orgId: "o", applicationId: value, installationId: INSTALL_A })],
    ["#/issuer", 1, (value: string) => crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: value, providerSubject: "s" })],
    ["#/providerSubject", 2, (value: string) => crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "i", providerSubject: value })],
  ] as const;
  const rejected = [
    "x".repeat(1_000_000),
    "界".repeat(1024),
    "😀".repeat(257),
    "\ud800",
    "\udc00",
  ];
  for (const [path, precedingEncodes, invoke] of cases) {
    for (const value of rejected) {
      const encodesBefore = encodeCalls;
      const hmacsBefore = hmacCalls;
      assert.throws(
        () => invoke(value),
        (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === "INVALID_INPUT" && error.path === path,
      );
      assert.equal(encodeCalls, encodesBefore + precedingEncodes);
      assert.equal(hmacCalls, hmacsBefore);
    }
  }
});

test("deterministic pre-import CSPRNG proves two independent calls and issued vectors", { concurrency: false }, async () => {
  const returned = [Buffer.from(TOKEN_A, "hex"), Buffer.from(CSRF_A, "hex")];
  const lengths: number[] = [];
  const module = await importWithBuiltinPatch("node:crypto", "randomBytes", (length: number) => {
    lengths.push(length);
    const value = returned[lengths.length - 1];
    if (value === undefined) throw new Error("unexpected random call");
    return value;
  }, "random");
  const crypto = module.createIdentityIngressCryptoV2(module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex")));
  const issued = crypto.identityCallback.issueWebAuthSession({ orgId: "org-alpha", applicationId: "app-console", installationId: INSTALL_A, authSessionId: AUTH_A });
  assert.deepEqual(lengths, [32, 32]);
  assertNullFrozenKeys(issued as object, ["sessionCredential", "csrfCredential"]);
  assert.equal(issued.sessionCredential, VECTORS[0]!.sessionCredential);
  assert.equal(issued.csrfCredential, VECTORS[0]!.csrfCredential);
  assert.deepEqual(returned.map((value) => [...value]), [Array(32).fill(0), Array(32).fill(0)]);
  const material = crypto.callbackMaterial.acceptIssuedWebAuthSession(issued);
  assertNullFrozenKeys(material, ["orgId", "applicationId", "installationId", "authSessionId", "copyTokenDigestBytes", "copyCsrfDigestBytes"]);
  const tokenDigest = material.copyTokenDigestBytes();
  const csrfDigest = material.copyCsrfDigestBytes();
  assertStandaloneBytes(tokenDigest);
  assertStandaloneBytes(csrfDigest);
  assert.equal(hex(tokenDigest), VECTORS[0]!.macs[2]);
  assert.equal(hex(csrfDigest), VECTORS[0]!.macs[3]);
  assert.equal(JSON.stringify(issued), JSON.stringify({ sessionCredential: VECTORS[0]!.sessionCredential, csrfCredential: VECTORS[0]!.csrfCredential }));
});

test("native HKDF failure crosses unchanged and consumes the root token", { concurrency: false }, async () => {
  const failure = new Error("hkdf sentinel");
  const module = await importWithBuiltinPatch("node:crypto", "hkdfSync", () => { throw failure; }, "hkdf");
  const root = module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex"));
  assert.throws(() => module.createIdentityIngressCryptoV2(root), (error) => error === failure);
  assert.throws(() => module.createIdentityIngressCryptoV2(root), (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === "INVALID_ROOT_KEY_TOKEN");
});

test("HKDF failures on derivations two through four clear root and every prior derived output", { concurrency: false }, async () => {
  const cryptoNamespace = require("node:crypto") as MutableBuiltin;
  const nativeHkdfSync = cryptoNamespace.hkdfSync as (...args: unknown[]) => ArrayBuffer;
  for (const failureCall of [2, 3, 4]) {
    const failure = new Error(`hkdf sentinel ${failureCall}`);
    const roots: Uint8Array[] = [];
    const outputs: Uint8Array[] = [];
    let calls = 0;
    const module = await importWithBuiltinPatch("node:crypto", "hkdfSync", (...args: unknown[]) => {
      calls += 1;
      roots.push(args[1] as Uint8Array);
      if (calls === failureCall) throw failure;
      const output = Reflect.apply(nativeHkdfSync, cryptoNamespace, args);
      outputs.push(new Uint8Array(output));
      return output;
    }, `hkdf-${failureCall}`);
    const token = module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex"));
    assert.throws(() => module.createIdentityIngressCryptoV2(token), (error) => error === failure);
    assert.equal(calls, failureCall);
    assert.equal(outputs.length, failureCall - 1);
    for (const root of roots) assert.deepEqual([...root], Array(32).fill(0));
    for (const output of outputs) assert.deepEqual([...output], Array(32).fill(0));
    assert.throws(
      () => module.createIdentityIngressCryptoV2(token),
      (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === "INVALID_ROOT_KEY_TOKEN",
    );
  }
});

test("second CSPRNG failure returns no token and clears first owned scratch", { concurrency: false }, async () => {
  const first = Buffer.from(TOKEN_A, "hex");
  const failure = new Error("random sentinel");
  let calls = 0;
  const module = await importWithBuiltinPatch("node:crypto", "randomBytes", () => {
    calls += 1;
    if (calls === 1) return first;
    throw failure;
  }, "random-failure");
  const crypto = module.createIdentityIngressCryptoV2(module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex")));
  assert.throws(() => crypto.identityCallback.issueWebAuthSession({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A }), (error) => error === failure);
  assert.deepEqual([...first], Array(32).fill(0));
});

test("both verifier and CSRF comparisons dispatch constant-time equality exactly once after validation", { concurrency: false }, async () => {
  const cryptoNamespace = require("node:crypto") as MutableBuiltin;
  const nativeTimingSafeEqual = cryptoNamespace.timingSafeEqual as (left: Uint8Array, right: Uint8Array) => boolean;
  let comparisons = 0;
  const module = await importWithBuiltinPatch("node:crypto", "timingSafeEqual", (left: Uint8Array, right: Uint8Array) => {
    comparisons += 1;
    return Reflect.apply(nativeTimingSafeEqual, cryptoNamespace, [left, right]) as boolean;
  }, "constant-time");
  const crypto = module.createIdentityIngressCryptoV2(module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex")));
  const input = { orgId: "o", applicationId: "a", installationId: INSTALL_A };
  const verifier = crypto.installationPublisher.keyVerifier(input);
  assert.throws(
    () => crypto.installationVerifier.assertKeyVerifier({ ...input, storedVerifierBytes: new Uint8Array(31) }),
    (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === "CORRUPT_STORED_CRYPTO",
  );
  assert.equal(comparisons, 0);
  crypto.installationVerifier.assertKeyVerifier({ ...input, storedVerifierBytes: verifier });
  assert.equal(comparisons, 1);
  assert.throws(
    () => crypto.installationVerifier.assertKeyVerifier({ ...input, storedVerifierBytes: new Uint8Array(32) }),
    (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === "KEY_VERIFIER_MISMATCH",
  );
  assert.equal(comparisons, 2);

  comparisons = 0;
  const vector = VECTORS[0]!;
  const csrfInput = {
    orgId: vector.orgId,
    applicationId: vector.applicationId,
    installationId: vector.installationId,
    authSessionId: vector.authSessionId,
    csrfCredential: vector.csrfCredential,
  };
  assert.throws(
    () => crypto.request.assertCsrf({ ...csrfInput, storedCsrfDigestBytes: new Uint8Array(31) }),
    (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === "CORRUPT_STORED_CRYPTO",
  );
  assert.equal(comparisons, 0);
  crypto.request.assertCsrf({ ...csrfInput, storedCsrfDigestBytes: Buffer.from(vector.macs[3]!, "hex") });
  assert.equal(comparisons, 1);
  assert.throws(
    () => crypto.request.assertCsrf({ ...csrfInput, storedCsrfDigestBytes: new Uint8Array(32) }),
    (error: unknown) => error instanceof module.IdentityIngressCryptoV2Error && error.code === "CSRF_MISMATCH",
  );
  assert.equal(comparisons, 2);
});

test("native HMAC failure crosses unchanged, returns no issue token, and clears both random scratches", { concurrency: false }, async () => {
  const cryptoNamespace = require("node:crypto") as MutableBuiltin;
  const nativeCreateHmac = cryptoNamespace.createHmac as typeof createHmac;
  const randomValues = [Buffer.from(TOKEN_A, "hex"), Buffer.from(CSRF_A, "hex")];
  const failure = new Error("hmac sentinel");
  let hmacCalls = 0;
  let randomCalls = 0;
  const module = await importWithBuiltinPatches([
    { builtin: "node:crypto", property: "createHmac", replacement: (...args: Parameters<typeof createHmac>) => {
      hmacCalls += 1;
      if (hmacCalls > 1) throw failure;
      return Reflect.apply(nativeCreateHmac, cryptoNamespace, args);
    } },
    { builtin: "node:crypto", property: "randomBytes", replacement: (length: number) => {
      assert.equal(length, 32);
      const value = randomValues[randomCalls];
      randomCalls += 1;
      if (value === undefined) throw new Error("unexpected random call");
      return value;
    } },
  ], "hmac-failure");
  const crypto = module.createIdentityIngressCryptoV2(module.captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex")));
  assert.throws(
    () => crypto.identityCallback.issueWebAuthSession({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A }),
    (error) => error === failure,
  );
  assert.equal(randomCalls, 2);
  assert.deepEqual(randomValues.map((value) => [...value]), [Array(32).fill(0), Array(32).fill(0)]);
});

test("post-load hasOwn/Reflect/WeakMap-delete/WeakSet poison never dispatches", { concurrency: false }, () => {
  const nativeDefineProperty = Object.defineProperty;
  const nativeGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  const nativeReflectApply = Reflect.apply;
  const rootToken = captureIdentityIngressRootKeyV2(Buffer.from(ROOT_A, "hex"));
  const targets = [
    ["Object.prototype.hasOwnProperty", Object.prototype, "hasOwnProperty"],
    ["Reflect.apply", Reflect, "apply"],
    ["Reflect.construct", Reflect, "construct"],
    ["WeakMap.prototype.delete", WeakMap.prototype, "delete"],
    ["WeakSet.prototype.has", WeakSet.prototype, "has"],
    ["WeakSet.prototype.add", WeakSet.prototype, "add"],
  ] as const;
  const saved = targets.map(([label, owner, key]) => {
    const descriptor = nativeGetOwnPropertyDescriptor(owner, key);
    if (descriptor === undefined || typeof descriptor.value !== "function") throw new Error(`missing poison target: ${label}`);
    return { label, owner, key, descriptor };
  });
  const dispatched: string[] = [];
  let verifier: Uint8Array | undefined;
  let lookup: Uint8Array | undefined;
  try {
    for (const target of saved) {
      nativeReflectApply(nativeDefineProperty, Object, [target.owner, target.key, {
        ...target.descriptor,
        value: () => {
          dispatched.push(target.label);
          throw new Error(`poison dispatched: ${target.label}`);
        },
      }]);
    }
    const crypto = createIdentityIngressCryptoV2(rootToken);
    verifier = crypto.installationPublisher.keyVerifier({ orgId: "o", applicationId: "a", installationId: INSTALL_A });
    const provider = crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "i", providerSubject: "s" });
    lookup = crypto.callbackMaterial.acceptProviderSubjectLookup(provider).copyLookupBytes();
  } finally {
    for (let index = saved.length - 1; index >= 0; index -= 1) {
      const target = saved[index]!;
      nativeReflectApply(nativeDefineProperty, Object, [target.owner, target.key, target.descriptor]);
    }
  }
  assert.deepEqual(dispatched, []);
  assertStandaloneBytes(verifier!);
  assertStandaloneBytes(lookup!);
});

test("post-load public constructor and prototype mutation cannot alter captured framing or provenance", { concurrency: false }, () => {
  const crypto = freshFactory();
  const provider = crypto.identityCallback.providerSubjectLookup({ orgId: "o", issuer: "i", providerSubject: "s" });
  const nativeDefineProperty = Object.defineProperty;
  const nativeGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
  const cryptoNamespace = require("node:crypto") as MutableBuiltin;
  const utilNamespace = require("node:util") as MutableBuiltin;
  const hmacProbe = createHmac("sha256", Buffer.alloc(0));
  const hmacPrototype = Object.getPrototypeOf(hmacProbe) as object;
  hmacProbe.digest();
  const typedArrayPrototype = Object.getPrototypeOf(Uint8Array.prototype) as object;
  const mutations: { owner: object; key: PropertyKey; descriptor: PropertyDescriptor }[] = [];
  const patchValue = (owner: object, key: PropertyKey): void => {
    const descriptor = nativeGetOwnPropertyDescriptor(owner, key);
    if (descriptor === undefined || typeof descriptor.value !== "function") throw new Error(`missing test descriptor: ${String(key)}`);
    mutations.push({ owner, key, descriptor });
    Reflect.apply(nativeDefineProperty, Object, [owner, key, {
      ...descriptor,
      value: () => { throw new Error(`mutated public intrinsic was dispatched: ${String(key)}`); },
    }]);
  };
  const patchGetter = (owner: object, key: PropertyKey): void => {
    const descriptor = nativeGetOwnPropertyDescriptor(owner, key);
    if (descriptor?.get === undefined) throw new Error(`missing test getter: ${String(key)}`);
    mutations.push({ owner, key, descriptor });
    Reflect.apply(nativeDefineProperty, Object, [owner, key, {
      ...descriptor,
      get: () => { throw new Error(`mutated public intrinsic getter was dispatched: ${String(key)}`); },
    }]);
  };

  let verifier: Uint8Array | undefined;
  let lookup: Uint8Array | undefined;
  let selectorDigest: Uint8Array | undefined;
  const namespaceDescriptors = [
    [cryptoNamespace, "createHmac"],
    [cryptoNamespace, "hkdfSync"],
    [cryptoNamespace, "randomBytes"],
    [cryptoNamespace, "timingSafeEqual"],
    [utilNamespace, "TextEncoder"],
  ] as const;
  try {
    for (const [owner, key] of namespaceDescriptors) patchValue(owner, key);
    syncBuiltinESMExports();
    for (const [owner, key] of [
      [Object, "create"],
      [Object, "defineProperty"],
      [Object, "freeze"],
      [Object, "getOwnPropertyDescriptor"],
      [Object, "getPrototypeOf"],
      [Reflect, "ownKeys"],
      [WeakMap.prototype, "get"],
      [WeakMap.prototype, "set"],
      [typedArrayPrototype, "set"],
      [typedArrayPrototype, "fill"],
      [TextEncoder.prototype, "encode"],
      [Buffer, "from"],
      [Buffer.prototype, "toString"],
      [hmacPrototype, "update"],
      [hmacPrototype, "digest"],
    ] as const) patchValue(owner, key);
    for (const [owner, key] of [
      [typedArrayPrototype, "buffer"],
      [typedArrayPrototype, "byteOffset"],
      [typedArrayPrototype, "byteLength"],
      [ArrayBuffer.prototype, "byteLength"],
      [ArrayBuffer.prototype, "resizable"],
    ] as const) patchGetter(owner, key);

    verifier = crypto.installationPublisher.keyVerifier({ orgId: "o", applicationId: "a", installationId: INSTALL_A });
    lookup = crypto.callbackMaterial.acceptProviderSubjectLookup(provider).copyLookupBytes();
    const selector = crypto.request.sessionTokenSelector({ orgId: "o", applicationId: "a", installationId: INSTALL_A, sessionCredential: VECTORS[0]!.sessionCredential });
    selectorDigest = crypto.requestMaterial.acceptSessionTokenSelector(selector).copyTokenDigestBytes();
  } finally {
    for (let index = mutations.length - 1; index >= 0; index -= 1) {
      const mutation = mutations[index]!;
      Reflect.apply(nativeDefineProperty, Object, [mutation.owner, mutation.key, mutation.descriptor]);
    }
    syncBuiltinESMExports();
  }
  assert.equal(verifier?.length, 32);
  assert.equal(lookup?.length, 32);
  assert.equal(selectorDigest?.length, 32);
});

test("same-factory issuance, mismatch fences, and stored copies are isolated", () => {
  const crypto = freshFactory();
  const issued = crypto.identityCallback.issueWebAuthSession({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A });
  const issuedAgain = crypto.identityCallback.issueWebAuthSession({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A });
  assert.notEqual(issuedAgain.sessionCredential, issued.sessionCredential);
  assert.notEqual(issuedAgain.csrfCredential, issued.csrfCredential);
  const material = crypto.callbackMaterial.acceptIssuedWebAuthSession(issued);
  const storedCsrf = material.copyCsrfDigestBytes();
  crypto.request.assertCsrf({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A, csrfCredential: issued.csrfCredential, storedCsrfDigestBytes: storedCsrf });
  for (const mutation of [
    { orgId: "other", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A },
    { orgId: "o", applicationId: "other", installationId: INSTALL_A, authSessionId: AUTH_A },
    { orgId: "o", applicationId: "a", installationId: "ins_ZZZZZZZZZZZZZZZZZZZZZZ", authSessionId: AUTH_A },
    { orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: "was_ZZZZZZZZZZZZZZZZZZZZZZ" },
  ]) {
    expectCryptoError(() => crypto.request.assertCsrf({ ...mutation, csrfCredential: issued.csrfCredential, storedCsrfDigestBytes: storedCsrf }), "CSRF_MISMATCH", "#/csrfCredential");
  }
  storedCsrf.fill(0);
  assert.equal(hex(material.copyCsrfDigestBytes()).length, 64);
  expectCryptoError(
    () => crypto.request.sessionTokenSelector({ orgId: "o", applicationId: "a", installationId: INSTALL_A, sessionCredential: issued.csrfCredential }),
    "INVALID_SESSION_CREDENTIAL",
    "#/sessionCredential",
  );
  expectCryptoError(
    () => crypto.request.assertCsrf({ orgId: "o", applicationId: "a", installationId: INSTALL_A, authSessionId: AUTH_A, csrfCredential: issued.sessionCredential, storedCsrfDigestBytes: material.copyCsrfDigestBytes() }),
    "INVALID_CSRF_CREDENTIAL",
    "#/csrfCredential",
  );
});
