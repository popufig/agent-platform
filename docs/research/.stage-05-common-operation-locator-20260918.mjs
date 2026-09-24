// Fixed R-local research locator. Not authorization for AST/CFG to read R rows.
export const commonOperationLocator = `WITH attempted(operation_id, assertion_id, audit_event_id, trace_id) AS (
  VALUES (?, ?, ?, ?)
)
SELECT
  typeof(o.operation_id) AS operation_id_storage, CAST(o.operation_id AS BLOB) AS operation_id_value,
  typeof(o.org_id) AS org_id_storage, CAST(o.org_id AS BLOB) AS org_id_value,
  typeof(o.agent_id) AS agent_id_storage, CAST(o.agent_id AS BLOB) AS agent_id_value,
  typeof(o.fact_kind) AS fact_kind_storage, CAST(o.fact_kind AS BLOB) AS fact_kind_value,
  typeof(o.session_id) AS session_id_storage, CAST(o.session_id AS BLOB) AS session_id_value,
  typeof(o.config_version) AS config_version_storage, o.config_version AS config_version_value,
  typeof(o.configuration_digest) AS configuration_digest_storage, CAST(o.configuration_digest AS BLOB) AS configuration_digest_value,
  typeof(o.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(o.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,
  typeof(o.expected_agent_current_config_version) AS expected_agent_current_config_version_storage,
  o.expected_agent_current_config_version AS expected_agent_current_config_version_value,
  typeof(o.config_fact_assertion_id) AS config_fact_assertion_id_storage, CAST(o.config_fact_assertion_id AS BLOB) AS config_fact_assertion_id_value
FROM main.web_registry_write_operations AS o, attempted AS t
WHERE CAST(o.operation_id AS BLOB) = t.operation_id
  OR CAST(o.org_grant_fact_operation_id AS BLOB) = t.operation_id
  OR CAST(o.agent_grant_fact_operation_id AS BLOB) = t.operation_id
  OR CAST(o.conversation_fact_operation_id AS BLOB) = t.operation_id
  OR CAST(o.conversation_agent_fact_operation_id AS BLOB) = t.operation_id
  OR CAST(o.interaction_grant_fact_operation_id AS BLOB) = t.operation_id
  OR CAST(o.session_binding_fact_operation_id AS BLOB) = t.operation_id
  OR CAST(o.assertion_id AS BLOB) = t.assertion_id
  OR CAST(o.expected_agent_creator_assertion_id AS BLOB) = t.assertion_id
  OR CAST(o.agent_fact_assertion_id AS BLOB) = t.assertion_id
  OR CAST(o.config_fact_assertion_id AS BLOB) = t.assertion_id
  OR CAST(o.asset_fact_assertion_id AS BLOB) = t.assertion_id
  OR CAST(o.audit_event_id AS BLOB) = t.audit_event_id
  OR CAST(o.trace_id AS BLOB) = t.trace_id
  OR CAST(o.expected_agent_creator_trace_id AS BLOB) = t.trace_id
  OR EXISTS (
    SELECT 1 FROM main.platform_actor_assertions AS a
    WHERE CAST(a.write_operation_id AS BLOB) = CAST(o.operation_id AS BLOB)
      AND (CAST(a.write_operation_id AS BLOB) = t.operation_id
        OR CAST(a.assertion_id AS BLOB) = t.assertion_id
        OR CAST(a.trace_id AS BLOB) = t.trace_id)
  )
  OR EXISTS (
    SELECT 1 FROM main.platform_actor_audit_events AS e
    WHERE CAST(e.write_operation_id AS BLOB) = CAST(o.operation_id AS BLOB)
      AND (CAST(e.write_operation_id AS BLOB) = t.operation_id
        OR CAST(e.actor_assertion_id AS BLOB) = t.assertion_id
        OR CAST(e.audit_event_id AS BLOB) = t.audit_event_id
        OR CAST(e.trace_id AS BLOB) = t.trace_id)
  )
ORDER BY CAST(o.operation_id AS BLOB)`;

// CFG-local direct creator/trace entrance is independent of R operation presence.
export const directConfigurationLocator = `SELECT
  typeof(c.org_id) AS org_id_storage, CAST(c.org_id AS BLOB) AS org_id_value,
  typeof(c.agent_id) AS agent_id_storage, CAST(c.agent_id AS BLOB) AS agent_id_value,
  typeof(c.config_version) AS config_version_storage, c.config_version AS config_version_value,
  typeof(c.configuration_digest) AS configuration_digest_storage, CAST(c.configuration_digest AS BLOB) AS configuration_digest_value,
  typeof(c.resolved_bundle_digest) AS resolved_bundle_digest_storage, CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value
FROM main.platform_agent_config_versions AS c
WHERE CAST(c.created_by_actor_assertion_id AS BLOB) = ?
  OR CAST(c.created_trace_id AS BLOB) = ?
ORDER BY CAST(c.org_id AS BLOB), CAST(c.agent_id AS BLOB), c.config_version`;
