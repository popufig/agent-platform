import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import test from "node:test";

import {
  createRegistrySessionCreateHandleAuthorityV12,
  RegistryWriterErrorV12,
} from "./registry-admin-policy-v12.ts";

const text = (value: string): Uint8Array => Uint8Array.from(Buffer.from(value, "utf8"));
const u32 = (value: number): Uint8Array => Uint8Array.from([
  value >>> 24,
  value >>> 16,
  value >>> 8,
  value,
]);
const u64 = (value: bigint): Uint8Array => Uint8Array.from([
  Number((value >> 56n) & 0xffn), Number((value >> 48n) & 0xffn),
  Number((value >> 40n) & 0xffn), Number((value >> 32n) & 0xffn),
  Number((value >> 24n) & 0xffn), Number((value >> 16n) & 0xffn),
  Number((value >> 8n) & 0xffn), Number(value & 0xffn),
]);
const frameText = (value: string): Uint8Array => {
  const bytes = text(value);
  return Uint8Array.from([...u32(bytes.byteLength), ...bytes]);
};
const frameBytes = (value: Uint8Array): Uint8Array => Uint8Array.from([
  ...u32(value.byteLength), ...value,
]);
const optionalText = (value: string | null): Uint8Array => value === null
  ? Uint8Array.of(0)
  : Uint8Array.from([1, ...frameText(value)]);
const optionalU64 = (value: bigint | null): Uint8Array => value === null
  ? Uint8Array.of(0)
  : Uint8Array.from([1, ...u64(value)]);
const concat = (...parts: readonly Uint8Array[]): Uint8Array => Uint8Array.from(
  parts.flatMap((part) => [...part]),
);
const domain = (value: string): Uint8Array => concat(text(value), Uint8Array.of(0));
const record = (entries: readonly (readonly [string, unknown])[]): Readonly<Record<string, unknown>> => {
  const value = Object.create(null) as Record<string, unknown>;
  for (const [key, entry] of entries) {
    Object.defineProperty(value, key, {
      enumerable: true,
      configurable: false,
      writable: false,
      value: entry,
    });
  }
  return Object.freeze(value);
};
const replaceRecord = (
  base: Readonly<Record<string, unknown>>,
  overrides: Readonly<Record<string, unknown>>,
): Readonly<Record<string, unknown>> => record(
  Reflect.ownKeys(base).map((key) => {
    const name = String(key);
    return [name, Object.prototype.hasOwnProperty.call(overrides, name) ? overrides[name] : base[name]] as const;
  }),
);
const id = (prefix: string, fill: string): string => `${prefix}${fill.repeat(22)}`;

const installationId = id("ins_", "A");
const conversationId = id("cnv_", "B");
const agentId = id("agt_", "C");
const sessionId = id("ses_", "D");
const request = record([
  ["orgId", "org"], ["applicationId", "app"], ["installationId", installationId],
  ["authSessionId", id("was_", "E")], ["actorId", id("act_", "F")],
  ["providerIssuer", "issuer"], ["expiresAtMs", 5_000n],
]);
const sessionInput = record([
  ["conversationId", conversationId], ["agentId", agentId], ["title", "hello"],
]);
const configurationDigest = Uint8Array.from({ length: 32 }, (_, index) => index);
const resolvedBundleDigest = Uint8Array.from({ length: 32 }, (_, index) => 255 - index);
const requestCanonicalBytes = concat(
  domain("agent-platform/registry-request/create-session/v1"),
  frameText(conversationId), frameText(agentId), optionalText("hello"),
);
const factRouteTarget = concat(
  Uint8Array.of(0x0b), frameText(conversationId), frameText(agentId), frameText(sessionId),
  optionalText("hello"), u64(1n), frameBytes(configurationDigest), frameBytes(resolvedBundleDigest),
);
const factIdentityCanonicalBytes = concat(
  domain("agent-platform/registry-fact-identity/v1"),
  frameText("svc"), frameText("app"), frameText(installationId), frameText("SESSION_CREATE"),
  frameText("ACTOR"), frameText(""), frameText(id("act_", "F")),
  u64(1n), optionalU64(1n), optionalU64(1n), optionalU64(1n), optionalU64(null), optionalU64(null),
  frameBytes(factRouteTarget),
);
const requestDigest = new Uint8Array(
  createHash("sha256").update(requestCanonicalBytes).digest(),
);
const issueInput = record([
  ["request", request], ["servicePrincipalId", "svc"], ["input", sessionInput],
  ["operationId", id("rwo_", "G")], ["assertionId", id("asn_", "H")],
  ["auditEventId", id("aud_", "I")], ["sessionId", sessionId], ["traceId", id("trc_", "J")],
  ["matchedSubjectKind", "ACTOR"], ["matchedSubjectIssuer", ""],
  ["matchedSubjectId", id("act_", "F")], ["authorizationRevision", 1n],
  ["conversationRevision", 1n], ["conversationAgentRevision", 1n],
  ["interactionGrantRevision", 1n], ["configVersion", 1n],
  ["configurationDigest", configurationDigest], ["resolvedBundleDigest", resolvedBundleDigest],
  ["issuedAtMs", 1_000n], ["expiresAtMs", 2_000n],
]);

test("tag-0b authority issues and accepts one exact Session-create capability", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(
    Uint8Array.from({ length: 32 }, (_, index) => index + 1),
  );
  assert.equal(Object.isFrozen(authority), true);
  const prepared = authority.issue(issueInput as never);
  assert.equal(Object.isFrozen(prepared), true);
  const accepted = authority.accept(prepared.operationHandle, sessionInput as never);
  assert.equal(accepted.operation.action, "SESSION_CREATE");
  assert.equal(accepted.operation.factKind, "SESSION_BINDING");
  assert.equal(accepted.conversationId, conversationId);
  assert.equal(accepted.agentId, agentId);
  assert.equal(accepted.sessionId, sessionId);
  assert.equal(accepted.title, "hello");
  assert.equal(accepted.configVersion, 1n);
  assert.deepEqual(accepted.operation.factIdentityCanonicalBytes, factIdentityCanonicalBytes);
  assert.deepEqual(accepted.operation.requestCanonicalBytes, requestCanonicalBytes);
  assert.deepEqual(accepted.operation.requestDigest, requestDigest);
  assert.deepEqual(accepted.configurationDigest, configurationDigest);
  assert.deepEqual(accepted.resolvedBundleDigest, resolvedBundleDigest);
  accepted.configurationDigest[0] = 99;
  assert.equal((authority.accept(prepared.operationHandle, sessionInput as never)).configurationDigest[0], 0);
  const nullTitleInput = record([
    ["conversationId", conversationId], ["agentId", agentId], ["title", null],
  ]);
  const nullTitlePrepared = authority.issue(replaceRecord(issueInput, { input: nullTitleInput }) as never);
  assert.equal(authority.accept(nullTitlePrepared.operationHandle, nullTitleInput as never).title, null);
});

test("tag-0b authority rejects forged receivers and binds verifier to deployment scope", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32));
  assert.throws(() => authority.issue.call(Object.create(null), issueInput as never), TypeError);
  assert.throws(() => authority.accept.call(Object.create(null), "rwh1_invalid", sessionInput as never), TypeError);
  assert.throws(
    () => authority.accept("rwh1_invalid", sessionInput as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
  const verifier = authority.registryRequestVerifier("org", "app", installationId);
  assert.deepEqual(verifier, authority.registryRequestVerifier("org", "app", installationId));
  const otherOrg = authority.registryRequestVerifier("other-org", "app", installationId);
  const otherApplication = authority.registryRequestVerifier("org", "other-app", installationId);
  const otherInstallation = authority.registryRequestVerifier("org", "app", id("ins_", "Z"));
  assert.equal(verifier.byteLength, 32);
  assert.notDeepEqual(verifier, otherOrg);
  assert.notDeepEqual(verifier, otherApplication);
  assert.notDeepEqual(verifier, otherInstallation);
  const otherSecretVerifier = createRegistrySessionCreateHandleAuthorityV12(
    new Uint8Array(32).fill(1),
  ).registryRequestVerifier("org", "app", installationId);
  assert.notDeepEqual(verifier, otherSecretVerifier);
  const prepared = authority.issue(issueInput as never);
  const otherAuthority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32).fill(1));
  assert.throws(
    () => otherAuthority.accept(prepared.operationHandle, sessionInput as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
  assert.throws(
    () => authority.accept(prepared.operationHandle.slice(0, -1), sessionInput as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
});

test("tag-0b authority rejects rebinding a handle to a different Session-create input", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32));
  const prepared = authority.issue(issueInput as never);
  const reboundInput = record([
    ["conversationId", id("cnv_", "Z")], ["agentId", agentId], ["title", "hello"],
  ]);
  const reboundAgent = record([
    ["conversationId", conversationId], ["agentId", id("agt_", "Z")], ["title", "hello"],
  ]);
  const reboundTitle = record([
    ["conversationId", conversationId], ["agentId", agentId], ["title", "other"],
  ]);
  for (const input of [reboundInput, reboundAgent, reboundTitle]) {
    assert.throws(
      () => authority.accept(prepared.operationHandle, input as never),
      (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
    );
  }
});

test("tag-0b authority reports malformed issue input as the closed writer error", () => {
  const authority = createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32));
  assert.throws(
    () => authority.issue(record([["request", request]]) as never),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
});
