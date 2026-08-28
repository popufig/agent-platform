import assert from "node:assert/strict";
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
  type AgentId,
  type AgentAdministrationAction,
  type EntitlementSubject,
  type InteractionAction,
  type OperationAttribution,
  type PlatformAdministrationControlPlane,
  type PlatformWebIdentityCallbackControlPlane,
  type PlatformWebControlPlane,
  type WebAuthCredential,
} from "./registry.ts";
import {
  WEB_IDENTITY_HARD_MAX_TTL_MS,
  createVerifiedWebIdentityPair,
  type TrustedWebIdentityClaims,
  type VerifiedWebIdentity,
} from "./verified-web-identity.ts";
import { createVerifiedWebInteractionPair } from "./verified-web-interaction.ts";
import type { VerifiedWebInteractionContext } from "./verified-web-interaction.ts";

const OPERATOR: OperationAttribution = {
  orgId: "org_internal_alpha",
  actorId: "service_identity_provisioner",
  traceId: "trace_web_policy_test",
};
const IDENTITY_SUBJECT_HMAC_KEY = Buffer.alloc(32, 0x42);
const ADMINISTRATION_SECRET = Buffer.alloc(32, 0x52);
const IDENTITY_PAIR = createVerifiedWebIdentityPair<TrustedWebIdentityClaims>(
  { async verify(evidence) { return evidence; } },
  { maxIdentityTtlMs: WEB_IDENTITY_HARD_MAX_TTL_MS },
);
const INTERACTION_PAIR = createVerifiedWebInteractionPair<{
  readonly applicationId: string;
  readonly conversationId: string;
}>({
  verify(evidence) {
    return evidence;
  },
});

function webScope(applicationId: string, conversationId: string, agentId: AgentId) {
  return {
    applicationId,
    conversationId,
    interaction: INTERACTION_PAIR.issuer.verify({ applicationId, conversationId }),
    agentId,
  };
}

interface TestControlPlane {
  readonly web: PlatformWebControlPlane;
  readonly administration: PlatformAdministrationControlPlane;
  readonly identityCallback: PlatformWebIdentityCallbackControlPlane;
  close(): void;
}

function openTestControlPlane(databasePath: string, timeoutMs?: number): TestControlPlane {
  const administration = openPlatformAdministrationControlPlane(databasePath, {
    identitySubjectHmacKey: IDENTITY_SUBJECT_HMAC_KEY,
    administrationSecret: ADMINISTRATION_SECRET,
    orgId: OPERATOR.orgId,
    serviceId: OPERATOR.actorId,
    timeoutMs,
  });
  let identityCallback;
  try {
    identityCallback = openPlatformWebIdentityCallbackControlPlane(databasePath, {
      identityAcceptor: IDENTITY_PAIR.acceptor,
      identitySubjectHmacKey: IDENTITY_SUBJECT_HMAC_KEY,
      administrationSecret: ADMINISTRATION_SECRET,
      orgId: OPERATOR.orgId,
      serviceId: OPERATOR.actorId,
      timeoutMs,
    });
  } catch (error) {
    administration.close();
    throw error;
  }
  let web;
  try {
    web = openPlatformWebControlPlane(databasePath, {
      interactionAcceptor: INTERACTION_PAIR.acceptor,
      timeoutMs,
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

function testAdapter(controlPlane: TestControlPlane) {
  const { administration, identityCallback, web } = controlPlane;
  const revisions = new Map<string, number>();
  const subjectKey = (subject: EntitlementSubject): string =>
    `${subject.kind}:${subject.issuer ?? ""}:${subject.id}`;
  const writePolicy = (
    key: string,
    explicitExpectedRowVersion: number | undefined,
    operation: (expectedRowVersion: number) => { readonly rowVersion: number },
  ) => {
    const expectedRowVersion = explicitExpectedRowVersion ?? revisions.get(key) ?? 0;
    const result = operation(expectedRowVersion);
    revisions.set(key, result.rowVersion);
    return result;
  };
  return {
    provisionActorIdentity: identityCallback.provisionActorIdentity.bind(identityCallback),
    issueWebAuthSession: identityCallback.issueWebAuthSession.bind(identityCallback),
    revokeWebAuthSession: administration.revokeWebAuthSession.bind(administration),
    revokeActorIdentity: administration.revokeActorIdentity.bind(administration),
    provisionWebConversation(
      attribution: OperationAttribution,
      input: {
        readonly applicationId: string;
        readonly conversationId: string;
        readonly active: boolean;
        readonly expectedRowVersion?: number;
      },
    ) {
      const key = `conversation:${input.applicationId}:${input.conversationId}`;
      return writePolicy(key, input.expectedRowVersion, (expectedRowVersion) =>
        administration.provisionWebConversation(attribution, { ...input, expectedRowVersion }));
    },
    setConversationAgentAllowlist(
      attribution: OperationAttribution,
      input: {
        readonly applicationId: string;
        readonly conversationId: string;
        readonly agentId: string;
        readonly allowed: boolean;
        readonly expectedRowVersion?: number;
      },
    ) {
      const key = `allowlist:${input.applicationId}:${input.conversationId}:${input.agentId}`;
      return writePolicy(key, input.expectedRowVersion, (expectedRowVersion) =>
        administration.setConversationAgentAllowlist(attribution, { ...input, expectedRowVersion }));
    },
    setInteractionActionGrant(
      attribution: OperationAttribution,
      input: {
        readonly applicationId: string;
        readonly conversationId: string;
        readonly agentId: string;
        readonly action: InteractionAction;
        readonly subject: EntitlementSubject;
        readonly granted: boolean;
        readonly expectedRowVersion?: number;
      },
    ) {
      const key = `interaction:${input.applicationId}:${input.conversationId}:${input.agentId}:${input.action}:${subjectKey(input.subject)}`;
      return writePolicy(key, input.expectedRowVersion, (expectedRowVersion) =>
        administration.setInteractionActionGrant(attribution, { ...input, expectedRowVersion }));
    },
    setOrganizationAgentCreateGrant(
      attribution: OperationAttribution,
      input: {
        readonly subject: EntitlementSubject;
        readonly granted: boolean;
        readonly expectedRowVersion?: number;
      },
    ) {
      const key = `org-agent-create:${subjectKey(input.subject)}`;
      return writePolicy(key, input.expectedRowVersion, (expectedRowVersion) =>
        administration.setOrganizationAgentCreateGrant(attribution, { ...input, expectedRowVersion }));
    },
    setAgentAdministrationGrant(
      attribution: OperationAttribution,
      input: {
        readonly agentId: string;
        readonly action: Exclude<AgentAdministrationAction, "AGENT_CREATE">;
        readonly subject: EntitlementSubject;
        readonly granted: boolean;
        readonly expectedRowVersion?: number;
      },
    ) {
      const key = `agent-admin:${input.agentId}:${input.action}:${subjectKey(input.subject)}`;
      return writePolicy(key, input.expectedRowVersion, (expectedRowVersion) =>
        administration.setAgentAdministrationGrant(attribution, { ...input, expectedRowVersion }));
    },
    getAgent: administration.getAgent.bind(administration),
    getSession: administration.getSession.bind(administration),
    listSessions: administration.listSessions.bind(administration),
    webCreateAgent: web.createAgent.bind(web),
    webPublishConfiguration: web.publishConfiguration.bind(web),
    webRollbackConfiguration: web.rollbackConfiguration.bind(web),
    webCreateSession: web.createSession.bind(web),
    webListSelectableAgents: web.listSelectableAgents.bind(web),
    webListSessions: web.listSessions.bind(web),
    webOpenSession: web.openSession.bind(web),
    webAuthorizeSessionMessage: web.authorizeSessionMessage.bind(web),
    webAuthorizeSessionUpload: web.authorizeSessionUpload.bind(web),
    webAuthorizeSessionDownload: web.authorizeSessionDownload.bind(web),
    webAuthorizeSessionStatus: web.authorizeSessionStatus.bind(web),
    webAuthorizeSessionResume: web.authorizeSessionResume.bind(web),
    webAuthorizeSessionAbort: web.authorizeSessionAbort.bind(web),
    webAuthorizeSessionRestore: web.authorizeSessionRestore.bind(web),
    webArchiveSession: web.archiveSession.bind(web),
  };
}

type TestAdapter = ReturnType<typeof testAdapter>;

interface AuthorizedFixture {
  readonly registry: TestAdapter;
  readonly databasePath: string;
  readonly actorId: ActorId;
  readonly credential: WebAuthCredential;
  readonly authSessionId: string;
  readonly verifiedIdentity: VerifiedWebIdentity;
  readonly closeControlPlane: () => void;
  readonly cleanup: () => void;
}

async function fixture(options: {
  readonly subject?: string;
  readonly groups?: readonly string[];
  readonly roles?: readonly string[];
  readonly identityTtlMs?: number;
  readonly timeoutMs?: number;
} = {}): Promise<AuthorizedFixture> {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-web-auth-"));
  const databasePath = nodePath.join(directory, "control-plane.sqlite");
  prepareExistingRegistryTestDatabase(databasePath);
  const controlPlane = openTestControlPlane(databasePath, options.timeoutMs);
  const registry = testAdapter(controlPlane);
  const now = Date.now();
  const identity = await IDENTITY_PAIR.issuer.verify({
    issuer: "https://identity.internal.example",
    subject: options.subject ?? "provider-user-alice",
    groups: options.groups,
    roles: options.roles,
    providerIssuedAtMs: now,
    providerExpiresAtMs: now + (options.identityTtlMs ?? 30_000),
  });
  const actor = registry.provisionActorIdentity(OPERATOR, identity);
  const issued = registry.issueWebAuthSession(OPERATOR, identity);
  let controlPlaneClosed = false;
  const closeControlPlane = (): void => {
    if (controlPlaneClosed) return;
    controlPlane.close();
    controlPlaneClosed = true;
  };
  return {
    registry,
    databasePath,
    actorId: actor.actorId,
    credential: issued.credential,
    authSessionId: issued.authSessionId,
    verifiedIdentity: identity,
    closeControlPlane,
    cleanup: () => {
      closeControlPlane();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

function expectCode(code: RegistryError["code"]): (error: unknown) => boolean {
  return (error: unknown): boolean => error instanceof RegistryError && error.code === code;
}

function authorityDatabaseBytes(databasePath: string): Readonly<Record<string, string>> {
  const directory = nodePath.dirname(databasePath);
  const basename = nodePath.basename(databasePath);
  return Object.freeze(Object.fromEntries(
    fs.readdirSync(directory)
      .filter((name) => name === basename || name.startsWith(`${basename}-`))
      .sort()
      .map((name) => [name, fs.readFileSync(nodePath.join(directory, name)).toString("hex")]),
  ));
}

function withSqlDispatchTrace(body: () => void): readonly string[] {
  const prototype = DatabaseSync.prototype;
  const prepareDescriptor = Object.getOwnPropertyDescriptor(prototype, "prepare");
  const execDescriptor = Object.getOwnPropertyDescriptor(prototype, "exec");
  assert.ok(prepareDescriptor && typeof prepareDescriptor.value === "function");
  assert.ok(execDescriptor && typeof execDescriptor.value === "function");
  const originalPrepare = prepareDescriptor.value as DatabaseSync["prepare"];
  const originalExec = execDescriptor.value as DatabaseSync["exec"];
  const statements: string[] = [];
  Object.defineProperty(prototype, "prepare", {
    ...prepareDescriptor,
    value(this: DatabaseSync, sql: string) {
      statements.push(sql);
      return Reflect.apply(originalPrepare, this, [sql]);
    },
  });
  Object.defineProperty(prototype, "exec", {
    ...execDescriptor,
    value(this: DatabaseSync, sql: string) {
      statements.push(sql);
      return Reflect.apply(originalExec, this, [sql]);
    },
  });
  try {
    body();
    return Object.freeze([...statements]);
  } finally {
    Object.defineProperty(prototype, "prepare", prepareDescriptor);
    Object.defineProperty(prototype, "exec", execDescriptor);
  }
}

test("wrong-pair identity and interaction capabilities stop all 14 consumers before inputs or SQL", async () => {
  const fixtureState = await fixture();
  const { registry, databasePath, cleanup } = fixtureState;
  try {
    const tracePositiveControl = withSqlDispatchTrace(() => {
      const reader = new DatabaseSync(databasePath, { readOnly: true });
      try {
        reader.prepare("SELECT 1").get();
      } finally {
        reader.close();
      }
    });
    assert.deepEqual(tracePositiveControl, ["SELECT 1"]);

    const now = Date.now();
    const foreignIdentityPair = createVerifiedWebIdentityPair(
      {
        async verify() {
          return {
            issuer: "https://identity.internal.example",
            subject: "foreign-pair-subject",
            providerIssuedAtMs: now,
            providerExpiresAtMs: now + 30_000,
          };
        },
      },
      { maxIdentityTtlMs: 30_000, clock: () => now },
    );
    const foreignIdentity = await foreignIdentityPair.issuer.verify(undefined);
    const foreignInteractionPair = createVerifiedWebInteractionPair({
      verify() {
        return { applicationId: "foreign-web", conversationId: "foreign-conversation" };
      },
    });
    const foreignInteraction = foreignInteractionPair.issuer.verify(undefined);

    let untrustedInputReads = 0;
    const unreadableAttribution = new Proxy(Object.create(null) as OperationAttribution, {
      get() {
        untrustedInputReads += 1;
        throw new Error("attribution was read before provenance acceptance");
      },
      ownKeys() {
        untrustedInputReads += 1;
        throw new Error("attribution was inspected before provenance acceptance");
      },
    });
    const unreadableCredential = new Proxy(Object.create(null) as WebAuthCredential, {
      get() {
        untrustedInputReads += 1;
        throw new Error("credential was read before provenance acceptance");
      },
    });
    const unreadableInput = new Proxy(Object.create(null) as { readonly title?: string }, {
      get() {
        untrustedInputReads += 1;
        throw new Error("input was read before provenance acceptance");
      },
    });
    const unreadableScope = (): {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    } => {
      const scope = { interaction: foreignInteraction } as Record<string, unknown>;
      for (const name of ["agentId", "sessionId"] as const) {
        Object.defineProperty(scope, name, {
          enumerable: true,
          get() {
            untrustedInputReads += 1;
            throw new Error(`${name} was read before provenance acceptance`);
          },
        });
      }
      return scope as {
        readonly interaction: VerifiedWebInteractionContext;
        readonly agentId: string;
        readonly sessionId: string;
      };
    };

    const cases: readonly Readonly<{ readonly name: string; readonly invoke: () => void }>[] = [
      {
        name: "provisionActorIdentity",
        invoke: () => { registry.provisionActorIdentity(unreadableAttribution, foreignIdentity); },
      },
      {
        name: "issueWebAuthSession",
        invoke: () => { registry.issueWebAuthSession(unreadableAttribution, foreignIdentity); },
      },
      {
        name: "listSelectableAgents",
        invoke: () => { registry.webListSelectableAgents(unreadableCredential, foreignInteraction); },
      },
      {
        name: "createSession",
        invoke: () => { registry.webCreateSession(unreadableCredential, unreadableScope(), unreadableInput); },
      },
      {
        name: "listSessions",
        invoke: () => { registry.webListSessions(unreadableCredential, unreadableScope()); },
      },
      {
        name: "openSession",
        invoke: () => { registry.webOpenSession(unreadableCredential, unreadableScope()); },
      },
      {
        name: "authorizeSessionMessage",
        invoke: () => { registry.webAuthorizeSessionMessage(unreadableCredential, unreadableScope()); },
      },
      {
        name: "authorizeSessionUpload",
        invoke: () => { registry.webAuthorizeSessionUpload(unreadableCredential, unreadableScope()); },
      },
      {
        name: "authorizeSessionDownload",
        invoke: () => { registry.webAuthorizeSessionDownload(unreadableCredential, unreadableScope()); },
      },
      {
        name: "authorizeSessionStatus",
        invoke: () => { registry.webAuthorizeSessionStatus(unreadableCredential, unreadableScope()); },
      },
      {
        name: "authorizeSessionResume",
        invoke: () => { registry.webAuthorizeSessionResume(unreadableCredential, unreadableScope()); },
      },
      {
        name: "authorizeSessionAbort",
        invoke: () => { registry.webAuthorizeSessionAbort(unreadableCredential, unreadableScope()); },
      },
      {
        name: "authorizeSessionRestore",
        invoke: () => { registry.webAuthorizeSessionRestore(unreadableCredential, unreadableScope()); },
      },
      {
        name: "archiveSession",
        invoke: () => { registry.webArchiveSession(unreadableCredential, unreadableScope()); },
      },
    ];

    for (const entry of cases) {
      untrustedInputReads = 0;
      const before = authorityDatabaseBytes(databasePath);
      const statements = withSqlDispatchTrace(() => {
        assert.throws(entry.invoke, expectCode("UNAUTHENTICATED"), entry.name);
      });
      assert.deepEqual(statements, [], `${entry.name} must dispatch zero SQL statements`);
      assert.equal(untrustedInputReads, 0, `${entry.name} must not inspect any later untrusted input`);
      assert.deepEqual(
        authorityDatabaseBytes(databasePath),
        before,
        `${entry.name} must leave the complete SQLite file set byte-exact`,
      );
    }
  } finally {
    cleanup();
  }
});

function actorSubject(actorId: ActorId) {
  return { kind: "ACTOR" as const, id: actorId };
}

function alphaConfiguration(prompt: string) {
  return {
    prompt,
    tools: { builtins: ["read", "write", "bash"], manifests: [] },
    skills: [],
    policy: {
      tenantNetworkEgress: "none",
      credentialProjection: "none",
      privilegedExternalEffects: "none",
      agentInvocation: "none",
    },
  };
}

function provisionPublishedAgent(
  registry: TestAdapter,
  actorId: ActorId,
  credential: WebAuthCredential,
  displayName = "Authorized Agent",
): AgentId {
  registry.setOrganizationAgentCreateGrant(OPERATOR, {
    subject: actorSubject(actorId),
    granted: true,
  });
  const created = registry.webCreateAgent(credential, { displayName }).value;
  registry.setAgentAdministrationGrant(OPERATOR, {
    agentId: created.agentId,
    action: "CONFIG_PUBLISH",
    subject: actorSubject(actorId),
    granted: true,
  });
  registry.webPublishConfiguration(credential, created.agentId, {
    expectedAgentRowVersion: created.rowVersion,
    schemaVersion: 1,
    configuration: alphaConfiguration("Authorized configuration"),
  });
  return created.agentId;
}

test("conversation allowlist and exact actor entitlement are independent mandatory gates", async () => {
  const { registry, databasePath, actorId, credential, cleanup } = await fixture();
  try {
    const agentId = provisionPublishedAgent(registry, actorId, credential);
    registry.provisionWebConversation(OPERATOR, {
      applicationId: "web",
      conversationId: "conversation-alpha",
      active: true,
    });
    const scope = webScope("web", "conversation-alpha", agentId);

    assert.throws(
      () => registry.webCreateSession(
        credential,
        { interaction: { ...scope.interaction }, agentId },
        {},
      ),
      expectCode("UNAUTHENTICATED"),
    );
    assert.throws(() => registry.webCreateSession(credential, scope, {}), expectCode("FORBIDDEN"));
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    assert.throws(() => registry.webCreateSession(credential, scope, {}), expectCode("FORBIDDEN"));

    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });
    const created = registry.webCreateSession(credential, scope, { title: "authorized" });
    assert.equal(created.value.agentId, agentId);
    assert.deepEqual(
      Object.keys(created.value).sort(),
      ["agentId", "archivedAtMs", "createdAtMs", "sessionId", "status", "title"],
      "ordinary Session responses omit internal actor, assertion, trace, and revision fields",
    );
    assert.equal(
      registry.getSession(OPERATOR.orgId, agentId, created.value.sessionId).createdByActorId,
      actorId,
    );

    const raw = new DatabaseSync(databasePath, { readOnly: true });
    try {
      const assertion = raw
        .prepare(
          `SELECT action, actor_id, agent_id, session_id, matched_subject_kind,
                  matched_subject_id, conversation_row_version,
                  allowlist_row_version, grant_row_version
           FROM platform_actor_assertions WHERE assertion_id = ?`,
        )
        .get(created.actorAssertionId) as Record<string, unknown>;
      assert.equal(assertion.action, "SESSION_CREATE");
      assert.equal(assertion.actor_id, actorId);
      assert.equal(assertion.agent_id, agentId);
      assert.equal(assertion.session_id, created.value.sessionId);
      assert.equal(assertion.matched_subject_kind, "ACTOR");
      assert.equal(assertion.matched_subject_id, actorId);
      assert.equal(assertion.conversation_row_version, 1);
      assert.equal(assertion.allowlist_row_version, 1);
      assert.equal(assertion.grant_row_version, 1);
    } finally {
      raw.close();
    }

    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "AGENT_SELECT",
      subject: actorSubject(actorId),
      granted: true,
    });
    const selection = registry.webListSelectableAgents(credential, scope.interaction);
    assert.deepEqual(selection.value.map((entry) => entry.agent.agentId), [agentId]);
    assert.deepEqual(
      Object.keys(selection.value[0]!.agent).sort(),
      ["agentId", "displayName", "status"],
      "Agent selection omits internal audit and configuration fields",
    );

    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: false });
    assert.throws(() => registry.webCreateSession(credential, scope, {}), expectCode("FORBIDDEN"));
    assert.equal(registry.listSessions(OPERATOR.orgId, agentId).length, 1);
  } finally {
    cleanup();
  }
});

test("Sessions remain exclusively bound to their verified Web conversation across restart", async () => {
  const fixtureState = await fixture({ subject: "provider-user-conversation-alpha" });
  const {
    registry,
    databasePath,
    actorId: actorAlpha,
    credential: credentialAlpha,
    closeControlPlane,
    cleanup,
  } = fixtureState;
  let reopened: TestControlPlane | undefined;
  try {
    const now = Date.now();
    const identityBeta = await IDENTITY_PAIR.issuer.verify({
      issuer: "https://identity.internal.example",
      subject: "provider-user-conversation-beta",
      providerIssuedAtMs: now,
      providerExpiresAtMs: now + 30_000,
    });
    const actorBeta = registry.provisionActorIdentity(OPERATOR, identityBeta).actorId;
    const credentialBeta = registry.issueWebAuthSession(OPERATOR, identityBeta).credential;
    const agentId = provisionPublishedAgent(
      registry,
      actorAlpha,
      credentialAlpha,
      "Conversation-bound Agent",
    );
    const scopeAlpha = webScope("web-alpha", "conversation-shared", agentId);
    const scopeBeta = webScope("web-beta", "conversation-shared", agentId);
    const actions: readonly InteractionAction[] = [
      "SESSION_CREATE",
      "SESSION_LIST",
      "SESSION_OPEN",
      "SESSION_ARCHIVE",
    ];
    const provisionExclusiveScope = (
      scope: ReturnType<typeof webScope>,
      actorId: ActorId,
    ): void => {
      registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
      registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
      for (const action of actions) {
        registry.setInteractionActionGrant(OPERATOR, {
          ...scope,
          action,
          subject: actorSubject(actorId),
          granted: true,
        });
      }
    };
    provisionExclusiveScope(scopeAlpha, actorAlpha);
    provisionExclusiveScope(scopeBeta, actorBeta);

    const sessionAlpha = registry.webCreateSession(
      credentialAlpha,
      scopeAlpha,
      { title: "alpha-only" },
    ).value;
    const sessionBeta = registry.webCreateSession(
      credentialBeta,
      scopeBeta,
      { title: "beta-only" },
    ).value;

    assert.throws(
      () => registry.webListSessions(credentialAlpha, scopeBeta),
      expectCode("FORBIDDEN"),
      "Actor Alpha has no entitlement in Beta's conversation",
    );
    assert.throws(
      () => registry.webListSessions(credentialBeta, scopeAlpha),
      expectCode("FORBIDDEN"),
      "Actor Beta has no entitlement in Alpha's conversation",
    );

    const assertExclusiveWebViews = (
      activeRegistry: TestAdapter,
      activeScopeAlpha: ReturnType<typeof webScope>,
      activeScopeBeta: ReturnType<typeof webScope>,
    ): void => {
      assert.deepEqual(
        activeRegistry.webListSessions(credentialAlpha, activeScopeAlpha).value
          .map((session) => session.sessionId),
        [sessionAlpha.sessionId],
      );
      assert.deepEqual(
        activeRegistry.webListSessions(credentialBeta, activeScopeBeta).value
          .map((session) => session.sessionId),
        [sessionBeta.sessionId],
      );
      assert.equal(
        activeRegistry.webOpenSession(
          credentialAlpha,
          { ...activeScopeAlpha, sessionId: sessionAlpha.sessionId },
        ).value.sessionId,
        sessionAlpha.sessionId,
      );
      assert.equal(
        activeRegistry.webOpenSession(
          credentialBeta,
          { ...activeScopeBeta, sessionId: sessionBeta.sessionId },
        ).value.sessionId,
        sessionBeta.sessionId,
      );
      assert.throws(
        () => activeRegistry.webOpenSession(
          credentialAlpha,
          { ...activeScopeAlpha, sessionId: sessionBeta.sessionId },
        ),
        expectCode("NOT_FOUND"),
      );
      assert.throws(
        () => activeRegistry.webOpenSession(
          credentialBeta,
          { ...activeScopeBeta, sessionId: sessionAlpha.sessionId },
        ),
        expectCode("NOT_FOUND"),
      );
      assert.throws(
        () => activeRegistry.webArchiveSession(
          credentialAlpha,
          { ...activeScopeAlpha, sessionId: sessionBeta.sessionId },
        ),
        expectCode("NOT_FOUND"),
      );
      assert.throws(
        () => activeRegistry.webArchiveSession(
          credentialBeta,
          { ...activeScopeBeta, sessionId: sessionAlpha.sessionId },
        ),
        expectCode("NOT_FOUND"),
      );
      assert.equal(
        activeRegistry.getSession(OPERATOR.orgId, agentId, sessionAlpha.sessionId).status,
        "ACTIVE",
      );
      assert.equal(
        activeRegistry.getSession(OPERATOR.orgId, agentId, sessionBeta.sessionId).status,
        "ACTIVE",
      );
    };

    assertExclusiveWebViews(registry, scopeAlpha, scopeBeta);
    const boundAlpha = registry.getSession(OPERATOR.orgId, agentId, sessionAlpha.sessionId);

    const raw = new DatabaseSync(databasePath);
    try {
      const persistedBinding = (sessionId: string): [string, string] => {
        const row = raw.prepare(
          `SELECT application_id, conversation_id
           FROM web_session_bindings
           WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        ).get(OPERATOR.orgId, agentId, sessionId) as {
          readonly application_id: string;
          readonly conversation_id: string;
        };
        return [row.application_id, row.conversation_id];
      };
      assert.deepEqual(
        persistedBinding(sessionAlpha.sessionId),
        [scopeAlpha.applicationId, scopeAlpha.conversationId],
      );
      assert.deepEqual(
        persistedBinding(sessionBeta.sessionId),
        [scopeBeta.applicationId, scopeBeta.conversationId],
      );
      assert.deepEqual(raw.prepare("PRAGMA foreign_key_check").all(), []);

      const conversationForeignKeyColumns = (
        raw.prepare("PRAGMA foreign_key_list(web_session_bindings)").all() as {
          readonly table: string;
          readonly from: string;
        }[]
      )
        .filter((entry) => entry.table === "web_conversation_agents")
        .map((entry) => entry.from)
        .sort();
      assert.deepEqual(
        conversationForeignKeyColumns,
        ["agent_id", "application_id", "conversation_id", "org_id"],
      );
      const requiredBindingForeignKeyColumns = (
        raw.prepare("PRAGMA foreign_key_list(platform_sessions)").all() as {
          readonly table: string;
          readonly from: string;
        }[]
      )
        .filter((entry) => entry.table === "web_session_bindings")
        .map((entry) => entry.from)
        .sort();
      assert.deepEqual(requiredBindingForeignKeyColumns, ["agent_id", "org_id", "session_id"]);
      assert.throws(
        () => raw.prepare(
          `UPDATE web_session_bindings
           SET application_id = ?, conversation_id = ?
           WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        ).run(
          scopeBeta.applicationId,
          scopeBeta.conversationId,
          OPERATOR.orgId,
          agentId,
          sessionAlpha.sessionId,
        ),
        /immutable/i,
        "the immutable Session binding cannot be reassigned even to another valid conversation",
      );

      const forgedSessionId = `ses_${"Q".repeat(22)}`;
      const forgedAssertionId = `asn_${"Q".repeat(22)}`;
      raw.exec("BEGIN");
      try {
        raw.prepare(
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
        ).run(forgedAssertionId, forgedSessionId, boundAlpha.createdByActorAssertionId);
        raw.prepare(
          `INSERT INTO platform_sessions
             (org_id, agent_id, session_id, title, status, created_config_version,
              created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
              archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms)
           SELECT org_id, agent_id, ?, title, 'ACTIVE', created_config_version,
                  created_by_actor_id, ?, created_trace_id, created_at_ms,
                  NULL, NULL, NULL, NULL
           FROM platform_sessions
           WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        ).run(
          forgedSessionId,
          forgedAssertionId,
          OPERATOR.orgId,
          agentId,
          sessionAlpha.sessionId,
        );
        assert.throws(
          () => raw.prepare(
            `INSERT INTO web_session_bindings
               (org_id, agent_id, session_id, application_id, conversation_id)
             VALUES (?, ?, ?, ?, ?)`,
          ).run(
            OPERATOR.orgId,
            agentId,
            forgedSessionId,
            scopeBeta.applicationId,
            scopeBeta.conversationId,
          ),
          /creation assertion scope mismatch/i,
          "a valid create assertion from one conversation cannot be attached to another binding",
        );
      } finally {
        raw.exec("ROLLBACK");
      }
    } finally {
      raw.close();
    }

    closeControlPlane();
    reopened = openTestControlPlane(databasePath);
    const restartedRegistry = testAdapter(reopened);
    const restartedScopeAlpha = webScope("web-alpha", "conversation-shared", agentId);
    const restartedScopeBeta = webScope("web-beta", "conversation-shared", agentId);
    assertExclusiveWebViews(restartedRegistry, restartedScopeAlpha, restartedScopeBeta);
    assert.equal(
      restartedRegistry.webArchiveSession(
        credentialAlpha,
        { ...restartedScopeAlpha, sessionId: sessionAlpha.sessionId },
      ).value.status,
      "ARCHIVED",
    );
    assert.equal(
      restartedRegistry.webArchiveSession(
        credentialBeta,
        { ...restartedScopeBeta, sessionId: sessionBeta.sessionId },
      ).value.status,
      "ARCHIVED",
    );
  } finally {
    reopened?.close();
    cleanup();
  }
});

test("every Session interaction action has a hard-coded Web authorization surface", async () => {
  const { registry, databasePath, actorId, credential, cleanup } = await fixture();
  try {
    const agentId = provisionPublishedAgent(registry, actorId, credential, "Action Agent");
    const scope = webScope("web-actions", "conversation-actions", agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });
    const session = registry.webCreateSession(credential, scope, { title: "all actions" }).value;
    const sessionScope = { ...scope, sessionId: session.sessionId };
    const actions = [
      ["SESSION_MESSAGE", registry.webAuthorizeSessionMessage],
      ["SESSION_UPLOAD", registry.webAuthorizeSessionUpload],
      ["SESSION_DOWNLOAD", registry.webAuthorizeSessionDownload],
      ["SESSION_STATUS", registry.webAuthorizeSessionStatus],
      ["SESSION_RESUME", registry.webAuthorizeSessionResume],
      ["SESSION_ABORT", registry.webAuthorizeSessionAbort],
      ["SESSION_RESTORE", registry.webAuthorizeSessionRestore],
    ] as const;

    const raw = new DatabaseSync(databasePath, { readOnly: true });
    try {
      for (const [action, authorize] of actions) {
        assert.throws(() => authorize(credential, sessionScope), expectCode("FORBIDDEN"));
        registry.setInteractionActionGrant(OPERATOR, {
          ...scope,
          action,
          subject: actorSubject(actorId),
          granted: true,
        });
        const result = authorize(credential, sessionScope);
        assert.equal(result.value.sessionId, session.sessionId);
        const assertion = raw.prepare(
          `SELECT action, application_id, conversation_id, agent_id, session_id
           FROM platform_actor_assertions WHERE assertion_id = ?`,
        ).get(result.actorAssertionId) as Record<string, unknown>;
        assert.deepEqual({ ...assertion }, {
          action,
          application_id: scope.applicationId,
          conversation_id: scope.conversationId,
          agent_id: agentId,
          session_id: session.sessionId,
        });
        registry.setInteractionActionGrant(OPERATOR, {
          ...scope,
          action,
          subject: actorSubject(actorId),
          granted: false,
        });
        assert.throws(() => authorize(credential, sessionScope), expectCode("FORBIDDEN"));
      }
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("group and role grants match only provider-verified auth-session subjects", async () => {
  const { registry, actorId, credential, cleanup } = await fixture({
    groups: ["research"],
    roles: ["developer"],
  });
  try {
    const agentId = provisionPublishedAgent(registry, actorId, credential);
    const scope = webScope("web", "shared-research", agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });

    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: {
        kind: "GROUP",
        issuer: "https://identity.internal.example",
        id: "research",
      },
      granted: true,
    });
    assert.equal(registry.webCreateSession(credential, scope, {}).value.status, "ACTIVE");

    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: {
        kind: "GROUP",
        issuer: "https://identity.internal.example",
        id: "research",
      },
      granted: false,
    });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: {
        kind: "ROLE",
        issuer: "https://identity.internal.example",
        id: "developer",
      },
      granted: true,
    });
    assert.equal(registry.webCreateSession(credential, scope, {}).value.status, "ACTIVE");

    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: {
        kind: "ROLE",
        issuer: "https://identity.internal.example",
        id: "unverified-admin",
      },
      granted: true,
    });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: {
        kind: "ROLE",
        issuer: "https://identity.internal.example",
        id: "developer",
      },
      granted: false,
    });
    assert.throws(() => registry.webCreateSession(credential, scope, {}), expectCode("FORBIDDEN"));
  } finally {
    cleanup();
  }
});

test("conversation grants cannot publish configuration and exact actions are not reusable", async () => {
  const { registry, actorId, credential, cleanup } = await fixture();
  try {
    registry.setOrganizationAgentCreateGrant(OPERATOR, {
      subject: actorSubject(actorId),
      granted: true,
    });
    const agent = registry.webCreateAgent(credential, { displayName: "Separated Admin" }).value;
    const scope = webScope("web", "conversation-admin-separation", agent.agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });

    assert.throws(
      () => registry.webPublishConfiguration(credential, agent.agentId, {
        expectedAgentRowVersion: agent.rowVersion,
        schemaVersion: 1,
        configuration: alphaConfiguration("unauthorized conversation grant"),
      }),
      expectCode("FORBIDDEN"),
    );
    assert.equal(registry.getAgent(OPERATOR.orgId, agent.agentId).currentConfigVersion, null);

    registry.setAgentAdministrationGrant(OPERATOR, {
      agentId: agent.agentId,
      action: "CONFIG_PUBLISH",
      subject: actorSubject(actorId),
      granted: true,
    });
    registry.webPublishConfiguration(credential, agent.agentId, {
      expectedAgentRowVersion: agent.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("separated administration"),
    });
    const session = registry.webCreateSession(credential, scope, {}).value;
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_OPEN",
      subject: actorSubject(actorId),
      granted: true,
    });
    assert.equal(registry.webOpenSession(credential, { ...scope, sessionId: session.sessionId }).value.sessionId, session.sessionId);
    assert.throws(
      () => registry.webArchiveSession(credential, { ...scope, sessionId: session.sessionId }),
      expectCode("FORBIDDEN"),
    );
    assert.equal(registry.getSession(OPERATOR.orgId, agent.agentId, session.sessionId).status, "ACTIVE");
  } finally {
    cleanup();
  }
});

test("Agent-administrator grants are exact, revocable, and independent per Agent", async () => {
  const { registry, actorId, credential, cleanup } = await fixture();
  try {
    registry.setOrganizationAgentCreateGrant(OPERATOR, {
      subject: actorSubject(actorId),
      granted: true,
    });
    const left = registry.webCreateAgent(credential, { displayName: "Admin Left" }).value;
    const right = registry.webCreateAgent(credential, { displayName: "Admin Right" }).value;
    registry.setOrganizationAgentCreateGrant(OPERATOR, {
      subject: actorSubject(actorId),
      granted: false,
    });
    assert.throws(
      () => registry.webCreateAgent(credential, { displayName: "Denied Third Agent" }),
      expectCode("FORBIDDEN"),
    );

    registry.setAgentAdministrationGrant(OPERATOR, {
      agentId: left.agentId,
      action: "CONFIG_PUBLISH",
      subject: actorSubject(actorId),
      granted: true,
    });
    registry.webPublishConfiguration(credential, left.agentId, {
      expectedAgentRowVersion: left.rowVersion,
      schemaVersion: 1,
      configuration: alphaConfiguration("revision 1"),
    });
    assert.throws(
      () => registry.webPublishConfiguration(credential, right.agentId, {
        expectedAgentRowVersion: right.rowVersion,
        schemaVersion: 1,
        configuration: alphaConfiguration("forged"),
      }),
      expectCode("FORBIDDEN"),
    );

    registry.setAgentAdministrationGrant(OPERATOR, {
      agentId: left.agentId,
      action: "CONFIG_PUBLISH",
      subject: actorSubject(actorId),
      granted: false,
    });
    assert.throws(
      () => registry.webPublishConfiguration(credential, left.agentId, {
        expectedAgentRowVersion: left.rowVersion + 1,
        schemaVersion: 1,
        configuration: alphaConfiguration("revision 2"),
      }),
      expectCode("FORBIDDEN"),
    );

    registry.setAgentAdministrationGrant(OPERATOR, {
      agentId: left.agentId,
      action: "CONFIG_ROLLBACK",
      subject: actorSubject(actorId),
      granted: true,
    });
    assert.equal(
      registry.webRollbackConfiguration(credential, left.agentId, {
        targetVersion: 1,
        expectedAgentRowVersion: left.rowVersion + 1,
      }).value.currentConfigVersion,
      1,
      "rollback checks its own grant even when publish has been revoked",
    );
  } finally {
    cleanup();
  }
});

test("stale policy writes cannot resurrect revoked interaction or administration authority", async () => {
  const { registry, databasePath, actorId, credential, cleanup } = await fixture();
  try {
    const agentId = provisionPublishedAgent(registry, actorId, credential, "CAS Policy Agent");
    const scope = webScope("web", "conversation-policy-cas", agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });

    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: false,
    });
    assert.throws(
      () => registry.setInteractionActionGrant(OPERATOR, {
        ...scope,
        action: "SESSION_CREATE",
        subject: actorSubject(actorId),
        granted: true,
        expectedRowVersion: 1,
      }),
      expectCode("REVISION_CONFLICT"),
    );

    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: false });
    assert.throws(
      () => registry.setConversationAgentAllowlist(OPERATOR, {
        ...scope,
        allowed: true,
        expectedRowVersion: 1,
      }),
      expectCode("REVISION_CONFLICT"),
    );

    registry.provisionWebConversation(OPERATOR, { ...scope, active: false });
    assert.throws(
      () => registry.provisionWebConversation(OPERATOR, {
        ...scope,
        active: true,
        expectedRowVersion: 1,
      }),
      expectCode("REVISION_CONFLICT"),
    );

    registry.setAgentAdministrationGrant(OPERATOR, {
      agentId,
      action: "CONFIG_PUBLISH",
      subject: actorSubject(actorId),
      granted: false,
    });
    assert.throws(
      () => registry.setAgentAdministrationGrant(OPERATOR, {
        agentId,
        action: "CONFIG_PUBLISH",
        subject: actorSubject(actorId),
        granted: true,
        expectedRowVersion: 1,
      }),
      expectCode("REVISION_CONFLICT"),
    );

    registry.setOrganizationAgentCreateGrant(OPERATOR, {
      subject: actorSubject(actorId),
      granted: false,
    });
    assert.throws(
      () => registry.setOrganizationAgentCreateGrant(OPERATOR, {
        subject: actorSubject(actorId),
        granted: true,
        expectedRowVersion: 1,
      }),
      expectCode("REVISION_CONFLICT"),
    );

    const raw = new DatabaseSync(databasePath, { readOnly: true });
    try {
      for (const table of [
        "web_conversations",
        "web_conversation_agents",
        "web_interaction_action_grants",
        "platform_agent_admin_action_grants",
        "platform_org_admin_action_grants",
      ]) {
        const row = raw.prepare(`SELECT status, row_version FROM ${table} ORDER BY row_version DESC LIMIT 1`)
          .get() as { status: string; row_version: number };
        assert.equal(row.status, "REVOKED", `${table} remains revoked`);
        assert.equal(row.row_version, 2, `${table} retains the winning CAS revision`);
      }
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("forged or revoked Web credentials fail before assertions or platform mutations", async () => {
  const { registry, databasePath, actorId, credential, authSessionId, cleanup } = await fixture();
  try {
    const agentId = provisionPublishedAgent(registry, actorId, credential);
    const scope = webScope("web", "conversation-revoke", agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });

    const writer = new DatabaseSync(databasePath);
    try {
      writer.exec("BEGIN IMMEDIATE");
      assert.throws(
        () => registry.webCreateSession({ token: `wat_${"Z".repeat(43)}` }, scope, {}),
        expectCode("UNAUTHENTICATED"),
        "an invalid bearer is rejected by the read-only preflight without waiting for the writer lock",
      );
    } finally {
      if (writer.isTransaction) writer.exec("ROLLBACK");
      writer.close();
    }

    const raw = new DatabaseSync(databasePath, { readOnly: true });
    const assertionCount = (): number =>
      (raw.prepare("SELECT COUNT(*) AS count FROM platform_actor_assertions").get() as { count: number }).count;
    try {
      const stored = raw
        .prepare("SELECT token_digest FROM web_auth_sessions WHERE auth_session_id = ?")
        .get(authSessionId) as { token_digest: string };
      assert.match(stored.token_digest, /^[a-f0-9]{64}$/);
      assert.notEqual(stored.token_digest, credential.token);
      const before = assertionCount();
      assert.throws(
        () => registry.webCreateSession({ token: `wat_${"A".repeat(43)}` }, scope, {}),
        expectCode("UNAUTHENTICATED"),
      );
      assert.equal(assertionCount(), before);
      assert.equal(registry.listSessions(OPERATOR.orgId, agentId).length, 0);

      registry.revokeWebAuthSession(OPERATOR, authSessionId);
      assert.throws(() => registry.webCreateSession(credential, scope, {}), expectCode("UNAUTHENTICATED"));
      assert.equal(assertionCount(), before);
      assert.equal(registry.listSessions(OPERATOR.orgId, agentId).length, 0);
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("Actor revocation invalidates every bearer session and stores no raw provider subject", async () => {
  const {
    registry,
    databasePath,
    actorId,
    credential,
    verifiedIdentity,
    cleanup,
  } = await fixture();
  try {
    const second = registry.issueWebAuthSession(OPERATOR, verifiedIdentity);
    const agentId = provisionPublishedAgent(registry, actorId, credential, "Offboarding Agent");
    const scope = webScope("web", "conversation-offboarding", agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });

    const raw = new DatabaseSync(databasePath, { readOnly: true });
    const assertionCount = (): number =>
      (raw.prepare("SELECT COUNT(*) AS count FROM platform_actor_assertions").get() as { count: number }).count;
    try {
      const before = assertionCount();
      const revoked = registry.revokeActorIdentity(OPERATOR, actorId);
      assert.equal(revoked.status, "REVOKED");
      assert.equal(registry.revokeActorIdentity(OPERATOR, actorId).status, "REVOKED");

      for (const denied of [credential, second.credential]) {
        assert.throws(() => registry.webCreateSession(denied, scope, {}), expectCode("UNAUTHENTICATED"));
      }
      assert.throws(
        () => registry.issueWebAuthSession(OPERATOR, verifiedIdentity),
        expectCode("FORBIDDEN"),
      );
      assert.equal(assertionCount(), before);
      assert.equal(registry.listSessions(OPERATOR.orgId, agentId).length, 0);

      const actorColumns = (raw.prepare("PRAGMA table_info(platform_actor_identities)").all() as { name: string }[])
        .map((column) => column.name);
      const authColumns = (raw.prepare("PRAGMA table_info(web_auth_sessions)").all() as { name: string }[])
        .map((column) => column.name);
      assert.equal(actorColumns.includes("provider_subject"), false);
      assert.equal(authColumns.includes("provider_subject"), false);
      const persisted = raw
        .prepare(
          `SELECT provider_subject_digest
           FROM platform_actor_identities WHERE org_id = ? AND actor_id = ?`,
        )
        .get(OPERATOR.orgId, actorId) as { provider_subject_digest: string };
      assert.match(persisted.provider_subject_digest, /^[a-f0-9]{64}$/);
      assert.notEqual(persisted.provider_subject_digest, verifiedIdentity.subject);
      const rawSubjectAuditCount = raw
        .prepare(
          `SELECT COUNT(*) AS count FROM platform_administration_audit_events
           WHERE instr(payload_json, ?) > 0`,
        )
        .get(verifiedIdentity.subject) as { count: number };
      assert.equal(rawSubjectAuditCount.count, 0);
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("expired auth sessions and unavailable policy storage fail closed without cached grants", async () => {
  const expiredFixture = await fixture({ identityTtlMs: 500 });
  try {
    const { registry, actorId, credential } = expiredFixture;
    const agentId = provisionPublishedAgent(registry, actorId, credential, "Expiry Agent");
    const scope = webScope("web", "conversation-expiry", agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });
    await new Promise((resolve) => setTimeout(resolve, 550));
    assert.throws(() => registry.webCreateSession(credential, scope, {}), expectCode("UNAUTHENTICATED"));
    assert.equal(registry.listSessions(OPERATOR.orgId, agentId).length, 0);
  } finally {
    expiredFixture.cleanup();
  }

  const busyFixture = await fixture({ timeoutMs: 1 });
  try {
    const { registry, databasePath, actorId, credential } = busyFixture;
    const agentId = provisionPublishedAgent(registry, actorId, credential, "Busy Agent");
    const scope = webScope("web", "conversation-busy", agentId);
    registry.provisionWebConversation(OPERATOR, { ...scope, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...scope, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...scope,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });
    const lock = new DatabaseSync(databasePath);
    try {
      lock.exec("BEGIN IMMEDIATE");
      assert.throws(() => registry.webCreateSession(credential, scope, {}), expectCode("UNAVAILABLE"));
    } finally {
      if (lock.isTransaction) lock.exec("ROLLBACK");
      lock.close();
    }
    assert.equal(registry.listSessions(OPERATOR.orgId, agentId).length, 0);
  } finally {
    busyFixture.cleanup();
  }
});

test("an Agent A conversation grant cannot reach Agent B", async () => {
  const { registry, actorId, credential, cleanup } = await fixture();
  try {
    const agentA = provisionPublishedAgent(registry, actorId, credential, "Agent A");
    const agentB = provisionPublishedAgent(registry, actorId, credential, "Agent B");
    const conversation = webScope("web", "agent-a-only", agentA);
    registry.provisionWebConversation(OPERATOR, { ...conversation, active: true });
    registry.setConversationAgentAllowlist(OPERATOR, { ...conversation, agentId: agentA, allowed: true });
    registry.setInteractionActionGrant(OPERATOR, {
      ...conversation,
      agentId: agentA,
      action: "SESSION_CREATE",
      subject: actorSubject(actorId),
      granted: true,
    });

    assert.equal(
      registry.webCreateSession(credential, conversation, {}).value.agentId,
      agentA,
    );
    assert.throws(
      () => registry.webCreateSession(credential, { ...conversation, agentId: agentB }, {}),
      expectCode("FORBIDDEN"),
    );
    assert.equal(registry.listSessions(OPERATOR.orgId, agentB).length, 0);
  } finally {
    cleanup();
  }
});
