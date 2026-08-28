import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { constants, DatabaseSync, type StatementSync } from "node:sqlite";

import {
  createRegistryConversationPolicySqliteV12,
  type RegistryConversationPolicySqliteFactoryInputV12,
} from "./registry-admin-policy-v12-conversation-policy-sqlite.ts";
import {
  createRegistryAgentCreateSqliteProviderV12,
} from "./registry-admin-policy-v12-agent-create-sqlite.ts";
import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestContext,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  createRegistryPolicyGrantSqliteProviderV12,
} from "./registry-admin-policy-v12-policy-grants-sqlite.ts";
import {
  createRegistryAgentCreateVerticalV12,
  createRegistryPolicyGrantVerticalV12,
  RegistryWriterErrorV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryCreateAgentInputV12,
  type RegistrySetAgentAdminActionGrantInputV12,
  type RegistrySetConversationAgentMembershipInputV12,
  type RegistrySetInteractionActionGrantInputV12,
  type RegistrySetWebConversationStatusInputV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

const ROOT = new Uint8Array(32).fill(0x72);

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = Object.create(null) as Result;
  for (const [key, entry] of entries) {
    Object.defineProperty(value, key, { value: entry, enumerable: true });
  }
  return Object.freeze(value);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function platformId(prefix: string, character: string): string {
  return `${prefix}${character.repeat(22)}`;
}

function openFreshReadOnly(databasePath: string): DatabaseSync {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
    PRAGMA query_only = ON;
  `);
  return database;
}

function requestFor(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedRequestContextV12 {
  const row = bigintStatement(
    database,
    "SELECT expires_at_ms FROM main.web_auth_sessions WHERE auth_session_id = ?",
  ).get(context.authSessionId);
  return exactRecord([
    ["orgId", context.orgId],
    ["applicationId", context.applicationId],
    ["installationId", context.installationId],
    ["authSessionId", context.authSessionId],
    ["actorId", context.actorId],
    ["providerIssuer", context.issuer],
    ["expiresAtMs", row!.expires_at_ms],
  ]);
}

function serviceFor(
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedServiceContextV12 {
  return exactRecord([["servicePrincipalId", context.servicePrincipalId]]);
}

function seedOrganizationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  action: "CONVERSATION_MANAGE" | "AGENT_ADMIN_GRANT_MANAGE",
): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grants(
         org_id, action, subject_kind, subject_issuer, subject_id, current_revision
       ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
    ).run(context.orgId, action, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grant_revisions(
         org_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id, changed_by_actor_id,
         changed_by_actor_assertion_id, changed_by_audit_event_id,
         seeded_by_service_principal_id, change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL, NULL, NULL, NULL, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER)
       )`,
    ).run(
      context.orgId,
      action,
      context.issuer,
      context.roleSubjectId,
      context.servicePrincipalId,
      platformId("trc_", action === "CONVERSATION_MANAGE" ? "V" : "W"),
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

interface HandlePair {
  readonly issuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
}

function createHandlePair(label: string): HandlePair {
  const records = new Map<string, RegistryWriteHandleIssueRequestV12>();
  let ordinal = 0;
  const issuer = exactRecord<RegistryWriteHandleIssuerV12>([
    ["issue", function issue(value: RegistryWriteHandleIssueRequestV12) {
      ordinal += 1;
      const token = `${label}-${ordinal}`;
      records.set(token, value);
      return exactRecord([
        ["operationHandle", token],
        ["expiresAtMs", value.expiresAtMs.toString()],
      ]);
    }],
  ]);
  const acceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([
    ["accept", function accept(
      value: unknown,
      requestCanonicalBytes: Uint8Array,
    ): RegistryVerifiedWriteHandleComparisonV12 {
      const record = typeof value === "string" ? records.get(value) : undefined;
      if (
        record === undefined ||
        !Buffer.from(record.requestCanonicalBytes).equals(requestCanonicalBytes)
      ) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "test handle mismatch");
      }
      return exactRecord([
        ["action", record.action],
        ["operationId", record.operationId],
        ["assertionId", record.assertionId],
        ["auditEventId", record.auditEventId],
        ["factKind", record.factKind],
        ["orgId", record.orgId],
        ["actorId", record.actorId],
        ["authSessionId", record.authSessionId],
        ["applicationId", record.applicationId],
        ["installationId", record.installationId],
        ["conversationId", record.conversationId],
        ["agentId", record.agentId],
        ["sessionId", record.sessionId],
        ["factIdentityCanonicalBytes", new Uint8Array(record.factIdentityCanonicalBytes)],
        ["requestCanonicalBytes", new Uint8Array(record.requestCanonicalBytes)],
        ["requestDigest", new Uint8Array(record.requestDigest)],
        ["traceId", record.traceId],
        ["issuedAtMs", record.issuedAtMs],
        ["expiresAtMs", record.expiresAtMs],
      ]);
    }],
  ]);
  return Object.freeze({ issuer, acceptor });
}

interface ConversationHarness {
  readonly database: DatabaseSync;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly agentId: string;
  readonly writer: ReturnType<typeof createRegistryConversationPolicySqliteV12>;
  readonly factoryInput: RegistryConversationPolicySqliteFactoryInputV12;
}

interface ConversationHarnessOptions {
  readonly freshConnectionFactory?: (databasePath: string) => DatabaseSync;
}

function createConversationHarness(
  t: TestContext,
  options: ConversationHarnessOptions = {},
): ConversationHarness {
  const directory = mkdtempSync(join(tmpdir(), "registry-conversation-policy-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  assert.equal(
    fixture.database.prepare(
      "SELECT count(*) AS object_count FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%'",
    ).get()!.object_count,
    142,
  );
  seedOrganizationGrant(fixture.database, fixture.context, "CONVERSATION_MANAGE");
  seedOrganizationGrant(fixture.database, fixture.context, "AGENT_ADMIN_GRANT_MANAGE");
  const request = requestFor(fixture.database, fixture.context);
  const service = serviceFor(fixture.context);
  const requestContextAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== request) throw new TypeError("request rejected");
      return request;
    }],
  ]);
  const serviceContextAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== service) throw new TypeError("service rejected");
      return service;
    }],
  ]);

  const agentCreateProvider = createRegistryAgentCreateSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshReadOnly(databasePath),
  });
  const agentCreateWriter = createRegistryAgentCreateVerticalV12({
    ...agentCreateProvider,
    requestAcceptor: requestContextAcceptor,
    serviceAcceptor: serviceContextAcceptor,
    registryRequestRoot: ROOT,
  });
  const agentInput = exactRecord<RegistryCreateAgentInputV12>([
    ["displayName", "Conversation Policy Test Agent"],
  ]);
  const preparedAgent = agentCreateWriter.prepareCreateAgent(request, service, agentInput);
  const agentId = agentCreateWriter.commitCreateAgent(
    request,
    service,
    agentInput,
    preparedAgent.operationHandle,
  ).agentId;

  const policyGrantProvider = createRegistryPolicyGrantSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshReadOnly(databasePath),
  });
  const policyGrantWriter = createRegistryPolicyGrantVerticalV12({
    ...policyGrantProvider,
    requestAcceptor: requestContextAcceptor,
    serviceAcceptor: serviceContextAcceptor,
    registryRequestRoot: ROOT,
  });
  const policyGrantInput = exactRecord<RegistrySetAgentAdminActionGrantInputV12>([
    ["agentId", agentId],
    ["targetAction", "INTERACTION_POLICY_MANAGE"],
    ["subjectKind", "ROLE"],
    ["subjectIssuer", fixture.context.issuer],
    ["subjectId", fixture.context.roleSubjectId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const preparedPolicyGrant = policyGrantWriter.prepareSetAgentAdminActionGrant(
    request,
    service,
    policyGrantInput,
  );
  policyGrantWriter.commitSetAgentAdminActionGrant(
    request,
    service,
    policyGrantInput,
    preparedPolicyGrant.operationHandle,
  );
  const create = createHandlePair("create-conversation");
  const status = createHandlePair("set-conversation-status");
  const membership = createHandlePair("set-conversation-agent");
  const grant = createHandlePair("set-interaction-grant");
  const writeHandleAcceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([
    ["accept", function accept(value: unknown, bytes: Uint8Array) {
      if (typeof value !== "string") throw new TypeError("handle rejected");
      const owner = value.startsWith("create-conversation-") ? create
        : value.startsWith("set-conversation-status-") ? status
          : value.startsWith("set-conversation-agent-") ? membership : grant;
      return owner.acceptor.accept(value, bytes);
    }],
  ]);
  const actorFactIntegrityPort = exactRecord<RegistryActorFactIntegrityPortV12>([
    ["assertExactActorFact", function assertExactActorFact(
      value: RegistryVerifiedWriteHandleComparisonV12,
    ) {
      assert.ok(
        (value.action === "CONVERSATION_MANAGE" && value.factKind === "CONVERSATION_REVISION") ||
        (value.action === "INTERACTION_POLICY_MANAGE" &&
          (value.factKind === "CONVERSATION_AGENT_REVISION" ||
            value.factKind === "INTERACTION_GRANT_REVISION")),
      );
    }],
  ]);
  const factoryInput: RegistryConversationPolicySqliteFactoryInputV12 = {
    configuredWriterConnection: fixture.database,
    openFreshClassifierConnection: () => options.freshConnectionFactory?.(databasePath) ??
      openFreshReadOnly(databasePath),
    requestContextAcceptor,
    serviceContextAcceptor,
    createConversationIssuer: create.issuer,
    setConversationStatusIssuer: status.issuer,
    setConversationAgentIssuer: membership.issuer,
    setInteractionGrantIssuer: grant.issuer,
    writeHandleAcceptor,
    actorFactIntegrityPort,
  };
  const writer = createRegistryConversationPolicySqliteV12(factoryInput);
  return Object.freeze({
    database: fixture.database,
    context: fixture.context,
    request,
    service,
    agentId,
    writer,
    factoryInput,
  });
}

function assertWriterError(code: RegistryWriterErrorCodeV12): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    assert.ok(error instanceof RegistryWriterErrorV12);
    assert.equal(error.code, code);
    return true;
  };
}

function conversationWriteCounts(database: DatabaseSync): Record<string, bigint> {
  return { ...bigintStatement(
    database,
    `SELECT
       (SELECT count(*) FROM main.web_registry_write_operations
         WHERE fact_kind = 'CONVERSATION_REVISION') AS operations,
       (SELECT count(*) FROM main.platform_actor_assertions
         WHERE action = 'CONVERSATION_MANAGE') AS assertions,
       (SELECT count(*) FROM main.platform_actor_audit_events
         WHERE audit_action = 'CONVERSATION_CHANGED') AS audits,
       (SELECT count(*) FROM main.web_conversation_revisions) AS revisions`,
  ).get() } as Record<string, bigint>;
}

function interactionPolicyWriteCounts(database: DatabaseSync): Record<string, bigint> {
  return { ...bigintStatement(
    database,
    `SELECT
       (SELECT count(*) FROM main.web_registry_write_operations
         WHERE fact_kind IN ('CONVERSATION_AGENT_REVISION', 'INTERACTION_GRANT_REVISION')) AS operations,
       (SELECT count(*) FROM main.platform_actor_assertions
         WHERE action = 'INTERACTION_POLICY_MANAGE') AS assertions,
       (SELECT count(*) FROM main.platform_actor_audit_events
         WHERE audit_action IN ('CONVERSATION_AGENT_CHANGED', 'INTERACTION_GRANT_CHANGED')) AS audits,
       (SELECT count(*) FROM main.web_conversation_agent_revisions) AS memberships,
       (SELECT count(*) FROM main.web_interaction_action_grant_revisions) AS grants`,
  ).get() } as Record<string, bigint>;
}

test("conversation routes 07/08 create, replay, UNCHANGED with zero DML, and status-CAS in O→A→E→selector→F order", (t) => {
  const harness = createConversationHarness(t);
  const emptyInput = exactRecord<Record<never, never>>([]);
  const before = conversationWriteCounts(harness.database);
  const prepared = harness.writer.prepareCreateWebConversation(
    harness.request,
    harness.service,
    emptyInput,
  );
  assert.deepEqual(conversationWriteCounts(harness.database), before);

  const order: string[] = [];
  const watched = new Set([
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "web_conversations",
    "web_conversation_revisions",
  ]);
  harness.database.setAuthorizer((actionCode, firstArgument) => {
    if (
      (actionCode === constants.SQLITE_INSERT || actionCode === constants.SQLITE_UPDATE) &&
      typeof firstArgument === "string" && watched.has(firstArgument) &&
      !order.includes(firstArgument)
    ) order.push(firstArgument);
    return constants.SQLITE_OK;
  });
  const created = harness.writer.commitCreateWebConversation(
    harness.request,
    harness.service,
    emptyInput,
    prepared.operationHandle,
  );
  assert.equal(created.kind, "CREATED");
  assert.deepEqual(order, [
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "web_conversations",
    "web_conversation_revisions",
  ]);
  assert.equal(
    harness.writer.commitCreateWebConversation(
      harness.request,
      harness.service,
      emptyInput,
      prepared.operationHandle,
    ).kind,
    "REPLAYED",
  );

  const unchangedInput = exactRecord<RegistrySetWebConversationStatusInputV12>([
    ["conversationId", created.conversationId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", "1"],
  ]);
  const unchangedPrepared = harness.writer.prepareSetWebConversationStatus(
    harness.request,
    harness.service,
    unchangedInput,
  );
  const beforeUnchanged = conversationWriteCounts(harness.database);
  assert.deepEqual(
    harness.writer.commitSetWebConversationStatus(
      harness.request,
      harness.service,
      unchangedInput,
      unchangedPrepared.operationHandle,
    ),
    exactRecord([["kind", "UNCHANGED"], ["currentRevision", "1"]]),
  );
  assert.deepEqual(conversationWriteCounts(harness.database), beforeUnchanged);

  const revokeInput = exactRecord<RegistrySetWebConversationStatusInputV12>([
    ["conversationId", created.conversationId],
    ["desiredStatus", "REVOKED"],
    ["expectedRevision", "1"],
  ]);
  const revokePrepared = harness.writer.prepareSetWebConversationStatus(
    harness.request,
    harness.service,
    revokeInput,
  );
  const changed = harness.writer.commitSetWebConversationStatus(
    harness.request,
    harness.service,
    revokeInput,
    revokePrepared.operationHandle,
  );
  assert.equal(changed.kind, "CHANGED");
  assert.equal(changed.revision, "2");
  assert.equal(
    harness.writer.commitSetWebConversationStatus(
      harness.request,
      harness.service,
      revokeInput,
      revokePrepared.operationHandle,
    ).kind,
    "REPLAYED",
  );
  assert.deepEqual(harness.database.prepare("PRAGMA foreign_key_check").all(), []);
});

test("conversation commit revalidates current authentication before product DML", (t) => {
  const harness = createConversationHarness(t);
  const input = exactRecord<Record<never, never>>([]);
  const prepared = harness.writer.prepareCreateWebConversation(
    harness.request,
    harness.service,
    input,
  );
  harness.database.prepare(
    `UPDATE main.web_auth_sessions
        SET status = 'REVOKED', row_version = row_version + 1,
            revoked_by_service_principal_id = ?, revoked_trace_id = ?,
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
      WHERE auth_session_id = ?`,
  ).run(
    harness.context.servicePrincipalId,
    platformId("trc_", "X"),
    harness.context.authSessionId,
  );
  assert.throws(
    () => harness.writer.commitCreateWebConversation(
      harness.request,
      harness.service,
      input,
      prepared.operationHandle,
    ),
    assertWriterError("UNAUTHENTICATED"),
  );
  assert.deepEqual(conversationWriteCounts(harness.database), {
    operations: 0n,
    assertions: 0n,
    audits: 0n,
    revisions: 0n,
  });
});

test("conversation routes 09/0a enforce active parents, dense membership/grant CAS, zero-DML UNCHANGED, and replay", (t) => {
  const harness = createConversationHarness(t);
  const emptyInput = exactRecord<Record<never, never>>([]);
  const preparedConversation = harness.writer.prepareCreateWebConversation(
    harness.request,
    harness.service,
    emptyInput,
  );
  const conversation = harness.writer.commitCreateWebConversation(
    harness.request,
    harness.service,
    emptyInput,
    preparedConversation.operationHandle,
  );

  const absentRevoke = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", harness.agentId],
    ["desiredStatus", "REVOKED"],
    ["expectedRevision", null],
  ]);
  assert.throws(
    () => harness.writer.prepareSetConversationAgentMembership(
      harness.request,
      harness.service,
      absentRevoke,
    ),
    assertWriterError("NOT_FOUND"),
  );
  const absentExpected = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", harness.agentId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", "1"],
  ]);
  assert.throws(
    () => harness.writer.prepareSetConversationAgentMembership(
      harness.request,
      harness.service,
      absentExpected,
    ),
    assertWriterError("REVISION_CONFLICT"),
  );

  const membershipInput = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", harness.agentId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const beforeMembership = interactionPolicyWriteCounts(harness.database);
  const membershipPrepared = harness.writer.prepareSetConversationAgentMembership(
    harness.request,
    harness.service,
    membershipInput,
  );
  assert.deepEqual(interactionPolicyWriteCounts(harness.database), beforeMembership);
  let order: string[] = [];
  let watched = new Set([
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "web_conversation_agents",
    "web_conversation_agent_revisions",
  ]);
  harness.database.setAuthorizer((actionCode, firstArgument) => {
    if (
      (actionCode === constants.SQLITE_INSERT || actionCode === constants.SQLITE_UPDATE) &&
      typeof firstArgument === "string" && watched.has(firstArgument) &&
      !order.includes(firstArgument)
    ) order.push(firstArgument);
    return constants.SQLITE_OK;
  });
  const membership = harness.writer.commitSetConversationAgentMembership(
    harness.request,
    harness.service,
    membershipInput,
    membershipPrepared.operationHandle,
  );
  assert.equal(membership.kind, "CHANGED");
  assert.equal(membership.revision, "1");
  assert.deepEqual(order, [
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "web_conversation_agents",
    "web_conversation_agent_revisions",
  ]);
  assert.equal(
    harness.writer.commitSetConversationAgentMembership(
      harness.request,
      harness.service,
      membershipInput,
      membershipPrepared.operationHandle,
    ).kind,
    "REPLAYED",
  );

  const unchangedMembership = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", harness.agentId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", "1"],
  ]);
  const unchangedMembershipPrepared = harness.writer.prepareSetConversationAgentMembership(
    harness.request,
    harness.service,
    unchangedMembership,
  );
  const beforeUnchangedMembership = interactionPolicyWriteCounts(harness.database);
  assert.deepEqual(
    harness.writer.commitSetConversationAgentMembership(
      harness.request,
      harness.service,
      unchangedMembership,
      unchangedMembershipPrepared.operationHandle,
    ),
    exactRecord([["kind", "UNCHANGED"], ["currentRevision", "1"]]),
  );
  assert.deepEqual(interactionPolicyWriteCounts(harness.database), beforeUnchangedMembership);

  const grantInput = exactRecord<RegistrySetInteractionActionGrantInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", harness.agentId],
    ["targetAction", "SESSION_CREATE"],
    ["subjectKind", "ACTOR"],
    ["subjectIssuer", ""],
    ["subjectId", harness.context.actorId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const grantPrepared = harness.writer.prepareSetInteractionActionGrant(
    harness.request,
    harness.service,
    grantInput,
  );
  order = [];
  watched = new Set([
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "web_interaction_action_grants",
    "web_interaction_action_grant_revisions",
  ]);
  const grant = harness.writer.commitSetInteractionActionGrant(
    harness.request,
    harness.service,
    grantInput,
    grantPrepared.operationHandle,
  );
  assert.equal(grant.kind, "CHANGED");
  assert.equal(grant.revision, "1");
  assert.deepEqual(order, [
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "web_interaction_action_grants",
    "web_interaction_action_grant_revisions",
  ]);
  assert.equal(
    harness.writer.commitSetInteractionActionGrant(
      harness.request,
      harness.service,
      grantInput,
      grantPrepared.operationHandle,
    ).kind,
    "REPLAYED",
  );

  const revokeGrant = exactRecord<RegistrySetInteractionActionGrantInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", harness.agentId],
    ["targetAction", "SESSION_CREATE"],
    ["subjectKind", "ACTOR"],
    ["subjectIssuer", ""],
    ["subjectId", harness.context.actorId],
    ["desiredStatus", "REVOKED"],
    ["expectedRevision", "1"],
  ]);
  const revokeGrantPrepared = harness.writer.prepareSetInteractionActionGrant(
    harness.request,
    harness.service,
    revokeGrant,
  );
  const revokedGrant = harness.writer.commitSetInteractionActionGrant(
    harness.request,
    harness.service,
    revokeGrant,
    revokeGrantPrepared.operationHandle,
  );
  assert.equal(revokedGrant.kind, "CHANGED");
  assert.equal(revokedGrant.revision, "2");

  const revokeMembership = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", harness.agentId],
    ["desiredStatus", "REVOKED"],
    ["expectedRevision", "1"],
  ]);
  const revokeMembershipPrepared = harness.writer.prepareSetConversationAgentMembership(
    harness.request,
    harness.service,
    revokeMembership,
  );
  const revokedMembership = harness.writer.commitSetConversationAgentMembership(
    harness.request,
    harness.service,
    revokeMembership,
    revokeMembershipPrepared.operationHandle,
  );
  assert.equal(revokedMembership.kind, "CHANGED");
  assert.equal(revokedMembership.revision, "2");

  const revokeConversation = exactRecord<RegistrySetWebConversationStatusInputV12>([
    ["conversationId", conversation.conversationId],
    ["desiredStatus", "REVOKED"],
    ["expectedRevision", "1"],
  ]);
  const revokeConversationPrepared = harness.writer.prepareSetWebConversationStatus(
    harness.request,
    harness.service,
    revokeConversation,
  );
  const revokedConversation = harness.writer.commitSetWebConversationStatus(
    harness.request,
    harness.service,
    revokeConversation,
    revokeConversationPrepared.operationHandle,
  );
  assert.equal(revokedConversation.kind, "CHANGED");
  assert.equal(revokedConversation.revision, "2");

  // Historical causal receipts remain replayable after both their own
  // selectors and their retained parents have advanced to later revisions.
  assert.equal(
    harness.writer.commitSetConversationAgentMembership(
      harness.request,
      harness.service,
      membershipInput,
      membershipPrepared.operationHandle,
    ).kind,
    "REPLAYED",
  );
  assert.equal(
    harness.writer.commitSetInteractionActionGrant(
      harness.request,
      harness.service,
      grantInput,
      grantPrepared.operationHandle,
    ).kind,
    "REPLAYED",
  );
  assert.deepEqual(interactionPolicyWriteCounts(harness.database), {
    operations: 4n,
    assertions: 4n,
    audits: 4n,
    memberships: 2n,
    grants: 2n,
  });
  const factShapes = bigintStatement(
    harness.database,
    `SELECT action, conversation_revision, conversation_agent_revision,
            interaction_grant_revision, expected_target_revision
       FROM main.platform_actor_assertions
      WHERE action = 'INTERACTION_POLICY_MANAGE'
      ORDER BY created_at_ms, assertion_id`,
  ).all();
  assert.equal(factShapes.length, 4);
  assert.ok(factShapes.every((row) => row.conversation_revision === 1n));
  assert.equal(factShapes.filter((row) => row.conversation_agent_revision === null).length, 2);
  assert.equal(factShapes.filter((row) => row.conversation_agent_revision === 1n).length, 2);
  assert.deepEqual(
    bigintStatement(
      harness.database,
      "SELECT revision FROM main.web_conversation_agent_revisions ORDER BY revision",
    ).all().map((row) => row.revision),
    [1n, 2n],
  );
  assert.deepEqual(
    bigintStatement(
      harness.database,
      "SELECT revision FROM main.web_interaction_action_grant_revisions ORDER BY revision",
    ).all().map((row) => row.revision),
    [1n, 2n],
  );
  assert.deepEqual(harness.database.prepare("PRAGMA foreign_key_check").all(), []);
});

test("conversation factory/input capture and receiver brands reject accessors and ignore later mutation", (t) => {
  const harness = createConversationHarness(t);
  Object.defineProperty(harness.factoryInput, "requestContextAcceptor", {
    value: exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
      ["accept", function accept(): never {
        throw new Error("post-capture poison must not be observed");
      }],
    ]),
  });
  assert.equal(
    typeof harness.writer.prepareCreateWebConversation(
      harness.request,
      harness.service,
      exactRecord<Record<never, never>>([]),
    ).operationHandle,
    "string",
  );

  const detached = harness.writer.prepareCreateWebConversation;
  assert.throws(
    () => Reflect.apply(detached, Object.create(null), [
      harness.request,
      harness.service,
      exactRecord<Record<never, never>>([]),
    ]),
    /invalid conversation-policy writer receiver/,
  );

  let inputAccessorReads = 0;
  const accessorInput = Object.create(null);
  Object.defineProperties(accessorInput, {
    conversationId: { enumerable: true, value: platformId("cnv_", "Y") },
    desiredStatus: { enumerable: true, value: "ACTIVE" },
    expectedRevision: {
      enumerable: true,
      get() {
        inputAccessorReads += 1;
        return "1";
      },
    },
  });
  assert.throws(
    () => harness.writer.prepareSetWebConversationStatus(
      harness.request,
      harness.service,
      accessorInput,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  assert.equal(inputAccessorReads, 0);

  let factoryAccessorReads = 0;
  const invalidFactory = Object.create(null);
  Object.defineProperties(invalidFactory, {
    configuredWriterConnection: {
      enumerable: true,
      get() {
        factoryAccessorReads += 1;
        return harness.database;
      },
    },
    openFreshClassifierConnection: { enumerable: true, value: () => null },
    requestContextAcceptor: { enumerable: true, value: null },
    serviceContextAcceptor: { enumerable: true, value: null },
    createConversationIssuer: { enumerable: true, value: null },
    setConversationStatusIssuer: { enumerable: true, value: null },
    setConversationAgentIssuer: { enumerable: true, value: null },
    setInteractionGrantIssuer: { enumerable: true, value: null },
    writeHandleAcceptor: { enumerable: true, value: null },
    actorFactIntegrityPort: { enumerable: true, value: null },
  });
  assert.throws(
    () => createRegistryConversationPolicySqliteV12(invalidFactory),
    /factory input must use enumerable data properties/,
  );
  assert.equal(factoryAccessorReads, 0);
});

test("conversation fresh classification uses BEGIN/ROLLBACK snapshots and unknown COMMIT is terminal", (t) => {
  const snapshotActions: string[] = [];
  const harness = createConversationHarness(t, {
    freshConnectionFactory(databasePath) {
      const database = openFreshReadOnly(databasePath);
      database.setAuthorizer((actionCode, firstArgument) => {
        if (actionCode === constants.SQLITE_TRANSACTION && typeof firstArgument === "string") {
          snapshotActions.push(firstArgument);
          if (firstArgument === "COMMIT") return constants.SQLITE_DENY;
        }
        return constants.SQLITE_OK;
      });
      return database;
    },
  });
  const input = exactRecord<Record<never, never>>([]);
  const prepared = harness.writer.prepareCreateWebConversation(
    harness.request,
    harness.service,
    input,
  );
  harness.database.setAuthorizer((actionCode, firstArgument) => {
    if (actionCode === constants.SQLITE_TRANSACTION && firstArgument === "COMMIT") {
      return constants.SQLITE_DENY;
    }
    return constants.SQLITE_OK;
  });
  assert.throws(
    () => harness.writer.commitCreateWebConversation(
      harness.request,
      harness.service,
      input,
      prepared.operationHandle,
    ),
    assertWriterError("COMMIT_OUTCOME_UNKNOWN"),
  );
  assert.equal(harness.database.isOpen, false);
  assert.ok(snapshotActions.length >= 4);
  assert.equal(snapshotActions.includes("COMMIT"), false);
  for (let index = 0; index < snapshotActions.length; index += 2) {
    assert.deepEqual(snapshotActions.slice(index, index + 2), ["BEGIN", "ROLLBACK"]);
  }
});
