/**
 * Exact Agent configuration contract for the single-node Alpha.
 *
 * This is declarative control-plane data. It never carries a model endpoint,
 * provider credential, executable Runtime module, or an enabled privileged
 * effect. Asset references are immutable identifiers whose ownership and
 * digest are resolved separately by the registry publication transaction.
 */

const MAX_PROMPT_BYTES = 64 * 1_024;
const MAX_ASSET_REFERENCES = 128;
const TOOL_MANIFEST_VERSION_ID = /^tmv_[A-Za-z0-9_-]{22}$/;
const SKILL_VERSION_ID = /^skv_[A-Za-z0-9_-]{22}$/;

export const AGENT_CONFIG_V1_BUILTIN_TOOLS = Object.freeze(["read", "write", "bash"] as const);

export type AgentConfigV1BuiltinTool = (typeof AGENT_CONFIG_V1_BUILTIN_TOOLS)[number];
export type ToolManifestVersionId = string & { readonly __toolManifestVersionId: unique symbol };
export type SkillVersionId = string & { readonly __skillVersionId: unique symbol };

export interface AgentConfigurationV1 {
  readonly prompt: string;
  readonly tools: Readonly<{
    readonly builtins: readonly AgentConfigV1BuiltinTool[];
    readonly manifests: readonly ToolManifestVersionId[];
  }>;
  readonly skills: readonly SkillVersionId[];
  readonly policy: Readonly<{
    readonly tenantNetworkEgress: "none";
    readonly credentialProjection: "none";
    readonly privilegedExternalEffects: "none";
    readonly agentInvocation: "none";
  }>;
}

export class AgentConfigurationValidationError extends Error {
  constructor(
    readonly path: string,
    message: string,
  ) {
    super(`${path}: ${message}`);
    this.name = "AgentConfigurationValidationError";
  }
}

function isWellFormedUnicode(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = value.charCodeAt(index + 1);
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function stringValue(value: unknown, path: string, maxBytes: number): string {
  if (
    typeof value !== "string" ||
    value.includes("\0") ||
    !isWellFormedUnicode(value) ||
    Buffer.byteLength(value, "utf8") > maxBytes
  ) {
    throw new AgentConfigurationValidationError(
      path,
      `must be a well-formed UTF-8 string of at most ${maxBytes} bytes without NUL`,
    );
  }
  return value;
}

function exactRecord(
  value: unknown,
  path: string,
  expectedKeys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new AgentConfigurationValidationError(path, "must be an object");
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new AgentConfigurationValidationError(path, "must be a plain JSON object");
  }
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.some((key) => typeof key !== "string")) {
    throw new AgentConfigurationValidationError(path, "must not contain symbol keys");
  }
  const stringKeys = ownKeys as string[];
  const expected = new Set(expectedKeys);
  const unknown = stringKeys.filter((key) => !expected.has(key));
  const missing = expectedKeys.filter((key) => !stringKeys.includes(key));
  if (unknown.length > 0 || missing.length > 0 || stringKeys.length !== expectedKeys.length) {
    const details = [
      unknown.length > 0 ? `unknown keys: ${unknown.join(", ")}` : "",
      missing.length > 0 ? `missing keys: ${missing.join(", ")}` : "",
    ].filter(Boolean).join("; ");
    throw new AgentConfigurationValidationError(path, `must contain exactly ${expectedKeys.join(", ")}${details ? ` (${details})` : ""}`);
  }

  const record: Record<string, unknown> = Object.create(null);
  for (const key of expectedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw new AgentConfigurationValidationError(`${path}.${key}`, "must be an enumerable data property");
    }
    record[key] = descriptor.value;
  }
  return Object.freeze(record);
}

function exactArray(value: unknown, path: string, maxLength: number): readonly unknown[] {
  if (!Array.isArray(value) || value.length > maxLength) {
    throw new AgentConfigurationValidationError(path, `must be an array of at most ${maxLength} items`);
  }
  const allowedKeys = new Set(["length", ...Array.from({ length: value.length }, (_, index) => String(index))]);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key !== "string" || !allowedKeys.has(key)) {
      throw new AgentConfigurationValidationError(path, "must be a dense JSON array without extra properties");
    }
  }
  const result: unknown[] = [];
  for (let index = 0; index < value.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
    if (!descriptor || !("value" in descriptor) || !descriptor.enumerable) {
      throw new AgentConfigurationValidationError(`${path}[${index}]`, "must be an enumerable data item");
    }
    result.push(descriptor.value);
  }
  return Object.freeze(result);
}

function uniqueStrings<Value extends string>(
  value: unknown,
  path: string,
  maxLength: number,
  parse: (item: unknown, itemPath: string) => Value,
): readonly Value[] {
  const input = exactArray(value, path, maxLength);
  const seen = new Set<string>();
  const output = input.map((item, index) => {
    const parsed = parse(item, `${path}[${index}]`);
    if (seen.has(parsed)) {
      throw new AgentConfigurationValidationError(`${path}[${index}]`, `duplicates ${JSON.stringify(parsed)}`);
    }
    seen.add(parsed);
    return parsed;
  });
  return Object.freeze(output);
}

function identifier<Value extends string>(
  value: unknown,
  path: string,
  pattern: RegExp,
  kind: string,
): Value {
  if (typeof value !== "string" || !pattern.test(value)) {
    throw new AgentConfigurationValidationError(path, `must be a valid immutable ${kind} identifier`);
  }
  return value as Value;
}

/** Validate without defaults or coercion and return an immutable plain-data copy. */
export function validateAgentConfigurationV1(value: unknown): AgentConfigurationV1 {
  const root = exactRecord(value, "configuration", ["prompt", "tools", "skills", "policy"]);
  const tools = exactRecord(root.tools, "configuration.tools", ["builtins", "manifests"]);
  const policy = exactRecord(root.policy, "configuration.policy", [
    "tenantNetworkEgress",
    "credentialProjection",
    "privilegedExternalEffects",
    "agentInvocation",
  ]);

  const builtins = uniqueStrings(
    tools.builtins,
    "configuration.tools.builtins",
    AGENT_CONFIG_V1_BUILTIN_TOOLS.length,
    (item, path) => {
      if (typeof item !== "string" || !(AGENT_CONFIG_V1_BUILTIN_TOOLS as readonly string[]).includes(item)) {
        throw new AgentConfigurationValidationError(
          path,
          `must be one of ${AGENT_CONFIG_V1_BUILTIN_TOOLS.join(", ")}`,
        );
      }
      return item as AgentConfigV1BuiltinTool;
    },
  );
  const manifests = uniqueStrings(
    tools.manifests,
    "configuration.tools.manifests",
    MAX_ASSET_REFERENCES,
    (item, path) => identifier<ToolManifestVersionId>(item, path, TOOL_MANIFEST_VERSION_ID, "tool manifest version"),
  );
  const skills = uniqueStrings(
    root.skills,
    "configuration.skills",
    MAX_ASSET_REFERENCES,
    (item, path) => identifier<SkillVersionId>(item, path, SKILL_VERSION_ID, "skill version"),
  );

  for (const key of [
    "tenantNetworkEgress",
    "credentialProjection",
    "privilegedExternalEffects",
    "agentInvocation",
  ] as const) {
    if (policy[key] !== "none") {
      throw new AgentConfigurationValidationError(
        `configuration.policy.${key}`,
        'must be exactly "none" in Alpha schema v1',
      );
    }
  }

  return Object.freeze({
    prompt: stringValue(root.prompt, "configuration.prompt", MAX_PROMPT_BYTES),
    tools: Object.freeze({ builtins, manifests }),
    skills,
    policy: Object.freeze({
      tenantNetworkEgress: "none" as const,
      credentialProjection: "none" as const,
      privilegedExternalEffects: "none" as const,
      agentInvocation: "none" as const,
    }),
  });
}
