/** Full private SQL test graph. Synthetic compute receipts are not authenticated external evidence. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { TestContext } from "node:test";
import { createFleetIntentGraphV12, type ScopeClaimBirthProbeV12 } from "./session-claim-purpose-v12-fleet-test-support.ts";
import type { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";
type Row=Record<string,string|number|bigint|Uint8Array|null>;
type H=Omit<Awaited<ReturnType<typeof createFleetIntentGraphV12>>, "intentRows">;
export const TEST_NOW="CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const uuid=(c:string)=>c.repeat(8)+"-"+c.repeat(4)+"-4"+c.repeat(3)+"-8"+c.repeat(3)+"-"+c.repeat(12);
function clockInsert(h:H,table:string,row:Row,clocks:Record<string,string>={}) {
  const cols=Object.keys(row);
  h.db.prepare(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(k=>clocks[k]??"?").join(",")})`)
    .run(...cols.filter(k=>!clocks[k]).map(k=>row[k]!));
}
export function beginClaimAdminForTestV12(h:H,id:string,purpose:string,storage:number,lifecycle:string,extra:Row) {
  const {db,all,insert,S,C,routeId,instanceId,c}=h;
  const claim=all("SELECT * FROM fleet_scope_command_claim WHERE state='RUNNING' AND scope_id=?",[h.scope])[0]!;
  const route=all("SELECT * FROM route_generations WHERE route_id=? AND org_id=? AND agent_id=? AND session_id=?",[routeId,S.org_id,S.agent_id,S.session_id])[0]!;
  const admissionEpoch=all("SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1")[0]!.deployment_epoch!;
  const authorityId=extra.retirement_id===undefined?route.batch_id!:
    all("SELECT drain_id FROM route_retirements WHERE retirement_id=?",[extra.retirement_id!])[0]!.drain_id!;
  const child=all("SELECT child_ordinal FROM fleet_scope_lifecycle_child_ref WHERE scope_claim_id=? AND scope_claim_epoch=? AND scope_id=? AND child_authority_id=?",[claim.claim_id!,claim.claim_epoch!,h.scope,authorityId]);
  assert.equal(child.length,1,"test admission consumes one retained actual claim child");
  db.exec("BEGIN IMMEDIATE");
  db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',lifecycle_state=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${TEST_NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(id,lifecycle,S.org_id,S.agent_id,S.session_id);
  const p=all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",[S.org_id,S.agent_id,S.session_id])[0]!;
  insert(`platform_claim_${purpose.toLowerCase()}_mutation_purposes`,{...S,admin_operation_id:id,
    admission_deployment_epoch:admissionEpoch,expected_lifecycle_state:lifecycle,expected_row_version:p.row_version!,
    expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,...C,route_id:routeId,generation:route.generation!,
    sandbox_instance_id:instanceId,route_deployment_epoch:route.deployment_epoch!,base_transcript_version:p.transcript_version!,
    base_transcript_head_entry_id:p.committed_transcript_head!,base_workspace_version:p.workspace_version!,
    base_workspace_manifest_id:p.workspace_manifest_id!,...extra});
  clockInsert(h,"mutations",{...S,...C,mutation_storage_row_id:storage,turn_id:id,kind:"ADMIN",purpose,
    lease_verifier:Buffer.alloc(32,1),admission_deployment_epoch:admissionEpoch,service_principal_id:c.servicePrincipalId,
    actor_assertion_id:null,trace_id:"claim-"+purpose,model_profile_digest:null,route_id:routeId,generation:route.generation!,
    sandbox_instance_id:instanceId,route_deployment_epoch:route.deployment_epoch!,expected_lifecycle_state:lifecycle,
    expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
    scope_claim_id:claim.claim_id!,scope_claim_epoch:claim.claim_epoch!,scope_claim_scope_id:claim.scope_id!,scope_claim_child_ordinal:child[0]!.child_ordinal!,
    ingress_source_application_id:null,ingress_source_installation_id:null,ingress_source_conversation_id:null,
    ingress_source_event_id:null,ingress_digest:null,status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,
    transcript_base_head:p.committed_transcript_head!,transcript_base_version:p.transcript_version!,
    workspace_base_manifest_id:p.workspace_manifest_id!,workspace_base_version:p.workspace_version!,next_sequence:1,
    committed_context_digest:null,started_at_ms:0,ended_at_ms:null},{started_at_ms:TEST_NOW,lease_deadline_at_ms:TEST_NOW+"+60000"});
}
function finish(h:H,id:string) {
  h.db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${TEST_NOW} WHERE turn_id=?`).run(id);
  h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${TEST_NOW}) WHERE current_admin_operation_id=?`).run(id);
}
/** Complete real RESTORE history, then a fresh STARTUP owner for an already committed member. */
export function prepareFleetStartupOwnerV12(base:Awaited<ReturnType<typeof createRealSessionGraphV12>>,routeId:string) {
  const startup=base.all("SELECT * FROM prepared_route_startups WHERE route_id=?",[routeId])[0]!;
  const session=base.sessions.find(s=>s.S.org_id===startup.org_id&&s.S.agent_id===startup.agent_id&&s.S.session_id===startup.session_id);
  assert.ok(session);
  const h:H={...base,S:session.S,C:session.C,routeId,instanceId:String(startup.sandbox_instance_id),
    scope:String(startup.scope_id),batchId:String(startup.batch_id),claimId:String(base.all("SELECT scope_claim_id FROM route_batches WHERE batch_id=?",[startup.batch_id!])[0]!.scope_claim_id)};
  const restoreM=randomUUID(),restoreW=randomUUID(),startupM=randomUUID();
  const next=()=>Number(base.all("SELECT coalesce(max(mutation_storage_row_id),0)+1 AS n FROM mutations")[0]!.n);
  beginClaimAdminForTestV12(h,restoreM,"RESTORE",next(),"RESTORING",{workspace_operation_id:restoreW});
  clockInsert(h,"workspace_operations",{...h.S,...h.C,operation_id:restoreW,mutation_id:restoreM,kind:"RESTORE",state:"RUNNING",
    expected_manifest_id:startup.workspace_manifest_id!,expected_workspace_revision:startup.workspace_revision!,
    principal_kind:"SERVICE",principal_id:h.c.servicePrincipalId,trace_id:"claim-RESTORE",target_route_id:routeId,
    restore_destination_root:startup.workspace_mount_source!,restore_staging_root:"/test/staging/"+restoreW,
    scope_kind:"FLEET",batch_kind:"FLEET",scope_id:startup.scope_id!,scope_epoch:startup.scope_epoch!,batch_id:startup.batch_id!,
    batch_member_ordinal:startup.batch_member_ordinal!,route_generation:startup.generation!,sandbox_instance_id:startup.sandbox_instance_id!,
    startup_deployment_epoch:startup.deployment_epoch!,immutable_input_digest:"a".repeat(64),started_at_ms:0},{started_at_ms:TEST_NOW});
  h.db.exec("COMMIT");h.db.exec("BEGIN IMMEDIATE");
  h.db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${TEST_NOW} WHERE operation_id=?`).run(restoreW);
  finish(h,restoreM);h.db.exec("COMMIT");
  beginClaimAdminForTestV12(h,startupM,"STARTUP",next(),"RESTORING",{restore_operation_id:restoreW,expected_startup_phase:"INTENDED"});h.db.exec("COMMIT");
  return {startupM,restoreM,restoreW,finishInCurrentTransaction:()=>finish(h,startupM)};
}
export async function createFleetActiveGraphV12(t:TestContext,driver:"node:sqlite"|"better-sqlite3",onAdmission:(h:H,id:string,purpose:string)=>void=()=>{}) {
  const h=await createFleetIntentGraphV12(t,driver),{db,all,insert,S,C,c,scope,batchId,routeId,instanceId}=h;
  const restoreM=uuid("1"),restoreW=uuid("2"),startupM=uuid("3");
  try {
    beginClaimAdminForTestV12(h,restoreM,"RESTORE",1,"RESTORING",{workspace_operation_id:restoreW});
    clockInsert(h,"workspace_operations",{...S,...C,operation_id:restoreW,mutation_id:restoreM,kind:"RESTORE",state:"RUNNING",
      expected_manifest_id:null,expected_workspace_revision:0,principal_kind:"SERVICE",principal_id:c.servicePrincipalId,
      trace_id:"claim-RESTORE",target_route_id:routeId,restore_destination_root:"/test/workspace/"+routeId,
      restore_staging_root:"/test/staging/"+restoreW,scope_kind:"FLEET",batch_kind:"FLEET",scope_id:scope,scope_epoch:1,
      batch_id:batchId,batch_member_ordinal:0,route_generation:1,sandbox_instance_id:instanceId,startup_deployment_epoch:1,
      immutable_input_digest:"a".repeat(64),started_at_ms:0},{started_at_ms:TEST_NOW});
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    onAdmission(h,restoreM,"RESTORE");
    db.exec("BEGIN IMMEDIATE");db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${TEST_NOW} WHERE operation_id=?`).run(restoreW);
    finish(h,restoreM);db.exec("COMMIT");
    beginClaimAdminForTestV12(h,startupM,"STARTUP",2,"RESTORING",{restore_operation_id:restoreW,expected_startup_phase:"INTENDED"});db.exec("COMMIT");
    onAdmission(h,startupM,"STARTUP");
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE prepared_route_startups SET phase='ALLOCATED',container_id=?,allocation_observed_at_ms=${TEST_NOW},allocation_running=0,allocation_paused=0,allocation_binding_digest=?,health_deadline_at_ms=min((SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id=prepared_route_startups.batch_id),${TEST_NOW}+health_policy_ttl_ms),updated_at_ms=${TEST_NOW} WHERE route_id=?`).run("f".repeat(64),"a".repeat(64),routeId);
    db.prepare(`UPDATE prepared_route_startups SET phase='HEALTHY',health_observed_at_ms=${TEST_NOW},health_binding_digest=?,health_authenticated=1,health_observation_json='{}',health_observation_digest=?,health_running=1,health_paused=0,updated_at_ms=${TEST_NOW} WHERE route_id=?`).run("b".repeat(64),"c".repeat(64),routeId);
    finish(h,startupM);db.exec("COMMIT");
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE route_generations SET state='ACTIVE',published_at_ms=${TEST_NOW} WHERE route_id=?`).run(routeId);
    db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${TEST_NOW} THEN ${TEST_NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${TEST_NOW} THEN (SELECT w.mutation_id FROM workspace_operations w WHERE w.org_id IS platform_session_execution.org_id AND w.agent_id IS platform_session_execution.agent_id AND w.session_id IS platform_session_execution.session_id AND w.target_route_id IS platform_session_execution.prepared_route_id AND w.kind='RESTORE' AND w.state='SUCCEEDED') ELSE workspace_last_use_mutation_id END,lifecycle_state='HOT',prepared_route_id=NULL,current_route_id=?,current_generation=1,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${TEST_NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(routeId,S.org_id,S.agent_id,S.session_id);
    db.prepare(`UPDATE prepared_route_startups SET phase='ACTIVE',updated_at_ms=${TEST_NOW} WHERE route_id=?`).run(routeId);
    db.prepare(`UPDATE route_batches SET state='ACTIVE',activated_at_ms=${TEST_NOW} WHERE batch_id=?`).run(batchId);
    db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=${TEST_NOW} WHERE scope_id=?`).run(scope);
    db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='CHILD_TERMINAL',released_at_ms=${TEST_NOW} WHERE claim_id=?`).run(h.claimId);
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");

    return h;
  } catch(error) {if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();throw error;}
}

export async function createFleetCaptureGraphV12(t:TestContext,driver:"node:sqlite"|"better-sqlite3",onAdmission:(h:H,id:string,purpose:string)=>void=()=>{},beforeClaimInsert?:ScopeClaimBirthProbeV12) {
  const h=await createFleetActiveGraphV12(t,driver,onAdmission),{db,all,insert,S,C,c,scope,batchId,routeId,instanceId}=h;
  const drainClaim=uuid("4"),drainId=uuid("5"),retirementId=uuid("6"),drainM=uuid("7"),captureM=uuid("8"),captureW=uuid("9");
  try {
    db.exec("BEGIN IMMEDIATE");
    db.prepare("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id=?").run(scope);
    const scopeClaim:Row={claim_id:drainClaim,scope_id:scope,claim_epoch:2,kind:"DOWN",claim_shape:"DOWN_ACTIVE_DRAIN",
      command_id:uuid("0"),immutable_request_digest:"d".repeat(64),accepted_scope_state:"ACTIVE",accepted_scope_epoch:1,
      accepted_batch_id:batchId,no_lifecycle_child_mode:null,initial_child_ordinal:1,initial_child_kind:"DRAIN",
      initial_child_authority_id:drainId,created_deployment_epoch:1,owner_epoch:1,owner_deployment_epoch:1,
      close_turn_admission:1,close_non_lifecycle_admin_admission:1,lease_owner_id:"drain-owner",lease_verifier:Buffer.alloc(32,2),
      lease_deadline_at_ms:0,state:"RUNNING",created_at_ms:0};
    beforeClaimInsert?.(h,Object.freeze({...scopeClaim}));
    clockInsert(h,"fleet_scope_command_claim",scopeClaim,{created_at_ms:TEST_NOW,lease_deadline_at_ms:TEST_NOW+"+60000"});
    clockInsert(h,"fleet_scope_lifecycle_child_ref",{scope_claim_id:drainClaim,scope_claim_epoch:2,scope_id:scope,
      scope_claim_kind:"DOWN",scope_claim_shape:"DOWN_ACTIVE_DRAIN",child_ordinal:1,child_kind:"DRAIN",child_authority_id:drainId,
      drain_id:drainId,created_at_ms:0},{created_at_ms:TEST_NOW});
    clockInsert(h,"scope_drains",{drain_id:drainId,scope_id:scope,scope_kind:"FLEET",scope_epoch:1,batch_id:batchId,
      deployment_epoch:1,state:"DRAINING",service_principal_id:c.servicePrincipalId,trace_id:"test-drain",
      lease_verifier:Buffer.alloc(32,2),lease_deadline_at_ms:0,started_at_ms:0,scope_claim_id:drainClaim,scope_claim_epoch:2,
      scope_claim_kind:"DOWN",scope_claim_shape:"DOWN_ACTIVE_DRAIN",scope_claim_child_ordinal:1,scope_claim_child_kind:"DRAIN"},
      {started_at_ms:TEST_NOW,lease_deadline_at_ms:TEST_NOW+"+60000"});
    db.prepare(`UPDATE route_scopes SET state='DRAINING',updated_at_ms=${TEST_NOW} WHERE scope_id=?`).run(scope);
    db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(routeId);
    clockInsert(h,"route_retirements",{...S,...C,retirement_id:retirementId,drain_id:drainId,scope_id:scope,scope_epoch:1,
      batch_id:batchId,deployment_epoch:1,route_id:routeId,generation:1,sandbox_instance_id:instanceId,route_deployment_epoch:1,
      state:"DRAINING",expected_manifest_id:null,expected_workspace_revision:0,source_cwd:"/workspace",source_agent_env_json:"{}",service_principal_id:c.servicePrincipalId,
      trace_id:"test-retirement",lease_verifier:Buffer.alloc(32,2),lease_deadline_at_ms:0,created_at_ms:0,updated_at_ms:0},
      {created_at_ms:TEST_NOW,updated_at_ms:TEST_NOW,lease_deadline_at_ms:TEST_NOW+"+60000"});
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    beginClaimAdminForTestV12(h,drainM,"SCOPE_DRAIN",3,"HOT",{retirement_id:retirementId,expected_retirement_state:"DRAINING"});db.exec("COMMIT");
    onAdmission(h,drainM,"SCOPE_DRAIN");
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE route_retirements SET state='BOUND',container_id=?,workspace_root=?,base_image_digest=?,updated_at_ms=${TEST_NOW} WHERE retirement_id=?`).run("f".repeat(64),"/test/workspace/"+routeId,"a".repeat(64),retirementId);
    db.prepare(`UPDATE route_retirements SET state='FROZEN',updated_at_ms=${TEST_NOW} WHERE retirement_id=?`).run(retirementId);
    finish(h,drainM);db.exec("COMMIT");
    beginClaimAdminForTestV12(h,captureM,"WORKSPACE_CAPTURE",4,"CAPTURING",{retirement_id:retirementId,workspace_operation_id:captureW});
    clockInsert(h,"workspace_operations",{...S,operation_id:captureW,mutation_id:captureM,kind:"CAPTURE",state:"RUNNING",
      candidate_generation:1,expected_manifest_id:null,expected_workspace_revision:0,principal_kind:"SERVICE",
      principal_id:c.servicePrincipalId,trace_id:"claim-WORKSPACE_CAPTURE",retirement_id:retirementId,
      immutable_input_digest:"a".repeat(64),started_at_ms:0},{started_at_ms:TEST_NOW});
    const objectKey=`org/${Buffer.from(S.org_id).toString("hex")}/agent/${Buffer.from(S.agent_id).toString("hex")}/session/${Buffer.from(S.session_id).toString("hex")}/manifest-generation/1/${"d".repeat(64)}`;
    clockInsert(h,"platform_workspace_manifest_candidates",{...S,...C,manifest_generation:1,manifest_id:"candidate-one",
      mutation_id:captureM,capture_operation_id:captureW,deployment_epoch:1,route_id:routeId,route_generation:1,
      sandbox_instance_id:instanceId,route_deployment_epoch:1,base_manifest_id:null,base_workspace_version:0,
      object_key:objectKey,bundle_digest:"d".repeat(64),bundle_byte_size:0,file_count:0,directory_count:0,
      base_image_digest:"a".repeat(64),state:"BUILDING",claim_secret_hash:Buffer.alloc(32,3),claim_expires_at_ms:0,created_at_ms:0},
      {created_at_ms:TEST_NOW,claim_expires_at_ms:`(SELECT lease_deadline_at_ms FROM mutations WHERE turn_id='${captureM}')`});
    assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
    onAdmission(h,captureM,"WORKSPACE_CAPTURE");
    return {...h,captureM,captureW,drainClaim,drainId,retirementId,clockInsert:(table:string,row:Row,clocks:Record<string,string>)=>clockInsert(h,table,row,clocks)};
  } catch(error) {if("isTransaction" in db?db.isTransaction:db.inTransaction)db.exec("ROLLBACK");db.close();throw error;}
}
