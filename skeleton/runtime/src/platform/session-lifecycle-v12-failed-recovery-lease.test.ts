/** Coupled recovery/Admin leases, with real A-local deployment restore authority. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {randomUUID} from 'node:crypto';
import {setTimeout as delay} from 'node:timers/promises';
import {createFailedRecoveryIntentForTestV12,LIFECYCLE_TEST_NOW as NOW} from './session-lifecycle-v12-real-parent-test-support.ts';
import {insertInteractionClockRow} from './session-interaction-v12-real-parent-test-support.ts';
for(const driver of ['node:sqlite','better-sqlite3'] as const)
for(const variant of ['live-takeover','renew-row-only','renew-both','stale-renewal','restore-takeover-row-only','restore-takeover-both','epoch-jump','terminal-without-graph'] as const)
test(`${driver}: FAILED recovery ${variant}`,async t=>{
  const h=await createFailedRecoveryIntentForTestV12(t,driver),{db,all,failedRecoveryId:recoveryId,failedAdminId:adminId}=h;
  try {
    const beforeR=all('SELECT * FROM platform_session_lifecycle_recovery_operations'),beforeM=all('SELECT * FROM mutations WHERE turn_id=?',[adminId]);
    const restored=variant.startsWith('restore-')||variant==='stale-renewal'||variant==='epoch-jump';
    if(restored)insertInteractionClockRow(h,'local_workspace_restore_operations',{restore_operation_id:randomUUID(),service_principal_id:h.c.servicePrincipalId,
      trace_id:'lazy-restore',reason:'private attributed restore receipt',canonical_backup_root:'/test/backup',canonical_target_root:'/test/restored',
      canonical_fleet_spec_path:'/test/fleet.json',limits_digest:'sha256:'+'a'.repeat(64),immutable_input_digest:'sha256:'+'b'.repeat(64),
      expected_deployment_epoch:1,claimed_deployment_epoch:2,created_at_ms:0},{created_at_ms:NOW});
    await delay(5);
    const renew=()=>db.prepare(`UPDATE platform_session_lifecycle_recovery_operations SET lease_deadline_at_ms=${NOW}+60000 WHERE recovery_operation_id=?`).run(recoveryId);
    const takeover=()=>db.prepare(`UPDATE platform_session_lifecycle_recovery_operations SET owner_epoch=?,owner_deployment_epoch=?,lease_owner_id='successor',lease_verifier=?,lease_deadline_at_ms=${NOW}+60000 WHERE recovery_operation_id=?`).run(variant==='epoch-jump'?3:2,restored?2:1,Buffer.alloc(32,8),recoveryId);
    const mirror=()=>db.prepare(`UPDATE mutations SET lease_verifier=(SELECT lease_verifier FROM platform_session_lifecycle_recovery_operations WHERE recovery_operation_id=?),lease_deadline_at_ms=(SELECT lease_deadline_at_ms FROM platform_session_lifecycle_recovery_operations WHERE recovery_operation_id=?) WHERE turn_id=?`).run(recoveryId,recoveryId,adminId);
    db.exec('BEGIN IMMEDIATE');
    if(variant==='live-takeover'||variant==='epoch-jump'||variant==='stale-renewal'||variant==='terminal-without-graph'){
      assert.throws(()=>{
        if(variant==='stale-renewal')renew();
        else if(variant==='terminal-without-graph')db.prepare(`UPDATE platform_session_lifecycle_recovery_operations SET state='COMPLETED',outcome='RESTORED_HOT',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recoveryId);
        else takeover();
        db.exec('COMMIT');
      },/recovery|FOREIGN KEY constraint failed/iu);
      if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');
      assert.deepEqual(all('SELECT * FROM platform_session_lifecycle_recovery_operations'),beforeR);return;
    }
    if(restored)takeover();else renew();
    if(variant.endsWith('row-only')){
      assert.throws(()=>db.exec('COMMIT'),/FOREIGN KEY constraint failed/u);db.exec('ROLLBACK');
      assert.deepEqual(all('SELECT * FROM platform_session_lifecycle_recovery_operations'),beforeR);return;
    }
    mirror();assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
    const r=all('SELECT * FROM platform_session_lifecycle_recovery_operations')[0]!,m=all('SELECT * FROM mutations WHERE turn_id=?',[adminId])[0]!;
    assert.deepEqual(r.lease_verifier,m.lease_verifier);assert.equal(r.lease_deadline_at_ms,m.lease_deadline_at_ms);
    assert.equal(m.admission_deployment_epoch,1n);assert.equal(r.owner_epoch,restored?2n:1n);
    for(const key of ['service_principal_id','trace_id','reason','immutable_input_digest','created_at_ms'])assert.deepEqual(r[key],beforeR[0]![key]);
    for(const key of ['service_principal_id','trace_id','started_at_ms','admission_deployment_epoch'])assert.deepEqual(m[key],beforeM[0]![key]);
  }finally{if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
});
