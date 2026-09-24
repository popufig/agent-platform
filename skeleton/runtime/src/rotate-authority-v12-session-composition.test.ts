/** Exact Session composition is distinct from the markerless rotate/recovery subassembly. */
import assert from "node:assert/strict";
import test from "node:test";
import { createRealSessionGraphV12 } from "./platform/session-authority-v12-real-session-test-support.ts";
import { assertRotateAuthoritySchemaV12 } from "./rotate-authority-schema-v12.ts";
import { assertScopeClaimRecoveryAuthoritySchemaV12 } from "./scope-claim-recovery-authority-schema-v12.ts";
import type { AuthoritySchemaSqlV12 } from "./scope-command-authority-schema-v12.ts";
type Row = Record<string, string | number | bigint | null | Uint8Array>;
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: installed real Session cross-owner terminal guard has an exact composition assertion`, async t => {
    const h = await createRealSessionGraphV12(t, driver);
    try {
      const facade: AuthoritySchemaSqlV12 = { exec(sql) { h.db.exec(sql); }, prepare(sql) {
        const q = h.db.prepare(sql); return { all(...args) { return q.all(...args) as Row[]; },
          get(...args) { return q.get(...args) as Row | undefined; } };
      } };
      assert.equal(h.all("SELECT name FROM sqlite_schema WHERE name='fleet_rotate_operation_terminal_scope_exact'").length, 1);
      assertRotateAuthoritySchemaV12(facade, "session");
      assertScopeClaimRecoveryAuthoritySchemaV12(facade, "session");
      assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
      const name = "fleet_rotate_operation_terminal_scope_exact";
      const original = String(h.all("SELECT sql FROM sqlite_schema WHERE name=?", [name])[0]!.sql);
      for (const mode of ["missing", "rewritten", "wrong target", "renamed", "extra"] as const) {
        await t.test(`required cross-owner guard: ${mode}`, () => {
          h.db.exec("SAVEPOINT corrupt_cross_guard");
          try {
            if (mode !== "extra") h.db.exec(`DROP TRIGGER ${name}`);
            if (mode === "rewritten") h.db.exec(`CREATE TRIGGER ${name} BEFORE UPDATE ON fleet_rotate_operation BEGIN SELECT 1; END`);
            if (mode === "wrong target") h.db.exec(original.replace("ON fleet_rotate_operation", "ON route_scopes"));
            if (mode === "renamed") h.db.exec(original.replace(name, name + "_wrong"));
            if (mode === "extra") h.db.exec("CREATE TRIGGER unexpected_extra BEFORE UPDATE ON FLEET_ROTATE_OPERATION BEGIN SELECT 1; END");
            const check = mode === "missing" || mode === "renamed" ? /objects are missing/ : mode === "extra" ?
              /unexpected owned auxiliary objects/ : /object mismatch: fleet_rotate_operation_terminal_scope_exact/;
            assert.throws(() => assertRotateAuthoritySchemaV12(facade, "session"), check);
            assert.throws(() => assertScopeClaimRecoveryAuthoritySchemaV12(facade, "session"), check);
          } finally { h.db.exec("ROLLBACK TO corrupt_cross_guard; RELEASE corrupt_cross_guard"); }
          assertRotateAuthoritySchemaV12(facade, "session");
          assertScopeClaimRecoveryAuthoritySchemaV12(facade, "session");
        });
      }
      assert.throws(() => assertRotateAuthoritySchemaV12(facade, "full"), /unexpected owned auxiliary objects/);
      assert.throws(() => assertScopeClaimRecoveryAuthoritySchemaV12(facade), /unexpected owned auxiliary objects/);
      const changes = h.all("SELECT total_changes() AS n");
      h.db.exec("PRAGMA query_only=ON");
      assertRotateAuthoritySchemaV12(facade, "session");
      assertScopeClaimRecoveryAuthoritySchemaV12(facade, "session");
      assert.deepEqual(h.all("SELECT total_changes() AS n"), changes);
    } finally { h.db.close(); }
  });
}
