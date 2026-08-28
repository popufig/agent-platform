/**
 * Markerless Registry-v7 core schema publication fragment.
 *
 * This is deliberately only the Registry-owned schema graph. The global
 * publication catalog, component markers, final authority seam, seed writes,
 * and production initializer remain owned by later publication slices.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  bareSha256CheckSql,
  boundedJsonSqliteTextBytesCheckSql,
  boundedSqliteTextBytesCheckSql,
  nullableBoundedSqliteTextBytesCheckSql,
  registryV7PlatformIdCheckSql,
} from "./registry-v7-schema-primitives.ts";

export interface RegistryV7CoreSchemaObject {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export const REGISTRY_V7_CORE_LIMITS = Object.freeze({
  identityBytes: 1_024,
  displayNameBytes: 256,
  sessionTitleBytes: 512,
  jsonBytes: 1_048_576,
  skillFiles: 1_024,
  skillFileBytes: 1_048_576,
  skillTotalBytes: 16_777_216,
  skillPathBytes: 1_024,
  configurationAssetRefsPerKind: 128,
});

const B = (column: string, max: number = REGISTRY_V7_CORE_LIMITS.identityBytes): string =>
  boundedSqliteTextBytesCheckSql(column, 1, max);
const NB = (column: string, max: number = REGISTRY_V7_CORE_LIMITS.identityBytes): string =>
  nullableBoundedSqliteTextBytesCheckSql(column, 1, max);
const J = (column: string): string =>
  boundedJsonSqliteTextBytesCheckSql(column, 1, REGISTRY_V7_CORE_LIMITS.jsonBytes);
const ID = (
  column: string,
  domain: Parameters<typeof registryV7PlatformIdCheckSql>[1],
): string => registryV7PlatformIdCheckSql(column, domain);

function schemaObject(
  type: RegistryV7CoreSchemaObject["type"],
  name: string,
  table: string,
  sql: string,
): RegistryV7CoreSchemaObject {
  return Object.freeze({ type, name, table, sql });
}

const TABLE_OBJECTS: readonly RegistryV7CoreSchemaObject[] = Object.freeze([
  schemaObject("table", "platform_registry_settings", "platform_registry_settings", `CREATE TABLE platform_registry_settings (
  setting_key TEXT NOT NULL PRIMARY KEY CHECK (
    setting_key IN ('identity_subject_key_verifier', 'administration_secret_verifier')
    AND instr(setting_key, char(0)) = 0
  ),
  setting_value TEXT NOT NULL CHECK ${bareSha256CheckSql("setting_value")}
) STRICT`),

  schemaObject("table", "platform_agents", "platform_agents", `CREATE TABLE platform_agents (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL CHECK ${ID("agent_id", "agent")},
  display_name TEXT NOT NULL CHECK ${B("display_name", REGISTRY_V7_CORE_LIMITS.displayNameBytes)},
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'ARCHIVED')),
  current_config_version INTEGER CHECK (current_config_version IS NULL OR current_config_version > 0),
  next_config_version INTEGER NOT NULL CHECK (next_config_version > 0),
  row_version INTEGER NOT NULL CHECK (row_version > 0),
  created_by_actor_id TEXT NOT NULL CHECK ${ID("created_by_actor_id", "actor")},
  created_by_actor_assertion_id TEXT NOT NULL CHECK ${ID("created_by_actor_assertion_id", "assertion")},
  created_trace_id TEXT NOT NULL CHECK ${ID("created_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, agent_id),
  UNIQUE (created_by_actor_assertion_id),
  FOREIGN KEY (org_id, agent_id, current_config_version)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version),
  FOREIGN KEY (created_by_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED
) STRICT`),

  schemaObject("table", "platform_agent_config_versions", "platform_agent_config_versions", `CREATE TABLE platform_agent_config_versions (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL CHECK ${ID("agent_id", "agent")},
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  schema_version INTEGER NOT NULL CHECK (schema_version = 1),
  configuration_digest TEXT NOT NULL CHECK ${bareSha256CheckSql("configuration_digest")},
  configuration_json TEXT NOT NULL CHECK ${J("configuration_json")},
  created_by_actor_id TEXT NOT NULL CHECK ${ID("created_by_actor_id", "actor")},
  created_by_actor_assertion_id TEXT NOT NULL CHECK ${ID("created_by_actor_assertion_id", "assertion")},
  created_trace_id TEXT NOT NULL CHECK ${ID("created_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, agent_id, config_version),
  UNIQUE (created_by_actor_assertion_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (created_by_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED
) STRICT`),

  schemaObject("table", "platform_agent_asset_versions", "platform_agent_asset_versions", `CREATE TABLE platform_agent_asset_versions (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL CHECK ${ID("agent_id", "agent")},
  asset_version_id TEXT NOT NULL UNIQUE,
  asset_kind TEXT NOT NULL CHECK (asset_kind IN ('TOOL_MANIFEST', 'SKILL')),
  asset_digest TEXT NOT NULL CHECK ${bareSha256CheckSql("asset_digest")},
  file_count INTEGER NOT NULL,
  byte_size INTEGER NOT NULL,
  created_by_service_id TEXT NOT NULL CHECK ${B("created_by_service_id")},
  created_trace_id TEXT NOT NULL CHECK ${ID("created_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, agent_id, asset_version_id),
  UNIQUE (org_id, agent_id, asset_version_id, asset_kind),
  UNIQUE (org_id, agent_id, asset_version_id, asset_kind, asset_digest),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  CHECK (
    (asset_kind = 'TOOL_MANIFEST'
      AND ${ID("asset_version_id", "toolManifestVersion")}
      AND file_count = 1
      AND byte_size BETWEEN 0 AND ${REGISTRY_V7_CORE_LIMITS.jsonBytes})
    OR
    (asset_kind = 'SKILL'
      AND ${ID("asset_version_id", "skillVersion")}
      AND file_count BETWEEN 1 AND ${REGISTRY_V7_CORE_LIMITS.skillFiles}
      AND byte_size BETWEEN 0 AND ${REGISTRY_V7_CORE_LIMITS.skillTotalBytes})
  )
) STRICT`),

  schemaObject("table", "platform_tool_manifest_version_content", "platform_tool_manifest_version_content", `CREATE TABLE platform_tool_manifest_version_content (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL,
  asset_version_id TEXT NOT NULL,
  asset_kind TEXT NOT NULL CHECK (asset_kind = 'TOOL_MANIFEST'),
  manifest_json TEXT NOT NULL CHECK ${J("manifest_json")},
  PRIMARY KEY (org_id, agent_id, asset_version_id),
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
    REFERENCES platform_agent_asset_versions(org_id, agent_id, asset_version_id, asset_kind)
    DEFERRABLE INITIALLY DEFERRED
) STRICT`),

  schemaObject("table", "platform_skill_version_files", "platform_skill_version_files", `CREATE TABLE platform_skill_version_files (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL,
  asset_version_id TEXT NOT NULL,
  asset_kind TEXT NOT NULL CHECK (asset_kind = 'SKILL'),
  file_ordinal INTEGER NOT NULL CHECK (
    file_ordinal BETWEEN 0 AND ${REGISTRY_V7_CORE_LIMITS.skillFiles - 1}
  ),
  file_path TEXT NOT NULL CHECK ${B("file_path", REGISTRY_V7_CORE_LIMITS.skillPathBytes)},
  file_mode INTEGER NOT NULL CHECK (file_mode IN (292, 365)),
  file_content BLOB NOT NULL CHECK (
    typeof(file_content) = 'blob'
    AND length(file_content) <= ${REGISTRY_V7_CORE_LIMITS.skillFileBytes}
  ),
  file_byte_size INTEGER NOT NULL CHECK (
    file_byte_size BETWEEN 0 AND ${REGISTRY_V7_CORE_LIMITS.skillFileBytes}
    AND file_byte_size = length(file_content)
  ),
  PRIMARY KEY (org_id, agent_id, asset_version_id, file_ordinal),
  UNIQUE (org_id, agent_id, asset_version_id, file_path),
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
    REFERENCES platform_agent_asset_versions(org_id, agent_id, asset_version_id, asset_kind)
    DEFERRABLE INITIALLY DEFERRED
) STRICT`),

  schemaObject("table", "platform_agent_config_asset_refs", "platform_agent_config_asset_refs", `CREATE TABLE platform_agent_config_asset_refs (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL,
  config_version INTEGER NOT NULL CHECK (config_version > 0),
  asset_kind TEXT NOT NULL CHECK (asset_kind IN ('TOOL_MANIFEST', 'SKILL')),
  asset_ordinal INTEGER NOT NULL CHECK (
    asset_ordinal BETWEEN 0 AND ${REGISTRY_V7_CORE_LIMITS.configurationAssetRefsPerKind - 1}
  ),
  asset_version_id TEXT NOT NULL,
  asset_digest TEXT NOT NULL,
  PRIMARY KEY (org_id, agent_id, config_version, asset_kind, asset_ordinal),
  UNIQUE (org_id, agent_id, config_version, asset_kind, asset_version_id),
  FOREIGN KEY (org_id, agent_id, config_version)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind, asset_digest)
    REFERENCES platform_agent_asset_versions(
      org_id, agent_id, asset_version_id, asset_kind, asset_digest
    )
) STRICT`),

  schemaObject("table", "platform_sessions", "platform_sessions", `CREATE TABLE platform_sessions (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL CHECK ${ID("agent_id", "agent")},
  session_id TEXT NOT NULL CHECK ${ID("session_id", "session")},
  title TEXT CHECK ${NB("title", REGISTRY_V7_CORE_LIMITS.sessionTitleBytes)},
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'ARCHIVED')),
  created_config_version INTEGER NOT NULL CHECK (created_config_version > 0),
  created_by_actor_id TEXT NOT NULL CHECK ${ID("created_by_actor_id", "actor")},
  created_by_actor_assertion_id TEXT NOT NULL CHECK ${ID("created_by_actor_assertion_id", "assertion")},
  created_trace_id TEXT NOT NULL CHECK ${ID("created_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  archived_by_actor_id TEXT CHECK (archived_by_actor_id IS NULL OR ${ID("archived_by_actor_id", "actor")}),
  archived_by_actor_assertion_id TEXT CHECK (
    archived_by_actor_assertion_id IS NULL OR ${ID("archived_by_actor_assertion_id", "assertion")}
  ),
  archived_trace_id TEXT CHECK (archived_trace_id IS NULL OR ${ID("archived_trace_id", "trace")}),
  archived_at_ms INTEGER,
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (archived_by_actor_assertion_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, created_config_version)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES web_session_bindings(org_id, agent_id, session_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (created_by_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (archived_by_actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (status = 'ACTIVE' AND archived_by_actor_id IS NULL
      AND archived_by_actor_assertion_id IS NULL
      AND archived_trace_id IS NULL AND archived_at_ms IS NULL)
    OR
    (status = 'ARCHIVED' AND archived_by_actor_id IS NOT NULL
      AND archived_by_actor_assertion_id IS NOT NULL
      AND archived_trace_id IS NOT NULL AND archived_at_ms IS NOT NULL)
  )
) STRICT`),

  schemaObject("table", "platform_audit_events", "platform_audit_events", `CREATE TABLE platform_audit_events (
  event_sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL UNIQUE CHECK ${ID("event_id", "audit")},
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL CHECK ${ID("agent_id", "agent")},
  session_id TEXT,
  config_version INTEGER,
  action TEXT NOT NULL CHECK (
    action IN ('AGENT_CREATED', 'CONFIG_PUBLISHED', 'CONFIG_ROLLED_BACK',
               'SESSION_CREATED', 'SESSION_ARCHIVED')
  ),
  actor_id TEXT NOT NULL CHECK ${ID("actor_id", "actor")},
  actor_assertion_id TEXT NOT NULL,
  trace_id TEXT NOT NULL CHECK ${ID("trace_id", "trace")},
  payload_json TEXT NOT NULL CHECK ${J("payload_json")},
  created_at_ms INTEGER NOT NULL,
  UNIQUE (actor_assertion_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, config_version)
    REFERENCES platform_agent_config_versions(org_id, agent_id, config_version),
  FOREIGN KEY (actor_assertion_id)
    REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (action = 'AGENT_CREATED' AND session_id IS NULL AND config_version IS NULL)
    OR
    (action IN ('CONFIG_PUBLISHED', 'CONFIG_ROLLED_BACK')
      AND session_id IS NULL AND config_version IS NOT NULL)
    OR
    (action IN ('SESSION_CREATED', 'SESSION_ARCHIVED')
      AND session_id IS NOT NULL AND config_version IS NOT NULL)
  )
) STRICT`),

  schemaObject("table", "platform_actor_identities", "platform_actor_identities", `CREATE TABLE platform_actor_identities (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  actor_id TEXT NOT NULL CHECK ${ID("actor_id", "actor")},
  issuer TEXT NOT NULL CHECK ${B("issuer")},
  provider_subject_digest TEXT NOT NULL CHECK ${bareSha256CheckSql("provider_subject_digest")},
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
  created_by_service_id TEXT NOT NULL CHECK ${B("created_by_service_id")},
  created_trace_id TEXT NOT NULL CHECK ${ID("created_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  revoked_by_service_id TEXT CHECK ${NB("revoked_by_service_id")},
  revoked_trace_id TEXT CHECK (revoked_trace_id IS NULL OR ${ID("revoked_trace_id", "trace")}),
  revoked_at_ms INTEGER,
  PRIMARY KEY (org_id, actor_id),
  UNIQUE (org_id, issuer, provider_subject_digest),
  CHECK (
    (status = 'ACTIVE' AND revoked_by_service_id IS NULL
      AND revoked_trace_id IS NULL AND revoked_at_ms IS NULL)
    OR
    (status = 'REVOKED' AND revoked_by_service_id IS NOT NULL
      AND revoked_trace_id IS NOT NULL AND revoked_at_ms IS NOT NULL)
  )
) STRICT`),

  schemaObject("table", "web_auth_sessions", "web_auth_sessions", `CREATE TABLE web_auth_sessions (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  auth_session_id TEXT NOT NULL CHECK ${ID("auth_session_id", "authSession")},
  token_digest TEXT NOT NULL UNIQUE CHECK ${bareSha256CheckSql("token_digest")},
  actor_id TEXT NOT NULL,
  issuer TEXT NOT NULL CHECK ${B("issuer")},
  verified_at_ms INTEGER NOT NULL,
  expires_at_ms INTEGER NOT NULL CHECK (
    expires_at_ms > verified_at_ms
    AND expires_at_ms <= verified_at_ms + 900000
  ),
  created_by_service_id TEXT NOT NULL CHECK ${B("created_by_service_id")},
  created_trace_id TEXT NOT NULL CHECK ${ID("created_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  revoked_by_service_id TEXT CHECK ${NB("revoked_by_service_id")},
  revoked_trace_id TEXT CHECK (revoked_trace_id IS NULL OR ${ID("revoked_trace_id", "trace")}),
  revoked_at_ms INTEGER,
  PRIMARY KEY (org_id, auth_session_id),
  UNIQUE (org_id, auth_session_id, actor_id),
  FOREIGN KEY (org_id, actor_id)
    REFERENCES platform_actor_identities(org_id, actor_id),
  CHECK (
    (revoked_by_service_id IS NULL AND revoked_trace_id IS NULL AND revoked_at_ms IS NULL)
    OR
    (revoked_by_service_id IS NOT NULL AND revoked_trace_id IS NOT NULL AND revoked_at_ms IS NOT NULL)
  )
) STRICT`),

  schemaObject("table", "web_auth_session_subjects", "web_auth_session_subjects", `CREATE TABLE web_auth_session_subjects (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  auth_session_id TEXT NOT NULL,
  subject_kind TEXT NOT NULL CHECK (subject_kind IN ('GROUP', 'ROLE')),
  issuer TEXT NOT NULL CHECK ${B("issuer")},
  subject_id TEXT NOT NULL CHECK ${B("subject_id")},
  PRIMARY KEY (org_id, auth_session_id, subject_kind, issuer, subject_id),
  FOREIGN KEY (org_id, auth_session_id)
    REFERENCES web_auth_sessions(org_id, auth_session_id)
) STRICT`),

  schemaObject("table", "web_conversations", "web_conversations", `CREATE TABLE web_conversations (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  application_id TEXT NOT NULL CHECK ${B("application_id")},
  conversation_id TEXT NOT NULL CHECK ${B("conversation_id")},
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
  row_version INTEGER NOT NULL CHECK (row_version > 0),
  updated_by_service_id TEXT NOT NULL CHECK ${B("updated_by_service_id")},
  updated_trace_id TEXT NOT NULL CHECK ${ID("updated_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, application_id, conversation_id)
) STRICT`),

  schemaObject("table", "web_conversation_agents", "web_conversation_agents", `CREATE TABLE web_conversation_agents (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  application_id TEXT NOT NULL CHECK ${B("application_id")},
  conversation_id TEXT NOT NULL CHECK ${B("conversation_id")},
  agent_id TEXT NOT NULL CHECK ${ID("agent_id", "agent")},
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
  row_version INTEGER NOT NULL CHECK (row_version > 0),
  updated_by_service_id TEXT NOT NULL CHECK ${B("updated_by_service_id")},
  updated_trace_id TEXT NOT NULL CHECK ${ID("updated_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, application_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, conversation_id)
    REFERENCES web_conversations(org_id, application_id, conversation_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id)
) STRICT`),

  schemaObject("table", "web_session_bindings", "web_session_bindings", `CREATE TABLE web_session_bindings (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  application_id TEXT NOT NULL CHECK ${B("application_id")},
  conversation_id TEXT NOT NULL CHECK ${B("conversation_id")},
  PRIMARY KEY (org_id, agent_id, session_id),
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id)
    DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, application_id, conversation_id, agent_id)
    REFERENCES web_conversation_agents(org_id, application_id, conversation_id, agent_id)
) STRICT`),

  schemaObject("table", "web_interaction_action_grants", "web_interaction_action_grants", `CREATE TABLE web_interaction_action_grants (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  application_id TEXT NOT NULL CHECK ${B("application_id")},
  conversation_id TEXT NOT NULL CHECK ${B("conversation_id")},
  agent_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (
    action IN ('AGENT_SELECT', 'SESSION_CREATE', 'SESSION_LIST', 'SESSION_OPEN',
               'SESSION_MESSAGE', 'SESSION_UPLOAD', 'SESSION_DOWNLOAD', 'SESSION_STATUS',
               'SESSION_RESUME', 'SESSION_ABORT', 'SESSION_ARCHIVE', 'SESSION_RESTORE',
               'SESSION_TREE_NAVIGATION')
  ),
  subject_kind TEXT NOT NULL CHECK (subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
  subject_issuer TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
  row_version INTEGER NOT NULL CHECK (row_version > 0),
  updated_by_service_id TEXT NOT NULL CHECK ${B("updated_by_service_id")},
  updated_trace_id TEXT NOT NULL CHECK ${ID("updated_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL,
  PRIMARY KEY (
    org_id, application_id, conversation_id, agent_id, action,
    subject_kind, subject_issuer, subject_id
  ),
  FOREIGN KEY (org_id, application_id, conversation_id, agent_id)
    REFERENCES web_conversation_agents(org_id, application_id, conversation_id, agent_id),
  CHECK (
    (subject_kind = 'ACTOR' AND subject_issuer = '' AND ${ID("subject_id", "actor")})
    OR
    (subject_kind IN ('GROUP', 'ROLE')
      AND ${B("subject_issuer")} AND ${B("subject_id")})
  )
) STRICT`),

  schemaObject("table", "platform_org_admin_action_grants", "platform_org_admin_action_grants", `CREATE TABLE platform_org_admin_action_grants (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  action TEXT NOT NULL CHECK (action = 'AGENT_CREATE'),
  subject_kind TEXT NOT NULL CHECK (subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
  subject_issuer TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
  row_version INTEGER NOT NULL CHECK (row_version > 0),
  updated_by_service_id TEXT NOT NULL CHECK ${B("updated_by_service_id")},
  updated_trace_id TEXT NOT NULL CHECK ${ID("updated_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id),
  CHECK (
    (subject_kind = 'ACTOR' AND subject_issuer = '' AND ${ID("subject_id", "actor")})
    OR
    (subject_kind IN ('GROUP', 'ROLE')
      AND ${B("subject_issuer")} AND ${B("subject_id")})
  )
) STRICT`),

  schemaObject("table", "platform_agent_admin_action_grants", "platform_agent_admin_action_grants", `CREATE TABLE platform_agent_admin_action_grants (
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  agent_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('CONFIG_PUBLISH', 'CONFIG_ROLLBACK')),
  subject_kind TEXT NOT NULL CHECK (subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
  subject_issuer TEXT NOT NULL,
  subject_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
  row_version INTEGER NOT NULL CHECK (row_version > 0),
  updated_by_service_id TEXT NOT NULL CHECK ${B("updated_by_service_id")},
  updated_trace_id TEXT NOT NULL CHECK ${ID("updated_trace_id", "trace")},
  created_at_ms INTEGER NOT NULL,
  updated_at_ms INTEGER NOT NULL,
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  CHECK (
    (subject_kind = 'ACTOR' AND subject_issuer = '' AND ${ID("subject_id", "actor")})
    OR
    (subject_kind IN ('GROUP', 'ROLE')
      AND ${B("subject_issuer")} AND ${B("subject_id")})
  )
) STRICT`),

  schemaObject("table", "platform_actor_assertions", "platform_actor_assertions", `CREATE TABLE platform_actor_assertions (
  assertion_sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  assertion_id TEXT NOT NULL UNIQUE CHECK ${ID("assertion_id", "assertion")},
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  actor_id TEXT NOT NULL,
  auth_session_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK (
    action IN ('AGENT_SELECT', 'SESSION_CREATE', 'SESSION_LIST', 'SESSION_OPEN',
               'SESSION_MESSAGE', 'SESSION_UPLOAD', 'SESSION_DOWNLOAD', 'SESSION_STATUS',
               'SESSION_RESUME', 'SESSION_ABORT', 'SESSION_ARCHIVE', 'SESSION_RESTORE',
               'SESSION_TREE_NAVIGATION', 'AGENT_CREATE', 'CONFIG_PUBLISH', 'CONFIG_ROLLBACK')
  ),
  application_id TEXT CHECK ${NB("application_id")},
  conversation_id TEXT CHECK ${NB("conversation_id")},
  agent_id TEXT NOT NULL,
  session_id TEXT,
  matched_subject_kind TEXT NOT NULL CHECK (matched_subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
  matched_subject_issuer TEXT NOT NULL,
  matched_subject_id TEXT NOT NULL,
  conversation_row_version INTEGER,
  allowlist_row_version INTEGER,
  grant_row_version INTEGER NOT NULL CHECK (grant_row_version > 0),
  trace_id TEXT NOT NULL CHECK ${ID("trace_id", "trace")},
  identity_expires_at_ms INTEGER NOT NULL,
  created_at_ms INTEGER NOT NULL,
  FOREIGN KEY (org_id, actor_id)
    REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (org_id, auth_session_id)
    REFERENCES web_auth_sessions(org_id, auth_session_id),
  FOREIGN KEY (org_id, auth_session_id, actor_id)
    REFERENCES web_auth_sessions(org_id, auth_session_id, actor_id),
  FOREIGN KEY (org_id, agent_id)
    REFERENCES platform_agents(org_id, agent_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_id, agent_id, session_id)
    REFERENCES platform_sessions(org_id, agent_id, session_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (
    (action IN ('AGENT_CREATE', 'CONFIG_PUBLISH', 'CONFIG_ROLLBACK')
      AND application_id IS NULL AND conversation_id IS NULL
      AND conversation_row_version IS NULL AND allowlist_row_version IS NULL)
    OR
    (action NOT IN ('AGENT_CREATE', 'CONFIG_PUBLISH', 'CONFIG_ROLLBACK')
      AND application_id IS NOT NULL AND conversation_id IS NOT NULL
      AND conversation_row_version IS NOT NULL AND conversation_row_version > 0
      AND allowlist_row_version IS NOT NULL AND allowlist_row_version > 0)
  ),
  CHECK (
    (matched_subject_kind = 'ACTOR'
      AND matched_subject_issuer = '' AND ${ID("matched_subject_id", "actor")})
    OR
    (matched_subject_kind IN ('GROUP', 'ROLE')
      AND ${B("matched_subject_issuer")} AND ${B("matched_subject_id")})
  ),
  CHECK (session_id IS NULL OR ${ID("session_id", "session")}),
  CHECK (
    identity_expires_at_ms > created_at_ms
    AND identity_expires_at_ms <= created_at_ms + 900000
  )
) STRICT`),

  schemaObject("table", "platform_administration_audit_events", "platform_administration_audit_events", `CREATE TABLE platform_administration_audit_events (
  event_sequence INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id TEXT NOT NULL UNIQUE CHECK ${ID("event_id", "administrationAudit")},
  org_id TEXT NOT NULL CHECK ${B("org_id")},
  action TEXT NOT NULL CHECK ${B("action")},
  service_id TEXT NOT NULL CHECK ${B("service_id")},
  trace_id TEXT NOT NULL CHECK ${ID("trace_id", "trace")},
  payload_json TEXT NOT NULL CHECK ${J("payload_json")},
  created_at_ms INTEGER NOT NULL
) STRICT`),
]);

const INDEX_OBJECTS: readonly RegistryV7CoreSchemaObject[] = Object.freeze([
  schemaObject("index", "platform_agent_asset_versions_content_identity", "platform_agent_asset_versions", `CREATE UNIQUE INDEX platform_agent_asset_versions_content_identity
ON platform_agent_asset_versions(org_id, agent_id, asset_kind, asset_digest)`),
  schemaObject("index", "web_session_bindings_conversation_list", "web_session_bindings", `CREATE INDEX web_session_bindings_conversation_list
ON web_session_bindings(
  org_id, agent_id, application_id, conversation_id, session_id
)`),
]);

function immutableTriggerTriplet(
  table: string,
  prefix: string,
  label: string,
  replaceWhen: string,
): readonly RegistryV7CoreSchemaObject[] {
  return [
    schemaObject("trigger", `${prefix}_no_update`, table, `CREATE TRIGGER ${prefix}_no_update
BEFORE UPDATE ON ${table}
BEGIN
  SELECT RAISE(ABORT, '${label}');
END`),
    schemaObject("trigger", `${prefix}_no_replace`, table, `CREATE TRIGGER ${prefix}_no_replace
BEFORE INSERT ON ${table}
WHEN ${replaceWhen}
BEGIN
  SELECT RAISE(ABORT, '${label}');
END`),
    schemaObject("trigger", `${prefix}_no_delete`, table, `CREATE TRIGGER ${prefix}_no_delete
BEFORE DELETE ON ${table}
BEGIN
  SELECT RAISE(ABORT, '${label}');
END`),
  ];
}

const TRIGGER_OBJECTS: readonly RegistryV7CoreSchemaObject[] = Object.freeze([
  ...immutableTriggerTriplet(
    "platform_registry_settings",
    "platform_registry_settings",
    "platform registry settings are immutable",
    `EXISTS (
  SELECT 1 FROM platform_registry_settings WHERE setting_key = NEW.setting_key
)`,
  ),
  ...immutableTriggerTriplet(
    "platform_agent_config_versions",
    "platform_config_versions",
    "platform Agent configuration versions are immutable",
    `EXISTS (
  SELECT 1 FROM platform_agent_config_versions
  WHERE (org_id = NEW.org_id
         AND agent_id = NEW.agent_id
         AND config_version = NEW.config_version)
     OR created_by_actor_assertion_id = NEW.created_by_actor_assertion_id
)`,
  ),
  ...immutableTriggerTriplet(
    "platform_agent_asset_versions",
    "platform_agent_asset_versions",
    "platform Agent asset versions are immutable",
    `EXISTS (
  SELECT 1 FROM platform_agent_asset_versions
  WHERE asset_version_id = NEW.asset_version_id
)`,
  ),
  schemaObject(
    "trigger",
    "platform_agent_asset_versions_content_complete",
    "platform_agent_asset_versions",
    `CREATE TRIGGER platform_agent_asset_versions_content_complete
BEFORE INSERT ON platform_agent_asset_versions
WHEN
  (NEW.asset_kind = 'TOOL_MANIFEST' AND (
    (SELECT COUNT(*)
       FROM platform_tool_manifest_version_content content
      WHERE content.org_id = NEW.org_id
        AND content.agent_id = NEW.agent_id
        AND content.asset_version_id = NEW.asset_version_id
        AND content.asset_kind = NEW.asset_kind) <> NEW.file_count
    OR NEW.byte_size IS NOT (
      SELECT length(CAST(content.manifest_json AS BLOB))
        FROM platform_tool_manifest_version_content content
       WHERE content.org_id = NEW.org_id
         AND content.agent_id = NEW.agent_id
         AND content.asset_version_id = NEW.asset_version_id
         AND content.asset_kind = NEW.asset_kind
    )
  ))
  OR
  (NEW.asset_kind = 'SKILL' AND (
    (SELECT COUNT(*)
       FROM platform_skill_version_files file
      WHERE file.org_id = NEW.org_id
        AND file.agent_id = NEW.agent_id
        AND file.asset_version_id = NEW.asset_version_id
        AND file.asset_kind = NEW.asset_kind) <> NEW.file_count
    OR COALESCE((
      SELECT SUM(file.file_byte_size)
        FROM platform_skill_version_files file
       WHERE file.org_id = NEW.org_id
         AND file.agent_id = NEW.agent_id
         AND file.asset_version_id = NEW.asset_version_id
         AND file.asset_kind = NEW.asset_kind
    ), 0) <> NEW.byte_size
    OR COALESCE((
      SELECT MIN(file.file_ordinal)
        FROM platform_skill_version_files file
       WHERE file.org_id = NEW.org_id
         AND file.agent_id = NEW.agent_id
         AND file.asset_version_id = NEW.asset_version_id
         AND file.asset_kind = NEW.asset_kind
    ), -1) <> 0
    OR COALESCE((
      SELECT MAX(file.file_ordinal)
        FROM platform_skill_version_files file
       WHERE file.org_id = NEW.org_id
         AND file.agent_id = NEW.agent_id
         AND file.asset_version_id = NEW.asset_version_id
         AND file.asset_kind = NEW.asset_kind
    ), -1) <> NEW.file_count - 1
  ))
BEGIN
  SELECT RAISE(ABORT, 'platform Agent asset content is incomplete');
END`,
  ),
  ...immutableTriggerTriplet(
    "platform_tool_manifest_version_content",
    "platform_tool_manifest_content",
    "platform Tool manifest content is immutable",
    `EXISTS (
  SELECT 1 FROM platform_agent_asset_versions
  WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
    AND asset_version_id = NEW.asset_version_id
)`,
  ),
  ...immutableTriggerTriplet(
    "platform_skill_version_files",
    "platform_skill_version_files",
    "platform Skill version files are immutable",
    `EXISTS (
  SELECT 1 FROM platform_agent_asset_versions
  WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
    AND asset_version_id = NEW.asset_version_id
)`,
  ),
  ...immutableTriggerTriplet(
    "platform_agent_config_asset_refs",
    "platform_agent_config_asset_refs",
    "platform Agent configuration asset references are immutable",
    `EXISTS (
  SELECT 1 FROM platform_agent_config_versions
  WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
    AND config_version = NEW.config_version
)`,
  ),
  ...immutableTriggerTriplet(
    "platform_audit_events",
    "platform_audit",
    "platform audit events are append-only",
    `EXISTS (
  SELECT 1 FROM platform_audit_events
  WHERE event_sequence = NEW.event_sequence OR event_id = NEW.event_id
     OR actor_assertion_id = NEW.actor_assertion_id
)`,
  ),

  schemaObject("trigger", "platform_actor_identities_revoke_only", "platform_actor_identities", `CREATE TRIGGER platform_actor_identities_revoke_only
BEFORE UPDATE ON platform_actor_identities
WHEN NOT (
  OLD.status = 'ACTIVE' AND NEW.status = 'REVOKED'
  AND NEW.org_id = OLD.org_id AND NEW.actor_id = OLD.actor_id
  AND NEW.issuer = OLD.issuer
  AND NEW.provider_subject_digest = OLD.provider_subject_digest
  AND NEW.created_by_service_id = OLD.created_by_service_id
  AND NEW.created_trace_id = OLD.created_trace_id
  AND NEW.created_at_ms = OLD.created_at_ms
  AND OLD.revoked_by_service_id IS NULL AND OLD.revoked_trace_id IS NULL
  AND OLD.revoked_at_ms IS NULL
  AND NEW.revoked_by_service_id IS NOT NULL AND NEW.revoked_trace_id IS NOT NULL
  AND NEW.revoked_at_ms IS NOT NULL
)
BEGIN
  SELECT RAISE(ABORT, 'platform Actor identities permit only terminal revocation');
END`),
  schemaObject("trigger", "platform_actor_identities_no_replace", "platform_actor_identities", `CREATE TRIGGER platform_actor_identities_no_replace
BEFORE INSERT ON platform_actor_identities
WHEN EXISTS (
  SELECT 1 FROM platform_actor_identities
  WHERE (org_id = NEW.org_id AND actor_id = NEW.actor_id)
     OR (org_id = NEW.org_id AND issuer = NEW.issuer
         AND provider_subject_digest = NEW.provider_subject_digest)
)
BEGIN
  SELECT RAISE(ABORT, 'platform Actor identities cannot be replaced');
END`),
  schemaObject("trigger", "platform_actor_identities_no_delete", "platform_actor_identities", `CREATE TRIGGER platform_actor_identities_no_delete
BEFORE DELETE ON platform_actor_identities
BEGIN
  SELECT RAISE(ABORT, 'platform Actor identities cannot be deleted');
END`),

  schemaObject("trigger", "web_auth_sessions_revoke_only", "web_auth_sessions", `CREATE TRIGGER web_auth_sessions_revoke_only
BEFORE UPDATE ON web_auth_sessions
WHEN NOT (
  NEW.org_id = OLD.org_id AND NEW.auth_session_id = OLD.auth_session_id
  AND NEW.token_digest = OLD.token_digest AND NEW.actor_id = OLD.actor_id
  AND NEW.issuer = OLD.issuer
  AND NEW.verified_at_ms = OLD.verified_at_ms AND NEW.expires_at_ms = OLD.expires_at_ms
  AND NEW.created_by_service_id = OLD.created_by_service_id
  AND NEW.created_trace_id = OLD.created_trace_id
  AND NEW.created_at_ms = OLD.created_at_ms
  AND OLD.revoked_by_service_id IS NULL AND OLD.revoked_trace_id IS NULL
  AND OLD.revoked_at_ms IS NULL
  AND NEW.revoked_by_service_id IS NOT NULL AND NEW.revoked_trace_id IS NOT NULL
  AND NEW.revoked_at_ms IS NOT NULL
)
BEGIN
  SELECT RAISE(ABORT, 'Web auth sessions permit only terminal revocation');
END`),
  schemaObject("trigger", "web_auth_sessions_no_replace", "web_auth_sessions", `CREATE TRIGGER web_auth_sessions_no_replace
BEFORE INSERT ON web_auth_sessions
WHEN EXISTS (
  SELECT 1 FROM web_auth_sessions
  WHERE (org_id = NEW.org_id AND auth_session_id = NEW.auth_session_id)
     OR token_digest = NEW.token_digest
)
BEGIN
  SELECT RAISE(ABORT, 'Web auth sessions cannot be replaced');
END`),
  schemaObject("trigger", "web_auth_sessions_no_delete", "web_auth_sessions", `CREATE TRIGGER web_auth_sessions_no_delete
BEFORE DELETE ON web_auth_sessions
BEGIN
  SELECT RAISE(ABORT, 'Web auth sessions cannot be deleted');
END`),

  ...immutableTriggerTriplet(
    "web_auth_session_subjects",
    "web_auth_session_subjects",
    "Web auth-session subjects are immutable",
    `EXISTS (
  SELECT 1 FROM web_auth_session_subjects
  WHERE org_id = NEW.org_id AND auth_session_id = NEW.auth_session_id
    AND subject_kind = NEW.subject_kind AND issuer = NEW.issuer
    AND subject_id = NEW.subject_id
)`,
  ),
  ...immutableTriggerTriplet(
    "web_session_bindings",
    "web_session_bindings",
    "Web Session bindings are immutable",
    `EXISTS (
  SELECT 1 FROM web_session_bindings
  WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
    AND session_id = NEW.session_id
)`,
  ),

  schemaObject("trigger", "platform_actor_assertions_no_update", "platform_actor_assertions", `CREATE TRIGGER platform_actor_assertions_no_update
BEFORE UPDATE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'platform actor assertions are append-only');
END`),
  schemaObject("trigger", "platform_actor_assertions_no_replace", "platform_actor_assertions", `CREATE TRIGGER platform_actor_assertions_no_replace
BEFORE INSERT ON platform_actor_assertions
WHEN EXISTS (
  SELECT 1 FROM platform_actor_assertions
  WHERE assertion_sequence = NEW.assertion_sequence OR assertion_id = NEW.assertion_id
)
BEGIN
  SELECT RAISE(ABORT, 'platform actor assertions are append-only');
END`),
  schemaObject("trigger", "platform_actor_assertions_no_delete", "platform_actor_assertions", `CREATE TRIGGER platform_actor_assertions_no_delete
BEFORE DELETE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'platform actor assertions are append-only');
END`),
  schemaObject("trigger", "platform_actor_assertions_web_session_binding_scope", "platform_actor_assertions", `CREATE TRIGGER platform_actor_assertions_web_session_binding_scope
BEFORE INSERT ON platform_actor_assertions
WHEN NEW.action IN (
  'SESSION_OPEN', 'SESSION_MESSAGE', 'SESSION_UPLOAD', 'SESSION_DOWNLOAD',
  'SESSION_STATUS', 'SESSION_RESUME', 'SESSION_ABORT', 'SESSION_ARCHIVE',
  'SESSION_RESTORE', 'SESSION_TREE_NAVIGATION'
) AND (
  NEW.session_id IS NULL OR NOT EXISTS (
    SELECT 1 FROM web_session_bindings binding
    WHERE binding.org_id = NEW.org_id
      AND binding.agent_id = NEW.agent_id
      AND binding.session_id = NEW.session_id
      AND binding.application_id = NEW.application_id
      AND binding.conversation_id = NEW.conversation_id
  )
)
BEGIN
  SELECT RAISE(ABORT, 'platform actor assertion Web Session binding scope mismatch');
END`),

  schemaObject("trigger", "platform_agents_birth_shape", "platform_agents", `CREATE TRIGGER platform_agents_birth_shape
BEFORE INSERT ON platform_agents
WHEN NOT (
  NEW.status = 'ACTIVE'
  AND NEW.current_config_version IS NULL
  AND NEW.next_config_version = 1
  AND NEW.row_version = 1
  AND NEW.updated_at_ms = NEW.created_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'platform Agent birth shape mismatch');
END`),
  schemaObject("trigger", "platform_agents_assertion_scope", "platform_agents", `CREATE TRIGGER platform_agents_assertion_scope
BEFORE INSERT ON platform_agents
WHEN NOT EXISTS (
  SELECT 1 FROM platform_actor_assertions assertion
  WHERE assertion.assertion_id = NEW.created_by_actor_assertion_id
    AND assertion.org_id = NEW.org_id
    AND assertion.actor_id = NEW.created_by_actor_id
    AND assertion.action = 'AGENT_CREATE'
    AND assertion.agent_id = NEW.agent_id
    AND assertion.session_id IS NULL
    AND assertion.trace_id = NEW.created_trace_id
)
BEGIN
  SELECT RAISE(ABORT, 'platform Agent creation assertion scope mismatch');
END`),
  schemaObject("trigger", "platform_agents_update_shape", "platform_agents", `CREATE TRIGGER platform_agents_update_shape
BEFORE UPDATE ON platform_agents
WHEN NOT (
  NEW.org_id = OLD.org_id
  AND NEW.agent_id = OLD.agent_id
  AND NEW.created_by_actor_id = OLD.created_by_actor_id
  AND NEW.created_by_actor_assertion_id = OLD.created_by_actor_assertion_id
  AND NEW.created_trace_id = OLD.created_trace_id
  AND NEW.created_at_ms = OLD.created_at_ms
  AND (
    NEW.status = OLD.status
    OR (OLD.status = 'ACTIVE' AND NEW.status = 'ARCHIVED')
  )
)
BEGIN
  SELECT RAISE(ABORT, 'platform Agent update shape mismatch');
END`),
  schemaObject("trigger", "platform_agents_no_replace", "platform_agents", `CREATE TRIGGER platform_agents_no_replace
BEFORE INSERT ON platform_agents
WHEN EXISTS (
  SELECT 1 FROM platform_agents
  WHERE (org_id = NEW.org_id AND agent_id = NEW.agent_id)
     OR created_by_actor_assertion_id = NEW.created_by_actor_assertion_id
)
BEGIN
  SELECT RAISE(ABORT, 'platform Agents cannot be replaced');
END`),
  schemaObject("trigger", "platform_agents_no_delete", "platform_agents", `CREATE TRIGGER platform_agents_no_delete
BEFORE DELETE ON platform_agents
BEGIN
  SELECT RAISE(ABORT, 'platform Agents cannot be deleted');
END`),

  schemaObject("trigger", "platform_config_versions_assertion_scope", "platform_agent_config_versions", `CREATE TRIGGER platform_config_versions_assertion_scope
BEFORE INSERT ON platform_agent_config_versions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_actor_assertions assertion
  WHERE assertion.assertion_id = NEW.created_by_actor_assertion_id
    AND assertion.org_id = NEW.org_id
    AND assertion.actor_id = NEW.created_by_actor_id
    AND assertion.action = 'CONFIG_PUBLISH'
    AND assertion.agent_id = NEW.agent_id
    AND assertion.session_id IS NULL
    AND assertion.trace_id = NEW.created_trace_id
)
BEGIN
  SELECT RAISE(ABORT, 'platform Agent configuration assertion scope mismatch');
END`),

  schemaObject("trigger", "web_session_bindings_creation_assertion_scope", "web_session_bindings", `CREATE TRIGGER web_session_bindings_creation_assertion_scope
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM platform_sessions session
  JOIN platform_actor_assertions assertion
    ON assertion.assertion_id = session.created_by_actor_assertion_id
  WHERE session.org_id = NEW.org_id
    AND session.agent_id = NEW.agent_id
    AND session.session_id = NEW.session_id
    AND session.status = 'ACTIVE'
    AND assertion.org_id = session.org_id
    AND assertion.actor_id = session.created_by_actor_id
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.agent_id = session.agent_id
    AND assertion.session_id = session.session_id
    AND assertion.application_id = NEW.application_id
    AND assertion.conversation_id = NEW.conversation_id
    AND assertion.trace_id = session.created_trace_id
)
BEGIN
  SELECT RAISE(ABORT, 'Web Session binding creation assertion scope mismatch');
END`),

  schemaObject("trigger", "platform_sessions_create_assertion_scope", "platform_sessions", `CREATE TRIGGER platform_sessions_create_assertion_scope
BEFORE INSERT ON platform_sessions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_actor_assertions assertion
  WHERE assertion.assertion_id = NEW.created_by_actor_assertion_id
    AND assertion.org_id = NEW.org_id
    AND assertion.actor_id = NEW.created_by_actor_id
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.agent_id = NEW.agent_id
    AND assertion.session_id = NEW.session_id
    AND assertion.trace_id = NEW.created_trace_id
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session creation assertion scope mismatch');
END`),
  schemaObject("trigger", "platform_sessions_archive_shape", "platform_sessions", `CREATE TRIGGER platform_sessions_archive_shape
BEFORE UPDATE ON platform_sessions
WHEN NOT (
  OLD.status = 'ACTIVE' AND NEW.status = 'ARCHIVED'
  AND NEW.org_id = OLD.org_id AND NEW.agent_id = OLD.agent_id
  AND NEW.session_id = OLD.session_id AND NEW.title IS OLD.title
  AND NEW.created_config_version = OLD.created_config_version
  AND NEW.created_by_actor_id = OLD.created_by_actor_id
  AND NEW.created_by_actor_assertion_id = OLD.created_by_actor_assertion_id
  AND NEW.created_trace_id = OLD.created_trace_id
  AND NEW.created_at_ms = OLD.created_at_ms
  AND OLD.archived_by_actor_id IS NULL
  AND OLD.archived_by_actor_assertion_id IS NULL
  AND OLD.archived_trace_id IS NULL AND OLD.archived_at_ms IS NULL
  AND NEW.archived_by_actor_id IS NOT NULL
  AND NEW.archived_by_actor_assertion_id IS NOT NULL
  AND NEW.archived_trace_id IS NOT NULL AND NEW.archived_at_ms IS NOT NULL
)
BEGIN
  SELECT RAISE(ABORT, 'platform Sessions permit only terminal archive');
END`),
  schemaObject("trigger", "platform_sessions_archive_assertion_scope", "platform_sessions", `CREATE TRIGGER platform_sessions_archive_assertion_scope
BEFORE UPDATE ON platform_sessions
WHEN NEW.status = 'ARCHIVED' AND OLD.status = 'ACTIVE' AND NOT EXISTS (
  SELECT 1 FROM platform_actor_assertions assertion
  WHERE assertion.assertion_id = NEW.archived_by_actor_assertion_id
    AND assertion.org_id = NEW.org_id
    AND assertion.actor_id = NEW.archived_by_actor_id
    AND assertion.action = 'SESSION_ARCHIVE'
    AND assertion.agent_id = NEW.agent_id
    AND assertion.session_id = NEW.session_id
    AND assertion.trace_id = NEW.archived_trace_id
    AND EXISTS (
      SELECT 1 FROM web_session_bindings binding
      WHERE binding.org_id = NEW.org_id
        AND binding.agent_id = NEW.agent_id
        AND binding.session_id = NEW.session_id
        AND binding.application_id = assertion.application_id
        AND binding.conversation_id = assertion.conversation_id
    )
)
BEGIN
  SELECT RAISE(ABORT, 'platform Session archive assertion scope mismatch');
END`),
  schemaObject("trigger", "platform_sessions_no_replace", "platform_sessions", `CREATE TRIGGER platform_sessions_no_replace
BEFORE INSERT ON platform_sessions
WHEN EXISTS (
  SELECT 1 FROM platform_sessions
  WHERE (org_id = NEW.org_id AND agent_id = NEW.agent_id AND session_id = NEW.session_id)
     OR created_by_actor_assertion_id = NEW.created_by_actor_assertion_id
     OR (NEW.archived_by_actor_assertion_id IS NOT NULL
         AND archived_by_actor_assertion_id = NEW.archived_by_actor_assertion_id)
)
BEGIN
  SELECT RAISE(ABORT, 'platform Sessions cannot be replaced');
END`),
  schemaObject("trigger", "platform_sessions_no_delete", "platform_sessions", `CREATE TRIGGER platform_sessions_no_delete
BEFORE DELETE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'platform Sessions cannot be deleted');
END`),

  schemaObject("trigger", "platform_audit_assertion_scope", "platform_audit_events", `CREATE TRIGGER platform_audit_assertion_scope
BEFORE INSERT ON platform_audit_events
WHEN NOT EXISTS (
  SELECT 1 FROM platform_actor_assertions assertion
  WHERE assertion.assertion_id = NEW.actor_assertion_id
    AND assertion.org_id = NEW.org_id
    AND assertion.actor_id = NEW.actor_id
    AND assertion.agent_id = NEW.agent_id
    AND assertion.session_id IS NEW.session_id
    AND assertion.trace_id = NEW.trace_id
    AND assertion.action = CASE NEW.action
      WHEN 'AGENT_CREATED' THEN 'AGENT_CREATE'
      WHEN 'CONFIG_PUBLISHED' THEN 'CONFIG_PUBLISH'
      WHEN 'CONFIG_ROLLED_BACK' THEN 'CONFIG_ROLLBACK'
      WHEN 'SESSION_CREATED' THEN 'SESSION_CREATE'
      WHEN 'SESSION_ARCHIVED' THEN 'SESSION_ARCHIVE'
    END
)
BEGIN
  SELECT RAISE(ABORT, 'platform audit assertion scope mismatch');
END`),

  ...immutableTriggerTriplet(
    "platform_administration_audit_events",
    "platform_administration_audit",
    "platform administration audit events are append-only",
    `EXISTS (
  SELECT 1 FROM platform_administration_audit_events
  WHERE event_sequence = NEW.event_sequence OR event_id = NEW.event_id
)`,
  ),
]);

export const REGISTRY_V7_CORE_SCHEMA_OBJECTS: readonly RegistryV7CoreSchemaObject[] =
  Object.freeze([
    ...TABLE_OBJECTS,
    ...INDEX_OBJECTS,
    ...TRIGGER_OBJECTS,
  ]);

export const REGISTRY_V7_CORE_TABLE_NAMES: readonly string[] = Object.freeze(
  TABLE_OBJECTS.map((object) => object.name),
);

export const REGISTRY_V7_CORE_SCHEMA_FRAGMENT: PublicationFragment = Object.freeze({
  name: "registry-v7-core-schema",
  install(sql: PublicationMutationSql): void {
    for (const object of REGISTRY_V7_CORE_SCHEMA_OBJECTS) {
      sql.execute(object.sql);
    }
  },
});

export class RegistryV7CoreSchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryV7CoreSchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
}

function schemaScopeQuery(schemaTable: "sqlite_schema" | "sqlite_temp_schema"): {
  readonly sql: string;
  readonly bindings: readonly string[];
} {
  const names = REGISTRY_V7_CORE_SCHEMA_OBJECTS.map((object) => object.name);
  const tables = REGISTRY_V7_CORE_TABLE_NAMES;
  const placeholders = (values: readonly string[]): string => values.map(() => "?").join(", ");
  return {
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND (
    name COLLATE NOCASE IN (${placeholders(names)})
    OR tbl_name COLLATE NOCASE IN (${placeholders(tables)})
  )
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: [...names, ...tables],
  };
}

/**
 * Assert the exact Registry-owned core manifest during its installation phase.
 * Run this before cross-authority triggers are attached to Registry tables;
 * completed databases are closed only by the later global manifest assertion.
 */
export function assertRegistryV7CoreSchema(read: PublicationReadSql): void {
  const mainQuery = schemaScopeQuery("sqlite_schema");
  const actual = read.queryAll<SqliteSchemaRow>(mainQuery.sql, mainQuery.bindings);
  const expectedByFoldedName = new Map(
    REGISTRY_V7_CORE_SCHEMA_OBJECTS.map((object) => [object.name.toLowerCase(), object]),
  );
  const seen = new Set<string>();

  for (const row of actual) {
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined) {
      throw new RegistryV7CoreSchemaError(
        `unexpected Registry-v7 object ${JSON.stringify(row.type)} ${JSON.stringify(row.name)} on ${JSON.stringify(row.tbl_name)}`,
      );
    }
    if (seen.has(foldedName)) {
      throw new RegistryV7CoreSchemaError(
        `duplicate Registry-v7 object name ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryV7CoreSchemaError(
        `Registry-v7 object does not match the manifest: ${JSON.stringify(expected.name)}`,
      );
    }
  }

  const missing = REGISTRY_V7_CORE_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length > 0) {
    throw new RegistryV7CoreSchemaError(
      `missing Registry-v7 objects: ${missing.join(", ")}`,
    );
  }

  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temp = read.queryAll<SqliteSchemaRow>(tempQuery.sql, tempQuery.bindings);
  if (temp.length > 0) {
    throw new RegistryV7CoreSchemaError(
      `TEMP schema shadows Registry-v7 ownership: ${temp.map((row) => row.name).join(", ")}`,
    );
  }
}

if (
  TABLE_OBJECTS.length !== 20 ||
  INDEX_OBJECTS.length !== 2 ||
  TRIGGER_OBJECTS.length !== 54 ||
  REGISTRY_V7_CORE_SCHEMA_OBJECTS.length !== 76
) {
  throw new Error("Registry-v7 core manifest must contain exactly 20 tables, 2 indexes, and 54 triggers");
}
