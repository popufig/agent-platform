// Complete literal freeze only; no repository runtime postimage application.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const runtime='/tmp/agent-platform-stage4-commit-keys-lifecycle-20260914/skeleton/runtime';
const sha=b=>createHash('sha256').update(b).digest('hex');
const run=(c,a)=>execFileSync(c,a,{encoding:'utf8'}).trim();
const revision=process.argv[2]; assert.match(revision??'',/^r[1-9][0-9]*$/u);
const stem=`docs/research/stage-04-complete-source-and-test-annex-20260914-${revision}`;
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
const auxiliary=['docs/research/.stage-04-expand-active-physical-manifest.mjs','docs/research/.stage-04-commit-keys-inventory.mjs','docs/research/.stage-04-manifest-contract-exhaustiveness-20260914.mjs'];
for(const path of auxiliary){const b=readFileSync(path);postimages.push({path,candidatePath:path,preimageSha256:null,sha256:sha(b),bytes:b.length,lf:b.filter(c=>c===10).length,kind:'frozen-review-tooling'});}
const prefacePath='docs/research/stage-04-lifecycle-repair-checkpoint-preface-20260914.md';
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
 'docs/research/stage-04-commit-boundary-material-gate-20260911.md',prefacePath];
const context=contextPaths.map(path=>({path,sha256:sha(readFileSync(path))}));
const index={status:'COMPLETE AVAILABLE LITERAL CHECKPOINT; WORKSPACE EXPIRY MATERIAL GATE OPEN; NOT IMPLEMENTATION-READY',runtime,branch:run('git',['branch','--show-current']),head:run('git',['rev-parse','HEAD']),indexSha256,repositoryRuntimeSha256,baseline,candidate,deleted,postimages,context,annex:{path:stem+'.md',sha256:sha(bytes),bytes:bytes.length,lf:bytes.filter(c=>c===10).length}};
function add(path,body){const s=Buffer.isBuffer(body)?body.toString('utf8'):body;assert.equal(existsSync(path),false);const r=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+path+'\n'+s.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(r.status,0,r.stdout+r.stderr);assert.equal(sha(readFileSync(path)),sha(body));}
add(stem+'.md',bytes);add(stem+'.json',JSON.stringify(index,null,2)+'\n');
const frozen=readFileSync(stem+'.md');
for(const p of postimages){assert.equal(sha(frozen.subarray(p.sourceStartByte,p.sourceStartByte+p.bytes)),p.sha256,p.path);assert.equal(sha(readFileSync(p.candidatePath)),p.sha256,p.path);}
console.log(JSON.stringify({annex:index.annex,index:stem+'.json',indexSha256:sha(readFileSync(stem+'.json')),literalPostimages:postimages.length,baselineFiles:baseline.length,candidateFiles:candidate.length,deleted:deleted.map(p=>p.path)},null,2));
