// GENERATED fixed B3-local discovery inputs; no production API or semantic verdict.
export const actionAgent = Object.freeze({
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
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.action_kind) AS action_kind_storage, CAST(r.action_kind AS BLOB) AS action_kind_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_transcript_actions AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.action_kind AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const actionSession = Object.freeze({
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
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.action_kind) AS action_kind_storage, CAST(r.action_kind AS BLOB) AS action_kind_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_transcript_actions AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.action_kind AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const attemptAgent = Object.freeze({
  "table": "platform_transcript_action_attempts",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_action_attempts AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const attemptSession = Object.freeze({
  "table": "platform_transcript_action_attempts",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_action_attempts AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const firstPlanAgent = Object.freeze({
  "table": "platform_transcript_action_first_plans",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "first_owner_mutation_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.first_owner_mutation_id) AS first_owner_mutation_id_storage, CAST(r.first_owner_mutation_id AS BLOB) AS first_owner_mutation_id_value\nFROM main.platform_transcript_action_first_plans AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.first_owner_mutation_id AS BLOB)"
});

export const firstPlanSession = Object.freeze({
  "table": "platform_transcript_action_first_plans",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "first_owner_mutation_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.first_owner_mutation_id) AS first_owner_mutation_id_storage, CAST(r.first_owner_mutation_id AS BLOB) AS first_owner_mutation_id_value\nFROM main.platform_transcript_action_first_plans AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.first_owner_mutation_id AS BLOB)"
});

export const entryAgent = Object.freeze({
  "table": "platform_transcript_entries",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "entry_id",
    "action_id",
    "owner_mutation_id",
    "parent_entry_id",
    "leaf_target_entry_id",
    "label_target_entry_id",
    "compaction_first_kept_entry_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.entry_id) AS entry_id_storage, CAST(r.entry_id AS BLOB) AS entry_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value,\n  typeof(r.parent_entry_id) AS parent_entry_id_storage, CAST(r.parent_entry_id AS BLOB) AS parent_entry_id_value,\n  typeof(r.leaf_target_entry_id) AS leaf_target_entry_id_storage, CAST(r.leaf_target_entry_id AS BLOB) AS leaf_target_entry_id_value,\n  typeof(r.label_target_entry_id) AS label_target_entry_id_storage, CAST(r.label_target_entry_id AS BLOB) AS label_target_entry_id_value,\n  typeof(r.compaction_first_kept_entry_id) AS compaction_first_kept_entry_id_storage, CAST(r.compaction_first_kept_entry_id AS BLOB) AS compaction_first_kept_entry_id_value\nFROM main.platform_transcript_entries AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.entry_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB), CAST(r.parent_entry_id AS BLOB), CAST(r.leaf_target_entry_id AS BLOB), CAST(r.label_target_entry_id AS BLOB), CAST(r.compaction_first_kept_entry_id AS BLOB)"
});

export const entrySession = Object.freeze({
  "table": "platform_transcript_entries",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "entry_id",
    "action_id",
    "owner_mutation_id",
    "parent_entry_id",
    "leaf_target_entry_id",
    "label_target_entry_id",
    "compaction_first_kept_entry_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.entry_id) AS entry_id_storage, CAST(r.entry_id AS BLOB) AS entry_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value,\n  typeof(r.parent_entry_id) AS parent_entry_id_storage, CAST(r.parent_entry_id AS BLOB) AS parent_entry_id_value,\n  typeof(r.leaf_target_entry_id) AS leaf_target_entry_id_storage, CAST(r.leaf_target_entry_id AS BLOB) AS leaf_target_entry_id_value,\n  typeof(r.label_target_entry_id) AS label_target_entry_id_storage, CAST(r.label_target_entry_id AS BLOB) AS label_target_entry_id_value,\n  typeof(r.compaction_first_kept_entry_id) AS compaction_first_kept_entry_id_storage, CAST(r.compaction_first_kept_entry_id AS BLOB) AS compaction_first_kept_entry_id_value\nFROM main.platform_transcript_entries AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.entry_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB), CAST(r.parent_entry_id AS BLOB), CAST(r.leaf_target_entry_id AS BLOB), CAST(r.label_target_entry_id AS BLOB), CAST(r.compaction_first_kept_entry_id AS BLOB)"
});

export const producerAgent = Object.freeze({
  "table": "platform_transcript_runtime_producers",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "producer_evidence_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.producer_evidence_id) AS producer_evidence_id_storage, CAST(r.producer_evidence_id AS BLOB) AS producer_evidence_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_runtime_producers AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.producer_evidence_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const producerSession = Object.freeze({
  "table": "platform_transcript_runtime_producers",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "producer_evidence_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.producer_evidence_id) AS producer_evidence_id_storage, CAST(r.producer_evidence_id AS BLOB) AS producer_evidence_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_runtime_producers AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.producer_evidence_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const effectAgent = Object.freeze({
  "table": "platform_effect_intents",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id",
    "owner_mutation_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.effect_id) AS effect_id_storage, CAST(r.effect_id AS BLOB) AS effect_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_effect_intents AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.effect_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const effectSession = Object.freeze({
  "table": "platform_effect_intents",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id",
    "owner_mutation_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.effect_id) AS effect_id_storage, CAST(r.effect_id AS BLOB) AS effect_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_effect_intents AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.effect_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const auditAgent = Object.freeze({
  "table": "platform_effect_audit_events",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id",
    "audit_sequence",
    "audit_event_id"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.effect_id) AS effect_id_storage, CAST(r.effect_id AS BLOB) AS effect_id_value,\n  typeof(r.audit_sequence) AS audit_sequence_storage, r.audit_sequence AS audit_sequence_value,\n  typeof(r.audit_event_id) AS audit_event_id_storage, CAST(r.audit_event_id AS BLOB) AS audit_event_id_value\nFROM main.platform_effect_audit_events AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.effect_id AS BLOB), r.audit_sequence, CAST(r.audit_event_id AS BLOB)"
});

export const auditSession = Object.freeze({
  "table": "platform_effect_audit_events",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id",
    "audit_sequence",
    "audit_event_id"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.effect_id) AS effect_id_storage, CAST(r.effect_id AS BLOB) AS effect_id_value,\n  typeof(r.audit_sequence) AS audit_sequence_storage, r.audit_sequence AS audit_sequence_value,\n  typeof(r.audit_event_id) AS audit_event_id_storage, CAST(r.audit_event_id AS BLOB) AS audit_event_id_value\nFROM main.platform_effect_audit_events AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.effect_id AS BLOB), r.audit_sequence, CAST(r.audit_event_id AS BLOB)"
});

export const actionSeed = Object.freeze({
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
    "origin_actor_assertion_id",
    "origin_trace_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.action_kind) AS action_kind_storage, CAST(r.action_kind AS BLOB) AS action_kind_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_transcript_actions AS r\nWHERE CAST(r.origin_actor_assertion_id AS BLOB) = ?\n  OR CAST(r.origin_trace_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.action_kind AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const actionByKey = Object.freeze({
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
    "action_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.action_kind) AS action_kind_storage, CAST(r.action_kind AS BLOB) AS action_kind_value,\n  typeof(r.source_application_id) AS source_application_id_storage, CAST(r.source_application_id AS BLOB) AS source_application_id_value,\n  typeof(r.source_installation_id) AS source_installation_id_storage, CAST(r.source_installation_id AS BLOB) AS source_installation_id_value,\n  typeof(r.source_conversation_id) AS source_conversation_id_storage, CAST(r.source_conversation_id AS BLOB) AS source_conversation_id_value,\n  typeof(r.source_event_id) AS source_event_id_storage, CAST(r.source_event_id AS BLOB) AS source_event_id_value,\n  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value\nFROM main.platform_transcript_actions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.action_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.action_kind AS BLOB), CAST(r.source_application_id AS BLOB), CAST(r.source_installation_id AS BLOB), CAST(r.source_conversation_id AS BLOB), CAST(r.source_event_id AS BLOB), CAST(r.navigation_request_id AS BLOB)"
});

export const attemptByAction = Object.freeze({
  "table": "platform_transcript_action_attempts",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_action_attempts AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.action_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const firstPlanByAction = Object.freeze({
  "table": "platform_transcript_action_first_plans",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "first_owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.first_owner_mutation_id) AS first_owner_mutation_id_storage, CAST(r.first_owner_mutation_id AS BLOB) AS first_owner_mutation_id_value\nFROM main.platform_transcript_action_first_plans AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.action_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.first_owner_mutation_id AS BLOB)"
});

export const entryByAction = Object.freeze({
  "table": "platform_transcript_entries",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "entry_id",
    "action_id",
    "owner_mutation_id",
    "parent_entry_id",
    "leaf_target_entry_id",
    "label_target_entry_id",
    "compaction_first_kept_entry_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.entry_id) AS entry_id_storage, CAST(r.entry_id AS BLOB) AS entry_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value,\n  typeof(r.parent_entry_id) AS parent_entry_id_storage, CAST(r.parent_entry_id AS BLOB) AS parent_entry_id_value,\n  typeof(r.leaf_target_entry_id) AS leaf_target_entry_id_storage, CAST(r.leaf_target_entry_id AS BLOB) AS leaf_target_entry_id_value,\n  typeof(r.label_target_entry_id) AS label_target_entry_id_storage, CAST(r.label_target_entry_id AS BLOB) AS label_target_entry_id_value,\n  typeof(r.compaction_first_kept_entry_id) AS compaction_first_kept_entry_id_storage, CAST(r.compaction_first_kept_entry_id AS BLOB) AS compaction_first_kept_entry_id_value\nFROM main.platform_transcript_entries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.action_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.entry_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB), CAST(r.parent_entry_id AS BLOB), CAST(r.leaf_target_entry_id AS BLOB), CAST(r.label_target_entry_id AS BLOB), CAST(r.compaction_first_kept_entry_id AS BLOB)"
});

export const producerByAction = Object.freeze({
  "table": "platform_transcript_runtime_producers",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "producer_evidence_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.producer_evidence_id) AS producer_evidence_id_storage, CAST(r.producer_evidence_id AS BLOB) AS producer_evidence_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_runtime_producers AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.action_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.producer_evidence_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const effectByKey = Object.freeze({
  "table": "platform_effect_intents",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id",
    "owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.effect_id) AS effect_id_storage, CAST(r.effect_id AS BLOB) AS effect_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_effect_intents AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.effect_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.effect_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const auditByEffect = Object.freeze({
  "table": "platform_effect_audit_events",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id",
    "audit_sequence",
    "audit_event_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.effect_id) AS effect_id_storage, CAST(r.effect_id AS BLOB) AS effect_id_value,\n  typeof(r.audit_sequence) AS audit_sequence_storage, r.audit_sequence AS audit_sequence_value,\n  typeof(r.audit_event_id) AS audit_event_id_storage, CAST(r.audit_event_id AS BLOB) AS audit_event_id_value\nFROM main.platform_effect_audit_events AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.effect_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.effect_id AS BLOB), r.audit_sequence, CAST(r.audit_event_id AS BLOB)"
});

export const attemptByMutation = Object.freeze({
  "table": "platform_transcript_action_attempts",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "owner_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_action_attempts AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.owner_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const entryByMutation = Object.freeze({
  "table": "platform_transcript_entries",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "entry_id",
    "action_id",
    "owner_mutation_id",
    "parent_entry_id",
    "leaf_target_entry_id",
    "label_target_entry_id",
    "compaction_first_kept_entry_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "owner_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.entry_id) AS entry_id_storage, CAST(r.entry_id AS BLOB) AS entry_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value,\n  typeof(r.parent_entry_id) AS parent_entry_id_storage, CAST(r.parent_entry_id AS BLOB) AS parent_entry_id_value,\n  typeof(r.leaf_target_entry_id) AS leaf_target_entry_id_storage, CAST(r.leaf_target_entry_id AS BLOB) AS leaf_target_entry_id_value,\n  typeof(r.label_target_entry_id) AS label_target_entry_id_storage, CAST(r.label_target_entry_id AS BLOB) AS label_target_entry_id_value,\n  typeof(r.compaction_first_kept_entry_id) AS compaction_first_kept_entry_id_storage, CAST(r.compaction_first_kept_entry_id AS BLOB) AS compaction_first_kept_entry_id_value\nFROM main.platform_transcript_entries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.owner_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.entry_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB), CAST(r.parent_entry_id AS BLOB), CAST(r.leaf_target_entry_id AS BLOB), CAST(r.label_target_entry_id AS BLOB), CAST(r.compaction_first_kept_entry_id AS BLOB)"
});

export const producerByMutation = Object.freeze({
  "table": "platform_transcript_runtime_producers",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "producer_evidence_id",
    "action_id",
    "owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "owner_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.producer_evidence_id) AS producer_evidence_id_storage, CAST(r.producer_evidence_id AS BLOB) AS producer_evidence_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_transcript_runtime_producers AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.owner_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.producer_evidence_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const effectByMutation = Object.freeze({
  "table": "platform_effect_intents",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "effect_id",
    "owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "owner_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.effect_id) AS effect_id_storage, CAST(r.effect_id AS BLOB) AS effect_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value\nFROM main.platform_effect_intents AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.owner_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.effect_id AS BLOB), CAST(r.owner_mutation_id AS BLOB)"
});

export const firstPlanByMutation = Object.freeze({
  "table": "platform_transcript_action_first_plans",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "action_id",
    "first_owner_mutation_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "first_owner_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.first_owner_mutation_id) AS first_owner_mutation_id_storage, CAST(r.first_owner_mutation_id AS BLOB) AS first_owner_mutation_id_value\nFROM main.platform_transcript_action_first_plans AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.first_owner_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.first_owner_mutation_id AS BLOB)"
});

export const entryByKey = Object.freeze({
  "table": "platform_transcript_entries",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "entry_id",
    "action_id",
    "owner_mutation_id",
    "parent_entry_id",
    "leaf_target_entry_id",
    "label_target_entry_id",
    "compaction_first_kept_entry_id"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "entry_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.entry_id) AS entry_id_storage, CAST(r.entry_id AS BLOB) AS entry_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value,\n  typeof(r.parent_entry_id) AS parent_entry_id_storage, CAST(r.parent_entry_id AS BLOB) AS parent_entry_id_value,\n  typeof(r.leaf_target_entry_id) AS leaf_target_entry_id_storage, CAST(r.leaf_target_entry_id AS BLOB) AS leaf_target_entry_id_value,\n  typeof(r.label_target_entry_id) AS label_target_entry_id_storage, CAST(r.label_target_entry_id AS BLOB) AS label_target_entry_id_value,\n  typeof(r.compaction_first_kept_entry_id) AS compaction_first_kept_entry_id_storage, CAST(r.compaction_first_kept_entry_id AS BLOB) AS compaction_first_kept_entry_id_value\nFROM main.platform_transcript_entries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.entry_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.entry_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB), CAST(r.parent_entry_id AS BLOB), CAST(r.leaf_target_entry_id AS BLOB), CAST(r.label_target_entry_id AS BLOB), CAST(r.compaction_first_kept_entry_id AS BLOB)"
});

export const literalNames = Object.freeze(["actionAgent","actionSession","attemptAgent","attemptSession","firstPlanAgent","firstPlanSession","entryAgent","entrySession","producerAgent","producerSession","effectAgent","effectSession","auditAgent","auditSession","actionSeed","actionByKey","attemptByAction","firstPlanByAction","entryByAction","producerByAction","effectByKey","auditByEffect","attemptByMutation","entryByMutation","producerByMutation","effectByMutation","firstPlanByMutation","entryByKey"]);
