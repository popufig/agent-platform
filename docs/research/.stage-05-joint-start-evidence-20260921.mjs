import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-joint-start-evidence-20260921.mjs';
const source=root+'.stage-05-joint-start-draft-20260921.ts',test=root+'.stage-05-joint-start-draft-20260921.test.mjs';
const previous=root+'stage-05-terminal-primary-gap-evidence-20260921.json',checker=root+'.stage-05-terminal-primary-gap-evidence-20260921.mjs';
const receipt=root+'stage-05-joint-start-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'1904121d6d42f1735997eabadb26c714a63648b5cb7097788c8dd5df8cfbc02d');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const paths=[self,source,test,previous,checker,...adjacent,root+'.stage-05-joint-cleanup-draft-20260921.ts',root+'.stage-05-mechanical-outcome-draft-20260921.ts',root+'.stage-05-f04-literal-draft-20260920.ts',
 root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',root+'stage-05-f07-f08-acquisition-proposal-20260917.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,505);
 console.log(JSON.stringify({status:'PASS hashes/preservation; native start tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:505,pass:505,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS private dual-driver start/cleanup composition; NOT whole provider/native admission',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:505,targeted:14,adjacent:491,pass:505,fail:0,cancelled:0,skipped:0,todo:0,
 targetedBreakdown:{sourceAndTypecheck:1,actualNativeAndF04:4,surrogateFaultRecords:8,mutantRecords:1},executedMutants:2},
 preFreezeCorrection:{tests:14,pass:13,fail:1,sourceSha256:'9ce98207e023a890e5fe275384afc1eced2532f303c9e39f221819dddc181641',testSha256:'be84ef0c5ae64db6bdfbab9b43a1a1bad320d0fda4b3a8022a88c40981e5baac',
 reason:'TypeScript retained false property narrowing across exec; two post-BEGIN true comparisons failed strict typecheck. Store the incoming observation in a local before testing it, then independently read the native getter after BEGIN. Runtime controls already passed; this is not intended behavioral RED.'},
 limits:[
 'Private per-driver start bodies share the actual provider cleanup-state object in composition; the three-field interfaces are private views, not another state authority or public admission operand.',
 'Four actual in-memory native cases cover start/end/close and rejection of incoming transactions for Node and Better with genuine F04 invalidation. No native target/readonly/timeout/metadata/source admission claim follows.',
 'Eight surrogate records cover unavailable incoming/post-start state, before/after-effect BEGIN failures, falsy operation primaries, cleanup suppression/order and repeated/dispatch-reentrant start. Omitted dispatch flag and omitted post-state mutants fail their oracles.',
 'A private helper guard is not the whole R0 fence. Operation entry through opener/policy/getter/role acquisition/close reentry still requires the complete provider and source-controlled genuine native access.',
 'No opener, raw authenticity, ownership transfer/pair-allocation ordering, connection policy, native gate, owner acquisition vector or phase-specific final outcome is implemented by this unit.',
 'Incoming transaction rejection means zero provider end SQL; closing the adopted native connection is still required and is not a claim that its native transaction survives close.',
 'F04 authentication and final outer-write terminal ownership proposals remain unaccepted. No new export/callback/Decision, runtime, formal RED/GREEN or external review. Stage5 incomplete; Runtime345/repository pins unchanged.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),sourceSha256:sha(source),targeted:14,adjacent:491,frozenRuntimeFiles:345}));
