import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-pse-acquisition-evidence-20260921.json';assert.equal(sha(previous),'198a39745ea96f92246afb8583346f75c771976954becfc3eeeef0b19ac5850f');
const self=root+'.stage-05-structural-owner-evidence-20260922.mjs',previousCheck=root+'.stage-05-pse-acquisition-evidence-20260921.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const loader='./skeleton/runtime/node_modules/tsx/dist/loader.mjs',render=root+'.stage-05-structural-owner-render-20260921.mjs';
const rendered=JSON.parse(execFileSync(process.execPath,['--import',loader,render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-structural-owner-draft-20260921.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-structural-owner-evidence-20260922.json';
const paths=[self,previous,previousCheck,render,test,rendered.path,root+'.stage-05-structural-validator-body-20260921.ts',root+'stage-05-structural-input-census-20260917.json',
 root+'stage-05-provider-structural-surface-proposal-20260917.md',root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md',
 'skeleton/runtime/src/platform/final-v12-active-position-manifest.ts','skeleton/runtime/src/platform/control-plane-publication-catalog-v12.ts',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,594);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact structural owner/metadata/previous pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import',loader,'--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:594,pass:594,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS concrete singular structural owner, dual native phases and closed physical predicate draft; Stage5 preparation',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:594,targeted:20,adjacent:574,pass:594,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:2,tupleCoordinateMutationsInsideOneRecord:3660,constructionCutsInsideTwoRecords:48,nativeReadFaultCutsInsideTwoRecords:12},
 preFreezeCorrection:{initialTestSha256:'bbe70579bb143d2369a7f451204fac65b7fc3522224199834f182a5784d12af3',reason:'An extra closing parenthesis in the test-only nested assertion prevented parsing. Corrected the test expression. Draft source unchanged. This is a harness parse failure, not intended-reason RED.'},
 predicateInventory:[
  {predicate:'Explicit BINARY type/name/table/SQL tuples',evidence:'660 exact frozen source SQL strings, never trimmed/normalized, native typeof+UTF8 byte projections, every four-coordinate mutation rejects'},
  {predicate:'Permitted internal schema and separate NOCASE namespace',evidence:'255 exact NULL-SQL autoindex identities plus ASCII-only folded uniqueness across 915 names; extra, missing, alias and internal-coordinate negatives'},
  {predicate:'Current component markers',evidence:'exact two rows registry:7 and route-turn-authority:12, native integer domains, nonnegative signed64 times with registry <= authority'},
  {predicate:'Sequence applicability',evidence:'all 87 frozen table sources have no AUTOINCREMENT; no sqlite_sequence is permitted by exact closure; actual native create/drop residue rejects on both drivers'},
  {predicate:'Non-owner global structure',evidence:'empty TEMP schema; no business seed/settings/verifier/singleton predicate is imported or evaluated by owner code'},
  {predicate:'Database integrity',evidence:'zero foreign_key_check rows and exactly one native quick_check=ok row, with independent cardinality/value negatives'},
 ],
 adversarialDisposition:[
  'One no-argument creator returns fresh completed then active subcaps. Distinct maps, concrete native types, exact factory/phase/expected pair and R static ACTIVE authentication prevent role and lifetime substitution.',
  'All six statements prepare before any role publication; all 48 prepare/integer before/after cuts publish zero roles. Reentrant invalidation at last preparation also prevents publication on both drivers.',
  'The role retains only its fixed statements and owner/F04 state. Every protected use checks ACTIVE, validates exact receiver and consumes one-shot status before native reads. A failed read cannot retry through that role.',
  'All six native observations are obtained before validation; a later operational read error escapes unchanged rather than converting an earlier malformed snapshot into a completed verdict.',
  'Static expected metadata is immutable and derived from pinned frozen source identities, not a caller manifest or database self-authorization. Extra creator arguments are not inspected. SQL comparison metadata is never executed by this module.',
 ],
 limits:[
  'The current frozen 660/255 physical generation is the input. Final F18 metadata and source/import regeneration still must prove correspondence to the complete selected Stage5 postimage; no predecessor digest is accepted or generated.',
  'This supplies a full draft of the declared structural predicate for those inputs, not the final chosen physical API/vector, provider acquisition sequence or full Stage5 completion. A complete applicable Opus review and formal RED/GREEN remain required.',
  'Tests install complete frozen DDL and the two marker rows only to exercise structural checks. Business tables stay empty. A structural PASS is deliberately not a valid complete semantic graph, Stage6 initializer, partial publisher, product opener or publication receipt.',
  'Readonly/target/attachment/VFS/native-origin admission stays provider-owned. Necessary local instance/Proxy checks are not complete native first-origin proof; Better wrapper copies are still a source/admission obligation.',
  'The declaration generator uses research import spellings. Sole accepted eventual structural owner path, final creator/subcap names, direct R value edge and F16 disposition must be part of atomic F18, not adopted in isolation.',
  'Captured private-map and native statement fault hooks are test-only observations of fresh evaluated modules. No inspector, mutable expected manifest, query callback, business decoder, raw getter, generic driver union or second opener is exported.',
  'Tuple and fault subcases are not counted as additional node:test records. The adjacent 574 tests retain their existing bounded scope. Runtime345 and all previous evidence remain unchanged.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:20,adjacent:574,total:594}));
