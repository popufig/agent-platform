// Mechanical original model codec/client-seam tests against the successor.
import assert from "node:assert/strict";
import test from "node:test";
import { createModelClientFromFinalV12Profile, loadCanonicalFinalV12ModelProfile, parseCanonicalFinalV12ModelProfile, } from "./.stage-05-model-origin-draft-20260922.ts";
const sourceEnv = {
    CRS_BASE_URL: "https://relay.example.test/openai/v1",
    AGENT_MODEL: "gpt-5.6-sol",
    AGENT_EFFORT: "high",
};
test("final model profile is canonical, profileId-free and immutable", () => {
    const profile = loadCanonicalFinalV12ModelProfile(sourceEnv);
    assert.equal("profileId" in profile.source, false);
    assert.equal(profile.source.provider, "crs");
    assert.equal(profile.source.api, "openai-responses");
    assert.equal(profile.profileDigest.length, 64);
    const bytes = profile.canonicalBytes;
    assert.deepEqual(Object.keys(JSON.parse(bytes.toString("utf8"))), [
        "api", "base_url", "context_window", "effort", "input", "max_tokens", "model_id", "provider", "reasoning",
    ]);
    bytes.fill(0);
    assert.notEqual(profile.canonicalBytes[0], 0);
    assert.deepEqual(parseCanonicalFinalV12ModelProfile(profile.canonicalBytes).source, profile.source);
});
test("final model profile rejects noncanonical URL spellings and retained-byte mutations", () => {
    assert.throws(() => loadCanonicalFinalV12ModelProfile({ ...sourceEnv, CRS_BASE_URL: "https://relay.example.test:443/openai/v1" }));
    const profile = loadCanonicalFinalV12ModelProfile(sourceEnv);
    const mutated = profile.canonicalBytes;
    mutated[0] = 0x20;
    assert.throws(() => parseCanonicalFinalV12ModelProfile(mutated));
});
test("model client factory requires an owner-minted profile and passes the same object to the broker", async () => {
    const profile = loadCanonicalFinalV12ModelProfile(sourceEnv);
    const seen = [];
    const client = await createModelClientFromFinalV12Profile(profile, {
        credentialFor: async (value) => { seen.push(value); return "opaque"; },
    });
    await client.complete(["hello"], "opaque");
    assert.equal(seen[0], profile);
    await assert.rejects(() => createModelClientFromFinalV12Profile({
        source: profile.source,
        canonicalBytes: profile.canonicalBytes,
        profileDigest: profile.profileDigest,
    }, { credentialFor: async () => "opaque" }));
});
