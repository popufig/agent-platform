import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-pse-readers-evidence-20260921.mjs',test=root+'.stage-05-pse-readers-draft-20260921.test.mjs';
const previous=root+'stage-05-content-modules-evidence-20260921.json',checker=root+'.stage-05-content-modules-evidence-20260921.mjs';
const receipt=root+'stage-05-pse-readers-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'7a6735a758bd02f3a61c93ad92413018059485937367310435ee8733403cbaba');
const modules=['api','codec','scopes','b1','b2','b3','join','pse'].map(n=>root+'.stage-05-pse-readers-'+n+'-20260921.ts');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'}));
const before=preserve();
const paths=[self,test,previous,checker,...modules,...adjacent,root+'.stage-05-generate-pse-readers-20260921.mjs',
 root+'stage-05-minimum-recipient-projection-proposal-20260917.md',root+'stage-05-recipient-evidence-closure-20260917.md',
 root+'stage-05-construction-auth-and-pse-residual-proposal-20260917.md',
 'skeleton/runtime/src/platform/session-execution-v12-schema.ts','docs/specs/route-turn-authority.md','docs/decisions.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,388);
 console.log(JSON.stringify({status:'PASS hashes/preservation; PSE reader tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});
assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:388,pass:388,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS candidate three-owner PSE minimum readers and independent later R use; NOT PSE residual or native totality',
 recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,
  tests:388,targeted:14,adjacent:374,pass:388,fail:0,cancelled:0,skipped:0,todo:0,executedProtocolMutants:2},
 moduleHashes:modules.map(path=>({path,sha256:sha(path)})),
 limits:[
  'Each fixed PSE reader reveals only immutable orgId/agentId/sessionId collections. PSE and R identities have disjoint maps and are bound to one actual candidate operation/frame/F04.',
  'B2/B3 evidence holds separate PSE scopes and R content relation facts; PSE reads do not consume the later R evidence. The B1 experiment supplies only its scope reader, not a B1 R projection or full owner validator.',
  'PSE selection is private and returns to PSE-local code only. A test-only export observes it. There is no PSE role/raw constructor/residual SQL/semantic verdict implemented in these modules.',
  'Issuer arrays are already-complete, distinct owned projection candidates. Rejecting malformed arrays is a programmer/admission check, not a classification of stored malformed source positions. Full raw selection, independent source-position validation and malformed-correlation/R-corrupt handling remain required.',
  'Every producer is authenticated before union. Empty complete scope projection differs from absent evidence, but the experiment does not prove any native position coverage or which empty projections each route permits.',
  'PSE source must issue its token only after its real factory/role/phase acceptance. The current private selection function receives a genuine candidate operation; it does not implement that PSE construction or prove the first product composition.',
  'Source checks cover the eight research modules and named authority edges, not every production import/escape path. Explicit frame binding and PSE-local inspection are test instrumentation, not B0 or production resolver proof.',
  'Exact F16 semantic collection/reader accounting, F18 source vector, all-route classifier and complete literal review remain. No production source, native database, formal RED/GREEN, external review, new authority or Stage5 completion is claimed.',
 ],
};
const text=JSON.stringify(report,null,2)+'\n';
execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(x=>'+'+x).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(text),moduleHashes:report.moduleHashes,targeted:14,adjacent:374,frozenRuntimeFiles:345}));
