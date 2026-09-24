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
const root='docs/research/',path=root+'.stage-05-a-u13-correlation-draft-20260922.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
let serial=0;
async function evaluate(text=source){
 for(const file of ['.stage-05-model-origin-draft-20260922.ts','.stage-05-frame-auth-literal-draft-20260921.ts'])text=text.replaceAll("'./"+file+"'",JSON.stringify(pathToFileURL(resolve(root+file)).href));
 text=text.replaceAll("'../../skeleton/runtime/src/deployment-binding-v4.ts'",JSON.stringify(pathToFileURL(resolve('skeleton/runtime/src/deployment-binding-v4.ts')).href));
 text=text.replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {createAU13PrivateCorrelationFactoryCandidate,AU13CorrelationMismatchCandidate,AStoredCorruptionCandidate,A_STATE_SQL_CANDIDATE,A_MODEL_SQL_CANDIDATE,A_BINDING_SQL_CANDIDATE,A_MEMBER_SQL_CANDIDATE,A_RESTORE_SQL_CANDIDATE,assertCompletedASingletonModelRowsCandidate,assertCompletedABindingRowsCandidate,assertCompletedARestoreRowsCandidate};\n// '+serial++).toString('base64'));
}
const api=await evaluate();
async function graph(t,driver='better-sqlite3'){
 const h=await createRealSessionGraphV12(t,driver,1,2);t.after(()=>{if(driver==='better-sqlite3'?h.db.open:h.db.isOpen){if(driver==='better-sqlite3'?h.db.inTransaction:h.db.isTransaction)h.db.exec('ROLLBACK');h.db.close();}});
 const members=h.sessions.map(({S,C},i)=>({...S,agent_key:'agent',session_key:'session-'+i,slot_id:'slot-'+i,slot_ordinal:i,assets:[],config_version:Number(C.config_version),configuration_digest:'sha256:'+C.configuration_digest,resolved_bundle_digest:'sha256:'+C.resolved_bundle_digest,daemon_port:4100+i,web_port:5100+i}));
 const binding=createCanonicalBindingV4({configured_image_reference:h.image,daemon_container_port:9090,document_version:4,fleet_owner:'a'.repeat(32),scope_id:'a'.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
 const port=createALocalDatabasePublicationPort({exec(sql){h.db.exec(sql);},close(){h.db.close();},prepare(sql){const s=h.db.prepare(sql);return {run(...v){return s.run(...v);},get(...v){return s.get(...v);},all(...v){return s.all(...v);}};}});
 port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},attribution:{servicePrincipalId:h.c.servicePrincipalId,traceId:'seed',reason:'test'}});
 const restore={restoreOperationId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',servicePrincipalId:h.c.servicePrincipalId,traceId:'restore',reason:'test',backupRoot:'/backup',targetRoot:'/target',fleetSpecPath:'/fleet',limitsDigest:'sha256:'+'a'.repeat(64),immutableInputDigest:'sha256:'+'b'.repeat(64),expectedDeploymentEpoch:1n,claimedDeploymentEpoch:2n};
 h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(...Object.values(restore),0);
 const read=sql=>{const s=h.db.prepare(sql);if('safeIntegers'in s)s.safeIntegers(true);else s.setReadBigInts(true);return s.all();};
 const snapshot=()=>({state:read(api.A_STATE_SQL_CANDIDATE),model:read(api.A_MODEL_SQL_CANDIDATE),bindings:read(api.A_BINDING_SQL_CANDIDATE),members:read(api.A_MEMBER_SQL_CANDIDATE),restores:read(api.A_RESTORE_SQL_CANDIDATE)});
 return {...h,binding,restore,snapshot};
}
function intrinsic(r){api.assertCompletedASingletonModelRowsCandidate(r.state,r.model);api.assertCompletedABindingRowsCandidate(r.state,r.bindings,r.members);api.assertCompletedARestoreRowsCandidate(r.state,r.restores);}
function seal(h,a=api,restore=h.restore,binding=h.binding){const factory=a.createAU13PrivateCorrelationFactoryCandidate(),operation=factory.createOperation(),correlation=factory.seal(operation,binding,1n,restore);return {factory,operation,correlation};}
function check(x,r){return x.factory.assertDatabase(x.correlation,x.operation,r.state,r.bindings,r.restores);}
function final(x){return x.factory.claimFinalFile(x.correlation,x.operation);}
function change(r,table,index,column,value){return {...r,[table]:r[table].map((row,i)=>i===index?{...row,[column+'_value']:value}:row)};}
test('exact standard prefix, private declarations only and no file/provider/repair authority',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-u13-correlation-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync(root+'.stage-05-a-standard-draft-20260922.ts','utf8')));
 const body=readFileSync(root+'.stage-05-a-u13-correlation-body-20260922.ts','utf8'),sf=ts.createSourceFile(path,body,ts.ScriptTarget.Latest,true);
 assert(!sf.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));assert(!/node:fs|\.exec\(|\.prepare\(|\.run\(|\.close\(|createALocalFile|FileRepair|dispatch:|callback:/.test(body));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': actual completed restored graph matches exactly one privately sealed operation and binding',async t=>{
  const h=await graph(t,driver),r=h.snapshot(),x=seal(h);intrinsic(r);assert.deepEqual(Reflect.ownKeys(x.operation),[]);assert.deepEqual(Reflect.ownKeys(x.correlation),[]);assert(Object.isFrozen(x.operation)&&Object.isFrozen(x.correlation));
  assert.throws(()=>final(x),/unavailable/);check(x,r);assert.equal(final(x),h.binding);assert.throws(()=>final(x),/unavailable/);assert.throws(()=>check(x,r),/already used/);assert.deepEqual(h.snapshot(),r);
 });
 test(driver+': internally valid different restore attribution is correlation mismatch, not stored corruption',async t=>{
  const h=await graph(t,driver),r=h.snapshot(),x=seal(h,api,{...h.restore,reason:'different-reason'});intrinsic(r);assert.throws(()=>check(x,r),api.AU13CorrelationMismatchCandidate);assert.throws(()=>final(x),/unavailable/);assert.throws(()=>check(x,r),/already used/);
 });
 test(driver+': later legitimate restore makes an old correlation stale while intrinsic history stays valid',async t=>{
  const h=await graph(t,driver),x=seal(h);h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',h.c.servicePrincipalId,'restore-two','test','/backup2','/target2','/fleet','sha256:'+'a'.repeat(64),'sha256:'+'c'.repeat(64),2,3,0);const r=h.snapshot();intrinsic(r);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(x,r),api.AU13CorrelationMismatchCandidate);assert.throws(()=>final(x),/unavailable/);
 });
}
test('factory-private maps reject cross-factory, cross-operation, copied and proxy identities before data access',async t=>{
 const h=await graph(t),x=seal(h),y=seal(h);let calls=0;const hostile=new Proxy([],{get(){calls++;throw 1;}});
 for(const [factory,correlation,operation]of [[y.factory,x.correlation,x.operation],[x.factory,x.correlation,y.operation],[x.factory,{...x.correlation},x.operation],[x.factory,new Proxy(x.correlation,{}),x.operation]])assert.throws(()=>factory.assertDatabase(correlation,operation,hostile,hostile,hostile),/provenance/);
 assert.equal(calls,0);assert.throws(()=>Reflect.apply(x.factory.assertDatabase,{},[x.correlation,x.operation,hostile,hostile,hostile]),/receiver/);assert.equal(calls,0);
 assert.throws(()=>x.factory.seal(y.operation,new Proxy(h.binding,{get(){calls++;throw 2;}}),1n,{}),/unavailable/);assert.equal(calls,0);
});
test('seal rejects forged binding and preflight accessors/proxies/invalid domains before use',async t=>{
 const h=await graph(t),factory=api.createAU13PrivateCorrelationFactoryCandidate();let calls=0;
 assert.throws(()=>factory.seal(factory.createOperation(),{...h.binding},1n,h.restore),/codec origin/);
 const accessor={...h.restore};Object.defineProperty(accessor,'targetRoot',{enumerable:true,get(){calls++;throw 1;}});
 for(const r of [accessor,new Proxy(h.restore,{get(){calls++;throw 2;}}),{...h.restore,extra:1},{...h.restore,restoreOperationId:'not-a-uuid'},{...h.restore,expectedDeploymentEpoch:1},{...h.restore,claimedDeploymentEpoch:3n},{...h.restore,reason:'bad\uD800'},{...h.restore,limitsDigest:'a'.repeat(64)}])assert.throws(()=>factory.seal(factory.createOperation(),h.binding,1n,r),TypeError);
 assert.equal(calls,0);for(const e of [0n,1,1n<<63n])assert.throws(()=>factory.seal(factory.createOperation(),h.binding,e,h.restore),/epoch/);
});
test('captured source is defensive, operation seals only once and row faults suppress final-file access',async t=>{
 const h=await graph(t),input={...h.restore},x=seal(h,api,input),r=h.snapshot();input.reason='changed';h.binding.envelopeBytes.fill(0);check(x,r);assert.equal(final(x),h.binding);assert.throws(()=>x.factory.seal(x.operation,h.binding,1n,h.restore),/unavailable/);
 const y=seal(h);let calls=0;const getter={...r.restores[0]};Object.defineProperty(getter,'trace_id_value',{enumerable:true,get(){calls++;throw 1;}});assert.throws(()=>check(y,{...r,restores:[getter]}),/accessor/);assert.equal(calls,0);assert.throws(()=>final(y),/unavailable/);
});
test('every independent sealed restore field and epoch is compared without timestamp or path-normalization invention',async t=>{
 const h=await graph(t),r=h.snapshot(),fields={service_principal_id:'absent-service',trace_id:'other',reason:'other',canonical_backup_root:'/other-backup',canonical_target_root:'/other-target',canonical_fleet_spec_path:'/other-fleet',limits_digest:'sha256:'+'c'.repeat(64),immutable_input_digest:'sha256:'+'c'.repeat(64)};
 for(const [column,value]of Object.entries(fields))assert.throws(()=>check(seal(h),change(r,'restores',0,column,Buffer.from(value))),api.AU13CorrelationMismatchCandidate,column);
 for(const column of ['expected_deployment_epoch','claimed_deployment_epoch'])assert.throws(()=>check(seal(h),change(r,'restores',0,column,4n)),api.AU13CorrelationMismatchCandidate,column);
 check(seal(h),change(r,'restores',0,'created_at_ms',1n));
});
test('exact binding/current pointer, original bytes and unique restore selection cannot be replaced by any matching row',async t=>{
 const h=await graph(t),r=h.snapshot();
 for(const [table,column,value]of [['state','active_binding_id',Buffer.from('bdg_'+'b'.repeat(64))],['state','active_binding_digest',Buffer.from('sha256:'+'b'.repeat(64))],['state','active_binding_publication_epoch',2n],['bindings','binding_digest',Buffer.from('sha256:'+'b'.repeat(64))],['bindings','publication_epoch',2n],['bindings','canonical_envelope_bytes',Buffer.from('{}')]])assert.throws(()=>check(seal(h),change(r,table,0,column,value)),api.AU13CorrelationMismatchCandidate,column);
 for(const table of ['bindings','restores'])for(const list of [[],[...r[table],...r[table]]])assert.throws(()=>check(seal(h),{...r,[table]:list}),api.AU13CorrelationMismatchCandidate);
});
test('executed provenance, comparison, one-shot and final-file prerequisite mutants expose required guards',async t=>{
 const h=await graph(t),r=h.snapshot();
 const compare="aU13EqualTextCandidate(row,'immutable_input_digest',record.restore.immutableInputDigest,71);";
 const a=await evaluate(source.replace(compare,';'));assert.notEqual(source.replace(compare,';'),source);const damaged=change(r,'restores',0,'immutable_input_digest',Buffer.from('sha256:'+'f'.repeat(64)));assert.throws(()=>check(seal(h),damaged),api.AU13CorrelationMismatchCandidate);check(seal(h,a),damaged);
 const once="if(record.databaseAttempted)throw new TypeError('A U13 database correlation already used');";const b=await evaluate(source.replace(once,';')),x=seal(h,b);check(x,r);assert.equal(check(x,r),undefined);
 const gate='!record.databasePassed||record.fileAttempted',c=await evaluate(source.replace(gate,'record.fileAttempted'));assert.equal(final(seal(h,c)),h.binding);
 const match='record.operation!==operation||',d=await evaluate(source.replace(match,'')),y=seal(h,d),other=y.factory.createOperation();assert.doesNotThrow(()=>y.factory.assertDatabase(y.correlation,other,r.state,r.bindings,r.restores));
});
