import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const FORBIDDEN_STAGE_5_MARKERS = [
  "RegistryAgentCreateConfiguredWriteRoleV12",
  "RegistryPolicyGrantConfiguredWriteRoleV12",
  "RegistryAgentCreateWriterV12",
  "RegistryPolicyGrantWriterV12",
  "createRegistryAgentCreateVerticalV12",
  "createRegistryPolicyGrantVerticalV12",
  "createRegistryAdminPolicyAuthorityWiringV12",
];
// Runtime value exports are a second defence derived from the source-marker sentinels.
const FORBIDDEN_STAGE_5_VALUE_EXPORTS = FORBIDDEN_STAGE_5_MARKERS.filter((marker) =>
  marker.startsWith("createRegistry"));
const PLATFORM_DIR = dirname(fileURLToPath(import.meta.url));
const RUNTIME_DIR = resolve(PLATFORM_DIR, "../..");
const SOURCE_DIR = join(RUNTIME_DIR, "src");
const BOUNDARY_TEST_PATH = relative(RUNTIME_DIR, fileURLToPath(import.meta.url));

// These seven sentinels are the finite named Stage-5 boundary for this stage. The oracle scans every
// retained TypeScript source (excluding its own definition) and witnesses each name in an excluded provider.

function apiSource(): string {
  return readFileSync(fileURLToPath(new URL("./registry-admin-policy-v12.ts", import.meta.url)), "utf8");
}

function schemaSource(): string {
  return readFileSync(fileURLToPath(new URL("./registry-admin-policy-v12-schema.ts", import.meta.url)), "utf8");
}

function retainedSources(directory: string): string[] {
  const result: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...retainedSources(absolute));
    else if (/\.tsx?$/.test(entry.name)) {
      const file = relative(RUNTIME_DIR, absolute).split("/").join("/");
      if (file !== BOUNDARY_TEST_PATH) result.push(file);
    }
  }
  return result.sort();
}

test("Stage 1 RED rejects concrete Stage-5 R providers and assembly", async () => {
  assert.equal(FORBIDDEN_STAGE_5_MARKERS.length, 7);
  const oracleSource = readFileSync(fileURLToPath(import.meta.url), "utf8");
  for (const marker of FORBIDDEN_STAGE_5_MARKERS) {
    assert.equal(oracleSource.split(marker).length - 1, 1, `boundary oracle sentinel must occur exactly once: ${marker}`);
  }
  const api = apiSource();
  const firstForbidden = FORBIDDEN_STAGE_5_MARKERS.find((marker) => api.includes(marker));
  assert.equal(firstForbidden, undefined, "Stage 1 API contains deferred Stage-5 marker: " + (firstForbidden ?? "unknown"));
  const schema = schemaSource();
  const schemaForbidden = FORBIDDEN_STAGE_5_MARKERS.find((marker) => schema.includes(marker));
  assert.equal(schemaForbidden, undefined, "Stage 1 schema contains deferred Stage-5 marker: " + (schemaForbidden ?? "unknown"));
  const excluded = new Set((JSON.parse(readFileSync(join(RUNTIME_DIR, "tsconfig.json"), "utf8")) as { exclude: string[] }).exclude);
  const excludedSources = [...excluded].map((file) => readFileSync(join(RUNTIME_DIR, file), "utf8"));
  for (const marker of FORBIDDEN_STAGE_5_MARKERS) {
    assert.equal(excludedSources.some((source) => source.includes(marker)), true, `excluded Stage-5 marker witness: ${marker}`);
  }
  const retainedMarkerHits = retainedSources(SOURCE_DIR)
    .filter((file) => !excluded.has(file))
    .flatMap((file) => FORBIDDEN_STAGE_5_MARKERS
      .filter((marker) => readFileSync(join(RUNTIME_DIR, file), "utf8").includes(marker))
      .map((marker) => `${file}: ${marker}`));
  assert.deepEqual(retainedMarkerHits, [], `retained production marker scan: ${retainedMarkerHits.join(", ")}`);
  const module = await import("./registry-admin-policy-v12.ts");
  for (const name of FORBIDDEN_STAGE_5_VALUE_EXPORTS) {
    assert.equal(name in module, false, "Stage 1 API exports deferred Stage-5 symbol: " + name);
  }
});

test("Stage 1 API postimage has the required terminal pure-capability boundary", () => {
  const source = apiSource();
  // The pre-GREEN source intentionally contains deferred markers; the dedicated RED above owns that one
  // failure reason. Once those markers are gone, enforce that the terminal facade is the final export.
  if (FORBIDDEN_STAGE_5_MARKERS.some((marker) => source.includes(marker))) return;
  const terminal = "export function createRegistrySessionCreateHandleAuthorityV12(";
  const terminalStart = source.lastIndexOf(`\n${terminal}`);
  assert.notEqual(terminalStart, -1);
  const suffix = source.slice(terminalStart + 1);
  assert.equal(suffix.includes("\nexport "), false);
  assert.match(suffix, /export function createRegistrySessionCreateHandleAuthorityV12\([\s\S]*\n\}\n$/u);
});
