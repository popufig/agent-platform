import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
import * as PS from './.stage-05-service-seed-owner-draft-20260922.ts';
import {loadCanonicalFinalV12ModelProfile} from './.stage-05-model-origin-draft-20260922.ts';
import {createCompletedAStandardConstructionCandidate} from './.stage-05-a-standard-draft-20260922.ts';
import {createCompletedProfileConstructionCandidate} from './.stage-05-profile-owner-draft-20260922.ts';
import {createControlPlanePublicationStructuralSessionRoleFactoryCandidate} from './.stage-05-structural-owner-draft-20260922-r2.ts';
import {createCompletedPSEIntrinsicFactoryCandidate} from './.stage-05-pse-acquisition-owner-20260921.ts';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3'),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',path=root+'.stage-05-a-acquisition-provider-20260922.ts',source=readFileSync(path,'utf8');
const names=['prepareBetterJointNativePrefixCandidate','cleanupBetterJointSessionCandidate','freezeJointMechanicalOutcomeCandidate','acquireCompletedStructuralCandidate','acquireCompletedServiceSeedCandidate','acquireCompletedProfileCandidate','acquireCompletedAStandardCandidate','acquireCompletedPSEIntrinsicCandidate'];
let serial=0;
async function load(text=source){const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };\n// '+serial++).toString('base64'));}
const provider=await load();
function shape(text){const sf=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true),fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquireCompletedAStandardCandidate');assert.equal(fn.body.statements.length,4);assert(ts.isIfStatement(fn.body.statements[0]));assert.deepEqual(fn.body.statements.slice(1).map(n=>n.getText(sf)),['const aLocal=factory.createCompletedALocalIntrinsicRole(lifetime,acceptor,state.raw);','factory.assertCompletedALocalIntrinsicRole(aLocal,lifetime,acceptor);','ledger.aLocal=aLocal;']);return sf;}
async function fixture(t,{corrupt=false,foreignModel=false}={}){
 const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);
 if(corrupt){const sql=h.db.prepare("SELECT sql FROM sqlite_schema WHERE name='platform_authority_state_model_profile_immutable'").get().sql,bytes=h.db.prepare('SELECT canonical_model_profile_bytes FROM platform_authority_state_model_profile').get().canonical_model_profile_bytes;h.db.exec('DROP TRIGGER platform_authority_state_model_profile_immutable');h.db.prepare('UPDATE platform_authority_state_model_profile SET canonical_model_profile_bytes=?').run(Buffer.concat([bytes,Buffer.from(' ')]));h.db.exec(sql);}
 h.db.exec("INSERT INTO platform_schema_migrations VALUES ('registry',7,1),('route-turn-authority',12,2)");const before=h.all('SELECT org_id,agent_id,session_id,row_version FROM platform_session_execution ORDER BY session_id');h.db.close();
 const raw=new Better(h.databasePath,{readonly:true,fileMustExist:true,timeout:0});t.after(()=>{if(raw.open)raw.close();});
 const pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),state={raw,invalidator:pair.invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false},ledger={structural:null,serviceSeed:null,profile:null,aLocal:null,pse:null};
 const model=loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:'https://relay.example.test/openai/v1',AGENT_MODEL:foreignModel?'other-model':'gpt-5.6-sol',AGENT_EFFORT:'high'});
 const aLocal=createCompletedAStandardConstructionCandidate(model),service=PS.createCompletedServiceSeedConstructionCandidate(PS.capturePlatformServicePrincipalSeed(h.c.servicePrincipalId));
 const acquire=(factory=aLocal,module=provider)=>module.acquireCompletedAStandardCandidate(state,ledger,factory,pair.lifetime,pair.acceptor);
 const all=()=>{provider.acquireCompletedStructuralCandidate(state,ledger,createControlPlanePublicationStructuralSessionRoleFactoryCandidate().completed,pair.lifetime,pair.acceptor);provider.acquireCompletedServiceSeedCandidate(state,ledger,service,pair.lifetime,pair.acceptor);provider.acquireCompletedProfileCandidate(state,ledger,createCompletedProfileConstructionCandidate(),pair.lifetime,pair.acceptor);acquire();provider.acquireCompletedPSEIntrinsicCandidate(state,ledger,createCompletedPSEIntrinsicFactoryCandidate(),pair.lifetime,pair.acceptor);};
 const finish=(failed=false,error=undefined)=>provider.freezeJointMechanicalOutcomeCandidate(failed,error,provider.cleanupBetterJointSessionCandidate(state));
 const beforeA=()=>{ledger.structural.assertGlobalPublicationStructureExactInJointSession();ledger.serviceSeed.assertExactServiceSeedInJointSession();ledger.profile.assertCompletedProfileInJointSession();};
 return {raw,pair,state,ledger,aLocal,acquire,all,finish,before,beforeA,prepare:()=>provider.prepareBetterJointNativePrefixCandidate(state)};
}
function terminal(x){assert.equal(x.raw.open,false);assert(x.state.invalidationAttempted&&x.state.endAttempted&&x.state.closeAttempted);assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(x.pair.lifetime,x.pair.acceptor),/invalidated/);}
test('standard C04 exact type-only create/assert/ledger boundary with no model material',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-acquisition-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync(root+'.stage-05-profile-acquisition-provider-20260922.ts','utf8')));const sf=shape(source),imports=sf.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('a-standard'));assert.equal(imports.length,1);assert(imports[0].importClause.isTypeOnly);assert(!/model_profile|canonicalBytes|profileDigest|assertCompletedALocalIntrinsicInJointSession\(/.test(source));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('real readonly C01/C02/C03/standard C04/C08 construction precedes semantics on one raw/F04',async t=>{
 const x=await fixture(t);x.prepare();x.all();x.beforeA();x.ledger.aLocal.assertCompletedALocalIntrinsicInJointSession();x.ledger.pse.assertCompletedPSEIntrinsic();assert.deepEqual(x.raw.prepare('SELECT org_id,agent_id,session_id,row_version FROM platform_session_execution ORDER BY session_id').safeIntegers(true).all().map(r=>({...r})),x.before.map(r=>({...r})));assert.equal(x.finish().failed,false);terminal(x);assert.throws(()=>x.ledger.aLocal.assertCompletedALocalIntrinsicInJointSession(),/invalidated/);
});
test('canonical corruption and deployment mismatch remain distinct and both stop before later PSE',async t=>{
 for(const [options,message]of [[{corrupt:true},/stored A-local/],[{foreignModel:true},/deployment model source mismatch/]]){
  const x=await fixture(t,options);x.prepare();x.all();x.beforeA();let later=0,primary;try{x.ledger.aLocal.assertCompletedALocalIntrinsicInJointSession();later++;x.ledger.pse.assertCompletedPSEIntrinsic();}catch(e){primary=e;}assert.match(primary.message,message);assert.equal(later,0);assert.equal(x.finish(true,primary).primary,primary);terminal(x);
 }
});
test('standard C04 constructor/assertion failures do not publish ledger or leave a usable retained role',async t=>{
 for(const where of ['create','assert']){const x=await fixture(t),primary=Object.freeze({where});let retained;const fault={createCompletedALocalIntrinsicRole(...args){retained=x.aLocal.createCompletedALocalIntrinsicRole(...args);if(where==='create')throw primary;return retained;},assertCompletedALocalIntrinsicRole(...args){x.aLocal.assertCompletedALocalIntrinsicRole(...args);throw primary;}};x.prepare();assert.throws(()=>x.acquire(fault),e=>e===primary);assert.equal(x.ledger.aLocal,null);assert.equal(x.finish(true,primary).primary,primary);terminal(x);assert.throws(()=>retained.assertCompletedALocalIntrinsicInJointSession(),/invalidated/);}
});
test('foreign genuine session and repeated acquisition cannot replace the expected standard C04 role',async t=>{
 const x=await fixture(t),q=R.createRegistryJointDatabaseSessionLifetimePairV12();x.prepare();const foreign=x.aLocal.createCompletedALocalIntrinsicRole(q.lifetime,q.acceptor,x.raw),cap={createCompletedALocalIntrinsicRole(){return foreign;},assertCompletedALocalIntrinsicRole(...args){x.aLocal.assertCompletedALocalIntrinsicRole(...args);}};assert.throws(()=>x.acquire(cap),/expected factory\/session/);assert.equal(x.ledger.aLocal,null);x.acquire();const own=x.ledger.aLocal;assert.throws(()=>x.acquire(),/unavailable/);assert.equal(x.ledger.aLocal,own);x.finish();terminal(x);q.invalidator.invalidateJointSession();
});
test('executed standard C04 omission/reordering mutants violate failed-assertion publication boundary',async t=>{
 const line='  factory.assertCompletedALocalIntrinsicRole(aLocal,lifetime,acceptor);',store='  ledger.aLocal=aLocal;',variants=[source.replace(line+'\n',''),source.replace(line+'\n'+store,store+'\n'+line)];
 for(let i=0;i<variants.length;i++){assert.notEqual(variants[i],source);assert.throws(()=>shape(variants[i]),e=>e.code==='ERR_ASSERTION');const bad=await load(variants[i]),x=await fixture(t),primary=Object.freeze({assert:true}),cap={createCompletedALocalIntrinsicRole(...args){return x.aLocal.createCompletedALocalIntrinsicRole(...args);},assertCompletedALocalIntrinsicRole(...args){x.aLocal.assertCompletedALocalIntrinsicRole(...args);throw primary;}};x.prepare();let threw=false;try{x.acquire(cap,bad);}catch(e){threw=true;assert.equal(e,primary);}assert.equal(threw,i===1);assert(x.ledger.aLocal);x.finish(true,primary);terminal(x);}
});
