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
for(const driver of ['node:sqlite','better-sqlite3']){
 const open=()=>driver==='node:sqlite'?new DatabaseSync(':memory:'):new BetterSqlite(':memory:');
 test(driver+': expiry reserves exact integer successor capacity',()=>{const db=open();try{
  const guard=GUARDS.find(o=>o.name==='mutations_workspace_expiry_birth_exact').sql;
  const reserve=guard.match(/o\.expected_row_version<=9223372036854775805/u)?.[0],successor=guard.match(/NEW\.workspace_base_version<9223372036854775807/u)?.[0];assert.ok(reserve&&successor);
  const r=db.prepare('SELECT ('+reserve+') AS admitted,typeof(o.expected_row_version+2) AS terminal_type FROM (SELECT ? AS expected_row_version) o');
  for(const [value,expected]of[[1n,1],[MAX-2n,1],[MAX-1n,0],[MAX,0]]){const row=r.get(value);assert.equal(row.admitted,expected);if(expected)assert.equal(row.terminal_type,'integer');}
  const w=db.prepare('SELECT ('+successor+') AS admitted,typeof(NEW.workspace_base_version+1) AS successor_type FROM (SELECT ? AS workspace_base_version) NEW');
  for(const[value,expected]of[[0n,1],[MAX-1n,1],[MAX,0]]){const row=w.get(value);assert.equal(row.admitted,expected);if(expected)assert.equal(row.successor_type,'integer');}
  assert.equal(db.prepare('SELECT typeof(?+1) AS t').get(MAX).t,'real');
 }finally{db.close();}});
 test(driver+': exact expiry due arithmetic keeps integer and backwards boundaries',()=>{const db=open();try{
  const guard=GUARDS.find(o=>o.name==='mutations_workspace_expiry_birth_exact').sql;
  const begin=guard.indexOf('AND '+NOW+'>=p.workspace_last_used_at_ms'),end=guard.indexOf('AND p.transcript_version',begin);assert.ok(begin>0&&end>begin);
  const expr=guard.slice(begin+4,end).trim().replaceAll(NOW,'n.now');
  const q=db.prepare('SELECT ('+expr+') AS due FROM (SELECT ? AS now) n,(SELECT ? AS workspace_last_used_at_ms) p');
  for(const[now,used,expected]of[[0n,0n,0],[DAY30-1n,0n,0],[DAY30,0n,1],[DAY30+1n,0n,1],[0n,1n,0],[MAX,MAX-DAY30,1],[MAX,MAX-DAY30+1n,0],[MAX-1n,MAX,0]])assert.equal(q.get(now,used).due,expected);
 }finally{db.close();}});
 test(driver+': PSE nullable retention pair cannot bypass its exact CHECK',()=>{const db=open();try{
  const expr=exact(table(PSE,'platform_session_execution'),'workspace_last_used_at_ms IS NULL AND workspace_last_use_mutation_id IS NULL');
  const q=project(db,expr,['workspace_last_used_at_ms','workspace_last_use_mutation_id']);
  for(const[time,id,expected]of[[null,null,1],[0n,UUID,1],[MAX,UUID,1],[null,UUID,0],[0n,null,0],[-1n,UUID,0],[0.5,UUID,0],['0',UUID,0],[0n,UUID.toUpperCase(),0],[0n,'bad',0],[0n,UUID+'\0',0]])assert.equal(q.get(time,id).admitted,expected);
 }finally{db.close();}});
 test(driver+': ordinary purpose retention tuple is conditional and null-total',()=>{const db=open();try{
  const expr=exact(table(ordinaryObjects,'platform_ordinary_admin_mutation_purposes'),"purpose = 'WORKSPACE_EXPIRE'");
  const q=project(db,expr,['purpose','expected_workspace_last_used_at_ms','expected_workspace_last_use_mutation_id','expected_lifecycle_state','expected_row_version','route_id','target_config_version']);
  for(const purpose of ['CONFIG_RELOAD','COMPACTION','RESUME_EVENT','HIBERNATE','RESTORE','ROUTE_REPLACE','ROUTE_RETIRE','WORKSPACE_EXPIRE'])for(let mask=0;mask<4;mask++){
   const accepted=purpose==='WORKSPACE_EXPIRE'?mask===3:mask===0;
   assert.equal(q.get(purpose,mask&1?0n:null,mask&2?UUID:null,'COLD',1n,null,null).admitted,accepted?1:0,purpose+' '+mask);
  }
  for(const time of[-1n,0.5,'0'])assert.equal(q.get('WORKSPACE_EXPIRE',time,UUID,'COLD',1n,null,null).admitted,0);
  for(const v of[MAX-1n,MAX])assert.equal(q.get('WORKSPACE_EXPIRE',0n,UUID,'COLD',v,null,null).admitted,0);
  assert.equal(q.get('WORKSPACE_EXPIRE',0n,UUID,'COLD',MAX-2n,null,null).admitted,1);
 }finally{db.close();}});
 for(const[name,objects,third]of[['platform_session_route_startups',START,'original_abandoned_status'],['platform_session_route_retirements',RETIRE,'recovery_source_state']])test(driver+': '+name+' recovery selector null tuple',()=>{const db=open();try{
  const expr=exact(table(objects,name),'recovery_epoch=0 AND selected_recovery_id IS NULL');
  const q=project(db,expr,['recovery_epoch','selected_recovery_id',third,'state']);
  for(const epoch of[0n,1n,2n])for(let mask=0;mask<4;mask++){
   const expected=epoch===0n?mask===0:mask===3;
   assert.equal(q.get(epoch,mask&1?UUID:null,mask&2?(third==='original_abandoned_status'?'ABORTED':'INTENDED'):null,epoch===0n?'INTENDED':'RECOVERING').admitted,expected?1:0);
  }
 }finally{db.close();}});
 for(const[name,objects]of[['platform_session_route_startup_recoveries',START],['platform_session_route_retirement_recoveries',RETIRE]])test(driver+': '+name+' first/successor predecessor null key',()=>{const db=open();try{
  const expr=exact(table(objects,name),'recovery_epoch=1 AND previous_recovery_id IS NULL');
  const q=project(db,expr,['recovery_epoch','previous_recovery_id']);
  for(const[epoch,id,expected]of[[1n,null,1],[1n,UUID,0],[2n,null,0],[2n,UUID,1],[0n,null,0],[0n,UUID,0]])assert.equal(q.get(epoch,id).admitted,expected);
 }finally{db.close();}});
}
