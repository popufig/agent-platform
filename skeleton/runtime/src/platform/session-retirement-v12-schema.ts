/**
 * Isolated Stage-4 retirement/drain full declaration draft.
 * Claim/rotate guards retain their original sole owners. Full current-owner, exact-set and reverse
 * closure remain coupled-annex work. No capture, freeze, remove or compute-loss operation is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionRetirementSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionRetirementSchemaObjectV12["type"], name: string, table: string, sql: string): SessionRetirementSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_RETIREMENT_V12_SCHEMA_OBJECTS: readonly SessionRetirementSchemaObjectV12[] = Object.freeze([
  // Decision #67 draft: exact admission, freeze and capture entry. Remaining phases still require their full graph.
  object("table", "platform_session_route_retirements", "platform_session_route_retirements", `CREATE TABLE platform_session_route_retirements (
  retirement_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(retirement_id AS BLOB))=36 AND retirement_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  capture_admin_operation_id TEXT COLLATE BINARY NOT NULL,
  capture_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(capture_operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(capture_operation_id,char(0))=0),
  capture_purpose TEXT COLLATE BINARY NOT NULL CHECK (capture_purpose IN ('HIBERNATE','ROUTE_REPLACE','ROUTE_RETIRE')),
  created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch>=1),
  source_row_version INTEGER NOT NULL CHECK (source_row_version>=1),
  source_previous_reconciliation_id TEXT COLLATE BINARY,
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation>=1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch>=1),
  config_version INTEGER NOT NULL CHECK (config_version>=1),
  configuration_digest TEXT COLLATE BINARY NOT NULL,
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind='SESSION_LAZY'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch>=1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('SESSION_LAZY','FAILED_RECOVERY','SESSION_ADMIN')),
  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),
  base_workspace_manifest_id TEXT COLLATE BINARY,
  base_transcript_version INTEGER NOT NULL CHECK (base_transcript_version>=0),
  base_transcript_head TEXT COLLATE BINARY,
  source_cwd TEXT COLLATE BINARY NOT NULL,
  source_agent_env_json TEXT COLLATE BINARY NOT NULL,
  source_context_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_context_digest AS BLOB))=64 AND instr(source_context_digest,char(0))=0 AND source_context_digest NOT GLOB '*[^0-9a-f]*'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id,char(0))=0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB))=64 AND instr(immutable_input_digest,char(0))=0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),
  frozen_container_id TEXT COLLATE BINARY CHECK (frozen_container_id IS NULL OR (length(CAST(frozen_container_id AS BLOB))=64 AND instr(frozen_container_id,char(0))=0 AND frozen_container_id NOT GLOB '*[^0-9a-f]*')),
  frozen_workspace_root TEXT COLLATE BINARY CHECK (frozen_workspace_root IS NULL OR (length(CAST(frozen_workspace_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(frozen_workspace_root,char(0))=0)),
  frozen_base_image_digest TEXT COLLATE BINARY CHECK (frozen_base_image_digest IS NULL OR (length(CAST(frozen_base_image_digest AS BLOB))=64 AND instr(frozen_base_image_digest,char(0))=0 AND frozen_base_image_digest NOT GLOB '*[^0-9a-f]*')),
  frozen_running INTEGER CHECK (frozen_running IS NULL OR frozen_running=1),
  frozen_paused INTEGER CHECK (frozen_paused IS NULL OR frozen_paused=1),
  freeze_observed_at_ms INTEGER CHECK (freeze_observed_at_ms IS NULL OR freeze_observed_at_ms>=created_at_ms),
  freeze_binding_digest TEXT COLLATE BINARY CHECK (freeze_binding_digest IS NULL OR (length(CAST(freeze_binding_digest AS BLOB))=64 AND instr(freeze_binding_digest,char(0))=0 AND freeze_binding_digest NOT GLOB '*[^0-9a-f]*')),
  captured_workspace_version INTEGER CHECK (captured_workspace_version IS NULL OR captured_workspace_version>=1),
  captured_manifest_id TEXT COLLATE BINARY,
  captured_at_ms INTEGER CHECK (captured_at_ms IS NULL OR captured_at_ms>=freeze_observed_at_ms),
  residue_cleaned_at_ms INTEGER CHECK (residue_cleaned_at_ms IS NULL OR residue_cleaned_at_ms>=compute_absent_at_ms),
  residue_binding_digest TEXT COLLATE BINARY CHECK (residue_binding_digest IS NULL OR (length(CAST(residue_binding_digest AS BLOB))=64 AND instr(residue_binding_digest,char(0))=0 AND residue_binding_digest NOT GLOB '*[^0-9a-f]*')),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms>=residue_cleaned_at_ms),
  removed_container_id TEXT COLLATE BINARY,
  compute_absent_at_ms INTEGER CHECK (compute_absent_at_ms IS NULL OR compute_absent_at_ms>=terminal_intended_at_ms),
  removal_binding_digest TEXT COLLATE BINARY CHECK (removal_binding_digest IS NULL OR (length(CAST(removal_binding_digest AS BLOB))=64 AND instr(removal_binding_digest,char(0))=0 AND removal_binding_digest NOT GLOB '*[^0-9a-f]*')),
  terminal_admin_operation_id TEXT COLLATE BINARY,
  terminal_deployment_epoch INTEGER CHECK (terminal_deployment_epoch IS NULL OR terminal_deployment_epoch>=1),
  terminal_source_row_version INTEGER CHECK (terminal_source_row_version IS NULL OR terminal_source_row_version>=1),
  terminal_service_principal_id TEXT COLLATE BINARY,
  terminal_trace_id TEXT COLLATE BINARY CHECK (terminal_trace_id IS NULL OR (length(CAST(terminal_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(terminal_trace_id,char(0))=0)),
  terminal_input_digest TEXT COLLATE BINARY CHECK (terminal_input_digest IS NULL OR (length(CAST(terminal_input_digest AS BLOB))=64 AND instr(terminal_input_digest,char(0))=0 AND terminal_input_digest NOT GLOB '*[^0-9a-f]*')),
  terminal_intended_at_ms INTEGER CHECK (terminal_intended_at_ms IS NULL OR terminal_intended_at_ms>=created_at_ms),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('INTENDED','FROZEN','CAPTURING','CAPTURED','COMPUTE_LOST','REMOVING','REMOVED','COMPLETED','RECOVERY_REQUIRED','RECOVERING','RETURNED_SOURCE')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms>=0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms>=created_at_ms),
  recovery_epoch INTEGER NOT NULL DEFAULT 0 CHECK (recovery_epoch>=0),
  selected_recovery_id TEXT COLLATE BINARY,
  recovery_source_state TEXT COLLATE BINARY CHECK (recovery_source_state IS NULL OR recovery_source_state IN ('INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED')),
  required_completed_recovery_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('COMPLETED','RETURNED_SOURCE') THEN selected_recovery_id END) VIRTUAL,
  required_active_recovery_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='RECOVERING' THEN selected_recovery_id END) VIRTUAL,
  required_initial_admin_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('INTENDED','FROZEN','CAPTURING') THEN capture_admin_operation_id END) VIRTUAL,
  required_route_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='RECOVERING' THEN CASE WHEN recovery_source_state='INTENDED' THEN 'ACTIVE' ELSE 'DRAINING' END WHEN state='COMPLETED' THEN 'RETIRED' WHEN state='INTENDED' THEN 'ACTIVE' WHEN state IN ('FROZEN','CAPTURING','CAPTURED','REMOVING','REMOVED') THEN 'DRAINING' END) VIRTUAL,
  required_lifecycle_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='RECOVERING' THEN CASE WHEN recovery_source_state IN ('INTENDED','FROZEN') THEN 'HOT' ELSE 'CAPTURING' END WHEN state IN ('INTENDED','FROZEN') THEN 'HOT' WHEN state IN ('CAPTURING','CAPTURED','REMOVING','REMOVED') THEN 'CAPTURING' END) VIRTUAL,
  required_current_route_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('INTENDED','FROZEN','CAPTURING','CAPTURED','REMOVING','REMOVED','RECOVERING') THEN route_id END) VIRTUAL,
  required_capture_operation_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('CAPTURING','CAPTURED','REMOVING','REMOVED') THEN capture_operation_id END) VIRTUAL,
  required_capture_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='CAPTURING' THEN 'RUNNING' WHEN state IN ('CAPTURED','REMOVING','REMOVED') THEN 'SUCCEEDED' END) VIRTUAL,
  required_live_batch_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state NOT IN ('COMPLETED','RETURNED_SOURCE') THEN batch_id END) VIRTUAL,
  required_terminal_admin_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('REMOVING','REMOVED') THEN terminal_admin_operation_id END) VIRTUAL,
  required_terminal_status TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('REMOVING','REMOVED') THEN 'RUNNING' WHEN state='COMPLETED' AND selected_recovery_id IS NULL THEN 'COMMITTED' END) VIRTUAL,
  required_retired_batch_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='COMPLETED' THEN 'RETIRED' END) VIRTUAL,
  UNIQUE (retirement_id,recovery_epoch,selected_recovery_id),
  UNIQUE (selected_recovery_id),
  FOREIGN KEY (retirement_id,recovery_epoch,selected_recovery_id)
    REFERENCES platform_session_route_retirement_recoveries(retirement_id,recovery_epoch,recovery_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (required_completed_recovery_id) REFERENCES platform_session_route_retirement_recoveries(completed_recovery_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (required_active_recovery_id) REFERENCES platform_session_route_retirement_recoveries(active_recovery_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((recovery_epoch=0 AND selected_recovery_id IS NULL AND recovery_source_state IS NULL)
    OR (recovery_epoch>0 AND selected_recovery_id IS NOT NULL AND recovery_source_state IS NOT NULL)),
  CHECK (state NOT IN ('RECOVERING','RETURNED_SOURCE') OR selected_recovery_id IS NOT NULL),
  CHECK (selected_recovery_id IS NULL OR state IN ('RECOVERING','RETURNED_SOURCE','COMPLETED')),
  FOREIGN KEY (batch_id,required_retired_batch_state) REFERENCES route_batches(batch_id,state) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((state='COMPLETED' AND selected_recovery_id IS NULL AND residue_cleaned_at_ms IS NOT NULL AND residue_binding_digest IS NOT NULL AND completed_at_ms IS NOT NULL)
    OR ((state<>'COMPLETED' OR selected_recovery_id IS NOT NULL) AND residue_cleaned_at_ms IS NULL AND residue_binding_digest IS NULL AND completed_at_ms IS NULL)),
  CHECK ((removed_container_id IS NULL AND compute_absent_at_ms IS NULL AND removal_binding_digest IS NULL)
    OR (removed_container_id IS NOT NULL AND compute_absent_at_ms IS NOT NULL AND removal_binding_digest IS NOT NULL
      AND removed_container_id IS frozen_container_id)),
  CHECK (state NOT IN ('REMOVED','COMPLETED') OR selected_recovery_id IS NOT NULL OR removed_container_id IS NOT NULL),
  CHECK (state NOT IN ('INTENDED','FROZEN','CAPTURING','CAPTURED','REMOVING') OR removed_container_id IS NULL),
  CHECK ((terminal_admin_operation_id IS NULL AND terminal_deployment_epoch IS NULL AND terminal_source_row_version IS NULL
      AND terminal_service_principal_id IS NULL AND terminal_trace_id IS NULL AND terminal_input_digest IS NULL AND terminal_intended_at_ms IS NULL)
    OR (terminal_admin_operation_id IS NOT NULL AND terminal_deployment_epoch IS NOT NULL AND terminal_source_row_version IS NOT NULL
      AND terminal_service_principal_id IS NOT NULL AND terminal_trace_id IS NOT NULL AND terminal_input_digest IS NOT NULL AND terminal_intended_at_ms IS NOT NULL)),
  CHECK (state NOT IN ('INTENDED','FROZEN','CAPTURING','CAPTURED') OR terminal_admin_operation_id IS NULL),
  CHECK (state NOT IN ('REMOVING','REMOVED','COMPLETED') OR selected_recovery_id IS NOT NULL OR terminal_admin_operation_id IS NOT NULL),
  CHECK (terminal_admin_operation_id IS NULL OR terminal_admin_operation_id IS NOT capture_admin_operation_id),
  FOREIGN KEY (org_id,agent_id,session_id,terminal_admin_operation_id)
    REFERENCES platform_ordinary_admin_mutation_purposes(org_id,agent_id,session_id,admin_operation_id),
  FOREIGN KEY (org_id,agent_id,session_id,terminal_admin_operation_id)
    REFERENCES mutations(org_id,agent_id,session_id,turn_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (terminal_admin_operation_id,required_terminal_status) REFERENCES mutations(turn_id,status) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,required_terminal_admin_id)
    REFERENCES platform_session_execution(org_id,agent_id,session_id,current_admin_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (terminal_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK ((frozen_container_id IS NULL AND frozen_workspace_root IS NULL AND frozen_base_image_digest IS NULL AND frozen_running IS NULL AND frozen_paused IS NULL AND freeze_observed_at_ms IS NULL AND freeze_binding_digest IS NULL)
    OR (frozen_container_id IS NOT NULL AND frozen_workspace_root IS NOT NULL AND frozen_base_image_digest IS NOT NULL AND frozen_running IS NOT NULL AND frozen_paused IS NOT NULL AND freeze_observed_at_ms IS NOT NULL AND freeze_binding_digest IS NOT NULL)),
  CHECK (state<>'INTENDED' OR frozen_container_id IS NULL),
  CHECK (state NOT IN ('FROZEN','CAPTURING','CAPTURED','REMOVING','REMOVED') OR frozen_container_id IS NOT NULL),
  CHECK (state<>'COMPLETED' OR selected_recovery_id IS NOT NULL OR frozen_container_id IS NOT NULL),
  CHECK ((captured_workspace_version IS NULL AND captured_manifest_id IS NULL AND captured_at_ms IS NULL)
    OR (captured_workspace_version IS NOT NULL AND captured_manifest_id IS NOT NULL AND captured_at_ms IS NOT NULL)),
  CHECK (state<>'CAPTURED' OR captured_workspace_version IS NOT NULL),
  CHECK (state NOT IN ('INTENDED','FROZEN','CAPTURING') OR captured_workspace_version IS NULL),
  FOREIGN KEY (org_id,agent_id,session_id,captured_workspace_version,captured_manifest_id)
    REFERENCES platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version,workspace_manifest_id),
  FOREIGN KEY (route_id,required_route_state) REFERENCES route_generations(route_id,state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,required_lifecycle_state) REFERENCES platform_session_execution(org_id,agent_id,session_id,lifecycle_state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,required_current_route_id) REFERENCES platform_session_execution(org_id,agent_id,session_id,current_route_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,required_capture_operation_id,capture_admin_operation_id)
    REFERENCES workspace_operations(org_id,agent_id,session_id,operation_id,mutation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (required_capture_operation_id,required_capture_state)
    REFERENCES workspace_operations(operation_id,state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (required_live_batch_id) REFERENCES route_batches(published_batch_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (scope_id,scope_epoch,required_live_batch_id)
    REFERENCES route_scopes(scope_id,epoch,published_batch_id) DEFERRABLE INITIALLY DEFERRED,
  PRIMARY KEY (retirement_id),
  UNIQUE (org_id,agent_id,session_id,retirement_id),
  UNIQUE (capture_admin_operation_id),
  UNIQUE (capture_operation_id),
  UNIQUE (terminal_admin_operation_id),
  FOREIGN KEY (org_id,agent_id,session_id,capture_admin_operation_id)
    REFERENCES platform_ordinary_admin_mutation_purposes(org_id,agent_id,session_id,admin_operation_id),
  FOREIGN KEY (org_id,agent_id,session_id,capture_admin_operation_id)
    REFERENCES mutations(org_id,agent_id,session_id,turn_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,required_initial_admin_id)
    REFERENCES mutations(org_id,agent_id,session_id,running_admin_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,required_initial_admin_id)
    REFERENCES platform_session_execution(org_id,agent_id,session_id,current_admin_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,route_id,generation,sandbox_instance_id,route_deployment_epoch,config_version,configuration_digest,resolved_bundle_digest)
    REFERENCES route_generations(org_id,agent_id,session_id,route_id,generation,sandbox_instance_id,deployment_epoch,config_version,configuration_digest,resolved_bundle_digest),
  FOREIGN KEY (scope_id,scope_kind,org_id,agent_id,session_id)
    REFERENCES route_scopes(scope_id,scope_kind,org_id,agent_id,session_id),
  FOREIGN KEY (scope_id,scope_kind,scope_epoch,batch_id)
    REFERENCES route_batches(scope_id,scope_kind,scope_epoch,batch_id),
  FOREIGN KEY (org_id,agent_id,session_id,base_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version),
  FOREIGN KEY (org_id,agent_id,session_id,base_transcript_version)
    REFERENCES platform_session_transcript_versions(org_id,agent_id,session_id,transcript_version),
  FOREIGN KEY (org_id,agent_id,session_id,source_previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id,agent_id,session_id,reconciliation_id),
  FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT, WITHOUT ROWID`),
  object("index", "one_live_session_route_retirement", "platform_session_route_retirements", `CREATE UNIQUE INDEX one_live_session_route_retirement
ON platform_session_route_retirements(org_id,agent_id,session_id)
WHERE state NOT IN ('COMPLETED','RETURNED_SOURCE')`),
  object("trigger", "session_route_retirement_birth_exact", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_birth_exact
BEFORE INSERT ON platform_session_route_retirements
WHEN NEW.state IS NOT 'INTENDED' OR NEW.recovery_epoch IS NOT 0 OR NEW.selected_recovery_id IS NOT NULL OR NEW.recovery_source_state IS NOT NULL OR NEW.created_at_ms IS NOT NEW.updated_at_ms
 OR NEW.created_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
 OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.capture_admin_operation_id)
 OR EXISTS (SELECT 1 FROM workspace_operations WHERE operation_id IS NEW.capture_operation_id)
 OR EXISTS (SELECT 1 FROM platform_session_route_retirements old WHERE old.retirement_id IS NEW.retirement_id
   OR old.capture_admin_operation_id IS NEW.capture_admin_operation_id
   OR old.capture_operation_id IS NEW.capture_operation_id
   OR (old.org_id IS NEW.org_id AND old.agent_id IS NEW.agent_id AND old.session_id IS NEW.session_id
     AND old.state NOT IN ('COMPLETED','RETURNED_SOURCE')))
 OR NOT EXISTS (
   SELECT 1 FROM platform_session_execution p
   JOIN platform_sessions product ON product.org_id IS p.org_id AND product.agent_id IS p.agent_id AND product.session_id IS p.session_id
   JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
   JOIN platform_authority_state a ON a.singleton=1
   JOIN platform_ordinary_admin_mutation_purposes purpose ON purpose.org_id IS p.org_id AND purpose.agent_id IS p.agent_id
     AND purpose.session_id IS p.session_id AND purpose.admin_operation_id IS NEW.capture_admin_operation_id
   JOIN route_generations g ON g.org_id IS p.org_id AND g.agent_id IS p.agent_id AND g.session_id IS p.session_id
     AND g.route_id IS p.current_route_id AND g.generation IS p.current_generation
   JOIN route_scopes scope ON scope.scope_id IS g.scope_id
   JOIN route_batches batch ON batch.batch_id IS g.batch_id
   WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
     AND product.status='ACTIVE' AND agent.status='ACTIVE' AND a.deployment_epoch IS NEW.created_deployment_epoch
     AND p.lifecycle_state='HOT' AND p.admission_state='DRAINING' AND p.current_turn_id IS NULL
     AND p.current_admin_operation_id IS NEW.capture_admin_operation_id AND p.prepared_route_id IS NULL
     AND p.row_version IS NEW.source_row_version AND p.last_lifecycle_reconciliation_id IS NEW.source_previous_reconciliation_id
     AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id
     AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head
     AND p.cwd IS NEW.source_cwd AND p.agent_env_json IS NEW.source_agent_env_json
     AND purpose.purpose IS NEW.capture_purpose AND purpose.admission_deployment_epoch IS NEW.created_deployment_epoch
     AND purpose.expected_lifecycle_state='HOT' AND purpose.expected_row_version IS NEW.source_row_version
     AND purpose.expected_previous_reconciliation_id IS NEW.source_previous_reconciliation_id
     AND purpose.route_id IS NEW.route_id AND purpose.generation IS NEW.generation
     AND purpose.sandbox_instance_id IS NEW.sandbox_instance_id AND purpose.route_deployment_epoch IS NEW.route_deployment_epoch
     AND purpose.config_version IS NEW.config_version AND purpose.configuration_digest IS NEW.configuration_digest
     AND purpose.resolved_bundle_digest IS NEW.resolved_bundle_digest
     AND (NEW.capture_purpose<>'ROUTE_REPLACE' OR (purpose.target_config_version IS NOT NULL
       AND purpose.target_configuration_digest IS NOT NULL AND purpose.target_resolved_bundle_digest IS NOT NULL))
     AND g.route_id IS NEW.route_id AND g.generation IS NEW.generation AND g.sandbox_instance_id IS NEW.sandbox_instance_id
     AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.config_version IS NEW.config_version
     AND g.configuration_digest IS NEW.configuration_digest AND g.resolved_bundle_digest IS NEW.resolved_bundle_digest
     AND g.scope_kind='SESSION_LAZY' AND g.scope_kind IS NEW.scope_kind AND g.scope_id IS NEW.scope_id
     AND g.scope_epoch IS NEW.scope_epoch AND g.batch_id IS NEW.batch_id AND g.batch_kind IS NEW.batch_kind AND g.state='ACTIVE'
     AND scope.scope_kind='SESSION_LAZY' AND scope.state='ACTIVE' AND scope.epoch IS NEW.scope_epoch AND scope.current_batch_id IS NEW.batch_id
     AND batch.scope_id IS NEW.scope_id AND batch.scope_epoch IS NEW.scope_epoch AND batch.scope_kind='SESSION_LAZY'
     AND batch.batch_kind IS NEW.batch_kind AND batch.state='ACTIVE' AND batch.declared_member_count=1
 )
BEGIN SELECT RAISE(ABORT,'Session-local retirement birth requires its exact pending ordinary owner and local source'); END`),
  object("trigger", "session_route_retirement_transition_closed", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_transition_closed
BEFORE UPDATE ON platform_session_route_retirements
WHEN NEW.retirement_id IS NOT OLD.retirement_id
 OR NEW.org_id IS NOT OLD.org_id
 OR NEW.agent_id IS NOT OLD.agent_id
 OR NEW.session_id IS NOT OLD.session_id
 OR NEW.capture_admin_operation_id IS NOT OLD.capture_admin_operation_id
 OR NEW.capture_operation_id IS NOT OLD.capture_operation_id
 OR NEW.capture_purpose IS NOT OLD.capture_purpose
 OR NEW.created_deployment_epoch IS NOT OLD.created_deployment_epoch
 OR NEW.source_row_version IS NOT OLD.source_row_version
 OR NEW.source_previous_reconciliation_id IS NOT OLD.source_previous_reconciliation_id
 OR NEW.route_id IS NOT OLD.route_id
 OR NEW.generation IS NOT OLD.generation
 OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
 OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
 OR NEW.config_version IS NOT OLD.config_version
 OR NEW.configuration_digest IS NOT OLD.configuration_digest
 OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
 OR NEW.scope_kind IS NOT OLD.scope_kind
 OR NEW.scope_id IS NOT OLD.scope_id
 OR NEW.scope_epoch IS NOT OLD.scope_epoch
 OR NEW.batch_id IS NOT OLD.batch_id
 OR NEW.batch_kind IS NOT OLD.batch_kind
 OR NEW.base_workspace_version IS NOT OLD.base_workspace_version
 OR NEW.base_workspace_manifest_id IS NOT OLD.base_workspace_manifest_id
 OR NEW.base_transcript_version IS NOT OLD.base_transcript_version
 OR NEW.base_transcript_head IS NOT OLD.base_transcript_head
 OR NEW.source_cwd IS NOT OLD.source_cwd
 OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json
 OR NEW.source_context_digest IS NOT OLD.source_context_digest
 OR NEW.service_principal_id IS NOT OLD.service_principal_id
 OR NEW.trace_id IS NOT OLD.trace_id
 OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
 OR NEW.created_at_ms IS NOT OLD.created_at_ms
 OR (NEW.state<>'RECOVERING' AND (NEW.recovery_epoch IS NOT OLD.recovery_epoch OR NEW.selected_recovery_id IS NOT OLD.selected_recovery_id
   OR NEW.recovery_source_state IS NOT OLD.recovery_source_state))
 OR (NEW.state='RECOVERING' AND (OLD.recovery_epoch>=9223372036854775807 OR NEW.recovery_epoch IS NOT OLD.recovery_epoch+1
   OR NEW.selected_recovery_id IS OLD.selected_recovery_id
   OR NEW.recovery_source_state IS NOT CASE WHEN OLD.state='RECOVERING' THEN OLD.recovery_source_state ELSE OLD.state END))
 OR (NEW.state<>'FROZEN' AND OLD.frozen_container_id IS NULL AND NEW.frozen_container_id IS NOT NULL)
 OR (NEW.state<>'CAPTURED' AND OLD.captured_workspace_version IS NULL AND NEW.captured_workspace_version IS NOT NULL)
 OR (NEW.state<>'REMOVING' AND OLD.terminal_admin_operation_id IS NULL AND NEW.terminal_admin_operation_id IS NOT NULL)
 OR (NEW.state<>'REMOVED' AND OLD.removed_container_id IS NULL AND NEW.removed_container_id IS NOT NULL)
 OR (OLD.removed_container_id IS NOT NULL AND (NEW.removed_container_id IS NOT OLD.removed_container_id
   OR NEW.compute_absent_at_ms IS NOT OLD.compute_absent_at_ms OR NEW.removal_binding_digest IS NOT OLD.removal_binding_digest))
 OR (OLD.terminal_admin_operation_id IS NOT NULL AND (NEW.terminal_admin_operation_id IS NOT OLD.terminal_admin_operation_id
   OR NEW.terminal_deployment_epoch IS NOT OLD.terminal_deployment_epoch
   OR NEW.terminal_source_row_version IS NOT OLD.terminal_source_row_version
   OR NEW.terminal_service_principal_id IS NOT OLD.terminal_service_principal_id
   OR NEW.terminal_trace_id IS NOT OLD.terminal_trace_id
   OR NEW.terminal_input_digest IS NOT OLD.terminal_input_digest
   OR NEW.terminal_intended_at_ms IS NOT OLD.terminal_intended_at_ms))
 OR (NEW.terminal_admin_operation_id IS NOT NULL AND EXISTS (SELECT 1 FROM platform_session_route_retirements other
   WHERE other.retirement_id IS NOT OLD.retirement_id AND (other.terminal_admin_operation_id IS NEW.terminal_admin_operation_id
     OR other.capture_admin_operation_id IS NEW.terminal_admin_operation_id)))
 OR NOT ((OLD.state='INTENDED' AND NEW.state='FROZEN') OR (OLD.state='FROZEN' AND NEW.state='CAPTURING') OR (OLD.state='CAPTURING' AND NEW.state='CAPTURED') OR (OLD.state='CAPTURED' AND NEW.state='REMOVING') OR (OLD.state='REMOVING' AND NEW.state='REMOVED') OR (OLD.state='REMOVED' AND NEW.state='COMPLETED')
   OR (OLD.state IN ('INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED','RECOVERING') AND NEW.state='RECOVERING')
   OR (OLD.state='RECOVERING' AND NEW.state IN ('RETURNED_SOURCE','COMPLETED')))
 OR (OLD.frozen_container_id IS NOT NULL AND (NEW.frozen_container_id IS NOT OLD.frozen_container_id
   OR NEW.frozen_workspace_root IS NOT OLD.frozen_workspace_root OR NEW.frozen_base_image_digest IS NOT OLD.frozen_base_image_digest
   OR NEW.frozen_running IS NOT OLD.frozen_running OR NEW.frozen_paused IS NOT OLD.frozen_paused
   OR NEW.freeze_observed_at_ms IS NOT OLD.freeze_observed_at_ms OR NEW.freeze_binding_digest IS NOT OLD.freeze_binding_digest
   OR (OLD.state='FROZEN' AND EXISTS (SELECT 1 FROM workspace_operations WHERE operation_id IS NEW.capture_operation_id OR mutation_id IS NEW.capture_admin_operation_id))))
 OR (OLD.captured_workspace_version IS NOT NULL AND (NEW.captured_workspace_version IS NOT OLD.captured_workspace_version
   OR NEW.captured_manifest_id IS NOT OLD.captured_manifest_id OR NEW.captured_at_ms IS NOT OLD.captured_at_ms))
 OR (NEW.state='CAPTURED' AND (NEW.captured_at_ms IS NOT NEW.updated_at_ms OR NOT EXISTS (
   SELECT 1 FROM platform_session_workspace_versions proof
   JOIN platform_workspace_manifest_candidates candidate ON candidate.org_id IS proof.org_id AND candidate.agent_id IS proof.agent_id
     AND candidate.session_id IS proof.session_id AND candidate.manifest_id IS proof.workspace_manifest_id
   JOIN workspace_operations w ON w.org_id IS candidate.org_id AND w.agent_id IS candidate.agent_id AND w.session_id IS candidate.session_id
     AND w.operation_id IS candidate.capture_operation_id AND w.mutation_id IS candidate.mutation_id
   WHERE proof.org_id IS OLD.org_id AND proof.agent_id IS OLD.agent_id AND proof.session_id IS OLD.session_id
     AND OLD.base_workspace_version<9223372036854775807 AND proof.workspace_version IS OLD.base_workspace_version+1
     AND proof.workspace_version IS NEW.captured_workspace_version AND proof.workspace_manifest_id IS NEW.captured_manifest_id
     AND proof.workspace_state='PRESENT' AND proof.publication_mutation_id IS OLD.capture_admin_operation_id
     AND candidate.state='READY' AND candidate.mutation_id IS OLD.capture_admin_operation_id
     AND candidate.base_workspace_version IS OLD.base_workspace_version AND candidate.base_manifest_id IS OLD.base_workspace_manifest_id
     AND candidate.base_image_digest IS OLD.frozen_base_image_digest AND candidate.manifest_generation IS w.candidate_generation
     AND w.operation_id IS OLD.capture_operation_id AND w.kind='CAPTURE' AND w.state='SUCCEEDED'
 )))
 OR NEW.updated_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
 OR NEW.updated_at_ms<OLD.updated_at_ms OR (OLD.state='INTENDED' AND NEW.state='FROZEN' AND NEW.freeze_observed_at_ms IS NOT NEW.updated_at_ms)
 OR (NEW.state IN ('FROZEN','CAPTURING','CAPTURED') AND NOT EXISTS (
   SELECT 1 FROM platform_session_execution p
   JOIN mutations m ON m.org_id IS p.org_id AND m.agent_id IS p.agent_id AND m.session_id IS p.session_id
     AND m.turn_id IS p.current_admin_operation_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN platform_sessions product ON product.org_id IS p.org_id AND product.agent_id IS p.agent_id AND product.session_id IS p.session_id
   JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
   JOIN route_generations g ON g.route_id IS p.current_route_id AND g.generation IS p.current_generation
   JOIN prepared_route_startups startup ON startup.org_id IS g.org_id AND startup.agent_id IS g.agent_id
     AND startup.session_id IS g.session_id AND startup.route_id IS g.route_id
   JOIN route_scopes scope ON scope.scope_id IS g.scope_id
   JOIN route_batches batch ON batch.batch_id IS g.batch_id
   WHERE p.org_id IS OLD.org_id AND p.agent_id IS OLD.agent_id AND p.session_id IS OLD.session_id
     AND p.lifecycle_state IS CASE WHEN NEW.state='FROZEN' THEN 'HOT' ELSE 'CAPTURING' END
     AND p.admission_state='DRAINING' AND p.current_turn_id IS NULL AND p.prepared_route_id IS NULL
     AND p.row_version IS OLD.source_row_version+CASE WHEN NEW.state='CAPTURING' THEN 1 WHEN NEW.state='CAPTURED' THEN 2 ELSE 0 END
     AND p.last_lifecycle_reconciliation_id IS OLD.source_previous_reconciliation_id
     AND p.workspace_version IS CASE WHEN NEW.state='CAPTURED' THEN NEW.captured_workspace_version ELSE OLD.base_workspace_version END
     AND p.workspace_manifest_id IS CASE WHEN NEW.state='CAPTURED' THEN NEW.captured_manifest_id ELSE OLD.base_workspace_manifest_id END
     AND p.transcript_version IS OLD.base_transcript_version AND p.committed_transcript_head IS OLD.base_transcript_head
     AND p.cwd IS OLD.source_cwd AND p.agent_env_json IS OLD.source_agent_env_json
     AND product.status='ACTIVE' AND agent.status='ACTIVE'
     AND m.turn_id IS OLD.capture_admin_operation_id AND m.kind='ADMIN' AND m.purpose IS OLD.capture_purpose
     AND m.phase='EXCLUSIVE' AND m.status='RUNNING' AND m.scope_claim_id IS NULL
     AND m.admission_deployment_epoch IS OLD.created_deployment_epoch
     AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
     AND g.route_id IS OLD.route_id AND g.state='DRAINING' AND g.scope_kind='SESSION_LAZY'
     AND g.scope_id IS OLD.scope_id AND g.scope_epoch IS OLD.scope_epoch AND g.batch_id IS OLD.batch_id
     AND scope.state='ACTIVE' AND scope.epoch IS OLD.scope_epoch AND scope.current_batch_id IS OLD.batch_id
     AND batch.state='ACTIVE' AND batch.batch_kind IS OLD.batch_kind AND batch.declared_member_count=1
     AND startup.phase='ACTIVE' AND startup.container_id IS NEW.frozen_container_id
     AND startup.workspace_mount_source IS NEW.frozen_workspace_root AND startup.image_digest IS NEW.frozen_base_image_digest
     AND NEW.frozen_running=1 AND NEW.frozen_paused=1
 ))
BEGIN SELECT RAISE(ABORT,'Session-local retirement transitions require their complete phase graph'); END`),
  object("trigger", "session_route_retirement_cleanup_admission_exact", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_cleanup_admission_exact
BEFORE UPDATE ON platform_session_route_retirements
WHEN NEW.state='REMOVING' AND (OLD.state IS NOT 'CAPTURED'
 OR NEW.terminal_intended_at_ms IS NOT NEW.updated_at_ms
 OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.terminal_admin_operation_id)
 OR NOT EXISTS (
   SELECT 1 FROM platform_session_execution p
   JOIN platform_ordinary_admin_mutation_purposes purpose ON purpose.org_id IS p.org_id AND purpose.agent_id IS p.agent_id
     AND purpose.session_id IS p.session_id AND purpose.admin_operation_id IS NEW.terminal_admin_operation_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.terminal_deployment_epoch
   JOIN platform_sessions product ON product.org_id IS p.org_id AND product.agent_id IS p.agent_id AND product.session_id IS p.session_id
   JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
   JOIN route_generations g ON g.route_id IS OLD.route_id
   JOIN route_scopes scope ON scope.scope_id IS OLD.scope_id
   JOIN route_batches batch ON batch.batch_id IS OLD.batch_id
   JOIN mutations publisher ON publisher.turn_id IS OLD.capture_admin_operation_id AND publisher.status='COMMITTED'
   WHERE p.org_id IS OLD.org_id AND p.agent_id IS OLD.agent_id AND p.session_id IS OLD.session_id
     AND p.current_admin_operation_id IS NEW.terminal_admin_operation_id AND p.current_turn_id IS NULL
     AND p.admission_state='DRAINING' AND p.lifecycle_state='CAPTURING' AND p.prepared_route_id IS NULL
     AND p.row_version IS NEW.terminal_source_row_version AND p.last_lifecycle_reconciliation_id IS OLD.source_previous_reconciliation_id
     AND p.current_route_id IS OLD.route_id AND p.current_generation IS OLD.generation
     AND p.workspace_version IS OLD.captured_workspace_version AND p.workspace_manifest_id IS OLD.captured_manifest_id
     AND p.transcript_version IS OLD.base_transcript_version AND p.committed_transcript_head IS OLD.base_transcript_head
     AND p.cwd IS OLD.source_cwd AND p.agent_env_json IS OLD.source_agent_env_json
     AND purpose.purpose='ROUTE_RETIRE' AND purpose.admission_deployment_epoch IS NEW.terminal_deployment_epoch
     AND purpose.expected_lifecycle_state='CAPTURING' AND purpose.expected_row_version IS NEW.terminal_source_row_version
     AND purpose.expected_previous_reconciliation_id IS OLD.source_previous_reconciliation_id
     AND purpose.route_id IS OLD.route_id AND purpose.generation IS OLD.generation
     AND purpose.sandbox_instance_id IS OLD.sandbox_instance_id AND purpose.route_deployment_epoch IS OLD.route_deployment_epoch
     AND purpose.config_version IS OLD.config_version AND purpose.configuration_digest IS OLD.configuration_digest
     AND purpose.resolved_bundle_digest IS OLD.resolved_bundle_digest
     AND product.status='ACTIVE' AND agent.status='ACTIVE'
     AND g.state='DRAINING' AND g.scope_kind='SESSION_LAZY'
     AND scope.state IN ('ACTIVE','DRAINING') AND scope.epoch IS OLD.scope_epoch AND scope.current_batch_id IS OLD.batch_id
     AND batch.state IN ('ACTIVE','DRAINING') AND batch.scope_epoch IS OLD.scope_epoch AND batch.declared_member_count=1
 ))
BEGIN SELECT RAISE(ABORT,'Session-local cleanup requires its exact fresh pending terminal owner'); END`),
  object("trigger", "session_route_retirement_removal_exact", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_removal_exact
BEFORE UPDATE ON platform_session_route_retirements
WHEN NEW.state='REMOVED' AND (OLD.state IS NOT 'REMOVING' OR NEW.compute_absent_at_ms IS NOT NEW.updated_at_ms
 OR NEW.removed_container_id IS NOT OLD.frozen_container_id OR NOT EXISTS (
   SELECT 1 FROM platform_session_execution p
   JOIN mutations m ON m.org_id IS p.org_id AND m.agent_id IS p.agent_id AND m.session_id IS p.session_id
     AND m.turn_id IS p.current_admin_operation_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS OLD.route_id
   JOIN route_scopes scope ON scope.scope_id IS OLD.scope_id
   JOIN route_batches batch ON batch.batch_id IS OLD.batch_id
   WHERE p.org_id IS OLD.org_id AND p.agent_id IS OLD.agent_id AND p.session_id IS OLD.session_id
     AND p.current_admin_operation_id IS OLD.terminal_admin_operation_id AND p.current_turn_id IS NULL
     AND p.lifecycle_state='CAPTURING' AND p.admission_state='DRAINING' AND p.prepared_route_id IS NULL
     AND p.row_version IS OLD.terminal_source_row_version AND p.last_lifecycle_reconciliation_id IS OLD.source_previous_reconciliation_id
     AND p.current_route_id IS OLD.route_id AND p.current_generation IS OLD.generation
     AND p.workspace_version IS OLD.captured_workspace_version AND p.workspace_manifest_id IS OLD.captured_manifest_id
     AND p.transcript_version IS OLD.base_transcript_version AND p.committed_transcript_head IS OLD.base_transcript_head
     AND p.cwd IS OLD.source_cwd AND p.agent_env_json IS OLD.source_agent_env_json
     AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'
     AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS OLD.terminal_deployment_epoch
     AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
     AND g.state='DRAINING' AND g.scope_kind='SESSION_LAZY' AND g.generation IS OLD.generation
     AND scope.state IN ('ACTIVE','DRAINING') AND scope.epoch IS OLD.scope_epoch AND scope.current_batch_id IS OLD.batch_id
     AND batch.state IN ('ACTIVE','DRAINING') AND batch.declared_member_count=1
 ))
BEGIN SELECT RAISE(ABORT,'Session-local removal requires its exact current owner and absence receipt'); END`),
  object("trigger", "session_route_retirement_completion_exact", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_completion_exact
BEFORE UPDATE ON platform_session_route_retirements
WHEN NEW.state='COMPLETED' AND NEW.selected_recovery_id IS NULL AND (OLD.state IS NOT 'REMOVED' OR NEW.completed_at_ms IS NOT NEW.updated_at_ms
 OR NEW.residue_cleaned_at_ms IS NOT NEW.updated_at_ms OR NOT EXISTS (
   SELECT 1 FROM platform_session_execution p
   JOIN mutations m ON m.org_id IS p.org_id AND m.agent_id IS p.agent_id AND m.session_id IS p.session_id
     AND m.turn_id IS p.current_admin_operation_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS OLD.route_id
   JOIN route_scopes scope ON scope.scope_id IS OLD.scope_id
   JOIN route_batches batch ON batch.batch_id IS OLD.batch_id
   WHERE p.org_id IS OLD.org_id AND p.agent_id IS OLD.agent_id AND p.session_id IS OLD.session_id
     AND p.current_admin_operation_id IS OLD.terminal_admin_operation_id AND p.current_turn_id IS NULL
     AND p.lifecycle_state='COLD' AND p.admission_state='DRAINING' AND p.prepared_route_id IS NULL
     AND OLD.terminal_source_row_version<9223372036854775807 AND p.row_version IS OLD.terminal_source_row_version+1
     AND p.last_lifecycle_reconciliation_id IS OLD.source_previous_reconciliation_id
     AND p.current_route_id IS NULL AND p.current_generation IS NULL
     AND p.workspace_version IS OLD.captured_workspace_version AND p.workspace_manifest_id IS OLD.captured_manifest_id
     AND p.transcript_version IS OLD.base_transcript_version AND p.committed_transcript_head IS OLD.base_transcript_head
     AND p.cwd IS OLD.source_cwd AND p.agent_env_json IS OLD.source_agent_env_json
     AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'
     AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS OLD.terminal_deployment_epoch
     AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
     AND g.state='RETIRED' AND g.scope_kind='SESSION_LAZY' AND g.generation IS OLD.generation
     AND g.retired_at_ms>=OLD.compute_absent_at_ms AND g.retired_at_ms<=NEW.completed_at_ms
     AND OLD.scope_epoch<9223372036854775807 AND scope.state='IDLE' AND scope.epoch IS OLD.scope_epoch+1
     AND scope.current_batch_id IS NULL AND batch.state='RETIRED' AND batch.declared_member_count=1
 ))
BEGIN SELECT RAISE(ABORT,'Session-local completion requires its exact complete terminal graph'); END`),
  object("trigger", "session_route_retirement_recovery_select_exact", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_recovery_select_exact
BEFORE UPDATE ON platform_session_route_retirements
WHEN NEW.state='RECOVERING' AND NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirement_recoveries q JOIN platform_session_execution p ON p.org_id IS q.org_id AND p.agent_id IS q.agent_id AND p.session_id IS q.session_id
 WHERE q.retirement_id IS OLD.retirement_id AND q.recovery_operation_id IS NEW.selected_recovery_id AND q.recovery_epoch IS NEW.recovery_epoch
   AND q.previous_recovery_id IS OLD.selected_recovery_id AND q.source_retirement_state IS NEW.recovery_source_state AND q.state='RUNNING'
   AND q.source_row_version IS p.row_version AND q.admin_operation_id IS p.current_admin_operation_id
   AND NOT EXISTS (SELECT 1 FROM mutations WHERE turn_id IS q.admin_operation_id)
)
BEGIN SELECT RAISE(ABORT,'Session-local recovery selection requires its exact fresh recovery parent'); END`),
  object("trigger", "session_route_retirement_retained", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_retained
BEFORE DELETE ON platform_session_route_retirements
BEGIN SELECT RAISE(ABORT,'Session-local retirement history is retained'); END`),
  object("table", "platform_session_route_retirement_recoveries", "platform_session_route_retirement_recoveries", `CREATE TABLE platform_session_route_retirement_recoveries (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB))=36 AND instr(recovery_operation_id,char(0))=0 AND substr(recovery_operation_id,9,1)='-' AND substr(recovery_operation_id,14,2)='-4' AND substr(recovery_operation_id,19,1)='-' AND substr(recovery_operation_id,20,1) IN ('8','9','a','b') AND substr(recovery_operation_id,24,1)='-' AND length(replace(recovery_operation_id,'-',''))=32 AND replace(recovery_operation_id,'-','') NOT GLOB '*[^0-9a-f]*'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  retirement_id TEXT COLLATE BINARY NOT NULL,
  recovery_epoch INTEGER NOT NULL CHECK (recovery_epoch>=1),
  previous_recovery_id TEXT COLLATE BINARY,
  source_retirement_state TEXT COLLATE BINARY NOT NULL CHECK (source_retirement_state IN ('INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED')),
  admin_operation_id TEXT COLLATE BINARY NOT NULL,
  abandoned_admin_operation_id TEXT COLLATE BINARY NOT NULL,
  abandoned_status TEXT COLLATE BINARY NOT NULL CHECK (abandoned_status IN ('ABORTED','EXPIRED')),
  creator_deployment_epoch INTEGER NOT NULL CHECK (creator_deployment_epoch>=1),
  source_row_version INTEGER NOT NULL CHECK (source_row_version>=1),
  source_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (source_lifecycle_state IN ('HOT','CAPTURING')),
  source_workspace_version INTEGER NOT NULL CHECK (source_workspace_version>=0),
  source_workspace_manifest_id TEXT COLLATE BINARY,
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id,char(0))=0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB))=64 AND instr(immutable_input_digest,char(0))=0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),
  reason TEXT COLLATE BINARY NOT NULL CHECK (reason IN ('OWNER_ABORTED','DB_LEASE_EXPIRED','DEPLOYMENT_RESTORED')),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING','OBSERVED','COMPLETED','ABORTED','EXPIRED')),
  outcome TEXT COLLATE BINARY CHECK (outcome IS NULL OR outcome IN ('HOT','COLD')),
  observed_container_id TEXT COLLATE BINARY CHECK (observed_container_id IS NULL OR (length(CAST(observed_container_id AS BLOB))=64 AND instr(observed_container_id,char(0))=0 AND observed_container_id NOT GLOB '*[^0-9a-f]*')),
  observed_workspace_root TEXT COLLATE BINARY CHECK (observed_workspace_root IS NULL OR (length(CAST(observed_workspace_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(observed_workspace_root,char(0))=0)),
  observed_base_image_digest TEXT COLLATE BINARY CHECK (observed_base_image_digest IS NULL OR (length(CAST(observed_base_image_digest AS BLOB))=64 AND instr(observed_base_image_digest,char(0))=0 AND observed_base_image_digest NOT GLOB '*[^0-9a-f]*')),
  observed_running INTEGER CHECK (observed_running IS NULL OR observed_running IN (0,1)),
  observed_paused INTEGER CHECK (observed_paused IS NULL OR observed_paused=0),
  observed_at_ms INTEGER CHECK (observed_at_ms IS NULL OR observed_at_ms>=created_at_ms),
  observation_binding_digest TEXT COLLATE BINARY CHECK (observation_binding_digest IS NULL OR (length(CAST(observation_binding_digest AS BLOB))=64 AND instr(observation_binding_digest,char(0))=0 AND observation_binding_digest NOT GLOB '*[^0-9a-f]*')),
  cleanup_at_ms INTEGER CHECK (cleanup_at_ms IS NULL OR cleanup_at_ms>=observed_at_ms),
  cleanup_binding_digest TEXT COLLATE BINARY CHECK (cleanup_binding_digest IS NULL OR (length(CAST(cleanup_binding_digest AS BLOB))=64 AND instr(cleanup_binding_digest,char(0))=0 AND cleanup_binding_digest NOT GLOB '*[^0-9a-f]*')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms>=0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms>=created_at_ms),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms>=created_at_ms),
  active_recovery_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','OBSERVED') THEN recovery_operation_id END) VIRTUAL,
  completed_recovery_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='COMPLETED' THEN recovery_operation_id END) VIRTUAL,
  required_current_admin_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','OBSERVED') THEN admin_operation_id END) VIRTUAL,
  required_mutation_status TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','OBSERVED') THEN 'RUNNING' WHEN state='COMPLETED' THEN 'COMMITTED' ELSE state END) VIRTUAL,
  PRIMARY KEY (recovery_operation_id),
  UNIQUE (active_recovery_id),
  UNIQUE (completed_recovery_id),
  UNIQUE (admin_operation_id),
  UNIQUE (retirement_id,recovery_epoch),
  UNIQUE (retirement_id,recovery_epoch,recovery_operation_id),
  UNIQUE (retirement_id,recovery_operation_id),
  FOREIGN KEY (org_id,agent_id,session_id,retirement_id) REFERENCES platform_session_route_retirements(org_id,agent_id,session_id,retirement_id),
  FOREIGN KEY (retirement_id,previous_recovery_id) REFERENCES platform_session_route_retirement_recoveries(retirement_id,recovery_operation_id),
  FOREIGN KEY (active_recovery_id) REFERENCES platform_session_route_retirements(selected_recovery_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,admin_operation_id) REFERENCES platform_ordinary_admin_mutation_purposes(org_id,agent_id,session_id,admin_operation_id),
  FOREIGN KEY (org_id,agent_id,session_id,admin_operation_id) REFERENCES mutations(org_id,agent_id,session_id,turn_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (admin_operation_id,required_mutation_status) REFERENCES mutations(turn_id,status) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,abandoned_admin_operation_id) REFERENCES mutations(org_id,agent_id,session_id,turn_id),
  FOREIGN KEY (abandoned_admin_operation_id,abandoned_status) REFERENCES mutations(turn_id,status),
  FOREIGN KEY (org_id,agent_id,session_id,required_current_admin_id) REFERENCES platform_session_execution(org_id,agent_id,session_id,current_admin_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id,agent_id,session_id,source_workspace_version) REFERENCES platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version),
  FOREIGN KEY (org_id,agent_id,session_id,source_workspace_version,source_workspace_manifest_id) REFERENCES platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version,workspace_manifest_id),
  FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK (admin_operation_id IS NOT abandoned_admin_operation_id),
  CHECK ((recovery_epoch=1 AND previous_recovery_id IS NULL) OR (recovery_epoch>1 AND previous_recovery_id IS NOT NULL)),
  CHECK ((outcome IS NULL AND observed_container_id IS NULL AND observed_workspace_root IS NULL AND observed_base_image_digest IS NULL
    AND observed_running IS NULL AND observed_paused IS NULL AND observed_at_ms IS NULL AND observation_binding_digest IS NULL)
    OR (outcome IS NOT NULL AND observed_container_id IS NOT NULL AND observed_workspace_root IS NOT NULL AND observed_base_image_digest IS NOT NULL
      AND observed_running IS NOT NULL AND observed_at_ms IS NOT NULL AND observation_binding_digest IS NOT NULL
      AND ((outcome='HOT' AND observed_running IS 1 AND observed_paused IS 0) OR (outcome='COLD' AND observed_running IS 0 AND observed_paused IS NULL)))),
  CHECK (state NOT IN ('OBSERVED','COMPLETED') OR outcome IS NOT NULL),
  CHECK (state<>'RUNNING' OR outcome IS NULL),
  CHECK ((state='COMPLETED' AND cleanup_at_ms IS NOT NULL AND cleanup_binding_digest IS NOT NULL)
    OR (state<>'COMPLETED' AND cleanup_at_ms IS NULL AND cleanup_binding_digest IS NULL)),
  CHECK ((state IN ('RUNNING','OBSERVED') AND finished_at_ms IS NULL) OR (state IN ('COMPLETED','ABORTED','EXPIRED') AND finished_at_ms IS NOT NULL))
) STRICT, WITHOUT ROWID`),
  object("trigger", "session_route_retirement_recovery_birth_exact", "platform_session_route_retirement_recoveries", `CREATE TRIGGER session_route_retirement_recovery_birth_exact
BEFORE INSERT ON platform_session_route_retirement_recoveries
WHEN NEW.state IS NOT 'RUNNING' OR NEW.created_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) OR NEW.updated_at_ms IS NOT NEW.created_at_ms
 OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.admin_operation_id)
 OR NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirements r
 JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
 JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS NEW.creator_deployment_epoch
 JOIN mutations abandoned ON abandoned.org_id IS r.org_id AND abandoned.agent_id IS r.agent_id AND abandoned.session_id IS r.session_id
   AND abandoned.turn_id IS NEW.abandoned_admin_operation_id
 LEFT JOIN platform_session_route_retirement_recoveries previous ON previous.recovery_operation_id IS r.selected_recovery_id
 JOIN platform_ordinary_admin_mutation_purposes purpose ON purpose.org_id IS r.org_id AND purpose.agent_id IS r.agent_id AND purpose.session_id IS r.session_id
   AND purpose.admin_operation_id IS NEW.admin_operation_id
 JOIN route_generations g ON g.route_id IS r.route_id
 JOIN route_batches batch ON batch.batch_id IS r.batch_id
 JOIN route_scopes scope ON scope.scope_id IS r.scope_id
 WHERE r.retirement_id IS NEW.retirement_id AND r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
   AND r.state IN ('INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED','RECOVERING')
   AND r.recovery_epoch<9223372036854775807 AND NEW.recovery_epoch IS r.recovery_epoch+1 AND NEW.previous_recovery_id IS r.selected_recovery_id
   AND NEW.source_retirement_state IS CASE WHEN r.state='RECOVERING' THEN r.recovery_source_state ELSE r.state END
   AND NEW.abandoned_admin_operation_id IS CASE WHEN r.state='RECOVERING' THEN previous.admin_operation_id
     WHEN r.state IN ('REMOVING','REMOVED') THEN r.terminal_admin_operation_id ELSE r.capture_admin_operation_id END
   AND (r.state<>'RECOVERING' OR (previous.state IS NEW.abandoned_status AND previous.retirement_id IS r.retirement_id))
   AND abandoned.status IS NEW.abandoned_status AND abandoned.scope_claim_id IS NULL
   AND ((NEW.reason='OWNER_ABORTED' AND abandoned.status='ABORTED' AND abandoned.admission_deployment_epoch IS a.deployment_epoch)
     OR (NEW.reason='DB_LEASE_EXPIRED' AND abandoned.status='EXPIRED' AND abandoned.admission_deployment_epoch IS a.deployment_epoch AND abandoned.lease_deadline_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
     OR (NEW.reason='DEPLOYMENT_RESTORED' AND abandoned.status='ABORTED' AND abandoned.admission_deployment_epoch<a.deployment_epoch))
   AND p.current_admin_operation_id IS NEW.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
   AND p.prepared_route_id IS NULL AND p.current_route_id IS r.route_id AND p.current_generation IS r.generation
   AND p.row_version IS NEW.source_row_version AND p.lifecycle_state IS NEW.source_lifecycle_state
   AND NEW.source_lifecycle_state IS CASE WHEN NEW.source_retirement_state IN ('INTENDED','FROZEN') THEN 'HOT' ELSE 'CAPTURING' END
   AND p.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id
   AND p.workspace_version IS NEW.source_workspace_version AND p.workspace_manifest_id IS NEW.source_workspace_manifest_id
   AND ((r.captured_workspace_version IS NULL AND NEW.source_workspace_version IS r.base_workspace_version AND NEW.source_workspace_manifest_id IS r.base_workspace_manifest_id)
     OR (r.captured_workspace_version IS NOT NULL AND NEW.source_workspace_version IS r.captured_workspace_version AND NEW.source_workspace_manifest_id IS r.captured_manifest_id))
   AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
   AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json
   AND purpose.purpose='ROUTE_RETIRE' AND purpose.admission_deployment_epoch IS NEW.creator_deployment_epoch
   AND purpose.expected_lifecycle_state IS NEW.source_lifecycle_state AND purpose.expected_row_version IS NEW.source_row_version
   AND purpose.expected_previous_reconciliation_id IS r.source_previous_reconciliation_id
   AND purpose.route_id IS r.route_id AND purpose.generation IS r.generation AND purpose.sandbox_instance_id IS r.sandbox_instance_id
   AND purpose.route_deployment_epoch IS r.route_deployment_epoch AND purpose.config_version IS r.config_version
   AND purpose.configuration_digest IS r.configuration_digest AND purpose.resolved_bundle_digest IS r.resolved_bundle_digest
   AND g.state IS CASE WHEN NEW.source_retirement_state='INTENDED' THEN 'ACTIVE' ELSE 'DRAINING' END
   AND g.scope_kind='SESSION_LAZY' AND batch.state IN ('ACTIVE','DRAINING') AND batch.declared_member_count=1
   AND scope.state IN ('ACTIVE','DRAINING') AND scope.epoch IS r.scope_epoch AND scope.current_batch_id IS r.batch_id
   AND (NEW.source_retirement_state<>'CAPTURING' OR EXISTS (
     SELECT 1 FROM workspace_operations w JOIN platform_workspace_manifest_candidates c ON c.capture_operation_id IS w.operation_id AND c.mutation_id IS w.mutation_id
     JOIN mutations capture_owner ON capture_owner.turn_id IS w.mutation_id
     WHERE w.org_id IS r.org_id AND w.agent_id IS r.agent_id AND w.session_id IS r.session_id
       AND w.operation_id IS r.capture_operation_id AND w.mutation_id IS r.capture_admin_operation_id AND w.state IN ('FAILED','ABORTED','EXPIRED')
       AND ((w.state='FAILED' AND capture_owner.status IN ('ABORTED','EXPIRED')) OR capture_owner.status IS w.state)
       AND c.state='ORPHANED' AND c.base_workspace_version IS r.base_workspace_version AND c.base_manifest_id IS r.base_workspace_manifest_id))
 )
BEGIN SELECT RAISE(ABORT,'Session-local recovery birth requires its exact abandoned source and fresh ordinary owner'); END`),
  object("trigger", "session_route_retirement_recovery_no_replace", "platform_session_route_retirement_recoveries", `CREATE TRIGGER session_route_retirement_recovery_no_replace
BEFORE INSERT ON platform_session_route_retirement_recoveries
WHEN EXISTS (SELECT 1 FROM platform_session_route_retirement_recoveries old WHERE old.recovery_operation_id IS NEW.recovery_operation_id
 OR old.admin_operation_id IS NEW.admin_operation_id OR (old.retirement_id IS NEW.retirement_id AND old.recovery_epoch IS NEW.recovery_epoch))
BEGIN SELECT RAISE(ABORT,'Session-local recovery identity and epoch are retained'); END`),
  object("trigger", "session_route_retirement_recovery_immutable", "platform_session_route_retirement_recoveries", `CREATE TRIGGER session_route_retirement_recovery_immutable
BEFORE UPDATE ON platform_session_route_retirement_recoveries
WHEN NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
 OR NEW.org_id IS NOT OLD.org_id
 OR NEW.agent_id IS NOT OLD.agent_id
 OR NEW.session_id IS NOT OLD.session_id
 OR NEW.retirement_id IS NOT OLD.retirement_id
 OR NEW.recovery_epoch IS NOT OLD.recovery_epoch
 OR NEW.previous_recovery_id IS NOT OLD.previous_recovery_id
 OR NEW.source_retirement_state IS NOT OLD.source_retirement_state
 OR NEW.admin_operation_id IS NOT OLD.admin_operation_id
 OR NEW.abandoned_admin_operation_id IS NOT OLD.abandoned_admin_operation_id
 OR NEW.abandoned_status IS NOT OLD.abandoned_status
 OR NEW.creator_deployment_epoch IS NOT OLD.creator_deployment_epoch
 OR NEW.source_row_version IS NOT OLD.source_row_version
 OR NEW.source_lifecycle_state IS NOT OLD.source_lifecycle_state
 OR NEW.source_workspace_version IS NOT OLD.source_workspace_version
 OR NEW.source_workspace_manifest_id IS NOT OLD.source_workspace_manifest_id
 OR NEW.service_principal_id IS NOT OLD.service_principal_id
 OR NEW.trace_id IS NOT OLD.trace_id
 OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
 OR NEW.reason IS NOT OLD.reason
 OR NEW.created_at_ms IS NOT OLD.created_at_ms
 OR (OLD.outcome IS NOT NULL AND (NEW.outcome IS NOT OLD.outcome OR NEW.observed_container_id IS NOT OLD.observed_container_id OR NEW.observed_workspace_root IS NOT OLD.observed_workspace_root OR NEW.observed_base_image_digest IS NOT OLD.observed_base_image_digest OR NEW.observed_running IS NOT OLD.observed_running OR NEW.observed_paused IS NOT OLD.observed_paused OR NEW.observed_at_ms IS NOT OLD.observed_at_ms OR NEW.observation_binding_digest IS NOT OLD.observation_binding_digest))
 OR NEW.updated_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) OR NEW.updated_at_ms<OLD.updated_at_ms
 OR NOT ((OLD.state='RUNNING' AND NEW.state='OBSERVED') OR (OLD.state='OBSERVED' AND NEW.state='COMPLETED')
   OR (OLD.state IN ('RUNNING','OBSERVED') AND NEW.state IN ('ABORTED','EXPIRED')))
BEGIN SELECT RAISE(ABORT,'Session-local recovery source, observation and terminal history are immutable'); END`),
  // OBSERVED is the post-repair result, not arbitrary intermediate compute telemetry.
  // Still-paused compute leaves this recovery RUNNING and the Session blocked. HOT requires
  // an exact unpaused observation after any repair; COLD records honest absence, not an
  // assertion that this recovery removed compute. External authenticated execution is later work.
  object("trigger", "session_route_retirement_recovery_observe_exact", "platform_session_route_retirement_recoveries", `CREATE TRIGGER session_route_retirement_recovery_observe_exact
BEFORE UPDATE ON platform_session_route_retirement_recoveries
WHEN NEW.state='OBSERVED' AND (OLD.state IS NOT 'RUNNING' OR NEW.observed_at_ms IS NOT NEW.updated_at_ms OR NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirement_recoveries q
   JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN mutations m ON m.turn_id IS q.admin_operation_id AND m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS r.route_id
   JOIN route_batches batch ON batch.batch_id IS r.batch_id
   JOIN route_scopes scope ON scope.scope_id IS r.scope_id
   JOIN prepared_route_startups startup ON startup.org_id IS r.org_id AND startup.agent_id IS r.agent_id AND startup.session_id IS r.session_id AND startup.route_id IS r.route_id
 WHERE q.recovery_operation_id IS OLD.recovery_operation_id AND r.state='RECOVERING' AND m.kind='ADMIN' AND m.purpose='ROUTE_RETIRE' AND m.status='RUNNING' AND m.phase='EXCLUSIVE'
     AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
   AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'
     AND p.workspace_version IS q.source_workspace_version AND p.workspace_manifest_id IS q.source_workspace_manifest_id
     AND p.transcript_version IS r.base_transcript_version AND p.committed_transcript_head IS r.base_transcript_head
     AND p.cwd IS r.source_cwd AND p.agent_env_json IS r.source_agent_env_json AND p.last_lifecycle_reconciliation_id IS r.source_previous_reconciliation_id AND p.row_version IS q.source_row_version AND p.lifecycle_state IS q.source_lifecycle_state
   AND p.current_route_id IS r.route_id AND p.current_generation IS r.generation AND p.prepared_route_id IS NULL
   AND g.state IS CASE WHEN q.source_retirement_state='INTENDED' THEN 'ACTIVE' ELSE 'DRAINING' END
   AND batch.state IN ('ACTIVE','DRAINING') AND scope.state IN ('ACTIVE','DRAINING') AND scope.epoch IS r.scope_epoch AND scope.current_batch_id IS r.batch_id
   AND NEW.observed_at_ms>=r.updated_at_ms
   AND (r.freeze_observed_at_ms IS NULL OR NEW.observed_at_ms>=r.freeze_observed_at_ms)
   AND startup.phase='ACTIVE' AND NEW.observed_container_id IS startup.container_id
   AND NEW.observed_workspace_root IS startup.workspace_mount_source AND NEW.observed_base_image_digest IS startup.image_digest
   AND (NEW.outcome<>'HOT' OR (r.removed_container_id IS NULL AND q.source_retirement_state<>'REMOVED'
     AND NOT EXISTS (SELECT 1 FROM platform_session_route_retirement_recoveries prior WHERE prior.retirement_id IS r.retirement_id AND prior.outcome='COLD')))
))
BEGIN SELECT RAISE(ABORT,'Session-local recovery observation requires its exact honest source and current owner'); END`),
  object("trigger", "session_route_retirement_recovery_complete_exact", "platform_session_route_retirement_recoveries", `CREATE TRIGGER session_route_retirement_recovery_complete_exact
BEFORE UPDATE ON platform_session_route_retirement_recoveries
WHEN NEW.state='COMPLETED' AND (OLD.state IS NOT 'OBSERVED' OR NEW.cleanup_at_ms IS NOT NEW.updated_at_ms
 OR NEW.finished_at_ms IS NOT NEW.updated_at_ms OR NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirement_recoveries q
   JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN mutations m ON m.turn_id IS q.admin_operation_id AND m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS r.route_id
   JOIN route_batches batch ON batch.batch_id IS r.batch_id
   JOIN route_scopes scope ON scope.scope_id IS r.scope_id
 WHERE q.recovery_operation_id IS OLD.recovery_operation_id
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
))
BEGIN SELECT RAISE(ABORT,'Session-local recovery completion requires its complete terminal result and cleanup'); END`),
  object("trigger", "session_route_retirement_recovery_abandon_exact", "platform_session_route_retirement_recoveries", `CREATE TRIGGER session_route_retirement_recovery_abandon_exact
BEFORE UPDATE ON platform_session_route_retirement_recoveries
WHEN NEW.state IN ('ABORTED','EXPIRED') AND (NEW.finished_at_ms IS NOT NEW.updated_at_ms OR NOT EXISTS (
 SELECT 1 FROM mutations m WHERE m.turn_id IS OLD.admin_operation_id AND m.status IS NEW.state
))
BEGIN SELECT RAISE(ABORT,'Session-local recovery abandonment requires its exact terminal mutation'); END`),
  object("trigger", "session_route_retirement_recovery_result_exact", "platform_session_route_retirements", `CREATE TRIGGER session_route_retirement_recovery_result_exact
BEFORE UPDATE ON platform_session_route_retirements
WHEN NEW.selected_recovery_id IS NOT NULL AND NEW.state IN ('RETURNED_SOURCE','COMPLETED')
 AND (OLD.state IS NOT 'RECOVERING' OR NOT EXISTS (
 SELECT 1 FROM platform_session_route_retirement_recoveries q
   JOIN platform_session_route_retirements r ON r.retirement_id IS q.retirement_id AND r.selected_recovery_id IS q.recovery_operation_id
   JOIN platform_session_execution p ON p.org_id IS r.org_id AND p.agent_id IS r.agent_id AND p.session_id IS r.session_id
   JOIN mutations m ON m.turn_id IS q.admin_operation_id AND m.org_id IS r.org_id AND m.agent_id IS r.agent_id AND m.session_id IS r.session_id
   JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS m.admission_deployment_epoch
   JOIN route_generations g ON g.route_id IS r.route_id
   JOIN route_batches batch ON batch.batch_id IS r.batch_id
   JOIN route_scopes scope ON scope.scope_id IS r.scope_id
 WHERE r.retirement_id IS OLD.retirement_id AND q.state='OBSERVED'
   AND NEW.state IS CASE WHEN q.outcome='HOT' THEN 'RETURNED_SOURCE' ELSE 'COMPLETED' END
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
))
BEGIN SELECT RAISE(ABORT,'Session-local recovered retirement requires its exact observed terminal graph'); END`),
  object("trigger", "session_route_retirement_recovery_retained", "platform_session_route_retirement_recoveries", `CREATE TRIGGER session_route_retirement_recovery_retained
BEFORE DELETE ON platform_session_route_retirement_recoveries
BEGIN SELECT RAISE(ABORT,'Session-local recovery history is retained'); END`),
  object("table", "scope_drains", "scope_drains", `CREATE TABLE scope_drains (
  drain_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(drain_id AS BLOB)) = 36 AND instr(drain_id, char(0)) = 0 AND drain_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET')),
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('DRAINING', 'RETIRED')),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  started_at_ms INTEGER NOT NULL CHECK (started_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
  scope_claim_id TEXT COLLATE BINARY NOT NULL,
  scope_claim_epoch INTEGER NOT NULL CHECK (scope_claim_epoch >= 1),
  scope_claim_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_claim_kind IN ('DOWN', 'ROTATE')),
  scope_claim_shape TEXT COLLATE BINARY NOT NULL CHECK (scope_claim_shape IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT', 'ROTATE_ACTIVE')),
  scope_claim_child_ordinal INTEGER NOT NULL CHECK (scope_claim_child_ordinal >= 1),
  scope_claim_child_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_claim_child_kind IN ('DRAIN')),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  required_released_down_claim_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RETIRED' AND scope_claim_kind='DOWN' THEN scope_claim_id END
  ) VIRTUAL,
  FOREIGN KEY (required_released_down_claim_id)
    REFERENCES fleet_scope_command_claim(released_claim_id) DEFERRABLE INITIALLY DEFERRED,
  PRIMARY KEY (drain_id),
  UNIQUE (batch_id, state),
  UNIQUE (scope_id, scope_epoch),
  UNIQUE (drain_id, scope_id, scope_epoch, batch_id, deployment_epoch),
  UNIQUE (drain_id, scope_id, scope_claim_id, scope_claim_epoch, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind),
  FOREIGN KEY (scope_id, scope_kind)
    REFERENCES route_scopes(scope_id, scope_kind),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, scope_claim_child_ordinal, scope_claim_child_kind, drain_id)
    REFERENCES fleet_scope_lifecycle_child_ref(scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, child_ordinal, child_kind, child_authority_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'DRAIN'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(drain_id AS BLOB))
    ),
  CHECK ((state = 'DRAINING' AND finished_at_ms IS NULL) OR (state = 'RETIRED' AND finished_at_ms IS NOT NULL AND finished_at_ms >= started_at_ms)),
  CHECK (lease_deadline_at_ms > started_at_ms),
  CHECK ((scope_claim_kind = 'DOWN' AND scope_claim_shape IN ('DOWN_ACTIVE_DRAIN', 'DOWN_ACTIVE_WAIT') AND rotate_operation_id IS NULL) OR (scope_claim_kind = 'ROTATE' AND scope_claim_shape = 'ROTATE_ACTIVE' AND rotate_operation_id IS NOT NULL AND rotate_scope_claim_id IS scope_claim_id AND rotate_scope_claim_epoch IS scope_claim_epoch AND rotate_scope_id IS scope_id AND rotate_step_ordinal IS scope_claim_child_ordinal))
) STRICT`),
  object("trigger", "scope_drains_no_replace", "scope_drains", `CREATE TRIGGER scope_drains_no_replace
BEFORE INSERT ON scope_drains
WHEN EXISTS (SELECT 1 FROM scope_drains AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (occupied.batch_id IS NEW.batch_id AND occupied.state IS NEW.state)
  OR (NEW.drain_id IS NOT NULL AND occupied.drain_id IS NEW.drain_id)
  OR (NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch)
  OR (NEW.drain_id IS NOT NULL AND occupied.drain_id IS NEW.drain_id AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch)
  OR (NEW.drain_id IS NOT NULL AND occupied.drain_id IS NEW.drain_id AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_claim_id IS NOT NULL AND occupied.scope_claim_id IS NEW.scope_claim_id AND NEW.scope_claim_epoch IS NOT NULL AND occupied.scope_claim_epoch IS NEW.scope_claim_epoch AND NEW.scope_claim_kind IS NOT NULL AND occupied.scope_claim_kind IS NEW.scope_claim_kind AND NEW.scope_claim_shape IS NOT NULL AND occupied.scope_claim_shape IS NEW.scope_claim_shape AND NEW.scope_claim_child_ordinal IS NOT NULL AND occupied.scope_claim_child_ordinal IS NEW.scope_claim_child_ordinal AND NEW.scope_claim_child_kind IS NOT NULL AND occupied.scope_claim_child_kind IS NEW.scope_claim_child_kind))
BEGIN SELECT RAISE(ABORT, 'retirement occupied identity cannot be replaced'); END`),
  object("trigger", "scope_drains_storage_positive", "scope_drains", `CREATE TRIGGER scope_drains_storage_positive
AFTER INSERT ON scope_drains
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'retirement private rowid must be positive'); END`),
  object("trigger", "scope_drains_identity_immutable", "scope_drains", `CREATE TRIGGER scope_drains_identity_immutable
BEFORE UPDATE ON scope_drains
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.drain_id IS NOT OLD.drain_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'retirement source identity is immutable'); END`),
  object("trigger", "scope_drains_birth_shape", "scope_drains", `CREATE TRIGGER scope_drains_birth_shape
BEFORE INSERT ON scope_drains
WHEN NEW.state <> 'DRAINING'
BEGIN SELECT RAISE(ABORT, 'scope drain must begin DRAINING'); END`),
  object("trigger", "scope_drains_state_monotonic", "scope_drains", `CREATE TRIGGER scope_drains_state_monotonic
BEFORE UPDATE ON scope_drains
WHEN NOT (OLD.state = 'DRAINING' AND NEW.state IN ('DRAINING', 'RETIRED'))
BEGIN SELECT RAISE(ABORT, 'scope drain cannot change after terminal state'); END`),
  object("trigger", "scope_drains_lease_monotonic", "scope_drains", `CREATE TRIGGER scope_drains_lease_monotonic
BEFORE UPDATE ON scope_drains
WHEN NEW.lease_deadline_at_ms < OLD.lease_deadline_at_ms
BEGIN SELECT RAISE(ABORT, 'scope drain lease deadline cannot decrease'); END`),
  object("table", "route_retirements", "route_retirements", `CREATE TABLE route_retirements (
  retirement_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(retirement_id AS BLOB)) = 36 AND instr(retirement_id, char(0)) = 0 AND retirement_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  drain_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch >= 1),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('DRAINING', 'BOUND', 'FROZEN', 'CAPTURED', 'COMPUTE_LOST', 'REMOVED', 'CLEANED')),
  expected_manifest_id TEXT COLLATE BINARY,
  expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
  source_cwd TEXT COLLATE BINARY NOT NULL,
  source_agent_env_json TEXT COLLATE BINARY NOT NULL,
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  lease_verifier BLOB NOT NULL CHECK (length(lease_verifier) = 32),
  lease_deadline_at_ms INTEGER NOT NULL CHECK (lease_deadline_at_ms >= 0),
  container_id TEXT COLLATE BINARY CHECK (container_id IS NULL OR (length(CAST(container_id AS BLOB)) = 64 AND instr(container_id, char(0)) = 0 AND container_id NOT GLOB '*[^0-9a-f]*')),
  workspace_root TEXT COLLATE BINARY CHECK (workspace_root IS NULL OR (length(CAST(workspace_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_root, char(0)) = 0)),
  base_image_digest TEXT COLLATE BINARY CHECK (base_image_digest IS NULL OR (length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*')),
  captured_manifest_id TEXT COLLATE BINARY,
  captured_workspace_revision INTEGER CHECK (captured_workspace_revision IS NULL OR captured_workspace_revision >= 1),
  capture_operation_id TEXT COLLATE BINARY,
  outcome TEXT COLLATE BINARY CHECK (outcome IS NULL OR (outcome IN ('CAPTURED', 'COMPUTE_LOST'))),
  compute_lost_operation_id TEXT COLLATE BINARY CHECK (compute_lost_operation_id IS NULL OR (length(CAST(compute_lost_operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(compute_lost_operation_id, char(0)) = 0)),
  compute_lost_service_principal_id TEXT COLLATE BINARY,
  compute_lost_trace_id TEXT COLLATE BINARY CHECK (compute_lost_trace_id IS NULL OR (length(CAST(compute_lost_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(compute_lost_trace_id, char(0)) = 0)),
  compute_lost_reason TEXT COLLATE BINARY CHECK (compute_lost_reason IS NULL OR (length(CAST(compute_lost_reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(compute_lost_reason, char(0)) = 0)),
  compute_lost_input_digest TEXT COLLATE BINARY CHECK (compute_lost_input_digest IS NULL OR (length(CAST(compute_lost_input_digest AS BLOB)) = 64 AND instr(compute_lost_input_digest, char(0)) = 0 AND compute_lost_input_digest NOT GLOB '*[^0-9a-f]*')),
  compute_lost_at_ms INTEGER CHECK (compute_lost_at_ms IS NULL OR compute_lost_at_ms >= 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  rotate_operation_id TEXT COLLATE BINARY,
  rotate_step_ordinal INTEGER CHECK (rotate_step_ordinal IS NULL OR rotate_step_ordinal >= 1),
  rotate_scope_claim_id TEXT COLLATE BINARY,
  rotate_scope_claim_epoch INTEGER CHECK (rotate_scope_claim_epoch IS NULL OR rotate_scope_claim_epoch >= 1),
  rotate_scope_id TEXT COLLATE BINARY,
  rotate_scope_claim_kind TEXT COLLATE BINARY,
  rotate_scope_claim_shape TEXT COLLATE BINARY,
  rotate_immutable_request_digest TEXT COLLATE BINARY,
  rotate_child_kind TEXT COLLATE BINARY,
  rotate_child_authority_id TEXT COLLATE BINARY,
  rotate_creator_executor_epoch INTEGER CHECK (rotate_creator_executor_epoch IS NULL OR rotate_creator_executor_epoch >= 1),
  rotate_creator_deployment_epoch INTEGER CHECK (rotate_creator_deployment_epoch IS NULL OR rotate_creator_deployment_epoch >= 1),
  rotate_immutable_child_digest TEXT COLLATE BINARY,
  terminal_admin_operation_id TEXT COLLATE BINARY CHECK (
    (state='CLEANED' AND terminal_admin_operation_id IS NOT NULL)
    OR (state<>'CLEANED' AND terminal_admin_operation_id IS NULL)
  ),
  required_committed_mutation_status TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='CLEANED' THEN 'COMMITTED' END
  ) VIRTUAL,
  PRIMARY KEY (retirement_id),
  UNIQUE (route_id, state),
  UNIQUE (org_id, agent_id, session_id, retirement_id),
  UNIQUE (route_id),
  UNIQUE (compute_lost_operation_id),
  UNIQUE (capture_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, terminal_admin_operation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (terminal_admin_operation_id, required_committed_mutation_status)
    REFERENCES mutations(turn_id, status)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (drain_id, scope_id, scope_epoch, batch_id, deployment_epoch)
    REFERENCES scope_drains(drain_id, scope_id, scope_epoch, batch_id, deployment_epoch),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, expected_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, captured_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, captured_manifest_id)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_id),
  FOREIGN KEY (org_id, agent_id, session_id, capture_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (compute_lost_service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (rotate_operation_id, rotate_scope_claim_id, rotate_scope_claim_epoch, rotate_scope_id, rotate_scope_claim_kind, rotate_scope_claim_shape, rotate_step_ordinal, rotate_child_kind, rotate_child_authority_id, rotate_immutable_request_digest, rotate_creator_executor_epoch, rotate_creator_deployment_epoch, rotate_immutable_child_digest)
    REFERENCES fleet_rotate_child_ref(operation_id, scope_claim_id, scope_claim_epoch, scope_id, scope_claim_kind, scope_claim_shape, step_ordinal, child_kind, child_authority_id, immutable_request_digest, creator_executor_epoch, creator_deployment_epoch, immutable_child_digest)
    DEFERRABLE INITIALLY DEFERRED,
  CHECK (
      (rotate_operation_id IS NULL
      AND rotate_step_ordinal IS NULL
      AND rotate_scope_claim_id IS NULL
      AND rotate_scope_claim_epoch IS NULL
      AND rotate_scope_id IS NULL
      AND rotate_scope_claim_kind IS NULL
      AND rotate_scope_claim_shape IS NULL
      AND rotate_immutable_request_digest IS NULL
      AND rotate_child_kind IS NULL
      AND rotate_child_authority_id IS NULL
      AND rotate_creator_executor_epoch IS NULL
      AND rotate_creator_deployment_epoch IS NULL
      AND rotate_immutable_child_digest IS NULL)
      OR
      (rotate_operation_id IS NOT NULL
      AND rotate_step_ordinal IS NOT NULL
      AND rotate_scope_claim_id IS NOT NULL
      AND rotate_scope_claim_epoch IS NOT NULL
      AND rotate_scope_id IS NOT NULL
      AND rotate_scope_claim_kind IS NOT NULL
      AND rotate_scope_claim_shape IS NOT NULL
      AND rotate_immutable_request_digest IS NOT NULL
      AND rotate_child_kind IS NOT NULL
      AND rotate_child_authority_id IS NOT NULL
      AND rotate_creator_executor_epoch IS NOT NULL
      AND rotate_creator_deployment_epoch IS NOT NULL
      AND rotate_immutable_child_digest IS NOT NULL
      AND rotate_scope_claim_kind COLLATE BINARY = 'ROTATE'
      AND rotate_scope_claim_shape COLLATE BINARY = 'ROTATE_ACTIVE'
      AND rotate_child_kind COLLATE BINARY = 'RETIREMENT'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(retirement_id AS BLOB))
    ),
  CHECK ((container_id IS NULL AND workspace_root IS NULL AND base_image_digest IS NULL) OR (container_id IS NOT NULL AND workspace_root IS NOT NULL AND base_image_digest IS NOT NULL)),
  CHECK ((state = 'DRAINING' AND container_id IS NULL) OR (state <> 'DRAINING' AND container_id IS NOT NULL)),
  CHECK ((state IN ('DRAINING', 'BOUND', 'FROZEN') AND captured_manifest_id IS NULL AND captured_workspace_revision IS NULL AND capture_operation_id IS NULL AND outcome IS NULL AND compute_lost_operation_id IS NULL AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL AND compute_lost_at_ms IS NULL)
    OR (state = 'CAPTURED' AND captured_manifest_id IS NOT NULL AND captured_workspace_revision IS NOT NULL AND capture_operation_id IS NOT NULL AND outcome IS NOT NULL AND outcome = 'CAPTURED' AND compute_lost_operation_id IS NULL AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL AND compute_lost_at_ms IS NULL)
    OR (state = 'COMPUTE_LOST' AND captured_manifest_id IS NULL AND captured_workspace_revision IS NULL AND capture_operation_id IS NULL AND outcome IS NOT NULL AND outcome = 'COMPUTE_LOST' AND compute_lost_operation_id IS NOT NULL AND compute_lost_service_principal_id IS NOT NULL AND compute_lost_trace_id IS NOT NULL AND compute_lost_reason IS NOT NULL AND compute_lost_input_digest IS NOT NULL AND compute_lost_at_ms IS NOT NULL)
    OR (state IN ('REMOVED', 'CLEANED') AND ((captured_manifest_id IS NOT NULL AND captured_workspace_revision IS NOT NULL AND capture_operation_id IS NOT NULL AND outcome IS NOT NULL AND outcome = 'CAPTURED' AND compute_lost_operation_id IS NULL AND compute_lost_service_principal_id IS NULL AND compute_lost_trace_id IS NULL AND compute_lost_reason IS NULL AND compute_lost_input_digest IS NULL AND compute_lost_at_ms IS NULL) OR (captured_manifest_id IS NULL AND captured_workspace_revision IS NULL AND capture_operation_id IS NULL AND outcome IS NOT NULL AND outcome = 'COMPUTE_LOST' AND compute_lost_operation_id IS NOT NULL AND compute_lost_service_principal_id IS NOT NULL AND compute_lost_trace_id IS NOT NULL AND compute_lost_reason IS NOT NULL AND compute_lost_input_digest IS NOT NULL AND compute_lost_at_ms IS NOT NULL)))),
  CHECK (lease_deadline_at_ms > created_at_ms),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK (compute_lost_at_ms IS NULL OR (compute_lost_at_ms >= created_at_ms AND compute_lost_at_ms <= updated_at_ms))
) STRICT`),
  object("trigger", "route_retirements_no_replace", "route_retirements", `CREATE TRIGGER route_retirements_no_replace
BEFORE INSERT ON route_retirements
WHEN EXISTS (SELECT 1 FROM route_retirements AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.retirement_id IS NOT NULL AND occupied.retirement_id IS NEW.retirement_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.retirement_id IS NOT NULL AND occupied.retirement_id IS NEW.retirement_id)
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.compute_lost_operation_id IS NOT NULL AND occupied.compute_lost_operation_id IS NEW.compute_lost_operation_id)
  OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id))
BEGIN SELECT RAISE(ABORT, 'retirement occupied identity cannot be replaced'); END`),
  object("trigger", "route_retirements_storage_positive", "route_retirements", `CREATE TRIGGER route_retirements_storage_positive
AFTER INSERT ON route_retirements
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'retirement private rowid must be positive'); END`),
  object("trigger", "route_retirements_identity_immutable", "route_retirements", `CREATE TRIGGER route_retirements_identity_immutable
BEFORE UPDATE ON route_retirements
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.retirement_id IS NOT OLD.retirement_id
  OR NEW.source_cwd IS NOT OLD.source_cwd
  OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json
  OR NEW.drain_id IS NOT OLD.drain_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.expected_manifest_id IS NOT OLD.expected_manifest_id
  OR NEW.expected_workspace_revision IS NOT OLD.expected_workspace_revision
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
  OR (OLD.workspace_root IS NOT NULL AND NEW.workspace_root IS NOT OLD.workspace_root)
  OR (OLD.base_image_digest IS NOT NULL AND NEW.base_image_digest IS NOT OLD.base_image_digest)
  OR (OLD.captured_manifest_id IS NOT NULL AND NEW.captured_manifest_id IS NOT OLD.captured_manifest_id)
  OR (OLD.captured_workspace_revision IS NOT NULL AND NEW.captured_workspace_revision IS NOT OLD.captured_workspace_revision)
  OR (OLD.capture_operation_id IS NOT NULL AND NEW.capture_operation_id IS NOT OLD.capture_operation_id)
  OR (OLD.compute_lost_operation_id IS NOT NULL AND NEW.compute_lost_operation_id IS NOT OLD.compute_lost_operation_id)
  OR (OLD.compute_lost_service_principal_id IS NOT NULL AND NEW.compute_lost_service_principal_id IS NOT OLD.compute_lost_service_principal_id)
  OR (OLD.compute_lost_trace_id IS NOT NULL AND NEW.compute_lost_trace_id IS NOT OLD.compute_lost_trace_id)
  OR (OLD.compute_lost_reason IS NOT NULL AND NEW.compute_lost_reason IS NOT OLD.compute_lost_reason)
  OR (OLD.compute_lost_input_digest IS NOT NULL AND NEW.compute_lost_input_digest IS NOT OLD.compute_lost_input_digest)
  OR (OLD.compute_lost_at_ms IS NOT NULL AND NEW.compute_lost_at_ms IS NOT OLD.compute_lost_at_ms)
  OR (OLD.outcome IS NOT NULL AND NEW.outcome IS NOT OLD.outcome)
BEGIN SELECT RAISE(ABORT, 'retirement source identity is immutable'); END`),
  object("trigger", "route_retirements_retained", "route_retirements", `CREATE TRIGGER route_retirements_retained
BEFORE DELETE ON route_retirements
BEGIN SELECT RAISE(ABORT, 'retirement receipts are retained'); END`),
  object("trigger", "route_retirements_birth_shape", "route_retirements", `CREATE TRIGGER route_retirements_birth_shape
BEFORE INSERT ON route_retirements
WHEN NEW.state <> 'DRAINING' OR NEW.created_at_ms <> NEW.updated_at_ms
  OR NOT EXISTS (SELECT 1 FROM platform_session_execution AS source
    WHERE source.org_id IS NEW.org_id AND source.agent_id IS NEW.agent_id AND source.session_id IS NEW.session_id
      AND source.current_route_id IS NEW.route_id AND source.current_generation IS NEW.generation
      AND source.workspace_version IS NEW.expected_workspace_revision AND source.workspace_manifest_id IS NEW.expected_manifest_id
      AND source.cwd IS NEW.source_cwd AND source.agent_env_json IS NEW.source_agent_env_json)
BEGIN SELECT RAISE(ABORT, 'route retirement must begin DRAINING with its exact Session source'); END`),
  object("trigger", "route_retirements_state_monotonic", "route_retirements", `CREATE TRIGGER route_retirements_state_monotonic
BEFORE UPDATE ON route_retirements
WHEN NOT ((OLD.state = NEW.state AND OLD.state <> 'CLEANED') OR (OLD.state = 'DRAINING' AND NEW.state = 'BOUND')
  OR (OLD.state = 'BOUND' AND NEW.state IN ('FROZEN', 'COMPUTE_LOST'))
  OR (OLD.state = 'FROZEN' AND NEW.state IN ('CAPTURED', 'COMPUTE_LOST'))
  OR (OLD.state IN ('CAPTURED', 'COMPUTE_LOST') AND NEW.state = 'REMOVED')
  OR (OLD.state = 'REMOVED' AND NEW.state = 'CLEANED'))
BEGIN SELECT RAISE(ABORT, 'route retirement cannot skip or reopen states'); END`),
  object("trigger", "route_retirements_time_monotonic", "route_retirements", `CREATE TRIGGER route_retirements_time_monotonic
BEFORE UPDATE ON route_retirements
WHEN NEW.updated_at_ms < OLD.updated_at_ms OR NEW.lease_deadline_at_ms < OLD.lease_deadline_at_ms
BEGIN SELECT RAISE(ABORT, 'retirement update time and lease cannot decrease'); END`),
  object("trigger", "route_retirements_parent_terminal_immutable", "route_retirements", `CREATE TRIGGER route_retirements_parent_terminal_immutable
BEFORE UPDATE ON route_retirements
WHEN EXISTS (SELECT 1 FROM scope_drains WHERE drain_id = OLD.drain_id AND state = 'RETIRED')
BEGIN SELECT RAISE(ABORT, 'retirement cannot change after its drain retires'); END`),
  object("trigger", "route_retirements_receipt_phase", "route_retirements", `CREATE TRIGGER route_retirements_receipt_phase
BEFORE UPDATE ON route_retirements
WHEN ((NEW.container_id IS NOT OLD.container_id OR NEW.workspace_root IS NOT OLD.workspace_root OR NEW.base_image_digest IS NOT OLD.base_image_digest) AND NOT (OLD.state = 'DRAINING' AND NEW.state = 'BOUND'))
  OR ((NEW.captured_manifest_id IS NOT OLD.captured_manifest_id OR NEW.captured_workspace_revision IS NOT OLD.captured_workspace_revision OR NEW.capture_operation_id IS NOT OLD.capture_operation_id) AND NOT (OLD.state = 'FROZEN' AND NEW.state = 'CAPTURED'))
  OR ((NEW.compute_lost_operation_id IS NOT OLD.compute_lost_operation_id OR NEW.compute_lost_service_principal_id IS NOT OLD.compute_lost_service_principal_id OR NEW.compute_lost_trace_id IS NOT OLD.compute_lost_trace_id OR NEW.compute_lost_reason IS NOT OLD.compute_lost_reason OR NEW.compute_lost_input_digest IS NOT OLD.compute_lost_input_digest OR NEW.compute_lost_at_ms IS NOT OLD.compute_lost_at_ms) AND NOT (OLD.state IN ('BOUND', 'FROZEN') AND NEW.state = 'COMPUTE_LOST'))
BEGIN SELECT RAISE(ABORT, 'retirement observations belong to their exact transition'); END`),
  object("trigger", "route_retirements_receipt_no_replace", "route_retirements", `CREATE TRIGGER route_retirements_receipt_no_replace
BEFORE UPDATE ON route_retirements
WHEN EXISTS (SELECT 1 FROM route_retirements AS occupied WHERE occupied.rowid <> OLD.rowid AND ((NEW.compute_lost_operation_id IS NOT NULL AND occupied.compute_lost_operation_id IS NEW.compute_lost_operation_id) OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id)))
BEGIN SELECT RAISE(ABORT, 'retirement observation cannot replace another receipt'); END`),
  object("index", "route_retirements_by_drain", "route_retirements", `CREATE INDEX route_retirements_by_drain ON route_retirements(drain_id, state, route_id)`),
  object("table", "platform_claim_scope_drain_mutation_purposes", "platform_claim_scope_drain_mutation_purposes", "CREATE TABLE platform_claim_scope_drain_mutation_purposes (\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(admin_operation_id AS BLOB))=36 AND instr(admin_operation_id,char(0))=0 AND admin_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch>=1),\n  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (expected_lifecycle_state = 'HOT'),\n  expected_row_version INTEGER NOT NULL CHECK (expected_row_version>=1),\n  expected_previous_reconciliation_id TEXT COLLATE BINARY,\n  config_version INTEGER NOT NULL CHECK (config_version>=1),\n  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB))=64 AND instr(configuration_digest,char(0))=0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),\n  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB))=64 AND instr(resolved_bundle_digest,char(0))=0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),\n  route_id TEXT COLLATE BINARY NOT NULL,\n  generation INTEGER NOT NULL CHECK (generation>=1),\n  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,\n  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch>=1),\n  base_transcript_version INTEGER NOT NULL CHECK (base_transcript_version>=0),\n  base_transcript_head_entry_id TEXT COLLATE BINARY,\n  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),\n  base_workspace_manifest_id TEXT COLLATE BINARY,\n  retirement_id TEXT COLLATE BINARY NOT NULL,\n  expected_retirement_state TEXT COLLATE BINARY NOT NULL CHECK (expected_retirement_state IN ('DRAINING','BOUND')),\n  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),\n  FOREIGN KEY (org_id, agent_id, session_id)\n    REFERENCES platform_sessions(org_id, agent_id, session_id),\n  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)\n    REFERENCES mutations(org_id, agent_id, session_id, turn_id)\n    DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)\n    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),\n  FOREIGN KEY (org_id, agent_id, session_id, base_transcript_version)\n    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),\n  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)\n    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),\n  FOREIGN KEY (org_id, agent_id, session_id, retirement_id)\n    REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id)\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_claim_scope_drain_mutation_purposes_birth_exact", "platform_claim_scope_drain_mutation_purposes", "CREATE TRIGGER platform_claim_scope_drain_mutation_purposes_birth_exact BEFORE INSERT ON platform_claim_scope_drain_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\n  \n  OR NOT EXISTS (SELECT 1 FROM platform_session_execution AS p\n  JOIN platform_sessions AS product ON product.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND product.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND product.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND product.status='ACTIVE'\n  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'\n  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch\n  JOIN platform_session_transcript_versions AS t ON t.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND t.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND t.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND t.transcript_version IS NEW.base_transcript_version\n  JOIN platform_session_workspace_versions AS w ON w.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND w.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND w.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND w.workspace_version IS NEW.base_workspace_version\n  JOIN route_generations AS g ON g.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND g.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND g.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND g.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND g.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND g.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND g.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND g.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND g.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.scope_kind='FLEET' AND g.batch_kind='FLEET'\n  JOIN route_retirements AS r ON r.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND r.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND r.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND r.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND r.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND r.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND r.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND r.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND r.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND r.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND r.retirement_id IS NEW.retirement_id\n    AND r.scope_id IS g.scope_id AND r.scope_epoch IS g.scope_epoch AND r.batch_id IS g.batch_id\n  JOIN scope_drains AS b ON b.drain_id IS r.drain_id AND b.scope_id IS r.scope_id AND b.scope_epoch IS r.scope_epoch\n    AND b.batch_id IS r.batch_id AND b.deployment_epoch IS r.deployment_epoch AND b.state='DRAINING'\n  JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS b.scope_claim_id\n    AND child.scope_claim_epoch IS b.scope_claim_epoch AND child.scope_id IS b.scope_id\n    AND child.child_ordinal IS b.scope_claim_child_ordinal AND child.child_kind='DRAIN'\n    AND child.child_authority_id IS b.drain_id\n  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id\n    AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n    AND claim.kind IS child.scope_claim_kind AND claim.claim_shape IS child.scope_claim_shape\n    AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch\n    AND claim.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n  WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.current_turn_id IS NULL\n    AND p.current_admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY\n    AND p.admission_state='DRAINING' AND p.lifecycle_state IS NEW.expected_lifecycle_state\n    AND p.row_version IS NEW.expected_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id\n    AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND t.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n    AND w.workspace_manifest_id IS NEW.base_workspace_manifest_id AND g.state='DRAINING' AND p.current_route_id IS NEW.route_id AND p.current_generation IS NEW.generation AND p.prepared_route_id IS NULL AND r.state IS NEW.expected_retirement_state AND p.lifecycle_state='HOT')\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding requires exact pending owner and current typed source'); END"),
  object("trigger", "platform_claim_scope_drain_mutation_purposes_no_replace", "platform_claim_scope_drain_mutation_purposes", "CREATE TRIGGER platform_claim_scope_drain_mutation_purposes_no_replace BEFORE INSERT ON platform_claim_scope_drain_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM platform_claim_scope_drain_mutation_purposes AS occupied WHERE occupied.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND occupied.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND occupied.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND occupied.admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding cannot be replaced'); END"),
  object("trigger", "platform_claim_scope_drain_mutation_purposes_immutable", "platform_claim_scope_drain_mutation_purposes", "CREATE TRIGGER platform_claim_scope_drain_mutation_purposes_immutable BEFORE UPDATE ON platform_claim_scope_drain_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is immutable'); END"),
  object("trigger", "platform_claim_scope_drain_mutation_purposes_retained", "platform_claim_scope_drain_mutation_purposes", "CREATE TRIGGER platform_claim_scope_drain_mutation_purposes_retained BEFORE DELETE ON platform_claim_scope_drain_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is retained'); END"),
  object("table", "platform_claim_route_retire_mutation_purposes", "platform_claim_route_retire_mutation_purposes", "CREATE TABLE platform_claim_route_retire_mutation_purposes (\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(admin_operation_id AS BLOB))=36 AND instr(admin_operation_id,char(0))=0 AND admin_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch>=1),\n  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (expected_lifecycle_state IN ('HOT','CAPTURING','RESTORING')),\n  expected_row_version INTEGER NOT NULL CHECK (expected_row_version>=1),\n  expected_previous_reconciliation_id TEXT COLLATE BINARY,\n  config_version INTEGER NOT NULL CHECK (config_version>=1),\n  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB))=64 AND instr(configuration_digest,char(0))=0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),\n  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB))=64 AND instr(resolved_bundle_digest,char(0))=0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),\n  route_id TEXT COLLATE BINARY NOT NULL,\n  generation INTEGER NOT NULL CHECK (generation>=1),\n  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,\n  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch>=1),\n  base_transcript_version INTEGER NOT NULL CHECK (base_transcript_version>=0),\n  base_transcript_head_entry_id TEXT COLLATE BINARY,\n  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),\n  base_workspace_manifest_id TEXT COLLATE BINARY,\n  retirement_id TEXT COLLATE BINARY NOT NULL,\n  expected_retirement_state TEXT COLLATE BINARY NOT NULL CHECK (expected_retirement_state IN ('CAPTURED','COMPUTE_LOST','REMOVED')),\n  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),\n  FOREIGN KEY (org_id, agent_id, session_id)\n    REFERENCES platform_sessions(org_id, agent_id, session_id),\n  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)\n    REFERENCES mutations(org_id, agent_id, session_id, turn_id)\n    DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)\n    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),\n  FOREIGN KEY (org_id, agent_id, session_id, base_transcript_version)\n    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),\n  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)\n    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),\n  FOREIGN KEY (org_id, agent_id, session_id, retirement_id)\n    REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id)\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_claim_route_retire_mutation_purposes_birth_exact", "platform_claim_route_retire_mutation_purposes", "CREATE TRIGGER platform_claim_route_retire_mutation_purposes_birth_exact BEFORE INSERT ON platform_claim_route_retire_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\n  \n  OR NOT EXISTS (SELECT 1 FROM platform_session_execution AS p\n  JOIN platform_sessions AS product ON product.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND product.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND product.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND product.status='ACTIVE'\n  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'\n  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch\n  JOIN platform_session_transcript_versions AS t ON t.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND t.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND t.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND t.transcript_version IS NEW.base_transcript_version\n  JOIN platform_session_workspace_versions AS w ON w.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND w.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND w.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND w.workspace_version IS NEW.base_workspace_version\n  JOIN route_generations AS g ON g.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND g.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND g.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND g.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND g.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND g.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND g.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND g.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND g.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.scope_kind='FLEET' AND g.batch_kind='FLEET'\n  JOIN route_retirements AS r ON r.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND r.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND r.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND r.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND r.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND r.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND r.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND r.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND r.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND r.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND r.retirement_id IS NEW.retirement_id\n    AND r.scope_id IS g.scope_id AND r.scope_epoch IS g.scope_epoch AND r.batch_id IS g.batch_id\n  JOIN scope_drains AS b ON b.drain_id IS r.drain_id AND b.scope_id IS r.scope_id AND b.scope_epoch IS r.scope_epoch\n    AND b.batch_id IS r.batch_id AND b.deployment_epoch IS r.deployment_epoch AND b.state='DRAINING'\n  JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS b.scope_claim_id\n    AND child.scope_claim_epoch IS b.scope_claim_epoch AND child.scope_id IS b.scope_id\n    AND child.child_ordinal IS b.scope_claim_child_ordinal AND child.child_kind='DRAIN'\n    AND child.child_authority_id IS b.drain_id\n  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id\n    AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n    AND claim.kind IS child.scope_claim_kind AND claim.claim_shape IS child.scope_claim_shape\n    AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch\n    AND claim.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n  WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.current_turn_id IS NULL\n    AND p.current_admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY\n    AND p.admission_state='DRAINING' AND p.lifecycle_state IS NEW.expected_lifecycle_state\n    AND p.row_version IS NEW.expected_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id\n    AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND t.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n    AND w.workspace_manifest_id IS NEW.base_workspace_manifest_id AND g.state='DRAINING' AND p.current_route_id IS NEW.route_id AND p.current_generation IS NEW.generation AND p.prepared_route_id IS NULL AND r.state IS NEW.expected_retirement_state AND p.lifecycle_state IN ('HOT','CAPTURING') AND r.outcome IN ('CAPTURED','COMPUTE_LOST'))\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding requires exact pending owner and current typed source'); END"),
  object("trigger", "platform_claim_route_retire_mutation_purposes_no_replace", "platform_claim_route_retire_mutation_purposes", "CREATE TRIGGER platform_claim_route_retire_mutation_purposes_no_replace BEFORE INSERT ON platform_claim_route_retire_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM platform_claim_route_retire_mutation_purposes AS occupied WHERE occupied.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND occupied.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND occupied.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND occupied.admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding cannot be replaced'); END"),
  object("trigger", "platform_claim_route_retire_mutation_purposes_immutable", "platform_claim_route_retire_mutation_purposes", "CREATE TRIGGER platform_claim_route_retire_mutation_purposes_immutable BEFORE UPDATE ON platform_claim_route_retire_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is immutable'); END"),
  object("trigger", "platform_claim_route_retire_mutation_purposes_retained", "platform_claim_route_retire_mutation_purposes", "CREATE TRIGGER platform_claim_route_retire_mutation_purposes_retained BEFORE DELETE ON platform_claim_route_retire_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is retained'); END"),
]);
export const SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-retirement-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_RETIREMENT_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
