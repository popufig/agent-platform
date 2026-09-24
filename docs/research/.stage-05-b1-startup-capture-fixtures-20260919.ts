// GENERATED complete frozen Capture positive fixture flows.
import {checkStartupDiscovery} from './.stage-05-b1-startup-discovery-checks-20260919.ts';
/** Complete real-parent capture graph and recovery controls; external receipts remain synthetic. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "../../skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts";
const R="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
export function registerCaptureDiscoveryFixtures(){
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of (["complete-graph","recover-abort","reject-live-owner","reject-wrong-context","reject-premature-completion","fence-old-workspace","fence-old-candidate","rollback-workspace","rollback-candidate","rollback-pse","rollback-completion","retain-identity","commit-workspace","commit-candidate","commit-pse","commit-candidate-first","commit-pse-first","recovery-history-gc","reject-source-status","reject-source-null","reject-terminal-source-status"] as const).filter(variant=>["recover-abort"].includes(variant)))
 test(`${driver}: complete capture recovery ${variant}`,async t=>{
   const h=await createFleetCaptureGraphV12(t,driver),{db,all,S,c,captureM,captureW,retirementId}=h;
   try {
     assert.equal(all("SELECT * FROM mutations WHERE status='COMMITTED'").length,3);
     assert.equal(all("SELECT * FROM mutations WHERE status='RUNNING' AND purpose='WORKSPACE_CAPTURE'").length,1);
     assert.equal(all("SELECT next_manifest_generation FROM platform_workspace_generation_allocators")[0]!.next_manifest_generation,2n);
     if(variant==="complete-graph")return;
     if(variant!=="reject-live-owner"){
       db.exec("BEGIN IMMEDIATE");
       db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(captureM);
       db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       db.exec("COMMIT");
     }
     const birth=()=>h.clockInsert("platform_workspace_capture_recoveries",{...S,recovery_operation_id:R,
       capture_operation_id:captureW,capture_admin_operation_id:captureM,retirement_id:retirementId,candidate_generation:1,
       base_workspace_version:0,base_workspace_manifest_id:null,source_cwd:variant==="reject-wrong-context"?"/forged":"/workspace",
       source_agent_env_json:"{}",source_context_digest:"a".repeat(64),service_principal_id:c.servicePrincipalId,
       trace_id:"test-recovery",reason:"CAPTURE_OWNER_FAILURE",creator_deployment_epoch:1,state:"CLAIMED",
       source_mutation_status:variant==="reject-source-null"?null:variant==="reject-live-owner"||variant==="reject-source-status"?"RUNNING":"ABORTED",created_at_ms:0},
       {created_at_ms:NOW});
     if(variant==="reject-live-owner"||variant==="reject-wrong-context"||variant==="reject-source-status"||variant==="reject-source-null"){
       assert.throws(birth,/capture recovery birth requires exact/u);return;
     }
     birth();
     const complete=()=>db.prepare(`UPDATE platform_workspace_capture_recoveries SET state='COMPLETED',terminal_capture_result='ABORTED',terminal_lifecycle_state='HOT',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(R);
     if(variant==="reject-premature-completion"){
       assert.throws(complete,/capture recovery completion requires its exact settled graph/u);return;
     }
     if(variant==="fence-old-workspace"){
       assert.throws(()=>db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW),/capture recovery fences the original Workspace writer/u);return;
     }
     if(variant==="fence-old-candidate"){
       assert.throws(()=>db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='READY',claim_secret_hash=NULL,claim_expires_at_ms=NULL,ready_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW),/capture recovery fences candidate publication/u);return;
     }
     if(variant==="retain-identity"){
       const writable=all("PRAGMA table_xinfo(platform_workspace_capture_recoveries)").filter(c=>c.hidden===0n).map(c=>String(c.name)).join(",");
       for(const recursive of [0,1]){
         db.exec(`PRAGMA recursive_triggers=${recursive}`);
         assert.throws(()=>db.prepare("DELETE FROM platform_workspace_capture_recoveries WHERE recovery_operation_id=?").run(R),/capture recovery is retained/u);
         assert.throws(()=>db.exec("UPDATE platform_workspace_capture_recoveries SET creator_deployment_epoch=2"));
         assert.throws(()=>db.exec("UPDATE platform_workspace_capture_recoveries SET source_mutation_status='RUNNING'"),/source and attribution are immutable|completion requires its exact settled graph/u);
         assert.throws(()=>db.exec("UPDATE platform_workspace_capture_recoveries SET required_unsettled_mutation_status=NULL"),/generated column/u);
         assert.throws(()=>db.exec(`INSERT OR REPLACE INTO platform_workspace_capture_recoveries (${writable}) SELECT ${writable} FROM platform_workspace_capture_recoveries`),/capture recovery identity is retained/u);
       }
       assert.equal(all("SELECT recovery_operation_id FROM platform_workspace_capture_recoveries")[0]!.recovery_operation_id,R);return;
     }
     const snapshot=()=>["mutations","workspace_operations","platform_workspace_manifest_candidates","platform_session_execution","platform_workspace_capture_recoveries","platform_session_workspace_versions","fleet_scope_command_claim"].map(table=>all(`SELECT * FROM ${table}`));
     const before=snapshot();
     const rolledBack=(point:string)=>{
       if(variant===`commit-${point}`){
         assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
         db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
       }
       if(variant!==`rollback-${point}`)return false;
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
     };
     db.exec("BEGIN IMMEDIATE");
     if(variant==="commit-candidate-first"){
       db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
     }
     if(variant==="commit-pse-first"){
       db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
     }
     db.prepare(`UPDATE workspace_operations SET state='ABORTED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
     if(rolledBack("workspace"))return;
     db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
     if(rolledBack("candidate"))return;
     db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     if(rolledBack("pse"))return;
     if(variant==="reject-terminal-source-status"){
       const retained=all("SELECT * FROM platform_workspace_capture_recoveries");
       assert.throws(()=>db.prepare(`UPDATE platform_workspace_capture_recoveries SET source_mutation_status='RUNNING',state='COMPLETED',terminal_capture_result='ABORTED',terminal_lifecycle_state='HOT',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(R),/source and attribution are immutable/u);
       assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),retained);
     }
     complete();if(rolledBack("completion"))return;
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.equal(all("SELECT state FROM platform_workspace_capture_recoveries")[0]!.state,"COMPLETED");
     assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,0n);
     assert.throws(complete,/capture recovery completion requires/u);
     if(variant==="recovery-history-gc"){
       // Structural transitions only: this neither runs a collector nor deletes an external object.
       const history=all("SELECT * FROM platform_workspace_capture_recoveries");
       assert.deepEqual(all("SELECT required_running_workspace_state,required_unsettled_candidate_generation,required_capturing_lifecycle_state FROM platform_workspace_capture_recoveries").map(r=>({...r})),[{required_running_workspace_state:null,required_unsettled_candidate_generation:null,required_capturing_lifecycle_state:null}]);
       db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='DELETING',deletion_secret_hash=?,deletion_claim_expires_at_ms=${NOW}+60000,deleting_at_ms=${NOW} WHERE capture_operation_id=?`).run(Buffer.alloc(32,4),captureW);
       db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='DELETED',deletion_secret_hash=NULL,deletion_claim_expires_at_ms=NULL,deleted_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
       assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),history);
       assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
     }
     await checkStartupDiscovery(t,h,driver,variant);
   } finally {if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });

}
