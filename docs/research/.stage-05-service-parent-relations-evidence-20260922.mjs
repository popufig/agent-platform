import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-service-seed-owner-evidence-20260922.json';assert.equal(sha(previous),'896717ae7ed97a060881cde8d504695f646928034580acc49f724e6df97dd553');
const self=root+'.stage-05-service-parent-relations-evidence-20260922.mjs',previousCheck=root+'.stage-05-service-seed-owner-evidence-20260922.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const source=root+'.stage-05-service-parent-relations-20260922.ts',test=root+'.stage-05-service-parent-relations-20260922.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-service-parent-relations-evidence-20260922.json';
const paths=[self,previous,previousCheck,source,test,root+'stage-05-parent-owner-frontier-audit-20260920.json',root+'.stage-05-fleet-attribution-helper-20260917.ts',
 'skeleton/runtime/src/rotate-authority-schema-v12.ts','skeleton/runtime/src/scope-claim-recovery-authority-schema-v12.ts',
 'skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts','skeleton/runtime/src/platform/session-claim-recovery-v12-test-support.ts',...adjacent],inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.equal(r.sourceSha256,sha(source));assert.equal(r.run.tests,686);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact R-private service-parent relation and previous pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:686,pass:686,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS bounded R-private non-FK service-parent relation generation; Stage5 preparation only',recordedAt:new Date().toISOString(),inputs,before,after,sourceSha256:sha(source),
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:686,targeted:16,adjacent:670,pass:686,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:3},
 evidence:[
  'The R-private function has no exported value, native access, owner import, callback, authority state or classifier result. It compares one independently observed PS spelling with three fixed A-owned service-attribution collections. All operands must already be losslessly decoded and authenticated for the same operation/phase/F04.',
  'The three collections map exactly to service_principal_id on fleet_rotate_operation, fleet_rotate_recovery and fleet_scope_claim_recovery. Source and frozen frontier checks preserve their absent direct PS FKs and the distinct 29 direct PS relations. This is not a new census or proof that every service position was selected.',
  'All three collections independently reject byte-distinct spellings. Empty selections and repeated matching values are allowed. NFC/NFD, BOM, whitespace, astral scalars, 1024-byte strings and mismatches beyond 4096 entries are covered without normalization or truncation.',
  'Both native drivers use the existing complete real-parent ROTATE helper. The ordinary and unseeded-operation prefixes both pass exact local seed verification and foreign_key_check; only the proposed independent parent relation distinguishes the incorrect service spelling. No schema constraint was disabled for this operation admission control.',
  'The Better ROTATE controls additionally construct/assert/use the exact preceding completed seed owner on that same transaction, then invalidate its genuine F04 pair and reject stale use. This is not full provider integration or a new ACTIVE Node owner.',
  'Both drivers create an actual capture graph, record a synthetic offline restore and complete the existing trigger-owned scope-claim recovery. Its service relation passes. A rollback-scoped trigger-removal corruption changes only the retained service spelling; FK remains clean while the relation fails, and restoration passes again.',
  'Three executed mutants independently omit each fixed collection loop and admit its wrong-parent control. Strict TypeScript/AST gates verify the closed operands and three loops.',
 ],
 diagnostics:[{kind:'test-harness-only first run',testSha256:'923ad8f38f946ce769a593900ee51ed98552adef5990ee8dafa12c4428b265f9',tests:14,pass:13,fail:1,reason:'The suffix test attempted to mutate its already-frozen positive fixture. It now builds a separate negative array. No relation source logic changed; not formal RED.'}],
 limits:[
  'The function is a candidate minimum R join operand/body, not an accepted new reader ABI or complete PS contribution. It cannot authenticate arbitrary inputs or produce current/foreign/corrupt classification by itself.',
  'Selected native rows, all absent/malformed/state branches, exact issuer/recipient/owner/operation/F04 binding, immutable evidence issuance and provider/root non-escape remain to be integrated in full F15/F16/F18. Direct reads here belong to tests, not production R/provider rights.',
  'Native controls cover operation and scope-claim recovery; rotate-recovery is covered by source mapping and pure relation/mutation tests, not a new native recovery-graph control in this suite.',
  'The three known non-FK positions are not asserted to exhaust every direct, generated, polymorphic or serialized service-attribution obligation. Direct-FK/null-arm/domain/source-correlation proofs and complete selected coverage remain required.',
  'Decision69 authorizes minimum ACTIVE R evidence consumption, not a silent reassignment of completed P_SERVICE fail-fast work into R-common. The complete packet must resolve that phase-specific partition/order explicitly before selection; no completed-phase reorder is implemented.',
  'The Fleet NULL-actor/exact-seed material row remains proposed. Native physical admission and synthetic restore/recovery receipts do not grant Fleet actor authority, authenticate external operations, prove valid complete-foreign semantics or implement Stage8/9 behavior.',
  'The 670 adjacent records retain their bounded scopes. No runtime, old evidence, branch, HEAD or index change; no external review, formal RED/GREEN, Stage5 completion, compatibility, fallback or second opener.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:16,adjacent:670,total:686}));
