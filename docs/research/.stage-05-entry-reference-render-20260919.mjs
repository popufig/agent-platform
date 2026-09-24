// Preserve the entire pinned B3 discovery suite and add stored-reference checks.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const source='docs/research/.stage-05-b3-discovery-chain-20260918.test.ts';
let text=readFileSync(source,'utf8');
assert.equal(createHash('sha256').update(text).digest('hex'),'4b4a145a72c5c2f3cbcf4745948d156e7239e02467f8b28111f0d73da7ca8f0e');
const hook='      await checkB3Discovery(context,h,ingress,navigation);';
assert.equal(text.split(hook).length,2);
text='// GENERATED preparation successor; stored-data mutants are not legal publications.\n'
  +'import {checkEntryReferences} from "./.stage-05-entry-reference-checks-20260919.ts";\n'
  +text.replace(hook,hook+'\n      await checkEntryReferences(context,h,()=>role.writeActionAttemptV12({action:navigationAction,ownerMutationId:"33333333-3333-4333-8333-333333333333",plan:canonicalEntryPlanV12([item("leaf",null,"{}")]),physicalEntryIds:["entry-nav"]}),()=>role.classifyActionTranscriptEffectV12());');
const path='docs/research/.stage-05-entry-reference-20260919.test.ts';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:1000000});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'exact fixture replay');
console.log(JSON.stringify({path,sha256:createHash('sha256').update(text).digest('hex')}));
