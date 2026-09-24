// Mechanical original codec test port against the successor owner.
import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import test from "node:test";
import { SandboxProfileV1ValidationError, createCanonicalFinalV12SandboxProfile, parseCanonicalFinalV12SandboxProfile, } from "./.stage-05-profile-owner-draft-20260922.ts";
const IMAGE_DIGEST = "a".repeat(64);
const CONFIGURED_IMAGE_REFERENCE = `registry.example/agent-runtime@sha256:${IMAGE_DIGEST}`;
const RESOURCE_LIMITS = Object.freeze({
    commandDurationMs: 30_000,
    cpuMillis: 1_000,
    memoryBytes: 536_870_912,
    outputBytesMax: 1_048_576,
    pidsMax: 256,
    turnDurationMs: 120_000,
    workspaceBytesMax: 1_073_741_824,
    workspaceFilesMax: 100_000,
});
const RESOURCE_LIMITS_BYTES = '{"command_duration_ms":30000,"cpu_millis":1000,"memory_bytes":536870912,"output_bytes_max":1048576,"pids_max":256,"turn_duration_ms":120000,"workspace_bytes_max":1073741824,"workspace_files_max":100000}';
const NETWORK_POLICY_BYTES = '{"management_transport":"LOOPBACK_TCP","tenant_egress":"DENY_ALL"}';
const GUEST_CONTRACT_BYTES = '{"guest_port":9090,"isolated_required":true,"network_isolated_required":true,"openat2_resolve_required":true,"root":"/","tenant_exec_hardened_required":true}';
const PROFILE_BYTES = `{"adapter_kind":"DOCKER_PREVIEW","base_image_digest":"${IMAGE_DIGEST}",` +
    `"configured_image_reference":"${CONFIGURED_IMAGE_REFERENCE}",` +
    `"guest_contract":${GUEST_CONTRACT_BYTES},"network_policy":${NETWORK_POLICY_BYTES},` +
    `"resource_limits":${RESOURCE_LIMITS_BYTES},"schema_version":1}`;
const EXPECTED_DIGESTS = Object.freeze({
    resourceLimits: "1b544dd94ca29402ad10beb8afb015177688dfece86c1d523a41a2d308792b5f",
    networkPolicy: "8703568d099dde1c4bb550e6995f2c6277f6e33ac5fdc0a1a067dd5ff67b6b73",
    guestContract: "6ca63ecb5259c23b63236aa0f5a3761ab4e2d177892b4edd95d8954228e23d5f",
    profile: "812acbb4e34c903dd773d900a572b9b914ff448ff3829a65828892d93424a0fc",
});
function seed(overrides = {}) {
    return {
        configuredImageReference: CONFIGURED_IMAGE_REFERENCE,
        resourceLimits: { ...RESOURCE_LIMITS },
        ...overrides,
    };
}
function rejection(action, path) {
    assert.throws(action, (error) => error instanceof SandboxProfileV1ValidationError && error.path === path);
}
function sha256WithDomain(domain, objectBytes) {
    return crypto
        .createHash("sha256")
        .update(Buffer.from(domain, "ascii"))
        .update(Buffer.from([0]))
        .update(Buffer.from(objectBytes, "utf8"))
        .digest("hex");
}
test("createCanonicalFinalV12SandboxProfile freezes the exact v1 bytes and identities", () => {
    const profile = createCanonicalFinalV12SandboxProfile(seed());
    assert.equal(profile.schemaVersion, 1);
    assert.equal(profile.adapterKind, "DOCKER_PREVIEW");
    assert.equal(profile.configuredImageReference, CONFIGURED_IMAGE_REFERENCE);
    assert.equal(profile.baseImageDigest, IMAGE_DIGEST);
    assert.deepEqual(profile.resourceLimits, RESOURCE_LIMITS);
    assert.deepEqual(profile.networkPolicy, {
        managementTransport: "LOOPBACK_TCP",
        tenantEgress: "DENY_ALL",
    });
    assert.deepEqual(profile.guestContract, {
        guestPort: 9090,
        isolatedRequired: true,
        networkIsolatedRequired: true,
        openat2ResolveRequired: true,
        root: "/",
        tenantExecHardenedRequired: true,
    });
    assert.equal(profile.resourceLimitsObjectBytes.toString("utf8"), RESOURCE_LIMITS_BYTES);
    assert.equal(profile.networkPolicyObjectBytes.toString("utf8"), NETWORK_POLICY_BYTES);
    assert.equal(profile.guestContractObjectBytes.toString("utf8"), GUEST_CONTRACT_BYTES);
    assert.equal(profile.canonicalProfileBytes.toString("utf8"), PROFILE_BYTES);
    assert.equal(profile.resourceLimitsDigest, EXPECTED_DIGESTS.resourceLimits);
    assert.equal(profile.networkPolicyDigest, EXPECTED_DIGESTS.networkPolicy);
    assert.equal(profile.guestContractDigest, EXPECTED_DIGESTS.guestContract);
    assert.equal(profile.sandboxProfileDigest, EXPECTED_DIGESTS.profile);
    assert.equal(profile.sandboxProfileId, `sbp_${EXPECTED_DIGESTS.profile}`);
    for (const digest of [
        profile.resourceLimitsDigest,
        profile.networkPolicyDigest,
        profile.guestContractDigest,
        profile.sandboxProfileDigest,
    ]) {
        assert.match(digest, /^[a-f0-9]{64}$/);
    }
    assert.ok(Object.isFrozen(profile));
    assert.ok(Object.isFrozen(profile.resourceLimits));
    assert.ok(Object.isFrozen(profile.networkPolicy));
    assert.ok(Object.isFrozen(profile.guestContract));
});
test("all four digests use domain, NUL separator, and exact declared object bytes", () => {
    const profile = createCanonicalFinalV12SandboxProfile(seed());
    const cases = [
        ["agent-platform/sandbox-resource-limits/v1", RESOURCE_LIMITS_BYTES, profile.resourceLimitsDigest],
        ["agent-platform/sandbox-network-policy/v1", NETWORK_POLICY_BYTES, profile.networkPolicyDigest],
        ["agent-platform/sandbox-guest-contract/v1", GUEST_CONTRACT_BYTES, profile.guestContractDigest],
        ["agent-platform/sandbox-profile/v1", PROFILE_BYTES, profile.sandboxProfileDigest],
    ];
    for (const [domain, bytes, actual] of cases) {
        assert.equal(actual, sha256WithDomain(domain, bytes));
        assert.notEqual(actual, crypto.createHash("sha256").update(domain, "ascii").update(bytes, "utf8").digest("hex"));
        assert.notEqual(actual, crypto.createHash("sha256").update(domain, "ascii").update(bytes, "utf8").update(Buffer.from([0])).digest("hex"));
    }
});
test("returned bytes are defensive copies and semantic input is snapshotted", () => {
    const mutableLimits = { ...RESOURCE_LIMITS };
    const profile = createCanonicalFinalV12SandboxProfile({
        configuredImageReference: CONFIGURED_IMAGE_REFERENCE,
        resourceLimits: mutableLimits,
    });
    mutableLimits.cpuMillis = 7;
    assert.equal(profile.resourceLimits.cpuMillis, 1_000);
    for (const read of [
        () => profile.resourceLimitsObjectBytes,
        () => profile.networkPolicyObjectBytes,
        () => profile.guestContractObjectBytes,
        () => profile.canonicalProfileBytes,
    ]) {
        const before = read();
        const expected = Buffer.from(before);
        before.fill(0);
        assert.deepEqual(read(), expected);
    }
});
test("the semantic seed accepts exactly image plus finite resource limits", () => {
    const missingImage = seed();
    delete missingImage.configuredImageReference;
    rejection(() => createCanonicalFinalV12SandboxProfile(missingImage), "sandboxProfileSeed");
    const missingLimits = seed();
    delete missingLimits.resourceLimits;
    rejection(() => createCanonicalFinalV12SandboxProfile(missingLimits), "sandboxProfileSeed");
    for (const forbidden of [
        "adapterKind",
        "networkPolicy",
        "guestContract",
        "sandboxProfileId",
        "sandboxProfileDigest",
        "attribution",
    ]) {
        rejection(() => createCanonicalFinalV12SandboxProfile({ ...seed(), [forbidden]: "caller authority" }), "sandboxProfileSeed");
    }
    const missingLimit = { ...RESOURCE_LIMITS };
    delete missingLimit.pidsMax;
    rejection(() => createCanonicalFinalV12SandboxProfile(seed({ resourceLimits: missingLimit })), "sandboxProfileSeed.resourceLimits");
    rejection(() => createCanonicalFinalV12SandboxProfile(seed({ resourceLimits: { ...RESOURCE_LIMITS, unlimited: true } })), "sandboxProfileSeed.resourceLimits");
});
test("seed validation rejects accessors, symbols, prototypes, and proxies", () => {
    const accessor = seed();
    Object.defineProperty(accessor, "configuredImageReference", {
        enumerable: true,
        get: () => CONFIGURED_IMAGE_REFERENCE,
    });
    rejection(() => createCanonicalFinalV12SandboxProfile(accessor), "sandboxProfileSeed.configuredImageReference");
    const symbol = seed();
    Object.defineProperty(symbol, Symbol("hidden"), { value: true });
    rejection(() => createCanonicalFinalV12SandboxProfile(symbol), "sandboxProfileSeed");
    rejection(() => createCanonicalFinalV12SandboxProfile(new (class {
    })()), "sandboxProfileSeed");
    rejection(() => createCanonicalFinalV12SandboxProfile(new Proxy(seed(), {})), "sandboxProfileSeed");
    const proxiedLimits = new Proxy({ ...RESOURCE_LIMITS }, {});
    rejection(() => createCanonicalFinalV12SandboxProfile(seed({ resourceLimits: proxiedLimits })), "sandboxProfileSeed.resourceLimits");
});
test("all resource limits must be positive JSON safe integers", () => {
    const invalidValues = [
        0,
        -0,
        -1,
        1.5,
        Number.MAX_SAFE_INTEGER + 1,
        Number.NaN,
        Number.POSITIVE_INFINITY,
        "1",
        "unlimited",
        null,
        1n,
    ];
    for (const key of Object.keys(RESOURCE_LIMITS)) {
        for (const value of invalidValues) {
            rejection(() => createCanonicalFinalV12SandboxProfile(seed({
                resourceLimits: { ...RESOURCE_LIMITS, [key]: value },
            })), `sandboxProfileSeed.resourceLimits.${key}`);
        }
    }
    const maximum = createCanonicalFinalV12SandboxProfile(seed({
        resourceLimits: { ...RESOURCE_LIMITS, workspaceBytesMax: Number.MAX_SAFE_INTEGER },
    }));
    assert.equal(maximum.resourceLimits.workspaceBytesMax, Number.MAX_SAFE_INTEGER);
});
test("configured image references accept exact DNS registries, ports, paths, and maximum name bytes", () => {
    const suffix = `@sha256:${IMAGE_DIGEST}`;
    const maximumHostname = [
        "a".repeat(63),
        "b".repeat(63),
        "c".repeat(63),
        "d".repeat(61),
    ].join(".");
    assert.equal(maximumHostname.length, 253);
    const maximumName = `${maximumHostname}/r`;
    assert.equal(maximumName.length, 255);
    const validReferences = [
        `registry.example/agent-runtime${suffix}`,
        `registry.example:65535/team/agent__runtime--v1.release${suffix}`,
        `localhost:1/repository${suffix}`,
        `${maximumName}${suffix}`,
    ];
    for (const configuredImageReference of validReferences) {
        const profile = createCanonicalFinalV12SandboxProfile(seed({ configuredImageReference }));
        assert.equal(profile.configuredImageReference, configuredImageReference);
        assert.equal(profile.baseImageDigest, IMAGE_DIGEST);
        assert.equal(parseCanonicalFinalV12SandboxProfile(profile.canonicalProfileBytes).sandboxProfileDigest, profile.sandboxProfileDigest);
    }
    assert.equal(Buffer.byteLength(`${maximumName}${suffix}`, "ascii"), 327);
});
test("configured image references reject mutable, non-DNS, non-Distribution, and oversized names", () => {
    const suffix = `@sha256:${IMAGE_DIGEST}`;
    const maximumHostname = [
        "a".repeat(63),
        "b".repeat(63),
        "c".repeat(63),
        "d".repeat(61),
    ].join(".");
    const invalidReferences = [
        `registry.example/agent runtime${suffix}`,
        `registry.example/agent\nruntime${suffix}`,
        `/agent-runtime${suffix}`,
        `registry.example//agent-runtime${suffix}`,
        `registry.example/agent/../runtime${suffix}`,
        `registry.example/Agent-runtime${suffix}`,
        `registry.example/agent-runtime:latest${suffix}`,
        `registry.example/agent-runtime@other${suffix}`,
        `127.0.0.1/agent-runtime${suffix}`,
        `999.999.999.999/agent-runtime${suffix}`,
        `127.0.0.1:5000/agent-runtime${suffix}`,
        `[::1]/agent-runtime${suffix}`,
        `[::1]:5000/agent-runtime${suffix}`,
        `2001:db8::1/agent-runtime${suffix}`,
        `Registry.example/agent-runtime${suffix}`,
        `-registry.example/agent-runtime${suffix}`,
        `registry-.example/agent-runtime${suffix}`,
        `registry..example/agent-runtime${suffix}`,
        `${"a".repeat(64)}.example/agent-runtime${suffix}`,
        `registry_example/agent-runtime${suffix}`,
        `localhost/agent-runtime${suffix}`,
        `localhost:0/agent-runtime${suffix}`,
        `localhost:01/agent-runtime${suffix}`,
        `localhost:65536/agent-runtime${suffix}`,
        `localhost:/agent-runtime${suffix}`,
        `localhost:+1/agent-runtime${suffix}`,
        `${maximumHostname}/rr${suffix}`,
        `registry.example/雪${suffix}`,
        `registry.example/.agent-runtime${suffix}`,
        `registry.example/agent-runtime_${suffix}`,
        `registry.example/agent-runtime${suffix}x`,
        `registry.example/agent-runtime@SHA256:${IMAGE_DIGEST}`,
        `registry.example/agent-runtime@sha256:${"A".repeat(64)}`,
        `registry.example/agent-runtime${suffix}:latest`,
        `@sha256:${IMAGE_DIGEST}`,
        `registry.example/@sha256:${IMAGE_DIGEST}`,
        `registry.example/agent-runtime\0${suffix}`,
        `registry.example/\ud800${suffix}`,
    ];
    for (const value of invalidReferences) {
        rejection(() => createCanonicalFinalV12SandboxProfile(seed({ configuredImageReference: value })), "sandboxProfileSeed.configuredImageReference");
    }
});
test("parseCanonicalFinalV12SandboxProfile round-trips exact Buffer and Uint8Array bytes", () => {
    const fromBuffer = parseCanonicalFinalV12SandboxProfile(Buffer.from(PROFILE_BYTES));
    const fromArray = parseCanonicalFinalV12SandboxProfile(new Uint8Array(Buffer.from(PROFILE_BYTES)));
    assert.equal(fromBuffer.sandboxProfileId, `sbp_${EXPECTED_DIGESTS.profile}`);
    assert.equal(fromArray.sandboxProfileDigest, EXPECTED_DIGESTS.profile);
    assert.equal(fromBuffer.canonicalProfileBytes.toString("utf8"), PROFILE_BYTES);
});
test("parser rejects reordered, padded, duplicate, and nonminimal JSON", () => {
    const parsed = JSON.parse(PROFILE_BYTES);
    const reordered = JSON.stringify({ schema_version: parsed.schema_version, ...parsed });
    const resourceLimits = parsed.resource_limits;
    const reorderedLimits = JSON.stringify({
        ...parsed,
        resource_limits: {
            workspace_files_max: resourceLimits.workspace_files_max,
            ...resourceLimits,
        },
    });
    const nonminimalConfiguredReferenceEscape = PROFILE_BYTES.replace("registry", "\\u0072egistry");
    const exponentInteger = PROFILE_BYTES.replace('"command_duration_ms":30000', '"command_duration_ms":3e4');
    const duplicateKey = PROFILE_BYTES.replace('"schema_version":1}', '"schema_version":1,"schema_version":1}');
    for (const bytes of [
        reordered,
        reorderedLimits,
        ` ${PROFILE_BYTES}`,
        `${PROFILE_BYTES}\n`,
        nonminimalConfiguredReferenceEscape,
        exponentInteger,
        duplicateKey,
    ]) {
        rejection(() => parseCanonicalFinalV12SandboxProfile(Buffer.from(bytes)), "canonicalFinalV12SandboxProfileBytes");
    }
});
test("parser rejects missing, additional, and wrong derived profile values", () => {
    const mutate = (mutation) => {
        const profile = JSON.parse(PROFILE_BYTES);
        mutation(profile);
        return Buffer.from(JSON.stringify(profile));
    };
    rejection(() => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { delete profile.adapter_kind; })), "sandboxProfile");
    rejection(() => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { profile.extra = true; })), "sandboxProfile");
    rejection(() => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { profile.adapter_kind = "FIRECRACKER_ALPHA"; })), "sandboxProfile.adapter_kind");
    rejection(() => parseCanonicalFinalV12SandboxProfile(mutate((profile) => { profile.base_image_digest = "b".repeat(64); })), "sandboxProfile.base_image_digest");
    rejection(() => parseCanonicalFinalV12SandboxProfile(mutate((profile) => {
        profile.network_policy.tenant_egress = "ALLOW_ALL";
    })), "sandboxProfile.network_policy.tenant_egress");
    rejection(() => parseCanonicalFinalV12SandboxProfile(mutate((profile) => {
        profile.guest_contract.guest_port = 8080;
    })), "sandboxProfile.guest_contract.guest_port");
    rejection(() => parseCanonicalFinalV12SandboxProfile(mutate((profile) => {
        profile.resource_limits.pids_max = 0;
    })), "sandboxProfile.resource_limits.pids_max");
});
test("parser rejects malformed byte containers, UTF-8, BOM, and lone surrogates", () => {
    const invalidUtf8 = Buffer.from([0x7b, 0x22, 0xc3, 0x28, 0x22, 0x7d]);
    const bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(PROFILE_BYTES)]);
    const loneSurrogate = Buffer.from(PROFILE_BYTES.replace("registry", "\\ud800registry"));
    for (const value of [invalidUtf8, bom]) {
        rejection(() => parseCanonicalFinalV12SandboxProfile(value), "canonicalFinalV12SandboxProfileBytes");
    }
    rejection(() => parseCanonicalFinalV12SandboxProfile(loneSurrogate), "sandboxProfile.configured_image_reference");
    rejection(() => parseCanonicalFinalV12SandboxProfile("not bytes"), "canonicalFinalV12SandboxProfileBytes");
    rejection(() => parseCanonicalFinalV12SandboxProfile(Buffer.alloc(0)), "canonicalFinalV12SandboxProfileBytes");
    rejection(() => parseCanonicalFinalV12SandboxProfile(new Uint16Array(4)), "canonicalFinalV12SandboxProfileBytes");
    rejection(() => parseCanonicalFinalV12SandboxProfile(new Proxy(Buffer.from(PROFILE_BYTES), {})), "canonicalFinalV12SandboxProfileBytes");
    rejection(() => parseCanonicalFinalV12SandboxProfile(Buffer.alloc(8 * 1_024 + 1)), "canonicalFinalV12SandboxProfileBytes");
});
