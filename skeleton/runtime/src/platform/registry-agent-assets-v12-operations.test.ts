import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import {
  createRegistryAgentAssetOperationsV12,
  type RegistryAgentAssetOperationsV12,
  type RegistryAgentAssetOperationsFactoryInputV12,
  type RegistryPublishSkillVersionInputV12,
  type RegistryPublishToolManifestInputV12,
} from "./registry-agent-assets-v12-operations.ts";
import type {
  RegistrySkillFileV2Input,
  RegistryToolManifestV2,
} from "./registry-agent-assets-v2.ts";
import {
  installRegistryAdminPolicyV12PublicationContribution,
} from "./registry-admin-policy-v12-publication-contribution.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";
import {
  RegistryWriterErrorV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryPreparedWriteResultV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredAssetPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
} from "./registry-admin-policy-v12.ts";

const utf8 = (value: string): Uint8Array => new TextEncoder().encode(value);

interface RegistryAdminPolicyV12MainlineTestContext {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly issuer: string;
  readonly servicePrincipalId: string;
  readonly groupSubjectId: string;
  readonly roleSubjectId: string;
}

interface RegistryAdminPolicyV12MainlineTestDatabase {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
}

const MAINLINE_CONTEXT: RegistryAdminPolicyV12MainlineTestContext = Object.freeze({
  orgId: "org-stage2-assets",
  applicationId: "application-stage2-assets",
  installationId: "ins_AAAAAAAAAAAAAAAAAAAAAA",
  actorId: "act_AAAAAAAAAAAAAAAAAAAAAA",
  authSessionId: "was_AAAAAAAAAAAAAAAAAAAAAA",
  issuer: "https://identity.stage2-assets.test",
  servicePrincipalId: "registry-stage2-assets-test",
  groupSubjectId: "group-stage2-assets",
  roleSubjectId: "role-stage2-assets",
});

const createStage2SqlFacade = (database: DatabaseSync): PublicationMutationSql => {
  let savepointOrdinal = 0;
  const facade: PublicationMutationSql = {
    execute(sql: string, bindings: PublicationBindings = []): void {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    withSavepoint<Result>(_label: string, body: (sql: PublicationMutationSql) => Result): Result {
      const name = `stage2_assets_fixture_${savepointOrdinal++}`;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(facade);
        database.exec(`RELEASE SAVEPOINT ${name}`);
        return result;
      } catch (cause) {
        try {
          database.exec(`ROLLBACK TO SAVEPOINT ${name}; RELEASE SAVEPOINT ${name}`);
        } catch (rollbackCause) {
          throw new AggregateError([cause, rollbackCause], "Stage-2 fixture savepoint cleanup failed");
        }
        throw cause;
      }
    },
  };
  return facade;
};

function seedStage2MainlineContext(database: DatabaseSync): void {
  const context = MAINLINE_CONTEXT;
  database.prepare("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)")
    .run(context.servicePrincipalId);
  database.prepare(
    `INSERT INTO web_application_installations(
       org_id, application_id, installation_id, identity_ingress_key_verifier,
       created_by_service_principal_id, created_trace_id, created_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  ).run(context.orgId, context.applicationId, context.installationId, new Uint8Array(32).fill(0x11), context.servicePrincipalId, "trc_AAAAAAAAAAAAAAAAAAAAAA");
  database.prepare(
    `INSERT INTO platform_actor_identities(
       org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.actorId, context.issuer, new Uint8Array(32).fill(0x22), context.servicePrincipalId, "trc_BBBBBBBBBBBBBBBBBBBBBB");
  const subject = database.prepare(
    `INSERT INTO web_auth_session_subjects(
       org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
     ) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "GROUP", context.groupSubjectId);
  subject.run(context.orgId, context.applicationId, context.installationId, context.authSessionId, "ROLE", context.roleSubjectId);
  database.prepare(
    `INSERT INTO web_auth_sessions(
       org_id, application_id, installation_id, auth_session_id,
       token_digest, csrf_digest, actor_id, issuer,
       provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
       group_subject_count, role_subject_count, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) - 1000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 600000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 300000,
       1, 1, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.applicationId, context.installationId, context.authSessionId, new Uint8Array(32).fill(0x33), new Uint8Array(32).fill(0x44), context.actorId, context.issuer, context.servicePrincipalId, "trc_CCCCCCCCCCCCCCCCCCCCCC");
  const insertOrgGrant = database.prepare(
    `INSERT INTO platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id,
       current_revision
     ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
  );
  const insertOrgGrantRevision = database.prepare(
    `INSERT INTO platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id,
       changed_by_actor_id, changed_by_actor_assertion_id,
       changed_by_audit_event_id, seeded_by_service_principal_id,
       change_trace_id, changed_at_ms
     ) VALUES (
       ?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL,
       NULL, NULL, NULL, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER)
     )`,
  );
  for (const [action, traceId] of [
    ["AGENT_CREATE", "trc_EEEEEEEEEEEEEEEEEEEEEE"],
    ["AGENT_ADMIN_GRANT_MANAGE", "trc_FFFFFFFFFFFFFFFFFFFFFF"],
  ] as const) {
    insertOrgGrant.run(context.orgId, action, context.issuer, context.roleSubjectId);
    insertOrgGrantRevision.run(
      context.orgId,
      action,
      context.issuer,
      context.roleSubjectId,
      context.servicePrincipalId,
      traceId,
    );
  }
}

function createStage2Agent(database: DatabaseSync): string {
  const context = MAINLINE_CONTEXT;
  const agentId = "agt_BBBBBBBBBBBBBBBBBBBBBB";
  const operationId = "rwo_BBBBBBBBBBBBBBBBBBBBBB";
  const assertionId = "asn_BBBBBBBBBBBBBBBBBBBBBB";
  const auditEventId = "aud_BBBBBBBBBBBBBBBBBBBBBB";
  const traceId = "trc_DDDDDDDDDDDDDDDDDDDDDD";
  const requestBytes = utf8("stage2-agent-create-v1");
  const requestDigest = sha256(requestBytes);
  const nowRow = bigintStatement(database, "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms").get();
  assert.equal(typeof nowRow?.now_ms, "bigint");
  const issuedAtMs = nowRow!.now_ms as bigint;
  const expiresAtMs = issuedAtMs + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
         authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id, executor_service_principal_id,
         issued_at_ms, expires_at_ms, committed_at_ms, agent_id, agent_fact_assertion_id
       ) VALUES (?, ?, ?, ?, ?, ?, 'AGENT_CREATE', 'AGENT', ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?)`,
    ).run(operationId, context.orgId, context.applicationId, context.installationId, context.authSessionId, context.actorId, requestBytes, requestDigest, assertionId, auditEventId, traceId, context.servicePrincipalId, issuedAtMs, expiresAtMs, agentId, assertionId);
    const operationTime = bigintStatement(
      database,
      `SELECT committed_at_ms FROM main.web_registry_write_operations
       WHERE operation_id COLLATE BINARY = ? COLLATE BINARY`,
    ).get(operationId);
    assert.equal(typeof operationTime?.committed_at_ms, "bigint");
    const committedAtMs = operationTime!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action, agent_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision, trace_id, expires_at_ms, created_at_ms
       ) VALUES (?, ?, ?, ?, ?, 'AGENT_CREATE', 'ORG_ADMIN', 'AGENT_CREATE', ?, 'ROLE', ?, ?, 1, ?, ?, ?)`,
    ).run(assertionId, context.orgId, context.authSessionId, context.actorId, operationId, agentId, context.issuer, context.roleSubjectId, traceId, expiresAtMs, committedAtMs);
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id, audit_action,
         org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms, agent_id
       ) VALUES (?, ?, ?, 'AGENT_CREATED', ?, ?, ?, ?, ?, ?)`,
    ).run(auditEventId, assertionId, operationId, context.orgId, context.actorId, context.servicePrincipalId, traceId, committedAtMs, agentId);
    database.prepare(
      `INSERT INTO main.platform_agents(
         org_id, agent_id, display_name, status, current_config_version,
         next_config_version, row_version, created_by_actor_id,
         created_by_actor_assertion_id, created_by_write_operation_id,
         created_trace_id, created_at_ms, updated_at_ms
       ) VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, ?, ?, ?)`,
    ).run(context.orgId, agentId, "Asset Operations Mainline Agent", context.actorId, assertionId, operationId, traceId, committedAtMs, committedAtMs);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw cause;
  }
  return agentId;
}

function createStage2MainlineDatabase(databasePath: string): RegistryAdminPolicyV12MainlineTestDatabase {
  const database = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; PRAGMA trusted_schema = OFF; PRAGMA journal_mode = WAL;");
  database.exec("BEGIN IMMEDIATE");
  try {
    installRegistryAdminPolicyV12PublicationContribution(createStage2SqlFacade(database));
    seedStage2MainlineContext(database);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
    throw cause;
  }
  return Object.freeze({ database, databasePath, context: MAINLINE_CONTEXT });
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = Object.create(null) as Result;
  for (const [key, entryValue] of entries) {
    Object.defineProperty(value, key, {
      value: entryValue,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(value);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function totalChanges(database: DatabaseSync): bigint {
  const statement = bigintStatement(database, "SELECT total_changes() AS value");
  const row = statement.get();
  assert.equal(typeof row?.value, "bigint");
  return row!.value as bigint;
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  return Buffer.from(left).equals(Buffer.from(right));
}

function sha256(value: Uint8Array): Uint8Array {
  return new Uint8Array(createHash("sha256").update(value).digest());
}

function openFreshReadConnection(databasePath: string): DatabaseSync {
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

function openFreshBetterReadConnection(
  databasePath: string,
): BetterSqlite3.Database {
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

function createContexts(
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
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
      if (value !== request) throw new TypeError("request provenance rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedServiceContextV12 {
      if (value !== service) throw new TypeError("service provenance rejected");
      return service;
    }],
  ]);
  return Object.freeze({ request, service, requestAcceptor, serviceAcceptor });
}

function seedAssetPublishGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
): void {
  const operationId = "rwo_ZZZZZZZZZZZZZZZZZZZZZZ";
  const assertionId = "asn_ZZZZZZZZZZZZZZZZZZZZZZ";
  const auditEventId = "aud_ZZZZZZZZZZZZZZZZZZZZZZ";
  const traceId = "trc_ZZZZZZZZZZZZZZZZZZZZZZ";
  const requestBytes = utf8("asset-test-seeded-agent-grant-v1");
  const requestDigest = sha256(requestBytes);
  const time = bigintStatement(
    database,
    `SELECT
       CAST(unixepoch('subsec') * 1000 AS INTEGER) AS issued_at_ms,
       expires_at_ms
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
  assert.equal(typeof time?.issued_at_ms, "bigint");
  assert.equal(typeof time?.expires_at_ms, "bigint");
  const issuedAtMs = time!.issued_at_ms as bigint;
  const expiresAtMs = time!.expires_at_ms as bigint;

  database.exec("BEGIN IMMEDIATE");
  try {
    const operation = bigintStatement(
      database,
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, authorizing_action, fact_kind,
         canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id,
         executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
         agent_id, target_admin_action,
         subject_kind, subject_issuer, subject_id, desired_status,
         expected_revision, resulting_revision, agent_grant_fact_operation_id
       ) VALUES (
         ?, ?, ?, ?, ?, ?, 'AGENT_ADMIN_GRANT_MANAGE', 'AGENT_GRANT_REVISION',
         ?, ?, ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?, 'ASSET_PUBLISH', 'ACTOR', '', ?, 'ACTIVE', NULL, 1, ?
       ) RETURNING committed_at_ms`,
    ).get(
      operationId,
      context.orgId,
      context.applicationId,
      context.installationId,
      context.authSessionId,
      context.actorId,
      requestBytes,
      requestDigest,
      assertionId,
      auditEventId,
      traceId,
      context.servicePrincipalId,
      issuedAtMs,
      expiresAtMs,
      agentId,
      context.actorId,
      operationId,
    );
    assert.equal(typeof operation?.committed_at_ms, "bigint");
    const committedAtMs = operation!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action,
         agent_id, session_id, conversation_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision,
         conversation_revision, conversation_agent_revision, interaction_grant_revision,
         expected_target_revision, expected_agent_row_version,
         trace_id, expires_at_ms, created_at_ms
       ) VALUES (
         ?, ?, NULL, NULL, ?, ?, ?,
         'AGENT_ADMIN_GRANT_MANAGE', 'ORG_ADMIN', 'AGENT_ADMIN_GRANT_MANAGE',
         ?, NULL, NULL, 'ROLE', ?, ?, 1,
         NULL, NULL, NULL, NULL, NULL, ?, ?, ?
       )`,
    ).run(
      assertionId,
      context.orgId,
      context.authSessionId,
      context.actorId,
      operationId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      traceId,
      expiresAtMs,
      committedAtMs,
    );
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id,
         audit_action, org_id, actor_id, executor_service_principal_id,
         trace_id, created_at_ms, fact_revision,
         application_id, installation_id, conversation_id, agent_id, session_id,
         config_version, configuration_digest, resolved_bundle_digest,
         asset_version_id, asset_kind, asset_digest,
         policy_action, subject_kind, subject_issuer, subject_id, resulting_status
       ) VALUES (
         ?, ?, ?, 'AGENT_ADMIN_GRANT_CHANGED', ?, ?, ?, ?, ?, 1,
         NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL, NULL, NULL, NULL,
         'ASSET_PUBLISH', 'ACTOR', '', ?, 'ACTIVE'
       )`,
    ).run(
      auditEventId,
      assertionId,
      operationId,
      context.orgId,
      context.actorId,
      context.servicePrincipalId,
      traceId,
      committedAtMs,
      agentId,
      context.actorId,
    );
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grants(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision
       ) VALUES (?, ?, 'ASSET_PUBLISH', 'ACTOR', '', ?, 1)`,
    ).run(context.orgId, agentId, context.actorId);
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grant_revisions(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id,
         changed_by_actor_id, changed_by_actor_assertion_id,
         changed_by_audit_event_id, change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, 'ASSET_PUBLISH', 'ACTOR', '', ?,
         1, 'ACTIVE', ?, ?, ?, ?, ?, ?
       )`,
    ).run(
      context.orgId,
      agentId,
      context.actorId,
      operationId,
      context.actorId,
      assertionId,
      auditEventId,
      traceId,
      committedAtMs,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

interface FakeAuthority {
  readonly publishToolManifestIssuer: RegistryWriteHandleIssuerV12;
  readonly publishSkillVersionIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrityPort: RegistryActorFactIntegrityPortV12;
  readonly issueRequests: RegistryWriteHandleIssueRequestV12[];
  readonly toolIssueCount: () => number;
  readonly skillIssueCount: () => number;
}

function copyComparison(
  input: RegistryWriteHandleIssueRequestV12,
): RegistryVerifiedWriteHandleComparisonV12 {
  return exactRecord<RegistryVerifiedWriteHandleComparisonV12>([
    ["action", input.action],
    ["operationId", input.operationId],
    ["assertionId", input.assertionId],
    ["auditEventId", input.auditEventId],
    ["factKind", input.factKind],
    ["orgId", input.orgId],
    ["actorId", input.actorId],
    ["authSessionId", input.authSessionId],
    ["applicationId", input.applicationId],
    ["installationId", input.installationId],
    ["conversationId", input.conversationId],
    ["agentId", input.agentId],
    ["sessionId", input.sessionId],
    ["factIdentityCanonicalBytes", new Uint8Array(input.factIdentityCanonicalBytes)],
    ["requestCanonicalBytes", new Uint8Array(input.requestCanonicalBytes)],
    ["requestDigest", new Uint8Array(input.requestDigest)],
    ["traceId", input.traceId],
    ["issuedAtMs", input.issuedAtMs],
    ["expiresAtMs", input.expiresAtMs],
  ]);
}

function createFakeAuthority(): FakeAuthority {
  const comparisons = new Map<string, RegistryVerifiedWriteHandleComparisonV12>();
  const minted = new Set<RegistryVerifiedWriteHandleComparisonV12>();
  const issueRequests: RegistryWriteHandleIssueRequestV12[] = [];
  let next = 0;
  let toolCount = 0;
  let skillCount = 0;
  const issuer = (kind: "tool" | "skill"): RegistryWriteHandleIssuerV12 =>
    exactRecord<RegistryWriteHandleIssuerV12>([
      ["issue", function issue(input: RegistryWriteHandleIssueRequestV12): RegistryPreparedWriteResultV12 {
        const issueKeys = [
          "action", "operationId", "assertionId", "auditEventId", "factKind",
          "orgId", "actorId", "authSessionId", "applicationId", "installationId",
          "conversationId", "agentId", "sessionId", "factIdentityCanonicalBytes",
          "requestCanonicalBytes", "requestDigest", "traceId", "issuedAtMs", "expiresAtMs",
        ];
        assert.deepEqual(Reflect.ownKeys(input), issueKeys);
        for (const key of issueKeys) {
          const descriptor = Object.getOwnPropertyDescriptor(input, key);
          assert.notEqual(descriptor, undefined);
          assert.equal("value" in descriptor!, true);
          assert.equal(descriptor!.enumerable, true);
          assert.equal(descriptor!.configurable, false);
          assert.equal(descriptor!.writable, false);
        }
        const expectedDomain = kind === "tool"
          ? "agent-platform/registry-request/publish-tool-manifest/v2\0"
          : "agent-platform/registry-request/publish-skill-version/v2\0";
        assert.equal(
          Buffer.from(input.requestCanonicalBytes.subarray(0, utf8(expectedDomain).byteLength))
            .toString("utf8"),
          expectedDomain,
        );
        assert.equal(Object.getPrototypeOf(input), null);
        assert.equal(Object.isFrozen(input), true);
        assert.deepEqual(input.requestDigest, sha256(input.requestCanonicalBytes));
        const handle = `strict-${kind}-handle-${next}`;
        next += 1;
        const comparison = copyComparison(input);
        comparisons.set(handle, comparison);
        minted.add(comparison);
        issueRequests.push(input);
        if (kind === "tool") toolCount += 1;
        else skillCount += 1;
        return exactRecord<RegistryPreparedWriteResultV12>([
          ["operationHandle", handle],
          ["expiresAtMs", input.expiresAtMs.toString(10)],
        ]);
      }],
    ]);
  const writeHandleAcceptor = exactRecord<RegistryVerifiedWriteHandleAcceptorV12>([
    ["accept", function accept(
      value: unknown,
      requestCanonicalBytes: Uint8Array,
    ): RegistryVerifiedWriteHandleComparisonV12 {
      if (typeof value !== "string") throw new TypeError("handle is not text");
      const comparison = comparisons.get(value);
      if (
        comparison === undefined ||
        !equalBytes(comparison.requestCanonicalBytes, requestCanonicalBytes)
      ) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "fake handle request mismatch");
      }
      return comparison;
    }],
  ]);
  const actorFactIntegrityPort = exactRecord<RegistryActorFactIntegrityPortV12>([
    ["assertExactActorFact", function assertExactActorFact(
      comparison: RegistryVerifiedWriteHandleComparisonV12,
    ): void {
      if (!minted.has(comparison)) throw new TypeError("comparison provenance rejected");
    }],
  ]);
  return Object.freeze({
    publishToolManifestIssuer: issuer("tool"),
    publishSkillVersionIssuer: issuer("skill"),
    writeHandleAcceptor,
    actorFactIntegrityPort,
    issueRequests,
    toolIssueCount: () => toolCount,
    skillIssueCount: () => skillCount,
  });
}

interface Harness {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly agentId: string;
  readonly operations: RegistryAgentAssetOperationsV12;
  readonly authority: FakeAuthority;
  readonly storedFacts: RegistryStoredAssetPublicationFactV12[];
  readonly failClassifierOpenWith: (error: unknown | null) => void;
  readonly configuredWriterOpenCount: () => number;
  readonly reopenOpenCount: () => number;
  readonly createDormantOperations: () => Readonly<{
    readonly operations: RegistryAgentAssetOperationsV12;
    readonly configuredWriterOpenCount: () => number;
  }>;
}

function createHarness(
  t: TestContext,
  options: Readonly<{
    readonly activate?: boolean;
    readonly configuredWriterOpenFailure?: unknown;
  }> = Object.freeze({}),
): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-agent-assets-operations-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createStage2MainlineDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const contexts = createContexts(fixture.database, fixture.context);
  const agentId = createStage2Agent(fixture.database);
  seedAssetPublishGrant(fixture.database, fixture.context, agentId);

  const authority = createFakeAuthority();
  const storedFacts: RegistryStoredAssetPublicationFactV12[] = [];
  let classifierOpenError: unknown | null = null;
  let configuredWriterOpenCount = 0;
  let reopenOpenCount = 0;
  const storedActorFactIntegrityPort = exactRecord<RegistryStoredActorFactIntegrityPortV12>([
    ["assertStoredAssetPublication", function assertStoredAssetPublication(
      fact: RegistryStoredAssetPublicationFactV12,
    ): void {
      assert.equal(fact.orgId, fixture.context.orgId);
      assert.equal(fact.agentId, agentId);
      const verifier = openFreshBetterReadConnection(databasePath);
      try {
        verifier.exec("BEGIN");
        const row = verifier.prepare(
          `SELECT operation_id
             FROM main.web_registry_write_operations
            WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY
              AND authorizing_action COLLATE BINARY = 'ASSET_PUBLISH' COLLATE BINARY`,
        ).get(fact.createdByActorAssertionId);
        assert.notEqual(row, undefined);
      } finally {
        if (verifier.inTransaction) verifier.exec("ROLLBACK");
        verifier.close();
      }
      storedFacts.push(fact);
    }],
    ["assertStoredConfigurationPublication", function assertStoredConfigurationPublication(): void {
      throw new Error("configuration stored-fact port must not be called by asset operations");
    }],
  ]);
  const factoryInput = exactRecord<RegistryAgentAssetOperationsFactoryInputV12>([
    ["openConfiguredWriterConnection", () => {
      configuredWriterOpenCount += 1;
      if ("configuredWriterOpenFailure" in options) {
        throw options.configuredWriterOpenFailure;
      }
      return fixture.database;
    }],
    ["openFreshClassifierConnection", () => {
      if (classifierOpenError !== null) throw classifierOpenError;
      return openFreshReadConnection(databasePath);
    }],
    ["openFreshReopenConnection", () => {
      reopenOpenCount += 1;
      return openFreshBetterReadConnection(databasePath);
    }],
    ["requestContextAcceptor", contexts.requestAcceptor],
    ["serviceContextAcceptor", contexts.serviceAcceptor],
    ["publishToolManifestIssuer", authority.publishToolManifestIssuer],
    ["publishSkillVersionIssuer", authority.publishSkillVersionIssuer],
    ["writeHandleAcceptor", authority.writeHandleAcceptor],
    ["actorFactIntegrityPort", authority.actorFactIntegrityPort],
    ["storedActorFactIntegrityPort", storedActorFactIntegrityPort],
  ]);
  const operations = createRegistryAgentAssetOperationsV12(factoryInput);
  assert.equal(configuredWriterOpenCount, 0);
  assert.equal(reopenOpenCount, 0);
  if (options.activate !== false) operations.lifetime.activateConfiguredWriter();
  const createDormantOperations = (): Readonly<{
    readonly operations: RegistryAgentAssetOperationsV12;
    readonly configuredWriterOpenCount: () => number;
  }> => {
    let dormantConfiguredWriterOpenCount = 0;
    const dormantAuthority = createFakeAuthority();
    const dormantOperations = createRegistryAgentAssetOperationsV12(
      exactRecord<RegistryAgentAssetOperationsFactoryInputV12>([
        ["openConfiguredWriterConnection", () => {
          dormantConfiguredWriterOpenCount += 1;
          return fixture.database;
        }],
        ["openFreshClassifierConnection", () => openFreshReadConnection(databasePath)],
        ["openFreshReopenConnection", () => openFreshBetterReadConnection(databasePath)],
        ["requestContextAcceptor", contexts.requestAcceptor],
        ["serviceContextAcceptor", contexts.serviceAcceptor],
        ["publishToolManifestIssuer", dormantAuthority.publishToolManifestIssuer],
        ["publishSkillVersionIssuer", dormantAuthority.publishSkillVersionIssuer],
        ["writeHandleAcceptor", dormantAuthority.writeHandleAcceptor],
        ["actorFactIntegrityPort", dormantAuthority.actorFactIntegrityPort],
        ["storedActorFactIntegrityPort", storedActorFactIntegrityPort],
      ]),
    );
    return Object.freeze({
      operations: dormantOperations,
      configuredWriterOpenCount: () => dormantConfiguredWriterOpenCount,
    });
  };
  return Object.freeze({
    database: fixture.database,
    databasePath,
    context: fixture.context,
    request: contexts.request,
    service: contexts.service,
    agentId,
    operations,
    authority,
    storedFacts,
    failClassifierOpenWith: (error: unknown | null) => {
      classifierOpenError = error;
    },
    configuredWriterOpenCount: () => configuredWriterOpenCount,
    reopenOpenCount: () => reopenOpenCount,
    createDormantOperations,
  });
}

const TOOL_MANIFEST: RegistryToolManifestV2 = Object.freeze({
  name: "readme",
  label: "Read me",
  description: "Read a file",
  parameters: Object.freeze({ type: "object", properties: Object.freeze({}) }),
  run: Object.freeze({ read: Object.freeze({ path: "README.md" }) }),
});

function toolInput(agentId: string): RegistryPublishToolManifestInputV12 {
  return exactRecord<RegistryPublishToolManifestInputV12>([
    ["agentId", agentId],
    ["toolManifest", TOOL_MANIFEST],
  ]);
}

function skillInput(agentId: string): RegistryPublishSkillVersionInputV12 {
  const files: readonly RegistrySkillFileV2Input[] = Object.freeze([Object.freeze({
    path: "SKILL.md",
    mode: 292 as const,
    content: utf8("---\nname: mainline-skill\ndescription: Mainline skill\n---\nUse carefully.\n"),
  })]);
  return exactRecord<RegistryPublishSkillVersionInputV12>([
    ["agentId", agentId],
    ["files", files],
  ]);
}

function assetCounts(database: DatabaseSync): Readonly<Record<string, bigint>> {
  const row = bigintStatement(
    database,
    `SELECT
       (SELECT count(*) FROM main.web_registry_write_operations
         WHERE fact_kind COLLATE BINARY = 'ASSET' COLLATE BINARY) AS operations,
       (SELECT count(*) FROM main.platform_actor_assertions
         WHERE action COLLATE BINARY = 'ASSET_PUBLISH' COLLATE BINARY) AS assertions,
       (SELECT count(*) FROM main.platform_actor_audit_events
         WHERE audit_action COLLATE BINARY = 'ASSET_PUBLISHED' COLLATE BINARY) AS audits,
       (SELECT count(*) FROM main.platform_agent_asset_versions) AS parents,
       (SELECT count(*) FROM main.platform_tool_manifest_version_content) AS tools,
       (SELECT count(*) FROM main.platform_skill_version_files) AS skill_files`,
  ).get();
  return Object.freeze({ ...row }) as Readonly<Record<string, bigint>>;
}

function withDurableCommitReturnFailure<Result>(
  database: DatabaseSync,
  callback: () => Result,
): Result {
  const descriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "exec");
  assert.notEqual(descriptor, undefined);
  assert.equal(typeof descriptor!.value, "function");
  const originalExec = DatabaseSync.prototype.exec;
  Object.defineProperty(DatabaseSync.prototype, "exec", {
    ...descriptor,
    value: function exec(this: DatabaseSync, sql: string): void {
      Reflect.apply(originalExec, this, [sql]);
      if (this === database && sql === "COMMIT") {
        throw new Error("injected lost COMMIT acknowledgement");
      }
    },
  });
  try {
    return callback();
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "exec", descriptor!);
  }
}

test("asset owner is dormant until one activation and closes terminally", (t) => {
  const harness = createHarness(t, { activate: false });
  const beforeDormant = totalChanges(harness.database);
  assert.equal(harness.configuredWriterOpenCount(), 0);
  assert.equal(harness.reopenOpenCount(), 0);

  assert.throws(
    () => harness.operations.writer.preparePublishToolManifestV2(
      harness.request,
      harness.service,
      toolInput(harness.agentId),
    ),
    (error: unknown) =>
      error instanceof RegistryWriterErrorV12 && error.code === "UNAVAILABLE",
  );
  assert.throws(
    () => harness.operations.resolver.resolveToolManifestReference(
      harness.context.orgId,
      harness.agentId,
      "tmv_AAAAAAAAAAAAAAAAAAAAAA",
    ),
    (error: unknown) =>
      error instanceof RegistryWriterErrorV12 && error.code === "NOT_FOUND",
  );
  assert.equal(harness.configuredWriterOpenCount(), 0);
  assert.equal(harness.reopenOpenCount(), 1);

  harness.operations.reopen.assertAllAssetPublicationsExact();
  assert.equal(harness.reopenOpenCount(), 2);
  assert.equal(harness.configuredWriterOpenCount(), 0);
  assert.equal(totalChanges(harness.database), beforeDormant);

  const detachedActivate = harness.operations.lifetime.activateConfiguredWriter;
  assert.throws(() => detachedActivate(), TypeError);
  assert.throws(
    () => Reflect.apply(
      harness.operations.lifetime.activateConfiguredWriter,
      Object.create(harness.operations.lifetime),
      [],
    ),
    TypeError,
  );
  assert.equal(harness.configuredWriterOpenCount(), 0);

  harness.operations.lifetime.activateConfiguredWriter();
  assert.equal(harness.configuredWriterOpenCount(), 1);
  assert.throws(
    () => harness.operations.lifetime.activateConfiguredWriter(),
    TypeError,
  );
  assert.equal(harness.configuredWriterOpenCount(), 1);

  harness.operations.lifetime.close();
  assert.equal(harness.database.isOpen, false);
  harness.operations.lifetime.close();
  assert.throws(
    () => harness.operations.reopen.assertAllAssetPublicationsExact(),
    (error: unknown) =>
      error instanceof RegistryWriterErrorV12 && error.code === "UNAVAILABLE",
  );
  assert.equal(harness.reopenOpenCount(), 2);
});

test("asset owner consumes a failing activation once and caches close failure identity", (t) => {
  const activationFailure = new Error("injected configured writer open failure");
  const failedActivation = createHarness(t, {
    activate: false,
    configuredWriterOpenFailure: activationFailure,
  });
  assert.throws(
    () => failedActivation.operations.lifetime.activateConfiguredWriter(),
    (error: unknown) => error === activationFailure,
  );
  assert.equal(failedActivation.configuredWriterOpenCount(), 1);
  assert.throws(
    () => failedActivation.operations.lifetime.activateConfiguredWriter(),
    TypeError,
  );
  assert.equal(failedActivation.configuredWriterOpenCount(), 1);
  failedActivation.operations.lifetime.close();
  failedActivation.operations.lifetime.close();

  const closeFailureHarness = createHarness(t);
  const closeFailure = new Error("injected configured writer close failure");
  const descriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "close");
  assert.notEqual(descriptor, undefined);
  const originalClose = DatabaseSync.prototype.close;
  let closeAttempts = 0;
  Object.defineProperty(DatabaseSync.prototype, "close", {
    ...descriptor,
    value: function close(this: DatabaseSync): void {
      if (this === closeFailureHarness.database) {
        closeAttempts += 1;
        throw closeFailure;
      }
      Reflect.apply(originalClose, this, []);
    },
  });
  try {
    assert.throws(
      () => closeFailureHarness.operations.lifetime.close(),
      (error: unknown) => error === closeFailure,
    );
    assert.throws(
      () => closeFailureHarness.operations.lifetime.close(),
      (error: unknown) => error === closeFailure,
    );
    assert.equal(closeAttempts, 1);
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "close", descriptor!);
  }
});

test("asset operations mainline publishes Tool/Skill, replays, converges, resolves, and reopens", (t) => {
  const harness = createHarness(t);
  assert.equal(Object.getPrototypeOf(harness.operations), null);
  assert.equal(Object.getPrototypeOf(harness.operations.writer), null);
  assert.equal(Object.getPrototypeOf(harness.operations.resolver), null);
  assert.equal(Object.getPrototypeOf(harness.operations.reopen), null);
  assert.equal(Object.getPrototypeOf(harness.operations.lifetime), null);
  assert.equal(Object.isFrozen(harness.operations.writer), true);
  assert.equal(Object.isFrozen(harness.operations.lifetime), true);
  assert.deepEqual(Reflect.ownKeys(harness.operations), [
    "writer",
    "resolver",
    "reopen",
    "lifetime",
  ]);
  assert.deepEqual(Reflect.ownKeys(harness.operations.lifetime), [
    "activateConfiguredWriter",
    "close",
  ]);
  assert.equal(harness.configuredWriterOpenCount(), 1);

  const beforePrepare = totalChanges(harness.database);
  const preparedTool = harness.operations.writer.preparePublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
  );
  assert.equal(totalChanges(harness.database), beforePrepare);
  assert.equal(harness.authority.toolIssueCount(), 1);
  assert.equal(harness.authority.skillIssueCount(), 0);
  const publishedTool = harness.operations.writer.commitPublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
    preparedTool.operationHandle,
  );
  assert.equal(publishedTool.kind, "PUBLISHED");
  assert.equal(publishedTool.causal, true);
  assert.equal(publishedTool.assetKind, "TOOL_MANIFEST");
  assert.deepEqual(assetCounts(harness.database), {
    operations: 1n,
    assertions: 1n,
    audits: 1n,
    parents: 1n,
    tools: 1n,
    skill_files: 0n,
  });

  const beforeReplay = totalChanges(harness.database);
  const replayedTool = harness.operations.writer.commitPublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
    preparedTool.operationHandle,
  );
  assert.equal(replayedTool.kind, "REPLAYED");
  assert.equal(replayedTool.assetVersionId, publishedTool.assetVersionId);
  assert.equal(totalChanges(harness.database), beforeReplay);

  const preparedConvergence = harness.operations.writer.preparePublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
  );
  const converged = harness.operations.writer.commitPublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
    preparedConvergence.operationHandle,
  );
  assert.equal(converged.kind, "CONTENT_EXISTS");
  assert.equal(converged.causal, false);
  assert.equal(converged.assetVersionId, publishedTool.assetVersionId);
  assert.deepEqual(assetCounts(harness.database), {
    operations: 1n,
    assertions: 1n,
    audits: 1n,
    parents: 1n,
    tools: 1n,
    skill_files: 0n,
  });

  const resolvedTool = harness.operations.resolver.resolveToolManifestReference(
    harness.context.orgId,
    harness.agentId,
    publishedTool.assetVersionId,
  );
  assert.equal(resolvedTool.assetDigest, publishedTool.assetDigest);
  assert.equal(resolvedTool.manifest.name, "readme");

  const beforeSkillPrepare = totalChanges(harness.database);
  const preparedSkill = harness.operations.writer.preparePublishSkillVersionV2(
    harness.request,
    harness.service,
    skillInput(harness.agentId),
  );
  assert.equal(totalChanges(harness.database), beforeSkillPrepare);
  assert.equal(harness.authority.toolIssueCount(), 2);
  assert.equal(harness.authority.skillIssueCount(), 1);
  const publishedSkill = harness.operations.writer.commitPublishSkillVersionV2(
    harness.request,
    harness.service,
    skillInput(harness.agentId),
    preparedSkill.operationHandle,
  );
  assert.equal(publishedSkill.kind, "PUBLISHED");
  assert.equal(publishedSkill.assetKind, "SKILL");
  const resolvedSkill = harness.operations.resolver.resolveSkillVersionReference(
    harness.context.orgId,
    harness.agentId,
    publishedSkill.assetVersionId,
  );
  assert.equal(resolvedSkill.assetDigest, publishedSkill.assetDigest);
  assert.equal(resolvedSkill.name, "mainline-skill");
  const dormant = harness.createDormantOperations();
  assert.equal(dormant.configuredWriterOpenCount(), 0);
  const dormantTool = dormant.operations.resolver.resolveToolManifestReference(
    harness.context.orgId,
    harness.agentId,
    publishedTool.assetVersionId,
  );
  const dormantSkill = dormant.operations.resolver.resolveSkillVersionReference(
    harness.context.orgId,
    harness.agentId,
    publishedSkill.assetVersionId,
  );
  assert.equal(dormantTool.assetDigest, publishedTool.assetDigest);
  assert.equal(dormantSkill.assetDigest, publishedSkill.assetDigest);
  assert.equal(dormant.configuredWriterOpenCount(), 0);
  dormant.operations.lifetime.close();
  assert.deepEqual(assetCounts(harness.database), {
    operations: 2n,
    assertions: 2n,
    audits: 2n,
    parents: 2n,
    tools: 1n,
    skill_files: 1n,
  });

  const beforeReopen = totalChanges(harness.database);
  const beforeReopenOpens = harness.reopenOpenCount();
  const beforeReopenStoredFacts = harness.storedFacts.length;
  harness.operations.reopen.assertAllAssetPublicationsExact();
  assert.equal(totalChanges(harness.database), beforeReopen);
  assert.equal(harness.reopenOpenCount() - beforeReopenOpens, 1);
  assert.equal(harness.storedFacts.length - beforeReopenStoredFacts, 2);
  assert.deepEqual(
    harness.database.prepare("PRAGMA foreign_key_check").all().map((row) => ({ ...row })),
    [],
  );
});

test("asset operations reject wrong receivers, wrong request bytes, and non-exact PRAGMAs", (t) => {
  const harness = createHarness(t);
  let publicationGets = 0;
  const hostilePublication = Object.create(null) as RegistryPublishToolManifestInputV12;
  Object.defineProperty(hostilePublication, "agentId", {
    enumerable: true,
    get() {
      publicationGets += 1;
      return harness.agentId;
    },
  });
  Object.defineProperty(hostilePublication, "toolManifest", {
    enumerable: true,
    get() {
      publicationGets += 1;
      return TOOL_MANIFEST;
    },
  });
  const beforeRejectedProvenance = totalChanges(harness.database);
  assert.throws(
    () => harness.operations.writer.preparePublishToolManifestV2(
      { ...harness.request },
      harness.service,
      hostilePublication,
    ),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "UNAUTHENTICATED",
  );
  assert.equal(publicationGets, 0);
  assert.equal(totalChanges(harness.database), beforeRejectedProvenance);

  const prepared = harness.operations.writer.preparePublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
  );
  const detached = harness.operations.writer.commitPublishToolManifestV2;
  assert.throws(
    () => detached(
      harness.request,
      harness.service,
      toolInput(harness.agentId),
      prepared.operationHandle,
    ),
    TypeError,
  );
  const detachedResolver = harness.operations.resolver.resolveToolManifestReference;
  assert.throws(
    () => detachedResolver(harness.context.orgId, harness.agentId, "tmv_AAAAAAAAAAAAAAAAAAAAAA"),
    TypeError,
  );
  const detachedReopen = harness.operations.reopen.assertAllAssetPublicationsExact;
  assert.throws(() => detachedReopen(), TypeError);
  const detachedClose = harness.operations.lifetime.close;
  assert.throws(() => detachedClose(), TypeError);
  assert.throws(
    () => harness.operations.writer.commitPublishSkillVersionV2(
      harness.request,
      harness.service,
      skillInput(harness.agentId),
      prepared.operationHandle,
    ),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );

  const badDatabase = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  t.after(() => { if (badDatabase.isOpen) badDatabase.close(); });
  badDatabase.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = ON;
  `);
  const original = harness.authority;
  const badOperations = createRegistryAgentAssetOperationsV12(
    exactRecord<RegistryAgentAssetOperationsFactoryInputV12>([
      ["openConfiguredWriterConnection", () => badDatabase],
      ["openFreshClassifierConnection", () => badDatabase],
      ["openFreshReopenConnection", () => badDatabase],
      ["requestContextAcceptor", exactRecord([["accept", (value: unknown) => value]])],
      ["serviceContextAcceptor", exactRecord([["accept", (value: unknown) => value]])],
      ["publishToolManifestIssuer", original.publishToolManifestIssuer],
      ["publishSkillVersionIssuer", original.publishSkillVersionIssuer],
      ["writeHandleAcceptor", original.writeHandleAcceptor],
      ["actorFactIntegrityPort", original.actorFactIntegrityPort],
      ["storedActorFactIntegrityPort", exactRecord([
        ["assertStoredAssetPublication", () => undefined],
        ["assertStoredConfigurationPublication", () => undefined],
      ])],
    ]),
  );
  assert.throws(
    () => badOperations.lifetime.activateConfiguredWriter(),
    TypeError,
  );

  let factoryGetterCalls = 0;
  const accessorFactoryInput = Object.create(null) as RegistryAgentAssetOperationsFactoryInputV12;
  const factoryEntries: readonly (readonly [string, unknown])[] = [
    ["openConfiguredWriterConnection", () => harness.database],
    ["openFreshClassifierConnection", () => badDatabase],
    ["openFreshReopenConnection", () => badDatabase],
    ["requestContextAcceptor", exactRecord([["accept", (value: unknown) => value]])],
    ["serviceContextAcceptor", exactRecord([["accept", (value: unknown) => value]])],
    ["publishToolManifestIssuer", original.publishToolManifestIssuer],
    ["publishSkillVersionIssuer", original.publishSkillVersionIssuer],
    ["writeHandleAcceptor", original.writeHandleAcceptor],
    ["actorFactIntegrityPort", original.actorFactIntegrityPort],
    ["storedActorFactIntegrityPort", exactRecord([
      ["assertStoredAssetPublication", () => undefined],
      ["assertStoredConfigurationPublication", () => undefined],
    ])],
  ];
  for (const [key, value] of factoryEntries) {
    if (key === "publishToolManifestIssuer") {
      Object.defineProperty(accessorFactoryInput, key, {
        enumerable: true,
        get() {
          factoryGetterCalls += 1;
          return value;
        },
      });
    } else {
      Object.defineProperty(accessorFactoryInput, key, { enumerable: true, value });
    }
  }
  assert.throws(
    () => createRegistryAgentAssetOperationsV12(accessorFactoryInput),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "INVALID_INPUT",
  );
  assert.equal(factoryGetterCalls, 0);
});

test("asset operations recover a durable ambiguous COMMIT only as REPLAYED on fresh roles", (t) => {
  const harness = createHarness(t);
  const prepared = harness.operations.writer.preparePublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
  );
  const recovered = withDurableCommitReturnFailure(harness.database, () =>
    harness.operations.writer.commitPublishToolManifestV2(
      harness.request,
      harness.service,
      toolInput(harness.agentId),
      prepared.operationHandle,
    ));
  assert.equal(recovered.kind, "REPLAYED");
  assert.equal(recovered.causal, true);
  assert.equal(harness.database.isOpen, false);
  const verifier = openFreshReadConnection(harness.databasePath);
  try {
    assert.deepEqual(assetCounts(verifier), {
      operations: 1n,
      assertions: 1n,
      audits: 1n,
      parents: 1n,
      tools: 1n,
      skill_files: 0n,
    });
  } finally {
    verifier.close();
  }
  assert.throws(
    () => harness.operations.writer.preparePublishToolManifestV2(
      harness.request,
      harness.service,
      toolInput(harness.agentId),
    ),
    (error: unknown) => error instanceof RegistryWriterErrorV12 && error.code === "UNAVAILABLE",
  );
});

test("asset operations do not leak raw classifier failure after an ambiguous COMMIT", (t) => {
  const harness = createHarness(t);
  const prepared = harness.operations.writer.preparePublishToolManifestV2(
    harness.request,
    harness.service,
    toolInput(harness.agentId),
  );
  harness.failClassifierOpenWith(new Error("injected classifier outage"));
  assert.throws(
    () => withDurableCommitReturnFailure(harness.database, () =>
      harness.operations.writer.commitPublishToolManifestV2(
        harness.request,
        harness.service,
        toolInput(harness.agentId),
        prepared.operationHandle,
      )),
    (error: unknown) =>
      error instanceof RegistryWriterErrorV12 && error.code === "COMMIT_OUTCOME_UNKNOWN",
  );
  assert.equal(harness.database.isOpen, false);
  const verifier = openFreshReadConnection(harness.databasePath);
  try {
    assert.equal(assetCounts(verifier).parents, 1n);
  } finally {
    verifier.close();
  }
});

test("Stage-2 production owners cannot import or construct the test-only authority adapter", () => {
  const productionModules = [
    "./registry-agent-assets-v12-operations.ts",
    "./registry-agent-configuration-v12-operations.ts",
    "./registry-admin-policy-v12-aggregate-reopen.ts",
    "./registry-operations-cross-guards-v12-schema.ts",
  ] as const;
  const forbidden = [
    /registry-admin-policy-v12-agent-create-sqlite/,
    /registry-admin-policy-v12-mainline-test-support/,
    /createRegistryAgentCreateVerticalV12/,
    /createRegistryAgentCreateSqliteProviderV12/,
    /createRegistryAdminPolicyV12MainlineTestDatabase/,
    /createStage2(?:SqlFacade|Mainline(?:Database|TestDatabase|Context)?|Agent)/,
    /new\s+DatabaseSync\s*\(/,
    /new\s+BetterSqlite3\s*\(/,
  ] as const;
  for (const modulePath of productionModules) {
    const source = readFileSync(fileURLToPath(new URL(modulePath, import.meta.url)), "utf8");
    for (const pattern of forbidden) {
      assert.doesNotMatch(source, pattern, `${modulePath} crossed the Stage-2 production boundary: ${pattern}`);
    }
  }
});
