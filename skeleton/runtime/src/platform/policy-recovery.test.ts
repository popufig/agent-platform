import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { prepareExistingRegistryTestDatabase } from "./registry-test-support.ts";
import {
  RegistryError,
  openPlatformAdministrationControlPlane,
  openPlatformWebIdentityCallbackControlPlane,
  openPlatformWebControlPlane,
  type OperationAttribution,
} from "./registry.ts";
import { createVerifiedWebIdentityPair } from "./verified-web-identity.ts";
import { createVerifiedWebInteractionPair } from "./verified-web-interaction.ts";

const ORG_ID = "org_policy_recovery";
const SERVICE_ID = "service_policy_controller";
const IDENTITY_KEY = Buffer.alloc(32, 0x31);
const ADMINISTRATION_SECRET = Buffer.alloc(32, 0x32);

function operation(traceId: string, orgId = ORG_ID, actorId = SERVICE_ID): OperationAttribution {
  return { orgId, actorId, traceId };
}

function expectCode(code: RegistryError["code"]): (error: unknown) => boolean {
  return (error: unknown): boolean => error instanceof RegistryError && error.code === code;
}

test("exact policy reads recover CAS state after lost responses and process restart", async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-policy-recovery-"));
  const databasePath = nodePath.join(directory, "control-plane.sqlite");
  prepareExistingRegistryTestDatabase(databasePath);
  const now = Date.now();
  const identityPair = createVerifiedWebIdentityPair(
    {
      async verify() {
        return {
          issuer: "https://identity.policy-recovery.internal",
          subject: crypto.randomUUID(),
          groups: ["engineering"],
          roles: ["operator"],
          providerIssuedAtMs: now,
          providerExpiresAtMs: now + 60_000,
        };
      },
    },
    { maxIdentityTtlMs: 60_000, clock: () => now },
  );
  const interactionPair = createVerifiedWebInteractionPair({
    verify(evidence: { readonly applicationId: string; readonly conversationId: string }) {
      return evidence;
    },
  });
  let administrationOwner = openPlatformAdministrationControlPlane(databasePath, {
    identitySubjectHmacKey: IDENTITY_KEY,
    administrationSecret: ADMINISTRATION_SECRET,
    orgId: ORG_ID,
    serviceId: SERVICE_ID,
  });
  const identityCallbackOwner = openPlatformWebIdentityCallbackControlPlane(databasePath, {
    identityAcceptor: identityPair.acceptor,
    identitySubjectHmacKey: IDENTITY_KEY,
    administrationSecret: ADMINISTRATION_SECRET,
    orgId: ORG_ID,
    serviceId: SERVICE_ID,
  });
  let webOwner = openPlatformWebControlPlane(databasePath, {
    interactionAcceptor: interactionPair.acceptor,
  });

  try {
    const identity = await identityPair.issuer.verify(undefined);
    const actor = identityCallbackOwner.identityCallback.provisionActorIdentity(
      operation("trace-provision-actor"),
      identity,
    );
    const auth = identityCallbackOwner.identityCallback.issueWebAuthSession(
      operation("trace-issue-auth"),
      identity,
    );
    const actorSubject = { kind: "ACTOR" as const, id: actor.actorId };

    assert.equal(
      administrationOwner.administration.getOrganizationAgentCreateGrant({ subject: actorSubject }),
      null,
    );
    administrationOwner.administration.setOrganizationAgentCreateGrant(
      operation("trace-org-grant-v1"),
      { subject: actorSubject, granted: true, expectedRowVersion: 0 },
    );
    const orgGrantV1 = administrationOwner.administration.getOrganizationAgentCreateGrant({
      subject: actorSubject,
    });
    assert.equal(orgGrantV1?.status, "ACTIVE");
    assert.equal(orgGrantV1?.rowVersion, 1);
    assert.equal(orgGrantV1?.updatedTraceId, "trace-org-grant-v1");
    assert.deepEqual(orgGrantV1?.subject, actorSubject);
    assert.ok(Object.isFrozen(orgGrantV1));
    assert.ok(Object.isFrozen(orgGrantV1?.subject));

    const agent = webOwner.web.createAgent(auth.credential, { displayName: "Policy recovery Agent" }).value;

    const rawIdentityCaps = new DatabaseSync(databasePath);
    try {
      assert.throws(
        () => rawIdentityCaps.prepare(
          `INSERT INTO web_auth_sessions
             (org_id, auth_session_id, token_digest, actor_id, issuer,
              verified_at_ms, expires_at_ms, created_by_service_id, created_trace_id,
              created_at_ms, revoked_by_service_id, revoked_trace_id, revoked_at_ms)
           SELECT org_id, ?, ?, actor_id, issuer,
                  verified_at_ms, verified_at_ms + 900001,
                  created_by_service_id, created_trace_id, created_at_ms,
                  NULL, NULL, NULL
           FROM web_auth_sessions WHERE org_id = ? AND auth_session_id = ?`,
        ).run(
          `was_${"X".repeat(22)}`,
          "a".repeat(64),
          ORG_ID,
          auth.authSessionId,
        ),
        /check constraint/i,
      );
      assert.throws(
        () => rawIdentityCaps.prepare(
          `INSERT INTO platform_actor_assertions
             (assertion_id, org_id, actor_id, auth_session_id, action,
              application_id, conversation_id, agent_id, session_id,
              matched_subject_kind, matched_subject_issuer, matched_subject_id,
              conversation_row_version, allowlist_row_version, grant_row_version,
              trace_id, identity_expires_at_ms, created_at_ms)
           SELECT ?, org_id, actor_id, auth_session_id, action,
                  application_id, conversation_id, agent_id, session_id,
                  matched_subject_kind, matched_subject_issuer, matched_subject_id,
                  conversation_row_version, allowlist_row_version, grant_row_version,
                  trace_id, created_at_ms + 900001, created_at_ms
           FROM platform_actor_assertions
           WHERE org_id = ? AND action = 'AGENT_CREATE'`,
        ).run(`asn_${"X".repeat(22)}`, ORG_ID),
        /check constraint/i,
      );
    } finally {
      rawIdentityCaps.close();
    }
    const applicationId = "web-policy-recovery";
    const conversationId = "conversation-policy-recovery";
    const conversationKey = { applicationId, conversationId };
    const allowlistKey = { ...conversationKey, agentId: agent.agentId };

    assert.equal(administrationOwner.administration.getWebConversationPolicy(conversationKey), null);
    assert.equal(administrationOwner.administration.getConversationAgentAllowlist(allowlistKey), null);
    administrationOwner.administration.provisionWebConversation(
      operation("trace-conversation-v1"),
      { ...conversationKey, active: true, expectedRowVersion: 0 },
    );
    administrationOwner.administration.setConversationAgentAllowlist(
      operation("trace-allowlist-v1"),
      { ...allowlistKey, allowed: true, expectedRowVersion: 0 },
    );
    administrationOwner.administration.setInteractionActionGrant(
      operation("trace-message-grant-v1"),
      {
        ...allowlistKey,
        action: "SESSION_MESSAGE",
        subject: actorSubject,
        granted: true,
        expectedRowVersion: 0,
      },
    );
    administrationOwner.administration.setInteractionActionGrant(
      operation("trace-open-group-v1"),
      {
        ...allowlistKey,
        action: "SESSION_OPEN",
        subject: { kind: "GROUP", issuer: identity.issuer, id: "engineering" },
        granted: true,
        expectedRowVersion: 0,
      },
    );
    administrationOwner.administration.setAgentAdministrationGrant(
      operation("trace-config-grant-v1"),
      {
        agentId: agent.agentId,
        action: "CONFIG_PUBLISH",
        subject: { kind: "ROLE", issuer: identity.issuer, id: "operator" },
        granted: true,
        expectedRowVersion: 0,
      },
    );

    const conversationV1 = administrationOwner.administration.getWebConversationPolicy(conversationKey);
    const allowlistV1 = administrationOwner.administration.getConversationAgentAllowlist(allowlistKey);
    const messageV1 = administrationOwner.administration.getInteractionActionGrant({
      ...allowlistKey,
      action: "SESSION_MESSAGE",
      subject: actorSubject,
    });
    const openGroupV1 = administrationOwner.administration.getInteractionActionGrant({
      ...allowlistKey,
      action: "SESSION_OPEN",
      subject: { kind: "GROUP", issuer: identity.issuer, id: "engineering" },
    });
    const configGrantV1 = administrationOwner.administration.getAgentAdministrationGrant({
      agentId: agent.agentId,
      action: "CONFIG_PUBLISH",
      subject: { kind: "ROLE", issuer: identity.issuer, id: "operator" },
    });
    assert.equal(conversationV1?.status, "ACTIVE");
    assert.equal(allowlistV1?.status, "ACTIVE");
    assert.equal(messageV1?.status, "ACTIVE");
    assert.deepEqual(openGroupV1?.subject, {
      kind: "GROUP",
      issuer: identity.issuer,
      id: "engineering",
    });
    assert.deepEqual(configGrantV1?.subject, {
      kind: "ROLE",
      issuer: identity.issuer,
      id: "operator",
    });
    assert.ok(Object.isFrozen(messageV1));
    assert.ok(Object.isFrozen(messageV1?.subject));

    administrationOwner.administration.setInteractionActionGrant(
      operation("trace-message-grant-v2"),
      {
        ...allowlistKey,
        action: "SESSION_MESSAGE",
        subject: actorSubject,
        granted: false,
        expectedRowVersion: 1,
      },
    );
    administrationOwner.administration.setConversationAgentAllowlist(
      operation("trace-allowlist-v2"),
      { ...allowlistKey, allowed: false, expectedRowVersion: 1 },
    );
    administrationOwner.administration.provisionWebConversation(
      operation("trace-conversation-v2"),
      { ...conversationKey, active: false, expectedRowVersion: 1 },
    );
    administrationOwner.administration.setOrganizationAgentCreateGrant(
      operation("trace-org-grant-v2"),
      { subject: actorSubject, granted: false, expectedRowVersion: 1 },
    );
    administrationOwner.administration.setAgentAdministrationGrant(
      operation("trace-config-grant-v2"),
      {
        agentId: agent.agentId,
        action: "CONFIG_PUBLISH",
        subject: { kind: "ROLE", issuer: identity.issuer, id: "operator" },
        granted: false,
        expectedRowVersion: 1,
      },
    );

    webOwner.close();
    administrationOwner.close();
    administrationOwner = openPlatformAdministrationControlPlane(databasePath, {
      identitySubjectHmacKey: IDENTITY_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: ORG_ID,
      serviceId: SERVICE_ID,
    });
    webOwner = openPlatformWebControlPlane(databasePath, {
      interactionAcceptor: interactionPair.acceptor,
    });

    const recoveredConversation = administrationOwner.administration.getWebConversationPolicy(conversationKey);
    const recoveredAllowlist = administrationOwner.administration.getConversationAgentAllowlist(allowlistKey);
    const recoveredMessage = administrationOwner.administration.getInteractionActionGrant({
      ...allowlistKey,
      action: "SESSION_MESSAGE",
      subject: actorSubject,
    });
    const recoveredOrgGrant = administrationOwner.administration.getOrganizationAgentCreateGrant({
      subject: actorSubject,
    });
    const recoveredAgentGrant = administrationOwner.administration.getAgentAdministrationGrant({
      agentId: agent.agentId,
      action: "CONFIG_PUBLISH",
      subject: { kind: "ROLE", issuer: identity.issuer, id: "operator" },
    });
    for (const record of [
      recoveredConversation,
      recoveredAllowlist,
      recoveredMessage,
      recoveredOrgGrant,
      recoveredAgentGrant,
    ]) {
      assert.equal(record?.status, "REVOKED");
      assert.equal(record?.rowVersion, 2);
    }
    assert.equal(recoveredMessage?.updatedTraceId, "trace-message-grant-v2");
    assert.equal(
      administrationOwner.administration.getInteractionActionGrant({
        ...allowlistKey,
        action: "SESSION_OPEN",
        subject: { kind: "GROUP", issuer: identity.issuer, id: "engineering" },
      })?.status,
      "ACTIVE",
      "a child row remains exactly readable after its parent policy is revoked",
    );

    assert.throws(
      () => administrationOwner.administration.provisionWebConversation(
        operation("trace-stale-conversation"),
        { ...conversationKey, active: true, expectedRowVersion: 1 },
      ),
      expectCode("REVISION_CONFLICT"),
    );
    const recoveredVersion = recoveredConversation?.rowVersion;
    assert.equal(recoveredVersion, 2);
    administrationOwner.administration.provisionWebConversation(
      operation("trace-conversation-v3"),
      { ...conversationKey, active: true, expectedRowVersion: recoveredVersion },
    );
    assert.equal(
      administrationOwner.administration.getWebConversationPolicy(conversationKey)?.rowVersion,
      3,
    );

    const otherOrg = openPlatformAdministrationControlPlane(databasePath, {
      identitySubjectHmacKey: IDENTITY_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: "org_policy_recovery_other",
      serviceId: "service_policy_controller_other",
    });
    try {
      assert.equal(otherOrg.administration.getWebConversationPolicy(conversationKey), null);
      assert.equal(otherOrg.administration.getConversationAgentAllowlist(allowlistKey), null);
      assert.equal(
        otherOrg.administration.getOrganizationAgentCreateGrant({ subject: actorSubject }),
        null,
      );
    } finally {
      otherOrg.close();
    }

    assert.equal("getWebConversationPolicy" in webOwner.web, false);
    assert.equal("getInteractionActionGrant" in webOwner.web, false);
    assert.throws(
      () => administrationOwner.administration.getInteractionActionGrant({
        ...allowlistKey,
        action: "SESSION_MESSAGE",
        subject: { kind: "ACTOR", id: actor.actorId, issuer: identity.issuer },
      }),
      expectCode("INVALID_ARGUMENT"),
    );
  } finally {
    webOwner.close();
    identityCallbackOwner.close();
    administrationOwner.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
