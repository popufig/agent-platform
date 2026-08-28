import { createHash, randomBytes } from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import type { AgentConfigurationV1 } from "./agent-config-v1.ts";
import {
  canonicalAgentConfigurationV2,
  canonicalResolvedAgentConfigurationV2,
  parseCanonicalResolvedAgentConfigurationV2,
  RegistryConfigurationV2Error,
  type CanonicalAgentConfigurationV2,
  type CanonicalResolvedAgentConfigurationV2,
  type RegistryConfigurationV2Reference,
} from "./registry-configuration-v2.ts";
import {
  RegistryWriterErrorV12,
  encodeRegistryRandomIdV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryConfigurationPublishResultV12,
  type RegistryPreparedWriteResultV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredConfigurationPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";
import type { RegistryAgentAssetResolverPortV12 } from "./registry-agent-assets-v12-operations.ts";

export type RegistryPublishAgentConfigurationInputV12 = Readonly<{
  readonly agentId: string;
  readonly expectedAgentRowVersion: string;
  readonly configuration: AgentConfigurationV1;
}>;

export interface RegistryAgentConfigurationWriterV12 {
  preparePublishAgentConfigurationV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishAgentConfigurationInputV12,
  ): RegistryPreparedWriteResultV12;
  commitPublishAgentConfigurationV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishAgentConfigurationInputV12,
    operationHandle: string,
  ): RegistryConfigurationPublishResultV12;
}

export interface RegistryAgentConfigurationReopenPortV12 {
  assertAllConfigurationPublicationsExact(): void;
}

export interface RegistryAgentConfigurationOperationsLifetimeV12 {
  activateConfiguredWriter(): void;
  close(): void;
}

export interface RegistryAgentConfigurationOperationsV12 {
  readonly writer: RegistryAgentConfigurationWriterV12;
  readonly reopen: RegistryAgentConfigurationReopenPortV12;
  readonly lifetime: RegistryAgentConfigurationOperationsLifetimeV12;
}

export interface RegistryAgentConfigurationOperationsFactoryInputV12 {
  readonly openConfiguredWriterConnection: () => unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshReopenConnection: () => unknown;
  readonly requestContextAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceContextAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly publishAgentConfigurationIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrityPort: RegistryActorFactIntegrityPortV12;
  readonly storedActorFactIntegrityPort: RegistryStoredActorFactIntegrityPortV12;
  readonly assetResolverPort: RegistryAgentAssetResolverPortV12;
}

const OBJECT_CREATE = Object.create;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTORS = Object.getOwnPropertyDescriptors;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const REFLECT_APPLY = Reflect.apply;
const REGEXP_TEST = RegExp.prototype.test;
const UINT8_ARRAY = Uint8Array;
const UINT8_ARRAY_SET = Uint8Array.prototype.set;
const TEXT_ENCODER = new TextEncoder();
const TEXT_ENCODER_ENCODE = TextEncoder.prototype.encode;
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const TEXT_DECODER_DECODE = TextDecoder.prototype.decode;
const BUFFER_FROM = Buffer.from;
const BUFFER_IS_BUFFER = Buffer.isBuffer;
const BIGINT_TO_STRING = BigInt.prototype.toString;
const WEAK_SET_HAS = WeakSet.prototype.has;
const WEAK_SET_ADD = WeakSet.prototype.add;
const CONFIGURATION_CONNECTION_RESERVATION = Symbol(
  "RegistryAgentConfigurationOperationsV12.connectionReservation",
);
let configurationConnectionAdoptionCritical = false;
const INT64_MAX = 9_223_372_036_854_775_807n;
const HANDLE_TTL_MS = 300_000n;
const MAX_RESOLVED_BYTES = 67_108_864n;
const MAX_SKILL_FILES = 4_096n;
const MAX_SKILL_DIRECTORIES = 8_192n;
const PLATFORM_ID = /^[A-Za-z0-9_-]{22}$/;
const POSITIVE_DECIMAL = /^[1-9][0-9]{0,18}$/;
const SHA256_HEX = /^[a-f0-9]{64}$/;

type SqlRow = Readonly<Record<string, unknown>>;

type ConfigurationProviderState =
  | "DORMANT"
  | "ACTIVATING"
  | "ACTIVE"
  | "CLOSING"
  | "DISCARDED";

interface RegistryConfigurationReadStatementV12 {
  get(...bindings: readonly unknown[]): unknown;
  all(...bindings: readonly unknown[]): readonly unknown[];
}

interface RegistryConfigurationBetterStatementV12
  extends RegistryConfigurationReadStatementV12 {
  safeIntegers(enabled?: boolean): RegistryConfigurationBetterStatementV12;
}

interface RegistryConfigurationBetterReadDatabaseV12 {
  readonly open: boolean;
  readonly inTransaction: boolean;
  readonly readonly: boolean;
  prepare(sql: string): RegistryConfigurationBetterStatementV12;
  exec(sql: string): unknown;
  close(): void;
}

type RegistryConfigurationReadDatabaseV12 =
  | DatabaseSync
  | RegistryConfigurationBetterReadDatabaseV12;

type ConfigurationAdmission = Readonly<{
  readonly nowMs: bigint;
  readonly authorityExpiresAtMs: bigint;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly currentConfigVersion: bigint | null;
  readonly nextConfigVersion: bigint;
  readonly rowVersion: bigint;
  readonly displayName: string;
  readonly status: "ACTIVE";
  readonly creatorActorId: string;
  readonly creatorAssertionId: string;
  readonly creatorTraceId: string;
  readonly createdAtMs: bigint;
  readonly updatedAtMs: bigint;
}>;

type CanonicalConfigurationInput = Readonly<{
  readonly agentId: string;
  readonly expectedAgentRowVersion: bigint;
  readonly configuration: CanonicalAgentConfigurationV2;
  readonly requestCanonicalBytes: Uint8Array;
}>;

type ResolvedConfiguration = Readonly<{
  readonly canonical: CanonicalResolvedAgentConfigurationV2;
  readonly toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  readonly skillReferences: readonly RegistryConfigurationV2Reference[];
}>;

type ConfigurationIdentifiers = Readonly<{
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
}>;

type ConfigurationFactIdentity = Readonly<{
  readonly servicePrincipalId: string;
  readonly requestApplicationId: string;
  readonly requestInstallationId: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly expectedAgentRowVersion: bigint;
  readonly agentId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

type VerifiedConfiguration = Readonly<{
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly expectedAgentRowVersion: bigint;
  readonly agentRowVersion: bigint;
  readonly canonical: CanonicalResolvedAgentConfigurationV2;
  readonly requestCanonicalBytes: Uint8Array;
}>;

const CONFIGURATION_ADMISSION_SQL = `WITH
authority AS (
  SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms
),
auth AS (
  SELECT
    session.org_id,
    session.application_id,
    session.installation_id,
    session.auth_session_id,
    session.actor_id,
    session.issuer,
    session.status AS auth_status,
    session.created_at_ms AS auth_created_at_ms,
    session.expires_at_ms AS auth_expires_at_ms,
    session.provider_expires_at_ms,
    session.revoked_at_ms AS auth_revoked_at_ms,
    actor.status AS actor_status,
    actor.revoked_at_ms AS actor_revoked_at_ms
  FROM main.web_auth_sessions AS session
  JOIN main.platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = session.actor_id COLLATE BINARY
   AND actor.issuer COLLATE BINARY = session.issuer COLLATE BINARY
  WHERE session.org_id COLLATE BINARY = ? COLLATE BINARY
    AND session.application_id COLLATE BINARY = ? COLLATE BINARY
    AND session.installation_id COLLATE BINARY = ? COLLATE BINARY
    AND session.auth_session_id COLLATE BINARY = ? COLLATE BINARY
    AND session.actor_id COLLATE BINARY = ? COLLATE BINARY
    AND session.issuer COLLATE BINARY = ? COLLATE BINARY
),
candidates(subject_kind, subject_issuer, subject_id, subject_rank) AS (
  SELECT 'ACTOR', '', ?, 0
  UNION ALL
  SELECT
    subject.subject_kind,
    auth.issuer,
    subject.subject_id,
    CASE subject.subject_kind WHEN 'GROUP' THEN 1 ELSE 2 END
  FROM auth
  JOIN main.web_auth_session_subjects AS subject
    ON subject.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND subject.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
   AND subject.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
   AND subject.auth_session_id COLLATE BINARY = auth.auth_session_id COLLATE BINARY
),
authorized AS (
  SELECT
    candidate.subject_kind,
    candidate.subject_issuer,
    candidate.subject_id,
    selector.current_revision AS authorization_revision
  FROM candidates AS candidate
  JOIN main.platform_agent_admin_action_grants AS selector
    ON selector.org_id COLLATE BINARY = ? COLLATE BINARY
   AND selector.agent_id COLLATE BINARY = ? COLLATE BINARY
   AND selector.action COLLATE BINARY = 'CONFIG_PUBLISH' COLLATE BINARY
   AND selector.subject_kind COLLATE BINARY = candidate.subject_kind COLLATE BINARY
   AND selector.subject_issuer COLLATE BINARY = candidate.subject_issuer COLLATE BINARY
   AND selector.subject_id COLLATE BINARY = candidate.subject_id COLLATE BINARY
  JOIN main.platform_agent_admin_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
   AND revision.revision = selector.current_revision
   AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ORDER BY
    candidate.subject_rank ASC,
    candidate.subject_issuer COLLATE BINARY ASC,
    candidate.subject_id COLLATE BINARY ASC
  LIMIT 1
),
agent AS (
  SELECT
    current_config_version,
    next_config_version,
    row_version,
    display_name,
    status,
    created_by_actor_id,
    created_by_actor_assertion_id,
    created_trace_id,
    created_at_ms,
    updated_at_ms
  FROM main.platform_agents
  WHERE org_id COLLATE BINARY = ? COLLATE BINARY
    AND agent_id COLLATE BINARY = ? COLLATE BINARY
)
SELECT
  authority.now_ms,
  (SELECT COUNT(*) FROM auth) AS auth_count,
  (SELECT auth_status FROM auth) AS auth_status,
  (SELECT auth_created_at_ms FROM auth) AS auth_created_at_ms,
  (SELECT auth_expires_at_ms FROM auth) AS auth_expires_at_ms,
  (SELECT provider_expires_at_ms FROM auth) AS provider_expires_at_ms,
  (SELECT auth_revoked_at_ms FROM auth) AS auth_revoked_at_ms,
  (SELECT actor_status FROM auth) AS actor_status,
  (SELECT actor_revoked_at_ms FROM auth) AS actor_revoked_at_ms,
  (SELECT COUNT(*) FROM main.platform_service_principals AS service
    WHERE service.service_principal_id COLLATE BINARY = ? COLLATE BINARY) AS service_count,
  (SELECT COUNT(*) FROM agent) AS agent_count,
  (SELECT typeof(current_config_version) FROM agent) AS current_config_version_type,
  (SELECT current_config_version FROM agent) AS current_config_version,
  (SELECT typeof(next_config_version) FROM agent) AS next_config_version_type,
  (SELECT next_config_version FROM agent) AS next_config_version,
  (SELECT typeof(row_version) FROM agent) AS row_version_type,
  (SELECT row_version FROM agent) AS row_version,
  (SELECT display_name FROM agent) AS display_name,
  (SELECT status FROM agent) AS agent_status,
  (SELECT created_by_actor_id FROM agent) AS creator_actor_id,
  (SELECT created_by_actor_assertion_id FROM agent) AS creator_assertion_id,
  (SELECT created_trace_id FROM agent) AS creator_trace_id,
  (SELECT typeof(created_at_ms) FROM agent) AS created_at_ms_type,
  (SELECT created_at_ms FROM agent) AS created_at_ms,
  (SELECT typeof(updated_at_ms) FROM agent) AS updated_at_ms_type,
  (SELECT updated_at_ms FROM agent) AS updated_at_ms,
  (SELECT subject_kind FROM authorized) AS matched_subject_kind,
  (SELECT subject_issuer FROM authorized) AS matched_subject_issuer,
  (SELECT subject_id FROM authorized) AS matched_subject_id,
  (SELECT authorization_revision FROM authorized) AS authorization_revision
FROM authority`;

const CONFIGURATION_PARENT_BY_VERSION_SQL = `SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.config_version) AS BLOB) AS config_version_storage_class_bytes,
  c.config_version AS config_version_value,
  CAST(typeof(c.schema_version) AS BLOB) AS schema_version_storage_class_bytes,
  c.schema_version AS schema_version_value,
  CAST(typeof(c.configuration_digest) AS BLOB) AS configuration_digest_storage_class_bytes,
  CAST(c.configuration_digest AS BLOB) AS configuration_digest_value_bytes,
  CAST(typeof(c.configuration_json) AS BLOB) AS configuration_json_storage_class_bytes,
  CAST(c.configuration_json AS BLOB) AS configuration_json_value_bytes,
  CAST(typeof(c.tool_manifest_ref_count) AS BLOB) AS tool_manifest_ref_count_storage_class_bytes,
  c.tool_manifest_ref_count AS tool_manifest_ref_count_value,
  CAST(typeof(c.skill_ref_count) AS BLOB) AS skill_ref_count_storage_class_bytes,
  c.skill_ref_count AS skill_ref_count_value,
  CAST(typeof(c.resolved_bundle_digest) AS BLOB) AS resolved_bundle_digest_storage_class_bytes,
  CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value_bytes,
  CAST(typeof(c.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(c.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(c.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(c.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(c.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(c.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(c.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  c.created_at_ms AS created_at_ms_value
FROM main.platform_agent_config_versions AS c
WHERE c.org_id COLLATE BINARY = ? COLLATE BINARY
  AND c.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND c.config_version = ?`;

const CONFIGURATION_PARENT_BY_ASSERTION_SQL = `SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.config_version) AS BLOB) AS config_version_storage_class_bytes,
  c.config_version AS config_version_value,
  CAST(typeof(c.schema_version) AS BLOB) AS schema_version_storage_class_bytes,
  c.schema_version AS schema_version_value,
  CAST(typeof(c.configuration_digest) AS BLOB) AS configuration_digest_storage_class_bytes,
  CAST(c.configuration_digest AS BLOB) AS configuration_digest_value_bytes,
  CAST(typeof(c.configuration_json) AS BLOB) AS configuration_json_storage_class_bytes,
  CAST(c.configuration_json AS BLOB) AS configuration_json_value_bytes,
  CAST(typeof(c.tool_manifest_ref_count) AS BLOB) AS tool_manifest_ref_count_storage_class_bytes,
  c.tool_manifest_ref_count AS tool_manifest_ref_count_value,
  CAST(typeof(c.skill_ref_count) AS BLOB) AS skill_ref_count_storage_class_bytes,
  c.skill_ref_count AS skill_ref_count_value,
  CAST(typeof(c.resolved_bundle_digest) AS BLOB) AS resolved_bundle_digest_storage_class_bytes,
  CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value_bytes,
  CAST(typeof(c.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(c.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(c.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(c.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(c.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(c.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(c.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  c.created_at_ms AS created_at_ms_value
FROM main.platform_agent_config_versions AS c
WHERE c.created_by_actor_assertion_id COLLATE BINARY = ? COLLATE BINARY`;

const CONFIGURATION_REFS_BY_KIND_SQL = `SELECT
  CAST(typeof(r.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(r.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(r.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(r.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(r.config_version) AS BLOB) AS config_version_storage_class_bytes,
  r.config_version AS config_version_value,
  CAST(typeof(r.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(r.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(r.asset_ordinal) AS BLOB) AS asset_ordinal_storage_class_bytes,
  r.asset_ordinal AS asset_ordinal_value,
  CAST(typeof(r.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(r.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(r.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(r.asset_digest AS BLOB) AS asset_digest_value_bytes
FROM main.platform_agent_config_asset_refs AS r
WHERE r.org_id COLLATE BINARY = ? COLLATE BINARY
  AND r.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND r.config_version = ?
  AND r.asset_kind COLLATE BINARY = ? COLLATE BINARY
ORDER BY r.asset_ordinal ASC`;

const CONFIGURATION_OPERATION_GRAPH_BY_ASSERTION_SQL = `SELECT
  operation.operation_id,
  operation.org_id,
  operation.application_id,
  operation.installation_id,
  operation.auth_session_id,
  operation.actor_id,
  operation.authorizing_action,
  operation.fact_kind,
  operation.canonical_request_bytes,
  operation.canonical_request_digest,
  operation.assertion_id,
  operation.audit_event_id,
  operation.trace_id,
  operation.executor_service_principal_id,
  operation.issued_at_ms,
  operation.expires_at_ms,
  operation.committed_at_ms,
  operation.agent_id,
  operation.expected_agent_current_config_version,
  operation.expected_agent_next_config_version,
  operation.expected_agent_row_version,
  operation.expected_agent_display_name,
  operation.expected_agent_status,
  operation.expected_agent_creator_actor_id,
  operation.expected_agent_creator_assertion_id,
  operation.expected_agent_creator_trace_id,
  operation.expected_agent_created_at_ms,
  operation.expected_agent_updated_at_ms,
  operation.config_version,
  operation.configuration_digest,
  operation.resolved_bundle_digest,
  operation.config_fact_assertion_id,
  assertion.action AS assertion_action,
  assertion.authorization_plane,
  assertion.authorizing_action AS assertion_authorizing_action,
  assertion.expected_agent_row_version AS assertion_expected_agent_row_version,
  assertion.matched_subject_kind,
  assertion.matched_subject_issuer,
  assertion.matched_subject_id,
  assertion.authorization_revision,
  audit.audit_action,
  audit.config_version AS audit_config_version,
  audit.configuration_digest AS audit_configuration_digest,
  audit.resolved_bundle_digest AS audit_resolved_bundle_digest
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
WHERE operation.config_fact_assertion_id COLLATE BINARY = ? COLLATE BINARY`;

const CONFIGURATION_ID_OCCUPANCY_SQL = `SELECT
  (SELECT COUNT(*) FROM main.web_registry_write_operations
    WHERE operation_id COLLATE BINARY = ? COLLATE BINARY) AS operation_id_count,
  (SELECT COUNT(*) FROM main.platform_actor_assertions
    WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY) AS assertion_id_count,
  (SELECT COUNT(*) FROM main.platform_actor_audit_events
    WHERE audit_event_id COLLATE BINARY = ? COLLATE BINARY) AS audit_event_id_count,
  (SELECT COUNT(*) FROM main.web_registry_write_operations
    WHERE trace_id COLLATE BINARY = ? COLLATE BINARY) AS trace_id_count,
  (SELECT COUNT(*) FROM main.platform_agent_config_versions
    WHERE created_by_actor_assertion_id COLLATE BINARY = ? COLLATE BINARY) AS config_creator_count`;

const INSERT_CONFIGURATION_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations (
  operation_id, org_id, application_id, installation_id,
  auth_session_id, actor_id, authorizing_action, fact_kind,
  canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id,
  executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
  agent_id,
  expected_agent_current_config_version, expected_agent_next_config_version,
  expected_agent_row_version, expected_agent_display_name, expected_agent_status,
  expected_agent_creator_actor_id, expected_agent_creator_assertion_id,
  expected_agent_creator_trace_id, expected_agent_created_at_ms,
  expected_agent_updated_at_ms,
  config_version, configuration_digest, resolved_bundle_digest,
  config_fact_assertion_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'CONFIG_PUBLISH', 'CONFIGURATION',
  ?, ?, ?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
  ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_CONFIGURATION_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions (
  assertion_id, org_id, application_id, installation_id,
  auth_session_id, actor_id, write_operation_id,
  action, authorization_plane, authorizing_action,
  agent_id, session_id, conversation_id,
  matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision,
  conversation_revision, conversation_agent_revision, interaction_grant_revision,
  expected_target_revision, expected_agent_row_version,
  trace_id, expires_at_ms, created_at_ms
) VALUES (
  ?, ?, NULL, NULL, ?, ?, ?,
  'CONFIG_PUBLISH', 'AGENT_ADMIN', 'CONFIG_PUBLISH',
  ?, NULL, NULL, ?, ?, ?, ?,
  NULL, NULL, NULL, NULL, ?, ?, ?, ?
)`;

const INSERT_CONFIGURATION_REFERENCE_SQL = `INSERT INTO main.platform_agent_config_asset_refs (
  org_id, agent_id, config_version, asset_kind,
  asset_ordinal, asset_version_id, asset_digest
) VALUES (?, ?, ?, ?, ?, ?, ?)`;

const INSERT_CONFIGURATION_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events (
  audit_event_id, actor_assertion_id, write_operation_id,
  audit_action, org_id, actor_id, executor_service_principal_id,
  trace_id, created_at_ms, fact_revision,
  application_id, installation_id, conversation_id, agent_id, session_id,
  config_version, configuration_digest, resolved_bundle_digest,
  asset_version_id, asset_kind, asset_digest,
  policy_action, subject_kind, subject_issuer, subject_id, resulting_status
) VALUES (
  ?, ?, ?, 'CONFIG_PUBLISHED', ?, ?, ?, ?, ?, NULL,
  NULL, NULL, NULL, ?, NULL, ?, ?, ?,
  NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL
)`;

const INSERT_CONFIGURATION_PARENT_SQL = `INSERT INTO main.platform_agent_config_versions (
  org_id, agent_id, config_version, schema_version,
  configuration_digest, configuration_json,
  tool_manifest_ref_count, skill_ref_count, resolved_bundle_digest,
  created_by_actor_id, created_by_actor_assertion_id,
  created_trace_id, created_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const SCAN_ALL_CONFIGURATION_IDENTITIES_SQL = `SELECT
  org_id, agent_id, config_version, created_by_actor_assertion_id
FROM main.platform_agent_config_versions
ORDER BY org_id COLLATE BINARY ASC, agent_id COLLATE BINARY ASC, config_version ASC`;

const SCAN_ALL_CONFIGURATION_REFERENCE_IDENTITIES_SQL = `SELECT
  org_id, agent_id, config_version, asset_kind, asset_ordinal
FROM main.platform_agent_config_asset_refs
ORDER BY
  org_id COLLATE BINARY ASC,
  agent_id COLLATE BINARY ASC,
  config_version ASC,
  asset_kind COLLATE BINARY ASC,
  asset_ordinal ASC`;

function fail(code: RegistryWriterErrorCodeV12, message: string): never {
  throw new RegistryWriterErrorV12(code, message);
}

function exactRecord<T extends object>(
  entries: readonly (readonly [string, unknown])[],
): T {
  const value = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const entry of entries) {
    OBJECT_DEFINE_PROPERTY(value, entry[0], {
      value: entry[1],
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return OBJECT_FREEZE(value) as T;
}

function captureInput(value: unknown): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" ||
    value === null ||
    (OBJECT_GET_PROTOTYPE_OF(value) !== Object.prototype &&
      OBJECT_GET_PROTOTYPE_OF(value) !== null)
  ) {
    fail("INVALID_INPUT", "configuration publication input must be an exact plain record");
  }
  const descriptors = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(value);
  const keys = ["agentId", "expectedAgentRowVersion", "configuration"] as const;
  const ownKeys = REFLECT_OWN_KEYS(descriptors);
  if (
    ownKeys.length !== keys.length ||
    ownKeys.some((key, index) => key !== keys[index])
  ) {
    fail("INVALID_INPUT", "configuration publication input keys or order are invalid");
  }
  const captured = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      fail("INVALID_INPUT", "configuration publication input must use enumerable data properties");
    }
    OBJECT_DEFINE_PROPERTY(captured, key, { value: descriptor.value, enumerable: true });
  }
  return OBJECT_FREEZE(captured);
}

function captureFactoryInput(
  value: RegistryAgentConfigurationOperationsFactoryInputV12,
): RegistryAgentConfigurationOperationsFactoryInputV12 {
  if (
    typeof value !== "object" ||
    value === null ||
    (OBJECT_GET_PROTOTYPE_OF(value) !== Object.prototype &&
      OBJECT_GET_PROTOTYPE_OF(value) !== null)
  ) {
    throw new TypeError("Registry configuration factory input must be an exact plain record");
  }
  const descriptors = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(value);
  const keys = [
    "openConfiguredWriterConnection",
    "openFreshClassifierConnection",
    "openFreshReopenConnection",
    "requestContextAcceptor",
    "serviceContextAcceptor",
    "publishAgentConfigurationIssuer",
    "writeHandleAcceptor",
    "actorFactIntegrityPort",
    "storedActorFactIntegrityPort",
    "assetResolverPort",
  ] as const;
  const ownKeys = REFLECT_OWN_KEYS(descriptors);
  if (
    ownKeys.length !== keys.length ||
    ownKeys.some((key, index) => key !== keys[index])
  ) {
    throw new TypeError("Registry configuration factory input keys or order are invalid");
  }
  const captured = OBJECT_CREATE(null) as RegistryAgentConfigurationOperationsFactoryInputV12;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError("Registry configuration factory input must use enumerable data properties");
    }
    OBJECT_DEFINE_PROPERTY(captured, key, {
      value: descriptor.value,
      enumerable: true,
    });
  }
  return OBJECT_FREEZE(captured);
}

function matches(pattern: RegExp, value: string): boolean {
  return REFLECT_APPLY(REGEXP_TEST, pattern, [value]) as boolean;
}

function requirePlatformId(
  value: unknown,
  prefix: string,
  code: RegistryWriterErrorCodeV12 = "INVALID_INPUT",
): string {
  if (
    typeof value !== "string" ||
    value.length !== 26 ||
    !value.startsWith(prefix) ||
    !matches(PLATFORM_ID, value.slice(4))
  ) {
    fail(code, `value must be an exact ${prefix} platform id`);
  }
  return value;
}

function requireBoundedText(value: unknown, minimum: number, maximum: number): string {
  if (typeof value !== "string" || value.includes("\0")) {
    fail("INVALID_INPUT", "value must be bounded text without NUL");
  }
  const bytes = encodeText(value);
  if (bytes.byteLength < minimum || bytes.byteLength > maximum) {
    fail("INVALID_INPUT", "text byte length is outside its exact bound");
  }
  return value;
}

function requireDigest(value: unknown): string {
  if (typeof value !== "string" || !matches(SHA256_HEX, value)) {
    fail("CORRUPT_STORED_STATE", "digest is not lowercase SHA-256");
  }
  return value;
}

function parsePositiveDecimal(value: unknown): bigint {
  if (typeof value !== "string" || !matches(POSITIVE_DECIMAL, value)) {
    fail("INVALID_INPUT", "expectedAgentRowVersion must be canonical positive decimal");
  }
  const parsed = BigInt(value);
  if (parsed > INT64_MAX || REFLECT_APPLY(BIGINT_TO_STRING, parsed, []) !== value) {
    fail("INVALID_INPUT", "expectedAgentRowVersion is outside signed-64 range");
  }
  return parsed;
}

function encodeText(value: string): Uint8Array {
  return REFLECT_APPLY(TEXT_ENCODER_ENCODE, TEXT_ENCODER, [value]) as Uint8Array;
}

function copyBytes(value: Uint8Array): Uint8Array {
  return new UINT8_ARRAY(value);
}

function u32(value: number): Uint8Array {
  if (!Number.isInteger(value) || value < 0 || value > 0xffff_ffff) {
    fail("INVALID_INPUT", "u32 framing value is outside range");
  }
  const bytes = new UINT8_ARRAY(4);
  new DataView(bytes.buffer).setUint32(0, value, false);
  return bytes;
}

function u64(value: bigint): Uint8Array {
  if (value < 0n || value > INT64_MAX) fail("INVALID_INPUT", "u64 value is outside signed-64 range");
  const bytes = new UINT8_ARRAY(8);
  new DataView(bytes.buffer).setBigUint64(0, value, false);
  return bytes;
}

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (const part of parts) {
    if (length > 67_108_864 - part.byteLength) {
      fail("INVALID_INPUT", "canonical configuration request is too large");
    }
    length += part.byteLength;
  }
  const bytes = new UINT8_ARRAY(length);
  let offset = 0;
  for (const part of parts) {
    REFLECT_APPLY(UINT8_ARRAY_SET, bytes, [part, offset]);
    offset += part.byteLength;
  }
  return bytes;
}

function domain(value: string): Uint8Array {
  return concatBytes([encodeText(value), UINT8_ARRAY.of(0)]);
}

function frameText(value: string): Uint8Array {
  const bytes = encodeText(value);
  return concatBytes([u32(bytes.byteLength), bytes]);
}

function frameBytes(value: Uint8Array): Uint8Array {
  return concatBytes([u32(value.byteLength), value]);
}

function optionalU64(value: bigint | null): Uint8Array {
  return value === null
    ? UINT8_ARRAY.of(0)
    : concatBytes([UINT8_ARRAY.of(1), u64(value)]);
}

function sha256(value: Uint8Array): Uint8Array {
  return new UINT8_ARRAY(createHash("sha256").update(value).digest());
}

function digestBytes(value: string): Uint8Array {
  const bytes = new UINT8_ARRAY(BUFFER_FROM(value, "hex"));
  if (bytes.byteLength !== 32) fail("CORRUPT_STORED_STATE", "digest did not decode to raw32");
  return bytes;
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.byteLength !== right.byteLength) return false;
  let difference = 0;
  for (let index = 0; index < left.byteLength; index += 1) {
    difference |= left[index]! ^ right[index]!;
  }
  return difference === 0;
}

function configurationRequestBytes(
  agentId: string,
  expectedAgentRowVersion: bigint,
  configurationJsonBytes: Uint8Array,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/publish-configuration/v1"),
    frameText(agentId),
    u64(expectedAgentRowVersion),
    frameBytes(configurationJsonBytes),
  ]);
}

function canonicalizeInput(value: RegistryPublishAgentConfigurationInputV12): CanonicalConfigurationInput {
  const captured = captureInput(value);
  const agentId = requirePlatformId(captured.agentId, "agt_");
  const expectedAgentRowVersion = parsePositiveDecimal(captured.expectedAgentRowVersion);
  let configuration: CanonicalAgentConfigurationV2;
  try {
    configuration = canonicalAgentConfigurationV2(captured.configuration);
  } catch (error) {
    if (error instanceof RegistryConfigurationV2Error) {
      fail("INVALID_INPUT", "Agent configuration is not canonical schema-v1 input");
    }
    throw error;
  }
  const configurationJsonBytes = configuration.copyConfigurationJsonBytes();
  return OBJECT_FREEZE({
    agentId,
    expectedAgentRowVersion,
    configuration,
    requestCanonicalBytes: configurationRequestBytes(
      agentId,
      expectedAgentRowVersion,
      configurationJsonBytes,
    ),
  });
}

function checkedAdd(value: bigint, addition: bigint, maximum: bigint): bigint {
  if (addition < 0n || value > maximum - addition) {
    fail("RESOLUTION_REJECTED", "resolved configuration exceeds an aggregate limit");
  }
  return value + addition;
}

function skillDirectoryCount(paths: readonly string[]): bigint {
  const directories: string[] = ["."];
  for (const path of paths) {
    let slash = path.indexOf("/");
    while (slash >= 0) {
      const directory = path.slice(0, slash);
      let present = false;
      for (const existing of directories) {
        if (existing === directory) {
          present = true;
          break;
        }
      }
      if (!present) directories.push(directory);
      slash = path.indexOf("/", slash + 1);
    }
  }
  return BigInt(directories.length);
}

function contains(values: readonly string[], candidate: string): boolean {
  for (const value of values) if (value === candidate) return true;
  return false;
}

function resolveConfiguration(
  resolver: RegistryAgentAssetResolverPortV12,
  orgId: string,
  input: CanonicalConfigurationInput | Readonly<{
    readonly agentId: string;
    readonly configuration: CanonicalAgentConfigurationV2;
  }>,
): ResolvedConfiguration {
  const toolManifestReferences: RegistryConfigurationV2Reference[] = [];
  const skillReferences: RegistryConfigurationV2Reference[] = [];
  const toolAssets: ReturnType<RegistryAgentAssetResolverPortV12["resolveToolManifestReference"]>[] = [];
  const skillAssets: ReturnType<RegistryAgentAssetResolverPortV12["resolveSkillVersionReference"]>[] = [];

  // The complete reference pass is deliberately finished before any aggregate
  // or name-policy rejection, so an earlier missing/corrupt retained reference
  // always wins over a later semantic bundle conflict.
  for (let index = 0; index < input.configuration.configuration.tools.manifests.length; index += 1) {
    const assetVersionId = input.configuration.configuration.tools.manifests[index]!;
    let asset;
    try {
      asset = resolver.resolveToolManifestReference(orgId, input.agentId, assetVersionId);
    } catch (error) {
      if (error instanceof RegistryWriterErrorV12) throw error;
      fail("CORRUPT_STORED_STATE", "Tool resolver rejected an exact retained reference");
    }
    if (
      asset.kind !== "TOOL_MANIFEST" ||
      typeof asset.assetDigest !== "string" ||
      !matches(SHA256_HEX, asset.assetDigest) ||
      !Number.isSafeInteger(asset.byteSize) ||
      asset.byteSize < 1 ||
      typeof asset.manifest?.name !== "string"
    ) {
      fail("CORRUPT_STORED_STATE", "Tool resolver returned a non-canonical token");
    }
    toolAssets.push(asset);
    toolManifestReferences.push(OBJECT_FREEZE({
      assetOrdinal: index,
      assetVersionId,
      assetDigest: asset.assetDigest,
    }));
  }

  for (let index = 0; index < input.configuration.configuration.skills.length; index += 1) {
    const assetVersionId = input.configuration.configuration.skills[index]!;
    let asset;
    try {
      asset = resolver.resolveSkillVersionReference(orgId, input.agentId, assetVersionId);
    } catch (error) {
      if (error instanceof RegistryWriterErrorV12) throw error;
      fail("CORRUPT_STORED_STATE", "Skill resolver rejected an exact retained reference");
    }
    if (
      asset.kind !== "SKILL" ||
      typeof asset.assetDigest !== "string" ||
      !matches(SHA256_HEX, asset.assetDigest) ||
      !Number.isSafeInteger(asset.byteSize) ||
      asset.byteSize < 1 ||
      !Number.isSafeInteger(asset.fileCount) ||
      asset.fileCount < 1 ||
      asset.fileCount !== asset.files.length ||
      typeof asset.name !== "string"
    ) {
      fail("CORRUPT_STORED_STATE", "Skill resolver returned a non-canonical token");
    }
    skillAssets.push(asset);
    skillReferences.push(OBJECT_FREEZE({
      assetOrdinal: index,
      assetVersionId,
      assetDigest: asset.assetDigest,
    }));
  }

  let resolvedBytes = BigInt(input.configuration.copyConfigurationJsonBytes().byteLength);
  for (const asset of toolAssets) {
    resolvedBytes = checkedAdd(resolvedBytes, BigInt(asset.byteSize), MAX_RESOLVED_BYTES);
  }
  for (const asset of skillAssets) {
    resolvedBytes = checkedAdd(resolvedBytes, BigInt(asset.byteSize), MAX_RESOLVED_BYTES);
  }

  let skillFileCount = 0n;
  for (let index = 0; index < skillAssets.length; index += 1) {
    skillFileCount = checkedAdd(
      skillFileCount,
      BigInt(skillAssets[index]!.fileCount),
      MAX_SKILL_FILES,
    );
  }

  let skillDirectoryTotal = 0n;
  for (let index = 0; index < skillAssets.length; index += 1) {
    const asset = skillAssets[index]!;
    skillDirectoryTotal = checkedAdd(
      skillDirectoryTotal,
      skillDirectoryCount(asset.files.map((file) => file.filePath)),
      MAX_SKILL_DIRECTORIES,
    );
  }

  const toolNames: string[] = [];
  for (let index = 0; index < input.configuration.configuration.tools.builtins.length; index += 1) {
    const name = input.configuration.configuration.tools.builtins[index]!;
    if (contains(toolNames, name)) {
      fail("RESOLUTION_REJECTED", `built-in Tool name collides at index ${index}`);
    }
    toolNames.push(name);
  }
  for (let index = 0; index < toolAssets.length; index += 1) {
    const name = toolAssets[index]!.manifest.name;
    if (contains(toolNames, name)) {
      fail("RESOLUTION_REJECTED", `manifest Tool name collides at index ${index}`);
    }
    toolNames.push(name);
  }

  const skillNames: string[] = [];
  for (let index = 0; index < skillAssets.length; index += 1) {
    const name = skillAssets[index]!.name;
    if (contains(skillNames, name)) {
      fail("RESOLUTION_REJECTED", `Skill name collides at index ${index}`);
    }
    skillNames.push(name);
  }
  for (let index = 0; index < skillAssets.length; index += 1) {
    for (const allowedTool of skillAssets[index]!.allowedTools) {
      if (!contains(toolNames, allowedTool)) {
        fail("RESOLUTION_REJECTED", `Skill allowed Tool is absent at index ${index}`);
      }
    }
  }

  let canonical: CanonicalResolvedAgentConfigurationV2;
  try {
    canonical = canonicalResolvedAgentConfigurationV2({
      configuration: input.configuration,
      toolManifestReferences: OBJECT_FREEZE(toolManifestReferences),
      skillReferences: OBJECT_FREEZE(skillReferences),
    });
  } catch (error) {
    if (error instanceof RegistryConfigurationV2Error) {
      fail("CORRUPT_STORED_STATE", "resolved reference token construction failed");
    }
    throw error;
  }
  return OBJECT_FREEZE({
    canonical,
    toolManifestReferences: canonical.toolManifestReferences,
    skillReferences: canonical.skillReferences,
  });
}

function pragmaInteger(
  database: RegistryConfigurationReadDatabaseV12,
  name:
    | "foreign_keys"
    | "recursive_triggers"
    | "ignore_check_constraints"
    | "defer_foreign_keys"
    | "trusted_schema"
    | "synchronous"
    | "query_only",
): number {
  const sql = name === "foreign_keys"
    ? "PRAGMA foreign_keys"
    : name === "recursive_triggers"
      ? "PRAGMA recursive_triggers"
      : name === "ignore_check_constraints"
        ? "PRAGMA ignore_check_constraints"
        : name === "defer_foreign_keys"
          ? "PRAGMA defer_foreign_keys"
          : name === "trusted_schema"
            ? "PRAGMA trusted_schema"
            : name === "synchronous"
              ? "PRAGMA synchronous"
              : "PRAGMA query_only";
  const row = database.prepare(sql).get() as SqlRow | undefined;
  const value = row?.[name];
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new TypeError(`Registry configuration ${name} PRAGMA is not an integer`);
  }
  return value;
}

function journalMode(database: RegistryConfigurationReadDatabaseV12): string {
  const row = database.prepare("PRAGMA journal_mode").get() as SqlRow | undefined;
  const value = row?.journal_mode;
  if (typeof value !== "string") {
    throw new TypeError("Registry configuration journal_mode PRAGMA is not text");
  }
  return value;
}

function assertNodeConnectionPolicy(
  database: DatabaseSync,
  role: "writer" | "classifier",
): void {
  const databaseList = database.prepare("PRAGMA database_list").all() as SqlRow[];
  const tempCount = bigintStatement(
    database,
    "SELECT count(*) AS count FROM temp.sqlite_schema",
  ).get() as SqlRow | undefined;
  const bigintProbe = bigintStatement(
    database,
    "SELECT CAST(1 AS INTEGER) AS value",
  ).get() as SqlRow | undefined;
  const hasOnlyMainAndEmptyTemp =
    (databaseList.length === 1 || databaseList.length === 2) &&
    databaseList[0]?.name === "main" &&
    typeof databaseList[0]?.file === "string" &&
    databaseList[0].file.length !== 0 &&
    (databaseList.length === 1 ||
      (databaseList[1]?.name === "temp" && databaseList[1]?.file === ""));
  if (
    !hasOnlyMainAndEmptyTemp ||
    tempCount?.count !== 0n ||
    bigintProbe?.value !== 1n
  ) {
    throw new TypeError(`Registry configuration ${role} connection policy is not exact`);
  }
}

function requireNodeDatabase(
  value: unknown,
  role: "writer" | "classifier",
): DatabaseSync {
  if (
    typeof value !== "object" ||
    value === null ||
    OBJECT_GET_PROTOTYPE_OF(value) !== DatabaseSync.prototype
  ) {
    throw new TypeError(`Registry configuration ${role} connection must be exact node:sqlite DatabaseSync`);
  }
  const database = value as DatabaseSync;
  if (
    database.isOpen !== true ||
    database.isTransaction ||
    pragmaInteger(database, "foreign_keys") !== 1 ||
    pragmaInteger(database, "recursive_triggers") !== 1 ||
    pragmaInteger(database, "ignore_check_constraints") !== 0 ||
    pragmaInteger(database, "defer_foreign_keys") !== 0 ||
    pragmaInteger(database, "trusted_schema") !== 0 ||
    pragmaInteger(database, "synchronous") !== 2 ||
    journalMode(database) !== "wal" ||
    pragmaInteger(database, "query_only") !== (role === "writer" ? 0 : 1)
  ) {
    throw new TypeError(`Registry configuration ${role} connection PRAGMAs are not exact`);
  }
  assertNodeConnectionPolicy(database, role);
  return database;
}

function requireBetterReadDatabase(
  value: unknown,
): RegistryConfigurationBetterReadDatabaseV12 {
  if (
    typeof value !== "object" ||
    value === null ||
    OBJECT_GET_PROTOTYPE_OF(value) !== BetterSqlite3.prototype
  ) {
    throw new TypeError(
      "Registry configuration reopen connection must be an exact better-sqlite3 Database",
    );
  }
  const candidate = value as Partial<RegistryConfigurationBetterReadDatabaseV12>;
  if (
    typeof candidate.prepare !== "function" ||
    typeof candidate.exec !== "function" ||
    typeof candidate.close !== "function" ||
    candidate.open !== true ||
    candidate.inTransaction !== false ||
    candidate.readonly !== true
  ) {
    throw new TypeError(
      "Registry configuration reopen connection must be an open read-only better-sqlite3 database",
    );
  }
  const database = value as RegistryConfigurationBetterReadDatabaseV12;
  const databaseList = database.prepare("PRAGMA database_list").all() as SqlRow[];
  const tempCount = database.prepare(
    "SELECT count(*) AS count FROM temp.sqlite_schema",
  ).safeIntegers(true).get() as SqlRow | undefined;
  const bigintProbe = database.prepare(
    "SELECT CAST(1 AS INTEGER) AS value",
  ).safeIntegers(true).get() as SqlRow | undefined;
  if (
    pragmaInteger(database, "foreign_keys") !== 1 ||
    pragmaInteger(database, "recursive_triggers") !== 1 ||
    pragmaInteger(database, "ignore_check_constraints") !== 0 ||
    pragmaInteger(database, "defer_foreign_keys") !== 0 ||
    pragmaInteger(database, "trusted_schema") !== 0 ||
    pragmaInteger(database, "synchronous") !== 2 ||
    journalMode(database) !== "wal" ||
    pragmaInteger(database, "query_only") !== 1 ||
    databaseList.length !== 1 ||
    databaseList[0]?.name !== "main" ||
    typeof databaseList[0]?.file !== "string" ||
    databaseList[0].file.length === 0 ||
    tempCount?.count !== 0n ||
    bigintProbe?.value !== 1n
  ) {
    throw new TypeError("Registry configuration reopen connection PRAGMAs are not exact");
  }
  return database;
}

function bigintStatement(
  database: RegistryConfigurationReadDatabaseV12,
  sql: string,
): RegistryConfigurationReadStatementV12 {
  if (OBJECT_GET_PROTOTYPE_OF(database) === DatabaseSync.prototype) {
    const statement = (database as DatabaseSync).prepare(sql);
    statement.setReadBigInts(true);
    return statement as RegistryConfigurationReadStatementV12;
  }
  const statement = (database as RegistryConfigurationBetterReadDatabaseV12).prepare(sql);
  statement.safeIntegers(true);
  return statement;
}

function requireBigint(
  value: unknown,
  minimum: bigint,
  label: string,
  code: RegistryWriterErrorCodeV12 = "CORRUPT_STORED_STATE",
): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    fail(code, `${label} is outside signed-64 range`);
  }
  return value;
}

function requireCount(value: unknown, label: string): bigint {
  return requireBigint(value, 0n, label);
}

function requireRawBytes(value: unknown, label: string): Uint8Array {
  if (
    typeof value !== "object" ||
    value === null ||
    (OBJECT_GET_PROTOTYPE_OF(value) !== UINT8_ARRAY.prototype &&
      !(REFLECT_APPLY(BUFFER_IS_BUFFER, Buffer, [value]) as boolean))
  ) {
    fail("CORRUPT_STORED_STATE", `${label} is not a stored byte value`);
  }
  return copyBytes(value as Uint8Array);
}

function typeIs(row: SqlRow, key: string, expected: string): void {
  const actual = requireRawBytes(row[`${key}_storage_class_bytes`], `${key} storage class`);
  if (!equalBytes(actual, encodeText(expected))) {
    fail("CORRUPT_STORED_STATE", `${key} storage class is not ${expected}`);
  }
}

function storedText(row: SqlRow, key: string): string {
  typeIs(row, key, "text");
  const bytes = requireRawBytes(row[`${key}_value_bytes`], key);
  let value: string;
  try {
    value = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;
  } catch {
    fail("CORRUPT_STORED_STATE", `${key} is not fatal UTF-8`);
  }
  if (!equalBytes(bytes, encodeText(value!))) {
    fail("CORRUPT_STORED_STATE", `${key} does not round-trip as UTF-8`);
  }
  return value!;
}

function storedTextBytes(row: SqlRow, key: string): Uint8Array {
  const value = storedText(row, key);
  return encodeText(value);
}

function storedInteger(row: SqlRow, key: string, minimum = 0n): bigint {
  typeIs(row, key, "integer");
  return requireBigint(row[`${key}_value`], minimum, key);
}

function readRows(
  database: RegistryConfigurationReadDatabaseV12,
  sql: string,
  bindings: readonly (string | bigint | Uint8Array)[],
  hasInteger: boolean,
): readonly SqlRow[] {
  const statement = hasInteger ? bigintStatement(database, sql) : database.prepare(sql);
  return statement.all(...bindings) as SqlRow[];
}

function databaseIsOpen(database: RegistryConfigurationReadDatabaseV12): boolean {
  return OBJECT_GET_PROTOTYPE_OF(database) === DatabaseSync.prototype
    ? (database as DatabaseSync).isOpen
    : (database as RegistryConfigurationBetterReadDatabaseV12).open;
}

function databaseIsTransaction(database: RegistryConfigurationReadDatabaseV12): boolean {
  return OBJECT_GET_PROTOTYPE_OF(database) === DatabaseSync.prototype
    ? (database as DatabaseSync).isTransaction
    : (database as RegistryConfigurationBetterReadDatabaseV12).inTransaction;
}

function closeFresh(database: RegistryConfigurationReadDatabaseV12): void {
  if (databaseIsOpen(database)) database.close();
}

function withReadSnapshot<Result>(
  database: RegistryConfigurationReadDatabaseV12,
  body: () => Result,
): Result {
  database.exec("BEGIN");
  if (!databaseIsTransaction(database)) {
    throw new Error("Registry configuration read snapshot did not open");
  }
  try {
    const result = body();
    database.exec("ROLLBACK");
    if (databaseIsTransaction(database)) {
      throw new Error("Registry configuration read snapshot did not close");
    }
    return result;
  } catch (error) {
    if (databaseIsTransaction(database)) {
      try {
        database.exec("ROLLBACK");
      } catch (cleanupError) {
        throw new AggregateError(
          [error, cleanupError],
          "Registry configuration read and snapshot cleanup both failed",
        );
      }
    }
    throw error;
  }
}

function readAdmission(
  database: RegistryConfigurationReadDatabaseV12,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  agentId: string,
): ConfigurationAdmission {
  const row = bigintStatement(database, CONFIGURATION_ADMISSION_SQL).get(
    request.orgId,
    request.applicationId,
    request.installationId,
    request.authSessionId,
    request.actorId,
    request.providerIssuer,
    request.actorId,
    request.orgId,
    agentId,
    request.orgId,
    agentId,
    service.servicePrincipalId,
  ) as SqlRow | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "configuration admission returned no authority row");
  const nowMs = requireBigint(row.now_ms, 0n, "authority time");
  if (
    requireCount(row.auth_count, "auth count") !== 1n ||
    row.auth_status !== "ACTIVE" ||
    row.actor_status !== "ACTIVE" ||
    row.auth_revoked_at_ms !== null ||
    row.actor_revoked_at_ms !== null
  ) {
    fail("UNAUTHENTICATED", "current Registry identity is unavailable");
  }
  const authCreatedAtMs = requireBigint(row.auth_created_at_ms, 0n, "auth creation time");
  const authExpiresAtMs = requireBigint(row.auth_expires_at_ms, 0n, "auth expiry");
  const providerExpiresAtMs = requireBigint(row.provider_expires_at_ms, 0n, "provider expiry");
  if (
    nowMs < authCreatedAtMs ||
    nowMs >= authExpiresAtMs ||
    nowMs >= providerExpiresAtMs ||
    nowMs >= request.expiresAtMs
  ) {
    fail("UNAUTHENTICATED", "current Registry identity has expired");
  }
  if (requireCount(row.service_count, "service count") !== 1n) {
    fail("UNAUTHENTICATED", "authenticated Registry service is unavailable");
  }
  const agentCount = requireCount(row.agent_count, "Agent count");
  if (agentCount === 0n) fail("NOT_FOUND", "Agent is absent in the authenticated organization");
  if (agentCount !== 1n) fail("CORRUPT_STORED_STATE", "Agent selector is not unique");
  if (row.agent_status !== "ACTIVE") fail("INACTIVE_PARENT", "Agent is not active");
  if (
    row.matched_subject_kind !== "ACTOR" &&
    row.matched_subject_kind !== "GROUP" &&
    row.matched_subject_kind !== "ROLE"
  ) {
    fail("FORBIDDEN", "CONFIG_PUBLISH authorization is absent");
  }
  if (
    row.next_config_version_type !== "integer" ||
    row.row_version_type !== "integer" ||
    row.created_at_ms_type !== "integer" ||
    row.updated_at_ms_type !== "integer" ||
    (row.current_config_version !== null && row.current_config_version_type !== "integer")
  ) {
    fail("CORRUPT_STORED_STATE", "Agent authority integers have wrong storage classes");
  }
  const currentConfigVersion = row.current_config_version === null
    ? null
    : requireBigint(row.current_config_version, 1n, "current configuration version");
  const nextConfigVersion = requireBigint(row.next_config_version, 1n, "next configuration version");
  const rowVersion = requireBigint(row.row_version, 1n, "Agent row version");
  if (
    (currentConfigVersion === null && nextConfigVersion !== 1n) ||
    (currentConfigVersion !== null &&
      (currentConfigVersion === INT64_MAX || nextConfigVersion !== currentConfigVersion + 1n))
  ) {
    fail("CORRUPT_STORED_STATE", "Agent configuration selector is not dense");
  }
  return OBJECT_FREEZE({
    nowMs,
    authorityExpiresAtMs:
      authExpiresAtMs < providerExpiresAtMs ? authExpiresAtMs : providerExpiresAtMs,
    matchedSubjectKind: row.matched_subject_kind,
    matchedSubjectIssuer: requireBoundedText(row.matched_subject_issuer, 0, 1_024),
    matchedSubjectId: requireBoundedText(row.matched_subject_id, 1, 1_024),
    authorizationRevision: requireBigint(row.authorization_revision, 1n, "authorization revision"),
    currentConfigVersion,
    nextConfigVersion,
    rowVersion,
    displayName: requireBoundedText(row.display_name, 1, 256),
    status: "ACTIVE",
    creatorActorId: requirePlatformId(row.creator_actor_id, "act_", "CORRUPT_STORED_STATE"),
    creatorAssertionId: requirePlatformId(row.creator_assertion_id, "asn_", "CORRUPT_STORED_STATE"),
    creatorTraceId: requirePlatformId(row.creator_trace_id, "trc_", "CORRUPT_STORED_STATE"),
    createdAtMs: requireBigint(row.created_at_ms, 0n, "Agent creation time"),
    updatedAtMs: requireBigint(row.updated_at_ms, 0n, "Agent update time"),
  });
}

function assertVersionsAvailable(admission: ConfigurationAdmission): void {
  if (admission.nextConfigVersion >= INT64_MAX || admission.rowVersion >= INT64_MAX) {
    fail("VERSION_EXHAUSTED", "Agent configuration or row version is exhausted");
  }
}

function sameAuthorization(
  fact: ConfigurationFactIdentity,
  admission: ConfigurationAdmission,
): boolean {
  return fact.matchedSubjectKind === admission.matchedSubjectKind &&
    fact.matchedSubjectIssuer === admission.matchedSubjectIssuer &&
    fact.matchedSubjectId === admission.matchedSubjectId &&
    fact.authorizationRevision === admission.authorizationRevision;
}

function drawIdentifiers(): ConfigurationIdentifiers {
  return OBJECT_FREEZE({
    operationId: encodeRegistryRandomIdV12("WRITE_OPERATION", randomBytes(16)),
    assertionId: encodeRegistryRandomIdV12("ACTOR_ASSERTION", randomBytes(16)),
    auditEventId: encodeRegistryRandomIdV12("ACTOR_AUDIT_EVENT", randomBytes(16)),
    traceId: encodeRegistryRandomIdV12("TRACE", randomBytes(16)),
  });
}

function encodeRouteTarget(fact: ConfigurationFactIdentity): Uint8Array {
  return concatBytes([
    UINT8_ARRAY.of(0x04),
    frameText(fact.agentId),
    u64(fact.expectedAgentRowVersion),
    u64(fact.configVersion),
    frameBytes(digestBytes(fact.configurationDigest)),
    frameBytes(digestBytes(fact.resolvedBundleDigest)),
  ]);
}

function encodeFactIdentity(fact: ConfigurationFactIdentity): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-fact-identity/v1"),
    frameText(fact.servicePrincipalId),
    frameText(fact.requestApplicationId),
    frameText(fact.requestInstallationId),
    frameText("CONFIG_PUBLISH"),
    frameText(fact.matchedSubjectKind),
    frameText(fact.matchedSubjectIssuer),
    frameText(fact.matchedSubjectId),
    u64(fact.authorizationRevision),
    optionalU64(null),
    optionalU64(null),
    optionalU64(null),
    optionalU64(null),
    optionalU64(fact.expectedAgentRowVersion),
    frameBytes(encodeRouteTarget(fact)),
  ]);
}

class ByteReader {
  readonly #bytes: Uint8Array;
  #offset = 0;

  constructor(bytes: Uint8Array) {
    this.#bytes = copyBytes(bytes);
  }

  readByte(): number {
    if (this.#offset >= this.#bytes.byteLength) fail("INVALID_INPUT", "fact identity is truncated");
    return this.#bytes[this.#offset++]!;
  }

  readU32(): number {
    if (this.#offset > this.#bytes.byteLength - 4) fail("INVALID_INPUT", "fact identity u32 is truncated");
    const value = new DataView(
      this.#bytes.buffer,
      this.#bytes.byteOffset,
      this.#bytes.byteLength,
    ).getUint32(this.#offset, false);
    this.#offset += 4;
    return value;
  }

  readU64(): bigint {
    if (this.#offset > this.#bytes.byteLength - 8) fail("INVALID_INPUT", "fact identity u64 is truncated");
    const value = new DataView(
      this.#bytes.buffer,
      this.#bytes.byteOffset,
      this.#bytes.byteLength,
    ).getBigUint64(this.#offset, false);
    this.#offset += 8;
    if (value > INT64_MAX) fail("INVALID_INPUT", "fact identity u64 exceeds signed-64 range");
    return value;
  }

  readFrame(maximum: number): Uint8Array {
    const length = this.readU32();
    if (length > maximum || this.#offset > this.#bytes.byteLength - length) {
      fail("INVALID_INPUT", "fact identity frame is invalid");
    }
    const value = this.#bytes.slice(this.#offset, this.#offset + length);
    this.#offset += length;
    return value;
  }

  readText(maximum: number, minimum = 0): string {
    const bytes = this.readFrame(maximum);
    if (bytes.byteLength < minimum) fail("INVALID_INPUT", "fact identity text is too short");
    let text: string;
    try {
      text = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;
    } catch {
      fail("INVALID_INPUT", "fact identity text is not UTF-8");
    }
    if (!equalBytes(bytes, encodeText(text!)) || text!.includes("\0")) {
      fail("INVALID_INPUT", "fact identity text is not canonical");
    }
    return text!;
  }

  readOptionalU64(): bigint | null {
    const tag = this.readByte();
    if (tag === 0) return null;
    if (tag !== 1) fail("INVALID_INPUT", "fact identity optional-u64 tag is invalid");
    return this.readU64();
  }

  requireEnd(): void {
    if (this.#offset !== this.#bytes.byteLength) fail("INVALID_INPUT", "fact identity has an unknown tail");
  }
}

function parseConfigurationFactIdentity(bytes: Uint8Array): ConfigurationFactIdentity {
  const owned = copyBytes(bytes);
  const prefix = domain("agent-platform/registry-fact-identity/v1");
  if (owned.byteLength < prefix.byteLength || !equalBytes(owned.slice(0, prefix.byteLength), prefix)) {
    fail("INVALID_INPUT", "fact identity domain is invalid");
  }
  const reader = new ByteReader(owned.slice(prefix.byteLength));
  const servicePrincipalId = requireBoundedText(reader.readText(1_024, 1), 1, 1_024);
  const requestApplicationId = requireBoundedText(reader.readText(1_024, 1), 1, 1_024);
  const requestInstallationId = requirePlatformId(reader.readText(26, 26), "ins_");
  if (reader.readText(1_024, 1) !== "CONFIG_PUBLISH") {
    fail("INVALID_INPUT", "fact identity action is not CONFIG_PUBLISH");
  }
  const matchedSubjectKind = reader.readText(16, 1);
  if (
    matchedSubjectKind !== "ACTOR" &&
    matchedSubjectKind !== "GROUP" &&
    matchedSubjectKind !== "ROLE"
  ) {
    fail("INVALID_INPUT", "fact identity subject kind is invalid");
  }
  const matchedSubjectIssuer = requireBoundedText(reader.readText(1_024), 0, 1_024);
  const matchedSubjectId = requireBoundedText(reader.readText(1_024, 1), 1, 1_024);
  if (
    (matchedSubjectKind === "ACTOR" && matchedSubjectIssuer !== "") ||
    (matchedSubjectKind !== "ACTOR" && matchedSubjectIssuer.length === 0)
  ) {
    fail("INVALID_INPUT", "fact identity subject issuer shape is invalid");
  }
  const authorizationRevision = reader.readU64();
  if (authorizationRevision === 0n) fail("INVALID_INPUT", "authorization revision must be positive");
  for (let index = 0; index < 4; index += 1) {
    if (reader.readOptionalU64() !== null) {
      fail("INVALID_INPUT", "configuration fact has a foreign policy revision");
    }
  }
  const expectedAgentRowVersion = reader.readOptionalU64();
  if (expectedAgentRowVersion === null || expectedAgentRowVersion === 0n) {
    fail("INVALID_INPUT", "configuration fact has no expected Agent row version");
  }
  const routeBytes = reader.readFrame(1_024);
  reader.requireEnd();
  const route = new ByteReader(routeBytes);
  if (route.readByte() !== 0x04) fail("INVALID_INPUT", "configuration fact route tag is not 04");
  const agentId = requirePlatformId(route.readText(26, 26), "agt_");
  const targetExpectedAgentRowVersion = route.readU64();
  const configVersion = route.readU64();
  if (
    targetExpectedAgentRowVersion !== expectedAgentRowVersion ||
    configVersion === 0n
  ) {
    fail("INVALID_INPUT", "configuration fact route versions are inconsistent");
  }
  const configurationDigestBytes = route.readFrame(32);
  const resolvedBundleDigestBytes = route.readFrame(32);
  route.requireEnd();
  if (configurationDigestBytes.byteLength !== 32 || resolvedBundleDigestBytes.byteLength !== 32) {
    fail("INVALID_INPUT", "configuration fact digest framing is invalid");
  }
  const configurationDigest = Buffer.from(configurationDigestBytes).toString("hex");
  const resolvedBundleDigest = Buffer.from(resolvedBundleDigestBytes).toString("hex");
  const fact = OBJECT_FREEZE({
    servicePrincipalId,
    requestApplicationId,
    requestInstallationId,
    matchedSubjectKind,
    matchedSubjectIssuer,
    matchedSubjectId,
    authorizationRevision,
    expectedAgentRowVersion,
    agentId,
    configVersion,
    configurationDigest,
    resolvedBundleDigest,
  });
  if (!equalBytes(encodeFactIdentity(fact), owned)) {
    fail("INVALID_INPUT", "configuration fact identity is not canonically encoded");
  }
  return fact;
}

function issueRequest(
  request: RegistryAuthenticatedRequestContextV12,
  input: CanonicalConfigurationInput,
  admission: ConfigurationAdmission,
  resolved: ResolvedConfiguration,
  ids: ConfigurationIdentifiers,
  service: RegistryAuthenticatedServiceContextV12,
  expiresAtMs: bigint,
): RegistryWriteHandleIssueRequestV12 {
  const fact = OBJECT_FREEZE({
    servicePrincipalId: service.servicePrincipalId,
    requestApplicationId: request.applicationId,
    requestInstallationId: request.installationId,
    matchedSubjectKind: admission.matchedSubjectKind,
    matchedSubjectIssuer: admission.matchedSubjectIssuer,
    matchedSubjectId: admission.matchedSubjectId,
    authorizationRevision: admission.authorizationRevision,
    expectedAgentRowVersion: input.expectedAgentRowVersion,
    agentId: input.agentId,
    configVersion: admission.nextConfigVersion,
    configurationDigest: resolved.canonical.configurationDigest,
    resolvedBundleDigest: resolved.canonical.resolvedBundleDigest,
  }) satisfies ConfigurationFactIdentity;
  const requestCanonicalBytes = copyBytes(input.requestCanonicalBytes);
  return exactRecord<RegistryWriteHandleIssueRequestV12>([
    ["action", "CONFIG_PUBLISH"],
    ["operationId", ids.operationId],
    ["assertionId", ids.assertionId],
    ["auditEventId", ids.auditEventId],
    ["factKind", "CONFIGURATION"],
    ["orgId", request.orgId],
    ["actorId", request.actorId],
    ["authSessionId", request.authSessionId],
    ["applicationId", null],
    ["installationId", null],
    ["conversationId", null],
    ["agentId", input.agentId],
    ["sessionId", null],
    ["factIdentityCanonicalBytes", encodeFactIdentity(fact)],
    ["requestCanonicalBytes", requestCanonicalBytes],
    ["requestDigest", sha256(requestCanonicalBytes)],
    ["traceId", ids.traceId],
    ["issuedAtMs", admission.nowMs],
    ["expiresAtMs", expiresAtMs],
  ]);
}

function verifyComparison(
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  input: CanonicalConfigurationInput,
): Readonly<{ readonly ids: ConfigurationIdentifiers; readonly fact: ConfigurationFactIdentity }> {
  if (
    comparison.action !== "CONFIG_PUBLISH" ||
    comparison.factKind !== "CONFIGURATION" ||
    comparison.orgId !== request.orgId ||
    comparison.actorId !== request.actorId ||
    comparison.authSessionId !== request.authSessionId ||
    comparison.applicationId !== null ||
    comparison.installationId !== null ||
    comparison.conversationId !== null ||
    comparison.agentId !== input.agentId ||
    comparison.sessionId !== null ||
    !equalBytes(comparison.requestCanonicalBytes, input.requestCanonicalBytes) ||
    !equalBytes(comparison.requestDigest, sha256(input.requestCanonicalBytes))
  ) {
    fail("INVALID_INPUT", "configuration handle does not match the canonical request");
  }
  const ids = OBJECT_FREEZE({
    operationId: requirePlatformId(comparison.operationId, "rwo_"),
    assertionId: requirePlatformId(comparison.assertionId, "asn_"),
    auditEventId: requirePlatformId(comparison.auditEventId, "aud_"),
    traceId: requirePlatformId(comparison.traceId, "trc_"),
  });
  requireBigint(comparison.issuedAtMs, 0n, "handle issue time", "INVALID_INPUT");
  requireBigint(comparison.expiresAtMs, 0n, "handle expiry", "INVALID_INPUT");
  const fact = parseConfigurationFactIdentity(comparison.factIdentityCanonicalBytes);
  if (
    fact.servicePrincipalId !== service.servicePrincipalId ||
    fact.requestApplicationId !== request.applicationId ||
    fact.requestInstallationId !== request.installationId ||
    fact.agentId !== input.agentId ||
    fact.expectedAgentRowVersion !== input.expectedAgentRowVersion
  ) {
    fail("INVALID_INPUT", "configuration fact identity does not match provenance or input");
  }
  return OBJECT_FREEZE({ ids, fact });
}

function occupancy(
  database: RegistryConfigurationReadDatabaseV12,
  ids: ConfigurationIdentifiers,
): readonly bigint[] {
  const row = bigintStatement(database, CONFIGURATION_ID_OCCUPANCY_SQL).get(
    ids.operationId,
    ids.assertionId,
    ids.auditEventId,
    ids.traceId,
    ids.assertionId,
  ) as SqlRow | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "configuration id occupancy returned no row");
  return OBJECT_FREEZE([
    requireCount(row.operation_id_count, "operation id count"),
    requireCount(row.assertion_id_count, "assertion id count"),
    requireCount(row.audit_event_id_count, "audit id count"),
    requireCount(row.trace_id_count, "trace id count"),
    requireCount(row.config_creator_count, "configuration creator count"),
  ]);
}

function anyOccupied(values: readonly bigint[]): boolean {
  for (const value of values) if (value !== 0n) return true;
  return false;
}

function parseReferenceRows(
  rows: readonly SqlRow[],
  orgId: string,
  agentId: string,
  configVersion: bigint,
  kind: "TOOL_MANIFEST" | "SKILL",
): readonly RegistryConfigurationV2Reference[] {
  return OBJECT_FREEZE(rows.map((row, index) => {
    if (
      storedText(row, "org_id") !== orgId ||
      storedText(row, "agent_id") !== agentId ||
      storedInteger(row, "config_version", 1n) !== configVersion ||
      storedText(row, "asset_kind") !== kind ||
      storedInteger(row, "asset_ordinal") !== BigInt(index)
    ) {
      fail("CORRUPT_STORED_STATE", "configuration reference identity or ordinal is invalid");
    }
    const assetVersionId = requirePlatformId(
      storedText(row, "asset_version_id"),
      kind === "TOOL_MANIFEST" ? "tmv_" : "skv_",
      "CORRUPT_STORED_STATE",
    );
    const assetDigest = requireDigest(storedText(row, "asset_digest"));
    return OBJECT_FREEZE({ assetOrdinal: index, assetVersionId, assetDigest });
  }));
}

function exactReferences(
  left: readonly RegistryConfigurationV2Reference[],
  right: readonly RegistryConfigurationV2Reference[],
): boolean {
  if (left.length !== right.length) return false;
  for (let index = 0; index < left.length; index += 1) {
    const a = left[index]!;
    const b = right[index]!;
    if (
      a.assetOrdinal !== b.assetOrdinal ||
      a.assetVersionId !== b.assetVersionId ||
      a.assetDigest !== b.assetDigest
    ) return false;
  }
  return true;
}

function selectParentRowsByVersion(
  database: RegistryConfigurationReadDatabaseV12,
  orgId: string,
  agentId: string,
  configVersion: bigint,
): readonly SqlRow[] {
  return readRows(
    database,
    CONFIGURATION_PARENT_BY_VERSION_SQL,
    [orgId, agentId, configVersion],
    true,
  );
}

function selectParentRowsByAssertion(
  database: RegistryConfigurationReadDatabaseV12,
  assertionId: string,
): readonly SqlRow[] {
  return readRows(database, CONFIGURATION_PARENT_BY_ASSERTION_SQL, [assertionId], true);
}

function verifyConfigurationParent(
  database: RegistryConfigurationReadDatabaseV12,
  row: SqlRow,
  resolver: RegistryAgentAssetResolverPortV12,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedConfiguration {
  const orgId = requireBoundedText(storedText(row, "org_id"), 1, 1_024);
  const agentId = requirePlatformId(
    storedText(row, "agent_id"),
    "agt_",
    "CORRUPT_STORED_STATE",
  );
  const configVersion = storedInteger(row, "config_version", 1n);
  if (storedInteger(row, "schema_version", 1n) !== 1n) {
    fail("CORRUPT_STORED_STATE", "stored configuration schema version is not one");
  }
  const configurationDigest = requireDigest(storedText(row, "configuration_digest"));
  const configurationJsonBytes = storedTextBytes(row, "configuration_json");
  const toolManifestRefCount = storedInteger(row, "tool_manifest_ref_count");
  const skillRefCount = storedInteger(row, "skill_ref_count");
  const resolvedBundleDigest = requireDigest(storedText(row, "resolved_bundle_digest"));
  const createdByActorId = requirePlatformId(
    storedText(row, "created_by_actor_id"),
    "act_",
    "CORRUPT_STORED_STATE",
  );
  const createdByActorAssertionId = requirePlatformId(
    storedText(row, "created_by_actor_assertion_id"),
    "asn_",
    "CORRUPT_STORED_STATE",
  );
  const createdTraceId = requirePlatformId(
    storedText(row, "created_trace_id"),
    "trc_",
    "CORRUPT_STORED_STATE",
  );
  const createdAtMs = storedInteger(row, "created_at_ms");

  const toolManifestReferences = parseReferenceRows(
    readRows(
      database,
      CONFIGURATION_REFS_BY_KIND_SQL,
      [orgId, agentId, configVersion, "TOOL_MANIFEST"],
      true,
    ),
    orgId,
    agentId,
    configVersion,
    "TOOL_MANIFEST",
  );
  const skillReferences = parseReferenceRows(
    readRows(
      database,
      CONFIGURATION_REFS_BY_KIND_SQL,
      [orgId, agentId, configVersion, "SKILL"],
      true,
    ),
    orgId,
    agentId,
    configVersion,
    "SKILL",
  );
  if (
    BigInt(toolManifestReferences.length) !== toolManifestRefCount ||
    BigInt(skillReferences.length) !== skillRefCount
  ) {
    fail("CORRUPT_STORED_STATE", "configuration reference counts differ from the parent");
  }
  let parsed: CanonicalResolvedAgentConfigurationV2;
  try {
    parsed = parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes,
      toolManifestReferences,
      skillReferences,
    });
  } catch (error) {
    if (error instanceof RegistryConfigurationV2Error) {
      fail("CORRUPT_STORED_STATE", "stored configuration JSON or references are not canonical");
    }
    throw error;
  }
  const resolved = resolveConfiguration(resolver, orgId, {
    agentId,
    configuration: parsed,
  });
  if (
    parsed.configurationDigest !== configurationDigest ||
    parsed.resolvedBundleDigest !== resolvedBundleDigest ||
    resolved.canonical.configurationDigest !== configurationDigest ||
    resolved.canonical.resolvedBundleDigest !== resolvedBundleDigest ||
    !exactReferences(resolved.toolManifestReferences, toolManifestReferences) ||
    !exactReferences(resolved.skillReferences, skillReferences)
  ) {
    fail("CORRUPT_STORED_STATE", "stored complete-C does not reproduce from retained assets");
  }

  const operationRows = bigintStatement(
    database,
    CONFIGURATION_OPERATION_GRAPH_BY_ASSERTION_SQL,
  ).all(createdByActorAssertionId) as SqlRow[];
  if (operationRows.length !== 1) {
    fail("CORRUPT_STORED_STATE", "configuration O/A/E graph cardinality is not exact");
  }
  const operation = operationRows[0]!;
  const expectedAgentRowVersion = requireBigint(
    operation.expected_agent_row_version,
    1n,
    "expected Agent row version",
  );
  if (
    operation.authorizing_action !== "CONFIG_PUBLISH" ||
    operation.fact_kind !== "CONFIGURATION" ||
    operation.org_id !== orgId ||
    operation.agent_id !== agentId ||
    operation.actor_id !== createdByActorId ||
    operation.assertion_id !== createdByActorAssertionId ||
    operation.config_fact_assertion_id !== createdByActorAssertionId ||
    operation.trace_id !== createdTraceId ||
    operation.committed_at_ms !== createdAtMs ||
    operation.expected_agent_next_config_version !== configVersion ||
    operation.config_version !== configVersion ||
    operation.configuration_digest !== configurationDigest ||
    operation.resolved_bundle_digest !== resolvedBundleDigest ||
    operation.assertion_action !== "CONFIG_PUBLISH" ||
    operation.authorization_plane !== "AGENT_ADMIN" ||
    operation.assertion_authorizing_action !== "CONFIG_PUBLISH" ||
    operation.assertion_expected_agent_row_version !== expectedAgentRowVersion ||
    operation.audit_action !== "CONFIG_PUBLISHED" ||
    operation.audit_config_version !== configVersion ||
    operation.audit_configuration_digest !== configurationDigest ||
    operation.audit_resolved_bundle_digest !== resolvedBundleDigest ||
    expectedAgentRowVersion >= INT64_MAX
  ) {
    fail("CORRUPT_STORED_STATE", "configuration O/A/E fields differ from complete-C");
  }
  const requestCanonicalBytes = requireRawBytes(
    operation.canonical_request_bytes,
    "operation canonical request",
  );
  const requestDigest = requireRawBytes(
    operation.canonical_request_digest,
    "operation canonical request digest",
  );
  const expectedRequest = configurationRequestBytes(
    agentId,
    expectedAgentRowVersion,
    parsed.copyConfigurationJsonBytes(),
  );
  if (
    !equalBytes(requestCanonicalBytes, expectedRequest) ||
    !equalBytes(requestDigest, sha256(expectedRequest))
  ) {
    fail("CORRUPT_STORED_STATE", "stored configuration request bytes are not exact");
  }
  const fact = exactRecord<RegistryStoredConfigurationPublicationFactV12>([
    ["orgId", orgId],
    ["agentId", agentId],
    ["configVersion", configVersion],
    ["configurationDigest", configurationDigest],
    ["resolvedBundleDigest", resolvedBundleDigest],
    ["createdByActorId", createdByActorId],
    ["createdByActorAssertionId", createdByActorAssertionId],
    ["createdTraceId", createdTraceId],
    ["createdAtMs", createdAtMs],
    ["expectedAgentRowVersion", expectedAgentRowVersion],
    ["agentRowVersion", expectedAgentRowVersion + 1n],
    ["requestCanonicalBytes", copyBytes(requestCanonicalBytes)],
  ]);
  try {
    storedPort.assertStoredConfigurationPublication(fact);
  } catch {
    fail("CORRUPT_STORED_STATE", "stored configuration actor-fact graph is not exact");
  }
  return OBJECT_FREEZE({
    operationId: requirePlatformId(
      operation.operation_id,
      "rwo_",
      "CORRUPT_STORED_STATE",
    ),
    orgId,
    agentId,
    configVersion,
    configurationDigest,
    resolvedBundleDigest,
    createdByActorId,
    createdByActorAssertionId,
    createdTraceId,
    createdAtMs,
    expectedAgentRowVersion,
    agentRowVersion: expectedAgentRowVersion + 1n,
    canonical: parsed,
    requestCanonicalBytes,
  });
}

function selectConfigurationByVersion(
  database: RegistryConfigurationReadDatabaseV12,
  orgId: string,
  agentId: string,
  configVersion: bigint,
  resolver: RegistryAgentAssetResolverPortV12,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedConfiguration | null {
  const rows = selectParentRowsByVersion(database, orgId, agentId, configVersion);
  if (rows.length === 0) return null;
  if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "configuration version is not unique");
  return verifyConfigurationParent(database, rows[0]!, resolver, storedPort);
}

function exactCausalConfiguration(
  database: RegistryConfigurationReadDatabaseV12,
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  fact: ConfigurationFactIdentity,
  service: RegistryAuthenticatedServiceContextV12,
  resolver: RegistryAgentAssetResolverPortV12,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedConfiguration | null {
  const rows = selectParentRowsByAssertion(database, comparison.assertionId);
  if (rows.length === 0) return null;
  if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "creator assertion is not unique");
  const configuration = verifyConfigurationParent(database, rows[0]!, resolver, storedPort);
  const operationRows = bigintStatement(
    database,
    CONFIGURATION_OPERATION_GRAPH_BY_ASSERTION_SQL,
  ).all(comparison.assertionId) as SqlRow[];
  if (operationRows.length !== 1) fail("CORRUPT_STORED_STATE", "causal graph is not unique");
  const operation = operationRows[0]!;
  if (
    configuration.operationId !== comparison.operationId ||
    configuration.orgId !== comparison.orgId ||
    configuration.agentId !== fact.agentId ||
    configuration.configVersion !== fact.configVersion ||
    configuration.configurationDigest !== fact.configurationDigest ||
    configuration.resolvedBundleDigest !== fact.resolvedBundleDigest ||
    configuration.createdByActorId !== comparison.actorId ||
    configuration.createdByActorAssertionId !== comparison.assertionId ||
    configuration.createdTraceId !== comparison.traceId ||
    configuration.expectedAgentRowVersion !== fact.expectedAgentRowVersion ||
    operation.audit_event_id !== comparison.auditEventId ||
    operation.application_id !== fact.requestApplicationId ||
    operation.installation_id !== fact.requestInstallationId ||
    operation.auth_session_id !== comparison.authSessionId ||
    operation.executor_service_principal_id !== service.servicePrincipalId ||
    operation.issued_at_ms !== comparison.issuedAtMs ||
    operation.expires_at_ms !== comparison.expiresAtMs ||
    !equalBytes(configuration.requestCanonicalBytes, comparison.requestCanonicalBytes)
  ) {
    fail("CORRUPT_STORED_STATE", "causal configuration differs from the verified handle");
  }
  return configuration;
}

function canonicalDecimal(value: bigint): string {
  return REFLECT_APPLY(BIGINT_TO_STRING, value, []) as string;
}

function configurationResult(
  kind: "PUBLISHED" | "REPLAYED",
  configuration: VerifiedConfiguration,
): RegistryConfigurationPublishResultV12 {
  return exactRecord<RegistryConfigurationPublishResultV12>([
    ["kind", kind],
    ["operationId", configuration.operationId],
    ["orgId", configuration.orgId],
    ["agentId", configuration.agentId],
    ["configVersion", canonicalDecimal(configuration.configVersion)],
    ["configurationDigest", configuration.configurationDigest],
    ["resolvedBundleDigest", configuration.resolvedBundleDigest],
    ["agentRowVersion", canonicalDecimal(configuration.agentRowVersion)],
  ]);
}

function assertCurrentContexts(
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
): void {
  requireBoundedText(request.orgId, 1, 1_024);
  requireBoundedText(request.applicationId, 1, 1_024);
  requirePlatformId(request.installationId, "ins_");
  requirePlatformId(request.authSessionId, "was_");
  requirePlatformId(request.actorId, "act_");
  requireBoundedText(request.providerIssuer, 1, 1_024);
  requireBigint(request.expiresAtMs, 0n, "request expiry", "UNAUTHENTICATED");
  requireBoundedText(service.servicePrincipalId, 1, 1_024);
}

function isKnownForeignKeyCommitRejection(error: unknown, database: DatabaseSync): boolean {
  return typeof error === "object" &&
    error !== null &&
    (error as { readonly code?: unknown }).code === "ERR_SQLITE_ERROR" &&
    (error as { readonly errcode?: unknown }).errcode === 787 &&
    database.isTransaction;
}

function isBusy(error: unknown): boolean {
  return typeof error === "object" &&
    error !== null &&
    ((error as { readonly code?: unknown }).code === "ERR_SQLITE_ERROR") &&
    ((error as { readonly errcode?: unknown }).errcode === 5 ||
      (error as { readonly errcode?: unknown }).errcode === 6);
}

export function createRegistryAgentConfigurationOperationsV12(
  input: RegistryAgentConfigurationOperationsFactoryInputV12,
): RegistryAgentConfigurationOperationsV12 {
  const dependencies = captureFactoryInput(input);
  if (
    typeof dependencies.openConfiguredWriterConnection !== "function" ||
    typeof dependencies.openFreshClassifierConnection !== "function" ||
    typeof dependencies.openFreshReopenConnection !== "function"
  ) {
    throw new TypeError("Registry configuration connection openers are required");
  }
  const writerBrand = new WeakSet<object>();
  const reopenBrand = new WeakSet<object>();
  const lifetimeBrand = new WeakSet<object>();
  let state: ConfigurationProviderState = "DORMANT";
  let writerDatabase: DatabaseSync | null = null;
  let configuredOpenerConsumed = false;
  let configuredWriterCloseAttempted = false;
  let cleanupInProgress = false;
  const terminalCleanupErrors: unknown[] = [];
  let cachedTerminalCleanupFailure: unknown;
  let hasCachedTerminalCleanupFailure = false;

  const recordTerminalCleanupErrors = (errors: readonly unknown[]): void => {
    for (const error of errors) terminalCleanupErrors.push(error);
    if (terminalCleanupErrors.length === 0) return;
    cachedTerminalCleanupFailure = terminalCleanupErrors.length === 1
      ? terminalCleanupErrors[0]
      : new AggregateError(
        terminalCleanupErrors.slice(),
        "Registry configuration owned-resource cleanup failed",
      );
    hasCachedTerminalCleanupFailure = true;
  };

  const adoptConnection = (
    opener: () => unknown,
    role: "writer" | "classifier" | "reopen",
  ): unknown => {
    if (configurationConnectionAdoptionCritical) {
      throw new TypeError(`Registry configuration ${role} connection adoption is reentrant`);
    }
    configurationConnectionAdoptionCritical = true;
    try {
      const value = REFLECT_APPLY(opener, undefined, []) as unknown;
      OBJECT_DEFINE_PROPERTY(value as object, CONFIGURATION_CONNECTION_RESERVATION, {
        value: OBJECT_FREEZE(OBJECT_CREATE(null) as object),
      });
      return value;
    } finally {
      configurationConnectionAdoptionCritical = false;
    }
  };

  const closeReservedRaw = (value: unknown): unknown | null => {
    try {
      if (
        typeof value === "object" &&
        value !== null &&
        OBJECT_GET_PROTOTYPE_OF(value) === DatabaseSync.prototype
      ) {
        (value as DatabaseSync).close();
      } else {
        const close = (value as { readonly close?: unknown }).close;
        if (typeof close !== "function") {
          throw new TypeError("Registry configuration owned connection has no close method");
        }
        REFLECT_APPLY(close, value, []);
      }
      return null;
    } catch (error) {
      return error;
    }
  };

  const attemptConfiguredWriterClose = (): readonly unknown[] => {
    if (configuredWriterCloseAttempted || writerDatabase === null) return OBJECT_FREEZE([]);
    configuredWriterCloseAttempted = true;
    const error = closeReservedRaw(writerDatabase);
    return error === null ? OBJECT_FREEZE([]) : OBJECT_FREEZE([error]);
  };

  const discardAndCloseConfiguredWriter = (): readonly unknown[] => {
    state = "DISCARDED";
    cleanupInProgress = true;
    try {
      const errors = attemptConfiguredWriterClose();
      recordTerminalCleanupErrors(errors);
      return errors;
    } finally {
      cleanupInProgress = false;
    }
  };

  const requireActiveWriterDatabase = (): DatabaseSync => {
    if (state !== "ACTIVE" || writerDatabase === null) {
      fail("UNAVAILABLE", "Registry configuration writer is not active");
    }
    if (!writerDatabase.isOpen) {
      const cleanupErrors = discardAndCloseConfiguredWriter();
      if (cleanupErrors.length !== 0) throw cachedTerminalCleanupFailure;
      fail("UNAVAILABLE", "Registry configuration writer connection is unavailable");
    }
    return writerDatabase;
  };

  const activateConfiguredWriter = (): void => {
    if (state !== "DORMANT" || configuredOpenerConsumed) {
      throw new TypeError("Registry configuration configured writer cannot be activated");
    }
    state = "ACTIVATING";
    configuredOpenerConsumed = true;
    let reservedValue: unknown = undefined;
    let reservationSucceeded = false;
    try {
      reservedValue = adoptConnection(
        dependencies.openConfiguredWriterConnection,
        "writer",
      );
      reservationSucceeded = true;
      writerDatabase = requireNodeDatabase(reservedValue, "writer");
      state = "ACTIVE";
    } catch (error) {
      state = "DISCARDED";
      cleanupInProgress = true;
      const cleanupErrors: unknown[] = [];
      try {
        if (writerDatabase !== null) {
          cleanupErrors.push(...attemptConfiguredWriterClose());
        } else if (reservationSucceeded) {
          configuredWriterCloseAttempted = true;
          const cleanupError = closeReservedRaw(reservedValue);
          if (cleanupError !== null) cleanupErrors.push(cleanupError);
        }
        recordTerminalCleanupErrors(cleanupErrors);
      } finally {
        cleanupInProgress = false;
      }
      if (cleanupErrors.length !== 0) {
        throw new AggregateError(
          [error, ...cleanupErrors],
          "Registry configuration activation and cleanup both failed",
        );
      }
      throw error;
    }
  };

  const closeOwner = (): void => {
    if (configurationConnectionAdoptionCritical) {
      throw new TypeError("Registry configuration owner cannot close during connection adoption");
    }
    if (cleanupInProgress || state === "ACTIVATING" || state === "CLOSING") {
      throw new TypeError("Registry configuration owner lifecycle call is reentrant");
    }
    if (state === "DISCARDED") {
      if (hasCachedTerminalCleanupFailure) throw cachedTerminalCleanupFailure;
      return;
    }
    state = "CLOSING";
    cleanupInProgress = true;
    try {
      recordTerminalCleanupErrors(attemptConfiguredWriterClose());
      state = "DISCARDED";
    } finally {
      cleanupInProgress = false;
      state = "DISCARDED";
    }
    if (hasCachedTerminalCleanupFailure) throw cachedTerminalCleanupFailure;
  };

  const acceptContexts = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
  ): readonly [RegistryAuthenticatedRequestContextV12, RegistryAuthenticatedServiceContextV12] => {
    let request: RegistryAuthenticatedRequestContextV12;
    let service: RegistryAuthenticatedServiceContextV12;
    try {
      request = dependencies.requestContextAcceptor.accept(requestValue);
      service = dependencies.serviceContextAcceptor.accept(serviceValue);
    } catch {
      fail("UNAUTHENTICATED", "Registry configuration provenance was rejected");
    }
    assertCurrentContexts(request, service);
    return OBJECT_FREEZE([request, service]);
  };

  const openFreshClassifier = (): DatabaseSync => {
    const value = adoptConnection(
      dependencies.openFreshClassifierConnection,
      "classifier",
    );
    try {
      return requireNodeDatabase(value, "classifier");
    } catch (error) {
      const cleanupError = closeReservedRaw(value);
      if (cleanupError !== null) {
        recordTerminalCleanupErrors([cleanupError]);
        if (state === "ACTIVE") discardAndCloseConfiguredWriter();
        else state = "DISCARDED";
        throw new AggregateError(
          [error, cleanupError],
          "Registry configuration classifier adoption and cleanup both failed",
        );
      }
      throw error;
    }
  };

  const openFreshReopen = (): RegistryConfigurationBetterReadDatabaseV12 => {
    const value = adoptConnection(dependencies.openFreshReopenConnection, "reopen");
    try {
      return requireBetterReadDatabase(value);
    } catch (error) {
      const cleanupError = closeReservedRaw(value);
      if (cleanupError !== null) {
        state = "DISCARDED";
        recordTerminalCleanupErrors([cleanupError]);
        throw new AggregateError(
          [error, cleanupError],
          "Registry configuration reopen adoption and cleanup both failed",
        );
      }
      throw error;
    }
  };

  const withFreshClassifier = <Result>(
    sameStackDiscardedCarveOut: boolean,
    body: (database: DatabaseSync) => Result,
  ): Result => {
    if (
      state !== "ACTIVE" &&
      !(sameStackDiscardedCarveOut && state === "DISCARDED")
    ) {
      fail("UNAVAILABLE", "Registry configuration classifier is unavailable");
    }
    const database = openFreshClassifier();
    let invocationFailed = false;
    let invocationFailure: unknown;
    let result: Result | undefined;
    try {
      result = withReadSnapshot(database, () => body(database));
    } catch (error) {
      invocationFailed = true;
      invocationFailure = error;
    }
    let cleanupFailed = false;
    let cleanupFailure: unknown;
    try {
      closeFresh(database);
    } catch (error) {
      cleanupFailed = true;
      cleanupFailure = error;
    }
    if (cleanupFailed) {
      const previousState = state;
      state = "DISCARDED";
      cleanupInProgress = true;
      const failures: unknown[] = [cleanupFailure];
      try {
        if (previousState === "ACTIVE") {
          failures.push(...attemptConfiguredWriterClose());
        }
        recordTerminalCleanupErrors(failures);
      } finally {
        cleanupInProgress = false;
      }
      if (invocationFailed) {
        throw new AggregateError(
          [invocationFailure, cachedTerminalCleanupFailure],
          "Registry configuration classifier and provider cleanup both failed",
        );
      }
      throw cachedTerminalCleanupFailure;
    }
    if (invocationFailed) throw invocationFailure;
    return result as Result;
  };

  const freshDisclosure = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: ConfigurationFactIdentity,
    kind: "PUBLISHED" | "REPLAYED",
    sameStackDiscardedCarveOut = false,
  ): RegistryConfigurationPublishResultV12 => {
    return withFreshClassifier(sameStackDiscardedCarveOut, (database) => {
        readAdmission(database, request, service, fact.agentId);
        const configuration = exactCausalConfiguration(
          database,
          comparison,
          fact,
          service,
          dependencies.assetResolverPort,
          dependencies.storedActorFactIntegrityPort,
        );
        if (configuration === null) {
          fail("CORRUPT_STORED_STATE", "committed configuration graph is absent");
        }
        return configurationResult(kind, configuration);
    });
  };

  type Classification =
    | "EXACT_COMMITTED"
    | "ID_COLLISION"
    | "REVISION_CONFLICT"
    | "ABSENT"
    | "CORRUPT";

  const classify = (
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    fact: ConfigurationFactIdentity,
    service: RegistryAuthenticatedServiceContextV12,
    sameStackDiscardedCarveOut: boolean,
  ): Classification => {
    try {
      return withFreshClassifier(sameStackDiscardedCarveOut, (database) => {
        const ids = OBJECT_FREEZE({
          operationId: comparison.operationId,
          assertionId: comparison.assertionId,
          auditEventId: comparison.auditEventId,
          traceId: comparison.traceId,
        });
        const counts = occupancy(database, ids);
        if (anyOccupied(counts)) {
          const exact = exactCausalConfiguration(
            database,
            comparison,
            fact,
            service,
            dependencies.assetResolverPort,
            dependencies.storedActorFactIntegrityPort,
          );
          if (exact !== null) return "EXACT_COMMITTED";
          // Occupancy alone cannot prove that all supplied identifiers belong
          // to one complete foreign causal graph.  In particular, a partial
          // graph or identifiers spliced from several retained graphs must not
          // be downgraded to an ordinary collision.
          return "CORRUPT";
        }
        const competing = selectConfigurationByVersion(
          database,
          comparison.orgId,
          fact.agentId,
          fact.configVersion,
          dependencies.assetResolverPort,
          dependencies.storedActorFactIntegrityPort,
        );
        return competing === null ? "ABSENT" : "REVISION_CONFLICT";
      });
    } catch (error) {
      if (
        error instanceof RegistryWriterErrorV12 &&
        error.code === "CORRUPT_STORED_STATE"
      ) return "CORRUPT";
      throw error;
    }
  };

  const prepare = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
    publicationValue: RegistryPublishAgentConfigurationInputV12,
  ): RegistryPreparedWriteResultV12 => {
    const database = requireActiveWriterDatabase();
    const contexts = acceptContexts(requestValue, serviceValue);
    const request = contexts[0];
    const service = contexts[1];
    const publication = canonicalizeInput(publicationValue);
    const admission = readAdmission(database, request, service, publication.agentId);
    if (publication.expectedAgentRowVersion !== admission.rowVersion) {
      fail("REVISION_CONFLICT", "expected Agent row version is not current");
    }
    assertVersionsAvailable(admission);
    const resolved = resolveConfiguration(
      dependencies.assetResolverPort,
      request.orgId,
      publication,
    );
    const expiresAtMs = [
      admission.nowMs + HANDLE_TTL_MS,
      admission.authorityExpiresAtMs,
      request.expiresAtMs,
    ].reduce((left, right) => left < right ? left : right);
    if (expiresAtMs <= admission.nowMs) {
      fail("UNAUTHENTICATED", "configuration handle has no live interval");
    }
    const ids = drawIdentifiers();
    return dependencies.publishAgentConfigurationIssuer.issue(issueRequest(
      request,
      publication,
      admission,
      resolved,
      ids,
      service,
      expiresAtMs,
    ));
  };

  const commit = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
    publicationValue: RegistryPublishAgentConfigurationInputV12,
    operationHandle: string,
  ): RegistryConfigurationPublishResultV12 => {
    const database = requireActiveWriterDatabase();
    const contexts = acceptContexts(requestValue, serviceValue);
    const request = contexts[0];
    const service = contexts[1];
    const publication = canonicalizeInput(publicationValue);
    const comparison = dependencies.writeHandleAcceptor.accept(
      operationHandle,
      copyBytes(publication.requestCanonicalBytes),
    );
    dependencies.actorFactIntegrityPort.assertExactActorFact(comparison);
    const verified = verifyComparison(comparison, request, service, publication);
    const ids = verified.ids;
    const fact = verified.fact;

    let transactionOpen = false;
    let savepointOpen = false;
    let dmlStarted = false;
    let commitDispatched = false;
    let ambiguousCommit = false;
    let resultKind: "PUBLISHED" | "REPLAYED" | null = null;
    let deferredError: unknown;
    try {
      try {
        database.exec("BEGIN IMMEDIATE");
      } catch (error) {
        if (!database.isTransaction && isBusy(error)) {
          fail("UNAVAILABLE", "Registry configuration writer is busy");
        }
        discardAndCloseConfiguredWriter();
        throw error;
      }
      if (!database.isTransaction) {
        discardAndCloseConfiguredWriter();
        throw new Error("Registry configuration BEGIN returned without an active transaction");
      }
      transactionOpen = true;
      const admission = readAdmission(database, request, service, publication.agentId);
      if (!sameAuthorization(fact, admission)) {
        fail("FORBIDDEN", "CONFIG_PUBLISH authorization changed after prepare");
      }

      const counts = occupancy(database, ids);
      if (anyOccupied(counts)) {
        const exact = exactCausalConfiguration(
          database,
          comparison,
          fact,
          service,
          dependencies.assetResolverPort,
          dependencies.storedActorFactIntegrityPort,
        );
        if (exact === null) {
          fail("CORRUPT_STORED_STATE", "configuration handle ids do not form the exact retained graph");
        }
        database.exec("ROLLBACK");
        if (database.isTransaction) {
          throw new Error("Registry configuration replay rollback did not close the transaction");
        }
        transactionOpen = false;
        resultKind = "REPLAYED";
      } else {
        if (admission.nowMs < comparison.issuedAtMs || admission.nowMs >= comparison.expiresAtMs) {
          fail("IDEMPOTENCY_EXPIRED", "configuration handle is outside its commit interval");
        }
        if (
          publication.expectedAgentRowVersion !== admission.rowVersion ||
          fact.expectedAgentRowVersion !== admission.rowVersion ||
          fact.configVersion !== admission.nextConfigVersion
        ) {
          fail("REVISION_CONFLICT", "Agent configuration prestate changed after prepare");
        }
        assertVersionsAvailable(admission);
        const resolved = resolveConfiguration(
          dependencies.assetResolverPort,
          request.orgId,
          publication,
        );
        if (
          fact.configurationDigest !== resolved.canonical.configurationDigest ||
          fact.resolvedBundleDigest !== resolved.canonical.resolvedBundleDigest
        ) {
          fail("REVISION_CONFLICT", "resolved configuration changed after prepare");
        }

        database.exec("SAVEPOINT fixed_config_attempt");
        savepointOpen = true;
        dmlStarted = true;
        const operationRow = bigintStatement(
          database,
          INSERT_CONFIGURATION_OPERATION_SQL,
        ).get(
          ids.operationId,
          request.orgId,
          request.applicationId,
          request.installationId,
          request.authSessionId,
          request.actorId,
          copyBytes(comparison.requestCanonicalBytes),
          copyBytes(comparison.requestDigest),
          ids.assertionId,
          ids.auditEventId,
          ids.traceId,
          service.servicePrincipalId,
          comparison.issuedAtMs,
          comparison.expiresAtMs,
          publication.agentId,
          admission.currentConfigVersion,
          admission.nextConfigVersion,
          admission.rowVersion,
          admission.displayName,
          admission.status,
          admission.creatorActorId,
          admission.creatorAssertionId,
          admission.creatorTraceId,
          admission.createdAtMs,
          admission.updatedAtMs,
          admission.nextConfigVersion,
          resolved.canonical.configurationDigest,
          resolved.canonical.resolvedBundleDigest,
          ids.assertionId,
        ) as SqlRow | undefined;
        const committedAtMs = requireBigint(
          operationRow?.committed_at_ms,
          0n,
          "configuration commit time",
        );
        database.prepare(INSERT_CONFIGURATION_ASSERTION_SQL).run(
          ids.assertionId,
          request.orgId,
          request.authSessionId,
          request.actorId,
          ids.operationId,
          publication.agentId,
          admission.matchedSubjectKind,
          admission.matchedSubjectIssuer,
          admission.matchedSubjectId,
          admission.authorizationRevision,
          admission.rowVersion,
          ids.traceId,
          comparison.expiresAtMs,
          committedAtMs,
        );
        database.prepare(INSERT_CONFIGURATION_AUDIT_SQL).run(
          ids.auditEventId,
          ids.assertionId,
          ids.operationId,
          request.orgId,
          request.actorId,
          service.servicePrincipalId,
          ids.traceId,
          committedAtMs,
          publication.agentId,
          admission.nextConfigVersion,
          resolved.canonical.configurationDigest,
          resolved.canonical.resolvedBundleDigest,
        );
        const insertReference = database.prepare(INSERT_CONFIGURATION_REFERENCE_SQL);
        for (const reference of resolved.toolManifestReferences) {
          insertReference.run(
            request.orgId,
            publication.agentId,
            admission.nextConfigVersion,
            "TOOL_MANIFEST",
            BigInt(reference.assetOrdinal),
            reference.assetVersionId,
            reference.assetDigest,
          );
        }
        for (const reference of resolved.skillReferences) {
          insertReference.run(
            request.orgId,
            publication.agentId,
            admission.nextConfigVersion,
            "SKILL",
            BigInt(reference.assetOrdinal),
            reference.assetVersionId,
            reference.assetDigest,
          );
        }
        database.prepare(INSERT_CONFIGURATION_PARENT_SQL).run(
          request.orgId,
          publication.agentId,
          admission.nextConfigVersion,
          1n,
          resolved.canonical.configurationDigest,
          resolved.canonical.configurationJson,
          BigInt(resolved.toolManifestReferences.length),
          BigInt(resolved.skillReferences.length),
          resolved.canonical.resolvedBundleDigest,
          request.actorId,
          ids.assertionId,
          ids.traceId,
          committedAtMs,
        );
        database.exec("RELEASE SAVEPOINT fixed_config_attempt");
        savepointOpen = false;
        commitDispatched = true;
        database.exec("COMMIT");
        if (database.isTransaction) {
          throw new Error("Registry configuration COMMIT returned with an active transaction");
        }
        transactionOpen = false;
        resultKind = "PUBLISHED";
      }
    } catch (error) {
      deferredError = error;
      if (!commitDispatched) {
        try {
          if (savepointOpen) {
            database.exec("ROLLBACK TO SAVEPOINT fixed_config_attempt");
            database.exec("RELEASE SAVEPOINT fixed_config_attempt");
            savepointOpen = false;
          }
          if (transactionOpen || database.isTransaction) {
            database.exec("ROLLBACK");
            if (database.isTransaction) {
              throw new Error("Registry configuration rollback did not close the transaction");
            }
            transactionOpen = false;
          }
        } catch (cleanupError) {
          discardAndCloseConfiguredWriter();
          throw new AggregateError(
            [error, cleanupError],
            "configuration publication and cleanup both failed",
          );
        }
        if (!dmlStarted) throw error;
      } else if (isKnownForeignKeyCommitRejection(error, database)) {
        try {
          database.exec("ROLLBACK");
          if (database.isTransaction) {
            throw new Error("Registry configuration rejected-COMMIT rollback did not close the transaction");
          }
          transactionOpen = false;
        } catch (cleanupError) {
          discardAndCloseConfiguredWriter();
          throw new AggregateError(
            [error, cleanupError],
            "configuration rejected COMMIT and rollback both failed",
          );
        }
      } else {
        ambiguousCommit = true;
        discardAndCloseConfiguredWriter();
      }

      let classification: Classification;
      try {
        classification = classify(comparison, fact, service, ambiguousCommit);
      } catch (classificationError) {
        if (ambiguousCommit) {
          fail("COMMIT_OUTCOME_UNKNOWN", "configuration COMMIT could not be classified");
        }
        throw classificationError;
      }
      if (classification === "EXACT_COMMITTED") {
        if (!ambiguousCommit) {
          fail("CORRUPT_STORED_STATE", "rolled-back configuration attempt appears committed");
        }
        resultKind = "REPLAYED";
      } else if (classification === "ID_COLLISION") {
        fail("ID_COLLISION", "configuration handle ids collided with retained facts");
      } else if (classification === "REVISION_CONFLICT") {
        fail("REVISION_CONFLICT", "configuration version was won by another operation");
      } else if (classification === "CORRUPT") {
        fail("CORRUPT_STORED_STATE", "configuration classifier found an impossible graph");
      } else if (ambiguousCommit) {
        fail("COMMIT_OUTCOME_UNKNOWN", "configuration COMMIT has no durable exact graph");
      } else {
        throw deferredError;
      }
    }

    if (resultKind === null) throw deferredError;
    const disclosed = freshDisclosure(
      request,
      service,
      comparison,
      fact,
      resultKind,
      ambiguousCommit,
    );
    if (hasCachedTerminalCleanupFailure) throw cachedTerminalCleanupFailure;
    return disclosed;
  };

  const writer = OBJECT_CREATE(null) as RegistryAgentConfigurationWriterV12;
  OBJECT_DEFINE_PROPERTY(writer, "preparePublishAgentConfigurationV2", {
    enumerable: true,
    value: function preparePublishAgentConfigurationV2(
      this: RegistryAgentConfigurationWriterV12,
      request: RegistryAuthenticatedRequestContextV12,
      service: RegistryAuthenticatedServiceContextV12,
      publication: RegistryPublishAgentConfigurationInputV12,
    ): RegistryPreparedWriteResultV12 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry configuration writer receiver");
      }
      return prepare(request, service, publication);
    },
  });
  OBJECT_DEFINE_PROPERTY(writer, "commitPublishAgentConfigurationV2", {
    enumerable: true,
    value: function commitPublishAgentConfigurationV2(
      this: RegistryAgentConfigurationWriterV12,
      request: RegistryAuthenticatedRequestContextV12,
      service: RegistryAuthenticatedServiceContextV12,
      publication: RegistryPublishAgentConfigurationInputV12,
      operationHandle: string,
    ): RegistryConfigurationPublishResultV12 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry configuration writer receiver");
      }
      return commit(request, service, publication, operationHandle);
    },
  });
  REFLECT_APPLY(WEAK_SET_ADD, writerBrand, [writer]);
  OBJECT_FREEZE(writer);

  const reopen = OBJECT_CREATE(null) as RegistryAgentConfigurationReopenPortV12;
  OBJECT_DEFINE_PROPERTY(reopen, "assertAllConfigurationPublicationsExact", {
    enumerable: true,
    value: function assertAllConfigurationPublicationsExact(
      this: RegistryAgentConfigurationReopenPortV12,
    ): void {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, reopenBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry configuration reopen receiver");
      }
      if (state !== "DORMANT" && state !== "ACTIVE") {
        fail("UNAVAILABLE", "Registry configuration reopen is unavailable");
      }
      const database = openFreshReopen();
      let failed = false;
      let primaryError: unknown;
      try {
        withReadSnapshot(database, () => {
          const rows = bigintStatement(database, SCAN_ALL_CONFIGURATION_IDENTITIES_SQL).all() as SqlRow[];
          const parentKeys: string[] = [];
          let previousOrgId: string | null = null;
          let previousAgentId: string | null = null;
          let previousConfigVersion: bigint | null = null;
          for (const row of rows) {
            if (
              typeof row.org_id !== "string" ||
              typeof row.agent_id !== "string" ||
              typeof row.config_version !== "bigint" ||
              typeof row.created_by_actor_assertion_id !== "string"
            ) {
              fail("CORRUPT_STORED_STATE", "configuration reopen identity has wrong representation");
            }
            const key = `${row.org_id}\0${row.agent_id}\0${canonicalDecimal(row.config_version)}`;
            if (previousOrgId === row.org_id && previousAgentId === row.agent_id) {
              if (
                previousConfigVersion === null ||
                previousConfigVersion >= INT64_MAX ||
                row.config_version !== previousConfigVersion + 1n
              ) {
                fail("CORRUPT_STORED_STATE", "configuration history is not dense");
              }
            } else if (row.config_version !== 1n) {
              fail("CORRUPT_STORED_STATE", "configuration history does not start at version one");
            }
            const verified = selectConfigurationByVersion(
              database,
              row.org_id,
              row.agent_id,
              row.config_version,
              dependencies.assetResolverPort,
              dependencies.storedActorFactIntegrityPort,
            );
            if (
              verified === null ||
              verified.createdByActorAssertionId !== row.created_by_actor_assertion_id
            ) {
              fail("CORRUPT_STORED_STATE", "configuration disappeared during reopen");
            }
            parentKeys.push(key);
            previousOrgId = row.org_id;
            previousAgentId = row.agent_id;
            previousConfigVersion = row.config_version;
          }
          const referenceRows = bigintStatement(
            database,
            SCAN_ALL_CONFIGURATION_REFERENCE_IDENTITIES_SQL,
          ).all() as SqlRow[];
          let previousReferenceKey: string | null = null;
          for (const row of referenceRows) {
            if (
              typeof row.org_id !== "string" ||
              typeof row.agent_id !== "string" ||
              typeof row.config_version !== "bigint" ||
              typeof row.asset_kind !== "string" ||
              typeof row.asset_ordinal !== "bigint"
            ) {
              fail("CORRUPT_STORED_STATE", "configuration reference scan has wrong representation");
            }
            const parentKey = `${row.org_id}\0${row.agent_id}\0${canonicalDecimal(row.config_version)}`;
            if (!contains(parentKeys, parentKey)) {
              fail("CORRUPT_STORED_STATE", "configuration reference has no verified parent");
            }
            const key = `${parentKey}\0${row.asset_kind}\0${canonicalDecimal(row.asset_ordinal)}`;
            if (previousReferenceKey === key) {
              fail("CORRUPT_STORED_STATE", "configuration reference reopen has a duplicate identity");
            }
            previousReferenceKey = key;
          }
        });
      } catch (error) {
        failed = true;
        primaryError = error;
      }
      let freshCloseError: unknown;
      let freshCloseFailed = false;
      try {
        closeFresh(database);
      } catch (error) {
        freshCloseFailed = true;
        freshCloseError = error;
      }
      if (freshCloseFailed) {
        const previousState = state;
        state = "DISCARDED";
        cleanupInProgress = true;
        const cleanupErrors: unknown[] = [freshCloseError];
        try {
          if (previousState === "ACTIVE") {
            cleanupErrors.push(...attemptConfiguredWriterClose());
          }
          recordTerminalCleanupErrors(cleanupErrors);
        } finally {
          cleanupInProgress = false;
        }
        if (failed) {
          throw new AggregateError(
            [primaryError, ...cleanupErrors],
            "Registry configuration reopen and cleanup both failed",
          );
        }
        throw cachedTerminalCleanupFailure;
      }
      if (failed) throw primaryError;
    },
  });
  REFLECT_APPLY(WEAK_SET_ADD, reopenBrand, [reopen]);
  OBJECT_FREEZE(reopen);

  const lifetime = OBJECT_CREATE(null) as RegistryAgentConfigurationOperationsLifetimeV12;
  OBJECT_DEFINE_PROPERTY(lifetime, "activateConfiguredWriter", {
    enumerable: true,
    value: function activateConfiguredWriterMethod(
      this: RegistryAgentConfigurationOperationsLifetimeV12,
    ): void {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, lifetimeBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry configuration lifetime receiver");
      }
      activateConfiguredWriter();
    },
  });
  OBJECT_DEFINE_PROPERTY(lifetime, "close", {
    enumerable: true,
    value: function close(
      this: RegistryAgentConfigurationOperationsLifetimeV12,
    ): void {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, lifetimeBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry configuration lifetime receiver");
      }
      closeOwner();
    },
  });
  REFLECT_APPLY(WEAK_SET_ADD, lifetimeBrand, [lifetime]);
  OBJECT_FREEZE(lifetime);

  return exactRecord<RegistryAgentConfigurationOperationsV12>([
    ["writer", writer],
    ["reopen", reopen],
    ["lifetime", lifetime],
  ]);
}
