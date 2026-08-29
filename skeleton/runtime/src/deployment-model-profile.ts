import * as crypto from "node:crypto";

export type DeploymentModelEffort = "low" | "medium" | "high";

export interface DeploymentModelProfile {
  readonly profileId: string;
  readonly profileDigest: string;
  readonly provider: "crs";
  readonly api: "openai-responses";
  readonly baseUrl: string;
  readonly modelId: string;
  readonly effort: DeploymentModelEffort;
  readonly reasoning: true;
  readonly input: readonly ["text"];
  readonly contextWindow: 400_000;
  readonly maxTokens: 128_000;
}

export interface DeploymentModelProfileInput {
  readonly profileId: string;
  readonly baseUrl: string;
  readonly modelId: string;
  readonly effort: DeploymentModelEffort;
}

const PROFILE_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const CANONICAL_IPV4_RE = /^(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})\.(0|[1-9][0-9]{0,2})$/;

function isWellFormedUnicode(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = value.charCodeAt(index);
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function cleanText(value: unknown, name: string, maxBytes: number): string {
  if (
    typeof value !== "string" ||
    value.trim() === "" ||
    value !== value.trim() ||
    /[\0-\x1f\x7f]/u.test(value) ||
    Buffer.byteLength(value, "utf8") > maxBytes ||
    !isWellFormedUnicode(value)
  ) {
    throw new Error(`${name} must be a trimmed, non-empty, well-formed string of at most ${maxBytes} bytes`);
  }
  return value;
}

function normalizeBaseUrl(value: unknown): string {
  const raw = cleanText(value, "CRS_BASE_URL", 2_048);
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("CRS_BASE_URL must be an absolute HTTP(S) URL");
  }
  const httpAuthorityStart = "http://".length;
  const httpPathStart = raw.indexOf("/", httpAuthorityStart);
  const rawHttpAuthority = raw.startsWith("http://")
    ? raw.slice(httpAuthorityStart, httpPathStart === -1 ? raw.length : httpPathStart)
    : null;
  const ipv4 = CANONICAL_IPV4_RE.exec(parsed.hostname);
  const loopbackHttp = parsed.protocol === "http:" && (
    rawHttpAuthority === parsed.host && (
      parsed.hostname === "[::1]" ||
      (ipv4 !== null && Number(ipv4[1]) === 127 &&
        ipv4.slice(1).every((part) => Number(part) <= 255))
    )
  );
  if (
    (parsed.protocol !== "https:" && !loopbackHttp) ||
    parsed.username !== "" ||
    parsed.password !== "" ||
    parsed.search !== "" ||
    parsed.hash !== ""
  ) {
    throw new Error(
      "CRS_BASE_URL must use HTTPS, except for an IP-literal loopback HTTP endpoint, and must not contain credentials, query, or fragment",
    );
  }
  return parsed.toString();
}

export function createDeploymentModelProfile(input: DeploymentModelProfileInput): DeploymentModelProfile {
  if (Object.getPrototypeOf(input) !== Object.prototype || Object.keys(input).sort().join("\0") !== "baseUrl\0effort\0modelId\0profileId") {
    throw new Error("deployment model profile input must contain exactly profileId, baseUrl, modelId, and effort");
  }
  const profileId = cleanText(input.profileId, "AGENT_MODEL_PROFILE_ID", 128);
  if (!PROFILE_ID_RE.test(profileId)) {
    throw new Error(`AGENT_MODEL_PROFILE_ID must match ${PROFILE_ID_RE}`);
  }
  const modelId = cleanText(input.modelId, "AGENT_MODEL", 256);
  if (input.effort !== "low" && input.effort !== "medium" && input.effort !== "high") {
    throw new Error("AGENT_EFFORT must be low, medium, or high");
  }
  const content = Object.freeze({
    api: "openai-responses" as const,
    baseUrl: normalizeBaseUrl(input.baseUrl),
    contextWindow: 400_000 as const,
    effort: input.effort,
    input: Object.freeze(["text"] as const),
    maxTokens: 128_000 as const,
    modelId,
    profileId,
    provider: "crs" as const,
    reasoning: true as const,
  });
  const profileDigest = crypto
    .createHash("sha256")
    .update("agent-platform/deployment-model-profile/v1\0")
    .update(JSON.stringify(content))
    .digest("hex");
  return Object.freeze({ ...content, profileDigest });
}

function requiredEnvironment(env: NodeJS.ProcessEnv, name: string): string {
  const value = env[name];
  if (value === undefined) throw new Error(`${name} is required for the trusted deployment model profile`);
  return value;
}

/** Loads only non-secret deployment facts. Provider credentials use a separate path. */
export function loadDeploymentModelProfile(env: NodeJS.ProcessEnv = process.env): DeploymentModelProfile {
  return createDeploymentModelProfile({
    profileId: requiredEnvironment(env, "AGENT_MODEL_PROFILE_ID"),
    baseUrl: requiredEnvironment(env, "CRS_BASE_URL"),
    modelId: requiredEnvironment(env, "AGENT_MODEL"),
    effort: requiredEnvironment(env, "AGENT_EFFORT") as DeploymentModelEffort,
  });
}
