// Complete literal freeze only; no repository runtime postimage application.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const runtime='/tmp/agent-platform-stage4-session-local-repaired-20260916/skeleton/runtime';
const sha=b=>createHash('sha256').update(b).digest('hex');
const run=(c,a)=>execFileSync(c,a,{encoding:'utf8'}).trim();
const revision=process.argv[2]; assert.match(revision??'',/^r[1-9][0-9]*$/u);
const stem=`docs/research/stage-04-complete-source-and-test-annex-20260916-${revision}`;
assert.equal(existsSync(stem+'.md'),false); assert.equal(existsSync(stem+'.json'),false);
assert.equal(run('git',['branch','--show-current']),'feat/assistant-ui-agent-messaging');
assert.equal(run('git',['rev-parse','HEAD']),'0d6c56d9bf17a468300880ee98086d32f1b72a3d');
const indexSha256=sha(readFileSync(run('git',['rev-parse','--git-path','index'])));
assert.equal(indexSha256,'405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b');
const paths=d=>execFileSync('rg',['--files','--hidden','-g','!node_modules','-g','!dist'],{cwd:d,encoding:'utf8'}).trim().split('\n').sort();
const pin=(base,p)=>{const b=readFileSync(base+'/'+p);return {path:p,sha256:sha(b),bytes:b.length,lf:b.filter(c=>c===10).length};};
const base='skeleton/runtime',baselinePaths=paths(base),currentPaths=paths(runtime);
const hash=createHash('sha256');for(const p of baselinePaths)hash.update(base+'/'+p).update('\0').update(readFileSync(base+'/'+p));
const repositoryRuntimeSha256=hash.digest('hex');
assert.equal(repositoryRuntimeSha256,'4b4dd72cd9084d17d414d6d88c6ca78bac79bbb5f7ce037fffcd43ee559ee939');
const baseline=baselinePaths.map(p=>pin(base,p)),candidate=currentPaths.map(p=>pin(runtime,p));
const deleted=baseline.filter(p=>!currentPaths.includes(p.path));
assert.deepEqual(deleted.map(p=>p.path),['src/platform/registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts']);
const postimages=candidate.filter(p=>baseline.find(b=>b.path===p.path)?.sha256!==p.sha256)
  .sort((a,b)=>Number(a.path.endsWith('/final-v12-active-position-manifest.ts'))-Number(b.path.endsWith('/final-v12-active-position-manifest.ts'))||a.path.localeCompare(b.path,'en'))
  .map(p=>({...p,path:base+'/'+p.path,candidatePath:runtime+'/'+p.path,preimageSha256:baseline.find(b=>b.path===p.path)?.sha256??null,kind:p.path.endsWith('.test.ts')||p.path.includes('test-support')?'test':p.path.startsWith('src/')?'source':'configuration'}));
const preservationPath='docs/research/stage-04-session-local-preservation-20260915-r20.json';
assert.equal(sha(readFileSync(preservationPath)),'01b262c38ea329e8b1826f36734ea74700d3c6e3488b8b08d30cdb8a60c85b47');
const preservation=JSON.parse(readFileSync(preservationPath));
const reviewedPath='docs/research/stage-04-complete-source-and-test-annex-20260916-r1.json';
const reviewed=JSON.parse(readFileSync(reviewedPath));
assert.equal(sha(readFileSync(reviewed.annex.path)),reviewed.annex.sha256);
assert.deepEqual(paths(reviewed.runtime).map(p=>pin(reviewed.runtime,p)),reviewed.candidate);
assert.deepEqual(candidate.map(p=>p.path),reviewed.candidate.map(p=>p.path));
const repairedPaths=candidate.filter(p=>reviewed.candidate.find(old=>old.path===p.path).sha256!==p.sha256).map(p=>p.path);
assert.deepEqual(repairedPaths,['package.json','src/platform/final-v12-active-position-manifest.test.ts','src/platform/final-v12-active-position-manifest.ts','src/platform/final-v12-unknown-commit-temporal-carrier.test.ts','src/platform/final-v12-unknown-commit-temporal-carrier.ts','src/platform/session-retirement-v12-schema.ts','src/stage-04-intended-red.test.ts','src/stage-04-owner-boundary.test.ts']);
const evidencePaths=[
  "docs/research/stage-04-reviewed-repair-aggregate-20260916-r1.json",
  "docs/research/stage-04-reviewed-repair-audit-20260916-r1.json",
  "docs/research/stage-04-expiry-concurrency-20260916-r5.json",
  "docs/research/stage-04-recovery-observation-20260916-r4.json",
  "docs/research/stage-04-expiry-current-owner-red-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expiry-atomic-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expiry-retained-history-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-retention-event-postimage-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-retention-event-adversarial-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-retention-hot-admission-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-retention-terminal-restore-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expired-startup-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expiry-fences-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expiry-fleet-claim-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expiry-current-c-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expiry-active-status-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-expiry-domain-reviewed-repair-20260916-r1.json",
  "docs/research/stage-04-session-local-domain-reviewed-repair-20260916-r1.json"
];
const evidence=evidencePaths.map(path=>{const r=JSON.parse(readFileSync(path));assert.equal(r.inputsUnchanged,true);const compact=p=>p.map(({path,sha256})=>({path,sha256}));assert.deepEqual(compact(r.inputPins),compact(candidate));assert.deepEqual(compact(r.outputPins),compact(candidate));if(r.checks)assert.ok(r.checks.every(c=>c.exitCode===0));else { assert.equal(r.exitCode,0); const count=n=>Number(r.stdout.match(new RegExp('(?:#|ℹ) '+n+' (\\d+)'))?.[1]??-1); assert.ok(count('tests')>0,path);assert.equal(count('pass'),count('tests'),path);assert.equal(count('fail'),0,path);assert.equal(count('skipped'),0,path);assert.equal(count('cancelled'),0,path);assert.equal(count('todo'),0,path); }return {path,sha256:sha(readFileSync(path))};});
const historicalCounterexample='docs/research/stage-04-expiry-concurrency-20260916-r2.json';
const auxiliarySet=new Set(['docs/research/.stage-04-expand-active-physical-manifest-20260916.mjs','docs/research/.stage-04-commit-keys-inventory.mjs','docs/research/.stage-04-manifest-contract-exhaustiveness-20260916.mjs','docs/research/.stage-04-reviewed-repair-audit-20260916.mjs','docs/research/.stage-04-reviewed-repair-check-20260916.mjs','docs/research/.stage-04-apply-reviewed-session-local-annex-20260916.mjs','docs/research/.stage-04-record-session-local-formal-red-20260916.mjs','docs/research/.stage-04-formal-green-check-20260916.mjs','docs/research/.stage-04-formal-green-audit-20260916.mjs']);
for(const path of [...evidencePaths,historicalCounterexample]){const r=JSON.parse(readFileSync(path));for(const [key,hash]of[['testChildSource','testChildSourceSha256'],['testSource','testSourceSha256'],['clockSource','clockSourceSha256']])if(r[key]){assert.equal(sha(readFileSync(r[key])),r[hash]);auxiliarySet.add(r[key]);}for(const p of r.inputToolingPins??[]){assert.equal(sha(readFileSync(p.path)),p.sha256);if(p.path.startsWith('docs/'))auxiliarySet.add(p.path);}}
const auxiliary=[...auxiliarySet].sort();
for(const path of auxiliary){const b=readFileSync(path);postimages.push({path,candidatePath:path,preimageSha256:null,sha256:sha(b),bytes:b.length,lf:b.filter(c=>c===10).length,kind:'frozen-review-tooling'});}
const prefacePath='docs/research/stage-04-reviewed-repair-annex-preface-20260916.md';
let bytes=Buffer.from(readFileSync(prefacePath,'utf8')+'\n## Exact literal index\n\n');
const append=s=>{bytes=Buffer.concat([bytes,Buffer.from(s)]);};
append('| Path | Kind | SHA-256 | LF / bytes |\n|---|---|---|---:|\n');
for(const p of postimages)append(`| \`${p.path}\` | ${p.kind} | \`${p.sha256}\` | ${p.lf} / ${p.bytes} |\n`);
append('\n## Explicit deletion\n\n');
for(const p of deleted)append(`\`skeleton/runtime/${p.path}\`: remove exact preimage SHA-256 \`${p.sha256}\`; no alias/re-export.\n`);
append('\n## Complete raw UTF-8 literal bodies\n\n');
for(const p of postimages){
  const body=readFileSync(p.candidatePath),s=body.toString('utf8');assert.deepEqual(Buffer.from(s),body);assert.ok(s.endsWith('\n'));assert.equal(s.includes('\r'),false,p.path);assert.equal(s.includes('\0'),false,p.path);
  const fence='~'.repeat(32);assert.equal(s.includes(fence),false);
  append(`\n### ${p.path}\n\nSHA-256: \`${p.sha256}\`; LF: ${p.lf}; bytes: ${p.bytes}.\n\n${fence}text\n`);
  p.sourceStartByte=bytes.length;append(body);assert.equal(bytes.length-p.sourceStartByte,p.bytes);append(fence+'\n');
}
const contextPaths=['AGENTS.md','docs/core-principles.md','docs/decisions.md','docs/falsified.md',
 'docs/specs/route-turn-authority.md','docs/specs/durable-store.md','docs/specs/lifecycle.md',
 'docs/research/stage-04-material-correction-scope-packet-20260905.md',
 'docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md',
 'docs/research/stage-04-claim-purpose-parent-scope-successor-20260910.md',
 'docs/research/stage-04-commit-boundary-material-gate-20260911.md',
 'docs/research/stage-04-session-local-parent-contract-20260915.md',
 'docs/reviews/internal-alpha/stage-04-expiry-scope-20260915-disposition.md',
 'docs/reviews/internal-alpha/stage-04-complete-annex-review-result-20260914.json',
 preservationPath,historicalCounterexample,'docs/research/stage-04-private-realtime-feasibility-20260915.json',prefacePath,reviewedPath,reviewed.annex.path,'docs/reviews/internal-alpha/stage-04-session-local-annex-review-result-20260916.json',...evidencePaths];
const context=contextPaths.map(path=>({path,sha256:sha(readFileSync(path))}));
const index={status:'COMPLETE LOCALLY REPAIRED SUCCESSOR TO SOLE REVIEW; NOT EXTERNALLY RE-REVIEWED OR IMPLEMENTED',reviewedInput:{path:reviewedPath,annex:reviewed.annex},repairedPaths,runtime,branch:run('git',['branch','--show-current']),head:run('git',['rev-parse','HEAD']),indexSha256,repositoryRuntimeSha256,baseline,candidate,deleted,postimages,context,evidence,historicalCounterexample:{path:historicalCounterexample,sha256:sha(readFileSync(historicalCounterexample)),qualification:"Historical r19 pins; unresolved same-process mixed native writer boundary, not a current passing test"},annex:{path:stem+'.md',sha256:sha(bytes),bytes:bytes.length,lf:bytes.filter(c=>c===10).length}};
function add(path,body){const s=Buffer.isBuffer(body)?body.toString('utf8'):body;assert.equal(existsSync(path),false);const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(sha(readFileSync(path)),sha(body));}
add(stem+'.md',bytes);add(stem+'.json',JSON.stringify(index,null,2)+'\n');
const frozen=readFileSync(stem+'.md');
for(const p of postimages){assert.equal(sha(frozen.subarray(p.sourceStartByte,p.sourceStartByte+p.bytes)),p.sha256,p.path);assert.equal(sha(readFileSync(p.candidatePath)),p.sha256,p.path);}
console.log(JSON.stringify({annex:index.annex,index:stem+'.json',indexSha256:sha(readFileSync(stem+'.json')),literalPostimages:postimages.length,baselineFiles:baseline.length,candidateFiles:candidate.length,deleted:deleted.map(p=>p.path)},null,2));
