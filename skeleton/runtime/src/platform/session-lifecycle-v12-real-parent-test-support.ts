/** Test-only Session-local lifecycle graph over all real frozen parents. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { TestContext } from "node:test";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
import { grantInteractionForTest, insertInteractionAssertionForTest, insertInteractionMutationForTest,
  insertInteractionClockRow, INTERACTION_TEST_NOW as NOW } from "./session-interaction-v12-real-parent-test-support.ts";
export { NOW as LIFECYCLE_TEST_NOW };
const integer=(value: unknown): bigint=>{assert.ok(typeof value==="bigint");return value;};
type Row=Record<string,string|number|bigint|Uint8Array|null>;
export type LifecycleBirthProbeForTestV12=(row:Readonly<Row>,attempt:(row:Row)=>void)=>void;

/** Whole one-member activation, with synthetic authenticated-Health test receipts. */
export async function createAttachedLazyGraphForTestV12(t:TestContext,driver:'node:sqlite'|'better-sqlite3',canonicalRequestBytes:Uint8Array=Buffer.from("{}"),configurationCount:1|2=1,retainConfigurationPublisherForTestOnly=false){
  const h=await createLazyIntentGraphForTestV12(t,driver,undefined,canonicalRequestBytes,configurationCount,retainConfigurationPublisherForTestOnly),{db,all,routeId,batchId,scopeId,turnId,lazyId}=h;
  try {
    db.exec('BEGIN IMMEDIATE');
    db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(h.restoreId);
    db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${NOW},allocation_running=0,
      allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${NOW}+health_policy_ttl_ms),updated_at_ms=${NOW} WHERE route_id=?`).run('f'.repeat(64),'a'.repeat(64),routeId);
    db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${NOW},health_binding_digest=?,health_authenticated=1,
      health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${NOW} WHERE route_id=?`).run('b'.repeat(64),'c'.repeat(64),routeId);
    db.exec('COMMIT');
    const activate=(checkpoint:(point:string)=>void=()=>{})=>{
      db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${NOW} WHERE route_id=?`).run(routeId);checkpoint('route');
      db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=?,
        workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,
        workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_turn_id ELSE workspace_last_use_mutation_id END,
        row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(routeId,h.generation,...Object.values(h.S));checkpoint('pse');
      db.prepare(`UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms=${NOW} WHERE route_id=?`).run(routeId);checkpoint('startup');
      db.prepare(`UPDATE route_batches SET state='ACTIVE',activated_at_ms=${NOW} WHERE batch_id=?`).run(batchId);checkpoint('batch');
      db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(scopeId);checkpoint('scope');
      db.prepare('UPDATE mutations SET route_id=?,generation=?,sandbox_instance_id=?,route_deployment_epoch=1 WHERE turn_id=?').run(routeId,h.generation,h.instanceId,turnId);checkpoint('turn');
      db.prepare(`UPDATE platform_session_lazy_startups SET state='ATTACHED',terminal_at_ms=${NOW} WHERE lazy_startup_id=?`).run(lazyId);
    };
    return {...h,activate};
  }catch(error){if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();throw error;}
}

export async function createLazyIntentGraphForTestV12(t: TestContext, driver: "node:sqlite"|"better-sqlite3",beforeBirth?:LifecycleBirthProbeForTestV12,canonicalRequestBytes:Uint8Array=Buffer.from("{}"),configurationCount:1|2=1,retainConfigurationPublisherForTestOnly=false) {
  const h=await createRealSessionGraphV12(t,driver,configurationCount,2,undefined,undefined,undefined,retainConfigurationPublisherForTestOnly),{db,all,insert,S,C,c}=h;
  const turnId=randomUUID(),lazyId=randomUUID(),batchId=randomUUID(),routeId=randomUUID(),instanceId=randomUUID(),restoreId=randomUUID();
  try {
    grantInteractionForTest(h,"SESSION_MESSAGE");db.exec("BEGIN IMMEDIATE");
    const assertion=insertInteractionAssertionForTest(h,"SESSION_MESSAGE");
    const turn=insertInteractionMutationForTest(h,turnId,1,assertion,"INTERACTION_TURN",canonicalRequestBytes);
    insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{...S,assertion_id:assertion.assertionId,
      consumer_kind:"MUTATION",consumer_mutation_id:turnId,consumer_source_application_id:null,
      consumer_source_installation_id:null,consumer_source_conversation_id:null,consumer_source_event_id:null,consumed_at_ms:0},{consumed_at_ms:NOW});
    insertInteractionClockRow(h,"platform_interaction_events",{...S,source_application_id:h.r.applicationId,
      source_installation_id:h.r.installationId,source_conversation_id:h.r.conversationId,source_event_id:turn.eventId,
      event_kind:"INGRESS",canonical_request_bytes:canonicalRequestBytes,canonical_request_digest:turn.digest,
      accepted_owner_mutation_id:turnId,queue_ordinal:null,origin_actor_id:assertion.actorId,
      origin_actor_assertion_id:assertion.assertionId,origin_trace_id:assertion.traceId,delivery_state:"ACCEPTED",accepted_at_ms:0},{accepted_at_ms:NOW});
    db.exec("COMMIT");
    const p=all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(S))[0]!;
    const scope=all("SELECT * FROM route_scopes WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(S))[0]!;
    const scopeId=String(scope.scope_id),epoch=integer(scope.epoch)+1n,generation=integer(p.next_generation);
    const common={...S,...C,scope_kind:"SESSION_LAZY",batch_kind:"SESSION_LAZY",scope_id:scopeId,scope_epoch:epoch,
      batch_id:batchId,batch_member_ordinal:0,session_lazy_startup_id:lazyId,failed_recovery_operation_id:null};
    db.exec("BEGIN IMMEDIATE");
    const time=all("SELECT "+NOW+" AS now")[0]!.now!;
    insert("route_generations",{...common,route_id:routeId,generation,sandbox_instance_id:instanceId,
      binding_id:null,binding_digest:null,binding_publication_epoch:null,binding_member_ordinal:null,deployment_epoch:1,
      sandbox_profile_id:h.sandbox.sandboxProfileId,sandbox_profile_digest:h.sandbox.sandboxProfileDigest,
      host_id:"test-host",host_boot_id:"test-boot",endpoint_ref:"lazy-test-endpoint",activation_secret_hash:Buffer.alloc(32,2),
      state:"PREPARED",fleet_source_lifecycle_state:null,fleet_source_cwd:null,fleet_source_agent_env_json:null,
      created_at_ms:time,published_at_ms:null,retired_at_ms:null});
    insert("route_batches",{...S,batch_id:batchId,scope_id:scopeId,scope_kind:"SESSION_LAZY",scope_epoch:epoch,
      batch_kind:"SESSION_LAZY",declared_member_count:1,session_lazy_startup_id:lazyId,failed_recovery_operation_id:null,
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
      host_ip:"127.0.0.1",host_port:4100,guest_port:9090,transport:"tcp://127.0.0.1:4100",health_policy_ttl_ms:60000,
      immutable_input_digest:"3".repeat(64),created_at_ms:time,updated_at_ms:time});
    insertInteractionClockRow(h,"workspace_operations",{...common,operation_id:restoreId,mutation_id:turnId,kind:"RESTORE",state:"RUNNING",
      expected_manifest_id:p.workspace_manifest_id!,expected_workspace_revision:p.workspace_version!,principal_kind:"ACTOR",
      principal_id:assertion.actorId,trace_id:assertion.traceId,target_route_id:routeId,
      restore_destination_root:"/test/lazy-workspace/"+routeId,restore_staging_root:"/test/staging/"+restoreId,
      route_generation:generation,sandbox_instance_id:instanceId,startup_deployment_epoch:1,immutable_input_digest:"4".repeat(64),started_at_ms:0},{started_at_ms:NOW});
    const lazy:Row={...S,...C,lazy_startup_id:lazyId,turn_id:turnId,
      source_lifecycle_state:p.lifecycle_state!,source_row_version:p.row_version!,restoring_row_version:integer(p.row_version)+1n,
      source_workspace_version:p.workspace_version!,source_workspace_manifest_id:p.workspace_manifest_id!,source_cwd:p.cwd!,
      source_agent_env_json:p.agent_env_json!,source_context_digest:"5".repeat(64),sandbox_profile_id:h.sandbox.sandboxProfileId,
      sandbox_profile_digest:h.sandbox.sandboxProfileDigest,base_image_digest:h.sandbox.baseImageDigest,deployment_epoch:1,
      scope_kind:"SESSION_LAZY",batch_kind:"SESSION_LAZY",scope_id:scopeId,scope_epoch:epoch,batch_id:batchId,
      declared_member_count:1,batch_member_ordinal:0,route_id:routeId,generation,sandbox_instance_id:instanceId,
      workspace_restore_operation_id:restoreId,immutable_input_digest:"6".repeat(64),current_recovery_operation_id:null,
      state:"RUNNING",created_at_ms:time,recovery_required_at_ms:null,terminal_at_ms:null};
    const attempt=(row:Row)=>insertInteractionClockRow(h,'platform_session_lazy_startups',row,{created_at_ms:NOW});
    beforeBirth?.(Object.freeze({...lazy}),attempt);attempt(lazy);
    db.prepare(`UPDATE route_scopes SET epoch=?,state='PREPARING',current_batch_id=?,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(epoch,batchId,scopeId);
    db.prepare(`UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,next_generation=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
      .run(routeId,generation+1n,...Object.values(S));
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    return {...h,turnId,lazyId,batchId,routeId,instanceId,restoreId,scopeId,epoch,generation};
  } catch(error) {if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();throw error;}
}

export async function createLazyRecoveryGraphForTestV12(t: TestContext, driver: "node:sqlite"|"better-sqlite3",beforeBirth?:LifecycleBirthProbeForTestV12) {
  const h=await createLazyIntentGraphForTestV12(t,driver),{db,all,insert,S,C,turnId,lazyId,routeId,generation,batchId}=h;
  const recoveryId=randomUUID(),adminId=randomUUID();
  try {
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(h.restoreId);
    db.prepare(`UPDATE platform_session_lazy_startups SET state='RECOVERY_REQUIRED',recovery_required_at_ms=${NOW} WHERE lazy_startup_id=?`).run(lazyId);
    db.prepare(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW} WHERE turn_id=?`).run(turnId);
    db.prepare(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(adminId,...Object.values(S));
    db.prepare("UPDATE platform_session_lazy_startups SET state='RECOVERING',current_recovery_operation_id=? WHERE lazy_startup_id=?").run(recoveryId,lazyId);
    const p=all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(S))[0]!;
    const recovery:Row={...S,recovery_operation_id:recoveryId,lazy_startup_id:lazyId,
      source_turn_id:turnId,admin_operation_id:adminId,expected_restoring_row_version:p.row_version!,expected_prepared_route_id:routeId,
      expected_route_generation:generation,expected_batch_id:batchId,service_principal_id:h.c.servicePrincipalId,trace_id:"lazy-recovery-test",
      reason:"terminal source Turn",owner_epoch:1,owner_deployment_epoch:1,lease_owner_id:"test-owner",lease_verifier:Buffer.alloc(32,7),
      lease_deadline_at_ms:0,immutable_input_digest:"7".repeat(64),state:"RUNNING",outcome:null,created_at_ms:0,completed_at_ms:null};
    const attempt=(row:Row)=>insertInteractionClockRow(h,'platform_session_lazy_startup_recoveries',row,{created_at_ms:NOW,lease_deadline_at_ms:NOW+'+60000'});
    beforeBirth?.(Object.freeze({...recovery}),attempt);attempt(recovery);
    insertInteractionClockRow(h,"mutations",{...S,...C,mutation_storage_row_id:2,turn_id:adminId,kind:"ADMIN",purpose:"SESSION_LAZY_RECOVERY",
      lease_verifier:Buffer.alloc(32,7),admission_deployment_epoch:1,service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,
      trace_id:"lazy-recovery-test",model_profile_digest:null,route_id:routeId,generation,sandbox_instance_id:h.instanceId,route_deployment_epoch:1,
      expected_lifecycle_state:"RESTORING",expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
      scope_claim_id:null,scope_claim_epoch:null,scope_claim_scope_id:null,scope_claim_child_ordinal:null,ingress_source_application_id:null,
      ingress_source_installation_id:null,ingress_source_conversation_id:null,ingress_source_event_id:null,ingress_digest:null,
      status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:p.committed_transcript_head!,transcript_base_version:p.transcript_version!,
      workspace_base_manifest_id:p.workspace_manifest_id!,workspace_base_version:p.workspace_version!,next_sequence:1,committed_context_digest:null,
      started_at_ms:0,ended_at_ms:null},{started_at_ms:NOW,lease_deadline_at_ms:`(SELECT lease_deadline_at_ms FROM platform_session_lazy_startup_recoveries WHERE recovery_operation_id='${recoveryId}')`});
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    return {...h,recoveryId,adminId};
  }catch(error){if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();throw error;}
}

/** Synthetic cleanup receipts exercise SQL closure, not authenticated external absence. */
export async function createLazyFailedBoundaryForTestV12(t: TestContext, driver: "node:sqlite"|"better-sqlite3") {
  const h=await createLazyRecoveryGraphForTestV12(t,driver),{db,all,insert,S,C,routeId,batchId,scopeId,epoch,lazyId,recoveryId,adminId}=h;
  const cleanupId=randomUUID();
  try {
    const s=all('SELECT * FROM prepared_route_startups WHERE route_id=?',[routeId])[0]!;
    const m=all('SELECT * FROM mutations WHERE turn_id=?',[adminId])[0]!;
    db.exec('BEGIN IMMEDIATE');
    db.prepare("UPDATE route_batches SET state='CLEANING' WHERE batch_id=?").run(batchId);
    db.prepare(`UPDATE prepared_route_startups SET phase='CLEANUP_REQUIRED',cleanup_reason='TRUSTED_ABANDONMENT',updated_at_ms=max(updated_at_ms,${NOW}) WHERE route_id=?`).run(routeId);
    const time=all(`SELECT ${NOW} AS now`)[0]!.now!;
    insert('prepared_route_startup_cleanup_operations',{recovery_operation_id:cleanupId,service_principal_id:h.c.servicePrincipalId,
      trace_id:'lazy-cleanup',reason:'synthetic exact retained cleanup',cause:'TRUSTED_ABANDONMENT',scope_id:scopeId,scope_epoch:epoch,
      batch_id:batchId,terminal_restore_set_digest:'8'.repeat(64),immutable_input_digest:'9'.repeat(64),state:'RUNNING',created_at_ms:time,updated_at_ms:time});
    const copied=Object.fromEntries(['generation','sandbox_instance_id','workspace_manifest_id','workspace_revision','image_digest',
      'label_set_digest','label_set_json','mount_set_digest','transport','bootstrap_mount_source','bootstrap_mount_destination','bootstrap_mount_rw',
      'skills_mount_source','skills_mount_destination','skills_mount_rw','workspace_mount_source','workspace_mount_destination','workspace_mount_rw'].map(k=>[k,s[k]!]));
    insert('prepared_route_startup_cleanup_routes',{...S,...C,...copied,recovery_operation_id:cleanupId,ordinal:0,scope_id:scopeId,
      scope_epoch:epoch,batch_id:batchId,batch_member_ordinal:0,deployment_epoch:1,route_id:routeId,restore_operation_id:h.restoreId,
      restore_recovery_operation_id:null,restore_terminal_result:'FINISHED',endpoint_ref:'lazy-test-endpoint',known_container_id:null,
      known_container_name:s.container_name!,known_host_ip:s.host_ip!,known_host_port:s.host_port!,known_guest_port:s.guest_port!,state:'CLAIMED',created_at_ms:time,updated_at_ms:time});
    assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
    db.exec('BEGIN IMMEDIATE');
    db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='COMPUTE_REMOVED',compute_removed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanupId);
    db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='RESIDUE_REMOVED',residue_removed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanupId);
    db.prepare(`UPDATE prepared_route_startup_cleanup_routes SET state='COMPLETED',completed_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(cleanupId);
    db.exec('COMMIT');
    const seal=(options: {checkpoint?:(point:string)=>void;outcome?:'RECOVERED_SOURCE';refMode?:'omit'|'reorder'|'digest'|'duplicate'}={})=>{
      const source=options.outcome==='RECOVERED_SOURCE';
      const outcome=source?'RECOVERED_SOURCE':'RECONCILED_FAILED';
      const lazy=all('SELECT * FROM platform_session_lazy_startups WHERE lazy_startup_id=?',[lazyId])[0]!;
      db.prepare(`UPDATE platform_session_execution SET lifecycle_state=?,prepared_route_id=NULL,current_admin_operation_id=NULL,
        admission_state='OPEN',last_lifecycle_reconciliation_id=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
        WHERE org_id=? AND agent_id=? AND session_id=?`).run(source?lazy.source_lifecycle_state!:'FAILED',source?m.expected_previous_reconciliation_id!:adminId,...Object.values(S));
      options.checkpoint?.('pse');
      db.prepare(`UPDATE platform_session_lazy_startups SET state=?,terminal_at_ms=${NOW} WHERE lazy_startup_id=?`).run(outcome,lazyId);
      options.checkpoint?.('lazy');
      db.prepare(`UPDATE platform_session_lazy_startup_recoveries SET state='COMPLETED',outcome=?,completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(outcome,recoveryId);
      options.checkpoint?.('recovery');
      db.prepare(`UPDATE route_generations SET state='FAILED',retired_at_ms=${NOW} WHERE route_id=?`).run(routeId);
      options.checkpoint?.('route');
      db.prepare(`UPDATE prepared_route_startups SET phase='FAILED',updated_at_ms=max(updated_at_ms,${NOW}) WHERE route_id=?`).run(routeId);
      options.checkpoint?.('startup');
      db.prepare("UPDATE route_batches SET state='ABORTED' WHERE batch_id=?").run(batchId);
      options.checkpoint?.('batch');
      db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(scopeId);
      options.checkpoint?.('scope');
      db.prepare(`UPDATE prepared_route_startup_cleanup_operations SET state='COMPLETED',completed_at_ms=${NOW},updated_at_ms=${NOW},
        terminal_scope_epoch=?,terminal_result_digest=? WHERE recovery_operation_id=?`).run(epoch+1n,'a'.repeat(64),cleanupId);
      options.checkpoint?.('cleanup');
      if(source){
        db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
        return;
      }
      const refs:Row[]=[
        {evidence_kind:'LAZY_STARTUP',observed_role:'ATTEMPT',observed_state:'RECONCILED_FAILED',child_evidence_digest:'6'.repeat(64),lazy_startup_id:lazyId},
        {evidence_kind:'LAZY_RECOVERY',observed_role:'RECOVERY',observed_state:'COMPLETED:RECONCILED_FAILED',child_evidence_digest:'7'.repeat(64),lazy_recovery_operation_id:recoveryId},
        {evidence_kind:'ROUTE_STARTUP',observed_role:'ATTEMPT',observed_state:'FAILED',child_evidence_digest:'3'.repeat(64),route_startup_route_id:routeId},
        {evidence_kind:'WORKSPACE_RESTORE',observed_role:'RESTORE',observed_state:'SUCCEEDED',child_evidence_digest:'4'.repeat(64),workspace_operation_id:h.restoreId},
        {evidence_kind:'PREPARED_CLEANUP_ROUTE',observed_role:'CLEANUP',observed_state:'COMPLETED',child_evidence_digest:'9'.repeat(64),prepared_cleanup_operation_id:cleanupId,prepared_cleanup_route_id:routeId},
      ];
      const selected=options.refMode==='omit'?refs.slice(1):options.refMode==='reorder'?[refs[1]!,refs[0]!,...refs.slice(2)]:
        options.refMode==='duplicate'?[refs[0]!,refs[0]!,...refs.slice(2)]:refs;
      selected.forEach((ref,ordinal)=>{
        insert('platform_session_lifecycle_reconciliation_refs',{...S,reconciliation_id:adminId,ordinal,...ref,
          ...(options.refMode==='digest'&&ordinal===0?{child_evidence_digest:'f'.repeat(64)}:{})});
        options.checkpoint?.('ref-'+ordinal);
      });
      insertInteractionClockRow(h,'platform_session_lifecycle_reconciliations',{...S,reconciliation_id:adminId,
        previous_reconciliation_id:m.expected_previous_reconciliation_id!,source_lifecycle_state:'RESTORING',source_row_version:m.expected_row_version!,
        target_lifecycle_state:'FAILED',target_row_version:integer(m.expected_row_version)+1n,reason_code:'SESSION_LAZY_NO_HONEST_SOURCE',
        declared_ref_count:refs.length,evidence_digest:'b'.repeat(64),created_at_ms:0},{created_at_ms:NOW});
    };
    return {...h,cleanupId,seal,initialStartup:s};
  }catch(error){if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();throw error;}
}

/** Exact recovery-first FAILED intent, retaining the preceding real sealed boundary. */
export async function createFailedRecoveryIntentForTestV12(t:TestContext,driver:'node:sqlite'|'better-sqlite3',beforeBirth?:LifecycleBirthProbeForTestV12){
  const h=await createLazyFailedBoundaryForTestV12(t,driver),{db,all,insert,S,C}=h;
  const failedRecoveryId=randomUUID(),failedAdminId=randomUUID(),newRouteId=randomUUID(),newBatchId=randomUUID(),newInstanceId=randomUUID(),newRestoreId=randomUUID();
  const writable=(table:string,row:Row):Row=>Object.fromEntries(all(`PRAGMA table_xinfo(${table})`).filter(c=>c.hidden===0n).map(c=>[String(c.name),row[String(c.name)]!]));
  try {
    db.exec('BEGIN IMMEDIATE');h.seal();db.exec('COMMIT');
    const before=all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(S))[0]!;
    const generation=integer(before.next_generation),epoch=h.epoch+2n;
    db.exec('BEGIN IMMEDIATE');
    db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',next_generation=next_generation+1,
      row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(failedAdminId,...Object.values(S));
    db.prepare(`UPDATE route_scopes SET epoch=epoch+1,state='PREPARING',current_batch_id=?,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(newBatchId,h.scopeId);
    const p=all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?',Object.values(S))[0]!;
    const recovery:Row={...S,...C,recovery_operation_id:failedRecoveryId,admin_operation_id:failedAdminId,
      expected_failed_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
      source_workspace_version:p.workspace_version!,source_workspace_manifest_id:p.workspace_manifest_id!,source_cwd:p.cwd!,
      source_agent_env_json:p.agent_env_json!,source_context_digest:'5'.repeat(64),sandbox_profile_id:h.sandbox.sandboxProfileId,
      sandbox_profile_digest:h.sandbox.sandboxProfileDigest,base_image_digest:h.sandbox.baseImageDigest,
      scope_kind:'SESSION_LAZY',scope_id:h.scopeId,scope_epoch:epoch,batch_kind:'FAILED_RECOVERY',batch_id:newBatchId,
      declared_member_count:1,batch_member_ordinal:0,prepared_route_id:newRouteId,route_generation:generation,sandbox_instance_id:newInstanceId,
      startup_deployment_epoch:1,workspace_restore_operation_id:newRestoreId,service_principal_id:h.c.servicePrincipalId,
      trace_id:'failed-recovery',reason:'synthetic trusted recoverable source',owner_epoch:1,owner_deployment_epoch:1,
      lease_owner_id:'failed-owner',lease_verifier:Buffer.alloc(32,9),lease_deadline_at_ms:0,immutable_input_digest:'c'.repeat(64),
      state:'RUNNING',outcome:null,created_at_ms:0,completed_at_ms:null};
    const attempt=(row:Row)=>insertInteractionClockRow(h,'platform_session_lifecycle_recovery_operations',row,{created_at_ms:NOW,lease_deadline_at_ms:NOW+'+60000'});
    beforeBirth?.(Object.freeze({...recovery}),attempt);attempt(recovery);
    const common={batch_kind:'FAILED_RECOVERY',batch_id:newBatchId,scope_epoch:epoch,session_lazy_startup_id:null,failed_recovery_operation_id:failedRecoveryId};
    const time=all(`SELECT ${NOW} AS now`)[0]!.now!;
    insert('route_generations',{...writable('route_generations',all('SELECT * FROM route_generations WHERE route_id=?',[h.routeId])[0]!),...common,
      route_id:newRouteId,generation,sandbox_instance_id:newInstanceId,endpoint_ref:'failed-recovery-endpoint',state:'PREPARED',created_at_ms:time,published_at_ms:null,retired_at_ms:null});
    insert('route_batches',{...writable('route_batches',all('SELECT * FROM route_batches WHERE batch_id=?',[h.batchId])[0]!),...common,
      state:'PREPARED',created_at_ms:time,activated_at_ms:null,prepare_expires_at_ms:integer(time)+60000n});
    insert('prepared_route_startups',{...writable('prepared_route_startups',h.initialStartup),...common,route_id:newRouteId,generation,sandbox_instance_id:newInstanceId,
      container_name:'test-'+newRouteId,bootstrap_mount_source:'/test/bootstrap/'+newRouteId,workspace_mount_source:'/test/recovered-workspace/'+newRouteId,
      created_at_ms:time,updated_at_ms:time});
    const priorM=writable('mutations',all('SELECT * FROM mutations WHERE turn_id=?',[h.adminId])[0]!);
    insertInteractionClockRow(h,'mutations',{...priorM,mutation_storage_row_id:3,turn_id:failedAdminId,purpose:'RESTORE',trace_id:'failed-recovery',
      lease_verifier:Buffer.alloc(32,9),route_id:newRouteId,generation,sandbox_instance_id:newInstanceId,expected_lifecycle_state:'FAILED',
      expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,status:'RUNNING',ended_at_ms:null},
      {started_at_ms:NOW,lease_deadline_at_ms:`(SELECT lease_deadline_at_ms FROM platform_session_lifecycle_recovery_operations WHERE recovery_operation_id='${failedRecoveryId}')`});
    insertInteractionClockRow(h,'workspace_operations',{...writable('workspace_operations',all('SELECT * FROM workspace_operations WHERE operation_id=?',[h.restoreId])[0]!),...common,
      operation_id:newRestoreId,mutation_id:failedAdminId,state:'RUNNING',principal_kind:'SERVICE',principal_id:h.c.servicePrincipalId,trace_id:'failed-recovery',
      target_route_id:newRouteId,restore_destination_root:'/test/recovered-workspace/'+newRouteId,restore_staging_root:'/test/staging/'+newRestoreId,
      route_generation:generation,sandbox_instance_id:newInstanceId,finished_at_ms:null},{started_at_ms:NOW});
    assert.deepEqual(all('PRAGMA foreign_key_check'),[]);db.exec('COMMIT');
    const boundary=()=>{
      db.prepare(`UPDATE platform_session_execution SET lifecycle_state='RESTORING',prepared_route_id=?,last_lifecycle_reconciliation_id=?,
        row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(newRouteId,failedAdminId,...Object.values(S));
      const refs:Row[]=[
        {evidence_kind:'ROUTE_STARTUP',observed_role:'ATTEMPT',observed_state:'INTENDED',child_evidence_digest:'3'.repeat(64),route_startup_route_id:newRouteId},
        {evidence_kind:'WORKSPACE_RESTORE',observed_role:'RESTORE',observed_state:'RUNNING',child_evidence_digest:'4'.repeat(64),workspace_operation_id:newRestoreId},
        {evidence_kind:'FAILED_RECOVERY',observed_role:'RECOVERY',observed_state:'RUNNING',child_evidence_digest:'c'.repeat(64),failed_recovery_operation_id:failedRecoveryId},
      ];
      refs.forEach((ref,ordinal)=>insert('platform_session_lifecycle_reconciliation_refs',{...S,reconciliation_id:failedAdminId,ordinal,...ref}));
      insertInteractionClockRow(h,'platform_session_lifecycle_reconciliations',{...S,reconciliation_id:failedAdminId,
        previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,source_lifecycle_state:'FAILED',source_row_version:p.row_version!,
        target_lifecycle_state:'RESTORING',target_row_version:integer(p.row_version)+1n,reason_code:'TRUSTED_RECOVERY_SOURCE_ACCEPTED',
        declared_ref_count:3,evidence_digest:'d'.repeat(64),created_at_ms:0},{created_at_ms:NOW});
    };
    const prepareHot=()=>{
      db.exec('BEGIN IMMEDIATE');boundary();db.exec('COMMIT');
      db.exec('BEGIN IMMEDIATE');
      db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(newRestoreId);
      db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${NOW},allocation_running=0,
        allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${NOW}+health_policy_ttl_ms),updated_at_ms=${NOW} WHERE route_id=?`).run('e'.repeat(64),'a'.repeat(64),newRouteId);
      db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${NOW},health_binding_digest=?,health_authenticated=1,
        health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${NOW} WHERE route_id=?`).run('b'.repeat(64),'c'.repeat(64),newRouteId);
      db.exec('COMMIT');
    };
    const completeHot=(checkpoint:(point:string)=>void=()=>{})=>{
      db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${NOW} WHERE route_id=?`).run(newRouteId);checkpoint('route');
      db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=?,
        workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,
        workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,
        current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
        WHERE org_id=? AND agent_id=? AND session_id=?`).run(newRouteId,generation,...Object.values(S));checkpoint('pse');
      db.prepare(`UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms=${NOW} WHERE route_id=?`).run(newRouteId);checkpoint('startup');
      db.prepare(`UPDATE route_batches SET state='ACTIVE',activated_at_ms=${NOW} WHERE batch_id=?`).run(newBatchId);checkpoint('batch');
      db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(h.scopeId);checkpoint('scope');
      db.prepare(`UPDATE platform_session_lifecycle_recovery_operations SET state='COMPLETED',outcome='RESTORED_HOT',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(failedRecoveryId);checkpoint('recovery');
      db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(failedAdminId);
    };
    return {...h,failedRecoveryId,failedAdminId,newRouteId,newBatchId,newInstanceId,newRestoreId,failedGeneration:generation,failedEpoch:epoch,boundary,prepareHot,completeHot};
  }catch(error){if('isTransaction' in db?db.isTransaction:db.inTransaction)db.exec('ROLLBACK');db.close();throw error;}
}
