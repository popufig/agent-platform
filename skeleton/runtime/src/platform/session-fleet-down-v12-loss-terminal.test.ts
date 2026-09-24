/** Real owner/proof graph, synthetic loss/removal receipts; no capture or deletion authority is exercised. */
import assert from "node:assert/strict";
import test from "node:test";
import { beginClaimAdminForTestV12, createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
const recovery="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",retire="cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  loss="dddddddd-dddd-4ddd-8ddd-dddddddddddd";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["admit","retire-premature-success","complete-session","whole-complete","commit-workspace","commit-pse",
   "commit-route","commit-retirement","commit-mutation","commit-owner","commit-batch","commit-scope","commit-drain","drain-premature"] as const)
 test(`${driver}: complete DOWN compute-loss ${variant}`,async t=>{
   const h=await createFleetCaptureGraphV12(t,driver),{db,all,S,c,captureM,captureW,retirementId,routeId,batchId,scope,drainId,drainClaim}=h;
   try{
     const proof=all("SELECT * FROM platform_session_workspace_versions"),transcript=all("SELECT * FROM platform_session_transcript_versions");
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(captureM);
     db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     db.exec("COMMIT");
     h.clockInsert("platform_workspace_capture_recoveries",{...S,recovery_operation_id:recovery,
       capture_operation_id:captureW,capture_admin_operation_id:captureM,retirement_id:retirementId,candidate_generation:1,
       base_workspace_version:0,base_workspace_manifest_id:null,source_cwd:"/workspace",source_agent_env_json:"{}",
       source_context_digest:"a".repeat(64),service_principal_id:c.servicePrincipalId,trace_id:"capture-loss-recovery",
       reason:"CAPTURE_OWNER_FAILURE",creator_deployment_epoch:1,state:"CLAIMED",source_mutation_status:"ABORTED",created_at_ms:0},{created_at_ms:NOW});
     db.prepare(`UPDATE route_retirements SET state='COMPUTE_LOST',outcome='COMPUTE_LOST',compute_lost_operation_id=?,
       compute_lost_service_principal_id=?,compute_lost_trace_id='synthetic-loss',compute_lost_reason='synthetic authoritative absence',
       compute_lost_input_digest=?,compute_lost_at_ms=${NOW},updated_at_ms=${NOW} WHERE retirement_id=?`)
       .run(loss,c.servicePrincipalId,"d".repeat(64),retirementId);
     beginClaimAdminForTestV12(h,retire,"ROUTE_RETIRE",5,"CAPTURING",{retirement_id:retirementId,expected_retirement_state:"COMPUTE_LOST"});
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     if(variant==="admit")return;
     const completeM=()=>db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(retire);
     const completeDrain=()=>db.prepare(`UPDATE scope_drains SET state='RETIRED',finished_at_ms=${NOW} WHERE drain_id=?`).run(drainId);
     if(variant==="retire-premature-success"||variant==="drain-premature"){
       db.exec("BEGIN IMMEDIATE");
       assert.throws(variant==="retire-premature-success"?completeM:completeDrain,
         variant==="retire-premature-success"?/claim mutation success requires its exact terminal graph/u:/drain completion requires its exact whole-scope graph/u);
       db.exec("ROLLBACK");return;
     }
     // A retained removal receipt is a private SQL test fact, not an external removal call.
     db.prepare(`UPDATE route_retirements SET state='REMOVED',updated_at_ms=${NOW} WHERE retirement_id=?`).run(retirementId);
     const snapshot=()=>["mutations","workspace_operations","platform_workspace_manifest_candidates","platform_workspace_capture_recoveries",
       "platform_session_execution","route_generations","route_retirements","route_batches","route_scopes","scope_drains","fleet_scope_command_claim"].map(table=>all(`SELECT * FROM ${table}`));
     let before=snapshot();
     const checkpoint=(point:string)=>{
       if(variant!==`commit-${point}`)return false;
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,`DOWN ${point} is not a complete settlement`);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
     };
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE workspace_operations SET state='ABORTED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
     db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
     if(checkpoint("workspace"))return;
     db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',current_route_id=NULL,current_generation=NULL,
       row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     if(checkpoint("pse"))return;
     db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(routeId);
     if(checkpoint("route"))return;
     db.prepare(`UPDATE route_retirements SET state='CLEANED',terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(retire,retirementId);
     if(checkpoint("retirement"))return;
     completeM();if(checkpoint("mutation"))return;
     db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     if(checkpoint("owner"))return;
     db.prepare(`UPDATE platform_workspace_capture_recoveries SET state='COMPLETED',terminal_capture_result='ABORTED',terminal_lifecycle_state='COLD',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.deepEqual(all("SELECT * FROM platform_session_workspace_versions"),proof);
     assert.deepEqual(all("SELECT * FROM platform_session_transcript_versions"),transcript);
     assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,0n);
     assert.equal(all("SELECT state FROM scope_drains WHERE drain_id=?",[drainId])[0]!.state,"DRAINING");
     if(variant==="complete-session")return;
     before=snapshot();db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(batchId);if(checkpoint("batch"))return;
     db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);if(checkpoint("scope"))return;
     completeDrain();if(checkpoint("drain"))return;
     db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${NOW} WHERE claim_id=?`).run(drainClaim);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.equal(all("SELECT state FROM scope_drains WHERE drain_id=?",[drainId])[0]!.state,"RETIRED");
     assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim])[0]!.state,"RELEASED");
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
