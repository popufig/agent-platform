import { createHmac, hkdfSync, timingSafeEqual } from "node:crypto";
import { constants, DatabaseSync } from "node:sqlite";

import {
  RegistryWriterErrorV12,
  type RegistryAdminAgentBootstrapV12,
  type RegistryAdminAgentListItemV12,
  type RegistryAdminPolicyReaderV12,
  type RegistryAgentAdminGrantProjectionV12,
  type RegistryAuthorizeSessionMessageInputV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryCurrentConfigurationIdentityV12,
  type RegistryInteractionGrantProjectionV12,
  type RegistryListSelectableAgentsInputV12,
  type RegistryListSessionsInputV12,
  type RegistryLivePageInputV12,
  type RegistryLivePageResultV12,
  type RegistryOpenSessionInputV12,
  type RegistryOpenSessionResultV12,
  type RegistryReadAdminAgentBootstrapInputV12,
  type RegistrySelectableAgentListItemV12,
  type RegistrySelectedConversationPolicyV12,
  type RegistrySessionListItemV12,
  type RegistrySessionMessageAuthorizationV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

type SqlBinding = null | string | bigint | Uint8Array;
type SqlRow = Readonly<Record<string, unknown>>;
type CursorTag = 0x01 | 0x02 | 0x03;

type AcceptedCursor = Readonly<{
  readonly tag: CursorTag;
  readonly pageSize: number;
  readonly lastBinaryId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}>;

type CurrentAuthority = Readonly<{
  readonly nowMs: bigint;
  readonly authorityExpiresAtMs: bigint;
}>;

type InteractionAuthorization = Readonly<{
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly conversationRevision: bigint;
  readonly conversationAgentRevision: bigint;
  readonly interactionGrantRevision: bigint;
}>;

const INT64_MAX = 9_223_372_036_854_775_807n;
const CURSOR_TTL_MS = 900_000n;
const CURSOR_PREFIX = "rcu1_";
const CURSOR_MAC_BYTES = 32;
const MAX_CURSOR_CLAIMS_BYTES = 2_266;
const MAX_CURSOR_CLAIMS_BASE64URL = 3_022;
const CURSOR_MAX_TOKEN_CHARACTERS = 3_071;
const REGISTRY_REQUEST_KEY_SALT = Buffer.from(
  "agent-platform/registry-request-key-schedule/v1",
  "ascii",
);
const REGISTRY_CURSOR_KEY_INFO = Buffer.from(
  "agent-platform/registry-live-page-cursor-mac-key/v1",
  "ascii",
);
const CURSOR_MAC_DOMAIN = Buffer.from(
  "agent-platform/registry-live-page-cursor/v1\0",
  "ascii",
);

const textEncoder = new TextEncoder();
const fatalTextDecoder = new TextDecoder("utf-8", {
  fatal: true,
  ignoreBOM: true,
});

const forbiddenAuthorizerActions = new Set<number>([
  constants.SQLITE_ALTER_TABLE,
  constants.SQLITE_ANALYZE,
  constants.SQLITE_ATTACH,
  constants.SQLITE_COPY,
  constants.SQLITE_CREATE_INDEX,
  constants.SQLITE_CREATE_TABLE,
  constants.SQLITE_CREATE_TEMP_INDEX,
  constants.SQLITE_CREATE_TEMP_TABLE,
  constants.SQLITE_CREATE_TEMP_TRIGGER,
  constants.SQLITE_CREATE_TEMP_VIEW,
  constants.SQLITE_CREATE_TRIGGER,
  constants.SQLITE_CREATE_VIEW,
  constants.SQLITE_CREATE_VTABLE,
  constants.SQLITE_DELETE,
  constants.SQLITE_DETACH,
  constants.SQLITE_DROP_INDEX,
  constants.SQLITE_DROP_TABLE,
  constants.SQLITE_DROP_TEMP_INDEX,
  constants.SQLITE_DROP_TEMP_TABLE,
  constants.SQLITE_DROP_TEMP_TRIGGER,
  constants.SQLITE_DROP_TEMP_VIEW,
  constants.SQLITE_DROP_TRIGGER,
  constants.SQLITE_DROP_VIEW,
  constants.SQLITE_DROP_VTABLE,
  constants.SQLITE_INSERT,
  constants.SQLITE_REINDEX,
  constants.SQLITE_UPDATE,
]);

const CURRENT_AUTHORITY_SQL = `WITH clock AS MATERIALIZED (
  SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
)
SELECT
  clock.now_ms AS now_ms,
  auth.expires_at_ms AS auth_expires_at_ms,
  auth.provider_expires_at_ms AS provider_expires_at_ms
FROM clock
JOIN main.web_auth_sessions AS auth
  ON auth.org_id = ? COLLATE BINARY
 AND auth.application_id = ? COLLATE BINARY
 AND auth.installation_id = ? COLLATE BINARY
 AND auth.auth_session_id = ? COLLATE BINARY
 AND auth.actor_id = ? COLLATE BINARY
 AND auth.issuer = ? COLLATE BINARY
JOIN main.web_application_installations AS installation
  ON installation.org_id = auth.org_id
 AND installation.application_id = auth.application_id
 AND installation.installation_id = auth.installation_id
JOIN main.platform_actor_identities AS actor
  ON actor.org_id = auth.org_id
 AND actor.actor_id = auth.actor_id
 AND actor.issuer = auth.issuer
WHERE auth.status = 'ACTIVE'
  AND actor.status = 'ACTIVE'
  AND actor.created_at_ms <= clock.now_ms
  AND auth.provider_issued_at_ms <= clock.now_ms
  AND auth.created_at_ms <= clock.now_ms
  AND auth.expires_at_ms > clock.now_ms
  AND auth.provider_expires_at_ms > clock.now_ms
  AND auth.group_subject_count = (
    SELECT COUNT(*)
    FROM main.web_auth_session_subjects AS grouped
    WHERE grouped.org_id = auth.org_id
      AND grouped.application_id = auth.application_id
      AND grouped.installation_id = auth.installation_id
      AND grouped.auth_session_id = auth.auth_session_id
      AND grouped.subject_kind = 'GROUP'
  )
  AND auth.role_subject_count = (
    SELECT COUNT(*)
    FROM main.web_auth_session_subjects AS role_subject
    WHERE role_subject.org_id = auth.org_id
      AND role_subject.application_id = auth.application_id
      AND role_subject.installation_id = auth.installation_id
      AND role_subject.auth_session_id = auth.auth_session_id
      AND role_subject.subject_kind = 'ROLE'
  )
LIMIT 2`;

const ORG_ADMIN_AUTHORIZATION_SQL = `WITH current_subjects(
  precedence, subject_kind, subject_issuer, subject_id
) AS (
  SELECT 0, 'ACTOR', '', ?
  UNION ALL
  SELECT 1, 'GROUP', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'GROUP'
  UNION ALL
  SELECT 2, 'ROLE', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'ROLE'
)
SELECT selector.current_revision AS authorization_revision
FROM current_subjects AS current_subject
JOIN main.platform_org_admin_action_grants AS selector
  ON selector.org_id = ? COLLATE BINARY
 AND selector.action = ? COLLATE BINARY
 AND selector.subject_kind = current_subject.subject_kind COLLATE BINARY
 AND selector.subject_issuer = current_subject.subject_issuer COLLATE BINARY
 AND selector.subject_id = current_subject.subject_id COLLATE BINARY
JOIN main.platform_org_admin_action_grant_revisions AS revision
  ON revision.org_id = selector.org_id
 AND revision.action = selector.action
 AND revision.subject_kind = selector.subject_kind
 AND revision.subject_issuer = selector.subject_issuer
 AND revision.subject_id = selector.subject_id
 AND revision.revision = selector.current_revision
WHERE revision.status = 'ACTIVE'
  AND revision.changed_at_ms <= ?
ORDER BY current_subject.precedence ASC,
         current_subject.subject_issuer COLLATE BINARY ASC,
         current_subject.subject_id COLLATE BINARY ASC
LIMIT 1`;

const INTERACTION_AUTHORIZATION_SQL = `WITH current_subjects(
  precedence, subject_kind, subject_issuer, subject_id
) AS (
  SELECT 0, 'ACTOR', '', ?
  UNION ALL
  SELECT 1, 'GROUP', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'GROUP'
  UNION ALL
  SELECT 2, 'ROLE', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'ROLE'
)
SELECT
  CAST(current_subject.subject_kind AS BLOB) AS matched_subject_kind_bytes,
  CAST(current_subject.subject_issuer AS BLOB) AS matched_subject_issuer_bytes,
  CAST(current_subject.subject_id AS BLOB) AS matched_subject_id_bytes,
  conversation_revision.revision AS conversation_revision,
  membership_revision.revision AS conversation_agent_revision,
  interaction_revision.revision AS authorization_revision
FROM main.web_conversations AS conversation
JOIN main.web_conversation_revisions AS conversation_revision
  ON conversation_revision.org_id = conversation.org_id
 AND conversation_revision.application_id = conversation.application_id
 AND conversation_revision.installation_id = conversation.installation_id
 AND conversation_revision.conversation_id = conversation.conversation_id
 AND conversation_revision.revision = conversation.current_revision
JOIN main.web_conversation_agents AS membership
  ON membership.org_id = conversation.org_id
 AND membership.application_id = conversation.application_id
 AND membership.installation_id = conversation.installation_id
 AND membership.conversation_id = conversation.conversation_id
 AND membership.agent_id = ? COLLATE BINARY
JOIN main.web_conversation_agent_revisions AS membership_revision
  ON membership_revision.org_id = membership.org_id
 AND membership_revision.application_id = membership.application_id
 AND membership_revision.installation_id = membership.installation_id
 AND membership_revision.conversation_id = membership.conversation_id
 AND membership_revision.agent_id = membership.agent_id
 AND membership_revision.revision = membership.current_revision
JOIN main.platform_agents AS agent
  ON agent.org_id = membership.org_id
 AND agent.agent_id = membership.agent_id
JOIN current_subjects AS current_subject
JOIN main.web_interaction_action_grants AS interaction
  ON interaction.org_id = membership.org_id
 AND interaction.application_id = membership.application_id
 AND interaction.installation_id = membership.installation_id
 AND interaction.conversation_id = membership.conversation_id
 AND interaction.agent_id = membership.agent_id
 AND interaction.action = ? COLLATE BINARY
 AND interaction.subject_kind = current_subject.subject_kind COLLATE BINARY
 AND interaction.subject_issuer = current_subject.subject_issuer COLLATE BINARY
 AND interaction.subject_id = current_subject.subject_id COLLATE BINARY
JOIN main.web_interaction_action_grant_revisions AS interaction_revision
  ON interaction_revision.org_id = interaction.org_id
 AND interaction_revision.application_id = interaction.application_id
 AND interaction_revision.installation_id = interaction.installation_id
 AND interaction_revision.conversation_id = interaction.conversation_id
 AND interaction_revision.agent_id = interaction.agent_id
 AND interaction_revision.action = interaction.action
 AND interaction_revision.subject_kind = interaction.subject_kind
 AND interaction_revision.subject_issuer = interaction.subject_issuer
 AND interaction_revision.subject_id = interaction.subject_id
 AND interaction_revision.revision = interaction.current_revision
WHERE conversation.org_id = ? COLLATE BINARY
  AND conversation.application_id = ? COLLATE BINARY
  AND conversation.installation_id = ? COLLATE BINARY
  AND conversation.conversation_id = ? COLLATE BINARY
  AND conversation_revision.status = 'ACTIVE'
  AND membership_revision.status = 'ACTIVE'
  AND agent.status = 'ACTIVE'
  AND interaction_revision.status = 'ACTIVE'
  AND conversation_revision.changed_at_ms <= ?
  AND membership_revision.changed_at_ms <= ?
  AND interaction_revision.changed_at_ms <= ?
ORDER BY current_subject.precedence ASC,
         current_subject.subject_issuer COLLATE BINARY ASC,
         current_subject.subject_id COLLATE BINARY ASC
LIMIT 1`;

const ANY_SELECTABLE_AUTHORIZATION_SQL = `WITH current_subjects(
  precedence, subject_kind, subject_issuer, subject_id
) AS (
  SELECT 0, 'ACTOR', '', ?
  UNION ALL
  SELECT 1, 'GROUP', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'GROUP'
  UNION ALL
  SELECT 2, 'ROLE', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'ROLE'
)
SELECT interaction_revision.revision AS authorization_revision
FROM main.web_conversations AS conversation
JOIN main.web_conversation_revisions AS conversation_revision
  ON conversation_revision.org_id = conversation.org_id
 AND conversation_revision.application_id = conversation.application_id
 AND conversation_revision.installation_id = conversation.installation_id
 AND conversation_revision.conversation_id = conversation.conversation_id
 AND conversation_revision.revision = conversation.current_revision
JOIN main.web_conversation_agents AS membership
  ON membership.org_id = conversation.org_id
 AND membership.application_id = conversation.application_id
 AND membership.installation_id = conversation.installation_id
 AND membership.conversation_id = conversation.conversation_id
JOIN main.web_conversation_agent_revisions AS membership_revision
  ON membership_revision.org_id = membership.org_id
 AND membership_revision.application_id = membership.application_id
 AND membership_revision.installation_id = membership.installation_id
 AND membership_revision.conversation_id = membership.conversation_id
 AND membership_revision.agent_id = membership.agent_id
 AND membership_revision.revision = membership.current_revision
JOIN main.platform_agents AS agent
  ON agent.org_id = membership.org_id
 AND agent.agent_id = membership.agent_id
JOIN current_subjects AS current_subject
JOIN main.web_interaction_action_grants AS interaction
  ON interaction.org_id = membership.org_id
 AND interaction.application_id = membership.application_id
 AND interaction.installation_id = membership.installation_id
 AND interaction.conversation_id = membership.conversation_id
 AND interaction.agent_id = membership.agent_id
 AND interaction.action = 'AGENT_SELECT'
 AND interaction.subject_kind = current_subject.subject_kind COLLATE BINARY
 AND interaction.subject_issuer = current_subject.subject_issuer COLLATE BINARY
 AND interaction.subject_id = current_subject.subject_id COLLATE BINARY
JOIN main.web_interaction_action_grant_revisions AS interaction_revision
  ON interaction_revision.org_id = interaction.org_id
 AND interaction_revision.application_id = interaction.application_id
 AND interaction_revision.installation_id = interaction.installation_id
 AND interaction_revision.conversation_id = interaction.conversation_id
 AND interaction_revision.agent_id = interaction.agent_id
 AND interaction_revision.action = interaction.action
 AND interaction_revision.subject_kind = interaction.subject_kind
 AND interaction_revision.subject_issuer = interaction.subject_issuer
 AND interaction_revision.subject_id = interaction.subject_id
 AND interaction_revision.revision = interaction.current_revision
WHERE conversation.org_id = ? COLLATE BINARY
  AND conversation.application_id = ? COLLATE BINARY
  AND conversation.installation_id = ? COLLATE BINARY
  AND conversation.conversation_id = ? COLLATE BINARY
  AND conversation_revision.status = 'ACTIVE'
  AND membership_revision.status = 'ACTIVE'
  AND agent.status = 'ACTIVE'
  AND interaction_revision.status = 'ACTIVE'
  AND conversation_revision.changed_at_ms <= ?
  AND membership_revision.changed_at_ms <= ?
  AND interaction_revision.changed_at_ms <= ?
ORDER BY membership.agent_id COLLATE BINARY ASC,
         current_subject.precedence ASC,
         current_subject.subject_issuer COLLATE BINARY ASC,
         current_subject.subject_id COLLATE BINARY ASC
LIMIT 1`;

const ADMIN_AGENT_LIST_SQL = `SELECT
  CAST(agent.agent_id AS BLOB) AS agent_id_bytes,
  CAST(agent.display_name AS BLOB) AS display_name_bytes,
  CAST(agent.status AS BLOB) AS status_bytes,
  agent.current_config_version AS current_config_version,
  agent.next_config_version AS next_config_version,
  agent.row_version AS row_version
FROM main.platform_agents AS agent
WHERE agent.org_id = ? COLLATE BINARY
  AND agent.status = 'ACTIVE'
  AND agent.created_at_ms <= ?
  AND agent.updated_at_ms <= ?
  AND agent.agent_id COLLATE BINARY > ? COLLATE BINARY
ORDER BY agent.agent_id COLLATE BINARY ASC
LIMIT ?`;

const ADMIN_AGENT_ROOT_SQL = `SELECT
  CAST(agent.agent_id AS BLOB) AS agent_id_bytes,
  CAST(agent.display_name AS BLOB) AS display_name_bytes,
  CAST(agent.status AS BLOB) AS status_bytes,
  agent.current_config_version AS current_config_version,
  agent.next_config_version AS next_config_version,
  agent.row_version AS row_version
FROM main.platform_agents AS agent
WHERE agent.org_id = ? COLLATE BINARY
  AND agent.agent_id = ? COLLATE BINARY
  AND agent.status = 'ACTIVE'
  AND agent.created_at_ms <= ?
  AND agent.updated_at_ms <= ?
LIMIT 2`;

const CURRENT_CONFIGURATION_SQL = `SELECT
  configuration.config_version AS config_version,
  CAST(configuration.configuration_digest AS BLOB) AS configuration_digest_bytes,
  CAST(configuration.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_bytes
FROM main.platform_agent_config_versions AS configuration
WHERE configuration.org_id = ? COLLATE BINARY
  AND configuration.agent_id = ? COLLATE BINARY
  AND configuration.config_version = ?
  AND configuration.created_at_ms <= ?
LIMIT 2`;

const CURRENT_AGENT_ADMIN_GRANTS_SQL = `WITH current_subjects(
  precedence, subject_kind, subject_issuer, subject_id
) AS (
  SELECT 0, 'ACTOR', '', ?
  UNION ALL
  SELECT 1, 'GROUP', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'GROUP'
  UNION ALL
  SELECT 2, 'ROLE', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'ROLE'
)
SELECT
  CAST(selector.action AS BLOB) AS target_action_bytes,
  CAST(selector.subject_kind AS BLOB) AS subject_kind_bytes,
  CAST(selector.subject_issuer AS BLOB) AS subject_issuer_bytes,
  CAST(selector.subject_id AS BLOB) AS subject_id_bytes,
  CAST(revision.status AS BLOB) AS status_bytes,
  revision.revision AS revision
FROM current_subjects AS current_subject
JOIN main.platform_agent_admin_action_grants AS selector
  ON selector.org_id = ? COLLATE BINARY
 AND selector.agent_id = ? COLLATE BINARY
 AND selector.subject_kind = current_subject.subject_kind COLLATE BINARY
 AND selector.subject_issuer = current_subject.subject_issuer COLLATE BINARY
 AND selector.subject_id = current_subject.subject_id COLLATE BINARY
JOIN main.platform_agent_admin_action_grant_revisions AS revision
  ON revision.org_id = selector.org_id
 AND revision.agent_id = selector.agent_id
 AND revision.action = selector.action
 AND revision.subject_kind = selector.subject_kind
 AND revision.subject_issuer = selector.subject_issuer
 AND revision.subject_id = selector.subject_id
 AND revision.revision = selector.current_revision
ORDER BY selector.action COLLATE BINARY ASC,
         selector.subject_kind COLLATE BINARY ASC,
         selector.subject_issuer COLLATE BINARY ASC,
         selector.subject_id COLLATE BINARY ASC`;

const SELECTED_CONVERSATION_SQL = `SELECT
  CAST(conversation.conversation_id AS BLOB) AS conversation_id_bytes,
  CAST(revision.status AS BLOB) AS status_bytes,
  revision.revision AS revision
FROM main.web_conversations AS conversation
JOIN main.web_conversation_revisions AS revision
  ON revision.org_id = conversation.org_id
 AND revision.application_id = conversation.application_id
 AND revision.installation_id = conversation.installation_id
 AND revision.conversation_id = conversation.conversation_id
 AND revision.revision = conversation.current_revision
WHERE conversation.org_id = ? COLLATE BINARY
  AND conversation.application_id = ? COLLATE BINARY
  AND conversation.installation_id = ? COLLATE BINARY
  AND conversation.conversation_id = ? COLLATE BINARY
  AND revision.changed_at_ms <= ?
LIMIT 2`;

const SELECTED_MEMBERSHIP_SQL = `SELECT
  CAST(revision.status AS BLOB) AS status_bytes,
  revision.revision AS revision
FROM main.web_conversation_agents AS membership
JOIN main.web_conversation_agent_revisions AS revision
  ON revision.org_id = membership.org_id
 AND revision.application_id = membership.application_id
 AND revision.installation_id = membership.installation_id
 AND revision.conversation_id = membership.conversation_id
 AND revision.agent_id = membership.agent_id
 AND revision.revision = membership.current_revision
WHERE membership.org_id = ? COLLATE BINARY
  AND membership.application_id = ? COLLATE BINARY
  AND membership.installation_id = ? COLLATE BINARY
  AND membership.conversation_id = ? COLLATE BINARY
  AND membership.agent_id = ? COLLATE BINARY
  AND revision.changed_at_ms <= ?
LIMIT 2`;

const CURRENT_INTERACTION_GRANTS_SQL = `WITH current_subjects(
  precedence, subject_kind, subject_issuer, subject_id
) AS (
  SELECT 0, 'ACTOR', '', ?
  UNION ALL
  SELECT 1, 'GROUP', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'GROUP'
  UNION ALL
  SELECT 2, 'ROLE', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'ROLE'
)
SELECT
  CAST(selector.action AS BLOB) AS target_action_bytes,
  CAST(selector.subject_kind AS BLOB) AS subject_kind_bytes,
  CAST(selector.subject_issuer AS BLOB) AS subject_issuer_bytes,
  CAST(selector.subject_id AS BLOB) AS subject_id_bytes,
  CAST(revision.status AS BLOB) AS status_bytes,
  revision.revision AS revision
FROM current_subjects AS current_subject
JOIN main.web_interaction_action_grants AS selector
  ON selector.org_id = ? COLLATE BINARY
 AND selector.application_id = ? COLLATE BINARY
 AND selector.installation_id = ? COLLATE BINARY
 AND selector.conversation_id = ? COLLATE BINARY
 AND selector.agent_id = ? COLLATE BINARY
 AND selector.subject_kind = current_subject.subject_kind COLLATE BINARY
 AND selector.subject_issuer = current_subject.subject_issuer COLLATE BINARY
 AND selector.subject_id = current_subject.subject_id COLLATE BINARY
JOIN main.web_interaction_action_grant_revisions AS revision
  ON revision.org_id = selector.org_id
 AND revision.application_id = selector.application_id
 AND revision.installation_id = selector.installation_id
 AND revision.conversation_id = selector.conversation_id
 AND revision.agent_id = selector.agent_id
 AND revision.action = selector.action
 AND revision.subject_kind = selector.subject_kind
 AND revision.subject_issuer = selector.subject_issuer
 AND revision.subject_id = selector.subject_id
 AND revision.revision = selector.current_revision
ORDER BY selector.action COLLATE BINARY ASC,
         selector.subject_kind COLLATE BINARY ASC,
         selector.subject_issuer COLLATE BINARY ASC,
         selector.subject_id COLLATE BINARY ASC`;

const SELECTABLE_AGENT_LIST_SQL = `WITH current_subjects(
  subject_kind, subject_issuer, subject_id
) AS (
  SELECT 'ACTOR', '', ?
  UNION ALL
  SELECT 'GROUP', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'GROUP'
  UNION ALL
  SELECT 'ROLE', ?, subject.subject_id
  FROM main.web_auth_session_subjects AS subject
  WHERE subject.org_id = ? COLLATE BINARY
    AND subject.application_id = ? COLLATE BINARY
    AND subject.installation_id = ? COLLATE BINARY
    AND subject.auth_session_id = ? COLLATE BINARY
    AND subject.subject_kind = 'ROLE'
)
SELECT
  CAST(agent.agent_id AS BLOB) AS agent_id_bytes,
  CAST(agent.display_name AS BLOB) AS display_name_bytes,
  configuration.config_version AS config_version,
  CAST(configuration.configuration_digest AS BLOB) AS configuration_digest_bytes,
  CAST(configuration.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_bytes
FROM main.web_conversations AS conversation
JOIN main.web_conversation_revisions AS conversation_revision
  ON conversation_revision.org_id = conversation.org_id
 AND conversation_revision.application_id = conversation.application_id
 AND conversation_revision.installation_id = conversation.installation_id
 AND conversation_revision.conversation_id = conversation.conversation_id
 AND conversation_revision.revision = conversation.current_revision
JOIN main.web_conversation_agents AS membership
  ON membership.org_id = conversation.org_id
 AND membership.application_id = conversation.application_id
 AND membership.installation_id = conversation.installation_id
 AND membership.conversation_id = conversation.conversation_id
JOIN main.web_conversation_agent_revisions AS membership_revision
  ON membership_revision.org_id = membership.org_id
 AND membership_revision.application_id = membership.application_id
 AND membership_revision.installation_id = membership.installation_id
 AND membership_revision.conversation_id = membership.conversation_id
 AND membership_revision.agent_id = membership.agent_id
 AND membership_revision.revision = membership.current_revision
JOIN main.platform_agents AS agent
  ON agent.org_id = membership.org_id
 AND agent.agent_id = membership.agent_id
JOIN main.platform_agent_config_versions AS configuration
  ON configuration.org_id = agent.org_id
 AND configuration.agent_id = agent.agent_id
 AND configuration.config_version = agent.current_config_version
WHERE conversation.org_id = ? COLLATE BINARY
  AND conversation.application_id = ? COLLATE BINARY
  AND conversation.installation_id = ? COLLATE BINARY
  AND conversation.conversation_id = ? COLLATE BINARY
  AND conversation_revision.status = 'ACTIVE'
  AND membership_revision.status = 'ACTIVE'
  AND conversation_revision.changed_at_ms <= ?
  AND membership_revision.changed_at_ms <= ?
  AND agent.status = 'ACTIVE'
  AND agent.agent_id COLLATE BINARY > ? COLLATE BINARY
  AND EXISTS (
    SELECT 1
    FROM current_subjects AS current_subject
    JOIN main.web_interaction_action_grants AS selector
      ON selector.org_id = membership.org_id
     AND selector.application_id = membership.application_id
     AND selector.installation_id = membership.installation_id
     AND selector.conversation_id = membership.conversation_id
     AND selector.agent_id = membership.agent_id
     AND selector.action = 'AGENT_SELECT'
     AND selector.subject_kind = current_subject.subject_kind COLLATE BINARY
     AND selector.subject_issuer = current_subject.subject_issuer COLLATE BINARY
     AND selector.subject_id = current_subject.subject_id COLLATE BINARY
    JOIN main.web_interaction_action_grant_revisions AS revision
      ON revision.org_id = selector.org_id
     AND revision.application_id = selector.application_id
     AND revision.installation_id = selector.installation_id
     AND revision.conversation_id = selector.conversation_id
     AND revision.agent_id = selector.agent_id
     AND revision.action = selector.action
     AND revision.subject_kind = selector.subject_kind
     AND revision.subject_issuer = selector.subject_issuer
     AND revision.subject_id = selector.subject_id
     AND revision.revision = selector.current_revision
    WHERE revision.status = 'ACTIVE'
      AND revision.changed_at_ms <= ?
  )
ORDER BY agent.agent_id COLLATE BINARY ASC
LIMIT ?`;

const SESSION_LIST_SQL = `SELECT
  CAST(session.session_id AS BLOB) AS session_id_bytes,
  CAST(session.agent_id AS BLOB) AS agent_id_bytes,
  CASE WHEN session.title IS NULL THEN NULL ELSE CAST(session.title AS BLOB) END AS title_bytes,
  CAST(session.status AS BLOB) AS status_bytes,
  session.created_config_version AS created_config_version,
  CAST(session.created_configuration_digest AS BLOB) AS created_configuration_digest_bytes,
  CAST(session.created_resolved_bundle_digest AS BLOB) AS created_resolved_bundle_digest_bytes,
  session.created_at_ms AS created_at_ms
FROM main.web_session_bindings AS binding
JOIN main.platform_sessions AS session
  ON session.org_id = binding.org_id
 AND session.agent_id = binding.agent_id
 AND session.session_id = binding.session_id
WHERE binding.org_id = ? COLLATE BINARY
  AND binding.application_id = ? COLLATE BINARY
  AND binding.installation_id = ? COLLATE BINARY
  AND binding.conversation_id = ? COLLATE BINARY
  AND binding.agent_id = ? COLLATE BINARY
  AND session.status = 'ACTIVE'
  AND session.created_at_ms <= ?
  AND binding.session_id COLLATE BINARY > ? COLLATE BINARY
ORDER BY binding.session_id COLLATE BINARY ASC
LIMIT ?`;

const OPEN_SESSION_SQL = `SELECT
  CAST(session.session_id AS BLOB) AS session_id_bytes,
  CAST(session.agent_id AS BLOB) AS agent_id_bytes,
  CASE WHEN session.title IS NULL THEN NULL ELSE CAST(session.title AS BLOB) END AS title_bytes,
  CAST(session.status AS BLOB) AS status_bytes,
  session.created_config_version AS created_config_version,
  CAST(session.created_configuration_digest AS BLOB) AS created_configuration_digest_bytes,
  CAST(session.created_resolved_bundle_digest AS BLOB) AS created_resolved_bundle_digest_bytes,
  session.created_at_ms AS created_at_ms,
  CAST(binding.application_id AS BLOB) AS application_id_bytes,
  CAST(binding.installation_id AS BLOB) AS installation_id_bytes,
  CAST(binding.conversation_id AS BLOB) AS conversation_id_bytes
FROM main.web_session_bindings AS binding
JOIN main.platform_sessions AS session
  ON session.org_id = binding.org_id
 AND session.agent_id = binding.agent_id
 AND session.session_id = binding.session_id
WHERE binding.org_id = ? COLLATE BINARY
  AND binding.application_id = ? COLLATE BINARY
  AND binding.installation_id = ? COLLATE BINARY
  AND binding.conversation_id = ? COLLATE BINARY
  AND binding.agent_id = ? COLLATE BINARY
  AND binding.session_id = ? COLLATE BINARY
  AND session.status = 'ACTIVE'
  AND session.created_at_ms <= ?
LIMIT 2`;

export interface RegistryAdminPolicyV12LiveReaderSqliteFactoryInput {
  readonly openFreshLiveReaderConnection: () => unknown;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}

function fail(code: RegistryWriterErrorCodeV12, message: string): never {
  throw new RegistryWriterErrorV12(code, message);
}

function isScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      if (index + 1 >= value.length) return false;
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function requireText(
  value: unknown,
  minimumBytes: number,
  maximumBytes: number,
  label: string,
): string {
  if (typeof value !== "string" || !isScalarText(value) || value.includes("\0")) {
    fail("INVALID_INPUT", `${label} is not canonical Unicode-scalar text`);
  }
  const length = textEncoder.encode(value).byteLength;
  if (length < minimumBytes || length > maximumBytes) {
    fail("INVALID_INPUT", `${label} is outside its byte domain`);
  }
  return value;
}

function requirePlatformId(value: unknown, prefix: "agt_" | "cnv_" | "ses_" | "ins_" | "was_" | "act_"): string {
  if (
    typeof value !== "string" ||
    value.length !== 26 ||
    !value.startsWith(prefix) ||
    !/^[A-Za-z0-9_-]{22}$/.test(value.slice(4))
  ) {
    fail("INVALID_INPUT", "platform id is not canonical");
  }
  return value;
}

function exactInputRecord(
  value: unknown,
  keys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" ||
    value === null ||
    Object.getPrototypeOf(value) !== null ||
    !Object.isFrozen(value)
  ) {
    fail("INVALID_INPUT", "reader input must be a frozen null-prototype data record");
  }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const ownKeys = Reflect.ownKeys(descriptors);
  if (
    ownKeys.length !== keys.length ||
    ownKeys.some((key, index) => typeof key !== "string" || key !== keys[index])
  ) {
    fail("INVALID_INPUT", "reader input property order or set is invalid");
  }
  const captured = Object.create(null) as Record<string, unknown>;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true ||
      descriptor.configurable !== false ||
      descriptor.writable !== false
    ) {
      fail("INVALID_INPUT", "reader input property descriptor is invalid");
    }
    Object.defineProperty(captured, key, {
      value: descriptor.value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(captured);
}

function frozenRecord<T>(entries: readonly (readonly [string, unknown])[]): T {
  const result = Object.create(null) as Record<string, unknown>;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(result) as T;
}

function requirePageSize(value: unknown): number | null {
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 100) {
    fail("INVALID_INPUT", "pageSize must be null or an integer from 1 through 100");
  }
  return value;
}

function requireContext(value: RegistryAuthenticatedRequestContextV12): RegistryAuthenticatedRequestContextV12 {
  requireText(value.orgId, 1, 1_024, "request organization");
  requireText(value.applicationId, 1, 1_024, "request application");
  requirePlatformId(value.installationId, "ins_");
  requirePlatformId(value.authSessionId, "was_");
  requirePlatformId(value.actorId, "act_");
  requireText(value.providerIssuer, 1, 1_024, "request provider issuer");
  if (typeof value.expiresAtMs !== "bigint" || value.expiresAtMs < 0n || value.expiresAtMs > INT64_MAX) {
    fail("UNAUTHENTICATED", "request-context expiry is invalid");
  }
  return value;
}

function copyRegistryRequestRoot(value: unknown): Uint8Array {
  if (typeof value !== "object" || value === null) {
    fail("INVALID_INPUT", "registryRequestRoot must be exactly 32 bytes");
  }
  const view = value as Uint8Array;
  if (Object.getPrototypeOf(view) !== Uint8Array.prototype || view.byteLength !== 32) {
    fail("INVALID_INPUT", "registryRequestRoot must be exactly 32 bytes");
  }
  if (
    !(view.buffer instanceof ArrayBuffer) ||
    (view.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    fail("INVALID_INPUT", "registryRequestRoot must use a fixed private ArrayBuffer");
  }
  return new Uint8Array(view);
}

function u32(value: number): Uint8Array {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value, false);
  return bytes;
}

function u64(value: bigint): Uint8Array {
  const bytes = new Uint8Array(8);
  new DataView(bytes.buffer).setBigUint64(0, value, false);
  return bytes;
}

function concatenate(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (const part of parts) length += part.byteLength;
  const result = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.byteLength;
  }
  return result;
}

function frameText(value: string): Uint8Array {
  const bytes = textEncoder.encode(value);
  return concatenate([u32(bytes.byteLength), bytes]);
}

class CursorReader {
  readonly #bytes: Uint8Array;
  #offset = 0;

  constructor(bytes: Uint8Array) {
    this.#bytes = bytes;
  }

  byte(): number {
    if (this.#offset >= this.#bytes.byteLength) throw new Error("cursor truncated");
    return this.#bytes[this.#offset++]!;
  }

  u32(): number {
    if (this.#bytes.byteLength - this.#offset < 4) throw new Error("cursor truncated");
    const value = new DataView(
      this.#bytes.buffer,
      this.#bytes.byteOffset + this.#offset,
      4,
    ).getUint32(0, false);
    this.#offset += 4;
    return value;
  }

  u64(): bigint {
    if (this.#bytes.byteLength - this.#offset < 8) throw new Error("cursor truncated");
    const value = new DataView(
      this.#bytes.buffer,
      this.#bytes.byteOffset + this.#offset,
      8,
    ).getBigUint64(0, false);
    this.#offset += 8;
    return value;
  }

  text(maximumBytes: number): string {
    const length = this.u32();
    if (length > maximumBytes || this.#bytes.byteLength - this.#offset < length) {
      throw new Error("cursor text length invalid");
    }
    const bytes = this.#bytes.subarray(this.#offset, this.#offset + length);
    this.#offset += length;
    const value = fatalTextDecoder.decode(bytes);
    if (!isScalarText(value) || value.includes("\0") || textEncoder.encode(value).byteLength !== length) {
      throw new Error("cursor text invalid");
    }
    return value;
  }

  done(): boolean {
    return this.#offset === this.#bytes.byteLength;
  }
}

function cursorScope(tag: CursorTag, conversationId: string | null, agentId: string | null): Uint8Array {
  if (tag === 0x01) return new Uint8Array(0);
  if (conversationId === null) throw new TypeError("cursor conversation scope missing");
  if (tag === 0x02) return frameText(conversationId);
  if (agentId === null) throw new TypeError("cursor Agent scope missing");
  return concatenate([frameText(conversationId), frameText(agentId)]);
}

function cursorClaims(
  tag: CursorTag,
  request: RegistryAuthenticatedRequestContextV12,
  conversationId: string | null,
  agentId: string | null,
  pageSize: number,
  lastBinaryId: string,
  issuedAtMs: bigint,
  expiresAtMs: bigint,
): Uint8Array {
  const scope = cursorScope(tag, conversationId, agentId);
  return concatenate([
    new Uint8Array([0x01, tag]),
    frameText(request.orgId),
    frameText(request.applicationId),
    frameText(request.installationId),
    frameText(request.authSessionId),
    frameText(request.actorId),
    u32(scope.byteLength),
    scope,
    u64(BigInt(pageSize)),
    frameText(lastBinaryId),
    u64(issuedAtMs),
    u64(expiresAtMs),
  ]);
}

function cursorMac(cursorKey: Uint8Array, claims: Uint8Array): Uint8Array {
  return new Uint8Array(
    createHmac("sha256", cursorKey)
      .update(CURSOR_MAC_DOMAIN)
      .update(u32(claims.byteLength))
      .update(claims)
      .digest(),
  );
}

function issueCursor(
  cursorKey: Uint8Array,
  tag: CursorTag,
  request: RegistryAuthenticatedRequestContextV12,
  conversationId: string | null,
  agentId: string | null,
  pageSize: number,
  lastBinaryId: string,
  authority: CurrentAuthority,
): string {
  const expiresAtMs = [
    authority.nowMs + CURSOR_TTL_MS,
    authority.authorityExpiresAtMs,
    request.expiresAtMs,
  ].reduce((left, right) => left < right ? left : right);
  if (expiresAtMs <= authority.nowMs) {
    fail("UNAUTHENTICATED", "request authority expires before cursor issue");
  }
  const claims = cursorClaims(
    tag,
    request,
    conversationId,
    agentId,
    pageSize,
    lastBinaryId,
    authority.nowMs,
    expiresAtMs,
  );
  if (claims.byteLength > MAX_CURSOR_CLAIMS_BYTES) {
    fail("INVALID_INPUT", "cursor claims exceed their exact structural cap");
  }
  return `${CURSOR_PREFIX}${Buffer.from(claims).toString("base64url")}.${
    Buffer.from(cursorMac(cursorKey, claims)).toString("base64url")
  }`;
}

function acceptCursor(
  cursorKey: Uint8Array,
  value: unknown,
  tag: CursorTag,
  request: RegistryAuthenticatedRequestContextV12,
  conversationId: string | null,
  agentId: string | null,
  requestedPageSize: number | null,
): AcceptedCursor | null {
  if (value === null) return null;
  try {
    if (
      typeof value !== "string" ||
      value.length < 51 ||
      value.length > CURSOR_MAX_TOKEN_CHARACTERS ||
      !value.startsWith(CURSOR_PREFIX) ||
      !/^[\x00-\x7f]+$/.test(value)
    ) {
      throw new Error("cursor grammar invalid");
    }
    const dot = value.indexOf(".", CURSOR_PREFIX.length);
    if (dot < 0 || dot !== value.lastIndexOf(".")) {
      throw new Error("cursor must contain exactly one dot");
    }
    const claimsText = value.slice(CURSOR_PREFIX.length, dot);
    const macText = value.slice(dot + 1);
    if (
      claimsText.length < 2 ||
      claimsText.length > MAX_CURSOR_CLAIMS_BASE64URL ||
      macText.length !== 43 ||
      !/^[A-Za-z0-9_-]+$/.test(claimsText) ||
      !/^[A-Za-z0-9_-]+$/.test(macText) ||
      claimsText.length % 4 === 1 ||
      macText.length % 4 === 1
    ) {
      throw new Error("cursor base64url invalid");
    }
    const claims = new Uint8Array(Buffer.from(claimsText, "base64url"));
    const suppliedMac = new Uint8Array(Buffer.from(macText, "base64url"));
    if (
      claims.byteLength < 1 ||
      claims.byteLength > MAX_CURSOR_CLAIMS_BYTES ||
      suppliedMac.byteLength !== CURSOR_MAC_BYTES ||
      Buffer.from(claims).toString("base64url") !== claimsText ||
      Buffer.from(suppliedMac).toString("base64url") !== macText
    ) {
      throw new Error("cursor base64url noncanonical");
    }
    const expectedMac = cursorMac(cursorKey, claims);
    if (!timingSafeEqual(suppliedMac, expectedMac)) throw new Error("cursor MAC invalid");

    const reader = new CursorReader(claims);
    if (reader.byte() !== 0x01 || reader.byte() !== tag) throw new Error("cursor route invalid");
    if (reader.text(1_024) !== request.orgId) throw new Error("cursor organization invalid");
    if (reader.text(1_024) !== request.applicationId) throw new Error("cursor application invalid");
    if (reader.text(26) !== request.installationId) throw new Error("cursor installation invalid");
    if (reader.text(26) !== request.authSessionId) throw new Error("cursor auth session invalid");
    if (reader.text(26) !== request.actorId) throw new Error("cursor actor invalid");
    const scopeLength = reader.u32();
    const expectedScope = cursorScope(tag, conversationId, agentId);
    if (scopeLength !== expectedScope.byteLength) throw new Error("cursor scope length invalid");
    const actualScope = new Uint8Array(scopeLength);
    for (let index = 0; index < scopeLength; index += 1) actualScope[index] = reader.byte();
    if (!timingSafeEqual(actualScope, expectedScope)) throw new Error("cursor scope invalid");
    const pageSizeBigInt = reader.u64();
    if (pageSizeBigInt < 1n || pageSizeBigInt > 100n) throw new Error("cursor page size invalid");
    const pageSize = Number(pageSizeBigInt);
    if (requestedPageSize !== null && requestedPageSize !== pageSize) {
      throw new Error("cursor page size binding invalid");
    }
    const lastBinaryId = reader.text(26);
    requirePlatformId(lastBinaryId, tag === 0x03 ? "ses_" : "agt_");
    const issuedAtMs = reader.u64();
    const expiresAtMs = reader.u64();
    if (
      !reader.done() ||
      issuedAtMs > INT64_MAX ||
      expiresAtMs > INT64_MAX ||
      issuedAtMs >= expiresAtMs ||
      expiresAtMs - issuedAtMs > CURSOR_TTL_MS
    ) {
      throw new Error("cursor time or trailing bytes invalid");
    }
    return Object.freeze({ tag, pageSize, lastBinaryId, issuedAtMs, expiresAtMs });
  } catch (cause) {
    if (cause instanceof RegistryWriterErrorV12) {
      fail("INVALID_CURSOR", "cursor claims are invalid");
    }
    fail("INVALID_CURSOR", "cursor is invalid");
  }
}

function bindingsForCurrentSubjects(request: RegistryAuthenticatedRequestContextV12): readonly SqlBinding[] {
  return [
    request.actorId,
    request.providerIssuer,
    request.orgId,
    request.applicationId,
    request.installationId,
    request.authSessionId,
    request.providerIssuer,
    request.orgId,
    request.applicationId,
    request.installationId,
    request.authSessionId,
  ];
}

function all(database: DatabaseSync, sql: string, bindings: readonly SqlBinding[]): readonly SqlRow[] {
  return database.prepare(sql).all(...bindings) as readonly SqlRow[];
}

function one(database: DatabaseSync, sql: string, bindings: readonly SqlBinding[]): SqlRow | undefined {
  return database.prepare(sql).get(...bindings) as SqlRow | undefined;
}

function readBigInt(row: SqlRow, key: string, minimum: bigint): bigint {
  const value = row[key];
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not an exact INTEGER`);
  }
  return value;
}

function readNullableBigInt(row: SqlRow, key: string, minimum: bigint): bigint | null {
  const value = row[key];
  if (value === null) return null;
  return readBigInt(row, key, minimum);
}

function readStoredText(
  row: SqlRow,
  key: string,
  minimumBytes: number,
  maximumBytes: number,
): string {
  const value = row[key];
  if (!(value instanceof Uint8Array) || value.byteLength < minimumBytes || value.byteLength > maximumBytes) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not bounded TEXT bytes`);
  }
  try {
    const decoded = fatalTextDecoder.decode(value);
    if (
      !isScalarText(decoded) ||
      decoded.includes("\0") ||
      textEncoder.encode(decoded).byteLength !== value.byteLength
    ) {
      throw new Error("stored text is not canonical UTF-8");
    }
    return decoded;
  } catch {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not exact UTF-8 TEXT`);
  }
}

function readNullableStoredText(
  row: SqlRow,
  key: string,
  minimumBytes: number,
  maximumBytes: number,
): string | null {
  return row[key] === null ? null : readStoredText(row, key, minimumBytes, maximumBytes);
}

function readStoredPlatformId(row: SqlRow, key: string, prefix: "agt_" | "cnv_" | "ses_" | "ins_"): string {
  const value = readStoredText(row, key, 26, 26);
  if (!value.startsWith(prefix) || !/^[A-Za-z0-9_-]{22}$/.test(value.slice(4))) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not a canonical platform id`);
  }
  return value;
}

function readDigest(row: SqlRow, key: string): string {
  const value = readStoredText(row, key, 64, 64);
  if (!/^[0-9a-f]{64}$/.test(value)) {
    fail("CORRUPT_STORED_STATE", `stored ${key} is not a lowercase SHA-256 digest`);
  }
  return value;
}

function requireSingleRow(rows: readonly SqlRow[], absentCode: "NOT_FOUND" | "UNAUTHENTICATED", absentMessage: string): SqlRow {
  if (rows.length === 0) fail(absentCode, absentMessage);
  if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "stored exact selector is not cardinality one");
  return rows[0]!;
}

function configureReadConnection(database: DatabaseSync): void {
  database.exec(`PRAGMA foreign_keys = ON;
PRAGMA recursive_triggers = ON;
PRAGMA ignore_check_constraints = OFF;
PRAGMA defer_foreign_keys = OFF;
PRAGMA trusted_schema = OFF;
PRAGMA query_only = ON;`);
  const expected = [
    ["foreign_keys", 1n],
    ["recursive_triggers", 1n],
    ["ignore_check_constraints", 0n],
    ["defer_foreign_keys", 0n],
    ["trusted_schema", 0n],
    ["query_only", 1n],
  ] as const;
  for (const [pragma, expectedValue] of expected) {
    const row = database.prepare(`PRAGMA ${pragma}`).get() as SqlRow | undefined;
    if (row?.[pragma] !== expectedValue) {
      fail("UNAVAILABLE", `SQLite read role rejected PRAGMA ${pragma}`);
    }
  }
  const databases = database.prepare("PRAGMA database_list").all() as SqlRow[];
  if (databases.length !== 1 || databases[0]?.name !== "main") {
    fail("UNAVAILABLE", "SQLite read role has an unexpected attached namespace");
  }
  database.setAuthorizer((actionCode) =>
    forbiddenAuthorizerActions.has(actionCode) ? constants.SQLITE_DENY : constants.SQLITE_OK
  );
}

function withReadSnapshot<T>(
  openFreshLiveReaderConnection: () => unknown,
  seenConnections: WeakSet<DatabaseSync>,
  body: (database: DatabaseSync) => T,
): T {
  let database: DatabaseSync | undefined;
  let transactionOpen = false;
  let result: T | undefined;
  let primary: unknown;
  try {
    let opened: unknown;
    try {
      opened = Reflect.apply(openFreshLiveReaderConnection, undefined, []);
    } catch {
      fail("UNAVAILABLE", "SQLite live-reader connection could not be opened");
    }
    if (
      !(opened instanceof DatabaseSync) ||
      Object.getPrototypeOf(opened) !== DatabaseSync.prototype ||
      !opened.isOpen || opened.isTransaction || seenConnections.has(opened)
    ) {
      fail("UNAVAILABLE", "SQLite live-reader opener returned a non-fresh connection");
    }
    database = opened;
    seenConnections.add(database);
    configureReadConnection(database);
    database.exec("BEGIN");
    transactionOpen = true;
    result = body(database);
  } catch (cause) {
    primary = cause;
  }

  const cleanupFailures: string[] = [];
  if (database !== undefined) {
    if (transactionOpen) {
      try {
        database.exec("ROLLBACK");
      } catch {
        cleanupFailures.push("ROLLBACK");
      }
    }
    try {
      database.close();
    } catch {
      cleanupFailures.push("CLOSE");
    }
  }
  const attachCleanupEvidence = (error: RegistryWriterErrorV12): RegistryWriterErrorV12 => {
    if (cleanupFailures.length !== 0) {
      Object.defineProperty(error, "cause", {
        value: new AggregateError(
          cleanupFailures.map((stage) => new Error(`SQLite live-reader ${stage} cleanup failed`)),
          "SQLite live-reader cleanup failure evidence",
        ),
        enumerable: false,
        configurable: false,
        writable: false,
      });
    }
    return error;
  };
  if (primary !== undefined) {
    if (primary instanceof RegistryWriterErrorV12) {
      throw attachCleanupEvidence(primary);
    }
    throw attachCleanupEvidence(
      new RegistryWriterErrorV12("UNAVAILABLE", "SQLite live read was unavailable"),
    );
  }
  if (cleanupFailures.length !== 0) {
    throw attachCleanupEvidence(
      new RegistryWriterErrorV12("UNAVAILABLE", "SQLite live-read cleanup failed"),
    );
  }
  return result as T;
}

function currentAuthority(database: DatabaseSync, request: RegistryAuthenticatedRequestContextV12): CurrentAuthority {
  const rows = all(database, CURRENT_AUTHORITY_SQL, [
    request.orgId,
    request.applicationId,
    request.installationId,
    request.authSessionId,
    request.actorId,
    request.providerIssuer,
  ]);
  const row = requireSingleRow(rows, "UNAUTHENTICATED", "current Registry request identity is unavailable");
  const nowMs = readBigInt(row, "now_ms", 0n);
  const authExpiresAtMs = readBigInt(row, "auth_expires_at_ms", 0n);
  const providerExpiresAtMs = readBigInt(row, "provider_expires_at_ms", 0n);
  if (request.expiresAtMs <= nowMs) {
    fail("UNAUTHENTICATED", "request-context authority has expired");
  }
  return Object.freeze({
    nowMs,
    authorityExpiresAtMs: authExpiresAtMs < providerExpiresAtMs
      ? authExpiresAtMs
      : providerExpiresAtMs,
  });
}

function requireCursorCurrent(cursor: AcceptedCursor | null, authority: CurrentAuthority): void {
  if (cursor !== null && authority.nowMs >= cursor.expiresAtMs) {
    fail("CURSOR_EXPIRED", "live cursor has expired");
  }
}

function requireOrgAdminAuthorization(
  database: DatabaseSync,
  request: RegistryAuthenticatedRequestContextV12,
  action: "ADMIN_AGENT_LIST" | "ADMIN_AGENT_READ",
  nowMs: bigint,
): void {
  const row = one(database, ORG_ADMIN_AUTHORIZATION_SQL, [
    ...bindingsForCurrentSubjects(request),
    request.orgId,
    action,
    nowMs,
  ]);
  if (row === undefined) fail("FORBIDDEN", `current request is not authorized for ${action}`);
  readBigInt(row, "authorization_revision", 1n);
}

function requireInteractionAuthorization(
  database: DatabaseSync,
  request: RegistryAuthenticatedRequestContextV12,
  conversationId: string,
  agentId: string,
  action: "SESSION_LIST" | "SESSION_OPEN" | "SESSION_MESSAGE",
  nowMs: bigint,
): InteractionAuthorization {
  const row = one(database, INTERACTION_AUTHORIZATION_SQL, [
    ...bindingsForCurrentSubjects(request),
    agentId,
    action,
    request.orgId,
    request.applicationId,
    request.installationId,
    conversationId,
    nowMs,
    nowMs,
    nowMs,
  ]);
  if (row === undefined) fail("FORBIDDEN", `current request is not authorized for ${action}`);
  const matchedSubjectKind = readStoredText(row, "matched_subject_kind_bytes", 4, 5);
  if (matchedSubjectKind !== "ACTOR" && matchedSubjectKind !== "GROUP" && matchedSubjectKind !== "ROLE") {
    fail("CORRUPT_STORED_STATE", "stored matched subject kind is invalid");
  }
  return Object.freeze({
    matchedSubjectKind,
    matchedSubjectIssuer: readStoredText(row, "matched_subject_issuer_bytes", 0, 1_024),
    matchedSubjectId: readStoredText(row, "matched_subject_id_bytes", 1, 1_024),
    conversationRevision: readBigInt(row, "conversation_revision", 1n),
    conversationAgentRevision: readBigInt(row, "conversation_agent_revision", 1n),
    interactionGrantRevision: readBigInt(row, "authorization_revision", 1n),
  });
}

function requireAnySelectableAuthorization(
  database: DatabaseSync,
  request: RegistryAuthenticatedRequestContextV12,
  conversationId: string,
  nowMs: bigint,
): void {
  const row = one(database, ANY_SELECTABLE_AUTHORIZATION_SQL, [
    ...bindingsForCurrentSubjects(request),
    request.orgId,
    request.applicationId,
    request.installationId,
    conversationId,
    nowMs,
    nowMs,
    nowMs,
  ]);
  if (row === undefined) fail("FORBIDDEN", "current request has no selectable Agent authorization");
  readBigInt(row, "authorization_revision", 1n);
}

function adminAgentItem(row: SqlRow): RegistryAdminAgentListItemV12 {
  const status = readStoredText(row, "status_bytes", 6, 6);
  if (status !== "ACTIVE") fail("CORRUPT_STORED_STATE", "stored Agent status is invalid");
  const currentConfigVersion = readNullableBigInt(row, "current_config_version", 1n);
  return frozenRecord<RegistryAdminAgentListItemV12>([
    ["agentId", readStoredPlatformId(row, "agent_id_bytes", "agt_")],
    ["displayName", readStoredText(row, "display_name_bytes", 1, 256)],
    ["status", "ACTIVE"],
    ["currentConfigVersion", currentConfigVersion === null ? null : currentConfigVersion.toString()],
    ["nextConfigVersion", readBigInt(row, "next_config_version", 1n).toString()],
    ["rowVersion", readBigInt(row, "row_version", 1n).toString()],
  ]);
}

function currentConfiguration(row: SqlRow): RegistryCurrentConfigurationIdentityV12 {
  return frozenRecord<RegistryCurrentConfigurationIdentityV12>([
    ["configVersion", readBigInt(row, "config_version", 1n).toString()],
    ["configurationDigest", readDigest(row, "configuration_digest_bytes")],
    ["resolvedBundleDigest", readDigest(row, "resolved_bundle_digest_bytes")],
  ]);
}

function agentAdminGrant(row: SqlRow): RegistryAgentAdminGrantProjectionV12 {
  const targetAction = readStoredText(row, "target_action_bytes", 1, 64);
  if (!(["CONFIG_PUBLISH", "INTERACTION_POLICY_MANAGE", "ASSET_PUBLISH"] as const).includes(
    targetAction as "CONFIG_PUBLISH",
  )) {
    fail("CORRUPT_STORED_STATE", "stored Agent-admin action is invalid");
  }
  const subjectKind = readStoredText(row, "subject_kind_bytes", 4, 5);
  if (!(["ACTOR", "GROUP", "ROLE"] as const).includes(subjectKind as "ACTOR")) {
    fail("CORRUPT_STORED_STATE", "stored subject kind is invalid");
  }
  const status = readStoredText(row, "status_bytes", 6, 7);
  if (status !== "ACTIVE" && status !== "REVOKED") {
    fail("CORRUPT_STORED_STATE", "stored grant status is invalid");
  }
  return frozenRecord<RegistryAgentAdminGrantProjectionV12>([
    ["targetAction", targetAction],
    ["subjectKind", subjectKind],
    ["subjectIssuer", readStoredText(row, "subject_issuer_bytes", 0, 1_024)],
    ["subjectId", readStoredText(row, "subject_id_bytes", 1, 1_024)],
    ["status", status],
    ["revision", readBigInt(row, "revision", 1n).toString()],
  ]);
}

function interactionGrant(row: SqlRow): RegistryInteractionGrantProjectionV12 {
  const targetAction = readStoredText(row, "target_action_bytes", 1, 64);
  const actions = [
    "AGENT_SELECT",
    "SESSION_CREATE",
    "SESSION_LIST",
    "SESSION_OPEN",
    "SESSION_MESSAGE",
    "SESSION_RESUME",
    "SESSION_TREE_NAVIGATION",
  ] as const;
  if (!actions.includes(targetAction as typeof actions[number])) {
    fail("CORRUPT_STORED_STATE", "stored interaction action is invalid");
  }
  const subjectKind = readStoredText(row, "subject_kind_bytes", 4, 5);
  if (!(["ACTOR", "GROUP", "ROLE"] as const).includes(subjectKind as "ACTOR")) {
    fail("CORRUPT_STORED_STATE", "stored subject kind is invalid");
  }
  const status = readStoredText(row, "status_bytes", 6, 7);
  if (status !== "ACTIVE" && status !== "REVOKED") {
    fail("CORRUPT_STORED_STATE", "stored grant status is invalid");
  }
  return frozenRecord<RegistryInteractionGrantProjectionV12>([
    ["targetAction", targetAction],
    ["subjectKind", subjectKind],
    ["subjectIssuer", readStoredText(row, "subject_issuer_bytes", 0, 1_024)],
    ["subjectId", readStoredText(row, "subject_id_bytes", 1, 1_024)],
    ["status", status],
    ["revision", readBigInt(row, "revision", 1n).toString()],
  ]);
}

function selectableAgentItem(row: SqlRow): RegistrySelectableAgentListItemV12 {
  return frozenRecord<RegistrySelectableAgentListItemV12>([
    ["agentId", readStoredPlatformId(row, "agent_id_bytes", "agt_")],
    ["displayName", readStoredText(row, "display_name_bytes", 1, 256)],
    ["currentConfigVersion", readBigInt(row, "config_version", 1n).toString()],
    ["configurationDigest", readDigest(row, "configuration_digest_bytes")],
    ["resolvedBundleDigest", readDigest(row, "resolved_bundle_digest_bytes")],
  ]);
}

function sessionListItem(row: SqlRow): RegistrySessionListItemV12 {
  const status = readStoredText(row, "status_bytes", 6, 6);
  if (status !== "ACTIVE") fail("CORRUPT_STORED_STATE", "stored Session status is invalid");
  return frozenRecord<RegistrySessionListItemV12>([
    ["sessionId", readStoredPlatformId(row, "session_id_bytes", "ses_")],
    ["agentId", readStoredPlatformId(row, "agent_id_bytes", "agt_")],
    ["title", readNullableStoredText(row, "title_bytes", 1, 512)],
    ["status", "ACTIVE"],
    ["createdConfigVersion", readBigInt(row, "created_config_version", 1n).toString()],
    ["createdConfigurationDigest", readDigest(row, "created_configuration_digest_bytes")],
    ["createdResolvedBundleDigest", readDigest(row, "created_resolved_bundle_digest_bytes")],
    ["createdAtMs", readBigInt(row, "created_at_ms", 0n).toString()],
  ]);
}

function openSessionResult(row: SqlRow): RegistryOpenSessionResultV12 {
  const base = sessionListItem(row);
  return frozenRecord<RegistryOpenSessionResultV12>([
    ["sessionId", base.sessionId],
    ["agentId", base.agentId],
    ["title", base.title],
    ["status", base.status],
    ["createdConfigVersion", base.createdConfigVersion],
    ["createdConfigurationDigest", base.createdConfigurationDigest],
    ["createdResolvedBundleDigest", base.createdResolvedBundleDigest],
    ["createdAtMs", base.createdAtMs],
    ["applicationId", readStoredText(row, "application_id_bytes", 1, 1_024)],
    ["installationId", readStoredPlatformId(row, "installation_id_bytes", "ins_")],
    ["conversationId", readStoredPlatformId(row, "conversation_id_bytes", "cnv_")],
  ]);
}

function livePage<T>(items: readonly T[], nextCursor: string | null, pageSize: number): RegistryLivePageResultV12<T> {
  return frozenRecord<RegistryLivePageResultV12<T>>([
    ["items", Object.freeze([...items])],
    ["nextCursor", nextCursor],
    ["pageSize", pageSize],
    ["consistency", "LIVE"],
  ]);
}

/**
 * Creates the final-v12 live reader over fresh, existing-only Node SQLite snapshots.
 * The returned object exposes no database, SQL, cursor key, or generic query surface.
 */
export function createRegistryAdminPolicyV12LiveReaderSqlite(
  input: RegistryAdminPolicyV12LiveReaderSqliteFactoryInput,
): RegistryAdminPolicyReaderV12 {
  if (typeof input !== "object" || input === null) {
    fail("INVALID_INPUT", "live-reader factory input must be an exact data carrier");
  }
  const factoryDescriptors = Object.getOwnPropertyDescriptors(input);
  const factoryKeys = Reflect.ownKeys(factoryDescriptors);
  const expectedFactoryKeys = [
    "openFreshLiveReaderConnection",
    "requestAcceptor",
    "registryRequestRoot",
  ] as const;
  if (
    factoryKeys.length !== expectedFactoryKeys.length ||
    factoryKeys.some((key, index) => key !== expectedFactoryKeys[index])
  ) {
    fail("INVALID_INPUT", "live-reader factory property order or set is invalid");
  }
  for (const key of expectedFactoryKeys) {
    if (factoryDescriptors[key] === undefined || !("value" in factoryDescriptors[key]!)) {
      fail("INVALID_INPUT", "live-reader factory fields must be own data properties");
    }
  }
  const openerValue = factoryDescriptors.openFreshLiveReaderConnection!.value;
  const requestAcceptorValue = factoryDescriptors.requestAcceptor!.value;
  const registryRequestRootValue = factoryDescriptors.registryRequestRoot!.value;
  if (typeof openerValue !== "function") {
    fail("INVALID_INPUT", "openFreshLiveReaderConnection must be a synchronous function");
  }
  if (
    typeof requestAcceptorValue !== "object" ||
    requestAcceptorValue === null ||
    typeof (requestAcceptorValue as RegistryAuthenticatedRequestAcceptorV12).accept !== "function"
  ) {
    fail("INVALID_INPUT", "requestAcceptor is invalid");
  }
  const openFreshLiveReaderConnection = openerValue as () => unknown;
  const seenConnections = new WeakSet<DatabaseSync>();
  const acceptor = requestAcceptorValue as RegistryAuthenticatedRequestAcceptorV12;
  const acceptMethod = acceptor.accept;
  const copiedRoot = copyRegistryRequestRoot(registryRequestRootValue);
  const cursorKey = new Uint8Array(
    hkdfSync(
      "sha256",
      copiedRoot,
      REGISTRY_REQUEST_KEY_SALT,
      REGISTRY_CURSOR_KEY_INFO,
      32,
    ),
  );
  copiedRoot.fill(0);

  const acceptRequest = (
    requestValue: RegistryAuthenticatedRequestContextV12,
  ): RegistryAuthenticatedRequestContextV12 => {
    try {
      return requireContext(Reflect.apply(acceptMethod, acceptor, [requestValue]));
    } catch {
      fail("UNAUTHENTICATED", "Registry request provenance was rejected");
    }
  };

  const reader = Object.create(null) as RegistryAdminPolicyReaderV12;

  Object.defineProperty(reader, "listAdminAgentsPage", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function listAdminAgentsPage(
      this: RegistryAdminPolicyReaderV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      inputValue: RegistryLivePageInputV12,
    ): RegistryLivePageResultV12<RegistryAdminAgentListItemV12> {
      if (this !== reader) throw new TypeError("invalid Registry live-reader receiver");
      const request = acceptRequest(requestValue);
      const inputRecord = exactInputRecord(inputValue, ["pageSize", "cursor"]);
      const requestedPageSize = requirePageSize(inputRecord.pageSize);
      const cursor = acceptCursor(
        cursorKey,
        inputRecord.cursor,
        0x01,
        request,
        null,
        null,
        requestedPageSize,
      );
      const pageSize = cursor?.pageSize ?? requestedPageSize ?? 50;
      const lastBinaryId = cursor?.lastBinaryId ?? "";
      return withReadSnapshot(openFreshLiveReaderConnection, seenConnections, (database) => {
        const authority = currentAuthority(database, request);
        requireCursorCurrent(cursor, authority);
        requireOrgAdminAuthorization(database, request, "ADMIN_AGENT_LIST", authority.nowMs);
        const rows = all(database, ADMIN_AGENT_LIST_SQL, [
          request.orgId,
          authority.nowMs,
          authority.nowMs,
          lastBinaryId,
          BigInt(pageSize + 1),
        ]);
        const pageRows = rows.slice(0, pageSize);
        const items = pageRows.map(adminAgentItem);
        const nextCursor = rows.length > pageSize
          ? issueCursor(
            cursorKey,
            0x01,
            request,
            null,
            null,
            pageSize,
            items[items.length - 1]!.agentId,
            authority,
          )
          : null;
        return livePage(items, nextCursor, pageSize);
      });
    },
  });

  Object.defineProperty(reader, "readAdminAgentBootstrap", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function readAdminAgentBootstrap(
      this: RegistryAdminPolicyReaderV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      inputValue: RegistryReadAdminAgentBootstrapInputV12,
    ): RegistryAdminAgentBootstrapV12 {
      if (this !== reader) throw new TypeError("invalid Registry live-reader receiver");
      const request = acceptRequest(requestValue);
      const inputRecord = exactInputRecord(inputValue, ["agentId", "conversationId"]);
      const agentId = requirePlatformId(inputRecord.agentId, "agt_");
      const conversationId = inputRecord.conversationId === null
        ? null
        : requirePlatformId(inputRecord.conversationId, "cnv_");
      return withReadSnapshot(openFreshLiveReaderConnection, seenConnections, (database) => {
        const authority = currentAuthority(database, request);
        requireOrgAdminAuthorization(database, request, "ADMIN_AGENT_READ", authority.nowMs);
        const agentRows = all(database, ADMIN_AGENT_ROOT_SQL, [
          request.orgId,
          agentId,
          authority.nowMs,
          authority.nowMs,
        ]);
        const agentRow = requireSingleRow(agentRows, "NOT_FOUND", "requested Agent was not found");
        const agent = adminAgentItem(agentRow);
        const currentConfigVersion = readNullableBigInt(agentRow, "current_config_version", 1n);
        let configuration: RegistryCurrentConfigurationIdentityV12 | null = null;
        if (currentConfigVersion !== null) {
          const configurationRows = all(database, CURRENT_CONFIGURATION_SQL, [
            request.orgId,
            agentId,
            currentConfigVersion,
            authority.nowMs,
          ]);
          if (configurationRows.length !== 1) {
            fail("CORRUPT_STORED_STATE", "Agent current configuration is not cardinality one");
          }
          configuration = currentConfiguration(configurationRows[0]!);
        }
        const currentAgentAdminGrants = all(database, CURRENT_AGENT_ADMIN_GRANTS_SQL, [
          ...bindingsForCurrentSubjects(request),
          request.orgId,
          agentId,
        ]).map(agentAdminGrant);

        let selectedConversation: RegistrySelectedConversationPolicyV12 | null = null;
        if (conversationId !== null) {
          const conversationRows = all(database, SELECTED_CONVERSATION_SQL, [
            request.orgId,
            request.applicationId,
            request.installationId,
            conversationId,
            authority.nowMs,
          ]);
          const conversation = requireSingleRow(
            conversationRows,
            "NOT_FOUND",
            "requested conversation was not found",
          );
          const conversationStatus = readStoredText(conversation, "status_bytes", 6, 7);
          if (conversationStatus !== "ACTIVE" && conversationStatus !== "REVOKED") {
            fail("CORRUPT_STORED_STATE", "stored conversation status is invalid");
          }
          const membershipRows = all(database, SELECTED_MEMBERSHIP_SQL, [
            request.orgId,
            request.applicationId,
            request.installationId,
            conversationId,
            agentId,
            authority.nowMs,
          ]);
          if (membershipRows.length > 1) {
            fail("CORRUPT_STORED_STATE", "conversation membership is not cardinality zero or one");
          }
          const membership = membershipRows[0];
          let membershipStatus: "ACTIVE" | "REVOKED" | null = null;
          let membershipRevision: string | null = null;
          if (membership !== undefined) {
            const storedStatus = readStoredText(membership, "status_bytes", 6, 7);
            if (storedStatus !== "ACTIVE" && storedStatus !== "REVOKED") {
              fail("CORRUPT_STORED_STATE", "stored membership status is invalid");
            }
            membershipStatus = storedStatus;
            membershipRevision = readBigInt(membership, "revision", 1n).toString();
          }
          const interactionGrants = all(database, CURRENT_INTERACTION_GRANTS_SQL, [
            ...bindingsForCurrentSubjects(request),
            request.orgId,
            request.applicationId,
            request.installationId,
            conversationId,
            agentId,
          ]).map(interactionGrant);
          selectedConversation = frozenRecord<RegistrySelectedConversationPolicyV12>([
            ["conversationId", readStoredPlatformId(conversation, "conversation_id_bytes", "cnv_")],
            ["conversationStatus", conversationStatus],
            ["conversationRevision", readBigInt(conversation, "revision", 1n).toString()],
            ["membershipStatus", membershipStatus],
            ["membershipRevision", membershipRevision],
            ["interactionGrants", Object.freeze(interactionGrants)],
          ]);
        }
        return frozenRecord<RegistryAdminAgentBootstrapV12>([
          ["agent", agent],
          ["currentConfiguration", configuration],
          ["currentAgentAdminGrants", Object.freeze(currentAgentAdminGrants)],
          ["selectedConversation", selectedConversation],
        ]);
      });
    },
  });

  Object.defineProperty(reader, "listSelectableAgentsPage", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function listSelectableAgentsPage(
      this: RegistryAdminPolicyReaderV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      inputValue: RegistryListSelectableAgentsInputV12,
    ): RegistryLivePageResultV12<RegistrySelectableAgentListItemV12> {
      if (this !== reader) throw new TypeError("invalid Registry live-reader receiver");
      const request = acceptRequest(requestValue);
      const inputRecord = exactInputRecord(inputValue, ["conversationId", "pageSize", "cursor"]);
      const conversationId = requirePlatformId(inputRecord.conversationId, "cnv_");
      const requestedPageSize = requirePageSize(inputRecord.pageSize);
      const cursor = acceptCursor(
        cursorKey,
        inputRecord.cursor,
        0x02,
        request,
        conversationId,
        null,
        requestedPageSize,
      );
      const pageSize = cursor?.pageSize ?? requestedPageSize ?? 50;
      const lastBinaryId = cursor?.lastBinaryId ?? "";
      return withReadSnapshot(openFreshLiveReaderConnection, seenConnections, (database) => {
        const authority = currentAuthority(database, request);
        requireCursorCurrent(cursor, authority);
        requireAnySelectableAuthorization(database, request, conversationId, authority.nowMs);
        const rows = all(database, SELECTABLE_AGENT_LIST_SQL, [
          ...bindingsForCurrentSubjects(request),
          request.orgId,
          request.applicationId,
          request.installationId,
          conversationId,
          authority.nowMs,
          authority.nowMs,
          lastBinaryId,
          authority.nowMs,
          BigInt(pageSize + 1),
        ]);
        const items = rows.slice(0, pageSize).map(selectableAgentItem);
        const nextCursor = rows.length > pageSize
          ? issueCursor(
            cursorKey,
            0x02,
            request,
            conversationId,
            null,
            pageSize,
            items[items.length - 1]!.agentId,
            authority,
          )
          : null;
        return livePage(items, nextCursor, pageSize);
      });
    },
  });

  Object.defineProperty(reader, "listSessionsPage", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function listSessionsPage(
      this: RegistryAdminPolicyReaderV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      inputValue: RegistryListSessionsInputV12,
    ): RegistryLivePageResultV12<RegistrySessionListItemV12> {
      if (this !== reader) throw new TypeError("invalid Registry live-reader receiver");
      const request = acceptRequest(requestValue);
      const inputRecord = exactInputRecord(inputValue, ["conversationId", "agentId", "pageSize", "cursor"]);
      const conversationId = requirePlatformId(inputRecord.conversationId, "cnv_");
      const agentId = requirePlatformId(inputRecord.agentId, "agt_");
      const requestedPageSize = requirePageSize(inputRecord.pageSize);
      const cursor = acceptCursor(
        cursorKey,
        inputRecord.cursor,
        0x03,
        request,
        conversationId,
        agentId,
        requestedPageSize,
      );
      const pageSize = cursor?.pageSize ?? requestedPageSize ?? 50;
      const lastBinaryId = cursor?.lastBinaryId ?? "";
      return withReadSnapshot(openFreshLiveReaderConnection, seenConnections, (database) => {
        const authority = currentAuthority(database, request);
        requireCursorCurrent(cursor, authority);
        requireInteractionAuthorization(
          database,
          request,
          conversationId,
          agentId,
          "SESSION_LIST",
          authority.nowMs,
        );
        const rows = all(database, SESSION_LIST_SQL, [
          request.orgId,
          request.applicationId,
          request.installationId,
          conversationId,
          agentId,
          authority.nowMs,
          lastBinaryId,
          BigInt(pageSize + 1),
        ]);
        const items = rows.slice(0, pageSize).map(sessionListItem);
        const nextCursor = rows.length > pageSize
          ? issueCursor(
            cursorKey,
            0x03,
            request,
            conversationId,
            agentId,
            pageSize,
            items[items.length - 1]!.sessionId,
            authority,
          )
          : null;
        return livePage(items, nextCursor, pageSize);
      });
    },
  });

  Object.defineProperty(reader, "openSession", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function openSession(
      this: RegistryAdminPolicyReaderV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      inputValue: RegistryOpenSessionInputV12,
    ): RegistryOpenSessionResultV12 {
      if (this !== reader) throw new TypeError("invalid Registry live-reader receiver");
      const request = acceptRequest(requestValue);
      const inputRecord = exactInputRecord(inputValue, ["conversationId", "agentId", "sessionId"]);
      const conversationId = requirePlatformId(inputRecord.conversationId, "cnv_");
      const agentId = requirePlatformId(inputRecord.agentId, "agt_");
      const sessionId = requirePlatformId(inputRecord.sessionId, "ses_");
      return withReadSnapshot(openFreshLiveReaderConnection, seenConnections, (database) => {
        const authority = currentAuthority(database, request);
        requireInteractionAuthorization(
          database,
          request,
          conversationId,
          agentId,
          "SESSION_OPEN",
          authority.nowMs,
        );
        const rows = all(database, OPEN_SESSION_SQL, [
          request.orgId,
          request.applicationId,
          request.installationId,
          conversationId,
          agentId,
          sessionId,
          authority.nowMs,
        ]);
        const row = requireSingleRow(rows, "NOT_FOUND", "requested Session was not found");
        return openSessionResult(row);
      });
    },
  });

  Object.defineProperty(reader, "authorizeSessionMessage", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function authorizeSessionMessage(
      this: RegistryAdminPolicyReaderV12,
      requestValue: RegistryAuthenticatedRequestContextV12,
      inputValue: RegistryAuthorizeSessionMessageInputV12,
    ): RegistrySessionMessageAuthorizationV12 {
      if (this !== reader) throw new TypeError("invalid Registry live-reader receiver");
      const request = acceptRequest(requestValue);
      const inputRecord = exactInputRecord(inputValue, ["conversationId", "agentId", "sessionId"]);
      const conversationId = requirePlatformId(inputRecord.conversationId, "cnv_");
      const agentId = requirePlatformId(inputRecord.agentId, "agt_");
      const sessionId = requirePlatformId(inputRecord.sessionId, "ses_");
      return withReadSnapshot(openFreshLiveReaderConnection, seenConnections, (database) => {
        const authority = currentAuthority(database, request);
        const authorization = requireInteractionAuthorization(
          database,
          request,
          conversationId,
          agentId,
          "SESSION_MESSAGE",
          authority.nowMs,
        );
        const rows = all(database, OPEN_SESSION_SQL, [
          request.orgId,
          request.applicationId,
          request.installationId,
          conversationId,
          agentId,
          sessionId,
          authority.nowMs,
        ]);
        const row = requireSingleRow(rows, "NOT_FOUND", "requested Session was not found");
        return frozenRecord<RegistrySessionMessageAuthorizationV12>([
          ["session", openSessionResult(row)],
          ["action", "SESSION_MESSAGE"],
          ["matchedSubjectKind", authorization.matchedSubjectKind],
          ["matchedSubjectIssuer", authorization.matchedSubjectIssuer],
          ["matchedSubjectId", authorization.matchedSubjectId],
          ["conversationRevision", authorization.conversationRevision.toString()],
          ["conversationAgentRevision", authorization.conversationAgentRevision.toString()],
          ["interactionGrantRevision", authorization.interactionGrantRevision.toString()],
          ["authorizedAtMs", authority.nowMs.toString()],
          ["authorityExpiresAtMs", authority.authorityExpiresAtMs.toString()],
        ]);
      });
    },
  });

  return Object.freeze(reader);
}
