/** Real database-clock expiry; complete parents, unchanged 60-second M lease, no operational reconciler. */
import assert from "node:assert/strict";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { createFleetCaptureGraphV12, TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";

test("capture expiry commit-state matrix", {concurrency:8}, async t=>{
  await Promise.all((["node:sqlite","better-sqlite3"] as const).flatMap(driver=>
    (["mutation-owner-prefix","complete","old-writer-renewal","pre-recovery-renewal"] as const).map(variant=>t.test(`${driver}: expired RUNNING capture ${variant}`,async child=>{
      const h=await createFleetCaptureGraphV12(child,driver),{db,all,S,c,captureM,captureW,retirementId,drainClaim}=h;
      const recovery="cccccccc-cccc-4ccc-8ccc-cccccccccccc";
      try {
        // Renew only the still-current scope controller, never the failed capture M.
        db.prepare(`UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=${NOW}+180000 WHERE claim_id=?`).run(drainClaim);
        if(variant==="pre-recovery-renewal"){
          const before=Number(all("SELECT lease_deadline_at_ms FROM mutations WHERE turn_id=?",[captureM])[0]!.lease_deadline_at_ms);
          await delay(10);
          db.prepare(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000 WHERE turn_id=?`).run(captureM);
          assert.ok(Number(all("SELECT lease_deadline_at_ms FROM mutations WHERE turn_id=?",[captureM])[0]!.lease_deadline_at_ms)>before,
            "ordinary still-unexpired renewal remains a positive control");
        }
        const mutationBefore=all("SELECT * FROM mutations WHERE turn_id=?",[captureM]);
        const deadline=Number(mutationBefore[0]!.lease_deadline_at_ms);
        const started=Date.now();
        while(Number(all(`SELECT ${NOW} AS now`)[0]!.now)<=deadline){
          assert.ok(Date.now()-started<75000,"real database clock must reach the unchanged capture lease");
          await delay(1000);
        }
        assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),mutationBefore);
        if(variant==="pre-recovery-renewal"){
          assert.throws(()=>db.prepare(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000 WHERE turn_id=?`).run(captureM),/mutation lease renewal is not monotonic database time/u);
          assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),mutationBefore);return;
        }
        h.clockInsert("platform_workspace_capture_recoveries",{...S,recovery_operation_id:recovery,
          capture_operation_id:captureW,capture_admin_operation_id:captureM,retirement_id:retirementId,candidate_generation:1,
          base_workspace_version:0,base_workspace_manifest_id:null,source_cwd:"/workspace",source_agent_env_json:"{}",
          source_context_digest:"a".repeat(64),service_principal_id:c.servicePrincipalId,trace_id:"test-db-expiry",
          reason:"CAPTURE_DB_EXPIRY",creator_deployment_epoch:1,state:"CLAIMED",source_mutation_status:"RUNNING",created_at_ms:0},{created_at_ms:NOW});
        if(variant==="old-writer-renewal"){
          const before=all("SELECT * FROM mutations WHERE turn_id=?",[captureM]);
          assert.throws(()=>db.prepare(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000 WHERE turn_id=?`).run(captureM),/capture recovery fences the original mutation writer/u);
          assert.deepEqual(all("SELECT * FROM mutations WHERE turn_id=?",[captureM]),before);return;
        }
        const snapshot=()=>["mutations","workspace_operations","platform_workspace_manifest_candidates",
          "platform_session_execution","platform_workspace_capture_recoveries"].map(table=>all(`SELECT * FROM ${table}`));
        const before=snapshot();
        db.exec("BEGIN IMMEDIATE");
        db.prepare(`UPDATE mutations SET status='EXPIRED',ended_at_ms=${NOW} WHERE turn_id=?`).run(captureM);
        db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
        if(variant==="mutation-owner-prefix"){
          assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u,
            "expired M plus owner clear cannot commit while its capture recovery remains CLAIMED");
          db.exec("ROLLBACK");assert.deepEqual(snapshot(),before);return;
        }
        db.prepare(`UPDATE workspace_operations SET state='EXPIRED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureW);
        db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureW);
        db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})`).run();
        db.prepare(`UPDATE platform_workspace_capture_recoveries SET state='COMPLETED',terminal_capture_result='EXPIRED',terminal_lifecycle_state='HOT',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);
        assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
        assert.equal(all("SELECT state FROM platform_workspace_capture_recoveries")[0]!.state,"COMPLETED");
        assert.equal(all("SELECT workspace_version FROM platform_session_execution")[0]!.workspace_version,0n);
      } finally {if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
    }))));
});
