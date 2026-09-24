/** A lazy child cannot be abandoned, attached prematurely, or rewound after handoff. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {createLazyIntentGraphForTestV12,createLazyRecoveryGraphForTestV12,createAttachedLazyGraphForTestV12,LIFECYCLE_TEST_NOW as NOW} from './session-lifecycle-v12-real-parent-test-support.ts';
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const point of ['route','pse','startup','batch','scope','turn','complete'])
test(`${driver}: complete lazy activation ${point}`,async t=>{
  const h=await createAttachedLazyGraphForTestV12(t,driver),{db,all}=h;
  try{
    db.exec('BEGIN IMMEDIATE');
    if(point==='complete'){
      h.activate();assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
      assert.equal(all('SELECT state FROM platform_session_lazy_startups')[0]!.state,'ATTACHED');
    }else{
      const stop=new Error('checkpoint'),before=all('SELECT * FROM platform_session_execution');let reached=false;
      assert.throws(()=>h.activate(current=>{if(current!==point)return;reached=true;
        assert.throws(()=>db.exec('COMMIT'),/FOREIGN KEY constraint failed/u);throw stop;}),error=>error===stop);
      assert.equal(reached,true);db.exec('ROLLBACK');assert.deepEqual(all('SELECT * FROM platform_session_execution'),before);
    }
  }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
});
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const variant of ['premature-attach','ownerless-running','recovery-required-live-turn','recovery-rewind','lazy-only-terminal'] as const)
test(`${driver}: lazy child refuses ${variant}`,async t=>{
  const h=await (variant==='recovery-rewind'||variant==='lazy-only-terminal'?createLazyRecoveryGraphForTestV12(t,driver):createLazyIntentGraphForTestV12(t,driver));
  const {db,all,lazyId,turnId}=h;
  try {
    const tables=['platform_session_lazy_startups','platform_session_lazy_startup_recoveries','mutations','platform_session_execution'];
    const snapshot=()=>tables.map(table=>all(`SELECT * FROM ${table}`)),before=snapshot();
    db.exec('BEGIN IMMEDIATE');
    assert.throws(()=>{
      if(variant==='premature-attach')db.prepare(`UPDATE platform_session_lazy_startups SET state='ATTACHED',terminal_at_ms=${NOW} WHERE lazy_startup_id=?`).run(lazyId);
      if(variant==='ownerless-running'){
        db.prepare(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW} WHERE turn_id=?`).run(turnId);
        db.prepare(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S));
      }
      if(variant==='recovery-required-live-turn')db.prepare(`UPDATE platform_session_lazy_startups SET state='RECOVERY_REQUIRED',recovery_required_at_ms=${NOW} WHERE lazy_startup_id=?`).run(lazyId);
      if(variant==='recovery-rewind')db.prepare("UPDATE platform_session_lazy_startups SET state='RECOVERY_REQUIRED',current_recovery_operation_id=NULL WHERE lazy_startup_id=?").run(lazyId);
      if(variant==='lazy-only-terminal')db.prepare(`UPDATE platform_session_lazy_startups SET state='RECONCILED_FAILED',terminal_at_ms=${NOW} WHERE lazy_startup_id=?`).run(lazyId);
      db.exec('COMMIT');
    },/lazy|FOREIGN KEY constraint failed/iu);
    if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
    assert.deepEqual(snapshot(),before);
  }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
});
