// Additional fixed B2 reverse navigation edges; research literals, no production reader.
export const requestByKey = Object.freeze({
  "table": "platform_tree_navigation_requests",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "navigation_request_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "navigation_request_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_tree_navigation_requests AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.navigation_request_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const attemptsByMutation = Object.freeze({
  "table": "platform_tree_navigation_attempt_bindings",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "navigation_request_id",
    "attempt_ordinal",
    "admin_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "admin_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value,\n  typeof(r.attempt_ordinal) AS attempt_ordinal_storage, r.attempt_ordinal AS attempt_ordinal_value,\n  typeof(r.admin_mutation_id) AS admin_mutation_id_storage, CAST(r.admin_mutation_id AS BLOB) AS admin_mutation_id_value\nFROM main.platform_tree_navigation_attempt_bindings AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.admin_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB), r.attempt_ordinal"
});
