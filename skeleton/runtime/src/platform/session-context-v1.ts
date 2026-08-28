import * as crypto from "node:crypto";
import { TextDecoder, types as utilTypes } from "node:util";

const SESSION_CONTEXT_DOMAIN = "agent-platform/session-context/v1";
const CWD_MAX_BYTES = 4_096;
const AGENT_ENV_JSON_MAX_BYTES = 65_536;
const AGENT_ENV_MAX_ENTRIES = 256;
const AGENT_ENV_KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;
const TYPED_ARRAY_PROTOTYPE = Object.getPrototypeOf(Uint8Array.prototype) as object;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(TYPED_ARRAY_PROTOTYPE, "byteLength")?.get;
  if (getter === undefined) throw new Error("Uint8Array intrinsic byteLength getter is unavailable");
  return getter;
})();
const TYPED_ARRAY_BUFFER_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(TYPED_ARRAY_PROTOTYPE, "buffer")?.get;
  if (getter === undefined) throw new Error("Uint8Array intrinsic buffer getter is unavailable");
  return getter;
})();
const ARRAY_BUFFER_RESIZABLE_GETTER = (() => {
  const getter = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, "resizable")?.get;
  if (getter === undefined) throw new Error("ArrayBuffer intrinsic resizable getter is unavailable");
  return getter;
})();

export const SESSION_CONTEXT_V1_LIMITS = Object.freeze({
  cwdBytes: CWD_MAX_BYTES,
  agentEnvJsonBytes: AGENT_ENV_JSON_MAX_BYTES,
  agentEnvEntries: AGENT_ENV_MAX_ENTRIES,
});

export type SessionContextV1Digest = string & {
  readonly __sessionContextV1Digest: unique symbol;
};

export type SessionContextV1ValidationErrorCode =
  | "INVALID_INPUT"
  | "LIMIT_EXCEEDED"
  | "INVALID_BYTE_SOURCE"
  | "INVALID_UTF8"
  | "INVALID_JSON"
  | "NON_CANONICAL_ENCODING";

export interface SessionContextV1Input {
  readonly cwd: string;
  readonly agentEnv: Readonly<Record<string, string>>;
}

export interface CanonicalSessionContextV1BytesInput {
  /** A genuine Uint8Array view with an accepted local prototype and fixed, non-shared backing is required. */
  readonly cwdBytes: Uint8Array;
  /** A genuine Uint8Array view with an accepted local prototype and fixed, non-shared backing is required. */
  readonly agentEnvJsonBytes: Uint8Array;
}

export interface CanonicalSessionContextV1 {
  readonly cwd: string;
  readonly agentEnv: Readonly<Record<string, string>>;
  readonly agentEnvJson: string;
  readonly contextDigest: SessionContextV1Digest;
  readonly cwdBytes: Buffer;
  readonly agentEnvJsonBytes: Buffer;
}

export class SessionContextV1ValidationError extends Error {
  constructor(
    readonly code: SessionContextV1ValidationErrorCode,
    readonly path: string,
    message: string,
    options: { readonly cause?: unknown } = {},
  ) {
    super(`${code} at ${path}: ${message}`, options);
    this.name = "SessionContextV1ValidationError";
  }
}

const VERIFIED_CONTEXT_CONSTRUCTOR_TOKEN = Symbol("verified-session-context-v1");

class VerifiedCanonicalSessionContextV1 implements CanonicalSessionContextV1 {
  readonly cwd: string;
  readonly agentEnv: Readonly<Record<string, string>>;
  readonly agentEnvJson: string;
  readonly contextDigest: SessionContextV1Digest;
  readonly #cwdBytes: Buffer;
  readonly #agentEnvJsonBytes: Buffer;

  constructor(
    token: typeof VERIFIED_CONTEXT_CONSTRUCTOR_TOKEN,
    input: {
      readonly cwd: string;
      readonly agentEnv: Readonly<Record<string, string>>;
      readonly agentEnvJson: string;
      readonly contextDigest: SessionContextV1Digest;
      readonly cwdBytes: Uint8Array;
      readonly agentEnvJsonBytes: Uint8Array;
    },
  ) {
    if (token !== VERIFIED_CONTEXT_CONSTRUCTOR_TOKEN) {
      throw invalid("INVALID_INPUT", "sessionContext", "verified context construction is private");
    }
    this.cwd = input.cwd;
    this.agentEnv = input.agentEnv;
    this.agentEnvJson = input.agentEnvJson;
    this.contextDigest = input.contextDigest;
    this.#cwdBytes = Buffer.from(input.cwdBytes);
    this.#agentEnvJsonBytes = Buffer.from(input.agentEnvJsonBytes);
    Object.freeze(this);
  }

  get cwdBytes(): Buffer {
    return Buffer.from(this.#cwdBytes);
  }

  get agentEnvJsonBytes(): Buffer {
    return Buffer.from(this.#agentEnvJsonBytes);
  }
}

Object.freeze(VerifiedCanonicalSessionContextV1.prototype);

function invalid(
  code: SessionContextV1ValidationErrorCode,
  path: string,
  message: string,
  cause?: unknown,
): SessionContextV1ValidationError {
  return new SessionContextV1ValidationError(code, path, message, { cause });
}

function exactRecord(
  value: unknown,
  expectedKeys: readonly string[],
  path: string,
): Readonly<Record<string, unknown>> {
  if (
    value === null || typeof value !== "object" || Array.isArray(value) || utilTypes.isProxy(value)
  ) {
    throw invalid("INVALID_INPUT", path, "must be a plain object with the exact declared fields");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw invalid("INVALID_INPUT", path, "must be a plain object with the exact declared fields");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.some((key) => typeof key !== "string")) {
    throw invalid("INVALID_INPUT", path, "must not contain symbol fields");
  }
  const actual = [...keys as string[]].sort();
  const expected = [...expectedKeys].sort();
  if (actual.length !== expected.length || actual.some((key, index) => key !== expected[index])) {
    throw invalid("INVALID_INPUT", path, "must contain exactly the declared fields");
  }

  const record: Record<string, unknown> = Object.create(null) as Record<string, unknown>;
  for (const key of expectedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw invalid(
        "INVALID_INPUT",
        `${path}.${key}`,
        "must be an enumerable data property",
      );
    }
    record[key] = descriptor.value;
  }
  return Object.freeze(record);
}

function field(record: Readonly<Record<string, unknown>>, key: string): unknown {
  return record[key];
}

function assertWellFormedUnicode(value: string, path: string): void {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) {
        throw invalid("INVALID_INPUT", path, "must contain only Unicode scalar values");
      }
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      throw invalid("INVALID_INPUT", path, "must contain only Unicode scalar values");
    }
  }
}

function validatedCwd(value: unknown, path: string): { readonly text: string; readonly bytes: Buffer } {
  if (typeof value !== "string") {
    throw invalid("INVALID_INPUT", path, "must be a primitive string");
  }
  if (value.length > CWD_MAX_BYTES) {
    throw invalid("LIMIT_EXCEEDED", path, `must contain at most ${CWD_MAX_BYTES} UTF-8 bytes`);
  }
  assertWellFormedUnicode(value, path);
  if (value.includes("\0")) {
    throw invalid("INVALID_INPUT", path, "must not contain NUL");
  }
  const byteLength = Buffer.byteLength(value, "utf8");
  if (byteLength === 0) {
    throw invalid("INVALID_INPUT", path, "must not be empty");
  }
  if (byteLength > CWD_MAX_BYTES) {
    throw invalid("LIMIT_EXCEEDED", path, `must contain at most ${CWD_MAX_BYTES} UTF-8 bytes`);
  }
  const bytes = Buffer.from(value, "utf8");
  if (value !== "/workspace") {
    if (!value.startsWith("/workspace/")) {
      throw invalid("INVALID_INPUT", path, "must be /workspace or its canonical descendant");
    }
    const segments = value.slice("/workspace/".length).split("/");
    if (segments.some((segment) => segment.length === 0 || segment === "." || segment === "..")) {
      throw invalid("INVALID_INPUT", path, "must not contain empty, dot, or dot-dot segments");
    }
  }
  return Object.freeze({ text: value, bytes });
}

interface AgentEnvEntry {
  readonly key: string;
  readonly keyBytes: Buffer;
  readonly value: string;
}

function validatedAgentEnv(value: unknown, path: string): readonly AgentEnvEntry[] {
  if (
    value === null || typeof value !== "object" || Array.isArray(value) || utilTypes.isProxy(value)
  ) {
    throw invalid("INVALID_INPUT", path, "must be a plain object of string entries");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw invalid("INVALID_INPUT", path, "must be a plain object of string entries");
  }
  const keys = Reflect.ownKeys(value);
  if (keys.some((key) => typeof key !== "string")) {
    throw invalid("INVALID_INPUT", path, "must not contain symbol entries");
  }
  if (keys.length > AGENT_ENV_MAX_ENTRIES) {
    throw invalid(
      "LIMIT_EXCEEDED",
      path,
      `must contain at most ${AGENT_ENV_MAX_ENTRIES} entries`,
    );
  }

  const entries: AgentEnvEntry[] = [];
  let canonicalByteLength = 2; // opening and closing object braces
  for (const key of keys as string[]) {
    if (key.length > AGENT_ENV_JSON_MAX_BYTES) {
      throw invalid(
        "LIMIT_EXCEEDED",
        path,
        `canonical JSON must contain at most ${AGENT_ENV_JSON_MAX_BYTES} UTF-8 bytes`,
      );
    }
    if (!AGENT_ENV_KEY.test(key)) {
      throw invalid(
        "INVALID_INPUT",
        `${path}.key`,
        "must match the frozen ASCII environment-key grammar",
      );
    }
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw invalid(
        "INVALID_INPUT",
        `${path}.value`,
        "every entry must be an enumerable data property",
      );
    }
    if (typeof descriptor.value !== "string") {
      throw invalid("INVALID_INPUT", `${path}.value`, "every value must be a primitive string");
    }
    if (descriptor.value.length > AGENT_ENV_JSON_MAX_BYTES) {
      throw invalid(
        "LIMIT_EXCEEDED",
        path,
        `canonical JSON must contain at most ${AGENT_ENV_JSON_MAX_BYTES} UTF-8 bytes`,
      );
    }
    assertWellFormedUnicode(descriptor.value, `${path}.value`);
    if (descriptor.value.includes("\0")) {
      throw invalid("INVALID_INPUT", `${path}.value`, "values must not contain NUL");
    }
    canonicalByteLength += (entries.length === 0 ? 0 : 1) + key.length + 3 +
      canonicalJsonStringByteLength(descriptor.value);
    if (canonicalByteLength > AGENT_ENV_JSON_MAX_BYTES) {
      throw invalid(
        "LIMIT_EXCEEDED",
        path,
        `canonical JSON must contain at most ${AGENT_ENV_JSON_MAX_BYTES} UTF-8 bytes`,
      );
    }
    entries.push(Object.freeze({
      key,
      keyBytes: Buffer.from(key, "ascii"),
      value: descriptor.value,
    }));
  }
  entries.sort((left, right) => Buffer.compare(left.keyBytes, right.keyBytes));
  return Object.freeze(entries);
}

function canonicalJsonStringByteLength(value: string): number {
  let byteLength = 2; // opening and closing quotes
  for (const scalar of value) {
    const codePoint = scalar.codePointAt(0)!;
    if (scalar === '"' || scalar === "\\") {
      byteLength += 2;
    } else if (codePoint < 0x20) {
      byteLength += 6;
    } else {
      byteLength += Buffer.byteLength(scalar, "utf8");
    }
  }
  return byteLength;
}

function canonicalJsonString(value: string): string {
  let result = '"';
  for (const scalar of value) {
    const codePoint = scalar.codePointAt(0)!;
    if (scalar === '"') {
      result += '\\"';
    } else if (scalar === "\\") {
      result += "\\\\";
    } else if (codePoint < 0x20) {
      result += `\\u00${codePoint.toString(16).padStart(2, "0")}`;
    } else {
      result += scalar;
    }
  }
  return `${result}"`;
}

function canonicalAgentEnv(
  entries: readonly AgentEnvEntry[],
  path: string,
): {
  readonly snapshot: Readonly<Record<string, string>>;
  readonly json: string;
  readonly bytes: Buffer;
} {
  const snapshot = Object.create(null) as Record<string, string>;
  let json = "{";
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    if (index > 0) json += ",";
    json += `"${entry.key}":${canonicalJsonString(entry.value)}`;
    snapshot[entry.key] = entry.value;
  }
  json += "}";
  const bytes = Buffer.from(json, "utf8");
  if (bytes.byteLength > AGENT_ENV_JSON_MAX_BYTES) {
    throw invalid(
      "LIMIT_EXCEEDED",
      path,
      `canonical JSON must contain at most ${AGENT_ENV_JSON_MAX_BYTES} UTF-8 bytes`,
    );
  }
  return Object.freeze({ snapshot: Object.freeze(snapshot), json, bytes });
}

function contextDigest(cwdBytes: Uint8Array, agentEnvJsonBytes: Uint8Array): SessionContextV1Digest {
  const cwdLength = Buffer.allocUnsafe(4);
  cwdLength.writeUInt32BE(cwdBytes.byteLength);
  const envLength = Buffer.allocUnsafe(4);
  envLength.writeUInt32BE(agentEnvJsonBytes.byteLength);
  return crypto
    .createHash("sha256")
    .update(Buffer.from(SESSION_CONTEXT_DOMAIN, "ascii"))
    .update(Buffer.from([0]))
    .update(cwdLength)
    .update(cwdBytes)
    .update(envLength)
    .update(agentEnvJsonBytes)
    .digest("hex") as SessionContextV1Digest;
}

function buildCanonicalSessionContext(
  cwd: { readonly text: string; readonly bytes: Buffer },
  env: {
    readonly snapshot: Readonly<Record<string, string>>;
    readonly json: string;
    readonly bytes: Buffer;
  },
): CanonicalSessionContextV1 {
  return new VerifiedCanonicalSessionContextV1(
    VERIFIED_CONTEXT_CONSTRUCTOR_TOKEN,
    {
      cwd: cwd.text,
      cwdBytes: cwd.bytes,
      agentEnv: env.snapshot,
      agentEnvJson: env.json,
      agentEnvJsonBytes: env.bytes,
      contextDigest: contextDigest(cwd.bytes, env.bytes),
    },
  );
}

/**
 * Validate semantic Session context and derive its one canonical v1 byte form.
 * The caller supplies only cwd and agent-authored environment values; no
 * coercion, accessor, toJSON, locale ordering, or Unicode normalization occurs.
 */
export function canonicalSessionContextV1(input: unknown): CanonicalSessionContextV1 {
  const root = exactRecord(input, ["cwd", "agentEnv"], "sessionContext");
  const cwd = validatedCwd(field(root, "cwd"), "sessionContext.cwd");
  const entries = validatedAgentEnv(field(root, "agentEnv"), "sessionContext.agentEnv");
  const env = canonicalAgentEnv(entries, "sessionContext.agentEnv");
  return buildCanonicalSessionContext(cwd, env);
}

function copiedByteSource(value: unknown, path: string, maximumBytes: number): Buffer {
  if (
    value === null || typeof value !== "object" || utilTypes.isProxy(value) ||
    !utilTypes.isUint8Array(value) ||
    (Object.getPrototypeOf(value) !== Uint8Array.prototype &&
      Object.getPrototypeOf(value) !== Buffer.prototype)
  ) {
    throw invalid("INVALID_BYTE_SOURCE", path, "must be a Buffer or plain Uint8Array");
  }
  let backing: unknown;
  let resizable: boolean;
  try {
    backing = Reflect.apply(TYPED_ARRAY_BUFFER_GETTER, value, []);
    resizable = utilTypes.isArrayBuffer(backing) &&
      Reflect.apply(ARRAY_BUFFER_RESIZABLE_GETTER, backing, []) === true;
  } catch (error) {
    throw invalid(
      "INVALID_BYTE_SOURCE",
      path,
      "must have an intact fixed-length, non-shared ArrayBuffer backing store",
      error,
    );
  }
  if (!utilTypes.isArrayBuffer(backing) || resizable) {
    throw invalid(
      "INVALID_BYTE_SOURCE",
      path,
      "must have a fixed-length, non-shared ArrayBuffer backing store",
    );
  }
  let byteLength: number;
  try {
    byteLength = Reflect.apply(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
  } catch (error) {
    throw invalid(
      "INVALID_BYTE_SOURCE",
      path,
      "must have an intact Uint8Array backing store",
      error,
    );
  }
  if (byteLength > maximumBytes) {
    throw invalid("LIMIT_EXCEEDED", path, `must contain at most ${maximumBytes} bytes`);
  }
  const copy = new Uint8Array(byteLength);
  try {
    Uint8Array.prototype.set.call(copy, value);
  } catch (error) {
    throw invalid("INVALID_BYTE_SOURCE", path, "could not copy the byte source", error);
  }
  return Buffer.from(copy.buffer, copy.byteOffset, copy.byteLength);
}

function fatalUtf8(bytes: Buffer, path: string): string {
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    throw invalid("NON_CANONICAL_ENCODING", path, "must not begin with a UTF-8 BOM");
  }
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: false }).decode(bytes);
  } catch (error) {
    throw invalid("INVALID_UTF8", path, "must contain well-formed UTF-8", error);
  }
}

function parsedJson(text: string, path: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    // Native JSON errors are deliberately not attached: some runtimes include
    // source fragments, and environment bytes must never leak through errors.
    throw invalid("INVALID_JSON", path, "must contain valid JSON");
  }
}

/**
 * Re-validate persisted cwd and agent-env bytes. Semantic parsing is not
 * acceptance: both fields require fixed-length, non-shared backing, are
 * re-encoded, and must equal the original bytes.
 */
export function parseCanonicalSessionContextV1(input: unknown): CanonicalSessionContextV1 {
  const root = exactRecord(
    input,
    ["cwdBytes", "agentEnvJsonBytes"],
    "sessionContextBytes",
  );
  const suppliedCwdBytes = copiedByteSource(
    field(root, "cwdBytes"),
    "sessionContextBytes.cwdBytes",
    CWD_MAX_BYTES,
  );
  const suppliedEnvBytes = copiedByteSource(
    field(root, "agentEnvJsonBytes"),
    "sessionContextBytes.agentEnvJsonBytes",
    AGENT_ENV_JSON_MAX_BYTES,
  );

  const cwdText = fatalUtf8(suppliedCwdBytes, "sessionContextBytes.cwdBytes");
  if (!Buffer.from(cwdText, "utf8").equals(suppliedCwdBytes)) {
    throw invalid(
      "NON_CANONICAL_ENCODING",
      "sessionContextBytes.cwdBytes",
      "must use the exact canonical UTF-8 encoding",
    );
  }
  const cwd = validatedCwd(cwdText, "sessionContextBytes.cwdBytes");

  const envText = fatalUtf8(suppliedEnvBytes, "sessionContextBytes.agentEnvJsonBytes");
  const parsed = parsedJson(envText, "sessionContextBytes.agentEnvJsonBytes");
  const entries = validatedAgentEnv(parsed, "sessionContextBytes.agentEnvJsonBytes");
  const env = canonicalAgentEnv(entries, "sessionContextBytes.agentEnvJsonBytes");
  if (!env.bytes.equals(suppliedEnvBytes)) {
    throw invalid(
      "NON_CANONICAL_ENCODING",
      "sessionContextBytes.agentEnvJsonBytes",
      "must use the exact canonical v1 encoding",
    );
  }
  return buildCanonicalSessionContext(cwd, env);
}
