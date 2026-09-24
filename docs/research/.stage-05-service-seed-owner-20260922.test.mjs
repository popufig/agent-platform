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
import * as foreignSeed from '../../skeleton/runtime/src/platform/service-principal-seed-v1.ts';
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const path='docs/research/.stage-05-service-seed-owner-draft-20260922.ts',source=readFileSync(path,'utf8');
const body=readFileSync('docs/research/.stage-05-service-seed-owner-body-20260922.ts','utf8');
const makePair=R.createRegistryJointDatabaseSessionLifetimePairV12;
let serial=0;
async function evaluate(text=source,instrument=false){
 if(instrument){const needle='const serviceSeedPrepareCandidate=ServiceSeedBetterCandidate.prototype.prepare;';assert(text.includes(needle));text=text.replace(needle,`
 const trace=[];let cut=null;let event=()=>{};
 const fail=where=>{trace.push(where);event(where);if(cut?.where===where)throw cut.error;};
 const serviceSeedPrepareCandidate=function(sql){
  fail('prepare:before');const statement=Reflect.apply(ServiceSeedBetterCandidate.prototype.prepare,this,[sql]);fail('prepare:after');
  const all=statement.all;statement.all=function(){fail('read:before');const result=Reflect.apply(all,this,[]);fail('read:after');return result;};return statement;
 };
 export {trace};export function setCut(where,error){cut={where,error};}export function setEvent(fn){event=fn;}
 `);}
 text=text.replaceAll("'./.stage-05-frame-auth-literal-draft-20260921.ts'",JSON.stringify(pathToFileURL(resolve('docs/research/.stage-05-frame-auth-literal-draft-20260921.ts')).href));
 text=text.replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { completedServiceSeedRolesCandidate };\n// '+serial++).toString('base64'));
}
const api=await evaluate();
async function graph(t){const h=await createRealSessionGraphV12(t,'better-sqlite3',1,2);t.after(()=>{if(h.db.open){if(h.db.inTransaction)h.db.exec('ROLLBACK');h.db.close();}});h.db.exec('PRAGMA query_only=ON; BEGIN');return h;}
function create(a,h,pair=makePair(),spelling=h.c.servicePrincipalId){const seed=a.capturePlatformServicePrincipalSeed(spelling),factory=a.createCompletedServiceSeedConstructionCandidate(seed);return {factory,pair,role:factory.createCompletedServiceSeedRole(pair.lifetime,pair.acceptor,h.db)};}
function accept(x,pair=x.pair){return x.factory.assertCompletedServiceSeedRole(x.role,pair.lifetime,pair.acceptor);}
function use(x){return x.role.assertExactServiceSeedInJointSession();}
function code(name){return e=>e?.code===name;}
function withCorruption(h,operation){
 h.db.exec('ROLLBACK; PRAGMA query_only=OFF; PRAGMA foreign_keys=OFF; SAVEPOINT corrupt_seed');
 try{
  const triggers=h.db.prepare("SELECT name FROM main.sqlite_schema WHERE type='trigger' AND tbl_name='platform_service_principals'").all();
  for(const {name}of triggers)h.db.exec('DROP TRIGGER "'+name.replaceAll('"','""')+'"');
  h.db.exec('PRAGMA ignore_check_constraints=ON');operation();
 }finally{h.db.exec('ROLLBACK TO corrupt_seed; RELEASE corrupt_seed; PRAGMA ignore_check_constraints=OFF; PRAGMA foreign_keys=ON; PRAGMA query_only=ON; BEGIN');}
}

test('strict source and exact inherited codec: per-session factory inputs contain no seed or arbitrary SQL',()=>{
 execFileSync(process.execPath,['docs/research/.stage-05-service-seed-owner-render-20260922.mjs','--check']);
 const program=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(program).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 const iface=name=>ast.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text===name);
 assert.deepEqual(iface('CompletedServiceSeedConstructionCandidate').members.map(n=>n.parameters.map(p=>p.name.getText(ast))),[['lifetime','acceptor','raw'],['role','lifetime','acceptor']]);
 assert.deepEqual(iface('CompletedServiceSeedRoleCandidate').members.map(n=>[n.name.getText(ast),n.parameters.length,n.type.getText(ast)]),[['assertExactServiceSeedInJointSession',0,'void']]);
 assert.deepEqual(iface('CompletedServiceSeedRecordCandidate').members.map(n=>n.name.getText(ast)),['factory','lifetime','acceptor','expected','statement']);
 const valueImports=ast.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('frame-auth')&&!n.importClause.isTypeOnly);
 assert.deepEqual(valueImports.flatMap(n=>n.importClause.namedBindings.elements.map(e=>e.name.text)),['assertRegistryJointDatabaseSessionLifetimePairActiveV12']);
 const publisher=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='publishCompletedServiceSeedRoleCandidate');
 const identifiers=[];const walk=node=>{if(ts.isIdentifier(node))identifiers.push(node.text);ts.forEachChild(node,walk);};walk(publisher);assert(!identifiers.includes('raw'));
 assert(!/\.exec\(|\.run\(|\.close\(|new ServiceSeedBetter|\.assertJointSession/.test(body));
 assert.equal((body.match(/Reflect\.apply\(serviceSeedPrepareCandidate/g)||[]).length,1);
 assert.equal((body.match(/\.statement\.all\(\)/g)||[]).length,1);
 // This declaration audit is not the complete initializer-only F18 import gate.
});

test('real two-Session complete-parent graph: same seed verifies repeatedly with no mutation',async t=>{
 const h=await graph(t),before=h.db.prepare('SELECT * FROM platform_service_principals').all(),x=create(api,h);
 assert.equal(accept(x),undefined);assert.equal(accept(x),undefined);assert.equal(use(x),undefined);assert.equal(use(x),undefined);
 assert.deepEqual(h.db.prepare('SELECT * FROM platform_service_principals').all(),before);assert.equal(h.db.inTransaction,true);
});
test('initializer-side factory creator authenticates same-owner seed without public getters or coercion',()=>{
 let calls=0;const seed=api.capturePlatformServicePrincipalSeed('service'),revoked=Proxy.revocable(seed,{});revoked.revoke();
 const hostile=new Proxy({}, {get(){calls++;throw Error('get');},getPrototypeOf(){calls++;throw Error('prototype');}});
 for(const value of [null,undefined,'service',{},Object.create(seed),{...seed},new Proxy(seed,{}),revoked.proxy,hostile,{get servicePrincipalId(){calls++;throw Error('get');}},foreignSeed.capturePlatformServicePrincipalSeed('service')])assert.throws(()=>api.createCompletedServiceSeedConstructionCandidate(value),code('INVALID_INPUT'));
 assert.equal(calls,0);assert(Object.isFrozen(api.createCompletedServiceSeedConstructionCandidate(seed)));
});
test('forged or mismatched F04 pairs fail before raw inspection or native preparation',()=>{
 const f=api.createCompletedServiceSeedConstructionCandidate(api.capturePlatformServicePrincipalSeed('x')),p=makePair(),q=makePair();let calls=0;
 const fake={assertJointSessionActive(){calls++;},assertJointSessionLifetimeActive(){calls++;}},raw=new Proxy({}, {get(){calls++;throw Error('raw');},getPrototypeOf(){calls++;throw Error('raw');}});
 for(const [l,a]of [[fake,fake],[p.lifetime,fake],[fake,p.acceptor],[p.lifetime,q.acceptor],[new Proxy(p.lifetime,{}),p.acceptor]])assert.throws(()=>f.createCompletedServiceSeedRole(l,a,raw),TypeError);
 assert.equal(calls,0);
});
test('wrong concrete driver and raw proxies reject locally',()=>{
 const f=api.createCompletedServiceSeedConstructionCandidate(api.capturePlatformServicePrincipalSeed('x')),p=makePair(),node=new DatabaseSync(':memory:'),better=new Better(':memory:');
 try{for(const raw of [node,{},null,new Proxy(better,{})])assert.throws(()=>f.createCompletedServiceSeedRole(p.lifetime,p.acceptor,raw),/native driver/);}finally{node.close();better.close();}
});
test('expected pair and factory remain separate from genuine ACTIVE lifetime proof',async t=>{
 const h=await graph(t),x=create(api,h),y=create(api,h),other=makePair();
 assert.throws(()=>accept(x,other),/expected factory\/session/);assert.throws(()=>accept(x,{lifetime:x.pair.lifetime,acceptor:other.acceptor}),/expected factory\/session/);
 assert.throws(()=>y.factory.assertCompletedServiceSeedRole(x.role,x.pair.lifetime,x.pair.acceptor),/expected factory\/session/);accept(x);
});
test('copied roles and borrowed constructor/assertion/semantic receivers cannot acquire authority',async t=>{
 const h=await graph(t),x=create(api,h),other=x.factory.createCompletedServiceSeedRole(x.pair.lifetime,x.pair.acceptor,h.db);
 for(const role of [{...x.role},new Proxy(x.role,{}),null,{}])assert.throws(()=>x.factory.assertCompletedServiceSeedRole(role,x.pair.lifetime,x.pair.acceptor),/not genuine/);
 assert.throws(()=>Reflect.apply(x.factory.createCompletedServiceSeedRole,{},[x.pair.lifetime,x.pair.acceptor,h.db]),/factory receiver/);
 assert.throws(()=>Reflect.apply(x.factory.assertCompletedServiceSeedRole,{},[x.role,x.pair.lifetime,x.pair.acceptor]),/factory receiver/);
 for(const receiver of [other,{...x.role},new Proxy(x.role,{}),undefined])assert.throws(()=>Reflect.apply(x.role.assertExactServiceSeedInJointSession,receiver,[]));
 use(x);other.assertExactServiceSeedInJointSession();
});
test('invalidation fences constructor/assertion/repeated semantic use before database work',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=create(a,h);accept(x);use(x);const before=[...a.trace];x.pair.invalidator.invalidateJointSession();
 assert.throws(()=>accept(x),/invalidated/);assert.throws(()=>use(x),/invalidated/);assert.throws(()=>x.factory.createCompletedServiceSeedRole(x.pair.lifetime,x.pair.acceptor,h.db),/invalidated/);assert.deepEqual(a.trace,before);
});
test('repeatable assertion has no native read or shadow acceptance state',async t=>{
 const h=await graph(t),a=await evaluate(source,true),x=create(a,h),before=[...a.trace],record=a.completedServiceSeedRolesCandidate.get(x.role);
 for(let i=0;i<5;i++)accept(x);assert.deepEqual(a.trace,before);assert(Object.isFrozen(record));assert.equal(a.completedServiceSeedRolesCandidate.get(x.role),record);
 // Provider assertion-before-ledger ordering is a source gate, not a hidden latch.
 const y=create(a,h);use(y);
});
test('prepare faults preserve exact identity; post-prepare invalidation prevents returned role',async t=>{
 const h=await graph(t);
 for(const where of ['prepare:before','prepare:after']){const a=await evaluate(source,true),error=Object.freeze({where});a.setCut(where,error);assert.throws(()=>create(a,h),e=>e===error);assert(!a.trace.includes('read:before'));}
 const a=await evaluate(source,true),p=makePair();a.setEvent(where=>{if(where==='prepare:after')p.invalidator.invalidateJointSession();});assert.throws(()=>create(a,h,p),/invalidated/);assert(!a.trace.includes('read:before'));
});
test('native read failures, including falsy throws, remain exact and do not close the provider session',async t=>{
 const h=await graph(t);
 for(const error of [Object.freeze({readFailure:true}),undefined,null,false,0,'']){const a=await evaluate(source,true),x=create(a,h);a.setCut('read:before',error);let threw=false,caught;try{use(x);}catch(e){threw=true;caught=e;}assert.equal(threw,true);assert.equal(caught,error);assert.equal(h.db.open,true);assert.equal(h.db.inTransaction,true);accept(x);}
});
test('real native same-owner read distinguishes exact mismatch from missing/multiple/malformed seed',async t=>{
 const h=await graph(t),x=create(api,h),different=create(api,h,makePair(),h.c.servicePrincipalId+' ');
 assert.throws(()=>use(different),code('SEED_MISMATCH'));
 withCorruption(h,()=>{
  h.db.exec('DELETE FROM platform_service_principals');assert.throws(()=>use(x),code('CORRUPT_STORED_SEED'));
  h.db.prepare('INSERT INTO platform_service_principals(service_principal_id) VALUES (?)').run(h.c.servicePrincipalId);
  h.db.prepare('INSERT INTO platform_service_principals(service_principal_id) VALUES (?)').run('another');assert.throws(()=>use(x),code('CORRUPT_STORED_SEED'));
  h.db.exec("DELETE FROM platform_service_principals; INSERT INTO platform_service_principals(service_principal_id) VALUES(CAST(x'C328' AS TEXT))");assert.throws(()=>use(x),code('CORRUPT_STORED_SEED'));
 });use(x);assert.deepEqual(h.db.prepare('PRAGMA foreign_key_check').all(),[]);
});
test('native owner preserves BOM, whitespace, normalization forms and the exact 1024-byte limit',async t=>{
 const h=await graph(t);
 withCorruption(h,()=>{
  for(const spelling of ['\uFEFFid',' \tservice\n','\u00e9','e\u0301','x'.repeat(1024)]){
   h.db.exec('DELETE FROM platform_service_principals');h.db.prepare('INSERT INTO platform_service_principals(service_principal_id) VALUES (?)').run(spelling);
   const x=create(api,h,makePair(),spelling);use(x);
   assert.throws(()=>use(create(api,h,makePair(),spelling==='\u00e9'?'e\u0301':'different')),code('SEED_MISMATCH'));
  }
 });use(create(api,h));
});
test('executed mutants expose missing exact comparison, expected pair and use-time R check',async t=>{
 const h=await graph(t);
 const variants=[
  [source.replace('  if (!equalBytes(storedBytes, expected.bytes)) throw seedMismatch();',''),a=>use(create(a,h,makePair(),'wrong'))],
  [source.replace('record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor','record.factory!==factory'),a=>accept(create(a,h),makePair())],
  [source.replace('  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);',''),a=>{const x=create(a,h);x.pair.invalidator.invalidateJointSession();use(x);}],
 ];
 for(const [mutant,probe]of variants){assert.notEqual(mutant,source);const a=await evaluate(mutant);assert.throws(()=>assert.throws(()=>probe(a)),e=>e.code==='ERR_ASSERTION');}
});
