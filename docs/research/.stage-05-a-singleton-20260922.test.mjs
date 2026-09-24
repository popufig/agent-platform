import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {parseCanonicalFinalV12ModelProfile} from '../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',path=root+'.stage-05-a-singleton-draft-20260922.ts',source=readFileSync(path,'utf8');
let serial=0;
async function evaluate(text=source){
 text=text.replace("'../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts'",JSON.stringify(pathToFileURL(resolve('skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts')).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {A_STATE_SQL_CANDIDATE,A_STATE_KEYS_CANDIDATE,A_MODEL_SQL_CANDIDATE,A_MODEL_KEYS_CANDIDATE,AStoredCorruptionCandidate,assertCompletedASingletonModelRowsCandidate,aBytesCandidate};\n// '+serial++).toString('base64'));
}
const api=await evaluate();
async function graph(t,driver='better-sqlite3'){
 const h=await createRealSessionGraphV12(t,driver,1,2);
 t.after(()=>{if(driver==='better-sqlite3'?h.db.open:h.db.isOpen){if(driver==='better-sqlite3'?h.db.inTransaction:h.db.isTransaction)h.db.exec('ROLLBACK');h.db.close();}});return h;
}
function read(h,sql){const s=h.db.prepare(sql);if('safeIntegers'in s)s.safeIntegers(true);else s.setReadBigInts(true);return s.all();}
function rows(h){return [read(h,api.A_STATE_SQL_CANDIDATE),read(h,api.A_MODEL_SQL_CANDIDATE)];}
function check(pair,a=api){return a.assertCompletedASingletonModelRowsCandidate(...pair);}
function change(pair,table,column,value,kind){const copy=pair.map(rs=>rs.map(r=>({...r})));copy[table][0][column+'_value']=value;if(kind!==undefined)copy[table][0][column+'_storage']=kind;return copy;}
function nativeFault(h,action){
 h.db.exec('PRAGMA foreign_keys=OFF; SAVEPOINT a_singleton_fault');
 try{
  for(const r of h.all("SELECT name FROM sqlite_schema WHERE type='trigger' AND tbl_name IN ('platform_authority_state','platform_authority_state_model_profile')"))h.db.exec('DROP TRIGGER "'+r.name+'"');
  h.db.exec('PRAGMA ignore_check_constraints=ON');action();
 }finally{h.db.exec('ROLLBACK TO a_singleton_fault; RELEASE a_singleton_fault; PRAGMA ignore_check_constraints=OFF; PRAGMA foreign_keys=ON');}
}
test('private fixed 10/15-column projections, exact renderer, sole canonical parser and strict types',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-singleton-render-20260922.mjs','--check']);
 assert.equal(api.A_STATE_KEYS_CANDIDATE.length,20);assert.equal(api.A_MODEL_KEYS_CANDIDATE.length,30);
 for(const sql of [api.A_STATE_SQL_CANDIDATE,api.A_MODEL_SQL_CANDIDATE])assert(!/\bWHERE\b|\bLIMIT\b|\bJOIN\b|\bCOUNT\b/.test(sql));
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);
 assert(!sf.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 assert(!/\.exec\(|\.prepare\(|\.run\(|\.close\(|process\.env|loadCanonicalFinal|new URL|createHash/.test(source));
 const imports=sf.statements.filter(ts.isImportDeclaration);assert.deepEqual(imports.map(n=>n.moduleSpecifier.text),['node:util','../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts']);
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': real complete two-Session singleton/model parents, lossless and zero mutation',async t=>{
  const h=await graph(t,driver),pair=rows(h);assert.equal(check(pair),undefined);assert.deepEqual(rows(h),pair);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 });
 test(driver+': FK-clean noncanonical model bytes and wrong duplicate content are rejected',async t=>{
  const h=await graph(t,driver);
  nativeFault(h,()=>{h.db.prepare('UPDATE platform_authority_state_model_profile SET canonical_model_profile_bytes=?').run(Buffer.concat([h.model.canonicalBytes,Buffer.from(' ')]));assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.exec("UPDATE platform_authority_state_model_profile SET model_id='different-model'");assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': malformed original TEXT and negative native state are rejected before coercion',async t=>{
  const h=await graph(t,driver);
  nativeFault(h,()=>{h.db.exec("UPDATE platform_authority_state_model_profile SET created_trace_id=CAST(x'C328' AS TEXT)");assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.exec('UPDATE platform_authority_state SET deployment_epoch=0');assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': cardinality cannot be hidden by singleton selector or first-row read',async t=>{
  const h=await graph(t,driver);
  nativeFault(h,()=>{h.db.exec('DELETE FROM platform_authority_state');assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.exec('DELETE FROM platform_authority_state_model_profile');assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.exec('INSERT INTO platform_authority_state SELECT 2,deployment_epoch,model_profile_digest,active_sandbox_profile_id,active_sandbox_profile_digest,active_binding_id,active_binding_digest,active_binding_publication_epoch,next_binding_publication_epoch,updated_at_ms FROM platform_authority_state');assert.equal(rows(h)[0].length,2);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': local row shape cannot substitute for exact structural service/profile FK prerequisites',async t=>{
  const h=await graph(t,driver);
  nativeFault(h,()=>{h.db.exec("UPDATE platform_authority_state_model_profile SET created_by_service_principal_id='absent-service'");check(rows(h));assert(h.all('PRAGMA foreign_key_check').some(r=>r.table==='platform_authority_state_model_profile'));});
  nativeFault(h,()=>{h.db.prepare('UPDATE platform_authority_state SET active_sandbox_profile_id=?,active_sandbox_profile_digest=?').run('sbp_'+'b'.repeat(64),'b'.repeat(64));check(rows(h));assert(h.all('PRAGMA foreign_key_check').some(r=>r.table==='platform_authority_state'));});assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 });
}
test('all ten canonical duplicated model fields and singleton model edge have independent negative controls',async t=>{
 const pair=rows(await graph(t));
 const changes={model_profile_digest:Buffer.from('0'.repeat(64)),provider:Buffer.from('bad'),api:Buffer.from('bad'),base_url:Buffer.from('https://other.example/'),model_id:Buffer.from('other'),effort:Buffer.from('low'),reasoning:0n,input_kind:Buffer.from('bad'),context_window:399999n,max_tokens:127999n};
 for(const [c,v]of Object.entries(changes))assert.throws(()=>check(change(pair,1,c,v)),api.AStoredCorruptionCandidate,c);
 assert.throws(()=>check(change(pair,0,'model_profile_digest',Buffer.from('0'.repeat(64)))),api.AStoredCorruptionCandidate);
});
test('all 25 storage tags checked, signed-64 remains bigint, and no safe-integer truncation',async t=>{
 const pair=rows(await graph(t));
 for(let i=0;i<2;i++)for(const c of Object.keys(pair[i][0]).filter(k=>k.endsWith('_storage')).map(k=>k.slice(0,-8))){
  const kind=pair[i][0][c+'_storage']==='null'?'real':'null';assert.throws(()=>check(change(pair,i,c,kind==='null'?null:1.5,kind)),api.AStoredCorruptionCandidate,c);
 }
 for(const v of [1,Number.MAX_SAFE_INTEGER,1n<<63n,-(1n<<63n)-1n])assert.throws(()=>check(change(pair,0,'deployment_epoch',v)),/lossless/);
 check(change(pair,0,'deployment_epoch',(1n<<63n)-1n));check(change(pair,1,'created_at_ms',(1n<<63n)-1n));
});
test('singleton shape, immutable profile formula, pointer null partition and exact positive counter relation',async t=>{
 const pair=rows(await graph(t));
 for(const [c,v]of Object.entries({singleton:2n,deployment_epoch:0n,updated_at_ms:-1n,next_binding_publication_epoch:0n,active_sandbox_profile_id:Buffer.from('sbp_'+'0'.repeat(64)),active_sandbox_profile_digest:Buffer.from('X'.repeat(64))}))assert.throws(()=>check(change(pair,0,c,v)),api.AStoredCorruptionCandidate,c);
 let active=change(pair,0,'active_binding_id',Buffer.from('bdg_'+'a'.repeat(64)),'text');assert.throws(()=>check(active),api.AStoredCorruptionCandidate);
 active=change(active,0,'active_binding_digest',Buffer.from('sha256:'+'a'.repeat(64)),'text');assert.throws(()=>check(active),api.AStoredCorruptionCandidate);
 active=change(active,0,'active_binding_publication_epoch',1n,'integer');assert.throws(()=>check(active),api.AStoredCorruptionCandidate);
 active=change(active,0,'next_binding_publication_epoch',2n);check(active);
 assert.throws(()=>check(change(active,0,'active_binding_id',Buffer.from('bdg_'+'b'.repeat(64)))),api.AStoredCorruptionCandidate);
 assert.throws(()=>check(change(pair,0,'active_binding_id',Buffer.from('not-null'))),/native null/);
 assert.throws(()=>check([pair[0],[pair[1][0],pair[1][0]]]),api.AStoredCorruptionCandidate);
});
test('attribution preserves BOM and non-Registry strings without normalization, malformed UTF-8/NUL/oversize reject',async t=>{
 const pair=rows(await graph(t));
 for(const c of ['created_by_service_principal_id','created_trace_id','created_reason']){
  for(const v of ['seed','\uFEFFtrace','é','e\u0301','a'.repeat(1024)])check(change(pair,1,c,Buffer.from(v)));
  for(const v of [Buffer.alloc(0),Buffer.from([0xc3,0x28]),Buffer.from('trace\0tail'),Buffer.alloc(1025,97)] )assert.throws(()=>check(change(pair,1,c,v)),api.AStoredCorruptionCandidate);
 }
});
test('plain own-data projections, fixed owned bytes and proxies reject without getters/traps',async t=>{
 const pair=rows(await graph(t));let calls=0;
 const proxy=new Proxy(pair[1][0],{get(){calls++;throw 1;},ownKeys(){calls++;throw 2;},getPrototypeOf(){calls++;throw 3;}});
 assert.throws(()=>check([pair[0],[proxy]]),/native row/);assert.equal(calls,0);
 const accessor={...pair[1][0]};Object.defineProperty(accessor,'provider_value',{enumerable:true,get(){calls++;throw 4;}});assert.throws(()=>check([pair[0],[accessor]]),/accessor/);assert.equal(calls,0);
 const reverse=Object.fromEntries(Object.entries(pair[1][0]).reverse());assert.throws(()=>check([pair[0],[reverse]]),/columns/);
 const bytes=Buffer.from('valid'),copy=api.aBytesCandidate(bytes,10);bytes.fill(0);assert.equal(Buffer.from(copy).toString(),'valid');
 for(const v of [new Uint8Array(new SharedArrayBuffer(8)),new Uint8Array(new ArrayBuffer(8,{maxByteLength:16})),new Proxy(Buffer.from('x'),{get(){calls++;throw 5;}})])assert.throws(()=>api.aBytesCandidate(v,10),TypeError);assert.equal(calls,0);
});
test('expected canonical corruption is classified but unexpected codec failure retains exact identity',async t=>{
 const pair=rows(await graph(t));
 assert.throws(()=>check(change(pair,1,'canonical_model_profile_bytes',Buffer.from('{}'))),api.AStoredCorruptionCandidate);
 const injected=await evaluate(source.replace('canonical=parseCanonicalFinalV12ModelProfile(retained);','throw 0;'));
 assert.throws(()=>check(pair,injected),e=>Object.is(e,0));
});
test('explicit noncoverage: internally consistent foreign model and counters need later source/history predicates',async t=>{
 const pair=rows(await graph(t));
 const canonical=Buffer.from(pair[1][0].canonical_model_profile_bytes_value).toString('utf8');
 const foreign=parseCanonicalFinalV12ModelProfile(Buffer.from(canonical.replace('gpt-5.6-sol','different-deployment-model')));
 let changed=change(pair,1,'canonical_model_profile_bytes',foreign.canonicalBytes);
 changed=change(changed,1,'model_id',Buffer.from(foreign.source.modelId));
 changed=change(changed,1,'model_profile_digest',Buffer.from(foreign.profileDigest));
 changed=change(changed,0,'model_profile_digest',Buffer.from(foreign.profileDigest));
 assert.equal(check(changed),undefined);
 assert.equal(check(change(pair,0,'next_binding_publication_epoch',7n)),undefined);
 assert.equal(check(change(pair,0,'deployment_epoch',7n)),undefined);
 // Passing here deliberately cannot be credited as deployment-source equality,
 // binding publication-counter exactness or a retained restore-chain proof.
});
test('executed comparison-removal and cardinality mutants are killed by corresponding controls',async t=>{
 const pair=rows(await graph(t));
 const cases=[
  ["if(aTextCandidate(model,'model_profile_digest',64)!==canonical.profileDigest)aCorruptCandidate();",change(pair,1,'model_profile_digest',Buffer.from('0'.repeat(64)))],
  ["if(aTextCandidate(model,'provider',3)!==canonical.source.provider)aCorruptCandidate();",change(pair,1,'provider',Buffer.from('bad'))],
  ["if(aTextCandidate(model,'api',16)!==canonical.source.api)aCorruptCandidate();",change(pair,1,'api',Buffer.from('bad'))],
  ["if(aTextCandidate(model,'base_url',2048)!==canonical.source.baseUrl)aCorruptCandidate();",change(pair,1,'base_url',Buffer.from('https://other.example/'))],
  ["if(aTextCandidate(model,'model_id',256)!==canonical.source.modelId)aCorruptCandidate();",change(pair,1,'model_id',Buffer.from('other'))],
  ["if(aTextCandidate(model,'effort',6)!==canonical.source.effort)aCorruptCandidate();",change(pair,1,'effort',Buffer.from('low'))],
  ["if(aIntegerCandidate(model,'reasoning',0n)!==1n)aCorruptCandidate();",change(pair,1,'reasoning',0n)],
  ["if(aTextCandidate(model,'input_kind',4)!=='text')aCorruptCandidate();",change(pair,1,'input_kind',Buffer.from('bad'))],
  ["if(aIntegerCandidate(model,'context_window',0n)!==400000n)aCorruptCandidate();",change(pair,1,'context_window',0n)],
  ["if(aIntegerCandidate(model,'max_tokens',0n)!==128000n)aCorruptCandidate();",change(pair,1,'max_tokens',0n)],
  ["if(aTextCandidate(state,'model_profile_digest',64)!==canonical.profileDigest)aCorruptCandidate();",change(pair,0,'model_profile_digest',Buffer.from('0'.repeat(64)))],
  ['if(stateRows.length!==1||modelRows.length!==1)aCorruptCandidate();',[pair[0],[pair[1][0],pair[1][0]]]],
 ];
 for(const [needle,damaged]of cases){assert.equal(source.split(needle).length,2);assert.throws(()=>check(damaged),api.AStoredCorruptionCandidate);const mutant=await evaluate(source.replace(needle,';'));assert.equal(check(damaged,mutant),undefined);}
});
