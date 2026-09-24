import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-structural-acquisition-evidence-20260922.json';assert.equal(sha(previous),'3e3ea693a096f1589e42c81903ad418019a3985c73da8e48c4d5efa8a0407f03');
const self=root+'.stage-05-service-seed-owner-evidence-20260922.mjs',previousCheck=root+'.stage-05-structural-acquisition-evidence-20260922.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-service-seed-owner-render-20260922.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-service-seed-owner-20260922.test.mjs',inherited=rendered.inheritedTest.path,adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-service-seed-owner-evidence-20260922.json';
const paths=[self,previous,previousCheck,render,test,inherited,rendered.path,root+'.stage-05-service-seed-owner-body-20260922.ts','skeleton/runtime/src/platform/service-principal-seed-v1.ts','skeleton/runtime/src/platform/service-principal-seed-v1.test.ts',...adjacent],inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,670);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact completed seed-read owner and inherited/previous pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,inherited,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:670,pass:670,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS completed local service-seed owner generation; Stage5 preparation only',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:670,targeted:14,inherited:24,adjacent:632,pass:670,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:3},
 evidence:[
  'The successor retains the exact original seed decoder as a private read-free helper. Existing capture, token provenance, fixed INSERT then assertion, exact unfiltered BLOB read, semantic taxonomy and raw SQL errors remain. Mechanical test port changes only import locations and TypeScript transpilation.',
  'No-database construction first authenticates the seed through the same owner private WeakMap. The per-session factory accepts only lifetime, acceptor and concrete Better raw; the token is not an ordinary opener argument. Actual initializer-only import/caller wiring is a remaining F18 obligation, not runtime caller-stack authentication.',
  'R authenticates the genuine ACTIVE F04 pair before preparation, after preparation and at assertion/use. Role/factory/expected pair/method receiver remain independently checked. No second lifetime or ACCEPTED latch is created.',
  'The role retains one fixed prepared statement and private expected bytes via its record, but no raw connection or generic query facade. Its void method reads only the service-principal table, delegates to the unchanged decoder and is repeatable while its provider session remains active.',
  'Real two-Session complete physical-parent fixtures verify unchanged data, seed mismatch and native corruption. Temporary trigger removal and disabled FK/check enforcement inject stored damage under a rollback savepoint; fixture parents are not abbreviated or replaced. FK integrity is checked after restoration.',
  'Boundary probes reject forged/copied/proxy/cross-module tokens, forged F04, wrong factory/session/receiver and invalidated roles without disclosure. Native preparation/read errors, including falsy thrown values, remain exact; the owner never closes or ends the provider session.',
  'Three executed omission mutants remove exact seed comparison, expected pair checking and use-time R authentication respectively. The intended negative observation fails in each mutant.',
 ],
 diagnostics:[
  {kind:'test-harness-only first run',testSha256:'1906d64ab589e02761e4366d0f7079d8d815488dacd2412aabb49da4d0d1ce24',tests:14,pass:13,fail:1,reason:'Text regex mistook raw in the raw-BLOB comment for a captured raw variable. Corrected to inspect TypeScript identifier nodes. No owner source changed; not formal RED.'},
  {kind:'inherited count',measured:24,reason:'The exact pinned current test file has 24 executable records. Historical Decision50 prose reports 25; this receipt reports only the measured 24 and does not edit or inherit that historical count.'},
 ],
 limits:[
  'This is the completed local seed-read predicate, not full P_SERVICE attribution-parent/retention/ER01/F15 closure or the ACTIVE role. A sole exact seed does not authenticate callers or prove non-FK foreign service facts.',
  'The completed C02 full role and provider splice are not supplied by this bounded unit. Provider orchestration, all-owner acquisition-before-structural barrier and ordered full semantics remain separate obligations.',
  'Initializer-side-only creator use is the retained Decision50 constraint. Full F18 source/consumer/import vector and native first-origin admission remain unproved; instance/proxy checks alone are not raw origin authentication.',
  'Only the completed concrete Better role is added. Both drivers exercise the mechanically inherited seed seam, not two new owner factories. No ACTIVE Node role is inferred.',
  'The 632 adjacent records preserve their bounded historical scopes. No complete literal packet, external Opus PASS, formal intended RED/GREEN, production implementation or Stage5 completion is claimed.',
  'No old receipt, decision, runtime source, branch, HEAD or index changed. No Stage6 publisher, Stage8/9 behavior, compatibility, alias, migration, fallback or second opener is introduced.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:14,inherited:24,adjacent:632,total:670}));
