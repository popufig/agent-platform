/** Private SQL receipts through existing trigger-owned paths, not operational restore/recovery APIs. */
import { randomUUID } from "node:crypto";
import { TEST_NOW as NOW, type createFleetCaptureGraphV12 } from "./session-claim-purpose-v12-capture-test-support.ts";
type H=Awaited<ReturnType<typeof createFleetCaptureGraphV12>>;
export function recordOfflineRestoreForTestV12(h:H){
 const epoch=Number(h.all("SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1")[0]!.deployment_epoch);
 h.clockInsert("local_workspace_restore_operations",{restore_operation_id:randomUUID(),service_principal_id:h.c.servicePrincipalId,trace_id:"test-offline-restore",reason:"private SQL restore receipt",canonical_backup_root:"/test/backup",canonical_target_root:"/test/restored",canonical_fleet_spec_path:"/test/fleet.json",limits_digest:"sha256:"+"a".repeat(64),immutable_input_digest:"sha256:"+"b".repeat(64),expected_deployment_epoch:epoch,claimed_deployment_epoch:epoch+1,created_at_ms:0},{created_at_ms:NOW});
}
export function resumeScopeClaimForTestV12(h:H,claimId:string){
 const claim=h.all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?",[claimId])[0]!;
 const epoch=h.all("SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1")[0]!.deployment_epoch!;
 const recovery=randomUUID();
 h.clockInsert("fleet_scope_claim_recovery",{recovery_operation_id:recovery,scope_claim_id:claimId,expected_claim_epoch:claim.claim_epoch!,expected_kind:claim.kind!,expected_claim_shape:claim.claim_shape!,expected_command_id:claim.command_id!,expected_request_digest:claim.immutable_request_digest!,expected_accepted_scope_state:claim.accepted_scope_state!,expected_accepted_scope_epoch:claim.accepted_scope_epoch!,expected_accepted_batch_id:claim.accepted_batch_id!,expected_no_lifecycle_child_mode:claim.no_lifecycle_child_mode!,expected_owner_epoch:claim.owner_epoch!,expected_owner_deployment_epoch:claim.owner_deployment_epoch!,expected_lease_owner_id:claim.lease_owner_id!,expected_lease_verifier:claim.lease_verifier!,expected_lease_deadline_at_ms:claim.lease_deadline_at_ms!,action:"RESUME",service_principal_id:h.c.servicePrincipalId,trace_id:"test-current-claim",reason:"database expiry or attributed restored epoch",claimed_owner_epoch:Number(claim.owner_epoch)+1,claimed_owner_deployment_epoch:epoch,claimed_lease_owner_id:"fresh-owner-"+recovery,claimed_lease_verifier:Buffer.alloc(32,9),claimed_lease_deadline_at_ms:0,immutable_input_digest:"f".repeat(64),state:"CLAIMED",created_at_ms:0},{created_at_ms:NOW,claimed_lease_deadline_at_ms:NOW+"+60000"});
 h.db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(recovery);
 return recovery;
}
