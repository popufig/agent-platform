import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test, { type TestContext } from "node:test";

import BetterSqlite3 from "better-sqlite3";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
import { createRealSessionGraphV12, readCompleteSessionSchemaForTestV12 } from "./session-authority-v12-real-session-test-support.ts";
import { createPublishedProofHistoryForTestV12 } from "./session-local-retirement-v12-recovery-test-support.ts";

/** Complete retained Fleet capture graph; observations are synthetic, not external-effect evidence. */
async function withPublishedWorkspace(
  t: TestContext,
  label: "node:sqlite" | "better-sqlite3",
  body: (h: Awaited<ReturnType<typeof createFleetCaptureGraphV12>>) => void,
): Promise<void> {
  const h = await createFleetCaptureGraphV12(t, label);
  const { db, all, S, captureM, captureW, retirementId } = h;
  try {
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
    db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='READY',claim_secret_hash=NULL,
      claim_expires_at_ms=NULL,ready_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
    h.insert("platform_session_workspace_versions", { ...S, workspace_version: 1,
      workspace_manifest_id: "candidate-one", workspace_state: "PRESENT", publication_mutation_id: captureM });
    db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,workspace_version=1,workspace_manifest_id='candidate-one',
      row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
      .run(...Object.values(S));
    db.prepare(`UPDATE mutations SET status='COMMITTED',committed_context_digest=?,ended_at_ms=${NOW} WHERE turn_id=?`)
      .run("a".repeat(64), captureM);
    db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',
      row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
      .run(...Object.values(S));
    db.prepare(`UPDATE route_retirements SET state='CAPTURED',outcome='CAPTURED',captured_manifest_id='candidate-one',
      captured_workspace_revision=1,capture_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(captureW, retirementId);
    assert.deepEqual(all("PRAGMA foreign_key_check"), []);
    db.exec("COMMIT");
    assert.deepEqual(all("SELECT workspace_version,workspace_manifest_id,required_publication_status FROM platform_session_workspace_versions WHERE session_id=? ORDER BY workspace_version", [S.session_id]).map(row => ({ ...row })), [
      { workspace_version: 0n, workspace_manifest_id: null, required_publication_status: null },
      { workspace_version: 1n, workspace_manifest_id: "candidate-one", required_publication_status: "COMMITTED" },
    ]);
    body(h);
  } finally {
    if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK");
    db.close();
  }
}

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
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

async function realProofDriver(t: TestContext, label: "node:sqlite" | "better-sqlite3") {
  return proofDriver(await createRealSessionGraphV12(t, label), label);
}

function proofDriver(h: Awaited<ReturnType<typeof createRealSessionGraphV12>>, label: "node:sqlite" | "better-sqlite3") {
  const database = h.db;
  const driver: Driver = {
    label,
    get inTransaction() { return "isTransaction" in database ? database.isTransaction : database.inTransaction; },
    execute(sql, bindings = []) { database.prepare(sql).run(...bindings); },
    executeScript(sql) { database.exec(sql); },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() { database.exec("BEGIN IMMEDIATE"); },
    rollback() { database.exec("ROLLBACK"); },
    close() { database.close(); },
  };
  assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
  return { driver, key: Object.values(h.S) as [string, string, string] };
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

function runMutationAttackMatrix(driver: Driver, key: SessionKey, alternateTranscriptPublisher: string, alternateWorkspacePublisher: string): void {
  driver.executeScript("PRAGMA recursive_triggers=OFF");
  assert.equal(driver.queryOne<{ recursive_triggers: number }>("PRAGMA recursive_triggers")?.recursive_triggers, 0);
  const initial = parentAndProofSnapshot(driver);
  for (const [table, versionColumn, kind] of [
    ["platform_session_transcript_versions", "transcript_version", "Transcript"],
    ["platform_session_workspace_versions", "workspace_version", "Workspace"],
  ] as const) {
    const columns = driver.queryAll<{ name: string; hidden: number }>(`PRAGMA table_xinfo(${table})`)
      .filter(column => column.hidden === 0).map(column => column.name).join(",");
    const where = `org_id=? AND agent_id=? AND session_id=? AND ${versionColumn}=?`;
    for (const version of [0, 1]) {
      const values = [...key, version];
      assert.equal(driver.queryAll(`SELECT * FROM ${table} WHERE ${where}`, values).length, 1);
      const replacement = kind === "Workspace" && version > 0 ?
        /Workspace versions cannot be replaced|Workspace proof birth requires its exact current publisher/u :
        new RegExp(kind + " versions cannot be replaced", "u");
      for (const [sql, expected] of [
        [`UPDATE ${table} SET publication_mutation_id=publication_mutation_id WHERE ${where}`, new RegExp(kind + " versions are immutable", "u")],
        [`DELETE FROM ${table} WHERE ${where}`, new RegExp(kind + " versions are retained", "u")],
        [`REPLACE INTO ${table} (${columns}) SELECT ${columns} FROM ${table} WHERE ${where}`, replacement],
        [`INSERT OR REPLACE INTO ${table} (${columns}) SELECT ${columns} FROM ${table} WHERE ${where}`, replacement],
        [`UPDATE OR REPLACE ${table} SET publication_mutation_id=publication_mutation_id WHERE ${where}`, new RegExp(kind + " versions are immutable", "u")],
        [`INSERT INTO ${table} (${columns}) SELECT ${columns} FROM ${table} WHERE ${where}
          ON CONFLICT(org_id,agent_id,session_id,${versionColumn}) DO UPDATE SET publication_mutation_id=excluded.publication_mutation_id`, replacement],
      ] as const) {
        assert.throws(() => driver.execute(sql, values), expected);
        assert.equal(driver.inTransaction, true);
        assert.deepEqual(parentAndProofSnapshot(driver), initial);
        assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      }
    }
    // The alternate publisher is a distinct actual COMMITTED mutation in this same Session,
    // not the formerly fabricated turn-two parent. Only the attributed history bytes change.
    const alternate = kind === "Transcript" ? alternateTranscriptPublisher : alternateWorkspacePublisher;
    assert.equal(driver.queryAll("SELECT * FROM mutations WHERE org_id=? AND agent_id=? AND session_id=? AND turn_id=? AND status='COMMITTED'", [...key, alternate]).length, 1);
    const projection = columns.split(",").map(column => column === "publication_mutation_id" ? "?" : column).join(",");
    for (const verb of ["REPLACE", "INSERT OR REPLACE"]) {
      assert.throws(() => driver.execute(`${verb} INTO ${table} (${columns}) SELECT ${projection} FROM ${table} WHERE ${where}`, [...[alternate], ...key, 1]),
        kind === "Transcript" ? /Transcript versions cannot be replaced/u : /Workspace versions cannot be replaced|Workspace proof birth requires its exact current publisher/u);
      assert.deepEqual(parentAndProofSnapshot(driver), initial);
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
    }
  }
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
  test(`${label}: real-parent ledger has actual Transcript and ordinary Workspace history`, async t => {
    const h = await createPublishedProofHistoryForTestV12(t, label);
    try {
      assert.deepEqual(h.all("SELECT transcript_version FROM platform_session_transcript_versions WHERE session_id=? ORDER BY transcript_version", [h.S.session_id])
        .map(row => row.transcript_version), [0n, 1n]);
      assert.deepEqual(h.all("SELECT workspace_version FROM platform_session_workspace_versions WHERE session_id=? ORDER BY workspace_version", [h.S.session_id])
        .map(row => row.workspace_version), [0n, 1n]);
      assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    } finally { h.db.close(); }
  });
  for (const recursiveTriggers of [true, false]) {
    test(`${label}: real-parent ledger retains genesis and published Workspace with recursive_triggers ${recursiveTriggers}`, async t => {
      await withPublishedWorkspace(t, label, h => {
        const { db, all, S } = h;
        db.exec(`PRAGMA recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}; BEGIN IMMEDIATE`);
        assert.equal(Number(all("PRAGMA recursive_triggers")[0]!.recursive_triggers), recursiveTriggers ? 1 : 0);
        assert.equal(all("PRAGMA foreign_keys")[0]!.foreign_keys, 1n);
        assert.equal(all("PRAGMA ignore_check_constraints")[0]!.ignore_check_constraints, 0n);
        assert.equal(all("PRAGMA defer_foreign_keys")[0]!.defer_foreign_keys, 0n);
        const table = "platform_session_workspace_versions";
        const columns = all(`PRAGMA table_xinfo(${table})`).filter(c => c.hidden === 0n).map(c => c.name).join(",");
        const snapshot = () => [table, "platform_session_execution", "mutations", "workspace_operations",
          "platform_workspace_manifest_candidates", "route_retirements"].map(name => all(`SELECT * FROM ${name}`));
        const before = snapshot();
        for (const version of [0, 1]) {
          const where = "org_id=? AND agent_id=? AND session_id=? AND workspace_version=?";
          const values = [...Object.values(S), version];
          // The complete composition also rejects historical publisher re-entry before the
          // fragment's collision guard. Neither path admits a replacement; schema-only tests
          // separately attribute the exact no-replace trigger without assuming trigger order.
          const replacementFailure = version === 0 ? /Workspace versions cannot be replaced/u :
            /Workspace proof birth requires its exact current publisher|Workspace versions cannot be replaced/u;
          assert.equal(all(`SELECT * FROM ${table} WHERE ${where}`, values).length, 1, "attack must target an actual retained row");
          for (const [sql, message] of [
            [`UPDATE ${table} SET publication_mutation_id=publication_mutation_id WHERE ${where}`, /Workspace versions are immutable/u],
            [`DELETE FROM ${table} WHERE ${where}`, /Workspace versions are retained/u],
            [`UPDATE OR REPLACE ${table} SET publication_mutation_id=publication_mutation_id WHERE ${where}`, /Workspace versions are immutable/u],
            [`REPLACE INTO ${table} (${columns}) SELECT ${columns} FROM ${table} WHERE ${where}`, replacementFailure],
            [`INSERT OR REPLACE INTO ${table} (${columns}) SELECT ${columns} FROM ${table} WHERE ${where}`, replacementFailure],
            [`INSERT INTO ${table} (${columns}) SELECT ${columns} FROM ${table} WHERE ${where}
              ON CONFLICT(org_id,agent_id,session_id,workspace_version) DO UPDATE SET publication_mutation_id=excluded.publication_mutation_id`, replacementFailure],
          ] as const) {
            assert.throws(() => db.prepare(sql).run(...values), message);
            assert.deepEqual(snapshot(), before);
            assert.deepEqual(all("PRAGMA foreign_key_check"), []);
          }
        }
        // Different-byte replacement is still forbidden, rather than admitted as another historical fact.
        assert.throws(() => db.prepare(`INSERT OR REPLACE INTO ${table} (${columns})
          SELECT org_id,agent_id,session_id,workspace_version,NULL,'EXPIRED',publication_mutation_id
          FROM ${table} WHERE session_id=? AND workspace_version=1`).run(S.session_id), /Workspace proof birth requires its exact current publisher|Workspace versions cannot be replaced/u);
        assert.deepEqual(snapshot(), before);
        db.exec("ROLLBACK");
        assert.deepEqual(snapshot(), before);
      });
    });
  }

  test(`${label}: real-parent ledger rejects changing or deleting a settled capture publisher`, async t => {
    await withPublishedWorkspace(t, label, h => {
      const { db, all, captureM } = h;
      const snapshot = () => ["mutations", "platform_session_workspace_versions", "platform_session_execution"]
        .map(name => all(`SELECT * FROM ${name}`));
      const before = snapshot();
      db.exec("BEGIN IMMEDIATE");
      for (const sql of [
        "UPDATE mutations SET turn_id='forged-publisher' WHERE turn_id=?",
        "DELETE FROM mutations WHERE turn_id=?",
        "UPDATE mutations SET status='ABORTED',ended_at_ms=ended_at_ms WHERE turn_id=?",
      ]) {
        assert.throws(() => db.prepare(sql).run(captureM), /mutation authority identity changed|immutable|retained|transition|terminal/u);
        assert.deepEqual(snapshot(), before);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []);
      }
      db.exec("ROLLBACK");
      assert.deepEqual(snapshot(), before);
    });
  });

  test(`${label} attributes each singly missing proof-ledger parent without FK-order dependence`, async t => {
    const schema = await readCompleteSessionSchemaForTestV12(t, label);
    for (const [missingParent, ledgerTable] of [
      ["platform_sessions", "platform_session_transcript_versions"],
      ["mutations", "platform_session_transcript_versions"],
      ["platform_transcript_entries", "platform_session_transcript_versions"],
      ["platform_workspace_manifest_candidates", "platform_session_workspace_versions"],
    ] as const) {
      const driver = configure();
      try {
        driver.begin();
        for (const object of schema) driver.executeScript(object.sql);
        // Full composition retains cross-guards; the eight-object fragment assertion alone
        // cannot certify this larger ownership domain. Check exact installed bytes.
        for (const object of schema) assert.equal(driver.queryOne<{ sql: string }>("SELECT sql FROM sqlite_schema WHERE name=?", [object.name])?.sql, object.sql);
        driver.executeScript(`DROP TABLE ${missingParent}`);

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

  test(`${label} unsafe PRAGMAs demonstrate the proof ledger depends on the connection contract`, async t => {
    const { driver: foreignKeysOff } = await realProofDriver(t, label);
    const orphan = ["orphan-org", "orphan-agent", "orphan-session"] as const;
    try {
      const before = proofSnapshot(foreignKeysOff);
      foreignKeysOff.begin();
      assert.throws(() => insertTranscriptProof(foreignKeysOff, [...orphan, 0, null, null]), /FOREIGN KEY constraint failed/u);
      assert.throws(() => insertWorkspaceProof(foreignKeysOff, [...orphan, 0, null, "ABSENT", null]), /FOREIGN KEY constraint failed/u);
      foreignKeysOff.rollback();
      // Deliberately corrupt only this private test connection, outside the transaction.
      foreignKeysOff.executeScript("PRAGMA foreign_keys=OFF");
      assert.equal(foreignKeysOff.queryOne<{ foreign_keys: number }>("PRAGMA foreign_keys")?.foreign_keys, 0);
      foreignKeysOff.begin();
      insertTranscriptProof(foreignKeysOff, [...orphan, 0, null, null]);
      insertWorkspaceProof(foreignKeysOff, [...orphan, 0, null, "ABSENT", null]);
      assert.equal(foreignKeysOff.queryAll("SELECT * FROM platform_session_transcript_versions WHERE session_id='orphan-session'").length, 1);
      assert.equal(foreignKeysOff.queryAll("SELECT * FROM platform_session_workspace_versions WHERE session_id='orphan-session'").length, 1);
      assert.equal(foreignKeysOff.queryAll("PRAGMA foreign_key_check").length, 2, "unsafe writes are demonstrably orphaned, never positive authority evidence");
      foreignKeysOff.rollback();
      foreignKeysOff.executeScript("PRAGMA foreign_keys=ON");
      assert.deepEqual(proofSnapshot(foreignKeysOff), before);
      assert.deepEqual(foreignKeysOff.queryAll("PRAGMA foreign_key_check"), []);
    } finally {
      if (foreignKeysOff.inTransaction) foreignKeysOff.rollback();
      foreignKeysOff.close();
    }

    const { driver: checksIgnored, key } = await realProofDriver(t, label);
    try {
      const before = proofSnapshot(checksIgnored);
      checksIgnored.begin();
      assert.throws(() => insertTranscriptProof(checksIgnored, [...key, 1, null, null]), /CHECK constraint failed/u);
      assert.throws(() => insertWorkspaceProof(checksIgnored, [...key, -1, null, "ABSENT", null]), /CHECK constraint failed/u);
      checksIgnored.executeScript("PRAGMA ignore_check_constraints=ON");
      assert.equal(checksIgnored.queryOne<{ ignore_check_constraints: number }>("PRAGMA ignore_check_constraints")?.ignore_check_constraints, 1);
      insertTranscriptProof(checksIgnored, [...key, 1, null, null]);
      // The final composition still rejects the original positive-version invalid-publisher
      // attack. A negative-version row separately proves that ignored CHECKs remain unsafe.
      assert.throws(() => insertWorkspaceProof(checksIgnored, [...key, 1, null, "PRESENT", null]),
        /Workspace proof birth requires its exact current publisher/u);
      insertWorkspaceProof(checksIgnored, [...key, -1, null, "ABSENT", null]);
      assert.deepEqual({ ...checksIgnored.queryOne("SELECT transcript_version,committed_transcript_head,publication_mutation_id FROM platform_session_transcript_versions WHERE transcript_version=1") },
        { transcript_version: 1, committed_transcript_head: null, publication_mutation_id: null });
      assert.deepEqual({ ...checksIgnored.queryOne("SELECT workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id FROM platform_session_workspace_versions WHERE workspace_version=-1") },
        { workspace_version: -1, workspace_manifest_id: null, workspace_state: "ABSENT", publication_mutation_id: null });
      assert.deepEqual(checksIgnored.queryAll("PRAGMA foreign_key_check"), [], "CHECK corruption is not an FK violation");
      checksIgnored.rollback();
      checksIgnored.executeScript("PRAGMA ignore_check_constraints=OFF");
      assert.deepEqual(proofSnapshot(checksIgnored), before);
      assert.deepEqual(checksIgnored.queryAll("PRAGMA foreign_key_check"), []);
    } finally {
      if (checksIgnored.inTransaction) checksIgnored.rollback();
      checksIgnored.close();
    }

    const schema = await readCompleteSessionSchemaForTestV12(t, label);
    const foreignKeysDeferred = configure();
    try {
      foreignKeysDeferred.begin();
      for (const object of schema) foreignKeysDeferred.executeScript(object.sql);
      assert.throws(() => insertTranscriptProof(foreignKeysDeferred, [...orphan, 0, null, null]), /FOREIGN KEY constraint failed/u);
      assert.throws(() => insertWorkspaceProof(foreignKeysDeferred, [...orphan, 0, null, "ABSENT", null]), /FOREIGN KEY constraint failed/u);
      foreignKeysDeferred.executeScript("PRAGMA defer_foreign_keys=ON");
      assert.equal(foreignKeysDeferred.queryOne<{ defer_foreign_keys: number }>("PRAGMA defer_foreign_keys")?.defer_foreign_keys, 1);
      insertTranscriptProof(foreignKeysDeferred, [...orphan, 0, null, null]);
      insertWorkspaceProof(foreignKeysDeferred, [...orphan, 0, null, "ABSENT", null]);
      assert.equal(foreignKeysDeferred.queryAll("SELECT * FROM platform_session_transcript_versions").length, 1);
      assert.equal(foreignKeysDeferred.queryAll("SELECT * FROM platform_session_workspace_versions").length, 1);
      assert.throws(() => foreignKeysDeferred.executeScript("COMMIT"), /FOREIGN KEY constraint failed/u);
      assert.equal(foreignKeysDeferred.inTransaction, true);
      assert.equal(foreignKeysDeferred.queryAll("PRAGMA foreign_key_check").length, 2);
      foreignKeysDeferred.rollback();
      assert.equal(foreignKeysDeferred.inTransaction, false);
      assert.deepEqual(foreignKeysDeferred.queryAll("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL"), []);
    } finally {
      if (foreignKeysDeferred.inTransaction) foreignKeysDeferred.rollback();
      foreignKeysDeferred.close();
    }
  });

  test(`${label} with complete BINARY parents rejects invalid, case-varied, and cross-Session INSERTs immediately`, async t => {
    const h = await createPublishedProofHistoryForTestV12(t, label), { driver, key } = proofDriver(h, label);
    const other = Object.values(h.sessions[1]!.S) as [string, string, string];
    try {
      const before = parentAndProofSnapshot(driver);
      driver.begin();
      const wrongCase = [key[0].toUpperCase(), key[1], key[2]] as const;
      assert.notEqual(wrongCase[0], key[0]);
      assert.throws(() => insertTranscriptProof(driver, [...wrongCase, 0, h.entryId, h.turnId]), /CHECK constraint failed/u);
      assert.throws(() => insertWorkspaceProof(driver, [...other, 1, null, "PRESENT", h.retirement.adminId]), /Workspace proof birth requires its exact current publisher/u);
      assert.throws(() => insertTranscriptProof(driver, [...wrongCase, 0, null, null]), /FOREIGN KEY constraint failed/u);
      assert.throws(() => insertTranscriptProof(driver, [...other, 1, h.entryId, h.turnId]), /FOREIGN KEY constraint failed/u);
      assert.throws(() => insertWorkspaceProof(driver, [...other, 1, String(h.retirement.manifestId), "PRESENT", h.retirement.adminId]), /Workspace proof birth requires its exact current publisher/u);
      for (const [version, state] of [[2, "ABSENT"], [3, "EXPIRED"]] as const)
        assert.throws(() => insertWorkspaceProof(driver, [...key, version, null, state, h.retirement.adminId]), /Workspace proof birth requires its exact current publisher/u);
      assert.deepEqual(parentAndProofSnapshot(driver), before);
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
      driver.rollback();
      assert.deepEqual(parentAndProofSnapshot(driver), before);
    } finally { if (driver.inTransaction) driver.rollback(); driver.close(); }
  });

  test(`${label} NOCASE-parent counterexample proves proof FK equality depends on parent-key collation`, async t => {
    // Deliberate trusted schema corruption before real genesis. Keep the entire parent schema,
    // every original parent trigger, real attribution, and all FK enforcement; alter only collation.
    const h = await createRealSessionGraphV12(t, label, 1, 1, database => {
      const rows = database.prepare("SELECT type,sql FROM sqlite_schema WHERE tbl_name='platform_sessions' AND sql IS NOT NULL ORDER BY rowid").all() as Array<{type:string;sql:string}>;
      const table = rows.find(row => row.type === "table"); assert.ok(table);
      const corrupted = table.sql.replace("org_id TEXT COLLATE BINARY NOT NULL", "org_id TEXT COLLATE NOCASE NOT NULL");
      assert.notEqual(corrupted, table.sql);
      database.exec("DROP TABLE platform_sessions"); database.exec(corrupted);
      for (const row of rows) if (row.type !== "table") database.exec(row.sql);
    });
    const { driver, key } = proofDriver(h, label);
    try {
      const parentPrimaryKey = driver.queryOne<{ name: string }>("SELECT name FROM pragma_index_list('platform_sessions') WHERE origin='pk'");
      assert.ok(parentPrimaryKey);
      assert.deepEqual(driver.queryAll<{name:string;coll:string;key:number}>("SELECT name,coll,key FROM pragma_index_xinfo(?) WHERE key=1 ORDER BY seqno", [parentPrimaryKey.name])
        .map(row => ({...row})), [{name:"org_id",coll:"NOCASE",key:1},{name:"agent_id",coll:"BINARY",key:1},{name:"session_id",coll:"BINARY",key:1}]);
      const before = parentAndProofSnapshot(driver);
      const uppercase = [key[0].toUpperCase(), key[1], key[2]] as const; assert.notEqual(uppercase[0], key[0]);
      driver.begin();
      insertTranscriptProof(driver, [...uppercase, 0, null, null]);
      insertWorkspaceProof(driver, [...uppercase, 0, null, "ABSENT", null]);
      assert.equal(driver.queryAll("SELECT * FROM platform_session_transcript_versions WHERE org_id=? COLLATE BINARY", [uppercase[0]]).length, 1);
      assert.equal(driver.queryAll("SELECT * FROM platform_session_workspace_versions WHERE org_id=? COLLATE BINARY", [uppercase[0]]).length, 1);
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), [], "unsafe parent collation admits distinct BINARY child identities");
      driver.rollback();
      assert.deepEqual(parentAndProofSnapshot(driver), before);
    } finally { if (driver.inTransaction) driver.rollback(); driver.close(); }
  });

  test(`${label} proves STRICT storage classes and WITHOUT ROWID without treating bindings as prevalidated`, async t => {
    const schema = await readCompleteSessionSchemaForTestV12(t, label);
    const driver = configure();
    try {
      // This probe isolates STRICT storage conversion from SQLite's FK
      // comparison of the pre-storage bound value. Separate tests above keep
      // foreign_keys=ON and prove BINARY ancestry plus the exact deferred publisher key.
      driver.executeScript("PRAGMA foreign_keys = OFF");
      assert.equal(
        driver.queryOne<{ readonly foreign_keys: number }>("PRAGMA foreign_keys")?.foreign_keys,
        0,
      );
      driver.begin();
      for (const object of schema) driver.executeScript(object.sql);
      // No fabricated numeric-identity Session parents. This is explicitly a storage-class
      // probe under an unsafe connection, not evidence that these orphan rows are authorized.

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
      assert.deepEqual(driver.queryAll<{ table: string; parent: string }>("PRAGMA foreign_key_check")
        .map(row => [row.table, row.parent]).sort(), [
          ["platform_session_transcript_versions", "platform_sessions"],
          ["platform_session_transcript_versions", "platform_sessions"],
          ["platform_session_workspace_versions", "platform_sessions"],
        ]);
      driver.rollback();
      assert.deepEqual(explicitLedgerSchemaBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} rejects every mutation family for genesis and history even with recursive_triggers OFF`, async t => {
    const h = await createPublishedProofHistoryForTestV12(t, label);
    const { driver, key } = proofDriver(h, label);
    try {
      driver.begin();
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
      const before = parentAndProofSnapshot(driver);
      runMutationAttackMatrix(driver, key, h.retirement.adminId, h.turnId);
      driver.rollback();
      assert.deepEqual(parentAndProofSnapshot(driver), before);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${label} safe PRAGMAs retain every actual proof parent with declared NO ACTION ancestry`, async t => {
    const h = await createPublishedProofHistoryForTestV12(t, label), { driver, key } = proofDriver(h, label);
    try {
      driver.begin();
      assert.equal(driver.queryOne<{foreign_keys:number}>("PRAGMA foreign_keys")?.foreign_keys, 1);
      assert.equal(driver.queryOne<{ignore_check_constraints:number}>("PRAGMA ignore_check_constraints")?.ignore_check_constraints, 0);
      assert.equal(driver.queryOne<{defer_foreign_keys:number}>("PRAGMA defer_foreign_keys")?.defer_foreign_keys, 0);
      const initial = parentAndProofSnapshot(driver);
      for (const [table, identity, id] of [
        ["platform_sessions", "session_id", h.S.session_id],
        ["mutations", "turn_id", h.turnId],
        ["platform_transcript_entries", "entry_id", h.entryId],
        ["platform_workspace_manifest_candidates", "manifest_id", h.retirement.manifestId],
      ] as const) {
        const where = `org_id=? AND agent_id=? AND session_id=? AND ${identity}=?`;
        const values = [...key, id];
        assert.equal(driver.queryAll(`SELECT * FROM ${table} WHERE ${where}`, values).length, 1);
        // Full parents also retain themselves. Do not assume an FK error outranks their own
        // identity/retention triggers; missing-table/column errors are never accepted here.
        for (const sql of [`UPDATE ${table} SET ${identity}='renamed-proof-parent' WHERE ${where}`, `DELETE FROM ${table} WHERE ${where}`]) {
          assert.throws(() => driver.execute(sql, values), /immutable|retained|authority identity changed|Workspace candidate state cannot reopen or renew ownership/iu);
          assert.equal(driver.inTransaction, true);
          assert.deepEqual(parentAndProofSnapshot(driver), initial);
          assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
        }
      }
      for (const table of ["platform_session_transcript_versions", "platform_session_workspace_versions"])
        for (const row of driver.queryAll<{on_update:string;on_delete:string}>(`PRAGMA foreign_key_list(${table})`)) {
          assert.equal(row.on_update, "NO ACTION"); assert.equal(row.on_delete, "NO ACTION");
        }
      driver.rollback();
      assert.deepEqual(parentAndProofSnapshot(driver), initial);
    } finally { if (driver.inTransaction) driver.rollback(); driver.close(); }
  });

  test(`${label} composes the real proof ledger with real PSE selectors and rolls the whole caller transaction back`, async t => {
    for (const kind of ["transcript", "workspace"] as const) {
      const injected = new Error("deliberate rollback after complete " + kind + " publication");
      let before: unknown, reached = false;
      const probe: import("./session-local-retirement-v12-recovery-test-support.ts").ProofPublicationProbeForTestV12 = (point, h) => {
        const snapshot = () => ["platform_session_execution", "platform_session_transcript_versions", "platform_session_workspace_versions",
          "mutations", "platform_transcript_entries", "platform_transcript_actions", "platform_transcript_action_attempts",
          "platform_transcript_action_first_plans", "workspace_operations", "platform_workspace_manifest_candidates",
          "platform_session_route_retirements", "route_generations", "route_batches", "route_scopes"]
          .map(table => h.all(`SELECT * FROM ${table}`));
        if (point === "before") { before = snapshot(); return; }
        reached = true;
        const p = h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", Object.values(h.S))[0]!;
        assert.equal(p.transcript_version, 1n);
        assert.equal(p.workspace_version, kind === "workspace" ? 1n : 0n);
        assert.notDeepEqual(snapshot(), before, "the caller transaction must have real uncommitted publication effects");
        const selected = snapshot();
        assert.throws(() => h.db.prepare("UPDATE platform_session_transcript_versions SET committed_transcript_head=committed_transcript_head WHERE session_id=? AND transcript_version=0").run(h.S.session_id), /Transcript versions are immutable/u);
        if (kind === "workspace") {
          h.db.exec("PRAGMA recursive_triggers=OFF");
          assert.throws(() => h.db.prepare(`INSERT OR REPLACE INTO platform_session_workspace_versions
            (org_id,agent_id,session_id,workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id)
            SELECT org_id,agent_id,session_id,workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id
            FROM platform_session_workspace_versions WHERE session_id=? AND workspace_version=1`).run(h.S.session_id),
            /Workspace proof birth requires its exact current publisher|Workspace versions cannot be replaced/u);
        }
        assert.throws(() => h.db.prepare(`UPDATE platform_session_execution SET transcript_version=0,committed_transcript_head=NULL,
          workspace_version=0,workspace_manifest_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
          WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S)),
          kind === "workspace" ? /Workspace selector requires its exact next proof and previous owner/u : /update shape mismatch/u);
        assert.deepEqual(snapshot(), selected);
        assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
        h.db.exec("ROLLBACK");
        assert.deepEqual(snapshot(), before, "all actual publication rows and selectors roll back together");
        assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
        throw injected;
      };
      await assert.rejects(createPublishedProofHistoryForTestV12(t, label, { [kind]: probe }), error => error === injected);
      assert.equal(reached, true);
    }
  });
}
