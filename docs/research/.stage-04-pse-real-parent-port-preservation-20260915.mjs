// Append-only checkpoint. Never applies runtime postimages or claims Stage completion.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const hashFile = path => sha(readFileSync(path));
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const run = (command,args) => execFileSync(command,args,{encoding:'utf8'}).trim();
const pins = root => run('rg',['--files','--hidden','-g','!node_modules','-g','!dist',root]).split('\n').sort().map(path => {
  const bytes=readFileSync(path); return {path:path.slice(root.length+1),sha256:sha(bytes),bytes:bytes.length,lf:bytes.toString('utf8').split('\n').length-1};
});
const runtime='/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime';
const destination='docs/research/stage-04-session-local-preservation-20260915-r18.json';
assert.equal(existsSync(destination),false);
const previousPath='docs/research/stage-04-session-local-preservation-20260915-r17.json';
assert.equal(hashFile(previousPath),'321db20c5d76d8f1336c6a91023150ab7466a22cd7293200978af2a4660fc129');
const previous=json(previousPath), r1=json('docs/research/stage-04-complete-source-and-test-annex-20260914-r1.json'),
  r2=json('docs/research/stage-04-complete-source-and-test-annex-20260914-r2.json');
assert.equal(run('git',['branch','--show-current']),previous.branch);
assert.equal(run('git',['rev-parse','HEAD']),previous.head);
assert.equal(hashFile(run('git',['rev-parse','--git-path','index'])),previous.indexSha256);
assert.deepEqual(pins('skeleton/runtime'),r2.baseline);
// The historical r1 temporary directory is incomplete. Never silently reconstruct it.
// Its full immutable candidate remains verifiable from the exact annex + unchanged baseline.
const r1Body=readFileSync(r1.annex.path),r1Missing=[];
for (const pin of r1.candidate) {
  const path=r1.runtime+'/'+pin.path;
  if (existsSync(path)) assert.equal(hashFile(path),pin.sha256,path);
  else r1Missing.push(pin.path);
  const literal=r1.postimages.find(entry=>entry.path==='skeleton/runtime/'+pin.path);
  const bytes=literal?r1Body.subarray(literal.sourceStartByte,literal.sourceStartByte+literal.bytes):readFileSync('skeleton/runtime/'+pin.path);
  assert.equal(sha(bytes),pin.sha256,'frozen r1 reconstruction '+pin.path);
}
assert.deepEqual(pins(r2.runtime),r2.candidate);
for (const annex of [r1.annex,r2.annex]) assert.equal(hashFile(annex.path),annex.sha256);
const candidate=pins(runtime), compact=rows=>rows.map(({path,sha256})=>({path,sha256}));
const evidencePaths=["stage-04-session-local-aggregate-20260915-r29.json","stage-04-final-candidate-audit-20260914-r41.json","stage-04-pse-real-parent-port-status-20260915-r5.json","stage-04-expiry-current-owner-red-20260915-r7.json","stage-04-expiry-atomic-20260915-r8.json","stage-04-expiry-retained-history-20260915-r4.json","stage-04-retention-event-postimage-20260915-r7.json","stage-04-retention-event-adversarial-20260915-r6.json","stage-04-retention-hot-admission-20260915-r6.json","stage-04-retention-terminal-restore-20260915-r5.json"].map(path=>"docs/research/"+path);
const evidence=evidencePaths.map(path=>{
  const receipt=json(path);
  assert.equal(receipt.inputsUnchanged,true,path);
  assert.deepEqual(compact(receipt.inputPins),compact(candidate),path+' input');
  assert.deepEqual(compact(receipt.outputPins),compact(candidate),path+' output');
  for (const [field,hash] of [['testSource','testSourceSha256'],['testChildSource','testChildSourceSha256'],['clockSource','clockSourceSha256'],['library','librarySha256']])
    if (receipt[field]) assert.equal(hashFile(receipt[field]),receipt[hash],path+':'+field);
  for (const pin of receipt.inputToolingPins??[]) assert.equal(hashFile(pin.path),pin.sha256,pin.path);
  const stdout=receipt.stdout??'', count=name=>Number(stdout.match(new RegExp('(?:#|ℹ) '+name+' (\\d+)'))?.[1]??0);
  const checks=receipt.checks?.map(({name,exitCode})=>({name,exitCode}));
  if (checks) assert.ok(checks.every(check=>check.exitCode===0));
  else { assert.equal(receipt.exitCode,0,path); assert.ok(count("tests")>0,path); assert.equal(count("fail"),0,path); assert.equal(count("pass"),count("tests"),path); }
  return {path,sha256:hashFile(path),exitCode:receipt.exitCode,tests:count('tests'),pass:count('pass'),fail:count('fail'),checks};
});
const changesSinceR17=candidate.filter(pin=>previous.candidate.find(old=>old.path===pin.path)?.sha256!==pin.sha256);
const changesSinceR2=candidate.filter(pin=>r2.candidate.find(old=>old.path===pin.path)?.sha256!==pin.sha256);
const diffChecks=changesSinceR2.map(pin=>{
  const old=r2.candidate.some(old=>old.path===pin.path)?r2.runtime+'/'+pin.path:'/dev/null';
  const result=spawnSync('git',['diff','--no-index','--check',old,runtime+'/'+pin.path],{encoding:'utf8'});
  assert.ok(result.status===0||result.status===1);assert.equal(result.stdout,'');assert.equal(result.stderr,'');
  return {path:pin.path,exitCode:result.status,stdout:result.stdout,stderr:result.stderr};
});
assert.deepEqual(pins(runtime),candidate);
const manifest=readFileSync(runtime+'/src/platform/final-v12-active-position-manifest.ts');
const result={
  status:'ISOLATED PSE AND ORDINARY REAL-PARENT LEAVES VERIFIED; COMPLETE EXPIRY COVERAGE OPEN; NOT ANNEX, FORMAL IMPLEMENTATION OR STAGE COMPLETE',
  recordedAt:new Date().toISOString(),goalStatusObserved:'ACTIVE',branch:previous.branch,head:previous.head,indexSha256:previous.indexSha256,
  repositoryBaselineUnchanged:true,frozenR1TemporaryDirectoryComplete:false,frozenR2Unchanged:true,r1AnnexUnchanged:true,r2AnnexUnchanged:true,
  r1TemporaryDirectory:{expectedFiles:r1.candidate.length,presentUnchanged:r1.candidate.length-r1Missing.length,missing:r1Missing,
    allCandidateBytesVerifiedFromFrozenAnnexAndBaseline:true,qualification:'Observed historical temp-directory loss; cause unverified. No files restored, overwritten or removed. Current r2 and active candidate remain complete.'},
  runtime,candidate,changesSinceR17,changesSinceR2,diffChecks,evidence,allLatestEvidencePinsMatch:true,
  evidenceHelperSha256:hashFile('docs/research/.stage-04-session-local-check-20260915.mjs'),
  manifest:{positions:1823,physicalObjects:656,totalObjects:660,tables:87,bytes:manifest.length,sha256:sha(manifest),preparedDmlPerDriver:261},
  previousPreservation:{path:previousPath,sha256:hashFile(previousPath)},
  priorUnexplainedFailures:previous.priorUnexplainedFailures,
  completedPseLeafPort:{path:'docs/research/stage-04-pse-real-parent-port-status-20260915-r5.json',tests:74,pass:74,fail:0,aggregateIncludesBothFullFiles:true,
    qualification:'All old 72 cases retained and two retention CAS probes added. Complete real genesis/lifecycle/proof histories replace abbreviated parent fixtures. WARM checks only the actual unchanged physical CHECK expression; no WARM transition credit. Above-zero NULL Workspace proof positive belongs to actual atomic expiry, not an ABSENT publisher.'},
  completedOrdinaryLeafPort:{historicalReceipt:previous.completedOrdinaryLeafPort.path,tests:58,pass:58,fail:0,currentAggregateIncludesBothFullFiles:true},
  retainedPseAttempts:['r1','r2','r3','r4'].map(revision=>({path:'docs/research/stage-04-pse-real-parent-port-status-20260915-'+revision+'.json',qualification:'Preserved test-port attempt, not an intended security RED.'})),
  scopeQualification:'Seven test/helper/TypeScript-boundary paths changed since r17; no production source or schema changes. The 74-file aggregate includes both PSE and ordinary leaves; separate expiry 8+48+2 and retention 52 are not double-counted. Complete EXPIRED startup/return/reuse/GC, remaining fences/concurrency/nullable-key/counters and full annex/formal gates remain. No external-effect or Stage-8/9 credit.',
  preservationScriptSha256:hashFile('docs/research/.stage-04-pse-real-parent-port-preservation-20260915.mjs'),
};
const bytes=JSON.stringify(result,null,2)+'\n';
const write=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+destination+'\n'+bytes.trimEnd().split('\n').map(line=>'+'+line).join('\n')+'\n*** End Patch\n',encoding:'utf8'});
assert.equal(write.status,0,write.stderr);
console.log(JSON.stringify({destination,sha256:hashFile(destination),files:candidate.length,changesSinceR17:changesSinceR17.length,changesSinceR2:changesSinceR2.length}));
