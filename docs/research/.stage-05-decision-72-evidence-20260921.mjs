import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-decision-72-evidence-20260921.mjs';
const checker=root+'.stage-05-decision-72-preservation-20260921.mjs',render=root+'.stage-05-decision-72-render-20260921.mjs';
const receipt=root+'stage-05-decision-72-draft-evidence-20260921.json',previous=root+'stage-05-native-prefix-evidence-20260921.json';
const tests=[root+'.stage-05-frame-auth-literal-draft-20260921.test.mjs',root+'.stage-05-configured-final-literal-draft-20260921.test.mjs'];
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'eede95b28f1c52f84008c5806588af18f81bf50ec3fdcba477ee076beb9a2118');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker],{encoding:'utf8'})),before=preserve();
const rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const paths=[self,checker,render,receipt.replace('draft-evidence','acceptance-receipt').replace('.json','.md'),previous,...tests,...adjacent,...rendered.map(x=>x.path),
 root+'stage-05-decision-72-predecessor-snapshot-20260921.json',root+'stage-05-f04-consumer-auth-scope-proposal-20260921.md',root+'stage-05-terminal-primary-scope-proposal-20260921.md','docs/decisions.md'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,546);
 console.log(JSON.stringify({status:'PASS Decision72 current/historical pins, rendering and runtime preservation; tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',...tests,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:6_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:546,pass:546,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS Decision72 R-authenticator and outer-resolution successor drafts; NOT full owner/F13 generation or formal implementation',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:546,targeted:31,adjacent:515,pass:546,fail:0,cancelled:0,skipped:0,todo:0,authenticatorRecords:10,configuredResolutionRecords:21,executedMutants:4},
 preFreezeCorrection:{tests:31,pass:30,fail:1,configuredTestSha256:'7545c76e390899216d1afb6015a82674942046b37f860839cc21fca7061a63b4',
 reason:'The inherited UNKNOWN-substitution mutant matched the old indentation and left successor source unchanged. Corrected the exact match and added explicit changed-source assertions for both configured mutants. No source body changed; not intended behavioral RED.'},
 limits:[
 'Decision72 scope is accepted, but the complete Stage5 literal generation, independent single review, delegated selection and formal gates remain outstanding. No runtime source was applied.',
 'R frame successor retains every predecessor byte and appends one fixed void authenticator using the same private F04 maps. Tests prove genuine pair/ACTIVE only, not undisclosed expected operation or first foreign source.',
 'Consumer witness explicitly adds expected-pair checks; it is not the complete real owner constructor/import/phase matrix. Exact F16/F18 consumers and declaration disposition remain required.',
 'Configured successor implements final error retention for the private UNKNOWN-resolution body; its resolve operands/facade are not a new public F13 API or proof of the complete writer before ambiguous COMMIT.',
 'Inner temporal source/interfaces remain unchanged; its inner error/USED state deliberately differs from the settled outer error in the diagnostic cases. No callback, finalization method or class reader is added.',
 'Frame/B0/session binding and post-RETIRED failure injection remain test-only. One inherited actual Node close-after-effect case is not whole-provider dual-driver proof.',
 'Historical 515 adjacent records include older-generation diagnostics at their recorded scope; rerunning them does not label those old mechanisms selected or the new full generation complete.',
 'New preservation explicitly verifies Decision72 current bytes and the retained exact historical decision prefix, 241 other pinned inputs and runtime345. Old receipt/checker bytes are unchanged; old whole-file decision checks are not falsely reported as passing on current authority.',
 'Full native ownership/acquisition, actual ordinary owner uses, opaque lifecycle attachments, public writer, F15/F16/F18/source vector and formal aggregate remain. No Stage6+ work or completion receipt.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(output),targeted:31,adjacent:515,frozenRuntimeFiles:345}));
