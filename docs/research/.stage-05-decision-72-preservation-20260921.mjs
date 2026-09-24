import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const hash=b=>createHash('sha256').update(b).digest('hex');
const snapshotPath='docs/research/stage-05-decision-72-predecessor-snapshot-20260921.json';
const snapshotBytes=readFileSync(snapshotPath);assert.equal(hash(snapshotBytes),'7db4cfbc6c768a17ea752719952dc778d7ce8cbd58d0403026dd3498bc0521d0');
const snapshot=JSON.parse(snapshotBytes),decisions=readFileSync('docs/decisions.md');
assert.equal(hash(decisions),'688b39047bc1f5a399235196a55bfbe647cd4ebf336fbb41e83f788935d24d67');
assert.equal(hash(decisions.subarray(0,snapshot.decisionPrefix.bytes)),snapshot.decisionPrefix.sha256);
assert(decisions.subarray(snapshot.decisionPrefix.bytes).toString('utf8').startsWith('\n---\n\n## 72.'));
assert.equal(snapshot.inputs.length,242);assert.equal(snapshot.receiptPaths.length,42);
let historicalDecisionPins=0;
for(const input of snapshot.inputs){
 if(input.path==='docs/decisions.md'){
  assert.equal(input.sha256,snapshot.decisionPrefix.sha256);historicalDecisionPins++;
 }else assert.equal(hash(readFileSync(input.path)),input.sha256,input.path);
}
assert.equal(historicalDecisionPins,1);
const annexBytes=readFileSync(snapshot.runtimeAnnex.path);assert.equal(hash(annexBytes),snapshot.runtimeAnnex.sha256);
const annex=JSON.parse(annexBytes);assert.equal(annex.candidate.length,345);
for(const input of annex.candidate)assert.equal(hash(readFileSync('skeleton/runtime/'+input.path)),input.sha256,input.path);
assert.equal(execFileSync('git',['branch','--show-current'],{encoding:'utf8'}).trim(),snapshot.branch);
assert.equal(execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),snapshot.head);
assert.equal(hash(readFileSync('.git/index')),snapshot.indexSha256);
assert.equal(hash(execFileSync('git',['status','--porcelain=v1','--untracked-files=all','--','skeleton/runtime'])),snapshot.runtimeStatusSha256);
console.log(JSON.stringify({status:'PASS explicit Decision72 supersession: historical decision prefix, 241 unchanged inputs, runtime345; tests NOT rerun',snapshotSha256:hash(snapshotBytes),currentDecisionSha256:hash(decisions),historicalDecisionSha256:snapshot.decisionPrefix.sha256,frozenRuntimeFiles:345}));
