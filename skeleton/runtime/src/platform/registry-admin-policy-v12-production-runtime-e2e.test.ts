import assert from "node:assert/strict";
import { chmodSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";

import type {
  AgentConfigurationV1,
  SkillVersionId,
  ToolManifestVersionId,
} from "./agent-config-v1.ts";
import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestContext,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  openRegistryAdminPolicyV12LocalKernel,
  type RegistryAdminPolicyV12LocalKernelInput,
} from "./registry-admin-policy-v12-local-kernel.ts";
import type {
  RegistryAdminPolicyV12ProductionRuntime,
} from "./registry-admin-policy-v12-production-runtime.ts";
import {
  capturePlatformServicePrincipalSeed,
  type PlatformServicePrincipalSeed,
} from "./service-principal-seed-v1.ts";
import {
  inspectCanonicalRegistryRequestV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryCreateAgentInputV12,
  type RegistryCreateSessionInputV12,
  type RegistryCreateWebConversationInputV12,
  type RegistryOpenSessionInputV12,
  type RegistrySetAgentAdminActionGrantInputV12,
  type RegistrySetConversationAgentMembershipInputV12,
  type RegistrySetInteractionActionGrantInputV12,
  type RegistrySetOrgAdminActionGrantInputV12,
  type RegistrySetWebConversationStatusInputV12,
} from "./registry-admin-policy-v12.ts";
import type {
  RegistryPublishSkillVersionInputV12,
  RegistryPublishToolManifestInputV12,
} from "./registry-agent-assets-v12-operations.ts";
import type {
  RegistrySkillFileV2Input,
  RegistryToolManifestV2,
} from "./registry-agent-assets-v2.ts";
import type {
  RegistryPublishAgentConfigurationInputV12,
} from "./registry-agent-configuration-v12-operations.ts";

const ROOT = new Uint8Array(32).fill(0x73);
const EXPECTED_ROUTE_TAGS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
const UTF8 = new TextEncoder();

const TOOL_MANIFEST: RegistryToolManifestV2 = Object.freeze({
  name: "readme",
  label: "Read me",
  description: "Read one retained file",
  parameters: Object.freeze({ type: "object", properties: Object.freeze({}) }),
  run: Object.freeze({ read: Object.freeze({ path: "README.md" }) }),
});

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(result);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function seedBootstrapOrgGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grants(
         org_id, action, subject_kind, subject_issuer, subject_id, current_revision
       ) VALUES (?, 'ORG_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1)`,
    ).run(context.orgId, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grant_revisions(
         org_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id,
         changed_by_actor_id, changed_by_actor_assertion_id,
         changed_by_audit_event_id, seeded_by_service_principal_id,
         change_trace_id, changed_at_ms
       ) VALUES (
         ?, 'ORG_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1, 'ACTIVE', NULL,
         NULL, NULL, NULL, ?, 'trc_EEEEEEEEEEEEEEEEEEEEEE',
         CAST(unixepoch('subsec') * 1000 AS INTEGER)
       )`,
    ).run(
      context.orgId,
      context.issuer,
      context.roleSubjectId,
      context.servicePrincipalId,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function authenticatedContexts(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): Readonly<{
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
}> {
  const row = bigintStatement(
    database,
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE org_id COLLATE BINARY = ? COLLATE BINARY
        AND application_id COLLATE BINARY = ? COLLATE BINARY
        AND installation_id COLLATE BINARY = ? COLLATE BINARY
        AND auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(
    context.orgId,
    context.applicationId,
    context.installationId,
    context.authSessionId,
  );
  assert.equal(typeof row?.expires_at_ms, "bigint");
  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", context.orgId],
    ["applicationId", context.applicationId],
    ["installationId", context.installationId],
    ["authSessionId", context.authSessionId],
    ["actorId", context.actorId],
    ["providerIssuer", context.issuer],
    ["expiresAtMs", row!.expires_at_ms],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", context.servicePrincipalId],
  ]);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept",
    function accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
      if (value !== request) throw new TypeError("foreign request identity");
      return request;
    },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept",
    function accept(value: unknown): RegistryAuthenticatedServiceContextV12 {
      if (value !== service) throw new TypeError("foreign service identity");
      return service;
    },
  ]]);
  return Object.freeze({ request, service, requestAcceptor, serviceAcceptor });
}

function runtimeInput(
  databasePath: string,
  servicePrincipalSeed: PlatformServicePrincipalSeed,
  requestAcceptor: RegistryAuthenticatedRequestAcceptorV12,
  serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12,
): RegistryAdminPolicyV12LocalKernelInput {
  return exactRecord([
    ["databasePath", databasePath],
    ["servicePrincipalSeed", servicePrincipalSeed],
    ["requestAcceptor", requestAcceptor],
    ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", ROOT],
  ]);
}

function setOrgGrant(
  runtime: RegistryAdminPolicyV12ProductionRuntime,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  context: RegistryAdminPolicyV12MainlineTestContext,
  targetAction: RegistrySetOrgAdminActionGrantInputV12["targetAction"],
): void {
  const input = exactRecord<RegistrySetOrgAdminActionGrantInputV12>([
    ["targetAction", targetAction],
    ["subjectKind", "ROLE"],
    ["subjectIssuer", context.issuer],
    ["subjectId", context.roleSubjectId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const prepared = runtime.registryWriter.prepareSetOrgAdminActionGrant(
    request,
    service,
    input,
  );
  const committed = runtime.registryWriter.commitSetOrgAdminActionGrant(
    request,
    service,
    input,
    prepared.operationHandle,
  );
  assert.equal(committed.kind, "CHANGED");
  if (committed.kind === "CHANGED") assert.equal(committed.revision, "1");
}

function setAgentGrant(
  runtime: RegistryAdminPolicyV12ProductionRuntime,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
  targetAction: RegistrySetAgentAdminActionGrantInputV12["targetAction"],
): void {
  const input = exactRecord<RegistrySetAgentAdminActionGrantInputV12>([
    ["agentId", agentId],
    ["targetAction", targetAction],
    ["subjectKind", "ROLE"],
    ["subjectIssuer", context.issuer],
    ["subjectId", context.roleSubjectId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const prepared = runtime.registryWriter.prepareSetAgentAdminActionGrant(
    request,
    service,
    input,
  );
  const committed = runtime.registryWriter.commitSetAgentAdminActionGrant(
    request,
    service,
    input,
    prepared.operationHandle,
  );
  assert.equal(committed.kind, "CHANGED");
  if (committed.kind === "CHANGED") assert.equal(committed.revision, "1");
}

function setInteractionGrant(
  runtime: RegistryAdminPolicyV12ProductionRuntime,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  context: RegistryAdminPolicyV12MainlineTestContext,
  conversationId: string,
  agentId: string,
  targetAction: RegistrySetInteractionActionGrantInputV12["targetAction"],
): void {
  const input = exactRecord<RegistrySetInteractionActionGrantInputV12>([
    ["conversationId", conversationId],
    ["agentId", agentId],
    ["targetAction", targetAction],
    ["subjectKind", "ROLE"],
    ["subjectIssuer", context.issuer],
    ["subjectId", context.roleSubjectId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const prepared = runtime.registryWriter.prepareSetInteractionActionGrant(
    request,
    service,
    input,
  );
  const committed = runtime.registryWriter.commitSetInteractionActionGrant(
    request,
    service,
    input,
    prepared.operationHandle,
  );
  assert.equal(committed.kind, "CHANGED");
  if (committed.kind === "CHANGED") assert.equal(committed.revision, "1");
}

function toolInput(agentId: string): RegistryPublishToolManifestInputV12 {
  return exactRecord([
    ["agentId", agentId],
    ["toolManifest", TOOL_MANIFEST],
  ]);
}

function skillInput(agentId: string): RegistryPublishSkillVersionInputV12 {
  const files: readonly RegistrySkillFileV2Input[] = Object.freeze([Object.freeze({
    path: "SKILL.md",
    mode: 0o444 as const,
    content: UTF8.encode(
      "---\nname: runtime-skill\ndescription: Runtime E2E skill\n---\nUse exactly.\n",
    ),
  })]);
  return exactRecord([
    ["agentId", agentId],
    ["files", files],
  ]);
}

function configurationInput(
  agentId: string,
  toolId: string,
  skillId: string,
): RegistryPublishAgentConfigurationInputV12 {
  const configuration = exactRecord<AgentConfigurationV1>([
    ["prompt", "Run the complete Registry production chain exactly."],
    ["tools", exactRecord([
      ["builtins", Object.freeze([])],
      ["manifests", Object.freeze([toolId as ToolManifestVersionId])],
    ])],
    ["skills", Object.freeze([skillId as SkillVersionId])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"],
      ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"],
      ["agentInvocation", "none"],
    ])],
  ]);
  return exactRecord([
    ["agentId", agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", configuration],
  ]);
}

function inspectStoredDatabase(databasePath: string): Readonly<{
  readonly operationCount: bigint;
  readonly routeTags: Set<number>;
  readonly foreignKeyViolations: readonly unknown[];
}> {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
    readBigInts: true,
  });
  try {
    const operationCount = bigintStatement(
      database,
      "SELECT count(*) AS count FROM main.web_registry_write_operations",
    ).get()!.count as bigint;
    const rows = database.prepare(
      `SELECT canonical_request_bytes
         FROM main.web_registry_write_operations
        ORDER BY operation_id COLLATE BINARY`,
    ).all();
    const routeTags = new Set<number>();
    for (const row of rows) {
      const canonicalRequestBytes = row.canonical_request_bytes;
      assert.ok(canonicalRequestBytes instanceof Uint8Array);
      routeTags.add(
        inspectCanonicalRegistryRequestV12(
          new Uint8Array(canonicalRequestBytes),
        ).routeTag,
      );
    }
    return Object.freeze({
      operationCount,
      routeTags,
      foreignKeyViolations: database.prepare("PRAGMA main.foreign_key_check").all(),
    });
  } finally {
    database.close();
  }
}

test("production runtime persists and reopens the complete canonical 01..0b chain", async () => {
  const directory = mkdtempSync(join(tmpdir(), "registry-production-runtime-e2e-"));
  const databasePath = join(directory, "registry.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  let firstRuntime: RegistryAdminPolicyV12ProductionRuntime | null = null;
  let secondRuntime: RegistryAdminPolicyV12ProductionRuntime | null = null;
  try {
    const contexts = authenticatedContexts(fixture.database, fixture.context);
    seedBootstrapOrgGrant(fixture.database, fixture.context);
    const bootstrapActions = fixture.database.prepare(
      `SELECT action
         FROM main.platform_org_admin_action_grants
        ORDER BY action COLLATE BINARY`,
    ).all().map((row) => row.action);
    assert.deepEqual(bootstrapActions, ["AGENT_CREATE", "ORG_ADMIN_GRANT_MANAGE"]);
    fixture.database.close();
    chmodSync(databasePath, 0o600);

    const input = runtimeInput(
      databasePath,
      capturePlatformServicePrincipalSeed(fixture.context.servicePrincipalId),
      contexts.requestAcceptor,
      contexts.serviceAcceptor,
    );
    firstRuntime = openRegistryAdminPolicyV12LocalKernel(input);

    for (const action of [
      "AGENT_ADMIN_GRANT_MANAGE",
      "CONVERSATION_MANAGE",
      "ADMIN_AGENT_LIST",
    ] as const) {
      setOrgGrant(
        firstRuntime,
        contexts.request,
        contexts.service,
        fixture.context,
        action,
      );
    }

    const createAgent = exactRecord<RegistryCreateAgentInputV12>([
      ["displayName", "Complete Runtime Agent"],
    ]);
    const preparedAgent = firstRuntime.registryWriter.prepareCreateAgent(
      contexts.request,
      contexts.service,
      createAgent,
    );
    const agent = firstRuntime.registryWriter.commitCreateAgent(
      contexts.request,
      contexts.service,
      createAgent,
      preparedAgent.operationHandle,
    );
    assert.equal(agent.kind, "CREATED");

    for (const action of [
      "ASSET_PUBLISH",
      "CONFIG_PUBLISH",
      "INTERACTION_POLICY_MANAGE",
    ] as const) {
      setAgentGrant(
        firstRuntime,
        contexts.request,
        contexts.service,
        fixture.context,
        agent.agentId,
        action,
      );
    }

    const toolPublication = toolInput(agent.agentId);
    const preparedTool = firstRuntime.assetWriter.preparePublishToolManifestV2(
      contexts.request,
      contexts.service,
      toolPublication,
    );
    const tool = firstRuntime.assetWriter.commitPublishToolManifestV2(
      contexts.request,
      contexts.service,
      toolPublication,
      preparedTool.operationHandle,
    );
    assert.equal(tool.kind, "PUBLISHED");

    const skillPublication = skillInput(agent.agentId);
    const preparedSkill = firstRuntime.assetWriter.preparePublishSkillVersionV2(
      contexts.request,
      contexts.service,
      skillPublication,
    );
    const skill = firstRuntime.assetWriter.commitPublishSkillVersionV2(
      contexts.request,
      contexts.service,
      skillPublication,
      preparedSkill.operationHandle,
    );
    assert.equal(skill.kind, "PUBLISHED");

    const configurationPublication = configurationInput(
      agent.agentId,
      tool.assetVersionId,
      skill.assetVersionId,
    );
    const preparedConfiguration =
      firstRuntime.configurationWriter.preparePublishAgentConfigurationV2(
        contexts.request,
        contexts.service,
        configurationPublication,
      );
    const configuration =
      firstRuntime.configurationWriter.commitPublishAgentConfigurationV2(
        contexts.request,
        contexts.service,
        configurationPublication,
        preparedConfiguration.operationHandle,
      );
    assert.equal(configuration.kind, "PUBLISHED");
    assert.equal(configuration.configVersion, "1");

    const conversationInput = exactRecord<RegistryCreateWebConversationInputV12>([]);
    const preparedConversation = firstRuntime.registryWriter.prepareCreateWebConversation(
      contexts.request,
      contexts.service,
      conversationInput,
    );
    const conversation = firstRuntime.registryWriter.commitCreateWebConversation(
      contexts.request,
      contexts.service,
      conversationInput,
      preparedConversation.operationHandle,
    );
    assert.equal(conversation.kind, "CREATED");

    const revokeConversation = exactRecord<RegistrySetWebConversationStatusInputV12>([
      ["conversationId", conversation.conversationId],
      ["desiredStatus", "REVOKED"],
      ["expectedRevision", "1"],
    ]);
    const preparedRevoke = firstRuntime.registryWriter.prepareSetWebConversationStatus(
      contexts.request,
      contexts.service,
      revokeConversation,
    );
    const revoked = firstRuntime.registryWriter.commitSetWebConversationStatus(
      contexts.request,
      contexts.service,
      revokeConversation,
      preparedRevoke.operationHandle,
    );
    assert.equal(revoked.kind, "CHANGED");
    if (revoked.kind === "CHANGED") assert.equal(revoked.revision, "2");

    const activateConversation = exactRecord<RegistrySetWebConversationStatusInputV12>([
      ["conversationId", conversation.conversationId],
      ["desiredStatus", "ACTIVE"],
      ["expectedRevision", "2"],
    ]);
    const preparedActivate = firstRuntime.registryWriter.prepareSetWebConversationStatus(
      contexts.request,
      contexts.service,
      activateConversation,
    );
    const activated = firstRuntime.registryWriter.commitSetWebConversationStatus(
      contexts.request,
      contexts.service,
      activateConversation,
      preparedActivate.operationHandle,
    );
    assert.equal(activated.kind, "CHANGED");
    if (activated.kind === "CHANGED") assert.equal(activated.revision, "3");

    const membershipInput = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
      ["conversationId", conversation.conversationId],
      ["agentId", agent.agentId],
      ["desiredStatus", "ACTIVE"],
      ["expectedRevision", null],
    ]);
    const preparedMembership =
      firstRuntime.registryWriter.prepareSetConversationAgentMembership(
        contexts.request,
        contexts.service,
        membershipInput,
      );
    const membership = firstRuntime.registryWriter.commitSetConversationAgentMembership(
      contexts.request,
      contexts.service,
      membershipInput,
      preparedMembership.operationHandle,
    );
    assert.equal(membership.kind, "CHANGED");
    if (membership.kind === "CHANGED") assert.equal(membership.revision, "1");

    setInteractionGrant(
      firstRuntime,
      contexts.request,
      contexts.service,
      fixture.context,
      conversation.conversationId,
      agent.agentId,
      "SESSION_CREATE",
    );
    setInteractionGrant(
      firstRuntime,
      contexts.request,
      contexts.service,
      fixture.context,
      conversation.conversationId,
      agent.agentId,
      "SESSION_OPEN",
    );
    setInteractionGrant(
      firstRuntime,
      contexts.request,
      contexts.service,
      fixture.context,
      conversation.conversationId,
      agent.agentId,
      "SESSION_MESSAGE",
    );

    const sessionInput = exactRecord<RegistryCreateSessionInputV12>([
      ["conversationId", conversation.conversationId],
      ["agentId", agent.agentId],
      ["title", "Complete Runtime Session"],
    ]);
    const preparedSession = firstRuntime.registryWriter.prepareCreateSession(
      contexts.request,
      contexts.service,
      sessionInput,
    );
    const session = await firstRuntime.registryWriter.commitCreateSession(
      contexts.request,
      contexts.service,
      sessionInput,
      preparedSession.operationHandle,
    );
    assert.equal(session.kind, "CREATED");
    assert.equal(session.configurationDigest, configuration.configurationDigest);
    assert.equal(session.resolvedBundleDigest, configuration.resolvedBundleDigest);

    const openInput = exactRecord<RegistryOpenSessionInputV12>([
      ["conversationId", conversation.conversationId],
      ["agentId", agent.agentId],
      ["sessionId", session.sessionId],
    ]);
    const firstOpen = firstRuntime.registryReader.openSession(contexts.request, openInput);
    assert.equal(firstOpen.createdConfigVersion, configuration.configVersion);
    assert.equal(firstOpen.createdConfigurationDigest, configuration.configurationDigest);
    assert.equal(firstOpen.createdResolvedBundleDigest, configuration.resolvedBundleDigest);
    assert.equal(firstOpen.title, "Complete Runtime Session");
    const firstMessageAuthorization = firstRuntime.registryReader.authorizeSessionMessage(
      contexts.request,
      openInput,
    );
    assert.equal(firstMessageAuthorization.action, "SESSION_MESSAGE");
    assert.deepEqual(firstMessageAuthorization.session, firstOpen);
    assert.equal(firstMessageAuthorization.matchedSubjectKind, "ROLE");
    assert.equal(firstMessageAuthorization.matchedSubjectIssuer, fixture.context.issuer);
    assert.equal(firstMessageAuthorization.matchedSubjectId, fixture.context.roleSubjectId);
    assert.equal(firstMessageAuthorization.conversationRevision, "3");
    assert.equal(firstMessageAuthorization.conversationAgentRevision, "1");
    assert.equal(firstMessageAuthorization.interactionGrantRevision, "1");
    assert.equal(
      BigInt(firstMessageAuthorization.authorizedAtMs) <
        BigInt(firstMessageAuthorization.authorityExpiresAtMs),
      true,
    );

    const adminPage = firstRuntime.registryReader.listAdminAgentsPage(
      contexts.request,
      exactRecord([["pageSize", null], ["cursor", null]]),
    );
    assert.deepEqual(adminPage.items.map((item) => item.agentId), [agent.agentId]);

    await firstRuntime.shutdown();
    const afterFirstShutdown = inspectStoredDatabase(databasePath);
    assert.equal(afterFirstShutdown.operationCount, 18n);
    assert.deepEqual(afterFirstShutdown.routeTags, EXPECTED_ROUTE_TAGS);
    assert.deepEqual(afterFirstShutdown.foreignKeyViolations, []);

    secondRuntime = openRegistryAdminPolicyV12LocalKernel(input);
    const reopened = secondRuntime.registryReader.openSession(contexts.request, openInput);
    assert.deepEqual(reopened, firstOpen);
    assert.deepEqual(
      secondRuntime.registryReader.authorizeSessionMessage(contexts.request, openInput).session,
      firstOpen,
    );
    await secondRuntime.shutdown();

    const finalState = inspectStoredDatabase(databasePath);
    assert.equal(finalState.operationCount, 18n);
    assert.equal(finalState.operationCount, afterFirstShutdown.operationCount);
    assert.deepEqual(finalState.routeTags, EXPECTED_ROUTE_TAGS);
    assert.deepEqual(finalState.foreignKeyViolations, []);
  } finally {
    if (secondRuntime !== null) await secondRuntime.shutdown().catch(() => undefined);
    if (firstRuntime !== null) await firstRuntime.shutdown().catch(() => undefined);
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  }
});
