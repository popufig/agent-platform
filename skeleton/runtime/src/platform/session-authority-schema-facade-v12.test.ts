/** Drafting-only facade controls; empty databases are not final parent fixtures. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import {
  installScopeCommandAuthoritySchemaV12,
  type AuthoritySchemaSqlV12,
} from "../scope-command-authority-schema-v12.ts";
import { installRotateAuthoritySchemaV12 } from "../rotate-authority-schema-v12.ts";
import { installScopeClaimRecoveryAuthoritySchemaV12 } from "../scope-claim-recovery-authority-schema-v12.ts";

type Row = Record<string, null | number | bigint | string | Uint8Array>;
const installers = [
  ["scope", installScopeCommandAuthoritySchemaV12],
  ["rotate", installRotateAuthoritySchemaV12],
  ["recovery", installScopeClaimRecoveryAuthoritySchemaV12],
] as const;
const unsafe = [
  ["foreign_keys", 0],
  ["recursive_triggers", 0],
  ["ignore_check_constraints", 1],
  ["defer_foreign_keys", 1],
  ["trusted_schema", 1],
  ["query_only", 1],
] as const;

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const node = driver === "node:sqlite" ? new DatabaseSync(":memory:") : undefined;
    const better = driver === "better-sqlite3" ? new BetterSqlite(":memory:") : undefined;
    // Exactly the schema-install operations; no cast between native driver classes.
    const facade: AuthoritySchemaSqlV12 = Object.freeze({
      exec(sql: string): void {
        if (node !== undefined) node.exec(sql);
        else better!.exec(sql);
      },
      prepare(sql: string) {
        if (node !== undefined) {
          const statement = node.prepare(sql);
          return Object.freeze({
            all: (...bindings: string[]): Row[] => statement.all(...bindings),
            get: (...bindings: string[]): Row | undefined => statement.get(...bindings),
          });
        }
        const statement = better!.prepare<string[], Row>(sql);
        return Object.freeze({
          all: (...bindings: string[]): Row[] => statement.all(...bindings),
          get: (...bindings: string[]): Row | undefined => statement.get(...bindings),
        });
      },
    });
    facade.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; " +
      "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; " +
      "PRAGMA trusted_schema=OFF; PRAGMA query_only=OFF;");
    return {
      facade,
      close() { node?.close(); better?.close(); },
    };
  }

  for (const [owner, install] of installers) {
    test(`${driver} ${owner}: safe facade reaches the genuinely missing parent without writing`, () => {
      const database = open();
      try {
        assert.throws(() => install(database.facade), owner === "scope"
          ? /route_scopes.scope_id is incompatible/u
          : /requires exact frozen A-local v4/u);
        assert.deepEqual(database.facade.prepare("SELECT name FROM main.sqlite_schema").all(), []);
        assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
      } finally { database.close(); }
    });
    for (const [pragma, value] of unsafe) {
      test(`${driver} ${owner}: ${pragma}=${value} rejects before parent inspection`, () => {
        const database = open();
        try {
          database.facade.exec(`PRAGMA ${pragma}=${value}`);
          assert.throws(() => install(database.facade), pragma === "query_only"
            ? /requires a writer connection/u : new RegExp(`PRAGMA ${pragma} = `, "u"));
          assert.deepEqual(database.facade.prepare("SELECT name FROM main.sqlite_schema").all(), []);
          assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
        } finally { database.close(); }
      });
    }
    for (const namespace of ["TEMP", "attached"] as const) {
      test(`${driver} ${owner}: ${namespace} rejects before missing parent`, () => {
        const database = open();
        try {
          database.facade.exec(namespace === "TEMP"
            ? "CREATE TEMP VIEW unrelated AS SELECT 1"
            : "ATTACH DATABASE ':memory:' AS extra");
          assert.throws(() => install(database.facade), namespace === "TEMP"
            ? /rejects TEMP objects/u : /rejects attached databases/u);
          assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
        } finally { database.close(); }
      });
    }
    test(`${driver} ${owner}: driver INTEGER represented as text is not coerced`, () => {
      const database = open();
      try {
        const fault: AuthoritySchemaSqlV12 = Object.freeze({
          exec: database.facade.exec,
          prepare(sql: string) {
            if (sql !== "PRAGMA foreign_keys") return database.facade.prepare(sql);
            return Object.freeze({ all: () => [{ foreign_keys: "1" }], get: () => ({ foreign_keys: "1" }) });
          },
        });
        assert.throws(() => install(fault), /did not return an integer for PRAGMA foreign_keys/u);
        assert.equal(database.facade.prepare("SELECT total_changes() AS n").get()!.n, 0);
      } finally { database.close(); }
    });
  }
}
