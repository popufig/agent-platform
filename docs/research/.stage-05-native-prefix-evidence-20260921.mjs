import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-native-prefix-evidence-20260921.mjs';
const source=root+'.stage-05-native-prefix-draft-20260921.ts',test=root+'.stage-05-native-prefix-draft-20260921.test.mjs',render=root+'.stage-05-native-prefix-render-20260921.mjs';
const previous=root+'stage-05-joint-start-evidence-20260921.json',checker=root+'.stage-05-joint-start-evidence-20260921.mjs';
const receipt=root+'stage-05-native-prefix-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'2c91c464b6c92adafc004b47a104d302f7dcb1387874fdb512f3420b57dbb07b');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));assert.equal(rendered.sha256,sha(source));
const paths=[self,source,test,render,previous,checker,...adjacent,root+'.stage-05-joint-cleanup-draft-20260921.ts',root+'.stage-05-joint-start-draft-20260921.ts',root+'.stage-05-native-metadata-draft-20260921.ts',root+'.stage-05-mechanical-outcome-draft-20260921.ts',root+'.stage-05-f04-literal-draft-20260920.ts',
 root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',root+'stage-05-f07-f08-acquisition-proposal-20260917.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,515);
 console.log(JSON.stringify({status:'PASS hashes/render/preservation; native-prefix tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:515,pass:515,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS composed private native prefix with exact frozen cleanup/start/metadata bodies; NOT complete provider',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:515,targeted:10,adjacent:505,pass:515,fail:0,cancelled:0,skipped:0,todo:0,
 targetedBreakdown:{sourceAndTypecheck:1,nativePositiveAndNegative:6,nativeFaultMatrixRecords:2,mutantRecords:1},nativeInjectedFaultCasesPerDriver:48,executedMutants:2},
 limits:[
 'Private composed literal source preserves frozen cleanup/start/metadata bodies except removing duplicate type imports. Rendering is exact and verified; this is not selection of production F18 paths or a public provider API.',
 'Eight fixed connection policies precede plain BEGIN; ten literal metadata statements use the same native connection and explicit bigint read mode. No business table, marker or semantic callback is read by the source.',
 'The test opens real readonly/existing database connections on a fresh file-backed WAL sentinel. This test fixture is not a semantic authority parent graph or a production opener implementation.',
 'Two real native fault matrix records contain 48 method-injected cases each: 16 policy before/after-effect, two BEGIN before/after-effect and 30 metadata prepare/integer-mode/all cuts. These are not 96 additional top-level tests or the required all-owner acquisition matrix.',
 'The production cleanup bodies run against the same real native connection and actual F04 invalidator; observation wrappers verify invalidation/attempt flags before native end/close. Test wrappers are not production native-authentication machinery.',
 'The prefix receives provider-private owned state, not a validated external raw. Authentic native receiver/source, OS target/VFS identity, opener ownership transfer/pair-allocation ordering, first material snapshot and whole-operation R0 remain unproved.',
 'Repeated calls after start/cleanup reject; policy-time/getter-time reentry is the full provider fence responsibility and is not covered by the private start flag.',
 'Owner acquisition/STRUCT/semantics, phase final-primary/opaque ledger attachment and full source/import/shared gates remain incomplete. The F04 and outer-write ownership material questions are still unanswered.',
 'No new authority export/callback/Decision, runtime application, formal RED/GREEN, external review or Stage5 completion. Frozen Runtime345 and repository pins unchanged.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),sourceSha256:sha(source),targeted:10,adjacent:505,frozenRuntimeFiles:345}));
