// Keep the entire pinned B3/reference suite; append one complete-parent retry probe.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
const source='docs/research/.stage-05-entry-reference-20260919.test.ts';
let text=readFileSync(source,'utf8');
assert.equal(createHash('sha256').update(text).digest('hex'),'1bfc948e3fe7e5202e6efea5d86874d179bddfbf916d2cd3a2d83ff2499b84d3');
const marker='      await context.test("closed Action, effect and producer roles reject before DML",()=>{';
assert.equal(text.split(marker).length,2);
text='// GENERATED research-only retained retry history; no Stage8 writer implementation.\n'
  +'import {checkNavigationRetry} from "./.stage-05-navigation-retry-checks-20260919.ts";\n'
  +text.replace(marker,'      await checkNavigationRetry(context,h,(owner,entryId)=>role.writeActionAttemptV12({action:navigationAction,ownerMutationId:owner,plan:canonicalEntryPlanV12([item("leaf",null,"{}")]),physicalEntryIds:[entryId]}));\n'+marker);
const path='docs/research/.stage-05-navigation-retry-20260919.test.ts';
if(process.argv.includes('--write')){
  assert(!existsSync(path),'refuse overwrite');
  const patch='*** Begin Patch\n*** Add File: '+path+'\n'+text.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n';
  const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:1000000});assert.equal(r.status,0,r.stderr+r.stdout);
}
assert.equal(readFileSync(path,'utf8'),text,'exact fixture replay');
console.log(JSON.stringify({path,sha256:createHash('sha256').update(text).digest('hex')}));
