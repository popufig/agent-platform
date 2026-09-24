// Real two-configuration/Session history; SQL facts only, no external effect credit.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import test from 'node:test';
const root=process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const {createOrdinaryHotGraphForTestV12}=await import(root+'/src/platform/ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts');
const {completeOrdinaryRetirementForTestV12}=await import(root+'/src/platform/session-local-retirement-v12-recovery-test-support.ts');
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

const variants=['historical-C','mixed-C-digest','mixed-bundle-digest','other-Session-parent','other-Session-root',
 'null-service','unknown-service','actor-instead-of-service','actor-plus-service','wrong-lifecycle','stale-row-version',
 'wrong-previous-selector','borrowed-retired-route','borrowed-claim','historical-Workspace','foreign-Workspace','wrong-epoch'];
for(const driver of ['node:sqlite','better-sqlite3'])for(const variant of variants)test(driver+': expiry authority '+variant,async t=>{
 process.env.STAGE4_PRIVATE_REALTIME_MS=String(BASE);
 const source=await createOrdinaryHotGraphForTestV12(t,driver);
 const h={...source,retirement:completeOrdinaryRetirementForTestV12(source)};
 try{
  const p=current(h);assert.equal(p.lifecycle_state,'COLD');assert.equal(p.workspace_version,1n);clean(h);
  const configs=h.all('SELECT config_version,configuration_digest,resolved_bundle_digest FROM platform_agent_config_versions WHERE org_id=? AND agent_id=? ORDER BY config_version',[h.S.org_id,h.S.agent_id]);
  assert.equal(configs.length,2);assert.equal(configs[0].config_version,1n);assert.equal(configs[1].config_version,2n);
  assert.equal(h.all('SELECT current_config_version FROM platform_agents WHERE org_id=? AND agent_id=?',[h.S.org_id,h.S.agent_id])[0].current_config_version,2n);
  const oldC=configs[0],parent={},mutation={};
  const both=row=>{Object.assign(parent,row);Object.assign(mutation,row);};
  if(variant==='historical-C')both(oldC);
  if(variant==='mixed-C-digest')both({configuration_digest:oldC.configuration_digest});
  if(variant==='mixed-bundle-digest')both({resolved_bundle_digest:oldC.resolved_bundle_digest});
  if(variant==='other-Session-parent')both(h.sessions[1].S);
  if(variant==='other-Session-root')Object.assign(mutation,h.sessions[1].S);
  if(variant==='null-service')mutation.service_principal_id=null;
  if(variant==='unknown-service')mutation.service_principal_id='svc_missing';
  if(variant==='actor-instead-of-service'){mutation.service_principal_id=null;mutation.actor_assertion_id=h.r.operation.assertionId;}
  if(variant==='actor-plus-service')mutation.actor_assertion_id=h.r.operation.assertionId;
  if(variant==='wrong-lifecycle')both({expected_lifecycle_state:'NEW'});
  if(variant==='stale-row-version')both({expected_row_version:p.row_version});
  if(variant==='wrong-previous-selector')both({expected_previous_reconciliation_id:randomUUID()});
  if(variant==='borrowed-retired-route'){
    const g=h.all('SELECT * FROM route_generations WHERE route_id=?',[h.retirement.source.current_route_id])[0];
    both({route_id:g.route_id,generation:g.generation,sandbox_instance_id:g.sandbox_instance_id,route_deployment_epoch:g.deployment_epoch});
  }
  if(variant==='borrowed-claim')Object.assign(mutation,{scope_claim_id:randomUUID(),scope_claim_epoch:1,scope_claim_scope_id:'f'.repeat(32),scope_claim_child_ordinal:1});
  if(variant==='historical-Workspace')Object.assign(mutation,{workspace_base_version:0,workspace_base_manifest_id:null});
  if(variant==='foreign-Workspace')mutation.workspace_base_manifest_id=randomUUID();
  if(variant==='wrong-epoch')both({admission_deployment_epoch:2});
  process.env.STAGE4_PRIVATE_REALTIME_MS=String(DUE);
  const snapshot=()=>['platform_session_execution','mutations','platform_ordinary_admin_mutation_purposes',
   'platform_session_workspace_versions','platform_workspace_manifest_candidates','platform_agent_config_versions'].map(table=>h.all('SELECT * FROM '+table));
  const before=snapshot();
  assert.throws(()=>admission(h,{parent,mutation}),/ordinary Admin mutation purpose birth is not exact|Workspace expiry requires its exact ordinary owner and due snapshot|FOREIGN KEY constraint failed|CHECK constraint failed|NOT NULL constraint failed|root birth|service|principal/iu);
  rollback(h);assert.deepEqual(snapshot(),before);clean(h);
  const id=admission(h);h.db.exec('BEGIN IMMEDIATE');for(const step of writes(h,id,p))step();clean(h);h.db.exec('COMMIT');
  assert.equal(current(h).lifecycle_state,'EXPIRED');assert.equal(current(h).workspace_version,2n);assert.equal(current(h).current_admin_operation_id,null);
  assert.equal(h.all('SELECT config_version,service_principal_id,status FROM mutations WHERE turn_id=?',[id])[0].config_version,2n);
  assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?',[id])[0].status,'COMMITTED');
  assert.equal(h.all('SELECT * FROM platform_session_execution WHERE session_id=?',[h.sessions[1].S.session_id])[0].lifecycle_state,'NEW');
 }finally{rollback(h);h.db.close();}
});
