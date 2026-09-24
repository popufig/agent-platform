import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as path from "node:path";
import test from "node:test";
import { createCanonicalBindingV4, deploymentBindingV4ProductSetDigest } from "./deployment-binding-v4.ts";
import { createALocalFilePublicationPort } from "./deployment-binding-file-v4.ts";
import { createALocalRepairProvenancePort } from "./deployment-binding-repair-v4.ts";

const binding = createCanonicalBindingV4({
  configured_image_reference: "registry.example/agent-runtime@sha256:" + "a".repeat(64),
  daemon_container_port: 9090,
  document_version: 4,
  fleet_owner: "f".repeat(32),
  full_image_identity: `sha256:${"a".repeat(64)}`,
  immutable_product_set_digest: deploymentBindingV4ProductSetDigest([{
    agent_id: "agt_" + "A".repeat(22), agent_key: "agent-a", assets: [], config_version: 1,
    configuration_digest: `sha256:${"b".repeat(64)}`, daemon_port: 4100, org_id: "org-alpha",
    resolved_bundle_digest: `sha256:${"c".repeat(64)}`, session_id: "ses_" + "S".repeat(22),
    session_key: "session-a", slot_id: "slot-a", slot_ordinal: 0, web_port: 5100,
  }]),
  product_members: [{
    agent_id: "agt_" + "A".repeat(22), agent_key: "agent-a", assets: [], config_version: 1,
    configuration_digest: `sha256:${"b".repeat(64)}`, daemon_port: 4100, org_id: "org-alpha",
    resolved_bundle_digest: `sha256:${"c".repeat(64)}`, session_id: "ses_" + "S".repeat(22),
    session_key: "session-a", slot_id: "slot-a", slot_ordinal: 0, web_port: 5100,
  }],
  scope_id: "f".repeat(32),
});

test("file port installs exact owner-only file and treats it as non-authoritative cache", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "stage3-file-"));
  try {
    const port = createALocalFilePublicationPort(root);
    assert.equal((await port.installExact(binding)).outcome, "INSTALLED");
    assert.equal((await port.installExact(binding)).outcome, "ALREADY_PRESENT");
    await port.readAndVerifyExact(binding);
    const files = await fs.readdir(path.join(root, "bindings"));
    assert.deepEqual(files, [`${binding.bindingId}.v4.json`]);
  } finally { await fs.rm(root, { recursive: true, force: true }); }
});

test("file port rejects byte-different replacement and repair permit is one-use", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "stage3-repair-"));
  try {
    const port = createALocalFilePublicationPort(root);
    await port.installExact(binding);
    const repair = createALocalRepairProvenancePort();
    const permit = repair.mintFileRepairPermit(binding);
    let dispatches = 0;
    await repair.acceptFileRepair(permit, { expectedBinding: binding, dispatch: async () => { dispatches += 1; } });
    assert.equal(dispatches, 1);
    await assert.rejects(() => repair.acceptFileRepair(permit, { expectedBinding: binding, dispatch: async () => undefined }), /single-use/);
    const target = path.join(root, "bindings", `${binding.bindingId}.v4.json`);
    const tampered = Buffer.from(binding.envelopeBytes);
    tampered[tampered.length - 2] = 0x20;
    await fs.writeFile(target, tampered);
    await assert.rejects(() => port.installExact(binding), /FILE_CONFLICT|bytes differ/);
  } finally { await fs.rm(root, { recursive: true, force: true }); }
});

test("file and repair ports reject structurally forged binding objects", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "stage3-forge-"));
  try {
    const port = createALocalFilePublicationPort(root);
    const forged = { bindingId: binding.bindingId, bindingDigest: binding.bindingDigest, envelopeBytes: binding.envelopeBytes } as never;
    await assert.rejects(() => port.installExact(forged), /minted by the v4 owner/);
    const repair = createALocalRepairProvenancePort();
    assert.throws(() => repair.mintFileRepairPermit(forged), /minted by the v4 owner/);
  } finally { await fs.rm(root, { recursive: true, force: true }); }
});
