import assert from 'node:assert/strict';import test from 'node:test';import {readFileSync} from 'node:fs';import {createRequire} from 'node:module';import {execFileSync} from 'node:child_process';import {resolve} from 'node:path';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
import {createFleetCaptureGraphV12} from '../../skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts';
const root='docs/research/',path=root+'.stage-05-b1-workspace-purpose-draft-20260924.ts',source=readFileSync(path,'utf8'),ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
const names=['assertCompletedB1WorkspaceWithPurposesCandidate','B1WorkspaceStoredCorruptionCandidate',...['ALLOCATOR','CANDIDATE','OPERATION','CAPTURE_PURPOSE','RESTORE_PURPOSE'].flatMap(s=>['B1_WORKSPACE_'+s+'_SQL_CANDIDATE','B1_WORKSPACE_'+s+'_KEYS_CANDIDATE'])];
let serial=0;async function evaluate(text=source){return import('data:text/javascript;base64,'+Buffer.from(ts.transpileModule(text+'\nexport {'+names.join(',')+'};',{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText+'\n//'+serial++).toString('base64'));}
const api=await evaluate(),families=['ALLOCATOR','CANDIDATE','OPERATION','CAPTURE_PURPOSE','RESTORE_PURPOSE'];
async function fixture(t,driver='better-sqlite3',capture=true){const h=await(capture?createFleetCaptureGraphV12(t,driver):createRealSessionGraphV12(t,driver,1,2));t.after(()=>h.db.close());return {...h,snapshot:()=>families.map(f=>h.all(api['B1_WORKSPACE_'+f+'_SQL_CANDIDATE']))};}
const check=(s,a=api)=>a.assertCompletedB1WorkspaceWithPurposesCandidate(...s),clone=s=>s.map(rows=>rows.map(r=>({...r})));
function set(row,key,value){row[key+'_storage']=value===null?'null':typeof value==='bigint'?'integer':typeof value==='string'?'text':'blob';row[key+'_value']=typeof value==='string'?Buffer.from(value):value;}
const text=(r,k)=>Buffer.from(r[k+'_value']).toString('utf8');
test('two complete frozen-source projections, no authority surface and strict source/types/render',()=>{
 const r=JSON.parse(execFileSync(process.execPath,['--import','./skeleton/runtime/node_modules/tsx/dist/loader.mjs',root+'.stage-05-b1-workspace-purpose-render-20260924.mjs','--check'],{encoding:'utf8'}));assert.deepEqual(r.projections.map(p=>p.fields.length),[21,20]);assert(source.startsWith(readFileSync(root+'.stage-05-b1-workspace-operation-draft-20260923.ts','utf8')));assert(!/export |node:fs|node:sqlite|better-sqlite3|Date\.now|\.prepare\(|\.exec\(/.test(source));for(const f of families.slice(3))assert(!/\bWHERE\b|\bJOIN\b|\bLIMIT\b/.test(api['B1_WORKSPACE_'+f+'_SQL_CANDIDATE']));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
});
for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': real empty genesis and full Fleet graph; completed restore purpose is not current admission',async t=>{
  const empty=await fixture(t,driver,false);check(empty.snapshot());assert.deepEqual(empty.snapshot().slice(3),[[],[]]);
  const h=await fixture(t,driver),s=h.snapshot();check(s);assert.equal(s[3].length,1);assert.equal(s[4].length,1);assert.equal(text(s[4][0],'expected_lifecycle_state'),'RESTORING');assert.equal(h.all('SELECT lifecycle_state FROM platform_session_execution WHERE current_admin_operation_id IS NOT NULL')[0].lifecycle_state,'CAPTURING');assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
  for(const [i,table]of [[3,'platform_claim_workspace_capture_mutation_purposes'],[4,'platform_claim_restore_mutation_purposes']])assert.deepEqual(api['B1_WORKSPACE_'+families[i]+'_KEYS_CANDIDATE'].filter(k=>k.endsWith('_storage')).map(k=>k.slice(0,-8)),h.all('PRAGMA table_xinfo('+table+')').map(r=>r.name));
 });
 test(driver+': both purpose base-manifest counterexamples survive exact schema/FK/quick, fail retained correlation and roll back',async t=>{
  const h=await fixture(t,driver);for(const table of ['platform_claim_workspace_capture_mutation_purposes','platform_claim_restore_mutation_purposes']){
   const schema=h.all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),trigger=table+'_immutable',sql=h.all('SELECT sql FROM sqlite_schema WHERE name=?',[trigger])[0].sql;h.db.exec('SAVEPOINT damage; DROP TRIGGER '+trigger);
   try{h.db.exec("UPDATE "+table+" SET base_workspace_manifest_id='foreign'");h.db.exec(sql);assert.deepEqual(h.all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'),schema);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.deepEqual(h.all('PRAGMA quick_check').map(r=>r.quick_check),['ok']);assert.throws(()=>check(h.snapshot()),api.B1WorkspaceStoredCorruptionCandidate);}finally{h.db.exec('ROLLBACK TO damage; RELEASE damage');}check(h.snapshot());
  }
 });
}
test('all 41 storage coordinates, exact descriptors, invalid UTF-8 and lossless bigint domains reject',async t=>{
 const s=(await fixture(t)).snapshot();for(const i of [3,4])for(const k of api['B1_WORKSPACE_'+families[i]+'_KEYS_CANDIDATE'].filter(k=>k.endsWith('_storage'))){const b=clone(s);b[i][0][k]='real';b[i][0][k.replace('_storage','_value')]=1.5;assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate,k);}
 const b=clone(s);let calls=0;Object.defineProperty(b[3][0],'route_id_value',{enumerable:true,get(){calls++;throw 1;}});assert.throws(()=>check(b),/accessor/);assert.equal(calls,0);
 const invalid=clone(s);invalid[4][0].base_transcript_head_entry_id_storage='text';invalid[4][0].base_transcript_head_entry_id_value=Buffer.from([0xff]);assert.throws(()=>check(invalid),api.B1WorkspaceStoredCorruptionCandidate);
 const lossy=clone(s);lossy[4][0].expected_row_version_value=1;assert.throws(()=>check(lossy),/lossless/);
});
test('purpose intrinsic UUID, branch, positive counters, digest and nullable text bounds remain exact',async t=>{
 const s=(await fixture(t)).snapshot();for(const i of [3,4])for(const [k,v]of [['admin_operation_id','00000000-0000-1000-8000-000000000000'],['expected_lifecycle_state','HOT'],['expected_row_version',0n],['admission_deployment_epoch',0n],['config_version',0n],['generation',0n],['route_deployment_epoch',0n],['base_transcript_version',-1n],['base_workspace_version',-1n],['configuration_digest','A'.repeat(64)],['resolved_bundle_digest','0'.repeat(63)],['expected_previous_reconciliation_id',''],['base_transcript_head_entry_id','x\0y']]){const b=clone(s);set(b[i][0],k,v);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate,k);}
 const historical=clone(s);set(historical[4][0],'expected_row_version',9007199254740993n);set(historical[4][0],'admission_deployment_epoch',9007199254740993n);check(historical); // Local domain only: not an assertion that missing A/mutation history is valid.
});
test('each independent Session, operation, mutation and base checkpoint link rejects cross-splice',async t=>{
 const s=(await fixture(t)).snapshot();for(const i of [3,4])for(const [k,v]of [['org_id','foreign'],['agent_id','foreign'],['session_id','foreign'],['workspace_operation_id','foreign'],['admin_operation_id','00000000-0000-4000-8000-000000000000'],['base_workspace_version',1n],['base_workspace_manifest_id','foreign']]){const b=clone(s);set(b[i][0],k,v);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate,k);}
 for(const i of [3,4]){const b=clone(s);b[i].push({...b[i][0]});assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
 const wrongKind=clone(s);set(wrongKind[4][0],'workspace_operation_id',text(wrongKind[3][0],'workspace_operation_id'));set(wrongKind[4][0],'admin_operation_id',text(wrongKind[3][0],'admin_operation_id'));wrongKind[3]=[];assert.throws(()=>check(wrongKind),api.B1WorkspaceStoredCorruptionCandidate);
});
test('capture candidate route/config/admission and restore operation route/config are historical exact snapshots',async t=>{
 const s=(await fixture(t)).snapshot();for(const i of [3,4])for(const [k,v]of [['route_id','foreign'],['generation',2n],['sandbox_instance_id','foreign'],['route_deployment_epoch',2n],['config_version',2n],['configuration_digest','b'.repeat(64)],['resolved_bundle_digest','c'.repeat(64)]]){const b=clone(s);set(b[i][0],k,v);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate,i+'.'+k);}
 for(const [k,v]of [['admission_deployment_epoch',2n],['retirement_id','foreign']]){const b=clone(s);set(b[3][0],k,v);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);}
 const session=clone(s),operation=session[2].find(r=>text(r,'kind')==='RESTORE');set(operation,'scope_kind','SESSION_LAZY');set(operation,'batch_kind','SESSION_LAZY');set(operation,'session_lazy_startup_id','lazy');assert.throws(()=>check(session),api.B1WorkspaceStoredCorruptionCandidate);
});
test('scope remains explicit: no all-operation purpose inference and no peer transcript/reconciliation/currentness verdict',async t=>{
 const s=(await fixture(t)).snapshot(),noPurposes=clone(s);noPurposes[3]=[];noPurposes[4]=[];check(noPurposes); // B2 reverse purpose XOR and other B1 typed families are separate mandatory inputs.
 const changed=clone(s);set(changed[4][0],'base_transcript_head_entry_id','not-peer-verified');set(changed[4][0],'expected_previous_reconciliation_id','not-peer-verified');check(changed); // Only intrinsic domains are checked here, not complete stored validity.
});
test('four anchored omission mutants expose lifecycle, base, capture deployment and restore configuration omissions',async t=>{
 const s=(await fixture(t)).snapshot();async function mutant(fragment){assert.equal(source.split(fragment).length,2);const changed=source.replace(fragment,'');assert.notEqual(changed,source);return evaluate(changed);}
 const controls=[
  ["if(lifecycle!==(kind==='CAPTURE'?'CAPTURING':'RESTORING'))b1WorkspaceCorrupt();",3,'expected_lifecycle_state','HOT'],
  ["||b1WorkspaceNullableText(operation,'expected_manifest_id')!==baseManifest",4,'base_workspace_manifest_id','foreign'],
  ["||b1WorkspaceInteger(candidate,'deployment_epoch',1n)!==epoch",3,'admission_deployment_epoch',2n],
  ["||b1WorkspaceDigest(operation,'configuration_digest')!==configDigest",4,'configuration_digest','b'.repeat(64)],
 ];for(const [fragment,i,key,value]of controls){const a=await mutant(fragment),b=clone(s);set(b[i][0],key,value);assert.throws(()=>check(b),api.B1WorkspaceStoredCorruptionCandidate);check(b,a);}
});
