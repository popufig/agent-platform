import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {createCanonicalBindingV4,deploymentBindingV4ProductSetDigest} from '../../skeleton/runtime/src/deployment-binding-v4.ts';
import {createALocalDatabasePublicationPort} from '../../skeleton/runtime/src/deployment-binding-v4-authority.ts';
import * as P from './.stage-05-model-origin-draft-20260922.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
const root='docs/research/',path=root+'.stage-05-a-u13-database-draft-20260922.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const tables=['platform_authority_state','platform_authority_state_model_profile','fleet_deployment_bindings','fleet_deployment_binding_members','local_workspace_restore_operations'];
const model=()=>P.loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:'https://relay.example.test/openai/v1',AGENT_MODEL:'gpt-5.6-sol',AGENT_EFFORT:'high'});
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
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {createAU13PrivateCorrelationFactoryCandidate,AU13CorrelationMismatchCandidate,AStoredCorruptionCandidate,AModelSourceMismatchCandidate};\n// '+serial++).toString('base64'));
}
const api=await evaluate();
async function graph(t){
 const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);t.after(()=>{if(h.db.open){if(h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}});
 const members=h.sessions.map(({S,C},i)=>({...S,agent_key:'agent',session_key:'session-'+i,slot_id:'slot-'+i,slot_ordinal:i,assets:[],config_version:Number(C.config_version),configuration_digest:'sha256:'+C.configuration_digest,resolved_bundle_digest:'sha256:'+C.resolved_bundle_digest,daemon_port:4100+i,web_port:5100+i}));
 const binding=createCanonicalBindingV4({configured_image_reference:h.image,daemon_container_port:9090,document_version:4,fleet_owner:'a'.repeat(32),scope_id:'a'.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
 const port=createALocalDatabasePublicationPort({exec(sql){h.db.exec(sql);},close(){h.db.close();},prepare(sql){const s=h.db.prepare(sql);return {run(...v){return s.run(...v);},get(...v){return s.get(...v);},all(...v){return s.all(...v);}};}});
 port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},attribution:{servicePrincipalId:h.c.servicePrincipalId,traceId:'seed',reason:'test'}});
 const restore={restoreOperationId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',servicePrincipalId:h.c.servicePrincipalId,traceId:'restore',reason:'test',backupRoot:'/backup',targetRoot:'/target',fleetSpecPath:'/fleet',limitsDigest:'sha256:'+'a'.repeat(64),immutableInputDigest:'sha256:'+'b'.repeat(64),expectedDeploymentEpoch:1n,claimedDeploymentEpoch:2n};
 h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(...Object.values(restore),0);
 return {...h,binding,restore};
}
function seal(h,a=api,restore=h.restore){const owner=a.createAU13PrivateCorrelationFactoryCandidate(),operation=owner.createOperation(),correlation=owner.seal(operation,h.binding,1n,restore);return {owner,operation,correlation};}
function build(h,a=api,restore=h.restore){const x=seal(h,a,restore),factory=x.owner.createDatabaseConstruction(x.correlation,x.operation,model()),pair=R.createRegistryJointDatabaseSessionLifetimePairV12();return {...x,factory,pair};}
function acquire(x,h){x.role=x.factory.createCompletedAU13DatabaseRole(x.pair.lifetime,x.pair.acceptor,h.db);return x;}
function use(x){return x.role.assertCompletedAU13DatabaseInJointSession();}
function accept(x,p=x.pair){return x.factory.assertCompletedAU13DatabaseRole(x.role,p.lifetime,p.acceptor);}
function file(x){return x.owner.claimFinalFile(x.correlation,x.operation);}
test('explicit mechanical source edits, private row reuse and no supplied-row U13 alternative',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-u13-database-render-20260922.mjs','--check']);assert(!source.includes('  assertDatabase('));assert(!source.includes('    assertDatabase('));
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true),read=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='readCompletedAStandardRowsCandidate');assert(!read.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword));
 const standard=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='publishAStandardCandidate');assert(standard.getText(sf).includes('readCompletedAStandardRowsCandidate(own);'));
 const record=sf.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text==='AU13DatabaseRecordCandidate');assert.deepEqual(record.members.map(n=>n.name.text),['factory','intrinsic','seal']);
 const body=readFileSync(root+'.stage-05-a-u13-database-body-20260922.ts','utf8');assert(!/\.exec\(|\.prepare\(|\.run\(|\.close\(|node:fs|new AStandardBetter|dispatch:|callback:/.test(body));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('native U13 completes intrinsic/source/correlation with exactly five preparations and five reads',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=build(h,a);acquire(x,h);accept(x);assert.deepEqual(Reflect.ownKeys(x.factory),['createCompletedAU13DatabaseRole','assertCompletedAU13DatabaseRole']);assert.deepEqual(Reflect.ownKeys(x.role),['assertCompletedAU13DatabaseInJointSession']);
 assert.deepEqual(a.trace.filter(s=>s.endsWith(':prepare:before')),tables.map(s=>s+':prepare:before'));assert(!a.trace.some(s=>s.includes(':read:')));
 use(x);assert.deepEqual(a.trace.filter(s=>s.endsWith(':read:before')),tables.map(s=>s+':read:before'));assert.equal(file(x),h.binding);const before=a.trace.slice();assert.throws(()=>use(x),/already used/);assert.deepEqual(a.trace,before);
});
test('factored standard role remains repeatable with unchanged five-read semantics',async t=>{
 const h=await graph(t),a=await evaluate(source,true),factory=a.createCompletedAStandardConstructionCandidate(model()),pair=R.createRegistryJointDatabaseSessionLifetimePairV12(),role=factory.createCompletedALocalIntrinsicRole(pair.lifetime,pair.acceptor,h.db);a.trace.length=0;
 factory.assertCompletedALocalIntrinsicRole(role,pair.lifetime,pair.acceptor);role.assertCompletedALocalIntrinsicInJointSession();role.assertCompletedALocalIntrinsicInJointSession();assert.deepEqual(a.trace.filter(s=>s.endsWith(':read:before')),[...tables,...tables].map(s=>s+':read:before'));
});
test('standard/U13 roles, factory/operation and pair cannot be interchanged',async t=>{
 const h=await graph(t),x=acquire(build(h),h),y=acquire(build(h),h),std=api.createCompletedAStandardConstructionCandidate(model()),standard=std.createCompletedALocalIntrinsicRole(x.pair.lifetime,x.pair.acceptor,h.db);
 assert.throws(()=>x.factory.assertCompletedAU13DatabaseRole(standard,x.pair.lifetime,x.pair.acceptor),/origin/);assert.throws(()=>std.assertCompletedALocalIntrinsicRole(x.role,x.pair.lifetime,x.pair.acceptor),/not genuine/);
 assert.throws(()=>y.factory.assertCompletedAU13DatabaseRole(x.role,x.pair.lifetime,x.pair.acceptor),/expected factory\/session/);assert.throws(()=>accept(x,y.pair),/expected factory\/session/);
 assert.throws(()=>Reflect.apply(x.role.assertCompletedAU13DatabaseInJointSession,y.role,[]),/receiver/);
 for(const role of [{...x.role},new Proxy(x.role,{})])assert.throws(()=>x.factory.assertCompletedAU13DatabaseRole(role,x.pair.lifetime,x.pair.acceptor),/origin/);
});
test('captured operation issues one DB factory and one native role; forged F04 does not touch raw or consume acquisition',async t=>{
 const h=await graph(t),x=build(h),fake={};let calls=0;const raw=new Proxy(h.db,{get(){calls++;throw 1;},getPrototypeOf(){calls++;throw 2;}});
 assert.throws(()=>x.factory.createCompletedAU13DatabaseRole(fake,fake,raw));assert.equal(calls,0);acquire(x,h);assert.throws(()=>acquire(x,h),/acquisition already used/);
 assert.throws(()=>x.owner.createDatabaseConstruction(x.correlation,x.operation,model()),/already issued/);
 const y=seal(h),alien=y.owner.createOperation();assert.throws(()=>y.owner.createDatabaseConstruction(y.correlation,alien,{get canonicalBytes(){calls++;throw 3;}}),/provenance/);assert.equal(calls,0);
});
test('every failed native preparation burns this acquisition and leaves final file unavailable',async t=>{
 const h=await graph(t),a=await evaluate(source,true);
 for(const table of tables)for(const edge of ['prepare:before','prepare:after','integers:before','integers:after']){const x=build(h,a),where=table+':'+edge,primary=Object.freeze({where});a.trace.length=0;a.setCut(where,primary);assert.throws(()=>acquire(x,h),e=>e===primary);const before=a.trace.slice();assert.throws(()=>acquire(x,h),/acquisition already used/);assert.deepEqual(a.trace,before);assert.throws(()=>file(x),/unavailable/);}
});
test('every failed native read preserves exact failure, burns semantic attempt and prevents file claim',async t=>{
 const h=await graph(t),a=await evaluate(source,true);
 for(const table of tables)for(const error of [undefined,null,false,0,'',Object.freeze({table})]){a.setCut('',null);const x=acquire(build(h,a),h);a.trace.length=0;const where=table+':read:before';a.setCut(where,error);assert.throws(()=>use(x),e=>Object.is(e,error));const before=a.trace.slice();assert.throws(()=>use(x),/already used/);assert.deepEqual(a.trace,before);assert.throws(()=>file(x),/unavailable/);}
});
test('invalidated pair rejects before any repeated native activity, including invalidation within a read',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=acquire(build(h,a),h);x.pair.invalidator.invalidateJointSession();a.trace.length=0;assert.throws(()=>accept(x),/invalidated/);assert.throws(()=>use(x),/invalidated/);assert.deepEqual(a.trace,[]);
 const y=acquire(build(h,a),h);a.trace.length=0;a.setEvent(at=>{if(at===tables[1]+':read:after')y.pair.invalidator.invalidateJointSession();});assert.throws(()=>use(y),/invalidated/);assert.equal(a.trace.at(-1),tables[1]+':read:after');assert.throws(()=>file(y),/unavailable/);
});
test('valid correlation mismatch and intrinsic corruption have separate first errors; neither permits retry/file',async t=>{
 const h=await graph(t),x=acquire(build(h,api,{...h.restore,reason:'wrong'}),h);assert.throws(()=>use(x),api.AU13CorrelationMismatchCandidate);assert.throws(()=>use(x),/already used/);assert.throws(()=>file(x),/unavailable/);
 const y=acquire(build(h,api,{...h.restore,reason:'wrong'}),h);h.db.exec('SAVEPOINT bad; DROP TRIGGER platform_authority_state_model_profile_immutable');try{h.db.prepare('UPDATE platform_authority_state_model_profile SET canonical_model_profile_bytes=?').run(Buffer.from('{}'));assert.throws(()=>use(y),api.AStoredCorruptionCandidate);assert.throws(()=>file(y),/unavailable/);}finally{h.db.exec('ROLLBACK TO bad; RELEASE bad');}
});
test('four executed mutants expose correlation, one-time issue/acquisition and failed-read retry guards',async t=>{
 const h=await graph(t);
 const call='      assertAU13DatabaseCorrelationCandidate(own.seal,rows.state,rows.bindings,rows.restores);',noCompare=await evaluate(source.replace(call,'')),x=acquire(build(h,noCompare,{...h.restore,reason:'wrong'}),h);assert.equal(use(x),undefined);assert.equal(file(x),h.binding);
 const issue="if(record.databaseConstructionIssued)throw new TypeError('A U13 database construction already issued');",noIssue=await evaluate(source.replace(issue,';')),y=build(h,noIssue);assert.doesNotThrow(()=>y.owner.createDatabaseConstruction(y.correlation,y.operation,model()));
 const acquisition="if(seal.databaseAcquired||seal.databaseAttempted)throw new TypeError('A U13 database acquisition already used');",noAcquire=await evaluate(source.replace(acquisition,';')),z=build(h,noAcquire);acquire(z,h);assert.doesNotThrow(()=>acquire(z,h));
 const used='      own.seal.databaseAttempted=true;',noUsed=await evaluate(source.replace(used,''),true),w=acquire(build(h,noUsed),h);noUsed.setCut(tables[0]+':read:before',0);assert.throws(()=>use(w),e=>e===0);const before=noUsed.trace.length;assert.throws(()=>use(w),e=>e===0);assert(noUsed.trace.length>before);
});
