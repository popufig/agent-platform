import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import * as contributionModule from
  "./registry-admin-policy-v12-publication-contribution.ts";
import {
  assertRegistryAdminPolicyV12GlobalSchemaContribution,
  installRegistryAdminPolicyV12PublicationContribution,
  REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS,
  REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS,
} from "./registry-admin-policy-v12-publication-contribution.ts";

const EXPECTED_FRAGMENT_NAMES = Object.freeze([
  "control-plane-publication-catalog-v12",
  "service-principal-namespace-v12-schema",
  "registry-identity-ingress-v12-schema",
  "registry-admin-policy-v12-schema",
  "registry-agent-assets-v12-schema",
  "registry-configuration-c-v12-schema",
  "registry-operations-cross-guards-v12-schema",
]);

const EXPECTED_OBJECT_NAMES = Object.freeze(`
platform_schema_migrations
platform_schema_migrations_no_update
platform_schema_migrations_no_replace
platform_schema_migrations_no_delete
platform_service_principals
platform_service_principals_no_replace
platform_service_principals_immutable
platform_service_principals_retained
web_application_installations
platform_actor_identities
web_auth_session_subjects
web_auth_sessions
web_application_installations_no_replace
web_application_installations_immutable
web_application_installations_retained
platform_actor_identities_no_replace
platform_actor_identities_revoke_only
platform_actor_identities_retained
web_auth_session_subjects_no_replace
web_auth_session_subjects_immutable
web_auth_session_subjects_retained
web_auth_sessions_no_replace
web_auth_sessions_revoke_only
web_auth_sessions_retained
web_auth_sessions_actor_scope
web_auth_sessions_subjects_complete
web_registry_request_key_profiles
web_registry_write_operations
platform_actor_assertions
platform_actor_audit_events
platform_org_admin_action_grants
platform_org_admin_action_grant_revisions
platform_agents
platform_agent_admin_action_grants
platform_agent_admin_action_grant_revisions
web_conversations
web_conversation_revisions
web_conversation_agents
web_conversation_agent_revisions
web_interaction_action_grants
web_interaction_action_grant_revisions
platform_sessions
web_session_bindings
web_session_bindings_conversation_agent_list
web_registry_request_key_profiles_birth_exact
web_registry_request_key_profiles_no_replace
web_registry_request_key_profiles_immutable
web_registry_request_key_profiles_retained
web_registry_write_operations_birth_exact
web_registry_write_operations_complete_exact
web_registry_write_operations_no_replace
web_registry_write_operations_immutable
web_registry_write_operations_retained
platform_actor_assertions_birth_exact
platform_actor_assertions_actor_fact_close_exact
platform_actor_assertions_no_replace
platform_actor_assertions_immutable
platform_actor_assertions_retained
platform_actor_audit_events_birth_exact
platform_actor_audit_events_no_replace
platform_actor_audit_events_immutable
platform_actor_audit_events_retained
platform_org_admin_action_grants_birth_exact
platform_org_admin_action_grants_select_revision_exact
platform_org_admin_action_grants_no_replace
platform_org_admin_action_grants_retained
platform_agent_admin_action_grants_birth_exact
platform_agent_admin_action_grants_select_revision_exact
platform_agent_admin_action_grants_no_replace
platform_agent_admin_action_grants_retained
web_conversations_birth_exact
web_conversations_select_revision_exact
web_conversations_no_replace
web_conversations_retained
web_conversation_agents_birth_exact
web_conversation_agents_select_revision_exact
web_conversation_agents_no_replace
web_conversation_agents_retained
web_interaction_action_grants_birth_exact
web_interaction_action_grants_select_revision_exact
web_interaction_action_grants_no_replace
web_interaction_action_grants_retained
platform_org_admin_action_grant_revisions_birth_exact
platform_org_admin_action_grant_revisions_no_replace
platform_org_admin_action_grant_revisions_immutable
platform_org_admin_action_grant_revisions_retained
platform_agent_admin_action_grant_revisions_birth_exact
platform_agent_admin_action_grant_revisions_no_replace
platform_agent_admin_action_grant_revisions_immutable
platform_agent_admin_action_grant_revisions_retained
web_conversation_revisions_birth_exact
web_conversation_revisions_no_replace
web_conversation_revisions_immutable
web_conversation_revisions_retained
web_conversation_agent_revisions_birth_exact
web_conversation_agent_revisions_no_replace
web_conversation_agent_revisions_immutable
web_conversation_agent_revisions_retained
web_interaction_action_grant_revisions_birth_exact
web_interaction_action_grant_revisions_no_replace
web_interaction_action_grant_revisions_immutable
web_interaction_action_grant_revisions_retained
platform_agents_birth_exact
platform_agents_update_exact
platform_agents_no_replace
platform_agents_retained
platform_sessions_birth_exact
platform_sessions_update_exact
platform_sessions_no_replace
platform_sessions_retained
web_session_bindings_birth_exact
web_session_bindings_no_replace
web_session_bindings_immutable
web_session_bindings_retained
web_session_bindings_session_authority_complete
platform_tool_manifest_version_content
platform_skill_version_files
platform_agent_asset_versions
platform_tool_manifest_version_content_no_replace
platform_tool_manifest_version_content_immutable
platform_tool_manifest_version_content_retained
platform_skill_version_files_no_replace
platform_skill_version_files_immutable
platform_skill_version_files_retained
platform_agent_asset_versions_no_replace
platform_agent_asset_versions_immutable
platform_agent_asset_versions_retained
platform_agent_asset_versions_creator_scope
platform_agent_asset_versions_content_complete
platform_agent_config_asset_refs
platform_agent_config_versions
platform_agent_config_asset_refs_no_replace
platform_agent_config_asset_refs_immutable
platform_agent_config_asset_refs_retained
platform_agent_config_versions_no_replace
platform_agent_config_versions_immutable
platform_agent_config_versions_retained
platform_agent_config_versions_creator_scope
platform_agent_config_versions_references_complete
platform_agent_config_versions_actor_audit_exact
platform_agent_config_versions_publish_agent_current
platform_agent_asset_versions_actor_audit_exact
`.trim().split(/\s+/u));

const EXPECTED_AUTOINDEX_NAMES = Object.freeze(`
sqlite_autoindex_platform_actor_assertions_2
sqlite_autoindex_platform_actor_audit_events_2
sqlite_autoindex_platform_actor_audit_events_3
sqlite_autoindex_platform_actor_identities_2
sqlite_autoindex_platform_agent_admin_action_grant_revisions_2
sqlite_autoindex_platform_agent_admin_action_grant_revisions_3
sqlite_autoindex_platform_agent_admin_action_grant_revisions_4
sqlite_autoindex_platform_agent_asset_versions_2
sqlite_autoindex_platform_agent_asset_versions_3
sqlite_autoindex_platform_agent_asset_versions_4
sqlite_autoindex_platform_agent_asset_versions_5
sqlite_autoindex_platform_agent_asset_versions_6
sqlite_autoindex_platform_agent_config_asset_refs_2
sqlite_autoindex_platform_agent_config_versions_2
sqlite_autoindex_platform_agent_config_versions_3
sqlite_autoindex_platform_agents_2
sqlite_autoindex_platform_agents_3
sqlite_autoindex_platform_org_admin_action_grant_revisions_2
sqlite_autoindex_platform_org_admin_action_grant_revisions_3
sqlite_autoindex_platform_org_admin_action_grant_revisions_4
sqlite_autoindex_platform_sessions_2
sqlite_autoindex_platform_skill_version_files_2
sqlite_autoindex_web_application_installations_2
sqlite_autoindex_web_auth_sessions_2
sqlite_autoindex_web_auth_sessions_3
sqlite_autoindex_web_auth_sessions_4
sqlite_autoindex_web_conversation_agent_revisions_2
sqlite_autoindex_web_conversation_agent_revisions_3
sqlite_autoindex_web_conversation_agent_revisions_4
sqlite_autoindex_web_conversation_revisions_2
sqlite_autoindex_web_conversation_revisions_3
sqlite_autoindex_web_conversation_revisions_4
sqlite_autoindex_web_interaction_action_grant_revisions_2
sqlite_autoindex_web_interaction_action_grant_revisions_3
sqlite_autoindex_web_interaction_action_grant_revisions_4
sqlite_autoindex_web_registry_write_operations_10
sqlite_autoindex_web_registry_write_operations_11
sqlite_autoindex_web_registry_write_operations_12
sqlite_autoindex_web_registry_write_operations_2
sqlite_autoindex_web_registry_write_operations_3
sqlite_autoindex_web_registry_write_operations_4
sqlite_autoindex_web_registry_write_operations_5
sqlite_autoindex_web_registry_write_operations_6
sqlite_autoindex_web_registry_write_operations_7
sqlite_autoindex_web_registry_write_operations_8
sqlite_autoindex_web_registry_write_operations_9
sqlite_autoindex_web_session_bindings_2
`.trim().split(/\s+/u));

function configuredDatabase(): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`PRAGMA foreign_keys = ON;
PRAGMA recursive_triggers = ON;
PRAGMA ignore_check_constraints = OFF;
PRAGMA defer_foreign_keys = OFF;
PRAGMA trusted_schema = OFF;`);
  return database;
}

function facade(
  database: DatabaseSync,
  events: string[] = [],
): PublicationMutationSql {
  let savepointOrdinal = 0;
  const sql: PublicationMutationSql = {
    execute(statement: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true);
      events.push(`write:${statement}`);
      database.prepare(statement).run(...bindings);
      assert.equal(database.isTransaction, true);
    },
    queryOne<Row extends object>(
      statement: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      assert.equal(database.isTransaction, true);
      events.push(`read:${statement}`);
      return database.prepare(statement).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      statement: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      assert.equal(database.isTransaction, true);
      events.push(`read:${statement}`);
      return database.prepare(statement).all(...bindings) as Row[];
    },
    withSavepoint<Result>(
      _label: string,
      body: (nested: PublicationMutationSql) => Result,
    ): Result {
      const name = `registry_contribution_${savepointOrdinal}`;
      savepointOrdinal += 1;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(sql);
        database.exec(`RELEASE ${name}`);
        return result;
      } catch (error) {
        database.exec(`ROLLBACK TO ${name}; RELEASE ${name}`);
        throw error;
      }
    },
  };
  return sql;
}

function readonlyFacade(database: DatabaseSync): PublicationReadSql {
  return Object.freeze({
    queryOne<Row extends object>(
      statement: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return database.prepare(statement).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      statement: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      return database.prepare(statement).all(...bindings) as Row[];
    },
  });
}

function betterFacade(database: BetterSqlite3.Database): PublicationMutationSql {
  let savepointOrdinal = 0;
  const sql: PublicationMutationSql = {
    execute(statement: string, bindings: PublicationBindings = []): void {
      assert.equal(database.inTransaction, true);
      database.prepare(statement).run(...bindings);
      assert.equal(database.inTransaction, true);
    },
    queryOne<Row extends object>(
      statement: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return database.prepare(statement).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      statement: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      return database.prepare(statement).all(...bindings) as Row[];
    },
    withSavepoint<Result>(
      _label: string,
      body: (nested: PublicationMutationSql) => Result,
    ): Result {
      const name = `registry_contribution_better_${savepointOrdinal}`;
      savepointOrdinal += 1;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(sql);
        database.exec(`RELEASE ${name}`);
        return result;
      } catch (error) {
        database.exec(`ROLLBACK TO ${name}; RELEASE ${name}`);
        throw error;
      }
    },
  };
  return sql;
}

function installedDatabase(events: string[] = []): DatabaseSync {
  const database = configuredDatabase();
  database.exec("BEGIN IMMEDIATE");
  try {
    installRegistryAdminPolicyV12PublicationContribution(facade(database, events));
    assert.equal(database.isTransaction, true);
    database.exec("COMMIT");
    return database;
  } catch (error) {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
    throw error;
  }
}

function assertContributionRejected(database: DatabaseSync): void {
  assert.throws(
    () => assertRegistryAdminPolicyV12GlobalSchemaContribution(
      readonlyFacade(database),
    ),
    (error) =>
      error instanceof contributionModule.RegistryAdminPolicyV12PublicationContributionError,
  );
}

test("contribution freezes the exact seven fragments and independent 142-object order", () => {
  assert.equal(Object.isFrozen(REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS), true);
  assert.equal(Object.isFrozen(REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS), true);
  assert.deepEqual(
    REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS.map((fragment) => fragment.name),
    EXPECTED_FRAGMENT_NAMES,
  );
  assert.deepEqual(
    REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS.map((object) => object.name),
    EXPECTED_OBJECT_NAMES,
  );
  assert.deepEqual(
    Object.fromEntries(
      ["table", "index", "trigger", "view"].map((type) => [
        type,
        REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS.filter(
          (object) => object.type === type,
        ).length,
      ]),
    ),
    { table: 28, index: 1, trigger: 113, view: 0 },
  );
  assert.equal(
    REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS.every(Object.isFrozen),
    true,
  );
});

test("installer leaves transaction ownership to the caller and establishes the exact postimage", () => {
  const events: string[] = [];
  const database = installedDatabase(events);
  try {
    assert.equal(database.isTransaction, false);
    assertRegistryAdminPolicyV12GlobalSchemaContribution(readonlyFacade(database));

    const installedNames = database.prepare(
      `SELECT name FROM main.sqlite_schema
        WHERE sql IS NOT NULL
        ORDER BY rowid`,
    ).all().map((row) => row.name);
    assert.deepEqual(installedNames, EXPECTED_OBJECT_NAMES);
    assert.deepEqual(
      database.prepare(
        `SELECT name FROM main.sqlite_schema
          WHERE sql IS NULL
          ORDER BY name COLLATE BINARY`,
      ).all().map((row) => row.name),
      EXPECTED_AUTOINDEX_NAMES,
    );
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM main.platform_schema_migrations",
      ).get()?.count,
      0,
    );
    for (const row of database.prepare(
      `SELECT name FROM main.sqlite_schema
        WHERE type = 'table' AND name NOT GLOB 'sqlite_*'
        ORDER BY name COLLATE BINARY`,
    ).all()) {
      assert.equal(
        database.prepare(`SELECT count(*) AS count FROM main.${row.name}`).get()?.count,
        0,
        `${row.name} must not be seeded by schema contribution installation`,
      );
    }

    const firstCrossGuard = events.findIndex((event) =>
      event.includes("CREATE TRIGGER platform_agent_config_versions_actor_audit_exact"));
    assert.notEqual(firstCrossGuard, -1);
    assert.equal(
      events.slice(0, firstCrossGuard).some((event) => event.startsWith("read:")),
      true,
      "local installation assertions must run before cross-owner guards",
    );
    assert.equal(
      events.slice(firstCrossGuard + 1).some((event) => event.startsWith("read:")),
      true,
      "cross-owner guards must be asserted after installation",
    );
  } finally {
    database.close();
  }
});

test("publisher-driver facade installs and verifies the same 142 plus 47 postimage", () => {
  const database = new BetterSqlite3(":memory:");
  try {
    database.pragma("foreign_keys = ON");
    database.pragma("recursive_triggers = ON");
    database.pragma("ignore_check_constraints = OFF");
    database.pragma("defer_foreign_keys = OFF");
    database.pragma("trusted_schema = OFF");
    const sql = betterFacade(database);
    database.exec("BEGIN IMMEDIATE");
    installRegistryAdminPolicyV12PublicationContribution(sql);
    assert.equal(database.inTransaction, true);
    database.exec("COMMIT");
    assertRegistryAdminPolicyV12GlobalSchemaContribution(sql);
    assert.equal(
      database.prepare<[], { readonly count: number }>(
        "SELECT count(*) AS count FROM main.sqlite_schema WHERE sql IS NOT NULL",
      ).get()?.count,
      142,
    );
    assert.equal(
      database.prepare<[], { readonly count: number }>(
        "SELECT count(*) AS count FROM main.sqlite_schema WHERE sql IS NULL",
      ).get()?.count,
      47,
    );
  } finally {
    database.close();
  }
});

test("installer failure leaves the outer transaction active for caller rollback", () => {
  const database = configuredDatabase();
  try {
    const base = facade(database);
    let writes = 0;
    const injected: PublicationMutationSql = {
      execute(statement: string, bindings: PublicationBindings = []): void {
        base.execute(statement, bindings);
        writes += 1;
        if (writes === 70) throw new Error("injected contribution failure");
      },
      queryOne: base.queryOne.bind(base),
      queryAll: base.queryAll.bind(base),
      withSavepoint: base.withSavepoint.bind(base),
    };
    database.exec("BEGIN IMMEDIATE");
    assert.throws(
      () => installRegistryAdminPolicyV12PublicationContribution(injected),
      /injected contribution failure/u,
    );
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");
    assert.equal(database.isTransaction, false);
    assert.equal(
      database.prepare(
        "SELECT count(*) AS count FROM main.sqlite_schema WHERE sql IS NOT NULL",
      ).get()?.count,
      0,
    );
  } finally {
    database.close();
  }
});

test("global assertion rejects missing, changed, retargeted, case-varied, and extra explicit objects", async (t) => {
  const cases: readonly (readonly [string, (database: DatabaseSync) => void])[] = [
    ["missing", (database) => database.exec("DROP TRIGGER platform_sessions_retained")],
    ["changed SQL", (database) => database.exec(`
      DROP TRIGGER platform_sessions_retained;
      CREATE TRIGGER platform_sessions_retained
      BEFORE DELETE ON platform_sessions BEGIN SELECT RAISE(ABORT, 'changed'); END;
    `)],
    ["retargeted", (database) => database.exec(`
      DROP TRIGGER platform_agent_asset_versions_actor_audit_exact;
      CREATE TRIGGER platform_agent_asset_versions_actor_audit_exact
      BEFORE INSERT ON platform_sessions BEGIN SELECT 1; END;
    `)],
    ["case varied", (database) => database.exec(`
      DROP TRIGGER platform_sessions_retained;
      CREATE TRIGGER PLATFORM_SESSIONS_RETAINED
      BEFORE DELETE ON platform_sessions BEGIN SELECT RAISE(ABORT, 'Registry Sessions are retained'); END;
    `)],
    ["extra", (database) => database.exec(
      "CREATE VIEW unexpected_registry_view AS SELECT 1 AS value",
    )],
  ];
  for (const [name, mutate] of cases) {
    await t.test(name, () => {
      const database = installedDatabase();
      try {
        mutate(database);
        assertContributionRejected(database);
      } finally {
        database.close();
      }
    });
  }
});

test("global assertion closes TEMP, attachments, implied autoindexes, and sqlite_sequence", async (t) => {
  await t.test("TEMP", () => {
    const database = installedDatabase();
    try {
      database.exec("CREATE TEMP TABLE registry_shadow(value INTEGER)");
      assertContributionRejected(database);
    } finally {
      database.close();
    }
  });

  await t.test("attachment", () => {
    const database = installedDatabase();
    try {
      database.exec("ATTACH DATABASE ':memory:' AS auxiliary");
      assertContributionRejected(database);
    } finally {
      database.close();
    }
  });

  await t.test("autoindex omission from the read postimage", () => {
    const database = installedDatabase();
    try {
      const base = readonlyFacade(database);
      const redacted: PublicationReadSql = {
        queryOne<Row extends object>(
          statement: string,
          bindings: PublicationBindings = [],
        ): Row | undefined {
          return base.queryOne<Row>(statement, bindings);
        },
        queryAll<Row extends object>(
          statement: string,
          bindings: PublicationBindings = [],
        ): readonly Row[] {
          const rows = base.queryAll<Row>(statement, bindings);
          return statement.includes("WHERE sql IS NULL") ? rows.slice(1) : rows;
        },
      };
      assert.throws(
        () => assertRegistryAdminPolicyV12GlobalSchemaContribution(redacted),
        contributionModule.RegistryAdminPolicyV12PublicationContributionError,
      );
    } finally {
      database.close();
    }
  });

  await t.test("sqlite_sequence residue", () => {
    const database = installedDatabase();
    try {
      database.exec(`
        CREATE TABLE transient_sequence_owner(id INTEGER PRIMARY KEY AUTOINCREMENT);
        DROP TABLE transient_sequence_owner;
      `);
      assert.notEqual(
        database.prepare(
          "SELECT name FROM main.sqlite_schema WHERE name = 'sqlite_sequence'",
        ).get(),
        undefined,
      );
      assertContributionRejected(database);
    } finally {
      database.close();
    }
  });
});

test("module exports no transaction, marker, seed, path, connection, or publication-plan surface", () => {
  assert.deepEqual(Object.keys(contributionModule).sort(), [
    "REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS",
    "REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS",
    "RegistryAdminPolicyV12PublicationContributionError",
    "assertRegistryAdminPolicyV12GlobalSchemaContribution",
    "installRegistryAdminPolicyV12PublicationContribution",
  ].sort());
  const source = readFileSync(new URL(import.meta.url.replace(/\.test\.ts$/u, ".ts")), "utf8");
  for (const forbidden of [
    /from "node:fs"/u,
    /from "node:sqlite"/u,
    /better-sqlite3/u,
    /\bBEGIN\b/u,
    /\bCOMMIT\b/u,
    /\bROLLBACK\b/u,
    /\bINSERT\b/u,
    /runAtomicPublication/u,
    /prepareControlPlanePublicationConnection/u,
    /writeRegistryMarker/u,
    /writeFinalMarker/u,
    /databasePath/u,
  ]) {
    assert.doesNotMatch(source, forbidden);
  }
});
