import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-pse-coverage-evidence-20260921.mjs';
const source=root+'.stage-05-pse-coverage-draft-20260921.ts',test=root+'.stage-05-pse-coverage-draft-20260921.test.mjs';
const previous=root+'stage-05-pse-intrinsic-evidence-20260921.json',checker=root+'.stage-05-pse-intrinsic-evidence-20260921.mjs',receipt=root+'stage-05-pse-coverage-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'97fe4153161854e870180cae1d1041fab43404caba0da9c7c46c28f130c34328');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'}));
const before=preserve();
const paths=[self,source,test,previous,checker,...adjacent,'skeleton/runtime/src/platform/session-genesis-v12.ts',
 'skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts',root+'.stage-05-pse-intrinsic-draft-20260921.ts',
 root+'stage-05-construction-auth-and-pse-residual-proposal-20260917.md',root+'final-v12-joint-provider-owner-contract-physical-postimage-choice-preparation.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,423);
 console.log(JSON.stringify({status:'PASS hashes/preservation; coverage tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count] of Object.entries({tests:423,pass:423,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS B1-local reverse-coverage body and two-driver direction controls; NOT full PSE/Stage5',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:423,targeted:15,adjacent:408,pass:423,fail:0,cancelled:0,skipped:0,todo:0,
 targetedBreakdown:{pureAndSourceRecords:3,nativeParentRecords:2,nativeNestedRecords:10},executedPrivateBodyMutants:2,sessionPredicateQueryMutantsAcrossDrivers:2},
 correctedPreFreezeRun:{tests:15,pass:10,fail:5,sourceSha256:'fd64d4609c53f9742135567414891316c20357dcab4bcefd121186bef95f2986',testSha256:'8c067d38c5058ca865fe3d6a9952d465c49bbee06ca6461bd54bd51f3205b8d5',
 reasons:['Node native quick_check records have null prototype; compare their exact scalar result instead of a fabricated object prototype.',
 'Removing PSE plus allocator still violates route_scopes -> PSE. The repaired clean-FK counterexample also removes that exact Session lazy scope, with all affected DDL restored before inspection and all four tables restored afterwards.'],
 interpretation:'Failed diagnostic expectations, not formal intended RED or a production failure. Source body unchanged.'},
 proof:{forward:'Exact structural PSE composite nonnullable FK plus successful FK check proves each PSE has its Session parent.',
 reverse:'B1 Session-to-allocator totality plus exact structural allocator-to-PSE FK proves each Session has a PSE; PSE composite PK supplies at most one.',
 scope:'Only the current same snapshot, admitted exact schema and successful complete reads. No additional PSE reader or inter-owner evidence field is needed for this coverage implication.'},
 limits:[
 'The B1-only fixed SELECT/body is an isolated literal candidate, not a production phase constructor or accepted final source/import vector.',
 'No B1 lifecycle/context/genesis predicate is moved to PSE. PSE still performs its own intrinsic all-row work; X09/history and all other B/PSE predicates are not proved by set coverage.',
 'The missing-child diagnostic deliberately drops actual guards and defers FKs inside a savepoint, restores all schema objects before observation, then rolls back data/DDL and disables deferral. It is not a reachable authorized-runtime exploit.',
 'Snapshot comparison covers four affected tables and complete sqlite_schema observations, not every data table or database bytes. Same-connection probes do not prove provider-native admission or cleanup.',
 'The complete physical-parent fixture retains known full-semantic/codec limitations. Native parent controls are not Stage5 semantic-positive foreign graphs.',
 'The missing-parent PSE and missing-PSE-with-allocator controls fail structural checks. Missing PSE plus allocator plus lazy scope has clean current FKs/schema/quick_check but is rejected by B1 totality.',
 'This table-wide B1 helper is completed-only. ACTIVE retains fixed scoped discovery/B1 projection and PSE owner-referral union; do not introduce an all-store ACTIVE scan/cache.',
 'Both phase constructors, actual owner authentication/semantic composition, complete F15/F16/F18 material/literals and single external review still precede formal RED/GREEN/runtime. Stage5 incomplete.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';
execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),sourceSha256:sha(source),targeted:15,adjacent:408,frozenRuntimeFiles:345}));
