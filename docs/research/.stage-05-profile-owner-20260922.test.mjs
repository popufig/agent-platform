import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import * as R from './.stage-05-frame-auth-literal-draft-20260921.ts';
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript'),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const root='docs/research/',path=root+'.stage-05-profile-owner-draft-20260922.ts',source=readFileSync(path,'utf8'),body=readFileSync(root+'.stage-05-profile-owner-body-20260922.ts','utf8');
const columns=['sandbox_profile_id','sandbox_profile_digest','adapter_kind','configured_image_reference','base_image_digest','resource_limits_digest','network_policy_digest','guest_contract_digest','canonical_profile_bytes','created_by_service_principal_id','created_trace_id','created_reason','created_at_ms'];
let serial=0;
async function evaluate(text=source,instrument=false){
 if(instrument)text=text.replace('const profilePrepareCandidate=ProfileBetterCandidate.prototype.prepare;',`
 const trace=[];let cut=null;let event=()=>{};
 function hit(where){trace.push(where);event(where);if(cut?.where===where)throw cut.error;}
 const profilePrepareCandidate=function(sql){hit('prepare:before');const s=Reflect.apply(ProfileBetterCandidate.prototype.prepare,this,[sql]);hit('prepare:after');const integers=s.safeIntegers,all=s.all;s.safeIntegers=function(v){hit('integers:before');const r=Reflect.apply(integers,this,[v]);hit('integers:after');return r;};s.all=function(){hit('read:before');const r=Reflect.apply(all,this,[]);hit('read:after');return r;};return s;};
 export {trace};export function setCut(where,error){cut={where,error};}export function setEvent(fn){event=fn;}
 `);
 text=text.replaceAll("'./.stage-05-frame-auth-literal-draft-20260921.ts'",JSON.stringify(pathToFileURL(resolve(root+'.stage-05-frame-auth-literal-draft-20260921.ts')).href)).replaceAll('import.meta.url',JSON.stringify(pathToFileURL(resolve(path)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {PROFILE_ALL_SQL_CANDIDATE,PROFILE_PROJECTION_KEYS_CANDIDATE,ProfileStoredCorruptionCandidate,assertCompletedProfileRowsCandidate,profileNativeBytesCandidate,completedProfileRecordsCandidate};\n// '+serial++).toString('base64'));
}
const api=await evaluate(),pair=()=>R.createRegistryJointDatabaseSessionLifetimePairV12();
async function graph(t,driver='better-sqlite3'){const h=await createRealSessionGraphV12(t,driver,1,2);t.after(()=>{if(driver==='better-sqlite3'?h.db.open:h.db.isOpen){if(driver==='better-sqlite3'?h.db.inTransaction:h.db.isTransaction)h.db.exec('ROLLBACK');h.db.close();}});return h;}
function rows(h,a=api){const s=h.db.prepare(a.PROFILE_ALL_SQL_CANDIDATE);if('safeIntegers'in s)s.safeIntegers(true);else s.setReadBigInts(true);return s.all();}
function create(a,h,p=pair()){const factory=a.createCompletedProfileConstructionCandidate();return {factory,pair:p,role:factory.createCompletedProfileRole(p.lifetime,p.acceptor,h.db)};}
function accept(x,p=x.pair){return x.factory.assertCompletedProfileRole(x.role,p.lifetime,p.acceptor);}
function use(x){return x.role.assertCompletedProfileInJointSession();}
function corrupt(h,action){h.db.exec('PRAGMA foreign_keys=OFF; SAVEPOINT profile_fault');try{h.db.exec('DROP TRIGGER platform_sandbox_profile_immutable; DROP TRIGGER platform_sandbox_profile_retained; DROP TRIGGER platform_sandbox_profile_singleton_birth; PRAGMA ignore_check_constraints=ON');action();}finally{h.db.exec('ROLLBACK TO profile_fault; RELEASE profile_fault; PRAGMA ignore_check_constraints=OFF; PRAGMA foreign_keys=ON');}}
function patchRow(row,changes){const r={...row,...changes};return r;}

test('exact codec predecessor, 13/26 fixed projection and concrete owner source/types',()=>{
 execFileSync(process.execPath,[root+'.stage-05-profile-owner-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync('skeleton/runtime/src/platform/sandbox-profile-v1.ts','utf8')));
 assert.deepEqual(api.PROFILE_PROJECTION_KEYS_CANDIDATE,columns.flatMap(c=>[c+'_storage',c+'_value']));assert(!/\bWHERE\b|\bLIMIT\b|\bJOIN\b|\bCOUNT\b/.test(api.PROFILE_ALL_SQL_CANDIDATE));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true),publisher=sf.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text==='publishCompletedProfileCandidate'),ids=[];function walk(n){if(ts.isIdentifier(n))ids.push(n.text);ts.forEachChild(n,walk);}walk(publisher);assert(!ids.includes('raw'));
 const record=sf.statements.find(n=>ts.isInterfaceDeclaration(n)&&n.name.text==='CompletedProfileRecordCandidate');assert.deepEqual(record.members.map(n=>n.name.text),['factory','lifetime','acceptor','statement']);
 assert(!/\.exec\(|\.close\(|\.run\(|new ProfileBetter|\.assertJointSession/.test(body));
 const values=sf.statements.filter(ts.isImportDeclaration).filter(n=>n.moduleSpecifier.text.includes('frame-auth')&&!n.importClause.isTypeOnly);assert.deepEqual(values.flatMap(n=>n.importClause.namedBindings.elements.map(e=>e.name.text)),['assertRegistryJointDatabaseSessionLifetimePairActiveV12']);
});
for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': real complete two-Session profile bytes and creator tuple validate without mutation',async t=>{
  const h=await graph(t,driver),before=h.all('SELECT * FROM platform_sandbox_profiles');assert.equal(before.length,1);assert.equal(api.assertCompletedProfileRowsCandidate(rows(h)),undefined);assert.deepEqual(h.all('SELECT * FROM platform_sandbox_profiles'),before);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 });
 test(driver+': noncanonical retained profile bytes pass FK checks but fail exact reconstruction',async t=>{
  const h=await graph(t,driver);corrupt(h,()=>{const original=h.all('SELECT canonical_profile_bytes FROM platform_sandbox_profiles')[0].canonical_profile_bytes;h.db.prepare('UPDATE platform_sandbox_profiles SET canonical_profile_bytes=?').run(Buffer.concat([Buffer.from(original),Buffer.from(' ')]));assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>api.assertCompletedProfileRowsCandidate(rows(h)),api.ProfileStoredCorruptionCandidate);});api.assertCompletedProfileRowsCandidate(rows(h));
 });
 test(driver+': native malformed TEXT attribution and negative time cannot pass local profile validation',async t=>{
  const h=await graph(t,driver);for(const column of ['created_trace_id','created_reason'])corrupt(h,()=>{h.db.exec('UPDATE platform_sandbox_profiles SET '+column+"=CAST(x'C328' AS TEXT)");assert.throws(()=>api.assertCompletedProfileRowsCandidate(rows(h)),api.ProfileStoredCorruptionCandidate);});
  corrupt(h,()=>{h.db.exec('UPDATE platform_sandbox_profiles SET created_at_ms=-1');assert.throws(()=>api.assertCompletedProfileRowsCandidate(rows(h)),api.ProfileStoredCorruptionCandidate);});api.assertCompletedProfileRowsCandidate(rows(h));
 });
 test(driver+': exact singleton cardinality cannot be hidden by a valid selected profile or LIMIT',async t=>{
  const h=await graph(t,driver);corrupt(h,()=>{h.db.exec('DELETE FROM platform_sandbox_profiles');assert.throws(()=>api.assertCompletedProfileRowsCandidate(rows(h)),api.ProfileStoredCorruptionCandidate);});
  corrupt(h,()=>{h.db.exec("INSERT INTO platform_sandbox_profiles SELECT 'other', 'other',adapter_kind,configured_image_reference,base_image_digest,resource_limits_digest,network_policy_digest,guest_contract_digest,canonical_profile_bytes,created_by_service_principal_id,created_trace_id,created_reason,created_at_ms FROM platform_sandbox_profiles");assert.equal(rows(h).length,2);assert.throws(()=>api.assertCompletedProfileRowsCandidate(rows(h)),api.ProfileStoredCorruptionCandidate);});api.assertCompletedProfileRowsCandidate(rows(h));
 });
 test(driver+': service child correlation requires the actual structural FK prerequisite, not local text shape',async t=>{
  const h=await graph(t,driver);const foreignKeys=h.all('PRAGMA foreign_key_list(platform_sandbox_profiles)');assert(foreignKeys.some(r=>r.table==='platform_service_principals'&&r.from==='created_by_service_principal_id'&&r.to==='service_principal_id'));
  corrupt(h,()=>{h.db.prepare('UPDATE platform_sandbox_profiles SET created_by_service_principal_id=?').run('absent-service');assert.equal(api.assertCompletedProfileRowsCandidate(rows(h)),undefined);assert(h.all('PRAGMA foreign_key_check').some(r=>r.table==='platform_sandbox_profiles'));});assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 });
}
test('every independent duplicated canonical column mismatch is detected',async t=>{
 const h=await graph(t),row=rows(h)[0];for(const c of columns.slice(0,8)){const old=Buffer.from(row[c+'_value']).toString(),value=Buffer.from(old[0]==='a'?'b'+old.slice(1):'a'+old.slice(1));assert.throws(()=>api.assertCompletedProfileRowsCandidate([patchRow(row,{[c+'_value']:value})]),api.ProfileStoredCorruptionCandidate,c);}
});
test('all native storage classes are checked and timestamp must remain a lossless signed-64 integer',async t=>{
 const h=await graph(t),row=rows(h)[0];for(const c of columns)assert.throws(()=>api.assertCompletedProfileRowsCandidate([patchRow(row,{[c+'_storage']:'null',[c+'_value']:null})]),api.ProfileStoredCorruptionCandidate,c);
 for(const value of [0,Number.MAX_SAFE_INTEGER,1n<<63n])assert.throws(()=>api.assertCompletedProfileRowsCandidate([patchRow(row,{created_at_ms_value:value})]),/lossless/);
 api.assertCompletedProfileRowsCandidate([patchRow(row,{created_at_ms_value:(1n<<63n)-1n})]);
});
test('native row contract rejects getters, proxies, extra/missing/reordered fields without attacker callbacks',async t=>{
 const h=await graph(t),row=rows(h)[0];let calls=0;const getter={...row};Object.defineProperty(getter,'created_reason_value',{enumerable:true,get(){calls++;throw Error('getter');}});
 const proxy=new Proxy(row,{get(){calls++;throw Error('proxy');},ownKeys(){calls++;throw Error('proxy');}});const missing={...row};delete missing.created_reason_value;
 for(const value of [getter,proxy,{...row,extra:1},missing,Object.fromEntries(Object.entries(row).reverse()),Object.create(row)])assert.throws(()=>api.assertCompletedProfileRowsCandidate([value]),TypeError);assert.equal(calls,0);
});
test('native bytes reject proxy/subclass/shared/resizable views and enforce bounds before copying',async t=>{
 const h=await graph(t),row=rows(h)[0];class Sub extends Uint8Array{}
 for(const value of [new Proxy(Buffer.from('x'),{}),new Sub(1),new Uint8Array(new SharedArrayBuffer(1)),new Uint8Array(new ArrayBuffer(1,{maxByteLength:2}))])assert.throws(()=>api.profileNativeBytesCandidate(value,8192),TypeError);
 for(const value of [Buffer.alloc(0),Buffer.alloc(8193)])assert.throws(()=>api.profileNativeBytesCandidate(value,8192),api.ProfileStoredCorruptionCandidate);
 const mutable=Buffer.from('abc'),owned=api.profileNativeBytesCandidate(mutable,3);mutable.fill(0);assert.equal(Buffer.from(owned).toString(),'abc');
 assert.throws(()=>api.assertCompletedProfileRowsCandidate([patchRow(row,{canonical_profile_bytes_value:Buffer.from([0xef,0xbb,0xbf,0x7b,0x7d])})]),api.ProfileStoredCorruptionCandidate);
});
test('attribution preserves non-Registry bounded spellings and valid BOM/normalization forms',async t=>{
 const h=await graph(t),row=rows(h)[0];for(const spelling of ['seed',' \twhy\n','\uFEFFreason','\u00e9','e\u0301','x'.repeat(1024)])for(const c of ['created_trace_id','created_reason'])api.assertCompletedProfileRowsCandidate([patchRow(row,{[c+'_value']:Buffer.from(spelling)})]);
 for(const c of ['created_by_service_principal_id','created_trace_id','created_reason'])for(const spelling of ['', 'x\0y','x'.repeat(1025)])assert.throws(()=>api.assertCompletedProfileRowsCandidate([patchRow(row,{[c+'_value']:Buffer.from(spelling)})]),api.ProfileStoredCorruptionCandidate);
});
test('genuine completed role is repeatable, read-only and fenced after shared invalidation',async t=>{
 const h=await graph(t);h.db.exec('PRAGMA query_only=ON; BEGIN');const a=await evaluate(source,true),x=create(a,h);assert.equal(accept(x),undefined);assert.equal(use(x),undefined);assert.equal(use(x),undefined);const trace=[...a.trace];x.pair.invalidator.invalidateJointSession();assert.throws(()=>accept(x),/invalidated/);assert.throws(()=>use(x),/invalidated/);assert.throws(()=>x.factory.createCompletedProfileRole(x.pair.lifetime,x.pair.acceptor,h.db),/invalidated/);assert.deepEqual(a.trace,trace);assert.equal(h.db.inTransaction,true);
});
test('forged F04 inputs reject before raw inspection and foreign genuine pair cannot satisfy expected pair',async t=>{
 const h=await graph(t),f=api.createCompletedProfileConstructionCandidate();let calls=0;const fake={assertJointSessionActive(){calls++;},assertJointSessionLifetimeActive(){calls++;}},raw=new Proxy({},{get(){calls++;throw Error('raw');},getPrototypeOf(){calls++;throw Error('raw');}});assert.throws(()=>f.createCompletedProfileRole(fake,fake,raw),TypeError);assert.equal(calls,0);
 const x=create(api,h),q=pair();assert.throws(()=>accept(x,q),/expected factory\/session/);assert.throws(()=>f.assertCompletedProfileRole(x.role,x.pair.lifetime,x.pair.acceptor),/expected factory\/session/);
});
test('wrong driver, copied/proxy roles and borrowed factory/method receivers reject',async t=>{
 const h=await graph(t),x=create(api,h),node=new DatabaseSync(':memory:');try{for(const raw of [node,{},null,new Proxy(h.db,{})])assert.throws(()=>x.factory.createCompletedProfileRole(x.pair.lifetime,x.pair.acceptor,raw),/native driver/);}finally{node.close();}
 for(const role of [{...x.role},new Proxy(x.role,{}),{}])assert.throws(()=>x.factory.assertCompletedProfileRole(role,x.pair.lifetime,x.pair.acceptor),/not genuine/);
 const other=x.factory.createCompletedProfileRole(x.pair.lifetime,x.pair.acceptor,h.db);assert.throws(()=>Reflect.apply(x.role.assertCompletedProfileInJointSession,other,[]),/method receiver/);assert.throws(()=>Reflect.apply(x.factory.createCompletedProfileRole,{},[x.pair.lifetime,x.pair.acceptor,h.db]),/factory receiver/);use(x);
});
test('each prepare/integer-mode cut preserves exact error and reentrant invalidation prevents publication',async t=>{
 const h=await graph(t);for(const where of ['prepare:before','prepare:after','integers:before','integers:after']){const a=await evaluate(source,true),error=Object.freeze({where});a.setCut(where,error);assert.throws(()=>create(a,h),e=>e===error);assert(!a.trace.includes('read:before'));}
 const a=await evaluate(source,true),p=pair();a.setEvent(where=>{if(where==='integers:after')p.invalidator.invalidateJointSession();});assert.throws(()=>create(a,h,p),/invalidated/);assert(!a.trace.includes('read:before'));
});
test('native read and unexpected codec execution failures are not relabeled stored corruption',async t=>{
 const h=await graph(t);for(const error of [Object.freeze({native:true}),undefined,false]){const a=await evaluate(source,true),x=create(a,h);a.setCut('read:before',error);let threw=false,caught;try{use(x);}catch(e){threw=true;caught=e;}assert(threw);assert.equal(caught,error);assert(h.db.open);}
 const needle='profile=parseCanonicalFinalV12SandboxProfile(bytes);',mutant=source.replace(needle,"throw new Error('codec-execution-fault');");assert.notEqual(mutant,source);const a=await evaluate(mutant),x=create(a,h);assert.throws(()=>use(x),e=>e.message==='codec-execution-fault'&&!(e instanceof a.ProfileStoredCorruptionCandidate));
});
test('executed mutants expose all eight missing duplicated comparisons, skipped canonical bytes and lifetime checks',async t=>{
 const h=await graph(t),row=rows(h)[0],terms=['id!==profile.sandboxProfileId','digest!==profile.sandboxProfileDigest','adapter!==profile.adapterKind','image!==profile.configuredImageReference','base!==profile.baseImageDigest','resource!==profile.resourceLimitsDigest','network!==profile.networkPolicyDigest','guest!==profile.guestContractDigest'];
 for(let i=0;i<terms.length;i++){const mutant=source.replace(terms[i],'false');assert.notEqual(mutant,source);const a=await evaluate(mutant),c=columns[i],old=Buffer.from(row[c+'_value']).toString(),value=Buffer.from(old[0]==='a'?'b'+old.slice(1):'a'+old.slice(1));assert.throws(()=>assert.throws(()=>a.assertCompletedProfileRowsCandidate([patchRow(row,{[c+'_value']:value})])),e=>e.code==='ERR_ASSERTION');}
 const noBytes=source.replace('if (!profile.canonicalProfileBytes.equals(bytes)) {','if (false) {');assert.notEqual(noBytes,source);const a=await evaluate(noBytes);assert.throws(()=>assert.throws(()=>a.assertCompletedProfileRowsCandidate([patchRow(row,{canonical_profile_bytes_value:Buffer.concat([Buffer.from(row.canonical_profile_bytes_value),Buffer.from(' ')])})])),e=>e.code==='ERR_ASSERTION');
 const noLifetime=source.replace('  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);return record;','  return record;');assert.notEqual(noLifetime,source);const b=await evaluate(noLifetime),x=create(b,h);x.pair.invalidator.invalidateJointSession();assert.throws(()=>assert.throws(()=>use(x)),e=>e.code==='ERR_ASSERTION');
});
