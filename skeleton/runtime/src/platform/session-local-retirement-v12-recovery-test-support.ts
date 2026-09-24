/** Real retained parents; all observation/cleanup receipts are private synthetic SQL facts. */
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import type { TestContext } from "node:test";
import { createAttachedLazyGraphForTestV12, LIFECYCLE_TEST_NOW as NOW } from "./session-lifecycle-v12-real-parent-test-support.ts";
import { insertInteractionClockRow, type InteractionGraphV12 } from "./session-interaction-v12-real-parent-test-support.ts";
import { canonicalEntryPlanV12 } from "./session-transcript-action-v12-codec.ts";

type Harness = InteractionGraphV12;
type Value = string | number | bigint | Uint8Array | null;
type Omission = "none" | "abandon" | "purpose" | "record" | "selector" | "root" | "candidate";
type FinalOmission = "none" | "pse" | "generation" | "batch" | "scope" | "retirement" | "recovery" | "mutation" | "clear";
export type ProofPublicationProbeForTestV12 = (point: "before" | "commit", h: Harness) => void;

/** Private complete transcript + ordinary capture history for proof-ledger attacks.
 * This composes actual R/P/A/B parents and canonical source bytes. It is not a production
 * Transcript writer, capture dispatcher, external receipt verifier or an alternate authority.
 */
export async function createPublishedProofHistoryForTestV12(t: TestContext, driver: "node:sqlite" | "better-sqlite3",
  probes: Readonly<{ transcript?: ProofPublicationProbeForTestV12; workspace?: ProofPublicationProbeForTestV12; retainConfigurationPublisherForTestOnly?: boolean }> = {}) {
  const h = await createAttachedLazyGraphForTestV12(t, driver, Buffer.from('{"content":"proof-history","timestamp":0}'),1,probes.retainConfigurationPublisherForTestOnly);
  const { db, all, insert, S, turnId } = h;
  try {
    db.exec("BEGIN IMMEDIATE"); h.activate(); db.exec("COMMIT");
    const source = all("SELECT * FROM platform_interaction_events WHERE accepted_owner_mutation_id=?", [turnId])[0]!;
    assert.ok(source.canonical_request_bytes instanceof Uint8Array);
    const body = Uint8Array.from(source.canonical_request_bytes);
    assert.deepEqual(createHash("sha256").update(body).digest(), Buffer.from(source.canonical_request_digest as Uint8Array));
    const entryId = "ent_" + randomUUID(), actionId = "tac_" + Buffer.from(randomUUID().replaceAll("-", ""), "hex").toString("base64url");
    const timestamp = "2026-09-15T00:00:00.000Z";
    const plan = canonicalEntryPlanV12([{ ordinal: 1, parent: null, entryType: "message", entryTimestamp: timestamp,
      messageRole: "user", customType: null, leafTarget: null, labelTarget: null, compactionFirstKept: null, canonicalBodyBytes: body }]);
    // Independent literal framing of this one-entry, all-null-reference vector, not placeholder digests.
    const digest = createHash("sha256").update(Buffer.from("agent-platform/transcript-entry/v1\0", "ascii"));
    for (const field of [entryId, null, "message", timestamp, "user", null, null, null, null, body]) {
      if (field === null) { digest.update(Buffer.from([0])); continue; }
      const value = typeof field === "string" ? Buffer.from(field, "utf8") : Buffer.from(field);
      const length = Buffer.alloc(8); length.writeBigUInt64BE(BigInt(value.length));
      digest.update(Buffer.from([1])).update(length).update(value);
    }
    db.exec("BEGIN IMMEDIATE");
    insertInteractionClockRow(h, "platform_transcript_actions", { ...S, action_id: actionId, action_kind: "TURN_INGRESS_USER",
      author_kind: "ACTOR", origin_actor_id: source.origin_actor_id!, origin_actor_assertion_id: source.origin_actor_assertion_id!,
      origin_trace_id: source.origin_trace_id!, producer_service_identity: null,
      contributing_actor_ids_bytes: Buffer.from(JSON.stringify([source.origin_actor_id])), round_seq: 1,
      source_application_id: source.source_application_id!, source_installation_id: source.source_installation_id!,
      source_conversation_id: source.source_conversation_id!, source_event_id: source.source_event_id!, navigation_request_id: null,
      action_input_digest: source.canonical_request_digest!, created_at_ms: 0 }, { created_at_ms: NOW });
    db.prepare("UPDATE platform_interaction_events SET delivery_state='CONSUMED' WHERE accepted_owner_mutation_id=?").run(turnId);
    insertInteractionClockRow(h, "platform_transcript_entries", { ...S, entry_id: entryId, owner_mutation_id: turnId, action_id: actionId,
      action_entry_ordinal: 1, mutation_sequence: 1, publication_version: null, visibility: "PENDING", created_at_ms: 0,
      committed_at_ms: null, parent_entry_id: null, entry_type: "message", entry_timestamp: timestamp, message_role: "user",
      custom_type: null, leaf_target_entry_id: null, label_target_entry_id: null, compaction_first_kept_entry_id: null,
      canonical_body_bytes: body, entry_content_digest: digest.digest() }, { created_at_ms: NOW });
    insertInteractionClockRow(h, "platform_transcript_action_attempts", { ...S, action_id: actionId, owner_mutation_id: turnId,
      expected_entry_count: 1, entry_plan_digest: Buffer.from(plan.digestHex, "hex"), first_mutation_sequence: 1,
      next_mutation_sequence: 2, sealed_at_ms: 0 }, { sealed_at_ms: NOW });
    insertInteractionClockRow(h, "platform_transcript_action_first_plans", { ...S, action_id: actionId, first_owner_mutation_id: turnId,
      expected_entry_count: 1, entry_plan_digest: Buffer.from(plan.digestHex, "hex"), sealed_at_ms: 0 }, { sealed_at_ms: NOW });
    db.prepare("UPDATE mutations SET next_sequence=2 WHERE turn_id=?").run(turnId);
    assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
    probes.transcript?.("before", h);
    db.exec("BEGIN IMMEDIATE");
    db.prepare("UPDATE mutations SET status='COMMITTING' WHERE turn_id=?").run(turnId);
    db.prepare(`UPDATE platform_transcript_entries SET visibility='COMMITTED',publication_version=1,committed_at_ms=${NOW}
      WHERE entry_id=?`).run(entryId);
    insert("platform_session_transcript_versions", { ...S, transcript_version: 1, committed_transcript_head: entryId, publication_mutation_id: turnId });
    db.prepare(`UPDATE platform_session_execution SET transcript_version=1,committed_transcript_head=?,row_version=row_version+1,
      updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(entryId, ...Object.values(S));
    db.prepare(`UPDATE mutations SET status='COMMITTED',committed_context_digest=?,ended_at_ms=${NOW} WHERE turn_id=?`).run("a".repeat(64), turnId);
    db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,
        workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_turn_id ELSE workspace_last_use_mutation_id END,
        current_turn_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
      WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
    assert.deepEqual(all("PRAGMA foreign_key_check"), []);
    probes.transcript?.("commit", h);
    db.exec("COMMIT");
    const retirement = completeOrdinaryRetirementForTestV12(h, "HIBERNATE", undefined, probes.workspace);
    assert.equal(retirement.cold.transcript_version, 1n); assert.equal(retirement.cold.committed_transcript_head, entryId);
    return { ...h, entryId, actionId, retirement };
  } catch (error) {
    if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK");
    db.close(); throw error;
  }
}

/** Complete real ordinary durability/retirement history; all physical receipts are synthetic. */
export function completeOrdinaryRetirementForTestV12(h: Harness, purpose: "HIBERNATE" | "ROUTE_REPLACE" = "HIBERNATE",
  failure?: "before-capture" | "failed-capture", publicationProbe?: ProofPublicationProbeForTestV12) {
  const {db,all,insert,S}=h;
  const current=()=>all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(S))[0]!;
  const source=current();
  assert.equal(source.lifecycle_state,"HOT");assert.equal(source.current_turn_id,null);assert.equal(source.current_admin_operation_id,null);
  const g=all("SELECT * FROM route_generations WHERE route_id=?",[source.current_route_id!])[0]!;
  const ps=all("SELECT * FROM prepared_route_startups WHERE route_id=?",[g.route_id!])[0]!;
  const C={config_version:g.config_version!,configuration_digest:g.configuration_digest!,resolved_bundle_digest:g.resolved_bundle_digest!};
  const route={route_id:g.route_id!,generation:g.generation!,sandbox_instance_id:g.sandbox_instance_id!,route_deployment_epoch:g.deployment_epoch!};
  const epoch=all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch!;
  const adminId=randomUUID(),retirementId=randomUUID(),captureId=randomUUID(),manifestId=randomUUID(),terminalId=randomUUID();
  const generation=BigInt(all("SELECT next_manifest_generation FROM platform_workspace_generation_allocators WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(S))[0]!.next_manifest_generation as number|bigint);
  const workspaceVersion=BigInt(source.workspace_version as number|bigint)+1n;
  const recover=()=>{
    const q=createRetirementRecoveryForTestV12(h,retirementId,"COLD");
    q.admit("none",{},{},failure==="failed-capture"?"FAILED":"ABORTED");q.observe();q.finish();
    const cold=current();
    assert.equal(cold.workspace_version,source.workspace_version);assert.equal(cold.workspace_manifest_id,source.workspace_manifest_id);
    assert.equal(all("SELECT captured_workspace_version FROM platform_session_route_retirements WHERE retirement_id=?",[retirementId])[0]!.captured_workspace_version,null);
    return {adminId,terminalId:q.adminId,retirementId,captureId,manifestId:cold.workspace_manifest_id!,
      workspaceVersion:BigInt(cold.workspace_version as number|bigint),generation:null,source,cold};
  };
  const owner=(id:string,ownerPurpose:string,trace:string,p:Record<string,Value>)=>insertInteractionClockRow(h,"mutations",{...S,...C,...route,
    mutation_storage_row_id:Number(all("SELECT coalesce(max(mutation_storage_row_id),0)+1 AS n FROM mutations")[0]!.n),turn_id:id,
    kind:"ADMIN",purpose:ownerPurpose,lease_verifier:Buffer.alloc(32,9),admission_deployment_epoch:epoch,
    service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,trace_id:trace,model_profile_digest:null,
    expected_lifecycle_state:p.lifecycle_state!,expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
    status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:p.committed_transcript_head!,transcript_base_version:p.transcript_version!,
    workspace_base_manifest_id:p.workspace_manifest_id!,workspace_base_version:p.workspace_version!,next_sequence:1,committed_context_digest:null,
    started_at_ms:0,ended_at_ms:null},{started_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});
  const pending=(id:string)=>{
    db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,
      updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(id,...Object.values(S));return current();
  };
  const clear=()=>db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
  const commit=()=>{db.exec("COMMIT");assert.deepEqual(all("PRAGMA foreign_key_check"),[]);};
  db.exec("BEGIN IMMEDIATE");
  const p=pending(adminId);
  insert("platform_ordinary_admin_mutation_purposes",{...S,...C,...route,admin_operation_id:adminId,purpose,admission_deployment_epoch:epoch,
    expected_lifecycle_state:"HOT",expected_row_version:p.row_version!,expected_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,
    target_config_version:purpose==="ROUTE_REPLACE"?h.C.config_version:null,
    target_configuration_digest:purpose==="ROUTE_REPLACE"?h.C.configuration_digest:null,
    target_resolved_bundle_digest:purpose==="ROUTE_REPLACE"?h.C.resolved_bundle_digest:null});
  insertInteractionClockRow(h,"platform_session_route_retirements",{...S,...C,...route,retirement_id:retirementId,capture_admin_operation_id:adminId,
    capture_operation_id:captureId,capture_purpose:purpose,created_deployment_epoch:epoch,source_row_version:p.row_version!,
    source_previous_reconciliation_id:p.last_lifecycle_reconciliation_id!,scope_kind:g.scope_kind!,scope_id:g.scope_id!,scope_epoch:g.scope_epoch!,
    batch_id:g.batch_id!,batch_kind:g.batch_kind!,base_workspace_version:p.workspace_version!,base_workspace_manifest_id:p.workspace_manifest_id!,
    base_transcript_version:p.transcript_version!,base_transcript_head:p.committed_transcript_head!,source_cwd:p.cwd!,source_agent_env_json:p.agent_env_json!,
    source_context_digest:"a".repeat(64),service_principal_id:h.c.servicePrincipalId,trace_id:"ordinary-durable-retirement",immutable_input_digest:"b".repeat(64),
    state:"INTENDED",created_at_ms:0,updated_at_ms:0},{created_at_ms:NOW,updated_at_ms:NOW});
  owner(adminId,purpose,"ordinary-durable-retirement",p);commit();
  db.exec("BEGIN IMMEDIATE");
  db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(g.route_id!);
  db.prepare(`UPDATE platform_session_route_retirements SET state='FROZEN',frozen_container_id=?,frozen_workspace_root=?,frozen_base_image_digest=?,
    frozen_running=1,frozen_paused=1,freeze_observed_at_ms=${NOW},freeze_binding_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`)
    .run(ps.container_id!,ps.workspace_mount_source!,ps.image_digest!,"e".repeat(64),retirementId);commit();
  if(failure==="before-capture")return recover();
  db.exec("BEGIN IMMEDIATE");
  db.prepare(`UPDATE platform_session_execution SET lifecycle_state='CAPTURING',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
    WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
  db.prepare(`UPDATE platform_session_route_retirements SET state='CAPTURING',updated_at_ms=${NOW} WHERE retirement_id=?`).run(retirementId);
  insertInteractionClockRow(h,"workspace_operations",{...S,operation_id:captureId,mutation_id:adminId,kind:"CAPTURE",state:"RUNNING",
    candidate_generation:generation,expected_manifest_id:p.workspace_manifest_id!,expected_workspace_revision:p.workspace_version!,principal_kind:"SERVICE",
    principal_id:h.c.servicePrincipalId,trace_id:"ordinary-durable-retirement",retirement_id:null,immutable_input_digest:"c".repeat(64),started_at_ms:0},{started_at_ms:NOW});
  const objectKey=`org/${Buffer.from(S.org_id).toString("hex")}/agent/${Buffer.from(S.agent_id).toString("hex")}/session/${Buffer.from(S.session_id).toString("hex")}/manifest-generation/${generation}/${"d".repeat(64)}`;
  insertInteractionClockRow(h,"platform_workspace_manifest_candidates",{...S,...C,manifest_generation:generation,manifest_id:manifestId,
    mutation_id:adminId,capture_operation_id:captureId,deployment_epoch:epoch,route_id:g.route_id!,route_generation:g.generation!,
    sandbox_instance_id:g.sandbox_instance_id!,route_deployment_epoch:g.deployment_epoch!,base_manifest_id:p.workspace_manifest_id!,base_workspace_version:p.workspace_version!,
    object_key:objectKey,bundle_digest:"d".repeat(64),bundle_byte_size:0,file_count:0,directory_count:0,base_image_digest:ps.image_digest!,
    state:"BUILDING",claim_secret_hash:Buffer.alloc(32,3),claim_expires_at_ms:0,created_at_ms:0},
    {created_at_ms:NOW,claim_expires_at_ms:`(SELECT lease_deadline_at_ms FROM mutations WHERE turn_id='${adminId}')`});commit();
  if(failure==="failed-capture")return recover();
  publicationProbe?.("before", h);
  db.exec("BEGIN IMMEDIATE");
  db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureId);
  db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='READY',claim_secret_hash=NULL,claim_expires_at_ms=NULL,ready_at_ms=${NOW}
    WHERE capture_operation_id=?`).run(captureId);
  insert("platform_session_workspace_versions",{...S,workspace_version:workspaceVersion,workspace_manifest_id:manifestId,workspace_state:"PRESENT",publication_mutation_id:adminId});
  db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,
        workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,
        workspace_version=?,workspace_manifest_id=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
    WHERE org_id=? AND agent_id=? AND session_id=?`).run(workspaceVersion,manifestId,...Object.values(S));
  db.prepare(`UPDATE platform_session_route_retirements SET state='CAPTURED',captured_workspace_version=?,captured_manifest_id=?,captured_at_ms=${NOW},
    updated_at_ms=${NOW} WHERE retirement_id=?`).run(workspaceVersion,manifestId,retirementId);
  db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);clear();
  assert.deepEqual(all("PRAGMA foreign_key_check"), []);
  publicationProbe?.("commit", h);
  commit();
  db.exec("BEGIN IMMEDIATE");
  const cleanup=pending(terminalId);
  insert("platform_ordinary_admin_mutation_purposes",{...S,...C,...route,admin_operation_id:terminalId,purpose:"ROUTE_RETIRE",admission_deployment_epoch:epoch,
    expected_lifecycle_state:"CAPTURING",expected_row_version:cleanup.row_version!,expected_previous_reconciliation_id:cleanup.last_lifecycle_reconciliation_id!});
  db.prepare(`UPDATE platform_session_route_retirements SET state='REMOVING',terminal_admin_operation_id=?,terminal_deployment_epoch=?,terminal_source_row_version=?,
    terminal_service_principal_id=?,terminal_trace_id='ordinary-durable-cleanup',terminal_input_digest=?,terminal_intended_at_ms=${NOW},updated_at_ms=${NOW}
    WHERE retirement_id=?`).run(terminalId,epoch,cleanup.row_version!,h.c.servicePrincipalId,"f".repeat(64),retirementId);
  owner(terminalId,"ROUTE_RETIRE","ordinary-durable-cleanup",cleanup);commit();
  db.prepare(`UPDATE platform_session_route_retirements SET state='REMOVED',removed_container_id=frozen_container_id,compute_absent_at_ms=${NOW},
    removal_binding_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run("7".repeat(64),retirementId);
  db.exec("BEGIN IMMEDIATE");
  db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',current_route_id=NULL,current_generation=NULL,row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
  db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(g.route_id!);
  db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(g.batch_id!);
  db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(g.scope_id!);
  db.prepare(`UPDATE platform_session_route_retirements SET state='COMPLETED',residue_cleaned_at_ms=${NOW},residue_binding_digest=?,completed_at_ms=${NOW},
    updated_at_ms=${NOW} WHERE retirement_id=?`).run("8".repeat(64),retirementId);
  db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(terminalId);clear();commit();
  const cold=current();assert.equal(cold.lifecycle_state,"COLD");assert.equal(cold.workspace_version,workspaceVersion);assert.equal(cold.workspace_manifest_id,manifestId);
  assert.equal(cold.current_admin_operation_id,null);assert.equal(cold.current_route_id,null);
  for(const key of ["transcript_version","committed_transcript_head","cwd","agent_env_json"])assert.equal(cold[key],source[key]);
  return {adminId,terminalId,retirementId,captureId,manifestId,workspaceVersion,generation,source,cold};
}

/** Observe actual DB expiry; elapsed monotonic timer time is not the DB clock. */
export async function waitForDatabaseLeaseExpiryForTestV12(h: Harness, mutationId: string,
  diagnostic: (message: string) => void): Promise<void> {
  const before = h.all(`SELECT started_at_ms,lease_deadline_at_ms,${NOW} AS db_now FROM mutations WHERE turn_id=?`, [mutationId])[0]!;
  const lease = Number(before.lease_deadline_at_ms), initial = Number(before.db_now);
  assert.equal(lease - Number(before.started_at_ms), 60_000, "the original database lease is not shortened");
  const started = process.hrtime.bigint();
  const maximumWait = BigInt(Math.max(0, lease - initial) + 30_000) * 1_000_000n;
  let observed = initial, polls = 0;
  while (observed < lease) {
    assert.ok(process.hrtime.bigint() - started < maximumWait,
      `database clock did not reach lease within bounded wait: observed=${observed}, lease=${lease}`);
    await new Promise(resolve => setTimeout(resolve, Math.min(1_000, Math.max(1, lease - observed + 25))));
    observed = Number(h.all(`SELECT ${NOW} AS db_now`)[0]!.db_now);
    polls++;
  }
  assert.equal(Number(h.all("SELECT lease_deadline_at_ms FROM mutations WHERE turn_id=?", [mutationId])[0]!.lease_deadline_at_ms), lease);
  diagnostic(`actual database expiry: initial=${initial}; lease=${lease}; observed=${observed}; polls=${polls}; monotonic_ms=${Number(process.hrtime.bigint() - started) / 1e6}`);
}

export function advanceRetirementEpochForTestV12(h: Harness): void {
  const before=h.all("SELECT * FROM mutations"), epoch=Number(h.all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch);
  insertInteractionClockRow(h,"local_workspace_restore_operations",{restore_operation_id:randomUUID(),
    service_principal_id:h.c.servicePrincipalId,trace_id:"local-recovery-epoch",reason:"private SQL restore receipt",
    canonical_backup_root:"/test/backup",canonical_target_root:"/test/restored",canonical_fleet_spec_path:"/test/fleet.json",
    limits_digest:"sha256:"+"a".repeat(64),immutable_input_digest:"sha256:"+"b".repeat(64),
    expected_deployment_epoch:epoch,claimed_deployment_epoch:epoch+1,created_at_ms:0},{created_at_ms:NOW});
  assert.equal(Number(h.all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch),epoch+1);
  assert.deepEqual(h.all("SELECT * FROM mutations"),before,"the sole A-local owner does not rewrite old mutation authority");
}

export function createRetirementRecoveryForTestV12(h: Harness, retirementId: string, outcome: "HOT" | "COLD",
  reason: "OWNER_ABORTED" | "DB_LEASE_EXPIRED" | "DEPLOYMENT_RESTORED" = "OWNER_ABORTED") {
  const {db,all,insert,S,C}=h, recoveryId=randomUUID(), adminId=randomUUID();
  const r=all("SELECT * FROM platform_session_route_retirements WHERE retirement_id=?",[retirementId])[0]!;
  const previous=r.selected_recovery_id===null?null:all("SELECT * FROM platform_session_route_retirement_recoveries WHERE recovery_operation_id=?",[r.selected_recovery_id!])[0]!;
  const sourcePhase=String(previous ? previous.source_retirement_state : r.state);
  assert.ok(["INTENDED","FROZEN","CAPTURING","REMOVING","REMOVED"].includes(sourcePhase));
  const abandonedId=String(previous ? previous.admin_operation_id : ["REMOVING","REMOVED"].includes(sourcePhase) ? r.terminal_admin_operation_id : r.capture_admin_operation_id);
  const abandonedStatus=reason==="DB_LEASE_EXPIRED"?"EXPIRED":"ABORTED";
  const epoch=Number(all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch);
  const sequence=Number(r.recovery_epoch)+1;
  const p=()=>all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?",Object.values(S))[0]!;
  const source=p();
  const snapshot=()=>["platform_session_execution","platform_session_route_retirements","platform_session_route_retirement_recoveries",
    "platform_ordinary_admin_mutation_purposes","mutations","workspace_operations","platform_workspace_manifest_candidates",
    "platform_session_workspace_versions","route_generations","route_batches","route_scopes","platform_authority_state","local_workspace_restore_operations"]
    .map(table=>all(`SELECT * FROM ${table}`));
  const admit=(omit:Omission="none", overrides:Record<string,Value>={}, rootOverrides:Record<string,Value>={}, captureStatus:"ABORTED"|"EXPIRED"|"FAILED"=abandonedStatus)=>{
    db.exec("BEGIN IMMEDIATE");
    if(omit!=="abandon") {
      // Explicit failure belongs to the still-current capture owner, before abandonment.
      if(!previous&&sourcePhase==="CAPTURING"&&captureStatus==="FAILED")
        db.prepare(`UPDATE workspace_operations SET state='FAILED',finished_at_ms=${NOW},error_code='CAPTURE_FAILED',error_detail='private synthetic capture failure' WHERE operation_id=?`)
          .run(r.capture_operation_id!);
      db.prepare(`UPDATE mutations SET status=?,ended_at_ms=${NOW} WHERE turn_id=?`).run(abandonedStatus,abandonedId);
      if(previous) db.prepare(`UPDATE platform_session_route_retirement_recoveries SET state=?,finished_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`)
        .run(abandonedStatus,previous.recovery_operation_id!);
      else if(sourcePhase==="CAPTURING") {
        if(captureStatus!=="FAILED") db.prepare(`UPDATE workspace_operations SET state=?,finished_at_ms=${NOW} WHERE operation_id=?`).run(captureStatus,r.capture_operation_id!);
        if(omit!=="candidate") db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',claim_secret_hash=NULL,claim_expires_at_ms=NULL,orphaned_at_ms=${NOW} WHERE capture_operation_id=?`)
          .run(r.capture_operation_id!);
      }
    }
    db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,row_version=row_version+1,
      updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(adminId,...Object.values(S));
    const pending=p();
    if(omit!=="purpose") insert("platform_ordinary_admin_mutation_purposes",{...S,...C,admin_operation_id:adminId,purpose:"ROUTE_RETIRE",
      admission_deployment_epoch:epoch,expected_lifecycle_state:pending.lifecycle_state!,expected_row_version:pending.row_version!,
      expected_previous_reconciliation_id:pending.last_lifecycle_reconciliation_id!,route_id:r.route_id!,generation:r.generation!,
      sandbox_instance_id:r.sandbox_instance_id!,route_deployment_epoch:r.route_deployment_epoch!});
    if(omit!=="record") insertInteractionClockRow(h,"platform_session_route_retirement_recoveries",{...S,recovery_operation_id:recoveryId,
      retirement_id:retirementId,recovery_epoch:sequence,previous_recovery_id:r.selected_recovery_id!,source_retirement_state:sourcePhase,
      admin_operation_id:adminId,abandoned_admin_operation_id:abandonedId,abandoned_status:abandonedStatus,creator_deployment_epoch:epoch,
      source_row_version:pending.row_version!,source_lifecycle_state:pending.lifecycle_state!,source_workspace_version:pending.workspace_version!,
      source_workspace_manifest_id:pending.workspace_manifest_id!,service_principal_id:h.c.servicePrincipalId,trace_id:"local-recovery",
      immutable_input_digest:"c".repeat(64),reason,state:"RUNNING",created_at_ms:0,updated_at_ms:0,...overrides},{created_at_ms:NOW,updated_at_ms:NOW});
    if(omit!=="selector") db.prepare(`UPDATE platform_session_route_retirements SET state='RECOVERING',recovery_epoch=?,selected_recovery_id=?,
      recovery_source_state=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(sequence,recoveryId,sourcePhase,retirementId);
    if(omit!=="root") insertInteractionClockRow(h,"mutations",{...S,...C,mutation_storage_row_id:Number(all("SELECT max(mutation_storage_row_id)+1 AS n FROM mutations")[0]!.n),
      turn_id:adminId,kind:"ADMIN",purpose:"ROUTE_RETIRE",lease_verifier:Buffer.alloc(32,10),admission_deployment_epoch:epoch,
      service_principal_id:h.c.servicePrincipalId,actor_assertion_id:null,trace_id:"local-recovery",model_profile_digest:null,
      route_id:r.route_id!,generation:r.generation!,sandbox_instance_id:r.sandbox_instance_id!,route_deployment_epoch:r.route_deployment_epoch!,
      expected_lifecycle_state:pending.lifecycle_state!,expected_row_version:pending.row_version!,expected_previous_reconciliation_id:pending.last_lifecycle_reconciliation_id!,
      status:"RUNNING",phase:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:pending.committed_transcript_head!,
      transcript_base_version:pending.transcript_version!,workspace_base_manifest_id:pending.workspace_manifest_id!,workspace_base_version:pending.workspace_version!,
      next_sequence:1,committed_context_digest:null,started_at_ms:0,ended_at_ms:null,...rootOverrides},{started_at_ms:NOW,lease_deadline_at_ms:NOW+"+60000"});
    db.exec("COMMIT"); assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
  };
  const observe=(overrides:Record<string,Value>={}, clockOffset=0)=>{
    assert.ok(Number.isSafeInteger(clockOffset));
    const startup=all("SELECT * FROM prepared_route_startups WHERE route_id=?",[r.route_id!])[0]!;
    const values={state:"OBSERVED",outcome,observed_container_id:startup.container_id!,observed_workspace_root:startup.workspace_mount_source!,
      observed_base_image_digest:startup.image_digest!,observed_running:outcome==="HOT"?1:0,observed_paused:outcome==="HOT"?0:null,
      observation_binding_digest:"d".repeat(64),...overrides};
    const keys=Object.keys(values);
    db.prepare(`UPDATE platform_session_route_retirement_recoveries SET ${keys.map(key=>key+"=?").join(",")},
      observed_at_ms=${NOW}+${clockOffset},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run(...Object.values(values),recoveryId);
  };
  const finish=(omit:FinalOmission="none")=>{
    db.exec("BEGIN IMMEDIATE");
    if(omit!=="pse"&&outcome!==source.lifecycle_state) db.prepare(`UPDATE platform_session_execution SET lifecycle_state=?,current_route_id=?,current_generation=?,row_version=row_version+1,
      updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(outcome,
        outcome==="HOT"?r.route_id!:null,outcome==="HOT"?r.generation!:null,...Object.values(S));
    if(outcome==="COLD") {
      if(omit!=="generation") db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(r.route_id!);
      if(omit!=="batch") db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(r.batch_id!);
      if(omit!=="scope") db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(r.scope_id!);
    } else {
      if(omit!=="generation"&&all("SELECT state FROM route_generations WHERE route_id=?",[r.route_id!])[0]!.state==="DRAINING")
        db.prepare("UPDATE route_generations SET state='ACTIVE' WHERE route_id=?").run(r.route_id!);
      if(omit!=="batch"&&all("SELECT state FROM route_batches WHERE batch_id=?",[r.batch_id!])[0]!.state==="DRAINING")
        db.prepare("UPDATE route_batches SET state='ACTIVE' WHERE batch_id=?").run(r.batch_id!);
      if(omit!=="scope"&&all("SELECT state FROM route_scopes WHERE scope_id=?",[r.scope_id!])[0]!.state==="DRAINING")
        db.prepare(`UPDATE route_scopes SET state='ACTIVE',updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(r.scope_id!);
    }
    if(omit!=="retirement") db.prepare(`UPDATE platform_session_route_retirements SET state=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(outcome==="HOT"?"RETURNED_SOURCE":"COMPLETED",retirementId);
    if(omit!=="recovery") db.prepare(`UPDATE platform_session_route_retirement_recoveries SET state='COMPLETED',cleanup_at_ms=${NOW},cleanup_binding_digest=?,
      finished_at_ms=${NOW},updated_at_ms=${NOW} WHERE recovery_operation_id=?`).run("e".repeat(64),recoveryId);
    if(omit!=="mutation") db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
    if(omit!=="clear") db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,
      updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
    db.exec("COMMIT"); assert.deepEqual(all("PRAGMA foreign_key_check"),[]);
    const result=p(); assert.equal(result.lifecycle_state,outcome); assert.equal(result.current_admin_operation_id,null);
    for(const key of ["workspace_version","workspace_manifest_id","transcript_version","committed_transcript_head","cwd","agent_env_json"])
      assert.equal(result[key],source[key],"recovery retains the exact durable source: "+key);
    assert.equal(all("SELECT status FROM mutations WHERE turn_id=?",[abandonedId])[0]!.status,abandonedStatus);
    assert.equal(all("SELECT state FROM platform_session_route_retirement_recoveries WHERE recovery_operation_id=?",[recoveryId])[0]!.state,"COMPLETED");
  };
  return {admit,observe,finish,snapshot,recoveryId,adminId,abandonedId,source,sourcePhase};
}
