import assert from "node:assert/strict";
import test from "node:test";

import {
  createRegistryAdminPolicyAuthorityWiringV12,
  createRegistrySessionCreateHandleAuthorityV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryCreateSessionInputV12,
  type RegistrySessionCreateHandleIssueV12,
} from "./registry-admin-policy-v12.ts";

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, { value, enumerable: true });
  }
  return Object.freeze(result);
}

function id(prefix: string, character: string): string {
  return `${prefix}${character.repeat(22)}`;
}

const ROOT = new Uint8Array(32).fill(0x6d);
const REQUEST = exactRecord<RegistryAuthenticatedRequestContextV12>([
  ["orgId", "org-authority-wiring"],
  ["applicationId", "web-authority-wiring"],
  ["installationId", id("ins_", "I")],
  ["authSessionId", id("was_", "W")],
  ["actorId", id("act_", "A")],
  ["providerIssuer", "https://issuer.example"],
  ["expiresAtMs", 1_000n],
]);
const INPUT = exactRecord<RegistryCreateSessionInputV12>([
  ["conversationId", id("cnv_", "C")],
  ["agentId", id("agt_", "G")],
  ["title", "Shared B7"],
]);

function issueInput(): RegistrySessionCreateHandleIssueV12 {
  return exactRecord<RegistrySessionCreateHandleIssueV12>([
    ["request", REQUEST],
    ["servicePrincipalId", "registry-service"],
    ["input", INPUT],
    ["operationId", id("rwo_", "O")],
    ["assertionId", id("asn_", "N")],
    ["auditEventId", id("aud_", "D")],
    ["sessionId", id("ses_", "S")],
    ["traceId", id("trc_", "T")],
    ["matchedSubjectKind", "ROLE"],
    ["matchedSubjectIssuer", REQUEST.providerIssuer],
    ["matchedSubjectId", "registry-admin"],
    ["authorizationRevision", 1n],
    ["conversationRevision", 1n],
    ["conversationAgentRevision", 1n],
    ["interactionGrantRevision", 1n],
    ["configVersion", 1n],
    ["configurationDigest", new Uint8Array(32).fill(0x11)],
    ["resolvedBundleDigest", new Uint8Array(32).fill(0x22)],
    ["issuedAtMs", 1n],
    ["expiresAtMs", 100n],
  ]);
}

test("production authority wiring shares one B7 instance and keeps every route fixed", () => {
  const wiring = createRegistryAdminPolicyAuthorityWiringV12(ROOT);
  assert.equal(Object.getPrototypeOf(wiring), null);
  assert.equal(Object.isFrozen(wiring), true);
  assert.deepEqual(Reflect.ownKeys(wiring), [
    "publishAgentConfigurationIssuer",
    "publishToolManifestIssuer",
    "publishSkillVersionIssuer",
    "createConversationIssuer",
    "setConversationStatusIssuer",
    "setConversationAgentIssuer",
    "setInteractionGrantIssuer",
    "writeHandleAcceptor",
    "actorFactIntegrity",
    "sessionCreateHandleAuthority",
    "createAgentWriter",
    "createPolicyGrantWriter",
  ]);
  assert.equal(new Set([
    wiring.publishAgentConfigurationIssuer,
    wiring.publishToolManifestIssuer,
    wiring.publishSkillVersionIssuer,
    wiring.createConversationIssuer,
    wiring.setConversationStatusIssuer,
    wiring.setConversationAgentIssuer,
    wiring.setInteractionGrantIssuer,
  ]).size, 7);

  const prepared = wiring.sessionCreateHandleAuthority.issue(issueInput());
  const accepted = wiring.sessionCreateHandleAuthority.accept(
    prepared.operationHandle,
    INPUT,
  );
  assert.doesNotThrow(() =>
    wiring.actorFactIntegrity.assertExactActorFact(accepted.operation)
  );

  const foreign = createRegistrySessionCreateHandleAuthorityV12(ROOT);
  const foreignPrepared = foreign.issue(issueInput());
  const foreignAccepted = foreign.accept(foreignPrepared.operationHandle, INPUT);
  assert.throws(
    () => wiring.actorFactIntegrity.assertExactActorFact(foreignAccepted.operation),
    /not minted by this Registry authority/,
  );
});

test("authority wiring builders and integrity port reject detached and proxy receivers", () => {
  const wiring = createRegistryAdminPolicyAuthorityWiringV12(ROOT);
  const createAgentWriter = wiring.createAgentWriter;
  assert.throws(
    () => createAgentWriter({} as never),
    /invalid Registry authority wiring receiver/,
  );
  assert.throws(
    () => createAgentWriter.call(new Proxy(wiring, {}), {} as never),
    /invalid Registry authority wiring receiver/,
  );
  const assertFact = wiring.actorFactIntegrity.assertExactActorFact;
  assert.throws(
    () => assertFact({} as never),
    /invalid Registry Actor-fact integrity receiver/,
  );
});
