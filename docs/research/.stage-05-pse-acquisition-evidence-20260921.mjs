import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-pse-owner-lifetime-evidence-20260921.json';
assert.equal(sha(previous),'42504128615090e9455cee3c58b03ff447585fbf261fa3f84cb8b82126f3f3ca');
const self=root+'.stage-05-pse-acquisition-evidence-20260921.mjs',previousCheck=root+'.stage-05-pse-owner-lifetime-evidence-20260921.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-pse-acquisition-render-20260921.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-pse-acquisition-20260921.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-pse-acquisition-evidence-20260921.json';
const paths=[self,previous,previousCheck,render,test,root+'.stage-05-pse-acquisition-body-20260921.ts',...rendered.map(x=>x.path),...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,574);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact PSE acquisition/module/previous pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:574,pass:574,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS concrete C08 acquisition and native cleanup composition; Stage5 literal preparation, not full provider',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:574,targeted:14,adjacent:560,pass:574,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:2},
 adversarialDisposition:[
  'Actual provider splice has only guard, owner create, exact immediate owner assertion and ledger insertion; no semantic dispatch, generic constructor loop or extra authority mint.',
  'Read-only real two-Session Better connections execute existing native prefix and actual owner statements. Provider has no PSE SQL/decoder import. Construction completes before any test-invoked semantic use.',
  'Native admission rejection, constructor-after-publication, acceptance and before/after-ledger cuts prevent later work. A foreign still-ACTIVE pair returned as a role fails genuine expected-session acceptance.',
  'Shared F04 invalidation precedes native rollback and close. No-active-transaction cleanup skips rollback; duplicate acquisition/cleanup causes no extra calls. Test-retained role handles fail after invalidation.',
  'Exact operation primary, including thrown undefined, survives later cleanup errors. First cleanup failure is primary only when acquisition succeeded; later failures remain ordered subordinates.',
  'Executed omit-assert and early-ledger mutants violate both exact AST/dataflow and observed source traces. This is not a claim of an additional runtime pre-accept latch.',
 ],
 limits:[
  'C08 is one fixed splice for the eventual complete C01-C12 provider, not a shortened substitute. Other acquisitions and the all-before-structural barrier remain unbuilt. No new one-owner public operation is exported.',
  'The owner successor changes only three research export modifiers. Provider imports only its two types and receives the composition-selected factory; complete physical F18 paths and final public signatures remain unselected.',
  'The provider source preserves the exact preceding native prefix/cleanup and mechanical-outcome bodies. Opener/adoption, pair allocation, full R0/H0/terminal ownership, opaque final attachment and native first-origin remain outside this splice.',
  'The test opener constructs a read-only existing-file Better handle; it is not a Stage6 production filesystem implementation. Node/ACTIVE and U13 are not newly proved by this completed C08 case.',
  'Fault observers and foreign-return factory substitute exist only in test evaluation. Tests use real native statements and both unmodified/instrumented owner paths; no production callback or hook is added.',
  'An acquisition-ledger entry is not a new ACTIVE authority. The private guard checks local availability, not a fabricated token proving that all earlier admission/source obligations occurred.',
  'Retained physical-parent fixtures do not establish the whole Stage5 semantic positive. Complete F14/F15/F16/F18, full source/test annex, single applicable Opus review and formal intended RED/GREEN/gates remain required.',
  'The adjacent 560 records retain their bounded historical scope. Runtime345, existing index/branch/HEAD and historical evidence remain unchanged. No Stage5 completion or implementation credit.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:14,adjacent:560,total:574}));
