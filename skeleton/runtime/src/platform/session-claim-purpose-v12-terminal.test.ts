/** Claim success cannot substitute for missing secondary completion. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const purpose of ["RESTORE","STARTUP","SCOPE_DRAIN","WORKSPACE_CAPTURE"])
 test(`${driver}: ${purpose} cannot commit before its exact secondary result`,async t=>{
   let reached=false;
   const h=await createFleetCaptureGraphV12(t,driver,(graph,id,admitted)=>{
     if(admitted!==purpose)return;
     reached=true;
     const before=graph.all("SELECT * FROM mutations WHERE turn_id=?",[id]);
     const digest=purpose==="WORKSPACE_CAPTURE"?`,committed_context_digest='${"a".repeat(64)}'`:"";
     assert.throws(()=>graph.db.prepare(`UPDATE mutations SET status='COMMITTED'${digest},ended_at_ms=${NOW} WHERE turn_id=?`).run(id),/claim mutation success requires its exact terminal graph/u);
     assert.deepEqual(graph.all("SELECT * FROM mutations WHERE turn_id=?",[id]),before);
   });
   try {assert.equal(reached,true);assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);}finally{h.db.close();}
 });
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 test(`${driver}: no claim Admin may drop its owner pointer while RUNNING`,async t=>{
   const reached:string[]=[];
   const h=await createFleetCaptureGraphV12(t,driver,(graph,id,purpose)=>{
     reached.push(purpose);
     const before=graph.all("SELECT * FROM platform_session_execution");
     assert.throws(()=>graph.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE current_admin_operation_id=?`).run(id),/current claim Admin must terminalize before owner clearing/u);
     assert.deepEqual(graph.all("SELECT * FROM platform_session_execution"),before);
   });
   try{assert.deepEqual(reached,["RESTORE","STARTUP","SCOPE_DRAIN","WORKSPACE_CAPTURE"]);}finally{h.db.close();}
 });
