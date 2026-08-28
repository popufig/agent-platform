/**
 * Pure final-v12 Agent-configuration codec.
 *
 * This module owns no SQL, Registry, publication, transaction, marker, or
 * initializer behavior. It captures exact schema-v1 semantics, derives the
 * version-2 configuration and resolved-bundle digests, and gives later trusted
 * code runtime-proven immutable tokens rather than mutable projections. These
 * tokens are codec provenance only: they are not a complete C token or SQL
 * write authority, and no future SQL writer may accept them directly.
 */
import { createHash } from "node:crypto";
import { TextDecoder, TextEncoder, types as utilTypes } from "node:util";

import {
  AgentConfigurationValidationError,
  validateAgentConfigurationV1,
  type AgentConfigurationV1,
} from "./agent-config-v1.ts";

const CONFIGURATION_DOMAIN = Buffer.from(
  "agent-platform/agent-configuration/v2",
  "ascii",
);
const RESOLVED_CONFIGURATION_DOMAIN = Buffer.from(
  "agent-platform/resolved-agent-configuration/v2",
  "ascii",
);
const SCHEMA_VERSION = 1;
const MAX_CONFIGURATION_JSON_BYTES = 1_048_576;
const MAX_REFERENCES_PER_KIND = 128;
const TOOL_MANIFEST_VERSION_ID = /^tmv_[A-Za-z0-9_-]{22}$/;
const SKILL_VERSION_ID = /^skv_[A-Za-z0-9_-]{22}$/;
const LOWERCASE_SHA256 = /^[a-f0-9]{64}$/;
const UTF8_ENCODER = new TextEncoder();
const UTF8_DECODER = new TextDecoder("utf-8", {
  fatal: true,
  ignoreBOM: true,
});
const TEXT_DECODER_DECODE = TextDecoder.prototype.decode;

const TYPED_ARRAY_PROTOTYPE = Object.getPrototypeOf(
  Uint8Array.prototype,
) as object;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(
    TYPED_ARRAY_PROTOTYPE,
    "byteLength",
  )?.get;
  if (getter === undefined) {
    throw new Error("Uint8Array intrinsic byteLength getter is unavailable");
  }
  return getter;
})();
const TYPED_ARRAY_BUFFER_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(
    TYPED_ARRAY_PROTOTYPE,
    "buffer",
  )?.get;
  if (getter === undefined) {
    throw new Error("Uint8Array intrinsic buffer getter is unavailable");
  }
  return getter;
})();
const ARRAY_BUFFER_RESIZABLE_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(
    ArrayBuffer.prototype,
    "resizable",
  )?.get;
  if (getter === undefined) {
    throw new Error("ArrayBuffer intrinsic resizable getter is unavailable");
  }
  return getter;
})();
const TYPED_ARRAY_SET = Uint8Array.prototype.set;

export interface RegistryConfigurationV2Reference {
  readonly assetOrdinal: number;
  readonly assetVersionId: string;
  readonly assetDigest: string;
}

export type RegistryConfigurationV2ErrorCode =
  | "INVALID_CONFIGURATION"
  | "INVALID_CONFIGURATION_TOKEN"
  | "INVALID_REFERENCE_SET"
  | "CORRUPT_STORED_CONFIGURATION";

export class RegistryConfigurationV2Error extends Error {
  constructor(
    readonly code: RegistryConfigurationV2ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "RegistryConfigurationV2Error";
  }
}

export interface CanonicalAgentConfigurationV2 {
  readonly schemaVersion: 1;
  readonly configuration: AgentConfigurationV1;
  readonly configurationJson: string;
  readonly configurationDigest: string;
  copyConfigurationJsonBytes(): Uint8Array;
}

export interface CanonicalResolvedAgentConfigurationV2
  extends CanonicalAgentConfigurationV2 {
  readonly toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  readonly skillReferences: readonly RegistryConfigurationV2Reference[];
  readonly resolvedBundleDigest: string;
}

interface CanonicalConfigurationRecord {
  readonly configuration: AgentConfigurationV1;
  readonly configurationJson: string;
  readonly configurationJsonBytes: Uint8Array;
  readonly configurationDigest: string;
}

interface CanonicalResolvedConfigurationRecord
  extends CanonicalConfigurationRecord {
  readonly toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  readonly skillReferences: readonly RegistryConfigurationV2Reference[];
  readonly resolvedBundleDigest: string;
}

const configurationTokens = new WeakSet<object>();
const resolvedConfigurationTokens = new WeakSet<object>();
const configurationRecords = new WeakMap<object, CanonicalConfigurationRecord>();
const resolvedConfigurationRecords = new WeakMap<
  object,
  CanonicalResolvedConfigurationRecord
>();

function invalid(
  code: RegistryConfigurationV2ErrorCode,
  message: string,
): RegistryConfigurationV2Error {
  return new RegistryConfigurationV2Error(code, message);
}

function exactRecord(
  value: unknown,
  expectedKeys: readonly string[],
  path: string,
  code: RegistryConfigurationV2ErrorCode,
): Readonly<Record<string, unknown>> {
  if (
    value === null ||
    typeof value !== "object" ||
    utilTypes.isProxy(value) ||
    Array.isArray(value)
  ) {
    throw invalid(code, `${path} must be an exact plain-data object`);
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw invalid(code, `${path} must be an exact plain-data object`);
  }
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.some((key) => typeof key !== "string")) {
    throw invalid(code, `${path} must not contain symbol fields`);
  }
  const actual = [...ownKeys as string[]].sort();
  const expected = [...expectedKeys].sort();
  if (
    actual.length !== expected.length ||
    actual.some((key, index) => key !== expected[index])
  ) {
    throw invalid(code, `${path} must contain exactly ${expectedKeys.join(", ")}`);
  }

  const captured = Object.create(null) as Record<string, unknown>;
  for (const key of expectedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      !descriptor.enumerable
    ) {
      throw invalid(code, `${path}.${key} must be an enumerable data property`);
    }
    captured[key] = descriptor.value;
  }
  return Object.freeze(captured);
}

function exactDenseArray(
  value: unknown,
  maximumLength: number,
  path: string,
  code: RegistryConfigurationV2ErrorCode,
): readonly unknown[] {
  if (
    value === null ||
    typeof value !== "object" ||
    utilTypes.isProxy(value) ||
    !Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Array.prototype
  ) {
    throw invalid(code, `${path} must be an exact dense plain array`);
  }
  const lengthDescriptor = Object.getOwnPropertyDescriptor(value, "length");
  if (
    lengthDescriptor === undefined ||
    !("value" in lengthDescriptor) ||
    !Number.isInteger(lengthDescriptor.value) ||
    lengthDescriptor.value < 0 ||
    lengthDescriptor.value > maximumLength
  ) {
    throw invalid(code, `${path} must contain at most ${maximumLength} items`);
  }
  const length = lengthDescriptor.value as number;
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.some((key) => typeof key !== "string")) {
    throw invalid(code, `${path} must not contain symbol fields`);
  }
  const expectedKeys = new Set([
    "length",
    ...Array.from({ length }, (_, index) => String(index)),
  ]);
  if (
    ownKeys.length !== expectedKeys.size ||
    (ownKeys as string[]).some((key) => !expectedKeys.has(key))
  ) {
    throw invalid(code, `${path} must be dense and contain no extra fields`);
  }

  const captured: unknown[] = [];
  for (let index = 0; index < length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      !descriptor.enumerable
    ) {
      throw invalid(code, `${path}[${index}] must be an enumerable data item`);
    }
    captured.push(descriptor.value);
  }
  return Object.freeze(captured);
}

function capturedSemanticConfiguration(
  input: unknown,
  code: RegistryConfigurationV2ErrorCode,
): AgentConfigurationV1 {
  const root = exactRecord(
    input,
    ["prompt", "tools", "skills", "policy"],
    "configuration",
    code,
  );
  const tools = exactRecord(
    root.tools,
    ["builtins", "manifests"],
    "configuration.tools",
    code,
  );
  const policy = exactRecord(
    root.policy,
    [
      "tenantNetworkEgress",
      "credentialProjection",
      "privilegedExternalEffects",
      "agentInvocation",
    ],
    "configuration.policy",
    code,
  );
  const builtins = exactDenseArray(
    tools.builtins,
    3,
    "configuration.tools.builtins",
    code,
  );
  const manifests = exactDenseArray(
    tools.manifests,
    MAX_REFERENCES_PER_KIND,
    "configuration.tools.manifests",
    code,
  );
  const skills = exactDenseArray(
    root.skills,
    MAX_REFERENCES_PER_KIND,
    "configuration.skills",
    code,
  );
  const captured = {
    prompt: root.prompt,
    tools: {
      builtins: [...builtins],
      manifests: [...manifests],
    },
    skills: [...skills],
    policy: {
      tenantNetworkEgress: policy.tenantNetworkEgress,
      credentialProjection: policy.credentialProjection,
      privilegedExternalEffects: policy.privilegedExternalEffects,
      agentInvocation: policy.agentInvocation,
    },
  };
  try {
    return validateAgentConfigurationV1(captured);
  } catch (error) {
    if (error instanceof AgentConfigurationValidationError) {
      throw invalid(code, error.message);
    }
    throw error;
  }
}

function canonicalJsonString(value: string): string {
  let result = '"';
  for (let index = 0; index < value.length; index += 1) {
    const codeUnit = value.charCodeAt(index);
    if (codeUnit === 0x22) {
      result += '\\"';
    } else if (codeUnit === 0x5c) {
      result += "\\\\";
    } else if (codeUnit === 0x08) {
      result += "\\b";
    } else if (codeUnit === 0x09) {
      result += "\\t";
    } else if (codeUnit === 0x0a) {
      result += "\\n";
    } else if (codeUnit === 0x0c) {
      result += "\\f";
    } else if (codeUnit === 0x0d) {
      result += "\\r";
    } else if (codeUnit <= 0x1f) {
      result += `\\u00${codeUnit.toString(16).padStart(2, "0")}`;
    } else if (codeUnit >= 0xd800 && codeUnit <= 0xdbff) {
      result += value[index]! + value[index + 1]!;
      index += 1;
    } else {
      result += value[index]!;
    }
  }
  return `${result}"`;
}

function canonicalConfigurationJson(
  configuration: AgentConfigurationV1,
  code: RegistryConfigurationV2ErrorCode,
): { readonly text: string; readonly bytes: Uint8Array } {
  const strings = (values: readonly string[]): string =>
    `[${values.map(canonicalJsonString).join(",")}]`;
  const text =
    `{"policy":{"agentInvocation":"none",` +
    `"credentialProjection":"none",` +
    `"privilegedExternalEffects":"none",` +
    `"tenantNetworkEgress":"none"},` +
    `"prompt":${canonicalJsonString(configuration.prompt)},` +
    `"skills":${strings(configuration.skills)},` +
    `"tools":{"builtins":${strings(configuration.tools.builtins)},` +
    `"manifests":${strings(configuration.tools.manifests)}}}`;
  const bytes = UTF8_ENCODER.encode(text);
  if (bytes.byteLength > MAX_CONFIGURATION_JSON_BYTES) {
    throw invalid(
      code,
      `configuration JSON must contain at most ${MAX_CONFIGURATION_JSON_BYTES} UTF-8 bytes`,
    );
  }
  return Object.freeze({ text, bytes: new Uint8Array(bytes) });
}

function u32be(value: number): Uint8Array {
  if (
    !Number.isInteger(value) ||
    value < 0 ||
    value > 0xffff_ffff
  ) {
    throw new RangeError("u32 value is outside 0..0xffffffff");
  }
  const bytes = new Uint8Array(4);
  bytes[0] = (value >>> 24) & 0xff;
  bytes[1] = (value >>> 16) & 0xff;
  bytes[2] = (value >>> 8) & 0xff;
  bytes[3] = value & 0xff;
  return bytes;
}

function concatenated(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (const part of parts) {
    length += part.byteLength;
    if (length > 0xffff_ffff) {
      throw new RangeError("framed message exceeds the u32 byte domain");
    }
  }
  const output = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.byteLength;
  }
  return output;
}

function configurationMessage(configurationJsonBytes: Uint8Array): Uint8Array {
  return concatenated([
    CONFIGURATION_DOMAIN,
    new Uint8Array([0]),
    u32be(SCHEMA_VERSION),
    u32be(configurationJsonBytes.byteLength),
    configurationJsonBytes,
  ]);
}

function sha256Hex(message: Uint8Array): string {
  return createHash("sha256").update(message).digest("hex");
}

function canonicalConfigurationRecord(
  configuration: AgentConfigurationV1,
  code: RegistryConfigurationV2ErrorCode,
  expectedBytes?: Uint8Array,
): CanonicalConfigurationRecord {
  const encoded = canonicalConfigurationJson(configuration, code);
  if (expectedBytes !== undefined && !equalBytes(encoded.bytes, expectedBytes)) {
    throw invalid(
      code,
      "stored configuration JSON is not the exact canonical v2 encoding",
    );
  }
  const ownedBytes = new Uint8Array(encoded.bytes);
  return Object.freeze({
    configuration,
    configurationJson: encoded.text,
    configurationJsonBytes: ownedBytes,
    configurationDigest: sha256Hex(configurationMessage(ownedBytes)),
  });
}

function configurationToken(
  record: CanonicalConfigurationRecord,
): CanonicalAgentConfigurationV2 {
  const copyConfigurationJsonBytes = Object.freeze(
    (): Uint8Array => new Uint8Array(record.configurationJsonBytes),
  );
  const token = Object.freeze({
    schemaVersion: SCHEMA_VERSION,
    configuration: record.configuration,
    configurationJson: record.configurationJson,
    configurationDigest: record.configurationDigest,
    copyConfigurationJsonBytes,
  }) satisfies CanonicalAgentConfigurationV2;
  configurationTokens.add(token);
  configurationRecords.set(token, record);
  return token;
}

function acceptedConfigurationRecord(
  token: unknown,
): CanonicalConfigurationRecord {
  if (
    token === null ||
    typeof token !== "object" ||
    !configurationTokens.has(token)
  ) {
    throw invalid(
      "INVALID_CONFIGURATION_TOKEN",
      "configuration must be an opaque token produced by this module instance",
    );
  }
  const configurationRecord = configurationRecords.get(token);
  if (configurationRecord === undefined) {
    throw new Error("configuration provenance record is missing");
  }
  if (!resolvedConfigurationTokens.has(token)) return configurationRecord;

  // A resolved token has two independent provenances. Requiring both records
  // here makes that second provenance live when the extended token is reused
  // through the base configuration interface.
  const resolvedRecord = resolvedConfigurationRecords.get(token);
  if (
    resolvedRecord === undefined ||
    resolvedRecord !== configurationRecord
  ) {
    throw new Error("resolved-configuration provenance record is inconsistent");
  }
  return resolvedRecord;
}

function capturedReferences(
  input: unknown,
  expectedIds: readonly string[],
  kind: "tool manifest" | "skill",
  code: RegistryConfigurationV2ErrorCode,
): readonly RegistryConfigurationV2Reference[] {
  const path = kind === "tool manifest"
    ? "toolManifestReferences"
    : "skillReferences";
  const inputReferences = exactDenseArray(
    input,
    MAX_REFERENCES_PER_KIND,
    path,
    code,
  );
  if (inputReferences.length !== expectedIds.length) {
    throw invalid(
      code,
      `${path} must contain exactly ${expectedIds.length} ordered references`,
    );
  }
  const idPattern = kind === "tool manifest"
    ? TOOL_MANIFEST_VERSION_ID
    : SKILL_VERSION_ID;
  const captured = inputReferences.map((value, index) => {
    const reference = exactRecord(
      value,
      ["assetOrdinal", "assetVersionId", "assetDigest"],
      `${path}[${index}]`,
      code,
    );
    if (
      typeof reference.assetOrdinal !== "number" ||
      !Number.isInteger(reference.assetOrdinal) ||
      Object.is(reference.assetOrdinal, -0) ||
      reference.assetOrdinal < 0 ||
      reference.assetOrdinal > 0xffff_ffff ||
      reference.assetOrdinal !== index
    ) {
      throw invalid(
        code,
        `${path}[${index}].assetOrdinal must equal its zero-based array ordinal`,
      );
    }
    if (
      typeof reference.assetVersionId !== "string" ||
      !idPattern.test(reference.assetVersionId) ||
      reference.assetVersionId !== expectedIds[index]
    ) {
      throw invalid(
        code,
        `${path}[${index}].assetVersionId must byte-equal the configuration ${kind} id at that ordinal`,
      );
    }
    if (
      typeof reference.assetDigest !== "string" ||
      !LOWERCASE_SHA256.test(reference.assetDigest)
    ) {
      throw invalid(
        code,
        `${path}[${index}].assetDigest must be a lowercase SHA-256 digest`,
      );
    }
    return Object.freeze({
      assetOrdinal: reference.assetOrdinal,
      assetVersionId: reference.assetVersionId,
      assetDigest: reference.assetDigest,
    }) as RegistryConfigurationV2Reference;
  });
  return Object.freeze(captured);
}

function referenceMessage(
  reference: RegistryConfigurationV2Reference,
): Uint8Array {
  const idBytes = UTF8_ENCODER.encode(reference.assetVersionId);
  if (idBytes.byteLength > 0xffff_ffff) {
    throw new RangeError("asset-version id exceeds the u32 byte domain");
  }
  if (!LOWERCASE_SHA256.test(reference.assetDigest)) {
    throw new RangeError("validated asset digest is no longer canonical");
  }
  const digestBytes = Buffer.from(reference.assetDigest, "hex");
  if (digestBytes.byteLength !== 32) {
    throw new RangeError("validated asset digest did not decode to raw32");
  }
  return concatenated([
    u32be(reference.assetOrdinal),
    u32be(idBytes.byteLength),
    idBytes,
    digestBytes,
  ]);
}

function resolvedMessage(
  configurationJsonBytes: Uint8Array,
  toolManifestReferences: readonly RegistryConfigurationV2Reference[],
  skillReferences: readonly RegistryConfigurationV2Reference[],
): Uint8Array {
  return concatenated([
    RESOLVED_CONFIGURATION_DOMAIN,
    new Uint8Array([0]),
    u32be(SCHEMA_VERSION),
    u32be(configurationJsonBytes.byteLength),
    configurationJsonBytes,
    u32be(toolManifestReferences.length),
    ...toolManifestReferences.map(referenceMessage),
    u32be(skillReferences.length),
    ...skillReferences.map(referenceMessage),
  ]);
}

function resolvedConfigurationToken(
  record: CanonicalResolvedConfigurationRecord,
): CanonicalResolvedAgentConfigurationV2 {
  const copyConfigurationJsonBytes = Object.freeze(
    (): Uint8Array => new Uint8Array(record.configurationJsonBytes),
  );
  const token = Object.freeze({
    schemaVersion: SCHEMA_VERSION,
    configuration: record.configuration,
    configurationJson: record.configurationJson,
    configurationDigest: record.configurationDigest,
    copyConfigurationJsonBytes,
    toolManifestReferences: record.toolManifestReferences,
    skillReferences: record.skillReferences,
    resolvedBundleDigest: record.resolvedBundleDigest,
  }) satisfies CanonicalResolvedAgentConfigurationV2;
  configurationTokens.add(token);
  resolvedConfigurationTokens.add(token);
  configurationRecords.set(token, record);
  resolvedConfigurationRecords.set(token, record);
  return token;
}

function buildResolvedConfiguration(
  configuration: CanonicalConfigurationRecord,
  toolManifestReferencesInput: unknown,
  skillReferencesInput: unknown,
  code: RegistryConfigurationV2ErrorCode,
): CanonicalResolvedAgentConfigurationV2 {
  const toolManifestReferences = capturedReferences(
    toolManifestReferencesInput,
    configuration.configuration.tools.manifests,
    "tool manifest",
    code,
  );
  const skillReferences = capturedReferences(
    skillReferencesInput,
    configuration.configuration.skills,
    "skill",
    code,
  );
  const record = Object.freeze({
    ...configuration,
    toolManifestReferences,
    skillReferences,
    resolvedBundleDigest: sha256Hex(resolvedMessage(
      configuration.configurationJsonBytes,
      toolManifestReferences,
      skillReferences,
    )),
  });
  return resolvedConfigurationToken(record);
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  if (left.byteLength !== right.byteLength) return false;
  for (let index = 0; index < left.byteLength; index += 1) {
    if (left[index] !== right[index]) return false;
  }
  return true;
}

function copiedStoredBytes(value: unknown): Uint8Array {
  if (
    value === null ||
    typeof value !== "object" ||
    utilTypes.isProxy(value) ||
    !utilTypes.isUint8Array(value)
  ) {
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      "configurationJsonBytes must be a genuine Buffer or plain Uint8Array",
    );
  }
  const prototype = Object.getPrototypeOf(value);
  if (
    prototype !== Uint8Array.prototype &&
    prototype !== Buffer.prototype
  ) {
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      "configurationJsonBytes must be a genuine Buffer or plain Uint8Array",
    );
  }

  let backing: unknown;
  let resizable: boolean;
  let byteLength: number;
  try {
    backing = Reflect.apply(TYPED_ARRAY_BUFFER_GETTER, value, []);
    resizable = utilTypes.isArrayBuffer(backing) &&
      Reflect.apply(ARRAY_BUFFER_RESIZABLE_GETTER, backing, []) === true;
    byteLength = Reflect.apply(
      TYPED_ARRAY_BYTE_LENGTH_GETTER,
      value,
      [],
    ) as number;
  } catch (cause) {
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      `configurationJsonBytes has no intact fixed byte view: ${
        cause instanceof Error ? cause.name : "unknown failure"
      }`,
    );
  }
  if (!utilTypes.isArrayBuffer(backing) || resizable) {
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      "configurationJsonBytes must have fixed non-shared ArrayBuffer backing",
    );
  }
  if (byteLength > MAX_CONFIGURATION_JSON_BYTES) {
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      `configurationJsonBytes must contain at most ${MAX_CONFIGURATION_JSON_BYTES} bytes`,
    );
  }
  const copy = new Uint8Array(byteLength);
  try {
    Reflect.apply(TYPED_ARRAY_SET, copy, [value]);
  } catch (cause) {
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      `configurationJsonBytes could not be copied: ${
        cause instanceof Error ? cause.name : "unknown failure"
      }`,
    );
  }
  return copy;
}

/**
 * Capture schema-v1 semantics into one immutable runtime-proven token and
 * derive the exact version-2 configuration digest.
 */
export function canonicalAgentConfigurationV2(
  input: unknown,
): CanonicalAgentConfigurationV2 {
  const configuration = capturedSemanticConfiguration(
    input,
    "INVALID_CONFIGURATION",
  );
  return configurationToken(canonicalConfigurationRecord(
    configuration,
    "INVALID_CONFIGURATION",
  ));
}

/**
 * Close a locally proven configuration token against exact ordered Tool and
 * Skill parent projections and derive the content-only resolved digest.
 */
export function canonicalResolvedAgentConfigurationV2(input: Readonly<{
  configuration: CanonicalAgentConfigurationV2;
  toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  skillReferences: readonly RegistryConfigurationV2Reference[];
}>): CanonicalResolvedAgentConfigurationV2 {
  const root = exactRecord(
    input,
    ["configuration", "toolManifestReferences", "skillReferences"],
    "resolvedConfiguration",
    "INVALID_REFERENCE_SET",
  );
  const configuration = acceptedConfigurationRecord(root.configuration);
  return buildResolvedConfiguration(
    configuration,
    root.toolManifestReferences,
    root.skillReferences,
    "INVALID_REFERENCE_SET",
  );
}

/**
 * Reopen retained canonical JSON bytes. Semantic equivalence is insufficient:
 * fatal UTF-8 decode, exact re-encoding, schema validation, canonical emission,
 * and ordered reference closure all have to reproduce the retained bytes.
 */
export function parseCanonicalResolvedAgentConfigurationV2(input: Readonly<{
  configurationJsonBytes: Uint8Array;
  toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  skillReferences: readonly RegistryConfigurationV2Reference[];
}>): CanonicalResolvedAgentConfigurationV2 {
  const root = exactRecord(
    input,
    ["configurationJsonBytes", "toolManifestReferences", "skillReferences"],
    "storedResolvedConfiguration",
    "CORRUPT_STORED_CONFIGURATION",
  );
  const suppliedBytes = copiedStoredBytes(root.configurationJsonBytes);
  let decoded: string;
  try {
    decoded = Reflect.apply(TEXT_DECODER_DECODE, UTF8_DECODER, [suppliedBytes]) as string;
  } catch (error) {
    if (
      !(error instanceof TypeError) ||
      (error as TypeError & { readonly code?: unknown }).code !==
        "ERR_ENCODING_INVALID_ENCODED_DATA"
    ) {
      throw error;
    }
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      "configurationJsonBytes must contain well-formed UTF-8",
    );
  }
  if (!equalBytes(UTF8_ENCODER.encode(decoded), suppliedBytes)) {
    throw invalid(
      "CORRUPT_STORED_CONFIGURATION",
      "configurationJsonBytes must use exact UTF-8 encoding",
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(decoded) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw invalid(
        "CORRUPT_STORED_CONFIGURATION",
        "configurationJsonBytes must contain valid canonical JSON",
      );
    }
    throw error;
  }
  const configuration = capturedSemanticConfiguration(
    parsed,
    "CORRUPT_STORED_CONFIGURATION",
  );
  const record = canonicalConfigurationRecord(
    configuration,
    "CORRUPT_STORED_CONFIGURATION",
    suppliedBytes,
  );
  return buildResolvedConfiguration(
    record,
    root.toolManifestReferences,
    root.skillReferences,
    "CORRUPT_STORED_CONFIGURATION",
  );
}
