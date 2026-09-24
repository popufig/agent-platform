import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const names=['api','codec','b2','b3','join'];
const paths=Object.fromEntries(names.map(n=>[n,'docs/research/.stage-05-content-modules-'+n+'-20260921.ts']));
const sources=Object.fromEntries(names.map(n=>[n,readFileSync(paths[n],'utf8')]));
const expected={
 api:{},codec:{'node:crypto':['createHash'],'node:util':['types']},
 b2:{api:['assertContentOperationCandidate','assertContentRecipientCandidate','ContentOperationCandidate','ContentRecipientCandidate'],codec:['parseInteractionCandidateV1','OpaqueContentCandidateV1']},
 b3:{api:['assertContentOperationCandidate','assertContentRecipientCandidate','ContentOperationCandidate','ContentRecipientCandidate'],codec:['userBodyContentCandidateV1','OpaqueContentCandidateV1']},
 join:{api:['issueContentRecipientCandidate','ContentOperationCandidate'],b2:['readB2ContentForRCandidate','B2ContentRoleCandidate','B2ContentEvidenceCandidate'],b3:['readB3ContentForRCandidate','B3ContentRoleCandidate','B3ContentEvidenceCandidate'],codec:['sameContentCandidateV1']},
};
const parse=(name,s)=>ts.createSourceFile(paths[name],s,ts.ScriptTarget.Latest,true);
function sourceGate(input){
 const edges=[];
 for(const name of names){
  const ast=parse(name,input[name]),found={};assert.equal(ast.parseDiagnostics.length,0);
  for(const node of ast.statements){
   if(ts.isImportDeclaration(node)){
    const spec=node.moduleSpecifier.text;const dependency=names.find(n=>spec==='./'+paths[n].split('/').at(-1))??spec;
    const bindings=node.importClause?.namedBindings;assert(bindings&&ts.isNamedImports(bindings));
    found[dependency]??=[];
    for(const e of bindings.elements){assert(!e.propertyName,'no alias');found[dependency].push(e.name.text);}
    if(names.includes(dependency))edges.push([name,dependency]);
   }
   if(ts.isExportDeclaration(node))assert.equal(name,'codec','no barrel');
  }
  assert.deepEqual(found,expected[name],name+' exact import permissions');
  function visit(n){
   if(ts.isCallExpression(n))assert(!(n.expression.kind===ts.SyntaxKind.ImportKeyword||ts.isIdentifier(n.expression)&&n.expression.text==='require'),'no dynamic import');
   if(name==='join'&&ts.isReturnStatement(n))assert.equal(n.expression,undefined,'R recipient/result cannot escape by return');
   ts.forEachChild(n,visit);
  }visit(ast);
 }
 const seen=new Set(),visiting=new Set();
 const dfs=n=>{assert(!visiting.has(n),'dependency cycle');if(seen.has(n))return;visiting.add(n);for(const [a,b]of edges)if(a===n)dfs(b);visiting.delete(n);seen.add(n);};
 for(const n of names)dfs(n);
 return edges;
}
const instrumentation=`
export const fixture={
 claim(bridge){const r=frameBridgesV12.get(bridge);const route=Object.freeze({});r.route=route;frameRouteBridgesV12.set(route,r);return route;},
 bind:bindFrameSessionV12,
};`;
// Actual separate ESM evaluations with direct imports, constructed in a known
// acyclic order. This is not a production resolver/realpath or B0 source proof.
async function evaluate(input=sources){
 const urls={},modules={};
 for(const name of ['api','codec','b2','b3','join']){
  let js=ts.transpileModule(input[name],{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
  for(const dep of names){const spec='./'+paths[dep].split('/').at(-1);if(js.includes(spec)){assert(urls[dep],name+' dependency not ready');js=js.replaceAll(spec,urls[dep]);}}
  if(name==='api')js+=instrumentation;
  urls[name]='data:text/javascript;base64,'+Buffer.from(js).toString('base64');modules[name]=await import(urls[name]);
 }return modules;
}
const modules=await evaluate();
function session(m=modules){
 const a=m.api,life=a.createRegistryJointDatabaseSessionLifetimePairV12(),target=Object.freeze({
  recordExactCurrentCompletionInConfiguredFrame(){},recordCleanAbsenceInConfiguredFrame(){},recordForeignCollisionInConfiguredFrame(){},recordCorruptStoredStateInConfiguredFrame(){}});
 const pair=a.createRegistryAdminPolicyUnknownCommitFramePairV12({targetAcceptor:{acceptUnknownCommitFrameTarget(v){assert.equal(v,target);}}});
 const bridge=a.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(pair.acceptor),route=a.fixture.claim(bridge);
 const invocation=pair.issuer.issueUnknownCommitInvocation(target);a.fixture.bind(route,invocation,life.lifetime,life.acceptor);
 const context={invocation,lifetime:life.lifetime,acceptor:life.acceptor};
 return {a,life,pair,context,operation:a.createContentOperationCandidate(context)};
}
const scope=()=>({orgId:'o',agentId:'a',sessionId:'s',mutationId:'m'});
function setup(m=modules,factories){
 const s=session(m),b2=factories?.b2??m.b2.createB2ContentFactoryCandidate(),b3=factories?.b3??m.b3.createB3ContentFactoryCandidate();
 const r2=b2.create(s.operation),r3=b3.create(s.operation);b2.assert(r2,s.operation);b3.assert(r3,s.operation);
 function issue(left=scope(),right=scope(),content='x',body=content){
  const rs={orgId:left.orgId,agentId:left.agentId,sessionId:left.sessionId,eventKind:'INGRESS',applicationId:'app',installationId:'i',conversationId:'c',eventId:'e'};
  const value=m.codec.encodeInteractionCandidateV1(rs,{content});
  return [b2.issue(r2,left,rs,value.canonicalRequestBytes,value.canonicalRequestDigest),b3.issue(r3,right,Buffer.from(JSON.stringify({content:body,timestamp:10})))];
 }
 return {...s,b2,b3,r2,r3,issue,compare:e=>m.join.assertInteractionContentInRCandidate(s.operation,r2,e[0],r3,e[1])};
}
const fakes=x=>[{},Object.create(null),{...x},new Proxy(x,{}),structuredClone(x),null,undefined];

test('all five literal modules reproduce, strictly typecheck together and have an acyclic exact import graph',()=>{
 execFileSync(process.execPath,['docs/research/.stage-05-generate-content-modules-20260921.mjs','--check']);
 const p=ts.createProgram(Object.values(paths),{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,
  moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);sourceGate(sources);
});
test('separate owner modules validate before the R-only void semantic call',()=>{
 const s=setup(),e=s.issue();assert.equal(s.compare(e),undefined);assert.equal(s.compare(e),undefined);
 assert.equal(s.b2.assert(s.r2,s.operation),undefined);assert.equal(s.b3.assert(s.r3,s.operation),undefined);
});
test('provider-facing factories have no read member and opaque identities disclose nothing',()=>{
 const s=setup(),e=s.issue();assert.deepEqual(Object.keys(s.b2),['create','assert','issue']);assert.deepEqual(Object.keys(s.b3),['create','assert','issue']);
 for(const v of [s.operation,s.r2,s.r3,...e]){assert(Object.isFrozen(v));assert.equal(Object.getPrototypeOf(v),null);assert.deepEqual(Reflect.ownKeys(v),[]);assert.equal(JSON.stringify(v),'{}');}
});
test('stolen static readers still reject every provider-visible identity as a recipient',()=>{
 const s=setup(),e=s.issue();
 for(const v of [...fakes(s.operation),s.operation,s.r2,s.r3,...e,s.context.invocation,s.life.lifetime,s.life.acceptor]){
  assert.throws(()=>modules.b2.readB2ContentForRCandidate(s.r2,e[0],v));assert.throws(()=>modules.b3.readB3ContentForRCandidate(s.r3,e[1],v));
 }
 assert.equal(s.compare(e),undefined);
});
test('same pure content does not erase independently stored S, owner mutation or content differences',()=>{
 const s=setup();for(const k of Object.keys(scope()))assert.throws(()=>s.compare(s.issue(scope(),{...scope(),[k]:'different'})),k);
 assert.throws(()=>s.compare(s.issue(scope(),scope(),'x','y')));
});
test('module separation preserves the prior owned-scope UTF8 and Unicode guards',()=>{
 const s=setup();
 for(const value of ['','bad\0id','x'.repeat(1025),'é'.repeat(513),'\ud800','\udfff']){
  assert.throws(()=>s.issue({...scope(),mutationId:value}));
  assert.throws(()=>s.issue(scope(),{...scope(),mutationId:value}));
 }
 for(const value of ['x'.repeat(1024),'é'.repeat(512),'😀']){
  assert.equal(s.compare(s.issue({...scope(),mutationId:value},{...scope(),mutationId:value})),undefined);
 }
});
test('factory assertions and issue reject wrong factory; exact owner evidence rejects sibling roles',()=>{
 const s=setup(),e=s.issue(),other2=modules.b2.createB2ContentFactoryCandidate(),other3=modules.b3.createB3ContentFactoryCandidate();
 assert.throws(()=>other2.assert(s.r2,s.operation));assert.throws(()=>other3.assert(s.r3,s.operation));
 assert.throws(()=>Reflect.apply(s.b2.create,other2,[s.operation]));assert.throws(()=>Reflect.apply(s.b3.create,other3,[s.operation]));
 assert.throws(()=>other2.issue(s.r2,null,null,null,null));assert.throws(()=>other3.issue(s.r3,null,null));
 const recipient=modules.api.issueContentRecipientCandidate(s.operation);
 assert.throws(()=>modules.b2.readB2ContentForRCandidate(s.b2.create(s.operation),e[0],recipient));
 assert.throws(()=>modules.b3.readB3ContentForRCandidate(s.b3.create(s.operation),e[1],recipient));
 for(const v of fakes(e[0]))assert.throws(()=>modules.b2.readB2ContentForRCandidate(s.r2,v,recipient));
 for(const v of fakes(e[1]))assert.throws(()=>modules.b3.readB3ContentForRCandidate(s.r3,v,recipient));
});
test('two genuine active operations cannot share recipients or evidence, even with the same factory',()=>{
 const factories={b2:modules.b2.createB2ContentFactoryCandidate(),b3:modules.b3.createB3ContentFactoryCandidate()},a=setup(modules,factories),b=setup(modules,factories),ea=a.issue(),eb=b.issue();
 assert.equal(a.compare(ea),undefined);assert.equal(b.compare(eb),undefined);
 assert.throws(()=>modules.join.assertInteractionContentInRCandidate(a.operation,b.r2,eb[0],a.r3,ea[1]));
 assert.throws(()=>modules.join.assertInteractionContentInRCandidate(a.operation,a.r2,ea[0],b.r3,eb[1]));
 const foreign=modules.api.issueContentRecipientCandidate(b.operation);
 assert.throws(()=>modules.b2.readB2ContentForRCandidate(a.r2,ea[0],foreign));assert.throws(()=>modules.b3.readB3ContentForRCandidate(a.r3,ea[1],foreign));
});
test('F04 and terminal frame checks reach every separated owner/read/mint path',()=>{
 for(const mode of ['invalid','retired','command']){
  const s=setup(),e=s.issue(),recipient=modules.api.issueContentRecipientCandidate(s.operation);
  if(mode==='invalid')s.life.invalidator.invalidateJointSession();
  if(mode==='retired')s.pair.issuer.retireUnknownCommitInvocation(s.context.invocation);
  if(mode==='command')s.pair.acceptor.acceptUnknownCommitFrameWriter(s.context.invocation).writeCleanAbsence();
  for(const call of [()=>s.compare(e),()=>s.issue(),()=>s.b2.create(s.operation),()=>s.b3.create(s.operation),
   ()=>s.b2.assert(s.r2,s.operation),()=>s.b3.assert(s.r3,s.operation),()=>modules.api.issueContentRecipientCandidate(s.operation),
   ()=>modules.b2.readB2ContentForRCandidate(s.r2,e[0],recipient),()=>modules.b3.readB3ContentForRCandidate(s.r3,e[1],recipient)])assert.throws(call,mode);
 }
 const live=setup();assert.equal(live.compare(live.issue()),undefined);
});
test('separate module evaluation cannot substitute operation or evidence identities',async()=>{
 const a=setup(),e=a.issue(),other=await evaluate({...sources,api:sources.api+'\n// second private domain'});
 assert.throws(()=>other.api.assertContentOperationCandidate(a.operation));
 assert.throws(()=>other.join.assertInteractionContentInRCandidate(a.operation,a.r2,e[0],a.r3,e[1]));
});
test('source gate rejects API reverse imports, owner mint imports and dynamic/barrel bypasses',()=>{
 const b2spec='./'+paths.b2.split('/').at(-1);
 for(const candidate of [
  {...sources,api:sources.api+`\nimport { readB2ContentForRCandidate } from '${b2spec}';`},
  {...sources,b2:sources.b2.replace('assertContentOperationCandidate, assertContentRecipientCandidate','assertContentOperationCandidate, assertContentRecipientCandidate, issueContentRecipientCandidate')},
  {...sources,join:sources.join+`\nexport * from '${b2spec}';`},
  {...sources,b3:sources.b3+`\nasync function extra(){return import('${b2spec}');}`},
 ])assert.throws(()=>sourceGate(candidate));
});
test('executed forbidden owner-mint mutant bypasses recipient auth, while exact source gate rejects it',async()=>{
 const changed={...sources,b2:sources.b2
  .replace('assertContentOperationCandidate, assertContentRecipientCandidate','assertContentOperationCandidate, assertContentRecipientCandidate, issueContentRecipientCandidate')
  .replace('assertContentRecipientCandidate(recipient,owner.operation);','assertContentRecipientCandidate(issueContentRecipientCandidate(owner.operation),owner.operation);')};
 assert.throws(()=>sourceGate(changed));
 const m=await evaluate(changed),s=setup(m),e=s.issue();
 const exposed=m.b2.readB2ContentForRCandidate(s.r2,e[0],{});
 assert.deepEqual(exposed.scope,scope(),'runtime cannot repair a source that mints its own reader authority');
 const good=setup();assert.throws(()=>modules.b2.readB2ContentForRCandidate(good.r2,good.issue()[0],{}));
});
test('executed recipient-return mutant leaks authority; source/return oracle rejects that source',async()=>{
 const needle=' const right=readB3ContentForRCandidate(b3Role,b3Evidence,recipient);';
 const changed={...sources,join:sources.join.replace(needle,needle+'\n return recipient;')};
 assert.notEqual(changed.join,sources.join);assert.throws(()=>sourceGate(changed));
 const m=await evaluate(changed),s=setup(m),e=s.issue(),recipient=s.compare(e);
 assert(recipient);assert.deepEqual(m.b2.readB2ContentForRCandidate(s.r2,e[0],recipient).scope,scope());
 assert.deepEqual(m.b3.readB3ContentForRCandidate(s.r3,e[1],recipient).scope,scope());
});
