import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync,mkdtempSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join,resolve } from 'node:path';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',path=root+'.stage-05-native-prefix-draft-20260921.ts',source=readFileSync(path,'utf8');
async function evaluate(text,names=[]){
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };').toString('base64'));
}
const names=['prepareNodeJointNativePrefixCandidate','prepareBetterJointNativePrefixCandidate','cleanupNodeJointSessionCandidate','cleanupBetterJointSessionCandidate'],api=await evaluate(source,names);
const f04=await evaluate(readFileSync(root+'.stage-05-f04-literal-draft-20260920.ts','utf8'));
const mechanical=await evaluate(readFileSync(root+'.stage-05-mechanical-outcome-draft-20260921.ts','utf8'),['freezeJointMechanicalOutcomeCandidate']);
const policy=['query_only=ON','busy_timeout=0','foreign_keys=ON','recursive_triggers=ON','ignore_check_constraints=OFF','defer_foreign_keys=OFF','trusted_schema=OFF','synchronous=FULL'].map(x=>'PRAGMA '+x);
const metadata=['database_list','query_only','busy_timeout','foreign_keys','recursive_triggers','ignore_check_constraints','defer_foreign_keys','trusted_schema','journal_mode','synchronous'].map(x=>'PRAGMA '+x);
const directory=mkdtempSync(join(tmpdir(),'stage5-native-prefix-')),file=join(directory,'sentinel.sqlite');
const seed=new DatabaseSync(file);try{seed.exec('PRAGMA journal_mode=WAL; CREATE TABLE diagnostic_sentinel(value INTEGER) STRICT; INSERT INTO diagnostic_sentinel VALUES(1)');}finally{seed.close();}
const state=(raw,invalidator)=>({raw,invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false});
function caught(fn){try{fn();return {failed:false,error:undefined};}catch(error){return {failed:true,error};}}
function open(driver){return driver==='Node'?new DatabaseSync(file,{readOnly:true,timeout:0,allowExtension:false,enableDoubleQuotedStringLiterals:false}):new Better(file,{readonly:true,fileMustExist:true,timeout:0});}
const isOpen=(driver,db)=>driver==='Node'?db.isOpen:db.open;
const isTransaction=(driver,db)=>driver==='Node'?db.isTransaction:db.inTransaction;
function observe(driver,db,pair,s,fault){
 const trace=[],exec=db.exec,prepare=db.prepare,close=db.close;
 const hit=(stage,sql)=>{if(fault?.stage===stage&&fault.sql===sql)throw fault.error;};
 db.exec=function(sql){
  trace.push(['exec',sql]);if(sql==='ROLLBACK'){assert(s.endAttempted);assert.throws(()=>pair.lifetime.assertJointSessionActive());}
  hit('beforeExec',sql);const result=Reflect.apply(exec,this,[sql]);hit('afterExec',sql);return result;
 };
 db.prepare=function(sql){
  trace.push(['prepare',sql]);hit('prepare',sql);const stmt=Reflect.apply(prepare,this,[sql]);
  const mode=driver==='Node'?'setReadBigInts':'safeIntegers',set=stmt[mode],all=stmt.all;
  stmt[mode]=function(value){trace.push(['integer',sql]);assert.equal(value,true);hit('integer',sql);return Reflect.apply(set,this,[value]);};
  stmt.all=function(){trace.push(['all',sql]);hit('all',sql);return Reflect.apply(all,this,[]);};return stmt;
 };
 db.close=function(){trace.push(['close']);assert(s.closeAttempted);assert.throws(()=>pair.lifetime.assertJointSessionActive());return Reflect.apply(close,this,[]);};
 return trace;
}
test('full composed private source typechecks and prefix SQL stays exactly within native policy/metadata',()=>{
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,esModuleInterop:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 for(const driver of ['Node','Better']){
  const fn=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name.text===`prepare${driver}JointNativePrefixCandidate`),execs=[],prepares=[];
  function visit(n){if(ts.isCallExpression(n)&&ts.isPropertyAccessExpression(n.expression)&&n.expression.expression.getText(ast)==='raw'){
   if(n.expression.name.text==='exec')execs.push(n.arguments[0].text);if(n.expression.name.text==='prepare')prepares.push(n.arguments[0].text);
  }ts.forEachChild(n,visit);}visit(fn);assert.deepEqual(execs,policy);assert.deepEqual(prepares,metadata);
 }
});
for(const driver of ['Node','Better']){
 const prefix=api[`prepare${driver}JointNativePrefixCandidate`],cleanup=api[`cleanup${driver}JointSessionCandidate`];
 test(driver+': actual readonly native prefix leaves one live transaction, then cleanup invalidates/ends/closes',()=>{
  const db=open(driver),pair=f04.createRegistryJointDatabaseSessionLifetimePairV12(),s=state(db,pair.invalidator),trace=observe(driver,db,pair,s);
  try{
   prefix(s);assert.equal(isTransaction(driver,db),true);pair.lifetime.assertJointSessionActive();assert.equal(s.cleanupStarted,false);
   assert.deepEqual(trace.filter(x=>x[0]==='exec').map(x=>x[1]),[...policy,'BEGIN']);
   assert.deepEqual(trace.filter(x=>x[0]==='prepare').map(x=>x[1]),metadata);
  }finally{assert.deepEqual(cleanup(s),[]);}
  assert.equal(isOpen(driver,db),false);assert.deepEqual(trace.slice(-2),[['exec','ROLLBACK'],['close']]);
 });
 test(driver+': incoming native transaction rejects before any policy or metadata dispatch',()=>{
  const db=open(driver);db.exec('BEGIN');const pair=f04.createRegistryJointDatabaseSessionLifetimePairV12(),s=state(db,pair.invalidator),trace=observe(driver,db,pair,s);
  const result=caught(()=>prefix(s));assert(result.failed);assert(result.error instanceof TypeError);assert.deepEqual(cleanup(s),[]);assert.deepEqual(trace,[['close']]);assert(!s.startDispatched&&!s.endAttempted);
 });
 test(driver+': extra native attachment fails metadata, then the same transaction is invalidated/ended/closed',()=>{
  const db=open(driver);db.exec("ATTACH DATABASE ':memory:' AS extra");const pair=f04.createRegistryJointDatabaseSessionLifetimePairV12(),s=state(db,pair.invalidator),trace=observe(driver,db,pair,s);
  const result=caught(()=>prefix(s));assert(result.failed);assert.match(result.error.message,/exactly one row/);assert.deepEqual(cleanup(s),[]);
  assert.deepEqual(trace.slice(-2),[['exec','ROLLBACK'],['close']]);assert.equal(isOpen(driver,db),false);
 });
 test(driver+': 48 injected native method cuts preserve exact primary, one close and state-authorized end',()=>{
  const cuts=[...policy.flatMap(sql=>['beforeExec','afterExec'].map(stage=>({stage,sql}))),...['beforeExec','afterExec'].map(stage=>({stage,sql:'BEGIN'})),...metadata.flatMap(sql=>['prepare','integer','all'].map(stage=>({stage,sql})))];
  assert.equal(cuts.length,48);
  for(const [index,cut]of cuts.entries()){
   const db=open(driver),pair=f04.createRegistryJointDatabaseSessionLifetimePairV12(),s=state(db,pair.invalidator),error=Object.freeze({driver,index}),trace=observe(driver,db,pair,s,{...cut,error});
   const result=caught(()=>prefix(s));assert(result.failed);assert.equal(result.error,error);
   const failures=cleanup(s),outcome=mechanical.freezeJointMechanicalOutcomeCandidate(result.failed,result.error,failures);
   assert.equal(outcome.primary,error);assert.deepEqual(outcome.subordinates,[]);assert.equal(isOpen(driver,db),false);assert.throws(()=>pair.lifetime.assertJointSessionActive());
   const rolls=trace.filter(x=>x[0]==='exec'&&x[1]==='ROLLBACK').length;
   assert.equal(rolls,cut.stage==='afterExec'&&cut.sql==='BEGIN'||['prepare','integer','all'].includes(cut.stage)?1:0);
   assert.equal(trace.filter(x=>x[0]==='close').length,1);const before=trace.length;assert.throws(()=>prefix(s));assert.equal(trace.length,before);
  }
 });
}
test('omitted query-only policy and omitted metadata admission mutants fail real native oracles',async()=>{
 const noPolicy=await evaluate(source.replace("  raw.exec('PRAGMA query_only=ON');",''),names);
 let db=open('Node'),pair=f04.createRegistryJointDatabaseSessionLifetimePairV12(),s=state(db,pair.invalidator);
 try{assert.throws(()=>assert.doesNotThrow(()=>noPolicy.prepareNodeJointNativePrefixCandidate(s)),e=>e.code==='ERR_ASSERTION');}finally{api.cleanupNodeJointSessionCandidate(s);}
 const noGate=await evaluate(source.replace('  assertJointNativeMetadataCandidate({','  void ({'),names);
 db=open('Node');db.exec("ATTACH DATABASE ':memory:' AS extra");pair=f04.createRegistryJointDatabaseSessionLifetimePairV12();s=state(db,pair.invalidator);
 try{assert.throws(()=>assert.throws(()=>noGate.prepareNodeJointNativePrefixCandidate(s)),e=>e.code==='ERR_ASSERTION');}finally{api.cleanupNodeJointSessionCandidate(s);}
});
