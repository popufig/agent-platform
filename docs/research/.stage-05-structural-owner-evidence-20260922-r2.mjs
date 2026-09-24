import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-structural-owner-evidence-20260922.json';assert.equal(sha(previous),'89b63bf2d10a04c5a63f18edc1d6cc5d82a1ad79133eb2006f1ea315c7137c8f');
const self=root+'.stage-05-structural-owner-evidence-20260922-r2.mjs',previousCheck=root+'.stage-05-structural-owner-evidence-20260922.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-structural-owner-render-20260922-r2.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-structural-owner-draft-20260922-r2.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-structural-owner-evidence-20260922-r2.json';
const paths=[self,previous,previousCheck,render,test,rendered.path,...adjacent],inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,617);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact schema-first structural successor and historical pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:617,pass:617,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS schema/namespace then marker then integrity barriers in both structural phases; fresh ordinary correction, not formal RED/GREEN',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:617,targeted:23,adjacent:594,pass:617,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:2,tupleCoordinateMutationsInsideOneRecord:3660,constructionCutsInsideTwoRecords:48,nativeReadFaultCutsInsideTwoRecords:12},
 correction:{predecessorSourceSha256:'e5dc7e70e20dffd3cb337f9bb362171f0ec872ac567adeb2fbc42589932c1715',
  refuted:'Reading all six observations before object validation executes a schema-substituted marker view before detecting its wrong type/SQL.',
  actualCounterexample:'On both native drivers, replacing the marker table with a view containing malformed json_extract is preparable. The predecessor role reaches the SQLite malformed JSON failure. The corrected role throws its structural mismatch with zero marker .all calls.',
  selectedOrdinaryRepair:'Validate exact explicit/internal objects and empty TEMP first; only then read/validate markers; only then read FK/quick-check and validate integrity. Preparations remain before role publication, every barrier occurs inside the one-shot use, no new authority/input/publisher is added.',
  unchanged:'660/255 immutable physical metadata, both native factory contracts, R authentication, all private maps, expected factory/session checks, one-shot admission and zero raw retention are unchanged.'},
 limits:[
  'This successor replaces only the predecessor read-all-before-validation order. The predecessor source, 594-test receipt and old diagnostic remain historical evidence, not selected-current mechanism or formal intended RED.',
  'The hostile view uses actual SQLite builtins, not an external callback. It establishes an unintended pre-validation read, not external code execution, a production exploit or a bypass of correctly configured native admission.',
  'Statements are still prepared before structural use as required by all-owner acquisition. This correction fences execution, not arbitrary native/extension behavior during prepare; source/native admission closure remains required.',
  'The full structural predicate is proven only for frozen physical metadata inputs. Final F18 correspondence/imports, remaining owner semantics, complete provider sequence/barrier, single full review and formal gates remain incomplete.',
  'Fixtures install complete frozen DDL plus markers with empty business tables. No Stage6 publisher/opener, valid complete semantic graph, shared/root digest, runtime source change or Stage5 completion is claimed.',
  '23 targeted tests include the prior twenty scenarios adapted to the corrected ordering plus two actual-driver view controls and one marker-to-integrity barrier. Subcase counts are not extra test records.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:23,adjacent:594,total:617}));
