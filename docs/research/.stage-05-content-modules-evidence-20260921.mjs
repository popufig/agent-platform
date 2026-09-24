import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root='docs/research/';
const self=root+'.stage-05-content-modules-evidence-20260921.mjs',test=root+'.stage-05-content-modules-draft-20260921.test.mjs';
const previous=root+'stage-05-content-authority-evidence-20260921.json',checker=root+'.stage-05-content-authority-evidence-20260921.mjs';
const receipt=root+'stage-05-content-modules-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'d495af8cce885e1837a64ea3ff9ea3fc4d4594415c1fde888e5632c7abf27832');
const modules=['api','codec','b2','b3','join'].map(n=>root+'.stage-05-content-modules-'+n+'-20260921.ts');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'}));
const before=preserve();
const paths=[self,test,previous,checker,...modules,...adjacent,root+'.stage-05-generate-content-modules-20260921.mjs',
 root+'stage-05-recipient-auth-hypothesis-result-20260917.md',root+'stage-05-recipient-evidence-closure-20260917.md',
 root+'final-v12-r-invocation-joint-session-fence-topology-confirmation-packet.md',
 root+'final-v12-joint-provider-owner-contract-physical-postimage-choice-preparation.md',
 root+'stage-05-d0-replacement-topology-packet-20260916-r2.md','docs/decisions.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,374);
 console.log(JSON.stringify({status:'PASS hashes/preservation; content-module tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});
assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:374,pass:374,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={
 status:'PASS five separate candidate content-authority modules; NOT full owner generation or production F18',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,
  tests:374,targeted:13,adjacent:361,pass:374,fail:0,cancelled:0,skipped:0,todo:0,executedSourceEscapeMutants:2},
 moduleHashes:modules.map(path=>({path,sha256:sha(path)})),
 repairs:[{finding:'Self-review of the initially passing twelve-record split found lost bounded-text checks in owner-local scope capture.',
  initialB2:'c663c6721eb09b2a2b8e202f2acae075d8b775e0b6cc1a69f52080106fd8c80a',initialB3:'ffa1be4ead491b69afd3f927ea1fb3504d293ed045dd60d1a8fc52661ea52ced',
  correction:'Restored 1024-byte and well-formed Unicode checks with exact boundary/lone-surrogate negatives and valid astral controls. Not formal RED.'}],
 limits:[
  'Research files are separate evaluated ES modules and strictly typechecked together. These research basenames are not selected production owner coordinates or the full F18 vector.',
  'R API contains neutral context/recipient authority but no B-owner import. R join imports fixed B2/B3 readers; each owner keeps its own maps and only imports upstream assertions/types and the pure codec. No cross-owner private-map accessor exists in this candidate.',
  'Candidate construction and issuance bypass actual native source selection. Explicit test-only frame claim/binding is not B0 or configured provenance. The standalone research operation creator must not become a second production creator.',
  'Only R join may import recipient mint; only R join may import the two read values. The AST gate covers these five modules, not the real production consumer/root/resolver graph or all escape syntax.',
  'Executed wrong-owner mint and recipient-return mutants demonstrate why source confinement is necessary. Runtime membership cannot authenticate caller code, and a holder of both genuine reader and token can read.',
  'Owner factory/evidence identity is enforced internally; first otherwise-genuine product composition remains provider F03 plus whole source/dataflow proof, not a runtime caller-stack claim.',
  'Void entry validates one candidate content relation; it is not the all-route classifier, a durable verdict, complete PSE/CFG/discovery protocol, or completed-phase implementation.',
  'All runtime345 and repository pins are unchanged. No external review, formal RED/GREEN, new authority selection, later-stage behavior or Stage5 completion is claimed.',
 ],
};
const text=JSON.stringify(report,null,2)+'\n';
execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(x=>'+'+x).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(text),moduleHashes:report.moduleHashes,targeted:13,adjacent:361,frozenRuntimeFiles:345}));
