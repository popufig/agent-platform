import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-f04-consumer-auth-gap-evidence-20260921.mjs';
const test=root+'.stage-05-f04-consumer-auth-gap-20260921.test.mjs';
const previous=root+'stage-05-pse-coverage-evidence-20260921.json',checker=root+'.stage-05-pse-coverage-evidence-20260921.mjs';
const receipt=root+'stage-05-f04-consumer-auth-gap-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'09c1f5b3a6cffd25c86cd8db4aa3fdb52df3fb9c6a105783d56e8174a33dc529');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const paths=[self,test,previous,checker,...adjacent,root+'.stage-05-f04-literal-draft-20260920.ts',
 root+'final-v12-t1-r-configured-frame-seam-confirmation-packet.md',root+'stage-05-construction-auth-and-pse-residual-proposal-20260917.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,430);
 console.log(JSON.stringify({status:'PASS hashes/preservation; consumer-auth diagnostic NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:430,pass:430,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS reproduced proposed ordinary-owner F04 consumer-auth gap; NOT repair/production exploit/formal RED',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:430,targeted:7,adjacent:423,pass:430,fail:0,cancelled:0,skipped:0,todo:0},
 findings:[
 'The unchanged genuine F04 method rejects fake/wrong-pair/stale halves when that genuine implementation is invoked.',
 'Calling a supplied acceptor method does not authenticate the method implementation. Two forged halves, or a forged acceptor plus a genuinely invalidated lifetime, reach a simulated continuation.',
 'Calling both supplied methods leaves the two-forgery case. Freezing shape-compatible fake objects does not help.',
 'A private-map witness inside a test-instrumented copy of R rejects those impostors without callbacks. Ordinary owners cannot access these maps.',
 'Capturing a genuine instance implementation would require authorized trusted delivery; ordinary owners cannot mint an extra pair because the provider is the sole factory importer and creates one per session.',
 ],limits:[
 'This is a seven-record hypothesis diagnostic, not an existing production-owner exploit, actual native dispatch or completed phase construction.',
 'The private-map witness is test-only instrumentation and grants no public export, new owner import, token or lifetime authority.',
 'The proposed fixed R-owned read-only authentication entry requires explicit disposition of the frozen API/source boundary before it is selected. No decision, runtime postimage or accepted frozen source is changed.',
 'F03 factory/role/phase/expected-pair checks, first-foreign-origin source proof and raw admission remain separate and unproved by this diagnostic.',
 'Full Stage5 material/source/test review and formal gates remain pending; Stage5 incomplete. Runtime345 and repository pins unchanged.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),targeted:7,adjacent:423,frozenRuntimeFiles:345}));
