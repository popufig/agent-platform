import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const self=root+'.stage-05-pse-owner-lifetime-evidence-20260921.mjs';
const previous=root+'stage-05-decision-72-draft-evidence-20260921.json';
assert.equal(sha(previous),'1611d82a74f1de46e494c915e32a3c4ae4e677fa8fbb919717e657ec00e8fa69');
const previousCheck=root+'.stage-05-decision-72-evidence-20260921.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'}));
const before=preserve(),render=root+'.stage-05-pse-owner-lifetime-render-20260921.mjs';
const rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-pse-owner-lifetime-draft-20260921.test.mjs';
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-pse-owner-lifetime-evidence-20260921.json';
const paths=[self,previous,previousCheck,render,test,rendered.path,root+'.stage-05-pse-owner-lifetime-body-20260921.ts',
 root+'stage-05-construction-auth-and-pse-residual-proposal-20260917.md',root+'stage-05-f07-f08-acquisition-proposal-20260917.md',
 'skeleton/runtime/node_modules/better-sqlite3/lib/database.js','skeleton/runtime/node_modules/better-sqlite3/lib/methods/wrappers.js',
 ...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,560);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact PSE owner source/test and previous Decision72 pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'new evidence only');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:560,pass:560,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS concrete completed PSE intrinsic owner lifetime integration; Stage5 preparation, not runtime implementation',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:560,targeted:14,adjacent:546,pass:560,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:2},
 adversarialDisposition:[
  'Forged/proxy/revoked pair methods cannot authorize admission; fixed R private-map authentication runs before raw inspection. Cross-pair expected identity is separately checked.',
  'Wrong factory, copied/proxy role, detached factory and borrowed method on another genuine role reject. Repeated acceptance neither queries nor adds state.',
  'Invalidation after earlier acceptance rejects future create/assert/use before native work; reentrant invalidation during statement preparation prevents publication.',
  'Four preparation cuts and iteration failure preserve exact errors. The owner never ends/closes/invalidates provider resources; full provider cleanup remains a separate obligation.',
  'Real two-Session complete-physical-parent Better rows are read through the role with no mutation. A restored-schema corruption diagnostic reaches the intrinsic sentinel. Full semantic graph validity is not inferred.',
 ],
 limits:[
  'This is literal generation under Decision72 and the documented F03 recommendation, not a selected complete F14/F15 role or final public API. No runtime file changed and no formal intended RED/GREEN is claimed.',
  'Completed PSE uses one concrete Better driver and private fixed prepared statement. Node is a wrong-phase negative only; this record does not prove an ACTIVE PSE implementation or full dual-driver provider.',
  'The exact preceding intrinsic SQL/decoder body is preserved. Session-parent totality and B1/B2/B3 semantics remain their separate owners; this is not a new PSE reader of B-owned tables.',
  'The local instanceof/Proxy gate and captured prepare are necessary checks, not complete native origin proof. Better wrapper copies retaining native internals are not excluded by this gate; sole-opener/provider source/dataflow and target/transaction/metadata gates remain mandatory.',
  'Preparation faults instrument the captured native call and statement only in a fresh test-evaluated module. Original source is separately typechecked/tested; no fault hook is a production dependency.',
  'Research createRequire spelling, private factory/role/interface names and direct R value import require final F16/F18 disposition. There is no public raw accessor, statement or data projection.',
  'Provider create-assert-ledger source ordering is not yet composed here. There is deliberately no CREATED/ACCEPTED state or fake runtime pre-accept fence.',
  'Full owner/ACTIVE/public-writer/provider/source-and-test annex, independent one-model Opus review and formal gates remain open. The 546 adjacent historical diagnostics retain their individual bounded scope.',
 ]};
const text=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:14,adjacent:546,total:560}));
