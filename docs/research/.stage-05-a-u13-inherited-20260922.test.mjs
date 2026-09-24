// The fourteen unchanged standard-A checks applied to the factored U13 successor.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {createCanonicalBindingV4,deploymentBindingV4ProductSetDigest} from '../../skeleton/runtime/src/deployment-binding-v4.ts';
import {createALocalDatabasePublicationPort} from '../../skeleton/runtime/src/deployment-binding-v4-authority.ts';
import * as P from './.stage-05-model-origin-draft-20260922.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
const root='docs/research/',path=root+'.stage-05-a-u13-database-draft-20260922.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const env={CRS_BASE_URL:'https://relay.example.test/openai/v1',AGENT_MODEL:'gpt-5.6-sol',AGENT_EFFORT:'high'},model=()=>P.loadCanonicalFinalV12ModelProfile(env);
const tables=['platform_authority_state','platform_authority_state_model_profile','fleet_deployment_bindings','fleet_deployment_binding_members','local_workspace_restore_operations'];
let serial=0;
async function evaluate(text=source,instrument=false){
 if(instrument)text=text.replace('const aStandardPrepareCandidate=AStandardBetterCandidate.prototype.prepare;',`
 const trace=[];let cut=null,event=()=>{};
 function hit(where){trace.push(where);event(where);if(cut?.where===where)throw cut.error;}
 const aStandardPrepareCandidate=function(sql){const name=sql.match(/FROM main\\.([^\\n]+)/)[1];hit(name+':prepare:before');const s=Reflect.apply(AStandardBetterCandidate.prototype.prepare,this,[sql]);hit(name+':prepare:after');const integer=s.safeIntegers,all=s.all;
 s.safeIntegers=function(v){hit(name+':integers:before');const r=Reflect.apply(integer,this,[v]);hit(name+':integers:after');return r;};
 s.all=function(){hit(name+':read:before');const r=Reflect.apply(all,this,[]);hit(name+':read:after');return r;};return s;};
 export {trace};export function setCut(where,error){cut={where,error};}export function setEvent(fn){event=fn;}
 `);
 for(const file of ['.stage-05-model-origin-draft-20260922.ts','.stage-05-frame-auth-literal-draft-20260921.ts'])text=text.replaceAll("'./"+file+"'",JSON.stringify(pathToFileURL(resolve(root+file)).href));
 text=text.replaceAll("'../../skeleton/runtime/src/deployment-binding-v4.ts'",JSON.stringify(pathToFileURL(resolve('skeleton/runtime/src/deployment-binding-v4.ts')).href));
 text=text.replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {AModelSourceMismatchCandidate,AStoredCorruptionCandidate,completedAStandardRecordsCandidate};\n// '+serial++).toString('base64'));
}
const api=await evaluate();
async function graph(t){const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);t.after(()=>{if(h.db.open){if(h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}});return h;}
function construct(h,a=api,profile=model(),pair=R.createRegistryJointDatabaseSessionLifetimePairV12()){
 const factory=a.createCompletedAStandardConstructionCandidate(profile),role=factory.createCompletedALocalIntrinsicRole(pair.lifetime,pair.acceptor,h.db);return {factory,role,pair};
}
function use(x){return x.role.assertCompletedALocalIntrinsicInJointSession();}
function accept(x,p=x.pair){return x.factory.assertCompletedALocalIntrinsicRole(x.role,p.lifetime,p.acceptor);}
test('exact P predecessor and single model owner redirection, private record, strict source/type/render',()=>{
 for(const file of ['.stage-05-model-origin-render-20260922.mjs','.stage-05-a-u13-database-render-20260922.mjs'])execFileSync(process.execPath,[root+file,'--check']);
 assert(readFileSync(root+'.stage-05-model-origin-draft-20260922.ts','utf8').startsWith(readFileSync('skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts','utf8')));
 const prefix=readFileSync(root+'.stage-05-a-restore-draft-20260922.ts','utf8').replace("'../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts'","'./.stage-05-model-origin-draft-20260922.ts'");assert(source.startsWith(prefix));assert(!source.includes('from \'../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts\''));
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true),record=sf.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text==='CompletedAStandardRecordCandidate');assert.deepEqual(record.members.map(n=>n.name.text),['factory','lifetime','acceptor','expected','state','model','bindings','members','restores']);
 const publisher=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='publishAStandardCandidate'),ids=[];function walk(n){if(ts.isIdentifier(n))ids.push(n.text);ts.forEachChild(n,walk);}walk(publisher);assert(!ids.includes('raw'));
 const body=readFileSync(root+'.stage-05-a-standard-body-20260922.ts','utf8');assert(!/\.exec\(|\.run\(|\.close\(|process\.env|loadCanonical|createModelClient|\.assertJointSession/.test(body));
 const p=ts.createProgram([path,root+'.stage-05-model-origin-draft-20260922.ts'],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('P provenance is pure: copied/getter/proxy/foreign-module profiles reject with zero supplied work',async t=>{
 const profile=model();let calls=0;
 for(const value of [null,undefined,{},Object.freeze({...profile}),Object.create(profile),new Proxy(profile,{get(){calls++;throw 1;}}),{get canonicalBytes(){calls++;throw 2;}}])assert.throws(()=>P.assertCanonicalFinalV12ModelProfileOriginCandidate(value),/minted by this model codec/);
 assert.equal(calls,0);assert.equal(P.assertCanonicalFinalV12ModelProfileOriginCandidate(profile),undefined);
 const h=await graph(t);assert.throws(()=>P.assertCanonicalFinalV12ModelProfileOriginCandidate(h.model),/minted/);
 assert.throws(()=>api.createCompletedAStandardConstructionCandidate({get canonicalBytes(){calls++;throw 3;}}),/minted/);assert.equal(calls,0);
});
test('codec origin is not deployment selection: parser-minted source is genuine and F18 still owns the one-source choice',()=>{
 const profile=model(),parsed=P.parseCanonicalFinalV12ModelProfile(profile.canonicalBytes);assert.notEqual(parsed,profile);
 assert.equal(P.assertCanonicalFinalV12ModelProfileOriginCandidate(parsed),undefined);
 assert.equal(P.assertCanonicalFinalV12ModelProfileOriginCandidate(P.loadCanonicalFinalV12ModelProfile({...env,AGENT_MODEL:'other-model'})),undefined);
});
test('same validated object can feed A and the retained client seam without reparsing or second source',async t=>{
 const h=await graph(t),profile=model(),seen=[],x=construct(h,api,profile),client=await P.createModelClientFromFinalV12Profile(profile,{credentialFor:async p=>{seen.push(p);return 'test-only';}});
 accept(x);use(x);await client.complete(['test'],'test-only');assert.deepEqual(seen,[profile]);assert.equal(seen[0],profile);
 // This is the existing client stub, not production transport/model invocation.
});
test('owned model copy, no factory disclosure, repeatable assertions and exact native table order',async t=>{
 const h=await graph(t),a=await evaluate(source,true),profile=model(),x=construct(h,a,profile),before=h.all('SELECT * FROM platform_authority_state');
 profile.canonicalBytes.fill(0);assert.deepEqual(Reflect.ownKeys(x.factory),['createCompletedALocalIntrinsicRole','assertCompletedALocalIntrinsicRole']);
 assert.deepEqual(Reflect.ownKeys(x.role),['assertCompletedALocalIntrinsicInJointSession']);assert(!Object.values(x.factory).some(v=>v===profile));
 assert.deepEqual(a.trace.filter(s=>s.endsWith(':prepare:before')),tables.map(s=>s+':prepare:before'));assert(!a.trace.some(s=>s.includes(':read:')));
 a.trace.length=0;accept(x);use(x);use(x);assert.deepEqual(a.trace.filter(s=>s.endsWith(':read:before')),[...tables,...tables].map(s=>s+':read:before'));assert.deepEqual(h.all('SELECT * FROM platform_authority_state'),before);
});
test('valid but different captured source is configuration mismatch, not canonical corruption or success',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=construct(h,a,P.loadCanonicalFinalV12ModelProfile({...env,AGENT_MODEL:'other-model'}));a.trace.length=0;
 assert.throws(()=>use(x),a.AModelSourceMismatchCandidate);assert.deepEqual(a.trace.filter(s=>s.endsWith(':read:before')),tables.slice(0,2).map(s=>s+':read:before'));
});
test('standard role validates both actual binding generations and retained restore lineage through its five statements',async t=>{
 const h=await graph(t),members=h.sessions.map(({S,C},i)=>({...S,agent_key:'agent',session_key:'session-'+i,slot_id:'slot-'+i,slot_ordinal:i,assets:[],config_version:Number(C.config_version),configuration_digest:'sha256:'+C.configuration_digest,resolved_bundle_digest:'sha256:'+C.resolved_bundle_digest,daemon_port:4100+i,web_port:5100+i}));
 const port=createALocalDatabasePublicationPort({exec(sql){h.db.exec(sql);},close(){h.db.close();},prepare(sql){const s=h.db.prepare(sql);return {run(...v){return s.run(...v);},get(...v){return s.get(...v);},all(...v){return s.all(...v);}};}});
 let pointer={bindingId:null,bindingDigest:null,publicationEpoch:null};
 for(const owner of ['a','b']){
  const binding=createCanonicalBindingV4({configured_image_reference:h.image,daemon_container_port:9090,document_version:4,fleet_owner:owner.repeat(32),scope_id:owner.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
  pointer=port.beginBindingPublication({binding,expectedPointer:pointer,attribution:{servicePrincipalId:h.c.servicePrincipalId,traceId:'seed',reason:'test'}}).activePointer;
  if(owner==='a')h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',h.c.servicePrincipalId,'restore','test','/backup','/target','/fleet','sha256:'+'a'.repeat(64),'sha256:'+'b'.repeat(64),1,2,0);
 }
 h.db.exec('BEGIN');try{const x=construct(h);accept(x);use(x);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);x.pair.invalidator.invalidateJointSession();}finally{h.db.exec('ROLLBACK');}
});
test('stored malformed source fails intrinsic corruption before comparing the deployment capture',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=construct(h,a,P.loadCanonicalFinalV12ModelProfile({...env,AGENT_MODEL:'other-model'}));
 h.db.exec('SAVEPOINT corrupt_model; DROP TRIGGER platform_authority_state_model_profile_immutable');
 try{h.db.prepare('UPDATE platform_authority_state_model_profile SET canonical_model_profile_bytes=?').run(Buffer.from('{}'));assert.throws(()=>use(x),a.AStoredCorruptionCandidate);}finally{h.db.exec('ROLLBACK TO corrupt_model; RELEASE corrupt_model');}
});
test('forged F04, wrong pair/factory/receiver/driver and copied roles do not grant a read',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=construct(h,a),q=R.createRegistryJointDatabaseSessionLifetimePairV12();a.trace.length=0;
 let calls=0;const raw=new Proxy(h.db,{get(){calls++;throw 1;},getPrototypeOf(){calls++;throw 2;}}),fake={assertJointSessionActive(){calls++;}};
 assert.throws(()=>x.factory.createCompletedALocalIntrinsicRole(fake,fake,raw));assert.equal(calls,0);
 assert.throws(()=>x.factory.createCompletedALocalIntrinsicRole(x.pair.lifetime,x.pair.acceptor,raw),/native driver/);assert.equal(calls,0);
 const node=new DatabaseSync(':memory:');try{assert.throws(()=>x.factory.createCompletedALocalIntrinsicRole(x.pair.lifetime,x.pair.acceptor,node),/native driver/);}finally{node.close();}
 assert.throws(()=>accept(x,q),/expected factory\/session/);
 const other=a.createCompletedAStandardConstructionCandidate(model());assert.throws(()=>other.assertCompletedALocalIntrinsicRole(x.role,x.pair.lifetime,x.pair.acceptor),/expected factory\/session/);
 for(const role of [{...x.role},new Proxy(x.role,{})])assert.throws(()=>x.factory.assertCompletedALocalIntrinsicRole(role,x.pair.lifetime,x.pair.acceptor),/not genuine/);
 const y=construct(h,a);assert.throws(()=>Reflect.apply(x.role.assertCompletedALocalIntrinsicInJointSession,y.role,[]),/method receiver/);
 assert.throws(()=>Reflect.apply(x.factory.createCompletedALocalIntrinsicRole,{},[x.pair.lifetime,x.pair.acceptor,h.db]),/factory receiver/);assert(!a.trace.some(s=>s.includes(':read:')));
});
test('each of twenty prepare/integer before-after cuts preserves exact failure and publishes no role',async t=>{
 const h=await graph(t),a=await evaluate(source,true),factory=a.createCompletedAStandardConstructionCandidate(model());
 for(const table of tables)for(const edge of ['prepare:before','prepare:after','integers:before','integers:after']){
  const pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),where=table+':'+edge,error=Object.freeze({where});a.trace.length=0;a.setCut(where,error);
  assert.throws(()=>factory.createCompletedALocalIntrinsicRole(pair.lifetime,pair.acceptor,h.db),e=>e===error);assert.equal(a.trace.at(-1),where);assert(!a.trace.some(s=>s.includes(':read:')));pair.invalidator.invalidateJointSession();
 }
});
test('invalidation at every preparation boundary fences the next native step',async t=>{
 const h=await graph(t),a=await evaluate(source,true),factory=a.createCompletedAStandardConstructionCandidate(model());
 for(const table of tables)for(const edge of ['prepare:after','integers:after']){
  const pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),where=table+':'+edge;a.trace.length=0;a.setEvent(at=>{if(at===where)pair.invalidator.invalidateJointSession();});
  assert.throws(()=>factory.createCompletedALocalIntrinsicRole(pair.lifetime,pair.acceptor,h.db),/invalidated/);assert.equal(a.trace.at(-1),where);
 }
});
test('invalidation before use and after every native read suppresses all following work',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=construct(h,a);x.pair.invalidator.invalidateJointSession();a.trace.length=0;assert.throws(()=>accept(x),/invalidated/);assert.throws(()=>use(x),/invalidated/);assert.deepEqual(a.trace,[]);
 for(const table of tables){a.setEvent(()=>{});const y=construct(h,a),where=table+':read:after';a.trace.length=0;a.setEvent(at=>{if(at===where)y.pair.invalidator.invalidateJointSession();});assert.throws(()=>use(y),/invalidated/);assert.equal(a.trace.at(-1),where);}
});
test('every native read before/after failure including falsy values escapes unchanged',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=construct(h,a);
 for(const table of tables)for(const edge of ['read:before','read:after'])for(const error of [undefined,null,false,0,'',Object.freeze({table,edge})]){const where=table+':'+edge;a.trace.length=0;a.setCut(where,error);assert.throws(()=>use(x),e=>Object.is(e,error));assert.equal(a.trace.at(-1),where);}
});
test('source-capture, authentication and expiry omission mutants are detected',async t=>{
 const h=await graph(t);
 const capture="if(digest!==own.expected.digest||!Buffer.from(bytes).equals(own.expected.bytes))throw new AModelSourceMismatchCandidate();";
 assert.equal(source.split(capture).length,2);const noCapture=await evaluate(source.replace(capture,';'));assert.equal(use(construct(h,noCapture,P.loadCanonicalFinalV12ModelProfile({...env,AGENT_MODEL:'other-model'}))),undefined);
 const origin='  assertCanonicalFinalV12ModelProfileOriginCandidate(profile);';assert.equal(source.split(origin).length,2);const noOrigin=await evaluate(source.replace(origin,''));const profile=model();assert.throws(()=>api.createCompletedAStandardConstructionCandidate({...profile}),/minted/);assert.doesNotThrow(()=>noOrigin.createCompletedAStandardConstructionCandidate({...profile}));
 const life='assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);';const noLife=await evaluate(source.replaceAll(life,';'));const x=construct(h,noLife);x.pair.invalidator.invalidateJointSession();assert.equal(use(x),undefined);
});
