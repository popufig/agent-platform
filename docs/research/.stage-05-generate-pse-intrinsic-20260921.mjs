import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const root='docs/research/',input=root+'.stage-05-pse-native-projection-20260917.mjs';
assert.equal(createHash('sha256').update(readFileSync(input)).digest('hex'),'6fef940b83abfc222b681856af285d82b50bc9b688ba3f30ad200949d55b928a');
const {fields,projectionSql}=await import('./.stage-05-pse-native-projection-20260917.mjs');assert.equal(fields.length,23);
const columns=fields.flatMap(f=>[f.name+'_storage',f.name+'_value']);
const all=projectionSql.split('\nWHERE ')[0]+'\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB)';
let source=`// PSE intrinsic native-query draft, NOT the whole residual or a runtime postimage.\nimport { types as nativeTypes } from 'node:util';\n\n`;
source+='const PSE_SCOPED_SQL = '+JSON.stringify(projectionSql)+';\n';
source+='const PSE_ALL_SQL = '+JSON.stringify(all)+';\n';
source+='const PSE_PROJECTION_KEYS = Object.freeze('+JSON.stringify(columns,null,2)+');\n';
source+='function decodePSENativeCandidate(input:unknown){\n const row=projectionRecord(input);\n return Object.freeze({\n';
for(const f of fields){
 const fn=f.nullable?(f.storage==='text'?'nullableTextCell':'nullableIntegerCell'):(f.storage==='text'?'textCell':'integerCell');
 const bounds=['org_id','agent_id','session_id'].includes(f.name)?',1':f.name==='cwd'?',1,4096':f.name==='agent_env_json'?',2,65536':'';
 source+='  '+f.name+':'+fn+'(row,'+JSON.stringify(f.name)+bounds+'),\n';
}
source+=' });\n}\n'+readFileSync(root+'.stage-05-pse-intrinsic-body-20260921.txt','utf8');
const path=root+'.stage-05-pse-intrinsic-draft-20260921.ts';
if(process.argv.includes('--check'))assert.equal(readFileSync(path,'utf8'),source);
else{assert(!existsSync(path),'append-only draft');execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+path+'\n'+source.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);}
console.log('PASS exact fixed PSE SQL and 23-coordinate intrinsic decoder');
