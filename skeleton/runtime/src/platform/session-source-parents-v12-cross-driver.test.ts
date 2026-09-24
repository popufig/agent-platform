import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";
import {ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT,ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS} from './assertion-consumption-v12.ts';

import type { PublicationBindings, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
import { REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS,
  REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./registry-admin-policy-v12-publication-contribution.ts";
import { SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT,
  SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS } from "./session-proof-ledger-v12-schema.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,
  PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./canonical-final-v12-model-profile.ts";
import {
  SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT,
  SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS,
} from "./session-interaction-event-v12-schema.ts";
import {
  SESSION_MUTATION_V12_SCHEMA_FRAGMENT,
  SESSION_MUTATION_V12_SCHEMA_OBJECTS,
} from "./session-mutation-v12-schema.ts";
import {
  SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT,
  SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS,
} from "./session-tree-navigation-v12-schema.ts";

interface Driver {
  readonly transaction: boolean;
  exec(sql: string): void;
  run(sql: string, bindings?: PublicationBindings): void;
  all<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  begin(): void;
  commit(): void;
  close(): void;
}

function nodeDriver(): Driver {
  const db = new DatabaseSync(":memory:", { enableForeignKeyConstraints: true });
  db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
  return {
    get transaction() { return db.isTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, values = []) => { db.prepare(sql).run(...values); },
    all: (sql, values = []) => db.prepare(sql).all(...values) as never,
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    close: () => db.close(),
  };
}

function betterDriver(): Driver {
  const db = new BetterSqlite3(":memory:");
  db.pragma("foreign_keys=ON");
  db.pragma("recursive_triggers=ON");
  db.pragma("trusted_schema=OFF");
  return {
    get transaction() { return db.inTransaction; },
    exec: (sql) => db.exec(sql),
    run: (sql, values = []) => { db.prepare(sql).run(...values); },
    all: (sql, values = []) => db.prepare(sql).all(...values) as never,
    begin: () => db.exec("BEGIN IMMEDIATE"),
    commit: () => db.exec("COMMIT"),
    close: () => db.close(),
  };
}


for (const [label, factory] of [["node:sqlite", nodeDriver], ["better-sqlite3", betterDriver]] as const) {
  test(`corrected Stage-4 source-parent object inventory is exact on ${label}`, () => {
    const driver = factory();
    try {
      driver.begin();
      const sql: PublicationMutationSql = {
        execute(statement, bindings = []) {
          assert.equal(driver.transaction, true);
          driver.run(statement, bindings);
        },
        queryOne() { return undefined; },
        queryAll() { return []; },
        withSavepoint<Result>(): Result {
          return assert.fail("source-parent fragments cannot request savepoints");
        },
      };
      // Reuse complete frozen owner declarations, never shortened parent tables.
      // This is structural evidence; row-level composition is tested separately.
      for (const fragment of REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS) fragment.install(sql);
      SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT.install(sql);
      sql.execute(PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL);
      for (const trigger of PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS) sql.execute(trigger);
      SESSION_MUTATION_V12_SCHEMA_FRAGMENT.install(sql);
      SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT.install(sql);
      SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT.install(sql);
      ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT.install(sql);
      driver.commit();

      for (const parent of [
        ...REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS,
        ...SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS,
      ]) {
        assert.deepEqual(driver.all<{ sql: string }>(
          "SELECT sql FROM sqlite_schema WHERE type=? AND name=? AND tbl_name=?",
          [parent.type, parent.name, parent.table]).map((row) => row.sql), [parent.sql]);
      }
      assert.deepEqual(driver.all<{ sql: string }>(
        "SELECT sql FROM sqlite_schema WHERE name='platform_authority_state_model_profile'")
        .map((row) => row.sql), [PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL]);

      const expectedObjects = [
        ...SESSION_MUTATION_V12_SCHEMA_OBJECTS,
        ...SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS,
        ...SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS,
        ...ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS,
      ].sort((left, right) => left.type.localeCompare(right.type) || left.name.localeCompare(right.name));
      const names = [...new Set(expectedObjects.flatMap((entry) => [entry.name, entry.table]))];
      const placeholders = names.map(() => "?").join(",");
      const actual = driver.all<{ type: string; name: string; table_name: string; sql: string }>(
        `SELECT type,name,tbl_name AS table_name,sql FROM sqlite_schema
         WHERE sql IS NOT NULL AND (name IN (${placeholders}) OR tbl_name IN (${placeholders}))
         ORDER BY type COLLATE BINARY,name COLLATE BINARY`, [...names, ...names])
        .map((row) => ({ ...row }));
      assert.deepEqual(actual, expectedObjects.map((entry) => ({
        type: entry.type, name: entry.name, table_name: entry.table, sql: entry.sql,
      })));

      const tableShapes = new Map(driver.all<{ name: string; wr: number; strict: number }>(
        "SELECT name,wr,strict FROM pragma_table_list WHERE schema='main'")
        .map((row) => [row.name, { ...row }]));
      assert.deepEqual(tableShapes.get("mutations"), {
        name: "mutations", wr: 0, strict: 1,
      });
      for (const name of [
        "platform_interaction_events",
        "platform_tree_navigation_requests",
        "platform_tree_navigation_attempt_bindings",
      ]) assert.deepEqual(tableShapes.get(name), { name, wr: 1, strict: 1 });
      assert.deepEqual(driver.all("SELECT name FROM sqlite_schema WHERE name='sqlite_sequence'"), []);
      assert.deepEqual(driver.all("SELECT name FROM temp.sqlite_schema"), []);
    } finally {
      driver.close();
    }
  });
}
