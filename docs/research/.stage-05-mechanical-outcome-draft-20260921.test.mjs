import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
const require=createRequire(import.meta.url),ts=require('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const Better=require('../../skeleton/runtime/node_modules/better-sqlite3');
const path='docs/research/.stage-05-mechanical-outcome-draft-20260921.ts',source=readFileSync(path,'utf8');
async function evaluate(text,names=[]){const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+names.join(',')+' };').toString('base64'));}
const names=['freezeJointMechanicalOutcomeCandidate','returnOrThrowJointMechanicalOutcomeCandidate'],api=await evaluate(source,names);
const freeze=api.freezeJointMechanicalOutcomeCandidate,finish=api.returnOrThrowJointMechanicalOutcomeCandidate;
const cleanup=await evaluate(readFileSync('docs/research/.stage-05-joint-cleanup-draft-20260921.ts','utf8'),['cleanupNodeJointSessionCandidate','cleanupBetterJointSessionCandidate']);
const f04=await evaluate(readFileSync('docs/research/.stage-05-f04-literal-draft-20260920.ts','utf8'));
function captured(fn){try{return {threw:false,value:fn()};}catch(error){return {threw:true,error};}}
test('private mechanical body typechecks and has no semantic class, error parser or exported surface',()=>{
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 const properties=[];function visit(n){if(ts.isPropertyAccessExpression(n))properties.push(n.name.text);ts.forEachChild(n,visit);}visit(ast);
 assert(!properties.some(n=>['code','message','cause','durableClass','class','UNKNOWN'].includes(n)));
});
test('successful operation and cleanup return void without adopting an unused error variable',()=>{
 const decoy={unused:true};const result=freeze(false,decoy,[]);assert.deepEqual(result,{failed:false,primary:undefined,subordinates:[]});assert.equal(finish(result),undefined);
});
test('all thrown values remain exact primaries independent of cleanup and truthiness',()=>{
 const cleanupErrors=[Object.freeze({end:true}),Object.freeze({close:true})];
 for(const error of [undefined,null,false,0,-0,NaN,'',Symbol('failure'),Object.freeze({operation:true})]){
  const result=freeze(true,error,cleanupErrors),caught=captured(()=>finish(result));assert.equal(result.failed,true);assert(caught.threw);assert(Object.is(caught.error,error));assert.deepEqual(result.subordinates,cleanupErrors);
 }
});
test('first cleanup error suppresses success while later errors retain exact order and duplicates',()=>{
 const second=Object.freeze({close:true});
 for(const first of [undefined,null,false,0,'',Object.freeze({end:true})]){
  const result=freeze(false,undefined,[first,second,second]);assert(result.failed);assert.equal(result.primary,first);assert.deepEqual(result.subordinates,[second,second]);
  const caught=captured(()=>finish(result));assert(caught.threw);assert.equal(caught.error,first);
 }
});
test('ledger array ownership does not mutate, annotate or inspect hostile original errors',()=>{
 let traps=0;const error=new Proxy(Object.freeze({}),{get(){traps++;throw Error('trap');},getPrototypeOf(){traps++;throw Error('trap');}});
 const sub=Object.freeze({get message(){traps++;throw Error('getter');}}),input=[sub],result=freeze(true,error,input);input.push(error);
 assert(Object.isFrozen(result));assert(Object.isFrozen(result.subordinates));assert.deepEqual(result.subordinates,[sub]);
 assert.equal(captured(()=>finish(result)).error,error);assert.equal(traps,0);
});
test('same-looking SQLite/semantic errors receive no parsing or special precedence',()=>{
 for(const operation of [{code:'SQLITE_BUSY'},{message:'SQLITE_BUSY'},{code:'COMMIT_OUTCOME_UNKNOWN'},{message:'CORRUPT_STORED_STATE'}]){
  const result=freeze(true,operation,[Object.freeze({later:true})]);assert.equal(captured(()=>finish(result)).error,operation);
 }
});
test('falsey-error and cleanup-replacement mutants fail exact identity oracles',async()=>{
 const wrongFlag=await evaluate(source.replace('if (operationFailed) {','if (operationFailed && operationError) {'),names);
 const r=wrongFlag.freezeJointMechanicalOutcomeCandidate(true,undefined,[]);
 assert.throws(()=>assert.equal(captured(()=>wrongFlag.returnOrThrowJointMechanicalOutcomeCandidate(r)).threw,true),e=>e.code==='ERR_ASSERTION');
 const wrongPrimary=await evaluate(source.replace('primary: operationError,','primary: cleanupFailures[0],'),names);
 const primary={},later={};const x=wrongPrimary.freezeJointMechanicalOutcomeCandidate(true,primary,[later]);
 assert.throws(()=>assert.equal(captured(()=>wrongPrimary.returnOrThrowJointMechanicalOutcomeCandidate(x)).error,primary),e=>e.code==='ERR_ASSERTION');
});
for(const [driver,clean]of [['node:sqlite',cleanup.cleanupNodeJointSessionCandidate],['better-sqlite3',cleanup.cleanupBetterJointSessionCandidate]])test(driver+': native cleanup result feeds private mechanical disposition without replacing operation failure',()=>{
 for(const failed of [false,true]){
  const db=driver==='node:sqlite'?new DatabaseSync(':memory:'):new Better(':memory:'),pair=f04.createRegistryJointDatabaseSessionLifetimePairV12();db.exec('BEGIN');
  const state={raw:db,invalidator:pair.invalidator,startDispatched:true,cleanupStarted:false,invalidationAttempted:false,endAttempted:false,closeAttempted:false};
  const primary=Object.freeze({operation:true}),failures=clean(state);assert.deepEqual(failures,[]);
  const result=freeze(failed,primary,failures),actual=captured(()=>finish(result));assert.equal(actual.threw,failed);if(failed)assert.equal(actual.error,primary);
  assert.equal(driver==='node:sqlite'?db.isOpen:db.open,false);assert.throws(()=>pair.lifetime.assertJointSessionActive(),/invalidated/);
 }
});
test('ACTIVE durable outcome is intentionally unavailable to this body',()=>{
 // No UNKNOWN-to-semantic-class inference: a simulated pre-verdict failure
 // emerges here unchanged. Only configured's private frame may ultimately
 // choose its retained original UNKNOWN and opaque lifecycle attachment.
 const operational=Object.freeze({queryFailed:true}),unknown=Object.freeze({originalUnknown:true});
 const local=freeze(true,operational,[]);assert.equal(captured(()=>finish(local)).error,operational);assert.notEqual(local.primary,unknown);
});
