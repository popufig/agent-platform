import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

import * as codecSurface from "./registry-configuration-v2.ts";
import {
  RegistryConfigurationV2Error,
  canonicalAgentConfigurationV2,
  canonicalResolvedAgentConfigurationV2,
  parseCanonicalResolvedAgentConfigurationV2,
  type CanonicalAgentConfigurationV2,
  type RegistryConfigurationV2ErrorCode,
  type RegistryConfigurationV2Reference,
} from "./registry-configuration-v2.ts";

const CONFIGURATION_DOMAIN = "agent-platform/agent-configuration/v2";
const RESOLVED_DOMAIN = "agent-platform/resolved-agent-configuration/v2";
const TOOL_A = "tmv_AAAAAAAAAAAAAAAAAAAAAA";
const TOOL_C = "tmv_CCCCCCCCCCCCCCCCCCCCCC";
const SKILL_B = "skv_BBBBBBBBBBBBBBBBBBBBBB";
const NONE_POLICY = Object.freeze({
  agentInvocation: "none" as const,
  credentialProjection: "none" as const,
  privilegedExternalEffects: "none" as const,
  tenantNetworkEgress: "none" as const,
});

interface SemanticConfiguration {
  readonly prompt: string;
  readonly tools: Readonly<{
    readonly builtins: readonly ("read" | "write" | "bash")[];
    readonly manifests: readonly string[];
  }>;
  readonly skills: readonly string[];
  readonly policy: typeof NONE_POLICY;
}

interface IndependentVector {
  readonly configuration: SemanticConfiguration;
  readonly toolManifestReferences: readonly RegistryConfigurationV2Reference[];
  readonly skillReferences: readonly RegistryConfigurationV2Reference[];
  readonly configurationJsonHex: string;
  readonly configurationMessageHex: string;
  readonly resolvedMessageHex: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}

const VECTORS: readonly IndependentVector[] = Object.freeze([
  Object.freeze({
    configuration: Object.freeze({
      prompt: "",
      tools: Object.freeze({ builtins: Object.freeze([]), manifests: Object.freeze([]) }),
      skills: Object.freeze([]),
      policy: NONE_POLICY,
    }),
    toolManifestReferences: Object.freeze([]),
    skillReferences: Object.freeze([]),
    configurationJsonHex: "7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d",
    configurationMessageHex: "6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000000c27b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d",
    resolvedMessageHex: "6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000000c27b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b5d7d7d0000000000000000",
    configurationDigest: "281ac624e83d52188c1c1055444c0a79f5d349cc7fe465ef4d202377a00955f8",
    resolvedBundleDigest: "fc49bf7df51fd7666f5e92b032a0ca8277c22f2136b664c355c456d0a2029804",
  }),
  Object.freeze({
    configuration: Object.freeze({
      prompt: "line\n😀",
      tools: Object.freeze({
        builtins: Object.freeze(["read", "bash"] as const),
        manifests: Object.freeze([TOOL_A]),
      }),
      skills: Object.freeze([SKILL_B]),
      policy: NONE_POLICY,
    }),
    toolManifestReferences: Object.freeze([
      Object.freeze({ assetOrdinal: 0, assetVersionId: TOOL_A, assetDigest: "11".repeat(32) }),
    ]),
    skillReferences: Object.freeze([
      Object.freeze({ assetOrdinal: 0, assetVersionId: SKILL_B, assetDigest: "22".repeat(32) }),
    ]),
    configurationJsonHex: "7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d",
    configurationMessageHex: "6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000001117b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d",
    resolvedMessageHex: "6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000001117b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a226c696e655c6ef09f9880222c22736b696c6c73223a5b22736b765f42424242424242424242424242424242424242424242225d2c22746f6f6c73223a7b226275696c74696e73223a5b2272656164222c2262617368225d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141225d7d7d00000001000000000000001a746d765f41414141414141414141414141414141414141414141111111111111111111111111111111111111111111111111111111111111111100000001000000000000001a736b765f424242424242424242424242424242424242424242422222222222222222222222222222222222222222222222222222222222222222",
    configurationDigest: "1dbe3fa1d1940548b10b9a43cd414977d9fcaed001bcbd1c3f9019f21ba124c9",
    resolvedBundleDigest: "19bfce073fb33f467ede32134fba83e4fd0618222066be90efe452d41a7049f0",
  }),
  Object.freeze({
    configuration: Object.freeze({
      prompt: "",
      tools: Object.freeze({
        builtins: Object.freeze([]),
        manifests: Object.freeze([TOOL_A, TOOL_C]),
      }),
      skills: Object.freeze([]),
      policy: NONE_POLICY,
    }),
    toolManifestReferences: Object.freeze([
      Object.freeze({ assetOrdinal: 0, assetVersionId: TOOL_A, assetDigest: "11".repeat(32) }),
      Object.freeze({ assetOrdinal: 1, assetVersionId: TOOL_C, assetDigest: "33".repeat(32) }),
    ]),
    skillReferences: Object.freeze([]),
    configurationJsonHex: "7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d",
    configurationMessageHex: "6167656e742d706c6174666f726d2f6167656e742d636f6e66696775726174696f6e2f76320000000001000000fb7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d",
    resolvedMessageHex: "6167656e742d706c6174666f726d2f7265736f6c7665642d6167656e742d636f6e66696775726174696f6e2f76320000000001000000fb7b22706f6c696379223a7b226167656e74496e766f636174696f6e223a226e6f6e65222c2263726564656e7469616c50726f6a656374696f6e223a226e6f6e65222c2270726976696c6567656445787465726e616c45666665637473223a226e6f6e65222c2274656e616e744e6574776f726b456772657373223a226e6f6e65227d2c2270726f6d7074223a22222c22736b696c6c73223a5b5d2c22746f6f6c73223a7b226275696c74696e73223a5b5d2c226d616e696665737473223a5b22746d765f41414141414141414141414141414141414141414141222c22746d765f43434343434343434343434343434343434343434343225d7d7d00000002000000000000001a746d765f414141414141414141414141414141414141414141411111111111111111111111111111111111111111111111111111111111111111000000010000001a746d765f43434343434343434343434343434343434343434343333333333333333333333333333333333333333333333333333333333333333300000000",
    configurationDigest: "9dfce8ca20e19a95d4ad01cc92f18ec46be4fa697e0a64dee2098373f9cf1805",
    resolvedBundleDigest: "fad0318d60343d4bbf025a005150b63e920628fc55dbfee7f904b4751d871082",
  }),
]);

function u32be(value: number): Buffer {
  assert.ok(Number.isInteger(value) && value >= 0 && value <= 0xffff_ffff);
  const bytes = Buffer.alloc(4);
  bytes.writeUInt32BE(value);
  return bytes;
}

function independentJsonString(value: string): string {
  let encoded = '"';
  for (const scalar of value) {
    const codePoint = scalar.codePointAt(0)!;
    if (scalar === '"') encoded += '\\"';
    else if (scalar === "\\") encoded += "\\\\";
    else if (scalar === "\b") encoded += "\\b";
    else if (scalar === "\t") encoded += "\\t";
    else if (scalar === "\n") encoded += "\\n";
    else if (scalar === "\f") encoded += "\\f";
    else if (scalar === "\r") encoded += "\\r";
    else if (codePoint <= 0x1f) {
      encoded += `\\u00${codePoint.toString(16).padStart(2, "0")}`;
    } else encoded += scalar;
  }
  return `${encoded}"`;
}

function independentCanonicalJson(configuration: SemanticConfiguration): Buffer {
  const strings = (values: readonly string[]): string =>
    `[${values.map(independentJsonString).join(",")}]`;
  return Buffer.from(
    `{"policy":{"agentInvocation":${independentJsonString(configuration.policy.agentInvocation)},` +
      `"credentialProjection":${independentJsonString(configuration.policy.credentialProjection)},` +
      `"privilegedExternalEffects":${independentJsonString(configuration.policy.privilegedExternalEffects)},` +
      `"tenantNetworkEgress":${independentJsonString(configuration.policy.tenantNetworkEgress)}},` +
      `"prompt":${independentJsonString(configuration.prompt)},` +
      `"skills":${strings(configuration.skills)},` +
      `"tools":{"builtins":${strings(configuration.tools.builtins)},` +
      `"manifests":${strings(configuration.tools.manifests)}}}`,
    "utf8",
  );
}

function independentReference(reference: RegistryConfigurationV2Reference): Buffer {
  const id = Buffer.from(reference.assetVersionId, "utf8");
  return Buffer.concat([
    u32be(reference.assetOrdinal),
    u32be(id.byteLength),
    id,
    Buffer.from(reference.assetDigest, "hex"),
  ]);
}

function independentMessages(vector: IndependentVector): {
  readonly json: Buffer;
  readonly configuration: Buffer;
  readonly resolved: Buffer;
} {
  const json = independentCanonicalJson(vector.configuration);
  const configuration = Buffer.concat([
    Buffer.from(CONFIGURATION_DOMAIN, "ascii"),
    Buffer.from([0]),
    u32be(1),
    u32be(json.byteLength),
    json,
  ]);
  const resolved = Buffer.concat([
    Buffer.from(RESOLVED_DOMAIN, "ascii"),
    Buffer.from([0]),
    u32be(1),
    u32be(json.byteLength),
    json,
    u32be(vector.toolManifestReferences.length),
    ...vector.toolManifestReferences.map(independentReference),
    u32be(vector.skillReferences.length),
    ...vector.skillReferences.map(independentReference),
  ]);
  return Object.freeze({ json, configuration, resolved });
}

function digest(bytes: Uint8Array): string {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

function expectError(
  action: () => unknown,
  code: RegistryConfigurationV2ErrorCode,
): RegistryConfigurationV2Error {
  let captured: RegistryConfigurationV2Error | undefined;
  assert.throws(action, (error: unknown) => {
    if (!(error instanceof RegistryConfigurationV2Error)) return false;
    captured = error;
    return error.name === "RegistryConfigurationV2Error" && error.code === code;
  });
  assert.ok(captured);
  return captured;
}

function semantic(
  prompt = "",
  manifests: readonly string[] = [],
  skills: readonly string[] = [],
): SemanticConfiguration {
  return {
    prompt,
    tools: { builtins: [], manifests },
    skills,
    policy: { ...NONE_POLICY },
  };
}

function reference(assetOrdinal: number, assetVersionId: string, byte = "11"): RegistryConfigurationV2Reference {
  return { assetOrdinal, assetVersionId, assetDigest: byte.repeat(32) };
}

function resolveVector(vector: IndependentVector) {
  const configuration = canonicalAgentConfigurationV2(vector.configuration);
  return canonicalResolvedAgentConfigurationV2({
    configuration,
    toolManifestReferences: vector.toolManifestReferences,
    skillReferences: vector.skillReferences,
  });
}

test("the pure module exposes only the exact runtime API and has only the exact publication owner", () => {
  assert.deepEqual(Object.keys(codecSurface).sort(), [
    "RegistryConfigurationV2Error",
    "canonicalAgentConfigurationV2",
    "canonicalResolvedAgentConfigurationV2",
    "parseCanonicalResolvedAgentConfigurationV2",
  ]);
  const source = readFileSync(
    new URL("./registry-configuration-v2.ts", import.meta.url),
    "utf8",
  );
  const importSpecifiers = [...source.matchAll(/from\s+"([^"]+)"/g)]
    .map((match) => match[1]);
  assert.deepEqual(importSpecifiers, [
    "node:crypto",
    "node:util",
    "./agent-config-v1.ts",
  ]);
  assert.equal(source.includes("import("), false);

  const sourceRoot = dirname(dirname(fileURLToPath(import.meta.url)));
  const sourceFiles = (directory: string): readonly string[] =>
    readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? sourceFiles(path) : [path];
    });
  const productionImporters = sourceFiles(sourceRoot)
    .filter((path) => path.endsWith(".ts"))
    .filter((path) => !path.endsWith(".test.ts"))
    .filter((path) => path !== fileURLToPath(new URL(
      "./registry-configuration-v2.ts",
      import.meta.url,
    )))
    .filter((path) => readFileSync(path, "utf8").includes("registry-configuration-v2"));
  assert.deepEqual(
    productionImporters.map((path) => path.slice(sourceRoot.length + 1)),
    ["platform/registry-agent-configuration-v12-operations.ts"],
  );
});

test("three checked-in vectors fix complete JSON, message, length, and digest bytes", () => {
  const expectedLengths = [
    [194, 240, 257],
    [273, 319, 468],
    [251, 297, 446],
  ] as const;
  for (const [index, vector] of VECTORS.entries()) {
    const messages = independentMessages(vector);
    assert.equal(messages.json.toString("hex"), vector.configurationJsonHex);
    assert.equal(messages.configuration.toString("hex"), vector.configurationMessageHex);
    assert.equal(messages.resolved.toString("hex"), vector.resolvedMessageHex);
    assert.deepEqual(
      [messages.json.byteLength, messages.configuration.byteLength, messages.resolved.byteLength],
      expectedLengths[index],
    );
    assert.equal(digest(messages.configuration), vector.configurationDigest);
    assert.equal(digest(messages.resolved), vector.resolvedBundleDigest);

    const production = resolveVector(vector);
    assert.equal(Buffer.from(production.copyConfigurationJsonBytes()).toString("hex"), vector.configurationJsonHex);
    assert.equal(production.configurationJson, Buffer.from(vector.configurationJsonHex, "hex").toString("utf8"));
    assert.equal(production.configurationDigest, vector.configurationDigest);
    assert.equal(production.resolvedBundleDigest, vector.resolvedBundleDigest);
    assert.deepEqual(production.toolManifestReferences, vector.toolManifestReferences);
    assert.deepEqual(production.skillReferences, vector.skillReferences);

    const parsed = parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: Buffer.from(vector.configurationJsonHex, "hex"),
      toolManifestReferences: vector.toolManifestReferences,
      skillReferences: vector.skillReferences,
    });
    assert.equal(parsed.configurationDigest, vector.configurationDigest);
    assert.equal(parsed.resolvedBundleDigest, vector.resolvedBundleDigest);
  }
});

test("each framing field independently controls the accepted digest", () => {
  const vector = VECTORS[1]!;
  const messages = independentMessages(vector);
  const configurationDomainLength = Buffer.byteLength(CONFIGURATION_DOMAIN, "ascii");
  const resolvedDomainLength = Buffer.byteLength(RESOLVED_DOMAIN, "ascii");
  const jsonLength = Buffer.from(vector.configurationJsonHex, "hex").byteLength;
  const resolvedJsonStart = resolvedDomainLength + 1 + 4 + 4;
  const toolCount = resolvedJsonStart + jsonLength;
  const toolOrdinal = toolCount + 4;
  const toolIdLength = toolOrdinal + 4;
  const toolId = toolIdLength + 4;
  const toolDigest = toolId + Buffer.byteLength(TOOL_A);
  const skillCount = toolDigest + 32;
  const skillOrdinal = skillCount + 4;
  const skillIdLength = skillOrdinal + 4;
  const skillId = skillIdLength + 4;
  const skillDigest = skillId + Buffer.byteLength(SKILL_B);
  const mutationCases: readonly [string, Buffer, number][] = [
    ["configuration domain", messages.configuration, 0],
    ["configuration NUL", messages.configuration, configurationDomainLength],
    ["configuration schema", messages.configuration, configurationDomainLength + 1 + 3],
    ["configuration JSON length", messages.configuration, configurationDomainLength + 1 + 4 + 3],
    ["configuration JSON", messages.configuration, configurationDomainLength + 1 + 4 + 4],
    ["resolved domain", messages.resolved, 0],
    ["resolved NUL", messages.resolved, resolvedDomainLength],
    ["resolved schema", messages.resolved, resolvedDomainLength + 1 + 3],
    ["resolved JSON length", messages.resolved, resolvedDomainLength + 1 + 4 + 3],
    ["resolved JSON", messages.resolved, resolvedJsonStart],
    ["tool count", messages.resolved, toolCount + 3],
    ["tool ordinal", messages.resolved, toolOrdinal + 3],
    ["tool id length", messages.resolved, toolIdLength + 3],
    ["tool id bytes", messages.resolved, toolId],
    ["tool digest", messages.resolved, toolDigest],
    ["skill count", messages.resolved, skillCount + 3],
    ["skill ordinal", messages.resolved, skillOrdinal + 3],
    ["skill id length", messages.resolved, skillIdLength + 3],
    ["skill id bytes", messages.resolved, skillId],
    ["skill digest", messages.resolved, skillDigest],
  ];
  for (const [label, source, offset] of mutationCases) {
    const mutated = Buffer.from(source);
    mutated[offset] = mutated[offset]! ^ 1;
    assert.notEqual(digest(mutated), digest(source), label);
  }

  const swappedKinds = Buffer.concat([
    messages.resolved.subarray(0, toolCount),
    u32be(1),
    messages.resolved.subarray(skillOrdinal, messages.resolved.length),
    u32be(1),
    messages.resolved.subarray(toolOrdinal, skillCount),
  ]);
  assert.notEqual(digest(swappedKinds), vector.resolvedBundleDigest, "kind section");
});

test("the schema-specific emitter fixes key order and every string escape without normalization", () => {
  const prompt = "\"\\\b\t\n\f\r\u0001/  ﻿éé";
  const token = canonicalAgentConfigurationV2(semantic(prompt));
  assert.equal(
    token.configurationJson,
    "{\"policy\":{\"agentInvocation\":\"none\",\"credentialProjection\":\"none\",\"privilegedExternalEffects\":\"none\",\"tenantNetworkEgress\":\"none\"},\"prompt\":\"\\\"\\\\\\b\\t\\n\\f\\r\\u0001/  ﻿éé\",\"skills\":[],\"tools\":{\"builtins\":[],\"manifests\":[]}}",
  );
  assert.equal(token.configurationJson.includes("\\/"), false);
  assert.equal(token.configurationJson.endsWith("\n"), false);

  const nfc = canonicalAgentConfigurationV2(semantic("é"));
  const nfd = canonicalAgentConfigurationV2(semantic("é"));
  assert.notEqual(nfc.configurationDigest, nfd.configurationDigest);
  assert.notDeepEqual(nfc.copyConfigurationJsonBytes(), nfd.copyConfigurationJsonBytes());
});

test("tokens and every exposed snapshot are frozen, owned, reusable, and copy-only", () => {
  const source = semantic("before", [TOOL_A], [SKILL_B]) as unknown as {
    prompt: string;
    tools: { builtins: string[]; manifests: string[] };
    skills: string[];
    policy: Record<string, string>;
  };
  const configuration = canonicalAgentConfigurationV2(source);
  source.prompt = "after";
  source.tools.manifests[0] = TOOL_C;
  source.skills.length = 0;
  source.policy.agentInvocation = "widened";
  assert.equal(configuration.configuration.prompt, "before");
  assert.deepEqual(configuration.configuration.tools.manifests, [TOOL_A]);
  assert.deepEqual(configuration.configuration.skills, [SKILL_B]);
  assert.ok(Object.isFrozen(configuration));
  assert.ok(Object.isFrozen(configuration.configuration));
  assert.ok(Object.isFrozen(configuration.configuration.policy));
  assert.ok(Object.isFrozen(configuration.configuration.tools));
  assert.ok(Object.isFrozen(configuration.configuration.tools.manifests));
  assert.ok(Object.isFrozen(configuration.copyConfigurationJsonBytes));

  const firstBytes = configuration.copyConfigurationJsonBytes();
  const secondBytes = configuration.copyConfigurationJsonBytes();
  assert.notEqual(firstBytes, secondBytes);
  firstBytes.fill(0);
  assert.equal(Buffer.from(configuration.copyConfigurationJsonBytes()).toString("utf8"), configuration.configurationJson);

  const refs: Array<{
    assetOrdinal: number;
    assetVersionId: string;
    assetDigest: string;
  }> = [{
    assetOrdinal: 0,
    assetVersionId: TOOL_A,
    assetDigest: "11".repeat(32),
  }];
  const resolved = canonicalResolvedAgentConfigurationV2({
    configuration,
    toolManifestReferences: refs,
    skillReferences: [reference(0, SKILL_B, "22")],
  });
  refs[0]!.assetDigest = "ff".repeat(32);
  refs.push(reference(1, TOOL_C));
  assert.equal(resolved.toolManifestReferences.length, 1);
  assert.equal(resolved.toolManifestReferences[0]!.assetDigest, "11".repeat(32));
  assert.ok(Object.isFrozen(resolved));
  assert.ok(Object.isFrozen(resolved.toolManifestReferences));
  assert.ok(Object.isFrozen(resolved.toolManifestReferences[0]));
  assert.ok(Object.isFrozen(resolved.skillReferences));
  assert.equal(
    canonicalResolvedAgentConfigurationV2({
      configuration: resolved,
      toolManifestReferences: resolved.toolManifestReferences,
      skillReferences: resolved.skillReferences,
    }).resolvedBundleDigest,
    resolved.resolvedBundleDigest,
    "a genuine resolved token also has configuration-token provenance",
  );
});

test("caller capture rejects proxies, accessors, symbols, subclasses, sparse arrays, extras, and coercion", () => {
  let evaluations = 0;
  const rootProxy = new Proxy(semantic(), {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
    getPrototypeOf() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(() => canonicalAgentConfigurationV2(rootProxy), "INVALID_CONFIGURATION");

  const nestedProxy = semantic();
  (nestedProxy as { tools: unknown }).tools = new Proxy(nestedProxy.tools, {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(() => canonicalAgentConfigurationV2(nestedProxy), "INVALID_CONFIGURATION");

  const accessor = semantic() as unknown as Record<string, unknown>;
  Object.defineProperty(accessor, "prompt", {
    enumerable: true,
    get() {
      evaluations += 1;
      return "hidden";
    },
  });
  expectError(() => canonicalAgentConfigurationV2(accessor), "INVALID_CONFIGURATION");
  assert.equal(evaluations, 0);

  const symbol = semantic() as SemanticConfiguration & Record<symbol, unknown>;
  Object.defineProperty(symbol, Symbol("hidden"), { value: true });
  expectError(() => canonicalAgentConfigurationV2(symbol), "INVALID_CONFIGURATION");

  const custom = semantic();
  Object.setPrototypeOf(custom, { inherited: true });
  expectError(() => canonicalAgentConfigurationV2(custom), "INVALID_CONFIGURATION");

  const sparse = new Array(1);
  expectError(
    () => canonicalAgentConfigurationV2({ ...semantic(), skills: sparse }),
    "INVALID_CONFIGURATION",
  );
  const extra = [TOOL_A];
  Object.defineProperty(extra, "hidden", { value: true });
  expectError(
    () => canonicalAgentConfigurationV2(semantic("", extra)),
    "INVALID_CONFIGURATION",
  );
  class ArraySubclass<T> extends Array<T> {}
  expectError(
    () => canonicalAgentConfigurationV2(semantic("", new ArraySubclass(TOOL_A))),
    "INVALID_CONFIGURATION",
  );
  const coercible = { toString: () => { evaluations += 1; return ""; } };
  expectError(
    () => canonicalAgentConfigurationV2({ ...semantic(), prompt: coercible }),
    "INVALID_CONFIGURATION",
  );
  assert.equal(evaluations, 0);
});

test("configuration semantic boundaries map only to INVALID_CONFIGURATION", () => {
  for (const candidate of [
    null,
    {},
    { ...semantic(), prompt: "x\0y" },
    { ...semantic(), prompt: "\ud800" },
    { ...semantic(), unexpected: true },
    { ...semantic(), policy: { ...NONE_POLICY, agentInvocation: "allow" } },
    semantic("", ["tmv_short"]),
    semantic("", [], ["skv_short"]),
  ]) {
    expectError(() => canonicalAgentConfigurationV2(candidate), "INVALID_CONFIGURATION");
  }
});

test("only locally proven configuration tokens enter resolved construction", async () => {
  const local = canonicalAgentConfigurationV2(semantic("", [TOOL_A]));
  const candidates: unknown[] = [
    null,
    {},
    { ...local },
    Object.freeze({
      configuration: local.configuration,
      configurationJson: local.configurationJson,
      configurationDigest: local.configurationDigest,
      schemaVersion: 1,
      copyConfigurationJsonBytes: local.copyConfigurationJsonBytes,
    }),
    new Proxy(local, {}),
  ];
  if (typeof structuredClone === "function") {
    candidates.push(structuredClone({
      configuration: local.configuration,
      configurationJson: local.configurationJson,
      configurationDigest: local.configurationDigest,
      schemaVersion: 1,
    }));
  }
  for (const candidate of candidates) {
    expectError(
      () => canonicalResolvedAgentConfigurationV2({
        configuration: candidate as CanonicalAgentConfigurationV2,
        toolManifestReferences: [reference(0, TOOL_A)],
        skillReferences: [],
      }),
      "INVALID_CONFIGURATION_TOKEN",
    );
  }

  const otherModule = await import(new URL(
    "./registry-configuration-v2.ts?foreign-token-owner=1",
    import.meta.url,
  ).href);
  const foreign = otherModule.canonicalAgentConfigurationV2(semantic("", [TOOL_A]));
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: foreign,
      toolManifestReferences: [reference(0, TOOL_A)],
      skillReferences: [],
    }),
    "INVALID_CONFIGURATION_TOKEN",
  );

  const foreignResolved = otherModule.canonicalResolvedAgentConfigurationV2({
    configuration: foreign,
    toolManifestReferences: [reference(0, TOOL_A)],
    skillReferences: [],
  });
  expectError(
    () => canonicalAgentConfigurationV2(foreignResolved),
    "INVALID_CONFIGURATION",
  );
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: foreignResolved,
      toolManifestReferences: foreignResolved.toolManifestReferences,
      skillReferences: foreignResolved.skillReferences,
    }),
    "INVALID_CONFIGURATION_TOKEN",
  );
  assert.throws(
    () => otherModule.canonicalResolvedAgentConfigurationV2({
      configuration: local,
      toolManifestReferences: [reference(0, TOOL_A)],
      skillReferences: [],
    }),
    (error: unknown) =>
      error instanceof Error &&
      Reflect.get(error, "code") === "INVALID_CONFIGURATION_TOKEN",
  );
});

test("reference sets close JSON order, kind, id, ordinal, digest, and exact shape before hashing", () => {
  const configuration = canonicalAgentConfigurationV2(semantic("", [TOOL_A, TOOL_C], [SKILL_B]));
  const validTools = [reference(0, TOOL_A), reference(1, TOOL_C, "33")];
  const validSkills = [reference(0, SKILL_B, "22")];
  const cases: readonly [string, readonly RegistryConfigurationV2Reference[], readonly RegistryConfigurationV2Reference[]][] = [
    ["missing", validTools.slice(0, 1), validSkills],
    ["extra", [...validTools, reference(2, TOOL_A)], validSkills],
    ["reordered", [validTools[1]!, validTools[0]!], validSkills],
    ["duplicate", [validTools[0]!, validTools[0]!], validSkills],
    ["wrong ordinal", [{ ...validTools[0]!, assetOrdinal: 1 }, validTools[1]!], validSkills],
    ["wrong id", [reference(0, TOOL_C), validTools[1]!], validSkills],
    ["wrong kind", [reference(0, SKILL_B), validTools[1]!], validSkills],
    ["wrong prefix", [reference(0, `bad_${"A".repeat(22)}`), validTools[1]!], validSkills],
    ["uppercase digest", [{ ...validTools[0]!, assetDigest: "AA".repeat(32) }, validTools[1]!], validSkills],
    ["short digest", [{ ...validTools[0]!, assetDigest: "11" }, validTools[1]!], validSkills],
    ["skill/tool crossing", validTools, [reference(0, TOOL_A, "22")]],
    ["extra skill", validTools, [...validSkills, reference(1, SKILL_B)]],
  ];
  for (const [label, toolManifestReferences, skillReferences] of cases) {
    const error = expectError(
      () => canonicalResolvedAgentConfigurationV2({
        configuration,
        toolManifestReferences,
        skillReferences,
      }),
      "INVALID_REFERENCE_SET",
    );
    assert.ok(error.message.length > 0, label);
  }

  for (const root of [
    null,
    {},
    { configuration, toolManifestReferences: validTools },
    { configuration, toolManifestReferences: validTools, skillReferences: validSkills, extra: true },
  ]) {
    expectError(
      () => canonicalResolvedAgentConfigurationV2(root as never),
      "INVALID_REFERENCE_SET",
    );
  }

  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: [
        { ...validTools[0]!, assetOrdinal: -0 },
        validTools[1]!,
      ],
      skillReferences: validSkills,
    }),
    "INVALID_REFERENCE_SET",
  );
});

test("reference capture never evaluates proxies or accessors and rejects sparse or extended arrays", () => {
  const configuration = canonicalAgentConfigurationV2(semantic("", [TOOL_A]));
  let evaluations = 0;
  const rootProxy = new Proxy({
    configuration,
    toolManifestReferences: [reference(0, TOOL_A)],
    skillReferences: [],
  }, {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2(rootProxy),
    "INVALID_REFERENCE_SET",
  );
  const rootAccessor: Record<string, unknown> = {
    toolManifestReferences: [reference(0, TOOL_A)],
    skillReferences: [],
  };
  Object.defineProperty(rootAccessor, "configuration", {
    enumerable: true,
    get() {
      evaluations += 1;
      return configuration;
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2(rootAccessor as never),
    "INVALID_REFERENCE_SET",
  );
  const proxy = new Proxy(reference(0, TOOL_A), {
    ownKeys() {
      evaluations += 1;
      throw new Error("must not execute");
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: [proxy],
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
  const accessor: Record<string, unknown> = {
    assetOrdinal: 0,
    assetVersionId: TOOL_A,
  };
  Object.defineProperty(accessor, "assetDigest", {
    enumerable: true,
    get() {
      evaluations += 1;
      return "11".repeat(32);
    },
  });
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: [accessor as unknown as RegistryConfigurationV2Reference],
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
  assert.equal(evaluations, 0);

  const sparse = new Array(1) as RegistryConfigurationV2Reference[];
  expectError(
    () => canonicalResolvedAgentConfigurationV2({ configuration, toolManifestReferences: sparse, skillReferences: [] }),
    "INVALID_REFERENCE_SET",
  );
  const extended = [reference(0, TOOL_A)] as RegistryConfigurationV2Reference[] & { hidden?: boolean };
  extended.hidden = true;
  expectError(
    () => canonicalResolvedAgentConfigurationV2({ configuration, toolManifestReferences: extended, skillReferences: [] }),
    "INVALID_REFERENCE_SET",
  );
});

test("zero and 128 references are accepted while 129 is rejected", () => {
  const empty = resolveVector(VECTORS[0]!);
  assert.equal(empty.toolManifestReferences.length, 0);
  assert.equal(empty.skillReferences.length, 0);

  const ids = Array.from({ length: 128 }, (_, index) => `tmv_${index.toString(36).padStart(22, "0")}`);
  const skills = Array.from({ length: 128 }, (_, index) => `skv_${index.toString(36).padStart(22, "0")}`);
  const configuration = canonicalAgentConfigurationV2(semantic("", ids, skills));
  const resolved = canonicalResolvedAgentConfigurationV2({
    configuration,
    toolManifestReferences: ids.map((id, index) => reference(index, id)),
    skillReferences: skills.map((id, index) => reference(index, id, "22")),
  });
  assert.equal(resolved.toolManifestReferences.length, 128);
  assert.equal(resolved.skillReferences.length, 128);

  expectError(
    () => canonicalAgentConfigurationV2(semantic("", [...ids, TOOL_A])),
    "INVALID_CONFIGURATION",
  );
  const tooMany = [...resolved.toolManifestReferences, reference(128, TOOL_A)];
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: tooMany,
      skillReferences: resolved.skillReferences,
    }),
    "INVALID_REFERENCE_SET",
  );
});

test("stored parsing preserves exact canonical bytes and accepts offset and pooled views", () => {
  const vector = VECTORS[1]!;
  const exact = Buffer.from(vector.configurationJsonHex, "hex");
  const backing = Buffer.alloc(exact.byteLength + 2, 0x7f);
  exact.copy(backing, 1);
  const offset = new Uint8Array(backing.buffer, backing.byteOffset + 1, exact.byteLength);
  const parsedOffset = parseCanonicalResolvedAgentConfigurationV2({
    configurationJsonBytes: offset,
    toolManifestReferences: vector.toolManifestReferences,
    skillReferences: vector.skillReferences,
  });
  backing.fill(0);
  assert.equal(parsedOffset.resolvedBundleDigest, vector.resolvedBundleDigest);

  const poolFiller = Buffer.allocUnsafe(64);
  const first = Buffer.allocUnsafe(exact.byteLength);
  const second = Buffer.allocUnsafe(exact.byteLength);
  const pooled = first.buffer === poolFiller.buffer ? first : second;
  pooled.set(exact);
  assert.ok(pooled.buffer.byteLength >= pooled.byteLength);
  const parsedPooled = parseCanonicalResolvedAgentConfigurationV2({
    configurationJsonBytes: pooled,
    toolManifestReferences: vector.toolManifestReferences,
    skillReferences: vector.skillReferences,
  });
  assert.equal(parsedPooled.configurationDigest, vector.configurationDigest);
});

test("stored parsing rejects root, byte-view, shared, resizable, and detached attacks as corruption", () => {
  const vector = VECTORS[0]!;
  const exact = Buffer.from(vector.configurationJsonHex, "hex");
  let evaluations = 0;
  const accessor: Record<string, unknown> = {
    toolManifestReferences: [],
    skillReferences: [],
  };
  Object.defineProperty(accessor, "configurationJsonBytes", {
    enumerable: true,
    get() {
      evaluations += 1;
      return exact;
    },
  });
  for (const input of [
    null,
    {},
    accessor,
    new Proxy({ configurationJsonBytes: exact, toolManifestReferences: [], skillReferences: [] }, {
      ownKeys() {
        evaluations += 1;
        throw new Error("must not execute");
      },
    }),
  ]) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2(input as never),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }
  assert.equal(evaluations, 0);

  class ByteSubclass extends Uint8Array {}
  const foreign = runInNewContext(`new Uint8Array([${[...exact].join(",")}])`) as Uint8Array;
  const byteCandidates: unknown[] = [
    exact.toString("utf8"),
    exact.buffer,
    new DataView(exact.buffer, exact.byteOffset, exact.byteLength),
    new ByteSubclass(exact),
    new Proxy(new Uint8Array(exact), {}),
    foreign,
    new Uint8Array(new SharedArrayBuffer(exact.byteLength)),
  ];
  const ResizableArrayBuffer = ArrayBuffer as unknown as {
    new(byteLength: number, options: { readonly maxByteLength: number }): ArrayBuffer;
  };
  const resizable = new ResizableArrayBuffer(exact.byteLength, { maxByteLength: exact.byteLength + 16 });
  if ((resizable as ArrayBuffer & { readonly resizable?: boolean }).resizable === true) {
    const view = new Uint8Array(resizable, 0, exact.byteLength);
    view.set(exact);
    byteCandidates.push(view);
  }
  const detached = new Uint8Array(exact);
  structuredClone(detached.buffer, { transfer: [detached.buffer] });
  byteCandidates.push(detached);
  for (const configurationJsonBytes of byteCandidates) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes: configurationJsonBytes as Uint8Array,
        toolManifestReferences: [],
        skillReferences: [],
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }

  Object.setPrototypeOf(foreign, Uint8Array.prototype);
  assert.equal(
    parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: foreign,
      toolManifestReferences: [],
      skillReferences: [],
    }).configurationDigest,
    vector.configurationDigest,
  );
});

test("stored parsing rejects malformed UTF-8, BOM, oversized input, and noncanonical JSON", () => {
  const vector = VECTORS[0]!;
  const canonical = Buffer.from(vector.configurationJsonHex, "hex");
  const malformed = [
    Buffer.from([0x80]),
    Buffer.from([0xc0, 0xaf]),
    Buffer.from([0xed, 0xa0, 0x80]),
    Buffer.from([0xe2, 0x82]),
    Buffer.from([0xf4, 0x90, 0x80, 0x80]),
  ];
  const canonicalText = canonical.toString("utf8");
  const noncanonical = [
    Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), canonical]),
    Buffer.from(` ${canonicalText}`),
    Buffer.from(`${canonicalText}\n`),
    Buffer.from(canonicalText.replace("{\"policy\"", "{\n\"policy\"")),
    Buffer.from(canonicalText.replace("\"prompt\":\"\"", "\"prompt\":\"\\u0000\"")),
    Buffer.from(canonicalText.replace("\"prompt\":\"\"", "\"prompt\":\"\\/\"")),
    Buffer.from(canonicalText.replace("\"policy\":", "\"prompt\":\"\",\"policy\":")),
    Buffer.from("{}"),
    Buffer.alloc(1_048_577, 0x20),
    ...malformed,
  ];
  for (const configurationJsonBytes of noncanonical) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes,
        toolManifestReferences: [],
        skillReferences: [],
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }

  for (const [literal, escaped] of [
    ["\n", "\\u000a"],
    ["\n", "\\u000A"],
    [" ", "\\u2028"],
    [" ", "\\u2029"],
    ["﻿", "\\ufeff"],
  ] as const) {
    const rich = canonicalAgentConfigurationV2(semantic(literal));
    const alternate = Buffer.from(
      rich.configurationJson.replace(literal === "\n" ? "\\n" : literal, escaped),
      "utf8",
    );
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes: alternate,
        toolManifestReferences: [],
        skillReferences: [],
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }
});

test("stored parse maps every reference disagreement to CORRUPT_STORED_CONFIGURATION", () => {
  const vector = VECTORS[1]!;
  const configurationJsonBytes = Buffer.from(vector.configurationJsonHex, "hex");
  let evaluations = 0;
  const accessor: Record<string, unknown> = {
    assetOrdinal: 0,
    assetVersionId: TOOL_A,
  };
  Object.defineProperty(accessor, "assetDigest", {
    enumerable: true,
    get() {
      evaluations += 1;
      return "11".repeat(32);
    },
  });
  for (const toolManifestReferences of [
    [],
    [reference(1, TOOL_A)],
    [reference(0, SKILL_B)],
    [reference(0, TOOL_A, "AA")],
    [accessor as unknown as RegistryConfigurationV2Reference],
    new Proxy([reference(0, TOOL_A)], {}),
  ]) {
    expectError(
      () => parseCanonicalResolvedAgentConfigurationV2({
        configurationJsonBytes,
        toolManifestReferences,
        skillReferences: vector.skillReferences,
      }),
      "CORRUPT_STORED_CONFIGURATION",
    );
  }
  assert.equal(evaluations, 0);
});

test("intentional A,C JSON with C,A references is rejected before accepting the mutation digest", () => {
  const vector = VECTORS[2]!;
  const configuration = canonicalAgentConfigurationV2(vector.configuration);
  const swapped = [
    reference(0, TOOL_C, "33"),
    reference(1, TOOL_A, "11"),
  ];
  const independentlyFramed = Buffer.concat([
    Buffer.from(RESOLVED_DOMAIN, "ascii"),
    Buffer.from([0]),
    u32be(1),
    u32be(Buffer.from(vector.configurationJsonHex, "hex").byteLength),
    Buffer.from(vector.configurationJsonHex, "hex"),
    u32be(2),
    ...swapped.map(independentReference),
    u32be(0),
  ]);
  assert.equal(
    digest(independentlyFramed),
    "efdb4e4dbb850e68e1e148eb005619910f674d2104db3fe732a50a3415cb8a5a",
  );
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration,
      toolManifestReferences: swapped,
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
});

test("all four public semantic error codes are stable", () => {
  expectError(() => canonicalAgentConfigurationV2(null), "INVALID_CONFIGURATION");
  const token = canonicalAgentConfigurationV2(semantic());
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: { ...token } as CanonicalAgentConfigurationV2,
      toolManifestReferences: [],
      skillReferences: [],
    }),
    "INVALID_CONFIGURATION_TOKEN",
  );
  expectError(
    () => canonicalResolvedAgentConfigurationV2({
      configuration: token,
      toolManifestReferences: [reference(0, TOOL_A)],
      skillReferences: [],
    }),
    "INVALID_REFERENCE_SET",
  );
  expectError(
    () => parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: Buffer.from("{}"),
      toolManifestReferences: [],
      skillReferences: [],
    }),
    "CORRUPT_STORED_CONFIGURATION",
  );
});

test("an unrelated runtime failure crosses the codec without semantic relabelling", () => {
  const descriptor = Object.getOwnPropertyDescriptor(Object, "getPrototypeOf");
  assert.ok(descriptor);
  const sentinel = new Error("runtime sentinel");
  let captured: unknown;
  Object.defineProperty(Object, "getPrototypeOf", {
    ...descriptor,
    value: () => {
      throw sentinel;
    },
  });
  try {
    canonicalAgentConfigurationV2(semantic());
  } catch (error) {
    captured = error;
  } finally {
    Object.defineProperty(Object, "getPrototypeOf", descriptor);
  }
  assert.equal(captured, sentinel);
  assert.equal(captured instanceof RegistryConfigurationV2Error, false);
});

test("stored decoding captures its intrinsic and never relabels later prototype poisoning", () => {
  const vector = VECTORS[0]!;
  const descriptor = Object.getOwnPropertyDescriptor(TextDecoder.prototype, "decode");
  assert.ok(descriptor);
  const sentinel = new Error("decoder prototype sentinel");
  Object.defineProperty(TextDecoder.prototype, "decode", {
    ...descriptor,
    value: () => {
      throw sentinel;
    },
  });
  try {
    const parsed = parseCanonicalResolvedAgentConfigurationV2({
      configurationJsonBytes: Buffer.from(vector.configurationJsonHex, "hex"),
      toolManifestReferences: vector.toolManifestReferences,
      skillReferences: vector.skillReferences,
    });
    assert.equal(parsed.configurationDigest, vector.configurationDigest);
  } finally {
    Object.defineProperty(TextDecoder.prototype, "decode", descriptor);
  }
});
