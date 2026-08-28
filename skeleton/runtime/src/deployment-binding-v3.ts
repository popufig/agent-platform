import * as crypto from "node:crypto";
import { constants as fsConstants } from "node:fs";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { TextDecoder, types as utilTypes } from "node:util";

export const DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES = 8 * 1024 * 1024;
export const DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES = 12 * 1024 * 1024;
export const DEPLOYMENT_BINDING_V3_MAX_MEMBERS = 10_000;
export const DEPLOYMENT_BINDING_V3_MAX_ASSETS_PER_MEMBER = 10_000;

const MAX_CANONICAL_JSON_DEPTH = 16;
const MAX_CANONICAL_JSON_NODES = 1_000_000;
// Every accepted asset object is longer than 128 canonical UTF-8 bytes. This
// conservative derived cap rejects object-input payloads that cannot possibly
// fit the normative 8 MiB payload before traversing their complete contents.
const MAX_TOTAL_ASSETS_BY_PAYLOAD_BYTES = Math.floor(DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES / 128);
const FULL_SHA256_RE = /^sha256:([a-f0-9]{64})$/;
const BARE_SHA256_RE = /^[a-f0-9]{64}$/;
const BINDING_ID_RE = /^bdg_([a-f0-9]{64})$/;
const FLEET_OWNER_RE = /^[a-f0-9]{32}$/;
const FLEET_KEY_RE = /^[a-z0-9][a-z0-9-]{0,15}$/;
const AGENT_ID_RE = /^agt_[A-Za-z0-9_-]{22}$/;
const SESSION_ID_RE = /^ses_[A-Za-z0-9_-]{22}$/;
const TOOL_VERSION_ID_RE = /^tmv_[A-Za-z0-9_-]{22}$/;
const SKILL_VERSION_ID_RE = /^skv_[A-Za-z0-9_-]{22}$/;
const TYPED_ARRAY_PROTOTYPE = Object.getPrototypeOf(Uint8Array.prototype) as object;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(TYPED_ARRAY_PROTOTYPE, "byteLength")?.get;
  if (getter === undefined) throw new Error("Uint8Array intrinsic byteLength getter is unavailable");
  return getter;
})();

export type FullSha256Digest = `sha256:${string}`;
export type DeploymentBindingV3Id = `bdg_${string}`;
export type DeploymentBindingV3AssetKind = "TOOL_MANIFEST" | "SKILL";

export type DeploymentBindingV3ErrorCode =
  | "INVALID_DEPLOYMENT_BINDING"
  | "DEPLOYMENT_BINDING_TOO_LARGE"
  | "INSECURE_DEPLOYMENT_BINDING_PATH"
  | "DEPLOYMENT_BINDING_FILE_MISSING"
  | "DEPLOYMENT_BINDING_FILE_CONFLICT";

export class DeploymentBindingV3Error extends Error {
  constructor(
    readonly code: DeploymentBindingV3ErrorCode,
    message: string,
    options: { readonly cause?: unknown } = {},
  ) {
    super(message, options);
    this.name = "DeploymentBindingV3Error";
  }
}

export interface DeploymentBindingV3Asset {
  readonly asset_digest: FullSha256Digest;
  readonly asset_kind: DeploymentBindingV3AssetKind;
  readonly asset_ordinal: number;
  readonly asset_version_id: string;
}

export interface DeploymentBindingV3ProductMember {
  readonly agent_id: string;
  readonly agent_key: string;
  readonly assets: readonly DeploymentBindingV3Asset[];
  readonly config_digest: FullSha256Digest;
  readonly config_version: number;
  readonly daemon_port: number;
  readonly org_id: string;
  readonly resolved_bundle_digest: FullSha256Digest;
  readonly session_id: string;
  readonly session_key: string;
  readonly slot_id: string;
  readonly slot_ordinal: number;
  readonly web_port: number;
}

export interface DeploymentBindingV3Payload {
  readonly configured_image_reference: string;
  readonly daemon_container_port: 9090;
  readonly document_version: 3;
  readonly fleet_owner: string;
  readonly full_image_identity: FullSha256Digest;
  readonly immutable_product_set_digest: FullSha256Digest;
  readonly product_members: readonly DeploymentBindingV3ProductMember[];
  readonly scope_id: string;
}

export interface DeploymentBindingV3Document {
  readonly documentVersion: 3;
  readonly payload: DeploymentBindingV3Payload;
  readonly bindingId: DeploymentBindingV3Id;
  readonly bindingDigest: FullSha256Digest;
  readonly payloadBytes: Buffer;
  readonly envelopeBytes: Buffer;
}

class VerifiedDeploymentBindingV3Document implements DeploymentBindingV3Document {
  readonly documentVersion = 3 as const;
  readonly payload: DeploymentBindingV3Payload;
  readonly bindingId: DeploymentBindingV3Id;
  readonly bindingDigest: FullSha256Digest;
  readonly #payloadBytes: Buffer;
  readonly #envelopeBytes: Buffer;

  constructor(input: {
    readonly payload: DeploymentBindingV3Payload;
    readonly payloadBytes: Uint8Array;
    readonly bindingId: DeploymentBindingV3Id;
    readonly bindingDigest: FullSha256Digest;
    readonly envelopeBytes: Uint8Array;
  }) {
    this.payload = input.payload;
    this.bindingId = input.bindingId;
    this.bindingDigest = input.bindingDigest;
    this.#payloadBytes = Buffer.from(input.payloadBytes);
    this.#envelopeBytes = Buffer.from(input.envelopeBytes);
    Object.freeze(this);
  }

  get payloadBytes(): Buffer {
    return Buffer.from(this.#payloadBytes);
  }

  get envelopeBytes(): Buffer {
    return Buffer.from(this.#envelopeBytes);
  }
}

function invalid(message: string, cause?: unknown): DeploymentBindingV3Error {
  return new DeploymentBindingV3Error("INVALID_DEPLOYMENT_BINDING", message, { cause });
}

function tooLarge(message: string): DeploymentBindingV3Error {
  return new DeploymentBindingV3Error("DEPLOYMENT_BINDING_TOO_LARGE", message);
}

function assertWellFormedUnicode(value: string, where: string): void {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw invalid(`${where} contains an unpaired UTF-16 surrogate`);
      }
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      throw invalid(`${where} contains an unpaired UTF-16 surrogate`);
    }
  }
}

function jsonDataProperty(record: object, key: string, where: string): unknown {
  const descriptor = Object.getOwnPropertyDescriptor(record, key);
  if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
    throw invalid(`${where}.${key} must be an enumerable JSON data property`);
  }
  return descriptor.value;
}

function plainDenseArray(
  value: unknown,
  where: string,
  limits: { readonly minimumLength: number; readonly maximumLength: number },
): unknown[] {
  if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    throw invalid(`${where} must be a plain dense JSON array`);
  }
  if (value.length < limits.minimumLength || value.length > limits.maximumLength) {
    throw invalid(`${where} must contain ${limits.minimumLength}..${limits.maximumLength} entries`);
  }
  const expectedKeys = new Set([
    "length",
    ...Array.from({ length: value.length }, (_, index) => String(index)),
  ]);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string" || !expectedKeys.has(key)) {
      throw invalid(`${where} must be a dense JSON array without extra properties`);
    }
  }
  for (let index = 0; index < value.length; index += 1) {
    jsonDataProperty(value, String(index), where);
  }
  return value;
}

function canonicalJson(value: unknown, where: string, maximumBytes?: number): Buffer {
  const active = new Set<object>();
  let nodes = 0;

  const encode = (current: unknown, path: string, depth: number): string => {
    nodes += 1;
    if (nodes > MAX_CANONICAL_JSON_NODES) throw tooLarge(`${where} contains too many JSON nodes`);
    if (depth > MAX_CANONICAL_JSON_DEPTH) throw invalid(`${path} exceeds the maximum JSON depth`);
    if (current === null) return "null";
    if (typeof current === "string") {
      assertWellFormedUnicode(current, path);
      return JSON.stringify(current);
    }
    if (typeof current === "boolean") return current ? "true" : "false";
    if (typeof current === "number") {
      if (!Number.isSafeInteger(current) || Object.is(current, -0)) {
        throw invalid(`${path} must be a safe non-negative-zero integer`);
      }
      return String(current);
    }
    if (typeof current !== "object") throw invalid(`${path} is not JSON data`);
    if (active.has(current)) throw invalid(`${path} contains a cycle`);

    active.add(current);
    try {
      if (Array.isArray(current)) {
        if (Object.getPrototypeOf(current) !== Array.prototype) {
          throw invalid(`${path} must be a plain dense JSON array`);
        }
        const expectedKeys = new Set([
          "length",
          ...Array.from({ length: current.length }, (_, index) => String(index)),
        ]);
        for (const key of Reflect.ownKeys(current)) {
          if (typeof key !== "string" || !expectedKeys.has(key)) {
            throw invalid(`${path} must be a dense JSON array without extra properties`);
          }
        }
        const values: string[] = [];
        for (let index = 0; index < current.length; index += 1) {
          values.push(encode(jsonDataProperty(current, String(index), path), `${path}[${index}]`, depth + 1));
        }
        return `[${values.join(",")}]`;
      }

      const prototype = Object.getPrototypeOf(current);
      if (prototype !== Object.prototype && prototype !== null) {
        throw invalid(`${path} must be a plain JSON object`);
      }
      const keys = Reflect.ownKeys(current);
      if (keys.some((key) => typeof key !== "string")) throw invalid(`${path} contains symbol keys`);
      const sorted = (keys as string[]).sort();
      const fields = sorted.map((key) => {
        const encoded = encode(jsonDataProperty(current, key, path), `${path}.${key}`, depth + 1);
        return `${JSON.stringify(key)}:${encoded}`;
      });
      return `{${fields.join(",")}}`;
    } finally {
      active.delete(current);
    }
  };

  const encoded = Buffer.from(encode(value, where, 0), "utf8");
  if (maximumBytes !== undefined && encoded.byteLength > maximumBytes) {
    throw tooLarge(`${where} exceeds ${maximumBytes} UTF-8 bytes`);
  }
  return encoded;
}

function plainRecord(value: unknown, expectedKeys: readonly string[], where: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw invalid(`${where} must be a plain JSON object`);
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw invalid(`${where} must be a plain JSON object`);
  }
  const actualKeys = Reflect.ownKeys(value);
  if (actualKeys.some((key) => typeof key !== "string")) throw invalid(`${where} contains symbol keys`);
  const actual = (actualKeys as string[]).sort();
  const expected = [...expectedKeys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw invalid(`${where} must contain exactly ${expected.join(", ")}`);
  }
  for (const key of expected) jsonDataProperty(value, key, where);
  return value as Record<string, unknown>;
}

function field(record: Record<string, unknown>, key: string, where: string): unknown {
  return jsonDataProperty(record, key, where);
}

function boundedString(
  value: unknown,
  where: string,
  options: { readonly minimumBytes?: number; readonly maximumBytes: number; readonly noNul?: boolean },
): string {
  if (typeof value !== "string") throw invalid(`${where} must be a string`);
  assertWellFormedUnicode(value, where);
  const byteLength = Buffer.byteLength(value, "utf8");
  if (byteLength < (options.minimumBytes ?? 0) || byteLength > options.maximumBytes) {
    throw invalid(`${where} must contain ${options.minimumBytes ?? 0}..${options.maximumBytes} UTF-8 bytes`);
  }
  if (options.noNul && value.includes("\0")) throw invalid(`${where} must not contain NUL`);
  return value;
}

function patternedString(value: unknown, pattern: RegExp, where: string): string {
  if (typeof value !== "string" || !pattern.test(value)) throw invalid(`${where} has an invalid format`);
  return value;
}

function integer(value: unknown, where: string, minimum: number, maximum: number): number {
  if (!Number.isSafeInteger(value) || typeof value !== "number" || Object.is(value, -0) || value < minimum || value > maximum) {
    throw invalid(`${where} must be an integer in ${minimum}..${maximum}`);
  }
  return value;
}

export function fullSha256DigestFromBare(value: unknown, where = "digest"): FullSha256Digest {
  if (typeof value !== "string" || !BARE_SHA256_RE.test(value)) {
    throw invalid(`${where} must be 64 lowercase hexadecimal characters`);
  }
  return `sha256:${value}`;
}

export function bareSha256DigestFromFull(value: unknown, where = "digest"): string {
  if (typeof value !== "string") throw invalid(`${where} must be exact sha256:<64 lowercase hex>`);
  const match = FULL_SHA256_RE.exec(value);
  if (!match) throw invalid(`${where} must be exact sha256:<64 lowercase hex>`);
  return match[1]!;
}

function fullDigest(value: unknown, where: string): FullSha256Digest {
  if (typeof value !== "string") throw invalid(`${where} must be exact sha256:<64 lowercase hex>`);
  bareSha256DigestFromFull(value, where);
  return value as FullSha256Digest;
}

function sha256Full(bytes: Uint8Array): FullSha256Digest {
  return fullSha256DigestFromBare(crypto.createHash("sha256").update(bytes).digest("hex"));
}

function canonicalBase64DecodedLength(value: string, where: string): number {
  if (value.length % 4 !== 0) {
    throw invalid(`${where} is not canonical padded RFC 4648 base64`);
  }
  let padding = 0;
  if (value.endsWith("==")) padding = 2;
  else if (value.endsWith("=")) padding = 1;
  const dataLength = value.length - padding;
  for (let index = 0; index < dataLength; index += 1) {
    const code = value.charCodeAt(index);
    const allowed =
      (code >= 0x41 && code <= 0x5a) ||
      (code >= 0x61 && code <= 0x7a) ||
      (code >= 0x30 && code <= 0x39) ||
      code === 0x2b ||
      code === 0x2f;
    if (!allowed) throw invalid(`${where} is not canonical padded RFC 4648 base64`);
  }
  for (let index = dataLength; index < value.length; index += 1) {
    if (value.charCodeAt(index) !== 0x3d) {
      throw invalid(`${where} is not canonical padded RFC 4648 base64`);
    }
  }
  return (value.length / 4) * 3 - padding;
}

interface DeploymentBindingV3ValidationBudget {
  totalAssets: number;
}

function validatedAssets(
  value: unknown,
  where: string,
  budget: DeploymentBindingV3ValidationBudget,
): readonly DeploymentBindingV3Asset[] {
  const array = plainDenseArray(value, where, {
    minimumLength: 0,
    maximumLength: DEPLOYMENT_BINDING_V3_MAX_ASSETS_PER_MEMBER,
  });
  budget.totalAssets += array.length;
  if (budget.totalAssets > MAX_TOTAL_ASSETS_BY_PAYLOAD_BYTES) {
    throw tooLarge("deploymentBindingV3Payload contains more assets than can fit in 8 MiB");
  }
  let toolOrdinal = 0;
  let skillOrdinal = 0;
  let sawSkill = false;
  const assets = array.map((entry, index): DeploymentBindingV3Asset => {
    const assetWhere = `${where}[${index}]`;
    const record = plainRecord(entry, [
      "asset_digest",
      "asset_kind",
      "asset_ordinal",
      "asset_version_id",
    ], assetWhere);
    const kind = field(record, "asset_kind", assetWhere);
    if (kind !== "TOOL_MANIFEST" && kind !== "SKILL") {
      throw invalid(`${assetWhere}.asset_kind must be TOOL_MANIFEST or SKILL`);
    }
    const expectedOrdinal = kind === "TOOL_MANIFEST" ? toolOrdinal : skillOrdinal;
    if (kind === "TOOL_MANIFEST" && sawSkill) {
      throw invalid(`${where} must place every TOOL_MANIFEST before every SKILL`);
    }
    const ordinal = integer(field(record, "asset_ordinal", assetWhere), `${assetWhere}.asset_ordinal`, 0, Number.MAX_SAFE_INTEGER);
    if (ordinal !== expectedOrdinal) {
      throw invalid(`${assetWhere}.asset_ordinal must equal declared ${kind} ordinal ${expectedOrdinal}`);
    }
    if (kind === "TOOL_MANIFEST") toolOrdinal += 1;
    else {
      sawSkill = true;
      skillOrdinal += 1;
    }
    const idPattern = kind === "TOOL_MANIFEST" ? TOOL_VERSION_ID_RE : SKILL_VERSION_ID_RE;
    return Object.freeze({
      asset_digest: fullDigest(field(record, "asset_digest", assetWhere), `${assetWhere}.asset_digest`),
      asset_kind: kind,
      asset_ordinal: ordinal,
      asset_version_id: patternedString(
        field(record, "asset_version_id", assetWhere),
        idPattern,
        `${assetWhere}.asset_version_id`,
      ),
    });
  });
  return Object.freeze(assets);
}

function validatedMembers(value: unknown): readonly DeploymentBindingV3ProductMember[] {
  const array = plainDenseArray(value, "deploymentBindingV3Payload.product_members", {
    minimumLength: 1,
    maximumLength: DEPLOYMENT_BINDING_V3_MAX_MEMBERS,
  });
  const budget: DeploymentBindingV3ValidationBudget = { totalAssets: 0 };
  const slotIds = new Set<string>();
  const sessionTuples = new Set<string>();
  const agentByKey = new Map<string, string>();
  const keyByAgent = new Map<string, string>();
  const sessionKeys = new Set<string>();
  const ports = new Set<number>();
  const agentConfigurations = new Map<string, string>();

  const members = array.map((entry, index): DeploymentBindingV3ProductMember => {
    const where = `deploymentBindingV3Payload.product_members[${index}]`;
    const record = plainRecord(entry, [
      "agent_id",
      "agent_key",
      "assets",
      "config_digest",
      "config_version",
      "daemon_port",
      "org_id",
      "resolved_bundle_digest",
      "session_id",
      "session_key",
      "slot_id",
      "slot_ordinal",
      "web_port",
    ], where);
    const slotOrdinal = integer(field(record, "slot_ordinal", where), `${where}.slot_ordinal`, 0, Number.MAX_SAFE_INTEGER);
    if (slotOrdinal !== index) throw invalid(`${where}.slot_ordinal must equal array index ${index}`);
    const slotId = patternedString(field(record, "slot_id", where), FLEET_KEY_RE, `${where}.slot_id`);
    if (slotIds.has(slotId)) throw invalid(`duplicate slot_id ${slotId}`);
    slotIds.add(slotId);
    const agentKey = patternedString(field(record, "agent_key", where), FLEET_KEY_RE, `${where}.agent_key`);
    const sessionKey = patternedString(field(record, "session_key", where), FLEET_KEY_RE, `${where}.session_key`);
    const agentId = patternedString(field(record, "agent_id", where), AGENT_ID_RE, `${where}.agent_id`);
    const sessionId = patternedString(field(record, "session_id", where), SESSION_ID_RE, `${where}.session_id`);
    const orgId = boundedString(field(record, "org_id", where), `${where}.org_id`, {
      minimumBytes: 1,
      maximumBytes: 1024,
      noNul: true,
    });
    const tuple = JSON.stringify([orgId, agentId, sessionId]);
    if (sessionTuples.has(tuple)) throw invalid(`${where} duplicates an org/Agent/Session tuple`);
    sessionTuples.add(tuple);
    const agentIdentity = JSON.stringify([orgId, agentId]);
    const priorAgentIdentity = agentByKey.get(agentKey);
    if (priorAgentIdentity !== undefined && priorAgentIdentity !== agentIdentity) {
      throw invalid(`agent_key ${agentKey} maps to more than one Agent`);
    }
    const priorAgentKey = keyByAgent.get(agentIdentity);
    if (priorAgentKey !== undefined && priorAgentKey !== agentKey) {
      throw invalid(`Agent ${orgId}/${agentId} maps to more than one agent_key`);
    }
    agentByKey.set(agentKey, agentIdentity);
    keyByAgent.set(agentIdentity, agentKey);
    const sessionKeyIdentity = JSON.stringify([orgId, agentId, sessionKey]);
    if (sessionKeys.has(sessionKeyIdentity)) {
      throw invalid(`session_key ${sessionKey} is duplicated within Agent ${orgId}/${agentId}`);
    }
    sessionKeys.add(sessionKeyIdentity);
    const daemonPort = integer(field(record, "daemon_port", where), `${where}.daemon_port`, 1024, 65_535);
    const webPort = integer(field(record, "web_port", where), `${where}.web_port`, 1024, 65_535);
    for (const port of [daemonPort, webPort]) {
      if (ports.has(port)) throw invalid(`host port ${port} is used more than once`);
      ports.add(port);
    }
    const assets = validatedAssets(field(record, "assets", where), `${where}.assets`, budget);
    const configVersion = integer(
      field(record, "config_version", where),
      `${where}.config_version`,
      1,
      Number.MAX_SAFE_INTEGER,
    );
    const configDigest = fullDigest(field(record, "config_digest", where), `${where}.config_digest`);
    const bundleDigest = fullDigest(
      field(record, "resolved_bundle_digest", where),
      `${where}.resolved_bundle_digest`,
    );
    const configurationIdentity = canonicalJson({
      assets,
      config_digest: configDigest,
      config_version: configVersion,
      resolved_bundle_digest: bundleDigest,
    }, `${where}.agentConfiguration`).toString("utf8");
    const priorConfiguration = agentConfigurations.get(agentIdentity);
    if (priorConfiguration !== undefined && priorConfiguration !== configurationIdentity) {
      throw invalid(`Agent ${orgId}/${agentId} members do not share one exact configuration and asset set`);
    }
    agentConfigurations.set(agentIdentity, configurationIdentity);
    return Object.freeze({
      agent_id: agentId,
      agent_key: agentKey,
      assets,
      config_digest: configDigest,
      config_version: configVersion,
      daemon_port: daemonPort,
      org_id: orgId,
      resolved_bundle_digest: bundleDigest,
      session_id: sessionId,
      session_key: sessionKey,
      slot_id: slotId,
      slot_ordinal: slotOrdinal,
      web_port: webPort,
    });
  });
  return Object.freeze(members);
}

function validatedPayload(value: unknown): DeploymentBindingV3Payload {
  const where = "deploymentBindingV3Payload";
  const record = plainRecord(value, [
    "configured_image_reference",
    "daemon_container_port",
    "document_version",
    "fleet_owner",
    "full_image_identity",
    "immutable_product_set_digest",
    "product_members",
    "scope_id",
  ], where);
  if (field(record, "document_version", where) !== 3) throw invalid(`${where}.document_version must equal 3`);
  if (field(record, "daemon_container_port", where) !== 9090) {
    throw invalid(`${where}.daemon_container_port must equal 9090`);
  }
  const fleetOwner = patternedString(field(record, "fleet_owner", where), FLEET_OWNER_RE, `${where}.fleet_owner`);
  const scopeId = patternedString(field(record, "scope_id", where), FLEET_OWNER_RE, `${where}.scope_id`);
  if (scopeId !== fleetOwner) throw invalid(`${where}.scope_id must equal fleet_owner`);
  const productMembers = validatedMembers(field(record, "product_members", where));
  const productSetDigest = sha256Full(canonicalJson(
    productMembers,
    `${where}.product_members`,
    DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES,
  ));
  const assertedProductSetDigest = fullDigest(
    field(record, "immutable_product_set_digest", where),
    `${where}.immutable_product_set_digest`,
  );
  if (assertedProductSetDigest !== productSetDigest) {
    throw invalid(`${where}.immutable_product_set_digest does not match exact product_members bytes`);
  }
  return Object.freeze({
    configured_image_reference: boundedString(
      field(record, "configured_image_reference", where),
      `${where}.configured_image_reference`,
      { minimumBytes: 1, maximumBytes: 1024, noNul: true },
    ),
    daemon_container_port: 9090,
    document_version: 3,
    fleet_owner: fleetOwner,
    full_image_identity: fullDigest(field(record, "full_image_identity", where), `${where}.full_image_identity`),
    immutable_product_set_digest: productSetDigest,
    product_members: productMembers,
    scope_id: scopeId,
  });
}

function documentFromPayload(payload: DeploymentBindingV3Payload): DeploymentBindingV3Document {
  const payloadBytes = canonicalJson(payload, "deploymentBindingV3Payload", DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES);
  const payloadHash = crypto.createHash("sha256").update(payloadBytes).digest("hex");
  const bindingId = `bdg_${payloadHash}` as DeploymentBindingV3Id;
  const bindingDigest = fullSha256DigestFromBare(payloadHash, "binding digest");
  const envelopeBytes = canonicalJson({
    binding_digest: bindingDigest,
    binding_id: bindingId,
    document_version: 3,
    payload_base64: payloadBytes.toString("base64"),
  }, "deploymentBindingV3Envelope", DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES);
  return new VerifiedDeploymentBindingV3Document({
    payload,
    payloadBytes,
    bindingId,
    bindingDigest,
    envelopeBytes,
  });
}

export function deploymentBindingV3ProductSetDigest(productMembers: unknown): FullSha256Digest {
  const members = validatedMembers(productMembers);
  return sha256Full(canonicalJson(
    members,
    "deploymentBindingV3Payload.product_members",
    DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES,
  ));
}

export function createDeploymentBindingV3(value: unknown): DeploymentBindingV3Document {
  return documentFromPayload(validatedPayload(value));
}

function parseJsonBytes(bytes: Buffer, maximumBytes: number, where: string): unknown {
  if (bytes.byteLength > maximumBytes) throw tooLarge(`${where} exceeds ${maximumBytes} bytes`);
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw invalid(`${where} must not contain a BOM`);
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
  } catch (error) {
    throw invalid(`${where} is not well-formed UTF-8`, error);
  }
  if (text.charCodeAt(0) === 0xfeff) throw invalid(`${where} must not contain a BOM`);
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw invalid(`${where} is not valid JSON`, error);
  }
}

export function parseDeploymentBindingV3Envelope(value: unknown): DeploymentBindingV3Document {
  const where = "deploymentBindingV3Envelope";
  if (
    typeof value !== "object" || value === null || utilTypes.isProxy(value) ||
    !utilTypes.isUint8Array(value) ||
    (Object.getPrototypeOf(value) !== Uint8Array.prototype && Object.getPrototypeOf(value) !== Buffer.prototype)
  ) {
    throw invalid(`${where} must be a Buffer or plain Uint8Array`);
  }
  let byteLength: number;
  try {
    byteLength = Reflect.apply(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
  } catch (error) {
    throw invalid(`${where} must have an intact Uint8Array backing store`, error);
  }
  if (byteLength > DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES) {
    throw tooLarge(`${where} exceeds ${DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES} bytes`);
  }
  const copiedBytes = new Uint8Array(byteLength);
  try {
    Uint8Array.prototype.set.call(copiedBytes, value);
  } catch (error) {
    throw invalid(`${where} could not be copied from its Uint8Array backing store`, error);
  }
  const envelopeBytes = Buffer.from(copiedBytes.buffer);
  const parsedEnvelope = plainRecord(parseJsonBytes(
    envelopeBytes,
    DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES,
    where,
  ), ["binding_digest", "binding_id", "document_version", "payload_base64"], where);
  if (field(parsedEnvelope, "document_version", where) !== 3) {
    throw invalid(`${where}.document_version must equal 3`);
  }
  const bindingId = patternedString(field(parsedEnvelope, "binding_id", where), BINDING_ID_RE, `${where}.binding_id`);
  const bindingDigest = fullDigest(field(parsedEnvelope, "binding_digest", where), `${where}.binding_digest`);
  const idHash = BINDING_ID_RE.exec(bindingId)![1]!;
  const digestHash = bareSha256DigestFromFull(bindingDigest, `${where}.binding_digest`);
  if (idHash !== digestHash) throw invalid(`${where} binding id and digest suffixes differ`);
  const payloadBase64 = field(parsedEnvelope, "payload_base64", where);
  if (typeof payloadBase64 !== "string") {
    throw invalid(`${where}.payload_base64 is not canonical padded RFC 4648 base64`);
  }
  const decodedLength = canonicalBase64DecodedLength(payloadBase64, `${where}.payload_base64`);
  if (decodedLength > DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES) {
    throw tooLarge(`deploymentBindingV3Payload exceeds ${DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES} bytes`);
  }
  const payloadBytes = Buffer.from(payloadBase64, "base64");
  if (payloadBytes.toString("base64") !== payloadBase64) {
    throw invalid(`${where}.payload_base64 is not canonical padded RFC 4648 base64`);
  }
  const payloadValue = parseJsonBytes(payloadBytes, DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES, "deploymentBindingV3Payload");
  const payload = validatedPayload(payloadValue);
  const canonicalPayload = canonicalJson(payload, "deploymentBindingV3Payload", DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES);
  if (!canonicalPayload.equals(payloadBytes)) throw invalid("deploymentBindingV3Payload bytes are not canonical");
  const document = documentFromPayload(payload);
  if (document.bindingId !== bindingId || document.bindingDigest !== bindingDigest) {
    throw invalid(`${where} identity does not match the exact payload bytes`);
  }
  if (!document.envelopeBytes.equals(envelopeBytes)) throw invalid(`${where} bytes are not canonical`);
  return document;
}

function canonicalNonRootAbsolute(path: string, where: string): string {
  if (typeof path !== "string" || path.length === 0 || path.includes("\0") || !nodePath.isAbsolute(path)) {
    throw new DeploymentBindingV3Error(
      "INSECURE_DEPLOYMENT_BINDING_PATH",
      `${where} must be an absolute non-root path`,
    );
  }
  const resolved = nodePath.resolve(path);
  if (resolved === nodePath.parse(resolved).root || resolved !== path) {
    throw new DeploymentBindingV3Error(
      "INSECURE_DEPLOYMENT_BINDING_PATH",
      `${where} must be canonical and non-root`,
    );
  }
  return resolved;
}

async function assertSecureDirectory(path: string, where: string): Promise<void> {
  let stat;
  try {
    stat = await fs.lstat(path);
  } catch (error) {
    throw new DeploymentBindingV3Error(
      "INSECURE_DEPLOYMENT_BINDING_PATH",
      `${where} is missing or inaccessible`,
      { cause: error },
    );
  }
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    throw new DeploymentBindingV3Error("INSECURE_DEPLOYMENT_BINDING_PATH", `${where} must be a real directory`);
  }
  if ((stat.mode & 0o7777) !== 0o700) {
    throw new DeploymentBindingV3Error("INSECURE_DEPLOYMENT_BINDING_PATH", `${where} must have mode 0700`);
  }
  if (typeof process.getuid === "function" && stat.uid !== process.getuid()) {
    throw new DeploymentBindingV3Error(
      "INSECURE_DEPLOYMENT_BINDING_PATH",
      `${where} must be owned by the current uid`,
    );
  }
  let real: string;
  try {
    real = await fs.realpath(path);
  } catch (error) {
    throw new DeploymentBindingV3Error(
      "INSECURE_DEPLOYMENT_BINDING_PATH",
      `${where} cannot be resolved without symbolic-link traversal`,
      { cause: error },
    );
  }
  if (real !== path) {
    throw new DeploymentBindingV3Error(
      "INSECURE_DEPLOYMENT_BINDING_PATH",
      `${where} must be canonical and contain no symbolic-link traversal`,
    );
  }
}

async function syncDirectory(path: string): Promise<void> {
  const handle = await fs.open(path, fsConstants.O_RDONLY | fsConstants.O_DIRECTORY | fsConstants.O_NOFOLLOW);
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
}

function bindingId(value: string): DeploymentBindingV3Id {
  if (!BINDING_ID_RE.test(value)) throw invalid("bindingId must be exact bdg_<64 lowercase hex>");
  return value as DeploymentBindingV3Id;
}

export function deploymentBindingV3FilePath(fleetRootValue: string, bindingIdValue: string): string {
  const fleetRoot = canonicalNonRootAbsolute(fleetRootValue, "fleetRoot");
  const id = bindingId(bindingIdValue);
  return nodePath.join(fleetRoot, "bindings", `${id}.v3.json`);
}

async function ensureBindingsDirectory(fleetRoot: string): Promise<string> {
  await assertSecureDirectory(fleetRoot, "fleetRoot");
  const directory = nodePath.join(fleetRoot, "bindings");
  let created = false;
  try {
    await fs.mkdir(directory, { mode: 0o700 });
    created = true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }
  if (created) {
    await fs.chmod(directory, 0o700);
    await syncDirectory(fleetRoot);
  }
  await assertSecureDirectory(directory, "bindings directory");
  return directory;
}

async function existingBindingsDirectory(fleetRoot: string): Promise<string> {
  await assertSecureDirectory(fleetRoot, "fleetRoot");
  const directory = nodePath.join(fleetRoot, "bindings");
  await assertSecureDirectory(directory, "bindings directory");
  return directory;
}

interface SecureBindingFileRead {
  readonly bytes: Buffer;
  readonly device: number;
  readonly inode: number;
}

async function readSecureBindingFile(path: string): Promise<SecureBindingFileRead> {
  let handle: fs.FileHandle | undefined;
  try {
    const namedBefore = await fs.lstat(path);
    if (!namedBefore.isFile() || namedBefore.isSymbolicLink()) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache must be a real regular file`,
      );
    }
    if ((namedBefore.mode & 0o7777) !== 0o600) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache must have mode 0600`,
      );
    }
    if (typeof process.getuid === "function" && namedBefore.uid !== process.getuid()) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache must be owned by the current uid`,
      );
    }
    if (namedBefore.size > DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES) {
      throw tooLarge(`${path}: binding cache exceeds ${DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES} bytes`);
    }
    handle = await fs.open(
      path,
      fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW | fsConstants.O_NONBLOCK,
    );
    const before = await handle.stat();
    if (!before.isFile() || before.isSymbolicLink()) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache must be a real regular file`,
      );
    }
    if ((before.mode & 0o7777) !== 0o600) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache must have mode 0600`,
      );
    }
    if (typeof process.getuid === "function" && before.uid !== process.getuid()) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache must be owned by the current uid`,
      );
    }
    if (before.size > DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES) {
      throw tooLarge(`${path}: binding cache exceeds ${DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES} bytes`);
    }
    if (
      namedBefore.dev !== before.dev || namedBefore.ino !== before.ino ||
      namedBefore.size !== before.size || namedBefore.mode !== before.mode ||
      namedBefore.uid !== before.uid || namedBefore.gid !== before.gid ||
      namedBefore.mtimeMs !== before.mtimeMs || namedBefore.ctimeMs !== before.ctimeMs
    ) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache changed before its secure file handle was opened`,
      );
    }
    const bytesWithSentinel = Buffer.allocUnsafe(before.size + 1);
    let bytesRead = 0;
    while (bytesRead < bytesWithSentinel.byteLength) {
      const result = await handle.read(
        bytesWithSentinel,
        bytesRead,
        bytesWithSentinel.byteLength - bytesRead,
        bytesRead,
      );
      if (result.bytesRead === 0) break;
      bytesRead += result.bytesRead;
    }
    if (bytesRead > DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES) {
      throw tooLarge(`${path}: binding cache exceeds ${DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES} bytes`);
    }
    const bytes = Buffer.from(bytesWithSentinel.subarray(0, bytesRead));
    const after = await handle.stat();
    if (
      bytesRead !== before.size || before.dev !== after.dev || before.ino !== after.ino ||
      before.size !== after.size || before.mode !== after.mode || before.uid !== after.uid ||
      before.gid !== after.gid || before.mtimeMs !== after.mtimeMs ||
      before.ctimeMs !== after.ctimeMs
    ) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache changed while it was being read`,
      );
    }
    const named = await fs.lstat(path);
    if (
      !named.isFile() || named.isSymbolicLink() || named.dev !== after.dev || named.ino !== after.ino ||
      named.size !== after.size || named.mode !== after.mode || named.uid !== after.uid ||
      named.gid !== after.gid || named.mtimeMs !== after.mtimeMs || named.ctimeMs !== after.ctimeMs
    ) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: binding cache pathname changed while it was being read`,
      );
    }
    return Object.freeze({ bytes, device: after.dev, inode: after.ino });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      throw new DeploymentBindingV3Error("DEPLOYMENT_BINDING_FILE_MISSING", `${path}: binding cache is missing`);
    }
    if (code === "ELOOP") {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${path}: symbolic links are forbidden`,
        { cause: error },
      );
    }
    if (error instanceof DeploymentBindingV3Error) throw error;
    throw new DeploymentBindingV3Error(
      "DEPLOYMENT_BINDING_FILE_CONFLICT",
      `${path}: binding cache could not be read through a verified regular-file handle`,
      { cause: error },
    );
  } finally {
    await handle?.close();
  }
}

export async function readDeploymentBindingV3File(
  fleetRootValue: string,
  bindingIdValue: string,
): Promise<DeploymentBindingV3Document> {
  const fleetRoot = canonicalNonRootAbsolute(fleetRootValue, "fleetRoot");
  const expectedId = bindingId(bindingIdValue);
  const directory = await existingBindingsDirectory(fleetRoot);
  const path = nodePath.join(directory, `${expectedId}.v3.json`);
  const file = await readSecureBindingFile(path);
  const document = parseDeploymentBindingV3Envelope(file.bytes);
  if (document.bindingId !== expectedId) {
    throw new DeploymentBindingV3Error(
      "DEPLOYMENT_BINDING_FILE_CONFLICT",
      `${path}: envelope identity does not match its deterministic filename`,
    );
  }
  return document;
}

export interface DeploymentBindingV3FileInstallResult {
  readonly path: string;
  readonly reused: boolean;
  readonly bindingId: DeploymentBindingV3Id;
  readonly bindingDigest: FullSha256Digest;
  readonly attribution: DeploymentBindingV3FileWriteAttribution;
}

export interface DeploymentBindingV3FileWriteAttribution {
  readonly servicePrincipalId: string;
  readonly traceId: string;
  readonly reason: string;
}

export function validateDeploymentBindingV3FileWriteAttribution(
  value: unknown,
): DeploymentBindingV3FileWriteAttribution {
  const where = "deploymentBindingV3FileWriteAttribution";
  const record = plainRecord(value, ["reason", "servicePrincipalId", "traceId"], where);
  return Object.freeze({
    servicePrincipalId: boundedString(
      field(record, "servicePrincipalId", where),
      `${where}.servicePrincipalId`,
      { minimumBytes: 1, maximumBytes: 1024, noNul: true },
    ),
    traceId: boundedString(field(record, "traceId", where), `${where}.traceId`, {
      minimumBytes: 1,
      maximumBytes: 1024,
      noNul: true,
    }),
    reason: boundedString(field(record, "reason", where), `${where}.reason`, {
      minimumBytes: 1,
      maximumBytes: 1024,
      noNul: true,
    }),
  });
}

async function assertExactExistingFile(
  path: string,
  expectedBytes: Buffer,
  expectedId: DeploymentBindingV3Id,
): Promise<void> {
  let lastConflict: DeploymentBindingV3Error | undefined;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    try {
      const existing = await readSecureBindingFile(path);
      if (!existing.bytes.equals(expectedBytes)) {
        throw new DeploymentBindingV3Error(
          "DEPLOYMENT_BINDING_FILE_CONFLICT",
          `${path}: immutable binding path contains different bytes`,
        );
      }
      const parsed = parseDeploymentBindingV3Envelope(existing.bytes);
      if (parsed.bindingId !== expectedId) {
        throw new DeploymentBindingV3Error(
          "DEPLOYMENT_BINDING_FILE_CONFLICT",
          `${path}: immutable binding path contains another identity`,
        );
      }
      return;
    } catch (error) {
      lastConflict = error instanceof DeploymentBindingV3Error &&
          error.code === "DEPLOYMENT_BINDING_FILE_CONFLICT"
        ? error
        : new DeploymentBindingV3Error(
          "DEPLOYMENT_BINDING_FILE_CONFLICT",
          `${path}: existing immutable binding file is invalid`,
          { cause: error },
        );
      if (attempt < 7) await new Promise<void>((resolve) => setImmediate(resolve));
    }
  }
  throw lastConflict ?? new DeploymentBindingV3Error(
    "DEPLOYMENT_BINDING_FILE_CONFLICT",
    `${path}: existing immutable binding file could not be verified`,
  );
}

export async function installDeploymentBindingV3File(
  fleetRootValue: string,
  document: DeploymentBindingV3Document,
  attributionValue: DeploymentBindingV3FileWriteAttribution,
): Promise<DeploymentBindingV3FileInstallResult> {
  const attribution = validateDeploymentBindingV3FileWriteAttribution(attributionValue);
  if (!(document instanceof VerifiedDeploymentBindingV3Document)) {
    throw invalid("document is not a verified v3 binding");
  }
  const verifiedDocument = parseDeploymentBindingV3Envelope(document.envelopeBytes);
  if (
    verifiedDocument.bindingId !== document.bindingId ||
    verifiedDocument.bindingDigest !== document.bindingDigest ||
    !verifiedDocument.payloadBytes.equals(document.payloadBytes)
  ) {
    throw invalid("document fields do not match its verified canonical envelope");
  }
  const fleetRoot = canonicalNonRootAbsolute(fleetRootValue, "fleetRoot");
  const directory = await ensureBindingsDirectory(fleetRoot);
  const destination = nodePath.join(directory, `${verifiedDocument.bindingId}.v3.json`);
  const temporary = nodePath.join(
    directory,
    `.binding-${verifiedDocument.bindingId}-${crypto.randomUUID()}.tmp`,
  );
  const expectedBytes = verifiedDocument.envelopeBytes;
  let handle: fs.FileHandle | undefined;
  let temporaryIdentity: { readonly device: number; readonly inode: number } | undefined;
  let installed = false;
  try {
    handle = await fs.open(
      temporary,
      fsConstants.O_CREAT | fsConstants.O_EXCL | fsConstants.O_WRONLY | fsConstants.O_NOFOLLOW,
      0o600,
    );
    const temporaryStat = await handle.stat();
    temporaryIdentity = { device: temporaryStat.dev, inode: temporaryStat.ino };
    await handle.writeFile(expectedBytes);
    await handle.sync();
    await handle.chmod(0o600);
    await handle.sync();
    try {
      await fs.link(temporary, destination);
      installed = true;
      const linked = await readSecureBindingFile(destination);
      if (
        linked.device !== temporaryIdentity.device ||
        linked.inode !== temporaryIdentity.inode ||
        !linked.bytes.equals(expectedBytes)
      ) {
        throw new DeploymentBindingV3Error(
          "DEPLOYMENT_BINDING_FILE_CONFLICT",
          `${destination}: no-replace install did not preserve the verified temporary inode`,
        );
      }
      await syncDirectory(directory);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      await assertExactExistingFile(destination, expectedBytes, verifiedDocument.bindingId);
    }
  } finally {
    try {
      const namedTemporary = await fs.lstat(temporary);
      if (
        temporaryIdentity !== undefined &&
        namedTemporary.dev === temporaryIdentity.device &&
        namedTemporary.ino === temporaryIdentity.inode
      ) {
        await fs.unlink(temporary);
        await syncDirectory(directory);
      } else if (temporaryIdentity !== undefined) {
        throw new DeploymentBindingV3Error(
          "DEPLOYMENT_BINDING_FILE_CONFLICT",
          `${temporary}: verified temporary pathname was replaced before cleanup`,
        );
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    } finally {
      await handle?.close();
    }
  }
  if (temporaryIdentity === undefined) {
    throw new DeploymentBindingV3Error(
      "DEPLOYMENT_BINDING_FILE_CONFLICT",
      `${temporary}: verified temporary identity is unavailable`,
    );
  }
  if (installed) {
    const finalFile = await readSecureBindingFile(destination);
    if (
      finalFile.device !== temporaryIdentity.device ||
      finalFile.inode !== temporaryIdentity.inode ||
      !finalFile.bytes.equals(expectedBytes)
    ) {
      throw new DeploymentBindingV3Error(
        "DEPLOYMENT_BINDING_FILE_CONFLICT",
        `${destination}: installed binding changed after durable temporary cleanup`,
      );
    }
  } else {
    await assertExactExistingFile(destination, expectedBytes, verifiedDocument.bindingId);
  }
  return Object.freeze({
    path: destination,
    reused: !installed,
    bindingId: verifiedDocument.bindingId,
    bindingDigest: verifiedDocument.bindingDigest,
    attribution,
  });
}
