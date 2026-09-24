import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
import * as PS from './.stage-05-service-seed-owner-draft-20260922.ts';
import { createControlPlanePublicationStructuralSessionRoleFactoryCandidate as createStructural } from './.stage-05-structural-owner-draft-20260922-r2.ts';
import { createCompletedPSEIntrinsicFactoryCandidate as createPSE } from './.stage-05-pse-acquisition-owner-20260921.ts';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3'),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',path=root+'.stage-05-service-seed-acquisition-provider-20260922.ts',source=readFileSync(path,'utf8');
const names=['prepareBetterJointNativePrefixCandidate','cleanupBetterJointSessionCandidate','freezeJointMechanicalOutcomeCandidate','acquireCompletedStructuralCandidate','acquireCompletedServiceSeedCandidate','acquireCompletedPSEIntrinsicCandidate'];
let serial=0;
async function load(text=source){const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };\n// '+serial++).toString('base64'));}
const provider=await load();
function shape(text){const sf=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true),fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquireCompletedServiceSeedCandidate');assert.equal(fn.body.statements.length,4);assert(ts.isIfStatement(fn.body.statements[0]));assert.deepEqual(fn.body.statements.slice(1).map(s=>s.getText(sf)),['const serviceSeed=factory.createCompletedServiceSeedRole(lifetime,acceptor,state.raw);','factory.assertCompletedServiceSeedRole(serviceSeed,lifetime,acceptor);','ledger.serviceSeed=serviceSeed;']);return sf;}
async function fixture(t,{markers=true,wrongSeed=false}={}){
 const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);
 if(markers)h.db.exec("INSERT INTO platform_schema_migrations VALUES ('registry',7,1),('route-turn-authority',12,2)");
 const before=h.all('SELECT org_id,agent_id,session_id,row_version,updated_at_ms FROM platform_session_execution ORDER BY session_id');h.db.close();
 const raw=new Better(h.databasePath,{readonly:true,fileMustExist:true,timeout:0}),nativeClose=raw.close,nativeExec=raw.exec;
 t.after(()=>{if(raw.open)Reflect.apply(nativeClose,raw,[]);});
 const pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),state={raw,invalidator:pair.invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false},ledger={structural:null,serviceSeed:null,pse:null};
 const events=[],faults=new Map(),hit=name=>{events.push(name);if(faults.has(name))throw faults.get(name);};
 raw.exec=function(sql){if(sql==='ROLLBACK'){hit('rollback:before');assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(pair.lifetime,pair.acceptor),/invalidated/);}const r=Reflect.apply(nativeExec,this,[sql]);if(sql==='ROLLBACK')hit('rollback:after');return r;};
 raw.close=function(){hit('close:before');const r=Reflect.apply(nativeClose,this,[]);hit('close:after');return r;};
 const factory=PS.createCompletedServiceSeedConstructionCandidate(PS.capturePlatformServicePrincipalSeed(h.c.servicePrincipalId+(wrongSeed?' ':'')));
 let returned;
 // Test-only faults around genuine owner calls. The provider source receives no observer/wrapper API.
 const observed=Object.freeze({createCompletedServiceSeedRole(...args){hit('create:before');returned=factory.createCompletedServiceSeedRole(...args);hit('create:after');return returned;},assertCompletedServiceSeedRole(...args){hit('assert:before');factory.assertCompletedServiceSeedRole(...args);hit('assert:after');}});
 const acquire=(cap=factory,module=provider)=>module.acquireCompletedServiceSeedCandidate(state,ledger,cap,pair.lifetime,pair.acceptor);
 const acquireThree=()=>{provider.acquireCompletedStructuralCandidate(state,ledger,createStructural().completed,pair.lifetime,pair.acceptor);acquire();provider.acquireCompletedPSEIntrinsicCandidate(state,ledger,createPSE(),pair.lifetime,pair.acceptor);};
 const finish=(failed=false,error=undefined)=>provider.freezeJointMechanicalOutcomeCandidate(failed,error,provider.cleanupBetterJointSessionCandidate(state));
 return {h,before,raw,pair,state,ledger,factory,observed,events,faults,acquire,acquireThree,finish,returned:()=>returned,prepare:()=>provider.prepareBetterJointNativePrefixCandidate(state)};
}
function terminal(x){assert(x.state.cleanupStarted&&x.state.invalidationAttempted&&x.state.closeAttempted);assert.equal(x.raw.open,false);assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(x.pair.lifetime,x.pair.acceptor),/invalidated/);}

test('pinned accepted-carrier input separates sole PS parent from child-owned attribution; it does not license a PS child scan',()=>{
 const audit=readFileSync(root+'final-v12-seven-node-completed-db-fact-coverage-dag-preparation.md','utf8'),carrier=readFileSync(root+'final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md','utf8'),sha=s=>createHash('sha256').update(s).digest('hex');
 assert.equal(sha(audit),'dbffb0614472e3b395612107cd494aa7ea787aa4071e6d5a3aeaca63fb2c91e0');assert.equal(sha(carrier),'99ae57ca91013bca789a96c40a319d6288449fb96185e2209aa381a2cf2bd92e');
 assert(carrier.includes('The three sanitized preparations and two coverage audits constrain this packet;'));
 assert(audit.includes('`P_SERVICE` does not re-scan or reinterpret every child table. It proves the sole parent row. Each child\nowner proves its own immediate exact FK and attribution correlation.'));
 assert(audit.includes('The stored-row assertion in `PS-01..03` is the database contribution.'));
 for(const id of ['PS-06','PS-07','PS-08','PS-09'])assert.match(audit,new RegExp('\\| `'+id+'` \\|[^\\n]+child-owned'));
 // This textual/source check repairs a local interpretation, not a new accepted mechanism.
});
test('C02 successor preserves every prior body, strictly typechecks and imports only owner types',()=>{
 execFileSync(process.execPath,[root+'.stage-05-service-seed-acquisition-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync(root+'.stage-05-structural-acquisition-provider-20260922.ts','utf8')));const sf=shape(source);
 const imports=sf.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('service-seed-owner'));assert.equal(imports.length,1);assert(imports[0].importClause.isTypeOnly);
 const fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquireCompletedServiceSeedCandidate');assert.deepEqual(fn.parameters.map(n=>n.name.text),['state','ledger','factory','lifetime','acceptor']);
 assert(!source.includes('platform_service_principals'));assert(!source.includes('capturePlatformServicePrincipalSeed'));assert(!source.includes('assertExactServiceSeedInJointSession('));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('real readonly two-Session C01/C02/C08 cuts acquire first then use STRUCT→PS→PSE on one raw/F04',async t=>{
 const x=await fixture(t);x.prepare();x.acquireThree();assert(x.ledger.structural&&x.ledger.serviceSeed&&x.ledger.pse);x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();assert.equal(x.ledger.serviceSeed.assertExactServiceSeedInJointSession(),undefined);assert.equal(x.ledger.pse.assertCompletedPSEIntrinsic(),undefined);
 const after=x.raw.prepare('SELECT org_id,agent_id,session_id,row_version,updated_at_ms FROM platform_session_execution ORDER BY session_id').safeIntegers(true).all();assert.deepEqual(after.map(r=>({...r})),x.before.map(r=>({...r})));assert.equal(x.finish().failed,false);terminal(x);
 for(const call of [()=>x.ledger.structural.assertGlobalPublicationStructureExactInJointSession(),()=>x.ledger.serviceSeed.assertExactServiceSeedInJointSession(),()=>x.ledger.pse.assertCompletedPSEIntrinsic()])assert.throws(call,/invalidated/);
});
test('wrong captured seed still acquires without semantic read, then fails before later PSE use',async t=>{
 const x=await fixture(t,{wrongSeed:true});x.prepare();x.acquireThree();let pseCalls=0,primary;
 try{x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();x.ledger.serviceSeed.assertExactServiceSeedInJointSession();pseCalls++;x.ledger.pse.assertCompletedPSEIntrinsic();}catch(e){primary=e;}
 assert.equal(primary.code,'SEED_MISMATCH');assert.equal(pseCalls,0);assert.equal(x.finish(true,primary).primary,primary);terminal(x);
});
test('marker failure fences PS semantics despite earlier successful C02 acquisition',async t=>{
 const x=await fixture(t,{markers:false});x.prepare();x.acquireThree();let psCalls=0,primary;
 try{x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();psCalls++;x.ledger.serviceSeed.assertExactServiceSeedInJointSession();}catch(e){primary=e;}
 assert.match(primary.message,/structural mismatch/);assert.equal(psCalls,0);assert.equal(x.finish(true,primary).primary,primary);terminal(x);
});
test('all fixed constructor/assertion cuts prevent ledger and following owner work',async t=>{
 for(const where of ['create:before','create:after','assert:before','assert:after']){
  const x=await fixture(t),primary=Object.freeze({where});x.prepare();x.faults.set(where,primary);let later=0;
  assert.throws(()=>{x.acquire(x.observed);later++;},e=>e===primary);assert.equal(x.ledger.serviceSeed,null);assert.equal(later,0);assert.equal(x.finish(true,primary).primary,primary);terminal(x);
  if(x.returned())assert.throws(()=>x.returned().assertExactServiceSeedInJointSession(),/invalidated/);
 }
});
test('foreign live pair cannot enter C02 ledger; duplicate acquisition preserves the genuine entry',async t=>{
 const x=await fixture(t),q=R.createRegistryJointDatabaseSessionLifetimePairV12();x.prepare();const role=x.factory.createCompletedServiceSeedRole(q.lifetime,q.acceptor,x.raw);
 const wrong={createCompletedServiceSeedRole(){return role;},assertCompletedServiceSeedRole(...args){x.factory.assertCompletedServiceSeedRole(...args);}};
 assert.throws(()=>x.acquire(wrong),/expected factory\/session/);assert.equal(x.ledger.serviceSeed,null);x.acquire();const own=x.ledger.serviceSeed;assert.throws(()=>x.acquire(),/unavailable/);assert.equal(x.ledger.serviceSeed,own);x.finish();terminal(x);R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(q.lifetime,q.acceptor);q.invalidator.invalidateJointSession();
});
test('pre-start and terminal guards perform zero owner calls',async t=>{
 const x=await fixture(t);assert.throws(()=>x.acquire(x.observed),/unavailable/);assert.deepEqual(x.events,[]);x.prepare();x.acquire();x.finish();terminal(x);const before=[...x.events];assert.throws(()=>x.acquire(x.observed),/unavailable/);assert.deepEqual(x.events,before);
});
test('failed native admission prevents C02 entirely and preserves its original error through cleanup',async t=>{
 const x=await fixture(t);x.raw.exec("ATTACH DATABASE ':memory:' AS extra_authority");let primary;try{x.prepare();x.acquire(x.observed);}catch(e){primary=e;}assert(primary instanceof TypeError);assert.equal(x.ledger.serviceSeed,null);assert(!x.events.includes('create:before'));assert.equal(x.finish(true,primary).primary,primary);terminal(x);
});
test('C02 failure including undefined remains primary ahead of ordered rollback and close faults',async t=>{
 for(const primary of [Object.freeze({assert:true}),undefined]){
  const x=await fixture(t),end=Object.freeze({end:true}),close=Object.freeze({close:true});x.prepare();x.faults.set('assert:after',primary);x.faults.set('rollback:after',end);x.faults.set('close:after',close);let threw=false;
  try{x.acquire(x.observed);}catch(e){threw=true;assert.equal(e,primary);}assert(threw);const outcome=x.finish(true,primary);assert.equal(outcome.failed,true);assert.equal(outcome.primary,primary);assert.deepEqual(outcome.subordinates,[end,close]);terminal(x);assert.equal(x.events.filter(e=>e==='rollback:before').length,1);assert.equal(x.events.filter(e=>e==='close:before').length,1);
 }
});
test('executed omitted-assertion and early-ledger mutants violate the exact C02 source/behavior contract',async t=>{
 const assertion='  factory.assertCompletedServiceSeedRole(serviceSeed,lifetime,acceptor);',assignment='  ledger.serviceSeed=serviceSeed;';
 const mutants=[source.replace(assertion+'\n',''),source.replace(assertion+'\n'+assignment,assignment+'\n'+assertion)];
 for(let i=0;i<mutants.length;i++){
  assert.notEqual(mutants[i],source);assert.throws(()=>shape(mutants[i]),e=>e.code==='ERR_ASSERTION');const bad=await load(mutants[i]),x=await fixture(t),primary=Object.freeze({assert:true});x.prepare();x.faults.set('assert:after',primary);let threw=false;try{x.acquire(x.observed,bad);}catch(e){threw=true;assert.equal(e,primary);}
  assert.equal(threw,i===1);assert(x.ledger.serviceSeed);if(i===0)assert(!x.events.includes('assert:before'));assert.equal(x.finish(true,primary).primary,primary);terminal(x);
 }
});
