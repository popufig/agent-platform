// Offline source literal generation, never a runtime lookup API.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const scope=['org_id','agent_id','session_id'];
const binding=['binding_id','binding_digest','publication_epoch'];
const definitions={session:['platform_sessions',scope],allocator:['platform_workspace_generation_allocators',scope],
  binding:['fleet_deployment_bindings',binding],member:['fleet_deployment_binding_members',[...binding,'member_ordinal',...scope]]};
const integer=new Set(['publication_epoch','member_ordinal']);
const column=f=>integer.has(f)?`r.${f}`:`CAST(r.${f} AS BLOB)`;
const literals=[];
function add(name,family,binds,where=binds.map(f=>`${column(f)} = ?`).join('\n  AND ')){
  const [table,fields]=definitions[family];
  literals.push({name,table,fields,binds,sql:`SELECT\n${fields.map(f=>`  typeof(r.${f}) AS ${f}_storage, ${column(f)} AS ${f}_value`).join(',\n')}\nFROM main.${table} AS r\nWHERE ${where}\nORDER BY ${fields.map(column).join(', ')}`});
}
add('sessionSeed','session',['created_by_actor_assertion_id','created_trace_id'],
  'CAST(r.created_by_actor_assertion_id AS BLOB) = ?\n  OR CAST(r.created_trace_id AS BLOB) = ?');
add('sessionAgent','session',['agent_id']);add('sessionId','session',['session_id']);add('sessionByKey','session',scope);
add('allocatorAgent','allocator',['agent_id']);add('allocatorSession','allocator',['session_id']);add('allocatorByKey','allocator',scope);
add('bindingTrace','binding',['created_trace_id']);add('bindingById','binding',['binding_id']);
add('memberAgent','member',['agent_id']);add('memberSession','member',['session_id']);
add('membersByBinding','member',binding);add('memberByKey','member',[...binding,'member_ordinal']);
assert.equal(literals.length,13);
const text='// GENERATED private B1/A locator preparation, not a production role or final owner assignment.\n'
  +literals.map(({name,...l})=>`export const ${name} = Object.freeze(${JSON.stringify(l,null,2)});`).join('\n\n')
  +'\n\nexport const literalNames = Object.freeze('+JSON.stringify(literals.map(l=>l.name))+');\n';
const path='docs/research/.stage-05-b1-a-discovery-literals-20260919.mjs';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'exact fixed literal replay');
console.log(JSON.stringify({path,queries:literals.length,sha256:createHash('sha256').update(text).digest('hex')}));
