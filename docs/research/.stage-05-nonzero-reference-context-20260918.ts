// GENERATED research fixture; source pins and exact edits in fixture-render-20260918.mjs.
import {prepareNonzeroReferenceAssets} from "./.stage-05-nonzero-reference-assets-20260918.ts";
/** Test-only current Stage-3 real R preparation, not the excluded historical Agent/Grant providers. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "../../skeleton/runtime/node_modules/better-sqlite3/lib/index.js";

import type { AgentConfigurationV1 } from "../../skeleton/runtime/src/platform/agent-config-v1.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryAgentConfigurationOperationsFactoryInputV12,
  type RegistryPublishAgentConfigurationInputV12,
} from "../../skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts";
import type { RegistryAgentAssetResolverPortV12 } from "../../skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts";
import {
  installRegistryAdminPolicyV12PublicationContribution,
} from "../../skeleton/runtime/src/platform/registry-admin-policy-v12-publication-contribution.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
} from "../../skeleton/runtime/src/platform/control-plane-publication-kernel.ts";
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
} from "../../skeleton/runtime/src/platform/registry-admin-policy-v12.ts";

// Test-only preparation adapted from the completed Stage-3 deployment-binding-v4-authority
// test, which already consumes the current Stage-2 configuration API and full real R schema.
// This helper does not certify a production opener, request minter or publication provider.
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
  const retainedAssets = prepareNonzeroReferenceAssets(t, {
    database: fixture.database, databasePath, context: fixture.context, agentId,
    request, service, requestAcceptor, serviceAcceptor, handlePair,
  });
  const assetResolverPort = retainedAssets.resolver;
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
    ["configuration", {...emptyConfiguration(),
      tools: {builtins: [], manifests: [retainedAssets.tool.assetVersionId]},
      skills: [retainedAssets.skill.assetVersionId]}],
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
function insert(db: DatabaseSync, table: string, row: Row, clock = false): void {
  const keys = Object.keys(row);
  const values = keys.map(() => "?");
  if (clock) { keys.push("committed_at_ms"); values.push("CAST(unixepoch('subsec') * 1000 AS INTEGER)"); }
  db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${values.join(",")})`).run(...Object.values(row));
}

function seedInteractionContext(h: ReturnType<typeof createHarness>): void {
  const sessionCharacter = "V";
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
    db.exec("COMMIT");
  } catch (cause) { db.exec("ROLLBACK"); throw cause; }
}

import { createRegistrySessionCreateSqliteWriterV12 } from "../../skeleton/runtime/src/platform/registry-admin-policy-v12-session-create-sqlite.ts";
import { createRegistrySessionCreateHandleAuthorityV12 } from "../../skeleton/runtime/src/platform/registry-admin-policy-v12.ts";
import type { RegistrySessionGenesisRequestV12,RegistrySessionGenesisRequestIssuerV12,RegistrySessionGenesisPortV12,RegistryCreateSessionInputV12 } from "../../skeleton/runtime/src/platform/registry-admin-policy-v12.ts";
export async function createB1RealParentContext(t: TestContext, configurationCount: 1 | 2 = 1, sessionCount: 1 | 2 = 1,
  retainConfigurationPublisherForTestOnly = false) {
  assert.equal(configurationCount, 1, "nonzero fixture has one exact nonempty C");
  assert.equal(retainConfigurationPublisherForTestOnly, false, "no zero-reference later publication");
  const h = createHarness(t);
  const preparedConfig=h.operations.writer.preparePublishAgentConfigurationV2(h.request,h.service,h.publication);
  h.operations.writer.commitPublishAgentConfigurationV2(h.request,h.service,h.publication,preparedConfig.operationHandle);
  if(configurationCount===2){
    const current=h.database.prepare("SELECT row_version FROM platform_agents WHERE org_id=? AND agent_id=?").get(h.context.orgId,h.agentId)!;
    const publication=exactRecord<RegistryPublishAgentConfigurationInputV12>([
      ["agentId",h.agentId],["expectedAgentRowVersion",String(current.row_version)],
      ["configuration",{...emptyConfiguration(),prompt:"Second sealed configuration."}],
    ]);
    const prepared=h.operations.writer.preparePublishAgentConfigurationV2(h.request,h.service,publication);
    h.operations.writer.commitPublishAgentConfigurationV2(h.request,h.service,publication,prepared.operationHandle);
  }
  seedInteractionContext(h);
  const databasePath=h.database.prepare("PRAGMA database_list").all().find(row=>row.name==="main")!.file as string;
  let genesis:RegistrySessionGenesisRequestV12|undefined;
  const capability=Object.freeze(Object.create(null) as object),captured=new Error("test-only B1 request captured before Session DML");
  const issuer=exactRecord<RegistrySessionGenesisRequestIssuerV12>([["issue",function(value:RegistrySessionGenesisRequestV12){assert.equal(genesis,undefined);genesis=value;return capability;}]]);
  const port=exactRecord<RegistrySessionGenesisPortV12>([["createSessionGenesis",async function(value:unknown):Promise<never>{assert.equal(value,capability);throw captured;}]]);
  const requestAcceptor=exactRecord<RegistryAuthenticatedRequestAcceptorV12>([["accept",function(value:unknown){assert.equal(value,h.request);return h.request;}]]);
  const serviceAcceptor=exactRecord<RegistryAuthenticatedServiceAcceptorV12>([["accept",function(value:unknown){assert.equal(value,h.service);return h.service;}]]);
  const authority=createRegistrySessionCreateHandleAuthorityV12(new Uint8Array(32).fill(0x5a));
  h.database.prepare(`INSERT INTO web_registry_request_key_profiles(org_id,application_id,installation_id,registry_request_key_verifier,
    created_by_service_principal_id,created_trace_id,created_at_ms)
    VALUES (?,?,?,?,?,?,CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(h.context.orgId,h.context.applicationId,h.context.installationId,
      authority.registryRequestVerifier(h.context.orgId,h.context.applicationId,h.context.installationId),h.context.servicePrincipalId,"trc_"+"Z".repeat(22));
  const writer=createRegistrySessionCreateSqliteWriterV12({openFreshClassifierConnection:()=>openFreshReadOnly(databasePath),requestAcceptor,serviceAcceptor,
    sessionCreateHandleAuthority:authority,sessionGenesisRequestIssuer:issuer,sessionGenesisPort:port});
  const genesisRequests:RegistrySessionGenesisRequestV12[]=[];
  for(let index=0;index<sessionCount;index++){
    genesis=undefined;
    const input=exactRecord<RegistryCreateSessionInputV12>([["conversationId",id("cnv_","U")],["agentId",h.agentId],["title",index===0?"B1 real graph":"B1 real graph "+index]]);
    const prepared=writer.prepareCreateSession(h.request,h.service,input);
    const beforeCommit=h.database.prepare("SELECT CAST(unixepoch('subsec')*1000 AS INTEGER) AS now").get()!.now;
    const acceptedInterval=authority.accept(prepared.operationHandle,input).operation;
    await assert.rejects(writer.commitCreateSession(h.request,h.service,input,prepared.operationHandle),error=>{
      if(error!==captured)t.diagnostic(JSON.stringify({phase:"real Session source before captured genesis",beforeCommit,
        afterCommit:h.database.prepare("SELECT CAST(unixepoch('subsec')*1000 AS INTEGER) AS now").get()!.now,
        issuedAt:acceptedInterval.issuedAtMs,expiresAt:acceptedInterval.expiresAtMs,
        error:error instanceof Error?error.message:String(error)},(_key,value)=>typeof value==='bigint'?value.toString():value));
      return error===captured;
    });
    assert.ok(genesis);genesisRequests.push(genesis);
  }
  assert.equal(new Set(genesisRequests.map(r=>r.sessionId)).size,sessionCount);
  assert.equal(h.database.prepare("SELECT count(*) AS n FROM platform_sessions").get()!.n,0);
  // Private post-admission current-C probes use the actual configured R writer.
  // Default graph creation still closes it here; no production API or raw pointer edit.
  const configurationPublisherForTestOnly = retainConfigurationPublisherForTestOnly ? Object.freeze({
    publishNext() {
      assert.equal(h.database.isTransaction, false);
      const current = h.database.prepare("SELECT row_version FROM platform_agents WHERE org_id=? AND agent_id=?")
        .get(h.context.orgId,h.agentId)!;
      const publication=exactRecord<RegistryPublishAgentConfigurationInputV12>([
        ["agentId",h.agentId],["expectedAgentRowVersion",String(current.row_version)],
        ["configuration",{...emptyConfiguration(),prompt:"Later current configuration for authority fencing."}],
      ]);
      const prepared=h.operations.writer.preparePublishAgentConfigurationV2(h.request,h.service,publication);
      return h.operations.writer.commitPublishAgentConfigurationV2(h.request,h.service,publication,prepared.operationHandle);
    },
    close() { h.operations.lifetime.close(); },
  }) : undefined;
  if (!retainConfigurationPublisherForTestOnly) h.operations.lifetime.close();
  return Object.freeze({databasePath,context:h.context,genesis:genesisRequests[0]!,genesisRequests:Object.freeze(genesisRequests),configurationPublisherForTestOnly});
}
