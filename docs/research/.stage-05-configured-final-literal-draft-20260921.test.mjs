import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-configured-final-literal-draft-20260921.ts',source=readFileSync(path,'utf8');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const data=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const frameSource=readFileSync('docs/research/.stage-05-frame-auth-literal-draft-20260921.ts','utf8');
const frameJS=compile(frameSource).replace('record.stage = "RETIRED";','record.stage = "RETIRED"; testRetire.calls++; if(testRetire.fail)throw testRetire.error;');
const frameURL=data(frameJS+`
export const testRetire={calls:0,fail:false,error:undefined};
export const fixture={
 claim(bridge){const b=frameBridgesV12.get(bridge);if(!b||b.route!==null)throw Error('fixture route');const r=Object.freeze({});b.route=r;frameRouteBridgesV12.set(r,b);return r;},
 bind:bindFrameSessionV12,
 state(invocation){return frameInvocationsV12.get(invocation)?.stage;}
};`),R=await import(frameURL);
const temporal=await import(data(compile(readFileSync('docs/research/.stage-05-temporal-literal-draft-20260920.ts','utf8'))));
async function core(text=source){
 const instrumented='const testRecords=new WeakMap();\n'+compile(text).replace('return facade;','testRecords.set(facade,{frame,target,targetAcceptor,pair,invocationFrames,consumeExactCurrent,terminalizeTarget,ledger:()=>ledger}); return facade;')+
  '\nexport { createConfiguredFrameCoreCandidate }; export const inspect=f=>testRecords.get(f);';
 return import(data(instrumented.replaceAll('./.stage-05-frame-auth-literal-draft-20260921.ts',frameURL)));
}
const C=await core();
const commands={EXACT_CURRENT:'writeExactCurrentCompletion',CLEAN_ABSENCE:'writeCleanAbsence',FOREIGN_COLLISION:'writeForeignCollision',CORRUPT_STORED_STATE:'writeCorruptStoredState'};
const targetMethods=['recordExactCurrentCompletionInConfiguredFrame','recordCleanAbsenceInConfiguredFrame','recordForeignCollisionInConfiguredFrame','recordCorruptStoredStateInConfiguredFrame'];
function caught(fn){try{return {threw:false,value:fn()};}catch(error){return {threw:true,error};}}
function setup(action,{claim=true,api=C,cleanup}={}){
 R.testRetire.fail=false;R.testRetire.error=undefined;
 const carrier=temporal.createRegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12();
 const facade=api.createConfiguredFrameCoreCandidate(carrier.collaborator),record=api.inspect(facade);
 const bridge=R.createRegistryAdminPolicyUnknownCommitJointSessionBridgeV12(record.pair.acceptor);
 const route=claim?R.fixture.claim(bridge):null;
 const life=R.createRegistryJointDatabaseSessionLifetimePairV12();let invocation,calls=0;
 carrier.completion.completeUnknownCommitClassifier({classifierOperation:Object.freeze({classifyUnknownCommitInJointSession(value){
  invocation=value;calls++;R.fixture.bind(route,value,life.lifetime,life.acceptor);
  const writer=record.pair.acceptor.acceptUnknownCommitFrameWriter(value);
  try{return action({writer,life,record,facade,invocation:value});}
  finally{if(cleanup)cleanup(life);else life.invalidator.invalidateJointSession();}
 }})});carrier.collaborator.assertCompletedForActivation();
 return {facade,record,life,carrier,invocation:()=>invocation,calls:()=>calls};
}
test('private source typechecks, captures collaborator before pair mint, and exposes no class API',()=>{
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 const targetBodies=[],literals=[];function visit(n){if(ts.isMethodDeclaration(n)&&targetMethods.includes(n.name.getText(ast)))targetBodies.push(n);if(ts.isStringLiteral(n))literals.push(n.text);ts.forEachChild(n,visit);}visit(ast);
 assert.equal(targetBodies.length,4);for(const value of ['READY','IN_FLIGHT','SUCCEEDED','FAILED'])assert(literals.includes(value),'explicit outer resolution terminal state');assert(!literals.some(v=>['PENDING_COMPLETION','ACTIVATED','USED'].includes(v)),'inner temporal state is not copied');
 for(const method of targetBodies){assert.equal(method.body.statements.length,2);assert.equal(method.body.statements[0].getText(ast),'assertTarget(this);');assert.match(method.body.statements[1].getText(ast),/^frame\.durable = '[A-Z_]+';$/);}
 assert(source.indexOf('const classify =')<source.indexOf('const target:'));assert(source.indexOf('const classify =')<source.indexOf('const pair ='));
 const s=setup(({writer})=>writer.writeExactCurrentCompletion());assert.deepEqual(Reflect.ownKeys(s.facade),['resolve']);
 let getter=0;assert.throws(()=>C.createConfiguredFrameCoreCandidate({get classifyUnknownCommit(){getter++;return ()=>{};}}),TypeError);assert.equal(getter,0);
});
test('exact current releases retained success only after retirement/terminalization/consume; private target cannot be reused',()=>{
 const s=setup(({writer,record})=>{assert.throws(()=>record.consumeExactCurrent());writer.writeExactCurrentCompletion();assert.throws(()=>record.consumeExactCurrent());});
 const success=Object.freeze({retained:true}),before=R.testRetire.calls;assert.equal(s.facade.resolve({},success),success);
 assert.equal(R.testRetire.calls,before+1);assert.equal(R.fixture.state(s.invocation()),'RETIRED');assert.equal(s.record.frame.targetPhase,'TERMINAL');assert(s.record.frame.consumed);
 const a=caught(()=>s.facade.resolve({},success)),b=caught(()=>s.facade.resolve({},success));assert(a.threw&&b.threw);assert.equal(a.error,b.error);assert.equal(s.calls(),1);
});
test('three semantic failure classes retain exact prebuilt primary and are never consumed',()=>{
 for(const kind of ['CLEAN_ABSENCE','FOREIGN_COLLISION','CORRUPT_STORED_STATE']){
  const primary=Object.freeze({kind}),s=setup(({writer})=>{writer[commands[kind]]();throw primary;});
  assert.equal(caught(()=>s.facade.resolve({},{})).error,primary);assert.equal(s.record.frame.durable,kind);assert.equal(s.record.frame.targetPhase,'TERMINAL');assert(!s.record.frame.consumed);
  assert.equal(caught(()=>s.facade.resolve({},{})).error,primary);assert.equal(s.calls(),1);
 }
});
test('pre-verdict failures preserve original UNKNOWN with exact private subordinate identities',()=>{
 for(const error of [undefined,null,false,Object.freeze({native:true})]){
  const unknown=Object.freeze({originalUnknown:true}),s=setup(()=>{throw error;});
  assert.equal(caught(()=>s.facade.resolve(unknown,{})).error,unknown);assert.equal(s.record.frame.durable,'UNKNOWN');assert.deepEqual(s.record.ledger(),[error]);assert(Object.isFrozen(s.record.ledger()));assert(!s.record.frame.consumed);
 }
});
test('normal return without a class cannot release success or invent an absence verdict',()=>{
 const unknown={},s=setup(()=>{});assert.equal(caught(()=>s.facade.resolve(unknown,{})).error,unknown);assert.equal(s.record.frame.durable,'UNKNOWN');assert.equal(s.record.ledger().length,1);assert(!s.record.frame.consumed);
});
test('normal return after a failure-class command is a protocol failure, never success or an invented semantic primary',()=>{
 const s=setup(({writer})=>writer.writeCleanAbsence()),unknown={};
 const result=caught(()=>s.facade.resolve(unknown,{}));assert(result.threw);assert(result.error instanceof TypeError);assert.notEqual(result.error,unknown);
 assert.equal(s.record.frame.durable,'CLEAN_ABSENCE');assert(!s.record.frame.consumed);
});
test('forged resolution receivers reject before issuing or calling a collaborator',()=>{
 const s=setup(()=>assert.fail('no collaborator'));
 for(const receiver of [{...s.facade},new Proxy(s.facade,{}),{}])assert.throws(()=>Reflect.apply(s.facade.resolve,receiver,[{},{}]),/receiver/);
 assert.equal(s.calls(),0);assert.equal(s.record.frame.targetPhase,'NEW');assert.equal(s.record.frame.durable,'UNKNOWN');
});
test('nonvoid collaborator result never releases retained success',()=>{
 const primary={},s=setup(()=>({then(){assert.fail('no thenable invocation');}}));
 assert.equal(caught(()=>s.facade.resolve(primary,{})).error,primary);assert.equal(s.record.frame.durable,'UNKNOWN');assert(!s.record.frame.consumed);
});
test('exact-current later failure keeps its durable class but suppresses consumption',()=>{
 const cleanupFailure={},s=setup(({writer})=>{writer.writeExactCurrentCompletion();throw cleanupFailure;});
 assert.equal(caught(()=>s.facade.resolve({},{})).error,cleanupFailure);assert.equal(s.record.frame.durable,'EXACT_CURRENT');assert(!s.record.frame.consumed);assert.equal(s.record.frame.targetPhase,'TERMINAL');
});
test('post-RETIRED fault becomes primary after success, preserving class and unconsumed target terminality',()=>{
 const retirement={},s=setup(({writer})=>writer.writeExactCurrentCompletion());R.testRetire.fail=true;R.testRetire.error=retirement;
 try{assert.equal(caught(()=>s.facade.resolve({},{})).error,retirement);assert.equal(R.fixture.state(s.invocation()),'RETIRED');assert.equal(s.record.frame.targetPhase,'TERMINAL');assert.equal(s.record.frame.durable,'EXACT_CURRENT');assert(!s.record.frame.consumed);}finally{R.testRetire.fail=false;}
});
test('retirement fault is subordinate to semantic failure and original UNKNOWN respectively',()=>{
 for(const verdict of [false,true]){
  const primary={},unknown={},retirement={},s=setup(({writer})=>{if(verdict)writer.writeCleanAbsence();throw primary;});R.testRetire.fail=true;R.testRetire.error=retirement;
  try{assert.equal(caught(()=>s.facade.resolve(unknown,{})).error,verdict?primary:unknown);assert.deepEqual(s.record.ledger(),verdict?[retirement]:[primary,retirement]);assert.equal(R.fixture.state(s.invocation()),'RETIRED');assert.equal(s.record.frame.targetPhase,'TERMINAL');}finally{R.testRetire.fail=false;}
 }
});
test('wrong/copy/proxy target and acceptor calls reject before class mutation',()=>{
 const foreign=setup(()=>{}),s=setup(({writer,record})=>{
  for(const value of [{...record.target},new Proxy(record.target,{}),foreign.record.target])assert.throws(()=>Reflect.apply(record.target.recordCleanAbsenceInConfiguredFrame,value,[]));
  for(const value of [{...record.targetAcceptor},new Proxy(record.targetAcceptor,{})])assert.throws(()=>Reflect.apply(record.targetAcceptor.acceptUnknownCommitFrameTarget,value,[record.target]));
  assert.equal(record.frame.durable,'UNKNOWN');writer.writeExactCurrentCompletion();
  for(const method of targetMethods)assert.throws(()=>record.target[method]());
 });s.facade.resolve({},{});assert.equal(s.record.frame.durable,'EXACT_CURRENT');
 for(const method of targetMethods)assert.throws(()=>s.record.target[method]());assert.throws(()=>s.record.consumeExactCurrent());assert.throws(()=>s.record.terminalizeTarget());
});
test('issue failure has zero retirement, terminal target and original UNKNOWN primary',()=>{
 const s=setup(()=>assert.fail('no collaborator'),{claim:false}),unknown={},before=R.testRetire.calls;
 assert.equal(caught(()=>s.facade.resolve(unknown,{})).error,unknown);assert.equal(R.testRetire.calls,before);assert.equal(s.calls(),0);assert.equal(s.record.frame.targetPhase,'TERMINAL');assert.equal(s.record.frame.durable,'UNKNOWN');
});
test('reentry does not issue a second invocation or change the outer frame',()=>{
 let s;s=setup(({writer})=>{assert.throws(()=>s.facade.resolve({},{}),/already in flight/);writer.writeExactCurrentCompletion();});const before=R.testRetire.calls;s.facade.resolve({},{});assert.equal(s.calls(),1);assert.equal(R.testRetire.calls,before+1);
});
test('actual Node cleanup failure after command stays primary while retirement and target terminalization still run',()=>{
 const db=new DatabaseSync(':memory:');db.exec('BEGIN');const nativeClose=db.close,closeFailure={close:true};let closes=0;
 db.close=function(){closes++;Reflect.apply(nativeClose,this,[]);throw closeFailure;};
 const s=setup(({writer})=>writer.writeExactCurrentCompletion(),{cleanup(life){life.invalidator.invalidateJointSession();db.exec('ROLLBACK');db.close();}});
 assert.equal(caught(()=>s.facade.resolve({},{})).error,closeFailure);assert.equal(closes,1);assert.equal(db.isOpen,false);assert.equal(R.fixture.state(s.invocation()),'RETIRED');assert.equal(s.record.frame.targetPhase,'TERMINAL');assert.equal(s.record.frame.durable,'EXACT_CURRENT');assert(!s.record.frame.consumed);
});
test('executed UNKNOWN-substitution and missing-target-terminalization mutants fail their exact oracles',async()=>{
 const wrongSource=source.replace('primary = originalUnknown;\n            subordinates.push(error);','primary = error;\n            subordinates.push(error);');assert.notEqual(wrongSource,source);
 const wrong=await core(wrongSource);
 const unknown={},operational={},s=setup(()=>{throw operational;},{api:wrong});
 assert.throws(()=>assert.equal(caught(()=>s.facade.resolve(unknown,{})).error,unknown),e=>e.code==='ERR_ASSERTION');
 const unrevokedSource=source.replace('            terminalizeTarget();','            void target;');assert.notEqual(unrevokedSource,source);
 const unrevoked=await core(unrevokedSource);
 const x=setup(({writer})=>{writer.writeCleanAbsence();throw operational;},{api:unrevoked});caught(()=>x.facade.resolve(unknown,{}));
 assert.throws(()=>assert.equal(x.record.frame.targetPhase,'TERMINAL'),e=>e.code==='ERR_ASSERTION');
});

test('Decision72 outer pre-verdict primary replays exactly, distinct from inner temporal failure',()=>{
 for(const unknown of [undefined,null,false,NaN,{},Symbol('unknown')]){
  const operational={},s=setup(()=>{throw operational;});
  const first=caught(()=>s.facade.resolve(unknown,{}));assert(first.threw);assert(Object.is(first.error,unknown));
  for(let i=0;i<3;i++){const later=caught(()=>s.facade.resolve({different:true},{}));assert(later.threw);assert(Object.is(later.error,unknown));}
  assert.equal(caught(()=>s.carrier.collaborator.classifyUnknownCommit(s.invocation())).error,operational);assert.equal(s.calls(),1);
 }
});
test('Decision72 final retirement failure replays from outer while inner remains successfully closed',()=>{
 const primary={},s=setup(({writer})=>writer.writeExactCurrentCompletion());R.testRetire.fail=true;R.testRetire.error=primary;
 try{
  assert.equal(caught(()=>s.facade.resolve({},{})).error,primary);const retires=R.testRetire.calls;
  assert.equal(caught(()=>s.facade.resolve({},{})).error,primary);assert.equal(R.testRetire.calls,retires);
  const inner=caught(()=>s.carrier.collaborator.classifyUnknownCommit(s.invocation()));assert(inner.threw);assert.notEqual(inner.error,primary);
  assert.equal(caught(()=>s.carrier.collaborator.classifyUnknownCommit(s.invocation())).error,inner.error);assert.equal(s.calls(),1);assert(!s.record.frame.consumed);
 }finally{R.testRetire.fail=false;}
});
test('Decision72 issue failure freezes original UNKNOWN without invoking inner classification',()=>{
 const unknown={},s=setup(()=>assert.fail('no dispatch'),{claim:false}),before=R.testRetire.calls;
 assert.equal(caught(()=>s.facade.resolve(unknown,{})).error,unknown);assert.equal(caught(()=>s.facade.resolve({},{})).error,unknown);
 assert.equal(s.calls(),0);assert.equal(R.testRetire.calls,before);assert.equal(s.record.frame.targetPhase,'TERMINAL');
});
test('Decision72 hostile primary and repeated-call operands are retained without inspection',()=>{
 let traps=0;const hostile=new Proxy({}, {get(){traps++;throw Error('unexpected read');},ownKeys(){traps++;throw Error('unexpected keys');}});
 const s=setup(({writer})=>{writer.writeCleanAbsence();throw hostile;});
 assert.equal(caught(()=>s.facade.resolve({},{})).error,hostile);assert.equal(caught(()=>s.facade.resolve(hostile,hostile)).error,hostile);assert.equal(traps,0);assert.equal(s.calls(),1);
});
test('Decision72 escaping nested resolution error cannot replace original pre-verdict UNKNOWN',()=>{
 const unknown={};let s;s=setup(()=>s.facade.resolve({},{}));
 assert.equal(caught(()=>s.facade.resolve(unknown,{})).error,unknown);assert.equal(caught(()=>s.facade.resolve({},{})).error,unknown);assert.equal(s.calls(),1);
 assert.equal(s.record.frame.durable,'UNKNOWN');assert.equal(s.record.frame.targetPhase,'TERMINAL');
});
