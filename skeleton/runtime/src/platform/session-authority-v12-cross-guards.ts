/**
 * Isolated cross-owner declaration draft. This owner emits no tables or operational methods.
 * The B1 late guard complements, never replaces, frozen R object 089. Remaining cross-owner
 * lifecycle/purpose/candidate guards must join the complete Stage-4 annex before application.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";

// The existing owner/activation/publication guards still decide whether each transition
// is legal. This reject-only guard additionally requires its exact retention effect.
// Admission is PSE-before-M; its existing deferred owner key closes that future edge.
const WORKSPACE_USE_EVENTS_SQL = `
  SELECT NEW.current_turn_id AS mutation_id
  WHERE OLD.current_turn_id IS NULL AND NEW.current_turn_id IS NOT NULL
    AND OLD.lifecycle_state='HOT' AND NEW.lifecycle_state='HOT'
    AND OLD.current_route_id IS NOT NULL AND NEW.current_route_id IS OLD.current_route_id
    AND NEW.current_generation IS OLD.current_generation
    AND OLD.current_admin_operation_id IS NULL AND NEW.current_admin_operation_id IS NULL
    AND OLD.admission_state='OPEN' AND NEW.admission_state='OPEN'
  UNION
  SELECT m.turn_id
  FROM mutations m JOIN platform_authority_state a ON a.singleton=1
  JOIN route_generations g ON g.org_id IS m.org_id AND g.agent_id IS m.agent_id AND g.session_id IS m.session_id
    AND g.route_id IS m.route_id AND g.generation IS m.generation
    AND g.sandbox_instance_id IS m.sandbox_instance_id AND g.deployment_epoch IS m.route_deployment_epoch
  WHERE m.org_id IS OLD.org_id AND m.agent_id IS OLD.agent_id AND m.session_id IS OLD.session_id
    AND m.turn_id IS OLD.current_turn_id AND OLD.current_turn_id IS NOT NULL AND NEW.current_turn_id IS NULL
    AND m.kind='TURN' AND m.purpose='INTERACTION_TURN' AND m.status IN ('COMMITTED','FAILED')
    AND m.admission_deployment_epoch IS a.deployment_epoch
    AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND OLD.lifecycle_state='HOT' AND NEW.lifecycle_state='HOT' AND g.state='ACTIVE'
    AND OLD.current_route_id IS g.route_id AND NEW.current_route_id IS g.route_id
    AND OLD.current_generation IS g.generation AND NEW.current_generation IS g.generation
    AND OLD.current_admin_operation_id IS NULL AND NEW.current_admin_operation_id IS NULL
  UNION
  SELECT m.turn_id
  FROM platform_session_workspace_versions proof
  JOIN mutations m ON m.org_id IS proof.org_id AND m.agent_id IS proof.agent_id AND m.session_id IS proof.session_id
    AND m.turn_id IS proof.publication_mutation_id
  JOIN platform_authority_state a ON a.singleton=1
  JOIN platform_workspace_manifest_candidates candidate ON candidate.org_id IS proof.org_id
    AND candidate.agent_id IS proof.agent_id AND candidate.session_id IS proof.session_id
    AND candidate.manifest_id IS proof.workspace_manifest_id
  WHERE proof.org_id IS NEW.org_id AND proof.agent_id IS NEW.agent_id AND proof.session_id IS NEW.session_id
    AND proof.workspace_version IS NEW.workspace_version AND proof.workspace_manifest_id IS NEW.workspace_manifest_id
    AND OLD.workspace_version<9223372036854775807 AND NEW.workspace_version IS OLD.workspace_version+1
    AND proof.workspace_state='PRESENT' AND candidate.state='READY'
    AND candidate.mutation_id IS m.turn_id AND m.workspace_base_version IS OLD.workspace_version
    AND m.workspace_base_manifest_id IS OLD.workspace_manifest_id
    AND m.admission_deployment_epoch IS a.deployment_epoch
    AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND ((m.kind='TURN' AND m.status='COMMITTING' AND OLD.current_turn_id IS m.turn_id)
      OR (m.kind='ADMIN' AND m.status='RUNNING' AND OLD.current_admin_operation_id IS m.turn_id))
  UNION
  SELECT m.turn_id
  FROM workspace_operations w JOIN mutations m ON m.org_id IS w.org_id AND m.agent_id IS w.agent_id
    AND m.session_id IS w.session_id AND m.turn_id IS w.mutation_id
  JOIN platform_authority_state a ON a.singleton=1
  JOIN route_generations g ON g.org_id IS w.org_id AND g.agent_id IS w.agent_id AND g.session_id IS w.session_id
    AND g.route_id IS w.target_route_id AND g.generation IS w.route_generation
    AND g.sandbox_instance_id IS w.sandbox_instance_id AND g.deployment_epoch IS w.startup_deployment_epoch
  JOIN prepared_route_startups startup ON startup.route_id IS g.route_id
  JOIN route_batches batch ON batch.batch_id IS g.batch_id
  WHERE w.org_id IS NEW.org_id AND w.agent_id IS NEW.agent_id AND w.session_id IS NEW.session_id
    AND OLD.lifecycle_state='RESTORING' AND NEW.lifecycle_state='HOT'
    AND OLD.prepared_route_id IS g.route_id AND NEW.current_route_id IS g.route_id
    AND NEW.current_generation IS g.generation AND NEW.prepared_route_id IS NULL
    AND w.kind='RESTORE' AND w.state='SUCCEEDED' AND g.state='ACTIVE' AND startup.phase='HEALTHY'
    AND w.expected_workspace_revision IS OLD.workspace_version AND w.expected_manifest_id IS OLD.workspace_manifest_id
    AND m.admission_deployment_epoch IS a.deployment_epoch AND g.deployment_epoch IS a.deployment_epoch
    AND ((m.scope_claim_id IS NULL AND m.status='RUNNING'
      AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND ((g.batch_kind='SESSION_LAZY' AND m.kind='TURN' AND m.purpose='INTERACTION_TURN'
          AND OLD.current_turn_id IS m.turn_id AND NEW.current_turn_id IS m.turn_id)
        OR (g.batch_kind IN ('SESSION_ADMIN','FAILED_RECOVERY') AND m.kind='ADMIN'
          AND m.purpose IN ('RESTORE','ROUTE_REPLACE') AND OLD.current_admin_operation_id IS m.turn_id)))
      OR (g.batch_kind='FLEET' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.status='COMMITTED'
        AND OLD.current_turn_id IS NULL AND OLD.current_admin_operation_id IS NULL
        AND EXISTS (SELECT 1 FROM platform_claim_restore_mutation_purposes binding
          JOIN fleet_scope_command_claim claim ON claim.claim_id IS m.scope_claim_id AND claim.claim_epoch IS m.scope_claim_epoch
          WHERE binding.admin_operation_id IS m.turn_id AND binding.workspace_operation_id IS w.operation_id
            AND binding.org_id IS NEW.org_id AND binding.agent_id IS NEW.agent_id AND binding.session_id IS NEW.session_id
            AND binding.route_id IS g.route_id
            AND m.scope_claim_id IS batch.scope_claim_id AND m.scope_claim_epoch IS batch.scope_claim_epoch
            AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch
            AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))))
`;

// Stage-4 physical expiry authority only: no scheduler, byte deletion or clock adapter.
const EXPIRY_NOW_SQL = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
function expiryOwnerSql(m: "NEW" | "OLD" | "m", published = false, orphaned = published): string {
  return `SELECT 1 FROM platform_session_execution p
    JOIN platform_ordinary_admin_mutation_purposes o ON o.org_id IS p.org_id
      AND o.agent_id IS p.agent_id AND o.session_id IS p.session_id AND o.admin_operation_id IS ${m}.turn_id
    JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
    JOIN platform_sessions product ON product.org_id IS p.org_id AND product.agent_id IS p.agent_id AND product.session_id IS p.session_id
    JOIN platform_authority_state a ON a.singleton=1
    JOIN platform_session_workspace_versions base ON base.org_id IS p.org_id AND base.agent_id IS p.agent_id
      AND base.session_id IS p.session_id AND base.workspace_version IS ${m}.workspace_base_version
    JOIN platform_workspace_manifest_candidates candidate ON candidate.org_id IS base.org_id
      AND candidate.agent_id IS base.agent_id AND candidate.session_id IS base.session_id
      AND candidate.manifest_id IS base.workspace_manifest_id
    WHERE p.org_id IS ${m}.org_id AND p.agent_id IS ${m}.agent_id AND p.session_id IS ${m}.session_id
      AND ${m}.kind='ADMIN' AND ${m}.purpose='WORKSPACE_EXPIRE' AND ${m}.phase='EXCLUSIVE' AND ${m}.status='RUNNING'
      AND ${m}.scope_claim_id IS NULL AND ${m}.route_id IS NULL AND ${m}.actor_assertion_id IS NULL
      AND ${m}.service_principal_id IS NOT NULL
      AND ${m}.admission_deployment_epoch IS a.deployment_epoch AND ${m}.lease_deadline_at_ms>${EXPIRY_NOW_SQL}
      AND agent.status='ACTIVE' AND product.status='ACTIVE' AND agent.current_config_version IS ${m}.config_version
      AND p.current_admin_operation_id IS ${m}.turn_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
      AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL
      AND o.purpose='WORKSPACE_EXPIRE' AND o.expected_lifecycle_state='COLD'
      AND o.admission_deployment_epoch IS ${m}.admission_deployment_epoch
      AND o.config_version IS ${m}.config_version AND o.configuration_digest IS ${m}.configuration_digest
      AND o.resolved_bundle_digest IS ${m}.resolved_bundle_digest
      AND o.expected_row_version IS ${m}.expected_row_version AND o.expected_row_version<=9223372036854775805
      AND o.expected_previous_reconciliation_id IS ${m}.expected_previous_reconciliation_id
      AND p.last_lifecycle_reconciliation_id IS o.expected_previous_reconciliation_id
      AND p.workspace_last_used_at_ms IS o.expected_workspace_last_used_at_ms
      AND p.workspace_last_use_mutation_id IS o.expected_workspace_last_use_mutation_id
      AND p.workspace_last_used_at_ms IS NOT NULL AND p.workspace_last_use_mutation_id IS NOT NULL
      AND ${EXPIRY_NOW_SQL}>=p.workspace_last_used_at_ms
      AND typeof(${EXPIRY_NOW_SQL}-p.workspace_last_used_at_ms)='integer'
      AND ${EXPIRY_NOW_SQL}-p.workspace_last_used_at_ms>=2592000000
      AND p.transcript_version IS ${m}.transcript_base_version AND p.committed_transcript_head IS ${m}.transcript_base_head
      AND base.workspace_state='PRESENT' AND base.workspace_manifest_id IS ${m}.workspace_base_manifest_id
      AND ${m}.workspace_base_version<9223372036854775807
      AND NOT EXISTS (SELECT 1 FROM fleet_scope_command_claim WHERE state='RUNNING')
      AND ${published ? `p.lifecycle_state='EXPIRED' AND p.workspace_version IS ${m}.workspace_base_version+1
        AND p.workspace_manifest_id IS NULL AND p.row_version IS o.expected_row_version+1
        AND candidate.state='${orphaned ? "ORPHANED" : "READY"}'
        AND EXISTS (SELECT 1 FROM platform_session_workspace_versions proof WHERE proof.org_id IS p.org_id
          AND proof.agent_id IS p.agent_id AND proof.session_id IS p.session_id AND proof.workspace_version IS p.workspace_version
          AND proof.workspace_state='EXPIRED' AND proof.workspace_manifest_id IS NULL AND proof.publication_mutation_id IS ${m}.turn_id)`
        : `p.lifecycle_state='COLD' AND p.workspace_version IS ${m}.workspace_base_version
        AND p.workspace_manifest_id IS ${m}.workspace_base_manifest_id AND p.row_version IS o.expected_row_version
        AND candidate.state='READY'`}`;
}
const EXPIRY_PSE_UNCHANGED_SQL = ["org_id", "agent_id", "session_id", "current_turn_id", "current_route_id",
  "current_generation", "prepared_route_id", "next_generation", "transcript_version", "committed_transcript_head",
  "cwd", "agent_env_json", "last_lifecycle_reconciliation_id", "workspace_last_used_at_ms", "workspace_last_use_mutation_id"]
  .map(column => `NEW.${column} IS OLD.${column}`).join(" AND ");

export const SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS = Object.freeze([
  Object.freeze({type:"trigger" as const,name:"workspace_candidate_expiry_orphan_exact",table:"platform_workspace_manifest_candidates",sql:`CREATE TRIGGER workspace_candidate_expiry_orphan_exact
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN OLD.state='READY' AND NEW.state='ORPHANED' AND EXISTS (
  SELECT 1 FROM mutations m JOIN platform_session_execution p ON p.org_id IS m.org_id
    AND p.agent_id IS m.agent_id AND p.session_id IS m.session_id AND p.current_admin_operation_id IS m.turn_id
  WHERE m.purpose='WORKSPACE_EXPIRE' AND m.org_id IS OLD.org_id AND m.agent_id IS OLD.agent_id
    AND m.session_id IS OLD.session_id AND m.workspace_base_manifest_id IS OLD.manifest_id)
  AND NOT (NEW.orphaned_at_ms IS ${EXPIRY_NOW_SQL} AND EXISTS (
    SELECT 1 FROM mutations m WHERE m.purpose='WORKSPACE_EXPIRE' AND m.workspace_base_manifest_id IS OLD.manifest_id
      AND m.org_id IS OLD.org_id AND m.agent_id IS OLD.agent_id AND m.session_id IS OLD.session_id
      AND EXISTS (${expiryOwnerSql("m", true, false)})))
BEGIN SELECT RAISE(ABORT,'Workspace expiry orphan requires its current detached owner and database time'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_workspace_expiry_birth_exact",table:"mutations",sql:`CREATE TRIGGER mutations_workspace_expiry_birth_exact
BEFORE INSERT ON mutations
WHEN NEW.purpose='WORKSPACE_EXPIRE' AND NOT EXISTS (${expiryOwnerSql("NEW")})
BEGIN SELECT RAISE(ABORT,'Workspace expiry requires its exact ordinary owner and due snapshot'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_workspace_expiry_proof_birth_exact",table:"platform_session_workspace_versions",sql:`CREATE TRIGGER platform_workspace_expiry_proof_birth_exact
BEFORE INSERT ON platform_session_workspace_versions
WHEN NEW.workspace_version>0 AND NEW.workspace_state<>'PRESENT' AND NOT (
  NEW.workspace_state='EXPIRED' AND NEW.workspace_manifest_id IS NULL AND EXISTS (
    SELECT 1 FROM mutations m WHERE m.turn_id IS NEW.publication_mutation_id
      AND m.org_id IS NEW.org_id AND m.agent_id IS NEW.agent_id AND m.session_id IS NEW.session_id
      AND NEW.workspace_version IS m.workspace_base_version+1 AND EXISTS (${expiryOwnerSql("m")})))
BEGIN SELECT RAISE(ABORT,'Workspace expiry requires its exact ordinary owner and due snapshot'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_workspace_expiry_transition_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_workspace_expiry_transition_exact
BEFORE UPDATE ON platform_session_execution
WHEN OLD.lifecycle_state='COLD' AND NEW.lifecycle_state='EXPIRED' AND NOT (
  ${EXPIRY_PSE_UNCHANGED_SQL} AND NEW.current_admin_operation_id IS OLD.current_admin_operation_id
  AND NEW.admission_state='DRAINING' AND NEW.workspace_manifest_id IS NULL
  AND NEW.workspace_version IS OLD.workspace_version+1 AND EXISTS (
    SELECT 1 FROM mutations m WHERE m.turn_id IS OLD.current_admin_operation_id
      AND EXISTS (${expiryOwnerSql("m")}) AND EXISTS (
        SELECT 1 FROM platform_session_workspace_versions proof WHERE proof.org_id IS NEW.org_id
          AND proof.agent_id IS NEW.agent_id AND proof.session_id IS NEW.session_id
          AND proof.workspace_version IS NEW.workspace_version AND proof.publication_mutation_id IS m.turn_id
          AND proof.workspace_state='EXPIRED' AND proof.workspace_manifest_id IS NULL)))
BEGIN SELECT RAISE(ABORT,'Workspace expiry requires its exact ordinary owner and due snapshot'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_workspace_expiry_terminal_exact",table:"mutations",sql:`CREATE TRIGGER mutations_workspace_expiry_terminal_exact
BEFORE UPDATE ON mutations
WHEN OLD.purpose='WORKSPACE_EXPIRE' AND OLD.status='RUNNING' AND NEW.status<>'RUNNING' AND NOT (
  (NEW.status='COMMITTED' AND EXISTS (${expiryOwnerSql("OLD", true)}))
  OR (NEW.status IN ('ABORTED','EXPIRED') AND EXISTS (
    SELECT 1 FROM platform_session_execution p JOIN platform_workspace_manifest_candidates candidate
      ON candidate.org_id IS p.org_id AND candidate.agent_id IS p.agent_id AND candidate.session_id IS p.session_id
      AND candidate.manifest_id IS OLD.workspace_base_manifest_id
    WHERE p.org_id IS OLD.org_id AND p.agent_id IS OLD.agent_id AND p.session_id IS OLD.session_id
      AND p.current_admin_operation_id IS OLD.turn_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
      AND p.lifecycle_state='COLD' AND p.row_version IS OLD.expected_row_version
      AND p.workspace_version IS OLD.workspace_base_version AND p.workspace_manifest_id IS OLD.workspace_base_manifest_id
      AND candidate.state='READY' AND NOT EXISTS (SELECT 1 FROM platform_session_workspace_versions WHERE publication_mutation_id IS OLD.turn_id))))
BEGIN SELECT RAISE(ABORT,'Workspace expiry terminal requires its complete selected proof and orphan, or unchanged abort source'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_workspace_expiry_release_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_workspace_expiry_release_exact
BEFORE UPDATE ON platform_session_execution
WHEN OLD.current_admin_operation_id IS NOT NULL AND NEW.current_admin_operation_id IS NOT OLD.current_admin_operation_id
  AND EXISTS (SELECT 1 FROM mutations WHERE turn_id IS OLD.current_admin_operation_id AND purpose='WORKSPACE_EXPIRE')
  AND NOT (${EXPIRY_PSE_UNCHANGED_SQL} AND NEW.current_admin_operation_id IS NULL AND NEW.admission_state='OPEN'
    AND NEW.lifecycle_state IS OLD.lifecycle_state AND NEW.workspace_version IS OLD.workspace_version
    AND NEW.workspace_manifest_id IS OLD.workspace_manifest_id AND EXISTS (
      SELECT 1 FROM mutations m WHERE m.turn_id IS OLD.current_admin_operation_id
        AND m.org_id IS OLD.org_id AND m.agent_id IS OLD.agent_id AND m.session_id IS OLD.session_id
        AND ((m.status='COMMITTED' AND OLD.lifecycle_state='EXPIRED' AND OLD.workspace_version IS m.workspace_base_version+1
          AND OLD.workspace_manifest_id IS NULL AND OLD.row_version IS m.expected_row_version+1)
        OR (m.status IN ('ABORTED','EXPIRED') AND OLD.lifecycle_state='COLD'
          AND OLD.workspace_version IS m.workspace_base_version AND OLD.workspace_manifest_id IS m.workspace_base_manifest_id
          AND OLD.row_version IS m.expected_row_version))))
BEGIN SELECT RAISE(ABORT,'Workspace expiry release requires its exact complete terminal outcome'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_workspace_use_event_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_workspace_use_event_exact
BEFORE UPDATE ON platform_session_execution
WHEN NOT (
  WITH events AS (${WORKSPACE_USE_EVENTS_SQL})
  SELECT CASE
    WHEN (SELECT count(*) FROM events)=0 THEN
      NEW.workspace_last_used_at_ms IS OLD.workspace_last_used_at_ms
      AND NEW.workspace_last_use_mutation_id IS OLD.workspace_last_use_mutation_id
    WHEN (SELECT count(*) FROM events)=1 THEN
      CASE WHEN OLD.workspace_last_used_at_ms IS NOT NULL
        AND OLD.workspace_last_used_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      THEN NEW.workspace_last_used_at_ms IS OLD.workspace_last_used_at_ms
        AND NEW.workspace_last_use_mutation_id IS OLD.workspace_last_use_mutation_id
      ELSE NEW.workspace_last_used_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
        AND NEW.workspace_last_use_mutation_id IS (SELECT mutation_id FROM events)
      END
    ELSE 0
  END
)
BEGIN SELECT RAISE(ABORT,'Workspace retention pair requires its exact qualifying use event'); END`}),
  Object.freeze({type:"trigger" as const,name:"session_startup_recovery_source_return_exact",table:"platform_session_route_startups",sql:"CREATE TRIGGER session_startup_recovery_source_return_exact BEFORE UPDATE ON platform_session_route_startups\nWHEN NEW.state='RETURNED_SOURCE' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND q.state='OBSERVED' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS q.source_row_version+1\n AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.startup_id IS OLD.startup_id AND EXISTS (SELECT 1 FROM route_generations g JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN route_batches b ON b.batch_id IS g.batch_id\n JOIN route_scopes scope ON scope.scope_id IS s.scope_id JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n WHERE g.route_id IS s.route_id AND g.state='FAILED' AND ps.phase='FAILED' AND b.state='ABORTED'\n AND scope.state='IDLE' AND scope.epoch IS s.scope_epoch+1 AND scope.current_batch_id IS NULL AND w.state IS q.source_restore_state))\nBEGIN SELECT RAISE(ABORT,'Session-local source return requires its complete cleaned graph'); END"}),
  Object.freeze({type:"trigger" as const,name:"route_generations_session_failed_cleanup_exact",table:"route_generations",sql:"CREATE TRIGGER route_generations_session_failed_cleanup_exact BEFORE UPDATE ON route_generations\nWHEN OLD.batch_kind='SESSION_ADMIN' AND NEW.state='FAILED' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND q.state='OBSERVED' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS q.source_row_version+1\n AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n AND q.route_id IS OLD.route_id AND OLD.state='PREPARED' AND NEW.published_at_ms IS OLD.published_at_ms AND NEW.retired_at_ms IS OLD.retired_at_ms)\nBEGIN SELECT RAISE(ABORT,'Session-local failed route requires its exact cleaned recovery owner'); END"}),
  Object.freeze({type:"trigger" as const,name:"route_batches_session_aborted_cleanup_exact",table:"route_batches",sql:"CREATE TRIGGER route_batches_session_aborted_cleanup_exact BEFORE UPDATE ON route_batches\nWHEN OLD.batch_kind='SESSION_ADMIN' AND NEW.state='ABORTED' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND q.state='OBSERVED' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS q.source_row_version+1\n AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.batch_id IS OLD.batch_id AND OLD.state='CLEANING'\n AND EXISTS (SELECT 1 FROM route_generations g JOIN prepared_route_startups ps ON ps.route_id IS g.route_id\n WHERE g.route_id IS q.route_id AND g.state='FAILED' AND ps.phase='FAILED'))\nBEGIN SELECT RAISE(ABORT,'Session-local aborted batch requires its exact failed cleanup graph'); END"}),
  Object.freeze({type:"trigger" as const,name:"platform_session_startup_recovery_release_exact",table:"platform_session_execution",sql:"CREATE TRIGGER platform_session_startup_recovery_release_exact BEFORE UPDATE ON platform_session_execution\nWHEN EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id WHERE q.admin_operation_id IS OLD.current_admin_operation_id AND q.state='COMPLETE' AND s.state='RETURNED_SOURCE')\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RETURNED_SOURCE' AND q.state='COMPLETE' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='COMMITTED'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS q.source_row_version+1\n AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS OLD.org_id AND s.agent_id IS OLD.agent_id AND s.session_id IS OLD.session_id AND EXISTS (SELECT 1 FROM route_generations g JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN route_batches b ON b.batch_id IS g.batch_id\n JOIN route_scopes scope ON scope.scope_id IS s.scope_id JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n WHERE g.route_id IS s.route_id AND g.state='FAILED' AND ps.phase='FAILED' AND b.state='ABORTED'\n AND scope.state='IDLE' AND scope.epoch IS s.scope_epoch+1 AND scope.current_batch_id IS NULL AND w.state IS q.source_restore_state)\n AND NEW.current_admin_operation_id IS NULL AND NEW.current_turn_id IS NULL AND NEW.admission_state='OPEN' AND NEW.row_version IS q.source_row_version+2\n AND NEW.lifecycle_state IS s.source_lifecycle_state AND NEW.prepared_route_id IS NULL AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL\n AND NEW.next_generation IS s.generation+1 AND NEW.workspace_version IS s.source_workspace_version AND NEW.workspace_manifest_id IS s.source_workspace_manifest_id AND NEW.transcript_version IS s.source_transcript_version AND NEW.cwd IS s.source_cwd AND NEW.agent_env_json IS s.source_agent_env_json AND NEW.committed_transcript_head IS s.source_transcript_head AND NEW.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id)\nBEGIN SELECT RAISE(ABORT,'Session-local startup recovery release requires its exact committed source result'); END"}),
  Object.freeze({type:"trigger" as const,name:"session_startup_recovery_observation_exact",table:"platform_session_route_startup_recoveries",sql:"CREATE TRIGGER session_startup_recovery_observation_exact BEFORE UPDATE ON platform_session_route_startup_recoveries\nWHEN NEW.state='OBSERVED' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state='RESTORING' AND p.row_version IS q.source_row_version AND p.prepared_route_id IS s.route_id\n AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.recovery_operation_id IS OLD.recovery_operation_id AND q.state='CLEANING'\n AND NEW.observed_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND NEW.residue_checked_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND EXISTS (SELECT 1 FROM prepared_route_startups ps JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n JOIN route_batches b ON b.batch_id IS ps.batch_id JOIN route_generations g ON g.route_id IS ps.route_id\n WHERE ps.route_id IS q.route_id AND ps.phase='CLEANUP_REQUIRED' AND b.state='CLEANING' AND g.state='PREPARED'\n AND NEW.observed_container_name IS ps.container_name AND NEW.observed_workspace_root IS ps.workspace_mount_source\n AND NEW.observed_bootstrap_root IS ps.bootstrap_mount_source AND NEW.observed_staging_root IS w.restore_staging_root\n AND NEW.observed_image_digest IS ps.image_digest AND NEW.observed_label_set_digest IS ps.label_set_digest AND NEW.observed_mount_set_digest IS ps.mount_set_digest\n AND ((ps.container_id IS NOT NULL AND NEW.observed_container_id IS ps.container_id)\n   OR (ps.container_id IS NULL AND ((NEW.cleanup_outcome='ABSENT' AND (NEW.observed_container_id IS NULL OR EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries known WHERE known.startup_id IS q.startup_id AND known.observed_container_id IS NEW.observed_container_id))) OR (NEW.cleanup_outcome='REMOVED' AND NEW.observed_container_id IS NOT NULL))))\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries known WHERE known.startup_id IS q.startup_id\n    AND known.observed_container_id IS NOT NULL AND known.observed_container_id IS NOT NEW.observed_container_id)\n AND NOT EXISTS (SELECT 1 FROM prepared_route_startups other WHERE other.route_id IS NOT ps.route_id\n    AND NEW.observed_container_id IS NOT NULL AND other.container_id IS NEW.observed_container_id)\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries other WHERE other.startup_id IS NOT q.startup_id\n    AND NEW.observed_container_id IS NOT NULL AND other.observed_container_id IS NEW.observed_container_id)))\nBEGIN SELECT RAISE(ABORT,'Session-local cleanup observation requires its exact current attempt and complete absence residue receipt'); END"}),
  Object.freeze({type:"trigger" as const,name:"route_batches_session_cleanup_entry_exact",table:"route_batches",sql:"CREATE TRIGGER route_batches_session_cleanup_entry_exact BEFORE UPDATE ON route_batches\nWHEN NEW.batch_kind='SESSION_ADMIN' AND NEW.state='CLEANING' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state='RESTORING' AND p.row_version IS q.source_row_version AND p.prepared_route_id IS s.route_id\n AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.startup_id IS OLD.session_admin_startup_id\n AND q.batch_id IS OLD.batch_id AND q.state='RUNNING' AND OLD.state='PREPARED')\nBEGIN SELECT RAISE(ABORT,'Session-local cleanup batch requires its exact current recovery owner'); END"}),
  Object.freeze({type:"trigger" as const,name:"session_startup_recovery_cleanup_entry_exact",table:"platform_session_route_startup_recoveries",sql:"CREATE TRIGGER session_startup_recovery_cleanup_entry_exact BEFORE UPDATE ON platform_session_route_startup_recoveries\nWHEN NEW.state='CLEANING' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state='RESTORING' AND p.row_version IS q.source_row_version AND p.prepared_route_id IS s.route_id\n AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.recovery_operation_id IS OLD.recovery_operation_id AND q.state='RUNNING'\n AND EXISTS (SELECT 1 FROM route_batches b JOIN prepared_route_startups ps ON ps.batch_id IS b.batch_id JOIN route_generations g ON g.route_id IS ps.route_id\n WHERE b.batch_id IS q.batch_id AND b.state='CLEANING' AND ps.route_id IS q.route_id AND ps.phase='CLEANUP_REQUIRED'\n AND ps.session_admin_startup_id IS q.startup_id AND g.state='PREPARED'))\nBEGIN SELECT RAISE(ABORT,'Session-local cleanup entry requires its complete prepared cleanup graph'); END"}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_startup_recovery_commit_exact",table:"mutations",sql:"CREATE TRIGGER mutations_session_startup_recovery_commit_exact BEFORE UPDATE ON mutations\nWHEN NEW.status='COMMITTED' AND EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q WHERE q.admin_operation_id IS OLD.turn_id)\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RETURNED_SOURCE' AND q.state='COMPLETE' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS q.source_row_version+1\n AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.admin_operation_id IS OLD.turn_id AND EXISTS (SELECT 1 FROM route_generations g JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN route_batches b ON b.batch_id IS g.batch_id\n JOIN route_scopes scope ON scope.scope_id IS s.scope_id JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n WHERE g.route_id IS s.route_id AND g.state='FAILED' AND ps.phase='FAILED' AND b.state='ABORTED'\n AND scope.state='IDLE' AND scope.epoch IS s.scope_epoch+1 AND scope.current_batch_id IS NULL AND w.state IS q.source_restore_state)\n AND NEW.committed_context_digest IS NULL AND NEW.ended_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))\nBEGIN SELECT RAISE(ABORT,'Session-local startup recovery requires complete cleanup before commit'); END"}),
  Object.freeze({type:"trigger" as const,name:"platform_session_startup_activation_exact",table:"platform_session_route_startups",sql:"CREATE TRIGGER platform_session_startup_activation_exact BEFORE UPDATE ON platform_session_route_startups\nWHEN NEW.state='ACTIVE' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.startup_id IS OLD.startup_id AND p.lifecycle_state='HOT' AND p.row_version IS s.restoring_row_version+1 AND p.prepared_route_id IS NULL\n AND p.current_route_id IS s.route_id AND p.current_generation IS s.generation AND p.next_generation IS s.generation+1\n AND EXISTS (SELECT 1 FROM route_generations g JOIN route_batches b ON b.batch_id IS g.batch_id\n  JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN route_scopes scope ON scope.scope_id IS g.scope_id\n  JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n  WHERE g.route_id IS s.route_id AND g.state='ACTIVE' AND g.session_admin_startup_id IS s.startup_id\n   AND b.state='ACTIVE' AND b.session_admin_startup_id IS s.startup_id AND b.declared_member_count=1\n   AND ps.phase='ACTIVE' AND ps.session_admin_startup_id IS s.startup_id\n   AND scope.state='ACTIVE' AND scope.epoch IS s.scope_epoch AND scope.current_batch_id IS s.batch_id\n   AND w.kind='RESTORE' AND w.state='SUCCEEDED' AND w.mutation_id IS s.admin_operation_id AND w.session_admin_startup_id IS s.startup_id))\nBEGIN SELECT RAISE(ABORT,'Session-local startup activation requires the complete HOT graph'); END"}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_startup_commit_exact",table:"mutations",sql:"CREATE TRIGGER mutations_session_startup_commit_exact BEFORE UPDATE ON mutations\nWHEN NEW.status='COMMITTED' AND EXISTS (SELECT 1 FROM platform_session_route_startups WHERE admin_operation_id IS OLD.turn_id)\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='ACTIVE' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.admin_operation_id IS OLD.turn_id AND p.lifecycle_state='HOT' AND p.row_version IS s.restoring_row_version+1 AND p.prepared_route_id IS NULL\n AND p.current_route_id IS s.route_id AND p.current_generation IS s.generation AND p.next_generation IS s.generation+1\n AND EXISTS (SELECT 1 FROM route_generations g JOIN route_batches b ON b.batch_id IS g.batch_id\n  JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN route_scopes scope ON scope.scope_id IS g.scope_id\n  JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n  WHERE g.route_id IS s.route_id AND g.state='ACTIVE' AND g.session_admin_startup_id IS s.startup_id\n   AND b.state='ACTIVE' AND b.session_admin_startup_id IS s.startup_id AND b.declared_member_count=1\n   AND ps.phase='ACTIVE' AND ps.session_admin_startup_id IS s.startup_id\n   AND scope.state='ACTIVE' AND scope.epoch IS s.scope_epoch AND scope.current_batch_id IS s.batch_id\n   AND w.kind='RESTORE' AND w.state='SUCCEEDED' AND w.mutation_id IS s.admin_operation_id AND w.session_admin_startup_id IS s.startup_id))\nBEGIN SELECT RAISE(ABORT,'Session-local startup mutation requires its complete activated graph'); END"}),
  Object.freeze({type:"trigger" as const,name:"platform_session_startup_release_exact",table:"platform_session_execution",sql:"CREATE TRIGGER platform_session_startup_release_exact BEFORE UPDATE ON platform_session_execution\nWHEN EXISTS (SELECT 1 FROM platform_session_route_startups WHERE admin_operation_id IS OLD.current_admin_operation_id AND state='ACTIVE')\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='ACTIVE' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='COMMITTED'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n AND s.admin_operation_id IS OLD.current_admin_operation_id AND p.lifecycle_state='HOT' AND p.row_version IS s.restoring_row_version+1 AND p.prepared_route_id IS NULL\n AND p.current_route_id IS s.route_id AND p.current_generation IS s.generation AND p.next_generation IS s.generation+1\n AND EXISTS (SELECT 1 FROM route_generations g JOIN route_batches b ON b.batch_id IS g.batch_id\n  JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN route_scopes scope ON scope.scope_id IS g.scope_id\n  JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n  WHERE g.route_id IS s.route_id AND g.state='ACTIVE' AND g.session_admin_startup_id IS s.startup_id\n   AND b.state='ACTIVE' AND b.session_admin_startup_id IS s.startup_id AND b.declared_member_count=1\n   AND ps.phase='ACTIVE' AND ps.session_admin_startup_id IS s.startup_id\n   AND scope.state='ACTIVE' AND scope.epoch IS s.scope_epoch AND scope.current_batch_id IS s.batch_id\n   AND w.kind='RESTORE' AND w.state='SUCCEEDED' AND w.mutation_id IS s.admin_operation_id AND w.session_admin_startup_id IS s.startup_id)\n AND NEW.current_admin_operation_id IS NULL AND NEW.current_turn_id IS NULL AND NEW.admission_state='OPEN'\n AND NEW.lifecycle_state='HOT' AND NEW.current_route_id IS s.route_id AND NEW.current_generation IS s.generation AND NEW.prepared_route_id IS NULL\n AND NEW.next_generation IS s.generation+1 AND NEW.row_version IS s.restoring_row_version+2 AND NEW.workspace_version IS s.source_workspace_version AND NEW.workspace_manifest_id IS s.source_workspace_manifest_id\n AND NEW.transcript_version IS s.source_transcript_version AND NEW.committed_transcript_head IS s.source_transcript_head\n AND NEW.cwd IS s.source_cwd AND NEW.agent_env_json IS s.source_agent_env_json AND NEW.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id)\nBEGIN SELECT RAISE(ABORT,'Session-local startup release requires its exact committed activation'); END"}),
  Object.freeze({type:"trigger" as const,name:"platform_session_started_context_owner_exact",table:"platform_session_execution",sql:"CREATE TRIGGER platform_session_started_context_owner_exact BEFORE UPDATE ON platform_session_execution\nWHEN OLD.current_admin_operation_id IS NULL AND OLD.current_turn_id IS NULL\n AND (NEW.cwd IS NOT OLD.cwd OR NEW.agent_env_json IS NOT OLD.agent_env_json)\n AND EXISTS (SELECT 1 FROM platform_session_route_startups s WHERE s.org_id IS OLD.org_id AND s.agent_id IS OLD.agent_id AND s.session_id IS OLD.session_id AND s.state IN ('ACTIVE','RETURNED_SOURCE'))\nBEGIN SELECT RAISE(ABORT,'started Session context changes require a new current owner'); END"}),
  Object.freeze({type:"trigger" as const,name:"workspace_operations_session_startup_write_owner_exact",table:"workspace_operations",sql:"CREATE TRIGGER workspace_operations_session_startup_write_owner_exact BEFORE UPDATE ON workspace_operations\nWHEN OLD.session_admin_startup_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n AND s.startup_id IS OLD.session_admin_startup_id AND s.workspace_restore_operation_id IS OLD.operation_id\n AND p.lifecycle_state='RESTORING' AND p.row_version IS s.restoring_row_version AND p.prepared_route_id IS s.route_id\n AND (NEW.state='RUNNING' OR NEW.finished_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)))\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.turn_id IS s.admin_operation_id JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.startup_id IS OLD.session_admin_startup_id AND s.workspace_restore_operation_id IS OLD.operation_id AND s.state='INTENDED'\n AND p.current_admin_operation_id IS s.admin_operation_id AND p.lifecycle_state='RESTORING' AND p.row_version IS s.restoring_row_version\n AND OLD.state='RUNNING' AND NEW.state IS m.status AND m.status IN ('ABORTED','EXPIRED') AND m.ended_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND NEW.finished_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))\nBEGIN SELECT RAISE(ABORT,'Session-local startup effect requires its exact current owner and lease'); END"}),
  Object.freeze({type:"trigger" as const,name:"prepared_route_startups_session_startup_write_owner_exact",table:"prepared_route_startups",sql:"CREATE TRIGGER prepared_route_startups_session_startup_write_owner_exact BEFORE UPDATE ON prepared_route_startups\nWHEN OLD.session_admin_startup_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE NEW.phase NOT IN ('CLEANUP_REQUIRED','FAILED') AND s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n AND s.startup_id IS OLD.session_admin_startup_id AND s.route_id IS OLD.route_id\n AND ((p.lifecycle_state='RESTORING' AND p.row_version IS s.restoring_row_version AND p.prepared_route_id IS s.route_id)\n OR (NEW.phase='ACTIVE' AND OLD.phase='HEALTHY' AND p.lifecycle_state='HOT' AND p.row_version IS s.restoring_row_version+1\n   AND p.prepared_route_id IS NULL AND p.current_route_id IS s.route_id AND p.current_generation IS s.generation))\n )\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state='RESTORING' AND p.row_version IS q.source_row_version AND p.prepared_route_id IS s.route_id\n AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.startup_id IS OLD.session_admin_startup_id AND q.route_id IS OLD.route_id AND q.state='RUNNING'\n AND NEW.phase='CLEANUP_REQUIRED' AND OLD.phase IS q.source_prepared_phase AND OLD.phase IN ('INTENDED','ALLOCATED','HEALTHY')\n AND NEW.cleanup_reason IS CASE q.reason WHEN 'OWNER_ABORTED' THEN 'OWNER_FAILURE' WHEN 'DB_LEASE_EXPIRED' THEN 'DB_EXPIRY' ELSE 'TRUSTED_ABANDONMENT' END\n AND NEW.updated_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND EXISTS (SELECT 1 FROM route_batches b WHERE b.batch_id IS q.batch_id AND b.state='CLEANING'))\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND q.state='OBSERVED' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS q.source_row_version+1\n AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.startup_id IS OLD.session_admin_startup_id AND q.route_id IS OLD.route_id\n AND OLD.phase='CLEANUP_REQUIRED' AND NEW.phase='FAILED' AND NEW.cleanup_reason IS OLD.cleanup_reason AND NEW.updated_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND EXISTS (SELECT 1 FROM route_generations g WHERE g.route_id IS q.route_id AND g.state='FAILED'))\nBEGIN SELECT RAISE(ABORT,'Session-local startup effect requires its exact current owner and lease'); END"}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_startup_parent_exact",table:"mutations",sql:"CREATE TRIGGER mutations_session_startup_parent_exact BEFORE INSERT ON mutations\nWHEN NEW.kind='ADMIN' AND NEW.scope_claim_id IS NULL AND ((NEW.purpose='RESTORE' AND NEW.expected_lifecycle_state<>'FAILED')\n OR (NEW.purpose='ROUTE_REPLACE' AND NEW.expected_lifecycle_state IN ('NEW','WARM','COLD','EXPIRED')))\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s WHERE s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id AND s.admin_operation_id IS NEW.turn_id\n  AND s.state='INTENDED' AND s.purpose IS NEW.purpose AND s.deployment_epoch IS NEW.admission_deployment_epoch\n  AND s.source_lifecycle_state IS NEW.expected_lifecycle_state AND s.source_row_version IS NEW.expected_row_version\n  AND s.source_previous_reconciliation_id IS NEW.expected_previous_reconciliation_id AND s.config_version IS NEW.config_version AND s.configuration_digest IS NEW.configuration_digest AND s.resolved_bundle_digest IS NEW.resolved_bundle_digest\n  AND s.source_workspace_version IS NEW.workspace_base_version AND s.source_workspace_manifest_id IS NEW.workspace_base_manifest_id\n  AND s.source_transcript_version IS NEW.transcript_base_version AND s.source_transcript_head IS NEW.transcript_base_head\n  AND s.service_principal_id IS NEW.service_principal_id AND s.trace_id IS NEW.trace_id\n  AND NEW.actor_assertion_id IS NULL AND NEW.route_id IS NULL AND NEW.generation IS NULL\n  AND NEW.sandbox_instance_id IS NULL AND NEW.route_deployment_epoch IS NULL AND NEW.status='RUNNING' AND NEW.phase='EXCLUSIVE'\n  AND NEW.started_at_ms>=s.created_at_ms)\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n WHERE q.org_id IS NEW.org_id AND q.agent_id IS NEW.agent_id AND q.session_id IS NEW.session_id AND q.admin_operation_id IS NEW.turn_id AND q.state='RUNNING' AND s.state='RECOVERING'\n AND NEW.purpose='RESTORE' AND NEW.kind='ADMIN' AND NEW.status='RUNNING' AND NEW.phase='EXCLUSIVE'\n AND NEW.scope_claim_id IS NULL AND NEW.actor_assertion_id IS NULL AND NEW.route_id IS NULL AND NEW.generation IS NULL AND NEW.sandbox_instance_id IS NULL AND NEW.route_deployment_epoch IS NULL\n AND NEW.admission_deployment_epoch IS q.creator_deployment_epoch AND NEW.expected_lifecycle_state='RESTORING' AND NEW.expected_row_version IS q.source_row_version\n AND NEW.expected_previous_reconciliation_id IS s.source_previous_reconciliation_id AND NEW.config_version IS s.config_version\n AND NEW.configuration_digest IS s.configuration_digest AND NEW.resolved_bundle_digest IS s.resolved_bundle_digest\n AND NEW.workspace_base_version IS s.source_workspace_version AND NEW.workspace_base_manifest_id IS s.source_workspace_manifest_id\n AND NEW.transcript_base_version IS s.source_transcript_version AND NEW.transcript_base_head IS s.source_transcript_head\n AND NEW.service_principal_id IS q.service_principal_id AND NEW.trace_id IS q.trace_id AND NEW.started_at_ms>=q.created_at_ms)\nBEGIN SELECT RAISE(ABORT,'ordinary startup requires its exact Session-local intent'); END"}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_startup_owner_exact",table:"mutations",sql:"CREATE TRIGGER mutations_session_startup_owner_exact BEFORE INSERT ON mutations\nWHEN EXISTS (SELECT 1 FROM platform_session_route_startups s WHERE s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id AND s.state IN ('INTENDED','RECOVERING') AND NOT (s.state='INTENDED' AND s.admin_operation_id IS NEW.turn_id) AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n WHERE q.org_id IS NEW.org_id AND q.agent_id IS NEW.agent_id AND q.session_id IS NEW.session_id AND q.admin_operation_id IS NEW.turn_id AND q.state='RUNNING' AND s.state='RECOVERING'\n AND NEW.purpose='RESTORE' AND NEW.kind='ADMIN' AND NEW.status='RUNNING' AND NEW.phase='EXCLUSIVE'\n AND NEW.scope_claim_id IS NULL AND NEW.actor_assertion_id IS NULL AND NEW.route_id IS NULL AND NEW.generation IS NULL AND NEW.sandbox_instance_id IS NULL AND NEW.route_deployment_epoch IS NULL\n AND NEW.admission_deployment_epoch IS q.creator_deployment_epoch AND NEW.expected_lifecycle_state='RESTORING' AND NEW.expected_row_version IS q.source_row_version\n AND NEW.expected_previous_reconciliation_id IS s.source_previous_reconciliation_id AND NEW.config_version IS s.config_version\n AND NEW.configuration_digest IS s.configuration_digest AND NEW.resolved_bundle_digest IS s.resolved_bundle_digest\n AND NEW.workspace_base_version IS s.source_workspace_version AND NEW.workspace_base_manifest_id IS s.source_workspace_manifest_id\n AND NEW.transcript_base_version IS s.source_transcript_version AND NEW.transcript_base_head IS s.source_transcript_head\n AND NEW.service_principal_id IS q.service_principal_id AND NEW.trace_id IS q.trace_id AND NEW.started_at_ms>=q.created_at_ms))\nBEGIN SELECT RAISE(ABORT,'live Session-local startup rejects an unrelated mutation owner'); END"}),
  Object.freeze({type:"trigger" as const,name:"platform_session_startup_source_exact",table:"platform_session_execution",sql:"CREATE TRIGGER platform_session_startup_source_exact BEFORE UPDATE ON platform_session_execution\nWHEN EXISTS (SELECT 1 FROM platform_session_route_startups s WHERE s.org_id IS OLD.org_id AND s.agent_id IS OLD.agent_id AND s.session_id IS OLD.session_id AND s.state IN ('INTENDED','RECOVERING'))\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS OLD.org_id AND s.agent_id IS OLD.agent_id AND s.session_id IS OLD.session_id\n  AND OLD.row_version IS s.source_row_version AND OLD.lifecycle_state IS s.source_lifecycle_state\n  AND NEW.row_version IS s.restoring_row_version AND NEW.lifecycle_state='RESTORING'\n  AND NEW.prepared_route_id IS s.route_id AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL\n  AND NEW.next_generation IS s.generation+1 AND NEW.current_turn_id IS NULL\n  AND NEW.current_admin_operation_id IS s.admin_operation_id AND NEW.admission_state='DRAINING'\n  AND NEW.workspace_version IS s.source_workspace_version AND NEW.workspace_manifest_id IS s.source_workspace_manifest_id\n  AND NEW.transcript_version IS s.source_transcript_version AND NEW.committed_transcript_head IS s.source_transcript_head\n  AND NEW.cwd IS s.source_cwd AND NEW.agent_env_json IS s.source_agent_env_json AND NEW.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n  AND EXISTS (SELECT 1 FROM route_generations g JOIN route_batches b ON b.batch_id IS g.batch_id\n    JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n    JOIN route_scopes scope ON scope.scope_id IS s.scope_id\n    WHERE g.route_id IS s.route_id AND g.state='PREPARED' AND g.session_admin_startup_id IS s.startup_id\n      AND b.state='PREPARED' AND b.session_admin_startup_id IS s.startup_id AND b.declared_member_count=1\n      AND ps.phase='INTENDED' AND ps.session_admin_startup_id IS s.startup_id\n      AND w.kind='RESTORE' AND w.state='RUNNING' AND w.session_admin_startup_id IS s.startup_id AND w.mutation_id IS s.admin_operation_id\n      AND scope.state='PREPARING' AND scope.epoch IS s.scope_epoch AND scope.current_batch_id IS s.batch_id))\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS OLD.org_id AND s.agent_id IS OLD.agent_id AND s.session_id IS OLD.session_id\n  AND OLD.lifecycle_state='RESTORING' AND OLD.row_version IS s.restoring_row_version AND OLD.prepared_route_id IS s.route_id\n  AND NEW.lifecycle_state='HOT' AND NEW.row_version IS s.restoring_row_version+1 AND NEW.prepared_route_id IS NULL\n  AND NEW.current_route_id IS s.route_id AND NEW.current_generation IS s.generation AND NEW.next_generation IS s.generation+1\n  AND NEW.current_turn_id IS NULL AND NEW.current_admin_operation_id IS s.admin_operation_id AND NEW.admission_state='DRAINING'\n  AND NEW.workspace_version IS s.source_workspace_version AND NEW.workspace_manifest_id IS s.source_workspace_manifest_id\n AND NEW.transcript_version IS s.source_transcript_version AND NEW.committed_transcript_head IS s.source_transcript_head\n AND NEW.cwd IS s.source_cwd AND NEW.agent_env_json IS s.source_agent_env_json AND NEW.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n  AND EXISTS (SELECT 1 FROM route_generations g JOIN prepared_route_startups ps ON ps.route_id IS g.route_id\n    JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n    WHERE g.route_id IS s.route_id AND g.state='ACTIVE' AND ps.phase='HEALTHY' AND w.state='SUCCEEDED' AND w.kind='RESTORE'\n      AND w.mutation_id IS s.admin_operation_id AND w.session_admin_startup_id IS s.startup_id))\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s LEFT JOIN platform_session_route_startup_recoveries q ON q.recovery_operation_id IS s.selected_recovery_id\n JOIN mutations old ON old.turn_id IS OLD.current_admin_operation_id\n WHERE s.org_id IS OLD.org_id AND s.agent_id IS OLD.agent_id AND s.session_id IS OLD.session_id AND s.state IN ('INTENDED','RECOVERING')\n AND old.status IN ('ABORTED','EXPIRED') AND old.ended_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND ((s.state='INTENDED' AND old.turn_id IS s.admin_operation_id AND OLD.row_version IS s.restoring_row_version)\n OR (s.state='RECOVERING' AND q.admin_operation_id IS old.turn_id AND q.state IS old.status AND q.finished_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND OLD.row_version IS q.source_row_version))\n AND OLD.lifecycle_state='RESTORING' AND OLD.prepared_route_id IS s.route_id AND OLD.current_turn_id IS NULL\n AND OLD.current_route_id IS NULL AND OLD.current_generation IS NULL AND OLD.admission_state='DRAINING' AND OLD.workspace_version IS s.source_workspace_version AND OLD.workspace_manifest_id IS s.source_workspace_manifest_id AND OLD.transcript_version IS s.source_transcript_version AND OLD.cwd IS s.source_cwd AND OLD.agent_env_json IS s.source_agent_env_json AND OLD.committed_transcript_head IS s.source_transcript_head AND OLD.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n AND NEW.current_admin_operation_id IS NOT NULL AND NEW.current_admin_operation_id IS NOT OLD.current_admin_operation_id\n AND NOT EXISTS (SELECT 1 FROM mutations occupied WHERE occupied.turn_id IS NEW.current_admin_operation_id)\n AND NEW.row_version IS OLD.row_version+1 AND NEW.lifecycle_state='RESTORING' AND NEW.prepared_route_id IS s.route_id\n AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL AND NEW.current_turn_id IS NULL AND NEW.admission_state='DRAINING'\n AND NEW.next_generation IS s.generation+1 AND NEW.workspace_version IS s.source_workspace_version AND NEW.workspace_manifest_id IS s.source_workspace_manifest_id AND NEW.transcript_version IS s.source_transcript_version AND NEW.cwd IS s.source_cwd AND NEW.agent_env_json IS s.source_agent_env_json AND NEW.committed_transcript_head IS s.source_transcript_head AND NEW.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id)\n AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND q.state='OBSERVED' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state ='RESTORING' AND p.row_version IS q.source_row_version\n AND p.prepared_route_id IS s.route_id AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS OLD.org_id AND s.agent_id IS OLD.agent_id AND s.session_id IS OLD.session_id\n AND NEW.lifecycle_state IS s.source_lifecycle_state AND NEW.row_version IS q.source_row_version+1 AND NEW.prepared_route_id IS NULL\n AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL AND NEW.next_generation IS s.generation+1\n AND NEW.current_admin_operation_id IS q.admin_operation_id AND NEW.current_turn_id IS NULL AND NEW.admission_state='DRAINING' AND NEW.workspace_version IS s.source_workspace_version AND NEW.workspace_manifest_id IS s.source_workspace_manifest_id AND NEW.transcript_version IS s.source_transcript_version AND NEW.cwd IS s.source_cwd AND NEW.agent_env_json IS s.source_agent_env_json AND NEW.committed_transcript_head IS s.source_transcript_head AND NEW.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n AND EXISTS (SELECT 1 FROM route_generations g JOIN route_batches b ON b.batch_id IS g.batch_id JOIN prepared_route_startups ps ON ps.route_id IS g.route_id\n WHERE g.route_id IS s.route_id AND g.state='PREPARED' AND ps.phase='CLEANUP_REQUIRED' AND b.state='CLEANING'))\nBEGIN SELECT RAISE(ABORT,'Session-local startup retains its exact source and complete RESTORING graph'); END"}),
  Object.freeze({type:"trigger" as const,name:"workspace_operations_session_startup_birth_exact",table:"workspace_operations",sql:"CREATE TRIGGER workspace_operations_session_startup_birth_exact BEFORE INSERT ON workspace_operations\nWHEN NEW.session_admin_startup_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id\n  AND s.startup_id IS NEW.session_admin_startup_id AND s.workspace_restore_operation_id IS NEW.operation_id\n  AND NEW.kind='RESTORE' AND NEW.state='RUNNING' AND NEW.mutation_id IS s.admin_operation_id\n  AND NEW.principal_kind='SERVICE' AND NEW.principal_id IS s.service_principal_id AND NEW.trace_id IS s.trace_id\n  AND NEW.expected_workspace_revision IS s.source_workspace_version AND NEW.expected_manifest_id IS s.source_workspace_manifest_id\n  AND NEW.target_route_id IS s.route_id AND NEW.restore_staging_root IS NOT NEW.restore_destination_root\n  AND EXISTS (SELECT 1 FROM prepared_route_startups ps WHERE ps.route_id IS s.route_id AND ps.phase='INTENDED'\n    AND ps.session_admin_startup_id IS s.startup_id AND NEW.restore_destination_root IS ps.workspace_mount_source\n    AND ps.workspace_revision IS s.source_workspace_version AND ps.workspace_manifest_id IS s.source_workspace_manifest_id))\nBEGIN SELECT RAISE(ABORT,'Session-local restore requires its exact current startup owner and prepared destination'); END"}),
  Object.freeze({type:"trigger" as const,name:"route_generations_session_startup_birth_exact",table:"route_generations",sql:"CREATE TRIGGER route_generations_session_startup_birth_exact BEFORE INSERT ON route_generations\nWHEN NEW.session_admin_startup_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id\n AND s.startup_id IS NEW.session_admin_startup_id AND s.batch_id IS NEW.batch_id\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS s.source_row_version\n AND NEW.route_id IS s.route_id)\nBEGIN SELECT RAISE(ABORT,'Session-local prepared graph requires its exact current startup owner'); END"}),
  Object.freeze({type:"trigger" as const,name:"route_batches_session_startup_birth_exact",table:"route_batches",sql:"CREATE TRIGGER route_batches_session_startup_birth_exact BEFORE INSERT ON route_batches\nWHEN NEW.session_admin_startup_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id\n AND s.startup_id IS NEW.session_admin_startup_id AND s.batch_id IS NEW.batch_id\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS s.source_row_version\n )\nBEGIN SELECT RAISE(ABORT,'Session-local prepared graph requires its exact current startup owner'); END"}),
  Object.freeze({type:"trigger" as const,name:"prepared_route_startups_session_startup_birth_exact",table:"prepared_route_startups",sql:"CREATE TRIGGER prepared_route_startups_session_startup_birth_exact BEFORE INSERT ON prepared_route_startups\nWHEN NEW.session_admin_startup_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN mutations m ON m.org_id IS s.org_id AND m.agent_id IS s.agent_id AND m.session_id IS s.session_id AND m.turn_id IS s.admin_operation_id\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS s.deployment_epoch\n WHERE s.state='INTENDED' AND m.kind='ADMIN' AND m.purpose IS s.purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS s.deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS s.admin_operation_id AND p.admission_state='DRAINING'\n AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id\n AND p.transcript_version IS s.source_transcript_version AND p.committed_transcript_head IS s.source_transcript_head\n AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id\n AND s.startup_id IS NEW.session_admin_startup_id AND s.batch_id IS NEW.batch_id\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS s.source_row_version\n AND NEW.route_id IS s.route_id)\nBEGIN SELECT RAISE(ABORT,'Session-local prepared graph requires its exact current startup owner'); END"}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_retirement_recovery_commit_exact",table:"mutations",sql:`CREATE TRIGGER mutations_session_retirement_recovery_commit_exact
BEFORE UPDATE ON mutations
WHEN NEW.status='COMMITTED' AND EXISTS (SELECT 1 FROM platform_session_route_retirement_recoveries q WHERE q.admin_operation_id IS OLD.turn_id)
 AND NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirement_recoveries q
   JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN mutations m ON m.turn_id IS q.admin_operation_id AND m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS r.route_id
   JOIN route_batches batch ON batch.batch_id IS r.batch_id
   JOIN route_scopes scope ON scope.scope_id IS r.scope_id
 WHERE q.admin_operation_id IS OLD.turn_id AND q.state='COMPLETED'
   AND r.state IS CASE WHEN q.outcome='HOT' THEN 'RETURNED_SOURCE' ELSE 'COMPLETED' END
   AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.status='RUNNING' AND m.phase='EXCLUSIVE'
     AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND p.workspace_version IS q.source_workspace_version AND p.workspace_manifest_id IS q.source_workspace_manifest_id
     AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
     AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id AND p.lifecycle_state IS q.outcome AND p.prepared_route_id IS NULL AND p.row_version IS q.source_row_version+CASE WHEN q.outcome IS q.source_lifecycle_state THEN 0 ELSE 1 END
     AND ((q.outcome='HOT' AND p.current_route_id IS r.route_id AND p.current_generation IS r.generation
       AND g.state='ACTIVE' AND batch.state='ACTIVE' AND scope.state='ACTIVE' AND scope.epoch IS r.scope_epoch AND scope.current_batch_id IS r.batch_id)
       OR (q.outcome='COLD' AND p.current_route_id IS NULL AND p.current_generation IS NULL
         AND g.state='RETIRED' AND g.retired_at_ms>=q.observed_at_ms AND batch.state='RETIRED'
         AND r.scope_epoch<9223372036854775807 AND scope.state='IDLE' AND scope.epoch IS r.scope_epoch+1 AND scope.current_batch_id IS NULL))
)
BEGIN SELECT RAISE(ABORT,'Session-local recovery mutation requires its exact completed result'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_retirement_recovery_release_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_retirement_recovery_release_exact
BEFORE UPDATE ON platform_session_execution
WHEN EXISTS (SELECT 1 FROM platform_session_route_retirement_recoveries q WHERE q.admin_operation_id IS OLD.current_admin_operation_id AND q.state='COMPLETED')
 AND NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirement_recoveries q JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
 JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
 WHERE q.admin_operation_id IS OLD.current_admin_operation_id AND q.state='COMPLETED' AND m.status='COMMITTED'
   AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND NEW.current_admin_operation_id IS NULL AND NEW.current_turn_id IS NULL AND NEW.admission_state='OPEN'
   AND NEW.lifecycle_state IS q.outcome AND NEW.current_route_id IS OLD.current_route_id AND NEW.current_generation IS OLD.current_generation
   AND NEW.prepared_route_id IS NULL AND NEW.row_version IS q.source_row_version+CASE WHEN q.outcome IS q.source_lifecycle_state THEN 1 ELSE 2 END
   AND NEW.workspace_version IS q.source_workspace_version AND NEW.workspace_manifest_id IS q.source_workspace_manifest_id
   AND NEW.transcript_version IS r.base_transcript_version AND NEW.committed_transcript_head IS r.base_transcript_head
   AND NEW.cwd IS r.source_cwd AND NEW.agent_env_json IS r.source_agent_env_json AND NEW.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id
)
BEGIN SELECT RAISE(ABORT,'Session-local recovery release requires its exact committed result'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_retirement_recovery_source_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_retirement_recovery_source_exact
BEFORE UPDATE ON platform_session_execution
WHEN EXISTS (SELECT 1 FROM platform_session_route_retirements r JOIN platform_session_route_retirement_recoveries q ON q.recovery_operation_id IS r.selected_recovery_id
 WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id AND r.state='RECOVERING'
 AND (NEW.cwd IS NOT r.source_cwd OR NEW.agent_env_json IS NOT r.source_agent_env_json
   OR NEW.transcript_version IS NOT r.base_transcript_version OR NEW.committed_transcript_head IS NOT r.base_transcript_head
   OR NEW.workspace_version IS NOT q.source_workspace_version OR NEW.workspace_manifest_id IS NOT q.source_workspace_manifest_id
   OR NEW.current_turn_id IS NOT NULL OR NEW.prepared_route_id IS NOT NULL OR NEW.admission_state<>'DRAINING'
   OR (NEW.current_admin_operation_id IS NOT q.admin_operation_id AND NOT (
     OLD.current_admin_operation_id IS q.admin_operation_id AND NEW.current_admin_operation_id IS NOT NULL
     AND NOT EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.current_admin_operation_id)
     AND EXISTS (SELECT 1 FROM mutations WHERE turn_id IS q.admin_operation_id AND status IN ('ABORTED','EXPIRED'))))
   OR NOT ((NEW.lifecycle_state IS q.source_lifecycle_state AND NEW.current_route_id IS r.route_id AND NEW.current_generation IS r.generation)
     OR (q.state='OBSERVED' AND NEW.current_admin_operation_id IS q.admin_operation_id AND NEW.lifecycle_state IS q.outcome
       AND NEW.row_version IS q.source_row_version+CASE WHEN q.outcome IS q.source_lifecycle_state THEN 0 ELSE 1 END
       AND ((q.outcome='HOT' AND NEW.current_route_id IS r.route_id AND NEW.current_generation IS r.generation)
         OR (q.outcome='COLD' AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL))
       AND EXISTS (SELECT 1 FROM mutations m JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
         WHERE m.turn_id IS q.admin_operation_id AND m.status='RUNNING' AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)))))
)
BEGIN SELECT RAISE(ABORT,'Session-local recovery retains its exact source or observed result'); END`}),

  Object.freeze({type:"trigger" as const,name:"platform_session_retired_context_owner_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_retired_context_owner_exact
BEFORE UPDATE ON platform_session_execution
WHEN OLD.current_admin_operation_id IS NULL AND OLD.current_turn_id IS NULL
 AND (NEW.cwd IS NOT OLD.cwd OR NEW.agent_env_json IS NOT OLD.agent_env_json)
 AND EXISTS (SELECT 1 FROM platform_session_route_retirements r WHERE r.org_id IS OLD.org_id
   AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id AND r.state IN ('COMPLETED','RETURNED_SOURCE'))
BEGIN SELECT RAISE(ABORT,'retired Session context changes require a new current owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_generation_session_retirement_terminal_exact",table:"route_generations",sql:`CREATE TRIGGER route_generation_session_retirement_terminal_exact
BEFORE UPDATE ON route_generations
WHEN NEW.scope_kind='SESSION_LAZY' AND NEW.state='RETIRED' AND NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirements r
 JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
 JOIN mutations m ON m.turn_id IS r.terminal_admin_operation_id
 JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
 WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
   AND r.route_id IS OLD.route_id AND r.generation IS OLD.generation AND r.state='REMOVED' AND OLD.state='DRAINING'
   AND NEW.retired_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
   AND NEW.retired_at_ms>=r.compute_absent_at_ms AND r.removed_container_id IS r.frozen_container_id
   AND p.lifecycle_state='COLD' AND p.admission_state='DRAINING' AND p.current_admin_operation_id IS m.turn_id
   AND p.current_turn_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL
   AND p.row_version IS r.terminal_source_row_version+1 AND p.workspace_version IS r.captured_workspace_version
   AND p.workspace_manifest_id IS r.captured_manifest_id AND p.transcript_version IS r.base_transcript_version
   AND p.committed_transcript_head IS r.base_transcript_head AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
   AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING' AND m.scope_claim_id IS NULL
   AND m.admission_deployment_epoch IS r.terminal_deployment_epoch
   AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
)
 AND NOT EXISTS (SELECT 1 FROM platform_session_route_retirement_recoveries q
   JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN mutations m ON m.turn_id IS q.admin_operation_id AND m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS r.route_id
   JOIN route_batches batch ON batch.batch_id IS r.batch_id
   JOIN route_scopes scope ON scope.scope_id IS r.scope_id
 WHERE g.route_id IS OLD.route_id AND r.state='RECOVERING' AND q.state='OBSERVED' AND q.outcome='COLD'
   AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.status='RUNNING' AND m.phase='EXCLUSIVE'
     AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND p.workspace_version IS q.source_workspace_version AND p.workspace_manifest_id IS q.source_workspace_manifest_id
     AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
     AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id AND p.lifecycle_state='COLD' AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL
   AND p.row_version IS q.source_row_version+CASE WHEN q.outcome IS q.source_lifecycle_state THEN 0 ELSE 1 END AND NEW.retired_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND NEW.retired_at_ms>=q.observed_at_ms
   AND OLD.state IS CASE WHEN q.source_retirement_state='INTENDED' THEN 'ACTIVE' ELSE 'DRAINING' END)
BEGIN SELECT RAISE(ABORT,'Session-local route terminalization requires its exact removal owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_retirement_owner_exact",table:"mutations",sql:`CREATE TRIGGER mutations_session_retirement_owner_exact
BEFORE INSERT ON mutations
WHEN EXISTS (SELECT 1 FROM platform_session_route_retirements r WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id
  AND r.session_id IS NEW.session_id AND r.state NOT IN ('COMPLETED','RETURNED_SOURCE'))
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_route_retirements r
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch
   WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
     AND NEW.kind='ADMIN' AND NEW.status='RUNNING' AND NEW.phase='EXCLUSIVE' AND NEW.actor_assertion_id IS NULL
     AND NEW.scope_claim_id IS NULL AND NEW.scope_claim_epoch IS NULL AND NEW.scope_claim_scope_id IS NULL AND NEW.scope_claim_child_ordinal IS NULL
     AND ((r.state='INTENDED' AND r.capture_admin_operation_id IS NEW.turn_id AND r.capture_purpose IS NEW.purpose
       AND r.created_deployment_epoch IS NEW.admission_deployment_epoch)
       OR (r.state='REMOVING' AND r.terminal_admin_operation_id IS NEW.turn_id AND NEW.purpose='ROUTE_RETIRE'
         AND r.terminal_deployment_epoch IS NEW.admission_deployment_epoch AND r.terminal_source_row_version IS NEW.expected_row_version
         AND NEW.expected_lifecycle_state='CAPTURING' AND r.source_previous_reconciliation_id IS NEW.expected_previous_reconciliation_id
         AND r.terminal_service_principal_id IS NEW.service_principal_id AND r.terminal_trace_id IS NEW.trace_id
         AND NEW.started_at_ms>=r.terminal_intended_at_ms AND r.route_id IS NEW.route_id AND r.generation IS NEW.generation
         AND r.sandbox_instance_id IS NEW.sandbox_instance_id AND r.route_deployment_epoch IS NEW.route_deployment_epoch
         AND r.config_version IS NEW.config_version AND r.configuration_digest IS NEW.configuration_digest AND r.resolved_bundle_digest IS NEW.resolved_bundle_digest
         AND r.captured_workspace_version IS NEW.workspace_base_version AND r.captured_manifest_id IS NEW.workspace_base_manifest_id
         AND r.base_transcript_version IS NEW.transcript_base_version AND r.base_transcript_head IS NEW.transcript_base_head)
       OR (r.state='RECOVERING' AND NEW.purpose='ROUTE_RETIRE' AND EXISTS (
         SELECT 1 FROM platform_session_route_retirement_recoveries q WHERE q.recovery_operation_id IS r.selected_recovery_id AND q.admin_operation_id IS NEW.turn_id AND q.state='RUNNING'
           AND q.creator_deployment_epoch IS NEW.admission_deployment_epoch AND q.source_row_version IS NEW.expected_row_version
           AND q.source_lifecycle_state IS NEW.expected_lifecycle_state AND r.source_previous_reconciliation_id IS NEW.expected_previous_reconciliation_id
           AND q.service_principal_id IS NEW.service_principal_id AND q.trace_id IS NEW.trace_id AND NEW.started_at_ms>=q.created_at_ms
           AND r.route_id IS NEW.route_id AND r.generation IS NEW.generation AND r.sandbox_instance_id IS NEW.sandbox_instance_id
           AND r.route_deployment_epoch IS NEW.route_deployment_epoch AND r.config_version IS NEW.config_version
           AND r.configuration_digest IS NEW.configuration_digest AND r.resolved_bundle_digest IS NEW.resolved_bundle_digest
           AND q.source_workspace_version IS NEW.workspace_base_version AND q.source_workspace_manifest_id IS NEW.workspace_base_manifest_id
           AND r.base_transcript_version IS NEW.transcript_base_version AND r.base_transcript_head IS NEW.transcript_base_head)))
 )
BEGIN SELECT RAISE(ABORT,'live Session-local retirement requires its exact typed mutation owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_retirement_source_retained",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_retirement_source_retained
BEFORE UPDATE ON platform_session_execution
WHEN EXISTS (
  SELECT 1 FROM platform_session_route_retirements r
  WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
    AND r.state IN ('INTENDED','FROZEN','CAPTURING','CAPTURED','REMOVING','REMOVED')
    AND (NEW.cwd IS NOT r.source_cwd OR NEW.agent_env_json IS NOT r.source_agent_env_json
      OR NEW.transcript_version IS NOT r.base_transcript_version OR NEW.committed_transcript_head IS NOT r.base_transcript_head
      OR (r.state IN ('CAPTURED','REMOVING','REMOVED') AND (NOT ((NEW.lifecycle_state='CAPTURING' AND NEW.current_route_id IS r.route_id AND NEW.current_generation IS r.generation)
          OR (r.state='REMOVED' AND OLD.lifecycle_state='CAPTURING' AND OLD.current_route_id IS r.route_id
            AND OLD.current_generation IS r.generation AND OLD.row_version IS r.terminal_source_row_version
            AND NEW.lifecycle_state='COLD' AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL
            AND r.removed_container_id IS r.frozen_container_id AND r.compute_absent_at_ms IS NOT NULL
            AND NEW.current_admin_operation_id IS OLD.current_admin_operation_id AND NEW.admission_state='DRAINING'
            AND EXISTS (SELECT 1 FROM mutations m JOIN platform_authority_state a ON a.singleton=1
              AND a.deployment_epoch IS m.admission_deployment_epoch WHERE m.turn_id IS r.terminal_admin_operation_id
              AND m.status='RUNNING' AND m.phase='EXCLUSIVE' AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE'
              AND m.admission_deployment_epoch IS r.terminal_deployment_epoch
              AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))))
        OR NEW.prepared_route_id IS NOT NULL
        OR NEW.workspace_version IS NOT r.captured_workspace_version OR NEW.workspace_manifest_id IS NOT r.captured_manifest_id
        OR NEW.current_turn_id IS NOT NULL
        OR (r.state='CAPTURED' AND NEW.current_admin_operation_id IS NOT NULL AND NEW.current_admin_operation_id IS NOT r.capture_admin_operation_id
          AND NOT (OLD.current_admin_operation_id IS NULL AND OLD.admission_state='OPEN' AND NEW.admission_state='DRAINING'
            AND NOT EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.current_admin_operation_id)))
        OR (r.state IN ('REMOVING','REMOVED') AND NEW.current_admin_operation_id IS NOT r.terminal_admin_operation_id
          AND NOT (OLD.current_admin_operation_id IS r.terminal_admin_operation_id AND NEW.current_admin_operation_id IS NOT NULL
            AND NEW.admission_state='DRAINING' AND NOT EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.current_admin_operation_id)
            AND EXISTS (SELECT 1 FROM mutations WHERE turn_id IS r.terminal_admin_operation_id AND status IN ('ABORTED','EXPIRED')))))))
)
BEGIN SELECT RAISE(ABORT,'Session-local retirement retains its exact frozen source and published blocker'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_retirement_terminal_release_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_retirement_terminal_release_exact
BEFORE UPDATE ON platform_session_execution
WHEN OLD.current_admin_operation_id IS NOT NULL AND EXISTS (SELECT 1 FROM platform_session_route_retirements r WHERE r.state='COMPLETED'
  AND r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
  AND r.terminal_admin_operation_id IS OLD.current_admin_operation_id)
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_route_retirements r
   JOIN mutations m ON m.turn_id IS r.terminal_admin_operation_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
     AND r.state='COMPLETED' AND r.terminal_admin_operation_id IS OLD.current_admin_operation_id
     AND m.status='COMMITTED' AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
     AND NEW.current_admin_operation_id IS NULL AND NEW.current_turn_id IS NULL AND NEW.admission_state='OPEN'
     AND NEW.lifecycle_state='COLD' AND NEW.current_route_id IS NULL AND NEW.current_generation IS NULL AND NEW.prepared_route_id IS NULL
     AND NEW.workspace_version IS r.captured_workspace_version AND NEW.workspace_manifest_id IS r.captured_manifest_id
     AND NEW.transcript_version IS r.base_transcript_version AND NEW.committed_transcript_head IS r.base_transcript_head
     AND NEW.cwd IS r.source_cwd AND NEW.agent_env_json IS r.source_agent_env_json
     AND NEW.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id
     AND NEW.row_version IS r.terminal_source_row_version+2
 )
BEGIN SELECT RAISE(ABORT,'Session-local terminal release retains its exact completed result'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_retirement_terminal_commit_exact",table:"mutations",sql:`CREATE TRIGGER mutations_session_retirement_terminal_commit_exact
BEFORE UPDATE ON mutations
WHEN NEW.status='COMMITTED' AND EXISTS (SELECT 1 FROM platform_session_route_retirements r WHERE r.terminal_admin_operation_id IS OLD.turn_id)
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_route_retirements r
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS r.route_id
   JOIN route_batches batch ON batch.batch_id IS r.batch_id
   JOIN route_scopes scope ON scope.scope_id IS r.scope_id
   WHERE r.state='COMPLETED' AND r.terminal_admin_operation_id IS NEW.turn_id
     AND p.current_admin_operation_id IS NEW.turn_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND p.lifecycle_state='COLD' AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL
     AND p.row_version IS r.terminal_source_row_version+1 AND p.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id
     AND p.workspace_version IS r.captured_workspace_version AND p.workspace_manifest_id IS r.captured_manifest_id
     AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
     AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
     AND NEW.kind='ADMIN' AND NEW.purpose='ROUTE_RETIRE' AND NEW.scope_claim_id IS NULL AND NEW.committed_context_digest IS NULL
     AND NEW.admission_deployment_epoch IS r.terminal_deployment_epoch
     AND NEW.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
     AND g.state='RETIRED' AND batch.state='RETIRED' AND scope.state='IDLE' AND scope.epoch IS r.scope_epoch+1 AND scope.current_batch_id IS NULL
 )
BEGIN SELECT RAISE(ABORT,'Session-local terminal owner requires its exact completed retirement'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_retirement_capture_commit_exact",table:"mutations",sql:`CREATE TRIGGER mutations_session_retirement_capture_commit_exact
BEFORE UPDATE ON mutations
WHEN NEW.status='COMMITTED' AND EXISTS (SELECT 1 FROM platform_session_route_retirements r WHERE r.capture_admin_operation_id IS OLD.turn_id)
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_route_retirements r
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch
   WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
     AND r.capture_admin_operation_id IS NEW.turn_id AND r.state='CAPTURED'
     AND p.lifecycle_state='CAPTURING' AND p.current_admin_operation_id IS NEW.turn_id
     AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND p.current_route_id IS r.route_id AND p.current_generation IS r.generation
     AND p.workspace_version IS r.captured_workspace_version AND p.workspace_manifest_id IS r.captured_manifest_id
     AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
     AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
     AND NEW.kind='ADMIN' AND NEW.purpose IS r.capture_purpose AND NEW.scope_claim_id IS NULL
     AND NEW.committed_context_digest IS NULL AND NEW.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
 )
BEGIN SELECT RAISE(ABORT,'ordinary capture commit requires its exact selected retirement publication'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_generation_session_retirement_drain_exact",table:"route_generations",sql:`CREATE TRIGGER route_generation_session_retirement_drain_exact
BEFORE UPDATE ON route_generations
WHEN OLD.scope_kind='SESSION_LAZY' AND OLD.state='ACTIVE' AND NEW.state='DRAINING'
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_route_retirements r
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN mutations m ON m.turn_id IS r.capture_admin_operation_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN platform_sessions product ON product.org_id IS p.org_id AND product.agent_id IS p.agent_id AND product.session_id IS p.session_id
   JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
   WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
     AND r.route_id IS OLD.route_id AND r.generation IS OLD.generation AND r.state='INTENDED'
     AND r.created_deployment_epoch IS a.deployment_epoch AND r.source_row_version IS p.row_version
     AND p.current_route_id IS OLD.route_id AND p.current_generation IS OLD.generation
     AND p.lifecycle_state='HOT' AND p.admission_state='DRAINING' AND p.current_turn_id IS NULL
     AND p.current_admin_operation_id IS m.turn_id AND product.status='ACTIVE' AND agent.status='ACTIVE'
     AND m.kind='ADMIN' AND m.purpose IS r.capture_purpose AND m.status='RUNNING' AND m.phase='EXCLUSIVE'
     AND m.scope_claim_id IS NULL AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
 )
BEGIN SELECT RAISE(ABORT,'Session-local route drain requires its exact live retirement owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"workspace_operation_session_retirement_capture_exact",table:"workspace_operations",sql:`CREATE TRIGGER workspace_operation_session_retirement_capture_exact
BEFORE INSERT ON workspace_operations
WHEN EXISTS (SELECT 1 FROM mutations m WHERE m.turn_id IS NEW.mutation_id AND m.kind='ADMIN'
  AND m.purpose IN ('HIBERNATE','ROUTE_REPLACE','ROUTE_RETIRE') AND m.expected_lifecycle_state='HOT' AND m.scope_claim_id IS NULL)
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_route_retirements r
   JOIN mutations m ON m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
     AND m.turn_id IS r.capture_admin_operation_id
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
     AND r.capture_admin_operation_id IS NEW.mutation_id AND r.capture_operation_id IS NEW.operation_id AND r.state='CAPTURING'
     AND NEW.kind='CAPTURE' AND NEW.state='RUNNING' AND NEW.retirement_id IS NULL AND NEW.rotate_operation_id IS NULL
     AND NEW.principal_kind='SERVICE' AND NEW.principal_id IS r.service_principal_id AND NEW.trace_id IS r.trace_id
     AND NEW.expected_manifest_id IS r.base_workspace_manifest_id AND NEW.expected_workspace_revision IS r.base_workspace_version
     AND NEW.started_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
     AND p.lifecycle_state='CAPTURING' AND p.current_admin_operation_id IS m.turn_id
     AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND p.current_route_id IS r.route_id AND p.current_generation IS r.generation
     AND p.workspace_version IS r.base_workspace_version AND p.workspace_manifest_id IS r.base_workspace_manifest_id
     AND m.kind='ADMIN' AND m.purpose IS r.capture_purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING' AND m.scope_claim_id IS NULL
     AND m.admission_deployment_epoch IS r.created_deployment_epoch
     AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
 )
BEGIN SELECT RAISE(ABORT,'ordinary capture requires its exact Session-local CAPTURING parent'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_session_retirement_intent_exact",table:"mutations",sql:`CREATE TRIGGER mutations_session_retirement_intent_exact
BEFORE INSERT ON mutations
WHEN NEW.kind='ADMIN' AND NEW.purpose IN ('HIBERNATE','ROUTE_REPLACE','ROUTE_RETIRE')
 AND NEW.expected_lifecycle_state='HOT' AND NEW.scope_claim_id IS NULL
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_route_retirements r
   WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
     AND r.capture_admin_operation_id IS NEW.turn_id AND r.capture_purpose IS NEW.purpose AND r.state='INTENDED'
     AND r.created_deployment_epoch IS NEW.admission_deployment_epoch AND r.source_row_version IS NEW.expected_row_version
     AND r.source_previous_reconciliation_id IS NEW.expected_previous_reconciliation_id
     AND r.route_id IS NEW.route_id AND r.generation IS NEW.generation AND r.sandbox_instance_id IS NEW.sandbox_instance_id
     AND r.route_deployment_epoch IS NEW.route_deployment_epoch AND r.config_version IS NEW.config_version
     AND r.configuration_digest IS NEW.configuration_digest AND r.resolved_bundle_digest IS NEW.resolved_bundle_digest
     AND r.base_workspace_version IS NEW.workspace_base_version AND r.base_workspace_manifest_id IS NEW.workspace_base_manifest_id
     AND r.base_transcript_version IS NEW.transcript_base_version AND r.base_transcript_head IS NEW.transcript_base_head
     AND r.service_principal_id IS NEW.service_principal_id AND r.trace_id IS NEW.trace_id
     AND NEW.actor_assertion_id IS NULL AND NEW.scope_claim_epoch IS NULL AND NEW.scope_claim_scope_id IS NULL
     AND NEW.scope_claim_child_ordinal IS NULL AND NEW.phase='EXCLUSIVE' AND NEW.status='RUNNING'
 )
 AND NOT EXISTS (SELECT 1 FROM platform_session_route_retirement_recoveries q JOIN platform_session_route_retirements r ON r.selected_recovery_id IS q.recovery_operation_id
   WHERE q.admin_operation_id IS NEW.turn_id AND q.state='RUNNING' AND r.state='RECOVERING')
BEGIN SELECT RAISE(ABORT,'ordinary retirement requires its exact Session-local intent'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_workspace_version_present_capture",table:"platform_session_workspace_versions",sql:`CREATE TRIGGER platform_session_workspace_version_present_capture
BEFORE INSERT ON platform_session_workspace_versions
WHEN NEW.workspace_state='PRESENT' AND NOT EXISTS (
  SELECT 1 FROM platform_workspace_manifest_candidates AS candidate
  JOIN workspace_operations AS capture ON capture.org_id IS candidate.org_id
    AND capture.agent_id IS candidate.agent_id AND capture.session_id IS candidate.session_id
    AND capture.operation_id IS candidate.capture_operation_id AND capture.mutation_id IS candidate.mutation_id
  JOIN mutations AS publisher ON publisher.org_id IS candidate.org_id
    AND publisher.agent_id IS candidate.agent_id AND publisher.session_id IS candidate.session_id
    AND publisher.turn_id IS candidate.mutation_id
  WHERE candidate.org_id IS NEW.org_id AND candidate.agent_id IS NEW.agent_id AND candidate.session_id IS NEW.session_id
    AND candidate.manifest_id IS NEW.workspace_manifest_id AND candidate.state='READY'
    AND candidate.mutation_id IS NEW.publication_mutation_id AND capture.kind='CAPTURE' AND capture.state='SUCCEEDED'
    AND capture.candidate_generation IS candidate.manifest_generation
    AND candidate.base_workspace_version IS publisher.workspace_base_version
    AND candidate.base_manifest_id IS publisher.workspace_base_manifest_id
    AND capture.expected_workspace_revision IS publisher.workspace_base_version
    AND capture.expected_manifest_id IS publisher.workspace_base_manifest_id
)
BEGIN SELECT RAISE(ABORT,'Workspace PRESENT proof requires the publisher''s successful READY capture'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_workspace_selector_publisher",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_workspace_selector_publisher
BEFORE UPDATE ON platform_session_execution
WHEN (NEW.workspace_version IS NOT OLD.workspace_version OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id)
  AND NOT EXISTS (
    SELECT 1 FROM platform_session_workspace_versions AS proof
    WHERE proof.org_id IS NEW.org_id AND proof.agent_id IS NEW.agent_id AND proof.session_id IS NEW.session_id
      AND OLD.workspace_version < 9223372036854775807 AND proof.workspace_version IS OLD.workspace_version+1
      AND proof.workspace_version IS NEW.workspace_version AND proof.workspace_manifest_id IS NEW.workspace_manifest_id
      AND proof.publication_mutation_id IS NOT NULL
      AND (proof.publication_mutation_id IS OLD.current_turn_id OR proof.publication_mutation_id IS OLD.current_admin_operation_id)
      AND (proof.workspace_state<>'PRESENT' OR EXISTS (
        SELECT 1 FROM platform_workspace_manifest_candidates AS candidate
        WHERE candidate.org_id IS proof.org_id AND candidate.agent_id IS proof.agent_id AND candidate.session_id IS proof.session_id
          AND candidate.manifest_id IS proof.workspace_manifest_id AND candidate.state='READY'))
  )
BEGIN SELECT RAISE(ABORT,'Workspace selector requires its exact next proof and previous owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_workspace_publication_selected",table:"mutations",sql:`CREATE TRIGGER mutations_workspace_publication_selected
BEFORE UPDATE ON mutations
WHEN NEW.status='COMMITTED' AND EXISTS (
  SELECT 1 FROM platform_session_workspace_versions AS proof
  WHERE proof.org_id IS NEW.org_id AND proof.agent_id IS NEW.agent_id AND proof.session_id IS NEW.session_id
    AND proof.publication_mutation_id IS NEW.turn_id
    AND NOT EXISTS (
      SELECT 1 FROM platform_session_execution AS p
      WHERE p.org_id IS proof.org_id AND p.agent_id IS proof.agent_id AND p.session_id IS proof.session_id
        AND p.workspace_version IS proof.workspace_version AND p.workspace_manifest_id IS proof.workspace_manifest_id
    )
)
BEGIN SELECT RAISE(ABORT,'Workspace publisher must select its complete proof before committing'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_workspace_version_publisher_current",table:"platform_session_workspace_versions",sql:`CREATE TRIGGER platform_session_workspace_version_publisher_current
BEFORE INSERT ON platform_session_workspace_versions
WHEN NEW.workspace_version > 0 AND NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  JOIN platform_session_workspace_versions AS previous
    ON previous.org_id IS p.org_id AND previous.agent_id IS p.agent_id
      AND previous.session_id IS p.session_id AND previous.workspace_version IS p.workspace_version
  JOIN mutations AS m ON m.org_id IS p.org_id AND m.agent_id IS p.agent_id
    AND m.session_id IS p.session_id AND m.turn_id IS NEW.publication_mutation_id
  JOIN platform_authority_state AS a ON a.singleton=1
  JOIN platform_sessions AS product ON product.org_id IS p.org_id AND product.agent_id IS p.agent_id
    AND product.session_id IS p.session_id
  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND product.status='ACTIVE' AND agent.status='ACTIVE'
    AND p.workspace_version < 9223372036854775807 AND NEW.workspace_version IS p.workspace_version+1
    AND (NEW.workspace_manifest_id IS NOT previous.workspace_manifest_id OR NEW.workspace_state IS NOT previous.workspace_state)
    AND m.workspace_base_version IS p.workspace_version AND m.workspace_base_manifest_id IS p.workspace_manifest_id
    AND m.admission_deployment_epoch IS a.deployment_epoch
    AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND ((m.kind='TURN' AND m.purpose='INTERACTION_TURN' AND m.status='COMMITTING'
      AND p.current_turn_id IS m.turn_id AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN')
      OR (m.kind='ADMIN' AND m.status='RUNNING' AND m.phase='EXCLUSIVE'
        AND p.current_admin_operation_id IS m.turn_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'))
)
BEGIN SELECT RAISE(ABORT,'Workspace proof birth requires its exact current publisher'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_capture_return_authority",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_capture_return_authority
BEFORE UPDATE ON platform_session_execution
WHEN OLD.lifecycle_state='CAPTURING' AND NEW.lifecycle_state='HOT'
 AND NOT EXISTS (
   SELECT 1 FROM platform_workspace_capture_recoveries r
   JOIN route_retirements retirement ON retirement.retirement_id IS r.retirement_id
     AND retirement.org_id IS r.org_id AND retirement.agent_id IS r.agent_id AND retirement.session_id IS r.session_id
   WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
     AND r.state='CLAIMED' AND retirement.route_id IS OLD.current_route_id
     AND retirement.state='FROZEN' AND retirement.outcome IS NULL
     AND NEW.current_route_id IS OLD.current_route_id AND NEW.current_generation IS OLD.current_generation
     AND NEW.current_turn_id IS NULL AND NEW.current_admin_operation_id IS NULL AND NEW.admission_state='OPEN'
     AND NEW.workspace_version IS r.base_workspace_version AND NEW.workspace_manifest_id IS r.base_workspace_manifest_id
     AND NEW.cwd IS r.source_cwd AND NEW.agent_env_json IS r.source_agent_env_json
     AND NEW.transcript_version IS OLD.transcript_version AND NEW.committed_transcript_head IS OLD.committed_transcript_head
 )
 AND NOT EXISTS (SELECT 1 FROM platform_session_route_retirement_recoveries q
   JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN mutations m ON m.turn_id IS q.admin_operation_id AND m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS r.route_id
   JOIN route_batches batch ON batch.batch_id IS r.batch_id
   JOIN route_scopes scope ON scope.scope_id IS r.scope_id
 WHERE p.org_id IS OLD.org_id AND p.agent_id IS OLD.agent_id AND p.session_id IS OLD.session_id
   AND r.state='RECOVERING' AND q.state='OBSERVED' AND q.outcome='HOT' AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.status='RUNNING' AND m.phase='EXCLUSIVE'
     AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND p.workspace_version IS q.source_workspace_version AND p.workspace_manifest_id IS q.source_workspace_manifest_id
     AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
     AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id
   AND NEW.current_admin_operation_id IS q.admin_operation_id AND NEW.current_turn_id IS NULL AND NEW.admission_state='DRAINING'
   AND NEW.current_route_id IS r.route_id AND NEW.current_generation IS r.generation AND NEW.prepared_route_id IS NULL)
BEGIN SELECT RAISE(ABORT,'lifecycle capture return requires its exact unsettled recovery'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_capture_entry_authority",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_capture_entry_authority
BEFORE UPDATE ON platform_session_execution
WHEN OLD.lifecycle_state='HOT' AND NEW.lifecycle_state='CAPTURING'
 AND NOT (
   OLD.current_turn_id IS NULL AND NEW.current_turn_id IS NULL
   AND OLD.current_admin_operation_id IS NULL AND OLD.admission_state='OPEN'
   AND NEW.current_admin_operation_id IS NOT NULL AND NEW.admission_state='DRAINING'
   AND NOT EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.current_admin_operation_id)
   AND NEW.current_route_id IS OLD.current_route_id AND NEW.current_generation IS OLD.current_generation
   AND NEW.workspace_version IS OLD.workspace_version AND NEW.workspace_manifest_id IS OLD.workspace_manifest_id
   AND NEW.transcript_version IS OLD.transcript_version AND NEW.committed_transcript_head IS OLD.committed_transcript_head
   AND NEW.cwd IS OLD.cwd AND NEW.agent_env_json IS OLD.agent_env_json
   AND EXISTS (SELECT 1 FROM route_generations g JOIN route_retirements r ON r.route_id IS g.route_id
     JOIN scope_drains d ON d.drain_id IS r.drain_id
     JOIN fleet_scope_command_claim claim ON claim.claim_id IS d.scope_claim_id
       AND claim.claim_epoch IS d.scope_claim_epoch AND claim.scope_id IS d.scope_id
     JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS claim.owner_deployment_epoch
     WHERE g.org_id IS OLD.org_id AND g.agent_id IS OLD.agent_id AND g.session_id IS OLD.session_id
       AND g.route_id IS OLD.current_route_id AND g.generation IS OLD.current_generation AND g.state='DRAINING'
       AND r.org_id IS g.org_id AND r.agent_id IS g.agent_id AND r.session_id IS g.session_id
       AND r.state='FROZEN' AND d.state='DRAINING' AND claim.state='RUNNING'
       AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
 )
 AND NOT (
   OLD.current_turn_id IS NULL AND NEW.current_turn_id IS NULL
   AND OLD.current_admin_operation_id IS NEW.current_admin_operation_id AND NEW.current_admin_operation_id IS NOT NULL
   AND OLD.admission_state='DRAINING' AND NEW.admission_state='DRAINING'
   AND NEW.current_route_id IS OLD.current_route_id AND NEW.current_generation IS OLD.current_generation
   AND NEW.workspace_version IS OLD.workspace_version AND NEW.workspace_manifest_id IS OLD.workspace_manifest_id
   AND NEW.transcript_version IS OLD.transcript_version AND NEW.committed_transcript_head IS OLD.committed_transcript_head
   AND NEW.cwd IS OLD.cwd AND NEW.agent_env_json IS OLD.agent_env_json
   AND EXISTS (
     SELECT 1 FROM platform_session_route_retirements r
     JOIN mutations m ON m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
       AND m.turn_id IS r.capture_admin_operation_id
     JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
     JOIN route_generations g ON g.route_id IS r.route_id
     WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
       AND r.state='FROZEN' AND r.capture_admin_operation_id IS OLD.current_admin_operation_id
       AND r.source_row_version IS OLD.row_version AND r.created_deployment_epoch IS a.deployment_epoch
       AND r.route_id IS OLD.current_route_id AND r.generation IS OLD.current_generation
       AND r.base_workspace_version IS OLD.workspace_version AND r.base_workspace_manifest_id IS OLD.workspace_manifest_id
       AND r.base_transcript_version IS OLD.transcript_version AND r.base_transcript_head IS OLD.committed_transcript_head
       AND r.source_cwd IS OLD.cwd AND r.source_agent_env_json IS OLD.agent_env_json
       AND g.state='DRAINING' AND g.scope_kind='SESSION_LAZY'
       AND m.kind='ADMIN' AND m.purpose IS r.capture_purpose AND m.phase='EXCLUSIVE' AND m.status='RUNNING'
       AND m.scope_claim_id IS NULL AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
   )
 )
BEGIN SELECT RAISE(ABORT,'lifecycle capture entry requires its exact Fleet or Session-local owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_lifecycle_edge_set",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_lifecycle_edge_set
BEFORE UPDATE ON platform_session_execution
WHEN NEW.lifecycle_state IS NOT OLD.lifecycle_state AND NOT (
 (OLD.lifecycle_state IN ('NEW','WARM','COLD','EXPIRED','FAILED') AND NEW.lifecycle_state='RESTORING')
 OR (OLD.lifecycle_state='RESTORING' AND NEW.lifecycle_state IN ('HOT','FAILED','NEW','WARM','COLD','EXPIRED'))
 OR (OLD.lifecycle_state='HOT' AND NEW.lifecycle_state IN ('CAPTURING','COLD'))
 OR (OLD.lifecycle_state='CAPTURING' AND NEW.lifecycle_state IN ('HOT','WARM','COLD'))
 OR (OLD.lifecycle_state='WARM' AND NEW.lifecycle_state='COLD')
 OR (OLD.lifecycle_state='COLD' AND NEW.lifecycle_state='EXPIRED')
)
BEGIN SELECT RAISE(ABORT,'lifecycle edge is outside the accepted closed transition set'); END`}),
  Object.freeze({type:"trigger" as const,name:"claim_restore_recovered_batch_fenced",table:"platform_claim_restore_mutation_purposes",sql:`CREATE TRIGGER claim_restore_recovered_batch_fenced
BEFORE INSERT ON platform_claim_restore_mutation_purposes
WHEN EXISTS (SELECT 1 FROM prepared_route_startups AS startup
  JOIN prepared_restore_crash_recoveries AS recovery ON recovery.batch_id IS startup.batch_id
  WHERE startup.route_id IS NEW.route_id)
BEGIN SELECT RAISE(ABORT, 'recovered preparation cannot admit another restore'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_cleanup_entry_source_exact",table:"prepared_route_startup_cleanup_operations",sql:`CREATE TRIGGER prepared_cleanup_entry_source_exact
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN NOT EXISTS (
  SELECT 1 FROM route_batches AS batch JOIN route_scopes AS scope ON scope.scope_id IS batch.scope_id
  WHERE batch.batch_id IS NEW.batch_id AND batch.scope_id IS NEW.scope_id AND batch.scope_epoch IS NEW.scope_epoch
    AND batch.state='CLEANING' AND scope.state='PREPARING' AND scope.epoch IS batch.scope_epoch
    AND scope.current_batch_id IS batch.batch_id
    AND (SELECT count(*) FROM route_generations AS g WHERE g.batch_id IS batch.batch_id) IS batch.declared_member_count
    AND (SELECT min(batch_member_ordinal) FROM route_generations WHERE batch_id IS batch.batch_id)=0
    AND (SELECT max(batch_member_ordinal) FROM route_generations WHERE batch_id IS batch.batch_id)=batch.declared_member_count-1
    AND NOT EXISTS (
      SELECT 1 FROM route_generations AS g LEFT JOIN prepared_route_startups AS startup ON startup.route_id IS g.route_id
      LEFT JOIN platform_session_execution AS session ON session.org_id IS g.org_id
        AND session.agent_id IS g.agent_id AND session.session_id IS g.session_id
      WHERE g.batch_id IS batch.batch_id AND (g.state IS NOT 'PREPARED' OR startup.route_id IS NULL
        OR startup.phase IS NOT 'CLEANUP_REQUIRED' OR startup.cleanup_reason IS NOT NEW.cause
        OR session.prepared_route_id IS NOT g.route_id OR session.current_route_id IS g.route_id)
    )
)
BEGIN SELECT RAISE(ABORT, 'cleanup entry requires its whole current prepared source'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_cleanup_child_source_receipt_exact",table:"prepared_route_startup_cleanup_routes",sql:`CREATE TRIGGER prepared_cleanup_child_source_receipt_exact
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN NOT EXISTS (
  SELECT 1 FROM prepared_route_startup_cleanup_operations AS cleanup
  JOIN route_batches AS batch ON batch.batch_id IS cleanup.batch_id
    AND batch.scope_id IS cleanup.scope_id AND batch.scope_epoch IS cleanup.scope_epoch
  JOIN prepared_route_startups AS startup ON startup.batch_id IS batch.batch_id
  JOIN route_generations AS route ON route.route_id IS startup.route_id
  WHERE cleanup.recovery_operation_id IS NEW.recovery_operation_id AND cleanup.state='RUNNING'
    AND batch.state='CLEANING' AND startup.phase='CLEANUP_REQUIRED' AND route.state='PREPARED'
    AND NEW.ordinal IS startup.batch_member_ordinal AND NEW.endpoint_ref IS route.endpoint_ref
    AND NEW.known_container_name IS startup.container_name AND NEW.known_host_ip IS startup.host_ip
    AND NEW.known_host_port IS startup.host_port AND NEW.known_guest_port IS startup.guest_port
    AND (startup.container_id IS NULL OR NEW.known_container_id IS startup.container_id)
    AND NEW.org_id IS startup.org_id
    AND NEW.agent_id IS startup.agent_id
    AND NEW.session_id IS startup.session_id
    AND NEW.scope_id IS startup.scope_id
    AND NEW.scope_epoch IS startup.scope_epoch
    AND NEW.batch_id IS startup.batch_id
    AND NEW.batch_member_ordinal IS startup.batch_member_ordinal
    AND NEW.deployment_epoch IS startup.deployment_epoch
    AND NEW.route_id IS startup.route_id
    AND NEW.generation IS startup.generation
    AND NEW.sandbox_instance_id IS startup.sandbox_instance_id
    AND NEW.config_version IS startup.config_version
    AND NEW.configuration_digest IS startup.configuration_digest
    AND NEW.resolved_bundle_digest IS startup.resolved_bundle_digest
    AND NEW.workspace_manifest_id IS startup.workspace_manifest_id
    AND NEW.workspace_revision IS startup.workspace_revision
    AND NEW.image_digest IS startup.image_digest
    AND NEW.label_set_digest IS startup.label_set_digest
    AND NEW.label_set_json IS startup.label_set_json
    AND NEW.mount_set_digest IS startup.mount_set_digest
    AND NEW.transport IS startup.transport
    AND NEW.bootstrap_mount_source IS startup.bootstrap_mount_source
    AND NEW.bootstrap_mount_destination IS startup.bootstrap_mount_destination
    AND NEW.bootstrap_mount_rw IS startup.bootstrap_mount_rw
    AND NEW.skills_mount_source IS startup.skills_mount_source
    AND NEW.skills_mount_destination IS startup.skills_mount_destination
    AND NEW.skills_mount_rw IS startup.skills_mount_rw
    AND NEW.workspace_mount_source IS startup.workspace_mount_source
    AND NEW.workspace_mount_destination IS startup.workspace_mount_destination
    AND NEW.workspace_mount_rw IS startup.workspace_mount_rw
    AND (
      (NEW.restore_terminal_result='NONE' AND NOT EXISTS (
        SELECT 1 FROM workspace_operations AS restore WHERE restore.target_route_id IS NEW.route_id AND restore.kind='RESTORE'))
      OR (NEW.restore_terminal_result IN ('FINISHED','TRUSTED_ABORTED') AND EXISTS (
        SELECT 1 FROM workspace_operations AS restore
        WHERE restore.operation_id IS NEW.restore_operation_id AND restore.kind='RESTORE'
          AND restore.target_route_id IS NEW.route_id AND restore.batch_id IS NEW.batch_id
          AND restore.expected_manifest_id IS NEW.workspace_manifest_id AND restore.expected_workspace_revision IS NEW.workspace_revision
          AND ((NEW.restore_terminal_result='FINISHED' AND restore.state='SUCCEEDED')
            OR (NEW.restore_terminal_result='TRUSTED_ABORTED' AND restore.state='ABORTED'))
          AND ((NEW.restore_recovery_operation_id IS NULL AND NOT EXISTS (
            SELECT 1 FROM prepared_restore_crash_recoveries AS recovery WHERE recovery.route_id IS NEW.route_id))
            OR EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS recovery
              WHERE recovery.restore_recovery_operation_id IS NEW.restore_recovery_operation_id
                AND recovery.restore_operation_id IS restore.operation_id AND recovery.state='COMPLETED'
                AND recovery.terminal_restore_result IS NEW.restore_terminal_result))
      ))
    )
)
BEGIN SELECT RAISE(ABORT, 'cleanup child requires exact source and restore receipts'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_restore_recovery_old_owner_lease_fenced",table:"mutations",sql:`CREATE TRIGGER prepared_restore_recovery_old_owner_lease_fenced
BEFORE UPDATE OF lease_deadline_at_ms ON mutations
WHEN EXISTS (SELECT 1 FROM workspace_operations AS restore
  JOIN prepared_restore_crash_recoveries AS recovery ON recovery.restore_operation_id IS restore.operation_id
  WHERE restore.mutation_id IS OLD.turn_id AND restore.kind='RESTORE')
BEGIN SELECT RAISE(ABORT, 'restore recovery fences previous owner renewal'); END`}),
  Object.freeze({type:"trigger" as const,name:"claim_startup_recovered_batch_fenced",table:"platform_claim_startup_mutation_purposes",sql:`CREATE TRIGGER claim_startup_recovered_batch_fenced
BEFORE INSERT ON platform_claim_startup_mutation_purposes
WHEN EXISTS (SELECT 1 FROM prepared_route_startups AS startup
  JOIN prepared_restore_crash_recoveries AS recovery ON recovery.batch_id IS startup.batch_id
  WHERE startup.route_id IS NEW.route_id)
BEGIN SELECT RAISE(ABORT, 'recovered preparation cannot resume startup'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_cleanup_pending_restore_excluded",table:"prepared_route_startup_cleanup_operations",sql:`CREATE TRIGGER prepared_cleanup_pending_restore_excluded
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN EXISTS (SELECT 1 FROM workspace_operations AS restore
  WHERE restore.batch_id IS NEW.batch_id AND restore.kind='RESTORE' AND restore.state='RUNNING')
  OR EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS recovery
    WHERE recovery.batch_id IS NEW.batch_id AND recovery.state='CLAIMED')
BEGIN SELECT RAISE(ABORT, 'prepared cleanup blocked by pending restore'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_batches_pending_restore_excluded",table:"route_batches",sql:`CREATE TRIGGER route_batches_pending_restore_excluded
BEFORE UPDATE OF state ON route_batches
WHEN NEW.state IS NOT OLD.state AND NEW.state IS NOT 'PREPARED' AND (
  EXISTS (SELECT 1 FROM workspace_operations AS restore
    WHERE restore.batch_id IS NEW.batch_id AND restore.kind='RESTORE' AND restore.state='RUNNING')
  OR EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS recovery
    WHERE recovery.batch_id IS NEW.batch_id AND (recovery.state='CLAIMED' OR NEW.state='ACTIVE')))
BEGIN SELECT RAISE(ABORT, 'prepared cleanup blocked by pending restore'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_startup_pending_restore_excluded",table:"prepared_route_startups",sql:`CREATE TRIGGER prepared_startup_pending_restore_excluded
BEFORE UPDATE OF phase ON prepared_route_startups
WHEN NEW.phase IS NOT OLD.phase AND (
  EXISTS (SELECT 1 FROM workspace_operations AS restore
    WHERE restore.target_route_id IS NEW.route_id AND restore.kind='RESTORE' AND restore.state='RUNNING')
  OR EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS recovery
    WHERE recovery.batch_id IS NEW.batch_id AND (recovery.state='CLAIMED'
      OR NEW.phase IN ('ALLOCATED','HEALTHY','ACTIVE'))))
BEGIN SELECT RAISE(ABORT, 'prepared cleanup blocked by pending restore'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_restore_recovery_running_source_exact",table:"prepared_restore_crash_recoveries",sql:`CREATE TRIGGER prepared_restore_recovery_running_source_exact
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN NOT EXISTS (
  SELECT 1 FROM workspace_operations AS restore
  JOIN prepared_route_startups AS startup ON startup.route_id IS restore.target_route_id
    AND startup.org_id IS restore.org_id AND startup.agent_id IS restore.agent_id
    AND startup.session_id IS restore.session_id
  JOIN route_generations AS route ON route.route_id IS startup.route_id
    AND route.org_id IS startup.org_id AND route.agent_id IS startup.agent_id
    AND route.session_id IS startup.session_id
  JOIN route_batches AS batch ON batch.batch_id IS startup.batch_id
    AND batch.scope_id IS startup.scope_id AND batch.scope_epoch IS startup.scope_epoch
  JOIN platform_session_execution AS session ON session.org_id IS route.org_id
    AND session.agent_id IS route.agent_id AND session.session_id IS route.session_id
  WHERE restore.operation_id IS NEW.restore_operation_id AND restore.kind='RESTORE' AND restore.state='RUNNING'
    AND NEW.created_at_ms >= restore.started_at_ms
    AND NEW.created_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND (NEW.cleanup_cause <> 'DB_EXPIRY'
      OR batch.prepare_expires_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
    AND restore.org_id IS NEW.org_id AND restore.agent_id IS NEW.agent_id AND restore.session_id IS NEW.session_id
    AND restore.target_route_id IS NEW.route_id AND restore.route_generation IS NEW.generation
    AND restore.sandbox_instance_id IS NEW.sandbox_instance_id AND restore.startup_deployment_epoch IS NEW.deployment_epoch
    AND restore.scope_id IS NEW.scope_id AND restore.scope_epoch IS NEW.scope_epoch
    AND restore.batch_id IS NEW.batch_id AND restore.batch_member_ordinal IS NEW.batch_member_ordinal
    AND restore.config_version IS NEW.config_version AND restore.configuration_digest IS NEW.configuration_digest
    AND restore.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND restore.expected_manifest_id IS NEW.workspace_manifest_id AND restore.expected_workspace_revision IS NEW.workspace_revision
    AND startup.scope_id IS NEW.scope_id AND startup.scope_epoch IS NEW.scope_epoch AND startup.batch_id IS NEW.batch_id
    AND startup.batch_member_ordinal IS NEW.batch_member_ordinal AND startup.generation IS NEW.generation
    AND startup.sandbox_instance_id IS NEW.sandbox_instance_id AND startup.deployment_epoch IS NEW.deployment_epoch
    AND startup.config_version IS NEW.config_version AND startup.configuration_digest IS NEW.configuration_digest
    AND startup.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND startup.workspace_manifest_id IS NEW.workspace_manifest_id AND startup.workspace_revision IS NEW.workspace_revision
    AND startup.phase IN ('INTENDED','ALLOCATED','HEALTHY') AND batch.state='PREPARED'
    AND route.state='PREPARED' AND route.scope_id IS NEW.scope_id AND route.scope_epoch IS NEW.scope_epoch
    AND route.batch_id IS NEW.batch_id AND route.batch_member_ordinal IS NEW.batch_member_ordinal
    AND route.generation IS NEW.generation AND route.sandbox_instance_id IS NEW.sandbox_instance_id
    AND route.deployment_epoch IS NEW.deployment_epoch AND route.config_version IS NEW.config_version
    AND route.configuration_digest IS NEW.configuration_digest AND route.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND session.prepared_route_id IS route.route_id AND session.current_route_id IS NOT route.route_id
)
BEGIN SELECT RAISE(ABORT, 'restore recovery requires exact running prepared source'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_restore_recovery_terminal_receipt_exact",table:"prepared_restore_crash_recoveries",sql:`CREATE TRIGGER prepared_restore_recovery_terminal_receipt_exact
BEFORE UPDATE OF state ON prepared_restore_crash_recoveries
WHEN NEW.state='COMPLETED' AND NOT EXISTS (
  SELECT 1 FROM workspace_operations AS restore
  WHERE restore.operation_id IS NEW.restore_operation_id AND restore.org_id IS NEW.org_id
    AND restore.agent_id IS NEW.agent_id AND restore.session_id IS NEW.session_id AND restore.kind='RESTORE'
    AND NEW.completed_at_ms >= restore.finished_at_ms
    AND NEW.completed_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND ((NEW.terminal_restore_result='FINISHED' AND restore.state='SUCCEEDED')
      OR (NEW.terminal_restore_result='TRUSTED_ABORTED' AND restore.state='ABORTED'))
)
BEGIN SELECT RAISE(ABORT, 'restore recovery terminal receipt does not match durable restore'); END`}),
  Object.freeze({type:"trigger" as const,name:"startup_orphan_recovery_terminal_parent_exact",table:"startup_orphan_recovery",sql:`CREATE TRIGGER startup_orphan_recovery_terminal_parent_exact
BEFORE INSERT ON startup_orphan_recovery
WHEN NOT EXISTS (
  SELECT 1 FROM route_generations AS g
  JOIN prepared_route_startups AS startup ON startup.route_id IS g.route_id
    AND startup.org_id IS g.org_id AND startup.agent_id IS g.agent_id AND startup.session_id IS g.session_id
    AND startup.generation IS g.generation AND startup.sandbox_instance_id IS g.sandbox_instance_id
    AND startup.deployment_epoch IS g.deployment_epoch AND startup.scope_id IS g.scope_id
    AND startup.scope_epoch IS g.scope_epoch AND startup.batch_id IS g.batch_id
    AND startup.batch_member_ordinal IS g.batch_member_ordinal
  JOIN route_batches AS batch ON batch.batch_id IS g.batch_id
    AND batch.scope_id IS g.scope_id AND batch.scope_epoch IS g.scope_epoch
  JOIN platform_session_execution AS session ON session.org_id IS g.org_id
    AND session.agent_id IS g.agent_id AND session.session_id IS g.session_id
  WHERE g.route_id IS NEW.route_id AND g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id
    AND g.session_id IS NEW.session_id AND g.scope_id IS NEW.scope_id AND g.scope_epoch IS NEW.scope_epoch
    AND g.batch_id IS NEW.batch_id AND g.batch_member_ordinal IS NEW.batch_member_ordinal
    AND g.generation IS NEW.generation AND g.sandbox_instance_id IS NEW.sandbox_instance_id
    AND g.deployment_epoch IS NEW.deployment_epoch AND g.config_version IS NEW.config_version
    AND g.configuration_digest IS NEW.configuration_digest AND g.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND g.state='FAILED' AND startup.phase='FAILED' AND batch.state='ABORTED'
    AND session.current_route_id IS NOT g.route_id AND session.prepared_route_id IS NOT g.route_id
    AND NOT EXISTS (
      SELECT 1 FROM prepared_route_startups AS other
      JOIN route_generations AS other_route ON other_route.route_id IS other.route_id
      LEFT JOIN platform_session_execution AS other_session ON other_session.org_id IS other.org_id
        AND other_session.agent_id IS other.agent_id AND other_session.session_id IS other.session_id
      WHERE (other_route.state IN ('PREPARED','ACTIVE','DRAINING')
          OR other_session.current_route_id IS other.route_id OR other_session.prepared_route_id IS other.route_id)
        AND (other.container_id IS NEW.observed_container_id
          OR other.container_name IS startup.container_name OR other.transport IS startup.transport
          OR other_route.endpoint_ref IS g.endpoint_ref)
    )
)
BEGIN SELECT RAISE(ABORT, 'startup orphan requires exact failed source and unowned compute'); END`}),
  Object.freeze({type:"trigger" as const,name:"fleet_rotate_operation_terminal_scope_exact",table:"fleet_rotate_operation",sql:`CREATE TRIGGER fleet_rotate_operation_terminal_scope_exact
BEFORE UPDATE OF state ON fleet_rotate_operation
WHEN OLD.state='RUNNING' AND NEW.state IN ('SUCCEEDED','FAILED') AND CASE
  WHEN typeof(NEW.terminal_result_bytes) IS NOT 'blob' THEN 0
  WHEN json_valid(CAST(NEW.terminal_result_bytes AS TEXT)) IS NOT 1 THEN 0
  ELSE NOT EXISTS (
  SELECT 1 FROM route_scopes AS scope
  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS NEW.scope_claim_id
    AND claim.claim_epoch IS NEW.scope_claim_epoch AND claim.scope_id IS NEW.scope_id
    AND claim.rotate_operation_id IS NEW.operation_id
  JOIN platform_authority_state AS authority ON authority.singleton=1
    AND authority.deployment_epoch IS NEW.executor_deployment_epoch
  WHERE scope.scope_id IS NEW.scope_id AND claim.state='RUNNING'
    AND claim.owner_epoch IS NEW.executor_epoch AND claim.owner_deployment_epoch IS NEW.executor_deployment_epoch
    AND claim.lease_owner_id IS NEW.executor_lease_owner_id
    AND claim.lease_deadline_at_ms IS NEW.executor_lease_deadline_at_ms
    AND claim.lease_verifier IS NOT NEW.executor_lease_verifier
    AND NEW.executor_lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.scope_id') IS scope.scope_id
    AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.scope_epoch') IS scope.epoch
    AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.state') IS scope.state
    AND json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.scope.batch_id') IS scope.current_batch_id
    AND (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS NOT 'PREFLIGHT_FAILED'
      OR (scope.state='ACTIVE' AND scope.epoch IS NEW.expected_scope_epoch
        AND scope.current_batch_id IS NEW.expected_old_batch_id
        AND EXISTS (SELECT 1 FROM fleet_rotate_preflight_filesystem AS failed_preflight
          WHERE failed_preflight.rotate_operation_id IS NEW.operation_id AND failed_preflight.state='FAILED')
        AND NOT EXISTS (SELECT 1 FROM fleet_scope_lifecycle_child_ref AS lifecycle
          WHERE lifecycle.scope_claim_id IS NEW.scope_claim_id)))
    AND (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS NOT 'OLD_FLEET_RETIRED_NO_REPLACEMENT'
      OR EXISTS (SELECT 1 FROM scope_drains AS old_drain
        WHERE old_drain.rotate_operation_id IS NEW.operation_id AND old_drain.scope_claim_id IS NEW.scope_claim_id
          AND old_drain.batch_id IS NEW.expected_old_batch_id AND old_drain.state='RETIRED'))
    AND (json_extract(CAST(NEW.terminal_result_bytes AS TEXT), '$.failure.code') IS NOT 'NEW_FLEET_START_FAILED'
      OR EXISTS (SELECT 1 FROM route_batches AS failed_batch
        WHERE failed_batch.rotate_operation_id IS NEW.operation_id AND failed_batch.scope_claim_id IS NEW.scope_claim_id
          AND failed_batch.batch_id IS NOT NEW.expected_old_batch_id AND failed_batch.state='ABORTED'))
    AND (scope.state='IDLE' OR (
      json_array_length(CAST(NEW.terminal_result_bytes AS TEXT), '$.routes') IS
        (SELECT declared_member_count FROM route_batches WHERE batch_id IS scope.current_batch_id)
      AND NOT EXISTS (SELECT 1 FROM json_each(CAST(NEW.terminal_result_bytes AS TEXT), '$.routes') AS result
        WHERE CASE WHEN result.type IS NOT 'object' THEN 1 ELSE NOT EXISTS (
          SELECT 1 FROM route_generations AS route
          JOIN prepared_route_startups AS startup ON startup.route_id IS route.route_id AND startup.phase='ACTIVE'
          JOIN platform_session_execution AS session ON session.org_id IS route.org_id AND session.agent_id IS route.agent_id
            AND session.session_id IS route.session_id AND session.current_route_id IS route.route_id
            AND session.current_generation IS route.generation AND session.lifecycle_state='HOT'
          WHERE route.batch_id IS scope.current_batch_id AND route.scope_id IS scope.scope_id
            AND route.scope_epoch IS scope.epoch AND route.state='ACTIVE' AND route.batch_member_ordinal IS result.key
            AND json_extract(result.value, '$.agent_id') IS route.agent_id
            AND json_extract(result.value, '$.configuration_digest') IS route.configuration_digest
            AND json_extract(result.value, '$.org_id') IS route.org_id
            AND json_extract(result.value, '$.resolved_bundle_digest') IS route.resolved_bundle_digest
            AND json_extract(result.value, '$.route_id') IS route.route_id
            AND json_extract(result.value, '$.sandbox_instance_id') IS route.sandbox_instance_id
            AND json_extract(result.value, '$.session_id') IS route.session_id
            AND json_extract(result.value, '$.config_version') IS route.config_version
            AND json_extract(result.value, '$.generation') IS route.generation
            AND json_extract(result.value, '$.ordinal') IS route.batch_member_ordinal
            AND json_extract(result.value, '$.container_id') IS startup.container_id
            AND json_extract(result.value, '$.image_digest') IS startup.image_digest
        ) END)))
    AND (
      (NEW.state='SUCCEEDED' AND scope.state='ACTIVE' AND EXISTS (
        SELECT 1 FROM route_batches AS batch WHERE batch.batch_id IS scope.current_batch_id
          AND batch.scope_id IS scope.scope_id AND batch.scope_epoch IS scope.epoch AND batch.state='ACTIVE'
          AND batch.rotate_operation_id IS NEW.operation_id AND batch.scope_claim_id IS NEW.scope_claim_id
          AND batch.binding_id IS NEW.deployment_binding_id AND batch.binding_digest IS NEW.deployment_binding_digest
          AND batch.binding_publication_epoch IS NEW.deployment_binding_publication_epoch
          AND batch.batch_id IS NOT NEW.expected_old_batch_id))
      OR (NEW.state='FAILED' AND (
        (scope.state='IDLE' AND scope.current_batch_id IS NULL)
        OR (scope.state='ACTIVE' AND EXISTS (SELECT 1 FROM route_batches AS surviving
          WHERE surviving.batch_id IS scope.current_batch_id AND surviving.scope_id IS scope.scope_id
            AND surviving.scope_epoch IS scope.epoch AND surviving.state='ACTIVE'))))
    )
    AND NOT EXISTS (SELECT 1 FROM mutations AS mutation WHERE mutation.scope_claim_id IS NEW.scope_claim_id
      AND mutation.status IN ('RUNNING','COMMITTING'))
    AND NOT EXISTS (SELECT 1 FROM fleet_rotate_preflight_filesystem AS preflight
      WHERE preflight.rotate_operation_id IS NEW.operation_id AND preflight.state='INTENDED')
    AND NOT EXISTS (SELECT 1 FROM startup_orphan_recovery AS orphan
      WHERE orphan.rotate_operation_id IS NEW.operation_id AND orphan.state NOT IN ('REMOVED','ABSENT'))
    AND NOT EXISTS (SELECT 1 FROM fleet_scope_lifecycle_child_ref AS child
      LEFT JOIN scope_drains AS drain ON child.child_kind='DRAIN' AND drain.drain_id IS child.child_authority_id
      LEFT JOIN route_batches AS batch ON child.child_kind='STARTUP_BATCH' AND batch.batch_id IS child.child_authority_id
      WHERE child.scope_claim_id IS NEW.scope_claim_id
        AND ((child.child_kind='DRAIN' AND drain.state IS NOT 'RETIRED')
          OR (child.child_kind='STARTUP_BATCH' AND batch.state NOT IN ('ACTIVE','ABORTED'))))
)
END
BEGIN SELECT RAISE(ABORT, 'rotate completion requires its current settled scope and child graph'); END`}),
  Object.freeze({type:"trigger" as const,name:"scope_drains_whole_terminal_exact",table:"scope_drains",sql:`CREATE TRIGGER scope_drains_whole_terminal_exact
BEFORE UPDATE ON scope_drains
WHEN NEW.state='RETIRED' AND NOT EXISTS (
  SELECT 1 FROM route_batches AS b
  JOIN route_scopes AS scope ON scope.scope_id IS b.scope_id
  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS NEW.scope_claim_id
    AND claim.claim_epoch IS NEW.scope_claim_epoch AND claim.scope_id IS NEW.scope_id
  JOIN platform_authority_state AS a ON a.singleton=1 AND claim.owner_deployment_epoch IS a.deployment_epoch
  WHERE b.batch_id IS NEW.batch_id AND b.scope_id IS NEW.scope_id AND b.scope_epoch IS NEW.scope_epoch
    AND b.state='RETIRED' AND scope.state='IDLE' AND scope.current_batch_id IS NULL
    AND NEW.scope_epoch<9223372036854775807 AND scope.epoch IS NEW.scope_epoch+1
    AND claim.state='RUNNING' AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND (SELECT count(*) FROM route_generations AS g WHERE g.batch_id IS b.batch_id) IS b.declared_member_count
    AND (SELECT count(*) FROM route_retirements AS r WHERE r.drain_id IS NEW.drain_id) IS b.declared_member_count
    AND NOT EXISTS (
      SELECT 1 FROM route_generations AS g WHERE g.batch_id IS b.batch_id AND NOT EXISTS (
        SELECT 1 FROM route_retirements AS r
        JOIN platform_claim_route_retire_mutation_purposes AS binding ON binding.retirement_id IS r.retirement_id
          AND binding.org_id IS r.org_id AND binding.agent_id IS r.agent_id AND binding.session_id IS r.session_id
        JOIN mutations AS m ON m.turn_id IS binding.admin_operation_id
          AND m.org_id IS binding.org_id AND m.agent_id IS binding.agent_id AND m.session_id IS binding.session_id
        JOIN platform_session_execution AS p ON p.org_id IS g.org_id AND p.agent_id IS g.agent_id AND p.session_id IS g.session_id
        WHERE r.drain_id IS NEW.drain_id AND r.route_id IS g.route_id AND r.org_id IS g.org_id
          AND r.agent_id IS g.agent_id AND r.session_id IS g.session_id AND r.state='CLEANED' AND g.state='RETIRED'
          AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.status='COMMITTED'
          AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
          AND m.scope_claim_id IS claim.claim_id AND m.scope_claim_epoch IS claim.claim_epoch
          AND p.lifecycle_state='COLD' AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
          AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL
          AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
          AND p.transcript_version IS binding.base_transcript_version AND p.committed_transcript_head IS binding.base_transcript_head_entry_id
          AND NOT EXISTS (SELECT 1 FROM platform_workspace_capture_recoveries AS recovery WHERE recovery.retirement_id IS r.retirement_id AND recovery.state<>'COMPLETED')
      )
    )
)
BEGIN SELECT RAISE(ABORT, 'drain completion requires its exact whole-scope graph'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_cleanup_whole_terminal_exact",table:"prepared_route_startup_cleanup_operations",sql:`CREATE TRIGGER prepared_cleanup_whole_terminal_exact
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.state='COMPLETED' AND NOT EXISTS (
  SELECT 1 FROM route_batches AS b
  JOIN route_scopes AS scope ON scope.scope_id IS b.scope_id
  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS b.scope_claim_id
    AND claim.claim_epoch IS b.scope_claim_epoch AND claim.scope_id IS b.scope_id
  JOIN platform_authority_state AS a ON a.singleton=1 AND claim.owner_deployment_epoch IS a.deployment_epoch
  WHERE b.batch_id IS NEW.batch_id AND b.scope_id IS NEW.scope_id AND b.scope_epoch IS NEW.scope_epoch
    AND b.scope_kind='FLEET' AND b.state='ABORTED'
    AND scope.state='IDLE' AND scope.current_batch_id IS NULL
    AND b.scope_epoch<9223372036854775807 AND NEW.terminal_scope_epoch IS b.scope_epoch+1
    AND scope.epoch IS NEW.terminal_scope_epoch
    AND claim.state='RUNNING' AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND (SELECT count(*) FROM route_generations AS g WHERE g.batch_id IS b.batch_id) IS b.declared_member_count
    AND (SELECT count(*) FROM prepared_route_startup_cleanup_routes AS cr WHERE cr.recovery_operation_id IS NEW.recovery_operation_id) IS b.declared_member_count
    AND NOT EXISTS (
      SELECT 1 FROM route_generations AS g WHERE g.batch_id IS b.batch_id AND NOT EXISTS (
        SELECT 1 FROM prepared_route_startups AS startup
        JOIN prepared_route_startup_cleanup_routes AS cr ON cr.recovery_operation_id IS NEW.recovery_operation_id
          AND cr.route_id IS startup.route_id AND cr.org_id IS startup.org_id
          AND cr.agent_id IS startup.agent_id AND cr.session_id IS startup.session_id
        JOIN platform_claim_cleanup_mutation_purposes AS binding ON binding.cleanup_operation_id IS cr.recovery_operation_id
          AND binding.route_id IS cr.route_id AND binding.org_id IS cr.org_id
          AND binding.agent_id IS cr.agent_id AND binding.session_id IS cr.session_id
        JOIN mutations AS m ON m.turn_id IS binding.admin_operation_id AND m.org_id IS binding.org_id
          AND m.agent_id IS binding.agent_id AND m.session_id IS binding.session_id
        JOIN platform_session_execution AS p ON p.org_id IS g.org_id AND p.agent_id IS g.agent_id AND p.session_id IS g.session_id
        WHERE startup.route_id IS g.route_id AND startup.org_id IS g.org_id AND startup.agent_id IS g.agent_id
          AND startup.session_id IS g.session_id AND g.state='FAILED' AND startup.phase='FAILED'
          AND cr.state='COMPLETED' AND cr.batch_id IS b.batch_id AND cr.scope_id IS b.scope_id AND cr.scope_epoch IS b.scope_epoch
          AND cr.batch_member_ordinal IS g.batch_member_ordinal AND cr.ordinal IS g.batch_member_ordinal
          AND m.kind='ADMIN' AND m.purpose='CLEANUP' AND m.status='COMMITTED'
          AND m.scope_claim_id IS claim.claim_id AND m.scope_claim_epoch IS claim.claim_epoch
          AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
          AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL
          AND p.lifecycle_state IS g.fleet_source_lifecycle_state
          AND p.cwd IS g.fleet_source_cwd AND p.agent_env_json IS g.fleet_source_agent_env_json
          AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
          AND p.transcript_version IS binding.base_transcript_version AND p.committed_transcript_head IS binding.base_transcript_head_entry_id
      )
    )
)
AND NOT EXISTS (
  SELECT 1 FROM route_batches b JOIN route_scopes scope ON scope.scope_id IS b.scope_id
  JOIN platform_session_lazy_startups lazy ON lazy.lazy_startup_id IS b.session_lazy_startup_id
    AND lazy.org_id IS b.org_id AND lazy.agent_id IS b.agent_id AND lazy.session_id IS b.session_id
  JOIN platform_session_lazy_startup_recoveries recovery ON recovery.recovery_operation_id IS lazy.current_recovery_operation_id
    AND recovery.org_id IS lazy.org_id AND recovery.agent_id IS lazy.agent_id AND recovery.session_id IS lazy.session_id
    AND recovery.lazy_startup_id IS lazy.lazy_startup_id AND recovery.source_turn_id IS lazy.turn_id
  JOIN mutations m ON m.turn_id IS recovery.admin_operation_id
    AND m.org_id IS lazy.org_id AND m.agent_id IS lazy.agent_id AND m.session_id IS lazy.session_id
  JOIN platform_session_execution p ON p.org_id IS lazy.org_id AND p.agent_id IS lazy.agent_id AND p.session_id IS lazy.session_id
  JOIN route_generations g ON g.route_id IS lazy.route_id AND g.batch_id IS b.batch_id
  JOIN prepared_route_startups startup ON startup.route_id IS g.route_id
  JOIN prepared_route_startup_cleanup_routes cr ON cr.recovery_operation_id IS NEW.recovery_operation_id AND cr.route_id IS g.route_id
  JOIN workspace_operations w ON w.operation_id IS lazy.workspace_restore_operation_id AND w.target_route_id IS g.route_id
  JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS recovery.owner_deployment_epoch
  WHERE b.batch_id IS NEW.batch_id AND b.scope_id IS NEW.scope_id AND b.scope_epoch IS NEW.scope_epoch
    AND b.scope_kind='SESSION_LAZY' AND b.batch_kind='SESSION_LAZY' AND b.state='ABORTED'
    AND b.declared_member_count=1 AND (SELECT count(*) FROM route_generations member WHERE member.batch_id IS b.batch_id)=1
    AND (SELECT count(*) FROM prepared_route_startup_cleanup_routes member WHERE member.recovery_operation_id IS NEW.recovery_operation_id)=1
    AND scope.state='IDLE' AND scope.current_batch_id IS NULL AND scope.epoch=b.scope_epoch+1
    AND NEW.terminal_scope_epoch IS scope.epoch AND lazy.scope_id IS b.scope_id AND lazy.scope_epoch IS b.scope_epoch
    AND recovery.state='COMPLETED' AND recovery.outcome IS lazy.state
    AND m.kind='ADMIN' AND m.purpose='SESSION_LAZY_RECOVERY' AND m.status='RUNNING' AND m.phase='EXCLUSIVE'
    AND m.scope_claim_id IS NULL AND m.lease_verifier IS recovery.lease_verifier
    AND m.lease_deadline_at_ms IS recovery.lease_deadline_at_ms
    AND recovery.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND p.current_turn_id IS NULL AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
    AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL
    AND p.row_version=m.expected_row_version+1 AND p.cwd IS lazy.source_cwd AND p.agent_env_json IS lazy.source_agent_env_json
    AND p.workspace_version IS lazy.source_workspace_version AND p.workspace_manifest_id IS lazy.source_workspace_manifest_id
    AND p.transcript_version IS m.transcript_base_version AND p.committed_transcript_head IS m.transcript_base_head
    AND ((lazy.state='RECONCILED_FAILED' AND p.lifecycle_state='FAILED' AND p.last_lifecycle_reconciliation_id IS m.turn_id)
      OR (lazy.state='RECOVERED_SOURCE' AND p.lifecycle_state IS lazy.source_lifecycle_state
        AND p.last_lifecycle_reconciliation_id IS m.expected_previous_reconciliation_id))
    AND g.state='FAILED' AND g.session_lazy_startup_id IS lazy.lazy_startup_id AND startup.phase='FAILED'
    AND cr.state='COMPLETED' AND cr.batch_id IS b.batch_id AND cr.scope_id IS b.scope_id AND cr.scope_epoch IS b.scope_epoch
    AND cr.ordinal=0 AND cr.batch_member_ordinal=0 AND cr.org_id IS lazy.org_id AND cr.agent_id IS lazy.agent_id AND cr.session_id IS lazy.session_id
    AND w.kind='RESTORE' AND w.state IN ('SUCCEEDED','ABORTED') AND w.mutation_id IS lazy.turn_id
    AND cr.restore_operation_id IS w.operation_id
)
BEGIN SELECT RAISE(ABORT, 'cleanup completion requires its exact whole-batch graph'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_batches_selected_preparation_retained",table:"route_batches",sql:`CREATE TRIGGER route_batches_selected_preparation_retained
BEFORE UPDATE OF state ON route_batches
WHEN NEW.scope_kind='FLEET' AND NEW.state NOT IN ('PREPARED','CLEANING')
  AND EXISTS (SELECT 1 FROM route_generations AS g JOIN platform_session_execution AS p
    ON p.org_id IS g.org_id AND p.agent_id IS g.agent_id AND p.session_id IS g.session_id
      AND p.prepared_route_id IS g.route_id
    WHERE g.batch_id IS NEW.batch_id AND g.scope_id IS NEW.scope_id AND p.lifecycle_state='RESTORING')
BEGIN SELECT RAISE(ABORT, 'Fleet selected preparation cannot lose its batch blocker'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_claim_owner_clear",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_claim_owner_clear
BEFORE UPDATE OF current_admin_operation_id ON platform_session_execution
WHEN NEW.current_admin_operation_id IS NOT OLD.current_admin_operation_id
  AND EXISTS (SELECT 1 FROM mutations AS m WHERE m.turn_id IS OLD.current_admin_operation_id
    AND m.org_id IS OLD.org_id AND m.agent_id IS OLD.agent_id AND m.session_id IS OLD.session_id
    AND m.scope_claim_id IS NOT NULL AND m.status='RUNNING')
BEGIN SELECT RAISE(ABORT, 'current claim Admin must terminalize before owner clearing'); END`}),
  Object.freeze({type:"trigger" as const,name:"prepared_route_startups_claim_progress_exact",table:"prepared_route_startups",sql:`CREATE TRIGGER prepared_route_startups_claim_progress_exact
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.scope_kind='FLEET' AND NEW.phase IN ('ALLOCATED','HEALTHY')
 AND NOT EXISTS (
   SELECT 1 FROM platform_session_execution AS p
   JOIN mutations AS m ON m.turn_id IS p.current_admin_operation_id
     AND m.org_id IS p.org_id AND m.agent_id IS p.agent_id AND m.session_id IS p.session_id
   JOIN platform_claim_startup_mutation_purposes AS binding ON binding.admin_operation_id IS m.turn_id
     AND binding.org_id IS m.org_id AND binding.agent_id IS m.agent_id AND binding.session_id IS m.session_id
   JOIN workspace_operations AS restore ON restore.operation_id IS binding.restore_operation_id
   JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS m.scope_claim_id
     AND claim.claim_epoch IS m.scope_claim_epoch AND claim.scope_id IS m.scope_claim_scope_id
   JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS claim.claim_id
     AND child.scope_claim_epoch IS claim.claim_epoch AND child.scope_id IS claim.scope_id
     AND child.child_ordinal IS m.scope_claim_child_ordinal AND child.child_kind='STARTUP_BATCH'
   JOIN platform_authority_state AS a ON a.singleton=1
     AND a.deployment_epoch IS m.admission_deployment_epoch AND a.deployment_epoch IS claim.owner_deployment_epoch
   WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
     AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
     AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
     AND p.current_turn_id IS NULL AND p.admission_state='DRAINING' AND p.lifecycle_state='RESTORING'
     AND p.prepared_route_id IS NEW.route_id AND p.current_route_id IS NULL
     AND m.kind='ADMIN' AND m.purpose='STARTUP' AND m.status='RUNNING'
     AND binding.route_id IS NEW.route_id AND binding.generation IS NEW.generation
     AND binding.sandbox_instance_id IS NEW.sandbox_instance_id AND binding.route_deployment_epoch IS NEW.deployment_epoch
     AND binding.config_version IS NEW.config_version AND binding.configuration_digest IS NEW.configuration_digest
     AND binding.resolved_bundle_digest IS NEW.resolved_bundle_digest
     AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
     AND restore.state='SUCCEEDED' AND restore.kind='RESTORE'
     AND child.child_authority_id IS NEW.batch_id AND child.scope_id IS NEW.scope_id
     AND claim.state='RUNNING'
     AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
     AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
 )
BEGIN SELECT RAISE(ABORT, 'Fleet startup progress requires its exact current STARTUP owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_retirements_terminal_owner_exact",table:"route_retirements",sql:`CREATE TRIGGER route_retirements_terminal_owner_exact
BEFORE UPDATE ON route_retirements
WHEN NEW.state='CLEANED' AND NOT EXISTS (
  SELECT 1 FROM platform_claim_route_retire_mutation_purposes AS binding
  JOIN mutations AS m ON m.turn_id IS binding.admin_operation_id
  JOIN platform_session_execution AS p ON p.org_id IS binding.org_id
    AND p.agent_id IS binding.agent_id AND p.session_id IS binding.session_id
  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS m.scope_claim_id
    AND claim.claim_epoch IS m.scope_claim_epoch AND claim.scope_id IS m.scope_claim_scope_id
  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
  WHERE binding.admin_operation_id IS NEW.terminal_admin_operation_id
    AND binding.retirement_id IS NEW.retirement_id AND binding.route_id IS NEW.route_id
    AND binding.org_id IS NEW.org_id AND binding.agent_id IS NEW.agent_id AND binding.session_id IS NEW.session_id
    AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.status='RUNNING'
    AND p.current_admin_operation_id IS m.turn_id AND p.current_turn_id IS NULL
    AND p.admission_state='DRAINING' AND claim.state='RUNNING'
    AND claim.owner_deployment_epoch IS a.deployment_epoch
    AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
    AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
)
BEGIN SELECT RAISE(ABORT, 'retirement completion requires its exact current ROUTE_RETIRE owner'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_claim_purpose_terminal_exact",table:"mutations",sql:`CREATE TRIGGER mutations_claim_purpose_terminal_exact
BEFORE UPDATE OF status ON mutations
WHEN NEW.scope_claim_id IS NOT NULL AND NEW.status='COMMITTED'
  AND NEW.purpose IN ('RESTORE','STARTUP','SCOPE_DRAIN','WORKSPACE_CAPTURE','CLEANUP','ROUTE_RETIRE')
  AND NOT EXISTS (
    SELECT 1 FROM platform_session_execution AS p
    JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS NEW.scope_claim_id
      AND claim.claim_epoch IS NEW.scope_claim_epoch AND claim.scope_id IS NEW.scope_claim_scope_id
    JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch
      AND claim.owner_deployment_epoch IS a.deployment_epoch
    JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS claim.claim_id
      AND child.scope_claim_epoch IS claim.claim_epoch AND child.scope_id IS claim.scope_id
      AND child.child_ordinal IS NEW.scope_claim_child_ordinal
    WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND p.current_admin_operation_id IS NEW.turn_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
      AND claim.state='RUNNING'
      AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND NEW.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND (
        (NEW.purpose='RESTORE' AND EXISTS (
          SELECT 1 FROM platform_claim_restore_mutation_purposes AS binding
          JOIN workspace_operations AS w ON w.operation_id IS binding.workspace_operation_id AND w.mutation_id IS binding.admin_operation_id
          JOIN prepared_route_startups AS startup ON startup.route_id IS binding.route_id
            AND startup.org_id IS binding.org_id AND startup.agent_id IS binding.agent_id AND startup.session_id IS binding.session_id
          WHERE binding.admin_operation_id IS NEW.turn_id AND w.kind='RESTORE' AND w.state='SUCCEEDED'
            AND startup.phase='INTENDED' AND startup.container_id IS NULL
            AND p.lifecycle_state='RESTORING' AND p.prepared_route_id IS binding.route_id
            AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
            AND child.child_kind='STARTUP_BATCH' AND child.child_authority_id IS startup.batch_id))
        OR (NEW.purpose='STARTUP' AND EXISTS (
          SELECT 1 FROM platform_claim_startup_mutation_purposes AS binding
          JOIN prepared_route_startups AS startup ON startup.route_id IS binding.route_id
            AND startup.org_id IS binding.org_id AND startup.agent_id IS binding.agent_id AND startup.session_id IS binding.session_id
          JOIN workspace_operations AS w ON w.operation_id IS binding.restore_operation_id
          JOIN mutations AS restore_m ON restore_m.turn_id IS w.mutation_id
          WHERE binding.admin_operation_id IS NEW.turn_id AND startup.phase='HEALTHY'
            AND w.kind='RESTORE' AND w.state='SUCCEEDED' AND restore_m.status='COMMITTED'
            AND p.lifecycle_state='RESTORING' AND p.prepared_route_id IS binding.route_id
            AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
            AND child.child_kind='STARTUP_BATCH' AND child.child_authority_id IS startup.batch_id))
        OR (NEW.purpose='SCOPE_DRAIN' AND EXISTS (
          SELECT 1 FROM platform_claim_scope_drain_mutation_purposes AS binding
          JOIN route_retirements AS r ON r.retirement_id IS binding.retirement_id
            AND r.org_id IS binding.org_id AND r.agent_id IS binding.agent_id AND r.session_id IS binding.session_id
          WHERE binding.admin_operation_id IS NEW.turn_id
            AND (r.state='FROZEN' OR (r.state='COMPUTE_LOST' AND r.compute_lost_operation_id IS NOT NULL AND r.outcome='COMPUTE_LOST'))
            AND p.current_route_id IS binding.route_id AND p.current_generation IS binding.generation
            AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
            AND child.child_kind='DRAIN' AND child.child_authority_id IS r.drain_id))
        OR (NEW.purpose='CLEANUP' AND EXISTS (
          SELECT 1 FROM platform_claim_cleanup_mutation_purposes AS binding
          JOIN prepared_route_startup_cleanup_routes AS cr ON cr.recovery_operation_id IS binding.cleanup_operation_id
            AND cr.route_id IS binding.route_id AND cr.org_id IS binding.org_id
            AND cr.agent_id IS binding.agent_id AND cr.session_id IS binding.session_id
          JOIN prepared_route_startup_cleanup_operations AS co ON co.recovery_operation_id IS cr.recovery_operation_id
            AND co.batch_id IS cr.batch_id AND co.scope_id IS cr.scope_id AND co.scope_epoch IS cr.scope_epoch
          JOIN prepared_route_startups AS startup ON startup.route_id IS cr.route_id
            AND startup.org_id IS cr.org_id AND startup.agent_id IS cr.agent_id AND startup.session_id IS cr.session_id
          JOIN route_batches AS batch ON batch.batch_id IS cr.batch_id
            AND batch.scope_id IS cr.scope_id AND batch.scope_epoch IS cr.scope_epoch
          WHERE binding.admin_operation_id IS NEW.turn_id AND cr.state='COMPLETED' AND co.state='RUNNING'
            AND startup.phase='CLEANUP_REQUIRED' AND batch.state='CLEANING'
            AND p.lifecycle_state='RESTORING' AND p.prepared_route_id IS binding.route_id
            AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
            AND p.transcript_version IS binding.base_transcript_version AND p.committed_transcript_head IS binding.base_transcript_head_entry_id
            AND child.child_kind='STARTUP_BATCH' AND child.child_authority_id IS batch.batch_id
            AND NOT EXISTS (SELECT 1 FROM workspace_operations AS w WHERE w.org_id IS binding.org_id
              AND w.agent_id IS binding.agent_id AND w.session_id IS binding.session_id
              AND w.kind='RESTORE' AND w.target_route_id IS binding.route_id AND w.state='RUNNING')))
        OR (NEW.purpose='ROUTE_RETIRE' AND EXISTS (
          SELECT 1 FROM platform_claim_route_retire_mutation_purposes AS binding
          JOIN route_retirements AS r ON r.retirement_id IS binding.retirement_id
            AND r.org_id IS binding.org_id AND r.agent_id IS binding.agent_id AND r.session_id IS binding.session_id
          JOIN route_generations AS g ON g.route_id IS binding.route_id
            AND g.org_id IS binding.org_id AND g.agent_id IS binding.agent_id AND g.session_id IS binding.session_id
          WHERE binding.admin_operation_id IS NEW.turn_id AND r.state='CLEANED' AND g.state='RETIRED'
            AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
            AND child.child_kind='DRAIN' AND child.child_authority_id IS r.drain_id
            AND p.lifecycle_state='COLD' AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL
            AND p.workspace_version IS binding.base_workspace_version AND p.workspace_manifest_id IS binding.base_workspace_manifest_id
            AND p.transcript_version IS binding.base_transcript_version AND p.committed_transcript_head IS binding.base_transcript_head_entry_id
            AND ((r.outcome='COMPUTE_LOST' AND r.compute_lost_operation_id IS NOT NULL)
              OR (r.outcome='CAPTURED' AND r.captured_workspace_revision IS p.workspace_version AND r.captured_manifest_id IS p.workspace_manifest_id))))
        OR (NEW.purpose='WORKSPACE_CAPTURE' AND EXISTS (
          SELECT 1 FROM platform_claim_workspace_capture_mutation_purposes AS binding
          JOIN workspace_operations AS w ON w.operation_id IS binding.workspace_operation_id AND w.mutation_id IS binding.admin_operation_id
          JOIN platform_workspace_manifest_candidates AS candidate ON candidate.capture_operation_id IS w.operation_id
            AND candidate.mutation_id IS NEW.turn_id AND candidate.manifest_generation IS w.candidate_generation
          JOIN platform_session_workspace_versions AS proof ON proof.org_id IS p.org_id AND proof.agent_id IS p.agent_id
            AND proof.session_id IS p.session_id AND proof.workspace_version IS p.workspace_version
          JOIN route_retirements AS r ON r.retirement_id IS binding.retirement_id
          WHERE binding.admin_operation_id IS NEW.turn_id AND w.kind='CAPTURE' AND w.state='SUCCEEDED'
            AND candidate.state='READY' AND NEW.committed_context_digest IS NOT NULL
            AND p.workspace_version IS binding.base_workspace_version+1 AND p.workspace_manifest_id IS candidate.manifest_id
            AND proof.workspace_manifest_id IS candidate.manifest_id AND proof.publication_mutation_id IS NEW.turn_id
            AND p.lifecycle_state='CAPTURING' AND p.current_route_id IS binding.route_id AND p.current_generation IS binding.generation
            AND child.child_kind='DRAIN' AND child.child_authority_id IS r.drain_id
            AND NOT EXISTS (SELECT 1 FROM platform_workspace_capture_recoveries AS recovery WHERE recovery.capture_operation_id IS w.operation_id)))
      )
  )
BEGIN SELECT RAISE(ABORT, 'claim mutation success requires its exact terminal graph'); END`}),
  Object.freeze({type:"trigger" as const,name:"mutations_capture_recovery_fence",table:"mutations",sql:`CREATE TRIGGER mutations_capture_recovery_fence
BEFORE UPDATE ON mutations
WHEN EXISTS (SELECT 1 FROM platform_workspace_capture_recoveries AS recovery
  WHERE recovery.capture_admin_operation_id IS OLD.turn_id)
  AND NOT (OLD.status='RUNNING' AND NEW.status IN ('ABORTED','EXPIRED')
    AND NEW.lease_deadline_at_ms IS OLD.lease_deadline_at_ms
    AND NEW.next_sequence IS OLD.next_sequence)
BEGIN SELECT RAISE(ABORT, 'capture recovery fences the original mutation writer'); END`}),
  Object.freeze({type:"trigger" as const,name:"workspace_operations_capture_recovery_fence",table:"workspace_operations",sql:`CREATE TRIGGER workspace_operations_capture_recovery_fence
BEFORE UPDATE ON workspace_operations
WHEN EXISTS (SELECT 1 FROM platform_workspace_capture_recoveries AS recovery
  WHERE recovery.capture_operation_id IS OLD.operation_id)
  AND NEW.state NOT IN ('ABORTED', 'EXPIRED')
BEGIN SELECT RAISE(ABORT, 'capture recovery fences the original Workspace writer'); END`}),
  Object.freeze({type:"trigger" as const,name:"workspace_candidates_capture_recovery_fence",table:"platform_workspace_manifest_candidates",sql:`CREATE TRIGGER workspace_candidates_capture_recovery_fence
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN EXISTS (SELECT 1 FROM platform_workspace_capture_recoveries AS recovery
  WHERE recovery.capture_operation_id IS OLD.capture_operation_id
    AND (recovery.state='CLAIMED' OR NEW.state IN ('BUILDING', 'READY')))
  AND NEW.state IS NOT 'ORPHANED'
BEGIN SELECT RAISE(ABORT, 'capture recovery fences candidate publication'); END`}),
  Object.freeze({type:"trigger" as const,name:"workspace_operations_claim_purpose_exact",table:"workspace_operations",sql:"CREATE TRIGGER workspace_operations_claim_purpose_exact BEFORE INSERT ON workspace_operations\nWHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.mutation_id AND scope_claim_id IS NOT NULL)\nAND NOT EXISTS (\n SELECT 1 FROM mutations AS m JOIN platform_session_execution AS p ON p.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS m.session_id COLLATE BINARY\n WHERE m.turn_id IS NEW.mutation_id AND m.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND m.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND m.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND m.kind='ADMIN' AND m.status='RUNNING'\n   AND p.current_admin_operation_id IS m.turn_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n   AND NEW.principal_kind='SERVICE' AND NEW.principal_id IS m.service_principal_id AND NEW.trace_id IS m.trace_id\n   AND NEW.state='RUNNING' AND NEW.expected_workspace_revision IS m.workspace_base_version AND NEW.expected_manifest_id IS m.workspace_base_manifest_id\n   AND ((NEW.kind='RESTORE' AND m.purpose='RESTORE' AND EXISTS (\n      SELECT 1 FROM platform_claim_restore_mutation_purposes AS binding JOIN prepared_route_startups AS s\n      ON s.org_id COLLATE BINARY IS binding.org_id COLLATE BINARY AND s.agent_id COLLATE BINARY IS binding.agent_id COLLATE BINARY AND s.session_id COLLATE BINARY IS binding.session_id COLLATE BINARY AND s.route_id IS binding.route_id\n      WHERE binding.admin_operation_id IS m.turn_id AND binding.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND binding.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND binding.session_id COLLATE BINARY IS m.session_id COLLATE BINARY AND binding.workspace_operation_id IS NEW.operation_id\n        AND NEW.target_route_id IS binding.route_id AND NEW.route_generation IS binding.generation\n        AND NEW.sandbox_instance_id IS binding.sandbox_instance_id AND NEW.startup_deployment_epoch IS binding.route_deployment_epoch\n        AND binding.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND binding.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND binding.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND NEW.scope_kind='FLEET' AND NEW.batch_kind='FLEET'\n        AND NEW.scope_id IS s.scope_id AND NEW.scope_epoch IS s.scope_epoch AND NEW.batch_id IS s.batch_id\n        AND NEW.batch_member_ordinal IS s.batch_member_ordinal AND s.phase='INTENDED'\n        AND NEW.restore_destination_root IS s.workspace_mount_source AND NEW.restore_staging_root IS NOT NEW.restore_destination_root))\n     OR (NEW.kind='CAPTURE' AND m.purpose='WORKSPACE_CAPTURE' AND EXISTS (\n      SELECT 1 FROM platform_claim_workspace_capture_mutation_purposes AS binding JOIN route_retirements AS r\n      ON r.org_id COLLATE BINARY IS binding.org_id COLLATE BINARY AND r.agent_id COLLATE BINARY IS binding.agent_id COLLATE BINARY AND r.session_id COLLATE BINARY IS binding.session_id COLLATE BINARY AND r.retirement_id IS binding.retirement_id\n      WHERE binding.admin_operation_id IS m.turn_id AND binding.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND binding.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND binding.session_id COLLATE BINARY IS m.session_id COLLATE BINARY AND binding.workspace_operation_id IS NEW.operation_id\n        AND NEW.retirement_id IS binding.retirement_id AND r.state='FROZEN')))\n)\nBEGIN SELECT RAISE(ABORT, 'claim Workspace birth does not match its typed parent'); END"}),
  Object.freeze({type:"trigger" as const,name:"web_session_bindings_b1_genesis_authority_complete",table:"web_session_bindings",sql:`CREATE TRIGGER web_session_bindings_b1_genesis_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1 FROM web_registry_write_operations AS operation
  JOIN platform_sessions AS session
    ON session.org_id = operation.org_id AND session.agent_id = operation.agent_id
      AND session.session_id = operation.session_id
  JOIN platform_session_transcript_versions AS transcript
    ON transcript.org_id = session.org_id AND transcript.agent_id = session.agent_id
      AND transcript.session_id = session.session_id AND transcript.transcript_version = 0
  JOIN platform_session_workspace_versions AS workspace
    ON workspace.org_id = session.org_id AND workspace.agent_id = session.agent_id
      AND workspace.session_id = session.session_id AND workspace.workspace_version = 0
  JOIN platform_session_execution AS execution
    ON execution.org_id = session.org_id AND execution.agent_id = session.agent_id
      AND execution.session_id = session.session_id
  JOIN route_scopes AS scope
    ON scope.org_id = session.org_id AND scope.agent_id = session.agent_id
      AND scope.session_id = session.session_id AND scope.scope_kind = 'SESSION_LAZY'
  JOIN platform_workspace_generation_allocators AS allocator
    ON allocator.org_id = session.org_id AND allocator.agent_id = session.agent_id
      AND allocator.session_id = session.session_id
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id = operation.audit_event_id
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.authorizing_action = 'SESSION_CREATE' AND operation.fact_kind = 'SESSION_BINDING'
    AND session.status = 'ACTIVE'
    AND session.created_by_actor_assertion_id = operation.assertion_id
    AND session.created_by_actor_id = operation.actor_id
    AND session.created_trace_id = operation.trace_id AND session.created_at_ms = operation.committed_at_ms
    AND session.created_config_version = operation.config_version
    AND session.created_configuration_digest = operation.configuration_digest
    AND session.created_resolved_bundle_digest = operation.resolved_bundle_digest
    AND transcript.committed_transcript_head IS NULL AND transcript.publication_mutation_id IS NULL
    AND workspace.workspace_manifest_id IS NULL AND workspace.workspace_state = 'ABSENT'
    AND workspace.publication_mutation_id IS NULL
    AND execution.lifecycle_state = 'NEW' AND execution.admission_state = 'OPEN'
    AND execution.prepared_route_id IS NULL AND execution.current_route_id IS NULL
    AND execution.current_generation IS NULL AND execution.next_generation = 1
    AND execution.last_lifecycle_reconciliation_id IS NULL
    AND execution.current_turn_id IS NULL AND execution.current_admin_operation_id IS NULL
    AND execution.committed_transcript_head IS NULL AND execution.transcript_version = 0
    AND execution.workspace_manifest_id IS NULL AND execution.workspace_version = 0
    AND execution.cwd = '/workspace' AND execution.agent_env_json = '{}' AND execution.row_version = 0
    AND typeof(execution.updated_at_ms) = 'integer' AND execution.updated_at_ms >= 0
    AND scope.scope_id = 'session-lazy:' || hex(CAST(session.org_id AS BLOB)) || ':' ||
      hex(CAST(session.agent_id AS BLOB)) || ':' || hex(CAST(session.session_id AS BLOB))
    AND scope.state = 'IDLE' AND scope.epoch = 0 AND scope.current_batch_id IS NULL
    AND scope.next_command_claim_epoch = 1
    AND scope.created_at_ms = operation.committed_at_ms AND scope.updated_at_ms = scope.created_at_ms
    AND allocator.next_manifest_generation = 1 AND allocator.created_at_ms = operation.committed_at_ms
    AND audit.audit_action = 'SESSION_CREATED' AND audit.write_operation_id = operation.operation_id
    AND audit.org_id = session.org_id AND audit.agent_id = session.agent_id AND audit.session_id = session.session_id
    AND audit.application_id = operation.application_id AND audit.installation_id = operation.installation_id
    AND audit.conversation_id = operation.conversation_id
    AND audit.actor_assertion_id = session.created_by_actor_assertion_id AND audit.actor_id = session.created_by_actor_id
    AND audit.trace_id = session.created_trace_id AND audit.created_at_ms = operation.committed_at_ms
    AND audit.executor_service_principal_id = operation.executor_service_principal_id
    AND audit.config_version = session.created_config_version
    AND audit.configuration_digest = session.created_configuration_digest
    AND audit.resolved_bundle_digest = session.created_resolved_bundle_digest
)
BEGIN SELECT RAISE(ABORT, 'B1 genesis authority graph is incomplete'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_prepared_route_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_prepared_route_exact
BEFORE UPDATE ON platform_session_execution
WHEN NEW.prepared_route_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM route_generations AS g
  WHERE g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id AND g.session_id IS NEW.session_id
    AND g.route_id IS NEW.prepared_route_id AND g.state IS 'PREPARED' AND g.generation < NEW.next_generation
)
BEGIN SELECT RAISE(ABORT, 'prepared pointer requires its allocated PREPARED route'); END`}),
  Object.freeze({type:"trigger" as const,name:"platform_session_execution_current_route_exact",table:"platform_session_execution",sql:`CREATE TRIGGER platform_session_execution_current_route_exact
BEFORE UPDATE ON platform_session_execution
WHEN NEW.current_route_id IS NOT NULL AND NOT EXISTS (
  SELECT 1 FROM route_generations AS g
  WHERE g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id AND g.session_id IS NEW.session_id
    AND g.route_id IS NEW.current_route_id AND g.generation IS NEW.current_generation
    AND (g.state IS 'ACTIVE' OR (g.state IS 'DRAINING'
      AND NEW.current_route_id IS OLD.current_route_id AND NEW.current_generation IS OLD.current_generation))
)
BEGIN SELECT RAISE(ABORT, 'current pointer requires its live exact route'); END`}),
  Object.freeze({type:"trigger" as const,name:"route_generations_selected_state",table:"route_generations",sql:`CREATE TRIGGER route_generations_selected_state
BEFORE UPDATE ON route_generations
WHEN EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND ((p.current_route_id IS NEW.route_id AND NEW.state NOT IN ('ACTIVE', 'DRAINING'))
      OR (p.prepared_route_id IS NEW.route_id AND NEW.state NOT IN ('PREPARED', 'ACTIVE')))
)
BEGIN SELECT RAISE(ABORT, 'selected route cannot lose its live state'); END`}),
]);

export const SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT: PublicationFragment = Object.freeze({
  name:"session-authority-v12-cross-guards",
  install(sql:PublicationMutationSql):void {
    for(const object of SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS)sql.execute(object.sql);
  },
});
