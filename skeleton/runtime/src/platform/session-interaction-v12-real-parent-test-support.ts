/** Complete real R/P/A/B parents for private B-role tests; no production minter or provider. */
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import type { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

export type InteractionGraphV12 = Awaited<ReturnType<typeof createRealSessionGraphV12>>;
type Row = Record<string, string | bigint | number | Uint8Array | null>;
export const INTERACTION_TEST_NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const R_NOW = "CAST(unixepoch('subsec') * 1000 AS INTEGER)";
export const interactionTestId = (prefix: string): string => prefix + randomBytes(16).toString("base64url");

export function insertInteractionClockRow(h: InteractionGraphV12, table: string, row: Row, clocks: Readonly<Record<string,string>> = {}): void {
  const columns = Object.keys(row);
  h.db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${columns.map(k => clocks[k] ?? "?").join(",")})`)
    .run(...columns.filter(k => clocks[k] === undefined).map(k => row[k]!));
}

export function grantInteractionForTest(h: InteractionGraphV12, action: "SESSION_MESSAGE" | "SESSION_RESUME" | "SESSION_TREE_NAVIGATION"): void {
  // Copy the complete retained grant topology, not abbreviated parent tables or authority stubs.
  const revision = h.all("SELECT * FROM web_interaction_action_grant_revisions WHERE action='SESSION_CREATE' AND agent_id=?", [h.S.agent_id])[0]!;
  const operation = h.all("SELECT * FROM web_registry_write_operations WHERE operation_id=?", [revision.write_operation_id!])[0]!;
  const assertion = h.all("SELECT * FROM platform_actor_assertions WHERE assertion_id=?", [revision.changed_by_actor_assertion_id!])[0]!;
  const audit = h.all("SELECT * FROM platform_actor_audit_events WHERE audit_event_id=?", [revision.changed_by_audit_event_id!])[0]!;
  const selector = h.all("SELECT * FROM web_interaction_action_grants WHERE action='SESSION_CREATE' AND agent_id=?", [h.S.agent_id])[0]!;
  assert.equal(operation.fact_kind, "INTERACTION_GRANT_REVISION");
  assert.equal(assertion.action, "INTERACTION_POLICY_MANAGE");
  const operationId = interactionTestId("rwo_"), assertionId = interactionTestId("asn_"), auditId = interactionTestId("aud_"), traceId = interactionTestId("trc_");
  const bytes = Buffer.from(JSON.stringify({ action, agentId:h.S.agent_id, conversationId:h.r.conversationId, status:"ACTIVE" }));
  h.db.exec("BEGIN IMMEDIATE");
  try {
    insertInteractionClockRow(h, "web_registry_write_operations", { ...operation, operation_id:operationId,
      assertion_id:assertionId, audit_event_id:auditId, trace_id:traceId, target_interaction_action:action,
      canonical_request_bytes:bytes, canonical_request_digest:createHash("sha256").update(bytes).digest(),
      interaction_grant_fact_operation_id:operationId, issued_at_ms:0, expires_at_ms:0, committed_at_ms:0 },
      { issued_at_ms:R_NOW, expires_at_ms:R_NOW+"+60000", committed_at_ms:R_NOW });
    const time = h.all("SELECT committed_at_ms FROM web_registry_write_operations WHERE operation_id=?", [operationId])[0]!.committed_at_ms!;
    h.insert("platform_actor_assertions", { ...assertion, assertion_id:assertionId, write_operation_id:operationId,
      trace_id:traceId, created_at_ms:time, expires_at_ms:BigInt(time as bigint)+60000n });
    h.insert("platform_actor_audit_events", { ...audit, audit_event_id:auditId, actor_assertion_id:assertionId,
      write_operation_id:operationId, trace_id:traceId, created_at_ms:time, policy_action:action });
    h.insert("web_interaction_action_grants", { ...selector, action });
    h.insert("web_interaction_action_grant_revisions", { ...revision, action, write_operation_id:operationId,
      changed_by_actor_assertion_id:assertionId, changed_by_audit_event_id:auditId, change_trace_id:traceId, changed_at_ms:time });
    assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    h.db.exec("COMMIT");
  } catch (error) { h.db.exec("ROLLBACK"); throw error; }
}

export function insertSecondInteractionActorForTest(h: InteractionGraphV12) {
  const actor = h.all("SELECT * FROM platform_actor_identities WHERE org_id=? AND actor_id=?", [h.c.orgId,h.c.actorId])[0]!;
  const auth = h.all("SELECT * FROM web_auth_sessions WHERE auth_session_id=?", [h.c.authSessionId])[0]!;
  const subjects = h.all("SELECT * FROM web_auth_session_subjects WHERE auth_session_id=?", [h.c.authSessionId]);
  const actorId = interactionTestId("act_"), authSessionId = interactionTestId("was_");
  insertInteractionClockRow(h,"platform_actor_identities",{...actor,actor_id:actorId,
    provider_subject_lookup_v2:randomBytes(32),created_trace_id:interactionTestId("trc_"),created_at_ms:0},{created_at_ms:R_NOW});
  for(const subject of subjects) h.insert("web_auth_session_subjects",{...subject,auth_session_id:authSessionId});
  insertInteractionClockRow(h,"web_auth_sessions",{...auth,actor_id:actorId,auth_session_id:authSessionId,
    token_digest:randomBytes(32),csrf_digest:randomBytes(32),created_trace_id:interactionTestId("trc_"),created_at_ms:0,
    provider_issued_at_ms:0,provider_expires_at_ms:0,expires_at_ms:0},
    {created_at_ms:R_NOW,provider_issued_at_ms:R_NOW+"-1000",provider_expires_at_ms:R_NOW+"+600000",expires_at_ms:R_NOW+"+300000"});
  return {actorId,authSessionId};
}

export function insertInteractionAssertionForTest(h: InteractionGraphV12, action: "SESSION_MESSAGE" | "SESSION_RESUME" | "SESSION_TREE_NAVIGATION",
  actor: Readonly<{actorId:string;authSessionId:string}> = h.c) {
  const assertionId = interactionTestId("asn_"), traceId = interactionTestId("trc_");
  insertInteractionClockRow(h, "platform_actor_assertions", { ...h.S, assertion_id:assertionId,
    application_id:h.r.applicationId, installation_id:h.r.installationId, conversation_id:h.r.conversationId,
    auth_session_id:actor.authSessionId, actor_id:actor.actorId, write_operation_id:null, action,
    authorization_plane:"INTERACTION", authorizing_action:action, matched_subject_kind:"ROLE",
    matched_subject_issuer:h.c.issuer, matched_subject_id:h.c.roleSubjectId, authorization_revision:1,
    conversation_revision:1, conversation_agent_revision:1, interaction_grant_revision:1,
    expected_target_revision:null, expected_agent_row_version:null, trace_id:traceId, expires_at_ms:0, created_at_ms:0 },
    { expires_at_ms:R_NOW+"+60000", created_at_ms:R_NOW });
  return { assertionId, traceId, actorId:actor.actorId };
}

export function insertInteractionMutationForTest(h: InteractionGraphV12, mutationId: string, storageId: number,
  assertion: ReturnType<typeof insertInteractionAssertionForTest>, kind: "RESUME_EVENT" | "INTERACTION_TURN" | "TREE_NAVIGATION",
  canonicalRequestBytes: Uint8Array = Buffer.from("{}")) {
  const turn = kind === "INTERACTION_TURN";
  const ownerColumn = turn ? "current_turn_id" : "current_admin_operation_id";
  const before = h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", Object.values(h.S))[0]!;
  const route = turn && before.current_route_id !== null
    ? h.all("SELECT * FROM route_generations WHERE org_id=? AND agent_id=? AND session_id=? AND route_id=?",
      [...Object.values(h.S), before.current_route_id!])[0] : undefined;
  if (turn && before.current_route_id !== null) assert.ok(route, "actual attached Turn needs its exact route parent");
  const use = route === undefined ? "" : `workspace_last_used_at_ms=CASE
      WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${INTERACTION_TEST_NOW}
      THEN ${INTERACTION_TEST_NOW} ELSE workspace_last_used_at_ms END,
    workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${INTERACTION_TEST_NOW}
      THEN ? ELSE workspace_last_use_mutation_id END,`;
  h.db.prepare(`UPDATE platform_session_execution SET ${ownerColumn}=?,${use}row_version=row_version+1,updated_at_ms=max(updated_at_ms,${INTERACTION_TEST_NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
    .run(mutationId, ...(route === undefined ? [] : [mutationId]), h.S.org_id, h.S.agent_id, h.S.session_id);
  const pse = h.all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", Object.values(h.S))[0]!;
  if (kind === "RESUME_EVENT") h.insert("platform_ordinary_admin_mutation_purposes", { ...h.S, ...h.C,
    admin_operation_id:mutationId, purpose:kind, admission_deployment_epoch:1, expected_lifecycle_state:pse.lifecycle_state!,
    expected_row_version:pse.row_version!, expected_previous_reconciliation_id:pse.last_lifecycle_reconciliation_id!,
    route_id:null, generation:null, sandbox_instance_id:null, route_deployment_epoch:null,
    target_config_version:null, target_configuration_digest:null, target_resolved_bundle_digest:null });
  const eventId = "ingress-" + mutationId, digest = createHash("sha256").update(canonicalRequestBytes).digest();
  insertInteractionClockRow(h, "mutations", { ...h.S, ...h.C, mutation_storage_row_id:storageId, turn_id:mutationId,
    kind:turn?"TURN":"ADMIN", purpose:kind, lease_verifier:Buffer.alloc(32,1), admission_deployment_epoch:1,
    service_principal_id:turn?null:h.c.servicePrincipalId, actor_assertion_id:assertion.assertionId, trace_id:assertion.traceId,
    model_profile_digest:turn?h.model.profileDigest:null, route_id:route?.route_id??null,generation:route?.generation??null,
    sandbox_instance_id:route?.sandbox_instance_id??null,route_deployment_epoch:route?.deployment_epoch??null,
    expected_lifecycle_state:turn?null:pse.lifecycle_state!,expected_row_version:turn?null:pse.row_version!,expected_previous_reconciliation_id:null,
    scope_claim_id:null,scope_claim_epoch:null,scope_claim_scope_id:null,scope_claim_child_ordinal:null,
    ingress_source_application_id:turn?h.r.applicationId:null,ingress_source_installation_id:turn?h.r.installationId:null,
    ingress_source_conversation_id:turn?h.r.conversationId:null,ingress_source_event_id:turn?eventId:null,ingress_digest:turn?digest:null,
    status:"RUNNING",phase:turn?null:"EXCLUSIVE",lease_deadline_at_ms:0,transcript_base_head:pse.committed_transcript_head!,
    transcript_base_version:pse.transcript_version!,workspace_base_manifest_id:pse.workspace_manifest_id!,workspace_base_version:pse.workspace_version!,
    next_sequence:1,committed_context_digest:null,started_at_ms:0,ended_at_ms:null },
    { started_at_ms:INTERACTION_TEST_NOW, lease_deadline_at_ms:INTERACTION_TEST_NOW+"+60000" });
  return { eventId, digest };
}
