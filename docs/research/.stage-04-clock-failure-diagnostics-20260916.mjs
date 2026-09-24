// Private read-only instrumentation; never production code or normal GREEN credit.
import {DatabaseSync} from 'node:sqlite';
import {createRequire} from 'node:module';
import {performance} from 'node:perf_hooks';
const require=createRequire('/Users/simon/Documents/code/agent-platform/skeleton/runtime/package.json');
const Better=require('better-sqlite3');
for(const [driver,Driver]of [['node:sqlite',DatabaseSync],['better-sqlite3',Better]]){
 const prepare=Driver.prototype.prepare;
 function snapshot(db){
  const rows=sql=>{try{return Reflect.apply(prepare,db,[sql]).all();}catch{return undefined;}};
  return {wall:Date.now(),mono:performance.now(),clock:rows("SELECT CAST((julianday('now')-2440587.5)*86400000 AS INTEGER) AS jd,CAST(unixepoch('subsec')*1000 AS INTEGER) AS ux"),
   auth:rows('SELECT status,created_at_ms,expires_at_ms,provider_expires_at_ms FROM web_auth_sessions'),
   startups:rows('SELECT phase,updated_at_ms,allocation_observed_at_ms,health_observed_at_ms FROM prepared_route_startups'),
   retirement:rows('SELECT state,created_at_ms,updated_at_ms,capture_finished_at_ms FROM platform_session_route_retirements')};
 }
 Object.defineProperty(Driver.prototype,'prepare',{configurable:true,writable:true,value:function(sql,...args){
  const statement=Reflect.apply(prepare,this,[sql,...args]);const db=this;
  if(/UPDATE prepared_route_startups SET phase=|UPDATE platform_session_route_retirements SET state='REMOVING'/.test(sql)){
   const run=statement.run;
   Object.defineProperty(statement,'run',{configurable:true,value:function(...bindings){const before=snapshot(db);try{return Reflect.apply(run,this,bindings);}catch(error){
    if(/startup update time cannot decrease|Session-local retirement transitions require their complete phase graph/.test(error.message))
      process.stderr.write('STAGE4_CLOCK_DIAGNOSTIC '+JSON.stringify({driver,sql,before,after:snapshot(db),error:error.message})+'\n');
    throw error;
   }}});
  }
  if(sql.includes('identity AS MATERIALIZED')&&sql.includes('auth.created_at_ms <= clock.now_ms')){
   const get=statement.get;
   Object.defineProperty(statement,'get',{configurable:true,value:function(...bindings){const before=snapshot(db);const row=Reflect.apply(get,this,bindings);
    if(row?.kind==='UNAUTHENTICATED')process.stderr.write('STAGE4_IDENTITY_DIAGNOSTIC '+JSON.stringify({driver,before,after:snapshot(db),row},(_k,v)=>typeof v==='bigint'?v.toString():v)+'\n');return row;
   }});
  }
  return statement;
 }});
}
