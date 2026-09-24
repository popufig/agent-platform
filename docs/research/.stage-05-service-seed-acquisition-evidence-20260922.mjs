import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-service-parent-relations-evidence-20260922.json';assert.equal(sha(previous),'f6e6899d243c1a55c98a0ddbd1295de5db29f6e276f44e549c0ba3c642eaf552');
const self=root+'.stage-05-service-seed-acquisition-evidence-20260922.mjs',previousCheck=root+'.stage-05-service-parent-relations-evidence-20260922.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-service-seed-acquisition-render-20260922.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-service-seed-acquisition-20260922.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-service-seed-acquisition-evidence-20260922.json';
const paths=[self,previous,previousCheck,render,rendered.path,test,root+'.stage-05-service-seed-acquisition-body-20260922.ts',root+'final-v12-seven-node-completed-db-fact-coverage-dag-preparation.md',root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',...adjacent],inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,697);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact C02 acquisition and corrected parent/child partition; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:697,pass:697,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS fixed completed C02 construction/assertion/ledger generation; Stage5 preparation only',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:697,targeted:11,adjacent:686,pass:697,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:2},
 corrections:[
  'The preceding relation receipt and working packet over-read the completed P_SERVICE summary as requiring every child correlation before PP/A. The carrier pins and explicitly constrains itself by the seven-node audit. That exact audit assigns PS-01..03 sole-parent validation to PS and PS-06..10 attribution relations to the individual child owners; it explicitly forbids a PS child-table rescan.',
  'Consequently, the local sole-seed body can occupy C02 without moving a completed predicate into R-common or requesting a completed-phase reorder. Child-owned correlation, source/SQL authority and complete verification still must be implemented at their own positions. This is a correction of our interpretation, not a new ACCEPTED decision or permission to omit child checks.',
  'The preceding ACTIVE R-private relation remains a bounded proposed minimum join, not accepted reader authority or a replacement for all child-owned facts. The correction does not claim its full issuance/source integration.',
 ],
 evidence:[
  'The new provider generation preserves the complete previous source and appends one private fixed C02 splice. It accepts the seed owner factory, not a seed token, and encodes availability guard, exact create, immediate genuine owner assertion with expected F04 pair, then ledger insertion.',
  'Provider imports only the two seed-owner types. It contains no service-principal SQL, decoder, seed capture or semantic call in acquisition. Strict TypeScript and AST checks validate the closed body and exact argument order.',
  'Actual complete two-Session parent fixtures are reopened readonly with timeout zero. Existing native-prefix admission and C01/C02/C08 construction run on one raw/pair, then the test invokes STRUCT, PS and PSE. Identities/versions remain unchanged; cleanup invalidates all roles before conditional rollback/close.',
  'Wrong captured seed does not cause a semantic constructor read: construction succeeds, structure passes, and PS reports exact SEED_MISMATCH before the later PSE test step. Marker failure prevents PS use despite its already-acquired role.',
  'Four create/assertion cuts preserve empty C02 ledger and zero subsequent work; any test-captured role rejects after cleanup. Foreign live-pair roles, duplicate/pre-start/terminal acquisition and failed native admission are rejected with no authority widening.',
  'Object and undefined acquisition failures retain exact primary identity ahead of rollback/close subordinates. Two executed source mutants omit assertion or insert the ledger early and violate both AST and actual fault observations.',
 ],
 limits:[
  'C01/C02/C08 are only the named integrated cuts. The test explicitly omits C03-C07 and C09-C12; it is not the complete all-owner acquisition barrier or the final provider source/operation.',
  'The C02 local seed body covers the parent assertion under prior structure/marker/FK admission. The child-owned relation predicates, all ACTIVE PS declarations, exact final source/F16/F18 vector and initializer-only factory creator wiring remain separate obligations.',
  'The seven-node audit is a pinned coverage constraint, not standalone authorization for every research label. The correction uses its explicit parent-versus-child partition consistently with the carrier; no new owner topology, SQL grant, reader or semantic reorder is selected.',
  'Necessary native instance/proxy checks do not prove first native origin. Test marker insertion is not a Stage6 publisher, and physical parent fixtures do not prove complete global semantic positives.',
  'The 686 adjacent records retain their bounded scopes. No runtime or prior evidence changes, no external review PASS, formal RED/GREEN, Stage5 completion, compatibility, alias, migration, fallback or second opener.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:11,adjacent:686,total:697}));
