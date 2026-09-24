import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-pse-intrinsic-evidence-20260921.mjs',source=root+'.stage-05-pse-intrinsic-draft-20260921.ts',test=root+'.stage-05-pse-intrinsic-draft-20260921.test.mjs';
const previous=root+'stage-05-pse-readers-evidence-20260921.json',checker=root+'.stage-05-pse-readers-evidence-20260921.mjs',receipt=root+'stage-05-pse-intrinsic-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'32cf5cf50e5c3e2b151411a447ee84156ac1e9985d50e3f58da1be5425be7068');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'}));const before=preserve();
const paths=[self,source,test,previous,checker,...adjacent,root+'.stage-05-generate-pse-intrinsic-20260921.mjs',root+'.stage-05-pse-intrinsic-body-20260921.txt',root+'.stage-05-pse-native-projection-20260917.mjs',
 'skeleton/runtime/src/platform/session-execution-v12-schema.ts','skeleton/runtime/src/platform/session-execution-v12-real-parent-test-support.ts','skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts',
 root+'stage-05-construction-auth-and-pse-residual-proposal-20260917.md',root+'final-v12-seven-node-completed-db-fact-coverage-dag-preparation.md','docs/specs/route-turn-authority.md','docs/decisions.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,408);
 console.log(JSON.stringify({status:'PASS hashes/preservation; PSE intrinsic tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:408,pass:408,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS PSE-local fixed native SQL/intrinsic draft and two-driver controls; NOT complete residual, owner phase construction or Stage5',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:408,targeted:20,adjacent:388,pass:408,fail:0,cancelled:0,skipped:0,todo:0,
  targetedBreakdown:{pureAndSourceRecords:10,nativeParentRecords:2,nativeNestedRecords:8},omissionMutantsWithinOneRecord:3},
 nativeEvidence:{drivers:[{driver:'node:sqlite',sqlite:'3.51.3'},{driver:'better-sqlite3',sqlite:'3.53.4'}],physicalSessionRowsPerDriver:2,storedFields:23,projectionCoordinates:46},
 limits:[
  'Private fixed statements and decoder/iteration bodies, not applied runtime source, public role/factory declarations, a complete PSE verifier or an outward decoded row ABI.',
  'B1 retains canonical cwd/env/lifecycle/route predicates, B2 mutation semantics, and B3 proof selectors. Positive raw decoding deliberately does not claim their validation.',
  'PSE-local tested atoms include raw native representation, exact keys/cardinality, generated ownerless CASE, nonnegative row-version/time and retention-use null-pair/UUID. Exact Session-parent/coverage composition and every remaining residual relation are not closed.',
  'Known stored corruption does not suppress later read/iteration/projection failures. Corruption is reported only after supplied observations complete; no global classifier or UNKNOWN primary handling is implemented here.',
  'Real-parent fixtures establish complete physical ancestry, not complete Stage5 semantic-positive histories. Known predecessor fixture/codec limitations remain.',
  'Negative native range corruption explicitly drops the local update guard and disables CHECK enforcement inside a savepoint. Exact trigger/data restoration and re-enabled CHECK enforcement follow; no reachable frozen-layout exploit is claimed.',
  'Snapshots cover the existing four-table fixture projection plus empty foreign_key_check, not an exhaustive database byte snapshot. Fixed SELECTs/local rejected writes are not production-native cleanup proof.',
  'No-op and version/time-only rejection and retained-row deletion controls check current installed guards. They do not reconstruct missing history or prove triggers were always enabled.',
  'Both phase raw constructors, F03/F04 authentication, structural-before-read, PSE referral integration/final evidence, full F15/F16/F18, complete external review and formal RED/GREEN remain. Runtime345/repository pins unchanged; Stage5 incomplete.',
 ],
};
const text=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(x=>'+'+x).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(text),sourceSha256:sha(source),targeted:20,adjacent:388,frozenRuntimeFiles:345}));
