import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import type { AgentConfigurationV1 } from "./agent-config-v1.ts";
import {
  createRegistryAgentAssetOperationsV12,
  type RegistryPublishSkillVersionInputV12,
  type RegistryPublishToolManifestInputV12,
} from "./registry-agent-assets-v12-operations.ts";
import type {
  RegistrySkillFileV2Input,
  RegistryToolManifestV2,
} from "./registry-agent-assets-v2.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryPublishAgentConfigurationInputV12,
} from "./registry-agent-configuration-v12-operations.ts";
import {
  createRegistryAgentCreateSqliteProviderV12,
} from "./registry-admin-policy-v12-agent-create-sqlite.ts";
import {
  createRegistryAdminPolicyLocalReopenSqliteV12,
} from "./registry-admin-policy-v12-local-reopen-sqlite.ts";
import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestContext,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  createRegistryStoredActorFactIntegritySqliteV12,
} from "./registry-admin-policy-v12-stored-fact-integrity-sqlite.ts";
import {
  createRegistryAgentCreateVerticalV12,
  RegistryWriterErrorV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryPreparedWriteResultV12,
  type RegistryStoredAssetPublicationFactV12,
  type RegistryStoredConfigurationPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
} from "./registry-admin-policy-v12.ts";

const ROOT = new Uint8Array(32).fill(0x73);
const utf8 = (value: string): Uint8Array => new TextEncoder().encode(value);
type SqlBinding = null | string | bigint | number | Uint8Array;

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  const size = parts.reduce((total, part) => total + part.byteLength, 0);
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return bytes;
}

function frameText(value: string): Uint8Array {
  const bytes = utf8(value);
  const length = new Uint8Array(4);
  new DataView(length.buffer).setUint32(0, bytes.byteLength, false);
  return concatBytes([length, bytes]);
}

function canonicalAgentGrantRequest(
  agentId: string,
  action: "ASSET_PUBLISH" | "CONFIG_PUBLISH",
  context: RegistryAdminPolicyV12MainlineTestContext,
): Uint8Array {
  return concatBytes([
    utf8("agent-platform/registry-request/set-agent-admin-grant/v1\0"),
    frameText(agentId),
    frameText(action),
    frameText("ROLE"),
    frameText(context.issuer),
    frameText(context.roleSubjectId),
    frameText("ACTIVE"),
    new Uint8Array([0]),
  ]);
}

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

function getRow(
  statement: StatementSync,
  bindings: readonly SqlBinding[],
): Readonly<Record<string, unknown>> | undefined {
  return statement.get(...bindings);
}

function runStatement(statement: StatementSync, bindings: readonly SqlBinding[]): void {
  statement.run(...bindings);
}

function totalChanges(database: DatabaseSync): bigint {
  return bigintStatement(database, "SELECT total_changes() AS n").get()!.n as bigint;
}

function openFreshReadOnly(databasePath: string): DatabaseSync {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
  });
  database.exec(`PRAGMA foreign_keys = ON;
PRAGMA recursive_triggers = ON;
PRAGMA ignore_check_constraints = OFF;
PRAGMA defer_foreign_keys = OFF;
PRAGMA trusted_schema = OFF;
PRAGMA query_only = ON;`);
  return database;
}

function openFreshBetterReadOnly(databasePath: string): BetterSqlite3.Database {
  const database = new BetterSqlite3(databasePath, {
    fileMustExist: true,
    readonly: true,
  });
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  database.pragma("synchronous = FULL");
  database.pragma("query_only = ON");
  return database;
}

function contexts(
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
    "SELECT expires_at_ms FROM main.web_auth_sessions WHERE auth_session_id = ?",
  ).get(context.authSessionId)!;
  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", context.orgId], ["applicationId", context.applicationId],
    ["installationId", context.installationId], ["authSessionId", context.authSessionId],
    ["actorId", context.actorId], ["providerIssuer", context.issuer],
    ["expiresAtMs", row.expires_at_ms],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", context.servicePrincipalId],
  ]);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== request) throw new TypeError("request provenance rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== service) throw new TypeError("service provenance rejected");
      return service;
    }],
  ]);
  return Object.freeze({ request, service, requestAcceptor, serviceAcceptor });
}

function seedOrganizationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grants(
         org_id, action, subject_kind, subject_issuer, subject_id, current_revision
       ) VALUES (?, 'AGENT_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1)`,
    ).run(context.orgId, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grant_revisions(
         org_id, action, subject_kind, subject_issuer, subject_id, revision, status,
         write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
         changed_by_audit_event_id, seeded_by_service_principal_id,
         change_trace_id, changed_at_ms
       ) VALUES (?, 'AGENT_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1, 'ACTIVE',
         NULL, NULL, NULL, NULL, ?, 'trc_HHHHHHHHHHHHHHHHHHHHHH',
         CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
    ).run(context.orgId, context.issuer, context.roleSubjectId, context.servicePrincipalId);
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function platformId(prefix: string, character: string): string {
  return `${prefix}${character.repeat(22)}`;
}

function seedAgentGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
  action: "ASSET_PUBLISH" | "CONFIG_PUBLISH",
  character: string,
): void {
  const operationId = platformId("rwo_", character);
  const assertionId = platformId("asn_", character);
  const auditEventId = platformId("aud_", character);
  const traceId = platformId("trc_", character);
  const requestBytes = canonicalAgentGrantRequest(agentId, action, context);
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const time = bigintStatement(
    database,
    `SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms, expires_at_ms
       FROM main.web_auth_sessions WHERE auth_session_id = ?`,
  ).get(context.authSessionId)!;
  assert.equal(typeof time.now_ms, "bigint");
  assert.equal(typeof time.expires_at_ms, "bigint");
  const issuedAtMs = time.now_ms as bigint;
  const expiresAtMs = time.expires_at_ms as bigint;
  database.exec("BEGIN IMMEDIATE");
  try {
    const committed = getRow(bigintStatement(
      database,
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id, auth_session_id,
         actor_id, authorizing_action, fact_kind, canonical_request_bytes,
         canonical_request_digest, assertion_id, audit_event_id, trace_id,
         executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
         agent_id, target_admin_action, subject_kind, subject_issuer, subject_id,
         desired_status, expected_revision, resulting_revision,
         agent_grant_fact_operation_id
       ) VALUES (?, ?, ?, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'AGENT_GRANT_REVISION',
         ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?, ?, 'ROLE', ?, ?, 'ACTIVE', NULL, 1, ?)
       RETURNING committed_at_ms`,
    ), [
      operationId, context.orgId, context.applicationId, context.installationId,
      context.authSessionId, context.actorId, requestBytes, requestDigest,
      assertionId, auditEventId, traceId, context.servicePrincipalId,
      issuedAtMs, expiresAtMs, agentId, action, context.issuer,
      context.roleSubjectId, operationId,
    ])!;
    assert.equal(typeof committed.committed_at_ms, "bigint");
    const committedAtMs = committed.committed_at_ms as bigint;
    runStatement(database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, application_id, installation_id, auth_session_id,
         actor_id, write_operation_id, action, authorization_plane,
         authorizing_action, agent_id, session_id, conversation_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision, conversation_revision, conversation_agent_revision,
         interaction_grant_revision, expected_target_revision,
         expected_agent_row_version, trace_id, expires_at_ms, created_at_ms
       ) VALUES (?, ?, NULL, NULL, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'ORG_ADMIN',
         'AGENT_ADMIN_GRANT_MANAGE', ?, NULL, NULL, 'ROLE', ?, ?, 1,
         NULL, NULL, NULL, NULL, NULL, ?, ?, ?)`,
    ), [
      assertionId, context.orgId, context.authSessionId, context.actorId,
      operationId, agentId, context.issuer, context.roleSubjectId, traceId,
      expiresAtMs, committedAtMs,
    ]);
    runStatement(database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id, audit_action,
         org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
         fact_revision, application_id, installation_id, conversation_id, agent_id,
         session_id, config_version, configuration_digest, resolved_bundle_digest,
         asset_version_id, asset_kind, asset_digest, policy_action, subject_kind,
         subject_issuer, subject_id, resulting_status
       ) VALUES (?, ?, ?, 'AGENT_ADMIN_GRANT_CHANGED', ?, ?, ?, ?, ?, 1,
         NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
         ?, 'ROLE', ?, ?, 'ACTIVE')`,
    ), [
      auditEventId, assertionId, operationId, context.orgId, context.actorId,
      context.servicePrincipalId, traceId, committedAtMs, agentId,
      action, context.issuer, context.roleSubjectId,
    ]);
    runStatement(database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grants(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision
       ) VALUES (?, ?, ?, 'ROLE', ?, ?, 1)`,
    ), [context.orgId, agentId, action, context.issuer, context.roleSubjectId]);
    runStatement(database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grant_revisions(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id, changed_by_actor_id,
         changed_by_actor_assertion_id, changed_by_audit_event_id,
         change_trace_id, changed_at_ms
       ) VALUES (?, ?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', ?, ?, ?, ?, ?, ?)`,
    ), [
      context.orgId, agentId, action, context.issuer, context.roleSubjectId,
      operationId, context.actorId, assertionId, auditEventId, traceId,
      committedAtMs,
    ]);
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function comparison(
  input: RegistryWriteHandleIssueRequestV12,
): RegistryVerifiedWriteHandleComparisonV12 {
  return exactRecord<RegistryVerifiedWriteHandleComparisonV12>([
    ["action", input.action], ["operationId", input.operationId],
    ["assertionId", input.assertionId], ["auditEventId", input.auditEventId],
    ["factKind", input.factKind], ["orgId", input.orgId], ["actorId", input.actorId],
    ["authSessionId", input.authSessionId], ["applicationId", input.applicationId],
    ["installationId", input.installationId], ["conversationId", input.conversationId],
    ["agentId", input.agentId], ["sessionId", input.sessionId],
    ["factIdentityCanonicalBytes", new Uint8Array(input.factIdentityCanonicalBytes)],
    ["requestCanonicalBytes", new Uint8Array(input.requestCanonicalBytes)],
    ["requestDigest", new Uint8Array(input.requestDigest)], ["traceId", input.traceId],
    ["issuedAtMs", input.issuedAtMs], ["expiresAtMs", input.expiresAtMs],
  ]);
}

function authority(): Readonly<{
  readonly issuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFact: RegistryActorFactIntegrityPortV12;
}> {
  const handles = new Map<string, RegistryVerifiedWriteHandleComparisonV12>();
  let ordinal = 0;
  const issuer = exactRecord<RegistryWriteHandleIssuerV12>([
    ["issue", function issue(input: RegistryWriteHandleIssueRequestV12): RegistryPreparedWriteResultV12 {
      const token = `stored-fact-handle-${ordinal += 1}`;
      handles.set(token, comparison(input));
      return exactRecord<RegistryPreparedWriteResultV12>([
        ["operationHandle", token], ["expiresAtMs", input.expiresAtMs.toString()],
      ]);
    }],
  ]);
  const acceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([
    ["accept", function accept(value: unknown, requestBytes: Uint8Array) {
      const accepted = typeof value === "string" ? handles.get(value) : undefined;
      if (
        accepted === undefined ||
        !Buffer.from(accepted.requestCanonicalBytes).equals(requestBytes)
      ) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "test handle mismatch");
      }
      return accepted;
    }],
  ]);
  const actorFact = exactRecord<RegistryActorFactIntegrityPortV12>([
    ["assertExactActorFact", function assertExactActorFact(
      value: RegistryVerifiedWriteHandleComparisonV12,
    ) {
      assert.ok([...handles.values()].includes(value));
    }],
  ]);
  return Object.freeze({ issuer, acceptor, actorFact });
}

const TOOL: RegistryToolManifestV2 = Object.freeze({
  name: "stored_fact_read",
  label: "Stored Fact Read",
  description: "Read retained state",
  parameters: Object.freeze({ type: "object", properties: Object.freeze({}) }),
  run: Object.freeze({ read: Object.freeze({ path: "README.md" }) }),
});

function toolInput(agentId: string): RegistryPublishToolManifestInputV12 {
  return exactRecord<RegistryPublishToolManifestInputV12>([
    ["agentId", agentId], ["toolManifest", TOOL],
  ]);
}

function skillInput(agentId: string): RegistryPublishSkillVersionInputV12 {
  const files: readonly RegistrySkillFileV2Input[] = Object.freeze([Object.freeze({
    path: "SKILL.md",
    mode: 292 as const,
    content: utf8(
      "---\nname: stored-fact-skill\ndescription: Verify retained facts\n---\nVerify carefully.\n",
    ),
  })]);
  return exactRecord<RegistryPublishSkillVersionInputV12>([
    ["agentId", agentId], ["files", files],
  ]);
}

function configurationInput(
  agentId: string,
  toolId: string,
  skillId: string,
): RegistryPublishAgentConfigurationInputV12 {
  const configuration = exactRecord<AgentConfigurationV1>([
    ["prompt", "Use only retained exact assets."],
    ["tools", exactRecord([
      ["builtins", Object.freeze([])], ["manifests", Object.freeze([toolId])],
    ])],
    ["skills", Object.freeze([skillId])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"], ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"], ["agentInvocation", "none"],
    ])],
  ]);
  return exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", agentId], ["expectedAgentRowVersion", "1"],
    ["configuration", configuration],
  ]);
}

interface Harness {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly agentId: string;
  readonly toolId: string;
  readonly skillId: string;
  readonly configVersion: bigint;
  readonly storedPort: ReturnType<typeof createRegistryStoredActorFactIntegritySqliteV12>;
  readonly assetFact: RegistryStoredAssetPublicationFactV12;
  readonly skillFact: RegistryStoredAssetPublicationFactV12;
  readonly configFact: RegistryStoredConfigurationPublicationFactV12;
}

function assetFact(
  database: DatabaseSync,
  assetVersionId: string,
): RegistryStoredAssetPublicationFactV12 {
  const row = bigintStatement(
    database,
    `SELECT f.org_id, f.agent_id, f.asset_version_id, f.asset_kind, f.asset_digest,
            f.created_by_actor_id, f.created_by_actor_assertion_id,
            f.created_by_service_principal_id, f.created_trace_id, f.created_at_ms,
            o.canonical_request_bytes
       FROM main.platform_agent_asset_versions AS f
       JOIN main.web_registry_write_operations AS o
         ON o.assertion_id = f.created_by_actor_assertion_id
      WHERE f.asset_version_id = ?`,
  ).get(assetVersionId)!;
  return exactRecord<RegistryStoredAssetPublicationFactV12>([
    ["orgId", row.org_id], ["agentId", row.agent_id],
    ["assetVersionId", row.asset_version_id], ["assetKind", row.asset_kind],
    ["assetDigest", row.asset_digest], ["createdByActorId", row.created_by_actor_id],
    ["createdByActorAssertionId", row.created_by_actor_assertion_id],
    ["createdByServicePrincipalId", row.created_by_service_principal_id],
    ["createdTraceId", row.created_trace_id], ["createdAtMs", row.created_at_ms],
    ["requestCanonicalBytes", new Uint8Array(row.canonical_request_bytes as Uint8Array)],
  ]);
}

function configurationFact(
  database: DatabaseSync,
  agentId: string,
  configVersion: bigint,
): RegistryStoredConfigurationPublicationFactV12 {
  const row = bigintStatement(
    database,
    `SELECT f.org_id, f.agent_id, f.config_version, f.configuration_digest,
            f.resolved_bundle_digest, f.created_by_actor_id,
            f.created_by_actor_assertion_id, f.created_trace_id, f.created_at_ms,
            o.expected_agent_row_version, o.canonical_request_bytes
       FROM main.platform_agent_config_versions AS f
       JOIN main.web_registry_write_operations AS o
         ON o.assertion_id = f.created_by_actor_assertion_id
      WHERE f.agent_id = ? AND f.config_version = ?`,
  ).get(agentId, configVersion)!;
  return exactRecord<RegistryStoredConfigurationPublicationFactV12>([
    ["orgId", row.org_id], ["agentId", row.agent_id], ["configVersion", row.config_version],
    ["configurationDigest", row.configuration_digest],
    ["resolvedBundleDigest", row.resolved_bundle_digest],
    ["createdByActorId", row.created_by_actor_id],
    ["createdByActorAssertionId", row.created_by_actor_assertion_id],
    ["createdTraceId", row.created_trace_id], ["createdAtMs", row.created_at_ms],
    ["expectedAgentRowVersion", row.expected_agent_row_version],
    ["agentRowVersion", (row.expected_agent_row_version as bigint) + 1n],
    ["requestCanonicalBytes", new Uint8Array(row.canonical_request_bytes as Uint8Array)],
  ]);
}

function createHarness(t: TestContext): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-stored-fact-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const accepted = contexts(fixture.database, fixture.context);
  const createProvider = createRegistryAgentCreateSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshReadOnly(databasePath),
  });
  const createWriter = createRegistryAgentCreateVerticalV12({
    ...createProvider,
    requestAcceptor: accepted.requestAcceptor,
    serviceAcceptor: accepted.serviceAcceptor,
    registryRequestRoot: ROOT,
  });
  const createInput = exactRecord<{ readonly displayName: string }>([
    ["displayName", "Stored Fact Integration Agent"],
  ]);
  const preparedAgent = createWriter.prepareCreateAgent(
    accepted.request,
    accepted.service,
    createInput,
  );
  const created = createWriter.commitCreateAgent(
    accepted.request,
    accepted.service,
    createInput,
    preparedAgent.operationHandle,
  );
  seedOrganizationGrant(fixture.database, fixture.context);
  seedAgentGrant(fixture.database, fixture.context, created.agentId, "ASSET_PUBLISH", "J");
  seedAgentGrant(fixture.database, fixture.context, created.agentId, "CONFIG_PUBLISH", "K");

  const storedPort = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
    ["openFreshExistingOnlyConnection", () => openFreshBetterReadOnly(databasePath)],
    ["registryRequestRoot", ROOT],
  ]));
  const assetAuthority = authority();
  const assetOperations = createRegistryAgentAssetOperationsV12(exactRecord([
    ["openConfiguredWriterConnection", () => fixture.database],
    ["openFreshClassifierConnection", () => openFreshReadOnly(databasePath)],
    ["openFreshReopenConnection", () => openFreshBetterReadOnly(databasePath)],
    ["requestContextAcceptor", accepted.requestAcceptor],
    ["serviceContextAcceptor", accepted.serviceAcceptor],
    ["publishToolManifestIssuer", assetAuthority.issuer],
    ["publishSkillVersionIssuer", assetAuthority.issuer],
    ["writeHandleAcceptor", assetAuthority.acceptor],
    ["actorFactIntegrityPort", assetAuthority.actorFact],
    ["storedActorFactIntegrityPort", storedPort],
  ]));
  assetOperations.lifetime.activateConfiguredWriter();
  const toolPublication = toolInput(created.agentId);
  const preparedTool = assetOperations.writer.preparePublishToolManifestV2(
    accepted.request,
    accepted.service,
    toolPublication,
  );
  const tool = assetOperations.writer.commitPublishToolManifestV2(
    accepted.request,
    accepted.service,
    toolPublication,
    preparedTool.operationHandle,
  );
  const skillPublication = skillInput(created.agentId);
  const preparedSkill = assetOperations.writer.preparePublishSkillVersionV2(
    accepted.request,
    accepted.service,
    skillPublication,
  );
  const skill = assetOperations.writer.commitPublishSkillVersionV2(
    accepted.request,
    accepted.service,
    skillPublication,
    preparedSkill.operationHandle,
  );

  const configurationAuthority = authority();
  const configurationOperations = createRegistryAgentConfigurationOperationsV12(exactRecord([
    ["openConfiguredWriterConnection", () => fixture.database],
    ["openFreshClassifierConnection", () => openFreshReadOnly(databasePath)],
    ["openFreshReopenConnection", () => openFreshBetterReadOnly(databasePath)],
    ["requestContextAcceptor", accepted.requestAcceptor],
    ["serviceContextAcceptor", accepted.serviceAcceptor],
    ["publishAgentConfigurationIssuer", configurationAuthority.issuer],
    ["writeHandleAcceptor", configurationAuthority.acceptor],
    ["actorFactIntegrityPort", configurationAuthority.actorFact],
    ["storedActorFactIntegrityPort", storedPort],
    ["assetResolverPort", assetOperations.resolver],
  ]));
  configurationOperations.lifetime.activateConfiguredWriter();
  const configPublication = configurationInput(
    created.agentId,
    tool.assetVersionId,
    skill.assetVersionId,
  );
  const preparedConfig = configurationOperations.writer.preparePublishAgentConfigurationV2(
    accepted.request,
    accepted.service,
    configPublication,
  );
  const config = configurationOperations.writer.commitPublishAgentConfigurationV2(
    accepted.request,
    accepted.service,
    configPublication,
    preparedConfig.operationHandle,
  );
  const configVersion = BigInt(config.configVersion);
  return Object.freeze({
    database: fixture.database,
    databasePath,
    context: fixture.context,
    request: accepted.request,
    service: accepted.service,
    agentId: created.agentId,
    toolId: tool.assetVersionId,
    skillId: skill.assetVersionId,
    configVersion,
    storedPort,
    assetFact: assetFact(fixture.database, tool.assetVersionId),
    skillFact: assetFact(fixture.database, skill.assetVersionId),
    configFact: configurationFact(fixture.database, created.agentId, configVersion),
  });
}

function corruptError(error: unknown): boolean {
  assert.ok(error instanceof RegistryWriterErrorV12);
  assert.equal(error.code, "CORRUPT_STORED_STATE");
  return true;
}

test("real 142-object Tool, Skill, and Configuration publications pass the stored port and R-local reopen with zero DML", (t) => {
  const harness = createHarness(t);
  assert.equal(Object.getPrototypeOf(harness.storedPort), null);
  assert.ok(Object.isFrozen(harness.storedPort));
  assert.deepEqual(Reflect.ownKeys(harness.storedPort), [
    "assertStoredAssetPublication",
    "assertStoredConfigurationPublication",
  ]);
  const before = totalChanges(harness.database);
  harness.storedPort.assertStoredAssetPublication(harness.assetFact);
  harness.storedPort.assertStoredAssetPublication(harness.skillFact);
  harness.storedPort.assertStoredConfigurationPublication(harness.configFact);
  const reopen = createRegistryAdminPolicyLocalReopenSqliteV12({
    openFreshExistingOnlyConnection: () =>
      openFreshBetterReadOnly(harness.databasePath),
    registryRequestRoot: ROOT,
  });
  reopen.assertAllRegistryAdminPolicyFactsExact();
  assert.equal(totalChanges(harness.database), before);
  assert.deepEqual(harness.database.prepare("PRAGMA foreign_key_check").all(), []);
});

test("configuration third-arm identity ignores other fact kinds but detects a CONFIGURATION collision", (t) => {
  const harness = createHarness(t);
  harness.database.exec("DROP TRIGGER main.web_registry_write_operations_immutable");
  harness.database.prepare(
    `UPDATE main.web_registry_write_operations
        SET config_version = ?
      WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY`,
  ).run(harness.configVersion, harness.skillFact.createdByActorAssertionId);

  harness.storedPort.assertStoredConfigurationPublication(harness.configFact);

  harness.database.exec("PRAGMA ignore_check_constraints = ON");
  try {
    harness.database.prepare(
      `UPDATE main.web_registry_write_operations
          SET fact_kind = 'CONFIGURATION'
        WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY`,
    ).run(harness.skillFact.createdByActorAssertionId);
  } finally {
    harness.database.exec("PRAGMA ignore_check_constraints = OFF");
  }
  assert.throws(
    () => harness.storedPort.assertStoredConfigurationPublication(harness.configFact),
    corruptError,
  );
});

test("fact records are one-shot exact data: proxy/accessor/tamper and detached receivers fail before opening", () => {
  let opens = 0;
  const port = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
    ["openFreshExistingOnlyConnection", () => {
      opens += 1;
      throw new Error("must not open");
    }],
    ["registryRequestRoot", ROOT],
  ]));
  let proxyTraps = 0;
  const proxy = new Proxy(Object.create(null), {
    ownKeys() {
      proxyTraps += 1;
      return [];
    },
  });
  assert.throws(
    () => port.assertStoredAssetPublication(proxy as RegistryStoredAssetPublicationFactV12),
    /non-Proxy object/,
  );
  assert.equal(proxyTraps, 0);

  let getterReads = 0;
  const accessor = Object.create(null);
  for (const key of [
    "orgId", "agentId", "assetVersionId", "assetKind", "assetDigest",
    "createdByActorId", "createdByActorAssertionId", "createdByServicePrincipalId",
    "createdTraceId", "createdAtMs", "requestCanonicalBytes",
  ]) {
    Object.defineProperty(accessor, key, key === "assetDigest"
      ? { enumerable: true, get() { getterReads += 1; return "0".repeat(64); } }
      : { enumerable: true, value: "x" });
  }
  assert.throws(
    () => port.assertStoredAssetPublication(accessor),
    /enumerable own data property/,
  );
  assert.equal(getterReads, 0);
  const detached = port.assertStoredAssetPublication;
  assert.throws(
    () => Reflect.apply(detached, Object.create(null), [accessor]),
    /invalid stored-fact integrity port receiver/,
  );
  assert.throws(
    () => Reflect.apply(detached, new Proxy(port, {}), [accessor]),
    /invalid stored-fact integrity port receiver/,
  );
  assert.equal(opens, 0);
});

test("factory capture, strict PRAGMAs, existing-only connection cleanup, and opener error sanitization are closed", (t) => {
  let getterReads = 0;
  const accessorFactory = Object.create(null);
  Object.defineProperties(accessorFactory, {
    openFreshExistingOnlyConnection: {
      enumerable: true,
      get() {
        getterReads += 1;
        return () => undefined;
      },
    },
    registryRequestRoot: { enumerable: true, value: ROOT },
  });
  assert.throws(
    () => createRegistryStoredActorFactIntegritySqliteV12(accessorFactory),
    /enumerable own data property/,
  );
  assert.equal(getterReads, 0);

  const fact = exactRecord<RegistryStoredAssetPublicationFactV12>([
    ["orgId", "org-strict"], ["agentId", platformId("agt_", "Q")],
    ["assetVersionId", platformId("tmv_", "Q")], ["assetKind", "TOOL_MANIFEST"],
    ["assetDigest", "1".repeat(64)], ["createdByActorId", platformId("act_", "Q")],
    ["createdByActorAssertionId", platformId("asn_", "Q")],
    ["createdByServicePrincipalId", "strict-service"],
    ["createdTraceId", platformId("trc_", "Q")], ["createdAtMs", 1n],
    ["requestCanonicalBytes", new Uint8Array([1])],
  ]);
  const directory = mkdtempSync(join(tmpdir(), "stored-fact-pragma-v12-"));
  const databasePath = join(directory, "existing.sqlite");
  const initializer = new BetterSqlite3(databasePath);
  initializer.pragma("journal_mode = WAL");
  initializer.close();
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  let returned: BetterSqlite3.Database | undefined;
  const wrongPragmaPort = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
    ["openFreshExistingOnlyConnection", () => {
      returned = new BetterSqlite3(databasePath, {
        fileMustExist: true,
        readonly: true,
      });
      returned.pragma("foreign_keys = ON");
      returned.pragma("recursive_triggers = ON");
      returned.pragma("ignore_check_constraints = OFF");
      returned.pragma("defer_foreign_keys = OFF");
      returned.pragma("trusted_schema = OFF");
      returned.pragma("synchronous = FULL");
      return returned;
    }],
    ["registryRequestRoot", ROOT],
  ]));
  assert.throws(
    () => wrongPragmaPort.assertStoredAssetPublication(fact),
    (error: unknown) => {
      assert.ok(error instanceof RegistryWriterErrorV12);
      assert.equal(error.code, "UNAVAILABLE");
      assert.match(error.message, /query_only/);
      return true;
    },
  );
  assert.equal(returned?.open, false);

  let wrongDriver: DatabaseSync | undefined;
  const wrongDriverPort = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
    ["openFreshExistingOnlyConnection", () => {
      wrongDriver = openFreshReadOnly(databasePath);
      return wrongDriver;
    }],
    ["registryRequestRoot", ROOT],
  ]));
  assert.throws(
    () => wrongDriverPort.assertStoredAssetPublication(fact),
    /exact better-sqlite3 Database/,
  );
  if (wrongDriver?.isOpen) wrongDriver.close();

  const throwingPort = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
    ["openFreshExistingOnlyConnection", () => {
      throw new TypeError("secret opener callback detail");
    }],
    ["registryRequestRoot", ROOT],
  ]));
  assert.throws(
    () => throwingPort.assertStoredAssetPublication(fact),
    (error: unknown) => {
      assert.ok(error instanceof RegistryWriterErrorV12);
      assert.equal(error.code, "UNAVAILABLE");
      assert.doesNotMatch(error.message, /secret/);
      return true;
    },
  );

  let reentrantOpens = 0;
  let reentrantPort: ReturnType<typeof createRegistryStoredActorFactIntegritySqliteV12>;
  reentrantPort = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
    ["openFreshExistingOnlyConnection", () => {
      reentrantOpens += 1;
      assert.throws(
        () => reentrantPort.assertStoredAssetPublication(fact),
        /reentrant during connection adoption/,
      );
      throw new Error("outer opener stops after the rejected reentry");
    }],
    ["registryRequestRoot", ROOT],
  ]));
  assert.throws(
    () => reentrantPort.assertStoredAssetPublication(fact),
    (error: unknown) =>
      error instanceof RegistryWriterErrorV12 && error.code === "UNAVAILABLE",
  );
  assert.equal(reentrantOpens, 1);
});

test("caller-field and durable-SHA tampering are corruption, and every rejected read remains zero-DML", (t) => {
  const harness = createHarness(t);
  const wrongRootPort = createRegistryStoredActorFactIntegritySqliteV12(exactRecord([
    ["openFreshExistingOnlyConnection", () => openFreshBetterReadOnly(harness.databasePath)],
    ["registryRequestRoot", new Uint8Array(32).fill(0x74)],
  ]));
  const beforeWrongRoot = totalChanges(harness.database);
  assert.throws(
    () => wrongRootPort.assertStoredAssetPublication(harness.assetFact),
    corruptError,
  );
  assert.equal(totalChanges(harness.database), beforeWrongRoot);
  const changed = exactRecord<RegistryStoredAssetPublicationFactV12>([
    ["orgId", harness.assetFact.orgId], ["agentId", harness.assetFact.agentId],
    ["assetVersionId", harness.assetFact.assetVersionId],
    ["assetKind", harness.assetFact.assetKind], ["assetDigest", "0".repeat(64)],
    ["createdByActorId", harness.assetFact.createdByActorId],
    ["createdByActorAssertionId", harness.assetFact.createdByActorAssertionId],
    ["createdByServicePrincipalId", harness.assetFact.createdByServicePrincipalId],
    ["createdTraceId", harness.assetFact.createdTraceId],
    ["createdAtMs", harness.assetFact.createdAtMs],
    ["requestCanonicalBytes", harness.assetFact.requestCanonicalBytes],
  ]);
  const before = totalChanges(harness.database);
  assert.throws(() => harness.storedPort.assertStoredAssetPublication(changed), corruptError);
  assert.equal(totalChanges(harness.database), before);

  harness.database.exec(`PRAGMA foreign_keys = OFF;
PRAGMA ignore_check_constraints = ON;
DROP TRIGGER main.platform_agent_asset_versions_immutable;`);
  harness.database.prepare(
    `UPDATE main.platform_agent_asset_versions
        SET asset_digest = CAST(X'80' AS TEXT)
      WHERE asset_version_id = ?`,
  ).run(harness.assetFact.assetVersionId);
  harness.database.exec(`PRAGMA ignore_check_constraints = OFF;
PRAGMA foreign_keys = ON;`);
  const afterUtf8Tamper = totalChanges(harness.database);
  assert.throws(
    () => harness.storedPort.assertStoredAssetPublication(harness.assetFact),
    corruptError,
  );
  assert.equal(totalChanges(harness.database), afterUtf8Tamper);
  harness.database.exec(`PRAGMA foreign_keys = OFF;
PRAGMA ignore_check_constraints = ON;`);
  harness.database.prepare(
    `UPDATE main.platform_agent_asset_versions
        SET asset_digest = ?
      WHERE asset_version_id = ?`,
  ).run(harness.assetFact.assetDigest, harness.assetFact.assetVersionId);
  harness.database.exec(`PRAGMA ignore_check_constraints = OFF;
PRAGMA foreign_keys = ON;`);

  harness.database.exec("DROP TRIGGER main.web_registry_write_operations_immutable");
  harness.database.prepare(
    `UPDATE main.web_registry_write_operations
        SET canonical_request_digest = ?
      WHERE assertion_id = ?`,
  ).run(new Uint8Array(32).fill(0xff), harness.skillFact.createdByActorAssertionId);
  const afterTamper = totalChanges(harness.database);
  assert.throws(
    () => harness.storedPort.assertStoredAssetPublication(harness.skillFact),
    corruptError,
  );
  assert.equal(totalChanges(harness.database), afterTamper);
});

test("successful reads close with ROLLBACK; an injected post-ROLLBACK cleanup fault is sanitized and still closes", (t) => {
  const harness = createHarness(t);
  const original = Object.getOwnPropertyDescriptor(BetterSqlite3.prototype, "exec")!;
  const originalExec = original.value as (sql: string) => BetterSqlite3.Database;
  const originalCloseDescriptor = Object.getOwnPropertyDescriptor(BetterSqlite3.prototype, "close")!;
  const originalClose = originalCloseDescriptor.value as () => void;
  const actions: string[] = [];
  let injected = false;
  let closeCount = 0;
  Object.defineProperty(BetterSqlite3.prototype, "exec", {
    ...original,
    value: function exec(this: BetterSqlite3.Database, sql: string): BetterSqlite3.Database {
      Reflect.apply(originalExec, this, [sql]);
      if (sql === "BEGIN" || sql === "ROLLBACK") actions.push(sql);
      if (sql === "ROLLBACK" && injected) throw new Error("injected after rollback");
      return this;
    },
  });
  Object.defineProperty(BetterSqlite3.prototype, "close", {
    ...originalCloseDescriptor,
    value: function close(this: BetterSqlite3.Database): void {
      Reflect.apply(originalClose, this, []);
      closeCount += 1;
    },
  });
  try {
    harness.storedPort.assertStoredAssetPublication(harness.assetFact);
    assert.deepEqual(actions, ["BEGIN", "ROLLBACK"]);
    assert.equal(closeCount, 1);
    actions.length = 0;
    injected = true;
    assert.throws(
      () => harness.storedPort.assertStoredConfigurationPublication(harness.configFact),
      (error: unknown) => {
        assert.ok(error instanceof AggregateError);
        assert.match(error.message, /cleanup failed/);
        assert.equal(error.errors.length, 1);
        assert.ok(error.errors[0] instanceof RegistryWriterErrorV12);
        assert.equal(error.errors[0].code, "UNAVAILABLE");
        assert.doesNotMatch(error.errors[0].message, /injected/);
        return true;
      },
    );
    assert.deepEqual(actions, ["BEGIN", "ROLLBACK"]);
    assert.equal(closeCount, 2);
  } finally {
    Object.defineProperty(BetterSqlite3.prototype, "exec", original);
    Object.defineProperty(BetterSqlite3.prototype, "close", originalCloseDescriptor);
  }
});
