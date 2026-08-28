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
  assertSessionExecutionV12Schema,
  SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_OBJECTS,
} from "./session-execution-v12-schema.ts";

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  executeScript(sql: string): void;
  queryOne<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): Row | undefined;
  queryAll<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): readonly Row[];
  begin(): void;
  rollback(): void;
  close(): void;
}

function configureBetter(): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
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
    rollback() {
      database.exec("ROLLBACK");
    },
    close() {
      database.close();
    },
  };
}

function configureNode(): Driver {
  const database = new DatabaseSync(":memory:", {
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
      assert.equal(driver.inTransaction, true);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("Session-execution-v12 installation must not request a savepoint");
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

function explicitSchemaBytes(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(
    `SELECT type, name, tbl_name, hex(sql) AS sql_hex
       FROM sqlite_schema
      WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
      ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
  ).map((row) => ({ ...row }));
}

function manifestSchemaBytes(): readonly Record<string, unknown>[] {
  return [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS]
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

function captureFailure(run: () => void): Error {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof Error);
    return error;
  }
  assert.fail("expected SQLite operation to fail");
}

const PARENT_FIXTURE_SQL = `
CREATE TABLE platform_sessions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id)
) STRICT;

CREATE TABLE route_generations (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL,
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, route_id, generation)
) STRICT;

CREATE TABLE mutations (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  turn_id TEXT COLLATE BINARY NOT NULL,
  UNIQUE (org_id, agent_id, session_id, turn_id)
) STRICT;

CREATE TABLE platform_session_transcript_versions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  transcript_version INTEGER NOT NULL,
  committed_transcript_head TEXT COLLATE BINARY,
  UNIQUE (org_id, agent_id, session_id, transcript_version),
  UNIQUE (
    org_id, agent_id, session_id, transcript_version, committed_transcript_head
  )
) STRICT;

CREATE TABLE platform_session_workspace_versions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  workspace_version INTEGER NOT NULL,
  workspace_manifest_id TEXT COLLATE BINARY,
  UNIQUE (org_id, agent_id, session_id, workspace_version),
  UNIQUE (
    org_id, agent_id, session_id, workspace_version, workspace_manifest_id
  )
) STRICT;

CREATE TABLE platform_session_lifecycle_reconciliations (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  reconciliation_id TEXT COLLATE BINARY NOT NULL,
  UNIQUE (org_id, agent_id, session_id, reconciliation_id)
) STRICT;
`;

const SESSION_KEY = ["org", "agent", "session"] as const;

function insertGenesisParents(driver: Driver): void {
  driver.execute(
    "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
    SESSION_KEY,
  );
  driver.execute(
    `INSERT INTO platform_session_transcript_versions(
      org_id, agent_id, session_id, transcript_version, committed_transcript_head
    ) VALUES (?, ?, ?, 0, NULL)`,
    SESSION_KEY,
  );
  driver.execute(
    `INSERT INTO platform_session_workspace_versions(
      org_id, agent_id, session_id, workspace_version, workspace_manifest_id
    ) VALUES (?, ?, ?, 0, NULL)`,
    SESSION_KEY,
  );
}

function insertFreshExecution(driver: Driver): void {
  driver.execute(
    `INSERT INTO platform_session_execution(
      org_id, agent_id, session_id, lifecycle_state, prepared_route_id,
      current_route_id, current_generation, next_generation, admission_state,
      last_lifecycle_reconciliation_id, current_turn_id, current_admin_operation_id,
      committed_transcript_head, transcript_version, workspace_manifest_id,
      workspace_version, cwd, agent_env_json, row_version, updated_at_ms
    ) VALUES (
      ?, ?, ?, 'NEW', NULL,
      NULL, NULL, 1, 'OPEN',
      NULL, NULL, NULL,
      NULL, 0, NULL,
      0, '/workspace', '{}', 0, ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
    )`,
    SESSION_KEY,
  );
}

function updateChangedExecution(driver: Driver, assignments: string): void {
  driver.execute(
    `UPDATE platform_session_execution
        SET ${assignments},
            row_version = row_version + 1,
            updated_at_ms = max(
              updated_at_ms,
              ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
            )
      WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
    SESSION_KEY,
  );
}

function updateEnvironment(driver: Driver, agentEnvJson: string): void {
  driver.execute(
    `UPDATE platform_session_execution
        SET agent_env_json = ?,
            row_version = row_version + 1,
            updated_at_ms = max(
              updated_at_ms,
              ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
            )
      WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
    [agentEnvJson, ...SESSION_KEY],
  );
}

test("Better and node SQLite install identical five-object PSE bytes and caller rollback removes them", () => {
  const drivers = DRIVER_FACTORIES.map(([, configure]) => configure());
  try {
    const snapshots: Array<readonly Record<string, unknown>[]> = [];
    for (const driver of drivers) {
      driver.begin();
      SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertSessionExecutionV12Schema(readFacade(driver));

      const snapshot = explicitSchemaBytes(driver);
      assert.deepEqual(snapshot, manifestSchemaBytes());
      snapshots.push(snapshot);

      driver.rollback();
      assert.equal(driver.inTransaction, false);
      assert.deepEqual(explicitSchemaBytes(driver), []);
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
  test(`${label} rejects PSE DML when its parent schema is absent`, () => {
    const driver = configure();
    try {
      driver.begin();
      SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertSessionExecutionV12Schema(readFacade(driver));

      const failure = captureFailure(() => insertFreshExecution(driver));
      assert.match(failure.message, /no such table: main\./iu);
      assert.equal(driver.inTransaction, true);
      assert.equal(
        driver.queryOne<{ readonly count: number }>(
          "SELECT COUNT(*) AS count FROM platform_session_execution",
        )?.count,
        0,
      );

      driver.rollback();
      assert.deepEqual(explicitSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} keeps route/proof parents immediate and owner parents deferred`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(PARENT_FIXTURE_SQL);
      SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      insertGenesisParents(driver);
      insertFreshExecution(driver);

      const immediateFailure = captureFailure(() => driver.execute(
        `UPDATE platform_session_execution
            SET lifecycle_state = 'RESTORING',
                prepared_route_id = 'route-missing',
                row_version = row_version + 1,
                updated_at_ms = max(
                  updated_at_ms,
                  ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
                )
          WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        SESSION_KEY,
      ));
      assert.match(immediateFailure.message, /FOREIGN KEY constraint failed/iu);
      assert.equal(driver.inTransaction, true);
      assert.deepEqual(
        {
          ...driver.queryOne(
            `SELECT lifecycle_state, prepared_route_id, row_version
               FROM platform_session_execution
              WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
            SESSION_KEY,
          ),
        },
        { lifecycle_state: "NEW", prepared_route_id: null, row_version: 0 },
      );

      driver.execute(
        `INSERT INTO platform_session_workspace_versions(
          org_id, agent_id, session_id, workspace_version, workspace_manifest_id
        ) VALUES (?, ?, ?, 1, 'manifest-present')`,
        SESSION_KEY,
      );
      const nullablePointerFailure = captureFailure(() => driver.execute(
        `UPDATE platform_session_execution
            SET workspace_version = 1,
                workspace_manifest_id = NULL,
                row_version = row_version + 1,
                updated_at_ms = max(
                  updated_at_ms,
                  ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
                )
          WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        SESSION_KEY,
      ));
      assert.match(nullablePointerFailure.message, /update shape mismatch/iu);
      assert.deepEqual(
        {
          ...driver.queryOne(
            `SELECT workspace_version, workspace_manifest_id, row_version
               FROM platform_session_execution
              WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
            SESSION_KEY,
          ),
        },
        { workspace_version: 0, workspace_manifest_id: null, row_version: 0 },
      );

      driver.execute(
        `UPDATE platform_session_execution
            SET current_turn_id = 'turn-missing',
                row_version = row_version + 1,
                updated_at_ms = max(
                  updated_at_ms,
                  ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL}
                )
          WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        SESSION_KEY,
      );
      assert.equal(driver.inTransaction, true);
      const deferredFailure = captureFailure(() => driver.executeScript("COMMIT"));
      assert.match(deferredFailure.message, /FOREIGN KEY constraint failed/iu);
      assert.equal(driver.inTransaction, true);

      driver.rollback();
      assert.deepEqual(explicitSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} binds exact nullable Transcript and Workspace proofs and rejects version rollback`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(PARENT_FIXTURE_SQL);
      SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      driver.execute(
        "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
        SESSION_KEY,
      );
      driver.execute(
        `INSERT INTO platform_session_transcript_versions(
          org_id, agent_id, session_id, transcript_version, committed_transcript_head
        ) VALUES (?, ?, ?, 0, 'entry-decoy')`,
        SESSION_KEY,
      );
      driver.execute(
        `INSERT INTO platform_session_workspace_versions(
          org_id, agent_id, session_id, workspace_version, workspace_manifest_id
        ) VALUES (?, ?, ?, 0, NULL)`,
        SESSION_KEY,
      );

      const nullableTranscriptFailure = captureFailure(() => insertFreshExecution(driver));
      assert.match(nullableTranscriptFailure.message, /birth shape mismatch/iu);
      assert.equal(
        driver.queryOne<{ readonly count: number }>(
          "SELECT COUNT(*) AS count FROM platform_session_execution",
        )?.count,
        0,
      );

      driver.execute(
        `DELETE FROM platform_session_transcript_versions
          WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        SESSION_KEY,
      );
      driver.execute(
        `INSERT INTO platform_session_transcript_versions(
          org_id, agent_id, session_id, transcript_version, committed_transcript_head
        ) VALUES
          (?, ?, ?, 0, NULL),
          (?, ?, ?, 1, 'entry-one'),
          (?, ?, ?, 2, 'entry-two')`,
        [...SESSION_KEY, ...SESSION_KEY, ...SESSION_KEY],
      );
      driver.execute(
        `INSERT INTO platform_session_workspace_versions(
          org_id, agent_id, session_id, workspace_version, workspace_manifest_id
        ) VALUES
          (?, ?, ?, 1, NULL),
          (?, ?, ?, 2, 'manifest-two')`,
        [...SESSION_KEY, ...SESSION_KEY],
      );
      insertFreshExecution(driver);

      driver.execute(
        `UPDATE platform_session_transcript_versions
            SET committed_transcript_head = 'entry-decoy'
          WHERE org_id = ? AND agent_id = ? AND session_id = ?
            AND transcript_version = 0`,
        SESSION_KEY,
      );
      const beforeParentDrift = {
        ...driver.queryOne(
          `SELECT transcript_version, committed_transcript_head, cwd,
                  row_version, updated_at_ms
             FROM platform_session_execution
            WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
          SESSION_KEY,
        ),
      };
      const parentDriftFailure = captureFailure(() =>
        updateChangedExecution(driver, "cwd = '/workspace/project'")
      );
      assert.match(parentDriftFailure.message, /update shape mismatch/iu);
      assert.equal(driver.inTransaction, true);
      assert.deepEqual(
        {
          ...driver.queryOne(
            `SELECT transcript_version, committed_transcript_head, cwd,
                    row_version, updated_at_ms
               FROM platform_session_execution
              WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
            SESSION_KEY,
          ),
        },
        beforeParentDrift,
      );
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      driver.execute(
        `UPDATE platform_session_transcript_versions
            SET committed_transcript_head = NULL
          WHERE org_id = ? AND agent_id = ? AND session_id = ?
            AND transcript_version = 0`,
        SESSION_KEY,
      );

      updateChangedExecution(
        driver,
        "transcript_version = 1, committed_transcript_head = 'entry-one', workspace_version = 1, workspace_manifest_id = NULL",
      );
      updateChangedExecution(
        driver,
        "transcript_version = 2, committed_transcript_head = 'entry-two', workspace_version = 2, workspace_manifest_id = 'manifest-two'",
      );
      const retained = {
        ...driver.queryOne(
          `SELECT transcript_version, committed_transcript_head,
                  workspace_version, workspace_manifest_id, row_version, updated_at_ms
             FROM platform_session_execution
            WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
          SESSION_KEY,
        ),
      };

      for (const rollbackAssignments of [
        "transcript_version = 1, committed_transcript_head = 'entry-one'",
        "workspace_version = 1, workspace_manifest_id = NULL",
      ]) {
        const rollbackFailure = captureFailure(() =>
          updateChangedExecution(driver, rollbackAssignments)
        );
        assert.match(rollbackFailure.message, /update shape mismatch/iu);
        assert.equal(driver.inTransaction, true);
        assert.deepEqual(
          {
            ...driver.queryOne(
              `SELECT transcript_version, committed_transcript_head,
                      workspace_version, workspace_manifest_id, row_version, updated_at_ms
                 FROM platform_session_execution
                WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
              SESSION_KEY,
            ),
          },
          retained,
        );
      }

      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      driver.rollback();
      assert.deepEqual(explicitSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} accepts same-step database time and applies the structural env backstop without becoming the canonical codec`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(PARENT_FIXTURE_SQL);
      SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertSessionExecutionV12Schema(readFacade(driver));
      insertGenesisParents(driver);

      insertFreshExecution(driver);
      const birth = driver.queryOne<{
        readonly agent_env_json: string;
        readonly row_version: number;
        readonly updated_at_ms: number;
      }>(
        `SELECT agent_env_json, row_version, updated_at_ms
           FROM platform_session_execution
          WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        SESSION_KEY,
      );
      assert.ok(birth);
      assert.equal(birth.agent_env_json, "{}");
      assert.equal(birth.row_version, 0);
      assert.equal(Number.isSafeInteger(birth.updated_at_ms), true);
      assert.equal(birth.updated_at_ms >= 0, true);

      const canonicalEnv =
        '{"A":"upper","_":"underscore","a":"lower","aa":"double","z":"last"}';
      updateEnvironment(driver, canonicalEnv);
      updateEnvironment(driver, '{"A":"\\u000a"}');
      for (const structurallyValidButNoncanonical of [
        '{"z":"last","a":"first"}',
        '{ "A": "space" }',
        '{"A":"\\n"}',
      ]) {
        updateEnvironment(driver, structurallyValidButNoncanonical);
      }
      const accepted = driver.queryOne<{
        readonly agent_env_json: string;
        readonly row_version: number;
        readonly updated_at_ms: number;
      }>(
        `SELECT agent_env_json, row_version, updated_at_ms
           FROM platform_session_execution
          WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
        SESSION_KEY,
      );
      assert.ok(accepted);
      assert.equal(accepted.agent_env_json, '{"A":"\\n"}');
      assert.equal(accepted.row_version, 5);
      assert.equal(accepted.updated_at_ms >= birth.updated_at_ms, true);

      const acceptedSnapshot = { ...accepted };
      for (const rejectedEnv of [
        '{"a":"first","a":"duplicate"}',
        '{"A\\u0000B":"value"}',
        '[]',
      ]) {
        const failure = captureFailure(() => updateEnvironment(driver, rejectedEnv));
        assert.match(
          failure.message,
          /platform Session execution update shape mismatch|constraint failed/iu,
        );
        assert.deepEqual(
          {
            ...driver.queryOne(
              `SELECT agent_env_json, row_version, updated_at_ms
                 FROM platform_session_execution
                WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
              SESSION_KEY,
            ),
          },
          acceptedSnapshot,
        );
      }

      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      driver.rollback();
      assert.deepEqual(explicitSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });
}
