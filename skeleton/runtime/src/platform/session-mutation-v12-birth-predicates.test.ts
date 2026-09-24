/** Exact mutation-birth predicate matrix; CTE evidence is not real Turn or lifecycle admission. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_MUTATION_V12_SCHEMA_OBJECTS } from "./session-mutation-v12-schema.ts";

type Row=Record<string,string|number|null>;
type Rows=Record<string,Row>;
const object=SESSION_MUTATION_V12_SCHEMA_OBJECTS.find(o=>o.name==="mutations_session_birth_authority");assert.ok(object);
assert.match(object.sql,/BEFORE INSERT/u);assert.doesNotMatch(object.sql,/\b(?:UPDATE|DELETE)\b/u);
const condition=object.sql.slice(object.sql.indexOf("WHEN ")+5,object.sql.indexOf("\nBEGIN"));
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){return driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");}
  function rows():Rows{return{
    proposed:{org_id:"o",agent_id:"a",session_id:"s",turn_id:"m",kind:"TURN",purpose:"INTERACTION_TURN",admission_deployment_epoch:4,
      transcript_base_version:0,transcript_base_head:null,workspace_base_version:0,workspace_base_manifest_id:null,
      config_version:3,model_profile_digest:"model",expected_row_version:null,expected_lifecycle_state:null,expected_previous_reconciliation_id:null},
    platform_session_execution:{org_id:"o",agent_id:"a",session_id:"s",current_turn_id:"m",current_admin_operation_id:null,admission_state:"OPEN",
      transcript_version:0,committed_transcript_head:null,workspace_version:0,workspace_manifest_id:null,row_version:1,lifecycle_state:"NEW",last_lifecycle_reconciliation_id:null},
    platform_sessions:{org_id:"o",agent_id:"a",session_id:"s",status:"ACTIVE"},
    platform_agents:{org_id:"o",agent_id:"a",status:"ACTIVE",current_config_version:3},
    platform_authority_state:{singleton:1,deployment_epoch:4,model_profile_digest:"model"},
  };}
  function rejects(db:ReturnType<typeof open>,data:Rows):number{
    const params=Object.values(data).flatMap(row=>Object.values(row));
    const ctes=Object.entries(data).map(([name,row])=>name+"("+Object.keys(row).join(",")+") AS (VALUES ("+Object.keys(row).map(()=>"?").join(",")+"))");
    return(db.prepare("WITH "+ctes.join(",")+" SELECT ("+condition+") AS rejected FROM proposed AS NEW").get(...params) as {rejected:number}).rejected;
  }
  test(driver+": Turn birth requires exact current product, owner, proof, C and model selectors",()=>{
    const db=open(),data=rows();
    try{
      assert.equal(rejects(db,data),0);
      for(const table of ["platform_sessions","platform_agents","platform_authority_state"])
        for(const [field,value]of Object.entries(data[table]!))
          assert.equal(rejects(db,{...data,[table]:{...data[table],[field]:typeof value==="number"?value+1:"wrong"}}),1,table+"."+field);
      for(const field of ["org_id","agent_id","session_id","current_turn_id","current_admin_operation_id","admission_state",
        "transcript_version","committed_transcript_head","workspace_version","workspace_manifest_id"])
        assert.equal(rejects(db,{...data,platform_session_execution:{...data.platform_session_execution,[field]:"wrong"}}),1,field);
      for(const field of ["config_version","model_profile_digest"])
        assert.equal(rejects(db,{...data,proposed:{...data.proposed,[field]:null}}),1,field);
    }finally{db.close();}
  });
  test(driver+": Admin birth admits only its exact post-CAS snapshot and closed admission-purpose matrix",()=>{
    const db=open(),data=rows();
    data.proposed={...data.proposed,kind:"ADMIN",purpose:"COMPACTION",model_profile_digest:null,expected_row_version:1,expected_lifecycle_state:"NEW"};
    data.platform_session_execution={...data.platform_session_execution,current_turn_id:null,current_admin_operation_id:"m"};
    try{
      assert.equal(rejects(db,data),0);
      for(const field of ["expected_row_version","expected_lifecycle_state","expected_previous_reconciliation_id"])
        assert.equal(rejects(db,{...data,proposed:{...data.proposed,[field]:"wrong"}}),1,field);
      for(const purpose of ["CONFIG_RELOAD","COMPACTION","TREE_NAVIGATION","RESUME_EVENT","HIBERNATE","RESTORE","ROUTE_REPLACE",
        "ROUTE_RETIRE","SESSION_LAZY_RECOVERY","SCOPE_DRAIN","WORKSPACE_CAPTURE","STARTUP","CLEANUP"]){
        const admission=["CONFIG_RELOAD","COMPACTION","TREE_NAVIGATION","RESUME_EVENT"].includes(purpose)?"OPEN":"DRAINING";
        const candidate:Rows={...data,proposed:{...data.proposed,purpose},platform_session_execution:{...data.platform_session_execution,admission_state:admission}};
        assert.equal(rejects(db,candidate),0,purpose);
        assert.equal(rejects(db,{...candidate,platform_session_execution:{...candidate.platform_session_execution,admission_state:admission==="OPEN"?"DRAINING":"OPEN"}}),1,purpose+" wrong admission");
      }
      assert.equal(rejects(db,{...data,proposed:{...data.proposed,purpose:"OTHER_DECLARED"}}),1);
      assert.equal(rejects(db,{...data,platform_session_execution:{...data.platform_session_execution,current_turn_id:"m"}}),1,"dual ownership");
    }finally{db.close();}
  });
}
