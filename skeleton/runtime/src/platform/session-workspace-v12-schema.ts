/**
 * Isolated Stage-4 complete Workspace declarations and local reject-only guards.
 * Candidate birth and allocator advance are structurally coupled; full cross-owner closure remains annex work.
 * No allocation, PUT, restore, publication, expiry or GC workflow is exported.
 */
import type { PublicationFragment, PublicationMutationSql } from "./control-plane-publication-kernel.ts";
export interface SessionWorkspaceSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}
function object(type: SessionWorkspaceSchemaObjectV12["type"], name: string, table: string, sql: string): SessionWorkspaceSchemaObjectV12 {
  return Object.freeze({type, name, table, sql});
}
export const SESSION_WORKSPACE_V12_SCHEMA_OBJECTS: readonly SessionWorkspaceSchemaObjectV12[] = Object.freeze([
  object("table", "workspace_operations", "workspace_operations", `CREATE TABLE workspace_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(operation_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(operation_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('CAPTURE', 'RESTORE')),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('RUNNING', 'SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')),
  candidate_generation INTEGER CHECK (candidate_generation IS NULL OR candidate_generation >= 1),
  expected_manifest_id TEXT COLLATE BINARY,
  expected_workspace_revision INTEGER NOT NULL CHECK (expected_workspace_revision >= 0),
  principal_kind TEXT COLLATE BINARY NOT NULL CHECK (principal_kind IN ('ACTOR', 'SERVICE')),
  principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
  target_route_id TEXT COLLATE BINARY,
  retirement_id TEXT COLLATE BINARY,
  restore_destination_root TEXT COLLATE BINARY CHECK (restore_destination_root IS NULL OR (length(CAST(restore_destination_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_destination_root, char(0)) = 0)),
  restore_staging_root TEXT COLLATE BINARY CHECK (restore_staging_root IS NULL OR (length(CAST(restore_staging_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(restore_staging_root, char(0)) = 0)),
  scope_kind TEXT COLLATE BINARY CHECK (scope_kind IS NULL OR (scope_kind IN ('FLEET', 'SESSION_LAZY'))),
  batch_kind TEXT COLLATE BINARY CHECK (batch_kind IS NULL OR (batch_kind IN ('FLEET', 'SESSION_LAZY', 'FAILED_RECOVERY', 'SESSION_ADMIN'))),
  scope_id TEXT COLLATE BINARY,
  scope_epoch INTEGER CHECK (scope_epoch IS NULL OR scope_epoch >= 1),
  batch_id TEXT COLLATE BINARY,
  batch_member_ordinal INTEGER CHECK (batch_member_ordinal IS NULL OR batch_member_ordinal >= 0),
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version >= 1),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  startup_deployment_epoch INTEGER CHECK (startup_deployment_epoch IS NULL OR startup_deployment_epoch >= 1),
  session_lazy_startup_id TEXT COLLATE BINARY,
  failed_recovery_operation_id TEXT COLLATE BINARY,
  session_admin_startup_id TEXT COLLATE BINARY,
  immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 64 AND instr(immutable_input_digest, char(0)) = 0 AND immutable_input_digest NOT GLOB '*[^0-9a-f]*'),
  error_code TEXT COLLATE BINARY CHECK (error_code IS NULL OR (length(CAST(error_code AS BLOB)) BETWEEN 1 AND 1024 AND instr(error_code, char(0)) = 0)),
  error_detail TEXT COLLATE BINARY CHECK (error_detail IS NULL OR (length(CAST(error_detail AS BLOB)) BETWEEN 1 AND 65536 AND instr(error_detail, char(0)) = 0)),
  started_at_ms INTEGER NOT NULL CHECK (started_at_ms >= 0),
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
  CHECK ((batch_kind IS 'SESSION_ADMIN' AND session_admin_startup_id IS NOT NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL) OR (batch_kind IS NOT 'SESSION_ADMIN' AND session_admin_startup_id IS NULL)),
  FOREIGN KEY (org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,target_route_id,route_generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,startup_deployment_epoch,session_admin_startup_id) REFERENCES platform_session_route_startups(org_id,agent_id,session_id,scope_kind,scope_id,scope_epoch,batch_kind,batch_id,batch_member_ordinal,route_id,generation,sandbox_instance_id,config_version,configuration_digest,resolved_bundle_digest,deployment_epoch,startup_id) DEFERRABLE INITIALLY DEFERRED,
  PRIMARY KEY (operation_id),
  UNIQUE (operation_id, state),
  UNIQUE (mutation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id),
  UNIQUE (org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, candidate_generation)
    REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_generation)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, expected_workspace_revision)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id),
  FOREIGN KEY (org_id, agent_id, session_id, target_route_id, route_generation, sandbox_instance_id, startup_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, retirement_id)
    REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id),
  FOREIGN KEY (scope_id, scope_kind, scope_epoch, batch_id)
    REFERENCES route_batches(scope_id, scope_kind, scope_epoch, batch_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, session_lazy_startup_id)
    REFERENCES platform_session_lazy_startups(org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, route_id, generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, deployment_epoch, lazy_startup_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, scope_kind, scope_id, scope_epoch, batch_kind, batch_id, batch_member_ordinal, target_route_id, route_generation, sandbox_instance_id, config_version, configuration_digest, resolved_bundle_digest, startup_deployment_epoch, failed_recovery_operation_id)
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
      AND CAST(rotate_child_authority_id AS BLOB) = CAST(operation_id AS BLOB)
      AND (
        (kind COLLATE BINARY = 'CAPTURE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_CAPTURE')
        OR (kind COLLATE BINARY = 'RESTORE'
          AND rotate_child_kind COLLATE BINARY = 'WORKSPACE_RESTORE')
      ))
    ),
  CHECK ((kind = 'CAPTURE' AND candidate_generation IS NOT NULL AND scope_kind IS NULL AND scope_id IS NULL AND scope_epoch IS NULL AND batch_kind IS NULL AND batch_id IS NULL AND batch_member_ordinal IS NULL AND target_route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND startup_deployment_epoch IS NULL AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL AND restore_destination_root IS NULL AND restore_staging_root IS NULL)
    OR (kind = 'RESTORE' AND scope_kind IS NOT NULL AND scope_id IS NOT NULL AND scope_epoch IS NOT NULL AND batch_kind IS NOT NULL AND batch_id IS NOT NULL AND batch_member_ordinal IS NOT NULL AND target_route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND startup_deployment_epoch IS NOT NULL
      AND candidate_generation IS NULL AND retirement_id IS NULL AND restore_destination_root IS NOT NULL AND restore_staging_root IS NOT NULL AND restore_destination_root <> restore_staging_root
      AND ((scope_kind = 'FLEET' AND batch_kind = 'FLEET' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_LAZY' AND session_lazy_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND rotate_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'SESSION_ADMIN' AND session_lazy_startup_id IS NULL AND session_admin_startup_id IS NOT NULL AND failed_recovery_operation_id IS NULL AND rotate_operation_id IS NULL)
        OR (scope_kind = 'SESSION_LAZY' AND batch_kind = 'FAILED_RECOVERY' AND session_lazy_startup_id IS NULL AND failed_recovery_operation_id IS NOT NULL AND rotate_operation_id IS NULL)))),
  CHECK ((state = 'RUNNING' AND finished_at_ms IS NULL AND error_code IS NULL AND error_detail IS NULL) OR (state = 'SUCCEEDED' AND finished_at_ms IS NOT NULL AND error_code IS NULL AND error_detail IS NULL) OR (state IN ('FAILED', 'EXPIRED', 'ABORTED') AND finished_at_ms IS NOT NULL)),
  CHECK (finished_at_ms IS NULL OR finished_at_ms >= started_at_ms)
) STRICT`),
  object("trigger", "workspace_operation_no_replace", "workspace_operations", `CREATE TRIGGER workspace_operation_no_replace
BEFORE INSERT ON workspace_operations
WHEN EXISTS (SELECT 1 FROM workspace_operations AS occupied WHERE occupied.rowid IS NEW.rowid
  OR (NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.operation_id IS NOT NULL AND occupied.operation_id IS NEW.operation_id AND NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_operation_identity_immutable", "workspace_operations", `CREATE TRIGGER workspace_operation_identity_immutable
BEFORE UPDATE ON workspace_operations
WHEN NEW.rowid IS NOT OLD.rowid
  OR NEW.operation_id IS NOT OLD.operation_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.kind IS NOT OLD.kind
  OR NEW.expected_manifest_id IS NOT OLD.expected_manifest_id
  OR NEW.expected_workspace_revision IS NOT OLD.expected_workspace_revision
  OR NEW.principal_kind IS NOT OLD.principal_kind
  OR NEW.principal_id IS NOT OLD.principal_id
  OR NEW.trace_id IS NOT OLD.trace_id
  OR NEW.target_route_id IS NOT OLD.target_route_id
  OR NEW.retirement_id IS NOT OLD.retirement_id
  OR NEW.restore_destination_root IS NOT OLD.restore_destination_root
  OR NEW.restore_staging_root IS NOT OLD.restore_staging_root
  OR NEW.scope_kind IS NOT OLD.scope_kind
  OR NEW.batch_kind IS NOT OLD.batch_kind
  OR NEW.scope_id IS NOT OLD.scope_id
  OR NEW.scope_epoch IS NOT OLD.scope_epoch
  OR NEW.batch_id IS NOT OLD.batch_id
  OR NEW.batch_member_ordinal IS NOT OLD.batch_member_ordinal
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.startup_deployment_epoch IS NOT OLD.startup_deployment_epoch
  OR NEW.session_lazy_startup_id IS NOT OLD.session_lazy_startup_id
  OR NEW.failed_recovery_operation_id IS NOT OLD.failed_recovery_operation_id
  OR NEW.session_admin_startup_id IS NOT OLD.session_admin_startup_id
  OR NEW.immutable_input_digest IS NOT OLD.immutable_input_digest
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
  OR NEW.candidate_generation IS NOT OLD.candidate_generation
  OR (OLD.finished_at_ms IS NOT NULL AND NEW.finished_at_ms IS NOT OLD.finished_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_operation_retained", "workspace_operations", `CREATE TRIGGER workspace_operation_retained
BEFORE DELETE ON workspace_operations
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_operation_storage_positive", "workspace_operations", `CREATE TRIGGER workspace_operation_storage_positive
AFTER INSERT ON workspace_operations
WHEN NEW.rowid <= 0
BEGIN SELECT RAISE(ABORT, 'Workspace private rowid must be positive'); END`),
  object("trigger", "workspace_operation_birth_shape", "workspace_operations", `CREATE TRIGGER workspace_operation_birth_shape
BEFORE INSERT ON workspace_operations
WHEN NEW.state <> 'RUNNING'
BEGIN SELECT RAISE(ABORT, 'Workspace operation must begin RUNNING'); END`),
  object("trigger", "workspace_operation_state_monotonic", "workspace_operations", `CREATE TRIGGER workspace_operation_state_monotonic
BEFORE UPDATE ON workspace_operations
WHEN NOT (OLD.state = 'RUNNING' AND (NEW.state = 'RUNNING' OR NEW.state IN ('SUCCEEDED', 'FAILED', 'EXPIRED', 'ABORTED')))
BEGIN SELECT RAISE(ABORT, 'Workspace operation cannot reopen a terminal result'); END`),
  object("table", "platform_workspace_manifest_candidates", "platform_workspace_manifest_candidates", `CREATE TABLE platform_workspace_manifest_candidates (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  manifest_generation INTEGER NOT NULL CHECK (manifest_generation >= 1),
  manifest_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(manifest_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(manifest_id, char(0)) = 0),
  mutation_id TEXT COLLATE BINARY NOT NULL,
  capture_operation_id TEXT COLLATE BINARY NOT NULL,
  deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch >= 1),
  route_id TEXT COLLATE BINARY,
  route_generation INTEGER CHECK (route_generation IS NULL OR route_generation >= 1),
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER CHECK (route_deployment_epoch IS NULL OR route_deployment_epoch >= 1),
  config_version INTEGER NOT NULL CHECK (config_version >= 1),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  base_manifest_id TEXT COLLATE BINARY,
  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version >= 0),
  object_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(object_key AS BLOB)) BETWEEN 1 AND 16384 AND instr(object_key, char(0)) = 0),
  bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(bundle_digest AS BLOB)) = 64 AND instr(bundle_digest, char(0)) = 0 AND bundle_digest NOT GLOB '*[^0-9a-f]*'),
  bundle_byte_size INTEGER NOT NULL CHECK (bundle_byte_size BETWEEN 0 AND 1073741824),
  file_count INTEGER NOT NULL CHECK (file_count BETWEEN 0 AND 1000000),
  directory_count INTEGER NOT NULL CHECK (directory_count BETWEEN 0 AND 1000000),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*'),
  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('BUILDING', 'READY', 'ORPHANED', 'DELETING', 'DELETED')),
  claim_secret_hash BLOB CHECK (claim_secret_hash IS NULL OR length(claim_secret_hash) = 32),
  claim_expires_at_ms INTEGER CHECK (claim_expires_at_ms IS NULL OR claim_expires_at_ms >= 0),
  deletion_secret_hash BLOB CHECK (deletion_secret_hash IS NULL OR length(deletion_secret_hash) = 32),
  deletion_claim_expires_at_ms INTEGER CHECK (deletion_claim_expires_at_ms IS NULL OR deletion_claim_expires_at_ms >= 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  ready_at_ms INTEGER CHECK (ready_at_ms IS NULL OR ready_at_ms >= 0),
  orphaned_at_ms INTEGER CHECK (orphaned_at_ms IS NULL OR orphaned_at_ms >= 0),
  deleting_at_ms INTEGER CHECK (deleting_at_ms IS NULL OR deleting_at_ms >= 0),
  deleted_at_ms INTEGER CHECK (deleted_at_ms IS NULL OR deleted_at_ms >= 0),
  recoverable_manifest_generation INTEGER GENERATED ALWAYS AS (
    CASE WHEN state IN ('BUILDING','READY') THEN manifest_generation END
  ) VIRTUAL,
  PRIMARY KEY (org_id, agent_id, session_id, manifest_generation),
  UNIQUE (org_id, agent_id, session_id, recoverable_manifest_generation),
  UNIQUE (org_id, agent_id, session_id, manifest_id),
  UNIQUE (manifest_id),
  UNIQUE (object_key),
  UNIQUE (mutation_id),
  UNIQUE (capture_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_workspace_generation_allocators(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, mutation_id)
    REFERENCES mutations(org_id, agent_id, session_id, turn_id),
  FOREIGN KEY (org_id, agent_id, session_id, capture_operation_id, mutation_id)
    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id),
  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),
  FOREIGN KEY (org_id, agent_id, session_id, route_id, route_generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  CHECK (file_count + directory_count <= 1000000),
  CHECK ((route_id IS NULL AND route_generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL) OR (route_id IS NOT NULL AND route_generation IS NOT NULL AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL)),
  CHECK (object_key = 'org/' || lower(hex(CAST(org_id AS BLOB))) || '/agent/' || lower(hex(CAST(agent_id AS BLOB))) || '/session/' || lower(hex(CAST(session_id AS BLOB))) || '/manifest-generation/' || CAST(manifest_generation AS TEXT) || '/' || bundle_digest),
  CHECK ((state = 'BUILDING' AND claim_secret_hash IS NOT NULL AND claim_expires_at_ms IS NOT NULL AND claim_expires_at_ms > created_at_ms AND ready_at_ms IS NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'READY' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND ready_at_ms IS NOT NULL AND orphaned_at_ms IS NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'ORPHANED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETING' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NULL)
    OR (state = 'DELETED' AND claim_secret_hash IS NULL AND claim_expires_at_ms IS NULL AND orphaned_at_ms IS NOT NULL AND deleting_at_ms IS NOT NULL AND deleted_at_ms IS NOT NULL)),
  CHECK ((state = 'DELETING' AND deletion_secret_hash IS NOT NULL AND deletion_claim_expires_at_ms IS NOT NULL AND deletion_claim_expires_at_ms > deleting_at_ms) OR (state <> 'DELETING' AND deletion_secret_hash IS NULL AND deletion_claim_expires_at_ms IS NULL)),
  CHECK ((ready_at_ms IS NULL OR ready_at_ms >= created_at_ms) AND (orphaned_at_ms IS NULL OR orphaned_at_ms >= created_at_ms) AND (deleting_at_ms IS NULL OR deleting_at_ms >= orphaned_at_ms) AND (deleted_at_ms IS NULL OR deleted_at_ms >= deleting_at_ms))
) STRICT, WITHOUT ROWID`),
  object("trigger", "workspace_candidate_no_replace", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_no_replace
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN EXISTS (SELECT 1 FROM platform_workspace_manifest_candidates AS occupied WHERE (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_generation IS NOT NULL AND occupied.manifest_generation IS NEW.manifest_generation)
  OR (NEW.org_id IS NOT NULL AND occupied.org_id IS NEW.org_id AND NEW.agent_id IS NOT NULL AND occupied.agent_id IS NEW.agent_id AND NEW.session_id IS NOT NULL AND occupied.session_id IS NEW.session_id AND NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.manifest_id IS NOT NULL AND occupied.manifest_id IS NEW.manifest_id)
  OR (NEW.object_key IS NOT NULL AND occupied.object_key IS NEW.object_key)
  OR (NEW.mutation_id IS NOT NULL AND occupied.mutation_id IS NEW.mutation_id)
  OR (NEW.capture_operation_id IS NOT NULL AND occupied.capture_operation_id IS NEW.capture_operation_id))
BEGIN SELECT RAISE(ABORT, 'Workspace identity or owned object cannot be replaced'); END`),
  object("trigger", "workspace_candidate_identity_immutable", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_identity_immutable
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NEW.org_id IS NOT OLD.org_id
  OR NEW.agent_id IS NOT OLD.agent_id
  OR NEW.session_id IS NOT OLD.session_id
  OR NEW.manifest_generation IS NOT OLD.manifest_generation
  OR NEW.manifest_id IS NOT OLD.manifest_id
  OR NEW.mutation_id IS NOT OLD.mutation_id
  OR NEW.capture_operation_id IS NOT OLD.capture_operation_id
  OR NEW.deployment_epoch IS NOT OLD.deployment_epoch
  OR NEW.route_id IS NOT OLD.route_id
  OR NEW.route_generation IS NOT OLD.route_generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id
  OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest IS NOT OLD.configuration_digest
  OR NEW.resolved_bundle_digest IS NOT OLD.resolved_bundle_digest
  OR NEW.base_manifest_id IS NOT OLD.base_manifest_id
  OR NEW.base_workspace_version IS NOT OLD.base_workspace_version
  OR NEW.object_key IS NOT OLD.object_key
  OR NEW.bundle_digest IS NOT OLD.bundle_digest
  OR NEW.bundle_byte_size IS NOT OLD.bundle_byte_size
  OR NEW.file_count IS NOT OLD.file_count
  OR NEW.directory_count IS NOT OLD.directory_count
  OR NEW.base_image_digest IS NOT OLD.base_image_digest
  OR NEW.created_at_ms IS NOT OLD.created_at_ms
  OR (OLD.ready_at_ms IS NOT NULL AND NEW.ready_at_ms IS NOT OLD.ready_at_ms)
  OR (OLD.orphaned_at_ms IS NOT NULL AND NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms)
  OR (OLD.deleting_at_ms IS NOT NULL AND NEW.deleting_at_ms IS NOT OLD.deleting_at_ms)
  OR (OLD.deleted_at_ms IS NOT NULL AND NEW.deleted_at_ms IS NOT OLD.deleted_at_ms)
BEGIN SELECT RAISE(ABORT, 'Workspace source identity is immutable'); END`),
  object("trigger", "workspace_candidate_retained", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_retained
BEFORE DELETE ON platform_workspace_manifest_candidates
BEGIN SELECT RAISE(ABORT, 'Workspace authority tombstones are retained'); END`),
  object("trigger", "workspace_candidate_state_monotonic", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_state_monotonic
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN NOT ((OLD.state = 'BUILDING' AND NEW.state IN ('READY', 'ORPHANED')) OR (OLD.state = 'READY' AND NEW.state = 'ORPHANED') OR (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING') OR (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace candidate state cannot reopen or renew ownership'); END`),
  object("trigger", "workspace_candidate_birth_shape", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_birth_shape
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN NEW.state <> 'BUILDING'
BEGIN SELECT RAISE(ABORT, 'Workspace candidate must begin BUILDING'); END`),
  object("trigger", "workspace_candidate_generation_birth", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_generation_birth
BEFORE INSERT ON platform_workspace_manifest_candidates
WHEN NEW.state COLLATE BINARY IS NOT 'BUILDING'
  OR typeof(NEW.manifest_generation) <> 'integer'
  OR NEW.manifest_generation >= 9223372036854775807
  OR NEW.claim_expires_at_ms IS NULL
  OR NEW.claim_expires_at_ms <= CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
  OR NOT EXISTS (
    SELECT 1 FROM platform_workspace_generation_allocators AS allocator
    JOIN platform_session_execution AS execution
      ON execution.org_id = allocator.org_id AND execution.agent_id = allocator.agent_id
        AND execution.session_id = allocator.session_id
    JOIN mutations AS mutation
      ON mutation.org_id = allocator.org_id AND mutation.agent_id = allocator.agent_id
        AND mutation.session_id = allocator.session_id
    JOIN workspace_operations AS capture
      ON capture.org_id = mutation.org_id AND capture.agent_id = mutation.agent_id
        AND capture.session_id = mutation.session_id AND capture.mutation_id = mutation.turn_id
    JOIN platform_authority_state AS authority ON authority.singleton = 1
    WHERE allocator.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND allocator.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND allocator.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND allocator.next_manifest_generation IS NEW.manifest_generation
      AND mutation.turn_id COLLATE BINARY IS NEW.mutation_id COLLATE BINARY
      AND mutation.status COLLATE BINARY IS 'RUNNING'
      AND mutation.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)
      AND mutation.admission_deployment_epoch IS authority.deployment_epoch
      AND NEW.deployment_epoch IS authority.deployment_epoch
      AND mutation.config_version IS NEW.config_version
      AND mutation.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY
      AND mutation.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY
      AND mutation.workspace_base_version IS NEW.base_workspace_version
      AND mutation.workspace_base_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND execution.workspace_version IS NEW.base_workspace_version
      AND execution.workspace_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND mutation.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND mutation.generation IS NEW.route_generation
      AND mutation.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY
      AND mutation.route_deployment_epoch IS NEW.route_deployment_epoch
      AND execution.current_route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND execution.current_generation IS NEW.route_generation
      AND capture.operation_id COLLATE BINARY IS NEW.capture_operation_id COLLATE BINARY
      AND capture.kind COLLATE BINARY IS 'CAPTURE' AND capture.state COLLATE BINARY IS 'RUNNING'
      AND capture.candidate_generation IS NEW.manifest_generation
      AND capture.expected_manifest_id COLLATE BINARY IS NEW.base_manifest_id COLLATE BINARY
      AND capture.expected_workspace_revision IS NEW.base_workspace_version
      AND capture.trace_id COLLATE BINARY IS mutation.trace_id COLLATE BINARY
      AND (
        (mutation.kind = 'TURN' AND mutation.purpose = 'INTERACTION_TURN' AND mutation.phase IS NULL
          AND execution.current_turn_id COLLATE BINARY IS mutation.turn_id COLLATE BINARY
          AND execution.current_admin_operation_id IS NULL
          AND capture.principal_kind = 'ACTOR' AND EXISTS (
            SELECT 1 FROM platform_actor_assertions AS assertion
            WHERE assertion.assertion_id COLLATE BINARY IS mutation.actor_assertion_id COLLATE BINARY
              AND assertion.org_id = mutation.org_id AND assertion.agent_id = mutation.agent_id
              AND assertion.session_id = mutation.session_id
              AND assertion.actor_id COLLATE BINARY IS capture.principal_id COLLATE BINARY
          ))
        OR (mutation.kind='ADMIN' AND mutation.purpose IN ('HIBERNATE','ROUTE_REPLACE','ROUTE_RETIRE')
          AND mutation.phase='EXCLUSIVE' AND mutation.scope_claim_id IS NULL
          AND execution.current_admin_operation_id IS mutation.turn_id AND execution.current_turn_id IS NULL
          AND execution.lifecycle_state='CAPTURING' AND execution.admission_state='DRAINING'
          AND capture.principal_kind='SERVICE' AND capture.principal_id IS mutation.service_principal_id
          AND capture.retirement_id IS NULL AND capture.rotate_operation_id IS NULL
          AND EXISTS (SELECT 1 FROM platform_session_route_retirements retirement
            WHERE retirement.org_id IS mutation.org_id AND retirement.agent_id IS mutation.agent_id
              AND retirement.session_id IS mutation.session_id AND retirement.capture_admin_operation_id IS mutation.turn_id
              AND retirement.capture_operation_id IS capture.operation_id AND retirement.state='CAPTURING'
              AND retirement.frozen_base_image_digest IS NEW.base_image_digest))
        OR (mutation.kind = 'ADMIN' AND mutation.purpose = 'WORKSPACE_CAPTURE' AND mutation.phase = 'EXCLUSIVE'
          AND execution.current_admin_operation_id COLLATE BINARY IS mutation.turn_id COLLATE BINARY
          AND execution.current_turn_id IS NULL
          AND capture.principal_kind = 'SERVICE'
          AND capture.principal_id COLLATE BINARY IS mutation.service_principal_id COLLATE BINARY)
      )
  )
BEGIN SELECT RAISE(ABORT, 'Workspace candidate lacks its exact current allocation owner'); END`),
  object("trigger", "workspace_candidate_generation_advance", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_generation_advance
AFTER INSERT ON platform_workspace_manifest_candidates
BEGIN
  UPDATE platform_workspace_generation_allocators
  SET next_manifest_generation = next_manifest_generation + 1
  WHERE org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
    AND agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND next_manifest_generation IS NEW.manifest_generation;
  SELECT CASE WHEN changes() <> 1 THEN RAISE(ABORT, 'Workspace candidate allocation CAS lost') END;
END`),
  object("trigger", "workspace_candidate_current_proof_reverse_guard", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_current_proof_reverse_guard
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN OLD.state = 'READY' AND NEW.state <> 'READY' AND EXISTS (
  SELECT 1 FROM platform_session_execution AS execution
  JOIN platform_session_workspace_versions AS proof
    ON proof.org_id = execution.org_id AND proof.agent_id = execution.agent_id AND proof.session_id = execution.session_id
    AND proof.workspace_version = execution.workspace_version
  WHERE execution.org_id = OLD.org_id AND execution.agent_id = OLD.agent_id AND execution.session_id = OLD.session_id
    AND proof.workspace_manifest_id IS OLD.manifest_id
)
BEGIN SELECT RAISE(ABORT, 'current Workspace candidate must be detached through a newer proof first'); END`),
  object("index", "workspace_candidates_by_state", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_state ON platform_workspace_manifest_candidates(state, orphaned_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_mutation", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_mutation ON platform_workspace_manifest_candidates(mutation_id, state)`),
  object("index", "workspace_candidates_by_build_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_build_expiry ON platform_workspace_manifest_candidates(state, claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_candidates_by_delete_expiry", "platform_workspace_manifest_candidates", `CREATE INDEX workspace_candidates_by_delete_expiry ON platform_workspace_manifest_candidates(state, deletion_claim_expires_at_ms, manifest_id)`),
  object("index", "workspace_operations_by_state", "workspace_operations", `CREATE INDEX workspace_operations_by_state ON workspace_operations(state, started_at_ms, operation_id)`),
  object("trigger", "workspace_candidate_audit_phase", "platform_workspace_manifest_candidates", `CREATE TRIGGER workspace_candidate_audit_phase
BEFORE UPDATE ON platform_workspace_manifest_candidates
WHEN (NEW.ready_at_ms IS NOT OLD.ready_at_ms AND NOT (OLD.state = 'BUILDING' AND NEW.state = 'READY'))
  OR (NEW.orphaned_at_ms IS NOT OLD.orphaned_at_ms AND NOT (OLD.state IN ('BUILDING', 'READY') AND NEW.state = 'ORPHANED'))
  OR (NEW.deleting_at_ms IS NOT OLD.deleting_at_ms AND NOT (OLD.state = 'ORPHANED' AND NEW.state = 'DELETING'))
  OR (NEW.deleted_at_ms IS NOT OLD.deleted_at_ms AND NOT (OLD.state = 'DELETING' AND NEW.state = 'DELETED'))
BEGIN SELECT RAISE(ABORT, 'Workspace audit times belong to their exact state transition'); END`),
  object("table", "platform_claim_workspace_capture_mutation_purposes", "platform_claim_workspace_capture_mutation_purposes", "CREATE TABLE platform_claim_workspace_capture_mutation_purposes (\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(admin_operation_id AS BLOB))=36 AND instr(admin_operation_id,char(0))=0 AND admin_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch>=1),\n  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (expected_lifecycle_state IN ('HOT','CAPTURING','RESTORING')),\n  expected_row_version INTEGER NOT NULL CHECK (expected_row_version>=1),\n  expected_previous_reconciliation_id TEXT COLLATE BINARY,\n  config_version INTEGER NOT NULL CHECK (config_version>=1),\n  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB))=64 AND instr(configuration_digest,char(0))=0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),\n  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB))=64 AND instr(resolved_bundle_digest,char(0))=0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),\n  route_id TEXT COLLATE BINARY NOT NULL,\n  generation INTEGER NOT NULL CHECK (generation>=1),\n  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,\n  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch>=1),\n  base_transcript_version INTEGER NOT NULL CHECK (base_transcript_version>=0),\n  base_transcript_head_entry_id TEXT COLLATE BINARY,\n  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),\n  base_workspace_manifest_id TEXT COLLATE BINARY,\n  retirement_id TEXT COLLATE BINARY NOT NULL,\n  workspace_operation_id TEXT COLLATE BINARY NOT NULL,\n  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),\n  FOREIGN KEY (org_id, agent_id, session_id)\n    REFERENCES platform_sessions(org_id, agent_id, session_id),\n  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)\n    REFERENCES mutations(org_id, agent_id, session_id, turn_id)\n    DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)\n    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),\n  FOREIGN KEY (org_id, agent_id, session_id, base_transcript_version)\n    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),\n  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)\n    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),\n  FOREIGN KEY (org_id, agent_id, session_id, retirement_id)\n    REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id),\n  FOREIGN KEY (org_id, agent_id, session_id, workspace_operation_id, admin_operation_id)\n    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id)\n    DEFERRABLE INITIALLY DEFERRED\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_claim_workspace_capture_mutation_purposes_birth_exact", "platform_claim_workspace_capture_mutation_purposes", "CREATE TRIGGER platform_claim_workspace_capture_mutation_purposes_birth_exact BEFORE INSERT ON platform_claim_workspace_capture_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\n  OR EXISTS (SELECT 1 FROM workspace_operations WHERE operation_id COLLATE BINARY IS NEW.workspace_operation_id COLLATE BINARY)\n  OR NOT EXISTS (SELECT 1 FROM platform_session_execution AS p\n  JOIN platform_sessions AS product ON product.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND product.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND product.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND product.status='ACTIVE'\n  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'\n  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch\n  JOIN platform_session_transcript_versions AS t ON t.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND t.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND t.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND t.transcript_version IS NEW.base_transcript_version\n  JOIN platform_session_workspace_versions AS w ON w.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND w.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND w.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND w.workspace_version IS NEW.base_workspace_version\n  JOIN route_generations AS g ON g.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND g.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND g.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND g.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND g.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND g.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND g.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND g.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND g.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.scope_kind='FLEET' AND g.batch_kind='FLEET'\n  JOIN route_retirements AS r ON r.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND r.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND r.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND r.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND r.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND r.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND r.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND r.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND r.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND r.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND r.retirement_id IS NEW.retirement_id\n    AND r.scope_id IS g.scope_id AND r.scope_epoch IS g.scope_epoch AND r.batch_id IS g.batch_id\n  JOIN scope_drains AS b ON b.drain_id IS r.drain_id AND b.scope_id IS r.scope_id AND b.scope_epoch IS r.scope_epoch\n    AND b.batch_id IS r.batch_id AND b.deployment_epoch IS r.deployment_epoch AND b.state='DRAINING'\n  JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS b.scope_claim_id\n    AND child.scope_claim_epoch IS b.scope_claim_epoch AND child.scope_id IS b.scope_id\n    AND child.child_ordinal IS b.scope_claim_child_ordinal AND child.child_kind='DRAIN'\n    AND child.child_authority_id IS b.drain_id\n  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id\n    AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n    AND claim.kind IS child.scope_claim_kind AND claim.claim_shape IS child.scope_claim_shape\n    AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch\n    AND claim.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n  WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.current_turn_id IS NULL\n    AND p.current_admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY\n    AND p.admission_state='DRAINING' AND p.lifecycle_state IS NEW.expected_lifecycle_state\n    AND p.row_version IS NEW.expected_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id\n    AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND t.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n    AND w.workspace_manifest_id IS NEW.base_workspace_manifest_id AND g.state='DRAINING' AND p.current_route_id IS NEW.route_id AND p.current_generation IS NEW.generation AND p.prepared_route_id IS NULL AND r.state='FROZEN' AND p.lifecycle_state='CAPTURING' AND r.container_id IS NOT NULL AND r.workspace_root IS NOT NULL AND r.base_image_digest IS NOT NULL AND r.expected_workspace_revision IS NEW.base_workspace_version AND r.expected_manifest_id IS NEW.base_workspace_manifest_id)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding requires exact pending owner and current typed source'); END"),
  object("trigger", "platform_claim_workspace_capture_mutation_purposes_no_replace", "platform_claim_workspace_capture_mutation_purposes", "CREATE TRIGGER platform_claim_workspace_capture_mutation_purposes_no_replace BEFORE INSERT ON platform_claim_workspace_capture_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM platform_claim_workspace_capture_mutation_purposes AS occupied WHERE occupied.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND occupied.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND occupied.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND occupied.admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding cannot be replaced'); END"),
  object("trigger", "platform_claim_workspace_capture_mutation_purposes_immutable", "platform_claim_workspace_capture_mutation_purposes", "CREATE TRIGGER platform_claim_workspace_capture_mutation_purposes_immutable BEFORE UPDATE ON platform_claim_workspace_capture_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is immutable'); END"),
  object("trigger", "platform_claim_workspace_capture_mutation_purposes_retained", "platform_claim_workspace_capture_mutation_purposes", "CREATE TRIGGER platform_claim_workspace_capture_mutation_purposes_retained BEFORE DELETE ON platform_claim_workspace_capture_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is retained'); END"),
  object("table", "platform_claim_restore_mutation_purposes", "platform_claim_restore_mutation_purposes", "CREATE TABLE platform_claim_restore_mutation_purposes (\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  admin_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(admin_operation_id AS BLOB))=36 AND instr(admin_operation_id,char(0))=0 AND admin_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),\n  admission_deployment_epoch INTEGER NOT NULL CHECK (admission_deployment_epoch>=1),\n  expected_lifecycle_state TEXT COLLATE BINARY NOT NULL CHECK (expected_lifecycle_state IN ('HOT','CAPTURING','RESTORING')),\n  expected_row_version INTEGER NOT NULL CHECK (expected_row_version>=1),\n  expected_previous_reconciliation_id TEXT COLLATE BINARY,\n  config_version INTEGER NOT NULL CHECK (config_version>=1),\n  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB))=64 AND instr(configuration_digest,char(0))=0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),\n  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB))=64 AND instr(resolved_bundle_digest,char(0))=0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),\n  route_id TEXT COLLATE BINARY NOT NULL,\n  generation INTEGER NOT NULL CHECK (generation>=1),\n  sandbox_instance_id TEXT COLLATE BINARY NOT NULL,\n  route_deployment_epoch INTEGER NOT NULL CHECK (route_deployment_epoch>=1),\n  base_transcript_version INTEGER NOT NULL CHECK (base_transcript_version>=0),\n  base_transcript_head_entry_id TEXT COLLATE BINARY,\n  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),\n  base_workspace_manifest_id TEXT COLLATE BINARY,\n  workspace_operation_id TEXT COLLATE BINARY NOT NULL,\n  PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id),\n  FOREIGN KEY (org_id, agent_id, session_id)\n    REFERENCES platform_sessions(org_id, agent_id, session_id),\n  FOREIGN KEY (org_id, agent_id, session_id, admin_operation_id)\n    REFERENCES mutations(org_id, agent_id, session_id, turn_id)\n    DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch, config_version, configuration_digest, resolved_bundle_digest)\n    REFERENCES route_generations(org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch, config_version, configuration_digest, resolved_bundle_digest),\n  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)\n    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),\n  FOREIGN KEY (org_id, agent_id, session_id, base_transcript_version)\n    REFERENCES platform_session_transcript_versions(org_id, agent_id, session_id, transcript_version),\n  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version)\n    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),\n  FOREIGN KEY (org_id, agent_id, session_id, route_id)\n    REFERENCES prepared_route_startups(org_id, agent_id, session_id, route_id),\n  FOREIGN KEY (org_id, agent_id, session_id, workspace_operation_id, admin_operation_id)\n    REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id)\n    DEFERRABLE INITIALLY DEFERRED\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_claim_restore_mutation_purposes_birth_exact", "platform_claim_restore_mutation_purposes", "CREATE TRIGGER platform_claim_restore_mutation_purposes_birth_exact BEFORE INSERT ON platform_claim_restore_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM mutations WHERE turn_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\n  OR EXISTS (SELECT 1 FROM workspace_operations WHERE operation_id COLLATE BINARY IS NEW.workspace_operation_id COLLATE BINARY)\n  OR EXISTS (SELECT 1 FROM workspace_operations AS pending WHERE pending.target_route_id IS NEW.route_id AND pending.kind='RESTORE' AND pending.state='RUNNING')\n  OR NOT EXISTS (SELECT 1 FROM platform_session_execution AS p\n  JOIN platform_sessions AS product ON product.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND product.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND product.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND product.status='ACTIVE'\n  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id AND agent.status='ACTIVE'\n  JOIN platform_authority_state AS a ON a.singleton=1 AND a.deployment_epoch IS NEW.admission_deployment_epoch\n  JOIN platform_session_transcript_versions AS t ON t.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND t.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND t.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND t.transcript_version IS NEW.base_transcript_version\n  JOIN platform_session_workspace_versions AS w ON w.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND w.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND w.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND w.workspace_version IS NEW.base_workspace_version\n  JOIN route_generations AS g ON g.org_id COLLATE BINARY IS p.org_id COLLATE BINARY AND g.agent_id COLLATE BINARY IS p.agent_id COLLATE BINARY AND g.session_id COLLATE BINARY IS p.session_id COLLATE BINARY AND g.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND g.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND g.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND g.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND g.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND g.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND g.deployment_epoch IS NEW.route_deployment_epoch AND g.scope_kind='FLEET' AND g.batch_kind='FLEET'\n  JOIN prepared_route_startups AS s ON s.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND s.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND s.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND s.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND s.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND s.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND s.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND s.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND s.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY\n    AND s.deployment_epoch IS NEW.route_deployment_epoch AND s.scope_id IS g.scope_id AND s.scope_epoch IS g.scope_epoch\n    AND s.batch_id IS g.batch_id AND s.batch_member_ordinal IS g.batch_member_ordinal\n  JOIN route_batches AS b ON b.batch_id IS g.batch_id AND b.scope_id IS g.scope_id AND b.scope_epoch IS g.scope_epoch\n    AND b.batch_kind='FLEET' AND b.state='PREPARED'\n  JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS b.scope_claim_id\n    AND child.scope_claim_epoch IS b.scope_claim_epoch AND child.scope_id IS b.scope_id\n    AND child.child_ordinal IS b.scope_claim_child_ordinal AND child.child_kind='STARTUP_BATCH'\n    AND child.child_authority_id IS b.batch_id\n  JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id\n    AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n    AND claim.kind IS child.scope_claim_kind AND claim.claim_shape IS child.scope_claim_shape\n    AND claim.state='RUNNING' AND claim.owner_deployment_epoch IS a.deployment_epoch\n    AND claim.lease_deadline_at_ms > CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n  WHERE p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.current_turn_id IS NULL\n    AND p.current_admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY\n    AND p.admission_state='DRAINING' AND p.lifecycle_state IS NEW.expected_lifecycle_state\n    AND p.row_version IS NEW.expected_row_version AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id\n    AND p.transcript_version IS NEW.base_transcript_version AND p.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND t.committed_transcript_head IS NEW.base_transcript_head_entry_id\n    AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n    AND w.workspace_manifest_id IS NEW.base_workspace_manifest_id AND g.state='PREPARED' AND p.prepared_route_id IS NEW.route_id AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.lifecycle_state='RESTORING' AND s.workspace_revision IS NEW.base_workspace_version AND s.workspace_manifest_id IS NEW.base_workspace_manifest_id AND s.phase='INTENDED' AND s.container_id IS NULL)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding requires exact pending owner and current typed source'); END"),
  object("trigger", "platform_claim_restore_mutation_purposes_no_replace", "platform_claim_restore_mutation_purposes", "CREATE TRIGGER platform_claim_restore_mutation_purposes_no_replace BEFORE INSERT ON platform_claim_restore_mutation_purposes\nWHEN EXISTS (SELECT 1 FROM platform_claim_restore_mutation_purposes AS occupied WHERE occupied.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND occupied.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND occupied.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND occupied.admin_operation_id COLLATE BINARY IS NEW.admin_operation_id COLLATE BINARY)\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding cannot be replaced'); END"),
  object("trigger", "platform_claim_restore_mutation_purposes_immutable", "platform_claim_restore_mutation_purposes", "CREATE TRIGGER platform_claim_restore_mutation_purposes_immutable BEFORE UPDATE ON platform_claim_restore_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is immutable'); END"),
  object("trigger", "platform_claim_restore_mutation_purposes_retained", "platform_claim_restore_mutation_purposes", "CREATE TRIGGER platform_claim_restore_mutation_purposes_retained BEFORE DELETE ON platform_claim_restore_mutation_purposes\nBEGIN SELECT RAISE(ABORT, 'claim purpose binding is retained'); END"),
  object("table", "platform_workspace_capture_recoveries", "platform_workspace_capture_recoveries", "CREATE TABLE platform_workspace_capture_recoveries (\n  recovery_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(recovery_operation_id AS BLOB))=36 AND instr(recovery_operation_id,char(0))=0 AND substr(recovery_operation_id,9,1)='-' AND substr(recovery_operation_id,14,2)='-4' AND substr(recovery_operation_id,19,1)='-' AND substr(recovery_operation_id,20,1) IN ('8','9','a','b') AND substr(recovery_operation_id,24,1)='-' AND length(replace(recovery_operation_id,'-',''))=32 AND replace(recovery_operation_id,'-','') NOT GLOB '*[^0-9a-f]*'),\n  org_id TEXT COLLATE BINARY NOT NULL,\n  agent_id TEXT COLLATE BINARY NOT NULL,\n  session_id TEXT COLLATE BINARY NOT NULL,\n  capture_operation_id TEXT COLLATE BINARY NOT NULL,\n  capture_admin_operation_id TEXT COLLATE BINARY NOT NULL,\n  retirement_id TEXT COLLATE BINARY NOT NULL,\n  candidate_generation INTEGER NOT NULL CHECK (candidate_generation>0),\n  base_workspace_version INTEGER NOT NULL CHECK (base_workspace_version>=0),\n  base_workspace_manifest_id TEXT COLLATE BINARY,\n  source_cwd TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_cwd AS BLOB)) BETWEEN 1 AND 4096 AND instr(source_cwd,char(0))=0),\n  source_agent_env_json TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_agent_env_json AS BLOB)) BETWEEN 2 AND 65536 AND instr(source_agent_env_json,char(0))=0 AND json_valid(source_agent_env_json) AND json_type(source_agent_env_json)='object'),\n  source_context_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(source_context_digest AS BLOB))=64 AND instr(source_context_digest,char(0))=0 AND source_context_digest NOT GLOB '*[^0-9a-f]*'),\n  service_principal_id TEXT COLLATE BINARY NOT NULL,\n  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id,char(0))=0),\n  reason TEXT COLLATE BINARY NOT NULL CHECK (reason IN ('CAPTURE_OWNER_FAILURE','CAPTURE_DB_EXPIRY','DEPLOYMENT_RESTORED')),\n  creator_deployment_epoch INTEGER NOT NULL CHECK (creator_deployment_epoch>0),\n  state TEXT COLLATE BINARY NOT NULL CHECK (state IN ('CLAIMED','COMPLETED')),\n  terminal_capture_result TEXT COLLATE BINARY CHECK (terminal_capture_result IS NULL OR terminal_capture_result IN ('ABORTED','EXPIRED')),\n  terminal_lifecycle_state TEXT COLLATE BINARY CHECK (terminal_lifecycle_state IS NULL OR terminal_lifecycle_state IN ('HOT','COLD')),\n  created_at_ms INTEGER NOT NULL CHECK (created_at_ms>=0),\n  completed_at_ms INTEGER CHECK (completed_at_ms IS NULL OR completed_at_ms>=created_at_ms),\n  source_mutation_status TEXT COLLATE BINARY NOT NULL CHECK (source_mutation_status IN ('RUNNING','ABORTED','EXPIRED')),\n  required_running_workspace_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='CLAIMED' THEN 'RUNNING' END) VIRTUAL,\n  required_unsettled_candidate_generation INTEGER GENERATED ALWAYS AS (CASE WHEN state='CLAIMED' THEN candidate_generation END) VIRTUAL,\n  required_capturing_lifecycle_state TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='CLAIMED' THEN 'CAPTURING' END) VIRTUAL,\n  required_unsettled_mutation_status TEXT COLLATE BINARY GENERATED ALWAYS AS (CASE WHEN state='CLAIMED' THEN source_mutation_status END) VIRTUAL,\n  FOREIGN KEY (capture_admin_operation_id, required_unsettled_mutation_status) REFERENCES mutations(turn_id, status) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (capture_operation_id, required_running_workspace_state) REFERENCES workspace_operations(operation_id, state) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, session_id, required_unsettled_candidate_generation) REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, recoverable_manifest_generation) DEFERRABLE INITIALLY DEFERRED,\n  FOREIGN KEY (org_id, agent_id, session_id, required_capturing_lifecycle_state) REFERENCES platform_session_execution(org_id, agent_id, session_id, lifecycle_state) DEFERRABLE INITIALLY DEFERRED,\n  PRIMARY KEY (recovery_operation_id),\n  UNIQUE (capture_operation_id),\n  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES platform_sessions(org_id, agent_id, session_id),\n  FOREIGN KEY (org_id, agent_id, session_id, capture_operation_id, capture_admin_operation_id) REFERENCES workspace_operations(org_id, agent_id, session_id, operation_id, mutation_id),\n  FOREIGN KEY (org_id, agent_id, session_id, capture_admin_operation_id) REFERENCES mutations(org_id, agent_id, session_id, turn_id),\n  FOREIGN KEY (org_id, agent_id, session_id, retirement_id) REFERENCES route_retirements(org_id, agent_id, session_id, retirement_id),\n  FOREIGN KEY (org_id, agent_id, session_id, candidate_generation) REFERENCES platform_workspace_manifest_candidates(org_id, agent_id, session_id, manifest_generation),\n  FOREIGN KEY (org_id, agent_id, session_id, base_workspace_version) REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version),\n  FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id),\n  CHECK ((state='CLAIMED' AND terminal_capture_result IS NULL AND terminal_lifecycle_state IS NULL AND completed_at_ms IS NULL) OR (state='COMPLETED' AND terminal_capture_result IS NOT NULL AND terminal_lifecycle_state IS NOT NULL AND completed_at_ms IS NOT NULL))\n) STRICT, WITHOUT ROWID"),
  object("trigger", "platform_workspace_capture_recoveries_birth_exact", "platform_workspace_capture_recoveries", "CREATE TRIGGER platform_workspace_capture_recoveries_birth_exact BEFORE INSERT ON platform_workspace_capture_recoveries\nWHEN NEW.state IS NOT 'CLAIMED' OR NEW.created_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n OR EXISTS (SELECT 1 FROM json_each(NEW.source_agent_env_json) WHERE type<>'text' OR instr(key,char(0))<>0 OR instr(value,char(0))<>0)\n OR NOT EXISTS (SELECT 1 FROM workspace_operations AS w JOIN mutations AS m ON m.turn_id IS w.mutation_id AND m.org_id COLLATE BINARY IS w.org_id COLLATE BINARY AND m.agent_id COLLATE BINARY IS w.agent_id COLLATE BINARY AND m.session_id COLLATE BINARY IS w.session_id COLLATE BINARY\n JOIN platform_claim_workspace_capture_mutation_purposes AS binding ON binding.admin_operation_id IS m.turn_id AND binding.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND binding.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND binding.session_id COLLATE BINARY IS m.session_id COLLATE BINARY\n JOIN route_retirements AS r ON r.retirement_id IS binding.retirement_id AND r.org_id COLLATE BINARY IS binding.org_id COLLATE BINARY AND r.agent_id COLLATE BINARY IS binding.agent_id COLLATE BINARY AND r.session_id COLLATE BINARY IS binding.session_id COLLATE BINARY\n JOIN platform_workspace_manifest_candidates AS candidate ON candidate.manifest_generation IS NEW.candidate_generation AND candidate.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND candidate.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND candidate.session_id COLLATE BINARY IS m.session_id COLLATE BINARY\n JOIN platform_session_execution AS p ON p.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS m.session_id COLLATE BINARY\n JOIN platform_session_workspace_versions AS proof ON proof.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND proof.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND proof.session_id COLLATE BINARY IS m.session_id COLLATE BINARY AND proof.workspace_version IS NEW.base_workspace_version\n JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS m.scope_claim_id AND child.scope_claim_epoch IS m.scope_claim_epoch\n   AND child.scope_id IS m.scope_claim_scope_id AND child.child_ordinal IS m.scope_claim_child_ordinal AND child.child_kind='DRAIN' AND child.drain_id IS r.drain_id\n JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n JOIN platform_authority_state AS a ON a.singleton=1 AND claim.owner_deployment_epoch IS a.deployment_epoch\n WHERE m.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND m.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND m.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND m.turn_id IS NEW.capture_admin_operation_id AND m.kind='ADMIN' AND m.purpose='WORKSPACE_CAPTURE'\n   AND w.operation_id IS NEW.capture_operation_id AND w.kind='CAPTURE' AND binding.workspace_operation_id IS w.operation_id\n   AND w.retirement_id IS NEW.retirement_id AND r.retirement_id IS NEW.retirement_id AND w.candidate_generation IS NEW.candidate_generation\n   AND candidate.capture_operation_id IS w.operation_id AND candidate.mutation_id IS m.turn_id\n   AND candidate.base_workspace_version IS NEW.base_workspace_version AND candidate.base_manifest_id IS NEW.base_workspace_manifest_id\n   AND w.expected_workspace_revision IS NEW.base_workspace_version AND w.expected_manifest_id IS NEW.base_workspace_manifest_id\n   AND binding.base_workspace_version IS NEW.base_workspace_version AND binding.base_workspace_manifest_id IS NEW.base_workspace_manifest_id\n   AND proof.workspace_manifest_id IS NEW.base_workspace_manifest_id AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n   AND p.transcript_version IS m.transcript_base_version AND p.committed_transcript_head IS m.transcript_base_head\n   AND p.cwd IS NEW.source_cwd AND p.agent_env_json IS NEW.source_agent_env_json\n   AND p.current_turn_id IS NULL AND (p.current_admin_operation_id IS NULL OR p.current_admin_operation_id IS m.turn_id)\n   AND claim.state='RUNNING' AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n   AND NEW.source_mutation_status IS m.status AND NEW.creator_deployment_epoch IS a.deployment_epoch AND w.state='RUNNING' AND candidate.state IN ('BUILDING','READY')\n   AND r.state IN ('FROZEN','COMPUTE_LOST') AND p.lifecycle_state='CAPTURING' AND p.current_route_id IS m.route_id AND p.current_generation IS m.generation\n   AND (m.status IN ('ABORTED','EXPIRED') OR (m.status='RUNNING' AND (m.admission_deployment_epoch<a.deployment_epoch OR m.lease_deadline_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER))))\n   AND ((NEW.reason='CAPTURE_OWNER_FAILURE' AND m.status='ABORTED' AND m.admission_deployment_epoch IS a.deployment_epoch)\n     OR (NEW.reason='CAPTURE_DB_EXPIRY' AND m.lease_deadline_at_ms<=CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AND m.admission_deployment_epoch IS a.deployment_epoch)\n     OR (NEW.reason='DEPLOYMENT_RESTORED' AND m.admission_deployment_epoch<a.deployment_epoch)))\nBEGIN SELECT RAISE(ABORT, 'capture recovery birth requires exact failed capture and current claim'); END"),
  object("trigger", "platform_workspace_capture_recoveries_no_replace", "platform_workspace_capture_recoveries", "CREATE TRIGGER platform_workspace_capture_recoveries_no_replace BEFORE INSERT ON platform_workspace_capture_recoveries\nWHEN EXISTS (SELECT 1 FROM platform_workspace_capture_recoveries AS occupied WHERE occupied.recovery_operation_id IS NEW.recovery_operation_id OR occupied.capture_operation_id IS NEW.capture_operation_id)\nBEGIN SELECT RAISE(ABORT, 'capture recovery identity is retained'); END"),
  object("trigger", "platform_workspace_capture_recoveries_identity_immutable", "platform_workspace_capture_recoveries", "CREATE TRIGGER platform_workspace_capture_recoveries_identity_immutable BEFORE UPDATE ON platform_workspace_capture_recoveries\nWHEN NEW.source_mutation_status IS NOT OLD.source_mutation_status OR NEW.recovery_operation_id IS NOT OLD.recovery_operation_id OR NEW.org_id IS NOT OLD.org_id OR NEW.agent_id IS NOT OLD.agent_id OR NEW.session_id IS NOT OLD.session_id OR NEW.capture_operation_id IS NOT OLD.capture_operation_id OR NEW.capture_admin_operation_id IS NOT OLD.capture_admin_operation_id OR NEW.retirement_id IS NOT OLD.retirement_id OR NEW.candidate_generation IS NOT OLD.candidate_generation OR NEW.base_workspace_version IS NOT OLD.base_workspace_version OR NEW.base_workspace_manifest_id IS NOT OLD.base_workspace_manifest_id OR NEW.source_cwd IS NOT OLD.source_cwd OR NEW.source_agent_env_json IS NOT OLD.source_agent_env_json OR NEW.source_context_digest IS NOT OLD.source_context_digest OR NEW.service_principal_id IS NOT OLD.service_principal_id OR NEW.trace_id IS NOT OLD.trace_id OR NEW.reason IS NOT OLD.reason OR NEW.creator_deployment_epoch IS NOT OLD.creator_deployment_epoch OR NEW.created_at_ms IS NOT OLD.created_at_ms\nBEGIN SELECT RAISE(ABORT, 'capture recovery source and attribution are immutable'); END"),
  object("trigger", "platform_workspace_capture_recoveries_terminal_exact", "platform_workspace_capture_recoveries", "CREATE TRIGGER platform_workspace_capture_recoveries_terminal_exact BEFORE UPDATE ON platform_workspace_capture_recoveries\nWHEN OLD.state IS NOT 'CLAIMED' OR NEW.state IS NOT 'COMPLETED' OR NEW.completed_at_ms IS NOT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n OR NOT EXISTS (SELECT 1 FROM workspace_operations AS w JOIN mutations AS m ON m.turn_id IS w.mutation_id AND m.org_id COLLATE BINARY IS w.org_id COLLATE BINARY AND m.agent_id COLLATE BINARY IS w.agent_id COLLATE BINARY AND m.session_id COLLATE BINARY IS w.session_id COLLATE BINARY\n JOIN platform_claim_workspace_capture_mutation_purposes AS binding ON binding.admin_operation_id IS m.turn_id AND binding.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND binding.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND binding.session_id COLLATE BINARY IS m.session_id COLLATE BINARY\n JOIN route_retirements AS r ON r.retirement_id IS binding.retirement_id AND r.org_id COLLATE BINARY IS binding.org_id COLLATE BINARY AND r.agent_id COLLATE BINARY IS binding.agent_id COLLATE BINARY AND r.session_id COLLATE BINARY IS binding.session_id COLLATE BINARY\n JOIN platform_workspace_manifest_candidates AS candidate ON candidate.manifest_generation IS NEW.candidate_generation AND candidate.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND candidate.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND candidate.session_id COLLATE BINARY IS m.session_id COLLATE BINARY\n JOIN platform_session_execution AS p ON p.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS m.session_id COLLATE BINARY\n JOIN platform_session_workspace_versions AS proof ON proof.org_id COLLATE BINARY IS m.org_id COLLATE BINARY AND proof.agent_id COLLATE BINARY IS m.agent_id COLLATE BINARY AND proof.session_id COLLATE BINARY IS m.session_id COLLATE BINARY AND proof.workspace_version IS NEW.base_workspace_version\n JOIN fleet_scope_lifecycle_child_ref AS child ON child.scope_claim_id IS m.scope_claim_id AND child.scope_claim_epoch IS m.scope_claim_epoch\n   AND child.scope_id IS m.scope_claim_scope_id AND child.child_ordinal IS m.scope_claim_child_ordinal AND child.child_kind='DRAIN' AND child.drain_id IS r.drain_id\n JOIN fleet_scope_command_claim AS claim ON claim.claim_id IS child.scope_claim_id AND claim.claim_epoch IS child.scope_claim_epoch AND claim.scope_id IS child.scope_id\n JOIN platform_authority_state AS a ON a.singleton=1 AND claim.owner_deployment_epoch IS a.deployment_epoch\n WHERE m.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND m.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND m.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND m.turn_id IS NEW.capture_admin_operation_id AND m.kind='ADMIN' AND m.purpose='WORKSPACE_CAPTURE'\n   AND w.operation_id IS NEW.capture_operation_id AND w.kind='CAPTURE' AND binding.workspace_operation_id IS w.operation_id\n   AND w.retirement_id IS NEW.retirement_id AND r.retirement_id IS NEW.retirement_id AND w.candidate_generation IS NEW.candidate_generation\n   AND candidate.capture_operation_id IS w.operation_id AND candidate.mutation_id IS m.turn_id\n   AND candidate.base_workspace_version IS NEW.base_workspace_version AND candidate.base_manifest_id IS NEW.base_workspace_manifest_id\n   AND w.expected_workspace_revision IS NEW.base_workspace_version AND w.expected_manifest_id IS NEW.base_workspace_manifest_id\n   AND binding.base_workspace_version IS NEW.base_workspace_version AND binding.base_workspace_manifest_id IS NEW.base_workspace_manifest_id\n   AND proof.workspace_manifest_id IS NEW.base_workspace_manifest_id AND p.workspace_version IS NEW.base_workspace_version AND p.workspace_manifest_id IS NEW.base_workspace_manifest_id\n   AND p.transcript_version IS m.transcript_base_version AND p.committed_transcript_head IS m.transcript_base_head\n   AND p.cwd IS NEW.source_cwd AND p.agent_env_json IS NEW.source_agent_env_json\n   AND p.current_turn_id IS NULL AND (p.current_admin_operation_id IS NULL OR p.current_admin_operation_id IS m.turn_id)\n   AND claim.state='RUNNING' AND claim.lease_deadline_at_ms>CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)\n   AND m.status IS NEW.terminal_capture_result AND w.state IS NEW.terminal_capture_result\n   AND candidate.state='ORPHANED' AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'\n   AND p.lifecycle_state IS NEW.terminal_lifecycle_state\n   AND ((NEW.terminal_lifecycle_state='HOT' AND r.state='FROZEN' AND p.current_route_id IS m.route_id AND p.current_generation IS m.generation)\n     OR (NEW.terminal_lifecycle_state='COLD' AND r.outcome='COMPUTE_LOST' AND r.compute_lost_operation_id IS NOT NULL\n       AND r.state='CLEANED' AND p.current_route_id IS NULL AND p.current_generation IS NULL AND p.prepared_route_id IS NULL)))\nBEGIN SELECT RAISE(ABORT, 'capture recovery completion requires its exact settled graph'); END"),
  object("trigger", "platform_workspace_capture_recoveries_retained", "platform_workspace_capture_recoveries", "CREATE TRIGGER platform_workspace_capture_recoveries_retained BEFORE DELETE ON platform_workspace_capture_recoveries\nBEGIN SELECT RAISE(ABORT, 'capture recovery is retained'); END"),
]);
export const SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-workspace-v12",
  install(sql: PublicationMutationSql): void {
    for (const object of SESSION_WORKSPACE_V12_SCHEMA_OBJECTS) sql.execute(object.sql);
  },
});
