/** Bounded install/reopen/FK layout measurement, not production scale evidence. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { performance } from "node:perf_hooks";
import test from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

function nativeRow(value: unknown): Record<string, unknown> {
  assert.equal(typeof value, "object");assert.notEqual(value, null);
  return value as Record<string, unknown>;
}

const selectedWithoutRowid = [
  "platform_workspace_generation_allocators", "platform_actor_assertion_consumptions",
  "platform_transcript_actions", "platform_transcript_action_first_plans",
  "platform_transcript_action_attempts", "platform_transcript_runtime_producers",
  "platform_effect_intents", "platform_effect_audit_events",
] as const;

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: complete selected layouts install, retain real parents and reopen without FK drift`, async t => {
    const started = performance.now();
    const h = await createRealSessionGraphV12(t, driver, 1, 2);
    const installedMs = performance.now() - started;
    const objects = h.db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY name").all();
    const counts = h.db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all()
      .map(row => {
        const name = String(nativeRow(row).name);
        assert.match(name, /^[a-z_]+$/u);
        return [name, Number(nativeRow(h.db.prepare(`SELECT count(*) AS n FROM ${name}`).get()).n)] as const;
      });
    const selectedDml=[
      'platform_session_lifecycle_reconciliation_enter_terminalize_admin',
      'fleet_scope_claim_recovery_resume_cas','fleet_scope_claim_recovery_release_cas',
      'fleet_rotate_recovery_dual_owner_cas','fleet_rotate_operation_terminal_release_claim',
      'workspace_candidate_generation_advance',
    ].sort();
    const dmlNames=objects.map(nativeRow).filter(row=>row.type==='trigger').filter(row=>{
      const body=String(row.sql).slice(String(row.sql).indexOf('BEGIN')).replace(/'(?:''|[^'])*'/gu,"''");
      return /\b(?:INSERT\s+(?:OR\s+\w+\s+)?INTO|UPDATE\s+[a-z_][a-z0-9_]*\s+SET|DELETE\s+FROM)\b/iu.test(body);
    }).map(row=>String(row.name)).sort();
    // These two DML owners are frozen Stage-1 C and Stage-3 A inputs, not Stage-4 additions.
    const retainedDml=['local_workspace_restore_operation_epoch_cas','platform_agent_config_versions_publish_agent_current'];
    const exactDml=(names:readonly string[])=>assert.deepEqual(names,[...selectedDml,...retainedDml].sort(),
      'exactly six Stage-4 schema DML paths plus two frozen predecessor paths');
    exactDml(dmlNames);
    assert.throws(()=>exactDml(dmlNames.slice(1)),assert.AssertionError);
    assert.throws(()=>exactDml([...dmlNames,'seventh_terminalizer']),assert.AssertionError);
    assert.equal(objects.length, 660);
    assert.equal(counts.length, 87);
    assert.equal(counts.find(([name]) => name === "platform_sessions")?.[1], 2);
    assert.deepEqual(h.db.prepare("PRAGMA foreign_key_check").all(), []);
    h.db.close();
    const reopenMs: number[] = [];
    for (let repeat = 0; repeat < 3; repeat += 1) {
      const before = performance.now();
      const db = driver === "node:sqlite" ? new DatabaseSync(h.databasePath, { readOnly: true }) :
        new BetterSqlite(h.databasePath, { readonly: true, fileMustExist: true });
      try {
        db.exec("PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; BEGIN");
        assert.deepEqual(db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY name").all(), objects);
        for (const [name, count] of counts) assert.equal(Number(nativeRow(db.prepare(`SELECT count(*) AS n FROM ${name}`).get()).n), count, name);
        assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
        assert.equal(nativeRow(db.prepare("PRAGMA quick_check").get()).quick_check, "ok");
        for (const name of selectedWithoutRowid) {
          const row = nativeRow(db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(name));
          assert.equal(Number(row.wr), 1, name);
          assert.equal(Number(row.strict), 1, name);
          const columns = db.prepare("SELECT name,pk,\"notnull\" AS required FROM pragma_table_xinfo(?) ORDER BY cid").all(name).map(nativeRow);
          assert.ok(columns.some(column => Number(column.pk) > 0), name);
          assert.ok(columns.filter(column => Number(column.pk) > 0).every(column => Number(column.required) === 1), name);
          assert.throws(() => db.prepare(`SELECT rowid FROM ${name}`).all(), /no such column/u);
          assert.ok(db.prepare(`EXPLAIN QUERY PLAN SELECT * FROM ${name} WHERE org_id=? AND agent_id=? AND session_id=?`)
            .all(...Object.values(h.S)).length > 0);
        }
        const entry = nativeRow(db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name='platform_transcript_entries'").get());
        assert.equal(Number(entry.wr), 0);assert.equal(Number(entry.strict), 1);
        db.prepare("SELECT rowid FROM platform_transcript_entries").all();
        assert.equal(Number(nativeRow(db.prepare("SELECT total_changes() AS n").get()).n), 0);
        db.exec("ROLLBACK");
      } finally {db.close();}
      reopenMs.push(performance.now() - before);
    }
    t.diagnostic(JSON.stringify({driver,installedMs,reopenMs,objects:objects.length,tables:counts.length,
      scope:"bounded complete-shape install/read-only-reopen/FK benchmark; no throughput or production SLO claim"}));
  });
}
