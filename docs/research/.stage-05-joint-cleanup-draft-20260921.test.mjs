import assert from 'node:assert/strict';
import test from 'node:test';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require=createRequire(import.meta.url),Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-joint-cleanup-draft-20260921.ts',source=readFileSync(path,'utf8');
async function evaluate(text,names=[]){
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };').toString('base64'));
}
const names=['cleanupNodeJointSessionCandidate','cleanupBetterJointSessionCandidate'],api=await evaluate(source,names);
const f04=await evaluate(readFileSync('docs/research/.stage-05-f04-literal-draft-20260920.ts','utf8'));
const state=(raw,invalidator,startDispatched=true)=>({raw,invalidator,startDispatched,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false});
test('private distinct native phase bodies typecheck without mode dispatch or public cleanup API',()=>{
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,esModuleInterop:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 assert(!/COMMIT|SAVEPOINT|setTimeout|Promise|\.prepare\(/.test(source));
});
for(const [driver,fn,property] of [['node:sqlite',api.cleanupNodeJointSessionCandidate,'isTransaction'],['better-sqlite3',api.cleanupBetterJointSessionCandidate,'inTransaction']]){
 test(driver+': no adoption and no dispatched start cannot terminate an unowned transaction',()=>{
  const absent=state(null,null,false);assert.deepEqual(fn(absent),[]);assert.equal(absent.closeAttempted,false);
  const log=[],raw={get [property](){assert.fail('must not inspect transaction without provider start');},exec(){assert.fail('no end before provider start');},close(){log.push('close');}};
  const adopted=state(raw,{invalidateJointSession(){log.push('invalidate');}},false);assert.deepEqual(fn(adopted),[]);
  assert.deepEqual(log,['invalidate','close']);assert.equal(adopted.endAttempted,false);
 });
 test(driver+': false state skips end, true/unavailable state attempts exactly one end',()=>{
  for(const first of [false,true,'throw',undefined]){
   const log=[],problem={stateFailure:true};let reads=0;
   const raw={get [property](){log.push('state');if(reads++===0){if(first==='throw')throw problem;return first;}return false;},exec(sql){assert.equal(sql,'ROLLBACK');log.push('end');},close(){log.push('close');}};
   const s=state(raw,{invalidateJointSession(){log.push('invalidate');}}),failures=fn(s);
   assert.deepEqual(log,first===false?['invalidate','state','close']:['invalidate','state','end','state','close']);
   if(first==='throw')assert.deepEqual(failures,[problem]);else if(first===undefined){assert.equal(failures.length,1);assert(failures[0] instanceof TypeError);}else assert.deepEqual(failures,[]);
   assert.equal(s.endAttempted,first!==false);
   const before=[...log];assert.throws(()=>fn(s),/already started/);assert.deepEqual(log,before);
  }
 });
 test(driver+': invalidation/state/end/close failures retain exact ordered identities including falsy values',()=>{
  const log=[],stateFailure=Object.freeze({state:true});
  const raw={get [property](){log.push('state');throw stateFailure;},exec(){log.push('end');throw null;},close(){log.push('close');throw false;}};
  const s=state(raw,{invalidateJointSession(){log.push('invalidate');throw undefined;}}),failures=fn(s);
  assert.deepEqual(log,['invalidate','state','end','close']);assert.deepEqual(failures,[undefined,stateFailure,null,false]);assert(Object.isFrozen(failures));
  assert(s.invalidationAttempted&&s.endAttempted&&s.closeAttempted);
 });
 test(driver+': successful end with true/unavailable post-state still closes, never retries',()=>{
  for(const post of [true,undefined,'throw']){
   let reads=0,ends=0,closes=0;const exact={postFailure:true};
   const raw={get [property](){if(reads++===0)return true;if(post==='throw')throw exact;return post;},exec(){ends++;},close(){closes++;}};
   const failures=fn(state(raw,{invalidateJointSession(){}}));assert.equal(failures.length,1);if(post==='throw')assert.equal(failures[0],exact);else assert(failures[0] instanceof Error);
   assert.equal(ends,1);assert.equal(closes,1);
  }
 });
 test(driver+': reentrant cleanup is fenced before a second invalidation/end/close',()=>{
  let s,ends=0,closes=0;const raw={get [property](){return ends===0;},exec(){ends++;assert.throws(()=>fn(s),/already started/);},close(){closes++;assert.throws(()=>fn(s),/already started/);}};
  s=state(raw,{invalidateJointSession(){assert.throws(()=>fn(s),/already started/);}});assert.deepEqual(fn(s),[]);assert.equal(ends,1);assert.equal(closes,1);
 });
 test(driver+': actual native transaction and actual F04 invalidate/end/close positive control',()=>{
  const db=driver==='node:sqlite'?new DatabaseSync(':memory:'):new Better(':memory:');
  const pair=f04.createRegistryJointDatabaseSessionLifetimePairV12();db.exec('BEGIN');
  const exec=db.exec,close=db.close,trace=[];
  // Test-only observation wrappers still call the actual native methods on
  // the actual connection. They are not production admission substitutes.
  db.exec=function(sql){assert.throws(()=>pair.lifetime.assertJointSessionActive(),/invalidated/);trace.push(sql);return Reflect.apply(exec,this,[sql]);};
  db.close=function(){assert.throws(()=>pair.lifetime.assertJointSessionActive(),/invalidated/);trace.push('close');return Reflect.apply(close,this,[]);};
  const s=state(db,pair.invalidator);assert.deepEqual(fn(s),[]);
  assert.deepEqual(trace,['ROLLBACK','close']);
  assert.throws(()=>pair.lifetime.assertJointSessionActive(),/invalidated/);
  assert.equal(driver==='node:sqlite'?db.isOpen:db.open,false);assert(s.endAttempted&&s.closeAttempted);
 });
}
test('executed omission mutants expose missing invalidation and omitted end attempts',async()=>{
 const noInvalidation=await evaluate(source.replaceAll('s.invalidator.invalidateJointSession();','void s.invalidator;'),names);
 const pair=f04.createRegistryJointDatabaseSessionLifetimePairV12(),raw={isTransaction:false,close(){}};
 noInvalidation.cleanupNodeJointSessionCandidate(state(raw,pair.invalidator));
 assert.throws(()=>assert.throws(()=>pair.lifetime.assertJointSessionActive()),e=>e.code==='ERR_ASSERTION');
 const noEnd=await evaluate(source.replaceAll("s.raw.exec('ROLLBACK');",'void s.raw;'),names);let calls=0;
 noEnd.cleanupNodeJointSessionCandidate(state({isTransaction:true,exec(){calls++;},close(){}},null));
 assert.throws(()=>assert.equal(calls,1),e=>e.code==='ERR_ASSERTION');
});
