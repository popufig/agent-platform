// GENERATED fixed B1 cleanup/retirement/claim-recovery locator candidates.
export const cleanupByKey = Object.freeze({
  "table": "prepared_route_startup_cleanup_operations",
  "fields": [
    "recovery_operation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "recovery_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_route_startup_cleanup_operations AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const cleanupByBatch = Object.freeze({
  "table": "prepared_route_startup_cleanup_operations",
  "fields": [
    "recovery_operation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_route_startup_cleanup_operations AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const cleanupByRotate = Object.freeze({
  "table": "prepared_route_startup_cleanup_operations",
  "fields": [
    "recovery_operation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "rotate_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_route_startup_cleanup_operations AS r\nWHERE CAST(r.rotate_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const cleanupTrace = Object.freeze({
  "table": "prepared_route_startup_cleanup_operations",
  "fields": [
    "recovery_operation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_route_startup_cleanup_operations AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const cleanupRouteByKey = Object.freeze({
  "table": "prepared_route_startup_cleanup_routes",
  "fields": [
    "recovery_operation_id",
    "ordinal",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "restore_recovery_operation_id"
  ],
  "integers": [
    "ordinal",
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision"
  ],
  "binds": [
    "recovery_operation_id",
    "route_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value\nFROM main.prepared_route_startup_cleanup_routes AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\n  AND CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), r.ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.restore_recovery_operation_id AS BLOB)"
});

export const cleanupRouteAgent = Object.freeze({
  "table": "prepared_route_startup_cleanup_routes",
  "fields": [
    "recovery_operation_id",
    "ordinal",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "restore_recovery_operation_id"
  ],
  "integers": [
    "ordinal",
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value\nFROM main.prepared_route_startup_cleanup_routes AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), r.ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.restore_recovery_operation_id AS BLOB)"
});

export const cleanupRouteSession = Object.freeze({
  "table": "prepared_route_startup_cleanup_routes",
  "fields": [
    "recovery_operation_id",
    "ordinal",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "restore_recovery_operation_id"
  ],
  "integers": [
    "ordinal",
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value\nFROM main.prepared_route_startup_cleanup_routes AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), r.ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.restore_recovery_operation_id AS BLOB)"
});

export const cleanupRouteByBatch = Object.freeze({
  "table": "prepared_route_startup_cleanup_routes",
  "fields": [
    "recovery_operation_id",
    "ordinal",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "restore_recovery_operation_id"
  ],
  "integers": [
    "ordinal",
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision"
  ],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value\nFROM main.prepared_route_startup_cleanup_routes AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), r.ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.restore_recovery_operation_id AS BLOB)"
});

export const cleanupRouteByRoute = Object.freeze({
  "table": "prepared_route_startup_cleanup_routes",
  "fields": [
    "recovery_operation_id",
    "ordinal",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "restore_recovery_operation_id"
  ],
  "integers": [
    "ordinal",
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision"
  ],
  "binds": [
    "route_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value\nFROM main.prepared_route_startup_cleanup_routes AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), r.ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.restore_recovery_operation_id AS BLOB)"
});

export const crashByKey = Object.freeze({
  "table": "prepared_restore_crash_recoveries",
  "fields": [
    "restore_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "restore_recovery_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_restore_crash_recoveries AS r\nWHERE CAST(r.restore_recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.restore_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const crashAgent = Object.freeze({
  "table": "prepared_restore_crash_recoveries",
  "fields": [
    "restore_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_restore_crash_recoveries AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.restore_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const crashSession = Object.freeze({
  "table": "prepared_restore_crash_recoveries",
  "fields": [
    "restore_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_restore_crash_recoveries AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.restore_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const crashByBatch = Object.freeze({
  "table": "prepared_restore_crash_recoveries",
  "fields": [
    "restore_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_restore_crash_recoveries AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.restore_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const crashByRoute = Object.freeze({
  "table": "prepared_restore_crash_recoveries",
  "fields": [
    "restore_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "route_id"
  ],
  "sql": "SELECT\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_restore_crash_recoveries AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.restore_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const crashByRotate = Object.freeze({
  "table": "prepared_restore_crash_recoveries",
  "fields": [
    "restore_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "rotate_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_restore_crash_recoveries AS r\nWHERE CAST(r.rotate_operation_id AS BLOB) = ?\nORDER BY CAST(r.restore_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const crashTrace = Object.freeze({
  "table": "prepared_restore_crash_recoveries",
  "fields": [
    "restore_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.prepared_restore_crash_recoveries AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.restore_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const orphanByKey = Object.freeze({
  "table": "startup_orphan_recovery",
  "fields": [
    "orphan_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "orphan_recovery_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage, CAST(r.orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.startup_orphan_recovery AS r\nWHERE CAST(r.orphan_recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.orphan_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const orphanAgent = Object.freeze({
  "table": "startup_orphan_recovery",
  "fields": [
    "orphan_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage, CAST(r.orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.startup_orphan_recovery AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.orphan_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const orphanSession = Object.freeze({
  "table": "startup_orphan_recovery",
  "fields": [
    "orphan_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage, CAST(r.orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.startup_orphan_recovery AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.orphan_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const orphanByBatch = Object.freeze({
  "table": "startup_orphan_recovery",
  "fields": [
    "orphan_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage, CAST(r.orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.startup_orphan_recovery AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.orphan_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const orphanByRoute = Object.freeze({
  "table": "startup_orphan_recovery",
  "fields": [
    "orphan_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "route_id"
  ],
  "sql": "SELECT\n  typeof(r.orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage, CAST(r.orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.startup_orphan_recovery AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.orphan_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const orphanByRotate = Object.freeze({
  "table": "startup_orphan_recovery",
  "fields": [
    "orphan_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "rotate_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage, CAST(r.orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.startup_orphan_recovery AS r\nWHERE CAST(r.rotate_operation_id AS BLOB) = ?\nORDER BY CAST(r.orphan_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const orphanTrace = Object.freeze({
  "table": "startup_orphan_recovery",
  "fields": [
    "orphan_recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage, CAST(r.orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.startup_orphan_recovery AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.orphan_recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const drainByKey = Object.freeze({
  "table": "scope_drains",
  "fields": [
    "drain_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "drain_id"
  ],
  "sql": "SELECT\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_child_ordinal) AS scope_claim_child_ordinal_storage, r.scope_claim_child_ordinal AS scope_claim_child_ordinal_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.scope_drains AS r\nWHERE CAST(r.drain_id AS BLOB) = ?\nORDER BY CAST(r.drain_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, r.scope_claim_child_ordinal, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const drainByBatch = Object.freeze({
  "table": "scope_drains",
  "fields": [
    "drain_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_child_ordinal) AS scope_claim_child_ordinal_storage, r.scope_claim_child_ordinal AS scope_claim_child_ordinal_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.scope_drains AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.drain_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, r.scope_claim_child_ordinal, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const drainByRotate = Object.freeze({
  "table": "scope_drains",
  "fields": [
    "drain_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "rotate_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_child_ordinal) AS scope_claim_child_ordinal_storage, r.scope_claim_child_ordinal AS scope_claim_child_ordinal_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.scope_drains AS r\nWHERE CAST(r.rotate_operation_id AS BLOB) = ?\nORDER BY CAST(r.drain_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, r.scope_claim_child_ordinal, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const drainTrace = Object.freeze({
  "table": "scope_drains",
  "fields": [
    "drain_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "scope_claim_epoch",
    "scope_claim_child_ordinal",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_child_ordinal) AS scope_claim_child_ordinal_storage, r.scope_claim_child_ordinal AS scope_claim_child_ordinal_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.scope_drains AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.drain_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, r.scope_claim_child_ordinal, CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementByKey = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "retirement_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.retirement_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementAgent = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementSession = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementByBatch = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementByRoute = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "route_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementByRotate = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "rotate_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.rotate_operation_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementTrace = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const claimRecoveryByKey = Object.freeze({
  "table": "fleet_scope_claim_recovery",
  "fields": [
    "recovery_operation_id",
    "scope_claim_id",
    "expected_claim_epoch",
    "expected_accepted_batch_id"
  ],
  "integers": [
    "expected_claim_epoch"
  ],
  "binds": [
    "recovery_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.expected_claim_epoch) AS expected_claim_epoch_storage, r.expected_claim_epoch AS expected_claim_epoch_value,\n  typeof(r.expected_accepted_batch_id) AS expected_accepted_batch_id_storage, CAST(r.expected_accepted_batch_id AS BLOB) AS expected_accepted_batch_id_value\nFROM main.fleet_scope_claim_recovery AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.expected_claim_epoch, CAST(r.expected_accepted_batch_id AS BLOB)"
});

export const claimRecoveryTrace = Object.freeze({
  "table": "fleet_scope_claim_recovery",
  "fields": [
    "recovery_operation_id",
    "scope_claim_id",
    "expected_claim_epoch",
    "expected_accepted_batch_id"
  ],
  "integers": [
    "expected_claim_epoch"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.expected_claim_epoch) AS expected_claim_epoch_storage, r.expected_claim_epoch AS expected_claim_epoch_value,\n  typeof(r.expected_accepted_batch_id) AS expected_accepted_batch_id_storage, CAST(r.expected_accepted_batch_id AS BLOB) AS expected_accepted_batch_id_value\nFROM main.fleet_scope_claim_recovery AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.expected_claim_epoch, CAST(r.expected_accepted_batch_id AS BLOB)"
});

export const cleanupRoutesByOperation = Object.freeze({
  "table": "prepared_route_startup_cleanup_routes",
  "fields": [
    "recovery_operation_id",
    "ordinal",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "route_id",
    "generation",
    "workspace_manifest_id",
    "workspace_revision",
    "restore_operation_id",
    "restore_recovery_operation_id"
  ],
  "integers": [
    "ordinal",
    "scope_epoch",
    "batch_member_ordinal",
    "generation",
    "workspace_revision"
  ],
  "binds": [
    "recovery_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.restore_operation_id) AS restore_operation_id_storage, CAST(r.restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(r.restore_recovery_operation_id) AS restore_recovery_operation_id_storage, CAST(r.restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value\nFROM main.prepared_route_startup_cleanup_routes AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), r.ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.restore_operation_id AS BLOB), CAST(r.restore_recovery_operation_id AS BLOB)"
});

export const fleetRetirementsByDrain = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "drain_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.drain_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const fleetRetirementByCapture = Object.freeze({
  "table": "route_retirements",
  "fields": [
    "retirement_id",
    "drain_id",
    "org_id",
    "agent_id",
    "session_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "expected_manifest_id",
    "expected_workspace_revision",
    "captured_manifest_id",
    "captured_workspace_revision",
    "capture_operation_id",
    "compute_lost_operation_id",
    "terminal_admin_operation_id",
    "rotate_operation_id",
    "rotate_step_ordinal",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "expected_workspace_revision",
    "captured_workspace_revision",
    "rotate_step_ordinal",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "capture_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.captured_workspace_revision) AS captured_workspace_revision_storage, r.captured_workspace_revision AS captured_workspace_revision_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.compute_lost_operation_id) AS compute_lost_operation_id_storage, CAST(r.compute_lost_operation_id AS BLOB) AS compute_lost_operation_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value\nFROM main.route_retirements AS r\nWHERE CAST(r.capture_operation_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.drain_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision, CAST(r.captured_manifest_id AS BLOB), r.captured_workspace_revision, CAST(r.capture_operation_id AS BLOB), CAST(r.compute_lost_operation_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), r.rotate_step_ordinal, CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB)"
});

export const claimRecoveriesByClaim = Object.freeze({
  "table": "fleet_scope_claim_recovery",
  "fields": [
    "recovery_operation_id",
    "scope_claim_id",
    "expected_claim_epoch",
    "expected_accepted_batch_id"
  ],
  "integers": [
    "expected_claim_epoch"
  ],
  "binds": [
    "scope_claim_id",
    "expected_claim_epoch"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.expected_claim_epoch) AS expected_claim_epoch_storage, r.expected_claim_epoch AS expected_claim_epoch_value,\n  typeof(r.expected_accepted_batch_id) AS expected_accepted_batch_id_storage, CAST(r.expected_accepted_batch_id AS BLOB) AS expected_accepted_batch_id_value\nFROM main.fleet_scope_claim_recovery AS r\nWHERE CAST(r.scope_claim_id AS BLOB) = ?\n  AND r.expected_claim_epoch = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.expected_claim_epoch, CAST(r.expected_accepted_batch_id AS BLOB)"
});

export const literalNames = Object.freeze(["cleanupByKey","cleanupByBatch","cleanupByRotate","cleanupTrace","cleanupRouteByKey","cleanupRouteAgent","cleanupRouteSession","cleanupRouteByBatch","cleanupRouteByRoute","crashByKey","crashAgent","crashSession","crashByBatch","crashByRoute","crashByRotate","crashTrace","orphanByKey","orphanAgent","orphanSession","orphanByBatch","orphanByRoute","orphanByRotate","orphanTrace","drainByKey","drainByBatch","drainByRotate","drainTrace","fleetRetirementByKey","fleetRetirementAgent","fleetRetirementSession","fleetRetirementByBatch","fleetRetirementByRoute","fleetRetirementByRotate","fleetRetirementTrace","claimRecoveryByKey","claimRecoveryTrace","cleanupRoutesByOperation","fleetRetirementsByDrain","fleetRetirementByCapture","claimRecoveriesByClaim"]);
