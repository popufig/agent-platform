// Existing role behavior with observation-only fixed statements; no SQL or parent substitution.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {createB3EffectOutboxRoleV12} from '../../skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts';
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
function preserve(){
 for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
 assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);
 assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);
 const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');
 assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
 return {branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:345,runtimeStatusEntries:140,runtimeStatusSha256:sha(status)};
}
assert.equal(process.versions.node,'24.15.0');const before=preserve(),observations=[];
const scope={orgId:'org-diagnostic',agentId:'agt_'+'A'.repeat(22),sessionId:'ses_'+'A'.repeat(22)};
const samples=[['empty',Buffer.alloc(0)],['non-UTF8',Buffer.from([0xff,0xfe,0])],['noncanonical-JSON',Buffer.from('{ "z": 1, "a": 2 }')],['ID-shaped-content',Buffer.from('agt_'+'Q'.repeat(22))]];
for(const [label,original]of samples)for(const operation of ['request','audit']){
 const received=[];
 const statements={insertEffectIntent(row){received.push(row);},transitionEffectIntent(){throw new Error('unexpected transition');},appendEffectAudit(row){received.push(row);return 1;}};
 const role=createB3EffectOutboxRoleV12(statements,scope),input=new Uint8Array(original);
 if(operation==='request'){
  const result=role.writeEffectIntentV12({ownerMutationId:'mutation-diagnostic',effectId:'effect-diagnostic',effectSequence:1,operationKind:'diagnostic',canonicalRequestBytes:input,providerIdempotencyKey:null,dispatchClass:'DEFERRED'});
  assert.deepEqual(result,{state:'PENDING',requestDigest:sha(original)});
 }else assert.equal(role.appendEffectAuditV12({effectId:'effect-diagnostic',auditEventId:'audit-diagnostic',servicePrincipalId:'service-diagnostic',auditKind:'LATE_SUCCEEDED',canonicalPayloadBytes:input}),1);
 assert.equal(received.length,1);const row=received[0],bytes=operation==='request'?row.canonicalRequestBytes:row.canonicalPayloadBytes,digest=operation==='request'?row.requestDigest:row.payloadDigest;
 assert.deepEqual(Buffer.from(bytes),original);assert.equal(Buffer.from(digest).toString('hex'),sha(original));
 for(const key of Object.keys(scope))assert.equal(row[key],scope[key]);
 input.fill(17);assert.deepEqual(Buffer.from(bytes),original);
 role.close();assert.throws(()=>role.appendEffectAuditV12({}),/invalid or closed/);assert.equal(received.length,1);
 observations.push({label,operation,bytes:original.length,sha256:sha(original),verbatimForwarded:true,scopePreserved:true,inputCopied:true,closedRoleRejected:true});
}
assert.equal(observations.length,8);assert.deepEqual(preserve(),before);
const source='skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts';
const result={status:'PASS bounded effect-role byte-boundary observation; not database, authorization or broker proof',createdAt:new Date().toISOString(),checks:observations.length,observations,source:pin(source),generator:pin('docs/research/.stage-05-effect-byte-boundary-probe-20260917.mjs'),preservation:before,limits:['Observation sinks record the existing role output; they are not database parents, a broker or production authorization.','No SQLite transaction or retained graph was exercised; accepted forwarding is not committed database admission.','Arbitrary byte acceptance is observed, not declared a vulnerability or changed to JSON rejection.','Plain SHA-256 is the existing role preimage; it does not freeze a future provider request protocol.','No Stage5 RED/GREEN, aggregate, current-byte review or completion credit.']};
const output='docs/research/stage-05-effect-byte-boundary-probe-20260917.json';assert.equal(existsSync(output),false);const s=JSON.stringify(result,null,2)+'\n';
const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(output),checks:result.checks,preservation:before}));
