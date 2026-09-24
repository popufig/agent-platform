/** Reconciliation must not authorize an unselected, empty, wrong-purpose aggregate. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetActiveGraphV12, TEST_NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
import { createLazyIntentGraphForTestV12, createLazyRecoveryGraphForTestV12, createLazyFailedBoundaryForTestV12 } from "./session-lifecycle-v12-real-parent-test-support.ts";

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for(const point of ['pse','lazy','recovery','route','startup','batch','scope','cleanup','complete'])
  test(`${driver}: honest lazy source recovery ${point}`,async t=>{
    const h=await createLazyFailedBoundaryForTestV12(t,driver),{db,all}=h;
    try{
      const before=all('SELECT * FROM platform_session_execution'),stop=new Error('checkpoint');let reached=false;
      db.exec('BEGIN IMMEDIATE');
      if(point==='complete'){
        h.seal({outcome:'RECOVERED_SOURCE'});assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
        assert.equal(all('SELECT state FROM platform_session_lazy_startups')[0]!.state,'RECOVERED_SOURCE');
        assert.equal(all('SELECT status FROM mutations WHERE turn_id=?',[h.adminId])[0]!.status,'COMMITTED');
        assert.deepEqual(all('SELECT * FROM platform_session_lifecycle_reconciliations'),[]);
      }else{
        assert.throws(()=>h.seal({outcome:'RECOVERED_SOURCE',checkpoint(current){if(current!==point)return;reached=true;
          assert.throws(()=>db.exec('COMMIT'),/FOREIGN KEY constraint failed/u);throw stop;}}),error=>error===stop);
        assert.equal(reached,true);db.exec('ROLLBACK');assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
      }
    }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
  });
  for(const point of ['pse','lazy','recovery','route','startup','batch','scope','cleanup','ref-0','ref-1','ref-2','ref-3','ref-4'])
  test(`${driver}: lazy FAILED seal cannot COMMIT after only ${point}`,async t=>{
    const h=await createLazyFailedBoundaryForTestV12(t,driver);
    const tables=['platform_session_execution','mutations','platform_session_lazy_startups','platform_session_lazy_startup_recoveries',
      'route_generations','route_batches','route_scopes','prepared_route_startups','prepared_route_startup_cleanup_operations',
      'prepared_route_startup_cleanup_routes','platform_session_lifecycle_reconciliations','platform_session_lifecycle_reconciliation_refs'];
    const snapshot=()=>tables.map(table=>h.all(`SELECT * FROM ${table}`)),before=snapshot(),stop=new Error('tested checkpoint');
    let reached=false;
    try {
      h.db.exec('BEGIN IMMEDIATE');
      assert.throws(()=>h.seal({checkpoint(current){if(current!==point)return;reached=true;
        assert.throws(()=>h.db.exec('COMMIT'),/FOREIGN KEY constraint failed/u);throw stop;}}),error=>error===stop);
      assert.equal(reached,true);h.db.exec('ROLLBACK');assert.deepEqual(snapshot(),before);
      assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
    }finally{if('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}
  });
  for(const refMode of ['omit','reorder','digest','duplicate'] as const)
  test(`${driver}: lazy FAILED seal rejects ${refMode} evidence`,async t=>{
    const h=await createLazyFailedBoundaryForTestV12(t,driver);
    try {
      h.db.exec('BEGIN IMMEDIATE');assert.throws(()=>{h.seal({refMode});h.db.exec('COMMIT');},/reconciliation/iu);
      if('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');
      assert.deepEqual(h.all('SELECT * FROM platform_session_lifecycle_reconciliations'),[]);
      assert.deepEqual(h.all('SELECT * FROM platform_session_lifecycle_reconciliation_refs'),[]);
      assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?',[h.adminId])[0]!.status,'RUNNING');
    }finally{if('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}
  });
  test(`${driver}: sealed reconciliation and every ref reject REPLACE with recursive triggers OFF`,async t=>{
    const h=await createLazyFailedBoundaryForTestV12(t,driver);
    try {
      h.db.exec('BEGIN IMMEDIATE');h.seal();h.db.exec('COMMIT');h.db.exec('PRAGMA recursive_triggers=OFF');
      for(const table of ['platform_session_lifecycle_reconciliations','platform_session_lifecycle_reconciliation_refs']){
        const rows=h.all(`SELECT * FROM ${table}`);
        for(const original of rows){
          const row:Record<string,string|number|bigint|Uint8Array|null>={...original,...(table.endsWith('_refs')?{child_evidence_digest:'e'.repeat(64)}:{evidence_digest:'e'.repeat(64)})};
          const keys=Object.keys(row);
          assert.throws(()=>h.db.prepare(`INSERT OR REPLACE INTO ${table} (${keys.join(',')}) VALUES (${keys.map(()=>'?').join(',')})`).run(...keys.map(k=>row[k]!)),/reconciliation/iu);
        }
        assert.deepEqual(h.all(`SELECT * FROM ${table}`),rows);
      }
      assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
    }finally{h.db.close();}
  });
  test(`${driver}: exact lazy FAILED boundary seals all parents and terminalizes only its Admin`,async t=>{
    const h=await createLazyFailedBoundaryForTestV12(t,driver);
    try {
      h.db.exec('BEGIN IMMEDIATE');h.seal();assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);h.db.exec('COMMIT');
      assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?',[h.adminId])[0]!.status,'COMMITTED');
      assert.equal(h.all('SELECT lifecycle_state FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(h.S))[0]!.lifecycle_state,'FAILED');
      assert.equal(h.all('SELECT count(*) AS n FROM platform_session_lifecycle_reconciliation_refs')[0]!.n,5n);
    }finally{if('isTransaction' in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}
  });
  test(`${driver}: complete real Session-local lazy preparation remains possible`, async t => {
    const h=await createLazyIntentGraphForTestV12(t,driver);
    try {
      assert.equal(h.all("SELECT state FROM platform_session_lazy_startups WHERE lazy_startup_id=?",[h.lazyId])[0]!.state,"RUNNING");
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);
    } finally {h.db.close();}
  });
  test(`${driver}: real terminal Turn hands its exact lazy child to a fresh recovery Admin`,async t=>{
    const h=await createLazyRecoveryGraphForTestV12(t,driver);
    try {
      assert.equal(h.all("SELECT state FROM platform_session_lazy_startup_recoveries WHERE recovery_operation_id=?",[h.recoveryId])[0]!.state,"RUNNING");
      assert.equal(h.all("SELECT current_admin_operation_id FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(h.S))[0]!.current_admin_operation_id,h.adminId);
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);
    }finally{h.db.close();}
  });
  test(`${driver}: a real Fleet RESTORE cannot commit an unselected empty FAILED aggregate`, async t => {
    let probed = false;
    const h = await createFleetActiveGraphV12(t, driver, (graph, id, purpose) => {
      if (purpose !== "RESTORE") return;
      probed = true;
      const mutation = graph.all("SELECT * FROM mutations WHERE turn_id=?", [id])[0]!;
      assert.ok(typeof mutation.expected_row_version === "bigint");
      const expectedVersion=mutation.expected_row_version;
      const before = graph.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", Object.values(graph.S));
      graph.db.exec("BEGIN IMMEDIATE");
      try {
        assert.throws(() => {
          graph.db.prepare(`INSERT INTO platform_session_lifecycle_reconciliations (
            reconciliation_id,org_id,agent_id,session_id,previous_reconciliation_id,
            source_lifecycle_state,source_row_version,target_lifecycle_state,target_row_version,
            reason_code,declared_ref_count,evidence_digest,created_at_ms
          ) VALUES (?,?,?,?,NULL,'RESTORING',?,'FAILED',?,
            'SESSION_LAZY_NO_HONEST_SOURCE',1,?,${TEST_NOW})`).run(
              id, graph.S.org_id, graph.S.agent_id, graph.S.session_id,
              expectedVersion, expectedVersion + 1n, "a".repeat(64));
          graph.db.exec("COMMIT");
        }, /reconciliation|aggregate|FAILED boundary/iu,
        "missing seal admitted wrong-purpose, unselected aggregate with zero evidence refs at COMMIT");
      } finally {
        if ("isTransaction" in graph.db ? graph.db.isTransaction : graph.db.inTransaction) graph.db.exec("ROLLBACK");
      }
      assert.deepEqual(graph.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", Object.values(graph.S)), before);
      assert.deepEqual(graph.all("SELECT * FROM platform_session_lifecycle_reconciliations"), []);
    });
    try { assert.equal(probed, true); assert.deepEqual(h.all("PRAGMA foreign_key_check"), []); }
    finally { h.db.close(); }
  });
}
