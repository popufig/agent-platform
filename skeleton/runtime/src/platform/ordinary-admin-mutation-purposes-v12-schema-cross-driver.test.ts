import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertOrdinaryAdminMutationPurposesV12Schema,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT,
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS,
} from "./ordinary-admin-mutation-purposes-v12-schema.ts";

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  executeScript(sql: string): void;
  queryOne<Row extends object>(sql: string, bindings?: PublicationBindings): Row | undefined;
  queryAll<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  begin(): void;
  commit(): void;
  rollback(): void;
  close(): void;
}

function configureBetter(recursiveTriggers = true): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma(`recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"}`);
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  return {
    label: "better-sqlite3",
    get inTransaction() {
      return database.inTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
    },
    executeScript(sql) {
      database.exec(sql);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
    },
    commit() {
      database.exec("COMMIT");
    },
    rollback() {
      database.exec("ROLLBACK");
    },
    close() {
      database.close();
    },
  };
}

function configureNode(recursiveTriggers = true): Driver {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"};
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return {
    label: "node:sqlite",
    get inTransaction() {
      return database.isTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
    },
    executeScript(sql) {
      database.exec(sql);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
    },
    commit() {
      database.exec("COMMIT");
    },
    rollback() {
      database.exec("ROLLBACK");
    },
    close() {
      database.close();
    },
  };
}

const DRIVER_FACTORIES = [
  ["better-sqlite3", configureBetter],
  ["node:sqlite", configureNode],
] as const;

function mutationFacade(driver: Driver): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true, `${driver.label} DDL must stay caller-owned`);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true, `${driver.label} DDL may not end the transaction`);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("ordinary-purpose fragment must not request a savepoint");
    },
  };
}

function readFacade(driver: Driver): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
  };
}

const PARENT_FIXTURES_SQL = `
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
`;

const SESSION = ["org-A", "agent-A", "session-A"] as const;
const OPERATION_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const SOURCE_CONFIGURATION_DIGEST = "a".repeat(64);
const SOURCE_BUNDLE_DIGEST = "b".repeat(64);
const TARGET_CONFIGURATION_DIGEST = "c".repeat(64);
const TARGET_BUNDLE_DIGEST = "d".repeat(64);

interface InsertOverrides {
  readonly configVersion?: number;
  readonly routeId?: string | null;
  readonly generation?: number | null;
  readonly sandboxInstanceId?: string | null;
  readonly routeDeploymentEpoch?: number | null;
  readonly targetConfigVersion?: number | null;
  readonly targetConfigurationDigest?: string | null;
  readonly targetResolvedBundleDigest?: string | null;
}

function seed(driver: Driver, options: {
  readonly routeId?: string | null;
  readonly generation?: number | null;
} = {}): void {
  driver.execute("INSERT INTO platform_authority_state VALUES (1, 7)");
  driver.execute(
    "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
    SESSION,
  );
  driver.execute(`INSERT INTO platform_agent_config_versions(
    org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest
  ) VALUES (?, ?, 3, ?, ?)`, [
    SESSION[0], SESSION[1], SOURCE_CONFIGURATION_DIGEST, SOURCE_BUNDLE_DIGEST,
  ]);
  driver.execute(`INSERT INTO platform_agent_config_versions(
    org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest
  ) VALUES (?, ?, 4, ?, ?)`, [
    SESSION[0], SESSION[1], TARGET_CONFIGURATION_DIGEST, TARGET_BUNDLE_DIGEST,
  ]);
  driver.execute(`INSERT INTO route_generations(
    org_id, agent_id, session_id, route_id, generation,
    sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) VALUES (?, ?, ?, 'route-A', 5, 'sandbox-A', 7, 3, ?, ?)`, [
    ...SESSION, SOURCE_CONFIGURATION_DIGEST, SOURCE_BUNDLE_DIGEST,
  ]);
  driver.execute(`INSERT INTO platform_session_execution(
    org_id, agent_id, session_id, lifecycle_state,
    current_route_id, current_generation, admission_state,
    last_lifecycle_reconciliation_id, current_turn_id,
    current_admin_operation_id, row_version
  ) VALUES (?, ?, ?, 'HOT', ?, ?, 'OPEN', NULL, NULL, ?, 8)`, [
    ...SESSION,
    options.routeId ?? null,
    options.generation ?? null,
    OPERATION_ID,
  ]);
}

function installAndSeed(driver: Driver, options: {
  readonly routeId?: string | null;
  readonly generation?: number | null;
} = {}): void {
  driver.executeScript(PARENT_FIXTURES_SQL);
  driver.begin();
  ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
  assertOrdinaryAdminMutationPurposesV12Schema(readFacade(driver));
  seed(driver, options);
}

function insertPurpose(driver: Driver, overrides: InsertOverrides = {}): void {
  driver.execute(`INSERT INTO platform_ordinary_admin_mutation_purposes(
    org_id, agent_id, session_id, admin_operation_id, purpose,
    admission_deployment_epoch,
    expected_lifecycle_state, expected_row_version,
    expected_previous_reconciliation_id,
    config_version, configuration_digest, resolved_bundle_digest,
    route_id, generation, sandbox_instance_id, route_deployment_epoch,
    target_config_version, target_configuration_digest,
    target_resolved_bundle_digest
  ) VALUES (
    ?, ?, ?, ?, 'CONFIG_RELOAD', 7, 'HOT', 8, NULL,
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
  )`, [
    ...SESSION,
    OPERATION_ID,
    overrides.configVersion ?? 3,
    SOURCE_CONFIGURATION_DIGEST,
    SOURCE_BUNDLE_DIGEST,
    overrides.routeId ?? null,
    overrides.generation ?? null,
    overrides.sandboxInstanceId ?? null,
    overrides.routeDeploymentEpoch ?? null,
    overrides.targetConfigVersion ?? null,
    overrides.targetConfigurationDigest ?? null,
    overrides.targetResolvedBundleDigest ?? null,
  ]);
}

function insertMutation(driver: Driver): void {
  driver.execute(
    "INSERT INTO mutations(org_id, agent_id, session_id, turn_id) VALUES (?, ?, ?, ?)",
    [...SESSION, OPERATION_ID],
  );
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

function schemaBytes(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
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
    ORDER BY type COLLATE BINARY, name COLLATE BINARY`).map((row) => ({ ...row }));
}

function manifestBytes(): readonly Record<string, unknown>[] {
  return [...ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS]
    .sort((left, right) => {
      if (left.type !== right.type) return left.type < right.type ? -1 : 1;
      if (left.name === right.name) return 0;
      return left.name < right.name ? -1 : 1;
    })
    .map((object) => ({
      type: object.type,
      name: object.name,
      tbl_name: object.table,
      sql_hex: Buffer.from(object.sql, "utf8").toString("hex").toUpperCase(),
    }));
}

function rowBytes(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT
    hex(CAST(org_id AS BLOB)) AS org_hex,
    hex(CAST(agent_id AS BLOB)) AS agent_hex,
    hex(CAST(session_id AS BLOB)) AS session_hex,
    hex(CAST(admin_operation_id AS BLOB)) AS operation_hex,
    hex(CAST(purpose AS BLOB)) AS purpose_hex,
    config_version, route_id, generation,
    target_config_version, target_configuration_digest
  FROM platform_ordinary_admin_mutation_purposes`).map((row) => ({ ...row }));
}

test("both SQLite drivers install identical exact five-object bytes and rollback every object", () => {
  const drivers = DRIVER_FACTORIES.map(([, configure]) => configure());
  try {
    const snapshots: Array<readonly Record<string, unknown>[]> = [];
    for (const driver of drivers) {
      driver.begin();
      ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertOrdinaryAdminMutationPurposesV12Schema(readFacade(driver));
      const snapshot = schemaBytes(driver);
      assert.deepEqual(snapshot, manifestBytes());
      snapshots.push(snapshot);
      driver.rollback();
      assert.deepEqual(schemaBytes(driver), []);
    }
    assert.deepEqual(snapshots[0], snapshots[1]);
  } finally {
    for (const driver of drivers) {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  }
});

for (const [label, configure] of DRIVER_FACTORIES) {
  test(`${label} proves parent-first success, orphan-COMMIT failure, and global mutation-first refusal`, () => {
    const parentFirst = configure();
    try {
      installAndSeed(parentFirst);
      insertPurpose(parentFirst);
      insertMutation(parentFirst);
      assert.deepEqual(parentFirst.queryAll("PRAGMA foreign_key_check"), []);
      parentFirst.commit();
      assert.equal(parentFirst.inTransaction, false);
    } finally {
      if (parentFirst.inTransaction) parentFirst.rollback();
      parentFirst.close();
    }

    const orphan = configure();
    try {
      installAndSeed(orphan);
      insertPurpose(orphan);
      const failure = captureFailure(() => orphan.commit());
      assert.match(failure.message, /FOREIGN KEY constraint failed/iu);
      assert.equal(orphan.inTransaction, true);
    } finally {
      if (orphan.inTransaction) orphan.rollback();
      orphan.close();
    }

    const late = configure();
    try {
      installAndSeed(late);
      insertMutation(late);
      const failure = captureFailure(() => insertPurpose(late));
      assert.match(failure.message, /birth is not exact/iu);
      assert.deepEqual(rowBytes(late), []);
    } finally {
      if (late.inTransaction) late.rollback();
      late.close();
    }
  });

  test(`${label} rejects partial nullable tuples and missing immediate parents before root birth can commit`, () => {
    const cases: readonly [string, InsertOverrides, { routeId?: string; generation?: number }][] = [
      ["partial route", { routeId: "route-A" }, { routeId: "route-A" }],
      ["missing route", {
        routeId: "route-missing",
        generation: 5,
        sandboxInstanceId: "sandbox-A",
        routeDeploymentEpoch: 7,
      }, { routeId: "route-missing", generation: 5 }],
      ["missing source C", { configVersion: 99 }, {}],
      ["partial target C", { targetConfigVersion: 4 }, {}],
      ["missing target C", {
        targetConfigVersion: 99,
        targetConfigurationDigest: TARGET_CONFIGURATION_DIGEST,
        targetResolvedBundleDigest: TARGET_BUNDLE_DIGEST,
      }, {}],
    ];
    for (const [name, overrides, execution] of cases) {
      const driver = configure();
      try {
        installAndSeed(driver, execution);
        const failure = captureFailure(() => insertPurpose(driver, overrides));
        assert.match(failure.message, /constraint failed|birth is not exact/iu, name);
        assert.deepEqual(rowBytes(driver), [], name);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    }
  });

  for (const recursiveTriggers of [true, false]) {
    test(`${label} preserves bytes against REPLACE/UPSERT with recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`, () => {
      const driver = configure(recursiveTriggers);
      try {
        installAndSeed(driver);
        insertPurpose(driver);
        insertMutation(driver);
        const before = rowBytes(driver);
        const attacks: readonly [string, RegExp][] = [
          ["UPDATE platform_ordinary_admin_mutation_purposes SET purpose = purpose", /immutable/iu],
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
             SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE 1
             ON CONFLICT(org_id, agent_id, session_id, admin_operation_id)
             DO UPDATE SET purpose = excluded.purpose`,
            /cannot be replaced/iu,
          ],
          [
            `INSERT INTO platform_ordinary_admin_mutation_purposes
             SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE 1
             ON CONFLICT(org_id, agent_id, session_id, admin_operation_id) DO NOTHING`,
            /cannot be replaced/iu,
          ],
        ];
        for (const [sql, expected] of attacks) {
          const failure = captureFailure(() => driver.executeScript(sql));
          assert.match(failure.message, expected);
          assert.deepEqual(rowBytes(driver), before);
          assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
        }
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });
  }

  test(`${label} unsafe PRAGMAs are explicit negative controls for FK and CHECK dependence`, () => {
    const foreignKeysOff = configure();
    try {
      foreignKeysOff.executeScript("PRAGMA foreign_keys = OFF");
      installAndSeed(foreignKeysOff);
      insertPurpose(foreignKeysOff, { configVersion: 99 });
      insertMutation(foreignKeysOff);
      foreignKeysOff.commit();
      assert.equal(rowBytes(foreignKeysOff).length, 1);
    } finally {
      if (foreignKeysOff.inTransaction) foreignKeysOff.rollback();
      foreignKeysOff.close();
    }

    const checksIgnored = configure();
    try {
      checksIgnored.executeScript("PRAGMA ignore_check_constraints = ON");
      installAndSeed(checksIgnored);
      insertPurpose(checksIgnored, { targetConfigVersion: 4 });
      insertMutation(checksIgnored);
      checksIgnored.commit();
      assert.deepEqual(
        { ...checksIgnored.queryOne(`SELECT target_config_version,
          target_configuration_digest, target_resolved_bundle_digest
          FROM platform_ordinary_admin_mutation_purposes`) },
        {
          target_config_version: 4,
          target_configuration_digest: null,
          target_resolved_bundle_digest: null,
        },
      );
    } finally {
      if (checksIgnored.inTransaction) checksIgnored.rollback();
      checksIgnored.close();
    }

    const allForeignKeysDeferred = configure();
    try {
      installAndSeed(allForeignKeysDeferred);
      allForeignKeysDeferred.executeScript("PRAGMA defer_foreign_keys = ON");
      insertPurpose(allForeignKeysDeferred, { configVersion: 99 });
      insertMutation(allForeignKeysDeferred);
      const failure = captureFailure(() => allForeignKeysDeferred.commit());
      assert.match(failure.message, /FOREIGN KEY constraint failed/iu);
      assert.equal(allForeignKeysDeferred.inTransaction, true);
    } finally {
      if (allForeignKeysDeferred.inTransaction) allForeignKeysDeferred.rollback();
      allForeignKeysDeferred.close();
    }
  });
}
