import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRealSessionGraphV12} from '../../skeleton/runtime/src/platform/session-authority-v12-real-session-test-support.ts';
const root='docs/research/',path=root+'.stage-05-a-restore-draft-20260922.ts',source=readFileSync(path,'utf8');
const ts=createRequire(import.meta.url)('/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/typescript');
let serial=0;
async function evaluate(text=source){
 for(const file of ['platform/canonical-final-v12-model-profile.ts','deployment-binding-v4.ts'])text=text.replace("'../../skeleton/runtime/src/"+file+"'",JSON.stringify(pathToFileURL(resolve('skeleton/runtime/src/'+file)).href));
 const js=ts.transpileModule(text,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
 return import('data:text/javascript;base64,'+Buffer.from(js+'\nexport {A_STATE_SQL_CANDIDATE,A_RESTORE_SQL_CANDIDATE,A_RESTORE_KEYS_CANDIDATE,AStoredCorruptionCandidate,assertCompletedARestoreRowsCandidate};\n// '+serial++).toString('base64'));
}
const api=await evaluate();
const uuid=c=>c.repeat(8)+'-'+c.repeat(4)+'-'+c.repeat(4)+'-'+c.repeat(4)+'-'+c.repeat(12);
async function graph(t,driver='better-sqlite3'){
 const h=await createRealSessionGraphV12(t,driver,1,2);t.after(()=>{if(driver==='better-sqlite3'?h.db.open:h.db.isOpen){if(driver==='better-sqlite3'?h.db.inTransaction:h.db.isTransaction)h.db.exec('ROLLBACK');h.db.close();}});
 let epoch=1;
 return {...h,restore(){h.db.prepare('INSERT INTO local_workspace_restore_operations VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(uuid(String(epoch)),h.c.servicePrincipalId,'restore','test','/backup','/target','/fleet','sha256:'+'a'.repeat(64),'sha256:'+'b'.repeat(64),epoch,epoch+1,100-epoch);epoch++;}};
}
function read(h,sql){const s=h.db.prepare(sql);if('safeIntegers'in s)s.safeIntegers(true);else s.setReadBigInts(true);return s.all();}
function rows(h){return [read(h,api.A_STATE_SQL_CANDIDATE),read(h,api.A_RESTORE_SQL_CANDIDATE)];}
function check(r,a=api){return a.assertCompletedARestoreRowsCandidate(...r);}
function change(r,table,index,column,value,kind){const copy=r.map(rs=>rs.map(row=>({...row})));copy[table][index][column+'_value']=value;if(kind!==undefined)copy[table][index][column+'_storage']=kind;return copy;}
function nativeFault(h,action){h.db.exec('PRAGMA foreign_keys=OFF; SAVEPOINT restore_fault');try{
 for(const r of h.all("SELECT name FROM sqlite_schema WHERE type='trigger' AND tbl_name IN ('platform_authority_state','local_workspace_restore_operations')"))h.db.exec('DROP TRIGGER "'+r.name+'"');
 h.db.exec('PRAGMA ignore_check_constraints=ON');action();
}finally{h.db.exec('ROLLBACK TO restore_fault; RELEASE restore_fault; PRAGMA ignore_check_constraints=OFF; PRAGMA foreign_keys=ON');}}
test('exact binding prefix, private unfiltered 13-column projection and strict types',()=>{
 execFileSync(process.execPath,[root+'.stage-05-a-restore-render-20260922.mjs','--check']);assert(source.startsWith(readFileSync(root+'.stage-05-a-binding-draft-20260922.ts','utf8')));
 assert.equal(api.A_RESTORE_KEYS_CANDIDATE.length,26);assert(!/\bWHERE\b|\bLIMIT\b|\bJOIN\b|\bCOUNT\b/.test(api.A_RESTORE_SQL_CANDIDATE));
 const p=ts.createProgram([path],{strict:true,noEmit:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,moduleResolution:ts.ModuleResolutionKind.Bundler,allowImportingTsExtensions:true,types:['node'],typeRoots:[resolve('skeleton/runtime/node_modules/@types')],skipLibCheck:true});assert.deepEqual(ts.getPreEmitDiagnostics(p).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n')),[]);
 const sf=ts.createSourceFile(path,source,ts.ScriptTarget.Latest,true);assert(!sf.statements.some(n=>n.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)));
});
for(const driver of ['node:sqlite','better-sqlite3']){
 test(driver+': complete real zero/one/two restore lineage with decreasing clock and non-v4 canonical UUID',async t=>{
  const h=await graph(t,driver);check(rows(h));h.restore();check(rows(h));h.restore();const before=rows(h);check(before);assert.deepEqual(rows(h),before);assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
  assert.equal(before[0][0].deployment_epoch_value,3n);assert(before[1][1].created_at_ms_value<before[1][0].created_at_ms_value);
 });
 test(driver+': deletion/missing edge and unrelated current epoch are rejected even with clean FKs',async t=>{
  const h=await graph(t,driver);h.restore();h.restore();
  nativeFault(h,()=>{h.db.exec('DELETE FROM local_workspace_restore_operations WHERE expected_deployment_epoch=1');assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});
  nativeFault(h,()=>{h.db.exec('UPDATE platform_authority_state SET deployment_epoch=4');assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': malformed original text, illegal +1 edge and nonpositive physical rowid reject',async t=>{
  const h=await graph(t,driver);h.restore();
  for(const sql of ["UPDATE local_workspace_restore_operations SET trace_id=CAST(x'C328' AS TEXT)",'UPDATE local_workspace_restore_operations SET claimed_deployment_epoch=3','UPDATE local_workspace_restore_operations SET rowid=-1'])nativeFault(h,()=>{h.db.exec(sql);assert.throws(()=>check(rows(h)),api.AStoredCorruptionCandidate);});check(rows(h));
 });
 test(driver+': service-parent proof remains dependent on the exact structural/FK and PS gate',async t=>{
  const h=await graph(t,driver);h.restore();nativeFault(h,()=>{h.db.exec("UPDATE local_workspace_restore_operations SET service_principal_id='absent-service'");check(rows(h));assert(h.all('PRAGMA foreign_key_check').some(r=>r.table==='local_workspace_restore_operations'));});assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
 });
}
test('all storage tags, canonical UUID/full digests, text bounds and lossless signed64 domains',async t=>{
 const h=await graph(t);h.restore();const r=rows(h);
 for(const key of api.A_RESTORE_KEYS_CANDIDATE.filter(k=>k.endsWith('_storage')))assert.throws(()=>check(change(r,1,0,key.slice(0,-8),null,'null')),api.AStoredCorruptionCandidate);
 for(const c of ['limits_digest','immutable_input_digest'])for(const v of ['a'.repeat(64),'sha256:'+'A'.repeat(64),'sha256:'+'a'.repeat(64)+'\0'])assert.throws(()=>check(change(r,1,0,c,Buffer.from(v))),api.AStoredCorruptionCandidate);
 for(const v of [uuid('A'),uuid('a')+'\0','not-a-uuid'])assert.throws(()=>check(change(r,1,0,'restore_operation_id',Buffer.from(v))),api.AStoredCorruptionCandidate);
 for(const c of ['canonical_backup_root','canonical_target_root','canonical_fleet_spec_path']){check(change(r,1,0,c,Buffer.from('/'+'a'.repeat(4095))));assert.throws(()=>check(change(r,1,0,c,Buffer.alloc(4097,97))),api.AStoredCorruptionCandidate);}
 for(const c of ['service_principal_id','trace_id','reason']){check(change(r,1,0,c,Buffer.from('\uFEFFseed')));assert.throws(()=>check(change(r,1,0,c,Buffer.from('x\0y'))),api.AStoredCorruptionCandidate);}
 for(const value of [0,1n<<63n])assert.throws(()=>check(change(r,1,0,'created_at_ms',value)),/lossless/);
 check(change(r,1,0,'created_at_ms',(1n<<63n)-1n));assert.throws(()=>check(change(r,1,0,'created_at_ms',-1n)),api.AStoredCorruptionCandidate);
});
test('duplicates, discontinuity, unordered/extra history and empty-history epoch mismatch reject',async t=>{
 const h=await graph(t);h.restore();h.restore();const r=rows(h);
 for(const [i,c,v]of [[1,'rowid',r[1][0].rowid_value],[1,'restore_operation_id',r[1][0].restore_operation_id_value],[1,'expected_deployment_epoch',1n],[1,'claimed_deployment_epoch',4n]])assert.throws(()=>check(change(r,1,i,c,v)),api.AStoredCorruptionCandidate,c);
 assert.throws(()=>check([r[0],[...r[1]].reverse()]),api.AStoredCorruptionCandidate);
 assert.throws(()=>check([r[0],[...r[1],r[1][1]]]),api.AStoredCorruptionCandidate);
 assert.throws(()=>check([r[0],[]]),api.AStoredCorruptionCandidate);
});
test('four executed lineage/identity mutants demonstrate required checks',async t=>{
 const h=await graph(t);h.restore();h.restore();const r=rows(h);
 const cases=[
  ['if(nextExpected!==deploymentEpoch)aCorruptCandidate();',change(r,0,0,'deployment_epoch',4n)],
  ['if(identities.has(id))aCorruptCandidate();',change(r,1,1,'restore_operation_id',r[1][0].restore_operation_id_value)],
  ['if(storageIds.has(storageId))aCorruptCandidate();',change(r,1,1,'rowid',r[1][0].rowid_value)],
  ['if(expected!==nextExpected||expected===(1n<<63n)-1n)aCorruptCandidate();',[r[0],r[1].slice(1)]],
 ];
 for(const [needle,damaged]of cases){assert.equal(source.split(needle).length,2);assert.throws(()=>check(damaged),api.AStoredCorruptionCandidate);assert.equal(check(damaged,await evaluate(source.replace(needle,';'))),undefined);}
});
