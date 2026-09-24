import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex');
const source=readFileSync('skeleton/runtime/src/platform/sandbox-profile-v1.ts','utf8');assert.equal(hash(source),'7c124cfabcc1ebc46dfb54e824cdb3f52115b4c42cd4efa0acacf89ea728293e');
const columns=['sandbox_profile_id','sandbox_profile_digest','adapter_kind','configured_image_reference','base_image_digest','resource_limits_digest','network_policy_digest','guest_contract_digest','canonical_profile_bytes','created_by_service_principal_id','created_trace_id','created_reason','created_at_ms'];
const sql='SELECT\n'+columns.flatMap(c=>['  typeof('+c+') AS '+c+'_storage','  '+(c==='created_at_ms'?c:'CAST('+c+' AS BLOB)')+' AS '+c+'_value']).join(',\n')+'\nFROM main.platform_sandbox_profiles';
const keys=columns.flatMap(c=>[c+'_storage',c+'_value']);
const text=source+'\n// Closed owner-local native statement/projection; no supplied SQL or parent rescan.\nconst PROFILE_ALL_SQL_CANDIDATE='+JSON.stringify(sql)+';\nconst PROFILE_PROJECTION_KEYS_CANDIDATE=Object.freeze('+JSON.stringify(keys,null,2)+');\n\n'+readFileSync(root+'.stage-05-profile-owner-body-20260922.ts','utf8');
const path=root+'.stage-05-profile-owner-draft-20260922.ts';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript'),originalTests=readFileSync('skeleton/runtime/src/platform/sandbox-profile-v1.test.ts','utf8');assert.equal(hash(originalTests),'e136693e1b6910c2b756db98237edb22604f99e0d771392aae7f512b3bd15a86');
const tests='// Mechanical original codec test port against the successor owner.\n'+ts.transpileModule(originalTests.replaceAll('./sandbox-profile-v1.ts','./.stage-05-profile-owner-draft-20260922.ts'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const testPath=root+'.stage-05-profile-inherited-20260922.test.mjs';
for(const [file,bytes]of [[path,text],[testPath,tests]]){
 if(process.argv.includes('--check')||existsSync(file))assert.equal(readFileSync(file,'utf8'),bytes);
 else execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+file+'\n'+bytes.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
}
console.log(JSON.stringify({path,sha256:hash(text),inheritedTest:{path:testPath,sha256:hash(tests)}}));
