import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const annexPath = resolve(
  repositoryRoot,
  "docs/research/stage-04-package-b-source-and-test-literal-annex-20260905.md",
);
const outputRoot = "/tmp/agent-platform-stage4-annex-20260908-01/runtime-full";
const annex = readFileSync(annexPath, "utf8");
const heading = /^### (\d+)\/(\d+) `([^`]+)`\n\nSHA-256 `([0-9a-f]{64})`; (\d+) LF \/ ([\d,]+) bytes\.\n\n```[^\n]*\n/gmu;
const matches = [...annex.matchAll(heading)];

if (matches.length !== 24) throw new Error(`expected 24 postimages, found ${matches.length}`);

for (const [index, match] of matches.entries()) {
  const ordinal = Number(match[1]);
  const total = Number(match[2]);
  const path = match[3];
  const expectedSha = match[4];
  const expectedLines = Number(match[5]);
  const expectedBytes = Number(match[6].replaceAll(",", ""));
  if (ordinal !== index + 1 || total !== matches.length) {
    throw new Error(`non-dense annex ordinal at ${path}`);
  }
  const bodyAt = match.index + match[0].length;
  const closeAt = annex.indexOf("\n```\n", bodyAt);
  if (closeAt < 0) throw new Error(`missing closing fence for ${path}`);
  const bytes = Buffer.from(`${annex.slice(bodyAt, closeAt)}\n`, "utf8");
  const actualSha = createHash("sha256").update(bytes).digest("hex");
  const actualLines = bytes.toString("utf8").split("\n").length - 1;
  if (actualSha !== expectedSha || actualLines !== expectedLines || bytes.byteLength !== expectedBytes) {
    throw new Error(`annex block metrics differ for ${path}`);
  }
  const target = resolve(outputRoot, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, bytes);
}

const supersededCarrier = resolve(
  outputRoot,
  "src/platform/registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts",
);
if (existsSync(supersededCarrier)) unlinkSync(supersededCarrier);

process.stdout.write(`${outputRoot}\n${matches.length} verified postimages\n`);
