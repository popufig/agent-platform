/**
 * Development-preview HTTP adapter for the markerless Registry/Admin v12 runtime.
 *
 * This module owns only a narrow browser transport. The injected runtime remains
 * the authority for every Registry/Admin decision, and its composition-private
 * request/service capabilities are forwarded unchanged. The boot bearer token,
 * exact Host/Origin gates, and exact admitted-address binding are network-depth controls;
 * they are not product identity or a replacement for v12 authorization.
 */
import { randomBytes, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import * as http from "node:http";
import type { Socket } from "node:net";

import type {
  AgentConfigurationV1,
  SkillVersionId,
  ToolManifestVersionId,
} from "./platform/agent-config-v1.ts";
import type {
  RegistryPublishSkillVersionInputV12,
  RegistryPublishToolManifestInputV12,
} from "./platform/registry-agent-assets-v12-operations.ts";
import type {
  RegistrySkillFileV2Input,
  RegistryToolManifestV2,
} from "./platform/registry-agent-assets-v2.ts";
import type {
  RegistryPublishAgentConfigurationInputV12,
} from "./platform/registry-agent-configuration-v12-operations.ts";
import type {
  RegistryAdminPolicyV12ProductionRuntime,
} from "./platform/registry-admin-policy-v12-production-runtime.ts";
import {
  RegistryWriterErrorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryCreateAgentInputV12,
  type RegistryCreateSessionInputV12,
  type RegistryCreateWebConversationInputV12,
  type RegistryLivePageInputV12,
  type RegistryListSessionsInputV12,
  type RegistryOpenSessionInputV12,
  type RegistrySetAgentAdminActionGrantInputV12,
  type RegistrySetConversationAgentMembershipInputV12,
  type RegistrySetInteractionActionGrantInputV12,
} from "./platform/registry-admin-policy-v12.ts";

const DEFAULT_BIND_IP = "127.0.0.1";
const DEFAULT_CLOSE_TIMEOUT_MS = 2_000;
const MAX_BODY_BYTES = 16 * 1_024;
const MAX_IDENTITY_MILLISECONDS = 9_223_372_036_854_775_807n;
const TEXT_ENCODER = new TextEncoder();
const JSON_TEXT_DECODER = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const PLATFORM_ID = /^(agt|cnv|ses)_[A-Za-z0-9_-]{22}$/;
const CANONICAL_IPV4 = /^(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})$/;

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

const CAPABILITIES = Object.freeze([
  "AGENT_LIST",
  "AGENT_CREATE",
  "SCENARIO_CREATE",
  "SESSION_LIST",
  "SESSION_OPEN",
] as const);

const LIMITATIONS = Object.freeze([
  "仅供受信任操作者使用合成或可丢弃数据进行开发预览。",
  "仅实现 Registry/Admin v12；没有消息、模型、Turn、Transcript 或 Workspace 路由。",
  "上传、恢复、树导航、连接、凭据和外部副作用仍保持禁用。",
  "样例链依次执行 14 次 durable v12 commit，并非原子回滚边界；失败后禁止盲目重试。",
  "100.64.0.0/10 只是一项 CGNAT 地址限制，不能证明地址属于 Tailscale；仍需 tailscale CLI、Tailnet ACL 和启动令牌。",
] as const);

const INTERACTION_ACTIONS = Object.freeze([
  "AGENT_SELECT",
  "SESSION_CREATE",
  "SESSION_LIST",
  "SESSION_OPEN",
] as const);

const AGENT_ADMIN_ACTIONS = Object.freeze([
  "ASSET_PUBLISH",
  "CONFIG_PUBLISH",
  "INTERACTION_POLICY_MANAGE",
] as const);

export interface RegistryWebServerOptions {
  readonly runtime: RegistryAdminPolicyV12ProductionRuntime;
  readonly requestContext: RegistryAuthenticatedRequestContextV12;
  readonly serviceContext: RegistryAuthenticatedServiceContextV12;
  readonly previewRoleSubjectIssuer: string;
  readonly previewRoleSubjectId: string;
  readonly identityExpiresAtMs: bigint;
  readonly bindIp: string;
  readonly port: number;
  readonly controlTokenBytes?: Uint8Array;
  readonly clock?: () => number;
  readonly closeTimeoutMs?: number;
  readonly log?: (line: string) => void;
}

export interface RegistryWebServer {
  readonly bindIp: string;
  readonly port: number;
  readonly origin: string;
  readonly expectedHost: string;
  readonly controlToken: string;
  close(): Promise<void>;
}

interface StaticAsset {
  readonly contentType: string;
  readonly bytes: Uint8Array;
}

interface StaticAssets {
  readonly html: StaticAsset;
  readonly css: StaticAsset;
  readonly script: StaticAsset;
}

interface ServerState {
  readonly runtime: RegistryAdminPolicyV12ProductionRuntime;
  readonly requestContext: RegistryAuthenticatedRequestContextV12;
  readonly serviceContext: RegistryAuthenticatedServiceContextV12;
  readonly previewRoleSubjectIssuer: string;
  readonly previewRoleSubjectId: string;
  readonly identityExpiresAtMs: bigint;
  readonly clock: () => number;
  readonly origin: string;
  readonly expectedHost: string;
  readonly expectedAuthorization: string;
  readonly assets: StaticAssets;
  closing: boolean;
}

class RegistryWebHttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly allow?: string,
  ) {
    super(message);
    this.name = "RegistryWebHttpError";
  }
}

class RegistryWebScenarioError extends Error {
  constructor(
    readonly completedCommits: readonly string[],
    readonly cause: unknown,
  ) {
    super("Development scenario did not complete");
    this.name = "RegistryWebScenarioError";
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
): string {
  if (
    typeof value !== "string" || value.includes("\0") ||
    !isUnicodeScalarText(value)
  ) {
    throw new RegistryWebHttpError(400, "INVALID_INPUT", `${label} must be canonical text`);
  }
  const bytes = TEXT_ENCODER.encode(value).byteLength;
  if (bytes < minimumBytes || bytes > maximumBytes) {
    throw new RegistryWebHttpError(
      400,
      "INVALID_INPUT",
      `${label} must contain ${minimumBytes}..${maximumBytes} UTF-8 bytes`,
    );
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
    throw new RegistryWebHttpError(400, "INVALID_JSON", "JSON body must be an object");
  }
  const actual = Object.keys(value);
  if (
    actual.length !== keys.length ||
    actual.some((key) => !keys.includes(key)) ||
    keys.some((key) => !Object.hasOwn(value, key))
  ) {
    throw new RegistryWebHttpError(
      400,
      "INVALID_INPUT",
      `JSON body must contain exactly ${keys.join(", ")}`,
    );
  }
  return value as Readonly<Record<string, unknown>>;
}

/**
 * Parse WEB_BIND_IP. An absent variable retains the loopback default; an
 * explicitly supplied value must already be a canonical concrete IPv4 literal.
 */
export function parseRegistryWebBindIp(value: string | undefined): string {
  if (value === undefined) return DEFAULT_BIND_IP;
  const match = CANONICAL_IPV4.exec(value);
  if (match === null) {
    throw new TypeError(
      "WEB_BIND_IP must be a canonical IPv4 literal in 127.0.0.0/8 or 100.64.0.0/10",
    );
  }
  const octets = match.slice(1).map((part) => Number(part));
  if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
    throw new TypeError(
      "WEB_BIND_IP must be a canonical IPv4 literal in 127.0.0.0/8 or 100.64.0.0/10",
    );
  }
  const loopback = octets[0] === 127;
  const admittedCgnat = octets[0] === 100 && octets[1]! >= 64 && octets[1]! <= 127;
  if (!loopback && !admittedCgnat) {
    throw new TypeError(
      "WEB_BIND_IP must be a canonical IPv4 literal in 127.0.0.0/8 or 100.64.0.0/10",
    );
  }
  return value;
}

function validatePort(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0 || value > 65_535) {
    throw new TypeError("Registry Web port must be an integer from 0 through 65535");
  }
  return value;
}

function validateCloseTimeout(value: number | undefined): number {
  if (value === undefined) return DEFAULT_CLOSE_TIMEOUT_MS;
  if (!Number.isInteger(value) || value < 1 || value > 30_000) {
    throw new TypeError("Registry Web close timeout must be an integer from 1 through 30000 ms");
  }
  return value;
}

function validateIdentityExpiry(options: RegistryWebServerOptions, nowMs: bigint): bigint {
  const value = options.identityExpiresAtMs;
  if (
    typeof value !== "bigint" || value < 0n || value > MAX_IDENTITY_MILLISECONDS ||
    options.requestContext.expiresAtMs !== value
  ) {
    throw new TypeError(
      "Registry Web identity expiry must exactly match the injected request capability",
    );
  }
  if (value <= nowMs) {
    throw new TypeError("Registry Web identity is already expired");
  }
  return value;
}

function currentTime(clock: () => number): bigint {
  const value = clock();
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError("Registry Web clock must return a non-negative safe integer");
  }
  return BigInt(value);
}

function copyTokenBytes(value: Uint8Array | undefined): Uint8Array {
  if (value === undefined) {
    const generated = randomBytes(32);
    const copy = new Uint8Array(32);
    copy.set(generated);
    generated.fill(0);
    return copy;
  }
  if (
    Object.getPrototypeOf(value) !== Uint8Array.prototype ||
    value.byteOffset !== 0 || value.byteLength !== 32 || value.buffer.byteLength !== 32 ||
    (value.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    throw new TypeError("Registry Web control token must be an exact private 32-byte Uint8Array");
  }
  return new Uint8Array(value);
}

async function loadStaticAssets(): Promise<StaticAssets> {
  const [html, css, script] = await Promise.all([
    readFile(new URL("./registry-web.html", import.meta.url)),
    readFile(new URL("./registry-web.css", import.meta.url)),
    readFile(new URL("./registry-web.js", import.meta.url)),
  ]);
  return Object.freeze({
    html: Object.freeze({
      contentType: "text/html; charset=utf-8",
      bytes: new Uint8Array(html),
    }),
    css: Object.freeze({
      contentType: "text/css; charset=utf-8",
      bytes: new Uint8Array(css),
    }),
    script: Object.freeze({
      contentType: "text/javascript; charset=utf-8",
      bytes: new Uint8Array(script),
    }),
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

function sendBytes(
  response: http.ServerResponse,
  status: number,
  contentType: string,
  bytes: Uint8Array,
  extraHeaders: http.OutgoingHttpHeaders = {},
): void {
  if (response.destroyed || response.writableEnded) return;
  response.writeHead(status, {
    ...securityHeaders(contentType, bytes.byteLength),
    ...extraHeaders,
  });
  response.end(bytes);
}

function sendJson(
  response: http.ServerResponse,
  status: number,
  body: unknown,
  extraHeaders: http.OutgoingHttpHeaders = {},
): void {
  const bytes = Buffer.from(JSON.stringify(body), "utf8");
  sendBytes(response, status, "application/json; charset=utf-8", bytes, extraHeaders);
}

function sendError(
  response: http.ServerResponse,
  status: number,
  code: string,
  message: string,
  allow?: string,
): void {
  sendJson(
    response,
    status,
    failure(code, message),
    allow === undefined ? {} : { Allow: allow },
  );
}

function canonicalRequestUrl(request: http.IncomingMessage, origin: string): URL {
  const requestTarget = request.url;
  if (
    requestTarget === undefined || !requestTarget.startsWith("/") ||
    requestTarget.startsWith("//") || requestTarget.includes("#")
  ) {
    throw new RegistryWebHttpError(400, "INVALID_REQUEST_TARGET", "Request target is not canonical");
  }
  let url: URL;
  try {
    url = new URL(requestTarget, origin);
  } catch {
    throw new RegistryWebHttpError(400, "INVALID_REQUEST_TARGET", "Request target is not canonical");
  }
  if (
    url.origin !== origin || url.username !== "" || url.password !== "" || url.hash !== "" ||
    `${url.pathname}${url.search}` !== requestTarget
  ) {
    throw new RegistryWebHttpError(400, "INVALID_REQUEST_TARGET", "Request target is not canonical");
  }
  return url;
}

function requireNoQuery(url: URL): void {
  if (url.search !== "") {
    throw new RegistryWebHttpError(400, "INVALID_QUERY", "This route does not accept query parameters");
  }
}

function exactQuery(
  url: URL,
  allowed: readonly string[],
): ReadonlyMap<string, string> {
  const values = new Map<string, string>();
  for (const [key, value] of url.searchParams) {
    if (!allowed.includes(key) || values.has(key)) {
      throw new RegistryWebHttpError(400, "INVALID_QUERY", "Query parameters are unknown or repeated");
    }
    values.set(key, value);
  }
  return values;
}

function parsePageInput(values: ReadonlyMap<string, string>): RegistryLivePageInputV12 {
  const pageSizeText = values.get("pageSize");
  let pageSize: number | null = null;
  if (pageSizeText !== undefined) {
    if (!/^[1-9][0-9]{0,2}$/.test(pageSizeText)) {
      throw new RegistryWebHttpError(400, "INVALID_QUERY", "pageSize must be an integer from 1 through 100");
    }
    pageSize = Number(pageSizeText);
    if (pageSize > 100) {
      throw new RegistryWebHttpError(400, "INVALID_QUERY", "pageSize must be an integer from 1 through 100");
    }
  }
  const cursorText = values.get("cursor");
  if (cursorText !== undefined && cursorText.length === 0) {
    throw new RegistryWebHttpError(400, "INVALID_QUERY", "cursor must not be empty");
  }
  return exactRecord([
    ["pageSize", pageSize],
    ["cursor", cursorText ?? null],
  ]);
}

function requirePlatformId(value: string | undefined, prefix: "agt" | "cnv" | "ses"): string {
  if (value === undefined || !PLATFORM_ID.test(value) || !value.startsWith(`${prefix}_`)) {
    throw new RegistryWebHttpError(400, "INVALID_QUERY", `${prefix} id is not canonical`);
  }
  return value;
}

function requireApiAccess(request: http.IncomingMessage, state: ServerState): void {
  if (!exactSecretHeader(request, "authorization", state.expectedAuthorization)) {
    throw new RegistryWebHttpError(401, "UNAUTHENTICATED", "Exact boot bearer token required");
  }
  let now: bigint;
  try {
    now = currentTime(state.clock);
  } catch {
    throw new RegistryWebHttpError(503, "UNAVAILABLE", "Identity clock is unavailable");
  }
  if (now >= state.identityExpiresAtMs) {
    throw new RegistryWebHttpError(401, "IDENTITY_EXPIRED", "Preview identity has expired");
  }
}

function requireMutationHeaders(request: http.IncomingMessage, state: ServerState): void {
  if (!exactRawHeader(request, "origin", state.origin)) {
    throw new RegistryWebHttpError(403, "ORIGIN_REJECTED", "Exact same-origin mutation required");
  }
  if (!exactRawHeader(request, "content-type", "application/json")) {
    throw new RegistryWebHttpError(415, "UNSUPPORTED_MEDIA_TYPE", "Content-Type must be application/json");
  }
  if (rawHeaderValues(request, "content-encoding").length !== 0) {
    throw new RegistryWebHttpError(415, "UNSUPPORTED_MEDIA_TYPE", "Encoded request bodies are not accepted");
  }
}

function canonicalContentLength(request: http.IncomingMessage): number | null {
  const values = rawHeaderValues(request, "content-length");
  if (values.length === 0) return null;
  if (values.length !== 1 || !/^(0|[1-9][0-9]*)$/.test(values[0]!)) {
    throw new RegistryWebHttpError(400, "INVALID_BODY", "Content-Length is not canonical");
  }
  const length = Number(values[0]);
  if (!Number.isSafeInteger(length)) {
    throw new RegistryWebHttpError(413, "BODY_TOO_LARGE", "JSON body exceeds 16384 bytes");
  }
  return length;
}

async function readJsonBody(request: http.IncomingMessage): Promise<unknown> {
  const declaredLength = canonicalContentLength(request);
  if (declaredLength !== null && declaredLength > MAX_BODY_BYTES) {
    request.resume();
    throw new RegistryWebHttpError(413, "BODY_TOO_LARGE", "JSON body exceeds 16384 bytes");
  }
  const chunks: Buffer[] = [];
  let length = 0;
  for await (const value of request) {
    const chunk = Buffer.isBuffer(value) ? value : Buffer.from(value);
    length += chunk.byteLength;
    if (length > MAX_BODY_BYTES) {
      request.resume();
      throw new RegistryWebHttpError(413, "BODY_TOO_LARGE", "JSON body exceeds 16384 bytes");
    }
    chunks.push(chunk);
  }
  if (declaredLength !== null && declaredLength !== length) {
    throw new RegistryWebHttpError(400, "INVALID_BODY", "Request body length did not match Content-Length");
  }
  let text: string;
  try {
    text = JSON_TEXT_DECODER.decode(Buffer.concat(chunks, length));
  } catch {
    throw new RegistryWebHttpError(
      400,
      "INVALID_JSON",
      "Request body is not canonical UTF-8 JSON",
    );
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new RegistryWebHttpError(400, "INVALID_JSON", "Request body is not valid JSON");
  }
}

function createAgentInput(value: unknown): RegistryCreateAgentInputV12 {
  const body = plainJsonRecord(value, ["displayName"]);
  return exactRecord([
    ["displayName", boundedText(body.displayName, 1, 256, "displayName")],
  ]);
}

function scenarioInput(value: unknown): Readonly<{
  readonly displayName: string;
  readonly sessionTitle: string | null;
}> {
  const body = plainJsonRecord(value, ["displayName", "sessionTitle"]);
  const title = body.sessionTitle === null
    ? null
    : boundedText(body.sessionTitle, 1, 512, "sessionTitle");
  return exactRecord([
    ["displayName", boundedText(body.displayName, 1, 256, "displayName")],
    ["sessionTitle", title],
  ]);
}

function sampleToolInput(agentId: string): RegistryPublishToolManifestInputV12 {
  const toolManifest = exactRecord<RegistryToolManifestV2>([
    ["name", "preview_readme"],
    ["label", "Preview README"],
    ["description", "Read the retained preview README file"],
    ["parameters", exactRecord([
      ["type", "object"],
      ["properties", exactRecord([])],
    ])],
    ["run", exactRecord([
      ["read", exactRecord([["path", "README.md"]])],
    ])],
  ]);
  return exactRecord([
    ["agentId", agentId],
    ["toolManifest", toolManifest],
  ]);
}

function sampleSkillInput(agentId: string): RegistryPublishSkillVersionInputV12 {
  const files: readonly RegistrySkillFileV2Input[] = Object.freeze([
    exactRecord<RegistrySkillFileV2Input>([
      ["path", "SKILL.md"],
      ["mode", 0o444],
      ["content", TEXT_ENCODER.encode(
        "---\nname: preview-helper\ndescription: Registry Web preview helper\n---\nUse the preview assets exactly as published.\n",
      )],
    ]),
  ]);
  return exactRecord([
    ["agentId", agentId],
    ["files", files],
  ]);
}

function sampleConfigurationInput(
  agentId: string,
  toolVersionId: string,
  skillVersionId: string,
): RegistryPublishAgentConfigurationInputV12 {
  const configuration = exactRecord<AgentConfigurationV1>([
    ["prompt", "You are running in the Registry/Admin v12 development preview."],
    ["tools", exactRecord([
      ["builtins", Object.freeze([])],
      ["manifests", Object.freeze([toolVersionId as ToolManifestVersionId])],
    ])],
    ["skills", Object.freeze([skillVersionId as SkillVersionId])],
    ["policy", exactRecord([
      ["tenantNetworkEgress", "none"],
      ["credentialProjection", "none"],
      ["privilegedExternalEffects", "none"],
      ["agentInvocation", "none"],
    ])],
  ]);
  return exactRecord([
    ["agentId", agentId],
    ["expectedAgentRowVersion", "1"],
    ["configuration", configuration],
  ]);
}

function setAgentGrant(
  state: ServerState,
  agentId: string,
  targetAction: RegistrySetAgentAdminActionGrantInputV12["targetAction"],
): Readonly<Record<string, unknown>> {
  const input = exactRecord<RegistrySetAgentAdminActionGrantInputV12>([
    ["agentId", agentId],
    ["targetAction", targetAction],
    ["subjectKind", "ROLE"],
    ["subjectIssuer", state.previewRoleSubjectIssuer],
    ["subjectId", state.previewRoleSubjectId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const prepared = state.runtime.registryWriter.prepareSetAgentAdminActionGrant(
    state.requestContext,
    state.serviceContext,
    input,
  );
  const result = state.runtime.registryWriter.commitSetAgentAdminActionGrant(
    state.requestContext,
    state.serviceContext,
    input,
    prepared.operationHandle,
  );
  return exactRecord([
    ["targetAction", targetAction],
    ["result", result],
  ]);
}

function setInteractionGrant(
  state: ServerState,
  conversationId: string,
  agentId: string,
  targetAction: RegistrySetInteractionActionGrantInputV12["targetAction"],
): Readonly<Record<string, unknown>> {
  const input = exactRecord<RegistrySetInteractionActionGrantInputV12>([
    ["conversationId", conversationId],
    ["agentId", agentId],
    ["targetAction", targetAction],
    ["subjectKind", "ROLE"],
    ["subjectIssuer", state.previewRoleSubjectIssuer],
    ["subjectId", state.previewRoleSubjectId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const prepared = state.runtime.registryWriter.prepareSetInteractionActionGrant(
    state.requestContext,
    state.serviceContext,
    input,
  );
  const result = state.runtime.registryWriter.commitSetInteractionActionGrant(
    state.requestContext,
    state.serviceContext,
    input,
    prepared.operationHandle,
  );
  return exactRecord([
    ["targetAction", targetAction],
    ["result", result],
  ]);
}

async function createScenario(
  state: ServerState,
  input: Readonly<{ readonly displayName: string; readonly sessionTitle: string | null }>,
): Promise<Readonly<Record<string, unknown>>> {
  const completedCommits: string[] = [];
  try {
  const agentInput = exactRecord<RegistryCreateAgentInputV12>([
    ["displayName", input.displayName],
  ]);
  const preparedAgent = state.runtime.registryWriter.prepareCreateAgent(
    state.requestContext,
    state.serviceContext,
    agentInput,
  );
  const agent = state.runtime.registryWriter.commitCreateAgent(
    state.requestContext,
    state.serviceContext,
    agentInput,
    preparedAgent.operationHandle,
  );
  completedCommits.push("AGENT_CREATE");

  const grantResults: Readonly<Record<string, unknown>>[] = [];
  for (const action of AGENT_ADMIN_ACTIONS) {
    grantResults.push(setAgentGrant(state, agent.agentId, action));
    completedCommits.push(`AGENT_ADMIN_GRANT:${action}`);
  }
  const grants = Object.freeze(grantResults);

  const toolInput = sampleToolInput(agent.agentId);
  const preparedTool = state.runtime.assetWriter.preparePublishToolManifestV2(
    state.requestContext,
    state.serviceContext,
    toolInput,
  );
  const tool = state.runtime.assetWriter.commitPublishToolManifestV2(
    state.requestContext,
    state.serviceContext,
    toolInput,
    preparedTool.operationHandle,
  );
  completedCommits.push("TOOL_MANIFEST_PUBLISH");

  const skillInput = sampleSkillInput(agent.agentId);
  const preparedSkill = state.runtime.assetWriter.preparePublishSkillVersionV2(
    state.requestContext,
    state.serviceContext,
    skillInput,
  );
  const skill = state.runtime.assetWriter.commitPublishSkillVersionV2(
    state.requestContext,
    state.serviceContext,
    skillInput,
    preparedSkill.operationHandle,
  );
  completedCommits.push("SKILL_VERSION_PUBLISH");

  const configurationInput = sampleConfigurationInput(
    agent.agentId,
    tool.assetVersionId,
    skill.assetVersionId,
  );
  const preparedConfiguration =
    state.runtime.configurationWriter.preparePublishAgentConfigurationV2(
      state.requestContext,
      state.serviceContext,
      configurationInput,
    );
  const configuration =
    state.runtime.configurationWriter.commitPublishAgentConfigurationV2(
      state.requestContext,
      state.serviceContext,
      configurationInput,
      preparedConfiguration.operationHandle,
    );
  completedCommits.push("AGENT_CONFIGURATION_PUBLISH");

  const conversationInput = exactRecord<RegistryCreateWebConversationInputV12>([]);
  const preparedConversation = state.runtime.registryWriter.prepareCreateWebConversation(
    state.requestContext,
    state.serviceContext,
    conversationInput,
  );
  const conversation = state.runtime.registryWriter.commitCreateWebConversation(
    state.requestContext,
    state.serviceContext,
    conversationInput,
    preparedConversation.operationHandle,
  );
  completedCommits.push("WEB_CONVERSATION_CREATE");

  const membershipInput = exactRecord<RegistrySetConversationAgentMembershipInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", agent.agentId],
    ["desiredStatus", "ACTIVE"],
    ["expectedRevision", null],
  ]);
  const preparedMembership =
    state.runtime.registryWriter.prepareSetConversationAgentMembership(
      state.requestContext,
      state.serviceContext,
      membershipInput,
    );
  const membership = state.runtime.registryWriter.commitSetConversationAgentMembership(
    state.requestContext,
    state.serviceContext,
    membershipInput,
    preparedMembership.operationHandle,
  );
  completedCommits.push("CONVERSATION_AGENT_MEMBERSHIP");

  const interactionGrantResults: Readonly<Record<string, unknown>>[] = [];
  for (const action of INTERACTION_ACTIONS) {
    interactionGrantResults.push(
      setInteractionGrant(state, conversation.conversationId, agent.agentId, action),
    );
    completedCommits.push(`INTERACTION_GRANT:${action}`);
  }
  const interactionGrants = Object.freeze(interactionGrantResults);

  const sessionInput = exactRecord<RegistryCreateSessionInputV12>([
    ["conversationId", conversation.conversationId],
    ["agentId", agent.agentId],
    ["title", input.sessionTitle],
  ]);
  const preparedSession = state.runtime.registryWriter.prepareCreateSession(
    state.requestContext,
    state.serviceContext,
    sessionInput,
  );
  const session = await state.runtime.registryWriter.commitCreateSession(
    state.requestContext,
    state.serviceContext,
    sessionInput,
    preparedSession.operationHandle,
  );
  completedCommits.push("SESSION_CREATE");

  return exactRecord([
    ["agent", agent],
    ["grants", grants],
    ["tool", tool],
    ["skill", skill],
    ["configuration", configuration],
    ["conversation", conversation],
    ["membership", membership],
    ["interactionGrants", interactionGrants],
    ["session", session],
  ]);
  } catch (cause) {
    if (
      completedCommits.length === 0 &&
      !(
        cause instanceof RegistryWriterErrorV12 &&
        cause.code === "COMMIT_OUTCOME_UNKNOWN"
      )
    ) {
      throw cause;
    }
    throw new RegistryWebScenarioError(Object.freeze([...completedCommits]), cause);
  }
}

function mapRuntimeError(error: unknown): RegistryWebHttpError {
  if (error instanceof RegistryWebHttpError) return error;
  if (error instanceof RegistryWebScenarioError) {
    const mappedCause = mapRuntimeError(error.cause);
    const confirmed = error.completedCommits.length;
    const outcomeNote =
      error.cause instanceof RegistryWriterErrorV12 &&
        error.cause.code === "COMMIT_OUTCOME_UNKNOWN"
        ? " The last commit outcome is unknown."
        : "";
    return new RegistryWebHttpError(
      mappedCause.status,
      "SCENARIO_PARTIAL_FAILURE",
      `Scenario stopped after ${confirmed} confirmed durable commits.${outcomeNote} Partial state may remain; do not blindly retry this fixture.`,
    );
  }
  if (error instanceof RegistryWriterErrorV12) {
    const status = (() => {
      switch (error.code) {
        case "INVALID_INPUT":
        case "INVALID_CURSOR":
          return 400;
        case "UNAUTHENTICATED":
          return 401;
        case "FORBIDDEN":
          return 403;
        case "NOT_FOUND":
          return 404;
        case "UNAVAILABLE":
        case "COMMIT_OUTCOME_UNKNOWN":
          return 503;
        case "CORRUPT_STORED_STATE":
          return 500;
        default:
          return 409;
      }
    })();
    return new RegistryWebHttpError(status, error.code, error.message);
  }
  return new RegistryWebHttpError(500, "INTERNAL_ERROR", "Request failed");
}

async function dispatchApi(
  request: http.IncomingMessage,
  response: http.ServerResponse,
  url: URL,
  state: ServerState,
): Promise<void> {
  requireApiAccess(request, state);

  if (url.pathname === "/api/status") {
    if (request.method !== "GET") {
      throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "GET");
    }
    requireNoQuery(url);
    sendJson(response, 200, success(exactRecord([
      ["mode", "DEV_PREVIEW"],
      ["backend", "REGISTRY_ADMIN_POLICY_V12"],
      ["bindOrigin", state.origin],
      ["identityExpiresAtMs", state.identityExpiresAtMs.toString()],
      ["capabilities", CAPABILITIES],
      ["limitations", LIMITATIONS],
    ])));
    return;
  }

  if (url.pathname === "/api/agents") {
    if (request.method === "GET") {
      const query = exactQuery(url, ["pageSize", "cursor"]);
      const page = state.runtime.registryReader.listAdminAgentsPage(
        state.requestContext,
        parsePageInput(query),
      );
      sendJson(response, 200, success(page));
      return;
    }
    if (request.method === "POST") {
      requireNoQuery(url);
      requireMutationHeaders(request, state);
      const input = createAgentInput(await readJsonBody(request));
      const prepared = state.runtime.registryWriter.prepareCreateAgent(
        state.requestContext,
        state.serviceContext,
        input,
      );
      const agent = state.runtime.registryWriter.commitCreateAgent(
        state.requestContext,
        state.serviceContext,
        input,
        prepared.operationHandle,
      );
      sendJson(response, 201, success(exactRecord([["agent", agent]])));
      return;
    }
    throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "GET, POST");
  }

  if (url.pathname === "/api/scenarios") {
    if (request.method !== "POST") {
      throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "POST");
    }
    requireNoQuery(url);
    requireMutationHeaders(request, state);
    const input = scenarioInput(await readJsonBody(request));
    sendJson(response, 201, success(await createScenario(state, input)));
    return;
  }

  if (url.pathname === "/api/sessions") {
    if (request.method !== "GET") {
      throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "GET");
    }
    const query = exactQuery(url, ["conversationId", "agentId", "pageSize", "cursor"]);
    const pageInput = parsePageInput(query);
    const input = exactRecord<RegistryListSessionsInputV12>([
      ["conversationId", requirePlatformId(query.get("conversationId"), "cnv")],
      ["agentId", requirePlatformId(query.get("agentId"), "agt")],
      ["pageSize", pageInput.pageSize],
      ["cursor", pageInput.cursor],
    ]);
    const page = state.runtime.registryReader.listSessionsPage(state.requestContext, input);
    sendJson(response, 200, success(page));
    return;
  }

  if (url.pathname.startsWith("/api/sessions/")) {
    if (request.method !== "GET") {
      throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "GET");
    }
    const sessionId = requirePlatformId(url.pathname.slice("/api/sessions/".length), "ses");
    const query = exactQuery(url, ["conversationId", "agentId"]);
    const input = exactRecord<RegistryOpenSessionInputV12>([
      ["conversationId", requirePlatformId(query.get("conversationId"), "cnv")],
      ["agentId", requirePlatformId(query.get("agentId"), "agt")],
      ["sessionId", sessionId],
    ]);
    const session = state.runtime.registryReader.openSession(state.requestContext, input);
    sendJson(response, 200, success(exactRecord([["session", session]])));
    return;
  }

  throw new RegistryWebHttpError(404, "NOT_FOUND", "Route not found");
}

async function dispatch(
  request: http.IncomingMessage,
  response: http.ServerResponse,
  state: ServerState,
  rejectExpectation = false,
): Promise<void> {
  try {
    if (!exactRawHeader(request, "host", state.expectedHost)) {
      throw new RegistryWebHttpError(421, "HOST_REJECTED", "Exact canonical Host required");
    }
    if (state.closing) {
      throw new RegistryWebHttpError(503, "SERVER_CLOSING", "Server is closing");
    }
    if (rejectExpectation) {
      throw new RegistryWebHttpError(417, "EXPECTATION_FAILED", "Request expectations are not accepted");
    }
    const url = canonicalRequestUrl(request, state.origin);

    if (url.pathname === "/") {
      if (request.method !== "GET") {
        throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "GET");
      }
      requireNoQuery(url);
      sendBytes(response, 200, state.assets.html.contentType, state.assets.html.bytes);
      return;
    }
    if (url.pathname === "/app.css") {
      if (request.method !== "GET") {
        throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "GET");
      }
      requireNoQuery(url);
      sendBytes(response, 200, state.assets.css.contentType, state.assets.css.bytes);
      return;
    }
    if (url.pathname === "/app.js") {
      if (request.method !== "GET") {
        throw new RegistryWebHttpError(405, "METHOD_NOT_ALLOWED", "Method not allowed", "GET");
      }
      requireNoQuery(url);
      sendBytes(response, 200, state.assets.script.contentType, state.assets.script.bytes);
      return;
    }
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      await dispatchApi(request, response, url, state);
      return;
    }
    throw new RegistryWebHttpError(404, "NOT_FOUND", "Route not found");
  } catch (error) {
    const mapped = mapRuntimeError(error);
    sendError(response, mapped.status, mapped.code, mapped.message, mapped.allow);
  }
}

function listen(
  server: http.Server,
  bindIp: string,
  port: number,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const onError = (error: Error): void => {
      server.off("listening", onListening);
      reject(error);
    };
    const onListening = (): void => {
      server.off("error", onError);
      resolve();
    };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen({ host: bindIp, port, exclusive: true });
  });
}

/** Start one exact-address Registry/Admin v12 development-preview server. */
export async function startRegistryWebServer(
  options: RegistryWebServerOptions,
): Promise<RegistryWebServer> {
  const bindIp = parseRegistryWebBindIp(options.bindIp);
  const requestedPort = validatePort(options.port);
  const closeTimeoutMs = validateCloseTimeout(options.closeTimeoutMs);
  const clock = options.clock ?? Date.now;
  const initialNow = currentTime(clock);
  const identityExpiresAtMs = validateIdentityExpiry(options, initialNow);
  const previewRoleSubjectIssuer = boundedText(
    options.previewRoleSubjectIssuer,
    1,
    1_024,
    "previewRoleSubjectIssuer",
  );
  const previewRoleSubjectId = boundedText(
    options.previewRoleSubjectId,
    1,
    1_024,
    "previewRoleSubjectId",
  );
  const tokenBytes = copyTokenBytes(options.controlTokenBytes);
  const controlToken = Buffer.from(tokenBytes).toString("base64url");
  tokenBytes.fill(0);
  const expectedAuthorization = `Bearer ${controlToken}`;
  const assets = await loadStaticAssets();

  const sockets = new Set<Socket>();
  let state: ServerState | null = null;
  const server = http.createServer((request, response) => {
    if (state === null) {
      sendError(response, 503, "UNAVAILABLE", "Server has not completed startup");
      return;
    }
    void dispatch(request, response, state);
  });
  server.on("checkContinue", (request, response) => {
    if (state === null) {
      sendError(response, 503, "UNAVAILABLE", "Server has not completed startup");
      return;
    }
    void dispatch(request, response, state, true);
  });
  server.on("checkExpectation", (request, response) => {
    if (state === null) {
      sendError(response, 503, "UNAVAILABLE", "Server has not completed startup");
      return;
    }
    void dispatch(request, response, state, true);
  });
  server.on("connection", (socket) => {
    sockets.add(socket);
    socket.once("close", () => sockets.delete(socket));
  });
  server.on("clientError", (_error, socket) => socket.destroy());
  server.headersTimeout = 10_000;
  server.requestTimeout = 15_000;
  server.keepAliveTimeout = 5_000;
  server.maxHeadersCount = 64;
  server.maxRequestsPerSocket = 100;
  server.setTimeout(15_000, (socket) => socket.destroy());

  try {
    await listen(server, bindIp, requestedPort);
  } catch (error) {
    for (const socket of sockets) socket.destroy();
    throw error;
  }

  const address = server.address();
  if (
    address === null || typeof address === "string" ||
    address.family !== "IPv4" || address.address !== bindIp
  ) {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    throw new Error("Registry Web did not bind the exact admitted IPv4 interface");
  }
  const canonical = new URL(`http://${bindIp}:${address.port}`);
  const origin = canonical.origin;
  const expectedHost = canonical.host;
  state = {
    runtime: options.runtime,
    requestContext: options.requestContext,
    serviceContext: options.serviceContext,
    previewRoleSubjectIssuer,
    previewRoleSubjectId,
    identityExpiresAtMs,
    clock,
    origin,
    expectedHost,
    expectedAuthorization,
    assets,
    closing: false,
  };

  let closePromise: Promise<void> | null = null;
  const close = (): Promise<void> => {
    if (closePromise !== null) return closePromise;
    state!.closing = true;
    closePromise = new Promise<void>((resolve) => {
      let settled = false;
      let timer: NodeJS.Timeout | undefined;
      const destroyRemainingSockets = (): void => {
        for (const socket of sockets) socket.destroy();
      };
      const finish = (): void => {
        if (settled) return;
        settled = true;
        if (timer !== undefined) clearTimeout(timer);
        destroyRemainingSockets();
        resolve();
      };
      timer = setTimeout(() => {
        if (typeof server.closeAllConnections === "function") {
          server.closeAllConnections();
        }
        destroyRemainingSockets();
        finish();
      }, closeTimeoutMs);
      server.close(() => finish());
      if (typeof server.closeIdleConnections === "function") {
        server.closeIdleConnections();
      }
    });
    return closePromise;
  };

  try {
    options.log?.(`Registry/Admin v12 DEV PREVIEW listening at ${origin}`);
  } catch (cause) {
    await close();
    throw cause;
  }

  return Object.freeze({
    bindIp,
    port: address.port,
    origin,
    expectedHost,
    controlToken,
    close,
  });
}
