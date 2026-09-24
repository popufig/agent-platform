// Research generation only. Output contains fixed SELECTs, never a runtime SQL builder.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const scope=['org_id','agent_id','session_id'];
const definitions=[
  ['action','platform_transcript_actions',[...scope,'action_id','action_kind','source_application_id','source_installation_id','source_conversation_id','source_event_id','navigation_request_id']],
  ['attempt','platform_transcript_action_attempts',[...scope,'action_id','owner_mutation_id']],
  ['firstPlan','platform_transcript_action_first_plans',[...scope,'action_id','first_owner_mutation_id']],
  ['entry','platform_transcript_entries',[...scope,'entry_id','action_id','owner_mutation_id','parent_entry_id','leaf_target_entry_id','label_target_entry_id','compaction_first_kept_entry_id']],
  ['producer','platform_transcript_runtime_producers',[...scope,'producer_evidence_id','action_id','owner_mutation_id']],
  ['effect','platform_effect_intents',[...scope,'effect_id','owner_mutation_id']],
  ['audit','platform_effect_audit_events',[...scope,'effect_id','audit_sequence','audit_event_id']],
];
const literals=[];
function add(name,family,binds,where){
  const [,table,fields]=definitions.find(d=>d[0]===family);
  const column=f=>f==='audit_sequence'?`r.${f}`:`CAST(r.${f} AS BLOB)`;
  const projection=fields.map(f=>`  typeof(r.${f}) AS ${f}_storage, ${column(f)} AS ${f}_value`).join(',\n');
  literals.push({name,table,fields,binds,sql:`SELECT\n${projection}\nFROM main.${table} AS r\nWHERE ${where}\nORDER BY ${fields.map(column).join(', ')}`});
}
function equal(name,family,binds){add(name,family,binds,binds.map(f=>`CAST(r.${f} AS BLOB) = ?`).join('\n  AND '));}
for(const [name] of definitions){equal(name+'Agent',name,['agent_id']);equal(name+'Session',name,['session_id']);}
add('actionSeed','action',['origin_actor_assertion_id','origin_trace_id'],
  'CAST(r.origin_actor_assertion_id AS BLOB) = ?\n  OR CAST(r.origin_trace_id AS BLOB) = ?');
equal('actionByKey','action',[...scope,'action_id']);
for(const name of ['attempt','firstPlan','entry','producer'])equal(name+'ByAction',name,[...scope,'action_id']);
equal('effectByKey','effect',[...scope,'effect_id']);
equal('auditByEffect','audit',[...scope,'effect_id']);
for(const name of ['attempt','entry','producer','effect'])equal(name+'ByMutation',name,[...scope,'owner_mutation_id']);
equal('firstPlanByMutation','firstPlan',[...scope,'first_owner_mutation_id']);
equal('entryByKey','entry',[...scope,'entry_id']);
assert.equal(literals.length,28);
const text='// GENERATED fixed B3-local discovery inputs; no production API or semantic verdict.\n'
  +literals.map(({name,...l})=>`export const ${name} = Object.freeze(${JSON.stringify(l,null,2)});`).join('\n\n')
  +'\n\nexport const literalNames = Object.freeze('+JSON.stringify(literals.map(l=>l.name))+');\n';
const path='docs/research/.stage-05-b3-discovery-literals-20260918.mjs';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'exact fixed-literal replay');
console.log(JSON.stringify({path,sha256:createHash('sha256').update(text).digest('hex'),queries:literals.length}));
