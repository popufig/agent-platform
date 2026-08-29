/**
 * Narrow developer-Web transport for a separately composed message capability.
 *
 * This module is not SESSION_MESSAGE authority. The injected capability must
 * re-authorize the exact Session selector on every call and owns one-use
 * delivery handles, the sixty-second handle lifetime, one-active-Turn
 * serialization, committed Transcript authority, and cancellation fencing.
 * The composition root must map exact paths to the closed operation enum before
 * calling this adapter. No historical Fleet capability is accepted here.
 */
import { timingSafeEqual } from "node:crypto";
import type * as http from "node:http";

import {
  REGISTRY_WEB_MAX_COMMITTED_TRANSCRIPT_MESSAGES,
  REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES,
  REGISTRY_WEB_MAX_SESSION_TRANSCRIPT_BYTES,
} from "./registry-web-wire-limits.ts";

// Six-byte JSON escapes for every one-byte scalar still fit with selectors.
const MAX_BODY_BYTES = 64 * 1_024;
const MAX_MESSAGE_BYTES = 8_192;
const MAX_ASSISTANT_MESSAGE_BYTES = 256 * 1_024;
const MAX_HANDLE_TTL_MS = 60_000n;
const MAX_OPAQUE_BYTES = 1_024;
const MAX_RESULT_ARRAY_ITEMS = 10_000;
const MAX_RESULT_DEPTH = 16;
const MAX_RESULT_NODES = 100_000;
const MAX_RESULT_STRING_BYTES = 64 * 1_024;
const MAX_DATE_MILLISECONDS = 8_640_000_000_000_000n;
const MAX_IDENTITY_MILLISECONDS = 9_223_372_036_854_775_807n;
const PLATFORM_ID = /^(agt|cnv|ses)_[A-Za-z0-9_-]{22}$/;
const PREVIEW_MESSAGE_ID = /^pmm_[A-Za-z0-9_-]{22}$/;
const PREVIEW_TURN_ID = /^pmt_[A-Za-z0-9_-]{22}$/;
const EXPECTED_AUTHORIZATION = /^Bearer [A-Za-z0-9_-]{43}$/;
const TEXT_ENCODER = new TextEncoder();
const JSON_TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

const CSP = [
  "default-src 'none'",
  "base-uri 'none'",
  "connect-src 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "img-src 'self' data:",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
].join("; ");

export const REGISTRY_WEB_MESSAGE_OPERATIONS = Object.freeze([
  "PREPARE",
  "DELIVER",
  "LIST_TRANSCRIPT",
  "ABORT",
] as const);

export type RegistryWebMessageOperation =
  (typeof REGISTRY_WEB_MESSAGE_OPERATIONS)[number];

export type RegistryWebMessageJsonValue =
  | null
  | boolean
  | number
  | string
  | readonly RegistryWebMessageJsonValue[]
  | Readonly<{ readonly [key: string]: RegistryWebMessageJsonValue }>;

export interface RegistryWebMessageSelector {
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
}

export interface RegistryWebPrepareMessageInput extends RegistryWebMessageSelector {
  readonly text: string;
}

export interface RegistryWebDeliverMessageInput extends RegistryWebMessageSelector {
  readonly deliveryHandle: string;
}

export type RegistryWebTranscriptInput = RegistryWebMessageSelector;

export type RegistryWebTurnStreamInput = RegistryWebMessageSelector;

export interface RegistryWebAbortTurnInput extends RegistryWebMessageSelector {
  readonly turnId: string;
}

export interface RegistryWebPreparedMessage {
  readonly deliveryHandle: string;
  readonly expiresAtMs: bigint;
}

export interface RegistryWebDeliveredMessage {
  readonly turnId: string;
}

export interface RegistryWebCommittedTranscriptMessage {
  readonly id: string;
  readonly turnId: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly createdAtMs: string;
  readonly durable: true;
}

export interface RegistryWebCommittedTranscript extends RegistryWebMessageSelector {
  readonly messages: readonly RegistryWebCommittedTranscriptMessage[];
  readonly activeTurn: Readonly<{
    readonly turnId: string;
    readonly userMessageId: string;
    readonly state: "RUNNING";
  }> | null;
}

export interface RegistryWebAbortResult {
  readonly turnId: string;
}

/**
 * Composition-private authority injected by the final Web root.
 *
 * Every method must independently authenticate/authorize the exact selector.
 * `prepareMessage` must mint a selector-bound, actor-bound, byte-bound,
 * single-use handle expiring no later than sixty seconds. `deliverMessage`
 * receives only that opaque handle, resolves its retained exact selector and
 * byte binding, consumes it atomically, and returns BUSY without mutation when
 * the Session has an active Turn or bounded preview capacity is exhausted.
 * Transcript entries are committed authority;
 * stream-only events are explicitly provisional and must never be fed back as
 * committed history. `abortTurn` is a fenced request, not proof that the Turn
 * has already stopped.
 */
export interface RegistryWebMessageCapability {
  prepareMessage(input: RegistryWebPrepareMessageInput): Promise<RegistryWebPreparedMessage>;
  deliverMessage(input: RegistryWebDeliverMessageInput): Promise<RegistryWebDeliveredMessage>;
  listCommittedTranscript(
    input: RegistryWebTranscriptInput,
  ): Promise<RegistryWebCommittedTranscript>;
  subscribeTurn(
    input: RegistryWebTurnStreamInput,
    signal: AbortSignal,
  ): AsyncIterable<RegistryWebMessageJsonValue>;
  abortTurn(input: RegistryWebAbortTurnInput): Promise<RegistryWebAbortResult>;
}

export type RegistryWebMessageCapabilityErrorCode =
  | "INVALID_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "BUSY"
  | "CONFLICT"
  | "HANDLE_EXPIRED"
  | "HANDLE_REPLAY"
  | "COMMIT_OUTCOME_UNKNOWN"
  | "UNAVAILABLE";

/** Typed, non-secret error channel exposed by the injected capability. */
export class RegistryWebMessageCapabilityError extends Error {
  constructor(readonly code: RegistryWebMessageCapabilityErrorCode) {
    super(code);
    this.name = "RegistryWebMessageCapabilityError";
  }
}

export interface RegistryWebMessageHttpAdapterOptions {
  readonly capability: RegistryWebMessageCapability;
  readonly expectedHost: string;
  readonly expectedOrigin: string;
  readonly expectedAuthorization: string;
  readonly identityExpiresAtMs: bigint;
  readonly clock?: () => number;
}

export interface RegistryWebMessageHttpAdapter {
  dispatch(
    operation: RegistryWebMessageOperation,
    routeSessionId: string,
    request: http.IncomingMessage,
    response: http.ServerResponse,
  ): Promise<void>;
  authorizeEventStreamRequest(
    routeSessionId: string,
    request: http.IncomingMessage,
    response: http.ServerResponse,
  ): RegistryWebTurnStreamInput | null;
}

class RegistryWebMessageHttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly allow?: string,
  ) {
    super(message);
    this.name = "RegistryWebMessageHttpError";
  }
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(result);
}

function success(data: unknown): Readonly<Record<string, unknown>> {
  return exactRecord([
    ["ok", true],
    ["data", data],
  ]);
}

function failure(code: string, message: string): Readonly<Record<string, unknown>> {
  return exactRecord([
    ["ok", false],
    ["error", exactRecord([
      ["code", code],
      ["message", message],
    ])],
  ]);
}

function isUnicodeScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      if (index + 1 >= value.length) return false;
      const next = value.charCodeAt(index + 1);
      if (next < 0xdc00 || next > 0xdfff) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function boundedText(
  value: unknown,
  minimumBytes: number,
  maximumBytes: number,
  label: string,
  code: "INVALID_INPUT" | "INVALID_QUERY" = "INVALID_INPUT",
): string {
  if (
    typeof value !== "string" || value.includes("\0") ||
    !isUnicodeScalarText(value)
  ) {
    throw new RegistryWebMessageHttpError(400, code, `${label} must be canonical text`);
  }
  const bytes = TEXT_ENCODER.encode(value).byteLength;
  if (bytes < minimumBytes || bytes > maximumBytes) {
    throw new RegistryWebMessageHttpError(
      400,
      code,
      `${label} must contain ${minimumBytes}..${maximumBytes} UTF-8 bytes`,
    );
  }
  return value;
}

function platformId(
  value: unknown,
  prefix: "agt" | "cnv" | "ses",
  code: "INVALID_INPUT" | "INVALID_QUERY",
): string {
  if (
    typeof value !== "string" || !PLATFORM_ID.test(value) ||
    !value.startsWith(`${prefix}_`)
  ) {
    throw new RegistryWebMessageHttpError(400, code, `${prefix} id is not canonical`);
  }
  return value;
}

function plainJsonRecord(
  value: unknown,
  keys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" || value === null || Array.isArray(value) ||
    Object.getPrototypeOf(value) !== Object.prototype
  ) {
    throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "JSON body must be an object");
  }
  const actual = Object.keys(value);
  if (
    actual.length !== keys.length ||
    actual.some((key) => !keys.includes(key)) ||
    keys.some((key) => !Object.hasOwn(value, key))
  ) {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_INPUT",
      `JSON body must contain exactly ${keys.join(", ")}`,
    );
  }
  return value as Readonly<Record<string, unknown>>;
}

function exactCapabilityRecord(
  value: unknown,
  keys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" || value === null || Array.isArray(value) ||
    (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null)
  ) {
    throw new TypeError("Capability returned a non-record result");
  }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.some((key) => typeof key !== "string")) {
    throw new TypeError("Capability returned a malformed result");
  }
  const actual = ownKeys as string[];
  if (
    actual.length !== keys.length ||
    actual.some((key) => !keys.includes(key)) ||
    keys.some((key) => {
      const descriptor = descriptors[key];
      return descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true;
    })
  ) {
    throw new TypeError("Capability returned a malformed result");
  }
  return value as Readonly<Record<string, unknown>>;
}

function currentTime(clock: () => number): bigint {
  const value = clock();
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError("Registry Web clock must return a non-negative safe integer");
  }
  return BigInt(value);
}

function validateOptions(options: RegistryWebMessageHttpAdapterOptions): {
  readonly capability: RegistryWebMessageCapability;
  readonly expectedHost: string;
  readonly expectedOrigin: string;
  readonly expectedAuthorization: string;
  readonly identityExpiresAtMs: bigint;
  readonly clock: () => number;
} {
  if (
    typeof options !== "object" || options === null ||
    typeof options.capability !== "object" || options.capability === null
  ) {
    throw new TypeError("Registry Web message capability is required");
  }
  for (const name of [
    "prepareMessage",
    "deliverMessage",
    "listCommittedTranscript",
    "subscribeTurn",
    "abortTurn",
  ] as const) {
    if (typeof options.capability[name] !== "function") {
      throw new TypeError(`Registry Web message capability.${name} is required`);
    }
  }
  if (
    typeof options.expectedHost !== "string" || options.expectedHost.length < 1 ||
    options.expectedHost.length > 255 || /[\0\r\n\s/@]/.test(options.expectedHost)
  ) {
    throw new TypeError("Registry Web message expectedHost is invalid");
  }
  let origin: URL;
  try {
    origin = new URL(options.expectedOrigin);
  } catch {
    throw new TypeError("Registry Web message expectedOrigin is invalid");
  }
  if (
    (origin.protocol !== "http:" && origin.protocol !== "https:") ||
    origin.origin !== options.expectedOrigin || origin.username !== "" || origin.password !== "" ||
    origin.pathname !== "/" || origin.search !== "" || origin.hash !== "" ||
    origin.host !== options.expectedHost
  ) {
    throw new TypeError("Registry Web message expectedOrigin and expectedHost must be canonical and equal");
  }
  if (
    typeof options.expectedAuthorization !== "string" ||
    !EXPECTED_AUTHORIZATION.test(options.expectedAuthorization)
  ) {
    throw new TypeError("Registry Web message expectedAuthorization must be one exact boot bearer token");
  }
  const clock = options.clock ?? Date.now;
  const identityExpiresAtMs = options.identityExpiresAtMs;
  if (
    typeof identityExpiresAtMs !== "bigint" || identityExpiresAtMs < 0n ||
    identityExpiresAtMs > MAX_IDENTITY_MILLISECONDS
  ) {
    throw new TypeError("Registry Web message identity expiry is invalid");
  }
  if (identityExpiresAtMs <= currentTime(clock)) {
    throw new TypeError("Registry Web message identity is already expired");
  }
  return Object.freeze({
    capability: options.capability,
    expectedHost: options.expectedHost,
    expectedOrigin: options.expectedOrigin,
    expectedAuthorization: options.expectedAuthorization,
    identityExpiresAtMs,
    clock,
  });
}

function rawHeaderValues(request: http.IncomingMessage, target: string): readonly string[] {
  const values: string[] = [];
  for (let index = 0; index < request.rawHeaders.length; index += 2) {
    const name = request.rawHeaders[index];
    const value = request.rawHeaders[index + 1];
    if (name !== undefined && value !== undefined && name.toLowerCase() === target) {
      values.push(value);
    }
  }
  return values;
}

function exactRawHeader(
  request: http.IncomingMessage,
  name: string,
  expected: string,
): boolean {
  const values = rawHeaderValues(request, name);
  return values.length === 1 && values[0] === expected;
}

function exactSecretHeader(
  request: http.IncomingMessage,
  name: string,
  expected: string,
): boolean {
  const values = rawHeaderValues(request, name);
  if (values.length !== 1) return false;
  const actualBytes = Buffer.from(values[0]!, "utf8");
  const expectedBytes = Buffer.from(expected, "utf8");
  return actualBytes.byteLength === expectedBytes.byteLength &&
    timingSafeEqual(actualBytes, expectedBytes);
}

function canonicalRequestUrl(request: http.IncomingMessage, origin: string): URL {
  const requestTarget = request.url;
  if (
    requestTarget === undefined || !requestTarget.startsWith("/") ||
    requestTarget.startsWith("//") || requestTarget.includes("#")
  ) {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_REQUEST_TARGET",
      "Request target is not canonical",
    );
  }
  let url: URL;
  try {
    url = new URL(requestTarget, origin);
  } catch {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_REQUEST_TARGET",
      "Request target is not canonical",
    );
  }
  if (
    url.origin !== origin || url.username !== "" || url.password !== "" || url.hash !== "" ||
    `${url.pathname}${url.search}` !== requestTarget ||
    (url.search !== "" && url.search !== `?${url.searchParams.toString()}`)
  ) {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_REQUEST_TARGET",
      "Request target is not canonical",
    );
  }
  return url;
}

function requireNoTokenQuery(url: URL): void {
  for (const key of url.searchParams.keys()) {
    const folded = key.toLowerCase();
    if (
      folded === "token" || folded === "access_token" || folded === "authorization" ||
      folded === "bearer"
    ) {
      throw new RegistryWebMessageHttpError(
        400,
        "TOKEN_IN_QUERY_REJECTED",
        "Credentials are not accepted in the request target",
      );
    }
  }
}

function requireNoQuery(url: URL): void {
  if (url.search !== "") {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_QUERY",
      "This operation does not accept query parameters",
    );
  }
}

function exactQuery(url: URL, allowed: readonly string[]): ReadonlyMap<string, string> {
  const values = new Map<string, string>();
  for (const [key, value] of url.searchParams) {
    if (!allowed.includes(key) || values.has(key)) {
      throw new RegistryWebMessageHttpError(
        400,
        "INVALID_QUERY",
        "Query parameters are unknown or repeated",
      );
    }
    values.set(key, value);
  }
  return values;
}

function requireMethod(
  request: http.IncomingMessage,
  expected: "GET" | "POST",
): void {
  if (request.method !== expected) {
    throw new RegistryWebMessageHttpError(
      405,
      "METHOD_NOT_ALLOWED",
      "Method not allowed",
      expected,
    );
  }
}

function requireNoExpectation(request: http.IncomingMessage): void {
  if (rawHeaderValues(request, "expect").length !== 0) {
    throw new RegistryWebMessageHttpError(
      417,
      "EXPECTATION_FAILED",
      "Request expectations are not accepted",
    );
  }
}

function requireMutationHeaders(
  request: http.IncomingMessage,
  expectedOrigin: string,
): number {
  if (!exactRawHeader(request, "origin", expectedOrigin)) {
    throw new RegistryWebMessageHttpError(
      403,
      "ORIGIN_REJECTED",
      "Exact same-origin mutation required",
    );
  }
  if (!exactRawHeader(request, "content-type", "application/json")) {
    throw new RegistryWebMessageHttpError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Content-Type must be application/json",
    );
  }
  if (rawHeaderValues(request, "content-encoding").length !== 0) {
    throw new RegistryWebMessageHttpError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Encoded request bodies are not accepted",
    );
  }
  if (rawHeaderValues(request, "transfer-encoding").length !== 0) {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_BODY",
      "Transfer-Encoding request bodies are not accepted",
    );
  }
  const values = rawHeaderValues(request, "content-length");
  if (values.length !== 1 || !/^(0|[1-9][0-9]*)$/.test(values[0]!)) {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_BODY",
      "One canonical Content-Length is required",
    );
  }
  const length = Number(values[0]);
  if (!Number.isSafeInteger(length) || length > MAX_BODY_BYTES) {
    throw new RegistryWebMessageHttpError(
      413,
      "BODY_TOO_LARGE",
      `JSON body exceeds ${MAX_BODY_BYTES} bytes`,
    );
  }
  return length;
}

function requireBodylessRead(request: http.IncomingMessage): void {
  if (
    rawHeaderValues(request, "content-length").length !== 0 ||
    rawHeaderValues(request, "transfer-encoding").length !== 0 ||
    rawHeaderValues(request, "content-encoding").length !== 0 ||
    rawHeaderValues(request, "content-type").length !== 0
  ) {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_BODY",
      "Read operations do not accept a request body",
    );
  }
}

function parseJsonStringEnd(text: string, start: number): number {
  let index = start + 1;
  while (index < text.length) {
    const unit = text.charCodeAt(index);
    if (unit === 0x22) return index + 1;
    if (unit === 0x5c) {
      index += 1;
      if (index >= text.length) break;
      if (text[index] === "u") {
        if (!/^[0-9A-Fa-f]{4}$/.test(text.slice(index + 1, index + 5))) break;
        index += 5;
        continue;
      }
    } else if (unit < 0x20) {
      break;
    }
    index += 1;
  }
  throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
}

function skipJsonWhitespace(text: string, start: number): number {
  let index = start;
  while (index < text.length && /[\u0009\u000a\u000d\u0020]/.test(text[index]!)) {
    index += 1;
  }
  return index;
}

/** Validate JSON grammar while rejecting duplicate object member names. */
function scanJsonValue(text: string, start: number, depth = 0): number {
  if (depth > 32) {
    throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "JSON nesting is too deep");
  }
  let index = skipJsonWhitespace(text, start);
  const first = text[index];
  if (first === '"') return parseJsonStringEnd(text, index);
  if (first === "[") {
    index = skipJsonWhitespace(text, index + 1);
    if (text[index] === "]") return index + 1;
    for (;;) {
      index = skipJsonWhitespace(text, scanJsonValue(text, index, depth + 1));
      if (text[index] === "]") return index + 1;
      if (text[index] !== ",") break;
      index = skipJsonWhitespace(text, index + 1);
    }
    throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
  }
  if (first === "{") {
    const keys = new Set<string>();
    index = skipJsonWhitespace(text, index + 1);
    if (text[index] === "}") return index + 1;
    for (;;) {
      if (text[index] !== '"') break;
      const keyEnd = parseJsonStringEnd(text, index);
      let key: string;
      try {
        key = JSON.parse(text.slice(index, keyEnd)) as string;
      } catch {
        throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
      }
      if (keys.has(key)) {
        throw new RegistryWebMessageHttpError(
          400,
          "INVALID_JSON",
          "JSON object member names must be unique",
        );
      }
      keys.add(key);
      index = skipJsonWhitespace(text, keyEnd);
      if (text[index] !== ":") break;
      index = skipJsonWhitespace(text, scanJsonValue(text, index + 1, depth + 1));
      if (text[index] === "}") return index + 1;
      if (text[index] !== ",") break;
      index = skipJsonWhitespace(text, index + 1);
    }
    throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
  }
  const rest = text.slice(index);
  const primitive = /^(?:true|false|null|-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)/.exec(rest);
  if (primitive === null) {
    throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
  }
  return index + primitive[0].length;
}

async function readJsonBody(
  request: http.IncomingMessage,
  declaredLength: number,
): Promise<unknown> {
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const value of request) {
    const chunk = Buffer.isBuffer(value) ? value : Buffer.from(value);
    length += chunk.byteLength;
    if (length > MAX_BODY_BYTES) {
      request.resume();
      throw new RegistryWebMessageHttpError(
        413,
        "BODY_TOO_LARGE",
        `JSON body exceeds ${MAX_BODY_BYTES} bytes`,
      );
    }
    chunks.push(chunk);
  }
  if (declaredLength !== length) {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_BODY",
      "Request body length did not match Content-Length",
    );
  }
  let text: string;
  try {
    text = JSON_TEXT_DECODER.decode(Buffer.concat(chunks, length));
  } catch {
    throw new RegistryWebMessageHttpError(
      400,
      "INVALID_JSON",
      "Request body is not canonical UTF-8 JSON",
    );
  }
  const end = skipJsonWhitespace(text, scanJsonValue(text, 0));
  if (end !== text.length) {
    throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new RegistryWebMessageHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
  }
}

function selectorFromValues(
  conversationId: unknown,
  agentId: unknown,
  routeSessionId: unknown,
  code: "INVALID_INPUT" | "INVALID_QUERY",
): RegistryWebMessageSelector {
  return exactRecord<RegistryWebMessageSelector>([
    ["conversationId", platformId(conversationId, "cnv", code)],
    ["agentId", platformId(agentId, "agt", code)],
    ["sessionId", platformId(routeSessionId, "ses", code)],
  ]);
}

function cloneJsonValue(
  value: unknown,
  state: { nodes: number; readonly active: WeakSet<object> },
  depth = 0,
): RegistryWebMessageJsonValue {
  state.nodes += 1;
  if (state.nodes > MAX_RESULT_NODES || depth > MAX_RESULT_DEPTH) {
    throw new TypeError("Capability result exceeds the JSON complexity limit");
  }
  if (value === null || typeof value === "boolean") return value;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new TypeError("Capability returned a non-JSON number");
    return value;
  }
  if (typeof value === "string") {
    if (
      value.includes("\0") || !isUnicodeScalarText(value) ||
      TEXT_ENCODER.encode(value).byteLength > MAX_RESULT_STRING_BYTES
    ) {
      throw new TypeError("Capability returned invalid JSON text");
    }
    return value;
  }
  if (typeof value !== "object") throw new TypeError("Capability returned a non-JSON value");
  if (state.active.has(value)) throw new TypeError("Capability returned cyclic JSON");
  state.active.add(value);
  try {
    if (Array.isArray(value)) {
      if (value.length > MAX_RESULT_ARRAY_ITEMS) {
        throw new TypeError("Capability result array is too large");
      }
      const descriptors = Object.getOwnPropertyDescriptors(value);
      if (Reflect.ownKeys(value).some((key) => typeof key !== "string")) {
        throw new TypeError("Capability returned a malformed JSON array");
      }
      if (
        Object.keys(descriptors).some((key) => {
          if (key === "length") return false;
          if (!/^(0|[1-9][0-9]*)$/.test(key)) return true;
          const index = Number(key);
          const descriptor = descriptors[key];
          return index >= value.length || descriptor === undefined || !("value" in descriptor) ||
            descriptor.enumerable !== true;
        })
      ) {
        throw new TypeError("Capability returned a malformed JSON array");
      }
      const copy: RegistryWebMessageJsonValue[] = [];
      for (let index = 0; index < value.length; index += 1) {
        const descriptor = descriptors[String(index)];
        if (descriptor === undefined || !("value" in descriptor)) {
          throw new TypeError("Capability returned a sparse JSON array");
        }
        copy.push(cloneJsonValue(descriptor.value, state, depth + 1));
      }
      return Object.freeze(copy);
    }
    if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) {
      throw new TypeError("Capability returned a non-plain JSON object");
    }
    const descriptors = Object.getOwnPropertyDescriptors(value);
    if (Reflect.ownKeys(value).some((key) => typeof key !== "string")) {
      throw new TypeError("Capability returned a malformed JSON object");
    }
    const entries: (readonly [PropertyKey, unknown])[] = [];
    for (const [key, descriptor] of Object.entries(descriptors)) {
      if (!("value" in descriptor) || descriptor.enumerable !== true) {
        throw new TypeError("Capability returned a malformed JSON object");
      }
      if (
        key.includes("\0") || !isUnicodeScalarText(key) ||
        TEXT_ENCODER.encode(key).byteLength > MAX_OPAQUE_BYTES
      ) {
        throw new TypeError("Capability returned an invalid JSON object key");
      }
      entries.push([key, cloneJsonValue(descriptor.value, state, depth + 1)]);
    }
    return exactRecord(entries);
  } finally {
    state.active.delete(value);
  }
}

export interface RegistryWebProvisionalEventEnvelope {
  readonly authority: "PROVISIONAL";
  readonly payload: RegistryWebMessageJsonValue;
}

/** Wrap one stream-only event so it cannot masquerade as committed history. */
export function registryWebMessageProvisionalEvent(
  payload: unknown,
): RegistryWebProvisionalEventEnvelope {
  return exactRecord<RegistryWebProvisionalEventEnvelope>([
    ["authority", "PROVISIONAL"],
    ["payload", cloneJsonValue(payload, { nodes: 0, active: new WeakSet<object>() })],
  ]);
}

function capabilityOpaque(value: unknown, label: string): string {
  try {
    return boundedText(value, 1, MAX_OPAQUE_BYTES, label);
  } catch {
    throw new TypeError(`Capability returned invalid ${label}`);
  }
}

function capabilityPreviewId(
  value: unknown,
  pattern: RegExp,
  label: string,
): string {
  if (typeof value !== "string" || !pattern.test(value)) {
    throw new TypeError(`Capability returned invalid ${label}`);
  }
  return value;
}

function capabilityTranscriptText(
  value: unknown,
  maximumBytes: number,
  label: string,
): string {
  try {
    return boundedText(value, 1, maximumBytes, label);
  } catch {
    throw new TypeError(`Capability returned invalid ${label}`);
  }
}

function capabilityMilliseconds(value: unknown, label: string): string {
  if (
    typeof value !== "string" || !/^(0|[1-9][0-9]*)$/.test(value) ||
    value.length > 16 || BigInt(value) > MAX_DATE_MILLISECONDS
  ) {
    throw new TypeError(`Capability returned invalid ${label}`);
  }
  return value;
}

function exactCapabilityArray(value: unknown, label: string): readonly unknown[] {
  if (!Array.isArray(value) || value.length > MAX_RESULT_ARRAY_ITEMS) {
    throw new TypeError(`Capability returned invalid ${label}`);
  }
  const descriptors = Object.getOwnPropertyDescriptors(value);
  const ownKeys = Reflect.ownKeys(value);
  if (
    ownKeys.length !== value.length + 1 ||
    ownKeys.some((key) => {
      if (key === "length") return false;
      if (typeof key !== "string" || !/^(0|[1-9][0-9]*)$/.test(key)) return true;
      const index = Number(key);
      const descriptor = descriptors[key];
      return index >= value.length || descriptor === undefined || !("value" in descriptor) ||
        descriptor.enumerable !== true;
    })
  ) {
    throw new TypeError(`Capability returned malformed ${label}`);
  }
  const result: unknown[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = descriptors[String(index)];
    if (descriptor === undefined || !("value" in descriptor)) {
      throw new TypeError(`Capability returned sparse ${label}`);
    }
    result.push(descriptor.value);
  }
  return result;
}

function committedTranscriptSnapshot(
  value: unknown,
  selector: RegistryWebTranscriptInput,
): RegistryWebCommittedTranscript {
  const snapshot = exactCapabilityRecord(
    value,
    ["sessionId", "agentId", "conversationId", "messages", "activeTurn"],
  );
  if (
    snapshot.sessionId !== selector.sessionId ||
    snapshot.agentId !== selector.agentId ||
    snapshot.conversationId !== selector.conversationId
  ) {
    throw new TypeError("Capability returned a mismatched committed Transcript selector");
  }

  const seenMessageIds = new Set<string>();
  const transcriptMessages = exactCapabilityArray(
    snapshot.messages,
    "committed Transcript messages",
  );
  if (transcriptMessages.length > REGISTRY_WEB_MAX_COMMITTED_TRANSCRIPT_MESSAGES) {
    throw new TypeError("Capability returned too many committed Transcript messages");
  }
  let aggregateTextBytes = 0;
  const messages = transcriptMessages.map((value, index): RegistryWebCommittedTranscriptMessage => {
    const message = exactCapabilityRecord(
      value,
      ["id", "turnId", "role", "text", "createdAtMs", "durable"],
    );
    const id = capabilityPreviewId(
      message.id,
      PREVIEW_MESSAGE_ID,
      `committed Transcript message ${index} id`,
    );
    if (seenMessageIds.has(id)) {
      throw new TypeError("Capability returned duplicate committed Transcript message ids");
    }
    seenMessageIds.add(id);
    if (message.role !== "user" && message.role !== "assistant") {
      throw new TypeError("Capability returned invalid committed Transcript message role");
    }
    if (message.durable !== true) {
      throw new TypeError("Capability returned a non-durable committed Transcript message");
    }
    const text = capabilityTranscriptText(
      message.text,
      message.role === "user" ? MAX_MESSAGE_BYTES : MAX_ASSISTANT_MESSAGE_BYTES,
      `committed Transcript message ${index} text`,
    );
    const textBytes = TEXT_ENCODER.encode(text).byteLength;
    if (textBytes > REGISTRY_WEB_MAX_SESSION_TRANSCRIPT_BYTES - aggregateTextBytes) {
      throw new TypeError("Capability returned an oversized committed Transcript");
    }
    aggregateTextBytes += textBytes;
    return exactRecord<RegistryWebCommittedTranscriptMessage>([
      ["id", id],
      ["turnId", capabilityPreviewId(
        message.turnId,
        PREVIEW_TURN_ID,
        `committed Transcript message ${index} turnId`,
      )],
      ["role", message.role],
      ["text", text],
      ["createdAtMs", capabilityMilliseconds(
        message.createdAtMs,
        `committed Transcript message ${index} createdAtMs`,
      )],
      ["durable", true],
    ]);
  });

  let activeTurn: RegistryWebCommittedTranscript["activeTurn"] = null;
  if (snapshot.activeTurn !== null) {
    const active = exactCapabilityRecord(
      snapshot.activeTurn,
      ["turnId", "userMessageId", "state"],
    );
    if (active.state !== "RUNNING") {
      throw new TypeError("Capability returned invalid active Turn state");
    }
    activeTurn = exactRecord([
      ["turnId", capabilityPreviewId(active.turnId, PREVIEW_TURN_ID, "active Turn turnId")],
      ["userMessageId", capabilityPreviewId(
        active.userMessageId,
        PREVIEW_MESSAGE_ID,
        "active Turn userMessageId",
      )],
      ["state", "RUNNING"],
    ]);
  }

  return exactRecord<RegistryWebCommittedTranscript>([
    ["sessionId", selector.sessionId],
    ["agentId", selector.agentId],
    ["conversationId", selector.conversationId],
    ["messages", Object.freeze(messages)],
    ["activeTurn", activeTurn],
  ]);
}

function securityHeaders(contentType: string, length: number): http.OutgoingHttpHeaders {
  return {
    "Cache-Control": "no-store, max-age=0",
    "Content-Length": String(length),
    "Content-Security-Policy": CSP,
    "Content-Type": contentType,
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
    "Pragma": "no-cache",
    "Referrer-Policy": "no-referrer",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  };
}

/** Security headers for the fetch-based SSE response owned by the root server. */
export function registryWebMessageEventStreamHeaders(): http.OutgoingHttpHeaders {
  return Object.freeze({
    "Cache-Control": "no-store, no-transform, max-age=0",
    "Content-Security-Policy": CSP,
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
    "Pragma": "no-cache",
    "Referrer-Policy": "no-referrer",
    "X-Accel-Buffering": "no",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
  });
}

function sendJson(
  response: http.ServerResponse,
  status: number,
  body: unknown,
  allow?: string,
): void {
  if (response.destroyed || response.writableEnded) return;
  const bytes = Buffer.from(JSON.stringify(body), "utf8");
  if (bytes.byteLength > REGISTRY_WEB_MAX_JSON_RESPONSE_BYTES) {
    throw new TypeError("Registry Web JSON response exceeded its wire bound");
  }
  response.writeHead(status, {
    ...securityHeaders("application/json; charset=utf-8", bytes.byteLength),
    ...(allow === undefined ? {} : { Allow: allow }),
  });
  response.end(bytes);
}

function sendError(response: http.ServerResponse, error: RegistryWebMessageHttpError): void {
  sendJson(response, error.status, failure(error.code, error.message), error.allow);
}

function mapCapabilityError(
  error: RegistryWebMessageCapabilityError,
): RegistryWebMessageHttpError {
  switch (error.code) {
    case "INVALID_INPUT":
      return new RegistryWebMessageHttpError(400, error.code, "Message operation input was rejected");
    case "UNAUTHENTICATED":
      return new RegistryWebMessageHttpError(401, error.code, "Message authority is not authenticated");
    case "FORBIDDEN":
      return new RegistryWebMessageHttpError(403, error.code, "Message operation is not authorized");
    case "NOT_FOUND":
      return new RegistryWebMessageHttpError(404, error.code, "Authorized message target was not found");
    case "BUSY":
      return new RegistryWebMessageHttpError(
        409,
        error.code,
        "Session is busy or message preview capacity is exhausted",
      );
    case "CONFLICT":
      return new RegistryWebMessageHttpError(409, error.code, "Message operation conflicted");
    case "HANDLE_EXPIRED":
      return new RegistryWebMessageHttpError(409, error.code, "Delivery handle has expired");
    case "HANDLE_REPLAY":
      return new RegistryWebMessageHttpError(409, error.code, "Delivery handle was already consumed");
    case "COMMIT_OUTCOME_UNKNOWN":
      return new RegistryWebMessageHttpError(
        503,
        error.code,
        "The operation may already be durable; refresh authoritative state before retrying",
      );
    case "UNAVAILABLE":
      return new RegistryWebMessageHttpError(503, error.code, "Message authority is unavailable");
  }
}

function mapError(
  error: unknown,
  capabilityWasCalled: boolean,
  operation: RegistryWebMessageOperation,
): RegistryWebMessageHttpError {
  if (error instanceof RegistryWebMessageHttpError) return error;
  if (error instanceof RegistryWebMessageCapabilityError) return mapCapabilityError(error);
  if (
    capabilityWasCalled &&
    (operation === "PREPARE" || operation === "DELIVER" || operation === "ABORT")
  ) {
    return new RegistryWebMessageHttpError(
      503,
      "OUTCOME_UNKNOWN",
      "The operation outcome is unknown; refresh authoritative state before retrying",
    );
  }
  return new RegistryWebMessageHttpError(500, "INTERNAL_ERROR", "Request failed");
}

function requireTransportAccess(
  request: http.IncomingMessage,
  state: ReturnType<typeof validateOptions>,
): void {
  if (!exactRawHeader(request, "host", state.expectedHost)) {
    throw new RegistryWebMessageHttpError(421, "HOST_REJECTED", "Exact canonical Host required");
  }
  if (!exactSecretHeader(request, "authorization", state.expectedAuthorization)) {
    throw new RegistryWebMessageHttpError(401, "UNAUTHENTICATED", "Exact boot bearer token required");
  }
  let now: bigint;
  try {
    now = currentTime(state.clock);
  } catch {
    throw new RegistryWebMessageHttpError(503, "UNAVAILABLE", "Identity clock is unavailable");
  }
  if (now >= state.identityExpiresAtMs) {
    throw new RegistryWebMessageHttpError(401, "IDENTITY_EXPIRED", "Preview identity has expired");
  }
}

/** Create a transport-only adapter; the returned object holds no routing table. */
export function createRegistryWebMessageHttpAdapter(
  options: RegistryWebMessageHttpAdapterOptions,
): RegistryWebMessageHttpAdapter {
  const state = validateOptions(options);

  const dispatch = async (
    operation: RegistryWebMessageOperation,
    routeSessionId: string,
    request: http.IncomingMessage,
    response: http.ServerResponse,
  ): Promise<void> => {
    let capabilityWasCalled = false;
    try {
      if (!REGISTRY_WEB_MESSAGE_OPERATIONS.includes(operation)) {
        throw new RegistryWebMessageHttpError(404, "NOT_FOUND", "Message operation not found");
      }
      requireTransportAccess(request, state);
      requireNoExpectation(request);
      const url = canonicalRequestUrl(request, state.expectedOrigin);
      requireNoTokenQuery(url);
      const sessionId = platformId(routeSessionId, "ses", "INVALID_QUERY");

      if (operation === "PREPARE") {
        requireMethod(request, "POST");
        requireNoQuery(url);
        const length = requireMutationHeaders(request, state.expectedOrigin);
        const body = plainJsonRecord(
          await readJsonBody(request, length),
          ["conversationId", "agentId", "text"],
        );
        const selector = selectorFromValues(
          body.conversationId,
          body.agentId,
          sessionId,
          "INVALID_INPUT",
        );
        const input = exactRecord<RegistryWebPrepareMessageInput>([
          ["conversationId", selector.conversationId],
          ["agentId", selector.agentId],
          ["sessionId", selector.sessionId],
          ["text", boundedText(body.text, 1, MAX_MESSAGE_BYTES, "text")],
        ]);
        capabilityWasCalled = true;
        const rawResult: unknown = await state.capability.prepareMessage(input);
        const result = exactCapabilityRecord(rawResult, ["deliveryHandle", "expiresAtMs"]);
        const deliveryHandle = capabilityOpaque(result.deliveryHandle, "deliveryHandle");
        const completedAtMs = currentTime(state.clock);
        if (
          typeof result.expiresAtMs !== "bigint" || result.expiresAtMs <= completedAtMs ||
          result.expiresAtMs > completedAtMs + MAX_HANDLE_TTL_MS
        ) {
          throw new TypeError("Capability returned an invalid delivery handle expiry");
        }
        sendJson(response, 201, success(exactRecord([
          ["deliveryHandle", deliveryHandle],
          ["expiresAtMs", result.expiresAtMs.toString()],
        ])));
        return;
      }

      if (operation === "DELIVER") {
        requireMethod(request, "POST");
        requireNoQuery(url);
        const length = requireMutationHeaders(request, state.expectedOrigin);
        const body = plainJsonRecord(
          await readJsonBody(request, length),
          ["conversationId", "agentId", "deliveryHandle"],
        );
        const selector = selectorFromValues(
          body.conversationId,
          body.agentId,
          sessionId,
          "INVALID_INPUT",
        );
        const input = exactRecord<RegistryWebDeliverMessageInput>([
          ["conversationId", selector.conversationId],
          ["agentId", selector.agentId],
          ["sessionId", selector.sessionId],
          ["deliveryHandle", boundedText(
            body.deliveryHandle,
            1,
            MAX_OPAQUE_BYTES,
            "deliveryHandle",
          )],
        ]);
        capabilityWasCalled = true;
        const rawResult: unknown = await state.capability.deliverMessage(input);
        const result = exactCapabilityRecord(rawResult, ["turnId"]);
        const turnId = capabilityPreviewId(result.turnId, PREVIEW_TURN_ID, "turnId");
        sendJson(response, 202, success(exactRecord([
          ["turnId", turnId],
          ["accepted", true],
        ])));
        return;
      }

      if (operation === "LIST_TRANSCRIPT") {
        requireMethod(request, "GET");
        requireBodylessRead(request);
        const query = exactQuery(url, ["conversationId", "agentId"]);
        const selector = selectorFromValues(
          query.get("conversationId"),
          query.get("agentId"),
          sessionId,
          "INVALID_QUERY",
        );
        const input = exactRecord<RegistryWebTranscriptInput>([
          ["conversationId", selector.conversationId],
          ["agentId", selector.agentId],
          ["sessionId", selector.sessionId],
        ]);
        capabilityWasCalled = true;
        const rawResult: unknown = await state.capability.listCommittedTranscript(input);
        const snapshot = committedTranscriptSnapshot(rawResult, input);
        sendJson(response, 200, success(snapshot));
        return;
      }

      requireMethod(request, "POST");
      requireNoQuery(url);
      const length = requireMutationHeaders(request, state.expectedOrigin);
      const body = plainJsonRecord(
        await readJsonBody(request, length),
        ["conversationId", "agentId", "turnId"],
      );
      const selector = selectorFromValues(
        body.conversationId,
        body.agentId,
        sessionId,
        "INVALID_INPUT",
      );
      const input = exactRecord<RegistryWebAbortTurnInput>([
        ["conversationId", selector.conversationId],
        ["agentId", selector.agentId],
        ["sessionId", selector.sessionId],
        ["turnId", (() => {
          const turnId = boundedText(body.turnId, 26, 26, "turnId");
          if (!PREVIEW_TURN_ID.test(turnId)) {
            throw new RegistryWebMessageHttpError(400, "INVALID_INPUT", "turnId is invalid");
          }
          return turnId;
        })()],
      ]);
      capabilityWasCalled = true;
      const rawResult: unknown = await state.capability.abortTurn(input);
      const result = exactCapabilityRecord(rawResult, ["turnId"]);
      const turnId = capabilityPreviewId(result.turnId, PREVIEW_TURN_ID, "turnId");
      if (turnId !== input.turnId) {
        throw new TypeError("Capability returned a mismatched abort result");
      }
      sendJson(response, 202, success(exactRecord([
        ["turnId", turnId],
        ["cancellation", "REQUESTED"],
      ])));
    } catch (error) {
      if (!request.complete) request.resume();
      sendError(response, mapError(error, capabilityWasCalled, operation));
    }
  };

  const authorizeEventStreamRequest = (
    routeSessionId: string,
    request: http.IncomingMessage,
    response: http.ServerResponse,
  ): RegistryWebTurnStreamInput | null => {
    try {
      requireTransportAccess(request, state);
      requireNoExpectation(request);
      requireMethod(request, "GET");
      requireBodylessRead(request);
      const url = canonicalRequestUrl(request, state.expectedOrigin);
      requireNoTokenQuery(url);
      const query = exactQuery(url, ["conversationId", "agentId"]);
      const selector = selectorFromValues(
        query.get("conversationId"),
        query.get("agentId"),
        routeSessionId,
        "INVALID_QUERY",
      );
      return exactRecord<RegistryWebTurnStreamInput>([
        ["conversationId", selector.conversationId],
        ["agentId", selector.agentId],
        ["sessionId", selector.sessionId],
      ]);
    } catch (error) {
      if (!request.complete) request.resume();
      sendError(response, mapError(error, false, "LIST_TRANSCRIPT"));
      return null;
    }
  };

  return Object.freeze({ dispatch, authorizeEventStreamRequest });
}
