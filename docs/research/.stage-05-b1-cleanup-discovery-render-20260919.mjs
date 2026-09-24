// Offline fixed source-locator generation; no production SQL builder or semantic verdict.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const censusPath='docs/research/stage-05-table-position-census-20260917.json';
assert.equal(createHash('sha256').update(readFileSync(censusPath)).digest('hex'),'25168cf342a9c841332dadae4cf3f67afa88c8d39c8a8296883f298c72a4fa11');
const tables=JSON.parse(readFileSync(censusPath)).observations[0].tables;
const s=['org_id','agent_id','session_id'];
const route=['scope_id','scope_epoch','batch_id'];
const rotate=['rotate_operation_id','rotate_step_ordinal','rotate_scope_claim_id','rotate_scope_claim_epoch','rotate_scope_id'];
const definitions=[
  ['cleanup','prepared_route_startup_cleanup_operations',['recovery_operation_id'],['recovery_operation_id',...route,...rotate]],
  ['cleanupRoute','prepared_route_startup_cleanup_routes',['recovery_operation_id','route_id'],['recovery_operation_id','ordinal',...s,...route,'batch_member_ordinal','route_id','generation','workspace_manifest_id','workspace_revision','restore_operation_id','restore_recovery_operation_id']],
  ['crash','prepared_restore_crash_recoveries',['restore_recovery_operation_id'],['restore_recovery_operation_id',...s,...route,'batch_member_ordinal','route_id','generation','workspace_manifest_id','workspace_revision','restore_operation_id',...rotate]],
  ['orphan','startup_orphan_recovery',['orphan_recovery_operation_id'],['orphan_recovery_operation_id',...s,...route,'batch_member_ordinal','route_id','generation',...rotate]],
  ['drain','scope_drains',['drain_id'],['drain_id',...route,'scope_claim_id','scope_claim_epoch','scope_claim_child_ordinal',...rotate]],
  ['fleetRetirement','route_retirements',['retirement_id'],['retirement_id','drain_id',...s,...route,'route_id','generation','expected_manifest_id','expected_workspace_revision','captured_manifest_id','captured_workspace_revision','capture_operation_id','compute_lost_operation_id','terminal_admin_operation_id',...rotate]],
  ['claimRecovery','fleet_scope_claim_recovery',['recovery_operation_id'],['recovery_operation_id','scope_claim_id','expected_claim_epoch','expected_accepted_batch_id']],
];
const literals=[];
function add(name,family,binds){
  const [,table,,fields]=definitions.find(d=>d[0]===family);
  const columns=tables.find(t=>t.table===table).columns;
  const type=f=>{const c=columns.find(c=>c.name===f);assert.ok(c,table+'.'+f);assert.ok(['TEXT','INTEGER'].includes(c.type));return c.type;};
  assert.equal(new Set(fields).size,fields.length);
  const column=f=>type(f)==='INTEGER'?`r.${f}`:`CAST(r.${f} AS BLOB)`;
  literals.push({name,table,fields,integers:fields.filter(f=>type(f)==='INTEGER'),binds,
    sql:`SELECT\n${fields.map(f=>`  typeof(r.${f}) AS ${f}_storage, ${column(f)} AS ${f}_value`).join(',\n')}\nFROM main.${table} AS r\nWHERE ${binds.map(f=>`${column(f)} = ?`).join('\n  AND ')}\nORDER BY ${fields.map(column).join(', ')}`});
}
for(const [family,table,keys,fields] of definitions){
  add(family+'ByKey',family,keys);
  if(fields.includes('agent_id')){add(family+'Agent',family,['agent_id']);add(family+'Session',family,['session_id']);}
  if(fields.includes('batch_id'))add(family+'ByBatch',family,['batch_id']);
  if(fields.includes('route_id'))add(family+'ByRoute',family,['route_id']);
  if(fields.includes('rotate_operation_id'))add(family+'ByRotate',family,['rotate_operation_id']);
  if(tables.find(t=>t.table===table).columns.some(c=>c.name==='trace_id'))add(family+'Trace',family,['trace_id']);
}
add('cleanupRoutesByOperation','cleanupRoute',['recovery_operation_id']);
add('fleetRetirementsByDrain','fleetRetirement',['drain_id']);
add('fleetRetirementByCapture','fleetRetirement',['capture_operation_id']);
add('claimRecoveriesByClaim','claimRecovery',['scope_claim_id','expected_claim_epoch']);
const path='docs/research/.stage-05-b1-cleanup-discovery-literals-20260919.mjs';
const text='// GENERATED fixed B1 cleanup/retirement/claim-recovery locator candidates.\n'
  +literals.map(({name,...l})=>`export const ${name} = Object.freeze(${JSON.stringify(l,null,2)});`).join('\n\n')
  +'\n\nexport const literalNames = Object.freeze('+JSON.stringify(literals.map(l=>l.name))+');\n';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2000000});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'fixed-literal replay');
console.log(JSON.stringify({path,queries:literals.length,sha256:createHash('sha256').update(text).digest('hex')}));
