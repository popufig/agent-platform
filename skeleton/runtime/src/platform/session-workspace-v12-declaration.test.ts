/** Complete declaration/expression probes only; no synthetic physical parent or operational API. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS } from "./session-lifecycle-v12-schema.ts";
import { SESSION_STARTUP_V12_SCHEMA_OBJECTS } from "./session-startup-v12-schema.ts";
type Obj=Readonly<{type:string;name:string;table:string;sql:string}>;
const path="./session-workspace-v12-schema.ts";
let objects:readonly Obj[]=[];
try {objects=(await import(path)).SESSION_WORKSPACE_V12_SCHEMA_OBJECTS;}
catch(error){if((error as {code?:string}).code!=="ERR_MODULE_NOT_FOUND")throw error;}
const S=["org_id","agent_id","session_id"];
const candidate="platform_workspace_manifest_candidates",operation="workspace_operations";
function declared(name:string){const o=objects.find(o=>o.type==="table"&&o.name===name);assert.ok(o,`missing complete Workspace owner: ${name}`);return o;}
function checks(sql:string):string[]{
  const values:string[]=[];
  for(let start=0;(start=sql.indexOf("CHECK (",start))>=0;){
    const from=start+6;let depth=0,end=from,quote=false;
    for(;end<sql.length;end++){
      const c=sql[end];if(c==="'"){if(quote&&sql[end+1]==="'"){end++;continue;}quote=!quote;}
      else if(!quote){if(c==="(")depth++;else if(c===")"&&--depth===0)break;}
    }
    assert.ok(end<sql.length);values.push(sql.slice(from,end+1));start=end+1;
  }return values;
}
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){const db=driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for(const o of [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS,...SESSION_ROUTE_V12_SCHEMA_OBJECTS,...SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS,...SESSION_STARTUP_V12_SCHEMA_OBJECTS,...objects])db.exec(o.sql);
    return db;}
  for(const table of [candidate,operation])test(`${driver}: ${table} exact form and same-Session candidates`,()=>{
    const source=declared(table).sql,db=open();try{
      assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object},{wr:table===candidate?1:0,strict:1});
      const cols=db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?)").all(table) as Array<{name:string;notnull:number;dflt_value:unknown}>;
      for(const s of [...S,table===candidate?"manifest_id":"operation_id"])assert.equal(cols.find(c=>c.name===s)?.notnull,1);
      assert.ok(cols.every(c=>c.dflt_value===null));
      const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(i=>
        (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as Array<{name:string;coll:string}>).map(c=>{assert.equal(c.coll,"BINARY");return c.name;}));
      for(const key of table===candidate?[[...S,"manifest_generation"],[...S,"manifest_id"],["object_key"]]:[[...S,"operation_id"]])
        assert.ok(keys.some(k=>JSON.stringify(k)===JSON.stringify(key)),key.join(","));
      assert.doesNotMatch(source,/\b(?:workspace_session_state|config_revision|PUBLISHED)\b/u);
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n,0);
    }finally{db.close();}
  });
  test(`${driver}: candidate closes allocator, capture, proof and exact route/C parents`,()=>{
    declared(candidate);const db=open();try{
      const rows=db.prepare("SELECT id,[table],[from],[to] FROM pragma_foreign_key_list(?) ORDER BY id,seq").all(candidate) as Array<{id:number;table:string;from:string;to:string}>;
      for(const [parent,width]of [["platform_workspace_generation_allocators",3],["mutations",4],["workspace_operations",5],["platform_session_workspace_versions",4],["route_generations",10]] as const){
        const edge=rows.filter(r=>r.table===parent);assert.equal(edge.length,width,parent);assert.deepEqual(edge.slice(0,3).map(r=>r.from),S);
      }
      const source=declared(candidate).sql;
      assert.match(source,/REFERENCES workspace_operations\([^)]*\)/u);
      assert.doesNotMatch(source,/REFERENCES workspace_operations\([^)]*\)\s+DEFERRABLE/u);
    }finally{db.close();}
  });
  test(`${driver}: RESTORE cycles have exact typed owner timing, CAPTURE candidate is deferred`,()=>{
    const source=declared(operation).sql;
    assert.match(source,/REFERENCES platform_session_lazy_startups\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    assert.match(source,/REFERENCES platform_workspace_manifest_candidates\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    assert.doesNotMatch(source,/REFERENCES platform_session_lifecycle_recovery_operations\([^)]*\)\s+DEFERRABLE/u);
    const db=open();try{
      for(const parent of ["platform_session_lazy_startups","platform_session_lifecycle_recovery_operations"])
        assert.equal((db.prepare("SELECT * FROM pragma_foreign_key_list(?) WHERE [table]=?").all(operation,parent)).length,17);
    }finally{db.close();}
  });
  test(`${driver}: generation-owned object key rejects cross-Session, generation, digest and path aliases`,()=>{
    const expr=checks(declared(candidate).sql).find(c=>c.includes("object_key = 'org/'"));assert.ok(expr);const db=open();try{
      const q=db.prepare(`WITH proposed(org_id,agent_id,session_id,manifest_generation,bundle_digest,object_key) AS (VALUES (?,?,?,?,?,?)) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      const good="org/6f/agent/61/session/73/manifest-generation/7/"+"a".repeat(64);
      assert.equal((q.get("o","a","s",7n,"a".repeat(64),good) as {accepted:number}).accepted,1);
      for(const bad of [good.replace("session/73","session/other"),good.replace("/7/","/07/"),good.replace("/7/","/8/"),good+"\0",good+"/child",good.replace(/a$/u,"b"),"org/o/agent/a/session/s/manifest-generation/7/"+"a".repeat(64)])
        assert.equal((q.get("o","a","s",7n,"a".repeat(64),bad) as {accepted:number}).accepted,0);
      const utf8key="org/"+Buffer.from("组织/一").toString("hex")+"/agent/61/session/73/manifest-generation/7/"+"a".repeat(64);
      assert.equal((q.get("组织/一","a","s",7n,"a".repeat(64),utf8key) as {accepted:number}).accepted,1);
    }finally{db.close();}
  });
  test(`${driver}: candidate route snapshot is all-null or complete, never a short route key`,()=>{
    const expr=checks(declared(candidate).sql).find(c=>c.includes("route_id IS NULL"));assert.ok(expr);const db=open();try{
      const q=db.prepare(`WITH proposed(route_id,route_generation,sandbox_instance_id,route_deployment_epoch) AS (VALUES (?,?,?,?)) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      for(let mask=0;mask<16;mask++)assert.equal((q.get(...["route",1,"sandbox",1].map((v,i)=>mask&(1<<i)?v:null)) as {accepted:number}).accepted,mask===0||mask===15?1:0);
    }finally{db.close();}
  });
  test(`${driver}: immutable operation digest cannot silently acquire a later candidate generation`,()=>{
    declared(operation);const o=objects.find(o=>o.name==="workspace_operation_identity_immutable");assert.ok(o);
    assert.match(o.sql,/\n  OR NEW\.candidate_generation IS NOT OLD\.candidate_generation\n/u);
    const source=declared(operation).sql;
    assert.match(source,/kind = 'CAPTURE' AND candidate_generation IS NOT NULL/u);
  });
  test(`${driver}: selected-proof predicate ignores old, future and foreign Session proofs`,()=>{
    declared(candidate);const o=objects.find(o=>o.name==="workspace_candidate_current_proof_reverse_guard");assert.ok(o);
    const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));const db=open();try{
      const q=db.prepare(`WITH platform_session_execution(org_id,agent_id,session_id,workspace_version) AS (VALUES ('o','a','s',7)),
        platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version,workspace_manifest_id) AS (VALUES (?,?,?,?,?)),
        old_values(org_id,agent_id,session_id,state,manifest_id) AS (VALUES ('o','a','s','READY','manifest')),
        new_values(state) AS (VALUES (?)) SELECT (${predicate}) AS reject FROM old_values AS OLD,new_values AS NEW`);
      for(const [org,agent,session,version,manifest,state,expected] of [
        ["o","a","s",7,"manifest","ORPHANED",1],["o","a","s",6,"manifest","ORPHANED",0],
        ["o","a","s",8,"manifest","ORPHANED",0],["o","a","s",7,null,"ORPHANED",0],
        ["other","a","s",7,"manifest","ORPHANED",0],["o","other","s",7,"manifest","ORPHANED",0],
        ["o","a","other",7,"manifest","ORPHANED",0],["o","a","s",7,"manifest","READY",0],
      ] as const)assert.equal((q.get(org,agent,session,version,manifest,state) as {reject:number}).reject,expected);
    }finally{db.close();}
  });
  test(`${driver}: Workspace rotate CHECK rejects every partial tuple and wrong concrete kind`,()=>{
    const expr=checks(declared(operation).sql).find(c=>c.includes("rotate_operation_id IS NULL"));assert.ok(expr);const db=open();try{
      const names=(db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*' ORDER BY cid").all(operation) as Array<{name:string}>).map(c=>c.name);
      const q=db.prepare(`WITH proposed(operation_id,kind,${names.join(",")}) AS (VALUES (?,?,${names.map(()=>"?").join(",")})) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      for(const kind of ["CAPTURE","RESTORE"]){
        const full=names.map(n=>n==="rotate_scope_claim_kind"?"ROTATE":n==="rotate_scope_claim_shape"?"ROTATE_ACTIVE":n==="rotate_child_kind"?"WORKSPACE_"+kind:n==="rotate_child_authority_id"?"owner":"value");
        for(let mask=0;mask<8192;mask++)assert.equal((q.get("owner",kind,...full.map((v,i)=>mask&(1<<i)?v:null)) as {accepted:number}).accepted,mask===0||mask===8191?1:0);
        assert.equal((q.get("other",kind,...full) as {accepted:number}).accepted,0);
        assert.equal((q.get("owner",kind.toLowerCase(),...full) as {accepted:number}).accepted,0);
      }
    }finally{db.close();}
  });
  test(`${driver}: candidate audit times can first appear only in their own state transition`,()=>{
    declared(candidate);const o=objects.find(o=>o.name==="workspace_candidate_audit_phase");assert.ok(o);
    const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
    const fields=["state","ready_at_ms","orphaned_at_ms","deleting_at_ms","deleted_at_ms"];const db=open();try{
      const q=db.prepare(`WITH old_values(${fields.join(",")}) AS (VALUES (?,?,?,?,?)),new_values(${fields.join(",")}) AS (VALUES (?,?,?,?,?)) SELECT (${predicate}) AS reject FROM old_values AS OLD,new_values AS NEW`);
      for(const [from,to,field,expected] of [["BUILDING","READY","ready_at_ms",0],["BUILDING","ORPHANED","ready_at_ms",1],
        ["BUILDING","ORPHANED","orphaned_at_ms",0],["ORPHANED","DELETING","ready_at_ms",1],
        ["ORPHANED","DELETING","deleting_at_ms",0],["DELETING","DELETED","deleted_at_ms",0]] as const)
        assert.equal((q.get(...fields.map(f=>f==="state"?from:null),...fields.map(f=>f==="state"?to:f===field?1:null)) as {reject:number}).reject,expected);
    }finally{db.close();}
  });
  test(`${driver}: candidate selected-proof reverse guard is reject-only and version-selective`,()=>{
    declared(candidate);const o=objects.find(o=>o.name==="workspace_candidate_current_proof_reverse_guard");assert.ok(o);
    assert.match(o.sql,/proof\.workspace_version = execution\.workspace_version/u);
    assert.match(o.sql,/proof\.workspace_manifest_id IS OLD\.manifest_id/u);
    assert.doesNotMatch(o.sql,/\b(?:SET|INSERT INTO|DELETE FROM)\b/u);
    for(const name of ["workspace_candidate_identity_immutable","workspace_candidate_state_monotonic","workspace_candidate_retained","workspace_candidate_no_replace"])
      assert.ok(objects.some(o=>o.name===name),name);
  });
}
