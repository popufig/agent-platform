/** Receipt shape is insufficient: only the matching current claim Admin may advance startup. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 test(`${driver}: RESTORE owner cannot claim STARTUP allocation`,async t=>{
   let reached=false;
   const h=await createFleetCaptureGraphV12(t,driver,(graph,_id,purpose)=>{
     if(purpose!=="RESTORE")return;
     reached=true;
     const before=graph.all("SELECT * FROM prepared_route_startups");
     assert.throws(()=>graph.db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${NOW},allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${NOW}+health_policy_ttl_ms),updated_at_ms=${NOW} WHERE route_id=?`).run("f".repeat(64),"a".repeat(64),graph.routeId),/Fleet startup progress requires its exact current STARTUP owner/u);
     assert.deepEqual(graph.all("SELECT * FROM prepared_route_startups"),before);
   });
   try {assert.equal(reached,true);assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);}finally{h.db.close();}
 });
