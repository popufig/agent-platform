import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { constants, DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import type { AgentConfigurationV1 } from "./agent-config-v1.ts";
import {
  canonicalSkillVersionV2,
  canonicalToolManifestV2,
} from "./registry-agent-assets-v2.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryAgentConfigurationOperationsFactoryInputV12,
  type RegistryPublishAgentConfigurationInputV12,
} from "./registry-agent-configuration-v12-operations.ts";
import type { RegistryAgentAssetResolverPortV12 } from "./registry-agent-assets-v12-operations.ts";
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
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredConfigurationPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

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

interface HarnessOptions {
  readonly resolverFactory?: (agentId: string) => RegistryAgentAssetResolverPortV12;
  readonly configurationFactory?: (agentId: string) => AgentConfigurationV1;
  readonly reopenConnectionFactory?: (databasePath: string) => BetterSqlite3.Database;
  readonly rejectStoredConfigurationFact?: boolean;
  readonly mutateFactoryInputAfterCreation?: boolean;
  readonly activateConfiguredWriter?: boolean;
  readonly onConfiguredWriterOpen?: () => void;
  readonly configuredWriterOpenFailure?: unknown;
}

function createHarness(t: TestContext, options: HarnessOptions = {}): Harness {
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
      if (options.rejectStoredConfigurationFact === true) {
        throw new Error("test stored configuration rejection");
      }
      storedFacts.push(fact);
    }],
  ]);
  const assetResolverPort = options.resolverFactory?.(agentId) ??
    exactRecord<RegistryAgentAssetResolverPortV12>([
      ["resolveToolManifestReference", function resolveToolManifestReference(): never {
        throw new Error("zero-reference configuration must not resolve a Tool");
      }],
      ["resolveSkillVersionReference", function resolveSkillVersionReference(): never {
        throw new Error("zero-reference configuration must not resolve a Skill");
      }],
    ]);
  const factoryInput: RegistryAgentConfigurationOperationsFactoryInputV12 = {
    openConfiguredWriterConnection: () => {
      options.onConfiguredWriterOpen?.();
      if (options.configuredWriterOpenFailure !== undefined) {
        throw options.configuredWriterOpenFailure;
      }
      return fixture.database;
    },
    openFreshClassifierConnection: () => openFreshReadOnly(databasePath),
    openFreshReopenConnection: () => options.reopenConnectionFactory?.(databasePath) ??
      openFreshReopen(databasePath),
    requestContextAcceptor: requestAcceptor,
    serviceContextAcceptor: serviceAcceptor,
    publishAgentConfigurationIssuer: handlePair.issuer,
    writeHandleAcceptor: handlePair.acceptor,
    actorFactIntegrityPort,
    storedActorFactIntegrityPort,
    assetResolverPort,
  };
  const operations = createRegistryAgentConfigurationOperationsV12(factoryInput);
  if (options.activateConfiguredWriter !== false) {
    operations.lifetime.activateConfiguredWriter();
  }
  t.after(() => {
    try {
      operations.lifetime.close();
    } catch {
      // Individual lifecycle tests assert any expected retained close failure.
    }
  });
  if (options.mutateFactoryInputAfterCreation === true) {
    Object.defineProperty(factoryInput, "requestContextAcceptor", {
      value: exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
        ["accept", function accept(): never {
          throw new Error("post-capture poison must not be observed");
        }],
      ]),
    });
    Object.defineProperty(factoryInput, "assetResolverPort", {
      value: exactRecord<RegistryAgentAssetResolverPortV12>([
        ["resolveToolManifestReference", function resolveToolManifestReference(): never {
          throw new Error("post-capture poison must not be observed");
        }],
        ["resolveSkillVersionReference", function resolveSkillVersionReference(): never {
          throw new Error("post-capture poison must not be observed");
        }],
      ]),
    });
  }
  const publication = exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", options.configurationFactory?.(agentId) ?? emptyConfiguration()],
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

function assertWriterError(code: RegistryWriterErrorCodeV12): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    assert.ok(error instanceof RegistryWriterErrorV12);
    assert.equal(error.code, code);
    return true;
  };
}

function publicationCounts(database: DatabaseSync): Record<string, bigint> {
  return { ...bigintStatement(
    database,
    `SELECT
       (SELECT count(*) FROM main.web_registry_write_operations
         WHERE fact_kind = 'CONFIGURATION') AS operations,
       (SELECT count(*) FROM main.platform_actor_assertions
         WHERE action = 'CONFIG_PUBLISH') AS assertions,
       (SELECT count(*) FROM main.platform_actor_audit_events
         WHERE audit_action = 'CONFIG_PUBLISHED') AS audits,
       (SELECT count(*) FROM main.platform_agent_config_versions) AS configurations,
       (SELECT count(*) FROM main.platform_agent_config_asset_refs) AS refs`,
  ).get() } as Record<string, bigint>;
}

function publicationAtRowVersion(
  harness: Harness,
  expectedAgentRowVersion: string,
): RegistryPublishAgentConfigurationInputV12 {
  return exactRecord([
    ["agentId", harness.agentId],
    ["expectedAgentRowVersion", expectedAgentRowVersion],
    ["configuration", harness.publication.configuration],
  ]);
}

test("configuration route 04 publishes O→A→E→refs→C, advances Agent by B8, replays, and reopens", (t) => {
  const harness = createHarness(t);
  const before = publicationCounts(harness.database);
  const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  assert.deepEqual(publicationCounts(harness.database), before, "prepare must execute zero product DML");
  const insertOrder: string[] = [];
  const orderedTables = new Set([
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "platform_agent_config_asset_refs",
    "platform_agent_config_versions",
  ]);
  harness.database.setAuthorizer((actionCode, firstArgument) => {
    if (
      actionCode === constants.SQLITE_INSERT &&
      typeof firstArgument === "string" &&
      orderedTables.has(firstArgument) &&
      !insertOrder.includes(firstArgument)
    ) {
      insertOrder.push(firstArgument);
    }
    return constants.SQLITE_OK;
  });
  const published = harness.operations.writer.commitPublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
    prepared.operationHandle,
  );
  assert.equal(published.kind, "PUBLISHED");
  assert.equal(published.agentId, harness.agentId);
  assert.equal(published.configVersion, "1");
  assert.equal(published.agentRowVersion, "2");
  assert.deepEqual(insertOrder, [
    "web_registry_write_operations",
    "platform_actor_assertions",
    "platform_actor_audit_events",
    "platform_agent_config_asset_refs",
    "platform_agent_config_versions",
  ]);
  assert.equal(Object.getPrototypeOf(published), null);
  assert.ok(Object.isFrozen(published));
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 1n,
    assertions: 1n,
    audits: 1n,
    configurations: 1n,
    refs: 0n,
  });
  const agent = bigintStatement(
    harness.database,
    `SELECT current_config_version, next_config_version, row_version
       FROM main.platform_agents
      WHERE org_id = ? AND agent_id = ?`,
  ).get(harness.context.orgId, harness.agentId);
  assert.deepEqual({ ...agent! }, {
    current_config_version: 1n,
    next_config_version: 2n,
    row_version: 2n,
  });
  const replayed = harness.operations.writer.commitPublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
    prepared.operationHandle,
  );
  assert.equal(replayed.kind, "REPLAYED");
  assert.equal(replayed.operationId, published.operationId);
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 1n,
    assertions: 1n,
    audits: 1n,
    configurations: 1n,
    refs: 0n,
  });
  harness.operations.reopen.assertAllConfigurationPublicationsExact();
  assert.ok(harness.storedFacts.length >= 3);
  assert.equal(harness.storedFacts.at(-1)!.expectedAgentRowVersion, 1n);
  assert.equal(harness.storedFacts.at(-1)!.agentRowVersion, 2n);
  assert.deepEqual(harness.database.prepare("PRAGMA foreign_key_check").all(), []);
});

test("configuration factory captures exact own data once and ignores later caller mutation", (t) => {
  const harness = createHarness(t, { mutateFactoryInputAfterCreation: true });
  const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  assert.equal(typeof prepared.operationHandle, "string");

  let accessorReads = 0;
  const invalidFactoryInput = Object.create(null);
  Object.defineProperties(invalidFactoryInput, {
    openConfiguredWriterConnection: {
      enumerable: true,
      get() {
        accessorReads += 1;
        return () => harness.database;
      },
    },
    openFreshClassifierConnection: { enumerable: true, value: () => null },
    openFreshReopenConnection: { enumerable: true, value: () => null },
    requestContextAcceptor: { enumerable: true, value: null },
    serviceContextAcceptor: { enumerable: true, value: null },
    publishAgentConfigurationIssuer: { enumerable: true, value: null },
    writeHandleAcceptor: { enumerable: true, value: null },
    actorFactIntegrityPort: { enumerable: true, value: null },
    storedActorFactIntegrityPort: { enumerable: true, value: null },
    assetResolverPort: { enumerable: true, value: null },
  });
  assert.throws(
    () => createRegistryAgentConfigurationOperationsV12(invalidFactoryInput),
    /factory input must use enumerable data properties/,
  );
  assert.equal(accessorReads, 0);
});

test("configuration owner is dormant until one-shot activation and closes terminally", (t) => {
  let configuredOpenCount = 0;
  const harness = createHarness(t, {
    activateConfiguredWriter: false,
    onConfiguredWriterOpen() {
      configuredOpenCount += 1;
    },
  });
  assert.equal(configuredOpenCount, 0, "factory construction must not dispatch the configured opener");
  assert.deepEqual(Object.keys(harness.operations), ["writer", "reopen", "lifetime"]);
  assert.deepEqual(Object.keys(harness.operations.lifetime), ["activateConfiguredWriter", "close"]);
  assert.equal(Object.getPrototypeOf(harness.operations.lifetime), null);
  assert.ok(Object.isFrozen(harness.operations.lifetime));

  assert.throws(
    () => harness.operations.writer.preparePublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
    ),
    assertWriterError("UNAVAILABLE"),
  );
  assert.equal(configuredOpenCount, 0, "dormant writer rejection must precede the opener");
  harness.operations.reopen.assertAllConfigurationPublicationsExact();
  assert.equal(configuredOpenCount, 0, "dormant Better reopen must not dispatch the Node writer opener");

  const detachedActivate = harness.operations.lifetime.activateConfiguredWriter;
  assert.throws(
    () => Reflect.apply(detachedActivate, Object.create(null), []),
    /invalid Registry configuration lifetime receiver/,
  );
  assert.throws(
    () => Reflect.apply(
      harness.operations.lifetime.activateConfiguredWriter,
      Object.create(harness.operations.lifetime),
      [],
    ),
    /invalid Registry configuration lifetime receiver/,
  );
  assert.equal(configuredOpenCount, 0);

  harness.operations.lifetime.activateConfiguredWriter();
  assert.equal(configuredOpenCount, 1);
  assert.throws(
    () => harness.operations.lifetime.activateConfiguredWriter(),
    /configured writer cannot be activated/,
  );
  assert.equal(configuredOpenCount, 1, "activation is one-shot");
  assert.equal(
    typeof harness.operations.writer.preparePublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
    ).operationHandle,
    "string",
  );

  harness.operations.lifetime.close();
  assert.equal(harness.database.isOpen, false);
  harness.operations.lifetime.close();
  assert.throws(
    () => harness.operations.writer.preparePublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
    ),
    assertWriterError("UNAVAILABLE"),
  );
  assert.throws(
    () => harness.operations.lifetime.activateConfiguredWriter(),
    /configured writer cannot be activated/,
  );
  assert.equal(configuredOpenCount, 1);
});

test("configuration dormant close consumes no opener and failed close identity is stable", (t) => {
  let dormantOpenCount = 0;
  const dormant = createHarness(t, {
    activateConfiguredWriter: false,
    onConfiguredWriterOpen() {
      dormantOpenCount += 1;
    },
  });
  dormant.operations.lifetime.close();
  dormant.operations.lifetime.close();
  assert.equal(dormantOpenCount, 0);
  assert.throws(
    () => dormant.operations.lifetime.activateConfiguredWriter(),
    /configured writer cannot be activated/,
  );

  const activationFailure = new Error("injected configuration writer open failure");
  let failedOpenCount = 0;
  const failedActivation = createHarness(t, {
    activateConfiguredWriter: false,
    configuredWriterOpenFailure: activationFailure,
    onConfiguredWriterOpen() {
      failedOpenCount += 1;
    },
  });
  assert.throws(
    () => failedActivation.operations.lifetime.activateConfiguredWriter(),
    (error: unknown) => error === activationFailure,
  );
  assert.equal(failedOpenCount, 1);
  assert.throws(
    () => failedActivation.operations.lifetime.activateConfiguredWriter(),
    /configured writer cannot be activated/,
  );
  assert.equal(failedOpenCount, 1);
  failedActivation.operations.lifetime.close();
  failedActivation.operations.lifetime.close();

  const active = createHarness(t);
  const closeFailure = new Error("injected configuration writer close failure");
  const descriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "close");
  assert.notEqual(descriptor, undefined);
  const originalClose = DatabaseSync.prototype.close;
  let closeAttempts = 0;
  Object.defineProperty(DatabaseSync.prototype, "close", {
    ...descriptor,
    value: function close(this: DatabaseSync): void {
      if (this === active.database) {
        closeAttempts += 1;
        throw closeFailure;
      }
      Reflect.apply(originalClose, this, []);
    },
  });
  try {
    assert.throws(
      () => active.operations.lifetime.close(),
      (error: unknown) => error === closeFailure,
    );
    assert.throws(
      () => active.operations.lifetime.close(),
      (error: unknown) => error === closeFailure,
    );
    assert.equal(closeAttempts, 1, "terminal close failure must never be retried");
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "close", descriptor!);
  }
});

test("configuration body/handle tamper and detached receivers fail without a partial publication", (t) => {
  const harness = createHarness(t);
  const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  const changed = exactRecord<RegistryPublishAgentConfigurationInputV12>([
    ["agentId", harness.agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", exactRecord<AgentConfigurationV1>([
      ["prompt", "changed"],
      ["tools", exactRecord([["builtins", Object.freeze([])], ["manifests", Object.freeze([])]])],
      ["skills", Object.freeze([])],
      ["policy", harness.publication.configuration.policy],
    ])],
  ]);
  assert.throws(
    () => harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      changed,
      prepared.operationHandle,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  assert.throws(
    () => harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
      `${prepared.operationHandle}-tampered`,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  const detached = harness.operations.writer.preparePublishAgentConfigurationV2;
  assert.throws(
    () => Reflect.apply(detached, Object.create(null), [
      harness.request,
      harness.service,
      harness.publication,
    ]),
    /invalid Registry configuration writer receiver/,
  );
  let configurationAccessorReads = 0;
  const accessorInput = Object.create(null);
  Object.defineProperties(accessorInput, {
    agentId: { enumerable: true, value: harness.agentId },
    expectedAgentRowVersion: { enumerable: true, value: "1" },
    configuration: {
      enumerable: true,
      get() {
        configurationAccessorReads += 1;
        return harness.publication.configuration;
      },
    },
  });
  assert.throws(
    () => harness.operations.writer.preparePublishAgentConfigurationV2(
      harness.request,
      harness.service,
      accessorInput,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  assert.equal(configurationAccessorReads, 0);
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 0n,
    assertions: 0n,
    audits: 0n,
    configurations: 0n,
    refs: 0n,
  });
});

test("configuration reopen closes its successful read snapshot with ROLLBACK, never COMMIT", (t) => {
  const transactionActions: string[] = [];
  const harness = createHarness(t, {
    reopenConnectionFactory(databasePath) {
      const database = openFreshReopen(databasePath);
      const exec = database.exec;
      Object.defineProperty(database, "exec", {
        value: function instrumentedExec(this: BetterSqlite3.Database, sql: string) {
          if (sql === "BEGIN" || sql === "ROLLBACK" || sql === "COMMIT") {
            transactionActions.push(sql);
          }
          if (sql === "COMMIT") throw new Error("reopen must never COMMIT");
          return Reflect.apply(exec, this, [sql]);
        },
      });
      return database;
    },
  });
  const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  harness.operations.writer.commitPublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
    prepared.operationHandle,
  );
  harness.operations.reopen.assertAllConfigurationPublicationsExact();
  assert.deepEqual(transactionActions, ["BEGIN", "ROLLBACK"]);
});

test("a post-COMMIT disclosure rejection is corruption, not an unknown COMMIT", (t) => {
  const harness = createHarness(t, { rejectStoredConfigurationFact: true });
  const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  assert.throws(
    () => harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
      prepared.operationHandle,
    ),
    assertWriterError("CORRUPT_STORED_STATE"),
  );
  assert.equal(harness.database.isOpen, true);
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 1n,
    assertions: 1n,
    audits: 1n,
    configurations: 1n,
    refs: 0n,
  });
});

test("configuration commit revalidates current auth and expected Agent row version", (t) => {
  const harness = createHarness(t);
  const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  harness.database.prepare(
    `UPDATE main.web_auth_sessions
        SET status = 'REVOKED',
            row_version = row_version + 1,
            revoked_by_service_principal_id = ?,
            revoked_trace_id = ?,
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
      WHERE auth_session_id = ?`,
  ).run(
    harness.context.servicePrincipalId,
    platformId("trc_", "Q"),
    harness.context.authSessionId,
  );
  assert.throws(
    () => harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
      prepared.operationHandle,
    ),
    assertWriterError("UNAUTHENTICATED"),
  );
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 0n,
    assertions: 0n,
    audits: 0n,
    configurations: 0n,
    refs: 0n,
  });
});

test("configuration resolver performs Tool then Skill reference reads and rejects allowed-Tool gaps before DML", (t) => {
  const toolId = platformId("tmv_", "R");
  const skillId = platformId("skv_", "S");
  const tool = canonicalToolManifestV2({
    name: "custom_tool",
    label: "Custom Tool",
    description: "A retained Tool",
    parameters: { type: "object", properties: {} },
    run: { read: { path: "README.md" } },
  });
  const skill = canonicalSkillVersionV2([{
    path: "SKILL.md",
    mode: 0o444,
    content: new TextEncoder().encode(
      "---\nname: helper\ndescription: Helper skill\nallowed-tools: missing_tool\n---\nBody\n",
    ),
  }]);
  const calls: string[] = [];
  const harness = createHarness(t, {
    configurationFactory: () => exactRecord<AgentConfigurationV1>([
      ["prompt", "Resolve exact assets."],
      ["tools", exactRecord([
        ["builtins", Object.freeze([])],
        ["manifests", Object.freeze([toolId])],
      ])],
      ["skills", Object.freeze([skillId])],
      ["policy", emptyConfiguration().policy],
    ]),
    resolverFactory: (agentId) => exactRecord<RegistryAgentAssetResolverPortV12>([
      ["resolveToolManifestReference", function resolveToolManifestReference(
        orgId: string,
        selectedAgentId: string,
        assetVersionId: string,
      ) {
        assert.equal(orgId, harness.context.orgId);
        assert.equal(selectedAgentId, agentId);
        assert.equal(assetVersionId, toolId);
        calls.push(`tool:${assetVersionId}`);
        return tool;
      }],
      ["resolveSkillVersionReference", function resolveSkillVersionReference(
        orgId: string,
        selectedAgentId: string,
        assetVersionId: string,
      ) {
        assert.equal(orgId, harness.context.orgId);
        assert.equal(selectedAgentId, agentId);
        assert.equal(assetVersionId, skillId);
        calls.push(`skill:${assetVersionId}`);
        return skill;
      }],
    ]),
  });
  assert.throws(
    () => harness.operations.writer.preparePublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
    ),
    assertWriterError("RESOLUTION_REJECTED"),
  );
  assert.deepEqual(calls, [`tool:${toolId}`, `skill:${skillId}`]);
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 0n,
    assertions: 0n,
    audits: 0n,
    configurations: 0n,
    refs: 0n,
  });
});

test("an untrustworthy COMMIT result discards the writer and uses a fresh auth-free classifier", (t) => {
  const harness = createHarness(t);
  const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  harness.database.setAuthorizer((actionCode, firstArgument) => {
    if (actionCode === constants.SQLITE_TRANSACTION && firstArgument === "COMMIT") {
      return constants.SQLITE_DENY;
    }
    return constants.SQLITE_OK;
  });
  assert.throws(
    () => harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
      prepared.operationHandle,
    ),
    assertWriterError("COMMIT_OUTCOME_UNKNOWN"),
  );
  assert.equal(harness.database.isOpen, false, "ambiguous writer must be terminally discarded");
  assert.throws(
    () => harness.operations.writer.preparePublishAgentConfigurationV2(
      harness.request,
      harness.service,
      harness.publication,
    ),
    assertWriterError("UNAVAILABLE"),
  );
});

test("configuration classifier treats one occupied handle id without its exact graph as corruption", (t) => {
  const harness = createHarness(t);
  const firstPrepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
  );
  harness.operations.writer.commitPublishAgentConfigurationV2(
    harness.request,
    harness.service,
    harness.publication,
    firstPrepared.operationHandle,
  );
  const secondPublication = publicationAtRowVersion(harness, "2");
  const secondPrepared = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    secondPublication,
  );
  harness.handlePair.overrideIdentifiers(secondPrepared.operationHandle, {
    traceId: harness.handlePair.recordFor(firstPrepared.operationHandle).traceId,
  });
  assert.throws(
    () => harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      secondPublication,
      secondPrepared.operationHandle,
    ),
    assertWriterError("CORRUPT_STORED_STATE"),
  );
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 1n,
    assertions: 1n,
    audits: 1n,
    configurations: 1n,
    refs: 0n,
  });
});

test("configuration classifier treats four handle ids spliced from distinct complete graphs as corruption", (t) => {
  const harness = createHarness(t);
  const retained: RegistryWriteHandleIssueRequestV12[] = [];
  for (let rowVersion = 1; rowVersion <= 4; rowVersion += 1) {
    const publication = publicationAtRowVersion(harness, rowVersion.toString());
    const prepared = harness.operations.writer.preparePublishAgentConfigurationV2(
      harness.request,
      harness.service,
      publication,
    );
    harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      publication,
      prepared.operationHandle,
    );
    retained.push(harness.handlePair.recordFor(prepared.operationHandle));
  }
  const target = publicationAtRowVersion(harness, "5");
  const preparedTarget = harness.operations.writer.preparePublishAgentConfigurationV2(
    harness.request,
    harness.service,
    target,
  );
  harness.handlePair.overrideIdentifiers(preparedTarget.operationHandle, {
    operationId: retained[0]!.operationId,
    assertionId: retained[1]!.assertionId,
    auditEventId: retained[2]!.auditEventId,
    traceId: retained[3]!.traceId,
  });
  assert.throws(
    () => harness.operations.writer.commitPublishAgentConfigurationV2(
      harness.request,
      harness.service,
      target,
      preparedTarget.operationHandle,
    ),
    assertWriterError("CORRUPT_STORED_STATE"),
  );
  assert.deepEqual(publicationCounts(harness.database), {
    operations: 4n,
    assertions: 4n,
    audits: 4n,
    configurations: 4n,
    refs: 0n,
  });
  assert.deepEqual(harness.database.prepare("PRAGMA foreign_key_check").all(), []);
});
