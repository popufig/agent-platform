import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {createCanonicalBindingV4,deploymentBindingV4ProductSetDigest} from '../../skeleton/runtime/src/deployment-binding-v4.ts';
import {createALocalDatabasePublicationPort} from '../../skeleton/runtime/src/deployment-binding-v4-authority.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
import * as PS from './.stage-05-service-seed-owner-draft-20260922.ts';
import * as P from './.stage-05-model-origin-draft-20260922.ts';
import {createCompletedProfileConstructionCandidate} from './.stage-05-profile-owner-draft-20260922.ts';
import {createControlPlanePublicationStructuralSessionRoleFactoryCandidate} from './.stage-05-structural-owner-draft-20260922-r2.ts';
import {createCompletedPSEIntrinsicFactoryCandidate} from './.stage-05-pse-acquisition-owner-20260921.ts';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3'),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',path=root+'.stage-05-a-u13-acquisition-provider-20260922.ts',source=readFileSync(path,'utf8');
const names=['prepareBetterJointNativePrefixCandidate','cleanupBetterJointSessionCandidate','freezeJointMechanicalOutcomeCandidate','acquireCompletedStructuralCandidate','acquireCompletedServiceSeedCandidate','acquireCompletedProfileCandidate','acquireCompletedAU13Candidate','acquireCompletedAStandardCandidate','acquireCompletedPSEIntrinsicCandidate'];
let serial=0;
async function load(text=source){const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };\n// '+serial++).toString('base64'));}
const provider=await load();
let aText=readFileSync(root+'.stage-05-a-u13-database-draft-20260922.ts','utf8');
for(const f of ['.stage-05-model-origin-draft-20260922.ts','.stage-05-frame-auth-literal-draft-20260921.ts'])aText=aText.replaceAll("'./"+f+"'",JSON.stringify(pathToFileURL(resolve(root+f)).href));
aText=aText.replaceAll("'../../skeleton/runtime/src/deployment-binding-v4.ts'",JSON.stringify(pathToFileURL(resolve('skeleton/runtime/src/deployment-binding-v4.ts')).href)).replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(root+'.stage-05-a-u13-database-draft-20260922.ts')).href));
const aJs=ts.transpileModule(aText,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const A=await import('data:text/javascript;base64,'+Buffer.from(aJs+'\nexport {createAU13PrivateCorrelationFactoryCandidate};').toString('base64'));
function shape(text){const sf=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true),fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquireCompletedAU13Candidate');assert.equal(fn.body.statements.length,4);assert(ts.isIfStatement(fn.body.statements[0]));assert.deepEqual(fn.body.statements.slice(1).map(n=>n.getText(sf)),['const aLocal=factory.createCompletedAU13DatabaseRole(lifetime,acceptor,state.raw);','factory.assertCompletedAU13DatabaseRole(aLocal,lifetime,acceptor);','ledger.aLocal=aLocal;']);return sf;}
async function fixture(t,{mismatch=false,foreignModel=false}={}){
 const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);
 const members=h.sessions.map(({S,C},i)=>({...S,agent_key:'agent',session_key:'session-'+i,slot_id:'slot-'+i,slot_ordinal:i,assets:[],config_version:Number(C.config_version),configuration_digest:'sha256:'+C.configuration_digest,resolved_bundle_digest:'sha256:'+C.resolved_bundle_digest,daemon_port:4100+i,web_port:5100+i}));
 const binding=createCanonicalBindingV4({configured_image_reference:h.image,daemon_container_port:9090,document_version:4,fleet_owner:'a'.repeat(32),scope_id:'a'.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
 const port=createALocalDatabasePublicationPort({exec(sql){h.db.exec(sql);},close(){h.db.close();},prepare(sql){const s=h.db.prepare(sql);return {run(...v){return s.run(...v);},get(...v){return s.get(...v);},all(...v){return s.all(...v);}};}});
 port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},attribution:{servicePrincipalId:h.c.servicePrincipalId,traceId:'seed',reason:'test'}});
 const restore={restoreOperationId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',servicePrincipalId:h.c.servicePrincipalId,traceId:'restore',reason:'test',backupRoot:'/backup',targetRoot:'/target',fleetSpecPath:'/fleet',limitsDigest:'sha256:'+'a'.repeat(64),immutableInputDigest:'sha256:'+'b'.repeat(64),expectedDeploymentEpoch:1n,claimedDeploymentEpoch:2n};
 h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(...Object.values(restore),0);
 h.db.exec("INSERT INTO platform_schema_migrations VALUES ('registry',7,1),('route-turn-authority',12,2)");const before=h.all('SELECT org_id,agent_id,session_id,row_version FROM platform_session_execution ORDER BY session_id');h.db.close();
 const raw=new Better(h.databasePath,{readonly:true,fileMustExist:true,timeout:0});t.after(()=>{if(raw.open)raw.close();});
 const pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),state={raw,invalidator:pair.invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false},ledger={structural:null,serviceSeed:null,profile:null,aLocal:null,pse:null};
 const model=P.loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:'https://relay.example.test/openai/v1',AGENT_MODEL:foreignModel?'other-model':'gpt-5.6-sol',AGENT_EFFORT:'high'}),owner=A.createAU13PrivateCorrelationFactoryCandidate(),operation=owner.createOperation(),correlation=owner.seal(operation,binding,1n,mismatch?{...restore,reason:'wrong'}:restore),aLocal=owner.createDatabaseConstruction(correlation,operation,model);
 const service=PS.createCompletedServiceSeedConstructionCandidate(PS.capturePlatformServicePrincipalSeed(h.c.servicePrincipalId));
 const acquire=(factory=aLocal,module=provider)=>module.acquireCompletedAU13Candidate(state,ledger,factory,pair.lifetime,pair.acceptor);
 const all=()=>{provider.acquireCompletedStructuralCandidate(state,ledger,createControlPlanePublicationStructuralSessionRoleFactoryCandidate().completed,pair.lifetime,pair.acceptor);provider.acquireCompletedServiceSeedCandidate(state,ledger,service,pair.lifetime,pair.acceptor);provider.acquireCompletedProfileCandidate(state,ledger,createCompletedProfileConstructionCandidate(),pair.lifetime,pair.acceptor);acquire();provider.acquireCompletedPSEIntrinsicCandidate(state,ledger,createCompletedPSEIntrinsicFactoryCandidate(),pair.lifetime,pair.acceptor);};
 const finish=(failed=false,error=undefined)=>provider.freezeJointMechanicalOutcomeCandidate(failed,error,provider.cleanupBetterJointSessionCandidate(state));
 const beforeA=()=>{ledger.structural.assertGlobalPublicationStructureExactInJointSession();ledger.serviceSeed.assertExactServiceSeedInJointSession();ledger.profile.assertCompletedProfileInJointSession();};
 return {raw,pair,state,ledger,aLocal,acquire,all,finish,before,beforeA,model,binding,claim:()=>owner.claimFinalFile(correlation,operation),prepare:()=>provider.prepareBetterJointNativePrefixCandidate(state)};
}
function terminal(x){assert.equal(x.raw.open,false);assert(x.state.invalidationAttempted&&x.state.endAttempted&&x.state.closeAttempted);assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(x.pair.lifetime,x.pair.acceptor),/invalidated/);}
test('U13 C04 exact type-only create/assert/ledger boundary receives no correlation or file data',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-u13-acquisition-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync(root+'.stage-05-a-acquisition-provider-20260922.ts','utf8')));const sf=shape(source),imports=sf.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('a-u13'));assert.equal(imports.length,1);assert(imports[0].importClause.isTypeOnly);assert(!/claimFinalFile|restoreOperationId|bindingEnvelope|canonicalBytes|assertCompletedAU13DatabaseInJointSession\(/.test(source));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('readonly restored C01/C02/C03/U13 C04/C08 acquires first and uses one A semantic contribution',async t=>{
 const x=await fixture(t);x.prepare();x.all();x.beforeA();x.ledger.aLocal.assertCompletedAU13DatabaseInJointSession();x.ledger.pse.assertCompletedPSEIntrinsic();assert.deepEqual(x.raw.prepare('SELECT org_id,agent_id,session_id,row_version FROM platform_session_execution ORDER BY session_id').safeIntegers(true).all().map(r=>({...r})),x.before.map(r=>({...r})));assert.equal(x.finish().failed,false);terminal(x);assert.equal(x.claim(),x.binding);assert.throws(()=>x.ledger.aLocal.assertCompletedAU13DatabaseInJointSession(),/invalidated/);
});
test('source mismatch and operation mismatch stop before PSE and preserve exact primary through teardown',async t=>{
 for(const [options,message]of [[{foreignModel:true},/deployment model source mismatch/],[{mismatch:true},/correlation/]]){const x=await fixture(t,options);x.prepare();x.all();x.beforeA();let later=0,primary;try{x.ledger.aLocal.assertCompletedAU13DatabaseInJointSession();later++;x.ledger.pse.assertCompletedPSEIntrinsic();}catch(e){primary=e;}assert.match(primary.message,message);assert.equal(later,0);assert.equal(x.finish(true,primary).primary,primary);terminal(x);assert.throws(()=>x.claim(),/unavailable/);}
});
test('failed construction or acceptance never publishes C04 and cleanup invalidates a retained genuine role',async t=>{
 for(const where of ['create','assert']){const x=await fixture(t),primary=Object.freeze({where});let retained;const fault={createCompletedAU13DatabaseRole(...args){retained=x.aLocal.createCompletedAU13DatabaseRole(...args);if(where==='create')throw primary;return retained;},assertCompletedAU13DatabaseRole(...args){x.aLocal.assertCompletedAU13DatabaseRole(...args);throw primary;}};x.prepare();assert.throws(()=>x.acquire(fault),e=>e===primary);assert.equal(x.ledger.aLocal,null);assert.equal(x.finish(true,primary).primary,primary);terminal(x);assert.throws(()=>retained.assertCompletedAU13DatabaseInJointSession(),/invalidated/);assert.throws(()=>x.claim(),/unavailable/);}
});
test('foreign-session role is rejected and standard/U13 acquisition cannot occupy C04 twice',async t=>{
 const x=await fixture(t),q=R.createRegistryJointDatabaseSessionLifetimePairV12();x.prepare();const foreign=x.aLocal.createCompletedAU13DatabaseRole(q.lifetime,q.acceptor,x.raw),cap={createCompletedAU13DatabaseRole(){return foreign;},assertCompletedAU13DatabaseRole(...args){x.aLocal.assertCompletedAU13DatabaseRole(...args);}};assert.throws(()=>x.acquire(cap),/expected factory\/session/);assert.equal(x.ledger.aLocal,null);x.finish();terminal(x);q.invalidator.invalidateJointSession();
 for(const first of ['standard','u13']){const y=await fixture(t);y.prepare();const std=()=>provider.acquireCompletedAStandardCandidate(y.state,y.ledger,A.createCompletedAStandardConstructionCandidate(y.model),y.pair.lifetime,y.pair.acceptor);if(first==='standard')std();else y.acquire();const role=y.ledger.aLocal;assert.throws(()=>first==='standard'?y.acquire():std(),/unavailable/);assert.equal(y.ledger.aLocal,role);y.finish();terminal(y);}
});
test('executed U13 C04 omission/reordering mutants expose publication before acceptance',async t=>{
 const line='  factory.assertCompletedAU13DatabaseRole(aLocal,lifetime,acceptor);',store='  ledger.aLocal=aLocal;',variants=[source.replace(line+'\n',''),source.replace(line+'\n'+store,store+'\n'+line)];
 for(let i=0;i<variants.length;i++){assert.notEqual(variants[i],source);assert.throws(()=>shape(variants[i]),e=>e.code==='ERR_ASSERTION');const bad=await load(variants[i]),x=await fixture(t),primary=Object.freeze({assert:true}),cap={createCompletedAU13DatabaseRole(...args){return x.aLocal.createCompletedAU13DatabaseRole(...args);},assertCompletedAU13DatabaseRole(...args){x.aLocal.assertCompletedAU13DatabaseRole(...args);throw primary;}};x.prepare();let threw=false;try{x.acquire(cap,bad);}catch(e){threw=true;assert.equal(e,primary);}assert.equal(threw,i===1);assert(x.ledger.aLocal);x.finish(true,primary);terminal(x);}
});
