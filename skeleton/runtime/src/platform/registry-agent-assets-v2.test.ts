import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { build, transform } from "esbuild";

import {
  RegistryAgentAssetV2Error,
  acceptCanonicalSkillVersionV2,
  acceptCanonicalToolManifestV2,
  canonicalSkillVersionV2,
  canonicalToolManifestV2,
  parseStoredSkillVersionV2,
  parseStoredToolManifestV2,
  type RegistryAgentAssetV2ErrorCode,
  type RegistrySkillFileV2Input,
  type RegistryStoredSkillFileV2,
  type RegistryToolManifestV2,
} from "./registry-agent-assets-v2.js";

const utf8 = (value: string): Uint8Array => new TextEncoder().encode(value);
const fromHex = (value: string): Uint8Array => new Uint8Array(Buffer.from(value, "hex"));
const hex = (value: Uint8Array): string => Buffer.from(value).toString("hex");
const digest = (value: Uint8Array): string => createHash("sha256").update(value).digest("hex");

function storedToolText(text: string, expectedDigest = "0".repeat(64)): {
  readonly manifestJsonBytes: Uint8Array;
  readonly expectedDigest: string;
  readonly expectedByteSize: number;
} {
  const manifestJsonBytes = utf8(text);
  return { manifestJsonBytes, expectedDigest, expectedByteSize: manifestJsonBytes.byteLength };
}

interface InstrumentedCodecModule {
  canonicalToolManifestV2(input: unknown): {
    readonly manifestJson: string;
    readonly assetDigest: string;
  };
  parseStoredToolManifestV2(input: unknown): {
    readonly assetDigest: string;
  };
  canonicalSkillVersionV2(input: unknown): {
    readonly assetDigest: string;
  };
  parseStoredSkillVersionV2(input: unknown): {
    readonly assetDigest: string;
  };
}

async function instrumentedCodec(
  rewrite: (source: string) => string,
): Promise<InstrumentedCodecModule> {
  const source = await readFile(new URL("./registry-agent-assets-v2.ts", import.meta.url), "utf8");
  assert.equal(digest(utf8(source)), "5bc76abac187115ea553b97d24f149606a53c4e65a3f1672ccba3cbb8a56c924");
  const rewritten = rewrite(source);
  assert.notEqual(rewritten, source, "instrumentation rewrite must match its production target");
  const compiled = await transform(rewritten, { loader: "ts", format: "esm", target: "es2022" });
  return import(`data:text/javascript;base64,${Buffer.from(compiled.code).toString("base64")}#${Date.now()}`) as Promise<InstrumentedCodecModule>;
}

function replaceExactlyOnce(source: string, search: string, replacement: string): string {
  const first = source.indexOf(search);
  assert.notEqual(first, -1, `missing instrumentation anchor: ${search.slice(0, 80)}`);
  assert.equal(source.indexOf(search, first + search.length), -1, `duplicate instrumentation anchor: ${search.slice(0, 80)}`);
  return `${source.slice(0, first)}${replacement}${source.slice(first + search.length)}`;
}

function u32(value: number): Uint8Array {
  return new Uint8Array([(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255]);
}

function concatenate(parts: readonly Uint8Array[]): Uint8Array {
  const output = new Uint8Array(parts.reduce((total, part) => total + part.byteLength, 0));
  let offset = 0;
  for (const part of parts) {
    output.set(part, offset);
    offset += part.byteLength;
  }
  return output;
}

function independentToolMessage(json: string): Uint8Array {
  const bytes = utf8(json);
  return concatenate([utf8("agent-platform/tool-manifest/v2"), new Uint8Array([0]), u32(bytes.byteLength), bytes]);
}

function independentCanonicalToolJson(manifest: RegistryToolManifestV2): string {
  const scalar = (value: string | number | boolean): string => JSON.stringify(value);
  const propertyNames = Object.keys(manifest.parameters.properties).sort();
  const properties = propertyNames.map((name) => {
    const property = manifest.parameters.properties[name]!;
    const members = [`"type":${scalar(property.type)}`];
    if (property.description !== undefined) members.push(`"description":${scalar(property.description)}`);
    if (property.enum !== undefined) members.push(`"enum":[${property.enum.map(scalar).join(",")}]`);
    return `${scalar(name)}:{${members.join(",")}}`;
  });
  const parameterMembers = [
    '"type":"object"',
    `"properties":{${properties.join(",")}}`,
  ];
  if (manifest.parameters.required !== undefined && manifest.parameters.required.length > 0) {
    parameterMembers.push(`"required":[${[...manifest.parameters.required].sort().map(scalar).join(",")}]`);
  }
  let run: string;
  if ("exec" in manifest.run) {
    const members = [`"argv":[${manifest.run.exec.argv.map(scalar).join(",")}]`];
    if (manifest.run.exec.cwd !== undefined) members.push(`"cwd":${scalar(manifest.run.exec.cwd)}`);
    if (manifest.run.exec.timeout !== undefined) members.push(`"timeout":${scalar(manifest.run.exec.timeout)}`);
    run = `{"exec":{${members.join(",")}}}`;
  } else if ("read" in manifest.run) {
    const members = [`"path":${scalar(manifest.run.read.path)}`];
    if (manifest.run.read.maxLines !== undefined) members.push(`"maxLines":${scalar(manifest.run.read.maxLines)}`);
    run = `{"read":{${members.join(",")}}}`;
  } else {
    run = `{"write":{"path":${scalar(manifest.run.write.path)},"content":${scalar(manifest.run.write.content)}}}`;
  }
  return `{"name":${scalar(manifest.name)},"label":${scalar(manifest.label)},"description":${scalar(manifest.description)},"parameters":{${parameterMembers.join(",")}},"run":${run}}`;
}

interface SkillRowVector {
  readonly pathHex: string;
  readonly mode: 292 | 365;
  readonly contentHex: string;
}

function independentSkillMessage(rows: readonly SkillRowVector[]): Uint8Array {
  const parts: Uint8Array[] = [
    utf8("agent-platform/skill-version/v2"),
    new Uint8Array([0]),
    u32(rows.length),
  ];
  rows.forEach((row, ordinal) => {
    const path = fromHex(row.pathHex);
    const content = fromHex(row.contentHex);
    parts.push(u32(ordinal), u32(path.byteLength), path, u32(row.mode), u32(content.byteLength), content);
  });
  return concatenate(parts);
}

function assertAssetError(
  operation: () => unknown,
  code: RegistryAgentAssetV2ErrorCode,
  path: string | RegExp,
): RegistryAgentAssetV2Error {
  let captured: unknown;
  try {
    operation();
  } catch (error) {
    captured = error;
  }
  assert.ok(captured instanceof RegistryAgentAssetV2Error);
  assert.equal(captured.name, "RegistryAgentAssetV2Error");
  assert.equal(captured.code, code);
  if (typeof path === "string") assert.equal(captured.path, path);
  else assert.match(captured.path, path);
  assert.equal(captured.message, `${captured.path}: ${captured.message.slice(captured.path.length + 2)}`);
  return captured;
}

function toolInputs(): RegistryToolManifestV2[] {
  const t5Properties = Object.create(null) as Record<string, unknown>;
  t5Properties["constructor"] = { type: "string" };
  t5Properties.a = { type: "string" };
  t5Properties._x = { type: "string" };
  t5Properties.__proto__ = { type: "string" };
  t5Properties.Z = { type: "string", enum: ["\b\t\n\f\r\u0001/"] };
  return [
    {
      name: "readme",
      label: "Read me",
      description: "Read a file",
      parameters: { type: "object", properties: {} },
      run: { read: { path: "README.md" } },
    },
    {
      name: "count_lines",
      label: "Count\nlines 😀",
      description: "Counts \"lines\"\tabc",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string", description: "File path" },
          mode: { type: "string", enum: ["fast", "safe"] },
        },
        required: ["path", "mode"],
      },
      run: { exec: { argv: ["wc", "-l", "{{path}}"], cwd: "work", timeout: 30 } },
    },
    {
      name: "write_note",
      label: "Write",
      description: "Write a note",
      parameters: {
        type: "object",
        properties: { text: { type: "string" } },
        required: ["text"],
      },
      run: { write: { path: "notes/out.txt", content: "{{text}}\n" } },
    },
    {
      name: "scalar_spellings",
      label: "Scalar spellings",
      description: "ECMAScript binary64 spellings",
      parameters: {
        type: "object",
        properties: {
          tiny: { type: "number", enum: [5e-324] },
          int: { type: "integer", enum: [-9007199254740991, 9007199254740991] },
          frac: { type: "number", enum: [1e-7, 1e-6] },
          bool: { type: "boolean", enum: [true, false] },
          big: { type: "number", enum: [1e21, 1e20, 9007199254740992] },
        },
        required: ["tiny", "int", "frac", "bool", "big"],
      },
      run: { exec: { argv: ["scalar", "{{big}}", "{{frac}}", "{{tiny}}", "{{int}}", "{{bool}}"], timeout: 4294967295 } },
    },
    {
      name: "own_keys",
      label: "Own keys \u2028\u2029",
      description: "Prototype-shaped \ufeff names remain data",
      parameters: {
        type: "object",
        properties: t5Properties as Readonly<Record<string, never>>,
        required: ["constructor", "a", "_x", "__proto__", "Z"],
      },
      run: { read: { path: "{{__proto__}}/{{constructor}}/{literal}/{{Z}}", maxLines: 4294967295 } },
    },
  ];
}

const TOOL_VECTORS = [
  {
    jsonLength: 146,
    messageLength: 182,
    json: '{"name":"readme","label":"Read me","description":"Read a file","parameters":{"type":"object","properties":{}},"run":{"read":{"path":"README.md"}}}',
    message: "6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000000927b226e616d65223a22726561646d65222c226c6162656c223a2252656164206d65222c226465736372697074696f6e223a225265616420612066696c65222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b7d7d2c2272756e223a7b2272656164223a7b2270617468223a22524541444d452e6d64227d7d7d",
    digest: "8f9dce2b26b6d95ecbf8fe4ae072b1f03ced073ec79c4080e170c267deff9a70",
  },
  {
    jsonLength: 333,
    messageLength: 369,
    json: '{"name":"count_lines","label":"Count\\nlines 😀","description":"Counts \\"lines\\"\\tabc","parameters":{"type":"object","properties":{"mode":{"type":"string","enum":["fast","safe"]},"path":{"type":"string","description":"File path"}},"required":["mode","path"]},"run":{"exec":{"argv":["wc","-l","{{path}}"],"cwd":"work","timeout":30}}}',
    message: "6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f7632000000014d7b226e616d65223a22636f756e745f6c696e6573222c226c6162656c223a22436f756e745c6e6c696e657320f09f9880222c226465736372697074696f6e223a22436f756e7473205c226c696e65735c225c74616263222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b226d6f6465223a7b2274797065223a22737472696e67222c22656e756d223a5b2266617374222c2273616665225d7d2c2270617468223a7b2274797065223a22737472696e67222c226465736372697074696f6e223a2246696c652070617468227d7d2c227265717569726564223a5b226d6f6465222c2270617468225d7d2c2272756e223a7b2265786563223a7b2261726776223a5b227763222c222d6c222c227b7b706174687d7d225d2c22637764223a22776f726b222c2274696d656f7574223a33307d7d7d",
    digest: "bf75dd7a77d5260388491a0a13861362327d302ed3d5427076db2d65b52ff22a",
  },
  {
    jsonLength: 221,
    messageLength: 257,
    json: '{"name":"write_note","label":"Write","description":"Write a note","parameters":{"type":"object","properties":{"text":{"type":"string"}},"required":["text"]},"run":{"write":{"path":"notes/out.txt","content":"{{text}}\\n"}}}',
    message: "6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000000dd7b226e616d65223a2277726974655f6e6f7465222c226c6162656c223a225772697465222c226465736372697074696f6e223a2257726974652061206e6f7465222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b2274657874223a7b2274797065223a22737472696e67227d7d2c227265717569726564223a5b2274657874225d7d2c2272756e223a7b227772697465223a7b2270617468223a226e6f7465732f6f75742e747874222c22636f6e74656e74223a227b7b746578747d7d5c6e227d7d7d",
    digest: "c9ac656fc70b8b264e3d7d082752e0e79c514f0176dc7c3cca73abc9b7e05d96",
  },
  {
    jsonLength: 583,
    messageLength: 619,
    json: '{"name":"scalar_spellings","label":"Scalar spellings","description":"ECMAScript binary64 spellings","parameters":{"type":"object","properties":{"big":{"type":"number","enum":[1e+21,100000000000000000000,9007199254740992]},"bool":{"type":"boolean","enum":[true,false]},"frac":{"type":"number","enum":[1e-7,0.000001]},"int":{"type":"integer","enum":[-9007199254740991,9007199254740991]},"tiny":{"type":"number","enum":[5e-324]}},"required":["big","bool","frac","int","tiny"]},"run":{"exec":{"argv":["scalar","{{big}}","{{frac}}","{{tiny}}","{{int}}","{{bool}}"],"timeout":4294967295}}}',
    message: "6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000002477b226e616d65223a227363616c61725f7370656c6c696e6773222c226c6162656c223a225363616c6172207370656c6c696e6773222c226465736372697074696f6e223a2245434d415363726970742062696e6172793634207370656c6c696e6773222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b22626967223a7b2274797065223a226e756d626572222c22656e756d223a5b31652b32312c3130303030303030303030303030303030303030302c393030373139393235343734303939325d7d2c22626f6f6c223a7b2274797065223a22626f6f6c65616e222c22656e756d223a5b747275652c66616c73655d7d2c2266726163223a7b2274797065223a226e756d626572222c22656e756d223a5b31652d372c302e3030303030315d7d2c22696e74223a7b2274797065223a22696e7465676572222c22656e756d223a5b2d393030373139393235343734303939312c393030373139393235343734303939315d7d2c2274696e79223a7b2274797065223a226e756d626572222c22656e756d223a5b35652d3332345d7d7d2c227265717569726564223a5b22626967222c22626f6f6c222c2266726163222c22696e74222c2274696e79225d7d2c2272756e223a7b2265786563223a7b2261726776223a5b227363616c6172222c227b7b6269677d7d222c227b7b667261637d7d222c227b7b74696e797d7d222c227b7b696e747d7d222c227b7b626f6f6c7d7d225d2c2274696d656f7574223a343239343936373239357d7d7d",
    digest: "3ee0c15517a091860ede55f4d640e1ec63250961b616880d0d33bebf71f9af7e",
  },
  {
    jsonLength: 450,
    messageLength: 486,
    json: '{"name":"own_keys","label":"Own keys \u2028\u2029","description":"Prototype-shaped \ufeff names remain data","parameters":{"type":"object","properties":{"Z":{"type":"string","enum":["\\b\\t\\n\\f\\r\\u0001/"]},"__proto__":{"type":"string"},"_x":{"type":"string"},"a":{"type":"string"},"constructor":{"type":"string"}},"required":["Z","__proto__","_x","a","constructor"]},"run":{"read":{"path":"{{__proto__}}/{{constructor}}/{literal}/{{Z}}","maxLines":4294967295}}}',
    message: "6167656e742d706c6174666f726d2f746f6f6c2d6d616e69666573742f763200000001c27b226e616d65223a226f776e5f6b657973222c226c6162656c223a224f776e206b65797320e280a8e280a9222c226465736372697074696f6e223a2250726f746f747970652d73686170656420efbbbf206e616d65732072656d61696e2064617461222c22706172616d6574657273223a7b2274797065223a226f626a656374222c2270726f70657274696573223a7b225a223a7b2274797065223a22737472696e67222c22656e756d223a5b225c625c745c6e5c665c725c75303030312f225d7d2c225f5f70726f746f5f5f223a7b2274797065223a22737472696e67227d2c225f78223a7b2274797065223a22737472696e67227d2c2261223a7b2274797065223a22737472696e67227d2c22636f6e7374727563746f72223a7b2274797065223a22737472696e67227d7d2c227265717569726564223a5b225a222c225f5f70726f746f5f5f222c225f78222c2261222c22636f6e7374727563746f72225d7d2c2272756e223a7b2272656164223a7b2270617468223a227b7b5f5f70726f746f5f5f7d7d2f7b7b636f6e7374727563746f727d7d2f7b6c69746572616c7d2f7b7b5a7d7d222c226d61784c696e6573223a343239343936373239357d7d7d",
    digest: "7372c2f7e7b583093342273b85540956286d2f2f8299922c47fadaa79fa3fe86",
  },
] as const;

const SKILL_VECTORS = [
  {
    rows: [{ pathHex: "534b494c4c2e6d64", mode: 292, contentHex: "2d2d2d0a6e616d653a2068656c6c6f0a6465736372697074696f6e3a20536179732068656c6c6f0a2d2d2d0a48656c6c6f0a" }],
    message: "6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000322d2d2d0a6e616d653a2068656c6c6f0a6465736372697074696f6e3a20536179732068656c6c6f0a2d2d2d0a48656c6c6f0a",
    digest: "524f338bd24e5680058c7c6e2e28340f41e98dbb5e8a1655120e1021c1672871",
    semantic: ["hello", "Says hello", "Hello\n", [], false] as const,
  },
  {
    rows: [
      { pathHex: "534b494c4c2e6d64", mode: 292, contentHex: "2d2d2d0a6e616d653a2072756e6e65720a6465736372697074696f6e3a2052756e732068656c6c6f0a2d2d2d0a52756e2069740a" },
      { pathHex: "62696e2f72756e2e7368", mode: 365, contentHex: "23212f62696e2f73680a7072696e7466202768695c6e270a" },
    ],
    message: "6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000020000000000000008534b494c4c2e6d6400000124000000342d2d2d0a6e616d653a2072756e6e65720a6465736372697074696f6e3a2052756e732068656c6c6f0a2d2d2d0a52756e2069740a000000010000000a62696e2f72756e2e73680000016d0000001823212f62696e2f73680a7072696e7466202768695c6e270a",
    digest: "033026b143c7319f2d959d43f449b92dbd617889cbf5a0151881688d4d303a59",
    semantic: ["runner", "Runs hello", "Run it\n", [], false] as const,
  },
  {
    rows: [
      { pathHex: "534b494c4c2e6d64", mode: 292, contentHex: "2d2d2d0a6e616d653a2062696e6172790a6465736372697074696f6e3a20436172726965732062797465730a616c6c6f7765642d746f6f6c733a20726561640a2d2d2d0a496e73706563740a" },
      { pathHex: "646174612e62696e", mode: 292, contentHex: "00ff0a" },
      { pathHex: "e8b584e696992ff09f98802e747874", mode: 292, contentHex: "" },
    ],
    message: "6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000030000000000000008534b494c4c2e6d64000001240000004c2d2d2d0a6e616d653a2062696e6172790a6465736372697074696f6e3a20436172726965732062797465730a616c6c6f7765642d746f6f6c733a20726561640a2d2d2d0a496e73706563740a0000000100000008646174612e62696e000001240000000300ff0a000000020000000fe8b584e696992ff09f98802e7478740000012400000000",
    digest: "5b1d62956762ab644c9ead7ed8493018bc560a50334cfa5679c8853df1bd0637",
    semantic: ["binary", "Carries bytes", "Inspect\n", ["read"], false] as const,
  },
  {
    rows: [{ pathHex: "534b494c4c2e6d64", mode: 292, contentHex: "2d2d2d0a2320636f6d6d656e742072657461696e656420696e207261772062797465730a6465736372697074696f6e3a202251756f7465643a2076616c75652023207374617973220a6e616d653a202771756f7465642d736b696c6c270a2d2d2d0a" }],
    message: "6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000622d2d2d0a2320636f6d6d656e742072657461696e656420696e207261772062797465730a6465736372697074696f6e3a202251756f7465643a2076616c75652023207374617973220a6e616d653a202771756f7465642d736b696c6c270a2d2d2d0a",
    digest: "beb6015b916dd8c67003a36e9c0f9229b0e516ce43d0e048209433d5cfa69d0c",
    semantic: ["quoted-skill", "Quoted: value # stays", "", [], false] as const,
  },
  {
    rows: [{ pathHex: "534b494c4c2e6d64", mode: 292, contentHex: "2d2d2d0d0a6e616d653a206f7264657265642d746f6f6c730d0a6465736372697074696f6e3a202755736573207265616420616e6420626173682e272023206465636c61726174696f6e20636f6d6d656e740d0a64697361626c652d6d6f64656c2d696e766f636174696f6e3a20747275650d0a616c6c6f7765642d746f6f6c733a202262617368207265616420636f756e745f6c696e6573220d0a2d2d2d0d0a0d0a20206669727374200d0a6c61737420200d0a" }],
    message: "6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000b52d2d2d0d0a6e616d653a206f7264657265642d746f6f6c730d0a6465736372697074696f6e3a202755736573207265616420616e6420626173682e272023206465636c61726174696f6e20636f6d6d656e740d0a64697361626c652d6d6f64656c2d696e766f636174696f6e3a20747275650d0a616c6c6f7765642d746f6f6c733a202262617368207265616420636f756e745f6c696e6573220d0a2d2d2d0d0a0d0a20206669727374200d0a6c61737420200d0a",
    digest: "f19a81f56744f4478d0b8e7fcca257bec30b895225baa17b47e75d0bfeba5150",
    semantic: ["ordered-tools", "Uses read and bash.", "\n  first \nlast  \n", ["bash", "read", "count_lines"], true] as const,
  },
  {
    rows: [{ pathHex: "534b494c4c2e6d64", mode: 292, contentHex: "2d2d2d0d616c6c6f7765642d746f6f6c733a20726561640d6465736372697074696f6e3a204352206f6e6c790d6e616d653a2063722d6f6e6c790d64697361626c652d6d6f64656c2d696e766f636174696f6e3a2066616c73650d2d2d2d0d200d7461696c2020" }],
    message: "6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000672d2d2d0d616c6c6f7765642d746f6f6c733a20726561640d6465736372697074696f6e3a204352206f6e6c790d6e616d653a2063722d6f6e6c790d64697361626c652d6d6f64656c2d696e766f636174696f6e3a2066616c73650d2d2d2d0d200d7461696c2020",
    digest: "27d5b8afa416218addd1bb76646d538b43c848e8bba30b0cf70fc27b84d085d7",
    semantic: ["cr-only", "CR only", " \ntail  ", ["read"], false] as const,
  },
  {
    rows: [{ pathHex: "534b494c4c2e6d64", mode: 292, contentHex: "2d2d2d0a6e616d653a20776869746573706163652d626f64790a6465736372697074696f6e3a20225768697465737061636520626f6479220a2d2d2d0a2009200a0a" }],
    message: "6167656e742d706c6174666f726d2f736b696c6c2d76657273696f6e2f763200000000010000000000000008534b494c4c2e6d6400000124000000422d2d2d0a6e616d653a20776869746573706163652d626f64790a6465736372697074696f6e3a20225768697465737061636520626f6479220a2d2d2d0a2009200a0a",
    digest: "405ec148e24be43c5448ac6d48fb11a66d94a9035c80529f8d9199245b5040d4",
    semantic: ["whitespace-body", "Whitespace body", " \t \n\n", [], false] as const,
  },
] as const satisfies readonly {
  readonly rows: readonly SkillRowVector[];
  readonly message: string;
  readonly digest: string;
  readonly semantic: readonly [string, string, string, readonly string[], boolean];
}[];

const SKILL_MESSAGE_LENGTHS = [110, 162, 194, 158, 241, 163, 126] as const;

function callerSkillFiles(rows: readonly SkillRowVector[]): RegistrySkillFileV2Input[] {
  return rows.map((row) => ({
    path: Buffer.from(row.pathHex, "hex").toString("utf8"),
    mode: row.mode,
    content: fromHex(row.contentHex),
  }));
}

function storedSkillFiles(rows: readonly SkillRowVector[]): RegistryStoredSkillFileV2[] {
  return rows.map((row, fileOrdinal) => ({
    fileOrdinal,
    filePathBytes: fromHex(row.pathHex),
    fileMode: row.mode,
    fileContent: fromHex(row.contentHex),
  }));
}

function skillDocument(
  name = "skill",
  description = "Skill description",
  extraFrontmatter = "",
  body = "",
): string {
  return `---\nname: ${name}\ndescription: ${description}\n${extraFrontmatter}---\n${body}`;
}

function skillRoot(content: string, mode: 292 | 365 = 292): RegistrySkillFileV2Input {
  return { path: "SKILL.md", mode, content: utf8(content) };
}

test("T1-T5 canonical JSON, complete messages, digests, and stored reopen match independent bytes", () => {
  const inputs = toolInputs();
  assert.equal(inputs.length, TOOL_VECTORS.length);
  inputs.forEach((input, index) => {
    const expected = TOOL_VECTORS[index]!;
    const token = canonicalToolManifestV2(input);
    const message = independentToolMessage(expected.json);
    assert.equal(token.manifestJson, expected.json, `T${index + 1} JSON`);
    assert.equal(utf8(expected.json).byteLength, expected.jsonLength, `T${index + 1} hard-coded JSON length`);
    assert.equal(token.byteSize, expected.jsonLength, `T${index + 1} codec JSON length`);
    assert.equal(message.byteLength, expected.messageLength, `T${index + 1} hard-coded message length`);
    assert.equal(hex(message), expected.message, `T${index + 1} full message`);
    assert.equal(digest(message), expected.digest, `T${index + 1} independent digest`);
    assert.equal(token.assetDigest, expected.digest, `T${index + 1} codec digest`);
    assert.deepEqual(token.copyManifestJsonBytes(), utf8(expected.json));
    const reopened = parseStoredToolManifestV2({
      manifestJsonBytes: token.copyManifestJsonBytes(),
      expectedDigest: expected.digest,
      expectedByteSize: token.byteSize,
    });
    assert.equal(reopened.manifestJson, expected.json);
    assert.equal(reopened.assetDigest, expected.digest);
    assert.equal(acceptCanonicalToolManifestV2(token), token);
  });
});

test("every Tool-v2 framing byte class is digest-load-bearing", () => {
  const expected = TOOL_VECTORS[4];
  const message = fromHex(expected.message);
  const domainLength = utf8("agent-platform/tool-manifest/v2").byteLength;
  const jsonStart = domainLength + 1 + 4;
  const mutationOffsets = [
    ...Array.from({ length: domainLength }, (_, index) => index),
    domainLength,
    domainLength + 1,
    domainLength + 2,
    domainLength + 3,
    domainLength + 4,
    jsonStart,
    jsonStart + Math.floor(expected.jsonLength / 2),
    jsonStart + expected.jsonLength - 1,
  ];
  for (const offset of mutationOffsets) {
    const mutated = new Uint8Array(message);
    mutated[offset] = mutated[offset]! ^ 1;
    assert.notEqual(digest(mutated), expected.digest, `offset ${offset} must affect the digest`);
  }
  assert.notEqual(digest(message.subarray(0, message.byteLength - 1)), expected.digest, "truncation");
  assert.notEqual(digest(concatenate([message, new Uint8Array([0])])), expected.digest, "append");
});

test("Tool member insertion order is nonsemantic while enum and argv order are semantic", () => {
  const source = toolInputs()[1]!;
  if (!("exec" in source.run)) throw new Error("T2 must use exec");
  const sourceExec = source.run.exec;
  const baseline = canonicalToolManifestV2(source);
  const reordered = {
    run: { exec: { timeout: 30, cwd: "work", argv: ["wc", "-l", "{{path}}"] } },
    parameters: {
      required: ["mode", "path"],
      properties: {
        path: { description: "File path", type: "string" },
        mode: { enum: ["fast", "safe"], type: "string" },
      },
      type: "object",
    },
    description: source.description,
    label: source.label,
    name: source.name,
  } as unknown as RegistryToolManifestV2;
  assert.equal(canonicalToolManifestV2(reordered).manifestJson, baseline.manifestJson);
  const reversedEnum = {
    ...source,
    parameters: {
      ...source.parameters,
      properties: {
        ...source.parameters.properties,
        mode: { type: "string" as const, enum: ["safe", "fast"] },
      },
    },
  };
  const reversedArgv = {
    ...source,
    run: { exec: { ...sourceExec, argv: ["-l", "wc", "{{path}}"] } },
  } as RegistryToolManifestV2;
  assert.notEqual(canonicalToolManifestV2(reversedEnum).assetDigest, baseline.assetDigest);
  assert.notEqual(canonicalToolManifestV2(reversedArgv).assetDigest, baseline.assetDigest);
});

function boundManifest(overrides: Partial<RegistryToolManifestV2> = {}): RegistryToolManifestV2 {
  return {
    name: "bounds",
    label: "Label",
    description: "Description",
    parameters: { type: "object", properties: {} },
    run: { read: { path: "literal" } },
    ...overrides,
  };
}

test("Tool root string domains enforce exact UTF-8, Unicode, NFC, and nonblank bounds", () => {
  for (const [field, maximum, path] of [
    ["name", 64, "#/name"],
    ["label", 256, "#/label"],
    ["description", 16_384, "#/description"],
  ] as const) {
    const accepted = canonicalToolManifestV2(boundManifest({ [field]: "x".repeat(maximum) }));
    assert.equal(utf8(accepted.manifest[field]).byteLength, maximum);
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({ [field]: "x".repeat(maximum + 1) })),
      "INVALID_TOOL_MANIFEST",
      path,
    );
    for (const invalid of ["\0", "\ud800"]) {
      assertAssetError(
        () => canonicalToolManifestV2(boundManifest({ [field]: invalid })),
        "INVALID_TOOL_MANIFEST",
        path,
      );
    }
  }
  assert.equal(canonicalToolManifestV2(boundManifest({ label: "😀".repeat(64) })).manifest.label.length, 128);
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ label: "😀".repeat(64) + "x" })),
    "INVALID_TOOL_MANIFEST",
    "#/label",
  );
  const blankScalars = "\t\n\r \u0085\u00a0\u1680\u2000\u200a\u2028\u2029\u202f\u205f\u3000";
  for (const [field, path] of [["label", "#/label"], ["description", "#/description"]] as const) {
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({ [field]: blankScalars })),
      "INVALID_TOOL_MANIFEST",
      path,
    );
    assert.equal(canonicalToolManifestV2(boundManifest({ [field]: `${blankScalars}x` })).manifest[field].endsWith("x"), true);
  }
  assert.notEqual(
    canonicalToolManifestV2(boundManifest({ label: "é" })).assetDigest,
    canonicalToolManifestV2(boundManifest({ label: "e\u0301" })).assetDigest,
  );
});

test("Tool property, enum, required, and argv cardinalities close at their exact endpoints", () => {
  const propertyDictionary = (count: number): Record<string, { readonly type: "string" }> => {
    const output = Object.create(null) as Record<string, { readonly type: "string" }>;
    for (let index = 0; index < count; index += 1) output[`p${index.toString().padStart(3, "0")}`] = { type: "string" };
    return output;
  };
  for (const count of [0, 256]) {
    assert.equal(canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: propertyDictionary(count) } })).manifest.parameters.properties !== undefined, true);
  }
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: propertyDictionary(257) } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties",
  );
  for (const count of [1, 256]) {
    const token = canonicalToolManifestV2(boundManifest({
      parameters: { type: "object", properties: { p: { type: "string", enum: Array.from({ length: count }, (_, index) => `v${index}`) } } },
    }));
    assert.equal(token.manifest.parameters.properties.p!.enum!.length, count);
  }
  for (const count of [0, 256]) {
    const properties = propertyDictionary(count);
    const required = Object.keys(properties);
    const token = canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties, required } }));
    assert.equal(token.manifest.parameters.required?.length ?? 0, count);
  }
  const properties257 = propertyDictionary(257);
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: properties257, required: Object.keys(properties257) } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties",
  );
  const required257 = Array.from({ length: 257 }, () => "p000");
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: propertyDictionary(1), required: required257 } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/required",
  );
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({
      parameters: { type: "object", properties: { p: { type: "string", enum: Array.from({ length: 257 }, (_, index) => `v${index}`) } } },
    })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties/p/enum",
  );
  for (const count of [1, 256]) {
    const token = canonicalToolManifestV2(boundManifest({ run: { exec: { argv: Array.from({ length: count }, (_, index) => index === 0 ? "x" : "") } } }));
    assert.equal("exec" in token.manifest.run ? token.manifest.run.exec.argv.length : -1, count);
  }
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ run: { exec: { argv: Array.from({ length: 257 }, (_, index) => index === 0 ? "x" : "") } } })),
    "INVALID_TOOL_MANIFEST",
    "#/run/exec/argv",
  );
});

test("Tool argv item, aggregate argv, write content, and final JSON byte caps are exact", () => {
  const maxItem = canonicalToolManifestV2(boundManifest({ run: { exec: { argv: ["x".repeat(4_096)] } } }));
  assert.equal("exec" in maxItem.manifest.run ? maxItem.manifest.run.exec.argv[0]!.length : -1, 4_096);
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ run: { exec: { argv: ["x".repeat(4_097)] } } })),
    "INVALID_TOOL_MANIFEST",
    "#/run/exec/argv/0",
  );
  const exactArgv = Array.from({ length: 16 }, () => "x".repeat(4_096));
  const exactArgvToken = canonicalToolManifestV2(boundManifest({ run: { exec: { argv: exactArgv } } }));
  assert.equal("exec" in exactArgvToken.manifest.run ? exactArgvToken.manifest.run.exec.argv.length : -1, 16);
  const overArgv = [...exactArgv];
  overArgv.push("x");
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ run: { exec: { argv: overArgv } } })),
    "INVALID_TOOL_MANIFEST",
    "#/run/exec/argv/16",
  );
  for (const content of ["", "x"]) {
    const token = canonicalToolManifestV2(boundManifest({ run: { write: { path: "x", content } } }));
    assert.equal("write" in token.manifest.run ? token.manifest.run.write.content : undefined, content);
  }
  for (const count of [1_048_576, 1_048_577]) {
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({ run: { write: { path: "x", content: "x".repeat(count) } } })),
      "INVALID_TOOL_MANIFEST",
      "#/run/write/content",
    );
  }
  const exact = canonicalToolManifestV2({
    name: "cap",
    label: "C",
    description: "C",
    parameters: { type: "object", properties: {} },
    run: { write: { path: "x", content: "x".repeat(1_048_443) } },
  });
  assert.equal(exact.byteSize, 1_048_576);
  assertAssetError(
    () => canonicalToolManifestV2({
      name: "cap",
      label: "C",
      description: "C",
      parameters: { type: "object", properties: {} },
      run: { write: { path: "x", content: "x".repeat(1_048_444) } },
    }),
    "INVALID_TOOL_MANIFEST",
    "#",
  );
});

test("Tool write content exact field cap reaches preflight while plus-one stops in semantic validation", async () => {
  const hookKey = `__registryWriteCapHooks${Date.now()}`;
  const hooks = { preflights: 0 };
  (globalThis as Record<string, unknown>)[hookKey] = hooks;
  const codec = await instrumentedCodec((source) => replaceExactlyOnce(
    source,
    "function canonicalToolBytes(validation: ToolValidation, code: FailureCode): { readonly text: string; readonly bytes: Uint8Array } {",
    `function canonicalToolBytes(validation: ToolValidation, code: FailureCode): { readonly text: string; readonly bytes: Uint8Array } {\n  globalThis[${JSON.stringify(hookKey)}].preflights += 1;`,
  ));
  try {
    let exactError: unknown;
    try {
      codec.canonicalToolManifestV2(boundManifest({
        run: { write: { path: "x", content: "x".repeat(1_048_576) } },
      }));
    } catch (error) { exactError = error; }
    assert.equal((exactError as { code?: string }).code, "INVALID_TOOL_MANIFEST");
    assert.equal((exactError as { path?: string }).path, "#/run/write/content");
    assert.equal(hooks.preflights, 1, "the exact field maximum reaches aggregate canonical-byte preflight");

    hooks.preflights = 0;
    let overError: unknown;
    try {
      codec.canonicalToolManifestV2(boundManifest({
        run: { write: { path: "x", content: "x".repeat(1_048_577) } },
      }));
    } catch (error) { overError = error; }
    assert.equal((overError as { code?: string }).code, "INVALID_TOOL_MANIFEST");
    assert.equal((overError as { path?: string }).path, "#/run/write/content");
    assert.equal(hooks.preflights, 0, "plus-one fails before aggregate canonical-byte preflight");
  } finally {
    delete (globalThis as Record<string, unknown>)[hookKey];
  }
});

test("Tool uint32 optionals and number versus integer domains select exact endpoints", () => {
  for (const value of [1, 0xffff_ffff]) {
    const readToken = canonicalToolManifestV2(boundManifest({ run: { read: { path: "x", maxLines: value } } }));
    const execToken = canonicalToolManifestV2(boundManifest({ run: { exec: { argv: ["x"], timeout: value } } }));
    assert.equal("read" in readToken.manifest.run ? readToken.manifest.run.read.maxLines : undefined, value);
    assert.equal("exec" in execToken.manifest.run ? execToken.manifest.run.exec.timeout : undefined, value);
  }
  for (const value of [0, -1, 1.5, -0, 0x1_0000_0000]) {
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({ run: { read: { path: "x", maxLines: value } } })),
      "INVALID_TOOL_MANIFEST",
      "#/run/read/maxLines",
    );
  }
  const largestSubnormal = Number.MIN_VALUE * (2 ** 52 - 1);
  const numberValues = [0, Number.MIN_VALUE, largestSubnormal, 1e-7, 1e-6, 1e20, 1e21, 9_007_199_254_740_992];
  const numberToken = canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { n: { type: "number", enum: numberValues } } } }));
  assert.equal(numberToken.manifest.parameters.properties.n!.enum!.length, numberValues.length);
  assert.equal(JSON.stringify(largestSubnormal), "2.225073858507201e-308");
  assert.equal(numberToken.manifestJson.includes("2.225073858507201e-308"), true);
  for (const value of [Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, -0]) {
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { n: { type: "number", enum: [value] } } } })),
      "INVALID_TOOL_MANIFEST",
      "#/parameters/properties/n/enum/0",
    );
  }
  assert.equal(canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { i: { type: "integer", enum: [-Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER] } } } })).manifest.parameters.properties.i!.enum!.length, 2);
  for (const value of [-Number.MAX_SAFE_INTEGER - 1, Number.MAX_SAFE_INTEGER + 1]) {
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { i: { type: "integer", enum: [value] } } } })),
      "INVALID_TOOL_MANIFEST",
      "#/parameters/properties/i/enum/0",
    );
  }
});

test("Tool optional omission rejects present undefined and empty required canonicalizes as absent", () => {
  const absent = boundManifest({ parameters: { type: "object", properties: { p: { type: "string" } } } });
  const empty = boundManifest({ parameters: { type: "object", properties: { p: { type: "string" } }, required: [] } });
  const absentToken = canonicalToolManifestV2(absent);
  const emptyToken = canonicalToolManifestV2(empty);
  assert.equal(emptyToken.manifestJson, absentToken.manifestJson);
  assert.equal(emptyToken.assetDigest, absentToken.assetDigest);
  assert.equal(Object.prototype.hasOwnProperty.call(emptyToken.manifest.parameters, "required"), false);
  assert.equal(Object.isFrozen(emptyToken.manifest), true);
  assert.equal(Object.isFrozen(emptyToken.manifest.parameters), true);
  assert.equal(Object.isFrozen(emptyToken.manifest.parameters.properties.p), true);
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: {}, required: undefined } } as unknown as Partial<RegistryToolManifestV2>)),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/required",
  );
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ run: { read: { path: "x", maxLines: undefined } } } as unknown as Partial<RegistryToolManifestV2>)),
    "INVALID_TOOL_MANIFEST",
    "#/run/read/maxLines",
  );
  for (const [path, manifest] of [
    ["#/parameters/properties/p/description", boundManifest({ parameters: { type: "object", properties: { p: { type: "string", description: undefined } } } as never })],
    ["#/parameters/properties/p/enum", boundManifest({ parameters: { type: "object", properties: { p: { type: "string", enum: undefined } } } as never })],
    ["#/run/exec/cwd", boundManifest({ run: { exec: { argv: ["x"], cwd: undefined } } as never })],
    ["#/run/exec/timeout", boundManifest({ run: { exec: { argv: ["x"], timeout: undefined } } as never })],
  ] as const) {
    assertAssetError(() => canonicalToolManifestV2(manifest), "INVALID_TOOL_MANIFEST", path);
  }
});

test("Tool nested string domains enforce min, max, plus-one, multibyte, NUL, and surrogate rules", () => {
  const propertyName64 = `p${"x".repeat(63)}`;
  const propertyName65 = `p${"x".repeat(64)}`;
  assert.equal(Object.keys(canonicalToolManifestV2(boundManifest({
    parameters: { type: "object", properties: { [propertyName64]: { type: "string" } } },
  })).manifest.parameters.properties)[0], propertyName64);
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { [propertyName65]: { type: "string" } } } })),
    "INVALID_TOOL_MANIFEST",
    `#/parameters/properties/${propertyName65}`,
  );

  const nestedCases: ReadonlyArray<{
    readonly path: string;
    readonly maximum: number;
    readonly minimum: number;
    readonly build: (value: string) => RegistryToolManifestV2;
  }> = [
    {
      path: "#/parameters/properties/p/description",
      maximum: 4_096,
      minimum: 1,
      build: (value) => boundManifest({ parameters: { type: "object", properties: { p: { type: "string", description: value } } } }),
    },
    {
      path: "#/parameters/properties/p/enum/0",
      maximum: 4_096,
      minimum: 0,
      build: (value) => boundManifest({ parameters: { type: "object", properties: { p: { type: "string", enum: [value] } } } }),
    },
    {
      path: "#/run/exec/argv/0",
      maximum: 4_096,
      minimum: 1,
      build: (value) => boundManifest({ run: { exec: { argv: [value] } } }),
    },
    {
      path: "#/run/exec/cwd",
      maximum: 4_096,
      minimum: 1,
      build: (value) => boundManifest({ run: { exec: { argv: ["x"], cwd: value } } }),
    },
    {
      path: "#/run/read/path",
      maximum: 4_096,
      minimum: 1,
      build: (value) => boundManifest({ run: { read: { path: value } } }),
    },
    {
      path: "#/run/write/path",
      maximum: 4_096,
      minimum: 1,
      build: (value) => boundManifest({ run: { write: { path: value, content: "" } } }),
    },
    {
      path: "#/run/write/content",
      maximum: 1_048_576,
      minimum: 0,
      build: (value) => boundManifest({ run: { write: { path: "x", content: value } } }),
    },
  ];
  for (const { path, maximum, minimum, build } of nestedCases) {
    const minimumValue = minimum === 0 ? "" : "x";
    canonicalToolManifestV2(build(minimumValue));
    if (maximum <= 4_096) {
      canonicalToolManifestV2(build("😀".repeat(maximum / 4)));
      assertAssetError(
        () => canonicalToolManifestV2(build(`${"😀".repeat(maximum / 4)}x`)),
        "INVALID_TOOL_MANIFEST",
        path,
      );
    }
    for (const invalid of ["\0", "\ud800"]) {
      assertAssetError(() => canonicalToolManifestV2(build(invalid)), "INVALID_TOOL_MANIFEST", path);
    }
    if (minimum > 0) assertAssetError(() => canonicalToolManifestV2(build("")), "INVALID_TOOL_MANIFEST", path);
  }
  const precomposed = canonicalToolManifestV2(nestedCases[1]!.build("é"));
  const decomposed = canonicalToolManifestV2(nestedCases[1]!.build("e\u0301"));
  assert.notEqual(precomposed.assetDigest, decomposed.assetDigest);
  const blankScalars = "\t\n\r \u0085\u00a0\u1680\u2000\u200a\u2028\u2029\u202f\u205f\u3000";
  for (const { path, minimum, build } of nestedCases) {
    if (minimum === 0) {
      canonicalToolManifestV2(build(""));
      continue;
    }
    assertAssetError(() => canonicalToolManifestV2(build(blankScalars)), "INVALID_TOOL_MANIFEST", path);
    canonicalToolManifestV2(build(`${blankScalars}x`));
  }
  const blankAllowed: RegistryToolManifestV2 = boundManifest({
    parameters: { type: "object", properties: { p: { type: "string", enum: [""] } } },
    run: { exec: { argv: ["cmd", ""] } },
  });
  const blankAllowedToken = canonicalToolManifestV2(blankAllowed);
  assert.equal(blankAllowedToken.manifest.parameters.properties.p!.enum![0], "");
  assert.equal("exec" in blankAllowedToken.manifest.run ? blankAllowedToken.manifest.run.exec.argv[1] : undefined, "");
});

test("every free Tool string domain preserves NFC and NFD and closes its multibyte byte bound", () => {
  const domains: ReadonlyArray<readonly [string, number, (value: string) => RegistryToolManifestV2]> = [
    ["#/label", 256, (value) => boundManifest({ label: value })],
    ["#/description", 16_384, (value) => boundManifest({ description: value })],
    ["#/parameters/properties/p/description", 4_096, (value) => boundManifest({ parameters: { type: "object", properties: { p: { type: "string", description: value } } } })],
    ["#/parameters/properties/p/enum/0", 4_096, (value) => boundManifest({ parameters: { type: "object", properties: { p: { type: "string", enum: [value] } } } })],
    ["#/run/exec/argv/0", 4_096, (value) => boundManifest({ run: { exec: { argv: [value] } } })],
    ["#/run/exec/cwd", 4_096, (value) => boundManifest({ run: { exec: { argv: ["x"], cwd: value } } })],
    ["#/run/read/path", 4_096, (value) => boundManifest({ run: { read: { path: value } } })],
    ["#/run/write/path", 4_096, (value) => boundManifest({ run: { write: { path: value, content: "" } } })],
  ];
  for (const [path, maximum, build] of domains) {
    const nfc = canonicalToolManifestV2(build("é"));
    const nfd = canonicalToolManifestV2(build("e\u0301"));
    assert.notEqual(nfc.assetDigest, nfd.assetDigest, path);
    const exact = "😀".repeat(maximum / 4);
    canonicalToolManifestV2(build(exact));
    assertAssetError(() => canonicalToolManifestV2(build(`${exact}x`)), "INVALID_TOOL_MANIFEST", path);
  }
  for (const build of [
    (value: string): RegistryToolManifestV2 => boundManifest({ run: { exec: { argv: ["cmd", value] } } }),
    (value: string): RegistryToolManifestV2 => boundManifest({ run: { write: { path: "x", content: value } } }),
  ]) {
    assert.notEqual(canonicalToolManifestV2(build("é")).assetDigest, canonicalToolManifestV2(build("e\u0301")).assetDigest);
  }
  const argvExact = "😀".repeat(1_024);
  assert.equal("exec" in canonicalToolManifestV2(boundManifest({ run: { exec: { argv: ["cmd", argvExact] } } })).manifest.run, true);
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ run: { exec: { argv: ["cmd", `${argvExact}x`] } } })),
    "INVALID_TOOL_MANIFEST",
    "#/run/exec/argv/1",
  );
  const contentExact = "😀".repeat(262_144);
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ run: { write: { path: "x", content: contentExact } } })),
    "INVALID_TOOL_MANIFEST",
    "#/run/write/content",
  );
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ run: { write: { path: "x", content: `${contentExact}x` } } })),
    "INVALID_TOOL_MANIFEST",
    "#/run/write/content",
  );
});

test("Tool scalar duplicate, negative-zero, unsafe-number, and enum-order semantics are exact", () => {
  const duplicateCases: ReadonlyArray<readonly [string, unknown, unknown]> = [
    ["string", "x", "x"],
    ["boolean", true, true],
    ["number", 1, 1.0],
    ["integer", 1, 1e0],
  ];
  for (const [type, first, second] of duplicateCases) {
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({
        parameters: { type: "object", properties: { p: { type, enum: [first, second] } as never } },
      })),
      "INVALID_TOOL_MANIFEST",
      "#/parameters/properties/p/enum/1",
    );
  }
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { p: { type: "number", enum: [0, -0] } } } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties/p/enum/1",
  );
  const unsafe = 9_007_199_254_740_992;
  canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { p: { type: "number", enum: [unsafe] } } } }));
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { p: { type: "integer", enum: [unsafe] } } } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties/p/enum/0",
  );
  const values = ["A", "a", "é", "e\u0301"];
  const forward = canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { p: { type: "string", enum: values } } } }));
  const reverse = canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { p: { type: "string", enum: [...values].reverse() } } } }));
  assert.notEqual(forward.assetDigest, reverse.assetDigest);
});

test("Tool placeholder state machine accepts every positive template form", () => {
  const properties = Object.create(null) as Record<string, { readonly type: "string" }>;
  Object.defineProperty(properties, "__proto__", { enumerable: true, value: { type: "string" } });
  properties["constructor"] = { type: "string" };
  properties.a = { type: "string" };
  properties.unused = { type: "string" };
  const parameters = { type: "object" as const, properties, required: ["a", "__proto__", "constructor", "unused"] };
  for (const [path, run] of [
    ["#/run/read/path", { read: { path: "{literal}/{{a}}{{a}}/{{__proto__}}/{{constructor}}" } }],
    ["#/run/write/path", { write: { path: "{{a}}", content: "literal" } }],
    ["#/run/write/content", { write: { path: "literal", content: "{{a}}{{constructor}}" } }],
    ["#/run/exec/argv/1", { exec: { argv: ["cmd", "{{a}}", ""] } }],
    ["#/run/exec/cwd", { exec: { argv: ["cmd"], cwd: "{{a}}" } }],
  ] as const) {
    const token = canonicalToolManifestV2(boundManifest({ parameters, run } as Partial<RegistryToolManifestV2>));
    assert.equal(token.assetDigest.length, 64, path);
  }
});

test("Tool placeholder state machine rejects the complete malformed delimiter matrix", () => {
  const base = boundManifest({
    parameters: { type: "object", properties: { a: { type: "string" }, optional: { type: "string" } }, required: ["a"] },
  });
  for (const value of [
    "{{}}",
    "{{ }}",
    "{{bad!}}",
    "{{{{a}}}}",
    "{{a}}}",
    "{{a}}}}",
    "{{a}}}}}",
    "{{a}}{{",
    "{{a}}}}x",
    "{{a",
    "a}}",
    "{{missing}}",
    "{{optional}}",
  ]) {
    assertAssetError(
      () => canonicalToolManifestV2({ ...base, run: { read: { path: value } } }),
      "INVALID_TOOL_MANIFEST",
      "#/run/read/path",
    );
  }
  const historical = /\{\{([^{}]+)\}\}/g;
  assert.notEqual("prefix {{ }} suffix".match(historical), null);
  assert.equal("prefix {{a".match(historical), null);
  assertAssetError(
    () => canonicalToolManifestV2({ ...base, run: { read: { path: "prefix {{ }} suffix" } } }),
    "INVALID_TOOL_MANIFEST",
    "#/run/read/path",
  );
  assertAssetError(
    () => canonicalToolManifestV2({ ...base, run: { read: { path: "prefix {{a" } } }),
    "INVALID_TOOL_MANIFEST",
    "#/run/read/path",
  );
});

test("S1-S7 complete messages, digests, semantic projection, raw bytes, and stored reopen match independent bytes", () => {
  SKILL_VECTORS.forEach((vector, index) => {
    const message = independentSkillMessage(vector.rows);
    assert.equal(message.byteLength, SKILL_MESSAGE_LENGTHS[index], `S${index + 1} hard-coded message length`);
    assert.equal(vector.message.length / 2, SKILL_MESSAGE_LENGTHS[index], `S${index + 1} hard-coded hex length`);
    assert.equal(hex(message), vector.message, `S${index + 1} full message`);
    assert.equal(digest(message), vector.digest, `S${index + 1} independent digest`);
    const token = canonicalSkillVersionV2(callerSkillFiles(vector.rows));
    assert.equal(token.assetDigest, vector.digest, `S${index + 1} codec digest`);
    assert.equal(token.name, vector.semantic[0]);
    assert.equal(token.description, vector.semantic[1]);
    assert.equal(token.content, vector.semantic[2]);
    assert.deepEqual(token.allowedTools, vector.semantic[3]);
    assert.equal(token.disableModelInvocation, vector.semantic[4]);
    assert.equal(token.fileCount, vector.rows.length);
    assert.equal(token.byteSize, vector.rows.reduce((sum, row) => sum + row.contentHex.length / 2, 0));
    token.files.forEach((file, ordinal) => {
      assert.equal(file.fileOrdinal, ordinal);
      assert.equal(hex(file.copyContent()), vector.rows[ordinal]!.contentHex);
    });
    const reopened = parseStoredSkillVersionV2({
      files: storedSkillFiles(vector.rows),
      expectedDigest: vector.digest,
      expectedFileCount: vector.rows.length,
      expectedByteSize: token.byteSize,
    });
    assert.equal(reopened.assetDigest, vector.digest);
    assert.equal(reopened.content, vector.semantic[2]);
    assert.equal(acceptCanonicalSkillVersionV2(token), token);
  });
});

test("Tool tokens expose the exact immutable null-prototype surface and fresh plain copies", () => {
  const token = canonicalToolManifestV2(toolInputs()[4]);
  assert.equal(Object.getPrototypeOf(token), null);
  assert.deepEqual(Object.keys(token), ["kind", "manifest", "manifestJson", "assetDigest", "fileCount", "byteSize", "copyManifestJsonBytes"]);
  assert.ok(Object.isFrozen(token));
  assert.equal(Object.getPrototypeOf(token.manifest), null);
  assert.equal(Object.getPrototypeOf(token.manifest.parameters), null);
  assert.equal(Object.getPrototypeOf(token.manifest.parameters.properties), null);
  assert.ok(Object.isFrozen(token.manifest));
  assert.ok(Object.isFrozen(token.manifest.parameters));
  assert.ok(Object.isFrozen(token.manifest.parameters.properties));
  assert.ok(Object.isFrozen(token.manifest.parameters.required));
  for (const property of Object.values(token.manifest.parameters.properties)) {
    assert.equal(Object.getPrototypeOf(property), null);
    assert.ok(Object.isFrozen(property));
    if (property.enum !== undefined) {
      assert.equal(Object.getPrototypeOf(property.enum), Array.prototype);
      assert.ok(Object.isFrozen(property.enum));
    }
  }
  assert.equal(Object.getPrototypeOf(token.manifest.run), null);
  assert.ok(Object.isFrozen(token.manifest.run));
  const selectedRun = "exec" in token.manifest.run
    ? token.manifest.run.exec
    : "read" in token.manifest.run
      ? token.manifest.run.read
      : token.manifest.run.write;
  assert.equal(Object.getPrototypeOf(selectedRun), null);
  assert.ok(Object.isFrozen(selectedRun));
  assert.ok(Object.isFrozen(token.copyManifestJsonBytes));
  assert.equal(Object.getPrototypeOf(token.copyManifestJsonBytes), Function.prototype);
  const left = token.copyManifestJsonBytes();
  const right = token.copyManifestJsonBytes();
  assert.notEqual(left, right);
  assert.notEqual(left.buffer, right.buffer);
  assert.equal(left.byteOffset, 0);
  assert.equal(left.byteLength, left.buffer.byteLength);
  left[0] = left[0]! ^ 0xff;
  assert.deepEqual(right, utf8(token.manifestJson));
});

test("Skill tokens expose exact immutable records, arrays, functions, and fresh exact buffers", () => {
  const token = canonicalSkillVersionV2(callerSkillFiles(SKILL_VECTORS[1].rows));
  assert.equal(Object.getPrototypeOf(token), null);
  assert.deepEqual(Object.keys(token), ["kind", "files", "assetDigest", "fileCount", "byteSize", "name", "description", "content", "allowedTools", "disableModelInvocation"]);
  assert.ok(Object.isFrozen(token));
  assert.equal(Object.getPrototypeOf(token.files), Array.prototype);
  assert.ok(Object.isFrozen(token.files));
  assert.equal(Object.getPrototypeOf(token.allowedTools), Array.prototype);
  assert.ok(Object.isFrozen(token.allowedTools));
  for (const file of token.files) {
    assert.equal(Object.getPrototypeOf(file), null);
    assert.deepEqual(Object.keys(file), ["fileOrdinal", "filePath", "fileMode", "byteSize", "copyContent"]);
    assert.ok(Object.isFrozen(file));
    assert.ok(Object.isFrozen(file.copyContent));
    assert.equal(Object.getPrototypeOf(file.copyContent), Function.prototype);
    const first = file.copyContent();
    const second = file.copyContent();
    assert.notEqual(first, second);
    assert.notEqual(first.buffer, second.buffer);
    assert.equal(first.byteOffset, 0);
    assert.equal(first.byteLength, first.buffer.byteLength);
  }
});

test("Tool exact containers reject proxies, accessors, symbols, aliases, and cycles without invoking traps", () => {
  let traps = 0;
  const proxy = new Proxy({}, { getPrototypeOf() { traps += 1; throw new Error("trap"); } });
  assertAssetError(() => canonicalToolManifestV2(proxy), "INVALID_TOOL_MANIFEST", "#");
  assert.equal(traps, 0);

  const accessor = { ...toolInputs()[0] } as Record<string, unknown>;
  let gets = 0;
  Object.defineProperty(accessor, "name", { enumerable: true, get() { gets += 1; return "readme"; } });
  assertAssetError(() => canonicalToolManifestV2(accessor), "INVALID_TOOL_MANIFEST", "#");
  assert.equal(gets, 0);

  const symbol = { ...toolInputs()[0], [Symbol("x")]: 1 };
  assertAssetError(() => canonicalToolManifestV2(symbol), "INVALID_TOOL_MANIFEST", "#");

  const shared = { type: "string" };
  const alias = {
    ...toolInputs()[0],
    parameters: { type: "object", properties: { a: shared, b: shared } },
  };
  assertAssetError(() => canonicalToolManifestV2(alias), "INVALID_TOOL_MANIFEST", "#/parameters/properties/b");

  const cycle = { ...toolInputs()[0] } as Record<string, unknown>;
  cycle.parameters = cycle;
  assertAssetError(() => canonicalToolManifestV2(cycle), "INVALID_TOOL_MANIFEST", "#/parameters");
});

test("Tool composite paths reject hostile containers and descriptors with exact paths", () => {
  const base = toolInputs()[1]!;
  if (!("exec" in base.run)) throw new Error("T2 must use exec");
  const baseExec = base.run.exec;
  const paths: ReadonlyArray<readonly [string, (value: unknown) => unknown]> = [
    ["#", (value) => value],
    ["#/parameters", (value) => ({ ...base, parameters: value })],
    ["#/parameters/properties", (value) => ({ ...base, parameters: { ...base.parameters, properties: value } })],
    ["#/parameters/properties/path", (value) => ({ ...base, parameters: { ...base.parameters, properties: { ...base.parameters.properties, path: value } } })],
    ["#/run", (value) => ({ ...base, run: value })],
    ["#/run/exec", (value) => ({ ...base, run: { exec: value } })],
    ["#/run/read", (value) => ({ ...base, run: { read: value } })],
    ["#/run/write", (value) => ({ ...base, run: { write: value } })],
  ];
  for (const [path, place] of paths) {
    let traps = 0;
    const proxy = new Proxy({}, { getPrototypeOf() { traps += 1; throw new Error("trap"); } });
    assertAssetError(() => canonicalToolManifestV2(place(proxy)), "INVALID_TOOL_MANIFEST", path);
    assert.equal(traps, 0, path);
    for (const hostile of [null, new Map(), new Date(0), new String("x"), () => undefined]) {
      assertAssetError(() => canonicalToolManifestV2(place(hostile)), "INVALID_TOOL_MANIFEST", path);
    }
    const custom = Object.create({ inherited: true }) as Record<string, unknown>;
    assertAssetError(() => canonicalToolManifestV2(place(custom)), "INVALID_TOOL_MANIFEST", path);
    const foreign = vm.runInNewContext("({})") as object;
    assertAssetError(() => canonicalToolManifestV2(place(foreign)), "INVALID_TOOL_MANIFEST", path);
  }

  const descriptorCases: ReadonlyArray<readonly [string, () => unknown]> = [
    ["#", () => ({ ...base })],
    ["#/parameters", () => ({ ...base.parameters })],
    ["#/parameters/properties", () => ({ ...base.parameters.properties })],
    ["#/parameters/properties/path", () => ({ type: "string", description: "File path" })],
    ["#/run", () => ({ exec: { ...baseExec } })],
    ["#/run/exec", () => ({ ...baseExec })],
    ["#/run/read", () => ({ path: "literal", maxLines: 1 })],
    ["#/run/write", () => ({ path: "literal", content: "content" })],
  ];
  for (const [path, make] of descriptorCases) {
    for (const descriptor of [
      { enumerable: true, get: () => { throw new Error("getter must not run"); } },
      { enumerable: false, value: "replacement" },
    ]) {
      const value = make() as Record<string, unknown>;
      const key = Object.keys(value)[0]!;
      Object.defineProperty(value, key, descriptor);
      const placed = path === "#" ? value : paths.find(([candidate]) => candidate === path)![1](value);
      assertAssetError(() => canonicalToolManifestV2(placed), "INVALID_TOOL_MANIFEST", path);
    }
    const withSymbol = make() as Record<PropertyKey, unknown>;
    Object.defineProperty(withSymbol, Symbol("x"), { enumerable: true, value: true });
    const placed = path === "#" ? withSymbol : paths.find(([candidate]) => candidate === path)![1](withSymbol);
    assertAssetError(() => canonicalToolManifestV2(placed), "INVALID_TOOL_MANIFEST", path);
  }
});

test("Tool composite paths close unknown, missing, alias, and cycle precedence", () => {
  const base = toolInputs()[1]!;
  if (!("exec" in base.run)) throw new Error("T2 must use exec");
  const baseExec = base.run.exec;
  const cases: ReadonlyArray<readonly [string, () => unknown, () => unknown]> = [
    ["#", () => ({ ...base, unexpected: true }), () => { const { name: _name, ...rest } = base; return rest; }],
    ["#/parameters", () => ({ ...base, parameters: { ...base.parameters, unexpected: true } }), () => ({ ...base, parameters: { properties: base.parameters.properties } })],
    ["#/parameters/properties/path", () => ({ ...base, parameters: { ...base.parameters, properties: { ...base.parameters.properties, path: { ...base.parameters.properties.path, unexpected: true } } } }), () => ({ ...base, parameters: { ...base.parameters, properties: { ...base.parameters.properties, path: {} } } })],
    ["#/run", () => ({ ...base, run: { ...base.run, unexpected: true } }), () => ({ ...base, run: {} })],
    ["#/run/exec", () => ({ ...base, run: { exec: { ...baseExec, unexpected: true } } }), () => ({ ...base, run: { exec: {} } })],
    ["#/run/read", () => ({ ...base, run: { read: { path: "x", unexpected: true } } }), () => ({ ...base, run: { read: {} } })],
    ["#/run/write", () => ({ ...base, run: { write: { path: "x", content: "", unexpected: true } } }), () => ({ ...base, run: { write: { path: "x" } } })],
  ];
  for (const [path, unknown, missing] of cases) {
    assertAssetError(() => canonicalToolManifestV2(unknown()), "INVALID_TOOL_MANIFEST", path);
    assertAssetError(() => canonicalToolManifestV2(missing()), "INVALID_TOOL_MANIFEST", path);
  }
  const shared = { path: "literal" };
  assertAssetError(
    () => canonicalToolManifestV2({ ...base, run: { read: shared }, parameters: shared } as never),
    "INVALID_TOOL_MANIFEST",
    "#/parameters",
  );
  const readCycle = { path: "literal" } as Record<string, unknown>;
  readCycle.self = readCycle;
  assertAssetError(
    () => canonicalToolManifestV2({ ...base, run: { read: readCycle } } as never),
    "INVALID_TOOL_MANIFEST",
    "#/run/read",
  );
});

test("every nested Tool composite rejects an ancestor alias at its own exact path", () => {
  const root = toolInputs()[0]! as unknown as Record<string, unknown>;
  const rootParameters = root.parameters as Record<string, unknown>;
  root.parameters = root;
  assertAssetError(() => canonicalToolManifestV2(root), "INVALID_TOOL_MANIFEST", "#/parameters");
  root.parameters = rootParameters;

  const parameters = { type: "object", properties: {} } as Record<string, unknown>;
  parameters.properties = parameters;
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: parameters as never })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties",
  );

  const property = { type: "string" as const };
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: { a: property, b: property } } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties/b",
  );

  const runRoot = toolInputs()[0]! as unknown as Record<string, unknown>;
  runRoot.run = runRoot;
  assertAssetError(() => canonicalToolManifestV2(runRoot), "INVALID_TOOL_MANIFEST", "#/run");
  for (const arm of ["exec", "read", "write"] as const) {
    const run = Object.create(null) as Record<string, unknown>;
    run[arm] = run;
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({ run: run as never })),
      "INVALID_TOOL_MANIFEST",
      `#/run/${arm}`,
    );
  }
});

test("inherited Tool property lookalikes never satisfy membership or placeholders", () => {
  let gets = 0;
  const original = Object.getOwnPropertyDescriptor(Object.prototype, "inherited");
  try {
    Object.defineProperty(Object.prototype, "inherited", {
      configurable: true,
      get: () => { gets += 1; return { type: "string" }; },
    });
    const properties = { own: { type: "string" as const } };
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({
        parameters: { type: "object", properties, required: ["inherited"] },
      })),
      "INVALID_TOOL_MANIFEST",
      "#/parameters/required/0",
    );
    assertAssetError(
      () => canonicalToolManifestV2(boundManifest({
        parameters: { type: "object", properties, required: ["own"] },
        run: { read: { path: "{{inherited}}" } },
      })),
      "INVALID_TOOL_MANIFEST",
      "#/run/read/path",
    );
    assert.equal(gets, 0);
  } finally {
    delete (Object.prototype as Record<string, unknown>).inherited;
    if (original !== undefined) Object.defineProperty(Object.prototype, "inherited", original);
  }
});

test("Tool overlapping delimiters and multi-fault phase precedence select one exact path", () => {
  const base = boundManifest({
    parameters: { type: "object", properties: { a: { type: "string" } }, required: ["a"] },
  });
  for (const value of ["{{{a}}}", "{{a}}}{{a}}", "}}{{a}}", "{{a}}{{{a}}}", "{{a}}}}"] ) {
    assertAssetError(
      () => canonicalToolManifestV2({ ...base, run: { read: { path: value } } }),
      "INVALID_TOOL_MANIFEST",
      "#/run/read/path",
    );
  }
  assertAssetError(
    () => canonicalToolManifestV2({ ...base, name: "BAD!", label: "", run: { read: { path: "{{missing}}" } } }),
    "INVALID_TOOL_MANIFEST",
    "#/name",
  );
  const properties = Object.create(null) as Record<string, unknown>;
  properties["?"] = { type: "string" };
  properties["!"] = { type: "string" };
  assertAssetError(
    () => canonicalToolManifestV2({ ...base, parameters: { type: "object", properties, required: ["missing"] } }),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties/!",
  );
});

test("Tool array paths reject sparse, accessor, side, symbol, subclass, proxy, and cross-realm arrays", () => {
  const base = toolInputs()[1]!;
  const arrayPaths: ReadonlyArray<readonly [string, readonly unknown[], (value: unknown) => unknown]> = [
    ["#/parameters/properties/mode/enum", ["fast"], (value) => ({
      ...base,
      parameters: { ...base.parameters, properties: { ...base.parameters.properties, mode: { type: "string", enum: value } } },
    })],
    ["#/parameters/required", ["mode"], (value) => ({ ...base, parameters: { ...base.parameters, required: value } })],
    ["#/run/exec/argv", ["x"], (value) => ({ ...base, run: { exec: { argv: value } } })],
  ];
  for (const [path, valid, place] of arrayPaths) {
    const sparse = new Array(valid.length + 1);
    sparse[0] = valid[0];
    const accessor = [...valid];
    Object.defineProperty(accessor, "0", { enumerable: true, get: () => { throw new Error("getter must not run"); } });
    const side = [...valid] as unknown[] & { extra?: boolean };
    side.extra = true;
    const symbol = [...valid] as unknown[] & Record<symbol, unknown>;
    symbol[Symbol("x")] = true;
    class Subclass extends Array<unknown> {}
    const subclass = new Subclass(...valid);
    let traps = 0;
    const proxy = new Proxy([...valid], { getPrototypeOf() { traps += 1; throw new Error("trap"); } });
    const foreign = vm.runInNewContext(`[${valid.map((value) => JSON.stringify(value)).join(",")}]`) as unknown[];
    for (const candidate of [sparse, accessor, side, symbol, subclass, proxy, foreign]) {
      assertAssetError(() => canonicalToolManifestV2(place(candidate)), "INVALID_TOOL_MANIFEST", path);
    }
    assert.equal(traps, 0, path);
    const mutable = [...valid];
    const mutableBase = path === "#/run/exec/argv"
      ? boundManifest({ run: { exec: { argv: mutable as string[] } } })
      : path === "#/parameters/required"
        ? boundManifest({ parameters: { type: "object", properties: { mode: { type: "string" } }, required: mutable as string[] } })
        : place(mutable);
    const token = canonicalToolManifestV2(mutableBase);
    mutable[0] = "mutated";
    assert.notEqual(token.manifestJson.includes("mutated"), true);
  }
});

test("Tool prototype-shaped properties survive all three exact dictionary construction forms", () => {
  const dictionaries: Record<string, unknown>[] = [];
  const defined: Record<string, unknown> = { constructor: { type: "string" } };
  Object.defineProperty(defined, "__proto__", { enumerable: true, value: { type: "string" } });
  dictionaries.push(defined);
  dictionaries.push(JSON.parse('{"constructor":{"type":"string"},"__proto__":{"type":"string"}}') as Record<string, unknown>);
  const nullPrototype = Object.create(null) as Record<string, unknown>;
  nullPrototype["constructor"] = { type: "string" };
  nullPrototype.__proto__ = { type: "string" };
  dictionaries.push(nullPrototype);
  for (const properties of dictionaries) {
    const token = canonicalToolManifestV2(boundManifest({
      parameters: { type: "object", properties: properties as never, required: ["constructor", "__proto__"] },
      run: { read: { path: "{{constructor}}/{{__proto__}}" } },
    }));
    assert.equal(Object.getPrototypeOf(token.manifest.parameters.properties), null);
    assert.deepEqual(Object.keys(token.manifest.parameters.properties), ["__proto__", "constructor"]);
  }
  const inherited = Object.create({ inherited: { type: "string" } }) as Record<string, unknown>;
  inherited.own = { type: "string" };
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({
      parameters: { type: "object", properties: inherited as never, required: ["inherited"] },
      run: { read: { path: "{{inherited}}" } },
    })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties",
  );
  let inheritedGets = 0;
  const inheritedProperty = Object.create(null) as Record<string, unknown>;
  Object.defineProperty(inheritedProperty, "inherited", {
    enumerable: false,
    get: () => { inheritedGets += 1; return { type: "string" }; },
  });
  inheritedProperty.own = { type: "string" };
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({
      parameters: { type: "object", properties: inheritedProperty as never, required: ["inherited"] },
      run: { read: { path: "{{inherited}}" } },
    })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties",
  );
  assert.equal(inheritedGets, 0);
  const symbolDictionary = { own: { type: "string" as const } } as Record<PropertyKey, unknown>;
  symbolDictionary[Symbol("x")] = { type: "string" };
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: symbolDictionary as never } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties",
  );
  const nonenumerableDictionary = { own: { type: "string" as const } } as Record<string, unknown>;
  Object.defineProperty(nonenumerableDictionary, "hidden", { enumerable: false, value: { type: "string" } });
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: nonenumerableDictionary as never } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties",
  );
});

test("Tool scalar, array, required, and placeholder domains select exact paths", () => {
  const negativeZero = toolInputs()[0] as RegistryToolManifestV2;
  const badNumber = {
    ...negativeZero,
    parameters: { type: "object", properties: { x: { type: "number", enum: [-0] } } },
  };
  assertAssetError(() => canonicalToolManifestV2(badNumber), "INVALID_TOOL_MANIFEST", "#/parameters/properties/x/enum/0");

  const unsafeInteger = {
    ...negativeZero,
    parameters: { type: "object", properties: { x: { type: "integer", enum: [9007199254740992] } } },
  };
  assertAssetError(() => canonicalToolManifestV2(unsafeInteger), "INVALID_TOOL_MANIFEST", "#/parameters/properties/x/enum/0");

  const duplicate = {
    ...negativeZero,
    parameters: { type: "object", properties: { x: { type: "number", enum: [1, 1.0] } } },
  };
  assertAssetError(() => canonicalToolManifestV2(duplicate), "INVALID_TOOL_MANIFEST", "#/parameters/properties/x/enum/1");

  const membershipBeforeDuplicate = {
    ...negativeZero,
    parameters: { type: "object", properties: { x: { type: "string" } }, required: ["missing", "missing"] },
  };
  assertAssetError(() => canonicalToolManifestV2(membershipBeforeDuplicate), "INVALID_TOOL_MANIFEST", "#/parameters/required/0");

  const overlap = {
    ...negativeZero,
    parameters: { type: "object", properties: { x: { type: "string" } }, required: ["x"] },
    run: { read: { path: "{{x}}}" } },
  };
  assertAssetError(() => canonicalToolManifestV2(overlap), "INVALID_TOOL_MANIFEST", "#/run/read/path");

  const optionalPlaceholder = {
    ...negativeZero,
    parameters: { type: "object", properties: { x: { type: "string" } } },
    run: { read: { path: "{{x}}" } },
  };
  assertAssetError(() => canonicalToolManifestV2(optionalPlaceholder), "INVALID_TOOL_MANIFEST", "#/run/read/path");

  for (const names of [["?", "!"], ["!", "?"]] as const) {
    const properties = Object.create(null) as Record<string, unknown>;
    properties[names[0]] = { type: "string" };
    properties[names[1]] = { type: "string" };
    assertAssetError(
      () => canonicalToolManifestV2({
        ...negativeZero,
        parameters: { type: "object", properties },
      }),
      "INVALID_TOOL_MANIFEST",
      "#/parameters/properties/!",
    );
  }
});

test("Tool aggregate escaped-byte preflight rejects at the causing semantic path", () => {
  const properties = Object.create(null) as Record<string, unknown>;
  for (let property = 0; property < 48; property += 1) {
    properties[`p${property.toString().padStart(2, "0")}`] = {
      type: "string",
      enum: Array.from({ length: 256 }, (_, item) => `v${item.toString().padStart(3, "0")}_${"x".repeat(88)}`),
    };
  }
  const huge = {
    name: "huge",
    label: "Huge",
    description: "Crosses the aggregate cap",
    parameters: { type: "object", properties },
    run: { read: { path: "literal" } },
  };
  assertAssetError(() => canonicalToolManifestV2(huge), "INVALID_TOOL_MANIFEST", /^#\/parameters\/properties\/p\d+\/enum\/\d+$/);
});

test("Tool preflight selects exact escaped-scalar and sorted-required source owners", () => {
  const escapedProperties = Object.create(null) as Record<string, unknown>;
  for (let property = 0; property < 48; property += 1) {
    escapedProperties[`p${property.toString().padStart(2, "0")}`] = {
      type: "string",
      enum: Array.from({ length: 256 }, (_, item) => `v${item.toString().padStart(3, "0")}_${"\u0001".repeat(18)}`),
    };
  }
  assertAssetError(
    () => canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: escapedProperties as never } })),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties/p35/enum/68",
  );

  const requiredProperties = Object.create(null) as Record<string, unknown>;
  for (let index = 0; index < 256; index += 1) {
    const name = `p${index.toString().padStart(3, "0")}${"x".repeat(60)}`;
    requiredProperties[name] = index === 0
      ? {
          type: "string",
          enum: Array.from(
            { length: 256 },
            (_, item) => `${item.toString().padStart(3, "0")}${"y".repeat(3_947)}`,
          ),
        }
      : { type: "string" };
  }
  const sourceRequired = Object.keys(requiredProperties).reverse();
  const requiredManifest = boundManifest({
    parameters: { type: "object", properties: requiredProperties as never, required: sourceRequired },
  });
  const requiredError = assertAssetError(
    () => canonicalToolManifestV2(requiredManifest),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/required/36",
  );
  assert.equal(sourceRequired[36], "p219xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx");
  assert.equal(requiredError.path, "#/parameters/required/36");
});

test("Tool preflight assigns exact member-prefix and composite-delimiter owners", () => {
  const enumValues = Array.from(
    { length: 256 },
    (_, index) => `${index.toString().padStart(3, "0")}${"x".repeat(4_089)}`,
  );
  const exactCap = canonicalToolManifestV2({
    name: "delimiter",
    label: "M",
    description: "d".repeat(99),
    parameters: { type: "object", properties: { p000: { type: "string", enum: enumValues } } },
    run: { read: { path: "x" } },
  });
  assert.equal(exactCap.byteSize, 1_048_576);
  assertAssetError(
    () => canonicalToolManifestV2({
      name: "delimiter",
      label: "M",
      description: "d".repeat(100),
      parameters: { type: "object", properties: { p000: { type: "string", enum: enumValues } } },
      run: { read: { path: "x" } },
    }),
    "INVALID_TOOL_MANIFEST",
    "#",
  );
  assertAssetError(
    () => canonicalToolManifestV2({
      name: "member",
      label: "M",
      description: "d".repeat(133),
      parameters: {
        type: "object",
        properties: { p000: { type: "string", enum: enumValues }, p001: { type: "string" } },
      },
      run: { read: { path: "x" } },
    }),
    "INVALID_TOOL_MANIFEST",
    "#/parameters/properties/p001",
  );
  const memberPrefixProbe = independentCanonicalToolJson({
    name: "member",
    label: "M",
    description: "d".repeat(133),
    parameters: {
      type: "object",
      properties: { p000: { type: "string", enum: enumValues }, p001: { type: "string" } },
    },
    run: { read: { path: "x" } },
  });
  assert.equal(utf8(memberPrefixProbe.slice(0, memberPrefixProbe.indexOf(',"p001"'))).byteLength, 1_048_576);
});

test("Tool over-cap preflight avoids final allocation, emission, decode, and hashing", async () => {
  const hookKey = `__registryAssetHooks${Date.now()}`;
  const hooks = { encodes: 0, allocations: 0, emissions: 0, decodes: 0, digests: 0 };
  (globalThis as Record<string, unknown>)[hookKey] = hooks;
  const codec = await instrumentedCodec((source) => {
    let rewritten = replaceExactlyOnce(
      source,
      "function encodeUtf8(value: string): Uint8Array {",
      `function encodeUtf8(value: string): Uint8Array {\n  globalThis[${JSON.stringify(hookKey)}].encodes += 1;`,
    );
    rewritten = replaceExactlyOnce(
      rewritten,
      "const bytes = new UINT8_ARRAY_CONSTRUCTOR(count.total);",
      `globalThis[${JSON.stringify(hookKey)}].allocations += 1;\n  const bytes = new UINT8_ARRAY_CONSTRUCTOR(count.total);`,
    );
    rewritten = replaceExactlyOnce(
      rewritten,
      "const emitter = new EmittingToolJsonSink(bytes);",
      `globalThis[${JSON.stringify(hookKey)}].emissions += 1;\n  const emitter = new EmittingToolJsonSink(bytes);`,
    );
    rewritten = replaceExactlyOnce(
      rewritten,
      "const text = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;",
      `globalThis[${JSON.stringify(hookKey)}].decodes += 1;\n  const text = REFLECT_APPLY(TEXT_DECODER_DECODE, TEXT_DECODER, [bytes]) as string;`,
    );
    rewritten = replaceExactlyOnce(
      rewritten,
      "function toolDigest(bytes: Uint8Array): string {",
      `function toolDigest(bytes: Uint8Array): string {\n  globalThis[${JSON.stringify(hookKey)}].digests += 1;`,
    );
    return rewritten;
  });
  const properties = Object.create(null) as Record<string, unknown>;
  for (let property = 0; property < 48; property += 1) {
    properties[`p${property.toString().padStart(2, "0")}`] = {
      type: "string",
      enum: Array.from({ length: 256 }, (_, item) => `v${item.toString().padStart(3, "0")}_${"\u0001".repeat(18)}`),
    };
  }
  try {
    toolInputs().forEach((input, index) => {
      const token = codec.canonicalToolManifestV2(input as never) as unknown as {
        readonly manifestJson: string;
        readonly assetDigest: string;
      };
      assert.equal(token.manifestJson, TOOL_VECTORS[index]!.json);
      assert.equal(token.assetDigest, TOOL_VECTORS[index]!.digest);
    });
    assert.equal(hooks.encodes, 0);
    assert.deepEqual(
      { allocations: hooks.allocations, emissions: hooks.emissions, decodes: hooks.decodes, digests: hooks.digests },
      { allocations: 5, emissions: 5, decodes: 5, digests: 5 },
    );
    const storedT1 = codec.parseStoredToolManifestV2({
      manifestJsonBytes: utf8(TOOL_VECTORS[0].json),
      expectedDigest: TOOL_VECTORS[0].digest,
      expectedByteSize: TOOL_VECTORS[0].jsonLength,
    } as never) as unknown as { readonly assetDigest: string };
    assert.equal(storedT1.assetDigest, TOOL_VECTORS[0].digest);
    assert.equal(hooks.encodes > 0, true, "stored exact re-encode must prove the encode hook is live");
    hooks.encodes = 0;
    hooks.allocations = 0;
    hooks.emissions = 0;
    hooks.decodes = 0;
    hooks.digests = 0;
    let error: unknown;
    try {
      codec.canonicalToolManifestV2(boundManifest({ parameters: { type: "object", properties: properties as never } }) as never);
    } catch (caught) {
      error = caught;
    }
    assert.equal((error as { code?: string }).code, "INVALID_TOOL_MANIFEST");
    assert.equal((error as { path?: string }).path, "#/parameters/properties/p35/enum/68");
    assert.deepEqual(hooks, { encodes: 0, allocations: 0, emissions: 0, decodes: 0, digests: 0 });
  } finally {
    delete (globalThis as Record<string, unknown>)[hookKey];
  }
});

test("Tool number spelling uses one bounded scratch per number per writer pass and none for early rejection", async () => {
  const hookKey = `__registryNumberHooks${Date.now()}`;
  const calls: Array<{ readonly text: string; readonly depth: number }> = [];
  (globalThis as Record<string, unknown>)[hookKey] = { calls, depth: 0 };
  const codec = await instrumentedCodec((source) => replaceExactlyOnce(
    source,
    "function numberJson(value: number): string {\n  const output = JSON_STRINGIFY(value);",
    `function numberJson(value: number): string {\n  const hook = globalThis[${JSON.stringify(hookKey)}];\n  hook.depth += 1;\n  const output = JSON_STRINGIFY(value);\n  hook.calls.push({ text: output, depth: hook.depth });\n  hook.depth -= 1;`,
  ));
  try {
    const numericInput = boundManifest({
      parameters: { type: "object", properties: { n: { type: "number", enum: [5e-324, 1e-7, 1e-6, 1e20, 1e21] } } },
    });
    const instrumented = codec.canonicalToolManifestV2(numericInput as never) as unknown as { readonly assetDigest: string };
    assert.equal(instrumented.assetDigest, canonicalToolManifestV2(numericInput).assetDigest);
    assert.equal(calls.length, 10);
    assert.deepEqual(calls.slice(0, 5).map(({ text }) => text), ["5e-324", "1e-7", "0.000001", "100000000000000000000", "1e+21"]);
    assert.deepEqual(calls.slice(5).map(({ text }) => text), calls.slice(0, 5).map(({ text }) => text));
    assert.equal(calls.every(({ text, depth }) => depth === 1 && utf8(text).byteLength >= 1 && utf8(text).byteLength <= 32), true);
    const source = await readFile(new URL("./registry-agent-assets-v2.ts", import.meta.url), "utf8");
    const numberStart = source.indexOf("function numberJson(");
    const numberEnd = source.indexOf("\n}\n\ninterface ToolJsonSink", numberStart);
    const writerStart = source.indexOf("class CountingToolJsonSink");
    const writerEnd = source.indexOf("\ninterface InternalToolRecord", writerStart);
    assert.ok(numberStart >= 0 && numberEnd > numberStart && writerStart >= 0 && writerEnd > writerStart);
    assert.doesNotMatch(source.slice(numberStart, numberEnd), /push|Map|Set|Array|chunk|spellings/);
    assert.doesNotMatch(source.slice(writerStart, writerEnd), /chunks|spellings/);
    calls.length = 0;
    for (const values of [[1, 1], [-0]] as const) {
      let error: unknown;
      try {
        codec.canonicalToolManifestV2(boundManifest({
          parameters: { type: "object", properties: { n: { type: "number", enum: values } } },
        }) as never);
      } catch (caught) {
        error = caught;
      }
      assert.equal((error as { code?: string }).code, "INVALID_TOOL_MANIFEST");
      assert.equal(calls.length, 0);
    }
  } finally {
    delete (globalThis as Record<string, unknown>)[hookKey];
  }
});

test("Tool independent event count matches canonical bytes across every scalar encoding class", () => {
  const manifest: RegistryToolManifestV2 = {
    name: "event_count",
    label: "A\b\t\n\f\r\u0001\"\\/é中😀",
    description: "ASCII and Unicode",
    parameters: {
      type: "object",
      properties: {
        a: { type: "number", enum: [5e-324, 1e-7, 1e-6, 1e20, 1e21] },
        b: { type: "string", enum: ["\b\t\n\f\r\u0001\"\\/é中😀"] },
      },
      required: ["b", "a"],
    },
    run: { exec: { argv: ["x", "{{a}}", "{{b}}"], timeout: 0xffff_ffff } },
  };
  const independent = independentCanonicalToolJson(manifest);
  const token = canonicalToolManifestV2(manifest);
  assert.equal(token.manifestJson, independent);
  assert.equal(token.byteSize, utf8(independent).byteLength);
  assert.equal(token.assetDigest, digest(independentToolMessage(independent)));
  const mutated = { ...manifest, description: `${manifest.description}!` };
  const mutatedIndependent = independentCanonicalToolJson(mutated);
  assert.equal(utf8(mutatedIndependent).byteLength, token.byteSize + 1);
  assert.notEqual(canonicalToolManifestV2(mutated).assetDigest, token.assetDigest);

  const capBase: RegistryToolManifestV2 = { ...manifest, run: { write: { path: "x", content: "" } } };
  const capBaseJson = independentCanonicalToolJson(capBase);
  const padding = 1_048_576 - utf8(capBaseJson).byteLength;
  assert.equal(padding > 0 && padding < 1_048_576, true);
  const exactCap: RegistryToolManifestV2 = {
    ...capBase,
    run: { write: { path: "x", content: "x".repeat(padding) } },
  };
  const exactCapJson = independentCanonicalToolJson(exactCap);
  assert.equal(utf8(exactCapJson).byteLength, 1_048_576);
  const exactCapToken = canonicalToolManifestV2(exactCap);
  assert.equal(exactCapToken.manifestJson, exactCapJson);
  assert.equal(exactCapToken.byteSize, 1_048_576);
  assert.equal(exactCapToken.assetDigest, digest(independentToolMessage(exactCapJson)));
  const oneByteOver: RegistryToolManifestV2 = {
    ...capBase,
    run: { write: { path: "x", content: "x".repeat(padding + 1) } },
  };
  assert.equal(utf8(independentCanonicalToolJson(oneByteOver)).byteLength, 1_048_577);
  assertAssetError(() => canonicalToolManifestV2(oneByteOver), "INVALID_TOOL_MANIFEST", "#");
});

test("Tool stored parser accepts bounded Buffer slices and closes scalar, bytes, canonicality, and digest paths", () => {
  const token = canonicalToolManifestV2(toolInputs()[1]);
  const storage = Buffer.alloc(token.byteSize + 32, 0xa5);
  storage.set(token.copyManifestJsonBytes(), 13);
  const slice = storage.subarray(13, 13 + token.byteSize);
  assert.equal(parseStoredToolManifestV2({ manifestJsonBytes: slice, expectedDigest: token.assetDigest, expectedByteSize: token.byteSize }).assetDigest, token.assetDigest);
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: slice, expectedDigest: token.assetDigest.toUpperCase(), expectedByteSize: -0 }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: slice, expectedDigest: token.assetDigest, expectedByteSize: token.byteSize - 1 }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
  const spaced = utf8(` ${token.manifestJson}`);
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: spaced, expectedDigest: token.assetDigest, expectedByteSize: spaced.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
  const malformedUtf8 = new Uint8Array([0xff]);
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: malformedUtf8, expectedDigest: "0".repeat(64), expectedByteSize: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: slice, expectedDigest: "0".repeat(64), expectedByteSize: token.byteSize }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
  class ForeignBacking extends ArrayBuffer {}
  const subclassView = new Uint8Array(new ForeignBacking(token.byteSize));
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: subclassView, expectedDigest: token.assetDigest, expectedByteSize: token.byteSize }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
});

test("Tool stored byte views close every accepted and rejected backing form without retaining input", () => {
  const token = canonicalToolManifestV2(toolInputs()[0]);
  const expected = token.copyManifestJsonBytes();
  const views: Uint8Array[] = [new Uint8Array(expected), Buffer.from(expected)];
  const backing = new ArrayBuffer(expected.byteLength + 17);
  const subview = new Uint8Array(backing, 9, expected.byteLength);
  subview.set(expected);
  views.push(subview);
  const pooled = Buffer.allocUnsafe(expected.byteLength + 31);
  pooled.set(expected, 11);
  views.push(pooled.subarray(11, 11 + expected.byteLength));
  assert.equal(Object.getPrototypeOf(views[0]!), Uint8Array.prototype);
  assert.equal(views[0]!.byteOffset, 0);
  assert.equal(views[0]!.byteLength, views[0]!.buffer.byteLength);
  assert.equal(Buffer.isBuffer(views[1]), true);
  assert.equal(views[1]!.buffer.byteLength > views[1]!.byteLength, true, "Buffer.from must exercise the pool");
  assert.equal(views[2]!.byteOffset, 9);
  assert.equal(views[2]!.buffer, backing);
  assert.equal(Buffer.isBuffer(views[3]), true);
  assert.equal(views[3]!.byteOffset, pooled.byteOffset + 11);
  for (const view of views) {
    const reopened = parseStoredToolManifestV2({
      manifestJsonBytes: view,
      expectedDigest: token.assetDigest,
      expectedByteSize: expected.byteLength,
    });
    view[0] = view[0]! ^ 0xff;
    assert.deepEqual(reopened.copyManifestJsonBytes(), expected);
    const left = reopened.copyManifestJsonBytes();
    const right = reopened.copyManifestJsonBytes();
    assert.notEqual(left, right);
    assert.equal(left.byteOffset, 0);
    assert.equal(left.byteLength, left.buffer.byteLength);
  }

  class ViewSubclass extends Uint8Array {}
  const detached = new Uint8Array(expected);
  structuredClone(detached, { transfer: [detached.buffer] });
  const spoofedLength = new Uint8Array(expected);
  Object.defineProperty(spoofedLength, "byteLength", { configurable: true, value: expected.byteLength });
  const spoofedBuffer = new Uint8Array(expected);
  Object.defineProperty(spoofedBuffer, "buffer", { configurable: true, value: spoofedBuffer.buffer });
  const spoofedResizable = new Uint8Array(expected);
  Object.defineProperty(spoofedResizable, "resizable", { configurable: true, value: false });
  const spoofedOffset = new Uint8Array(expected);
  Object.defineProperty(spoofedOffset, "byteOffset", { configurable: true, value: 0 });
  const invalidViews: unknown[] = [
    new Uint8Array(),
    new Proxy(new Uint8Array(expected), {}),
    new ViewSubclass(expected),
    detached,
    new DataView(new ArrayBuffer(expected.byteLength)),
    new Uint8ClampedArray(expected),
    spoofedLength,
    spoofedBuffer,
    spoofedResizable,
    spoofedOffset,
    new Uint8Array(1_048_577),
  ];
  if (typeof SharedArrayBuffer === "function") invalidViews.push(new Uint8Array(new SharedArrayBuffer(expected.byteLength)));
  const ResizableArrayBuffer = ArrayBuffer as unknown as new (
    length: number,
    options: { readonly maxByteLength: number },
  ) => ArrayBuffer & { readonly resizable?: boolean };
  const resizable = new ResizableArrayBuffer(expected.byteLength, { maxByteLength: expected.byteLength + 1 });
  if (resizable.resizable === true) invalidViews.push(new Uint8Array(resizable));
  else assert.equal(resizable.resizable, false, "runtime exposes no constructible resizable ArrayBuffer");
  for (const view of invalidViews) {
    assertAssetError(
      () => parseStoredToolManifestV2({
        manifestJsonBytes: view as Uint8Array,
        expectedDigest: token.assetDigest,
        expectedByteSize: Math.min(expected.byteLength, 1_048_576),
      }),
      "CORRUPT_STORED_ASSET",
      "#/manifestJsonBytes",
    );
  }
});

test("Tool stored canonicality rejects every alternate JSON spelling at the raw-byte path", () => {
  const semantic: RegistryToolManifestV2 = {
    name: "spellings",
    label: "Slash / \u2028\u2029",
    description: "Controls \n and \u000b",
    parameters: {
      type: "object",
      properties: {
        n: { type: "number", enum: [1] },
        s: { type: "string", enum: ["/", "\u2028", "\u2029", "\n", "\u000b"] },
      },
      required: ["n", "s"],
    },
    run: { read: { path: "literal" } },
  };
  const canonical = canonicalToolManifestV2(semantic);
  const json = canonical.manifestJson;
  const alternates = [
    ` ${json}`,
    `${json}\n`,
    json.replace('{"name":"spellings"', '{"name":"spellings","name":"spellings"'),
    json.replace(
      `{"name":"spellings","label":${JSON.stringify(semantic.label)}`,
      `{"label":${JSON.stringify(semantic.label)},"name":"spellings"`,
    ),
    json.replace('"enum":[1]', '"enum":[1.0]'),
    json.replace('"enum":[1]', '"enum":[1E+0]'),
    json.replace('"enum":[1]', '"enum":[1e0]'),
    json.replace('"enum":["/"', '"enum":["\\/"'),
    json.replace("\u2028", "\\u2028"),
    json.replace("\u2029", "\\u2029"),
    json.replace("\\n", "\\u000a"),
    json.replace("\\u000b", "\\u000B"),
  ];
  assert.equal(alternates.every((value) => value !== json), true);
  for (const alternate of alternates) {
    assertAssetError(
      () => parseStoredToolManifestV2(storedToolText(alternate)),
      "CORRUPT_STORED_ASSET",
      "#/manifestJsonBytes",
    );
  }
  for (const [malformed, path] of [
    ["", "#/expectedByteSize"],
    ["{", "#/manifestJsonBytes"],
    ["[]", "#"],
    [`\ufeff${json}`, "#/manifestJsonBytes"],
  ] as const) {
    const bytes = utf8(malformed);
    assertAssetError(
      () => parseStoredToolManifestV2({ manifestJsonBytes: bytes, expectedDigest: "0".repeat(64), expectedByteSize: bytes.byteLength }),
      "CORRUPT_STORED_ASSET",
      path,
    );
  }
});

test("Tool stored stage precedence and complete path catalog are exact", () => {
  const token = canonicalToolManifestV2(toolInputs()[0]);
  const valid = {
    manifestJsonBytes: token.copyManifestJsonBytes(),
    expectedDigest: token.assetDigest,
    expectedByteSize: token.byteSize,
  };
  const outerUnknown = { ...valid, unexpected: true };
  assertAssetError(() => parseStoredToolManifestV2(outerUnknown as never), "CORRUPT_STORED_ASSET", "#");
  const outerMissing = { manifestJsonBytes: valid.manifestJsonBytes, expectedDigest: valid.expectedDigest };
  assertAssetError(() => parseStoredToolManifestV2(outerMissing as never), "CORRUPT_STORED_ASSET", "#");
  const outerAccessor = { ...valid } as Record<string, unknown>;
  let gets = 0;
  Object.defineProperty(outerAccessor, "expectedDigest", { enumerable: true, get: () => { gets += 1; return valid.expectedDigest; } });
  assertAssetError(() => parseStoredToolManifestV2(outerAccessor as never), "CORRUPT_STORED_ASSET", "#");
  assert.equal(gets, 0);
  for (const expectedDigest of [valid.expectedDigest.toUpperCase(), "0".repeat(63), 1]) {
    assertAssetError(
      () => parseStoredToolManifestV2({ ...valid, expectedDigest: expectedDigest as string, expectedByteSize: -0 }),
      "CORRUPT_STORED_ASSET",
      "#/expectedDigest",
    );
  }
  for (const expectedByteSize of [-0, 0, 1.5, 1_048_577]) {
    assertAssetError(
      () => parseStoredToolManifestV2({ ...valid, expectedByteSize }),
      "CORRUPT_STORED_ASSET",
      "#/expectedByteSize",
    );
  }
  assertAssetError(
    () => parseStoredToolManifestV2({ ...valid, manifestJsonBytes: null as never }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
  for (const bytes of [new Uint8Array([0xff]), utf8("{"), utf8(`\ufeff${token.manifestJson}`)]) {
    assertAssetError(
      () => parseStoredToolManifestV2({ ...valid, manifestJsonBytes: bytes, expectedByteSize: bytes.byteLength }),
      "CORRUPT_STORED_ASSET",
      "#/manifestJsonBytes",
    );
  }
  const invalidRoot = token.manifestJson.replace('"name":"readme"', '"name":"BAD!"');
  assertAssetError(() => parseStoredToolManifestV2(storedToolText(invalidRoot)), "CORRUPT_STORED_ASSET", "#/name");
  const invalidNested = token.manifestJson.replace('"path":"README.md"', '"path":""');
  assertAssetError(() => parseStoredToolManifestV2(storedToolText(invalidNested)), "CORRUPT_STORED_ASSET", "#/run/read/path");
  assertAssetError(
    () => parseStoredToolManifestV2({ ...valid, expectedDigest: "0".repeat(64) }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
});

test("Tool stored multi-faults freeze every stage boundary before digest comparison", () => {
  const token = canonicalToolManifestV2(toolInputs()[0]);
  const valid = {
    manifestJsonBytes: token.copyManifestJsonBytes(),
    expectedDigest: token.assetDigest,
    expectedByteSize: token.byteSize,
  };
  assertAssetError(
    () => parseStoredToolManifestV2({ ...valid, unexpected: true, expectedDigest: "BAD", expectedByteSize: -0 } as never),
    "CORRUPT_STORED_ASSET",
    "#",
  );
  assertAssetError(
    () => parseStoredToolManifestV2({ ...valid, expectedDigest: "BAD", expectedByteSize: -0 }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
  assertAssetError(
    () => parseStoredToolManifestV2({ ...valid, expectedByteSize: -0 }),
    "CORRUPT_STORED_ASSET",
    "#/expectedByteSize",
  );
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: null as never, expectedDigest: "0".repeat(64), expectedByteSize: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
  const syntax = utf8("{");
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: syntax, expectedDigest: "0".repeat(64), expectedByteSize: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
  const semantic = utf8(token.manifestJson.replace('"name":"readme"', '"name":"BAD!"'));
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: semantic, expectedDigest: "0".repeat(64), expectedByteSize: semantic.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/name",
  );
  const noncanonical = utf8(` ${token.manifestJson}`);
  assertAssetError(
    () => parseStoredToolManifestV2({ manifestJsonBytes: noncanonical, expectedDigest: "0".repeat(64), expectedByteSize: noncanonical.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/manifestJsonBytes",
  );
});

test("Tool stored noncanonical number expansion and required reorder preserve exact preflight owners", () => {
  const expansionProperties = Object.create(null) as Record<string, unknown>;
  expansionProperties.a = {
    type: "string",
    enum: Array.from({ length: 242 }, (_, index) => `${index.toString().padStart(3, "0")}-${"x".repeat(4_092)}`),
  };
  const shortNumbers = Array.from({ length: 9 }, (_, index) => (index + 1) * 1e20);
  for (let property = 0; property < 255; property += 1) {
    expansionProperties[`b${property.toString().padStart(3, "0")}`] = { type: "number", enum: shortNumbers };
  }
  const expansionManifest = boundManifest({ parameters: { type: "object", properties: expansionProperties as never } });
  let expansionRaw = JSON.stringify(expansionManifest);
  expansionRaw = expansionRaw.replaceAll(JSON.stringify(shortNumbers), `[${shortNumbers.map((_, index) => `${index + 1}e20`).join(",")}]`);
  assert.equal(utf8(expansionRaw).byteLength < 1_048_576, true);
  const expansionCanonical = JSON.stringify(expansionManifest);
  const crossingMarker = '"b243":{"type":"number","enum":[';
  const crossingStart = expansionCanonical.indexOf(crossingMarker) + crossingMarker.length;
  const beforeFourth = `${expansionCanonical.slice(0, crossingStart)}${JSON.stringify(shortNumbers.slice(0, 3)).slice(1, -1)},`;
  assert.equal(utf8(beforeFourth).byteLength, 1_048_568);
  assert.equal(utf8(`${beforeFourth}${JSON.stringify(shortNumbers[3])}`).byteLength, 1_048_589);
  assertAssetError(
    () => parseStoredToolManifestV2(storedToolText(expansionRaw)),
    "CORRUPT_STORED_ASSET",
    "#/parameters/properties/b243/enum/3",
  );

  const requiredProperties = Object.create(null) as Record<string, unknown>;
  const requiredNumbers = Array.from({ length: 256 }, (_, index) => (index + 1) * 1e20);
  for (let index = 0; index < 256; index += 1) {
    const name = `p${index.toString().padStart(3, "0")}${"x".repeat(60)}`;
    requiredProperties[name] = index === 0
      ? { type: "string", enum: Array.from({ length: 256 }, (_, item) => `${item.toString().padStart(3, "0")}${"y".repeat(3_929)}`) }
      : index === 1
        ? { type: "number", enum: requiredNumbers }
        : { type: "string" };
  }
  const sourceRequired = Object.keys(requiredProperties).reverse();
  const requiredManifest = boundManifest({
    parameters: { type: "object", properties: requiredProperties as never, required: sourceRequired },
  });
  const canonicalRaw = JSON.stringify(requiredManifest);
  const requiredRaw = canonicalRaw.replace(
    JSON.stringify(requiredNumbers),
    `[${requiredNumbers.map((_, index) => `${index + 1}e20`).join(",")}]`,
  );
  assert.equal(utf8(requiredRaw).byteLength, 1_048_128);
  assert.equal(sourceRequired[1], "p254xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx");
  assertAssetError(
    () => parseStoredToolManifestV2(storedToolText(requiredRaw)),
    "CORRUPT_STORED_ASSET",
    "#/parameters/required/1",
  );
});

test("Skill exact input, byte views, paths, topology, and root controls reject deterministically", () => {
  let traps = 0;
  const proxy = new Proxy([], { getPrototypeOf() { traps += 1; throw new Error("trap"); } });
  assertAssetError(() => canonicalSkillVersionV2(proxy), "INVALID_SKILL_VERSION", "#");
  assert.equal(traps, 0);

  const row = { path: "SKILL.md", mode: 292, content: utf8("---\nname: x\ndescription: X\n---\n") };
  let gets = 0;
  Object.defineProperty(row, "path", { enumerable: true, get() { gets += 1; return "SKILL.md"; } });
  assertAssetError(() => canonicalSkillVersionV2([row] as never), "INVALID_SKILL_VERSION", "#/0");
  assert.equal(gets, 0);

  const detached = new Uint8Array([1]);
  structuredClone(detached, { transfer: [detached.buffer] });
  assertAssetError(
    () => canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: detached }]),
    "INVALID_SKILL_VERSION",
    "#/0/content",
  );
  const detachedEmpty = new Uint8Array();
  structuredClone(detachedEmpty, { transfer: [detachedEmpty.buffer] });
  const withDetachedEmpty = callerSkillFiles(SKILL_VECTORS[0].rows);
  withDetachedEmpty.push({ path: "empty.bin", mode: 292, content: detachedEmpty });
  assertAssetError(() => canonicalSkillVersionV2(withDetachedEmpty), "INVALID_SKILL_VERSION", "#/1/content");
  const foreignBackingView = vm.runInNewContext("new Uint8Array(new ArrayBuffer(1))") as Uint8Array;
  const withForeignBacking = callerSkillFiles(SKILL_VECTORS[0].rows);
  Object.setPrototypeOf(foreignBackingView, Uint8Array.prototype);
  withForeignBacking.push({ path: "foreign.bin", mode: 292, content: foreignBackingView });
  assertAssetError(() => canonicalSkillVersionV2(withForeignBacking), "INVALID_SKILL_VERSION", "#/1/content");
  if (typeof SharedArrayBuffer === "function") {
    const shared = callerSkillFiles(SKILL_VECTORS[0].rows);
    shared.push({ path: "shared.bin", mode: 292, content: new Uint8Array(new SharedArrayBuffer(1)) });
    assertAssetError(() => canonicalSkillVersionV2(shared), "INVALID_SKILL_VERSION", "#/1/content");
  }

  const nfd = callerSkillFiles(SKILL_VECTORS[0].rows);
  nfd.push({ path: "cafe\u0301.txt", mode: 292, content: new Uint8Array() });
  assertAssetError(() => canonicalSkillVersionV2(nfd), "INVALID_SKILL_VERSION", "#/1/path");

  const duplicate = callerSkillFiles(SKILL_VECTORS[0].rows);
  duplicate.push({ ...duplicate[0]! });
  assertAssetError(() => canonicalSkillVersionV2(duplicate), "INVALID_SKILL_VERSION", "#/1/path");

  const collision = callerSkillFiles(SKILL_VECTORS[0].rows);
  collision.push({ path: "bin", mode: 292, content: new Uint8Array() });
  collision.push({ path: "bin/run", mode: 365, content: new Uint8Array() });
  assertAssetError(() => canonicalSkillVersionV2(collision), "INVALID_SKILL_VERSION", "#/2/path");

  const ignored = callerSkillFiles(SKILL_VECTORS[0].rows);
  ignored.push({ path: ".gitignore", mode: 292, content: new Uint8Array() });
  assertAssetError(() => canonicalSkillVersionV2(ignored), "INVALID_SKILL_VERSION", "#");
});

test("Skill caller arrays and rows reject every hostile container and descriptor without executing code", () => {
  const valid = [skillRoot(skillDocument("shape", "Shape"))];
  class ArraySubclass extends Array<RegistrySkillFileV2Input> {}
  const sparse = new Array(1);
  const side = [...valid] as RegistrySkillFileV2Input[] & { extra?: boolean };
  side.extra = true;
  const symbol = [...valid] as RegistrySkillFileV2Input[] & Record<symbol, unknown>;
  symbol[Symbol("x")] = true;
  const accessorArray = [...valid];
  let gets = 0;
  Object.defineProperty(accessorArray, "0", { enumerable: true, get: () => { gets += 1; return valid[0]; } });
  const foreign = vm.runInNewContext("[]") as unknown[];
  for (const candidate of [sparse, side, symbol, accessorArray, new ArraySubclass(...valid), foreign]) {
    assertAssetError(() => canonicalSkillVersionV2(candidate as never), "INVALID_SKILL_VERSION", "#");
  }
  assert.equal(gets, 0);

  let rowProxyTraps = 0;
  const rowProxy = new Proxy(valid[0]!, {
    getPrototypeOf: () => { rowProxyTraps += 1; throw new Error("row proxy trap"); },
    ownKeys: () => { rowProxyTraps += 1; throw new Error("row proxy trap"); },
    getOwnPropertyDescriptor: () => { rowProxyTraps += 1; throw new Error("row proxy trap"); },
  });
  assertAssetError(() => canonicalSkillVersionV2([rowProxy]), "INVALID_SKILL_VERSION", "#/0");
  assert.equal(rowProxyTraps, 0);

  const hostileRows: unknown[] = [null, [], new Map(), new Date(), new String("x"), () => undefined, Object.create({ path: "SKILL.md" }), vm.runInNewContext("({})")];
  for (const row of hostileRows) {
    assertAssetError(() => canonicalSkillVersionV2([row] as never), "INVALID_SKILL_VERSION", "#/0");
  }
  for (const mutate of [
    (row: Record<PropertyKey, unknown>) => { row.extra = true; },
    (row: Record<PropertyKey, unknown>) => { delete row.mode; },
    (row: Record<PropertyKey, unknown>) => { row[Symbol("x")] = true; },
    (row: Record<PropertyKey, unknown>) => { Object.defineProperty(row, "path", { enumerable: false, value: "SKILL.md" }); },
    (row: Record<PropertyKey, unknown>) => { Object.defineProperty(row, "path", { enumerable: true, get: () => { gets += 1; return "SKILL.md"; } }); },
  ]) {
    const row = { ...valid[0] } as Record<PropertyKey, unknown>;
    mutate(row);
    assertAssetError(() => canonicalSkillVersionV2([row] as never), "INVALID_SKILL_VERSION", "#/0");
  }
  assert.equal(gets, 0);
  const aliasRow = valid[0]!;
  assertAssetError(() => canonicalSkillVersionV2([aliasRow, aliasRow]), "INVALID_SKILL_VERSION", "#/1/path");
});

test("Skill caller file-count, file-byte, aggregate-byte, and bound-before-copy endpoints are exact", () => {
  assertAssetError(() => canonicalSkillVersionV2([]), "INVALID_SKILL_VERSION", "#");
  assertAssetError(
    () => canonicalSkillVersionV2([skillRoot("")]),
    "INVALID_SKILL_VERSION",
    "#",
  );
  assertAssetError(
    () => canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: utf8("x") }]),
    "INVALID_SKILL_VERSION",
    "#/0/content",
  );
  const tooMany = [skillRoot(skillDocument())];
  for (let index = 1; index < 1_025; index += 1) {
    tooMany.push({ path: `f${index.toString().padStart(4, "0")}`, mode: 292, content: new Uint8Array() });
  }
  assertAssetError(() => canonicalSkillVersionV2(tooMany), "INVALID_SKILL_VERSION", "#");

  const maxExtra = new Uint8Array(1_048_576);
  const maxFile = canonicalSkillVersionV2([
    skillRoot(skillDocument()),
    { path: "max.bin", mode: 292, content: maxExtra },
  ]);
  assert.equal(maxFile.files.find((file) => file.filePath === "max.bin")!.byteSize, 1_048_576);
  assertAssetError(
    () => canonicalSkillVersionV2([
      skillRoot(skillDocument()),
      { path: "too-large.bin", mode: 292, content: new Uint8Array(1_048_577) },
      { path: "later.bin", mode: 292, content: new Uint8Array() },
    ]),
    "INVALID_SKILL_VERSION",
    "#/1/content",
  );

  const rootPrefix = utf8(skillDocument("aggregate", "Aggregate bound"));
  const rootContent = new Uint8Array(1_048_576);
  rootContent.set(rootPrefix);
  rootContent.fill(0x20, rootPrefix.byteLength);
  const exactAggregate: RegistrySkillFileV2Input[] = [{ path: "SKILL.md", mode: 292, content: rootContent }];
  for (let index = 1; index < 16; index += 1) {
    exactAggregate.push({ path: `chunk-${index.toString().padStart(2, "0")}.bin`, mode: 292, content: new Uint8Array(1_048_576) });
  }
  const aggregateToken = canonicalSkillVersionV2(exactAggregate);
  assert.equal(aggregateToken.byteSize, 16_777_216);
  assertAssetError(
    () => canonicalSkillVersionV2([
      ...exactAggregate,
      { path: "overflow.bin", mode: 292, content: new Uint8Array([1]) },
    ]),
    "INVALID_SKILL_VERSION",
    "#/16/content",
  );
});

test("Skill path bytes, components, grammar, and modes close at every endpoint", () => {
  const document = skillDocument("paths", "Path bounds");
  const path1024 = `${"a".repeat(255)}/${"b".repeat(255)}/${"c".repeat(255)}/${"d".repeat(254)}/e`;
  assert.equal(utf8(path1024).byteLength, 1_024);
  const path1025 = `${"a".repeat(255)}/${"b".repeat(255)}/${"c".repeat(255)}/${"d".repeat(255)}/e`;
  assert.equal(utf8(path1025).byteLength, 1_025);
  const component255 = "z".repeat(255);
  const component256 = "z".repeat(256);
  const components32 = Array.from({ length: 32 }, () => "r").join("/");
  const components33 = Array.from({ length: 33 }, () => "r").join("/");
  const accepted = canonicalSkillVersionV2([
    skillRoot(document),
    { path: "q", mode: 292, content: new Uint8Array() },
    { path: path1024, mode: 292, content: new Uint8Array() },
    { path: component255, mode: 365, content: new Uint8Array() },
    { path: components32, mode: 292, content: new Uint8Array() },
  ]);
  assert.equal(accepted.fileCount, 5);
  for (const invalid of [
    "",
    "/a",
    "a/",
    "a//b",
    ".",
    "..",
    "a/./b",
    "a/../b",
    "a\\b",
    "a\u0001b",
    "a\u007fb",
    "a\ufeffb",
    "cafe\u0301",
    path1025,
    component256,
    components33,
  ]) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(document), { path: invalid, mode: 292, content: new Uint8Array() }]),
      "INVALID_SKILL_VERSION",
      "#/1/path",
    );
  }
  for (const mode of [0, 291, 293, 364, 366, -0, 292.5]) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(document), { path: "file", mode: mode as 292, content: new Uint8Array() }]),
      "INVALID_SKILL_VERSION",
      "#/1/mode",
    );
  }
  assertAssetError(() => canonicalSkillVersionV2([skillRoot(document, 365)]), "INVALID_SKILL_VERSION", "#");
});

test("Skill path scanning closes NUL, lone-surrogate, and multibyte byte endpoints", () => {
  const root = skillRoot(skillDocument("unicode-path", "Unicode path bounds"));
  const component255 = `${"é".repeat(127)}a`;
  const component256 = "é".repeat(128);
  assert.equal(utf8(component255).byteLength, 255);
  assert.equal(utf8(component256).byteLength, 256);
  const exact1024 = [component255, component255, component255, "é".repeat(127), "a"].join("/");
  const over1024 = [component255, component255, component255, "é".repeat(127), "aa"].join("/");
  assert.equal(utf8(exact1024).byteLength, 1_024);
  assert.equal(utf8(over1024).byteLength, 1_025);
  assert.equal(canonicalSkillVersionV2([root, { path: exact1024, mode: 292, content: new Uint8Array() }]).fileCount, 2);
  for (const path of ["a\0b", "a\ud800b", component256, over1024]) {
    assertAssetError(
      () => canonicalSkillVersionV2([root, { path, mode: 292, content: new Uint8Array() }]),
      "INVALID_SKILL_VERSION",
      "#/1/path",
    );
  }
});

test("Skill caller snapshots pooled slices and remains independent of later input mutation", () => {
  const rootBytes = utf8(skillDocument("snapshot", "Caller snapshot"));
  const rootBacking = Buffer.allocUnsafe(rootBytes.byteLength + 32);
  rootBacking.set(rootBytes, 13);
  const rootSlice = rootBacking.subarray(13, 13 + rootBytes.byteLength);
  const extraBacking = Buffer.from([0, 1, 2, 3, 4]);
  const extraSlice = extraBacking.subarray(1, 4);
  const root = { path: "SKILL.md", mode: 292 as const, content: rootSlice };
  const extra = { path: "data.bin", mode: 365 as const, content: extraSlice };
  const input = [extra, root];
  const token = canonicalSkillVersionV2(input);
  const digestBefore = token.assetDigest;
  root.path = "changed.md";
  extra.path = "changed.bin";
  rootSlice.fill(0);
  extraSlice.fill(9);
  input.reverse();
  input.pop();
  assert.equal(token.assetDigest, digestBefore);
  assert.deepEqual(token.files.map((file) => file.filePath), ["SKILL.md", "data.bin"]);
  assert.deepEqual(token.files[0]!.copyContent(), rootBytes);
  assert.deepEqual(token.files[1]!.copyContent(), new Uint8Array([1, 2, 3]));
});

test("Skill caller rejects every hostile content view without traps or spoof getters", () => {
  const root = skillRoot(skillDocument("caller-views", "Caller views"));
  class Subclass extends Uint8Array {}
  const hostiles: unknown[] = [
    new Subclass([1]),
    vm.runInNewContext("new Uint8Array([1])"),
    new DataView(new ArrayBuffer(1)),
    new Uint8ClampedArray([1]),
  ];
  let traps = 0;
  hostiles.push(new Proxy(new Uint8Array([1]), {
    getPrototypeOf() { traps += 1; throw new Error("caller view trap"); },
  }));
  const ResizableArrayBuffer = ArrayBuffer as unknown as new (
    length: number,
    options: { readonly maxByteLength: number },
  ) => ArrayBuffer & { readonly resizable?: boolean };
  const resizable = new ResizableArrayBuffer(1, { maxByteLength: 2 });
  if (resizable.resizable === true) hostiles.push(new Uint8Array(resizable));
  else assert.equal(resizable.resizable, false, "runtime exposes no constructible resizable ArrayBuffer");
  for (const content of hostiles) {
    assertAssetError(
      () => canonicalSkillVersionV2([root, { path: "x.bin", mode: 292, content: content as Uint8Array }]),
      "INVALID_SKILL_VERSION",
      "#/1/content",
    );
  }
  assert.equal(traps, 0);
  let spoofGets = 0;
  for (const key of ["buffer", "byteOffset", "byteLength", "resizable"] as const) {
    const content = new Uint8Array([1]);
    Object.defineProperty(content, key, {
      configurable: true,
      get: () => { spoofGets += 1; throw new Error("caller spoof getter"); },
    });
    assertAssetError(
      () => canonicalSkillVersionV2([root, { path: "x.bin", mode: 292, content }]),
      "INVALID_SKILL_VERSION",
      "#/1/content",
    );
  }
  assert.equal(spoofGets, 0);
});

test("Skill caller and stored oversized views fail before their bounded copy hook", async () => {
  const hookKey = `__registryCopyHooks${Date.now()}`;
  const hooks = { copies: 0 };
  (globalThis as Record<string, unknown>)[hookKey] = hooks;
  const codec = await instrumentedCodec((source) => replaceExactlyOnce(
    source,
    "copy(): Uint8Array {\n      let source: Uint8Array;",
    `copy(): Uint8Array {\n      globalThis[${JSON.stringify(hookKey)}].copies += 1;\n      let source: Uint8Array;`,
  ));
  try {
    let callerError: unknown;
    try {
      codec.canonicalSkillVersionV2([
        { path: "oversized.bin", mode: 292, content: new Uint8Array(1_048_577) },
        skillRoot(skillDocument("bounded", "Bounded copy")),
      ]);
    } catch (error) { callerError = error; }
    assert.equal((callerError as { code?: string }).code, "INVALID_SKILL_VERSION");
    assert.equal((callerError as { path?: string }).path, "#/0/content");
    assert.equal(hooks.copies, 0);

    let storedError: unknown;
    try {
      codec.parseStoredSkillVersionV2({
        files: [{ fileOrdinal: 0, filePathBytes: utf8("SKILL.md"), fileMode: 292, fileContent: new Uint8Array(1_048_577) }],
        expectedDigest: "0".repeat(64),
        expectedFileCount: 1,
        expectedByteSize: 1_048_577,
      });
    } catch (error) { storedError = error; }
    assert.equal((storedError as { code?: string }).code, "CORRUPT_STORED_ASSET");
    assert.equal((storedError as { path?: string }).path, "#/files/0/fileContent");
    assert.equal(hooks.copies, 0);

    const rootPrefix = utf8(skillDocument("aggregate-copy", "Aggregate copy bound"));
    const fullRoot = new Uint8Array(1_048_576);
    fullRoot.set(rootPrefix);
    fullRoot.fill(0x20, rootPrefix.byteLength);
    const aggregateCaller: RegistrySkillFileV2Input[] = [
      { path: "SKILL.md", mode: 292, content: fullRoot },
    ];
    for (let index = 1; index < 16; index += 1) {
      aggregateCaller.push({
        path: `f${index.toString().padStart(2, "0")}.bin`,
        mode: 292,
        content: new Uint8Array(1_048_576),
      });
    }
    aggregateCaller.push({ path: "overflow.bin", mode: 292, content: new Uint8Array([1]) });
    hooks.copies = 0;
    let callerAggregateError: unknown;
    try { codec.canonicalSkillVersionV2(aggregateCaller); } catch (error) { callerAggregateError = error; }
    assert.equal((callerAggregateError as { code?: string }).code, "INVALID_SKILL_VERSION");
    assert.equal((callerAggregateError as { path?: string }).path, "#/16/content");
    assert.equal(hooks.copies, 16, "the crossing caller content is not copied");

    const aggregateStored: RegistryStoredSkillFileV2[] = aggregateCaller.map((file, fileOrdinal) => ({
      fileOrdinal,
      filePathBytes: utf8(file.path),
      fileMode: file.mode,
      fileContent: file.content,
    }));
    hooks.copies = 0;
    let storedAggregateError: unknown;
    try {
      codec.parseStoredSkillVersionV2({
        files: aggregateStored,
        expectedDigest: "0".repeat(64),
        expectedFileCount: 17,
        expectedByteSize: 16_777_216,
      });
    } catch (error) { storedAggregateError = error; }
    assert.equal((storedAggregateError as { code?: string }).code, "CORRUPT_STORED_ASSET");
    assert.equal((storedAggregateError as { path?: string }).path, "#/files/16/fileContent");
    assert.equal(hooks.copies, 32, "the crossing stored row copies neither path nor content");

    hooks.copies = 0;
    const valid = codec.canonicalSkillVersionV2(callerSkillFiles(SKILL_VECTORS[0].rows));
    assert.equal(valid.assetDigest, SKILL_VECTORS[0].digest);
    assert.equal(hooks.copies > 0, true, "successful control proves the copy hook is live");
  } finally {
    delete (globalThis as Record<string, unknown>)[hookKey];
  }
});

test("Skill topology precedence, directory cap, ignores, and missing root are deterministic", () => {
  const root = skillRoot(skillDocument("tree", "Tree controls"));
  const multiFault = [
    root,
    { path: "a/b/c", mode: 292 as const, content: new Uint8Array() },
    { path: "a/b/d", mode: 292 as const, content: new Uint8Array() },
    { path: "a/b", mode: 292 as const, content: new Uint8Array() },
  ];
  assertAssetError(() => canonicalSkillVersionV2(multiFault), "INVALID_SKILL_VERSION", "#/3/path");
  const duplicateBeforeCollision = [
    root,
    { path: "a/b", mode: 292 as const, content: new Uint8Array() },
    { path: "a/b/c", mode: 292 as const, content: new Uint8Array() },
    { path: "a/b/c", mode: 292 as const, content: new Uint8Array() },
  ];
  assertAssetError(() => canonicalSkillVersionV2(duplicateBeforeCollision), "INVALID_SKILL_VERSION", "#/2/path");

  const directoryTree = (extraDepth: boolean): RegistrySkillFileV2Input[] => {
    const files: RegistrySkillFileV2Input[] = [root];
    for (let index = 0; index < 1_023; index += 1) {
      const prefix = `d${index.toString().padStart(4, "0")}`;
      const depth = index === 0 || (extraDepth && index === 1) ? `${prefix}/x/y/file` : `${prefix}/x/file`;
      files.push({ path: depth, mode: 292, content: new Uint8Array() });
    }
    return files;
  };
  assert.equal(canonicalSkillVersionV2(directoryTree(false)).fileCount, 1_024);
  assertAssetError(() => canonicalSkillVersionV2(directoryTree(true)), "INVALID_SKILL_VERSION", "#");
  for (const ignored of [".gitignore", ".ignore", ".fdignore"]) {
    assertAssetError(
      () => canonicalSkillVersionV2([root, { path: ignored, mode: 292, content: new Uint8Array() }]),
      "INVALID_SKILL_VERSION",
      "#",
    );
  }
  assertAssetError(
    () => canonicalSkillVersionV2([{ path: "other", mode: 292, content: new Uint8Array([1]) }]),
    "INVALID_SKILL_VERSION",
    "#",
  );
});

test("Skill YAML subset preserves exact body semantics and decodes the twelve fixed escapes", () => {
  const document = String.raw`---
name: escapes
description: "A\a\b\t\n\v\f\r\e\ \"\/\\\x41\u0042\U00000043"
allowed-tools: "read bash"
disable-model-invocation: false
---
 body${" "}
`;
  const token = canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: utf8(document) }]);
  assert.equal(token.description, "A\u0007\b\t\n\u000b\f\r\u001b \"/\\ABC");
  assert.deepEqual(token.allowedTools, ["read", "bash"]);
  assert.equal(token.disableModelInvocation, false);
  assert.equal(token.content, " body \n");
  const unicodeComment = canonicalSkillVersionV2([{
    path: "SKILL.md",
    mode: 292,
    content: utf8("---\nname: comment\ndescription: \"X\" # U+2028:\u2028 U+2029:\u2029\n---\n"),
  }]);
  assert.equal(unicodeComment.description, "X");
  const singleQuoted = canonicalSkillVersionV2([skillRoot(skillDocument(
    "single-quoted",
    "'It''s C:\\literal\\path'",
  ))]);
  assert.equal(singleQuoted.description, "It's C:\\literal\\path");
  assertAssetError(
    () => canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: new Uint8Array([0xff]) }]),
    "INVALID_SKILL_VERSION",
    "#/0/content",
  );

  for (const invalid of [
    "---\nname: x\ndescription: X\nunknown: y\n---\n",
    "---\nname: x\nname: y\ndescription: X\n---\n",
    "---\nname: x\ndescription: x#comment\n---\n",
    "---\nname: x\ndescription: X\ndisable-model-invocation: yes\n---\n",
    "---\nname: x\ndescription: \"bad\\q\"\n---\n",
    "---\nname: x\ndescription: \"bad\\x414\"\n---\n",
  ]) {
    assertAssetError(
      () => canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: utf8(invalid) }]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  }
});

test("S4-S7 every required raw mutation changes the digest and preserves exact body semantics", () => {
  const raw = (index: number): string => Buffer.from(SKILL_VECTORS[index]!.rows[0]!.contentHex, "hex").toString("utf8");
  const mutations: ReadonlyArray<readonly [number, readonly string[]]> = [
    [3, [
      raw(3).replace(
        'description: "Quoted: value # stays"\nname: \'quoted-skill\'\n',
        'name: \'quoted-skill\'\ndescription: "Quoted: value # stays"\n',
      ),
      raw(3).replace("# comment retained in raw bytes\n", ""),
      raw(3).replace("name: 'quoted-skill'", 'name: "quoted-skill"'),
      `${raw(3)}\n`,
      `${raw(3)} `,
    ]],
    [4, [
      raw(4).replaceAll("\r\n", "\n"),
      raw(4).replace("bash read count_lines", "read bash count_lines"),
      raw(4).replace("disable-model-invocation: true\r\n", ""),
      raw(4).replace("\r\n  first ", "\r\n first "),
      raw(4).slice(0, -2),
      raw(4).replace(
        "name: ordered-tools\r\ndescription: 'Uses read and bash.' # declaration comment\r\ndisable-model-invocation: true\r\nallowed-tools: \"bash read count_lines\"\r\n",
        "allowed-tools: \"bash read count_lines\"\r\ndescription: 'Uses read and bash.' # declaration comment\r\ndisable-model-invocation: true\r\nname: ordered-tools\r\n",
      ),
    ]],
    [5, [
      raw(5).replaceAll("\r", "\r\n"),
      raw(5).replaceAll("\r", "\n"),
      raw(5).replace("disable-model-invocation: false\r", ""),
      raw(5).replace("---\r \r", "---\r\r"),
      `${raw(5)}\r`,
    ]],
    [6, (() => {
      const source = raw(6);
      const bodyStart = source.lastIndexOf("---\n") + 4;
      const prefix = source.slice(0, bodyStart);
      const body = source.slice(bodyStart);
      return [prefix, `${prefix}${body.slice(1)}`, `${prefix}${body.slice(0, -1)}`, `${prefix}${body.replace("\t", " ")}`];
    })()],
  ];
  const expected: Readonly<Record<number, readonly (readonly [string, string, string, readonly string[], boolean])[]>> = {
    3: [
      ["quoted-skill", "Quoted: value # stays", "", [], false],
      ["quoted-skill", "Quoted: value # stays", "", [], false],
      ["quoted-skill", "Quoted: value # stays", "", [], false],
      ["quoted-skill", "Quoted: value # stays", "\n", [], false],
      ["quoted-skill", "Quoted: value # stays", " ", [], false],
    ],
    4: [
      ["ordered-tools", "Uses read and bash.", "\n  first \nlast  \n", ["bash", "read", "count_lines"], true],
      ["ordered-tools", "Uses read and bash.", "\n  first \nlast  \n", ["read", "bash", "count_lines"], true],
      ["ordered-tools", "Uses read and bash.", "\n  first \nlast  \n", ["bash", "read", "count_lines"], false],
      ["ordered-tools", "Uses read and bash.", "\n first \nlast  \n", ["bash", "read", "count_lines"], true],
      ["ordered-tools", "Uses read and bash.", "\n  first \nlast  ", ["bash", "read", "count_lines"], true],
      ["ordered-tools", "Uses read and bash.", "\n  first \nlast  \n", ["bash", "read", "count_lines"], true],
    ],
    5: [
      ["cr-only", "CR only", " \ntail  ", ["read"], false],
      ["cr-only", "CR only", " \ntail  ", ["read"], false],
      ["cr-only", "CR only", " \ntail  ", ["read"], false],
      ["cr-only", "CR only", "\ntail  ", ["read"], false],
      ["cr-only", "CR only", " \ntail  \n", ["read"], false],
    ],
    6: [
      ["whitespace-body", "Whitespace body", "", [], false],
      ["whitespace-body", "Whitespace body", "\t \n\n", [], false],
      ["whitespace-body", "Whitespace body", " \t \n", [], false],
      ["whitespace-body", "Whitespace body", "   \n\n", [], false],
    ],
  };
  for (const [vectorIndex, candidates] of mutations) {
    const baseline = SKILL_VECTORS[vectorIndex]!;
    for (const [mutationIndex, document] of candidates.entries()) {
      const token = canonicalSkillVersionV2([skillRoot(document)]);
      assert.notEqual(token.assetDigest, baseline.digest, `S${vectorIndex + 1} mutation ${mutationIndex + 1}`);
      assert.equal(token.files[0]!.byteSize, utf8(document).byteLength);
      assert.deepEqual(token.files[0]!.copyContent(), utf8(document));
      const semantic = expected[vectorIndex]![mutationIndex]!;
      assert.deepEqual(
        [token.name, token.description, token.content, token.allowedTools, token.disableModelInvocation],
        semantic,
        `S${vectorIndex + 1} mutation ${mutationIndex + 1} semantic projection`,
      );
    }
  }
});

test("Skill envelope handles BOM, FEFF, exact delimiters, line endings, and later body documents", () => {
  const ordinary = skillDocument("envelope", "Envelope", "", "body\n---\ntail\n");
  const laterDelimiter = canonicalSkillVersionV2([skillRoot(ordinary)]);
  assert.equal(laterDelimiter.content, "body\n---\ntail\n");
  const retained = canonicalSkillVersionV2([skillRoot('---\nname: retained\ndescription: "A\ufeffB"\n---\nbody\ufeff\n')]);
  assert.equal(retained.description, "A\ufeffB");
  assert.equal(retained.content, "body\ufeff\n");
  for (const invalid of [
    `\ufeff${ordinary}`,
    ordinary.replace("description: Envelope", "description: Enve\0lope"),
    "---\nname: x\ndescription: X\n---",
    "---\nname: x\ndescription: X\n--- \n",
    "---\nname: x\ndescription: X\n--- # comment\n",
    "---\n%YAML 1.2\nname: x\ndescription: X\n---\n",
    "---\n...\nname: x\ndescription: X\n---\n",
    "---\nname: x\ndescription: \"\\uD800\"\n---\n",
  ]) {
    assertAssetError(() => canonicalSkillVersionV2([skillRoot(invalid)]), "INVALID_SKILL_VERSION", "#/0/content");
  }
  assertAssetError(
    () => canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: new Uint8Array([0xff]) }]),
    "INVALID_SKILL_VERSION",
    "#/0/content",
  );
});

test("Skill closed YAML lexical subset rejects every excluded construct", () => {
  const invalidFrontmatters = [
    "",
    "# only a comment\n",
    "\t# tab before comment\nname: x\ndescription: X\n",
    "name: x\ndescription: X\nunknown: y\n",
    "name: x\nname: y\ndescription: X\n",
    " name: x\ndescription: X\n",
    "name:\tx\ndescription: X\n",
    "name: - x\ndescription: X\n",
    "name: [x]\ndescription: X\n",
    "name: x\ndescription: |\n",
    "%YAML 1.2\nname: x\ndescription: X\n",
    "? name: x\ndescription: X\n",
    "name: &anchor x\ndescription: X\n",
    "name: *anchor\ndescription: X\n",
    "<<: *anchor\nname: x\ndescription: X\n",
    "name: !!str x\ndescription: X\n",
    "name: x\ndescription: \"multi\nline\"\n",
    "name: x\ndescription: \"X\"#comment\n",
    "name: x\ndescription: X#comment\n",
    "name: x\ndescription: \"bad\\q\"\n",
    "name: x\ndescription: \"bad\\x1\"\n",
    "name: x\ndescription: \"bad\\x414\"\n",
    "name: x\ndescription: \"bad\\u123\"\n",
    "name: x\ndescription: \"bad\\U0000001\"\n",
    "name: x\ndescription: \"bad\\U00110000\"\n",
    "name: x\ndescription: \"bad\\u0085\"\n",
    "name: x\ndescription: \"bad\u2028\"\n",
    "name: null\ndescription: X\n",
    "name: 1\ndescription: X\n",
    "name: 2026-08-13\ndescription: X\n",
    "name: x\ndescription: X\ndisable-model-invocation: yes\n",
    "name: x\ndescription: X\ndisable-model-invocation: TRUE\n",
    "name: x\ndescription: X\ndisable-model-invocation: \"true\"\n",
  ];
  for (const frontmatter of invalidFrontmatters) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(`---\n${frontmatter}---\n`)]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  }
});

test("Skill YAML boolean, forbidden-scalar, continuation, line-count, and byte bounds are independent", () => {
  for (const scalar of ["yes", "no", "on", "off", "Yes", "No", "On", "Off", "TRUE", "FALSE", '"true"', "1", "0"]) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(skillDocument("yaml", "Boolean", `disable-model-invocation: ${scalar}\n`))]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  }
  for (const document of [
    '---\nname: yaml\ndescription: "bad\u2029"\n---\n',
    '---\nname: yaml\ndescription: "bad\u0085"\n---\n',
    '---\nname: yaml\ndescription: "bad\\\ncontinued"\n---\n',
    '---\nname: yaml\ndescription: "bad\\U0000D800"\n---\n',
    '---\nname: yaml\ndescription: "bad\\UFFFFFFFF"\n---\n',
  ]) {
    assertAssetError(() => canonicalSkillVersionV2([skillRoot(document)]), "INVALID_SKILL_VERSION", "#/0/content");
  }
  const lines256 = `name: lines\ndescription: Lines\n${"\n".repeat(254)}`;
  const lines257 = `${lines256}\n`;
  assert.equal(canonicalSkillVersionV2([skillRoot(`---\n${lines256}---\n`)]).name, "lines");
  assertAssetError(
    () => canonicalSkillVersionV2([skillRoot(`---\n${lines257}---\n`)]),
    "INVALID_SKILL_VERSION",
    "#/0/content",
  );
  const frontmatterPrefix = "name: bytes\ndescription: Bytes\n#";
  const exactFrontmatter = `${frontmatterPrefix}${"x".repeat(16_384 - utf8(frontmatterPrefix).byteLength - 1)}\n`;
  assert.equal(utf8(exactFrontmatter).byteLength, 16_384);
  assert.equal(canonicalSkillVersionV2([skillRoot(`---\n${exactFrontmatter}---\n`)]).name, "bytes");
  const overFrontmatter = exactFrontmatter.replace(/\n$/, "x\n");
  assertAssetError(
    () => canonicalSkillVersionV2([skillRoot(`---\n${overFrontmatter}---\n`)]),
    "INVALID_SKILL_VERSION",
    "#/0/content",
  );
});

test("Skill metadata name, description, allowed-tools, and boolean domains close exactly", () => {
  for (const name of ["a", "a".repeat(64), "a-b0-c"]) {
    assert.equal(canonicalSkillVersionV2([skillRoot(skillDocument(name))]).name, name);
  }
  for (const name of ["a".repeat(65), "A", "-a", "a-", "a--b", "a_b", "node_modules"]) {
    assertAssetError(() => canonicalSkillVersionV2([skillRoot(skillDocument(name))]), "INVALID_SKILL_VERSION", "#/0/content");
  }
  const description1024 = "D".repeat(1_024);
  assert.equal(canonicalSkillVersionV2([skillRoot(skillDocument("description", description1024))]).description.length, 1_024);
  const multibyte1024 = `"${"😀".repeat(256)}"`;
  assert.equal(utf8(canonicalSkillVersionV2([skillRoot(skillDocument("description", multibyte1024))]).description).byteLength, 1_024);
  for (const description of ["D".repeat(1_025), `"${"😀".repeat(256)}x"`, '"\\t\\n "', "' \t\u00a0'"]) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(skillDocument("description", description))]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  }
  assert.equal(
    canonicalSkillVersionV2([skillRoot(skillDocument("description", '"\\t\\n X"'))]).description,
    "\t\n X",
  );
  for (const description of ["null", "true", "false", "1", "-1", "1.0", "2026-08-13"]) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(skillDocument("description", description))]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  }
  const reachableBlankScalar = '"\\t\\n\\v\\f\\r \u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u202f\u205f\u3000"';
  assertAssetError(
    () => canonicalSkillVersionV2([skillRoot(skillDocument("description", reachableBlankScalar))]),
    "INVALID_SKILL_VERSION",
    "#/0/content",
  );
  const nonblankScalar = `${reachableBlankScalar.slice(0, -1)}X"`;
  assert.equal(
    canonicalSkillVersionV2([skillRoot(skillDocument("description", nonblankScalar))]).description.endsWith("X"),
    true,
  );

  const names128 = Array.from({ length: 128 }, (_, index) => `t${index}`);
  for (const allowed of [["read"], names128]) {
    const token = canonicalSkillVersionV2([skillRoot(skillDocument("tools", "Tools", `allowed-tools: ${allowed.join(" ")}\n`))]);
    assert.deepEqual(token.allowedTools, allowed);
  }
  const absent = canonicalSkillVersionV2([skillRoot(skillDocument("tools", "Tools"))]);
  assert.deepEqual(absent.allowedTools, []);
  for (const scalar of [
    '""',
    '" read"',
    '"read "',
    '"read  bash"',
    '"read\\tbash"',
    "read read",
    Array.from({ length: 129 }, (_, index) => `t${index}`).join(" "),
  ]) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(skillDocument("tools", "Tools", `allowed-tools: ${scalar}\n`))]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  }
  const reordered = canonicalSkillVersionV2([skillRoot(skillDocument("tools", "Tools", "allowed-tools: bash read\n"))]);
  assert.deepEqual(reordered.allowedTools, ["bash", "read"]);
  const maxToolName = `a${"z".repeat(63)}`;
  assert.deepEqual(
    canonicalSkillVersionV2([skillRoot(skillDocument("tools", "Tools", `allowed-tools: ${maxToolName}\n`))]).allowedTools,
    [maxToolName],
  );
  for (const scalar of [`a${"z".repeat(64)}`, "1read", "Read", "read-tool", "read/read", "_read"]) {
    assertAssetError(
      () => canonicalSkillVersionV2([skillRoot(skillDocument("tools", "Tools", `allowed-tools: ${scalar}\n`))]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  }
  for (const [scalar, expected] of [[undefined, false], ["false", false], ["true", true]] as const) {
    const extra = scalar === undefined ? "" : `disable-model-invocation: ${scalar}\n`;
    assert.equal(canonicalSkillVersionV2([skillRoot(skillDocument("boolean", "Boolean", extra))]).disableModelInvocation, expected);
  }
});

test("Skill stored parser closes raw path bytes, order, aggregate, semantic, and digest paths", () => {
  const vector = SKILL_VECTORS[1];
  const token = canonicalSkillVersionV2(callerSkillFiles(vector.rows));
  const valid = storedSkillFiles(vector.rows);
  assert.equal(parseStoredSkillVersionV2({ files: valid, expectedDigest: token.assetDigest, expectedFileCount: valid.length, expectedByteSize: token.byteSize }).assetDigest, token.assetDigest);

  assertAssetError(
    () => parseStoredSkillVersionV2({ files: valid, expectedDigest: token.assetDigest.toUpperCase(), expectedFileCount: 0, expectedByteSize: 0 }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
  const invalidPath = storedSkillFiles(SKILL_VECTORS[0].rows);
  invalidPath[0] = { ...invalidPath[0]!, filePathBytes: new Uint8Array([0xff]) };
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: invalidPath, expectedDigest: SKILL_VECTORS[0].digest, expectedFileCount: 1, expectedByteSize: invalidPath[0]!.fileContent.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/filePathBytes",
  );
  const reversed = [
    { ...valid[1]!, fileOrdinal: 0 },
    { ...valid[0]!, fileOrdinal: 1 },
  ];
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: reversed, expectedDigest: token.assetDigest, expectedFileCount: 2, expectedByteSize: token.byteSize }),
    "CORRUPT_STORED_ASSET",
    "#/files/1/filePathBytes",
  );
  const orderBeforeLaterCollision: RegistryStoredSkillFileV2[] = [
    { fileOrdinal: 0, filePathBytes: utf8("b"), fileMode: 292, fileContent: new Uint8Array() },
    { fileOrdinal: 1, filePathBytes: utf8("SKILL.md"), fileMode: 292, fileContent: fromHex(SKILL_VECTORS[0].rows[0]!.contentHex) },
    { fileOrdinal: 2, filePathBytes: utf8("b/c"), fileMode: 292, fileContent: new Uint8Array() },
  ];
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: orderBeforeLaterCollision, expectedDigest: "0".repeat(64), expectedFileCount: 3, expectedByteSize: orderBeforeLaterCollision[1]!.fileContent.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/files/1/filePathBytes",
  );
  const storedDetached = new Uint8Array();
  structuredClone(storedDetached, { transfer: [storedDetached.buffer] });
  const detachedRows = storedSkillFiles(SKILL_VECTORS[0].rows);
  detachedRows.push({ fileOrdinal: 1, filePathBytes: utf8("empty.bin"), fileMode: 292, fileContent: storedDetached });
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: detachedRows, expectedDigest: "0".repeat(64), expectedFileCount: 2, expectedByteSize: detachedRows[0]!.fileContent.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/files/1/fileContent",
  );
  class StoredForeignBacking extends ArrayBuffer {}
  const backedRows = storedSkillFiles(SKILL_VECTORS[0].rows);
  const foreignContent = new Uint8Array(new StoredForeignBacking(backedRows[0]!.fileContent.byteLength));
  foreignContent.set(backedRows[0]!.fileContent);
  backedRows[0] = { ...backedRows[0]!, fileContent: foreignContent };
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: backedRows, expectedDigest: SKILL_VECTORS[0].digest, expectedFileCount: 1, expectedByteSize: foreignContent.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileContent",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: valid, expectedDigest: "0".repeat(64), expectedFileCount: 2, expectedByteSize: token.byteSize }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
});

test("Skill stored outer, expected scalar, array, row, and aggregate path catalog is exact", () => {
  const vector = SKILL_VECTORS[1];
  const token = canonicalSkillVersionV2(callerSkillFiles(vector.rows));
  const valid = {
    files: storedSkillFiles(vector.rows),
    expectedDigest: token.assetDigest,
    expectedFileCount: token.fileCount,
    expectedByteSize: token.byteSize,
  };
  assertAssetError(() => parseStoredSkillVersionV2({ ...valid, extra: true } as never), "CORRUPT_STORED_ASSET", "#");
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: valid.files, expectedDigest: valid.expectedDigest, expectedFileCount: valid.expectedFileCount } as never),
    "CORRUPT_STORED_ASSET",
    "#",
  );
  const accessor = { ...valid } as Record<string, unknown>;
  let gets = 0;
  Object.defineProperty(accessor, "files", { enumerable: true, get: () => { gets += 1; return valid.files; } });
  assertAssetError(() => parseStoredSkillVersionV2(accessor as never), "CORRUPT_STORED_ASSET", "#");
  assert.equal(gets, 0);
  for (const expectedDigest of [valid.expectedDigest.toUpperCase(), "0".repeat(63)]) {
    assertAssetError(
      () => parseStoredSkillVersionV2({ ...valid, expectedDigest, expectedFileCount: -0, expectedByteSize: -0 }),
      "CORRUPT_STORED_ASSET",
      "#/expectedDigest",
    );
  }
  for (const expectedFileCount of [-0, 0, 1.5, 1_025]) {
    assertAssetError(
      () => parseStoredSkillVersionV2({ ...valid, expectedFileCount, expectedByteSize: -0 }),
      "CORRUPT_STORED_ASSET",
      "#/expectedFileCount",
    );
  }
  for (const expectedByteSize of [-0, 0, 1.5, 16_777_217]) {
    assertAssetError(
      () => parseStoredSkillVersionV2({ ...valid, expectedByteSize }),
      "CORRUPT_STORED_ASSET",
      "#/expectedByteSize",
    );
  }
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: [], expectedFileCount: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, expectedFileCount: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );
  const invalidRow = { ...valid.files[0]!, unexpected: true };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: [invalidRow, valid.files[1]!] as never }),
    "CORRUPT_STORED_ASSET",
    "#/files/0",
  );
  for (const fileOrdinal of [-0, 1, 0.5]) {
    const files = valid.files.map((row) => ({ ...row }));
    files[0]!.fileOrdinal = fileOrdinal;
    assertAssetError(() => parseStoredSkillVersionV2({ ...valid, files }), "CORRUPT_STORED_ASSET", "#/files/0/fileOrdinal");
  }
  for (const fileMode of [0, 293, 364, 366]) {
    const files = valid.files.map((row) => ({ ...row }));
    files[0]!.fileMode = fileMode as 292;
    assertAssetError(() => parseStoredSkillVersionV2({ ...valid, files }), "CORRUPT_STORED_ASSET", "#/files/0/fileMode");
  }
  const wrongSum = valid.files.map((row) => ({ ...row }));
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: wrongSum, expectedByteSize: token.byteSize + 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );
  const runningOver = valid.files.map((row) => ({ ...row }));
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: runningOver, expectedByteSize: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileContent",
  );
});

test("Skill stored multi-fault precedence selects every stage before later corruption", () => {
  const token = canonicalSkillVersionV2(callerSkillFiles(SKILL_VECTORS[1].rows));
  const rows = storedSkillFiles(SKILL_VECTORS[1].rows);
  const valid = {
    files: rows,
    expectedDigest: token.assetDigest,
    expectedFileCount: rows.length,
    expectedByteSize: token.byteSize,
  };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, unexpected: true, expectedDigest: "BAD", expectedFileCount: 0 } as never),
    "CORRUPT_STORED_ASSET",
    "#",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, expectedDigest: "BAD", expectedFileCount: 0, expectedByteSize: 0 }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, expectedFileCount: -0, expectedByteSize: 0 }),
    "CORRUPT_STORED_ASSET",
    "#/expectedFileCount",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, expectedByteSize: -0, files: null as never }),
    "CORRUPT_STORED_ASSET",
    "#/expectedByteSize",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: [{ unexpected: true }] as never }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );

  const badRow = { ...rows[0]!, unexpected: true, fileOrdinal: -0, fileMode: 0 };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: [badRow, rows[1]!] as never }),
    "CORRUPT_STORED_ASSET",
    "#/files/0",
  );
  const badOrdinal = rows.map((row) => ({ ...row }));
  badOrdinal[0] = {
    ...badOrdinal[0]!,
    fileOrdinal: -0,
    fileMode: 0,
    filePathBytes: new DataView(new ArrayBuffer(8)) as never,
    fileContent: new DataView(new ArrayBuffer(8)) as never,
  };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: badOrdinal }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileOrdinal",
  );
  const badMode = rows.map((row) => ({ ...row }));
  badMode[0] = {
    ...badMode[0]!,
    fileMode: 0 as 292,
    filePathBytes: new DataView(new ArrayBuffer(8)) as never,
    fileContent: new DataView(new ArrayBuffer(8)) as never,
  };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: badMode }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileMode",
  );
  const badPathView = rows.map((row) => ({ ...row }));
  badPathView[0] = {
    ...badPathView[0]!,
    filePathBytes: new DataView(new ArrayBuffer(8)) as never,
    fileContent: new DataView(new ArrayBuffer(8)) as never,
  };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: badPathView }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/filePathBytes",
  );
  const badContentView = rows.map((row) => ({ ...row }));
  badContentView[0] = { ...badContentView[0]!, fileContent: new DataView(new ArrayBuffer(8)) as never };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: badContentView }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileContent",
  );

  const fatalPath = rows.map((row) => ({ ...row }));
  fatalPath[0] = { ...fatalPath[0]!, filePathBytes: new Uint8Array([0xff]) };
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, files: fatalPath, expectedByteSize: token.byteSize + 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/filePathBytes",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, expectedByteSize: token.byteSize + 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );

  const invalidRoot = utf8("not frontmatter");
  const duplicateBeforeMetadata: RegistryStoredSkillFileV2[] = [
    { fileOrdinal: 0, filePathBytes: utf8("SKILL.md"), fileMode: 292, fileContent: invalidRoot },
    { fileOrdinal: 1, filePathBytes: utf8("SKILL.md"), fileMode: 292, fileContent: new Uint8Array([1]) },
  ];
  assertAssetError(
    () => parseStoredSkillVersionV2({
      files: duplicateBeforeMetadata,
      expectedDigest: "0".repeat(64),
      expectedFileCount: 2,
      expectedByteSize: invalidRoot.byteLength + 1,
    }),
    "CORRUPT_STORED_ASSET",
    "#/files/1/filePathBytes",
  );
  const badMetadata = [{ ...rows[0]!, fileContent: invalidRoot }];
  assertAssetError(
    () => parseStoredSkillVersionV2({
      files: badMetadata,
      expectedDigest: "0".repeat(64),
      expectedFileCount: 1,
      expectedByteSize: invalidRoot.byteLength,
    }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileContent",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2({ ...valid, expectedDigest: "0".repeat(64) }),
    "CORRUPT_STORED_ASSET",
    "#/expectedDigest",
  );
});

test("Skill stored byte-view matrix rejects hostile path and content views before copying", () => {
  const vector = SKILL_VECTORS[0];
  const token = canonicalSkillVersionV2(callerSkillFiles(vector.rows));
  const base = storedSkillFiles(vector.rows)[0]!;
  class Subclass extends Uint8Array {}
  const detached = new Uint8Array(base.fileContent);
  structuredClone(detached, { transfer: [detached.buffer] });
  const spoofed = new Uint8Array(base.fileContent);
  Object.defineProperty(spoofed, "buffer", { configurable: true, value: spoofed.buffer });
  const hostiles: unknown[] = [
    new Proxy(new Uint8Array(base.fileContent), {}),
    new Subclass(base.fileContent),
    detached,
    new DataView(new ArrayBuffer(base.fileContent.byteLength)),
    new Uint8ClampedArray(base.fileContent),
    spoofed,
  ];
  if (typeof SharedArrayBuffer === "function") hostiles.push(new Uint8Array(new SharedArrayBuffer(base.fileContent.byteLength)));
  const ResizableArrayBuffer = ArrayBuffer as unknown as new (
    length: number,
    options: { readonly maxByteLength: number },
  ) => ArrayBuffer & { readonly resizable?: boolean };
  const resizable = new ResizableArrayBuffer(base.fileContent.byteLength, { maxByteLength: base.fileContent.byteLength + 1 });
  if (resizable.resizable === true) hostiles.push(new Uint8Array(resizable));
  else assert.equal(resizable.resizable, false, "runtime exposes no constructible resizable ArrayBuffer");
  for (const field of ["filePathBytes", "fileContent"] as const) {
    for (const hostile of hostiles) {
      const row = { ...base, [field]: hostile } as RegistryStoredSkillFileV2;
      assertAssetError(
        () => parseStoredSkillVersionV2({
          files: [row],
          expectedDigest: token.assetDigest,
          expectedFileCount: 1,
          expectedByteSize: token.byteSize,
        }),
        "CORRUPT_STORED_ASSET",
        `#/files/0/${field}`,
      );
    }
  }
  let spoofGets = 0;
  for (const field of ["filePathBytes", "fileContent"] as const) {
    for (const key of ["buffer", "byteOffset", "byteLength", "resizable"] as const) {
      const source = field === "filePathBytes" ? base.filePathBytes : base.fileContent;
      const spoofed = new Uint8Array(source);
      Object.defineProperty(spoofed, key, {
        configurable: true,
        get: () => { spoofGets += 1; throw new Error("spoof getter"); },
      });
      const row = { ...base, [field]: spoofed };
      assertAssetError(
        () => parseStoredSkillVersionV2({
          files: [row],
          expectedDigest: token.assetDigest,
          expectedFileCount: 1,
          expectedByteSize: token.byteSize,
        }),
        "CORRUPT_STORED_ASSET",
        `#/files/0/${field}`,
      );
    }
  }
  assert.equal(spoofGets, 0);
  const oversizedPath = { ...base, filePathBytes: new Uint8Array(1_025) };
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: [oversizedPath], expectedDigest: token.assetDigest, expectedFileCount: 1, expectedByteSize: token.byteSize }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/filePathBytes",
  );
  const oversizedContent = { ...base, fileContent: new Uint8Array(1_048_577) };
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: [oversizedContent], expectedDigest: token.assetDigest, expectedFileCount: 1, expectedByteSize: token.byteSize }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileContent",
  );
});

test("Skill stored arrays and rows reject hostile exact-shape containers without traps or getters", () => {
  const vector = SKILL_VECTORS[0];
  const token = canonicalSkillVersionV2(callerSkillFiles(vector.rows));
  const row = storedSkillFiles(vector.rows)[0]!;
  const envelope = (files: unknown) => ({
    files,
    expectedDigest: token.assetDigest,
    expectedFileCount: 1,
    expectedByteSize: token.byteSize,
  });
  let proxyTraps = 0;
  const traps = {
    getPrototypeOf: () => { proxyTraps += 1; throw new Error("stored proxy trap"); },
    ownKeys: () => { proxyTraps += 1; throw new Error("stored proxy trap"); },
    getOwnPropertyDescriptor: () => { proxyTraps += 1; throw new Error("stored proxy trap"); },
  };
  assertAssetError(
    () => parseStoredSkillVersionV2(new Proxy(envelope([row]), traps) as never),
    "CORRUPT_STORED_ASSET",
    "#",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2(envelope(new Proxy([row], traps)) as never),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );
  assertAssetError(
    () => parseStoredSkillVersionV2(envelope([new Proxy(row, traps)]) as never),
    "CORRUPT_STORED_ASSET",
    "#/files/0",
  );
  assert.equal(proxyTraps, 0);
  for (const hostile of [
    null,
    [],
    new Map(),
    new Date(),
    new String("x"),
    () => undefined,
    Object.create({}),
    vm.runInNewContext("({})"),
  ]) {
    assertAssetError(() => parseStoredSkillVersionV2(hostile as never), "CORRUPT_STORED_ASSET", "#");
  }
  let outerGets = 0;
  const outerSymbol = envelope([row]) as Record<PropertyKey, unknown>;
  outerSymbol[Symbol("x")] = true;
  assertAssetError(() => parseStoredSkillVersionV2(outerSymbol as never), "CORRUPT_STORED_ASSET", "#");
  const outerNonenumerable = envelope([row]) as Record<string, unknown>;
  Object.defineProperty(outerNonenumerable, "expectedDigest", { enumerable: false, value: token.assetDigest });
  assertAssetError(() => parseStoredSkillVersionV2(outerNonenumerable as never), "CORRUPT_STORED_ASSET", "#");
  const outerAccessor = envelope([row]) as Record<string, unknown>;
  Object.defineProperty(outerAccessor, "expectedDigest", {
    enumerable: true,
    get: () => { outerGets += 1; throw new Error("stored outer getter"); },
  });
  assertAssetError(() => parseStoredSkillVersionV2(outerAccessor as never), "CORRUPT_STORED_ASSET", "#");
  assert.equal(outerGets, 0);
  class StoredArraySubclass extends Array<RegistryStoredSkillFileV2> {}
  const sparse = new Array(1);
  const side = [row] as RegistryStoredSkillFileV2[] & { extra?: boolean };
  side.extra = true;
  const symbol = [row] as RegistryStoredSkillFileV2[] & Record<symbol, unknown>;
  symbol[Symbol("x")] = true;
  let gets = 0;
  const accessor = [row];
  Object.defineProperty(accessor, "0", { enumerable: true, get: () => { gets += 1; return row; } });
  for (const files of [sparse, side, symbol, accessor, new StoredArraySubclass(row), vm.runInNewContext("[]")]) {
    assertAssetError(() => parseStoredSkillVersionV2(envelope(files) as never), "CORRUPT_STORED_ASSET", "#/files");
  }
  assert.equal(gets, 0);
  for (const hostile of [null, [], new Map(), new Date(), new String("x"), () => undefined, Object.create({}), vm.runInNewContext("({})")]) {
    assertAssetError(
      () => parseStoredSkillVersionV2(envelope([hostile]) as never),
      "CORRUPT_STORED_ASSET",
      "#/files/0",
    );
  }
  for (const mutate of [
    (value: Record<PropertyKey, unknown>) => { value.extra = true; },
    (value: Record<PropertyKey, unknown>) => { delete value.fileMode; },
    (value: Record<PropertyKey, unknown>) => { value[Symbol("x")] = true; },
    (value: Record<PropertyKey, unknown>) => { Object.defineProperty(value, "fileOrdinal", { enumerable: false, value: 0 }); },
    (value: Record<PropertyKey, unknown>) => { Object.defineProperty(value, "fileOrdinal", { enumerable: true, get: () => { gets += 1; return 0; } }); },
  ]) {
    const candidate = { ...row } as Record<PropertyKey, unknown>;
    mutate(candidate);
    assertAssetError(
      () => parseStoredSkillVersionV2(envelope([candidate]) as never),
      "CORRUPT_STORED_ASSET",
      "#/files/0",
    );
  }
  assert.equal(gets, 0);
});

test("Skill stored accepts plain and pooled subviews, owns bytes, and closes aggregate endpoints", () => {
  const rootBytes = utf8(skillDocument("stored-views", "Stored views"));
  const rootToken = canonicalSkillVersionV2([skillRoot(skillDocument("stored-views", "Stored views"))]);
  const makeView = (bytes: Uint8Array, kind: number): Uint8Array => {
    if (kind === 0) return new Uint8Array(bytes);
    if (kind === 1) return Buffer.from(bytes);
    if (kind === 2) {
      const backing = Buffer.allocUnsafe(bytes.byteLength + 19);
      backing.set(bytes, 7);
      return backing.subarray(7, 7 + bytes.byteLength);
    }
    const backing = new ArrayBuffer(bytes.byteLength + 13);
    const view = new Uint8Array(backing, 5, bytes.byteLength);
    view.set(bytes);
    return view;
  };
  const assertViewKind = (view: Uint8Array, kind: number): void => {
    if (kind === 0) {
      assert.equal(Object.getPrototypeOf(view), Uint8Array.prototype);
      assert.equal(view.byteOffset, 0);
      assert.equal(view.byteLength, view.buffer.byteLength);
    } else if (kind === 1) {
      assert.equal(Buffer.isBuffer(view), true);
      assert.equal(view.buffer.byteLength > view.byteLength, true);
    } else if (kind === 2) {
      assert.equal(Buffer.isBuffer(view), true);
      assert.equal(view.byteOffset > 0, true);
    } else {
      assert.equal(Object.getPrototypeOf(view), Uint8Array.prototype);
      assert.equal(view.byteOffset, 5);
      assert.equal(view.buffer.byteLength, view.byteLength + 13);
    }
  };
  for (let kind = 0; kind < 4; kind += 1) {
    const pathView = makeView(utf8("SKILL.md"), kind);
    const contentView = makeView(rootBytes, 3 - kind);
    assertViewKind(pathView, kind);
    assertViewKind(contentView, 3 - kind);
    const reopened = parseStoredSkillVersionV2({
      files: [{ fileOrdinal: 0, filePathBytes: pathView, fileMode: 292, fileContent: contentView }],
      expectedDigest: rootToken.assetDigest,
      expectedFileCount: 1,
      expectedByteSize: rootBytes.byteLength,
    });
    pathView.fill(0);
    contentView.fill(0);
    assert.equal(reopened.assetDigest, rootToken.assetDigest);
    assert.deepEqual(reopened.files[0]!.copyContent(), rootBytes);
  }

  const rootPrefix = utf8(skillDocument("stored-cap", "Stored aggregate"));
  const maxRoot = new Uint8Array(1_048_576);
  maxRoot.set(rootPrefix);
  maxRoot.fill(0x20, rootPrefix.byteLength);
  const caller: RegistrySkillFileV2Input[] = [{ path: "SKILL.md", mode: 292, content: maxRoot }];
  for (let index = 1; index < 16; index += 1) {
    caller.push({ path: `f${index.toString().padStart(2, "0")}.bin`, mode: 292, content: new Uint8Array(1_048_576) });
  }
  const capToken = canonicalSkillVersionV2(caller);
  const stored = capToken.files.map((file) => ({
    fileOrdinal: file.fileOrdinal,
    filePathBytes: utf8(file.filePath),
    fileMode: file.fileMode,
    fileContent: file.copyContent(),
  }));
  assert.equal(parseStoredSkillVersionV2({
    files: stored,
    expectedDigest: capToken.assetDigest,
    expectedFileCount: capToken.fileCount,
    expectedByteSize: 16_777_216,
  }).byteSize, 16_777_216);
  const overflow = [...stored, {
    fileOrdinal: 16,
    filePathBytes: utf8("overflow.bin"),
    fileMode: 292 as const,
    fileContent: new Uint8Array([1]),
  }];
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: overflow, expectedDigest: "0".repeat(64), expectedFileCount: 17, expectedByteSize: 16_777_216 }),
    "CORRUPT_STORED_ASSET",
    "#/files/16/fileContent",
  );
});

test("Skill stored raw path bytes, order, topology, metadata, and digest never repair corruption", () => {
  const vector = SKILL_VECTORS[1];
  const token = canonicalSkillVersionV2(callerSkillFiles(vector.rows));
  const valid = storedSkillFiles(vector.rows);
  const envelope = (files: RegistryStoredSkillFileV2[], expectedDigest = token.assetDigest, expectedByteSize = token.byteSize) => ({
    files,
    expectedDigest,
    expectedFileCount: files.length,
    expectedByteSize,
  });
  for (const pathBytes of [new Uint8Array([0xff]), utf8("\ufeffSKILL.md"), utf8("cafe\u0301")]) {
    const files = valid.map((row) => ({ ...row }));
    files[0]!.filePathBytes = pathBytes;
    assertAssetError(
      () => parseStoredSkillVersionV2(envelope(files)),
      "CORRUPT_STORED_ASSET",
      "#/files/0/filePathBytes",
    );
  }
  const duplicate = [
    { ...valid[0]!, fileOrdinal: 0 },
    { ...valid[0]!, fileOrdinal: 1 },
  ];
  assertAssetError(() => parseStoredSkillVersionV2(envelope(duplicate, token.assetDigest, duplicate[0]!.fileContent.byteLength * 2)), "CORRUPT_STORED_ASSET", "#/files/1/filePathBytes");
  const collision = [
    { fileOrdinal: 0, filePathBytes: utf8("SKILL.md"), fileMode: 292 as const, fileContent: fromHex(SKILL_VECTORS[0].rows[0]!.contentHex) },
    { fileOrdinal: 1, filePathBytes: utf8("a/b/c"), fileMode: 292 as const, fileContent: new Uint8Array() },
    { fileOrdinal: 2, filePathBytes: utf8("a/b/d"), fileMode: 292 as const, fileContent: new Uint8Array() },
    { fileOrdinal: 3, filePathBytes: utf8("a/b"), fileMode: 292 as const, fileContent: new Uint8Array() },
  ];
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: collision, expectedDigest: "0".repeat(64), expectedFileCount: 4, expectedByteSize: collision[0]!.fileContent.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/files/3/filePathBytes",
  );
  const badMetadata = storedSkillFiles(SKILL_VECTORS[0].rows);
  badMetadata[0] = { ...badMetadata[0]!, fileContent: utf8("not frontmatter") };
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: badMetadata, expectedDigest: "0".repeat(64), expectedFileCount: 1, expectedByteSize: badMetadata[0]!.fileContent.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/files/0/fileContent",
  );
  assertAssetError(() => parseStoredSkillVersionV2(envelope(valid, "0".repeat(64))), "CORRUPT_STORED_ASSET", "#/expectedDigest");
});

test("Skill stored post-topology root controls keep their fixed aggregate precedence", () => {
  const rootContent = fromHex(SKILL_VECTORS[0].rows[0]!.contentHex);
  const make = (paths: readonly string[], rootMode: 292 | 365 = 292): RegistryStoredSkillFileV2[] => {
    const sorted = [...paths].sort((left, right) => Buffer.compare(utf8(left), utf8(right)));
    return sorted.map((path, fileOrdinal) => ({
      fileOrdinal,
      filePathBytes: utf8(path),
      fileMode: path === "SKILL.md" ? rootMode : 292,
      fileContent: path === "SKILL.md" ? rootContent : new Uint8Array(),
    }));
  };
  for (const ignored of [".gitignore", ".ignore", ".fdignore"]) {
    const files = make([ignored, "SKILL.md"]);
    assertAssetError(
      () => parseStoredSkillVersionV2({ files, expectedDigest: "0".repeat(64), expectedFileCount: files.length, expectedByteSize: rootContent.byteLength }),
      "CORRUPT_STORED_ASSET",
      "#/files",
    );
  }
  const noRoot = make(["a"]);
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: noRoot, expectedDigest: "0".repeat(64), expectedFileCount: 1, expectedByteSize: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );
  const missingRootContent = [{ ...noRoot[0]!, fileContent: new Uint8Array([1]) }];
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: missingRootContent, expectedDigest: "0".repeat(64), expectedFileCount: 1, expectedByteSize: 1 }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );
  const executableRoot = make(["SKILL.md"], 365);
  assertAssetError(
    () => parseStoredSkillVersionV2({ files: executableRoot, expectedDigest: "0".repeat(64), expectedFileCount: 1, expectedByteSize: rootContent.byteLength }),
    "CORRUPT_STORED_ASSET",
    "#/files",
  );
});

test("Tool and Skill provenance are disjoint, forge-proof, property-blind, and module-instance-owned", async () => {
  const tool = canonicalToolManifestV2(toolInputs()[0]);
  const skill = canonicalSkillVersionV2(callerSkillFiles(SKILL_VECTORS[0].rows));
  assertAssetError(() => acceptCanonicalToolManifestV2(skill), "INVALID_ASSET_TOKEN", "#");
  assertAssetError(() => acceptCanonicalSkillVersionV2(tool), "INVALID_ASSET_TOKEN", "#");
  assertAssetError(() => acceptCanonicalToolManifestV2({ ...tool }), "INVALID_ASSET_TOKEN", "#");
  assertAssetError(() => acceptCanonicalSkillVersionV2({ ...skill }), "INVALID_ASSET_TOKEN", "#");
  assertAssetError(() => acceptCanonicalToolManifestV2(Object.create(tool)), "INVALID_ASSET_TOKEN", "#");
  let forgedGets = 0;
  const forged = Object.create(null) as Record<string, unknown>;
  for (const key of ["kind", "manifest", "manifestJson", "assetDigest", "fileCount", "byteSize", "copyManifestJsonBytes"]) {
    Object.defineProperty(forged, key, {
      enumerable: true,
      get: () => { forgedGets += 1; throw new Error("forged getter"); },
    });
  }
  assertAssetError(() => acceptCanonicalToolManifestV2(forged), "INVALID_ASSET_TOKEN", "#");
  const forgedSkill = Object.create(null) as Record<string, unknown>;
  for (const key of [
    "kind",
    "files",
    "assetDigest",
    "fileCount",
    "byteSize",
    "name",
    "description",
    "content",
    "allowedTools",
    "disableModelInvocation",
  ]) {
    Object.defineProperty(forgedSkill, key, {
      enumerable: true,
      get: () => { forgedGets += 1; throw new Error("forged Skill getter"); },
    });
  }
  assertAssetError(() => acceptCanonicalSkillVersionV2(forgedSkill), "INVALID_ASSET_TOKEN", "#");
  assert.equal(forgedGets, 0);
  const originalHas = WeakMap.prototype.has;
  const originalSet = WeakMap.prototype.set;
  try {
    WeakMap.prototype.has = () => true;
    WeakMap.prototype.set = function (): WeakMap<object, unknown> { return this; };
    assertAssetError(() => acceptCanonicalToolManifestV2({}), "INVALID_ASSET_TOKEN", "#");
    assertAssetError(() => acceptCanonicalSkillVersionV2({}), "INVALID_ASSET_TOKEN", "#");
  } finally {
    WeakMap.prototype.has = originalHas;
    WeakMap.prototype.set = originalSet;
  }
  let traps = 0;
  assertAssetError(
    () => acceptCanonicalSkillVersionV2(new Proxy({}, { get() { traps += 1; throw new Error("trap"); } })),
    "INVALID_ASSET_TOKEN",
    "#",
  );
  assert.equal(traps, 0);

  const reopenedTool = parseStoredToolManifestV2({
    manifestJsonBytes: tool.copyManifestJsonBytes(),
    expectedDigest: tool.assetDigest,
    expectedByteSize: tool.byteSize,
  });
  assert.equal(acceptCanonicalToolManifestV2(reopenedTool), reopenedTool);
  const reopenedSkill = parseStoredSkillVersionV2({
    files: storedSkillFiles(SKILL_VECTORS[0].rows),
    expectedDigest: skill.assetDigest,
    expectedFileCount: skill.fileCount,
    expectedByteSize: skill.byteSize,
  });
  assert.equal(acceptCanonicalSkillVersionV2(reopenedSkill), reopenedSkill);

  const foreign = await import(`${new URL("./registry-agent-assets-v2.ts", import.meta.url).href}?foreign=${Date.now()}`);
  const foreignTool = foreign.canonicalToolManifestV2(toolInputs()[0]);
  const foreignSkill = foreign.canonicalSkillVersionV2(callerSkillFiles(SKILL_VECTORS[0].rows));
  assertAssetError(() => acceptCanonicalToolManifestV2(foreignTool), "INVALID_ASSET_TOKEN", "#");
  assertAssetError(() => acceptCanonicalSkillVersionV2(foreignSkill), "INVALID_ASSET_TOKEN", "#");
  for (const operation of [
    () => foreign.acceptCanonicalToolManifestV2(tool),
    () => foreign.acceptCanonicalSkillVersionV2(skill),
  ]) {
    let error: unknown;
    try { operation(); } catch (caught) { error = caught; }
    assert.ok(error instanceof foreign.RegistryAgentAssetV2Error);
    assert.equal((error as RegistryAgentAssetV2Error).name, "RegistryAgentAssetV2Error");
    assert.equal((error as RegistryAgentAssetV2Error).code, "INVALID_ASSET_TOKEN");
    assert.equal((error as RegistryAgentAssetV2Error).path, "#");
  }
});

test("canonicalization is independent of caller Tool property order and Skill file declaration order", () => {
  let state = 0x9e3779b9;
  const random = (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
  const baselineTool = canonicalToolManifestV2(toolInputs()[3]);
  const baselineFiles = callerSkillFiles(SKILL_VECTORS[2].rows);
  const baselineSkill = canonicalSkillVersionV2(baselineFiles);
  for (let iteration = 0; iteration < 64; iteration += 1) {
    const source = toolInputs()[3]!;
    const entries = Object.entries(source.parameters.properties);
    entries.sort(() => (random() & 1) === 0 ? -1 : 1);
    const properties = Object.create(null) as Record<string, unknown>;
    for (const [key, value] of entries) properties[key] = value;
    const required = [...source.parameters.required!].sort(() => (random() & 1) === 0 ? -1 : 1);
    const candidate = { ...source, parameters: { type: "object" as const, properties, required } };
    assert.equal(canonicalToolManifestV2(candidate).assetDigest, baselineTool.assetDigest);

    const shuffled = baselineFiles.slice().sort(() => (random() & 1) === 0 ? -1 : 1);
    assert.equal(canonicalSkillVersionV2(shuffled).assetDigest, baselineSkill.assetDigest);
  }
});

test("captured validation intrinsics survive post-import collection, regex, string, and array prototype poisoning", () => {
  const base = toolInputs()[0]!;
  const shared = { type: "string" };
  const aliasInput = {
    ...base,
    parameters: { type: "object", properties: { a: shared, b: shared } },
  };
  const unknownInput = { ...base, unexpected: true };
  const invalidName = { ...base, name: "BAD" };
  const validSkill = callerSkillFiles(SKILL_VECTORS[0].rows);

  const capture = (operation: () => unknown): unknown => {
    try { return operation(); } catch (error) { return error; }
  };

  const weakSetHas = WeakSet.prototype.has;
  const weakSetAdd = WeakSet.prototype.add;
  let aliasResult: unknown;
  try {
    WeakSet.prototype.has = () => false;
    WeakSet.prototype.add = function (): WeakSet<object> { return this; };
    aliasResult = capture(() => canonicalToolManifestV2(aliasInput));
  } finally {
    WeakSet.prototype.has = weakSetHas;
    WeakSet.prototype.add = weakSetAdd;
  }
  assert.ok(aliasResult instanceof RegistryAgentAssetV2Error);
  assert.equal(aliasResult.path, "#/parameters/properties/b");

  const setHas = Set.prototype.has;
  const setAdd = Set.prototype.add;
  let unknownResult: unknown;
  try {
    Set.prototype.has = () => true;
    Set.prototype.add = function (): Set<unknown> { return this; };
    unknownResult = capture(() => canonicalToolManifestV2(unknownInput));
  } finally {
    Set.prototype.has = setHas;
    Set.prototype.add = setAdd;
  }
  assert.ok(unknownResult instanceof RegistryAgentAssetV2Error);
  assert.equal(unknownResult.path, "#");

  const mapHas = Map.prototype.has;
  const mapGet = Map.prototype.get;
  const mapSet = Map.prototype.set;
  const regexpTest = RegExp.prototype.test;
  const startsWith = String.prototype.startsWith;
  const normalize = String.prototype.normalize;
  let invalidNameResult: unknown;
  let skillResult: unknown;
  try {
    Map.prototype.has = () => false;
    Map.prototype.get = () => undefined;
    Map.prototype.set = function (): Map<unknown, unknown> { return this; };
    RegExp.prototype.test = () => true;
    String.prototype.startsWith = () => false;
    String.prototype.normalize = () => "poisoned";
    invalidNameResult = capture(() => canonicalToolManifestV2(invalidName));
    skillResult = capture(() => canonicalSkillVersionV2(validSkill));
  } finally {
    Map.prototype.has = mapHas;
    Map.prototype.get = mapGet;
    Map.prototype.set = mapSet;
    RegExp.prototype.test = regexpTest;
    String.prototype.startsWith = startsWith;
    String.prototype.normalize = normalize;
  }
  assert.ok(invalidNameResult instanceof RegistryAgentAssetV2Error);
  assert.equal(invalidNameResult.path, "#/name");
  assert.equal((skillResult as { assetDigest?: string }).assetDigest, SKILL_VECTORS[0].digest);

  Object.defineProperty(Object.prototype, "q", { value: 2, configurable: true });
  try {
    assertAssetError(
      () => canonicalSkillVersionV2([{
        path: "SKILL.md",
        mode: 292,
        content: utf8('---\nname: polluted\ndescription: "bad\\q41"\n---\n'),
      }]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
  } finally {
    delete (Object.prototype as Record<string, unknown>).q;
  }

  const byteLengthDescriptor = Object.getOwnPropertyDescriptor(Uint8Array.prototype, "byteLength");
  let toolWithPoisonedLength: unknown;
  let skillWithPoisonedLength: unknown;
  try {
    Object.defineProperty(Uint8Array.prototype, "byteLength", {
      configurable: true,
      get: () => 0,
    });
    toolWithPoisonedLength = capture(() => canonicalToolManifestV2(base));
    skillWithPoisonedLength = capture(() => canonicalSkillVersionV2(validSkill));
  } finally {
    if (byteLengthDescriptor === undefined) delete (Uint8Array.prototype as unknown as Record<string, unknown>).byteLength;
    else Object.defineProperty(Uint8Array.prototype, "byteLength", byteLengthDescriptor);
  }
  assert.equal((toolWithPoisonedLength as { assetDigest?: string }).assetDigest, TOOL_VECTORS[0].digest);
  assert.equal((skillWithPoisonedLength as { assetDigest?: string }).assetDigest, SKILL_VECTORS[0].digest);

  const errorNameDescriptor = Object.getOwnPropertyDescriptor(Error.prototype, "name")!;
  let poisonedErrorResult: unknown;
  try {
    Object.defineProperty(Error.prototype, "name", {
      configurable: true,
      set: () => { throw new Error("poisoned Error.prototype.name"); },
    });
    poisonedErrorResult = capture(() => canonicalToolManifestV2(null));
  } finally {
    Object.defineProperty(Error.prototype, "name", errorNameDescriptor);
  }
  assert.ok(poisonedErrorResult instanceof RegistryAgentAssetV2Error);
  assert.equal(poisonedErrorResult.name, "RegistryAgentAssetV2Error");
  assert.equal(poisonedErrorResult.code, "INVALID_TOOL_MANIFEST");
  assert.equal(poisonedErrorResult.path, "#");
  assert.equal(Object.getOwnPropertyDescriptor(poisonedErrorResult, "code")?.writable, false);
  assert.equal(Object.getOwnPropertyDescriptor(poisonedErrorResult, "path")?.writable, false);

  Object.defineProperty(Object.prototype, Symbol.iterator, {
    configurable: true,
    value: () => { throw new Error("poisoned Object.prototype iterator"); },
  });
  try {
    assert.equal(canonicalToolManifestV2(toolInputs()[1]).assetDigest, TOOL_VECTORS[1].digest);
    assert.equal(canonicalSkillVersionV2(validSkill).assetDigest, SKILL_VECTORS[0].digest);
  } finally {
    delete (Object.prototype as unknown as Record<symbol, unknown>)[Symbol.iterator];
  }

  const arrayIterator = Object.getOwnPropertyDescriptor(Array.prototype, Symbol.iterator)!;
  try {
    Object.defineProperty(Array.prototype, Symbol.iterator, {
      configurable: true,
      value: () => { throw new Error("poisoned Array.prototype iterator"); },
    });
    assert.equal(canonicalToolManifestV2(toolInputs()[1]).assetDigest, TOOL_VECTORS[1].digest);
    assert.equal(canonicalSkillVersionV2(validSkill).assetDigest, SKILL_VECTORS[0].digest);
  } finally {
    Object.defineProperty(Array.prototype, Symbol.iterator, arrayIterator);
  }

  const regexpExec = RegExp.prototype.exec;
  const stringReplace = Object.getOwnPropertyDescriptor(String.prototype, Symbol.replace);
  const arraySpecies = Object.getOwnPropertyDescriptor(Array, Symbol.species)!;
  try {
    RegExp.prototype.exec = () => null;
    Object.defineProperty(String.prototype, Symbol.replace, {
      configurable: true,
      value: () => "---\nname: forged\ndescription: Forged\n---\n",
    });
    Object.defineProperty(Array, Symbol.species, {
      configurable: true,
      get: () => { throw new Error("poisoned Array species"); },
    });
    assertAssetError(() => canonicalToolManifestV2({ ...base, name: "BAD!" }), "INVALID_TOOL_MANIFEST", "#/name");
    assertAssetError(
      () => canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: utf8("not frontmatter") }]),
      "INVALID_SKILL_VERSION",
      "#/0/content",
    );
    assert.equal(canonicalToolManifestV2(toolInputs()[1]).assetDigest, TOOL_VECTORS[1].digest);
    assert.equal(canonicalSkillVersionV2(validSkill).assetDigest, SKILL_VECTORS[0].digest);
  } finally {
    RegExp.prototype.exec = regexpExec;
    if (stringReplace === undefined) delete (String.prototype as unknown as Record<symbol, unknown>)[Symbol.replace];
    else Object.defineProperty(String.prototype, Symbol.replace, stringReplace);
    Object.defineProperty(Array, Symbol.species, arraySpecies);
  }

  let pollutedGetterCalls = 0;
  const accessor = { ...base } as Record<string, unknown>;
  Object.defineProperty(accessor, "name", {
    enumerable: true,
    get: () => { pollutedGetterCalls += 1; return "readme"; },
  });
  Object.defineProperty(Object.prototype, "value", {
    configurable: true,
    get: () => "inherited descriptor value",
  });
  try {
    assertAssetError(() => canonicalToolManifestV2(accessor), "INVALID_TOOL_MANIFEST", "#");
    assert.equal(pollutedGetterCalls, 0);
  } finally {
    delete (Object.prototype as Record<string, unknown>).value;
  }

  const objectGetDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "get");
  const objectSetDescriptor = Object.getOwnPropertyDescriptor(Object.prototype, "set");
  const poisonGetDescriptor = Object.create(null) as PropertyDescriptor;
  poisonGetDescriptor.configurable = true;
  poisonGetDescriptor.value = () => undefined;
  const poisonSetDescriptor = Object.create(null) as PropertyDescriptor;
  poisonSetDescriptor.configurable = true;
  poisonSetDescriptor.value = () => undefined;
  let descriptorPoisonError: unknown;
  try {
    Object.defineProperty(Object.prototype, "get", poisonGetDescriptor);
    Object.defineProperty(Object.prototype, "set", poisonSetDescriptor);
    assert.equal(canonicalToolManifestV2(base).assetDigest, TOOL_VECTORS[0].digest);
    assert.equal(canonicalSkillVersionV2(validSkill).assetDigest, SKILL_VECTORS[0].digest);
    descriptorPoisonError = capture(() => canonicalToolManifestV2(null));
  } finally {
    delete (Object.prototype as Record<string, unknown>).get;
    delete (Object.prototype as Record<string, unknown>).set;
    if (objectGetDescriptor !== undefined) Object.defineProperty(Object.prototype, "get", objectGetDescriptor);
    if (objectSetDescriptor !== undefined) Object.defineProperty(Object.prototype, "set", objectSetDescriptor);
  }
  assert.ok(descriptorPoisonError instanceof RegistryAgentAssetV2Error);
  assert.equal(descriptorPoisonError.name, "RegistryAgentAssetV2Error");
  assert.equal(descriptorPoisonError.code, "INVALID_TOOL_MANIFEST");
  assert.equal(descriptorPoisonError.path, "#");
});

test("primitive string indexing is independent of numeric String prototype pollution", () => {
  const placeholderInput: RegistryToolManifestV2 = {
    name: "placeholder",
    label: "Placeholder",
    description: "Uses one placeholder",
    parameters: {
      type: "object",
      properties: { x: { type: "string" } },
      required: ["x"],
    },
    run: { read: { path: "{{x}}" } },
  };
  const skillDocument = '---\nname: string-poison   # retained comment\ndescription: "\\x41" \nallowed-tools: read\n---\n';
  const skillInput = [{ path: "SKILL.md", mode: 292 as const, content: utf8(skillDocument) }];
  const toolDigest = canonicalToolManifestV2(placeholderInput).assetDigest;
  const skillDigest = canonicalSkillVersionV2(skillInput).assetDigest;
  const numericKeys = ["1", "5", "8", "99"] as const;
  const originals = numericKeys.map((key) => Object.getOwnPropertyDescriptor(String.prototype, key));
  const poisonValues = ["X", "}", "x", " "] as const;
  try {
    for (let index = 0; index < numericKeys.length; index += 1) {
      Object.defineProperty(String.prototype, numericKeys[index]!, {
        configurable: true,
        value: poisonValues[index],
      });
    }
    assert.equal(canonicalToolManifestV2(placeholderInput).assetDigest, toolDigest);
    assert.equal(canonicalSkillVersionV2(skillInput).assetDigest, skillDigest);
    assertAssetError(
      () => canonicalToolManifestV2({
        ...placeholderInput,
        run: { read: { path: "{{x}}}" } },
      }),
      "INVALID_TOOL_MANIFEST",
      "#/run/read/path",
    );
    for (const invalidDocument of [
      '---\nname: invalid\ndescription: "bad\\\n---\n',
      "---\nname: invalid\ndescription: bad#comment\n---\n",
      '---\nname: invalid\ndescription: Invalid\nallowed-tools: " read"\n---\n',
    ]) {
      assertAssetError(
        () => canonicalSkillVersionV2([{ path: "SKILL.md", mode: 292, content: utf8(invalidDocument) }]),
        "INVALID_SKILL_VERSION",
        "#/0/content",
      );
    }
  } finally {
    for (let index = 0; index < numericKeys.length; index += 1) {
      const key = numericKeys[index]!;
      const original = originals[index];
      if (original === undefined) delete (String.prototype as unknown as Record<string, unknown>)[key];
      else Object.defineProperty(String.prototype, key, original);
    }
  }
});

test("dense-array validation ignores inherited numeric Array prototype properties", () => {
  const toolInput = toolInputs()[1]!;
  const skillInput = callerSkillFiles(SKILL_VECTORS[0].rows);
  const emptyRequiredInput: RegistryToolManifestV2 = {
    name: "empty_required",
    label: "Empty required",
    description: "Declares an optional property",
    parameters: {
      type: "object",
      properties: { optional: { type: "string" } },
      required: [],
    },
    run: { read: { path: "literal" } },
  };
  const invalidRequired: unknown[] = [];
  Object.defineProperty(invalidRequired, "extra", {
    enumerable: true,
    value: true,
  });
  const invalidInput = {
    ...emptyRequiredInput,
    parameters: { ...emptyRequiredInput.parameters, required: invalidRequired },
  };
  const toolDigest = canonicalToolManifestV2(toolInput).assetDigest;
  const skillDigest = canonicalSkillVersionV2(skillInput).assetDigest;
  const emptyRequiredDigest = canonicalToolManifestV2(emptyRequiredInput).assetDigest;
  const original = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  try {
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      value: "inherited numeric value",
    });
    assert.equal(canonicalToolManifestV2(toolInput).assetDigest, toolDigest);
    assert.equal(canonicalSkillVersionV2(skillInput).assetDigest, skillDigest);
    assert.equal(canonicalToolManifestV2(emptyRequiredInput).assetDigest, emptyRequiredDigest);
    assertAssetError(
      () => canonicalToolManifestV2(invalidInput),
      "INVALID_TOOL_MANIFEST",
      "#/parameters/required",
    );
  } finally {
    delete (Array.prototype as unknown as Record<string, unknown>)["0"];
    if (original !== undefined) Object.defineProperty(Array.prototype, "0", original);
  }
});

test("failure contexts never inherit Object prototype seen state", () => {
  const toolInput = toolInputs()[0]!;
  const tool = canonicalToolManifestV2(toolInput);
  const skillRows = SKILL_VECTORS[0].rows;
  const skillInput = callerSkillFiles(skillRows);
  const skill = canonicalSkillVersionV2(skillInput);
  const storedTool = {
    manifestJsonBytes: tool.copyManifestJsonBytes(),
    expectedDigest: tool.assetDigest,
    expectedByteSize: tool.byteSize,
  };
  const storedSkill = {
    files: storedSkillFiles(skillRows),
    expectedDigest: skill.assetDigest,
    expectedFileCount: skill.fileCount,
    expectedByteSize: skill.byteSize,
  };
  const original = Object.getOwnPropertyDescriptor(Object.prototype, "seen");
  let inheritedGetterCalls = 0;
  const assertUnchanged = (): void => {
    assert.equal(canonicalToolManifestV2(toolInput).assetDigest, tool.assetDigest);
    assert.equal(parseStoredToolManifestV2(storedTool).assetDigest, tool.assetDigest);
    assert.equal(canonicalSkillVersionV2(skillInput).assetDigest, skill.assetDigest);
    assert.equal(parseStoredSkillVersionV2(storedSkill).assetDigest, skill.assetDigest);
    assertAssetError(
      () => parseStoredToolManifestV2({ ...storedTool, expectedDigest: "0".repeat(64) }),
      "CORRUPT_STORED_ASSET",
      "#/expectedDigest",
    );
  };
  try {
    Object.defineProperty(Object.prototype, "seen", {
      configurable: true,
      value: Object.create(null),
    });
    assertUnchanged();
    Object.defineProperty(Object.prototype, "seen", {
      configurable: true,
      get: () => {
        inheritedGetterCalls += 1;
        return Object.create(null);
      },
    });
    assertUnchanged();
    assert.equal(inheritedGetterCalls, 0);
  } finally {
    delete (Object.prototype as Record<string, unknown>).seen;
    if (original !== undefined) Object.defineProperty(Object.prototype, "seen", original);
  }
});

test("the 1024-file Skill bound stays on one explicit quadratic topology scan", async () => {
  const files: RegistrySkillFileV2Input[] = [{
    path: "SKILL.md",
    mode: 292,
    content: fromHex(SKILL_VECTORS[0].rows[0]!.contentHex),
  }];
  for (let index = 1; index < 1_024; index += 1) {
    files.push({ path: `f${index.toString().padStart(4, "0")}.bin`, mode: 292, content: new Uint8Array() });
  }
  assert.equal(canonicalSkillVersionV2(files).fileCount, 1_024);
  const source = await readFile(new URL("./registry-agent-assets-v2.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /topologyFailureIndex|files\.slice\(0, index \+ 1\)/);
});

test("the runtime export set and error surface are exact", async () => {
  const runtime = await import(`${new URL("./registry-agent-assets-v2.ts", import.meta.url).href}?exports=${Date.now()}`);
  assert.deepEqual(Object.keys(runtime).sort(), [
    "RegistryAgentAssetV2Error",
    "acceptCanonicalSkillVersionV2",
    "acceptCanonicalToolManifestV2",
    "canonicalSkillVersionV2",
    "canonicalToolManifestV2",
    "parseStoredSkillVersionV2",
    "parseStoredToolManifestV2",
  ]);
  for (const [operation, code, path] of [
    [() => canonicalToolManifestV2(null), "INVALID_TOOL_MANIFEST", "#"],
    [() => canonicalSkillVersionV2([]), "INVALID_SKILL_VERSION", "#"],
    [() => parseStoredToolManifestV2(null as never), "CORRUPT_STORED_ASSET", "#"],
    [() => parseStoredSkillVersionV2(null as never), "CORRUPT_STORED_ASSET", "#"],
  ] as const) {
    const error = assertAssetError(operation, code, path);
    assert.deepEqual(Object.keys(error), ["code", "path"]);
    assert.equal(Object.getOwnPropertyDescriptor(error, "name")?.enumerable, false);
    assert.equal(Object.getOwnPropertyDescriptor(error, "name")?.writable, false);
    assert.equal(Object.getOwnPropertyDescriptor(error, "code")?.enumerable, true);
    assert.equal(Object.getOwnPropertyDescriptor(error, "path")?.enumerable, true);
  }
});

test("nonlocal decode, JSON, and hashing runtime failures pass through unchanged", async () => {
  const sentinelKey = `__registryRuntimeSentinel${Date.now()}`;
  const sentinel = new Error("runtime sentinel");
  (globalThis as Record<string, unknown>)[sentinelKey] = sentinel;
  const assertSentinel = (operation: () => unknown): void => {
    let caught: unknown;
    try { operation(); } catch (error) { caught = error; }
    assert.equal(caught, sentinel);
  };
  try {
    const decodeCodec = await instrumentedCodec((source) => replaceExactlyOnce(
      source,
      "const TEXT_DECODER_DECODE = TextDecoder.prototype.decode;",
      `const TEXT_DECODER_DECODE = function () { throw globalThis[${JSON.stringify(sentinelKey)}]; };`,
    ));
    const token = canonicalToolManifestV2(toolInputs()[0]);
    assertSentinel(() => decodeCodec.parseStoredToolManifestV2({
      manifestJsonBytes: token.copyManifestJsonBytes(),
      expectedDigest: token.assetDigest,
      expectedByteSize: token.byteSize,
    }));

    const jsonCodec = await instrumentedCodec((source) => replaceExactlyOnce(
      source,
      "const JSON_PARSE = JSON.parse;",
      `const JSON_PARSE = function () { throw globalThis[${JSON.stringify(sentinelKey)}]; };`,
    ));
    assertSentinel(() => jsonCodec.parseStoredToolManifestV2({
      manifestJsonBytes: token.copyManifestJsonBytes(),
      expectedDigest: token.assetDigest,
      expectedByteSize: token.byteSize,
    }));

    const hashCodec = await instrumentedCodec((source) => replaceExactlyOnce(
      source,
      "function toolDigest(bytes: Uint8Array): string {",
      `function toolDigest(bytes: Uint8Array): string { throw globalThis[${JSON.stringify(sentinelKey)}];`,
    ));
    assertSentinel(() => hashCodec.canonicalToolManifestV2(toolInputs()[0]));

    const skillHashCodec = await instrumentedCodec((source) => replaceExactlyOnce(
      source,
      "function skillDigest(files: readonly OwnedSkillFile[]): string {",
      `function skillDigest(files: readonly OwnedSkillFile[]): string { throw globalThis[${JSON.stringify(sentinelKey)}];`,
    ));
    assertSentinel(() => skillHashCodec.canonicalSkillVersionV2(callerSkillFiles(SKILL_VECTORS[0].rows)));
  } finally {
    delete (globalThis as Record<string, unknown>)[sentinelKey];
  }
});

test("fixed-seed valid corpus matches independent Tool and Skill framing", () => {
  let state = 0x53c0_dec2;
  const random = (): number => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return state >>> 0;
  };
  const scalarValues = ["ASCII", "é", "中", "😀", "\b\t\n\f\r\u0001\\\""];
  for (let iteration = 0; iteration < 96; iteration += 1) {
    const propertyCount = 1 + (random() % 6);
    const properties = Object.create(null) as Record<string, unknown>;
    const names: string[] = [];
    for (let index = 0; index < propertyCount; index += 1) {
      const name = index === 0 && iteration % 12 === 0 ? "__proto__" : `p${index}`;
      names.push(name);
      const kind = (iteration + index) % 4;
      if (kind === 0) properties[name] = { type: "string", enum: [scalarValues[(iteration + index) % scalarValues.length]!] };
      else if (kind === 1) properties[name] = { type: "number", enum: [[5e-324, 1e-7, 1e-6, 1e20, 1e21][(iteration + index) % 5]!] };
      else if (kind === 2) properties[name] = { type: "integer", enum: [iteration % 2 === 0 ? Number.MAX_SAFE_INTEGER : -Number.MAX_SAFE_INTEGER] };
      else properties[name] = { type: "boolean", enum: [iteration % 2 === 0] };
    }
    const required = [...names].reverse();
    const arm = iteration % 3;
    const run: RegistryToolManifestV2["run"] = arm === 0
      ? { exec: { argv: ["cmd", `{{${names[0]}}}`, scalarValues[iteration % scalarValues.length]!], timeout: iteration % 2 === 0 ? 1 : 0xffff_ffff } }
      : arm === 1
        ? { read: { path: `literal/{{${names[0]}}}`, maxLines: iteration % 2 === 0 ? 1 : 0xffff_ffff } }
        : { write: { path: "out/file", content: `value={{${names[0]}}}\n` } };
    const manifest: RegistryToolManifestV2 = {
      name: `corpus_${iteration}`,
      label: `Corpus ${iteration} ${scalarValues[iteration % scalarValues.length]}`,
      description: `Deterministic corpus ${iteration}`,
      parameters: { type: "object", properties: properties as never, required },
      run,
    };
    const referenceJson = independentCanonicalToolJson(manifest);
    const referenceMessage = independentToolMessage(referenceJson);
    const token = canonicalToolManifestV2(manifest);
    assert.equal(token.manifestJson, referenceJson);
    assert.equal(token.byteSize, referenceMessage.byteLength - 36);
    assert.equal(token.assetDigest, digest(referenceMessage));
  }

  for (let iteration = 0; iteration < 48; iteration += 1) {
    const document = skillDocument(
      `corpus-${iteration}`,
      `Skill corpus ${iteration}`,
      iteration % 3 === 0 ? `allowed-tools: read t${iteration}\n` : "",
      iteration % 2 === 0 ? `body ${iteration}\n` : "",
    );
    const files: RegistrySkillFileV2Input[] = [skillRoot(document)];
    for (let index = 0; index < iteration % 5; index += 1) {
      files.push({ path: `dir${index}/f${iteration}.bin`, mode: index % 2 === 0 ? 292 : 365, content: new Uint8Array([iteration, index]) });
    }
    const token = canonicalSkillVersionV2(files);
    const rows: SkillRowVector[] = files
      .map((file) => ({
        pathHex: hex(utf8(file.path)),
        mode: file.mode,
        contentHex: hex(new Uint8Array(file.content)),
      }))
      .sort((left, right) => Buffer.compare(Buffer.from(left.pathHex, "hex"), Buffer.from(right.pathHex, "hex")));
    const message = independentSkillMessage(rows);
    assert.equal(token.assetDigest, digest(message));
    assert.equal(token.fileCount, rows.length);
    assert.equal(token.byteSize, rows.reduce((sum, row) => sum + row.contentHex.length / 2, 0));
  }
});

test("bounded exhaustive permutations of every Tool record and Skill file order are canonical", () => {
  const permutations = <T>(values: readonly T[]): T[][] => {
    if (values.length === 0) return [[]];
    const output: T[][] = [];
    for (let index = 0; index < values.length; index += 1) {
      const head = values[index]!;
      const rest = [...values.slice(0, index), ...values.slice(index + 1)];
      for (const tail of permutations(rest)) output.push([head, ...tail]);
    }
    return output;
  };
  const ordered = (source: Record<string, unknown>, keys: readonly string[]): Record<string, unknown> => {
    const output = Object.create(null) as Record<string, unknown>;
    for (const key of keys) output[key] = source[key];
    return output;
  };
  const t2 = toolInputs()[1]!;
  if (!("exec" in t2.run)) throw new Error("T2 must use exec");
  const baseline = canonicalToolManifestV2(t2);
  const semanticEnumMutation = {
    ...t2,
    parameters: {
      ...t2.parameters,
      properties: {
        ...t2.parameters.properties,
        mode: { type: "string" as const, enum: ["safe", "fast"] },
      },
    },
  };
  const semanticArgvMutation = { ...t2, run: { exec: { ...t2.run.exec, argv: [...t2.run.exec.argv].reverse() } } };
  assert.notDeepEqual(
    canonicalToolManifestV2(semanticEnumMutation).copyManifestJsonBytes(),
    baseline.copyManifestJsonBytes(),
  );
  assert.notDeepEqual(
    canonicalToolManifestV2(semanticArgvMutation).copyManifestJsonBytes(),
    baseline.copyManifestJsonBytes(),
  );
  const root = t2 as unknown as Record<string, unknown>;
  for (const keys of permutations(["name", "label", "description", "parameters", "run"])) {
    assert.equal(canonicalToolManifestV2(ordered(root, keys)).assetDigest, baseline.assetDigest);
  }
  const parameters = t2.parameters as unknown as Record<string, unknown>;
  for (const keys of permutations(["type", "properties", "required"])) {
    assert.equal(canonicalToolManifestV2({ ...t2, parameters: ordered(parameters, keys) } as never).assetDigest, baseline.assetDigest);
  }
  for (const keys of permutations(["mode", "path"])) {
    assert.equal(
      canonicalToolManifestV2({
        ...t2,
        parameters: { ...t2.parameters, properties: ordered(t2.parameters.properties as unknown as Record<string, unknown>, keys) as never },
      }).assetDigest,
      baseline.assetDigest,
    );
  }
  for (const propertyName of ["mode", "path"] as const) {
    const property = t2.parameters.properties[propertyName]! as unknown as Record<string, unknown>;
    const keys = Object.keys(property);
    for (const order of permutations(keys)) {
      assert.equal(
        canonicalToolManifestV2({
          ...t2,
          parameters: {
            ...t2.parameters,
            properties: { ...t2.parameters.properties, [propertyName]: ordered(property, order) as never },
          },
        }).assetDigest,
        baseline.assetDigest,
      );
    }
  }
  const exec = t2.run.exec as unknown as Record<string, unknown>;
  for (const keys of permutations(["argv", "cwd", "timeout"])) {
    assert.equal(canonicalToolManifestV2({ ...t2, run: { exec: ordered(exec, keys) as never } }).assetDigest, baseline.assetDigest);
  }
  const t3 = toolInputs()[2]!;
  if (!("write" in t3.run)) throw new Error("T3 must use write");
  const t3Digest = canonicalToolManifestV2(t3).assetDigest;
  const write = t3.run.write as unknown as Record<string, unknown>;
  for (const keys of permutations(["path", "content"])) {
    assert.equal(canonicalToolManifestV2({ ...t3, run: { write: ordered(write, keys) as never } }).assetDigest, t3Digest);
  }
  const t5 = toolInputs()[4]!;
  if (!("read" in t5.run)) throw new Error("T5 must use read");
  const t5Digest = canonicalToolManifestV2(t5).assetDigest;
  const read = t5.run.read as unknown as Record<string, unknown>;
  for (const keys of permutations(["path", "maxLines"])) {
    assert.equal(canonicalToolManifestV2({ ...t5, run: { read: ordered(read, keys) as never } }).assetDigest, t5Digest);
  }
  for (const keys of permutations(Object.keys(t5.parameters.properties))) {
    assert.equal(
      canonicalToolManifestV2({
        ...t5,
        parameters: { ...t5.parameters, properties: ordered(t5.parameters.properties as unknown as Record<string, unknown>, keys) as never },
      }).assetDigest,
      t5Digest,
    );
  }

  const invalidProperty = {
    type: "string",
    description: "Invalid insertion permutation",
    enum: ["fast"],
    unexpected: true,
  } as Record<string, unknown>;
  for (const keys of permutations(Object.keys(invalidProperty))) {
    const candidate = {
      ...t2,
      parameters: {
        ...t2.parameters,
        properties: {
          ...t2.parameters.properties,
          mode: ordered(invalidProperty, keys),
        },
      },
    };
    assertAssetError(
      () => canonicalToolManifestV2(candidate as never),
      "INVALID_TOOL_MANIFEST",
      "#/parameters/properties/mode",
    );
  }

  for (const keys of permutations(["name", "label", "description", "parameters", "run"]).slice(0, 8)) {
    const invalid = ordered({ ...root, name: "BAD!", label: "" }, keys);
    assertAssetError(() => canonicalToolManifestV2(invalid), "INVALID_TOOL_MANIFEST", "#/name");
  }
  const skillFiles = callerSkillFiles(SKILL_VECTORS[2].rows);
  const skillDigest = canonicalSkillVersionV2(skillFiles).assetDigest;
  for (const order of permutations(skillFiles)) {
    assert.equal(canonicalSkillVersionV2(order).assetDigest, skillDigest);
  }
});

test("the production codec import graph remains pure and self-contained", async () => {
  const source = await readFile(new URL("./registry-agent-assets-v2.ts", import.meta.url), "utf8");
  const imports = [...source.matchAll(/^import .* from "([^"]+)";/gm)].map((match) => match[1]);
  assert.deepEqual(imports, ["node:crypto", "node:util"]);
  assert.doesNotMatch(source, /from "\.\//);
  assert.equal(source.includes("agent-platform/tool-manifest/" + "v1"), false);
  for (const rejectedDigest of [
    "d459df47c34c9a5f14b2f6954030bdbfe4d9c5141141ae81620c03c52fab492c",
    "81eb462de7f95d63759dff9200e1df1eb365933f5c9fd4c8146bd7a78366b25b",
  ]) {
    assert.equal(source.includes(rejectedDigest), false);
  }
  const forbiddenImports = [
    "node:" + "fs",
    "node:" + "net",
    "node:" + "http",
    "node:" + "https",
    "better-" + "sqlite3",
    "sqlite3",
    "manifest-" + "tools",
    "platform-" + "registry",
    "resolved-agent-" + "assets",
    "sqlite-schema-" + "sql",
  ];
  for (const specifier of forbiddenImports) assert.equal(imports.includes(specifier), false, specifier);
  const resolved = await build({
    entryPoints: [fileURLToPath(new URL("./registry-agent-assets-v2.ts", import.meta.url))],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    metafile: true,
    logLevel: "silent",
  });
  const resolvedInputs = Object.keys(resolved.metafile.inputs);
  assert.equal(resolvedInputs.length, 1, "the codec resolves no local transitive module");
  assert.equal(resolvedInputs[0]!.endsWith("registry-agent-assets-v2.ts"), true);
  const resolvedImports = Object.values(resolved.metafile.outputs)
    .flatMap((output) => output.imports)
    .map(({ path }) => path)
    .sort();
  assert.deepEqual(resolvedImports, ["node:crypto", "node:util"]);
  const decodeStart = source.indexOf("function decodeUtf8(");
  const decodeEnd = source.indexOf("\n}\n\nfunction u32be(", decodeStart);
  assert.ok(decodeStart >= 0 && decodeEnd > decodeStart);
  const decodeSource = source.slice(decodeStart, decodeEnd);
  assert.match(source, /const TYPE_ERROR_PROTOTYPE = TypeError\.prototype;/);
  assert.match(decodeSource, /OBJECT_GET_PROTOTYPE_OF\(error\) !== TYPE_ERROR_PROTOTYPE/);
  assert.match(decodeSource, /throw error;/);
});
