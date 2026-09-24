// Exact declaration/scalar projections only: no fabricated parents or authority row DML.
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import test from 'node:test';
const root=process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const BetterSqlite=createRequire(root+'/package.json')('better-sqlite3');
const {SESSION_EXECUTION_V12_SCHEMA_OBJECTS:PSE,SESSION_EXECUTION_V12_DATABASE_NOW_MS_SQL:NOW}=await import(root+'/src/platform/session-execution-v12-schema.ts');
const ordinary=await import(root+'/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts');
const ordinaryObjects=Object.values(ordinary).find(v=>Array.isArray(v)&&v.some(o=>o.name==='platform_ordinary_admin_mutation_purposes'));
assert.ok(ordinaryObjects);
const {SESSION_STARTUP_V12_SCHEMA_OBJECTS:START}=await import(root+'/src/platform/session-startup-v12-schema.ts');
const {SESSION_RETIREMENT_V12_SCHEMA_OBJECTS:RETIRE}=await import(root+'/src/platform/session-retirement-v12-schema.ts');
const {SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS:GUARDS}=await import(root+'/src/platform/session-authority-v12-cross-guards.ts');
const MAX=9223372036854775807n, DAY30=2592000000n, UUID='abcdefab-abcd-4abc-8abc-abcdefabcdef';
function checks(sql){const out=[];for(let start=0;(start=sql.indexOf('CHECK (',start))>=0;){const from=start+6;let depth=0,end=from,quoted=false;
 for(;end<sql.length;end++){const c=sql[end];if(c==="'"){if(quoted&&sql[end+1]==="'"){end++;continue;}quoted=!quoted;}else if(!quoted){if(c==='(')depth++;else if(c===')'&&--depth===0)break;}}
 assert.ok(end<sql.length);out.push(sql.slice(from,end+1));start=end+1;}return out;}
const table=(objects,name)=>{const o=objects.find(o=>o.type==='table'&&o.name===name);assert.ok(o);return o.sql;};
const exact=(sql,match)=>{const found=checks(sql).filter(c=>c.includes(match));assert.equal(found.length,1,match);return found[0];};
function project(db,expr,columns){return db.prepare('SELECT (('+expr+') IS NOT 0) AS admitted FROM (SELECT '+columns.map(c=>'? AS '+c).join(',')+')');}

for(const driver of ['node:sqlite','better-sqlite3']) {
 const open=()=>driver==='node:sqlite'?new DatabaseSync(':memory:'):new BetterSqlite(':memory:');
 const retirement=table(RETIRE,'platform_session_route_retirements'),sr=table(START,'platform_session_route_startup_recoveries'),rr=table(RETIRE,'platform_session_route_retirement_recoveries');
 for(const [label,columns,extraColumns,extraValues]of[
  ['freeze',['frozen_container_id','frozen_workspace_root','frozen_base_image_digest','frozen_running','frozen_paused','freeze_observed_at_ms','freeze_binding_digest'],[],[]],
  ['terminal',['terminal_admin_operation_id','terminal_deployment_epoch','terminal_source_row_version','terminal_service_principal_id','terminal_trace_id','terminal_input_digest','terminal_intended_at_ms'],[],[]],
  ['capture',['captured_workspace_version','captured_manifest_id','captured_at_ms'],[],[]],
  ['removal',['removed_container_id','compute_absent_at_ms','removal_binding_digest'],['frozen_container_id'],['x']],
 ]) test(driver+': exact retirement '+label+' complete null-mask matrix',()=>{const db=open();try{
  const expr=exact(retirement,columns[0]+' IS NULL AND '+columns[1]+' IS NULL');const q=project(db,expr,[...columns,...extraColumns]);
  for(let mask=0;mask<2**columns.length;mask++) assert.equal(q.get(...columns.map((c,i)=>mask&(1<<i)?'x':null),...extraValues).admitted,mask===0||mask===2**columns.length-1?1:0,label+' mask '+mask);
 }finally{db.close();}});
 test(driver+': exact retirement completed residue null-mask matrix',()=>{const db=open();try{
  const expr=exact(retirement,"state='COMPLETED' AND selected_recovery_id IS NULL AND residue_cleaned_at_ms IS NOT NULL");const cols=['residue_cleaned_at_ms','residue_binding_digest','completed_at_ms'];const q=project(db,expr,['state','selected_recovery_id',...cols]);
  for(const state of['INTENDED','COMPLETED','RETURNED_SOURCE'])for(const selected of[null,UUID])for(let mask=0;mask<8;mask++)assert.equal(q.get(state,selected,...cols.map((c,i)=>mask&(1<<i)?'x':null)).admitted,mask===(state==='COMPLETED'&&selected===null?7:0)?1:0);
 }finally{db.close();}});
 test(driver+': exact retirement recovery HOT/COLD observation null-mask matrix',()=>{const db=open();try{
  const expr=exact(rr,'outcome IS NULL AND observed_container_id IS NULL');const cols=['outcome','observed_container_id','observed_workspace_root','observed_base_image_digest','observed_running','observed_paused','observed_at_ms','observation_binding_digest'];const q=project(db,expr,cols);
  for(const outcome of['HOT','COLD'])for(let mask=0;mask<256;mask++){const vals=[outcome,'x','x','x',outcome==='HOT'?1:0,0,1,'x'];const full=outcome==='HOT'?255:255-(1<<5);assert.equal(q.get(...vals.map((v,i)=>mask&(1<<i)?v:null)).admitted,mask===0||mask===full?1:0,outcome+' '+mask);}
 }finally{db.close();}});
 for(const[name,sql,live,terminal]of[['startup',sr,['RUNNING','CLEANING','OBSERVED'],['COMPLETE','ABORTED','EXPIRED']],['retirement',rr,['RUNNING','OBSERVED'],['COMPLETED','ABORTED','EXPIRED']]])test(driver+': exact '+name+' recovery terminal time null matrix',()=>{const db=open();try{
  const expr=exact(sql,'AND finished_at_ms IS NULL');const q=project(db,expr,['state','finished_at_ms']);for(const state of[...live,...terminal])for(const finished of[null,1])assert.equal(q.get(state,finished).admitted,(live.includes(state)?finished===null:finished!==null)?1:0);
 }finally{db.close();}});
 test(driver+': exact retirement recovery cleanup null matrix',()=>{const db=open();try{
  const expr=exact(rr,"state='COMPLETED' AND cleanup_at_ms IS NOT NULL");const q=project(db,expr,['state','cleanup_at_ms','cleanup_binding_digest']);for(const state of['RUNNING','OBSERVED','COMPLETED','ABORTED','EXPIRED'])for(let mask=0;mask<4;mask++)assert.equal(q.get(state,mask&1?1:null,mask&2?'x':null).admitted,mask===(state==='COMPLETED'?3:0)?1:0);
 }finally{db.close();}});
 test(driver+': exact startup cleanup 17-field exhaustive null matrix',()=>{const db=open();try{
  const expr=exact(sr,'cleanup_outcome IS NULL AND observed_container_id IS NULL');const cols=['cleanup_outcome','observed_container_id','observed_container_name','observed_workspace_root','observed_bootstrap_root','observed_staging_root','observed_image_digest','observed_label_set_digest','observed_mount_set_digest','observed_running','observation_binding_digest','observed_at_ms','bootstrap_residue_free','workspace_residue_free','staging_residue_free','residue_checked_at_ms','residue_binding_digest'];const q=project(db,expr,[...cols,'state','cleanup_started_at_ms','updated_at_ms']);const full=2**cols.length-1;
  for(const outcome of['ABSENT','REMOVED']){const vals=[outcome,'x','x','x','x','x','x','x','x',0,'x',2,1,1,1,3,'x'];for(let mask=0;mask<=full;mask++)assert.equal(q.get(...vals.map((v,i)=>mask&(1<<i)?v:null),'OBSERVED',1,3).admitted,mask===full||(outcome==='ABSENT'&&mask===(full-2))?1:0,outcome+' '+mask);}
  assert.equal(q.get(...cols.map(()=>null),'RUNNING',null,3).admitted,1);
 }finally{db.close();}});
 test(driver+': exact startup and recovery integer declaration edge inventory',()=>{const db=open();try{
  for(const [name,objects]of[['platform_session_route_startups',START],['platform_session_route_startup_recoveries',START],['platform_session_route_retirements',RETIRE],['platform_session_route_retirement_recoveries',RETIRE]]){
   const sql=table(objects,name);for(const col of['source_row_version','recovery_epoch']){const line=sql.split('\n').find(l=>l.trimStart().startsWith(col+' INTEGER'));assert.ok(line);const expr=checks(line)[0];assert.ok(expr);const q=project(db,expr,[col]);const lower=col==='recovery_epoch'&&!name.endsWith('_recoveries')?0n:1n;const upper=expr.includes('<9223372036854775807')?MAX-1n:MAX;
    for(const[value,expected]of[[lower-1n,0],[lower,1],[upper,1],[MAX,upper===MAX?1:0]])assert.equal(q.get(value).admitted,expected,name+' '+col+' '+value);
   }
  }
  // Integer affinity/reachable histories are separate; exact finite-domain predicates only.
  const startup=table(START,'platform_session_route_startups');const source=exact(startup,'source_row_version>=1 AND');const next=exact(startup,'restoring_row_version=source_row_version+1');const q=project(db,source+' AND '+next,['source_row_version','restoring_row_version']);assert.equal(q.get(MAX-1n,MAX).admitted,1);assert.equal(q.get(MAX,MAX).admitted,0);
 }finally{db.close();}});
}
