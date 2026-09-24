import assert from 'node:assert/strict';
import { readFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync,spawnSync } from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-service-seed-acquisition-evidence-20260922.json';assert.equal(sha(previous),'286837e0d2dfb1bb3dd71350a0cea17611f169760a693bbfff15f1d20099c8de');
const self=root+'.stage-05-profile-completed-evidence-20260922.mjs',previousCheck=root+'.stage-05-service-seed-acquisition-evidence-20260922.mjs';
const preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const renders=[root+'.stage-05-profile-owner-render-20260922.mjs',root+'.stage-05-profile-acquisition-render-20260922.mjs'];
const rendered=renders.map(path=>JSON.parse(execFileSync(process.execPath,[path,'--check'],{encoding:'utf8'})));
const tests=[root+'.stage-05-profile-owner-20260922.test.mjs',root+'.stage-05-profile-acquisition-20260922.test.mjs',rendered[0].inheritedTest.path],adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const receipt=root+'stage-05-profile-completed-evidence-20260922.json';
const paths=[self,previous,previousCheck,...renders,...rendered.map(r=>r.path),...tests,root+'.stage-05-profile-owner-body-20260922.ts',root+'.stage-05-profile-acquisition-body-20260922.ts','skeleton/runtime/src/platform/sandbox-profile-v1.ts','skeleton/runtime/src/platform/sandbox-profile-v1.test.ts',...adjacent],inputs=paths.map(path=>({path,sha256:sha(path)}));
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,737);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact completed profile owner/C03 and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',...tests,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:737,pass:737,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS completed P_PROFILE row/canonical owner and C03 generation; Stage5 preparation only',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:737,ownerTargeted:22,acquisitionTargeted:6,inherited:12,adjacent:697,pass:737,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:12},
 evidence:[
  'The owner successor preserves the exact complete frozen sandbox-profile-v1 source, including canonical codec, schema literals and existing exports. It appends one closed 26-coordinate native projection over all 13 profile columns, a private stored-row predicate and completed concrete Better construction/assert/use.',
  'The fixed query has no supplied selector, WHERE, LIMIT, JOIN, COUNT or foreign table. Exactly one row is required. Text values use original BLOB projections, fatal UTF-8, no NUL, bounded fixed non-shared owned bytes and roundtrip checks. Timestamp is lossless signed-64 bigint and nonnegative.',
  'The existing canonical parser validates exact original profile bytes and recomputes the profile/resource/network/guest digests. Eight separately retained text columns must equal its derived id/digests/adapter/image values. Attribution trace/reason retain their bounded non-Registry domain and are not normalized.',
  'The profile service field is nonnullable and has the exact immediate FK to the sole PS row. Prior successful structural FK plus exact-one validated PS in the same snapshot is a necessary correlation premise; no new PS reader is introduced. Both drivers show local shape alone accepts an absent service while the required FK gate rejects it.',
  'Both native drivers validate actual complete two-Session parent profiles, reject malformed TEXT attribution/negative time/cardinality and detect noncanonical bytes even when FK checks pass. Corruption fixtures temporarily remove exact guards under rollback and preserve full parent tables. No abbreviated authority schema is used.',
  'The no-database factory uses genuine R authentication before and after preparation; role assertion and each use recheck it with independent factory/expected pair/receiver constraints. The role retains only its fixed statement and F04 record, not a raw handle or acceptance-state copy.',
  'Preparation/integer-mode faults and invalidation before publication retain exact failures. Native read failures including falsy throws and unexpected codec execution failures remain unclassified. Copied/proxy/foreign roles, wrong driver and forged lifetime inputs reject.',
  'C03 appends the exact guard/create/assert/ledger splice to the retained provider source, importing only profile types. Real readonly C01/C02/C03/C08 controls acquire first then dispatch STRUCT/PS/PP/PSE on one raw/pair. Canonical PP corruption passes earlier structure/PS but fails before PSE.',
  'Eight comparison-removal mutants, one canonical-byte mutant and one lifetime mutant execute against the owner; two omission/reordering mutants execute C03 construction. All corresponding negative controls detect the missing check. These are 12 source mutants, not 12 extra top-level records.',
  'The mechanical original codec test port runs 12 inherited tests against the successor, preserving exact digest constants, defensive copies, closed image grammar, finite resource bounds and canonical byte negatives. Strict source/type/render gates pass.',
 ],
 limits:[
  'This is a literal-generation candidate, not an applied runtime postimage or complete Stage5 generation. It supplies the completed PP row predicate and C03 cut only; no ACTIVE PP evidence/trace-discovery/recipient ABI is inferred.',
  'PP depends on earlier exact structure/marker/FK and PS success. Its isolated local method is deliberately not a replacement for those gates. Final provider code must prove the complete all-owner construction-before-semantic barrier and semantic order, not just the four integrated test cuts.',
  'C04-C07 and C09-C12 are omitted from the bounded integration; A selected-profile identity and B1 route-profile correlations remain with those owners. Original schema enforcement tests and final F16/F18/source/root closure remain separate requirements.',
  'Node exercises the native row predicate only; the new completed factory is Better-only. No ACTIVE Node constructor or second database opener is added. Instance/proxy checks do not prove first native origin.',
  'Test-only direct private exports, projection substitutes and native failure hooks are not production reader grants. Provider/root receive no profile row, decoded canonical object, service identity or semantic outcome.',
  'The 697 adjacent records keep their bounded historical scopes. No old evidence, runtime, branch, HEAD or index change. No independent review, formal intended RED/GREEN, Stage5 completion, Stage6 publisher, compatibility, alias, migration, fallback or later-stage behavior.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),owner:22,acquisition:6,inherited:12,adjacent:697,total:737}));
