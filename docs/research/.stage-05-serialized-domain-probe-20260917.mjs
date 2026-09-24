// Frozen-codec diagnostics only: no database, authority mint, or implementation change.
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';
import {inspectCanonicalRegistryRequestV12} from '../../skeleton/runtime/src/platform/registry-admin-policy-v12.ts';
import {canonicalAgentConfigurationV2} from '../../skeleton/runtime/src/platform/registry-configuration-v2.ts';
import {canonicalEntryPlanV12} from '../../skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts';
const sha=b=>createHash('sha256').update(b).digest('hex');
const pin=path=>({path,sha256:sha(readFileSync(path))});
const git=args=>execFileSync('git',args,{encoding:'utf8',maxBuffer:4e6}).trimEnd();
const base=JSON.parse(readFileSync('docs/research/stage-04-complete-source-and-test-annex-20260916-r2.json'));
function preserve(){
  for(const p of base.candidate)assert.equal(pin('skeleton/runtime/'+p.path).sha256,p.sha256,p.path);
  assert.equal(git(['branch','--show-current']),base.branch);
  assert.equal(git(['rev-parse','HEAD']),base.head);
  assert.equal(pin(git(['rev-parse','--git-path','index'])).sha256,base.indexSha256);
  const status=git(['status','--porcelain=v1','--untracked-files=all']).split('\n').filter(s=>s.slice(3).startsWith('skeleton/runtime/')).sort().join('\n');
  assert.equal(sha(status),'2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d');
  return {branch:base.branch,head:base.head,indexSha256:base.indexSha256,runtimePins:base.candidate.length,runtimeStatusSha256:sha(status)};
}
assert.equal(process.versions.node,'24.15.0');
const before=preserve(), observations=[];
const check=(label,fn)=>{fn();observations.push({label,passed:true});};
const agent='agt_'+'A'.repeat(22),tool='tmv_'+'A'.repeat(22),skill='skv_'+'A'.repeat(22),decoy='tmv_'+'Q'.repeat(22);
const config={prompt:'Literal content '+decoy,tools:{builtins:['read'],manifests:[tool]},skills:[skill],policy:{tenantNetworkEgress:'none',credentialProjection:'none',privilegedExternalEffects:'none',agentInvocation:'none'}};
const token=canonicalAgentConfigurationV2(config),bytes=Buffer.from(token.copyConfigurationJsonBytes());
const frame=b=>{b=Buffer.from(b);const size=Buffer.alloc(4);size.writeUInt32BE(b.length);return Buffer.concat([size,b]);};
const version=Buffer.alloc(8);version.writeBigUInt64BE(1n);
const request=inner=>new Uint8Array(Buffer.concat([Buffer.from('agent-platform/registry-request/publish-configuration/v1\0'),frame(agent),version,frame(inner)]));
check('CFG codec preserves typed Tool and Skill references',()=>{
  const parsed=JSON.parse(bytes.toString('utf8'));assert.deepEqual(parsed.tools.manifests,[tool]);assert.deepEqual(parsed.skills,[skill]);
});
check('prompt ID-shaped text is content, not a manifest reference',()=>{
  const parsed=JSON.parse(bytes.toString('utf8'));assert.ok(parsed.prompt.includes(decoy));assert.equal(parsed.tools.manifests.includes(decoy),false);
});
check('R route04 outer frame exposes Agent and exact detached CFG bytes',()=>{
  const parsed=inspectCanonicalRegistryRequestV12(request(bytes));assert.equal(parsed.routeTag,4);assert.equal(parsed.values[0],agent);assert.equal(parsed.values[1],1n);assert.deepEqual(Buffer.from(parsed.values[2]),bytes);
  parsed.values[2][0]=0;assert.deepEqual(Buffer.from(inspectCanonicalRegistryRequestV12(request(bytes)).values[2]),bytes);
});
check('R framing accepts opaque inner object that CFG semantic codec rejects',()=>{
  const inner=Buffer.from('{}'),parsed=inspectCanonicalRegistryRequestV12(request(inner));assert.deepEqual(Buffer.from(parsed.values[2]),inner);assert.throws(()=>canonicalAgentConfigurationV2({}));
});
check('R frame rejects trailing bytes',()=>assert.throws(()=>inspectCanonicalRegistryRequestV12(new Uint8Array(Buffer.concat([request(bytes),Buffer.from([0])])))));
check('CFG rejects Skill identifier in Tool reference position',()=>assert.throws(()=>canonicalAgentConfigurationV2({...config,tools:{...config.tools,manifests:[skill]}})));
const item=body=>({ordinal:1,parent:null,entryType:'message',entryTimestamp:'2026-09-17T00:00:00.000Z',messageRole:'user',customType:null,leafTarget:null,labelTarget:null,compactionFirstKept:null,canonicalBodyBytes:new Uint8Array(Buffer.from(body))});
const body=JSON.stringify({content:'Message quoting '+agent+' '+tool,timestamp:0});
check('B3 user body accepts ID-shaped content as canonical message text',()=>{
  const plan=canonicalEntryPlanV12([item(body)]);assert.equal(plan.itemCount,1);assert.equal(Buffer.from(plan.copyItems()[0].canonicalBodyBytes).toString('utf8'),body);
});
check('B3 user body rejects extra top-level authority-shaped member',()=>assert.throws(()=>canonicalEntryPlanV12([item(JSON.stringify({agent_id:agent,content:'hello',timestamp:0}))]),/unknown|missing/));
check('B3 body rejects noncanonical member order',()=>assert.throws(()=>canonicalEntryPlanV12([item(JSON.stringify({timestamp:0,content:'hello'}))]),/canonical/));
assert.deepEqual(preserve(),before);
const result={status:'PASS bounded frozen-codec diagnostic; not Stage5 RED/GREEN or semantic graph closure',createdAt:new Date().toISOString(),checks:observations.length,observations,preservation:before,generator:pin('docs/research/.stage-05-serialized-domain-probe-20260917.mjs'),sources:['registry-admin-policy-v12.ts','registry-configuration-v2.ts','session-transcript-action-v12-codec.ts'].map(p=>pin('skeleton/runtime/src/platform/'+p)),limits:['No SQLite driver or retained database graph was exercised.','Synthetic codec values are not fixture parents or production authority.','R parser accepting opaque inner bytes is its existing ownership boundary, not a security exploit.','The B3 codec test proves body shape and canonical encoding only, not row attribution or parent closure.','No new classifier implementation, material selection or review PASS.']};
const output='docs/research/stage-05-serialized-domain-probe-20260917.json';assert.equal(existsSync(output),false);
const s=JSON.stringify(result,null,2)+'\n',p=spawnSync('apply_patch',[],{input:'*** Begin Patch\n*** Add File: '+output+'\n'+s.trimEnd().split('\n').map(l=>'+'+l).join('\n')+'\n*** End Patch\n',encoding:'utf8',maxBuffer:2e6});
assert.equal(p.status,0,p.stdout+p.stderr);console.log(JSON.stringify({output:pin(output),checks:result.checks,preservation:before}));
