import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p)),loader='./skeleton/runtime/node_modules/tsx/dist/loader.mjs';
const previous=root+'stage-05-b1-reconciliation-digest-evidence-20260924.json';assert.equal(sha(previous),'c731359022067557c4ba4efac0589de98cec1ad56aa78500e363533c5803a980');
const previousCheck=root+'.stage-05-b1-reconciliation-digest-evidence-20260924.mjs',preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-b1-child-digest-render-20260924.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const tests=[root+'.stage-05-b1-child-digest-20260924.test.mjs',root+'.stage-05-b1-reconciliation-digest-20260924.test.mjs',root+'.stage-05-b1-reconciliation-20260924.test.mjs',root+'.stage-05-b1-context-20260924.test.mjs'];
const paths=[root+'.stage-05-b1-child-digest-evidence-20260924.mjs',previous,previousCheck,render,rendered.path,root+'.stage-05-b1-child-digest-body-20260924.ts',root+'.stage-05-b1-reconciliation-digest-draft-20260924.ts','docs/specs/route-turn-authority.md','skeleton/runtime/src/platform/session-lifecycle-v12-real-parent-test-support.ts',...tests];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-b1-child-digest-evidence-20260924.json';
assert.equal(rendered.projections.length,11);assert.equal(rendered.projections.reduce((n,p)=>n+p.fields.length,0),322);
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,68);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS fixed eight B1 immutable child digest domains/cleanup membership candidate and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');
const args=['--import',loader,'--test','--test-reporter=spec',...tests],run=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:4_000_000});assert.equal(run.status,0,run.stdout+run.stderr);
for(const [key,n]of Object.entries({tests:68,pass:68,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(run.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS eight frozen child digest domains and cleanup route/startup/child cardinality/binding candidate; complete reconciliation/B1/C05/Stage5 INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:run.status,signal:run.signal,stdout:run.stdout,stderr:run.stderr,tests:68,targeted:28,adjacent:40,adjacentBreakdown:{reconciliationDigest:12,reconciliationShapeSelector:13,retainedCanonicalContext:15},pass:68,fail:0,cancelled:0,skipped:0,todo:0,executedNewMutants:7},
 earlierFailedTestGeneration:{sha256:'1982667e0666eca5d9e9ce60f998375f68a8656cb60cfb33fb45e90bc2792bf6',tests:24,pass:22,fail:2,causes:['SQL absence regex incorrectly matched source_agent_env_json field rather than a JSON function; changed to keyword/function boundaries.','structuredClone converted Buffer to Uint8Array, invalidating a prototype-sensitive non-mutation assertion; compare an independently built Buffer-preserving snapshot.'],candidatePredicateWeakened:false},
 preservedPriorEvidence:{receipt:previous,sha256:sha(previous),allPriorTestsRerun:false,reason:'Rerun only 40 affected adjacent tests; prior receipts remain independently pinned, not added to this 68-case distinct count. Full Stage5 aggregate remains an exit gate.'},
 evidence:[
  'Exact previous digest generation is retained as a prefix. Eleven fixed unfiltered main-table SQL projections contain 322 fields / 644 storage+raw coordinates: nine child/cleanup tables plus route and batch membership. No public reader, new provider position, peer permission or runtime edit.',
  'Eight frozen v2 domains and exact immutable tuple order from route-turn-authority.md:1729-1790 use the existing canonicalAuthorityTupleV1 framing. The five shared domains always include all thirteen rotate ownership fields, including thirteen nulls for ordinary Session records. Seven direct-row domains and the cleanup parent domain compare lowercase bare SHA-256; no v1 translation, alternate spellings or fallback.',
  'Cleanup derives the retained exact set from batch declaration, route generations and prepared startups. Scope/epoch/batch, unique route identity, dense batch ordinal and selected immutable startup physical/configuration/source fields correlate bidirectionally with cleanup children. The count is computed internally only after these checks; children sort by UTF-8 BINARY S/route, not ordinal, UTF-16 or input order. No caller array is reordered.',
  'Eight independent literal digest goldens, every tuple-field alteration, all 322 native storage coordinates/non-null complements, signed-int64 representation limits and 65536-byte source environment ceiling are tested. Each shared populated/null rotation field is bound. Parent and child membership lies remain invalid even after recomputing all supplied hashes.',
  'Both native drivers execute the unchanged real FAILED entry, exit and HOT graph, validate every projected native column type/nullability and retain exact immutable projection bytes through final completion. Original synthetic stored digests reject. Independent rehashing is only in test-memory copies of these actual native rows; it is NOT a stored digest-at-birth positive, repair, or evidence of genuine complete authority. Restore-crash and orphan tables are empty in this native graph; their nonempty coverage here is scalar vectors only.',
  'Seven executed mutants omit digest comparison, thirteen rotation fields, v2 domain, cleanup child count, bidirectional child-set check, declared batch count or UTF-8 BINARY ordering. Joint startup+cleanup+route omissions cannot evade the retained batch count. Strict TypeScript/render checks pass. Object and falsy operational hash failures escape unchanged.',
 ],
 adversarialReview:[
  'A self-consistent digest can authenticate neither an enum nor an authorization source. The explicit invalid-enum/rehash positive demonstrates the remaining intrinsic/graph prerequisite; do not mislabel this as complete B1 acceptance.',
  'Omitting both startup and cleanup children defeats a startup-only set check. The final candidate additionally checks native route membership and the batch declared count, with a dedicated executed omission mutant.',
  'Cleanup ordinal order differs from canonical UTF-8 identity order. Unicode vectors deliberately put BMP/private-use and supplementary characters in opposite UTF-16 order and preserve input traversal.',
  'Native text casts could hide BLOB storage, lossy integers or malformed bytes. Every observed storage coordinate is checked before decoding, and null/type failures are distinguished from genuine operational errors.',
  'Frozen fixtures intentionally contain synthetic hashes. They remain unchanged and negative at the new digest boundary; in-memory independent recomputation is labelled only as a tuple/projection control, not promoted to native semantic evidence.',
 ],
 limits:[
  'Reconciliation must still derive its complete typed expected-ref set from the original source graph and compare each actual child identity, immutable digest and historical relation. This unit does not connect the new child assertions to the aggregate/ref assertion or close all source/state/attribution and allowed peer joins.',
  'Cleanup terminal-restore-set digest, restore/recovery receipts, endpoint/label/mount evidence, rotation authorization and historical/current lifecycle intrinsics still require their separate frozen checks. The digest projection is not a complete table-domain validator and does not invent hashes for specification-excluded columns.',
  'Complete C05 acquisition with lossless reads, structural/PSE residual scope, actual Jdb/final-F intake and terminal replay, F15/F16/F18/material, single complete Opus review, delegated exact selection, formal intended RED/GREEN, Stage5 aggregate/completion receipt and next-stage handoff remain required.',
  'No compatibility, alias, migration, fallback, predecessor acceptance, fixture parent, second opener, partial publisher, runtime implementation or Stage8/9 behavior. Frozen runtime345/branch/HEAD/index and prior evidence remain exact; original goal remains active.',
 ]};
const bytes=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+bytes.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(bytes),targeted:28,adjacent:40,total:68}));
