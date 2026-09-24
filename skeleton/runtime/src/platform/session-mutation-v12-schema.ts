/** Final-v12 unified Session mutation parent owned by corrected Stage 4. */
import type {
  PublicationFragment,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";

export interface SessionMutationSchemaObjectV12 {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: "mutations";
  readonly sql: string;
}

function object(
  type: SessionMutationSchemaObjectV12["type"],
  name: string,
  sql: string,
): SessionMutationSchemaObjectV12 {
  return Object.freeze({ type, name, table: "mutations" as const, sql });
}

const NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";
const TYPED_RECOVERY_OLD = "OLD.kind='ADMIN' AND (OLD.purpose='SESSION_LAZY_RECOVERY' OR (OLD.purpose='RESTORE' AND OLD.expected_lifecycle_state='FAILED' AND OLD.scope_claim_id IS NULL))";
const RECOVERY_LEASE_MIRROR = ['platform_session_lazy_startup_recoveries','platform_session_lifecycle_recovery_operations']
  .map((table,index)=>`EXISTS (SELECT 1 FROM ${table} r
    WHERE r.org_id IS OLD.org_id AND r.agent_id IS OLD.agent_id AND r.session_id IS OLD.session_id
      AND r.admin_operation_id IS OLD.turn_id AND OLD.purpose='${index===0?'SESSION_LAZY_RECOVERY':'RESTORE'}' AND r.state='RUNNING'
      AND r.lease_verifier IS NEW.lease_verifier AND r.lease_deadline_at_ms IS NEW.lease_deadline_at_ms
      AND r.owner_deployment_epoch IS (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
      AND r.lease_deadline_at_ms>${NOW} AND r.lease_deadline_at_ms<=${NOW}+60000)`).join(' OR ');
const UUID_V4 = `(length(CAST(turn_id AS BLOB)) = 36
    AND turn_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-4[0-9a-f][0-9a-f][0-9a-f]-[89ab][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]')`;

const TABLE = object("table", "mutations", `CREATE TABLE mutations (
  mutation_storage_row_id INTEGER PRIMARY KEY CHECK (mutation_storage_row_id > 0),
  turn_id TEXT COLLATE BINARY NOT NULL UNIQUE CHECK (${UUID_V4}),
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  kind TEXT COLLATE BINARY NOT NULL CHECK (kind IN ('TURN', 'ADMIN')),
  purpose TEXT COLLATE BINARY NOT NULL CHECK (purpose IN (
    'INTERACTION_TURN', 'CONFIG_RELOAD', 'COMPACTION', 'TREE_NAVIGATION',
    'RESUME_EVENT', 'HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE', 'WORKSPACE_EXPIRE',
    'SESSION_LAZY_RECOVERY', 'SCOPE_DRAIN', 'WORKSPACE_CAPTURE', 'STARTUP', 'CLEANUP'
  )),
  lease_verifier BLOB NOT NULL CHECK (typeof(lease_verifier) = 'blob' AND length(lease_verifier) = 32),
  admission_deployment_epoch INTEGER NOT NULL CHECK (
    typeof(admission_deployment_epoch) = 'integer' AND admission_deployment_epoch > 0
  ),
  service_principal_id TEXT COLLATE BINARY,
  actor_assertion_id TEXT COLLATE BINARY,
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (
    typeof(trace_id) = 'text' AND length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024
    AND instr(trace_id, char(0)) = 0
  ),
  config_version INTEGER NOT NULL CHECK (typeof(config_version) = 'integer' AND config_version > 0),
  configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(configuration_digest AS BLOB)) = 64
    AND configuration_digest NOT GLOB '*[^0-9a-f]*'
  ),
  resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (
    length(CAST(resolved_bundle_digest AS BLOB)) = 64
    AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'
  ),
  model_profile_digest TEXT COLLATE BINARY,
  route_id TEXT COLLATE BINARY,
  generation INTEGER,
  sandbox_instance_id TEXT COLLATE BINARY,
  route_deployment_epoch INTEGER,
  expected_lifecycle_state TEXT COLLATE BINARY,
  expected_row_version INTEGER,
  expected_previous_reconciliation_id TEXT COLLATE BINARY,
  scope_claim_id TEXT COLLATE BINARY,
  scope_claim_epoch INTEGER,
  scope_claim_scope_id TEXT COLLATE BINARY,
  scope_claim_child_ordinal INTEGER,
  ingress_source_application_id TEXT COLLATE BINARY,
  ingress_source_installation_id TEXT COLLATE BINARY,
  ingress_source_conversation_id TEXT COLLATE BINARY,
  ingress_source_event_id TEXT COLLATE BINARY,
  ingress_digest BLOB,
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN (
    'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED',
    'ABORTED_CRASH', 'FAILED', 'ABORTED', 'EXPIRED'
  )),
  phase TEXT COLLATE BINARY,
  lease_deadline_at_ms INTEGER NOT NULL CHECK (
    typeof(lease_deadline_at_ms) = 'integer' AND lease_deadline_at_ms >= 0
  ),
  transcript_base_head TEXT COLLATE BINARY,
  transcript_base_version INTEGER NOT NULL CHECK (
    typeof(transcript_base_version) = 'integer' AND transcript_base_version >= 0
  ),
  workspace_base_manifest_id TEXT COLLATE BINARY,
  workspace_base_version INTEGER NOT NULL CHECK (
    typeof(workspace_base_version) = 'integer' AND workspace_base_version >= 0
  ),
  next_sequence INTEGER NOT NULL CHECK (typeof(next_sequence) = 'integer' AND next_sequence > 0),
  committed_context_digest TEXT COLLATE BINARY CHECK (
    committed_context_digest IS NULL OR (
      length(CAST(committed_context_digest AS BLOB)) = 64
      AND committed_context_digest NOT GLOB '*[^0-9a-f]*'
    )
  ),
  started_at_ms INTEGER NOT NULL CHECK (typeof(started_at_ms) = 'integer' AND started_at_ms >= 0),
  ended_at_ms INTEGER CHECK (ended_at_ms IS NULL OR (typeof(ended_at_ms) = 'integer' AND ended_at_ms >= 0)),
  running_admin_operation_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN kind='ADMIN' AND status='RUNNING' THEN turn_id END
  ) VIRTUAL,
  required_running_lazy_recovery_admin_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN kind='ADMIN' AND purpose='SESSION_LAZY_RECOVERY' AND status='RUNNING' THEN turn_id END
  ) VIRTUAL,
  terminal_turn_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN kind='TURN' AND status NOT IN ('RUNNING','COMMITTING') THEN turn_id END
  ) VIRTUAL,
  required_running_failed_recovery_admin_id TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN kind='ADMIN' AND purpose='RESTORE' AND expected_lifecycle_state='FAILED'
      AND scope_claim_id IS NULL AND status='RUNNING' THEN turn_id END
  ) VIRTUAL,
  required_expired_workspace_version INTEGER GENERATED ALWAYS AS (
    CASE WHEN purpose='WORKSPACE_EXPIRE' AND status='COMMITTED' THEN workspace_base_version+1 END
  ) VIRTUAL,
  required_expired_workspace_state TEXT COLLATE BINARY GENERATED ALWAYS AS (
    CASE WHEN purpose='WORKSPACE_EXPIRE' AND status='COMMITTED' THEN 'EXPIRED' END
  ) VIRTUAL,
  FOREIGN KEY (org_id, agent_id, session_id, required_expired_workspace_version, turn_id, required_expired_workspace_state)
    REFERENCES platform_session_workspace_versions(org_id, agent_id, session_id, workspace_version, publication_mutation_id, workspace_state)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (terminal_turn_id),
  UNIQUE (org_id, agent_id, session_id, turn_id),
  UNIQUE (org_id, agent_id, session_id, running_admin_operation_id),
  UNIQUE (turn_id, status),
  UNIQUE (org_id, agent_id, session_id, turn_id, lease_verifier, lease_deadline_at_ms),
  FOREIGN KEY (org_id, agent_id, session_id, required_running_lazy_recovery_admin_id)
    REFERENCES platform_session_lazy_startup_recoveries(org_id, agent_id, session_id, running_admin_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id, required_running_failed_recovery_admin_id)
    REFERENCES platform_session_lifecycle_recovery_operations(org_id, agent_id, session_id, running_admin_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  UNIQUE (
    org_id, agent_id, session_id, turn_id,
    expected_lifecycle_state, expected_row_version
  ),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id, running_admin_operation_id)
    REFERENCES platform_session_execution(org_id, agent_id, session_id, current_admin_operation_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (scope_claim_id, scope_claim_epoch, scope_claim_scope_id, scope_claim_child_ordinal)
    REFERENCES fleet_scope_lifecycle_child_ref(scope_claim_id, scope_claim_epoch, scope_id, child_ordinal),
  FOREIGN KEY (
    org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, route_deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ) REFERENCES route_generations(
    org_id, agent_id, session_id, route_id, generation, sandbox_instance_id, deployment_epoch,
    config_version, configuration_digest, resolved_bundle_digest
  ),
  FOREIGN KEY (org_id, agent_id, session_id, expected_previous_reconciliation_id)
    REFERENCES platform_session_lifecycle_reconciliations(org_id, agent_id, session_id, reconciliation_id),
  FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
    REFERENCES platform_agent_config_versions(
      org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest
    ),
  FOREIGN KEY (model_profile_digest)
    REFERENCES platform_authority_state_model_profile(model_profile_digest),
  FOREIGN KEY (service_principal_id)
    REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertion_consumptions(assertion_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (
    org_id, agent_id, session_id,
    ingress_source_application_id, ingress_source_installation_id,
    ingress_source_conversation_id, ingress_source_event_id
  ) REFERENCES platform_interaction_events(
    org_id, agent_id, session_id,
    source_application_id, source_installation_id,
    source_conversation_id, source_event_id
  ) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (route_id IS NULL AND generation IS NULL AND sandbox_instance_id IS NULL AND route_deployment_epoch IS NULL)
    OR (route_id IS NOT NULL AND generation IS NOT NULL AND generation > 0
      AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL
      AND route_deployment_epoch > 0)
  ),
  CHECK (
    (scope_claim_id IS NULL AND scope_claim_epoch IS NULL
      AND scope_claim_scope_id IS NULL AND scope_claim_child_ordinal IS NULL)
    OR (scope_claim_id IS NOT NULL AND scope_claim_epoch IS NOT NULL AND scope_claim_epoch > 0
      AND scope_claim_scope_id IS NOT NULL AND scope_claim_child_ordinal IS NOT NULL
      AND scope_claim_child_ordinal > 0 AND kind = 'ADMIN' AND phase = 'EXCLUSIVE'
      AND route_id IS NOT NULL AND generation IS NOT NULL
      AND sandbox_instance_id IS NOT NULL AND route_deployment_epoch IS NOT NULL)
  ),
  CHECK (
    (kind = 'TURN'
      AND purpose = 'INTERACTION_TURN'
      AND service_principal_id IS NULL
      AND actor_assertion_id IS NOT NULL
      AND model_profile_digest IS NOT NULL
      AND length(CAST(model_profile_digest AS BLOB)) = 64
      AND model_profile_digest NOT GLOB '*[^0-9a-f]*'
      AND ingress_source_application_id IS NOT NULL
      AND ingress_source_installation_id IS NOT NULL
      AND ingress_source_conversation_id IS NOT NULL
      AND ingress_source_event_id IS NOT NULL
      AND typeof(ingress_digest) = 'blob' AND length(ingress_digest) = 32
      AND expected_lifecycle_state IS NULL AND expected_row_version IS NULL
      AND expected_previous_reconciliation_id IS NULL
      AND scope_claim_id IS NULL AND phase IS NULL
      AND status IN (
        'RUNNING', 'COMMITTING', 'COMMITTED', 'ABORTED_STALE',
        'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'
      ))
    OR
    (kind = 'ADMIN'
      AND purpose <> 'INTERACTION_TURN'
      AND service_principal_id IS NOT NULL
      AND model_profile_digest IS NULL
      AND ingress_source_application_id IS NULL
      AND ingress_source_installation_id IS NULL
      AND ingress_source_conversation_id IS NULL
      AND ingress_source_event_id IS NULL AND ingress_digest IS NULL
      AND expected_lifecycle_state IS NOT NULL AND expected_lifecycle_state IN (
        'NEW', 'RESTORING', 'HOT', 'WARM', 'CAPTURING', 'COLD', 'EXPIRED', 'FAILED'
      )
      AND typeof(expected_row_version) = 'integer' AND expected_row_version >= 0
      AND phase IS NOT NULL AND phase = 'EXCLUSIVE'
      AND status IN ('RUNNING', 'COMMITTED', 'ABORTED', 'EXPIRED')
      AND (
        (purpose IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NOT NULL)
        OR (purpose NOT IN ('RESUME_EVENT', 'TREE_NAVIGATION') AND actor_assertion_id IS NULL)
      ))
  ),
  CHECK (
    (status IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NULL)
    OR (status NOT IN ('RUNNING', 'COMMITTING') AND ended_at_ms IS NOT NULL)
  ),
  CHECK (
    ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE')
      AND status = 'COMMITTED' AND committed_context_digest IS NOT NULL)
    OR (NOT ((kind = 'TURN' OR purpose = 'WORKSPACE_CAPTURE') AND status = 'COMMITTED')
      AND committed_context_digest IS NULL)
  )
) STRICT`);

const ACTIVE_INDEX = object("index", "one_active_mutation_per_session", `CREATE UNIQUE INDEX one_active_mutation_per_session
ON mutations(org_id COLLATE BINARY, agent_id COLLATE BINARY, session_id COLLATE BINARY)
WHERE status IN ('RUNNING', 'COMMITTING')`);

const GUARDS = Object.freeze([
  object("trigger","mutations_purpose_parent_topology_exact","CREATE TRIGGER mutations_purpose_parent_topology_exact BEFORE INSERT ON mutations\nWHEN (SELECT count(*) FROM (SELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'ordinary' AS topology, purpose AS purpose FROM platform_ordinary_admin_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_mutation_id AS parent_id, 'navigation' AS topology, 'TREE_NAVIGATION' AS purpose FROM platform_tree_navigation_attempt_bindings\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'lazy' AS topology, 'SESSION_LAZY_RECOVERY' AS purpose FROM platform_session_lazy_startup_recoveries\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'failed' AS topology, 'RESTORE' AS purpose FROM platform_session_lifecycle_recovery_operations\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'SCOPE_DRAIN' AS purpose FROM platform_claim_scope_drain_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'ROUTE_RETIRE' AS purpose FROM platform_claim_route_retire_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'WORKSPACE_CAPTURE' AS purpose FROM platform_claim_workspace_capture_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'STARTUP' AS purpose FROM platform_claim_startup_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'RESTORE' AS purpose FROM platform_claim_restore_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'CLEANUP' AS purpose FROM platform_claim_cleanup_mutation_purposes) AS raw WHERE raw.parent_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY) IS NOT CASE WHEN NEW.kind='ADMIN' THEN 1 ELSE 0 END\n OR (NEW.kind='ADMIN' AND NOT EXISTS (SELECT 1 FROM (SELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'ordinary' AS topology, purpose AS purpose FROM platform_ordinary_admin_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_mutation_id AS parent_id, 'navigation' AS topology, 'TREE_NAVIGATION' AS purpose FROM platform_tree_navigation_attempt_bindings\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'lazy' AS topology, 'SESSION_LAZY_RECOVERY' AS purpose FROM platform_session_lazy_startup_recoveries\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'failed' AS topology, 'RESTORE' AS purpose FROM platform_session_lifecycle_recovery_operations\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'SCOPE_DRAIN' AS purpose FROM platform_claim_scope_drain_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'ROUTE_RETIRE' AS purpose FROM platform_claim_route_retire_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'WORKSPACE_CAPTURE' AS purpose FROM platform_claim_workspace_capture_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'STARTUP' AS purpose FROM platform_claim_startup_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'RESTORE' AS purpose FROM platform_claim_restore_mutation_purposes\nUNION ALL\nSELECT org_id,agent_id,session_id, admin_operation_id AS parent_id, 'claim' AS topology, 'CLEANUP' AS purpose FROM platform_claim_cleanup_mutation_purposes) AS raw\n   WHERE raw.parent_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY AND raw.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND raw.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND raw.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND raw.purpose IS NEW.purpose\n     AND ((NEW.scope_claim_id IS NOT NULL AND raw.topology='claim') OR (NEW.scope_claim_id IS NULL AND raw.topology<>'claim'))))\nBEGIN SELECT RAISE(ABORT, 'mutation purpose parent topology is not exact'); END"),
  object("trigger","mutations_claim_purpose_snapshots_exact","CREATE TRIGGER mutations_claim_purpose_snapshots_exact BEFORE INSERT ON mutations\nWHEN NEW.scope_claim_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM platform_claim_scope_drain_mutation_purposes AS p WHERE p.admin_operation_id IS NEW.turn_id AND p.admission_deployment_epoch COLLATE BINARY IS NEW.admission_deployment_epoch COLLATE BINARY AND p.expected_lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY AND p.expected_row_version COLLATE BINARY IS NEW.expected_row_version COLLATE BINARY AND p.expected_previous_reconciliation_id COLLATE BINARY IS NEW.expected_previous_reconciliation_id COLLATE BINARY AND p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND p.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND p.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND p.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND p.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND p.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND p.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND p.base_transcript_version IS NEW.transcript_base_version AND p.base_transcript_head_entry_id IS NEW.transcript_base_head AND p.base_workspace_version IS NEW.workspace_base_version AND p.base_workspace_manifest_id IS NEW.workspace_base_manifest_id\nUNION ALL\nSELECT 1 FROM platform_claim_route_retire_mutation_purposes AS p WHERE p.admin_operation_id IS NEW.turn_id AND p.admission_deployment_epoch COLLATE BINARY IS NEW.admission_deployment_epoch COLLATE BINARY AND p.expected_lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY AND p.expected_row_version COLLATE BINARY IS NEW.expected_row_version COLLATE BINARY AND p.expected_previous_reconciliation_id COLLATE BINARY IS NEW.expected_previous_reconciliation_id COLLATE BINARY AND p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND p.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND p.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND p.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND p.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND p.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND p.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND p.base_transcript_version IS NEW.transcript_base_version AND p.base_transcript_head_entry_id IS NEW.transcript_base_head AND p.base_workspace_version IS NEW.workspace_base_version AND p.base_workspace_manifest_id IS NEW.workspace_base_manifest_id\nUNION ALL\nSELECT 1 FROM platform_claim_workspace_capture_mutation_purposes AS p WHERE p.admin_operation_id IS NEW.turn_id AND p.admission_deployment_epoch COLLATE BINARY IS NEW.admission_deployment_epoch COLLATE BINARY AND p.expected_lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY AND p.expected_row_version COLLATE BINARY IS NEW.expected_row_version COLLATE BINARY AND p.expected_previous_reconciliation_id COLLATE BINARY IS NEW.expected_previous_reconciliation_id COLLATE BINARY AND p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND p.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND p.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND p.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND p.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND p.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND p.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND p.base_transcript_version IS NEW.transcript_base_version AND p.base_transcript_head_entry_id IS NEW.transcript_base_head AND p.base_workspace_version IS NEW.workspace_base_version AND p.base_workspace_manifest_id IS NEW.workspace_base_manifest_id\nUNION ALL\nSELECT 1 FROM platform_claim_startup_mutation_purposes AS p WHERE p.admin_operation_id IS NEW.turn_id AND p.admission_deployment_epoch COLLATE BINARY IS NEW.admission_deployment_epoch COLLATE BINARY AND p.expected_lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY AND p.expected_row_version COLLATE BINARY IS NEW.expected_row_version COLLATE BINARY AND p.expected_previous_reconciliation_id COLLATE BINARY IS NEW.expected_previous_reconciliation_id COLLATE BINARY AND p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND p.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND p.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND p.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND p.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND p.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND p.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND p.base_transcript_version IS NEW.transcript_base_version AND p.base_transcript_head_entry_id IS NEW.transcript_base_head AND p.base_workspace_version IS NEW.workspace_base_version AND p.base_workspace_manifest_id IS NEW.workspace_base_manifest_id\nUNION ALL\nSELECT 1 FROM platform_claim_restore_mutation_purposes AS p WHERE p.admin_operation_id IS NEW.turn_id AND p.admission_deployment_epoch COLLATE BINARY IS NEW.admission_deployment_epoch COLLATE BINARY AND p.expected_lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY AND p.expected_row_version COLLATE BINARY IS NEW.expected_row_version COLLATE BINARY AND p.expected_previous_reconciliation_id COLLATE BINARY IS NEW.expected_previous_reconciliation_id COLLATE BINARY AND p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND p.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND p.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND p.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND p.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND p.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND p.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND p.base_transcript_version IS NEW.transcript_base_version AND p.base_transcript_head_entry_id IS NEW.transcript_base_head AND p.base_workspace_version IS NEW.workspace_base_version AND p.base_workspace_manifest_id IS NEW.workspace_base_manifest_id\nUNION ALL\nSELECT 1 FROM platform_claim_cleanup_mutation_purposes AS p WHERE p.admin_operation_id IS NEW.turn_id AND p.admission_deployment_epoch COLLATE BINARY IS NEW.admission_deployment_epoch COLLATE BINARY AND p.expected_lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY AND p.expected_row_version COLLATE BINARY IS NEW.expected_row_version COLLATE BINARY AND p.expected_previous_reconciliation_id COLLATE BINARY IS NEW.expected_previous_reconciliation_id COLLATE BINARY AND p.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY AND p.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY AND p.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY AND p.config_version COLLATE BINARY IS NEW.config_version COLLATE BINARY AND p.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY AND p.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY AND p.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY AND p.generation COLLATE BINARY IS NEW.generation COLLATE BINARY AND p.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY AND p.route_deployment_epoch COLLATE BINARY IS NEW.route_deployment_epoch COLLATE BINARY AND p.base_transcript_version IS NEW.transcript_base_version AND p.base_transcript_head_entry_id IS NEW.transcript_base_head AND p.base_workspace_version IS NEW.workspace_base_version AND p.base_workspace_manifest_id IS NEW.workspace_base_manifest_id)\nBEGIN SELECT RAISE(ABORT, 'mutation purpose parent topology is not exact'); END"),

  object("trigger", "mutations_session_birth_authority", `CREATE TRIGGER mutations_session_birth_authority
BEFORE INSERT ON mutations
WHEN NOT EXISTS (
  SELECT 1 FROM platform_session_execution AS p
  JOIN platform_sessions AS session ON session.org_id IS p.org_id AND session.agent_id IS p.agent_id AND session.session_id IS p.session_id
  JOIN platform_agents AS agent ON agent.org_id IS p.org_id AND agent.agent_id IS p.agent_id
  JOIN platform_authority_state AS authority ON authority.singleton = 1
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND session.status IS 'ACTIVE' AND agent.status IS 'ACTIVE'
    AND authority.deployment_epoch IS NEW.admission_deployment_epoch
    AND p.transcript_version IS NEW.transcript_base_version AND p.committed_transcript_head IS NEW.transcript_base_head
    AND p.workspace_version IS NEW.workspace_base_version AND p.workspace_manifest_id IS NEW.workspace_base_manifest_id
    AND ((NEW.kind IS 'TURN' AND p.current_turn_id IS NEW.turn_id AND p.current_admin_operation_id IS NULL
      AND p.admission_state IS 'OPEN' AND NEW.config_version IS agent.current_config_version
      AND NEW.model_profile_digest IS authority.model_profile_digest)
    OR (NEW.kind IS 'ADMIN' AND p.current_admin_operation_id IS NEW.turn_id AND p.current_turn_id IS NULL
      AND p.row_version IS NEW.expected_row_version AND p.lifecycle_state IS NEW.expected_lifecycle_state
      AND p.last_lifecycle_reconciliation_id IS NEW.expected_previous_reconciliation_id
      AND ((NEW.purpose IN ('CONFIG_RELOAD', 'COMPACTION', 'TREE_NAVIGATION', 'RESUME_EVENT') AND p.admission_state IS 'OPEN')
        OR (NEW.purpose IN ('HIBERNATE', 'RESTORE', 'ROUTE_REPLACE', 'ROUTE_RETIRE', 'WORKSPACE_EXPIRE', 'SESSION_LAZY_RECOVERY',
          'SCOPE_DRAIN', 'WORKSPACE_CAPTURE', 'STARTUP', 'CLEANUP') AND p.admission_state IS 'DRAINING'))))
)
BEGIN SELECT RAISE(ABORT, 'mutation birth requires its exact current Session authority'); END`),
  object("trigger", "mutations_claim_owned_parent_running", `CREATE TRIGGER mutations_claim_owned_parent_running
BEFORE INSERT ON mutations
WHEN NEW.scope_claim_id IS NOT NULL AND (
  NEW.kind COLLATE BINARY IS NOT 'ADMIN' OR NEW.phase COLLATE BINARY IS NOT 'EXCLUSIVE'
  OR NEW.status COLLATE BINARY IS NOT 'RUNNING'
  OR NOT EXISTS (
    SELECT 1 FROM fleet_scope_lifecycle_child_ref AS child
    JOIN fleet_scope_command_claim AS claim
      ON claim.claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
      AND claim.claim_epoch IS child.scope_claim_epoch
      AND claim.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
      AND claim.kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
      AND claim.claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
    JOIN route_generations AS route
      ON route.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND route.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND route.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND route.route_id COLLATE BINARY IS NEW.route_id COLLATE BINARY
      AND route.generation IS NEW.generation
      AND route.sandbox_instance_id COLLATE BINARY IS NEW.sandbox_instance_id COLLATE BINARY
      AND route.deployment_epoch IS NEW.route_deployment_epoch
      AND route.config_version IS NEW.config_version
      AND route.configuration_digest COLLATE BINARY IS NEW.configuration_digest COLLATE BINARY
      AND route.resolved_bundle_digest COLLATE BINARY IS NEW.resolved_bundle_digest COLLATE BINARY
      AND route.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
      AND route.scope_kind COLLATE BINARY IS 'FLEET'
    JOIN platform_session_execution AS execution
      ON execution.org_id COLLATE BINARY IS route.org_id COLLATE BINARY
      AND execution.agent_id COLLATE BINARY IS route.agent_id COLLATE BINARY
      AND execution.session_id COLLATE BINARY IS route.session_id COLLATE BINARY
      AND execution.row_version IS NEW.expected_row_version
      AND execution.lifecycle_state COLLATE BINARY IS NEW.expected_lifecycle_state COLLATE BINARY
      AND execution.last_lifecycle_reconciliation_id COLLATE BINARY
        IS NEW.expected_previous_reconciliation_id COLLATE BINARY
    JOIN platform_sessions AS session
      ON session.org_id COLLATE BINARY IS route.org_id COLLATE BINARY
      AND session.agent_id COLLATE BINARY IS route.agent_id COLLATE BINARY
      AND session.session_id COLLATE BINARY IS route.session_id COLLATE BINARY
      AND session.status COLLATE BINARY IS 'ACTIVE'
    WHERE child.scope_claim_id COLLATE BINARY IS NEW.scope_claim_id COLLATE BINARY
      AND child.scope_claim_epoch IS NEW.scope_claim_epoch
      AND child.scope_id COLLATE BINARY IS NEW.scope_claim_scope_id COLLATE BINARY
      AND child.child_ordinal IS NEW.scope_claim_child_ordinal
      AND claim.state COLLATE BINARY IS 'RUNNING'
      AND claim.owner_deployment_epoch IS (
        SELECT deployment_epoch FROM platform_authority_state WHERE singleton = 1
      )
      AND claim.lease_deadline_at_ms > ${NOW}
      AND (
        (child.child_kind COLLATE BINARY IS 'DRAIN'
          AND NEW.purpose COLLATE BINARY IN ('SCOPE_DRAIN', 'ROUTE_RETIRE', 'WORKSPACE_CAPTURE')
          AND route.state COLLATE BINARY IS 'DRAINING'
          AND execution.prepared_route_id IS NULL
          AND execution.current_route_id COLLATE BINARY IS route.route_id COLLATE BINARY
          AND execution.current_generation IS route.generation
          AND EXISTS (
            SELECT 1 FROM scope_drains AS drain
            WHERE drain.drain_id COLLATE BINARY IS child.drain_id COLLATE BINARY
              AND drain.batch_id COLLATE BINARY IS route.batch_id COLLATE BINARY
              AND drain.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
              AND drain.scope_claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
              AND drain.scope_claim_epoch IS child.scope_claim_epoch
              AND drain.scope_claim_kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
              AND drain.scope_claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
              AND drain.scope_claim_child_ordinal IS child.child_ordinal
              AND drain.scope_claim_child_kind COLLATE BINARY IS child.child_kind COLLATE BINARY
              AND drain.state COLLATE BINARY IS 'DRAINING'
          ))
        OR (child.child_kind COLLATE BINARY IS 'STARTUP_BATCH'
          AND route.state COLLATE BINARY IS 'PREPARED'
          AND execution.prepared_route_id COLLATE BINARY IS route.route_id COLLATE BINARY
          AND execution.current_route_id IS NULL AND execution.current_generation IS NULL
          AND EXISTS (
            SELECT 1 FROM route_batches AS batch
            WHERE batch.batch_id COLLATE BINARY IS child.batch_id COLLATE BINARY
              AND batch.batch_id COLLATE BINARY IS route.batch_id COLLATE BINARY
              AND batch.scope_id COLLATE BINARY IS child.scope_id COLLATE BINARY
              AND batch.scope_claim_id COLLATE BINARY IS child.scope_claim_id COLLATE BINARY
              AND batch.scope_claim_epoch IS child.scope_claim_epoch
              AND batch.scope_claim_kind COLLATE BINARY IS child.scope_claim_kind COLLATE BINARY
              AND batch.scope_claim_shape COLLATE BINARY IS child.scope_claim_shape COLLATE BINARY
              AND batch.scope_claim_child_ordinal IS child.child_ordinal
              AND batch.scope_claim_child_kind COLLATE BINARY IS child.child_kind COLLATE BINARY
              AND ((NEW.purpose COLLATE BINARY IN ('STARTUP', 'RESTORE') AND batch.state COLLATE BINARY IS 'PREPARED')
                OR (NEW.purpose COLLATE BINARY IS 'CLEANUP' AND batch.state COLLATE BINARY IS 'CLEANING'))
          ))
      )
  )
  OR EXISTS (
    SELECT 1 FROM mutations AS existing
    WHERE existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND existing.status COLLATE BINARY IN ('RUNNING', 'COMMITTING')
  )
)
BEGIN SELECT RAISE(ABORT, 'claim-owned mutation is not executable'); END`),
  object("trigger", "mutations_scope_claim_parent_immutable", `CREATE TRIGGER mutations_scope_claim_parent_immutable
BEFORE UPDATE ON mutations
WHEN NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
  OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
  OR NEW.scope_claim_scope_id COLLATE BINARY IS NOT OLD.scope_claim_scope_id COLLATE BINARY
  OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
BEGIN SELECT RAISE(ABORT, 'mutation scope claim parent is immutable'); END`),
  object("trigger", "mutations_claim_owned_retained", `CREATE TRIGGER mutations_claim_owned_retained
BEFORE DELETE ON mutations WHEN OLD.scope_claim_id IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'claim-owned mutation is retained'); END`),
  object("trigger", "mutations_claim_owned_status_terminal", `CREATE TRIGGER mutations_claim_owned_status_terminal
BEFORE UPDATE ON mutations
WHEN OLD.scope_claim_id IS NOT NULL AND OLD.status COLLATE BINARY IN ('COMMITTED', 'ABORTED', 'EXPIRED')
  AND NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
BEGIN SELECT RAISE(ABORT, 'claim-owned terminal mutation status is immutable'); END`),
  object("trigger", "mutations_phase_exclusive_immutable", `CREATE TRIGGER mutations_phase_exclusive_immutable
BEFORE UPDATE ON mutations
WHEN NEW.phase COLLATE BINARY IS NOT OLD.phase COLLATE BINARY
  OR (OLD.kind COLLATE BINARY IS 'ADMIN' AND NEW.phase COLLATE BINARY IS NOT 'EXCLUSIVE')
BEGIN SELECT RAISE(ABORT, 'mutation Admin phase must remain EXCLUSIVE'); END`),
  object("trigger", "mutations_birth_exact", `CREATE TRIGGER mutations_birth_exact
BEFORE INSERT ON mutations
WHEN NEW.status COLLATE BINARY IS NOT 'RUNNING'
  OR NEW.next_sequence IS NOT 1
  OR NEW.started_at_ms IS NOT ${NOW}
  OR NEW.ended_at_ms IS NOT NULL
  OR CASE WHEN NEW.kind='ADMIN' AND (
    EXISTS (SELECT 1 FROM platform_session_lazy_startup_recoveries r
      WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
        AND r.admin_operation_id IS NEW.turn_id AND NEW.purpose='SESSION_LAZY_RECOVERY')
    OR EXISTS (SELECT 1 FROM platform_session_lifecycle_recovery_operations r
      WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
        AND r.admin_operation_id IS NEW.turn_id AND NEW.purpose='RESTORE'))
  THEN NOT (NEW.lease_deadline_at_ms>${NOW} AND NEW.lease_deadline_at_ms<=${NOW}+60000 AND (
    EXISTS (SELECT 1 FROM platform_session_lazy_startup_recoveries r
      WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
        AND r.admin_operation_id IS NEW.turn_id AND NEW.purpose='SESSION_LAZY_RECOVERY'
        AND r.state='RUNNING' AND r.lease_verifier IS NEW.lease_verifier AND r.lease_deadline_at_ms IS NEW.lease_deadline_at_ms)
    OR EXISTS (SELECT 1 FROM platform_session_lifecycle_recovery_operations r
      WHERE r.org_id IS NEW.org_id AND r.agent_id IS NEW.agent_id AND r.session_id IS NEW.session_id
        AND r.admin_operation_id IS NEW.turn_id AND NEW.purpose='RESTORE'
        AND r.state='RUNNING' AND r.lease_verifier IS NEW.lease_verifier AND r.lease_deadline_at_ms IS NEW.lease_deadline_at_ms)))
  ELSE NEW.lease_deadline_at_ms IS NOT ${NOW}+60000 END
BEGIN SELECT RAISE(ABORT, 'mutation birth is not exact'); END`),
  object("trigger", "mutations_tree_navigation_binding_exact", `CREATE TRIGGER mutations_tree_navigation_binding_exact
BEFORE INSERT ON mutations
WHEN (NEW.kind = 'ADMIN' AND NEW.purpose = 'TREE_NAVIGATION') IS NOT (
  EXISTS (
    SELECT 1 FROM platform_tree_navigation_attempt_bindings AS binding
    WHERE binding.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
      AND binding.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
      AND binding.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
      AND binding.admin_mutation_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
      AND binding.actor_assertion_id COLLATE BINARY IS NEW.actor_assertion_id COLLATE BINARY
      AND binding.origin_trace_id COLLATE BINARY IS NEW.trace_id COLLATE BINARY
  )
)
BEGIN SELECT RAISE(ABORT, 'tree-navigation mutation binding is not exact'); END`),
  object("trigger", "mutations_no_replace", `CREATE TRIGGER mutations_no_replace
BEFORE INSERT ON mutations
WHEN EXISTS (
  SELECT 1 FROM mutations AS existing
  WHERE existing.mutation_storage_row_id IS NEW.mutation_storage_row_id
     OR existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY
     OR (existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
       AND existing.turn_id COLLATE BINARY IS NEW.turn_id COLLATE BINARY)
     OR (NEW.status IN ('RUNNING', 'COMMITTING')
       AND existing.status IN ('RUNNING', 'COMMITTING')
       AND existing.org_id COLLATE BINARY IS NEW.org_id COLLATE BINARY
       AND existing.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
       AND existing.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY)
)
BEGIN SELECT RAISE(ABORT, 'mutation occupied identity cannot be replaced'); END`),
  object("trigger", "mutations_authority_identity_immutable", `CREATE TRIGGER mutations_authority_identity_immutable
BEFORE UPDATE ON mutations
WHEN NEW.mutation_storage_row_id IS NOT OLD.mutation_storage_row_id
  OR NEW.turn_id COLLATE BINARY IS NOT OLD.turn_id COLLATE BINARY
  OR NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
  OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
  OR NEW.session_id COLLATE BINARY IS NOT OLD.session_id COLLATE BINARY
  OR NEW.kind COLLATE BINARY IS NOT OLD.kind COLLATE BINARY
  OR NEW.purpose COLLATE BINARY IS NOT OLD.purpose COLLATE BINARY
  OR (NEW.lease_verifier IS NOT OLD.lease_verifier AND NOT (
    ${TYPED_RECOVERY_OLD} AND OLD.status='RUNNING' AND NEW.status='RUNNING' AND (${RECOVERY_LEASE_MIRROR})))
  OR NEW.admission_deployment_epoch IS NOT OLD.admission_deployment_epoch
  OR NEW.service_principal_id COLLATE BINARY IS NOT OLD.service_principal_id COLLATE BINARY
  OR NEW.actor_assertion_id COLLATE BINARY IS NOT OLD.actor_assertion_id COLLATE BINARY
  OR NEW.trace_id COLLATE BINARY IS NOT OLD.trace_id COLLATE BINARY
  OR NEW.config_version IS NOT OLD.config_version
  OR NEW.configuration_digest COLLATE BINARY IS NOT OLD.configuration_digest COLLATE BINARY
  OR NEW.resolved_bundle_digest COLLATE BINARY IS NOT OLD.resolved_bundle_digest COLLATE BINARY
  OR NEW.model_profile_digest COLLATE BINARY IS NOT OLD.model_profile_digest COLLATE BINARY
  OR NOT (
    OLD.kind = 'TURN' AND OLD.status = 'RUNNING'
    AND OLD.route_id IS NULL AND OLD.generation IS NULL
    AND OLD.sandbox_instance_id IS NULL AND OLD.route_deployment_epoch IS NULL
    AND NEW.route_id IS NOT NULL AND NEW.generation > 0
    AND NEW.sandbox_instance_id IS NOT NULL AND NEW.route_deployment_epoch > 0
  ) AND (
    NEW.route_id COLLATE BINARY IS NOT OLD.route_id COLLATE BINARY
    OR NEW.generation IS NOT OLD.generation
    OR NEW.sandbox_instance_id COLLATE BINARY IS NOT OLD.sandbox_instance_id COLLATE BINARY
    OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch
  )
  OR NEW.expected_lifecycle_state COLLATE BINARY IS NOT OLD.expected_lifecycle_state COLLATE BINARY
  OR NEW.expected_row_version IS NOT OLD.expected_row_version
  OR NEW.expected_previous_reconciliation_id COLLATE BINARY IS NOT OLD.expected_previous_reconciliation_id COLLATE BINARY
  OR NEW.scope_claim_id COLLATE BINARY IS NOT OLD.scope_claim_id COLLATE BINARY
  OR NEW.scope_claim_epoch IS NOT OLD.scope_claim_epoch
  OR NEW.scope_claim_scope_id COLLATE BINARY IS NOT OLD.scope_claim_scope_id COLLATE BINARY
  OR NEW.scope_claim_child_ordinal IS NOT OLD.scope_claim_child_ordinal
  OR NEW.ingress_source_application_id COLLATE BINARY IS NOT OLD.ingress_source_application_id COLLATE BINARY
  OR NEW.ingress_source_installation_id COLLATE BINARY IS NOT OLD.ingress_source_installation_id COLLATE BINARY
  OR NEW.ingress_source_conversation_id COLLATE BINARY IS NOT OLD.ingress_source_conversation_id COLLATE BINARY
  OR NEW.ingress_source_event_id COLLATE BINARY IS NOT OLD.ingress_source_event_id COLLATE BINARY
  OR NEW.ingress_digest IS NOT OLD.ingress_digest
  OR NEW.phase COLLATE BINARY IS NOT OLD.phase COLLATE BINARY
  OR NEW.transcript_base_head COLLATE BINARY IS NOT OLD.transcript_base_head COLLATE BINARY
  OR NEW.transcript_base_version IS NOT OLD.transcript_base_version
  OR NEW.workspace_base_manifest_id COLLATE BINARY IS NOT OLD.workspace_base_manifest_id COLLATE BINARY
  OR NEW.workspace_base_version IS NOT OLD.workspace_base_version
  OR NEW.started_at_ms IS NOT OLD.started_at_ms
BEGIN SELECT RAISE(ABORT, 'mutation authority identity changed'); END`),
  object("trigger", "mutations_status_monotonic", `CREATE TRIGGER mutations_status_monotonic
BEFORE UPDATE OF status ON mutations
WHEN NOT (
  (OLD.kind = 'TURN' AND (
    (OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTING', 'ABORTED_STALE', 'ABORTED_EXPIRED', 'ABORTED_CRASH', 'FAILED'))
    OR (OLD.status = 'COMMITTING' AND NEW.status IN ('COMMITTED', 'ABORTED_STALE', 'ABORTED_EXPIRED'))
  ))
  OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND NEW.status IN ('COMMITTED', 'ABORTED', 'EXPIRED'))
)
BEGIN SELECT RAISE(ABORT, 'mutation status transition is not legal'); END`),
  object("trigger", "mutations_terminal_fields_immutable", `CREATE TRIGGER mutations_terminal_fields_immutable
BEFORE UPDATE ON mutations
WHEN (
    NEW.status COLLATE BINARY IS OLD.status COLLATE BINARY
    AND NEW.ended_at_ms IS NOT OLD.ended_at_ms
  ) OR (
    NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
    AND (
      (NEW.status IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT NULL)
      OR (NEW.status NOT IN ('RUNNING', 'COMMITTING') AND NEW.ended_at_ms IS NOT ${NOW})
      OR NEW.lease_deadline_at_ms IS NOT OLD.lease_deadline_at_ms
      OR NEW.next_sequence IS NOT OLD.next_sequence
    )
  )
BEGIN SELECT RAISE(ABORT, 'mutation terminal fields are not exact'); END`),
  object("trigger", "mutations_lease_deadline_monotonic", `CREATE TRIGGER mutations_lease_deadline_monotonic
BEFORE UPDATE OF lease_deadline_at_ms ON mutations
WHEN CASE WHEN ${TYPED_RECOVERY_OLD} THEN NOT (
  OLD.status='RUNNING' AND NEW.status='RUNNING'
  AND (NEW.lease_deadline_at_ms>OLD.lease_deadline_at_ms OR NEW.lease_verifier IS NOT OLD.lease_verifier)
  AND (${RECOVERY_LEASE_MIRROR})
) ELSE OLD.status IS NOT 'RUNNING' OR NEW.status IS NOT OLD.status
  OR NOT EXISTS (SELECT 1 FROM platform_authority_state AS authority
    WHERE authority.singleton = 1 AND authority.deployment_epoch IS OLD.admission_deployment_epoch)
  OR OLD.lease_deadline_at_ms <= ${NOW}
  OR NEW.lease_deadline_at_ms <= OLD.lease_deadline_at_ms
  OR NEW.lease_deadline_at_ms IS NOT ${NOW} + 60000 END
BEGIN SELECT RAISE(ABORT, 'mutation lease renewal is not monotonic database time'); END`),
  object("trigger", "mutations_terminal_context_digest_transition", `CREATE TRIGGER mutations_terminal_context_digest_transition
BEFORE UPDATE OF committed_context_digest ON mutations
WHEN NOT (
  OLD.committed_context_digest IS NULL
  AND NEW.committed_context_digest IS NOT NULL
  AND NEW.status = 'COMMITTED'
  AND ((OLD.kind = 'TURN' AND OLD.status = 'COMMITTING')
    OR (OLD.kind = 'ADMIN' AND OLD.status = 'RUNNING' AND OLD.purpose = 'WORKSPACE_CAPTURE'))
)
BEGIN SELECT RAISE(ABORT, 'mutation committed context digest transition is not exact'); END`),
  object("trigger", "mutations_next_sequence_exact", `CREATE TRIGGER mutations_next_sequence_exact
BEFORE UPDATE OF next_sequence ON mutations
WHEN NEW.next_sequence <= OLD.next_sequence
  OR NOT EXISTS (
    SELECT 1 FROM platform_transcript_action_attempts AS attempt
    WHERE attempt.org_id COLLATE BINARY IS OLD.org_id COLLATE BINARY
      AND attempt.agent_id COLLATE BINARY IS OLD.agent_id COLLATE BINARY
      AND attempt.session_id COLLATE BINARY IS OLD.session_id COLLATE BINARY
      AND attempt.owner_mutation_id COLLATE BINARY IS OLD.turn_id COLLATE BINARY
      AND attempt.first_mutation_sequence IS OLD.next_sequence
      AND attempt.next_mutation_sequence IS NEW.next_sequence
  )
BEGIN SELECT RAISE(ABORT, 'mutation sequence advance lacks its exact attempt seal'); END`),
  object("trigger", "mutations_turn_route_birth_exact", `CREATE TRIGGER mutations_turn_route_birth_exact
BEFORE INSERT ON mutations
WHEN NEW.kind='TURN' AND NOT EXISTS (
  SELECT 1 FROM platform_session_execution p
  WHERE p.org_id IS NEW.org_id AND p.agent_id IS NEW.agent_id AND p.session_id IS NEW.session_id
    AND p.current_turn_id IS NEW.turn_id
    AND ((p.lifecycle_state IN ('NEW','WARM','COLD','EXPIRED') AND p.current_route_id IS NULL
      AND p.current_generation IS NULL AND NEW.route_id IS NULL AND NEW.generation IS NULL
      AND NEW.sandbox_instance_id IS NULL AND NEW.route_deployment_epoch IS NULL)
    OR (p.lifecycle_state='HOT' AND p.current_route_id IS NEW.route_id AND p.current_generation IS NEW.generation
      AND EXISTS (SELECT 1 FROM route_generations g
        WHERE g.org_id IS NEW.org_id AND g.agent_id IS NEW.agent_id AND g.session_id IS NEW.session_id
          AND g.route_id IS NEW.route_id AND g.generation IS NEW.generation
          AND g.sandbox_instance_id IS NEW.sandbox_instance_id AND g.deployment_epoch IS NEW.route_deployment_epoch
          AND g.deployment_epoch IS NEW.admission_deployment_epoch AND g.state='ACTIVE'
          AND g.config_version IS NEW.config_version AND g.configuration_digest IS NEW.configuration_digest
          AND g.resolved_bundle_digest IS NEW.resolved_bundle_digest)))
)
BEGIN SELECT RAISE(ABORT,'Turn admission requires its exact current route snapshot'); END`),
  object("trigger", "mutations_turn_route_attach_exact", `CREATE TRIGGER mutations_turn_route_attach_exact
BEFORE UPDATE OF route_id,generation,sandbox_instance_id,route_deployment_epoch ON mutations
WHEN OLD.kind='TURN' AND (NEW.route_id IS NOT OLD.route_id OR NEW.generation IS NOT OLD.generation
  OR NEW.sandbox_instance_id IS NOT OLD.sandbox_instance_id OR NEW.route_deployment_epoch IS NOT OLD.route_deployment_epoch)
 AND NOT EXISTS (
  SELECT 1 FROM platform_session_execution p
  JOIN platform_session_lazy_startups lazy ON lazy.org_id IS p.org_id AND lazy.agent_id IS p.agent_id AND lazy.session_id IS p.session_id
    AND lazy.turn_id IS OLD.turn_id
  JOIN route_generations g ON g.org_id IS p.org_id AND g.agent_id IS p.agent_id AND g.session_id IS p.session_id AND g.route_id IS lazy.route_id
  JOIN prepared_route_startups startup ON startup.route_id IS g.route_id
  JOIN route_batches batch ON batch.batch_id IS lazy.batch_id JOIN route_scopes scope ON scope.scope_id IS lazy.scope_id
  WHERE p.org_id IS OLD.org_id AND p.agent_id IS OLD.agent_id AND p.session_id IS OLD.session_id
    AND OLD.status='RUNNING' AND NEW.status='RUNNING' AND OLD.route_id IS NULL AND OLD.generation IS NULL
    AND OLD.sandbox_instance_id IS NULL AND OLD.route_deployment_epoch IS NULL AND OLD.lease_deadline_at_ms>${NOW}
    AND OLD.admission_deployment_epoch IS (SELECT deployment_epoch FROM platform_authority_state WHERE singleton=1)
    AND p.lifecycle_state='HOT' AND p.current_turn_id IS OLD.turn_id AND p.current_admin_operation_id IS NULL AND p.admission_state='OPEN'
    AND p.prepared_route_id IS NULL AND p.current_route_id IS NEW.route_id AND p.current_generation IS NEW.generation
    AND lazy.state='RUNNING' AND lazy.route_id IS NEW.route_id AND lazy.generation IS NEW.generation
    AND lazy.sandbox_instance_id IS NEW.sandbox_instance_id AND lazy.deployment_epoch IS NEW.route_deployment_epoch
    AND lazy.config_version IS NEW.config_version AND lazy.configuration_digest IS NEW.configuration_digest AND lazy.resolved_bundle_digest IS NEW.resolved_bundle_digest
    AND g.state='ACTIVE' AND startup.phase='ACTIVE' AND batch.state='ACTIVE' AND scope.state='ACTIVE'
    AND scope.epoch IS lazy.scope_epoch AND scope.current_batch_id IS lazy.batch_id
 )
BEGIN SELECT RAISE(ABORT,'Turn route attachment requires its complete current lazy activation'); END`),
  object("trigger", "mutations_retained", `CREATE TRIGGER mutations_retained
BEFORE DELETE ON mutations
BEGIN SELECT RAISE(ABORT, 'mutation is retained'); END`),
]);

export const SESSION_MUTATION_V12_SCHEMA_OBJECTS: readonly SessionMutationSchemaObjectV12[] =
  Object.freeze([TABLE, ACTIVE_INDEX, ...GUARDS]);

export const SESSION_MUTATION_V12_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "session-mutation-v12",
  install(sql: PublicationMutationSql): void {
    for (const schemaObject of SESSION_MUTATION_V12_SCHEMA_OBJECTS) sql.execute(schemaObject.sql);
  },
});
