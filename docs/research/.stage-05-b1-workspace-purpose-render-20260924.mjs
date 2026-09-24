import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';
import {SESSION_WORKSPACE_V12_SCHEMA_OBJECTS} from '../../skeleton/runtime/src/platform/session-workspace-v12-schema.ts';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');assert.equal(hash(readFileSync('skeleton/runtime/src/platform/session-workspace-v12-schema.ts')),'10d3572f14a3921b9f82087a405f3ce9c0649b8b929d30ae4e2415b89f77d7bf');
let text=readFileSync(root+'.stage-05-b1-workspace-operation-draft-20260923.ts','utf8');assert.equal(hash(text),'23a0cee9594c13b0a53b0187b191cb30e4cdd94a49a5215c5db6904dbd90fda4');const projections=[];
for(const [suffix,table]of [['CAPTURE','platform_claim_workspace_capture_mutation_purposes'],['RESTORE','platform_claim_restore_mutation_purposes']]){
 const sql=SESSION_WORKSPACE_V12_SCHEMA_OBJECTS.find(o=>o.type==='table'&&o.name===table).sql,fields=[...sql.matchAll(/^  ([a-z_]+) (TEXT|INTEGER|BLOB)\b/gm)].map(m=>({name:m[1],type:m[2]}));
 const query='SELECT\n'+fields.map(c=>'  typeof('+c.name+') AS '+c.name+'_storage,\n  '+(c.type==='INTEGER'?c.name:'CAST('+c.name+' AS BLOB)')+' AS '+c.name+'_value').join(',\n')+'\nFROM main.'+table+'\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(admin_operation_id AS BLOB)';
 text+='\nconst B1_WORKSPACE_'+suffix+'_PURPOSE_SQL_CANDIDATE='+JSON.stringify(query)+';\nconst B1_WORKSPACE_'+suffix+'_PURPOSE_KEYS_CANDIDATE=Object.freeze('+JSON.stringify(fields.flatMap(c=>[c.name+'_storage',c.name+'_value']),null,2)+');\n';projections.push({table,fields});
}
text+='\n'+readFileSync(root+'.stage-05-b1-workspace-purpose-body-20260924.ts','utf8');const path=root+'.stage-05-b1-workspace-purpose-draft-20260924.ts';
if(process.argv.includes('--check')||existsSync(path))assert.equal(readFileSync(path,'utf8'),text);else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path,sha256:hash(text),projections}));
