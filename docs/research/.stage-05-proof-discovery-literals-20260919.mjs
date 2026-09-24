// GENERATED research-only owner-local proof/reference locator candidates.
export const transcriptByKey = Object.freeze({
  "table": "platform_session_transcript_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "transcript_version",
    "committed_transcript_head",
    "publication_mutation_id"
  ],
  "integers": [
    "transcript_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "transcript_version"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.transcript_version) AS transcript_version_storage, r.transcript_version AS transcript_version_value,\n  typeof(r.committed_transcript_head) AS committed_transcript_head_storage, CAST(r.committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_transcript_versions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND r.transcript_version = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.transcript_version, CAST(r.committed_transcript_head AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const transcriptByPublisher = Object.freeze({
  "table": "platform_session_transcript_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "transcript_version",
    "committed_transcript_head",
    "publication_mutation_id"
  ],
  "integers": [
    "transcript_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "publication_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.transcript_version) AS transcript_version_storage, r.transcript_version AS transcript_version_value,\n  typeof(r.committed_transcript_head) AS committed_transcript_head_storage, CAST(r.committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_transcript_versions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.publication_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.transcript_version, CAST(r.committed_transcript_head AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const transcriptByReference = Object.freeze({
  "table": "platform_session_transcript_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "transcript_version",
    "committed_transcript_head",
    "publication_mutation_id"
  ],
  "integers": [
    "transcript_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "committed_transcript_head"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.transcript_version) AS transcript_version_storage, r.transcript_version AS transcript_version_value,\n  typeof(r.committed_transcript_head) AS committed_transcript_head_storage, CAST(r.committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_transcript_versions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.committed_transcript_head AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.transcript_version, CAST(r.committed_transcript_head AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const transcriptAgent = Object.freeze({
  "table": "platform_session_transcript_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "transcript_version",
    "committed_transcript_head",
    "publication_mutation_id"
  ],
  "integers": [
    "transcript_version"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.transcript_version) AS transcript_version_storage, r.transcript_version AS transcript_version_value,\n  typeof(r.committed_transcript_head) AS committed_transcript_head_storage, CAST(r.committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_transcript_versions AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.transcript_version, CAST(r.committed_transcript_head AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const transcriptSession = Object.freeze({
  "table": "platform_session_transcript_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "transcript_version",
    "committed_transcript_head",
    "publication_mutation_id"
  ],
  "integers": [
    "transcript_version"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.transcript_version) AS transcript_version_storage, r.transcript_version AS transcript_version_value,\n  typeof(r.committed_transcript_head) AS committed_transcript_head_storage, CAST(r.committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_transcript_versions AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.transcript_version, CAST(r.committed_transcript_head AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const workspaceByKey = Object.freeze({
  "table": "platform_session_workspace_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "workspace_version",
    "workspace_manifest_id",
    "publication_mutation_id"
  ],
  "integers": [
    "workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "workspace_version"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.workspace_version) AS workspace_version_storage, r.workspace_version AS workspace_version_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_workspace_versions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND r.workspace_version = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.workspace_version, CAST(r.workspace_manifest_id AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const workspaceByPublisher = Object.freeze({
  "table": "platform_session_workspace_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "workspace_version",
    "workspace_manifest_id",
    "publication_mutation_id"
  ],
  "integers": [
    "workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "publication_mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.workspace_version) AS workspace_version_storage, r.workspace_version AS workspace_version_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_workspace_versions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.publication_mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.workspace_version, CAST(r.workspace_manifest_id AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const workspaceByReference = Object.freeze({
  "table": "platform_session_workspace_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "workspace_version",
    "workspace_manifest_id",
    "publication_mutation_id"
  ],
  "integers": [
    "workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "workspace_manifest_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.workspace_version) AS workspace_version_storage, r.workspace_version AS workspace_version_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_workspace_versions AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.workspace_manifest_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.workspace_version, CAST(r.workspace_manifest_id AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const workspaceAgent = Object.freeze({
  "table": "platform_session_workspace_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "workspace_version",
    "workspace_manifest_id",
    "publication_mutation_id"
  ],
  "integers": [
    "workspace_version"
  ],
  "binds": [
    "agent_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.workspace_version) AS workspace_version_storage, r.workspace_version AS workspace_version_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_workspace_versions AS r\nWHERE CAST(r.agent_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.workspace_version, CAST(r.workspace_manifest_id AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const workspaceSession = Object.freeze({
  "table": "platform_session_workspace_versions",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "workspace_version",
    "workspace_manifest_id",
    "publication_mutation_id"
  ],
  "integers": [
    "workspace_version"
  ],
  "binds": [
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.workspace_version) AS workspace_version_storage, r.workspace_version AS workspace_version_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(r.publication_mutation_id) AS publication_mutation_id_storage, CAST(r.publication_mutation_id AS BLOB) AS publication_mutation_id_value\nFROM main.platform_session_workspace_versions AS r\nWHERE CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.workspace_version, CAST(r.workspace_manifest_id AS BLOB), CAST(r.publication_mutation_id AS BLOB)"
});

export const entriesByPublication = Object.freeze({
  "table": "platform_transcript_entries",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "entry_id",
    "action_id",
    "owner_mutation_id",
    "publication_version",
    "parent_entry_id",
    "leaf_target_entry_id",
    "label_target_entry_id",
    "compaction_first_kept_entry_id"
  ],
  "integers": [
    "publication_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "publication_version"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.entry_id) AS entry_id_storage, CAST(r.entry_id AS BLOB) AS entry_id_value,\n  typeof(r.action_id) AS action_id_storage, CAST(r.action_id AS BLOB) AS action_id_value,\n  typeof(r.owner_mutation_id) AS owner_mutation_id_storage, CAST(r.owner_mutation_id AS BLOB) AS owner_mutation_id_value,\n  typeof(r.publication_version) AS publication_version_storage, r.publication_version AS publication_version_value,\n  typeof(r.parent_entry_id) AS parent_entry_id_storage, CAST(r.parent_entry_id AS BLOB) AS parent_entry_id_value,\n  typeof(r.leaf_target_entry_id) AS leaf_target_entry_id_storage, CAST(r.leaf_target_entry_id AS BLOB) AS leaf_target_entry_id_value,\n  typeof(r.label_target_entry_id) AS label_target_entry_id_storage, CAST(r.label_target_entry_id AS BLOB) AS label_target_entry_id_value,\n  typeof(r.compaction_first_kept_entry_id) AS compaction_first_kept_entry_id_storage, CAST(r.compaction_first_kept_entry_id AS BLOB) AS compaction_first_kept_entry_id_value\nFROM main.platform_transcript_entries AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND r.publication_version = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.entry_id AS BLOB), CAST(r.action_id AS BLOB), CAST(r.owner_mutation_id AS BLOB), r.publication_version, CAST(r.parent_entry_id AS BLOB), CAST(r.leaf_target_entry_id AS BLOB), CAST(r.label_target_entry_id AS BLOB), CAST(r.compaction_first_kept_entry_id AS BLOB)"
});

export const candidateByKey = Object.freeze({
  "table": "platform_workspace_manifest_candidates",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "manifest_generation",
    "manifest_id",
    "mutation_id",
    "capture_operation_id",
    "base_manifest_id",
    "base_workspace_version"
  ],
  "integers": [
    "manifest_generation",
    "base_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "manifest_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.manifest_generation) AS manifest_generation_storage, r.manifest_generation AS manifest_generation_value,\n  typeof(r.manifest_id) AS manifest_id_storage, CAST(r.manifest_id AS BLOB) AS manifest_id_value,\n  typeof(r.mutation_id) AS mutation_id_storage, CAST(r.mutation_id AS BLOB) AS mutation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.base_manifest_id) AS base_manifest_id_storage, CAST(r.base_manifest_id AS BLOB) AS base_manifest_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value\nFROM main.platform_workspace_manifest_candidates AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.manifest_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.manifest_generation, CAST(r.manifest_id AS BLOB), CAST(r.mutation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.base_manifest_id AS BLOB), r.base_workspace_version"
});

export const candidatesByMutation = Object.freeze({
  "table": "platform_workspace_manifest_candidates",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "manifest_generation",
    "manifest_id",
    "mutation_id",
    "capture_operation_id",
    "base_manifest_id",
    "base_workspace_version"
  ],
  "integers": [
    "manifest_generation",
    "base_workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "mutation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.manifest_generation) AS manifest_generation_storage, r.manifest_generation AS manifest_generation_value,\n  typeof(r.manifest_id) AS manifest_id_storage, CAST(r.manifest_id AS BLOB) AS manifest_id_value,\n  typeof(r.mutation_id) AS mutation_id_storage, CAST(r.mutation_id AS BLOB) AS mutation_id_value,\n  typeof(r.capture_operation_id) AS capture_operation_id_storage, CAST(r.capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(r.base_manifest_id) AS base_manifest_id_storage, CAST(r.base_manifest_id AS BLOB) AS base_manifest_id_value,\n  typeof(r.base_workspace_version) AS base_workspace_version_storage, r.base_workspace_version AS base_workspace_version_value\nFROM main.platform_workspace_manifest_candidates AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.mutation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.manifest_generation, CAST(r.manifest_id AS BLOB), CAST(r.mutation_id AS BLOB), CAST(r.capture_operation_id AS BLOB), CAST(r.base_manifest_id AS BLOB), r.base_workspace_version"
});

export const workspaceOperationByKey = Object.freeze({
  "table": "workspace_operations",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "operation_id",
    "mutation_id",
    "candidate_generation",
    "expected_manifest_id",
    "expected_workspace_revision"
  ],
  "integers": [
    "candidate_generation",
    "expected_workspace_revision"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "operation_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.operation_id) AS operation_id_storage, CAST(r.operation_id AS BLOB) AS operation_id_value,\n  typeof(r.mutation_id) AS mutation_id_storage, CAST(r.mutation_id AS BLOB) AS mutation_id_value,\n  typeof(r.candidate_generation) AS candidate_generation_storage, r.candidate_generation AS candidate_generation_value,\n  typeof(r.expected_manifest_id) AS expected_manifest_id_storage, CAST(r.expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(r.expected_workspace_revision) AS expected_workspace_revision_storage, r.expected_workspace_revision AS expected_workspace_revision_value\nFROM main.workspace_operations AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.operation_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.operation_id AS BLOB), CAST(r.mutation_id AS BLOB), r.candidate_generation, CAST(r.expected_manifest_id AS BLOB), r.expected_workspace_revision"
});

export const mutationBasesByKey = Object.freeze({
  "table": "mutations",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id",
    "transcript_base_version",
    "transcript_base_head",
    "workspace_base_version",
    "workspace_base_manifest_id"
  ],
  "integers": [
    "transcript_base_version",
    "workspace_base_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id",
    "turn_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.turn_id) AS turn_id_storage, CAST(r.turn_id AS BLOB) AS turn_id_value,\n  typeof(r.transcript_base_version) AS transcript_base_version_storage, r.transcript_base_version AS transcript_base_version_value,\n  typeof(r.transcript_base_head) AS transcript_base_head_storage, CAST(r.transcript_base_head AS BLOB) AS transcript_base_head_value,\n  typeof(r.workspace_base_version) AS workspace_base_version_storage, r.workspace_base_version AS workspace_base_version_value,\n  typeof(r.workspace_base_manifest_id) AS workspace_base_manifest_id_storage, CAST(r.workspace_base_manifest_id AS BLOB) AS workspace_base_manifest_id_value\nFROM main.mutations AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\n  AND CAST(r.turn_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.turn_id AS BLOB), r.transcript_base_version, CAST(r.transcript_base_head AS BLOB), r.workspace_base_version, CAST(r.workspace_base_manifest_id AS BLOB)"
});

export const sessionSelectorsByKey = Object.freeze({
  "table": "platform_session_execution",
  "fields": [
    "org_id",
    "agent_id",
    "session_id",
    "transcript_version",
    "committed_transcript_head",
    "workspace_version",
    "workspace_manifest_id"
  ],
  "integers": [
    "transcript_version",
    "workspace_version"
  ],
  "binds": [
    "org_id",
    "agent_id",
    "session_id"
  ],
  "sql": "SELECT\n  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,\n  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,\n  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,\n  typeof(r.transcript_version) AS transcript_version_storage, r.transcript_version AS transcript_version_value,\n  typeof(r.committed_transcript_head) AS committed_transcript_head_storage, CAST(r.committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(r.workspace_version) AS workspace_version_storage, r.workspace_version AS workspace_version_value,\n  typeof(r.workspace_manifest_id) AS workspace_manifest_id_storage, CAST(r.workspace_manifest_id AS BLOB) AS workspace_manifest_id_value\nFROM main.platform_session_execution AS r\nWHERE CAST(r.org_id AS BLOB) = ?\n  AND CAST(r.agent_id AS BLOB) = ?\n  AND CAST(r.session_id AS BLOB) = ?\nORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), r.transcript_version, CAST(r.committed_transcript_head AS BLOB), r.workspace_version, CAST(r.workspace_manifest_id AS BLOB)"
});

export const literalNames = Object.freeze(["transcriptByKey","transcriptByPublisher","transcriptByReference","transcriptAgent","transcriptSession","workspaceByKey","workspaceByPublisher","workspaceByReference","workspaceAgent","workspaceSession","entriesByPublication","candidateByKey","candidatesByMutation","workspaceOperationByKey","mutationBasesByKey","sessionSelectorsByKey"]);
