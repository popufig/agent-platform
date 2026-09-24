import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root='docs/research/',stem='content-authority';
const self=root+'.stage-05-'+stem+'-evidence-20260921.mjs';
const source=root+'.stage-05-'+stem+'-draft-20260921.ts';
const test=root+'.stage-05-'+stem+'-draft-20260921.test.mjs';
const receipt=root+'stage-05-'+stem+'-evidence-20260921.json';
const checker=root+'.stage-05-tool-history-evidence-20260921.mjs';
const previous=root+'stage-05-tool-history-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'1300c51528effca808510fd29f31ab74ca99b473259b34c0c760abef2fd7686a');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'}));
const before=preserve();
const paths=[self,source,test,checker,previous,...adjacent,
 root+'.stage-05-content-authority-body-20260921.txt',root+'.stage-05-generate-content-authority-20260921.mjs',
 root+'.stage-05-frame-literal-draft-20260920.ts',root+'.stage-05-request-codec-draft-20260920.ts',
 root+'stage-05-minimum-recipient-projection-proposal-20260917.md',
 root+'stage-05-construction-auth-and-pse-residual-proposal-20260917.md',
 'skeleton/runtime/src/platform/assertion-consumption-v12.ts',
 'skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts','docs/falsified.md','docs/decisions.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));
 assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,361);
 console.log(JSON.stringify({status:'PASS hashes/preservation; content-authority tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});
assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count] of Object.entries({tests:361,pass:361,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);
const after=preserve();assert.deepEqual(after,before);
const report={
 status:'PASS isolated private R/B2/B3 content-authority composition; NOT native owner authenticity or full F15/F18',
 recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,
  tests:361,targeted:16,adjacent:345,pass:361,fail:0,cancelled:0,skipped:0,todo:0,omissionMutantsWithinOneRecord:5},
 repair:{
  initial15RecordSourceSha256:'f4ddc39086c3da7781ede0e0e4a6c12670cd541464c2d4fb811ac23d7570b304',
  initial15RecordTestSha256:'1f0ba7928b03aa2eb9621cc85c1c9127b1a51a89f4cac20f277301581412e0bf',
  finding:'Private R recipient must not be lent to a structural/fake captured factory. Candidate B2/B3 factory membership is checked before R association, in addition to exact captured factory equality.',
  testRepair:'First added factory-negative attempt was 15/16 because structuredClone cannot clone methods; replaced that invalid harness operation with direct copied/proxied/structural factory negatives. Not formal RED.',
 },
 limits:[
  'Only candidate private R/B2/B3 object identity relations are executed. The actual frozen owner APIs still have no authorized decoded reader; no production implementation changed.',
  'Frame route claim/binding is supplied by explicit test-only private instrumentation. This is not B0/native construction or configured target provenance.',
  'All sections share a research module. Direct access to R/F04 private maps is NOT an authorized cross-owner import, final public ABI, F18 graph or additional acquisition.',
  'Candidate private issue methods receive owned decoded scope and supplied source bytes. They do not prove native selection, complete Action/first-owner/entry membership, source totality, or platform identity grammar.',
  'Factory membership and captured-factory equality do not authenticate the first product composition. Expected construction/wiring and only R holding the recipient remain full source/import/trace proof obligations.',
  'The pure content equality boolean is private to R, not a durable class or provider result. Other relations, missing-evidence/error precedence and all-owner aggregate still need full classifier integration.',
  'These synchronous reads do not consume PSE or later R evidence. PSE/CFG/discovery readers, completed-phase contracts and full F15/F16/F18 are not implemented by this unit.',
  'No native database case, external review, intended RED, runtime GREEN, later-stage behavior or Stage5 completion is claimed. Existing 345 runtime files and repository pins remain unchanged.',
 ],
};
const text=JSON.stringify(report,null,2)+'\n';
execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(text),sourceSha256:sha(source),targeted:16,adjacent:345,frozenRuntimeFiles:345}));
