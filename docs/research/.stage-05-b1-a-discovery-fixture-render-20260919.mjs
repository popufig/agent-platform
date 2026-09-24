// Exact successor of the nonzero binding fixture; all existing controls preserved.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const source='docs/research/.stage-05-nonzero-binding-dependencies-20260918.test.ts';
let text=readFileSync(source,'utf8');
assert.equal(createHash('sha256').update(text).digest('hex'),'2ce5cf356a2bb3008067eb8555b7f70daa2a454801dc12f7a647467148e7b8c4');
const anchor='    async function corrupt(label:string,table:string,sql:string,args:any[]) {';
assert.equal(text.split(anchor).length,2);
text=text.replace(anchor,'    await checkB1ADiscovery(t,h,binding);\n\n'+anchor);
text='// GENERATED research successor; one additional read-only hook, no runtime edits.\n'
  +'import {checkB1ADiscovery} from "./.stage-05-b1-a-discovery-checks-20260919.ts";\n'+text;
const path='docs/research/.stage-05-b1-a-discovery-chain-20260919.test.ts';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'exact fixture replay');
console.log(JSON.stringify({path,sha256:createHash('sha256').update(text).digest('hex')}));
