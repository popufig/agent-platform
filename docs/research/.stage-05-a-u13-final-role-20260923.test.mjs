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
const root='docs/research/',path=root+'.stage-05-a-u13-final-role-draft-20260923.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const tables=['platform_authority_state','platform_authority_state_model_profile','fleet_deployment_bindings','fleet_deployment_binding_members','local_workspace_restore_operations'];
const model=()=>P.loadCanonicalFinalV12ModelProfile({CRS_BASE_URL:'https://relay.example.test/openai/v1',AGENT_MODEL:'gpt-5.6-sol',AGENT_EFFORT:'high'});
let serial=0;
async function evaluate(text=source,instrument=false){
 text=text.replace('outcome=await runAU13FinalFileCandidate(record.restore.targetRoot,record.binding);','outcome=await testFinalDispatch(record.restore.targetRoot,record.binding);');
 text+=`
let finalDispatch=null;export const fileCalls=[];
 export function setFileDispatch(fn){finalDispatch=fn;}
 async function testFinalDispatch(...args){fileCalls.push(args);return finalDispatch===null?runAU13FinalFileCandidate(...args):finalDispatch(...args);}
 export function inspectTestAttachment(value){return aU13FinalFileAttachmentsCandidate.get(value);}
`;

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
 const fileRoot=await fs.mkdtemp('/private/tmp/a-u13-final-role-');t.after(()=>fs.rm(fileRoot,{recursive:true,force:true}));await fs.chmod(fileRoot,0o700);await fs.mkdir(fileRoot+'/bindings',{mode:0o700});

 const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);t.after(()=>{if(h.db.open){if(h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}});
 const members=h.sessions.map(({S,C},i)=>({...S,agent_key:'agent',session_key:'session-'+i,slot_id:'slot-'+i,slot_ordinal:i,assets:[],config_version:Number(C.config_version),configuration_digest:'sha256:'+C.configuration_digest,resolved_bundle_digest:'sha256:'+C.resolved_bundle_digest,daemon_port:4100+i,web_port:5100+i}));
 const binding=createCanonicalBindingV4({configured_image_reference:h.image,daemon_container_port:9090,document_version:4,fleet_owner:'a'.repeat(32),scope_id:'a'.repeat(32),full_image_identity:'sha256:'+'a'.repeat(64),immutable_product_set_digest:deploymentBindingV4ProductSetDigest(members),product_members:members});
 const port=createALocalDatabasePublicationPort({exec(sql){h.db.exec(sql);},close(){h.db.close();},prepare(sql){const s=h.db.prepare(sql);return {run(...v){return s.run(...v);},get(...v){return s.get(...v);},all(...v){return s.all(...v);}};}});
 port.beginBindingPublication({binding,expectedPointer:{bindingId:null,bindingDigest:null,publicationEpoch:null},attribution:{servicePrincipalId:h.c.servicePrincipalId,traceId:'seed',reason:'test'}});
 const restore={restoreOperationId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',servicePrincipalId:h.c.servicePrincipalId,traceId:'restore',reason:'test',backupRoot:'/backup',targetRoot:fileRoot,fleetSpecPath:'/fleet',limitsDigest:'sha256:'+'a'.repeat(64),immutableInputDigest:'sha256:'+'b'.repeat(64),expectedDeploymentEpoch:1n,claimedDeploymentEpoch:2n};
 h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(...Object.values(restore),0);
 await fs.writeFile(fileRoot+'/bindings/'+binding.bindingId+'.v4.json',binding.envelopeBytes,{mode:0o600});
 return {...h,binding,restore,fileRoot};
}
function seal(h,a=api,restore=h.restore){const owner=a.createAU13PrivateCorrelationFactoryCandidate(),operation=owner.createOperation(),correlation=owner.seal(operation,h.binding,1n,restore);return {owner,operation,correlation};}
function build(h,a=api,restore=h.restore){const x=seal(h,a,restore),factory=x.owner.createDatabaseConstruction(x.correlation,x.operation,model()),pair=R.createRegistryJointDatabaseSessionLifetimePairV12();return {...x,factory,pair};}
function acquire(x,h){x.role=x.factory.createCompletedAU13DatabaseRole(x.pair.lifetime,x.pair.acceptor,h.db);return x;}
function use(x){return x.role.assertCompletedAU13DatabaseInJointSession();}
function accept(x,p=x.pair){return x.factory.assertCompletedAU13DatabaseRole(x.role,p.lifetime,p.acceptor);}

import * as fs from 'node:fs/promises';
function final(x){return x.owner.createFinalFileRole(x.correlation,x.operation);}
function finalAccept(x,f){return x.owner.assertFinalFileRole(f,x.correlation,x.operation);}
function settled(h,x){use(x);x.pair.invalidator.invalidateJointSession();if(h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}
const ok=()=>Object.freeze({failed:false,primary:undefined,cleanup:Object.freeze([])});
test('exact final-role source, private factory/ledger maps, no binding-return path and strict types',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-u13-final-role-render-20260923.mjs','--check']);execFileSync(process.execPath,[root+'.stage-05-a-u13-final-test-render-20260923.mjs','--check']);assert(!source.includes('claimFinalFile'));assert(source.includes(readFileSync(root+'.stage-05-a-u13-file-body-20260922.ts','utf8')));
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true),role=sf.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text==='AU13FinalFileRoleCandidate');assert.deepEqual(role.members.map(n=>n.name.text),['validateFinalBindingFile','getFinalFileFailureAttachment']);assert(role.members.every(n=>n.parameters.length===0));assert.equal(role.members[1].type.kind,ts.SyntaxKind.UnknownKeyword);
 const factory=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='createAU13PrivateCorrelationFactoryCandidate');assert(!factory.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword));assert(!/dispatch:|callback:|process\.env|new Better/.test(factory.getText(sf)));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
test('real restored graph and native exact file pass after explicit pair invalidation/DB close',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a),h),f=final(x);finalAccept(x,f);assert.deepEqual(Reflect.ownKeys(f),['validateFinalBindingFile','getFinalFileFailureAttachment']);assert(Object.isFrozen(f));assert.throws(()=>f.getFinalFileFailureAttachment(),/unavailable/);settled(h,x);await f.validateFinalBindingFile();assert.equal(a.fileCalls.length,1);assert.equal(a.fileCalls[0][0],h.fileRoot);assert.equal(a.fileCalls[0][1],h.binding);assert.throws(()=>f.getFinalFileFailureAttachment(),/unavailable/);await assert.rejects(f.validateFinalBindingFile(),/already used/);assert.equal(a.fileCalls.length,1);
});
test('premature invocation is fatal, consumes this role and dispatches zero file work even after DB later succeeds',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a),h),f=final(x);await assert.rejects(f.validateFinalBindingFile(),/database correlation unavailable/);assert.equal(a.fileCalls.length,0);const attachment=f.getFinalFileFailureAttachment();settled(h,x);await assert.rejects(f.validateFinalBindingFile(),/already used/);assert.equal(f.getFinalFileFailureAttachment(),attachment);assert.equal(a.fileCalls.length,0);
});
test('failed database correlation cannot authorize F',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a,{...h.restore,reason:'wrong'}),h),f=final(x);assert.throws(()=>use(x),a.AU13CorrelationMismatchCandidate);x.pair.invalidator.invalidateJointSession();h.db.close();await assert.rejects(f.validateFinalBindingFile(),/database correlation unavailable/);assert.equal(a.fileCalls.length,0);
});
test('cross-factory/operation, copied/proxy roles and wrong receivers reject without supplied work',async t=>{
 const h=await graph(t),a=await evaluate(),x=build(h,a),y=build(h,a),f=final(x),other=final(y);let calls=0;
 for(const value of [{...f},new Proxy(f,{get(){calls++;throw 1;}}),{get validateFinalBindingFile(){calls++;throw 2;}}]){assert.throws(()=>finalAccept(x,value),/expected factory\/operation/);await assert.rejects(Reflect.apply(f.validateFinalBindingFile,value,[]),/provenance/);assert.throws(()=>Reflect.apply(f.getFinalFileFailureAttachment,value,[]),/provenance/);}
 assert.throws(()=>finalAccept(y,f),/expected factory\/operation/);assert.throws(()=>x.owner.assertFinalFileRole(f,y.correlation,x.operation),/provenance/);await assert.rejects(Reflect.apply(f.validateFinalBindingFile,other,[]),/provenance/);assert.throws(()=>Reflect.apply(x.owner.createFinalFileRole,{},[x.correlation,x.operation]),/receiver/);assert.equal(calls,0);assert.equal(a.fileCalls.length,0);
});
test('a sealed operation issues exactly one final role and cannot exchange its DB role for F',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a),h),f=final(x);assert.throws(()=>final(x),/already issued/);assert.throws(()=>finalAccept(x,x.role),/expected factory\/operation/);assert.throws(()=>x.factory.assertCompletedAU13DatabaseRole(f,x.pair.lifetime,x.pair.acceptor),/origin/);assert.equal(a.fileCalls.length,0);
});
test('overlapping invocation cannot start a second file pass or expose an unfinished failure attachment',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a),h),f=final(x);settled(h,x);let release;const barrier=new Promise(resolve=>{release=resolve;});a.setFileDispatch(async()=>{await barrier;return ok();});const first=f.validateFinalBindingFile();assert.equal(a.fileCalls.length,1);assert.throws(()=>f.getFinalFileFailureAttachment(),/unavailable/);await assert.rejects(f.validateFinalBindingFile(),/already used/);assert.equal(a.fileCalls.length,1);release();await first;
});
test('nested reentry is rejected while the outer file pass retains its own outcome',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a),h),f=final(x);settled(h,x);a.setFileDispatch(async()=>{await assert.rejects(f.validateFinalBindingFile(),/already used/);return ok();});await f.validateFinalBindingFile();assert.equal(a.fileCalls.length,1);
});
test('every falsy file primary escapes unchanged; opaque attachment retains exact frozen local cleanup',async t=>{
 const h=await graph(t),a=await evaluate();
 for(const primary of [undefined,null,false,0,'',Object.freeze({file:1})]){const x=acquire(build(h,a),h),f=final(x);use(x);x.pair.invalidator.invalidateJointSession();const cleanup=Object.freeze([Object.freeze({edge:'file',error:0}),Object.freeze({edge:'root',error:false})]),outcome=Object.freeze({failed:true,primary,cleanup});a.setFileDispatch(async()=>outcome);await assert.rejects(f.validateFinalBindingFile(),e=>Object.is(e,primary));const token=f.getFinalFileFailureAttachment();assert.deepEqual(Reflect.ownKeys(token),[]);assert(Object.isFrozen(token));assert.equal(a.inspectTestAttachment(token),outcome);assert.equal(a.inspectTestAttachment({...token}),undefined);assert.equal(a.inspectTestAttachment(new Proxy(token,{})),undefined);await assert.rejects(f.validateFinalBindingFile(),/already used/);assert.equal(f.getFinalFileFailureAttachment(),token);assert.equal(a.inspectTestAttachment(token).cleanup,cleanup);}
});
test('unexpected helper rejection also closes invocation and freezes a distinct opaque failure attachment',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a),h),f=final(x);settled(h,x);const primary=Object.freeze({unexpected:true});a.setFileDispatch(async()=>{throw primary;});await assert.rejects(f.validateFinalBindingFile(),e=>e===primary);const token=f.getFinalFileFailureAttachment(),outcome=a.inspectTestAttachment(token);assert.equal(outcome.primary,primary);assert(outcome.failed);assert.deepEqual(outcome.cleanup,[]);assert(Object.isFrozen(outcome));assert(Object.isFrozen(outcome.cleanup));assert.equal(a.fileCalls.length,1);
});
test('missing final native file is fatal and repaired bytes cannot permit a second attempt',async t=>{
 const h=await graph(t),a=await evaluate(),x=acquire(build(h,a),h),f=final(x);settled(h,x);const file=h.fileRoot+'/bindings/'+h.binding.bindingId+'.v4.json';await fs.unlink(file);let primary;try{await f.validateFinalBindingFile();assert.fail('must fail');}catch(e){primary=e;}assert.equal(primary.code,'ENOENT');const token=f.getFinalFileFailureAttachment();assert.equal(a.inspectTestAttachment(token).primary,primary);await fs.writeFile(file,h.binding.envelopeBytes,{mode:0o600});await assert.rejects(f.validateFinalBindingFile(),/already used/);assert.equal(a.fileCalls.length,1);
});
test('captured restore root/binding survive caller mutations and post-DB same-size tamper still rejects',async t=>{
 const h=await graph(t),a=await evaluate(),input={...h.restore},x=acquire(build(h,a,input),h),f=final(x);input.targetRoot='/wrong';h.binding.envelopeBytes.fill(0);settled(h,x);const bytes=h.binding.envelopeBytes;bytes[bytes.length-2]^=1;await fs.writeFile(h.fileRoot+'/bindings/'+h.binding.bindingId+'.v4.json',bytes);await assert.rejects(f.validateFinalBindingFile(),/final binding file mismatch/);assert.equal(a.fileCalls[0][0],h.fileRoot);
});
test('five executed mutants expose premature dispatch, repeat invocation, receiver forgery, dropped failure and duplicate role issue',async t=>{
 const h=await graph(t);
 const db="if(!record.databasePassed)throw new TypeError('A U13 final file database correlation unavailable');",noDb=await evaluate(source.replace(db,';')),x=build(h,noDb),f=final(x);noDb.setFileDispatch(async()=>ok());await f.validateFinalBindingFile();assert.equal(noDb.fileCalls.length,1);
 const useGuard="if(record.fileAttempted)throw new TypeError('A U13 final file role already used');",noOnce=await evaluate(source.replace(useGuard,';')),y=acquire(build(h,noOnce),h),g=final(y);use(y);noOnce.setFileDispatch(async()=>ok());await g.validateFinalBindingFile();await g.validateFinalBindingFile();assert.equal(noOnce.fileCalls.length,2);
 const receiver="if(this!==role||finalRoles.get(this)!==own||requireRecord(correlation,operation)!==record)throw new TypeError('A U13 final file role provenance');",noReceiver=await evaluate(source.replaceAll(receiver,'')),z=acquire(build(h,noReceiver),h),j=final(z);use(z);noReceiver.setFileDispatch(async()=>ok());await Reflect.apply(j.validateFinalBindingFile,{},[]);assert.equal(noReceiver.fileCalls.length,1);
 const noFailure=await evaluate(source.replace('if(outcome.failed){','if(false){')),w=acquire(build(h,noFailure),h),k=final(w);use(w);noFailure.setFileDispatch(async()=>Object.freeze({failed:true,primary:0,cleanup:Object.freeze([])}));await k.validateFinalBindingFile();assert.throws(()=>k.getFinalFileFailureAttachment(),/unavailable/);
 const issue="if(record.fileRoleIssued)throw new TypeError('A U13 final file role already issued');",noIssue=await evaluate(source.replace(issue,';')),v=build(h,noIssue);assert.notEqual(final(v),final(v));
});
