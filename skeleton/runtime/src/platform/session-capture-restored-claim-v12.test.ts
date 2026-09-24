/** Frozen A-local restore CAS + existing scope recovery, never a second opener or operational restore. */
import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["existing-recovery","new-recovery","unrecovered-birth","stale-claim-renewal","stale-mutation-renewal"] as const)
 test(`${driver}: restored deployment capture ${variant}`,async t=>{
   const h=await createFleetCaptureGraphV12(t,driver),{db,all,S,c,captureM,captureW,retirementId,drainClaim}=h;
   const recovery=randomUUID(),claimRecovery=randomUUID();
   try{
     const birth=(prior:boolean)=>h.clockInsert("platform_workspace_capture_recoveries",{...S,recovery_operation_id:recovery,capture_operation_id:captureW,capture_admin_operation_id:captureM,retirement_id:retirementId,candidate_generation:1,base_workspace_version:0,base_workspace_manifest_id:null,source_cwd:"/workspace",source_agent_env_json:"{}",source_context_digest:"a".repeat(64),service_principal_id:c.servicePrincipalId,trace_id:"restore-capture",reason:prior?"CAPTURE_OWNER_FAILURE":"DEPLOYMENT_RESTORED",creator_deployment_epoch:prior?1:2,state:"CLAIMED",source_mutation_status:prior?"ABORTED":"RUNNING",created_at_ms:0},{created_at_ms:NOW});
     if(variant==="existing-recovery"){
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(captureM);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       db.exec("COMMIT");birth(true);
     }
     const original=all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),priorRecovery=all("SELECT * FROM platform_workspace_capture_recoveries");
     // This exact pre-existing A-local table/trigger owns the epoch increment; no raw epoch setter.
     h.clockInsert("local_workspace_restore_operations",{restore_operation_id:randomUUID(),service_principal_id:c.servicePrincipalId,trace_id:"test-offline-restore",reason:"private SQL restore receipt",canonical_backup_root:"/test/backup",canonical_target_root:"/test/restored",canonical_fleet_spec_path:"/test/fleet.json",limits_digest:"sha256:"+"a".repeat(64),immutable_input_digest:"sha256:"+"b".repeat(64),expected_deployment_epoch:1,claimed_deployment_epoch:2,created_at_ms:0},{created_at_ms:NOW});
     assert.equal(all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch,2n);
     assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),original);
     assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),priorRecovery);
     assert.ok(Number(all("SELECT lease_deadline_at_ms FROM mutations WHERE turn_id=?",[captureM])[0]!.lease_deadline_at_ms)>Number(all(`SELECT ${NOW} AS now`)[0]!.now),"restore test must not silently rely on lease expiry");
     if(variant==="stale-claim-renewal"){
       assert.throws(()=>db.prepare(`UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=${NOW}+60000 WHERE claim_id=?`).run(drainClaim),/scope claim owner transition lacks recovery/u);return;
     }
     if(variant==="stale-mutation-renewal"){
       assert.throws(()=>db.prepare(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000 WHERE turn_id=?`).run(captureM),/mutation lease renewal is not monotonic database time/u);
       assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),original);return;
     }
     if(variant==="unrecovered-birth"){
       assert.throws(()=>birth(false),/capture recovery birth requires exact failed capture and current claim/u);return;
     }
     const claim=all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[drainClaim])[0]!;
     h.clockInsert("fleet_scope_claim_recovery",{recovery_operation_id:claimRecovery,scope_claim_id:drainClaim,expected_claim_epoch:claim.claim_epoch!,expected_kind:claim.kind!,expected_claim_shape:claim.claim_shape!,expected_command_id:claim.command_id!,expected_request_digest:claim.immutable_request_digest!,expected_accepted_scope_state:claim.accepted_scope_state!,expected_accepted_scope_epoch:claim.accepted_scope_epoch!,expected_accepted_batch_id:claim.accepted_batch_id!,expected_no_lifecycle_child_mode:claim.no_lifecycle_child_mode!,expected_owner_epoch:claim.owner_epoch!,expected_owner_deployment_epoch:claim.owner_deployment_epoch!,expected_lease_owner_id:claim.lease_owner_id!,expected_lease_verifier:claim.lease_verifier!,expected_lease_deadline_at_ms:claim.lease_deadline_at_ms!,action:"RESUME",service_principal_id:c.servicePrincipalId,trace_id:"restored-claim",reason:"attributed deployment restore",claimed_owner_epoch:2,claimed_owner_deployment_epoch:2,claimed_lease_owner_id:"restored-owner",claimed_lease_verifier:Buffer.alloc(32,9),claimed_lease_deadline_at_ms:0,immutable_input_digest:"f".repeat(64),state:"CLAIMED",created_at_ms:0},{created_at_ms:NOW,claimed_lease_deadline_at_ms:NOW+"+60000"});
     db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(claimRecovery);
     if(variant==="new-recovery")birth(false);
     const source=all("SELECT * FROM platform_workspace_capture_recoveries")[0]!;
     assert.equal(source.creator_deployment_epoch,variant==="existing-recovery"?1n:2n);
     if(variant==="existing-recovery")assert.deepEqual([source],priorRecovery);
     db.exec("BEGIN IMMEDIATE");
     const result=variant==="existing-recovery"?"ABORTED":"EXPIRED";
     if(variant==="new-recovery"){
       db.prepare(`UPDATE mutations SET status='EXPIRED',ended_at_ms=${NOW} WHERE turn_id=?`).run(captureM);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     }
     db.prepare(`UPDATE workspace_operations SET state=?,finished_at_ms=${NOW} WHERE operation_id=?`).run(result,captureW);
     db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
     db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     db.prepare(`UPDATE platform_workspace_capture_recoveries SET state='COMPLETED',terminal_capture_result=?,terminal_lifecycle_state='HOT',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(result,recovery);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     const terminal=all("SELECT * FROM platform_workspace_capture_recoveries")[0]!;
     for(const key of ["recovery_operation_id","capture_operation_id","capture_admin_operation_id","creator_deployment_epoch","service_principal_id","trace_id","reason","created_at_ms"])
       assert.deepEqual(terminal[key],source[key],key);
     assert.equal(terminal.state,"COMPLETED");assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,0n);
     assert.equal(all("SELECT count(*) AS n FROM mutations WHERE purpose='WORKSPACE_CAPTURE'")[0]!.n,1n);
     assert.equal(all("SELECT admission_deployment_epoch FROM mutations WHERE turn_id=?",[captureM])[0]!.admission_deployment_epoch,1n);
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
