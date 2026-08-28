import {
  createHash,
  createHmac,
  hkdfSync,
  timingSafeEqual,
} from "node:crypto";
import { types as utilTypes } from "node:util";
import BetterSqlite3 from "better-sqlite3";

import {
  RegistryWriterErrorV12,
  type RegistryStoredActorFactIntegrityPortV12,
  type RegistryStoredAssetPublicationFactV12,
  type RegistryStoredConfigurationPublicationFactV12,
} from "./registry-admin-policy-v12.ts";

export interface RegistryStoredActorFactIntegritySqliteFactoryInputV12 {
  readonly openFreshExistingOnlyConnection: () => unknown;
  readonly registryRequestRoot: Uint8Array;
}

type StoredKind = "text" | "integer" | "blob";
type StoredColumn = readonly [name: string, kind: StoredKind, nullable: boolean];
type StoredRow = Readonly<Record<string, unknown>>;
type ParsedRow = Readonly<Record<string, string | bigint | Uint8Array | null>>;
type Binding = null | string | bigint | Uint8Array;
type StoredFactDatabase = BetterSqlite3.Database;
type StoredFactStatement = BetterSqlite3.Statement;

const TEXT_ENCODER = new TextEncoder();
const TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const MAX_SIGNED_64 = 9_223_372_036_854_775_807n;
const MAX_SAFE_INTEGER_BIGINT = 9_007_199_254_740_991n;
const MAX_REQUEST_BYTES = 67_108_864;
const PLATFORM_ID = /^(?:agt|act|asn|aud|rwo|trc|was|ins|tmv|skv)_[A-Za-z0-9_-]{22}$/;
const DIGEST = /^[0-9a-f]{64}$/;
const seenConnections = new WeakSet<StoredFactDatabase>();
const STORED_FACT_CONNECTION_RESERVATION = Symbol(
  "RegistryStoredActorFactIntegritySqliteV12.connectionReservation",
);
let storedFactConnectionAdoptionCritical = false;

const FACTORY_KEYS = [
  "openFreshExistingOnlyConnection",
  "registryRequestRoot",
] as const;

const ASSET_FACT_KEYS = [
  "orgId",
  "agentId",
  "assetVersionId",
  "assetKind",
  "assetDigest",
  "createdByActorId",
  "createdByActorAssertionId",
  "createdByServicePrincipalId",
  "createdTraceId",
  "createdAtMs",
  "requestCanonicalBytes",
] as const;

const CONFIG_FACT_KEYS = [
  "orgId",
  "agentId",
  "configVersion",
  "configurationDigest",
  "resolvedBundleDigest",
  "createdByActorId",
  "createdByActorAssertionId",
  "createdTraceId",
  "createdAtMs",
  "expectedAgentRowVersion",
  "agentRowVersion",
  "requestCanonicalBytes",
] as const;

const OPERATION_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["operation_id", "text", false],
  ["org_id", "text", false],
  ["application_id", "text", false],
  ["installation_id", "text", false],
  ["auth_session_id", "text", false],
  ["actor_id", "text", false],
  ["authorizing_action", "text", false],
  ["fact_kind", "text", false],
  ["canonical_request_bytes", "blob", false],
  ["canonical_request_digest", "blob", false],
  ["assertion_id", "text", false],
  ["audit_event_id", "text", false],
  ["trace_id", "text", false],
  ["executor_service_principal_id", "text", false],
  ["issued_at_ms", "integer", false],
  ["expires_at_ms", "integer", false],
  ["committed_at_ms", "integer", false],
  ["agent_id", "text", true],
  ["session_id", "text", true],
  ["conversation_id", "text", true],
  ["target_admin_action", "text", true],
  ["target_interaction_action", "text", true],
  ["subject_kind", "text", true],
  ["subject_issuer", "text", true],
  ["subject_id", "text", true],
  ["desired_status", "text", true],
  ["expected_revision", "integer", true],
  ["resulting_revision", "integer", true],
  ["expected_agent_current_config_version", "integer", true],
  ["expected_agent_next_config_version", "integer", true],
  ["expected_agent_row_version", "integer", true],
  ["expected_agent_display_name", "text", true],
  ["expected_agent_status", "text", true],
  ["expected_agent_creator_actor_id", "text", true],
  ["expected_agent_creator_assertion_id", "text", true],
  ["expected_agent_creator_trace_id", "text", true],
  ["expected_agent_created_at_ms", "integer", true],
  ["expected_agent_updated_at_ms", "integer", true],
  ["config_version", "integer", true],
  ["configuration_digest", "text", true],
  ["resolved_bundle_digest", "text", true],
  ["asset_version_id", "text", true],
  ["asset_kind", "text", true],
  ["asset_digest", "text", true],
  ["agent_fact_assertion_id", "text", true],
  ["org_grant_fact_operation_id", "text", true],
  ["agent_grant_fact_operation_id", "text", true],
  ["config_fact_assertion_id", "text", true],
  ["asset_fact_assertion_id", "text", true],
  ["conversation_fact_operation_id", "text", true],
  ["conversation_agent_fact_operation_id", "text", true],
  ["interaction_grant_fact_operation_id", "text", true],
  ["session_binding_fact_operation_id", "text", true],
]);

const ASSERTION_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["assertion_id", "text", false], ["org_id", "text", false],
  ["application_id", "text", true], ["installation_id", "text", true],
  ["auth_session_id", "text", false], ["actor_id", "text", false],
  ["write_operation_id", "text", true], ["action", "text", false],
  ["authorization_plane", "text", false], ["authorizing_action", "text", false],
  ["agent_id", "text", true], ["session_id", "text", true],
  ["conversation_id", "text", true], ["matched_subject_kind", "text", false],
  ["matched_subject_issuer", "text", false], ["matched_subject_id", "text", false],
  ["authorization_revision", "integer", false], ["conversation_revision", "integer", true],
  ["conversation_agent_revision", "integer", true], ["interaction_grant_revision", "integer", true],
  ["expected_target_revision", "integer", true], ["expected_agent_row_version", "integer", true],
  ["trace_id", "text", false], ["expires_at_ms", "integer", false],
  ["created_at_ms", "integer", false],
]);

const AUDIT_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["audit_event_id", "text", false], ["actor_assertion_id", "text", false],
  ["write_operation_id", "text", false], ["audit_action", "text", false],
  ["org_id", "text", false], ["actor_id", "text", false],
  ["executor_service_principal_id", "text", false], ["trace_id", "text", false],
  ["created_at_ms", "integer", false], ["fact_revision", "integer", true],
  ["application_id", "text", true], ["installation_id", "text", true],
  ["conversation_id", "text", true], ["agent_id", "text", true],
  ["session_id", "text", true], ["config_version", "integer", true],
  ["configuration_digest", "text", true], ["resolved_bundle_digest", "text", true],
  ["asset_version_id", "text", true], ["asset_kind", "text", true],
  ["asset_digest", "text", true], ["policy_action", "text", true],
  ["subject_kind", "text", true], ["subject_issuer", "text", true],
  ["subject_id", "text", true], ["resulting_status", "text", true],
]);

const ASSET_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["agent_id", "text", false],
  ["asset_version_id", "text", false], ["asset_kind", "text", false],
  ["asset_digest", "text", false], ["file_count", "integer", false],
  ["byte_size", "integer", false], ["created_by_actor_id", "text", false],
  ["created_by_actor_assertion_id", "text", false],
  ["created_by_service_principal_id", "text", false],
  ["created_trace_id", "text", false], ["created_at_ms", "integer", false],
]);

const CONFIG_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["agent_id", "text", false],
  ["config_version", "integer", false], ["schema_version", "integer", false],
  ["configuration_digest", "text", false], ["configuration_json", "text", false],
  ["tool_manifest_ref_count", "integer", false], ["skill_ref_count", "integer", false],
  ["resolved_bundle_digest", "text", false], ["created_by_actor_id", "text", false],
  ["created_by_actor_assertion_id", "text", false], ["created_trace_id", "text", false],
  ["created_at_ms", "integer", false],
]);

const PROFILE_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["application_id", "text", false],
  ["installation_id", "text", false], ["registry_request_key_verifier", "blob", false],
  ["created_by_service_principal_id", "text", false], ["created_trace_id", "text", false],
  ["created_at_ms", "integer", false],
]);

const SESSION_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["application_id", "text", false],
  ["installation_id", "text", false], ["auth_session_id", "text", false],
  ["token_digest", "blob", false], ["csrf_digest", "blob", false],
  ["actor_id", "text", false], ["issuer", "text", false],
  ["provider_issued_at_ms", "integer", false], ["provider_expires_at_ms", "integer", false],
  ["expires_at_ms", "integer", false], ["group_subject_count", "integer", false],
  ["role_subject_count", "integer", false], ["status", "text", false],
  ["row_version", "integer", false], ["created_by_service_principal_id", "text", false],
  ["created_trace_id", "text", false], ["created_at_ms", "integer", false],
  ["revoked_by_service_principal_id", "text", true], ["revoked_trace_id", "text", true],
  ["revoked_at_ms", "integer", true],
]);

const ACTOR_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["actor_id", "text", false],
  ["issuer", "text", false], ["provider_subject_lookup_v2", "blob", false],
  ["status", "text", false], ["row_version", "integer", false],
  ["created_by_service_principal_id", "text", false], ["created_trace_id", "text", false],
  ["created_at_ms", "integer", false], ["revoked_by_service_principal_id", "text", true],
  ["revoked_trace_id", "text", true], ["revoked_at_ms", "integer", true],
]);

const GRANT_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["agent_id", "text", false],
  ["action", "text", false], ["subject_kind", "text", false],
  ["subject_issuer", "text", false], ["subject_id", "text", false],
  ["revision", "integer", false], ["status", "text", false],
  ["write_operation_id", "text", false], ["changed_by_actor_id", "text", false],
  ["changed_by_actor_assertion_id", "text", false], ["changed_by_audit_event_id", "text", false],
  ["change_trace_id", "text", false], ["changed_at_ms", "integer", false],
]);

const AGENT_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["agent_id", "text", false],
  ["display_name", "text", false], ["status", "text", false],
  ["current_config_version", "integer", true], ["next_config_version", "integer", false],
  ["row_version", "integer", false], ["created_by_actor_id", "text", false],
  ["created_by_actor_assertion_id", "text", false], ["created_by_write_operation_id", "text", false],
  ["created_trace_id", "text", false], ["created_at_ms", "integer", false],
  ["updated_at_ms", "integer", false],
]);

const SUBJECT_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["org_id", "text", false], ["application_id", "text", false],
  ["installation_id", "text", false], ["auth_session_id", "text", false],
  ["subject_kind", "text", false], ["subject_id", "text", false],
]);

const SERVICE_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["service_principal_id", "text", false],
]);

function projection(alias: string, columns: readonly StoredColumn[]): string {
  return columns.map(([name, kind]) => {
    const value = kind === "text" ? `CAST(${alias}.${name} AS BLOB)` : `${alias}.${name}`;
    return `typeof(${alias}.${name}) AS t_${name}, ${value} AS v_${name}`;
  }).join(",\n  ");
}

const ASSET_FACT_SQL = `SELECT
  ${projection("f", ASSET_COLUMNS)}
FROM main.platform_agent_asset_versions AS f
WHERE f.created_by_actor_assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR (f.org_id COLLATE BINARY = ? COLLATE BINARY
       AND f.agent_id COLLATE BINARY = ? COLLATE BINARY
       AND f.asset_version_id COLLATE BINARY = ? COLLATE BINARY)`;

const CONFIG_FACT_SQL = `SELECT
  ${projection("f", CONFIG_COLUMNS)}
FROM main.platform_agent_config_versions AS f
WHERE f.created_by_actor_assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR (f.org_id COLLATE BINARY = ? COLLATE BINARY
       AND f.agent_id COLLATE BINARY = ? COLLATE BINARY
       AND f.config_version = ?)`;

const ASSET_OPERATION_SQL = `SELECT
  ${projection("o", OPERATION_COLUMNS)}
FROM main.web_registry_write_operations AS o
WHERE o.assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR o.asset_fact_assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR (o.org_id COLLATE BINARY = ? COLLATE BINARY
       AND o.agent_id COLLATE BINARY = ? COLLATE BINARY
       AND o.asset_version_id COLLATE BINARY = ? COLLATE BINARY)`;

const CONFIG_OPERATION_SQL = `SELECT
  ${projection("o", OPERATION_COLUMNS)}
FROM main.web_registry_write_operations AS o
WHERE o.assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR o.config_fact_assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR (o.fact_kind COLLATE BINARY IS 'CONFIGURATION' COLLATE BINARY
       AND o.org_id COLLATE BINARY = ? COLLATE BINARY
       AND o.agent_id COLLATE BINARY = ? COLLATE BINARY
       AND o.config_version = ?)`;

const ASSERTION_SQL = `SELECT
  ${projection("a", ASSERTION_COLUMNS)}
FROM main.platform_actor_assertions AS a
WHERE a.assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR a.write_operation_id COLLATE BINARY = ? COLLATE BINARY`;

const AUDIT_SQL = `SELECT
  ${projection("e", AUDIT_COLUMNS)}
FROM main.platform_actor_audit_events AS e
WHERE e.audit_event_id COLLATE BINARY = ? COLLATE BINARY
   OR e.actor_assertion_id COLLATE BINARY = ? COLLATE BINARY
   OR e.write_operation_id COLLATE BINARY = ? COLLATE BINARY`;

const PROFILE_SQL = `SELECT
  ${projection("p", PROFILE_COLUMNS)}
FROM main.web_registry_request_key_profiles AS p
WHERE p.org_id COLLATE BINARY = ? COLLATE BINARY
  AND p.application_id COLLATE BINARY = ? COLLATE BINARY
  AND p.installation_id COLLATE BINARY = ? COLLATE BINARY`;

const SESSION_SQL = `SELECT
  ${projection("s", SESSION_COLUMNS)}
FROM main.web_auth_sessions AS s
WHERE s.org_id COLLATE BINARY = ? COLLATE BINARY
  AND s.application_id COLLATE BINARY = ? COLLATE BINARY
  AND s.installation_id COLLATE BINARY = ? COLLATE BINARY
  AND s.auth_session_id COLLATE BINARY = ? COLLATE BINARY`;

const ACTOR_SQL = `SELECT
  ${projection("i", ACTOR_COLUMNS)}
FROM main.platform_actor_identities AS i
WHERE i.org_id COLLATE BINARY = ? COLLATE BINARY
  AND i.actor_id COLLATE BINARY = ? COLLATE BINARY`;

const GRANT_SQL = `SELECT
  ${projection("g", GRANT_COLUMNS)}
FROM main.platform_agent_admin_action_grant_revisions AS g
WHERE g.org_id COLLATE BINARY = ? COLLATE BINARY
  AND g.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND g.action COLLATE BINARY = ? COLLATE BINARY
  AND g.subject_kind COLLATE BINARY = ? COLLATE BINARY
  AND g.subject_issuer COLLATE BINARY = ? COLLATE BINARY
  AND g.subject_id COLLATE BINARY = ? COLLATE BINARY
  AND g.revision = ?`;

const AGENT_SQL = `SELECT
  ${projection("g", AGENT_COLUMNS)}
FROM main.platform_agents AS g
WHERE g.org_id COLLATE BINARY = ? COLLATE BINARY
  AND g.agent_id COLLATE BINARY = ? COLLATE BINARY`;

const PREVIOUS_CONFIG_SQL = `SELECT
  ${projection("f", CONFIG_COLUMNS)}
FROM main.platform_agent_config_versions AS f
WHERE f.org_id COLLATE BINARY = ? COLLATE BINARY
  AND f.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND f.config_version = ?`;

const SUBJECT_SQL = `SELECT
  ${projection("s", SUBJECT_COLUMNS)}
FROM main.web_auth_session_subjects AS s
WHERE s.org_id COLLATE BINARY = ? COLLATE BINARY
  AND s.application_id COLLATE BINARY = ? COLLATE BINARY
  AND s.installation_id COLLATE BINARY = ? COLLATE BINARY
  AND s.auth_session_id COLLATE BINARY = ? COLLATE BINARY
  AND s.subject_kind COLLATE BINARY = ? COLLATE BINARY
  AND s.subject_id COLLATE BINARY = ? COLLATE BINARY`;

const SERVICE_SQL = `SELECT
  ${projection("s", SERVICE_COLUMNS)}
FROM main.platform_service_principals AS s
WHERE s.service_principal_id COLLATE BINARY = ? COLLATE BINARY`;

const SUBJECT_COUNTS_SQL = `SELECT
  typeof(count(*)) AS t_total_count,
  count(*) AS v_total_count,
  typeof(sum(CASE WHEN s.subject_kind = 'GROUP' THEN 1 ELSE 0 END)) AS t_group_count,
  sum(CASE WHEN s.subject_kind = 'GROUP' THEN 1 ELSE 0 END) AS v_group_count,
  typeof(sum(CASE WHEN s.subject_kind = 'ROLE' THEN 1 ELSE 0 END)) AS t_role_count,
  sum(CASE WHEN s.subject_kind = 'ROLE' THEN 1 ELSE 0 END) AS v_role_count,
  typeof(sum(CASE WHEN s.subject_kind NOT IN ('GROUP','ROLE') THEN 1 ELSE 0 END)) AS t_invalid_count,
  sum(CASE WHEN s.subject_kind NOT IN ('GROUP','ROLE') THEN 1 ELSE 0 END) AS v_invalid_count
FROM main.web_auth_session_subjects AS s
WHERE s.org_id COLLATE BINARY = ? COLLATE BINARY
  AND s.application_id COLLATE BINARY = ? COLLATE BINARY
  AND s.installation_id COLLATE BINARY = ? COLLATE BINARY
  AND s.auth_session_id COLLATE BINARY = ? COLLATE BINARY`;

const SUBJECT_COUNT_COLUMNS = Object.freeze<readonly StoredColumn[]>([
  ["total_count", "integer", false],
  ["group_count", "integer", false],
  ["role_count", "integer", false],
  ["invalid_count", "integer", false],
]);

const DATABASE_LIST_SQL = "PRAGMA database_list";
const TOTAL_CHANGES_SQL = "SELECT total_changes() AS total_changes";

function corrupt(message: string): never {
  throw new RegistryWriterErrorV12("CORRUPT_STORED_STATE", message);
}

function unavailable(message: string): never {
  throw new RegistryWriterErrorV12("UNAVAILABLE", message);
}

function isExactUint8Array(value: unknown): value is Uint8Array {
  if (
    typeof value !== "object" ||
    value === null ||
    utilTypes.isProxy(value) ||
    Object.getPrototypeOf(value) !== Uint8Array.prototype ||
    Object.getPrototypeOf((value as Uint8Array).buffer) !== ArrayBuffer.prototype ||
    ((value as Uint8Array).buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    return false;
  }
  try {
    void (value as Uint8Array).byteLength;
    return true;
  } catch {
    return false;
  }
}

function copyBytes(value: unknown, minimum: number, maximum: number, label: string): Uint8Array {
  if (!isExactUint8Array(value)) {
    throw new TypeError(`${label} must be an exact Uint8Array`);
  }
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(value);
  } catch {
    throw new TypeError(`${label} must not be detached`);
  }
  if (bytes.byteLength < minimum || bytes.byteLength > maximum) {
    throw new TypeError(`${label} has an invalid byte length`);
  }
  return bytes;
}

function captureOwnData(
  value: unknown,
  keys: readonly string[],
  label: string,
): Readonly<Record<string, unknown>> {
  if (typeof value !== "object" || value === null || utilTypes.isProxy(value)) {
    throw new TypeError(`${label} must be an exact non-Proxy object`);
  }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const ownKeys = Reflect.ownKeys(descriptors);
  if (
    ownKeys.length !== keys.length ||
    ownKeys.some((key, index) => key !== keys[index])
  ) {
    throw new TypeError(`${label} has an invalid property set or order`);
  }
  const captured = Object.create(null) as Record<string, unknown>;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(`${label}.${key} must be an enumerable own data property`);
    }
    Object.defineProperty(captured, key, {
      value: descriptor.value,
      enumerable: true,
    });
  }
  return Object.freeze(captured);
}

function boundedText(value: unknown, minimum: number, maximum: number, label: string): string {
  if (typeof value !== "string" || value.includes("\0")) {
    corrupt(`${label} is not canonical text`);
  }
  const bytes = TEXT_ENCODER.encode(value);
  if (bytes.byteLength < minimum || bytes.byteLength > maximum) {
    corrupt(`${label} is outside its byte domain`);
  }
  return value;
}

function platformId(value: unknown, prefix: string, label: string): string {
  const text = boundedText(value, 26, 26, label);
  if (!PLATFORM_ID.test(text) || !text.startsWith(`${prefix}_`)) {
    corrupt(`${label} is not a canonical ${prefix} id`);
  }
  return text;
}

function digest(value: unknown, label: string): string {
  if (typeof value !== "string" || !DIGEST.test(value)) {
    corrupt(`${label} is not a canonical SHA-256 digest`);
  }
  return value;
}

function storedBigint(value: unknown, minimum: bigint, label: string): bigint {
  if (typeof value !== "bigint" || value < minimum || value > MAX_SIGNED_64) {
    corrupt(`${label} is outside its INTEGER domain`);
  }
  return value;
}

interface CapturedAssetFact {
  readonly orgId: string;
  readonly agentId: string;
  readonly assetVersionId: string;
  readonly assetKind: "TOOL_MANIFEST" | "SKILL";
  readonly assetDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdByServicePrincipalId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}

interface CapturedConfigurationFact {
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
  readonly requestCanonicalBytes: Uint8Array;
}

function captureAssetFact(value: RegistryStoredAssetPublicationFactV12): CapturedAssetFact {
  const fact = captureOwnData(value, ASSET_FACT_KEYS, "stored asset publication fact");
  const assetKind = fact.assetKind;
  if (assetKind !== "TOOL_MANIFEST" && assetKind !== "SKILL") {
    corrupt("stored asset fact kind is outside the closed domain");
  }
  const assetVersionId = platformId(
    fact.assetVersionId,
    assetKind === "TOOL_MANIFEST" ? "tmv" : "skv",
    "stored asset fact version id",
  );
  return Object.freeze({
    orgId: boundedText(fact.orgId, 1, 1_024, "stored asset fact org id"),
    agentId: platformId(fact.agentId, "agt", "stored asset fact Agent id"),
    assetVersionId,
    assetKind,
    assetDigest: digest(fact.assetDigest, "stored asset fact digest"),
    createdByActorId: platformId(fact.createdByActorId, "act", "stored asset fact actor id"),
    createdByActorAssertionId: platformId(
      fact.createdByActorAssertionId,
      "asn",
      "stored asset fact assertion id",
    ),
    createdByServicePrincipalId: boundedText(
      fact.createdByServicePrincipalId,
      1,
      1_024,
      "stored asset fact service principal id",
    ),
    createdTraceId: platformId(fact.createdTraceId, "trc", "stored asset fact trace id"),
    createdAtMs: storedBigint(fact.createdAtMs, 0n, "stored asset fact creation time"),
    requestCanonicalBytes: copyBytes(
      fact.requestCanonicalBytes,
      1,
      MAX_REQUEST_BYTES,
      "stored asset fact request bytes",
    ),
  });
}

function captureConfigurationFact(
  value: RegistryStoredConfigurationPublicationFactV12,
): CapturedConfigurationFact {
  const fact = captureOwnData(
    value,
    CONFIG_FACT_KEYS,
    "stored configuration publication fact",
  );
  const configVersion = storedBigint(fact.configVersion, 1n, "stored configuration version");
  const expectedAgentRowVersion = storedBigint(
    fact.expectedAgentRowVersion,
    1n,
    "stored configuration expected Agent row version",
  );
  const agentRowVersion = storedBigint(
    fact.agentRowVersion,
    2n,
    "stored configuration resulting Agent row version",
  );
  if (agentRowVersion !== expectedAgentRowVersion + 1n) {
    corrupt("stored configuration Agent row transition is not exact");
  }
  return Object.freeze({
    orgId: boundedText(fact.orgId, 1, 1_024, "stored configuration fact org id"),
    agentId: platformId(fact.agentId, "agt", "stored configuration fact Agent id"),
    configVersion,
    configurationDigest: digest(
      fact.configurationDigest,
      "stored configuration fact configuration digest",
    ),
    resolvedBundleDigest: digest(
      fact.resolvedBundleDigest,
      "stored configuration fact resolved bundle digest",
    ),
    createdByActorId: platformId(
      fact.createdByActorId,
      "act",
      "stored configuration fact actor id",
    ),
    createdByActorAssertionId: platformId(
      fact.createdByActorAssertionId,
      "asn",
      "stored configuration fact assertion id",
    ),
    createdTraceId: platformId(
      fact.createdTraceId,
      "trc",
      "stored configuration fact trace id",
    ),
    createdAtMs: storedBigint(fact.createdAtMs, 0n, "stored configuration fact creation time"),
    expectedAgentRowVersion,
    agentRowVersion,
    requestCanonicalBytes: copyBytes(
      fact.requestCanonicalBytes,
      1,
      MAX_REQUEST_BYTES,
      "stored configuration fact request bytes",
    ),
  });
}

function captureFactoryInput(
  value: RegistryStoredActorFactIntegritySqliteFactoryInputV12,
): Readonly<{
  readonly openFreshExistingOnlyConnection: () => unknown;
  readonly registryRequestRoot: Uint8Array;
}> {
  const input = captureOwnData(value, FACTORY_KEYS, "stored-fact integrity factory input");
  const opener = input.openFreshExistingOnlyConnection;
  if (typeof opener !== "function" || utilTypes.isProxy(opener)) {
    throw new TypeError("stored-fact integrity opener must be an exact function");
  }
  const root = copyBytes(input.registryRequestRoot, 32, 32, "Registry request root");
  return Object.freeze({
    openFreshExistingOnlyConnection: opener as () => unknown,
    registryRequestRoot: root,
  });
}

function statement(database: StoredFactDatabase, sql: string): StoredFactStatement {
  const prepared = database.prepare(sql);
  prepared.safeIntegers(true);
  return prepared;
}

function decodeStoredText(value: unknown, label: string): string {
  if (!(value instanceof Uint8Array)) corrupt(`${label} is not stored TEXT bytes`);
  let decoded: string;
  try {
    decoded = TEXT_DECODER.decode(value);
  } catch {
    corrupt(`${label} is not fatal UTF-8`);
  }
  const encoded = TEXT_ENCODER.encode(decoded);
  if (
    encoded.byteLength !== value.byteLength ||
    !timingSafeEqual(encoded, value) ||
    decoded.includes("\0")
  ) {
    corrupt(`${label} does not round-trip as canonical UTF-8`);
  }
  return decoded;
}

function parseRow(row: StoredRow, columns: readonly StoredColumn[], label: string): ParsedRow {
  const parsed = Object.create(null) as Record<string, string | bigint | Uint8Array | null>;
  for (const [name, kind, nullable] of columns) {
    const storageClass = row[`t_${name}`];
    const value = row[`v_${name}`];
    if (storageClass === "null") {
      if (!nullable || value !== null) corrupt(`${label}.${name} has an invalid NULL representation`);
      parsed[name] = null;
      continue;
    }
    if (storageClass !== kind) corrupt(`${label}.${name} has an invalid SQLite storage class`);
    if (kind === "text") {
      parsed[name] = decodeStoredText(value, `${label}.${name}`);
    } else if (kind === "integer") {
      if (typeof value !== "bigint") corrupt(`${label}.${name} is not exposed as bigint`);
      parsed[name] = value;
    } else {
      if (!(value instanceof Uint8Array)) corrupt(`${label}.${name} is not exposed as BLOB bytes`);
      parsed[name] = new Uint8Array(value);
    }
  }
  return Object.freeze(parsed);
}

function queryExactlyOne(
  database: StoredFactDatabase,
  sql: string,
  bindings: readonly Binding[],
  columns: readonly StoredColumn[],
  label: string,
): ParsedRow {
  const rows = statement(database, sql).all(...bindings) as StoredRow[];
  if (rows.length !== 1) corrupt(`${label} cardinality is not exactly one`);
  return parseRow(rows[0]!, columns, label);
}

function equalBytes(left: unknown, right: Uint8Array): boolean {
  return left instanceof Uint8Array &&
    left.byteLength === right.byteLength &&
    (left.byteLength === 0 || timingSafeEqual(left, right));
}

function expectValue(row: ParsedRow, name: string, expected: unknown, label: string): void {
  const actual = row[name];
  if (expected instanceof Uint8Array) {
    if (!equalBytes(actual, expected)) corrupt(`${label}.${name} differs from its exact value`);
    return;
  }
  if (actual !== expected) corrupt(`${label}.${name} differs from its exact value`);
}

function expectRow(
  row: ParsedRow,
  expected: Readonly<Record<string, unknown>>,
  label: string,
): void {
  for (const [name, value] of Object.entries(expected)) expectValue(row, name, value, label);
}

function requireText(row: ParsedRow, name: string, minimum: number, maximum: number, label: string): string {
  return boundedText(row[name], minimum, maximum, `${label}.${name}`);
}

function requireId(row: ParsedRow, name: string, prefix: string, label: string): string {
  return platformId(row[name], prefix, `${label}.${name}`);
}

function requireInteger(row: ParsedRow, name: string, minimum: bigint, label: string): bigint {
  return storedBigint(row[name], minimum, `${label}.${name}`);
}

function requireDigest(row: ParsedRow, name: string, label: string): string {
  return digest(row[name], `${label}.${name}`);
}

function requireBlob(row: ParsedRow, name: string, length: number, label: string): Uint8Array {
  const value = row[name];
  if (!(value instanceof Uint8Array) || value.byteLength !== length) {
    corrupt(`${label}.${name} has an invalid BLOB length`);
  }
  return value;
}

function assertNullableRevocation(
  row: ParsedRow,
  operationCreatedAtMs: bigint,
  label: string,
): void {
  const status = row.status;
  const service = row.revoked_by_service_principal_id;
  const trace = row.revoked_trace_id;
  const at = row.revoked_at_ms;
  if (status === "ACTIVE") {
    if (service !== null || trace !== null || at !== null) corrupt(`${label} ACTIVE revocation arms are not NULL`);
  } else if (status === "REVOKED") {
    boundedText(service, 1, 1_024, `${label}.revoked_by_service_principal_id`);
    platformId(trace, "trc", `${label}.revoked_trace_id`);
    const revokedAt = storedBigint(at, 0n, `${label}.revoked_at_ms`);
    if (revokedAt > MAX_SAFE_INTEGER_BIGINT) {
      corrupt(`${label}.revoked_at_ms exceeds the ingress time domain`);
    }
    if (revokedAt < operationCreatedAtMs) {
      corrupt(`${label} was already revoked at operation creation time`);
    }
  } else {
    corrupt(`${label}.status is outside the closed domain`);
  }
}

function u32(value: number): Uint8Array {
  const bytes = new Uint8Array(4);
  new DataView(bytes.buffer).setUint32(0, value, false);
  return bytes;
}

function frameText(value: string): Uint8Array {
  const bytes = TEXT_ENCODER.encode(value);
  const framed = new Uint8Array(4 + bytes.byteLength);
  framed.set(u32(bytes.byteLength));
  framed.set(bytes, 4);
  return framed;
}

function verifierFor(
  verifierKey: Uint8Array,
  orgId: string,
  applicationId: string,
  installationId: string,
): Uint8Array {
  const mac = createHmac("sha256", verifierKey);
  mac.update(TEXT_ENCODER.encode("agent-platform/registry-request-root-key-verifier/v1\0"));
  mac.update(frameText(orgId));
  mac.update(frameText(applicationId));
  mac.update(frameText(installationId));
  return new Uint8Array(mac.digest());
}

function pragmaValue(
  database: StoredFactDatabase,
  sql: string,
  name: string,
  expected: bigint,
): void {
  const row = statement(database, sql).get() as StoredRow | undefined;
  if (row?.[name] !== expected) unavailable(`stored-fact connection rejected exact PRAGMA ${name}`);
}

function adoptFreshConnection(opener: () => unknown): unknown {
  if (storedFactConnectionAdoptionCritical) {
    throw new TypeError("stored-fact connection adoption is reentrant");
  }
  storedFactConnectionAdoptionCritical = true;
  try {
    const value = Reflect.apply(opener, undefined, []) as unknown;
    Object.defineProperty(value as object, STORED_FACT_CONNECTION_RESERVATION, {
      value: Object.freeze(Object.create(null) as object),
      configurable: false,
      enumerable: false,
      writable: false,
    });
    return value;
  } finally {
    storedFactConnectionAdoptionCritical = false;
  }
}

function requireExactConnection(value: unknown): StoredFactDatabase {
  if (
    typeof value !== "object" ||
    value === null ||
    utilTypes.isProxy(value) ||
    Object.getPrototypeOf(value) !== BetterSqlite3.prototype ||
    !(value instanceof BetterSqlite3)
  ) {
    throw new TypeError("stored-fact opener must return an exact better-sqlite3 Database");
  }
  return value;
}

function validateFreshConnection(database: StoredFactDatabase): void {
  if (!database.open || database.inTransaction || !database.readonly || seenConnections.has(database)) {
    throw new TypeError("stored-fact opener must return a fresh open connection outside a transaction");
  }
  seenConnections.add(database);
  pragmaValue(database, "PRAGMA foreign_keys", "foreign_keys", 1n);
  pragmaValue(database, "PRAGMA recursive_triggers", "recursive_triggers", 1n);
  pragmaValue(database, "PRAGMA ignore_check_constraints", "ignore_check_constraints", 0n);
  pragmaValue(database, "PRAGMA defer_foreign_keys", "defer_foreign_keys", 0n);
  pragmaValue(database, "PRAGMA trusted_schema", "trusted_schema", 0n);
  pragmaValue(database, "PRAGMA synchronous", "synchronous", 2n);
  pragmaValue(database, "PRAGMA query_only", "query_only", 1n);
  const journalMode = statement(database, "PRAGMA journal_mode").get() as
    | StoredRow
    | undefined;
  if (journalMode?.journal_mode !== "wal") {
    unavailable("stored-fact connection rejected exact PRAGMA journal_mode");
  }
  const databases = statement(database, DATABASE_LIST_SQL).all() as StoredRow[];
  if (
    databases.length !== 1 ||
    databases[0]?.seq !== 0n ||
    databases[0]?.name !== "main" ||
    typeof databases[0]?.file !== "string" ||
    databases[0].file.length === 0 ||
    databases[0].file.includes("\0")
  ) {
    unavailable("stored-fact connection is not one existing-only main database");
  }
  const before = statement(database, TOTAL_CHANGES_SQL).get() as StoredRow | undefined;
  if (before?.total_changes !== 0n) {
    unavailable("stored-fact connection is not fresh or has prior logical writes");
  }
}

function assertService(database: StoredFactDatabase, servicePrincipalId: string): void {
  const service = queryExactlyOne(
    database,
    SERVICE_SQL,
    [servicePrincipalId],
    SERVICE_COLUMNS,
    "service principal evidence",
  );
  expectValue(
    service,
    "service_principal_id",
    boundedText(servicePrincipalId, 1, 1_024, "service principal id"),
    "service principal evidence",
  );
}

function assertServices(database: StoredFactDatabase, values: readonly unknown[]): void {
  const unique = new Set<string>();
  for (const value of values) {
    if (value === null) continue;
    unique.add(boundedText(value, 1, 1_024, "referenced service principal id"));
  }
  for (const service of unique) assertService(database, service);
}

interface OperationCore {
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly traceId: string;
  readonly servicePrincipalId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
  readonly committedAtMs: bigint;
}

function assertOperationCore(
  operation: ParsedRow,
  requestCanonicalBytes: Uint8Array,
  createdAtMs: bigint,
): OperationCore {
  const operationId = requireId(operation, "operation_id", "rwo", "operation");
  const orgId = requireText(operation, "org_id", 1, 1_024, "operation");
  const applicationId = requireText(operation, "application_id", 1, 1_024, "operation");
  const installationId = requireId(operation, "installation_id", "ins", "operation");
  const authSessionId = requireId(operation, "auth_session_id", "was", "operation");
  const actorId = requireId(operation, "actor_id", "act", "operation");
  const assertionId = requireId(operation, "assertion_id", "asn", "operation");
  const auditEventId = requireId(operation, "audit_event_id", "aud", "operation");
  const traceId = requireId(operation, "trace_id", "trc", "operation");
  const servicePrincipalId = requireText(
    operation,
    "executor_service_principal_id",
    1,
    1_024,
    "operation",
  );
  const issuedAtMs = requireInteger(operation, "issued_at_ms", 0n, "operation");
  const expiresAtMs = requireInteger(operation, "expires_at_ms", 0n, "operation");
  const committedAtMs = requireInteger(operation, "committed_at_ms", 0n, "operation");
  if (
    issuedAtMs > committedAtMs ||
    committedAtMs >= expiresAtMs ||
    expiresAtMs - issuedAtMs < 1n ||
    expiresAtMs - issuedAtMs > 300_000n ||
    committedAtMs !== createdAtMs
  ) {
    corrupt("stored operation time interval or purpose creation time is not exact");
  }
  const request = operation.canonical_request_bytes;
  if (
    !(request instanceof Uint8Array) ||
    request.byteLength < 1 ||
    request.byteLength > MAX_REQUEST_BYTES ||
    !equalBytes(request, requestCanonicalBytes)
  ) {
    corrupt("stored operation canonical request is not exact");
  }
  const storedDigest = requireBlob(
    operation,
    "canonical_request_digest",
    32,
    "operation",
  );
  const expectedDigest = new Uint8Array(createHash("sha256").update(request).digest());
  if (!timingSafeEqual(storedDigest, expectedDigest)) {
    corrupt("stored operation canonical request digest is not SHA-256 exact");
  }
  return Object.freeze({
    operationId,
    orgId,
    applicationId,
    installationId,
    authSessionId,
    actorId,
    assertionId,
    auditEventId,
    traceId,
    servicePrincipalId,
    issuedAtMs,
    expiresAtMs,
    committedAtMs,
  });
}

const COMMON_NULL_OPERATION_ARMS = Object.freeze([
  "session_id",
  "conversation_id",
  "target_admin_action",
  "target_interaction_action",
  "subject_kind",
  "subject_issuer",
  "subject_id",
  "desired_status",
  "expected_revision",
  "resulting_revision",
  "org_grant_fact_operation_id",
  "agent_grant_fact_operation_id",
  "conversation_fact_operation_id",
  "conversation_agent_fact_operation_id",
  "interaction_grant_fact_operation_id",
  "session_binding_fact_operation_id",
] as const);

function assertNullArms(row: ParsedRow, names: readonly string[], label: string): void {
  for (const name of names) expectValue(row, name, null, label);
}

function assertAssetOperation(
  operation: ParsedRow,
  fact: CapturedAssetFact,
): OperationCore {
  const core = assertOperationCore(operation, fact.requestCanonicalBytes, fact.createdAtMs);
  expectRow(operation, {
    org_id: fact.orgId,
    actor_id: fact.createdByActorId,
    authorizing_action: "ASSET_PUBLISH",
    fact_kind: "ASSET",
    assertion_id: fact.createdByActorAssertionId,
    trace_id: fact.createdTraceId,
    executor_service_principal_id: fact.createdByServicePrincipalId,
    committed_at_ms: fact.createdAtMs,
    agent_id: fact.agentId,
    asset_version_id: fact.assetVersionId,
    asset_kind: fact.assetKind,
    asset_digest: fact.assetDigest,
    asset_fact_assertion_id: fact.createdByActorAssertionId,
  }, "asset operation");
  assertNullArms(operation, COMMON_NULL_OPERATION_ARMS, "asset operation");
  assertNullArms(operation, [
    "expected_agent_current_config_version", "expected_agent_next_config_version",
    "expected_agent_row_version", "expected_agent_display_name", "expected_agent_status",
    "expected_agent_creator_actor_id", "expected_agent_creator_assertion_id",
    "expected_agent_creator_trace_id", "expected_agent_created_at_ms",
    "expected_agent_updated_at_ms", "config_version", "configuration_digest",
    "resolved_bundle_digest", "agent_fact_assertion_id", "config_fact_assertion_id",
  ], "asset operation");
  return core;
}

function assertConfigurationOperation(
  operation: ParsedRow,
  fact: CapturedConfigurationFact,
): OperationCore {
  const core = assertOperationCore(operation, fact.requestCanonicalBytes, fact.createdAtMs);
  expectRow(operation, {
    org_id: fact.orgId,
    actor_id: fact.createdByActorId,
    authorizing_action: "CONFIG_PUBLISH",
    fact_kind: "CONFIGURATION",
    assertion_id: fact.createdByActorAssertionId,
    trace_id: fact.createdTraceId,
    committed_at_ms: fact.createdAtMs,
    agent_id: fact.agentId,
    expected_agent_row_version: fact.expectedAgentRowVersion,
    config_version: fact.configVersion,
    configuration_digest: fact.configurationDigest,
    resolved_bundle_digest: fact.resolvedBundleDigest,
    config_fact_assertion_id: fact.createdByActorAssertionId,
  }, "configuration operation");
  assertNullArms(operation, COMMON_NULL_OPERATION_ARMS, "configuration operation");
  assertNullArms(operation, [
    "asset_version_id", "asset_kind", "asset_digest", "agent_fact_assertion_id",
    "asset_fact_assertion_id",
  ], "configuration operation");
  return core;
}

function assertAssetFactRow(row: ParsedRow, fact: CapturedAssetFact): void {
  expectRow(row, {
    org_id: fact.orgId,
    agent_id: fact.agentId,
    asset_version_id: fact.assetVersionId,
    asset_kind: fact.assetKind,
    asset_digest: fact.assetDigest,
    created_by_actor_id: fact.createdByActorId,
    created_by_actor_assertion_id: fact.createdByActorAssertionId,
    created_by_service_principal_id: fact.createdByServicePrincipalId,
    created_trace_id: fact.createdTraceId,
    created_at_ms: fact.createdAtMs,
  }, "asset purpose fact");
  requireDigest(row, "asset_digest", "asset purpose fact");
  const fileCount = requireInteger(row, "file_count", 1n, "asset purpose fact");
  const byteSize = requireInteger(row, "byte_size", 1n, "asset purpose fact");
  if (
    (fact.assetKind === "TOOL_MANIFEST" &&
      (fileCount !== 1n || byteSize > 1_048_576n)) ||
    (fact.assetKind === "SKILL" &&
      (fileCount > 1_024n || byteSize > 16_777_216n))
  ) {
    corrupt("asset purpose aggregate is outside its exact kind domain");
  }
}

function assertConfigurationFactRow(
  row: ParsedRow,
  fact: CapturedConfigurationFact,
): void {
  expectRow(row, {
    org_id: fact.orgId,
    agent_id: fact.agentId,
    config_version: fact.configVersion,
    schema_version: 1n,
    configuration_digest: fact.configurationDigest,
    resolved_bundle_digest: fact.resolvedBundleDigest,
    created_by_actor_id: fact.createdByActorId,
    created_by_actor_assertion_id: fact.createdByActorAssertionId,
    created_trace_id: fact.createdTraceId,
    created_at_ms: fact.createdAtMs,
  }, "configuration purpose fact");
  const configurationJson = requireText(
    row,
    "configuration_json",
    1,
    1_048_576,
    "configuration purpose fact",
  );
  void configurationJson;
  const toolCount = requireInteger(
    row,
    "tool_manifest_ref_count",
    0n,
    "configuration purpose fact",
  );
  const skillCount = requireInteger(
    row,
    "skill_ref_count",
    0n,
    "configuration purpose fact",
  );
  if (toolCount > 128n || skillCount > 128n) {
    corrupt("configuration purpose reference counts are outside their exact domain");
  }
}

function assertProfile(
  database: StoredFactDatabase,
  core: OperationCore,
  verifierKey: Uint8Array,
): ParsedRow {
  const profile = queryExactlyOne(
    database,
    PROFILE_SQL,
    [core.orgId, core.applicationId, core.installationId],
    PROFILE_COLUMNS,
    "Registry request-key profile",
  );
  expectRow(profile, {
    org_id: core.orgId,
    application_id: core.applicationId,
    installation_id: core.installationId,
  }, "Registry request-key profile");
  const verifier = requireBlob(
    profile,
    "registry_request_key_verifier",
    32,
    "Registry request-key profile",
  );
  const expected = verifierFor(
    verifierKey,
    core.orgId,
    core.applicationId,
    core.installationId,
  );
  if (!timingSafeEqual(verifier, expected)) {
    corrupt("Registry request-key profile does not match the configured root");
  }
  requireText(
    profile,
    "created_by_service_principal_id",
    1,
    1_024,
    "Registry request-key profile",
  );
  requireId(profile, "created_trace_id", "trc", "Registry request-key profile");
  const createdAtMs = requireInteger(
    profile,
    "created_at_ms",
    0n,
    "Registry request-key profile",
  );
  if (createdAtMs > core.issuedAtMs) {
    corrupt("Registry request-key profile did not exist at operation issue time");
  }
  return profile;
}

function assertSession(
  database: StoredFactDatabase,
  core: OperationCore,
): ParsedRow {
  const session = queryExactlyOne(
    database,
    SESSION_SQL,
    [core.orgId, core.applicationId, core.installationId, core.authSessionId],
    SESSION_COLUMNS,
    "authentication session evidence",
  );
  expectRow(session, {
    org_id: core.orgId,
    application_id: core.applicationId,
    installation_id: core.installationId,
    auth_session_id: core.authSessionId,
    actor_id: core.actorId,
  }, "authentication session evidence");
  requireBlob(session, "token_digest", 32, "authentication session evidence");
  requireBlob(session, "csrf_digest", 32, "authentication session evidence");
  requireText(session, "issuer", 1, 1_024, "authentication session evidence");
  const providerIssuedAtMs = requireInteger(
    session,
    "provider_issued_at_ms",
    0n,
    "authentication session evidence",
  );
  const providerExpiresAtMs = requireInteger(
    session,
    "provider_expires_at_ms",
    0n,
    "authentication session evidence",
  );
  const expiresAtMs = requireInteger(
    session,
    "expires_at_ms",
    0n,
    "authentication session evidence",
  );
  const createdAtMs = requireInteger(
    session,
    "created_at_ms",
    0n,
    "authentication session evidence",
  );
  if (
    providerIssuedAtMs > MAX_SAFE_INTEGER_BIGINT ||
    providerExpiresAtMs > MAX_SAFE_INTEGER_BIGINT ||
    expiresAtMs > MAX_SAFE_INTEGER_BIGINT ||
    createdAtMs > MAX_SAFE_INTEGER_BIGINT ||
    providerIssuedAtMs > createdAtMs ||
    createdAtMs >= providerExpiresAtMs ||
    providerExpiresAtMs - providerIssuedAtMs < 1n ||
    providerExpiresAtMs - providerIssuedAtMs > 900_000n ||
    expiresAtMs - createdAtMs < 1n ||
    expiresAtMs - createdAtMs > 900_000n ||
    expiresAtMs > providerExpiresAtMs
  ) {
    corrupt("authentication session retained an invalid provider/session interval");
  }
  requireInteger(session, "row_version", 1n, "authentication session evidence");
  const groupCount = requireInteger(
    session,
    "group_subject_count",
    0n,
    "authentication session evidence",
  );
  const roleCount = requireInteger(
    session,
    "role_subject_count",
    0n,
    "authentication session evidence",
  );
  if (groupCount > 128n || roleCount > 128n) {
    corrupt("authentication session subject counts are outside their exact domain");
  }
  requireText(
    session,
    "created_by_service_principal_id",
    1,
    1_024,
    "authentication session evidence",
  );
  requireId(session, "created_trace_id", "trc", "authentication session evidence");
  if (
    providerIssuedAtMs > core.issuedAtMs ||
    createdAtMs > core.issuedAtMs ||
    core.expiresAtMs > providerExpiresAtMs ||
    core.expiresAtMs > expiresAtMs
  ) {
    corrupt("authentication session did not authorize the complete operation interval");
  }
  assertNullableRevocation(session, core.committedAtMs, "authentication session evidence");
  const counts = queryExactlyOne(
    database,
    SUBJECT_COUNTS_SQL,
    [core.orgId, core.applicationId, core.installationId, core.authSessionId],
    SUBJECT_COUNT_COLUMNS,
    "authentication session subject counts",
  );
  expectRow(counts, {
    total_count: groupCount + roleCount,
    group_count: groupCount,
    role_count: roleCount,
    invalid_count: 0n,
  }, "authentication session subject counts");
  return session;
}

function assertActor(
  database: StoredFactDatabase,
  core: OperationCore,
  session: ParsedRow,
): ParsedRow {
  const actor = queryExactlyOne(
    database,
    ACTOR_SQL,
    [core.orgId, core.actorId],
    ACTOR_COLUMNS,
    "actor identity evidence",
  );
  expectRow(actor, {
    org_id: core.orgId,
    actor_id: core.actorId,
    issuer: session.issuer,
  }, "actor identity evidence");
  requireBlob(actor, "provider_subject_lookup_v2", 32, "actor identity evidence");
  requireInteger(actor, "row_version", 1n, "actor identity evidence");
  requireText(
    actor,
    "created_by_service_principal_id",
    1,
    1_024,
    "actor identity evidence",
  );
  requireId(actor, "created_trace_id", "trc", "actor identity evidence");
  const createdAtMs = requireInteger(actor, "created_at_ms", 0n, "actor identity evidence");
  if (createdAtMs > MAX_SAFE_INTEGER_BIGINT || createdAtMs > core.issuedAtMs) {
    corrupt("actor identity did not exist at operation issue time");
  }
  assertNullableRevocation(actor, core.committedAtMs, "actor identity evidence");
  return actor;
}

function assertAgent(
  database: StoredFactDatabase,
  core: OperationCore,
  agentId: string,
): ParsedRow {
  const agent = queryExactlyOne(
    database,
    AGENT_SQL,
    [core.orgId, agentId],
    AGENT_COLUMNS,
    "Agent evidence",
  );
  expectRow(agent, { org_id: core.orgId, agent_id: agentId, status: "ACTIVE" }, "Agent evidence");
  requireText(agent, "display_name", 1, 256, "Agent evidence");
  const current = agent.current_config_version;
  const next = requireInteger(agent, "next_config_version", 1n, "Agent evidence");
  const rowVersion = requireInteger(agent, "row_version", 1n, "Agent evidence");
  requireId(agent, "created_by_actor_id", "act", "Agent evidence");
  requireId(agent, "created_by_actor_assertion_id", "asn", "Agent evidence");
  requireId(agent, "created_by_write_operation_id", "rwo", "Agent evidence");
  requireId(agent, "created_trace_id", "trc", "Agent evidence");
  const createdAtMs = requireInteger(agent, "created_at_ms", 0n, "Agent evidence");
  const updatedAtMs = requireInteger(agent, "updated_at_ms", 0n, "Agent evidence");
  if (createdAtMs > core.issuedAtMs || updatedAtMs < createdAtMs) {
    corrupt("Agent lifecycle times are not valid for the operation");
  }
  if (current === null) {
    if (next !== 1n || rowVersion !== 1n || updatedAtMs !== createdAtMs) {
      corrupt("unconfigured Agent state is not exact");
    }
  } else {
    const currentVersion = storedBigint(current, 1n, "Agent current configuration version");
    if (next !== currentVersion + 1n || rowVersion !== currentVersion + 1n) {
      corrupt("configured Agent version counters are not exact");
    }
  }
  return agent;
}

function assertGrantAndSubject(
  database: StoredFactDatabase,
  core: OperationCore,
  assertion: ParsedRow,
  agentId: string,
  action: "ASSET_PUBLISH" | "CONFIG_PUBLISH",
  session: ParsedRow,
): ParsedRow {
  const subjectKind = assertion.matched_subject_kind;
  if (subjectKind !== "ACTOR" && subjectKind !== "GROUP" && subjectKind !== "ROLE") {
    corrupt("actor assertion matched subject kind is outside the closed domain");
  }
  const subjectIssuer = requireText(
    assertion,
    "matched_subject_issuer",
    subjectKind === "ACTOR" ? 0 : 1,
    subjectKind === "ACTOR" ? 0 : 1_024,
    "actor assertion",
  );
  const subjectId = requireText(
    assertion,
    "matched_subject_id",
    1,
    subjectKind === "ACTOR" ? 26 : 1_024,
    "actor assertion",
  );
  if (subjectKind === "ACTOR") {
    if (subjectIssuer !== "" || subjectId !== core.actorId) {
      corrupt("actor assertion ACTOR subject is not exact");
    }
  } else {
    if (subjectIssuer !== session.issuer) {
      corrupt("actor assertion group/role issuer differs from the session issuer");
    }
    const membership = queryExactlyOne(
      database,
      SUBJECT_SQL,
      [
        core.orgId,
        core.applicationId,
        core.installationId,
        core.authSessionId,
        subjectKind,
        subjectId,
      ],
      SUBJECT_COLUMNS,
      "matched authentication-session subject",
    );
    expectRow(membership, {
      org_id: core.orgId,
      application_id: core.applicationId,
      installation_id: core.installationId,
      auth_session_id: core.authSessionId,
      subject_kind: subjectKind,
      subject_id: subjectId,
    }, "matched authentication-session subject");
  }
  const revision = requireInteger(
    assertion,
    "authorization_revision",
    1n,
    "actor assertion",
  );
  const grant = queryExactlyOne(
    database,
    GRANT_SQL,
    [core.orgId, agentId, action, subjectKind, subjectIssuer, subjectId, revision],
    GRANT_COLUMNS,
    "retained Agent-admin grant revision",
  );
  expectRow(grant, {
    org_id: core.orgId,
    agent_id: agentId,
    action,
    subject_kind: subjectKind,
    subject_issuer: subjectIssuer,
    subject_id: subjectId,
    revision,
    status: "ACTIVE",
  }, "retained Agent-admin grant revision");
  requireId(grant, "write_operation_id", "rwo", "retained Agent-admin grant revision");
  requireId(grant, "changed_by_actor_id", "act", "retained Agent-admin grant revision");
  requireId(
    grant,
    "changed_by_actor_assertion_id",
    "asn",
    "retained Agent-admin grant revision",
  );
  requireId(
    grant,
    "changed_by_audit_event_id",
    "aud",
    "retained Agent-admin grant revision",
  );
  requireId(grant, "change_trace_id", "trc", "retained Agent-admin grant revision");
  const changedAtMs = requireInteger(
    grant,
    "changed_at_ms",
    0n,
    "retained Agent-admin grant revision",
  );
  if (changedAtMs > core.issuedAtMs) {
    corrupt("Agent-admin grant revision did not exist at operation issue time");
  }
  return grant;
}

function assertAssertionAndAudit(
  database: StoredFactDatabase,
  operation: ParsedRow,
  core: OperationCore,
  agentId: string,
  action: "ASSET_PUBLISH" | "CONFIG_PUBLISH",
  expectedAgentRowVersion: bigint | null,
): Readonly<{ readonly assertion: ParsedRow; readonly audit: ParsedRow }> {
  const assertion = queryExactlyOne(
    database,
    ASSERTION_SQL,
    [core.assertionId, core.operationId],
    ASSERTION_COLUMNS,
    "actor assertion",
  );
  expectRow(assertion, {
    assertion_id: core.assertionId,
    org_id: core.orgId,
    application_id: null,
    installation_id: null,
    auth_session_id: core.authSessionId,
    actor_id: core.actorId,
    write_operation_id: core.operationId,
    action,
    authorization_plane: "AGENT_ADMIN",
    authorizing_action: action,
    agent_id: agentId,
    session_id: null,
    conversation_id: null,
    conversation_revision: null,
    conversation_agent_revision: null,
    interaction_grant_revision: null,
    expected_target_revision: null,
    expected_agent_row_version: expectedAgentRowVersion,
    trace_id: core.traceId,
    expires_at_ms: core.expiresAtMs,
    created_at_ms: core.committedAtMs,
  }, "actor assertion");

  const audit = queryExactlyOne(
    database,
    AUDIT_SQL,
    [core.auditEventId, core.assertionId, core.operationId],
    AUDIT_COLUMNS,
    "actor audit event",
  );
  const purposeExpected: Record<string, unknown> = action === "ASSET_PUBLISH"
    ? {
      config_version: null,
      configuration_digest: null,
      resolved_bundle_digest: null,
      asset_version_id: operation.asset_version_id,
      asset_kind: operation.asset_kind,
      asset_digest: operation.asset_digest,
    }
    : {
      config_version: operation.config_version,
      configuration_digest: operation.configuration_digest,
      resolved_bundle_digest: operation.resolved_bundle_digest,
      asset_version_id: null,
      asset_kind: null,
      asset_digest: null,
    };
  expectRow(audit, {
    audit_event_id: core.auditEventId,
    actor_assertion_id: core.assertionId,
    write_operation_id: core.operationId,
    audit_action: action === "ASSET_PUBLISH" ? "ASSET_PUBLISHED" : "CONFIG_PUBLISHED",
    org_id: core.orgId,
    actor_id: core.actorId,
    executor_service_principal_id: core.servicePrincipalId,
    trace_id: core.traceId,
    created_at_ms: core.committedAtMs,
    fact_revision: null,
    application_id: null,
    installation_id: null,
    conversation_id: null,
    agent_id: agentId,
    session_id: null,
    policy_action: null,
    subject_kind: null,
    subject_issuer: null,
    subject_id: null,
    resulting_status: null,
    ...purposeExpected,
  }, "actor audit event");
  return Object.freeze({ assertion, audit });
}

function assertCurrentAgentConfiguration(
  database: StoredFactDatabase,
  agent: ParsedRow,
  core: OperationCore,
  agentId: string,
): void {
  if (agent.current_config_version === null) return;
  const currentVersion = storedBigint(
    agent.current_config_version,
    1n,
    "Agent current configuration version",
  );
  const current = queryExactlyOne(
    database,
    PREVIOUS_CONFIG_SQL,
    [core.orgId, agentId, currentVersion],
    CONFIG_COLUMNS,
    "Agent current configuration fact",
  );
  expectRow(current, {
    org_id: core.orgId,
    agent_id: agentId,
    config_version: currentVersion,
  }, "Agent current configuration fact");
  if (
    typeof current.created_at_ms !== "bigint" ||
    typeof agent.updated_at_ms !== "bigint" ||
    current.created_at_ms > agent.updated_at_ms
  ) {
    corrupt("Agent current configuration is newer than the Agent update time");
  }
  if (current.schema_version !== 1n) corrupt("Agent current configuration schema version is not exact");
  requireDigest(current, "configuration_digest", "Agent current configuration fact");
  requireDigest(current, "resolved_bundle_digest", "Agent current configuration fact");
  requireText(current, "configuration_json", 1, 1_048_576, "Agent current configuration fact");
  const tools = requireInteger(
    current,
    "tool_manifest_ref_count",
    0n,
    "Agent current configuration fact",
  );
  const skills = requireInteger(
    current,
    "skill_ref_count",
    0n,
    "Agent current configuration fact",
  );
  if (tools > 128n || skills > 128n) corrupt("Agent current configuration counts are invalid");
  requireId(current, "created_by_actor_id", "act", "Agent current configuration fact");
  requireId(
    current,
    "created_by_actor_assertion_id",
    "asn",
    "Agent current configuration fact",
  );
  requireId(current, "created_trace_id", "trc", "Agent current configuration fact");
}

function assertRetainedGraph(
  database: StoredFactDatabase,
  operation: ParsedRow,
  core: OperationCore,
  agentId: string,
  action: "ASSET_PUBLISH" | "CONFIG_PUBLISH",
  expectedAgentRowVersion: bigint | null,
  verifierKey: Uint8Array,
): Readonly<{ readonly agent: ParsedRow; readonly assertion: ParsedRow }> {
  const { assertion } = assertAssertionAndAudit(
    database,
    operation,
    core,
    agentId,
    action,
    expectedAgentRowVersion,
  );
  const profile = assertProfile(database, core, verifierKey);
  const session = assertSession(database, core);
  const actor = assertActor(database, core, session);
  const agent = assertAgent(database, core, agentId);
  assertCurrentAgentConfiguration(database, agent, core, agentId);
  assertGrantAndSubject(database, core, assertion, agentId, action, session);
  assertServices(database, [
    core.servicePrincipalId,
    profile.created_by_service_principal_id,
    session.created_by_service_principal_id,
    session.revoked_by_service_principal_id,
    actor.created_by_service_principal_id,
    actor.revoked_by_service_principal_id,
  ]);
  return Object.freeze({ agent, assertion });
}

function assertConfigurationPrestate(
  database: StoredFactDatabase,
  operation: ParsedRow,
  core: OperationCore,
  fact: CapturedConfigurationFact,
  agent: ParsedRow,
): void {
  if (
    fact.expectedAgentRowVersion !== fact.configVersion ||
    fact.agentRowVersion !== fact.configVersion + 1n
  ) {
    corrupt("configuration fact does not retain the exact Agent counter transition");
  }
  const expectedCurrent = fact.configVersion === 1n ? null : fact.configVersion - 1n;
  const retainedExpectedUpdatedAt = requireInteger(
    operation,
    "expected_agent_updated_at_ms",
    0n,
    "configuration operation prestate",
  );
  if (
    typeof agent.created_at_ms !== "bigint" ||
    retainedExpectedUpdatedAt < agent.created_at_ms ||
    retainedExpectedUpdatedAt > core.issuedAtMs
  ) {
    corrupt("configuration operation retained an impossible Agent update time");
  }
  if (fact.configVersion === 1n && retainedExpectedUpdatedAt !== agent.created_at_ms) {
    corrupt("first configuration did not retain the Agent birth update time");
  }
  if (fact.configVersion > 1n) {
    const previous = queryExactlyOne(
      database,
      PREVIOUS_CONFIG_SQL,
      [fact.orgId, fact.agentId, fact.configVersion - 1n],
      CONFIG_COLUMNS,
      "previous configuration fact",
    );
    expectRow(previous, {
      org_id: fact.orgId,
      agent_id: fact.agentId,
      config_version: fact.configVersion - 1n,
      schema_version: 1n,
    }, "previous configuration fact");
    requireDigest(previous, "configuration_digest", "previous configuration fact");
    requireDigest(previous, "resolved_bundle_digest", "previous configuration fact");
    requireText(previous, "configuration_json", 1, 1_048_576, "previous configuration fact");
    if (
      typeof previous.created_at_ms !== "bigint" ||
      previous.created_at_ms > retainedExpectedUpdatedAt
    ) {
      corrupt("previous configuration time is not exact");
    }
  }
  expectRow(operation, {
    expected_agent_current_config_version: expectedCurrent,
    expected_agent_next_config_version: fact.configVersion,
    expected_agent_row_version: fact.expectedAgentRowVersion,
    expected_agent_display_name: agent.display_name,
    expected_agent_status: "ACTIVE",
    expected_agent_creator_actor_id: agent.created_by_actor_id,
    expected_agent_creator_assertion_id: agent.created_by_actor_assertion_id,
    expected_agent_creator_trace_id: agent.created_trace_id,
    expected_agent_created_at_ms: agent.created_at_ms,
    expected_agent_updated_at_ms: retainedExpectedUpdatedAt,
  }, "configuration operation prestate");
  const current = agent.current_config_version;
  if (
    typeof current !== "bigint" ||
    current < fact.configVersion ||
    typeof agent.row_version !== "bigint" ||
    agent.row_version < fact.agentRowVersion
  ) {
    corrupt("current Agent state does not retain the configuration publication");
  }
  if (core.committedAtMs !== fact.createdAtMs) {
    corrupt("configuration fact and operation commit time differ");
  }
}

function assertAssetPublication(
  database: StoredFactDatabase,
  fact: CapturedAssetFact,
  verifierKey: Uint8Array,
): void {
  const purpose = queryExactlyOne(
    database,
    ASSET_FACT_SQL,
    [fact.createdByActorAssertionId, fact.orgId, fact.agentId, fact.assetVersionId],
    ASSET_COLUMNS,
    "asset purpose fact",
  );
  assertAssetFactRow(purpose, fact);
  const operation = queryExactlyOne(
    database,
    ASSET_OPERATION_SQL,
    [
      fact.createdByActorAssertionId,
      fact.createdByActorAssertionId,
      fact.orgId,
      fact.agentId,
      fact.assetVersionId,
    ],
    OPERATION_COLUMNS,
    "asset operation",
  );
  const core = assertAssetOperation(operation, fact);
  if (core.assertionId !== fact.createdByActorAssertionId) {
    corrupt("asset purpose and operation assertion identities differ");
  }
  assertRetainedGraph(
    database,
    operation,
    core,
    fact.agentId,
    "ASSET_PUBLISH",
    null,
    verifierKey,
  );
}

function assertConfigurationPublication(
  database: StoredFactDatabase,
  fact: CapturedConfigurationFact,
  verifierKey: Uint8Array,
): void {
  const purpose = queryExactlyOne(
    database,
    CONFIG_FACT_SQL,
    [fact.createdByActorAssertionId, fact.orgId, fact.agentId, fact.configVersion],
    CONFIG_COLUMNS,
    "configuration purpose fact",
  );
  assertConfigurationFactRow(purpose, fact);
  const operation = queryExactlyOne(
    database,
    CONFIG_OPERATION_SQL,
    [
      fact.createdByActorAssertionId,
      fact.createdByActorAssertionId,
      fact.orgId,
      fact.agentId,
      fact.configVersion,
    ],
    OPERATION_COLUMNS,
    "configuration operation",
  );
  const core = assertConfigurationOperation(operation, fact);
  if (core.assertionId !== fact.createdByActorAssertionId) {
    corrupt("configuration purpose and operation assertion identities differ");
  }
  const { agent } = assertRetainedGraph(
    database,
    operation,
    core,
    fact.agentId,
    "CONFIG_PUBLISH",
    fact.expectedAgentRowVersion,
    verifierKey,
  );
  assertConfigurationPrestate(database, operation, core, fact, agent);
}

type SnapshotPhase = "opening" | "connection" | "setup" | "verification";

function sanitizedPrimary(error: unknown, phase: SnapshotPhase): unknown {
  if (error instanceof RegistryWriterErrorV12) return error;
  if (phase === "connection" && error instanceof TypeError) {
    return error;
  }
  if (phase === "verification") {
    return new RegistryWriterErrorV12(
      "CORRUPT_STORED_STATE",
      "stored-fact graph could not be read as the exact retained representation",
    );
  }
  return new RegistryWriterErrorV12(
    "UNAVAILABLE",
    "stored-fact verification could not complete on its private snapshot",
  );
}

function cleanupFailure(message: string): RegistryWriterErrorV12 {
  return new RegistryWriterErrorV12("UNAVAILABLE", message);
}

function withFreshSnapshot(
  opener: () => unknown,
  verify: (database: StoredFactDatabase) => void,
): void {
  let database: StoredFactDatabase | undefined;
  let primaryFailed = false;
  let primary: unknown;
  let phase: SnapshotPhase = "opening";
  try {
    const opened = adoptFreshConnection(opener);
    phase = "connection";
    database = requireExactConnection(opened);
    validateFreshConnection(database);
    phase = "setup";
    database.exec("BEGIN");
    if (!database.inTransaction) unavailable("stored-fact BEGIN did not open one read snapshot");
    const before = statement(database, TOTAL_CHANGES_SQL).get() as StoredRow | undefined;
    if (before?.total_changes !== 0n) unavailable("stored-fact snapshot began with logical writes");
    phase = "verification";
    verify(database);
    const after = statement(database, TOTAL_CHANGES_SQL).get() as StoredRow | undefined;
    if (after?.total_changes !== 0n) corrupt("stored-fact verification performed logical DML");
  } catch (cause) {
    primaryFailed = true;
    primary = sanitizedPrimary(cause, phase);
  }

  const cleanupErrors: RegistryWriterErrorV12[] = [];
  if (database !== undefined) {
    if (database.open && database.inTransaction) {
      try {
        database.exec("ROLLBACK");
        if (database.inTransaction) throw new Error("transaction remains open");
      } catch {
        cleanupErrors.push(cleanupFailure("stored-fact snapshot ROLLBACK failed"));
      }
    }
    if (database.open) {
      try {
        database.close();
        if (database.open) throw new Error("connection remains open");
      } catch {
        cleanupErrors.push(cleanupFailure("stored-fact snapshot close failed"));
      }
    }
  }
  if (primaryFailed) {
    if (cleanupErrors.length !== 0) {
      throw new AggregateError(
        [primary, ...cleanupErrors],
        "stored-fact verification and cleanup both failed",
      );
    }
    throw primary;
  }
  if (cleanupErrors.length !== 0) {
    throw new AggregateError(cleanupErrors, "stored-fact snapshot cleanup failed");
  }
}

/**
 * Creates the exact stored O/A/E/purpose-fact verifier. Every call owns and
 * closes one fresh existing-only query-only better-sqlite3 read snapshot.
 */
export function createRegistryStoredActorFactIntegritySqliteV12(
  input: RegistryStoredActorFactIntegritySqliteFactoryInputV12,
): RegistryStoredActorFactIntegrityPortV12 {
  const captured = captureFactoryInput(input);
  const verifierKey = new Uint8Array(hkdfSync(
    "sha256",
    captured.registryRequestRoot,
    TEXT_ENCODER.encode("agent-platform/registry-request-key-schedule/v1"),
    TEXT_ENCODER.encode("agent-platform/registry-request-key-verifier-key/v1"),
    32,
  ));
  const brand = new WeakSet<object>();
  const port = Object.create(null) as RegistryStoredActorFactIntegrityPortV12;
  Object.defineProperties(port, {
    assertStoredAssetPublication: {
      enumerable: true,
      value: function assertStoredAssetPublication(
        this: RegistryStoredActorFactIntegrityPortV12,
        value: RegistryStoredAssetPublicationFactV12,
      ): void {
        if (!brand.has(this as object)) {
          throw new TypeError("invalid stored-fact integrity port receiver");
        }
        if (storedFactConnectionAdoptionCritical) {
          throw new TypeError("stored-fact integrity call is reentrant during connection adoption");
        }
        const fact = captureAssetFact(value);
        withFreshSnapshot(captured.openFreshExistingOnlyConnection, (database) => {
          assertAssetPublication(database, fact, verifierKey);
        });
      },
    },
    assertStoredConfigurationPublication: {
      enumerable: true,
      value: function assertStoredConfigurationPublication(
        this: RegistryStoredActorFactIntegrityPortV12,
        value: RegistryStoredConfigurationPublicationFactV12,
      ): void {
        if (!brand.has(this as object)) {
          throw new TypeError("invalid stored-fact integrity port receiver");
        }
        if (storedFactConnectionAdoptionCritical) {
          throw new TypeError("stored-fact integrity call is reentrant during connection adoption");
        }
        const fact = captureConfigurationFact(value);
        withFreshSnapshot(captured.openFreshExistingOnlyConnection, (database) => {
          assertConfigurationPublication(database, fact, verifierKey);
        });
      },
    },
  });
  brand.add(port as object);
  return Object.freeze(port);
}
