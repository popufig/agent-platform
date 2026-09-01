/**
 * Markerless fresh-v12 Registry/Admin policy schema fragment.
 *
 * This source owns exactly seventeen STRICT WITHOUT ROWID tables, one index,
 * seventy-one triggers, the local assertion grammar, and the closed action
 * vocabularies. It owns no opener, root adapter, product route, or peer guard.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface RegistryAdminPolicyV12SchemaObject {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export type RegistryAdminPolicyV12ObjectInventory =
  readonly RegistryAdminPolicyV12SchemaObject[];

function schemaObject(
  type: RegistryAdminPolicyV12SchemaObject["type"],
  name: string,
  table: string,
  sql: string,
): RegistryAdminPolicyV12SchemaObject {
  const value = Object.create(null) as RegistryAdminPolicyV12SchemaObject;
  Object.defineProperties(value, {
    type: { value: type, enumerable: true },
    name: { value: name, enumerable: true },
    table: { value: table, enumerable: true },
    sql: { value: sql, enumerable: true },
  });
  return Object.freeze(value);
}

const OBJECT_001 = schemaObject(
  "table",
  "web_registry_request_key_profiles",
  "web_registry_request_key_profiles",
  `CREATE TABLE web_registry_request_key_profiles (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  registry_request_key_verifier BLOB NOT NULL CHECK (typeof(registry_request_key_verifier) = 'blob' AND length(registry_request_key_verifier) = 32),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_by_service_principal_id") = 'text' AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("created_by_service_principal_id", char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_trace_id") = 'text' AND length(CAST("created_trace_id" AS BLOB)) = 26 AND instr("created_trace_id", char(0)) = 0 AND substr("created_trace_id", 1, 4) = 'trc_' AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_002 = schemaObject(
  "table",
  "web_registry_write_operations",
  "web_registry_write_operations",
  `CREATE TABLE web_registry_write_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("operation_id") = 'text' AND length(CAST("operation_id" AS BLOB)) = 26 AND instr("operation_id", char(0)) = 0 AND substr("operation_id", 1, 4) = 'rwo_' AND substr("operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("actor_id") = 'text' AND length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  fact_kind TEXT COLLATE BINARY NOT NULL CHECK (fact_kind IN ('AGENT','ORG_GRANT_REVISION','AGENT_GRANT_REVISION','CONFIGURATION','ASSET','CONVERSATION_REVISION','CONVERSATION_AGENT_REVISION','INTERACTION_GRANT_REVISION','SESSION_BINDING')),
  canonical_request_bytes BLOB NOT NULL CHECK (typeof(canonical_request_bytes) = 'blob' AND length(canonical_request_bytes) BETWEEN 1 AND 67108864),
  canonical_request_digest BLOB NOT NULL CHECK (typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32),
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("assertion_id" AS BLOB)) = 26 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("executor_service_principal_id") = 'text' AND length(CAST("executor_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("executor_service_principal_id", char(0)) = 0),
  issued_at_ms INTEGER NOT NULL CHECK (typeof(issued_at_ms) = 'integer' AND issued_at_ms BETWEEN 0 AND 9223372036854775807),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  committed_at_ms INTEGER NOT NULL CHECK (typeof(committed_at_ms) = 'integer' AND committed_at_ms BETWEEN 0 AND 9223372036854775807),
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  target_admin_action TEXT COLLATE BINARY,
  target_interaction_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  desired_status TEXT COLLATE BINARY CHECK (desired_status IS NULL OR desired_status IN ('ACTIVE','REVOKED')),
  expected_revision INTEGER CHECK (expected_revision IS NULL OR (typeof(expected_revision) = 'integer' AND expected_revision BETWEEN 1 AND 9223372036854775807)),
  resulting_revision INTEGER CHECK (resulting_revision IS NULL OR (typeof(resulting_revision) = 'integer' AND resulting_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_current_config_version INTEGER CHECK (expected_agent_current_config_version IS NULL OR (typeof(expected_agent_current_config_version) = 'integer' AND expected_agent_current_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_next_config_version INTEGER CHECK (expected_agent_next_config_version IS NULL OR (typeof(expected_agent_next_config_version) = 'integer' AND expected_agent_next_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_display_name TEXT COLLATE BINARY,
  expected_agent_status TEXT COLLATE BINARY CHECK (expected_agent_status IS NULL OR expected_agent_status = 'ACTIVE'),
  expected_agent_creator_actor_id TEXT COLLATE BINARY,
  expected_agent_creator_assertion_id TEXT COLLATE BINARY,
  expected_agent_creator_trace_id TEXT COLLATE BINARY,
  expected_agent_created_at_ms INTEGER CHECK (expected_agent_created_at_ms IS NULL OR (typeof(expected_agent_created_at_ms) = 'integer' AND expected_agent_created_at_ms BETWEEN 0 AND 9223372036854775807)),
  expected_agent_updated_at_ms INTEGER CHECK (expected_agent_updated_at_ms IS NULL OR (typeof(expected_agent_updated_at_ms) = 'integer' AND expected_agent_updated_at_ms BETWEEN 0 AND 9223372036854775807)),
  config_version INTEGER CHECK (config_version IS NULL OR (typeof(config_version) = 'integer' AND config_version BETWEEN 1 AND 9223372036854775807)),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY CHECK (asset_digest IS NULL OR (length(CAST(asset_digest AS BLOB)) = 64 AND instr(asset_digest, char(0)) = 0 AND asset_digest NOT GLOB '*[^0-9a-f]*')),
  agent_fact_assertion_id TEXT COLLATE BINARY,
  org_grant_fact_operation_id TEXT COLLATE BINARY,
  agent_grant_fact_operation_id TEXT COLLATE BINARY,
  config_fact_assertion_id TEXT COLLATE BINARY,
  asset_fact_assertion_id TEXT COLLATE BINARY,
  conversation_fact_operation_id TEXT COLLATE BINARY,
  conversation_agent_fact_operation_id TEXT COLLATE BINARY,
  interaction_grant_fact_operation_id TEXT COLLATE BINARY,
  session_binding_fact_operation_id TEXT COLLATE BINARY,
  PRIMARY KEY (operation_id),
  UNIQUE (assertion_id),
  UNIQUE (audit_event_id),
  UNIQUE (agent_fact_assertion_id),
  UNIQUE (org_grant_fact_operation_id),
  UNIQUE (agent_grant_fact_operation_id),
  UNIQUE (config_fact_assertion_id),
  UNIQUE (asset_fact_assertion_id),
  UNIQUE (conversation_fact_operation_id),
  UNIQUE (conversation_agent_fact_operation_id),
  UNIQUE (interaction_grant_fact_operation_id),
  UNIQUE (session_binding_fact_operation_id),
  FOREIGN KEY (org_id, application_id, installation_id, auth_session_id, actor_id) REFERENCES web_auth_sessions(org_id, application_id, installation_id, auth_session_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (assertion_id) REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_fact_assertion_id) REFERENCES platform_agents(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_grant_fact_operation_id) REFERENCES platform_org_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_grant_fact_operation_id) REFERENCES platform_agent_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (config_fact_assertion_id) REFERENCES platform_agent_config_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (asset_fact_assertion_id) REFERENCES platform_agent_asset_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_fact_operation_id) REFERENCES web_conversation_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_agent_fact_operation_id) REFERENCES web_conversation_agent_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (interaction_grant_fact_operation_id) REFERENCES web_interaction_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (session_binding_fact_operation_id) REFERENCES web_session_bindings(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (issued_at_ms <= committed_at_ms AND committed_at_ms < expires_at_ms AND expires_at_ms - issued_at_ms BETWEEN 1 AND 300000),
  CHECK (instr(actor_id, char(0)) = 0 AND instr(assertion_id, char(0)) = 0 AND instr(audit_event_id, char(0)) = 0 AND instr(trace_id, char(0)) = 0 AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0)),
  CHECK (((subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL) OR (subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND typeof(subject_issuer) = 'text' AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND typeof(subject_id) = 'text' AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0)) IS TRUE),
  CHECK (
    (fact_kind = 'AGENT' AND authorizing_action = 'AGENT_CREATE' AND agent_id IS NOT NULL AND agent_fact_assertion_id IS NOT NULL AND agent_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ORG_GRANT_REVISION' AND authorizing_action = 'ORG_ADMIN_GRANT_MANAGE' AND org_grant_fact_operation_id IS NOT NULL AND org_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'AGENT_GRANT_REVISION' AND authorizing_action = 'AGENT_ADMIN_GRANT_MANAGE' AND agent_grant_fact_operation_id IS NOT NULL AND agent_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONFIGURATION' AND authorizing_action = 'CONFIG_PUBLISH' AND config_fact_assertion_id IS NOT NULL AND config_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ASSET' AND authorizing_action = 'ASSET_PUBLISH' AND asset_fact_assertion_id IS NOT NULL AND asset_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_REVISION' AND authorizing_action = 'CONVERSATION_MANAGE' AND conversation_fact_operation_id IS NOT NULL AND conversation_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_AGENT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND conversation_agent_fact_operation_id IS NOT NULL AND conversation_agent_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'INTERACTION_GRANT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND interaction_grant_fact_operation_id IS NOT NULL AND interaction_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'SESSION_BINDING' AND authorizing_action = 'SESSION_CREATE' AND session_binding_fact_operation_id IS NOT NULL AND session_binding_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL)
  )
) STRICT, WITHOUT ROWID`,
);

const OBJECT_003 = schemaObject(
  "table",
  "platform_actor_assertions",
  "platform_actor_assertions",
  `CREATE TABLE platform_actor_assertions (
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("assertion_id") = 'text' AND length(CAST("assertion_id" AS BLOB)) = 26 AND instr("assertion_id", char(0)) = 0 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY CHECK (application_id IS NULL OR (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0)),
  installation_id TEXT COLLATE BINARY CHECK (installation_id IS NULL OR (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY CHECK (write_operation_id IS NULL OR (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  authorization_plane TEXT COLLATE BINARY NOT NULL CHECK (authorization_plane IN ('ORG_ADMIN','AGENT_ADMIN','INTERACTION')),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  matched_subject_kind TEXT COLLATE BINARY NOT NULL CHECK (matched_subject_kind IN ('ACTOR','GROUP','ROLE')),
  matched_subject_issuer TEXT COLLATE BINARY NOT NULL,
  matched_subject_id TEXT COLLATE BINARY NOT NULL,
  authorization_revision INTEGER NOT NULL CHECK (typeof(authorization_revision) = 'integer' AND authorization_revision BETWEEN 1 AND 9223372036854775807),
  conversation_revision INTEGER CHECK (conversation_revision IS NULL OR (typeof(conversation_revision) = 'integer' AND conversation_revision BETWEEN 1 AND 9223372036854775807)),
  conversation_agent_revision INTEGER CHECK (conversation_agent_revision IS NULL OR (typeof(conversation_agent_revision) = 'integer' AND conversation_agent_revision BETWEEN 1 AND 9223372036854775807)),
  interaction_grant_revision INTEGER CHECK (interaction_grant_revision IS NULL OR (typeof(interaction_grant_revision) = 'integer' AND interaction_grant_revision BETWEEN 1 AND 9223372036854775807)),
  expected_target_revision INTEGER CHECK (expected_target_revision IS NULL OR (typeof(expected_target_revision) = 'integer' AND expected_target_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (auth_session_id) REFERENCES web_auth_sessions(auth_session_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (instr(actor_id, char(0)) = 0 AND (installation_id IS NULL OR instr(installation_id, char(0)) = 0) AND (write_operation_id IS NULL OR instr(write_operation_id, char(0)) = 0) AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0) AND instr(trace_id, char(0)) = 0),
  CHECK (created_at_ms < expires_at_ms AND expires_at_ms - created_at_ms BETWEEN 1 AND 300000),
  CHECK ((matched_subject_kind = 'ACTOR' AND matched_subject_issuer = '' AND matched_subject_id = actor_id) OR (matched_subject_kind IN ('GROUP','ROLE') AND typeof(matched_subject_issuer) = 'text' AND length(CAST(matched_subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_issuer, char(0)) = 0 AND typeof(matched_subject_id) = 'text' AND length(CAST(matched_subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_id, char(0)) = 0)),
  CHECK ((action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE') AND write_operation_id IS NOT NULL) OR (action IN ('SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND write_operation_id IS NULL)),
  CONSTRAINT platform_actor_assertions_action_target_scope_matrix CHECK (
    (action = 'AGENT_CREATE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ASSET_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_CREATE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
  ),
  CONSTRAINT platform_actor_assertions_retained_policy_revision_matrix CHECK (
    (action = 'AGENT_CREATE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ASSET_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NULL)
    OR (action = 'SESSION_CREATE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
  ),
  CHECK (
    (action IN ('AGENT_CREATE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND agent_id IS NOT NULL)
    OR (action IN ('ORG_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE') AND agent_id IS NULL)
  ),
  CHECK ((action IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NOT NULL) OR (action NOT IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NULL)),
  CHECK ((action IN ('ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE')) OR expected_target_revision IS NULL),
  CHECK ((action = 'CONFIG_PUBLISH' AND expected_agent_row_version IS NOT NULL) OR (action <> 'CONFIG_PUBLISH' AND expected_agent_row_version IS NULL)),
  CHECK (authorizing_action = action)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_004 = schemaObject(
  "table",
  "platform_actor_audit_events",
  "platform_actor_audit_events",
  `CREATE TABLE platform_actor_audit_events (
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_assertion_id" AS BLOB)) = 26 AND substr("actor_assertion_id", 1, 4) = 'asn_' AND substr("actor_assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_action TEXT COLLATE BINARY NOT NULL CHECK (audit_action IN ('AGENT_CREATED','ORG_ADMIN_GRANT_CHANGED','AGENT_ADMIN_GRANT_CHANGED','CONFIG_PUBLISHED','ASSET_PUBLISHED','CONVERSATION_CHANGED','CONVERSATION_AGENT_CHANGED','INTERACTION_GRANT_CHANGED','SESSION_CREATED')),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  actor_id TEXT COLLATE BINARY NOT NULL,
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  fact_revision INTEGER CHECK (fact_revision IS NULL OR (typeof(fact_revision) = 'integer' AND fact_revision BETWEEN 1 AND 9223372036854775807)),
  application_id TEXT COLLATE BINARY,
  installation_id TEXT COLLATE BINARY,
  conversation_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version BETWEEN 1 AND 9223372036854775807),
  configuration_digest TEXT COLLATE BINARY,
  resolved_bundle_digest TEXT COLLATE BINARY,
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY,
  policy_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  resulting_status TEXT COLLATE BINARY CHECK (resulting_status IS NULL OR resulting_status IN ('ACTIVE','REVOKED')),
  PRIMARY KEY (audit_event_id),
  UNIQUE (actor_assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK (instr(audit_event_id, char(0)) = 0 AND instr(actor_assertion_id, char(0)) = 0 AND instr(write_operation_id, char(0)) = 0),
  CHECK (
    (audit_action = 'AGENT_CREATED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ORG_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'AGENT_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONFIG_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ASSET_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NOT NULL AND asset_kind IS NOT NULL AND asset_digest IS NOT NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'CONVERSATION_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONVERSATION_AGENT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'INTERACTION_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'SESSION_CREATED' AND fact_revision IS NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
  )
) STRICT, WITHOUT ROWID`,
);

const OBJECT_005 = schemaObject(
  "table",
  "platform_org_admin_action_grants",
  "platform_org_admin_action_grants",
  `CREATE TABLE platform_org_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('ADMIN_AGENT_LIST','ADMIN_AGENT_READ','AGENT_CREATE','CONVERSATION_MANAGE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_org_admin_action_grant_revisions(org_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_006 = schemaObject(
  "table",
  "platform_org_admin_action_grant_revisions",
  "platform_org_admin_action_grant_revisions",
  `CREATE TABLE platform_org_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY,
  changed_by_actor_id TEXT COLLATE BINARY,
  changed_by_actor_assertion_id TEXT COLLATE BINARY,
  changed_by_audit_event_id TEXT COLLATE BINARY,
  seeded_by_service_principal_id TEXT COLLATE BINARY,
  change_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("change_trace_id") = 'text' AND length(CAST("change_trace_id" AS BLOB)) = 26 AND instr("change_trace_id", char(0)) = 0 AND substr("change_trace_id", 1, 4) = 'trc_' AND substr("change_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_org_admin_action_grants(org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id),
  FOREIGN KEY (seeded_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK ((revision = 1 AND status = 'ACTIVE' AND write_operation_id IS NULL AND changed_by_actor_id IS NULL AND changed_by_actor_assertion_id IS NULL AND changed_by_audit_event_id IS NULL AND seeded_by_service_principal_id IS NOT NULL) OR (write_operation_id IS NOT NULL AND changed_by_actor_id IS NOT NULL AND changed_by_actor_assertion_id IS NOT NULL AND changed_by_audit_event_id IS NOT NULL AND seeded_by_service_principal_id IS NULL))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_007 = schemaObject(
  "table",
  "platform_agents",
  "platform_agents",
  `CREATE TABLE platform_agents (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  display_name TEXT COLLATE BINARY NOT NULL CHECK (typeof("display_name") = 'text' AND length(CAST("display_name" AS BLOB)) BETWEEN 1 AND 256 AND instr("display_name", char(0)) = 0),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  current_config_version INTEGER CHECK (current_config_version IS NULL OR (typeof(current_config_version) = 'integer' AND current_config_version BETWEEN 1 AND 9223372036854775807)),
  next_config_version INTEGER NOT NULL CHECK (typeof(next_config_version) = 'integer' AND next_config_version BETWEEN 1 AND 9223372036854775807),
  row_version INTEGER NOT NULL CHECK (typeof(row_version) = 'integer' AND row_version BETWEEN 1 AND 9223372036854775807),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_by_write_operation_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  updated_at_ms INTEGER NOT NULL CHECK (typeof(updated_at_ms) = 'integer' AND updated_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (created_by_write_operation_id),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (created_by_write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, agent_id, current_config_version) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((current_config_version IS NULL AND next_config_version = 1 AND row_version = 1 AND updated_at_ms = created_at_ms) OR (current_config_version IS NOT NULL AND next_config_version = current_config_version + 1 AND row_version > 1 AND updated_at_ms >= created_at_ms))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_008 = schemaObject(
  "table",
  "platform_agent_admin_action_grants",
  "platform_agent_admin_action_grants",
  `CREATE TABLE platform_agent_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('CONFIG_PUBLISH','INTERACTION_POLICY_MANAGE','ASSET_PUBLISH')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_agent_admin_action_grant_revisions(org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_009 = schemaObject(
  "table",
  "platform_agent_admin_action_grant_revisions",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TABLE platform_agent_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_agent_admin_action_grants(org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_010 = schemaObject(
  "table",
  "web_conversations",
  "web_conversations",
  `CREATE TABLE web_conversations (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("conversation_id" AS BLOB)) = 26 AND instr("conversation_id", char(0)) = 0 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, current_revision) REFERENCES web_conversation_revisions(org_id, application_id, installation_id, conversation_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_011 = schemaObject(
  "table",
  "web_conversation_revisions",
  "web_conversation_revisions",
  `CREATE TABLE web_conversation_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_012 = schemaObject(
  "table",
  "web_conversation_agents",
  "web_conversation_agents",
  `CREATE TABLE web_conversation_agents (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, current_revision) REFERENCES web_conversation_agent_revisions(org_id, application_id, installation_id, conversation_id, agent_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_013 = schemaObject(
  "table",
  "web_conversation_agent_revisions",
  "web_conversation_agent_revisions",
  `CREATE TABLE web_conversation_agent_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_014 = schemaObject(
  "table",
  "web_interaction_action_grants",
  "web_interaction_action_grants",
  `CREATE TABLE web_interaction_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_SELECT','SESSION_CREATE','SESSION_LIST','SESSION_OPEN','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES web_interaction_action_grant_revisions(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_015 = schemaObject(
  "table",
  "web_interaction_action_grant_revisions",
  "web_interaction_action_grant_revisions",
  `CREATE TABLE web_interaction_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES web_interaction_action_grants(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_016 = schemaObject(
  "table",
  "platform_sessions",
  "platform_sessions",
  `CREATE TABLE platform_sessions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  session_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("session_id" AS BLOB)) = 26 AND instr("session_id", char(0)) = 0 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  title TEXT COLLATE BINARY CHECK (title IS NULL OR (typeof("title") = 'text' AND length(CAST("title" AS BLOB)) BETWEEN 1 AND 512 AND instr("title", char(0)) = 0)),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  created_config_version INTEGER NOT NULL CHECK (created_config_version BETWEEN 1 AND 9223372036854775807),
  created_configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_configuration_digest AS BLOB)) = 64 AND instr(created_configuration_digest, char(0)) = 0 AND created_configuration_digest NOT GLOB '*[^0-9a-f]*'),
  created_resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_resolved_bundle_digest AS BLOB)) = 64 AND instr(created_resolved_bundle_digest, char(0)) = 0 AND created_resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (created_by_actor_assertion_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, created_config_version, created_configuration_digest, created_resolved_bundle_digest) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES web_session_bindings(org_id, agent_id, session_id) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_017 = schemaObject(
  "table",
  "web_session_bindings",
  "web_session_bindings",
  `CREATE TABLE web_session_bindings (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_018 = schemaObject(
  "index",
  "web_session_bindings_conversation_agent_list",
  "web_session_bindings",
  `CREATE INDEX web_session_bindings_conversation_agent_list
ON web_session_bindings(
  org_id COLLATE BINARY ASC,
  application_id COLLATE BINARY ASC,
  installation_id COLLATE BINARY ASC,
  conversation_id COLLATE BINARY ASC,
  agent_id COLLATE BINARY ASC,
  session_id COLLATE BINARY ASC
)`,
);

const OBJECT_019 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_birth_exact",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_birth_exact
BEFORE INSERT ON web_registry_request_key_profiles
WHEN NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.created_by_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profile birth is not exact');
END`,
);

const OBJECT_020 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_no_replace",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_no_replace
BEFORE INSERT ON web_registry_request_key_profiles
WHEN EXISTS (
  SELECT 1 FROM web_registry_request_key_profiles AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles cannot be replaced');
END`,
);

const OBJECT_021 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_immutable",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_immutable
BEFORE UPDATE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are immutable');
END`,
);

const OBJECT_022 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_retained",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_retained
BEFORE DELETE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are retained');
END`,
);

const OBJECT_023 = schemaObject(
  "trigger",
  "web_registry_write_operations_birth_exact",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_birth_exact
BEFORE INSERT ON web_registry_write_operations
WHEN NEW.committed_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.committed_at_ms
    AND NEW.committed_at_ms < auth.expires_at_ms
    AND NEW.committed_at_ms < auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation birth is not exact');
END`,
);

const OBJECT_024 = schemaObject(
  "trigger",
  "web_registry_write_operations_complete_exact",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_complete_exact
BEFORE INSERT ON web_registry_write_operations
WHEN (
  (NEW.fact_kind = 'AGENT'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ORG_GRANT_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'AGENT_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONFIGURATION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND ((NEW.expected_agent_current_config_version IS NULL
          AND NEW.expected_agent_next_config_version = 1)
      OR (NEW.expected_agent_current_config_version IS NOT NULL
          AND NEW.expected_agent_current_config_version < 9223372036854775807
          AND NEW.expected_agent_next_config_version = NEW.expected_agent_current_config_version + 1))
    AND NEW.expected_agent_next_config_version IS NOT NULL
    AND NEW.expected_agent_row_version IS NOT NULL
    AND NEW.expected_agent_display_name IS NOT NULL
    AND NEW.expected_agent_status = 'ACTIVE'
    AND NEW.expected_agent_creator_actor_id IS NOT NULL
    AND NEW.expected_agent_creator_assertion_id IS NOT NULL
    AND NEW.expected_agent_creator_trace_id IS NOT NULL
    AND NEW.expected_agent_created_at_ms IS NOT NULL
    AND NEW.expected_agent_updated_at_ms IS NOT NULL
    AND NEW.config_version = NEW.expected_agent_next_config_version
    AND NEW.configuration_digest IS NOT NULL AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ASSET'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NOT NULL AND NEW.asset_kind IS NOT NULL AND NEW.asset_digest IS NOT NULL)
  OR (NEW.fact_kind = 'CONVERSATION_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IN ('ACTIVE','REVOKED')
    AND ((NEW.desired_status = 'ACTIVE'
          AND NEW.expected_revision IS NULL
          AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
          AND NEW.expected_revision < 9223372036854775807
          AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NOT NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'SESSION_BINDING'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NOT NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NOT NULL AND NEW.configuration_digest IS NOT NULL
    AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
) IS NOT TRUE
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation arm is not complete');
END`,
);

const OBJECT_025 = schemaObject(
  "trigger",
  "web_registry_write_operations_no_replace",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_no_replace
BEFORE INSERT ON web_registry_write_operations
WHEN EXISTS (
  SELECT 1 FROM web_registry_write_operations AS existing
  WHERE existing.operation_id COLLATE BINARY = NEW.operation_id COLLATE BINARY
     OR existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR (NEW.agent_fact_assertion_id IS NOT NULL AND existing.agent_fact_assertion_id COLLATE BINARY = NEW.agent_fact_assertion_id COLLATE BINARY)
     OR (NEW.org_grant_fact_operation_id IS NOT NULL AND existing.org_grant_fact_operation_id COLLATE BINARY = NEW.org_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.agent_grant_fact_operation_id IS NOT NULL AND existing.agent_grant_fact_operation_id COLLATE BINARY = NEW.agent_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.config_fact_assertion_id IS NOT NULL AND existing.config_fact_assertion_id COLLATE BINARY = NEW.config_fact_assertion_id COLLATE BINARY)
     OR (NEW.asset_fact_assertion_id IS NOT NULL AND existing.asset_fact_assertion_id COLLATE BINARY = NEW.asset_fact_assertion_id COLLATE BINARY)
     OR (NEW.conversation_fact_operation_id IS NOT NULL AND existing.conversation_fact_operation_id COLLATE BINARY = NEW.conversation_fact_operation_id COLLATE BINARY)
     OR (NEW.conversation_agent_fact_operation_id IS NOT NULL AND existing.conversation_agent_fact_operation_id COLLATE BINARY = NEW.conversation_agent_fact_operation_id COLLATE BINARY)
     OR (NEW.interaction_grant_fact_operation_id IS NOT NULL AND existing.interaction_grant_fact_operation_id COLLATE BINARY = NEW.interaction_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.session_binding_fact_operation_id IS NOT NULL AND existing.session_binding_fact_operation_id COLLATE BINARY = NEW.session_binding_fact_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations cannot be replaced');
END`,
);

const OBJECT_026 = schemaObject(
  "trigger",
  "web_registry_write_operations_immutable",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_immutable
BEFORE UPDATE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are immutable');
END`,
);

const OBJECT_027 = schemaObject(
  "trigger",
  "web_registry_write_operations_retained",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_retained
BEFORE DELETE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are retained');
END`,
);

const OBJECT_028 = schemaObject(
  "trigger",
  "platform_actor_assertions_birth_exact",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_birth_exact
BEFORE INSERT ON platform_actor_assertions
WHEN (NEW.write_operation_id IS NULL
  AND NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER))
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.created_at_ms
    AND NEW.created_at_ms < auth.expires_at_ms
    AND NEW.created_at_ms < auth.provider_expires_at_ms
    AND NEW.expires_at_ms <= auth.expires_at_ms
    AND NEW.expires_at_ms <= auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    AND (
      (NEW.application_id IS NULL AND NEW.installation_id IS NULL)
      OR (auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY)
    )
    AND (
      NEW.matched_subject_kind = 'ACTOR'
      OR EXISTS (
        SELECT 1 FROM web_auth_session_subjects AS subject
        WHERE subject.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
          AND subject.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
          AND subject.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
          AND subject.auth_session_id COLLATE BINARY = auth.auth_session_id COLLATE BINARY
          AND subject.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
          AND subject.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
          AND NEW.matched_subject_issuer COLLATE BINARY = auth.issuer COLLATE BINARY
      )
    )
)
OR NOT (
  (NEW.authorization_plane = 'ORG_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_org_admin_action_grants AS selector
    JOIN platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'AGENT_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_agent_admin_action_grants AS selector
    JOIN platform_agent_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'INTERACTION' AND EXISTS (
    SELECT 1
    FROM web_interaction_action_grants AS selector
    JOIN web_interaction_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
      AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
      AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
)
OR (NEW.conversation_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND conversation.current_revision = NEW.conversation_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.conversation_agent_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND membership.current_revision = NEW.conversation_agent_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.interaction_grant_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_interaction_action_grants AS grant_selector
  JOIN web_interaction_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = grant_selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = grant_selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = grant_selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = grant_selector.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = grant_selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = grant_selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = grant_selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = grant_selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = grant_selector.subject_id COLLATE BINARY
   AND revision.revision = grant_selector.current_revision
  WHERE grant_selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND grant_selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND grant_selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND grant_selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND grant_selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND grant_selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND grant_selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
    AND grant_selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
    AND grant_selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
    AND grant_selector.current_revision = NEW.interaction_grant_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertion birth is not exact');
END`,
);

const OBJECT_029 = schemaObject(
  "trigger",
  "platform_actor_assertions_actor_fact_close_exact",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_actor_fact_close_exact
BEFORE INSERT ON platform_actor_assertions
WHEN NEW.write_operation_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN web_auth_sessions AS auth
    ON auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    AND operation.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
    AND operation.authorizing_action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
    AND operation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND operation.expected_revision IS NEW.expected_target_revision
    AND operation.expected_agent_row_version IS NEW.expected_agent_row_version
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.expires_at_ms = NEW.expires_at_ms
    AND operation.committed_at_ms = NEW.created_at_ms
    AND ((NEW.application_id IS NULL AND NEW.installation_id IS NULL AND NEW.conversation_id IS NULL)
      OR (operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
          AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY))
    AND (
      (operation.fact_kind = 'AGENT' AND NEW.action = 'AGENT_CREATE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION' AND NEW.action = 'ORG_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION' AND NEW.action = 'AGENT_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONFIGURATION' AND NEW.action = 'CONFIG_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ASSET' AND NEW.action = 'ASSET_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_REVISION' AND NEW.action = 'CONVERSATION_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'SESSION_BINDING' AND NEW.action = 'SESSION_CREATE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NOT NULL)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor-fact assertion closure is not exact');
END`,
);

const OBJECT_030 = schemaObject(
  "trigger",
  "platform_actor_assertions_no_replace",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_no_replace
BEFORE INSERT ON platform_actor_assertions
WHEN EXISTS (
  SELECT 1 FROM platform_actor_assertions AS existing
  WHERE existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions cannot be replaced');
END`,
);

const OBJECT_031 = schemaObject(
  "trigger",
  "platform_actor_assertions_immutable",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_immutable
BEFORE UPDATE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are immutable');
END`,
);

const OBJECT_032 = schemaObject(
  "trigger",
  "platform_actor_assertions_retained",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_retained
BEFORE DELETE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are retained');
END`,
);

const OBJECT_033 = schemaObject(
  "trigger",
  "platform_actor_audit_events_birth_exact",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_birth_exact
BEFORE INSERT ON platform_actor_audit_events
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.executor_service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND assertion.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND (
      (operation.fact_kind = 'AGENT'
        AND NEW.audit_action = 'AGENT_CREATED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION'
        AND NEW.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION'
        AND NEW.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONFIGURATION'
        AND NEW.audit_action = 'CONFIG_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
      OR (operation.fact_kind = 'ASSET'
        AND NEW.audit_action = 'ASSET_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.asset_version_id COLLATE BINARY = operation.asset_version_id COLLATE BINARY
        AND NEW.asset_kind COLLATE BINARY = operation.asset_kind COLLATE BINARY
        AND NEW.asset_digest COLLATE BINARY = operation.asset_digest COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_REVISION'
        AND NEW.audit_action = 'CONVERSATION_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
        AND NEW.audit_action = 'CONVERSATION_AGENT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION'
        AND NEW.audit_action = 'INTERACTION_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_interaction_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'SESSION_BINDING'
        AND NEW.audit_action = 'SESSION_CREATED'
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit birth is not exact');
END`,
);

const OBJECT_034 = schemaObject(
  "trigger",
  "platform_actor_audit_events_no_replace",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_no_replace
BEFORE INSERT ON platform_actor_audit_events
WHEN EXISTS (
  SELECT 1 FROM platform_actor_audit_events AS existing
  WHERE existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR existing.actor_assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
     OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events cannot be replaced');
END`,
);

const OBJECT_035 = schemaObject(
  "trigger",
  "platform_actor_audit_events_immutable",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_immutable
BEFORE UPDATE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are immutable');
END`,
);

const OBJECT_036 = schemaObject(
  "trigger",
  "platform_actor_audit_events_retained",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_retained
BEFORE DELETE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are retained');
END`,
);

const OBJECT_037 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_birth_exact",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_birth_exact
BEFORE INSERT ON platform_org_admin_action_grants
WHEN NEW.current_revision <> 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector birth is not revision one');
END`,
);

const OBJECT_038 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_select_revision_exact",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_org_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector revision is not exact');
END`,
);

const OBJECT_039 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_no_replace",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_no_replace
BEFORE INSERT ON platform_org_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors cannot be replaced');
END`,
);

const OBJECT_040 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_retained",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_retained
BEFORE DELETE ON platform_org_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors are retained');
END`,
);

const OBJECT_041 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_birth_exact",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM platform_agents AS agent
  WHERE agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector birth is not exact');
END`,
);

const OBJECT_042 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_select_revision_exact",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_agent_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector revision is not exact');
END`,
);

const OBJECT_043 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_no_replace",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_no_replace
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors cannot be replaced');
END`,
);

const OBJECT_044 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_retained",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_retained
BEFORE DELETE ON platform_agent_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors are retained');
END`,
);

const OBJECT_045 = schemaObject(
  "trigger",
  "web_conversations_birth_exact",
  "web_conversations",
  `CREATE TRIGGER web_conversations_birth_exact
BEFORE INSERT ON web_conversations
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector birth is not exact');
END`,
);

const OBJECT_046 = schemaObject(
  "trigger",
  "web_conversations_select_revision_exact",
  "web_conversations",
  `CREATE TRIGGER web_conversations_select_revision_exact
BEFORE UPDATE ON web_conversations
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector revision is not exact');
END`,
);

const OBJECT_047 = schemaObject(
  "trigger",
  "web_conversations_no_replace",
  "web_conversations",
  `CREATE TRIGGER web_conversations_no_replace
BEFORE INSERT ON web_conversations
WHEN EXISTS (
  SELECT 1 FROM web_conversations AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors cannot be replaced');
END`,
);

const OBJECT_048 = schemaObject(
  "trigger",
  "web_conversations_retained",
  "web_conversations",
  `CREATE TRIGGER web_conversations_retained
BEFORE DELETE ON web_conversations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors are retained');
END`,
);

const OBJECT_049 = schemaObject(
  "trigger",
  "web_conversation_agents_birth_exact",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_birth_exact
BEFORE INSERT ON web_conversation_agents
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  JOIN platform_agents AS agent
    ON agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector birth is not exact');
END`,
);

const OBJECT_050 = schemaObject(
  "trigger",
  "web_conversation_agents_select_revision_exact",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_select_revision_exact
BEFORE UPDATE ON web_conversation_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector revision is not exact');
END`,
);

const OBJECT_051 = schemaObject(
  "trigger",
  "web_conversation_agents_no_replace",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_no_replace
BEFORE INSERT ON web_conversation_agents
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agents AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors cannot be replaced');
END`,
);

const OBJECT_052 = schemaObject(
  "trigger",
  "web_conversation_agents_retained",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_retained
BEFORE DELETE ON web_conversation_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors are retained');
END`,
);

const OBJECT_053 = schemaObject(
  "trigger",
  "web_interaction_action_grants_birth_exact",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_birth_exact
BEFORE INSERT ON web_interaction_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector birth is not exact');
END`,
);

const OBJECT_054 = schemaObject(
  "trigger",
  "web_interaction_action_grants_select_revision_exact",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_select_revision_exact
BEFORE UPDATE ON web_interaction_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector revision is not exact');
END`,
);

const OBJECT_055 = schemaObject(
  "trigger",
  "web_interaction_action_grants_no_replace",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_no_replace
BEFORE INSERT ON web_interaction_action_grants
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors cannot be replaced');
END`,
);

const OBJECT_056 = schemaObject(
  "trigger",
  "web_interaction_action_grants_retained",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_retained
BEFORE DELETE ON web_interaction_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors are retained');
END`,
);

const OBJECT_057 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_birth_exact",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT (
  (NEW.seeded_by_service_principal_id IS NOT NULL
    AND NEW.revision = 1 AND NEW.status = 'ACTIVE'
    AND EXISTS (SELECT 1 FROM platform_service_principals AS service WHERE service.service_principal_id COLLATE BINARY = NEW.seeded_by_service_principal_id COLLATE BINARY))
  OR (NEW.seeded_by_service_principal_id IS NULL
    AND EXISTS (
      SELECT 1
      FROM web_registry_write_operations AS operation
      JOIN platform_actor_assertions AS assertion
        ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
      JOIN platform_actor_audit_events AS audit
        ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
      WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND operation.fact_kind = 'ORG_GRANT_REVISION'
        AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
        AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND operation.resulting_revision = NEW.revision
        AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
        AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
        AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
        AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
        AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
        AND operation.committed_at_ms = NEW.changed_at_ms
        AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND assertion.action = 'ORG_ADMIN_GRANT_MANAGE'
        AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND audit.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND audit.fact_revision = NEW.revision
    )
    AND (NEW.revision = 1 OR EXISTS (
      SELECT 1 FROM platform_org_admin_action_grant_revisions AS prior
      WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
        AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND prior.revision = NEW.revision - 1
        AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
    )))
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revision birth is not exact');
END`,
);

const OBJECT_058 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_no_replace",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
    OR (NEW.changed_by_actor_assertion_id IS NOT NULL AND existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY)
    OR (NEW.changed_by_audit_event_id IS NOT NULL AND existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions cannot be replaced');
END`,
);

const OBJECT_059 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_immutable",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are immutable');
END`,
);

const OBJECT_060 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_retained",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are retained');
END`,
);

const OBJECT_061 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_birth_exact",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_ADMIN_GRANT_MANAGE'
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revision birth is not exact');
END`,
);

const OBJECT_062 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_no_replace",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions cannot be replaced');
END`,
);

const OBJECT_063 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_immutable",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are immutable');
END`,
);

const OBJECT_064 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_retained",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are retained');
END`,
);

const OBJECT_065 = schemaObject(
  "trigger",
  "web_conversation_revisions_birth_exact",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_birth_exact
BEFORE INSERT ON web_conversation_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversations AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'CONVERSATION_MANAGE'
    AND audit.audit_action = 'CONVERSATION_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revision birth is not exact');
END`,
);

const OBJECT_066 = schemaObject(
  "trigger",
  "web_conversation_revisions_no_replace",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_no_replace
BEFORE INSERT ON web_conversation_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions cannot be replaced');
END`,
);

const OBJECT_067 = schemaObject(
  "trigger",
  "web_conversation_revisions_immutable",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_immutable
BEFORE UPDATE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are immutable');
END`,
);

const OBJECT_068 = schemaObject(
  "trigger",
  "web_conversation_revisions_retained",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_retained
BEFORE DELETE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are retained');
END`,
);

const OBJECT_069 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_birth_exact",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_birth_exact
BEFORE INSERT ON web_conversation_agent_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversation_agents AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'CONVERSATION_AGENT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revision birth is not exact');
END`,
);

const OBJECT_070 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_no_replace",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_no_replace
BEFORE INSERT ON web_conversation_agent_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions cannot be replaced');
END`,
);

const OBJECT_071 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_immutable",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_immutable
BEFORE UPDATE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are immutable');
END`,
);

const OBJECT_072 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_retained",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_retained
BEFORE DELETE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are retained');
END`,
);

const OBJECT_073 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_birth_exact",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_birth_exact
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_interaction_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'INTERACTION_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revision birth is not exact');
END`,
);

const OBJECT_074 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_no_replace",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_no_replace
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions cannot be replaced');
END`,
);

const OBJECT_075 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_immutable",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_immutable
BEFORE UPDATE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are immutable');
END`,
);

const OBJECT_076 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_retained",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_retained
BEFORE DELETE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are retained');
END`,
);

const OBJECT_077 = schemaObject(
  "trigger",
  "platform_agents_birth_exact",
  "platform_agents",
  `CREATE TRIGGER platform_agents_birth_exact
BEFORE INSERT ON platform_agents
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT'
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = audit.audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.application_id IS NULL
    AND assertion.installation_id IS NULL
    AND assertion.conversation_id IS NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND audit.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_CREATED'
    AND audit.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND audit.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND audit.created_at_ms = NEW.created_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent birth is not exact');
END`,
);

const OBJECT_078 = schemaObject(
  "trigger",
  "platform_agents_update_exact",
  "platform_agents",
  `CREATE TRIGGER platform_agents_update_exact
BEFORE UPDATE ON platform_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.display_name COLLATE BINARY IS NOT OLD.display_name COLLATE BINARY
OR NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
OR NEW.created_by_actor_id COLLATE BINARY IS NOT OLD.created_by_actor_id COLLATE BINARY
OR NEW.created_by_actor_assertion_id COLLATE BINARY IS NOT OLD.created_by_actor_assertion_id COLLATE BINARY
OR NEW.created_by_write_operation_id COLLATE BINARY IS NOT OLD.created_by_write_operation_id COLLATE BINARY
OR NEW.created_trace_id COLLATE BINARY IS NOT OLD.created_trace_id COLLATE BINARY
OR NEW.created_at_ms IS NOT OLD.created_at_ms
OR OLD.next_config_version = 9223372036854775807
OR OLD.row_version = 9223372036854775807
OR NEW.current_config_version IS NOT OLD.next_config_version
OR NEW.next_config_version <> OLD.next_config_version + 1
OR NEW.row_version <> OLD.row_version + 1
OR NEW.updated_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM platform_agent_config_versions AS configuration
  WHERE configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND configuration.config_version = NEW.current_config_version
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent update is not the exact configuration CAS');
END`,
);

const OBJECT_079 = schemaObject(
  "trigger",
  "platform_agents_no_replace",
  "platform_agents",
  `CREATE TRIGGER platform_agents_no_replace
BEFORE INSERT ON platform_agents
WHEN EXISTS (
  SELECT 1 FROM platform_agents AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    OR existing.created_by_write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents cannot be replaced');
END`,
);

const OBJECT_080 = schemaObject(
  "trigger",
  "platform_agents_retained",
  "platform_agents",
  `CREATE TRIGGER platform_agents_retained
BEFORE DELETE ON platform_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents are retained');
END`,
);

const OBJECT_081 = schemaObject(
  "trigger",
  "platform_sessions_birth_exact",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_birth_exact
BEFORE INSERT ON platform_sessions
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_agent_config_versions AS configuration
    ON configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
   AND configuration.config_version = NEW.created_config_version
  WHERE operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.config_version = NEW.created_config_version
    AND operation.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND operation.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND configuration.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND configuration.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session birth is not exact');
END`,
);

const OBJECT_082 = schemaObject(
  "trigger",
  "platform_sessions_update_exact",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_update_exact
BEFORE UPDATE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are immutable in the birth-only slice');
END`,
);

const OBJECT_083 = schemaObject(
  "trigger",
  "platform_sessions_no_replace",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_no_replace
BEFORE INSERT ON platform_sessions
WHEN EXISTS (
  SELECT 1 FROM platform_sessions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions cannot be replaced');
END`,
);

const OBJECT_084 = schemaObject(
  "trigger",
  "platform_sessions_retained",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_retained
BEFORE DELETE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are retained');
END`,
);

const OBJECT_085 = schemaObject(
  "trigger",
  "web_session_bindings_birth_exact",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_birth_exact
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM platform_sessions AS session
  JOIN web_conversation_revisions AS conversation_revision
    ON conversation_revision.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND conversation_revision.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND conversation_revision.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND conversation_revision.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
  JOIN web_conversations AS conversation
    ON conversation.org_id COLLATE BINARY = conversation_revision.org_id COLLATE BINARY
   AND conversation.application_id COLLATE BINARY = conversation_revision.application_id COLLATE BINARY
   AND conversation.installation_id COLLATE BINARY = conversation_revision.installation_id COLLATE BINARY
   AND conversation.conversation_id COLLATE BINARY = conversation_revision.conversation_id COLLATE BINARY
   AND conversation.current_revision = conversation_revision.revision
  JOIN web_conversation_agents AS membership
    ON membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
   AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  JOIN web_conversation_agent_revisions AS membership_revision
    ON membership_revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND membership_revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND membership_revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND membership_revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND membership_revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND membership_revision.revision = membership.current_revision
  WHERE session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND conversation_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND membership_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session binding birth is not exact');
END`,
);

const OBJECT_086 = schemaObject(
  "trigger",
  "web_session_bindings_no_replace",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_no_replace
BEFORE INSERT ON web_session_bindings
WHEN EXISTS (
  SELECT 1 FROM web_session_bindings AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings cannot be replaced');
END`,
);

const OBJECT_087 = schemaObject(
  "trigger",
  "web_session_bindings_immutable",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_immutable
BEFORE UPDATE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are immutable');
END`,
);

const OBJECT_088 = schemaObject(
  "trigger",
  "web_session_bindings_retained",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_retained
BEFORE DELETE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are retained');
END`,
);

const OBJECT_089 = schemaObject(
  "trigger",
  "web_session_bindings_session_authority_complete",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_session_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
  JOIN platform_sessions AS session
    ON session.created_by_actor_assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND assertion.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND assertion.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'SESSION_CREATED'
    AND audit.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND audit.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND audit.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.created_by_actor_id COLLATE BINARY = assertion.actor_id COLLATE BINARY
    AND session.created_trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
    AND session.created_at_ms = operation.committed_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session authority graph is incomplete');
END`,
);

export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS = Object.freeze([
  OBJECT_001,
  OBJECT_002,
  OBJECT_003,
  OBJECT_004,
  OBJECT_005,
  OBJECT_006,
  OBJECT_007,
  OBJECT_008,
  OBJECT_009,
  OBJECT_010,
  OBJECT_011,
  OBJECT_012,
  OBJECT_013,
  OBJECT_014,
  OBJECT_015,
  OBJECT_016,
  OBJECT_017,
  OBJECT_018,
  OBJECT_019,
  OBJECT_020,
  OBJECT_021,
  OBJECT_022,
  OBJECT_023,
  OBJECT_024,
  OBJECT_025,
  OBJECT_026,
  OBJECT_027,
  OBJECT_028,
  OBJECT_029,
  OBJECT_030,
  OBJECT_031,
  OBJECT_032,
  OBJECT_033,
  OBJECT_034,
  OBJECT_035,
  OBJECT_036,
  OBJECT_037,
  OBJECT_038,
  OBJECT_039,
  OBJECT_040,
  OBJECT_041,
  OBJECT_042,
  OBJECT_043,
  OBJECT_044,
  OBJECT_045,
  OBJECT_046,
  OBJECT_047,
  OBJECT_048,
  OBJECT_049,
  OBJECT_050,
  OBJECT_051,
  OBJECT_052,
  OBJECT_053,
  OBJECT_054,
  OBJECT_055,
  OBJECT_056,
  OBJECT_057,
  OBJECT_058,
  OBJECT_059,
  OBJECT_060,
  OBJECT_061,
  OBJECT_062,
  OBJECT_063,
  OBJECT_064,
  OBJECT_065,
  OBJECT_066,
  OBJECT_067,
  OBJECT_068,
  OBJECT_069,
  OBJECT_070,
  OBJECT_071,
  OBJECT_072,
  OBJECT_073,
  OBJECT_074,
  OBJECT_075,
  OBJECT_076,
  OBJECT_077,
  OBJECT_078,
  OBJECT_079,
  OBJECT_080,
  OBJECT_081,
  OBJECT_082,
  OBJECT_083,
  OBJECT_084,
  OBJECT_085,
  OBJECT_086,
  OBJECT_087,
  OBJECT_088,
  OBJECT_089,
]) satisfies RegistryAdminPolicyV12ObjectInventory;

if (REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.length !== 89) {
  throw new Error("Registry/Admin policy schema inventory must contain 89 objects");
}

export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-admin-policy-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class RegistryAdminPolicyV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryAdminPolicyV12SchemaError";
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
    throw new RegistryAdminPolicyV12SchemaError(
      "Registry/Admin sqlite_schema row has a non-TEXT projection",
    );
  }
}

function schemaScopeQuery(
  schemaTable: "sqlite_schema" | "sqlite_temp_schema",
): { readonly sql: string; readonly bindings: readonly string[] } {
  const names = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const placeholders = names.map(() => "?").join(", ");
  return Object.freeze({
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders})
    OR tbl_name COLLATE NOCASE IN (${placeholders})
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: Object.freeze([...names, ...names]),
  });
}

type QuoteState = "NORMAL" | "SINGLE" | "DOUBLE" | "BACKTICK" | "BRACKET";

const ASSERTION_TABLE_PREFIX =
  "CREATE TABLE platform_actor_assertions (";
const ASSERTION_TABLE_SUFFIX = ") STRICT, WITHOUT ROWID";

function isTableWhitespace(character: string | undefined): boolean {
  return (
    character === "\t" ||
    character === "\n" ||
    character === "\r" ||
    character === " "
  );
}

function countRawOccurrences(value: string, needle: string): number {
  let count = 0;
  let offset = 0;
  while (offset <= value.length - needle.length) {
    const found = value.indexOf(needle, offset);
    if (found === -1) break;
    count += 1;
    offset = found + needle.length;
  }
  return count;
}

function captureBalancedCheckPredicate(
  sql: string,
  predicateStart: number,
  elementEnd: number,
  name: string,
): { readonly predicate: string; readonly close: number } {
  let state: QuoteState = "NORMAL";
  let depth = 1;
  for (let index = predicateStart; index < elementEnd; index += 1) {
    const character = sql[index];
    const next = sql[index + 1];
    if (state === "NORMAL") {
      if (
        (character === "-" && next === "-") ||
        (character === "/" && next === "*")
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} source contains a comment`,
        );
      }
      if (character === "'") state = "SINGLE";
      else if (character === "\"") state = "DOUBLE";
      else if (character === "`") state = "BACKTICK";
      else if (character === "[") state = "BRACKET";
      else if (character === "(") depth += 1;
      else if (character === ")") {
        depth -= 1;
        if (depth === 0) {
          return Object.freeze({
            predicate: sql.slice(predicateStart, index),
            close: index,
          });
        }
      }
      continue;
    }
    if (state === "BRACKET") {
      if (character === "]") {
        if (next === "]") {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} source contains doubled bracket close`,
          );
        }
        state = "NORMAL";
      }
      continue;
    }
    const terminal =
      state === "SINGLE" ? "'" : state === "DOUBLE" ? "\"" : "`";
    if (character === terminal) {
      if (next === terminal) index += 1;
      else state = "NORMAL";
    }
  }
  throw new RegistryAdminPolicyV12SchemaError(
    `named CHECK ${name} has an unclosed predicate`,
  );
}

function captureNamedCheckPredicate(sql: string, name: string): string {
  if (sql.includes("\0")) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} contains a forbidden NUL byte`,
    );
  }
  if (!sql.startsWith(ASSERTION_TABLE_PREFIX)) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} table prefix is not exact`,
    );
  }
  const needle = `CONSTRAINT ${name} CHECK (`;
  if (
    countRawOccurrences(sql, name) !== 1 ||
    countRawOccurrences(sql, needle) !== 1
  ) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} occurrence count is not exact`,
    );
  }

  let state: QuoteState = "NORMAL";
  let depth = 1;
  let elementStart = ASSERTION_TABLE_PREFIX.length;
  let predicate: string | undefined;
  let bodyClosed = false;

  const closeElement = (elementEnd: number): void => {
    let contentStart = elementStart;
    while (isTableWhitespace(sql[contentStart])) contentStart += 1;
    let contentEnd = elementEnd;
    while (
      contentEnd > contentStart &&
      isTableWhitespace(sql[contentEnd - 1])
    ) {
      contentEnd -= 1;
    }
    if (contentStart === contentEnd) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} table contains an empty element`,
      );
    }
    if (!sql.startsWith(needle, contentStart)) return;
    if (predicate !== undefined) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} occurs more than once`,
      );
    }
    const captured = captureBalancedCheckPredicate(
      sql,
      contentStart + needle.length,
      contentEnd,
      name,
    );
    if (captured.predicate.length === 0) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} predicate is empty`,
      );
    }
    for (let index = captured.close + 1; index < contentEnd; index += 1) {
      if (!isTableWhitespace(sql[index])) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} has a trailing element token`,
        );
      }
    }
    predicate = captured.predicate;
  };

  for (
    let index = ASSERTION_TABLE_PREFIX.length;
    index < sql.length;
    index += 1
  ) {
    const character = sql[index];
    const next = sql[index + 1];
    if (state === "NORMAL") {
      if (
        (character === "-" && next === "-") ||
        (character === "/" && next === "*")
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} source contains a comment`,
        );
      }
      if (character === "'") state = "SINGLE";
      else if (character === "\"") state = "DOUBLE";
      else if (character === "`") state = "BACKTICK";
      else if (character === "[") state = "BRACKET";
      else if (character === "(") depth += 1;
      else if (character === ")") {
        depth -= 1;
        if (depth < 0) {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} table body has negative depth`,
          );
        }
        if (depth === 0) {
          closeElement(index);
          if (sql.slice(index) !== ASSERTION_TABLE_SUFFIX) {
            throw new RegistryAdminPolicyV12SchemaError(
              `named CHECK ${name} table suffix or EOF is not exact`,
            );
          }
          bodyClosed = true;
          break;
        }
      } else if (character === "," && depth === 1) {
        closeElement(index);
        elementStart = index + 1;
      }
      continue;
    }
    if (state === "BRACKET") {
      if (character === "]") {
        if (next === "]") {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} source contains doubled bracket close`,
          );
        }
        state = "NORMAL";
      }
      continue;
    }
    const terminal =
      state === "SINGLE" ? "'" : state === "DOUBLE" ? "\"" : "`";
    if (character === terminal) {
      if (next === terminal) index += 1;
      else state = "NORMAL";
    }
  }
  if (!bodyClosed || state !== "NORMAL" || predicate === undefined) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} table body is malformed or missing`,
    );
  }
  return predicate;
}

const ASSERTION_TABLE = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.find(
  (object) => object.name === "platform_actor_assertions",
);
if (ASSERTION_TABLE === undefined) {
  throw new Error("platform_actor_assertions is absent from the R manifest");
}
const ACTION_SCOPE_CHECK =
  "platform_actor_assertions_action_target_scope_matrix";
const REVISION_SCOPE_CHECK =
  "platform_actor_assertions_retained_policy_revision_matrix";
const EXPECTED_ACTION_SCOPE_PREDICATE = captureNamedCheckPredicate(
  ASSERTION_TABLE.sql,
  ACTION_SCOPE_CHECK,
);
const EXPECTED_REVISION_SCOPE_PREDICATE = captureNamedCheckPredicate(
  ASSERTION_TABLE.sql,
  REVISION_SCOPE_CHECK,
);

/** Assert only this fragment's exact installation-phase bytes. */
export function assertRegistryAdminPolicyV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new RegistryAdminPolicyV12SchemaError(
      "main schema shadows the database-list authority",
    );
  }
  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(
    tempQuery.sql,
    tempQuery.bindings,
  );
  if (temporary.length !== 0) {
    throw new RegistryAdminPolicyV12SchemaError(
      "TEMP schema shadows Registry/Admin policy ownership",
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
    throw new RegistryAdminPolicyV12SchemaError(
      "Registry/Admin policy requires exactly main and temp schemas",
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const rows = read.queryAll<SqliteSchemaRow>(
    mainQuery.sql,
    mainQuery.bindings,
  );
  const expectedByFoldedName = new Map(
    REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map((object) => [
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
      throw new RegistryAdminPolicyV12SchemaError(
        `unexpected or duplicate Registry/Admin object ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryAdminPolicyV12SchemaError(
        `Registry/Admin object differs from the manifest: ${expected.name}`,
      );
    }
    if (expected.name === "platform_actor_assertions") {
      if (
        captureNamedCheckPredicate(row.sql, ACTION_SCOPE_CHECK) !==
          EXPECTED_ACTION_SCOPE_PREDICATE ||
        captureNamedCheckPredicate(row.sql, REVISION_SCOPE_CHECK) !==
          EXPECTED_REVISION_SCOPE_PREDICATE
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          "platform_actor_assertions named CHECK bytes differ",
        );
      }
    }
  }
  const missing = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length !== 0) {
    throw new RegistryAdminPolicyV12SchemaError(
      `missing Registry/Admin objects: ${missing.join(", ")}`,
    );
  }
}

export const REGISTRY_ACTOR_FACT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_MANAGE",
  "AGENT_CREATE",
  "ASSET_PUBLISH",
  "CONFIG_PUBLISH",
  "CONVERSATION_MANAGE",
  "INTERACTION_POLICY_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "SESSION_CREATE",
] as const);

export type RegistryActorFactActionV12 =
  (typeof REGISTRY_ACTOR_FACT_ACTIONS_V12)[number];

export const REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12 = Object.freeze([
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
] as const);

export type RegistryConsumableAssertionActionV12 =
  (typeof REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12)[number];

export type RegistryAssertionActionV12 =
  | RegistryActorFactActionV12
  | RegistryConsumableAssertionActionV12;

export const REGISTRY_ACTOR_FACT_KINDS_V12 = Object.freeze([
  "AGENT",
  "AGENT_GRANT_REVISION",
  "ASSET",
  "CONFIGURATION",
  "CONVERSATION_AGENT_REVISION",
  "CONVERSATION_REVISION",
  "INTERACTION_GRANT_REVISION",
  "ORG_GRANT_REVISION",
  "SESSION_BINDING",
] as const);

export type RegistryActorFactKindV12 =
  (typeof REGISTRY_ACTOR_FACT_KINDS_V12)[number];

export const REGISTRY_ACTOR_AUDIT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_CHANGED",
  "AGENT_CREATED",
  "ASSET_PUBLISHED",
  "CONFIG_PUBLISHED",
  "CONVERSATION_AGENT_CHANGED",
  "CONVERSATION_CHANGED",
  "INTERACTION_GRANT_CHANGED",
  "ORG_ADMIN_GRANT_CHANGED",
  "SESSION_CREATED",
] as const);

export type RegistryActorAuditActionV12 =
  (typeof REGISTRY_ACTOR_AUDIT_ACTIONS_V12)[number];

export const REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12 =
  "2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046";

