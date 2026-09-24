// Fixed inverse Request -> Action selector; research only, not a new recipient grant.
export const actionByNavigationRequest = Object.freeze({
  "table": "platform_transcript_actions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "action_kind",
    "source_application_id",
    "source_installation_id",
    "source_conversation_id",
    "source_event_id",
    "navigation_request_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "navigation_request_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.action_kind) AS action_kind_storage, CAST(r.action_kind AS BLOB) AS action_kind_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_transcript_actions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.navigation_request_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.action_kind AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});
