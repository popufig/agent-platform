import assert from "node:assert/strict";
import test from "node:test";
import { loadCanonicalFinalV12ModelProfile } from "./platform/canonical-final-v12-model-profile.ts";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest } from "./deployment-binding-v4.ts";

test("Stage 3 GREEN: final model profile does not expose a selector id", () => {
  const profile = loadCanonicalFinalV12ModelProfile({
    CRS_BASE_URL: "https://relay.example.test/openai/v1",
    AGENT_MODEL: "gpt-5.6-sol",
    AGENT_EFFORT: "high",
  });
  // Intended final-v12 behavior: profileId is absent from canonical source.
  assert.equal("profileId" in profile, false);
});

test("Stage 3 GREEN: final v4 boundary rejects a V3 document", () => {
  const productMembers = [{
      agent_id: "agt_" + "A".repeat(22),
      agent_key: "agent-a",
      assets: [],
      configuration_digest: "sha256:" + "d".repeat(64),
      config_version: 1,
      daemon_port: 4100,
      org_id: "org-alpha",
      resolved_bundle_digest: "sha256:" + "e".repeat(64),
      session_id: "ses_" + "S".repeat(22),
      session_key: "session-a",
      slot_id: "slot-a",
      slot_ordinal: 0,
      web_port: 5100,
    }] as const;
  const payload = {
    configured_image_reference: "registry.example/agent-runtime@sha256:" + "a".repeat(64),
    daemon_container_port: 9090,
    document_version: 3,
    fleet_owner: "a".repeat(32),
    full_image_identity: "sha256:" + "b".repeat(64),
    immutable_product_set_digest: deploymentBindingV4ProductSetDigest(productMembers),
    product_members: productMembers,
    scope_id: "a".repeat(32),
  };
  // The predecessor accepts this. The fresh-only v4 owner must reject it.
  assert.throws(() => createCanonicalBindingV4(payload as never));
});
