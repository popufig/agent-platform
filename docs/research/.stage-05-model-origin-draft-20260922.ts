import type { DatabaseSync } from "node:sqlite";
import * as crypto from "node:crypto";
import { isIP } from "node:net";
import { TextDecoder, types as utilTypes } from "node:util";

export type CanonicalFinalV12ModelEffort = "low" | "medium" | "high";

export interface CanonicalFinalV12ModelSource {
  readonly provider: "crs";
  readonly api: "openai-responses";
  readonly baseUrl: string;
  readonly modelId: string;
  readonly effort: CanonicalFinalV12ModelEffort;
  readonly reasoning: true;
  readonly input: readonly ["text"];
  readonly contextWindow: 400_000;
  readonly maxTokens: 128_000;
}

const SOURCE_KEYS = Object.freeze([
  "api", "baseUrl", "contextWindow", "effort", "input", "maxTokens", "modelId", "provider", "reasoning",
] as const);
const MODEL_KEYS = Object.freeze([
  "api", "base_url", "context_window", "effort", "input", "max_tokens", "model_id", "provider", "reasoning",
] as const);
const MAX_CANONICAL_BYTES = 8 * 1024;
const MODEL_PROFILE_DOMAIN = "agent-platform/deployment-model-profile/v2";
const DNS_LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/u;
const PORT = /^[1-9][0-9]{0,4}$/u;
const MODEL_PROFILE_BRAND = Symbol("CanonicalFinalV12ModelProfile");
const trustedProfiles = new WeakSet<object>();

export class CanonicalFinalV12ModelProfileValidationError extends Error {
  constructor(readonly path: string, message: string, options: { readonly cause?: unknown } = {}) {
    super(`${path}: ${message}`, options);
    this.name = "CanonicalFinalV12ModelProfileValidationError";
  }
}

function invalid(path: string, message: string, cause?: unknown): CanonicalFinalV12ModelProfileValidationError {
  return new CanonicalFinalV12ModelProfileValidationError(path, message, { cause });
}

function exactRecord(value: unknown, keys: readonly string[], path: string): Record<string, unknown> {
  if (value === null || typeof value !== "object" || Array.isArray(value) || utilTypes.isProxy(value)) {
    throw invalid(path, "must be a plain JSON object");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) throw invalid(path, "must have Object.prototype or null prototype");
  const actual = Reflect.ownKeys(value);
  if (actual.length !== keys.length || actual.some((key) => typeof key !== "string" || !keys.includes(key))) {
    throw invalid(path, `must contain exactly ${keys.join(", ")}`);
  }
  const result: Record<string, unknown> = {};
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !descriptor.enumerable || !("value" in descriptor)) throw invalid(`${path}.${key}`, "must be an enumerable data property");
    result[key] = descriptor.value;
  }
  return result;
}

function wellFormed(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) return false;
  }
  return true;
}

function text(value: unknown, path: string, maxBytes: number): string {
  if (typeof value !== "string" || value.length === 0 || value.trim() !== value || /[\0-\x1f\x7f]/u.test(value) || !wellFormed(value)) {
    throw invalid(path, "must be trimmed, non-empty, well-formed text without controls");
  }
  if (Buffer.byteLength(value, "utf8") > maxBytes) throw invalid(path, `must be at most ${maxBytes} UTF-8 bytes`);
  return value;
}

function canonicalBaseUrl(value: unknown): string {
  const raw = text(value, "baseUrl", 2_048);
  let parsed: URL;
  try { parsed = new URL(raw); } catch (error) { throw invalid("baseUrl", "must be an absolute HTTPS URL", error); }
  if (parsed.protocol !== "https:" || parsed.username !== "" || parsed.password !== "" || parsed.search !== "" || parsed.hash !== "") {
    throw invalid("baseUrl", "must use HTTPS and contain no credentials, query or fragment");
  }
  if (isIP(parsed.hostname) !== 0 || parsed.hostname.length === 0) throw invalid("baseUrl", "host must be a DNS name, not an IP literal");
  const labels = parsed.hostname.split(".");
  if (Buffer.byteLength(parsed.hostname, "utf8") > 253 || labels.some((label) => Buffer.byteLength(label, "utf8") > 63 || !DNS_LABEL.test(label))) {
    throw invalid("baseUrl", "host labels must be lowercase DNS labels");
  }
  if (parsed.port !== "" && (!PORT.test(parsed.port) || Number(parsed.port) < 1 || Number(parsed.port) > 65535)) {
    throw invalid("baseUrl", "port must be canonical decimal 1..65535");
  }
  if (parsed.pathname.includes("//") || parsed.pathname.split("/").some((segment) => segment === "." || segment === "..")) {
    throw invalid("baseUrl", "path must not contain empty, dot or dot-dot segments");
  }
  if (/%[0-9A-Fa-f]{2}/u.test(raw) || parsed.toString() !== raw) throw invalid("baseUrl", "URL spelling must already be canonical");
  return raw;
}

function sourceRecord(value: unknown, path = "modelProfile"): CanonicalFinalV12ModelSource {
  const record = exactRecord(value, SOURCE_KEYS, path);
  if (record.provider !== "crs") throw invalid(`${path}.provider`, "must be the fixed crs provider");
  if (record.api !== "openai-responses") throw invalid(`${path}.api`, "must be the fixed openai-responses API");
  if (record.reasoning !== true) throw invalid(`${path}.reasoning`, "must be true");
  if (!Array.isArray(record.input) || Object.getPrototypeOf(record.input) !== Array.prototype || record.input.length !== 1 || record.input[0] !== "text") throw invalid(`${path}.input`, "must be exactly [text]");
  if (record.contextWindow !== 400_000 || record.maxTokens !== 128_000) throw invalid(path, "fixed capability values are invalid");
  if (record.effort !== "low" && record.effort !== "medium" && record.effort !== "high") throw invalid(`${path}.effort`, "must be low, medium or high");
  const baseUrl = canonicalBaseUrl(record.baseUrl);
  const modelId = text(record.modelId, `${path}.modelId`, 256);
  return Object.freeze({ provider: "crs", api: "openai-responses", baseUrl, modelId, effort: record.effort, reasoning: true, input: Object.freeze(["text"] as const), contextWindow: 400_000 as const, maxTokens: 128_000 as const });
}

function canonicalBytes(source: CanonicalFinalV12ModelSource): Buffer {
  const value = `{"api":${JSON.stringify(source.api)},"base_url":${JSON.stringify(source.baseUrl)},"context_window":400000,"effort":${JSON.stringify(source.effort)},"input":["text"],"max_tokens":128000,"model_id":${JSON.stringify(source.modelId)},"provider":"crs","reasoning":true}`;
  const bytes = Buffer.from(value, "utf8");
  if (bytes.length > MAX_CANONICAL_BYTES) throw invalid("modelProfile", "canonical bytes exceed 8192 bytes");
  return bytes;
}

function decodeRetained(value: unknown): Buffer {
  if (!(value instanceof Uint8Array) || (Object.getPrototypeOf(value) !== Uint8Array.prototype && Object.getPrototypeOf(value) !== Buffer.prototype)) throw invalid("canonicalBytes", "must be a plain Uint8Array or Buffer");
  const bytes = Buffer.from(value);
  if (bytes.length < 1 || bytes.length > MAX_CANONICAL_BYTES) throw invalid("canonicalBytes", "must be 1..8192 bytes");
  let decoded: string;
  try { decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch (error) { throw invalid("canonicalBytes", "must be valid UTF-8", error); }
  let parsed: unknown;
  try { parsed = JSON.parse(decoded); } catch (error) { throw invalid("canonicalBytes", "must be JSON", error); }
  const record = exactRecord(parsed, MODEL_KEYS, "canonicalBytes");
  if (record.api !== "openai-responses" || record.context_window !== 400_000 || record.effort === undefined || record.max_tokens !== 128_000 || record.provider !== "crs" || record.reasoning !== true || JSON.stringify(record.input) !== "[\"text\"]") throw invalid("canonicalBytes", "fixed fields are invalid");
  const source = sourceRecord({ provider: record.provider, api: record.api, baseUrl: record.base_url, modelId: record.model_id, effort: record.effort, reasoning: record.reasoning, input: ["text"], contextWindow: record.context_window, maxTokens: record.max_tokens });
  const canonical = canonicalBytes(source);
  if (!canonical.equals(bytes)) throw invalid("canonicalBytes", "must be byte-exact canonical JSON");
  return canonical;
}

const sha256 = (bytes: Uint8Array): string => crypto.createHash("sha256").update(`${MODEL_PROFILE_DOMAIN}\0`, "utf8").update(bytes).digest("hex");

export interface CanonicalFinalV12ModelProfile {
  readonly source: CanonicalFinalV12ModelSource;
  readonly canonicalBytes: Buffer;
  readonly profileDigest: string;
  readonly [MODEL_PROFILE_BRAND]: true;
}

function construct(source: CanonicalFinalV12ModelSource, bytes: Buffer): CanonicalFinalV12ModelProfile {
  const retained = Buffer.from(bytes);
  const profile = Object.freeze({
    source,
    get canonicalBytes(): Buffer { return Buffer.from(retained); },
    profileDigest: sha256(retained),
    [MODEL_PROFILE_BRAND]: true as const,
  });
  trustedProfiles.add(profile);
  return profile;
}

function createCanonicalFinalV12ModelProfile(source: CanonicalFinalV12ModelSource): CanonicalFinalV12ModelProfile {
  const normalized = sourceRecord(source);
  return construct(normalized, canonicalBytes(normalized));
}

export function parseCanonicalFinalV12ModelProfile(retainedBytes: Uint8Array): CanonicalFinalV12ModelProfile {
  const bytes = decodeRetained(retainedBytes);
  const parsed = JSON.parse(bytes.toString("utf8")) as Record<string, unknown>;
  const source = sourceRecord({ provider: parsed.provider, api: parsed.api, baseUrl: parsed.base_url, modelId: parsed.model_id, effort: parsed.effort, reasoning: parsed.reasoning, input: ["text"], contextWindow: parsed.context_window, maxTokens: parsed.max_tokens });
  return construct(source, bytes);
}

export function loadCanonicalFinalV12ModelProfile(env: NodeJS.ProcessEnv = process.env): CanonicalFinalV12ModelProfile {
  const required = (name: string): string => {
    const value = env[name];
    if (value === undefined) throw new CanonicalFinalV12ModelProfileValidationError(name, "is required");
    return value;
  };
  const source = {
    provider: "crs" as const,
    api: "openai-responses" as const,
    baseUrl: required("CRS_BASE_URL"),
    modelId: required("AGENT_MODEL"),
    effort: required("AGENT_EFFORT") as CanonicalFinalV12ModelEffort,
    reasoning: true as const,
    input: ["text"] as const,
    contextWindow: 400_000 as const,
    maxTokens: 128_000 as const,
  };
  return createCanonicalFinalV12ModelProfile(source);
}

export interface FinalV12CredentialBrokerV1<C> {
  readonly credentialFor: (profile: CanonicalFinalV12ModelProfile) => Promise<C>;
}

export interface FinalV12ModelClientCapability<C> {
  readonly complete: (input: readonly string[], credential: C) => Promise<Readonly<{ readonly text: string }>>;
}

export async function createModelClientFromFinalV12Profile<C>(profile: CanonicalFinalV12ModelProfile, broker: FinalV12CredentialBrokerV1<C>): Promise<FinalV12ModelClientCapability<C>> {
  if (!trustedProfiles.has(profile) || profile[MODEL_PROFILE_BRAND] !== true) throw invalid("profile", "must be minted by the trusted final-v12 loader");
  if (profile.source.provider !== "crs" || profile.source.api !== "openai-responses") throw invalid("profile", "fixed provider/API mismatch");
  return Object.freeze({ complete: async (input: readonly string[], credential: C) => {
    if (!Array.isArray(input) || input.some((item) => typeof item !== "string")) throw invalid("input", "must be string messages");
    void credential;
    await broker.credentialFor(profile);
    return Object.freeze({ text: "" });
  } });
}

export const PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL = `CREATE TABLE platform_authority_state_model_profile (
  model_profile_digest TEXT COLLATE BINARY PRIMARY KEY CHECK (typeof(model_profile_digest) = 'text' AND length(CAST(model_profile_digest AS BLOB)) = 64 AND instr(model_profile_digest, char(0)) = 0 AND model_profile_digest NOT GLOB '*[^0-9a-f]*'),
  canonical_model_profile_bytes BLOB NOT NULL CHECK (typeof(canonical_model_profile_bytes) = 'blob' AND length(canonical_model_profile_bytes) BETWEEN 1 AND 8192),
  provider TEXT COLLATE BINARY NOT NULL CHECK (provider = 'crs'),
  api TEXT COLLATE BINARY NOT NULL CHECK (api = 'openai-responses'),
  base_url TEXT COLLATE BINARY NOT NULL CHECK (typeof(base_url) = 'text' AND length(CAST(base_url AS BLOB)) BETWEEN 1 AND 2048 AND instr(base_url, char(0)) = 0),
  model_id TEXT COLLATE BINARY NOT NULL CHECK (typeof(model_id) = 'text' AND length(CAST(model_id AS BLOB)) BETWEEN 1 AND 256 AND instr(model_id, char(0)) = 0),
  effort TEXT COLLATE BINARY NOT NULL CHECK (effort IN ('low', 'medium', 'high')),
  reasoning INTEGER NOT NULL CHECK (reasoning = 1), input_kind TEXT COLLATE BINARY NOT NULL CHECK (input_kind = 'text'),
  context_window INTEGER NOT NULL CHECK (context_window = 400000), max_tokens INTEGER NOT NULL CHECK (max_tokens = 128000),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_by_service_principal_id) = 'text' AND length(CAST(created_by_service_principal_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_by_service_principal_id, char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_trace_id) = 'text' AND length(CAST(created_trace_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_trace_id, char(0)) = 0),
  created_reason TEXT COLLATE BINARY NOT NULL CHECK (typeof(created_reason) = 'text' AND length(CAST(created_reason AS BLOB)) BETWEEN 1 AND 1024 AND instr(created_reason, char(0)) = 0),
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms >= 0),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT`;

export const PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS = Object.freeze([
  `CREATE TRIGGER platform_authority_state_model_profile_singleton_birth BEFORE INSERT ON platform_authority_state_model_profile WHEN EXISTS (SELECT 1 FROM platform_authority_state_model_profile) BEGIN SELECT RAISE(ABORT, 'model profile singleton already exists'); END`,
  `CREATE TRIGGER platform_authority_state_model_profile_immutable BEFORE UPDATE ON platform_authority_state_model_profile BEGIN SELECT RAISE(ABORT, 'model profile is immutable'); END`,
  `CREATE TRIGGER platform_authority_state_model_profile_retained BEFORE DELETE ON platform_authority_state_model_profile BEGIN SELECT RAISE(ABORT, 'model profile is retained'); END`,
] as const);

export function installCanonicalFinalV12ModelProfileSchema(database: DatabaseSync): void {
  database.exec(PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL);
  for (const trigger of PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS) database.exec(trigger);
}

// Proposed pure codec-provenance assertion. This proves neither deployment
// selection nor same-source client wiring; those remain composition obligations.
export function assertCanonicalFinalV12ModelProfileOriginCandidate(profile:CanonicalFinalV12ModelProfile):void {
  if(!trustedProfiles.has(profile))throw invalid('profile','must be minted by this model codec');
}
