import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
import * as PS from './.stage-05-service-seed-owner-draft-20260922.ts';
import { createCompletedProfileConstructionCandidate as createProfile } from './.stage-05-profile-owner-draft-20260922.ts';
import { createControlPlanePublicationStructuralSessionRoleFactoryCandidate as createStructural } from './.stage-05-structural-owner-draft-20260922-r2.ts';
import { createCompletedPSEIntrinsicFactoryCandidate as createPSE } from './.stage-05-pse-acquisition-owner-20260921.ts';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3'),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',path=root+'.stage-05-profile-acquisition-provider-20260922.ts',source=readFileSync(path,'utf8');
const names=['prepareBetterJointNativePrefixCandidate','cleanupBetterJointSessionCandidate','freezeJointMechanicalOutcomeCandidate','acquireCompletedStructuralCandidate','acquireCompletedServiceSeedCandidate','acquireCompletedProfileCandidate','acquireCompletedPSEIntrinsicCandidate'];
let serial=0;
async function load(text=source){const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };\n// '+serial++).toString('base64'));}
const provider=await load();
function shape(text){const sf=ts.createSourceFile(path,text,ts.ScriptTarget.Latest,true),fn=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='acquireCompletedProfileCandidate');assert.equal(fn.body.statements.length,4);assert(ts.isIfStatement(fn.body.statements[0]));assert.deepEqual(fn.body.statements.slice(1).map(n=>n.getText(sf)),['const profile=factory.createCompletedProfileRole(lifetime,acceptor,state.raw);','factory.assertCompletedProfileRole(profile,lifetime,acceptor);','ledger.profile=profile;']);return sf;}
async function fixture(t,corrupt=false){
 const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);
 if(corrupt){const sql=h.db.prepare("SELECT sql FROM main.sqlite_schema WHERE name='platform_sandbox_profile_immutable'").get().sql,bytes=h.db.prepare('SELECT canonical_profile_bytes FROM platform_sandbox_profiles').get().canonical_profile_bytes;h.db.exec('DROP TRIGGER platform_sandbox_profile_immutable');h.db.prepare('UPDATE platform_sandbox_profiles SET canonical_profile_bytes=?').run(Buffer.concat([bytes,Buffer.from(' ')]));h.db.exec(sql);}
 h.db.exec("INSERT INTO platform_schema_migrations VALUES ('registry',7,1),('route-turn-authority',12,2)");const before=h.all('SELECT org_id,agent_id,session_id,row_version FROM platform_session_execution ORDER BY session_id');h.db.close();
 const raw=new Better(h.databasePath,{readonly:true,fileMustExist:true,timeout:0}),close=raw.close;t.after(()=>{if(raw.open)Reflect.apply(close,raw,[]);});
 const pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),state={raw,invalidator:pair.invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false},ledger={structural:null,serviceSeed:null,profile:null,pse:null};
 const profile=createProfile(),service=PS.createCompletedServiceSeedConstructionCandidate(PS.capturePlatformServicePrincipalSeed(h.c.servicePrincipalId));
 const acquire=(factory=profile,module=provider)=>module.acquireCompletedProfileCandidate(state,ledger,factory,pair.lifetime,pair.acceptor);
 const all=()=>{provider.acquireCompletedStructuralCandidate(state,ledger,createStructural().completed,pair.lifetime,pair.acceptor);provider.acquireCompletedServiceSeedCandidate(state,ledger,service,pair.lifetime,pair.acceptor);acquire();provider.acquireCompletedPSEIntrinsicCandidate(state,ledger,createPSE(),pair.lifetime,pair.acceptor);};
 const finish=(failed=false,error=undefined)=>provider.freezeJointMechanicalOutcomeCandidate(failed,error,provider.cleanupBetterJointSessionCandidate(state));
 return {raw,pair,state,ledger,profile,acquire,all,finish,before,prepare:()=>provider.prepareBetterJointNativePrefixCandidate(state)};
}
function terminal(x){assert.equal(x.raw.open,false);assert(x.state.invalidationAttempted&&x.state.endAttempted&&x.state.closeAttempted);assert.throws(()=>R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(x.pair.lifetime,x.pair.acceptor),/invalidated/);}
test('C03 exact successor and create/assert/ledger type/AST boundary',()=>{
 execFileSync(process.execPath,[root+'.stage-05-profile-acquisition-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync(root+'.stage-05-service-seed-acquisition-provider-20260922.ts','utf8')));const sf=shape(source),imports=sf.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('profile-owner'));assert.equal(imports.length,1);assert(imports[0].importClause.isTypeOnly);assert(!source.includes('platform_sandbox_profiles'));assert(!source.includes('assertCompletedProfileInJointSession('));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('real C01/C02/C03/C08 cuts share one readonly snapshot and invalidate every retained role',async t=>{
 const x=await fixture(t);x.prepare();x.all();x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();x.ledger.serviceSeed.assertExactServiceSeedInJointSession();assert.equal(x.ledger.profile.assertCompletedProfileInJointSession(),undefined);x.ledger.pse.assertCompletedPSEIntrinsic();
 assert.deepEqual(x.raw.prepare('SELECT org_id,agent_id,session_id,row_version FROM platform_session_execution ORDER BY session_id').safeIntegers(true).all().map(r=>({...r})),x.before.map(r=>({...r})));assert.equal(x.finish().failed,false);terminal(x);assert.throws(()=>x.ledger.profile.assertCompletedProfileInJointSession(),/invalidated/);
});
test('canonical PP corruption survives structure and PS but fails before the later PSE step',async t=>{
 const x=await fixture(t,true);x.prepare();x.all();let later=0,primary;x.ledger.structural.assertGlobalPublicationStructureExactInJointSession();x.ledger.serviceSeed.assertExactServiceSeedInJointSession();try{x.ledger.profile.assertCompletedProfileInJointSession();later++;x.ledger.pse.assertCompletedPSEIntrinsic();}catch(e){primary=e;}assert.match(primary.message,/stored sandbox profile corruption/);assert.equal(later,0);assert.equal(x.finish(true,primary).primary,primary);terminal(x);
});
test('constructor/assertion faults never publish a C03 ledger entry or permit following work',async t=>{
 for(const where of ['create','assert']){const x=await fixture(t),primary=Object.freeze({where});let retained,later=0;const fault={createCompletedProfileRole(...args){retained=x.profile.createCompletedProfileRole(...args);if(where==='create')throw primary;return retained;},assertCompletedProfileRole(...args){x.profile.assertCompletedProfileRole(...args);throw primary;}};x.prepare();assert.throws(()=>{x.acquire(fault);later++;},e=>e===primary);assert.equal(x.ledger.profile,null);assert.equal(later,0);assert.equal(x.finish(true,primary).primary,primary);terminal(x);assert.throws(()=>retained.assertCompletedProfileInJointSession(),/invalidated/);}
});
test('foreign pair and duplicate C03 acquisition cannot replace the expected ledger role',async t=>{
 const x=await fixture(t),q=R.createRegistryJointDatabaseSessionLifetimePairV12();x.prepare();const foreign=x.profile.createCompletedProfileRole(q.lifetime,q.acceptor,x.raw),cap={createCompletedProfileRole(){return foreign;},assertCompletedProfileRole(...args){x.profile.assertCompletedProfileRole(...args);}};assert.throws(()=>x.acquire(cap),/expected factory\/session/);assert.equal(x.ledger.profile,null);x.acquire();const own=x.ledger.profile;assert.throws(()=>x.acquire(),/unavailable/);assert.equal(x.ledger.profile,own);x.finish();terminal(x);q.invalidator.invalidateJointSession();
});
test('executed C03 omission/reordering mutants violate source and actual failed-assertion boundaries',async t=>{
 const line='  factory.assertCompletedProfileRole(profile,lifetime,acceptor);',store='  ledger.profile=profile;',variants=[source.replace(line+'\n',''),source.replace(line+'\n'+store,store+'\n'+line)];
 for(let i=0;i<variants.length;i++){assert.notEqual(variants[i],source);assert.throws(()=>shape(variants[i]),e=>e.code==='ERR_ASSERTION');const bad=await load(variants[i]),x=await fixture(t),primary=Object.freeze({assert:true}),cap={createCompletedProfileRole(...args){return x.profile.createCompletedProfileRole(...args);},assertCompletedProfileRole(...args){x.profile.assertCompletedProfileRole(...args);throw primary;}};x.prepare();let threw=false;try{x.acquire(cap,bad);}catch(e){threw=true;assert.equal(e,primary);}assert.equal(threw,i===1);assert(x.ledger.profile);x.finish(true,primary);terminal(x);}
});
