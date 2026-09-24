import type { DatabaseSync } from "node:sqlite";

/** Fresh-only A-local v4 schema. It is not installed beside the historical V3 schema. */
export const A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT = Object.freeze([
  `CREATE TABLE fleet_deployment_binding_members (
    binding_id TEXT COLLATE BINARY NOT NULL,
    binding_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(binding_digest) = 'text' AND length(CAST(binding_digest AS BLOB)) = 71 AND instr(binding_digest, char(0)) = 0 AND substr(binding_digest, 1, 7) = 'sha256:' AND substr(binding_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    publication_epoch INTEGER NOT NULL CHECK (publication_epoch > 0), member_ordinal INTEGER NOT NULL CHECK (member_ordinal >= 0),
    org_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(org_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(org_id, char(0)) = 0),
    agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(agent_id AS BLOB)) = 26 AND substr(agent_id, 1, 4) = 'agt_' AND instr(agent_id, char(0)) = 0),
    agent_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(agent_key AS BLOB)) BETWEEN 1 AND 16),
    session_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(session_id AS BLOB)) = 26 AND substr(session_id, 1, 4) = 'ses_' AND instr(session_id, char(0)) = 0),
    session_key TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(session_key AS BLOB)) BETWEEN 1 AND 16),
    slot_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(slot_id AS BLOB)) BETWEEN 1 AND 16), slot_ordinal INTEGER NOT NULL CHECK (slot_ordinal >= 0), config_version INTEGER NOT NULL CHECK (config_version > 0),
    configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*'),
    resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
    daemon_port INTEGER NOT NULL CHECK (daemon_port BETWEEN 1024 AND 65535), web_port INTEGER NOT NULL CHECK (web_port BETWEEN 1024 AND 65535),
    asset_count INTEGER NOT NULL CHECK (asset_count BETWEEN 0 AND 10000), assets_canonical_bytes BLOB NOT NULL CHECK (length(assets_canonical_bytes) BETWEEN 2 AND 8388608),
    PRIMARY KEY (binding_id, binding_digest, publication_epoch, member_ordinal),
    UNIQUE (binding_id, binding_digest, publication_epoch, slot_ordinal),
    UNIQUE (binding_id, binding_digest, publication_epoch, org_id, agent_id, session_id),
    FOREIGN KEY (binding_id, binding_digest, publication_epoch) REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch) DEFERRABLE INITIALLY DEFERRED,
    FOREIGN KEY (org_id, agent_id, session_id) REFERENCES platform_sessions(org_id, agent_id, session_id),
    FOREIGN KEY (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)
  ) STRICT, WITHOUT ROWID`,
  `CREATE TABLE fleet_deployment_bindings (
    binding_id TEXT COLLATE BINARY PRIMARY KEY CHECK (typeof(binding_id) = 'text' AND length(CAST(binding_id AS BLOB)) = 68 AND instr(binding_id, char(0)) = 0 AND substr(binding_id, 1, 4) = 'bdg_' AND substr(binding_id, 5) NOT GLOB '*[^0-9a-f]*'),
    scope_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(scope_id AS BLOB)) = 32 AND instr(scope_id, char(0)) = 0 AND scope_id NOT GLOB '*[^0-9a-f]*'),
    fleet_owner TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(fleet_owner AS BLOB)) = 32 AND instr(fleet_owner, char(0)) = 0 AND fleet_owner NOT GLOB '*[^0-9a-f]*'),
    document_version INTEGER NOT NULL CHECK (document_version = 4), canonical_payload_bytes BLOB NOT NULL CHECK (length(canonical_payload_bytes) BETWEEN 1 AND 8388608),
    binding_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(binding_digest AS BLOB)) = 71 AND instr(binding_digest, char(0)) = 0 AND substr(binding_digest, 1, 7) = 'sha256:' AND substr(binding_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    canonical_envelope_bytes BLOB NOT NULL CHECK (length(canonical_envelope_bytes) BETWEEN 1 AND 12582912),
    configured_image_reference TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(configured_image_reference AS BLOB)) BETWEEN 1 AND 1024 AND instr(configured_image_reference, char(0)) = 0),
    full_image_identity TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(full_image_identity AS BLOB)) = 71 AND instr(full_image_identity, char(0)) = 0 AND substr(full_image_identity, 1, 7) = 'sha256:' AND substr(full_image_identity, 8) NOT GLOB '*[^0-9a-f]*'),
    immutable_product_set_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_product_set_digest AS BLOB)) = 71 AND instr(immutable_product_set_digest, char(0)) = 0 AND substr(immutable_product_set_digest, 1, 7) = 'sha256:' AND substr(immutable_product_set_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    declared_member_count INTEGER NOT NULL CHECK (declared_member_count BETWEEN 1 AND 10000),
    created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_by_service_principal_id, char(0)) = 0),
    created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_trace_id, char(0)) = 0),
    created_reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_reason, char(0)) = 0),
    created_deployment_epoch INTEGER NOT NULL CHECK (created_deployment_epoch > 0), publication_epoch INTEGER NOT NULL UNIQUE CHECK (publication_epoch > 0),
    created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0), UNIQUE (binding_id, binding_digest), UNIQUE (binding_id, binding_digest, publication_epoch), CHECK (scope_id = fleet_owner), CHECK (substr(binding_id, 5) = substr(binding_digest, 8)),
    FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
  ) STRICT`,
  `CREATE TABLE local_workspace_restore_operations (
    restore_operation_id TEXT COLLATE BINARY PRIMARY KEY CHECK (length(CAST(restore_operation_id AS BLOB)) = 36 AND instr(restore_operation_id, char(0)) = 0 AND restore_operation_id GLOB '[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f]-[0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f][0-9a-f]'),
    service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(service_principal_id, char(0)) = 0),
    trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(trace_id, char(0)) = 0),
    reason TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(reason, char(0)) = 0),
    canonical_backup_root TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_backup_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_backup_root, char(0)) = 0),
    canonical_target_root TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_target_root AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_target_root, char(0)) = 0),
    canonical_fleet_spec_path TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(canonical_fleet_spec_path AS BLOB)) BETWEEN 1 AND 4096 AND instr(canonical_fleet_spec_path, char(0)) = 0),
    limits_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(limits_digest AS BLOB)) = 71 AND instr(limits_digest, char(0)) = 0 AND substr(limits_digest, 1, 7) = 'sha256:' AND substr(limits_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    immutable_input_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(immutable_input_digest AS BLOB)) = 71 AND instr(immutable_input_digest, char(0)) = 0 AND substr(immutable_input_digest, 1, 7) = 'sha256:' AND substr(immutable_input_digest, 8) NOT GLOB '*[^0-9a-f]*'),
    expected_deployment_epoch INTEGER NOT NULL CHECK (expected_deployment_epoch > 0 AND expected_deployment_epoch < 9223372036854775807), claimed_deployment_epoch INTEGER NOT NULL CHECK (claimed_deployment_epoch = expected_deployment_epoch + 1), created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0), UNIQUE (expected_deployment_epoch),
    FOREIGN KEY (service_principal_id) REFERENCES platform_service_principals(service_principal_id)
  ) STRICT`,
  `CREATE TABLE platform_authority_state (
    singleton INTEGER PRIMARY KEY CHECK (singleton = 1), deployment_epoch INTEGER NOT NULL CHECK (deployment_epoch > 0), model_profile_digest TEXT COLLATE BINARY NOT NULL,
    active_sandbox_profile_id TEXT COLLATE BINARY NOT NULL, active_sandbox_profile_digest TEXT COLLATE BINARY NOT NULL, active_binding_id TEXT COLLATE BINARY,
    active_binding_digest TEXT COLLATE BINARY CHECK (active_binding_digest IS NULL OR (length(CAST(active_binding_digest AS BLOB)) = 71 AND instr(active_binding_digest, char(0)) = 0 AND substr(active_binding_digest, 1, 7) = 'sha256:' AND substr(active_binding_digest, 8) NOT GLOB '*[^0-9a-f]*')),
    active_binding_publication_epoch INTEGER CHECK (active_binding_publication_epoch IS NULL OR active_binding_publication_epoch > 0), next_binding_publication_epoch INTEGER NOT NULL DEFAULT 1 CHECK (next_binding_publication_epoch > 0), updated_at_ms INTEGER NOT NULL CHECK (updated_at_ms >= 0),
    CHECK ((active_binding_id IS NULL AND active_binding_digest IS NULL AND active_binding_publication_epoch IS NULL) OR (active_binding_id IS NOT NULL AND active_binding_digest IS NOT NULL AND active_binding_publication_epoch IS NOT NULL)), CHECK (next_binding_publication_epoch > COALESCE(active_binding_publication_epoch, 0)),
    FOREIGN KEY (model_profile_digest) REFERENCES platform_authority_state_model_profile(model_profile_digest), FOREIGN KEY (active_sandbox_profile_id, active_sandbox_profile_digest) REFERENCES platform_sandbox_profiles(sandbox_profile_id, sandbox_profile_digest), FOREIGN KEY (active_binding_id, active_binding_digest, active_binding_publication_epoch) REFERENCES fleet_deployment_bindings(binding_id, binding_digest, publication_epoch)
  ) STRICT`,
  `CREATE TRIGGER fleet_deployment_binding_members_no_replace BEFORE INSERT ON fleet_deployment_binding_members WHEN EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id) OR EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND member_ordinal = NEW.member_ordinal) OR EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND slot_ordinal = NEW.slot_ordinal) OR EXISTS (SELECT 1 FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch AND org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id) BEGIN SELECT RAISE(ABORT, 'binding member replacement is forbidden'); END`,
  `CREATE TRIGGER fleet_deployment_binding_members_immutable BEFORE UPDATE ON fleet_deployment_binding_members BEGIN SELECT RAISE(ABORT, 'binding member is immutable'); END`,
  `CREATE TRIGGER fleet_deployment_binding_members_retained BEFORE DELETE ON fleet_deployment_binding_members BEGIN SELECT RAISE(ABORT, 'binding member is retained'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_no_replace BEFORE INSERT ON fleet_deployment_bindings WHEN EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE rowid = NEW.rowid) OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id) OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest) OR EXISTS (SELECT 1 FROM fleet_deployment_bindings WHERE publication_epoch = NEW.publication_epoch) BEGIN SELECT RAISE(ABORT, 'binding replacement is forbidden'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_immutable BEFORE UPDATE ON fleet_deployment_bindings BEGIN SELECT RAISE(ABORT, 'deployment binding is immutable'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_retained BEFORE DELETE ON fleet_deployment_bindings BEGIN SELECT RAISE(ABORT, 'deployment binding is retained'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_members_complete AFTER INSERT ON fleet_deployment_bindings WHEN (SELECT count(*) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> NEW.declared_member_count OR (SELECT coalesce(min(member_ordinal), -1) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> 0 OR (SELECT coalesce(max(member_ordinal), -1) FROM fleet_deployment_binding_members WHERE binding_id = NEW.binding_id AND binding_digest = NEW.binding_digest AND publication_epoch = NEW.publication_epoch) <> NEW.declared_member_count - 1 BEGIN SELECT RAISE(ABORT, 'binding member projection is incomplete'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_initial_state BEFORE INSERT ON local_workspace_restore_operations WHEN NEW.claimed_deployment_epoch <> NEW.expected_deployment_epoch + 1 BEGIN SELECT RAISE(ABORT, 'offline restore epoch edge is invalid'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_immutable BEFORE UPDATE ON local_workspace_restore_operations BEGIN SELECT RAISE(ABORT, 'offline restore operation is immutable'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_retained BEFORE DELETE ON local_workspace_restore_operations BEGIN SELECT RAISE(ABORT, 'offline restore operation is retained'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_epoch_cas AFTER INSERT ON local_workspace_restore_operations BEGIN UPDATE platform_authority_state SET deployment_epoch = NEW.claimed_deployment_epoch, updated_at_ms = NEW.created_at_ms WHERE singleton = 1 AND deployment_epoch = NEW.expected_deployment_epoch; SELECT CASE WHEN changes() <> 1 THEN RAISE(ABORT, 'offline restore deployment epoch CAS lost') END; END`,
  `CREATE TRIGGER platform_authority_sandbox_profile_selector_immutable BEFORE UPDATE OF active_sandbox_profile_id, active_sandbox_profile_digest ON platform_authority_state WHEN OLD.active_sandbox_profile_id IS NOT NEW.active_sandbox_profile_id OR OLD.active_sandbox_profile_digest IS NOT NEW.active_sandbox_profile_digest BEGIN SELECT RAISE(ABORT, 'sandbox profile selector is immutable'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_no_replace BEFORE INSERT ON local_workspace_restore_operations WHEN EXISTS (SELECT 1 FROM local_workspace_restore_operations WHERE rowid = NEW.rowid OR restore_operation_id = NEW.restore_operation_id OR expected_deployment_epoch = NEW.expected_deployment_epoch) BEGIN SELECT RAISE(ABORT, 'restore operation replacement is forbidden'); END`,
  `CREATE TRIGGER platform_authority_state_no_replace BEFORE INSERT ON platform_authority_state WHEN EXISTS (SELECT 1 FROM platform_authority_state) BEGIN SELECT RAISE(ABORT, 'platform authority singleton replacement is forbidden'); END`,
  `CREATE TRIGGER platform_authority_state_identity_immutable BEFORE UPDATE ON platform_authority_state WHEN NEW.rowid IS NOT OLD.rowid BEGIN SELECT RAISE(ABORT, 'platform authority singleton identity is immutable'); END`,
  `CREATE TRIGGER platform_authority_state_retained BEFORE DELETE ON platform_authority_state BEGIN SELECT RAISE(ABORT, 'platform authority singleton is retained'); END`,
  `CREATE TRIGGER platform_authority_state_initial_epoch BEFORE INSERT ON platform_authority_state WHEN NEW.deployment_epoch <> 1 BEGIN SELECT RAISE(ABORT, 'platform authority singleton must begin at epoch one'); END`,
  `CREATE TRIGGER platform_deployment_epoch_offline_restore_only BEFORE UPDATE OF deployment_epoch ON platform_authority_state WHEN NEW.deployment_epoch IS NOT OLD.deployment_epoch AND NOT (OLD.deployment_epoch < 9223372036854775807 AND NEW.deployment_epoch = OLD.deployment_epoch + 1 AND EXISTS (SELECT 1 FROM local_workspace_restore_operations WHERE expected_deployment_epoch = OLD.deployment_epoch AND claimed_deployment_epoch = NEW.deployment_epoch)) BEGIN SELECT RAISE(ABORT, 'deployment epoch change lacks offline restore authority'); END`,
  `CREATE TRIGGER local_workspace_restore_operation_positive_rowid AFTER INSERT ON local_workspace_restore_operations WHEN NEW.rowid <= 0 BEGIN SELECT RAISE(ABORT, 'restore storage rowid must be positive'); END`,
  `CREATE TRIGGER fleet_deployment_bindings_positive_rowid AFTER INSERT ON fleet_deployment_bindings WHEN NEW.rowid <= 0 BEGIN SELECT RAISE(ABORT, 'binding storage rowid must be positive'); END`,
] as const);

export function installALocalBindingV4Schema(database: Pick<DatabaseSync, "exec">): void {
  for (const statement of A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT) database.exec(statement);
}
