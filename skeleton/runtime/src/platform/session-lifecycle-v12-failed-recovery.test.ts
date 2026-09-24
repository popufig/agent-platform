/** Consume a real sealed predecessor, then prove recovery-first intent and the exact exit boundary. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFailedRecoveryIntentForTestV12} from './session-lifecycle-v12-real-parent-test-support.ts';
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const point of ['route','pse','startup','batch','scope','recovery','complete'])
test(`${driver}: FAILED recovery HOT publication ${point}`,async t=>{
  const h=await createFailedRecoveryIntentForTestV12(t,driver),{db,all}=h;
  try{
    h.prepareHot();const before=all('SELECT * FROM platform_session_execution');
    db.exec('BEGIN IMMEDIATE');
    if(point==='complete'){
      h.completeHot();assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
      assert.equal(all('SELECT status FROM mutations WHERE turn_id=?',[h.failedAdminId])[0]!.status,'COMMITTED');
      assert.equal(all('SELECT state FROM platform_session_lifecycle_recovery_operations')[0]!.state,'COMPLETED');
      assert.equal(all('SELECT count(*) AS n FROM platform_session_lifecycle_reconciliations')[0]!.n,2n);
    }else{
      const stop=new Error('checkpoint');let reached=false;
      assert.throws(()=>h.completeHot(current=>{if(current!==point)return;reached=true;
        assert.throws(()=>db.exec('COMMIT'),/FOREIGN KEY constraint failed/u);throw stop;}),error=>error===stop);
      assert.equal(reached,true);db.exec('ROLLBACK');assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
    }
  }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
});
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const variant of ['wrong-version','cwd','environment','future-owner','born-completed'] as const)
test(`${driver}: FAILED recovery birth refuses ${variant}`,async t=>{
  const h=await createFailedRecoveryIntentForTestV12(t,driver,(source,attempt)=>{
    const row={...source};
    if(variant==='wrong-version')row.expected_failed_row_version=100;
    if(variant==='cwd')row.source_cwd='/workspace/forged';
    if(variant==='environment')row.source_agent_env_json='{"FORGED":"1"}';
    if(variant==='future-owner')row.owner_epoch=2;
    if(variant==='born-completed'){row.state='COMPLETED';row.outcome='RESTORED_HOT';row.completed_at_ms=Date.now();}
    assert.throws(()=>attempt(row),/FAILED recovery birth/iu);
  });h.db.close();
});
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const variant of ['intent','boundary'] as const)
test(`${driver}: exact FAILED recovery ${variant}`,async t=>{
  const h=await createFailedRecoveryIntentForTestV12(t,driver),{db,all}=h;
  try {
    const p=()=>all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(h.S))[0]!;
    assert.equal(p().lifecycle_state,'FAILED');assert.equal(p().current_admin_operation_id,h.failedAdminId);
    assert.equal(p().prepared_route_id,null);assert.equal(p().next_generation,h.failedGeneration+1n);
    if(variant==='intent')return;
    db.exec('BEGIN IMMEDIATE');h.boundary();assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
    assert.equal(p().lifecycle_state,'RESTORING');assert.equal(p().prepared_route_id,h.newRouteId);
    assert.equal(p().next_generation,h.failedGeneration+1n,'boundary must not allocate a second generation');
    assert.equal(all('SELECT status FROM mutations WHERE turn_id=?',[h.failedAdminId])[0]!.status,'RUNNING');
  }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
});
