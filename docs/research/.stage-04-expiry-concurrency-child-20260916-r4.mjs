// Cross-process native contention on complete real expiry ancestry.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const root=process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
for (const name of ['STAGE4_PRIVATE_LOADER','STAGE4_PRIVATE_WORKER']) assert.ok(process.env[name]?.startsWith('/'), name+' must be explicit absolute input');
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

import test from 'node:test';
import {spawnSync} from 'node:child_process';
const {createPublishedProofHistoryForTestV12}=await import(root+'/src/platform/session-local-retirement-v12-recovery-test-support.ts');
for(const firstDriver of ['node:sqlite','better-sqlite3'])for(const secondDriver of ['node:sqlite','better-sqlite3'])test(firstDriver+' / '+secondDriver+': cross-process expiry contender',async t=>{
 process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE);
 const h=await createPublishedProofHistoryForTestV12(t,firstDriver);
 const snapshot=()=>['platform_session_execution','mutations','platform_ordinary_admin_mutation_purposes','platform_session_workspace_versions','platform_workspace_manifest_candidates'].map(table=>h.all('SELECT * FROM '+table));
 const contender=mode=>{
  const input={driver:secondDriver,mode,databasePath:h.databasePath,S:h.S,retirement:{terminalId:h.retirement.terminalId}};
  const result=spawnSync(process.execPath,['--no-warnings','--import',process.env.STAGE4_PRIVATE_LOADER,process.env.STAGE4_PRIVATE_WORKER],
   {env:{...process.env,STAGE4_EXPIRY_CONTENDER:JSON.stringify(input)},encoding:'utf8',timeout:10000,maxBuffer:1024*1024});
  assert.equal(result.status,0,result.stdout+result.stderr);const receipt=JSON.parse(result.stdout);assert.equal(receipt.rejected,true);assert.equal(receipt.mode,mode);return receipt;
 };
 try{
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE);
  const source=current(h),before=snapshot();h.db.exec('BEGIN IMMEDIATE');
  assert.equal(contender('locked').lifecycle,'COLD');assert.deepEqual(snapshot(),before);h.db.exec('ROLLBACK');
  const owner=admission(h),held=snapshot();assert.equal(contender('owned').owner,owner);assert.deepEqual(snapshot(),held);clean(h);
  h.db.exec('BEGIN IMMEDIATE');for(const step of writes(h,owner,source))step();clean(h);h.db.exec('COMMIT');
  const terminal=snapshot();assert.equal(contender('expired').lifecycle,'EXPIRED');assert.deepEqual(snapshot(),terminal);
  assert.equal(h.all("SELECT count(*) AS n FROM mutations WHERE purpose='WORKSPACE_EXPIRE'")[0].n,1n);
  assert.equal(h.all("SELECT count(*) AS n FROM platform_session_workspace_versions WHERE workspace_state='EXPIRED'")[0].n,1n);clean(h);
 }finally{rollback(h);h.db.close();}
});
