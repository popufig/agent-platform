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
const destination='docs/research/stage-04-session-local-preservation-20260915-r19.json';
assert.equal(existsSync(destination),false);
const previousPath='docs/research/stage-04-session-local-preservation-20260915-r18.json';
assert.equal(hashFile(previousPath),'c409a843f5595d3b39b101973baba84665ee1480f46fc129c40e873bc831aa77');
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
const evidencePaths=["stage-04-session-local-aggregate-20260915-r29.json","stage-04-final-candidate-audit-20260914-r41.json","stage-04-pse-real-parent-port-status-20260915-r5.json","stage-04-expiry-current-owner-red-20260915-r7.json","stage-04-expiry-atomic-20260915-r8.json","stage-04-expiry-retained-history-20260915-r4.json","stage-04-retention-event-postimage-20260915-r7.json","stage-04-retention-event-adversarial-20260915-r6.json","stage-04-retention-hot-admission-20260915-r6.json","stage-04-retention-terminal-restore-20260915-r5.json","stage-04-expired-startup-20260916-r2.json","stage-04-expiry-fences-20260916-r1.json","stage-04-expiry-fleet-claim-20260916-r1.json","stage-04-expiry-concurrency-20260916-r3.json","stage-04-expiry-concurrency-20260916-r2.json"].map(path=>"docs/research/"+path);
const evidence=evidencePaths.map(path=>{
  const receipt=json(path);
  assert.equal(receipt.inputsUnchanged,true,path);
  assert.deepEqual(compact(receipt.inputPins),compact(candidate),path+' input');
  assert.deepEqual(compact(receipt.outputPins),compact(candidate),path+' output');
  for (const [field,hash] of [['testSource','testSourceSha256'],['testChildSource','testChildSourceSha256'],['clockSource','clockSourceSha256'],['library','librarySha256']])
    if (receipt[field]) assert.equal(hashFile(receipt[field]),receipt[hash],path+':'+field);
  for (const pin of receipt.inputToolingPins??[]) assert.equal(hashFile(pin.path),pin.sha256,pin.path);
  if(receipt.outputToolingPins)assert.deepEqual(receipt.outputToolingPins,receipt.inputToolingPins,path+' tooling');
  const stdout=receipt.stdout??'', count=name=>Number(stdout.match(new RegExp('(?:#|ℹ) '+name+' (\\d+)'))?.[1]??0);
  const checks=receipt.checks?.map(({name,exitCode})=>({name,exitCode}));
  if (checks) assert.ok(checks.every(check=>check.exitCode===0));
  else if(path.endsWith('stage-04-expiry-concurrency-20260916-r2.json')){
    assert.equal(receipt.exitCode,1);assert.equal(count('tests'),4);assert.equal(count('pass'),2);assert.equal(count('fail'),2);
    assert.match(stdout,/Missing expected exception/u);
  }
  else { assert.equal(receipt.exitCode,0,path); assert.ok(count("tests")>0,path); assert.equal(count("fail"),0,path); assert.equal(count("pass"),count("tests"),path); }
  return {path,sha256:hashFile(path),exitCode:receipt.exitCode,tests:count('tests'),pass:count('pass'),fail:count('fail'),checks};
});
const changesSinceR18=candidate.filter(pin=>previous.candidate.find(old=>old.path===pin.path)?.sha256!==pin.sha256);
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
  status:'ISOLATED EXPIRED STARTUP, RETURN, REUSE AND RETAINED GC HISTORY VERIFIED; ADMISSION/FLEET/CROSS-PROCESS PROBES PASS; SAME-PROCESS MIXED-WRITER COUNTEREXAMPLE RETAINED; NOT STAGE COMPLETE',
  recordedAt:new Date().toISOString(),goalStatusObserved:'ACTIVE',branch:previous.branch,head:previous.head,indexSha256:previous.indexSha256,
  repositoryBaselineUnchanged:true,frozenR1TemporaryDirectoryComplete:false,frozenR2Unchanged:true,r1AnnexUnchanged:true,r2AnnexUnchanged:true,
  r1TemporaryDirectory:{expectedFiles:r1.candidate.length,presentUnchanged:r1.candidate.length-r1Missing.length,missing:r1Missing,
    allCandidateBytesVerifiedFromFrozenAnnexAndBaseline:true,qualification:'Observed historical temp-directory loss; cause unverified. No files restored, overwritten or removed. Current r2 and active candidate remain complete.'},
  runtime,candidate,changesSinceR18,changesSinceR2,diffChecks,evidence,allLatestEvidencePinsMatch:true,
  evidenceHelperSha256:hashFile('docs/research/.stage-04-session-local-check-20260915.mjs'),
  manifest:{positions:1823,physicalObjects:656,totalObjects:660,tables:87,bytes:manifest.length,sha256:sha(manifest),preparedDmlPerDriver:261},
  previousPreservation:{path:previousPath,sha256:hashFile(previousPath)},
  priorUnexplainedFailures:previous.priorUnexplainedFailures,
  completedPseLeafPort:{path:'docs/research/stage-04-pse-real-parent-port-status-20260915-r5.json',tests:74,pass:74,fail:0,aggregateIncludesBothFullFiles:true,
    qualification:'All old 72 cases retained and two retention CAS probes added. Complete real genesis/lifecycle/proof histories replace abbreviated parent fixtures. WARM checks only the actual unchanged physical CHECK expression; no WARM transition credit. Above-zero NULL Workspace proof positive belongs to actual atomic expiry, not an ABSENT publisher.'},
  completedOrdinaryLeafPort:{historicalReceipt:previous.completedOrdinaryLeafPort.historicalReceipt,tests:58,pass:58,fail:0,currentAggregateIncludesBothFullFiles:true},
  retainedPseAttempts:['r1','r2','r3','r4'].map(revision=>({path:'docs/research/stage-04-pse-real-parent-port-status-20260915-'+revision+'.json',qualification:'Preserved test-port attempt, not an intended security RED.'})),
  addedCoverage:{expiredStartup:20,admissionFences:34,fleetClaims:6,crossProcessContention:4,totalPassing:64,
    qualification:'Separate selections, not double-counted in unchanged 3153-test aggregate or prior 110 private-clock cases. Synthetic SQL receipts only; no external capture/restore/delete dispatch.'},
  sameProcessMixedWriterCounterexample:{path:'docs/research/stage-04-expiry-concurrency-20260916-r2.json',tests:4,pass:2,fail:2,
    qualification:'Mixed native libraries in one process did not reject concurrent write admission under BEGIN IMMEDIATE. Cause unverified. Separate-process PASS is not a repair or same-process PASS. Retained runtime configured writers are node:sqlite, startup Better snapshots close before activation; no future composition guarantee inferred.'},
  scopeQualification:'No candidate file or production schema changes since r18. Four new passing selections add 64 cases; the mixed-library same-process counterexample remains explicit. Active product-status and post-admission configuration fencing, remaining nullable-key/counter matrices, complete literal annex/review/formal implementation/final gates remain open. No Stage-8/9 or authenticated external-effect credit.',
  preservationScriptSha256:hashFile('docs/research/.stage-04-expired-startup-preservation-20260916.mjs'),
};
const bytes=JSON.stringify(result,null,2)+'\n';
const write=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+destination+'\n'+bytes.trimEnd().split('\n').map(line=>'+'+line).join('\n')+'\n*** End Patch\n',encoding:'utf8'});
assert.equal(write.status,0,write.stderr);
console.log(JSON.stringify({destination,sha256:hashFile(destination),files:candidate.length,changesSinceR18:changesSinceR18.length,changesSinceR2:changesSinceR2.length}));
