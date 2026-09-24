import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-mechanical-outcome-evidence-20260921.mjs';
const source=root+'.stage-05-mechanical-outcome-draft-20260921.ts',test=root+'.stage-05-mechanical-outcome-draft-20260921.test.mjs';
const previous=root+'stage-05-joint-cleanup-evidence-20260921.json',checker=root+'.stage-05-joint-cleanup-evidence-20260921.mjs';
const receipt=root+'stage-05-mechanical-outcome-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'13e5288d7fddd7a1c26d059da9cc58e1c878d31fb9b2324d1a9bd72e7a0b2f1e');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const paths=[self,source,test,previous,checker,...adjacent,root+'.stage-05-joint-cleanup-draft-20260921.ts',root+'.stage-05-f04-literal-draft-20260920.ts',
 root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',root+'final-v12-t1-r-configured-frame-seam-confirmation-packet.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,470);
 console.log(JSON.stringify({status:'PASS hashes/preservation; mechanical outcome tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:470,pass:470,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS private class-blind mechanical disposition; NOT full phase outcome/provider',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:470,targeted:10,adjacent:460,pass:470,fail:0,cancelled:0,skipped:0,todo:0,
 targetedBreakdown:{pureAndSourceRecords:7,nativeDriverRecords:2,activeBoundaryRecord:1},executedOmissionMutantsWithinOneRecord:2},
 limits:[
 'Private same-provider disposition body only; no public result DTO, error wrapper, class discriminator, error-code/message parser, or new owner permission.',
 'An explicit caught-failure flag preserves thrown undefined/null/false/NaN exactly; original errors are neither cloned nor inspected/annotated. The frozen subordinate array is independently owned.',
 'Two native records each exercise successful and failed-operation disposition after actual Node/Better cleanup with a genuine F04 pair. Operation errors are synthetic controlled identities, not native admission/semantic failures.',
 'Configured alone must select its retained original UNKNOWN before a database verdict and retain the joint ledger as an opaque private attachment. This helper deliberately cannot perform that selection.',
 'Temporal ordinary terminal replay, whole U13 Jdb-to-F gating, configured retirement/terminalization/consume and opaque attachment construction still require literal integration.',
 'This helper is never inserted between an R failure-class command and its immediate prebuilt semantic throw. Full source control-flow must preserve that atomic boundary.',
 'The F04 static-auth scope remains unaccepted; no new export/import is added. Full Stage5 material/F15/F16/F18/review/formal gates remain; Runtime345/repository pins unchanged.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),sourceSha256:sha(source),targeted:10,adjacent:460,frozenRuntimeFiles:345}));
