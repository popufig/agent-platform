/**
 * Markerless final-v12 cross-owner Registry operation guards.
 *
 * These three triggers close configuration/asset O-A-E-F provenance across
 * their local schema owners. The module owns no transaction, marker, opener,
 * operation writer, repair path, or compatibility surface.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface RegistryOperationsCrossGuardsV12SchemaObject {
  readonly type: "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export type RegistryOperationsCrossGuardsV12ObjectInventory =
  readonly RegistryOperationsCrossGuardsV12SchemaObject[];

function schemaObject(
  name: string,
  table: string,
  sql: string,
): RegistryOperationsCrossGuardsV12SchemaObject {
  const value = Object.create(null) as RegistryOperationsCrossGuardsV12SchemaObject;
  Object.defineProperties(value, {
    type: { value: "trigger", enumerable: true },
    name: { value: name, enumerable: true },
    table: { value: table, enumerable: true },
    sql: { value: sql, enumerable: true },
  });
  return Object.freeze(value);
}

const CONFIGURATION_ACTOR_AUDIT = schemaObject(
  "platform_agent_config_versions_actor_audit_exact",
  "platform_agent_config_versions",
  "CREATE TRIGGER platform_agent_config_versions_actor_audit_exact\nBEFORE INSERT ON platform_agent_config_versions\nWHEN NOT EXISTS (\n  SELECT 1\n  FROM web_registry_write_operations AS operation\n  JOIN platform_actor_assertions AS assertion\n    ON assertion.assertion_id COLLATE BINARY\n         = operation.assertion_id COLLATE BINARY\n   AND assertion.write_operation_id COLLATE BINARY\n         = operation.operation_id COLLATE BINARY\n  JOIN platform_actor_audit_events AS audit\n    ON audit.audit_event_id COLLATE BINARY\n         = operation.audit_event_id COLLATE BINARY\n   AND audit.actor_assertion_id COLLATE BINARY\n         = assertion.assertion_id COLLATE BINARY\n   AND audit.write_operation_id COLLATE BINARY\n         = operation.operation_id COLLATE BINARY\n  JOIN web_auth_sessions AS auth_session\n    ON auth_session.auth_session_id COLLATE BINARY\n         = assertion.auth_session_id COLLATE BINARY\n   AND auth_session.auth_session_id COLLATE BINARY\n         = operation.auth_session_id COLLATE BINARY\n   AND auth_session.org_id COLLATE BINARY\n         = operation.org_id COLLATE BINARY\n   AND auth_session.application_id COLLATE BINARY\n         = operation.application_id COLLATE BINARY\n   AND auth_session.installation_id COLLATE BINARY\n         = operation.installation_id COLLATE BINARY\n   AND auth_session.actor_id COLLATE BINARY\n         = operation.actor_id COLLATE BINARY\n  JOIN platform_actor_identities AS actor\n    ON actor.org_id COLLATE BINARY = auth_session.org_id COLLATE BINARY\n   AND actor.actor_id COLLATE BINARY = auth_session.actor_id COLLATE BINARY\n   AND actor.issuer COLLATE BINARY = auth_session.issuer COLLATE BINARY\n  JOIN platform_agent_admin_action_grant_revisions AS grant_revision\n    ON grant_revision.org_id COLLATE BINARY\n         = assertion.org_id COLLATE BINARY\n   AND grant_revision.agent_id COLLATE BINARY\n         = assertion.agent_id COLLATE BINARY\n   AND grant_revision.action COLLATE BINARY\n         IS 'CONFIG_PUBLISH' COLLATE BINARY\n   AND grant_revision.subject_kind COLLATE BINARY\n         = assertion.matched_subject_kind COLLATE BINARY\n   AND grant_revision.subject_issuer COLLATE BINARY\n         = assertion.matched_subject_issuer COLLATE BINARY\n   AND grant_revision.subject_id COLLATE BINARY\n         = assertion.matched_subject_id COLLATE BINARY\n   AND grant_revision.revision IS assertion.authorization_revision\n   AND grant_revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY\n  WHERE operation.config_fact_assertion_id COLLATE BINARY\n          = NEW.created_by_actor_assertion_id COLLATE BINARY\n    AND operation.config_fact_assertion_id COLLATE BINARY\n          = operation.assertion_id COLLATE BINARY\n    AND operation.authorizing_action COLLATE BINARY\n          IS 'CONFIG_PUBLISH' COLLATE BINARY\n    AND operation.fact_kind COLLATE BINARY\n          IS 'CONFIGURATION' COLLATE BINARY\n    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY\n    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n    AND operation.actor_id COLLATE BINARY\n          = NEW.created_by_actor_id COLLATE BINARY\n    AND operation.trace_id COLLATE BINARY\n          = NEW.created_trace_id COLLATE BINARY\n    AND operation.committed_at_ms IS NEW.created_at_ms\n    AND operation.session_id IS NULL\n    AND operation.conversation_id IS NULL\n    AND operation.target_admin_action IS NULL\n    AND operation.target_interaction_action IS NULL\n    AND operation.subject_kind IS NULL\n    AND operation.subject_issuer IS NULL\n    AND operation.subject_id IS NULL\n    AND operation.desired_status IS NULL\n    AND operation.expected_revision IS NULL\n    AND operation.resulting_revision IS NULL\n    AND operation.expected_agent_next_config_version IS NOT NULL\n    AND operation.expected_agent_row_version IS NOT NULL\n    AND operation.expected_agent_display_name IS NOT NULL\n    AND operation.expected_agent_status COLLATE BINARY\n          IS 'ACTIVE' COLLATE BINARY\n    AND operation.expected_agent_creator_actor_id IS NOT NULL\n    AND operation.expected_agent_creator_assertion_id IS NOT NULL\n    AND operation.expected_agent_creator_trace_id IS NOT NULL\n    AND operation.expected_agent_created_at_ms IS NOT NULL\n    AND operation.expected_agent_updated_at_ms IS NOT NULL\n    AND operation.config_version IS NEW.config_version\n    AND operation.config_version\n          IS operation.expected_agent_next_config_version\n    AND operation.configuration_digest COLLATE BINARY\n          = NEW.configuration_digest COLLATE BINARY\n    AND operation.resolved_bundle_digest COLLATE BINARY\n          = NEW.resolved_bundle_digest COLLATE BINARY\n    AND operation.asset_version_id IS NULL\n    AND operation.asset_kind IS NULL\n    AND operation.asset_digest IS NULL\n    AND operation.agent_fact_assertion_id IS NULL\n    AND operation.org_grant_fact_operation_id IS NULL\n    AND operation.agent_grant_fact_operation_id IS NULL\n    AND operation.asset_fact_assertion_id IS NULL\n    AND operation.conversation_fact_operation_id IS NULL\n    AND operation.conversation_agent_fact_operation_id IS NULL\n    AND operation.interaction_grant_fact_operation_id IS NULL\n    AND operation.session_binding_fact_operation_id IS NULL\n    AND assertion.org_id COLLATE BINARY = operation.org_id COLLATE BINARY\n    AND assertion.actor_id COLLATE BINARY\n          = operation.actor_id COLLATE BINARY\n    AND assertion.action COLLATE BINARY\n          IS 'CONFIG_PUBLISH' COLLATE BINARY\n    AND assertion.authorization_plane COLLATE BINARY\n          IS 'AGENT_ADMIN' COLLATE BINARY\n    AND assertion.authorizing_action COLLATE BINARY\n          IS 'CONFIG_PUBLISH' COLLATE BINARY\n    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n    AND assertion.session_id IS NULL\n    AND assertion.application_id IS NULL\n    AND assertion.installation_id IS NULL\n    AND assertion.conversation_id IS NULL\n    AND assertion.conversation_revision IS NULL\n    AND assertion.conversation_agent_revision IS NULL\n    AND assertion.interaction_grant_revision IS NULL\n    AND assertion.expected_target_revision IS NULL\n    AND assertion.expected_agent_row_version\n          IS operation.expected_agent_row_version\n    AND assertion.trace_id COLLATE BINARY\n          = operation.trace_id COLLATE BINARY\n    AND assertion.expires_at_ms IS operation.expires_at_ms\n    AND assertion.created_at_ms IS operation.committed_at_ms\n    AND auth_session.created_at_ms <= assertion.created_at_ms\n    AND assertion.created_at_ms < auth_session.expires_at_ms\n    AND assertion.created_at_ms < auth_session.provider_expires_at_ms\n    AND assertion.expires_at_ms <= auth_session.expires_at_ms\n    AND assertion.expires_at_ms <= auth_session.provider_expires_at_ms\n    AND (\n      auth_session.revoked_at_ms IS NULL\n      OR assertion.created_at_ms <= auth_session.revoked_at_ms\n    )\n    AND (\n      actor.revoked_at_ms IS NULL\n      OR assertion.created_at_ms <= actor.revoked_at_ms\n    )\n    AND (\n      (\n        assertion.matched_subject_kind COLLATE BINARY\n          IS 'ACTOR' COLLATE BINARY\n        AND assertion.matched_subject_issuer COLLATE BINARY\n              IS '' COLLATE BINARY\n        AND assertion.matched_subject_id COLLATE BINARY\n              = assertion.actor_id COLLATE BINARY\n      )\n      OR (\n        assertion.matched_subject_kind COLLATE BINARY\n          IN ('GROUP' COLLATE BINARY, 'ROLE' COLLATE BINARY)\n        AND assertion.matched_subject_issuer COLLATE BINARY\n              = auth_session.issuer COLLATE BINARY\n        AND EXISTS (\n          SELECT 1\n          FROM web_auth_session_subjects AS subject\n          WHERE subject.org_id COLLATE BINARY\n                  = auth_session.org_id COLLATE BINARY\n            AND subject.application_id COLLATE BINARY\n                  = auth_session.application_id COLLATE BINARY\n            AND subject.installation_id COLLATE BINARY\n                  = auth_session.installation_id COLLATE BINARY\n            AND subject.auth_session_id COLLATE BINARY\n                  = auth_session.auth_session_id COLLATE BINARY\n            AND subject.subject_kind COLLATE BINARY\n                  = assertion.matched_subject_kind COLLATE BINARY\n            AND subject.subject_id COLLATE BINARY\n                  = assertion.matched_subject_id COLLATE BINARY\n        )\n      )\n    )\n    AND grant_revision.changed_at_ms <= assertion.created_at_ms\n    AND audit.audit_action COLLATE BINARY\n          IS 'CONFIG_PUBLISHED' COLLATE BINARY\n    AND audit.org_id COLLATE BINARY = operation.org_id COLLATE BINARY\n    AND audit.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY\n    AND audit.executor_service_principal_id COLLATE BINARY\n          = operation.executor_service_principal_id COLLATE BINARY\n    AND audit.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY\n    AND audit.created_at_ms IS operation.committed_at_ms\n    AND audit.fact_revision IS NULL\n    AND audit.application_id IS NULL\n    AND audit.installation_id IS NULL\n    AND audit.conversation_id IS NULL\n    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n    AND audit.session_id IS NULL\n    AND audit.config_version IS NEW.config_version\n    AND audit.configuration_digest COLLATE BINARY\n          = NEW.configuration_digest COLLATE BINARY\n    AND audit.resolved_bundle_digest COLLATE BINARY\n          = NEW.resolved_bundle_digest COLLATE BINARY\n    AND audit.asset_version_id IS NULL\n    AND audit.asset_kind IS NULL\n    AND audit.asset_digest IS NULL\n    AND audit.policy_action IS NULL\n    AND audit.subject_kind IS NULL\n    AND audit.subject_issuer IS NULL\n    AND audit.subject_id IS NULL\n    AND audit.resulting_status IS NULL\n)\nBEGIN\n  SELECT RAISE(ABORT, 'Registry configuration actor/audit graph is not exact');\nEND",
);

const CONFIGURATION_PUBLISH_CURRENT = schemaObject(
  "platform_agent_config_versions_publish_agent_current",
  "platform_agent_config_versions",
  "CREATE TRIGGER platform_agent_config_versions_publish_agent_current\nAFTER INSERT ON platform_agent_config_versions\nBEGIN\n  UPDATE platform_agents\n  SET current_config_version = NEW.config_version,\n      next_config_version = next_config_version + 1,\n      row_version = row_version + 1,\n      updated_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)\n  WHERE org_id COLLATE BINARY = NEW.org_id COLLATE BINARY\n    AND agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n    AND status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY\n    AND EXISTS (\n      SELECT 1\n      FROM web_registry_write_operations AS operation\n      WHERE operation.config_fact_assertion_id COLLATE BINARY\n              = NEW.created_by_actor_assertion_id COLLATE BINARY\n        AND operation.config_fact_assertion_id COLLATE BINARY\n              = operation.assertion_id COLLATE BINARY\n        AND operation.authorizing_action COLLATE BINARY\n              IS 'CONFIG_PUBLISH' COLLATE BINARY\n        AND operation.fact_kind COLLATE BINARY\n              IS 'CONFIGURATION' COLLATE BINARY\n        AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY\n        AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n        AND operation.config_version IS NEW.config_version\n        AND operation.config_version\n              IS operation.expected_agent_next_config_version\n        AND operation.configuration_digest COLLATE BINARY\n              = NEW.configuration_digest COLLATE BINARY\n        AND operation.resolved_bundle_digest COLLATE BINARY\n              = NEW.resolved_bundle_digest COLLATE BINARY\n        AND operation.expected_agent_current_config_version\n              IS platform_agents.current_config_version\n        AND operation.expected_agent_next_config_version\n              IS platform_agents.next_config_version\n        AND operation.expected_agent_row_version\n              IS platform_agents.row_version\n        AND operation.expected_agent_display_name COLLATE BINARY\n              = platform_agents.display_name COLLATE BINARY\n        AND operation.expected_agent_status COLLATE BINARY\n              = platform_agents.status COLLATE BINARY\n        AND operation.expected_agent_creator_actor_id COLLATE BINARY\n              = platform_agents.created_by_actor_id COLLATE BINARY\n        AND operation.expected_agent_creator_assertion_id COLLATE BINARY\n              = platform_agents.created_by_actor_assertion_id COLLATE BINARY\n        AND operation.expected_agent_creator_trace_id COLLATE BINARY\n              = platform_agents.created_trace_id COLLATE BINARY\n        AND operation.expected_agent_created_at_ms\n              IS platform_agents.created_at_ms\n        AND operation.expected_agent_updated_at_ms\n              IS platform_agents.updated_at_ms\n        AND (\n          (\n            operation.expected_agent_current_config_version IS NULL\n            AND operation.expected_agent_next_config_version IS 1\n          )\n          OR (\n            operation.expected_agent_current_config_version IS NOT NULL\n            AND operation.expected_agent_current_config_version\n                  < 9223372036854775807\n            AND operation.expected_agent_next_config_version\n                  IS operation.expected_agent_current_config_version + 1\n          )\n        )\n        AND operation.expected_agent_next_config_version\n              < 9223372036854775807\n        AND operation.expected_agent_row_version < 9223372036854775807\n    );\n  SELECT RAISE(\n    ABORT,\n    'Registry configuration publication did not advance the exact Agent'\n  )\n  WHERE changes() IS NOT 1;\nEND",
);

const ASSET_ACTOR_AUDIT = schemaObject(
  "platform_agent_asset_versions_actor_audit_exact",
  "platform_agent_asset_versions",
  "CREATE TRIGGER platform_agent_asset_versions_actor_audit_exact\nBEFORE INSERT ON platform_agent_asset_versions\nWHEN NOT EXISTS (\n  SELECT 1\n  FROM web_registry_write_operations AS operation\n  JOIN platform_actor_assertions AS assertion\n    ON assertion.assertion_id COLLATE BINARY\n         = operation.assertion_id COLLATE BINARY\n   AND assertion.write_operation_id COLLATE BINARY\n         = operation.operation_id COLLATE BINARY\n  JOIN platform_actor_audit_events AS audit\n    ON audit.audit_event_id COLLATE BINARY\n         = operation.audit_event_id COLLATE BINARY\n   AND audit.actor_assertion_id COLLATE BINARY\n         = assertion.assertion_id COLLATE BINARY\n   AND audit.write_operation_id COLLATE BINARY\n         = operation.operation_id COLLATE BINARY\n  JOIN web_auth_sessions AS auth_session\n    ON auth_session.auth_session_id COLLATE BINARY\n         = assertion.auth_session_id COLLATE BINARY\n   AND auth_session.auth_session_id COLLATE BINARY\n         = operation.auth_session_id COLLATE BINARY\n   AND auth_session.org_id COLLATE BINARY\n         = operation.org_id COLLATE BINARY\n   AND auth_session.application_id COLLATE BINARY\n         = operation.application_id COLLATE BINARY\n   AND auth_session.installation_id COLLATE BINARY\n         = operation.installation_id COLLATE BINARY\n   AND auth_session.actor_id COLLATE BINARY\n         = operation.actor_id COLLATE BINARY\n  JOIN platform_actor_identities AS actor\n    ON actor.org_id COLLATE BINARY = auth_session.org_id COLLATE BINARY\n   AND actor.actor_id COLLATE BINARY = auth_session.actor_id COLLATE BINARY\n   AND actor.issuer COLLATE BINARY = auth_session.issuer COLLATE BINARY\n  JOIN platform_agent_admin_action_grant_revisions AS grant_revision\n    ON grant_revision.org_id COLLATE BINARY\n         = assertion.org_id COLLATE BINARY\n   AND grant_revision.agent_id COLLATE BINARY\n         = assertion.agent_id COLLATE BINARY\n   AND grant_revision.action COLLATE BINARY\n         IS 'ASSET_PUBLISH' COLLATE BINARY\n   AND grant_revision.subject_kind COLLATE BINARY\n         = assertion.matched_subject_kind COLLATE BINARY\n   AND grant_revision.subject_issuer COLLATE BINARY\n         = assertion.matched_subject_issuer COLLATE BINARY\n   AND grant_revision.subject_id COLLATE BINARY\n         = assertion.matched_subject_id COLLATE BINARY\n   AND grant_revision.revision IS assertion.authorization_revision\n   AND grant_revision.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY\n  WHERE operation.asset_fact_assertion_id COLLATE BINARY\n          = NEW.created_by_actor_assertion_id COLLATE BINARY\n    AND operation.asset_fact_assertion_id COLLATE BINARY\n          = operation.assertion_id COLLATE BINARY\n    AND operation.authorizing_action COLLATE BINARY\n          IS 'ASSET_PUBLISH' COLLATE BINARY\n    AND operation.fact_kind COLLATE BINARY IS 'ASSET' COLLATE BINARY\n    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY\n    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n    AND operation.actor_id COLLATE BINARY\n          = NEW.created_by_actor_id COLLATE BINARY\n    AND operation.trace_id COLLATE BINARY\n          = NEW.created_trace_id COLLATE BINARY\n    AND operation.executor_service_principal_id COLLATE BINARY\n          = NEW.created_by_service_principal_id COLLATE BINARY\n    AND operation.committed_at_ms IS NEW.created_at_ms\n    AND operation.session_id IS NULL\n    AND operation.conversation_id IS NULL\n    AND operation.target_admin_action IS NULL\n    AND operation.target_interaction_action IS NULL\n    AND operation.subject_kind IS NULL\n    AND operation.subject_issuer IS NULL\n    AND operation.subject_id IS NULL\n    AND operation.desired_status IS NULL\n    AND operation.expected_revision IS NULL\n    AND operation.resulting_revision IS NULL\n    AND operation.expected_agent_current_config_version IS NULL\n    AND operation.expected_agent_next_config_version IS NULL\n    AND operation.expected_agent_row_version IS NULL\n    AND operation.expected_agent_display_name IS NULL\n    AND operation.expected_agent_status IS NULL\n    AND operation.expected_agent_creator_actor_id IS NULL\n    AND operation.expected_agent_creator_assertion_id IS NULL\n    AND operation.expected_agent_creator_trace_id IS NULL\n    AND operation.expected_agent_created_at_ms IS NULL\n    AND operation.expected_agent_updated_at_ms IS NULL\n    AND operation.config_version IS NULL\n    AND operation.configuration_digest IS NULL\n    AND operation.resolved_bundle_digest IS NULL\n    AND operation.asset_version_id COLLATE BINARY\n          = NEW.asset_version_id COLLATE BINARY\n    AND operation.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY\n    AND operation.asset_digest COLLATE BINARY\n          = NEW.asset_digest COLLATE BINARY\n    AND operation.agent_fact_assertion_id IS NULL\n    AND operation.org_grant_fact_operation_id IS NULL\n    AND operation.agent_grant_fact_operation_id IS NULL\n    AND operation.config_fact_assertion_id IS NULL\n    AND operation.conversation_fact_operation_id IS NULL\n    AND operation.conversation_agent_fact_operation_id IS NULL\n    AND operation.interaction_grant_fact_operation_id IS NULL\n    AND operation.session_binding_fact_operation_id IS NULL\n    AND assertion.org_id COLLATE BINARY = operation.org_id COLLATE BINARY\n    AND assertion.actor_id COLLATE BINARY\n          = operation.actor_id COLLATE BINARY\n    AND assertion.action COLLATE BINARY\n          IS 'ASSET_PUBLISH' COLLATE BINARY\n    AND assertion.authorization_plane COLLATE BINARY\n          IS 'AGENT_ADMIN' COLLATE BINARY\n    AND assertion.authorizing_action COLLATE BINARY\n          IS 'ASSET_PUBLISH' COLLATE BINARY\n    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n    AND assertion.session_id IS NULL\n    AND assertion.application_id IS NULL\n    AND assertion.installation_id IS NULL\n    AND assertion.conversation_id IS NULL\n    AND assertion.conversation_revision IS NULL\n    AND assertion.conversation_agent_revision IS NULL\n    AND assertion.interaction_grant_revision IS NULL\n    AND assertion.expected_target_revision IS NULL\n    AND assertion.expected_agent_row_version IS NULL\n    AND assertion.trace_id COLLATE BINARY\n          = operation.trace_id COLLATE BINARY\n    AND assertion.expires_at_ms IS operation.expires_at_ms\n    AND assertion.created_at_ms IS operation.committed_at_ms\n    AND auth_session.created_at_ms <= assertion.created_at_ms\n    AND assertion.created_at_ms < auth_session.expires_at_ms\n    AND assertion.created_at_ms < auth_session.provider_expires_at_ms\n    AND assertion.expires_at_ms <= auth_session.expires_at_ms\n    AND assertion.expires_at_ms <= auth_session.provider_expires_at_ms\n    AND (\n      auth_session.revoked_at_ms IS NULL\n      OR assertion.created_at_ms <= auth_session.revoked_at_ms\n    )\n    AND (\n      actor.revoked_at_ms IS NULL\n      OR assertion.created_at_ms <= actor.revoked_at_ms\n    )\n    AND (\n      (\n        assertion.matched_subject_kind COLLATE BINARY\n          IS 'ACTOR' COLLATE BINARY\n        AND assertion.matched_subject_issuer COLLATE BINARY\n              IS '' COLLATE BINARY\n        AND assertion.matched_subject_id COLLATE BINARY\n              = assertion.actor_id COLLATE BINARY\n      )\n      OR (\n        assertion.matched_subject_kind COLLATE BINARY\n          IN ('GROUP' COLLATE BINARY, 'ROLE' COLLATE BINARY)\n        AND assertion.matched_subject_issuer COLLATE BINARY\n              = auth_session.issuer COLLATE BINARY\n        AND EXISTS (\n          SELECT 1\n          FROM web_auth_session_subjects AS subject\n          WHERE subject.org_id COLLATE BINARY\n                  = auth_session.org_id COLLATE BINARY\n            AND subject.application_id COLLATE BINARY\n                  = auth_session.application_id COLLATE BINARY\n            AND subject.installation_id COLLATE BINARY\n                  = auth_session.installation_id COLLATE BINARY\n            AND subject.auth_session_id COLLATE BINARY\n                  = auth_session.auth_session_id COLLATE BINARY\n            AND subject.subject_kind COLLATE BINARY\n                  = assertion.matched_subject_kind COLLATE BINARY\n            AND subject.subject_id COLLATE BINARY\n                  = assertion.matched_subject_id COLLATE BINARY\n        )\n      )\n    )\n    AND grant_revision.changed_at_ms <= assertion.created_at_ms\n    AND audit.audit_action COLLATE BINARY\n          IS 'ASSET_PUBLISHED' COLLATE BINARY\n    AND audit.org_id COLLATE BINARY = operation.org_id COLLATE BINARY\n    AND audit.actor_id COLLATE BINARY = operation.actor_id COLLATE BINARY\n    AND audit.executor_service_principal_id COLLATE BINARY\n          = operation.executor_service_principal_id COLLATE BINARY\n    AND audit.executor_service_principal_id COLLATE BINARY\n          = NEW.created_by_service_principal_id COLLATE BINARY\n    AND audit.trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY\n    AND audit.created_at_ms IS operation.committed_at_ms\n    AND audit.fact_revision IS NULL\n    AND audit.application_id IS NULL\n    AND audit.installation_id IS NULL\n    AND audit.conversation_id IS NULL\n    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY\n    AND audit.session_id IS NULL\n    AND audit.config_version IS NULL\n    AND audit.configuration_digest IS NULL\n    AND audit.resolved_bundle_digest IS NULL\n    AND audit.asset_version_id COLLATE BINARY\n          = NEW.asset_version_id COLLATE BINARY\n    AND audit.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY\n    AND audit.asset_digest COLLATE BINARY = NEW.asset_digest COLLATE BINARY\n    AND audit.policy_action IS NULL\n    AND audit.subject_kind IS NULL\n    AND audit.subject_issuer IS NULL\n    AND audit.subject_id IS NULL\n    AND audit.resulting_status IS NULL\n)\nBEGIN\n  SELECT RAISE(ABORT, 'Registry Agent asset actor/audit graph is not exact');\nEND",
);

export const REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS:
  RegistryOperationsCrossGuardsV12ObjectInventory =
  Object.freeze([
    CONFIGURATION_ACTOR_AUDIT,
    CONFIGURATION_PUBLISH_CURRENT,
    ASSET_ACTOR_AUDIT,
  ]);

export const REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-operations-cross-guards-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class RegistryOperationsCrossGuardsV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryOperationsCrossGuardsV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: unknown;
  readonly name: unknown;
  readonly tbl_name: unknown;
  readonly sql: unknown;
}

function requireSchemaRow(row: SqliteSchemaRow): asserts row is {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
} {
  if (
    typeof row.type !== "string" ||
    typeof row.name !== "string" ||
    typeof row.tbl_name !== "string" ||
    typeof row.sql !== "string"
  ) {
    throw new RegistryOperationsCrossGuardsV12SchemaError(
      "Registry operation cross-guard sqlite_schema row has a non-TEXT projection",
    );
  }
}

function schemaScopeQuery(
  schemaTable: "sqlite_schema" | "sqlite_temp_schema",
): { readonly sql: string; readonly bindings: readonly string[] } {
  const names = REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const placeholders = names.map(() => "?").join(", ");
  return Object.freeze({
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND name COLLATE NOCASE IN (${placeholders})
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: Object.freeze([...names]),
  });
}

/** Assert only this fragment's exact installation-phase objects. */
export function assertRegistryOperationsCrossGuardsV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new RegistryOperationsCrossGuardsV12SchemaError(
      "main schema shadows the database-list authority",
    );
  }

  const temporaryQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(
    temporaryQuery.sql,
    temporaryQuery.bindings,
  );
  if (temporary.length !== 0) {
    throw new RegistryOperationsCrossGuardsV12SchemaError(
      "TEMP schema shadows Registry operation cross-guard ownership",
    );
  }

  const databases = read.queryAll<{ readonly name: unknown }>(
    "SELECT name FROM main.pragma_database_list() ORDER BY seq",
  );
  if (
    databases.length !== 2 ||
    databases[0]?.name !== "main" ||
    databases[1]?.name !== "temp"
  ) {
    throw new RegistryOperationsCrossGuardsV12SchemaError(
      "Registry operation cross guards require exactly main and temp schemas",
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const rows = read.queryAll<SqliteSchemaRow>(
    mainQuery.sql,
    mainQuery.bindings,
  );
  const expectedByFoldedName = new Map(
    REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();
  for (const row of rows) {
    requireSchemaRow(row);
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined || seen.has(foldedName)) {
      throw new RegistryOperationsCrossGuardsV12SchemaError(
        `unexpected or duplicate Registry operation cross guard ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryOperationsCrossGuardsV12SchemaError(
        `Registry operation cross guard differs from the manifest: ${expected.name}`,
      );
    }
  }

  const missing = REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length !== 0) {
    throw new RegistryOperationsCrossGuardsV12SchemaError(
      `missing Registry operation cross guards: ${missing.join(", ")}`,
    );
  }
}
