/** Actual committed Fleet parents; tests only, no exported operational writer. */
import assert from "node:assert/strict";
import test from "node:test";
import { createFleetIntentGraphV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
type Row = Record<string,string|number|bigint|Uint8Array|null>;
const NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const M="11111111-1111-4111-8111-111111111111",W="22222222-2222-4222-8222-222222222222";
const parent="platform_claim_restore_mutation_purposes";
for(const driver of ["node:sqlite","better-sqlite3"] as const)
 for(const variant of ["complete","root-without-parent","ordinary-arm-substitution","wrong-parent-snapshot",
   "binding-without-root","missing-workspace","wrong-workspace-id","wrong-workspace-trace","binding-replace",
   "binding-update","binding-delete","late-binding"] as const)
 test(`${driver}: claim RESTORE birth ${variant}`,async t=>{
   const h=await createFleetIntentGraphV12(t,driver),{db,all,insert,S,C,c,scope,claimId,batchId,routeId,instanceId}=h;
   const baseline=all("SELECT * FROM platform_session_execution");
   const snapshot=()=>["platform_session_execution",parent,"mutations","workspace_operations"].map(n=>all("SELECT * FROM "+n));
   try {
     db.exec("BEGIN IMMEDIATE");
     db.prepare("UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(M,S.org_id,S.agent_id,S.session_id);
     const version=all("SELECT row_version FROM platform_session_execution")[0]!.row_version!;
     const binding:Row={...S,admin_operation_id:M,admission_deployment_epoch:1,expected_lifecycle_state:"RESTORING",
       expected_row_version:variant==="wrong-parent-snapshot"?999:version,expected_previous_reconciliation_id:null,...C,
       route_id:routeId,generation:1,sandbox_instance_id:instanceId,route_deployment_epoch:1,
       base_transcript_version:0,base_transcript_head_entry_id:null,base_workspace_version:0,base_workspace_manifest_id:null,workspace_operation_id:W};
     if(variant==="wrong-parent-snapshot"){
       assert.throws(()=>insert(parent,binding),/claim purpose binding requires exact/u);db.exec("ROLLBACK");
       assert.deepEqual(all("SELECT * FROM platform_session_execution"),baseline);return;
     }
     if(variant==="ordinary-arm-substitution"){
       // Frozen ordinary RESTORE already refuses this prepared-only route; not an XOR RED control.
       assert.throws(()=>insert("platform_ordinary_admin_mutation_purposes",{...S,admin_operation_id:M,purpose:"RESTORE",
         admission_deployment_epoch:1,expected_lifecycle_state:"RESTORING",expected_row_version:version,
         expected_previous_reconciliation_id:null,...C,route_id:routeId,generation:1,sandbox_instance_id:instanceId,
         route_deployment_epoch:1,target_config_version:null,target_configuration_digest:null,target_resolved_bundle_digest:null}),/ordinary Admin mutation purpose birth is not exact/u);
       db.exec("ROLLBACK");return;
     }else if(variant!=="root-without-parent")insert(parent,binding);
     const row:Row={...S,...C,mutation_storage_row_id:1,turn_id:M,kind:"ADMIN",purpose:"RESTORE",
       lease_verifier:Buffer.alloc(32,1),admission_deployment_epoch:1,service_principal_id:c.servicePrincipalId,
       actor_assertion_id:null,trace_id:"claim-restore",model_profile_digest:null,route_id:routeId,generation:1,
       sandbox_instance_id:instanceId,route_deployment_epoch:1,expected_lifecycle_state:"RESTORING",
       expected_row_version:version,expected_previous_reconciliation_id:null,scope_claim_id:claimId,scope_claim_epoch:1,
       scope_claim_scope_id:scope,scope_claim_child_ordinal:1,ingress_source_application_id:null,
       ingress_source_installation_id:null,ingress_source_conversation_id:null,ingress_source_event_id:null,
       ingress_digest:null,status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:null,
       transcript_base_version:0,workspace_base_manifest_id:null,workspace_base_version:0,next_sequence:1,
       committed_context_digest:null,started_at_ms:0,ended_at_ms:null};
     const columns=Object.keys(row),clock=["started_at_ms","lease_deadline_at_ms"];
     const root=()=>db.prepare("INSERT INTO mutations ("+columns.join(",")+") VALUES ("+columns.map(k=>k==="started_at_ms"?NOW:k==="lease_deadline_at_ms"?NOW+"+60000":"?").join(",")+")").run(...columns.filter(k=>!clock.includes(k)).map(k=>row[k]!));
     if(variant==="binding-without-root"){
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);db.exec("ROLLBACK");return;
     }
     if(variant==="root-without-parent"){
       assert.throws(root,/mutation purpose parent topology is not exact/u);db.exec("ROLLBACK");return;
     }
     root();
     if(variant==="missing-workspace"){
       assert.throws(()=>db.exec("COMMIT"),/FOREIGN KEY constraint failed/u);db.exec("ROLLBACK");return;
     }
     const workspace:Row={operation_id:variant==="wrong-workspace-id"?"other-restore":W,mutation_id:M,...S,
       kind:"RESTORE",state:"RUNNING",candidate_generation:null,expected_manifest_id:null,expected_workspace_revision:0,
       principal_kind:"SERVICE",principal_id:c.servicePrincipalId,trace_id:variant==="wrong-workspace-trace"?"forged":"claim-restore",
       target_route_id:routeId,retirement_id:null,restore_destination_root:"/test/workspace/"+routeId,
       restore_staging_root:"/test/staging/"+W,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,
       batch_id:batchId,batch_member_ordinal:0,route_generation:1,sandbox_instance_id:instanceId,...C,
       startup_deployment_epoch:1,session_lazy_startup_id:null,failed_recovery_operation_id:null,
       immutable_input_digest:"a".repeat(64),error_code:null,error_detail:null,started_at_ms:0,finished_at_ms:null};
     if(variant==="wrong-workspace-id"||variant==="wrong-workspace-trace"){
       assert.throws(()=>insert("workspace_operations",workspace),/claim Workspace birth does not match its typed parent/u);
       db.exec("ROLLBACK");return;
     }
     insert("workspace_operations",workspace);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
     const retained=snapshot();
     for(const recursive of [0,1]){
       db.exec(`PRAGMA recursive_triggers=${recursive}`);
       if(variant==="binding-replace"){
         const keys=Object.keys(binding);
         for(const spelling of ["INSERT OR REPLACE","REPLACE"])
           assert.throws(()=>db.prepare(`${spelling} INTO ${parent} (${keys.join(",")}) VALUES (${keys.map(()=>"?").join(",")})`).run(...keys.map(k=>binding[k]!)),/claim purpose binding/u);
       }
       if(variant==="binding-update")assert.throws(()=>db.prepare(`UPDATE ${parent} SET admin_operation_id=admin_operation_id`).run(),/claim purpose binding is immutable/u);
       if(variant==="binding-delete")assert.throws(()=>db.prepare(`DELETE FROM ${parent}`).run(),/claim purpose binding is retained/u);
       if(variant==="late-binding")assert.throws(()=>insert(parent,binding),/claim purpose binding/u);
       assert.deepEqual(snapshot(),retained);assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
     }
   }finally{if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();}
 });
