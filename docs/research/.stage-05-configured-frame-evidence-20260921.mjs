import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-configured-frame-evidence-20260921.mjs';
const source=root+'.stage-05-configured-frame-draft-20260921.ts',test=root+'.stage-05-configured-frame-draft-20260921.test.mjs';
const previous=root+'stage-05-mechanical-outcome-evidence-20260921.json',checker=root+'.stage-05-mechanical-outcome-evidence-20260921.mjs';
const receipt=root+'stage-05-configured-frame-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'9f30da69a741211d985b21edda32d4f1514c333cfe65b81e45efa5bc931f33be');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const paths=[self,source,test,previous,checker,...adjacent,root+'.stage-05-frame-literal-draft-20260920.ts',root+'.stage-05-temporal-literal-draft-20260920.ts',
 root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',root+'final-v12-t1-r-configured-frame-seam-confirmation-packet.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,486);
 console.log(JSON.stringify({status:'PASS hashes/preservation; configured frame tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:486,pass:486,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS configured-private target/frame/resolution body; NOT full C3/provider/terminal integration',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:486,targeted:16,adjacent:470,pass:486,fail:0,cancelled:0,skipped:0,todo:0,executedOmissionMutantsWithinOneRecord:2,nativeNodeFaultRecord:1},
 preFreezeAdversarialCorrection:{initialRunTests:14,initialRunPass:14,initialSourceSha256:'538ef9254bc52386628bbb1483d5326aed519aa0b4d62aeb663079c3bcfbfae7',initialTestSha256:'d4b84198e628a70fb95432e57305c88c811b328635e7edb8e106bac38c6a5b95',
 finding:'Initial configured-private helper duplicated ordinary READY/IN_FLIGHT/FAILED/CLOSED terminal state and replay, which belongs to temporal. Replaced with a one-target resolution guard and existing target authority phase; removed claimed configured ordinary-failure replay. Added source exclusion and protocol/receiver controls before freezing.'},
 limits:[
 'Private body-generation creator/facade only. No complete F13/C3 public declaration or production role/mint/lifecycle surface is selected; private resolve operands are not new public inputs.',
 'The exact source has no public class/target/pair/consume reader. Test-only instrumentation exposes private observations and installs the still-missing B0 route/F04 binding; this does not prove B0/native construction or first foreign origin.',
 'Tests use the actual frozen R frame/F04 and temporal bodies, with test-instrumented post-RETIRED failure. This is bounded composition, not the final acyclic production generation or source gate.',
 'One actual Node connection is ended/closed through test cleanup, with a fault after actual close. It is not the complete joint-provider cleanup/fault matrix or a two-driver configured native proof.',
 'Configured-private UNKNOWN selection and valid semantic/cleanup/retirement identity precedence are tested. A failure-class command followed by normal return is protocol failure, not a fabricated semantic primary.',
 'The configured helper deliberately does not duplicate ordinary terminal replay. Full temporal/public-writer replay and authoritative final-primary composition remain unproved, as does the opaque joint-lifecycle ledger attachment.',
 'Existing accepted literal command-to-immediate-semantic-throw boundaries remain mandatory in the eventual R source; test callbacks are not production writer callbacks or additional permitted seams.',
 'F04 static-auth scope still awaits Boss input. No new auth export/import, runtime postimage, external review or formal RED/GREEN is applied. Stage5 incomplete; Runtime345/repository pins unchanged.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),sourceSha256:sha(source),targeted:16,adjacent:470,frozenRuntimeFiles:345}));
