import * as crypto from "node:crypto";
import { TextDecoder } from "node:util";
import { types as utilTypes } from "node:util";

export const DEPLOYMENT_BINDING_V4_PAYLOAD_MAX_BYTES = 8 * 1024 * 1024;
export const DEPLOYMENT_BINDING_V4_ENVELOPE_MAX_BYTES = 12 * 1024 * 1024;
export const DEPLOYMENT_BINDING_V4_MAX_MEMBERS = 10_000;
export const DEPLOYMENT_BINDING_V4_MAX_ASSETS_PER_MEMBER = 10_000;

const FULL_SHA256 = /^sha256:[a-f0-9]{64}$/u;
const BARE_SHA256 = /^[a-f0-9]{64}$/u;
const BINDING_ID = /^bdg_[a-f0-9]{64}$/u;
const AGENT_ID = /^agt_[A-Za-z0-9_-]{22}$/u;
const SESSION_ID = /^ses_[A-Za-z0-9_-]{22}$/u;
const VERSION_ID = /^(?:tmv_|skv_)[A-Za-z0-9_-]{22}$/u;
const KEY = /^[a-z0-9][a-z0-9-]{0,15}$/u;
const ID_TEXT = /^[a-z0-9][a-z0-9-]{0,15}$/u;
const IMAGE_MAX_BYTES = 1024;
const BINDING_BRAND = Symbol("CanonicalBindingV4");
const trustedBindings = new WeakSet<object>();

export type FullSha256DigestV4 = `sha256:${string}`;
export type BareSha256DigestV4 = string & { readonly __bareSha256DigestV4: unique symbol };

export interface DeploymentBindingV4Asset {
  readonly asset_digest: FullSha256DigestV4;
  readonly asset_kind: "TOOL_MANIFEST" | "SKILL";
  readonly asset_ordinal: number;
  readonly asset_version_id: string;
}

export interface DeploymentBindingV4ProductMember {
  readonly agent_id: string;
  readonly agent_key: string;
  readonly assets: readonly DeploymentBindingV4Asset[];
  readonly config_version: number;
  readonly configuration_digest: FullSha256DigestV4;
  readonly daemon_port: number;
  readonly org_id: string;
  readonly resolved_bundle_digest: FullSha256DigestV4;
  readonly session_id: string;
  readonly session_key: string;
  readonly slot_id: string;
  readonly slot_ordinal: number;
  readonly web_port: number;
}

export interface DeploymentBindingV4Payload {
  readonly configured_image_reference: string;
  readonly daemon_container_port: 9090;
  readonly document_version: 4;
  readonly fleet_owner: string;
  readonly full_image_identity: FullSha256DigestV4;
  readonly immutable_product_set_digest: FullSha256DigestV4;
  readonly product_members: readonly DeploymentBindingV4ProductMember[];
  readonly scope_id: string;
}

export interface CanonicalBindingV4 {
  readonly documentVersion: 4;
  readonly payload: Readonly<DeploymentBindingV4Payload>;
  readonly bindingId: `bdg_${string}`;
  readonly bindingDigest: FullSha256DigestV4;
  readonly payloadBytes: Buffer;
  readonly envelopeBytes: Buffer;
  readonly [BINDING_BRAND]: true;
}

/** Runtime owner check used by the non-interchangeable A-local ports. */
export function isCanonicalBindingV4(value: unknown): value is CanonicalBindingV4 {
  return value !== null && typeof value === "object" && trustedBindings.has(value) &&
    (value as Record<PropertyKey, unknown>)[BINDING_BRAND] === true;
}

export type EmptyBindingPointerV4 = Readonly<{ readonly bindingId: null; readonly bindingDigest: null; readonly publicationEpoch: null }>;
export type ActiveBindingPointerV4 = Readonly<{ readonly bindingId: `bdg_${string}`; readonly bindingDigest: FullSha256DigestV4; readonly publicationEpoch: number }>;
export type BindingAttributionV4 = Readonly<{ readonly servicePrincipalId: string; readonly traceId: string; readonly reason: string }>;

export type DeploymentBindingV4ErrorCode =
  | "INVALID_DEPLOYMENT_BINDING_V4"
  | "DEPLOYMENT_BINDING_V4_TOO_LARGE"
  | "DEPLOYMENT_BINDING_V4_FILE_CONFLICT";

export class DeploymentBindingV4Error extends Error {
  constructor(readonly code: DeploymentBindingV4ErrorCode, message: string, options: { readonly cause?: unknown } = {}) {
    super(message, options);
    this.name = "DeploymentBindingV4Error";
  }
}

function invalid(message: string, cause?: unknown): DeploymentBindingV4Error {
  return new DeploymentBindingV4Error("INVALID_DEPLOYMENT_BINDING_V4", message, { cause });
}

function tooLarge(message: string): DeploymentBindingV4Error {
  return new DeploymentBindingV4Error("DEPLOYMENT_BINDING_V4_TOO_LARGE", message);
}

function plainRecord(value: unknown, keys: readonly string[], where: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value) || utilTypes.isProxy(value)) throw invalid(`${where} must be a plain object`);
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw invalid(`${where} must have Object.prototype or null prototype`);
  const actual = Reflect.ownKeys(value);
  if (actual.length !== keys.length || actual.some((key) => typeof key !== "string" || !keys.includes(key))) throw invalid(`${where} has an unexpected key`);
  const result: Record<string, unknown> = {};
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) throw invalid(`${where}.${key} must be an enumerable data property`);
    result[key] = descriptor.value;
  }
  return result;
}

function denseArray(value: unknown, where: string, maximum: number): unknown[] {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype || value.length > maximum) throw invalid(`${where} must be a plain bounded array`);
  const expected = new Set(["length", ...Array.from({ length: value.length }, (_, index) => String(index))]);
  for (const key of Reflect.ownKeys(value)) if (typeof key !== "string" || !expected.has(key)) throw invalid(`${where} must not have extra properties`);
  for (let index = 0; index < value.length; index += 1) if (!Object.prototype.hasOwnProperty.call(value, index)) throw invalid(`${where} must be dense`);
  return value;
}

function wellFormed(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const unit = value.charCodeAt(i);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(i + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      i += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) return false;
  }
  return true;
}

function text(value: unknown, where: string, maxBytes: number): string {
  if (typeof value !== "string" || value.length === 0 || !wellFormed(value) || /[\0-\x1f\x7f]/u.test(value)) throw invalid(`${where} must be non-empty well-formed text without controls`);
  if (Buffer.byteLength(value, "utf8") > maxBytes) throw invalid(`${where} exceeds ${maxBytes} UTF-8 bytes`);
  return value;
}

function safeInteger(value: unknown, where: string, minimum: number): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || Object.is(value, -0) || value < minimum) throw invalid(`${where} must be a safe integer >= ${minimum}`);
  return value;
}

function fullDigest(value: unknown, where: string): FullSha256DigestV4 {
  if (typeof value !== "string" || !FULL_SHA256.test(value)) throw invalid(`${where} must be sha256:<64 lowercase hex>`);
  return value as FullSha256DigestV4;
}

function validateAsset(value: unknown, expectedOrdinal: number, where: string): DeploymentBindingV4Asset {
  const row = plainRecord(value, ["asset_digest", "asset_kind", "asset_ordinal", "asset_version_id"], where);
  const kind = row.asset_kind;
  if (kind !== "TOOL_MANIFEST" && kind !== "SKILL") throw invalid(`${where}.asset_kind is invalid`);
  if (safeInteger(row.asset_ordinal, `${where}.asset_ordinal`, 0) !== expectedOrdinal) throw invalid(`${where}.asset_ordinal is not contiguous`);
  if (typeof row.asset_version_id !== "string" || !VERSION_ID.test(row.asset_version_id) || (kind === "TOOL_MANIFEST" && !row.asset_version_id.startsWith("tmv_")) || (kind === "SKILL" && !row.asset_version_id.startsWith("skv_"))) throw invalid(`${where}.asset_version_id is invalid`);
  return Object.freeze({ asset_digest: fullDigest(row.asset_digest, `${where}.asset_digest`), asset_kind: kind, asset_ordinal: expectedOrdinal, asset_version_id: row.asset_version_id });
}

function validateMember(value: unknown, expectedOrdinal: number, where: string): DeploymentBindingV4ProductMember {
  const row = plainRecord(value, ["agent_id", "agent_key", "assets", "config_version", "configuration_digest", "daemon_port", "org_id", "resolved_bundle_digest", "session_id", "session_key", "slot_id", "slot_ordinal", "web_port"], where);
  if (typeof row.agent_id !== "string" || !AGENT_ID.test(row.agent_id)) throw invalid(`${where}.agent_id is invalid`);
  if (typeof row.session_id !== "string" || !SESSION_ID.test(row.session_id)) throw invalid(`${where}.session_id is invalid`);
  for (const [name, value] of [["agent_key", row.agent_key], ["session_key", row.session_key], ["slot_id", row.slot_id]] as const) if (typeof value !== "string" || !KEY.test(value)) throw invalid(`${where}.${name} is invalid`);
  if (safeInteger(row.slot_ordinal, `${where}.slot_ordinal`, 0) !== expectedOrdinal) throw invalid(`${where}.slot_ordinal is not contiguous`);
  const configVersion = safeInteger(row.config_version, `${where}.config_version`, 1);
  const daemonPort = safeInteger(row.daemon_port, `${where}.daemon_port`, 1024); if (daemonPort > 65535) throw invalid(`${where}.daemon_port is out of range`);
  const webPort = safeInteger(row.web_port, `${where}.web_port`, 1024); if (webPort > 65535) throw invalid(`${where}.web_port is out of range`);
  const orgId = text(row.org_id, `${where}.org_id`, 1024);
  const assets = Object.freeze(denseArray(row.assets, `${where}.assets`, DEPLOYMENT_BINDING_V4_MAX_ASSETS_PER_MEMBER).map((asset, index) => validateAsset(asset, index, `${where}.assets[${index}]`)));
  let skillSeen = false;
  for (const asset of assets) { if (asset.asset_kind === "SKILL") skillSeen = true; if (skillSeen && asset.asset_kind === "TOOL_MANIFEST") throw invalid(`${where}.assets must place TOOL_MANIFEST before SKILL`); }
  return Object.freeze({ agent_id: row.agent_id, agent_key: row.agent_key as string, assets, config_version: configVersion, configuration_digest: fullDigest(row.configuration_digest, `${where}.configuration_digest`), daemon_port: daemonPort, org_id: orgId, resolved_bundle_digest: fullDigest(row.resolved_bundle_digest, `${where}.resolved_bundle_digest`), session_id: row.session_id, session_key: row.session_key as string, slot_id: row.slot_id as string, slot_ordinal: expectedOrdinal, web_port: webPort });
}

function validatePayload(value: unknown): DeploymentBindingV4Payload {
  const row = plainRecord(value, ["configured_image_reference", "daemon_container_port", "document_version", "fleet_owner", "full_image_identity", "immutable_product_set_digest", "product_members", "scope_id"], "deploymentBindingV4Payload");
  const image = text(row.configured_image_reference, "configured_image_reference", IMAGE_MAX_BYTES);
  if (row.daemon_container_port !== 9090 || row.document_version !== 4) throw invalid("v4 literals are invalid");
  const fleetOwner = text(row.fleet_owner, "fleet_owner", 32); if (!/^[a-f0-9]{32}$/u.test(fleetOwner)) throw invalid("fleet_owner must be 32 lowercase hex");
  const scopeId = text(row.scope_id, "scope_id", 32); if (!/^[a-f0-9]{32}$/u.test(scopeId) || scopeId !== fleetOwner) throw invalid("scope_id must equal fleet_owner 32 lowercase hex");
  const memberValues = denseArray(row.product_members, "product_members", DEPLOYMENT_BINDING_V4_MAX_MEMBERS); if (memberValues.length < 1) throw invalid("product_members must contain 1..10000 members");
  const members = memberValues.map((member, index) => validateMember(member, index, `product_members[${index}]`));
  const slots = new Set<string>(); const sessions = new Set<string>(); const ports = new Set<number>();
  const agentFacts = new Map<string, string>();
  for (const member of members) {
    if (slots.has(member.slot_id)) throw invalid("slot_id must be unique"); slots.add(member.slot_id);
    const sessionKey = `${member.org_id}\0${member.agent_id}\0${member.session_id}`; if (sessions.has(sessionKey)) throw invalid("Session identity must be unique"); sessions.add(sessionKey);
    const agentIdentity = `${member.org_id}\0${member.agent_id}`;
    const agentFact = JSON.stringify({ config_version: member.config_version, configuration_digest: member.configuration_digest, resolved_bundle_digest: member.resolved_bundle_digest, assets: member.assets });
    const previousAgentFact = agentFacts.get(agentIdentity);
    if (previousAgentFact !== undefined && previousAgentFact !== agentFact) throw invalid("members of one Agent must have identical current configuration and assets");
    agentFacts.set(agentIdentity, agentFact);
    for (const port of [member.daemon_port, member.web_port]) { if (ports.has(port)) throw invalid("host ports must be unique fleet-wide"); ports.add(port); }
  }
  const immutableProductSetDigest = fullDigest(row.immutable_product_set_digest, "immutable_product_set_digest");
  const expectedProductSetDigest = deploymentBindingV4ProductSetDigest(members);
  if (immutableProductSetDigest !== expectedProductSetDigest) throw invalid("immutable_product_set_digest does not match exact product_members bytes");
  const fullImageIdentity = fullDigest(row.full_image_identity, "full_image_identity");
  return Object.freeze({ configured_image_reference: image, daemon_container_port: 9090, document_version: 4, fleet_owner: fleetOwner, full_image_identity: fullImageIdentity, immutable_product_set_digest: immutableProductSetDigest, product_members: Object.freeze(members), scope_id: scopeId });
}

function canonicalJson(value: unknown): Buffer {
  const bytes = Buffer.from(JSON.stringify(value), "utf8");
  if (bytes.length > DEPLOYMENT_BINDING_V4_PAYLOAD_MAX_BYTES) throw tooLarge("canonical payload exceeds 8 MiB");
  return bytes;
}

function envelopeJson(value: unknown): Buffer {
  const bytes = Buffer.from(JSON.stringify(value), "utf8");
  if (bytes.length > DEPLOYMENT_BINDING_V4_ENVELOPE_MAX_BYTES) throw tooLarge("canonical envelope exceeds 12 MiB");
  return bytes;
}

function productSetBytes(members: readonly DeploymentBindingV4ProductMember[]): Buffer {
  return canonicalJson(members);
}

export function fullToBareSha256V4(value: unknown): BareSha256DigestV4 {
  if (typeof value !== "string" || !FULL_SHA256.test(value)) throw invalid("full digest is invalid");
  return value.slice(7) as BareSha256DigestV4;
}

export function bareToFullSha256V4(value: unknown): FullSha256DigestV4 {
  if (typeof value !== "string" || !BARE_SHA256.test(value)) throw invalid("bare digest is invalid");
  return `sha256:${value}` as FullSha256DigestV4;
}

export function deploymentBindingV4ProductSetDigest(productMembers: unknown): FullSha256DigestV4 {
  const values = denseArray(productMembers, "product_members", DEPLOYMENT_BINDING_V4_MAX_MEMBERS);
  if (values.length < 1) throw invalid("product_members must contain at least one member");
  const members = values.map((member, index) => validateMember(member, index, `product_members[${index}]`));
  return bareToFullSha256V4(crypto.createHash("sha256").update(productSetBytes(members)).digest("hex"));
}

export function createCanonicalBindingV4(value: unknown): CanonicalBindingV4 {
  const payload = validatePayload(value);
  const payloadBytes = canonicalJson(payload);
  const hash = crypto.createHash("sha256").update(payloadBytes).digest("hex");
  const bindingId = `bdg_${hash}` as `bdg_${string}`;
  const bindingDigest = `sha256:${hash}` as FullSha256DigestV4;
  const envelopeBytes = envelopeJson({ binding_digest: bindingDigest, binding_id: bindingId, document_version: 4, payload_base64: payloadBytes.toString("base64") });
  const retainedPayload = Buffer.from(payloadBytes);
  const retainedEnvelope = Buffer.from(envelopeBytes);
  const binding = Object.freeze({
    documentVersion: 4 as const,
    payload,
    bindingId,
    bindingDigest,
    get payloadBytes(): Buffer { return Buffer.from(retainedPayload); },
    get envelopeBytes(): Buffer { return Buffer.from(retainedEnvelope); },
    [BINDING_BRAND]: true as const,
  });
  trustedBindings.add(binding);
  return binding;
}

function retainedBytes(value: unknown): Buffer {
  if (!(value instanceof Uint8Array) || (Object.getPrototypeOf(value) !== Uint8Array.prototype && Object.getPrototypeOf(value) !== Buffer.prototype)) throw invalid("envelope bytes must be a Buffer or plain Uint8Array");
  const bytes = Buffer.from(value);
  if (bytes.length < 1 || bytes.length > DEPLOYMENT_BINDING_V4_ENVELOPE_MAX_BYTES) throw tooLarge("envelope is out of bounds");
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) throw invalid("envelope must not contain a BOM");
  try { new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch (error) { throw invalid("envelope must be valid UTF-8", error); }
  return bytes;
}

export function parseCanonicalBindingV4Envelope(value: unknown): CanonicalBindingV4 {
  const bytes = retainedBytes(value);
  let parsed: unknown;
  try { parsed = JSON.parse(bytes.toString("utf8")); } catch (error) { throw invalid("envelope must be JSON", error); }
  const envelope = plainRecord(parsed, ["binding_digest", "binding_id", "document_version", "payload_base64"], "envelope");
  if (envelope.document_version !== 4 || typeof envelope.binding_id !== "string" || !BINDING_ID.test(envelope.binding_id) || typeof envelope.binding_digest !== "string" || !FULL_SHA256.test(envelope.binding_digest) || typeof envelope.payload_base64 !== "string" || envelope.payload_base64.length === 0 || Buffer.from(envelope.payload_base64, "base64").toString("base64") !== envelope.payload_base64) throw invalid("envelope fields are invalid");
  const payloadBytes = Buffer.from(envelope.payload_base64, "base64");
  if (payloadBytes.length > DEPLOYMENT_BINDING_V4_PAYLOAD_MAX_BYTES) throw tooLarge("payload exceeds 8 MiB");
  let payloadValue: unknown;
  try { payloadValue = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(payloadBytes)); } catch (error) { throw invalid("payload must be valid UTF-8 JSON", error); }
  const created = createCanonicalBindingV4(payloadValue);
  if (created.payloadBytes.compare(payloadBytes) !== 0 || created.bindingId !== envelope.binding_id || created.bindingDigest !== envelope.binding_digest || created.envelopeBytes.compare(bytes) !== 0) throw invalid("envelope is not byte-exact or its identity does not match payload");
  return created;
}
