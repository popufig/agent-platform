/**
 * Test-only final-v12 Registry mainline fixture.
 *
 * The fixture installs the real publication/service/identity/Registry/assets/
 * configuration/cross-guard fragments into node:sqlite and seeds the smallest
 * useful authorization context. It is deliberately not a production opener or
 * compatibility surface.
 */
import { DatabaseSync } from "node:sqlite";

import type {
  PublicationBindings,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";
import {
  installRegistryAdminPolicyV12PublicationContribution,
} from "./registry-admin-policy-v12-publication-contribution.ts";

export interface RegistryAdminPolicyV12MainlineTestContext {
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

export interface RegistryAdminPolicyV12MainlineTestFixture {
  readonly database: DatabaseSync;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
}

export interface RegistryAdminPolicyV12MainlineTestDatabase
  extends RegistryAdminPolicyV12MainlineTestFixture {
  readonly databasePath: string;
}

const CONTEXT: RegistryAdminPolicyV12MainlineTestContext = Object.freeze({
  orgId: "org-mainline",
  applicationId: "application-mainline",
  installationId: "ins_AAAAAAAAAAAAAAAAAAAAAA",
  actorId: "act_AAAAAAAAAAAAAAAAAAAAAA",
  authSessionId: "was_AAAAAAAAAAAAAAAAAAAAAA",
  issuer: "https://identity.mainline.test",
  servicePrincipalId: "registry-mainline-test",
  groupSubjectId: "group-mainline",
  roleSubjectId: "role-registry-admin",
});

const INSTALLATION_TRACE_ID = "trc_AAAAAAAAAAAAAAAAAAAAAA";
const ACTOR_TRACE_ID = "trc_BBBBBBBBBBBBBBBBBBBBBB";
const AUTH_SESSION_TRACE_ID = "trc_CCCCCCCCCCCCCCCCCCCCCC";
const GRANT_TRACE_ID = "trc_DDDDDDDDDDDDDDDDDDDDDD";

function createConfiguredDatabase(location: string): DatabaseSync {
  const database = new DatabaseSync(location, {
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
  `);
  return database;
}

function createSqlFacade(database: DatabaseSync): PublicationMutationSql {
  let savepointOrdinal = 0;
  const facade: PublicationMutationSql = {
    execute(sql: string, bindings: PublicationBindings = []): void {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    withSavepoint<Result>(
      _label: string,
      body: (sql: PublicationMutationSql) => Result,
    ): Result {
      const name = `registry_mainline_fixture_${savepointOrdinal}`;
      savepointOrdinal += 1;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(facade);
        database.exec(`RELEASE SAVEPOINT ${name}`);
        return result;
      } catch (cause) {
        try {
          database.exec(`ROLLBACK TO SAVEPOINT ${name}; RELEASE SAVEPOINT ${name}`);
        } catch (rollbackCause) {
          throw new AggregateError(
            [cause, rollbackCause],
            "Registry mainline fixture savepoint cleanup failed",
          );
        }
        throw cause;
      }
    },
  };
  return facade;
}

function seedMainlineContext(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): void {
  database.prepare(
    `INSERT INTO platform_service_principals(service_principal_id)
     VALUES (?)`,
  ).run(context.servicePrincipalId);

  database.prepare(
    `INSERT INTO web_application_installations(
       org_id, application_id, installation_id,
       identity_ingress_key_verifier,
       created_by_service_principal_id, created_trace_id, created_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`,
  ).run(
    context.orgId,
    context.applicationId,
    context.installationId,
    new Uint8Array(32).fill(0x11),
    context.servicePrincipalId,
    INSTALLATION_TRACE_ID,
  );

  database.prepare(
    `INSERT INTO platform_actor_identities(
       org_id, actor_id, issuer, provider_subject_lookup_v2,
       status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (
       ?, ?, ?, ?, 'ACTIVE', 1, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL
     )`,
  ).run(
    context.orgId,
    context.actorId,
    context.issuer,
    new Uint8Array(32).fill(0x22),
    context.servicePrincipalId,
    ACTOR_TRACE_ID,
  );

  const insertSubject = database.prepare(
    `INSERT INTO web_auth_session_subjects(
       org_id, application_id, installation_id, auth_session_id,
       subject_kind, subject_id
     ) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  insertSubject.run(
    context.orgId,
    context.applicationId,
    context.installationId,
    context.authSessionId,
    "GROUP",
    context.groupSubjectId,
  );
  insertSubject.run(
    context.orgId,
    context.applicationId,
    context.installationId,
    context.authSessionId,
    "ROLE",
    context.roleSubjectId,
  );

  database.prepare(
    `INSERT INTO web_auth_sessions(
       org_id, application_id, installation_id, auth_session_id,
       token_digest, csrf_digest, actor_id, issuer,
       provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
       group_subject_count, role_subject_count, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (
       ?, ?, ?, ?, ?, ?, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) - 1000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 600000,
       CAST(unixepoch('subsec') * 1000 AS INTEGER) + 300000,
       1, 1, 'ACTIVE', 1, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL
     )`,
  ).run(
    context.orgId,
    context.applicationId,
    context.installationId,
    context.authSessionId,
    new Uint8Array(32).fill(0x33),
    new Uint8Array(32).fill(0x44),
    context.actorId,
    context.issuer,
    context.servicePrincipalId,
    AUTH_SESSION_TRACE_ID,
  );

  database.prepare(
    `INSERT INTO platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id,
       current_revision
     ) VALUES (?, 'AGENT_CREATE', 'ROLE', ?, ?, 1)`,
  ).run(context.orgId, context.issuer, context.roleSubjectId);

  database.prepare(
    `INSERT INTO platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id,
       changed_by_actor_id, changed_by_actor_assertion_id,
       changed_by_audit_event_id, seeded_by_service_principal_id,
       change_trace_id, changed_at_ms
     ) VALUES (
       ?, 'AGENT_CREATE', 'ROLE', ?, ?, 1, 'ACTIVE', NULL,
       NULL, NULL, NULL, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER)
     )`,
  ).run(
    context.orgId,
    context.issuer,
    context.roleSubjectId,
    context.servicePrincipalId,
    GRANT_TRACE_ID,
  );
}

function initializeMainlineDatabase(database: DatabaseSync): void {
  try {
    database.exec("BEGIN IMMEDIATE");
    const sql = createSqlFacade(database);
    installRegistryAdminPolicyV12PublicationContribution(sql);
    seedMainlineContext(database, CONTEXT);
    const foreignKeyViolations = database.prepare("PRAGMA foreign_key_check").all();
    if (foreignKeyViolations.length !== 0) {
      throw new Error("Registry mainline fixture has foreign-key violations");
    }
    database.exec("COMMIT");
  } catch (cause) {
    try {
      if (database.isTransaction) database.exec("ROLLBACK");
    } finally {
      database.close();
    }
    throw cause;
  }
}

/** Create one committed, caller-owned, in-memory mainline fixture. */
export function createRegistryAdminPolicyV12MainlineTestFixture(): RegistryAdminPolicyV12MainlineTestFixture {
  const database = createConfiguredDatabase(":memory:");
  initializeMainlineDatabase(database);
  return Object.freeze({ database, context: CONTEXT });
}

/**
 * Create the same committed graph at an explicit path so provider tests can
 * open genuinely fresh read-only connections. The caller owns both the open
 * writer connection and removal of the database file.
 */
export function createRegistryAdminPolicyV12MainlineTestDatabase(
  databasePath: string,
): RegistryAdminPolicyV12MainlineTestDatabase {
  if (
    typeof databasePath !== "string" ||
    databasePath.length === 0 ||
    databasePath === ":memory:" ||
    databasePath.includes("\0")
  ) {
    throw new TypeError("mainline test database path must name a persistent SQLite file");
  }
  const database = createConfiguredDatabase(databasePath);
  database.exec("PRAGMA journal_mode = WAL");
  initializeMainlineDatabase(database);
  return Object.freeze({ database, databasePath, context: CONTEXT });
}
