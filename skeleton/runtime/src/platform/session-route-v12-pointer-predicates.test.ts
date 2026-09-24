/** Exact SQL predicate coverage only; CTE rows are not physical parents or lifecycle workflows. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./session-authority-v12-cross-guards.ts";

type Row=Record<string,string|number|null>;
type Rows=Record<string,Row>;
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){return driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");}
  function rejects(db:ReturnType<typeof open>,name:string,rows:Rows):number{
    const object=SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS.find(o=>o.name===name);assert.ok(object,name);
    assert.match(object.sql,/BEFORE UPDATE/u);
    const condition=object.sql.slice(object.sql.indexOf("WHEN ")+5,object.sql.indexOf("\nBEGIN"));
    const params=Object.values(rows).flatMap(row=>Object.values(row));
    const ctes=Object.entries(rows).map(([name,row])=>name+"("+Object.keys(row).join(",")+") AS (VALUES ("+Object.keys(row).map(()=>"?").join(",")+"))");
    return (db.prepare("WITH "+ctes.join(",")+" SELECT ("+condition+") AS rejected FROM proposed AS NEW CROSS JOIN previous AS OLD").get(...params) as {rejected:number}).rejected;
  }
  test(driver+": current pointer distinguishes retaining DRAINING from selecting it",()=>{
    const db=open(),name="platform_session_execution_current_route_exact";
    const rows:Rows={proposed:{org_id:"o",agent_id:"a",session_id:"s",current_route_id:"r",current_generation:5},
      previous:{current_route_id:null,current_generation:null},
      route_generations:{org_id:"o",agent_id:"a",session_id:"s",route_id:"r",generation:5,state:"ACTIVE"}};
    try{
      assert.equal(rejects(db,name,rows),0);
      for(const field of ["org_id","agent_id","session_id","route_id","generation"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,[field]:"wrong"}}),1,field);
      const draining={...rows,route_generations:{...rows.route_generations,state:"DRAINING"}};
      assert.equal(rejects(db,name,draining),1,"DRAINING cannot be newly selected");
      assert.equal(rejects(db,name,{...draining,previous:{current_route_id:"r",current_generation:5}}),0,"exact retained DRAINING pointer");
      assert.equal(rejects(db,name,{...draining,previous:{current_route_id:"r",current_generation:4}}),1);
      for(const state of ["PREPARED","FAILED","RETIRED"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,state}}),1,state);
    }finally{db.close();}
  });
  test(driver+": prepared pointer consumes its exact Session generation without forbidding gaps",()=>{
    const db=open(),name="platform_session_execution_prepared_route_exact";
    const rows:Rows={proposed:{org_id:"o",agent_id:"a",session_id:"s",prepared_route_id:"r",next_generation:6},
      previous:{unused:null},route_generations:{org_id:"o",agent_id:"a",session_id:"s",route_id:"r",generation:5,state:"PREPARED"}};
    try{
      assert.equal(rejects(db,name,rows),0);
      for(const field of ["org_id","agent_id","session_id","route_id"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,[field]:"wrong"}}),1,field);
      for(const generation of [6,7])assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,generation}}),1);
      for(const state of ["ACTIVE","DRAINING","FAILED","RETIRED"])
        assert.equal(rejects(db,name,{...rows,route_generations:{...rows.route_generations,state}}),1,state);
      assert.equal(rejects(db,name,{...rows,proposed:{...rows.proposed,next_generation:9}}),0,"safe subsequent counter gap");
    }finally{db.close();}
  });
  test(driver+": selected route reverse predicate permits detach and activation transients only",()=>{
    const db=open(),name="route_generations_selected_state";
    const rows:Rows={proposed:{org_id:"o",agent_id:"a",session_id:"s",route_id:"r",state:"RETIRED"},
      previous:{unused:null},platform_session_execution:{org_id:"o",agent_id:"a",session_id:"s",current_route_id:"r",prepared_route_id:null}};
    try{
      assert.equal(rejects(db,name,rows),1);
      assert.equal(rejects(db,name,{...rows,platform_session_execution:{...rows.platform_session_execution,current_route_id:null}}),0,"detached route is not retained by this guard");
      for(const state of ["ACTIVE","DRAINING"])
        assert.equal(rejects(db,name,{...rows,proposed:{...rows.proposed,state}}),0,state);
      const prepared={...rows,platform_session_execution:{...rows.platform_session_execution,current_route_id:null,prepared_route_id:"r"}};
      for(const state of ["PREPARED","ACTIVE"])
        assert.equal(rejects(db,name,{...prepared,proposed:{...rows.proposed,state}}),0,"prepared reference during "+state);
      for(const state of ["DRAINING","FAILED","RETIRED"])
        assert.equal(rejects(db,name,{...prepared,proposed:{...rows.proposed,state}}),1,state);
    }finally{db.close();}
  });
}
