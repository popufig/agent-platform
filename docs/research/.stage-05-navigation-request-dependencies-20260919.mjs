// Fixed B2-local research projection. No classification, provider or recipient ABI.
export const requestDependenciesByKey = Object.freeze({
  table: 'platform_tree_navigation_requests',
  fields: ['org_id','agent_id','session_id','navigation_request_id','base_transcript_version',
    'requested_target_entry_id','base_physical_head_entry_id','base_semantic_leaf_entry_id'],
  integers: ['base_transcript_version'],
  binds: ['org_id','agent_id','session_id','navigation_request_id'],
  sql: `SELECT
  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,
  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,
  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,
  typeof(r.navigation_request_id) AS navigation_request_id_storage, CAST(r.navigation_request_id AS BLOB) AS navigation_request_id_value,
  typeof(r.base_transcript_version) AS base_transcript_version_storage, r.base_transcript_version AS base_transcript_version_value,
  typeof(r.requested_target_entry_id) AS requested_target_entry_id_storage, CAST(r.requested_target_entry_id AS BLOB) AS requested_target_entry_id_value,
  typeof(r.base_physical_head_entry_id) AS base_physical_head_entry_id_storage, CAST(r.base_physical_head_entry_id AS BLOB) AS base_physical_head_entry_id_value,
  typeof(r.base_semantic_leaf_entry_id) AS base_semantic_leaf_entry_id_storage, CAST(r.base_semantic_leaf_entry_id AS BLOB) AS base_semantic_leaf_entry_id_value
FROM main.platform_tree_navigation_requests AS r
WHERE CAST(r.org_id AS BLOB) = ?
  AND CAST(r.agent_id AS BLOB) = ?
  AND CAST(r.session_id AS BLOB) = ?
  AND CAST(r.navigation_request_id AS BLOB) = ?`,
});
