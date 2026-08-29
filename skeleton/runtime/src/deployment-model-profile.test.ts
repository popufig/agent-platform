import assert from "node:assert/strict";
import test from "node:test";
import {
  createDeploymentModelProfile,
  loadDeploymentModelProfile,
} from "./deployment-model-profile.ts";

const INPUT = {
  profileId: "alpha-crs-gpt56-v1",
  baseUrl: "https://relay.example.test/openai/v1",
  modelId: "gpt-5.6-sol",
  effort: "high" as const,
};

test("deployment model profile is immutable, non-secret, and content addressed", () => {
  const profile = createDeploymentModelProfile(INPUT);
  assert.equal(profile.profileId, INPUT.profileId);
  assert.match(profile.profileDigest, /^[a-f0-9]{64}$/);
  assert.equal(profile.provider, "crs");
  assert.equal(profile.api, "openai-responses");
  assert.equal(Object.isFrozen(profile), true);
  assert.equal(Object.isFrozen(profile.input), true);
  assert.equal("apiKey" in profile, false);
  assert.notEqual(
    createDeploymentModelProfile({ ...INPUT, effort: "medium" }).profileDigest,
    profile.profileDigest,
  );
});

test("trusted startup configuration is mandatory and exact", () => {
  assert.throws(() => loadDeploymentModelProfile({}), /AGENT_MODEL_PROFILE_ID is required/);
  assert.throws(
    () => loadDeploymentModelProfile({
      AGENT_MODEL_PROFILE_ID: INPUT.profileId,
      CRS_BASE_URL: INPUT.baseUrl,
      AGENT_MODEL: INPUT.modelId,
    }),
    /AGENT_EFFORT is required/,
  );
  assert.throws(() => createDeploymentModelProfile({ ...INPUT, effort: "max" as "high" }), /AGENT_EFFORT/);
  assert.throws(
    () => createDeploymentModelProfile({ ...INPUT, baseUrl: "https://user:secret@example.test/v1" }),
    /must not contain credentials/,
  );
  assert.throws(
    () => createDeploymentModelProfile({ ...INPUT, apiKey: "secret" } as typeof INPUT),
    /contain exactly/,
  );
});

test("CRS transport requires HTTPS except for IP-literal loopback development endpoints", () => {
  assert.equal(
    createDeploymentModelProfile({ ...INPUT, baseUrl: "http://127.0.0.1:43123/v1" }).baseUrl,
    "http://127.0.0.1:43123/v1",
  );
  assert.equal(
    createDeploymentModelProfile({ ...INPUT, baseUrl: "http://127.255.255.254/v1" }).baseUrl,
    "http://127.255.255.254/v1",
  );
  assert.equal(
    createDeploymentModelProfile({ ...INPUT, baseUrl: "http://[::1]:43123/v1" }).baseUrl,
    "http://[::1]:43123/v1",
  );
  for (const baseUrl of [
    "http://localhost:43123/v1",
    "http://0.0.0.0:43123/v1",
    "http://100.64.0.1:43123/v1",
    "http://192.168.1.1:43123/v1",
    "http://example.test/v1",
    "http://127.1:43123/v1",
    "http://127.00.0.1:43123/v1",
    "http://2130706433:43123/v1",
    "http://0x7f000001:43123/v1",
    "http://127.0.0.1.:43123/v1",
  ]) {
    assert.throws(
      () => createDeploymentModelProfile({ ...INPUT, baseUrl }),
      /must use HTTPS/,
      baseUrl,
    );
  }
});
