import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const names=['api','codec','scopes','b1','b2','b3','join','pse'];
const paths=Object.fromEntries(names.map(n=>[n,'docs/research/.stage-05-pse-readers-'+n+'-20260921.ts']));
const sources=Object.fromEntries(names.map(n=>[n,readFileSync(paths[n],'utf8')]));
function sourceGate(input){
 const dependencies={};
 for(const name of names){
  const ast=ts.createSourceFile(paths[name],input[name],ts.ScriptTarget.Latest,true);dependencies[name]=[];
  for(const n of ast.statements){
   if(ts.isImportDeclaration(n)){
    const spec=n.moduleSpecifier.text,dep=names.find(k=>spec==='./'+paths[k].split('/').at(-1));
    if(dep)dependencies[name].push(dep);else assert(['node:crypto','node:util'].includes(spec));
    const b=n.importClause?.namedBindings;assert(b&&ts.isNamedImports(b));
    for(const e of b.elements){
     assert(!e.propertyName);const imported=e.name.text;
     if(imported==='issuePSEScopeRecipientCandidate')assert.equal(name,'pse');
     if(imported==='issueContentRecipientCandidate')assert.equal(name,'join');
     if(/^readB[123]ScopesForPSECandidate$/.test(imported))assert.equal(name,'pse');
     if(/^readB[23]ContentForRCandidate$/.test(imported))assert.equal(name,'join');
    }
   }
   if(name==='pse')assert(!ts.isExportDeclaration(n)&&!ts.isExportAssignment(n)&&!n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword),'PSE selection stays private');
  }
  assert(!dependencies[name].includes(name));
 }
 assert.deepEqual(dependencies.api,[]);
 const seen=new Set(),visiting=new Set();function visit(n){assert(!visiting.has(n),'cycle');if(seen.has(n))return;visiting.add(n);for(const d of dependencies[n])visit(d);visiting.delete(n);seen.add(n);}names.forEach(visit);
 const pse=ts.createSourceFile('pse.ts',input.pse,ts.ScriptTarget.Latest,true),fn=pse.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='selectPSEScopesCandidate');
 const readCalls=[];function walk(n){if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&/^readB/.test(n.expression.text))readCalls.push(n.expression.text);ts.forEachChild(n,walk);}walk(fn);
 assert.deepEqual(readCalls,['readB1ScopesForPSECandidate','readB2ScopesForPSECandidate','readB3ScopesForPSECandidate']);
}
async function evaluate(input=sources){
 const urls={},mods={};for(const n of names){
  let js=ts.transpileModule(input[n],{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
  for(const dep of names){const spec='./'+paths[dep].split('/').at(-1);if(js.includes(spec)){assert(urls[dep]);js=js.replaceAll(spec,urls[dep]);}}
  if(n==='api')js+=`\nexport const fixture={claim(bridge){const b=frameBridgesV12.get(bridge),route=Object.freeze({});b.route=route;frameRouteBridgesV12.set(route,b);return route;},bind:bindFrameSessionV12};`;
  if(n==='pse')js+='\nexport { selectPSEScopesCandidate };'; // Test-only visibility, never a production export.
  urls[n]='data:text/javascript;base64,'+Buffer.from(js).toString('base64');mods[n]=await import(urls[n]);
 }return mods;
}
const m=await evaluate(),S=()=>({orgId:'o',agentId:'a',sessionId:'s'});
function setup(mod=m){
 const a=mod.api,life=a.createRegistryJointDatabaseSessionLifetimePairV12(),target={recordExactCurrentCompletionInConfiguredFrame(){},recordCleanAbsenceInConfiguredFrame(){},recordForeignCollisionInConfiguredFrame(){},recordCorruptStoredStateInConfiguredFrame(){}};
 const pair=a.createRegistryAdminPolicyUnknownCommitFramePairV12({targetAcceptor:{acceptUnknownCommitFrameTarget(v){assert.equal(v,target);}}});
 const bridge=a.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(pair.acceptor),route=a.fixture.claim(bridge),invocation=pair.issuer.issueUnknownCommitInvocation(target);
 a.fixture.bind(route,invocation,life.lifetime,life.acceptor);
 const op=a.createContentOperationCandidate({invocation,lifetime:life.lifetime,acceptor:life.acceptor});
 const b1=mod.b1.createB1ScopeFactoryCandidate(),b2=mod.b2.createB2ContentFactoryCandidate(),b3=mod.b3.createB3ContentFactoryCandidate();
 const r1=b1.create(op),r2=b2.create(op),r3=b3.create(op);b1.assert(r1,op);b2.assert(r2,op);b3.assert(r3,op);
 function issue(one=[S()],two=[S()],three=[S()]){
  const scope={...S(),mutationId:'m'},rs={...S(),eventKind:'INGRESS',applicationId:'app',installationId:'i',conversationId:'c',eventId:'e'},enc=mod.codec.encodeInteractionCandidateV1(rs,{content:'hello'});
  return [b1.issue(r1,one),b2.issue(r2,scope,rs,enc.canonicalRequestBytes,enc.canonicalRequestDigest,two),b3.issue(r3,scope,Buffer.from('{"content":"hello","timestamp":1}'),three)];
 }
 return {a,life,pair,invocation,op,b1,b2,b3,r1,r2,r3,issue,
  select:e=>mod.pse.selectPSEScopesCandidate(op,r1,e[0],r2,e[1],r3,e[2]),
  join:e=>mod.join.assertInteractionContentInRCandidate(op,r2,e[1],r3,e[2])};
}
const fakes=v=>[{},Object.create(null),{...v},new Proxy(v,{}),structuredClone(v),null,undefined];
test('eight literal modules reproduce, jointly typecheck and preserve the fixed recipient import graph',()=>{
 execFileSync(process.execPath,['docs/research/.stage-05-generate-pse-readers-20260921.mjs','--check']);
 const p=ts.createProgram(Object.values(paths),{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,
  allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);sourceGate(sources);
});
test('three nominal producer aggregates authenticate before one byte-sorted deduplicated PSE selection',()=>{
 const s=setup(),x={...S(),sessionId:'x'},y={...S(),agentId:'b'};
 const e=s.issue([x,S()],[S(),y],[x,S(),y]),got=s.select(e);
 assert.deepEqual(got,[S(),x,y]);assert(Object.isFrozen(got));
 for(const row of got){assert.deepEqual(Object.keys(row),['orgId','agentId','sessionId']);assert(Object.isFrozen(row));}
});
test('PSE use leaves the same B2/B3 evidence valid for the independently authenticated later R join',()=>{
 const s=setup(),e=s.issue();assert.deepEqual(s.select(e),[S()]);assert.equal(s.join(e),undefined);
 assert.deepEqual(s.select(e),[S()]);assert.equal(s.join(e),undefined);
});
test('R and PSE recipients are disjoint even for the exact same operation',()=>{
 const s=setup(),e=s.issue(),r=s.a.issueContentRecipientCandidate(s.op),p=s.a.issuePSEScopeRecipientCandidate(s.op);
 assert.throws(()=>m.b1.readB1ScopesForPSECandidate(s.r1,e[0],r));assert.throws(()=>m.b2.readB2ScopesForPSECandidate(s.r2,e[1],r));assert.throws(()=>m.b3.readB3ScopesForPSECandidate(s.r3,e[2],r));
 assert.throws(()=>m.b2.readB2ContentForRCandidate(s.r2,e[1],p));assert.throws(()=>m.b3.readB3ContentForRCandidate(s.r3,e[2],p));
});
test('same Agent and Session spellings in a second live operation do not authorize scope reads',()=>{
 const a=setup(),b=setup(),e=a.issue(),foreign=b.a.issuePSEScopeRecipientCandidate(b.op);
 for(const call of [()=>m.b1.readB1ScopesForPSECandidate(a.r1,e[0],foreign),()=>m.b2.readB2ScopesForPSECandidate(a.r2,e[1],foreign),()=>m.b3.readB3ScopesForPSECandidate(a.r3,e[2],foreign)])assert.throws(call);
 assert.throws(()=>m.pse.selectPSEScopesCandidate(b.op,a.r1,e[0],a.r2,e[1],a.r3,e[2]));
});
test('fake/copy/proxy and provider-visible objects cannot read any of the three projections',()=>{
 const s=setup(),e=s.issue();for(const v of [...fakes(s.op),s.op,s.r1,s.r2,s.r3,...e,s.life.lifetime,s.life.acceptor,s.invocation]){
  assert.throws(()=>m.b1.readB1ScopesForPSECandidate(s.r1,e[0],v));assert.throws(()=>m.b2.readB2ScopesForPSECandidate(s.r2,e[1],v));assert.throws(()=>m.b3.readB3ScopesForPSECandidate(s.r3,e[2],v));
 }
 const p=s.a.issuePSEScopeRecipientCandidate(s.op);for(const [role,value,read]of [[s.r1,e[0],m.b1.readB1ScopesForPSECandidate],[s.r2,e[1],m.b2.readB2ScopesForPSECandidate],[s.r3,e[2],m.b3.readB3ScopesForPSECandidate]])for(const fake of fakes(value))assert.throws(()=>read(role,fake,p));
});
test('complete projected arrays reject duplicates, sparse slots, extra fields and hostile callbacks',()=>{
 const capture=m.scopes.captureSessionScopesCandidate;let calls=0;
 const array=[S()];Object.defineProperty(array,'0',{get(){calls++;return S();}});
 const row={...S()};Object.defineProperty(row,'sessionId',{get(){calls++;return 's';}});
 for(const input of [Array(1),[S(),S()],[{...S(),mutationId:'hidden'}],array,[row],new Proxy([S()],{ownKeys(){calls++;return [];}}),[new Proxy(S(),{get(){calls++;return 'x';}})]])assert.throws(()=>capture(input));
 assert.equal(calls,0);assert.deepEqual(capture([]),[]);
 const owned=S(),input=[owned],result=capture(input);owned.sessionId='changed';input.length=0;assert.deepEqual(result,[S()]);
});
test('BINARY tuple order preserves Unicode, case and tuple boundaries without locale or joined-key aliases',()=>{
 const capture=m.scopes.captureSessionScopesCandidate;
 const rows=[{orgId:'ab',agentId:'c',sessionId:'s'},{orgId:'a',agentId:'bc',sessionId:'s'},
  {orgId:'😀',agentId:'a',sessionId:'s'},{orgId:'\ue000',agentId:'a',sessionId:'s'},
  {orgId:'A',agentId:'a',sessionId:'s'}];
 assert.deepEqual(capture(rows),[rows[4],rows[1],rows[0],rows[3],rows[2]]);
 for(const text of ['','bad\0key','x'.repeat(1025),'\ud800'])assert.throws(()=>capture([{...S(),sessionId:text}]));
 assert.deepEqual(capture([{...S(),sessionId:'😀'}]),[{...S(),sessionId:'😀'}]);
});
test('no producer can disappear through an empty earlier collection or duplicate scope in another owner',()=>{
 const s=setup(),e=s.issue([], [S()], [S()]);assert.deepEqual(s.select(e),[S()]);
 for(let i=0;i<3;i++){const bad=e.slice();bad[i]={};assert.throws(()=>s.select(bad));}
 assert.throws(()=>s.issue([],[],[S()]));assert.throws(()=>s.issue([],[S()],[]),'content-owning scope cannot be omitted');
});
test('F04 invalidation fences all recipients and scopes without corrupting another active operation',()=>{
 const s=setup(),e=s.issue(),p=s.a.issuePSEScopeRecipientCandidate(s.op),other=setup();s.life.invalidator.invalidateJointSession();
 for(const call of [()=>s.select(e),()=>s.join(e),()=>s.a.issuePSEScopeRecipientCandidate(s.op),()=>m.b1.readB1ScopesForPSECandidate(s.r1,e[0],p),()=>m.b2.readB2ScopesForPSECandidate(s.r2,e[1],p),()=>m.b3.readB3ScopesForPSECandidate(s.r3,e[2],p)])assert.throws(call);
 assert.deepEqual(other.select(other.issue()),[S()]);
});
test('B1 wrong factory/receiver fails before scope material is touched',()=>{
 const s=setup(),other=m.b1.createB1ScopeFactoryCandidate();let calls=0;const hostile=new Proxy([],{get(){calls++;throw Error('touched');}});
 assert.throws(()=>other.issue(s.r1,hostile));assert.throws(()=>Reflect.apply(s.b1.issue,{},[s.r1,hostile]));assert.equal(calls,0);
 assert.throws(()=>other.assert(s.r1,s.op));assert.throws(()=>s.b1.assert(s.r1,setup().op));
});
test('source confinement rejects explicit PSE export lists and owner-side recipient mint imports',()=>{
 assert.throws(()=>sourceGate({...sources,pse:sources.pse+'\nexport { selectPSEScopesCandidate };'}));
 assert.throws(()=>sourceGate({...sources,pse:sources.pse+'\nexport default selectPSEScopesCandidate;'}));
 assert.throws(()=>sourceGate({...sources,b1:sources.b1.replace('assertContentOperationCandidate,assertPSEScopeRecipientCandidate','assertContentOperationCandidate,assertPSEScopeRecipientCandidate,issuePSEScopeRecipientCandidate')}));
});
test('executed missing-third-owner mutant loses authentication despite duplicate data',async()=>{
 const changed={...sources,pse:sources.pse.replace('const three=readB3ScopesForPSECandidate(b3Role,b3Evidence,recipient);','const three=[];')};
 assert.notEqual(changed.pse,sources.pse);assert.throws(()=>sourceGate(changed));const mod=await evaluate(changed),s=setup(mod),e=s.issue();e[2]={};
 assert.deepEqual(s.select(e),[S()],'bad third evidence escaped when its fixed read was omitted');
 const good=setup(),eg=good.issue();eg[2]={};assert.throws(()=>good.select(eg));
});
test('executed global-consumption mutant destroys later R evidence, while genuine PSE-then-R remains valid',async()=>{
 const changed={...sources,b2:sources.b2.replace('assertPSEScopeRecipientCandidate(recipient,owner.operation);return item.pseScopes;','assertPSEScopeRecipientCandidate(recipient,owner.operation);evidence.delete(token);return item.pseScopes;')};
 assert.notEqual(changed.b2,sources.b2);const mod=await evaluate(changed),s=setup(mod),e=s.issue();assert.deepEqual(s.select(e),[S()]);assert.throws(()=>s.join(e));
 const good=setup(),eg=good.issue();good.select(eg);assert.equal(good.join(eg),undefined);
});
