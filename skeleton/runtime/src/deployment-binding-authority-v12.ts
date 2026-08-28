import type { DatabaseSync } from "node:sqlite";
import { types as utilTypes } from "node:util";
import {
  type DeploymentBindingV3Document,
  type DeploymentBindingV3FileWriteAttribution,
  type DeploymentBindingV3Id,
  type DeploymentBindingV3ProductMember,
  type FullSha256Digest,
  bareSha256DigestFromFull,
  parseDeploymentBindingV3Envelope,
  validateDeploymentBindingV3FileWriteAttribution,
} from "./deployment-binding-v3.ts";
import { assertDeploymentBindingAuthoritySchemaV12 } from "./deployment-binding-authority-schema-v12.ts";
import { validateAgentConfigurationV1 } from "./platform/agent-config-v1.ts";
import {
  RegistryError,
  assertPlatformRegistrySchema,
  canonicalAgentConfigurationDigestV1,
  inspectSkillVersionInput,
  inspectToolManifestVersionInput,
  resolvedAgentConfigurationDigest,
} from "./platform/registry.ts";
import {
  PLATFORM_REGISTRY_COMPONENT_VERSION,
  SqliteControlPlaneError,
  isSqliteUnavailable,
  openControlPlaneWriterDatabase,
  sqliteNow,
} from "./platform/sqlite-control-plane.ts";

const BINDING_ID_RE = /^bdg_([a-f0-9]{64})$/;
const FULL_SHA256_RE = /^sha256:([a-f0-9]{64})$/;

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

export type DeploymentBindingPublicationAuthorityV12ErrorCode =
  | "DEPLOYMENT_BINDING_PRODUCT_STALE"
  | "DEPLOYMENT_BINDING_ID_CONFLICT"
  | "DEPLOYMENT_BINDING_REACTIVATION_FORBIDDEN"
  | "DEPLOYMENT_BINDING_POINTER_STALE"
  | "DEPLOYMENT_BINDING_PUBLICATION_EPOCH_EXHAUSTED"
  | "REGISTRY_NOT_INITIALIZED"
  | "UNSUPPORTED_SCHEMA"
  | "INVALID_ARGUMENT"
  | "INSECURE_STATE_PATH"
  | "UNAVAILABLE";

export class DeploymentBindingPublicationAuthorityV12Error extends Error {
  constructor(
    readonly code: DeploymentBindingPublicationAuthorityV12ErrorCode,
    message: string,
    options: { readonly cause?: unknown } = {},
  ) {
    super(message, options);
    this.name = "DeploymentBindingPublicationAuthorityV12Error";
  }
}

export type EmptyDeploymentBindingPointerV12 = Readonly<{
  readonly bindingId: null;
  readonly bindingDigest: null;
  readonly publicationEpoch: null;
}>;

export type ActiveDeploymentBindingPointerV12 = Readonly<{
  readonly bindingId: DeploymentBindingV3Id;
  readonly bindingDigest: FullSha256Digest;
  readonly publicationEpoch: number;
}>;

export type DeploymentBindingPointerV12 =
  | EmptyDeploymentBindingPointerV12
  | ActiveDeploymentBindingPointerV12;

export type DeploymentBindingPublicationAttributionV12 = DeploymentBindingV3FileWriteAttribution;

export interface PublishDeploymentBindingV12Input {
  readonly canonicalEnvelopeBytes: Uint8Array;
  readonly observedPointer: DeploymentBindingPointerV12;
  readonly attribution: DeploymentBindingPublicationAttributionV12;
}

export interface PublishDeploymentBindingV12Result {
  readonly outcome: "PUBLISHED" | "ALREADY_ACTIVE";
  readonly activePointer: ActiveDeploymentBindingPointerV12;
}

interface AuthoritySingleton {
  readonly deploymentEpoch: number;
  readonly pointer: DeploymentBindingPointerV12;
  readonly nextPublicationEpoch: number;
}

function authorityError(
  code: DeploymentBindingPublicationAuthorityV12ErrorCode,
  message: string,
  cause?: unknown,
): DeploymentBindingPublicationAuthorityV12Error {
  return new DeploymentBindingPublicationAuthorityV12Error(code, message, { cause });
}

function productStale(message: string): DeploymentBindingPublicationAuthorityV12Error {
  return authorityError("DEPLOYMENT_BINDING_PRODUCT_STALE", message);
}

function dataRecord(value: unknown, keys: readonly string[], where: string): Record<string, unknown> {
  if (
    typeof value !== "object" || value === null || Array.isArray(value) || utilTypes.isProxy(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
  ) {
    throw authorityError("INVALID_ARGUMENT", `${where} must be a plain object`);
  }
  const actual = Reflect.ownKeys(value);
  if (
    actual.length !== keys.length || actual.some((key) => typeof key !== "string" || !keys.includes(key))
  ) {
    throw authorityError("INVALID_ARGUMENT", `${where} must contain exactly ${keys.join(", ")}`);
  }
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw authorityError("INVALID_ARGUMENT", `${where}.${key} must be an enumerable data property`);
    }
  }
  return value as Record<string, unknown>;
}

function data(record: Record<string, unknown>, key: string): unknown {
  return Object.getOwnPropertyDescriptor(record, key)!.value;
}

function validateAttribution(value: unknown): DeploymentBindingPublicationAttributionV12 {
  try {
    return validateDeploymentBindingV3FileWriteAttribution(value);
  } catch (error) {
    throw authorityError("INVALID_ARGUMENT", "deployment-binding publication attribution is invalid", error);
  }
}

function validatePointer(value: unknown, where = "observedPointer"): DeploymentBindingPointerV12 {
  const record = dataRecord(value, ["bindingId", "bindingDigest", "publicationEpoch"], where);
  const bindingId = data(record, "bindingId");
  const bindingDigest = data(record, "bindingDigest");
  const publicationEpoch = data(record, "publicationEpoch");
  if (bindingId === null && bindingDigest === null && publicationEpoch === null) {
    return Object.freeze({ bindingId: null, bindingDigest: null, publicationEpoch: null });
  }
  const idMatch = typeof bindingId === "string" ? BINDING_ID_RE.exec(bindingId) : null;
  const digestMatch = typeof bindingDigest === "string" ? FULL_SHA256_RE.exec(bindingDigest) : null;
  if (
    idMatch === null || digestMatch === null || idMatch[1] !== digestMatch[1] ||
    typeof publicationEpoch !== "number" || !Number.isSafeInteger(publicationEpoch) || publicationEpoch < 1
  ) {
    throw authorityError("INVALID_ARGUMENT", `${where} must be all-null or one exact binding pointer triple`);
  }
  return Object.freeze({
    bindingId: bindingId as DeploymentBindingV3Id,
    bindingDigest: bindingDigest as FullSha256Digest,
    publicationEpoch,
  });
}

function samePointer(left: DeploymentBindingPointerV12, right: DeploymentBindingPointerV12): boolean {
  return left.bindingId === right.bindingId && left.bindingDigest === right.bindingDigest &&
    left.publicationEpoch === right.publicationEpoch;
}

function rowText(row: SqlRow, name: string): string {
  const value = row[name];
  if (typeof value !== "string") throw new Error(`corrupt authority row: ${name} is not text`);
  return value;
}

function rowNullableText(row: SqlRow, name: string): string | null {
  const value = row[name];
  if (value === null) return null;
  if (typeof value !== "string") throw new Error(`corrupt authority row: ${name} is not nullable text`);
  return value;
}

function rowInteger(row: SqlRow, name: string): number {
  const value = row[name];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`corrupt authority row: ${name} is not a safe integer`);
  }
  return value;
}

function rowNullableInteger(row: SqlRow, name: string): number | null {
  const value = row[name];
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`corrupt authority row: ${name} is not a nullable safe integer`);
  }
  return value;
}

function rowBlob(row: SqlRow, name: string): Buffer {
  const value = row[name];
  if (!(value instanceof Uint8Array)) throw new Error(`corrupt authority row: ${name} is not a blob`);
  return Buffer.from(value);
}

function activePointer(pointer: DeploymentBindingPointerV12): ActiveDeploymentBindingPointerV12 {
  if (pointer.bindingId === null || pointer.bindingDigest === null || pointer.publicationEpoch === null) {
    throw new Error("deployment binding publication did not produce a non-null pointer");
  }
  return Object.freeze({
    bindingId: pointer.bindingId,
    bindingDigest: pointer.bindingDigest,
    publicationEpoch: pointer.publicationEpoch,
  });
}

function mapOperationalError(error: unknown): unknown {
  if (error instanceof DeploymentBindingPublicationAuthorityV12Error) return error;
  if (error instanceof RegistryError) {
    if (error.code === "UNSUPPORTED_SCHEMA") {
      return authorityError("UNSUPPORTED_SCHEMA", error.message, error);
    }
    if (error.code === "UNAVAILABLE") {
      return authorityError("UNAVAILABLE", error.message, error);
    }
  }
  if (error instanceof SqliteControlPlaneError) {
    return authorityError(error.code, error.message, error);
  }
  if (isSqliteUnavailable(error)) {
    return authorityError("UNAVAILABLE", "deployment-binding authority is temporarily unavailable", error);
  }
  return authorityError("UNAVAILABLE", "deployment-binding authority operation failed closed", error);
}

function isNativeSqliteFailure(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  // node:sqlite brands engine failures with this code plus the numeric SQLite
  // result code. Structural schema mismatches raised by our assertion are plain
  // Errors, so they remain distinguishable without parsing message text.
  const record = error as Error & { readonly code?: string; readonly errcode?: number };
  return record.code === "ERR_SQLITE_ERROR" &&
    typeof record.errcode === "number" && Number.isSafeInteger(record.errcode) && record.errcode > 0;
}

export class DeploymentBindingPublicationAuthorityV12 {
  readonly #database: DatabaseSync;
  #closed = false;

  constructor(databasePath: string, options: { readonly timeoutMs?: number } = {}) {
    let database: DatabaseSync;
    try {
      database = openControlPlaneWriterDatabase(databasePath, options);
    } catch (error) {
      throw mapOperationalError(error);
    }
    this.#database = database;
    try {
      this.#assertRegistryInitialized();
    } catch (error) {
      this.#database.close();
      throw mapOperationalError(error);
    }
    try {
      assertDeploymentBindingAuthoritySchemaV12(this.#database);
    } catch (error) {
      this.#database.close();
      if (
        error instanceof SqliteControlPlaneError ||
        isSqliteUnavailable(error) ||
        isNativeSqliteFailure(error)
      ) {
        throw authorityError(
          "UNAVAILABLE",
          "schema-v12 deployment-binding authority could not be verified",
          error,
        );
      }
      throw authorityError("UNSUPPORTED_SCHEMA", "schema-v12 deployment-binding authority is unsupported", error);
    }
    try {
      this.#readSingleton();
    } catch (error) {
      this.#database.close();
      throw mapOperationalError(error);
    }
  }

  inspectActivePointer(): DeploymentBindingPointerV12 {
    this.#requireOpen();
    try {
      return this.#readSingleton().pointer;
    } catch (error) {
      throw mapOperationalError(error);
    }
  }

  publish(inputValue: PublishDeploymentBindingV12Input): PublishDeploymentBindingV12Result {
    this.#requireOpen();
    const input = dataRecord(
      inputValue,
      ["canonicalEnvelopeBytes", "observedPointer", "attribution"],
      "publishDeploymentBindingV12Input",
    );
    const document = parseDeploymentBindingV3Envelope(data(input, "canonicalEnvelopeBytes"));
    const observedPointer = validatePointer(data(input, "observedPointer"));
    const attribution = validateAttribution(data(input, "attribution"));
    return this.#writerTransaction(() => this.#publishTransaction(document, observedPointer, attribution));
  }

  close(): void {
    if (this.#closed) return;
    this.#closed = true;
    this.#database.close();
  }

  #requireOpen(): void {
    if (this.#closed) throw authorityError("UNAVAILABLE", "deployment-binding authority is closed");
  }

  #assertRegistryInitialized(): void {
    const migrationTable = this.#database.prepare(
      "SELECT 1 AS present FROM sqlite_schema WHERE type = 'table' AND name = 'platform_schema_migrations'",
    ).get() as SqlRow | undefined;
    if (!migrationTable) {
      throw authorityError("REGISTRY_NOT_INITIALIZED", "platform Registry is not initialized");
    }
    const versions = this.#database.prepare(
      "SELECT version FROM platform_schema_migrations WHERE component = 'registry' ORDER BY version",
    ).all() as SqlRow[];
    if (versions.length === 0) {
      throw authorityError("REGISTRY_NOT_INITIALIZED", "platform Registry is not initialized");
    }
    if (
      versions.length !== 1 || rowInteger(versions[0]!, "version") !== PLATFORM_REGISTRY_COMPONENT_VERSION
    ) {
      throw authorityError("UNSUPPORTED_SCHEMA", "platform Registry schema version is unsupported");
    }
    const requiredTables = [
      "platform_registry_settings",
      "platform_agents",
      "platform_agent_config_versions",
      "platform_agent_asset_versions",
      "platform_agent_config_asset_refs",
      "platform_sessions",
    ];
    const rows = this.#database.prepare(
      `SELECT name FROM sqlite_schema WHERE type = 'table'
       AND name IN (${requiredTables.map(() => "?").join(", ")})`,
    ).all(...requiredTables) as SqlRow[];
    if (rows.length !== requiredTables.length) {
      throw authorityError("UNSUPPORTED_SCHEMA", "platform Registry schema objects are missing");
    }
    const fingerprint = this.#database.prepare(
      `SELECT setting_value FROM platform_registry_settings
       WHERE setting_key = 'registry_schema_fingerprint'`,
    ).get() as SqlRow | undefined;
    if (!fingerprint || !/^[a-f0-9]{64}$/.test(rowText(fingerprint, "setting_value"))) {
      throw authorityError("UNSUPPORTED_SCHEMA", "platform Registry schema fingerprint is missing");
    }
    try {
      assertPlatformRegistrySchema(this.#database);
    } catch (error) {
      throw mapOperationalError(error);
    }
  }

  #readSingleton(): AuthoritySingleton {
    const row = this.#database.prepare(
      `SELECT deployment_epoch, active_binding_id, active_binding_digest,
              active_binding_publication_epoch, next_binding_publication_epoch,
              (SELECT count(*) FROM fleet_deployment_bindings) AS binding_count,
              (SELECT max(publication_epoch) FROM fleet_deployment_bindings) AS maximum_publication_epoch
       FROM platform_authority_state WHERE singleton = 1`,
    ).get() as SqlRow | undefined;
    if (!row) throw new Error("schema-v12 platform authority singleton is missing");
    const deploymentEpoch = rowInteger(row, "deployment_epoch");
    if (deploymentEpoch < 1) throw new Error("schema-v12 deployment epoch is invalid");
    const nextPublicationEpoch = rowInteger(row, "next_binding_publication_epoch");
    let pointer: DeploymentBindingPointerV12;
    try {
      pointer = validatePointer({
        bindingId: rowNullableText(row, "active_binding_id"),
        bindingDigest: rowNullableText(row, "active_binding_digest"),
        publicationEpoch: rowNullableInteger(row, "active_binding_publication_epoch"),
      }, "active binding pointer");
    } catch (error) {
      throw new Error("schema-v12 active binding pointer is corrupt", { cause: error });
    }
    const bindingCount = rowInteger(row, "binding_count");
    const maximumPublicationEpoch = rowNullableInteger(row, "maximum_publication_epoch");
    if (pointer.publicationEpoch === null) {
      if (nextPublicationEpoch !== 1 || bindingCount !== 0 || maximumPublicationEpoch !== null) {
        throw new Error("empty active binding pointer has retained binding history");
      }
    } else if (
      nextPublicationEpoch !== pointer.publicationEpoch + 1 ||
      maximumPublicationEpoch !== pointer.publicationEpoch ||
      bindingCount !== pointer.publicationEpoch
    ) {
      throw new Error("active binding pointer is not the complete monotonic publication head");
    }
    return Object.freeze({ deploymentEpoch, pointer, nextPublicationEpoch });
  }

  #writerTransaction<T>(body: () => T): T {
    try {
      this.#database.exec("BEGIN IMMEDIATE");
      const result = body();
      this.#database.exec("COMMIT");
      return result;
    } catch (error) {
      let rollbackError: unknown;
      if (this.#database.isTransaction) {
        try {
          this.#database.exec("ROLLBACK");
        } catch (caught) {
          rollbackError = caught;
        }
      }
      if (rollbackError !== undefined) {
        this.#closed = true;
        let closeError: unknown;
        try {
          this.#database.close();
        } catch (caught) {
          closeError = caught;
        }
        throw authorityError(
          "UNAVAILABLE",
          "deployment-binding transaction failed, rollback failed, and the authority was permanently poisoned",
          new AggregateError(
            closeError === undefined ? [error, rollbackError] : [error, rollbackError, closeError],
          ),
        );
      }
      throw mapOperationalError(error);
    }
  }

  #publishTransaction(
    document: DeploymentBindingV3Document,
    observedPointer: DeploymentBindingPointerV12,
    attribution: DeploymentBindingPublicationAttributionV12,
  ): PublishDeploymentBindingV12Result {
    const singleton = this.#readSingleton();
    this.#assertProductFacts(document);
    const existing = this.#database.prepare(
      `SELECT binding_id, scope_id, fleet_owner, document_version, canonical_payload_bytes,
              binding_digest, canonical_envelope_bytes, configured_image_reference,
              full_image_identity, immutable_product_set_digest, publication_epoch
       FROM fleet_deployment_bindings WHERE binding_id = ?`,
    ).get(document.bindingId) as SqlRow | undefined;
    if (existing) {
      if (!this.#retainedRowMatches(existing, document)) {
        throw authorityError(
          "DEPLOYMENT_BINDING_ID_CONFLICT",
          "retained deployment-binding identity has different immutable content",
        );
      }
      const retainedPointer = Object.freeze({
        bindingId: document.bindingId,
        bindingDigest: document.bindingDigest,
        publicationEpoch: rowInteger(existing, "publication_epoch"),
      });
      if (samePointer(singleton.pointer, retainedPointer)) {
        return Object.freeze({ outcome: "ALREADY_ACTIVE", activePointer: activePointer(retainedPointer) });
      }
      throw authorityError(
        "DEPLOYMENT_BINDING_REACTIVATION_FORBIDDEN",
        "a retained inactive deployment binding cannot become active again",
      );
    }
    if (!samePointer(singleton.pointer, observedPointer)) {
      throw authorityError(
        "DEPLOYMENT_BINDING_POINTER_STALE",
        "active deployment-binding pointer changed after the caller observed it",
      );
    }
    if (singleton.nextPublicationEpoch >= Number.MAX_SAFE_INTEGER) {
      throw authorityError(
        "DEPLOYMENT_BINDING_PUBLICATION_EPOCH_EXHAUSTED",
        "deployment-binding publication epoch cannot advance safely",
      );
    }
    const publicationEpoch = singleton.nextPublicationEpoch;
    const now = sqliteNow(this.#database);
    const result = this.#database.prepare(
      `INSERT INTO fleet_deployment_bindings(
         binding_id, scope_id, fleet_owner, document_version, canonical_payload_bytes,
         binding_digest, canonical_envelope_bytes, configured_image_reference,
         full_image_identity, immutable_product_set_digest,
         created_by_service_principal_id, created_trace_id, created_reason,
         created_deployment_epoch, publication_epoch, created_at_ms
       ) VALUES (?, ?, ?, 3, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      document.bindingId,
      document.payload.scope_id,
      document.payload.fleet_owner,
      document.payloadBytes,
      document.bindingDigest,
      document.envelopeBytes,
      document.payload.configured_image_reference,
      document.payload.full_image_identity,
      document.payload.immutable_product_set_digest,
      attribution.servicePrincipalId,
      attribution.traceId,
      attribution.reason,
      singleton.deploymentEpoch,
      publicationEpoch,
      now,
    );
    if (result.changes !== 1 && result.changes !== 1n) {
      throw new Error("deployment-binding insert did not change exactly one row");
    }
    const published = this.#readSingleton().pointer;
    if (
      published.bindingId !== document.bindingId || published.bindingDigest !== document.bindingDigest ||
      published.publicationEpoch !== publicationEpoch
    ) {
      throw new Error("deployment-binding insert did not atomically publish its exact pointer");
    }
    return Object.freeze({ outcome: "PUBLISHED", activePointer: activePointer(published) });
  }

  #retainedRowMatches(row: SqlRow, document: DeploymentBindingV3Document): boolean {
    return rowText(row, "binding_id") === document.bindingId &&
      rowText(row, "scope_id") === document.payload.scope_id &&
      rowText(row, "fleet_owner") === document.payload.fleet_owner &&
      rowInteger(row, "document_version") === 3 &&
      rowBlob(row, "canonical_payload_bytes").equals(document.payloadBytes) &&
      rowText(row, "binding_digest") === document.bindingDigest &&
      rowBlob(row, "canonical_envelope_bytes").equals(document.envelopeBytes) &&
      rowText(row, "configured_image_reference") === document.payload.configured_image_reference &&
      rowText(row, "full_image_identity") === document.payload.full_image_identity &&
      rowText(row, "immutable_product_set_digest") === document.payload.immutable_product_set_digest;
  }

  #assertProductFacts(document: DeploymentBindingV3Document): void {
    const validatedAgents = new Set<string>();
    for (const member of document.payload.product_members) {
      const agentIdentity = JSON.stringify([member.org_id, member.agent_id]);
      if (!validatedAgents.has(agentIdentity)) {
        this.#assertAgentConfiguration(member);
        validatedAgents.add(agentIdentity);
      }
      const session = this.#database.prepare(
        `SELECT status FROM platform_sessions
         WHERE org_id = ? AND agent_id = ? AND session_id = ?`,
      ).get(member.org_id, member.agent_id, member.session_id) as SqlRow | undefined;
      if (!session) {
        throw productStale(`Session ${member.org_id}/${member.agent_id}/${member.session_id} is missing`);
      }
      const status = rowText(session, "status");
      if (status === "ARCHIVED") {
        throw productStale(`Session ${member.org_id}/${member.agent_id}/${member.session_id} is archived`);
      }
      if (status !== "ACTIVE") throw new Error("corrupt Registry Session status");
    }
  }

  #assertAgentConfiguration(member: DeploymentBindingV3ProductMember): void {
    const agent = this.#database.prepare(
      `SELECT status, current_config_version FROM platform_agents
       WHERE org_id = ? AND agent_id = ?`,
    ).get(member.org_id, member.agent_id) as SqlRow | undefined;
    if (!agent) throw productStale(`Agent ${member.org_id}/${member.agent_id} is missing`);
    const agentStatus = rowText(agent, "status");
    if (agentStatus === "ARCHIVED") throw productStale(`Agent ${member.org_id}/${member.agent_id} is archived`);
    if (agentStatus !== "ACTIVE") throw new Error("corrupt Registry Agent status");
    if (rowNullableInteger(agent, "current_config_version") !== member.config_version) {
      throw productStale(`Agent ${member.org_id}/${member.agent_id} current configuration changed`);
    }
    const configurationRow = this.#database.prepare(
      `SELECT schema_version, configuration_digest, configuration_json
       FROM platform_agent_config_versions
       WHERE org_id = ? AND agent_id = ? AND config_version = ?`,
    ).get(member.org_id, member.agent_id, member.config_version) as SqlRow | undefined;
    if (!configurationRow) throw new Error("corrupt Registry current configuration row is missing");
    if (rowInteger(configurationRow, "schema_version") !== 1) {
      throw new Error("corrupt Registry current configuration schema is unsupported");
    }
    const expectedConfigDigest = bareSha256DigestFromFull(member.config_digest, "member config digest");
    const storedConfigDigest = rowText(configurationRow, "configuration_digest");
    const storedConfigurationJson = rowText(configurationRow, "configuration_json");
    const configurationValue = JSON.parse(storedConfigurationJson) as unknown;
    const configuration = validateAgentConfigurationV1(configurationValue);
    const recomputed = canonicalAgentConfigurationDigestV1(configuration);
    if (recomputed.json !== storedConfigurationJson || recomputed.digest !== storedConfigDigest) {
      throw new Error("corrupt Registry configuration digest does not match its canonical content");
    }
    if (storedConfigDigest !== expectedConfigDigest) {
      throw productStale(`Agent ${member.org_id}/${member.agent_id} configuration digest changed`);
    }

    const rows = this.#database.prepare(
      `SELECT r.asset_kind, r.asset_ordinal, r.asset_version_id,
              r.asset_digest AS reference_digest,
              a.asset_kind AS product_kind, a.asset_digest AS product_digest,
              a.file_count AS product_file_count, a.byte_size AS product_byte_size
       FROM platform_agent_config_asset_refs r
       LEFT JOIN platform_agent_asset_versions a
         ON a.org_id = r.org_id AND a.agent_id = r.agent_id
        AND a.asset_version_id = r.asset_version_id
       WHERE r.org_id = ? AND r.agent_id = ? AND r.config_version = ?
       ORDER BY CASE r.asset_kind WHEN 'TOOL_MANIFEST' THEN 0 ELSE 1 END, r.asset_ordinal`,
    ).all(member.org_id, member.agent_id, member.config_version) as SqlRow[];
    const expectedIds = [
      ...configuration.tools.manifests.map((assetVersionId, ordinal) => ({
        kind: "TOOL_MANIFEST" as const,
        ordinal,
        assetVersionId,
      })),
      ...configuration.skills.map((assetVersionId, ordinal) => ({
        kind: "SKILL" as const,
        ordinal,
        assetVersionId,
      })),
    ];
    if (rows.length !== expectedIds.length) {
      throw new Error("corrupt Registry configuration asset-reference count mismatch");
    }
    if (member.assets.length !== expectedIds.length) {
      throw productStale(`Agent ${member.org_id}/${member.agent_id} binding asset count is stale`);
    }
    const toolManifests: Array<{ readonly assetVersionId: string; readonly digest: string }> = [];
    const skills: Array<{ readonly assetVersionId: string; readonly digest: string }> = [];
    for (let index = 0; index < expectedIds.length; index += 1) {
      const expected = expectedIds[index]!;
      const row = rows[index]!;
      const bindingAsset = member.assets[index]!;
      const digest = bareSha256DigestFromFull(bindingAsset.asset_digest, `member asset ${index} digest`);
      if (
        rowText(row, "asset_kind") !== expected.kind ||
        rowInteger(row, "asset_ordinal") !== expected.ordinal ||
        rowText(row, "asset_version_id") !== expected.assetVersionId ||
        rowText(row, "product_kind") !== expected.kind ||
        rowText(row, "product_digest") !== rowText(row, "reference_digest")
      ) {
        throw new Error(`corrupt Registry asset reference ${index}`);
      }
      if (
        rowText(row, "reference_digest") !== digest ||
        bindingAsset.asset_kind !== expected.kind ||
        bindingAsset.asset_ordinal !== expected.ordinal ||
        bindingAsset.asset_version_id !== expected.assetVersionId
      ) {
        throw productStale(`Agent ${member.org_id}/${member.agent_id} binding asset ${index} is stale`);
      }
      const item = Object.freeze({ assetVersionId: expected.assetVersionId, digest });
      this.#assertAssetContent(
        member,
        expected.kind,
        expected.assetVersionId,
        digest,
        rowInteger(row, "product_file_count"),
        rowInteger(row, "product_byte_size"),
      );
      if (expected.kind === "TOOL_MANIFEST") toolManifests.push(item);
      else skills.push(item);
    }
    const resolvedDigest = resolvedAgentConfigurationDigest({
      configDigest: storedConfigDigest,
      configVersion: member.config_version,
      toolManifests,
      skills,
    });
    if (resolvedDigest !== bareSha256DigestFromFull(member.resolved_bundle_digest, "resolved bundle digest")) {
      throw productStale(`Agent ${member.org_id}/${member.agent_id} resolved bundle changed`);
    }
  }

  #assertAssetContent(
    member: DeploymentBindingV3ProductMember,
    kind: "TOOL_MANIFEST" | "SKILL",
    assetVersionId: string,
    expectedDigest: string,
    expectedFileCount: number,
    expectedByteSize: number,
  ): void {
    if (kind === "TOOL_MANIFEST") {
      const row = this.#database.prepare(
        `SELECT manifest_json FROM platform_tool_manifest_version_content
         WHERE org_id = ? AND agent_id = ? AND asset_version_id = ?
           AND asset_kind = 'TOOL_MANIFEST'`,
      ).get(member.org_id, member.agent_id, assetVersionId) as SqlRow | undefined;
      if (!row) throw new Error(`Tool manifest ${assetVersionId} content is missing`);
      const manifestJson = rowText(row, "manifest_json");
      const inspected = inspectToolManifestVersionInput(JSON.parse(manifestJson) as unknown);
      if (
        inspected.json !== manifestJson || inspected.digest !== expectedDigest ||
        expectedFileCount !== 1 || inspected.byteSize !== expectedByteSize
      ) {
        throw new Error(`Tool manifest ${assetVersionId} immutable content changed`);
      }
      return;
    }
    const rows = this.#database.prepare(
      `SELECT file_ordinal, file_path, file_mode, file_content, file_byte_size
       FROM platform_skill_version_files
       WHERE org_id = ? AND agent_id = ? AND asset_version_id = ? AND asset_kind = 'SKILL'
       ORDER BY file_ordinal`,
    ).all(member.org_id, member.agent_id, assetVersionId) as SqlRow[];
    let previousPath: string | undefined;
    const files = rows.map((row, ordinal) => {
      if (rowInteger(row, "file_ordinal") !== ordinal) {
        throw new Error(`Skill ${assetVersionId} file ordinals changed`);
      }
      const path = rowText(row, "file_path");
      if (
        previousPath !== undefined &&
        Buffer.compare(Buffer.from(previousPath, "utf8"), Buffer.from(path, "utf8")) >= 0
      ) {
        throw new Error(`Skill ${assetVersionId} files are not in canonical path order`);
      }
      previousPath = path;
      const content = rowBlob(row, "file_content");
      if (rowInteger(row, "file_byte_size") !== content.byteLength) {
        throw new Error(`Skill ${assetVersionId} file size changed`);
      }
      const mode = rowInteger(row, "file_mode");
      if (mode !== 0o444 && mode !== 0o555) throw new Error(`Skill ${assetVersionId} file mode changed`);
      return Object.freeze({ path, mode, content });
    });
    const inspected = inspectSkillVersionInput(files);
    if (
      inspected.digest !== expectedDigest || inspected.fileCount !== expectedFileCount ||
      inspected.byteSize !== expectedByteSize
    ) {
      throw new Error(`Skill ${assetVersionId} immutable content changed`);
    }
  }
}
