/** Real owner/proof graph, synthetic loss/removal receipts; no capture or deletion authority is exercised. */
import assert from "node:assert/strict";
import test from "node:test";
import { beginClaimAdminForTestV12, createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
const recovery="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",retire="cccccccc-cccc-4ccc-8ccc-cccccccccccc",
  loss="dddddddd-dddd-4ddd-8ddd-dddddddddddd";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const attack of ["control","historical-expiry","orphan-present","unchanged-absent"] as const)
 test(`${driver}: Workspace proof birth ${attack}`,async t=>{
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
     const completeM=()=>db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(retire);
     const completeDrain=()=>db.prepare(`UPDATE scope_drains SET state='RETIRED',finished_at_ms=${NOW} WHERE drain_id=?`).run(drainId);
     // A retained removal receipt is a private SQL test fact, not an external removal call.
     db.prepare(`UPDATE route_retirements SET state='REMOVED',updated_at_ms=${NOW} WHERE retirement_id=?`).run(retirementId);
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE workspace_operations SET state='ABORTED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
     db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
     db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',current_route_id=NULL,current_generation=NULL,
       row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(routeId);
     db.prepare(`UPDATE route_retirements SET state='CLEANED',terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(retire,retirementId);
     completeM();
     db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     db.prepare(`UPDATE platform_workspace_capture_recoveries SET state='COMPLETED',terminal_capture_result='ABORTED',terminal_lifecycle_state='COLD',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.deepEqual(all("SELECT * FROM platform_session_workspace_versions"),proof);
     assert.deepEqual(all("SELECT * FROM platform_session_transcript_versions"),transcript);
     assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,0n);
     assert.equal(all("SELECT state FROM scope_drains WHERE drain_id=?",[drainId])[0]!.state,"DRAINING");
     db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(batchId);
     db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
     completeDrain();
     db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${NOW} WHERE claim_id=?`).run(drainClaim);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.equal(all("SELECT state FROM scope_drains WHERE drain_id=?",[drainId])[0]!.state,"RETIRED");
     assert.equal(all("SELECT state FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim])[0]!.state,"RELEASED");
     if(attack==='control')return;
     const beforeAttack=[all('SELECT * FROM platform_session_execution'),all('SELECT * FROM platform_session_workspace_versions')];
     const proofState=attack==='historical-expiry'?'EXPIRED':attack==='orphan-present'?'PRESENT':'ABSENT';
     const manifest=attack==='orphan-present'?'candidate-one':null;
     assert.equal(all("SELECT state FROM platform_workspace_manifest_candidates WHERE manifest_id='candidate-one'")[0]!.state,'ORPHANED');
     db.exec('BEGIN IMMEDIATE');
     try {
       assert.throws(()=>{
         db.prepare(`INSERT INTO platform_session_workspace_versions
           (org_id,agent_id,session_id,workspace_version,workspace_manifest_id,workspace_state,publication_mutation_id)
           VALUES (?,?,?,1,?,?,?)`).run(...Object.values(S),manifest,proofState,retire);
         db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,workspace_version=1,workspace_manifest_id=?,
           lifecycle_state=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run(manifest,proofState==='EXPIRED'?'EXPIRED':'COLD');
         db.exec('COMMIT');
       },/Workspace proof birth requires its exact current publisher/u,'historical publisher cannot mint a new Workspace proof');
     } finally {if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');}
     assert.deepEqual([all('SELECT * FROM platform_session_execution'),all('SELECT * FROM platform_session_workspace_versions')],beforeAttack);

   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
