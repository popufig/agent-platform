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
const definitions=[
  ['startup','platform_session_route_startups',['startup_id'],['startup_id',...s,'admin_operation_id','retirement_id','source_previous_reconciliation_id','source_workspace_version','source_workspace_manifest_id','source_transcript_version','source_transcript_head',...route,'route_id','generation','workspace_restore_operation_id','sandbox_profile_id','sandbox_profile_digest','selected_recovery_id']],
  ['startupRecovery','platform_session_route_startup_recoveries',['recovery_operation_id'],['recovery_operation_id',...s,'startup_id','batch_id','route_id','previous_recovery_id','admin_operation_id','abandoned_admin_operation_id']],
  ['captureRecovery','platform_workspace_capture_recoveries',['recovery_operation_id'],['recovery_operation_id',...s,'capture_operation_id','capture_admin_operation_id','retirement_id','candidate_generation','base_workspace_version','base_workspace_manifest_id']],
  ['captureCandidate','platform_workspace_manifest_candidates',[...s,'manifest_generation'],[...s,'manifest_generation','manifest_id','mutation_id','capture_operation_id','base_workspace_version','base_manifest_id']],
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
  if(family==='captureCandidate')continue;
  add(family+'Agent',family,['agent_id']);add(family+'Session',family,['session_id']);add(family+'Trace',family,['trace_id']);
}
for(const [name,family,binds] of [
  ['startupByRoute','startup',['route_id']],['startupByBatch','startup',['batch_id']],
  ['startupByOwner','startup',[...s,'admin_operation_id']],['startupByRetirement','startup',['retirement_id']],['startupByRecovery','startup',['selected_recovery_id']],
  ['recoveriesByStartup','startupRecovery',['startup_id']],['recoveryByPrevious','startupRecovery',['previous_recovery_id']],
  ['recoveryByOwner','startupRecovery',[...s,'admin_operation_id']],['recoveryByAbandoned','startupRecovery',[...s,'abandoned_admin_operation_id']],
  ['recoveryByRoute','startupRecovery',['route_id']],['recoveryByBatch','startupRecovery',['batch_id']],
  ['captureRecoveryByOperation','captureRecovery',[...s,'capture_operation_id']],['captureRecoveryByOwner','captureRecovery',[...s,'capture_admin_operation_id']],
  ['captureRecoveryByRetirement','captureRecovery',['retirement_id']],['captureRecoveryByCandidate','captureRecovery',[...s,'candidate_generation']],
])add(name,family,binds);
const path='docs/research/.stage-05-b1-startup-discovery-literals-20260919.mjs';
const text='// GENERATED fixed B1 ordinary-startup/capture-recovery locator candidates.\n'
  +literals.map(({name,...l})=>`export const ${name} = Object.freeze(${JSON.stringify(l,null,2)});`).join('\n\n')
  +'\n\nexport const literalNames = Object.freeze('+JSON.stringify(literals.map(l=>l.name))+');\n';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2000000});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'fixed-literal replay');
console.log(JSON.stringify({path,queries:literals.length,sha256:createHash('sha256').update(text).digest('hex')}));
