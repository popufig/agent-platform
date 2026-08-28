import { createHash, randomBytes } from "node:crypto";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import {
  RegistryAgentAssetV2Error,
  canonicalSkillVersionV2,
  canonicalToolManifestV2,
  parseStoredSkillVersionV2,
  parseStoredToolManifestV2,
  type CanonicalSkillVersionV2,
  type CanonicalToolManifestV2,
  type RegistrySkillFileV2Input,
  type RegistryStoredSkillFileV2,
  type RegistryToolManifestV2,
} from "./registry-agent-assets-v2.ts";
import {
  RegistryWriterErrorV12,
  encodeRegistryRandomIdV12,
  type RegistryActorFactIntegrityPortV12,
  type RegistryAssetPublishResultV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryPreparedWriteResultV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredAssetPublicationFactV12,
  type RegistryVerifiedWriteHandleAcceptorV12,
  type RegistryVerifiedWriteHandleComparisonV12,
  type RegistryWriteHandleIssueRequestV12,
  type RegistryWriteHandleIssuerV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

export type RegistryPublishToolManifestInputV12 = Readonly<{
  readonly agentId: string;
  readonly toolManifest: RegistryToolManifestV2;
}>;

export type RegistryPublishSkillVersionInputV12 = Readonly<{
  readonly agentId: string;
  readonly files: readonly RegistrySkillFileV2Input[];
}>;

export interface RegistryAgentAssetWriterV12 {
  preparePublishToolManifestV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishToolManifestInputV12,
  ): RegistryPreparedWriteResultV12;
  commitPublishToolManifestV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishToolManifestInputV12,
    operationHandle: string,
  ): RegistryAssetPublishResultV12;
  preparePublishSkillVersionV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishSkillVersionInputV12,
  ): RegistryPreparedWriteResultV12;
  commitPublishSkillVersionV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishSkillVersionInputV12,
    operationHandle: string,
  ): RegistryAssetPublishResultV12;
}

export interface RegistryAgentAssetResolverPortV12 {
  resolveToolManifestReference(
    orgId: string,
    agentId: string,
    assetVersionId: string,
  ): CanonicalToolManifestV2;
  resolveSkillVersionReference(
    orgId: string,
    agentId: string,
    assetVersionId: string,
  ): CanonicalSkillVersionV2;
}

export interface RegistryAgentAssetReopenPortV12 {
  assertAllAssetPublicationsExact(): void;
}

export interface RegistryAgentAssetOperationsLifetimeV12 {
  activateConfiguredWriter(): void;
  close(): void;
}

export interface RegistryAgentAssetOperationsV12 {
  readonly writer: RegistryAgentAssetWriterV12;
  readonly resolver: RegistryAgentAssetResolverPortV12;
  readonly reopen: RegistryAgentAssetReopenPortV12;
  readonly lifetime: RegistryAgentAssetOperationsLifetimeV12;
}

export interface RegistryAgentAssetOperationsFactoryInputV12 {
  readonly openConfiguredWriterConnection: () => unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshReopenConnection: () => unknown;
  readonly requestContextAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceContextAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly publishToolManifestIssuer: RegistryWriteHandleIssuerV12;
  readonly publishSkillVersionIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrityPort: RegistryActorFactIntegrityPortV12;
  readonly storedActorFactIntegrityPort: RegistryStoredActorFactIntegrityPortV12;
}

const OBJECT_CREATE = Object.create;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTORS = Object.getOwnPropertyDescriptors;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const REFLECT_APPLY = Reflect.apply;
const UINT8_ARRAY = Uint8Array;
const UINT8_ARRAY_SET = Uint8Array.prototype.set;
const TEXT_ENCODER = new TextEncoder();
const TEXT_ENCODER_ENCODE = TextEncoder.prototype.encode;
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const TEXT_DECODER_DECODE = TextDecoder.prototype.decode;
const REGEXP_TEST = RegExp.prototype.test;
const STRING_CHAR_CODE_AT = String.prototype.charCodeAt;
const STRING_STARTS_WITH = String.prototype.startsWith;
const BUFFER_FROM = Buffer.from;
const BUFFER_IS_BUFFER = Buffer.isBuffer;
const WEAK_SET_HAS = WeakSet.prototype.has;
const WEAK_SET_ADD = WeakSet.prototype.add;
const ASSET_RAW_CONNECTION_RESERVATION = Symbol(
  "RegistryAgentAssetOperationsV12.rawConnectionReservation",
);
let assetRawConnectionAdoptionCritical = false;
const INT64_MAX = 9_223_372_036_854_775_807n;
const HANDLE_TTL_MS = 300_000n;

type AssetKind = "TOOL_MANIFEST" | "SKILL";
type CanonicalAsset = CanonicalToolManifestV2 | CanonicalSkillVersionV2;
type AssetReadDatabase = DatabaseSync | BetterSqlite3.Database;
type AssetOperationsState =
  | "DORMANT"
  | "ACTIVATING"
  | "ACTIVE"
  | "CLOSING"
  | "DISCARDED";

type CanonicalPublication = Readonly<{
  readonly agentId: string;
  readonly assetKind: AssetKind;
  readonly canonical: CanonicalAsset;
  readonly innerMessage: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
}>;

type AssetAdmission = Readonly<{
  readonly nowMs: bigint;
  readonly authorityExpiresAtMs: bigint;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
}>;

type AssetIdentifiers = Readonly<{
  readonly operationId: string;
  readonly assetVersionId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
}>;

type VerifiedAssetHandle = Readonly<AssetIdentifiers & {
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
}>;

type VerifiedAsset = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly assetVersionId: string;
  readonly assetKind: AssetKind;
  readonly assetDigest: string;
  readonly fileCount: bigint;
  readonly byteSize: bigint;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdByServicePrincipalId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly canonical: CanonicalAsset;
  readonly innerMessage: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
}>;

type VerifiedAssetParent = Omit<
  VerifiedAsset,
  "canonical" | "innerMessage" | "requestCanonicalBytes"
>;

type SqlRow = Readonly<Record<string, unknown>>;

const AUTHORITY_TIME_SQL =
  "SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS authority_time_ms";

const ASSET_ADMISSION_SQL = `WITH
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
    session.created_at_ms,
    session.expires_at_ms,
    session.provider_expires_at_ms,
    actor.status AS actor_status
  FROM main.web_auth_sessions AS session
  JOIN main.web_application_installations AS installation
    ON installation.org_id COLLATE BINARY = session.org_id COLLATE BINARY
   AND installation.application_id COLLATE BINARY = session.application_id COLLATE BINARY
   AND installation.installation_id COLLATE BINARY = session.installation_id COLLATE BINARY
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
   AND selector.action COLLATE BINARY = 'ASSET_PUBLISH' COLLATE BINARY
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
   AND revision.changed_at_ms <= (SELECT now_ms FROM authority)
  ORDER BY
    candidate.subject_rank ASC,
    candidate.subject_issuer COLLATE BINARY ASC,
    candidate.subject_id COLLATE BINARY ASC
  LIMIT 1
)
SELECT
  authority.now_ms,
  (SELECT COUNT(*) FROM auth) AS auth_count,
  (SELECT auth_status FROM auth) AS auth_status,
  (SELECT created_at_ms FROM auth) AS auth_created_at_ms,
  (SELECT expires_at_ms FROM auth) AS auth_expires_at_ms,
  (SELECT provider_expires_at_ms FROM auth) AS provider_expires_at_ms,
  (SELECT actor_status FROM auth) AS actor_status,
  (SELECT COUNT(*) FROM main.platform_service_principals AS service
    WHERE service.service_principal_id COLLATE BINARY = ? COLLATE BINARY) AS service_count,
  (SELECT COUNT(*) FROM main.platform_agents AS agent
    WHERE agent.org_id COLLATE BINARY = ? COLLATE BINARY
      AND agent.agent_id COLLATE BINARY = ? COLLATE BINARY) AS agent_count,
  (SELECT agent.status FROM main.platform_agents AS agent
    WHERE agent.org_id COLLATE BINARY = ? COLLATE BINARY
      AND agent.agent_id COLLATE BINARY = ? COLLATE BINARY) AS agent_status,
  (SELECT subject_kind FROM authorized) AS matched_subject_kind,
  (SELECT subject_issuer FROM authorized) AS matched_subject_issuer,
  (SELECT subject_id FROM authorized) AS matched_subject_id,
  (SELECT authorization_revision FROM authorized) AS authorization_revision
FROM authority`;

const ASSET_PARENT_BY_CONTENT_KEY_SQL = `SELECT
  CAST(typeof(p.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(p.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(p.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(p.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(p.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(p.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(p.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(p.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(p.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(p.asset_digest AS BLOB) AS asset_digest_value_bytes,
  CAST(typeof(p.file_count) AS BLOB) AS file_count_storage_class_bytes,
  p.file_count AS file_count_value,
  CAST(typeof(p.byte_size) AS BLOB) AS byte_size_storage_class_bytes,
  p.byte_size AS byte_size_value,
  CAST(typeof(p.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(p.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(p.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(p.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(p.created_by_service_principal_id) AS BLOB) AS created_by_service_principal_id_storage_class_bytes,
  CAST(p.created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value_bytes,
  CAST(typeof(p.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(p.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(p.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  p.created_at_ms AS created_at_ms_value
FROM main.platform_agent_asset_versions AS p
WHERE p.org_id COLLATE BINARY = ? COLLATE BINARY
  AND p.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND p.asset_kind COLLATE BINARY = ? COLLATE BINARY
  AND p.asset_digest COLLATE BINARY = ? COLLATE BINARY`;

const ASSET_PARENT_BY_GLOBAL_VERSION_ID_SQL = `SELECT
  CAST(typeof(p.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(p.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(p.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(p.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(p.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(p.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(p.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(p.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(p.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(p.asset_digest AS BLOB) AS asset_digest_value_bytes,
  CAST(typeof(p.file_count) AS BLOB) AS file_count_storage_class_bytes,
  p.file_count AS file_count_value,
  CAST(typeof(p.byte_size) AS BLOB) AS byte_size_storage_class_bytes,
  p.byte_size AS byte_size_value,
  CAST(typeof(p.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(p.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(p.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(p.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(p.created_by_service_principal_id) AS BLOB) AS created_by_service_principal_id_storage_class_bytes,
  CAST(p.created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value_bytes,
  CAST(typeof(p.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(p.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(p.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  p.created_at_ms AS created_at_ms_value
FROM main.platform_agent_asset_versions AS p
WHERE p.asset_version_id COLLATE BINARY = ? COLLATE BINARY`;

const TOOL_CHILD_BY_PARENT_SQL = `SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(c.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(c.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(c.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(c.manifest_json) AS BLOB) AS manifest_json_storage_class_bytes,
  CAST(c.manifest_json AS BLOB) AS manifest_json_value_bytes
FROM main.platform_tool_manifest_version_content AS c
WHERE c.org_id COLLATE BINARY = ? COLLATE BINARY
  AND c.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND c.asset_version_id COLLATE BINARY = ? COLLATE BINARY`;

const SKILL_CHILDREN_BY_PARENT_SQL = `SELECT
  CAST(typeof(f.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(f.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(f.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(f.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(f.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(f.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(f.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(f.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(f.file_ordinal) AS BLOB) AS file_ordinal_storage_class_bytes,
  f.file_ordinal AS file_ordinal_value,
  CAST(typeof(f.file_path) AS BLOB) AS file_path_storage_class_bytes,
  CAST(f.file_path AS BLOB) AS file_path_value_bytes,
  CAST(typeof(f.file_mode) AS BLOB) AS file_mode_storage_class_bytes,
  f.file_mode AS file_mode_value,
  CAST(typeof(f.file_content) AS BLOB) AS file_content_storage_class_bytes,
  f.file_content AS file_content_value_bytes
FROM main.platform_skill_version_files AS f
WHERE f.org_id COLLATE BINARY = ? COLLATE BINARY
  AND f.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND f.asset_version_id COLLATE BINARY = ? COLLATE BINARY
ORDER BY f.file_ordinal ASC`;

const ASSET_ID_OCCUPANCY_SQL = `SELECT
  (SELECT COUNT(*) FROM main.web_registry_write_operations
    WHERE operation_id COLLATE BINARY = ? COLLATE BINARY) AS operation_id_count,
  (SELECT COUNT(*) FROM main.platform_agent_asset_versions
    WHERE asset_version_id COLLATE BINARY = ? COLLATE BINARY) AS asset_version_id_count,
  (SELECT COUNT(*) FROM main.platform_actor_assertions
    WHERE assertion_id COLLATE BINARY = ? COLLATE BINARY) AS assertion_id_count,
  (SELECT COUNT(*) FROM main.platform_actor_audit_events
    WHERE audit_event_id COLLATE BINARY = ? COLLATE BINARY) AS audit_event_id_count,
  (SELECT COUNT(*) FROM main.web_registry_write_operations
    WHERE trace_id COLLATE BINARY = ? COLLATE BINARY) AS trace_id_count`;

const COMPLETE_FOREIGN_BY_OPERATION_ID_SQL = `SELECT COUNT(*) AS graph_count
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY`;

const COMPLETE_FOREIGN_BY_ASSERTION_ID_SQL = `SELECT COUNT(*) AS graph_count
FROM main.platform_actor_assertions AS assertion
JOIN main.web_registry_write_operations AS operation
  ON operation.assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND operation.operation_id COLLATE BINARY = assertion.write_operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
WHERE assertion.assertion_id COLLATE BINARY = ? COLLATE BINARY`;

const COMPLETE_FOREIGN_BY_AUDIT_EVENT_ID_SQL = `SELECT COUNT(*) AS graph_count
FROM main.platform_actor_audit_events AS audit
JOIN main.web_registry_write_operations AS operation
  ON operation.audit_event_id COLLATE BINARY = audit.audit_event_id COLLATE BINARY
 AND operation.operation_id COLLATE BINARY = audit.write_operation_id COLLATE BINARY
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.assertion_id COLLATE BINARY = audit.actor_assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
WHERE audit.audit_event_id COLLATE BINARY = ? COLLATE BINARY`;

const COMPLETE_FOREIGN_BY_TRACE_ID_SQL = `SELECT COUNT(*) AS graph_count
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
WHERE operation.trace_id COLLATE BINARY = ? COLLATE BINARY`;

const CAUSAL_ASSET_GRAPH_SQL = `SELECT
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
  operation.asset_version_id,
  operation.asset_kind,
  operation.asset_digest,
  operation.asset_fact_assertion_id,
  assertion.org_id AS assertion_org_id,
  assertion.application_id AS assertion_application_id,
  assertion.installation_id AS assertion_installation_id,
  assertion.auth_session_id AS assertion_auth_session_id,
  assertion.actor_id AS assertion_actor_id,
  assertion.action AS assertion_action,
  assertion.authorization_plane,
  assertion.authorizing_action AS assertion_authorizing_action,
  assertion.agent_id AS assertion_agent_id,
  assertion.session_id AS assertion_session_id,
  assertion.conversation_id AS assertion_conversation_id,
  assertion.matched_subject_kind,
  assertion.matched_subject_issuer,
  assertion.matched_subject_id,
  assertion.authorization_revision,
  assertion.conversation_revision,
  assertion.conversation_agent_revision,
  assertion.interaction_grant_revision,
  assertion.expected_target_revision,
  assertion.expected_agent_row_version,
  assertion.trace_id AS assertion_trace_id,
  assertion.expires_at_ms AS assertion_expires_at_ms,
  assertion.created_at_ms AS assertion_created_at_ms,
  audit.audit_action,
  audit.org_id AS audit_org_id,
  audit.actor_id AS audit_actor_id,
  audit.executor_service_principal_id AS audit_executor_service_principal_id,
  audit.trace_id AS audit_trace_id,
  audit.created_at_ms AS audit_created_at_ms,
  audit.fact_revision AS audit_fact_revision,
  audit.application_id AS audit_application_id,
  audit.installation_id AS audit_installation_id,
  audit.conversation_id AS audit_conversation_id,
  audit.agent_id AS audit_agent_id,
  audit.session_id AS audit_session_id,
  audit.config_version AS audit_config_version,
  audit.configuration_digest AS audit_configuration_digest,
  audit.resolved_bundle_digest AS audit_resolved_bundle_digest,
  audit.asset_version_id AS audit_asset_version_id,
  audit.asset_kind AS audit_asset_kind,
  audit.asset_digest AS audit_asset_digest,
  audit.policy_action AS audit_policy_action,
  audit.subject_kind AS audit_subject_kind,
  audit.subject_issuer AS audit_subject_issuer,
  audit.subject_id AS audit_subject_id,
  audit.resulting_status AS audit_resulting_status
FROM main.web_registry_write_operations AS operation
JOIN main.platform_actor_assertions AS assertion
  ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
 AND assertion.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_actor_audit_events AS audit
  ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
 AND audit.actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND audit.write_operation_id COLLATE BINARY = operation.operation_id COLLATE BINARY
JOIN main.platform_agent_asset_versions AS asset
  ON asset.created_by_actor_assertion_id COLLATE BINARY = assertion.assertion_id COLLATE BINARY
 AND asset.org_id COLLATE BINARY = operation.org_id COLLATE BINARY
 AND asset.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
 AND asset.asset_version_id COLLATE BINARY = operation.asset_version_id COLLATE BINARY
 AND asset.asset_kind COLLATE BINARY = operation.asset_kind COLLATE BINARY
 AND asset.asset_digest COLLATE BINARY = operation.asset_digest COLLATE BINARY
WHERE operation.operation_id COLLATE BINARY = ? COLLATE BINARY`;

const INSERT_ASSET_OPERATION_SQL = `INSERT INTO main.web_registry_write_operations (
  operation_id, org_id, application_id, installation_id,
  auth_session_id, actor_id, authorizing_action, fact_kind,
  canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id,
  executor_service_principal_id, issued_at_ms, expires_at_ms, committed_at_ms,
  agent_id, asset_version_id, asset_kind, asset_digest, asset_fact_assertion_id
) VALUES (
  ?, ?, ?, ?, ?, ?, 'ASSET_PUBLISH', 'ASSET', ?, ?, ?, ?, ?, ?, ?, ?,
  CAST(unixepoch('subsec') * 1000 AS INTEGER), ?, ?, ?, ?, ?
) RETURNING committed_at_ms`;

const INSERT_ASSET_ASSERTION_SQL = `INSERT INTO main.platform_actor_assertions (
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
  'ASSET_PUBLISH', 'AGENT_ADMIN', 'ASSET_PUBLISH',
  ?, NULL, NULL, ?, ?, ?, ?,
  NULL, NULL, NULL, NULL, NULL, ?, ?, ?
)`;

const INSERT_ASSET_AUDIT_SQL = `INSERT INTO main.platform_actor_audit_events (
  audit_event_id, actor_assertion_id, write_operation_id,
  audit_action, org_id, actor_id, executor_service_principal_id,
  trace_id, created_at_ms, fact_revision,
  application_id, installation_id, conversation_id, agent_id, session_id,
  config_version, configuration_digest, resolved_bundle_digest,
  asset_version_id, asset_kind, asset_digest,
  policy_action, subject_kind, subject_issuer, subject_id, resulting_status
) VALUES (
  ?, ?, ?, 'ASSET_PUBLISHED', ?, ?, ?, ?, ?, NULL,
  NULL, NULL, NULL, ?, NULL, NULL, NULL, NULL, ?, ?, ?,
  NULL, NULL, NULL, NULL, NULL
)`;

const INSERT_TOOL_CHILD_SQL = `INSERT INTO main.platform_tool_manifest_version_content (
  org_id, agent_id, asset_version_id, asset_kind, manifest_json
) VALUES (?, ?, ?, ?, ?)`;

const INSERT_SKILL_CHILD_SQL = `INSERT INTO main.platform_skill_version_files (
  org_id, agent_id, asset_version_id, asset_kind,
  file_ordinal, file_path, file_mode, file_content
) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

const INSERT_ASSET_PARENT_SQL = `INSERT INTO main.platform_agent_asset_versions (
  org_id, agent_id, asset_version_id, asset_kind, asset_digest,
  file_count, byte_size, created_by_actor_id,
  created_by_actor_assertion_id, created_by_service_principal_id,
  created_trace_id, created_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

const SCAN_ALL_ASSET_PARENTS_SQL = `SELECT
  CAST(typeof(p.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(p.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(p.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(p.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(p.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(p.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(p.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(p.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(p.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(p.asset_digest AS BLOB) AS asset_digest_value_bytes,
  CAST(typeof(p.file_count) AS BLOB) AS file_count_storage_class_bytes,
  p.file_count AS file_count_value,
  CAST(typeof(p.byte_size) AS BLOB) AS byte_size_storage_class_bytes,
  p.byte_size AS byte_size_value,
  CAST(typeof(p.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(p.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(p.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(p.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(p.created_by_service_principal_id) AS BLOB) AS created_by_service_principal_id_storage_class_bytes,
  CAST(p.created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value_bytes,
  CAST(typeof(p.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(p.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(p.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  p.created_at_ms AS created_at_ms_value
FROM main.platform_agent_asset_versions AS p
ORDER BY
  p.org_id COLLATE BINARY ASC,
  p.agent_id COLLATE BINARY ASC,
  p.asset_version_id COLLATE BINARY ASC`;

const SCAN_ALL_TOOL_CHILDREN_SQL = `SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(c.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(c.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(c.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(c.manifest_json) AS BLOB) AS manifest_json_storage_class_bytes,
  CAST(c.manifest_json AS BLOB) AS manifest_json_value_bytes
FROM main.platform_tool_manifest_version_content AS c
ORDER BY
  c.org_id COLLATE BINARY ASC,
  c.agent_id COLLATE BINARY ASC,
  c.asset_version_id COLLATE BINARY ASC`;

const SCAN_ALL_SKILL_CHILDREN_SQL = `SELECT
  CAST(typeof(f.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(f.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(f.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(f.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(f.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(f.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(f.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(f.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(f.file_ordinal) AS BLOB) AS file_ordinal_storage_class_bytes,
  f.file_ordinal AS file_ordinal_value,
  CAST(typeof(f.file_path) AS BLOB) AS file_path_storage_class_bytes,
  CAST(f.file_path AS BLOB) AS file_path_value_bytes,
  CAST(typeof(f.file_mode) AS BLOB) AS file_mode_storage_class_bytes,
  f.file_mode AS file_mode_value,
  CAST(typeof(f.file_content) AS BLOB) AS file_content_storage_class_bytes,
  f.file_content AS file_content_value_bytes
FROM main.platform_skill_version_files AS f
ORDER BY
  f.org_id COLLATE BINARY ASC,
  f.agent_id COLLATE BINARY ASC,
  f.asset_version_id COLLATE BINARY ASC,
  f.file_ordinal ASC`;

function fail(code: RegistryWriterErrorCodeV12, message: string): never {
  throw new RegistryWriterErrorV12(code, message);
}

function exactRecord<T extends object>(
  entries: readonly (readonly [string, unknown])[],
): T {
  const value = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const [key, entry] of entries) {
    OBJECT_DEFINE_PROPERTY(value, key, {
      value: entry,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return OBJECT_FREEZE(value) as T;
}

function captureRecord<
  Result extends object = Readonly<Record<string, unknown>>,
>(
  value: unknown,
  keys: readonly string[],
): Result {
  if (typeof value !== "object" || value === null) {
    fail("INVALID_INPUT", "asset publication input must be a plain data record");
  }
  const prototype = OBJECT_GET_PROTOTYPE_OF(value);
  if (prototype !== Object.prototype && prototype !== null) {
    fail("INVALID_INPUT", "asset publication input has an invalid prototype");
  }
  const descriptors = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(value);
  const ownKeys = REFLECT_OWN_KEYS(descriptors);
  if (
    ownKeys.length !== keys.length ||
    ownKeys.some((key, index) => typeof key !== "string" || key !== keys[index])
  ) {
    fail("INVALID_INPUT", "asset publication input keys or order are invalid");
  }
  const captured = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      fail("INVALID_INPUT", "asset publication input must use enumerable data properties");
    }
    OBJECT_DEFINE_PROPERTY(captured, key, {
      value: descriptor.value,
      enumerable: true,
    });
  }
  return OBJECT_FREEZE(captured) as Result;
}

function captureFactoryInput(
  value: RegistryAgentAssetOperationsFactoryInputV12,
): RegistryAgentAssetOperationsFactoryInputV12 {
  return captureRecord<RegistryAgentAssetOperationsFactoryInputV12>(value, [
    "openConfiguredWriterConnection",
    "openFreshClassifierConnection",
    "openFreshReopenConnection",
    "requestContextAcceptor",
    "serviceContextAcceptor",
    "publishToolManifestIssuer",
    "publishSkillVersionIssuer",
    "writeHandleAcceptor",
    "actorFactIntegrityPort",
    "storedActorFactIntegrityPort",
  ]);
}

function matches(pattern: RegExp, value: string): boolean {
  return REFLECT_APPLY(REGEXP_TEST, pattern, [value]) as boolean;
}

function isUnicodeScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = REFLECT_APPLY(STRING_CHAR_CODE_AT, value, [index]) as number;
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = REFLECT_APPLY(STRING_CHAR_CODE_AT, value, [index + 1]) as number;
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function encodeText(value: string): Uint8Array {
  if (!isUnicodeScalarText(value)) fail("INVALID_INPUT", "text is not Unicode-scalar UTF-8");
  return REFLECT_APPLY(TEXT_ENCODER_ENCODE, TEXT_ENCODER, [value]) as Uint8Array;
}

function requireBoundedText(value: unknown, minimum: number, maximum: number): string {
  if (typeof value !== "string" || !isUnicodeScalarText(value) || value.includes("\0")) {
    fail("INVALID_INPUT", "text is outside the canonical domain");
  }
  const length = encodeText(value).byteLength;
  if (length < minimum || length > maximum) fail("INVALID_INPUT", "text byte length is outside its domain");
  return value;
}

function requirePlatformId(value: unknown, prefix: string): string {
  if (
    typeof value !== "string" ||
    value.length !== 26 ||
    !(REFLECT_APPLY(STRING_STARTS_WITH, value, [prefix]) as boolean) ||
    !matches(/^[A-Za-z0-9_-]{22}$/, value.slice(4))
  ) {
    fail("INVALID_INPUT", "platform id is not canonical");
  }
  return value;
}

function requireDigest(value: unknown): string {
  if (typeof value !== "string" || !matches(/^[0-9a-f]{64}$/, value)) {
    fail("CORRUPT_STORED_STATE", "stored asset digest is not canonical");
  }
  return value;
}

function u32(value: number): Uint8Array {
  if (!Number.isInteger(value) || value < 0 || value > 0xffff_ffff) {
    fail("INVALID_INPUT", "u32 value is outside range");
  }
  const result = new UINT8_ARRAY(4);
  new DataView(result.buffer).setUint32(0, value, false);
  return result;
}

function u64(value: bigint): Uint8Array {
  if (value < 0n || value > INT64_MAX) fail("INVALID_INPUT", "u64 value is outside int64");
  const result = new UINT8_ARRAY(8);
  new DataView(result.buffer).setBigUint64(0, value, false);
  return result;
}

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (const part of parts) {
    if (length > 67_108_864 - part.byteLength) fail("INVALID_INPUT", "canonical request is too large");
    length += part.byteLength;
  }
  const result = new UINT8_ARRAY(length);
  let offset = 0;
  for (const part of parts) {
    REFLECT_APPLY(UINT8_ARRAY_SET, result, [part, offset]);
    offset += part.byteLength;
  }
  return result;
}

function frameText(value: string): Uint8Array {
  const bytes = encodeText(value);
  return concatBytes([u32(bytes.byteLength), bytes]);
}

function frameBytes(value: Uint8Array): Uint8Array {
  return concatBytes([u32(value.byteLength), value]);
}

function optionalU64(value: bigint | null): Uint8Array {
  return value === null ? UINT8_ARRAY.of(0) : concatBytes([UINT8_ARRAY.of(1), u64(value)]);
}

function domain(value: string): Uint8Array {
  return concatBytes([encodeText(value), UINT8_ARRAY.of(0)]);
}

function sha256(value: Uint8Array): Uint8Array {
  return new UINT8_ARRAY(createHash("sha256").update(value).digest());
}

function hexBytes(value: string): Uint8Array {
  return new UINT8_ARRAY(BUFFER_FROM(value, "hex"));
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.byteLength !== right.byteLength) return false;
  let difference = 0;
  for (let index = 0; index < left.byteLength; index += 1) {
    difference |= left[index]! ^ right[index]!;
  }
  return difference === 0;
}

function copyBytes(value: Uint8Array): Uint8Array {
  return new UINT8_ARRAY(value);
}

function toolMessage(canonical: CanonicalToolManifestV2): Uint8Array {
  const json = canonical.copyManifestJsonBytes();
  return concatBytes([
    domain("agent-platform/tool-manifest/v2"),
    u32(json.byteLength),
    json,
  ]);
}

function skillMessage(canonical: CanonicalSkillVersionV2): Uint8Array {
  const parts: Uint8Array[] = [
    domain("agent-platform/skill-version/v2"),
    u32(canonical.files.length),
  ];
  for (const file of canonical.files) {
    const path = encodeText(file.filePath);
    const content = file.copyContent();
    parts.push(
      u32(file.fileOrdinal),
      u32(path.byteLength),
      path,
      u32(file.fileMode),
      u32(content.byteLength),
      content,
    );
  }
  return concatBytes(parts);
}

function outerRequest(
  agentId: string,
  kind: AssetKind,
  innerMessage: Uint8Array,
): Uint8Array {
  return concatBytes([
    domain(
      kind === "TOOL_MANIFEST"
        ? "agent-platform/registry-request/publish-tool-manifest/v2"
        : "agent-platform/registry-request/publish-skill-version/v2",
    ),
    frameText(agentId),
    frameBytes(innerMessage),
  ]);
}

function canonicalizeTool(input: RegistryPublishToolManifestInputV12): CanonicalPublication {
  const captured = captureRecord<RegistryPublishToolManifestInputV12>(
    input,
    ["agentId", "toolManifest"],
  );
  const agentId = requirePlatformId(captured.agentId, "agt_");
  try {
    const canonical = canonicalToolManifestV2(captured.toolManifest);
    const innerMessage = toolMessage(canonical);
    return OBJECT_FREEZE({
      agentId,
      assetKind: "TOOL_MANIFEST" as const,
      canonical,
      innerMessage,
      requestCanonicalBytes: outerRequest(agentId, "TOOL_MANIFEST", innerMessage),
    });
  } catch (error) {
    if (error instanceof RegistryAgentAssetV2Error) {
      fail("INVALID_INPUT", "Tool manifest is not canonical");
    }
    throw error;
  }
}

function canonicalizeSkill(input: RegistryPublishSkillVersionInputV12): CanonicalPublication {
  const captured = captureRecord<RegistryPublishSkillVersionInputV12>(
    input,
    ["agentId", "files"],
  );
  const agentId = requirePlatformId(captured.agentId, "agt_");
  try {
    const canonical = canonicalSkillVersionV2(captured.files);
    const innerMessage = skillMessage(canonical);
    return OBJECT_FREEZE({
      agentId,
      assetKind: "SKILL" as const,
      canonical,
      innerMessage,
      requestCanonicalBytes: outerRequest(agentId, "SKILL", innerMessage),
    });
  } catch (error) {
    if (error instanceof RegistryAgentAssetV2Error) {
      fail("INVALID_INPUT", "Skill version is not canonical");
    }
    throw error;
  }
}

function pragmaInteger(
  database: DatabaseSync,
  name:
    | "foreign_keys"
    | "recursive_triggers"
    | "ignore_check_constraints"
    | "defer_foreign_keys"
    | "trusted_schema"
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
            : "PRAGMA query_only";
  const row = database.prepare(sql).get() as SqlRow | undefined;
  const value = row?.[name];
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new TypeError(`Registry asset ${name} PRAGMA is not an integer`);
  }
  return value;
}

function reserveRawConnection(
  opener: () => unknown,
  role: "writer" | "classifier" | "reopen",
): unknown {
  if (assetRawConnectionAdoptionCritical) {
    throw new TypeError(`Registry asset ${role} connection adoption is reentrant`);
  }
  assetRawConnectionAdoptionCritical = true;
  try {
    const raw = REFLECT_APPLY(opener, undefined, []) as unknown;
    OBJECT_DEFINE_PROPERTY(raw as object, ASSET_RAW_CONNECTION_RESERVATION, {
      value: OBJECT_FREEZE(OBJECT_CREATE(null) as object),
      configurable: false,
      enumerable: false,
      writable: false,
    });
    return raw;
  } finally {
    assetRawConnectionAdoptionCritical = false;
  }
}

function assertNodeConnectionPolicy(database: DatabaseSync, role: "writer" | "classifier"): void {
  const databaseList = database.prepare("PRAGMA database_list").all() as SqlRow[];
  const tempCount = bigintStatement(
    database,
    "SELECT count(*) AS count FROM temp.sqlite_schema",
  ).get() as SqlRow | undefined;
  const bigintProbe = bigintStatement(
    database,
    "SELECT CAST(1 AS INTEGER) AS value",
  ).get() as SqlRow | undefined;
  const journalMode = database.prepare("PRAGMA journal_mode").get() as SqlRow | undefined;
  const synchronous = database.prepare("PRAGMA synchronous").get() as SqlRow | undefined;
  const attachmentSetIsExact =
    (databaseList.length === 1 || databaseList.length === 2) &&
    databaseList[0]?.name === "main" &&
    typeof databaseList[0]?.file === "string" &&
    databaseList[0].file.length !== 0 &&
    (databaseList.length === 1 ||
      (databaseList[1]?.name === "temp" && databaseList[1]?.file === ""));
  if (
    !attachmentSetIsExact ||
    tempCount?.count !== 0n ||
    bigintProbe?.value !== 1n ||
    journalMode?.journal_mode !== "wal" ||
    synchronous?.synchronous !== 2
  ) {
    throw new TypeError(`Registry asset ${role} connection policy is not exact`);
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
    throw new TypeError(`Registry asset ${role} connection must be an exact node:sqlite DatabaseSync`);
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
    pragmaInteger(database, "query_only") !== (role === "writer" ? 0 : 1)
  ) {
    throw new TypeError(`Registry asset ${role} connection PRAGMAs are not exact`);
  }
  assertNodeConnectionPolicy(database, role);
  return database;
}

function betterPragmaInteger(
  database: BetterSqlite3.Database,
  name:
    | "foreign_keys"
    | "recursive_triggers"
    | "ignore_check_constraints"
    | "defer_foreign_keys"
    | "trusted_schema"
    | "query_only"
    | "synchronous",
): number {
  const value = database.pragma(name, { simple: true });
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new TypeError(`Registry asset Better ${name} PRAGMA is not an integer`);
  }
  return value;
}

function requireBetterReopenDatabase(value: unknown): BetterSqlite3.Database {
  if (
    typeof value !== "object" ||
    value === null ||
    OBJECT_GET_PROTOTYPE_OF(value) !== BetterSqlite3.prototype
  ) {
    throw new TypeError(
      "Registry asset reopen connection must be an exact better-sqlite3 Database",
    );
  }
  const database = value as BetterSqlite3.Database;
  const databaseList = database.prepare("PRAGMA database_list").all() as SqlRow[];
  const tempCount = database.prepare(
    "SELECT count(*) AS count FROM temp.sqlite_schema",
  ).safeIntegers(true).get() as SqlRow | undefined;
  const bigintProbe = database.prepare(
    "SELECT CAST(1 AS INTEGER) AS value",
  ).safeIntegers(true).get() as SqlRow | undefined;
  const attachmentSetIsExact =
    (databaseList.length === 1 || databaseList.length === 2) &&
    databaseList[0]?.name === "main" &&
    typeof databaseList[0]?.file === "string" &&
    databaseList[0].file.length !== 0 &&
    (databaseList.length === 1 ||
      (databaseList[1]?.name === "temp" && databaseList[1]?.file === ""));
  if (
    database.open !== true ||
    database.inTransaction ||
    database.readonly !== true ||
    betterPragmaInteger(database, "foreign_keys") !== 1 ||
    betterPragmaInteger(database, "recursive_triggers") !== 1 ||
    betterPragmaInteger(database, "ignore_check_constraints") !== 0 ||
    betterPragmaInteger(database, "defer_foreign_keys") !== 0 ||
    betterPragmaInteger(database, "trusted_schema") !== 0 ||
    betterPragmaInteger(database, "query_only") !== 1 ||
    betterPragmaInteger(database, "synchronous") !== 2 ||
    database.pragma("journal_mode", { simple: true }) !== "wal" ||
    !attachmentSetIsExact ||
    tempCount?.count !== 0n ||
    bigintProbe?.value !== 1n
  ) {
    throw new TypeError("Registry asset reopen connection policy is not exact");
  }
  return database;
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function requireBigint(value: unknown, minimum: bigint, label: string): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    fail("CORRUPT_STORED_STATE", `${label} is outside the signed-64 domain`);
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
    (
      OBJECT_GET_PROTOTYPE_OF(value) !== UINT8_ARRAY.prototype &&
      !(REFLECT_APPLY(BUFFER_IS_BUFFER, Buffer, [value]) as boolean)
    )
  ) {
    fail("CORRUPT_STORED_STATE", `${label} is not a stored BLOB`);
  }
  return copyBytes(value as Uint8Array);
}

function typeIs(row: SqlRow, key: string, expected: string): void {
  const bytes = requireRawBytes(row[`${key}_storage_class_bytes`], `${key} storage class`);
  if (!equalBytes(bytes, encodeText(expected))) {
    fail("CORRUPT_STORED_STATE", `${key} storage class is not exact`);
  }
}

function storedText(row: SqlRow, key: string): string {
  typeIs(row, key, "text");
  const bytes = requireRawBytes(row[`${key}_value_bytes`], key);
  let text: string;
  try {
    text = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;
  } catch {
    fail("CORRUPT_STORED_STATE", `${key} is not fatal UTF-8`);
  }
  if (!equalBytes(bytes, encodeText(text!))) {
    fail("CORRUPT_STORED_STATE", `${key} does not round-trip as UTF-8`);
  }
  return text!;
}

function requireStoredPlatformId(value: string, prefix: string, label: string): string {
  if (
    value.length !== 26 ||
    !(REFLECT_APPLY(STRING_STARTS_WITH, value, [prefix]) as boolean) ||
    !matches(/^[A-Za-z0-9_-]{22}$/, value.slice(4))
  ) {
    fail("CORRUPT_STORED_STATE", `${label} is not a canonical stored platform id`);
  }
  return value;
}

function storedPlatformId(row: SqlRow, key: string, prefix: string): string {
  return requireStoredPlatformId(storedText(row, key), prefix, key);
}

function requireStoredBoundedText(
  value: string,
  minimum: number,
  maximum: number,
  label: string,
): string {
  if (!isUnicodeScalarText(value) || value.includes("\0")) {
    fail("CORRUPT_STORED_STATE", `${label} is not canonical stored text`);
  }
  const length = encodeText(value).byteLength;
  if (length < minimum || length > maximum) {
    fail("CORRUPT_STORED_STATE", `${label} stored byte length is outside its domain`);
  }
  return value;
}

function storedBlob(row: SqlRow, key: string): Uint8Array {
  typeIs(row, key, "blob");
  return requireRawBytes(row[`${key}_value_bytes`], key);
}

function storedInteger(row: SqlRow, key: string, minimum = 0n): bigint {
  typeIs(row, key, "integer");
  return requireBigint(row[`${key}_value`], minimum, key);
}

function readRows(
  database: AssetReadDatabase,
  sql: string,
  bindings: readonly (string | bigint | Uint8Array)[],
  hasInteger: boolean,
): readonly SqlRow[] {
  if (OBJECT_GET_PROTOTYPE_OF(database) === DatabaseSync.prototype) {
    const nodeDatabase = database as DatabaseSync;
    const statement = hasInteger
      ? bigintStatement(nodeDatabase, sql)
      : nodeDatabase.prepare(sql);
    return statement.all(...bindings) as SqlRow[];
  }
  const statement = (database as BetterSqlite3.Database).prepare(sql);
  if (hasInteger) statement.safeIntegers(true);
  return statement.all(...bindings) as SqlRow[];
}

function iterateRows(
  database: DatabaseSync,
  sql: string,
  hasInteger: boolean,
): IterableIterator<SqlRow> {
  const statement = hasInteger ? bigintStatement(database, sql) : database.prepare(sql);
  return statement.iterate() as IterableIterator<SqlRow>;
}

function closeFresh(database: DatabaseSync): void {
  let rollbackError: unknown;
  if (database.isOpen && database.isTransaction) {
    try {
      database.exec("ROLLBACK");
    } catch (error) {
      rollbackError = error;
    }
  }
  let closeError: unknown;
  if (database.isOpen) {
    try {
      database.close();
    } catch (error) {
      closeError = error;
    }
  }
  if (rollbackError !== undefined && closeError !== undefined) {
    throw new AggregateError([rollbackError, closeError], "fresh Registry asset snapshot cleanup failed");
  }
  if (rollbackError !== undefined) throw rollbackError;
  if (closeError !== undefined) throw closeError;
}

function beginFreshSnapshot(database: DatabaseSync): DatabaseSync {
  try {
    database.exec("BEGIN");
    if (!database.isTransaction) {
      throw new TypeError("Registry asset fresh connection did not enter a read transaction");
    }
    return database;
  } catch (error) {
    try {
      closeFresh(database);
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], "fresh Registry asset snapshot setup failed");
    }
    throw error;
  }
}

function closeFreshBetter(database: BetterSqlite3.Database): void {
  let rollbackError: unknown;
  if (database.open && database.inTransaction) {
    try {
      database.exec("ROLLBACK");
    } catch (error) {
      rollbackError = error;
    }
  }
  let closeError: unknown;
  if (database.open) {
    try {
      database.close();
    } catch (error) {
      closeError = error;
    }
  }
  if (rollbackError !== undefined && closeError !== undefined) {
    throw new AggregateError(
      [rollbackError, closeError],
      "fresh Registry asset Better snapshot cleanup failed",
    );
  }
  if (rollbackError !== undefined) throw rollbackError;
  if (closeError !== undefined) throw closeError;
}

function beginFreshBetterSnapshot(
  database: BetterSqlite3.Database,
): BetterSqlite3.Database {
  database.exec("BEGIN");
  if (!database.inTransaction) {
    throw new TypeError("Registry asset Better reopen connection did not enter a read transaction");
  }
  return database;
}

function iterateBetterRows(
  database: BetterSqlite3.Database,
  sql: string,
  hasInteger: boolean,
): IterableIterator<SqlRow> {
  const statement = database.prepare(sql);
  if (hasInteger) statement.safeIntegers(true);
  return statement.iterate() as IterableIterator<SqlRow>;
}

function sqliteOwnInteger(error: unknown, key: "errcode"): number | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(error)[key];
  return descriptor !== undefined && "value" in descriptor &&
    typeof descriptor.value === "number" && Number.isInteger(descriptor.value)
    ? descriptor.value
    : undefined;
}

function sqliteOwnCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(error).code;
  return descriptor !== undefined && "value" in descriptor && typeof descriptor.value === "string"
    ? descriptor.value
    : undefined;
}

function isNodeSqliteForeignKeyRejection(error: unknown): boolean {
  return sqliteOwnCode(error) === "ERR_SQLITE_ERROR" && sqliteOwnInteger(error, "errcode") === 787;
}

function isNodeSqliteBusyOrLocked(error: unknown): boolean {
  const errcode = sqliteOwnInteger(error, "errcode");
  return sqliteOwnCode(error) === "ERR_SQLITE_ERROR" &&
    (errcode === 5 || errcode === 6);
}

function readAuthorityTime(database: DatabaseSync): bigint {
  const row = bigintStatement(database, AUTHORITY_TIME_SQL).get() as SqlRow | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "authority-time query returned no row");
  return requireBigint(row.authority_time_ms, 0n, "authority time");
}

function readAdmission(
  database: DatabaseSync,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  agentId: string,
): AssetAdmission {
  const statement = bigintStatement(database, ASSET_ADMISSION_SQL);
  const row = statement.get(
    request.orgId,
    request.applicationId,
    request.installationId,
    request.authSessionId,
    request.actorId,
    request.providerIssuer,
    request.actorId,
    request.orgId,
    agentId,
    service.servicePrincipalId,
    request.orgId,
    agentId,
    request.orgId,
    agentId,
  ) as SqlRow | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "asset admission query returned no authority row");
  const nowMs = requireBigint(row.now_ms, 0n, "authority time");
  const authCount = requireCount(row.auth_count, "auth count");
  if (
    authCount !== 1n ||
    row.auth_status !== "ACTIVE" ||
    row.actor_status !== "ACTIVE"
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
  if (agentCount === 0n) fail("NOT_FOUND", "Agent is not visible in the authenticated scope");
  if (agentCount !== 1n) fail("CORRUPT_STORED_STATE", "Agent identity is not unique");
  if (row.agent_status !== "ACTIVE") fail("INACTIVE_PARENT", "Agent is not active");
  if (
    row.matched_subject_kind !== "ACTOR" &&
    row.matched_subject_kind !== "GROUP" &&
    row.matched_subject_kind !== "ROLE"
  ) {
    fail("FORBIDDEN", "ASSET_PUBLISH authorization is absent");
  }
  const issuer = requireBoundedText(row.matched_subject_issuer, 0, 1_024);
  const subjectId = requireBoundedText(row.matched_subject_id, 1, 1_024);
  const revision = requireBigint(row.authorization_revision, 1n, "authorization revision");
  return OBJECT_FREEZE({
    nowMs,
    authorityExpiresAtMs:
      authExpiresAtMs < providerExpiresAtMs ? authExpiresAtMs : providerExpiresAtMs,
    matchedSubjectKind: row.matched_subject_kind,
    matchedSubjectIssuer: issuer,
    matchedSubjectId: subjectId,
    authorizationRevision: revision,
  });
}

function factIdentity(
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  admission: AssetAdmission,
  publication: CanonicalPublication,
  assetVersionId: string,
): Uint8Array {
  const routeTag = publication.assetKind === "TOOL_MANIFEST" ? 0x05 : 0x06;
  const routeTarget = concatBytes([
    UINT8_ARRAY.of(routeTag),
    frameText(publication.agentId),
    frameText(assetVersionId),
    frameText(publication.assetKind),
    frameBytes(hexBytes(publication.canonical.assetDigest)),
  ]);
  return concatBytes([
    domain("agent-platform/registry-fact-identity/v1"),
    frameText(service.servicePrincipalId),
    frameText(request.applicationId),
    frameText(request.installationId),
    frameText("ASSET_PUBLISH"),
    frameText(admission.matchedSubjectKind),
    frameText(admission.matchedSubjectIssuer),
    frameText(admission.matchedSubjectId),
    u64(admission.authorizationRevision),
    optionalU64(null),
    optionalU64(null),
    optionalU64(null),
    optionalU64(null),
    optionalU64(null),
    frameBytes(routeTarget),
  ]);
}

function drawIdentifiers(kind: AssetKind): AssetIdentifiers {
  return OBJECT_FREEZE({
    operationId: encodeRegistryRandomIdV12("WRITE_OPERATION", randomBytes(16)),
    assetVersionId: encodeRegistryRandomIdV12(
      kind === "TOOL_MANIFEST" ? "TOOL_MANIFEST_VERSION" : "SKILL_VERSION",
      randomBytes(16),
    ),
    assertionId: encodeRegistryRandomIdV12("ACTOR_ASSERTION", randomBytes(16)),
    auditEventId: encodeRegistryRandomIdV12("ACTOR_AUDIT_EVENT", randomBytes(16)),
    traceId: encodeRegistryRandomIdV12("TRACE", randomBytes(16)),
  });
}

function verifyComparison(
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  publication: CanonicalPublication,
): VerifiedAssetHandle {
  if (
    comparison.action !== "ASSET_PUBLISH" ||
    comparison.factKind !== "ASSET" ||
    comparison.orgId !== request.orgId ||
    comparison.actorId !== request.actorId ||
    comparison.authSessionId !== request.authSessionId ||
    comparison.applicationId !== null ||
    comparison.installationId !== null ||
    comparison.conversationId !== null ||
    comparison.agentId !== publication.agentId ||
    comparison.sessionId !== null ||
    !equalBytes(comparison.requestCanonicalBytes, publication.requestCanonicalBytes) ||
    !equalBytes(comparison.requestDigest, sha256(publication.requestCanonicalBytes))
  ) {
    fail("INVALID_INPUT", "asset write handle does not match the canonical request");
  }
  requireBoundedText(service.servicePrincipalId, 1, 1_024);
  requirePlatformId(comparison.operationId, "rwo_");
  requirePlatformId(comparison.assertionId, "asn_");
  requirePlatformId(comparison.auditEventId, "aud_");
  requirePlatformId(comparison.traceId, "trc_");
  const fact = decodeAssetFactIdentity(
    comparison.factIdentityCanonicalBytes,
    request,
    service,
    publication,
  );
  return OBJECT_FREEZE({
    operationId: comparison.operationId,
    assetVersionId: fact.assetVersionId,
    assertionId: comparison.assertionId,
    auditEventId: comparison.auditEventId,
    traceId: comparison.traceId,
    matchedSubjectKind: fact.matchedSubjectKind,
    matchedSubjectIssuer: fact.matchedSubjectIssuer,
    matchedSubjectId: fact.matchedSubjectId,
    authorizationRevision: fact.authorizationRevision,
  });
}

/*
 * The purpose owner must recover its handle-bound asset id for fixed SQL.
 * This parser reads only the already B7-verified fact-identity framing and
 * accepts no caller bytes. It is deliberately route-specific, bounded, and
 * does not duplicate MAC or claims validation.
 */
function decodeAssetFactIdentity(
  bytes: Uint8Array,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  publication: CanonicalPublication,
): Readonly<{
  readonly assetVersionId: string;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
}> {
  const owned = copyBytes(bytes);
  const identityDomain = domain("agent-platform/registry-fact-identity/v1");
  if (
    owned.byteLength < identityDomain.byteLength ||
    !equalBytes(owned.slice(0, identityDomain.byteLength), identityDomain)
  ) {
    fail("INVALID_INPUT", "fact identity domain is invalid");
  }
  let offset = identityDomain.byteLength;
  const readU32 = (): number => {
    if (offset > owned.byteLength - 4) fail("INVALID_INPUT", "fact identity is truncated");
    const value = new DataView(owned.buffer, owned.byteOffset, owned.byteLength).getUint32(offset, false);
    offset += 4;
    return value;
  };
  const readFrame = (): Uint8Array => {
    const length = readU32();
    if (offset > owned.byteLength - length) fail("INVALID_INPUT", "fact identity frame is truncated");
    const value = owned.slice(offset, offset + length);
    offset += length;
    return value;
  };
  const decodeText = (value: Uint8Array, minimum: number, maximum: number): string => {
    let decoded: string;
    try {
      decoded = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [value]) as string;
    } catch {
      fail("INVALID_INPUT", "fact identity text is not UTF-8");
    }
    if (
      !equalBytes(value, encodeText(decoded!)) ||
      encodeText(decoded!).byteLength < minimum ||
      encodeText(decoded!).byteLength > maximum ||
      decoded!.includes("\0")
    ) {
      fail("INVALID_INPUT", "fact identity text is outside its canonical domain");
    }
    return decoded!;
  };
  const readText = (minimum: number, maximum: number): string =>
    decodeText(readFrame(), minimum, maximum);
  const readU64 = (): bigint => {
    if (offset > owned.byteLength - 8) fail("INVALID_INPUT", "fact identity revision is truncated");
    const value = new DataView(owned.buffer, owned.byteOffset, owned.byteLength)
      .getBigUint64(offset, false);
    offset += 8;
    return value;
  };
  const servicePrincipalId = readText(1, 1_024);
  const requestApplicationId = readText(1, 1_024);
  const requestInstallationId = readText(26, 26);
  const authorizingAction = readText(1, 1_024);
  const subjectKind = readText(1, 16);
  const matchedSubjectIssuer = readText(0, 1_024);
  const matchedSubjectId = readText(1, 1_024);
  if (
    servicePrincipalId !== service.servicePrincipalId ||
    requestApplicationId !== request.applicationId ||
    requestInstallationId !== request.installationId ||
    authorizingAction !== "ASSET_PUBLISH" ||
    (subjectKind !== "ACTOR" && subjectKind !== "GROUP" && subjectKind !== "ROLE") ||
    (subjectKind === "ACTOR"
      ? matchedSubjectIssuer !== "" || matchedSubjectId !== request.actorId
      : matchedSubjectIssuer !== request.providerIssuer)
  ) {
    fail("INVALID_INPUT", "fact identity provenance or authorization arm is invalid");
  }
  const authorizationRevision = readU64();
  if (authorizationRevision < 1n || authorizationRevision > INT64_MAX) {
    fail("INVALID_INPUT", "fact identity authorization revision is invalid");
  }
  for (let index = 0; index < 5; index += 1) {
    if (offset >= owned.byteLength) fail("INVALID_INPUT", "fact identity optional revision is truncated");
    const tag = owned[offset++]!;
    if (tag !== 0) fail("INVALID_INPUT", "asset fact identity carries a foreign revision arm");
  }
  const target = readFrame();
  if (offset !== owned.byteLength || target.byteLength < 1) {
    fail("INVALID_INPUT", "fact identity has an unknown tail");
  }
  const expectedTag = publication.assetKind === "TOOL_MANIFEST" ? 0x05 : 0x06;
  if (target[0] !== expectedTag) fail("INVALID_INPUT", "asset route tag is wrong");
  let targetOffset = 1;
  const targetFrame = (): Uint8Array => {
    if (targetOffset > target.byteLength - 4) fail("INVALID_INPUT", "route target is truncated");
    const length = new DataView(target.buffer, target.byteOffset, target.byteLength).getUint32(targetOffset, false);
    targetOffset += 4;
    if (targetOffset > target.byteLength - length) fail("INVALID_INPUT", "route target frame is truncated");
    const value = target.slice(targetOffset, targetOffset + length);
    targetOffset += length;
    return value;
  };
  const targetAgentId = decodeText(targetFrame(), 26, 26);
  const assetVersionId = decodeText(targetFrame(), 26, 26);
  const targetAssetKind = decodeText(targetFrame(), 1, 32);
  const targetDigest = targetFrame();
  if (targetOffset !== target.byteLength) fail("INVALID_INPUT", "asset route target has an unknown tail");
  const assetPrefix = publication.assetKind === "TOOL_MANIFEST" ? "tmv_" : "skv_";
  requirePlatformId(targetAgentId, "agt_");
  requirePlatformId(assetVersionId, assetPrefix);
  if (
    targetAgentId !== publication.agentId ||
    targetAssetKind !== publication.assetKind ||
    targetDigest.byteLength !== 32 ||
    !equalBytes(targetDigest, hexBytes(publication.canonical.assetDigest))
  ) {
    fail("INVALID_INPUT", "asset route target differs from the canonical publication");
  }
  return OBJECT_FREEZE({
    assetVersionId,
    matchedSubjectKind: subjectKind,
    matchedSubjectIssuer,
    matchedSubjectId,
    authorizationRevision,
  });
}

function parseParent(row: SqlRow): VerifiedAssetParent {
  const orgId = storedText(row, "org_id");
  requireStoredBoundedText(orgId, 1, 1_024, "org_id");
  const agentId = storedPlatformId(row, "agent_id", "agt_");
  const assetKind = storedText(row, "asset_kind");
  if (assetKind !== "TOOL_MANIFEST" && assetKind !== "SKILL") {
    fail("CORRUPT_STORED_STATE", "stored asset kind is outside the closed domain");
  }
  const assetVersionId = requireStoredPlatformId(
    storedText(row, "asset_version_id"),
    assetKind === "TOOL_MANIFEST" ? "tmv_" : "skv_",
    "asset_version_id",
  );
  return {
    orgId,
    agentId,
    assetVersionId,
    assetKind,
    assetDigest: requireDigest(storedText(row, "asset_digest")),
    fileCount: storedInteger(row, "file_count", 1n),
    byteSize: storedInteger(row, "byte_size", 1n),
    createdByActorId: storedPlatformId(row, "created_by_actor_id", "act_"),
    createdByActorAssertionId: requireStoredPlatformId(
      storedText(row, "created_by_actor_assertion_id"),
      "asn_",
      "created_by_actor_assertion_id",
    ),
    createdByServicePrincipalId: requireStoredBoundedText(
      storedText(row, "created_by_service_principal_id"),
      1,
      1_024,
      "created_by_service_principal_id",
    ),
    createdTraceId: storedPlatformId(row, "created_trace_id", "trc_"),
    createdAtMs: storedInteger(row, "created_at_ms"),
  };
}

function finishVerifiedAsset(
  parent: VerifiedAssetParent,
  canonical: CanonicalAsset,
  innerMessage: Uint8Array,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedAsset {
  if (
    canonical.assetDigest !== parent.assetDigest ||
    BigInt(canonical.fileCount) !== parent.fileCount ||
    BigInt(canonical.byteSize) !== parent.byteSize
  ) {
    fail("CORRUPT_STORED_STATE", "stored asset aggregates do not equal the canonical token");
  }
  const requestCanonicalBytes = outerRequest(
    parent.agentId,
    parent.assetKind,
    innerMessage,
  );
  const fact = exactRecord<RegistryStoredAssetPublicationFactV12>([
    ["orgId", parent.orgId],
    ["agentId", parent.agentId],
    ["assetVersionId", parent.assetVersionId],
    ["assetKind", parent.assetKind],
    ["assetDigest", parent.assetDigest],
    ["createdByActorId", parent.createdByActorId],
    ["createdByActorAssertionId", parent.createdByActorAssertionId],
    ["createdByServicePrincipalId", parent.createdByServicePrincipalId],
    ["createdTraceId", parent.createdTraceId],
    ["createdAtMs", parent.createdAtMs],
    ["requestCanonicalBytes", copyBytes(requestCanonicalBytes)],
  ]);
  try {
    storedPort.assertStoredAssetPublication(fact);
  } catch {
    fail("CORRUPT_STORED_STATE", "stored actor-fact graph is not exact");
  }
  return OBJECT_FREEZE({ ...parent, canonical, innerMessage, requestCanonicalBytes });
}

function verifyStoredAssetFromRow(
  database: AssetReadDatabase,
  row: SqlRow,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedAsset {
  const parent = parseParent(row);
  let canonical: CanonicalAsset;
  let innerMessage: Uint8Array;
  try {
    if (parent.assetKind === "TOOL_MANIFEST") {
      if (parent.fileCount !== 1n || parent.byteSize > 1_048_576n) {
        fail("CORRUPT_STORED_STATE", "Tool parent aggregate is invalid");
      }
      const rows = readRows(
        database,
        TOOL_CHILD_BY_PARENT_SQL,
        [parent.orgId, parent.agentId, parent.assetVersionId],
        false,
      );
      if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "Tool parent child cardinality is invalid");
      const child = rows[0]!;
      if (
        storedText(child, "org_id") !== parent.orgId ||
        storedText(child, "agent_id") !== parent.agentId ||
        storedText(child, "asset_version_id") !== parent.assetVersionId ||
        storedText(child, "asset_kind") !== "TOOL_MANIFEST"
      ) {
        fail("CORRUPT_STORED_STATE", "Tool child identity differs from its parent");
      }
      const manifestJsonBytes = storedTextBytes(child, "manifest_json");
      canonical = parseStoredToolManifestV2({
        manifestJsonBytes,
        expectedDigest: parent.assetDigest,
        expectedByteSize: Number(parent.byteSize),
      });
      innerMessage = toolMessage(canonical);
    } else {
      if (parent.fileCount > 1_024n || parent.byteSize > 16_777_216n) {
        fail("CORRUPT_STORED_STATE", "Skill parent aggregate is invalid");
      }
      const rows = readRows(
        database,
        SKILL_CHILDREN_BY_PARENT_SQL,
        [parent.orgId, parent.agentId, parent.assetVersionId],
        true,
      );
      if (BigInt(rows.length) !== parent.fileCount) {
        fail("CORRUPT_STORED_STATE", "Skill child count differs from its parent");
      }
      const files: RegistryStoredSkillFileV2[] = rows.map((child, index) => {
        if (
          storedText(child, "org_id") !== parent.orgId ||
          storedText(child, "agent_id") !== parent.agentId ||
          storedText(child, "asset_version_id") !== parent.assetVersionId ||
          storedText(child, "asset_kind") !== "SKILL"
        ) {
          fail("CORRUPT_STORED_STATE", "Skill child identity differs from its parent");
        }
        const ordinal = storedInteger(child, "file_ordinal");
        const mode = storedInteger(child, "file_mode");
        if (ordinal !== BigInt(index) || (mode !== 0o444n && mode !== 0o555n)) {
          fail("CORRUPT_STORED_STATE", "Skill ordinal or mode is invalid");
        }
        return OBJECT_FREEZE({
          fileOrdinal: index,
          filePathBytes: storedTextBytes(child, "file_path"),
          fileMode: Number(mode),
          fileContent: storedBlob(child, "file_content"),
        });
      });
      canonical = parseStoredSkillVersionV2({
        files: OBJECT_FREEZE(files),
        expectedDigest: parent.assetDigest,
        expectedFileCount: Number(parent.fileCount),
        expectedByteSize: Number(parent.byteSize),
      });
      innerMessage = skillMessage(canonical);
    }
  } catch (error) {
    if (error instanceof RegistryAgentAssetV2Error) {
      fail("CORRUPT_STORED_STATE", "stored asset content is not canonical");
    }
    throw error;
  }
  return finishVerifiedAsset(parent, canonical, innerMessage, storedPort);
}

function storedTextBytes(row: SqlRow, key: string): Uint8Array {
  typeIs(row, key, "text");
  const bytes = requireRawBytes(row[`${key}_value_bytes`], key);
  let decoded: string;
  try {
    decoded = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;
  } catch {
    fail("CORRUPT_STORED_STATE", `${key} is not fatal UTF-8`);
  }
  if (!equalBytes(bytes, encodeText(decoded!))) {
    fail("CORRUPT_STORED_STATE", `${key} does not round-trip as UTF-8`);
  }
  return bytes;
}

function selectAssetByContent(
  database: AssetReadDatabase,
  orgId: string,
  publication: CanonicalPublication,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedAsset | null {
  const rows = readRows(
    database,
    ASSET_PARENT_BY_CONTENT_KEY_SQL,
    [orgId, publication.agentId, publication.assetKind, publication.canonical.assetDigest],
    true,
  );
  if (rows.length === 0) return null;
  if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "asset content selector is not unique");
  return verifyStoredAssetFromRow(database, rows[0]!, storedPort);
}

function selectAssetByVersion(
  database: AssetReadDatabase,
  assetVersionId: string,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedAsset | null {
  const rows = readRows(database, ASSET_PARENT_BY_GLOBAL_VERSION_ID_SQL, [assetVersionId], true);
  if (rows.length === 0) return null;
  if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "global asset id is not unique");
  return verifyStoredAssetFromRow(database, rows[0]!, storedPort);
}

function samePublication(left: VerifiedAsset, right: CanonicalPublication): boolean {
  return left.assetKind === right.assetKind &&
    left.assetDigest === right.canonical.assetDigest &&
    equalBytes(left.innerMessage, right.innerMessage);
}

function occupancy(
  database: DatabaseSync,
  ids: AssetIdentifiers,
): readonly bigint[] {
  const row = bigintStatement(database, ASSET_ID_OCCUPANCY_SQL).get(
    ids.operationId,
    ids.assetVersionId,
    ids.assertionId,
    ids.auditEventId,
    ids.traceId,
  ) as SqlRow | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "id occupancy query returned no row");
  return OBJECT_FREEZE([
    requireCount(row.operation_id_count, "operation id count"),
    requireCount(row.asset_version_id_count, "asset id count"),
    requireCount(row.assertion_id_count, "assertion id count"),
    requireCount(row.audit_event_id_count, "audit id count"),
    requireCount(row.trace_id_count, "trace id count"),
  ]);
}

function anyOccupied(counts: readonly bigint[]): boolean {
  return counts.some((value) => value !== 0n);
}

function completeForeignGraphCount(
  database: DatabaseSync,
  sql: string,
  id: string,
): bigint {
  const row = bigintStatement(database, sql).get(id) as SqlRow | undefined;
  if (row === undefined) fail("CORRUPT_STORED_STATE", "foreign graph query returned no row");
  return requireCount(row.graph_count, "foreign graph count");
}

function assertForeignOccupancyComplete(
  database: DatabaseSync,
  ids: AssetIdentifiers,
  counts: readonly bigint[],
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): void {
  if (counts.length !== 5 || counts.some((count) => count < 0n || count > 1n)) {
    fail("CORRUPT_STORED_STATE", "asset handle id occupancy is not singleton-partitioned");
  }
  const graphCounts = [
    counts[0] === 0n
      ? 0n
      : completeForeignGraphCount(database, COMPLETE_FOREIGN_BY_OPERATION_ID_SQL, ids.operationId),
    counts[2] === 0n
      ? 0n
      : completeForeignGraphCount(database, COMPLETE_FOREIGN_BY_ASSERTION_ID_SQL, ids.assertionId),
    counts[3] === 0n
      ? 0n
      : completeForeignGraphCount(database, COMPLETE_FOREIGN_BY_AUDIT_EVENT_ID_SQL, ids.auditEventId),
    counts[4] === 0n
      ? 0n
      : completeForeignGraphCount(database, COMPLETE_FOREIGN_BY_TRACE_ID_SQL, ids.traceId),
  ];
  if (graphCounts.some((count) => count !== 0n && count !== 1n)) {
    fail("CORRUPT_STORED_STATE", "colliding Registry id does not own one complete O/A/E graph");
  }
  if (
    (counts[0] === 1n && graphCounts[0] !== 1n) ||
    (counts[2] === 1n && graphCounts[1] !== 1n) ||
    (counts[3] === 1n && graphCounts[2] !== 1n) ||
    (counts[4] === 1n && graphCounts[3] !== 1n)
  ) {
    fail("CORRUPT_STORED_STATE", "colliding Registry id belongs to a partial graph");
  }
  if (counts[1] === 1n && selectAssetByVersion(database, ids.assetVersionId, storedPort) === null) {
    fail("CORRUPT_STORED_STATE", "colliding asset id has no complete immutable parent");
  }
}

function requireSameAdmission(
  admission: AssetAdmission,
  handle: VerifiedAssetHandle,
): void {
  if (
    admission.matchedSubjectKind !== handle.matchedSubjectKind ||
    admission.matchedSubjectIssuer !== handle.matchedSubjectIssuer ||
    admission.matchedSubjectId !== handle.matchedSubjectId ||
    admission.authorizationRevision !== handle.authorizationRevision
  ) {
    fail("FORBIDDEN", "ASSET_PUBLISH authorization changed after prepare");
  }
}

function exactCausalGraph(
  database: DatabaseSync,
  comparison: RegistryVerifiedWriteHandleComparisonV12,
  request: RegistryAuthenticatedRequestContextV12,
  service: RegistryAuthenticatedServiceContextV12,
  publication: CanonicalPublication,
  ids: VerifiedAssetHandle,
  storedPort: RegistryStoredActorFactIntegrityPortV12,
): VerifiedAsset | null {
  const rows = readRows(database, CAUSAL_ASSET_GRAPH_SQL, [ids.operationId], true);
  if (rows.length === 0) return null;
  if (rows.length !== 1) fail("CORRUPT_STORED_STATE", "causal asset graph is not unique");
  const row = rows[0]!;
  const asset = selectAssetByVersion(database, ids.assetVersionId, storedPort);
  if (asset === null) fail("CORRUPT_STORED_STATE", "causal asset graph has no parent");
  const requestBytes = requireRawBytes(row.canonical_request_bytes, "operation canonical request");
  const requestDigest = requireRawBytes(row.canonical_request_digest, "operation request digest");
  const issuedAtMs = requireBigint(row.issued_at_ms, 0n, "operation issue time");
  const expiresAtMs = requireBigint(row.expires_at_ms, 0n, "operation expiry time");
  const committedAtMs = requireBigint(row.committed_at_ms, 0n, "operation commit time");
  const authorizationRevision = requireBigint(
    row.authorization_revision,
    1n,
    "assertion authorization revision",
  );
  const assertionExpiresAtMs = requireBigint(
    row.assertion_expires_at_ms,
    0n,
    "assertion expiry time",
  );
  const assertionCreatedAtMs = requireBigint(
    row.assertion_created_at_ms,
    0n,
    "assertion creation time",
  );
  const auditCreatedAtMs = requireBigint(
    row.audit_created_at_ms,
    0n,
    "audit creation time",
  );
  if (
    row.operation_id !== ids.operationId ||
    row.org_id !== comparison.orgId ||
    row.application_id !== request.applicationId ||
    row.installation_id !== request.installationId ||
    row.auth_session_id !== comparison.authSessionId ||
    row.actor_id !== comparison.actorId ||
    row.authorizing_action !== "ASSET_PUBLISH" ||
    row.fact_kind !== "ASSET" ||
    row.assertion_id !== ids.assertionId ||
    row.audit_event_id !== ids.auditEventId ||
    row.trace_id !== ids.traceId ||
    row.executor_service_principal_id !== service.servicePrincipalId ||
    row.agent_id !== publication.agentId ||
    row.asset_version_id !== ids.assetVersionId ||
    row.asset_kind !== publication.assetKind ||
    row.asset_digest !== publication.canonical.assetDigest ||
    row.asset_fact_assertion_id !== ids.assertionId ||
    issuedAtMs !== comparison.issuedAtMs ||
    expiresAtMs !== comparison.expiresAtMs ||
    committedAtMs < issuedAtMs ||
    committedAtMs >= expiresAtMs ||
    row.assertion_org_id !== request.orgId ||
    row.assertion_application_id !== null ||
    row.assertion_installation_id !== null ||
    row.assertion_auth_session_id !== request.authSessionId ||
    row.assertion_actor_id !== request.actorId ||
    row.assertion_action !== "ASSET_PUBLISH" ||
    row.authorization_plane !== "AGENT_ADMIN" ||
    row.assertion_authorizing_action !== "ASSET_PUBLISH" ||
    row.assertion_agent_id !== publication.agentId ||
    row.assertion_session_id !== null ||
    row.assertion_conversation_id !== null ||
    row.matched_subject_kind !== ids.matchedSubjectKind ||
    row.matched_subject_issuer !== ids.matchedSubjectIssuer ||
    row.matched_subject_id !== ids.matchedSubjectId ||
    authorizationRevision !== ids.authorizationRevision ||
    row.conversation_revision !== null ||
    row.conversation_agent_revision !== null ||
    row.interaction_grant_revision !== null ||
    row.expected_target_revision !== null ||
    row.expected_agent_row_version !== null ||
    row.assertion_trace_id !== ids.traceId ||
    assertionExpiresAtMs !== expiresAtMs ||
    assertionCreatedAtMs !== committedAtMs ||
    row.audit_action !== "ASSET_PUBLISHED" ||
    row.audit_org_id !== request.orgId ||
    row.audit_actor_id !== request.actorId ||
    row.audit_executor_service_principal_id !== service.servicePrincipalId ||
    row.audit_trace_id !== ids.traceId ||
    auditCreatedAtMs !== committedAtMs ||
    row.audit_fact_revision !== null ||
    row.audit_application_id !== null ||
    row.audit_installation_id !== null ||
    row.audit_conversation_id !== null ||
    row.audit_agent_id !== publication.agentId ||
    row.audit_session_id !== null ||
    row.audit_config_version !== null ||
    row.audit_configuration_digest !== null ||
    row.audit_resolved_bundle_digest !== null ||
    row.audit_asset_version_id !== ids.assetVersionId ||
    row.audit_asset_kind !== publication.assetKind ||
    row.audit_asset_digest !== publication.canonical.assetDigest ||
    row.audit_policy_action !== null ||
    row.audit_subject_kind !== null ||
    row.audit_subject_issuer !== null ||
    row.audit_subject_id !== null ||
    row.audit_resulting_status !== null ||
    asset.orgId !== request.orgId ||
    asset.agentId !== publication.agentId ||
    asset.assetVersionId !== ids.assetVersionId ||
    asset.assetKind !== publication.assetKind ||
    asset.assetDigest !== publication.canonical.assetDigest ||
    asset.createdByActorId !== request.actorId ||
    asset.createdByActorAssertionId !== ids.assertionId ||
    asset.createdByServicePrincipalId !== service.servicePrincipalId ||
    asset.createdTraceId !== ids.traceId ||
    asset.createdAtMs !== committedAtMs ||
    !equalBytes(requestBytes, publication.requestCanonicalBytes) ||
    !equalBytes(requestBytes, comparison.requestCanonicalBytes) ||
    !equalBytes(requestDigest, comparison.requestDigest) ||
    !equalBytes(requestDigest, sha256(requestBytes)) ||
    !samePublication(asset, publication)
  ) {
    fail("CORRUPT_STORED_STATE", "causal asset graph differs from the verified handle");
  }
  return asset;
}

function publishedResult(
  kind: "PUBLISHED" | "REPLAYED",
  operationId: string,
  asset: VerifiedAsset,
): RegistryAssetPublishResultV12 {
  return exactRecord<RegistryAssetPublishResultV12>([
    ["kind", kind],
    ["operationId", operationId],
    ["orgId", asset.orgId],
    ["agentId", asset.agentId],
    ["assetVersionId", asset.assetVersionId],
    ["assetKind", asset.assetKind],
    ["assetDigest", asset.assetDigest],
    ["causal", true],
  ]);
}

function contentExistsResult(asset: VerifiedAsset): RegistryAssetPublishResultV12 {
  return exactRecord<RegistryAssetPublishResultV12>([
    ["kind", "CONTENT_EXISTS"],
    ["orgId", asset.orgId],
    ["agentId", asset.agentId],
    ["assetVersionId", asset.assetVersionId],
    ["assetKind", asset.assetKind],
    ["assetDigest", asset.assetDigest],
    ["causal", false],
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
  if (typeof request.expiresAtMs !== "bigint" || request.expiresAtMs < 0n || request.expiresAtMs > INT64_MAX) {
    fail("UNAUTHENTICATED", "request context expiry is invalid");
  }
  requireBoundedText(service.servicePrincipalId, 1, 1_024);
}

export function createRegistryAgentAssetOperationsV12(
  input: RegistryAgentAssetOperationsFactoryInputV12,
): RegistryAgentAssetOperationsV12 {
  const dependencies = captureFactoryInput(input);
  if (
    typeof dependencies.openConfiguredWriterConnection !== "function" ||
    typeof dependencies.openFreshClassifierConnection !== "function" ||
    typeof dependencies.openFreshReopenConnection !== "function"
  ) {
    throw new TypeError("Registry asset connection openers are required");
  }
  const writerBrand = new WeakSet<object>();
  const resolverBrand = new WeakSet<object>();
  const reopenBrand = new WeakSet<object>();
  const lifetimeBrand = new WeakSet<object>();
  let state: AssetOperationsState = "DORMANT";
  let writerDatabase: DatabaseSync | undefined;
  let configuredOpenerConsumed = false;
  let terminalCleanupInProgress = false;
  let terminalCloseSettled = false;
  let terminalCloseFailed = false;
  let terminalCloseFailure: unknown;

  const closeOwnedWriter = (failures: unknown[]): void => {
    const database = writerDatabase;
    writerDatabase = undefined;
    if (database === undefined) return;
    try {
      if (database.isOpen) database.close();
    } catch (error) {
      failures.push(error);
    }
  };

  const finalizeTerminalCleanup = (failures: readonly unknown[]): unknown | undefined => {
    state = "DISCARDED";
    terminalCleanupInProgress = false;
    terminalCloseSettled = true;
    if (failures.length === 0) {
      terminalCloseFailed = false;
      terminalCloseFailure = undefined;
      return undefined;
    }
    terminalCloseFailed = true;
    terminalCloseFailure = failures.length === 1
      ? failures[0]
      : new AggregateError(
        [...failures],
        "Registry asset owned-resource cleanup failed",
      );
    return terminalCloseFailure;
  };

  const discardOwnedWriter = (): unknown | undefined => {
    if (state === "DISCARDED" && terminalCloseSettled) {
      return terminalCloseFailed ? terminalCloseFailure : undefined;
    }
    state = "DISCARDED";
    terminalCleanupInProgress = true;
    const failures: unknown[] = [];
    closeOwnedWriter(failures);
    return finalizeTerminalCleanup(failures);
  };

  const requireActiveWriter = (): DatabaseSync => {
    if (assetRawConnectionAdoptionCritical) {
      fail("UNAVAILABLE", "Registry asset operation is unavailable during connection adoption");
    }
    if (state !== "ACTIVE" || writerDatabase === undefined) {
      fail("UNAVAILABLE", "Registry asset writer is not active");
    }
    if (!writerDatabase.isOpen) {
      discardOwnedWriter();
      fail("UNAVAILABLE", "Registry asset writer is discarded");
    }
    return writerDatabase;
  };

  const rejectUnlessReopenAllowed = (): void => {
    if (assetRawConnectionAdoptionCritical) {
      fail("UNAVAILABLE", "Registry asset reopen is unavailable during connection adoption");
    }
    if (state !== "DORMANT" && state !== "ACTIVE") {
      fail("UNAVAILABLE", "Registry asset reopen is unavailable");
    }
  };

  const discardForFreshCleanupFailure = (
    firstFailure: unknown,
  ): unknown => {
    state = "DISCARDED";
    terminalCleanupInProgress = true;
    const failures = [firstFailure];
    closeOwnedWriter(failures);
    return finalizeTerminalCleanup(failures)!;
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
      fail("UNAUTHENTICATED", "Registry asset provenance was rejected");
    }
    assertCurrentContexts(request, service);
    return OBJECT_FREEZE([request, service]);
  };

  const openClassifier = (sameStackDiscardedCarveOut = false): DatabaseSync => {
    if (
      state !== "ACTIVE" &&
      !(
        sameStackDiscardedCarveOut &&
        state === "DISCARDED"
      )
    ) {
      fail("UNAVAILABLE", "Registry asset classifier is unavailable");
    }
    let raw: unknown = undefined;
    try {
      raw = reserveRawConnection(
        dependencies.openFreshClassifierConnection,
        "classifier",
      );
      const database = requireNodeDatabase(raw, "classifier");
      if (database === writerDatabase) {
        throw new TypeError("Registry asset classifier connection is not fresh");
      }
      return beginFreshSnapshot(database);
    } catch (primaryError) {
      let cleanupError: unknown;
      try {
        if (
          typeof raw === "object" &&
          raw !== null &&
          OBJECT_GET_PROTOTYPE_OF(raw) === DatabaseSync.prototype
        ) {
          closeFresh(raw as DatabaseSync);
        }
      } catch (error) {
        cleanupError = error;
      }
      if (cleanupError !== undefined) {
        if (!sameStackDiscardedCarveOut && state === "ACTIVE") {
          const cachedCleanup = discardForFreshCleanupFailure(cleanupError);
          throw new AggregateError(
            [primaryError, cachedCleanup],
            "Registry asset classifier setup and provider cleanup failed",
          );
        }
        throw new AggregateError(
          [primaryError, cleanupError],
          "Registry asset classifier setup and cleanup failed",
        );
      }
      throw primaryError;
    }
  };

  const openReopen = (): BetterSqlite3.Database => {
    rejectUnlessReopenAllowed();
    const stateAtDispatch = state;
    let raw: unknown = undefined;
    try {
      raw = reserveRawConnection(
        dependencies.openFreshReopenConnection,
        "reopen",
      );
      const database = requireBetterReopenDatabase(raw);
      if (state !== stateAtDispatch) {
        throw new TypeError("Registry asset reopen dispatch changed provider state");
      }
      return beginFreshBetterSnapshot(database);
    } catch (primaryError) {
      let cleanupError: unknown;
      try {
        if (
          typeof raw === "object" &&
          raw !== null &&
          OBJECT_GET_PROTOTYPE_OF(raw) === BetterSqlite3.prototype
        ) {
          closeFreshBetter(raw as BetterSqlite3.Database);
        }
      } catch (error) {
        cleanupError = error;
      }
      if (cleanupError !== undefined) {
        const cachedCleanup = discardForFreshCleanupFailure(cleanupError);
        throw new AggregateError(
          [primaryError, cachedCleanup],
          "Registry asset reopen setup and provider cleanup failed",
        );
      }
      throw primaryError;
    }
  };

  const withBetterReopenSnapshot = <Result>(
    operation: (database: BetterSqlite3.Database) => Result,
  ): Result => {
    const database = openReopen();
    let operationFailed = false;
    let operationFailure: unknown;
    let result: Result | undefined;
    try {
      result = operation(database);
    } catch (error) {
      operationFailed = true;
      operationFailure = error;
    }
    let cleanupFailed = false;
    let cleanupFailure: unknown;
    try {
      closeFreshBetter(database);
    } catch (error) {
      cleanupFailed = true;
      cleanupFailure = error;
    }
    if (cleanupFailed) {
      const cachedCleanup = discardForFreshCleanupFailure(cleanupFailure);
      if (operationFailed) {
        throw new AggregateError(
          [operationFailure, cachedCleanup],
          "Registry asset Better read and provider cleanup failed",
        );
      }
      throw cachedCleanup;
    }
    if (operationFailed) throw operationFailure;
    return result as Result;
  };

  const freshAuthorizationGate = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    publication: CanonicalPublication,
    ids: VerifiedAssetHandle,
    sameStackDiscardedCarveOut = false,
  ): void => {
    const database = openClassifier(sameStackDiscardedCarveOut);
    try {
      const admission = readAdmission(database, request, service, publication.agentId);
      requireSameAdmission(admission, ids);
    } finally {
      closeFresh(database);
    }
  };

  const freshDisclosure = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    publication: CanonicalPublication,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    ids: VerifiedAssetHandle,
    kind: "PUBLISHED" | "REPLAYED",
    sameStackDiscardedCarveOut = false,
  ): RegistryAssetPublishResultV12 => {
    const database = openClassifier(sameStackDiscardedCarveOut);
    try {
      const admission = readAdmission(database, request, service, publication.agentId);
      requireSameAdmission(admission, ids);
      const asset = exactCausalGraph(
        database,
        comparison,
        request,
        service,
        publication,
        ids,
        dependencies.storedActorFactIntegrityPort,
      );
      if (asset === null) fail("CORRUPT_STORED_STATE", "committed asset graph is absent");
      if (occupancy(database, ids).some((count) => count !== 1n)) {
        fail("CORRUPT_STORED_STATE", "committed asset graph has a non-exact id partition");
      }
      return publishedResult(kind, ids.operationId, asset);
    } finally {
      closeFresh(database);
    }
  };

  const freshContentDisclosure = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    publication: CanonicalPublication,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    ids: VerifiedAssetHandle,
    sameStackDiscardedCarveOut = false,
  ): RegistryAssetPublishResultV12 => {
    const database = openClassifier(sameStackDiscardedCarveOut);
    try {
      const admission = readAdmission(database, request, service, publication.agentId);
      requireSameAdmission(admission, ids);
      const counts = occupancy(database, ids);
      if (anyOccupied(counts)) {
        const exact = exactCausalGraph(
          database,
          comparison,
          request,
          service,
          publication,
          ids,
          dependencies.storedActorFactIntegrityPort,
        );
        if (exact !== null) {
          if (counts.some((count) => count !== 1n)) {
            fail("CORRUPT_STORED_STATE", "concurrent exact asset graph has a non-exact id partition");
          }
          return publishedResult("REPLAYED", ids.operationId, exact);
        }
        assertForeignOccupancyComplete(
          database,
          ids,
          counts,
          dependencies.storedActorFactIntegrityPort,
        );
        fail("ID_COLLISION", "asset handle ids became occupied during disclosure");
      }
      const asset = selectAssetByContent(
        database,
        request.orgId,
        publication,
        dependencies.storedActorFactIntegrityPort,
      );
      if (asset === null) fail("CORRUPT_STORED_STATE", "converged asset disappeared");
      if (!samePublication(asset, publication)) {
        fail("CONTENT_DIGEST_COLLISION", "stored content digest names different bytes");
      }
      return contentExistsResult(asset);
    } finally {
      closeFresh(database);
    }
  };

  const classifyAfterClosedTransaction = (
    request: RegistryAuthenticatedRequestContextV12,
    service: RegistryAuthenticatedServiceContextV12,
    publication: CanonicalPublication,
    comparison: RegistryVerifiedWriteHandleComparisonV12,
    ids: VerifiedAssetHandle,
    ambiguousCommit: boolean,
    originalError: unknown,
  ): RegistryAssetPublishResultV12 => {
    let database: DatabaseSync;
    try {
      database = openClassifier(ambiguousCommit);
    } catch (classifierOpenError) {
      if (ambiguousCommit) fail("COMMIT_OUTCOME_UNKNOWN", "asset COMMIT cannot be classified");
      if (isNodeSqliteBusyOrLocked(classifierOpenError)) {
        fail("UNAVAILABLE", "asset classifier is busy");
      }
      throw classifierOpenError;
    }

    let classification:
      | "EXACT_COMMITTED"
      | "FOREIGN_ID_COLLISION"
      | "CONTENT_CONVERGED"
      | "CONTENT_DIGEST_COLLISION"
      | "CLEAN_ABSENT"
      | undefined;
    let classifierError: unknown;
    try {
      const counts = occupancy(database, ids);
      if (anyOccupied(counts)) {
        const exact = exactCausalGraph(
          database,
          comparison,
          request,
          service,
          publication,
          ids,
          dependencies.storedActorFactIntegrityPort,
        );
        if (exact !== null) {
          if (counts.some((count) => count !== 1n)) {
            fail("CORRUPT_STORED_STATE", "exact asset graph has a non-exact id partition");
          }
          classification = "EXACT_COMMITTED";
        } else {
          assertForeignOccupancyComplete(
            database,
            ids,
            counts,
            dependencies.storedActorFactIntegrityPort,
          );
          classification = "FOREIGN_ID_COLLISION";
        }
      } else {
        const converged = selectAssetByContent(
          database,
          request.orgId,
          publication,
          dependencies.storedActorFactIntegrityPort,
        );
        if (converged === null) {
          classification = "CLEAN_ABSENT";
        } else {
          classification = samePublication(converged, publication)
            ? "CONTENT_CONVERGED"
            : "CONTENT_DIGEST_COLLISION";
        }
      }
    } catch (error) {
      classifierError = error;
    }

    let cleanupError: unknown;
    try {
      closeFresh(database);
    } catch (error) {
      cleanupError = error;
    }
    if (cleanupError !== undefined) {
      if (ambiguousCommit) fail("COMMIT_OUTCOME_UNKNOWN", "asset COMMIT classifier cleanup failed");
      if (isNodeSqliteBusyOrLocked(cleanupError)) {
        fail("UNAVAILABLE", "asset classifier cleanup is unavailable");
      }
      throw cleanupError;
    }
    if (classifierError !== undefined) {
      if (classifierError instanceof RegistryWriterErrorV12) throw classifierError;
      if (ambiguousCommit) fail("COMMIT_OUTCOME_UNKNOWN", "asset COMMIT classifier read failed");
      if (isNodeSqliteBusyOrLocked(classifierError)) {
        fail("UNAVAILABLE", "asset classifier read is unavailable");
      }
      throw classifierError;
    }

    switch (classification) {
      case "EXACT_COMMITTED":
        if (!ambiguousCommit) {
          fail("CORRUPT_STORED_STATE", "exact completion followed a proven pre-commit rollback");
        }
        return freshDisclosure(
          request,
          service,
          publication,
          comparison,
          ids,
          "REPLAYED",
          ambiguousCommit,
        );
      case "FOREIGN_ID_COLLISION":
        freshAuthorizationGate(request, service, publication, ids, ambiguousCommit);
        fail("ID_COLLISION", "asset handle ids are occupied by another complete graph");
      case "CONTENT_CONVERGED":
        return freshContentDisclosure(
          request,
          service,
          publication,
          comparison,
          ids,
          ambiguousCommit,
        );
      case "CONTENT_DIGEST_COLLISION":
        freshAuthorizationGate(request, service, publication, ids, ambiguousCommit);
        fail("CONTENT_DIGEST_COLLISION", "stored content digest names different bytes");
      case "CLEAN_ABSENT":
        if (ambiguousCommit) fail("COMMIT_OUTCOME_UNKNOWN", "asset COMMIT has no exact durable graph");
        throw originalError;
      default:
        throw new TypeError("Registry asset classifier produced no closed outcome");
    }
  };

  const prepareToolManifest = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
    publicationInput: RegistryPublishToolManifestInputV12,
  ): RegistryPreparedWriteResultV12 => {
    const database = requireActiveWriter();
    const contexts = acceptContexts(requestValue, serviceValue);
    const request = contexts[0];
    const service = contexts[1];
    const publication = canonicalizeTool(publicationInput);
    const admission = readAdmission(database, request, service, publication.agentId);
    const issuedAtMs = readAuthorityTime(database);
    const expiresAtMs = [
      issuedAtMs + HANDLE_TTL_MS,
      admission.authorityExpiresAtMs,
      request.expiresAtMs,
    ].reduce((left, right) => left < right ? left : right);
    if (expiresAtMs <= issuedAtMs) fail("UNAUTHENTICATED", "asset handle has no live interval");
    const ids = drawIdentifiers(publication.assetKind);
    const identity = factIdentity(request, service, admission, publication, ids.assetVersionId);
    const requestCanonicalBytes = copyBytes(publication.requestCanonicalBytes);
    const issue = exactRecord<RegistryWriteHandleIssueRequestV12>([
      ["action", "ASSET_PUBLISH"],
      ["operationId", ids.operationId],
      ["assertionId", ids.assertionId],
      ["auditEventId", ids.auditEventId],
      ["factKind", "ASSET"],
      ["orgId", request.orgId],
      ["actorId", request.actorId],
      ["authSessionId", request.authSessionId],
      ["applicationId", null],
      ["installationId", null],
      ["conversationId", null],
      ["agentId", publication.agentId],
      ["sessionId", null],
      ["factIdentityCanonicalBytes", copyBytes(identity)],
      ["requestCanonicalBytes", requestCanonicalBytes],
      ["requestDigest", sha256(requestCanonicalBytes)],
      ["traceId", ids.traceId],
      ["issuedAtMs", issuedAtMs],
      ["expiresAtMs", expiresAtMs],
    ]);
    return dependencies.publishToolManifestIssuer.issue(issue);
  };

  const prepareSkillVersion = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
    publicationInput: RegistryPublishSkillVersionInputV12,
  ): RegistryPreparedWriteResultV12 => {
    const database = requireActiveWriter();
    const contexts = acceptContexts(requestValue, serviceValue);
    const request = contexts[0];
    const service = contexts[1];
    const publication = canonicalizeSkill(publicationInput);
    const admission = readAdmission(database, request, service, publication.agentId);
    const issuedAtMs = readAuthorityTime(database);
    const expiresAtMs = [
      issuedAtMs + HANDLE_TTL_MS,
      admission.authorityExpiresAtMs,
      request.expiresAtMs,
    ].reduce((left, right) => left < right ? left : right);
    if (expiresAtMs <= issuedAtMs) fail("UNAUTHENTICATED", "asset handle has no live interval");
    const ids = drawIdentifiers(publication.assetKind);
    const identity = factIdentity(request, service, admission, publication, ids.assetVersionId);
    const requestCanonicalBytes = copyBytes(publication.requestCanonicalBytes);
    const issue = exactRecord<RegistryWriteHandleIssueRequestV12>([
      ["action", "ASSET_PUBLISH"],
      ["operationId", ids.operationId],
      ["assertionId", ids.assertionId],
      ["auditEventId", ids.auditEventId],
      ["factKind", "ASSET"],
      ["orgId", request.orgId],
      ["actorId", request.actorId],
      ["authSessionId", request.authSessionId],
      ["applicationId", null],
      ["installationId", null],
      ["conversationId", null],
      ["agentId", publication.agentId],
      ["sessionId", null],
      ["factIdentityCanonicalBytes", copyBytes(identity)],
      ["requestCanonicalBytes", requestCanonicalBytes],
      ["requestDigest", sha256(requestCanonicalBytes)],
      ["traceId", ids.traceId],
      ["issuedAtMs", issuedAtMs],
      ["expiresAtMs", expiresAtMs],
    ]);
    return dependencies.publishSkillVersionIssuer.issue(issue);
  };

  const commit = (
    requestValue: RegistryAuthenticatedRequestContextV12,
    serviceValue: RegistryAuthenticatedServiceContextV12,
    publicationFactory: () => CanonicalPublication,
    operationHandle: string,
  ): RegistryAssetPublishResultV12 => {
    const database = requireActiveWriter();
    const contexts = acceptContexts(requestValue, serviceValue);
    const request = contexts[0];
    const service = contexts[1];
    const publication = publicationFactory();
    const comparison = dependencies.writeHandleAcceptor.accept(
      operationHandle,
      copyBytes(publication.requestCanonicalBytes),
    );
    dependencies.actorFactIntegrityPort.assertExactActorFact(comparison);
    const ids = verifyComparison(comparison, request, service, publication);

    let beginDispatched = false;
    let beginSucceeded = false;
    let outerOpen = false;
    let savepointOpen = false;
    let candidateStarted = false;
    let commitDispatched = false;
    const discardWriter = (): unknown | undefined => discardOwnedWriter();
    const rollbackSemanticExit = (): void => {
      try {
        database.exec("ROLLBACK");
        if (database.isTransaction) {
          throw new TypeError("Registry asset semantic rollback left a transaction open");
        }
        outerOpen = false;
      } catch (cleanupError) {
        discardWriter();
        if (isNodeSqliteBusyOrLocked(cleanupError)) {
          fail("UNAVAILABLE", "asset semantic rollback is unavailable");
        }
        throw cleanupError;
      }
    };
    try {
      beginDispatched = true;
      database.exec("BEGIN IMMEDIATE");
      if (!database.isTransaction) {
        throw new TypeError("Registry asset BEGIN returned without an open transaction");
      }
      beginSucceeded = true;
      outerOpen = true;
      const admission = readAdmission(database, request, service, publication.agentId);
      requireSameAdmission(admission, ids);
      const counts = occupancy(database, ids);
      if (anyOccupied(counts)) {
        const exact = exactCausalGraph(
          database,
          comparison,
          request,
          service,
          publication,
          ids,
          dependencies.storedActorFactIntegrityPort,
        );
        if (exact !== null) {
          if (counts.some((count) => count !== 1n)) {
            fail("CORRUPT_STORED_STATE", "exact asset graph has a non-exact id partition");
          }
          rollbackSemanticExit();
          return freshDisclosure(request, service, publication, comparison, ids, "REPLAYED");
        }
        assertForeignOccupancyComplete(
          database,
          ids,
          counts,
          dependencies.storedActorFactIntegrityPort,
        );
        rollbackSemanticExit();
        freshAuthorizationGate(request, service, publication, ids);
        fail("ID_COLLISION", "asset handle ids are already occupied");
      }
      if (
        admission.nowMs < comparison.issuedAtMs ||
        admission.nowMs >= comparison.expiresAtMs
      ) {
        rollbackSemanticExit();
        fail("IDEMPOTENCY_EXPIRED", "asset handle is outside its commit interval");
      }
      const existing = selectAssetByContent(
        database,
        request.orgId,
        publication,
        dependencies.storedActorFactIntegrityPort,
      );
      if (existing !== null) {
        rollbackSemanticExit();
        if (!samePublication(existing, publication)) {
          freshAuthorizationGate(request, service, publication, ids);
          fail("CONTENT_DIGEST_COLLISION", "stored content digest names different bytes");
        }
        return freshContentDisclosure(request, service, publication, comparison, ids);
      }

      const insertOperationStatement = bigintStatement(
        database,
        INSERT_ASSET_OPERATION_SQL,
      );
      database.exec("SAVEPOINT fixed_asset_candidate");
      savepointOpen = true;
      candidateStarted = true;
      const operationRow = insertOperationStatement.get(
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
        ids.assetVersionId,
        publication.assetKind,
        publication.canonical.assetDigest,
        ids.assertionId,
      ) as SqlRow | undefined;
      const committedAtMs = requireBigint(
        operationRow?.committed_at_ms,
        0n,
        "asset commit time",
      );
      if (
        committedAtMs < comparison.issuedAtMs ||
        committedAtMs >= comparison.expiresAtMs
      ) {
        fail("CORRUPT_STORED_STATE", "asset operation creation time is outside its handle interval");
      }
      database.prepare(INSERT_ASSET_ASSERTION_SQL).run(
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
        ids.traceId,
        comparison.expiresAtMs,
        committedAtMs,
      );
      database.prepare(INSERT_ASSET_AUDIT_SQL).run(
        ids.auditEventId,
        ids.assertionId,
        ids.operationId,
        request.orgId,
        request.actorId,
        service.servicePrincipalId,
        ids.traceId,
        committedAtMs,
        publication.agentId,
        ids.assetVersionId,
        publication.assetKind,
        publication.canonical.assetDigest,
      );
      if (publication.assetKind === "TOOL_MANIFEST") {
        const canonical = publication.canonical as CanonicalToolManifestV2;
        database.prepare(INSERT_TOOL_CHILD_SQL).run(
          request.orgId,
          publication.agentId,
          ids.assetVersionId,
          publication.assetKind,
          canonical.manifestJson,
        );
      } else {
        const canonical = publication.canonical as CanonicalSkillVersionV2;
        const statement = database.prepare(INSERT_SKILL_CHILD_SQL);
        for (const file of canonical.files) {
          statement.run(
            request.orgId,
            publication.agentId,
            ids.assetVersionId,
            publication.assetKind,
            BigInt(file.fileOrdinal),
            file.filePath,
            BigInt(file.fileMode),
            file.copyContent(),
          );
        }
      }
      database.prepare(INSERT_ASSET_PARENT_SQL).run(
        request.orgId,
        publication.agentId,
        ids.assetVersionId,
        publication.assetKind,
        publication.canonical.assetDigest,
        BigInt(publication.canonical.fileCount),
        BigInt(publication.canonical.byteSize),
        request.actorId,
        ids.assertionId,
        service.servicePrincipalId,
        ids.traceId,
        committedAtMs,
      );
      database.exec("RELEASE SAVEPOINT fixed_asset_candidate");
      savepointOpen = false;
      commitDispatched = true;
      database.exec("COMMIT");
      if (database.isTransaction) {
        throw new TypeError("Registry asset COMMIT returned with an open transaction");
      }
      outerOpen = false;
    } catch (error) {
      if (!commitDispatched) {
        if (beginDispatched && !beginSucceeded) {
          const transactionOpen = database.isOpen && database.isTransaction;
          if (isNodeSqliteBusyOrLocked(error)) {
            if (transactionOpen) discardWriter();
            fail("UNAVAILABLE", "asset writer could not acquire its transaction");
          }
          discardWriter();
          throw error;
        }
        if (state === "DISCARDED") throw error;
        const cleanupErrors: unknown[] = [];
        if (savepointOpen) {
          try {
            database.exec("ROLLBACK TO SAVEPOINT fixed_asset_candidate");
          } catch (cleanupError) {
            cleanupErrors.push(cleanupError);
          }
          try {
            database.exec("RELEASE SAVEPOINT fixed_asset_candidate");
          } catch (cleanupError) {
            cleanupErrors.push(cleanupError);
          }
          savepointOpen = false;
        }
        if (outerOpen || database.isTransaction) {
          try {
            database.exec("ROLLBACK");
          } catch (cleanupError) {
            cleanupErrors.push(cleanupError);
          }
          outerOpen = false;
        }
        if (database.isTransaction) {
          cleanupErrors.push(new TypeError("Registry asset rollback left a transaction open"));
        }
        if (cleanupErrors.length !== 0) {
          discardWriter();
          throw new AggregateError(
            [error, ...cleanupErrors],
            "asset publication and transaction cleanup both failed",
          );
        }
        if (!candidateStarted) throw error;
        return classifyAfterClosedTransaction(
          request,
          service,
          publication,
          comparison,
          ids,
          false,
          error,
        );
      }
      const knownForeignKeyRejection =
        isNodeSqliteForeignKeyRejection(error) &&
        database.isTransaction;
      if (knownForeignKeyRejection) {
        try {
          database.exec("ROLLBACK");
          outerOpen = false;
          if (database.isTransaction) {
            throw new TypeError("Registry asset rejected COMMIT rollback left a transaction open");
          }
        } catch (rollbackError) {
          discardWriter();
          throw new AggregateError(
            [error, rollbackError],
            "asset rejected COMMIT and rollback both failed",
          );
        }
        return classifyAfterClosedTransaction(
          request,
          service,
          publication,
          comparison,
          ids,
          false,
          error,
        );
      }
      const writerCleanupFailure = discardWriter();
      let classificationFailed = false;
      let classificationFailure: unknown;
      let classificationResult: RegistryAssetPublishResultV12 | undefined;
      try {
        classificationResult = classifyAfterClosedTransaction(
          request,
          service,
          publication,
          comparison,
          ids,
          true,
          error,
        );
      } catch (classifierError) {
        classificationFailed = true;
        classificationFailure = classifierError;
      }
      if (classificationFailed) {
        if (writerCleanupFailure !== undefined) {
          throw new AggregateError(
            [classificationFailure, writerCleanupFailure],
            "asset COMMIT classification and writer cleanup both failed",
          );
        }
        throw classificationFailure;
      }
      if (writerCleanupFailure !== undefined) throw writerCleanupFailure;
      return classificationResult!;
    }
    return freshDisclosure(request, service, publication, comparison, ids, "PUBLISHED");
  };

  const writer = OBJECT_CREATE(null) as RegistryAgentAssetWriterV12;
  OBJECT_DEFINE_PROPERTY(writer, "preparePublishToolManifestV2", {
    enumerable: true,
    value: function preparePublishToolManifestV2(
      this: RegistryAgentAssetWriterV12,
      request: RegistryAuthenticatedRequestContextV12,
      service: RegistryAuthenticatedServiceContextV12,
      publicationInput: RegistryPublishToolManifestInputV12,
    ): RegistryPreparedWriteResultV12 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset writer receiver");
      }
      return prepareToolManifest(request, service, publicationInput);
    },
  });
  OBJECT_DEFINE_PROPERTY(writer, "commitPublishToolManifestV2", {
    enumerable: true,
    value: function commitPublishToolManifestV2(
      this: RegistryAgentAssetWriterV12,
      request: RegistryAuthenticatedRequestContextV12,
      service: RegistryAuthenticatedServiceContextV12,
      publicationInput: RegistryPublishToolManifestInputV12,
      operationHandle: string,
    ): RegistryAssetPublishResultV12 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset writer receiver");
      }
      return commit(request, service, () => canonicalizeTool(publicationInput), operationHandle);
    },
  });
  OBJECT_DEFINE_PROPERTY(writer, "preparePublishSkillVersionV2", {
    enumerable: true,
    value: function preparePublishSkillVersionV2(
      this: RegistryAgentAssetWriterV12,
      request: RegistryAuthenticatedRequestContextV12,
      service: RegistryAuthenticatedServiceContextV12,
      publicationInput: RegistryPublishSkillVersionInputV12,
    ): RegistryPreparedWriteResultV12 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset writer receiver");
      }
      return prepareSkillVersion(request, service, publicationInput);
    },
  });
  OBJECT_DEFINE_PROPERTY(writer, "commitPublishSkillVersionV2", {
    enumerable: true,
    value: function commitPublishSkillVersionV2(
      this: RegistryAgentAssetWriterV12,
      request: RegistryAuthenticatedRequestContextV12,
      service: RegistryAuthenticatedServiceContextV12,
      publicationInput: RegistryPublishSkillVersionInputV12,
      operationHandle: string,
    ): RegistryAssetPublishResultV12 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, writerBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset writer receiver");
      }
      return commit(request, service, () => canonicalizeSkill(publicationInput), operationHandle);
    },
  });
  REFLECT_APPLY(WEAK_SET_ADD, writerBrand, [writer as object]);
  OBJECT_FREEZE(writer);

  const resolver = OBJECT_CREATE(null) as RegistryAgentAssetResolverPortV12;
  const resolve = (
    orgValue: string,
    agentValue: string,
    versionValue: string,
    expectedKind: AssetKind,
  ): CanonicalAsset => {
    if (assetRawConnectionAdoptionCritical) {
      fail("UNAVAILABLE", "Registry asset resolver is unavailable during connection adoption");
    }
    const dormantReopen = state === "DORMANT";
    if (!dormantReopen && state !== "ACTIVE") {
      fail("UNAVAILABLE", "Registry asset resolver is unavailable");
    }
    if (!dormantReopen) requireActiveWriter();
    const orgId = requireBoundedText(orgValue, 1, 1_024);
    const agentId = requirePlatformId(agentValue, "agt_");
    const assetVersionId = requirePlatformId(
      versionValue,
      expectedKind === "TOOL_MANIFEST" ? "tmv_" : "skv_",
    );
    const resolveOn = (database: AssetReadDatabase): CanonicalAsset => {
      const asset = selectAssetByVersion(
        database,
        assetVersionId,
        dependencies.storedActorFactIntegrityPort,
      );
      if (asset === null || asset.orgId !== orgId || asset.agentId !== agentId) {
        fail("NOT_FOUND", "asset reference is not present in the requested Agent scope");
      }
      if (asset.assetKind !== expectedKind) {
        fail("CORRUPT_STORED_STATE", "asset id prefix and stored kind disagree");
      }
      return asset.canonical;
    };
    if (dormantReopen) {
      return withBetterReopenSnapshot(resolveOn);
    }
    const database = openClassifier();
    try {
      return resolveOn(database);
    } finally {
      closeFresh(database);
    }
  };
  OBJECT_DEFINE_PROPERTY(resolver, "resolveToolManifestReference", {
    enumerable: true,
    value: function resolveToolManifestReference(
      this: RegistryAgentAssetResolverPortV12,
      orgId: string,
      agentId: string,
      assetVersionId: string,
    ): CanonicalToolManifestV2 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, resolverBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset resolver receiver");
      }
      return resolve(orgId, agentId, assetVersionId, "TOOL_MANIFEST") as CanonicalToolManifestV2;
    },
  });
  OBJECT_DEFINE_PROPERTY(resolver, "resolveSkillVersionReference", {
    enumerable: true,
    value: function resolveSkillVersionReference(
      this: RegistryAgentAssetResolverPortV12,
      orgId: string,
      agentId: string,
      assetVersionId: string,
    ): CanonicalSkillVersionV2 {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, resolverBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset resolver receiver");
      }
      return resolve(orgId, agentId, assetVersionId, "SKILL") as CanonicalSkillVersionV2;
    },
  });
  REFLECT_APPLY(WEAK_SET_ADD, resolverBrand, [resolver as object]);
  OBJECT_FREEZE(resolver);

  const reopen = OBJECT_CREATE(null) as RegistryAgentAssetReopenPortV12;
  OBJECT_DEFINE_PROPERTY(reopen, "assertAllAssetPublicationsExact", {
    enumerable: true,
    value: function assertAllAssetPublicationsExact(
      this: RegistryAgentAssetReopenPortV12,
    ): void {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, reopenBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset reopen receiver");
      }
      const database = openReopen();
      let invocationFailed = false;
      let invocationFailure: unknown;
      try {
        const parentIterator = iterateBetterRows(database, SCAN_ALL_ASSET_PARENTS_SQL, true);
        const toolIterator = iterateBetterRows(database, SCAN_ALL_TOOL_CHILDREN_SQL, false);
        const skillIterator = iterateBetterRows(database, SCAN_ALL_SKILL_CHILDREN_SQL, true);
        try {
          let parentStep = parentIterator.next();
          let toolStep = toolIterator.next();
          let skillStep = skillIterator.next();
          while (!parentStep.done) {
            const parent = parseParent(parentStep.value);
            let canonical: CanonicalAsset;
            let innerMessage: Uint8Array;
            try {
              if (parent.assetKind === "TOOL_MANIFEST") {
                if (parent.fileCount !== 1n || parent.byteSize > 1_048_576n || toolStep.done) {
                  fail("CORRUPT_STORED_STATE", "Tool reopen aggregate or child cardinality is invalid");
                }
                const child = toolStep.value;
                const childOrgId = storedText(child, "org_id");
                requireStoredBoundedText(childOrgId, 1, 1_024, "Tool child org_id");
                if (
                  childOrgId !== parent.orgId ||
                  storedPlatformId(child, "agent_id", "agt_") !== parent.agentId ||
                  storedPlatformId(child, "asset_version_id", "tmv_") !== parent.assetVersionId ||
                  storedText(child, "asset_kind") !== "TOOL_MANIFEST"
                ) {
                  fail("CORRUPT_STORED_STATE", "Tool all-scope child stream is not parent-exact");
                }
                const manifestJsonBytes = storedTextBytes(child, "manifest_json");
                canonical = parseStoredToolManifestV2({
                  manifestJsonBytes,
                  expectedDigest: parent.assetDigest,
                  expectedByteSize: Number(parent.byteSize),
                });
                innerMessage = toolMessage(canonical);
                toolStep = toolIterator.next();
              } else {
                if (parent.fileCount > 1_024n || parent.byteSize > 16_777_216n) {
                  fail("CORRUPT_STORED_STATE", "Skill reopen aggregate is invalid");
                }
                const files: RegistryStoredSkillFileV2[] = [];
                for (let index = 0; index < Number(parent.fileCount); index += 1) {
                  if (skillStep.done) {
                    fail("CORRUPT_STORED_STATE", "Skill all-scope child stream ended early");
                  }
                  const child = skillStep.value;
                  const childOrgId = storedText(child, "org_id");
                  requireStoredBoundedText(childOrgId, 1, 1_024, "Skill child org_id");
                  const ordinal = storedInteger(child, "file_ordinal");
                  const mode = storedInteger(child, "file_mode");
                  if (
                    childOrgId !== parent.orgId ||
                    storedPlatformId(child, "agent_id", "agt_") !== parent.agentId ||
                    storedPlatformId(child, "asset_version_id", "skv_") !== parent.assetVersionId ||
                    storedText(child, "asset_kind") !== "SKILL" ||
                    ordinal !== BigInt(index) ||
                    (mode !== 0o444n && mode !== 0o555n)
                  ) {
                    fail("CORRUPT_STORED_STATE", "Skill all-scope child stream is not parent-exact");
                  }
                  files.push(OBJECT_FREEZE({
                    fileOrdinal: index,
                    filePathBytes: storedTextBytes(child, "file_path"),
                    fileMode: Number(mode),
                    fileContent: storedBlob(child, "file_content"),
                  }));
                  skillStep = skillIterator.next();
                }
                canonical = parseStoredSkillVersionV2({
                  files: OBJECT_FREEZE(files),
                  expectedDigest: parent.assetDigest,
                  expectedFileCount: Number(parent.fileCount),
                  expectedByteSize: Number(parent.byteSize),
                });
                innerMessage = skillMessage(canonical);
              }
            } catch (error) {
              if (error instanceof RegistryAgentAssetV2Error) {
                fail("CORRUPT_STORED_STATE", "reopened asset content is not canonical");
              }
              throw error;
            }
            finishVerifiedAsset(
              parent,
              canonical,
              innerMessage,
              dependencies.storedActorFactIntegrityPort,
            );
            parentStep = parentIterator.next();
          }
          if (!toolStep.done || !skillStep.done) {
            fail("CORRUPT_STORED_STATE", "asset reopen child streams contain an orphan or duplicate");
          }
        } finally {
          parentIterator.return?.();
          toolIterator.return?.();
          skillIterator.return?.();
        }
      } catch (error) {
        invocationFailed = true;
        invocationFailure = error;
      }
      let cleanupFailed = false;
      let cleanupFailure: unknown;
      try {
        closeFreshBetter(database);
      } catch (error) {
        cleanupFailed = true;
        cleanupFailure = error;
      }
      if (cleanupFailed) {
        const cachedCleanup = discardForFreshCleanupFailure(cleanupFailure);
        if (invocationFailed) {
          throw new AggregateError(
            [invocationFailure, cachedCleanup],
            "Registry asset reopen verification and provider cleanup failed",
          );
        }
        throw cachedCleanup;
      }
      if (invocationFailed) throw invocationFailure;
    },
  });
  REFLECT_APPLY(WEAK_SET_ADD, reopenBrand, [reopen as object]);
  OBJECT_FREEZE(reopen);

  const lifetime = OBJECT_CREATE(null) as RegistryAgentAssetOperationsLifetimeV12;
  OBJECT_DEFINE_PROPERTY(lifetime, "activateConfiguredWriter", {
    enumerable: true,
    value: function activateConfiguredWriter(
      this: RegistryAgentAssetOperationsLifetimeV12,
    ): void {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, lifetimeBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset operations lifetime receiver");
      }
      if (state !== "DORMANT" || configuredOpenerConsumed) {
        throw new TypeError("Registry asset configured writer cannot be activated");
      }
      state = "ACTIVATING";
      configuredOpenerConsumed = true;
      let raw: unknown = undefined;
      try {
        raw = reserveRawConnection(
          dependencies.openConfiguredWriterConnection,
          "writer",
        );
        if (
          typeof raw === "object" &&
          raw !== null &&
          OBJECT_GET_PROTOTYPE_OF(raw) === DatabaseSync.prototype
        ) {
          writerDatabase = raw as DatabaseSync;
        }
        const database = requireNodeDatabase(raw, "writer");
        if (state !== "ACTIVATING" || database !== writerDatabase) {
          throw new TypeError("Registry asset writer activation was reentered");
        }
        state = "ACTIVE";
      } catch (primaryError) {
        state = "DISCARDED";
        terminalCleanupInProgress = true;
        const cleanupFailures: unknown[] = [];
        closeOwnedWriter(cleanupFailures);
        const cleanupFailure = finalizeTerminalCleanup(cleanupFailures);
        if (cleanupFailure !== undefined) {
          throw new AggregateError(
            [primaryError, cleanupFailure],
            "Registry asset writer activation and cleanup failed",
          );
        }
        throw primaryError;
      }
    },
  });
  OBJECT_DEFINE_PROPERTY(lifetime, "close", {
    enumerable: true,
    value: function close(
      this: RegistryAgentAssetOperationsLifetimeV12,
    ): void {
      if (!(REFLECT_APPLY(WEAK_SET_HAS, lifetimeBrand, [this as object]) as boolean)) {
        throw new TypeError("invalid Registry asset operations lifetime receiver");
      }
      if (assetRawConnectionAdoptionCritical) {
        throw new TypeError("Registry asset operations cannot close during connection adoption");
      }
      if (state === "DISCARDED") {
        if (terminalCleanupInProgress || !terminalCloseSettled) {
          throw new TypeError("Registry asset operations cleanup is already in progress");
        }
        if (terminalCloseFailed) throw terminalCloseFailure;
        return;
      }
      if (state === "ACTIVATING" || state === "CLOSING") {
        throw new TypeError("Registry asset operations lifecycle call is reentrant");
      }
      state = "CLOSING";
      terminalCleanupInProgress = true;
      const failures: unknown[] = [];
      closeOwnedWriter(failures);
      const failure = finalizeTerminalCleanup(failures);
      if (failure !== undefined) throw failure;
    },
  });
  REFLECT_APPLY(WEAK_SET_ADD, lifetimeBrand, [lifetime as object]);
  OBJECT_FREEZE(lifetime);

  return exactRecord<RegistryAgentAssetOperationsV12>([
    ["writer", writer],
    ["resolver", resolver],
    ["reopen", reopen],
    ["lifetime", lifetime],
  ]);
}
