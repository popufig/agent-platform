import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
  PublicationSqlValue,
} from "./control-plane-publication-kernel.ts";
import {
  assertSessionExecutionV12Schema,
  SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL,
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT,
  SESSION_EXECUTION_V12_SCHEMA_LIMITS,
  SESSION_EXECUTION_V12_SCHEMA_OBJECTS,
} from "./session-execution-v12-schema.ts";

const ORG_ID = "org-A";
const AGENT_ID = "agent-A";
const SESSION_ID = "session-A";

function configuredDatabase(foreignKeys = true): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: foreignKeys,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ${foreignKeys ? "ON" : "OFF"};
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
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

function installSchema(database: DatabaseSync, afterExecute: () => void = () => {}): void {
  const facade: PublicationMutationSql = {
    ...readFacade(database),
    execute(sql: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true, "fragment DDL must remain in the outer transaction");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "fragment DDL may not end the outer transaction");
      afterExecute();
    },
    withSavepoint<Result>(): Result {
      assert.fail("the Session-execution fragment must leave savepoints to its caller");
    },
  };
  SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(facade);
}

/** Fixture-only parent shapes; they are not claimed as final authority-v12 DDL. */
function createBehaviorParentFixtures(database: DatabaseSync): void {
  database.exec(`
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
      PRIMARY KEY (org_id, agent_id, session_id, transcript_version),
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
      PRIMARY KEY (org_id, agent_id, session_id, workspace_version),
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
  `);
}

function seedGenesisParents(database: DatabaseSync, sessionId = SESSION_ID): void {
  database.prepare(
    "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
  ).run(ORG_ID, AGENT_ID, sessionId);
  database.prepare(`INSERT INTO platform_session_transcript_versions(
    org_id, agent_id, session_id, transcript_version, committed_transcript_head
  ) VALUES (?, ?, ?, 0, NULL)`).run(ORG_ID, AGENT_ID, sessionId);
  database.prepare(`INSERT INTO platform_session_workspace_versions(
    org_id, agent_id, session_id, workspace_version, workspace_manifest_id
  ) VALUES (?, ?, ?, 0, NULL)`).run(ORG_ID, AGENT_ID, sessionId);
}

interface FreshRow {
  readonly org_id: string;
  readonly agent_id: string;
  readonly session_id: string;
  readonly lifecycle_state: string;
  readonly prepared_route_id: string | null;
  readonly current_route_id: string | null;
  readonly current_generation: number | null;
  readonly next_generation: number;
  readonly admission_state: string;
  readonly last_lifecycle_reconciliation_id: string | null;
  readonly current_turn_id: string | null;
  readonly current_admin_operation_id: string | null;
  readonly committed_transcript_head: string | null;
  readonly transcript_version: number;
  readonly workspace_manifest_id: string | null;
  readonly workspace_version: number;
  readonly cwd: string;
  readonly agent_env_json: string;
  readonly row_version: number;
}

function freshRow(overrides: Partial<FreshRow> = {}): FreshRow {
  return {
    org_id: ORG_ID,
    agent_id: AGENT_ID,
    session_id: SESSION_ID,
    lifecycle_state: "NEW",
    prepared_route_id: null,
    current_route_id: null,
    current_generation: null,
    next_generation: 1,
    admission_state: "OPEN",
    last_lifecycle_reconciliation_id: null,
    current_turn_id: null,
    current_admin_operation_id: null,
    committed_transcript_head: null,
    transcript_version: 0,
    workspace_manifest_id: null,
    workspace_version: 0,
    cwd: "/workspace",
    agent_env_json: "{}",
    row_version: 0,
    ...overrides,
  };
}

const INSERT_COLUMNS = [
  "org_id",
  "agent_id",
  "session_id",
  "lifecycle_state",
  "prepared_route_id",
  "current_route_id",
  "current_generation",
  "next_generation",
  "admission_state",
  "last_lifecycle_reconciliation_id",
  "current_turn_id",
  "current_admin_operation_id",
  "committed_transcript_head",
  "transcript_version",
  "workspace_manifest_id",
  "workspace_version",
  "cwd",
  "agent_env_json",
  "row_version",
] as const;

function insertFresh(
  database: DatabaseSync,
  overrides: Partial<FreshRow> = {},
  explicitTime?: number,
): void {
  const row = freshRow(overrides);
  const bindings: PublicationSqlValue[] = INSERT_COLUMNS.map((column) => row[column]);
  if (explicitTime !== undefined) bindings.push(explicitTime);
  database.prepare(`INSERT INTO platform_session_execution(
    ${INSERT_COLUMNS.join(", ")}, updated_at_ms
  ) VALUES (
    ${INSERT_COLUMNS.map(() => "?").join(", ")},
    ${explicitTime === undefined ? SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL : "?"}
  )`).run(...bindings);
}

function updateChanged(
  database: DatabaseSync,
  assignments: string,
  bindings: readonly PublicationSqlValue[] = [],
  sessionId = SESSION_ID,
): void {
  database.prepare(`UPDATE platform_session_execution
    SET ${assignments},
        row_version = row_version + 1,
        updated_at_ms = max(updated_at_ms, ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})
    WHERE org_id = ? AND agent_id = ? AND session_id = ?`).run(
      ...bindings,
      ORG_ID,
      AGENT_ID,
      sessionId,
    );
}

function withFreshExecution(
  body: (database: DatabaseSync) => void,
  options: { readonly foreignKeys?: boolean } = {},
): void {
  const database = configuredDatabase(options.foreignKeys ?? true);
  try {
    createBehaviorParentFixtures(database);
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    assertSessionExecutionV12Schema(readFacade(database));
    seedGenesisParents(database);
    insertFresh(database);
    database.exec("COMMIT");
    body(database);
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
}

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

test("fragment installs the exact markerless five-object manifest in its caller transaction", () => {
  assert.deepEqual(
    SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map(({ type, name, table }) => ({ type, name, table })),
    [
      { type: "table", name: "platform_session_execution", table: "platform_session_execution" },
      {
        type: "trigger",
        name: "platform_session_execution_birth_shape",
        table: "platform_session_execution",
      },
      {
        type: "trigger",
        name: "platform_session_execution_update_shape",
        table: "platform_session_execution",
      },
      {
        type: "trigger",
        name: "platform_session_execution_no_replace",
        table: "platform_session_execution",
      },
      {
        type: "trigger",
        name: "platform_session_execution_retained",
        table: "platform_session_execution",
      },
    ],
  );

  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    assertSessionExecutionV12Schema(readFacade(database));
    const actual = database.prepare(`SELECT type, name, tbl_name, sql
      FROM sqlite_schema
      WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
      ORDER BY type COLLATE BINARY, name COLLATE BINARY`).all() as Array<{
        readonly type: string;
        readonly name: string;
        readonly tbl_name: string;
        readonly sql: string;
      }>;
    const expected = [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS].sort(
      (left, right) => binaryCompare(left.type, right.type) || binaryCompare(left.name, right.name),
    );
    assert.deepEqual(
      actual.map((object) => ({
        type: object.type,
        name: object.name,
        table: object.tbl_name,
        sql: normalizeSqlStructure(object.sql),
      })),
      expected.map((object) => ({
        type: object.type,
        name: object.name,
        table: object.table,
        sql: normalizeSqlStructure(object.sql),
      })),
    );
    const manifest = SESSION_EXECUTION_V12_SCHEMA_OBJECTS.map((object) => object.sql).join("\n");
    for (const forbidden of [
      "platform_schema_migrations",
      "route_turn_authority",
      "prepared_route_expires_at_ms",
      "current_route_expires_at_ms",
      "running_mutation_id",
      "committed_leaf_id",
      " revision ",
    ]) {
      assert.doesNotMatch(manifest, new RegExp(forbidden, "iu"));
    }
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");
    assert.deepEqual(database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(), []);
  } finally {
    database.close();
  }
});

test("table has the exact 20 columns, no defaults, and the frozen FK timing declarations", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    const columns = database.prepare("PRAGMA table_xinfo(platform_session_execution)").all() as Array<{
      readonly name: string;
      readonly type: string;
      readonly notnull: number;
      readonly dflt_value: string | null;
      readonly pk: number;
      readonly hidden: number;
    }>;
    assert.deepEqual(
      columns.map(({ name, type, notnull, dflt_value, pk, hidden }) => ({
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      })),
      [
        ["org_id", "TEXT", 1, null, 1, 0],
        ["agent_id", "TEXT", 1, null, 2, 0],
        ["session_id", "TEXT", 1, null, 3, 0],
        ["lifecycle_state", "TEXT", 1, null, 0, 0],
        ["prepared_route_id", "TEXT", 0, null, 0, 0],
        ["current_route_id", "TEXT", 0, null, 0, 0],
        ["current_generation", "INTEGER", 0, null, 0, 0],
        ["next_generation", "INTEGER", 1, null, 0, 0],
        ["admission_state", "TEXT", 1, null, 0, 0],
        ["last_lifecycle_reconciliation_id", "TEXT", 0, null, 0, 0],
        ["current_turn_id", "TEXT", 0, null, 0, 0],
        ["current_admin_operation_id", "TEXT", 0, null, 0, 0],
        ["committed_transcript_head", "TEXT", 0, null, 0, 0],
        ["transcript_version", "INTEGER", 1, null, 0, 0],
        ["workspace_manifest_id", "TEXT", 0, null, 0, 0],
        ["workspace_version", "INTEGER", 1, null, 0, 0],
        ["cwd", "TEXT", 1, null, 0, 0],
        ["agent_env_json", "TEXT", 1, null, 0, 0],
        ["row_version", "INTEGER", 1, null, 0, 0],
        ["updated_at_ms", "INTEGER", 1, null, 0, 0],
      ].map(([name, type, notnull, dflt_value, pk, hidden]) => ({
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      })),
    );
    const tableSql = SESSION_EXECUTION_V12_SCHEMA_OBJECTS[0]!.sql;
    assert.equal((tableSql.match(/FOREIGN KEY/gu) ?? []).length, 10);
    assert.equal((tableSql.match(/DEFERRABLE INITIALLY DEFERRED/gu) ?? []).length, 3);
    assert.doesNotMatch(tableSql, /ON DELETE|ON UPDATE|\bMATCH\b|NOT DEFERRABLE/iu);
    assert.equal(
      (tableSql.match(/REFERENCES route_generations/gu) ?? []).length,
      2,
    );
    assert.match(tableSql, /REFERENCES mutations\(org_id, agent_id, session_id, turn_id\)[\s\S]*DEFERRABLE INITIALLY DEFERRED/u);
    const foreignKeys = database.prepare("PRAGMA foreign_key_list(platform_session_execution)").all() as Array<{
      readonly id: number;
      readonly seq: number;
      readonly table: string;
      readonly from: string;
      readonly to: string;
      readonly on_update: string;
      readonly on_delete: string;
      readonly match: string;
    }>;
    const grouped = new Map<number, typeof foreignKeys>();
    for (const foreignKey of foreignKeys) {
      const group = grouped.get(foreignKey.id) ?? [];
      group.push(foreignKey);
      grouped.set(foreignKey.id, group);
      assert.equal(foreignKey.on_update, "NO ACTION");
      assert.equal(foreignKey.on_delete, "NO ACTION");
      assert.equal(foreignKey.match, "NONE");
    }
    const actualForeignKeys = [...grouped.values()].map((entries) => {
      const ordered = [...entries].sort((left, right) => left.seq - right.seq);
      return `${ordered[0]!.table}|${ordered.map((entry) => entry.from).join(",")}|${ordered.map((entry) => entry.to).join(",")}`;
    }).sort();
    assert.deepEqual(actualForeignKeys, [
      "mutations|org_id,agent_id,session_id,current_admin_operation_id|org_id,agent_id,session_id,turn_id",
      "mutations|org_id,agent_id,session_id,current_turn_id|org_id,agent_id,session_id,turn_id",
      "platform_session_lifecycle_reconciliations|org_id,agent_id,session_id,last_lifecycle_reconciliation_id|org_id,agent_id,session_id,reconciliation_id",
      "platform_session_transcript_versions|org_id,agent_id,session_id,transcript_version,committed_transcript_head|org_id,agent_id,session_id,transcript_version,committed_transcript_head",
      "platform_session_transcript_versions|org_id,agent_id,session_id,transcript_version|org_id,agent_id,session_id,transcript_version",
      "platform_session_workspace_versions|org_id,agent_id,session_id,workspace_version,workspace_manifest_id|org_id,agent_id,session_id,workspace_version,workspace_manifest_id",
      "platform_session_workspace_versions|org_id,agent_id,session_id,workspace_version|org_id,agent_id,session_id,workspace_version",
      "platform_sessions|org_id,agent_id,session_id|org_id,agent_id,session_id",
      "route_generations|org_id,agent_id,session_id,current_route_id,current_generation|org_id,agent_id,session_id,route_id,generation",
      "route_generations|org_id,agent_id,session_id,prepared_route_id|org_id,agent_id,session_id,route_id",
    ].sort());
    assert.deepEqual(
      database.prepare("PRAGMA index_list(platform_session_execution)").all().map((row) => ({ ...row })),
      [{ seq: 0, name: "sqlite_autoindex_platform_session_execution_1", unique: 1, origin: "pk", partial: 0 }],
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("caller rollback removes every partially installed fragment prefix", () => {
  for (let failAfter = 1; failAfter <= SESSION_EXECUTION_V12_SCHEMA_OBJECTS.length; failAfter += 1) {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      let executed = 0;
      assert.throws(
        () => installSchema(database, () => {
          executed += 1;
          if (executed === failAfter) throw new Error(`injected failure ${failAfter}`);
        }),
        /injected failure/iu,
      );
      assert.equal(database.isTransaction, true);
      database.exec("ROLLBACK");
      assert.deepEqual(database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(), []);
    } finally {
      database.close();
    }
  }
});

test("exact assertion rejects missing, altered, extra, case-varied, and TEMP-owned objects", async (t) => {
  const tamperCases = [
    {
      name: "missing",
      tamper(database: DatabaseSync) {
        database.exec("DROP TRIGGER platform_session_execution_birth_shape");
      },
    },
    {
      name: "altered SQL",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_session_execution_retained;
          CREATE TRIGGER platform_session_execution_retained
          BEFORE DELETE ON platform_session_execution BEGIN SELECT 1; END;
        `);
      },
    },
    {
      name: "extra attached trigger",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TRIGGER unexpected_session_execution_guard
          BEFORE INSERT ON platform_session_execution BEGIN SELECT 1; END`);
      },
    },
    {
      name: "case-varied name",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_session_execution_retained;
          CREATE TRIGGER PLATFORM_SESSION_EXECUTION_RETAINED
          BEFORE DELETE ON platform_session_execution
          BEGIN SELECT RAISE(ABORT, 'platform Session execution is retained'); END;
        `);
      },
    },
    {
      name: "TEMP table shadow",
      tamper(database: DatabaseSync) {
        database.exec("CREATE TEMP TABLE platform_session_execution(value TEXT)");
      },
    },
    {
      name: "TEMP trigger on owned table",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TEMP TRIGGER temp_session_execution_guard
          BEFORE INSERT ON main.platform_session_execution BEGIN SELECT 1; END`);
      },
    },
  ] as const;

  for (const tamperCase of tamperCases) {
    await t.test(tamperCase.name, () => {
      const database = configuredDatabase();
      try {
        database.exec("BEGIN IMMEDIATE");
        installSchema(database);
        tamperCase.tamper(database);
        assert.throws(
          () => assertSessionExecutionV12Schema(readFacade(database)),
          /Session-execution-v12|TEMP/iu,
        );
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }
});

test("schema can be installed before parents but cannot execute a child INSERT", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    assertSessionExecutionV12Schema(readFacade(database));
    assert.throws(() => insertFresh(database), /no such table|foreign key mismatch/iu);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("immediate Session, route, proof, and Workspace selector dependencies fail in the mutating statement", async (t) => {
  const birthParentCases = [
    {
      name: "product Session",
      session: false,
      transcript: true,
      workspace: true,
      expected: /FOREIGN KEY constraint failed/iu,
    },
    {
      name: "Transcript version and nullable head proof",
      session: true,
      transcript: false,
      workspace: true,
      expected: /birth shape mismatch/iu,
    },
    {
      name: "Workspace version and nullable pointer proof",
      session: true,
      transcript: true,
      workspace: false,
      expected: /birth shape mismatch/iu,
    },
  ] as const;
  for (const parentCase of birthParentCases) {
    await t.test(parentCase.name, () => {
      const database = configuredDatabase();
      try {
        createBehaviorParentFixtures(database);
        database.exec("BEGIN IMMEDIATE");
        installSchema(database);
        if (parentCase.session) {
          database.prepare(
            "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
          ).run(ORG_ID, AGENT_ID, SESSION_ID);
        }
        if (parentCase.transcript) {
          database.prepare(`INSERT INTO platform_session_transcript_versions(
            org_id, agent_id, session_id, transcript_version, committed_transcript_head
          ) VALUES (?, ?, ?, 0, NULL)`).run(ORG_ID, AGENT_ID, SESSION_ID);
        }
        if (parentCase.workspace) {
          database.prepare(`INSERT INTO platform_session_workspace_versions(
            org_id, agent_id, session_id, workspace_version, workspace_manifest_id
          ) VALUES (?, ?, ?, 0, NULL)`).run(ORG_ID, AGENT_ID, SESSION_ID);
        }
        assert.throws(() => insertFresh(database), parentCase.expected);
        assert.equal(database.isTransaction, true);
        assert.equal(
          database.prepare("SELECT COUNT(*) AS count FROM platform_session_execution").get()!.count,
          0,
        );
        database.exec("ROLLBACK");
      } finally {
        if (database.isTransaction) database.exec("ROLLBACK");
        database.close();
      }
    });
  }

  const updateCases: readonly {
    readonly name: string;
    readonly seed?: (database: DatabaseSync) => void;
    readonly assignments: string;
    readonly expected: RegExp;
  }[] = [
    {
      name: "prepared route tuple",
      assignments: "lifecycle_state = 'RESTORING', prepared_route_id = 'route-missing'",
      expected: /FOREIGN KEY constraint failed/iu,
    },
    {
      name: "current route/generation tuple",
      assignments: "lifecycle_state = 'HOT', current_route_id = 'route-missing', current_generation = 1, next_generation = 2",
      expected: /FOREIGN KEY constraint failed/iu,
    },
    {
      name: "Transcript version/head tuple",
      seed(database) {
        database.prepare(`INSERT INTO platform_session_transcript_versions(
          org_id, agent_id, session_id, transcript_version, committed_transcript_head
        ) VALUES (?, ?, ?, 1, 'entry-parent')`).run(ORG_ID, AGENT_ID, SESSION_ID);
      },
      assignments: "transcript_version = 1, committed_transcript_head = 'entry-missing'",
      expected: /update shape mismatch/iu,
    },
    {
      name: "Workspace version proof",
      assignments: "workspace_version = 1, workspace_manifest_id = NULL",
      expected: /update shape mismatch/iu,
    },
    {
      name: "Workspace nullable pointer proof",
      seed(database) {
        database.prepare(`INSERT INTO platform_session_workspace_versions(
          org_id, agent_id, session_id, workspace_version, workspace_manifest_id
        ) VALUES (?, ?, ?, 1, 'manifest-parent')`).run(ORG_ID, AGENT_ID, SESSION_ID);
      },
      assignments: "workspace_version = 1, workspace_manifest_id = 'manifest-missing'",
      expected: /update shape mismatch/iu,
    },
  ];
  for (const updateCase of updateCases) {
    await t.test(updateCase.name, () => {
      withFreshExecution((database) => {
        updateCase.seed?.(database);
        assert.throws(
          () => updateChanged(database, updateCase.assignments),
          updateCase.expected,
        );
        assert.deepEqual(
          {
            ...database.prepare(`SELECT lifecycle_state, transcript_version,
              workspace_version, row_version FROM platform_session_execution`).get()!,
          },
          {
            lifecycle_state: "NEW",
            transcript_version: 0,
            workspace_version: 0,
            row_version: 0,
          },
        );
      });
    });
  }
});

test("fresh birth is exact and derives its timestamp in the INSERT sqlite3_step", () => {
  const database = configuredDatabase();
  try {
    createBehaviorParentFixtures(database);
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    seedGenesisParents(database);
    const before = database.prepare(`SELECT ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL} AS now_ms`).get() as {
      readonly now_ms: number;
    };
    insertFresh(database);
    const after = database.prepare(`SELECT ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL} AS now_ms`).get() as {
      readonly now_ms: number;
    };
    const row = database.prepare("SELECT * FROM platform_session_execution").get() as Record<string, unknown>;
    assert.deepEqual(Object.keys(row), [
      "org_id", "agent_id", "session_id", "lifecycle_state", "prepared_route_id",
      "current_route_id", "current_generation", "next_generation", "admission_state",
      "last_lifecycle_reconciliation_id", "current_turn_id", "current_admin_operation_id",
      "committed_transcript_head", "transcript_version", "workspace_manifest_id", "workspace_version",
      "cwd", "agent_env_json", "row_version", "updated_at_ms",
    ]);
    assert.equal(row.updated_at_ms as number >= before.now_ms, true);
    assert.equal(row.updated_at_ms as number <= after.now_ms, true);
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    assert.deepEqual(
      database.prepare("PRAGMA quick_check").all().map((row) => ({ ...row })),
      [{ quick_check: "ok" }],
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("every caller-overridable birth field is rejected, including caller time", async (t) => {
  const cases: ReadonlyArray<readonly [string, Partial<FreshRow>]> = [
    ["lifecycle", { lifecycle_state: "WARM" }],
    ["prepared route", { prepared_route_id: "route-A" }],
    ["current route", { current_route_id: "route-A", current_generation: 1 }],
    ["next generation", { next_generation: 2 }],
    ["admission", { admission_state: "DRAINING", current_admin_operation_id: "admin-A" }],
    ["reconciliation", { last_lifecycle_reconciliation_id: "reconciliation-A" }],
    ["Turn owner", { current_turn_id: "turn-A" }],
    ["Admin owner", { current_admin_operation_id: "admin-A" }],
    ["Transcript", { committed_transcript_head: "entry-A", transcript_version: 1 }],
    ["Workspace", { workspace_manifest_id: "manifest-A", workspace_version: 1 }],
    ["cwd", { cwd: "/workspace/sub" }],
    ["env", { agent_env_json: "{\"A\":\"1\"}" }],
    ["row version", { row_version: 1 }],
  ];
  for (const [name, overrides] of cases) {
    await t.test(name, () => {
      const database = configuredDatabase(false);
      try {
        createBehaviorParentFixtures(database);
        database.exec("BEGIN IMMEDIATE");
        installSchema(database);
        seedGenesisParents(database);
        assert.throws(() => insertFresh(database, overrides), /birth shape mismatch/iu);
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }

  await t.test("timestamp selected in an earlier statement", () => {
    const database = configuredDatabase(false);
    try {
      createBehaviorParentFixtures(database);
      database.exec("BEGIN IMMEDIATE");
      installSchema(database);
      seedGenesisParents(database);
      assert.throws(() => insertFresh(database, {}, 0), /birth shape mismatch/iu);
      database.exec("ROLLBACK");
    } finally {
      database.close();
    }
  });
});

test("lifecycle pointer matrix, owner shape, version proofs, and generation bounds are structural", () => {
  withFreshExecution((database) => {
    database.prepare(`INSERT INTO route_generations(
      org_id, agent_id, session_id, route_id, generation
    ) VALUES (?, ?, ?, 'route-A', 1)`).run(ORG_ID, AGENT_ID, SESSION_ID);

    updateChanged(database, "lifecycle_state = 'RESTORING', prepared_route_id = 'route-A'");
    updateChanged(database, `lifecycle_state = 'HOT', prepared_route_id = NULL,
      current_route_id = 'route-A', current_generation = 1, next_generation = 2`);
    updateChanged(database, "lifecycle_state = 'CAPTURING'");
    updateChanged(database, `lifecycle_state = 'WARM', current_route_id = NULL,
      current_generation = NULL`);

    for (const sql of [
      "lifecycle_state = 'RESTORING'",
      "lifecycle_state = 'HOT'",
      "admission_state = 'DRAINING'",
      "current_turn_id = 'same', current_admin_operation_id = 'same'",
      "transcript_version = 1",
      "workspace_manifest_id = 'manifest-at-genesis'",
      "next_generation = 0",
    ]) {
      assert.throws(() => updateChanged(database, sql), /constraint failed|update shape mismatch/iu, sql);
    }
  });
});

test("Transcript selector compares its nullable head with the exact same-Session version proof", () => {
  withFreshExecution((database) => {
    database.prepare(`INSERT INTO platform_session_transcript_versions(
      org_id, agent_id, session_id, transcript_version, committed_transcript_head
    ) VALUES
      (?, ?, ?, 1, 'entry-one'),
      (?, ?, ?, 2, 'entry-two')`).run(
      ORG_ID, AGENT_ID, SESSION_ID,
      ORG_ID, AGENT_ID, SESSION_ID,
    );

    updateChanged(
      database,
      "transcript_version = 1, committed_transcript_head = 'entry-one'",
    );
    const beforeWrongHead = {
      ...database.prepare(`SELECT transcript_version, committed_transcript_head,
        row_version, updated_at_ms FROM platform_session_execution`).get()!,
    };
    assert.throws(
      () => updateChanged(
        database,
        "transcript_version = 2, committed_transcript_head = 'entry-wrong'",
      ),
      /update shape mismatch/iu,
    );
    assert.deepEqual(
      {
        ...database.prepare(`SELECT transcript_version, committed_transcript_head,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      },
      beforeWrongHead,
    );

    updateChanged(
      database,
      "transcript_version = 2, committed_transcript_head = 'entry-two'",
    );
    const beforeRollback = {
      ...database.prepare(`SELECT transcript_version, committed_transcript_head,
        row_version, updated_at_ms FROM platform_session_execution`).get()!,
    };
    assert.throws(
      () => updateChanged(
        database,
        "transcript_version = 1, committed_transcript_head = 'entry-one'",
      ),
      /update shape mismatch/iu,
    );
    assert.deepEqual(
      {
        ...database.prepare(`SELECT transcript_version, committed_transcript_head,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      },
      beforeRollback,
    );
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
  });

  const database = configuredDatabase();
  try {
    createBehaviorParentFixtures(database);
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    database.prepare(
      "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
    ).run(ORG_ID, AGENT_ID, SESSION_ID);
    database.prepare(`INSERT INTO platform_session_transcript_versions(
      org_id, agent_id, session_id, transcript_version, committed_transcript_head
    ) VALUES
      (?, ?, ?, 0, 'entry-decoy'),
      (?, ?, 'session-decoy', 0, NULL)`).run(
      ORG_ID, AGENT_ID, SESSION_ID,
      ORG_ID, AGENT_ID,
    );
    database.prepare(`INSERT INTO platform_session_workspace_versions(
      org_id, agent_id, session_id, workspace_version, workspace_manifest_id
    ) VALUES (?, ?, ?, 0, NULL)`).run(ORG_ID, AGENT_ID, SESSION_ID);
    assert.throws(() => insertFresh(database), /birth shape mismatch/iu);
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_session_execution").get()!.count,
      0,
    );
    database.prepare(`DELETE FROM platform_session_transcript_versions
      WHERE org_id = ? AND agent_id = ? AND session_id = ?`).run(
      ORG_ID,
      AGENT_ID,
      SESSION_ID,
    );
    database.prepare(`INSERT INTO platform_session_transcript_versions(
      org_id, agent_id, session_id, transcript_version, committed_transcript_head
    ) VALUES (?, ?, ?, 0, NULL)`).run(ORG_ID, AGENT_ID, SESSION_ID);
    insertFresh(database);
    database.prepare(`UPDATE platform_session_transcript_versions
      SET committed_transcript_head = 'entry-decoy'
      WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = 0`).run(
      ORG_ID,
      AGENT_ID,
      SESSION_ID,
    );
    const beforeParentDrift = {
      ...database.prepare(`SELECT transcript_version, committed_transcript_head, cwd,
        row_version, updated_at_ms FROM platform_session_execution`).get()!,
    };
    assert.throws(
      () => updateChanged(database, "cwd = '/workspace/project'"),
      /update shape mismatch/iu,
    );
    assert.deepEqual(
      {
        ...database.prepare(`SELECT transcript_version, committed_transcript_head, cwd,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      },
      beforeParentDrift,
    );
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    database.exec("ROLLBACK");
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("Workspace selector compares its nullable manifest with the exact same-Session version proof", () => {
  withFreshExecution((database) => {
    database.prepare(`INSERT INTO platform_session_workspace_versions(
      org_id, agent_id, session_id, workspace_version, workspace_manifest_id
    ) VALUES
      (?, ?, ?, 1, NULL),
      (?, ?, ?, 2, 'manifest-present'),
      (?, ?, ?, 3, NULL),
      (?, ?, 'session-decoy', 4, NULL)`).run(
      ORG_ID, AGENT_ID, SESSION_ID,
      ORG_ID, AGENT_ID, SESSION_ID,
      ORG_ID, AGENT_ID, SESSION_ID,
      ORG_ID, AGENT_ID,
    );

    updateChanged(database, "workspace_version = 1, workspace_manifest_id = NULL");
    for (const assignments of [
      "workspace_version = 2, workspace_manifest_id = NULL",
      "workspace_version = 2, workspace_manifest_id = 'manifest-wrong'",
    ]) {
      const before = {
        ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      };
      assert.throws(() => updateChanged(database, assignments), /update shape mismatch/iu);
      assert.deepEqual(
        {
          ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
            row_version, updated_at_ms FROM platform_session_execution`).get()!,
        },
        before,
      );
    }
    updateChanged(
      database,
      "workspace_version = 2, workspace_manifest_id = 'manifest-present'",
    );
    const beforeNullProofMismatch = {
      ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
        row_version, updated_at_ms FROM platform_session_execution`).get()!,
    };
    assert.throws(
      () => updateChanged(
        database,
        "workspace_version = 3, workspace_manifest_id = 'manifest-on-null-proof'",
      ),
      /update shape mismatch/iu,
    );
    assert.deepEqual(
      {
        ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      },
      beforeNullProofMismatch,
    );
    updateChanged(database, "workspace_version = 3, workspace_manifest_id = NULL");

    for (const assignments of [
      "workspace_version = 2, workspace_manifest_id = 'manifest-present'",
      "workspace_version = 4, workspace_manifest_id = NULL",
    ]) {
      const before = {
        ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      };
      assert.throws(() => updateChanged(database, assignments), /update shape mismatch/iu);
      assert.deepEqual(
        {
          ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
            row_version, updated_at_ms FROM platform_session_execution`).get()!,
        },
        before,
      );
    }
    assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
  });

  const database = configuredDatabase();
  try {
    createBehaviorParentFixtures(database);
    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    database.prepare(
      "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
    ).run(ORG_ID, AGENT_ID, SESSION_ID);
    database.prepare(`INSERT INTO platform_session_transcript_versions(
      org_id, agent_id, session_id, transcript_version, committed_transcript_head
    ) VALUES (?, ?, ?, 0, NULL)`).run(ORG_ID, AGENT_ID, SESSION_ID);
    database.prepare(`INSERT INTO platform_session_workspace_versions(
      org_id, agent_id, session_id, workspace_version, workspace_manifest_id
    ) VALUES
      (?, ?, ?, 0, 'manifest-decoy'),
      (?, ?, 'session-decoy', 0, NULL)`).run(
      ORG_ID, AGENT_ID, SESSION_ID,
      ORG_ID, AGENT_ID,
    );
    assert.throws(() => insertFresh(database), /birth shape mismatch/iu);
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_session_execution").get()!.count,
      0,
    );
    database.exec("ROLLBACK");
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("Transcript and Workspace proof selectors reject exact historical version rollback independently", async (t) => {
  await t.test("Transcript", () => {
    withFreshExecution((database) => {
      database.prepare(`INSERT INTO platform_session_transcript_versions(
        org_id, agent_id, session_id, transcript_version, committed_transcript_head
      ) VALUES (?, ?, ?, 1, 'entry-one')`).run(ORG_ID, AGENT_ID, SESSION_ID);
      updateChanged(
        database,
        "transcript_version = 1, committed_transcript_head = 'entry-one'",
      );
      const before = {
        ...database.prepare(`SELECT transcript_version, committed_transcript_head,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      };
      assert.throws(
        () => updateChanged(
          database,
          "transcript_version = 0, committed_transcript_head = NULL",
        ),
        /update shape mismatch/iu,
      );
      assert.deepEqual(
        {
          ...database.prepare(`SELECT transcript_version, committed_transcript_head,
            row_version, updated_at_ms FROM platform_session_execution`).get()!,
        },
        before,
      );
      assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    });
  });

  await t.test("Workspace", () => {
    withFreshExecution((database) => {
      database.prepare(`INSERT INTO platform_session_workspace_versions(
        org_id, agent_id, session_id, workspace_version, workspace_manifest_id
      ) VALUES (?, ?, ?, 1, 'manifest-one')`).run(ORG_ID, AGENT_ID, SESSION_ID);
      updateChanged(
        database,
        "workspace_version = 1, workspace_manifest_id = 'manifest-one'",
      );
      const before = {
        ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
          row_version, updated_at_ms FROM platform_session_execution`).get()!,
      };
      assert.throws(
        () => updateChanged(
          database,
          "workspace_version = 0, workspace_manifest_id = NULL",
        ),
        /update shape mismatch/iu,
      );
      assert.deepEqual(
        {
          ...database.prepare(`SELECT workspace_version, workspace_manifest_id,
            row_version, updated_at_ms FROM platform_session_execution`).get()!,
        },
        before,
      );
      assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
    });
  });
});

test("row_version is the only CAS and database time is audit-only", () => {
  withFreshExecution((database) => {
    updateChanged(database, "cwd = '/workspace/project'");
    const changed = database.prepare(`SELECT cwd, row_version, updated_at_ms
      FROM platform_session_execution`).get() as {
        readonly cwd: string;
        readonly row_version: number;
        readonly updated_at_ms: number;
      };
    assert.equal(changed.cwd, "/workspace/project");
    assert.equal(changed.row_version, 1);

    database.prepare(`UPDATE platform_session_execution
      SET cwd = cwd, row_version = row_version, updated_at_ms = updated_at_ms`).run();
    assert.deepEqual(
      { ...database.prepare("SELECT row_version, updated_at_ms FROM platform_session_execution").get()! },
      { row_version: 1, updated_at_ms: changed.updated_at_ms },
    );

    for (const statement of [
      "UPDATE platform_session_execution SET row_version = row_version + 1",
      "UPDATE platform_session_execution SET updated_at_ms = updated_at_ms + 1",
      "UPDATE platform_session_execution SET cwd = '/workspace/other'",
      "UPDATE platform_session_execution SET cwd = '/workspace/other', row_version = row_version + 2, updated_at_ms = max(updated_at_ms, " + SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL + ")",
      "UPDATE platform_session_execution SET cwd = '/workspace/other', row_version = row_version + 1, updated_at_ms = 0",
      "UPDATE platform_session_execution SET session_id = 'session-B'",
    ]) {
      assert.throws(
        () => database.prepare(statement).run(),
        /update shape mismatch|constraint failed/iu,
        statement,
      );
    }

    updateChanged(database, "next_generation = next_generation + 9");
    assert.deepEqual(
      { ...database.prepare("SELECT next_generation, row_version FROM platform_session_execution").get()! },
      { next_generation: 10, row_version: 2 },
    );
    assert.throws(
      () => updateChanged(database, "next_generation = next_generation - 1"),
      /update shape mismatch/iu,
    );
  });
});

test("every independently writable payload dimension and coupled proof selector participates in the one-row CAS", async (t) => {
  interface PayloadCase {
    readonly name: string;
    readonly setup?: (database: DatabaseSync) => void;
    readonly assignments: string;
    readonly bindings?: readonly PublicationSqlValue[];
  }
  const hotSetup = (database: DatabaseSync): void => {
    updateChanged(
      database,
      "lifecycle_state = 'HOT', current_route_id = 'route-A', current_generation = 1, next_generation = 3",
    );
  };
  const restoringSetup = (database: DatabaseSync): void => {
    updateChanged(database, "lifecycle_state = 'RESTORING', prepared_route_id = 'route-A'");
  };
  const cases: readonly PayloadCase[] = [
    { name: "lifecycle_state", assignments: "lifecycle_state = 'COLD'" },
    {
      name: "prepared_route_id",
      setup: restoringSetup,
      assignments: "prepared_route_id = 'route-B'",
    },
    { name: "current_route_id", setup: hotSetup, assignments: "current_route_id = 'route-B'" },
    { name: "current_generation", setup: hotSetup, assignments: "current_generation = 2" },
    { name: "next_generation", assignments: "next_generation = 2" },
    {
      name: "admission_state",
      setup(database) {
        updateChanged(
          database,
          "admission_state = 'DRAINING', current_admin_operation_id = 'admin-A'",
        );
      },
      assignments: "admission_state = 'OPEN'",
    },
    {
      name: "last_lifecycle_reconciliation_id",
      setup: restoringSetup,
      assignments: "lifecycle_state = 'FAILED', prepared_route_id = NULL, last_lifecycle_reconciliation_id = 'reconciliation-A'",
    },
    { name: "current_turn_id", assignments: "current_turn_id = 'turn-A'" },
    {
      name: "current_admin_operation_id",
      assignments: "current_admin_operation_id = 'admin-A'",
    },
    {
      name: "committed_transcript_head",
      setup(database) {
        database.prepare(`INSERT INTO platform_session_transcript_versions(
          org_id, agent_id, session_id, transcript_version, committed_transcript_head
        ) VALUES (?, ?, ?, 1, 'entry-A')`).run(ORG_ID, AGENT_ID, SESSION_ID);
      },
      assignments: "transcript_version = 1, committed_transcript_head = 'entry-A'",
    },
    {
      name: "transcript_version",
      setup(database) {
        database.prepare(`INSERT INTO platform_session_transcript_versions(
          org_id, agent_id, session_id, transcript_version, committed_transcript_head
        ) VALUES
          (?, ?, ?, 1, 'entry-A'),
          (?, ?, ?, 2, 'entry-A')`).run(
          ORG_ID, AGENT_ID, SESSION_ID,
          ORG_ID, AGENT_ID, SESSION_ID,
        );
        updateChanged(
          database,
          "transcript_version = 1, committed_transcript_head = 'entry-A'",
        );
      },
      assignments: "transcript_version = 2",
    },
    {
      name: "Workspace selector tuple",
      setup(database) {
        database.prepare(`INSERT INTO platform_session_workspace_versions(
          org_id, agent_id, session_id, workspace_version, workspace_manifest_id
        ) VALUES (?, ?, ?, 1, 'manifest-A')`).run(ORG_ID, AGENT_ID, SESSION_ID);
      },
      assignments: "workspace_version = 1, workspace_manifest_id = 'manifest-A'",
    },
    { name: "cwd", assignments: "cwd = '/workspace/project'" },
    {
      name: "agent_env_json",
      assignments: "agent_env_json = ?",
      bindings: ['{"A":"1"}'],
    },
  ];

  for (const payloadCase of cases) {
    await t.test(payloadCase.name, () => {
      withFreshExecution((database) => {
        payloadCase.setup?.(database);
        const before = database.prepare(`SELECT row_version, updated_at_ms
          FROM platform_session_execution`).get() as {
            readonly row_version: number;
            readonly updated_at_ms: number;
          };
        assert.throws(
          () => database.prepare(`UPDATE platform_session_execution
            SET ${payloadCase.assignments}
            WHERE org_id = ? AND agent_id = ? AND session_id = ?`).run(
              ...(payloadCase.bindings ?? []),
              ORG_ID,
              AGENT_ID,
              SESSION_ID,
            ),
          /update shape mismatch/iu,
        );
        updateChanged(database, payloadCase.assignments, payloadCase.bindings ?? []);
        const after = database.prepare(`SELECT row_version, updated_at_ms
          FROM platform_session_execution`).get() as {
            readonly row_version: number;
            readonly updated_at_ms: number;
          };
        assert.equal(after.row_version, before.row_version + 1);
        assert.equal(after.updated_at_ms >= before.updated_at_ms, true);
      }, { foreignKeys: false });
    });
  }
});

test("FAILED reconciliation selector changes exactly at each boundary and is deferred", () => {
  withFreshExecution((database) => {
    database.prepare(`INSERT INTO route_generations(
      org_id, agent_id, session_id, route_id, generation
    ) VALUES (?, ?, ?, 'route-A', 1)`).run(ORG_ID, AGENT_ID, SESSION_ID);
    updateChanged(database, "lifecycle_state = 'RESTORING', prepared_route_id = 'route-A'");

    assert.throws(
      () => updateChanged(
        database,
        "lifecycle_state = 'FAILED', prepared_route_id = NULL, last_lifecycle_reconciliation_id = NULL",
      ),
      /constraint failed|update shape mismatch/iu,
    );
    database.exec("BEGIN IMMEDIATE");
    updateChanged(
      database,
      "lifecycle_state = 'FAILED', prepared_route_id = NULL, last_lifecycle_reconciliation_id = 'reconciliation-enter'",
    );
    database.prepare(`INSERT INTO platform_session_lifecycle_reconciliations(
      org_id, agent_id, session_id, reconciliation_id
    ) VALUES (?, ?, ?, 'reconciliation-enter')`).run(ORG_ID, AGENT_ID, SESSION_ID);
    database.exec("COMMIT");

    assert.throws(
      () => updateChanged(
        database,
        "lifecycle_state = 'RESTORING', prepared_route_id = 'route-A', last_lifecycle_reconciliation_id = NULL",
      ),
      /update shape mismatch/iu,
    );
    assert.throws(
      () => updateChanged(
        database,
        "lifecycle_state = 'COLD', last_lifecycle_reconciliation_id = 'reconciliation-exit'",
      ),
      /update shape mismatch/iu,
    );
    database.exec("BEGIN IMMEDIATE");
    updateChanged(
      database,
      "lifecycle_state = 'RESTORING', prepared_route_id = 'route-A', last_lifecycle_reconciliation_id = 'reconciliation-exit'",
    );
    assert.throws(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/iu);
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");

    database.exec("BEGIN IMMEDIATE");
    updateChanged(
      database,
      "lifecycle_state = 'RESTORING', prepared_route_id = 'route-A', last_lifecycle_reconciliation_id = 'reconciliation-exit'",
    );
    database.prepare(`INSERT INTO platform_session_lifecycle_reconciliations(
      org_id, agent_id, session_id, reconciliation_id
    ) VALUES (?, ?, ?, 'reconciliation-exit')`).run(ORG_ID, AGENT_ID, SESSION_ID);
    database.exec("COMMIT");
    assert.deepEqual(
      { ...database.prepare(`SELECT lifecycle_state, last_lifecycle_reconciliation_id, row_version
        FROM platform_session_execution`).get()! },
      {
        lifecycle_state: "RESTORING",
        last_lifecycle_reconciliation_id: "reconciliation-exit",
        row_version: 3,
      },
    );
  });
});

test("Turn and Admin owner FKs are exact and deferred until COMMIT", () => {
  withFreshExecution((database) => {
    for (const assignments of [
      "current_turn_id = 'turn-missing'",
      "current_admin_operation_id = 'admin-missing'",
    ]) {
      database.exec("BEGIN IMMEDIATE");
      updateChanged(database, assignments);
      assert.throws(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/iu);
      assert.equal(database.isTransaction, true);
      database.exec("ROLLBACK");
    }

    database.exec("BEGIN IMMEDIATE");
    updateChanged(database, "current_turn_id = 'turn-A'");
    database.prepare(`INSERT INTO mutations(org_id, agent_id, session_id, turn_id)
      VALUES (?, ?, ?, 'turn-A')`).run(ORG_ID, AGENT_ID, SESSION_ID);
    database.exec("COMMIT");
    assert.equal(
      database.prepare("SELECT current_turn_id FROM platform_session_execution").get()!.current_turn_id,
      "turn-A",
    );
  });
});

test("cwd is rooted, bounded, NUL-free, and segment-canonical", () => {
  withFreshExecution((database) => {
    const maximumCwd = `/workspace/${"a".repeat(
      SESSION_EXECUTION_V12_SCHEMA_LIMITS.cwdBytes - Buffer.byteLength("/workspace/", "utf8"),
    )}`;
    assert.equal(Buffer.byteLength(maximumCwd, "utf8"), SESSION_EXECUTION_V12_SCHEMA_LIMITS.cwdBytes);
    for (const cwd of [
      "/workspace/project",
      "/workspace/.hidden",
      "/workspace/a..b",
      "/workspace/back\\slash",
      maximumCwd,
    ]) {
      updateChanged(database, "cwd = ?", [cwd]);
    }
    for (const cwd of [
      "",
      "/",
      "/workspaces",
      "/workspace/",
      "/workspace//a",
      "/workspace/./a",
      "/workspace/a/.",
      "/workspace/../a",
      "/workspace/a/..",
      "/workspace/a\0b",
      `${maximumCwd}a`,
    ]) {
      assert.throws(
        () => updateChanged(database, "cwd = ?", [cwd]),
        /constraint failed/iu,
        JSON.stringify(cwd),
      );
    }
  });
});

test("Agent env SQL backstop enforces object shape, bounds, flat strings, ASCII keys, decoded NUL, and duplicate keys", () => {
  withFreshExecution((database) => {
    const maximumEntries = `{${Array.from(
      { length: SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvEntries },
      (_, index) => `\"K${index.toString().padStart(3, "0")}\":\"v\"`,
    ).join(",")}}`;
    const maximumBytes = `{\"A\":\"${"x".repeat(
      SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes - Buffer.byteLength('{"A":""}', "utf8"),
    )}\"}`;
    assert.equal(
      Buffer.byteLength(maximumBytes, "utf8"),
      SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvJsonBytes,
    );
    for (const value of [
      "{\"A\":\"😀\",\"_\":\"é\",\"z\":\"\\u000a\"}",
      "{\"A\":\"\\u0008\",\"B\":\"\\u000d\",\"C\":\"\\u001f\"}",
      "{\"A0\":\"\",\"A_\":\"value\",\"a\":\"/\"}",
      maximumEntries,
      maximumBytes,
      "{}",
    ]) {
      updateChanged(database, "agent_env_json = ?", [value]);
    }

    for (const value of [
      "{\"b\":\"2\",\"a\":\"1\"}",
      "{ \"A\": \"v\" }",
      "{\"A\":\"\\n\"}",
      "{\"A\":\"\\u0062\"}",
      "{\"A\":\"\\/\"}",
    ]) {
      updateChanged(database, "agent_env_json = ?", [value]);
      assert.equal(
        database.prepare("SELECT agent_env_json FROM platform_session_execution").get()!.agent_env_json,
        value,
        "the SQL backstop deliberately leaves canonical byte validation to the trusted codec",
      );
    }

    updateChanged(database, "agent_env_json = ?", [maximumBytes]);
    const beforeUnrelatedUpdate = database.prepare(`SELECT agent_env_json, row_version
      FROM platform_session_execution`).get() as {
        readonly agent_env_json: string;
        readonly row_version: number;
      };
    updateChanged(database, "cwd = '/workspace/project'");
    assert.deepEqual(
      {
        ...database.prepare(`SELECT agent_env_json, row_version
          FROM platform_session_execution`).get()!,
      },
      {
        agent_env_json: beforeUnrelatedUpdate.agent_env_json,
        row_version: beforeUnrelatedUpdate.row_version + 1,
      },
    );

    const tooManyEntries = `{${Array.from(
      { length: SESSION_EXECUTION_V12_SCHEMA_LIMITS.agentEnvEntries + 1 },
      (_, index) => `\"K${index.toString().padStart(3, "0")}\":\"v\"`,
    ).join(",")}}`;
    const invalid = [
      "{\"a\":\"1\",\"a\":\"2\"}",
      "{\"a\":1}",
      "{\"a\":null}",
      "{\"a\":{}}",
      "{\"a\":[]}",
      "{\"A\":\"\\u0000\"}",
      "{\"\\u0000A\":\"v\"}",
      "{\"A\\u0000B\":\"v\"}",
      "{\"A\\u0000\":\"v\"}",
      "[]",
      "null",
      "12345",
      "\"abc\"",
      "true",
      "{\"A\":",
      "{\"\":\"v\"}",
      "{\"1A\":\"v\"}",
      "{\"A-B\":\"v\"}",
      tooManyEntries,
      `${maximumBytes.slice(0, -2)}x\"}`,
    ];
    for (const value of invalid) {
      const before = {
        ...database.prepare(`SELECT agent_env_json, row_version, updated_at_ms
          FROM platform_session_execution`).get()!,
      };
      assert.throws(
        () => updateChanged(database, "agent_env_json = ?", [value]),
        /constraint failed|update shape mismatch/iu,
        value.slice(0, 120),
      );
      assert.deepEqual(
        {
          ...database.prepare(`SELECT agent_env_json, row_version, updated_at_ms
            FROM platform_session_execution`).get()!,
        },
        before,
        value.slice(0, 120),
      );
    }
  });
});

test("retention blocks delete, logical replace, and UPSERT without exposing hidden rowid", () => {
  withFreshExecution((database) => {
    assert.throws(
      () => database.exec("DELETE FROM platform_session_execution"),
      /is retained/iu,
    );
    assert.throws(
      () => database.prepare(`INSERT OR REPLACE INTO platform_session_execution(
        ${INSERT_COLUMNS.join(", ")}, updated_at_ms
      ) VALUES (${INSERT_COLUMNS.map(() => "?").join(", ")}, ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})`).run(
        ...INSERT_COLUMNS.map((column) => freshRow()[column]),
      ),
      /cannot be replaced|is retained/iu,
    );
    assert.throws(
      () => database.prepare(`INSERT INTO platform_session_execution(
        ${INSERT_COLUMNS.join(", ")}, updated_at_ms
      ) VALUES (${INSERT_COLUMNS.map(() => "?").join(", ")}, ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})
      ON CONFLICT(org_id, agent_id, session_id) DO UPDATE SET cwd = excluded.cwd`).run(
        ...INSERT_COLUMNS.map((column) => freshRow()[column]),
      ),
      /cannot be replaced/iu,
    );

    assert.throws(
      () => database.prepare("SELECT rowid FROM platform_session_execution").get(),
      /no such column: rowid/iu,
    );
    assert.deepEqual(
      database.prepare("SELECT session_id FROM platform_session_execution").all().map((row) => ({ ...row })),
      [{ session_id: SESSION_ID }],
    );
  });
});
