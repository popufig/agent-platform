// Frozen R is ACTIVE-only/birth-only; no archive capability is introduced by these tests.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
const root=process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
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

for(const driver of ['node:sqlite','better-sqlite3'])for(const table of ['platform_agents','platform_sessions'])for(const phase of ['before-owner','after-owner'])test(driver+': frozen ACTIVE-only expiry source '+table+' '+phase,async t=>{
 process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE);const h=await createPublishedProofHistoryForTestV12(t,driver);
 try{
  assert.match(h.all('SELECT sql FROM sqlite_schema WHERE type=\'table\' AND name=?',[table])[0].sql,/status TEXT COLLATE BINARY NOT NULL CHECK \(status = 'ACTIVE'\)/u);
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE);const p=current(h);
  let id=phase==='after-owner'?admission(h):null;
  const snapshot=()=>['platform_agents','platform_sessions','platform_session_execution','mutations','platform_ordinary_admin_mutation_purposes','platform_session_workspace_versions','platform_workspace_manifest_candidates'].map(name=>h.all('SELECT * FROM '+name));
  const before=snapshot();
  for(const state of ['ARCHIVED','DISABLED',null]){
   h.db.exec('BEGIN IMMEDIATE');
   assert.throws(()=>h.db.prepare('UPDATE '+table+' SET status=? WHERE org_id=? AND agent_id=?'+(table==='platform_sessions'?' AND session_id=?':''))
    .run(state,...(table==='platform_sessions'?Object.values(h.S):[h.S.org_id,h.S.agent_id])),
    table==='platform_sessions'?/Registry Sessions are immutable in the birth-only slice/u:/Registry Agent update is not the exact configuration CAS/u);
   rollback(h);assert.deepEqual(snapshot(),before);clean(h);
  }
  id??=admission(h);h.db.exec('BEGIN IMMEDIATE');for(const step of writes(h,id,p))step();clean(h);h.db.exec('COMMIT');
  assert.equal(current(h).lifecycle_state,'EXPIRED');assert.equal(current(h).workspace_version,2n);
  assert.equal(h.all('SELECT status FROM platform_agents')[0].status,'ACTIVE');assert.ok(h.all('SELECT status FROM platform_sessions').every(r=>r.status==='ACTIVE'));
 }finally{rollback(h);h.db.close();}
});
