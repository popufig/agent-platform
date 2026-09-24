// Offline literal rendering of exact known-row lookups, NOT a runtime graph scanner.
// Row discovery, semantic ownership, phase and route applicability remain separate.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=(path,pin)=>{const b=readFileSync(path);assert.equal(createHash('sha256').update(b).digest('hex'),pin,path);return JSON.parse(b);};
const entrances=read('docs/research/stage-05-configuration-reference-entrances-20260918.json','08ee102f64e14669e8340610771229604339cbed27851738b1b5ac249f1a1ecc');
const census=read('docs/research/stage-05-table-position-census-20260917.json','25168cf342a9c841332dadae4cf3f67afa88c8d39c8a8296883f298c72a4fa11');
// Explicit research row identities, never inferred random-ID domain membership.
const keys={
  fleet_deployment_binding_members:['binding_id','binding_digest','publication_epoch','member_ordinal'],
  mutations:['org_id','agent_id','session_id','turn_id'],
  platform_claim_cleanup_mutation_purposes:['org_id','agent_id','session_id','admin_operation_id'],
  platform_claim_restore_mutation_purposes:['org_id','agent_id','session_id','admin_operation_id'],
  platform_claim_route_retire_mutation_purposes:['org_id','agent_id','session_id','admin_operation_id'],
  platform_claim_scope_drain_mutation_purposes:['org_id','agent_id','session_id','admin_operation_id'],
  platform_claim_startup_mutation_purposes:['org_id','agent_id','session_id','admin_operation_id'],
  platform_claim_workspace_capture_mutation_purposes:['org_id','agent_id','session_id','admin_operation_id'],
  platform_ordinary_admin_mutation_purposes:['org_id','agent_id','session_id','admin_operation_id'],
  platform_session_lazy_startups:['lazy_startup_id'],
  platform_session_lifecycle_recovery_operations:['recovery_operation_id'],
  platform_session_route_startups:['startup_id'],
  platform_sessions:['org_id','agent_id','session_id'],
  platform_workspace_manifest_candidates:['org_id','agent_id','session_id','manifest_generation'],
  prepared_restore_crash_recoveries:['restore_recovery_operation_id'],
  prepared_route_startup_cleanup_routes:['recovery_operation_id','route_id'],
  prepared_route_startups:['route_id'],
  route_generations:['route_id'],
  route_retirements:['retirement_id'],
  startup_orphan_recovery:['orphan_recovery_operation_id'],
  workspace_operations:['operation_id'],
};
const arms=entrances.entrances.filter(r=>r.parent==='platform_agent_config_versions'&&r.coordinates.length===5);
assert.equal(arms.length,22);assert.deepEqual(new Set(arms.map(r=>r.table)),new Set(Object.keys(keys)));
const identifier=s=>{assert.match(s,/^[a-z_][a-z_0-9]*$/u);return s;};
const literals=arms.map(arm=>{
  const table=census.observations[0].tables.find(t=>t.table===arm.table);assert.ok(table);
  const binds=keys[arm.table].map(name=>{const col=table.columns.find(c=>c.name===name);assert.ok(col);assert.ok(['TEXT','INTEGER'].includes(col.type));return {name,type:col.type==='TEXT'?'UTF8_BLOB':'INT64_BIGINT'};});
  const unique=table.indexes.some(i=>i.unique===1&&i.partial===0&&JSON.stringify(i.columns.filter(c=>c.key===1).map(c=>c.name))===JSON.stringify(keys[arm.table]));
  assert.ok(unique,arm.table+' exact logical unique key');
  const projection=arm.coordinates.flatMap(({from,to})=>{
    identifier(from);identifier(to);
    return ['  typeof(r.'+from+') AS '+to+'_storage',
      '  '+(to==='config_version'?'r.'+from:'CAST(r.'+from+' AS BLOB)')+' AS '+to+'_value'];
  });
  const version=arm.coordinates.find(c=>c.to==='config_version').from;
  return {key:arm.table+'__'+version,table:arm.table,sourcePaths:arm.sourcePaths,
    nullableArm:arm.table==='platform_ordinary_admin_mutation_purposes'&&version==='target_config_version',
    binds,coordinates:arm.coordinates,
    sql:'SELECT\n'+projection.join(',\n')+'\nFROM main.'+identifier(arm.table)+' AS r\nWHERE '+binds.map(b=>(b.type==='UTF8_BLOB'?'CAST(r.'+identifier(b.name)+' AS BLOB)':'r.'+identifier(b.name))+' = ?').join('\n  AND ')};
});
console.log(JSON.stringify({status:'RESEARCH fixed known-row C-arm literals; not discovery/authentication or source-owner selection',literals},null,2));
