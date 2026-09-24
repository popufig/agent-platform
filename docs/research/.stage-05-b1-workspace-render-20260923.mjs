import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';import {createHash} from 'node:crypto';import {execFileSync} from 'node:child_process';
import {B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS} from '../../skeleton/runtime/src/platform/session-genesis-v12.ts';
import {SESSION_WORKSPACE_V12_SCHEMA_OBJECTS} from '../../skeleton/runtime/src/platform/session-workspace-v12-schema.ts';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
for(const [p,sha]of [['skeleton/runtime/src/platform/session-genesis-v12.ts','37c7786bca1bb7a7e8fa4004868d573002db7675a2695380efa3f38871d052ca'],['skeleton/runtime/src/platform/session-workspace-v12-schema.ts','10d3572f14a3921b9f82087a405f3ce9c0649b8b929d30ae4e2415b89f77d7bf']])assert.equal(hash(readFileSync(p)),sha);
let text=readFileSync(root+'.stage-05-pse-coverage-draft-20260921.ts','utf8');assert.equal(hash(text),'fd64d4609c53f9742135567414891316c20357dcab4bcefd121186bef95f2986');
const projections=[];
for(const [name,table]of [['ALLOCATOR','platform_workspace_generation_allocators'],['CANDIDATE','platform_workspace_manifest_candidates']]){
 const sql=[...B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS,...SESSION_WORKSPACE_V12_SCHEMA_OBJECTS].find(o=>o.type==='table'&&o.name===table).sql;
 const fields=[...sql.matchAll(/^  ([a-z_]+) (TEXT|INTEGER|BLOB)\b/gm)].map(m=>({name:m[1],type:m[2]}));assert(fields.length>0);
 const query='SELECT\n'+fields.map(c=>'  typeof('+c.name+') AS '+c.name+'_storage,\n  '+(c.type==='INTEGER'?c.name:'CAST('+c.name+' AS BLOB)')+' AS '+c.name+'_value').join(',\n')+'\nFROM main.'+table+'\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB)'+(name==='CANDIDATE'?', manifest_generation':'');
 text+='\nconst B1_WORKSPACE_'+name+'_SQL_CANDIDATE='+JSON.stringify(query)+';\nconst B1_WORKSPACE_'+name+'_KEYS_CANDIDATE=Object.freeze('+JSON.stringify(fields.flatMap(c=>[c.name+'_storage',c.name+'_value']),null,2)+');\n';projections.push({table,fields});
}
text+='\n'+readFileSync(root+'.stage-05-b1-workspace-body-20260923.ts','utf8');const path=root+'.stage-05-b1-workspace-draft-20260923.ts';
if(process.argv.includes('--check')||existsSync(path))assert.equal(readFileSync(path,'utf8'),text);
else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path,sha256:hash(text),projections}));
