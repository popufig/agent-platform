import {
  fullToBareSha256V4,
  isCanonicalBindingV4,
  parseCanonicalBindingV4Envelope,
  type ActiveBindingPointerV4,
  type BindingAttributionV4,
  type CanonicalBindingV4,
  type EmptyBindingPointerV4,
} from "./deployment-binding-v4.ts";

export type BindingPointerV4 = EmptyBindingPointerV4 | ActiveBindingPointerV4;
export type BindingPublicationOutcomeV4 = Readonly<{ readonly outcome: "PUBLISHED" | "ALREADY_ACTIVE"; readonly activePointer: ActiveBindingPointerV4 }>;
export type BindingAuthorityErrorCodeV4 = "STALE_POINTER" | "ID_CONFLICT" | "REACTIVATION_FORBIDDEN" | "INVALID_ARGUMENT" | "UNAVAILABLE";

export class BindingAuthorityErrorV4 extends Error {
  constructor(readonly code: BindingAuthorityErrorCodeV4, message: string, options: { readonly cause?: unknown } = {}) { super(message, options); this.name = "BindingAuthorityErrorV4"; }
}

function authority(code: BindingAuthorityErrorCodeV4, message: string, cause?: unknown): BindingAuthorityErrorV4 { return new BindingAuthorityErrorV4(code, message, { cause }); }
function samePointer(left: BindingPointerV4, right: BindingPointerV4): boolean { return left.bindingId === right.bindingId && left.bindingDigest === right.bindingDigest && left.publicationEpoch === right.publicationEpoch; }
function rowText(row: Record<string, unknown>, key: string): string { const value = row[key]; if (typeof value !== "string") throw authority("UNAVAILABLE", `corrupt row ${key}`); return value; }
function rowNumber(row: Record<string, unknown>, key: string): number { const value = row[key]; if (typeof value !== "number" || !Number.isSafeInteger(value)) throw authority("UNAVAILABLE", `corrupt row ${key}`); return value; }

export interface ALocalDatabasePublicationPortV1 {
  readonly beginBindingPublication: (input: { readonly binding: CanonicalBindingV4; readonly expectedPointer: BindingPointerV4; readonly attribution: BindingAttributionV4; }) => BindingPublicationOutcomeV4;
  readonly readCompleteBinding: (bindingId: `bdg_${string}`) => CanonicalBindingV4;
  readonly close: () => void;
}

// Private construction input; no SQL handle is returned by the A-local capability.
type SqlValue = null | string | number | bigint | Uint8Array;
interface BindingDatabase {
  exec(sql: string): void;
  prepare(sql: string): {
    run(...bindings: SqlValue[]): { readonly changes: number | bigint };
    get(...bindings: SqlValue[]): Record<string, unknown> | undefined;
    all(...bindings: SqlValue[]): Record<string, unknown>[];
  };
  close(): void;
}

const MEMBER_PROJECTION = `SELECT
  CAST(binding_id AS BLOB) AS binding_id, CAST(binding_digest AS BLOB) AS binding_digest,
  publication_epoch, member_ordinal, CAST(org_id AS BLOB) AS org_id,
  CAST(agent_id AS BLOB) AS agent_id, CAST(agent_key AS BLOB) AS agent_key,
  CAST(session_id AS BLOB) AS session_id, CAST(session_key AS BLOB) AS session_key,
  CAST(slot_id AS BLOB) AS slot_id, slot_ordinal, config_version,
  CAST(configuration_digest AS BLOB) AS configuration_digest,
  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest,
  daemon_port, web_port, asset_count, assets_canonical_bytes
  FROM fleet_deployment_binding_members WHERE binding_id = ? COLLATE BINARY
  ORDER BY member_ordinal LIMIT 10001`;

function exactRow(row: Record<string, unknown>, expected: Record<string, string | number | Uint8Array>): void {
  for (const [key, wanted] of Object.entries(expected)) {
    const actual = row[key];
    if (typeof wanted === "number") {
      if (typeof actual !== "number" || !Number.isSafeInteger(actual) || actual !== wanted) {
        throw authority("UNAVAILABLE", `binding projection mismatch: ${key}`);
      }
    } else {
      const bytes = typeof wanted === "string" ? Buffer.from(wanted, "utf8") : Buffer.from(wanted);
      if (!(actual instanceof Uint8Array) || !Buffer.from(actual).equals(bytes)) {
        throw authority("UNAVAILABLE", `binding projection mismatch: ${key}`);
      }
    }
  }
}

function assertMembers(database: BindingDatabase, binding: CanonicalBindingV4, epoch: number): void {
  const rows = database.prepare(MEMBER_PROJECTION).all(binding.bindingId);
  if (rows.length !== binding.payload.product_members.length) throw authority("UNAVAILABLE", "binding member count mismatch");
  binding.payload.product_members.forEach((member, index) => {
    exactRow(rows[index]!, {
      binding_id: binding.bindingId, binding_digest: binding.bindingDigest, publication_epoch: epoch,
      member_ordinal: index, org_id: member.org_id, agent_id: member.agent_id, agent_key: member.agent_key,
      session_id: member.session_id, session_key: member.session_key, slot_id: member.slot_id,
      slot_ordinal: member.slot_ordinal, config_version: member.config_version,
      configuration_digest: fullToBareSha256V4(member.configuration_digest),
      resolved_bundle_digest: fullToBareSha256V4(member.resolved_bundle_digest),
      daemon_port: member.daemon_port, web_port: member.web_port, asset_count: member.assets.length,
      assets_canonical_bytes: Buffer.from(JSON.stringify(member.assets), "utf8"),
    });
  });
}

function readStored(database: BindingDatabase, bindingId: `bdg_${string}`): CanonicalBindingV4 {
  const row = database.prepare(`SELECT canonical_envelope_bytes, canonical_payload_bytes,
    CAST(binding_id AS BLOB) AS binding_id, CAST(binding_digest AS BLOB) AS binding_digest,
    CAST(scope_id AS BLOB) AS scope_id, CAST(fleet_owner AS BLOB) AS fleet_owner, document_version,
    CAST(configured_image_reference AS BLOB) AS configured_image_reference,
    CAST(full_image_identity AS BLOB) AS full_image_identity,
    CAST(immutable_product_set_digest AS BLOB) AS immutable_product_set_digest,
    declared_member_count, publication_epoch
    FROM fleet_deployment_bindings WHERE binding_id = ? COLLATE BINARY`).get(bindingId);
  if (row === undefined || !(row.canonical_envelope_bytes instanceof Uint8Array)) throw authority("UNAVAILABLE", "binding is absent or corrupt");
  const binding = parseCanonicalBindingV4Envelope(row.canonical_envelope_bytes);
  if (binding.bindingId !== bindingId) throw authority("UNAVAILABLE", "retained binding identity mismatch");
  const epoch = rowNumber(row, "publication_epoch");
  if (epoch < 1) throw authority("UNAVAILABLE", "invalid binding publication epoch");
  const payload = binding.payload;
  exactRow(row, {
    binding_id: binding.bindingId, binding_digest: binding.bindingDigest,
    canonical_payload_bytes: binding.payloadBytes, canonical_envelope_bytes: binding.envelopeBytes,
    scope_id: payload.scope_id, fleet_owner: payload.fleet_owner, document_version: 4,
    configured_image_reference: payload.configured_image_reference, full_image_identity: payload.full_image_identity,
    immutable_product_set_digest: payload.immutable_product_set_digest, declared_member_count: payload.product_members.length,
  });
  assertMembers(database, binding, epoch);
  return binding;
}

function requireForeignKeys(database: BindingDatabase): void {
  if (database.prepare("PRAGMA foreign_keys").get()?.foreign_keys !== 1) {
    throw authority("UNAVAILABLE", "binding authority requires foreign_keys=1");
  }
}

export function createALocalDatabasePublicationPort(database: BindingDatabase): ALocalDatabasePublicationPortV1 {
  let closed = false;
  const ensureOpen = (): void => { if (closed) throw authority("UNAVAILABLE", "database capability is closed"); };
  const beginBindingPublication = (input: { readonly binding: CanonicalBindingV4; readonly expectedPointer: BindingPointerV4; readonly attribution: BindingAttributionV4; }): BindingPublicationOutcomeV4 => {
    ensureOpen();
    const { binding, expectedPointer, attribution } = input;
    if (!isCanonicalBindingV4(binding) || typeof attribution.servicePrincipalId !== "string" || typeof attribution.traceId !== "string" || typeof attribution.reason !== "string") throw authority("INVALID_ARGUMENT", "binding publication input is invalid");
    let started = false;
    try {
      requireForeignKeys(database);
      database.exec("BEGIN IMMEDIATE");
      started = true;
      const state = database.prepare("SELECT active_binding_id AS bindingId, active_binding_digest AS bindingDigest, active_binding_publication_epoch AS publicationEpoch, next_binding_publication_epoch AS nextEpoch, CAST(deployment_epoch AS TEXT) AS deploymentEpoch FROM platform_authority_state WHERE singleton = 1").get() as Record<string, unknown> | undefined;
      if (state === undefined) throw authority("UNAVAILABLE", "authority singleton is absent");
      const current: BindingPointerV4 = state.bindingId === null && state.bindingDigest === null && state.publicationEpoch === null
        ? { bindingId: null, bindingDigest: null, publicationEpoch: null }
        : { bindingId: rowText(state, "bindingId") as `bdg_${string}`, bindingDigest: rowText(state, "bindingDigest") as `sha256:${string}`, publicationEpoch: rowNumber(state, "publicationEpoch") };
      if (!samePointer(current, expectedPointer)) throw authority("STALE_POINTER", "observed binding pointer is stale");
      const existing = database.prepare("SELECT canonical_payload_bytes AS payloadBytes, canonical_envelope_bytes AS envelopeBytes, publication_epoch AS publicationEpoch FROM fleet_deployment_bindings WHERE binding_id = ?").get(binding.bindingId) as Record<string, unknown> | undefined;
      if (existing !== undefined) {
        const payloadBytes = Buffer.from(existing.payloadBytes as Uint8Array);
        const envelopeBytes = Buffer.from(existing.envelopeBytes as Uint8Array);
        if (!payloadBytes.equals(binding.payloadBytes) || !envelopeBytes.equals(binding.envelopeBytes)) throw authority("ID_CONFLICT", "binding id exists with different bytes");
        if (current.bindingId !== binding.bindingId) throw authority("REACTIVATION_FORBIDDEN", "retained binding cannot be reactivated");
        readStored(database, binding.bindingId);
        database.exec("COMMIT");
        return Object.freeze({ outcome: "ALREADY_ACTIVE" as const, activePointer: { bindingId: binding.bindingId, bindingDigest: binding.bindingDigest, publicationEpoch: rowNumber(existing, "publicationEpoch") } });
      }
      const publicationEpoch = rowNumber(state, "nextEpoch");
      const deploymentEpoch = BigInt(rowText(state, "deploymentEpoch"));
      if (deploymentEpoch < 1n || deploymentEpoch > 9223372036854775807n) throw authority("UNAVAILABLE", "invalid deployment epoch");
      const authorityNow = rowNumber(database.prepare("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now").get() as Record<string, unknown>, "now");
      const payload = binding.payload;
      for (const [memberOrdinal, member] of payload.product_members.entries()) {
        database.prepare("INSERT INTO fleet_deployment_binding_members (binding_id,binding_digest,publication_epoch,member_ordinal,org_id,agent_id,agent_key,session_id,session_key,slot_id,slot_ordinal,config_version,configuration_digest,resolved_bundle_digest,daemon_port,web_port,asset_count,assets_canonical_bytes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(binding.bindingId, binding.bindingDigest, publicationEpoch, memberOrdinal, member.org_id, member.agent_id, member.agent_key, member.session_id, member.session_key, member.slot_id, member.slot_ordinal, member.config_version, fullToBareSha256V4(member.configuration_digest), fullToBareSha256V4(member.resolved_bundle_digest), member.daemon_port, member.web_port, member.assets.length, Buffer.from(JSON.stringify(member.assets), "utf8"));
      }
      assertMembers(database, binding, publicationEpoch);
      database.prepare("INSERT INTO fleet_deployment_bindings (binding_id,scope_id,fleet_owner,document_version,canonical_payload_bytes,binding_digest,canonical_envelope_bytes,configured_image_reference,full_image_identity,immutable_product_set_digest,declared_member_count,created_by_service_principal_id,created_trace_id,created_reason,created_deployment_epoch,publication_epoch,created_at_ms) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").run(binding.bindingId, payload.scope_id, payload.fleet_owner, 4, binding.payloadBytes, binding.bindingDigest, binding.envelopeBytes, payload.configured_image_reference, payload.full_image_identity, payload.immutable_product_set_digest, payload.product_members.length, attribution.servicePrincipalId, attribution.traceId, attribution.reason, deploymentEpoch, publicationEpoch, authorityNow);
      readStored(database, binding.bindingId);
      const pointerUpdate = database.prepare("UPDATE platform_authority_state SET active_binding_id = ?, active_binding_digest = ?, active_binding_publication_epoch = ?, next_binding_publication_epoch = ?, updated_at_ms = ? WHERE singleton = 1 AND next_binding_publication_epoch = ?").run(binding.bindingId, binding.bindingDigest, publicationEpoch, publicationEpoch + 1, authorityNow, publicationEpoch) as { readonly changes?: number | bigint };
      if (pointerUpdate.changes !== 1 && pointerUpdate.changes !== 1n) throw authority("STALE_POINTER", "binding pointer update lost its CAS");
      database.exec("COMMIT");
      return Object.freeze({ outcome: "PUBLISHED" as const, activePointer: { bindingId: binding.bindingId, bindingDigest: binding.bindingDigest, publicationEpoch } });
    } catch (error) {
      if (started) { try { database.exec("ROLLBACK"); } catch { /* preserve original closed error */ } }
      if (error instanceof BindingAuthorityErrorV4) throw error;
      throw authority("UNAVAILABLE", "binding publication failed closed", error);
    }
  };
  const readCompleteBinding = (bindingId: `bdg_${string}`): CanonicalBindingV4 => {
    ensureOpen();
    let started = false;
    try {
      requireForeignKeys(database);
      database.exec("BEGIN");
      started = true;
      const binding = readStored(database, bindingId);
      database.exec("COMMIT");
      return binding;
    } catch (error) {
      if (started) { try { database.exec("ROLLBACK"); } catch { /* preserve the read failure */ } }
      if (error instanceof BindingAuthorityErrorV4) throw error;
      throw authority("UNAVAILABLE", "binding read failed closed", error);
    }
  };
  const close = (): void => { if (!closed) { closed = true; database.close(); } };
  return Object.freeze({ beginBindingPublication, readCompleteBinding, close });
}
