import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';
import { readFileSync,mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-native-metadata-draft-20260921.ts',source=readFileSync(path,'utf8');
const js=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const api=await import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { JOINT_NATIVE_METADATA_SQL, assertJointNativeMetadataCandidate };').toString('base64'));
const check=api.assertJointNativeMetadataCandidate;
const names=['databases','queryOnly','busyTimeout','foreignKeys','recursiveTriggers','ignoreChecks','deferForeignKeys','trustedSchema','journalMode','synchronous'];
function observations(){return {databases:[{seq:0n,name:'main',file:'/diagnostic.sqlite'}],queryOnly:[{query_only:1n}],busyTimeout:[{timeout:0n}],foreignKeys:[{foreign_keys:1n}],recursiveTriggers:[{recursive_triggers:1n}],ignoreChecks:[{ignore_check_constraints:0n}],deferForeignKeys:[{defer_foreign_keys:0n}],trustedSchema:[{trusted_schema:0n}],journalMode:[{journal_mode:'wal'}],synchronous:[{synchronous:2n}]};}
test('literal metadata-only statements and strict private body typecheck',()=>{
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 assert.equal(api.JOINT_NATIVE_METADATA_SQL.length,10);assert(api.JOINT_NATIVE_METADATA_SQL.every(s=>/^PRAGMA [a-z_]+$/.test(s)));
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 check(observations());
});
test('every policy field independently rejects wrong value or loss of native bigint representation',()=>{
 for(const key of names.slice(1)){
  const o=observations(),field=Object.keys(o[key][0])[0];o[key][0][field]=key==='journalMode'?'delete':99n;assert.throws(()=>check(o),TypeError);
  if(key!=='journalMode'){const copy=observations();copy[key][0][field]=Number(copy[key][0][field]);assert.throws(()=>check(copy),TypeError);}
 }
 for(const patch of [{seq:1n},{seq:0},{name:'temp'},{file:''},{file:'a\0b'}]){const o=observations();Object.assign(o.databases[0],patch);assert.throws(()=>check(o),TypeError);}
});
test('missing/duplicate rows, extra attachments and projection accessors are not coerced',()=>{
 for(const key of names)for(const rows of [[],[...observations()[key],...observations()[key]]]){const o=observations();o[key]=rows;assert.throws(()=>check(o),TypeError);}
 let traps=0;const o=observations();Object.defineProperty(o.queryOnly[0],'query_only',{enumerable:true,get(){traps++;return 1n;}});assert.throws(()=>check(o),TypeError);
 const p=new Proxy(observations(),{get(){traps++;throw Error('trap');}});assert.throws(()=>check(p),TypeError);assert.equal(traps,0);
});
test('matching fabricated observations explicitly do not authenticate native readonly, a file or F04',()=>{
 // This success is intentional: the private predicate is only one native gate
 // component, and must never be exposed as a supplied admission certificate.
 check(observations());
 const identifiers=[];function visit(node){if(ts.isIdentifier(node))identifiers.push(node.text);ts.forEachChild(node,visit);}
 visit(ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true));
 assert(!identifiers.some(name=>/^(?:isOpen|readonly|Lifetime|jointSessionLifetimeRecordsV12)$/.test(name)));
});
for(const driver of ['node:sqlite','better-sqlite3'])test(driver+': fixed real native metadata policy controls',async t=>{
 const directory=mkdtempSync(join(tmpdir(),'stage5-metadata-body-')),file=join(directory,'diagnostic.sqlite');
 const writer=new DatabaseSync(file);try{writer.exec('PRAGMA journal_mode=WAL; CREATE TABLE diagnostic_sentinel(value INTEGER) STRICT; INSERT INTO diagnostic_sentinel VALUES(1)');}finally{writer.close();}
 function open(readOnly=true){return driver==='node:sqlite'?new DatabaseSync(file,{readOnly,timeout:0,allowExtension:false,enableDoubleQuotedStringLiterals:false}):new Better(file,{readonly:readOnly,fileMustExist:true,timeout:0});}
 function configure(db){db.exec('PRAGMA query_only=ON; PRAGMA busy_timeout=0; PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; PRAGMA trusted_schema=OFF; PRAGMA synchronous=FULL');}
 function read(db){return Object.fromEntries(api.JOINT_NATIVE_METADATA_SQL.map((sql,i)=>{const q=db.prepare(sql);if('setReadBigInts'in q)q.setReadBigInts(true);else q.safeIntegers(true);return[names[i],q.all()];}));}
 const db=open();try{
  configure(db);db.exec('BEGIN');
  await t.test('all ten actual projections pass without a business-row read or mutation',()=>{
   const before=db.prepare('SELECT total_changes() AS n').get().n;check(read(db));assert.equal(db.prepare('SELECT total_changes() AS n').get().n,before);
  });
  await t.test('query-only and timeout weakening are independently rejected',()=>{
   db.exec('PRAGMA query_only=OFF');assert.throws(()=>check(read(db)),/query_only/);db.exec('PRAGMA query_only=ON');
   db.exec('PRAGMA busy_timeout=5000');assert.throws(()=>check(read(db)),/busy_timeout/);db.exec('PRAGMA busy_timeout=0');check(read(db));
  });
  await t.test('query-only does not prevent ATTACH, but database_list rejects the additional target',()=>{
   db.exec("ATTACH DATABASE ':memory:' AS diagnostic_extra");assert.throws(()=>check(read(db)),/exactly one row/);
   db.exec('DETACH DATABASE diagnostic_extra');check(read(db));
  });
  db.exec('ROLLBACK');
  await t.test('each remaining configurable flag fails the fixed predicate then restores',()=>{
   for(const [setting,bad,good,reason]of [['foreign_keys','OFF','ON',/foreign_keys/],['recursive_triggers','OFF','ON',/recursive_triggers/],['ignore_check_constraints','ON','OFF',/CHECK/],['defer_foreign_keys','ON','OFF',/deferral/],['trusted_schema','ON','OFF',/trusted_schema/],['synchronous','OFF','FULL',/synchronous/]]){
    db.exec('PRAGMA '+setting+'='+bad);assert.throws(()=>check(read(db)),reason);db.exec('PRAGMA '+setting+'='+good);check(read(db));
   }
  });
 }finally{if(driver==='node:sqlite'?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();}
 await t.test('writable plus query-only passes metadata, proving separate opener-readonly evidence is still required',()=>{
  const writable=open(false);try{configure(writable);writable.exec('BEGIN');check(read(writable));writable.exec('ROLLBACK');}finally{writable.close();}
 });
 t.diagnostic(JSON.stringify({driver,directory,scope:'native policy predicate only; not full admission/authentication or platform graph'}));
});
