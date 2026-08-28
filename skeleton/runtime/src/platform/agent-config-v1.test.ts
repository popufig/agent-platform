import assert from "node:assert/strict";
import test from "node:test";
import {
  AgentConfigurationValidationError,
  validateAgentConfigurationV1,
} from "./agent-config-v1.ts";

const NONE_POLICY = Object.freeze({
  tenantNetworkEgress: "none",
  credentialProjection: "none",
  privilegedExternalEffects: "none",
  agentInvocation: "none",
});

function configuration(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    prompt: "Be useful.",
    tools: { builtins: ["read", "write", "bash"], manifests: [] },
    skills: [],
    policy: NONE_POLICY,
    ...overrides,
  };
}

function rejects(value: unknown, path: string): void {
  assert.throws(
    () => validateAgentConfigurationV1(value),
    (error: unknown) =>
      error instanceof AgentConfigurationValidationError && error.path === path,
  );
}

test("schema v1 accepts only the explicit fail-closed Alpha shape", () => {
  const result = validateAgentConfigurationV1({
    prompt: "Use the approved tools.",
    tools: {
      builtins: ["read", "bash"],
      manifests: ["tmv_1234567890123456789012"],
    },
    skills: ["skv_1234567890123456789012"],
    policy: NONE_POLICY,
  });

  assert.deepEqual(result.tools.builtins, ["read", "bash"]);
  assert.ok(Object.isFrozen(result));
  assert.ok(Object.isFrozen(result.tools));
  assert.ok(Object.isFrozen(result.tools.builtins));
  assert.ok(Object.isFrozen(result.policy));
});

test("schema v1 rejects missing and unknown fields instead of defaulting or widening", () => {
  const missing = configuration();
  delete missing.policy;
  rejects(missing, "configuration");
  rejects(configuration({ model: "tenant-chosen" }), "configuration");
  rejects(configuration({ provider: "other" }), "configuration");
  rejects(configuration({ baseUrl: "https://example.invalid" }), "configuration");
  rejects(configuration({ apiKey: "secret" }), "configuration");
  rejects(configuration({ tools: { builtins: [], manifests: [], module: "./tenant.ts" } }), "configuration.tools");
  rejects(
    configuration({ policy: { ...NONE_POLICY, tenantNetworkEgress: "allow" } }),
    "configuration.policy.tenantNetworkEgress",
  );
});

test("schema v1 rejects duplicate, unknown, malformed, and unbounded references", () => {
  rejects(
    configuration({ tools: { builtins: ["read", "read"], manifests: [] } }),
    "configuration.tools.builtins[1]",
  );
  rejects(
    configuration({ tools: { builtins: ["network"], manifests: [] } }),
    "configuration.tools.builtins[0]",
  );
  rejects(
    configuration({ tools: { builtins: [], manifests: ["tmv_short"] } }),
    "configuration.tools.manifests[0]",
  );
  rejects(configuration({ skills: ["skv_short"] }), "configuration.skills[0]");
  rejects(
    configuration({
      skills: Array.from({ length: 129 }, (_, index) => `skv_${String(index).padStart(22, "0")}`),
    }),
    "configuration.skills",
  );
});

test("schema v1 rejects strings that cannot be preserved as safe UTF-8 data", () => {
  rejects(configuration({ prompt: "contains\0nul" }), "configuration.prompt");
  rejects(configuration({ prompt: "\ud800" }), "configuration.prompt");
  rejects(configuration({ prompt: "x".repeat(64 * 1_024 + 1) }), "configuration.prompt");
});

test("schema v1 rejects accessors, symbols, sparse arrays, and array side channels", () => {
  const accessor = configuration();
  Object.defineProperty(accessor, "prompt", { enumerable: true, get: () => "hidden getter" });
  rejects(accessor, "configuration.prompt");

  const symbol = configuration();
  Object.defineProperty(symbol, Symbol("hidden"), { value: true });
  rejects(symbol, "configuration");

  const sparse = new Array(1);
  rejects(configuration({ tools: { builtins: sparse, manifests: [] } }), "configuration.tools.builtins[0]");

  const extra = ["read"];
  Object.defineProperty(extra, "side", { value: "hidden", enumerable: true });
  rejects(configuration({ tools: { builtins: extra, manifests: [] } }), "configuration.tools.builtins");
});
