import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-a-standard-evidence-20260922.json';assert.equal(sha(previous),'3c4cbc2b68b9c7838298d5c54793f8a236c47af235b4c4915edd174b4e1ce190');
const previousCheck=root+'.stage-05-a-standard-evidence-20260922.mjs',preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-a-u13-correlation-render-20260922.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-a-u13-correlation-20260922.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const paths=[root+'.stage-05-a-u13-correlation-evidence-20260922.mjs',previous,previousCheck,render,rendered.path,test,root+'.stage-05-a-u13-correlation-body-20260922.ts','docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md','skeleton/runtime/src/deployment-binding-file-v4.ts','skeleton/runtime/src/deployment-binding-repair-v4.ts',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-a-u13-correlation-evidence-20260922.json';
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,823);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact private A U13 correlation generation and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:823,pass:823,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS private A U13 preflight correlation generation; U13 integration/file proof and Stage5 INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:823,targeted:13,adjacent:810,pass:823,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:4},
 initialDiagnostic:{testSourceSha256:'cec18e39276d4c1b3b20ebf4591731a94e94e2024959c0304f1af5b021f9df59',tests:13,pass:11,fail:2,reason:'Test-only all() snapshot helper shadowed the native harness all(sql), so the stale-restore controls compared a snapshot object to an empty FK-result array. Renamed snapshot helper and preserved native all(sql). Owner source unchanged; this is not formal intended RED.'},
 evidence:[
  'Exact standard-A source prefix is preserved. The added U13 factory/types/functions are module-private and export no API. No file I/O, SQL, provider/B1 import, repair permit, generic dispatch callback, second opener or durable outcome authority is added.',
  'Factory-private WeakMaps bind an empty frozen A-subordinate operation identity and a one-time sealed correlation to a genuine canonical binding, an owned envelope copy, exact publication epoch and a defensive fixed eleven-field restore-input snapshot. These A identities are not the B1 whole-restore operation or the R frame.',
  'Wrong factory/operation/copied/proxy identities reject before projection access. Preflight accessors/proxies, forged canonical binding and malformed UUID/text/digest/epoch domains reject without supplied getters or callbacks. Same operation cannot reseal after a valid seal.',
  'The database correlation is single-use before row evaluation. It compares current claimed deployment epoch and active binding triple, exactly one retained expected binding/envelope and exactly one expected restore row with every captured input/epoch coordinate. No creation timestamp equality or filesystem path normalization is invented.',
  'A valid database that differs from the captured operation fails with distinct U13 correlation mismatch, not stored corruption. Both native drivers demonstrate real complete two-Session restored positives, different expected attribution and a later legitimate restore that makes the old correlation stale while all intrinsic predicates/FKs still pass.',
  'Private final-file correlation claim authenticates the same factory/operation and requires successful database correlation, then marks its one attempt before returning the owner-private genuine binding. Early, failed-database, cross-operation and repeat claims reject. This is not a public role or an executed file validation.',
  'Four executed omission mutants, all independent captured-field negatives, owned-copy controls and strict source/types/render pass with the 810 adjacent tests. The initial two helper-shadow failures were fixed without changing owner logic.',
 ],
 limits:[
  'No public U13 constructor/DB role/final file role is delivered by this private unit. Actual A-owned preflight admission and source/operation/F04 provenance, captured Jdb construction and exact final-file validator remain to be generated and wired. Private test exports are not reader grants.',
  'Successful correlation is not global Jdb success or native teardown. B1 must still prove classification -> all Jdb semantics -> invalidate/end/close -> F -> escape, with fail-fast conjuncts and its whole-operation terminal ledger. The private claim has no ability to observe close or certify teardown.',
  'A private expected binding return remains inside A in the intended composition; neither root/provider nor B1 may receive this factory, correlation object, binding, restore fields, path or file helper. Only separate opaque DB construction and final validator roles may eventually cross the accepted boundaries.',
  'Intrinsic full A/STRUCT/FK/PS/PP and model-source validation are prerequisites, not replaced by the selected-row correlation. Same-snapshot native reads and authenticated minimal R product/currentness relations still require full composition proof.',
  'Restore input shape does not prove backup contents, filesystem canonicality/ownership, limits material or input-digest construction. No repair, restore workflow or Stage8/9 behavior is added. The old file helper is not credited as a complete final F.',
  'No new material choice, full F15/F16/F18, complete Stage5 review, formal intended RED/GREEN, runtime implementation or Stage5 completion is claimed. All 345 runtime files, branch, HEAD, index and predecessor evidence are unchanged; original goal remains active.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:13,adjacent:810,total:823}));
