import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const root='docs/research/',hash=b=>createHash('sha256').update(b).digest('hex'),sha=p=>hash(readFileSync(p));
const previous=root+'stage-05-a-singleton-evidence-20260922.json';
assert.equal(sha(previous),'cba0348ea284cb95fe00944c57a1429450c48c92dd20a8fb890d2dffc847d267');
const previousCheck=root+'.stage-05-a-singleton-evidence-20260922.mjs',preserve=()=>JSON.parse(execFileSync(process.execPath,[previousCheck,'--check'],{encoding:'utf8'})),before=preserve();
const renders=[root+'.stage-05-a-binding-render-20260922.mjs',root+'.stage-05-a-restore-render-20260922.mjs'];
const rendered=renders.map(path=>JSON.parse(execFileSync(process.execPath,[path,'--check'],{encoding:'utf8'})));
const tests=[root+'.stage-05-a-binding-20260922.test.mjs',root+'.stage-05-a-restore-20260922.test.mjs'],adjacent=JSON.parse(readFileSync(previous,'utf8')).run.command.filter(s=>s.endsWith('.test.mjs'));
const paths=[root+'.stage-05-a-history-evidence-20260922.mjs',previous,previousCheck,...renders,...rendered.map(r=>r.path),...tests,root+'.stage-05-a-binding-body-20260922.ts',root+'.stage-05-a-restore-body-20260922.ts','skeleton/runtime/src/deployment-binding-v4.ts','skeleton/runtime/src/deployment-binding-v4-authority.ts',...adjacent];
const inputs=paths.map(path=>({path,sha256:sha(path)})),receipt=root+'stage-05-a-history-evidence-20260922.json';
if(process.argv.includes('--check')){
 const r=JSON.parse(readFileSync(receipt,'utf8'));assert.deepEqual(r.inputs,inputs);assert.deepEqual(r.before,before);assert.deepEqual(r.after,before);assert.deepEqual(r.rendered,rendered);assert.equal(r.run.tests,787);assert.equal(r.run.exitCode,0);
 console.log(JSON.stringify({status:'PASS exact private A binding/restore generation and predecessor pins; tests NOT rerun',sha256:sha(receipt),frozenRuntimeFiles:345}));process.exit(0);
}
assert(!existsSync(receipt),'append-only evidence');
const args=['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs','--test','--test-reporter=spec',...tests,...adjacent];
const result=spawnSync(process.execPath,args,{encoding:'utf8',timeout:60000,maxBuffer:8_000_000});assert.equal(result.status,0,result.stdout+result.stderr);
for(const [key,n]of Object.entries({tests:787,pass:787,fail:0,cancelled:0,skipped:0,todo:0}))assert.match(result.stdout,new RegExp('(?:^|\n)ℹ '+key+' '+n+'(?:\r?\n|$)'));
assert.deepEqual(paths.map(path=>({path,sha256:sha(path)})),inputs);const after=preserve();assert.deepEqual(after,before);
const r={status:'PASS private A binding/member/publication-history and restore-lineage generation; C04 and Stage5 INCOMPLETE',recordedAt:new Date().toISOString(),inputs,before,after,rendered,
 run:{node:process.version,command:[process.execPath,...args],exitCode:result.status,signal:result.signal,stdout:result.stdout,stderr:result.stderr,tests:787,bindingTargeted:19,restoreTargeted:12,adjacent:756,pass:787,fail:0,cancelled:0,skipped:0,todo:0,executedMutants:11},
 evidence:[
  'Both generation successors preserve their exact preceding private source prefix. Fixed unfiltered queries project every binding/member/restore column plus required physical rowids, with storage tags, original BLOB bytes and lossless signed-64 integers. No reader/role, SQL authority, opener or runtime export is added.',
  'All retained binding parents are decoded by the one existing canonical envelope parser. Their canonical payload, identity, product-set/image/scope scalars and declared member count must match. Every derived member coordinate and exact asset-array bytes are checked in both coverage directions; orphan, missing, extra and duplicate ordinals fail. The shared full-to-bare converter is used for configuration and bundle values.',
  'Publication epochs start at one and are contiguous in the fixed query order; next counter is exact and the sole active pointer is the last retained triple. Positive unique rowids and creation attribution/time/deployment domains are enforced; historical creation epochs may be older than the current restored deployment. Agent-key bijection and per-Agent Session-key uniqueness follow the existing spec without a new parent read.',
  'Restore history validates canonical lowercase UUID shape without a v4-only restriction, exact full digest and raw text domains, positive unique storage ids/operation identities, every expected-to-claimed +1 edge from one and exact termination at the singleton deployment epoch. Timestamps need not be monotonic: a real decreasing-clock positive is retained.',
  'Real complete two-Session graphs on both drivers exercise empty and two-binding states, native FK-clean old-parent/member corruption, missing members, counter/no-reactivation, two restores, missing restore edges, malformed text and invalid rowids. One actual restored graph composes all three private A predicates from the final generated successor in one native read transaction.',
  'All 36 binding/member plus 13 restore projection storage tags, every duplicated canonical coordinate, original byte/domain faults, lossless integer failures and precise unexpected codec failure propagation are checked. Eleven executed omission mutants, strict source/types/render and 756 predecessor records pass.',
 ],
 limits:[
  'Private row/history generation only, not completed C04 integration or an applied runtime postimage. Canonical deployment-model capture/provenance, same-source client equality, standard/U13 A-owned captured context and R-authenticated construction/assert/use remain required.',
  'Preceding exact structural/FK/PS/PP gates are necessary. Isolated local shape intentionally accepts a well-shaped absent service; native FK checks reject it. R product/asset/config semantic evidence, exact asset-reference/currentness relation and the historical-versus-current read disposition remain separate owner/authority obligations. No A-to-R reader is granted here.',
  'Restore validates retained input shape and lineage only. It does not prove filesystem canonicality, no-follow/ownership/contents, limits material or immutable-input digest recomputation. Stage9 filesystem behavior is not pulled forward and no unavailable evidence is fabricated.',
  'The passing read predicates do not implement missing current-C/model-selector/publication writer guards or prove SQL write-time no-reactivation across all hostile writers. Exact frozen schema remains unchanged; those required source/realization corrections keep their existing ownership.',
  'The all-owner construction barrier, complete C04 acquisition, F15/F16/F18/API/source/root closure, whole Stage5 single Opus review and formal intended RED/GREEN remain outstanding. All 345 runtime files, branch, HEAD, index and prior receipts are preserved. No compatibility, alias, migration, fallback, second opener or partial publisher.',
 ]};
const text=JSON.stringify(r,null,2)+'\n';execFileSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+receipt+'\n'+text.trimEnd().split('\n').map(s=>'+'+s).join('\n')+'\n*** End Patch'});
console.log(JSON.stringify({path:receipt,sha256:hash(text),binding:19,restore:12,adjacent:756,total:787}));
