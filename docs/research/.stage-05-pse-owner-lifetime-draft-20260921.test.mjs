import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const path='docs/research/.stage-05-pse-owner-lifetime-draft-20260921.ts',source=readFileSync(path,'utf8');
const body=readFileSync('docs/research/.stage-05-pse-owner-lifetime-body-20260921.ts','utf8');
const makePair=R.createRegistryJointDatabaseSessionLifetimePairV12;
let serial=0;
async function evaluate(text=source,instrument=false){
 if(instrument)text=text.replace('const pseBetterPrepareCandidate = PSEBetterDriverCandidate.prototype.prepare;',`
 const trace=[]; let cut=null; let event=()=>{};
 const fail=where=>{trace.push(where);event(where);if(cut?.where===where)throw cut.error;};
 const pseBetterPrepareCandidate=function(sql){
  fail('prepare:before');
  const statement=Reflect.apply(PSEBetterDriverCandidate.prototype.prepare,this,[sql]);
  fail('prepare:after');
  const safe=statement.safeIntegers,iterate=statement.iterate;
  statement.safeIntegers=function(flag){fail('integers:before');const result=Reflect.apply(safe,this,[flag]);fail('integers:after');return result;};
  statement.iterate=function(){fail('iterate:before');const result=Reflect.apply(iterate,this,[]);fail('iterate:after');return result;};
  return statement;
 };
 export {trace};
 export function setCut(where,error){cut={where,error};}
 export function setEvent(fn){event=fn;}
 `);
 text=text.replaceAll("'./.stage-05-frame-auth-literal-draft-20260921.ts'",JSON.stringify(pathToFileURL(resolve('docs/research/.stage-05-frame-auth-literal-draft-20260921.ts')).href));
 text=text.replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { createCompletedPSEIntrinsicFactoryCandidate, completedPSERolesCandidate, PSEStoredCorruptionCandidate };\n// '+serial++).toString('base64'));
}
const api=await evaluate();
async function graph(t){const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);t.after(()=>{if(h.db.open){if(h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}});h.db.exec('PRAGMA query_only=ON; BEGIN');return h;}
function create(a,db,pair=makePair()){const factory=a.createCompletedPSEIntrinsicFactoryCandidate();return {factory,pair,role:factory.createCompletedPSEIntrinsic(pair.lifetime,pair.acceptor,db)};}
function accept(x,pair=x.pair){return x.factory.assertCompletedPSEIntrinsicRole(x.role,pair.lifetime,pair.acceptor);}

test('rendered exact predecessor body, strict types and private fixed R import/source boundaries',()=>{
 execFileSync(process.execPath,['docs/research/.stage-05-pse-owner-lifetime-render-20260921.mjs','--check']);
 assert(source.startsWith(readFileSync('docs/research/.stage-05-pse-intrinsic-draft-20260921.ts','utf8')));
 const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true),exports=ast.statements.filter(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword));assert.deepEqual(exports,[]);
 const record=ast.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text==='CompletedPSEIntrinsicRecordCandidate');
 assert.deepEqual(record.members.map(n=>n.name.getText(ast)),['factory','phase','lifetime','acceptor','statement']);
 const values=ast.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('frame-auth')&&!n.importClause.isTypeOnly);
 assert.deepEqual(values.flatMap(n=>n.importClause.namedBindings.elements.map(x=>x.name.text)),['assertRegistryJointDatabaseSessionLifetimePairActiveV12']);
 assert(!/\.assertJointSession(?:Lifetime)?Active\(/.test(body));assert(!/\.exec\(|\.close\(|\.run\(|new PSEBetterDriver/.test(body));
 const publisher=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='publishCompletedPSEIntrinsicRoleCandidate');assert(!/\braw\b/.test(publisher.getText(ast)));
});

test('actual two-Session complete-parent native rows: create/accept/use returns void without data changes',async t=>{
 const h=await graph(t),before=h.all('SELECT * FROM platform_session_execution');const x=create(api,h.db);
 assert.equal(accept(x),undefined);assert.equal(accept(x),undefined);assert.equal(x.role.assertCompletedPSEIntrinsic(),undefined);assert.equal(x.role.assertCompletedPSEIntrinsic(),undefined);
 assert.deepEqual(h.all('SELECT * FROM platform_session_execution'),before);assert.equal(h.db.inTransaction,true);
});
test('forged/proxy/revoked lifetime halves reject before even inspecting raw',()=>{
 const factory=api.createCompletedPSEIntrinsicFactoryCandidate(),p=makePair();let calls=0;
 const raw=new Proxy({}, {get(){calls++;throw Error('raw trap');},getPrototypeOf(){calls++;throw Error('raw trap');}});
 const fakeLife={get assertJointSessionActive(){calls++;throw Error('life trap');}},fakeAcceptor={assertJointSessionLifetimeActive(){calls++;}};
 const dead=Proxy.revocable(p.lifetime,{});dead.revoke();
 for(const [l,a]of [[fakeLife,fakeAcceptor],[p.lifetime,fakeAcceptor],[fakeLife,p.acceptor],[new Proxy(p.lifetime,{}),p.acceptor],[dead.proxy,p.acceptor]])assert.throws(()=>factory.createCompletedPSEIntrinsic(l,a,raw),TypeError);
 assert.equal(calls,0);
});
test('wrong native driver and proxy raw reject locally before preparation',()=>{
 const a=api.createCompletedPSEIntrinsicFactoryCandidate(),p=makePair(),node=new DatabaseSync(':memory:'),better=new Better(':memory:');
 try{for(const raw of [node,{},null,new Proxy(better,{})])assert.throws(()=>a.createCompletedPSEIntrinsic(p.lifetime,p.acceptor,raw),/native driver/);}finally{node.close();better.close();}
});
test('correct factory membership does not accept another still-ACTIVE expected session',async t=>{
 const h=await graph(t),x=create(api,h.db),other=makePair();R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(other.lifetime,other.acceptor);
 assert.throws(()=>accept(x,other),/expected factory\/session/);assert.throws(()=>accept(x,{lifetime:x.pair.lifetime,acceptor:other.acceptor}),/expected factory\/session/);accept(x);
});
test('wrong factory, copied/proxy role and detached construction/assert receivers reject',async t=>{
 const h=await graph(t),x=create(api,h.db),other=api.createCompletedPSEIntrinsicFactoryCandidate();
 assert.throws(()=>other.assertCompletedPSEIntrinsicRole(x.role,x.pair.lifetime,x.pair.acceptor),/factory\/session/);
 for(const role of [{...x.role},new Proxy(x.role,{}),{},null])assert.throws(()=>x.factory.assertCompletedPSEIntrinsicRole(role,x.pair.lifetime,x.pair.acceptor),/not genuine/);
 assert.throws(()=>Reflect.apply(x.factory.createCompletedPSEIntrinsic,{},[x.pair.lifetime,x.pair.acceptor,h.db]),/factory receiver/);
 assert.throws(()=>Reflect.apply(x.factory.assertCompletedPSEIntrinsicRole,other,[x.role,x.pair.lifetime,x.pair.acceptor]),/factory receiver/);
});
test('borrowed role method rejects even another genuine role in the same active session',async t=>{
 const h=await graph(t),x=create(api,h.db),other=x.factory.createCompletedPSEIntrinsic(x.pair.lifetime,x.pair.acceptor,h.db);
 for(const receiver of [{...x.role},new Proxy(x.role,{}),other,undefined])assert.throws(()=>Reflect.apply(x.role.assertCompletedPSEIntrinsic,receiver,[]));
 x.role.assertCompletedPSEIntrinsic();other.assertCompletedPSEIntrinsic();
});
test('invalidation fences constructor/assert/use before native dispatch, with no cached ACTIVE state',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=create(a,h.db);accept(x);x.role.assertCompletedPSEIntrinsic();const trace=[...a.trace];
 x.pair.invalidator.invalidateJointSession();
 assert.throws(()=>accept(x),/invalidated/);assert.throws(()=>x.role.assertCompletedPSEIntrinsic(),/invalidated/);
 assert.throws(()=>x.factory.createCompletedPSEIntrinsic(x.pair.lifetime,x.pair.acceptor,h.db),/invalidated/);assert.deepEqual(a.trace,trace);
});
test('read-only repeatable accept performs no native work and publishes no acceptance state',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=create(a,h.db),before=[...a.trace],record=a.completedPSERolesCandidate.get(x.role),keys=Reflect.ownKeys(record);
 for(let i=0;i<5;i++)accept(x);assert.deepEqual(a.trace,before);assert.equal(a.completedPSERolesCandidate.get(x.role),record);assert.deepEqual(Reflect.ownKeys(record),keys);assert(Object.isFrozen(record));
 // No fictitious pre-accept runtime fence: provider ordering is a source gate.
 const y=create(a,h.db);y.role.assertCompletedPSEIntrinsic();
});
test('all preparation cuts preserve the exact error and publish no returned role',async t=>{
 const h=await graph(t);
 for(const where of ['prepare:before','prepare:after','integers:before','integers:after']){
  const a=await evaluate(source,true),p=makePair(),f=a.createCompletedPSEIntrinsicFactoryCandidate(),error=Object.freeze({where});a.setCut(where,error);
  assert.throws(()=>f.createCompletedPSEIntrinsic(p.lifetime,p.acceptor,h.db),e=>e===error);assert(!a.trace.some(s=>s.startsWith('iterate')));R.assertRegistryJointDatabaseSessionLifetimePairActiveV12(p.lifetime,p.acceptor);
 }
});
test('reentrant invalidation during native preparation prevents publication',async t=>{
 const h=await graph(t),a=await evaluate(source,true),p=makePair();a.setEvent(where=>{if(where==='integers:after')p.invalidator.invalidateJointSession();});
 assert.throws(()=>a.createCompletedPSEIntrinsicFactoryCandidate().createCompletedPSEIntrinsic(p.lifetime,p.acceptor,h.db),/invalidated/);assert(!a.trace.includes('iterate:before'));
});
test('iteration failures escape unchanged; owner does not close/end/invalidate the provider session',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=create(a,h.db),error=Object.freeze({readFailure:true});a.setCut('iterate:before',error);
 assert.throws(()=>x.role.assertCompletedPSEIntrinsic(),e=>e===error);assert.equal(h.db.open,true);assert.equal(h.db.inTransaction,true);accept(x);
});
test('actual stored intrinsic corruption is detected through role method without a public projection',async t=>{
 const h=await graph(t);h.db.exec('ROLLBACK; PRAGMA query_only=OFF; SAVEPOINT corrupt_pse');
 try{
  h.db.exec('DROP TRIGGER platform_session_execution_update_shape; PRAGMA ignore_check_constraints=ON');h.db.prepare('UPDATE platform_session_execution SET row_version=-1 WHERE session_id=?').run(h.sessions[1].S.session_id);
  const x=create(api,h.db);assert.throws(()=>x.role.assertCompletedPSEIntrinsic(),api.PSEStoredCorruptionCandidate);
 }finally{h.db.exec('ROLLBACK TO corrupt_pse; RELEASE corrupt_pse; PRAGMA ignore_check_constraints=OFF');}
 assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
});
test('executed mutants expose omitted expected-pair and repeated-use lifetime checks',async t=>{
 const h=await graph(t),withoutPair=source.replace('record.factory !== factory || record.lifetime !== lifetime || record.acceptor !== acceptor','record.factory !== factory');assert.notEqual(withoutPair,source);
 let a=await evaluate(withoutPair),x=create(a,h.db),other=makePair();assert.throws(()=>assert.throws(()=>accept(x,other)),e=>e.code==='ERR_ASSERTION');
 const withoutUse=source.replace('  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime, record.acceptor);','');assert.notEqual(withoutUse,source);
 a=await evaluate(withoutUse);x=create(a,h.db);x.pair.invalidator.invalidateJointSession();assert.throws(()=>assert.throws(()=>x.role.assertCompletedPSEIntrinsic()),e=>e.code==='ERR_ASSERTION');
});
