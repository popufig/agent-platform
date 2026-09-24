import { createOrdinaryCarrierGraphForTestV12, type OrdinaryPurposeTestRow } from "./ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts";
import { INTERACTION_TEST_NOW as NOW } from "./session-interaction-v12-real-parent-test-support.ts";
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


for (const [label] of DRIVER_FACTORIES) {
  test(label + " proves real parent-first success, orphan-COMMIT failure, and global mutation-first refusal", async t => {
    const h=await createOrdinaryCarrierGraphForTestV12(t,label);
    try {
      h.db.exec("BEGIN IMMEDIATE");const first=h.pending();first.insertParent();first.insertRoot();h.clean();h.db.exec("COMMIT");
      h.db.exec("BEGIN IMMEDIATE");
      h.db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(first.id);
      h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,row_version=row_version+1,
        updated_at_ms=max(updated_at_ms,${NOW}) WHERE current_admin_operation_id=?`).run(first.id);
      h.clean();h.db.exec("COMMIT");
      const before=h.snapshot();
      h.db.exec("BEGIN IMMEDIATE");const orphan=h.pending(1);orphan.insertParent();
      assert.throws(()=>h.db.exec("COMMIT"),/FOREIGN KEY constraint failed/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);
      h.db.exec("BEGIN IMMEDIATE");const wrong=h.pending(1);wrong.insertParent();
      assert.throws(()=>{wrong.insertRoot({...h.S});h.db.exec("COMMIT");},/purpose parent topology|Session authority|FOREIGN KEY/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);
      h.db.exec("BEGIN IMMEDIATE");const rootFirst=h.pending(1);
      assert.throws(()=>rootFirst.insertRoot(),/purpose parent topology/iu);
      assert.equal(h.all("SELECT * FROM mutations WHERE turn_id=?",[rootFirst.id]).length,0);
      h.rollback();assert.deepEqual(h.snapshot(),before);
      h.db.exec("BEGIN IMMEDIATE");const late=h.pending(1,first.id);
      assert.throws(()=>late.insertParent(),/birth is not exact/iu);
      h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
    } finally {h.rollback();h.db.close();}
  });

  test(label + " rejects partial nullable tuples and missing immediate parents before root birth can commit", async t => {
    const h=await createOrdinaryCarrierGraphForTestV12(t,label);
    try {
      const c=h.sessions[0]!.C;
      const cases:readonly [string,OrdinaryPurposeTestRow][]=[
        ["partial route",{route_id:"missing-route"}],
        ["missing route",{route_id:"missing-route",generation:1,sandbox_instance_id:"missing-instance",route_deployment_epoch:1}],
        ["missing source C",{config_version:99}],
        ["partial target C",{target_config_version:c.config_version}],
        ["missing target C",{target_config_version:99,target_configuration_digest:c.configuration_digest,target_resolved_bundle_digest:c.resolved_bundle_digest}],
      ];
      for (const [name,overrides] of cases) {
        const before=h.snapshot();h.db.exec("BEGIN IMMEDIATE");const owner=h.pending();
        assert.throws(()=>owner.insertParent(overrides),/constraint failed|birth is not exact/iu,name);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
      }
      h.db.exec("BEGIN IMMEDIATE");const valid=h.pending();valid.insertParent();valid.insertRoot();h.clean();h.db.exec("COMMIT");
    } finally {h.rollback();h.db.close();}
  });

  for (const recursiveTriggers of [true,false]) {
    test(label + " preserves real retained bytes against every conflict spelling, recursion=" + recursiveTriggers, async t => {
      const h=await createOrdinaryCarrierGraphForTestV12(t,label);
      try {
        h.db.exec("PRAGMA recursive_triggers="+(recursiveTriggers?"ON":"OFF")+"; BEGIN IMMEDIATE");
        const owner=h.pending();owner.insertParent();owner.insertRoot();h.clean();h.db.exec("COMMIT");
        const before=h.snapshot(),table="platform_ordinary_admin_mutation_purposes";
        const attacks:readonly [string,RegExp][]=[
          ["UPDATE "+table+" SET purpose=purpose",/immutable/iu],
          ["UPDATE OR REPLACE "+table+" SET purpose=purpose",/immutable/iu],
          ["DELETE FROM "+table,/retained/iu],
          ["REPLACE INTO "+table+" SELECT * FROM "+table,/cannot be replaced/iu],
          ["INSERT OR REPLACE INTO "+table+" SELECT * FROM "+table,/cannot be replaced/iu],
          ["INSERT OR IGNORE INTO "+table+" SELECT * FROM "+table,/cannot be replaced/iu],
          ["INSERT INTO "+table+" SELECT * FROM "+table+" WHERE 1 ON CONFLICT(org_id,agent_id,session_id,admin_operation_id) DO UPDATE SET purpose=excluded.purpose",/cannot be replaced/iu],
          ["INSERT INTO "+table+" SELECT * FROM "+table+" WHERE 1 ON CONFLICT(org_id,agent_id,session_id,admin_operation_id) DO NOTHING",/cannot be replaced/iu],
        ];
        for (const [sql,expected] of attacks) {
          assert.throws(()=>{h.db.exec("BEGIN IMMEDIATE");h.db.exec(sql);h.db.exec("COMMIT");},expected);
          h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
        }
      } finally {h.rollback();h.db.close();}
    });
  }

  test(label + " unsafe PRAGMAs remain explicit counterexamples on complete real parent schemas", async t => {
    for (const policy of ["foreign_keys","ignore_check_constraints","defer_foreign_keys"] as const) {
      const h=await createOrdinaryCarrierGraphForTestV12(t,label);
      try {
        const before=h.snapshot();
        h.db.exec("BEGIN IMMEDIATE");const control=h.pending();
        const override:OrdinaryPurposeTestRow=policy==="ignore_check_constraints"?{target_config_version:1}:{config_version:99};
        assert.throws(()=>control.insertParent(override),/CHECK constraint failed|FOREIGN KEY constraint failed/iu);
        h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
        // Deliberately unsafe connection: this is not an authorized success graph.
        if(policy==="foreign_keys")h.db.exec("PRAGMA foreign_keys=OFF");
        if(policy==="ignore_check_constraints")h.db.exec("PRAGMA ignore_check_constraints=ON");
        h.db.exec("BEGIN IMMEDIATE");const owner=h.pending();
        if(policy==="defer_foreign_keys")h.db.exec("PRAGMA defer_foreign_keys=ON");
        owner.insertParent(override);
        if(policy==="foreign_keys"){
          h.db.exec("COMMIT");
          assert.equal(h.all("SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?",[owner.id]).length,1);
          assert.notEqual(h.all("PRAGMA foreign_key_check").length,0,"unsafe prefix did not become a valid authority graph");
        }else if(policy==="ignore_check_constraints"){
          owner.insertRoot();h.db.exec("COMMIT");
          const row=h.all("SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?",[owner.id])[0]!;
          assert.equal(row.target_config_version,1n);assert.equal(row.target_configuration_digest,null);assert.equal(row.target_resolved_bundle_digest,null);
        }else{
          assert.throws(()=>h.db.exec("COMMIT"),/FOREIGN KEY constraint failed/iu);h.rollback();assert.deepEqual(h.snapshot(),before);h.clean();
        }
      }finally{h.rollback();h.db.close();}
    }
  });
}
