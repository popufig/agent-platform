// GENERATED complete frozen Down fixture bodies with positive-flow filtering only.
import {checkCleanupDiscovery} from './.stage-05-b1-cleanup-discovery-checks-20260919.ts';
/** Private SQL settlement graph; no external capture, publisher or removal implementation. */
import assert from "node:assert/strict";
import test from "node:test";
import { beginClaimAdminForTestV12, createFleetCaptureGraphV12, TEST_NOW as NOW } from "../../skeleton/runtime/src/platform/session-claim-purpose-v12-capture-test-support.ts";
import { recordOfflineRestoreForTestV12, resumeScopeClaimForTestV12 } from "../../skeleton/runtime/src/platform/session-claim-recovery-v12-test-support.ts";
const retire="cccccccc-cccc-4ccc-8ccc-cccccccccccc";
export function registerDownDiscoveryFixtures(){
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of (["admit","complete-session","whole-complete","commit-pse","commit-route","commit-retirement","commit-mutation",
   "terminal-null","terminal-forged","terminal-early","terminal-immutable","restored-whole"] as const).filter(variant=>["restored-whole"].includes(variant)))
 test(`${driver}: complete DOWN captured ${variant}`,async t=>{
   const h=await createFleetCaptureGraphV12(t,driver),{db,all,S,captureM,captureW,retirementId,routeId,batchId,scope,drainId,drainClaim}=h;
   try{
     const transcript=all("SELECT * FROM platform_session_transcript_versions");
     // Literal SQL test facts exercise retained successful-capture history, not B2 publication authority.
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
     db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='READY',claim_secret_hash=NULL,claim_expires_at_ms=NULL,ready_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
     h.insert("platform_session_workspace_versions",{...S,workspace_version:1,workspace_manifest_id:"candidate-one",workspace_state:"PRESENT",publication_mutation_id:captureM});
     db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,workspace_version=1,workspace_manifest_id='candidate-one',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     db.prepare(`UPDATE mutations SET status='COMMITTED',committed_context_digest=?,ended_at_ms=${NOW} WHERE turn_id=?`).run("a".repeat(64),captureM);
     db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     db.prepare(`UPDATE route_retirements SET state='CAPTURED',outcome='CAPTURED',captured_manifest_id='candidate-one',captured_workspace_revision=1,capture_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(captureW,retirementId);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.deepEqual(all("SELECT * FROM platform_workspace_capture_recoveries"),[]);
     const proof=all("SELECT * FROM platform_session_workspace_versions");
     if(variant==="restored-whole"){
       const history=all("SELECT * FROM mutations");
       recordOfflineRestoreForTestV12(h);resumeScopeClaimForTestV12(h,drainClaim);
       assert.deepEqual(all("SELECT * FROM mutations"),history);
     }
     beginClaimAdminForTestV12(h,retire,"ROUTE_RETIRE",5,"CAPTURING",{retirement_id:retirementId,expected_retirement_state:"CAPTURED"});
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     if(variant==="restored-whole"){
       assert.equal(all("SELECT admission_deployment_epoch FROM mutations WHERE turn_id=?",[retire])[0]!.admission_deployment_epoch,2n);
       assert.equal(all("SELECT route_deployment_epoch FROM mutations WHERE turn_id=?",[retire])[0]!.route_deployment_epoch,1n);
     }
     if(variant==="admit")return;
     db.prepare(`UPDATE route_retirements SET state='REMOVED',updated_at_ms=${NOW} WHERE retirement_id=?`).run(retirementId);
     if(variant==="terminal-early"){
       assert.throws(()=>db.prepare(`UPDATE route_retirements SET terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(retire,retirementId),/CHECK constraint failed/u);
       return;
     }
     const snapshot=()=>["mutations","workspace_operations","platform_workspace_manifest_candidates","platform_workspace_capture_recoveries",
       "platform_session_execution","route_generations","route_retirements","route_batches","route_scopes","scope_drains","fleet_scope_command_claim"].map(table=>all(`SELECT * FROM ${table}`));
     const before=snapshot();
     const checkpoint=(point:string)=>{
       if(variant!==`commit-${point}`)return false;
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,`captured DOWN ${point} is not a complete settlement`);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return true;
     };
     db.exec("BEGIN IMMEDIATE");
     db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',current_route_id=NULL,current_generation=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     if(checkpoint("pse"))return;
     db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(routeId);
     if(checkpoint("route"))return;
     if(variant==="terminal-null"||variant==="terminal-forged"){
       assert.throws(()=>db.prepare(`UPDATE route_retirements SET state='CLEANED',terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`)
         .run(variant==="terminal-null"?null:captureM,retirementId),/retirement completion requires its exact current ROUTE_RETIRE owner/u);
       db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
     }
     db.prepare(`UPDATE route_retirements SET state='CLEANED',terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(retire,retirementId);
     if(checkpoint("retirement"))return;
     db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(retire);
     if(checkpoint("mutation"))return;
     db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     assert.deepEqual(all("SELECT * FROM platform_session_workspace_versions"),proof);
     assert.deepEqual(all("SELECT * FROM platform_session_transcript_versions"),transcript);
     assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,1n);
     assert.equal(all("SELECT state FROM scope_drains WHERE drain_id=?",[drainId])[0]!.state,"DRAINING");
     if(variant==="terminal-immutable"){
       const old=all("SELECT * FROM route_retirements");
       assert.throws(()=>db.prepare(`UPDATE route_retirements SET terminal_admin_operation_id=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(captureM,retirementId),/retirement completion requires its exact current ROUTE_RETIRE owner|retirement cannot skip or reopen states/u);
       assert.deepEqual(all("SELECT * FROM route_retirements"),old);return;
     }
     if(variant==="complete-session")return;
     db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(batchId);
     db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(scope);
     db.prepare(`UPDATE scope_drains SET state='RETIRED',finished_at_ms=${NOW} WHERE drain_id=?`).run(drainId);
     db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${NOW} WHERE claim_id=?`).run(drainClaim);
     assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     await checkCleanupDiscovery(t,h,driver,variant);
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });

}
