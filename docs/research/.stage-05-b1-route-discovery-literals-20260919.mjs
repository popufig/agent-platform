// GENERATED fixed B1 route/lifecycle locator candidates; no verdict or production reader.
export const scopeByKey = Object.freeze({
  "table": "route_scopes",
  "fields": [
    "scope_id",
    "org_id",
    "agent_id",
    "session_id",
    "epoch",
    "current_batch_id"
  ],
  "integers": [
    "epoch"
  ],
  "binds": [
    "scope_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.epoch) AS epoch_storage, r.epoch AS epoch_value,\n  typeof(r.current_batch_id) AS current_batch_id_storage, CAST(r.current_batch_id AS BLOB) AS current_batch_id_value\nFROM main.route_scopes AS r\nWHERE CAST(r.scope_id AS BLOB) = ?\nORDER BY CAST(r.scope_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.epoch, CAST(r.current_batch_id AS BLOB)"
});

export const scopeAgent = Object.freeze({
  "table": "route_scopes",
  "fields": [
    "scope_id",
    "org_id",
    "agent_id",
    "session_id",
    "epoch",
    "current_batch_id"
  ],
  "integers": [
    "epoch"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.epoch) AS epoch_storage, r.epoch AS epoch_value,\n  typeof(r.current_batch_id) AS current_batch_id_storage, CAST(r.current_batch_id AS BLOB) AS current_batch_id_value\nFROM main.route_scopes AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.scope_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.epoch, CAST(r.current_batch_id AS BLOB)"
});

export const scopeSession = Object.freeze({
  "table": "route_scopes",
  "fields": [
    "scope_id",
    "org_id",
    "agent_id",
    "session_id",
    "epoch",
    "current_batch_id"
  ],
  "integers": [
    "epoch"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.epoch) AS epoch_storage, r.epoch AS epoch_value,\n  typeof(r.current_batch_id) AS current_batch_id_storage, CAST(r.current_batch_id AS BLOB) AS current_batch_id_value\nFROM main.route_scopes AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.scope_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.epoch, CAST(r.current_batch_id AS BLOB)"
});

export const batchByKey = Object.freeze({
  "table": "route_batches",
  "fields": [
    "batch_id",
    "scope_id",
    "scope_epoch",
    "org_id",
    "agent_id",
    "session_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "scope_claim_id",
    "scope_claim_epoch",
    "rotate_operation_id"
  ],
  "integers": [
    "scope_epoch",
    "binding_publication_epoch",
    "scope_claim_epoch"
  ],
  "binds": [
    "batch_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value\nFROM main.route_batches AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.batch_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.rotate_operation_id AS BLOB)"
});

export const batchAgent = Object.freeze({
  "table": "route_batches",
  "fields": [
    "batch_id",
    "scope_id",
    "scope_epoch",
    "org_id",
    "agent_id",
    "session_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "scope_claim_id",
    "scope_claim_epoch",
    "rotate_operation_id"
  ],
  "integers": [
    "scope_epoch",
    "binding_publication_epoch",
    "scope_claim_epoch"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value\nFROM main.route_batches AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.batch_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.rotate_operation_id AS BLOB)"
});

export const batchSession = Object.freeze({
  "table": "route_batches",
  "fields": [
    "batch_id",
    "scope_id",
    "scope_epoch",
    "org_id",
    "agent_id",
    "session_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "scope_claim_id",
    "scope_claim_epoch",
    "rotate_operation_id"
  ],
  "integers": [
    "scope_epoch",
    "binding_publication_epoch",
    "scope_claim_epoch"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value\nFROM main.route_batches AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.batch_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.rotate_operation_id AS BLOB)"
});

export const generationByKey = Object.freeze({
  "table": "route_generations",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "binding_member_ordinal",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "batch_member_ordinal",
    "binding_publication_epoch",
    "binding_member_ordinal"
  ],
  "binds": [
    "route_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.binding_member_ordinal) AS binding_member_ordinal_storage, r.binding_member_ordinal AS binding_member_ordinal_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.route_generations AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, r.binding_member_ordinal, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const generationAgent = Object.freeze({
  "table": "route_generations",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "binding_member_ordinal",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "batch_member_ordinal",
    "binding_publication_epoch",
    "binding_member_ordinal"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.binding_member_ordinal) AS binding_member_ordinal_storage, r.binding_member_ordinal AS binding_member_ordinal_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.route_generations AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, r.binding_member_ordinal, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const generationSession = Object.freeze({
  "table": "route_generations",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "binding_member_ordinal",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "batch_member_ordinal",
    "binding_publication_epoch",
    "binding_member_ordinal"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.binding_member_ordinal) AS binding_member_ordinal_storage, r.binding_member_ordinal AS binding_member_ordinal_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.route_generations AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, r.binding_member_ordinal, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const preparedByKey = Object.freeze({
  "table": "prepared_route_startups",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "workspace_manifest_id",
    "workspace_revision",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "rotate_operation_id",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "workspace_revision",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "route_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value\nFROM main.prepared_route_startups AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch"
});

export const preparedAgent = Object.freeze({
  "table": "prepared_route_startups",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "workspace_manifest_id",
    "workspace_revision",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "rotate_operation_id",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "workspace_revision",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value\nFROM main.prepared_route_startups AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch"
});

export const preparedSession = Object.freeze({
  "table": "prepared_route_startups",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "workspace_manifest_id",
    "workspace_revision",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "rotate_operation_id",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "workspace_revision",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value\nFROM main.prepared_route_startups AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch"
});

export const lazyByKey = Object.freeze({
  "table": "platform_session_lazy_startups",
  "fields": [
    "lazy_startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "turn_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "current_recovery_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "source_workspace_version"
  ],
  "binds": [
    "lazy_startup_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.current_recovery_operation_id) AS current_recovery_operation_id_storage, CAST(r.current_recovery_operation_id AS BLOB) AS current_recovery_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lazy_startups AS r\nWHERE CAST(r.lazy_startup_id AS BLOB) = ?\nORDER BY CAST(r.lazy_startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.current_recovery_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const lazyAgent = Object.freeze({
  "table": "platform_session_lazy_startups",
  "fields": [
    "lazy_startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "turn_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "current_recovery_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "source_workspace_version"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.current_recovery_operation_id) AS current_recovery_operation_id_storage, CAST(r.current_recovery_operation_id AS BLOB) AS current_recovery_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lazy_startups AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.lazy_startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.current_recovery_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const lazySession = Object.freeze({
  "table": "platform_session_lazy_startups",
  "fields": [
    "lazy_startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "turn_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "current_recovery_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "source_workspace_version"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.current_recovery_operation_id) AS current_recovery_operation_id_storage, CAST(r.current_recovery_operation_id AS BLOB) AS current_recovery_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lazy_startups AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.lazy_startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.current_recovery_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const lazyRecoveryByKey = Object.freeze({
  "table": "platform_session_lazy_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "lazy_startup_id",
    "source_turn_id",
    "admin_operation_id",
    "expected_prepared_route_id",
    "expected_route_generation",
    "expected_batch_id"
  ],
  "integers": [
    "expected_route_generation"
  ],
  "binds": [
    "recovery_operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.source_turn_id) AS source_turn_id_storage, CAST(r.source_turn_id AS BLOB) AS source_turn_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_prepared_route_id) AS expected_prepared_route_id_storage, CAST(r.expected_prepared_route_id AS BLOB) AS expected_prepared_route_id_value,\n  typeof(r.expected_route_generation) AS expected_route_generation_storage, r.expected_route_generation AS expected_route_generation_value,\n  typeof(r.expected_batch_id) AS expected_batch_id_storage, CAST(r.expected_batch_id AS BLOB) AS expected_batch_id_value\nFROM main.platform_session_lazy_startup_recoveries AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.lazy_startup_id AS BLOB), CAST(r.source_turn_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_prepared_route_id AS BLOB), r.expected_route_generation, CAST(r.expected_batch_id AS BLOB)"
});

export const lazyRecoveryAgent = Object.freeze({
  "table": "platform_session_lazy_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "lazy_startup_id",
    "source_turn_id",
    "admin_operation_id",
    "expected_prepared_route_id",
    "expected_route_generation",
    "expected_batch_id"
  ],
  "integers": [
    "expected_route_generation"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.source_turn_id) AS source_turn_id_storage, CAST(r.source_turn_id AS BLOB) AS source_turn_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_prepared_route_id) AS expected_prepared_route_id_storage, CAST(r.expected_prepared_route_id AS BLOB) AS expected_prepared_route_id_value,\n  typeof(r.expected_route_generation) AS expected_route_generation_storage, r.expected_route_generation AS expected_route_generation_value,\n  typeof(r.expected_batch_id) AS expected_batch_id_storage, CAST(r.expected_batch_id AS BLOB) AS expected_batch_id_value\nFROM main.platform_session_lazy_startup_recoveries AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.lazy_startup_id AS BLOB), CAST(r.source_turn_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_prepared_route_id AS BLOB), r.expected_route_generation, CAST(r.expected_batch_id AS BLOB)"
});

export const lazyRecoverySession = Object.freeze({
  "table": "platform_session_lazy_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "lazy_startup_id",
    "source_turn_id",
    "admin_operation_id",
    "expected_prepared_route_id",
    "expected_route_generation",
    "expected_batch_id"
  ],
  "integers": [
    "expected_route_generation"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.source_turn_id) AS source_turn_id_storage, CAST(r.source_turn_id AS BLOB) AS source_turn_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_prepared_route_id) AS expected_prepared_route_id_storage, CAST(r.expected_prepared_route_id AS BLOB) AS expected_prepared_route_id_value,\n  typeof(r.expected_route_generation) AS expected_route_generation_storage, r.expected_route_generation AS expected_route_generation_value,\n  typeof(r.expected_batch_id) AS expected_batch_id_storage, CAST(r.expected_batch_id AS BLOB) AS expected_batch_id_value\nFROM main.platform_session_lazy_startup_recoveries AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.lazy_startup_id AS BLOB), CAST(r.source_turn_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_prepared_route_id AS BLOB), r.expected_route_generation, CAST(r.expected_batch_id AS BLOB)"
});

export const reconciliationByKey = Object.freeze({
  "table": "platform_session_lifecycle_reconciliations",
  "fields": [
    "reconciliation_id",
    "org_id",
    "agent_id",
    "session_id",
    "previous_reconciliation_id"
  ],
  "integers": [],
  "binds": [
    "reconciliation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.previous_reconciliation_id) AS previous_reconciliation_id_storage, CAST(r.previous_reconciliation_id AS BLOB) AS previous_reconciliation_id_value\nFROM main.platform_session_lifecycle_reconciliations AS r\nWHERE CAST(r.reconciliation_id AS BLOB) = ?\nORDER BY CAST(r.reconciliation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.previous_reconciliation_id AS BLOB)"
});

export const reconciliationAgent = Object.freeze({
  "table": "platform_session_lifecycle_reconciliations",
  "fields": [
    "reconciliation_id",
    "org_id",
    "agent_id",
    "session_id",
    "previous_reconciliation_id"
  ],
  "integers": [],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.previous_reconciliation_id) AS previous_reconciliation_id_storage, CAST(r.previous_reconciliation_id AS BLOB) AS previous_reconciliation_id_value\nFROM main.platform_session_lifecycle_reconciliations AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.reconciliation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.previous_reconciliation_id AS BLOB)"
});

export const reconciliationSession = Object.freeze({
  "table": "platform_session_lifecycle_reconciliations",
  "fields": [
    "reconciliation_id",
    "org_id",
    "agent_id",
    "session_id",
    "previous_reconciliation_id"
  ],
  "integers": [],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.previous_reconciliation_id) AS previous_reconciliation_id_storage, CAST(r.previous_reconciliation_id AS BLOB) AS previous_reconciliation_id_value\nFROM main.platform_session_lifecycle_reconciliations AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.reconciliation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.previous_reconciliation_id AS BLOB)"
});

export const reconciliationRefByKey = Object.freeze({
  "table": "platform_session_lifecycle_reconciliation_refs",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "reconciliation_id",
    "ordinal",
    "lazy_startup_id",
    "lazy_recovery_operation_id",
    "route_startup_route_id",
    "workspace_operation_id",
    "prepared_cleanup_operation_id",
    "prepared_cleanup_route_id",
    "restore_crash_recovery_operation_id",
    "startup_orphan_recovery_operation_id",
    "failed_recovery_operation_id"
  ],
  "integers": [
    "ordinal"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "reconciliation_id",
    "ordinal"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.lazy_recovery_operation_id) AS lazy_recovery_operation_id_storage, CAST(r.lazy_recovery_operation_id AS BLOB) AS lazy_recovery_operation_id_value,\n  typeof(r.route_startup_route_id) AS route_startup_route_id_storage, CAST(r.route_startup_route_id AS BLOB) AS route_startup_route_id_value,\n  typeof(r.workspace_operation_id) AS workspace_operation_id_storage, CAST(r.workspace_operation_id AS BLOB) AS workspace_operation_id_value,\n  typeof(r.prepared_cleanup_operation_id) AS prepared_cleanup_operation_id_storage, CAST(r.prepared_cleanup_operation_id AS BLOB) AS prepared_cleanup_operation_id_value,\n  typeof(r.prepared_cleanup_route_id) AS prepared_cleanup_route_id_storage, CAST(r.prepared_cleanup_route_id AS BLOB) AS prepared_cleanup_route_id_value,\n  typeof(r.restore_crash_recovery_operation_id) AS restore_crash_recovery_operation_id_storage, CAST(r.restore_crash_recovery_operation_id AS BLOB) AS restore_crash_recovery_operation_id_value,\n  typeof(r.startup_orphan_recovery_operation_id) AS startup_orphan_recovery_operation_id_storage, CAST(r.startup_orphan_recovery_operation_id AS BLOB) AS startup_orphan_recovery_operation_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value\nFROM main.platform_session_lifecycle_reconciliation_refs AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.reconciliation_id AS BLOB) = ?\n  AND r.ordinal = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.reconciliation_id AS BLOB), r.ordinal, CAST(r.lazy_startup_id AS BLOB), CAST(r.lazy_recovery_operation_id AS BLOB), CAST(r.route_startup_route_id AS BLOB), CAST(r.workspace_operation_id AS BLOB), CAST(r.prepared_cleanup_operation_id AS BLOB), CAST(r.prepared_cleanup_route_id AS BLOB), CAST(r.restore_crash_recovery_operation_id AS BLOB), CAST(r.startup_orphan_recovery_operation_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB)"
});

export const reconciliationRefAgent = Object.freeze({
  "table": "platform_session_lifecycle_reconciliation_refs",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "reconciliation_id",
    "ordinal",
    "lazy_startup_id",
    "lazy_recovery_operation_id",
    "route_startup_route_id",
    "workspace_operation_id",
    "prepared_cleanup_operation_id",
    "prepared_cleanup_route_id",
    "restore_crash_recovery_operation_id",
    "startup_orphan_recovery_operation_id",
    "failed_recovery_operation_id"
  ],
  "integers": [
    "ordinal"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.lazy_recovery_operation_id) AS lazy_recovery_operation_id_storage, CAST(r.lazy_recovery_operation_id AS BLOB) AS lazy_recovery_operation_id_value,\n  typeof(r.route_startup_route_id) AS route_startup_route_id_storage, CAST(r.route_startup_route_id AS BLOB) AS route_startup_route_id_value,\n  typeof(r.workspace_operation_id) AS workspace_operation_id_storage, CAST(r.workspace_operation_id AS BLOB) AS workspace_operation_id_value,\n  typeof(r.prepared_cleanup_operation_id) AS prepared_cleanup_operation_id_storage, CAST(r.prepared_cleanup_operation_id AS BLOB) AS prepared_cleanup_operation_id_value,\n  typeof(r.prepared_cleanup_route_id) AS prepared_cleanup_route_id_storage, CAST(r.prepared_cleanup_route_id AS BLOB) AS prepared_cleanup_route_id_value,\n  typeof(r.restore_crash_recovery_operation_id) AS restore_crash_recovery_operation_id_storage, CAST(r.restore_crash_recovery_operation_id AS BLOB) AS restore_crash_recovery_operation_id_value,\n  typeof(r.startup_orphan_recovery_operation_id) AS startup_orphan_recovery_operation_id_storage, CAST(r.startup_orphan_recovery_operation_id AS BLOB) AS startup_orphan_recovery_operation_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value\nFROM main.platform_session_lifecycle_reconciliation_refs AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.reconciliation_id AS BLOB), r.ordinal, CAST(r.lazy_startup_id AS BLOB), CAST(r.lazy_recovery_operation_id AS BLOB), CAST(r.route_startup_route_id AS BLOB), CAST(r.workspace_operation_id AS BLOB), CAST(r.prepared_cleanup_operation_id AS BLOB), CAST(r.prepared_cleanup_route_id AS BLOB), CAST(r.restore_crash_recovery_operation_id AS BLOB), CAST(r.startup_orphan_recovery_operation_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB)"
});

export const reconciliationRefSession = Object.freeze({
  "table": "platform_session_lifecycle_reconciliation_refs",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "reconciliation_id",
    "ordinal",
    "lazy_startup_id",
    "lazy_recovery_operation_id",
    "route_startup_route_id",
    "workspace_operation_id",
    "prepared_cleanup_operation_id",
    "prepared_cleanup_route_id",
    "restore_crash_recovery_operation_id",
    "startup_orphan_recovery_operation_id",
    "failed_recovery_operation_id"
  ],
  "integers": [
    "ordinal"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.lazy_recovery_operation_id) AS lazy_recovery_operation_id_storage, CAST(r.lazy_recovery_operation_id AS BLOB) AS lazy_recovery_operation_id_value,\n  typeof(r.route_startup_route_id) AS route_startup_route_id_storage, CAST(r.route_startup_route_id AS BLOB) AS route_startup_route_id_value,\n  typeof(r.workspace_operation_id) AS workspace_operation_id_storage, CAST(r.workspace_operation_id AS BLOB) AS workspace_operation_id_value,\n  typeof(r.prepared_cleanup_operation_id) AS prepared_cleanup_operation_id_storage, CAST(r.prepared_cleanup_operation_id AS BLOB) AS prepared_cleanup_operation_id_value,\n  typeof(r.prepared_cleanup_route_id) AS prepared_cleanup_route_id_storage, CAST(r.prepared_cleanup_route_id AS BLOB) AS prepared_cleanup_route_id_value,\n  typeof(r.restore_crash_recovery_operation_id) AS restore_crash_recovery_operation_id_storage, CAST(r.restore_crash_recovery_operation_id AS BLOB) AS restore_crash_recovery_operation_id_value,\n  typeof(r.startup_orphan_recovery_operation_id) AS startup_orphan_recovery_operation_id_storage, CAST(r.startup_orphan_recovery_operation_id AS BLOB) AS startup_orphan_recovery_operation_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value\nFROM main.platform_session_lifecycle_reconciliation_refs AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.reconciliation_id AS BLOB), r.ordinal, CAST(r.lazy_startup_id AS BLOB), CAST(r.lazy_recovery_operation_id AS BLOB), CAST(r.route_startup_route_id AS BLOB), CAST(r.workspace_operation_id AS BLOB), CAST(r.prepared_cleanup_operation_id AS BLOB), CAST(r.prepared_cleanup_route_id AS BLOB), CAST(r.restore_crash_recovery_operation_id AS BLOB), CAST(r.startup_orphan_recovery_operation_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB)"
});

export const failedRecoveryByKey = Object.freeze({
  "table": "platform_session_lifecycle_recovery_operations",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "expected_previous_reconciliation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "prepared_route_id",
    "route_generation",
    "workspace_restore_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "route_generation",
    "source_workspace_version"
  ],
  "binds": [
    "recovery_operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage, CAST(r.expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.prepared_route_id) AS prepared_route_id_storage, CAST(r.prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(r.route_generation) AS route_generation_storage, r.route_generation AS route_generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lifecycle_recovery_operations AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_previous_reconciliation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.prepared_route_id AS BLOB), r.route_generation, CAST(r.workspace_restore_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const failedRecoveryAgent = Object.freeze({
  "table": "platform_session_lifecycle_recovery_operations",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "expected_previous_reconciliation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "prepared_route_id",
    "route_generation",
    "workspace_restore_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "route_generation",
    "source_workspace_version"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage, CAST(r.expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.prepared_route_id) AS prepared_route_id_storage, CAST(r.prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(r.route_generation) AS route_generation_storage, r.route_generation AS route_generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lifecycle_recovery_operations AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_previous_reconciliation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.prepared_route_id AS BLOB), r.route_generation, CAST(r.workspace_restore_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const failedRecoverySession = Object.freeze({
  "table": "platform_session_lifecycle_recovery_operations",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "expected_previous_reconciliation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "prepared_route_id",
    "route_generation",
    "workspace_restore_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "route_generation",
    "source_workspace_version"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage, CAST(r.expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.prepared_route_id) AS prepared_route_id_storage, CAST(r.prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(r.route_generation) AS route_generation_storage, r.route_generation AS route_generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lifecycle_recovery_operations AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_previous_reconciliation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.prepared_route_id AS BLOB), r.route_generation, CAST(r.workspace_restore_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const retirementByKey = Object.freeze({
  "table": "platform_session_route_retirements",
  "fields": [
    "retirement_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id",
    "capture_operation_id",
    "route_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "source_previous_reconciliation_id",
    "base_workspace_version",
    "base_workspace_manifest_id",
    "base_transcript_version",
    "base_transcript_head",
    "captured_workspace_version",
    "captured_manifest_id",
    "terminal_admin_operation_id",
    "selected_recovery_id",
    "config_version",
    "configuration_digest",
    "resolved_bundle_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "base_workspace_version",
    "base_transcript_version",
    "captured_workspace_version",
    "config_version"
  ],
  "binds": [
    "retirement_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,\n  typeof(r.base_transcript_head) AS base_transcript_head_storage, CAST(r.base_transcript_head AS BLOB) AS base_transcript_head_value,\n  typeof(r.captured_workspace_version) AS captured_workspace_version_storage, r.captured_workspace_version AS captured_workspace_version_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,\n  typeof(r.configuration_digest) AS configuration_digest_storage, CAST(r.configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(r.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(r.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value\nFROM main.platform_session_route_retirements AS r\nWHERE CAST(r.retirement_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB), r.base_transcript_version, CAST(r.base_transcript_head AS BLOB), r.captured_workspace_version, CAST(r.captured_manifest_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.selected_recovery_id AS BLOB), r.config_version, CAST(r.configuration_digest AS BLOB), CAST(r.resolved_bundle_digest AS BLOB)"
});

export const retirementAgent = Object.freeze({
  "table": "platform_session_route_retirements",
  "fields": [
    "retirement_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id",
    "capture_operation_id",
    "route_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "source_previous_reconciliation_id",
    "base_workspace_version",
    "base_workspace_manifest_id",
    "base_transcript_version",
    "base_transcript_head",
    "captured_workspace_version",
    "captured_manifest_id",
    "terminal_admin_operation_id",
    "selected_recovery_id",
    "config_version",
    "configuration_digest",
    "resolved_bundle_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "base_workspace_version",
    "base_transcript_version",
    "captured_workspace_version",
    "config_version"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,\n  typeof(r.base_transcript_head) AS base_transcript_head_storage, CAST(r.base_transcript_head AS BLOB) AS base_transcript_head_value,\n  typeof(r.captured_workspace_version) AS captured_workspace_version_storage, r.captured_workspace_version AS captured_workspace_version_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,\n  typeof(r.configuration_digest) AS configuration_digest_storage, CAST(r.configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(r.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(r.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value\nFROM main.platform_session_route_retirements AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB), r.base_transcript_version, CAST(r.base_transcript_head AS BLOB), r.captured_workspace_version, CAST(r.captured_manifest_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.selected_recovery_id AS BLOB), r.config_version, CAST(r.configuration_digest AS BLOB), CAST(r.resolved_bundle_digest AS BLOB)"
});

export const retirementSession = Object.freeze({
  "table": "platform_session_route_retirements",
  "fields": [
    "retirement_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id",
    "capture_operation_id",
    "route_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "source_previous_reconciliation_id",
    "base_workspace_version",
    "base_workspace_manifest_id",
    "base_transcript_version",
    "base_transcript_head",
    "captured_workspace_version",
    "captured_manifest_id",
    "terminal_admin_operation_id",
    "selected_recovery_id",
    "config_version",
    "configuration_digest",
    "resolved_bundle_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "base_workspace_version",
    "base_transcript_version",
    "captured_workspace_version",
    "config_version"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,\n  typeof(r.base_transcript_head) AS base_transcript_head_storage, CAST(r.base_transcript_head AS BLOB) AS base_transcript_head_value,\n  typeof(r.captured_workspace_version) AS captured_workspace_version_storage, r.captured_workspace_version AS captured_workspace_version_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,\n  typeof(r.configuration_digest) AS configuration_digest_storage, CAST(r.configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(r.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(r.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value\nFROM main.platform_session_route_retirements AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB), r.base_transcript_version, CAST(r.base_transcript_head AS BLOB), r.captured_workspace_version, CAST(r.captured_manifest_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.selected_recovery_id AS BLOB), r.config_version, CAST(r.configuration_digest AS BLOB), CAST(r.resolved_bundle_digest AS BLOB)"
});

export const retirementRecoveryByKey = Object.freeze({
  "table": "platform_session_route_retirement_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "retirement_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id"
  ],
  "integers": [
    "source_workspace_version"
  ],
  "binds": [
    "recovery_operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value\nFROM main.platform_session_route_retirement_recoveries AS r\nWHERE CAST(r.recovery_operation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB)"
});

export const retirementRecoveryAgent = Object.freeze({
  "table": "platform_session_route_retirement_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "retirement_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id"
  ],
  "integers": [
    "source_workspace_version"
  ],
  "binds": [
    "agent_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value\nFROM main.platform_session_route_retirement_recoveries AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB)"
});

export const retirementRecoverySession = Object.freeze({
  "table": "platform_session_route_retirement_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "retirement_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id"
  ],
  "integers": [
    "source_workspace_version"
  ],
  "binds": [
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value\nFROM main.platform_session_route_retirement_recoveries AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB)"
});

export const pseRouteByKey = Object.freeze({
  "table": "platform_session_execution",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "current_route_id",
    "current_generation",
    "prepared_route_id",
    "last_lifecycle_reconciliation_id"
  ],
  "integers": [
    "current_generation"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.current_route_id) AS current_route_id_storage, CAST(r.current_route_id AS BLOB) AS current_route_id_value,\n  typeof(r.current_generation) AS current_generation_storage, r.current_generation AS current_generation_value,\n  typeof(r.prepared_route_id) AS prepared_route_id_storage, CAST(r.prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(r.last_lifecycle_reconciliation_id) AS last_lifecycle_reconciliation_id_storage, CAST(r.last_lifecycle_reconciliation_id AS BLOB) AS last_lifecycle_reconciliation_id_value\nFROM main.platform_session_execution AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.current_route_id AS BLOB), r.current_generation, CAST(r.prepared_route_id AS BLOB), CAST(r.last_lifecycle_reconciliation_id AS BLOB)"
});

export const scopeClaimByKey = Object.freeze({
  "table": "fleet_scope_command_claim",
  "fields": [
    "claim_id",
    "scope_id",
    "claim_epoch",
    "kind",
    "claim_shape",
    "accepted_batch_id",
    "initial_child_ordinal",
    "initial_child_kind",
    "initial_child_authority_id",
    "rotate_operation_id"
  ],
  "integers": [
    "claim_epoch",
    "initial_child_ordinal"
  ],
  "binds": [
    "claim_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.claim_id) AS claim_id_storage, CAST(r.claim_id AS BLOB) AS claim_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.claim_epoch) AS claim_epoch_storage, r.claim_epoch AS claim_epoch_value,\n  typeof(r.kind) AS kind_storage, CAST(r.kind AS BLOB) AS kind_value,\n  typeof(r.claim_shape) AS claim_shape_storage, CAST(r.claim_shape AS BLOB) AS claim_shape_value,\n  typeof(r.accepted_batch_id) AS accepted_batch_id_storage, CAST(r.accepted_batch_id AS BLOB) AS accepted_batch_id_value,\n  typeof(r.initial_child_ordinal) AS initial_child_ordinal_storage, r.initial_child_ordinal AS initial_child_ordinal_value,\n  typeof(r.initial_child_kind) AS initial_child_kind_storage, CAST(r.initial_child_kind AS BLOB) AS initial_child_kind_value,\n  typeof(r.initial_child_authority_id) AS initial_child_authority_id_storage, CAST(r.initial_child_authority_id AS BLOB) AS initial_child_authority_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value\nFROM main.fleet_scope_command_claim AS r\nWHERE CAST(r.claim_id AS BLOB) = ?\nORDER BY CAST(r.claim_id AS BLOB), CAST(r.scope_id AS BLOB), r.claim_epoch, CAST(r.kind AS BLOB), CAST(r.claim_shape AS BLOB), CAST(r.accepted_batch_id AS BLOB), r.initial_child_ordinal, CAST(r.initial_child_kind AS BLOB), CAST(r.initial_child_authority_id AS BLOB), CAST(r.rotate_operation_id AS BLOB)"
});

export const lifecycleChildByKey = Object.freeze({
  "table": "fleet_scope_lifecycle_child_ref",
  "fields": [
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id",
    "child_ordinal",
    "child_kind",
    "child_authority_id",
    "rotate_operation_id",
    "batch_id",
    "drain_id"
  ],
  "integers": [
    "scope_claim_epoch",
    "child_ordinal"
  ],
  "binds": [
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id",
    "child_ordinal"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.child_ordinal) AS child_ordinal_storage, r.child_ordinal AS child_ordinal_value,\n  typeof(r.child_kind) AS child_kind_storage, CAST(r.child_kind AS BLOB) AS child_kind_value,\n  typeof(r.child_authority_id) AS child_authority_id_storage, CAST(r.child_authority_id AS BLOB) AS child_authority_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value\nFROM main.fleet_scope_lifecycle_child_ref AS r\nWHERE CAST(r.scope_claim_id AS BLOB) = ?\n  AND r.scope_claim_epoch = ?\n  AND CAST(r.scope_id AS BLOB) = ?\n  AND r.child_ordinal = ?\nORDER BY CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_id AS BLOB), r.child_ordinal, CAST(r.child_kind AS BLOB), CAST(r.child_authority_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.drain_id AS BLOB)"
});

export const rotateByKey = Object.freeze({
  "table": "fleet_rotate_operation",
  "fields": [
    "operation_id",
    "scope_id",
    "expected_old_batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_ref_authority_id",
    "deployment_binding_id",
    "deployment_binding_digest",
    "deployment_binding_publication_epoch"
  ],
  "integers": [
    "scope_claim_epoch",
    "deployment_binding_publication_epoch"
  ],
  "binds": [
    "operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.expected_old_batch_id) AS expected_old_batch_id_storage, CAST(r.expected_old_batch_id AS BLOB) AS expected_old_batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_ref_authority_id) AS scope_claim_ref_authority_id_storage, CAST(r.scope_claim_ref_authority_id AS BLOB) AS scope_claim_ref_authority_id_value,\n  typeof(r.deployment_binding_id) AS deployment_binding_id_storage, CAST(r.deployment_binding_id AS BLOB) AS deployment_binding_id_value,\n  typeof(r.deployment_binding_digest) AS deployment_binding_digest_storage, CAST(r.deployment_binding_digest AS BLOB) AS deployment_binding_digest_value,\n  typeof(r.deployment_binding_publication_epoch) AS deployment_binding_publication_epoch_storage, r.deployment_binding_publication_epoch AS deployment_binding_publication_epoch_value\nFROM main.fleet_rotate_operation AS r\nWHERE CAST(r.operation_id AS BLOB) = ?\nORDER BY CAST(r.operation_id AS BLOB), CAST(r.scope_id AS BLOB), CAST(r.expected_old_batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_claim_ref_authority_id AS BLOB), CAST(r.deployment_binding_id AS BLOB), CAST(r.deployment_binding_digest AS BLOB), r.deployment_binding_publication_epoch"
});

export const rotateChildByKey = Object.freeze({
  "table": "fleet_rotate_child_ref",
  "fields": [
    "operation_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id",
    "step_ordinal",
    "child_kind",
    "child_authority_id",
    "lifecycle_ref_authority_id"
  ],
  "integers": [
    "scope_claim_epoch",
    "step_ordinal"
  ],
  "binds": [
    "operation_id",
    "step_ordinal"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.step_ordinal) AS step_ordinal_storage, r.step_ordinal AS step_ordinal_value,\n  typeof(r.child_kind) AS child_kind_storage, CAST(r.child_kind AS BLOB) AS child_kind_value,\n  typeof(r.child_authority_id) AS child_authority_id_storage, CAST(r.child_authority_id AS BLOB) AS child_authority_id_value,\n  typeof(r.lifecycle_ref_authority_id) AS lifecycle_ref_authority_id_storage, CAST(r.lifecycle_ref_authority_id AS BLOB) AS lifecycle_ref_authority_id_value\nFROM main.fleet_rotate_child_ref AS r\nWHERE CAST(r.operation_id AS BLOB) = ?\n  AND r.step_ordinal = ?\nORDER BY CAST(r.operation_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_id AS BLOB), r.step_ordinal, CAST(r.child_kind AS BLOB), CAST(r.child_authority_id AS BLOB), CAST(r.lifecycle_ref_authority_id AS BLOB)"
});

export const preflightByKey = Object.freeze({
  "table": "fleet_rotate_preflight_filesystem",
  "fields": [
    "preflight_id",
    "rotate_operation_id",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id",
    "rotate_step_ordinal",
    "deployment_binding_digest"
  ],
  "integers": [
    "rotate_scope_claim_epoch",
    "rotate_step_ordinal"
  ],
  "binds": [
    "preflight_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.preflight_id) AS preflight_id_storage, CAST(r.preflight_id AS BLOB) AS preflight_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.deployment_binding_digest) AS deployment_binding_digest_storage, CAST(r.deployment_binding_digest AS BLOB) AS deployment_binding_digest_value\nFROM main.fleet_rotate_preflight_filesystem AS r\nWHERE CAST(r.preflight_id AS BLOB) = ?\nORDER BY CAST(r.preflight_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB), r.rotate_step_ordinal, CAST(r.deployment_binding_digest AS BLOB)"
});

export const batchesByScope = Object.freeze({
  "table": "route_batches",
  "fields": [
    "batch_id",
    "scope_id",
    "scope_epoch",
    "org_id",
    "agent_id",
    "session_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "scope_claim_id",
    "scope_claim_epoch",
    "rotate_operation_id"
  ],
  "integers": [
    "scope_epoch",
    "binding_publication_epoch",
    "scope_claim_epoch"
  ],
  "binds": [
    "scope_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value\nFROM main.route_batches AS r\nWHERE CAST(r.scope_id AS BLOB) = ?\nORDER BY CAST(r.batch_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.rotate_operation_id AS BLOB)"
});

export const generationsByBatch = Object.freeze({
  "table": "route_generations",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "batch_member_ordinal",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "binding_id",
    "binding_digest",
    "binding_publication_epoch",
    "binding_member_ordinal",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "batch_member_ordinal",
    "binding_publication_epoch",
    "binding_member_ordinal"
  ],
  "binds": [
    "batch_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.batch_member_ordinal) AS batch_member_ordinal_storage, r.batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.binding_publication_epoch) AS binding_publication_epoch_storage, r.binding_publication_epoch AS binding_publication_epoch_value,\n  typeof(r.binding_member_ordinal) AS binding_member_ordinal_storage, r.binding_member_ordinal AS binding_member_ordinal_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.route_generations AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), r.batch_member_ordinal, CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.binding_publication_epoch, r.binding_member_ordinal, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const preparedByBatch = Object.freeze({
  "table": "prepared_route_startups",
  "fields": [
    "route_id",
    "org_id",
    "agent_id",
    "session_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "session_lazy_startup_id",
    "session_admin_startup_id",
    "failed_recovery_operation_id",
    "workspace_manifest_id",
    "workspace_revision",
    "sandbox_profile_id",
    "sandbox_profile_digest",
    "rotate_operation_id",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "workspace_revision",
    "rotate_scope_claim_epoch"
  ],
  "binds": [
    "batch_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.session_lazy_startup_id) AS session_lazy_startup_id_storage, CAST(r.session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(r.session_admin_startup_id) AS session_admin_startup_id_storage, CAST(r.session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.workspace_revision) AS workspace_revision_storage, r.workspace_revision AS workspace_revision_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value\nFROM main.prepared_route_startups AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.route_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.session_lazy_startup_id AS BLOB), CAST(r.session_admin_startup_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB), CAST(r.workspace_manifest_id AS BLOB), r.workspace_revision, CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch"
});

export const lazyByTurn = Object.freeze({
  "table": "platform_session_lazy_startups",
  "fields": [
    "lazy_startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "turn_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "current_recovery_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "source_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.current_recovery_operation_id) AS current_recovery_operation_id_storage, CAST(r.current_recovery_operation_id AS BLOB) AS current_recovery_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lazy_startups AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.turn_id AS BLOB) = ?\nORDER BY CAST(r.lazy_startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.current_recovery_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const lazyByRoute = Object.freeze({
  "table": "platform_session_lazy_startups",
  "fields": [
    "lazy_startup_id",
    "org_id",
    "agent_id",
    "session_id",
    "turn_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "route_id",
    "generation",
    "workspace_restore_operation_id",
    "current_recovery_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "generation",
    "source_workspace_version"
  ],
  "binds": [
    "route_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.current_recovery_operation_id) AS current_recovery_operation_id_storage, CAST(r.current_recovery_operation_id AS BLOB) AS current_recovery_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lazy_startups AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.lazy_startup_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.workspace_restore_operation_id AS BLOB), CAST(r.current_recovery_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const lazyRecoveriesByLazy = Object.freeze({
  "table": "platform_session_lazy_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "lazy_startup_id",
    "source_turn_id",
    "admin_operation_id",
    "expected_prepared_route_id",
    "expected_route_generation",
    "expected_batch_id"
  ],
  "integers": [
    "expected_route_generation"
  ],
  "binds": [
    "lazy_startup_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.source_turn_id) AS source_turn_id_storage, CAST(r.source_turn_id AS BLOB) AS source_turn_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_prepared_route_id) AS expected_prepared_route_id_storage, CAST(r.expected_prepared_route_id AS BLOB) AS expected_prepared_route_id_value,\n  typeof(r.expected_route_generation) AS expected_route_generation_storage, r.expected_route_generation AS expected_route_generation_value,\n  typeof(r.expected_batch_id) AS expected_batch_id_storage, CAST(r.expected_batch_id AS BLOB) AS expected_batch_id_value\nFROM main.platform_session_lazy_startup_recoveries AS r\nWHERE CAST(r.lazy_startup_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.lazy_startup_id AS BLOB), CAST(r.source_turn_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_prepared_route_id AS BLOB), r.expected_route_generation, CAST(r.expected_batch_id AS BLOB)"
});

export const lazyRecoveryTrace = Object.freeze({
  "table": "platform_session_lazy_startup_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "lazy_startup_id",
    "source_turn_id",
    "admin_operation_id",
    "expected_prepared_route_id",
    "expected_route_generation",
    "expected_batch_id"
  ],
  "integers": [
    "expected_route_generation"
  ],
  "binds": [
    "trace_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.source_turn_id) AS source_turn_id_storage, CAST(r.source_turn_id AS BLOB) AS source_turn_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_prepared_route_id) AS expected_prepared_route_id_storage, CAST(r.expected_prepared_route_id AS BLOB) AS expected_prepared_route_id_value,\n  typeof(r.expected_route_generation) AS expected_route_generation_storage, r.expected_route_generation AS expected_route_generation_value,\n  typeof(r.expected_batch_id) AS expected_batch_id_storage, CAST(r.expected_batch_id AS BLOB) AS expected_batch_id_value\nFROM main.platform_session_lazy_startup_recoveries AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.lazy_startup_id AS BLOB), CAST(r.source_turn_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_prepared_route_id AS BLOB), r.expected_route_generation, CAST(r.expected_batch_id AS BLOB)"
});

export const reconciliationRefsByParent = Object.freeze({
  "table": "platform_session_lifecycle_reconciliation_refs",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "reconciliation_id",
    "ordinal",
    "lazy_startup_id",
    "lazy_recovery_operation_id",
    "route_startup_route_id",
    "workspace_operation_id",
    "prepared_cleanup_operation_id",
    "prepared_cleanup_route_id",
    "restore_crash_recovery_operation_id",
    "startup_orphan_recovery_operation_id",
    "failed_recovery_operation_id"
  ],
  "integers": [
    "ordinal"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "reconciliation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.ordinal) AS ordinal_storage, r.ordinal AS ordinal_value,\n  typeof(r.lazy_startup_id) AS lazy_startup_id_storage, CAST(r.lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(r.lazy_recovery_operation_id) AS lazy_recovery_operation_id_storage, CAST(r.lazy_recovery_operation_id AS BLOB) AS lazy_recovery_operation_id_value,\n  typeof(r.route_startup_route_id) AS route_startup_route_id_storage, CAST(r.route_startup_route_id AS BLOB) AS route_startup_route_id_value,\n  typeof(r.workspace_operation_id) AS workspace_operation_id_storage, CAST(r.workspace_operation_id AS BLOB) AS workspace_operation_id_value,\n  typeof(r.prepared_cleanup_operation_id) AS prepared_cleanup_operation_id_storage, CAST(r.prepared_cleanup_operation_id AS BLOB) AS prepared_cleanup_operation_id_value,\n  typeof(r.prepared_cleanup_route_id) AS prepared_cleanup_route_id_storage, CAST(r.prepared_cleanup_route_id AS BLOB) AS prepared_cleanup_route_id_value,\n  typeof(r.restore_crash_recovery_operation_id) AS restore_crash_recovery_operation_id_storage, CAST(r.restore_crash_recovery_operation_id AS BLOB) AS restore_crash_recovery_operation_id_value,\n  typeof(r.startup_orphan_recovery_operation_id) AS startup_orphan_recovery_operation_id_storage, CAST(r.startup_orphan_recovery_operation_id AS BLOB) AS startup_orphan_recovery_operation_id_value,\n  typeof(r.failed_recovery_operation_id) AS failed_recovery_operation_id_storage, CAST(r.failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value\nFROM main.platform_session_lifecycle_reconciliation_refs AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.reconciliation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.reconciliation_id AS BLOB), r.ordinal, CAST(r.lazy_startup_id AS BLOB), CAST(r.lazy_recovery_operation_id AS BLOB), CAST(r.route_startup_route_id AS BLOB), CAST(r.workspace_operation_id AS BLOB), CAST(r.prepared_cleanup_operation_id AS BLOB), CAST(r.prepared_cleanup_route_id AS BLOB), CAST(r.restore_crash_recovery_operation_id AS BLOB), CAST(r.startup_orphan_recovery_operation_id AS BLOB), CAST(r.failed_recovery_operation_id AS BLOB)"
});

export const reconciliationsByPrevious = Object.freeze({
  "table": "platform_session_lifecycle_reconciliations",
  "fields": [
    "reconciliation_id",
    "org_id",
    "agent_id",
    "session_id",
    "previous_reconciliation_id"
  ],
  "integers": [],
  "binds": [
    "previous_reconciliation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.reconciliation_id) AS reconciliation_id_storage, CAST(r.reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.previous_reconciliation_id) AS previous_reconciliation_id_storage, CAST(r.previous_reconciliation_id AS BLOB) AS previous_reconciliation_id_value\nFROM main.platform_session_lifecycle_reconciliations AS r\nWHERE CAST(r.previous_reconciliation_id AS BLOB) = ?\nORDER BY CAST(r.reconciliation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.previous_reconciliation_id AS BLOB)"
});

export const failedByReconciliation = Object.freeze({
  "table": "platform_session_lifecycle_recovery_operations",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "expected_previous_reconciliation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "prepared_route_id",
    "route_generation",
    "workspace_restore_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "route_generation",
    "source_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "expected_previous_reconciliation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage, CAST(r.expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.prepared_route_id) AS prepared_route_id_storage, CAST(r.prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(r.route_generation) AS route_generation_storage, r.route_generation AS route_generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lifecycle_recovery_operations AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.expected_previous_reconciliation_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_previous_reconciliation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.prepared_route_id AS BLOB), r.route_generation, CAST(r.workspace_restore_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const failedRecoveryTrace = Object.freeze({
  "table": "platform_session_lifecycle_recovery_operations",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "admin_operation_id",
    "expected_previous_reconciliation_id",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "prepared_route_id",
    "route_generation",
    "workspace_restore_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id",
    "sandbox_profile_id",
    "sandbox_profile_digest"
  ],
  "integers": [
    "scope_epoch",
    "route_generation",
    "source_workspace_version"
  ],
  "binds": [
    "trace_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage, CAST(r.expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.prepared_route_id) AS prepared_route_id_storage, CAST(r.prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(r.route_generation) AS route_generation_storage, r.route_generation AS route_generation_value,\n  typeof(r.workspace_restore_operation_id) AS workspace_restore_operation_id_storage, CAST(r.workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(r.sandbox_profile_id) AS sandbox_profile_id_storage, CAST(r.sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(r.sandbox_profile_digest) AS sandbox_profile_digest_storage, CAST(r.sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value\nFROM main.platform_session_lifecycle_recovery_operations AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.expected_previous_reconciliation_id AS BLOB), CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.prepared_route_id AS BLOB), r.route_generation, CAST(r.workspace_restore_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB), CAST(r.sandbox_profile_id AS BLOB), CAST(r.sandbox_profile_digest AS BLOB)"
});

export const retirementsByRoute = Object.freeze({
  "table": "platform_session_route_retirements",
  "fields": [
    "retirement_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id",
    "capture_operation_id",
    "route_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "source_previous_reconciliation_id",
    "base_workspace_version",
    "base_workspace_manifest_id",
    "base_transcript_version",
    "base_transcript_head",
    "captured_workspace_version",
    "captured_manifest_id",
    "terminal_admin_operation_id",
    "selected_recovery_id",
    "config_version",
    "configuration_digest",
    "resolved_bundle_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "base_workspace_version",
    "base_transcript_version",
    "captured_workspace_version",
    "config_version"
  ],
  "binds": [
    "route_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,\n  typeof(r.base_transcript_head) AS base_transcript_head_storage, CAST(r.base_transcript_head AS BLOB) AS base_transcript_head_value,\n  typeof(r.captured_workspace_version) AS captured_workspace_version_storage, r.captured_workspace_version AS captured_workspace_version_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,\n  typeof(r.configuration_digest) AS configuration_digest_storage, CAST(r.configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(r.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(r.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value\nFROM main.platform_session_route_retirements AS r\nWHERE CAST(r.route_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB), r.base_transcript_version, CAST(r.base_transcript_head AS BLOB), r.captured_workspace_version, CAST(r.captured_manifest_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.selected_recovery_id AS BLOB), r.config_version, CAST(r.configuration_digest AS BLOB), CAST(r.resolved_bundle_digest AS BLOB)"
});

export const retirementsByCaptureOwner = Object.freeze({
  "table": "platform_session_route_retirements",
  "fields": [
    "retirement_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id",
    "capture_operation_id",
    "route_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "source_previous_reconciliation_id",
    "base_workspace_version",
    "base_workspace_manifest_id",
    "base_transcript_version",
    "base_transcript_head",
    "captured_workspace_version",
    "captured_manifest_id",
    "terminal_admin_operation_id",
    "selected_recovery_id",
    "config_version",
    "configuration_digest",
    "resolved_bundle_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "base_workspace_version",
    "base_transcript_version",
    "captured_workspace_version",
    "config_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,\n  typeof(r.base_transcript_head) AS base_transcript_head_storage, CAST(r.base_transcript_head AS BLOB) AS base_transcript_head_value,\n  typeof(r.captured_workspace_version) AS captured_workspace_version_storage, r.captured_workspace_version AS captured_workspace_version_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,\n  typeof(r.configuration_digest) AS configuration_digest_storage, CAST(r.configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(r.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(r.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value\nFROM main.platform_session_route_retirements AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.capture_admin_operation_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB), r.base_transcript_version, CAST(r.base_transcript_head AS BLOB), r.captured_workspace_version, CAST(r.captured_manifest_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.selected_recovery_id AS BLOB), r.config_version, CAST(r.configuration_digest AS BLOB), CAST(r.resolved_bundle_digest AS BLOB)"
});

export const retirementsByTerminalOwner = Object.freeze({
  "table": "platform_session_route_retirements",
  "fields": [
    "retirement_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id",
    "capture_operation_id",
    "route_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "source_previous_reconciliation_id",
    "base_workspace_version",
    "base_workspace_manifest_id",
    "base_transcript_version",
    "base_transcript_head",
    "captured_workspace_version",
    "captured_manifest_id",
    "terminal_admin_operation_id",
    "selected_recovery_id",
    "config_version",
    "configuration_digest",
    "resolved_bundle_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "base_workspace_version",
    "base_transcript_version",
    "captured_workspace_version",
    "config_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "terminal_admin_operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,\n  typeof(r.base_transcript_head) AS base_transcript_head_storage, CAST(r.base_transcript_head AS BLOB) AS base_transcript_head_value,\n  typeof(r.captured_workspace_version) AS captured_workspace_version_storage, r.captured_workspace_version AS captured_workspace_version_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,\n  typeof(r.configuration_digest) AS configuration_digest_storage, CAST(r.configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(r.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(r.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value\nFROM main.platform_session_route_retirements AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.terminal_admin_operation_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB), r.base_transcript_version, CAST(r.base_transcript_head AS BLOB), r.captured_workspace_version, CAST(r.captured_manifest_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.selected_recovery_id AS BLOB), r.config_version, CAST(r.configuration_digest AS BLOB), CAST(r.resolved_bundle_digest AS BLOB)"
});

export const retirementRecoveriesByParent = Object.freeze({
  "table": "platform_session_route_retirement_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "retirement_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id"
  ],
  "integers": [
    "source_workspace_version"
  ],
  "binds": [
    "retirement_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value\nFROM main.platform_session_route_retirement_recoveries AS r\nWHERE CAST(r.retirement_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB)"
});

export const retirementRecoveryTrace = Object.freeze({
  "table": "platform_session_route_retirement_recoveries",
  "fields": [
    "recovery_operation_id",
    "org_id",
    "agent_id",
    "session_id",
    "retirement_id",
    "previous_recovery_id",
    "admin_operation_id",
    "abandoned_admin_operation_id",
    "source_workspace_version",
    "source_workspace_manifest_id"
  ],
  "integers": [
    "source_workspace_version"
  ],
  "binds": [
    "trace_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.recovery_operation_id) AS recovery_operation_id_storage, CAST(r.recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.previous_recovery_id) AS previous_recovery_id_storage, CAST(r.previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(r.abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage, CAST(r.abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value,\n  typeof(r.source_workspace_version) AS source_workspace_version_storage, r.source_workspace_version AS source_workspace_version_value,\n  typeof(r.source_workspace_manifest_id) AS source_workspace_manifest_id_storage, CAST(r.source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value\nFROM main.platform_session_route_retirement_recoveries AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.recovery_operation_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.retirement_id AS BLOB), CAST(r.previous_recovery_id AS BLOB), CAST(r.admin_operation_id AS BLOB), CAST(r.abandoned_admin_operation_id AS BLOB), r.source_workspace_version, CAST(r.source_workspace_manifest_id AS BLOB)"
});

export const claimsByScope = Object.freeze({
  "table": "fleet_scope_command_claim",
  "fields": [
    "claim_id",
    "scope_id",
    "claim_epoch",
    "kind",
    "claim_shape",
    "accepted_batch_id",
    "initial_child_ordinal",
    "initial_child_kind",
    "initial_child_authority_id",
    "rotate_operation_id"
  ],
  "integers": [
    "claim_epoch",
    "initial_child_ordinal"
  ],
  "binds": [
    "scope_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.claim_id) AS claim_id_storage, CAST(r.claim_id AS BLOB) AS claim_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.claim_epoch) AS claim_epoch_storage, r.claim_epoch AS claim_epoch_value,\n  typeof(r.kind) AS kind_storage, CAST(r.kind AS BLOB) AS kind_value,\n  typeof(r.claim_shape) AS claim_shape_storage, CAST(r.claim_shape AS BLOB) AS claim_shape_value,\n  typeof(r.accepted_batch_id) AS accepted_batch_id_storage, CAST(r.accepted_batch_id AS BLOB) AS accepted_batch_id_value,\n  typeof(r.initial_child_ordinal) AS initial_child_ordinal_storage, r.initial_child_ordinal AS initial_child_ordinal_value,\n  typeof(r.initial_child_kind) AS initial_child_kind_storage, CAST(r.initial_child_kind AS BLOB) AS initial_child_kind_value,\n  typeof(r.initial_child_authority_id) AS initial_child_authority_id_storage, CAST(r.initial_child_authority_id AS BLOB) AS initial_child_authority_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value\nFROM main.fleet_scope_command_claim AS r\nWHERE CAST(r.scope_id AS BLOB) = ?\nORDER BY CAST(r.claim_id AS BLOB), CAST(r.scope_id AS BLOB), r.claim_epoch, CAST(r.kind AS BLOB), CAST(r.claim_shape AS BLOB), CAST(r.accepted_batch_id AS BLOB), r.initial_child_ordinal, CAST(r.initial_child_kind AS BLOB), CAST(r.initial_child_authority_id AS BLOB), CAST(r.rotate_operation_id AS BLOB)"
});

export const claimChildrenByClaim = Object.freeze({
  "table": "fleet_scope_lifecycle_child_ref",
  "fields": [
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id",
    "child_ordinal",
    "child_kind",
    "child_authority_id",
    "rotate_operation_id",
    "batch_id",
    "drain_id"
  ],
  "integers": [
    "scope_claim_epoch",
    "child_ordinal"
  ],
  "binds": [
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.child_ordinal) AS child_ordinal_storage, r.child_ordinal AS child_ordinal_value,\n  typeof(r.child_kind) AS child_kind_storage, CAST(r.child_kind AS BLOB) AS child_kind_value,\n  typeof(r.child_authority_id) AS child_authority_id_storage, CAST(r.child_authority_id AS BLOB) AS child_authority_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value\nFROM main.fleet_scope_lifecycle_child_ref AS r\nWHERE CAST(r.scope_claim_id AS BLOB) = ?\n  AND r.scope_claim_epoch = ?\n  AND CAST(r.scope_id AS BLOB) = ?\nORDER BY CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_id AS BLOB), r.child_ordinal, CAST(r.child_kind AS BLOB), CAST(r.child_authority_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.drain_id AS BLOB)"
});

export const claimChildrenByBatch = Object.freeze({
  "table": "fleet_scope_lifecycle_child_ref",
  "fields": [
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id",
    "child_ordinal",
    "child_kind",
    "child_authority_id",
    "rotate_operation_id",
    "batch_id",
    "drain_id"
  ],
  "integers": [
    "scope_claim_epoch",
    "child_ordinal"
  ],
  "binds": [
    "batch_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.child_ordinal) AS child_ordinal_storage, r.child_ordinal AS child_ordinal_value,\n  typeof(r.child_kind) AS child_kind_storage, CAST(r.child_kind AS BLOB) AS child_kind_value,\n  typeof(r.child_authority_id) AS child_authority_id_storage, CAST(r.child_authority_id AS BLOB) AS child_authority_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.drain_id) AS drain_id_storage, CAST(r.drain_id AS BLOB) AS drain_id_value\nFROM main.fleet_scope_lifecycle_child_ref AS r\nWHERE CAST(r.batch_id AS BLOB) = ?\nORDER BY CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_id AS BLOB), r.child_ordinal, CAST(r.child_kind AS BLOB), CAST(r.child_authority_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.batch_id AS BLOB), CAST(r.drain_id AS BLOB)"
});

export const rotationsByScope = Object.freeze({
  "table": "fleet_rotate_operation",
  "fields": [
    "operation_id",
    "scope_id",
    "expected_old_batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_ref_authority_id",
    "deployment_binding_id",
    "deployment_binding_digest",
    "deployment_binding_publication_epoch"
  ],
  "integers": [
    "scope_claim_epoch",
    "deployment_binding_publication_epoch"
  ],
  "binds": [
    "scope_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.expected_old_batch_id) AS expected_old_batch_id_storage, CAST(r.expected_old_batch_id AS BLOB) AS expected_old_batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_ref_authority_id) AS scope_claim_ref_authority_id_storage, CAST(r.scope_claim_ref_authority_id AS BLOB) AS scope_claim_ref_authority_id_value,\n  typeof(r.deployment_binding_id) AS deployment_binding_id_storage, CAST(r.deployment_binding_id AS BLOB) AS deployment_binding_id_value,\n  typeof(r.deployment_binding_digest) AS deployment_binding_digest_storage, CAST(r.deployment_binding_digest AS BLOB) AS deployment_binding_digest_value,\n  typeof(r.deployment_binding_publication_epoch) AS deployment_binding_publication_epoch_storage, r.deployment_binding_publication_epoch AS deployment_binding_publication_epoch_value\nFROM main.fleet_rotate_operation AS r\nWHERE CAST(r.scope_id AS BLOB) = ?\nORDER BY CAST(r.operation_id AS BLOB), CAST(r.scope_id AS BLOB), CAST(r.expected_old_batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_claim_ref_authority_id AS BLOB), CAST(r.deployment_binding_id AS BLOB), CAST(r.deployment_binding_digest AS BLOB), r.deployment_binding_publication_epoch"
});

export const rotationsByClaim = Object.freeze({
  "table": "fleet_rotate_operation",
  "fields": [
    "operation_id",
    "scope_id",
    "expected_old_batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_ref_authority_id",
    "deployment_binding_id",
    "deployment_binding_digest",
    "deployment_binding_publication_epoch"
  ],
  "integers": [
    "scope_claim_epoch",
    "deployment_binding_publication_epoch"
  ],
  "binds": [
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.expected_old_batch_id) AS expected_old_batch_id_storage, CAST(r.expected_old_batch_id AS BLOB) AS expected_old_batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_ref_authority_id) AS scope_claim_ref_authority_id_storage, CAST(r.scope_claim_ref_authority_id AS BLOB) AS scope_claim_ref_authority_id_value,\n  typeof(r.deployment_binding_id) AS deployment_binding_id_storage, CAST(r.deployment_binding_id AS BLOB) AS deployment_binding_id_value,\n  typeof(r.deployment_binding_digest) AS deployment_binding_digest_storage, CAST(r.deployment_binding_digest AS BLOB) AS deployment_binding_digest_value,\n  typeof(r.deployment_binding_publication_epoch) AS deployment_binding_publication_epoch_storage, r.deployment_binding_publication_epoch AS deployment_binding_publication_epoch_value\nFROM main.fleet_rotate_operation AS r\nWHERE CAST(r.scope_claim_id AS BLOB) = ?\n  AND r.scope_claim_epoch = ?\n  AND CAST(r.scope_id AS BLOB) = ?\nORDER BY CAST(r.operation_id AS BLOB), CAST(r.scope_id AS BLOB), CAST(r.expected_old_batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_claim_ref_authority_id AS BLOB), CAST(r.deployment_binding_id AS BLOB), CAST(r.deployment_binding_digest AS BLOB), r.deployment_binding_publication_epoch"
});

export const rotationChildrenByOperation = Object.freeze({
  "table": "fleet_rotate_child_ref",
  "fields": [
    "operation_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id",
    "step_ordinal",
    "child_kind",
    "child_authority_id",
    "lifecycle_ref_authority_id"
  ],
  "integers": [
    "scope_claim_epoch",
    "step_ordinal"
  ],
  "binds": [
    "operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.step_ordinal) AS step_ordinal_storage, r.step_ordinal AS step_ordinal_value,\n  typeof(r.child_kind) AS child_kind_storage, CAST(r.child_kind AS BLOB) AS child_kind_value,\n  typeof(r.child_authority_id) AS child_authority_id_storage, CAST(r.child_authority_id AS BLOB) AS child_authority_id_value,\n  typeof(r.lifecycle_ref_authority_id) AS lifecycle_ref_authority_id_storage, CAST(r.lifecycle_ref_authority_id AS BLOB) AS lifecycle_ref_authority_id_value\nFROM main.fleet_rotate_child_ref AS r\nWHERE CAST(r.operation_id AS BLOB) = ?\nORDER BY CAST(r.operation_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_id AS BLOB), r.step_ordinal, CAST(r.child_kind AS BLOB), CAST(r.child_authority_id AS BLOB), CAST(r.lifecycle_ref_authority_id AS BLOB)"
});

export const rotationChildrenByClaim = Object.freeze({
  "table": "fleet_rotate_child_ref",
  "fields": [
    "operation_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id",
    "step_ordinal",
    "child_kind",
    "child_authority_id",
    "lifecycle_ref_authority_id"
  ],
  "integers": [
    "scope_claim_epoch",
    "step_ordinal"
  ],
  "binds": [
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.step_ordinal) AS step_ordinal_storage, r.step_ordinal AS step_ordinal_value,\n  typeof(r.child_kind) AS child_kind_storage, CAST(r.child_kind AS BLOB) AS child_kind_value,\n  typeof(r.child_authority_id) AS child_authority_id_storage, CAST(r.child_authority_id AS BLOB) AS child_authority_id_value,\n  typeof(r.lifecycle_ref_authority_id) AS lifecycle_ref_authority_id_storage, CAST(r.lifecycle_ref_authority_id AS BLOB) AS lifecycle_ref_authority_id_value\nFROM main.fleet_rotate_child_ref AS r\nWHERE CAST(r.scope_claim_id AS BLOB) = ?\n  AND r.scope_claim_epoch = ?\n  AND CAST(r.scope_id AS BLOB) = ?\nORDER BY CAST(r.operation_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_id AS BLOB), r.step_ordinal, CAST(r.child_kind AS BLOB), CAST(r.child_authority_id AS BLOB), CAST(r.lifecycle_ref_authority_id AS BLOB)"
});

export const preflightsByOperation = Object.freeze({
  "table": "fleet_rotate_preflight_filesystem",
  "fields": [
    "preflight_id",
    "rotate_operation_id",
    "rotate_scope_claim_id",
    "rotate_scope_claim_epoch",
    "rotate_scope_id",
    "rotate_step_ordinal",
    "deployment_binding_digest"
  ],
  "integers": [
    "rotate_scope_claim_epoch",
    "rotate_step_ordinal"
  ],
  "binds": [
    "rotate_operation_id"
  ],
  "match": "ALL",
  "sql": "SELECT\n  typeof(r.preflight_id) AS preflight_id_storage, CAST(r.preflight_id AS BLOB) AS preflight_id_value,\n  typeof(r.rotate_operation_id) AS rotate_operation_id_storage, CAST(r.rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(r.rotate_scope_claim_id) AS rotate_scope_claim_id_storage, CAST(r.rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(r.rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage, r.rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(r.rotate_scope_id) AS rotate_scope_id_storage, CAST(r.rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(r.rotate_step_ordinal) AS rotate_step_ordinal_storage, r.rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(r.deployment_binding_digest) AS deployment_binding_digest_storage, CAST(r.deployment_binding_digest AS BLOB) AS deployment_binding_digest_value\nFROM main.fleet_rotate_preflight_filesystem AS r\nWHERE CAST(r.rotate_operation_id AS BLOB) = ?\nORDER BY CAST(r.preflight_id AS BLOB), CAST(r.rotate_operation_id AS BLOB), CAST(r.rotate_scope_claim_id AS BLOB), r.rotate_scope_claim_epoch, CAST(r.rotate_scope_id AS BLOB), r.rotate_step_ordinal, CAST(r.deployment_binding_digest AS BLOB)"
});

export const retirementTrace = Object.freeze({
  "table": "platform_session_route_retirements",
  "fields": [
    "retirement_id",
    "org_id",
    "agent_id",
    "session_id",
    "capture_admin_operation_id",
    "capture_operation_id",
    "route_id",
    "generation",
    "scope_id",
    "scope_epoch",
    "batch_id",
    "source_previous_reconciliation_id",
    "base_workspace_version",
    "base_workspace_manifest_id",
    "base_transcript_version",
    "base_transcript_head",
    "captured_workspace_version",
    "captured_manifest_id",
    "terminal_admin_operation_id",
    "selected_recovery_id",
    "config_version",
    "configuration_digest",
    "resolved_bundle_digest"
  ],
  "integers": [
    "generation",
    "scope_epoch",
    "base_workspace_version",
    "base_transcript_version",
    "captured_workspace_version",
    "config_version"
  ],
  "binds": [
    "trace_id",
    "terminal_trace_id"
  ],
  "match": "ANY",
  "sql": "SELECT\n  typeof(r.retirement_id) AS retirement_id_storage, CAST(r.retirement_id AS BLOB) AS retirement_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.capture_admin_operation_id) AS capture_admin_operation_id_storage, CAST(r.capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.route_id) AS route_id_storage, CAST(r.route_id AS BLOB) AS route_id_value,\n  typeof(r.generation) AS generation_storage, r.generation AS generation_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.scope_epoch) AS scope_epoch_storage, r.scope_epoch AS scope_epoch_value,\n  typeof(r.batch_id) AS batch_id_storage, CAST(r.batch_id AS BLOB) AS batch_id_value,\n  typeof(r.source_previous_reconciliation_id) AS source_previous_reconciliation_id_storage, CAST(r.source_previous_reconciliation_id AS BLOB) AS source_previous_reconciliation_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value,\n  typeof(r.base_workspace_manifest_id) AS base_workspace_manifest_id_storage, CAST(r.base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,\n  typeof(r.base_transcript_head) AS base_transcript_head_storage, CAST(r.base_transcript_head AS BLOB) AS base_transcript_head_value,\n  typeof(r.captured_workspace_version) AS captured_workspace_version_storage, r.captured_workspace_version AS captured_workspace_version_value,\n  typeof(r.captured_manifest_id) AS captured_manifest_id_storage, CAST(r.captured_manifest_id AS BLOB) AS captured_manifest_id_value,\n  typeof(r.terminal_admin_operation_id) AS terminal_admin_operation_id_storage, CAST(r.terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(r.selected_recovery_id) AS selected_recovery_id_storage, CAST(r.selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(r.config_version) AS config_version_storage, r.config_version AS config_version_value,\n  typeof(r.configuration_digest) AS configuration_digest_storage, CAST(r.configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(r.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(r.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value\nFROM main.platform_session_route_retirements AS r\nWHERE CAST(r.trace_id AS BLOB) = ?\n  OR CAST(r.terminal_trace_id AS BLOB) = ?\nORDER BY CAST(r.retirement_id AS BLOB), CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.capture_admin_operation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.route_id AS BLOB), r.generation, CAST(r.scope_id AS BLOB), r.scope_epoch, CAST(r.batch_id AS BLOB), CAST(r.source_previous_reconciliation_id AS BLOB), r.base_workspace_version, CAST(r.base_workspace_manifest_id AS BLOB), r.base_transcript_version, CAST(r.base_transcript_head AS BLOB), r.captured_workspace_version, CAST(r.captured_manifest_id AS BLOB), CAST(r.terminal_admin_operation_id AS BLOB), CAST(r.selected_recovery_id AS BLOB), r.config_version, CAST(r.configuration_digest AS BLOB), CAST(r.resolved_bundle_digest AS BLOB)"
});

export const rotationSeed = Object.freeze({
  "table": "fleet_rotate_operation",
  "fields": [
    "operation_id",
    "scope_id",
    "expected_old_batch_id",
    "scope_claim_id",
    "scope_claim_epoch",
    "scope_claim_ref_authority_id",
    "deployment_binding_id",
    "deployment_binding_digest",
    "deployment_binding_publication_epoch"
  ],
  "integers": [
    "scope_claim_epoch",
    "deployment_binding_publication_epoch"
  ],
  "binds": [
    "actor_assertion_id",
    "trace_id"
  ],
  "match": "ANY",
  "sql": "SELECT\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.scope_id) AS scope_id_storage, CAST(r.scope_id AS BLOB) AS scope_id_value,\n  typeof(r.expected_old_batch_id) AS expected_old_batch_id_storage, CAST(r.expected_old_batch_id AS BLOB) AS expected_old_batch_id_value,\n  typeof(r.scope_claim_id) AS scope_claim_id_storage, CAST(r.scope_claim_id AS BLOB) AS scope_claim_id_value,\n  typeof(r.scope_claim_epoch) AS scope_claim_epoch_storage, r.scope_claim_epoch AS scope_claim_epoch_value,\n  typeof(r.scope_claim_ref_authority_id) AS scope_claim_ref_authority_id_storage, CAST(r.scope_claim_ref_authority_id AS BLOB) AS scope_claim_ref_authority_id_value,\n  typeof(r.deployment_binding_id) AS deployment_binding_id_storage, CAST(r.deployment_binding_id AS BLOB) AS deployment_binding_id_value,\n  typeof(r.deployment_binding_digest) AS deployment_binding_digest_storage, CAST(r.deployment_binding_digest AS BLOB) AS deployment_binding_digest_value,\n  typeof(r.deployment_binding_publication_epoch) AS deployment_binding_publication_epoch_storage, r.deployment_binding_publication_epoch AS deployment_binding_publication_epoch_value\nFROM main.fleet_rotate_operation AS r\nWHERE CAST(r.actor_assertion_id AS BLOB) = ?\n  OR CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.operation_id AS BLOB), CAST(r.scope_id AS BLOB), CAST(r.expected_old_batch_id AS BLOB), CAST(r.scope_claim_id AS BLOB), r.scope_claim_epoch, CAST(r.scope_claim_ref_authority_id AS BLOB), CAST(r.deployment_binding_id AS BLOB), CAST(r.deployment_binding_digest AS BLOB), r.deployment_binding_publication_epoch"
});

export const literalNames = Object.freeze(["scopeByKey","scopeAgent","scopeSession","batchByKey","batchAgent","batchSession","generationByKey","generationAgent","generationSession","preparedByKey","preparedAgent","preparedSession","lazyByKey","lazyAgent","lazySession","lazyRecoveryByKey","lazyRecoveryAgent","lazyRecoverySession","reconciliationByKey","reconciliationAgent","reconciliationSession","reconciliationRefByKey","reconciliationRefAgent","reconciliationRefSession","failedRecoveryByKey","failedRecoveryAgent","failedRecoverySession","retirementByKey","retirementAgent","retirementSession","retirementRecoveryByKey","retirementRecoveryAgent","retirementRecoverySession","pseRouteByKey","scopeClaimByKey","lifecycleChildByKey","rotateByKey","rotateChildByKey","preflightByKey","batchesByScope","generationsByBatch","preparedByBatch","lazyByTurn","lazyByRoute","lazyRecoveriesByLazy","lazyRecoveryTrace","reconciliationRefsByParent","reconciliationsByPrevious","failedByReconciliation","failedRecoveryTrace","retirementsByRoute","retirementsByCaptureOwner","retirementsByTerminalOwner","retirementRecoveriesByParent","retirementRecoveryTrace","claimsByScope","claimChildrenByClaim","claimChildrenByBatch","rotationsByScope","rotationsByClaim","rotationChildrenByOperation","rotationChildrenByClaim","preflightsByOperation","retirementTrace","rotationSeed"]);
