import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-structural-owner-evidence-20260922-r2.json';assert.equal(sha(previous),'1ae9a4971789c7506a54c846c40b2ae267080d534468fe96792f0c4b56005da9');
const self=root+'.stage-05-structural-acquisition-evidence-20260922.mjs',previousCheck=root+'.stage-05-structural-owner-evidence-20260922-r2.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-structural-acquisition-render-20260922.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-structural-acquisition-20260922.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-structural-acquisition-evidence-20260922.json';
const paths=[self,previous,previousCheck,render,test,rendered.path,root+'.stage-05-structural-acquisition-body-20260922.ts',...adjacent],inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,632);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact structural acquisition/real-parent integration and previous pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:632,pass:632,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS fixed C01/A02 structural acquisition and bounded real-parent structural/PSE/cleanup integration; Stage5 preparation',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:632,targeted:15,adjacent:617,pass:632,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:4},
 evidence:[
  'The exact prior provider source is retained and two explicit phase-correct private acquisition functions are appended. Both perform availability guard, own construction, immediate own assertion with expected pair, then ledger insertion. No dynamic owner list or generic driver dispatcher is introduced.',
  'Existing real two-Session physical-parent graphs already contain all 660 explicit objects; no missing or extra DDL is patched into them. Tests add only the two explicit marker rows as stated test setup and reopen readonly with timeout zero.',
  'Both native drivers use the existing native prefix, actual structural factory/role and shared F04 cleanup. Real-parent structural assertions succeed with unchanged PSE identities/versions; markerless and schema-damaged fixtures fail.',
  'Post-assert failure leaves no ledger record, a foreign live-pair role fails owner expected-session assertion, and duplicate acquisition cannot replace a retained role. Invalidation precedes rollback and close; stale roles reject.',
  'Completed structural and PSE cuts share one raw and pair. After both are acquired, the test composition runs structural before PSE; wrong schema prevents PSE use and cleanup invalidates both. This is not the full twelve-owner provider barrier.',
  'Original structural error identity survives later native rollback/close errors, which retain ordered subordinate identities. Provider does not inspect structural rows or classify a durable result.',
  'Two omission/reordering mutants per phase execute actual owner construction and violate both the exact AST and ledger/acceptance observations. No additional runtime CREATED/ACCEPTED latch is claimed.',
 ],
 limits:[
  'C01 and A02 are required positions in the complete vectors, not a reduced replacement vector. ACTIVE R at A01, other owner factories and the full all-acquisition-before-structural barrier remain unbuilt.',
  'The completed C01/C08 integration test omits the intervening and later constructors explicitly; it proves these actual cuts share native/F04 state and observed sequencing, not that the complete provider exists.',
  'Actual real-parent fixtures improve on empty-business structural controls but do not prove all Stage5 semantic predicates, complete foreign/current classification, authentic production publication or a Stage6 initializer. Test marker insertion is not a publisher implementation.',
  'The ACTIVE control proves the Node structural cut only, not B0 route binding, R classification or ACTIVE PSE. U13 is not covered by this new suite.',
  'Test-only post-assert/foreign-return substitutes and native failure instrumentation are not production wrappers or dependencies. Fixed owner imports in provider remain type-only.',
  'Final F18 declarations/imports/metadata, F15 evidence rights, configured public writer, native first-origin, opaque terminal attachments, applicable single Opus review and formal intended RED/GREEN/gates remain required.',
  'The 617 adjacent records retain their historical bounded scopes. No runtime source, prior receipt, branch, HEAD or index change, stage completion, compatibility or second opener is introduced.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:15,adjacent:617,total:632}));
