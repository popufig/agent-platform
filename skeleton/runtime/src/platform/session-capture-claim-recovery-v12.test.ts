/** Real claim expiry and existing recovery CAS; no operational reconciler or replacement M. */
import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
test("capture reconciliation after scope claim recovery",{concurrency:8},async t=>{
 await Promise.all((["node:sqlite","better-sqlite3"] as const).flatMap(driver=>
  (["live-takeover","expired-renewal","expired-completion","recovered-completion"] as const).map(variant=>t.test(`${driver}: retained capture ${variant}`,async child=>{
   const h=await createFleetCaptureGraphV12(child,driver),{db,all,S,c,captureM,captureW,retirementId,drainClaim}=h;
   const recovery=randomUUID(),claimRecovery=randomUUID();
   try{
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(captureM);
     db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     db.exec("COMMIT");
     h.clockInsert("platform_workspace_capture_recoveries",{...S,recovery_operation_id:recovery,capture_operation_id:captureW,capture_admin_operation_id:captureM,retirement_id:retirementId,candidate_generation:1,base_workspace_version:0,base_workspace_manifest_id:null,source_cwd:"/workspace",source_agent_env_json:"{}",source_context_digest:"a".repeat(64),service_principal_id:c.servicePrincipalId,trace_id:"retained-capture",reason:"CAPTURE_OWNER_FAILURE",creator_deployment_epoch:1,state:"CLAIMED",source_mutation_status:"ABORTED",created_at_ms:0},{created_at_ms:NOW});
     const source=all("SELECT * FROM platform_workspace_capture_recoveries"),mutation=all("SELECT * FROM mutations WHERE turn_id=?",[captureM]);
     const claim=all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim])[0]!;
     const recoverClaim=()=>h.clockInsert("fleet_scope_claim_recovery",{recovery_operation_id:claimRecovery,scope_claim_id:drainClaim,
       expected_claim_epoch:claim.claim_epoch!,expected_kind:claim.kind!,expected_claim_shape:claim.claim_shape!,expected_command_id:claim.command_id!,
       expected_request_digest:claim.immutable_request_digest!,expected_accepted_scope_state:claim.accepted_scope_state!,expected_accepted_scope_epoch:claim.accepted_scope_epoch!,
       expected_accepted_batch_id:claim.accepted_batch_id!,expected_no_lifecycle_child_mode:claim.no_lifecycle_child_mode!,expected_owner_epoch:claim.owner_epoch!,
       expected_owner_deployment_epoch:claim.owner_deployment_epoch!,expected_lease_owner_id:claim.lease_owner_id!,expected_lease_verifier:claim.lease_verifier!,
       expected_lease_deadline_at_ms:claim.lease_deadline_at_ms!,action:"RESUME",service_principal_id:c.servicePrincipalId,trace_id:"current-claim-recovery",reason:"database lease expiry",
       claimed_owner_epoch:2,claimed_owner_deployment_epoch:1,claimed_lease_owner_id:"fresh-owner",claimed_lease_verifier:Buffer.alloc(32,9),claimed_lease_deadline_at_ms:0,
       immutable_input_digest:"f".repeat(64),state:"CLAIMED",created_at_ms:0},{created_at_ms:NOW,claimed_lease_deadline_at_ms:NOW+"+60000"});
     if(variant==="live-takeover"){
       assert.throws(recoverClaim,/scope claim recovery resume CAS lost/u);
       assert.deepEqual(all("SELECT * FROM fleet_scope_claim_recovery"),[]);
       assert.deepEqual(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim]),[claim]);
       await delay(10);
       db.prepare(`UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=${NOW}+60000 WHERE claim_id=?`).run(drainClaim);
       assert.ok(Number(all("SELECT lease_deadline_at_ms FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim])[0]!.lease_deadline_at_ms)>Number(claim.lease_deadline_at_ms));return;
     }
     const started=Date.now(),deadline=Number(claim.lease_deadline_at_ms);
     while(Number(all(`SELECT ${NOW} AS now`)[0]!.now)<=deadline){assert.ok(Date.now()-started<75000);await delay(1000);}
     assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),mutation);
     assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),source);
     if(variant==="expired-renewal"){
       assert.throws(()=>db.prepare(`UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=${NOW}+60000 WHERE claim_id=?`).run(drainClaim),/scope claim owner transition lacks recovery/u);
       assert.deepEqual(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim]),[claim]);return;
     }
     const settle=()=>{
       db.prepare(`UPDATE workspace_operations SET state='ABORTED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
       db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
       db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       db.prepare(`UPDATE platform_workspace_capture_recoveries SET state='COMPLETED',terminal_capture_result='ABORTED',terminal_lifecycle_state='HOT',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);
     };
     if(variant==="expired-completion"){
       db.exec("BEGIN IMMEDIATE");assert.throws(settle,/capture recovery completion requires its exact settled graph/u);db.exec("ROLLBACK");
       assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),source);return;
     }
     // Existing trigger-owned CAS is one of the six retained DML paths, not an added terminalizer.
     recoverClaim();
     assert.deepEqual(all("SELECT owner_epoch,lease_owner_id FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim]).map(r=>({...r})),[{owner_epoch:2n,lease_owner_id:"fresh-owner"}]);
     db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(claimRecovery);
     assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),source);
     db.exec("BEGIN IMMEDIATE");settle();assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),mutation);
     const result=all("SELECT * FROM platform_workspace_capture_recoveries")[0]!;
     for(const key of ["recovery_operation_id","capture_operation_id","capture_admin_operation_id","creator_deployment_epoch","service_principal_id","trace_id","reason","created_at_ms"])
       assert.deepEqual(result[key],source[0]![key],key);
     assert.equal(result.state,"COMPLETED");assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,0n);
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
  }))));
});
