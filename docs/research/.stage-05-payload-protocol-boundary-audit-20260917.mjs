// Source-backed scope audit and exact helper-byte rejection; no source postimage applied.
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {inspectCanonicalRegistryRequestV12} from '../../skeleton/runtime/src/platform/registry-admin-policy-v12.ts';
const sha=b=>createHash('sha256').update(b).digest('hex'),pin=path=>({path,sha256:sha(readFileSync(path))});
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
assert.equal(git(['branch','--show-current']),base.branch);assert.equal(git(['rev-parse','HEAD']),base.head);
assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);
const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');
assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
const helper='skeleton/runtime/src/platform/session-interaction-v12-real-parent-test-support.ts',text=readFileSync(helper,'utf8');
assert.ok(text.includes('const bytes = Buffer.from(JSON.stringify({ action, agentId:h.S.agent_id, conversationId:h.r.conversationId, status:"ACTIVE" }));'));
const rejections=[];
for(const action of ['SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION']){
 const bytes=new Uint8Array(Buffer.from(JSON.stringify({action,agentId:'agt_'+'A'.repeat(22),conversationId:'cnv_'+'A'.repeat(22),status:'ACTIVE'})));
 let error;try{inspectCanonicalRegistryRequestV12(bytes);}catch(e){error=e;}
 assert.equal(error?.code,'INVALID_INPUT');assert.equal(error.message,'request domain is outside the closed route set');
 rejections.push({action,bytesSha256:sha(bytes),error:{name:error.name,code:error.code,message:error.message}});
}
const sources=['docs/decisions.md','docs/specs/route-turn-authority.md','docs/implementation-stage-execution-plan.md','docs/research/final-v12-b3-transcript-action-plan-fixed-semantics-independent-oracle-gap-preparation.md',helper,'skeleton/runtime/src/platform/registry-admin-policy-v12.ts','skeleton/runtime/src/platform/session-tree-navigation-v12-schema.ts','skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts','skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts'];
function evidence(path,needle){const s=readFileSync(path,'utf8'),at=s.indexOf(needle);assert.ok(at>=0,needle);return {path,line:s.slice(0,at).split('\n').length,text:needle};}
const anchors=[
 evidence(sources[0],'Before message delivery is enabled, a separate decision must freeze the request\ncodec/domain and one-use opaque server handle.'),
 evidence(sources[0],'The typed target/options/summary must reconstruct exactly from the same canonical bytes;'),
 evidence(sources[2],'**Retained Boss gates:** exact per-action authorization matrices; product message codec/domain and one-use\ndelivery handle;'),
 evidence(sources[2],'**Retained Boss gates:** effect parent, synchronous/deferred effect classification, credential projection,'),
 evidence(sources[3],'It does not\nfreeze the still-open per-kind `action_input_digest` JCS schemas or domains.'),
];
const effectPath='docs/research/stage-05-effect-byte-boundary-probe-20260917.json';assert.equal(pin(effectPath).sha256,'7e55b3001258ff4bdd04eefd2e8e37e9f9743de981a65dfff3a0b28454af50d0');
const effect=JSON.parse(readFileSync(effectPath));assert.equal(effect.checks,8);for(const p of [effect.source,effect.generator])assert.equal(pin(p.path).sha256,p.sha256);
assert.equal(git(['diff','--check']),'');
const result={status:'SOURCE/EXECUTED EVIDENCE OF DEFERRED PAYLOAD PROTOCOL AND FIXTURE SEMANTIC LIMITS; NOT NEW AUTHORITY',createdAt:new Date().toISOString(),generator:pin('docs/research/.stage-05-payload-protocol-boundary-audit-20260917.mjs'),sources:sources.map(pin),anchors,helperDiagnostic:{helper:pin(helper),scope:'Same JSON expression and three action variants with pure representative identifiers; no database created or full helper invoked.',rejections},effectDiagnostic:pin(effectPath),preservation:{branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:345,runtimeStatusEntries:140,runtimeStatusSha256:sha(status),diffCheck:'PASS'},limits:['Quoted source deferral is positive evidence; an absent grep result is not used as proof no codec exists anywhere.','Helper rejection establishes incompatible retained request framing, not complete corruption enumeration or loss of prior physical constraint evidence.','No future product request schema, domain, delivery handle, provider protocol or classifier disposition selected.','Complete F15 foreign semantic closure cannot be credited from shape-only or arbitrary-byte forwarding observations.']};
const output='docs/research/stage-05-payload-protocol-boundary-audit-20260917.json';assert.equal(existsSync(output),false);const s=JSON.stringify(result,null,2)+'\n';
const p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(output),helperRejections:rejections.length,effectChecks:effect.checks,anchors}));
