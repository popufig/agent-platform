// Literal research inputs for B2-local discovery, not production contracts/readers.
// Each SELECT retains its own rows independently; no parent JOIN or kind filter.
// Source ownership, route 07 domain disposition and full semantic gates remain separate.
export const mutationSeed = Object.freeze({
  "table": "mutations",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id"
  ],
  "binds": [
    "assertion_id",
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value\nFROM main.mutations AS r\nWHERE CAST(r.actor_assertion_id AS BLOB) = ? OR CAST(r.trace_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB)"
});

export const mutationAgent = Object.freeze({
  "table": "mutations",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value\nFROM main.mutations AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB)"
});

export const mutationSession = Object.freeze({
  "table": "mutations",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value\nFROM main.mutations AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB)"
});

export const consumptionSeed = Object.freeze({
  "table": "platform_actor_assertion_consumptions",
  "fields": [
    "assertion_id",
    "org_id",
    "agent_id",
    "session_id",
    "consumer_kind",
    "consumer_mutation_id",
    "consumer_source_application_id",
    "consumer_source_installation_id",
    "consumer_source_conversation_id",
    "consumer_source_event_id"
  ],
  "binds": [
    "assertion_id"
  ],
  "sql": "SELECT\n  typeof(r.assertion_id) AS assertion_id_storage, CAST(r.assertion_id AS BLOB) AS assertion_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.consumer_kind) AS consumer_kind_storage, CAST(r.consumer_kind AS BLOB) AS consumer_kind_value,\n  typeof(r.consumer_mutation_id) AS consumer_mutation_id_storage, CAST(r.consumer_mutation_id AS BLOB) AS consumer_mutation_id_value,\n  typeof(r.consumer_source_application_id) AS consumer_source_application_id_storage, CAST(r.consumer_source_application_id AS BLOB) AS consumer_source_application_id_value,\n  typeof(r.consumer_source_installation_id) AS consumer_source_installation_id_storage, CAST(r.consumer_source_installation_id AS BLOB) AS consumer_source_installation_id_value,\n  typeof(r.consumer_source_conversation_id) AS consumer_source_conversation_id_storage, CAST(r.consumer_source_conversation_id AS BLOB) AS consumer_source_conversation_id_value,\n  typeof(r.consumer_source_event_id) AS consumer_source_event_id_storage, CAST(r.consumer_source_event_id AS BLOB) AS consumer_source_event_id_value\nFROM main.platform_actor_assertion_consumptions AS r\nWHERE CAST(r.assertion_id AS BLOB) = ?\nORDER BY CAST(r.assertion_id AS BLOB)"
});

export const consumptionAgent = Object.freeze({
  "table": "platform_actor_assertion_consumptions",
  "fields": [
    "assertion_id",
    "org_id",
    "agent_id",
    "session_id",
    "consumer_kind",
    "consumer_mutation_id",
    "consumer_source_application_id",
    "consumer_source_installation_id",
    "consumer_source_conversation_id",
    "consumer_source_event_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.assertion_id) AS assertion_id_storage, CAST(r.assertion_id AS BLOB) AS assertion_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.consumer_kind) AS consumer_kind_storage, CAST(r.consumer_kind AS BLOB) AS consumer_kind_value,\n  typeof(r.consumer_mutation_id) AS consumer_mutation_id_storage, CAST(r.consumer_mutation_id AS BLOB) AS consumer_mutation_id_value,\n  typeof(r.consumer_source_application_id) AS consumer_source_application_id_storage, CAST(r.consumer_source_application_id AS BLOB) AS consumer_source_application_id_value,\n  typeof(r.consumer_source_installation_id) AS consumer_source_installation_id_storage, CAST(r.consumer_source_installation_id AS BLOB) AS consumer_source_installation_id_value,\n  typeof(r.consumer_source_conversation_id) AS consumer_source_conversation_id_storage, CAST(r.consumer_source_conversation_id AS BLOB) AS consumer_source_conversation_id_value,\n  typeof(r.consumer_source_event_id) AS consumer_source_event_id_storage, CAST(r.consumer_source_event_id AS BLOB) AS consumer_source_event_id_value\nFROM main.platform_actor_assertion_consumptions AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.assertion_id AS BLOB)"
});

export const consumptionSession = Object.freeze({
  "table": "platform_actor_assertion_consumptions",
  "fields": [
    "assertion_id",
    "org_id",
    "agent_id",
    "session_id",
    "consumer_kind",
    "consumer_mutation_id",
    "consumer_source_application_id",
    "consumer_source_installation_id",
    "consumer_source_conversation_id",
    "consumer_source_event_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.assertion_id) AS assertion_id_storage, CAST(r.assertion_id AS BLOB) AS assertion_id_value,\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.consumer_kind) AS consumer_kind_storage, CAST(r.consumer_kind AS BLOB) AS consumer_kind_value,\n  typeof(r.consumer_mutation_id) AS consumer_mutation_id_storage, CAST(r.consumer_mutation_id AS BLOB) AS consumer_mutation_id_value,\n  typeof(r.consumer_source_application_id) AS consumer_source_application_id_storage, CAST(r.consumer_source_application_id AS BLOB) AS consumer_source_application_id_value,\n  typeof(r.consumer_source_installation_id) AS consumer_source_installation_id_storage, CAST(r.consumer_source_installation_id AS BLOB) AS consumer_source_installation_id_value,\n  typeof(r.consumer_source_conversation_id) AS consumer_source_conversation_id_storage, CAST(r.consumer_source_conversation_id AS BLOB) AS consumer_source_conversation_id_value,\n  typeof(r.consumer_source_event_id) AS consumer_source_event_id_storage, CAST(r.consumer_source_event_id AS BLOB) AS consumer_source_event_id_value\nFROM main.platform_actor_assertion_consumptions AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.assertion_id AS BLOB)"
});

export const eventSeed = Object.freeze({
  "table": "platform_interaction_events",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "source_application_id",
    "source_installation_id",
    "source_conversation_id",
    "source_event_id",
    "accepted_owner_mutation_id"
  ],
  "binds": [
    "assertion_id",
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.accepted_owner_mutation_id) AS accepted_owner_mutation_id_storage, CAST(r.accepted_owner_mutation_id AS BLOB) AS accepted_owner_mutation_id_value\nFROM main.platform_interaction_events AS r\nWHERE CAST(r.origin_actor_assertion_id AS BLOB) = ? OR CAST(r.origin_trace_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB)"
});

export const eventAgent = Object.freeze({
  "table": "platform_interaction_events",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "source_application_id",
    "source_installation_id",
    "source_conversation_id",
    "source_event_id",
    "accepted_owner_mutation_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.accepted_owner_mutation_id) AS accepted_owner_mutation_id_storage, CAST(r.accepted_owner_mutation_id AS BLOB) AS accepted_owner_mutation_id_value\nFROM main.platform_interaction_events AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB)"
});

export const eventSession = Object.freeze({
  "table": "platform_interaction_events",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "source_application_id",
    "source_installation_id",
    "source_conversation_id",
    "source_event_id",
    "accepted_owner_mutation_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.accepted_owner_mutation_id) AS accepted_owner_mutation_id_storage, CAST(r.accepted_owner_mutation_id AS BLOB) AS accepted_owner_mutation_id_value\nFROM main.platform_interaction_events AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB)"
});

export const requestSeed = Object.freeze({
  "table": "platform_tree_navigation_requests",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "navigation_request_id"
  ],
  "binds": [
    "assertion_id",
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_tree_navigation_requests AS r\nWHERE CAST(r.origin_actor_assertion_id AS BLOB) = ? OR CAST(r.origin_trace_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const requestAgent = Object.freeze({
  "table": "platform_tree_navigation_requests",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "navigation_request_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_tree_navigation_requests AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const requestSession = Object.freeze({
  "table": "platform_tree_navigation_requests",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "navigation_request_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_tree_navigation_requests AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const attemptSeed = Object.freeze({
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
    "assertion_id",
    "trace_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value,\n  typeof(r.attempt_ordinal) AS attempt_ordinal_storage, r.attempt_ordinal AS attempt_ordinal_value,\n  typeof(r.admin_mutation_id) AS admin_mutation_id_storage, CAST(r.admin_mutation_id AS BLOB) AS admin_mutation_id_value\nFROM main.platform_tree_navigation_attempt_bindings AS r\nWHERE CAST(r.actor_assertion_id AS BLOB) = ? OR CAST(r.origin_trace_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB), r.attempt_ordinal"
});

export const attemptAgent = Object.freeze({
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
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value,\n  typeof(r.attempt_ordinal) AS attempt_ordinal_storage, r.attempt_ordinal AS attempt_ordinal_value,\n  typeof(r.admin_mutation_id) AS admin_mutation_id_storage, CAST(r.admin_mutation_id AS BLOB) AS admin_mutation_id_value\nFROM main.platform_tree_navigation_attempt_bindings AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB), r.attempt_ordinal"
});

export const attemptSession = Object.freeze({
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
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value,\n  typeof(r.attempt_ordinal) AS attempt_ordinal_storage, r.attempt_ordinal AS attempt_ordinal_value,\n  typeof(r.admin_mutation_id) AS admin_mutation_id_storage, CAST(r.admin_mutation_id AS BLOB) AS admin_mutation_id_value\nFROM main.platform_tree_navigation_attempt_bindings AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB), r.attempt_ordinal"
});

export const eventByKey = Object.freeze({
  "table": "platform_interaction_events",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "source_application_id",
    "source_installation_id",
    "source_conversation_id",
    "source_event_id",
    "accepted_owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "source_application_id",
    "source_installation_id",
    "source_conversation_id",
    "source_event_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.accepted_owner_mutation_id) AS accepted_owner_mutation_id_storage, CAST(r.accepted_owner_mutation_id AS BLOB) AS accepted_owner_mutation_id_value\nFROM main.platform_interaction_events AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.source_application_id AS BLOB) = ?\n  AND CAST(r.source_installation_id AS BLOB) = ?\n  AND CAST(r.source_conversation_id AS BLOB) = ?\n  AND CAST(r.source_event_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB)"
});

export const attemptsByRequest = Object.freeze({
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
    "navigation_request_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value,\n  typeof(r.attempt_ordinal) AS attempt_ordinal_storage, r.attempt_ordinal AS attempt_ordinal_value,\n  typeof(r.admin_mutation_id) AS admin_mutation_id_storage, CAST(r.admin_mutation_id AS BLOB) AS admin_mutation_id_value\nFROM main.platform_tree_navigation_attempt_bindings AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.navigation_request_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.navigation_request_id AS BLOB), r.attempt_ordinal"
});

export const mutationPurposeByKey = Object.freeze({
  "table": "mutations",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id",
    "kind",
    "purpose"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value,\n  typeof(r.kind) AS kind_storage, CAST(r.kind AS BLOB) AS kind_value,\n  typeof(r.purpose) AS purpose_storage, CAST(r.purpose AS BLOB) AS purpose_value\nFROM main.mutations AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.turn_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB)"
});

export const literalNames = Object.freeze(["mutationSeed","mutationAgent","mutationSession","consumptionSeed","consumptionAgent","consumptionSession","eventSeed","eventAgent","eventSession","requestSeed","requestAgent","requestSession","attemptSeed","attemptAgent","attemptSession","eventByKey","attemptsByRequest","mutationPurposeByKey"]);
