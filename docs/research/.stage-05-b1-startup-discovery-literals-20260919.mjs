// GENERATED fixed B1 ordinary-startup/capture-recovery locator candidates.
export const startupByKey = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "startup_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.startup_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupAgent = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupSession = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupTrace = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupRecoveryByKey = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "recovery_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const startupRecoveryAgent = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const startupRecoverySession = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const startupRecoveryTrace = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const captureRecoveryByKey = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "recovery_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const captureRecoveryAgent = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const captureRecoverySession = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const captureRecoveryTrace = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const captureCandidateByKey = Object.freeze({
  "table": "platform_workspace_manifest_candidates",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "manifest_generation",
    "manifest_id",
    "mutation_id",
    "capture_operation_id",
    "base_workspace_version",
    "base_manifest_id"
  ],
  "integers": [
    "manifest_generation",
    "base_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "manifest_generation"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.manifest_generation) AS manifest_generation_storage, r.manifest_generation AS manifest_generation_value,\n  typeof(r.manifest_id) AS manifest_id_storage, CAST(r.manifest_id AS BLOB) AS manifest_id_value,\n  typeof(r.mutation_id) AS mutation_id_storage, CAST(r.mutation_id AS BLOB) AS mutation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_manifest_id) AS base_manifest_id_storage, CAST(r.base_manifest_id AS BLOB) AS base_manifest_id_value\nFROM main.platform_workspace_manifest_candidates AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND r.manifest_generation = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.manifest_generation, CAST(r.manifest_id AS BLOB), CAST(r.mutation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), r.base_workspace_version, CAST(r.base_manifest_id AS BLOB)"
});

export const startupByRoute = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "route_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupByBatch = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupByOwner = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.admin_operation_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupByRetirement = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "retirement_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.retirement_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const startupByRecovery = Object.freeze({
  "table": "platform_session_route_startups",
  "fields": [
    "startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "retirement_id",
    "source_previous_reconciliation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "source_transcript_version",
    "source_transcript_head",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "selected_recovery_id"
  ],
  "integers": [
    "source_workspace_version",
    "source_transcript_version",
    "scope_epoch",
    "generation"
  ],
  "binds": [
    "selected_recovery_id"
  ],
  "sql": "SELECT\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.source_transcript_version) AS source_transcript_version_storage, r.source_transcript_version AS source_transcript_version_value,\n  typeof(r.source_transcript_head) AS source_transcript_head_storage, CAST(r.source_transcript_head AS BLOB) AS source_transcript_head_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value\nFROM main.platform_session_route_startups AS r\nWHERE CAST(r.selected_recovery_id AS BLOB) = ?\nORDER BY CAST(r.startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), r.source_transcript_version, CAST(r.source_transcript_head AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.selected_recovery_id AS BLOB)"
});

export const recoveriesByStartup = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "startup_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.startup_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const recoveryByPrevious = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "previous_recovery_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.previous_recovery_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const recoveryByOwner = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.admin_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const recoveryByAbandoned = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "abandoned_admin_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.abandoned_admin_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const recoveryByRoute = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "route_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const recoveryByBatch = Object.freeze({
  "table": "platform_session_route_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "startup_id",
    "batch_id",
    "route_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id"
  ],
  "integers": [],
  "binds": [
    "batch_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.startup_id) AS startup_id_storage, CAST(r.startup_id AS BLOB) AS startup_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value\nFROM main.platform_session_route_startup_recoveries AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.startup_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB)"
});

export const captureRecoveryByOperation = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.capture_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const captureRecoveryByOwner = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.capture_admin_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const captureRecoveryByRetirement = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "retirement_id"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.retirement_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const captureRecoveryByCandidate = Object.freeze({
  "table": "platform_workspace_capture_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_operation_id",
    "capture_admin_operation_id",
    "retirement_id",
    "candidate_generation",
    "base_workspace_version",
    "base_workspace_manifest_id"
  ],
  "integers": [
    "candidate_generation",
    "base_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "candidate_generation"
  ],
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value\nFROM main.platform_workspace_capture_recoveries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND r.candidate_generation = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.retirement_id AS BLOB), r.candidate_generation, r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB)"
});

export const literalNames = Object.freeze(["startupByKey","startupAgent","startupSession","startupTrace","startupRecoveryByKey","startupRecoveryAgent","startupRecoverySession","startupRecoveryTrace","captureRecoveryByKey","captureRecoveryAgent","captureRecoverySession","captureRecoveryTrace","captureCandidateByKey","startupByRoute","startupByBatch","startupByOwner","startupByRetirement","startupByRecovery","recoveriesByStartup","recoveryByPrevious","recoveryByOwner","recoveryByAbandoned","recoveryByRoute","recoveryByBatch","captureRecoveryByOperation","captureRecoveryByOwner","captureRecoveryByRetirement","captureRecoveryByCandidate"]);
