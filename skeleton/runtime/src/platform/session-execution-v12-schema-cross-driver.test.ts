import { randomUUID } from "node:crypto";
import { createExecutionGraphForTestV12, executionForRealGraphForTestV12 } from "./session-execution-v12-real-parent-test-support.ts";
import { createPublishedProofHistoryForTestV12 } from "./session-local-retirement-v12-recovery-test-support.ts";
import { ordinaryCarrierForRealGraphForTestV12 } from "./ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts";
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

const SESSION_KEY=["org-A","agent-A","session-A"] as const;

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


  test(label+" keeps real route/proof parents immediate and owner parents deferred",async t=>{
    const h=await createExecutionGraphForTestV12(t,label);
    try{
      const before=h.snapshot();
      for(const assignments of [
        "lifecycle_state='RESTORING',prepared_route_id='route-missing'",
        "workspace_version=1,workspace_manifest_id=NULL",
      ]){
        h.db.exec("BEGIN IMMEDIATE");
        assert.throws(()=>h.update(assignments),/FOREIGN KEY constraint failed|update shape mismatch|prepared pointer requires its allocated PREPARED route|Workspace selector requires its exact next proof and previous owner/iu);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      }
      for(const column of ["current_turn_id","current_admin_operation_id"]){
        h.db.exec("BEGIN IMMEDIATE");h.update(column+"=?",[randomUUID()]);
        assert.equal("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction,true);
        assert.throws(()=>h.db.exec("COMMIT"),/FOREIGN KEY constraint failed/iu);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      }
      const carrier=ordinaryCarrierForRealGraphForTestV12(h);
      h.db.exec("BEGIN IMMEDIATE");const owner=carrier.pending();owner.insertParent();owner.insertRoot();h.clean();h.db.exec("COMMIT");
    }finally{h.rollback();h.db.close();}
  });

  test(label+" binds exact real nullable Transcript and Workspace proofs and rejects version rollback",async t=>{
    const source=await createPublishedProofHistoryForTestV12(t,label),h=executionForRealGraphForTestV12(source);
    try{
      assert.equal(h.current().transcript_version,1n);assert.equal(h.current().workspace_version,1n);
      assert.equal(h.current().committed_transcript_head,source.entryId);
      assert.equal(h.current().workspace_manifest_id,source.retirement.manifestId);h.clean();
      const before=h.snapshot();
      // The complete parent ledger now rejects historical proof drift at the write itself.
      for(const [table,column] of [["platform_session_transcript_versions","committed_transcript_head"],
        ["platform_session_workspace_versions","workspace_manifest_id"]]){
        h.db.exec("BEGIN IMMEDIATE");
        assert.throws(()=>h.db.prepare("UPDATE "+table+" SET "+column+"='decoy' WHERE org_id=? AND agent_id=? AND session_id=?")
          .run(...Object.values(h.S)),/immutable/iu);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      }
      for(const assignments of [
        "transcript_version=1,committed_transcript_head=NULL",
        "transcript_version=1,committed_transcript_head='entry-wrong'",
        "transcript_version=2,committed_transcript_head='entry-missing'",
        "workspace_version=1,workspace_manifest_id=NULL",
        "workspace_version=1,workspace_manifest_id='manifest-wrong'",
        "workspace_version=2,workspace_manifest_id=NULL",
        "transcript_version=0,committed_transcript_head=NULL",
        "workspace_version=0,workspace_manifest_id=NULL",
      ]){
        h.db.exec("BEGIN IMMEDIATE");assert.throws(()=>h.update(assignments),/update shape mismatch|FOREIGN KEY constraint failed|Workspace selector requires its exact next proof and previous owner/iu);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      }
      h.db.exec("BEGIN IMMEDIATE");
      assert.throws(()=>h.update("cwd='/workspace/project'"),/retired Session context changes require a new current owner/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      const carrier=ordinaryCarrierForRealGraphForTestV12(h);
      h.db.exec("BEGIN IMMEDIATE");const owner=carrier.pending();owner.insertParent();owner.insertRoot();h.clean();h.db.exec("COMMIT");
      h.db.exec("BEGIN IMMEDIATE");h.update("cwd='/workspace/project'");h.clean();h.db.exec("COMMIT");
      assert.equal(h.current().cwd,"/workspace/project");
      assert.equal(h.current().committed_transcript_head,source.entryId);
      assert.equal(h.current().workspace_manifest_id,source.retirement.manifestId);
    }finally{h.rollback();h.db.close();}
  });

  test(label+" accepts real same-step database time and structural env bytes without becoming the canonical codec",async t=>{
    const times:bigint[]=[];
    const h=await createExecutionGraphForTestV12(t,label,(_row,_attempt,read)=>{
      times.push(read("SELECT "+SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL+" AS now")[0]!.now as bigint);
    });
    try{
      const birth=h.current();assert.equal(birth.agent_env_json,"{}");assert.equal(birth.row_version,0n);
      const after=h.all("SELECT "+SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL+" AS now")[0]!.now as bigint;
      assert.ok((birth.updated_at_ms as bigint)>=times[0]!&&(birth.updated_at_ms as bigint)<=after);
      for(const env of [
        '{"A":"upper","_":"underscore","a":"lower","aa":"double","z":"last"}','{"A":"\\u000a"}',
        '{"z":"last","a":"first"}','{ "A": "space" }','{"A":"\\n"}',
      ]){h.db.exec("BEGIN IMMEDIATE");h.update("agent_env_json=?",[env]);h.clean();h.db.exec("COMMIT");}
      assert.equal(h.current().agent_env_json,'{"A":"\\n"}');assert.equal(h.current().row_version,5n);
      const before=h.snapshot();
      for(const env of ['{"a":"first","a":"duplicate"}','{"A\\u0000B":"value"}','[]']){
        h.db.exec("BEGIN IMMEDIATE");assert.throws(()=>h.update("agent_env_json=?",[env]),/update shape mismatch|constraint failed/iu);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      }
    }finally{h.rollback();h.db.close();}
  });
}
