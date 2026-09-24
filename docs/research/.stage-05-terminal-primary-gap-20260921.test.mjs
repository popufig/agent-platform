import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/';
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const url=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const frame=compile(readFileSync(root+'.stage-05-frame-literal-draft-20260920.ts','utf8'));
assert.equal(frame.split('record.stage = "RETIRED";').length,2);
const frameURL=url(frame.replace('record.stage = "RETIRED";','record.stage = "RETIRED"; if (fault.enabled) throw fault.error;')+`
export const fault={enabled:false,error:undefined};
export const fixture={claim(bridge){const b=frameBridgesV12.get(bridge);if(!b||b.route!==null)throw Error('fixture route');const r=Object.freeze({});b.route=r;frameRouteBridgesV12.set(r,b);return r;},bind:bindFrameSessionV12};`);
const R=await import(frameURL);
const configured=compile(readFileSync(root+'.stage-05-configured-frame-draft-20260921.ts','utf8'));
assert.equal(configured.split('return facade;').length,2);
const C=await import(url('const observations=new WeakMap();\n'+configured.replaceAll('./.stage-05-frame-literal-draft-20260920.ts',frameURL)
 .replace('return facade;','observations.set(facade,{frame,pair});return facade;')+
 '\nexport {createConfiguredFrameCoreCandidate};export const inspect=f=>observations.get(f);'));
const T=await import(url(compile(readFileSync(root+'.stage-05-temporal-literal-draft-20260920.ts','utf8'))));
function caught(fn){try{return {threw:false,value:fn()};}catch(error){return {threw:true,error};}}
function setup(body){
 R.fault.enabled=false;R.fault.error=undefined;
 const carrier=T.createRegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12();
 const facade=C.createConfiguredFrameCoreCandidate(carrier.collaborator),record=C.inspect(facade);
 const route=R.fixture.claim(R.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(record.pair.acceptor));
 const life=R.createRegistryJointDatabaseSessionLifetimePairV12();let calls=0,invocation;
 carrier.completion.completeUnknownCommitClassifier({classifierOperation:Object.freeze({classifyUnknownCommitInJointSession(value){
  calls++;invocation=value;R.fixture.bind(route,value,life.lifetime,life.acceptor);
  const writer=record.pair.acceptor.acceptUnknownCommitFrameWriter(value);
  try{body(writer);}finally{life.invalidator.invalidateJointSession();}
 }})});carrier.collaborator.assertCompletedForActivation();
 return {facade,record,carrier,calls:()=>calls,replay:()=>caught(()=>carrier.collaborator.classifyUnknownCommit(invocation))};
}
test('diagnostic: pre-verdict temporal replay retains operational error, not configured outward UNKNOWN',()=>{
 const operational=Object.freeze({operational:true}),unknown=Object.freeze({originalUnknown:true});
 const s=setup(()=>{throw operational;}),outward=caught(()=>s.facade.resolve(unknown,{}));
 assert(outward.threw);assert.equal(outward.error,unknown);
 const replay=s.replay();assert(replay.threw);assert.equal(replay.error,operational);assert.notEqual(replay.error,outward.error);
 assert.equal(s.replay().error,operational);assert.equal(s.calls(),1);assert.equal(s.record.frame.durable,'UNKNOWN');
});
test('diagnostic: retirement after classifier success cannot change already USED temporal state',()=>{
 const retirement=Object.freeze({retirement:true}),s=setup(writer=>writer.writeExactCurrentCompletion());
 R.fault.enabled=true;R.fault.error=retirement;
 try{
  const outward=caught(()=>s.facade.resolve({},{}));assert(outward.threw);assert.equal(outward.error,retirement);
  const replay=s.replay();assert(replay.threw);assert(replay.error instanceof Error);assert.notEqual(replay.error,retirement);
  assert.equal(s.replay().error,replay.error);assert.equal(s.calls(),1);assert.equal(s.record.frame.durable,'EXACT_CURRENT');assert(!s.record.frame.consumed);
 }finally{R.fault.enabled=false;}
});
test('positive control: prebuilt semantic primary agrees across collaborator and configured failure',()=>{
 const semantic=Object.freeze({semantic:true}),s=setup(writer=>{writer.writeCleanAbsence();throw semantic;});
 assert.equal(caught(()=>s.facade.resolve({},{})).error,semantic);assert.equal(s.replay().error,semantic);assert.equal(s.calls(),1);
});
test('positive control: CURRENT followed by an operation-reported cleanup fault agrees before retirement',()=>{
 const cleanup=Object.freeze({cleanup:true}),s=setup(writer=>{writer.writeExactCurrentCompletion();throw cleanup;});
 assert.equal(caught(()=>s.facade.resolve({},{})).error,cleanup);assert.equal(s.replay().error,cleanup);assert.equal(s.calls(),1);assert(!s.record.frame.consumed);
});
test('positive control: complete success releases once and both later uses are closed without replaying success',()=>{
 const success=Object.freeze({success:true}),s=setup(writer=>writer.writeExactCurrentCompletion());
 assert.equal(s.facade.resolve({},success),success);const temporal=s.replay(),configured=caught(()=>s.facade.resolve({},success));
 assert(temporal.threw&&configured.threw);assert.equal(s.replay().error,temporal.error);assert.equal(caught(()=>s.facade.resolve({},success)).error,configured.error);
 assert.equal(s.calls(),1);assert(s.record.frame.consumed);
});
