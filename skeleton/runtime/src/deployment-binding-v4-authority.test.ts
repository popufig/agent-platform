import { REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./platform/registry-admin-policy-v12-publication-contribution.ts";
import { createCanonicalFinalV12SandboxProfile, PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./platform/sandbox-profile-v1.ts";
import { loadCanonicalFinalV12ModelProfile, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./platform/canonical-final-v12-model-profile.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT, installALocalBindingV4Schema } from "./deployment-binding-authority-v4-schema.ts";
import { createALocalDatabasePublicationPort } from "./deployment-binding-v4-authority.ts";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest } from "./deployment-binding-v4.ts";

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import type { AgentConfigurationV1 } from "./platform/agent-config-v1.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryAgentConfigurationOperationsFactoryInputV12,
  type RegistryPublishAgentConfigurationInputV12,
} from "./platform/registry-agent-configuration-v12-operations.ts";
import type { RegistryAgentAssetResolverPortV12 } from "./platform/registry-agent-assets-v12-operations.ts";
import {
  installRegistryAdminPolicyV12PublicationContribution,
} from "./platform/registry-admin-policy-v12-publication-contribution.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
} from "./platform/control-plane-publication-kernel.ts";
import {
  RegistryWriterErrorV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredConfigurationPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
} from "./platform/registry-admin-policy-v12.ts";

// Test-only fixture adapted from the frozen Stage-2 configuration operations test:
// SHA-256 5117fdc5fd14e6dd442b30a1d2ef30f71c4a77ab7898c553687ddec78f3fd2a1.
// Its source pin is reverified by the complete correction packet's input verifier.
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
  orgId: "org-stage2-configuration",
  applicationId: "application-stage2-configuration",
  installationId: "ins_CCCCCCCCCCCCCCCCCCCCCC",
  actorId: "act_CCCCCCCCCCCCCCCCCCCCCC",
  authSessionId: "was_CCCCCCCCCCCCCCCCCCCCCC",
  issuer: "https://identity.stage2-configuration.test",
  servicePrincipalId: "registry-stage2-configuration-test",
  groupSubjectId: "group-stage2-configuration",
  roleSubjectId: "role-stage2-configuration",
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
      const name = `stage2_configuration_fixture_${savepointOrdinal++}`;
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
  ).run(context.orgId, context.applicationId, context.installationId, new Uint8Array(32).fill(0x11), context.servicePrincipalId, "trc_CCCCCCCCCCCCCCCCCCCCCC");
  database.prepare(
    `INSERT INTO platform_actor_identities(
       org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
  ).run(context.orgId, context.actorId, context.issuer, new Uint8Array(32).fill(0x22), context.servicePrincipalId, "trc_DDDDDDDDDDDDDDDDDDDDDD");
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
  ).run(context.orgId, context.applicationId, context.installationId, context.authSessionId, new Uint8Array(32).fill(0x33), new Uint8Array(32).fill(0x44), context.actorId, context.issuer, context.servicePrincipalId, "trc_EEEEEEEEEEEEEEEEEEEEEE");
  const insertGrant = database.prepare(
    `INSERT INTO platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id, current_revision
     ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
  );
  const insertRevision = database.prepare(
    `INSERT INTO platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id, changed_by_actor_id,
       changed_by_actor_assertion_id, changed_by_audit_event_id,
       seeded_by_service_principal_id, change_trace_id, changed_at_ms
     ) VALUES (?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL, NULL, NULL, NULL, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  );
  for (const [action, traceId] of [
    ["AGENT_CREATE", "trc_FFFFFFFFFFFFFFFFFFFFFF"],
    ["AGENT_ADMIN_GRANT_MANAGE", "trc_GGGGGGGGGGGGGGGGGGGGGG"],
  ] as const) {
    insertGrant.run(context.orgId, action, context.issuer, context.roleSubjectId);
    insertRevision.run(context.orgId, action, context.issuer, context.roleSubjectId, context.servicePrincipalId, traceId);
  }
}

function createStage2Agent(database: DatabaseSync): string {
  const context = MAINLINE_CONTEXT;
  const agentId = platformId("agt_", "D");
  const operationId = platformId("rwo_", "D");
  const assertionId = platformId("asn_", "D");
  const auditEventId = platformId("aud_", "D");
  const traceId = platformId("trc_", "H");
  const requestBytes = new TextEncoder().encode("stage2-configuration-agent-create-v1");
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(database, "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms").get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id, auth_session_id, actor_id,
         authorizing_action, fact_kind, canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id, executor_service_principal_id,
         issued_at_ms, expires_at_ms, committed_at_ms, agent_id, agent_fact_assertion_id
       ) VALUES (?, ?, ?, ?, ?, ?, 'AGENT_CREATE', 'AGENT', ?, ?, ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?)`,
    ).run(operationId, context.orgId, context.applicationId, context.installationId, context.authSessionId, context.actorId, requestBytes, requestDigest, assertionId, auditEventId, traceId, context.servicePrincipalId, now, expiresAt, agentId, assertionId);
    const committedAt = bigintStatement(database, "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?").get(operationId)!.committed_at_ms as bigint;
    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action, agent_id,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision, trace_id, expires_at_ms, created_at_ms
       ) VALUES (?, ?, ?, ?, ?, 'AGENT_CREATE', 'ORG_ADMIN', 'AGENT_CREATE', ?, 'ROLE', ?, ?, 1, ?, ?, ?)`,
    ).run(assertionId, context.orgId, context.authSessionId, context.actorId, operationId, agentId, context.issuer, context.roleSubjectId, traceId, expiresAt, committedAt);
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id, audit_action,
         org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms, agent_id
       ) VALUES (?, ?, ?, 'AGENT_CREATED', ?, ?, ?, ?, ?, ?)`,
    ).run(auditEventId, assertionId, operationId, context.orgId, context.actorId, context.servicePrincipalId, traceId, committedAt, agentId);
    database.prepare(
      `INSERT INTO main.platform_agents(
         org_id, agent_id, display_name, status, current_config_version, next_config_version,
         row_version, created_by_actor_id, created_by_actor_assertion_id,
         created_by_write_operation_id, created_trace_id, created_at_ms, updated_at_ms
       ) VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, ?, ?, ?)`,
    ).run(context.orgId, agentId, "Configuration Test Agent", context.actorId, assertionId, operationId, traceId, committedAt, committedAt);
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw cause;
  }
  return agentId;
}

function createStage2MainlineTestDatabase(databasePath: string): RegistryAdminPolicyV12MainlineTestDatabase {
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

function openFreshReopen(
  databasePath: string,
): BetterSqlite3.Database {
  const database = new BetterSqlite3(databasePath, {
    readonly: true,
    fileMustExist: true,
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

function requestFor(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedRequestContextV12 {
  const row = bigintStatement(
    database,
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(context.authSessionId);
  assert.equal(typeof row?.expires_at_ms, "bigint");
  return exactRecord<RegistryAuthenticatedRequestContextV12>([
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
  return exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", context.servicePrincipalId],
  ]);
}

function seedConfigurationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  agentId: string,
): void {
  const operationId = platformId("rwo_", "M");
  const assertionId = platformId("asn_", "N");
  const auditEventId = platformId("aud_", "O");
  const traceId = platformId("trc_", "P");
  const requestBytes = new Uint8Array([0x43, 0x46, 0x47]);
  const requestDigest = new Uint8Array(createHash("sha256").update(requestBytes).digest());
  const now = bigintStatement(
    database,
    "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms",
  ).get()!.now_ms as bigint;
  const expiresAt = now + 60_000n;
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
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
         ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE', NULL, 1, ?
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
      now - 1n,
      expiresAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
    ) as Readonly<{ readonly committed_at_ms: bigint }>;
    const committedAt = bigintStatement(
      database,
      "SELECT committed_at_ms FROM main.web_registry_write_operations WHERE operation_id = ?",
    ).get(operationId)!.committed_at_ms as bigint;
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
      expiresAt,
      committedAt,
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
         NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL,
         NULL, NULL, NULL, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 'ACTIVE'
       )`,
    ).run(
      auditEventId,
      assertionId,
      operationId,
      context.orgId,
      context.actorId,
      context.servicePrincipalId,
      traceId,
      committedAt,
      agentId,
      context.issuer,
      context.roleSubjectId,
    );
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grants(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         current_revision
       ) VALUES (?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?, 1)`,
    ).run(context.orgId, agentId, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_agent_admin_action_grant_revisions(
         org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id, changed_by_actor_id,
         changed_by_actor_assertion_id, changed_by_audit_event_id,
         change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, 'CONFIG_PUBLISH', 'ROLE', ?, ?,
         1, 'ACTIVE', ?, ?, ?, ?, ?, ?
       )`,
    ).run(
      context.orgId,
      agentId,
      context.issuer,
      context.roleSubjectId,
      operationId,
      context.actorId,
      assertionId,
      auditEventId,
      traceId,
      committedAt,
    );
    database.exec("COMMIT");
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw error;
  }
}

function emptyConfiguration(): AgentConfigurationV1 {
  return exactRecord<AgentConfigurationV1>([
    ["prompt", "You are exact."],
    ["tools", exactRecord([
      ["builtins", Object.freeze([])],
      ["manifests", Object.freeze([])],
    ])],
    ["skills", Object.freeze([])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"],
      ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"],
      ["agentInvocation", "none"],
    ])],
  ]);
}

type IdentifierOverrides = Readonly<Partial<Pick<
  RegistryWriteHandleIssueRequestV12,
  "operationId" | "assertionId" | "auditEventId" | "traceId"
>>>;

interface ConfigurationHandlePair {
  readonly issuer: RegistryWriteHandleIssuerV12;
  readonly acceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly recordFor: (operationHandle: string) => RegistryWriteHandleIssueRequestV12;
  readonly overrideIdentifiers: (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ) => void;
}

function createHandlePair(): Readonly<ConfigurationHandlePair> {
  const records = new Map<string, RegistryWriteHandleIssueRequestV12>();
  const identifierOverrides = new Map<string, IdentifierOverrides>();
  let ordinal = 0;
  const issuer = exactRecord<RegistryWriteHandleIssuerV12>([
    ["issue", function issue(value: RegistryWriteHandleIssueRequestV12) {
      ordinal += 1;
      const token = `configuration-handle-${ordinal}`;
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
      if (record === undefined || !Buffer.from(record.requestCanonicalBytes).equals(requestCanonicalBytes)) {
        throw new RegistryWriterErrorV12("INVALID_INPUT", "test handle mismatch");
      }
      const overrides = identifierOverrides.get(value as string);
      return exactRecord<RegistryVerifiedWriteHandleComparisonV12>([
        ["action", record.action],
        ["operationId", overrides?.operationId ?? record.operationId],
        ["assertionId", overrides?.assertionId ?? record.assertionId],
        ["auditEventId", overrides?.auditEventId ?? record.auditEventId],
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
        ["traceId", overrides?.traceId ?? record.traceId],
        ["issuedAtMs", record.issuedAtMs],
        ["expiresAtMs", record.expiresAtMs],
      ]);
    }],
  ]);
  const recordFor = (operationHandle: string): RegistryWriteHandleIssueRequestV12 => {
    const record = records.get(operationHandle);
    if (record === undefined) throw new Error("unknown configuration test handle");
    return record;
  };
  const overrideIdentifiers = (
    operationHandle: string,
    overrides: IdentifierOverrides,
  ): void => {
    recordFor(operationHandle);
    identifierOverrides.set(operationHandle, Object.freeze({ ...overrides }));
  };
  return Object.freeze({ issuer, acceptor, recordFor, overrideIdentifiers });
}

interface Harness {
  readonly database: DatabaseSync;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly agentId: string;
  readonly publication: RegistryPublishAgentConfigurationInputV12;
  readonly operations: ReturnType<typeof createRegistryAgentConfigurationOperationsV12>;
  readonly storedFacts: readonly RegistryStoredConfigurationPublicationFactV12[];
  readonly handlePair: ConfigurationHandlePair;
}

function createHarness(t: TestContext): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-configuration-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createStage2MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const request = requestFor(fixture.database, fixture.context);
  const service = serviceFor(fixture.context);
  const agentId = createStage2Agent(fixture.database);
  seedConfigurationGrant(fixture.database, fixture.context, agentId);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== request) throw new TypeError("request rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown) {
      if (value !== service) throw new TypeError("service rejected");
      return service;
    }],
  ]);
  const handlePair = createHandlePair();
  const actorFactIntegrityPort = exactRecord<RegistryActorFactIntegrityPortV12>([
    ["assertExactActorFact", function assertExactActorFact(value: RegistryVerifiedWriteHandleComparisonV12) {
      assert.equal(value.action, "CONFIG_PUBLISH");
      assert.equal(value.factKind, "CONFIGURATION");
    }],
  ]);
  const storedFacts: RegistryStoredConfigurationPublicationFactV12[] = [];
  const storedActorFactIntegrityPort = exactRecord<RegistryStoredActorFactIntegrityPortV12>([
    ["assertStoredAssetPublication", function assertStoredAssetPublication() {
      throw new Error("configuration test must not verify an asset fact");
    }],
    ["assertStoredConfigurationPublication", function assertStoredConfigurationPublication(
      fact: RegistryStoredConfigurationPublicationFactV12,
    ) {
      storedFacts.push(fact);
    }],
  ]);
  const assetResolverPort = exactRecord<RegistryAgentAssetResolverPortV12>([
      ["resolveToolManifestReference", function resolveToolManifestReference(): never {
        throw new Error("zero-reference configuration must not resolve a Tool");
      }],
      ["resolveSkillVersionReference", function resolveSkillVersionReference(): never {
        throw new Error("zero-reference configuration must not resolve a Skill");
      }],
    ]);
  const factoryInput: RegistryAgentConfigurationOperationsFactoryInputV12 = {
    openConfiguredWriterConnection: () => fixture.database,
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshReopenConnection: () => openFreshReopen(databasePath),
    requestContextAcceptor: requestAcceptor,
    serviceContextAcceptor: serviceAcceptor,
    publishAgentConfigurationIssuer: handlePair.issuer,
    writeHandleAcceptor: handlePair.acceptor,
    actorFactIntegrityPort,
    storedActorFactIntegrityPort,
    assetResolverPort,
  };
  const operations = createRegistryAgentConfigurationOperationsV12(factoryInput);
  operations.lifetime.activateConfiguredWriter();
  t.after(() => {
    try {
      operations.lifetime.close();
    } catch {
      // Individual lifecycle tests assert any expected retained close failure.
    }
  });
  const publication = exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", emptyConfiguration()],
  ]);
  return Object.freeze({
    database: fixture.database,
    context: fixture.context,
    request,
    service,
    agentId,
    publication,
    operations,
    storedFacts,
    handlePair,
  });
}


type Value = string | number | bigint | Uint8Array | null;
type Row = Record<string, Value>;
const id = (prefix: string, character: string) => prefix + character.repeat(22);
const EMPTY = { bindingId: null, bindingDigest: null, publicationEpoch: null } as const;
const IMAGE = `registry.example/agent-runtime@sha256:${"a".repeat(64)}`;
const SAFE = "PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; PRAGMA query_only=OFF";

// Private structural restore tests exercise SQL only, not a restore workflow or a public port.
type RetentionDatabase = ReturnType<typeof setup>["db"];
const RESTORE_IDS = ["01234567-89ab-cdef-0123-456789abcdef", "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
  "cccccccc-cccc-cccc-cccc-cccccccccccc", "dddddddd-dddd-dddd-dddd-dddddddddddd"] as const;
function restoreRow(service: string, operationId: string, expected: number): Row {
  return { restore_operation_id: operationId, service_principal_id: service, trace_id: "restore-test",
    reason: "retention-test", canonical_backup_root: "/backup", canonical_target_root: "/target",
    canonical_fleet_spec_path: "/target/fleet.json", limits_digest: "sha256:" + "a".repeat(64),
    immutable_input_digest: "sha256:" + "b".repeat(64), expected_deployment_epoch: expected,
    claimed_deployment_epoch: expected + 1, created_at_ms: 123 };
}
function rawInsert(db: RetentionDatabase, table: string, row: Row, verb = "INSERT", suffix = ""): void {
  const keys = Object.keys(row);
  db.prepare(`${verb} INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")}) ${suffix}`)
    .run(...Object.values(row));
}
function retainedSnapshot(db: RetentionDatabase) {
  return ["platform_authority_state", "local_workspace_restore_operations", "fleet_deployment_bindings",
    "fleet_deployment_binding_members"].map(table => db.prepare(`SELECT ${table === "fleet_deployment_binding_members" ? "*" : "rowid AS __physical_rowid,*"} FROM ${table} ORDER BY 1,2`).all()
      .map(row => ({ ...row })));
}
function unchangedRejection(db: RetentionDatabase, action: () => void, message: RegExp): void {
  const before = retainedSnapshot(db);
  assert.throws(action, message);
  assert.deepEqual(retainedSnapshot(db), before);
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`retention correction: singleton birth is epoch one: ${driver}`, t => {
    assert.throws(() => setup(t, driver, 9), /must begin at epoch one/);
  });
  test(`retention correction: writer transports a signed-64-bit deployment epoch losslessly: ${driver}`, t => {
    const { db, binding, attribution } = setup(t, driver);
    let observedEpoch = "0";
    // Fault-injected row boundary, not a claim of reaching this epoch through billions of real restores.
    const boundary = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const statement = db.prepare(sql);
      if (!sql.includes("AS deploymentEpoch FROM platform_authority_state")) return statement;
      return { ...statement, get: (...values) => ({ ...statement.get(...values), deploymentEpoch: observedEpoch }) };
    } });
    for (const invalid of ["0", "-1", "9223372036854775808", "not-an-integer"]) {
      observedEpoch = invalid;
      unchangedRejection(db, () => boundary.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /invalid deployment epoch|failed closed/);
    }
    observedEpoch = "9223372036854775806";
    assert.equal(boundary.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
    assert.equal(db.prepare("SELECT CAST(created_deployment_epoch AS TEXT) AS epoch FROM fleet_deployment_bindings").get()!.epoch, observedEpoch);
    // This explicitly proves the codec boundary, not schema-level creator/current-epoch equality.
    assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 1);
  });
  for (const recursion of [0, 1]) {
    test(`retention correction: physical allocation cannot retain nonpositive rowids: ${driver}/${recursion}`, t => {
      const { db, attribution, binding, port } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      for (const alias of ["rowid", "oid", "_rowid_"]) for (const physical of [-2, -1, 0]) {
        unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...first, [alias]: physical }), /storage rowid must be positive/);
        const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
          if (!sql.startsWith("INSERT INTO fleet_deployment_bindings ")) return db.prepare(sql);
          const statement = db.prepare(sql.replace("(binding_id,", `(${alias},binding_id,`).replace("VALUES (", "VALUES (?,"));
          return { ...statement, run: (...values) => statement.run(physical, ...values) };
        } });
        const before = retainedSnapshot(db);
        assert.throws(() => faulty.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), error => {
          assert.ok(error instanceof Error && error.cause instanceof Error);
          assert.match(error.cause.message, /binding storage rowid must be positive/);
          return true;
        });
        assert.deepEqual(retainedSnapshot(db), before);
      }
      rawInsert(db, "local_workspace_restore_operations", { ...first, rowid: 42 });
      rawInsert(db, "local_workspace_restore_operations", restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 2));
      assert.deepEqual(db.prepare("SELECT rowid AS n FROM local_workspace_restore_operations ORDER BY rowid").all().map(row => row.n), [42, 43]);
      assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
      assert.ok((db.prepare("SELECT rowid AS n FROM fleet_deployment_bindings").get()!.n as number) > 0);
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    });
    test(`retention correction: standalone epoch update is denied: ${driver}/${recursion}`, t => {
      const { db } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      for (const value of [2, 17, 0, -1]) {
        unchangedRejection(db, () => db.exec(`UPDATE platform_authority_state SET deployment_epoch=${value}`),
          /lacks offline restore authority/);
      }
      db.exec("UPDATE platform_authority_state SET deployment_epoch=deployment_epoch");
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 1);
    });
    test(`retention correction: singleton deletion and replacement are denied: ${driver}/${recursion}`, t => {
      const { db } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const row = db.prepare("SELECT * FROM platform_authority_state").get() as Row;
      unchangedRejection(db, () => db.exec("DELETE FROM platform_authority_state"), /singleton is retained/);
      const { singleton: _singleton, ...withoutPrimaryKey } = row;
      unchangedRejection(db, () => rawInsert(db, "platform_authority_state", withoutPrimaryKey), /singleton replacement is forbidden/);
      unchangedRejection(db, () => rawInsert(db, "platform_authority_state", { ...row, singleton: 2 }), /singleton replacement is forbidden/);
      for (const verb of ["INSERT", "REPLACE", "INSERT OR REPLACE"]) {
        unchangedRejection(db, () => rawInsert(db, "platform_authority_state", row, verb), /singleton replacement is forbidden/);
      }
      for (const alias of ["rowid", "oid", "_rowid_"]) {
        const { singleton: _unused, ...columns } = row;
        unchangedRejection(db, () => rawInsert(db, "platform_authority_state", { [alias]: 1, ...columns }, "REPLACE"), /singleton replacement is forbidden/);
        unchangedRejection(db, () => db.exec(`UPDATE OR REPLACE platform_authority_state SET ${alias}=2`), /singleton identity is immutable/);
      }
      unchangedRejection(db, () => rawInsert(db, "platform_authority_state", row, "INSERT",
        "ON CONFLICT(singleton) DO UPDATE SET deployment_epoch=excluded.deployment_epoch"), /singleton replacement is forbidden/);
      assert.equal(db.prepare("SELECT singleton FROM platform_authority_state").get()!.singleton, 1);
    });
    test(`retention correction: legal UUID restore owns exactly one epoch and rollback: ${driver}/${recursion}`, t => {
      const { db, attribution, port, binding } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const initial = retainedSnapshot(db);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      db.exec("BEGIN IMMEDIATE");
      rawInsert(db, "local_workspace_restore_operations", first);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 2);
      db.exec("ROLLBACK");
      assert.deepEqual(retainedSnapshot(db), initial);
      rawInsert(db, "local_workspace_restore_operations", first);
      assert.deepEqual({ ...db.prepare("SELECT deployment_epoch,updated_at_ms FROM platform_authority_state").get() },
        { deployment_epoch: 2, updated_at_ms: 123 });
      assert.deepEqual({ ...db.prepare("SELECT * FROM local_workspace_restore_operations").get() }, first);
      const after = retainedSnapshot(db);
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", first), /replacement is forbidden/);
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations",
        restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 7)), /CAS lost/);
      assert.deepEqual(retainedSnapshot(db), after);
      for (const epoch of [1, 3, 17]) unchangedRejection(db,
        () => db.exec(`UPDATE platform_authority_state SET deployment_epoch=${epoch}`), /lacks offline restore authority/);
      rawInsert(db, "local_workspace_restore_operations", restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 2));
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 3);
      assert.equal(db.prepare("SELECT count(*) AS n FROM local_workspace_restore_operations").get()!.n, 2);
      assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
      assert.equal(db.prepare("SELECT created_deployment_epoch FROM fleet_deployment_bindings").get()!.created_deployment_epoch, 3);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
      rawInsert(db, "local_workspace_restore_operations", restoreRow(attribution.servicePrincipalId, RESTORE_IDS[2], 3));
      assert.equal(port.beginBindingPublication({ binding, expectedPointer: { bindingId: binding.bindingId,
        bindingDigest: binding.bindingDigest, publicationEpoch: 1 }, attribution }).outcome, "ALREADY_ACTIVE");
      assert.equal(db.prepare("SELECT created_deployment_epoch FROM fleet_deployment_bindings").get()!.created_deployment_epoch, 3);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 4);
    });
    test(`retention correction: UUID and restore attribution negatives have a real positive control: ${driver}/${recursion}`, t => {
      const { db, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const valid = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      for (const uuid of [RESTORE_IDS[0].toUpperCase(), RESTORE_IDS[0] + "a", RESTORE_IDS[0].slice(1),
        "g" + RESTORE_IDS[0].slice(1), RESTORE_IDS[0].replace("-", "a"), RESTORE_IDS[0].slice(0, 35) + "\0",
        "é" + RESTORE_IDS[0].slice(2), "" ]) {
        unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...valid, restore_operation_id: uuid }), /CHECK constraint failed/);
      }
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...valid, service_principal_id: "absent-service" }), /FOREIGN KEY constraint failed/);
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...valid, claimed_deployment_epoch: 3 }), /restore epoch edge is invalid/);
      rawInsert(db, "local_workspace_restore_operations", valid);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 2);
    });
    test(`retention correction: all restore replacement domains and mutations retain bytes: ${driver}/${recursion}`, t => {
      const { db, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      const second = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 2);
      rawInsert(db, "local_workspace_restore_operations", first);
      rawInsert(db, "local_workspace_restore_operations", second);
      const occupied = db.prepare("SELECT rowid AS physical_id FROM local_workspace_restore_operations WHERE restore_operation_id=?").get(RESTORE_IDS[0])!.physical_id as number;
      const next = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[2], 3);
      const collisions: Row[] = [...["rowid", "oid", "_rowid_"].map(alias => ({ ...next, [alias]: occupied })),
        { ...next, restore_operation_id: RESTORE_IDS[0] },
        { ...next, expected_deployment_epoch: 1, claimed_deployment_epoch: 2 }];
      for (const row of collisions) for (const verb of ["REPLACE", "INSERT OR REPLACE", "INSERT"]) {
        unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", row, verb), /restore operation replacement is forbidden/);
      }
      unchangedRejection(db, () => rawInsert(db, "local_workspace_restore_operations", { ...next, restore_operation_id: RESTORE_IDS[0] }, "INSERT",
        "ON CONFLICT(restore_operation_id) DO UPDATE SET reason=excluded.reason"), /restore operation replacement is forbidden/);
      for (const verb of ["UPDATE", "UPDATE OR REPLACE"]) {
        for (const assignment of ["reason=reason", "expected_deployment_epoch=1", "restore_operation_id='" + RESTORE_IDS[0] + "'",
          ...["rowid", "oid", "_rowid_"].map(alias => `${alias}=${occupied}`)]) {
          unchangedRejection(db, () => db.exec(`${verb} local_workspace_restore_operations SET ${assignment} WHERE restore_operation_id='${RESTORE_IDS[1]}'`), /immutable/);
        }
      }
      unchangedRejection(db, () => db.exec("DELETE FROM local_workspace_restore_operations"), /retained/);
      rawInsert(db, "local_workspace_restore_operations", next);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 4);
    });
    test(`retention correction: multi-row failure rolls back every restore CAS: ${driver}/${recursion}`, t => {
      const { db, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      const first = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[0], 1);
      const conflicting = restoreRow(attribution.servicePrincipalId, RESTORE_IDS[1], 1);
      const keys = Object.keys(first), placeholders = keys.map(() => "?").join(",");
      unchangedRejection(db, () => db.prepare(`INSERT INTO local_workspace_restore_operations (${keys.join(",")}) VALUES (${placeholders}),(${placeholders})`)
        .run(...Object.values(first), ...Object.values(conflicting)), /replacement is forbidden/);
      rawInsert(db, "local_workspace_restore_operations", first);
      assert.equal(db.prepare("SELECT deployment_epoch FROM platform_authority_state").get()!.deployment_epoch, 2);
    });
    test(`retention correction: binding physical rowid conflict rejects before deferred constraints: ${driver}/${recursion}`, t => {
      const { db, port, binding, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
      const row = db.prepare("SELECT * FROM fleet_deployment_bindings").get() as Row;
      const physical = db.prepare("SELECT rowid AS physical_id FROM fleet_deployment_bindings").get()!.physical_id as number;
      for (const alias of ["rowid", "oid", "_rowid_"]) for (const verb of ["INSERT", "REPLACE", "INSERT OR REPLACE"]) {
        // Distinct logical keys isolate the physical conflict; the guard must fire before parent/member checks.
        const candidate = { ...row, binding_id: "bdg_" + "b".repeat(64), binding_digest: "sha256:" + "b".repeat(64), publication_epoch: 2, [alias]: physical };
        unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", candidate, verb), /binding replacement is forbidden/);
      }
      for (const alias of ["rowid", "oid", "_rowid_"]) unchangedRejection(db,
        () => db.exec(`UPDATE OR REPLACE fleet_deployment_bindings SET ${alias}=${physical}`), /immutable/);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
      const next = createCanonicalBindingV4({ ...binding.payload, fleet_owner: "e".repeat(32), scope_id: "e".repeat(32) });
      const pointer = { bindingId: binding.bindingId, bindingDigest: binding.bindingDigest, publicationEpoch: 1 };
      assert.equal(port.beginBindingPublication({ binding: next, expectedPointer: pointer, attribution }).outcome, "PUBLISHED");
    });
    test(`retention correction: binding and member logical domains reject replacement with both recursion policies: ${driver}/${recursion}`, t => {
      const { db, port, binding, attribution } = setup(t, driver);
      db.exec(`PRAGMA recursive_triggers=${recursion}`);
      port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
      const parent = db.prepare("SELECT * FROM fleet_deployment_bindings").get() as Row;
      const member = db.prepare("SELECT * FROM fleet_deployment_binding_members WHERE member_ordinal=0").get() as Row;
      for (const verb of ["REPLACE", "INSERT OR REPLACE"]) {
        unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", parent, verb), /binding replacement is forbidden/);
        unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", { ...parent,
          binding_id: "bdg_" + "c".repeat(64), binding_digest: "sha256:" + "c".repeat(64) }, verb), /binding replacement is forbidden/);
        for (const row of [member, { ...member, member_ordinal: 2 }, { ...member, member_ordinal: 2, slot_ordinal: 2 }]) {
          unchangedRejection(db, () => rawInsert(db, "fleet_deployment_binding_members", row, verb), /binding member replacement is forbidden/);
        }
      }
      unchangedRejection(db, () => rawInsert(db, "fleet_deployment_bindings", parent, "INSERT",
        "ON CONFLICT(publication_epoch) DO UPDATE SET created_reason=excluded.created_reason"), /binding replacement is forbidden/);
      unchangedRejection(db, () => rawInsert(db, "fleet_deployment_binding_members", member, "INSERT",
        "ON CONFLICT(binding_id,binding_digest,publication_epoch,member_ordinal) DO UPDATE SET agent_key=excluded.agent_key"), /binding member replacement is forbidden/);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
    });
  }
}

// Test-only row seeding against complete, unchanged owner SQL. No parent fixture DDL.
function insert(db: DatabaseSync, table: string, row: Row, clock = false): void {
  const keys = Object.keys(row);
  const values = keys.map(() => "?");
  if (clock) { keys.push("committed_at_ms"); values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)"); }
  db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${values.join(",")})`).run(...Object.values(row));
}

function seedSession(h: ReturnType<typeof createHarness>, sessionCharacter: string): string {
  const db = h.database;
  const c = h.context;
  const namespace = { org_id: c.orgId, application_id: c.applicationId, installation_id: c.installationId };
  const conversation = { ...namespace, conversation_id: id("cnv_", "U") };
  const membership = { ...conversation, agent_id: h.agentId };
  const subject = { subject_kind: "ROLE", subject_issuer: c.issuer, subject_id: c.roleSubjectId };
  const config = db.prepare("SELECT config_version, configuration_digest, resolved_bundle_digest FROM platform_agent_config_versions WHERE agent_id=?").get(h.agentId) as Row;
  function event(character: string, action: string, fact: string, plane: string, link: string,
    target: Row, assertionFields: Row, auditAction: string, auditFields: Row): Row {
    const operationId = id("rwo_", character), assertionId = id("asn_", character), auditId = id("aud_", character), traceId = id("trc_", character);
    const now = db.prepare("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now").get()!.now as number;
    const request = Buffer.from(`binding-real-parent-test/${character}`);
    insert(db, "web_registry_write_operations", {
      ...namespace, operation_id: operationId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      authorizing_action: action, fact_kind: fact, canonical_request_bytes: request,
      canonical_request_digest: createHash("sha256").update(request).digest(), assertion_id: assertionId,
      audit_event_id: auditId, trace_id: traceId, executor_service_principal_id: c.servicePrincipalId,
      issued_at_ms: now, expires_at_ms: now + 60000, [link]: operationId, ...target,
    }, true);
    const committedAt = db.prepare("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?").get(operationId)!.committed_at_ms as number;
    insert(db, "platform_actor_assertions", {
      assertion_id: assertionId, org_id: c.orgId, auth_session_id: c.authSessionId, actor_id: c.actorId,
      write_operation_id: operationId, action, authorization_plane: plane, authorizing_action: action,
      matched_subject_kind: "ROLE", matched_subject_issuer: c.issuer, matched_subject_id: c.roleSubjectId,
      authorization_revision: 1, trace_id: traceId, expires_at_ms: now + 60000, created_at_ms: committedAt,
      ...assertionFields,
    });
    insert(db, "platform_actor_audit_events", {
      audit_event_id: auditId, actor_assertion_id: assertionId, write_operation_id: operationId,
      audit_action: auditAction, org_id: c.orgId, actor_id: c.actorId,
      executor_service_principal_id: c.servicePrincipalId, trace_id: traceId, created_at_ms: committedAt,
      ...auditFields,
    });
    return { write_operation_id: operationId, changed_by_actor_id: c.actorId,
      changed_by_actor_assertion_id: assertionId, changed_by_audit_event_id: auditId,
      change_trace_id: traceId, changed_at_ms: committedAt };
  }
  db.exec("BEGIN IMMEDIATE");
  try {
    if (sessionCharacter === "V") {
      // CONVERSATION_MANAGE is the only service-seeded grant needed in addition to the real R context.
      insert(db, "platform_org_admin_action_grants", { org_id: c.orgId, action: "CONVERSATION_MANAGE", ...subject, current_revision: 1 });
      db.prepare(`INSERT INTO platform_org_admin_action_grant_revisions
        (org_id,action,subject_kind,subject_issuer,subject_id,revision,status,seeded_by_service_principal_id,change_trace_id,changed_at_ms)
        VALUES (?,'CONVERSATION_MANAGE','ROLE',?,?,1,'ACTIVE',?,?,CAST(unixepoch('subsec') * 1000 AS INTEGER))`)
        .run(c.orgId, c.issuer, c.roleSubjectId, c.servicePrincipalId, id("trc_", "R"));
      const grant = event("R", "AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION", "ORG_ADMIN", "agent_grant_fact_operation_id",
        { agent_id: h.agentId, target_admin_action: "INTERACTION_POLICY_MANAGE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { agent_id: h.agentId }, "AGENT_ADMIN_GRANT_CHANGED",
        { agent_id: h.agentId, fact_revision: 1, policy_action: "INTERACTION_POLICY_MANAGE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "platform_agent_admin_action_grants", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, current_revision: 1 });
      insert(db, "platform_agent_admin_action_grant_revisions", { org_id: c.orgId, agent_id: h.agentId, action: "INTERACTION_POLICY_MANAGE", ...subject, revision: 1, status: "ACTIVE", ...grant });
      const conversationFact = event("S", "CONVERSATION_MANAGE", "CONVERSATION_REVISION", "ORG_ADMIN", "conversation_fact_operation_id",
        { conversation_id: conversation.conversation_id, desired_status: "ACTIVE", resulting_revision: 1 }, conversation,
        "CONVERSATION_CHANGED", { ...conversation, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversations", { ...conversation, current_revision: 1 });
      insert(db, "web_conversation_revisions", { ...conversation, revision: 1, status: "ACTIVE", ...conversationFact });
      const membershipFact = event("T", "INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION", "AGENT_ADMIN", "conversation_agent_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1 }, "CONVERSATION_AGENT_CHANGED", { ...membership, fact_revision: 1, resulting_status: "ACTIVE" });
      insert(db, "web_conversation_agents", { ...membership, current_revision: 1 });
      insert(db, "web_conversation_agent_revisions", { ...membership, revision: 1, status: "ACTIVE", ...membershipFact });
      const interactionFact = event("U", "INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION", "AGENT_ADMIN", "interaction_grant_fact_operation_id",
        { conversation_id: conversation.conversation_id, agent_id: h.agentId, target_interaction_action: "SESSION_CREATE", ...subject, desired_status: "ACTIVE", resulting_revision: 1 },
        { ...membership, conversation_revision: 1, conversation_agent_revision: 1 }, "INTERACTION_GRANT_CHANGED",
        { ...membership, fact_revision: 1, policy_action: "SESSION_CREATE", ...subject, resulting_status: "ACTIVE" });
      insert(db, "web_interaction_action_grants", { ...membership, action: "SESSION_CREATE", ...subject, current_revision: 1 });
      insert(db, "web_interaction_action_grant_revisions", { ...membership, action: "SESSION_CREATE", ...subject, revision: 1, status: "ACTIVE", ...interactionFact });
    }
    const sessionId = id("ses_", sessionCharacter);
    // This is the frozen R-only Session attribution graph, not Stage-4 B1 genesis credit.
    const sessionFact = event(sessionCharacter, "SESSION_CREATE", "SESSION_BINDING", "INTERACTION", "session_binding_fact_operation_id",
      { conversation_id: conversation.conversation_id, agent_id: h.agentId, session_id: sessionId, ...config },
      { ...membership, session_id: sessionId, conversation_revision: 1, conversation_agent_revision: 1, interaction_grant_revision: 1 },
      "SESSION_CREATED", { ...membership, session_id: sessionId, ...config });
    insert(db, "platform_sessions", { org_id: c.orgId, agent_id: h.agentId, session_id: sessionId, status: "ACTIVE",
      created_config_version: config.config_version!, created_configuration_digest: config.configuration_digest!,
      created_resolved_bundle_digest: config.resolved_bundle_digest!, created_by_actor_id: c.actorId,
      created_by_actor_assertion_id: sessionFact.changed_by_actor_assertion_id!, created_trace_id: sessionFact.change_trace_id!, created_at_ms: sessionFact.changed_at_ms! });
    insert(db, "web_session_bindings", { ...membership, session_id: sessionId, write_operation_id: sessionFact.write_operation_id! });
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
    db.exec("COMMIT");
    return sessionId;
  } catch (cause) { db.exec("ROLLBACK"); throw cause; }
}

function setup(t: TestContext, driver: "node:sqlite" | "better-sqlite3", initialEpoch = 1) {
  const h = createHarness(t);
  const prepared = h.operations.writer.preparePublishAgentConfigurationV2(h.request, h.service, h.publication);
  h.operations.writer.commitPublishAgentConfigurationV2(h.request, h.service, h.publication, prepared.operationHandle);
  const sessionIds = [seedSession(h, "V"), seedSession(h, "W")];
  const config = h.database.prepare("SELECT configuration_digest, resolved_bundle_digest FROM platform_agent_config_versions WHERE agent_id=?").get(h.agentId) as Record<string, string>;
  const path = (h.database.prepare("PRAGMA database_list").all().find(row => row.name === "main")!).file as string;
  h.operations.lifetime.close();
  const native = driver === "node:sqlite" ? new DatabaseSync(path) : new BetterSqlite3(path);
  t.after(() => { if (native instanceof DatabaseSync ? native.isOpen : native.open) native.close(); });
  native.exec(SAFE);
  // Inline native adapters, not a cast of one SQLite driver to the other.
  const db: Parameters<typeof createALocalDatabasePublicationPort>[0] = native instanceof DatabaseSync ? native : {
    exec: sql => { native.exec(sql); }, close: () => native.close(),
    prepare(sql) { const statement = native.prepare(sql); return {
      run: (...values) => statement.run(...values),
      get: (...values) => statement.get(...values) as Record<string, unknown> | undefined,
      all: (...values) => statement.all(...values) as Record<string, unknown>[],
    }; },
  };
  db.exec("BEGIN IMMEDIATE");
  for (const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, ...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
    PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, ...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS]) db.exec(sql);
  installALocalBindingV4Schema(db);
  const sandbox = createCanonicalFinalV12SandboxProfile({ configuredImageReference: IMAGE,
    resourceLimits: { commandDurationMs: 30000, cpuMillis: 1000, memoryBytes: 536870912, outputBytesMax: 1048576,
      pidsMax: 256, turnDurationMs: 120000, workspaceBytesMax: 1073741824, workspaceFilesMax: 100000 } });
  const model = loadCanonicalFinalV12ModelProfile({ CRS_BASE_URL: "https://relay.example.test/openai/v1", AGENT_MODEL: "gpt-5.6-sol", AGENT_EFFORT: "high" });
  db.prepare("INSERT INTO platform_sandbox_profiles VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)").run(sandbox.sandboxProfileId, sandbox.sandboxProfileDigest,
    "DOCKER_PREVIEW", IMAGE, sandbox.baseImageDigest, sandbox.resourceLimitsDigest, sandbox.networkPolicyDigest, sandbox.guestContractDigest,
    sandbox.canonicalProfileBytes, h.context.servicePrincipalId, "seed", "real-parent-test", 0);
  db.prepare("INSERT INTO platform_authority_state_model_profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(model.profileDigest, model.canonicalBytes,
    model.source.provider, model.source.api, model.source.baseUrl, model.source.modelId, model.source.effort, 1, "text", 400000, 128000,
    h.context.servicePrincipalId, "seed", "real-parent-test", 0);
  db.prepare("INSERT INTO platform_authority_state(singleton,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,updated_at_ms) VALUES (1,?,?,?, ?,0)")
    .run(initialEpoch, model.profileDigest, sandbox.sandboxProfileId, sandbox.sandboxProfileDigest);
  db.exec("COMMIT");
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  for (const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS) {
    assert.equal(db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(object.name)!.sql, object.sql, object.name);
  }
  for (const sql of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) {
    const name = /^CREATE (?:TABLE|TRIGGER) (\w+)/u.exec(sql)![1]!;
    assert.equal(db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(name)!.sql, sql, name);
  }
  const members = sessionIds.map((sessionId, index) => ({ agent_id: h.agentId, agent_key: "agent-a", assets: [], config_version: 1,
    configuration_digest: `sha256:${config.configuration_digest}`, daemon_port: 4100 + index, org_id: h.context.orgId,
    resolved_bundle_digest: `sha256:${config.resolved_bundle_digest}`, session_id: sessionId, session_key: `session-${index}`,
    slot_id: `slot-${index}`, slot_ordinal: index, web_port: 5100 + index }));
  const binding = createCanonicalBindingV4({ configured_image_reference: IMAGE, daemon_container_port: 9090, document_version: 4,
    fleet_owner: "f".repeat(32), full_image_identity: `sha256:${"a".repeat(64)}`, immutable_product_set_digest: deploymentBindingV4ProductSetDigest(members),
    product_members: members, scope_id: "f".repeat(32) });
  const attribution = { servicePrincipalId: h.context.servicePrincipalId, traceId: "publish", reason: "real-parent-test" };
  return { db, binding, config, attribution, port: createALocalDatabasePublicationPort(db) };
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`foreign-key enforcement is checked on every use with zero DML: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    db.exec("PRAGMA foreign_keys=OFF");
    assert.equal(db.prepare("PRAGMA foreign_keys").get()!.foreign_keys, 0);
    const before = db.prepare("SELECT total_changes() AS n").get()!.n;
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /requires foreign_keys=1/);
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /requires foreign_keys=1/);
    assert.equal(db.prepare("SELECT total_changes() AS n").get()!.n, before);
    assert.equal(db.prepare("PRAGMA foreign_keys").get()!.foreign_keys, 0, "the port never configures the connection");
    db.exec("PRAGMA foreign_keys=ON");
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
    db.exec("PRAGMA foreign_keys=OFF");
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /requires foreign_keys=1/);
    db.exec("PRAGMA foreign_keys=ON");
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
  });

  test(`parent bytes are read back before pointer publication: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const s = db.prepare(sql);
      if (!sql.startsWith("INSERT INTO fleet_deployment_bindings")) return s;
      return { ...s, run: (...values) => { values[4] = Buffer.from("{}"); return s.run(...values); } };
    } });
    assert.throws(() => faulty.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /projection mismatch: canonical_payload_bytes/);
    for (const table of ["fleet_deployment_bindings", "fleet_deployment_binding_members"]) assert.equal(db.prepare(`SELECT count(*) AS n FROM ${table}`).get()!.n, 0);
    const state = db.prepare("SELECT active_binding_id,next_binding_publication_epoch FROM platform_authority_state").get()!;
    assert.equal(state.active_binding_id, null); assert.equal(state.next_binding_publication_epoch, 1);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
  });

  test(`A-local real-parent capability rejects stale pointers, reactivation and closed use: ${driver}`, t => {
    const { binding, attribution, port } = setup(t, driver);
    const first = port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /stale/);
    const second = createCanonicalBindingV4({ ...binding.payload, fleet_owner: "e".repeat(32), scope_id: "e".repeat(32) });
    const next = port.beginBindingPublication({ binding: second, expectedPointer: first.activePointer, attribution });
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: next.activePointer, attribution }), /reactivated/);
    port.close();
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /closed/);
  });

  test(`A-local real-parent capability rejects structural forgeries without DML: ${driver}`, t => {
    const { db, attribution, port } = setup(t, driver);
    const before = db.prepare("SELECT total_changes() AS n").get()!.n;
    assert.throws(() => port.beginBindingPublication({ binding: { payload: {} } as never, expectedPointer: EMPTY, attribution }), /invalid/);
    assert.equal(db.prepare("SELECT total_changes() AS n").get()!.n, before);
  });

  test(`A-local does not roll back a transaction it failed to begin: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    db.exec("BEGIN");
    assert.throws(() => port.readCompleteBinding(binding.bindingId), /failed closed/);
    assert.throws(() => port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /failed closed/);
    db.exec("ROLLBACK");
  });
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`read rejects an unbacked canonical envelope independently of publication GREEN: ${driver}`, t => {
    const { db, binding } = setup(t, driver);
    const p = binding.payload;
    const raw = Object.fromEntries(Object.entries({ binding_id: binding.bindingId, binding_digest: binding.bindingDigest,
      scope_id: p.scope_id, fleet_owner: p.fleet_owner, configured_image_reference: p.configured_image_reference,
      full_image_identity: p.full_image_identity, immutable_product_set_digest: p.immutable_product_set_digest,
    }).map(([key, value]) => [key, Buffer.from(value)]));
    const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const s = db.prepare(sql);
      if (!sql.includes("FROM fleet_deployment_bindings WHERE binding_id")) return s;
      return { ...s, get: () => ({ ...raw, document_version: 4, publication_epoch: 1, declared_member_count: 2,
        canonical_payload_bytes: binding.payloadBytes, canonical_envelope_bytes: binding.envelopeBytes, envelopeBytes: binding.envelopeBytes }) };
    } });
    assert.throws(() => faulty.readCompleteBinding(binding.bindingId), /member count mismatch/);
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_bindings").get()!.n, 0);
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  });

  test(`real R/P binding digest projection and exact round trip: ${driver}`, t => {
    const { db, binding, config, attribution, port } = setup(t, driver);
    const published = port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    assert.equal(published.outcome, "PUBLISHED");
    const pointer = db.prepare("SELECT active_binding_id,active_binding_digest,active_binding_publication_epoch,next_binding_publication_epoch FROM platform_authority_state").get()!;
    assert.deepEqual({ ...pointer }, { active_binding_id: published.activePointer.bindingId,
      active_binding_digest: published.activePointer.bindingDigest, active_binding_publication_epoch: published.activePointer.publicationEpoch,
      next_binding_publication_epoch: published.activePointer.publicationEpoch + 1 });
    const rows = db.prepare("SELECT configuration_digest,resolved_bundle_digest FROM fleet_deployment_binding_members ORDER BY member_ordinal").all();
    assert.deepEqual(rows.map(row => ({ ...row })), [config, config].map(row => ({ ...row })));
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: published.activePointer, attribution }).outcome, "ALREADY_ACTIVE");
    assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  });
  test(`member domain and immediate exact C FK have real positive controls: ${driver}`, t => {
    const { db, binding, config } = setup(t, driver);
    const m = binding.payload.product_members[0]!;
    const statement = db.prepare(`INSERT INTO fleet_deployment_binding_members
      (binding_id,binding_digest,publication_epoch,member_ordinal,org_id,agent_id,agent_key,session_id,session_key,
       slot_id,slot_ordinal,config_version,configuration_digest,resolved_bundle_digest,daemon_port,web_port,asset_count,assets_canonical_bytes)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`);
    const values = [binding.bindingId, binding.bindingDigest, 1, 0, m.org_id, m.agent_id, m.agent_key, m.session_id,
      m.session_key, m.slot_id, 0, 1, config.configuration_digest!, config.resolved_bundle_digest!, m.daemon_port, m.web_port, 0, Buffer.from("[]")];
    db.exec("BEGIN IMMEDIATE");
    try {
      for (const bad of [`sha256:${config.resolved_bundle_digest}`, config.resolved_bundle_digest!.toUpperCase(),
        "g".repeat(64), "a".repeat(63), "a".repeat(65), "a".repeat(63) + "\0"]) {
        const altered = [...values]; altered[13] = bad;
        assert.throws(() => statement.run(...altered), /CHECK constraint failed/);
      }
      for (const [column, value] of [[4, "another-org"], [5, "agt_" + "Z".repeat(22)], [7, "ses_" + "Z".repeat(22)],
        [11, 2], [12, "b".repeat(64)], [13, "c".repeat(64)]] as const) {
        const altered = [...values]; altered[column] = value;
        assert.throws(() => statement.run(...altered), /FOREIGN KEY constraint failed/);
      }
      statement.run(...values);
      const sameSession = [...values]; sameSession[3] = 1; sameSession[10] = 1;
      assert.throws(() => statement.run(...sameSession), /replacement is forbidden/);
      const violations = db.prepare("PRAGMA foreign_key_check").all();
      assert.equal(violations.length, 1);
      assert.equal(violations[0]!.parent, "fleet_deployment_bindings", "only the intentionally deferred binding parent is absent");
      assert.throws(() => db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
    } finally { db.exec("ROLLBACK"); }
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_binding_members").get()!.n, 0);
  });

  test(`all raw member and parent fields are compared within one read snapshot: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    for (const field of ["binding_id", "binding_digest", "publication_epoch", "member_ordinal", "org_id", "agent_id", "agent_key",
      "session_id", "session_key", "slot_id", "slot_ordinal", "config_version", "configuration_digest", "resolved_bundle_digest",
      "daemon_port", "web_port", "asset_count", "assets_canonical_bytes"]) {
      const commands: string[] = [];
      const faulty = createALocalDatabasePublicationPort({ exec: sql => { commands.push(sql); db.exec(sql); }, close: () => db.close(), prepare(sql) {
        const s = db.prepare(sql);
        if (!sql.includes("FROM fleet_deployment_binding_members WHERE binding_id")) return s;
        return { ...s, all: (...values) => s.all(...values).map((row, index) => index !== 0 ? row :
          { ...row, [field]: typeof row[field] === "number" ? row[field] + 1 : Buffer.from("corrupt") }) };
      } });
      assert.throws(() => faulty.readCompleteBinding(binding.bindingId), /projection mismatch/, field);
      assert.deepEqual(commands, ["BEGIN", "ROLLBACK"]);
      assert.deepEqual(port.readCompleteBinding(binding.bindingId).payloadBytes, binding.payloadBytes);
    }
    for (const field of ["binding_id", "binding_digest", "scope_id", "fleet_owner", "document_version", "configured_image_reference",
      "full_image_identity", "immutable_product_set_digest", "declared_member_count", "canonical_payload_bytes", "canonical_envelope_bytes"]) {
      const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
        const s = db.prepare(sql);
        if (!sql.includes("FROM fleet_deployment_bindings WHERE binding_id")) return s;
        return { ...s, get: (...values) => {
          const row = s.get(...values)!;
          return { ...row, [field]: typeof row[field] === "number" ? row[field] + 1 : Buffer.from("corrupt") };
        } };
      } });
      assert.throws(() => faulty.readCompleteBinding(binding.bindingId), error => {
        assert.ok(error instanceof Error && "code" in error && error.code === "UNAVAILABLE");
        if (field === "canonical_envelope_bytes") assert.match(error.message, /binding read failed closed/);
        else assert.equal(error.message, `binding projection mismatch: ${field}`);
        return true;
      }, field);
    }
  });

  test(`second-member FK failure rolls back rows and epoch; exact retry succeeds: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    const members = binding.payload.product_members.map((m, index) => index === 1 ? { ...m, session_id: "ses_" + "Z".repeat(22) } : m);
    const invalid = createCanonicalBindingV4({ ...binding.payload, product_members: members, immutable_product_set_digest: deploymentBindingV4ProductSetDigest(members) });
    assert.throws(() => port.beginBindingPublication({ binding: invalid, expectedPointer: EMPTY, attribution }), /failed closed/);
    for (const table of ["fleet_deployment_bindings", "fleet_deployment_binding_members"]) assert.equal(db.prepare(`SELECT count(*) AS n FROM ${table}`).get()!.n, 0);
    const state = db.prepare("SELECT active_binding_id,next_binding_publication_epoch FROM platform_authority_state").get()!;
    assert.equal(state.active_binding_id, null); assert.equal(state.next_binding_publication_epoch, 1);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
  });

  test(`writer compares the actual projection before the parent seal: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    const faulty = createALocalDatabasePublicationPort({ exec: sql => db.exec(sql), close: () => db.close(), prepare(sql) {
      const s = db.prepare(sql);
      if (!sql.startsWith("INSERT INTO fleet_deployment_binding_members")) return s;
      return { ...s, run: (...values) => { values[17] = Buffer.from("[1]"); return s.run(...values); } };
    } });
    assert.throws(() => faulty.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }), /projection mismatch: assets_canonical_bytes/);
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_bindings").get()!.n, 0);
    assert.equal(db.prepare("SELECT count(*) AS n FROM fleet_deployment_binding_members").get()!.n, 0);
    assert.equal(port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution }).outcome, "PUBLISHED");
    const wrongMembers = binding.payload.product_members.map(m => ({ ...m, resolved_bundle_digest: `sha256:${"c".repeat(64)}` }));
    const wrong = createCanonicalBindingV4({ ...binding.payload, product_members: wrongMembers,
      immutable_product_set_digest: deploymentBindingV4ProductSetDigest(wrongMembers) });
    assert.throws(() => port.beginBindingPublication({ binding: wrong, expectedPointer: { bindingId: binding.bindingId,
      bindingDigest: binding.bindingDigest, publicationEpoch: 1 }, attribution }), /failed closed/);
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).payloadBytes, binding.payloadBytes);
  });

  test(`sealed members and bindings reject replacement, mutation, deletion and late membership: ${driver}`, t => {
    const { db, binding, attribution, port } = setup(t, driver);
    port.beginBindingPublication({ binding, expectedPointer: EMPTY, attribution });
    for (const table of ["fleet_deployment_bindings", "fleet_deployment_binding_members"]) {
      assert.throws(() => db.exec(`INSERT OR REPLACE INTO ${table} SELECT * FROM ${table}`), /replacement is forbidden/);
      assert.throws(() => db.exec(`UPDATE ${table} SET binding_id=binding_id`), /immutable/);
      assert.throws(() => db.exec(`DELETE FROM ${table}`), /retained/);
    }
    const source = db.prepare("SELECT * FROM fleet_deployment_binding_members WHERE member_ordinal=0").get()!;
    const keys = Object.keys(source);
    const late: Record<string, unknown> = { ...source, member_ordinal: 2, slot_ordinal: 2, session_id: "ses_" + "Z".repeat(22) };
    assert.throws(() => db.prepare(`INSERT INTO fleet_deployment_binding_members (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`)
      .run(...keys.map(key => late[key] as string | number | Uint8Array)), /replacement is forbidden/);
    assert.deepEqual(port.readCompleteBinding(binding.bindingId).envelopeBytes, binding.envelopeBytes);
  });
}
