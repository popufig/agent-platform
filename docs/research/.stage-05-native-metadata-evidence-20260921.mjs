import assert from 'node:assert/strict';
import { existsSync,readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',self=root+'.stage-05-native-metadata-evidence-20260921.mjs';
const source=root+'.stage-05-native-metadata-draft-20260921.ts',test=root+'.stage-05-native-metadata-draft-20260921.test.mjs';
const previous=root+'stage-05-f04-consumer-auth-gap-evidence-20260921.json',checker=root+'.stage-05-f04-consumer-auth-gap-evidence-20260921.mjs';
const receipt=root+'stage-05-native-metadata-evidence-20260921.json';
const hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
assert.equal(sha(previous),'0ddac449d98250d0bf6e28bbb45429a010af703fac4f002939e37ed2da58f52b');
const adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(p=>p.endsWith('.test.mjs'));
assert(adjacent.every(p=>p.startsWith(root+'.stage-05-')));
const preserve=()=>JSON.parse(execFileSync(process.execPath,[checker,'--check'],{encoding:'utf8'})),before=preserve();
const paths=[self,source,test,previous,checker,...adjacent,root+'stage-05-f07-f08-acquisition-proposal-20260917.md',
 root+'stage-05-native-admission-cut-probe-20260917.json',root+'stage-05-prebind-native-observation-20260917.json'];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);
 assert.equal(r.run.exitCode,0);assert.equal(r.run.tests,446);
 console.log(JSON.stringify({status:'PASS hashes/preservation; native metadata tests NOT rerun',frozenRuntimeFiles:345,sha256:sha(receipt)}));process.exit(0);
}
assert(!existsSync(receipt),'append-only receipt');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:30000,maxBuffer:5_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,count]of Object.entries({tests:446,pass:446,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+count+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const report={status:'PASS fixed private native metadata body; NOT complete native admission or F04 authentication',recordedAt:new Date().toISOString(),inputs,before,after,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:446,targeted:16,adjacent:430,pass:446,fail:0,cancelled:0,skipped:0,todo:0,
 targetedBreakdown:{pureAndSourceRecords:4,nativeParentRecords:2,nativeNestedRecords:10}},
 correctedPreFreezeRun:{tests:16,pass:15,fail:1,sourceSha256:'4f96ce3e85f56e639adda226e56df0a2deec6ea3f3d520e9b080bcbfa1afedd5',testSha256:'a40a1db61bc9405bdca5eb4ea426c87d5d581215857f7b9252fd2c441fef61ee',
 reason:'A source substring exclusion accidentally matched the TypeScript readonly type modifier. It was replaced with an AST identifier check; candidate body unchanged. Not formal RED.'},
 limits:[
 'Private fixed ten-PRAGMA predicate and native projection decoding, not a public input, admission certificate, full provider implementation or production source postimage.',
 'The native tests use newly created diagnostic sentinel databases, never substitute platform authority parents; databases are retained in the reported temporary directories.',
 'Exact metadata passing does not authenticate the native receiver, a readonly/existing-only construction, intended OS file identity, selected VFS/locking domain, live transaction or F04 pair.',
 'A writable connection configured query_only passes this predicate on both drivers, preserving the separate constructor/source obligation instead of claiming readonly from SQL policy.',
 'No schema/marker/business-row read is in the literal statement list. This does not establish material snapshot pinning or structural/semantic validation.',
 'Wrong flags, sparse/extra rows, added attachments, accessor/proxy projections and bigint narrowing are rejected; query_only alone still permits ATTACH before database_list detects it.',
 'The separate F04 static-auth scope question remains unaccepted. This work neither implements it nor waives genuine owner/factory/phase authentication.',
 'Full native admission, cleanup, F03/F04/F15/F16/F18, complete single external review and formal Stage5 RED/GREEN remain. Runtime345/repository pins unchanged; Stage5 incomplete.',
 ]};
const output=JSON.stringify(report,null,2)+'\n';execFileSync('apply_patch',['*** Begin Patch\n*** Add File: '+receipt+'\n'+output.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch']);
console.log(JSON.stringify({path:receipt,sha256:hash(output),sourceSha256:sha(source),targeted:16,adjacent:430,frozenRuntimeFiles:345}));
