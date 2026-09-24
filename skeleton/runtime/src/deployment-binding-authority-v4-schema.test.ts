import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite3 from "better-sqlite3";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT, installALocalBindingV4Schema } from "./deployment-binding-authority-v4-schema.ts";
import { REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS } from "./platform/registry-admin-policy-v12-publication-contribution.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "./platform/sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "./platform/canonical-final-v12-model-profile.ts";

test("member no-replace declaration independently closes sealed-parent birth", () => {
  const guard = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.find(sql => sql.startsWith("CREATE TRIGGER fleet_deployment_binding_members_no_replace"))!;
  assert.match(guard, /EXISTS \(SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id\)/u);
});

test("member no-replace declaration independently closes the third UNIQUE", () => {
  const guard = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.find(sql => sql.startsWith("CREATE TRIGGER fleet_deployment_binding_members_no_replace"))!;
  assert.match(guard, /org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id/u);
});

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`retention correction: exact physical conflict-domain inventory: ${driver}`, () => {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite3(":memory:");
    try {
      installALocalBindingV4Schema(db);
      const expected: Record<string, { wr: number; keys: string[][] }> = {
        fleet_deployment_bindings: { wr: 0, keys: [["binding_id"], ["publication_epoch"], ["binding_id", "binding_digest"], ["binding_id", "binding_digest", "publication_epoch"]] },
        local_workspace_restore_operations: { wr: 0, keys: [["restore_operation_id"], ["expected_deployment_epoch"]] },
        platform_authority_state: { wr: 0, keys: [] },
        fleet_deployment_binding_members: { wr: 1, keys: [["binding_id", "binding_digest", "publication_epoch", "member_ordinal"],
          ["binding_id", "binding_digest", "publication_epoch", "slot_ordinal"], ["binding_id", "binding_digest", "publication_epoch", "org_id", "agent_id", "session_id"]] },
      };
      for (const [table, value] of Object.entries(expected)) {
        const metadata = db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as { wr: number; strict: number };
        assert.deepEqual({ ...metadata }, { wr: value.wr, strict: 1 });
        const indexes = db.prepare(`PRAGMA index_list(${table})`).all() as { name: string; unique: number; partial: number }[];
        assert.ok(indexes.every(index => index.unique === 1 && index.partial === 0));
        const keys = indexes.map(index => (db.prepare(`PRAGMA index_info(${index.name})`).all() as { name: string }[]).map(column => column.name));
        assert.deepEqual(keys.map(key => key.join(",")).sort(), value.keys.map(key => key.join(",")).sort());
      }
      for (const [table, trigger] of [["fleet_deployment_bindings", "fleet_deployment_bindings_no_replace"],
        ["local_workspace_restore_operations", "local_workspace_restore_operation_no_replace"]] as const) {
        const guard = db.prepare("SELECT sql FROM sqlite_schema WHERE name=? AND tbl_name=?").get(trigger, table) as { sql: string };
        assert.match(guard.sql, /rowid = NEW.rowid/u);
      }
      const singleton = db.prepare("PRAGMA table_info(platform_authority_state)").all() as { name: string; type: string; pk: number }[];
      assert.deepEqual(singleton.filter(column => column.pk).map(column => [column.name, column.type, column.pk]), [["singleton", "INTEGER", 1]]);
    } finally { db.close(); }
  });
  test(`A-local complete real-parent schema and exact C key: ${driver}`, () => {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite3(":memory:");
    try {
      db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
      for (const object of REGISTRY_ADMIN_POLICY_V12_EXPLICIT_OBJECTS) db.exec(object.sql);
      for (const sql of [PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, ...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
        PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, ...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS]) db.exec(sql);
      const before = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY name").all() as Record<string, unknown>[];
      installALocalBindingV4Schema(db);
      assert.equal(A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.length, 24);
      for (const sql of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) {
        const name = /^CREATE (?:TABLE|TRIGGER) (\w+)/u.exec(sql)![1]!;
        const row = db.prepare("SELECT sql FROM sqlite_schema WHERE name=?").get(name) as { sql: string };
        assert.equal(row.sql, sql);
      }
      const after = db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY name").all() as Record<string, unknown>[];
      const names = new Set(before.map(row => row.name));
      assert.deepEqual(after.filter(row => names.has(row.name)).map(row => ({ ...row })), before.map(row => ({ ...row })));
      assert.deepEqual(after.filter(row => !names.has(row.name)).map(row => row.name).sort(),
        A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.map(sql => /^CREATE (?:TABLE|TRIGGER) (\w+)/u.exec(sql)![1]!).sort());
      const fks = db.prepare("PRAGMA foreign_key_list(fleet_deployment_binding_members)").all() as { table: string; seq: number; from: string; to: string }[];
      const columns = ["org_id", "agent_id", "config_version", "configuration_digest", "resolved_bundle_digest"];
      assert.deepEqual(fks.filter(row => row.table === "platform_agent_config_versions").sort((a,b) => a.seq - b.seq).map(row => [row.from,row.to]),
        columns.map(column => [column,column]));
      // Schema-only check; committed nonempty R/P controls live in the authority test.
      assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
      const member = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT[0];
      assert.match(member, /length\(CAST\(resolved_bundle_digest AS BLOB\)\) = 64/u, "member must use the real C parent's bare domain");
      const guard = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.find(sql => sql.startsWith("CREATE TRIGGER fleet_deployment_binding_members_no_replace"))!;
      assert.match(guard, /EXISTS \(SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id\)/u);
      assert.match(guard, /org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id/u);
    } finally { db.close(); }
  });
}
