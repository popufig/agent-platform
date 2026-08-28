import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";

import type { AgentConfigurationV1 } from "./agent-config-v1.ts";
import { createRegistryAgentConfigurationOperationsV12 } from "./registry-agent-configuration-v12-operations.ts";
import type { RegistryPublishAgentConfigurationInputV12 } from "./registry-agent-configuration-v12-operations.ts";
import type { RegistryAgentAssetResolverPortV12 } from "./registry-agent-assets-v12-operations.ts";
import { createRegistryAgentCreateSqliteProviderV12 } from "./registry-admin-policy-v12-agent-create-sqlite.ts";
import { createRegistryConversationPolicySqliteV12 } from "./registry-admin-policy-v12-conversation-policy-sqlite.ts";
import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestContext,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import { createRegistryPolicyGrantSqliteProviderV12 } from "./registry-admin-policy-v12-policy-grants-sqlite.ts";
import {
  createRegistrySessionCreateSqliteWriterV12,
  createRegistrySessionGenesisSqliteBridgeV12,
  type RegistrySessionCreateWriterV12,
  type RegistrySessionGenesisSqliteBridgeV12,
  type RegistrySessionGenesisSqliteBridgeLifetimeV12,
} from "./registry-admin-policy-v12-session-create-sqlite.ts";
import {
  createRegistryAgentCreateVerticalV12,
  createRegistryPolicyGrantVerticalV12,
  createRegistrySessionCreateHandleAuthorityV12,
  RegistryWriterErrorV12,
} from "./registry-admin-policy-v12.ts";
import type {
  RegistryActorFactIntegrityPortV12,
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedRequestContextV12,
  RegistryAuthenticatedServiceAcceptorV12,
  RegistryAuthenticatedServiceContextV12,
  RegistryCreateAgentInputV12,
  RegistryCreateSessionInputV12,
  RegistryCreateWebConversationInputV12,
  RegistrySetAgentAdminActionGrantInputV12,
  RegistrySetConversationAgentMembershipInputV12,
  RegistrySetInteractionActionGrantInputV12,
  RegistrySessionGenesisPortV12,
  RegistrySessionGenesisRequestAcceptorV12,
  RegistrySessionGenesisRequestIssuerV12,
  RegistrySessionGenesisRequestV12,
  RegistryStoredActorFactIntegrityPortV12,
  RegistryStoredConfigurationPublicationFactV12,
  RegistryVerifiedWriteHandleAcceptorV12,
  RegistryVerifiedWriteHandleComparisonV12,
  RegistryWriteHandleIssueRequestV12,
  RegistryWriteHandleIssuerV12,
  RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

const ROOT = new Uint8Array(32).fill(0x5a);

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const entry of entries) {
    Object.defineProperty(result, entry[0], { value: entry[1], enumerable: true });
  }
  return Object.freeze(result);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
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

function openConfiguredWriter(databasePath: string): DatabaseSync {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
    PRAGMA query_only = OFF;
  `);
  return database;
}

function requestFor(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedRequestContextV12 {
  const row = bigintStatement(database, `SELECT expires_at_ms FROM main.web_auth_sessions
    WHERE auth_session_id COLLATE BINARY = ? COLLATE BINARY`).get(context.authSessionId);
  assert.equal(typeof row?.expires_at_ms, "bigint");
  return exactRecord([
    ["orgId", context.orgId], ["applicationId", context.applicationId],
    ["installationId", context.installationId], ["authSessionId", context.authSessionId],
    ["actorId", context.actorId], ["providerIssuer", context.issuer],
    ["expiresAtMs", row!.expires_at_ms],
  ]) as RegistryAuthenticatedRequestContextV12;
}

function serviceFor(context: RegistryAdminPolicyV12MainlineTestContext): RegistryAuthenticatedServiceContextV12 {
  return exactRecord([["servicePrincipalId", context.servicePrincipalId]]) as RegistryAuthenticatedServiceContextV12;
}

function seedOrganizationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  action: "AGENT_ADMIN_GRANT_MANAGE" | "CONVERSATION_MANAGE",
  traceCharacter: string,
): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(`INSERT INTO main.platform_org_admin_action_grants(
      org_id, action, subject_kind, subject_issuer, subject_id, current_revision
    ) VALUES (?, ?, 'ROLE', ?, ?, 1)`).run(
      context.orgId, action, context.issuer, context.roleSubjectId,
    );
    database.prepare(`INSERT INTO main.platform_org_admin_action_grant_revisions(
      org_id, action, subject_kind, subject_issuer, subject_id,
      revision, status, write_operation_id, changed_by_actor_id,
      changed_by_actor_assertion_id, changed_by_audit_event_id,
      seeded_by_service_principal_id, change_trace_id, changed_at_ms
    ) VALUES (?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL, NULL, NULL, NULL, ?, ?,
      CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(
      context.orgId, action, context.issuer, context.roleSubjectId,
      context.servicePrincipalId, `trc_${traceCharacter.repeat(22)}`,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function createHandlePair(): Readonly<{
  readonly issuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
}> {
  const records = new Map<string, RegistryWriteHandleIssueRequestV12>();
  let ordinal = 0;
  const issuer = exactRecord<RegistryWriteHandleIssuerV12>([[
    "issue", function issue(value: RegistryWriteHandleIssueRequestV12) {
      ordinal += 1;
      const token = `session-fixture-handle-${ordinal}`;
      records.set(token, value);
      return exactRecord([
        ["operationHandle", token], ["expiresAtMs", value.expiresAtMs.toString()],
      ]);
    },
  ]]);
  const acceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([[
    "accept", function accept(value: unknown, requestBytes: Uint8Array) {
      const stored = typeof value === "string" ? records.get(value) : undefined;
      if (stored === undefined || !Buffer.from(stored.requestCanonicalBytes).equals(requestBytes)) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "fixture handle mismatch");
      }
      return exactRecord([
        ["action", stored.action], ["operationId", stored.operationId],
        ["assertionId", stored.assertionId], ["auditEventId", stored.auditEventId],
        ["factKind", stored.factKind], ["orgId", stored.orgId], ["actorId", stored.actorId],
        ["authSessionId", stored.authSessionId], ["applicationId", stored.applicationId],
        ["installationId", stored.installationId], ["conversationId", stored.conversationId],
        ["agentId", stored.agentId], ["sessionId", stored.sessionId],
        ["factIdentityCanonicalBytes", new Uint8Array(stored.factIdentityCanonicalBytes)],
        ["requestCanonicalBytes", new Uint8Array(stored.requestCanonicalBytes)],
        ["requestDigest", new Uint8Array(stored.requestDigest)], ["traceId", stored.traceId],
        ["issuedAtMs", stored.issuedAtMs], ["expiresAtMs", stored.expiresAtMs],
      ]) as RegistryVerifiedWriteHandleComparisonV12;
    },
  ]]);
  return Object.freeze({ issuer, acceptor });
}

function createSessionGenesisCapabilityPair(): Readonly<{
  readonly issuer: RegistrySessionGenesisRequestIssuerV12;
  readonly acceptor: RegistrySessionGenesisRequestAcceptorV12;
  readonly acceptedCount: () => number;
  readonly issuedRequest: () => RegistrySessionGenesisRequestV12 | undefined;
  readonly acceptedRequest: () => RegistrySessionGenesisRequestV12 | undefined;
}> {
  const records = new WeakMap<object, RegistrySessionGenesisRequestV12>();
  const consumed = new WeakSet<object>();
  let acceptedCount = 0;
  let issuedRequest: RegistrySessionGenesisRequestV12 | undefined;
  let acceptedRequest: RegistrySessionGenesisRequestV12 | undefined;
  const issuer = Object.create(null) as RegistrySessionGenesisRequestIssuerV12;
  const acceptor = Object.create(null) as RegistrySessionGenesisRequestAcceptorV12;
  const issuerBrand = new WeakSet<object>();
  const acceptorBrand = new WeakSet<object>();
  Object.defineProperty(issuer, "issue", {
    enumerable: true,
    value: function issue(
      this: RegistrySessionGenesisRequestIssuerV12,
      request: RegistrySessionGenesisRequestV12,
    ): unknown {
      if (!issuerBrand.has(this as object)) throw new TypeError("invalid fixture issuer receiver");
      const capability = Object.freeze(Object.create(null) as object);
      records.set(capability, request);
      issuedRequest = request;
      return capability;
    },
  });
  Object.defineProperty(acceptor, "accept", {
    enumerable: true,
    value: function accept(
      this: RegistrySessionGenesisRequestAcceptorV12,
      value: unknown,
    ): RegistrySessionGenesisRequestV12 {
      if (!acceptorBrand.has(this as object)) throw new TypeError("invalid fixture acceptor receiver");
      if ((typeof value !== "object" && typeof value !== "function") || value === null) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "fixture Session capability is invalid");
      }
      const capability = value as object;
      const request = records.get(capability);
      if (request === undefined || consumed.has(capability)) {
        throw new RegistryWriterErrorV12(
          "INVALID_INPUT",
          "fixture Session capability is invalid or already consumed",
        );
      }
      consumed.add(capability);
      acceptedCount += 1;
      acceptedRequest = request;
      return request;
    },
  });
  issuerBrand.add(issuer as object);
  acceptorBrand.add(acceptor as object);
  Object.freeze(issuer);
  Object.freeze(acceptor);
  return Object.freeze({
    issuer,
    acceptor,
    acceptedCount: () => acceptedCount,
    issuedRequest: () => issuedRequest,
    acceptedRequest: () => acceptedRequest,
  });
}

function emptyConfiguration(): AgentConfigurationV1 {
  return exactRecord([
    ["prompt", "Session spine test Agent."],
    ["tools", exactRecord([["builtins", Object.freeze([])], ["manifests", Object.freeze([])]])],
    ["skills", Object.freeze([])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"], ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"], ["agentInvocation", "none"],
    ])],
  ]) as AgentConfigurationV1;
}

interface Harness {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly agentId: string;
  readonly conversationId: string;
  readonly input: RegistryCreateSessionInputV12;
  readonly writer: RegistrySessionCreateWriterV12;
  readonly rawPort: RegistrySessionGenesisPortV12;
  readonly bridge: RegistrySessionGenesisSqliteBridgeV12;
  readonly bridgeLifetime: RegistrySessionGenesisSqliteBridgeLifetimeV12;
  readonly bridgeDatabase: () => DatabaseSync;
  readonly bridgeFreshConnections: () => readonly DatabaseSync[];
  readonly configuredOpenCount: () => number;
  readonly capabilityAcceptedCount: () => number;
  readonly issuedGenesisRequest: () => RegistrySessionGenesisRequestV12 | undefined;
  readonly acceptedGenesisRequest: () => RegistrySessionGenesisRequestV12 | undefined;
  readonly issueGenesisCapability: (request: RegistrySessionGenesisRequestV12) => unknown;
  readonly lastCapability: () => unknown;
}

function createHarness(
  t: TestContext,
  options: Readonly<{
    readonly activateBridge?: boolean;
    readonly configuredWriterOpenFailure?: unknown;
    readonly bridgeFreshDatabasePath?: string;
    readonly useConfiguredWriterAsFresh?: boolean;
    readonly reuseBridgeFreshConnection?: boolean;
  }> = {},
): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-session-create-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  let bridgeLifetime: RegistrySessionGenesisSqliteBridgeLifetimeV12 | undefined;
  let bridgeWriter: DatabaseSync | undefined;
  let reusedBridgeFreshConnection: DatabaseSync | undefined;
  const bridgeFreshConnections: DatabaseSync[] = [];
  t.after(() => {
    try { bridgeLifetime?.close(); } catch { /* The owning test asserts retained failures. */ }
    for (const connection of bridgeFreshConnections) {
      if (connection.isOpen) connection.close();
    }
    if (bridgeWriter?.isOpen) bridgeWriter.close();
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const request = requestFor(fixture.database, fixture.context);
  const service = serviceFor(fixture.context);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", function accept(value: unknown) {
      if (value !== request) throw new TypeError("request rejected");
      return request;
    },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", function accept(value: unknown) {
      if (value !== service) throw new TypeError("service rejected");
      return service;
    },
  ]]);
  seedOrganizationGrant(fixture.database, fixture.context, "AGENT_ADMIN_GRANT_MANAGE", "U");
  seedOrganizationGrant(fixture.database, fixture.context, "CONVERSATION_MANAGE", "V");

  const agentProvider = createRegistryAgentCreateSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshReadOnly(databasePath),
  });
  const agentWriter = createRegistryAgentCreateVerticalV12({
    ...agentProvider, requestAcceptor, serviceAcceptor, registryRequestRoot: ROOT,
  });
  const agentInput = exactRecord<RegistryCreateAgentInputV12>([["displayName", "Session Test Agent"]]);
  const agentPrepared = agentWriter.prepareCreateAgent(request, service, agentInput);
  const agentId = agentWriter.commitCreateAgent(
    request, service, agentInput, agentPrepared.operationHandle,
  ).agentId;

  const grantProvider = createRegistryPolicyGrantSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshReadOnly(databasePath),
  });
  const grantWriter = createRegistryPolicyGrantVerticalV12({
    ...grantProvider, requestAcceptor, serviceAcceptor, registryRequestRoot: ROOT,
  });
  for (const targetAction of ["CONFIG_PUBLISH", "INTERACTION_POLICY_MANAGE"] as const) {
    const grantInput = exactRecord<RegistrySetAgentAdminActionGrantInputV12>([
      ["agentId", agentId], ["targetAction", targetAction], ["subjectKind", "ROLE"],
      ["subjectIssuer", fixture.context.issuer], ["subjectId", fixture.context.roleSubjectId],
      ["desiredStatus", "ACTIVE"], ["expectedRevision", null],
    ]);
    const prepared = grantWriter.prepareSetAgentAdminActionGrant(request, service, grantInput);
    grantWriter.commitSetAgentAdminActionGrant(request, service, grantInput, prepared.operationHandle);
  }

  const handles = createHandlePair();
  const actorFactIntegrityPort = exactRecord<RegistryActorFactIntegrityPortV12>([[
    "assertExactActorFact", function assertExactActorFact(): void {},
  ]]);
  const storedActorFactIntegrityPort = exactRecord<RegistryStoredActorFactIntegrityPortV12>([
    ["assertStoredAssetPublication", function assertStoredAssetPublication(): never {
      throw new Error("Session fixture has no assets");
    }],
    ["assertStoredConfigurationPublication", function assertStoredConfigurationPublication(
      _fact: RegistryStoredConfigurationPublicationFactV12,
    ): void {}],
  ]);
  const assetResolverPort = exactRecord<RegistryAgentAssetResolverPortV12>([
    ["resolveToolManifestReference", function resolveToolManifestReference(): never {
      throw new Error("empty configuration has no Tool references");
    }],
    ["resolveSkillVersionReference", function resolveSkillVersionReference(): never {
      throw new Error("empty configuration has no Skill references");
    }],
  ]);
  const configuration = createRegistryAgentConfigurationOperationsV12({
    openConfiguredWriterConnection: () => fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshReopenConnection: () => openFreshReadOnly(databasePath),
    requestContextAcceptor: requestAcceptor,
    serviceContextAcceptor: serviceAcceptor,
    publishAgentConfigurationIssuer: handles.issuer,
    writeHandleAcceptor: handles.acceptor,
    actorFactIntegrityPort,
    storedActorFactIntegrityPort,
    assetResolverPort,
  });
  configuration.lifetime.activateConfiguredWriter();
  const publication = exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", agentId], ["expectedAgentRowVersion", "1"],
    ["configuration", emptyConfiguration()],
  ]);
  const configurationPrepared = configuration.writer.preparePublishAgentConfigurationV2(
    request, service, publication,
  );
  configuration.writer.commitPublishAgentConfigurationV2(
    request, service, publication, configurationPrepared.operationHandle,
  );

  const conversation = createRegistryConversationPolicySqliteV12({
    configuredWriterConnection: fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    requestContextAcceptor: requestAcceptor,
    serviceContextAcceptor: serviceAcceptor,
    createConversationIssuer: handles.issuer,
    setConversationStatusIssuer: handles.issuer,
    setConversationAgentIssuer: handles.issuer,
    setInteractionGrantIssuer: handles.issuer,
    writeHandleAcceptor: handles.acceptor,
    actorFactIntegrityPort,
  });
  const conversationInput = exactRecord<RegistryCreateWebConversationInputV12>([]);
  const conversationPrepared = conversation.prepareCreateWebConversation(request, service, conversationInput);
  const conversationId = conversation.commitCreateWebConversation(
    request, service, conversationInput, conversationPrepared.operationHandle,
  ).conversationId;
  const membershipInput = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
    ["conversationId", conversationId], ["agentId", agentId], ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const membershipPrepared = conversation.prepareSetConversationAgentMembership(
    request, service, membershipInput,
  );
  conversation.commitSetConversationAgentMembership(
    request, service, membershipInput, membershipPrepared.operationHandle,
  );
  const interactionInput = exactRecord<RegistrySetInteractionActionGrantInputV12>([
    ["conversationId", conversationId], ["agentId", agentId],
    ["targetAction", "SESSION_CREATE"], ["subjectKind", "ROLE"],
    ["subjectIssuer", fixture.context.issuer], ["subjectId", fixture.context.roleSubjectId],
    ["desiredStatus", "ACTIVE"], ["expectedRevision", null],
  ]);
  const interactionPrepared = conversation.prepareSetInteractionActionGrant(
    request, service, interactionInput,
  );
  conversation.commitSetInteractionActionGrant(
    request, service, interactionInput, interactionPrepared.operationHandle,
  );

  const capabilityPair = createSessionGenesisCapabilityPair();
  let configuredOpenCount = 0;
  const bridge = createRegistrySessionGenesisSqliteBridgeV12({
    openConfiguredWriterConnection: () => {
      configuredOpenCount += 1;
      if (options.configuredWriterOpenFailure !== undefined) {
        throw options.configuredWriterOpenFailure;
      }
      bridgeWriter = openConfiguredWriter(databasePath);
      return bridgeWriter;
    },
    openFreshClassifierConnection: () => {
      if (options.useConfiguredWriterAsFresh) return bridgeWriter;
      if (options.reuseBridgeFreshConnection && reusedBridgeFreshConnection !== undefined) {
        return reusedBridgeFreshConnection;
      }
      const connection = openFreshReadOnly(options.bridgeFreshDatabasePath ?? databasePath);
      if (options.reuseBridgeFreshConnection) reusedBridgeFreshConnection = connection;
      bridgeFreshConnections.push(connection);
      return connection;
    },
    sessionGenesisRequestAcceptor: capabilityPair.acceptor,
  });
  bridgeLifetime = bridge.lifetime;
  if (options.activateBridge !== false) bridge.lifetime.activateConfiguredWriter();
  let capturedCapability: unknown;
  const port = exactRecord<RegistrySessionGenesisPortV12>([[
    "createSessionGenesis", async function createSessionGenesis(value: unknown) {
      capturedCapability = value;
      return bridge.sessionGenesisPort.createSessionGenesis(value);
    },
  ]]);
  const writer = createRegistrySessionCreateSqliteWriterV12({
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    requestAcceptor, serviceAcceptor,
    sessionCreateHandleAuthority: createRegistrySessionCreateHandleAuthorityV12(ROOT),
    sessionGenesisRequestIssuer: capabilityPair.issuer,
    sessionGenesisPort: port,
  });
  const sessionCreateInput = exactRecord<RegistryCreateSessionInputV12>([
    ["conversationId", conversationId], ["agentId", agentId], ["title", "Main Session"],
  ]);
  return Object.freeze({
    database: fixture.database, databasePath, context: fixture.context,
    request, service, requestAcceptor, serviceAcceptor, agentId, conversationId,
    input: sessionCreateInput, writer, rawPort: bridge.sessionGenesisPort, bridge,
    bridgeLifetime: bridge.lifetime,
    bridgeDatabase: () => {
      assert.notEqual(bridgeWriter, undefined, "bridge configured writer has not opened");
      return bridgeWriter!;
    },
    bridgeFreshConnections: () => bridgeFreshConnections.slice(),
    configuredOpenCount: () => configuredOpenCount,
    capabilityAcceptedCount: capabilityPair.acceptedCount,
    issuedGenesisRequest: capabilityPair.issuedRequest,
    acceptedGenesisRequest: capabilityPair.acceptedRequest,
    issueGenesisCapability: (requestValue: RegistrySessionGenesisRequestV12) =>
      capabilityPair.issuer.issue(requestValue),
    lastCapability: () => capturedCapability,
  });
}

function sessionCounts(database: DatabaseSync): Record<string, bigint> {
  return { ...bigintStatement(database, `SELECT
    (SELECT count(*) FROM main.web_registry_write_operations WHERE fact_kind = 'SESSION_BINDING') AS operations,
    (SELECT count(*) FROM main.platform_actor_assertions WHERE action = 'SESSION_CREATE') AS assertions,
    (SELECT count(*) FROM main.platform_actor_audit_events WHERE audit_action = 'SESSION_CREATED') AS audits,
    (SELECT count(*) FROM main.platform_sessions) AS sessions,
    (SELECT count(*) FROM main.web_session_bindings) AS bindings`).get() } as Record<string, bigint>;
}

function assertWriterError(code: RegistryWriterErrorCodeV12): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    assert.ok(error instanceof RegistryWriterErrorV12);
    assert.equal(error.code, code);
    return true;
  };
}

test("Session genesis bridge captures an exact factory and rejects acceptor accessors without invoking them", () => {
  let accessorReads = 0;
  let openerCalls = 0;
  const accessorAcceptor = Object.create(null);
  Object.defineProperty(accessorAcceptor, "accept", {
    enumerable: true,
    get() {
      accessorReads += 1;
      return () => { throw new Error("must not accept"); };
    },
  });
  const input = Object.create(null);
  Object.defineProperties(input, {
    openConfiguredWriterConnection: {
      enumerable: true,
      value: () => { openerCalls += 1; throw new Error("must not open"); },
    },
    openFreshClassifierConnection: {
      enumerable: true,
      value: () => { openerCalls += 1; throw new Error("must not open"); },
    },
    sessionGenesisRequestAcceptor: {
      enumerable: true,
      value: accessorAcceptor,
    },
  });
  assert.throws(
    () => createRegistrySessionGenesisSqliteBridgeV12(input),
    /request acceptor must expose one own data method/,
  );
  assert.equal(accessorReads, 0);
  assert.equal(openerCalls, 0);
});

test("Session genesis bridge is dormant, consumes no capability before activation, and closes terminally", async (t) => {
  const harness = createHarness(t, { activateBridge: false });
  assert.equal(harness.configuredOpenCount(), 0);
  assert.deepEqual(Object.keys(harness.bridge), ["sessionGenesisPort", "lifetime"]);
  assert.equal(Object.getPrototypeOf(harness.bridge), null);
  assert.ok(Object.isFrozen(harness.bridge));
  assert.deepEqual(Object.keys(harness.rawPort), ["createSessionGenesis"]);
  assert.equal(Object.getPrototypeOf(harness.rawPort), null);
  assert.ok(Object.isFrozen(harness.rawPort));
  assert.deepEqual(Object.keys(harness.bridgeLifetime), ["activateConfiguredWriter", "close"]);
  assert.equal(Object.getPrototypeOf(harness.bridgeLifetime), null);
  assert.ok(Object.isFrozen(harness.bridgeLifetime));

  const detachedActivate = harness.bridgeLifetime.activateConfiguredWriter;
  const detachedClose = harness.bridgeLifetime.close;
  assert.throws(
    () => Reflect.apply(detachedActivate, Object.create(null), []),
    /invalid Session genesis lifetime receiver/,
  );
  assert.throws(
    () => Reflect.apply(detachedClose, Object.create(harness.bridgeLifetime), []),
    /invalid Session genesis lifetime receiver/,
  );
  await assert.rejects(
    harness.rawPort.createSessionGenesis(Object.freeze(Object.create(null))),
    /Session genesis port is not active/,
  );
  assert.equal(harness.capabilityAcceptedCount(), 0);
  assert.equal(harness.configuredOpenCount(), 0);

  const before = sessionCounts(harness.database);
  const prepared = harness.writer.prepareCreateSession(harness.request, harness.service, harness.input);
  await assert.rejects(
    harness.writer.commitCreateSession(
      harness.request,
      harness.service,
      harness.input,
      prepared.operationHandle,
    ),
    /Session genesis port is not active/,
  );
  const unconsumedCapability = harness.lastCapability();
  assert.notEqual(unconsumedCapability, undefined);
  assert.equal(harness.capabilityAcceptedCount(), 0, "the dormant gate must run before acceptor.accept");
  assert.deepEqual(sessionCounts(harness.database), before);

  harness.bridgeLifetime.activateConfiguredWriter();
  assert.equal(harness.configuredOpenCount(), 1);
  assert.throws(
    () => harness.bridgeLifetime.activateConfiguredWriter(),
    /configured writer cannot be activated/,
  );
  const created = await harness.rawPort.createSessionGenesis(unconsumedCapability);
  assert.equal(created.kind, "CREATED");
  assert.equal(harness.capabilityAcceptedCount(), 1);

  harness.bridgeLifetime.close();
  assert.equal(harness.bridgeDatabase().isOpen, false);
  harness.bridgeLifetime.close();
  await assert.rejects(
    harness.rawPort.createSessionGenesis(Object.freeze(Object.create(null))),
    /Session genesis port is not active/,
  );
  assert.equal(harness.capabilityAcceptedCount(), 1, "the discarded gate must precede the acceptor");
});

test("Session genesis dormant close and failed activation are one-shot terminal", (t) => {
  const dormant = createHarness(t, { activateBridge: false });
  dormant.bridgeLifetime.close();
  dormant.bridgeLifetime.close();
  assert.equal(dormant.configuredOpenCount(), 0);
  assert.throws(
    () => dormant.bridgeLifetime.activateConfiguredWriter(),
    /configured writer cannot be activated/,
  );

  const activationFailure = new Error("injected Session genesis writer open failure");
  const failed = createHarness(t, {
    activateBridge: false,
    configuredWriterOpenFailure: activationFailure,
  });
  assert.throws(
    () => failed.bridgeLifetime.activateConfiguredWriter(),
    (error: unknown) => error === activationFailure,
  );
  assert.equal(failed.configuredOpenCount(), 1);
  assert.throws(
    () => failed.bridgeLifetime.activateConfiguredWriter(),
    /configured writer cannot be activated/,
  );
  assert.equal(failed.configuredOpenCount(), 1);
  failed.bridgeLifetime.close();
  failed.bridgeLifetime.close();
});

test("Session genesis close failure identity is stable and never retried", (t) => {
  const harness = createHarness(t);
  const database = harness.bridgeDatabase();
  const closeFailure = new Error("injected Session genesis close failure");
  const descriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "close");
  assert.notEqual(descriptor, undefined);
  const originalClose = DatabaseSync.prototype.close;
  let closeAttempts = 0;
  Object.defineProperty(DatabaseSync.prototype, "close", {
    ...descriptor,
    value: function close(this: DatabaseSync): void {
      if (this === database) {
        closeAttempts += 1;
        throw closeFailure;
      }
      Reflect.apply(originalClose, this, []);
    },
  });
  try {
    assert.throws(
      () => harness.bridgeLifetime.close(),
      (error: unknown) => error === closeFailure,
    );
    assert.throws(
      () => harness.bridgeLifetime.close(),
      (error: unknown) => error === closeFailure,
    );
    assert.equal(closeAttempts, 1);
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "close", descriptor!);
    if (database.isOpen) database.close();
  }
});

test("Session genesis configured adoption rejects Proxy, reuse, and cross-owner reentry without closing foreign identities", (t) => {
  const harness = createHarness(t, { activateBridge: false });
  const pair = createSessionGenesisCapabilityPair();

  const memoryTarget = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  const memoryBridge = createRegistrySessionGenesisSqliteBridgeV12({
    openConfiguredWriterConnection: () => memoryTarget,
    openFreshClassifierConnection: () => openFreshReadOnly(harness.databasePath),
    sessionGenesisRequestAcceptor: pair.acceptor,
  });
  assert.throws(
    () => memoryBridge.lifetime.activateConfiguredWriter(),
    /disk\/main\/PRAGMA policy is not exact/,
  );
  assert.equal(memoryTarget.isOpen, false, "an adopted direct invalid writer must be cleaned up");
  memoryBridge.lifetime.close();

  const proxyTarget = openConfiguredWriter(harness.databasePath);
  const proxyBridge = createRegistrySessionGenesisSqliteBridgeV12({
    openConfiguredWriterConnection: () => new Proxy(proxyTarget, {}),
    openFreshClassifierConnection: () => openFreshReadOnly(harness.databasePath),
    sessionGenesisRequestAcceptor: pair.acceptor,
  });
  assert.throws(
    () => proxyBridge.lifetime.activateConfiguredWriter(),
    /direct open node:sqlite DatabaseSync/,
  );
  assert.equal(proxyTarget.isOpen, true, "a Proxy/wrong arm is never transferred or closed");
  proxyBridge.lifetime.close();
  proxyTarget.close();

  harness.bridgeLifetime.activateConfiguredWriter();
  const ownedWriter = harness.bridgeDatabase();
  const duplicateBridge = createRegistrySessionGenesisSqliteBridgeV12({
    openConfiguredWriterConnection: () => ownedWriter,
    openFreshClassifierConnection: () => openFreshReadOnly(harness.databasePath),
    sessionGenesisRequestAcceptor: pair.acceptor,
  });
  assert.throws(
    () => duplicateBridge.lifetime.activateConfiguredWriter(),
    /identity is already owned/,
  );
  assert.equal(ownedWriter.isOpen, true, "a previously owned writer must never be closed by a losing owner");
  duplicateBridge.lifetime.close();

  let secondOpenCount = 0;
  const second = createRegistrySessionGenesisSqliteBridgeV12({
    openConfiguredWriterConnection: () => {
      secondOpenCount += 1;
      return openConfiguredWriter(harness.databasePath);
    },
    openFreshClassifierConnection: () => openFreshReadOnly(harness.databasePath),
    sessionGenesisRequestAcceptor: pair.acceptor,
  });
  let reentryFailure: unknown;
  const first = createRegistrySessionGenesisSqliteBridgeV12({
    openConfiguredWriterConnection: () => {
      try { second.lifetime.activateConfiguredWriter(); }
      catch (error) { reentryFailure = error; }
      return openConfiguredWriter(harness.databasePath);
    },
    openFreshClassifierConnection: () => openFreshReadOnly(harness.databasePath),
    sessionGenesisRequestAcceptor: pair.acceptor,
  });
  first.lifetime.activateConfiguredWriter();
  assert.match(String(reentryFailure), /adoption is reentrant/);
  assert.equal(secondOpenCount, 0, "cross-owner reentry must be rejected before its opener dispatch");
  first.lifetime.close();
  second.lifetime.close();
});

test("Session fresh classifier rejects configured/reused identities without closing them again", async (t) => {
  const configuredReuse = createHarness(t, { useConfiguredWriterAsFresh: true });
  const configuredPrepared = configuredReuse.writer.prepareCreateSession(
    configuredReuse.request,
    configuredReuse.service,
    configuredReuse.input,
  );
  await assert.rejects(
    configuredReuse.writer.commitCreateSession(
      configuredReuse.request,
      configuredReuse.service,
      configuredReuse.input,
      configuredPrepared.operationHandle,
    ),
    assertWriterError("UNAVAILABLE"),
  );
  assert.equal(
    configuredReuse.bridgeDatabase().isOpen,
    true,
    "fresh rejection must not close the configured writer identity",
  );

  const reused = createHarness(t, { reuseBridgeFreshConnection: true });
  const prepared = reused.writer.prepareCreateSession(reused.request, reused.service, reused.input);
  const created = await reused.writer.commitCreateSession(
    reused.request,
    reused.service,
    reused.input,
    prepared.operationHandle,
  );
  assert.equal(created.kind, "CREATED");
  const firstFresh = reused.bridgeFreshConnections()[0];
  assert.notEqual(firstFresh, undefined);
  assert.equal(firstFresh!.isOpen, false);
  const descriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "close");
  assert.notEqual(descriptor, undefined);
  const originalClose = DatabaseSync.prototype.close;
  let reusedCloseAttempts = 0;
  Object.defineProperty(DatabaseSync.prototype, "close", {
    ...descriptor,
    value: function close(this: DatabaseSync): void {
      if (this === firstFresh) reusedCloseAttempts += 1;
      Reflect.apply(originalClose, this, []);
    },
  });
  try {
    const replayCapability = reused.issueGenesisCapability(reused.issuedGenesisRequest()!);
    await assert.rejects(
      reused.rawPort.createSessionGenesis(replayCapability),
      assertWriterError("UNAVAILABLE"),
    );
    assert.equal(reusedCloseAttempts, 0, "a seen raw identity must not receive a second close attempt");
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "close", descriptor!);
  }
});

test("Session fresh classifier rejects a different exact main path and closes only that adopted fresh connection", async (t) => {
  const otherDirectory = mkdtempSync(join(tmpdir(), "registry-session-wrong-main-v12-"));
  const otherPath = join(otherDirectory, "control-plane.sqlite");
  const otherFixture = createRegistryAdminPolicyV12MainlineTestDatabase(otherPath);
  t.after(() => {
    if (otherFixture.database.isOpen) otherFixture.database.close();
    rmSync(otherDirectory, { recursive: true, force: true });
  });
  const harness = createHarness(t, { bridgeFreshDatabasePath: otherPath });
  const prepared = harness.writer.prepareCreateSession(harness.request, harness.service, harness.input);
  await assert.rejects(
    harness.writer.commitCreateSession(
      harness.request,
      harness.service,
      harness.input,
      prepared.operationHandle,
    ),
    assertWriterError("UNAVAILABLE"),
  );
  const wrongPathConnections = harness.bridgeFreshConnections();
  assert.equal(wrongPathConnections.length, 1);
  assert.equal(wrongPathConnections[0]!.isOpen, false);
  assert.equal(harness.bridgeDatabase().isOpen, true);
});

test("tag0b creates the real 142 Session spine, replays, and consumes its capability once", async (t) => {
  const harness = createHarness(t);
  assert.equal(harness.configuredOpenCount(), 1);
  harness.bridgeDatabase().exec(`
    CREATE TEMP TABLE session_insert_order(ordinal INTEGER PRIMARY KEY, label TEXT NOT NULL);
    CREATE TEMP TRIGGER session_order_o AFTER INSERT ON main.web_registry_write_operations
      WHEN NEW.fact_kind = 'SESSION_BINDING'
      BEGIN INSERT INTO session_insert_order(label) VALUES ('O'); END;
    CREATE TEMP TRIGGER session_order_a AFTER INSERT ON main.platform_actor_assertions
      WHEN NEW.action = 'SESSION_CREATE'
      BEGIN INSERT INTO session_insert_order(label) VALUES ('A'); END;
    CREATE TEMP TRIGGER session_order_s AFTER INSERT ON main.platform_sessions
      BEGIN INSERT INTO session_insert_order(label) VALUES ('Session'); END;
    CREATE TEMP TRIGGER session_order_e AFTER INSERT ON main.platform_actor_audit_events
      WHEN NEW.audit_action = 'SESSION_CREATED'
      BEGIN INSERT INTO session_insert_order(label) VALUES ('E'); END;
    CREATE TEMP TRIGGER session_order_f AFTER INSERT ON main.web_session_bindings
      BEGIN INSERT INTO session_insert_order(label) VALUES ('F'); END;
  `);
  const before = sessionCounts(harness.database);
  const prepared = harness.writer.prepareCreateSession(harness.request, harness.service, harness.input);
  assert.deepEqual(sessionCounts(harness.database), before, "prepare must execute zero Session DML");
  const created = await harness.writer.commitCreateSession(
    harness.request, harness.service, harness.input, prepared.operationHandle,
  );
  assert.equal(created.kind, "CREATED");
  assert.equal(created.agentId, harness.agentId);
  assert.equal(created.conversationId, harness.conversationId);
  assert.equal(created.configVersion, "1");
  assert.equal(harness.capabilityAcceptedCount(), 1);
  assert.equal(
    harness.acceptedGenesisRequest(),
    harness.issuedGenesisRequest(),
    "the external issuer record must flow through the injected acceptor by object identity",
  );
  assert.equal(Object.getPrototypeOf(created), null);
  assert.ok(Object.isFrozen(created));
  assert.deepEqual(sessionCounts(harness.database), {
    operations: 1n, assertions: 1n, audits: 1n, sessions: 1n, bindings: 1n,
  });
  assert.deepEqual(
    harness.bridgeDatabase().prepare("SELECT label FROM temp.session_insert_order ORDER BY ordinal").all()
      .map((row) => row.label),
    ["O", "A", "Session", "E", "F"],
  );
  await assert.rejects(
    harness.rawPort.createSessionGenesis(harness.lastCapability()),
    assertWriterError("INVALID_INPUT"),
  );
  const bridgeReplayCapability = harness.issueGenesisCapability(harness.issuedGenesisRequest()!);
  const bridgeReplayed = await harness.rawPort.createSessionGenesis(bridgeReplayCapability);
  assert.equal(bridgeReplayed.kind, "REPLAYED");
  const replayed = await harness.writer.commitCreateSession(
    harness.request, harness.service, harness.input, prepared.operationHandle,
  );
  assert.equal(replayed.kind, "REPLAYED");
  assert.equal(replayed.operationId, created.operationId);
  const bridgeFreshConnections = harness.bridgeFreshConnections();
  assert.ok(bridgeFreshConnections.length >= 2);
  assert.equal(new Set(bridgeFreshConnections).size, bridgeFreshConnections.length);
  assert.ok(
    bridgeFreshConnections.every((connection) => !connection.isOpen),
    "every bridge classifier must be fresh and closed after its snapshot",
  );
  assert.deepEqual(sessionCounts(harness.database), {
    operations: 1n, assertions: 1n, audits: 1n, sessions: 1n, bindings: 1n,
  });
  assert.deepEqual(harness.database.prepare("PRAGMA foreign_key_check").all(), []);
});

test("Session genesis failure before final F rolls back O/A/Session/E", async (t) => {
  const harness = createHarness(t);
  harness.bridgeDatabase().exec(`CREATE TEMP TRIGGER fail_session_binding
    BEFORE INSERT ON main.web_session_bindings
    BEGIN SELECT RAISE(ABORT, 'injected binding failure'); END`);
  const prepared = harness.writer.prepareCreateSession(harness.request, harness.service, harness.input);
  await assert.rejects(
    harness.writer.commitCreateSession(
      harness.request, harness.service, harness.input, prepared.operationHandle,
    ),
    /injected binding failure/,
  );
  assert.deepEqual(sessionCounts(harness.database), {
    operations: 0n, assertions: 0n, audits: 0n, sessions: 0n, bindings: 0n,
  });
  assert.equal(harness.database.isTransaction, false);
  assert.deepEqual(harness.database.prepare("PRAGMA foreign_key_check").all(), []);
});

test("Session writer/port receivers, provenance, input shape, and capability tamper are closed", async (t) => {
  const harness = createHarness(t);
  const detachedPrepare = harness.writer.prepareCreateSession;
  assert.throws(
    () => Reflect.apply(detachedPrepare, Object.create(null), [
      harness.request, harness.service, harness.input,
    ]),
    /invalid Session-create writer receiver/,
  );
  assert.throws(
    () => harness.writer.prepareCreateSession(
      { ...harness.request }, harness.service, harness.input,
    ),
    assertWriterError("UNAUTHENTICATED"),
  );
  const accessorInput = Object.create(null);
  let reads = 0;
  Object.defineProperties(accessorInput, {
    conversationId: { enumerable: true, value: harness.conversationId },
    agentId: { enumerable: true, get() { reads += 1; return harness.agentId; } },
    title: { enumerable: true, value: null },
  });
  assert.throws(
    () => harness.writer.prepareCreateSession(harness.request, harness.service, accessorInput),
    assertWriterError("INVALID_INPUT"),
  );
  assert.equal(reads, 0);
  const prepared = harness.writer.prepareCreateSession(harness.request, harness.service, harness.input);
  const changedInput = exactRecord<RegistryCreateSessionInputV12>([
    ["conversationId", harness.conversationId], ["agentId", harness.agentId],
    ["title", "different title"],
  ]);
  await assert.rejects(
    harness.writer.commitCreateSession(
      harness.request, harness.service, changedInput, prepared.operationHandle,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  await assert.rejects(
    harness.writer.commitCreateSession(
      harness.request, harness.service, harness.input, `${prepared.operationHandle}-tampered`,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  await assert.rejects(
    harness.rawPort.createSessionGenesis(Object.freeze(Object.create(null))),
    assertWriterError("INVALID_INPUT"),
  );
  const detachedPort = harness.rawPort.createSessionGenesis;
  await assert.rejects(
    Reflect.apply(detachedPort, Object.create(null), [Object.freeze(Object.create(null))]),
    /invalid Session genesis port receiver/,
  );
  assert.deepEqual(sessionCounts(harness.database), {
    operations: 0n, assertions: 0n, audits: 0n, sessions: 0n, bindings: 0n,
  });
});
