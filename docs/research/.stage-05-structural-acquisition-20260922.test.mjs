import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
import { createControlPlanePublicationStructuralSessionRoleFactoryCandidate as createStructural } from './.stage-05-structural-owner-draft-20260922-r2.ts';
import { createCompletedPSEIntrinsicFactoryCandidate as createPSE } from './.stage-05-pse-acquisition-owner-20260921.ts';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-structural-acquisition-provider-20260922.ts',source=readFileSync(path,'utf8');
const exports=['prepareBetterJointNativePrefixCandidate','prepareNodeJointNativePrefixCandidate','cleanupBetterJointSessionCandidate','cleanupNodeJointSessionCandidate','freezeJointMechanicalOutcomeCandidate','acquireCompletedStructuralCandidate','acquireActiveStructuralCandidate','acquireCompletedPSEIntrinsicCandidate'];
async function loadProvider(text){
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+exports.join(',')+' };').toString('base64'));
}
const provider=await loadProvider(source);
async function fixture(t,phase,{markers=true,corrupt=false}={}){
 const driver=phase==='Completed'?'better-sqlite3':'node:sqlite',h=await createRealSessionGraphV12(t,driver,1,2);
 assert.equal(h.db.prepare('SELECT count(*) AS n FROM sqlite_schema WHERE sql IS NOT NULL').get().n,660);
 if(markers)h.db.exec("INSERT INTO platform_schema_migrations VALUES ('registry',7,1),('route-turn-authority',12,2)");
 if(corrupt)h.db.exec('DROP TRIGGER platform_schema_migrations_no_delete');
 const before=h.all('SELECT org_id,agent_id,session_id,row_version,updated_at_ms FROM platform_session_execution ORDER BY session_id');h.db.close();
 const raw=phase==='Completed'?new Better(h.databasePath,{readonly:true,fileMustExist:true,timeout:0}):new DatabaseSync(h.databasePath,{readOnly:true,timeout:0,allowExtension:false,enableDoubleQuotedStringLiterals:false});
 const nativeClose=raw.close,nativeExec=raw.exec;
 t.after(()=>{if(phase==='Completed'?raw.open:raw.isOpen)Reflect.apply(nativeClose,raw,[]);});
 const pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),state={raw,invalidator:pair.invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false};
 const ledger={structural:null,pse:null},events=[],faults=new Map(),hit=e=>{events.push(e);if(faults.has(e))throw faults.get(e);};
 raw.exec=function(sql){if(sql==='ROLLBACK'){hit('rollback:before');assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(pair.lifetime,pair.acceptor),/invalidated/);}const result=Reflect.apply(nativeExec,this,[sql]);if(sql==='ROLLBACK')hit('rollback:after');return result;};
 raw.close=function(){hit('close:before');const result=Reflect.apply(nativeClose,this,[]);hit('close:after');return result;};
 const outer=createStructural(),factory=outer[phase.toLowerCase()],createName='create'+phase+'StructuralRole',assertName='assert'+phase+'StructuralRole';
 const native=phase==='Completed'?'Better':'Node';
 const prepare=()=>provider['prepare'+native+'JointNativePrefixCandidate'](state);
 const acquire=(cap=factory,p=pair)=>provider['acquire'+phase+'StructuralCandidate'](state,ledger,cap,p.lifetime,p.acceptor);
 const finish=(failed=false,error=undefined)=>provider.freezeJointMechanicalOutcomeCandidate(failed,error,provider['cleanup'+native+'JointSessionCandidate'](state));
 return {phase,raw,pair,state,ledger,events,faults,factory,outer,createName,assertName,prepare,acquire,finish,before};
}
function assertTerminal(x){assert(x.state.cleanupStarted&&x.state.invalidationAttempted&&x.state.closeAttempted);assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(x.pair.lifetime,x.pair.acceptor),/invalidated/);assert.equal(x.events.filter(e=>e==='rollback:before').length,1);assert.equal(x.events.filter(e=>e==='close:before').length,1);}
test('both phase splices strictly typecheck and encode exact immediate assertion-before-ledger',()=>{
 execFileSync(process.execPath,['docs/research/.stage-05-structural-acquisition-render-20260922.mjs','--check']);
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 for(const phase of ['Completed','Active']){
  const fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquire'+phase+'StructuralCandidate');assert.equal(fn.body.statements.length,4);
  assert.equal(fn.body.statements[1].getText(sf),'const structural=factory.create'+phase+'StructuralRole(lifetime,acceptor,state.raw);');
  assert.equal(fn.body.statements[2].getText(sf),'factory.assert'+phase+'StructuralRole(structural,lifetime,acceptor);');
  assert.equal(fn.body.statements[3].getText(sf),'ledger.structural=structural;');
 }
 const imports=sf.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('structural-owner'));assert.equal(imports.length,1);assert(imports[0].importClause.isTypeOnly);
 assert(!source.includes('sqlite_schema'));assert(!source.includes('platform_schema_migrations'));assert(!source.includes('assertGlobalPublicationStructureExactInJointSession('));
});
for(const phase of ['Completed','Active']){
 test(phase+': real complete two-Session parent graph passes structural use in one readonly native session',async t=>{
  const x=await fixture(t,phase);x.prepare();assert.equal(x.acquire(),undefined);assert(x.ledger.structural);
  assert.equal(x.ledger.structural.assertGlobalPublicationStructureExactInJointSession(),undefined);
  const q=x.raw.prepare('SELECT org_id,agent_id,session_id,row_version,updated_at_ms FROM platform_session_execution ORDER BY session_id');if(phase==='Completed')q.safeIntegers(true);else q.setReadBigInts(true);
  assert.deepEqual(q.all().map(r=>({...r})),x.before.map(r=>({...r})));assert.equal(x.finish().failed,false);assertTerminal(x);
  assert.throws(()=>x.ledger.structural.assertGlobalPublicationStructureExactInJointSession(),/invalidated/);
 });
 test(phase+': markerless real-parent graph fails before any later semantic step',async t=>{
  const x=await fixture(t,phase,{markers:false});x.prepare();x.acquire();let later=0,primary;
  try{x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();later++;}catch(error){primary=error;}
  assert.match(primary.message,/structural mismatch/);assert.equal(later,0);assert.equal(x.finish(true,primary).primary,primary);assertTerminal(x);
 });
 test(phase+': assertion-after-effect fault prevents ledger and all following construction',async t=>{
  const x=await fixture(t,phase),primary=Object.freeze({assertAfterEffect:phase});let returned,later=0;
  // Test-only post-assert fault. Both methods still invoke their genuine owner
  // receiver; no wrapper or observer is part of the candidate provider source.
  const cap=Object.freeze({[x.createName](...args){returned=x.factory[x.createName](...args);return returned;},[x.assertName](...args){x.factory[x.assertName](...args);throw primary;}});
  x.prepare();assert.throws(()=>{x.acquire(cap);later++;},e=>e===primary);assert.equal(x.ledger.structural,null);assert.equal(later,0);
  assert.equal(x.finish(true,primary).primary,primary);assertTerminal(x);assert.throws(()=>returned.assertGlobalPublicationStructureExactInJointSession(),/invalidated/);
 });
 test(phase+': foreign active session role and duplicate acquisition reject without changing ledger',async t=>{
  const x=await fixture(t,phase),foreign=R.createRegistryJointDatabaseSessionLifetimePairV12();x.prepare();
  const other=x.factory[x.createName](foreign.lifetime,foreign.acceptor,x.raw);
  const cap=Object.freeze({[x.createName](){return other;},[x.assertName](...args){return x.factory[x.assertName](...args);}});
  assert.throws(()=>x.acquire(cap),/factory\/session/);assert.equal(x.ledger.structural,null);x.acquire();const genuine=x.ledger.structural;
  assert.throws(()=>x.acquire(),/unavailable/);assert.equal(x.ledger.structural,genuine);x.finish();assertTerminal(x);
  R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(foreign.lifetime,foreign.acceptor);foreign.invalidator.invalidateJointSession();
 });
 test(phase+': structural failure remains primary while rollback/close errors retain order',async t=>{
  const x=await fixture(t,phase,{corrupt:true}),end=Object.freeze({rollback:phase}),close=Object.freeze({close:phase});x.prepare();x.acquire();let primary;
  try{x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();assert.fail('expected structural corruption');}catch(error){primary=error;}
  assert.match(primary.message,/structural mismatch/);x.faults.set('rollback:after',end);x.faults.set('close:after',close);
  const outcome=x.finish(true,primary);assert.equal(outcome.primary,primary);assert.deepEqual(outcome.subordinates,[end,close]);assertTerminal(x);
 });
}
test('completed structural and PSE fixed cuts share exact pair/raw, then validate real two-Session rows',async t=>{
 const x=await fixture(t,'Completed');x.prepare();x.acquire();provider.acquireCompletedPSEIntrinsicCandidate(x.state,x.ledger,createPSE(),x.pair.lifetime,x.pair.acceptor);
 // This verifies the two implemented cuts only, not the omitted C02-C07/C09-C12
 // positions or the full provider's all-owner barrier.
 assert(x.ledger.structural&&x.ledger.pse);x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();assert.equal(x.ledger.pse.assertCompletedPSEIntrinsic(),undefined);
 assert.equal(x.finish().failed,false);assertTerminal(x);assert.throws(()=>x.ledger.pse.assertCompletedPSEIntrinsic(),/invalidated/);
});
test('completed malformed structure prevents PSE semantic dispatch despite successful earlier acquisition',async t=>{
 const x=await fixture(t,'Completed',{corrupt:true});x.prepare();x.acquire();provider.acquireCompletedPSEIntrinsicCandidate(x.state,x.ledger,createPSE(),x.pair.lifetime,x.pair.acceptor);
 let pseCalls=0,primary;try{x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();pseCalls++;x.ledger.pse.assertCompletedPSEIntrinsic();}catch(error){primary=error;}
 assert.match(primary.message,/structural mismatch/);assert.equal(pseCalls,0);assert.equal(x.finish(true,primary).primary,primary);assertTerminal(x);assert.throws(()=>x.ledger.pse.assertCompletedPSEIntrinsic(),/invalidated/);
});
for(const phase of ['Completed','Active'])test(phase+': executed omission/early-ledger source mutants violate immediate owner acceptance',async t=>{
 const assertion='  factory.assert'+phase+'StructuralRole(structural,lifetime,acceptor);';
 const mutations=[source.replace(assertion+'\n',''),source.replace(assertion+'\n  ledger.structural=structural;','  ledger.structural=structural;\n'+assertion)];
 for(let index=0;index<mutations.length;index++){
  const mutant=mutations[index];assert.notEqual(mutant,source);const sf=ts.createSourceFile('mutant.ts',mutant,ts.ScriptTarget.Latest,true),fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquire'+phase+'StructuralCandidate');
  assert.throws(()=>assert.equal(fn.body.statements[2].getText(sf),assertion.trim()),e=>e.code==='ERR_ASSERTION');
  const changed=await loadProvider(mutant),x=await fixture(t,phase),error=Object.freeze({phase,index});let assertions=0;
  const cap=Object.freeze({[x.createName](...args){return x.factory[x.createName](...args);},[x.assertName](...args){x.factory[x.assertName](...args);assertions++;throw error;}});
  x.prepare();let threw=false;try{changed['acquire'+phase+'StructuralCandidate'](x.state,x.ledger,cap,x.pair.lifetime,x.pair.acceptor);}catch(e){threw=true;assert.equal(e,error);}
  assert.equal(threw,index===1);assert.equal(assertions,index===1?1:0);assert(x.ledger.structural,'both bad programs publish the ledger despite omitted/failed acceptance');
  x.finish(true,error);assertTerminal(x);assert.throws(()=>x.ledger.structural.assertGlobalPublicationStructureExactInJointSession(),/invalidated/);
 }
});
