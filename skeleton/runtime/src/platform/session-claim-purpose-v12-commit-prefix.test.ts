/** Required physical COMMIT rejection, distinct from voluntarily rolling back a fault. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetCaptureGraphV12, prepareFleetStartupOwnerV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
import { createFleetIntentGraphV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 test(`${driver}: terminal RESTORE without owner clear must not COMMIT`,async t=>{
   let reached=false;
   const h=await createFleetCaptureGraphV12(t,driver,(graph,id,purpose)=>{
     if(purpose!=="RESTORE")return;
     reached=true;
     graph.db.exec("BEGIN IMMEDIATE");
     graph.db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE mutation_id=?`).run(id);
     graph.db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(id);
     assert.equal(graph.all("SELECT current_admin_operation_id FROM platform_session_execution")[0]!.current_admin_operation_id,id);
     assert.throws(()=>graph.db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
     assert.ok(graph.all("PRAGMA foreign_key_check").some(row=>row.table==="platform_session_execution"&&row.parent==="mutations"));
     graph.db.exec("ROLLBACK");
   });
   try{assert.equal(reached,true);}finally{h.db.close();}
 });
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 test(`${driver}: route-only Fleet activation must not COMMIT`,async t=>{
   const h=await createFleetIntentGraphV12(t,driver),{db,all,routeId}=h;
   try{
     const owner=prepareFleetStartupOwnerV12(h,routeId);
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${NOW},allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${NOW}+health_policy_ttl_ms),updated_at_ms=${NOW} WHERE route_id=?`).run("f".repeat(64),"a".repeat(64),routeId);
     db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${NOW},health_binding_digest=?,health_authenticated=1,health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${NOW} WHERE route_id=?`).run("b".repeat(64),"c".repeat(64),routeId);
     owner.finishInCurrentTransaction();db.exec("COMMIT");
     assert.equal(all("SELECT * FROM mutations WHERE status='COMMITTED'").length,2);
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${NOW} WHERE route_id=?`).run(routeId);
     assert.equal(all("SELECT state FROM route_batches")[0]!.state,"PREPARED");
     assert.equal(all("SELECT lifecycle_state FROM platform_session_execution")[0]!.lifecycle_state,"RESTORING");
     assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
     assert.ok(all("PRAGMA foreign_key_check").some(row=>row.table==="route_generations"&&row.parent==="route_batches"));
     db.exec("ROLLBACK");
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
