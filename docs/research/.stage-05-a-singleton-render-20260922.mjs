import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
const root='docs/research/';
const state=['singleton','deployment_epoch','model_profile_digest','active_sandbox_profile_id','active_sandbox_profile_digest','active_binding_id','active_binding_digest','active_binding_publication_epoch','next_binding_publication_epoch','updated_at_ms'];
const model=['model_profile_digest','canonical_model_profile_bytes','provider','api','base_url','model_id','effort','reasoning','input_kind','context_window','max_tokens','created_by_service_principal_id','created_trace_id','created_reason','created_at_ms'];
const integers=new Set(['singleton','deployment_epoch','active_binding_publication_epoch','next_binding_publication_epoch','updated_at_ms','reasoning','context_window','max_tokens','created_at_ms']);
function projection(name,table,columns){
 const sql='SELECT\n'+columns.flatMap(c=>['  typeof('+c+') AS '+c+'_storage','  '+(integers.has(c)?c:'CAST('+c+' AS BLOB)')+' AS '+c+'_value']).join(',\n')+'\nFROM main.'+table;
 return 'const A_'+name+'_SQL_CANDIDATE='+JSON.stringify(sql)+';\nconst A_'+name+'_KEYS_CANDIDATE=Object.freeze('+JSON.stringify(columns.flatMap(c=>[c+'_storage',c+'_value']),null,2)+');\n';
}
const text='// Private C04 row-predicate generation; no authority exported.\n'+projection('STATE','platform_authority_state',state)+projection('MODEL','platform_authority_state_model_profile',model)+'\n'+readFileSync(root+'.stage-05-a-singleton-body-20260922.ts','utf8');
const path=root+'.stage-05-a-singleton-draft-20260922.ts';
if(process.argv.includes('--check')||existsSync(path))assert.equal(readFileSync(path,'utf8'),text);
else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path,sha256:createHash('sha256').update(text).digest('hex')}));
