import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertOrdinaryAdminMutationPurposesV12Schema,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS,
  OrdinaryAdminMutationPurposesV12SchemaError,
} from "./ordinary-admin-mutation-purposes-v12-schema.ts";

const SESSION = ["org-A", "agent-A", "session-A"] as const;
const OTHER_SESSION = ["org-A", "agent-A", "session-B"] as const;
const OPERATION_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const OTHER_OPERATION_ID = "bbbbbbbb-bbbb-4bbb-9bbb-bbbbbbbbbbbb";
const SOURCE_CONFIGURATION_DIGEST = "a".repeat(64);
const SOURCE_BUNDLE_DIGEST = "b".repeat(64);
const TARGET_CONFIGURATION_DIGEST = "c".repeat(64);
const TARGET_BUNDLE_DIGEST = "d".repeat(64);
const ALTERNATE_CONFIGURATION_DIGEST = "e".repeat(64);
const ALTERNATE_BUNDLE_DIGEST = "f".repeat(64);

type Purpose =
  | "CONFIG_RELOAD"
  | "COMPACTION"
  | "RESUME_EVENT"
  | "HIBERNATE"
  | "RESTORE"
  | "ROUTE_REPLACE"
  | "ROUTE_RETIRE";

interface PurposeRow {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly adminOperationId: string;
  readonly purpose: string;
  readonly admissionDeploymentEpoch: number;
  readonly expectedLifecycleState: string;
  readonly expectedRowVersion: number;
  readonly expectedPreviousReconciliationId: string | null;
  readonly configVersion: number;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly routeId: string | null;
  readonly generation: number | null;
  readonly sandboxInstanceId: string | null;
  readonly routeDeploymentEpoch: number | null;
  readonly targetConfigVersion: number | null;
  readonly targetConfigurationDigest: string | null;
  readonly targetResolvedBundleDigest: string | null;
}

function configuredDatabase(options: {
  readonly foreignKeys?: boolean;
  readonly recursiveTriggers?: boolean;
  readonly ignoreChecks?: boolean;
} = {}): DatabaseSync {
  const foreignKeys = options.foreignKeys ?? true;
  const recursiveTriggers = options.recursiveTriggers ?? true;
  const ignoreChecks = options.ignoreChecks ?? false;
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: foreignKeys,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ${foreignKeys ? "ON" : "OFF"};
    PRAGMA recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"};
    PRAGMA ignore_check_constraints = ${ignoreChecks ? "ON" : "OFF"};
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return database;
}

function readFacade(database: DatabaseSync): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
  };
}

function installSchema(
  database: DatabaseSync,
  afterExecute: (sql: string) => void = () => {},
): void {
  const facade: PublicationMutationSql = {
    ...readFacade(database),
    execute(sql: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true, "ordinary-purpose DDL must remain caller-owned");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "ordinary-purpose DDL may not end the transaction");
      afterExecute(sql);
    },
    withSavepoint<Result>(): Result {
      assert.fail("ordinary-purpose installation must not request a savepoint");
    },
  };
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT.install(facade);
}

/** Test-only exact parent interfaces, not final authority-v12 parent schemas. */
function createParentFixtures(database: DatabaseSync): void {
  database.exec(`
    CREATE TABLE platform_authority_state (
      singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
      deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0)
    ) STRICT;

    CREATE TABLE platform_sessions (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      session_id TEXT COLLATE BINARY NOT NULL,
      PRIMARY KEY (org_id, agent_id, session_id)
    ) STRICT, WITHOUT ROWID;

    CREATE TABLE platform_agent_config_versions (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      config_version INTEGER NOT NULL,
      configuration_digest TEXT COLLATE BINARY NOT NULL,
      resolved_bundle_digest TEXT COLLATE BINARY NOT NULL,
      PRIMARY KEY (org_id, agent_id, config_version),
      UNIQUE (
        org_id, agent_id, config_version,
        configuration_digest, resolved_bundle_digest
      )
    ) STRICT, WITHOUT ROWID;

    CREATE TABLE route_generations (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      session_id TEXT COLLATE BINARY NOT NULL,
      route_id TEXT COLLATE BINARY NOT NULL,
      generation INTEGER NOT NULL,
      sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
      deployment_epoch INTEGER NOT NULL,
      config_version INTEGER NOT NULL,
      configuration_digest TEXT COLLATE BINARY NOT NULL,
      resolved_bundle_digest TEXT COLLATE BINARY NOT NULL,
      UNIQUE (
        org_id, agent_id, session_id,
        route_id, generation, sandbox_instance_id, deployment_epoch,
        config_version, configuration_digest, resolved_bundle_digest
      )
    ) STRICT;

    CREATE TABLE platform_session_lifecycle_reconciliations (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      session_id TEXT COLLATE BINARY NOT NULL,
      reconciliation_id TEXT COLLATE BINARY NOT NULL,
      UNIQUE (org_id, agent_id, session_id, reconciliation_id)
    ) STRICT;

    CREATE TABLE mutations (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      session_id TEXT COLLATE BINARY NOT NULL,
      turn_id TEXT COLLATE BINARY NOT NULL UNIQUE,
      UNIQUE (org_id, agent_id, session_id, turn_id)
    ) STRICT;

    CREATE TABLE platform_session_execution (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      session_id TEXT COLLATE BINARY NOT NULL,
      lifecycle_state TEXT COLLATE BINARY NOT NULL,
      current_route_id TEXT COLLATE BINARY,
      current_generation INTEGER,
      admission_state TEXT COLLATE BINARY NOT NULL,
      last_lifecycle_reconciliation_id TEXT COLLATE BINARY,
      current_turn_id TEXT COLLATE BINARY,
      current_admin_operation_id TEXT COLLATE BINARY,
      row_version INTEGER NOT NULL,
      PRIMARY KEY (org_id, agent_id, session_id)
    ) STRICT, WITHOUT ROWID;
  `);
}

function seedParents(database: DatabaseSync): void {
  database.prepare(
    "INSERT INTO platform_authority_state(singleton, deployment_epoch) VALUES (1, 7)",
  ).run();
  const insertSession = database.prepare(
    "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
  );
  insertSession.run(...SESSION);
  insertSession.run(...OTHER_SESSION);
  const insertConfig = database.prepare(`INSERT INTO platform_agent_config_versions(
    org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest
  ) VALUES (?, ?, ?, ?, ?)`);
  insertConfig.run(SESSION[0], SESSION[1], 3, SOURCE_CONFIGURATION_DIGEST, SOURCE_BUNDLE_DIGEST);
  insertConfig.run(SESSION[0], SESSION[1], 4, TARGET_CONFIGURATION_DIGEST, TARGET_BUNDLE_DIGEST);
  insertConfig.run(SESSION[0], SESSION[1], 6, ALTERNATE_CONFIGURATION_DIGEST, ALTERNATE_BUNDLE_DIGEST);
  database.prepare(`INSERT INTO route_generations(
    org_id, agent_id, session_id, route_id, generation,
    sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) VALUES (?, ?, ?, 'route-A', 5, 'sandbox-A', 7, 3, ?, ?)`)
    .run(...SESSION, SOURCE_CONFIGURATION_DIGEST, SOURCE_BUNDLE_DIGEST);
  database.prepare(`INSERT INTO route_generations(
    org_id, agent_id, session_id, route_id, generation,
    sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) VALUES (?, ?, ?, 'route-alternate-C', 6, 'sandbox-alternate-C', 7, 6, ?, ?)`)
    .run(...SESSION, ALTERNATE_CONFIGURATION_DIGEST, ALTERNATE_BUNDLE_DIGEST);
  database.prepare(`INSERT INTO route_generations(
    org_id, agent_id, session_id, route_id, generation,
    sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) VALUES (?, ?, ?, 'route-other-session', 5, 'sandbox-other-session', 7, 3, ?, ?)`)
    .run(...OTHER_SESSION, SOURCE_CONFIGURATION_DIGEST, SOURCE_BUNDLE_DIGEST);
  database.prepare(`INSERT INTO platform_session_lifecycle_reconciliations(
    org_id, agent_id, session_id, reconciliation_id
  ) VALUES (?, ?, ?, 'reconciliation-A')`).run(...SESSION);
}

function defaultRow(overrides: Partial<PurposeRow> = {}): PurposeRow {
  return {
    orgId: SESSION[0],
    agentId: SESSION[1],
    sessionId: SESSION[2],
    adminOperationId: OPERATION_ID,
    purpose: "CONFIG_RELOAD",
    admissionDeploymentEpoch: 7,
    expectedLifecycleState: "HOT",
    expectedRowVersion: 8,
    expectedPreviousReconciliationId: null,
    configVersion: 3,
    configurationDigest: SOURCE_CONFIGURATION_DIGEST,
    resolvedBundleDigest: SOURCE_BUNDLE_DIGEST,
    routeId: null,
    generation: null,
    sandboxInstanceId: null,
    routeDeploymentEpoch: null,
    targetConfigVersion: null,
    targetConfigurationDigest: null,
    targetResolvedBundleDigest: null,
    ...overrides,
  };
}

function insertExecution(database: DatabaseSync, row: PurposeRow, overrides: {
  readonly currentTurnId?: string | null;
  readonly currentAdminOperationId?: string | null;
  readonly lifecycleState?: string;
  readonly rowVersion?: number;
  readonly previousReconciliationId?: string | null;
  readonly admissionState?: string;
  readonly currentRouteId?: string | null;
  readonly currentGeneration?: number | null;
} = {}): void {
  const draining = ["HIBERNATE", "RESTORE", "ROUTE_REPLACE", "ROUTE_RETIRE"].includes(
    row.purpose,
  );
  database.prepare(`INSERT INTO platform_session_execution(
    org_id, agent_id, session_id, lifecycle_state,
    current_route_id, current_generation, admission_state,
    last_lifecycle_reconciliation_id, current_turn_id,
    current_admin_operation_id, row_version
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    row.orgId,
    row.agentId,
    row.sessionId,
    overrides.lifecycleState ?? row.expectedLifecycleState,
    overrides.currentRouteId === undefined ? row.routeId : overrides.currentRouteId,
    overrides.currentGeneration === undefined ? row.generation : overrides.currentGeneration,
    overrides.admissionState ?? (draining ? "DRAINING" : "OPEN"),
    overrides.previousReconciliationId === undefined
      ? row.expectedPreviousReconciliationId
      : overrides.previousReconciliationId,
    overrides.currentTurnId ?? null,
    overrides.currentAdminOperationId ?? row.adminOperationId,
    overrides.rowVersion ?? row.expectedRowVersion,
  );
}

function insertPurpose(database: DatabaseSync, row: PurposeRow): void {
  database.prepare(`INSERT INTO platform_ordinary_admin_mutation_purposes(
    org_id, agent_id, session_id, admin_operation_id, purpose,
    admission_deployment_epoch,
    expected_lifecycle_state, expected_row_version,
    expected_previous_reconciliation_id,
    config_version, configuration_digest, resolved_bundle_digest,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    target_config_version, target_configuration_digest,
    target_resolved_bundle_digest
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
  )`).run(
    row.orgId,
    row.agentId,
    row.sessionId,
    row.adminOperationId,
    row.purpose,
    row.admissionDeploymentEpoch,
    row.expectedLifecycleState,
    row.expectedRowVersion,
    row.expectedPreviousReconciliationId,
    row.configVersion,
    row.configurationDigest,
    row.resolvedBundleDigest,
    row.routeId,
    row.generation,
    row.sandboxInstanceId,
    row.routeDeploymentEpoch,
    row.targetConfigVersion,
    row.targetConfigurationDigest,
    row.targetResolvedBundleDigest,
  );
}

function insertMutation(database: DatabaseSync, row: PurposeRow): void {
  database.prepare(
    "INSERT INTO mutations(org_id, agent_id, session_id, turn_id) VALUES (?, ?, ?, ?)",
  ).run(row.orgId, row.agentId, row.sessionId, row.adminOperationId);
}

function captureFailure(run: () => void): Error {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof Error);
    return error;
  }
  assert.fail("expected SQLite operation to fail");
}

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function ownedSchemaBytes(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
    FROM sqlite_schema
    WHERE sql IS NOT NULL
      AND (
        name COLLATE NOCASE IN (
          'platform_ordinary_admin_mutation_purposes',
          'platform_ordinary_admin_mutation_purposes_birth_exact',
          'platform_ordinary_admin_mutation_purposes_no_replace',
          'platform_ordinary_admin_mutation_purposes_immutable',
          'platform_ordinary_admin_mutation_purposes_retained'
        )
        OR tbl_name COLLATE NOCASE IS
             'platform_ordinary_admin_mutation_purposes' COLLATE NOCASE
      )
    ORDER BY type COLLATE BINARY, name COLLATE BINARY`).all() as Record<string, unknown>[])
    .map((row) => ({ ...row }));
}

function expectedSchemaBytes(): readonly Record<string, unknown>[] {
  return [...ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS]
    .sort((left, right) =>
      binaryCompare(left.type, right.type) || binaryCompare(left.name, right.name)
    )
    .map((object) => ({
      type: object.type,
      name: object.name,
      tbl_name: object.table,
      sql_hex: Buffer.from(object.sql, "utf8").toString("hex").toUpperCase(),
    }));
}

function purposeSnapshot(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT
    hex(CAST(org_id AS BLOB)) AS org_hex,
    hex(CAST(agent_id AS BLOB)) AS agent_hex,
    hex(CAST(session_id AS BLOB)) AS session_hex,
    hex(CAST(admin_operation_id AS BLOB)) AS operation_hex,
    hex(CAST(purpose AS BLOB)) AS purpose_hex,
    admission_deployment_epoch, expected_row_version,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    target_config_version, target_configuration_digest,
    target_resolved_bundle_digest
  FROM platform_ordinary_admin_mutation_purposes
  ORDER BY org_id COLLATE BINARY, agent_id COLLATE BINARY,
           session_id COLLATE BINARY, admin_operation_id COLLATE BINARY`).all() as
    Record<string, unknown>[]).map((row) => ({ ...row }));
}

function beginInstalled(database: DatabaseSync): void {
  createParentFixtures(database);
  database.exec("BEGIN IMMEDIATE");
  installSchema(database);
  seedParents(database);
}

test("fragment owns exactly the frozen five objects in caller-controlled order", () => {
  assert.deepEqual(
    ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map(({ type, name, table }) => ({
      type,
      name,
      table,
    })),
    [
      ["table", "platform_ordinary_admin_mutation_purposes"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_birth_exact"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_no_replace"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_immutable"],
      ["trigger", "platform_ordinary_admin_mutation_purposes_retained"],
    ].map(([type, name]) => ({ type, name, table: "platform_ordinary_admin_mutation_purposes" })),
  );
  assert.equal(Object.isFrozen(ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS), true);
  for (const object of ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS) {
    assert.equal(Object.isFrozen(object), true);
  }

  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    const installed: string[] = [];
    installSchema(database, (sql) => {
      const object = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.find(
        (candidate) => candidate.sql === sql,
      );
      assert.ok(object);
      installed.push(object.name);
    });
    assert.deepEqual(
      installed,
      ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.map(({ name }) => name),
    );
    assertOrdinaryAdminMutationPurposesV12Schema(readFacade(database));
    assert.deepEqual(ownedSchemaBytes(database), expectedSchemaBytes());

    const manifest = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS
      .map(({ sql }) => sql)
      .join("\n");
    assert.equal((manifest.match(/CREATE TABLE/gu) ?? []).length, 1);
    assert.equal((manifest.match(/CREATE TRIGGER/gu) ?? []).length, 4);
    assert.equal((manifest.match(/DEFERRABLE INITIALLY DEFERRED/gu) ?? []).length, 1);
    assert.equal((manifest.match(/FOREIGN KEY/gu) ?? []).length, 6);
    assert.match(manifest, /STRICT, WITHOUT ROWID/u);
    assert.doesNotMatch(
      manifest,
      /CREATE (?:UNIQUE )?INDEX|DEFAULT|GENERATED|AUTOINCREMENT|schema_migrations|expected_route_id/iu,
    );
    database.exec("ROLLBACK");
    assert.deepEqual(ownedSchemaBytes(database), []);
  } finally {
    database.close();
  }
});

test("table freezes the exact 19 columns, sole composite primary key, and no rowid or secondary index", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    const columns = database.prepare(
      "PRAGMA table_xinfo(platform_ordinary_admin_mutation_purposes)",
    ).all() as Array<{
      readonly name: string;
      readonly type: string;
      readonly notnull: number;
      readonly dflt_value: string | null;
      readonly pk: number;
      readonly hidden: number;
    }>;
    assert.deepEqual(
      columns.map(({ name, type, notnull, dflt_value, pk, hidden }) => [
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      ]),
      [
        ["org_id", "TEXT", 1, null, 1, 0],
        ["agent_id", "TEXT", 1, null, 2, 0],
        ["session_id", "TEXT", 1, null, 3, 0],
        ["admin_operation_id", "TEXT", 1, null, 4, 0],
        ["purpose", "TEXT", 1, null, 0, 0],
        ["admission_deployment_epoch", "INTEGER", 1, null, 0, 0],
        ["expected_lifecycle_state", "TEXT", 1, null, 0, 0],
        ["expected_row_version", "INTEGER", 1, null, 0, 0],
        ["expected_previous_reconciliation_id", "TEXT", 0, null, 0, 0],
        ["config_version", "INTEGER", 1, null, 0, 0],
        ["configuration_digest", "TEXT", 1, null, 0, 0],
        ["resolved_bundle_digest", "TEXT", 1, null, 0, 0],
        ["route_id", "TEXT", 0, null, 0, 0],
        ["generation", "INTEGER", 0, null, 0, 0],
        ["sandbox_instance_id", "TEXT", 0, null, 0, 0],
        ["route_deployment_epoch", "INTEGER", 0, null, 0, 0],
        ["target_config_version", "INTEGER", 0, null, 0, 0],
        ["target_configuration_digest", "TEXT", 0, null, 0, 0],
        ["target_resolved_bundle_digest", "TEXT", 0, null, 0, 0],
      ],
    );
    const indexes = database.prepare(
      "PRAGMA index_list(platform_ordinary_admin_mutation_purposes)",
    ).all() as Array<{
      readonly name: string;
      readonly unique: number;
      readonly origin: string;
      readonly partial: number;
    }>;
    assert.equal(indexes.length, 1);
    assert.deepEqual(
      indexes.map(({ unique, origin, partial }) => ({ unique, origin, partial })),
      [{ unique: 1, origin: "pk", partial: 0 }],
    );
    const foreignKeyRows = database.prepare(
      "PRAGMA foreign_key_list(platform_ordinary_admin_mutation_purposes)",
    ).all() as Array<{
      readonly id: number;
      readonly seq: number;
      readonly table: string;
      readonly from: string;
      readonly to: string;
      readonly on_update: string;
      readonly on_delete: string;
      readonly match: string;
    }>;
    const grouped = new Map<number, typeof foreignKeyRows>();
    for (const row of foreignKeyRows) {
      const rows = grouped.get(row.id) ?? [];
      rows.push(row);
      grouped.set(row.id, rows);
      assert.equal(row.on_update, "NO ACTION");
      assert.equal(row.on_delete, "NO ACTION");
      assert.equal(row.match, "NONE");
    }
    assert.equal(grouped.size, 6);
    const foreignKeys = [...grouped.values()].map((rows) => {
      const ordered = [...rows].sort((left, right) => left.seq - right.seq);
      return {
        table: ordered[0]!.table,
        from: ordered.map((row) => row.from).join(","),
        to: ordered.map((row) => row.to).join(","),
      };
    }).sort((left, right) =>
      binaryCompare(left.table, right.table) || binaryCompare(left.from, right.from)
    );
    assert.deepEqual(foreignKeys, [
      {
        table: "mutations",
        from: "org_id,agent_id,session_id,admin_operation_id",
        to: "org_id,agent_id,session_id,turn_id",
      },
      {
        table: "platform_agent_config_versions",
        from: "org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest",
        to: "org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest",
      },
      {
        table: "platform_agent_config_versions",
        from: "org_id,agent_id,target_config_version,target_configuration_digest,target_resolved_bundle_digest",
        to: "org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest",
      },
      {
        table: "platform_session_lifecycle_reconciliations",
        from: "org_id,agent_id,session_id,expected_previous_reconciliation_id",
        to: "org_id,agent_id,session_id,reconciliation_id",
      },
      {
        table: "platform_sessions",
        from: "org_id,agent_id,session_id",
        to: "org_id,agent_id,session_id",
      },
      {
        table: "route_generations",
        from: "org_id,agent_id,session_id,route_id,generation,sandbox_instance_id,route_deployment_epoch,config_version,configuration_digest,resolved_bundle_digest",
        to: "org_id,agent_id,session_id,route_id,generation,sandbox_instance_id,deployment_epoch,config_version,configuration_digest,resolved_bundle_digest",
      },
    ].sort((left, right) =>
      binaryCompare(left.table, right.table) || binaryCompare(left.from, right.from)
    ));
    const tableSql = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS[0]!.sql;
    const deferredRoot = `FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id)
    DEFERRABLE INITIALLY DEFERRED`;
    assert.equal(tableSql.includes(deferredRoot), true);
    assert.doesNotMatch(
      tableSql.replace(deferredRoot, ""),
      /DEFERRABLE|INITIALLY|ON DELETE|ON UPDATE|\bMATCH\b/iu,
    );
    assert.throws(
      () => database.prepare("SELECT rowid FROM platform_ordinary_admin_mutation_purposes").all(),
      /no such column: rowid/iu,
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("caller rollback removes every successful installation prefix", () => {
  for (
    let failAfter = 1;
    failAfter <= ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS.length;
    failAfter += 1
  ) {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      let installed = 0;
      assert.throws(
        () => installSchema(database, () => {
          installed += 1;
          if (installed === failAfter) throw new Error(`injected failure ${failAfter}`);
        }),
        /injected failure/iu,
      );
      assert.equal(ownedSchemaBytes(database).length, failAfter);
      database.exec("ROLLBACK");
      assert.deepEqual(ownedSchemaBytes(database), []);
    } finally {
      database.close();
    }
  }
});

test("exact local assertion rejects missing, altered, extra, case-varied, TEMP, attached, and database-list shadow objects", async (t) => {
  const attacks = [
    {
      name: "missing",
      tamper(database: DatabaseSync) {
        database.exec("DROP TRIGGER platform_ordinary_admin_mutation_purposes_retained");
      },
    },
    {
      name: "altered",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_ordinary_admin_mutation_purposes_immutable;
          CREATE TRIGGER platform_ordinary_admin_mutation_purposes_immutable
          BEFORE UPDATE ON platform_ordinary_admin_mutation_purposes BEGIN SELECT 1; END;
        `);
      },
    },
    {
      name: "extra index",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE INDEX unexpected_ordinary_purpose_index
          ON platform_ordinary_admin_mutation_purposes(purpose)`);
      },
    },
    {
      name: "case varied",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_ordinary_admin_mutation_purposes_retained;
          CREATE TRIGGER PLATFORM_ORDINARY_ADMIN_MUTATION_PURPOSES_RETAINED
          BEFORE DELETE ON platform_ordinary_admin_mutation_purposes
          BEGIN SELECT RAISE(ABORT, 'ordinary Admin mutation purposes are retained'); END;
        `);
      },
    },
    {
      name: "TEMP trigger",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TEMP TRIGGER temp_ordinary_purpose_guard
          BEFORE INSERT ON main.platform_ordinary_admin_mutation_purposes BEGIN SELECT 1; END`);
      },
    },
    {
      name: "TEMP database-list shadow cannot hide an attached schema",
      tamper(database: DatabaseSync) {
        database.exec(`
          ATTACH ':memory:' AS auxiliary;
          CREATE TEMP TABLE pragma_database_list(seq INTEGER, name TEXT, file TEXT);
          INSERT INTO temp.pragma_database_list(seq, name, file)
          VALUES (0, 'main', '/forged/main.sqlite'), (1, 'temp', '');
        `);
      },
    },
    {
      name: "main FTS database-list shadow fails closed before it can hide an attached schema",
      tamper(database: DatabaseSync) {
        database.exec(`
          ATTACH ':memory:' AS auxiliary;
          CREATE VIRTUAL TABLE main.pragma_database_list USING fts5(seq, name, file);
          INSERT INTO main.pragma_database_list(seq, name, file)
          VALUES (0, 'main', '/forged/main.sqlite'), (1, 'temp', '');
        `);
      },
    },
  ] as const;

  for (const attack of attacks) {
    await t.test(attack.name, () => {
      const database = configuredDatabase();
      try {
        database.exec("BEGIN IMMEDIATE");
        installSchema(database);
        attack.tamper(database);
        const failure = captureFailure(() =>
          assertOrdinaryAdminMutationPurposesV12Schema(readFacade(database))
        );
        assert.ok(failure instanceof OrdinaryAdminMutationPurposesV12SchemaError);
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }
});

test("all seven ordinary purposes require the exact OPEN or DRAINING post-CAS PSE state", async (t) => {
  const cases: readonly [Purpose, "OPEN" | "DRAINING"][] = [
    ["CONFIG_RELOAD", "OPEN"],
    ["COMPACTION", "OPEN"],
    ["RESUME_EVENT", "OPEN"],
    ["HIBERNATE", "DRAINING"],
    ["RESTORE", "DRAINING"],
    ["ROUTE_REPLACE", "DRAINING"],
    ["ROUTE_RETIRE", "DRAINING"],
  ];
  for (const [purpose, expectedAdmission] of cases) {
    await t.test(purpose, () => {
      const database = configuredDatabase();
      try {
        beginInstalled(database);
        const row = defaultRow({ purpose });
        insertExecution(database, row, { admissionState: expectedAdmission });
        insertPurpose(database, row);
        insertMutation(database, row);
        assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
        database.exec("COMMIT");
      } finally {
        if (database.isTransaction) database.exec("ROLLBACK");
        database.close();
      }
    });
  }
});

test("complete target C is permitted only for CONFIG_RELOAD and ROUTE_REPLACE", async (t) => {
  const purposes: readonly Purpose[] = [
    "CONFIG_RELOAD",
    "COMPACTION",
    "RESUME_EVENT",
    "HIBERNATE",
    "RESTORE",
    "ROUTE_REPLACE",
    "ROUTE_RETIRE",
  ];
  for (const purpose of purposes) {
    await t.test(purpose, () => {
      const database = configuredDatabase();
      try {
        beginInstalled(database);
        const row = defaultRow({
          purpose,
          targetConfigVersion: 4,
          targetConfigurationDigest: TARGET_CONFIGURATION_DIGEST,
          targetResolvedBundleDigest: TARGET_BUNDLE_DIGEST,
        });
        insertExecution(database, row);
        if (purpose === "CONFIG_RELOAD" || purpose === "ROUTE_REPLACE") {
          insertPurpose(database, row);
          insertMutation(database, row);
          assert.equal(purposeSnapshot(database).length, 1);
          assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
        } else {
          const failure = captureFailure(() => insertPurpose(database, row));
          assert.match(failure.message, /CHECK constraint failed/iu);
          assert.deepEqual(purposeSnapshot(database), []);
        }
      } finally {
        if (database.isTransaction) database.exec("ROLLBACK");
        database.close();
      }
    });
  }
});

test("parent-first succeeds, orphan COMMIT fails, and mutation-first or late attachment fails at birth", () => {
  const successful = configuredDatabase();
  try {
    beginInstalled(successful);
    const row = defaultRow();
    insertExecution(successful, row);
    insertPurpose(successful, row);
    assert.equal(
      successful.prepare(
        "SELECT COUNT(*) AS count FROM platform_ordinary_admin_mutation_purposes",
      ).get()!.count,
      1,
    );
    insertMutation(successful, row);
    assert.deepEqual(successful.prepare("PRAGMA foreign_key_check").all(), []);
    successful.exec("COMMIT");
  } finally {
    if (successful.isTransaction) successful.exec("ROLLBACK");
    successful.close();
  }

  const orphan = configuredDatabase();
  try {
    beginInstalled(orphan);
    const row = defaultRow();
    insertExecution(orphan, row);
    insertPurpose(orphan, row);
    assert.throws(() => orphan.exec("COMMIT"), /FOREIGN KEY constraint failed/iu);
    assert.equal(orphan.isTransaction, true);
  } finally {
    if (orphan.isTransaction) orphan.exec("ROLLBACK");
    orphan.close();
  }

  const wrongSessionRoot = configuredDatabase();
  try {
    beginInstalled(wrongSessionRoot);
    const row = defaultRow();
    insertExecution(wrongSessionRoot, row);
    insertPurpose(wrongSessionRoot, row);
    wrongSessionRoot.prepare(
      "INSERT INTO mutations(org_id, agent_id, session_id, turn_id) VALUES (?, ?, ?, ?)",
    ).run(...OTHER_SESSION, row.adminOperationId);
    assert.throws(
      () => wrongSessionRoot.exec("COMMIT"),
      /FOREIGN KEY constraint failed/iu,
      "a globally matching future root in another Session cannot close the deferred edge",
    );
    assert.equal(wrongSessionRoot.isTransaction, true);
  } finally {
    if (wrongSessionRoot.isTransaction) wrongSessionRoot.exec("ROLLBACK");
    wrongSessionRoot.close();
  }

  for (const mutationSession of [SESSION, OTHER_SESSION] as const) {
    const late = configuredDatabase();
    try {
      beginInstalled(late);
      const row = defaultRow();
      insertExecution(late, row);
      late.prepare(
        "INSERT INTO mutations(org_id, agent_id, session_id, turn_id) VALUES (?, ?, ?, ?)",
      ).run(...mutationSession, row.adminOperationId);
      const failure = captureFailure(() => insertPurpose(late, row));
      assert.match(failure.message, /birth is not exact/iu);
      assert.deepEqual(purposeSnapshot(late), []);
    } finally {
      if (late.isTransaction) late.exec("ROLLBACK");
      late.close();
    }
  }
});

test("a present previous reconciliation round-trips only through its exact same-Session parent", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    const row = defaultRow({ expectedPreviousReconciliationId: "reconciliation-A" });
    insertExecution(database, row);
    insertPurpose(database, row);
    insertMutation(database, row);
    assert.deepEqual(
      { ...database.prepare(`SELECT expected_previous_reconciliation_id
        FROM platform_ordinary_admin_mutation_purposes`).get() },
      { expected_previous_reconciliation_id: "reconciliation-A" },
    );
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("birth guard rejects every mismatched PSE snapshot and current deployment dimension", async (t) => {
  const cases: readonly [string, Partial<Parameters<typeof insertExecution>[2]>, Partial<PurposeRow>][] = [
    ["current Turn present", { currentTurnId: OTHER_OPERATION_ID }, {}],
    ["Admin owner differs", { currentAdminOperationId: OTHER_OPERATION_ID }, {}],
    ["Admin owner differs by case", { currentAdminOperationId: OPERATION_ID.toUpperCase() }, {}],
    ["lifecycle differs", { lifecycleState: "WARM" }, {}],
    ["lifecycle differs by case", { lifecycleState: "hot" }, {}],
    ["row version differs", { rowVersion: 9 }, {}],
    ["previous reconciliation differs", { previousReconciliationId: "reconciliation-A" }, {}],
    ["admission differs", { admissionState: "DRAINING" }, {}],
    ["current route id differs", { currentRouteId: "route-A", currentGeneration: null }, {}],
    ["current generation differs", { currentRouteId: null, currentGeneration: 5 }, {}],
    ["deployment differs", {}, { admissionDeploymentEpoch: 8 }],
  ];
  for (const [name, executionOverrides, rowOverrides] of cases) {
    await t.test(name, () => {
      const database = configuredDatabase();
      try {
        beginInstalled(database);
        const row = defaultRow(rowOverrides);
        insertExecution(database, row, executionOverrides);
        const before = purposeSnapshot(database);
        const failure = captureFailure(() => insertPurpose(database, row));
        assert.match(failure.message, /birth is not exact/iu);
        assert.deepEqual(purposeSnapshot(database), before);
      } finally {
        if (database.isTransaction) database.exec("ROLLBACK");
        database.close();
      }
    });
  }
});

test("route and target tuples are total, BINARY, same-Session, source-C exact, and immediately parented", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    const validRoute = defaultRow({
      routeId: "route-A",
      generation: 5,
      sandboxInstanceId: "sandbox-A",
      routeDeploymentEpoch: 7,
      targetConfigVersion: 4,
      targetConfigurationDigest: TARGET_CONFIGURATION_DIGEST,
      targetResolvedBundleDigest: TARGET_BUNDLE_DIGEST,
    });
    insertExecution(database, validRoute);
    insertPurpose(database, validRoute);
    insertMutation(database, validRoute);
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }

  const badRows: readonly [string, Partial<PurposeRow>, RegExp][] = [
    ["partial route", { routeId: "route-A" }, /CHECK constraint failed/iu],
    ["missing route", {
      routeId: "route-missing",
      generation: 5,
      sandboxInstanceId: "sandbox-A",
      routeDeploymentEpoch: 7,
    }, /FOREIGN KEY constraint failed/iu],
    ["case-varied route", {
      routeId: "ROUTE-A",
      generation: 5,
      sandboxInstanceId: "sandbox-A",
      routeDeploymentEpoch: 7,
    }, /FOREIGN KEY constraint failed/iu],
    ["wrong sandbox", {
      routeId: "route-A",
      generation: 5,
      sandboxInstanceId: "sandbox-B",
      routeDeploymentEpoch: 7,
    }, /FOREIGN KEY constraint failed/iu],
    ["otherwise-valid alternate source C does not match the selected route", {
      routeId: "route-A",
      generation: 5,
      sandboxInstanceId: "sandbox-A",
      routeDeploymentEpoch: 7,
      configVersion: 6,
      configurationDigest: ALTERNATE_CONFIGURATION_DIGEST,
      resolvedBundleDigest: ALTERNATE_BUNDLE_DIGEST,
    }, /FOREIGN KEY constraint failed/iu],
    ["otherwise-valid route in another Session is not a same-Session parent", {
      routeId: "route-other-session",
      generation: 5,
      sandboxInstanceId: "sandbox-other-session",
      routeDeploymentEpoch: 7,
    }, /FOREIGN KEY constraint failed/iu],
    ["partial target", { targetConfigVersion: 4 }, /CHECK constraint failed/iu],
    ["missing target", {
      targetConfigVersion: 9,
      targetConfigurationDigest: TARGET_CONFIGURATION_DIGEST,
      targetResolvedBundleDigest: TARGET_BUNDLE_DIGEST,
    }, /FOREIGN KEY constraint failed/iu],
    ["target on forbidden purpose", {
      purpose: "COMPACTION",
      targetConfigVersion: 4,
      targetConfigurationDigest: TARGET_CONFIGURATION_DIGEST,
      targetResolvedBundleDigest: TARGET_BUNDLE_DIGEST,
    }, /CHECK constraint failed/iu],
  ];
  for (const [name, overrides, expected] of badRows) {
    const candidate = configuredDatabase();
    try {
      beginInstalled(candidate);
      const row = defaultRow(overrides);
      insertExecution(candidate, row);
      const failure = captureFailure(() => insertPurpose(candidate, row));
      assert.match(failure.message, expected, name);
      assert.deepEqual(purposeSnapshot(candidate), [], name);
    } finally {
      if (candidate.isTransaction) candidate.exec("ROLLBACK");
      candidate.close();
    }
  }
});

test("Session, source C, and nullable reconciliation are immediate exact parents", () => {
  const cases: readonly [string, Partial<PurposeRow>][] = [
    ["missing Session", { sessionId: "session-missing" }],
    ["case-varied Session", { orgId: "ORG-A" }],
    ["missing source C", { configVersion: 99 }],
    ["case-varied source digest", { configurationDigest: SOURCE_CONFIGURATION_DIGEST.toUpperCase() }],
    ["missing reconciliation", { expectedPreviousReconciliationId: "reconciliation-missing" }],
  ];
  for (const [name, overrides] of cases) {
    const database = configuredDatabase();
    try {
      beginInstalled(database);
      const row = defaultRow(overrides);
      insertExecution(database, row);
      const failure = captureFailure(() => insertPurpose(database, row));
      assert.match(failure.message, /FOREIGN KEY constraint failed|CHECK constraint failed/iu, name);
      assert.deepEqual(purposeSnapshot(database), [], name);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

test("canonical operation id, closed enums, positive domains, and digest bytes are structural", () => {
  const cases: readonly [string, Partial<PurposeRow>][] = [
    ["uppercase UUID", { adminOperationId: OPERATION_ID.toUpperCase() }],
    ["non-v4 UUID", { adminOperationId: "aaaaaaaa-aaaa-3aaa-8aaa-aaaaaaaaaaaa" }],
    ["unknown purpose", { purpose: "TREE_NAVIGATION" }],
    ["case-varied purpose", { purpose: "config_reload" }],
    ["unknown lifecycle", { expectedLifecycleState: "BROKEN" }],
    ["zero deployment epoch", { admissionDeploymentEpoch: 0 }],
    ["zero row version", { expectedRowVersion: 0 }],
    ["negative row version", { expectedRowVersion: -1 }],
    ["zero config version", { configVersion: 0 }],
    ["short source digest", { configurationDigest: "a".repeat(63) }],
  ];
  for (const [name, overrides] of cases) {
    const database = configuredDatabase();
    try {
      beginInstalled(database);
      const row = defaultRow(overrides);
      insertExecution(database, row);
      const failure = captureFailure(() => insertPurpose(database, row));
      assert.match(failure.message, /CHECK constraint failed|birth is not exact/iu, name);
      assert.deepEqual(purposeSnapshot(database), [], name);
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  }
});

for (const recursiveTriggers of [true, false]) {
  test(`immutable, retained, and all conflict writes preserve exact bytes with recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`, () => {
    const database = configuredDatabase({ recursiveTriggers });
    try {
      beginInstalled(database);
      const row = defaultRow();
      insertExecution(database, row);
      insertPurpose(database, row);
      insertMutation(database, row);
      const before = purposeSnapshot(database);
      const statements: readonly [string, RegExp][] = [
        [
          `UPDATE platform_ordinary_admin_mutation_purposes
             SET purpose = purpose`,
          /immutable/iu,
        ],
        [
          `UPDATE OR REPLACE platform_ordinary_admin_mutation_purposes
             SET purpose = purpose`,
          /immutable/iu,
        ],
        ["DELETE FROM platform_ordinary_admin_mutation_purposes", /retained/iu],
        [
          `REPLACE INTO platform_ordinary_admin_mutation_purposes
           SELECT * FROM platform_ordinary_admin_mutation_purposes`,
          /cannot be replaced/iu,
        ],
        [
          `INSERT OR REPLACE INTO platform_ordinary_admin_mutation_purposes
           SELECT * FROM platform_ordinary_admin_mutation_purposes`,
          /cannot be replaced/iu,
        ],
        [
          `INSERT OR IGNORE INTO platform_ordinary_admin_mutation_purposes
           SELECT * FROM platform_ordinary_admin_mutation_purposes`,
          /cannot be replaced/iu,
        ],
        [
          `INSERT INTO platform_ordinary_admin_mutation_purposes
           SELECT * FROM platform_ordinary_admin_mutation_purposes
           WHERE 1
           ON CONFLICT(org_id, agent_id, session_id, admin_operation_id)
           DO UPDATE SET purpose = excluded.purpose`,
          /cannot be replaced/iu,
        ],
        [
          `INSERT INTO platform_ordinary_admin_mutation_purposes
           SELECT * FROM platform_ordinary_admin_mutation_purposes
           WHERE 1
           ON CONFLICT(org_id, agent_id, session_id, admin_operation_id) DO NOTHING`,
          /cannot be replaced/iu,
        ],
      ];
      for (const [sql, expected] of statements) {
        const failure = captureFailure(() => database.exec(sql));
        assert.match(failure.message, expected);
        assert.deepEqual(purposeSnapshot(database), before);
        assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
      }
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  });
}

test("local seam exposes no marker, writer, root-XOR, typed-parent, or legacy compatibility surface", () => {
  const source = ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS
    .map(({ sql }) => sql)
    .join("\n");
  for (const forbidden of [
    "platform_schema_migrations",
    "TREE_NAVIGATION",
    "SESSION_LAZY_RECOVERY",
    "scope_claim_id",
    "expected_route_id",
    "CREATE VIEW",
    "CREATE INDEX",
  ]) {
    assert.doesNotMatch(source, new RegExp(forbidden, "iu"));
  }
  assert.equal(
    normalizeSqlStructure(ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS[0]!.sql)
      .includes("platform_ordinary_admin_mutation_purposes"),
    true,
  );
});
