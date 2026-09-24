// Read-only completion evidence assembly; does not advance a stage or mutate runtime.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
const destination='docs/reviews/internal-alpha/stage-04-formal-completion-evidence-20260916.json';
assert.equal(existsSync(destination),false);
const sha=b=>createHash('sha256').update(b).digest('hex');
const json=p=>JSON.parse(readFileSync(p));
const run=(c,a)=>execFileSync(c,a,{encoding:'utf8'}).trim();
const root='skeleton/runtime';
const indexPath='docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json';
const index=json(indexPath),reviewed=json(index.reviewedInput.path);
assert.equal(sha(readFileSync(index.annex.path)),index.annex.sha256);
assert.equal(run('git',['branch','--show-current']),index.branch);
assert.equal(run('git',['rev-parse','HEAD']),index.head);
assert.equal(sha(readFileSync(run('git',['rev-parse','--git-path','index']))),index.indexSha256);
const compact=p=>p.map(({path,sha256})=>({path,sha256}));
const observed=run('rg',['--files','--hidden','-g','!node_modules','-g','!dist',root]).split('\n').sort().map(path=>{
 const bytes=readFileSync(path);return {path:path.slice(root.length+1),sha256:sha(bytes),bytes:bytes.length,lf:bytes.filter(c=>c===10).length};
});
assert.deepEqual(observed,index.candidate,'repository must exactly equal selected complete candidate');
for(const pin of reviewed.candidate)assert.equal(sha(readFileSync(reviewed.runtime+'/'+pin.path)),pin.sha256);
const counts=stdout=>Object.fromEntries(['tests','pass','fail','skipped','todo','cancelled'].map(n=>[n,Number(stdout.match(new RegExp('(?:#|ℹ) '+n+' (\\d+)'))?.[1]??-1)]));
function green(path){
 const r=json(path);assert.equal(r.inputsUnchanged,true,path);
 assert.deepEqual(compact(r.inputPins),compact(observed),path+' input');
 assert.deepEqual(compact(r.outputPins),compact(observed),path+' output');
 if(r.checks){assert.ok(r.checks.every(c=>c.exitCode===0));return {path,sha256:sha(readFileSync(path)),checks:r.checks.map(c=>({name:c.name,exitCode:c.exitCode}))};}
 assert.equal(r.exitCode,0,path);const n=counts(r.stdout);assert.ok(n.tests>0);assert.equal(n.tests,n.pass);for(const k of ['fail','skipped','todo','cancelled'])assert.equal(n[k],0,path+':'+k);
 return {path,sha256:sha(readFileSync(path)),counts:n};
}
const formalEvidence=[
 'docs/research/stage-04-formal-smallest-green-20260916.json',
 'docs/research/stage-04-formal-aggregate-green-20260916-r2.json',
 'docs/research/stage-04-formal-green-audit-20260916-r1.json',
].map(green);
const isolatedEvidence=index.evidence.map(p=>{assert.equal(sha(readFileSync(p.path)),p.sha256);return green(p.path);});
const redPath='docs/reviews/internal-alpha/stage-04-formal-red-20260916.json',red=json(redPath);
assert.equal(red.status,'INTENDED FORMAL RED VERIFIED; NO SOURCE POSTIMAGE APPLIED');
assert.equal(red.annexSha256,index.annex.sha256);assert.equal(red.intendedFailures.length,28);
assert.equal(red.unexpectedFailures.length,0);assert.equal(red.loaderFailures.length,0);
const applications=['test','source'].map(mode=>{
 const path='docs/reviews/internal-alpha/stage-04-formal-'+mode+'-application-20260916.json',r=json(path);
 assert.equal(r.annex.sha256,index.annex.sha256);return {path,sha256:sha(readFileSync(path)),applied:r.applied.length,deleted:r.deleted.length};
});
const dispositionPath='docs/reviews/internal-alpha/stage-04-session-local-annex-disposition-20260916.md';
const disposition=readFileSync(dispositionPath,'utf8');
assert.match(disposition,/^STATUS: READY FOR FORMAL RED\/GREEN$/mu);
assert.ok(disposition.includes(index.annex.sha256)&&disposition.includes(index.reviewedInput.annex.sha256));
const diff=spawnSync('git',['diff','--check'],{encoding:'utf8'});assert.equal(diff.status,0);assert.equal(diff.stdout+diff.stderr,'');
const repairDiffs=index.repairedPaths.map(path=>{
 const r=spawnSync('git',['diff','--no-index','--check',reviewed.runtime+'/'+path,root+'/'+path],{encoding:'utf8'});
 assert.ok(r.status===0||r.status===1);assert.equal(r.stdout+r.stderr,'');return {path,exitCode:r.status};
});
const firstAggregatePath='docs/research/stage-04-formal-aggregate-green-20260916.json';
const firstAggregate=json(firstAggregatePath);assert.equal(firstAggregate.exitCode,1);assert.equal(counts(firstAggregate.stdout).fail,3);
assert.deepEqual(compact(firstAggregate.inputPins),compact(observed));assert.deepEqual(compact(firstAggregate.outputPins),compact(observed));
const diagnosticPath='docs/research/stage-04-formal-failure-diagnostic-20260916-r1.json';
const diagnostic=json(diagnosticPath);assert.equal(diagnostic.exitCode,0);assert.equal(counts(diagnostic.stdout).pass,750);
const formalFailure={path:firstAggregatePath,sha256:sha(readFileSync(firstAggregatePath)),counts:counts(firstAggregate.stdout),diagnosticPath,diagnosticSha256:sha(readFileSync(diagnosticPath)),qualification:'Three unexpected normal setup/progression failures remain causally unexplained. Diagnostic 750/750 and a later full PASS are not a causal repair. No production changes or automatic retries.'};
const artifact={formalFailure,status:'FORMAL STAGE-4 POSTIMAGE GATES PASS; RECEIPT/PLAN/HANDOFF STILL REQUIRED',recordedAt:new Date().toISOString(),branch:index.branch,head:index.head,indexSha256:index.indexSha256,
 indexPath,indexFileSha256:sha(readFileSync(indexPath)),annex:index.annex,repositoryPins:observed,repositoryExactlyMatchesSelectedCandidate:true,
 preservedReviewedInput:index.reviewedInput,applications,formalRed:{path:redPath,sha256:sha(readFileSync(redPath)),intended:28,unexpected:0,loader:0,qualification:'Source-absence/source-contract RED, not behavioral credit'},
 formalEvidence,isolatedEvidence,disposition:{path:dispositionPath,sha256:sha(Buffer.from(disposition))},repairDiffs,diffCheck:'PASS',
 qualifications:['One substantive Claude review, ordinary local repairs; no second external PASS claimed','Both configured TypeScript projects, not whole-tree typecheck','Synthetic SQL and selected scalar projections, not authenticated external effects','Same-process mixed-native writer counterexample remains; cross-process PASS is not its repair','No Stage8/9 behavior or configured global publication'],
 gitStatusPorcelain:run('git',['status','--porcelain=v1','--untracked-files=all']),verifierSha256:sha(readFileSync('docs/research/.stage-04-verify-formal-stage4-20260916.mjs'))};
const body=JSON.stringify(artifact,null,2)+'\n';const result=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+destination+'\n'+body.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(result.status,0,result.stderr);
console.log(JSON.stringify({destination,sha256:sha(readFileSync(destination)),files:observed.length,formalEvidence:formalEvidence.length,isolatedEvidence:isolatedEvidence.length}));
