import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-joint-cleanup-evidence-20260921.mjs';
const source=root+'.stage-05-joint-cleanup-draft-20260921.ts',test=root+'.stage-05-joint-cleanup-draft-20260921.test.mjs';
const previous=root+'stage-05-native-metadata-evidence-20260921.json',checker=root+'.stage-05-native-metadata-evidence-20260921.mjs';
const receipt=root+'stage-05-joint-cleanup-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'c03f2c7ffd459cd1a69d5046a33b3da807bc30672587cf1b4e2b41f3063f5ed5');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const paths=[self,source,test,previous,checker,...adjacent,root+'stage-05-f07-f08-acquisition-proposal-20260917.md',
 root+'final-v12-t1-r-configured-frame-seam-confirmation-packet.md',root+'.stage-05-f04-literal-draft-20260920.ts'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,460);
 console.log(JSON.stringify({status:'PASS hashes/preservation; joint cleanup tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:460,pass:460,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS private Node/Better cleanup bodies and bounded controls; NOT complete provider or owner authentication',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:460,targeted:14,adjacent:446,pass:460,fail:0,cancelled:0,skipped:0,todo:0,
 targetedBreakdown:{sourceRecords:1,surrogateFaultRecords:10,realNativeAndF04Records:2,omissionMutantRecords:1},executedOmissionMutants:2},
 limits:[
 'Private per-driver bodies, no public mode union/callback/query/factory. Research import coordinates are not the selected atomic production F18 vector.',
 'Provider-owned state/invalidator inputs are private implementation operands, not authenticated external objects or another lifetime authority. Actual admission and source/dataflow ownership remain required.',
 'The proposed allocation places the F04 pair after successful native adoption and before fallible owned-session work; the complete provider must prove allocation failure and opener-no-transfer branches, not infer them from cleanup alone.',
 'Two controls use actual native in-memory transactions and genuine frozen F04 pairs; test observation wrappers verify invalidation before actual ROLLBACK and close.',
 'Ten fault records use explicit native-operation surrogates. An injected invalidator failure does not claim the genuine first valid F04 invalidation can throw.',
 'Falsy/exact thrown identities and order, unavailable state, post-end failure, reentry and one-attempt behavior are covered; the complete all-index/primary/cleanup cross-product and real opener failure matrix are not.',
 'The internal failure list is not a semantic result or public outcome. Phase-specific UNKNOWN/semantic-primary/cleanup precedence and configured durable-frame behavior remain for complete composition.',
 'No new F04 authentication export was added and its Boss scope question remains pending. No runtime, external review or formal Stage5 gate changed. Stage5 incomplete; Runtime345/repository pins unchanged.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),sourceSha256:sha(source),targeted:14,adjacent:446,frozenRuntimeFiles:345}));
