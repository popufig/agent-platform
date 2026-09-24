import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-content-authority-draft-20260921.ts',source=readFileSync(path,'utf8');
const hook=`
export const fixture={
 claim(bridge){const b=frameBridgesV12.get(bridge);const route=Object.freeze({});b.route=route;frameRouteBridgesV12.set(route,b);return route;},
 bind:bindFrameSessionV12,
 r:createRContentCandidate,b2:createB2ContentFactoryCandidate,b3:createB3ContentFactoryCandidate,
 compare:compareContentInRCandidate,encode:encodeInteractionCandidateV1,
 recipient(role){return rContentRoles.get(role).recipient;},
};`;
async function evaluate(text){
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+hook).toString('base64'));
}
const api=await evaluate(source),fx=api.fixture;
const scope=()=>({orgId:'org',agentId:'agent',sessionId:'session',mutationId:'mutation'});
const requestScope=s=>({orgId:s.orgId,agentId:s.agentId,sessionId:s.sessionId,eventKind:'INGRESS',applicationId:'app',installationId:'inst',conversationId:'conv',eventId:'event'});
function session(a=api){
 const f=a.fixture, life=a.createRegistryJointDatabaseSessionLifetimePairV12();
 const target=Object.freeze({recordExactCurrentCompletionInConfiguredFrame(){},recordCleanAbsenceInConfiguredFrame(){},
  recordForeignCollisionInConfiguredFrame(){},recordCorruptStoredStateInConfiguredFrame(){}});
 const pair=a.createRegistryAdminPolicyUnknownCommitFramePairV12({targetAcceptor:Object.freeze({acceptUnknownCommitFrameTarget(v){assert.equal(v,target);}})});
 const bridge=a.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(pair.acceptor),route=f.claim(bridge);
 const invocation=pair.issuer.issueUnknownCommitInvocation(target);f.bind(route,invocation,life.lifetime,life.acceptor);
 return {life,pair,context:{invocation,lifetime:life.lifetime,acceptor:life.acceptor}};
}
function setup(a=api,factories){
 const f=a.fixture,s=session(a), b2=factories?.b2??f.b2(),b3=factories?.b3??f.b3();
 const r=f.r(s.context,b2,b3),r2=b2.create(r),r3=b3.create(r);
 b2.assert(r2,r);b3.assert(r3,r);
 const issue=(left=scope(),right=scope(),text='hello',bodyText=text)=>{
  const rs=requestScope(left),e=f.encode(rs,{content:text});
  return [b2.issue(r2,left,rs,e.canonicalRequestBytes,e.canonicalRequestDigest),b3.issue(r3,right,Buffer.from(JSON.stringify({content:bodyText,timestamp:123})))];
 };
 const compare=(pair)=>f.compare(r,r2,pair[0],r3,pair[1]);
 return {...s,r,b2,b3,r2,r3,issue,compare};
}
const fakeValues=real=>[{},Object.create(null),Object.freeze({...real}),new Proxy(real,{}),structuredClone(real),null,undefined];

test('exact assembly and strict typecheck; no additional exported authority',()=>{
 execFileSync(process.execPath,['docs/research/.stage-05-generate-content-authority-20260921.mjs','--check']);
 const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,
  moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const exported=s=>ts.createSourceFile('x.ts',s,ts.ScriptTarget.Latest,true).statements.filter(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)).map(n=>n.name.text);
 assert.deepEqual(exported(source),exported(readFileSync('docs/research/.stage-05-frame-literal-draft-20260920.ts','utf8')));
});
test('R-first then independent B2/B3 creation/assertion/issuance composes exact content',()=>{
 const s=setup(),e=s.issue();assert.equal(s.compare(e),true);assert.equal(s.compare(e),true);
 assert.equal(s.b2.assert(s.r2,s.r),undefined);assert.equal(s.b3.assert(s.r3,s.r),undefined);
 assert.equal(s.compare(s.issue(scope(),scope(),'hello','different')),false);
});
test('same bytes in a different S or mutation never imply the same relation',()=>{
 const s=setup();for(const k of Object.keys(scope()))assert.equal(s.compare(s.issue(scope(),{...scope(),[k]:scope()[k]+'x'})),false,k);
});
test('R identity cannot be forged, proxied, cloned or borrowed across module evaluations',async()=>{
 const s=setup(),e=s.issue();for(const r of fakeValues(s.r))assert.throws(()=>fx.compare(r,s.r2,e[0],s.r3,e[1]));
 const other=await evaluate(source+'\n// separate evaluation');
 assert.throws(()=>other.fixture.compare(s.r,s.r2,e[0],s.r3,e[1]));
});
test('genuine still-active roles from another operation fail with reusable exact factories',()=>{
 const factories={b2:fx.b2(),b3:fx.b3()},a=setup(api,factories),b=setup(api,factories),ea=a.issue(),eb=b.issue();
 assert.equal(a.compare(ea),true);assert.equal(b.compare(eb),true);
 assert.throws(()=>fx.compare(a.r,b.r2,eb[0],a.r3,ea[1]));
 assert.throws(()=>fx.compare(a.r,a.r2,ea[0],b.r3,eb[1]));
 assert.throws(()=>a.b2.assert(a.r2,b.r));assert.throws(()=>a.b3.assert(a.r3,b.r));
});
test('R admits only the captured exact B2/B3 factory identities',()=>{
 const s=setup(),b2=fx.b2(),b3=fx.b3();assert.throws(()=>b2.create(s.r));assert.throws(()=>b3.create(s.r));
 const e=s.issue(),recipient=fx.recipient(s.r);assert.throws(()=>b2.read(s.r2,e[0],recipient));assert.throws(()=>b3.read(s.r3,e[1],recipient));
});
test('R never lends its recipient to a structural factory or caller read hook',()=>{
 const s=session(),b2=fx.b2(),b3=fx.b3();let touched=0;
 const fake={read(){touched++;},get create(){touched++;throw Error('trap');}};
 for(const value of [{},Object.freeze({...b2}),new Proxy(b2,{}),null,undefined,fake])assert.throws(()=>fx.r(s.context,value,b3));
 for(const value of [{},Object.freeze({...b3}),new Proxy(b3,{}),null,undefined,fake])assert.throws(()=>fx.r(s.context,b2,value));
 assert.equal(touched,0);assert(fx.r(s.context,b2,b3));
});
test('owner-local maps reject evidence substitution even within the same R operation',()=>{
 const s=setup(),e=s.issue(),second2=s.b2.create(s.r),second3=s.b3.create(s.r),recipient=fx.recipient(s.r);
 assert.throws(()=>s.b2.read(second2,e[0],recipient));assert.throws(()=>s.b3.read(second3,e[1],recipient));
 for(const x of fakeValues(e[0]))assert.throws(()=>s.b2.read(s.r2,x,recipient));
 for(const x of fakeValues(e[1]))assert.throws(()=>s.b3.read(s.r3,x,recipient));
 assert.throws(()=>s.b2.read(s.r2,e[1],recipient));assert.throws(()=>s.b3.read(s.r3,e[0],recipient));
});
test('provider-visible identities are not recipients; no read consumes later evidence',()=>{
 const s=setup(),e=s.issue(),other=setup();
 for(const r of [...fakeValues(fx.recipient(s.r)),s.r,s.r2,s.r3,s.context.invocation,s.life.lifetime,s.life.acceptor,fx.recipient(other.r)]){
  assert.throws(()=>s.b2.read(s.r2,e[0],r));assert.throws(()=>s.b3.read(s.r3,e[1],r));
 }
 assert.equal(s.compare(e),true);assert.equal(s.compare(e),true);
});
test('F04 invalidation fences create/assert/issue/read and R comparison without revoking another pair',()=>{
 const s=setup(),e=s.issue(),recipient=fx.recipient(s.r),other=setup();s.life.invalidator.invalidateJointSession();
 for(const f of [()=>s.b2.create(s.r),()=>s.b3.create(s.r),()=>s.b2.assert(s.r2,s.r),()=>s.b3.assert(s.r3,s.r),
  ()=>s.issue(),()=>s.b3.issue(s.r3,scope(),Buffer.from('{}')),()=>s.b2.read(s.r2,e[0],recipient),()=>s.b3.read(s.r3,e[1],recipient),()=>s.compare(e)])assert.throws(f);
 assert.equal(other.compare(other.issue()),true);
});
test('retirement and a completed frame command fence new content reads even before F04 cleanup',()=>{
 for(const mode of ['retired','command']){
  const s=setup(),e=s.issue(),recipient=fx.recipient(s.r);
  if(mode==='retired')s.pair.issuer.retireUnknownCommitInvocation(s.context.invocation);
  else s.pair.acceptor.acceptUnknownCommitFrameWriter(s.context.invocation).writeCleanAbsence();
  assert.throws(()=>s.compare(e));assert.throws(()=>s.b2.read(s.r2,e[0],recipient));assert.throws(()=>s.b3.read(s.r3,e[1],recipient));
 }
});
test('exact lifetime/acceptor/invocation relationship is checked, not callable lookalikes',()=>{
 const a=session(),b=session(),b2=fx.b2(),b3=fx.b3();
 for(const context of [{...a.context,lifetime:b.context.lifetime},{...a.context,acceptor:b.context.acceptor},
  {...a.context,lifetime:b.context.lifetime,acceptor:b.context.acceptor},{...a.context,invocation:{}},
  {...a.context,lifetime:{assertJointSessionActive(){}},acceptor:{assertJointSessionLifetimeActive(){}}}])assert.throws(()=>fx.r(context,b2,b3));
 const r=fx.r(a.context,b2,b3);assert(r);assert.throws(()=>fx.r(a.context,b2,b3));
});
test('forged owner/factory fails before payload property access or source decoding',()=>{
 const s=setup();let touched=0;const hostile=new Proxy({},{get(){touched++;throw Error('touched');},ownKeys(){touched++;throw Error('touched');}});
 for(const role of fakeValues(s.r2))assert.throws(()=>s.b2.issue(role,hostile,hostile,hostile,hostile));
 for(const role of fakeValues(s.r3))assert.throws(()=>s.b3.issue(role,hostile,hostile));
 assert.throws(()=>Reflect.apply(s.b2.issue,{},[s.r2,hostile,hostile,hostile,hostile]));
 assert.throws(()=>Reflect.apply(s.b3.issue,{},[s.r3,hostile,hostile]));assert.equal(touched,0);
});
test('opaque transport leaks neither recipient, scope nor content; issued snapshots are owned',()=>{
 const s=setup(),left=scope(),right=scope(),e=s.issue(left,right);left.sessionId='changed';right.mutationId='changed';
 for(const value of [s.r,s.r2,s.r3,...e]){assert(Object.isFrozen(value));assert.equal(Object.getPrototypeOf(value),null);assert.deepEqual(Reflect.ownKeys(value),[]);assert.equal(JSON.stringify(value),'{}');}
 assert.equal(s.compare(e),true);
 const projection=s.b2.read(s.r2,e[0],fx.recipient(s.r));assert.deepEqual(Object.keys(projection),['scope','content']);
 assert(Object.isFrozen(projection));assert(Object.isFrozen(projection.scope));assert.deepEqual(Reflect.ownKeys(projection.content),[]);
});
test('B2 exact source S and byte grammar are required before any evidence exists',()=>{
 const s=setup(),rs=requestScope(scope()),enc=fx.encode(rs,{content:'hello'});
 assert.throws(()=>s.b2.issue(s.r2,{...scope(),sessionId:'other'},rs,enc.canonicalRequestBytes,enc.canonicalRequestDigest));
 assert.throws(()=>s.b2.issue(s.r2,scope(),rs,Buffer.from('bad'),enc.canonicalRequestDigest));
 assert.throws(()=>s.b3.issue(s.r3,scope(),Buffer.from('{"content":7,"timestamp":123}')));
 assert.equal(s.compare(s.issue()),true);
});
test('separate omission mutants are caught by relationship, recipient, scope and lifetime oracles',async()=>{
 const mutants=[
  ['factory',s=>s.replace("  if (!b2ContentFactories.has(b2) || !b3ContentFactories.has(b3)) throw new TypeError('content factory provenance');",'  // omitted factory check')],
  ['recipient',s=>s.replaceAll('rContentRecipients.get(recipient) !== r || ','')],
  ['owner',s=>s.replaceAll('item.role !== role || ','')],
  ['mutation',s=>s.replace('left.scope.mutationId === right.scope.mutationId &&','true &&')],
  ['lifetime',s=>s.replace('  assertFrameSessionActiveV12(context.invocation);','  // omitted ACTIVE assertion')],
 ];
 for(const [name,transform] of mutants){
  const changed=transform(source);assert.notEqual(changed,source);const a=await evaluate(changed),s=setup(a),e=s.issue();let caught=false;
  try{
   if(name==='factory'){const fresh=session(a);assert.throws(()=>a.fixture.r(fresh.context,{read(){}},a.fixture.b3()));}
   if(name==='recipient')assert.throws(()=>s.b2.read(s.r2,e[0],{}));
   if(name==='owner')assert.throws(()=>s.b2.read(s.b2.create(s.r),e[0],a.fixture.recipient(s.r)));
   if(name==='mutation')assert.equal(s.compare(s.issue(scope(),{...scope(),mutationId:'other'})),false);
   if(name==='lifetime'){s.life.invalidator.invalidateJointSession();assert.throws(()=>s.compare(e));}
  }catch(error){assert.equal(error.code,'ERR_ASSERTION');caught=true;}
  assert(caught,'oracle did not reject '+name);
 }
});
