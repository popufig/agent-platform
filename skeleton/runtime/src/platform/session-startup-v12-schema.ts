/**
 * Isolated Stage-4 startup physical-owner draft: five complete declarations and local reject-only guards.
 * Cross-owner birth/currentness, complete-set seals and terminal/reverse guards remain coupled-annex work.
 * Docker/Health codecs and external lifecycle operations are not provided by this fragment.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionStartupSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionStartupSchemaObjectV12["type"], name: string, table: string, sql: string): SessionStartupSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_STARTUP_V12_SCHEMA_OBJECTS: readonly SessionStartupSchemaObjectV12[] = Object.freeze([
  // Decision #67 admission draft; phase/activation/recovery closure is subsequent work.
  object("table", "platform_session_route_startups", "platform_session_route_startups", "CREATE TABLE platform_session_route_startups (\n  startup_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(startup_id AS BLOB))=36 AND instr(startup_id,char(0))=0 AND startup_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL,\n  purpose TEXT COLLATE BINARY NOT NULL CHECK (purpose IN ('RESTORE','ROUTE_REPLACE')),\n  retirement_id TEXT COLLATE BINARY,\n  source_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (source_lifecycle_state IN ('NEW','WARM','COLD','EXPIRED')),\n  source_row_version INTEGER NOT NULL CHECK (source_row_version>=1 AND source_row_version<9223372036854775807),\n  restoring_row_version INTEGER NOT NULL CHECK (restoring_row_version=source_row_version+1),\n  source_previous_reconciliation_id TEXT COLLATE BINARY,\n  source_workspace_version INTEGER NOT NULL CHECK (source_workspace_version>=0),\n  source_workspace_manifest_id TEXT COLLATE BINARY,\n  source_transcript_version INTEGER NOT NULL CHECK (source_transcript_version>=0),\n  source_transcript_head TEXT COLLATE BINARY,\n  source_cwd TEXT COLLATE BINARY NOT NULL,\n  source_agent_env_json TEXT COLLATE BINARY NOT NULL,\n  source_context_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_context_digest AS BLOB))=64 AND instr(source_context_digest,char(0))=0 AND source_context_digest NOT GLOB '*[^0-9a-f]*'),\n  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB))=64 AND instr(configuration_digest,char(0))=0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),\n  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB))=64 AND instr(resolved_bundle_digest,char(0))=0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),\n  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(sandbox_profile_digest AS BLOB))=64 AND instr(sandbox_profile_digest,char(0))=0 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*'),\n  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB))=64 AND instr(base_image_digest,char(0))=0 AND base_image_digest NOT GLOB '*[^0-9a-f]*'),\n  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB))=64 AND instr(immutable_input_digest,char(0))=0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),\n  config_version INTEGER NOT NULL CHECK (config_version>=1),\n  sandbox_profile_id TEXT COLLATE BINARY NOT NULL,\n  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch>=1),\n  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind='SESSION_LAZY'),\n  scope_id TEXT COLLATE BINARY NOT NULL,\n  scope_epoch INTEGER NOT NULL CHECK (scope_epoch>=1),\n  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind='SESSION_ADMIN'),\n  batch_id TEXT COLLATE BINARY NOT NULL,\n  declared_member_count INTEGER NOT NULL CHECK (declared_member_count=1),\n  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal=0),\n  route_id TEXT COLLATE BINARY NOT NULL,\n  generation INTEGER NOT NULL CHECK (generation>=1 AND generation<9223372036854775807),\n  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,\n  workspace_restore_operation_id TEXT COLLATE BINARY NOT NULL,\n  service_principal_id TEXT COLLATE BINARY NOT NULL,\n  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id,char(0))=0),\n  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('INTENDED','ACTIVE','RECOVERING','RETURNED_SOURCE')),\n  recovery_epoch INTEGER NOT NULL DEFAULT 0 CHECK (recovery_epoch>=0 AND recovery_epoch<9223372036854775807),\n  selected_recovery_id TEXT COLLATE BINARY,\n  original_abandoned_status TEXT COLLATE BINARY CHECK (original_abandoned_status IN ('ABORTED','EXPIRED')),\n  created_at_ms INTEGER NOT NULL CHECK (created_at_ms>=0),\n  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms>=created_at_ms),\n  live_session_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('INTENDED','RECOVERING') THEN session_id END) VIRTUAL,\n  required_mutation_status TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='INTENDED' THEN 'RUNNING' WHEN state='ACTIVE' THEN 'COMMITTED' WHEN state IN ('RECOVERING','RETURNED_SOURCE') THEN original_abandoned_status END) VIRTUAL,\n  required_admin_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='INTENDED' THEN admin_operation_id END) VIRTUAL,\n  required_lifecycle_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='INTENDED' THEN 'RESTORING' END) VIRTUAL,\n  required_prepared_route_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='INTENDED' THEN route_id END) VIRTUAL,\n  required_recovery_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='RECOVERING' THEN 'RUNNING' WHEN state='RETURNED_SOURCE' THEN 'COMMITTED' END) VIRTUAL,\n  required_live_scope_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('INTENDED','RECOVERING') THEN scope_id END) VIRTUAL,\n  FOREIGN KEY (required_live_scope_id,scope_epoch,batch_id) REFERENCES route_scopes(scope_id,epoch,current_batch_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id),\n  UNIQUE (startup_id,recovery_epoch,selected_recovery_id),\n  UNIQUE (startup_id,batch_id,route_id),\n  UNIQUE (startup_id,state),\n  FOREIGN KEY (startup_id,recovery_epoch,selected_recovery_id) REFERENCES platform_session_route_startup_recoveries(startup_id,recovery_epoch,recovery_operation_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (selected_recovery_id,required_recovery_state) REFERENCES platform_session_route_startup_recoveries(recovery_operation_id,owner_state) DEFERRABLE INITIALLY DEFERRED,\n  CHECK ((recovery_epoch=0 AND selected_recovery_id IS NULL AND original_abandoned_status IS NULL AND state IN ('INTENDED','ACTIVE')) OR\n    (recovery_epoch>=1 AND selected_recovery_id IS NOT NULL AND original_abandoned_status IS NOT NULL AND state IN ('RECOVERING','RETURNED_SOURCE'))),\n  PRIMARY KEY (startup_id),\n  UNIQUE (admin_operation_id),\n  UNIQUE (route_id),\n  UNIQUE (batch_id),\n  UNIQUE (workspace_restore_operation_id),\n  UNIQUE (org_id,agent_id,session_id,live_session_id),\n  UNIQUE (org_id,agent_id,session_id,startup_id),\n  UNIQUE (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,startup_id),\n  UNIQUE (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,declared_member_count,startup_id),\n  FOREIGN KEY (org_id,agent_id,session_id,admin_operation_id) REFERENCES platform_ordinary_admin_mutation_purposes(org_id,agent_id,session_id,admin_operation_id),\n  FOREIGN KEY (org_id,agent_id,session_id,admin_operation_id) REFERENCES mutations(org_id,agent_id,session_id,turn_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (admin_operation_id,required_mutation_status) REFERENCES mutations(turn_id,status) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,required_admin_id) REFERENCES platform_session_execution(org_id,agent_id,session_id,current_admin_operation_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,required_lifecycle_state) REFERENCES platform_session_execution(org_id,agent_id,session_id,lifecycle_state) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,required_prepared_route_id) REFERENCES platform_session_execution(org_id,agent_id,session_id,prepared_route_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,retirement_id) REFERENCES platform_session_route_retirements(org_id,agent_id,session_id,retirement_id),\n  FOREIGN KEY (org_id,agent_id,session_id,source_workspace_version) REFERENCES platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version),\n  FOREIGN KEY (org_id,agent_id,session_id,source_workspace_version,source_workspace_manifest_id) REFERENCES platform_session_workspace_versions(org_id,agent_id,session_id,workspace_version,workspace_manifest_id),\n  FOREIGN KEY (org_id,agent_id,session_id,source_transcript_version) REFERENCES platform_session_transcript_versions(org_id,agent_id,session_id,transcript_version),\n  FOREIGN KEY (org_id,agent_id,session_id,source_previous_reconciliation_id) REFERENCES platform_session_lifecycle_reconciliations(org_id,agent_id,session_id,reconciliation_id),\n  FOREIGN KEY (org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest) REFERENCES platform_agent_config_versions(org_id,agent_id,config_version,configuration_digest,resolved_bundle_digest),\n  FOREIGN KEY (sandbox_profile_id,sandbox_profile_digest,base_image_digest) REFERENCES platform_sandbox_profiles(sandbox_profile_id,sandbox_profile_digest,base_image_digest),\n  FOREIGN KEY (scope_id,scope_kind,org_id,agent_id,session_id) REFERENCES route_scopes(scope_id,scope_kind,org_id,agent_id,session_id),\n  FOREIGN KEY (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,startup_id) REFERENCES route_generations(org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,session_admin_startup_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,startup_id) REFERENCES prepared_route_startups(org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,session_admin_startup_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,declared_member_count,startup_id) REFERENCES route_batches(org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,declared_member_count,session_admin_startup_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,workspace_restore_operation_id,admin_operation_id) REFERENCES workspace_operations(org_id,agent_id,session_id,operation_id,mutation_id) DEFERRABLE INITIALLY DEFERRED,\n  CHECK ((purpose='RESTORE' AND retirement_id IS NULL) OR (purpose='ROUTE_REPLACE' AND retirement_id IS NOT NULL))\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_session_route_startups_birth_exact", "platform_session_route_startups", "CREATE TRIGGER platform_session_route_startups_birth_exact BEFORE INSERT ON platform_session_route_startups\nWHEN NEW.state<>'INTENDED' OR NEW.recovery_epoch<>0 OR NEW.selected_recovery_id IS NOT NULL OR NEW.original_abandoned_status IS NOT NULL OR NEW.created_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) OR NEW.updated_at_ms IS NOT NEW.created_at_ms\n OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.admin_operation_id)\n OR EXISTS (SELECT 1 FROM route_generations WHERE route_id IS NEW.route_id)\n OR EXISTS (SELECT 1 FROM route_batches WHERE batch_id IS NEW.batch_id)\n OR EXISTS (SELECT 1 FROM workspace_operations WHERE operation_id IS NEW.workspace_restore_operation_id)\n OR EXISTS (SELECT 1 FROM fleet_scope_command_claim WHERE state='RUNNING')\n OR EXISTS (SELECT 1 FROM platform_session_route_retirements r WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id AND r.state NOT IN ('COMPLETED','RETURNED_SOURCE'))\n OR NOT EXISTS (\n SELECT 1 FROM platform_session_execution p JOIN platform_sessions product ON product.org_id IS p.org_id AND product.agent_id IS p.agent_id AND product.session_id IS p.session_id\n JOIN platform_agents agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id\n JOIN platform_agent_config_versions c ON c.org_id IS agent.org_id AND c.agent_id IS agent.agent_id AND c.config_version IS agent.current_config_version\n JOIN platform_authority_state a ON a.singleton=1\n JOIN platform_ordinary_admin_mutation_purposes o ON o.org_id IS p.org_id AND o.agent_id IS p.agent_id AND o.session_id IS p.session_id AND o.admin_operation_id IS NEW.admin_operation_id\n JOIN platform_session_workspace_versions proof ON proof.org_id IS p.org_id AND proof.agent_id IS p.agent_id AND proof.session_id IS p.session_id AND proof.workspace_version IS p.workspace_version\n JOIN platform_session_transcript_versions transcript ON transcript.org_id IS p.org_id AND transcript.agent_id IS p.agent_id AND transcript.session_id IS p.session_id AND transcript.transcript_version IS p.transcript_version\n JOIN route_scopes scope ON scope.org_id IS p.org_id AND scope.agent_id IS p.agent_id AND scope.session_id IS p.session_id AND scope.scope_id IS NEW.scope_id\n WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id AND product.status='ACTIVE' AND agent.status='ACTIVE'\n  AND p.current_admin_operation_id IS NEW.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n  AND p.lifecycle_state IS NEW.source_lifecycle_state AND p.row_version IS NEW.source_row_version\n  AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.next_generation IS NEW.generation\n  AND p.last_lifecycle_reconciliation_id IS NEW.source_previous_reconciliation_id\n  AND p.workspace_version IS NEW.source_workspace_version AND p.workspace_manifest_id IS NEW.source_workspace_manifest_id\n  AND proof.workspace_manifest_id IS NEW.source_workspace_manifest_id\n  AND ((p.lifecycle_state='NEW' AND proof.workspace_state='ABSENT') OR (p.lifecycle_state='EXPIRED' AND proof.workspace_state='EXPIRED')\n    OR (p.lifecycle_state IN ('COLD','WARM') AND proof.workspace_state IN ('ABSENT','PRESENT')))\n  AND p.transcript_version IS NEW.source_transcript_version AND p.committed_transcript_head IS NEW.source_transcript_head\n  AND transcript.committed_transcript_head IS NEW.source_transcript_head AND p.cwd IS NEW.source_cwd AND p.agent_env_json IS NEW.source_agent_env_json\n  AND c.config_version IS NEW.config_version AND c.configuration_digest IS NEW.configuration_digest AND c.resolved_bundle_digest IS NEW.resolved_bundle_digest AND a.deployment_epoch IS NEW.deployment_epoch\n  AND a.active_sandbox_profile_id IS NEW.sandbox_profile_id AND a.active_sandbox_profile_digest IS NEW.sandbox_profile_digest\n  AND o.purpose IS NEW.purpose AND o.admission_deployment_epoch IS NEW.deployment_epoch\n  AND o.expected_lifecycle_state IS NEW.source_lifecycle_state AND o.expected_row_version IS NEW.source_row_version\n  AND o.expected_previous_reconciliation_id IS NEW.source_previous_reconciliation_id AND o.config_version IS NEW.config_version AND o.configuration_digest IS NEW.configuration_digest AND o.resolved_bundle_digest IS NEW.resolved_bundle_digest\n  AND o.route_id IS NULL AND o.generation IS NULL AND o.sandbox_instance_id IS NULL AND o.route_deployment_epoch IS NULL\n  AND scope.scope_kind='SESSION_LAZY' AND scope.state='IDLE' AND scope.current_batch_id IS NULL\n  AND scope.epoch<9223372036854775807 AND NEW.scope_epoch IS scope.epoch+1\n  AND (NEW.purpose='RESTORE' OR EXISTS (\n    SELECT 1 FROM platform_session_route_retirements r JOIN platform_ordinary_admin_mutation_purposes source ON source.org_id IS r.org_id AND source.agent_id IS r.agent_id AND source.session_id IS r.session_id AND source.admin_operation_id IS r.capture_admin_operation_id\n    WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id AND r.retirement_id IS NEW.retirement_id AND r.state='COMPLETED' AND r.capture_purpose='ROUTE_REPLACE'\n      AND source.target_config_version IS NEW.config_version AND o.target_config_version IS NEW.config_version AND source.target_configuration_digest IS NEW.configuration_digest AND o.target_configuration_digest IS NEW.configuration_digest AND source.target_resolved_bundle_digest IS NEW.resolved_bundle_digest AND o.target_resolved_bundle_digest IS NEW.resolved_bundle_digest\n      AND NEW.source_workspace_version IS coalesce(r.captured_workspace_version,r.base_workspace_version)\n      AND NEW.source_workspace_manifest_id IS CASE WHEN r.captured_workspace_version IS NOT NULL THEN r.captured_manifest_id ELSE r.base_workspace_manifest_id END\n      AND r.base_transcript_version IS NEW.source_transcript_version AND r.base_transcript_head IS NEW.source_transcript_head\n      AND r.source_cwd IS NEW.source_cwd AND r.source_agent_env_json IS NEW.source_agent_env_json))\n )\nBEGIN SELECT RAISE(ABORT,'Session-local startup birth requires its exact pending ordinary owner and stable source'); END"),
  object("trigger", "platform_session_route_startups_no_replace", "platform_session_route_startups", "CREATE TRIGGER platform_session_route_startups_no_replace BEFORE INSERT ON platform_session_route_startups\nWHEN EXISTS (SELECT 1 FROM platform_session_route_startups occupied WHERE occupied.startup_id IS NEW.startup_id OR occupied.admin_operation_id IS NEW.admin_operation_id OR occupied.route_id IS NEW.route_id OR occupied.batch_id IS NEW.batch_id OR occupied.workspace_restore_operation_id IS NEW.workspace_restore_operation_id OR (occupied.org_id IS NEW.org_id AND occupied.agent_id IS NEW.agent_id AND occupied.session_id IS NEW.session_id AND occupied.state IN ('INTENDED','RECOVERING')))\nBEGIN SELECT RAISE(ABORT,'Session-local startup occupied identity cannot be replaced'); END"),
  object("trigger", "platform_session_route_startups_immutable", "platform_session_route_startups", "CREATE TRIGGER platform_session_route_startups_immutable BEFORE UPDATE ON platform_session_route_startups\nWHEN NEW.startup_id IS NOT OLD.startup_id\n OR NEW.org_id IS NOT OLD.org_id\n OR NEW.agent_id IS NOT OLD.agent_id\n OR NEW.session_id IS NOT OLD.session_id\n OR NEW.admin_operation_id IS NOT OLD.admin_operation_id\n OR NEW.purpose IS NOT OLD.purpose\n OR NEW.retirement_id IS NOT OLD.retirement_id\n OR NEW.source_lifecycle_state IS NOT OLD.source_lifecycle_state\n OR NEW.source_row_version IS NOT OLD.source_row_version\n OR NEW.restoring_row_version IS NOT OLD.restoring_row_version\n OR NEW.source_previous_reconciliation_id IS NOT OLD.source_previous_reconciliation_id\n OR NEW.source_workspace_version IS NOT OLD.source_workspace_version\n OR NEW.source_workspace_manifest_id IS NOT OLD.source_workspace_manifest_id\n OR NEW.source_transcript_version IS NOT OLD.source_transcript_version\n OR NEW.source_transcript_head IS NOT OLD.source_transcript_head\n OR NEW.source_cwd IS NOT OLD.source_cwd\n OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json\n OR NEW.source_context_digest IS NOT OLD.source_context_digest\n OR NEW.configuration_digest IS NOT OLD.configuration_digest\n OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest\n OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest\n OR NEW.base_image_digest IS NOT OLD.base_image_digest\n OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest\n OR NEW.config_version IS NOT OLD.config_version\n OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id\n OR NEW.deployment_epoch IS NOT OLD.deployment_epoch\n OR NEW.scope_kind IS NOT OLD.scope_kind\n OR NEW.scope_id IS NOT OLD.scope_id\n OR NEW.scope_epoch IS NOT OLD.scope_epoch\n OR NEW.batch_kind IS NOT OLD.batch_kind\n OR NEW.batch_id IS NOT OLD.batch_id\n OR NEW.declared_member_count IS NOT OLD.declared_member_count\n OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal\n OR NEW.route_id IS NOT OLD.route_id\n OR NEW.generation IS NOT OLD.generation\n OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id\n OR NEW.workspace_restore_operation_id IS NOT OLD.workspace_restore_operation_id\n OR NEW.service_principal_id IS NOT OLD.service_principal_id\n OR NEW.trace_id IS NOT OLD.trace_id\n OR NEW.created_at_ms IS NOT OLD.created_at_ms\n OR NOT ((OLD.state='INTENDED' AND NEW.state='ACTIVE' AND NEW.recovery_epoch=0 AND NEW.selected_recovery_id IS NULL AND NEW.original_abandoned_status IS NULL)\n OR (OLD.state IN ('INTENDED','RECOVERING') AND NEW.state='RECOVERING' AND NEW.recovery_epoch=OLD.recovery_epoch+1\n  AND NEW.selected_recovery_id IS NOT OLD.selected_recovery_id AND NEW.selected_recovery_id IS NOT NULL AND (OLD.recovery_epoch=0 OR NEW.original_abandoned_status IS OLD.original_abandoned_status))\n OR (OLD.state='RECOVERING' AND NEW.state='RETURNED_SOURCE' AND NEW.recovery_epoch IS OLD.recovery_epoch\n  AND NEW.selected_recovery_id IS OLD.selected_recovery_id AND NEW.original_abandoned_status IS OLD.original_abandoned_status)) OR NEW.updated_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) OR NEW.updated_at_ms<OLD.updated_at_ms\nBEGIN SELECT RAISE(ABORT,'Session-local startup admission/source history is immutable'); END"),
  object("trigger", "platform_session_route_startups_retained", "platform_session_route_startups", "CREATE TRIGGER platform_session_route_startups_retained BEFORE DELETE ON platform_session_route_startups\nBEGIN SELECT RAISE(ABORT,'Session-local startup history is retained'); END"),
  object("table", "platform_session_route_startup_recoveries", "platform_session_route_startup_recoveries", "CREATE TABLE platform_session_route_startup_recoveries (\n  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB))=36 AND instr(recovery_operation_id,char(0))=0 AND recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  startup_id TEXT COLLATE BINARY NOT NULL,\n  batch_id TEXT COLLATE BINARY NOT NULL,\n  route_id TEXT COLLATE BINARY NOT NULL,\n  recovery_epoch INTEGER NOT NULL CHECK (recovery_epoch>=1 AND recovery_epoch<9223372036854775807),\n  previous_recovery_id TEXT COLLATE BINARY,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL,\n  abandoned_admin_operation_id TEXT COLLATE BINARY NOT NULL,\n  abandoned_status TEXT COLLATE BINARY NOT NULL CHECK (abandoned_status IN ('ABORTED','EXPIRED')),\n  creator_deployment_epoch INTEGER NOT NULL CHECK (creator_deployment_epoch>=1),\n  source_row_version INTEGER NOT NULL CHECK (source_row_version>=1 AND source_row_version<9223372036854775807),\n  source_prepared_phase TEXT COLLATE BINARY NOT NULL CHECK (source_prepared_phase IN ('INTENDED','ALLOCATED','HEALTHY','CLEANUP_REQUIRED')),\n  source_restore_state TEXT COLLATE BINARY NOT NULL CHECK (source_restore_state IN ('SUCCEEDED','FAILED','ABORTED','EXPIRED')),\n  service_principal_id TEXT COLLATE BINARY NOT NULL,\n  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id,char(0))=0),\n  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB))=64 AND instr(immutable_input_digest,char(0))=0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),\n  reason TEXT COLLATE BINARY NOT NULL CHECK (reason IN ('OWNER_ABORTED','DB_LEASE_EXPIRED','DEPLOYMENT_RESTORED')),\n  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING','CLEANING','OBSERVED','COMPLETE','ABORTED','EXPIRED')),\n  cleanup_outcome TEXT COLLATE BINARY CHECK (cleanup_outcome IN ('ABSENT','REMOVED')),\n  observed_container_id TEXT COLLATE BINARY CHECK (observed_container_id IS NULL OR (length(CAST(observed_container_id AS BLOB))=64 AND instr(observed_container_id,char(0))=0 AND observed_container_id NOT GLOB '*[^0-9a-f]*')),\n  observed_container_name TEXT COLLATE BINARY CHECK (observed_container_name IS NULL OR (length(CAST(observed_container_name AS BLOB)) BETWEEN 1 AND 4096 AND instr(observed_container_name,char(0))=0)),\n  observed_workspace_root TEXT COLLATE BINARY CHECK (observed_workspace_root IS NULL OR (length(CAST(observed_workspace_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(observed_workspace_root,char(0))=0)),\n  observed_bootstrap_root TEXT COLLATE BINARY CHECK (observed_bootstrap_root IS NULL OR (length(CAST(observed_bootstrap_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(observed_bootstrap_root,char(0))=0)),\n  observed_staging_root TEXT COLLATE BINARY CHECK (observed_staging_root IS NULL OR (length(CAST(observed_staging_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(observed_staging_root,char(0))=0)),\n  observed_image_digest TEXT COLLATE BINARY CHECK (observed_image_digest IS NULL OR (length(CAST(observed_image_digest AS BLOB))=64 AND instr(observed_image_digest,char(0))=0 AND observed_image_digest NOT GLOB '*[^0-9a-f]*')),\n  observed_label_set_digest TEXT COLLATE BINARY CHECK (observed_label_set_digest IS NULL OR (length(CAST(observed_label_set_digest AS BLOB))=64 AND instr(observed_label_set_digest,char(0))=0 AND observed_label_set_digest NOT GLOB '*[^0-9a-f]*')),\n  observed_mount_set_digest TEXT COLLATE BINARY CHECK (observed_mount_set_digest IS NULL OR (length(CAST(observed_mount_set_digest AS BLOB))=64 AND instr(observed_mount_set_digest,char(0))=0 AND observed_mount_set_digest NOT GLOB '*[^0-9a-f]*')),\n  observed_running INTEGER CHECK (observed_running=0),\n  observation_binding_digest TEXT COLLATE BINARY CHECK (observation_binding_digest IS NULL OR (length(CAST(observation_binding_digest AS BLOB))=64 AND instr(observation_binding_digest,char(0))=0 AND observation_binding_digest NOT GLOB '*[^0-9a-f]*')),\n  observed_at_ms INTEGER CHECK (observed_at_ms>=created_at_ms),\n  bootstrap_residue_free INTEGER CHECK (bootstrap_residue_free=1),\n  workspace_residue_free INTEGER CHECK (workspace_residue_free=1),\n  staging_residue_free INTEGER CHECK (staging_residue_free=1),\n  residue_checked_at_ms INTEGER CHECK (residue_checked_at_ms>=created_at_ms),\n  residue_binding_digest TEXT COLLATE BINARY CHECK (residue_binding_digest IS NULL OR (length(CAST(residue_binding_digest AS BLOB))=64 AND instr(residue_binding_digest,char(0))=0 AND residue_binding_digest NOT GLOB '*[^0-9a-f]*')),\n  cleanup_started_at_ms INTEGER CHECK (cleanup_started_at_ms>=created_at_ms),\n  created_at_ms INTEGER NOT NULL CHECK (created_at_ms>=0),\n  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms>=created_at_ms),\n  finished_at_ms INTEGER CHECK (finished_at_ms>=created_at_ms),\n  live_startup_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','CLEANING','OBSERVED') THEN startup_id END) VIRTUAL,\n  required_admin_id TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','CLEANING','OBSERVED') THEN admin_operation_id END) VIRTUAL,\n  required_row_version INTEGER GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','CLEANING','OBSERVED') THEN source_row_version END) VIRTUAL,\n  required_lifecycle_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','CLEANING','OBSERVED') THEN 'RESTORING' END) VIRTUAL,\n  owner_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('RUNNING','CLEANING','OBSERVED') THEN 'RUNNING' WHEN state='COMPLETE' THEN 'COMMITTED' ELSE state END) VIRTUAL,\n  cleanup_binding_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state IN ('CLEANING','OBSERVED') OR (state='RUNNING' AND source_prepared_phase='CLEANUP_REQUIRED') THEN 'CLEANING' END) VIRTUAL,\n  required_batch_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='RUNNING' AND source_prepared_phase<>'CLEANUP_REQUIRED' THEN 'PREPARED' WHEN state IN ('RUNNING','CLEANING','OBSERVED') THEN 'CLEANING' WHEN state='COMPLETE' THEN 'ABORTED' END) VIRTUAL,\n  required_prepared_phase TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='RUNNING' THEN source_prepared_phase WHEN state IN ('CLEANING','OBSERVED') THEN 'CLEANUP_REQUIRED' WHEN state='COMPLETE' THEN 'FAILED' END) VIRTUAL,\n  CHECK ((cleanup_outcome IS NULL AND observed_container_id IS NULL AND observed_container_name IS NULL AND observed_workspace_root IS NULL AND observed_bootstrap_root IS NULL AND observed_staging_root IS NULL AND observed_image_digest IS NULL AND observed_label_set_digest IS NULL AND observed_mount_set_digest IS NULL AND observed_running IS NULL AND observation_binding_digest IS NULL AND observed_at_ms IS NULL AND bootstrap_residue_free IS NULL AND workspace_residue_free IS NULL AND staging_residue_free IS NULL AND residue_checked_at_ms IS NULL AND residue_binding_digest IS NULL AND state NOT IN ('OBSERVED','COMPLETE')) OR\n   (cleanup_outcome IS NOT NULL AND observed_container_name IS NOT NULL AND observed_workspace_root IS NOT NULL AND observed_bootstrap_root IS NOT NULL AND observed_staging_root IS NOT NULL AND observed_image_digest IS NOT NULL AND observed_label_set_digest IS NOT NULL AND observed_mount_set_digest IS NOT NULL AND observed_running IS NOT NULL AND observation_binding_digest IS NOT NULL AND observed_at_ms IS NOT NULL AND bootstrap_residue_free IS NOT NULL AND workspace_residue_free IS NOT NULL AND staging_residue_free IS NOT NULL AND residue_checked_at_ms IS NOT NULL AND residue_binding_digest IS NOT NULL AND state IN ('OBSERVED','COMPLETE','ABORTED','EXPIRED')\n    AND cleanup_started_at_ms IS NOT NULL AND observed_at_ms>=cleanup_started_at_ms AND residue_checked_at_ms>=observed_at_ms\n    AND residue_checked_at_ms<=updated_at_ms AND (cleanup_outcome='ABSENT' OR observed_container_id IS NOT NULL))),\n  PRIMARY KEY (recovery_operation_id),\n  UNIQUE (recovery_operation_id,owner_state),\n  UNIQUE (live_startup_id,cleanup_binding_state),\n  FOREIGN KEY (startup_id,batch_id,route_id) REFERENCES platform_session_route_startups(startup_id,batch_id,route_id),\n  FOREIGN KEY (batch_id,required_batch_state) REFERENCES route_batches(batch_id,state) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (route_id,required_prepared_phase) REFERENCES prepared_route_startups(route_id,phase) DEFERRABLE INITIALLY DEFERRED,\n  UNIQUE (admin_operation_id),\n  UNIQUE (startup_id,recovery_epoch),\n  UNIQUE (live_startup_id),\n  UNIQUE (recovery_operation_id,state),\n  UNIQUE (startup_id,recovery_epoch,recovery_operation_id),\n  UNIQUE (org_id,agent_id,session_id,startup_id,recovery_operation_id),\n  FOREIGN KEY (org_id,agent_id,session_id,startup_id) REFERENCES platform_session_route_startups(org_id,agent_id,session_id,startup_id),\n  FOREIGN KEY (org_id,agent_id,session_id,startup_id,previous_recovery_id) REFERENCES platform_session_route_startup_recoveries(org_id,agent_id,session_id,startup_id,recovery_operation_id),\n  FOREIGN KEY (live_startup_id,recovery_epoch,recovery_operation_id) REFERENCES platform_session_route_startups(startup_id,recovery_epoch,selected_recovery_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,admin_operation_id) REFERENCES platform_ordinary_admin_mutation_purposes(org_id,agent_id,session_id,admin_operation_id),\n  FOREIGN KEY (org_id,agent_id,session_id,admin_operation_id) REFERENCES mutations(org_id,agent_id,session_id,turn_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (admin_operation_id,owner_state) REFERENCES mutations(turn_id,status) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,abandoned_admin_operation_id) REFERENCES mutations(org_id,agent_id,session_id,turn_id),\n  FOREIGN KEY (abandoned_admin_operation_id,abandoned_status) REFERENCES mutations(turn_id,status),\n  FOREIGN KEY (org_id,agent_id,session_id,required_admin_id) REFERENCES platform_session_execution(org_id,agent_id,session_id,current_admin_operation_id) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,required_row_version) REFERENCES platform_session_execution(org_id,agent_id,session_id,row_version) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id,agent_id,session_id,required_lifecycle_state) REFERENCES platform_session_execution(org_id,agent_id,session_id,lifecycle_state) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id),\n  CHECK ((state IN ('RUNNING','CLEANING','OBSERVED') AND finished_at_ms IS NULL) OR (state IN ('COMPLETE','ABORTED','EXPIRED') AND finished_at_ms IS NOT NULL)),\n  CHECK ((state='RUNNING' AND cleanup_started_at_ms IS NULL) OR (state IN ('CLEANING','OBSERVED','COMPLETE') AND cleanup_started_at_ms IS NOT NULL) OR state IN ('ABORTED','EXPIRED')),\n  CHECK ((recovery_epoch=1 AND previous_recovery_id IS NULL) OR (recovery_epoch>1 AND previous_recovery_id IS NOT NULL))\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_session_route_startup_recoveries_birth_exact", "platform_session_route_startup_recoveries", "CREATE TRIGGER platform_session_route_startup_recoveries_birth_exact BEFORE INSERT ON platform_session_route_startup_recoveries\nWHEN NEW.state<>'RUNNING' OR NEW.cleanup_outcome IS NOT NULL OR NEW.observed_container_id IS NOT NULL OR NEW.observed_container_name IS NOT NULL OR NEW.observed_workspace_root IS NOT NULL OR NEW.observed_bootstrap_root IS NOT NULL OR NEW.observed_staging_root IS NOT NULL OR NEW.observed_image_digest IS NOT NULL OR NEW.observed_label_set_digest IS NOT NULL OR NEW.observed_mount_set_digest IS NOT NULL OR NEW.observed_running IS NOT NULL OR NEW.observation_binding_digest IS NOT NULL OR NEW.observed_at_ms IS NOT NULL OR NEW.bootstrap_residue_free IS NOT NULL OR NEW.workspace_residue_free IS NOT NULL OR NEW.staging_residue_free IS NOT NULL OR NEW.residue_checked_at_ms IS NOT NULL OR NEW.residue_binding_digest IS NOT NULL OR NEW.cleanup_started_at_ms IS NOT NULL OR NEW.created_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) OR NEW.updated_at_ms IS NOT NEW.created_at_ms OR NEW.finished_at_ms IS NOT NULL\n OR EXISTS (SELECT 1 FROM mutations WHERE turn_id IS NEW.admin_operation_id)\n OR NOT EXISTS (SELECT 1 FROM platform_session_route_startups s JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n JOIN platform_authority_state a ON a.singleton=1\n JOIN mutations old ON old.turn_id IS NEW.abandoned_admin_operation_id AND old.org_id IS s.org_id AND old.agent_id IS s.agent_id AND old.session_id IS s.session_id\n JOIN platform_ordinary_admin_mutation_purposes o ON o.admin_operation_id IS NEW.admin_operation_id AND o.org_id IS s.org_id AND o.agent_id IS s.agent_id AND o.session_id IS s.session_id\n JOIN prepared_route_startups ps ON ps.route_id IS s.route_id AND ps.session_admin_startup_id IS s.startup_id\n JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id AND w.session_admin_startup_id IS s.startup_id\n JOIN route_generations g ON g.route_id IS s.route_id JOIN route_batches b ON b.batch_id IS s.batch_id\n JOIN route_scopes scope ON scope.scope_id IS s.scope_id\n LEFT JOIN platform_session_route_startup_recoveries prior ON prior.recovery_operation_id IS s.selected_recovery_id\n WHERE s.startup_id IS NEW.startup_id AND s.org_id IS NEW.org_id AND s.agent_id IS NEW.agent_id AND s.session_id IS NEW.session_id AND NEW.batch_id IS s.batch_id AND NEW.route_id IS s.route_id AND s.state IN ('INTENDED','RECOVERING')\n AND NEW.recovery_epoch IS s.recovery_epoch+1 AND NEW.previous_recovery_id IS s.selected_recovery_id\n AND ((s.state='INTENDED' AND NEW.abandoned_admin_operation_id IS s.admin_operation_id AND p.row_version IS s.restoring_row_version+1)\n  OR (s.state='RECOVERING' AND prior.state IS NEW.abandoned_status AND prior.admin_operation_id IS NEW.abandoned_admin_operation_id\n      AND prior.finished_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND p.row_version IS prior.source_row_version+1))\n AND old.kind='ADMIN' AND old.scope_claim_id IS NULL AND old.status IS NEW.abandoned_status AND old.ended_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND ((NEW.reason='OWNER_ABORTED' AND old.status='ABORTED' AND old.admission_deployment_epoch=a.deployment_epoch AND old.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))\n OR (NEW.reason='DB_LEASE_EXPIRED' AND old.status='EXPIRED' AND old.admission_deployment_epoch=a.deployment_epoch AND old.lease_deadline_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))\n OR (NEW.reason='DEPLOYMENT_RESTORED' AND old.status='ABORTED' AND old.admission_deployment_epoch<a.deployment_epoch)) AND NEW.creator_deployment_epoch IS a.deployment_epoch\n AND p.current_admin_operation_id IS NEW.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state='RESTORING' AND p.prepared_route_id IS s.route_id AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.row_version IS NEW.source_row_version AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id\n AND ps.phase IS NEW.source_prepared_phase AND (ps.phase IN ('INTENDED','ALLOCATED','HEALTHY') OR (ps.phase='CLEANUP_REQUIRED' AND s.state='RECOVERING'\n   AND (prior.cleanup_started_at_ms IS NOT NULL OR prior.source_prepared_phase='CLEANUP_REQUIRED')))\n AND w.state IS NEW.source_restore_state AND w.state IN ('SUCCEEDED','FAILED','ABORTED','EXPIRED') AND w.mutation_id IS s.admin_operation_id\n AND g.state='PREPARED' AND b.state IS CASE WHEN ps.phase='CLEANUP_REQUIRED' THEN 'CLEANING' ELSE 'PREPARED' END AND scope.state='PREPARING' AND scope.current_batch_id IS s.batch_id AND scope.epoch IS s.scope_epoch\n AND o.purpose='RESTORE' AND o.admission_deployment_epoch IS NEW.creator_deployment_epoch AND o.expected_lifecycle_state='RESTORING'\n AND o.expected_row_version IS NEW.source_row_version AND o.expected_previous_reconciliation_id IS s.source_previous_reconciliation_id\n AND o.config_version IS s.config_version AND o.configuration_digest IS s.configuration_digest AND o.resolved_bundle_digest IS s.resolved_bundle_digest\n AND o.route_id IS NULL AND o.generation IS NULL AND o.sandbox_instance_id IS NULL AND o.route_deployment_epoch IS NULL)\nBEGIN SELECT RAISE(ABORT,'Session-local startup recovery requires its exact abandoned attempt and pending owner'); END"),
  object("trigger", "platform_session_route_startup_recoveries_no_replace", "platform_session_route_startup_recoveries", "CREATE TRIGGER platform_session_route_startup_recoveries_no_replace BEFORE INSERT ON platform_session_route_startup_recoveries\nWHEN EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries occupied WHERE occupied.recovery_operation_id IS NEW.recovery_operation_id OR occupied.admin_operation_id IS NEW.admin_operation_id OR (occupied.startup_id IS NEW.startup_id AND (occupied.recovery_epoch IS NEW.recovery_epoch OR occupied.state IN ('RUNNING','CLEANING','OBSERVED'))))\nBEGIN SELECT RAISE(ABORT,'Session-local startup recovery occupied identity cannot be replaced'); END"),
  object("trigger", "platform_session_route_startup_recoveries_immutable", "platform_session_route_startup_recoveries", "CREATE TRIGGER platform_session_route_startup_recoveries_immutable BEFORE UPDATE ON platform_session_route_startup_recoveries\nWHEN NEW.recovery_operation_id IS NOT OLD.recovery_operation_id\n OR NEW.org_id IS NOT OLD.org_id\n OR NEW.agent_id IS NOT OLD.agent_id\n OR NEW.session_id IS NOT OLD.session_id\n OR NEW.startup_id IS NOT OLD.startup_id\n OR NEW.batch_id IS NOT OLD.batch_id\n OR NEW.route_id IS NOT OLD.route_id\n OR NEW.recovery_epoch IS NOT OLD.recovery_epoch\n OR NEW.previous_recovery_id IS NOT OLD.previous_recovery_id\n OR NEW.admin_operation_id IS NOT OLD.admin_operation_id\n OR NEW.abandoned_admin_operation_id IS NOT OLD.abandoned_admin_operation_id\n OR NEW.abandoned_status IS NOT OLD.abandoned_status\n OR NEW.creator_deployment_epoch IS NOT OLD.creator_deployment_epoch\n OR NEW.source_row_version IS NOT OLD.source_row_version\n OR NEW.source_prepared_phase IS NOT OLD.source_prepared_phase\n OR NEW.source_restore_state IS NOT OLD.source_restore_state\n OR NEW.service_principal_id IS NOT OLD.service_principal_id\n OR NEW.trace_id IS NOT OLD.trace_id\n OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest\n OR NEW.reason IS NOT OLD.reason\n OR NEW.created_at_ms IS NOT OLD.created_at_ms\n OR NEW.updated_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) OR NEW.updated_at_ms<OLD.updated_at_ms\n OR NOT ((OLD.state='RUNNING' AND NEW.state='CLEANING' AND NEW.cleanup_started_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND NEW.finished_at_ms IS NULL AND NEW.cleanup_outcome IS OLD.cleanup_outcome AND NEW.observed_container_id IS OLD.observed_container_id AND NEW.observed_container_name IS OLD.observed_container_name AND NEW.observed_workspace_root IS OLD.observed_workspace_root AND NEW.observed_bootstrap_root IS OLD.observed_bootstrap_root AND NEW.observed_staging_root IS OLD.observed_staging_root AND NEW.observed_image_digest IS OLD.observed_image_digest AND NEW.observed_label_set_digest IS OLD.observed_label_set_digest AND NEW.observed_mount_set_digest IS OLD.observed_mount_set_digest AND NEW.observed_running IS OLD.observed_running AND NEW.observation_binding_digest IS OLD.observation_binding_digest AND NEW.observed_at_ms IS OLD.observed_at_ms AND NEW.bootstrap_residue_free IS OLD.bootstrap_residue_free AND NEW.workspace_residue_free IS OLD.workspace_residue_free AND NEW.staging_residue_free IS OLD.staging_residue_free AND NEW.residue_checked_at_ms IS OLD.residue_checked_at_ms AND NEW.residue_binding_digest IS OLD.residue_binding_digest\n   AND EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state='RESTORING' AND p.row_version IS q.source_row_version AND p.prepared_route_id IS s.route_id\n AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.recovery_operation_id IS OLD.recovery_operation_id AND q.state='RUNNING'))\n OR (OLD.state='CLEANING' AND NEW.state='OBSERVED' AND NEW.cleanup_started_at_ms IS OLD.cleanup_started_at_ms AND NEW.finished_at_ms IS NULL\n   AND EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RECOVERING' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state='RESTORING' AND p.row_version IS q.source_row_version AND p.prepared_route_id IS s.route_id\n AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.recovery_operation_id IS OLD.recovery_operation_id AND q.state='CLEANING'))\n OR (OLD.state='OBSERVED' AND NEW.state='COMPLETE' AND NEW.cleanup_started_at_ms IS OLD.cleanup_started_at_ms AND NEW.cleanup_outcome IS OLD.cleanup_outcome AND NEW.observed_container_id IS OLD.observed_container_id AND NEW.observed_container_name IS OLD.observed_container_name AND NEW.observed_workspace_root IS OLD.observed_workspace_root AND NEW.observed_bootstrap_root IS OLD.observed_bootstrap_root AND NEW.observed_staging_root IS OLD.observed_staging_root AND NEW.observed_image_digest IS OLD.observed_image_digest AND NEW.observed_label_set_digest IS OLD.observed_label_set_digest AND NEW.observed_mount_set_digest IS OLD.observed_mount_set_digest AND NEW.observed_running IS OLD.observed_running AND NEW.observation_binding_digest IS OLD.observation_binding_digest AND NEW.observed_at_ms IS OLD.observed_at_ms AND NEW.bootstrap_residue_free IS OLD.bootstrap_residue_free AND NEW.workspace_residue_free IS OLD.workspace_residue_free AND NEW.staging_residue_free IS OLD.staging_residue_free AND NEW.residue_checked_at_ms IS OLD.residue_checked_at_ms AND NEW.residue_binding_digest IS OLD.residue_binding_digest\n  AND NEW.finished_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN platform_session_route_startups s ON s.startup_id IS q.startup_id AND s.selected_recovery_id IS q.recovery_operation_id AND s.recovery_epoch IS q.recovery_epoch\n JOIN mutations m ON m.turn_id IS q.admin_operation_id JOIN platform_authority_state a ON a.singleton=1 AND a.deployment_epoch IS q.creator_deployment_epoch\n JOIN platform_session_execution p ON p.org_id IS s.org_id AND p.agent_id IS s.agent_id AND p.session_id IS s.session_id\n WHERE s.state='RETURNED_SOURCE' AND q.state='OBSERVED' AND m.kind='ADMIN' AND m.purpose='RESTORE' AND m.phase='EXCLUSIVE' AND m.status='RUNNING'\n AND m.scope_claim_id IS NULL AND m.admission_deployment_epoch IS q.creator_deployment_epoch AND m.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND p.current_admin_operation_id IS q.admin_operation_id AND p.current_turn_id IS NULL AND p.admission_state='DRAINING'\n AND p.lifecycle_state IS s.source_lifecycle_state AND p.row_version IS q.source_row_version+1\n AND p.prepared_route_id IS NULL AND p.current_route_id IS NULL AND p.current_generation IS NULL\n AND p.next_generation IS s.generation+1 AND p.workspace_version IS s.source_workspace_version AND p.workspace_manifest_id IS s.source_workspace_manifest_id AND p.transcript_version IS s.source_transcript_version AND p.cwd IS s.source_cwd AND p.agent_env_json IS s.source_agent_env_json AND p.committed_transcript_head IS s.source_transcript_head AND p.last_lifecycle_reconciliation_id IS s.source_previous_reconciliation_id AND q.recovery_operation_id IS OLD.recovery_operation_id AND EXISTS (SELECT 1 FROM route_generations g JOIN prepared_route_startups ps ON ps.route_id IS g.route_id JOIN route_batches b ON b.batch_id IS g.batch_id\n JOIN route_scopes scope ON scope.scope_id IS s.scope_id JOIN workspace_operations w ON w.operation_id IS s.workspace_restore_operation_id\n WHERE g.route_id IS s.route_id AND g.state='FAILED' AND ps.phase='FAILED' AND b.state='ABORTED'\n AND scope.state='IDLE' AND scope.epoch IS s.scope_epoch+1 AND scope.current_batch_id IS NULL AND w.state IS q.source_restore_state)))\n OR (OLD.state IN ('RUNNING','CLEANING','OBSERVED') AND NEW.state IN ('ABORTED','EXPIRED') AND NEW.cleanup_started_at_ms IS OLD.cleanup_started_at_ms AND NEW.cleanup_outcome IS OLD.cleanup_outcome AND NEW.observed_container_id IS OLD.observed_container_id AND NEW.observed_container_name IS OLD.observed_container_name AND NEW.observed_workspace_root IS OLD.observed_workspace_root AND NEW.observed_bootstrap_root IS OLD.observed_bootstrap_root AND NEW.observed_staging_root IS OLD.observed_staging_root AND NEW.observed_image_digest IS OLD.observed_image_digest AND NEW.observed_label_set_digest IS OLD.observed_label_set_digest AND NEW.observed_mount_set_digest IS OLD.observed_mount_set_digest AND NEW.observed_running IS OLD.observed_running AND NEW.observation_binding_digest IS OLD.observation_binding_digest AND NEW.observed_at_ms IS OLD.observed_at_ms AND NEW.bootstrap_residue_free IS OLD.bootstrap_residue_free AND NEW.workspace_residue_free IS OLD.workspace_residue_free AND NEW.staging_residue_free IS OLD.staging_residue_free AND NEW.residue_checked_at_ms IS OLD.residue_checked_at_ms AND NEW.residue_binding_digest IS OLD.residue_binding_digest\n   AND NEW.finished_at_ms IS CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND EXISTS (SELECT 1 FROM mutations m WHERE m.turn_id IS OLD.admin_operation_id AND m.status IS NEW.state AND m.ended_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))))\nBEGIN SELECT RAISE(ABORT,'Session-local startup recovery history and result are immutable'); END"),
  object("trigger", "platform_session_route_startup_recoveries_retained", "platform_session_route_startup_recoveries", "CREATE TRIGGER platform_session_route_startup_recoveries_retained BEFORE DELETE ON platform_session_route_startup_recoveries\nBEGIN SELECT RAISE(ABORT,'Session-local startup recovery history is retained'); END"),
  object("trigger", "platform_session_route_startups_recovery_selection_exact", "platform_session_route_startups", "CREATE TRIGGER platform_session_route_startups_recovery_selection_exact BEFORE UPDATE ON platform_session_route_startups\nWHEN NEW.state='RECOVERING' AND NOT EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries q JOIN mutations original ON original.turn_id IS OLD.admin_operation_id\n WHERE q.startup_id IS OLD.startup_id AND q.recovery_operation_id IS NEW.selected_recovery_id AND q.recovery_epoch IS NEW.recovery_epoch\n AND q.previous_recovery_id IS OLD.selected_recovery_id AND q.state='RUNNING' AND q.created_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n AND original.status IS NEW.original_abandoned_status AND original.status IN ('ABORTED','EXPIRED'))\nBEGIN SELECT RAISE(ABORT,'Session-local startup recovery selection requires its exact fresh parent'); END"),
  object("table", "prepared_route_startups", "prepared_route_startups", `CREATE TABLE prepared_route_startups (
  route_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(route_id AS BLOB)) = 36 AND instr(route_id, char(0)) = 0 AND route_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_kind TEXT COLLATE BINARY NOT NULL CHECK (scope_kind IN ('FLEET', 'SESSION_LAZY')),
  batch_kind TEXT COLLATE BINARY NOT NULL CHECK (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY', 'SESSION_ADMIN')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  session_admin_startup_id TEXT COLLATE BINARY,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  phase TEXT COLLATE BINARY NOT NULL CHECK (phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY', 'ACTIVE', 'CLEANUP_REQUIRED', 'FAILED')),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(container_name, char(0)) = 0),
  container_id TEXT COLLATE BINARY CHECK (container_id IS NULL OR (length(CAST(container_id AS BLOB)) = 64 AND container_id NOT GLOB '*[^0-9a-f]*' AND instr(container_id, char(0)) = 0)),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  sandbox_profile_id TEXT COLLATE BINARY,
  sandbox_profile_digest TEXT COLLATE BINARY CHECK (sandbox_profile_digest IS NULL OR (length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*' AND instr(sandbox_profile_digest, char(0)) = 0)),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  host_ip TEXT COLLATE BINARY NOT NULL CHECK (host_ip IN ('127.0.0.1')),
  host_port INTEGER NOT NULL CHECK (host_port BETWEEN 1 AND 65535),
  guest_port INTEGER NOT NULL CHECK (guest_port = 9090),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  health_policy_ttl_ms INTEGER NOT NULL CHECK (health_policy_ttl_ms >= 1),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  allocation_observed_at_ms INTEGER CHECK (allocation_observed_at_ms IS NULL OR allocation_observed_at_ms >= 0),
  allocation_running INTEGER CHECK (allocation_running IS NULL OR allocation_running = 0),
  allocation_paused INTEGER CHECK (allocation_paused IS NULL OR allocation_paused = 0),
  allocation_binding_digest TEXT COLLATE BINARY CHECK (allocation_binding_digest IS NULL OR (length(CAST(allocation_binding_digest AS BLOB)) = 64 AND allocation_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(allocation_binding_digest, char(0)) = 0)),
  health_observed_at_ms INTEGER CHECK (health_observed_at_ms IS NULL OR health_observed_at_ms >= 0),
  health_deadline_at_ms INTEGER CHECK (health_deadline_at_ms IS NULL OR health_deadline_at_ms >= 0),
  health_binding_digest TEXT COLLATE BINARY CHECK (health_binding_digest IS NULL OR (length(CAST(health_binding_digest AS BLOB)) = 64 AND health_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_binding_digest, char(0)) = 0)),
  health_authenticated INTEGER CHECK (health_authenticated IS NULL OR health_authenticated = 1),
  health_observation_json TEXT COLLATE BINARY CHECK (health_observation_json IS NULL OR (length(CAST(health_observation_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(health_observation_json, char(0)) = 0)),
  health_observation_digest TEXT COLLATE BINARY CHECK (health_observation_digest IS NULL OR (length(CAST(health_observation_digest AS BLOB)) = 64 AND health_observation_digest NOT GLOB '*[^0-9a-f]*' AND instr(health_observation_digest, char(0)) = 0)),
  health_running INTEGER CHECK (health_running IS NULL OR health_running = 1),
  health_paused INTEGER CHECK (health_paused IS NULL OR health_paused = 0),
  cleanup_reason TEXT COLLATE BINARY CHECK (cleanup_reason IS NULL OR (cleanup_reason IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY'))),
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
  required_preparation_batch_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN phase IN ('INTENDED','ALLOCATED','HEALTHY') THEN 'PREPARED'
      WHEN phase='CLEANUP_REQUIRED' THEN 'CLEANING' END
  ) VIRTUAL,
  required_cleanup_route_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN phase='CLEANUP_REQUIRED' AND batch_kind<>'SESSION_ADMIN' THEN route_id END
  ) VIRTUAL,
  required_session_return_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN batch_kind='SESSION_ADMIN' AND phase='FAILED' THEN 'RETURNED_SOURCE' END) VIRTUAL,
  required_session_cleanup_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN phase='CLEANUP_REQUIRED' AND batch_kind='SESSION_ADMIN' THEN 'CLEANING' END) VIRTUAL,
  FOREIGN KEY (session_admin_startup_id,required_session_return_state) REFERENCES platform_session_route_startups(startup_id,state) DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (route_id,phase),
  FOREIGN KEY (session_admin_startup_id,required_session_cleanup_state) REFERENCES platform_session_route_startup_recoveries(live_startup_id,cleanup_binding_state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (batch_id, required_preparation_batch_state)
    REFERENCES route_batches(batch_id, state) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (batch_id, required_cleanup_route_id)
    REFERENCES prepared_route_startup_cleanup_routes(batch_id, route_id) DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,session_admin_startup_id),
  CHECK ((batch_kind IS 'SESSION_ADMIN' AND session_admin_startup_id IS NOT NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL) OR (batch_kind IS NOT 'SESSION_ADMIN' AND session_admin_startup_id IS NULL)),
  FOREIGN KEY (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,session_admin_startup_id) REFERENCES platform_session_route_startups(org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,startup_id) DEFERRABLE INITIALLY DEFERRED,
  PRIMARY KEY (route_id),
  UNIQUE (org_id, agent_id, session_id, route_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id),
  UNIQUE (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id),
  UNIQUE (bootstrap_mount_source),
  UNIQUE (workspace_mount_source),
  UNIQUE (container_name),
  UNIQUE (container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch)
    REFERENCES route_generations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (sandbox_profile_id, sandbox_profile_digest, image_digest)
    REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, failed_recovery_operation_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, prepared_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, recovery_operation_id),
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
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ROUTE'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(route_id AS BLOB))
    ),
  CHECK ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NULL AND sandbox_profile_digest IS NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_ADMIN' AND session_lazy_startup_id IS NULL AND session_admin_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)
    OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND sandbox_profile_id IS NOT NULL AND sandbox_profile_digest IS NOT NULL)),
  CHECK (scope_kind = 'FLEET' OR rotate_operation_id IS NULL),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL) OR (container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL) OR (health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms)),
  CHECK ((phase = 'INTENDED' AND container_id IS NULL AND allocation_observed_at_ms IS NULL AND allocation_running IS NULL AND allocation_paused IS NULL AND allocation_binding_digest IS NULL AND health_deadline_at_ms IS NULL AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase = 'ALLOCATED' AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NULL AND health_observation_json IS NULL AND health_observation_digest IS NULL AND health_observed_at_ms IS NULL AND health_running IS NULL AND health_paused IS NULL AND health_binding_digest IS NULL AND cleanup_reason IS NULL)
    OR (phase IN ('HEALTHY', 'ACTIVE') AND container_id IS NOT NULL AND allocation_observed_at_ms IS NOT NULL AND allocation_running IS NOT NULL AND allocation_paused IS NOT NULL AND allocation_binding_digest IS NOT NULL AND health_deadline_at_ms IS NOT NULL AND allocation_running = 0 AND allocation_paused = 0 AND health_deadline_at_ms > allocation_observed_at_ms AND health_authenticated IS NOT NULL AND health_observation_json IS NOT NULL AND health_observation_digest IS NOT NULL AND health_observed_at_ms IS NOT NULL AND health_running IS NOT NULL AND health_paused IS NOT NULL AND health_binding_digest IS NOT NULL AND health_authenticated = 1 AND health_running = 1 AND health_paused = 0 AND health_observed_at_ms <= health_deadline_at_ms AND health_observed_at_ms >= allocation_observed_at_ms AND cleanup_reason IS NULL)
    OR (phase IN ('CLEANUP_REQUIRED', 'FAILED') AND cleanup_reason IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startups_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_no_replace
BEFORE INSERT ON prepared_route_startups
WHEN EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.session_lazy_startup_id IS NOT NULL AND occupied.session_lazy_startup_id IS NEW.session_lazy_startup_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.scope_kind IS NOT NULL AND occupied.scope_kind IS NEW.scope_kind AND NEW.scope_id IS NOT NULL AND occupied.scope_id IS NEW.scope_id AND NEW.scope_epoch IS NOT NULL AND occupied.scope_epoch IS NEW.scope_epoch AND NEW.batch_kind IS NOT NULL AND occupied.batch_kind IS NEW.batch_kind AND NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.batch_member_ordinal IS NOT NULL AND occupied.batch_member_ordinal IS NEW.batch_member_ordinal AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.generation IS NOT NULL AND occupied.generation IS NEW.generation AND NEW.sandbox_instance_id IS NOT NULL AND occupied.sandbox_instance_id IS NEW.sandbox_instance_id AND NEW.config_version IS NOT NULL AND occupied.config_version IS NEW.config_version AND NEW.configuration_digest IS NOT NULL AND occupied.configuration_digest IS NEW.configuration_digest AND NEW.resolved_bundle_digest IS NOT NULL AND occupied.resolved_bundle_digest IS NEW.resolved_bundle_digest AND NEW.deployment_epoch IS NOT NULL AND occupied.deployment_epoch IS NEW.deployment_epoch AND NEW.failed_recovery_operation_id IS NOT NULL AND occupied.failed_recovery_operation_id IS NEW.failed_recovery_operation_id)
  OR (NEW.bootstrap_mount_source IS NOT NULL AND occupied.bootstrap_mount_source IS NEW.bootstrap_mount_source)
  OR (NEW.workspace_mount_source IS NOT NULL AND occupied.workspace_mount_source IS NEW.workspace_mount_source)
  OR (NEW.container_name IS NOT NULL AND occupied.container_name IS NEW.container_name)
  OR (NEW.container_id IS NOT NULL AND occupied.container_id IS NEW.container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startups_storage_positive", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_storage_positive
AFTER INSERT ON prepared_route_startups
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startups_identity_immutable", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_identity_immutable
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.session_admin_startup_id IS NOT OLD.session_admin_startup_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.container_name IS NOT OLD.container_name
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.sandbox_profile_id IS NOT OLD.sandbox_profile_id
  OR NEW.sandbox_profile_digest IS NOT OLD.sandbox_profile_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.host_ip IS NOT OLD.host_ip
  OR NEW.host_port IS NOT OLD.host_port
  OR NEW.guest_port IS NOT OLD.guest_port
  OR NEW.transport IS NOT OLD.transport
  OR NEW.health_policy_ttl_ms IS NOT OLD.health_policy_ttl_ms
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.container_id IS NOT NULL AND NEW.container_id IS NOT OLD.container_id)
  OR (OLD.allocation_observed_at_ms IS NOT NULL AND NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms)
  OR (OLD.allocation_running IS NOT NULL AND NEW.allocation_running IS NOT OLD.allocation_running)
  OR (OLD.allocation_paused IS NOT NULL AND NEW.allocation_paused IS NOT OLD.allocation_paused)
  OR (OLD.allocation_binding_digest IS NOT NULL AND NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest)
  OR (OLD.health_deadline_at_ms IS NOT NULL AND NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  OR (OLD.health_authenticated IS NOT NULL AND NEW.health_authenticated IS NOT OLD.health_authenticated)
  OR (OLD.health_observation_json IS NOT NULL AND NEW.health_observation_json IS NOT OLD.health_observation_json)
  OR (OLD.health_observation_digest IS NOT NULL AND NEW.health_observation_digest IS NOT OLD.health_observation_digest)
  OR (OLD.health_observed_at_ms IS NOT NULL AND NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms)
  OR (OLD.health_running IS NOT NULL AND NEW.health_running IS NOT OLD.health_running)
  OR (OLD.health_paused IS NOT NULL AND NEW.health_paused IS NOT OLD.health_paused)
  OR (OLD.health_binding_digest IS NOT NULL AND NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  OR (OLD.cleanup_reason IS NOT NULL AND NEW.cleanup_reason IS NOT OLD.cleanup_reason)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startups_retained", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_retained
BEFORE DELETE ON prepared_route_startups
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startups_birth_shape", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_birth_shape
BEFORE INSERT ON prepared_route_startups
WHEN NOT (NEW.phase = 'INTENDED' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startups_birth_source", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_birth_source
BEFORE INSERT ON prepared_route_startups
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  JOIN route_generations AS g ON g.org_id IS p.org_id AND g.agent_id IS p.agent_id AND g.session_id IS p.session_id
  JOIN route_batches AS b ON b.batch_id IS g.batch_id
  JOIN platform_authority_state AS a ON a.singleton = 1
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND p.workspace_version IS NEW.workspace_revision AND p.workspace_manifest_id IS NEW.workspace_manifest_id
    AND g.route_id IS NEW.route_id AND g.state IS 'PREPARED' AND b.state IS 'PREPARED'
    AND a.deployment_epoch IS NEW.deployment_epoch
    AND ((NEW.scope_kind IS 'FLEET' AND EXISTS (
      SELECT 1 FROM fleet_deployment_bindings AS binding
      WHERE binding.binding_id IS b.binding_id AND binding.binding_digest IS b.binding_digest
        AND binding.publication_epoch IS b.binding_publication_epoch
        AND binding.full_image_identity IS 'sha256:' || NEW.image_digest
    )) OR (NEW.scope_kind IS 'SESSION_LAZY' AND EXISTS (
      SELECT 1 FROM platform_sandbox_profiles AS profile
      WHERE profile.sandbox_profile_id IS NEW.sandbox_profile_id AND profile.sandbox_profile_digest IS NEW.sandbox_profile_digest
        AND profile.base_image_digest IS NEW.image_digest
        AND a.active_sandbox_profile_id IS profile.sandbox_profile_id
        AND a.active_sandbox_profile_digest IS profile.sandbox_profile_digest
    )))
)
BEGIN SELECT RAISE(ABORT, 'startup birth source is not current and exact'); END`),
  object("trigger", "prepared_route_startups_allocation_clock", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_allocation_clock
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'ALLOCATED' AND (
  NEW.allocation_observed_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
  OR NEW.allocation_observed_at_ms < OLD.created_at_ms
  OR NEW.health_deadline_at_ms IS NOT min(
    (SELECT prepare_expires_at_ms FROM route_batches WHERE batch_id IS NEW.batch_id),
    NEW.allocation_observed_at_ms + NEW.health_policy_ttl_ms)
  OR NEW.health_deadline_at_ms <= NEW.allocation_observed_at_ms
)
BEGIN SELECT RAISE(ABORT, 'allocation requires the database clock and bounded deadline'); END`),
  object("trigger", "prepared_route_startups_health_clock", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_health_clock
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'HEALTHY' AND (
  CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) > OLD.health_deadline_at_ms
  OR NEW.health_observed_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
)
BEGIN SELECT RAISE(ABORT, 'Health recording must precede its durable deadline'); END`),
  object("trigger", "prepared_route_startups_active_route", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_active_route
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.phase IS 'ACTIVE' AND (
  NEW.updated_at_ms IS NOT max(OLD.updated_at_ms, CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))
  OR NOT EXISTS (
    SELECT 1 FROM route_generations AS g
    JOIN platform_session_execution AS p ON p.org_id IS g.org_id AND p.agent_id IS g.agent_id AND p.session_id IS g.session_id
    JOIN route_batches AS b ON b.batch_id IS g.batch_id
    JOIN route_scopes AS scope ON scope.scope_id IS b.scope_id
    WHERE g.route_id IS NEW.route_id AND g.state IS 'ACTIVE'
      AND p.lifecycle_state IS 'HOT' AND p.current_route_id IS g.route_id AND p.current_generation IS g.generation
      AND b.state IS 'PREPARED' AND b.prepare_expires_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND scope.state IS 'PREPARING' AND scope.current_batch_id IS b.batch_id AND scope.epoch IS b.scope_epoch
      AND NEW.health_deadline_at_ms >= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  )
)
BEGIN SELECT RAISE(ABORT, 'startup activation requires its active route and Session pointer'); END`),
  object("trigger", "prepared_route_startups_state_transition", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_state_transition
BEFORE UPDATE ON prepared_route_startups
WHEN NOT ((OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED') OR (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY')
  OR (OLD.phase = 'HEALTHY' AND NEW.phase = 'ACTIVE') OR (OLD.phase IN ('INTENDED', 'ALLOCATED', 'HEALTHY') AND NEW.phase = 'CLEANUP_REQUIRED')
  OR (OLD.phase = 'CLEANUP_REQUIRED' AND NEW.phase = 'FAILED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_container_no_replace", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_container_no_replace
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.container_id IS NOT OLD.container_id AND (
 EXISTS (SELECT 1 FROM prepared_route_startups AS occupied WHERE occupied.rowid <> OLD.rowid AND occupied.container_id = NEW.container_id)
 OR EXISTS (SELECT 1 FROM platform_session_route_startup_recoveries AS occupied
   WHERE occupied.route_id IS NOT OLD.route_id AND occupied.observed_container_id IS NEW.container_id))
BEGIN SELECT RAISE(ABORT, 'startup container identity cannot replace another receipt'); END`),
  object("index", "prepared_route_startups_by_host_port", "prepared_route_startups", `CREATE INDEX prepared_route_startups_by_host_port ON prepared_route_startups(host_ip, host_port)`),
  object("table", "prepared_restore_crash_recoveries", "prepared_restore_crash_recoveries", `CREATE TABLE prepared_restore_crash_recoveries (
  restore_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(restore_recovery_operation_id AS BLOB)) = 36 AND instr(restore_recovery_operation_id, char(0)) = 0 AND restore_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cleanup_cause TEXT COLLATE BINARY NOT NULL CHECK (cleanup_cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY NOT NULL,
  expected_restore_state TEXT COLLATE BINARY NOT NULL CHECK (expected_restore_state IN ('RUNNING')),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'COMPLETED')),
  terminal_restore_result TEXT COLLATE BINARY CHECK (terminal_restore_result IS NULL OR (terminal_restore_result IN ('FINISHED', 'TRUSTED_ABORTED'))),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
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
  required_restore_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='CLAIMED' THEN 'RUNNING'
      WHEN terminal_restore_result='FINISHED' THEN 'SUCCEEDED'
      WHEN terminal_restore_result='TRUSTED_ABORTED' THEN 'ABORTED' END
  ) VIRTUAL NOT NULL,
  PRIMARY KEY (restore_recovery_operation_id),
  FOREIGN KEY (restore_operation_id, required_restore_state)
    REFERENCES workspace_operations(operation_id, state)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (org_id, agent_id, session_id, restore_recovery_operation_id),
  UNIQUE (restore_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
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
      AND rotate_child_kind COLLATE BINARY = 'RESTORE_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(restore_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'CLAIMED' AND terminal_restore_result IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND terminal_restore_result IS NOT NULL AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms))
) STRICT`),
  object("trigger", "prepared_restore_crash_recoveries_no_replace", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_no_replace
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN EXISTS (SELECT 1 FROM prepared_restore_crash_recoveries AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.restore_recovery_operation_id IS NOT NULL AND occupied.restore_recovery_operation_id IS NEW.restore_recovery_operation_id)
  OR (NEW.restore_operation_id IS NOT NULL AND occupied.restore_operation_id IS NEW.restore_operation_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_restore_crash_recoveries_storage_positive", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_storage_positive
AFTER INSERT ON prepared_restore_crash_recoveries
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_restore_crash_recoveries_identity_immutable", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_identity_immutable
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cleanup_cause IS NOT OLD.cleanup_cause
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.expected_restore_state IS NOT OLD.expected_restore_state
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.terminal_restore_result IS NOT NULL AND NEW.terminal_restore_result IS NOT OLD.terminal_restore_result)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_restore_crash_recoveries_retained", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_retained
BEFORE DELETE ON prepared_restore_crash_recoveries
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_restore_crash_recoveries_birth_shape", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_birth_shape
BEFORE INSERT ON prepared_restore_crash_recoveries
WHEN NOT (NEW.state = 'CLAIMED')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_restore_crash_recoveries_state_transition", "prepared_restore_crash_recoveries", `CREATE TRIGGER prepared_restore_crash_recoveries_state_transition
BEFORE UPDATE ON prepared_restore_crash_recoveries
WHEN NOT (OLD.state = 'CLAIMED' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("index", "prepared_restore_crash_recoveries_by_batch", "prepared_restore_crash_recoveries", `CREATE INDEX prepared_restore_crash_recoveries_by_batch ON prepared_restore_crash_recoveries(scope_id, scope_epoch, batch_id, route_id)`),
  object("table", "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_operations", `CREATE TABLE prepared_route_startup_cleanup_operations (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB)) = 36 AND instr(recovery_operation_id, char(0)) = 0 AND recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  cause TEXT COLLATE BINARY NOT NULL CHECK (cause IN ('OWNER_FAILURE', 'TRUSTED_ABANDONMENT', 'DB_EXPIRY')),
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  terminal_restore_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(terminal_restore_set_digest AS BLOB)) = 64 AND terminal_restore_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_restore_set_digest, char(0)) = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  terminal_scope_epoch INTEGER CHECK (terminal_scope_epoch IS NULL OR terminal_scope_epoch >= 1),
  terminal_result_digest TEXT COLLATE BINARY CHECK (terminal_result_digest IS NULL OR (length(CAST(terminal_result_digest AS BLOB)) = 64 AND terminal_result_digest NOT GLOB '*[^0-9a-f]*' AND instr(terminal_result_digest, char(0)) = 0)),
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
  required_batch_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN state='RUNNING' THEN 'CLEANING' ELSE 'ABORTED' END
  ) VIRTUAL NOT NULL,
  PRIMARY KEY (recovery_operation_id),
  FOREIGN KEY (batch_id, required_batch_state)
    REFERENCES route_batches(batch_id, state) DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (batch_id),
  UNIQUE (batch_id, state),
  FOREIGN KEY (scope_id)
    REFERENCES route_scopes(scope_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (service_principal_id)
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
      AND rotate_child_kind COLLATE BINARY = 'PREPARED_CLEANUP'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(recovery_operation_id AS BLOB))
    ),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((state = 'RUNNING' AND completed_at_ms IS NULL AND terminal_scope_epoch IS NULL AND terminal_result_digest IS NULL)
    OR (state = 'COMPLETED' AND completed_at_ms IS NOT NULL AND completed_at_ms >= created_at_ms AND terminal_scope_epoch IS NOT NULL AND terminal_result_digest IS NOT NULL))
) STRICT`),
  object("trigger", "prepared_route_startup_cleanup_operations_no_replace", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id)
  OR (NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_storage_positive", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_storage_positive
AFTER INSERT ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_identity_immutable", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.cause IS NOT OLD.cause
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.terminal_restore_set_digest IS NOT OLD.terminal_restore_set_digest
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
  OR (OLD.terminal_scope_epoch IS NOT NULL AND NEW.terminal_scope_epoch IS NOT OLD.terminal_scope_epoch)
  OR (OLD.terminal_result_digest IS NOT NULL AND NEW.terminal_result_digest IS NOT OLD.terminal_result_digest)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_retained", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_retained
BEFORE DELETE ON prepared_route_startup_cleanup_operations
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_birth_shape", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_operations
WHEN NOT (NEW.state = 'RUNNING' AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_state_transition", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NOT (OLD.state = 'RUNNING' AND NEW.state = 'COMPLETED')
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("table", "prepared_route_startup_cleanup_routes", "prepared_route_startup_cleanup_routes", `CREATE TABLE prepared_route_startup_cleanup_routes (
  recovery_operation_id TEXT COLLATE BINARY NOT NULL,
  ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  workspace_manifest_id TEXT COLLATE BINARY,
  workspace_revision INTEGER NOT NULL CHECK (workspace_revision >= 0),
  restore_operation_id TEXT COLLATE BINARY,
  restore_recovery_operation_id TEXT COLLATE BINARY,
  restore_terminal_result TEXT COLLATE BINARY NOT NULL CHECK (restore_terminal_result IN ('NONE', 'FINISHED', 'TRUSTED_ABORTED')),
  image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(image_digest AS BLOB)) = 64 AND image_digest NOT GLOB '*[^0-9a-f]*' AND instr(image_digest, char(0)) = 0),
  label_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_digest AS BLOB)) = 64 AND label_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(label_set_digest, char(0)) = 0),
  label_set_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(label_set_json AS BLOB)) BETWEEN 1 AND 65536 AND instr(label_set_json, char(0)) = 0),
  mount_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(mount_set_digest AS BLOB)) = 64 AND mount_set_digest NOT GLOB '*[^0-9a-f]*' AND instr(mount_set_digest, char(0)) = 0),
  transport TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(transport AS BLOB)) BETWEEN 1 AND 4096 AND instr(transport, char(0)) = 0),
  endpoint_ref TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(endpoint_ref AS BLOB)) BETWEEN 1 AND 4096 AND instr(endpoint_ref, char(0)) = 0),
  bootstrap_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bootstrap_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(bootstrap_mount_source, char(0)) = 0),
  bootstrap_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (bootstrap_mount_destination IN ('/rig-token')),
  bootstrap_mount_rw INTEGER NOT NULL CHECK (bootstrap_mount_rw = 1),
  skills_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(skills_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(skills_mount_source, char(0)) = 0),
  skills_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (skills_mount_destination IN ('/skills-src')),
  skills_mount_rw INTEGER NOT NULL CHECK (skills_mount_rw = 0),
  workspace_mount_source TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(workspace_mount_source AS BLOB)) BETWEEN 1 AND 4096 AND instr(workspace_mount_source, char(0)) = 0),
  workspace_mount_destination TEXT COLLATE BINARY NOT NULL CHECK (workspace_mount_destination IN ('/sessions/one')),
  workspace_mount_rw INTEGER NOT NULL CHECK (workspace_mount_rw = 1),
  known_container_id TEXT COLLATE BINARY CHECK (known_container_id IS NULL OR (length(CAST(known_container_id AS BLOB)) = 64 AND known_container_id NOT GLOB '*[^0-9a-f]*' AND instr(known_container_id, char(0)) = 0)),
  known_container_name TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(known_container_name AS BLOB)) BETWEEN 1 AND 255 AND instr(known_container_name, char(0)) = 0),
  known_host_ip TEXT COLLATE BINARY NOT NULL CHECK (known_host_ip IN ('127.0.0.1')),
  known_host_port INTEGER NOT NULL CHECK (known_host_port BETWEEN 1 AND 65535),
  known_guest_port INTEGER NOT NULL CHECK (known_guest_port = 9090),
  observed_running INTEGER CHECK (observed_running IS NULL OR observed_running IN (0, 1)),
  observed_paused INTEGER CHECK (observed_paused IS NULL OR observed_paused = 0),
  observed_container_binding_digest TEXT COLLATE BINARY CHECK (observed_container_binding_digest IS NULL OR (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0)),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED', 'BOUND', 'COMPUTE_REMOVED', 'RESIDUE_REMOVED', 'COMPLETED')),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
  compute_removed_at_ms INTEGER CHECK (compute_removed_at_ms IS NULL OR compute_removed_at_ms >= 0),
  residue_removed_at_ms INTEGER CHECK (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= 0),
  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms >= 0),
  PRIMARY KEY (recovery_operation_id, route_id),
  UNIQUE (org_id, agent_id, session_id, recovery_operation_id, route_id),
  UNIQUE (recovery_operation_id, ordinal),
  UNIQUE (batch_id, route_id),
  FOREIGN KEY (recovery_operation_id)
    REFERENCES prepared_route_startup_cleanup_operations(recovery_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id),
  FOREIGN KEY (org_id, agent_id, session_id, restore_recovery_operation_id)
    REFERENCES prepared_restore_crash_recoveries(org_id, agent_id, session_id, restore_recovery_operation_id),
  CHECK (restore_terminal_result IS NOT NULL AND ((restore_terminal_result = 'NONE' AND restore_operation_id IS NULL AND restore_recovery_operation_id IS NULL)
    OR (restore_terminal_result = 'FINISHED' AND restore_operation_id IS NOT NULL)
    OR (restore_terminal_result = 'TRUSTED_ABORTED' AND restore_operation_id IS NOT NULL AND restore_recovery_operation_id IS NOT NULL))),
  CHECK (transport = 'tcp://127.0.0.1:' || CAST(known_host_port AS TEXT)),
  CHECK (updated_at_ms >= created_at_ms),
  CHECK ((known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL) OR (known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0)),
  CHECK ((state = 'CLAIMED' AND known_container_id IS NULL AND observed_running IS NULL AND observed_paused IS NULL AND observed_container_binding_digest IS NULL AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'BOUND' AND known_container_id IS NOT NULL AND observed_running IS NOT NULL AND observed_paused IS NOT NULL AND observed_container_binding_digest IS NOT NULL AND observed_paused = 0 AND compute_removed_at_ms IS NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPUTE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NULL AND completed_at_ms IS NULL)
    OR (state = 'RESIDUE_REMOVED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NULL)
    OR (state = 'COMPLETED' AND compute_removed_at_ms IS NOT NULL AND residue_removed_at_ms IS NOT NULL AND completed_at_ms IS NOT NULL)),
  CHECK ((compute_removed_at_ms IS NULL OR compute_removed_at_ms >= created_at_ms) AND (residue_removed_at_ms IS NULL OR residue_removed_at_ms >= compute_removed_at_ms) AND (completed_at_ms IS NULL OR completed_at_ms >= residue_removed_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "prepared_route_startup_cleanup_routes_no_replace", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_no_replace
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_routes AS occupied WHERE (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id)
  OR (NEW.recovery_operation_id IS NOT NULL AND occupied.recovery_operation_id IS NEW.recovery_operation_id AND NEW.ordinal IS NOT NULL AND occupied.ordinal IS NEW.ordinal)
  OR (NEW.batch_id IS NOT NULL AND occupied.batch_id IS NEW.batch_id AND NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_identity_immutable", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_identity_immutable
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.recovery_operation_id IS NOT OLD.recovery_operation_id
  OR NEW.ordinal IS NOT OLD.ordinal
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.workspace_manifest_id IS NOT OLD.workspace_manifest_id
  OR NEW.workspace_revision IS NOT OLD.workspace_revision
  OR NEW.restore_operation_id IS NOT OLD.restore_operation_id
  OR NEW.restore_recovery_operation_id IS NOT OLD.restore_recovery_operation_id
  OR NEW.restore_terminal_result IS NOT OLD.restore_terminal_result
  OR NEW.image_digest IS NOT OLD.image_digest
  OR NEW.label_set_digest IS NOT OLD.label_set_digest
  OR NEW.label_set_json IS NOT OLD.label_set_json
  OR NEW.mount_set_digest IS NOT OLD.mount_set_digest
  OR NEW.transport IS NOT OLD.transport
  OR NEW.endpoint_ref IS NOT OLD.endpoint_ref
  OR NEW.bootstrap_mount_source IS NOT OLD.bootstrap_mount_source
  OR NEW.bootstrap_mount_destination IS NOT OLD.bootstrap_mount_destination
  OR NEW.bootstrap_mount_rw IS NOT OLD.bootstrap_mount_rw
  OR NEW.skills_mount_source IS NOT OLD.skills_mount_source
  OR NEW.skills_mount_destination IS NOT OLD.skills_mount_destination
  OR NEW.skills_mount_rw IS NOT OLD.skills_mount_rw
  OR NEW.workspace_mount_source IS NOT OLD.workspace_mount_source
  OR NEW.workspace_mount_destination IS NOT OLD.workspace_mount_destination
  OR NEW.workspace_mount_rw IS NOT OLD.workspace_mount_rw
  OR NEW.known_container_name IS NOT OLD.known_container_name
  OR NEW.known_host_ip IS NOT OLD.known_host_ip
  OR NEW.known_host_port IS NOT OLD.known_host_port
  OR NEW.known_guest_port IS NOT OLD.known_guest_port
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.known_container_id IS NOT NULL AND NEW.known_container_id IS NOT OLD.known_container_id)
  OR (OLD.observed_running IS NOT NULL AND NEW.observed_running IS NOT OLD.observed_running)
  OR (OLD.observed_paused IS NOT NULL AND NEW.observed_paused IS NOT OLD.observed_paused)
  OR (OLD.observed_container_binding_digest IS NOT NULL AND NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  OR (OLD.compute_removed_at_ms IS NOT NULL AND NEW.compute_removed_at_ms IS NOT OLD.compute_removed_at_ms)
  OR (OLD.residue_removed_at_ms IS NOT NULL AND NEW.residue_removed_at_ms IS NOT OLD.residue_removed_at_ms)
  OR (OLD.completed_at_ms IS NOT NULL AND NEW.completed_at_ms IS NOT OLD.completed_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_retained", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_retained
BEFORE DELETE ON prepared_route_startup_cleanup_routes
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_birth_shape", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_birth_shape
BEFORE INSERT ON prepared_route_startup_cleanup_routes
WHEN NOT (NEW.state IN ('CLAIMED', 'BOUND') AND NEW.created_at_ms = NEW.updated_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_state_transition", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_state_transition
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NOT ((OLD.state = 'CLAIMED' AND NEW.state = 'BOUND') OR (OLD.state IN ('CLAIMED', 'BOUND') AND NEW.state = 'COMPUTE_REMOVED') OR (OLD.state = 'COMPUTE_REMOVED' AND NEW.state = 'RESIDUE_REMOVED') OR (OLD.state = 'RESIDUE_REMOVED' AND NEW.state = 'COMPLETED'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_late_container_binding", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_late_container_binding
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN (NEW.known_container_id IS NOT OLD.known_container_id OR NEW.observed_running IS NOT OLD.observed_running OR NEW.observed_paused IS NOT OLD.observed_paused OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest)
  AND NOT (OLD.state = 'CLAIMED' AND NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'cleanup may bind late compute only before removal'); END`),
  object("table", "startup_orphan_recovery", "startup_orphan_recovery", `CREATE TABLE startup_orphan_recovery (
  orphan_recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(orphan_recovery_operation_id AS BLOB)) = 36 AND instr(orphan_recovery_operation_id, char(0)) = 0 AND orphan_recovery_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
  service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 4096 AND instr(reason, char(0)) = 0),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  scope_id TEXT COLLATE BINARY NOT NULL,
  scope_epoch INTEGER NOT NULL CHECK (scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY NOT NULL,
  batch_member_ordinal INTEGER NOT NULL CHECK (batch_member_ordinal >= 0),
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY NOT NULL,
  generation INTEGER NOT NULL CHECK (generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND configuration_digest NOT GLOB '*[^0-9a-f]*' AND instr(configuration_digest, char(0)) = 0),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*' AND instr(resolved_bundle_digest, char(0)) = 0),
  expected_startup_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(expected_startup_binding_digest AS BLOB)) = 64 AND expected_startup_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(expected_startup_binding_digest, char(0)) = 0),
  observed_container_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_id AS BLOB)) = 64 AND observed_container_id NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_id, char(0)) = 0),
  observed_container_binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(observed_container_binding_digest AS BLOB)) = 64 AND observed_container_binding_digest NOT GLOB '*[^0-9a-f]*' AND instr(observed_container_binding_digest, char(0)) = 0),
  observed_running INTEGER NOT NULL CHECK (observed_running IN (0, 1)),
  observed_paused INTEGER NOT NULL CHECK (observed_paused = 0),
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*' AND instr(immutable_input_digest, char(0)) = 0),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BOUND', 'REMOVED', 'ABSENT')),
  bound_at_ms INTEGER NOT NULL CHECK (bound_at_ms >= 0),
  finished_at_ms INTEGER CHECK (finished_at_ms IS NULL OR finished_at_ms >= 0),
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
  PRIMARY KEY (orphan_recovery_operation_id),
  UNIQUE (org_id, agent_id, session_id, orphan_recovery_operation_id),
  UNIQUE (route_id, observed_container_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, route_id)
    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (batch_id)
    REFERENCES route_batches(batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (service_principal_id)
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
      AND rotate_child_kind COLLATE BINARY = 'STARTUP_ORPHAN_RECOVERY'
      AND CAST(rotate_child_authority_id AS BLOB) =
          CAST(orphan_recovery_operation_id AS BLOB))
    ),
  CHECK ((state = 'BOUND' AND finished_at_ms IS NULL) OR (state IN ('REMOVED', 'ABSENT') AND finished_at_ms IS NOT NULL AND finished_at_ms >= bound_at_ms))
) STRICT`),
  object("trigger", "startup_orphan_recovery_no_replace", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_no_replace
BEFORE INSERT ON startup_orphan_recovery
WHEN EXISTS (SELECT 1 FROM startup_orphan_recovery AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.orphan_recovery_operation_id IS NOT NULL AND occupied.orphan_recovery_operation_id IS NEW.orphan_recovery_operation_id)
  OR (NEW.route_id IS NOT NULL AND occupied.route_id IS NEW.route_id AND NEW.observed_container_id IS NOT NULL AND occupied.observed_container_id IS NEW.observed_container_id))
BEGIN SELECT RAISE(ABORT, 'startup authority occupied identity cannot be replaced'); END`),
  object("trigger", "startup_orphan_recovery_storage_positive", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_storage_positive
AFTER INSERT ON startup_orphan_recovery
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'startup private storage rowid must be positive'); END`),
  object("trigger", "startup_orphan_recovery_identity_immutable", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_identity_immutable
BEFORE UPDATE ON startup_orphan_recovery
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.orphan_recovery_operation_id IS NOT OLD.orphan_recovery_operation_id
  OR NEW.service_principal_id IS NOT OLD.service_principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.reason IS NOT OLD.reason
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.expected_startup_binding_digest IS NOT OLD.expected_startup_binding_digest
  OR NEW.observed_container_id IS NOT OLD.observed_container_id
  OR NEW.observed_container_binding_digest IS NOT OLD.observed_container_binding_digest
  OR NEW.observed_running IS NOT OLD.observed_running
  OR NEW.observed_paused IS NOT OLD.observed_paused
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.bound_at_ms IS NOT OLD.bound_at_ms
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'startup source identity is immutable'); END`),
  object("trigger", "startup_orphan_recovery_retained", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_retained
BEFORE DELETE ON startup_orphan_recovery
BEGIN SELECT RAISE(ABORT, 'startup authority is retained'); END`),
  object("trigger", "startup_orphan_recovery_birth_shape", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_birth_shape
BEFORE INSERT ON startup_orphan_recovery
WHEN NOT (NEW.state = 'BOUND')
BEGIN SELECT RAISE(ABORT, 'startup authority has an invalid birth state'); END`),
  object("trigger", "startup_orphan_recovery_state_transition", "startup_orphan_recovery", `CREATE TRIGGER startup_orphan_recovery_state_transition
BEFORE UPDATE ON startup_orphan_recovery
WHEN NOT (OLD.state = 'BOUND' AND NEW.state IN ('REMOVED', 'ABSENT'))
BEGIN SELECT RAISE(ABORT, 'startup authority transition is not monotonic'); END`),
  object("trigger", "prepared_route_startups_observation_phase", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_observation_phase
BEFORE UPDATE ON prepared_route_startups
WHEN ((NEW.container_id IS NOT OLD.container_id OR NEW.allocation_observed_at_ms IS NOT OLD.allocation_observed_at_ms OR NEW.allocation_running IS NOT OLD.allocation_running OR NEW.allocation_paused IS NOT OLD.allocation_paused OR NEW.allocation_binding_digest IS NOT OLD.allocation_binding_digest OR NEW.health_deadline_at_ms IS NOT OLD.health_deadline_at_ms)
  AND NOT (OLD.phase = 'INTENDED' AND NEW.phase = 'ALLOCATED'))
  OR ((NEW.health_authenticated IS NOT OLD.health_authenticated OR NEW.health_observation_json IS NOT OLD.health_observation_json OR NEW.health_observation_digest IS NOT OLD.health_observation_digest OR NEW.health_observed_at_ms IS NOT OLD.health_observed_at_ms OR NEW.health_running IS NOT OLD.health_running OR NEW.health_paused IS NOT OLD.health_paused OR NEW.health_binding_digest IS NOT OLD.health_binding_digest)
  AND NOT (OLD.phase = 'ALLOCATED' AND NEW.phase = 'HEALTHY'))
BEGIN SELECT RAISE(ABORT, 'startup observations belong to their exact allocation or Health transition'); END`),
  object("trigger", "prepared_route_startups_timestamp_monotonic", "prepared_route_startups", `CREATE TRIGGER prepared_route_startups_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startups
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_operations_timestamp_monotonic", "prepared_route_startup_cleanup_operations", `CREATE TRIGGER prepared_route_startup_cleanup_operations_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_operations
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("trigger", "prepared_route_startup_cleanup_routes_timestamp_monotonic", "prepared_route_startup_cleanup_routes", `CREATE TRIGGER prepared_route_startup_cleanup_routes_timestamp_monotonic
BEFORE UPDATE ON prepared_route_startup_cleanup_routes
WHEN NEW.updated_at_ms < OLD.updated_at_ms
BEGIN SELECT RAISE(ABORT, 'startup update time cannot decrease'); END`),
  object("table", "platform_claim_startup_mutation_purposes", "platform_claim_startup_mutation_purposes", "CREATE TABLE platform_claim_startup_mutation_purposes (\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(admin_operation_id AS BLOB))=36 AND instr(admin_operation_id,char(0))=0 AND admin_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch>=1),\n  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (expected_lifecycle_state IN ('HOT','CAPTURING','RESTORING')),\n  expected_row_version INTEGER NOT NULL CHECK (expected_row_version>=1),\n  expected_previous_reconciliation_id TEXT COLLATE BINARY,\n  config_version INTEGER NOT NULL CHECK (config_version>=1),\n  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB))=64 AND instr(configuration_digest,char(0))=0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),\n  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB))=64 AND instr(resolved_bundle_digest,char(0))=0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),\n  route_id TEXT COLLATE BINARY NOT NULL,\n  generation INTEGER NOT NULL CHECK (generation>=1),\n  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,\n  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch>=1),\n  base_transcript_version INTEGER NOT NULL CHECK (base_transcript_version>=0),\n  base_transcript_head_entry_id TEXT COLLATE BINARY,\n  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),\n  base_workspace_manifest_id TEXT COLLATE BINARY,\n  restore_operation_id TEXT COLLATE BINARY NOT NULL,\n  expected_startup_phase TEXT COLLATE BINARY NOT NULL CHECK (expected_startup_phase IN ('INTENDED','ALLOCATED','HEALTHY')),\n  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),\n  FOREIGN KEY (org_id, agent_id, session_id)\n    REFERENCES platform_sessions(org_id, agent_id, session_id),\n  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)\n    REFERENCES mutations(org_id, agent_id, session_id, turn_id)\n    DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)\n    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),\n  FOREIGN KEY (org_id, agent_id, session_id, base_transcript_version)\n    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),\n  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)\n    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id)\n    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),\n  FOREIGN KEY (org_id, agent_id, session_id, restore_operation_id)\n    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id)\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_claim_startup_mutation_purposes_birth_exact", "platform_claim_startup_mutation_purposes", "CREATE TRIGGER platform_claim_startup_mutation_purposes_birth_exact BEFORE INSERT ON platform_claim_startup_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\n  \n  OR NOT EXISTS (SELECT 1 FROM platform_session_execution AS p\n  JOIN platform_sessions AS product ON product.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND product.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND product.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND product.status='ACTIVE'\n  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'\n  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch\n  JOIN platform_session_transcript_versions AS t ON t.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND t.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND t.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND t.transcript_version IS NEW.base_transcript_version\n  JOIN platform_session_workspace_versions AS w ON w.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND w.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND w.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND w.workspace_version IS NEW.base_workspace_version\n  JOIN route_generations AS g ON g.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND g.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND g.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND g.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND g.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND g.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND g.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND g.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND g.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.scope_kind='FLEET' AND g.batch_kind='FLEET'\n  JOIN prepared_route_startups AS s ON s.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND s.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND s.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND s.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND s.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND s.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND s.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND s.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND s.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND s.deployment_epoch IS NEW.route_deployment_epoch AND s.scope_id IS g.scope_id AND s.scope_epoch IS g.scope_epoch\n    AND s.batch_id IS g.batch_id AND s.batch_member_ordinal IS g.batch_member_ordinal\n  JOIN route_batches AS b ON b.batch_id IS g.batch_id AND b.scope_id IS g.scope_id AND b.scope_epoch IS g.scope_epoch\n    AND b.batch_kind='FLEET' AND b.state='PREPARED'\n  JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS b.scope_claim_id\n    AND child.scope_claim_epoch IS b.scope_claim_epoch AND child.scope_id IS b.scope_id\n    AND child.child_ordinal IS b.scope_claim_child_ordinal AND child.child_kind='STARTUP_BATCH'\n    AND child.child_authority_id IS b.batch_id\n  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id\n    AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n    AND claim.kind IS child.scope_claim_kind AND claim.claim_shape IS child.scope_claim_shape\n    AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch\n    AND claim.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n  WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.current_turn_id IS NULL\n    AND p.current_admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY\n    AND p.admission_state='DRAINING' AND p.lifecycle_state IS NEW.expected_lifecycle_state\n    AND p.row_version IS NEW.expected_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id\n    AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND t.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n    AND w.workspace_manifest_id IS NEW.base_workspace_manifest_id AND g.state='PREPARED' AND p.prepared_route_id IS NEW.route_id AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.lifecycle_state='RESTORING' AND s.workspace_revision IS NEW.base_workspace_version AND s.workspace_manifest_id IS NEW.base_workspace_manifest_id AND s.phase IS NEW.expected_startup_phase AND EXISTS (SELECT 1 FROM workspace_operations AS prior JOIN mutations AS pm ON pm.turn_id=prior.mutation_id WHERE prior.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND prior.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND prior.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND prior.operation_id IS NEW.restore_operation_id AND prior.target_route_id IS NEW.route_id AND prior.kind='RESTORE' AND prior.state='SUCCEEDED' AND prior.expected_workspace_revision IS NEW.base_workspace_version AND prior.expected_manifest_id IS NEW.base_workspace_manifest_id AND pm.status='COMMITTED' AND pm.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND pm.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND pm.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND pm.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND pm.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND pm.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND pm.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND pm.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND pm.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND pm.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND pm.purpose='RESTORE'))\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding requires exact pending owner and current typed source'); END"),
  object("trigger", "platform_claim_startup_mutation_purposes_no_replace", "platform_claim_startup_mutation_purposes", "CREATE TRIGGER platform_claim_startup_mutation_purposes_no_replace BEFORE INSERT ON platform_claim_startup_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM platform_claim_startup_mutation_purposes AS occupied WHERE occupied.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND occupied.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND occupied.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND occupied.admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding cannot be replaced'); END"),
  object("trigger", "platform_claim_startup_mutation_purposes_immutable", "platform_claim_startup_mutation_purposes", "CREATE TRIGGER platform_claim_startup_mutation_purposes_immutable BEFORE UPDATE ON platform_claim_startup_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is immutable'); END"),
  object("trigger", "platform_claim_startup_mutation_purposes_retained", "platform_claim_startup_mutation_purposes", "CREATE TRIGGER platform_claim_startup_mutation_purposes_retained BEFORE DELETE ON platform_claim_startup_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is retained'); END"),
  object("table", "platform_claim_cleanup_mutation_purposes", "platform_claim_cleanup_mutation_purposes", "CREATE TABLE platform_claim_cleanup_mutation_purposes (\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(admin_operation_id AS BLOB))=36 AND instr(admin_operation_id,char(0))=0 AND admin_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch>=1),\n  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (expected_lifecycle_state IN ('HOT','CAPTURING','RESTORING')),\n  expected_row_version INTEGER NOT NULL CHECK (expected_row_version>=1),\n  expected_previous_reconciliation_id TEXT COLLATE BINARY,\n  config_version INTEGER NOT NULL CHECK (config_version>=1),\n  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB))=64 AND instr(configuration_digest,char(0))=0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),\n  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB))=64 AND instr(resolved_bundle_digest,char(0))=0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),\n  route_id TEXT COLLATE BINARY NOT NULL,\n  generation INTEGER NOT NULL CHECK (generation>=1),\n  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,\n  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch>=1),\n  base_transcript_version INTEGER NOT NULL CHECK (base_transcript_version>=0),\n  base_transcript_head_entry_id TEXT COLLATE BINARY,\n  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),\n  base_workspace_manifest_id TEXT COLLATE BINARY,\n  cleanup_operation_id TEXT COLLATE BINARY NOT NULL,\n  expected_cleanup_state TEXT COLLATE BINARY NOT NULL CHECK (expected_cleanup_state IN ('CLAIMED','BOUND','COMPUTE_REMOVED','RESIDUE_REMOVED')),\n  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),\n  FOREIGN KEY (org_id, agent_id, session_id)\n    REFERENCES platform_sessions(org_id, agent_id, session_id),\n  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)\n    REFERENCES mutations(org_id, agent_id, session_id, turn_id)\n    DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)\n    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),\n  FOREIGN KEY (org_id, agent_id, session_id, base_transcript_version)\n    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),\n  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)\n    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id)\n    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),\n  FOREIGN KEY (org_id, agent_id, session_id, cleanup_operation_id, route_id)\n    REFERENCES prepared_route_startup_cleanup_routes(org_id, agent_id, session_id, recovery_operation_id, route_id)\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_claim_cleanup_mutation_purposes_birth_exact", "platform_claim_cleanup_mutation_purposes", "CREATE TRIGGER platform_claim_cleanup_mutation_purposes_birth_exact BEFORE INSERT ON platform_claim_cleanup_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\n  \n  OR NOT EXISTS (SELECT 1 FROM platform_session_execution AS p\n  JOIN platform_sessions AS product ON product.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND product.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND product.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND product.status='ACTIVE'\n  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'\n  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch\n  JOIN platform_session_transcript_versions AS t ON t.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND t.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND t.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND t.transcript_version IS NEW.base_transcript_version\n  JOIN platform_session_workspace_versions AS w ON w.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND w.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND w.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND w.workspace_version IS NEW.base_workspace_version\n  JOIN route_generations AS g ON g.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND g.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND g.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND g.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND g.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND g.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND g.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND g.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND g.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.scope_kind='FLEET' AND g.batch_kind='FLEET'\n  JOIN prepared_route_startups AS s ON s.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND s.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND s.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND s.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND s.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND s.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND s.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND s.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND s.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND s.deployment_epoch IS NEW.route_deployment_epoch AND s.scope_id IS g.scope_id AND s.scope_epoch IS g.scope_epoch\n    AND s.batch_id IS g.batch_id AND s.batch_member_ordinal IS g.batch_member_ordinal\n  JOIN route_batches AS b ON b.batch_id IS g.batch_id AND b.scope_id IS g.scope_id AND b.scope_epoch IS g.scope_epoch\n    AND b.batch_kind='FLEET' AND b.state='CLEANING'\n  JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS b.scope_claim_id\n    AND child.scope_claim_epoch IS b.scope_claim_epoch AND child.scope_id IS b.scope_id\n    AND child.child_ordinal IS b.scope_claim_child_ordinal AND child.child_kind='STARTUP_BATCH'\n    AND child.child_authority_id IS b.batch_id\n  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id\n    AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n    AND claim.kind IS child.scope_claim_kind AND claim.claim_shape IS child.scope_claim_shape\n    AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch\n    AND claim.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n  WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.current_turn_id IS NULL\n    AND p.current_admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY\n    AND p.admission_state='DRAINING' AND p.lifecycle_state IS NEW.expected_lifecycle_state\n    AND p.row_version IS NEW.expected_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id\n    AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND t.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n    AND w.workspace_manifest_id IS NEW.base_workspace_manifest_id AND g.state='PREPARED' AND p.prepared_route_id IS NEW.route_id AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.lifecycle_state='RESTORING' AND s.workspace_revision IS NEW.base_workspace_version AND s.workspace_manifest_id IS NEW.base_workspace_manifest_id AND s.phase='CLEANUP_REQUIRED' AND EXISTS (SELECT 1 FROM prepared_route_startup_cleanup_routes AS cr JOIN prepared_route_startup_cleanup_operations AS co ON co.recovery_operation_id=cr.recovery_operation_id WHERE cr.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND cr.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND cr.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND cr.route_id IS NEW.route_id AND cr.recovery_operation_id IS NEW.cleanup_operation_id AND cr.state IS NEW.expected_cleanup_state AND co.state='RUNNING' AND co.batch_id IS g.batch_id AND co.scope_id IS g.scope_id) AND NOT EXISTS (SELECT 1 FROM workspace_operations AS unresolved WHERE unresolved.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND unresolved.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND unresolved.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND unresolved.target_route_id IS NEW.route_id AND unresolved.kind='RESTORE' AND unresolved.state='RUNNING'))\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding requires exact pending owner and current typed source'); END"),
  object("trigger", "platform_claim_cleanup_mutation_purposes_no_replace", "platform_claim_cleanup_mutation_purposes", "CREATE TRIGGER platform_claim_cleanup_mutation_purposes_no_replace BEFORE INSERT ON platform_claim_cleanup_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM platform_claim_cleanup_mutation_purposes AS occupied WHERE occupied.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND occupied.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND occupied.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND occupied.admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding cannot be replaced'); END"),
  object("trigger", "platform_claim_cleanup_mutation_purposes_immutable", "platform_claim_cleanup_mutation_purposes", "CREATE TRIGGER platform_claim_cleanup_mutation_purposes_immutable BEFORE UPDATE ON platform_claim_cleanup_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is immutable'); END"),
  object("trigger", "platform_claim_cleanup_mutation_purposes_retained", "platform_claim_cleanup_mutation_purposes", "CREATE TRIGGER platform_claim_cleanup_mutation_purposes_retained BEFORE DELETE ON platform_claim_cleanup_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is retained'); END"),
]);
export const SESSION_STARTUP_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-startup-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_STARTUP_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
