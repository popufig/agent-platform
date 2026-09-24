// Offline preparation renderer: explicit source-owned relations, never runtime SQL generation.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const censusPath='docs/research/stage-05-table-position-census-20260917.json';
assert.equal(createHash('sha256').update(readFileSync(censusPath)).digest('hex'),'25168cf342a9c841332dadae4cf3f67afa88c8d39c8a8296883f298c72a4fa11');
const tables=JSON.parse(readFileSync(censusPath)).observations[0].tables;
const s=['org_id','agent_id','session_id'];
const binding=['binding_id','binding_digest','binding_publication_epoch'];
const route=['scope_id','scope_epoch','batch_id'];
const startup=['session_lazy_startup_id','session_admin_startup_id','failed_recovery_operation_id'];
const definitions=[
  ['scope','route_scopes',['scope_id'],['scope_id',...s,'epoch','current_batch_id']],
  ['batch','route_batches',['batch_id'],['batch_id','scope_id','scope_epoch',...s,...startup,...binding,'scope_claim_id','scope_claim_epoch','rotate_operation_id']],
  ['generation','route_generations',['route_id'],['route_id',...s,'generation',...route,'batch_member_ordinal',...startup,...binding,'binding_member_ordinal','sandbox_profile_id','sandbox_profile_digest']],
  ['prepared','prepared_route_startups',['route_id'],['route_id',...s,'generation',...route,...startup,'workspace_manifest_id','workspace_revision','sandbox_profile_id','sandbox_profile_digest','rotate_operation_id','rotate_scope_claim_id','rotate_scope_claim_epoch']],
  ['lazy','platform_session_lazy_startups',['lazy_startup_id'],['lazy_startup_id',...s,'turn_id',...route,'route_id','generation','workspace_restore_operation_id','current_recovery_operation_id','source_workspace_version','source_workspace_manifest_id','sandbox_profile_id','sandbox_profile_digest']],
  ['lazyRecovery','platform_session_lazy_startup_recoveries',['recovery_operation_id'],['recovery_operation_id',...s,'lazy_startup_id','source_turn_id','admin_operation_id','expected_prepared_route_id','expected_route_generation','expected_batch_id']],
  ['reconciliation','platform_session_lifecycle_reconciliations',['reconciliation_id'],['reconciliation_id',...s,'previous_reconciliation_id']],
  ['reconciliationRef','platform_session_lifecycle_reconciliation_refs',[...s,'reconciliation_id','ordinal'],[...s,'reconciliation_id','ordinal','lazy_startup_id','lazy_recovery_operation_id','route_startup_route_id','workspace_operation_id','prepared_cleanup_operation_id','prepared_cleanup_route_id','restore_crash_recovery_operation_id','startup_orphan_recovery_operation_id','failed_recovery_operation_id']],
  ['failedRecovery','platform_session_lifecycle_recovery_operations',['recovery_operation_id'],['recovery_operation_id',...s,'admin_operation_id','expected_previous_reconciliation_id',...route,'prepared_route_id','route_generation','workspace_restore_operation_id','source_workspace_version','source_workspace_manifest_id','sandbox_profile_id','sandbox_profile_digest']],
  ['retirement','platform_session_route_retirements',['retirement_id'],['retirement_id',...s,'capture_admin_operation_id','capture_operation_id','route_id','generation',...route,'source_previous_reconciliation_id','base_workspace_version','base_workspace_manifest_id','base_transcript_version','base_transcript_head','captured_workspace_version','captured_manifest_id','terminal_admin_operation_id','selected_recovery_id','config_version','configuration_digest','resolved_bundle_digest']],
  ['retirementRecovery','platform_session_route_retirement_recoveries',['recovery_operation_id'],['recovery_operation_id',...s,'retirement_id','previous_recovery_id','admin_operation_id','abandoned_admin_operation_id','source_workspace_version','source_workspace_manifest_id']],
  ['pseRoute','platform_session_execution',s,[...s,'current_route_id','current_generation','prepared_route_id','last_lifecycle_reconciliation_id']],
  ['scopeClaim','fleet_scope_command_claim',['claim_id'],['claim_id','scope_id','claim_epoch','kind','claim_shape','accepted_batch_id','initial_child_ordinal','initial_child_kind','initial_child_authority_id','rotate_operation_id']],
  ['lifecycleChild','fleet_scope_lifecycle_child_ref',['scope_claim_id','scope_claim_epoch','scope_id','child_ordinal'],['scope_claim_id','scope_claim_epoch','scope_id','child_ordinal','child_kind','child_authority_id','rotate_operation_id','batch_id','drain_id']],
  ['rotate','fleet_rotate_operation',['operation_id'],['operation_id','scope_id','expected_old_batch_id','scope_claim_id','scope_claim_epoch','scope_claim_ref_authority_id','deployment_binding_id','deployment_binding_digest','deployment_binding_publication_epoch']],
  ['rotateChild','fleet_rotate_child_ref',['operation_id','step_ordinal'],['operation_id','scope_claim_id','scope_claim_epoch','scope_id','step_ordinal','child_kind','child_authority_id','lifecycle_ref_authority_id']],
  ['preflight','fleet_rotate_preflight_filesystem',['preflight_id'],['preflight_id','rotate_operation_id','rotate_scope_claim_id','rotate_scope_claim_epoch','rotate_scope_id','rotate_step_ordinal','deployment_binding_digest']],
];
const literals=[];
function add(name,family,binds,any=false) {
  const [,table,,fields]=definitions.find(d=>d[0]===family);
  const columns=tables.find(t=>t.table===table).columns;
  const type=f=>{const c=columns.find(c=>c.name===f);assert.ok(c,table+'.'+f);assert.ok(['TEXT','INTEGER'].includes(c.type));return c.type;};
  assert.equal(new Set(fields).size,fields.length);
  const column=f=>type(f)==='INTEGER'?`r.${f}`:`CAST(r.${f} AS BLOB)`;
  const projection=fields.map(f=>`  typeof(r.${f}) AS ${f}_storage, ${column(f)} AS ${f}_value`).join(',\n');
  literals.push({name,table,fields,integers:fields.filter(f=>type(f)==='INTEGER'),binds,match:any?'ANY':'ALL',
    sql:`SELECT\n${projection}\nFROM main.${table} AS r\nWHERE ${binds.map(f=>`${column(f)} = ?`).join(any?'\n  OR ':'\n  AND ')}\nORDER BY ${fields.map(column).join(', ')}`});
}
for(const [family,,,] of definitions) {
  const keys=definitions.find(d=>d[0]===family)[2];
  add(family+'ByKey',family,keys);
  if(family!=='pseRoute'&&definitions.find(d=>d[0]===family)[3].includes('agent_id')){add(family+'Agent',family,['agent_id']);add(family+'Session',family,['session_id']);}
}
for(const [name,family,binds] of [
  ['batchesByScope','batch',['scope_id']],
  ['generationsByBatch','generation',['batch_id']],
  ['preparedByBatch','prepared',['batch_id']],
  ['lazyByTurn','lazy',[...s,'turn_id']],
  ['lazyByRoute','lazy',['route_id']],
  ['lazyRecoveriesByLazy','lazyRecovery',['lazy_startup_id']],
  ['lazyRecoveryTrace','lazyRecovery',['trace_id']],
  ['reconciliationRefsByParent','reconciliationRef',[...s,'reconciliation_id']],
  ['reconciliationsByPrevious','reconciliation',['previous_reconciliation_id']],
  ['failedByReconciliation','failedRecovery',[...s,'expected_previous_reconciliation_id']],
  ['failedRecoveryTrace','failedRecovery',['trace_id']],
  ['retirementsByRoute','retirement',['route_id']],
  ['retirementsByCaptureOwner','retirement',[...s,'capture_admin_operation_id']],
  ['retirementsByTerminalOwner','retirement',[...s,'terminal_admin_operation_id']],
  ['retirementRecoveriesByParent','retirementRecovery',['retirement_id']],
  ['retirementRecoveryTrace','retirementRecovery',['trace_id']],
  ['claimsByScope','scopeClaim',['scope_id']],
  ['claimChildrenByClaim','lifecycleChild',['scope_claim_id','scope_claim_epoch','scope_id']],
  ['claimChildrenByBatch','lifecycleChild',['batch_id']],
  ['rotationsByScope','rotate',['scope_id']],
  ['rotationsByClaim','rotate',['scope_claim_id','scope_claim_epoch','scope_id']],
  ['rotationChildrenByOperation','rotateChild',['operation_id']],
  ['rotationChildrenByClaim','rotateChild',['scope_claim_id','scope_claim_epoch','scope_id']],
  ['preflightsByOperation','preflight',['rotate_operation_id']],
])add(name,family,binds);
add('retirementTrace','retirement',['trace_id','terminal_trace_id'],true);
add('rotationSeed','rotate',['actor_assertion_id','trace_id'],true);
assert.equal(literals.length,65);
const text='// GENERATED fixed B1 route/lifecycle locator candidates; no verdict or production reader.\n'
  +literals.map(({name,...l})=>`export const ${name} = Object.freeze(${JSON.stringify(l,null,2)});`).join('\n\n')
  +'\n\nexport const literalNames = Object.freeze('+JSON.stringify(literals.map(l=>l.name))+');\n';
const path='docs/research/.stage-05-b1-route-discovery-literals-20260919.mjs';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:2000000});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'fixed-literal replay');
console.log(JSON.stringify({path,queries:literals.length,sha256:createHash('sha256').update(text).digest('hex')}));
