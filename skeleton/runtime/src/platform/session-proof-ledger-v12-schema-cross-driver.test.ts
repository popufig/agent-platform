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
} from "./session-execution-v12-schema.ts";
import {
  assertSessionProofLedgerV12Schema,
  SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
  SessionProofLedgerV12SchemaError,
} from "./session-proof-ledger-v12-schema.ts";

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  executeScript(sql: string): void;
  queryOne<Row extends object>(sql: string, bindings?: PublicationBindings): Row | undefined;
  queryAll<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  begin(): void;
  rollback(): void;
  close(): void;
}

function configureBetter(): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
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
      assert.fail("proof-ledger/PSE fragments must not request savepoints");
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

function captureFailure(run: () => void): Error {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof Error);
    return error;
  }
  assert.fail("expected SQLite operation to fail");
}

function explicitLedgerSchemaBytes(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
    FROM sqlite_schema
    WHERE sql IS NOT NULL
      AND (
        tbl_name IN (
          'platform_session_transcript_versions',
          'platform_session_workspace_versions'
        )
        OR name IN (
          'platform_session_transcript_versions',
          'platform_session_workspace_versions'
        )
      )
    ORDER BY type COLLATE BINARY, name COLLATE BINARY`).map((row) => ({ ...row }));
}

function manifestLedgerSchemaBytes(): readonly Record<string, unknown>[] {
  return [...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS]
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

/**
 * Test-only parent interfaces exposing the exact BINARY composite keys used by
 * the real proof-ledger and PSE fragments. They are not final authority-v12
 * parent schemas and contain no product behaviour.
 */
const REAL_FRAGMENT_PARENT_FIXTURES_SQL = `
CREATE TABLE platform_sessions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE mutations (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  turn_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id, turn_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE platform_transcript_entries (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  entry_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id, entry_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE platform_workspace_manifest_candidates (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  manifest_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id, manifest_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE route_generations (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL,
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, route_id, generation)
) STRICT;

CREATE TABLE platform_session_lifecycle_reconciliations (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  reconciliation_id TEXT COLLATE BINARY NOT NULL,
  UNIQUE (org_id, agent_id, session_id, reconciliation_id)
) STRICT;
`;

const NOCASE_SESSION_PARENT_FIXTURES_SQL = REAL_FRAGMENT_PARENT_FIXTURES_SQL.replace(
  "CREATE TABLE platform_sessions (\n  org_id TEXT COLLATE BINARY NOT NULL,",
  "CREATE TABLE platform_sessions (\n  org_id TEXT COLLATE NOCASE NOT NULL,",
);

const SESSION_KEY = ["org-A", "agent-A", "session-A"] as const;
type SessionKey = readonly [string, string, string];

function insertTranscriptProof(
  driver: Driver,
  values: readonly [string, string, string, number, string | null, string | null],
): void {
  driver.execute(`INSERT INTO platform_session_transcript_versions(
    org_id, agent_id, session_id, transcript_version,
    committed_transcript_head, publication_mutation_id
  ) VALUES (?, ?, ?, ?, ?, ?)`, values);
}

function insertWorkspaceProof(
  driver: Driver,
  values: readonly [string, string, string, number, string | null, string, string | null],
): void {
  driver.execute(`INSERT INTO platform_session_workspace_versions(
    org_id, agent_id, session_id, workspace_version,
    workspace_manifest_id, workspace_state, publication_mutation_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?)`, values);
}

function seedProofParents(
  driver: Driver,
  sessionKey: SessionKey = SESSION_KEY,
  suffix = "one",
): void {
  driver.execute(
    "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
    sessionKey,
  );
  driver.execute(
    "INSERT INTO mutations(org_id, agent_id, session_id, turn_id) VALUES (?, ?, ?, ?)",
    [...sessionKey, `turn-${suffix}`],
  );
  driver.execute(`INSERT INTO platform_transcript_entries(
    org_id, agent_id, session_id, entry_id
  ) VALUES (?, ?, ?, ?)`, [...sessionKey, `entry-${suffix}`]);
  driver.execute(`INSERT INTO platform_workspace_manifest_candidates(
    org_id, agent_id, session_id, manifest_id
  ) VALUES (?, ?, ?, ?)`, [...sessionKey, `manifest-${suffix}`]);
}

function seedTwoVersions(driver: Driver): void {
  seedProofParents(driver);
  driver.execute(
    "INSERT INTO mutations(org_id, agent_id, session_id, turn_id) VALUES (?, ?, ?, ?)",
    [...SESSION_KEY, "turn-two"],
  );
  driver.execute(`INSERT INTO platform_transcript_entries(
    org_id, agent_id, session_id, entry_id
  ) VALUES (?, ?, ?, ?)`, [...SESSION_KEY, "entry-two"]);
  driver.execute(`INSERT INTO platform_workspace_manifest_candidates(
    org_id, agent_id, session_id, manifest_id
  ) VALUES (?, ?, ?, ?)`, [...SESSION_KEY, "manifest-two"]);
  insertTranscriptProof(driver, [...SESSION_KEY, 0, null, null]);
  insertTranscriptProof(driver, [...SESSION_KEY, 1, "entry-one", "turn-one"]);
  insertWorkspaceProof(driver, [...SESSION_KEY, 0, null, "ABSENT", null]);
  insertWorkspaceProof(driver, [
    ...SESSION_KEY,
    1,
    "manifest-one",
    "PRESENT",
    "turn-one",
  ]);
}

function proofSnapshot(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`
    SELECT 'T' AS kind,
           hex(CAST(org_id AS BLOB)) AS org_hex,
           hex(CAST(agent_id AS BLOB)) AS agent_hex,
           hex(CAST(session_id AS BLOB)) AS session_hex,
           transcript_version AS version,
           CASE WHEN committed_transcript_head IS NULL THEN NULL
                ELSE hex(CAST(committed_transcript_head AS BLOB)) END AS pointer_hex,
           NULL AS state_hex,
           CASE WHEN publication_mutation_id IS NULL THEN NULL
                ELSE hex(CAST(publication_mutation_id AS BLOB)) END AS publisher_hex
      FROM platform_session_transcript_versions
    UNION ALL
    SELECT 'W',
           hex(CAST(org_id AS BLOB)),
           hex(CAST(agent_id AS BLOB)),
           hex(CAST(session_id AS BLOB)),
           workspace_version,
           CASE WHEN workspace_manifest_id IS NULL THEN NULL
                ELSE hex(CAST(workspace_manifest_id AS BLOB)) END,
           hex(CAST(workspace_state AS BLOB)),
           CASE WHEN publication_mutation_id IS NULL THEN NULL
                ELSE hex(CAST(publication_mutation_id AS BLOB)) END
      FROM platform_session_workspace_versions
    ORDER BY kind COLLATE BINARY, version
  `).map((row) => ({ ...row }));
}

function parentAndProofSnapshot(driver: Driver): Readonly<Record<string, unknown>> {
  const rows = (sql: string): readonly Record<string, unknown>[] =>
    driver.queryAll<Record<string, unknown>>(sql).map((row) => ({ ...row }));
  return {
    sessions: rows(`SELECT hex(CAST(org_id AS BLOB)) AS org_hex,
      hex(CAST(agent_id AS BLOB)) AS agent_hex,
      hex(CAST(session_id AS BLOB)) AS session_hex
      FROM platform_sessions
      ORDER BY org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY`),
    mutations: rows(`SELECT hex(CAST(org_id AS BLOB)) AS org_hex,
      hex(CAST(agent_id AS BLOB)) AS agent_hex,
      hex(CAST(session_id AS BLOB)) AS session_hex,
      hex(CAST(turn_id AS BLOB)) AS turn_hex
      FROM mutations
      ORDER BY org_id COLLATE BINARY, agent_id COLLATE BINARY,
               session_id COLLATE BINARY, turn_id COLLATE BINARY`),
    entries: rows(`SELECT hex(CAST(org_id AS BLOB)) AS org_hex,
      hex(CAST(agent_id AS BLOB)) AS agent_hex,
      hex(CAST(session_id AS BLOB)) AS session_hex,
      hex(CAST(entry_id AS BLOB)) AS entry_hex
      FROM platform_transcript_entries
      ORDER BY org_id COLLATE BINARY, agent_id COLLATE BINARY,
               session_id COLLATE BINARY, entry_id COLLATE BINARY`),
    candidates: rows(`SELECT hex(CAST(org_id AS BLOB)) AS org_hex,
      hex(CAST(agent_id AS BLOB)) AS agent_hex,
      hex(CAST(session_id AS BLOB)) AS session_hex,
      hex(CAST(manifest_id AS BLOB)) AS manifest_hex
      FROM platform_workspace_manifest_candidates
      ORDER BY org_id COLLATE BINARY, agent_id COLLATE BINARY,
               session_id COLLATE BINARY, manifest_id COLLATE BINARY`),
    proofs: proofSnapshot(driver),
  };
}

function runMutationAttackMatrix(driver: Driver): void {
  driver.executeScript("PRAGMA recursive_triggers = OFF");
  assert.equal(driver.queryOne<{ readonly recursive_triggers: number }>(
    "PRAGMA recursive_triggers",
  )?.recursive_triggers, 0);
  const initial = proofSnapshot(driver);

  const differentByteReplacements: readonly (readonly [string, string, RegExp])[] = [
    [
      "Transcript REPLACE with different valid bytes",
      `REPLACE INTO platform_session_transcript_versions(
        org_id, agent_id, session_id, transcript_version,
        committed_transcript_head, publication_mutation_id
      ) VALUES ('org-A', 'agent-A', 'session-A', 1, 'entry-two', 'turn-two')`,
      /Transcript versions cannot be replaced/iu,
    ],
    [
      "Transcript INSERT OR REPLACE with different valid bytes",
      `INSERT OR REPLACE INTO platform_session_transcript_versions(
        org_id, agent_id, session_id, transcript_version,
        committed_transcript_head, publication_mutation_id
      ) VALUES ('org-A', 'agent-A', 'session-A', 1, 'entry-two', 'turn-two')`,
      /Transcript versions cannot be replaced/iu,
    ],
    [
      "Workspace REPLACE with different valid bytes",
      `REPLACE INTO platform_session_workspace_versions(
        org_id, agent_id, session_id, workspace_version,
        workspace_manifest_id, workspace_state, publication_mutation_id
      ) VALUES (
        'org-A', 'agent-A', 'session-A', 1,
        'manifest-two', 'PRESENT', 'turn-two'
      )`,
      /Workspace versions cannot be replaced/iu,
    ],
    [
      "Workspace INSERT OR REPLACE with different valid bytes",
      `INSERT OR REPLACE INTO platform_session_workspace_versions(
        org_id, agent_id, session_id, workspace_version,
        workspace_manifest_id, workspace_state, publication_mutation_id
      ) VALUES (
        'org-A', 'agent-A', 'session-A', 1,
        'manifest-two', 'PRESENT', 'turn-two'
      )`,
      /Workspace versions cannot be replaced/iu,
    ],
  ];
  for (const [name, sql, expected] of differentByteReplacements) {
    const failure = captureFailure(() => driver.execute(sql));
    assert.match(failure.message, expected, `${driver.label} ${name}`);
    assert.equal(driver.inTransaction, true, name);
    assert.deepEqual(proofSnapshot(driver), initial, `${driver.label} ${name}`);
    assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), [], name);
  }

  for (const version of [0, 1]) {
    const attacks: readonly (readonly [string, string, RegExp])[] = [
      [
        "Transcript UPDATE",
        `UPDATE platform_session_transcript_versions
            SET publication_mutation_id = publication_mutation_id
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND transcript_version = ${version}`,
        /Transcript versions are immutable/iu,
      ],
      [
        "Transcript DELETE",
        `DELETE FROM platform_session_transcript_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND transcript_version = ${version}`,
        /Transcript versions are retained/iu,
      ],
      [
        "Transcript REPLACE",
        `REPLACE INTO platform_session_transcript_versions
          SELECT * FROM platform_session_transcript_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND transcript_version = ${version}`,
        /Transcript versions cannot be replaced/iu,
      ],
      [
        "Transcript INSERT OR REPLACE",
        `INSERT OR REPLACE INTO platform_session_transcript_versions
          SELECT * FROM platform_session_transcript_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND transcript_version = ${version}`,
        /Transcript versions cannot be replaced/iu,
      ],
      [
        "Transcript UPDATE OR REPLACE",
        `UPDATE OR REPLACE platform_session_transcript_versions
            SET publication_mutation_id = publication_mutation_id
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND transcript_version = ${version}`,
        /Transcript versions are immutable/iu,
      ],
      [
        "Transcript UPSERT",
        `INSERT INTO platform_session_transcript_versions
          SELECT * FROM platform_session_transcript_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND transcript_version = ${version}
          ON CONFLICT(org_id, agent_id, session_id, transcript_version)
          DO UPDATE SET publication_mutation_id = excluded.publication_mutation_id`,
        /Transcript versions cannot be replaced/iu,
      ],
      [
        "Workspace UPDATE",
        `UPDATE platform_session_workspace_versions
            SET publication_mutation_id = publication_mutation_id
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND workspace_version = ${version}`,
        /Workspace versions are immutable/iu,
      ],
      [
        "Workspace DELETE",
        `DELETE FROM platform_session_workspace_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND workspace_version = ${version}`,
        /Workspace versions are retained/iu,
      ],
      [
        "Workspace REPLACE",
        `REPLACE INTO platform_session_workspace_versions
          SELECT * FROM platform_session_workspace_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND workspace_version = ${version}`,
        /Workspace versions cannot be replaced/iu,
      ],
      [
        "Workspace INSERT OR REPLACE",
        `INSERT OR REPLACE INTO platform_session_workspace_versions
          SELECT * FROM platform_session_workspace_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND workspace_version = ${version}`,
        /Workspace versions cannot be replaced/iu,
      ],
      [
        "Workspace UPDATE OR REPLACE",
        `UPDATE OR REPLACE platform_session_workspace_versions
            SET publication_mutation_id = publication_mutation_id
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND workspace_version = ${version}`,
        /Workspace versions are immutable/iu,
      ],
      [
        "Workspace UPSERT",
        `INSERT INTO platform_session_workspace_versions
          SELECT * FROM platform_session_workspace_versions
          WHERE org_id = 'org-A' AND agent_id = 'agent-A'
            AND session_id = 'session-A' AND workspace_version = ${version}
          ON CONFLICT(org_id, agent_id, session_id, workspace_version)
          DO UPDATE SET publication_mutation_id = excluded.publication_mutation_id`,
        /Workspace versions cannot be replaced/iu,
      ],
    ];

    for (const [name, sql, expected] of attacks) {
      const failure = captureFailure(() => driver.execute(sql));
      assert.match(failure.message, expected, `${driver.label} ${name} v${version}`);
      assert.equal(driver.inTransaction, true);
      assert.deepEqual(proofSnapshot(driver), initial, `${driver.label} ${name} v${version}`);
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
    }
  }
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

test("both SQLite drivers install identical exact eight-object ledger bytes and caller rollback removes them", () => {
  const drivers = DRIVER_FACTORIES.map(([, configure]) => configure());
  try {
    const snapshots: Array<readonly Record<string, unknown>[]> = [];
    for (const driver of drivers) {
      driver.begin();
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertSessionProofLedgerV12Schema(readFacade(driver));
      const snapshot = explicitLedgerSchemaBytes(driver);
      assert.deepEqual(snapshot, manifestLedgerSchemaBytes());
      snapshots.push(snapshot);
      assert.equal(driver.inTransaction, true);
      driver.rollback();
      assert.equal(driver.inTransaction, false);
      assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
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
  test(`${label} attributes each singly missing proof-ledger parent without FK-order dependence`, () => {
    for (const [missingParent, ledgerTable] of [
      ["platform_sessions", "platform_session_transcript_versions"],
      ["mutations", "platform_session_transcript_versions"],
      ["platform_transcript_entries", "platform_session_transcript_versions"],
      ["platform_workspace_manifest_candidates", "platform_session_workspace_versions"],
    ] as const) {
      const driver = configure();
      try {
        driver.begin();
        driver.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
        SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
        assertSessionProofLedgerV12Schema(readFacade(driver));

        if (missingParent !== "platform_sessions") {
          driver.execute(
            "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
            SESSION_KEY,
          );
        }
        if (missingParent === "mutations") {
          driver.execute(`INSERT INTO platform_transcript_entries(
            org_id, agent_id, session_id, entry_id
          ) VALUES (?, ?, ?, 'entry-one')`, SESSION_KEY);
        } else if (
          missingParent === "platform_transcript_entries" ||
          missingParent === "platform_workspace_manifest_candidates"
        ) {
          driver.execute(`INSERT INTO mutations(
            org_id, agent_id, session_id, turn_id
          ) VALUES (?, ?, ?, 'turn-one')`, SESSION_KEY);
        }
        driver.executeScript(`DROP TABLE ${missingParent}`);
        assertSessionProofLedgerV12Schema(readFacade(driver));

        const attempt = missingParent === "platform_sessions"
          ? () => insertTranscriptProof(driver, [...SESSION_KEY, 0, null, null])
          : missingParent === "mutations"
            ? () => insertTranscriptProof(
              driver,
              [...SESSION_KEY, 1, "entry-one", "turn-missing"],
            )
            : missingParent === "platform_transcript_entries"
              ? () => insertTranscriptProof(
                driver,
                [...SESSION_KEY, 1, "entry-missing", "turn-one"],
              )
              : () => insertWorkspaceProof(
                driver,
                [...SESSION_KEY, 1, "manifest-missing", "PRESENT", "turn-one"],
              );
        const failure = captureFailure(attempt);
        assert.equal(failure instanceof SessionProofLedgerV12SchemaError, false);
        assert.equal(failure.message, `no such table: main.${missingParent}`);
        assert.equal(driver.inTransaction, true);
        assert.equal(
          driver.queryOne<{ readonly count: number }>(
            `SELECT COUNT(*) AS count FROM ${ledgerTable}`,
          )?.count,
          0,
        );
        assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
        driver.rollback();
        assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    }
  });

  test(`${label} unsafe PRAGMAs demonstrate the proof ledger depends on the connection contract`, () => {
    const foreignKeysOff = configure();
    try {
      foreignKeysOff.executeScript("PRAGMA foreign_keys = OFF");
      assert.equal(
        foreignKeysOff.queryOne<{ readonly foreign_keys: number }>(
          "PRAGMA foreign_keys",
        )?.foreign_keys,
        0,
      );
      foreignKeysOff.begin();
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(foreignKeysOff));
      assertSessionProofLedgerV12Schema(readFacade(foreignKeysOff));
      insertTranscriptProof(foreignKeysOff, [
        "orphan-org",
        "orphan-agent",
        "orphan-session",
        0,
        null,
        null,
      ]);
      insertWorkspaceProof(foreignKeysOff, [
        "orphan-org",
        "orphan-agent",
        "orphan-session",
        0,
        null,
        "ABSENT",
        null,
      ]);
      assert.equal(
        foreignKeysOff.queryOne<{ readonly count: number }>(
          "SELECT COUNT(*) AS count FROM platform_session_transcript_versions",
        )?.count,
        1,
      );
      assert.equal(
        foreignKeysOff.queryOne<{ readonly count: number }>(
          "SELECT COUNT(*) AS count FROM platform_session_workspace_versions",
        )?.count,
        1,
      );
      foreignKeysOff.rollback();
    } finally {
      if (foreignKeysOff.inTransaction) foreignKeysOff.rollback();
      foreignKeysOff.close();
    }

    const checksIgnored = configure();
    try {
      checksIgnored.executeScript("PRAGMA ignore_check_constraints = ON");
      assert.equal(
        checksIgnored.queryOne<{ readonly ignore_check_constraints: number }>(
          "PRAGMA ignore_check_constraints",
        )?.ignore_check_constraints,
        1,
      );
      checksIgnored.begin();
      checksIgnored.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(checksIgnored));
      assertSessionProofLedgerV12Schema(readFacade(checksIgnored));
      checksIgnored.execute(
        "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
        SESSION_KEY,
      );
      insertTranscriptProof(checksIgnored, [...SESSION_KEY, 1, null, null]);
      insertWorkspaceProof(checksIgnored, [
        ...SESSION_KEY,
        1,
        null,
        "PRESENT",
        null,
      ]);
      assert.deepEqual(
        {
          ...checksIgnored.queryOne(`SELECT transcript_version,
            committed_transcript_head, publication_mutation_id
            FROM platform_session_transcript_versions`),
        },
        {
          transcript_version: 1,
          committed_transcript_head: null,
          publication_mutation_id: null,
        },
      );
      assert.deepEqual(
        {
          ...checksIgnored.queryOne(`SELECT workspace_version,
            workspace_manifest_id, workspace_state, publication_mutation_id
            FROM platform_session_workspace_versions`),
        },
        {
          workspace_version: 1,
          workspace_manifest_id: null,
          workspace_state: "PRESENT",
          publication_mutation_id: null,
        },
      );
      assert.deepEqual(checksIgnored.queryAll("PRAGMA foreign_key_check"), []);
      checksIgnored.rollback();
    } finally {
      if (checksIgnored.inTransaction) checksIgnored.rollback();
      checksIgnored.close();
    }

    const foreignKeysDeferred = configure();
    try {
      foreignKeysDeferred.begin();
      foreignKeysDeferred.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(foreignKeysDeferred));
      assertSessionProofLedgerV12Schema(readFacade(foreignKeysDeferred));
      foreignKeysDeferred.executeScript("PRAGMA defer_foreign_keys = ON");
      assert.equal(
        foreignKeysDeferred.queryOne<{ readonly defer_foreign_keys: number }>(
          "PRAGMA defer_foreign_keys",
        )?.defer_foreign_keys,
        1,
      );
      const missingKey = ["missing-org", "missing-agent", "missing-session"] as const;
      insertTranscriptProof(foreignKeysDeferred, [...missingKey, 0, null, null]);
      insertWorkspaceProof(foreignKeysDeferred, [
        ...missingKey,
        0,
        null,
        "ABSENT",
        null,
      ]);
      assert.equal(
        foreignKeysDeferred.queryOne<{ readonly count: number }>(
          "SELECT COUNT(*) AS count FROM platform_session_transcript_versions",
        )?.count,
        1,
      );
      assert.equal(
        foreignKeysDeferred.queryOne<{ readonly count: number }>(
          "SELECT COUNT(*) AS count FROM platform_session_workspace_versions",
        )?.count,
        1,
      );
      const commitFailure = captureFailure(() =>
        foreignKeysDeferred.executeScript("COMMIT")
      );
      assert.equal(commitFailure instanceof SessionProofLedgerV12SchemaError, false);
      assert.match(commitFailure.message, /FOREIGN KEY constraint failed/iu);
      assert.equal(foreignKeysDeferred.inTransaction, true);
      assert.equal(
        foreignKeysDeferred.queryAll("PRAGMA foreign_key_check").length >= 2,
        true,
      );
      foreignKeysDeferred.rollback();
      assert.equal(foreignKeysDeferred.inTransaction, false);
    } finally {
      if (foreignKeysDeferred.inTransaction) foreignKeysDeferred.rollback();
      foreignKeysDeferred.close();
    }
  });

  test(`${label} with BINARY parent fixtures rejects invalid, case-varied, and cross-Session INSERTs immediately`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      seedProofParents(driver);
      const otherKey = ["org-A", "agent-A", "session-B"] as const;
      seedProofParents(driver, otherKey, "other");

      const badTranscriptShape = captureFailure(() =>
        insertTranscriptProof(driver, [...SESSION_KEY, 0, "entry-one", "turn-one"])
      );
      assert.match(badTranscriptShape.message, /CHECK constraint failed/iu);
      assert.equal(driver.inTransaction, true);

      const badWorkspaceShape = captureFailure(() =>
        insertWorkspaceProof(driver, [...SESSION_KEY, 1, null, "PRESENT", "turn-one"])
      );
      assert.match(badWorkspaceShape.message, /CHECK constraint failed/iu);

      const caseFailure = captureFailure(() =>
        insertTranscriptProof(driver, ["ORG-A", "agent-A", "session-A", 0, null, null])
      );
      assert.match(caseFailure.message, /FOREIGN KEY constraint failed/iu);

      const crossTranscript = captureFailure(() =>
        insertTranscriptProof(driver, [...SESSION_KEY, 1, "entry-other", "turn-other"])
      );
      assert.match(crossTranscript.message, /FOREIGN KEY constraint failed/iu);

      const crossWorkspace = captureFailure(() =>
        insertWorkspaceProof(driver, [
          ...SESSION_KEY,
          1,
          "manifest-other",
          "PRESENT",
          "turn-other",
        ])
      );
      assert.match(crossWorkspace.message, /FOREIGN KEY constraint failed/iu);

      insertTranscriptProof(driver, [...SESSION_KEY, 0, null, null]);
      insertTranscriptProof(driver, [...SESSION_KEY, 1, "entry-one", "turn-one"]);
      insertWorkspaceProof(driver, [...SESSION_KEY, 0, null, "ABSENT", null]);
      insertWorkspaceProof(driver, [
        ...SESSION_KEY,
        1,
        "manifest-one",
        "PRESENT",
        "turn-one",
      ]);
      insertWorkspaceProof(driver, [...SESSION_KEY, 2, null, "ABSENT", "turn-one"]);
      insertWorkspaceProof(driver, [...SESSION_KEY, 3, null, "EXPIRED", "turn-one"]);
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      driver.rollback();
      assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} NOCASE-parent counterexample proves proof FK equality depends on parent-key collation`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(NOCASE_SESSION_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertSessionProofLedgerV12Schema(readFacade(driver));

      const parentPrimaryKey = driver.queryOne<{ readonly name: string }>(
        `SELECT name FROM pragma_index_list('platform_sessions')
          WHERE origin = 'pk'`,
      );
      assert.ok(parentPrimaryKey);
      assert.deepEqual(
        driver.queryAll<{ readonly name: string; readonly coll: string; readonly key: number }>(
          `SELECT name, coll, key FROM pragma_index_xinfo(?)
            WHERE key = 1 ORDER BY seqno`,
          [parentPrimaryKey.name],
        ).map((row) => ({ ...row })),
        [
          { name: "org_id", coll: "NOCASE", key: 1 },
          { name: "agent_id", coll: "BINARY", key: 1 },
          { name: "session_id", coll: "BINARY", key: 1 },
        ],
      );
      driver.execute(
        "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
        ["org-a", "agent-a", "session-a"],
      );

      // Both ledger child columns remain BINARY. SQLite nevertheless applies
      // the parent key's NOCASE collation for FK equality, so the uppercase
      // child is accepted. This is an unsafe parent-schema dependency control,
      // not desired proof-ledger behaviour.
      const uppercaseChild = ["ORG-A", "agent-a", "session-a"] as const;
      insertTranscriptProof(driver, [...uppercaseChild, 0, null, null]);
      insertWorkspaceProof(driver, [
        ...uppercaseChild,
        0,
        null,
        "ABSENT",
        null,
      ]);
      assert.deepEqual(
        {
          ...driver.queryOne(`SELECT org_id AS transcript_org,
            (SELECT org_id FROM platform_session_workspace_versions) AS workspace_org
            FROM platform_session_transcript_versions`),
        },
        { transcript_org: "ORG-A", workspace_org: "ORG-A" },
      );
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      driver.rollback();
      assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} proves STRICT storage classes and WITHOUT ROWID without treating bindings as prevalidated`, () => {
    const driver = configure();
    try {
      // This probe isolates STRICT storage conversion from SQLite's FK
      // comparison of the pre-storage bound value. Separate tests above keep
      // foreign_keys=ON and prove every proof FK is immediate and BINARY.
      driver.executeScript("PRAGMA foreign_keys = OFF");
      assert.equal(
        driver.queryOne<{ readonly foreign_keys: number }>("PRAGMA foreign_keys")?.foreign_keys,
        0,
      );
      driver.begin();
      driver.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));

      driver.execute(
        "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
        ["17.25", "agent-text", "session-text"],
      );
      driver.execute(
        "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
        ["org-text", "23.5", "session-workspace"],
      );
      driver.execute(
        "INSERT INTO platform_sessions(org_id, agent_id, session_id) VALUES (?, ?, ?)",
        ["1.0", "agent-number", "session-number"],
      );

      driver.execute(`INSERT INTO platform_session_transcript_versions(
        org_id, agent_id, session_id, transcript_version,
        committed_transcript_head, publication_mutation_id
      ) VALUES (?, ?, ?, ?, NULL, NULL)`, [17.25, "agent-text", "session-text", "0"]);
      assert.deepEqual(
        {
          ...driver.queryOne(`SELECT org_id, typeof(org_id) AS org_type,
            transcript_version, typeof(transcript_version) AS version_type
            FROM platform_session_transcript_versions`),
        },
        {
          org_id: "17.25",
          org_type: "text",
          transcript_version: 0,
          version_type: "integer",
        },
      );

      // Both tested drivers bind the JavaScript number `1` as a REAL, and
      // STRICT losslessly coerces it into the TEXT identity byte sequence
      // "1.0". A trusted writer must validate identifier input before SQL;
      // STRICT is a stored-class constraint, not a caller-type validator.
      driver.execute(`INSERT INTO platform_session_transcript_versions(
        org_id, agent_id, session_id, transcript_version,
        committed_transcript_head, publication_mutation_id
      ) VALUES (?, ?, ?, ?, NULL, NULL)`, [1, "agent-number", "session-number", "0"]);
      assert.deepEqual(
        {
          ...driver.queryOne(`SELECT org_id, typeof(org_id) AS org_type
            FROM platform_session_transcript_versions
            WHERE agent_id = 'agent-number'`),
        },
        { org_id: "1.0", org_type: "text" },
      );

      driver.execute(`INSERT INTO platform_session_workspace_versions(
        org_id, agent_id, session_id, workspace_version,
        workspace_manifest_id, workspace_state, publication_mutation_id
      ) VALUES (?, ?, ?, ?, NULL, 'ABSENT', NULL)`, [
        "org-text",
        23.5,
        "session-workspace",
        "0",
      ]);
      assert.deepEqual(
        {
          ...driver.queryOne(`SELECT agent_id, typeof(agent_id) AS agent_type,
            workspace_version, typeof(workspace_version) AS version_type
            FROM platform_session_workspace_versions`),
        },
        {
          agent_id: "23.5",
          agent_type: "text",
          workspace_version: 0,
          version_type: "integer",
        },
      );

      for (const table of [
        "platform_session_transcript_versions",
        "platform_session_workspace_versions",
      ]) {
        const hiddenRowid = captureFailure(() => driver.queryAll(`SELECT rowid FROM ${table}`));
        assert.match(hiddenRowid.message, /no such column: rowid/iu, `${driver.label} ${table}`);
      }

      const blobIntoText = captureFailure(() => driver.execute(`
        INSERT INTO platform_session_transcript_versions(
          org_id, agent_id, session_id, transcript_version,
          committed_transcript_head, publication_mutation_id
        ) VALUES (?, 'agent-B', 'session-B', 0, NULL, NULL)
      `, [Buffer.from("org-B", "utf8")]));
      assert.match(blobIntoText.message, /cannot store BLOB value in TEXT column/iu);

      const nonintegralRealIntoInteger = captureFailure(() => driver.execute(`
        INSERT INTO platform_session_workspace_versions(
          org_id, agent_id, session_id, workspace_version,
          workspace_manifest_id, workspace_state, publication_mutation_id
        ) VALUES ('org-C', 'agent-C', 'session-C', ?, NULL, 'ABSENT', NULL)
      `, [0.5]));
      assert.match(
        nonintegralRealIntoInteger.message,
        /cannot store REAL value in INTEGER column/iu,
      );

      assert.equal(driver.inTransaction, true);
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      driver.rollback();
      assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} rejects every mutation family for genesis and history even with recursive_triggers OFF`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assert.deepEqual(
        {
          foreign_keys: driver.queryOne<{ readonly foreign_keys: number }>(
            "PRAGMA foreign_keys",
          )?.foreign_keys,
          ignore_check_constraints: driver.queryOne<{
            readonly ignore_check_constraints: number;
          }>("PRAGMA ignore_check_constraints")?.ignore_check_constraints,
          defer_foreign_keys: driver.queryOne<{ readonly defer_foreign_keys: number }>(
            "PRAGMA defer_foreign_keys",
          )?.defer_foreign_keys,
        },
        {
          foreign_keys: 1,
          ignore_check_constraints: 0,
          defer_foreign_keys: 0,
        },
      );
      seedTwoVersions(driver);
      runMutationAttackMatrix(driver);
      driver.rollback();
      assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} safe PRAGMAs enforce child-declared NO ACTION against every proof parent`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assert.deepEqual(
        {
          foreign_keys: driver.queryOne<{ readonly foreign_keys: number }>(
            "PRAGMA foreign_keys",
          )?.foreign_keys,
          ignore_check_constraints: driver.queryOne<{
            readonly ignore_check_constraints: number;
          }>("PRAGMA ignore_check_constraints")?.ignore_check_constraints,
          defer_foreign_keys: driver.queryOne<{ readonly defer_foreign_keys: number }>(
            "PRAGMA defer_foreign_keys",
          )?.defer_foreign_keys,
        },
        {
          foreign_keys: 1,
          ignore_check_constraints: 0,
          defer_foreign_keys: 0,
        },
      );
      seedTwoVersions(driver);
      const initial = parentAndProofSnapshot(driver);

      // Parent tables declare no cascade policy for these relationships. The
      // child ledger's six default NO ACTION clauses own this behaviour.
      const parentAttacks: readonly (readonly [string, string, PublicationBindings])[] = [
        [
          "Session key UPDATE",
          `UPDATE platform_sessions SET session_id = 'session-renamed'
            WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
          SESSION_KEY,
        ],
        [
          "Session DELETE",
          `DELETE FROM platform_sessions
            WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
          SESSION_KEY,
        ],
        [
          "mutation key UPDATE",
          `UPDATE mutations SET turn_id = 'turn-renamed'
            WHERE org_id = ? AND agent_id = ? AND session_id = ? AND turn_id = 'turn-one'`,
          SESSION_KEY,
        ],
        [
          "mutation DELETE",
          `DELETE FROM mutations
            WHERE org_id = ? AND agent_id = ? AND session_id = ? AND turn_id = 'turn-one'`,
          SESSION_KEY,
        ],
        [
          "Transcript entry key UPDATE",
          `UPDATE platform_transcript_entries SET entry_id = 'entry-renamed'
            WHERE org_id = ? AND agent_id = ? AND session_id = ? AND entry_id = 'entry-one'`,
          SESSION_KEY,
        ],
        [
          "Transcript entry DELETE",
          `DELETE FROM platform_transcript_entries
            WHERE org_id = ? AND agent_id = ? AND session_id = ? AND entry_id = 'entry-one'`,
          SESSION_KEY,
        ],
        [
          "Workspace candidate key UPDATE",
          `UPDATE platform_workspace_manifest_candidates SET manifest_id = 'manifest-renamed'
            WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_id = 'manifest-one'`,
          SESSION_KEY,
        ],
        [
          "Workspace candidate DELETE",
          `DELETE FROM platform_workspace_manifest_candidates
            WHERE org_id = ? AND agent_id = ? AND session_id = ? AND manifest_id = 'manifest-one'`,
          SESSION_KEY,
        ],
      ];
      for (const [name, sql, bindings] of parentAttacks) {
        const failure = captureFailure(() => driver.execute(sql, bindings));
        assert.equal(failure instanceof SessionProofLedgerV12SchemaError, false, name);
        assert.match(failure.message, /FOREIGN KEY constraint failed/iu, name);
        assert.equal(driver.inTransaction, true, name);
        assert.deepEqual(parentAndProofSnapshot(driver), initial, name);
        assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), [], name);
      }

      driver.rollback();
      assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} composes the real proof ledger with real PSE selectors and rolls the whole caller transaction back`, () => {
    const driver = configure();
    try {
      driver.begin();
      driver.executeScript(REAL_FRAGMENT_PARENT_FIXTURES_SQL);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertSessionProofLedgerV12Schema(readFacade(driver));
      SESSION_EXECUTION_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertSessionExecutionV12Schema(readFacade(driver));

      seedProofParents(driver);
      insertTranscriptProof(driver, [...SESSION_KEY, 0, null, null]);
      insertWorkspaceProof(driver, [...SESSION_KEY, 0, null, "ABSENT", null]);
      insertFreshExecution(driver);

      const genesis = driver.queryOne<Record<string, unknown>>(`SELECT
        transcript_version, committed_transcript_head,
        workspace_version, workspace_manifest_id, row_version
        FROM platform_session_execution
        WHERE org_id = ? AND agent_id = ? AND session_id = ?`, SESSION_KEY);
      assert.deepEqual({ ...genesis }, {
        transcript_version: 0,
        committed_transcript_head: null,
        workspace_version: 0,
        workspace_manifest_id: null,
        row_version: 0,
      });

      insertTranscriptProof(driver, [...SESSION_KEY, 1, "entry-one", "turn-one"]);
      insertWorkspaceProof(driver, [
        ...SESSION_KEY,
        1,
        "manifest-one",
        "PRESENT",
        "turn-one",
      ]);
      driver.execute(`UPDATE platform_session_execution
        SET transcript_version = 1,
            committed_transcript_head = 'entry-one',
            workspace_version = 1,
            workspace_manifest_id = 'manifest-one',
            row_version = row_version + 1,
            updated_at_ms = max(updated_at_ms, ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})
        WHERE org_id = ? AND agent_id = ? AND session_id = ?`, SESSION_KEY);

      const selected = driver.queryOne<Record<string, unknown>>(`SELECT
        transcript_version, committed_transcript_head,
        workspace_version, workspace_manifest_id, row_version, updated_at_ms
        FROM platform_session_execution
        WHERE org_id = ? AND agent_id = ? AND session_id = ?`, SESSION_KEY);
      assert.equal(selected?.transcript_version, 1);
      assert.equal(selected?.committed_transcript_head, "entry-one");
      assert.equal(selected?.workspace_version, 1);
      assert.equal(selected?.workspace_manifest_id, "manifest-one");
      assert.equal(selected?.row_version, 1);

      const proofBeforeAttacks = proofSnapshot(driver);
      const historicalRewrite = captureFailure(() => driver.execute(`
        UPDATE platform_session_transcript_versions
        SET committed_transcript_head = committed_transcript_head
        WHERE org_id = ? AND agent_id = ? AND session_id = ? AND transcript_version = 0
      `, SESSION_KEY));
      assert.match(historicalRewrite.message, /Transcript versions are immutable/iu);

      driver.executeScript("PRAGMA recursive_triggers = OFF");
      const currentReplace = captureFailure(() => driver.execute(`
        INSERT OR REPLACE INTO platform_session_workspace_versions
        SELECT * FROM platform_session_workspace_versions
        WHERE org_id = ? AND agent_id = ? AND session_id = ? AND workspace_version = 1
      `, SESSION_KEY));
      assert.match(currentReplace.message, /Workspace versions cannot be replaced/iu);
      assert.deepEqual(proofSnapshot(driver), proofBeforeAttacks);

      const selectionBeforeRollback = { ...selected };
      const versionRollback = captureFailure(() => driver.execute(`UPDATE platform_session_execution
        SET transcript_version = 0,
            committed_transcript_head = NULL,
            workspace_version = 0,
            workspace_manifest_id = NULL,
            row_version = row_version + 1,
            updated_at_ms = max(updated_at_ms, ${SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL})
        WHERE org_id = ? AND agent_id = ? AND session_id = ?`, SESSION_KEY));
      assert.match(versionRollback.message, /update shape mismatch/iu);
      assert.deepEqual(
        {
          ...driver.queryOne(`SELECT transcript_version, committed_transcript_head,
            workspace_version, workspace_manifest_id, row_version, updated_at_ms
            FROM platform_session_execution
            WHERE org_id = ? AND agent_id = ? AND session_id = ?`, SESSION_KEY),
        },
        selectionBeforeRollback,
      );
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      assert.equal(driver.inTransaction, true);

      driver.rollback();
      assert.equal(driver.inTransaction, false);
      assert.deepEqual(
        driver.queryAll("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL"),
        [],
      );
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });
}
