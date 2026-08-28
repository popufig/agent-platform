/**
 * Product control-plane registry for the single-node Internal Alpha.
 *
 * This module owns stable Agent and Session identity, immutable Agent configuration
 * versions, the published configuration pointer, and append-only audit attribution.
 * Web operations accept only bearer credentials and module-verified interaction
 * contexts, then re-evaluate current policy in the same transaction as each fact.
 * Administration is a separate secret-bound, organization-scoped process surface;
 * OperationAttribution alone never grants that authority.
 */
import * as crypto from "node:crypto";
import * as nodePath from "node:path";
import type { DatabaseSync } from "node:sqlite";
import { parseDocument, visit } from "yaml";
import { validateToolManifest, type ToolManifest } from "../manifest-tools.ts";
import { assertNoTemporaryAuthorityObjects } from "../sqlite-schema-sql.ts";
import {
  SqliteControlPlaneError,
  PLATFORM_REGISTRY_COMPONENT_VERSION,
  assertPlatformSessionExecutionSchema,
  createPlatformSessionExecutionSchema,
  isSqliteUnavailable,
  openControlPlaneWriterDatabase,
  sqliteNow,
} from "./sqlite-control-plane.ts";
import {
  WEB_IDENTITY_HARD_MAX_TTL_MS,
  WebIdentityVerificationError,
  type VerifiedWebIdentityAcceptor,
  type VerifiedWebIdentity,
} from "./verified-web-identity.ts";
import {
  WebInteractionVerificationError,
  type VerifiedWebInteractionAcceptor,
  type VerifiedWebInteractionContext,
} from "./verified-web-interaction.ts";
import {
  AgentConfigurationValidationError,
  validateAgentConfigurationV1,
  type AgentConfigurationV1,
  type SkillVersionId,
  type ToolManifestVersionId,
} from "./agent-config-v1.ts";

const MAX_IDENTITY_BYTES = 1_024;
const MAX_DISPLAY_NAME_BYTES = 256;
const MAX_SESSION_TITLE_BYTES = 512;
const MAX_CONFIGURATION_BYTES = 1024 * 1024;
const AGENT_CONFIGURATION_SCHEMA_VERSION = 1;
const PLATFORM_REGISTRY_SCHEMA_VERSION = PLATFORM_REGISTRY_COMPONENT_VERSION;
const MAX_JSON_DEPTH = 64;
const MAX_JSON_NODES = 100_000;
const MAX_SKILL_FILES = 1_024;
const MAX_SKILL_FILE_BYTES = 1 * 1_024 * 1_024;
const MAX_SKILL_TOTAL_BYTES = 16 * 1_024 * 1_024;
const MAX_SKILL_PATH_BYTES = 1_024;
const MAX_SKILL_PATH_COMPONENTS = 32;
const MAX_SKILL_DIRECTORIES = 2_048;
const MAX_TOOL_MANIFEST_BYTES = 1 * 1_024 * 1_024;
const MAX_RESOLVED_CONFIGURATION_BYTES = 64 * 1_024 * 1_024;
const MAX_RESOLVED_SKILL_FILES = 4_096;
const MAX_RESOLVED_SKILL_DIRECTORIES = 8_192;

/** Shared publication limits used by trusted source-capture adapters for bounded preflight reads. */
export const AGENT_ASSET_LIMITS = Object.freeze({
  skillFiles: MAX_SKILL_FILES,
  skillFileBytes: MAX_SKILL_FILE_BYTES,
  skillTotalBytes: MAX_SKILL_TOTAL_BYTES,
  skillPathBytes: MAX_SKILL_PATH_BYTES,
  skillPathComponents: MAX_SKILL_PATH_COMPONENTS,
  skillDirectories: MAX_SKILL_DIRECTORIES,
  toolManifestBytes: MAX_TOOL_MANIFEST_BYTES,
  resolvedConfigurationBytes: MAX_RESOLVED_CONFIGURATION_BYTES,
  resolvedSkillFiles: MAX_RESOLVED_SKILL_FILES,
  resolvedSkillDirectories: MAX_RESOLVED_SKILL_DIRECTORIES,
});

const PLATFORM_ID_PATTERN = {
  agent: /^agt_[A-Za-z0-9_-]{22}$/,
  session: /^ses_[A-Za-z0-9_-]{22}$/,
  audit: /^aud_[A-Za-z0-9_-]{22}$/,
  actor: /^act_[A-Za-z0-9_-]{22}$/,
  authSession: /^was_[A-Za-z0-9_-]{22}$/,
  assertion: /^asn_[A-Za-z0-9_-]{22}$/,
  administrationAudit: /^paa_[A-Za-z0-9_-]{22}$/,
  trace: /^trc_[A-Za-z0-9_-]{22}$/,
  toolManifestVersion: /^tmv_[A-Za-z0-9_-]{22}$/,
  skillVersion: /^skv_[A-Za-z0-9_-]{22}$/,
} as const;

const WEB_AUTH_TOKEN_PATTERN = /^wat_[A-Za-z0-9_-]{43}$/;
const CONTROL_PLANE_FACADE_PROOF = Symbol("agent-platform-control-plane-facade");

const REGISTRY_SCHEMA_OBJECTS = Object.freeze([
  ["table", "platform_schema_migrations"],
  ["table", "platform_registry_settings"],
  ["trigger", "platform_registry_settings_no_update"],
  ["trigger", "platform_registry_settings_no_replace"],
  ["trigger", "platform_registry_settings_no_delete"],
  ["table", "platform_agents"],
  ["table", "platform_agent_config_versions"],
  ["trigger", "platform_config_versions_no_update"],
  ["trigger", "platform_config_versions_no_replace"],
  ["trigger", "platform_config_versions_no_delete"],
  ["table", "platform_agent_asset_versions"],
  ["index", "platform_agent_asset_versions_content_identity"],
  ["trigger", "platform_agent_asset_versions_no_update"],
  ["trigger", "platform_agent_asset_versions_no_replace"],
  ["trigger", "platform_agent_asset_versions_no_delete"],
  ["table", "platform_tool_manifest_version_content"],
  ["trigger", "platform_tool_manifest_content_no_update"],
  ["trigger", "platform_tool_manifest_content_no_replace"],
  ["trigger", "platform_tool_manifest_content_no_delete"],
  ["table", "platform_skill_version_files"],
  ["trigger", "platform_skill_version_files_no_update"],
  ["trigger", "platform_skill_version_files_no_replace"],
  ["trigger", "platform_skill_version_files_no_delete"],
  ["table", "platform_agent_config_asset_refs"],
  ["trigger", "platform_agent_config_asset_refs_no_update"],
  ["trigger", "platform_agent_config_asset_refs_no_replace"],
  ["trigger", "platform_agent_config_asset_refs_no_delete"],
  ["table", "platform_sessions"],
  ["table", "platform_audit_events"],
  ["trigger", "platform_audit_no_update"],
  ["trigger", "platform_audit_no_replace"],
  ["trigger", "platform_audit_no_delete"],
  ["table", "platform_actor_identities"],
  ["trigger", "platform_actor_identities_revoke_only"],
  ["trigger", "platform_actor_identities_no_replace"],
  ["trigger", "platform_actor_identities_no_delete"],
  ["table", "web_auth_sessions"],
  ["trigger", "web_auth_sessions_revoke_only"],
  ["trigger", "web_auth_sessions_no_replace"],
  ["trigger", "web_auth_sessions_no_delete"],
  ["table", "web_auth_session_subjects"],
  ["trigger", "web_auth_session_subjects_no_update"],
  ["trigger", "web_auth_session_subjects_no_replace"],
  ["trigger", "web_auth_session_subjects_no_delete"],
  ["table", "web_conversations"],
  ["table", "web_conversation_agents"],
  ["table", "web_session_bindings"],
  ["index", "web_session_bindings_conversation_list"],
  ["trigger", "web_session_bindings_no_update"],
  ["trigger", "web_session_bindings_no_replace"],
  ["trigger", "web_session_bindings_no_delete"],
  ["table", "web_interaction_action_grants"],
  ["table", "platform_org_admin_action_grants"],
  ["table", "platform_agent_admin_action_grants"],
  ["table", "platform_actor_assertions"],
  ["trigger", "platform_actor_assertions_no_update"],
  ["trigger", "platform_actor_assertions_no_replace"],
  ["trigger", "platform_actor_assertions_no_delete"],
  ["trigger", "platform_actor_assertions_web_session_binding_scope"],
  ["trigger", "platform_agents_assertion_scope"],
  ["trigger", "platform_agents_no_replace"],
  ["trigger", "platform_agents_no_delete"],
  ["trigger", "platform_config_versions_assertion_scope"],
  ["trigger", "web_session_bindings_creation_assertion_scope"],
  ["trigger", "platform_sessions_create_assertion_scope"],
  ["trigger", "platform_sessions_archive_shape"],
  ["trigger", "platform_sessions_archive_assertion_scope"],
  ["trigger", "platform_sessions_no_replace"],
  ["trigger", "platform_sessions_no_delete"],
  ["trigger", "platform_audit_assertion_scope"],
  ["table", "platform_administration_audit_events"],
  ["trigger", "platform_administration_audit_no_update"],
  ["trigger", "platform_administration_audit_no_replace"],
  ["trigger", "platform_administration_audit_no_delete"],
] as const);

const REGISTRY_OWNED_TABLE_NAMES: ReadonlySet<string> = new Set(
  REGISTRY_SCHEMA_OBJECTS
    .filter(([type]) => type === "table")
    .map(([, name]) => name),
);
const REGISTRY_OWNED_AUXILIARY_OBJECTS: ReadonlySet<string> = new Set(
  REGISTRY_SCHEMA_OBJECTS
    .filter(([type]) => type === "trigger" || type === "index")
    .map(([type, name]) => `${type}\0${name}`),
);

type PlatformIdKind = keyof typeof PLATFORM_ID_PATTERN;
type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

interface CurrentWebAuthSession {
  readonly orgId: string;
  readonly authSessionId: WebAuthSessionId;
  readonly actorId: ActorId;
  readonly issuer: string;
  readonly expiresAtMs: number;
  readonly subjects: readonly Required<EntitlementSubject>[];
}

interface MatchedGrant extends Required<EntitlementSubject> {
  readonly rowVersion: number;
}

type AuthorizedAttribution = OperationAttribution & {
  readonly actorAssertionId: ActorAssertionId;
};

type ActorAssertionInput =
  | {
      readonly action: AgentAdministrationAction;
      readonly applicationId: null;
      readonly conversationId: null;
      readonly agentId: AgentId;
      readonly sessionId: null;
      readonly conversationRowVersion: null;
      readonly allowlistRowVersion: null;
      readonly grant: MatchedGrant;
    }
  | {
      readonly action: InteractionAction;
      readonly applicationId: string;
      readonly conversationId: string;
      readonly agentId: AgentId;
      readonly sessionId: SessionId | null;
      readonly conversationRowVersion: number;
      readonly allowlistRowVersion: number;
      readonly grant: MatchedGrant;
    };

declare const agentIdBrand: unique symbol;
declare const sessionIdBrand: unique symbol;
declare const auditEventIdBrand: unique symbol;
declare const actorIdBrand: unique symbol;
declare const webAuthSessionIdBrand: unique symbol;
declare const actorAssertionIdBrand: unique symbol;
declare const traceIdBrand: unique symbol;

export type AgentId = string & { readonly [agentIdBrand]: "AgentId" };
export type SessionId = string & { readonly [sessionIdBrand]: "SessionId" };
export type AuditEventId = string & { readonly [auditEventIdBrand]: "AuditEventId" };
export type ActorId = string & { readonly [actorIdBrand]: "ActorId" };
export type WebAuthSessionId = string & { readonly [webAuthSessionIdBrand]: "WebAuthSessionId" };
export type ActorAssertionId = string & { readonly [actorAssertionIdBrand]: "ActorAssertionId" };
export type TraceId = string & { readonly [traceIdBrand]: "TraceId" };

interface PlatformIdByKind {
  readonly agent: AgentId;
  readonly session: SessionId;
  readonly audit: AuditEventId;
  readonly actor: ActorId;
  readonly authSession: WebAuthSessionId;
  readonly assertion: ActorAssertionId;
  readonly administrationAudit: string;
  readonly trace: TraceId;
  readonly toolManifestVersion: ToolManifestVersionId;
  readonly skillVersion: SkillVersionId;
}

export type JsonPrimitive = null | boolean | number | string;
export type JsonValue = JsonPrimitive | readonly JsonValue[] | { readonly [key: string]: JsonValue };

export type RegistryErrorCode =
  | "INVALID_ARGUMENT"
  | "INSECURE_STATE_PATH"
  | "UNAVAILABLE"
  | "NOT_FOUND"
  | "AGENT_ARCHIVED"
  | "AGENT_NOT_PUBLISHED"
  | "SESSION_BUSY"
  | "REVISION_CONFLICT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "ID_COLLISION"
  | "ADMINISTRATION_AUTHORITY_REQUIRED"
  | "IDENTITY_KEY_MISMATCH"
  | "UNSUPPORTED_SCHEMA";

export class RegistryError extends Error {
  constructor(
    readonly code: RegistryErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "RegistryError";
  }
}

/**
 * Attribution supplied by a trusted authorization layer.
 *
 * A raw HTTP body must never be converted directly into this value. Stage 2's
 * interaction/admin authorizer will produce it from verified identity and policy.
 */
export interface OperationAttribution {
  readonly orgId: string;
  readonly actorId: string;
  readonly traceId: string;
  readonly actorAssertionId?: ActorAssertionId;
}

export type InteractionAction =
  | "AGENT_SELECT"
  | "SESSION_CREATE"
  | "SESSION_LIST"
  | "SESSION_OPEN"
  | "SESSION_MESSAGE"
  | "SESSION_UPLOAD"
  | "SESSION_DOWNLOAD"
  | "SESSION_STATUS"
  | "SESSION_RESUME"
  | "SESSION_ABORT"
  | "SESSION_ARCHIVE"
  | "SESSION_RESTORE";

type SessionAuthorizationAction =
  | "SESSION_OPEN"
  | "SESSION_MESSAGE"
  | "SESSION_UPLOAD"
  | "SESSION_DOWNLOAD"
  | "SESSION_STATUS"
  | "SESSION_RESUME"
  | "SESSION_ABORT"
  | "SESSION_RESTORE";

export type AgentAdministrationAction = "AGENT_CREATE" | "CONFIG_PUBLISH" | "CONFIG_ROLLBACK";
export type EntitlementSubjectKind = "ACTOR" | "GROUP" | "ROLE";

export interface EntitlementSubject {
  readonly kind: EntitlementSubjectKind;
  readonly id: string;
  readonly issuer?: string;
}

export interface ActorIdentityRecord {
  readonly orgId: string;
  readonly actorId: ActorId;
  readonly issuer: string;
  readonly providerSubjectDigest: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly createdAtMs: number;
}

export interface WebAuthCredential {
  readonly token: string;
}

export interface IssuedWebAuthSession {
  readonly authSessionId: WebAuthSessionId;
  readonly credential: WebAuthCredential;
  readonly actorId: ActorId;
  readonly expiresAtMs: number;
}

export interface AuthorizedOperationResult<Value> {
  readonly value: Value;
  readonly actorAssertionId: ActorAssertionId;
  readonly traceId: TraceId;
}

export interface PolicyRevision {
  readonly rowVersion: number;
}

export type PolicyStatus = "ACTIVE" | "REVOKED";
export type PolicySubjectRecord =
  | Readonly<{ readonly kind: "ACTOR"; readonly id: ActorId }>
  | Readonly<{ readonly kind: "GROUP" | "ROLE"; readonly issuer: string; readonly id: string }>;

interface PolicyRecordMetadata {
  readonly orgId: string;
  readonly status: PolicyStatus;
  readonly rowVersion: number;
  readonly updatedByServiceId: string;
  readonly updatedTraceId: string;
  readonly createdAtMs: number;
  readonly updatedAtMs: number;
}

export interface WebConversationPolicyRecord extends PolicyRecordMetadata {
  readonly applicationId: string;
  readonly conversationId: string;
}

export interface ConversationAgentAllowlistRecord extends PolicyRecordMetadata {
  readonly applicationId: string;
  readonly conversationId: string;
  readonly agentId: AgentId;
}

export interface InteractionActionGrantRecord extends PolicyRecordMetadata {
  readonly applicationId: string;
  readonly conversationId: string;
  readonly agentId: AgentId;
  readonly action: InteractionAction;
  readonly subject: PolicySubjectRecord;
}

export interface OrganizationAgentCreateGrantRecord extends PolicyRecordMetadata {
  readonly action: "AGENT_CREATE";
  readonly subject: PolicySubjectRecord;
}

export interface AgentAdministrationGrantRecord extends PolicyRecordMetadata {
  readonly agentId: AgentId;
  readonly action: Exclude<AgentAdministrationAction, "AGENT_CREATE">;
  readonly subject: PolicySubjectRecord;
}

export interface SelectableAgent {
  readonly agent: WebAgentSummary;
  readonly actorAssertionId: ActorAssertionId;
}

export interface AgentSelectionResult {
  readonly value: readonly SelectableAgent[];
  readonly traceId: TraceId;
}

export interface WebAgentSummary {
  readonly agentId: AgentId;
  readonly displayName: string;
  readonly status: "ACTIVE" | "ARCHIVED";
}

export interface WebSessionSummary {
  readonly agentId: AgentId;
  readonly sessionId: SessionId;
  readonly title: string | null;
  readonly status: "ACTIVE" | "ARCHIVED";
  readonly createdAtMs: number;
  readonly archivedAtMs: number | null;
}

export interface AgentRecord {
  readonly orgId: string;
  readonly agentId: AgentId;
  readonly displayName: string;
  readonly status: "ACTIVE" | "ARCHIVED";
  readonly currentConfigVersion: number | null;
  readonly rowVersion: number;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: ActorAssertionId;
  readonly createdTraceId: string;
  readonly createdAtMs: number;
  readonly updatedAtMs: number;
}

export interface AgentConfigurationRecord {
  readonly orgId: string;
  readonly agentId: AgentId;
  readonly configVersion: number;
  readonly schemaVersion: number;
  readonly digest: string;
  readonly configurationJson: string;
  readonly configuration: AgentConfigurationV1;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: ActorAssertionId;
  readonly createdTraceId: string;
  readonly createdAtMs: number;
}

export type AgentAssetKind = "TOOL_MANIFEST" | "SKILL";

interface AgentAssetVersionMetadata {
  readonly orgId: string;
  readonly agentId: AgentId;
  readonly assetVersionId: ToolManifestVersionId | SkillVersionId;
  readonly kind: AgentAssetKind;
  readonly digest: string;
  readonly fileCount: number;
  readonly byteSize: number;
  readonly createdByServiceId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: number;
}

export interface SkillVersionFileInput {
  readonly path: string;
  readonly mode: 0o444 | 0o555;
  readonly content: Uint8Array;
}

export interface ToolManifestVersionRecord extends AgentAssetVersionMetadata {
  readonly kind: "TOOL_MANIFEST";
  readonly assetVersionId: ToolManifestVersionId;
  readonly manifestJson: string;
  readonly manifest: ToolManifest;
}

export interface SkillVersionFileRecord {
  readonly path: string;
  readonly mode: 0o444 | 0o555;
  /** A fresh copy owned by this return value; mutating it cannot alter control-plane state. */
  readonly content: Uint8Array;
}

export interface SkillVersionRecord extends AgentAssetVersionMetadata {
  readonly kind: "SKILL";
  readonly assetVersionId: SkillVersionId;
  readonly name: string;
  readonly description: string;
  /** Normalized SKILL.md instructions parsed only from immutable control-plane bytes. */
  readonly content: string;
  readonly allowedTools: readonly string[];
  readonly disableModelInvocation: boolean;
  readonly files: readonly SkillVersionFileRecord[];
}

export type AgentAssetVersionRecord = ToolManifestVersionRecord | SkillVersionRecord;

export interface ResolvedAgentConfiguration {
  readonly orgId: string;
  readonly agentId: AgentId;
  readonly configVersion: number;
  readonly configDigest: string;
  /** Digest of the ordered config digest plus every pinned asset identity and digest. */
  readonly resolvedBundleDigest: string;
  readonly configurationRecord: AgentConfigurationRecord;
  readonly toolManifests: readonly ToolManifestVersionRecord[];
  readonly skills: readonly SkillVersionRecord[];
}

export interface ResolvedAgentConfigurationDigestInput {
  readonly configDigest: string;
  readonly configVersion: number;
  readonly toolManifests: readonly Readonly<{
    readonly assetVersionId: string;
    readonly digest: string;
  }>[];
  readonly skills: readonly Readonly<{
    readonly assetVersionId: string;
    readonly digest: string;
  }>[];
}

export interface SessionRecord {
  readonly orgId: string;
  readonly agentId: AgentId;
  readonly sessionId: SessionId;
  readonly title: string | null;
  readonly status: "ACTIVE" | "ARCHIVED";
  readonly createdConfigVersion: number;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: ActorAssertionId;
  readonly createdTraceId: string;
  readonly createdAtMs: number;
  readonly archivedByActorId: string | null;
  readonly archivedByActorAssertionId: ActorAssertionId | null;
  readonly archivedTraceId: string | null;
  readonly archivedAtMs: number | null;
}

export type RegistryAuditAction =
  | "AGENT_CREATED"
  | "CONFIG_PUBLISHED"
  | "CONFIG_ROLLED_BACK"
  | "SESSION_CREATED"
  | "SESSION_ARCHIVED";

export interface RegistryAuditEvent {
  readonly sequence: number;
  readonly eventId: AuditEventId;
  readonly orgId: string;
  readonly agentId: AgentId;
  readonly sessionId: SessionId | null;
  readonly configVersion: number | null;
  readonly action: RegistryAuditAction;
  readonly actorId: string;
  readonly actorAssertionId: ActorAssertionId;
  readonly traceId: string;
  readonly payload: JsonValue;
  readonly createdAtMs: number;
}

export interface ConfigurationDigest {
  readonly json: string;
  readonly digest: string;
}

/** Shared config digest domain for Registry readers that must revalidate immutable rows. */
export function canonicalAgentConfigurationDigestV1(configuration: unknown): ConfigurationDigest {
  const encoded = configurationDigest(AGENT_CONFIGURATION_SCHEMA_VERSION, configuration);
  return Object.freeze({ json: encoded.json, digest: encoded.digest });
}

/** Shared resolved-bundle digest domain; callers must preserve declared reference order. */
export function resolvedAgentConfigurationDigest(
  input: ResolvedAgentConfigurationDigestInput,
): string {
  const configVersion = positiveInteger(input.configVersion, "configVersion");
  if (!/^[a-f0-9]{64}$/.test(input.configDigest)) {
    throw new RegistryError("INVALID_ARGUMENT", "configDigest must be a lowercase SHA-256 digest");
  }
  const references = (
    value: readonly Readonly<{ readonly assetVersionId: string; readonly digest: string }>[],
    kind: "toolManifestVersion" | "skillVersion",
  ): readonly (readonly [string, string])[] => {
    if (!Array.isArray(value)) {
      throw new RegistryError("INVALID_ARGUMENT", `${kind} references must be an array`);
    }
    return Object.freeze(value.map((asset, index) => {
      if (asset === null || typeof asset !== "object") {
        throw new RegistryError("INVALID_ARGUMENT", `${kind} reference ${index} must be an object`);
      }
      const assetVersionId = platformId(kind, asset.assetVersionId);
      if (typeof asset.digest !== "string" || !/^[a-f0-9]{64}$/.test(asset.digest)) {
        throw new RegistryError(
          "INVALID_ARGUMENT",
          `${kind} reference ${index} digest must be a lowercase SHA-256 digest`,
        );
      }
      return Object.freeze([assetVersionId, asset.digest] as const);
    }));
  };
  return crypto
    .createHash("sha256")
    .update("agent-platform/resolved-agent-configuration/v1\0")
    .update(canonicalJson({
      configDigest: input.configDigest,
      configVersion,
      toolManifests: references(input.toolManifests, "toolManifestVersion"),
      skills: references(input.skills, "skillVersion"),
    }, "resolvedConfiguration"))
    .digest("hex");
}

interface ValidatedConfigurationDigest extends ConfigurationDigest {
  readonly configuration: AgentConfigurationV1;
}

type RegistryAuditInput =
  | {
      readonly agentId: AgentId;
      readonly sessionId: null;
      readonly configVersion: null;
      readonly action: "AGENT_CREATED";
      readonly payload: { readonly displayName: string };
    }
  | {
      readonly agentId: AgentId;
      readonly sessionId: null;
      readonly configVersion: number;
      readonly action: "CONFIG_PUBLISHED";
      readonly payload: { readonly digest: string; readonly schemaVersion: number };
    }
  | {
      readonly agentId: AgentId;
      readonly sessionId: null;
      readonly configVersion: number;
      readonly action: "CONFIG_ROLLED_BACK";
      readonly payload: {
        readonly fromConfigVersion: number | null;
        readonly toConfigVersion: number;
      };
    }
  | {
      readonly agentId: AgentId;
      readonly sessionId: SessionId;
      readonly configVersion: number;
      readonly action: "SESSION_CREATED";
      readonly payload: { readonly title: string | null };
    }
  | {
      readonly agentId: AgentId;
      readonly sessionId: SessionId;
      readonly configVersion: number;
      readonly action: "SESSION_ARCHIVED";
      readonly payload: Record<string, never>;
    };

function requiredText(value: string, name: string, maxBytes = MAX_IDENTITY_BYTES): string {
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    Buffer.byteLength(value) > maxBytes ||
    value.includes("\0")
  ) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `${name} must be a non-empty string of at most ${maxBytes} UTF-8 bytes without NUL`,
    );
  }
  return value;
}

function optionalText(value: string | undefined, name: string, maxBytes: number): string | null {
  if (value === undefined) return null;
  return requiredText(value, name, maxBytes);
}

function positiveInteger(value: number, name: string, max = Number.MAX_SAFE_INTEGER): number {
  if (!Number.isSafeInteger(value) || value < 1 || value > max) {
    throw new RegistryError("INVALID_ARGUMENT", `${name} must be a positive integer no greater than ${max}`);
  }
  return value;
}

function supportedConfigurationSchemaVersion(value: number): number {
  const schemaVersion = positiveInteger(value, "schemaVersion");
  if (schemaVersion !== AGENT_CONFIGURATION_SCHEMA_VERSION) {
    throw new RegistryError(
      "UNSUPPORTED_SCHEMA",
      `unsupported Agent configuration schema version ${schemaVersion}`,
    );
  }
  return schemaVersion;
}

function nonNegativeInteger(value: number, name: string): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RegistryError("INVALID_ARGUMENT", `${name} must be a non-negative integer`);
  }
  return value;
}

function attribution(value: OperationAttribution): OperationAttribution {
  if (!value || typeof value !== "object") {
    throw new RegistryError("INVALID_ARGUMENT", "operation attribution is required");
  }
  return Object.freeze({
    orgId: requiredText(value.orgId, "orgId"),
    actorId: requiredText(value.actorId, "actorId"),
    traceId: requiredText(value.traceId, "traceId"),
    actorAssertionId:
      value.actorAssertionId === undefined
        ? undefined
        : platformId("assertion", value.actorAssertionId),
  });
}

function platformId<Kind extends PlatformIdKind>(kind: Kind, value: string): PlatformIdByKind[Kind] {
  if (typeof value !== "string" || !PLATFORM_ID_PATTERN[kind].test(value)) {
    throw new RegistryError("INVALID_ARGUMENT", `${kind} id has an invalid platform format`);
  }
  return value as PlatformIdByKind[Kind];
}

function newPlatformId<Kind extends PlatformIdKind>(kind: Kind): PlatformIdByKind[Kind] {
  const prefix: Record<PlatformIdKind, string> = {
    agent: "agt",
    session: "ses",
    audit: "aud",
    actor: "act",
    authSession: "was",
    assertion: "asn",
    administrationAudit: "paa",
    trace: "trc",
    toolManifestVersion: "tmv",
    skillVersion: "skv",
  };
  return platformId(kind, `${prefix[kind]}_${crypto.randomBytes(16).toString("base64url")}`);
}

function canonicalJson(
  value: unknown,
  rootName = "configuration",
  maxBytes = MAX_CONFIGURATION_BYTES,
): string {
  const active = new Set<object>();
  let nodeCount = 0;

  const encode = (current: unknown, path: string, depth: number): string => {
    nodeCount += 1;
    if (nodeCount > MAX_JSON_NODES) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        `configuration contains more than ${MAX_JSON_NODES} JSON nodes`,
      );
    }
    if (depth > MAX_JSON_DEPTH) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        `configuration exceeds the maximum JSON depth of ${MAX_JSON_DEPTH}`,
      );
    }
    if (current === null) return "null";
    if (typeof current === "string" || typeof current === "boolean") return JSON.stringify(current);
    if (typeof current === "number") {
      if (!Number.isFinite(current)) {
        throw new RegistryError("INVALID_ARGUMENT", `${path} contains a non-finite number`);
      }
      return JSON.stringify(current);
    }
    if (typeof current !== "object") {
      throw new RegistryError("INVALID_ARGUMENT", `${path} is not JSON data`);
    }
    if (active.has(current)) {
      throw new RegistryError("INVALID_ARGUMENT", `${path} contains a cycle`);
    }

    active.add(current);
    try {
      if (Array.isArray(current)) {
        const allowedKeys = new Set([
          "length",
          ...Array.from({ length: current.length }, (_, index) => String(index)),
        ]);
        for (const key of Reflect.ownKeys(current)) {
          if (typeof key !== "string" || !allowedKeys.has(key)) {
            throw new RegistryError("INVALID_ARGUMENT", `${path} must be a dense JSON array without extra properties`);
          }
        }
        const encoded: string[] = [];
        for (let index = 0; index < current.length; index += 1) {
          const descriptor = Object.getOwnPropertyDescriptor(current, String(index));
          if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
            throw new RegistryError("INVALID_ARGUMENT", `${path}[${index}] must be an enumerable data property`);
          }
          encoded.push(encode(descriptor.value, `${path}[${index}]`, depth + 1));
        }
        return `[${encoded.join(",")}]`;
      }

      const prototype = Object.getPrototypeOf(current);
      if (prototype !== Object.prototype && prototype !== null) {
        throw new RegistryError("INVALID_ARGUMENT", `${path} must contain only plain JSON objects`);
      }
      const ownKeys = Reflect.ownKeys(current);
      if (ownKeys.some((key) => typeof key !== "string")) {
        throw new RegistryError("INVALID_ARGUMENT", `${path} contains symbol keys`);
      }
      const record = current as Record<string, unknown>;
      const keys = (ownKeys as string[]).sort();
      const fields = keys.map((key) => {
        const descriptor = Object.getOwnPropertyDescriptor(record, key);
        if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
          throw new RegistryError("INVALID_ARGUMENT", `${path}.${key} must be an enumerable data property`);
        }
        return `${JSON.stringify(key)}:${encode(descriptor.value, `${path}.${key}`, depth + 1)}`;
      });
      return `{${fields.join(",")}}`;
    } finally {
      active.delete(current);
    }
  };

  const encoded = encode(value, rootName, 0);
  if (Buffer.byteLength(encoded) > maxBytes) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `${rootName} must encode to at most ${maxBytes} UTF-8 bytes`,
    );
  }
  return encoded;
}

function configurationDigest(schemaVersion: number, configuration: unknown): ValidatedConfigurationDigest {
  supportedConfigurationSchemaVersion(schemaVersion);
  let validated: AgentConfigurationV1;
  try {
    validated = validateAgentConfigurationV1(configuration);
  } catch (error) {
    if (error instanceof AgentConfigurationValidationError) {
      throw new RegistryError("INVALID_ARGUMENT", error.message);
    }
    throw error;
  }
  const json = canonicalJson(validated);
  const digest = crypto
    .createHash("sha256")
    .update("agent-platform/agent-configuration/v1\0")
    .update(String(schemaVersion))
    .update("\0")
    .update(json)
    .digest("hex");
  return Object.freeze({ json, digest, configuration: validated });
}

interface EncodedToolManifest {
  readonly json: string;
  readonly digest: string;
  readonly manifest: ToolManifest;
  readonly byteSize: number;
}

interface ValidatedSkillFile {
  readonly path: string;
  readonly mode: 0o444 | 0o555;
  readonly content: Buffer;
}

interface EncodedSkillVersion {
  readonly digest: string;
  readonly files: readonly ValidatedSkillFile[];
  readonly byteSize: number;
  readonly name: string;
  readonly description: string;
  readonly content: string;
  readonly allowedTools: readonly string[];
  readonly disableModelInvocation: boolean;
}

function isWellFormedUnicode(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function encodeToolManifest(manifestValue: unknown): EncodedToolManifest {
  const inputJson = canonicalJson(manifestValue, "toolManifest", MAX_TOOL_MANIFEST_BYTES);
  const parsed = JSON.parse(inputJson) as JsonValue;
  let manifest: ToolManifest;
  try {
    manifest = validateToolManifest(parsed, "tool manifest");
  } catch (error) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      error instanceof Error ? error.message : "tool manifest validation failed",
    );
  }
  const json = canonicalJson(manifest, "toolManifest", MAX_TOOL_MANIFEST_BYTES);
  const digest = crypto
    .createHash("sha256")
    .update("agent-platform/tool-manifest/v1\0")
    .update(json)
    .digest("hex");
  return Object.freeze({
    json,
    digest,
    manifest,
    byteSize: Buffer.byteLength(json),
  });
}

/** Pure Tool-manifest product inspection used by trusted immutable-row readers. */
export function inspectToolManifestVersionInput(manifestValue: unknown): Readonly<{
  readonly json: string;
  readonly digest: string;
  readonly byteSize: number;
}> {
  const encoded = encodeToolManifest(manifestValue);
  return Object.freeze({
    json: encoded.json,
    digest: encoded.digest,
    byteSize: encoded.byteSize,
  });
}

function skillFilePath(value: unknown, index: number): string {
  const name = `files[${index}].path`;
  if (
    typeof value !== "string" ||
    value.length === 0 ||
    value.includes("\0") ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value) ||
    !isWellFormedUnicode(value) ||
    value.normalize("NFC") !== value ||
    Buffer.byteLength(value, "utf8") > MAX_SKILL_PATH_BYTES ||
    nodePath.posix.isAbsolute(value) ||
    nodePath.posix.normalize(value) !== value ||
    value.split("/").length > MAX_SKILL_PATH_COMPONENTS ||
    value.split("/").some((part) =>
      part === "" || part === "." || part === ".." || Buffer.byteLength(part, "utf8") > 255
    )
  ) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `${name} must be a normalized NFC relative POSIX path of at most ` +
        `${MAX_SKILL_PATH_BYTES} UTF-8 bytes and ${MAX_SKILL_PATH_COMPONENTS} components`,
    );
  }
  return value;
}

function parseSkillMetadata(content: Buffer): Readonly<{
  name: string;
  description: string;
  content: string;
  allowedTools: readonly string[];
  disableModelInvocation: boolean;
}> {
  let decoded: string;
  try {
    decoded = new TextDecoder("utf-8", { fatal: true }).decode(content);
  } catch {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md must be valid UTF-8 text");
  }
  if (decoded.includes("\0") || !isWellFormedUnicode(decoded)) {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md must be well-formed UTF-8 text without NUL");
  }
  const normalized = decoded.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const lines = normalized.split("\n");
  if (lines[0] !== "---") {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md must begin with YAML frontmatter");
  }
  const end = lines.indexOf("---", 1);
  if (end < 0) {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md YAML frontmatter is not terminated");
  }
  const document = parseDocument(lines.slice(1, end).join("\n"), {
    uniqueKeys: true,
  });
  if (document.errors.length > 0 || document.warnings.length > 0) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `SKILL.md frontmatter is invalid: ${[...document.errors, ...document.warnings].map((item) => item.message).join("; ")}`,
    );
  }
  let containsAlias = false;
  visit(document, {
    Alias() {
      containsAlias = true;
    },
  });
  if (containsAlias) {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md frontmatter must not contain YAML aliases");
  }
  const frontmatter = document.toJS({ maxAliasCount: 0 }) as unknown;
  if (frontmatter === null || typeof frontmatter !== "object" || Array.isArray(frontmatter)) {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md frontmatter must be an object");
  }
  const keys = Reflect.ownKeys(frontmatter);
  const allowedKeys = new Set(["name", "description", "allowed-tools", "disable-model-invocation"]);
  if (
    keys.some((key) => typeof key !== "string" || !allowedKeys.has(key)) ||
    !keys.includes("name") ||
    !keys.includes("description")
  ) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      "SKILL.md frontmatter must contain name and description, with only allowed-tools and disable-model-invocation optional",
    );
  }
  const record = frontmatter as Record<string, unknown>;
  const name = record.name;
  if (
    typeof name !== "string" ||
    name.length < 1 ||
    name.length > 64 ||
    name === "node_modules" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)
  ) {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md name must be 1-64 lowercase letters, digits, or single hyphens");
  }
  const description = record.description;
  if (
    typeof description !== "string" ||
    description.trim() === "" ||
    description.length > 1_024 ||
    description.includes("\0") ||
    !isWellFormedUnicode(description)
  ) {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md description must be a non-empty string of at most 1024 characters");
  }
  const allowedToolsValue = record["allowed-tools"];
  if (allowedToolsValue !== undefined && typeof allowedToolsValue !== "string") {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md allowed-tools must be a space-delimited string");
  }
  if (typeof allowedToolsValue === "string" && allowedToolsValue.trim() === "") {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      "SKILL.md allowed-tools must be omitted rather than supplied as an empty authority field",
    );
  }
  const allowedTools = allowedToolsValue === undefined ? [] : allowedToolsValue.trim().split(/\s+/);
  const seenTools = new Set<string>();
  for (const tool of allowedTools) {
    if (!/^[a-z][a-z0-9_]{0,63}$/.test(tool) || seenTools.has(tool)) {
      throw new RegistryError("INVALID_ARGUMENT", "SKILL.md allowed-tools contains an invalid or duplicate Tool name");
    }
    seenTools.add(tool);
  }
  const disableValue = record["disable-model-invocation"];
  if (disableValue !== undefined && typeof disableValue !== "boolean") {
    throw new RegistryError("INVALID_ARGUMENT", "SKILL.md disable-model-invocation must be boolean");
  }
  return Object.freeze({
    name,
    description,
    content: lines.slice(end + 1).join("\n").trim(),
    allowedTools: Object.freeze(allowedTools),
    disableModelInvocation: disableValue === true,
  });
}

/** Pure publication preflight; performs the exact validation used by the writer without changing state. */
export function inspectSkillVersionInput(files: readonly SkillVersionFileInput[]): Readonly<{
  digest: string;
  name: string;
  description: string;
  content: string;
  allowedTools: readonly string[];
  disableModelInvocation: boolean;
  fileCount: number;
  byteSize: number;
}> {
  const encoded = validateSkillVersionFiles(files);
  return Object.freeze({
    digest: encoded.digest,
    name: encoded.name,
    description: encoded.description,
    content: encoded.content,
    allowedTools: encoded.allowedTools,
    disableModelInvocation: encoded.disableModelInvocation,
    fileCount: encoded.files.length,
    byteSize: encoded.byteSize,
  });
}

function validateSkillVersionFiles(filesValue: readonly SkillVersionFileInput[]): EncodedSkillVersion {
  if (!Array.isArray(filesValue) || filesValue.length < 1 || filesValue.length > MAX_SKILL_FILES) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `files must be a non-empty array of at most ${MAX_SKILL_FILES} regular files`,
    );
  }
  const allowedArrayKeys = new Set([
    "length",
    ...Array.from({ length: filesValue.length }, (_, index) => String(index)),
  ]);
  for (const key of Reflect.ownKeys(filesValue)) {
    if (typeof key !== "string" || !allowedArrayKeys.has(key)) {
      throw new RegistryError("INVALID_ARGUMENT", "files must be a dense array without extra properties");
    }
  }

  const paths = new Set<string>();
  const directories = new Set<string>(["."]);
  const files: ValidatedSkillFile[] = [];
  let byteSize = 0;
  for (let index = 0; index < filesValue.length; index += 1) {
    const arrayDescriptor = Object.getOwnPropertyDescriptor(filesValue, String(index));
    if (!arrayDescriptor || !("value" in arrayDescriptor) || !arrayDescriptor.enumerable) {
      throw new RegistryError("INVALID_ARGUMENT", `files[${index}] must be an enumerable data property`);
    }
    const item = arrayDescriptor.value as unknown;
    if (item === null || typeof item !== "object" || Array.isArray(item)) {
      throw new RegistryError("INVALID_ARGUMENT", `files[${index}] must be an object`);
    }
    const prototype = Object.getPrototypeOf(item);
    if (prototype !== Object.prototype && prototype !== null) {
      throw new RegistryError("INVALID_ARGUMENT", `files[${index}] must be a plain object`);
    }
    const keys = Reflect.ownKeys(item);
    if (
      keys.length !== 3 ||
      keys.some((key) => typeof key !== "string" || !["path", "mode", "content"].includes(key))
    ) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        `files[${index}] must contain exactly path, mode, content as data properties`,
      );
    }
    const readData = (key: "path" | "mode" | "content"): unknown => {
      const descriptor = Object.getOwnPropertyDescriptor(item, key);
      if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
        throw new RegistryError("INVALID_ARGUMENT", `files[${index}].${key} must be an enumerable data property`);
      }
      return descriptor.value;
    };
    const path = skillFilePath(readData("path"), index);
    if (paths.has(path)) {
      throw new RegistryError("INVALID_ARGUMENT", `files[${index}].path duplicates ${JSON.stringify(path)}`);
    }
    paths.add(path);
    const pathParts = path.split("/");
    for (let depth = 1; depth < pathParts.length; depth += 1) {
      directories.add(pathParts.slice(0, depth).join("/"));
      if (directories.size > MAX_SKILL_DIRECTORIES) {
        throw new RegistryError(
          "INVALID_ARGUMENT",
          `skill tree exceeds ${MAX_SKILL_DIRECTORIES} directories`,
        );
      }
    }
    const modeValue = readData("mode");
    if (modeValue !== 0o444 && modeValue !== 0o555) {
      throw new RegistryError("INVALID_ARGUMENT", `files[${index}].mode must be 0444 or 0555`);
    }
    const contentValue = readData("content");
    if (!(contentValue instanceof Uint8Array)) {
      throw new RegistryError("INVALID_ARGUMENT", `files[${index}].content must be a Uint8Array`);
    }
    const content = Buffer.from(contentValue);
    if (content.byteLength > MAX_SKILL_FILE_BYTES) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        `files[${index}].content exceeds ${MAX_SKILL_FILE_BYTES} bytes`,
      );
    }
    byteSize += content.byteLength;
    if (byteSize > MAX_SKILL_TOTAL_BYTES) {
      throw new RegistryError("INVALID_ARGUMENT", `skill content exceeds ${MAX_SKILL_TOTAL_BYTES} bytes`);
    }
    files.push(Object.freeze({ path, mode: modeValue, content }));
  }
  if (!paths.has("SKILL.md")) {
    throw new RegistryError("INVALID_ARGUMENT", "a skill version must contain root SKILL.md");
  }
  for (const ignoreControl of [".gitignore", ".ignore", ".fdignore"]) {
    if (paths.has(ignoreControl)) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        `skill root must not contain ${ignoreControl}, which could hide pinned SKILL.md at load time`,
      );
    }
  }
  files.sort((left, right) => Buffer.compare(Buffer.from(left.path), Buffer.from(right.path)));
  for (const file of files) {
    let slash = file.path.indexOf("/");
    while (slash >= 0) {
      const ancestor = file.path.slice(0, slash);
      if (paths.has(ancestor)) {
        throw new RegistryError(
          "INVALID_ARGUMENT",
          `skill file ${JSON.stringify(ancestor)} collides with a directory prefix`,
        );
      }
      slash = file.path.indexOf("/", slash + 1);
    }
  }
  const skillDocument = files.find((file) => file.path === "SKILL.md");
  if (!skillDocument) throw new RegistryError("INVALID_ARGUMENT", "a skill version must contain root SKILL.md");
  const metadata = parseSkillMetadata(skillDocument.content);
  const hash = crypto.createHash("sha256").update("agent-platform/skill-version/v1\0");
  for (const file of files) {
    hash
      .update(JSON.stringify([file.path, file.mode, file.content.byteLength]))
      .update("\0")
      .update(file.content);
  }
  return Object.freeze({
    digest: hash.digest("hex"),
    files: Object.freeze(files),
    byteSize,
    ...metadata,
  });
}

function validateConfigurationAssetSet(
  configuration: AgentConfigurationV1,
  manifests: readonly ToolManifestVersionRecord[],
  skills: readonly SkillVersionRecord[],
): void {
  if (
    manifests.length !== configuration.tools.manifests.length ||
    skills.length !== configuration.skills.length
  ) {
    throw new RegistryError("INVALID_ARGUMENT", "configuration asset set is incomplete");
  }
  const resolvedBytes = Buffer.byteLength(canonicalJson(configuration, "resolvedConfiguration")) +
    manifests.reduce((total, asset) => total + asset.byteSize, 0) +
    skills.reduce((total, asset) => total + asset.byteSize, 0);
  if (resolvedBytes > MAX_RESOLVED_CONFIGURATION_BYTES) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `resolved Agent configuration exceeds ${MAX_RESOLVED_CONFIGURATION_BYTES} bytes`,
    );
  }
  const resolvedSkillFiles = skills.reduce((total, asset) => total + asset.fileCount, 0);
  if (resolvedSkillFiles > MAX_RESOLVED_SKILL_FILES) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `resolved Agent configuration exceeds ${MAX_RESOLVED_SKILL_FILES} Skill files`,
    );
  }
  const resolvedSkillDirectories = skills.reduce((total, asset) => {
    const directories = new Set<string>(["."]);
    for (const file of asset.files) {
      const parts = file.path.split("/");
      for (let depth = 1; depth < parts.length; depth += 1) {
        directories.add(parts.slice(0, depth).join("/"));
      }
    }
    return total + directories.size;
  }, 0);
  if (resolvedSkillDirectories > MAX_RESOLVED_SKILL_DIRECTORIES) {
    throw new RegistryError(
      "INVALID_ARGUMENT",
      `resolved Agent configuration exceeds ${MAX_RESOLVED_SKILL_DIRECTORIES} Skill directories`,
    );
  }
  const toolNames = new Set<string>(configuration.tools.builtins);
  for (const asset of manifests) {
    if (toolNames.has(asset.manifest.name)) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        `configuration resolves duplicate Tool name ${JSON.stringify(asset.manifest.name)}`,
      );
    }
    toolNames.add(asset.manifest.name);
  }
  const skillNames = new Set<string>();
  for (const asset of skills) {
    if (skillNames.has(asset.name)) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        `configuration resolves duplicate Skill name ${JSON.stringify(asset.name)}`,
      );
    }
    skillNames.add(asset.name);
    for (const allowedTool of asset.allowedTools) {
      if (!toolNames.has(allowedTool)) {
        throw new RegistryError(
          "INVALID_ARGUMENT",
          `Skill ${JSON.stringify(asset.name)} pre-approves unavailable Tool ${JSON.stringify(allowedTool)}`,
        );
      }
    }
  }
}

function newWebAuthCredential(): WebAuthCredential {
  return Object.freeze({ token: `wat_${crypto.randomBytes(32).toString("base64url")}` });
}

function requireFreshIdentitySnapshot(identity: VerifiedWebIdentity, now: number): void {
  if (
    !Number.isSafeInteger(identity.verifiedAtMs) ||
    !Number.isSafeInteger(identity.expiresAtMs) ||
    identity.verifiedAtMs < 0 ||
    identity.expiresAtMs <= identity.verifiedAtMs ||
    identity.expiresAtMs - identity.verifiedAtMs > WEB_IDENTITY_HARD_MAX_TTL_MS
  ) {
    throw new RegistryError("UNAUTHENTICATED", "verified Web identity lifetime is invalid");
  }
  if (identity.expiresAtMs <= now) {
    throw new RegistryError("UNAUTHENTICATED", "verified Web identity is expired");
  }
}

function webAuthTokenDigest(tokenValue: string): string {
  if (typeof tokenValue !== "string" || !WEB_AUTH_TOKEN_PATTERN.test(tokenValue)) {
    throw new RegistryError("UNAUTHENTICATED", "Web authentication failed");
  }
  return crypto
    .createHash("sha256")
    .update("agent-platform/web-auth-session/v1\0")
    .update(tokenValue)
    .digest("hex");
}

function identitySubjectDigest(
  key: Uint8Array,
  orgId: string,
  issuer: string,
  providerSubject: string,
): string {
  return crypto
    .createHmac("sha256", key)
    .update("agent-platform/provider-subject/v1\0")
    .update(JSON.stringify([orgId, issuer, providerSubject]))
    .digest("hex");
}

function identitySubjectKeyVerifier(key: Uint8Array): string {
  return crypto
    .createHmac("sha256", key)
    .update("agent-platform/provider-subject-key-verifier/v1")
    .digest("hex");
}

function administrationSecretVerifier(secret: Uint8Array): string {
  return crypto
    .createHmac("sha256", secret)
    .update("agent-platform/administration-secret-verifier/v1")
    .digest("hex");
}

const INTERACTION_ACTIONS: ReadonlySet<string> = new Set<InteractionAction>([
  "AGENT_SELECT",
  "SESSION_CREATE",
  "SESSION_LIST",
  "SESSION_OPEN",
  "SESSION_MESSAGE",
  "SESSION_UPLOAD",
  "SESSION_DOWNLOAD",
  "SESSION_STATUS",
  "SESSION_RESUME",
  "SESSION_ABORT",
  "SESSION_ARCHIVE",
  "SESSION_RESTORE",
]);

const AGENT_ADMINISTRATION_ACTIONS: ReadonlySet<string> = new Set<AgentAdministrationAction>([
  "AGENT_CREATE",
  "CONFIG_PUBLISH",
  "CONFIG_ROLLBACK",
]);

function interactionAction(value: string): InteractionAction {
  if (!INTERACTION_ACTIONS.has(value)) {
    throw new RegistryError("INVALID_ARGUMENT", "unsupported Web interaction action");
  }
  return value as InteractionAction;
}

function administrationAction(value: string): AgentAdministrationAction {
  if (!AGENT_ADMINISTRATION_ACTIONS.has(value)) {
    throw new RegistryError("INVALID_ARGUMENT", "unsupported Agent administration action");
  }
  return value as AgentAdministrationAction;
}

function entitlementSubject(value: EntitlementSubject): Required<EntitlementSubject> {
  if (!value || typeof value !== "object") {
    throw new RegistryError("INVALID_ARGUMENT", "entitlement subject is required");
  }
  const kind = value.kind;
  if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
    throw new RegistryError("INVALID_ARGUMENT", "entitlement subject kind is invalid");
  }
  const id = requiredText(value.id, "subject.id");
  if (kind === "ACTOR") {
    platformId("actor", id);
    if (value.issuer !== undefined) {
      throw new RegistryError("INVALID_ARGUMENT", "ACTOR entitlements must not carry an issuer");
    }
    return Object.freeze({ kind, id, issuer: "" });
  }
  return Object.freeze({
    kind,
    id,
    issuer: requiredText(value.issuer ?? "", "subject.issuer"),
  });
}

function policyStatus(row: SqlRow): PolicyStatus {
  const status = text(row, "status");
  if (status !== "ACTIVE" && status !== "REVOKED") {
    throw new Error("corrupt registry row: invalid policy status");
  }
  return status;
}

function policySubjectFromRow(row: SqlRow): PolicySubjectRecord {
  const kind = text(row, "subject_kind");
  const id = text(row, "subject_id");
  const issuer = text(row, "subject_issuer");
  if (kind === "ACTOR") {
    if (issuer !== "") throw new Error("corrupt registry row: ACTOR policy subject carries an issuer");
    return Object.freeze({ kind, id: platformId("actor", id) });
  }
  if (kind !== "GROUP" && kind !== "ROLE") {
    throw new Error("corrupt registry row: invalid policy subject kind");
  }
  if (issuer === "") throw new Error("corrupt registry row: external policy subject is missing an issuer");
  return Object.freeze({ kind, issuer, id });
}

function policyMetadataFromRow(row: SqlRow): PolicyRecordMetadata {
  return Object.freeze({
    orgId: text(row, "org_id"),
    status: policyStatus(row),
    rowVersion: positiveInteger(integer(row, "row_version"), "rowVersion"),
    updatedByServiceId: text(row, "updated_by_service_id"),
    updatedTraceId: text(row, "updated_trace_id"),
    createdAtMs: nonNegativeInteger(integer(row, "created_at_ms"), "createdAtMs"),
    updatedAtMs: nonNegativeInteger(integer(row, "updated_at_ms"), "updatedAtMs"),
  });
}

function deepFreezeJson(value: JsonValue): JsonValue {
  if (value !== null && typeof value === "object") {
    if (Array.isArray(value)) {
      for (const item of value) deepFreezeJson(item);
    } else {
      for (const item of Object.values(value)) deepFreezeJson(item);
    }
    Object.freeze(value);
  }
  return value;
}

function parseJson(value: string, name: string): JsonValue {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch (error) {
    throw new Error(`corrupt registry row: ${name} is not JSON: ${String(error)}`);
  }
  // Re-encoding rejects JSON-incompatible prototypes or values should a future
  // decoder change its output shape, and gives one canonical corruption check.
  canonicalJson(parsed);
  return deepFreezeJson(parsed as JsonValue);
}

function text(row: SqlRow, name: string): string {
  const value = row[name];
  if (typeof value !== "string") throw new Error(`corrupt registry row: ${name} is not text`);
  return value;
}

function nullableText(row: SqlRow, name: string): string | null {
  const value = row[name];
  if (value === null) return null;
  if (typeof value !== "string") throw new Error(`corrupt registry row: ${name} is not nullable text`);
  return value;
}

function nullablePlatformId<Kind extends PlatformIdKind>(
  kind: Kind,
  row: SqlRow,
  name: string,
): PlatformIdByKind[Kind] | null {
  const value = nullableText(row, name);
  return value === null ? null : platformId(kind, value);
}

function integer(row: SqlRow, name: string): number {
  const value = row[name];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`corrupt registry row: ${name} is not an integer`);
  }
  return value;
}

function blob(row: SqlRow, name: string): Buffer {
  const value = row[name];
  if (!(value instanceof Uint8Array)) {
    throw new Error(`corrupt registry row: ${name} is not a blob`);
  }
  return Buffer.from(value);
}

function nullableInteger(row: SqlRow, name: string): number | null {
  const value = row[name];
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`corrupt registry row: ${name} is not a nullable integer`);
  }
  return value;
}

function isUniqueConstraint(error: unknown): boolean {
  return error instanceof Error && /unique constraint failed|primary key/i.test(error.message);
}

function isNativeSqliteFailure(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const record = error as Error & { readonly code?: string; readonly errcode?: number };
  return record.code === "ERR_SQLITE_ERROR" &&
    typeof record.errcode === "number" && Number.isSafeInteger(record.errcode) && record.errcode > 0;
}

function rethrowRegistrySchemaAssertionError(error: unknown): never {
  if (error instanceof RegistryError) throw error;
  if (error instanceof SqliteControlPlaneError) {
    throw new RegistryError(error.code, error.message);
  }
  if (isSqliteUnavailable(error) || isNativeSqliteFailure(error)) {
    throw new RegistryError("UNAVAILABLE", "platform Registry schema could not be verified");
  }
  throw new RegistryError(
    "UNSUPPORTED_SCHEMA",
    `platform Registry schema does not match: ${String(error)}`,
  );
}

function platformRegistrySchemaFingerprint(database: DatabaseSync): string {
  const ownedTableNames = [...REGISTRY_OWNED_TABLE_NAMES];
  const readObject = database.prepare(
    `SELECT type, name, tbl_name, sql
     FROM sqlite_master WHERE type = ? AND name = ? AND sql IS NOT NULL`,
  );
  const attachedObjects = database.prepare(
    `SELECT type, name, tbl_name
     FROM sqlite_master
     WHERE type IN ('trigger', 'index') AND sql IS NOT NULL
       AND tbl_name COLLATE NOCASE IN (${ownedTableNames.map(() => "?").join(", ")})
     ORDER BY type, name`,
  ).all(...ownedTableNames) as SqlRow[];
  for (const row of attachedObjects) {
    const table = text(row, "tbl_name");
    const type = text(row, "type");
    const name = text(row, "name");
    if (!REGISTRY_OWNED_AUXILIARY_OBJECTS.has(`${type}\0${name}`)) {
      throw new RegistryError(
        "UNSUPPORTED_SCHEMA",
        `unexpected ${type} ${name} is attached to platform registry table ${table}`,
      );
    }
  }
  const schema = REGISTRY_SCHEMA_OBJECTS.map(([type, name]) => {
    const row = readObject.get(type, name) as SqlRow | undefined;
    if (!row) {
      throw new RegistryError("UNSUPPORTED_SCHEMA", `platform registry schema object ${name} is missing`);
    }
    return Object.freeze({
      type: text(row, "type"),
      name: text(row, "name"),
      table: text(row, "tbl_name"),
      sql: text(row, "sql"),
    });
  });
  return crypto
    .createHash("sha256")
    .update("agent-platform/registry-schema/v1\0")
    .update(canonicalJson(schema, "registrySchema"))
    .digest("hex");
}

/** Exact read-only startup assertion shared by Registry and binding authority. */
export function assertPlatformRegistrySchema(database: DatabaseSync): void {
  try {
    assertNoTemporaryAuthorityObjects(
      database,
      [...REGISTRY_OWNED_TABLE_NAMES],
      "platform registry",
    );
    assertPlatformSessionExecutionSchema(database);
    const fingerprint = database.prepare(
      `SELECT setting_value FROM platform_registry_settings
       WHERE setting_key = 'registry_schema_fingerprint'`,
    ).get() as SqlRow | undefined;
    if (!fingerprint || text(fingerprint, "setting_value") !== platformRegistrySchemaFingerprint(database)) {
      throw new RegistryError("UNSUPPORTED_SCHEMA", "platform registry schema fingerprint does not match");
    }
    const foreignKeyErrors = database.prepare("PRAGMA foreign_key_check").all();
    if (foreignKeyErrors.length > 0) {
      throw new RegistryError("UNAVAILABLE", "platform registry foreign-key integrity check failed");
    }
    const quickCheck = database.prepare("PRAGMA quick_check(1)").get() as SqlRow | undefined;
    if (!quickCheck || text(quickCheck, "quick_check") !== "ok") {
      throw new RegistryError("UNAVAILABLE", "platform registry integrity check failed");
    }
  } catch (error) {
    rethrowRegistrySchemaAssertionError(error);
  }
}

function mapOpenError(error: unknown): never {
  if (error instanceof SqliteControlPlaneError) {
    throw new RegistryError(error.code, error.message);
  }
  if (isSqliteUnavailable(error)) {
    throw new RegistryError("UNAVAILABLE", "platform registry is temporarily unavailable");
  }
  throw error;
}

class SqlitePlatformRegistry {
  readonly #db: DatabaseSync;
  readonly #identitySubjectHmacKey: Buffer | null;
  readonly #administrationSecret: Buffer | null;

  constructor(
    databasePath: string,
    options: {
      readonly identitySubjectHmacKey?: Uint8Array;
      readonly administrationSecret?: Uint8Array;
      readonly timeoutMs?: number;
    },
  ) {
    if (
      options?.identitySubjectHmacKey !== undefined &&
      (!(options.identitySubjectHmacKey instanceof Uint8Array) || options.identitySubjectHmacKey.byteLength < 32)
    ) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        "identitySubjectHmacKey must contain at least 32 bytes from a trusted secret source",
      );
    }
    this.#identitySubjectHmacKey = options.identitySubjectHmacKey === undefined
      ? null
      : Buffer.from(options.identitySubjectHmacKey);
    if (
      options.administrationSecret !== undefined &&
      (!(options.administrationSecret instanceof Uint8Array) || options.administrationSecret.byteLength < 32)
    ) {
      throw new RegistryError(
        "INVALID_ARGUMENT",
        "administrationSecret must contain at least 32 bytes from a trusted secret source",
      );
    }
    this.#administrationSecret = options.administrationSecret === undefined
      ? null
      : Buffer.from(options.administrationSecret);
    try {
      this.#db = openControlPlaneWriterDatabase(databasePath, options);
    } catch (error) {
      mapOpenError(error);
    }
    try {
      this.#migrate();
    } catch (error) {
      this.#db.close();
      throw error;
    }
  }

  close(): void {
    this.#db.close();
  }

  canonicalConfigurationDigest(schemaVersionValue: number, configuration: unknown): ConfigurationDigest {
    const schemaVersion = supportedConfigurationSchemaVersion(schemaVersionValue);
    return configurationDigest(schemaVersion, configuration);
  }

  /** Trusted asset publication. Manifests are immutable data and never host-loaded modules. */
  publishToolManifestVersion(
    attributionValue: OperationAttribution,
    agentIdValue: string,
    manifestValue: unknown,
  ): ToolManifestVersionRecord {
    const operator = attribution(attributionValue);
    const agentId = platformId("agent", agentIdValue);
    const encoded = encodeToolManifest(manifestValue);
    try {
      return this.#write(() => {
        const agent = this.#requireAgent(operator.orgId, agentId);
        if (agent.status !== "ACTIVE") {
          throw new RegistryError("AGENT_ARCHIVED", "cannot publish assets for an archived Agent");
        }
        const existing = this.#db.prepare(
          `SELECT asset_version_id FROM platform_agent_asset_versions
           WHERE org_id = ? AND agent_id = ?
             AND asset_kind = 'TOOL_MANIFEST' AND asset_digest = ?`,
        ).get(operator.orgId, agentId, encoded.digest) as SqlRow | undefined;
        if (existing) {
          return this.#requireToolManifestVersion(
            operator.orgId,
            agentId,
            platformId("toolManifestVersion", text(existing, "asset_version_id")),
          );
        }
        const assetVersionId = newPlatformId("toolManifestVersion");
        const now = sqliteNow(this.#db);
        this.#db.prepare(
          `INSERT INTO platform_tool_manifest_version_content
             (org_id, agent_id, asset_version_id, asset_kind, manifest_json)
           VALUES (?, ?, ?, 'TOOL_MANIFEST', ?)`,
        ).run(operator.orgId, agentId, assetVersionId, encoded.json);
        this.#db.prepare(
          `INSERT INTO platform_agent_asset_versions
             (org_id, agent_id, asset_version_id, asset_kind, asset_digest,
              file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms)
           VALUES (?, ?, ?, 'TOOL_MANIFEST', ?, 1, ?, ?, ?, ?)`,
        ).run(
          operator.orgId,
          agentId,
          assetVersionId,
          encoded.digest,
          encoded.byteSize,
          operator.actorId,
          operator.traceId,
          now,
        );
        this.#appendAdministrationAudit(operator, now, "TOOL_MANIFEST_VERSION_PUBLISHED", {
          agentId,
          assetVersionId,
          digest: encoded.digest,
          byteSize: encoded.byteSize,
        });
        return this.#requireToolManifestVersion(operator.orgId, agentId, assetVersionId);
      });
    } catch (error) {
      if (isUniqueConstraint(error)) {
        throw new RegistryError("ID_COLLISION", "Tool manifest or administration-audit identity collided");
      }
      throw error;
    }
  }

  /** Trusted asset publication. Inputs model only regular files; symlinks and archive extraction do not exist. */
  publishSkillVersion(
    attributionValue: OperationAttribution,
    agentIdValue: string,
    filesValue: readonly SkillVersionFileInput[],
  ): SkillVersionRecord {
    const operator = attribution(attributionValue);
    const agentId = platformId("agent", agentIdValue);
    const encoded = validateSkillVersionFiles(filesValue);
    try {
      return this.#write(() => {
        const agent = this.#requireAgent(operator.orgId, agentId);
        if (agent.status !== "ACTIVE") {
          throw new RegistryError("AGENT_ARCHIVED", "cannot publish assets for an archived Agent");
        }
        const existing = this.#db.prepare(
          `SELECT asset_version_id FROM platform_agent_asset_versions
           WHERE org_id = ? AND agent_id = ? AND asset_kind = 'SKILL' AND asset_digest = ?`,
        ).get(operator.orgId, agentId, encoded.digest) as SqlRow | undefined;
        if (existing) {
          return this.#requireSkillVersion(
            operator.orgId,
            agentId,
            platformId("skillVersion", text(existing, "asset_version_id")),
          );
        }
        const assetVersionId = newPlatformId("skillVersion");
        const now = sqliteNow(this.#db);
        const insertFile = this.#db.prepare(
          `INSERT INTO platform_skill_version_files
             (org_id, agent_id, asset_version_id, asset_kind, file_ordinal,
              file_path, file_mode, file_content, file_byte_size)
           VALUES (?, ?, ?, 'SKILL', ?, ?, ?, ?, ?)`,
        );
        encoded.files.forEach((file, ordinal) => {
          insertFile.run(
            operator.orgId,
            agentId,
            assetVersionId,
            ordinal,
            file.path,
            file.mode,
            file.content,
            file.content.byteLength,
          );
        });
        this.#db.prepare(
          `INSERT INTO platform_agent_asset_versions
             (org_id, agent_id, asset_version_id, asset_kind, asset_digest,
              file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms)
           VALUES (?, ?, ?, 'SKILL', ?, ?, ?, ?, ?, ?)`,
        ).run(
          operator.orgId,
          agentId,
          assetVersionId,
          encoded.digest,
          encoded.files.length,
          encoded.byteSize,
          operator.actorId,
          operator.traceId,
          now,
        );
        this.#appendAdministrationAudit(operator, now, "SKILL_VERSION_PUBLISHED", {
          agentId,
          assetVersionId,
          digest: encoded.digest,
          fileCount: encoded.files.length,
          byteSize: encoded.byteSize,
        });
        return this.#requireSkillVersion(operator.orgId, agentId, assetVersionId);
      });
    } catch (error) {
      if (isUniqueConstraint(error)) {
        throw new RegistryError("ID_COLLISION", "Skill version or administration-audit identity collided");
      }
      throw error;
    }
  }

  /** Trusted composition-root operation; never expose this surface to an HTTP route. */
  provisionActorIdentity(
    attributionValue: OperationAttribution,
    identityValue: VerifiedWebIdentity,
  ): ActorIdentityRecord {
    const operator = attribution(attributionValue);
    const identity = identityValue;
    const providerSubjectDigest = identitySubjectDigest(
      this.#requireIdentitySubjectHmacKey(),
      operator.orgId,
      identity.issuer,
      identity.subject,
    );
    const actorId = newPlatformId("actor");

    try {
      return this.#write(() => {
        const now = sqliteNow(this.#db);
        requireFreshIdentitySnapshot(identity, now);
        const existing = this.#db
          .prepare(
            `SELECT org_id, actor_id, issuer, provider_subject_digest, status, created_at_ms
             FROM platform_actor_identities
             WHERE org_id = ? AND issuer = ? AND provider_subject_digest = ?`,
          )
          .get(operator.orgId, identity.issuer, providerSubjectDigest) as SqlRow | undefined;
        if (existing) {
          const record = actorIdentityFromRow(existing);
          if (record.status !== "ACTIVE") {
            throw new RegistryError("FORBIDDEN", "verified identity is not eligible in this organization");
          }
          return record;
        }

        this.#db
          .prepare(
            `INSERT INTO platform_actor_identities
               (org_id, actor_id, issuer, provider_subject_digest, status,
                created_by_service_id, created_trace_id, created_at_ms,
                revoked_by_service_id, revoked_trace_id, revoked_at_ms)
             VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?, ?, NULL, NULL, NULL)`,
          )
          .run(
            operator.orgId,
            actorId,
            identity.issuer,
            providerSubjectDigest,
            operator.actorId,
            operator.traceId,
            now,
          );
        this.#appendAdministrationAudit(operator, now, "ACTOR_IDENTITY_PROVISIONED", {
          actorId,
          issuer: identity.issuer,
          providerSubjectDigest,
        });
        return this.#requireActorIdentity(operator.orgId, actorId);
      });
    } catch (error) {
      if (isUniqueConstraint(error)) {
        throw new RegistryError("ID_COLLISION", "Actor or administration-audit identity collided");
      }
      throw error;
    }
  }

  /** Trusted identity callback operation; returns the bearer secret exactly once. */
  issueWebAuthSession(
    attributionValue: OperationAttribution,
    identityValue: VerifiedWebIdentity,
  ): IssuedWebAuthSession {
    const operator = attribution(attributionValue);
    const identity = identityValue;
    const providerSubjectDigest = identitySubjectDigest(
      this.#requireIdentitySubjectHmacKey(),
      operator.orgId,
      identity.issuer,
      identity.subject,
    );
    const authSessionId = newPlatformId("authSession");
    const credential = newWebAuthCredential();
    const tokenDigest = webAuthTokenDigest(credential.token);

    try {
      return this.#write(() => {
        const now = sqliteNow(this.#db);
        requireFreshIdentitySnapshot(identity, now);
        const actor = this.#db
          .prepare(
            `SELECT org_id, actor_id, issuer, provider_subject_digest, status, created_at_ms
             FROM platform_actor_identities
             WHERE org_id = ? AND issuer = ? AND provider_subject_digest = ?`,
          )
          .get(operator.orgId, identity.issuer, providerSubjectDigest) as SqlRow | undefined;
        if (!actor) {
          throw new RegistryError("FORBIDDEN", "verified identity has not been invited");
        }
        const actorRecord = actorIdentityFromRow(actor);
        if (actorRecord.status !== "ACTIVE") {
          throw new RegistryError("FORBIDDEN", "verified identity is not active");
        }

        this.#db
          .prepare(
            `INSERT INTO web_auth_sessions
               (org_id, auth_session_id, token_digest, actor_id, issuer,
                verified_at_ms, expires_at_ms, created_by_service_id, created_trace_id,
                created_at_ms, revoked_by_service_id, revoked_trace_id, revoked_at_ms)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL)`,
          )
          .run(
            operator.orgId,
            authSessionId,
            tokenDigest,
            actorRecord.actorId,
            identity.issuer,
            identity.verifiedAtMs,
            identity.expiresAtMs,
            operator.actorId,
            operator.traceId,
            now,
          );
        const insertSubject = this.#db.prepare(
          `INSERT INTO web_auth_session_subjects
             (org_id, auth_session_id, subject_kind, issuer, subject_id)
           VALUES (?, ?, ?, ?, ?)`,
        );
        for (const group of identity.groups) {
          insertSubject.run(operator.orgId, authSessionId, "GROUP", identity.issuer, group);
        }
        for (const role of identity.roles) {
          insertSubject.run(operator.orgId, authSessionId, "ROLE", identity.issuer, role);
        }
        this.#appendAdministrationAudit(operator, now, "WEB_AUTH_SESSION_ISSUED", {
          actorId: actorRecord.actorId,
          authSessionId,
          expiresAtMs: identity.expiresAtMs,
        });
        return Object.freeze({
          authSessionId,
          credential,
          actorId: actorRecord.actorId,
          expiresAtMs: identity.expiresAtMs,
        });
      });
    } catch (error) {
      if (isUniqueConstraint(error)) {
        throw new RegistryError("ID_COLLISION", "Web auth-session or administration-audit identity collided");
      }
      throw error;
    }
  }

  /** Trusted composition-root operation; current requests observe revocation transactionally. */
  revokeWebAuthSession(
    attributionValue: OperationAttribution,
    authSessionIdValue: string,
  ): void {
    const operator = attribution(attributionValue);
    const authSessionId = platformId("authSession", authSessionIdValue);
    this.#write(() => {
      const now = sqliteNow(this.#db);
      const changed = this.#db
        .prepare(
          `UPDATE web_auth_sessions
           SET revoked_by_service_id = ?, revoked_trace_id = ?, revoked_at_ms = ?
           WHERE org_id = ? AND auth_session_id = ? AND revoked_at_ms IS NULL`,
        )
        .run(operator.actorId, operator.traceId, now, operator.orgId, authSessionId);
      if (changed.changes === 1) {
        this.#appendAdministrationAudit(operator, now, "WEB_AUTH_SESSION_REVOKED", { authSessionId });
      }
    });
  }

  /** Trusted identity-directory operation; revocation invalidates every bearer session immediately. */
  revokeActorIdentity(
    attributionValue: OperationAttribution,
    actorIdValue: string,
  ): ActorIdentityRecord {
    const operator = attribution(attributionValue);
    const actorId = platformId("actor", actorIdValue);
    return this.#write(() => {
      const existing = this.#requireActorIdentity(operator.orgId, actorId);
      if (existing.status === "REVOKED") return existing;

      const now = sqliteNow(this.#db);
      const changed = this.#db
        .prepare(
          `UPDATE platform_actor_identities
           SET status = 'REVOKED', revoked_by_service_id = ?, revoked_trace_id = ?, revoked_at_ms = ?
           WHERE org_id = ? AND actor_id = ? AND status = 'ACTIVE'`,
        )
        .run(operator.actorId, operator.traceId, now, operator.orgId, actorId);
      if (changed.changes !== 1) {
        throw new RegistryError("UNAVAILABLE", "Actor identity revocation lost its transaction");
      }
      this.#appendAdministrationAudit(operator, now, "ACTOR_IDENTITY_REVOKED", { actorId });
      return this.#requireActorIdentity(operator.orgId, actorId);
    });
  }

  /** Trusted Web-application policy operation. Conversation shape remains application-owned. */
  provisionWebConversation(
    attributionValue: OperationAttribution,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly active: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    const operator = attribution(attributionValue);
    const applicationId = requiredText(input?.applicationId, "applicationId");
    const conversationId = requiredText(input?.conversationId, "conversationId");
    if (typeof input?.active !== "boolean") {
      throw new RegistryError("INVALID_ARGUMENT", "active must be boolean");
    }
    const expectedRowVersion = nonNegativeInteger(input?.expectedRowVersion, "expectedRowVersion");
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const rowVersion = this.#writePolicyRevision(
        expectedRowVersion,
        () => this.#db.prepare(
          `INSERT INTO web_conversations
             (org_id, application_id, conversation_id, status, row_version,
              updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms)
           VALUES (?, ?, ?, ?, 1, ?, ?, ?, ?)
           ON CONFLICT (org_id, application_id, conversation_id) DO NOTHING`,
        ).run(
          operator.orgId,
          applicationId,
          conversationId,
          input.active ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          now,
        ).changes,
        () => this.#db.prepare(
          `UPDATE web_conversations
           SET status = ?, row_version = row_version + 1,
               updated_by_service_id = ?, updated_trace_id = ?, updated_at_ms = ?
           WHERE org_id = ? AND application_id = ? AND conversation_id = ?
             AND row_version = ?`,
        ).run(
          input.active ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          operator.orgId,
          applicationId,
          conversationId,
          expectedRowVersion,
        ).changes,
      );
      this.#appendAdministrationAudit(operator, now, "WEB_CONVERSATION_POLICY_SET", {
        active: input.active,
        applicationId,
        conversationId,
        rowVersion,
      });
      return Object.freeze({ rowVersion });
    });
  }

  setConversationAgentAllowlist(
    attributionValue: OperationAttribution,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly agentId: string;
      readonly allowed: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    const operator = attribution(attributionValue);
    const applicationId = requiredText(input?.applicationId, "applicationId");
    const conversationId = requiredText(input?.conversationId, "conversationId");
    const agentId = platformId("agent", input?.agentId);
    if (typeof input?.allowed !== "boolean") {
      throw new RegistryError("INVALID_ARGUMENT", "allowed must be boolean");
    }
    const expectedRowVersion = nonNegativeInteger(input?.expectedRowVersion, "expectedRowVersion");
    return this.#write(() => {
      this.#requireAgent(operator.orgId, agentId);
      this.#requireActiveConversation(operator.orgId, applicationId, conversationId);
      const now = sqliteNow(this.#db);
      const rowVersion = this.#writePolicyRevision(
        expectedRowVersion,
        () => this.#db.prepare(
          `INSERT INTO web_conversation_agents
             (org_id, application_id, conversation_id, agent_id, status, row_version,
              updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms)
           VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
           ON CONFLICT (org_id, application_id, conversation_id, agent_id) DO NOTHING`,
        ).run(
          operator.orgId,
          applicationId,
          conversationId,
          agentId,
          input.allowed ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          now,
        ).changes,
        () => this.#db.prepare(
          `UPDATE web_conversation_agents
           SET status = ?, row_version = row_version + 1,
               updated_by_service_id = ?, updated_trace_id = ?, updated_at_ms = ?
           WHERE org_id = ? AND application_id = ? AND conversation_id = ?
             AND agent_id = ? AND row_version = ?`,
        ).run(
          input.allowed ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          operator.orgId,
          applicationId,
          conversationId,
          agentId,
          expectedRowVersion,
        ).changes,
      );
      this.#appendAdministrationAudit(operator, now, "CONVERSATION_AGENT_ALLOWLIST_SET", {
        agentId,
        allowed: input.allowed,
        applicationId,
        conversationId,
        rowVersion,
      });
      return Object.freeze({ rowVersion });
    });
  }

  setInteractionActionGrant(
    attributionValue: OperationAttribution,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly agentId: string;
      readonly action: InteractionAction;
      readonly subject: EntitlementSubject;
      readonly granted: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    const operator = attribution(attributionValue);
    const applicationId = requiredText(input?.applicationId, "applicationId");
    const conversationId = requiredText(input?.conversationId, "conversationId");
    const agentId = platformId("agent", input?.agentId);
    const action = interactionAction(input?.action);
    const subject = entitlementSubject(input?.subject);
    if (typeof input?.granted !== "boolean") {
      throw new RegistryError("INVALID_ARGUMENT", "granted must be boolean");
    }
    const expectedRowVersion = nonNegativeInteger(input?.expectedRowVersion, "expectedRowVersion");
    return this.#write(() => {
      this.#requireActiveConversationAgent(operator.orgId, applicationId, conversationId, agentId);
      this.#requireProvisionedSubject(operator.orgId, subject);
      const now = sqliteNow(this.#db);
      const rowVersion = this.#writePolicyRevision(
        expectedRowVersion,
        () => this.#db.prepare(
          `INSERT INTO web_interaction_action_grants
             (org_id, application_id, conversation_id, agent_id, action,
              subject_kind, subject_issuer, subject_id, status, row_version,
              updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
           ON CONFLICT (
             org_id, application_id, conversation_id, agent_id, action,
             subject_kind, subject_issuer, subject_id
           ) DO NOTHING`,
        ).run(
          operator.orgId,
          applicationId,
          conversationId,
          agentId,
          action,
          subject.kind,
          subject.issuer,
          subject.id,
          input.granted ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          now,
        ).changes,
        () => this.#db.prepare(
          `UPDATE web_interaction_action_grants
           SET status = ?, row_version = row_version + 1,
               updated_by_service_id = ?, updated_trace_id = ?, updated_at_ms = ?
           WHERE org_id = ? AND application_id = ? AND conversation_id = ?
             AND agent_id = ? AND action = ? AND subject_kind = ?
             AND subject_issuer = ? AND subject_id = ? AND row_version = ?`,
        ).run(
          input.granted ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          operator.orgId,
          applicationId,
          conversationId,
          agentId,
          action,
          subject.kind,
          subject.issuer,
          subject.id,
          expectedRowVersion,
        ).changes,
      );
      this.#appendAdministrationAudit(operator, now, "INTERACTION_ACTION_GRANT_SET", {
        action,
        agentId,
        applicationId,
        conversationId,
        granted: input.granted,
        rowVersion,
        subject,
      });
      return Object.freeze({ rowVersion });
    });
  }

  setOrganizationAgentCreateGrant(
    attributionValue: OperationAttribution,
    input: {
      readonly subject: EntitlementSubject;
      readonly granted: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    const operator = attribution(attributionValue);
    const subject = entitlementSubject(input?.subject);
    if (typeof input?.granted !== "boolean") {
      throw new RegistryError("INVALID_ARGUMENT", "granted must be boolean");
    }
    const expectedRowVersion = nonNegativeInteger(input?.expectedRowVersion, "expectedRowVersion");
    return this.#write(() => {
      this.#requireProvisionedSubject(operator.orgId, subject);
      const now = sqliteNow(this.#db);
      const rowVersion = this.#writePolicyRevision(
        expectedRowVersion,
        () => this.#db.prepare(
          `INSERT INTO platform_org_admin_action_grants
             (org_id, action, subject_kind, subject_issuer, subject_id, status, row_version,
              updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms)
           VALUES (?, 'AGENT_CREATE', ?, ?, ?, ?, 1, ?, ?, ?, ?)
           ON CONFLICT (org_id, action, subject_kind, subject_issuer, subject_id) DO NOTHING`,
        ).run(
          operator.orgId,
          subject.kind,
          subject.issuer,
          subject.id,
          input.granted ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          now,
        ).changes,
        () => this.#db.prepare(
          `UPDATE platform_org_admin_action_grants
           SET status = ?, row_version = row_version + 1,
               updated_by_service_id = ?, updated_trace_id = ?, updated_at_ms = ?
           WHERE org_id = ? AND action = 'AGENT_CREATE' AND subject_kind = ?
             AND subject_issuer = ? AND subject_id = ? AND row_version = ?`,
        ).run(
          input.granted ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          operator.orgId,
          subject.kind,
          subject.issuer,
          subject.id,
          expectedRowVersion,
        ).changes,
      );
      this.#appendAdministrationAudit(operator, now, "ORG_AGENT_CREATE_GRANT_SET", {
        granted: input.granted,
        rowVersion,
        subject,
      });
      return Object.freeze({ rowVersion });
    });
  }

  setAgentAdministrationGrant(
    attributionValue: OperationAttribution,
    input: {
      readonly agentId: string;
      readonly action: Exclude<AgentAdministrationAction, "AGENT_CREATE">;
      readonly subject: EntitlementSubject;
      readonly granted: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    const operator = attribution(attributionValue);
    const agentId = platformId("agent", input?.agentId);
    const action = administrationAction(input?.action);
    if (action === "AGENT_CREATE") {
      throw new RegistryError("INVALID_ARGUMENT", "AGENT_CREATE is an organization-scoped grant");
    }
    const subject = entitlementSubject(input?.subject);
    if (typeof input?.granted !== "boolean") {
      throw new RegistryError("INVALID_ARGUMENT", "granted must be boolean");
    }
    const expectedRowVersion = nonNegativeInteger(input?.expectedRowVersion, "expectedRowVersion");
    return this.#write(() => {
      this.#requireAgent(operator.orgId, agentId);
      this.#requireProvisionedSubject(operator.orgId, subject);
      const now = sqliteNow(this.#db);
      const rowVersion = this.#writePolicyRevision(
        expectedRowVersion,
        () => this.#db.prepare(
          `INSERT INTO platform_agent_admin_action_grants
             (org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
              status, row_version, updated_by_service_id, updated_trace_id,
              created_at_ms, updated_at_ms)
           VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
           ON CONFLICT (org_id, agent_id, action, subject_kind, subject_issuer, subject_id)
           DO NOTHING`,
        ).run(
          operator.orgId,
          agentId,
          action,
          subject.kind,
          subject.issuer,
          subject.id,
          input.granted ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          now,
        ).changes,
        () => this.#db.prepare(
          `UPDATE platform_agent_admin_action_grants
           SET status = ?, row_version = row_version + 1,
               updated_by_service_id = ?, updated_trace_id = ?, updated_at_ms = ?
           WHERE org_id = ? AND agent_id = ? AND action = ? AND subject_kind = ?
             AND subject_issuer = ? AND subject_id = ? AND row_version = ?`,
        ).run(
          input.granted ? "ACTIVE" : "REVOKED",
          operator.actorId,
          operator.traceId,
          now,
          operator.orgId,
          agentId,
          action,
          subject.kind,
          subject.issuer,
          subject.id,
          expectedRowVersion,
        ).changes,
      );
      this.#appendAdministrationAudit(operator, now, "AGENT_ADMIN_ACTION_GRANT_SET", {
        action,
        agentId,
        granted: input.granted,
        rowVersion,
        subject,
      });
      return Object.freeze({ rowVersion });
    });
  }

  readWebConversationPolicy(
    orgIdValue: string,
    input: { readonly applicationId: string; readonly conversationId: string },
  ): WebConversationPolicyRecord | null {
    const orgId = requiredText(orgIdValue, "orgId");
    const applicationId = requiredText(input?.applicationId, "applicationId");
    const conversationId = requiredText(input?.conversationId, "conversationId");
    return this.#read(() => {
      const row = this.#db
        .prepare(
          `SELECT org_id, application_id, conversation_id, status, row_version,
                  updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
           FROM web_conversations
           WHERE org_id = ? AND application_id = ? AND conversation_id = ?`,
        )
        .get(orgId, applicationId, conversationId) as SqlRow | undefined;
      if (!row) return null;
      return Object.freeze({
        ...policyMetadataFromRow(row),
        applicationId: text(row, "application_id"),
        conversationId: text(row, "conversation_id"),
      });
    });
  }

  readConversationAgentAllowlist(
    orgIdValue: string,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly agentId: string;
    },
  ): ConversationAgentAllowlistRecord | null {
    const orgId = requiredText(orgIdValue, "orgId");
    const applicationId = requiredText(input?.applicationId, "applicationId");
    const conversationId = requiredText(input?.conversationId, "conversationId");
    const agentId = platformId("agent", input?.agentId);
    return this.#read(() => {
      const row = this.#db
        .prepare(
          `SELECT org_id, application_id, conversation_id, agent_id, status, row_version,
                  updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
           FROM web_conversation_agents
           WHERE org_id = ? AND application_id = ? AND conversation_id = ? AND agent_id = ?`,
        )
        .get(orgId, applicationId, conversationId, agentId) as SqlRow | undefined;
      if (!row) return null;
      return Object.freeze({
        ...policyMetadataFromRow(row),
        applicationId: text(row, "application_id"),
        conversationId: text(row, "conversation_id"),
        agentId: platformId("agent", text(row, "agent_id")),
      });
    });
  }

  readInteractionActionGrant(
    orgIdValue: string,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly agentId: string;
      readonly action: InteractionAction;
      readonly subject: EntitlementSubject;
    },
  ): InteractionActionGrantRecord | null {
    const orgId = requiredText(orgIdValue, "orgId");
    const applicationId = requiredText(input?.applicationId, "applicationId");
    const conversationId = requiredText(input?.conversationId, "conversationId");
    const agentId = platformId("agent", input?.agentId);
    const action = interactionAction(input?.action);
    const subject = entitlementSubject(input?.subject);
    return this.#read(() => {
      const row = this.#db
        .prepare(
          `SELECT org_id, application_id, conversation_id, agent_id, action,
                  subject_kind, subject_issuer, subject_id, status, row_version,
                  updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
           FROM web_interaction_action_grants
           WHERE org_id = ? AND application_id = ? AND conversation_id = ?
             AND agent_id = ? AND action = ? AND subject_kind = ?
             AND subject_issuer = ? AND subject_id = ?`,
        )
        .get(
          orgId,
          applicationId,
          conversationId,
          agentId,
          action,
          subject.kind,
          subject.issuer,
          subject.id,
        ) as SqlRow | undefined;
      if (!row) return null;
      return Object.freeze({
        ...policyMetadataFromRow(row),
        applicationId: text(row, "application_id"),
        conversationId: text(row, "conversation_id"),
        agentId: platformId("agent", text(row, "agent_id")),
        action: interactionAction(text(row, "action")),
        subject: policySubjectFromRow(row),
      });
    });
  }

  readOrganizationAgentCreateGrant(
    orgIdValue: string,
    input: { readonly subject: EntitlementSubject },
  ): OrganizationAgentCreateGrantRecord | null {
    const orgId = requiredText(orgIdValue, "orgId");
    const subject = entitlementSubject(input?.subject);
    return this.#read(() => {
      const row = this.#db
        .prepare(
          `SELECT org_id, action, subject_kind, subject_issuer, subject_id, status, row_version,
                  updated_by_service_id, updated_trace_id, created_at_ms, updated_at_ms
           FROM platform_org_admin_action_grants
           WHERE org_id = ? AND action = 'AGENT_CREATE' AND subject_kind = ?
             AND subject_issuer = ? AND subject_id = ?`,
        )
        .get(orgId, subject.kind, subject.issuer, subject.id) as SqlRow | undefined;
      if (!row) return null;
      if (text(row, "action") !== "AGENT_CREATE") {
        throw new Error("corrupt registry row: invalid organization administration action");
      }
      return Object.freeze({
        ...policyMetadataFromRow(row),
        action: "AGENT_CREATE" as const,
        subject: policySubjectFromRow(row),
      });
    });
  }

  readAgentAdministrationGrant(
    orgIdValue: string,
    input: {
      readonly agentId: string;
      readonly action: Exclude<AgentAdministrationAction, "AGENT_CREATE">;
      readonly subject: EntitlementSubject;
    },
  ): AgentAdministrationGrantRecord | null {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", input?.agentId);
    const action = administrationAction(input?.action);
    if (action === "AGENT_CREATE") {
      throw new RegistryError("INVALID_ARGUMENT", "AGENT_CREATE is an organization-scoped grant");
    }
    const subject = entitlementSubject(input?.subject);
    return this.#read(() => {
      const row = this.#db
        .prepare(
          `SELECT org_id, agent_id, action, subject_kind, subject_issuer, subject_id,
                  status, row_version, updated_by_service_id, updated_trace_id,
                  created_at_ms, updated_at_ms
           FROM platform_agent_admin_action_grants
           WHERE org_id = ? AND agent_id = ? AND action = ? AND subject_kind = ?
             AND subject_issuer = ? AND subject_id = ?`,
        )
        .get(orgId, agentId, action, subject.kind, subject.issuer, subject.id) as SqlRow | undefined;
      if (!row) return null;
      const storedAction = administrationAction(text(row, "action"));
      if (storedAction === "AGENT_CREATE") {
        throw new Error("corrupt registry row: invalid Agent administration action");
      }
      return Object.freeze({
        ...policyMetadataFromRow(row),
        agentId: platformId("agent", text(row, "agent_id")),
        action: storedAction,
        subject: policySubjectFromRow(row),
      });
    });
  }

  webCreateAgent(
    credential: WebAuthCredential,
    input: { readonly displayName: string },
  ): AuthorizedOperationResult<AgentRecord> {
    const displayName = requiredText(input?.displayName, "displayName", MAX_DISPLAY_NAME_BYTES);
    const agentId = newPlatformId("agent");
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const grant = this.#requireOrganizationAdminGrant(auth, "AGENT_CREATE");
      const assertionId = this.#appendActorAssertion(auth, traceId, now, {
        action: "AGENT_CREATE",
        applicationId: null,
        conversationId: null,
        agentId,
        sessionId: null,
        conversationRowVersion: null,
        allowlistRowVersion: null,
        grant,
      });
      const value = this.#createAgentTx(
        { orgId: auth.orgId, actorId: auth.actorId, actorAssertionId: assertionId, traceId },
        agentId,
        displayName,
      );
      return Object.freeze({ value, actorAssertionId: assertionId, traceId });
    });
  }

  webPublishConfiguration(
    credential: WebAuthCredential,
    agentIdValue: string,
    input: {
      readonly expectedAgentRowVersion: number;
      readonly schemaVersion: number;
      readonly configuration: unknown;
    },
  ): AuthorizedOperationResult<AgentConfigurationRecord> {
    const agentId = platformId("agent", agentIdValue);
    const expectedAgentRowVersion = positiveInteger(
      input?.expectedAgentRowVersion,
      "expectedAgentRowVersion",
    );
    const schemaVersion = supportedConfigurationSchemaVersion(input?.schemaVersion);
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const grant = this.#requireAgentAdministrationGrant(auth, agentId, "CONFIG_PUBLISH");
      const encoded = configurationDigest(schemaVersion, input?.configuration);
      const assertionId = this.#appendActorAssertion(auth, traceId, now, {
        action: "CONFIG_PUBLISH",
        applicationId: null,
        conversationId: null,
        agentId,
        sessionId: null,
        conversationRowVersion: null,
        allowlistRowVersion: null,
        grant,
      });
      const value = this.#publishConfigurationTx(
        { orgId: auth.orgId, actorId: auth.actorId, actorAssertionId: assertionId, traceId },
        agentId,
        expectedAgentRowVersion,
        schemaVersion,
        encoded,
      );
      return Object.freeze({ value, actorAssertionId: assertionId, traceId });
    });
  }

  webRollbackConfiguration(
    credential: WebAuthCredential,
    agentIdValue: string,
    input: {
      readonly targetVersion: number;
      readonly expectedAgentRowVersion: number;
    },
  ): AuthorizedOperationResult<AgentRecord> {
    const agentId = platformId("agent", agentIdValue);
    const targetVersion = positiveInteger(input?.targetVersion, "targetVersion");
    const expectedAgentRowVersion = positiveInteger(
      input?.expectedAgentRowVersion,
      "expectedAgentRowVersion",
    );
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const grant = this.#requireAgentAdministrationGrant(auth, agentId, "CONFIG_ROLLBACK");
      const assertionId = this.#appendActorAssertion(auth, traceId, now, {
        action: "CONFIG_ROLLBACK",
        applicationId: null,
        conversationId: null,
        agentId,
        sessionId: null,
        conversationRowVersion: null,
        allowlistRowVersion: null,
        grant,
      });
      const value = this.#rollbackConfigurationTx(
        { orgId: auth.orgId, actorId: auth.actorId, actorAssertionId: assertionId, traceId },
        agentId,
        targetVersion,
        expectedAgentRowVersion,
      );
      return Object.freeze({ value, actorAssertionId: assertionId, traceId });
    });
  }

  webListSelectableAgents(
    credential: WebAuthCredential,
    interactionValue: VerifiedWebInteractionContext,
  ): AgentSelectionResult {
    const { applicationId, conversationId } = interactionValue;
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const conversationRowVersion = this.#requireActiveConversation(
        auth.orgId,
        applicationId,
        conversationId,
      );
      const allowlisted = this.#db
        .prepare(
          `SELECT agent_id, row_version
           FROM web_conversation_agents
           WHERE org_id = ? AND application_id = ? AND conversation_id = ? AND status = 'ACTIVE'
           ORDER BY agent_id`,
        )
        .all(auth.orgId, applicationId, conversationId) as SqlRow[];
      const value: SelectableAgent[] = [];
      for (const row of allowlisted) {
        const agentId = platformId("agent", text(row, "agent_id"));
        let grant: MatchedGrant;
        try {
          grant = this.#requireInteractionGrant(
            auth,
            applicationId,
            conversationId,
            agentId,
            "AGENT_SELECT",
          ).grant;
        } catch (error) {
          if (error instanceof RegistryError && error.code === "FORBIDDEN") continue;
          throw error;
        }
        const actorAssertionId = this.#appendActorAssertion(auth, traceId, now, {
          action: "AGENT_SELECT",
          applicationId,
          conversationId,
          agentId,
          sessionId: null,
          conversationRowVersion,
          allowlistRowVersion: integer(row, "row_version"),
          grant,
        });
        value.push(Object.freeze({
          agent: webAgentSummary(this.#requireAgent(auth.orgId, agentId)),
          actorAssertionId,
        }));
      }
      return Object.freeze({ value: Object.freeze(value), traceId });
    });
  }

  webCreateSession(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
    },
    input: { readonly title?: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const { applicationId, conversationId } = scope.interaction;
    const agentId = platformId("agent", scope?.agentId);
    const title = optionalText(input?.title, "title", MAX_SESSION_TITLE_BYTES);
    const sessionId = newPlatformId("session");
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const { conversationRowVersion, allowlistRowVersion, grant } = this.#requireInteractionGrant(
        auth,
        applicationId,
        conversationId,
        agentId,
        "SESSION_CREATE",
      );
      const assertionId = this.#appendActorAssertion(auth, traceId, now, {
        action: "SESSION_CREATE",
        applicationId,
        conversationId,
        agentId,
        sessionId,
        conversationRowVersion,
        allowlistRowVersion,
        grant,
      });
      const created = this.#createSessionTx(
        { orgId: auth.orgId, actorId: auth.actorId, actorAssertionId: assertionId, traceId },
        agentId,
        sessionId,
        applicationId,
        conversationId,
        title,
      );
      return Object.freeze({
        value: webSessionSummary(created),
        actorAssertionId: assertionId,
        traceId,
      });
    });
  }

  webListSessions(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
    },
  ): AuthorizedOperationResult<readonly WebSessionSummary[]> {
    const { applicationId, conversationId } = scope.interaction;
    const agentId = platformId("agent", scope?.agentId);
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const { conversationRowVersion, allowlistRowVersion, grant } = this.#requireInteractionGrant(
        auth,
        applicationId,
        conversationId,
        agentId,
        "SESSION_LIST",
      );
      const assertionId = this.#appendActorAssertion(auth, traceId, now, {
        action: "SESSION_LIST",
        applicationId,
        conversationId,
        agentId,
        sessionId: null,
        conversationRowVersion,
        allowlistRowVersion,
        grant,
      });
      const value = Object.freeze(
        (this.#db
          .prepare(
            `SELECT session.org_id, session.agent_id, session.session_id,
                    session.title, session.status, session.created_config_version,
                    session.created_by_actor_id, session.created_by_actor_assertion_id,
                    session.created_trace_id, session.created_at_ms,
                    session.archived_by_actor_id, session.archived_by_actor_assertion_id,
                    session.archived_trace_id, session.archived_at_ms
             FROM platform_sessions session
             JOIN web_session_bindings binding
               ON binding.org_id = session.org_id
              AND binding.agent_id = session.agent_id
              AND binding.session_id = session.session_id
             WHERE session.org_id = ? AND session.agent_id = ?
               AND binding.application_id = ? AND binding.conversation_id = ?
             ORDER BY session.created_at_ms, session.session_id`,
          )
          .all(auth.orgId, agentId, applicationId, conversationId) as SqlRow[])
          .map(sessionFromRow)
          .map(webSessionSummary),
      );
      return Object.freeze({ value, actorAssertionId: assertionId, traceId });
    });
  }

  webOpenSession(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_OPEN");
  }

  webAuthorizeSessionMessage(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_MESSAGE");
  }

  webAuthorizeSessionUpload(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_UPLOAD");
  }

  webAuthorizeSessionDownload(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_DOWNLOAD");
  }

  webAuthorizeSessionStatus(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_STATUS");
  }

  webAuthorizeSessionResume(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_RESUME");
  }

  webAuthorizeSessionAbort(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_ABORT");
  }

  webAuthorizeSessionRestore(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    return this.#webSessionRead(credential, scope, "SESSION_RESTORE");
  }

  webArchiveSession(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const { applicationId, conversationId } = scope.interaction;
    const agentId = platformId("agent", scope?.agentId);
    const sessionId = platformId("session", scope?.sessionId);
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const { conversationRowVersion, allowlistRowVersion, grant } = this.#requireInteractionGrant(
        auth,
        applicationId,
        conversationId,
        agentId,
        "SESSION_ARCHIVE",
      );
      this.#requireWebSession(
        auth.orgId,
        agentId,
        sessionId,
        applicationId,
        conversationId,
      );
      const assertionId = this.#appendActorAssertion(auth, traceId, now, {
        action: "SESSION_ARCHIVE",
        applicationId,
        conversationId,
        agentId,
        sessionId,
        conversationRowVersion,
        allowlistRowVersion,
        grant,
      });
      const archived = this.#archiveSessionTx(
        { orgId: auth.orgId, actorId: auth.actorId, actorAssertionId: assertionId, traceId },
        agentId,
        sessionId,
        applicationId,
        conversationId,
      );
      return Object.freeze({
        value: webSessionSummary(archived),
        actorAssertionId: assertionId,
        traceId,
      });
    });
  }

  getAgent(orgIdValue: string, agentIdValue: string): AgentRecord {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    return this.#read(() => this.#requireAgent(orgId, agentId));
  }

  listAgents(orgIdValue: string): readonly AgentRecord[] {
    const orgId = requiredText(orgIdValue, "orgId");
    return this.#read(() =>
      Object.freeze(
        (this.#db
          .prepare(
            `SELECT org_id, agent_id, display_name, status, current_config_version, row_version,
                    created_by_actor_id, created_by_actor_assertion_id,
                    created_trace_id, created_at_ms, updated_at_ms
             FROM platform_agents WHERE org_id = ? ORDER BY created_at_ms, agent_id`,
          )
          .all(orgId) as SqlRow[]).map(agentFromRow),
      ),
    );
  }

  getConfiguration(orgIdValue: string, agentIdValue: string, configVersionValue: number): AgentConfigurationRecord {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    const configVersion = positiveInteger(configVersionValue, "configVersion");
    return this.#read(() => this.#requireConfiguration(orgId, agentId, configVersion));
  }

  getToolManifestVersion(
    orgIdValue: string,
    agentIdValue: string,
    assetVersionIdValue: string,
  ): ToolManifestVersionRecord {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    const assetVersionId = platformId("toolManifestVersion", assetVersionIdValue);
    return this.#read(() => this.#requireToolManifestVersion(orgId, agentId, assetVersionId));
  }

  getSkillVersion(
    orgIdValue: string,
    agentIdValue: string,
    assetVersionIdValue: string,
  ): SkillVersionRecord {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    const assetVersionId = platformId("skillVersion", assetVersionIdValue);
    return this.#read(() => this.#requireSkillVersion(orgId, agentId, assetVersionId));
  }

  resolveConfigurationAssets(
    orgIdValue: string,
    agentIdValue: string,
    configVersionValue: number,
    expectedConfigDigestValue: string,
  ): ResolvedAgentConfiguration {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    const configVersion = positiveInteger(configVersionValue, "configVersion");
    if (
      typeof expectedConfigDigestValue !== "string" ||
      !/^[a-f0-9]{64}$/.test(expectedConfigDigestValue)
    ) {
      throw new RegistryError("INVALID_ARGUMENT", "expectedConfigDigest must be a lowercase SHA-256 digest");
    }
    return this.#read(() => {
      const configurationRecord = this.#requireConfiguration(orgId, agentId, configVersion);
      if (configurationRecord.digest !== expectedConfigDigestValue) {
        throw new RegistryError(
          "REVISION_CONFLICT",
          "requested Agent configuration digest does not match the immutable version",
        );
      }
      const toolManifests = Object.freeze(
        configurationRecord.configuration.tools.manifests.map((assetVersionId) =>
          this.#requireToolManifestVersion(orgId, agentId, assetVersionId)
        ),
      );
      const skills = Object.freeze(
        configurationRecord.configuration.skills.map((assetVersionId) =>
          this.#requireSkillVersion(orgId, agentId, assetVersionId)
        ),
      );
      validateConfigurationAssetSet(configurationRecord.configuration, toolManifests, skills);
      const resolvedBundleDigest = resolvedAgentConfigurationDigest({
        configDigest: configurationRecord.digest,
        configVersion: configurationRecord.configVersion,
        toolManifests,
        skills,
      });
      return Object.freeze({
        orgId,
        agentId,
        configVersion,
        configDigest: configurationRecord.digest,
        resolvedBundleDigest,
        configurationRecord,
        toolManifests,
        skills,
      });
    });
  }

  getSession(orgIdValue: string, agentIdValue: string, sessionIdValue: string): SessionRecord {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    const sessionId = platformId("session", sessionIdValue);
    return this.#read(() => this.#requireSession(orgId, agentId, sessionId));
  }

  listSessions(orgIdValue: string, agentIdValue: string): readonly SessionRecord[] {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    return this.#read(() => {
      this.#requireAgent(orgId, agentId);
      return Object.freeze(
        (this.#db
          .prepare(
            `SELECT org_id, agent_id, session_id, title, status, created_config_version,
                    created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
                    archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms
             FROM platform_sessions
             WHERE org_id = ? AND agent_id = ?
             ORDER BY created_at_ms, session_id`,
          )
          .all(orgId, agentId) as SqlRow[]).map(sessionFromRow),
      );
    });
  }

  listAuditEvents(orgIdValue: string, agentIdValue: string): readonly RegistryAuditEvent[] {
    const orgId = requiredText(orgIdValue, "orgId");
    const agentId = platformId("agent", agentIdValue);
    return this.#read(() => {
      this.#requireAgent(orgId, agentId);
      return Object.freeze(
        (this.#db
          .prepare(
            `SELECT event_sequence, event_id, org_id, agent_id, session_id, config_version,
                    action, actor_id, actor_assertion_id, trace_id, payload_json, created_at_ms
             FROM platform_audit_events
             WHERE org_id = ? AND agent_id = ?
             ORDER BY event_sequence`,
          )
          .all(orgId, agentId) as SqlRow[]).map(auditFromRow),
      );
    });
  }

  #migrate(): void {
    this.#write(() => {
      this.#db.exec(`
        CREATE TABLE IF NOT EXISTS platform_schema_migrations (
          component TEXT NOT NULL,
          version INTEGER NOT NULL CHECK (version > 0),
          applied_at_ms INTEGER NOT NULL,
          PRIMARY KEY (component, version)
        ) STRICT;
      `);
      const row = this.#db
        .prepare(
          `SELECT COALESCE(MAX(version), 0) AS version
           FROM platform_schema_migrations WHERE component = 'registry'`,
        )
        .get() as SqlRow | undefined;
      const version = row ? integer(row, "version") : 0;
      if (version !== 0 && version !== PLATFORM_REGISTRY_SCHEMA_VERSION) {
        throw new RegistryError(
          "UNSUPPORTED_SCHEMA",
          `unsupported platform registry schema version ${version}; fresh schema ${PLATFORM_REGISTRY_SCHEMA_VERSION} is required`,
        );
      }
      if (version === PLATFORM_REGISTRY_SCHEMA_VERSION) {
        this.#requireExactSchema();
        if (this.#identitySubjectHmacKey !== null) this.#requireIdentitySubjectKey();
        if (this.#administrationSecret !== null) this.#requireAdministrationSecret();
        return;
      }
      if (this.#administrationSecret === null || this.#identitySubjectHmacKey === null) {
        throw new RegistryError(
          "ADMINISTRATION_AUTHORITY_REQUIRED",
          "trusted administration and identity authorities must initialize the control-plane database",
        );
      }

      this.#db.exec(`
        CREATE TABLE platform_registry_settings (
          setting_key TEXT PRIMARY KEY,
          setting_value TEXT NOT NULL
        ) STRICT;

        CREATE TRIGGER platform_registry_settings_no_update
        BEFORE UPDATE ON platform_registry_settings
        BEGIN
          SELECT RAISE(ABORT, 'platform registry settings are immutable');
        END;

        CREATE TRIGGER platform_registry_settings_no_replace
        BEFORE INSERT ON platform_registry_settings
        WHEN EXISTS (
          SELECT 1 FROM platform_registry_settings WHERE setting_key = NEW.setting_key
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform registry settings are immutable');
        END;

        CREATE TRIGGER platform_registry_settings_no_delete
        BEFORE DELETE ON platform_registry_settings
        BEGIN
          SELECT RAISE(ABORT, 'platform registry settings are immutable');
        END;

        CREATE TABLE platform_agents (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          display_name TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'ARCHIVED')),
          current_config_version INTEGER,
          next_config_version INTEGER NOT NULL CHECK (next_config_version > 0),
          row_version INTEGER NOT NULL CHECK (row_version > 0),
          created_by_actor_id TEXT NOT NULL,
          created_by_actor_assertion_id TEXT NOT NULL,
          created_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          PRIMARY KEY (org_id, agent_id),
          UNIQUE (created_by_actor_assertion_id),
          FOREIGN KEY (org_id, agent_id, current_config_version)
            REFERENCES platform_agent_config_versions(org_id, agent_id, config_version),
          FOREIGN KEY (created_by_actor_assertion_id)
            REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED
        ) STRICT;

        CREATE TABLE platform_agent_config_versions (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          config_version INTEGER NOT NULL CHECK (config_version > 0),
          schema_version INTEGER NOT NULL CHECK (schema_version = 1),
          configuration_digest TEXT NOT NULL CHECK (
            length(configuration_digest) = 64
            AND configuration_digest NOT GLOB '*[^0-9a-f]*'
          ),
          configuration_json TEXT NOT NULL CHECK (json_valid(configuration_json)),
          created_by_actor_id TEXT NOT NULL,
          created_by_actor_assertion_id TEXT NOT NULL,
          created_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          PRIMARY KEY (org_id, agent_id, config_version),
          UNIQUE (created_by_actor_assertion_id),
          FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
          FOREIGN KEY (created_by_actor_assertion_id)
            REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED
        ) STRICT;

        CREATE TRIGGER platform_config_versions_no_update
        BEFORE UPDATE ON platform_agent_config_versions
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent configuration versions are immutable');
        END;

        CREATE TRIGGER platform_config_versions_no_replace
        BEFORE INSERT ON platform_agent_config_versions
        WHEN EXISTS (
          SELECT 1 FROM platform_agent_config_versions
          WHERE (org_id = NEW.org_id
                 AND agent_id = NEW.agent_id
                 AND config_version = NEW.config_version)
             OR created_by_actor_assertion_id = NEW.created_by_actor_assertion_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent configuration versions are immutable');
        END;

        CREATE TRIGGER platform_config_versions_no_delete
        BEFORE DELETE ON platform_agent_config_versions
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent configuration versions are immutable');
        END;

        CREATE TABLE platform_agent_asset_versions (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          asset_version_id TEXT NOT NULL UNIQUE CHECK (
            length(asset_version_id) = 26
            AND substr(asset_version_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*'
          ),
          asset_kind TEXT NOT NULL CHECK (asset_kind IN ('TOOL_MANIFEST', 'SKILL')),
          asset_digest TEXT NOT NULL CHECK (
            length(asset_digest) = 64 AND asset_digest NOT GLOB '*[^0-9a-f]*'
          ),
          file_count INTEGER NOT NULL CHECK (file_count > 0),
          byte_size INTEGER NOT NULL CHECK (byte_size >= 0),
          created_by_service_id TEXT NOT NULL,
          created_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          PRIMARY KEY (org_id, agent_id, asset_version_id),
          UNIQUE (org_id, agent_id, asset_version_id, asset_kind),
          UNIQUE (org_id, agent_id, asset_version_id, asset_kind, asset_digest),
          FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
          CHECK (
            (asset_kind = 'TOOL_MANIFEST' AND substr(asset_version_id, 1, 4) = 'tmv_')
            OR (asset_kind = 'SKILL' AND substr(asset_version_id, 1, 4) = 'skv_')
          )
        ) STRICT;

        CREATE UNIQUE INDEX platform_agent_asset_versions_content_identity
          ON platform_agent_asset_versions(org_id, agent_id, asset_kind, asset_digest);

        CREATE TRIGGER platform_agent_asset_versions_no_update
        BEFORE UPDATE ON platform_agent_asset_versions
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent asset versions are immutable');
        END;

        CREATE TRIGGER platform_agent_asset_versions_no_replace
        BEFORE INSERT ON platform_agent_asset_versions
        WHEN EXISTS (
          SELECT 1 FROM platform_agent_asset_versions
          WHERE asset_version_id = NEW.asset_version_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent asset versions are immutable');
        END;

        CREATE TRIGGER platform_agent_asset_versions_no_delete
        BEFORE DELETE ON platform_agent_asset_versions
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent asset versions are immutable');
        END;

        CREATE TABLE platform_tool_manifest_version_content (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          asset_version_id TEXT NOT NULL,
          asset_kind TEXT NOT NULL CHECK (asset_kind = 'TOOL_MANIFEST'),
          manifest_json TEXT NOT NULL CHECK (json_valid(manifest_json)),
          PRIMARY KEY (org_id, agent_id, asset_version_id),
          FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
            REFERENCES platform_agent_asset_versions(org_id, agent_id, asset_version_id, asset_kind)
            DEFERRABLE INITIALLY DEFERRED
        ) STRICT;

        CREATE TRIGGER platform_tool_manifest_content_no_update
        BEFORE UPDATE ON platform_tool_manifest_version_content
        BEGIN
          SELECT RAISE(ABORT, 'platform Tool manifest content is immutable');
        END;

        CREATE TRIGGER platform_tool_manifest_content_no_replace
        BEFORE INSERT ON platform_tool_manifest_version_content
        WHEN EXISTS (
          SELECT 1 FROM platform_agent_asset_versions
          WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
            AND asset_version_id = NEW.asset_version_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform Tool manifest content is immutable');
        END;

        CREATE TRIGGER platform_tool_manifest_content_no_delete
        BEFORE DELETE ON platform_tool_manifest_version_content
        BEGIN
          SELECT RAISE(ABORT, 'platform Tool manifest content is immutable');
        END;

        CREATE TABLE platform_skill_version_files (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          asset_version_id TEXT NOT NULL,
          asset_kind TEXT NOT NULL CHECK (asset_kind = 'SKILL'),
          file_ordinal INTEGER NOT NULL CHECK (file_ordinal >= 0),
          file_path TEXT NOT NULL,
          file_mode INTEGER NOT NULL CHECK (file_mode IN (292, 365)),
          file_content BLOB NOT NULL,
          file_byte_size INTEGER NOT NULL CHECK (
            file_byte_size >= 0 AND file_byte_size = length(file_content)
          ),
          PRIMARY KEY (org_id, agent_id, asset_version_id, file_ordinal),
          UNIQUE (org_id, agent_id, asset_version_id, file_path),
          FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind)
            REFERENCES platform_agent_asset_versions(org_id, agent_id, asset_version_id, asset_kind)
            DEFERRABLE INITIALLY DEFERRED
        ) STRICT;

        CREATE TRIGGER platform_skill_version_files_no_update
        BEFORE UPDATE ON platform_skill_version_files
        BEGIN
          SELECT RAISE(ABORT, 'platform Skill version files are immutable');
        END;

        CREATE TRIGGER platform_skill_version_files_no_replace
        BEFORE INSERT ON platform_skill_version_files
        WHEN EXISTS (
          SELECT 1 FROM platform_agent_asset_versions
          WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
            AND asset_version_id = NEW.asset_version_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform Skill version files are immutable');
        END;

        CREATE TRIGGER platform_skill_version_files_no_delete
        BEFORE DELETE ON platform_skill_version_files
        BEGIN
          SELECT RAISE(ABORT, 'platform Skill version files are immutable');
        END;

        CREATE TABLE platform_agent_config_asset_refs (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          config_version INTEGER NOT NULL CHECK (config_version > 0),
          asset_kind TEXT NOT NULL CHECK (asset_kind IN ('TOOL_MANIFEST', 'SKILL')),
          asset_ordinal INTEGER NOT NULL CHECK (asset_ordinal >= 0),
          asset_version_id TEXT NOT NULL,
          asset_digest TEXT NOT NULL CHECK (
            length(asset_digest) = 64 AND asset_digest NOT GLOB '*[^0-9a-f]*'
          ),
          PRIMARY KEY (org_id, agent_id, config_version, asset_kind, asset_ordinal),
          UNIQUE (org_id, agent_id, config_version, asset_kind, asset_version_id),
          FOREIGN KEY (org_id, agent_id, config_version)
            REFERENCES platform_agent_config_versions(org_id, agent_id, config_version)
            DEFERRABLE INITIALLY DEFERRED,
          FOREIGN KEY (org_id, agent_id, asset_version_id, asset_kind, asset_digest)
            REFERENCES platform_agent_asset_versions(
              org_id, agent_id, asset_version_id, asset_kind, asset_digest
            )
        ) STRICT;

        CREATE TRIGGER platform_agent_config_asset_refs_no_update
        BEFORE UPDATE ON platform_agent_config_asset_refs
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent configuration asset references are immutable');
        END;

        CREATE TRIGGER platform_agent_config_asset_refs_no_replace
        BEFORE INSERT ON platform_agent_config_asset_refs
        WHEN EXISTS (
          SELECT 1 FROM platform_agent_config_versions
          WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
            AND config_version = NEW.config_version
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent configuration asset references are immutable');
        END;

        CREATE TRIGGER platform_agent_config_asset_refs_no_delete
        BEFORE DELETE ON platform_agent_config_asset_refs
        BEGIN
          SELECT RAISE(ABORT, 'platform Agent configuration asset references are immutable');
        END;

        CREATE TABLE platform_sessions (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          title TEXT,
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'ARCHIVED')),
          created_config_version INTEGER NOT NULL CHECK (created_config_version > 0),
          created_by_actor_id TEXT NOT NULL,
          created_by_actor_assertion_id TEXT NOT NULL,
          created_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          archived_by_actor_id TEXT,
          archived_by_actor_assertion_id TEXT,
          archived_trace_id TEXT,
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
        ) STRICT;

        CREATE TABLE platform_audit_events (
          event_sequence INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id TEXT NOT NULL UNIQUE,
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT,
          config_version INTEGER,
          action TEXT NOT NULL CHECK (
            action IN ('AGENT_CREATED', 'CONFIG_PUBLISHED', 'CONFIG_ROLLED_BACK',
                       'SESSION_CREATED', 'SESSION_ARCHIVED')
          ),
          actor_id TEXT NOT NULL,
          actor_assertion_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          payload_json TEXT NOT NULL CHECK (json_valid(payload_json)),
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
        ) STRICT;

        CREATE TRIGGER platform_audit_no_update
        BEFORE UPDATE ON platform_audit_events
        BEGIN
          SELECT RAISE(ABORT, 'platform audit events are append-only');
        END;

        CREATE TRIGGER platform_audit_no_replace
        BEFORE INSERT ON platform_audit_events
        WHEN EXISTS (
          SELECT 1 FROM platform_audit_events
          WHERE event_sequence = NEW.event_sequence OR event_id = NEW.event_id
             OR actor_assertion_id = NEW.actor_assertion_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform audit events are append-only');
        END;

        CREATE TRIGGER platform_audit_no_delete
        BEFORE DELETE ON platform_audit_events
        BEGIN
          SELECT RAISE(ABORT, 'platform audit events are append-only');
        END;

        CREATE TABLE platform_actor_identities (
          org_id TEXT NOT NULL,
          actor_id TEXT NOT NULL,
          issuer TEXT NOT NULL,
          provider_subject_digest TEXT NOT NULL CHECK (
            length(provider_subject_digest) = 64
            AND provider_subject_digest NOT GLOB '*[^0-9a-f]*'
          ),
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
          created_by_service_id TEXT NOT NULL,
          created_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          revoked_by_service_id TEXT,
          revoked_trace_id TEXT,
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
        ) STRICT;

        CREATE TRIGGER platform_actor_identities_revoke_only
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
        END;

        CREATE TRIGGER platform_actor_identities_no_replace
        BEFORE INSERT ON platform_actor_identities
        WHEN EXISTS (
          SELECT 1 FROM platform_actor_identities
          WHERE (org_id = NEW.org_id AND actor_id = NEW.actor_id)
             OR (org_id = NEW.org_id AND issuer = NEW.issuer
                 AND provider_subject_digest = NEW.provider_subject_digest)
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform Actor identities cannot be replaced');
        END;

        CREATE TRIGGER platform_actor_identities_no_delete
        BEFORE DELETE ON platform_actor_identities
        BEGIN
          SELECT RAISE(ABORT, 'platform Actor identities cannot be deleted');
        END;

        CREATE TABLE web_auth_sessions (
          org_id TEXT NOT NULL,
          auth_session_id TEXT NOT NULL,
          token_digest TEXT NOT NULL UNIQUE CHECK (
            length(token_digest) = 64 AND token_digest NOT GLOB '*[^0-9a-f]*'
          ),
          actor_id TEXT NOT NULL,
          issuer TEXT NOT NULL,
          verified_at_ms INTEGER NOT NULL,
          expires_at_ms INTEGER NOT NULL CHECK (
            expires_at_ms > verified_at_ms
            AND expires_at_ms <= verified_at_ms + 900000
          ),
          created_by_service_id TEXT NOT NULL,
          created_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          revoked_by_service_id TEXT,
          revoked_trace_id TEXT,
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
        ) STRICT;

        CREATE TRIGGER web_auth_sessions_revoke_only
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
        END;

        CREATE TRIGGER web_auth_sessions_no_replace
        BEFORE INSERT ON web_auth_sessions
        WHEN EXISTS (
          SELECT 1 FROM web_auth_sessions
          WHERE (org_id = NEW.org_id AND auth_session_id = NEW.auth_session_id)
             OR token_digest = NEW.token_digest
        )
        BEGIN
          SELECT RAISE(ABORT, 'Web auth sessions cannot be replaced');
        END;

        CREATE TRIGGER web_auth_sessions_no_delete
        BEFORE DELETE ON web_auth_sessions
        BEGIN
          SELECT RAISE(ABORT, 'Web auth sessions cannot be deleted');
        END;

        CREATE TABLE web_auth_session_subjects (
          org_id TEXT NOT NULL,
          auth_session_id TEXT NOT NULL,
          subject_kind TEXT NOT NULL CHECK (subject_kind IN ('GROUP', 'ROLE')),
          issuer TEXT NOT NULL,
          subject_id TEXT NOT NULL,
          PRIMARY KEY (org_id, auth_session_id, subject_kind, issuer, subject_id),
          FOREIGN KEY (org_id, auth_session_id)
            REFERENCES web_auth_sessions(org_id, auth_session_id)
        ) STRICT;

        CREATE TRIGGER web_auth_session_subjects_no_update
        BEFORE UPDATE ON web_auth_session_subjects
        BEGIN
          SELECT RAISE(ABORT, 'Web auth-session subjects are immutable');
        END;

        CREATE TRIGGER web_auth_session_subjects_no_replace
        BEFORE INSERT ON web_auth_session_subjects
        WHEN EXISTS (
          SELECT 1 FROM web_auth_session_subjects
          WHERE org_id = NEW.org_id AND auth_session_id = NEW.auth_session_id
            AND subject_kind = NEW.subject_kind AND issuer = NEW.issuer
            AND subject_id = NEW.subject_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'Web auth-session subjects are immutable');
        END;

        CREATE TRIGGER web_auth_session_subjects_no_delete
        BEFORE DELETE ON web_auth_session_subjects
        BEGIN
          SELECT RAISE(ABORT, 'Web auth-session subjects are immutable');
        END;

        CREATE TABLE web_conversations (
          org_id TEXT NOT NULL,
          application_id TEXT NOT NULL,
          conversation_id TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
          row_version INTEGER NOT NULL CHECK (row_version > 0),
          updated_by_service_id TEXT NOT NULL,
          updated_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          PRIMARY KEY (org_id, application_id, conversation_id)
        ) STRICT;

        CREATE TABLE web_conversation_agents (
          org_id TEXT NOT NULL,
          application_id TEXT NOT NULL,
          conversation_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
          row_version INTEGER NOT NULL CHECK (row_version > 0),
          updated_by_service_id TEXT NOT NULL,
          updated_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          PRIMARY KEY (org_id, application_id, conversation_id, agent_id),
          FOREIGN KEY (org_id, application_id, conversation_id)
            REFERENCES web_conversations(org_id, application_id, conversation_id),
          FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id)
        ) STRICT;

        -- The Web application owns external-conversation visibility. Keep this
        -- immutable mapping separate from application-neutral platform Session state.
        CREATE TABLE web_session_bindings (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          application_id TEXT NOT NULL,
          conversation_id TEXT NOT NULL,
          PRIMARY KEY (org_id, agent_id, session_id),
          FOREIGN KEY (org_id, agent_id, session_id)
            REFERENCES platform_sessions(org_id, agent_id, session_id)
            DEFERRABLE INITIALLY DEFERRED,
          FOREIGN KEY (org_id, application_id, conversation_id, agent_id)
            REFERENCES web_conversation_agents(org_id, application_id, conversation_id, agent_id)
        ) STRICT;

        CREATE INDEX web_session_bindings_conversation_list
          ON web_session_bindings(
            org_id, agent_id, application_id, conversation_id, session_id
          );

        CREATE TRIGGER web_session_bindings_no_update
        BEFORE UPDATE ON web_session_bindings
        BEGIN
          SELECT RAISE(ABORT, 'Web Session bindings are immutable');
        END;

        CREATE TRIGGER web_session_bindings_no_replace
        BEFORE INSERT ON web_session_bindings
        WHEN EXISTS (
          SELECT 1 FROM web_session_bindings
          WHERE org_id = NEW.org_id AND agent_id = NEW.agent_id
            AND session_id = NEW.session_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'Web Session bindings are immutable');
        END;

        CREATE TRIGGER web_session_bindings_no_delete
        BEFORE DELETE ON web_session_bindings
        BEGIN
          SELECT RAISE(ABORT, 'Web Session bindings are immutable');
        END;

        CREATE TABLE web_interaction_action_grants (
          org_id TEXT NOT NULL,
          application_id TEXT NOT NULL,
          conversation_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          action TEXT NOT NULL CHECK (
            action IN ('AGENT_SELECT', 'SESSION_CREATE', 'SESSION_LIST', 'SESSION_OPEN',
                       'SESSION_MESSAGE', 'SESSION_UPLOAD', 'SESSION_DOWNLOAD', 'SESSION_STATUS',
                       'SESSION_RESUME', 'SESSION_ABORT', 'SESSION_ARCHIVE', 'SESSION_RESTORE')
          ),
          subject_kind TEXT NOT NULL CHECK (subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
          subject_issuer TEXT NOT NULL,
          subject_id TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
          row_version INTEGER NOT NULL CHECK (row_version > 0),
          updated_by_service_id TEXT NOT NULL,
          updated_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          PRIMARY KEY (
            org_id, application_id, conversation_id, agent_id, action,
            subject_kind, subject_issuer, subject_id
          ),
          FOREIGN KEY (org_id, application_id, conversation_id, agent_id)
            REFERENCES web_conversation_agents(org_id, application_id, conversation_id, agent_id),
          CHECK (
            (subject_kind = 'ACTOR' AND subject_issuer = '')
            OR (subject_kind IN ('GROUP', 'ROLE') AND subject_issuer <> '')
          )
        ) STRICT;

        CREATE TABLE platform_org_admin_action_grants (
          org_id TEXT NOT NULL,
          action TEXT NOT NULL CHECK (action = 'AGENT_CREATE'),
          subject_kind TEXT NOT NULL CHECK (subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
          subject_issuer TEXT NOT NULL,
          subject_id TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
          row_version INTEGER NOT NULL CHECK (row_version > 0),
          updated_by_service_id TEXT NOT NULL,
          updated_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id),
          CHECK (
            (subject_kind = 'ACTOR' AND subject_issuer = '')
            OR (subject_kind IN ('GROUP', 'ROLE') AND subject_issuer <> '')
          )
        ) STRICT;

        CREATE TABLE platform_agent_admin_action_grants (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          action TEXT NOT NULL CHECK (action IN ('CONFIG_PUBLISH', 'CONFIG_ROLLBACK')),
          subject_kind TEXT NOT NULL CHECK (subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
          subject_issuer TEXT NOT NULL,
          subject_id TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('ACTIVE', 'REVOKED')),
          row_version INTEGER NOT NULL CHECK (row_version > 0),
          updated_by_service_id TEXT NOT NULL,
          updated_trace_id TEXT NOT NULL,
          created_at_ms INTEGER NOT NULL,
          updated_at_ms INTEGER NOT NULL,
          PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
          FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
          CHECK (
            (subject_kind = 'ACTOR' AND subject_issuer = '')
            OR (subject_kind IN ('GROUP', 'ROLE') AND subject_issuer <> '')
          )
        ) STRICT;

        CREATE TABLE platform_actor_assertions (
          assertion_sequence INTEGER PRIMARY KEY AUTOINCREMENT,
          assertion_id TEXT NOT NULL UNIQUE,
          org_id TEXT NOT NULL,
          actor_id TEXT NOT NULL,
          auth_session_id TEXT NOT NULL,
          action TEXT NOT NULL CHECK (
            action IN ('AGENT_SELECT', 'SESSION_CREATE', 'SESSION_LIST', 'SESSION_OPEN',
                       'SESSION_MESSAGE', 'SESSION_UPLOAD', 'SESSION_DOWNLOAD', 'SESSION_STATUS',
                       'SESSION_RESUME', 'SESSION_ABORT', 'SESSION_ARCHIVE', 'SESSION_RESTORE',
                       'AGENT_CREATE', 'CONFIG_PUBLISH', 'CONFIG_ROLLBACK')
          ),
          application_id TEXT,
          conversation_id TEXT,
          agent_id TEXT NOT NULL,
          session_id TEXT,
          matched_subject_kind TEXT NOT NULL CHECK (matched_subject_kind IN ('ACTOR', 'GROUP', 'ROLE')),
          matched_subject_issuer TEXT NOT NULL,
          matched_subject_id TEXT NOT NULL,
          conversation_row_version INTEGER,
          allowlist_row_version INTEGER,
          grant_row_version INTEGER NOT NULL CHECK (grant_row_version > 0),
          trace_id TEXT NOT NULL,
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
            (matched_subject_kind = 'ACTOR' AND matched_subject_issuer = '')
            OR (matched_subject_kind IN ('GROUP', 'ROLE') AND matched_subject_issuer <> '')
          ),
          CHECK (
            identity_expires_at_ms > created_at_ms
            AND identity_expires_at_ms <= created_at_ms + 900000
          )
        ) STRICT;

        CREATE TRIGGER platform_actor_assertions_no_update
        BEFORE UPDATE ON platform_actor_assertions
        BEGIN
          SELECT RAISE(ABORT, 'platform actor assertions are append-only');
        END;

        CREATE TRIGGER platform_actor_assertions_no_replace
        BEFORE INSERT ON platform_actor_assertions
        WHEN EXISTS (
          SELECT 1 FROM platform_actor_assertions
          WHERE assertion_sequence = NEW.assertion_sequence OR assertion_id = NEW.assertion_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform actor assertions are append-only');
        END;

        CREATE TRIGGER platform_actor_assertions_no_delete
        BEFORE DELETE ON platform_actor_assertions
        BEGIN
          SELECT RAISE(ABORT, 'platform actor assertions are append-only');
        END;

        CREATE TRIGGER platform_actor_assertions_web_session_binding_scope
        BEFORE INSERT ON platform_actor_assertions
        WHEN NEW.action IN (
          'SESSION_OPEN', 'SESSION_MESSAGE', 'SESSION_UPLOAD', 'SESSION_DOWNLOAD',
          'SESSION_STATUS', 'SESSION_RESUME', 'SESSION_ABORT', 'SESSION_ARCHIVE',
          'SESSION_RESTORE'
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
        END;

        CREATE TRIGGER platform_agents_assertion_scope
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
        END;

        CREATE TRIGGER platform_agents_no_replace
        BEFORE INSERT ON platform_agents
        WHEN EXISTS (
          SELECT 1 FROM platform_agents
          WHERE (org_id = NEW.org_id AND agent_id = NEW.agent_id)
             OR created_by_actor_assertion_id = NEW.created_by_actor_assertion_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform Agents cannot be replaced');
        END;

        CREATE TRIGGER platform_agents_no_delete
        BEFORE DELETE ON platform_agents
        BEGIN
          SELECT RAISE(ABORT, 'platform Agents cannot be deleted');
        END;

        CREATE TRIGGER platform_config_versions_assertion_scope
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
        END;

        CREATE TRIGGER web_session_bindings_creation_assertion_scope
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
        END;

        CREATE TRIGGER platform_sessions_create_assertion_scope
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
        END;

        CREATE TRIGGER platform_sessions_archive_shape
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
        END;

        CREATE TRIGGER platform_sessions_archive_assertion_scope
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
        END;

        CREATE TRIGGER platform_sessions_no_replace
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
        END;

        CREATE TRIGGER platform_sessions_no_delete
        BEFORE DELETE ON platform_sessions
        BEGIN
          SELECT RAISE(ABORT, 'platform Sessions cannot be deleted');
        END;

        CREATE TRIGGER platform_audit_assertion_scope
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
        END;

        CREATE TABLE platform_administration_audit_events (
          event_sequence INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id TEXT NOT NULL UNIQUE,
          org_id TEXT NOT NULL,
          action TEXT NOT NULL,
          service_id TEXT NOT NULL,
          trace_id TEXT NOT NULL,
          payload_json TEXT NOT NULL CHECK (json_valid(payload_json)),
          created_at_ms INTEGER NOT NULL
        ) STRICT;

        CREATE TRIGGER platform_administration_audit_no_update
        BEFORE UPDATE ON platform_administration_audit_events
        BEGIN
          SELECT RAISE(ABORT, 'platform administration audit events are append-only');
        END;

        CREATE TRIGGER platform_administration_audit_no_replace
        BEFORE INSERT ON platform_administration_audit_events
        WHEN EXISTS (
          SELECT 1 FROM platform_administration_audit_events
          WHERE event_sequence = NEW.event_sequence OR event_id = NEW.event_id
        )
        BEGIN
          SELECT RAISE(ABORT, 'platform administration audit events are append-only');
        END;

        CREATE TRIGGER platform_administration_audit_no_delete
        BEFORE DELETE ON platform_administration_audit_events
        BEGIN
          SELECT RAISE(ABORT, 'platform administration audit events are append-only');
        END;
      `);
      createPlatformSessionExecutionSchema(this.#db);
      this.#db
        .prepare(
          `INSERT INTO platform_registry_settings(setting_key, setting_value)
           VALUES ('identity_subject_key_verifier', ?)`,
        )
        .run(identitySubjectKeyVerifier(this.#requireIdentitySubjectHmacKey()));
      this.#db
        .prepare(
          `INSERT INTO platform_registry_settings(setting_key, setting_value)
           VALUES ('administration_secret_verifier', ?)`,
        )
        .run(administrationSecretVerifier(this.#administrationSecret));
      this.#db
        .prepare(
          `INSERT INTO platform_registry_settings(setting_key, setting_value)
           VALUES ('registry_schema_fingerprint', ?)`,
        )
        .run(this.#schemaFingerprint());
      this.#db
        .prepare(
          `INSERT INTO platform_schema_migrations(component, version, applied_at_ms)
           VALUES ('registry', ?, ?)`,
        )
        .run(PLATFORM_REGISTRY_SCHEMA_VERSION, sqliteNow(this.#db));
    });
  }

  #schemaFingerprint(): string {
    return platformRegistrySchemaFingerprint(this.#db);
  }

  #requireExactSchema(): void {
    assertPlatformRegistrySchema(this.#db);
  }

  #requireIdentitySubjectKey(): void {
    const identitySubjectHmacKey = this.#requireIdentitySubjectHmacKey();
    const row = this.#db
      .prepare(
        `SELECT setting_value FROM platform_registry_settings
         WHERE setting_key = 'identity_subject_key_verifier'`,
      )
      .get() as SqlRow | undefined;
    const expected = identitySubjectKeyVerifier(identitySubjectHmacKey);
    if (!row || text(row, "setting_value") !== expected) {
      throw new RegistryError(
        "IDENTITY_KEY_MISMATCH",
        "identity subject key does not match this control-plane database",
      );
    }
  }

  #requireIdentitySubjectHmacKey(): Buffer {
    if (this.#identitySubjectHmacKey === null) {
      throw new RegistryError(
        "ADMINISTRATION_AUTHORITY_REQUIRED",
        "identity authority is not available to this control-plane process",
      );
    }
    return this.#identitySubjectHmacKey;
  }

  #requireAdministrationSecret(): void {
    if (this.#administrationSecret === null) {
      throw new RegistryError(
        "ADMINISTRATION_AUTHORITY_REQUIRED",
        "administration authority is not available to this control-plane process",
      );
    }
    const row = this.#db
      .prepare(
        `SELECT setting_value FROM platform_registry_settings
         WHERE setting_key = 'administration_secret_verifier'`,
      )
      .get() as SqlRow | undefined;
    const expected = administrationSecretVerifier(this.#administrationSecret);
    if (!row || text(row, "setting_value") !== expected) {
      throw new RegistryError(
        "ADMINISTRATION_AUTHORITY_REQUIRED",
        "administration authority does not match this control-plane database",
      );
    }
  }

  #write<T>(fn: () => T): T {
    try {
      this.#db.exec("BEGIN IMMEDIATE");
      const result = fn();
      this.#db.exec("COMMIT");
      return result;
    } catch (error) {
      if (this.#db.isTransaction) this.#db.exec("ROLLBACK");
      if (isSqliteUnavailable(error)) {
        throw new RegistryError("UNAVAILABLE", "platform registry is temporarily unavailable");
      }
      throw error;
    }
  }

  #writePolicyRevision(
    expectedRowVersion: number,
    insert: () => number | bigint,
    update: () => number | bigint,
  ): number {
    const changes = expectedRowVersion === 0 ? insert() : update();
    if (changes !== 1 && changes !== 1n) {
      throw new RegistryError(
        "REVISION_CONFLICT",
        `policy row version no longer matches expected ${expectedRowVersion}`,
      );
    }
    return expectedRowVersion + 1;
  }

  #read<T>(fn: () => T): T {
    try {
      return fn();
    } catch (error) {
      if (isSqliteUnavailable(error)) {
        throw new RegistryError("UNAVAILABLE", "platform registry is temporarily unavailable");
      }
      throw error;
    }
  }

  #requireCurrentWebAuthSession(
    credential: WebAuthCredential,
    now: number,
  ): CurrentWebAuthSession {
    if (!credential || typeof credential !== "object") {
      throw new RegistryError("UNAUTHENTICATED", "Web authentication failed");
    }
    const tokenDigest = webAuthTokenDigest(credential.token);
    const row = this.#db
      .prepare(
        `SELECT s.org_id, s.auth_session_id, s.actor_id, s.issuer,
                s.expires_at_ms, s.revoked_at_ms, i.status AS actor_status
         FROM web_auth_sessions s
         JOIN platform_actor_identities i
           ON i.org_id = s.org_id AND i.actor_id = s.actor_id
         WHERE s.token_digest = ?`,
      )
      .get(tokenDigest) as SqlRow | undefined;
    if (
      !row ||
      nullableInteger(row, "revoked_at_ms") !== null ||
      text(row, "actor_status") !== "ACTIVE" ||
      integer(row, "expires_at_ms") <= now
    ) {
      throw new RegistryError("UNAUTHENTICATED", "Web authentication failed");
    }

    const orgId = text(row, "org_id");
    const authSessionId = platformId("authSession", text(row, "auth_session_id"));
    const actorId = platformId("actor", text(row, "actor_id"));
    const issuer = text(row, "issuer");
    const subjects: Required<EntitlementSubject>[] = [
      Object.freeze({ kind: "ACTOR", issuer: "", id: actorId }),
    ];
    for (const subjectRow of this.#db
      .prepare(
        `SELECT subject_kind, issuer, subject_id
         FROM web_auth_session_subjects
         WHERE org_id = ? AND auth_session_id = ?
         ORDER BY subject_kind, issuer, subject_id`,
      )
      .all(orgId, authSessionId) as SqlRow[]) {
      const kind = text(subjectRow, "subject_kind");
      if (kind !== "GROUP" && kind !== "ROLE") {
        throw new Error("corrupt registry row: invalid Web auth-session subject kind");
      }
      subjects.push(Object.freeze({
        kind,
        issuer: text(subjectRow, "issuer"),
        id: text(subjectRow, "subject_id"),
      }));
    }
    return Object.freeze({
      orgId,
      authSessionId,
      actorId,
      issuer,
      expiresAtMs: integer(row, "expires_at_ms"),
      subjects: Object.freeze(subjects),
    });
  }

  #preflightWebAuthCredential(credential: WebAuthCredential): void {
    this.#read(() => {
      this.#requireCurrentWebAuthSession(credential, sqliteNow(this.#db));
    });
  }

  #matchGrant(rows: readonly SqlRow[], auth: CurrentWebAuthSession): MatchedGrant {
    for (const row of rows) {
      const kind = text(row, "subject_kind");
      if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
        throw new Error("corrupt registry row: invalid entitlement subject kind");
      }
      const issuer = text(row, "subject_issuer");
      const id = text(row, "subject_id");
      if (auth.subjects.some((subject) =>
        subject.kind === kind && subject.issuer === issuer && subject.id === id
      )) {
        return Object.freeze({
          kind,
          issuer,
          id,
          rowVersion: integer(row, "row_version"),
        });
      }
    }
    throw new RegistryError("FORBIDDEN", "Web policy denied the requested operation");
  }

  #requireOrganizationAdminGrant(
    auth: CurrentWebAuthSession,
    action: "AGENT_CREATE",
  ): MatchedGrant {
    const rows = this.#db
      .prepare(
        `SELECT subject_kind, subject_issuer, subject_id, row_version
         FROM platform_org_admin_action_grants
         WHERE org_id = ? AND action = ? AND status = 'ACTIVE'
         ORDER BY subject_kind, subject_issuer, subject_id`,
      )
      .all(auth.orgId, action) as SqlRow[];
    return this.#matchGrant(rows, auth);
  }

  #requireAgentAdministrationGrant(
    auth: CurrentWebAuthSession,
    agentId: AgentId,
    action: Exclude<AgentAdministrationAction, "AGENT_CREATE">,
  ): MatchedGrant {
    const rows = this.#db
      .prepare(
        `SELECT subject_kind, subject_issuer, subject_id, row_version
         FROM platform_agent_admin_action_grants
         WHERE org_id = ? AND agent_id = ? AND action = ? AND status = 'ACTIVE'
         ORDER BY subject_kind, subject_issuer, subject_id`,
      )
      .all(auth.orgId, agentId, action) as SqlRow[];
    return this.#matchGrant(rows, auth);
  }

  #requireInteractionGrant(
    auth: CurrentWebAuthSession,
    applicationId: string,
    conversationId: string,
    agentId: AgentId,
    action: InteractionAction,
  ): {
    readonly conversationRowVersion: number;
    readonly allowlistRowVersion: number;
    readonly grant: MatchedGrant;
  } {
    const { conversationRowVersion, allowlistRowVersion } = this.#requireActiveConversationAgent(
      auth.orgId,
      applicationId,
      conversationId,
      agentId,
    );
    const rows = this.#db
      .prepare(
        `SELECT subject_kind, subject_issuer, subject_id, row_version
         FROM web_interaction_action_grants
         WHERE org_id = ? AND application_id = ? AND conversation_id = ?
           AND agent_id = ? AND action = ? AND status = 'ACTIVE'
         ORDER BY subject_kind, subject_issuer, subject_id`,
      )
      .all(auth.orgId, applicationId, conversationId, agentId, action) as SqlRow[];
    return Object.freeze({
      conversationRowVersion,
      allowlistRowVersion,
      grant: this.#matchGrant(rows, auth),
    });
  }

  #appendActorAssertion(
    auth: CurrentWebAuthSession,
    traceId: TraceId,
    now: number,
    input: ActorAssertionInput,
  ): ActorAssertionId {
    const assertionId = newPlatformId("assertion");
    this.#db
      .prepare(
        `INSERT INTO platform_actor_assertions
           (assertion_id, org_id, actor_id, auth_session_id, action,
            application_id, conversation_id, agent_id, session_id,
            matched_subject_kind, matched_subject_issuer, matched_subject_id,
            conversation_row_version, allowlist_row_version, grant_row_version, trace_id,
            identity_expires_at_ms, created_at_ms)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        assertionId,
        auth.orgId,
        auth.actorId,
        auth.authSessionId,
        input.action,
        input.applicationId,
        input.conversationId,
        input.agentId,
        input.sessionId,
        input.grant.kind,
        input.grant.issuer,
        input.grant.id,
        input.conversationRowVersion,
        input.allowlistRowVersion,
        input.grant.rowVersion,
        traceId,
        auth.expiresAtMs,
        now,
      );
    return assertionId;
  }

  #webSessionRead(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    },
    action: SessionAuthorizationAction,
  ): AuthorizedOperationResult<WebSessionSummary> {
    const { applicationId, conversationId } = scope.interaction;
    const agentId = platformId("agent", scope?.agentId);
    const sessionId = platformId("session", scope?.sessionId);
    const traceId = newPlatformId("trace");
    this.#preflightWebAuthCredential(credential);
    return this.#write(() => {
      const now = sqliteNow(this.#db);
      const auth = this.#requireCurrentWebAuthSession(credential, now);
      const { conversationRowVersion, allowlistRowVersion, grant } = this.#requireInteractionGrant(
        auth,
        applicationId,
        conversationId,
        agentId,
        action,
      );
      const session = this.#requireWebSession(
        auth.orgId,
        agentId,
        sessionId,
        applicationId,
        conversationId,
      );
      const assertionId = this.#appendActorAssertion(auth, traceId, now, {
        action,
        applicationId,
        conversationId,
        agentId,
        sessionId,
        conversationRowVersion,
        allowlistRowVersion,
        grant,
      });
      const value = webSessionSummary(session);
      return Object.freeze({ value, actorAssertionId: assertionId, traceId });
    });
  }

  #requireActorIdentity(orgId: string, actorId: ActorId): ActorIdentityRecord {
    const row = this.#db
      .prepare(
        `SELECT org_id, actor_id, issuer, provider_subject_digest, status, created_at_ms
         FROM platform_actor_identities
         WHERE org_id = ? AND actor_id = ?`,
      )
      .get(orgId, actorId) as SqlRow | undefined;
    if (!row) throw new RegistryError("FORBIDDEN", "actor identity is not provisioned");
    return actorIdentityFromRow(row);
  }

  #requireProvisionedSubject(orgId: string, subject: Required<EntitlementSubject>): void {
    if (subject.kind !== "ACTOR") return;
    const actor = this.#requireActorIdentity(orgId, platformId("actor", subject.id));
    if (actor.status !== "ACTIVE") {
      throw new RegistryError("FORBIDDEN", "actor identity is not active");
    }
  }

  #requireActiveConversation(orgId: string, applicationId: string, conversationId: string): number {
    const row = this.#db
      .prepare(
        `SELECT row_version FROM web_conversations
         WHERE org_id = ? AND application_id = ? AND conversation_id = ? AND status = 'ACTIVE'`,
      )
      .get(orgId, applicationId, conversationId) as SqlRow | undefined;
    if (!row) throw new RegistryError("FORBIDDEN", "Web policy denied the requested operation");
    return integer(row, "row_version");
  }

  #requireActiveConversationAgent(
    orgId: string,
    applicationId: string,
    conversationId: string,
    agentId: AgentId,
  ): { readonly conversationRowVersion: number; readonly allowlistRowVersion: number } {
    const conversationRowVersion = this.#requireActiveConversation(
      orgId,
      applicationId,
      conversationId,
    );
    const row = this.#db
      .prepare(
        `SELECT row_version FROM web_conversation_agents
         WHERE org_id = ? AND application_id = ? AND conversation_id = ?
           AND agent_id = ? AND status = 'ACTIVE'`,
      )
      .get(orgId, applicationId, conversationId, agentId) as SqlRow | undefined;
    if (!row) throw new RegistryError("FORBIDDEN", "Web policy denied the requested operation");
    return Object.freeze({
      conversationRowVersion,
      allowlistRowVersion: integer(row, "row_version"),
    });
  }

  #appendAdministrationAudit(
    operator: OperationAttribution,
    now: number,
    action: string,
    payload: JsonValue,
  ): void {
    this.#db
      .prepare(
        `INSERT INTO platform_administration_audit_events
           (event_id, org_id, action, service_id, trace_id, payload_json, created_at_ms)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        newPlatformId("administrationAudit"),
        operator.orgId,
        requiredText(action, "administrationAuditAction"),
        operator.actorId,
        operator.traceId,
        canonicalJson(payload),
        now,
      );
  }

  #createAgentTx(
    actor: AuthorizedAttribution,
    agentId: AgentId,
    displayName: string,
  ): AgentRecord {
    const now = sqliteNow(this.#db);
    this.#db
      .prepare(
        `INSERT INTO platform_agents
           (org_id, agent_id, display_name, status, current_config_version,
            next_config_version, row_version, created_by_actor_id, created_by_actor_assertion_id,
            created_trace_id,
            created_at_ms, updated_at_ms)
         VALUES (?, ?, ?, 'ACTIVE', NULL, 1, 1, ?, ?, ?, ?, ?)`,
      )
      .run(
        actor.orgId,
        agentId,
        displayName,
        actor.actorId,
        actor.actorAssertionId,
        actor.traceId,
        now,
        now,
      );
    this.#appendAudit(actor, now, {
      agentId,
      sessionId: null,
      configVersion: null,
      action: "AGENT_CREATED",
      payload: { displayName },
    });
    return this.#requireAgent(actor.orgId, agentId);
  }

  #publishConfigurationTx(
    actor: AuthorizedAttribution,
    agentId: AgentId,
    expectedAgentRowVersion: number,
    schemaVersion: number,
    encoded: ValidatedConfigurationDigest,
  ): AgentConfigurationRecord {
    const agent = this.#requireAgent(actor.orgId, agentId);
    if (agent.status !== "ACTIVE") {
      throw new RegistryError("AGENT_ARCHIVED", "cannot publish configuration for an archived Agent");
    }
    if (agent.rowVersion !== expectedAgentRowVersion) {
      throw new RegistryError(
        "REVISION_CONFLICT",
        `Agent row version changed from expected ${expectedAgentRowVersion} to ${agent.rowVersion}`,
      );
    }
    const allocation = this.#db
      .prepare(
        `SELECT next_config_version
         FROM platform_agents WHERE org_id = ? AND agent_id = ?`,
      )
      .get(actor.orgId, agentId) as SqlRow | undefined;
    if (!allocation) throw new RegistryError("NOT_FOUND", "Agent does not exist in the authorized scope");
    const configVersion = positiveInteger(integer(allocation, "next_config_version"), "nextConfigVersion");
    const now = sqliteNow(this.#db);

    this.#requireConfigurationAssetAggregateMetadataBounds(actor.orgId, agentId, encoded.configuration);
    const manifestAssets = encoded.configuration.tools.manifests.map((assetVersionId) =>
      this.#requireToolManifestVersion(actor.orgId, agentId, assetVersionId)
    );
    const skillAssets = encoded.configuration.skills.map((assetVersionId) =>
      this.#requireSkillVersion(actor.orgId, agentId, assetVersionId)
    );
    validateConfigurationAssetSet(encoded.configuration, manifestAssets, skillAssets);

    const insertAssetRef = this.#db.prepare(
      `INSERT INTO platform_agent_config_asset_refs
         (org_id, agent_id, config_version, asset_kind, asset_ordinal,
          asset_version_id, asset_digest)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    manifestAssets.forEach((asset, assetOrdinal) => {
      insertAssetRef.run(
        actor.orgId,
        agentId,
        configVersion,
        "TOOL_MANIFEST",
        assetOrdinal,
        asset.assetVersionId,
        asset.digest,
      );
    });
    skillAssets.forEach((asset, assetOrdinal) => {
      insertAssetRef.run(
        actor.orgId,
        agentId,
        configVersion,
        "SKILL",
        assetOrdinal,
        asset.assetVersionId,
        asset.digest,
      );
    });
    this.#db
      .prepare(
        `INSERT INTO platform_agent_config_versions
           (org_id, agent_id, config_version, schema_version, configuration_digest,
            configuration_json, created_by_actor_id, created_by_actor_assertion_id,
            created_trace_id, created_at_ms)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        actor.orgId,
        agentId,
        configVersion,
        schemaVersion,
        encoded.digest,
        encoded.json,
        actor.actorId,
        actor.actorAssertionId,
        actor.traceId,
        now,
      );
    const changed = this.#db
      .prepare(
        `UPDATE platform_agents
         SET current_config_version = ?, next_config_version = next_config_version + 1,
             row_version = row_version + 1, updated_at_ms = ?
         WHERE org_id = ? AND agent_id = ? AND next_config_version = ?
           AND row_version = ? AND status = 'ACTIVE'`,
      )
      .run(configVersion, now, actor.orgId, agentId, configVersion, expectedAgentRowVersion);
    if (changed.changes !== 1) {
      throw new RegistryError("UNAVAILABLE", "Agent configuration allocation lost its transaction");
    }
    this.#appendAudit(actor, now, {
      agentId,
      sessionId: null,
      configVersion,
      action: "CONFIG_PUBLISHED",
      payload: { digest: encoded.digest, schemaVersion },
    });
    return this.#requireConfiguration(actor.orgId, agentId, configVersion);
  }

  #rollbackConfigurationTx(
    actor: AuthorizedAttribution,
    agentId: AgentId,
    targetVersion: number,
    expectedAgentRowVersion: number,
  ): AgentRecord {
    const agent = this.#requireAgent(actor.orgId, agentId);
    if (agent.status !== "ACTIVE") {
      throw new RegistryError("AGENT_ARCHIVED", "cannot roll back configuration for an archived Agent");
    }
    if (agent.rowVersion !== expectedAgentRowVersion) {
      throw new RegistryError(
        "REVISION_CONFLICT",
        `Agent row version changed from expected ${expectedAgentRowVersion} to ${agent.rowVersion}`,
      );
    }
    this.#requireConfiguration(actor.orgId, agentId, targetVersion);
    if (agent.currentConfigVersion === targetVersion) return agent;

    const now = sqliteNow(this.#db);
    const changed = this.#db
      .prepare(
        `UPDATE platform_agents
         SET current_config_version = ?, row_version = row_version + 1, updated_at_ms = ?
         WHERE org_id = ? AND agent_id = ? AND row_version = ? AND status = 'ACTIVE'`,
      )
      .run(targetVersion, now, actor.orgId, agentId, expectedAgentRowVersion);
    if (changed.changes !== 1) {
      throw new RegistryError("UNAVAILABLE", "Agent configuration pointer changed concurrently");
    }
    this.#appendAudit(actor, now, {
      agentId,
      sessionId: null,
      configVersion: targetVersion,
      action: "CONFIG_ROLLED_BACK",
      payload: { fromConfigVersion: agent.currentConfigVersion, toConfigVersion: targetVersion },
    });
    return this.#requireAgent(actor.orgId, agentId);
  }

  #createSessionTx(
    actor: AuthorizedAttribution,
    agentId: AgentId,
    sessionId: SessionId,
    webApplicationId: string,
    webConversationId: string,
    title: string | null,
  ): SessionRecord {
    const agent = this.#requireAgent(actor.orgId, agentId);
    if (agent.status !== "ACTIVE") {
      throw new RegistryError("AGENT_ARCHIVED", "cannot create a Session for an archived Agent");
    }
    if (agent.currentConfigVersion === null) {
      throw new RegistryError("AGENT_NOT_PUBLISHED", "Agent must have a published configuration first");
    }
    const now = sqliteNow(this.#db);
    this.#db
      .prepare(
        `INSERT INTO platform_sessions
           (org_id, agent_id, session_id, title, status, created_config_version,
            created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
            archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms)
         VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?, ?, ?, ?, NULL, NULL, NULL, NULL)`,
      )
      .run(
        actor.orgId,
        agentId,
        sessionId,
        title,
        agent.currentConfigVersion,
        actor.actorId,
        actor.actorAssertionId,
        actor.traceId,
        now,
      );
    this.#db
      .prepare(
        `INSERT INTO web_session_bindings
           (org_id, agent_id, session_id, application_id, conversation_id)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(actor.orgId, agentId, sessionId, webApplicationId, webConversationId);
    this.#db
      .prepare(
        `INSERT INTO platform_session_execution
           (org_id, agent_id, session_id, prepared_route_id, prepared_route_expires_at_ms,
            current_route_id, current_generation, current_route_expires_at_ms,
            running_mutation_id, running_mutation_expires_at_ms, next_generation,
            committed_leaf_id, workspace_manifest_id, revision, updated_at_ms)
         VALUES (?, ?, ?, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 0, ?)`,
      )
      .run(actor.orgId, agentId, sessionId, now);
    this.#appendAudit(actor, now, {
      agentId,
      sessionId,
      configVersion: agent.currentConfigVersion,
      action: "SESSION_CREATED",
      payload: { title },
    });
    return this.#requireWebSession(
      actor.orgId,
      agentId,
      sessionId,
      webApplicationId,
      webConversationId,
    );
  }

  #archiveSessionTx(
    actor: AuthorizedAttribution,
    agentId: AgentId,
    sessionId: SessionId,
    webApplicationId: string,
    webConversationId: string,
  ): SessionRecord {
    const session = this.#requireWebSession(
      actor.orgId,
      agentId,
      sessionId,
      webApplicationId,
      webConversationId,
    );
    if (session.status === "ARCHIVED") return session;
    const now = sqliteNow(this.#db);
    // Expiry is database-time authority recorded with each marker. Clearing only
    // an already-expired exact marker cannot revive or widen an execution lease;
    // late activate/commit CAS predicates will fail after this archive transaction.
    this.#db
      .prepare(
        `UPDATE platform_session_execution
         SET prepared_route_id = CASE
               WHEN prepared_route_expires_at_ms <= ? THEN NULL ELSE prepared_route_id END,
             prepared_route_expires_at_ms = CASE
               WHEN prepared_route_expires_at_ms <= ? THEN NULL ELSE prepared_route_expires_at_ms END,
             current_route_id = CASE
               WHEN current_route_expires_at_ms <= ? THEN NULL ELSE current_route_id END,
             current_generation = CASE
               WHEN current_route_expires_at_ms <= ? THEN NULL ELSE current_generation END,
             current_route_expires_at_ms = CASE
               WHEN current_route_expires_at_ms <= ? THEN NULL ELSE current_route_expires_at_ms END,
             running_mutation_id = CASE
               WHEN running_mutation_expires_at_ms <= ? THEN NULL ELSE running_mutation_id END,
             running_mutation_expires_at_ms = CASE
               WHEN running_mutation_expires_at_ms <= ? THEN NULL ELSE running_mutation_expires_at_ms END,
             updated_at_ms = ?
         WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
      )
      .run(now, now, now, now, now, now, now, now, actor.orgId, agentId, sessionId);
    const execution = this.#db
      .prepare(
        `SELECT prepared_route_id, current_route_id, running_mutation_id
         FROM platform_session_execution
         WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
      )
      .get(actor.orgId, agentId, sessionId) as SqlRow | undefined;
    if (!execution) {
      throw new RegistryError("UNAVAILABLE", "Session execution state is missing");
    }
    if (
      nullableText(execution, "prepared_route_id") !== null ||
      nullableText(execution, "current_route_id") !== null ||
      nullableText(execution, "running_mutation_id") !== null
    ) {
      throw new RegistryError(
        "SESSION_BUSY",
        "Session has prepared or active execution and must be explicitly drained before archive",
      );
    }
    const changed = this.#db
      .prepare(
        `UPDATE platform_sessions
         SET status = 'ARCHIVED', archived_by_actor_id = ?, archived_by_actor_assertion_id = ?,
             archived_trace_id = ?, archived_at_ms = ?
         WHERE org_id = ? AND agent_id = ? AND session_id = ?
           AND status = 'ACTIVE'`,
      )
      .run(
        actor.actorId,
        actor.actorAssertionId,
        actor.traceId,
        now,
        actor.orgId,
        agentId,
        sessionId,
      );
    if (changed.changes !== 1) {
      throw new RegistryError("UNAVAILABLE", "Session archive lost its transaction");
    }
    this.#appendAudit(actor, now, {
      agentId,
      sessionId,
      configVersion: session.createdConfigVersion,
      action: "SESSION_ARCHIVED",
      payload: {},
    });
    return this.#requireWebSession(
      actor.orgId,
      agentId,
      sessionId,
      webApplicationId,
      webConversationId,
    );
  }

  #appendAudit(
    actor: AuthorizedAttribution,
    now: number,
    event: RegistryAuditInput,
  ): void {
    const eventId = newPlatformId("audit");
    this.#db
      .prepare(
        `INSERT INTO platform_audit_events
           (event_id, org_id, agent_id, session_id, config_version, action,
            actor_id, actor_assertion_id, trace_id, payload_json, created_at_ms)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        eventId,
        actor.orgId,
        event.agentId,
        event.sessionId,
        event.configVersion,
        event.action,
        actor.actorId,
        actor.actorAssertionId,
        actor.traceId,
        canonicalJson(event.payload),
        now,
      );
  }

  #requireAgent(orgId: string, agentId: AgentId): AgentRecord {
    const row = this.#db
      .prepare(
        `SELECT org_id, agent_id, display_name, status, current_config_version, row_version,
                created_by_actor_id, created_by_actor_assertion_id,
                created_trace_id, created_at_ms, updated_at_ms
         FROM platform_agents WHERE org_id = ? AND agent_id = ?`,
      )
      .get(orgId, agentId) as SqlRow | undefined;
    if (!row) throw new RegistryError("NOT_FOUND", "Agent does not exist in the authorized scope");
    return agentFromRow(row);
  }

  #requireAgentAssetVersion(
    orgId: string,
    agentId: AgentId,
    assetVersionId: ToolManifestVersionId | SkillVersionId,
    expectedKind: AgentAssetKind,
  ): AgentAssetVersionMetadata {
    const row = this.#db.prepare(
      `SELECT org_id, agent_id, asset_version_id, asset_kind, asset_digest,
              file_count, byte_size, created_by_service_id, created_trace_id, created_at_ms
       FROM platform_agent_asset_versions
       WHERE org_id = ? AND agent_id = ? AND asset_version_id = ? AND asset_kind = ?`,
    ).get(orgId, agentId, assetVersionId, expectedKind) as SqlRow | undefined;
    if (!row) {
      throw new RegistryError("NOT_FOUND", "Agent asset version does not exist in the authorized Agent scope");
    }
    return assetVersionFromRow(row);
  }

  #requireConfigurationAssetAggregateMetadataBounds(
    orgId: string,
    agentId: AgentId,
    configuration: AgentConfigurationV1,
  ): void {
    let resolvedBytes = Buffer.byteLength(canonicalJson(configuration, "resolvedConfiguration"));
    let skillFiles = 0;
    for (const assetVersionId of configuration.tools.manifests) {
      const metadata = this.#requireAgentAssetVersion(
        orgId,
        agentId,
        assetVersionId,
        "TOOL_MANIFEST",
      );
      resolvedBytes += metadata.byteSize;
      if (resolvedBytes > MAX_RESOLVED_CONFIGURATION_BYTES) {
        throw new RegistryError(
          "INVALID_ARGUMENT",
          `resolved Agent configuration exceeds ${MAX_RESOLVED_CONFIGURATION_BYTES} bytes`,
        );
      }
    }
    for (const assetVersionId of configuration.skills) {
      const metadata = this.#requireAgentAssetVersion(orgId, agentId, assetVersionId, "SKILL");
      resolvedBytes += metadata.byteSize;
      skillFiles += metadata.fileCount;
      if (resolvedBytes > MAX_RESOLVED_CONFIGURATION_BYTES) {
        throw new RegistryError(
          "INVALID_ARGUMENT",
          `resolved Agent configuration exceeds ${MAX_RESOLVED_CONFIGURATION_BYTES} bytes`,
        );
      }
      if (skillFiles > MAX_RESOLVED_SKILL_FILES) {
        throw new RegistryError(
          "INVALID_ARGUMENT",
          `resolved Agent configuration exceeds ${MAX_RESOLVED_SKILL_FILES} Skill files`,
        );
      }
    }
  }

  #requireToolManifestVersion(
    orgId: string,
    agentId: AgentId,
    assetVersionId: ToolManifestVersionId,
  ): ToolManifestVersionRecord {
    const metadata = this.#requireAgentAssetVersion(orgId, agentId, assetVersionId, "TOOL_MANIFEST");
    const row = this.#db.prepare(
      `SELECT manifest_json
       FROM platform_tool_manifest_version_content
       WHERE org_id = ? AND agent_id = ? AND asset_version_id = ? AND asset_kind = 'TOOL_MANIFEST'`,
    ).get(orgId, agentId, assetVersionId) as SqlRow | undefined;
    if (!row) throw new Error("corrupt registry row: Tool manifest content is missing");
    const manifestJson = text(row, "manifest_json");
    let manifestValue: unknown;
    try {
      manifestValue = JSON.parse(manifestJson);
    } catch {
      throw new Error("corrupt registry row: Tool manifest content is not JSON");
    }
    let encoded: EncodedToolManifest;
    try {
      encoded = encodeToolManifest(manifestValue);
    } catch (error) {
      throw new Error(`corrupt registry row: Tool manifest is invalid: ${String(error)}`);
    }
    if (
      metadata.fileCount !== 1 ||
      metadata.byteSize !== encoded.byteSize ||
      metadata.digest !== encoded.digest ||
      manifestJson !== encoded.json
    ) {
      throw new Error("corrupt registry row: Tool manifest metadata or digest does not match its content");
    }
    return Object.freeze({
      ...metadata,
      kind: "TOOL_MANIFEST",
      assetVersionId,
      manifestJson,
      manifest: encoded.manifest,
    });
  }

  #requireSkillVersion(
    orgId: string,
    agentId: AgentId,
    assetVersionId: SkillVersionId,
  ): SkillVersionRecord {
    const metadata = this.#requireAgentAssetVersion(orgId, agentId, assetVersionId, "SKILL");
    const rows = this.#db.prepare(
      `SELECT file_ordinal, file_path, file_mode, file_content, file_byte_size
       FROM platform_skill_version_files
       WHERE org_id = ? AND agent_id = ? AND asset_version_id = ? AND asset_kind = 'SKILL'
       ORDER BY file_ordinal`,
    ).all(orgId, agentId, assetVersionId) as SqlRow[];
    const inputs: SkillVersionFileInput[] = rows.map((row, ordinal) => {
      if (integer(row, "file_ordinal") !== ordinal) {
        throw new Error("corrupt registry row: Skill file ordinals are not contiguous");
      }
      const content = blob(row, "file_content");
      if (integer(row, "file_byte_size") !== content.byteLength) {
        throw new Error("corrupt registry row: Skill file byte size does not match content");
      }
      const mode = integer(row, "file_mode");
      if (mode !== 0o444 && mode !== 0o555) {
        throw new Error("corrupt registry row: Skill file mode is invalid");
      }
      return { path: text(row, "file_path"), mode, content };
    });
    let encoded: EncodedSkillVersion;
    try {
      encoded = validateSkillVersionFiles(inputs);
    } catch (error) {
      throw new Error(`corrupt registry row: Skill version is invalid: ${String(error)}`);
    }
    if (
      metadata.fileCount !== encoded.files.length ||
      metadata.byteSize !== encoded.byteSize ||
      metadata.digest !== encoded.digest
    ) {
      throw new Error("corrupt registry row: Skill metadata or digest does not match its files");
    }
    for (let index = 0; index < encoded.files.length; index += 1) {
      if (encoded.files[index]?.path !== inputs[index]?.path) {
        throw new Error("corrupt registry row: Skill files are not in canonical path order");
      }
    }
    return Object.freeze({
      ...metadata,
      kind: "SKILL",
      assetVersionId,
      name: encoded.name,
      description: encoded.description,
      content: encoded.content,
      allowedTools: encoded.allowedTools,
      disableModelInvocation: encoded.disableModelInvocation,
      files: Object.freeze(encoded.files.map((file) => Object.freeze({
        path: file.path,
        mode: file.mode,
        content: new Uint8Array(file.content),
      }))),
    });
  }

  #verifyConfigurationAssetRefs(configuration: AgentConfigurationRecord): void {
    this.#requireConfigurationAssetAggregateMetadataBounds(
      configuration.orgId,
      configuration.agentId,
      configuration.configuration,
    );
    const rows = this.#db.prepare(
      `SELECT asset_kind, asset_ordinal, asset_version_id, asset_digest
       FROM platform_agent_config_asset_refs
       WHERE org_id = ? AND agent_id = ? AND config_version = ?
       ORDER BY asset_kind, asset_ordinal`,
    ).all(configuration.orgId, configuration.agentId, configuration.configVersion) as SqlRow[];
    const expected = [
      ...configuration.configuration.tools.manifests.map((assetVersionId, assetOrdinal) => ({
        assetKind: "TOOL_MANIFEST" as const,
        assetOrdinal,
        assetVersionId,
      })),
      ...configuration.configuration.skills.map((assetVersionId, assetOrdinal) => ({
        assetKind: "SKILL" as const,
        assetOrdinal,
        assetVersionId,
      })),
    ];
    if (rows.length !== expected.length) {
      throw new Error("corrupt registry row: Agent configuration asset-reference count mismatch");
    }
    const byKey = new Map<string, SqlRow>();
    for (const row of rows) {
      const kind = text(row, "asset_kind");
      const ordinal = integer(row, "asset_ordinal");
      if ((kind !== "TOOL_MANIFEST" && kind !== "SKILL") || ordinal < 0) {
        throw new Error("corrupt registry row: invalid Agent configuration asset reference");
      }
      const key = `${kind}:${ordinal}`;
      if (byKey.has(key)) throw new Error("corrupt registry row: duplicate Agent configuration asset reference");
      byKey.set(key, row);
    }
    const manifests: ToolManifestVersionRecord[] = [];
    const skills: SkillVersionRecord[] = [];
    for (const item of expected) {
      const row = byKey.get(`${item.assetKind}:${item.assetOrdinal}`);
      if (!row || text(row, "asset_version_id") !== item.assetVersionId) {
        throw new Error("corrupt registry row: Agent configuration asset-reference identity mismatch");
      }
      const digest = text(row, "asset_digest");
      const asset = item.assetKind === "TOOL_MANIFEST"
        ? this.#requireToolManifestVersion(
            configuration.orgId,
            configuration.agentId,
            platformId("toolManifestVersion", item.assetVersionId),
          )
        : this.#requireSkillVersion(
            configuration.orgId,
            configuration.agentId,
            platformId("skillVersion", item.assetVersionId),
          );
      if (digest !== asset.digest) {
        throw new Error("corrupt registry row: Agent configuration pinned asset digest mismatch");
      }
      if (item.assetKind === "TOOL_MANIFEST") {
        manifests.push(asset as ToolManifestVersionRecord);
      } else {
        skills.push(asset as SkillVersionRecord);
      }
    }
    try {
      validateConfigurationAssetSet(configuration.configuration, manifests, skills);
    } catch (error) {
      throw new Error(`corrupt registry row: Agent configuration asset set is invalid: ${String(error)}`);
    }
  }

  #requireConfiguration(orgId: string, agentId: AgentId, configVersion: number): AgentConfigurationRecord {
    const row = this.#db
      .prepare(
        `SELECT org_id, agent_id, config_version, schema_version, configuration_digest,
                configuration_json, created_by_actor_id, created_by_actor_assertion_id,
                created_trace_id, created_at_ms
         FROM platform_agent_config_versions
         WHERE org_id = ? AND agent_id = ? AND config_version = ?`,
      )
      .get(orgId, agentId, configVersion) as SqlRow | undefined;
    if (!row) {
      throw new RegistryError("NOT_FOUND", "Agent configuration does not exist in the authorized scope");
    }
    const configuration = configurationFromRow(row);
    this.#verifyConfigurationAssetRefs(configuration);
    return configuration;
  }

  #requireSession(orgId: string, agentId: AgentId, sessionId: SessionId): SessionRecord {
    const row = this.#db
      .prepare(
        `SELECT org_id, agent_id, session_id, title, status, created_config_version,
                created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms,
                archived_by_actor_id, archived_by_actor_assertion_id, archived_trace_id, archived_at_ms
         FROM platform_sessions
         WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
      )
      .get(orgId, agentId, sessionId) as SqlRow | undefined;
    if (!row) throw new RegistryError("NOT_FOUND", "Session does not exist in the authorized Agent scope");
    return sessionFromRow(row);
  }

  #requireWebSession(
    orgId: string,
    agentId: AgentId,
    sessionId: SessionId,
    webApplicationId: string,
    webConversationId: string,
  ): SessionRecord {
    const row = this.#db
      .prepare(
        `SELECT session.org_id, session.agent_id, session.session_id,
                session.title, session.status, session.created_config_version,
                session.created_by_actor_id, session.created_by_actor_assertion_id,
                session.created_trace_id, session.created_at_ms,
                session.archived_by_actor_id, session.archived_by_actor_assertion_id,
                session.archived_trace_id, session.archived_at_ms
         FROM platform_sessions session
         JOIN web_session_bindings binding
           ON binding.org_id = session.org_id
          AND binding.agent_id = session.agent_id
          AND binding.session_id = session.session_id
         WHERE session.org_id = ? AND session.agent_id = ? AND session.session_id = ?
           AND binding.application_id = ? AND binding.conversation_id = ?`,
      )
      .get(orgId, agentId, sessionId, webApplicationId, webConversationId) as SqlRow | undefined;
    if (!row) {
      throw new RegistryError(
        "NOT_FOUND",
        "Session does not exist in the authorized Web conversation scope",
      );
    }
    return sessionFromRow(row);
  }
}

/** The only control-plane surface intended for Web request handlers. */
export class PlatformWebControlPlane {
  readonly #core: SqlitePlatformRegistry;
  readonly #interactionAcceptor: VerifiedWebInteractionAcceptor;

  constructor(
    proof: typeof CONTROL_PLANE_FACADE_PROOF,
    core: SqlitePlatformRegistry,
    interactionAcceptor: VerifiedWebInteractionAcceptor,
  ) {
    if (proof !== CONTROL_PLANE_FACADE_PROOF) {
      throw new RegistryError("FORBIDDEN", "Web control-plane facade is factory-owned");
    }
    this.#core = core;
    this.#interactionAcceptor = interactionAcceptor;
  }

  #acceptedInteraction(value: unknown): VerifiedWebInteractionContext {
    try {
      return this.#interactionAcceptor.accept(value);
    } catch (error) {
      if (error instanceof WebInteractionVerificationError) {
        throw new RegistryError("UNAUTHENTICATED", "verified Web interaction context is required");
      }
      throw error;
    }
  }

  createAgent(
    credential: WebAuthCredential,
    input: { readonly displayName: string },
  ): AuthorizedOperationResult<AgentRecord> {
    return this.#core.webCreateAgent(credential, input);
  }

  publishConfiguration(
    credential: WebAuthCredential,
    agentId: string,
    input: {
      readonly expectedAgentRowVersion: number;
      readonly schemaVersion: number;
      readonly configuration: unknown;
    },
  ): AuthorizedOperationResult<AgentConfigurationRecord> {
    return this.#core.webPublishConfiguration(credential, agentId, input);
  }

  rollbackConfiguration(
    credential: WebAuthCredential,
    agentId: string,
    input: { readonly targetVersion: number; readonly expectedAgentRowVersion: number },
  ): AuthorizedOperationResult<AgentRecord> {
    return this.#core.webRollbackConfiguration(credential, agentId, input);
  }

  listSelectableAgents(
    credential: WebAuthCredential,
    interaction: VerifiedWebInteractionContext,
  ): AgentSelectionResult {
    const acceptedInteraction = this.#acceptedInteraction(interaction);
    return this.#core.webListSelectableAgents(credential, acceptedInteraction);
  }

  createSession(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string },
    input: { readonly title?: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webCreateSession(credential, { interaction, agentId: scope.agentId }, input);
  }

  listSessions(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string },
  ): AuthorizedOperationResult<readonly WebSessionSummary[]> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webListSessions(credential, { interaction, agentId: scope.agentId });
  }

  openSession(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webOpenSession(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  authorizeSessionMessage(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webAuthorizeSessionMessage(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  authorizeSessionUpload(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webAuthorizeSessionUpload(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  authorizeSessionDownload(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webAuthorizeSessionDownload(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  authorizeSessionStatus(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webAuthorizeSessionStatus(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  authorizeSessionResume(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webAuthorizeSessionResume(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  authorizeSessionAbort(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webAuthorizeSessionAbort(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  authorizeSessionRestore(
    credential: WebAuthCredential,
    scope: { readonly interaction: VerifiedWebInteractionContext; readonly agentId: string; readonly sessionId: string },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webAuthorizeSessionRestore(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }

  archiveSession(
    credential: WebAuthCredential,
    scope: {
      readonly interaction: VerifiedWebInteractionContext;
      readonly agentId: string;
      readonly sessionId: string;
    },
  ): AuthorizedOperationResult<WebSessionSummary> {
    const interaction = this.#acceptedInteraction(scope?.interaction);
    return this.#core.webArchiveSession(credential, {
      interaction,
      agentId: scope.agentId,
      sessionId: scope.sessionId,
    });
  }
}

/** Read-only, organization-bound projection for the trusted shared Runtime process. */
export class PlatformRuntimeControlPlane {
  readonly #core: SqlitePlatformRegistry;
  readonly #orgId: string;

  constructor(
    proof: typeof CONTROL_PLANE_FACADE_PROOF,
    core: SqlitePlatformRegistry,
    orgId: string,
  ) {
    if (proof !== CONTROL_PLANE_FACADE_PROOF) {
      throw new RegistryError("FORBIDDEN", "Runtime control-plane facade is factory-owned");
    }
    this.#core = core;
    this.#orgId = requiredText(orgId, "runtime.orgId");
  }

  resolveConfigurationAssets(
    agentId: string,
    configVersion: number,
    expectedConfigDigest: string,
  ): ResolvedAgentConfiguration {
    return this.#core.resolveConfigurationAssets(
      this.#orgId,
      agentId,
      configVersion,
      expectedConfigDigest,
    );
  }
}

/** Trusted provisioning, policy, and operator-inspection surface; never hand this object to Web routes. */
export class PlatformAdministrationControlPlane {
  readonly #core: SqlitePlatformRegistry;
  readonly #orgId: string;
  readonly #serviceId: string;

  constructor(
    proof: typeof CONTROL_PLANE_FACADE_PROOF,
    core: SqlitePlatformRegistry,
    authority: { readonly orgId: string; readonly serviceId: string },
  ) {
    if (proof !== CONTROL_PLANE_FACADE_PROOF) {
      throw new RegistryError("FORBIDDEN", "administration control-plane facade is factory-owned");
    }
    this.#core = core;
    this.#orgId = requiredText(authority.orgId, "administration.orgId");
    this.#serviceId = requiredText(authority.serviceId, "administration.serviceId");
  }

  #authorizedAttribution(value: OperationAttribution): OperationAttribution {
    const operation = attribution(value);
    if (operation.orgId !== this.#orgId || operation.actorId !== this.#serviceId) {
      throw new RegistryError("FORBIDDEN", "administration service authority does not match attribution");
    }
    return operation;
  }

  #authorizedOrg(orgId: string): string {
    const normalized = requiredText(orgId, "orgId");
    if (normalized !== this.#orgId) {
      throw new RegistryError("NOT_FOUND", "resource does not exist in the administration scope");
    }
    return normalized;
  }

  revokeWebAuthSession(attribution: OperationAttribution, authSessionId: string): void {
    this.#core.revokeWebAuthSession(this.#authorizedAttribution(attribution), authSessionId);
  }

  revokeActorIdentity(attribution: OperationAttribution, actorId: string): ActorIdentityRecord {
    return this.#core.revokeActorIdentity(this.#authorizedAttribution(attribution), actorId);
  }

  publishToolManifestVersion(
    attribution: OperationAttribution,
    agentId: string,
    manifest: unknown,
  ): ToolManifestVersionRecord {
    return this.#core.publishToolManifestVersion(
      this.#authorizedAttribution(attribution),
      agentId,
      manifest,
    );
  }

  publishSkillVersion(
    attribution: OperationAttribution,
    agentId: string,
    files: readonly SkillVersionFileInput[],
  ): SkillVersionRecord {
    return this.#core.publishSkillVersion(
      this.#authorizedAttribution(attribution),
      agentId,
      files,
    );
  }

  provisionWebConversation(
    attribution: OperationAttribution,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly active: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    return this.#core.provisionWebConversation(this.#authorizedAttribution(attribution), input);
  }

  setConversationAgentAllowlist(
    attribution: OperationAttribution,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly agentId: string;
      readonly allowed: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    return this.#core.setConversationAgentAllowlist(this.#authorizedAttribution(attribution), input);
  }

  setInteractionActionGrant(
    attribution: OperationAttribution,
    input: {
      readonly applicationId: string;
      readonly conversationId: string;
      readonly agentId: string;
      readonly action: InteractionAction;
      readonly subject: EntitlementSubject;
      readonly granted: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    return this.#core.setInteractionActionGrant(this.#authorizedAttribution(attribution), input);
  }

  setOrganizationAgentCreateGrant(
    attribution: OperationAttribution,
    input: {
      readonly subject: EntitlementSubject;
      readonly granted: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    return this.#core.setOrganizationAgentCreateGrant(this.#authorizedAttribution(attribution), input);
  }

  setAgentAdministrationGrant(
    attribution: OperationAttribution,
    input: {
      readonly agentId: string;
      readonly action: Exclude<AgentAdministrationAction, "AGENT_CREATE">;
      readonly subject: EntitlementSubject;
      readonly granted: boolean;
      readonly expectedRowVersion: number;
    },
  ): PolicyRevision {
    return this.#core.setAgentAdministrationGrant(this.#authorizedAttribution(attribution), input);
  }

  getWebConversationPolicy(input: {
    readonly applicationId: string;
    readonly conversationId: string;
  }): WebConversationPolicyRecord | null {
    return this.#core.readWebConversationPolicy(this.#orgId, input);
  }

  getConversationAgentAllowlist(input: {
    readonly applicationId: string;
    readonly conversationId: string;
    readonly agentId: string;
  }): ConversationAgentAllowlistRecord | null {
    return this.#core.readConversationAgentAllowlist(this.#orgId, input);
  }

  getInteractionActionGrant(input: {
    readonly applicationId: string;
    readonly conversationId: string;
    readonly agentId: string;
    readonly action: InteractionAction;
    readonly subject: EntitlementSubject;
  }): InteractionActionGrantRecord | null {
    return this.#core.readInteractionActionGrant(this.#orgId, input);
  }

  getOrganizationAgentCreateGrant(input: {
    readonly subject: EntitlementSubject;
  }): OrganizationAgentCreateGrantRecord | null {
    return this.#core.readOrganizationAgentCreateGrant(this.#orgId, input);
  }

  getAgentAdministrationGrant(input: {
    readonly agentId: string;
    readonly action: Exclude<AgentAdministrationAction, "AGENT_CREATE">;
    readonly subject: EntitlementSubject;
  }): AgentAdministrationGrantRecord | null {
    return this.#core.readAgentAdministrationGrant(this.#orgId, input);
  }

  canonicalConfigurationDigest(schemaVersion: number, configuration: unknown): ConfigurationDigest {
    return this.#core.canonicalConfigurationDigest(schemaVersion, configuration);
  }

  getAgent(orgId: string, agentId: string): AgentRecord {
    return this.#core.getAgent(this.#authorizedOrg(orgId), agentId);
  }

  listAgents(orgId: string): readonly AgentRecord[] {
    return this.#core.listAgents(this.#authorizedOrg(orgId));
  }

  getConfiguration(orgId: string, agentId: string, configVersion: number): AgentConfigurationRecord {
    return this.#core.getConfiguration(this.#authorizedOrg(orgId), agentId, configVersion);
  }

  getToolManifestVersion(
    orgId: string,
    agentId: string,
    assetVersionId: string,
  ): ToolManifestVersionRecord {
    return this.#core.getToolManifestVersion(
      this.#authorizedOrg(orgId),
      agentId,
      assetVersionId,
    );
  }

  getSkillVersion(
    orgId: string,
    agentId: string,
    assetVersionId: string,
  ): SkillVersionRecord {
    return this.#core.getSkillVersion(
      this.#authorizedOrg(orgId),
      agentId,
      assetVersionId,
    );
  }

  getSession(orgId: string, agentId: string, sessionId: string): SessionRecord {
    return this.#core.getSession(this.#authorizedOrg(orgId), agentId, sessionId);
  }

  listSessions(orgId: string, agentId: string): readonly SessionRecord[] {
    return this.#core.listSessions(this.#authorizedOrg(orgId), agentId);
  }

  listAuditEvents(orgId: string, agentId: string): readonly RegistryAuditEvent[] {
    return this.#core.listAuditEvents(this.#authorizedOrg(orgId), agentId);
  }
}

/**
 * Local trusted callback seam for the historical Registry. It deliberately owns
 * only identity provisioning and Web-session issuance; it is not the final-v12
 * OIDC transaction or credential contract.
 */
export class PlatformWebIdentityCallbackControlPlane {
  readonly #core: SqlitePlatformRegistry;
  readonly #identityAcceptor: VerifiedWebIdentityAcceptor;
  readonly #orgId: string;
  readonly #serviceId: string;

  constructor(
    proof: typeof CONTROL_PLANE_FACADE_PROOF,
    core: SqlitePlatformRegistry,
    identityAcceptor: VerifiedWebIdentityAcceptor,
    authority: { readonly orgId: string; readonly serviceId: string },
  ) {
    if (proof !== CONTROL_PLANE_FACADE_PROOF) {
      throw new RegistryError("FORBIDDEN", "Web identity-callback facade is factory-owned");
    }
    this.#core = core;
    this.#identityAcceptor = identityAcceptor;
    this.#orgId = requiredText(authority.orgId, "identityCallback.orgId");
    this.#serviceId = requiredText(authority.serviceId, "identityCallback.serviceId");
  }

  #acceptedIdentity(value: unknown): VerifiedWebIdentity {
    try {
      return this.#identityAcceptor.accept(value);
    } catch (error) {
      if (error instanceof WebIdentityVerificationError) {
        throw new RegistryError("UNAUTHENTICATED", "verified Web identity is required");
      }
      throw error;
    }
  }

  #authorizedAttribution(value: OperationAttribution): OperationAttribution {
    const operation = attribution(value);
    if (operation.orgId !== this.#orgId || operation.actorId !== this.#serviceId) {
      throw new RegistryError("FORBIDDEN", "identity-callback service authority does not match attribution");
    }
    return operation;
  }

  provisionActorIdentity(
    attributionValue: OperationAttribution,
    identityValue: VerifiedWebIdentity,
  ): ActorIdentityRecord {
    const identity = this.#acceptedIdentity(identityValue);
    return this.#core.provisionActorIdentity(this.#authorizedAttribution(attributionValue), identity);
  }

  issueWebAuthSession(
    attributionValue: OperationAttribution,
    identityValue: VerifiedWebIdentity,
  ): IssuedWebAuthSession {
    const identity = this.#acceptedIdentity(identityValue);
    return this.#core.issueWebAuthSession(this.#authorizedAttribution(attributionValue), identity);
  }
}

export interface OpenPlatformWebControlPlane {
  readonly web: PlatformWebControlPlane;
  close(): void;
}

export interface OpenPlatformAdministrationControlPlane {
  readonly administration: PlatformAdministrationControlPlane;
  close(): void;
}

export interface OpenPlatformWebIdentityCallbackControlPlane {
  readonly identityCallback: PlatformWebIdentityCallbackControlPlane;
  close(): void;
}

export interface OpenPlatformRuntimeControlPlane {
  readonly runtime: PlatformRuntimeControlPlane;
  close(): void;
}

interface PlatformControlPlaneOpenOptions {
  readonly timeoutMs?: number;
}

export interface PlatformWebControlPlaneOptions extends PlatformControlPlaneOpenOptions {
  readonly interactionAcceptor: VerifiedWebInteractionAcceptor;
}

export interface PlatformRuntimeControlPlaneOptions extends PlatformControlPlaneOpenOptions {
  readonly orgId: string;
}

export interface PlatformAdministrationControlPlaneOptions extends PlatformControlPlaneOpenOptions {
  /** Stable identity secret; use the same bytes after restart. Never derive it from request data. */
  readonly identitySubjectHmacKey: Uint8Array;
  /** Stable secret mounted only into the administration process, never into the Web process. */
  readonly administrationSecret: Uint8Array;
  readonly orgId: string;
  readonly serviceId: string;
}

export interface PlatformWebIdentityCallbackControlPlaneOptions {
  readonly identityAcceptor: VerifiedWebIdentityAcceptor;
  /** Historical local Registry lookup secret; not the final-v12 identity key contract. */
  readonly identitySubjectHmacKey: Uint8Array;
  /** Historical local Registry opener secret; never expose it to a Web route. */
  readonly administrationSecret: Uint8Array;
  readonly orgId: string;
  readonly serviceId: string;
  readonly timeoutMs?: number;
}

export function openPlatformWebControlPlane(
  databasePath: string,
  options: PlatformWebControlPlaneOptions,
): OpenPlatformWebControlPlane {
  if (!options?.interactionAcceptor || typeof options.interactionAcceptor.accept !== "function") {
    throw new RegistryError("INVALID_ARGUMENT", "a verified Web interaction acceptor is required");
  }
  const core = new SqlitePlatformRegistry(databasePath, options);
  return Object.freeze({
    web: new PlatformWebControlPlane(
      CONTROL_PLANE_FACADE_PROOF,
      core,
      options.interactionAcceptor,
    ),
    close: () => core.close(),
  });
}

export function openPlatformWebIdentityCallbackControlPlane(
  databasePath: string,
  options: PlatformWebIdentityCallbackControlPlaneOptions,
): OpenPlatformWebIdentityCallbackControlPlane {
  if (!options?.identityAcceptor || typeof options.identityAcceptor.accept !== "function") {
    throw new RegistryError("INVALID_ARGUMENT", "a verified Web identity acceptor is required");
  }
  const core = new SqlitePlatformRegistry(databasePath, options);
  return Object.freeze({
    identityCallback: new PlatformWebIdentityCallbackControlPlane(
      CONTROL_PLANE_FACADE_PROOF,
      core,
      options.identityAcceptor,
      { orgId: options.orgId, serviceId: options.serviceId },
    ),
    close: () => core.close(),
  });
}

export function openPlatformRuntimeControlPlane(
  databasePath: string,
  options: PlatformRuntimeControlPlaneOptions,
): OpenPlatformRuntimeControlPlane {
  const core = new SqlitePlatformRegistry(databasePath, options);
  return Object.freeze({
    runtime: new PlatformRuntimeControlPlane(CONTROL_PLANE_FACADE_PROOF, core, options.orgId),
    close: () => core.close(),
  });
}

export function openPlatformAdministrationControlPlane(
  databasePath: string,
  options: PlatformAdministrationControlPlaneOptions,
): OpenPlatformAdministrationControlPlane {
  const core = new SqlitePlatformRegistry(databasePath, options);
  return Object.freeze({
    administration: new PlatformAdministrationControlPlane(
      CONTROL_PLANE_FACADE_PROOF,
      core,
      { orgId: options.orgId, serviceId: options.serviceId },
    ),
    close: () => core.close(),
  });
}

function agentFromRow(row: SqlRow): AgentRecord {
  const status = text(row, "status");
  if (status !== "ACTIVE" && status !== "ARCHIVED") {
    throw new Error("corrupt registry row: invalid Agent status");
  }
  return Object.freeze({
    orgId: text(row, "org_id"),
    agentId: platformId("agent", text(row, "agent_id")),
    displayName: text(row, "display_name"),
    status,
    currentConfigVersion: nullableInteger(row, "current_config_version"),
    rowVersion: integer(row, "row_version"),
    createdByActorId: text(row, "created_by_actor_id"),
    createdByActorAssertionId: platformId("assertion", text(row, "created_by_actor_assertion_id")),
    createdTraceId: text(row, "created_trace_id"),
    createdAtMs: integer(row, "created_at_ms"),
    updatedAtMs: integer(row, "updated_at_ms"),
  });
}

function webAgentSummary(agent: AgentRecord): WebAgentSummary {
  return Object.freeze({
    agentId: agent.agentId,
    displayName: agent.displayName,
    status: agent.status,
  });
}

function webSessionSummary(session: SessionRecord): WebSessionSummary {
  return Object.freeze({
    agentId: session.agentId,
    sessionId: session.sessionId,
    title: session.title,
    status: session.status,
    createdAtMs: session.createdAtMs,
    archivedAtMs: session.archivedAtMs,
  });
}

function actorIdentityFromRow(row: SqlRow): ActorIdentityRecord {
  const status = text(row, "status");
  if (status !== "ACTIVE" && status !== "REVOKED") {
    throw new Error("corrupt registry row: invalid actor identity status");
  }
  return Object.freeze({
    orgId: text(row, "org_id"),
    actorId: platformId("actor", text(row, "actor_id")),
    issuer: text(row, "issuer"),
    providerSubjectDigest: text(row, "provider_subject_digest"),
    status,
    createdAtMs: integer(row, "created_at_ms"),
  });
}

function assetVersionFromRow(row: SqlRow): AgentAssetVersionMetadata {
  const kind = text(row, "asset_kind");
  if (kind !== "TOOL_MANIFEST" && kind !== "SKILL") {
    throw new Error("corrupt registry row: invalid Agent asset kind");
  }
  const assetVersionId = kind === "TOOL_MANIFEST"
    ? platformId("toolManifestVersion", text(row, "asset_version_id"))
    : platformId("skillVersion", text(row, "asset_version_id"));
  const digest = text(row, "asset_digest");
  if (!/^[a-f0-9]{64}$/.test(digest)) {
    throw new Error("corrupt registry row: invalid Agent asset digest");
  }
  const fileCount = integer(row, "file_count");
  const byteSize = integer(row, "byte_size");
  if (fileCount < 1 || byteSize < 0) {
    throw new Error("corrupt registry row: invalid Agent asset size metadata");
  }
  return Object.freeze({
    orgId: text(row, "org_id"),
    agentId: platformId("agent", text(row, "agent_id")),
    assetVersionId,
    kind,
    digest,
    fileCount,
    byteSize,
    createdByServiceId: text(row, "created_by_service_id"),
    createdTraceId: text(row, "created_trace_id"),
    createdAtMs: integer(row, "created_at_ms"),
  });
}

function configurationFromRow(row: SqlRow): AgentConfigurationRecord {
  const schemaVersion = integer(row, "schema_version");
  const configurationJson = text(row, "configuration_json");
  const configuration = parseJson(configurationJson, "configuration_json");
  const recomputed = configurationDigest(schemaVersion, configuration);
  const storedDigest = text(row, "configuration_digest");
  if (recomputed.json !== configurationJson) {
    throw new Error("corrupt registry row: configuration_json is not canonical JSON");
  }
  if (!/^[a-f0-9]{64}$/.test(storedDigest) || recomputed.digest !== storedDigest) {
    throw new Error("corrupt registry row: configuration_digest does not match configuration_json");
  }
  return Object.freeze({
    orgId: text(row, "org_id"),
    agentId: platformId("agent", text(row, "agent_id")),
    configVersion: integer(row, "config_version"),
    schemaVersion,
    digest: storedDigest,
    configurationJson,
    configuration: recomputed.configuration,
    createdByActorId: text(row, "created_by_actor_id"),
    createdByActorAssertionId: platformId("assertion", text(row, "created_by_actor_assertion_id")),
    createdTraceId: text(row, "created_trace_id"),
    createdAtMs: integer(row, "created_at_ms"),
  });
}

function sessionFromRow(row: SqlRow): SessionRecord {
  const status = text(row, "status");
  if (status !== "ACTIVE" && status !== "ARCHIVED") {
    throw new Error("corrupt registry row: invalid Session status");
  }
  return Object.freeze({
    orgId: text(row, "org_id"),
    agentId: platformId("agent", text(row, "agent_id")),
    sessionId: platformId("session", text(row, "session_id")),
    title: nullableText(row, "title"),
    status,
    createdConfigVersion: integer(row, "created_config_version"),
    createdByActorId: text(row, "created_by_actor_id"),
    createdByActorAssertionId: platformId("assertion", text(row, "created_by_actor_assertion_id")),
    createdTraceId: text(row, "created_trace_id"),
    createdAtMs: integer(row, "created_at_ms"),
    archivedByActorId: nullableText(row, "archived_by_actor_id"),
    archivedByActorAssertionId: nullablePlatformId("assertion", row, "archived_by_actor_assertion_id"),
    archivedTraceId: nullableText(row, "archived_trace_id"),
    archivedAtMs: nullableInteger(row, "archived_at_ms"),
  });
}

function auditFromRow(row: SqlRow): RegistryAuditEvent {
  const action = text(row, "action");
  if (
    action !== "AGENT_CREATED" &&
    action !== "CONFIG_PUBLISHED" &&
    action !== "CONFIG_ROLLED_BACK" &&
    action !== "SESSION_CREATED" &&
    action !== "SESSION_ARCHIVED"
  ) {
    throw new Error("corrupt registry row: invalid audit action");
  }
  const sessionId = nullableText(row, "session_id");
  return Object.freeze({
    sequence: integer(row, "event_sequence"),
    eventId: platformId("audit", text(row, "event_id")),
    orgId: text(row, "org_id"),
    agentId: platformId("agent", text(row, "agent_id")),
    sessionId: sessionId === null ? null : platformId("session", sessionId),
    configVersion: nullableInteger(row, "config_version"),
    action,
    actorId: text(row, "actor_id"),
    actorAssertionId: platformId("assertion", text(row, "actor_assertion_id")),
    traceId: text(row, "trace_id"),
    payload: parseJson(text(row, "payload_json"), "payload_json"),
    createdAtMs: integer(row, "created_at_ms"),
  });
}
