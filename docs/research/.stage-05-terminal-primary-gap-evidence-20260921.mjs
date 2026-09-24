import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-terminal-primary-gap-evidence-20260921.mjs';
const test=root+'.stage-05-terminal-primary-gap-20260921.test.mjs';
const previous=root+'stage-05-configured-frame-evidence-20260921.json',checker=root+'.stage-05-configured-frame-evidence-20260921.mjs';
const receipt=root+'stage-05-terminal-primary-gap-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'aa2bb716335fda214ef032859940a15e4d4f4beaf5363f86127719d039b92a90');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const paths=[self,test,previous,checker,...adjacent,root+'.stage-05-configured-frame-draft-20260921.ts',root+'.stage-05-frame-literal-draft-20260920.ts',root+'.stage-05-temporal-literal-draft-20260920.ts',
 root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',root+'final-v12-t1-r-configured-frame-seam-confirmation-packet.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,491);
 console.log(JSON.stringify({status:'PASS hashes/preservation; terminal-primary diagnostic NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:491,pass:491,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS diagnostic counterexamples/controls; final ordinary-primary ownership NOT closed',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:491,targeted:5,adjacent:486,pass:491,fail:0,cancelled:0,skipped:0,todo:0},
 limits:[
 'Five research-only composition cases: two terminal/outward-primary differences and three agreeing controls. PASS confirms the differences, not satisfaction of full T0.',
 'Frozen R, temporal and configured draft source bytes are unchanged. Test-only bridge/session binding and private observation do not prove production B0/source origin or native execution.',
 'Retirement failure is test-injected strictly after R sets RETIRED. No accepted source hook, callback or alternate state transition is introduced.',
 'The exact temporal state machine freezes the classifier call result before configured UNKNOWN selection and later retirement. It cannot replay those later outward errors through its existing API.',
 'Neither moving final ordinary ownership nor adding a feedback interface is selected. No source/API/decision/runtime change, formal RED/GREEN or external review.',
 'Runtime345/repository pins remain unchanged; Stage5 is incomplete. The distinct F04 static-auth proposal still awaits Boss input.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),targeted:5,adjacent:486,frozenRuntimeFiles:345}));
