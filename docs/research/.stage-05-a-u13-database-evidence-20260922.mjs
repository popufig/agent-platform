import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-a-u13-correlation-evidence-20260922.json';assert.equal(sha(previous),'7530b2e21e5d11d79822659fd289fb72ec489e06651d159ec8c24d53daf61150');
const previousCheck=root+'.stage-05-a-u13-correlation-evidence-20260922.mjs',preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const renderers=['.stage-05-a-u13-database-render-20260922.mjs','.stage-05-a-u13-acquisition-render-20260922.mjs','.stage-05-a-u13-inherited-render-20260922.mjs'].map(s=>root+s),rendered=renderers.map(path=>JSON.parse(execFileSync(process.execPath,[path,'--check'],{encoding:'utf8'})));
const tests=['.stage-05-a-u13-database-20260922.test.mjs','.stage-05-a-u13-acquisition-20260922.test.mjs','.stage-05-a-u13-inherited-20260922.test.mjs'].map(s=>root+s),adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const paths=[root+'.stage-05-a-u13-database-evidence-20260922.mjs',previous,previousCheck,...renderers,...rendered.map(r=>r.path),...tests,root+'.stage-05-a-u13-database-body-20260922.ts',root+'.stage-05-a-u13-acquisition-body-20260922.ts',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-a-u13-database-evidence-20260922.json';
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,853);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact U13 A native DB/C04 generation and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',...tests,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:853,pass:853,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS U13 A native DB and C04 preparation; final F/full Jdb/Stage5 INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:853,targetedOwner:10,targetedAcquisition:6,inheritedStandard:14,adjacent:823,pass:853,fail:0,cancelled:0,skipped:0,todo:0,executedNewMutants:6,inheritedStandardMutants:3},
 evidence:[
  'Six exact pinned source edits factor the existing standard five-read body into a private result helper and replace the old supplied-row correlation dispatch with one private authenticated native construction. Standard remains repeatable. The fourteen unchanged standard-A checks are mechanically applied to this successor, not only rerun on the old generation.',
  'A authenticates its private factory/correlation/operation before issuing one opaque U13 database construction. Issuance is consumed before model capture, native acquisition before prepare, and semantic use before any read. Rejected forged F04 does no raw work and does not consume native acquisition.',
  'The U13 role binds the exact owner factory, sealed operation and R-authenticated lifetime pair. It uses five fixed statements and the same five result arrays for full A intrinsic/model-source validation and the captured correlation. It exposes no rows/correlation/file role/path; standard and U13 roles cannot be substituted.',
  'Twenty native preparation cuts, exact falsy/object read failures, invalidation and valid-but-wrong correlation all suppress retry/file claim. Correlation mismatch remains distinct from malformed stored data or deployment model mismatch. Four owner omission mutants execute the prohibited behaviors.',
  'Provider appends one type-only U13 C04 guard/create/assert/ledger splice. Native restored readonly C01/C02/C03/U13 C04/C08 acquires all five before structural/semantic dispatch. A occupies one semantic position; the shared ledger rejects a standard-plus-U13 second acquisition. Two publication-before-acceptance mutants execute the bad boundary.',
  'Wrong-session roles and failed create/assert do not publish C04. Teardown invalidates retained roles, ends the transaction and closes while preserving exact semantic primary. Source/correlation failures stop before later PSE. The private post-close claim is not a final-file validation.',
  'All 853 tests pass with zero skipped/todo, strict source/types/render checks and predecessor dual-driver predicates. This Better-only native provider role follows its native driver contract; dual-driver private intrinsic/correlation evidence remains separately identified.',
 ],
 limits:[
  'Only draft generation under docs/research changes. No runtime source, Stage8/9 behavior, repair, write, opener, fallback or new accepted authority is implemented. This is not formal RED/GREEN or a completed external review.',
  'Full C-A plus U13-A-DB logical input provenance/one selected model/operation attachment must still be closed in F05/F18. This bounded C04 fixture is not the complete thirteen/fourteen-input provider composition and does not authorize dropping a logical input or adding a ninth semantic owner.',
  'Actual A preflight admission, exact final validation-only file role and B1 whole-operation classification -> all Jdb -> invalidate/end/close -> F -> escape remain unbuilt. The private file claim cannot prove all Jdb semantics or teardown and must remain inside A.',
  'Authenticated minimal R product/currentness relations, restore material proof, file ownership/path/bounded read, remaining owners/ACTIVE branch and full F15/F16/F18/material selection remain gates. New P codec-origin assertion is still a proposal, not a #72 reader grant.',
  'All 345 frozen runtime files, branch, HEAD, index and predecessor evidence are unchanged. The original persistent goal stays active; Stage5 remains preparation and incomplete.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targetedOwner:10,targetedAcquisition:6,inheritedStandard:14,adjacent:823,total:853}));
