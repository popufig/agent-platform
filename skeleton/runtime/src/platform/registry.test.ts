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
  type ActorId,
  type OperationAttribution,
  type PlatformAdministrationControlPlane,
  type PlatformWebIdentityCallbackControlPlane,
  type PlatformWebControlPlane,
  type WebAuthCredential,
} from "./registry.ts";
import {
  createVerifiedWebIdentityPair,
  type TrustedWebIdentityClaims,
} from "./verified-web-identity.ts";
import { createVerifiedWebInteractionPair } from "./verified-web-interaction.ts";

type AssertNever<T extends never> = T;
type AdministrationIdentityCapabilityMustRemainAbsent = AssertNever<Extract<
  keyof PlatformAdministrationControlPlane,
  "provisionActorIdentity" | "issueWebAuthSession"
>>;
type IdentityCallbackCapabilityMustRemainNarrow = AssertNever<Exclude<
  keyof PlatformWebIdentityCallbackControlPlane,
  "provisionActorIdentity" | "issueWebAuthSession"
>>;

const ACTOR: OperationAttribution = {
  orgId: "org_internal_alpha",
  actorId: "actor_alice",
  traceId: "trace_registry_test",
};
const IDENTITY_SUBJECT_HMAC_KEY = Buffer.alloc(32, 0x41);
const ADMINISTRATION_SECRET = Buffer.alloc(32, 0x51);
const IDENTITY_PAIR = createVerifiedWebIdentityPair<TrustedWebIdentityClaims>(
  { async verify(evidence) { return evidence; } },
  { maxIdentityTtlMs: 30_000 },
);
const INTERACTION_PAIR = createVerifiedWebInteractionPair<{
  readonly applicationId: string;
  readonly conversationId: string;
}>({
  verify(evidence) {
    return evidence;
  },
});

function prepareRegistryDatabase(databasePath: string): void {
  prepareExistingRegistryTestDatabase(databasePath);
}

function interactionContext(applicationId: string, conversationId: string) {
  return INTERACTION_PAIR.issuer.verify({ applicationId, conversationId });
}

function alphaConfiguration(
  prompt: string,
  builtins: readonly ("read" | "write" | "bash")[] = ["read", "write", "bash"],
) {
  return {
    prompt,
    tools: { builtins, manifests: [] },
    skills: [],
    policy: {
      tenantNetworkEgress: "none",
      credentialProjection: "none",
      privilegedExternalEffects: "none",
      agentInvocation: "none",
    },
  };
}

interface TestControlPlane {
  readonly web: PlatformWebControlPlane;
  readonly administration: PlatformAdministrationControlPlane;
  readonly identityCallback: PlatformWebIdentityCallbackControlPlane;
  close(): void;
}

function openTestControlPlane(
  databasePath: string,
  authority: OperationAttribution = ACTOR,
): TestControlPlane {
  const administration = openPlatformAdministrationControlPlane(databasePath, {
    identitySubjectHmacKey: IDENTITY_SUBJECT_HMAC_KEY,
    administrationSecret: ADMINISTRATION_SECRET,
    orgId: authority.orgId,
    serviceId: authority.actorId,
  });
  let identityCallback;
  try {
    identityCallback = openPlatformWebIdentityCallbackControlPlane(databasePath, {
      identityAcceptor: IDENTITY_PAIR.acceptor,
      identitySubjectHmacKey: IDENTITY_SUBJECT_HMAC_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: authority.orgId,
      serviceId: authority.actorId,
    });
  } catch (error) {
    administration.close();
    throw error;
  }
  let web;
  try {
    web = openPlatformWebControlPlane(databasePath, {
      interactionAcceptor: INTERACTION_PAIR.acceptor,
    });
  } catch (error) {
    identityCallback.close();
    administration.close();
    throw error;
  }
  return Object.freeze({
    web: web.web,
    administration: administration.administration,
    identityCallback: identityCallback.identityCallback,
    close() {
      web.close();
      identityCallback.close();
      administration.close();
    },
  });
}

function testAdapter(
  controlPlane: TestControlPlane,
  actorId: ActorId,
  credential: WebAuthCredential,
  options: { readonly policyAlreadyProvisioned?: boolean } = {},
) {
  const { administration, web } = controlPlane;
  const provisioned = new Set<string>();
  const once = (key: string, operation: () => void): void => {
    if (options.policyAlreadyProvisioned || provisioned.has(key)) return;
    operation();
    provisioned.add(key);
  };
  const conversation = (agentId: string) => {
    const applicationId = "registry-test";
    const conversationId = `conversation-${agentId}`;
    return {
      applicationId,
      conversationId,
      interaction: interactionContext(applicationId, conversationId),
      agentId,
    };
  };
  const grantInteraction = (agentId: string, action: "SESSION_CREATE" | "SESSION_ARCHIVE") => {
    const scope = conversation(agentId);
    once(`conversation:${agentId}`, () => {
      administration.provisionWebConversation(ACTOR, {
        ...scope,
        active: true,
        expectedRowVersion: 0,
      });
      administration.setConversationAgentAllowlist(ACTOR, {
        ...scope,
        allowed: true,
        expectedRowVersion: 0,
      });
    });
    once(`interaction:${agentId}:${action}`, () => administration.setInteractionActionGrant(ACTOR, {
      ...scope,
      action,
      subject: { kind: "ACTOR", id: actorId },
      granted: true,
      expectedRowVersion: 0,
    }));
    return scope;
  };
  return {
    createAgent(_actor: OperationAttribution, input: { readonly displayName: string }) {
      once("admin:agent-create", () => administration.setOrganizationAgentCreateGrant(ACTOR, {
        subject: { kind: "ACTOR", id: actorId },
        granted: true,
        expectedRowVersion: 0,
      }));
      return web.createAgent(credential, input).value;
    },
    publishConfiguration(
      _actor: OperationAttribution,
      agentId: string,
      input: { readonly expectedAgentRowVersion: number; readonly schemaVersion: number; readonly configuration: unknown },
    ) {
      once(`admin:${agentId}:CONFIG_PUBLISH`, () => administration.setAgentAdministrationGrant(ACTOR, {
        agentId,
        action: "CONFIG_PUBLISH",
        subject: { kind: "ACTOR", id: actorId },
        granted: true,
        expectedRowVersion: 0,
      }));
      return web.publishConfiguration(credential, agentId, input).value;
    },
    rollbackConfiguration(
      _actor: OperationAttribution,
      agentId: string,
      input: { readonly targetVersion: number; readonly expectedAgentRowVersion: number },
    ) {
      once(`admin:${agentId}:CONFIG_ROLLBACK`, () => administration.setAgentAdministrationGrant(ACTOR, {
        agentId,
        action: "CONFIG_ROLLBACK",
        subject: { kind: "ACTOR", id: actorId },
        granted: true,
        expectedRowVersion: 0,
      }));
      return web.rollbackConfiguration(credential, agentId, input).value;
    },
    createSession(_actor: OperationAttribution, agentId: string, input: { readonly title?: string }) {
      const created = web.createSession(credential, grantInteraction(agentId, "SESSION_CREATE"), input).value;
      return administration.getSession(ACTOR.orgId, agentId, created.sessionId);
    },
    archiveSession(_actor: OperationAttribution, agentId: string, sessionId: string) {
      web.archiveSession(credential, {
        ...grantInteraction(agentId, "SESSION_ARCHIVE"),
        sessionId,
      });
      return administration.getSession(ACTOR.orgId, agentId, sessionId);
    },
    canonicalConfigurationDigest: administration.canonicalConfigurationDigest.bind(administration),
    getAgent: administration.getAgent.bind(administration),
    listAgents: administration.listAgents.bind(administration),
    getConfiguration: administration.getConfiguration.bind(administration),
    getSession: administration.getSession.bind(administration),
    listSessions: administration.listSessions.bind(administration),
    listAuditEvents: administration.listAuditEvents.bind(administration),
  };
}

type TestAdapter = ReturnType<typeof testAdapter>;

async function fixture(): Promise<{
  readonly registry: TestAdapter;
  readonly controlPlane: TestControlPlane;
  readonly actorId: ActorId;
  readonly credential: WebAuthCredential;
  readonly databasePath: string;
  readonly cleanup: () => void;
}> {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-registry-"));
  const databasePath = nodePath.join(directory, "control-plane.sqlite");
  prepareRegistryDatabase(databasePath);
  const controlPlane = openTestControlPlane(databasePath);
  const now = Date.now();
  const identity = await IDENTITY_PAIR.issuer.verify({
    issuer: "https://identity.registry-test.internal",
    subject: crypto.randomUUID(),
    providerIssuedAtMs: now,
    providerExpiresAtMs: now + 30_000,
  });
  const actor = controlPlane.identityCallback.provisionActorIdentity(ACTOR, identity);
  const issued = controlPlane.identityCallback.issueWebAuthSession(ACTOR, identity);
  const registry = testAdapter(controlPlane, actor.actorId, issued.credential);
  return {
    registry,
    controlPlane,
    actorId: actor.actorId,
    credential: issued.credential,
    databasePath,
    cleanup: () => {
      controlPlane.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

function expectCode(code: RegistryError["code"]): (error: unknown) => boolean {
  return (error: unknown): boolean => error instanceof RegistryError && error.code === code;
}

test("Web and administration factories are structurally separate and secret-bound", () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-admin-boundary-"));
  const databasePath = nodePath.join(directory, "control-plane.sqlite");
  prepareRegistryDatabase(databasePath);
  try {
    assert.throws(
      () => openPlatformWebControlPlane(databasePath, {
        interactionAcceptor: INTERACTION_PAIR.acceptor,
      }),
      expectCode("ADMINISTRATION_AUTHORITY_REQUIRED"),
    );

    const administration = openPlatformAdministrationControlPlane(databasePath, {
      identitySubjectHmacKey: IDENTITY_SUBJECT_HMAC_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: ACTOR.orgId,
      serviceId: ACTOR.actorId,
    });
    try {
      assert.throws(
        () => openPlatformAdministrationControlPlane(databasePath, {
          identitySubjectHmacKey: IDENTITY_SUBJECT_HMAC_KEY,
          administrationSecret: Buffer.alloc(32, 0x7e),
          orgId: ACTOR.orgId,
          serviceId: ACTOR.actorId,
        }),
        expectCode("ADMINISTRATION_AUTHORITY_REQUIRED"),
      );

      const web = openPlatformWebControlPlane(databasePath, {
        interactionAcceptor: INTERACTION_PAIR.acceptor,
      });
      try {
        assert.equal("administration" in web, false);
        assert.equal("provisionActorIdentity" in administration.administration, false);
        assert.equal("issueWebAuthSession" in administration.administration, false);
        assert.throws(
          () => administration.administration.provisionWebConversation(
            { ...ACTOR, actorId: "forged_web_service" },
            {
              applicationId: "web",
              conversationId: "forged",
              active: true,
              expectedRowVersion: 0,
            },
          ),
          expectCode("FORBIDDEN"),
        );
      } finally {
        web.close();
      }
    } finally {
      administration.close();
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("the conversation-bound registry requires a fresh exact schema", () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-old-registry-"));
  const databasePath = nodePath.join(directory, "control-plane.sqlite");
  prepareRegistryDatabase(databasePath);
  const oldDatabase = new DatabaseSync(databasePath);
  try {
    oldDatabase.exec(`
      CREATE TABLE platform_schema_migrations (
        component TEXT NOT NULL,
        version INTEGER NOT NULL CHECK (version > 0),
        applied_at_ms INTEGER NOT NULL,
        PRIMARY KEY (component, version)
      ) STRICT;
      INSERT INTO platform_schema_migrations(component, version, applied_at_ms)
      VALUES ('registry', 1, 1);
    `);
  } finally {
    oldDatabase.close();
  }
  try {
    assert.throws(
      () => openPlatformAdministrationControlPlane(databasePath, {
        identitySubjectHmacKey: IDENTITY_SUBJECT_HMAC_KEY,
        administrationSecret: ADMINISTRATION_SECRET,
        orgId: ACTOR.orgId,
        serviceId: ACTOR.actorId,
      }),
      expectCode("UNSUPPORTED_SCHEMA"),
      "Alpha does not silently reinterpret or partially migrate pre-binding Session rows",
    );
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("server-generated stable identities and registry state survive a restart", async () => {
  const { registry, controlPlane, databasePath, cleanup } = await fixture();
  try {
    const agent = registry.createAgent(ACTOR, {
      displayName: "Research Agent",
      // Runtime callers may arrive from plain JavaScript. Extra client identity fields
      // must be ignored rather than becoming control-plane identity.
      agentId: "agt_client_chosen",
    } as { readonly displayName: string; readonly agentId: string });
    assert.match(agent.agentId, /^agt_[A-Za-z0-9_-]{22}$/);
    assert.notEqual(agent.agentId, "agt_client_chosen");
    assert.equal(agent.currentConfigVersion, null);

    const published = registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("Be precise."),
    });
    assert.equal(published.configVersion, 1);
    assert.match(published.digest, /^[a-f0-9]{64}$/);
    const publishedAgent = registry.getAgent(ACTOR.orgId, agent.agentId);

    const session = registry.createSession(ACTOR, agent.agentId, {
      title: "First investigation",
      sessionId: "ses_client_chosen",
    } as { readonly title: string; readonly sessionId: string });
    assert.match(session.sessionId, /^ses_[A-Za-z0-9_-]{22}$/);
    assert.notEqual(session.sessionId, "ses_client_chosen");
    assert.equal(session.createdConfigVersion, 1);

    controlPlane.close();
    assert.throws(
      () => openPlatformAdministrationControlPlane(databasePath, {
        identitySubjectHmacKey: Buffer.alloc(32, 0x7f),
        administrationSecret: ADMINISTRATION_SECRET,
        orgId: ACTOR.orgId,
        serviceId: ACTOR.actorId,
      }),
      expectCode("IDENTITY_KEY_MISMATCH"),
      "a different identity lookup key must fail startup instead of silently duplicating actors",
    );
    const reopened = openTestControlPlane(databasePath);
    try {
      assert.deepEqual(reopened.administration.getAgent(ACTOR.orgId, agent.agentId), publishedAgent);
      assert.deepEqual(
        reopened.administration.getSession(ACTOR.orgId, agent.agentId, session.sessionId),
        session,
      );
      assert.deepEqual(reopened.administration.getConfiguration(ACTOR.orgId, agent.agentId, 1), published);
      assert.equal(reopened.administration.listSessions(ACTOR.orgId, agent.agentId).length, 1);
    } finally {
      reopened.close();
    }

    const raw = new DatabaseSync(databasePath, { readOnly: true });
    try {
      assert.equal((raw.prepare("PRAGMA journal_mode").get() as { journal_mode: string }).journal_mode, "wal");
    } finally {
      raw.close();
    }
    assert.equal(fs.statSync(databasePath).mode & 0o777, 0o600);
    assert.equal(fs.statSync(nodePath.dirname(databasePath)).mode & 0o777, 0o700);
  } finally {
    // The first registry was deliberately closed before reopen.
    fs.rmSync(nodePath.dirname(databasePath), { recursive: true, force: true });
  }
});

test("configuration versions are canonical, append-only, and rollback moves only the current pointer", async () => {
  const { registry, databasePath, cleanup } = await fixture();
  try {
    const agent = registry.createAgent(ACTOR, { displayName: "Versioned Agent" });
    const first = registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: {
        tools: { manifests: [], builtins: ["read", "write"] },
        prompt: "first",
        policy: {
          privilegedExternalEffects: "none",
          tenantNetworkEgress: "none",
          agentInvocation: "none",
          credentialProjection: "none",
        },
        skills: [],
      },
    });
    const second = registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion + 1,
      schemaVersion: 1,
      configuration: alphaConfiguration("second"),
    });
    assert.equal(first.configVersion, 1);
    assert.equal(second.configVersion, 2);

    const canonicalTwin = registry.canonicalConfigurationDigest(1, alphaConfiguration("first", ["read", "write"]));
    assert.equal(first.digest, canonicalTwin.digest);
    assert.equal(first.configurationJson, canonicalTwin.json);
    assert.throws(
      () => registry.canonicalConfigurationDigest(2, first.configuration),
      expectCode("UNSUPPORTED_SCHEMA"),
      "unknown configuration schemas fail closed instead of becoming opaque runtime input",
    );

    const rolledBack = registry.rollbackConfiguration(ACTOR, agent.agentId, {
      targetVersion: 1,
      expectedAgentRowVersion: agent.rowVersion + 2,
    });
    assert.equal(rolledBack.currentConfigVersion, 1);
    assert.equal(registry.getConfiguration(ACTOR.orgId, agent.agentId, 2).digest, second.digest);

    const raw = new DatabaseSync(databasePath);
    try {
      assert.throws(
        () =>
          raw
            .prepare(
              `UPDATE platform_agent_config_versions SET configuration_json = '{}'
               WHERE org_id = ? AND agent_id = ? AND config_version = 1`,
            )
            .run(ACTOR.orgId, agent.agentId),
        /immutable/i,
      );
      assert.throws(
        () =>
          raw
            .prepare(
              `INSERT OR REPLACE INTO platform_agent_config_versions
                 (org_id, agent_id, config_version, schema_version, configuration_digest,
                  configuration_json, created_by_actor_id, created_by_actor_assertion_id,
                  created_trace_id, created_at_ms)
               SELECT org_id, agent_id, config_version, schema_version, configuration_digest,
                      '{}', created_by_actor_id, created_by_actor_assertion_id,
                      created_trace_id, created_at_ms
               FROM platform_agent_config_versions
               WHERE org_id = ? AND agent_id = ? AND config_version = 2`,
            )
            .run(ACTOR.orgId, agent.agentId),
        /immutable/i,
      );
      assert.throws(
        () =>
          raw
            .prepare(
              `DELETE FROM platform_agent_config_versions
               WHERE org_id = ? AND agent_id = ? AND config_version = 2`,
            )
            .run(ACTOR.orgId, agent.agentId),
        /immutable/i,
      );
    } finally {
      raw.close();
    }

    assert.deepEqual(
      registry.listAuditEvents(ACTOR.orgId, agent.agentId).map((event) => event.action),
      ["AGENT_CREATED", "CONFIG_PUBLISHED", "CONFIG_PUBLISHED", "CONFIG_ROLLED_BACK"],
    );
  } finally {
    cleanup();
  }
});

test("registry digest accepts only strict schema-v1 data and rejects ambiguous JavaScript inputs", async () => {
  const { registry, cleanup } = await fixture();
  try {
    const nested = (depth: number): unknown => {
      let value: unknown = 0;
      for (let index = 0; index < depth; index += 1) value = { child: value };
      return value;
    };
    assert.throws(
      () => registry.canonicalConfigurationDigest(1, nested(64)),
      expectCode("INVALID_ARGUMENT"),
    );
    assert.throws(
      () => registry.canonicalConfigurationDigest(1, new Array(1)),
      expectCode("INVALID_ARGUMENT"),
    );
    assert.throws(
      () => registry.canonicalConfigurationDigest(1, { value: Number.POSITIVE_INFINITY }),
      expectCode("INVALID_ARGUMENT"),
    );

    const cyclic: { self?: unknown } = {};
    cyclic.self = cyclic;
    assert.throws(
      () => registry.canonicalConfigurationDigest(1, cyclic),
      expectCode("INVALID_ARGUMENT"),
    );

    const accessor = {};
    Object.defineProperty(accessor, "secret", { enumerable: true, get: () => "surprise" });
    assert.throws(
      () => registry.canonicalConfigurationDigest(1, accessor),
      expectCode("INVALID_ARGUMENT"),
    );
    assert.throws(
      () => registry.canonicalConfigurationDigest(1, { [Symbol("hidden")]: true }),
      expectCode("INVALID_ARGUMENT"),
    );
    assert.throws(
      () => registry.canonicalConfigurationDigest(1, new Array(100_001).fill(null)),
      expectCode("INVALID_ARGUMENT"),
    );
  } finally {
    cleanup();
  }
});

test("configuration reads reject noncanonical bytes and mismatched digests", async () => {
  const { registry, databasePath, cleanup } = await fixture();
  try {
    const agent = registry.createAgent(ACTOR, { displayName: "Integrity Agent" });
    registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("integrity-one"),
    });
    registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion + 1,
      schemaVersion: 1,
      configuration: alphaConfiguration("integrity-two"),
    });
    const noncanonicalConfigurationJson = JSON.stringify({
      tools: { manifests: [], builtins: ["read", "write", "bash"] },
      prompt: "integrity-one",
      skills: [],
      policy: {
        tenantNetworkEgress: "none",
        credentialProjection: "none",
        privilegedExternalEffects: "none",
        agentInvocation: "none",
      },
    });
    const raw = new DatabaseSync(databasePath);
    try {
      // Simulate bytes corrupted below the database's normal immutable-write path.
      raw.exec("DROP TRIGGER platform_config_versions_no_update");
      raw
        .prepare(
          `UPDATE platform_agent_config_versions SET configuration_json = ?
           WHERE org_id = ? AND agent_id = ? AND config_version = 1`,
        )
        .run(noncanonicalConfigurationJson, ACTOR.orgId, agent.agentId);
      raw
        .prepare(
          `UPDATE platform_agent_config_versions SET configuration_digest = ?
           WHERE org_id = ? AND agent_id = ? AND config_version = 2`,
        )
        .run("0".repeat(64), ACTOR.orgId, agent.agentId);
    } finally {
      raw.close();
    }

    assert.throws(
      () => registry.getConfiguration(ACTOR.orgId, agent.agentId, 1),
      /not canonical/i,
    );
    assert.throws(
      () => registry.getConfiguration(ACTOR.orgId, agent.agentId, 2),
      /digest does not match/i,
    );
  } finally {
    cleanup();
  }
});

test("Agent scope is structural for Session reads and mutations", async () => {
  const { registry, cleanup } = await fixture();
  try {
    const left = registry.createAgent(ACTOR, { displayName: "Left" });
    const right = registry.createAgent(ACTOR, { displayName: "Right" });
    registry.publishConfiguration(ACTOR, left.agentId, {
      expectedAgentRowVersion: left.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("left"),
    });
    registry.publishConfiguration(ACTOR, right.agentId, {
      expectedAgentRowVersion: right.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("right"),
    });
    const leftOne = registry.createSession(ACTOR, left.agentId, { title: "left one" });
    const leftTwo = registry.createSession(ACTOR, left.agentId, { title: "left two" });
    const rightOne = registry.createSession(ACTOR, right.agentId, { title: "right one" });

    assert.deepEqual(
      registry.listSessions(ACTOR.orgId, left.agentId).map((session) => session.sessionId).sort(),
      [leftOne.sessionId, leftTwo.sessionId].sort(),
    );
    assert.deepEqual(
      registry.listSessions(ACTOR.orgId, right.agentId).map((session) => session.sessionId),
      [rightOne.sessionId],
    );
    assert.throws(
      () => registry.getSession(ACTOR.orgId, left.agentId, rightOne.sessionId),
      expectCode("NOT_FOUND"),
    );
    assert.throws(
      () => registry.archiveSession(ACTOR, left.agentId, rightOne.sessionId),
      expectCode("NOT_FOUND"),
    );
    assert.equal(registry.getSession(ACTOR.orgId, right.agentId, rightOne.sessionId).status, "ACTIVE");

    const archived = registry.archiveSession(ACTOR, left.agentId, leftOne.sessionId);
    assert.equal(archived.status, "ARCHIVED");
    assert.deepEqual(
      registry.archiveSession(ACTOR, left.agentId, leftOne.sessionId),
      archived,
      "archive is idempotent and does not append a second audit event",
    );
    assert.equal(
      registry.listAuditEvents(ACTOR.orgId, left.agentId).filter((event) => event.action === "SESSION_ARCHIVED")
        .length,
      1,
    );
  } finally {
    cleanup();
  }
});

test("organization scope cannot be widened with another organization's Agent or Session IDs", async () => {
  const { registry, controlPlane, databasePath, cleanup } = await fixture();
  const otherActor: OperationAttribution = {
    orgId: "org_other",
    actorId: "actor_mallory",
    traceId: "trace_cross_org",
  };
  const otherControlPlane = openTestControlPlane(databasePath, otherActor);
  try {
    const agent = registry.createAgent(ACTOR, { displayName: "Org A Agent" });
    registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("org-a"),
    });
    const session = registry.createSession(ACTOR, agent.agentId, {});
    const auditCount = registry.listAuditEvents(ACTOR.orgId, agent.agentId).length;

    const now = Date.now();
    const otherIdentity = await IDENTITY_PAIR.issuer.verify({
      issuer: "https://identity.registry-test.internal",
      subject: crypto.randomUUID(),
      providerIssuedAtMs: now,
      providerExpiresAtMs: now + 30_000,
    });
    const otherIdentityRecord = otherControlPlane.identityCallback.provisionActorIdentity(otherActor, otherIdentity);
    const otherCredential = otherControlPlane.identityCallback.issueWebAuthSession(otherActor, otherIdentity).credential;

    assert.throws(
      () => otherControlPlane.administration.getAgent(otherActor.orgId, agent.agentId),
      expectCode("NOT_FOUND"),
    );
    assert.deepEqual(otherControlPlane.administration.listAgents(otherActor.orgId), []);
    assert.throws(
      () => controlPlane.web.publishConfiguration(otherCredential, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion + 1,
        schemaVersion: 1,
        configuration: alphaConfiguration("forged"),
      }),
      expectCode("FORBIDDEN"),
    );
    assert.throws(
      () => controlPlane.web.rollbackConfiguration(otherCredential, agent.agentId, {
        targetVersion: 1,
        expectedAgentRowVersion: agent.rowVersion + 1,
      }),
      expectCode("FORBIDDEN"),
    );
    assert.throws(
      () => otherControlPlane.administration.getSession(otherActor.orgId, agent.agentId, session.sessionId),
      expectCode("NOT_FOUND"),
    );
    assert.throws(
      () => otherControlPlane.administration.listSessions(otherActor.orgId, agent.agentId),
      expectCode("NOT_FOUND"),
    );
    assert.throws(
      () => controlPlane.web.createSession(otherCredential, {
        interaction: interactionContext("registry-test", `conversation-${agent.agentId}`),
        agentId: agent.agentId,
      }, {}),
      expectCode("FORBIDDEN"),
    );
    assert.throws(
      () => otherControlPlane.administration.listAuditEvents(otherActor.orgId, agent.agentId),
      expectCode("NOT_FOUND"),
    );

    assert.equal(registry.getSession(ACTOR.orgId, agent.agentId, session.sessionId).status, "ACTIVE");
    assert.equal(registry.listAuditEvents(ACTOR.orgId, agent.agentId).length, auditCount);
    assert.match(otherIdentityRecord.actorId, /^act_[A-Za-z0-9_-]{22}$/);
  } finally {
    otherControlPlane.close();
    cleanup();
  }
});

test("unpublished Agents and forged Web credentials fail before Session or audit persistence", async () => {
  const { registry, controlPlane, cleanup } = await fixture();
  try {
    const agent = registry.createAgent(ACTOR, { displayName: "Draft Agent" });
    const before = registry.listAuditEvents(ACTOR.orgId, agent.agentId).length;
    assert.throws(() => registry.createSession(ACTOR, agent.agentId, {}), expectCode("AGENT_NOT_PUBLISHED"));
    assert.equal(registry.listSessions(ACTOR.orgId, agent.agentId).length, 0);
    assert.equal(registry.listAuditEvents(ACTOR.orgId, agent.agentId).length, before);

    assert.throws(
      () => controlPlane.web.publishConfiguration({ token: `wat_${"A".repeat(43)}` }, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion,
        schemaVersion: 1,
        configuration: alphaConfiguration("invalid credential must win"),
      }),
      expectCode("UNAUTHENTICATED"),
    );
    assert.equal(registry.getAgent(ACTOR.orgId, agent.agentId).currentConfigVersion, null);

    assert.throws(
      () => controlPlane.web.createAgent({ token: `wat_${"B".repeat(43)}` }, { displayName: "No identity" }),
      expectCode("UNAUTHENTICATED"),
    );
    assert.equal(registry.listAgents(ACTOR.orgId).length, 1);
  } finally {
    cleanup();
  }
});

test("configuration publication uses Agent-row CAS across independent database connections", async () => {
  const { registry, controlPlane, actorId, credential, databasePath, cleanup } = await fixture();
  const competingControlPlane = openTestControlPlane(databasePath);
  const competing = testAdapter(competingControlPlane, actorId, credential, {
    policyAlreadyProvisioned: true,
  });
  try {
    const agent = registry.createAgent(ACTOR, { displayName: "Concurrent Agent" });
    const first = registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("first"),
    });
    assert.equal(first.configVersion, 1);

    assert.throws(
      () => competing.publishConfiguration(ACTOR, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion,
        schemaVersion: 1,
        configuration: alphaConfiguration("stale"),
      }),
      expectCode("REVISION_CONFLICT"),
    );
    assert.equal(registry.listAuditEvents(ACTOR.orgId, agent.agentId).length, 2);
    assert.throws(
      () => registry.getConfiguration(ACTOR.orgId, agent.agentId, 2),
      expectCode("NOT_FOUND"),
    );

    const second = competing.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion + 1,
      schemaVersion: 1,
      configuration: alphaConfiguration("second"),
    });
    assert.equal(second.configVersion, 2);
    assert.equal(registry.getAgent(ACTOR.orgId, agent.agentId).rowVersion, agent.rowVersion + 2);

    assert.throws(
      () => registry.rollbackConfiguration(ACTOR, agent.agentId, {
        targetVersion: 1,
        expectedAgentRowVersion: agent.rowVersion + 1,
      }),
      expectCode("REVISION_CONFLICT"),
    );
    assert.equal(registry.getAgent(ACTOR.orgId, agent.agentId).currentConfigVersion, 2);
  } finally {
    competingControlPlane.close();
    cleanup();
  }
});

test("an audit append failure rolls back the enclosing registry mutation", async () => {
  const { registry, databasePath, cleanup } = await fixture();
  try {
    const agent = registry.createAgent(ACTOR, { displayName: "Atomic Audit Agent" });
    registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("atomic"),
    });
    const beforeAudit = registry.listAuditEvents(ACTOR.orgId, agent.agentId).length;
    const countAssertions = (): number => {
      const database = new DatabaseSync(databasePath, { readOnly: true });
      try {
        return (database.prepare("SELECT COUNT(*) AS count FROM platform_actor_assertions").get() as { count: number }).count;
      } finally {
        database.close();
      }
    };
    const beforeAssertions = countAssertions();
    const raw = new DatabaseSync(databasePath);
    try {
      raw.exec(`
        CREATE TRIGGER platform_test_reject_session_audit
        BEFORE INSERT ON platform_audit_events
        WHEN NEW.action = 'SESSION_CREATED'
        BEGIN
          SELECT RAISE(ABORT, 'forced audit append failure');
        END;
      `);
    } finally {
      raw.close();
    }

    assert.throws(
      () => registry.createSession(ACTOR, agent.agentId, { title: "must roll back" }),
      /forced audit append failure/i,
    );
    assert.equal(registry.listSessions(ACTOR.orgId, agent.agentId).length, 0);
    assert.equal(registry.listAuditEvents(ACTOR.orgId, agent.agentId).length, beforeAudit);
    assert.equal(countAssertions(), beforeAssertions);

    const cleanupTrigger = new DatabaseSync(databasePath);
    try {
      cleanupTrigger.exec("DROP TRIGGER platform_test_reject_session_audit");
    } finally {
      cleanupTrigger.close();
    }
    assert.equal(registry.createSession(ACTOR, agent.agentId, {}).status, "ACTIVE");
  } finally {
    cleanup();
  }
});

test("database constraints reject duplicate stable IDs and audit rows are fully attributed", async () => {
  const { registry, actorId, databasePath, cleanup } = await fixture();
  try {
    const agent = registry.createAgent(ACTOR, { displayName: "Audited Agent" });
    const config = registry.publishConfiguration(ACTOR, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("audit me"),
    });
    const session = registry.createSession(ACTOR, agent.agentId, {});

    const raw = new DatabaseSync(databasePath);
    try {
      assert.throws(
        () =>
          raw
            .prepare(
              `INSERT INTO platform_agents
                 (org_id, agent_id, display_name, status, current_config_version,
                  next_config_version, row_version, created_by_actor_id,
                  created_by_actor_assertion_id, created_trace_id,
                  created_at_ms, updated_at_ms)
               SELECT org_id, agent_id, 'duplicate', status, current_config_version,
                      next_config_version, row_version, created_by_actor_id,
                      created_by_actor_assertion_id, created_trace_id,
                      created_at_ms, updated_at_ms
               FROM platform_agents WHERE org_id = ? AND agent_id = ?`,
            )
            .run(ACTOR.orgId, agent.agentId),
        /unique|primary key|cannot be replaced/i,
      );
    } finally {
      raw.close();
    }

    const events = registry.listAuditEvents(ACTOR.orgId, agent.agentId);
    assert.equal(events.length, 3);
    assert.ok(events.every((event, index) => event.sequence === index + 1));
    assert.ok(events.every((event) => event.orgId === ACTOR.orgId));
    assert.ok(events.every((event) => event.agentId === agent.agentId));
    assert.ok(events.every((event) => event.actorId === actorId));
    assert.ok(events.every((event) => /^trc_[A-Za-z0-9_-]{22}$/.test(event.traceId)));
    assert.ok(events.every((event) => event.actorAssertionId !== null));
    assert.equal(events[0]!.actorAssertionId, agent.createdByActorAssertionId);
    assert.equal(events[1]!.actorAssertionId, config.createdByActorAssertionId);
    assert.equal(events[2]!.actorAssertionId, session.createdByActorAssertionId);
    assert.equal(events[1]!.configVersion, config.configVersion);
    assert.equal(events[2]!.sessionId, session.sessionId);

    const rawAudit = new DatabaseSync(databasePath);
    try {
      const cloneAssertion = rawAudit.prepare(
        `INSERT INTO platform_actor_assertions
           (assertion_id, org_id, actor_id, auth_session_id, action,
            application_id, conversation_id, agent_id, session_id,
            matched_subject_kind, matched_subject_issuer, matched_subject_id,
            conversation_row_version, allowlist_row_version, grant_row_version,
            trace_id, identity_expires_at_ms, created_at_ms)
         SELECT ?, org_id, actor_id, auth_session_id, action,
                application_id, conversation_id, agent_id, ?,
                matched_subject_kind, matched_subject_issuer, matched_subject_id,
                conversation_row_version, allowlist_row_version, grant_row_version,
                trace_id, identity_expires_at_ms, created_at_ms
         FROM platform_actor_assertions WHERE assertion_id = ?`,
      );
      cloneAssertion.run(`asn_${"C".repeat(22)}`, null, events[2]!.actorAssertionId);
      cloneAssertion.run(`asn_${"D".repeat(22)}`, null, events[0]!.actorAssertionId);

      assert.throws(
        () =>
          rawAudit
            .prepare(
              `INSERT OR REPLACE INTO platform_audit_events
                 (event_sequence, event_id, org_id, agent_id, session_id, config_version,
                  action, actor_id, actor_assertion_id, trace_id, payload_json, created_at_ms)
               SELECT event_sequence, event_id, org_id, agent_id, session_id, config_version,
                      action, actor_id, actor_assertion_id, trace_id, payload_json, created_at_ms
               FROM platform_audit_events
               WHERE event_sequence = ?`,
            )
            .run(events[0]!.sequence),
        /append-only/i,
      );
      assert.throws(
        () =>
          rawAudit
            .prepare(
              `INSERT INTO platform_audit_events
                 (event_id, org_id, agent_id, session_id, config_version, action,
                  actor_id, actor_assertion_id, trace_id, payload_json, created_at_ms)
               VALUES ('aud_AAAAAAAAAAAAAAAAAAAAAA', ?, ?, NULL, NULL, 'SESSION_CREATED',
                       ?, ?, ?, '{}', 1)`,
            )
            .run(
              ACTOR.orgId,
              agent.agentId,
              events[2]!.actorId,
              `asn_${"C".repeat(22)}`,
              events[2]!.traceId,
            ),
        /check constraint/i,
      );
      assert.throws(
        () =>
          rawAudit
            .prepare(
              `INSERT INTO platform_audit_events
                 (event_id, org_id, agent_id, session_id, config_version, action,
                  actor_id, actor_assertion_id, trace_id, payload_json, created_at_ms)
               VALUES ('aud_BBBBBBBBBBBBBBBBBBBBBB', ?, ?, NULL, NULL, 'AGENT_CREATED',
                       ?, ?, ?, 'not-json', 1)`,
            )
            .run(
              ACTOR.orgId,
              agent.agentId,
              events[0]!.actorId,
              `asn_${"D".repeat(22)}`,
              events[0]!.traceId,
            ),
        /check constraint|malformed json/i,
      );
    } finally {
      rawAudit.close();
    }
    assert.equal(
      registry.listAuditEvents(ACTOR.orgId, agent.agentId)[0]!.actorId,
      actorId,
    );
  } finally {
    cleanup();
  }
});

test("database assertion links reject valid evidence borrowed across Agent, Session, action, or trace scope", async () => {
  const { registry, databasePath, cleanup } = await fixture();
  try {
    const left = registry.createAgent(ACTOR, { displayName: "Assertion Left" });
    registry.publishConfiguration(ACTOR, left.agentId, {
      expectedAgentRowVersion: left.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("left"),
    });
    const leftSession = registry.createSession(ACTOR, left.agentId, {});
    const archivedLeft = registry.archiveSession(ACTOR, left.agentId, leftSession.sessionId);

    const right = registry.createAgent(ACTOR, { displayName: "Assertion Right" });
    registry.publishConfiguration(ACTOR, right.agentId, {
      expectedAgentRowVersion: right.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("right"),
    });
    const rightSession = registry.createSession(ACTOR, right.agentId, {});

    const raw = new DatabaseSync(databasePath);
    try {
      const cloneAssertion = raw.prepare(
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
                trace_id, identity_expires_at_ms, created_at_ms
         FROM platform_actor_assertions WHERE assertion_id = ?`,
      );
      const leftEvents = registry.listAuditEvents(ACTOR.orgId, left.agentId);
      const leftConfigAssertion = leftEvents
        .find((event) => event.action === "CONFIG_PUBLISHED")!.actorAssertionId;
      cloneAssertion.run(`asn_${"F".repeat(22)}`, leftConfigAssertion);
      cloneAssertion.run(`asn_${"G".repeat(22)}`, leftSession.createdByActorAssertionId);
      cloneAssertion.run(`asn_${"H".repeat(22)}`, leftEvents[0]!.actorAssertionId);
      cloneAssertion.run(`asn_${"I".repeat(22)}`, archivedLeft.archivedByActorAssertionId);

      assert.throws(
        () => raw
          .prepare(
            `INSERT INTO platform_agent_config_versions
               (org_id, agent_id, config_version, schema_version, configuration_digest,
                configuration_json, created_by_actor_id, created_by_actor_assertion_id,
                created_trace_id, created_at_ms)
             SELECT org_id, ?, 99, schema_version, configuration_digest,
                    configuration_json, created_by_actor_id, ?,
                    created_trace_id, created_at_ms
             FROM platform_agent_config_versions
             WHERE org_id = ? AND agent_id = ? AND config_version = 1`,
          )
          .run(right.agentId, `asn_${"F".repeat(22)}`, ACTOR.orgId, left.agentId),
        /assertion scope mismatch/i,
      );

      assert.throws(
        () => raw
          .prepare(
            `INSERT INTO platform_sessions
               (org_id, agent_id, session_id, title, status, created_config_version,
                created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
                archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms)
             SELECT org_id, ?, ?, title, 'ACTIVE', created_config_version,
                    created_by_actor_id, ?, created_trace_id, created_at_ms,
                    NULL, NULL, NULL, NULL
             FROM platform_sessions
             WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
          )
          .run(
            right.agentId,
            `ses_${"E".repeat(22)}`,
            `asn_${"G".repeat(22)}`,
            ACTOR.orgId,
            left.agentId,
            leftSession.sessionId,
          ),
        /assertion scope mismatch/i,
      );

      const leftCreated = registry.listAuditEvents(ACTOR.orgId, left.agentId)[0]!;
      assert.throws(
        () => raw
          .prepare(
            `INSERT INTO platform_audit_events
               (event_id, org_id, agent_id, session_id, config_version, action,
                actor_id, actor_assertion_id, trace_id, payload_json, created_at_ms)
             VALUES (?, ?, ?, NULL, NULL, 'AGENT_CREATED', ?, ?, ?, '{}', 1)`,
          )
          .run(
            `aud_${"E".repeat(22)}`,
            ACTOR.orgId,
            right.agentId,
            leftCreated.actorId,
            `asn_${"H".repeat(22)}`,
            leftCreated.traceId,
          ),
        /assertion scope mismatch/i,
      );

      assert.throws(
        () => raw
          .prepare(
            `UPDATE platform_sessions
             SET status = 'ARCHIVED', archived_by_actor_id = ?,
                 archived_by_actor_assertion_id = ?, archived_trace_id = ?, archived_at_ms = ?
             WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
          )
          .run(
            archivedLeft.archivedByActorId,
            `asn_${"I".repeat(22)}`,
            archivedLeft.archivedTraceId,
            archivedLeft.archivedAtMs,
            ACTOR.orgId,
            right.agentId,
            rightSession.sessionId,
          ),
        /assertion scope mismatch/i,
      );
    } finally {
      raw.close();
    }

    assert.equal(registry.getSession(ACTOR.orgId, right.agentId, rightSession.sessionId).status, "ACTIVE");
    assert.equal(registry.listSessions(ACTOR.orgId, right.agentId).length, 1);
    assert.equal(registry.listAuditEvents(ACTOR.orgId, right.agentId).length, 3);
    assert.throws(
      () => registry.getConfiguration(ACTOR.orgId, right.agentId, 99),
      expectCode("NOT_FOUND"),
    );
  } finally {
    cleanup();
  }
});
