import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const root='docs/research/',path=root+'.stage-05-joint-start-draft-20260921.ts',source=readFileSync(path,'utf8');
async function evaluate(text,names=[]){
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };').toString('base64'));
}
const names=['startNodeJointSessionCandidate','startBetterJointSessionCandidate'],api=await evaluate(source,names);
const cleanup=await evaluate(readFileSync(root+'.stage-05-joint-cleanup-draft-20260921.ts','utf8'),['cleanupNodeJointSessionCandidate','cleanupBetterJointSessionCandidate']);
const mechanical=await evaluate(readFileSync(root+'.stage-05-mechanical-outcome-draft-20260921.ts','utf8'),['freezeJointMechanicalOutcomeCandidate']);
const f04=await evaluate(readFileSync(root+'.stage-05-f04-literal-draft-20260920.ts','utf8'));
const state=(raw,invalidator=null)=>({raw,invalidator,startDispatched:false,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false});
function caught(fn){try{fn();return {failed:false,error:undefined};}catch(error){return {failed:true,error};}}
const variants=[['node:sqlite',api.startNodeJointSessionCandidate,cleanup.cleanupNodeJointSessionCandidate,'isTransaction'],['better-sqlite3',api.startBetterJointSessionCandidate,cleanup.cleanupBetterJointSessionCandidate,'inTransaction']];
test('private concrete driver source typechecks; flag assignment immediately precedes plain BEGIN',()=>{
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,esModuleInterop:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 const functions=ast.statements.filter(ts.isFunctionDeclaration);assert.equal(functions.length,2);
 for(const fn of functions){const statements=fn.body.statements.map(n=>n.getText(ast));const i=statements.indexOf("s.raw.exec('BEGIN');");assert(i>0);assert.equal(statements[i-1],'s.startDispatched = true;');assert.match(statements[i+1],/!== true/);}
 assert(!/COMMIT|SAVEPOINT|BEGIN IMMEDIATE|BEGIN EXCLUSIVE|\.prepare\(|Promise|setTimeout/.test(source));
});
for(const [driver,start,finish,property]of variants){
 test(driver+': actual native start then shared F04 invalidation, ROLLBACK and close',()=>{
  const db=driver==='node:sqlite'?new DatabaseSync(':memory:'):new Better(':memory:'),pair=f04.createRegistryJointDatabaseSessionLifetimePairV12();
  const s=state(db,pair.invalidator),exec=db.exec,close=db.close,trace=[];
  db.exec=function(sql){trace.push(sql);if(sql==='BEGIN'){assert(s.startDispatched);pair.lifetime.assertJointSessionActive();}else assert.throws(()=>pair.lifetime.assertJointSessionActive());return Reflect.apply(exec,this,[sql]);};
  db.close=function(){trace.push('close');assert(s.closeAttempted);assert.throws(()=>pair.lifetime.assertJointSessionActive());return Reflect.apply(close,this,[]);};
  try{start(s);assert.equal(db[property],true);}finally{assert.deepEqual(finish(s),[]);}
  assert.deepEqual(trace,['BEGIN','ROLLBACK','close']);assert.equal(driver==='node:sqlite'?db.isOpen:db.open,false);
 });
 test(driver+': actual incoming transaction is never ended by provider SQL',()=>{
  const db=driver==='node:sqlite'?new DatabaseSync(':memory:'):new Better(':memory:');db.exec('BEGIN');
  const pair=f04.createRegistryJointDatabaseSessionLifetimePairV12(),s=state(db,pair.invalidator),exec=db.exec,close=db.close,trace=[];
  db.exec=function(sql){trace.push(sql);return Reflect.apply(exec,this,[sql]);};
  db.close=function(){trace.push('close');return Reflect.apply(close,this,[]);};
  const result=caught(()=>start(s));assert(result.failed);assert(result.error instanceof TypeError);assert(!s.startDispatched);
  assert.deepEqual(finish(s),[]);assert.deepEqual(trace,['close']);assert(!s.endAttempted);assert.throws(()=>pair.lifetime.assertJointSessionActive());
 });
 test(driver+': unavailable incoming state closes without BEGIN or ROLLBACK and preserves exact throws',()=>{
  for(const initial of [undefined,null,0,1,'throw']){
   const exact={},trace=[],raw={get [property](){if(initial==='throw')throw exact;return initial;},exec(sql){trace.push(sql);},close(){trace.push('close');}};
   const s=state(raw),result=caught(()=>start(s));assert(result.failed);if(initial==='throw')assert.equal(result.error,exact);else assert(result.error instanceof TypeError);
   assert(!s.startDispatched);assert.deepEqual(finish(s),[]);assert.deepEqual(trace,['close']);assert(!s.endAttempted);
  }
 });
 test(driver+': BEGIN before/after-effect failures preserve dispatch flag, primary and exact cleanup order',()=>{
  for(const afterEffect of [false,true])for(const problem of [undefined,null,false,{}]){
   let active=false;const trace=[],closeError={},raw={get [property](){return active;},exec(sql){trace.push(sql);assert(s.startDispatched);if(sql==='BEGIN'){active=afterEffect;throw problem;}assert.equal(sql,'ROLLBACK');active=false;},close(){trace.push('close');throw closeError;}};
   const s=state(raw),result=caught(()=>start(s));assert(result.failed);assert.equal(result.error,problem);assert(s.startDispatched);
   const failures=finish(s),outcome=mechanical.freezeJointMechanicalOutcomeCandidate(result.failed,result.error,failures);
   assert.equal(outcome.primary,problem);assert.deepEqual(outcome.subordinates,[closeError]);assert.deepEqual(trace,afterEffect?['BEGIN','ROLLBACK','close']:['BEGIN','close']);
  }
 });
 test(driver+': normal BEGIN must report true; false/unavailable/throwing post-state never releases success',()=>{
  for(const post of [false,undefined,'throw']){
   let active=false,reads=0;const problem={},trace=[],raw={get [property](){reads++;if(reads===2){if(post==='throw')throw problem;return post;}return active;},exec(sql){trace.push(sql);active=sql==='BEGIN';},close(){trace.push('close');}};
   const s=state(raw),result=caught(()=>start(s));assert(result.failed);if(post==='throw')assert.equal(result.error,problem);else assert(result.error instanceof TypeError);
   assert.deepEqual(finish(s),[]);assert.deepEqual(trace,['BEGIN','ROLLBACK','close']);assert(s.endAttempted);
  }
 });
 test(driver+': missing ownership, repetition, dispatch reentry and post-cleanup use cause no new dispatch',()=>{
  assert.throws(()=>start(state(null)));let active=false,s;const trace=[],raw={get [property](){return active;},exec(sql){trace.push(sql);if(sql==='BEGIN'){assert.throws(()=>start(s));active=true;}else active=false;},close(){trace.push('close');}};
  s=state(raw);start(s);assert.throws(()=>start(s));assert.deepEqual(trace,['BEGIN']);assert.deepEqual(finish(s),[]);
  assert.throws(()=>start(s));assert.deepEqual(trace,['BEGIN','ROLLBACK','close']);
 });
}
test('executed late-dispatch-flag and omitted-post-state-check mutants fail their exact oracles',async()=>{
 const late=await evaluate(source.replace("s.startDispatched = true;\n  s.raw.exec('BEGIN');","s.raw.exec('BEGIN');\n  s.startDispatched = true;"),names);
 const s=state({isTransaction:false,exec(){throw undefined;}});assert(caught(()=>late.startNodeJointSessionCandidate(s)).failed);
 assert.throws(()=>assert.equal(s.startDispatched,true),e=>e.code==='ERR_ASSERTION');
 const noCheck=await evaluate(source.replace("if (s.raw.isTransaction !== true) throw new TypeError('Node transaction did not start');",''),names);
 assert.throws(()=>assert.throws(()=>noCheck.startNodeJointSessionCandidate(state({isTransaction:false,exec(){}}))),e=>e.code==='ERR_ASSERTION');
});
