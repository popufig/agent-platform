/** Isolated complete-declaration probes; no fake physical parents or external retirement workflow. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_OBJECTS } from "./session-startup-v12-schema.ts";
import { SESSION_WORKSPACE_V12_SCHEMA_OBJECTS } from "./session-workspace-v12-schema.ts";
type Obj=Readonly<{type:string;name:string;table:string;sql:string}>;
const path="./session-retirement-v12-schema.ts";
let objects:readonly Obj[]=[];
try{objects=(await import(path)).SESSION_RETIREMENT_V12_SCHEMA_OBJECTS;}
catch(error){if((error as {code?:string}).code!=="ERR_MODULE_NOT_FOUND")throw error;}
const S=["org_id","agent_id","session_id"];
function declared(table:string){const o=objects.find(o=>o.type==="table"&&o.name===table);assert.ok(o,`missing complete retirement owner: ${table}`);return o;}
function checks(sql:string):string[]{
  const values:string[]=[];for(let start=0;(start=sql.indexOf("CHECK (",start))>=0;){
    const from=start+6;let depth=0,end=from,quote=false;for(;end<sql.length;end++){
      const c=sql[end];if(c==="'"){if(quote&&sql[end+1]==="'"){end++;continue;}quote=!quote;}
      else if(!quote){if(c==="(")depth++;else if(c===")"&&--depth===0)break;}
    }assert.ok(end<sql.length);values.push(sql.slice(from,end+1));start=end+1;
  }return values;
}
function predicate(name:string):string{
  const source=objects.find(o=>o.type==="trigger"&&o.name===name)?.sql;assert.ok(source,name);
  const match=source.match(/\nWHEN ([\s\S]+)\nBEGIN SELECT RAISE/u);assert.ok(match,name);return match[1]!;
}
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){const db=driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for(const o of [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS,...SESSION_ROUTE_V12_SCHEMA_OBJECTS,...SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS,...SESSION_STARTUP_V12_SCHEMA_OBJECTS,...SESSION_WORKSPACE_V12_SCHEMA_OBJECTS,...objects])db.exec(o.sql);
    return db;
  }
  for(const [table,id]of [["scope_drains","drain_id"],["route_retirements","retirement_id"]] as const)
    test(`${driver}: ${table} full STRICT rowid and conflict identities`,()=>{
      const source=declared(table).sql,db=open();try{
        assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object},{wr:0,strict:1});
        const cols=db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?)").all(table) as Array<{name:string;notnull:number;dflt_value:unknown}>;
        assert.equal(cols.find(c=>c.name===id)?.notnull,1);assert.ok(cols.every(c=>c.dflt_value===null));
        assert.doesNotMatch(source,/\b(?:config_revision|lease_secret_hash|lease_expires_at_ms)\b/u);
        const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(i=>
          (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as Array<{name:string;coll:string}>).map(c=>{assert.equal(c.coll,"BINARY");return c.name;}));
        for(const expected of table==="scope_drains"?[["scope_id","scope_epoch"],["drain_id","scope_id","scope_epoch","batch_id","deployment_epoch"]]:[[...S,"retirement_id"],["route_id"],["compute_lost_operation_id"],["capture_operation_id"]])
          assert.ok(keys.some(k=>JSON.stringify(k)===JSON.stringify(expected)),expected.join(","));
        assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n,0);
      }finally{db.close();}
    });
  test(`${driver}: drain has exact common-child cycle and unique guard ownership`,()=>{
    const source=declared("scope_drains").sql,db=open();try{
      assert.match(source,/REFERENCES fleet_scope_lifecycle_child_ref\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
      assert.equal(db.prepare("SELECT * FROM pragma_foreign_key_list('scope_drains') WHERE [table]='fleet_scope_lifecycle_child_ref'").all().length,8);
      for(const name of ["scope_drains_scope_claim_link_immutable","scope_drains_retained","scope_drains_rotate_ownership_immutable","scope_drains_rotate_owned_retained"])
        assert.ok(!objects.some(o=>o.name===name),`${name} must stay with retained scope/rotate owner`);
    }finally{db.close();}
  });
  test(`${driver}: retirement closes full drain, route/C, source/captured proofs, candidate and capture operation`,()=>{
    declared("route_retirements");const db=open();try{
      const rows=db.prepare("SELECT id,[table],[from],[to] FROM pragma_foreign_key_list('route_retirements') ORDER BY id,seq").all() as Array<{id:number;table:string;from:string;to:string}>;
      for(const [parent,width]of [["scope_drains",5],["route_generations",10],["platform_session_workspace_versions",8],["platform_workspace_manifest_candidates",4],["workspace_operations",4]] as const)
        assert.equal(rows.filter(r=>r.table===parent).length,width,parent);
      for(const parent of ["route_generations","platform_workspace_manifest_candidates","workspace_operations"])
        assert.deepEqual(rows.filter(r=>r.table===parent).slice(0,3).map(r=>r.from),S);
    }finally{db.close();}
  });
  test(`${driver}: both exact X fragments reject all partial ownership masks`,()=>{
    const db=open();try{
      for(const [table,id,kind]of [["scope_drains","drain_id","DRAIN"],["route_retirements","retirement_id","RETIREMENT"]]){
        const expr=checks(declared(table!).sql).find(c=>c.includes("rotate_operation_id IS NULL"));assert.ok(expr);
        const names=(db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*' ORDER BY cid").all(table!) as Array<{name:string}>).map(c=>c.name);assert.equal(names.length,13);
        const q=db.prepare(`WITH proposed(${id},${names.join(",")}) AS (VALUES (?,${names.map(()=>"?").join(",")})) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        const full=names.map(n=>n==="rotate_scope_claim_kind"?"ROTATE":n==="rotate_scope_claim_shape"?"ROTATE_ACTIVE":n==="rotate_child_kind"?kind!:n==="rotate_child_authority_id"?"owner":"value");
        for(let mask=0;mask<8192;mask++)assert.equal((q.get("owner",...full.map((v,i)=>mask&(1<<i)?v:null)) as {accepted:number}).accepted,mask===0||mask===8191?1:0);
        assert.equal((q.get("other",...full) as {accepted:number}).accepted,0);
      }
    }finally{db.close();}
  });
  test(`${driver}: retirement CAPTURED receipt cannot pass with NULL version or missing capture operation`,()=>{
    const expr=checks(declared("route_retirements").sql).find(c=>c.includes("state IN ('DRAINING', 'BOUND', 'FROZEN')"));assert.ok(expr);
    const fields=["state","captured_manifest_id","captured_workspace_revision","capture_operation_id","outcome","compute_lost_operation_id","compute_lost_service_principal_id","compute_lost_trace_id","compute_lost_reason","compute_lost_input_digest","compute_lost_at_ms"];
    const db=open();try{
      const q=db.prepare(`WITH proposed(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")})) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      const good=["CAPTURED","manifest",1,"capture","CAPTURED",null,null,null,null,null,null];
      assert.equal((q.get(...good) as {accepted:number}).accepted,1);
      for(const index of [1,2,3,4]){const bad=[...good];bad[index]=null;assert.equal((q.get(...bad) as {accepted:number}).accepted,0,fields[index]);}
      const lost=["COMPUTE_LOST",null,null,null,"COMPUTE_LOST","loss","service","trace","reason","a".repeat(64),2];
      assert.equal((q.get(...lost) as {accepted:number}).accepted,1);
      for(let index=5;index<11;index++){const bad=[...lost];bad[index]=null;assert.equal((q.get(...bad) as {accepted:number}).accepted,0,fields[index]);}
    }finally{db.close();}
  });
  test(`${driver}: retirement state predicate rejects every unlisted transition`,()=>{
    const db=open();try{
      const q=db.prepare(`WITH old(state) AS (VALUES (?)),new(state) AS (VALUES (?)) SELECT (${predicate("route_retirements_state_monotonic")}) AS rejected FROM old,new`);
      const states=["DRAINING","BOUND","FROZEN","CAPTURED","COMPUTE_LOST","REMOVED","CLEANED"];
      const legal=new Set(["DRAINING:BOUND","BOUND:FROZEN","BOUND:COMPUTE_LOST","FROZEN:CAPTURED","FROZEN:COMPUTE_LOST","CAPTURED:REMOVED","COMPUTE_LOST:REMOVED","REMOVED:CLEANED"]);
      for(const before of states)for(const after of states)assert.equal((q.get(before,after) as {rejected:number}).rejected,
        before===after&&before!=="CLEANED"||legal.has(`${before}:${after}`)?0:1,`${before}:${after}`);
    }finally{db.close();}
  });
  test(`${driver}: receipt-phase predicate admits observations only at their exact edge`,()=>{
    const db=open();try{
      const fields=["state","container_id","workspace_root","base_image_digest","captured_manifest_id","captured_workspace_revision","capture_operation_id","compute_lost_operation_id","compute_lost_service_principal_id","compute_lost_trace_id","compute_lost_reason","compute_lost_input_digest","compute_lost_at_ms"];
      const cte=(name:string)=>`${name}(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")}))`;
      const q=db.prepare(`WITH ${cte("old")},${cte("new")} SELECT (${predicate("route_retirements_receipt_phase")}) AS rejected FROM old,new`);
      const states=["DRAINING","BOUND","FROZEN","CAPTURED","COMPUTE_LOST","REMOVED","CLEANED"];
      for(let field=1;field<fields.length;field++)for(const before of states)for(const after of states){
        const old:Array<string|null>=[before,...fields.slice(1).map(()=>null)];const next=[after,...old.slice(1)];next[field]="observation";
        const allowed=field<=3?before==="DRAINING"&&after==="BOUND":field<=6?before==="FROZEN"&&after==="CAPTURED":(before==="BOUND"||before==="FROZEN")&&after==="COMPUTE_LOST";
        assert.equal((q.get(...old,...next) as {rejected:number}).rejected,allowed?0:1,`${fields[field]} ${before}:${after}`);
      }
    }finally{db.close();}
  });
  test(`${driver}: mutable unique receipt guard rejects another row but not its own rowid`,()=>{
    const db=open();try{
      const q=db.prepare(`WITH old(rowid) AS (VALUES (?)),new(compute_lost_operation_id,capture_operation_id) AS (VALUES (?,?)),
        route_retirements(rowid,compute_lost_operation_id,capture_operation_id) AS (VALUES (?,?,?))
        SELECT (${predicate("route_retirements_receipt_no_replace")}) AS rejected FROM old,new`);
      for(const field of [0,1]){
        const pair=field===0?["loss",null]:[null,"capture"];
        assert.equal((q.get(1,...pair,2,...pair) as {rejected:number}).rejected,1,"other receipt retained before UPDATE OR REPLACE");
        assert.equal((q.get(1,...pair,1,...pair) as {rejected:number}).rejected,0,"same receipt is not a collision");
      }
      assert.equal((q.get(1,null,null,2,null,null) as {rejected:number}).rejected,0,"NULL unique selectors are not occupied");
      assert.equal((q.get(1,"fresh",null,2,"retained",null) as {rejected:number}).rejected,0,"distinct receipt control");
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n,0);
    }finally{db.close();}
  });
}
