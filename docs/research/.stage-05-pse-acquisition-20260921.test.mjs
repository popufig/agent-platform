import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
import * as originalOwner from './.stage-05-pse-acquisition-owner-20260921.ts';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',ownerPath=root+'.stage-05-pse-acquisition-owner-20260921.ts',providerPath=root+'.stage-05-pse-acquisition-provider-20260921.ts';
const ownerSource=readFileSync(ownerPath,'utf8'),providerSource=readFileSync(providerPath,'utf8');
const names=['prepareBetterJointNativePrefixCandidate','acquireCompletedPSEIntrinsicCandidate','cleanupBetterJointSessionCandidate','freezeJointMechanicalOutcomeCandidate','returnOrThrowJointMechanicalOutcomeCandidate'];
let serial=0;
async function load(text,path,exports){
 text=text.replaceAll("'./.stage-05-frame-auth-literal-draft-20260921.ts'",JSON.stringify(pathToFileURL(resolve(root+'.stage-05-frame-auth-literal-draft-20260921.ts')).href));
 text=text.replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+exports.join(',')+' };\n// '+serial++).toString('base64'));
}
const originalProvider=await load(providerSource,providerPath,names);
const instrumentation=`
 let observe=(event,value)=>{};
 export function setObserver(fn){observe=fn;}
`;
async function instrument(ownerText=ownerSource,providerText=providerSource){
 ownerText=ownerText.replace('      return publishCompletedPSEIntrinsicRoleCandidate(record);',`      const published=publishCompletedPSEIntrinsicRoleCandidate(record);observe('create:return',published);return published;`)
  .replace('      // Repeatable read-only F03 acceptance:',`      observe('assert:return',role);\n      // Repeatable read-only F03 acceptance:`)
  .replace('      const own = requireCompletedPSEIntrinsicRoleCandidate(this);',`      observe('use:enter',this);\n      const own = requireCompletedPSEIntrinsicRoleCandidate(this);`);
 providerText=providerText.replace('  ledger.pse = pse;',`  observe('ledger:before',pse);\n  ledger.pse = pse;\n  observe('ledger:after',pse);`)
  .replaceAll('try { s.invalidator.invalidateJointSession(); }',`try { observe('invalidate:before');s.invalidator.invalidateJointSession();observe('invalidate:after'); }`);
 return {owner:await load(ownerText+instrumentation,ownerPath,[]),provider:await load(providerText+instrumentation,providerPath,names)};
}
async function fixture(t,instrumented=false){
 const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);h.db.close();
 const raw=new Better(h.databasePath,{readonly:true,fileMustExist:true,timeout:0});t.after(()=>{if(raw.open){if(raw.inTransaction)raw.exec('ROLLBACK');raw.close();}});
 const pair=R.createRegistryJointDatabaseSessionLifetimePairV12();
 const state={raw,invalidator:pair.invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false};
 const ledger={pse:null};const modules=instrumented?await instrument():{owner:originalOwner,provider:originalProvider};
 const events=[],faults=new Map(),observer=(event,value)=>{events.push(event);if(faults.has(event))throw faults.get(event);};
 if(instrumented){modules.owner.setObserver(observer);modules.provider.setObserver(observer);}
 const exec=raw.exec,close=raw.close;
 raw.exec=function(sql){if(sql==='ROLLBACK'){observer('rollback:before');assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(pair.lifetime,pair.acceptor),/invalidated/);}const result=Reflect.apply(exec,this,[sql]);if(sql==='ROLLBACK')observer('rollback:after');return result;};
 raw.close=function(){observer('close:before');const result=Reflect.apply(close,this,[]);observer('close:after');return result;};
 const factory=modules.owner.createCompletedPSEIntrinsicFactoryCandidate();
 const acquire=(f=factory,p=pair)=>modules.provider.acquireCompletedPSEIntrinsicCandidate(state,ledger,f,p.lifetime,p.acceptor);
 return {h,raw,pair,state,ledger,...modules,events,faults,factory,acquire,observer,nativeExec:exec,nativeClose:close};
}
function finish(x,failed=false,error=undefined){const failures=x.provider.cleanupBetterJointSessionCandidate(x.state);return x.provider.freezeJointMechanicalOutcomeCandidate(failed,error,failures);}
function assertTerminal(x){assert.equal(x.state.cleanupStarted,true);assert.equal(x.state.invalidationAttempted,true);assert.equal(x.state.closeAttempted,true);assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(x.pair.lifetime,x.pair.acceptor),/invalidated/);}
function requireCreateAssertLedger(text){
 const sf=ts.createSourceFile('provider.ts',text,ts.ScriptTarget.Latest,true),fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquireCompletedPSEIntrinsicCandidate');assert(fn);
 const s=fn.body.statements;assert.equal(s.length,4);assert(ts.isIfStatement(s[0]));
 assert.equal(s[1].getText(sf),'const pse = factory.createCompletedPSEIntrinsic(lifetime, acceptor, state.raw);');
 assert.equal(s[2].getText(sf),'factory.assertCompletedPSEIntrinsicRole(pse, lifetime, acceptor);');
 assert.equal(s[3].getText(sf),'ledger.pse = pse;');
}
test('two real source modules typecheck; exact create→assert→ledger AST and owner boundary',()=>{
 execFileSync(process.execPath,[root+'.stage-05-pse-acquisition-render-20260921.mjs','--check']);requireCreateAssertLedger(providerSource);
 const p=ts.createProgram([ownerPath,providerPath],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(providerPath,providerSource,ts.ScriptTarget.Latest,true);
 const peer=ast.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('pse-acquisition-owner'));assert.equal(peer.length,1);assert(peer[0].importClause.isTypeOnly);
 assert(!providerSource.includes('platform_session_execution'));assert(!providerSource.includes('PSE_ALL_SQL'));assert(!providerSource.includes('validatePSEAll'));
});
test('unmodified owner plus provider on real readonly database: acquire does no semantic dispatch',async t=>{
 const x=await fixture(t);x.provider.prepareBetterJointNativePrefixCandidate(x.state);assert.equal(x.raw.readonly,true);assert.equal(x.raw.inTransaction,true);
 assert.equal(x.acquire(),undefined);assert(x.ledger.pse);assert.equal(x.ledger.pse.assertCompletedPSEIntrinsic(),undefined);
 const outcome=finish(x);assert.equal(outcome.failed,false);assertTerminal(x);assert.equal(x.raw.open,false);
 assert.throws(()=>x.ledger.pse.assertCompletedPSEIntrinsic(),/invalidated/);
});
test('native prefix and actual owner preserve create→assert→ledger before any use',async t=>{
 const x=await fixture(t,true);x.provider.prepareBetterJointNativePrefixCandidate(x.state);x.acquire();
 assert.deepEqual(x.events,['create:return','assert:return','ledger:before','ledger:after']);x.ledger.pse.assertCompletedPSEIntrinsic();
 assert.equal(x.events.at(-1),'use:enter');assert.equal(finish(x).failed,false);
 assert.deepEqual(x.events.slice(-6),['invalidate:before','invalidate:after','rollback:before','rollback:after','close:before','close:after']);assertTerminal(x);
});
test('failed native gate prevents owner construction and ledger insertion',async t=>{
 const x=await fixture(t,true);x.raw.exec("ATTACH DATABASE ':memory:' AS extra_authority");let primary;
 try{x.provider.prepareBetterJointNativePrefixCandidate(x.state);x.acquire();assert.fail('native gate must reject');}catch(e){primary=e;}
 assert(primary instanceof TypeError);assert.equal(x.ledger.pse,null);assert(!x.events.includes('create:return'));const outcome=finish(x,true,primary);assert.equal(outcome.primary,primary);assertTerminal(x);
});
test('constructor failure after native publication leaves provider ledger empty and invalidates leaked test handle',async t=>{
 const x=await fixture(t,true),primary=Object.freeze({constructorAfterPublication:true});let captured;
 x.owner.setObserver((event,value)=>{x.observer(event,value);if(event==='create:return'){captured=value;throw primary;}});
 x.provider.prepareBetterJointNativePrefixCandidate(x.state);assert.throws(()=>x.acquire(),e=>e===primary);assert.equal(x.ledger.pse,null);assert(!x.events.includes('assert:return'));
 const result=finish(x,true,primary);assert.equal(result.primary,primary);assertTerminal(x);assert.throws(()=>captured.assertCompletedPSEIntrinsic(),/invalidated/);
});
test('assert failure after successful create has no ledger entry or semantic use and retains original primary',async t=>{
 const x=await fixture(t,true),primary=Object.freeze({assertAfterEffect:true});x.faults.set('assert:return',primary);x.provider.prepareBetterJointNativePrefixCandidate(x.state);
 assert.throws(()=>x.acquire(),e=>e===primary);assert.equal(x.ledger.pse,null);assert.deepEqual(x.events,['create:return','assert:return']);
 const result=finish(x,true,primary);assert.equal(result.primary,primary);assert.equal(result.subordinates.length,0);assertTerminal(x);
});
test('returned genuine role from another active F04 pair is rejected before ledger insertion',async t=>{
 const x=await fixture(t,true),foreign=R.createRegistryJointDatabaseSessionLifetimePairV12();x.provider.prepareBetterJointNativePrefixCandidate(x.state);
 const prior=x.factory.createCompletedPSEIntrinsic(foreign.lifetime,foreign.acceptor,x.raw);
 // A malformed fixed factory is a test-only foreign-return fault. Acceptance
 // still invokes the genuine owner assertion with its original receiver.
 const bad=Object.freeze({createCompletedPSEIntrinsic(){return prior;},assertCompletedPSEIntrinsicRole(...args){return x.factory.assertCompletedPSEIntrinsicRole(...args);}});
 assert.throws(()=>x.acquire(bad),/expected factory\/session/);assert.equal(x.ledger.pse,null);finish(x,true,new Error('acquisition rejected'));assertTerminal(x);
 R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(foreign.lifetime,foreign.acceptor);foreign.invalidator.invalidateJointSession();
});
test('ledger boundaries preserve empty-before versus accepted-after state without semantic work',async t=>{
 for(const where of ['ledger:before','ledger:after']){
  const x=await fixture(t,true),primary=Object.freeze({where});x.faults.set(where,primary);x.provider.prepareBetterJointNativePrefixCandidate(x.state);
  assert.throws(()=>x.acquire(),e=>e===primary);assert.equal(x.ledger.pse===null,where==='ledger:before');assert(!x.events.includes('use:enter'));
  assert.equal(finish(x,true,primary).primary,primary);assertTerminal(x);if(x.ledger.pse)assert.throws(()=>x.ledger.pse.assertCompletedPSEIntrinsic(),/invalidated/);
 }
});
test('failed acquisition and later cleanup faults keep primary and ordered subordinate identities',async t=>{
 const x=await fixture(t,true),primary=Object.freeze({assert:true}),end=Object.freeze({rollback:true}),close=Object.freeze({close:true});
 x.faults.set('assert:return',primary);x.faults.set('rollback:after',end);x.faults.set('close:after',close);x.provider.prepareBetterJointNativePrefixCandidate(x.state);assert.throws(()=>x.acquire(),e=>e===primary);
 const outcome=finish(x,true,primary);assert.equal(outcome.primary,primary);assert.deepEqual(outcome.subordinates,[end,close]);assertTerminal(x);assert.equal(x.raw.open,false);
 assert.equal(x.events.filter(e=>e==='rollback:before').length,1);assert.equal(x.events.filter(e=>e==='close:before').length,1);
});
test('successful acquisition plus cleanup failure rejects mechanically without replaying a semantic result',async t=>{
 const x=await fixture(t,true),end=Object.freeze({end:true}),close=Object.freeze({close:true});x.provider.prepareBetterJointNativePrefixCandidate(x.state);x.acquire();x.faults.set('rollback:after',end);x.faults.set('close:after',close);
 const outcome=finish(x);assert.equal(outcome.primary,end);assert.deepEqual(outcome.subordinates,[close]);assert.throws(()=>x.provider.returnOrThrowJointMechanicalOutcomeCandidate(outcome),e=>e===end);assertTerminal(x);
});
test('undefined acquisition throw remains primary despite truthy cleanup error',async t=>{
 const x=await fixture(t,true),close=Object.freeze({close:true});x.faults.set('assert:return',undefined);x.faults.set('close:after',close);x.provider.prepareBetterJointNativePrefixCandidate(x.state);
 let caught=false;try{x.acquire();}catch(e){caught=true;assert.equal(e,undefined);}assert(caught);
 const outcome=finish(x,true,undefined);assert.equal(outcome.failed,true);assert.equal(outcome.primary,undefined);assert.deepEqual(outcome.subordinates,[close]);assertTerminal(x);
});
test('retirement after external transaction end skips rollback and still invalidates then closes once',async t=>{
 const x=await fixture(t,true);x.provider.prepareBetterJointNativePrefixCandidate(x.state);x.acquire();Reflect.apply(x.nativeExec,x.raw,['ROLLBACK']);
 assert.equal(finish(x).failed,false);assert.equal(x.state.endAttempted,false);assert(!x.events.includes('rollback:before'));assertTerminal(x);
});
test('duplicate acquisition and cleanup reject with zero further native/owner work',async t=>{
 const x=await fixture(t,true);x.provider.prepareBetterJointNativePrefixCandidate(x.state);x.acquire();let before=[...x.events];assert.throws(()=>x.acquire(),/unavailable/);assert.deepEqual(x.events,before);
 finish(x);before=[...x.events];assert.throws(()=>x.acquire(),/unavailable/);assert.throws(()=>finish(x),/already started/);assert.deepEqual(x.events,before);
});
test('executed source mutants detect omitted assertion and early ledger, not a fictitious acceptance latch',async t=>{
 const mutations=[
  providerSource.replace('  factory.assertCompletedPSEIntrinsicRole(pse, lifetime, acceptor);\n',''),
  providerSource.replace('  factory.assertCompletedPSEIntrinsicRole(pse, lifetime, acceptor);\n  ledger.pse = pse;','  ledger.pse = pse;\n  factory.assertCompletedPSEIntrinsicRole(pse, lifetime, acceptor);'),
 ];
 for(let i=0;i<mutations.length;i++){
  assert.notEqual(mutations[i],providerSource);assert.throws(()=>requireCreateAssertLedger(mutations[i]),e=>e.code==='ERR_ASSERTION');
  const x=await fixture(t,true),a=await instrument(ownerSource,mutations[i]);a.provider.setObserver(x.observer);x.provider.prepareBetterJointNativePrefixCandidate(x.state);
  const primary=Object.freeze({acceptanceFailure:true});x.faults.set('assert:return',primary);
  let thrown=false;try{a.provider.acquireCompletedPSEIntrinsicCandidate(x.state,x.ledger,x.factory,x.pair.lifetime,x.pair.acceptor);}catch(e){thrown=true;assert.equal(e,primary);}
  if(i===0){assert.equal(thrown,false);assert(x.ledger.pse);assert(!x.events.includes('assert:return'));}
  else {assert.equal(thrown,true);assert(x.ledger.pse);assert(x.events.indexOf('ledger:after')<x.events.indexOf('assert:return'));}
  finish(x,true,primary);assertTerminal(x);
 }
});
