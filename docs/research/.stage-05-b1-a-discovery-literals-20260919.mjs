// GENERATED private B1/A locator preparation, not a production role or final owner assignment.
export const sessionSeed = Object.freeze({
  "table": "platform_sessions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "created_by_actor_assertion_id",
    "created_trace_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.platform_sessions AS r\nWHERE CAST(r.created_by_actor_assertion_id AS BLOB) = ?\n  OR CAST(r.created_trace_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const sessionAgent = Object.freeze({
  "table": "platform_sessions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.platform_sessions AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const sessionId = Object.freeze({
  "table": "platform_sessions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.platform_sessions AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const sessionByKey = Object.freeze({
  "table": "platform_sessions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.platform_sessions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const allocatorAgent = Object.freeze({
  "table": "platform_workspace_generation_allocators",
  "fields": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.platform_workspace_generation_allocators AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const allocatorSession = Object.freeze({
  "table": "platform_workspace_generation_allocators",
  "fields": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.platform_workspace_generation_allocators AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const allocatorByKey = Object.freeze({
  "table": "platform_workspace_generation_allocators",
  "fields": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.platform_workspace_generation_allocators AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const bindingTrace = Object.freeze({
  "table": "fleet_deployment_bindings",
  "fields": [
    "binding_id",
    "binding_digest",
    "publication_epoch"
  ],
  "binds": [
    "created_trace_id"
  ],
  "sql": "SELECT\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.publication_epoch) AS publication_epoch_storage, r.publication_epoch AS publication_epoch_value\nFROM main.fleet_deployment_bindings AS r\nWHERE CAST(r.created_trace_id AS BLOB) = ?\nORDER BY CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.publication_epoch"
});

export const bindingById = Object.freeze({
  "table": "fleet_deployment_bindings",
  "fields": [
    "binding_id",
    "binding_digest",
    "publication_epoch"
  ],
  "binds": [
    "binding_id"
  ],
  "sql": "SELECT\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.publication_epoch) AS publication_epoch_storage, r.publication_epoch AS publication_epoch_value\nFROM main.fleet_deployment_bindings AS r\nWHERE CAST(r.binding_id AS BLOB) = ?\nORDER BY CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.publication_epoch"
});

export const memberAgent = Object.freeze({
  "table": "fleet_deployment_binding_members",
  "fields": [
    "binding_id",
    "binding_digest",
    "publication_epoch",
    "member_ordinal",
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.publication_epoch) AS publication_epoch_storage, r.publication_epoch AS publication_epoch_value,\n  typeof(r.member_ordinal) AS member_ordinal_storage, r.member_ordinal AS member_ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.fleet_deployment_binding_members AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.publication_epoch, r.member_ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const memberSession = Object.freeze({
  "table": "fleet_deployment_binding_members",
  "fields": [
    "binding_id",
    "binding_digest",
    "publication_epoch",
    "member_ordinal",
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.publication_epoch) AS publication_epoch_storage, r.publication_epoch AS publication_epoch_value,\n  typeof(r.member_ordinal) AS member_ordinal_storage, r.member_ordinal AS member_ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.fleet_deployment_binding_members AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.publication_epoch, r.member_ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const membersByBinding = Object.freeze({
  "table": "fleet_deployment_binding_members",
  "fields": [
    "binding_id",
    "binding_digest",
    "publication_epoch",
    "member_ordinal",
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "binding_id",
    "binding_digest",
    "publication_epoch"
  ],
  "sql": "SELECT\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.publication_epoch) AS publication_epoch_storage, r.publication_epoch AS publication_epoch_value,\n  typeof(r.member_ordinal) AS member_ordinal_storage, r.member_ordinal AS member_ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.fleet_deployment_binding_members AS r\nWHERE CAST(r.binding_id AS BLOB) = ?\n  AND CAST(r.binding_digest AS BLOB) = ?\n  AND r.publication_epoch = ?\nORDER BY CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.publication_epoch, r.member_ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const memberByKey = Object.freeze({
  "table": "fleet_deployment_binding_members",
  "fields": [
    "binding_id",
    "binding_digest",
    "publication_epoch",
    "member_ordinal",
    "org_id",
    "agent_id",
    "session_id"
  ],
  "binds": [
    "binding_id",
    "binding_digest",
    "publication_epoch",
    "member_ordinal"
  ],
  "sql": "SELECT\n  typeof(r.binding_id) AS binding_id_storage, CAST(r.binding_id AS BLOB) AS binding_id_value,\n  typeof(r.binding_digest) AS binding_digest_storage, CAST(r.binding_digest AS BLOB) AS binding_digest_value,\n  typeof(r.publication_epoch) AS publication_epoch_storage, r.publication_epoch AS publication_epoch_value,\n  typeof(r.member_ordinal) AS member_ordinal_storage, r.member_ordinal AS member_ordinal_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value\nFROM main.fleet_deployment_binding_members AS r\nWHERE CAST(r.binding_id AS BLOB) = ?\n  AND CAST(r.binding_digest AS BLOB) = ?\n  AND r.publication_epoch = ?\n  AND r.member_ordinal = ?\nORDER BY CAST(r.binding_id AS BLOB), CAST(r.binding_digest AS BLOB), r.publication_epoch, r.member_ordinal, CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB)"
});

export const literalNames = Object.freeze(["sessionSeed","sessionAgent","sessionId","sessionByKey","allocatorAgent","allocatorSession","allocatorByKey","bindingTrace","bindingById","memberAgent","memberSession","membersByBinding","memberByKey"]);
