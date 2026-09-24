// Applies only an explicitly dispositioned complete annex. No reset/clean/staging/commit.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const [indexPath,mode,dispositionPath,evidencePath]=process.argv.slice(2);
assert.match(indexPath??'',/^docs\/research\/stage-04-complete-source-and-test-annex-20260916-r[1-9][0-9]*\.json$/u);
assert.ok(mode==='tests'||mode==='source');
assert.match(dispositionPath??'',/^docs\/reviews\/internal-alpha\/stage-04-[a-z0-9-]+-20260916\.md$/u);
assert.match(evidencePath??'',/^docs\/reviews\/internal-alpha\/stage-04-[a-z0-9-]+-20260916\.json$/u);
assert.equal(existsSync(evidencePath),false);
const sha=b=>createHash('sha256').update(b).digest('hex');
const run=(c,a)=>execFileSync(c,a,{encoding:'utf8'}).trim();
const index=JSON.parse(readFileSync(indexPath)),annex=readFileSync(index.annex.path);
assert.equal(sha(annex),index.annex.sha256);
for (const pin of index.context) assert.equal(sha(readFileSync(pin.path)),pin.sha256,pin.path);
const disposition=readFileSync(dispositionPath,'utf8');
assert.ok(/^STATUS: READY FOR FORMAL RED\/GREEN$/mu.test(disposition)&&disposition.includes(index.annex.sha256),
  'Explicit current-byte disposition and delegated acceptance required');
const reviewPath='docs/reviews/internal-alpha/stage-04-session-local-annex-review-result-20260916.json';
const review=JSON.parse(readFileSync(reviewPath));
// Final local repairs may have a later annex revision; preserve the actual reviewed input.
assert.ok(disposition.includes(review.annex.sha256),'Disposition must bind actual reviewed bytes as well as selected final bytes');
assert.equal(review.code,0);assert.equal(review.pinsUnchanged,true);assert.equal(review.init.model,'claude-opus-5');
assert.ok(review.result&&!review.result.is_error);
if(mode==='source'){
 const red=JSON.parse(readFileSync('docs/reviews/internal-alpha/stage-04-formal-red-20260916.json'));
 assert.equal(red.annexSha256,index.annex.sha256);
 assert.equal(red.status,'INTENDED FORMAL RED VERIFIED; NO SOURCE POSTIMAGE APPLIED');
 assert.notEqual(red.exitCode,0);assert.ok(red.intendedFailures.length>0);
 assert.equal(red.unexpectedFailures.length,0);assert.equal(red.loaderFailures.length,0);
 assert.equal(red.testCount,28);
 assert.ok(disposition.includes('SOURCE-ABSENCE RED IS NOT BEHAVIORAL CREDIT'));
 assert.equal(red.testSourceSha256,index.postimages.find(p=>p.path==='skeleton/runtime/src/stage-04-intended-red.test.ts')?.sha256);assert.equal(red.skipped,0);assert.equal(red.todo,0);
}
assert.equal(run('git',['branch','--show-current']),index.branch);assert.equal(run('git',['rev-parse','HEAD']),index.head);
assert.equal(sha(readFileSync(run('git',['rev-parse','--git-path','index']))),index.indexSha256);
const postimages=index.postimages.filter(p=>p.kind!=='frozen-review-tooling');
for(const p of index.postimages){assert.equal(sha(annex.subarray(p.sourceStartByte,p.sourceStartByte+p.bytes)),p.sha256,p.path);assert.equal(sha(readFileSync(p.candidatePath)),p.sha256,p.path);}
// Validate the complete baseline plus the already applied exact test overlay before any mutation.
for(const p of index.baseline){
 const target='skeleton/runtime/'+p.path,post=postimages.find(x=>x.path===target);
 const expected=mode==='source'&&post?.kind==='test'?post.sha256:p.sha256;
 assert.equal(sha(readFileSync(target)),expected,target);
}
for(const p of postimages.filter(p=>p.preimageSha256===null)){
 const shouldExist=mode==='source'&&p.kind==='test';assert.equal(existsSync(p.path),shouldExist,p.path);
 if(shouldExist)assert.equal(sha(readFileSync(p.path)),p.sha256,p.path);
}
// Refuse extra/missing runtime files, not merely mismatched known paths.
const actualPaths=execFileSync('rg',['--files','--hidden','-g','!node_modules','-g','!dist'],{cwd:'skeleton/runtime',encoding:'utf8'}).trim().split('\n').sort();
const expectedPaths=[...index.baseline.map(p=>p.path),...(mode==='source'?postimages.filter(p=>p.kind==='test'&&p.preimageSha256===null).map(p=>p.path.slice('skeleton/runtime/'.length)):[])].sort();
assert.deepEqual(actualPaths,expectedPaths,'Repository runtime changed outside the exact baseline/test overlay');
const selected=postimages.filter(p=>mode==='tests'?p.kind==='test':p.kind!=='test');
const preimages=selected.map(p=>({path:p.path,source:existsSync(p.path)?readFileSync(p.path,'utf8'):null}));
if(mode==='source')for(const p of index.deleted)preimages.push({path:'skeleton/runtime/'+p.path,source:readFileSync('skeleton/runtime/'+p.path,'utf8')});
let patch='*** Begin Patch\n';
for(const p of selected){
 const source=annex.subarray(p.sourceStartByte,p.sourceStartByte+p.bytes).toString('utf8');assert.ok(source.endsWith('\n'));
 if(existsSync(p.path)){const before=readFileSync(p.path,'utf8');assert.ok(before.endsWith('\n'));patch+='*** Update File: '+p.path+'\n@@\n'+before.slice(0,-1).split('\n').map(l=>'-'+l).join('\n')+'\n';}
 else patch+='*** Add File: '+p.path+'\n';
 patch+=source.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n';
}
if(mode==='source')for(const p of index.deleted)patch+='*** Delete File: skeleton/runtime/'+p.path+'\n';
patch+='*** End Patch\n';
const r=spawnSync('apply_patch',[],{input:patch,encoding:'utf8',maxBuffer:4e6});assert.equal(r.status,0,r.stdout+r.stderr);
for(const p of selected)assert.equal(sha(readFileSync(p.path)),p.sha256,p.path);
if(mode==='source')for(const p of index.deleted)assert.equal(existsSync('skeleton/runtime/'+p.path),false);
assert.equal(sha(readFileSync(run('git',['rev-parse','--git-path','index']))),index.indexSha256);
const evidence={status:mode==='tests'?'TEST POSTIMAGES APPLIED; FORMAL INTENDED RED MUST FOLLOW':'EXACT SOURCE POSTIMAGES APPLIED; GREEN AND ALL EXITS STILL REQUIRED',mode,indexPath,indexSha256:sha(readFileSync(indexPath)),annex:index.annex,disposition:{path:dispositionPath,sha256:sha(disposition)},review:{path:reviewPath,sha256:sha(readFileSync(reviewPath))},applied:selected.map(({path,sha256,bytes,lf})=>({path,sha256,bytes,lf})),deleted:mode==='source'?index.deleted:[],preimages,head:index.head,indexSha256Preserved:index.indexSha256};
const out=JSON.stringify(evidence,null,2)+'\n';const saved=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+evidencePath+'\n'+out.slice(0,-1).split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(saved.status,0,saved.stdout+saved.stderr);
console.log(JSON.stringify({evidencePath,mode,applied:selected.length,annexSha256:index.annex.sha256}));
