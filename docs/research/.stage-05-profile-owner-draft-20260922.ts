import type { DatabaseSync } from "node:sqlite";
import * as crypto from "node:crypto";
import { isIP } from "node:net";
import { TextDecoder, types as utilTypes } from "node:util";

const IMAGE_NAME_MAX_BYTES = 255;
const DIGEST_PINNED_IMAGE_SUFFIX_BYTES = 8 + 64;
const CONFIGURED_IMAGE_REFERENCE_MAX_BYTES = IMAGE_NAME_MAX_BYTES + DIGEST_PINNED_IMAGE_SUFFIX_BYTES;
const CANONICAL_PROFILE_MAX_BYTES = 8 * 1_024;
const BARE_SHA256 = /^[a-f0-9]{64}$/;
const DIGEST_PINNED_IMAGE_SUFFIX = /@sha256:([a-f0-9]{64})/u;
const IPV4_SHAPED_HOSTNAME = /^\d+(?:\.\d+){3}$/;
const DNS_HOSTNAME_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const CANONICAL_PORT = /^[1-9][0-9]{0,4}$/;
const DISTRIBUTION_PATH_COMPONENT = /^[a-z0-9]+(?:(?:[._]|__|-+)[a-z0-9]+)*$/;
const TYPED_ARRAY_PROTOTYPE = Object.getPrototypeOf(Uint8Array.prototype) as object;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(TYPED_ARRAY_PROTOTYPE, "byteLength")?.get;
  if (getter === undefined) throw new Error("Uint8Array intrinsic byteLength getter is unavailable");
  return getter;
})();

const RESOURCE_LIMIT_KEYS = Object.freeze([
  "commandDurationMs",
  "cpuMillis",
  "memoryBytes",
  "outputBytesMax",
  "pidsMax",
  "turnDurationMs",
  "workspaceBytesMax",
  "workspaceFilesMax",
] as const);

const PROFILE_KEYS = Object.freeze([
  "adapter_kind",
  "base_image_digest",
  "configured_image_reference",
  "guest_contract",
  "network_policy",
  "resource_limits",
  "schema_version",
] as const);

const RESOURCE_LIMIT_JSON_KEYS = Object.freeze([
  "command_duration_ms",
  "cpu_millis",
  "memory_bytes",
  "output_bytes_max",
  "pids_max",
  "turn_duration_ms",
  "workspace_bytes_max",
  "workspace_files_max",
] as const);

const NETWORK_POLICY_KEYS = Object.freeze([
  "management_transport",
  "tenant_egress",
] as const);

const GUEST_CONTRACT_KEYS = Object.freeze([
  "guest_port",
  "isolated_required",
  "network_isolated_required",
  "openat2_resolve_required",
  "root",
  "tenant_exec_hardened_required",
] as const);

const RESOURCE_LIMITS_DOMAIN = "agent-platform/sandbox-resource-limits/v1";
const NETWORK_POLICY_DOMAIN = "agent-platform/sandbox-network-policy/v1";
const GUEST_CONTRACT_DOMAIN = "agent-platform/sandbox-guest-contract/v1";
const SANDBOX_PROFILE_DOMAIN = "agent-platform/sandbox-profile/v1";

const NETWORK_POLICY_OBJECT_BYTES = Buffer.from(
  '{"management_transport":"LOOPBACK_TCP","tenant_egress":"DENY_ALL"}',
  "utf8",
);
const GUEST_CONTRACT_OBJECT_BYTES = Buffer.from(
  '{"guest_port":9090,"isolated_required":true,"network_isolated_required":true,"openat2_resolve_required":true,"root":"/","tenant_exec_hardened_required":true}',
  "utf8",
);

export type BareSha256Digest = string & { readonly __bareSha256Digest: unique symbol };
export type SandboxProfileV1Id = `sbp_${string}`;

export interface SandboxResourceLimitsV1Seed {
  readonly commandDurationMs: number;
  readonly cpuMillis: number;
  readonly memoryBytes: number;
  readonly outputBytesMax: number;
  readonly pidsMax: number;
  readonly turnDurationMs: number;
  readonly workspaceBytesMax: number;
  readonly workspaceFilesMax: number;
}

export interface SandboxProfileV1Seed {
  readonly configuredImageReference: string;
  readonly resourceLimits: SandboxResourceLimitsV1Seed;
}

export interface SandboxNetworkPolicyV1 {
  readonly managementTransport: "LOOPBACK_TCP";
  readonly tenantEgress: "DENY_ALL";
}

export interface SandboxGuestContractV1 {
  readonly guestPort: 9090;
  readonly isolatedRequired: true;
  readonly networkIsolatedRequired: true;
  readonly openat2ResolveRequired: true;
  readonly root: "/";
  readonly tenantExecHardenedRequired: true;
}

export interface CanonicalSandboxProfileV1 {
  readonly schemaVersion: 1;
  readonly adapterKind: "DOCKER_PREVIEW";
  readonly configuredImageReference: string;
  readonly baseImageDigest: BareSha256Digest;
  readonly resourceLimits: SandboxResourceLimitsV1Seed;
  readonly networkPolicy: SandboxNetworkPolicyV1;
  readonly guestContract: SandboxGuestContractV1;
  readonly resourceLimitsDigest: BareSha256Digest;
  readonly networkPolicyDigest: BareSha256Digest;
  readonly guestContractDigest: BareSha256Digest;
  readonly sandboxProfileDigest: BareSha256Digest;
  readonly sandboxProfileId: SandboxProfileV1Id;
  readonly resourceLimitsObjectBytes: Buffer;
  readonly networkPolicyObjectBytes: Buffer;
  readonly guestContractObjectBytes: Buffer;
  readonly canonicalProfileBytes: Buffer;
}

export class SandboxProfileV1ValidationError extends Error {
  constructor(
    readonly path: string,
    message: string,
    options: { readonly cause?: unknown } = {},
  ) {
    super(`${path}: ${message}`, options);
    this.name = "SandboxProfileV1ValidationError";
  }
}

class VerifiedCanonicalSandboxProfileV1 implements CanonicalSandboxProfileV1 {
  readonly schemaVersion = 1 as const;
  readonly adapterKind = "DOCKER_PREVIEW" as const;
  readonly configuredImageReference: string;
  readonly baseImageDigest: BareSha256Digest;
  readonly resourceLimits: SandboxResourceLimitsV1Seed;
  readonly networkPolicy: SandboxNetworkPolicyV1;
  readonly guestContract: SandboxGuestContractV1;
  readonly resourceLimitsDigest: BareSha256Digest;
  readonly networkPolicyDigest: BareSha256Digest;
  readonly guestContractDigest: BareSha256Digest;
  readonly sandboxProfileDigest: BareSha256Digest;
  readonly sandboxProfileId: SandboxProfileV1Id;
  readonly #resourceLimitsObjectBytes: Buffer;
  readonly #networkPolicyObjectBytes: Buffer;
  readonly #guestContractObjectBytes: Buffer;
  readonly #canonicalProfileBytes: Buffer;

  constructor(input: {
    readonly configuredImageReference: string;
    readonly baseImageDigest: BareSha256Digest;
    readonly resourceLimits: SandboxResourceLimitsV1Seed;
    readonly networkPolicy: SandboxNetworkPolicyV1;
    readonly guestContract: SandboxGuestContractV1;
    readonly resourceLimitsDigest: BareSha256Digest;
    readonly networkPolicyDigest: BareSha256Digest;
    readonly guestContractDigest: BareSha256Digest;
    readonly sandboxProfileDigest: BareSha256Digest;
    readonly resourceLimitsObjectBytes: Uint8Array;
    readonly canonicalProfileBytes: Uint8Array;
  }) {
    this.configuredImageReference = input.configuredImageReference;
    this.baseImageDigest = input.baseImageDigest;
    this.resourceLimits = input.resourceLimits;
    this.networkPolicy = input.networkPolicy;
    this.guestContract = input.guestContract;
    this.resourceLimitsDigest = input.resourceLimitsDigest;
    this.networkPolicyDigest = input.networkPolicyDigest;
    this.guestContractDigest = input.guestContractDigest;
    this.sandboxProfileDigest = input.sandboxProfileDigest;
    this.sandboxProfileId = `sbp_${input.sandboxProfileDigest}`;
    this.#resourceLimitsObjectBytes = Buffer.from(input.resourceLimitsObjectBytes);
    this.#networkPolicyObjectBytes = Buffer.from(NETWORK_POLICY_OBJECT_BYTES);
    this.#guestContractObjectBytes = Buffer.from(GUEST_CONTRACT_OBJECT_BYTES);
    this.#canonicalProfileBytes = Buffer.from(input.canonicalProfileBytes);
    Object.freeze(this);
  }

  get resourceLimitsObjectBytes(): Buffer {
    return Buffer.from(this.#resourceLimitsObjectBytes);
  }

  get networkPolicyObjectBytes(): Buffer {
    return Buffer.from(this.#networkPolicyObjectBytes);
  }

  get guestContractObjectBytes(): Buffer {
    return Buffer.from(this.#guestContractObjectBytes);
  }

  get canonicalProfileBytes(): Buffer {
    return Buffer.from(this.#canonicalProfileBytes);
  }
}

function invalid(path: string, message: string, cause?: unknown): SandboxProfileV1ValidationError {
  return new SandboxProfileV1ValidationError(path, message, { cause });
}

function assertWellFormedUnicode(value: string, path: string): void {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw invalid(path, "must not contain an unpaired UTF-16 surrogate");
      }
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      throw invalid(path, "must not contain an unpaired UTF-16 surrogate");
    }
  }
}

function exactRecord(
  value: unknown,
  expectedKeys: readonly string[],
  path: string,
): Readonly<Record<string, unknown>> {
  if (
    value === null || typeof value !== "object" || Array.isArray(value) || utilTypes.isProxy(value)
  ) {
    throw invalid(path, "must be a plain JSON object");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw invalid(path, "must be a plain JSON object");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.some((key) => typeof key !== "string")) {
    throw invalid(path, "must not contain symbol keys");
  }
  const actual = (keys as string[]).sort();
  const expected = [...expectedKeys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw invalid(path, `must contain exactly ${expected.join(", ")}`);
  }

  const record: Record<string, unknown> = Object.create(null);
  for (const key of expectedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw invalid(`${path}.${key}`, "must be an enumerable JSON data property");
    }
    record[key] = descriptor.value;
  }
  return Object.freeze(record);
}

function field(record: Readonly<Record<string, unknown>>, key: string): unknown {
  return record[key];
}

function positiveSafeInteger(value: unknown, path: string): number {
  if (
    typeof value !== "number" || !Number.isSafeInteger(value) || Object.is(value, -0) || value <= 0
  ) {
    throw invalid(path, "must be a positive JSON safe integer");
  }
  return value;
}

function validatedResourceLimits(
  value: unknown,
  path: string,
  keys: typeof RESOURCE_LIMIT_KEYS | typeof RESOURCE_LIMIT_JSON_KEYS,
): SandboxResourceLimitsV1Seed {
  const record = exactRecord(value, keys, path);
  return Object.freeze({
    commandDurationMs: positiveSafeInteger(field(record, keys[0]), `${path}.${keys[0]}`),
    cpuMillis: positiveSafeInteger(field(record, keys[1]), `${path}.${keys[1]}`),
    memoryBytes: positiveSafeInteger(field(record, keys[2]), `${path}.${keys[2]}`),
    outputBytesMax: positiveSafeInteger(field(record, keys[3]), `${path}.${keys[3]}`),
    pidsMax: positiveSafeInteger(field(record, keys[4]), `${path}.${keys[4]}`),
    turnDurationMs: positiveSafeInteger(field(record, keys[5]), `${path}.${keys[5]}`),
    workspaceBytesMax: positiveSafeInteger(field(record, keys[6]), `${path}.${keys[6]}`),
    workspaceFilesMax: positiveSafeInteger(field(record, keys[7]), `${path}.${keys[7]}`),
  });
}

function validatedConfiguredImageReference(value: unknown, path: string): {
  readonly configuredImageReference: string;
  readonly baseImageDigest: BareSha256Digest;
} {
  if (typeof value !== "string") throw invalid(path, "must be a string");
  assertWellFormedUnicode(value, path);
  const byteLength = Buffer.byteLength(value, "utf8");
  if (byteLength < 1 || byteLength > CONFIGURED_IMAGE_REFERENCE_MAX_BYTES || value.includes("\0")) {
    throw invalid(
      path,
      `must contain 1..${CONFIGURED_IMAGE_REFERENCE_MAX_BYTES} UTF-8 bytes without NUL`,
    );
  }
  const match = DIGEST_PINNED_IMAGE_SUFFIX.exec(value);
  if (!match || match.index === 0 || match.index + match[0].length !== value.length) {
    throw invalid(path, "must end exactly in @sha256:<64 lowercase hex>");
  }
  const imageName = value.slice(0, match.index);
  if (!/^[\x21-\x7e]+$/.test(imageName)) {
    throw invalid(path, "image name must contain only visible ASCII bytes");
  }
  if (imageName.length > IMAGE_NAME_MAX_BYTES) {
    throw invalid(path, `image name must contain at most ${IMAGE_NAME_MAX_BYTES} ASCII bytes`);
  }
  if (imageName.includes("@")) {
    throw invalid(path, "image name must not contain a second digest selector");
  }

  const firstSlash = imageName.indexOf("/");
  if (firstSlash <= 0 || firstSlash === imageName.length - 1) {
    throw invalid(path, "image name must contain an explicit registry and repository");
  }
  const registry = imageName.slice(0, firstSlash);
  const repository = imageName.slice(firstSlash + 1);

  const firstColon = registry.indexOf(":");
  const lastColon = registry.lastIndexOf(":");
  if (firstColon !== lastColon) {
    throw invalid(path, "registry must be a DNS hostname, not an IPv6 literal");
  }
  const hostname = firstColon === -1 ? registry : registry.slice(0, firstColon);
  const port = firstColon === -1 ? undefined : registry.slice(firstColon + 1);
  if (port !== undefined) {
    if (!CANONICAL_PORT.test(port) || Number(port) > 65_535) {
      throw invalid(path, "registry port must be canonical decimal 1..65535 without a leading zero");
    }
  }
  if (hostname.length < 1 || hostname.length > 253) {
    throw invalid(path, "registry hostname must contain 1..253 ASCII bytes");
  }
  if (isIP(hostname) !== 0 || IPV4_SHAPED_HOSTNAME.test(hostname)) {
    throw invalid(path, "registry hostname must not be a raw IP literal");
  }
  const hostnameLabels = hostname.split(".");
  if (hostnameLabels.some((label) => !DNS_HOSTNAME_LABEL.test(label))) {
    throw invalid(path, "registry must contain lowercase DNS hostname labels of 1..63 bytes");
  }
  if (hostnameLabels.length === 1 && port === undefined) {
    throw invalid(path, "a single-label registry hostname requires an explicit port");
  }

  const repositoryComponents = repository.split("/");
  if (repositoryComponents.some((component) => !DISTRIBUTION_PATH_COMPONENT.test(component))) {
    throw invalid(path, "repository must contain only lowercase Docker Distribution path components");
  }
  return Object.freeze({
    configuredImageReference: value,
    baseImageDigest: match[1] as BareSha256Digest,
  });
}

function canonicalResourceLimitsBytes(limits: SandboxResourceLimitsV1Seed): Buffer {
  return Buffer.from(
    `{"command_duration_ms":${limits.commandDurationMs},"cpu_millis":${limits.cpuMillis},` +
      `"memory_bytes":${limits.memoryBytes},"output_bytes_max":${limits.outputBytesMax},` +
      `"pids_max":${limits.pidsMax},"turn_duration_ms":${limits.turnDurationMs},` +
      `"workspace_bytes_max":${limits.workspaceBytesMax},"workspace_files_max":${limits.workspaceFilesMax}}`,
    "utf8",
  );
}

function domainSeparatedSha256(domain: string, objectBytes: Uint8Array): BareSha256Digest {
  return crypto
    .createHash("sha256")
    .update(Buffer.from(domain, "ascii"))
    .update(Buffer.from([0]))
    .update(objectBytes)
    .digest("hex") as BareSha256Digest;
}

function buildCanonicalProfile(
  configuredImageReference: string,
  baseImageDigest: BareSha256Digest,
  resourceLimits: SandboxResourceLimitsV1Seed,
): CanonicalSandboxProfileV1 {
  const resourceLimitsObjectBytes = canonicalResourceLimitsBytes(resourceLimits);
  const canonicalProfileBytes = Buffer.concat([
    Buffer.from(
      `{"adapter_kind":"DOCKER_PREVIEW","base_image_digest":"${baseImageDigest}",` +
        `"configured_image_reference":"${configuredImageReference}","guest_contract":`,
      "utf8",
    ),
    GUEST_CONTRACT_OBJECT_BYTES,
    Buffer.from(',"network_policy":', "utf8"),
    NETWORK_POLICY_OBJECT_BYTES,
    Buffer.from(',"resource_limits":', "utf8"),
    resourceLimitsObjectBytes,
    Buffer.from(',"schema_version":1}', "utf8"),
  ]);
  if (canonicalProfileBytes.byteLength > CANONICAL_PROFILE_MAX_BYTES) {
    throw invalid("sandboxProfile", `canonical form exceeds ${CANONICAL_PROFILE_MAX_BYTES} bytes`);
  }

  const resourceLimitsDigest = domainSeparatedSha256(RESOURCE_LIMITS_DOMAIN, resourceLimitsObjectBytes);
  const networkPolicyDigest = domainSeparatedSha256(NETWORK_POLICY_DOMAIN, NETWORK_POLICY_OBJECT_BYTES);
  const guestContractDigest = domainSeparatedSha256(GUEST_CONTRACT_DOMAIN, GUEST_CONTRACT_OBJECT_BYTES);
  const sandboxProfileDigest = domainSeparatedSha256(SANDBOX_PROFILE_DOMAIN, canonicalProfileBytes);
  return new VerifiedCanonicalSandboxProfileV1({
    configuredImageReference,
    baseImageDigest,
    resourceLimits,
    networkPolicy: Object.freeze({
      managementTransport: "LOOPBACK_TCP",
      tenantEgress: "DENY_ALL",
    }),
    guestContract: Object.freeze({
      guestPort: 9090,
      isolatedRequired: true,
      networkIsolatedRequired: true,
      openat2ResolveRequired: true,
      root: "/",
      tenantExecHardenedRequired: true,
    }),
    resourceLimitsDigest,
    networkPolicyDigest,
    guestContractDigest,
    sandboxProfileDigest,
    resourceLimitsObjectBytes,
    canonicalProfileBytes,
  });
}

/**
 * Validate the semantic deployment seed and derive the complete immutable v1
 * profile. Adapter, network, guest, identity, and digest values are never
 * accepted from the caller.
 */
export function createCanonicalFinalV12SandboxProfile(seed: unknown): CanonicalSandboxProfileV1 {
  const root = exactRecord(seed, ["configuredImageReference", "resourceLimits"], "sandboxProfileSeed");
  const image = validatedConfiguredImageReference(
    field(root, "configuredImageReference"),
    "sandboxProfileSeed.configuredImageReference",
  );
  const resourceLimits = validatedResourceLimits(
    field(root, "resourceLimits"),
    "sandboxProfileSeed.resourceLimits",
    RESOURCE_LIMIT_KEYS,
  );
  return buildCanonicalProfile(image.configuredImageReference, image.baseImageDigest, resourceLimits);
}

function copiedCanonicalBytes(value: unknown): Buffer {
  const path = "canonicalFinalV12SandboxProfileBytes";
  if (
    value === null || typeof value !== "object" || utilTypes.isProxy(value) ||
    !utilTypes.isUint8Array(value) ||
    (Object.getPrototypeOf(value) !== Uint8Array.prototype &&
      Object.getPrototypeOf(value) !== Buffer.prototype)
  ) {
    throw invalid(path, "must be a Buffer or plain Uint8Array");
  }
  let byteLength: number;
  try {
    byteLength = Reflect.apply(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
  } catch (error) {
    throw invalid(path, "must have an intact Uint8Array backing store", error);
  }
  if (byteLength < 1 || byteLength > CANONICAL_PROFILE_MAX_BYTES) {
    throw invalid(path, `must contain 1..${CANONICAL_PROFILE_MAX_BYTES} bytes`);
  }
  const copy = new Uint8Array(byteLength);
  try {
    Uint8Array.prototype.set.call(copy, value);
  } catch (error) {
    throw invalid(path, "could not be copied from its Uint8Array backing store", error);
  }
  return Buffer.from(copy.buffer);
}

function parsedJson(bytes: Buffer): unknown {
  const path = "canonicalFinalV12SandboxProfileBytes";
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw invalid(path, "must not contain a UTF-8 BOM");
  }
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
  } catch (error) {
    throw invalid(path, "must be well-formed UTF-8", error);
  }
  if (text.charCodeAt(0) === 0xfeff) throw invalid(path, "must not contain a Unicode BOM");
  try {
    return JSON.parse(text) as unknown;
  } catch (error) {
    throw invalid(path, "must contain valid JSON", error);
  }
}

function assertExactFixedProfileFields(root: Readonly<Record<string, unknown>>): void {
  if (field(root, "adapter_kind") !== "DOCKER_PREVIEW") {
    throw invalid("sandboxProfile.adapter_kind", 'must equal "DOCKER_PREVIEW"');
  }
  if (field(root, "schema_version") !== 1) {
    throw invalid("sandboxProfile.schema_version", "must equal 1");
  }

  const network = exactRecord(field(root, "network_policy"), NETWORK_POLICY_KEYS, "sandboxProfile.network_policy");
  if (field(network, "management_transport") !== "LOOPBACK_TCP") {
    throw invalid("sandboxProfile.network_policy.management_transport", 'must equal "LOOPBACK_TCP"');
  }
  if (field(network, "tenant_egress") !== "DENY_ALL") {
    throw invalid("sandboxProfile.network_policy.tenant_egress", 'must equal "DENY_ALL"');
  }

  const guest = exactRecord(field(root, "guest_contract"), GUEST_CONTRACT_KEYS, "sandboxProfile.guest_contract");
  const expectedGuestValues: readonly unknown[] = [9090, true, true, true, "/", true];
  for (let index = 0; index < GUEST_CONTRACT_KEYS.length; index += 1) {
    const key = GUEST_CONTRACT_KEYS[index]!;
    if (field(guest, key) !== expectedGuestValues[index]) {
      throw invalid(`sandboxProfile.guest_contract.${key}`, "has the wrong fixed v1 value");
    }
  }
}

/**
 * Re-validate retained canonical profile bytes. Parsing is not acceptance:
 * the semantic values are re-derived and the original bytes must match the
 * exact canonical encoding byte for byte.
 */
export function parseCanonicalFinalV12SandboxProfile(value: unknown): CanonicalSandboxProfileV1 {
  const bytes = copiedCanonicalBytes(value);
  const root = exactRecord(parsedJson(bytes), PROFILE_KEYS, "sandboxProfile");
  assertExactFixedProfileFields(root);
  const image = validatedConfiguredImageReference(
    field(root, "configured_image_reference"),
    "sandboxProfile.configured_image_reference",
  );
  const assertedBaseImageDigest = field(root, "base_image_digest");
  if (typeof assertedBaseImageDigest !== "string" || !BARE_SHA256.test(assertedBaseImageDigest)) {
    throw invalid("sandboxProfile.base_image_digest", "must be 64 lowercase hexadecimal characters");
  }
  if (assertedBaseImageDigest !== image.baseImageDigest) {
    throw invalid("sandboxProfile.base_image_digest", "must equal the configured image reference digest");
  }
  const limits = validatedResourceLimits(
    field(root, "resource_limits"),
    "sandboxProfile.resource_limits",
    RESOURCE_LIMIT_JSON_KEYS,
  );
  const profile = buildCanonicalProfile(image.configuredImageReference, image.baseImageDigest, limits);
  if (!profile.canonicalProfileBytes.equals(bytes)) {
    throw invalid("canonicalFinalV12SandboxProfileBytes", "must use the exact canonical v1 encoding");
  }
  return profile;
}

export type CanonicalFinalV12SandboxProfile = CanonicalSandboxProfileV1;

export const PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL = `CREATE TABLE platform_sandbox_profiles (
  sandbox_profile_id TEXT COLLATE BINARY PRIMARY KEY CHECK (typeof(sandbox_profile_id) = 'text' AND length(CAST(sandbox_profile_id AS BLOB)) = 68 AND instr(sandbox_profile_id, char(0)) = 0 AND substr(sandbox_profile_id, 1, 4) = 'sbp_' AND substr(sandbox_profile_id, 5) NOT GLOB '*[^0-9a-f]*'),
  sandbox_profile_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(sandbox_profile_digest) = 'text' AND length(CAST(sandbox_profile_digest AS BLOB)) = 64 AND instr(sandbox_profile_digest, char(0)) = 0 AND sandbox_profile_digest NOT GLOB '*[^0-9a-f]*'),
  adapter_kind TEXT COLLATE BINARY NOT NULL CHECK (adapter_kind = 'DOCKER_PREVIEW'),
  configured_image_reference TEXT COLLATE BINARY NOT NULL CHECK (typeof(configured_image_reference) = 'text' AND length(CAST(configured_image_reference AS BLOB)) BETWEEN 1 AND 327 AND instr(configured_image_reference, char(0)) = 0),
  base_image_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(base_image_digest) = 'text' AND length(CAST(base_image_digest AS BLOB)) = 64 AND instr(base_image_digest, char(0)) = 0 AND base_image_digest NOT GLOB '*[^0-9a-f]*'),
  resource_limits_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(resource_limits_digest) = 'text' AND length(CAST(resource_limits_digest AS BLOB)) = 64 AND instr(resource_limits_digest, char(0)) = 0 AND resource_limits_digest NOT GLOB '*[^0-9a-f]*'),
  network_policy_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(network_policy_digest) = 'text' AND length(CAST(network_policy_digest AS BLOB)) = 64 AND instr(network_policy_digest, char(0)) = 0 AND network_policy_digest NOT GLOB '*[^0-9a-f]*'),
  guest_contract_digest TEXT COLLATE BINARY NOT NULL CHECK (typeof(guest_contract_digest) = 'text' AND length(CAST(guest_contract_digest AS BLOB)) = 64 AND instr(guest_contract_digest, char(0)) = 0 AND guest_contract_digest NOT GLOB '*[^0-9a-f]*'),
  canonical_profile_bytes BLOB NOT NULL CHECK (typeof(canonical_profile_bytes) = 'blob' AND length(canonical_profile_bytes) BETWEEN 1 AND 8192),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_by_service_principal_id) = 'text' AND length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_by_service_principal_id, char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_trace_id) = 'text' AND length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_trace_id, char(0)) = 0),
  created_reason TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_reason) = 'text' AND length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_reason, char(0)) = 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  UNIQUE (sandbox_profile_id, sandbox_profile_digest),
  UNIQUE (sandbox_profile_id, sandbox_profile_digest, base_image_digest),
  CHECK (sandbox_profile_id = 'sbp_' || sandbox_profile_digest),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT`;

export const PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS = Object.freeze([
  `CREATE TRIGGER platform_sandbox_profile_singleton_birth BEFORE INSERT ON platform_sandbox_profiles WHEN EXISTS (SELECT 1 FROM platform_sandbox_profiles) OR EXISTS (SELECT 1 FROM platform_authority_state WHERE singleton = 1) BEGIN SELECT RAISE(ABORT, 'sandbox profile singleton already exists'); END`,
  `CREATE TRIGGER platform_sandbox_profile_immutable BEFORE UPDATE ON platform_sandbox_profiles BEGIN SELECT RAISE(ABORT, 'sandbox profile is immutable'); END`,
  `CREATE TRIGGER platform_sandbox_profile_retained BEFORE DELETE ON platform_sandbox_profiles BEGIN SELECT RAISE(ABORT, 'sandbox profile is retained'); END`,
] as const);

export function installCanonicalFinalV12SandboxProfileSchema(database: DatabaseSync): void {
  database.exec(PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL);
  for (const trigger of PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS) database.exec(trigger);
}

// Closed owner-local native statement/projection; no supplied SQL or parent rescan.
const PROFILE_ALL_SQL_CANDIDATE="SELECT\n  typeof(sandbox_profile_id) AS sandbox_profile_id_storage,\n  CAST(sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(sandbox_profile_digest) AS sandbox_profile_digest_storage,\n  CAST(sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(adapter_kind) AS adapter_kind_storage,\n  CAST(adapter_kind AS BLOB) AS adapter_kind_value,\n  typeof(configured_image_reference) AS configured_image_reference_storage,\n  CAST(configured_image_reference AS BLOB) AS configured_image_reference_value,\n  typeof(base_image_digest) AS base_image_digest_storage,\n  CAST(base_image_digest AS BLOB) AS base_image_digest_value,\n  typeof(resource_limits_digest) AS resource_limits_digest_storage,\n  CAST(resource_limits_digest AS BLOB) AS resource_limits_digest_value,\n  typeof(network_policy_digest) AS network_policy_digest_storage,\n  CAST(network_policy_digest AS BLOB) AS network_policy_digest_value,\n  typeof(guest_contract_digest) AS guest_contract_digest_storage,\n  CAST(guest_contract_digest AS BLOB) AS guest_contract_digest_value,\n  typeof(canonical_profile_bytes) AS canonical_profile_bytes_storage,\n  CAST(canonical_profile_bytes AS BLOB) AS canonical_profile_bytes_value,\n  typeof(created_by_service_principal_id) AS created_by_service_principal_id_storage,\n  CAST(created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value,\n  typeof(created_trace_id) AS created_trace_id_storage,\n  CAST(created_trace_id AS BLOB) AS created_trace_id_value,\n  typeof(created_reason) AS created_reason_storage,\n  CAST(created_reason AS BLOB) AS created_reason_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value\nFROM main.platform_sandbox_profiles";
const PROFILE_PROJECTION_KEYS_CANDIDATE=Object.freeze([
  "sandbox_profile_id_storage",
  "sandbox_profile_id_value",
  "sandbox_profile_digest_storage",
  "sandbox_profile_digest_value",
  "adapter_kind_storage",
  "adapter_kind_value",
  "configured_image_reference_storage",
  "configured_image_reference_value",
  "base_image_digest_storage",
  "base_image_digest_value",
  "resource_limits_digest_storage",
  "resource_limits_digest_value",
  "network_policy_digest_storage",
  "network_policy_digest_value",
  "guest_contract_digest_storage",
  "guest_contract_digest_value",
  "canonical_profile_bytes_storage",
  "canonical_profile_bytes_value",
  "created_by_service_principal_id_storage",
  "created_by_service_principal_id_value",
  "created_trace_id_storage",
  "created_trace_id_value",
  "created_reason_storage",
  "created_reason_value",
  "created_at_ms_storage",
  "created_at_ms_value"
]);

// Completed P_PROFILE generation. The preceding structural and PS gates prove
// exact schema/FK integrity and the sole service parent in this same snapshot.
// This owner proves the profile row and its canonical duplicated content, not
// A's active selector, B1's route snapshots or an ACTIVE operation verdict.
import { createRequire } from 'node:module';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import { assertRegistryJointDatabaseSessionLifetimePairActiveV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type { RegistryJointDatabaseSessionLifetimeV12,RegistryJointDatabaseSessionLifetimeAcceptorV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
const ProfileBetterCandidate=createRequire(import.meta.url)('../../skeleton/runtime/node_modules/better-sqlite3') as typeof BetterSqlite;
const profilePrepareCandidate=ProfileBetterCandidate.prototype.prepare;
const profileArrayPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const profileBufferGetter=Object.getOwnPropertyDescriptor(profileArrayPrototype,'buffer')!.get!;
const profileOffsetGetter=Object.getOwnPropertyDescriptor(profileArrayPrototype,'byteOffset')!.get!;
const profileLengthGetter=Object.getOwnPropertyDescriptor(profileArrayPrototype,'byteLength')!.get!;
const profileResizableGetter=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')!.get!;
const profileDecoderCandidate=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
class ProfileStoredCorruptionCandidate extends Error {
  constructor(){super('candidate stored sandbox profile corruption');}
}
function profileCorruptCandidate():never{throw new ProfileStoredCorruptionCandidate();}
function profileNativeBytesCandidate(value:unknown,maximum:number):Uint8Array {
  if(typeof value!=='object'||value===null||utilTypes.isProxy(value)||!utilTypes.isUint8Array(value)||
    (Object.getPrototypeOf(value)!==Uint8Array.prototype&&Object.getPrototypeOf(value)!==Buffer.prototype))throw new TypeError('Profile native bytes contract');
  const backing=Reflect.apply(profileBufferGetter,value,[]);
  if(!utilTypes.isArrayBuffer(backing)||Reflect.apply(profileResizableGetter,backing,[])!==false)throw new TypeError('Profile fixed byte backing contract');
  const length=Reflect.apply(profileLengthGetter,value,[]) as number;
  if(length<1||length>maximum)profileCorruptCandidate();
  return new Uint8Array(new Uint8Array(backing,Reflect.apply(profileOffsetGetter,value,[]),length));
}
function profileProjectionCandidate(input:unknown):Record<string,unknown> {
  if(typeof input!=='object'||input===null||utilTypes.isProxy(input)||
    (Object.getPrototypeOf(input)!==Object.prototype&&Object.getPrototypeOf(input)!==null))throw new TypeError('Profile native row contract');
  const keys=Reflect.ownKeys(input);
  if(keys.length!==PROFILE_PROJECTION_KEYS_CANDIDATE.length||keys.some((key,i)=>key!==PROFILE_PROJECTION_KEYS_CANDIDATE[i]))throw new TypeError('Profile projection columns');
  for(const key of keys){const descriptor=Object.getOwnPropertyDescriptor(input,key)!;if(!('value'in descriptor)||!descriptor.enumerable)throw new TypeError('Profile projection accessor');}
  return input as Record<string,unknown>;
}
function profileStorageCandidate(row:Record<string,unknown>,column:string,required:string):unknown {
  const kind=row[column+'_storage'];
  if(kind!=='null'&&kind!=='integer'&&kind!=='real'&&kind!=='text'&&kind!=='blob')throw new TypeError('Profile storage observation contract');
  if(kind!==required)profileCorruptCandidate();return row[column+'_value'];
}
function profileTextCandidate(row:Record<string,unknown>,column:string,maximum:number):string {
  const bytes=profileNativeBytesCandidate(profileStorageCandidate(row,column,'text'),maximum);
  let text:string;try{text=profileDecoderCandidate.decode(bytes);}catch(error){if(error instanceof TypeError)profileCorruptCandidate();throw error;}
  if(text.includes('\0')||!Buffer.from(text,'utf8').equals(bytes))profileCorruptCandidate();return text;
}
function assertCompletedProfileRowsCandidate(rows:readonly unknown[]):void {
  if(rows.length!==1)profileCorruptCandidate();
  const row=profileProjectionCandidate(rows[0]);
  const id=profileTextCandidate(row,'sandbox_profile_id',68);
  const digest=profileTextCandidate(row,'sandbox_profile_digest',64);
  const adapter=profileTextCandidate(row,'adapter_kind',14);
  const image=profileTextCandidate(row,'configured_image_reference',327);
  const base=profileTextCandidate(row,'base_image_digest',64);
  const resource=profileTextCandidate(row,'resource_limits_digest',64);
  const network=profileTextCandidate(row,'network_policy_digest',64);
  const guest=profileTextCandidate(row,'guest_contract_digest',64);
  const bytes=profileNativeBytesCandidate(profileStorageCandidate(row,'canonical_profile_bytes','blob'),8192);
  profileTextCandidate(row,'created_by_service_principal_id',1024);
  profileTextCandidate(row,'created_trace_id',1024);
  profileTextCandidate(row,'created_reason',1024);
  const time=profileStorageCandidate(row,'created_at_ms','integer');
  if(typeof time!=='bigint'||time<-(1n<<63n)||time>=(1n<<63n))throw new TypeError('Profile lossless signed-64 contract');
  if(time<0n)profileCorruptCandidate();
  let profile:CanonicalSandboxProfileV1;
  try{profile=parseCanonicalFinalV12SandboxProfile(bytes);}
  catch(error){if(error instanceof SandboxProfileV1ValidationError)profileCorruptCandidate();throw error;}
  if(id!==profile.sandboxProfileId||digest!==profile.sandboxProfileDigest||adapter!==profile.adapterKind||
    image!==profile.configuredImageReference||base!==profile.baseImageDigest||resource!==profile.resourceLimitsDigest||
    network!==profile.networkPolicyDigest||guest!==profile.guestContractDigest)profileCorruptCandidate();
}

export interface CompletedProfileRoleCandidate { assertCompletedProfileInJointSession():void }
export interface CompletedProfileConstructionCandidate {
  createCompletedProfileRole(lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedProfileRoleCandidate;
  assertCompletedProfileRole(role:CompletedProfileRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void;
}
interface CompletedProfileRecordCandidate {
  readonly factory:CompletedProfileConstructionCandidate;
  readonly lifetime:RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly statement:BetterSqlite.Statement;
}
const completedProfileRecordsCandidate=new WeakMap<object,CompletedProfileRecordCandidate>();
function requireCompletedProfileCandidate(role:CompletedProfileRoleCandidate):CompletedProfileRecordCandidate {
  const record=completedProfileRecordsCandidate.get(role);
  if(record===undefined)throw new TypeError('Completed profile role is not genuine');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);return record;
}
function publishCompletedProfileCandidate(record:CompletedProfileRecordCandidate):CompletedProfileRoleCandidate {
  const role:CompletedProfileRoleCandidate=Object.freeze({
    assertCompletedProfileInJointSession(this:CompletedProfileRoleCandidate):void {
      const own=requireCompletedProfileCandidate(this);
      if(this!==role||own!==record)throw new TypeError('Completed profile method receiver');
      assertCompletedProfileRowsCandidate(own.statement.all());
    },
  });completedProfileRecordsCandidate.set(role,record);return role;
}
export function createCompletedProfileConstructionCandidate():CompletedProfileConstructionCandidate {
  const factory:CompletedProfileConstructionCandidate=Object.freeze({
    createCompletedProfileRole(this:CompletedProfileConstructionCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedProfileRoleCandidate {
      if(this!==factory)throw new TypeError('Completed profile factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(typeof raw!=='object'||raw===null||utilTypes.isProxy(raw)||!(raw instanceof ProfileBetterCandidate))throw new TypeError('Completed profile native driver');
      const statement=Reflect.apply(profilePrepareCandidate,raw,[PROFILE_ALL_SQL_CANDIDATE]) as BetterSqlite.Statement;
      statement.safeIntegers(true);
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      return publishCompletedProfileCandidate(Object.freeze({factory,lifetime,acceptor,statement}));
    },
    assertCompletedProfileRole(this:CompletedProfileConstructionCandidate,role:CompletedProfileRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void {
      if(this!==factory)throw new TypeError('Completed profile factory receiver');const record=requireCompletedProfileCandidate(role);
      if(record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor)throw new TypeError('Completed profile expected factory/session');
    },
  });return factory;
}
