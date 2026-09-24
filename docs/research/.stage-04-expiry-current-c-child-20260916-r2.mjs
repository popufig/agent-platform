// Actual retained Registry configuration writer, followed by one native effect driver.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import test from 'node:test';
const root=process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const BetterSqlite=createRequire(root+'/package.json')('better-sqlite3');
const {createPublishedProofHistoryForTestV12}=await import(root+'/src/platform/session-local-retirement-v12-recovery-test-support.ts');
const {insertInteractionClockRow,INTERACTION_TEST_NOW:NOW}=await import(root+'/src/platform/session-interaction-v12-real-parent-test-support.ts');
const BASE = 1789473600000n, DUE = BASE + 2592000000n;
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
const rollback = h => { if ('isTransaction' in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec('ROLLBACK'); };
function admission(h, options = {}) {
  const p = current(h), id = randomUUID();
  const old = h.all('SELECT * FROM mutations WHERE turn_id=?', [h.retirement.terminalId])[0];
  const parent = h.all('SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?', [h.retirement.terminalId])[0];
  const columns = h.all("SELECT name FROM pragma_table_xinfo('mutations') WHERE hidden=0 ORDER BY cid").map(row => row.name);
  const m = Object.fromEntries(columns.map(column => [column, old[column]]));
  const route = { route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null };
  h.db.exec('BEGIN IMMEDIATE');
  h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(id, ...Object.values(h.S));
  if (options.prefix === 1) { h.db.exec('COMMIT'); return id; }
  h.insert('platform_ordinary_admin_mutation_purposes', { ...parent, ...route, admin_operation_id: id, purpose: 'WORKSPACE_EXPIRE',
    expected_lifecycle_state: 'COLD', expected_row_version: p.row_version + 1n,
    target_config_version: null, target_configuration_digest: null, target_resolved_bundle_digest: null,
    expected_workspace_last_used_at_ms: p.workspace_last_used_at_ms,
    expected_workspace_last_use_mutation_id: p.workspace_last_use_mutation_id, ...options.parent });
  if (options.prefix === 2) { h.db.exec('COMMIT'); return id; }
  Object.assign(m, route, { mutation_storage_row_id: h.all('SELECT max(mutation_storage_row_id)+1 AS id FROM mutations')[0].id,
    turn_id: id, purpose: 'WORKSPACE_EXPIRE', trace_id: 'expiry-atomic-positive', expected_lifecycle_state: 'COLD',
    expected_row_version: p.row_version + 1n, expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id,
    workspace_base_version: p.workspace_version, workspace_base_manifest_id: p.workspace_manifest_id,
    transcript_base_version: p.transcript_version, transcript_base_head: p.committed_transcript_head,
    status: 'RUNNING', started_at_ms: 0, ended_at_ms: null, lease_deadline_at_ms: 0,
    lease_verifier: Buffer.alloc(32, 9), committed_context_digest: null, ...options.mutation });
  insertInteractionClockRow(h, 'mutations', m, { started_at_ms: NOW, lease_deadline_at_ms: NOW + '+60000' });
  clean(h); h.db.exec('COMMIT'); return id;
}
function writes(h, id, source) {
  return [
    () => h.insert('platform_session_workspace_versions', { ...h.S, workspace_version: source.workspace_version + 1n,
      workspace_manifest_id: null, workspace_state: 'EXPIRED', publication_mutation_id: id }),
    () => h.db.prepare(`UPDATE platform_session_execution SET lifecycle_state='EXPIRED',workspace_version=workspace_version+1,
      workspace_manifest_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
      WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S)),
    () => h.db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',orphaned_at_ms=${NOW}
      WHERE manifest_id=?`).run(source.workspace_manifest_id),
    () => h.db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(id),
    () => h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',
      row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S)),
  ];
}

for(const driver of ['node:sqlite','better-sqlite3'])for(const variant of ['admitted-owner','after-owner-abort'])test(driver+': actual configuration publication fences expiry '+variant,async t=>{
 process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE);
 const source=await createPublishedProofHistoryForTestV12(t,'node:sqlite',{retainConfigurationPublisherForTestOnly:true});
 let h=source;
 try{
  const initial=current(h);assert.equal(initial.lifecycle_state,'COLD');
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE);const oldOwner=admission(h);
  const admitted=current(h),expiryRow=h.all('SELECT * FROM mutations WHERE turn_id=?',[oldOwner]);
  if(variant==='after-owner-abort'){
   h.db.exec('BEGIN IMMEDIATE');h.db.prepare("UPDATE mutations SET status='ABORTED',ended_at_ms="+NOW+' WHERE turn_id=?').run(oldOwner);
   writes(h,oldOwner,initial)[4]();clean(h);h.db.exec('COMMIT');
  }
  const beforePublication=current(h),retainedProofs=h.all('SELECT * FROM platform_session_workspace_versions');
  // The existing synthetic authenticated request is valid at BASE. Rewind only this
  // private process clock for its real writer call; return to DUE before any expiry effect.
  // This is a post-admission transaction-order test, not a monotonic-clock claim.
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE+1n);
  assert.ok(source.configurationPublisherForTestOnly);
  const publication=source.configurationPublisherForTestOnly.publishNext();
  assert.ok(publication);
  assert.equal(source.all('SELECT current_config_version FROM platform_agents')[0].current_config_version,2n);
  assert.equal(source.all('SELECT count(*) AS n FROM platform_agent_config_versions')[0].n,2n);
  assert.deepEqual(current(source),beforePublication);assert.deepEqual(source.all('SELECT * FROM platform_session_workspace_versions'),retainedProofs);
  source.configurationPublisherForTestOnly.close();source.db.close();
  // No configured Node writer remains before selecting the second native library.
  const db=driver==='node:sqlite'?new DatabaseSync(source.databasePath):new BetterSqlite(source.databasePath);
  db.exec('PRAGMA foreign_keys=ON;PRAGMA recursive_triggers=ON;PRAGMA trusted_schema=OFF;PRAGMA ignore_check_constraints=OFF;PRAGMA defer_foreign_keys=OFF');
  h={...source,db,all(sql,bindings=[]){const q=db.prepare(sql);if('setReadBigInts' in q)q.setReadBigInts(true);else q.safeIntegers(true);return q.all(...bindings);},
   insert(table,row){const keys=Object.keys(row);db.prepare('INSERT INTO '+table+' ('+keys.join(',')+') VALUES ('+keys.map(()=>'?').join(',')+')').run(...keys.map(k=>row[k]));}};
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE+1n);clean(h);
  const snapshot=()=>['platform_session_execution','mutations','platform_ordinary_admin_mutation_purposes','platform_session_workspace_versions','platform_workspace_manifest_candidates'].map(table=>h.all('SELECT * FROM '+table));
  const before=snapshot();
  if(variant==='admitted-owner'){
   const values=rows=>rows.map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>[key,value instanceof Uint8Array?Uint8Array.from(value):value])));
   assert.deepEqual(values(h.all('SELECT * FROM mutations WHERE turn_id=?',[oldOwner])),values(expiryRow));
   assert.throws(()=>{db.exec('BEGIN IMMEDIATE');for(const step of writes(h,oldOwner,initial))step();db.exec('COMMIT');},/Workspace expiry requires its exact ordinary owner and due snapshot/u);
   rollback(h);assert.deepEqual(snapshot(),before);
   db.exec('BEGIN IMMEDIATE');db.prepare("UPDATE mutations SET status='ABORTED',ended_at_ms="+NOW+' WHERE turn_id=?').run(oldOwner);
   writes(h,oldOwner,initial)[4]();clean(h);db.exec('COMMIT');
  }else{
   assert.throws(()=>admission(h),/ordinary Admin mutation purpose birth is not exact|Workspace expiry requires its exact ordinary owner and due snapshot/u);
   rollback(h);assert.deepEqual(snapshot(),before);
  }
  const C=h.all('SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE config_version=2')[0];
  const newOwner=admission(h,{parent:C,mutation:C});db.exec('BEGIN IMMEDIATE');for(const step of writes(h,newOwner,initial))step();clean(h);db.exec('COMMIT');
  const final=current(h);assert.equal(final.lifecycle_state,'EXPIRED');assert.equal(final.workspace_version,2n);assert.equal(final.current_admin_operation_id,null);
  assert.equal(final.workspace_last_used_at_ms,initial.workspace_last_used_at_ms);assert.equal(final.workspace_last_use_mutation_id,initial.workspace_last_use_mutation_id);
  assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?',[oldOwner])[0].status,'ABORTED');
  assert.equal(h.all('SELECT config_version,status FROM mutations WHERE turn_id=?',[newOwner])[0].config_version,2n);
 }finally{rollback(h);h.db.close();source.configurationPublisherForTestOnly?.close();}
});
