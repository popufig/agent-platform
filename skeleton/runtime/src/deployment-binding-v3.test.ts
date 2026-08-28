import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as net from "node:net";
import * as nodePath from "node:path";
import test from "node:test";
import {
  bareSha256DigestFromFull,
  createDeploymentBindingV3,
  DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES,
  DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES,
  DeploymentBindingV3Error,
  deploymentBindingV3FilePath,
  deploymentBindingV3ProductSetDigest,
  fullSha256DigestFromBare,
  installDeploymentBindingV3File,
  parseDeploymentBindingV3Envelope,
  readDeploymentBindingV3File,
  type DeploymentBindingV3Payload,
  type DeploymentBindingV3ProductMember,
  type DeploymentBindingV3Document,
} from "./deployment-binding-v3.ts";

const digest = (character: string) => `sha256:${character.repeat(64)}` as const;
const FILE_WRITE_ATTRIBUTION = Object.freeze({
  servicePrincipalId: "svc-fleet-provisioner",
  traceId: "trace-binding-v3-test",
  reason: "publish exact test binding",
});
const platformId = (prefix: "agt_" | "ses_" | "tmv_" | "skv_", character: string) =>
  `${prefix}${character.repeat(22)}`;

function member(overrides: Partial<DeploymentBindingV3ProductMember> = {}): DeploymentBindingV3ProductMember {
  return {
    agent_id: platformId("agt_", "A"),
    agent_key: "agent-a",
    assets: [
      {
        asset_digest: digest("4"),
        asset_kind: "TOOL_MANIFEST",
        asset_ordinal: 0,
        asset_version_id: platformId("tmv_", "T"),
      },
      {
        asset_digest: digest("5"),
        asset_kind: "SKILL",
        asset_ordinal: 0,
        asset_version_id: platformId("skv_", "S"),
      },
    ],
    config_digest: digest("2"),
    config_version: 7,
    daemon_port: 4100,
    org_id: "org-alpha",
    resolved_bundle_digest: digest("3"),
    session_id: platformId("ses_", "A"),
    session_key: "session-a",
    slot_id: "slot-a",
    slot_ordinal: 0,
    web_port: 5100,
    ...overrides,
  };
}

function bindingPayload(
  members: readonly DeploymentBindingV3ProductMember[] = [member()],
  overrides: Partial<DeploymentBindingV3Payload> = {},
): DeploymentBindingV3Payload {
  return {
    configured_image_reference: "agent-platform-runtime:alpha",
    daemon_container_port: 9090,
    document_version: 3,
    fleet_owner: "a".repeat(32),
    full_image_identity: digest("1"),
    immutable_product_set_digest: deploymentBindingV3ProductSetDigest(members),
    product_members: members,
    scope_id: "a".repeat(32),
    ...overrides,
  };
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

function bindingError(code?: DeploymentBindingV3Error["code"]): (error: unknown) => boolean {
  return (error: unknown) =>
    error instanceof DeploymentBindingV3Error && (code === undefined || error.code === code);
}

function stateFixture(prefix: string): { readonly root: string; readonly cleanup: () => void } {
  const root = fs.realpathSync(fs.mkdtempSync(nodePath.join("/tmp", prefix)));
  fs.chmodSync(root, 0o700);
  return {
    root,
    cleanup: () => fs.rmSync(root, { recursive: true, force: true }),
  };
}

function shortStateFixture(): { readonly root: string; readonly cleanup: () => void } {
  for (const suffix of "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789") {
    const candidate = nodePath.join("/tmp", suffix);
    try {
      fs.mkdirSync(candidate, { mode: 0o700 });
      const root = fs.realpathSync(candidate);
      fs.chmodSync(root, 0o700);
      return {
        root,
        cleanup: () => fs.rmSync(root, { recursive: true, force: true }),
      };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
  }
  throw new Error("no short private /tmp path is available for Unix-domain-socket testing");
}

test("v3 binding uses exact canonical payload bytes for both content identities", () => {
  const payload = bindingPayload();
  const first = createDeploymentBindingV3(payload);
  const second = createDeploymentBindingV3(clone(payload));
  const payloadHash = crypto.createHash("sha256").update(first.payloadBytes).digest("hex");

  assert.equal(first.bindingId, `bdg_${payloadHash}`);
  assert.equal(first.bindingDigest, `sha256:${payloadHash}`);
  assert.deepEqual(first.payloadBytes, second.payloadBytes);
  assert.deepEqual(first.envelopeBytes, second.envelopeBytes);
  assert.equal(first.payloadBytes.at(-1), "}".charCodeAt(0));
  assert.equal(first.envelopeBytes.at(-1), "}".charCodeAt(0));
  assert.deepEqual(Object.keys(JSON.parse(first.payloadBytes.toString("utf8"))), [
    "configured_image_reference",
    "daemon_container_port",
    "document_version",
    "fleet_owner",
    "full_image_identity",
    "immutable_product_set_digest",
    "product_members",
    "scope_id",
  ]);
  assert.deepEqual(Object.keys(JSON.parse(first.envelopeBytes.toString("utf8"))), [
    "binding_digest",
    "binding_id",
    "document_version",
    "payload_base64",
  ]);
  assert.deepEqual(parseDeploymentBindingV3Envelope(first.envelopeBytes).envelopeBytes, first.envelopeBytes);

  const returned = first.envelopeBytes;
  returned.fill(0);
  assert.notEqual(first.envelopeBytes[0], 0);
});

test("one strict digest converter accepts only the frozen full/bare forms", () => {
  const bare = "b".repeat(64);
  assert.equal(fullSha256DigestFromBare(bare), `sha256:${bare}`);
  assert.equal(bareSha256DigestFromFull(`sha256:${bare}`), bare);
  for (const invalid of [bare.toUpperCase(), `sha256:${bare}`, `${bare}0`, ` ${bare}`]) {
    assert.throws(() => fullSha256DigestFromBare(invalid), bindingError("INVALID_DEPLOYMENT_BINDING"));
  }
  for (const invalid of [bare, `SHA256:${bare}`, `sha256:${bare.toUpperCase()}`, `sha256:sha256:${bare}`]) {
    assert.throws(() => bareSha256DigestFromFull(invalid), bindingError("INVALID_DEPLOYMENT_BINDING"));
  }
  let coercions = 0;
  const coercingBare = { toString: () => { coercions += 1; return bare; } };
  const coercingFull = { toString: () => { coercions += 1; return `sha256:${bare}`; } };
  for (const invalid of [new String(bare), coercingBare]) {
    assert.throws(() => fullSha256DigestFromBare(invalid), bindingError("INVALID_DEPLOYMENT_BINDING"));
  }
  for (const invalid of [new String(`sha256:${bare}`), coercingFull]) {
    assert.throws(() => bareSha256DigestFromFull(invalid), bindingError("INVALID_DEPLOYMENT_BINDING"));
  }
  assert.equal(coercions, 0);
});

test("product-set digest covers the canonical member array alone and declared order matters", () => {
  const first = member();
  const second = member({
    daemon_port: 4101,
    session_id: platformId("ses_", "B"),
    session_key: "session-b",
    slot_id: "slot-b",
    slot_ordinal: 1,
    web_port: 5101,
  });
  const aggregate = deploymentBindingV3ProductSetDigest([first, second]);
  const document = createDeploymentBindingV3(bindingPayload([first, second]));
  assert.equal(document.payload.immutable_product_set_digest, aggregate);

  const reversed = [
    { ...second, slot_ordinal: 0 },
    { ...first, slot_ordinal: 1 },
  ];
  assert.notEqual(deploymentBindingV3ProductSetDigest(reversed), aggregate);
});

test("Agent-level invariants use the composite org_id plus agent_id principal", () => {
  const first = member();
  const secondOrganization = member({
    agent_key: "agent-b",
    config_digest: digest("6"),
    config_version: 8,
    daemon_port: 4101,
    org_id: "org-beta",
    resolved_bundle_digest: digest("7"),
    session_id: platformId("ses_", "B"),
    session_key: "session-a",
    slot_id: "slot-b",
    slot_ordinal: 1,
    web_port: 5101,
  });
  assert.doesNotThrow(() => deploymentBindingV3ProductSetDigest([first, secondOrganization]));
  assert.throws(
    () => deploymentBindingV3ProductSetDigest([
      first,
      { ...secondOrganization, agent_key: first.agent_key },
    ]),
    bindingError("INVALID_DEPLOYMENT_BINDING"),
  );

  const sameAgentDrift = member({
    config_digest: digest("9"),
    daemon_port: 4101,
    session_id: platformId("ses_", "B"),
    session_key: "session-b",
    slot_id: "slot-b",
    slot_ordinal: 1,
    web_port: 5101,
  });
  assert.throws(
    () => deploymentBindingV3ProductSetDigest([first, sameAgentDrift]),
    bindingError("INVALID_DEPLOYMENT_BINDING"),
  );
});

test("closed v3 schema rejects v2, extras, nulls, coercion, and inconsistent fields", () => {
  const valid = bindingPayload();
  const invalidValues: unknown[] = [
    { ...valid, document_version: 2 },
    { ...valid, extra: true },
    { ...valid, scope_id: "b".repeat(32) },
    { ...valid, full_image_identity: "1".repeat(64) },
    { ...valid, immutable_product_set_digest: digest("f") },
    { ...valid, daemon_container_port: "9090" },
    { ...valid, product_members: [{ ...valid.product_members[0]!, daemon_port: 1023 }] },
    { ...valid, product_members: [{ ...valid.product_members[0]!, config_version: -0 }] },
    { ...valid, product_members: [{ ...valid.product_members[0]!, org_id: null }] },
    { ...valid, product_members: [{ ...valid.product_members[0]!, unknown: 1 }] },
  ];
  for (const value of invalidValues) {
    assert.throws(() => createDeploymentBindingV3(value), bindingError());
  }
});

test("member and asset arrays enforce declared ordinals, kinds, ids, and shared host ports", () => {
  const first = member();
  const second = member({
    daemon_port: 4101,
    session_id: platformId("ses_", "B"),
    session_key: "session-b",
    slot_id: "slot-b",
    slot_ordinal: 1,
    web_port: 5101,
  });
  const badSets: unknown[] = [
    [{ ...first, slot_ordinal: 1 }],
    [first, { ...second, slot_id: first.slot_id }],
    [first, { ...second, session_id: first.session_id }],
    [first, { ...second, daemon_port: first.web_port }],
    [{ ...first, assets: [...first.assets].reverse() }],
    [{ ...first, assets: [{ ...first.assets[0]!, asset_ordinal: 1 }, first.assets[1]!] }],
    [{ ...first, assets: [{ ...first.assets[0]!, asset_version_id: platformId("skv_", "S") }, first.assets[1]!] }],
  ];
  for (const members of badSets) {
    assert.throws(() => deploymentBindingV3ProductSetDigest(members), bindingError());
  }
});

test("builder rejects sparse, accessor-backed, and property-extended arrays before normalization", () => {
  const sparse = Array(1) as unknown[];
  const extended = [member()] as unknown[] & { extra?: boolean };
  extended.extra = true;
  const accessor = [member()];
  Object.defineProperty(accessor, "0", { enumerable: true, get: () => member() });
  for (const value of [sparse, extended, accessor]) {
    assert.throws(() => deploymentBindingV3ProductSetDigest(value), bindingError());
  }
});

test("reader rejects malformed, BOM-prefixed, noncanonical, and self-inconsistent envelope bytes", () => {
  const document = createDeploymentBindingV3(bindingPayload());
  const envelope = JSON.parse(document.envelopeBytes.toString("utf8")) as Record<string, unknown>;
  const payload = document.payloadBytes;
  const noncanonicalPayload = Buffer.concat([Buffer.from(" "), payload]);
  const noncanonicalHash = crypto.createHash("sha256").update(noncanonicalPayload).digest("hex");
  const noncanonicalPayloadEnvelope = Buffer.from(JSON.stringify({
    binding_digest: `sha256:${noncanonicalHash}`,
    binding_id: `bdg_${noncanonicalHash}`,
    document_version: 3,
    payload_base64: noncanonicalPayload.toString("base64"),
  }));
  const invalidEnvelopes = [
    Buffer.from([0xff]),
    Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), document.envelopeBytes]),
    Buffer.concat([document.envelopeBytes, Buffer.from("\n")]),
    Buffer.from(JSON.stringify({ ...envelope, document_version: 2 })),
    Buffer.from(JSON.stringify({ ...envelope, binding_digest: document.bindingDigest.toUpperCase() })),
    Buffer.from(JSON.stringify({ ...envelope, binding_id: `bdg_${"f".repeat(64)}` })),
    Buffer.from(JSON.stringify({ ...envelope, payload_base64: "abc" })),
    noncanonicalPayloadEnvelope,
  ];
  for (const bytes of invalidEnvelopes) {
    assert.throws(() => parseDeploymentBindingV3Envelope(bytes), bindingError());
  }
});

test("reader enforces envelope and decoded-payload byte limits before JSON parse", () => {
  assert.throws(
    () => parseDeploymentBindingV3Envelope(Buffer.alloc(DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES + 1, 0x20)),
    bindingError("DEPLOYMENT_BINDING_TOO_LARGE"),
  );
  const oversizedPayload = Buffer.alloc(DEPLOYMENT_BINDING_V3_PAYLOAD_MAX_BYTES + 1, 0x20);
  const envelope = Buffer.from(JSON.stringify({
    binding_digest: digest("0"),
    binding_id: `bdg_${"0".repeat(64)}`,
    document_version: 3,
    payload_base64: oversizedPayload.toString("base64"),
  }));
  assert.ok(envelope.byteLength < DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES);
  assert.throws(
    () => parseDeploymentBindingV3Envelope(envelope),
    bindingError("DEPLOYMENT_BINDING_TOO_LARGE"),
  );

  let coercions = 0;
  const coercingBytes = {
    get byteLength() { coercions += 1; return 0; },
    [Symbol.iterator]() { coercions += 1; return [][Symbol.iterator](); },
    toString() { coercions += 1; return ""; },
  };
  assert.throws(
    () => parseDeploymentBindingV3Envelope(coercingBytes),
    bindingError("INVALID_DEPLOYMENT_BINDING"),
  );
  assert.equal(coercions, 0);

  for (const proxied of [
    new Proxy(Buffer.from("{}"), {
      get() { coercions += 1; return undefined; },
      getPrototypeOf() { coercions += 1; return Buffer.prototype; },
    }),
    new Proxy(new Uint8Array(), {
      get() { coercions += 1; return undefined; },
      getPrototypeOf() { coercions += 1; return Uint8Array.prototype; },
    }),
  ]) {
    assert.throws(
      () => parseDeploymentBindingV3Envelope(proxied),
      bindingError("INVALID_DEPLOYMENT_BINDING"),
    );
  }
  assert.equal(coercions, 0);

  const shadowedLength = Buffer.alloc(DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES + 1);
  Object.defineProperty(shadowedLength, "byteLength", {
    configurable: true,
    get() { coercions += 1; return 0; },
  });
  assert.throws(
    () => parseDeploymentBindingV3Envelope(shadowedLength),
    bindingError("DEPLOYMENT_BINDING_TOO_LARGE"),
  );
  assert.equal(coercions, 0);

  class ExtendedBytes extends Uint8Array {}
  assert.throws(
    () => parseDeploymentBindingV3Envelope(new ExtendedBytes()),
    bindingError("INVALID_DEPLOYMENT_BINDING"),
  );
});

test("immutable binding cache installs once, safely reuses exact bytes, and reads", async () => {
  const fixture = stateFixture("ap-binding-v3-");
  try {
    const document = createDeploymentBindingV3(bindingPayload());
    const first = await installDeploymentBindingV3File(fixture.root, document, FILE_WRITE_ATTRIBUTION);
    assert.equal(first.reused, false);
    assert.equal(first.path, deploymentBindingV3FilePath(fixture.root, document.bindingId));
    assert.equal(fs.statSync(first.path).mode & 0o777, 0o600);
    assert.equal(fs.statSync(nodePath.dirname(first.path)).mode & 0o777, 0o700);
    assert.deepEqual(fs.readFileSync(first.path), document.envelopeBytes);
    assert.deepEqual(first.attribution, FILE_WRITE_ATTRIBUTION);
    assert.deepEqual((await readDeploymentBindingV3File(fixture.root, document.bindingId)).payloadBytes, document.payloadBytes);

    const retry = await installDeploymentBindingV3File(fixture.root, document, FILE_WRITE_ATTRIBUTION);
    assert.equal(retry.reused, true);
    assert.deepEqual(
      fs.readdirSync(nodePath.dirname(first.path)).sort(),
      [`${document.bindingId}.v3.json`],
    );
  } finally {
    fixture.cleanup();
  }
});

test("concurrent no-replace installers produce one install and proven exact reuses", async () => {
  const fixture = stateFixture("ap-binding-race-");
  try {
    const document = createDeploymentBindingV3(bindingPayload());
    const results = await Promise.all(Array.from(
      { length: 32 },
      async () => await installDeploymentBindingV3File(fixture.root, document, FILE_WRITE_ATTRIBUTION),
    ));
    assert.equal(results.filter((result) => !result.reused).length, 1);
    assert.equal(results.filter((result) => result.reused).length, 31);
    assert.deepEqual(
      fs.readdirSync(nodePath.join(fixture.root, "bindings")),
      [`${document.bindingId}.v3.json`],
    );
  } finally {
    fixture.cleanup();
  }
});

test("immutable binding cache fails closed on bytes, mode, and symbolic-link conflicts", async () => {
  const document = createDeploymentBindingV3(bindingPayload());

  for (const conflict of ["bytes", "mode", "special-mode", "symlink"] as const) {
    const fixture = stateFixture(`ap-binding-${conflict}-`);
    try {
      const path = (await installDeploymentBindingV3File(
        fixture.root,
        document,
        FILE_WRITE_ATTRIBUTION,
      )).path;
      if (conflict === "bytes") fs.writeFileSync(path, "different");
      if (conflict === "mode") fs.chmodSync(path, 0o640);
      if (conflict === "special-mode") fs.chmodSync(path, 0o1600);
      if (conflict === "symlink") {
        fs.unlinkSync(path);
        const target = nodePath.join(fixture.root, "target");
        fs.writeFileSync(target, document.envelopeBytes, { mode: 0o600 });
        fs.symlinkSync(target, path);
      }
      await assert.rejects(
        installDeploymentBindingV3File(fixture.root, document, FILE_WRITE_ATTRIBUTION),
        bindingError("DEPLOYMENT_BINDING_FILE_CONFLICT"),
      );
    } finally {
      fixture.cleanup();
    }
  }
});

function assertBoundedChildReadConflict(root: string, id: string): void {
  const moduleUrl = new URL("./deployment-binding-v3.ts", import.meta.url).href;
  const script = `
    const binding = await import(process.env.BINDING_MODULE_URL);
    try {
      await binding.readDeploymentBindingV3File(process.env.BINDING_ROOT, process.env.BINDING_ID);
      process.exitCode = 2;
    } catch (error) {
      process.exitCode = error instanceof binding.DeploymentBindingV3Error &&
          error.code === "DEPLOYMENT_BINDING_FILE_CONFLICT" ? 0 : 3;
    }
  `;
  const result = spawnSync(
    process.execPath,
    ["--import", "tsx", "--input-type=module", "--eval", script],
    {
      encoding: "utf8",
      env: {
        ...process.env,
        BINDING_ID: id,
        BINDING_MODULE_URL: moduleUrl,
        BINDING_ROOT: root,
      },
      timeout: 1_500,
    },
  );
  assert.equal(result.error, undefined, `binding read child did not terminate: ${result.error?.message ?? ""}`);
  assert.equal(result.status, 0, `binding read child returned ${result.status}: ${result.stderr}`);
}

test("binding file reads reject FIFO and unreadable mode, plus sockets when bind is permitted", async (context) => {
  const fixture = shortStateFixture();
  const bindings = nodePath.join(fixture.root, "bindings");
  fs.mkdirSync(bindings, { mode: 0o700 });
  try {
    const fifoId = `bdg_${"6".repeat(64)}`;
    const fifoPath = deploymentBindingV3FilePath(fixture.root, fifoId);
    const made = spawnSync("mkfifo", [fifoPath], { encoding: "utf8" });
    assert.equal(made.status, 0, made.stderr);
    fs.chmodSync(fifoPath, 0o600);
    assertBoundedChildReadConflict(fixture.root, fifoId);

    const socketId = `bdg_${"7".repeat(64)}`;
    const socketPath = deploymentBindingV3FilePath(fixture.root, socketId);
    const server = net.createServer();
    let socketListening = false;
    try {
      try {
        await new Promise<void>((resolve, reject) => {
          server.once("error", reject);
          server.listen(socketPath, resolve);
        });
        socketListening = true;
        fs.chmodSync(socketPath, 0o600);
        assertBoundedChildReadConflict(fixture.root, socketId);
      } catch (error) {
        // The managed test sandbox can forbid creating Unix sockets. FIFO hits
        // the same pre-open non-regular-file branch without relying on bind(2).
        assert.ok(["EACCES", "EPERM"].includes((error as NodeJS.ErrnoException).code ?? ""));
        context.diagnostic(`Unix socket negative control not exercised: ${(error as NodeJS.ErrnoException).code}`);
      }
    } finally {
      if (socketListening) {
        await new Promise<void>((resolve) => server.close(() => resolve()));
      }
    }

    const unreadableId = `bdg_${"8".repeat(64)}`;
    const unreadablePath = deploymentBindingV3FilePath(fixture.root, unreadableId);
    fs.writeFileSync(unreadablePath, "not a binding", { mode: 0o600 });
    fs.chmodSync(unreadablePath, 0o000);
    await assert.rejects(
      readDeploymentBindingV3File(fixture.root, unreadableId),
      bindingError("DEPLOYMENT_BINDING_FILE_CONFLICT"),
    );
  } finally {
    fixture.cleanup();
  }
});

test("binding file reads reject an oversized file without reading it into memory", async () => {
  const fixture = stateFixture("ap-binding-too-large-");
  try {
    const bindingId = `bdg_${"0".repeat(64)}`;
    const bindings = nodePath.join(fixture.root, "bindings");
    fs.mkdirSync(bindings, { mode: 0o700 });
    const path = deploymentBindingV3FilePath(fixture.root, bindingId);
    fs.writeFileSync(path, "", { mode: 0o600 });
    fs.truncateSync(path, DEPLOYMENT_BINDING_V3_ENVELOPE_MAX_BYTES + 1);
    await assert.rejects(
      readDeploymentBindingV3File(fixture.root, bindingId),
      bindingError("DEPLOYMENT_BINDING_TOO_LARGE"),
    );
  } finally {
    fixture.cleanup();
  }
});

test("binding cache requires canonical real owner-only roots and never repairs them", async () => {
  const outer = stateFixture("ap-binding-path-");
  try {
    const document = createDeploymentBindingV3(bindingPayload());
    const realRoot = nodePath.join(outer.root, "real");
    fs.mkdirSync(realRoot, { mode: 0o700 });
    const rootLink = nodePath.join(outer.root, "root-link");
    fs.symlinkSync(realRoot, rootLink);
    await assert.rejects(
      installDeploymentBindingV3File(rootLink, document, FILE_WRITE_ATTRIBUTION),
      bindingError("INSECURE_DEPLOYMENT_BINDING_PATH"),
    );

    fs.mkdirSync(nodePath.join(realRoot, "bindings"), { mode: 0o700 });
    await assert.rejects(
      readDeploymentBindingV3File(realRoot, document.bindingId),
      bindingError("DEPLOYMENT_BINDING_FILE_MISSING"),
    );
    fs.chmodSync(realRoot, 0o750);
    await assert.rejects(
      installDeploymentBindingV3File(realRoot, document, FILE_WRITE_ATTRIBUTION),
      bindingError("INSECURE_DEPLOYMENT_BINDING_PATH"),
    );
    assert.equal(fs.statSync(realRoot).mode & 0o777, 0o750);
    fs.chmodSync(realRoot, 0o1700);
    await assert.rejects(
      installDeploymentBindingV3File(realRoot, document, FILE_WRITE_ATTRIBUTION),
      bindingError("INSECURE_DEPLOYMENT_BINDING_PATH"),
    );
    assert.equal(fs.statSync(realRoot).mode & 0o7777, 0o1700);
  } finally {
    outer.cleanup();
  }
});

test("installer rejects a structurally forged document and re-verifies accepted bytes", async () => {
  const fixture = stateFixture("ap-binding-forged-");
  try {
    const valid = createDeploymentBindingV3(bindingPayload());
    const forged = {
      documentVersion: 3 as const,
      payload: valid.payload,
      payloadBytes: valid.payloadBytes,
      bindingId: `bdg_${"f".repeat(64)}`,
      bindingDigest: digest("f"),
      envelopeBytes: valid.envelopeBytes,
    } as DeploymentBindingV3Document;
    await assert.rejects(
      installDeploymentBindingV3File(fixture.root, forged, FILE_WRITE_ATTRIBUTION),
      bindingError("INVALID_DEPLOYMENT_BINDING"),
    );
    assert.deepEqual(fs.readdirSync(fixture.root), []);
  } finally {
    fixture.cleanup();
  }
});

test("missing or invalid pre-write attribution causes zero filesystem mutation", async () => {
  const invalidAttributions: unknown[] = [
    undefined,
    {},
    { ...FILE_WRITE_ATTRIBUTION, servicePrincipalId: "" },
    { ...FILE_WRITE_ATTRIBUTION, traceId: "bad\0trace" },
    { ...FILE_WRITE_ATTRIBUTION, reason: "" },
    { ...FILE_WRITE_ATTRIBUTION, reason: "x".repeat(1025) },
    { ...FILE_WRITE_ATTRIBUTION, extra: "not closed" },
  ];
  for (const attribution of invalidAttributions) {
    const fixture = stateFixture("ap-binding-attribution-");
    try {
      const install = installDeploymentBindingV3File as unknown as (
        root: string,
        document: DeploymentBindingV3Document,
        value?: unknown,
      ) => Promise<unknown>;
      await assert.rejects(
        install(fixture.root, createDeploymentBindingV3(bindingPayload()), attribution),
        bindingError("INVALID_DEPLOYMENT_BINDING"),
      );
      assert.deepEqual(fs.readdirSync(fixture.root), []);
    } finally {
      fixture.cleanup();
    }
  }
});

test("temporary binding inode is removed when the first file write fails", async (context) => {
  const fixture = stateFixture("ap-binding-write-failure-");
  try {
    const bindings = nodePath.join(fixture.root, "bindings");
    fs.mkdirSync(bindings, { mode: 0o700 });
    const probePath = nodePath.join(fixture.root, "file-handle-probe");
    const probe = await fs.promises.open(probePath, "w", 0o600);
    const fileHandlePrototype = Object.getPrototypeOf(probe) as {
      writeFile: (...arguments_: unknown[]) => Promise<void>;
    };
    await probe.close();
    fs.unlinkSync(probePath);
    context.mock.method(fileHandlePrototype, "writeFile", async () => {
      throw Object.assign(new Error("injected binding write failure"), { code: "EIO" });
    });

    await assert.rejects(
      installDeploymentBindingV3File(
        fixture.root,
        createDeploymentBindingV3(bindingPayload()),
        FILE_WRITE_ATTRIBUTION,
      ),
      (error: unknown) => (error as NodeJS.ErrnoException).code === "EIO",
    );
    assert.deepEqual(fs.readdirSync(bindings), []);
  } finally {
    fixture.cleanup();
  }
});
