import assert from "node:assert/strict";
import test from "node:test";
import {
  bareToFullSha256V4,
  createCanonicalBindingV4,
  deploymentBindingV4ProductSetDigest,
  fullToBareSha256V4,
  parseCanonicalBindingV4Envelope,
  DeploymentBindingV4Error,
  type DeploymentBindingV4ProductMember,
} from "./deployment-binding-v4.ts";

const full = (character: string) => `sha256:${character.repeat(64)}` as const;
const member = (ordinal = 0): DeploymentBindingV4ProductMember => ({
  agent_id: "agt_" + "A".repeat(22),
  agent_key: "agent-a",
  assets: [
    { asset_digest: full("1"), asset_kind: "TOOL_MANIFEST", asset_ordinal: 0, asset_version_id: "tmv_" + "T".repeat(22) },
    { asset_digest: full("2"), asset_kind: "SKILL", asset_ordinal: 1, asset_version_id: "skv_" + "S".repeat(22) },
  ],
  config_version: 1,
  configuration_digest: full("3"),
  daemon_port: 4100 + ordinal,
  org_id: "org-alpha",
  resolved_bundle_digest: full("4"),
  session_id: "ses_" + "B".repeat(22),
  session_key: "session-a",
  slot_id: "slot-a" + ordinal,
  slot_ordinal: ordinal,
  web_port: 5100 + ordinal,
});

function payload() {
  const members = [member()];
  return {
    configured_image_reference: "registry.example/agent-runtime@sha256:" + "a".repeat(64),
    daemon_container_port: 9090 as const,
    document_version: 4 as const,
    fleet_owner: "f".repeat(32),
    full_image_identity: full("a"),
    immutable_product_set_digest: deploymentBindingV4ProductSetDigest(members),
    product_members: members,
    scope_id: "f".repeat(32),
  } as const;
}

test("v4 codec emits and parses one exact content-addressed envelope", () => {
  const binding = createCanonicalBindingV4(payload());
  assert.equal(binding.documentVersion, 4);
  assert.equal(binding.bindingId, `bdg_${binding.bindingDigest.slice(7)}`);
  assert.deepEqual(Object.keys(JSON.parse(binding.payloadBytes.toString("utf8"))), [
    "configured_image_reference", "daemon_container_port", "document_version", "fleet_owner", "full_image_identity", "immutable_product_set_digest", "product_members", "scope_id",
  ]);
  assert.deepEqual(Object.keys(JSON.parse(binding.envelopeBytes.toString("utf8"))), ["binding_digest", "binding_id", "document_version", "payload_base64"]);
  const parsed = parseCanonicalBindingV4Envelope(binding.envelopeBytes);
  assert.deepEqual(parsed.payloadBytes, binding.payloadBytes);
  const bytes = binding.envelopeBytes;
  bytes.fill(0);
  assert.notEqual(binding.envelopeBytes[0], 0);
});

test("v4 codec rejects V3, wrong member order and digest substitution", () => {
  assert.throws(() => createCanonicalBindingV4({ ...payload(), document_version: 3 } as never), (error: unknown) => error instanceof DeploymentBindingV4Error);
  const wrongOrder = [{ ...member(), assets: [{ asset_digest: full("2"), asset_kind: "SKILL", asset_ordinal: 0, asset_version_id: "skv_" + "S".repeat(22) }, { asset_digest: full("1"), asset_kind: "TOOL_MANIFEST", asset_ordinal: 1, asset_version_id: "tmv_" + "T".repeat(22) }] }];
  assert.throws(() => createCanonicalBindingV4({ ...payload(), product_members: wrongOrder, immutable_product_set_digest: deploymentBindingV4ProductSetDigest(wrongOrder) } as never));
  assert.throws(() => createCanonicalBindingV4({ ...payload(), immutable_product_set_digest: full("e") } as never));
});

test("v4 full/bare conversion is strict and single-purpose", () => {
  const bare = "b".repeat(64);
  assert.equal(fullToBareSha256V4(`sha256:${bare}`), bare);
  assert.equal(bareToFullSha256V4(bare), `sha256:${bare}`);
  assert.throws(() => fullToBareSha256V4(bare));
  assert.throws(() => bareToFullSha256V4(`sha256:${bare}`));
});

