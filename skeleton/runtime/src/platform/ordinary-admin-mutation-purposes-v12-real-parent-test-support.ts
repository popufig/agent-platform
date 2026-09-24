import { createAttachedLazyGraphForTestV12 } from "./session-lifecycle-v12-real-parent-test-support.ts";
import { completeOrdinaryRetirementForTestV12 } from "./session-local-retirement-v12-recovery-test-support.ts";
import { grantInteractionForTest, insertInteractionAssertionForTest, insertInteractionMutationForTest } from "./session-interaction-v12-real-parent-test-support.ts";
/** Private carrier tests over complete R/P/A/B ancestry; never production authority. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { TestContext } from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { insertInteractionClockRow, INTERACTION_TEST_NOW as NOW } from "./session-interaction-v12-real-parent-test-support.ts";

export type OrdinaryPurposeTestRow = Record<string, string | number | bigint | Uint8Array | null>;
export async function createOrdinaryCarrierGraphForTestV12(t: TestContext, driver: "node:sqlite" | "better-sqlite3") {
  return ordinaryCarrierForRealGraphForTestV12(await createRealSessionGraphV12(t,driver,2,2));
}

/** Adapt an already verified real lifecycle graph; never create or substitute parent tables. */
export function ordinaryCarrierForRealGraphForTestV12(h: Awaited<ReturnType<typeof createRealSessionGraphV12>>) {
  const current=(sessionIndex=0)=>h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",
    Object.values(h.sessions[sessionIndex]!.S))[0]!;
  const snapshot=()=>["platform_ordinary_admin_mutation_purposes","platform_session_execution","mutations"]
    .map(table=>h.all(`SELECT * FROM ${table}`));
  const rollback=()=>{if("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec("ROLLBACK");};
  function pending(sessionIndex=0,id=randomUUID(),purpose="CONFIG_RELOAD") {
    assert.equal("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction,true);
    const {S,C}=h.sessions[sessionIndex]!;
    const before=current(sessionIndex);
    assert.equal(before.current_turn_id,null);assert.equal(before.current_admin_operation_id,null);
    h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state=?,row_version=row_version+1,
      updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
      .run(id,["CONFIG_RELOAD","COMPACTION","RESUME_EVENT"].includes(purpose)?"OPEN":"DRAINING",...Object.values(S));
    const p=current(sessionIndex),epoch=h.all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch!;
    const route=p.current_route_id===null?undefined:h.all("SELECT * FROM route_generations WHERE route_id=?",[p.current_route_id!])[0];
    const parent:OrdinaryPurposeTestRow={...S,...C,admin_operation_id:id,purpose,admission_deployment_epoch:epoch,
      expected_lifecycle_state:p.lifecycle_state!,expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
      route_id:route?.route_id??null,generation:route?.generation??null,sandbox_instance_id:route?.sandbox_instance_id??null,
      route_deployment_epoch:route?.deployment_epoch??null,target_config_version:null,target_configuration_digest:null,target_resolved_bundle_digest:null,
      expected_workspace_last_used_at_ms:null,expected_workspace_last_use_mutation_id:null};
    const mutation:OrdinaryPurposeTestRow={...S,...C,mutation_storage_row_id:h.all("SELECT coalesce(max(mutation_storage_row_id),0)+1 AS id FROM mutations")[0]!.id!,
      turn_id:id,kind:"ADMIN",purpose,lease_verifier:Buffer.alloc(32,11),admission_deployment_epoch:epoch,
      service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,trace_id:"ordinary-carrier-test",model_profile_digest:null,
      route_id:parent.route_id!,generation:parent.generation!,sandbox_instance_id:parent.sandbox_instance_id!,route_deployment_epoch:parent.route_deployment_epoch!,
      expected_lifecycle_state:p.lifecycle_state!,expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
      scope_claim_id:null,scope_claim_epoch:null,scope_claim_scope_id:null,scope_claim_child_ordinal:null,
      ingress_source_application_id:null,ingress_source_installation_id:null,ingress_source_conversation_id:null,ingress_source_event_id:null,ingress_digest:null,
      status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:p.committed_transcript_head!,transcript_base_version:p.transcript_version!,
      workspace_base_manifest_id:p.workspace_manifest_id!,workspace_base_version:p.workspace_version!,next_sequence:1,committed_context_digest:null,
      started_at_ms:0,ended_at_ms:null};
    return {id,parent,mutation,insertParent(overrides:OrdinaryPurposeTestRow={}){h.insert("platform_ordinary_admin_mutation_purposes",{...parent,...overrides});},
      insertRoot(overrides:OrdinaryPurposeTestRow={}){insertInteractionClockRow(h,"mutations",{...mutation,...overrides},{started_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});}};
  }
  return {...h,current,snapshot,rollback,pending,clean(){assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);}};
}

export type OrdinaryPurposeForTestV12 = "CONFIG_RELOAD" | "COMPACTION" | "RESUME_EVENT" | "HIBERNATE" | "RESTORE" | "ROUTE_REPLACE" | "ROUTE_RETIRE";
type RealGraph = Awaited<ReturnType<typeof createRealSessionGraphV12>>;
type ParentProbe = (row: OrdinaryPurposeTestRow, attempt: (row: OrdinaryPurposeTestRow)=>void, h: RealGraph)=>OrdinaryPurposeTestRow|void;

/** Actual HOT route history, with crash settlement a non-use event. */
export async function createOrdinaryHotGraphForTestV12(t: TestContext, driver: "node:sqlite"|"better-sqlite3") {
  const h=await createAttachedLazyGraphForTestV12(t,driver,Buffer.from("{}"),2);
  try {
    h.db.exec("BEGIN IMMEDIATE");h.activate();h.db.exec("COMMIT");
    h.db.exec("BEGIN IMMEDIATE");
    h.db.prepare("UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms="+NOW+" WHERE turn_id=?").run(h.turnId);
    h.db.prepare("UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,"+NOW+") WHERE org_id=? AND agent_id=? AND session_id=?").run(...Object.values(h.S));
    assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);h.db.exec("COMMIT");return h;
  }catch(error){if("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec("ROLLBACK");h.db.close();throw error;}
}

/** All seven retained purposes use their complete real root/typed-parent histories.
 * The insertion hook tests the original physical carrier at its actual birth; it never
 * fabricates an authority read or bypasses constraints. External observations remain synthetic.
 */
export async function runOrdinaryPurposeGraphForTestV12(t: TestContext, purpose: OrdinaryPurposeForTestV12, probe?:ParentProbe) {
  const h=["HIBERNATE","ROUTE_REPLACE","ROUTE_RETIRE"].includes(purpose)
    ?await createOrdinaryHotGraphForTestV12(t,"node:sqlite"):await createRealSessionGraphV12(t,"node:sqlite",2,2);
  const originalInsert=h.insert;let observed=0,operationId="";
  h.insert=(table,row,clock=false)=>{
    if(table==="platform_ordinary_admin_mutation_purposes"&&row.purpose===purpose){
      observed++;operationId=String(row.admin_operation_id);
      const replacement=probe?.(row,candidate=>originalInsert(table,candidate,clock),h);
      originalInsert(table,replacement??row,clock);
    }else originalInsert(table,row,clock);
  };
  try{
    if(purpose==="CONFIG_RELOAD"||purpose==="COMPACTION"){
      const carrier=ordinaryCarrierForRealGraphForTestV12(h);
      h.db.exec("BEGIN IMMEDIATE");const owner=carrier.pending(0,randomUUID(),purpose);
      owner.insertParent();owner.insertRoot();carrier.clean();h.db.exec("COMMIT");
    }else if(purpose==="RESUME_EVENT"){
      grantInteractionForTest(h,"SESSION_RESUME");h.db.exec("BEGIN IMMEDIATE");
      const assertion=insertInteractionAssertionForTest(h,"SESSION_RESUME"),id=randomUUID();
      insertInteractionMutationForTest(h,id,1,assertion,"RESUME_EVENT");
      insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{...h.S,assertion_id:assertion.assertionId,
        consumer_kind:"MUTATION",consumer_mutation_id:id,consumer_source_application_id:null,
        consumer_source_installation_id:null,consumer_source_conversation_id:null,consumer_source_event_id:null,consumed_at_ms:0},
        {consumed_at_ms:NOW});
      assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);h.db.exec("COMMIT");
    }else if(purpose==="RESTORE"){
      completeOrdinaryStartupAdmissionForTestV12(h);
    }else{
      completeOrdinaryRetirementForTestV12(h,purpose==="ROUTE_REPLACE"?"ROUTE_REPLACE":"HIBERNATE");
    }
    assert.equal(observed,1);assert.deepEqual(h.all("PRAGMA foreign_key_check"),[]);
    assert.equal(h.all("SELECT * FROM mutations WHERE turn_id=?",[operationId]).length,1);
    return {...h,operationId};
  }catch(error){if("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction)h.db.exec("ROLLBACK");h.db.close();throw error;}
}

/** Complete NEW ordinary RESTORE admission copied from the tested Session-local graph. */
function completeOrdinaryStartupAdmissionForTestV12(h:RealGraph){
 const {db,all,insert,S,C}=h;
 const startupPurpose="RESTORE",retirementId=null,storageId=1,hostPort=4101;
 const adminId=randomUUID(),startupId=randomUUID(),batchId=randomUUID(),routeId=randomUUID(),instanceId=randomUUID(),restoreId=randomUUID();
 const integer=(value:OrdinaryPurposeTestRow[string]|undefined)=>{assert.ok(typeof value==="number"||typeof value==="bigint");return BigInt(value);};
      db.exec('BEGIN IMMEDIATE');
      db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,
        updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(adminId,...Object.values(S));
      const p=all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(S))[0]!;
      const scope=all('SELECT * FROM route_scopes WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(S))[0]!;
      const scopeId=String(scope.scope_id),epoch=integer(scope.epoch)+1n,generation=integer(p.next_generation);
      insert('platform_ordinary_admin_mutation_purposes',{...S,...C,admin_operation_id:adminId,purpose:startupPurpose,admission_deployment_epoch:1,
        target_config_version:null,target_configuration_digest:null,target_resolved_bundle_digest:null,
        expected_lifecycle_state:p.lifecycle_state!,expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
        route_id:null,generation:null,sandbox_instance_id:null,route_deployment_epoch:null});
      const common={...S,...C,scope_kind:'SESSION_LAZY',batch_kind:'SESSION_ADMIN',scope_id:scopeId,scope_epoch:epoch,batch_id:batchId,
        batch_member_ordinal:0,session_lazy_startup_id:null,failed_recovery_operation_id:null,session_admin_startup_id:startupId};
      const intent:Record<string,OrdinaryPurposeTestRow[string]>={...S,...C,startup_id:startupId,admin_operation_id:adminId,purpose:startupPurpose,retirement_id:retirementId,
        source_lifecycle_state:p.lifecycle_state!,source_row_version:p.row_version!,restoring_row_version:integer(p.row_version)+1n,
        source_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,source_workspace_version:p.workspace_version!,source_workspace_manifest_id:p.workspace_manifest_id!,
        source_transcript_version:p.transcript_version!,source_transcript_head:p.committed_transcript_head!,source_cwd:p.cwd!,source_agent_env_json:p.agent_env_json!,
        source_context_digest:'5'.repeat(64),sandbox_profile_id:h.sandbox.sandboxProfileId,sandbox_profile_digest:h.sandbox.sandboxProfileDigest,
        base_image_digest:h.sandbox.baseImageDigest,deployment_epoch:1,scope_kind:'SESSION_LAZY',scope_id:scopeId,scope_epoch:epoch,
        batch_kind:'SESSION_ADMIN',batch_id:batchId,declared_member_count:1,batch_member_ordinal:0,route_id:routeId,generation,sandbox_instance_id:instanceId,
        workspace_restore_operation_id:restoreId,service_principal_id:h.c.servicePrincipalId,trace_id:'ordinary-startup',immutable_input_digest:'6'.repeat(64),
        state:'INTENDED',created_at_ms:0,updated_at_ms:0};
      insertInteractionClockRow(h,'platform_session_route_startups',intent,{created_at_ms:NOW,updated_at_ms:NOW});
        insertInteractionClockRow(h,'mutations',{...S,...C,mutation_storage_row_id:storageId,turn_id:adminId,kind:'ADMIN',purpose:startupPurpose,
          lease_verifier:Buffer.alloc(32,11),admission_deployment_epoch:1,service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,
          trace_id:'ordinary-startup',model_profile_digest:null,route_id:null,generation:null,sandbox_instance_id:null,
          route_deployment_epoch:null,expected_lifecycle_state:p.lifecycle_state!,expected_row_version:p.row_version!,
          expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,status:'RUNNING',phase:'EXCLUSIVE',lease_deadline_at_ms:0,
          transcript_base_head:p.committed_transcript_head!,transcript_base_version:p.transcript_version!,workspace_base_manifest_id:p.workspace_manifest_id!,
          workspace_base_version:p.workspace_version!,next_sequence:1,committed_context_digest:null,started_at_ms:0,ended_at_ms:null},
          {started_at_ms:NOW,lease_deadline_at_ms:NOW+'+60000'});
        const time=all('SELECT '+NOW+' AS now')[0]!.now!;
    insert("route_generations",{...common,route_id:routeId,generation,sandbox_instance_id:instanceId,
      binding_id:null,binding_digest:null,binding_publication_epoch:null,binding_member_ordinal:null,deployment_epoch:1,
      sandbox_profile_id:h.sandbox.sandboxProfileId,sandbox_profile_digest:h.sandbox.sandboxProfileDigest,
      host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"ordinary-test-"+routeId,activation_secret_hash:Buffer.alloc(32,2),
      state:"PREPARED",fleet_source_lifecycle_state:null,fleet_source_cwd:null,fleet_source_agent_env_json:null,
      created_at_ms:time,published_at_ms:null,retired_at_ms:null});
    insert("route_batches",{...S,batch_id:batchId,scope_id:scopeId,scope_kind:"SESSION_LAZY",scope_epoch:epoch,
      batch_kind:"SESSION_ADMIN",declared_member_count:1,session_lazy_startup_id:null,session_admin_startup_id:startupId,failed_recovery_operation_id:null,
      binding_id:null,binding_digest:null,binding_publication_epoch:null,batch_secret_hash:Buffer.alloc(32,3),state:"PREPARED",
      prepare_expires_at_ms:integer(time)+60000n,route_ttl_ms:60000,created_at_ms:time,activated_at_ms:null,
      scope_claim_id:null,scope_claim_epoch:null,scope_claim_kind:null,scope_claim_shape:null,scope_claim_child_ordinal:null,scope_claim_child_kind:null});
    insert("prepared_route_startups",{...common,route_id:routeId,generation,sandbox_instance_id:instanceId,deployment_epoch:1,
      phase:"INTENDED",bootstrap_mount_source:"/test/bootstrap/"+routeId,bootstrap_mount_destination:"/rig-token",bootstrap_mount_rw:1,
      skills_mount_source:"/test/skills",skills_mount_destination:"/skills-src",skills_mount_rw:0,
      workspace_mount_source:"/test/lazy-workspace/"+routeId,workspace_mount_destination:"/sessions/one",workspace_mount_rw:1,
      workspace_manifest_id:p.workspace_manifest_id!,workspace_revision:p.workspace_version!,container_name:"test-"+routeId,
      container_id:null,image_digest:h.sandbox.baseImageDigest,sandbox_profile_id:h.sandbox.sandboxProfileId,
      sandbox_profile_digest:h.sandbox.sandboxProfileDigest,label_set_digest:"1".repeat(64),label_set_json:"{}",mount_set_digest:"2".repeat(64),
      host_ip:"127.0.0.1",host_port:hostPort,guest_port:9090,transport:"tcp://127.0.0.1:"+hostPort,health_policy_ttl_ms:60000,
      immutable_input_digest:"3".repeat(64),created_at_ms:time,updated_at_ms:time});
    insertInteractionClockRow(h,"workspace_operations",{...common,operation_id:restoreId,mutation_id:adminId,kind:"RESTORE",state:"RUNNING",
      expected_manifest_id:p.workspace_manifest_id!,expected_workspace_revision:p.workspace_version!,principal_kind:"SERVICE",
      principal_id:h.c.servicePrincipalId,trace_id:"ordinary-startup",target_route_id:routeId,
      restore_destination_root:"/test/lazy-workspace/"+routeId,restore_staging_root:"/test/staging/"+restoreId,
      route_generation:generation,sandbox_instance_id:instanceId,startup_deployment_epoch:1,immutable_input_digest:"4".repeat(64),started_at_ms:0},{started_at_ms:NOW});

        db.prepare(`UPDATE route_scopes SET epoch=?,state='PREPARING',current_batch_id=?,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(epoch,batchId,scopeId);
        db.prepare(`UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=?,row_version=row_version+1,
          updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(routeId,generation+1n,...Object.values(S));
        db.exec('COMMIT');
 assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
 const result=all("SELECT lifecycle_state FROM platform_session_execution WHERE session_id=?",[S.session_id])[0];
 assert.ok(result);assert.equal(result.lifecycle_state,"RESTORING");
}
