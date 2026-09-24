import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fields } from './.stage-05-pse-native-projection-20260917.mjs';
import { executionForRealGraphForTestV12 } from '../../skeleton/runtime/src/platform/session-execution-v12-real-parent-test-support.ts';
import { createRealSessionGraphV12 } from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from '../../skeleton/runtime/src/platform/session-execution-v12-schema.ts';
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const path='docs/research/.stage-05-pse-intrinsic-draft-20260921.ts',source=readFileSync(path,'utf8');
const exports=['PSE_SCOPED_SQL','PSE_ALL_SQL','PSEStoredCorruptionCandidate','validatePSEIntrinsicCandidate','validatePSEAllIntrinsicCandidate','validatePSEScopedIntrinsicCandidate'];
async function evaluate(text){
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport { '+exports.join(',')+' };').toString('base64'));
}
const api=await evaluate(source),C=api.PSEStoredCorruptionCandidate;
const S={orgId:'o',agentId:'a',sessionId:'s'},uuid='00000000-0000-4000-8000-000000000001';
function raw(changes={}){
 const values={org_id:'o',agent_id:'a',session_id:'s',lifecycle_state:'NEW',next_generation:1n,admission_state:'OPEN',
  transcript_version:0n,workspace_version:0n,cwd:'/workspace',agent_env_json:'{}',row_version:0n,updated_at_ms:1n,...changes};
 const r={};for(const f of fields){const v=Object.hasOwn(values,f.name)?values[f.name]:null;r[f.name+'_storage']=v===null?'null':f.storage;r[f.name+'_value']=typeof v==='string'?Buffer.from(v):v;}return r;
}
test('fixed SQL, complete native field order and strict TypeScript generation',()=>{
 execFileSync(process.execPath,['docs/research/.stage-05-generate-pse-intrinsic-20260921.mjs','--check']);
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});
 assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const ast=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!ast.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
 assert.equal((api.PSE_SCOPED_SQL.match(/\?/g)||[]).length,3);assert.equal((api.PSE_ALL_SQL.match(/\?/g)||[]).length,0);
 assert(!/SELECT\s+\*/i.test(api.PSE_ALL_SQL));assert.equal(Object.keys(raw()).length,46);
});
test('stored representation corruption is distinct from malformed native projection observations',()=>{
 for(const column of ['row_version','cwd','org_id']){
  const r=raw();r[column+'_storage']='real';assert.throws(()=>api.validatePSEIntrinsicCandidate(r),C);
 }
 for(const r of [{...raw(),row_version_value:0},{...raw(),row_version_storage:'made-up'},{...raw(),prepared_route_id_value:Buffer.alloc(0)}]){
  assert.throws(()=>api.validatePSEIntrinsicCandidate(r),error=>error instanceof TypeError&&!(error instanceof C));
 }
 const r=raw();delete r.workspace_last_used_at_ms_storage;assert.throws(()=>api.validatePSEIntrinsicCandidate(r),TypeError);
});
test('row-version/time domains retain exact signed-64 precision without inventing elapsed-history sums',()=>{
 assert.equal(api.validatePSEIntrinsicCandidate(raw({row_version:9223372036854775807n,updated_at_ms:9223372036854775807n})).row_version,9223372036854775807n);
 for(const field of ['row_version','updated_at_ms'])assert.throws(()=>api.validatePSEIntrinsicCandidate(raw({[field]:-1n})),C);
 assert.throws(()=>api.validatePSEIntrinsicCandidate({...raw(),row_version_value:9223372036854775808n}),TypeError);
});
test('generated ownerless key follows the exact stored CASE, independently of lifecycle semantic validation',()=>{
 assert.equal(api.validatePSEIntrinsicCandidate(raw({lifecycle_state:'RESTORING',ownerless_restoring_session_id:'s'})).ownerless_restoring_session_id,'s');
 assert.throws(()=>api.validatePSEIntrinsicCandidate(raw({lifecycle_state:'RESTORING'})),C);
 for(const change of [{current_turn_id:'turn'},{current_admin_operation_id:'admin'},{admission_state:'DRAINING'},{lifecycle_state:'HOT'}]){
  assert.equal(api.validatePSEIntrinsicCandidate(raw({lifecycle_state:'RESTORING',...change})).ownerless_restoring_session_id,null);
  assert.throws(()=>api.validatePSEIntrinsicCandidate(raw({lifecycle_state:'RESTORING',ownerless_restoring_session_id:'s',...change})),C);
 }
});
test('retention-use native null-pair and canonical UUID are intrinsic, not proof of its mutation parent',()=>{
 assert.equal(api.validatePSEIntrinsicCandidate(raw({workspace_last_used_at_ms:0n,workspace_last_use_mutation_id:uuid})).workspace_last_used_at_ms,0n);
 for(const change of [{workspace_last_used_at_ms:0n},{workspace_last_use_mutation_id:uuid},{workspace_last_used_at_ms:-1n,workspace_last_use_mutation_id:uuid},
  {workspace_last_used_at_ms:1n,workspace_last_use_mutation_id:uuid.toUpperCase().replace('00000000','ABCDEF00')},
  {workspace_last_used_at_ms:1n,workspace_last_use_mutation_id:uuid.replace('-4000-','-1000-')}])assert.throws(()=>api.validatePSEIntrinsicCandidate(raw(change)),C);
});
test('raw UTF8 preserves BOM and rejects malformed bytes/NUL with exact cwd/env byte bounds',()=>{
 assert.throws(()=>api.validatePSEIntrinsicCandidate({...raw(),cwd_value:Buffer.from([0x80])}),C);
 assert.throws(()=>api.validatePSEIntrinsicCandidate(raw({cwd:'a\0b'})),C);
 assert.equal(api.validatePSEIntrinsicCandidate(raw({cwd:'\ufeff/workspace'})).cwd,'\ufeff/workspace');
 assert.doesNotThrow(()=>api.validatePSEIntrinsicCandidate(raw({cwd:'x'.repeat(4096),agent_env_json:'x'.repeat(65536)})));
 assert.throws(()=>api.validatePSEIntrinsicCandidate(raw({cwd:'x'.repeat(4097)})),C);assert.throws(()=>api.validatePSEIntrinsicCandidate(raw({agent_env_json:'x'})),C);
 // Deliberately not B1's canonical context, enum or route validator.
 assert.doesNotThrow(()=>api.validatePSEIntrinsicCandidate(raw({cwd:'not-a-workspace',agent_env_json:'not-json',lifecycle_state:'UNKNOWN'})));
});
test('native byte backing/shape rejection executes no proxy, getter or coercion callback',()=>{
 let calls=0;const value=new Proxy(Buffer.from('x'),{get(){calls++;throw Error('trap');}});
 for(const bytes of [value,new Uint8Array(new SharedArrayBuffer(2)),new Uint8Array(new ArrayBuffer(2,{maxByteLength:4}))])assert.throws(()=>api.validatePSEIntrinsicCandidate({...raw(),cwd_value:bytes}),TypeError);
 const r=raw();Object.defineProperty(r,'cwd_value',{enumerable:true,get(){calls++;return Buffer.from('x');}});assert.throws(()=>api.validatePSEIntrinsicCandidate(r),TypeError);assert.equal(calls,0);
});
test('all-row uniqueness and exact scoped cardinality preserve the complete composite identity',()=>{
 assert.doesNotThrow(()=>api.validatePSEAllIntrinsicCandidate([raw(),raw({session_id:'other'}),raw({agent_id:'other'})]));
 assert.throws(()=>api.validatePSEAllIntrinsicCandidate([raw(),raw()]),C);
 assert.doesNotThrow(()=>api.validatePSEScopedIntrinsicCandidate([raw()],S));
 for(const rows of [[],[raw(),raw()],[raw({org_id:'other'})],[raw({agent_id:'other'})],[raw({session_id:'other'})]])assert.throws(()=>api.validatePSEScopedIntrinsicCandidate(rows,S),C);
});
test('later required read or projection failure overrides an already observed stored corruption',()=>{
 const original=Object.freeze({nativeReadFailure:true});let stepped=0;
 function* rows(){stepped++;yield raw({row_version:-1n});stepped++;yield raw();stepped++;throw original;}
 assert.throws(()=>api.validatePSEAllIntrinsicCandidate(rows()),error=>error===original);assert.equal(stepped,3);
 stepped=0;assert.throws(()=>api.validatePSEScopedIntrinsicCandidate(rows(),S),error=>error===original);assert.equal(stepped,3);
 assert.throws(()=>api.validatePSEAllIntrinsicCandidate([raw({row_version:-1n}),{}]),TypeError);
});
test('omission mutants expose generated-key, null-pair and eager-corruption mistakes',async()=>{
 const variants=[
  [source.replace('if(row.ownerless_restoring_session_id!==ownerless)storedPSECorruption();',''),a=>assert.throws(()=>a.validatePSEIntrinsicCandidate(raw({lifecycle_state:'RESTORING'})),a.PSEStoredCorruptionCandidate)],
  [source.replace('if(row.workspace_last_use_mutation_id!==null)storedPSECorruption();',''),a=>assert.throws(()=>a.validatePSEIntrinsicCandidate(raw({workspace_last_use_mutation_id:uuid})),a.PSEStoredCorruptionCandidate)],
  [source.replaceAll('corrupt=true;else throw error;','throw error;else throw error;'),a=>{const primary={native:true};function* rows(){yield raw({row_version:-1n});throw primary;}assert.throws(()=>a.validatePSEAllIntrinsicCandidate(rows()),e=>e===primary);}],
 ];
 for(const [text,oracle]of variants){assert.notEqual(text,source);const a=await evaluate(text);assert.throws(()=>oracle(a),e=>e.code==='ERR_ASSERTION');}
});

for(const driver of ['node:sqlite','better-sqlite3'])test(driver+': actual complete-physical-parent PSE native reads and local guard controls',async t=>{
 const h=executionForRealGraphForTestV12(await createRealSessionGraphV12(t,driver,1,2)),before=h.snapshot();
 const bindings=i=>Object.values(h.sessions[i].S).map(s=>Buffer.from(s));
 const scope=i=>({orgId:h.sessions[i].S.org_id,agentId:h.sessions[i].S.agent_id,sessionId:h.sessions[i].S.session_id});
 await t.test('both exact statements read all 23 fields and two distinct actual Session rows',()=>{
  assert.deepEqual(h.all('PRAGMA table_xinfo(platform_session_execution)').map(r=>r.name),fields.map(f=>f.name));
  const all=h.all(api.PSE_ALL_SQL);assert.equal(all.length,2);api.validatePSEAllIntrinsicCandidate(all);
  for(const i of [0,1]){const rows=h.all(api.PSE_SCOPED_SQL,bindings(i));assert.equal(rows.length,1);assert.equal(Object.keys(rows[0]).length,46);api.validatePSEScopedIntrinsicCandidate(rows,scope(i));assert.deepEqual({...api.validatePSEIntrinsicCandidate(rows[0])},{...h.current(i)});}
 });
 await t.test('scope omission and native query coercion mutants fail the intended local oracle',()=>{
  const missing=api.PSE_SCOPED_SQL.replace('\n  AND CAST(session_id AS BLOB) = ?','');const rows=h.all(missing,bindings(0).slice(0,2));assert.equal(rows.length,2);assert.throws(()=>api.validatePSEScopedIntrinsicCandidate(rows,scope(0)),C);
  const coercion=api.PSE_SCOPED_SQL.replace('row_version AS row_version_value','CAST(row_version AS TEXT) AS row_version_value');assert.throws(()=>api.validatePSEIntrinsicCandidate(h.all(coercion,bindings(0))[0]),TypeError);
 });
 await t.test('native row-version range corruption is observed then the exact schema/data are restored',()=>{
  h.db.exec('SAVEPOINT candidate_pse_corruption');
  try{
   h.db.exec('DROP TRIGGER platform_session_execution_update_shape');h.db.exec('PRAGMA ignore_check_constraints=ON');
   h.db.prepare('UPDATE platform_session_execution SET row_version=-1 WHERE org_id=? AND agent_id=? AND session_id=?').run(...Object.values(h.sessions[0].S));
   const rows=h.all(api.PSE_SCOPED_SQL,bindings(0));assert.equal(rows[0].row_version_value,-1n);assert.throws(()=>api.validatePSEScopedIntrinsicCandidate(rows,scope(0)),C);
  }finally{h.db.exec('ROLLBACK TO candidate_pse_corruption');h.db.exec('RELEASE candidate_pse_corruption');h.db.exec('PRAGMA ignore_check_constraints=OFF');}
  assert.deepEqual(h.snapshot(),before);
  assert.equal(h.all("SELECT sql FROM sqlite_schema WHERE name='platform_session_execution_update_shape'")[0].sql,
   SESSION_EXECUTION_V12_SCHEMA_OBJECTS.find(o=>o.name==='platform_session_execution_update_shape').sql);
 });
 await t.test('current local guards enforce no-op, standalone-version/time rejection and retention',()=>{
  h.db.prepare('UPDATE platform_session_execution SET row_version=row_version, updated_at_ms=updated_at_ms WHERE org_id=? AND agent_id=? AND session_id=?').run(...Object.values(h.sessions[0].S));
  for(const assignment of ['row_version=row_version+1','updated_at_ms=updated_at_ms+1'])assert.throws(()=>h.db.prepare('UPDATE platform_session_execution SET '+assignment+' WHERE org_id=? AND agent_id=? AND session_id=?').run(...Object.values(h.sessions[0].S)),/update shape mismatch/);
  assert.throws(()=>h.db.prepare('DELETE FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?').run(...Object.values(h.sessions[0].S)),/retained/);
  assert.deepEqual(h.snapshot(),before);
 });
 h.clean();assert.deepEqual(h.snapshot(),before);t.diagnostic(JSON.stringify({driver,sqlite:h.all('SELECT sqlite_version() AS v')[0].v,scope:'PSE-local research controls only; NOT complete semantic graph'}));
});
