/** Decision-65 structural draft controls; no operational admission or Stage completion credit. */
import assert from "node:assert/strict";
import test from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { SESSION_RETIREMENT_V12_SCHEMA_OBJECTS } from "./session-retirement-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_OBJECTS } from "./session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_OBJECTS } from "./session-workspace-v12-schema.ts";

const owners = [...SESSION_RETIREMENT_V12_SCHEMA_OBJECTS, ...SESSION_STARTUP_V12_SCHEMA_OBJECTS,
  ...SESSION_WORKSPACE_V12_SCHEMA_OBJECTS];
const session = ["org_id", "agent_id", "session_id"];
const header = [...session, "admin_operation_id", "admission_deployment_epoch", "expected_lifecycle_state",
  "expected_row_version", "expected_previous_reconciliation_id", "config_version", "configuration_digest",
  "resolved_bundle_digest", "route_id", "generation", "sandbox_instance_id", "route_deployment_epoch",
  "base_transcript_version", "base_transcript_head_entry_id", "base_workspace_version", "base_workspace_manifest_id"];
const families = [
  ["scope_drain", ["retirement_id", "expected_retirement_state"]],
  ["route_retire", ["retirement_id", "expected_retirement_state"]],
  ["workspace_capture", ["retirement_id", "workspace_operation_id"]],
  ["startup", ["restore_operation_id", "expected_startup_phase"]],
  ["restore", ["workspace_operation_id"]],
  ["cleanup", ["cleanup_operation_id", "expected_cleanup_state"]],
] as const;

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: exact capture-recovery retained declaration`, async t => {
    const table = "platform_workspace_capture_recoveries";
    const declaration = owners.find(o => o.type === "table" && o.name === table);
    assert.ok(declaration, "missing Decision-65 complete capture-recovery owner");
    const h = await createRealSessionGraphV12(t, driver);
    try {
      assert.deepEqual(h.all("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?", [table])
        .map(r => ({ ...r })), [{ wr: 1n, strict: 1n }]);
      const columns = h.all("SELECT * FROM pragma_table_xinfo(?) ORDER BY cid", [table]);
      assert.deepEqual(columns.map(c => c.name), ["recovery_operation_id", ...session,
        "capture_operation_id", "capture_admin_operation_id", "retirement_id", "candidate_generation",
        "base_workspace_version", "base_workspace_manifest_id", "source_cwd", "source_agent_env_json",
        "source_context_digest", "service_principal_id", "trace_id", "reason", "creator_deployment_epoch",
        "state", "terminal_capture_result", "terminal_lifecycle_state", "created_at_ms", "completed_at_ms","source_mutation_status",
        "required_running_workspace_state","required_unsettled_candidate_generation","required_capturing_lifecycle_state","required_unsettled_mutation_status"]);
      const nullable = new Set(["base_workspace_manifest_id", "terminal_capture_result", "terminal_lifecycle_state", "completed_at_ms"]);
      for (const c of columns) {
        if(String(c.name).startsWith("required_")){
          assert.equal(c.hidden,2n);assert.equal(c.notnull,0n);assert.equal(c.dflt_value,null);continue;
        }
        assert.equal(c.notnull, nullable.has(String(c.name)) ? 0n : 1n, String(c.name));
        assert.equal(c.dflt_value, null); assert.equal(c.hidden, 0n);
      }
      const indexes = h.all("SELECT name FROM pragma_index_list(?)", [table]);
      assert.equal(indexes.length, 2);
      const keys = indexes.map(i => h.all("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno", [String(i.name)]).map(r => r.name));
      assert.ok(keys.some(k => JSON.stringify(k) === '["recovery_operation_id"]'));
      assert.ok(keys.some(k => JSON.stringify(k) === '["capture_operation_id"]'));
      assert.equal((declaration.sql.match(/DEFERRABLE INITIALLY DEFERRED/gu)??[]).length,4);
      assert.doesNotMatch(declaration.sql, /lease_verifier|scope_claim_id|target_config/u);
      const rows = h.all("SELECT [table],[from],[to] FROM pragma_foreign_key_list(?)", [table]);
      assert.equal(rows.filter(r => r.table === "workspace_operations").length, 7);
      assert.equal(rows.filter(r => r.table === "mutations").length, 6);
      const writable=columns.filter(c=>c.hidden===0n);
      for (const sql of [`INSERT INTO ${table} (${writable.map(c => c.name).join(",")}) VALUES (${writable.map(() => "NULL").join(",")})`,
        `UPDATE ${table} SET state=state`, `DELETE FROM ${table}`]) h.db.prepare("EXPLAIN " + sql);
      assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    } finally { h.db.close(); }
  });
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const [family, extra] of families) {
    test(`${driver}: exact complete claim-purpose declaration ${family}`, async t => {
      const table = `platform_claim_${family}_mutation_purposes`;
      const declaration = owners.find(o => o.type === "table" && o.name === table);
      assert.ok(declaration, `missing Decision-65 typed purpose parent: ${table}`);
      const h = await createRealSessionGraphV12(t, driver);
      try {
        const { all, db } = h;
        assert.deepEqual(all("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?", [table])
          .map(r => ({ ...r })), [{ wr: 1n, strict: 1n }]);
        const cols = all("SELECT * FROM pragma_table_xinfo(?) ORDER BY cid", [table]);
        assert.deepEqual(cols.map(c => c.name), [...header, ...extra]);
        assert.ok(cols.every(c => c.dflt_value === null && c.hidden === 0n));
        const nullable = new Set(["expected_previous_reconciliation_id", "base_transcript_head_entry_id", "base_workspace_manifest_id"]);
        for (const c of cols) assert.equal(c.notnull, nullable.has(String(c.name)) ? 0n : 1n, String(c.name));
        const indexes = all("SELECT * FROM pragma_index_list(?)", [table]);
        assert.equal(indexes.length, 1, "sole PK conflict domain; no additional index");
        const key = all("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno", [String(indexes[0]!.name)]);
        assert.deepEqual(key.map(c => c.name), [...session, "admin_operation_id"]);
        assert.ok(key.every(c => c.coll === "BINARY"));
        const local = owners.filter(o => o.table === table);
        assert.deepEqual(local.map(o => o.name), [table, ...["birth_exact", "no_replace", "immutable", "retained"].map(s => `${table}_${s}`)]);
        const replacement = local.find(o => o.name.endsWith("_no_replace"))!;
        assert.doesNotMatch(replacement.sql, /\b(?:rowid|_rowid_|oid)\b/iu);
        assert.throws(() => db.prepare(`SELECT rowid FROM ${table}`), /no such column: rowid/u);
        assert.match(declaration.sql, /REFERENCES mutations\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
        const workspace = family === "restore" || family === "workspace_capture";
        assert.equal((declaration.sql.match(/DEFERRABLE INITIALLY DEFERRED/gu) ?? []).length, workspace ? 2 : 1);
        if (workspace) assert.match(declaration.sql, /REFERENCES workspace_operations\(org_id, agent_id, session_id, operation_id, mutation_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []);
        for (const verb of ["INSERT", "UPDATE", "DELETE"]) {
          const sql = verb === "INSERT" ? `INSERT INTO ${table} (${cols.map(c => c.name).join(",")}) VALUES (${cols.map(() => "NULL").join(",")})`
            : verb === "UPDATE" ? `UPDATE ${table} SET admin_operation_id=admin_operation_id` : `DELETE FROM ${table}`;
          db.prepare(`EXPLAIN ${sql}`);
        }
      } finally { h.db.close(); }
    });
  }
}
