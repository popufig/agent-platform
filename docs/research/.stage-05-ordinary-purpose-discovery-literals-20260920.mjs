// Private preparation literal. Not a production reader or new recipient grant.
export const ordinaryPurposeParentsByKey = Object.freeze({
  table: 'platform_ordinary_admin_mutation_purposes',
  fields: Object.freeze(['org_id', 'agent_id', 'session_id', 'admin_operation_id',
    'purpose', 'expected_previous_reconciliation_id', 'expected_workspace_last_use_mutation_id']),
  binds: Object.freeze(['org_id', 'agent_id', 'session_id', 'admin_operation_id']),
  sql: `SELECT
  typeof(r.org_id) AS org_id_storage, CAST(r.org_id AS BLOB) AS org_id_value,
  typeof(r.agent_id) AS agent_id_storage, CAST(r.agent_id AS BLOB) AS agent_id_value,
  typeof(r.session_id) AS session_id_storage, CAST(r.session_id AS BLOB) AS session_id_value,
  typeof(r.admin_operation_id) AS admin_operation_id_storage, CAST(r.admin_operation_id AS BLOB) AS admin_operation_id_value,
  typeof(r.purpose) AS purpose_storage, CAST(r.purpose AS BLOB) AS purpose_value,
  typeof(r.expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage,
    CAST(r.expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,
  typeof(r.expected_workspace_last_use_mutation_id) AS expected_workspace_last_use_mutation_id_storage,
    CAST(r.expected_workspace_last_use_mutation_id AS BLOB) AS expected_workspace_last_use_mutation_id_value
FROM main.platform_ordinary_admin_mutation_purposes AS r
WHERE CAST(r.org_id AS BLOB) = ?
  AND CAST(r.agent_id AS BLOB) = ?
  AND CAST(r.session_id AS BLOB) = ?
  AND CAST(r.admin_operation_id AS BLOB) = ?
ORDER BY CAST(r.org_id AS BLOB), CAST(r.agent_id AS BLOB), CAST(r.session_id AS BLOB), CAST(r.admin_operation_id AS BLOB)`,
});
