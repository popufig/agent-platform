import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-profile-completed-evidence-20260922.json';
assert.equal(sha(previous),'296148b6628c38cc137dd7e44f1ea4716dd0c3ca8e81e5ef7611471d38a69c54');
const previousCheck=root+'.stage-05-profile-completed-evidence-20260922.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const render=root+'.stage-05-a-singleton-render-20260922.mjs',rendered=JSON.parse(execFileSync(process.execPath,[render,'--check'],{encoding:'utf8'}));
const test=root+'.stage-05-a-singleton-20260922.test.mjs',adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const paths=[root+'.stage-05-a-singleton-evidence-20260922.mjs',previous,previousCheck,render,rendered.path,test,root+'.stage-05-a-singleton-body-20260922.ts','skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts','skeleton/runtime/src/deployment-binding-authority-v4-schema.ts',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-a-singleton-evidence-20260922.json';
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,756);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact private A singleton/model unit and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',test,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:756,pass:756,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS private A singleton/model row generation; C04 and Stage5 INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:756,targeted:19,adjacent:737,pass:756,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:12},
 evidence:[
  'Two closed unfiltered fixed projections cover 10 authority-state and 15 model-parent columns with original storage tags, BLOB text/bytes and lossless bigint integers. Exact-one cardinality, own-data projection identity, fixed non-shared defensive bytes, fatal UTF-8, NUL and byte bounds are enforced.',
  'The existing canonical model parser is statically imported without a new codec or environment load. Original canonical model bytes and all ten duplicate fields must agree. The state model digest must equal that derived canonical parent. Attribution remains bounded non-Registry text.',
  'The authority row validates singleton=1, positive deployment/next epochs, nonnegative time, exact sandbox id/digest formula, all-null/all-nonnull binding pointer, exact binding id/digest formula and active publication epoch strictly below next.',
  'Both native drivers run complete two-Session parent graphs without mutation. Tests cover FK-clean canonical padding and duplicate damage, malformed original TEXT, missing/extra cardinality and native state corruption. Rollback preserves actual full schema/parents; no abbreviated DDL fixture is introduced.',
  'All 25 native storage tags, signed-64 losslessness, pointer partition, BOM/NFC/NFD/raw attribution, zero-trap proxy/getter rejection, defensive copies and exact unexpected codec failures are tested. Twelve executed omission mutants distinguish the required checks. Strict source/type/render checks pass.',
 ],
 limits:[
  'Private generation unit only: no exported role, lifetime constructor, C04 provider ledger attachment, peer reader or ACTIVE path. No runtime postimage is applied and no formal RED/GREEN or external review is claimed.',
  'The preceding exact structural/FK and PS/PP gates are required. Negative controls show local shape alone intentionally permits absent service or a well-shaped absent sandbox parent while FK checks reject them. Parent correlation is not silently credited to this isolated unit.',
  'Internally consistent foreign model bytes pass this unit; canonical deployment-source capture/provenance and exact same-source client equality remain mandatory. No supplied digest token, new source selector, model client construction or P_MODEL database owner is introduced.',
  'No binding/member reconstruction, publication-counter exactness/no-reactivation, restore history/epoch correlation or standard/U13 A-owned capture/file context is complete. Explicit noncoverage controls permit high counters without history here; complete A must reject through its remaining predicates.',
  'No physical schema changes or stale fact-matrix table substitutions: generation targets the frozen Stage4 actual model parent and singleton. Full F16/F18 source/import/root closure and C04 acquisition remain pending.',
  'The 737 predecessor tests retain their bounded preparation scopes. All 345 runtime pins, branch, HEAD, index and prior receipts remain unchanged. No compatibility, alias, migration, fallback, second opener, partial publisher or Stage8/9 behavior.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),targeted:19,adjacent:737,total:756}));
