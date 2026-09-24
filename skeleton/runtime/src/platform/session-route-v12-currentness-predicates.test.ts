/** Exact guard-expression coverage only; CTE inputs are not physical parents or operational evidence. */
import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";

type Row=Record<string,string|number|null|Uint8Array>;
type Rows=Record<string,Row>;
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
function predicate(name:string){
  const object=SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o=>o.name===name);assert.ok(object,name);
  assert.match(object.sql,/BEFORE INSERT/u);assert.doesNotMatch(object.sql,/\b(?:UPDATE|DELETE)\b/u);
  return object.sql.slice(object.sql.indexOf("WHEN ")+5,object.sql.indexOf("\nBEGIN"));
}
for(const driver of ["node:sqlite","better-sqlite3"] as const){
  function open(){return driver==="node:sqlite"?new DatabaseSync(":memory:"):new BetterSqlite(":memory:");}
  function rejected(db:ReturnType<typeof open>,condition:string,rows:Rows):number{
    const params=Object.values(rows).flatMap(row=>Object.values(row));
    const ctes=Object.entries(rows).map(([name,row])=>name+"("+Object.keys(row).join(",")+") AS (VALUES ("+Object.keys(row).map(()=>"?").join(",")+"))");
    return (db.prepare("WITH "+ctes.join(",")+" SELECT ("+condition+") AS rejected FROM proposed AS NEW").get(...params) as {rejected:number}).rejected;
  }
  test(driver+": route product guard correlates every current parent and rejects inactive product",()=>{
    const condition=predicate("route_generations_product_current"),db=open();
    const rows:Rows={
      proposed:{org_id:"org",agent_id:"agent",session_id:"session",config_version:2,configuration_digest:"c",resolved_bundle_digest:"b",deployment_epoch:3},
      platform_sessions:{org_id:"org",agent_id:"agent",session_id:"session",status:"ACTIVE"},
      platform_agents:{org_id:"org",agent_id:"agent",status:"ACTIVE",current_config_version:2},
      platform_agent_config_versions:{org_id:"org",agent_id:"agent",config_version:2,configuration_digest:"c",resolved_bundle_digest:"b"},
      platform_authority_state:{singleton:1,deployment_epoch:3},
    };
    try{
      assert.equal(rejected(db,condition,rows),0);
      for(const [table,row] of Object.entries(rows))for(const [field,value] of Object.entries(row)){
        const changed={...rows,[table]:{...row,[field]:typeof value==="number"?value+1:"wrong"}};
        assert.equal(rejected(db,condition,changed),1,table+"."+field);
      }
      for(const table of ["platform_sessions","platform_agents"]){
        assert.equal(rejected(db,condition,{...rows,[table]:{...rows[table],status:"ARCHIVED"}}),1);
      }
      assert.equal(rejected(db,condition,{...rows,platform_agents:{...rows.platform_agents,current_config_version:null}}),1);
    }finally{db.close();}
  });
  for(const name of ["route_generations_fleet_claim_current","route_batches_fleet_claim_current"])test(driver+": "+name+" UP/ROTATE ownership and database-time predicates",()=>{
    const condition=predicate(name),db=open();const isBatch=name.startsWith("route_batches");
    try{
      const now=(db.prepare("SELECT "+NOW+" AS now").get() as {now:number}).now;
      const rows:Rows={
        proposed:{scope_kind:"FLEET",scope_id:"scope",scope_epoch:2,batch_id:"batch",binding_id:"binding",binding_digest:"digest",binding_publication_epoch:1,scope_claim_id:"claim",scope_claim_epoch:4,scope_claim_kind:"UP",scope_claim_shape:"UP_FROM_IDLE",rotate_operation_id:null},
        platform_authority_state:{singleton:1,deployment_epoch:3},
        fleet_scope_command_claim:{claim_id:"claim",claim_epoch:4,scope_id:"scope",kind:"UP",claim_shape:"UP_FROM_IDLE",state:"RUNNING",owner_epoch:2,owner_deployment_epoch:3,lease_deadline_at_ms:now+60000,lease_owner_id:"owner",lease_verifier:Buffer.alloc(32,1),initial_child_kind:"STARTUP_BATCH",initial_child_ordinal:1,initial_child_authority_id:"batch",accepted_scope_epoch:1,rotate_operation_id:null},
        fleet_rotate_operation:{operation_id:"rotate",scope_claim_id:"claim",scope_claim_epoch:4,scope_id:"scope",scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",state:"RUNNING",executor_epoch:2,executor_deployment_epoch:3,executor_lease_owner_id:"owner",executor_lease_deadline_at_ms:now+60000,executor_lease_verifier:Buffer.alloc(32,2),deployment_binding_id:"binding",deployment_binding_digest:"digest",deployment_binding_publication_epoch:1},
      };
      assert.equal(rejected(db,condition,rows),0);
      for(const [field,value] of Object.entries(rows.fleet_scope_command_claim!)){
        if(["owner_epoch","lease_owner_id","lease_verifier","rotate_operation_id"].includes(field)||(!isBatch&&["claim_id","claim_epoch"].includes(field)))continue;
        const changed=field==="lease_deadline_at_ms"?now-1:typeof value==="number"?value+1:"wrong";
        assert.equal(rejected(db,condition,{...rows,fleet_scope_command_claim:{...rows.fleet_scope_command_claim,[field]:changed}}),1,"UP:"+field);
      }
      for(const field of ["singleton","deployment_epoch"])
        assert.equal(rejected(db,condition,{...rows,platform_authority_state:{...rows.platform_authority_state,[field]:9}}),1,field);
      if(isBatch)for(const field of ["scope_claim_id","scope_claim_epoch","scope_claim_kind","scope_claim_shape"])
        assert.equal(rejected(db,condition,{...rows,proposed:{...rows.proposed,[field]:"wrong"}}),1,field);
      const rotate:Rows={...rows,proposed:{...rows.proposed,scope_claim_kind:"ROTATE",scope_claim_shape:"ROTATE_ACTIVE",rotate_operation_id:"rotate"},
        fleet_scope_command_claim:{...rows.fleet_scope_command_claim,kind:"ROTATE",claim_shape:"ROTATE_ACTIVE",rotate_operation_id:"rotate",initial_child_kind:"SCOPE_CLAIM",initial_child_authority_id:"claim"}};
      assert.equal(rejected(db,condition,rotate),0,"distinct current owner verifiers permit rotate");
      for(const [field,value] of Object.entries(rotate.fleet_rotate_operation!)){
        const changed=value instanceof Uint8Array?Buffer.alloc(32,1):typeof value==="number"?value+1:"wrong";
        assert.equal(rejected(db,condition,{...rotate,fleet_rotate_operation:{...rotate.fleet_rotate_operation,[field]:changed}}),1,"ROTATE:"+field);
      }
      assert.equal(rejected(db,condition,{...rotate,fleet_scope_command_claim:{...rotate.fleet_scope_command_claim,lease_deadline_at_ms:now-1},fleet_rotate_operation:{...rotate.fleet_rotate_operation,executor_lease_deadline_at_ms:now-1}}),1,"matching expired owners still fail");
      assert.equal(rejected(db,condition,{...rows,proposed:{...rows.proposed,scope_kind:"SESSION_LAZY"}}),0,"Session-local branch is owned by its typed lifecycle parent");
    }finally{db.close();}
  });
}
