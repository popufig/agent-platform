/** Isolated physical declaration controls. Not a real-parent row-transaction fixture. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_MUTATION_V12_SCHEMA_OBJECTS } from "./session-mutation-v12-schema.ts";

const parentEdges = [
  { parent: "fleet_scope_lifecycle_child_ref", from: ["scope_claim_id", "scope_claim_epoch",
    "scope_claim_scope_id", "scope_claim_child_ordinal"], to: ["scope_claim_id", "scope_claim_epoch",
    "scope_id", "child_ordinal"] },
  { parent: "route_generations", from: ["org_id", "agent_id", "session_id", "route_id", "generation",
    "sandbox_instance_id", "route_deployment_epoch", "config_version", "configuration_digest", "resolved_bundle_digest"],
    to: ["org_id", "agent_id", "session_id", "route_id", "generation", "sandbox_instance_id",
      "deployment_epoch", "config_version", "configuration_digest", "resolved_bundle_digest"] },
  { parent: "platform_session_lifecycle_reconciliations", from: ["org_id", "agent_id", "session_id",
    "expected_previous_reconciliation_id"], to: ["org_id", "agent_id", "session_id", "reconciliation_id"] },
] as const;
const claimGuards = [
  "mutations_claim_owned_parent_running", "mutations_scope_claim_parent_immutable",
  "mutations_claim_owned_retained", "mutations_claim_owned_status_terminal",
  "mutations_authority_identity_immutable", "mutations_phase_exclusive_immutable",
] as const;

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const edge of parentEdges) {
    test(`${driver}: complete mutation declaration has exact ${edge.parent} edge`, () => {
      const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
      try {
        db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
        // Import the complete candidate table unchanged; no substitute parent exists in this test.
        db.exec(SESSION_MUTATION_V12_SCHEMA_OBJECTS.find(object => object.type === "table")!.sql);
        const rows = db.prepare("SELECT id,seq,[from],[to],on_update,on_delete FROM pragma_foreign_key_list('mutations') " +
          "WHERE [table]=? ORDER BY id,seq").all(edge.parent) as Array<{
            id: number; seq: number; from: string; to: string; on_update: string; on_delete: string;
          }>;
        assert.equal(new Set(rows.map(row => row.id)).size, 1, `missing or duplicate ${edge.parent} FK`);
        assert.deepEqual(rows.map(row => row.from), edge.from);
        assert.deepEqual(rows.map(row => row.to), edge.to);
        assert.ok(rows.every(row => row.on_update === "NO ACTION" && row.on_delete === "NO ACTION"));
        assert.equal((db.prepare("SELECT total_changes() AS n").get() as { n: number }).n, 0);
      } finally { db.close(); }
    });
  }
  for (const name of claimGuards) test(`${driver}: ${name} is a distinct actual SQL object`, () => {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    try {
      db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
      for (const object of SESSION_MUTATION_V12_SCHEMA_OBJECTS) db.exec(object.sql);
      const rows = db.prepare("SELECT name,tbl_name FROM sqlite_schema WHERE type='trigger' AND name=?")
        .all(name).map(row => ({ ...row as { name: string; tbl_name: string } }));
      assert.deepEqual(rows, [{ name, tbl_name: "mutations" }], `missing named claim guard ${name}`);
    } finally { db.close(); }
  });
}
