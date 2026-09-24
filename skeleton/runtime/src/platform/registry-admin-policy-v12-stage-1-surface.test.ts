import assert from "node:assert/strict";
import { existsSync, globSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { API as TypeScriptApi } from "typescript/unstable/sync";

import * as registryApi from "./registry-admin-policy-v12.ts";
import * as registrySchema from "./registry-admin-policy-v12-schema.ts";

const PLATFORM_DIR = dirname(fileURLToPath(import.meta.url));
const RUNTIME_DIR = resolve(PLATFORM_DIR, "../..");
const SOURCE_DIR = join(RUNTIME_DIR, "src");
const TSCONFIG_PATH = join(RUNTIME_DIR, "tsconfig.json");
const PACKAGE_PATH = join(RUNTIME_DIR, "package.json");
const API_PATH = join(SOURCE_DIR, "platform/registry-admin-policy-v12.ts");
const EXPECTED_SCHEMA_EXPORTS = [
  "REGISTRY_ACTOR_AUDIT_ACTIONS_V12",
  "REGISTRY_ACTOR_FACT_ACTIONS_V12",
  "REGISTRY_ACTOR_FACT_KINDS_V12",
  "REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT",
  "REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS",
  "REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12",
  "REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12",
  "RegistryAdminPolicyV12SchemaError",
  "assertRegistryAdminPolicyV12Schema",
] as const;
const STAGE_1_SCRIPT = [
  "src/platform/registry-admin-policy-v12-schema.test.ts",
  "src/platform/registry-admin-policy-v12-random-id.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-surface.test.ts",
] as const;
// Exact Stage-4 extension of the retained Stage-1 compilation boundary; no runtime API change.
const EXPECTED_EXCLUDED_PATHS = [
  "src/deployment-binding-authority-v4-schema.test.ts",
  "src/deployment-binding-authority-v4-schema.ts",
  "src/deployment-binding-file-repair-v4.test.ts",
  "src/deployment-binding-file-v4.ts",
  "src/deployment-binding-repair-v4.ts",
  "src/deployment-binding-v4-authority.test.ts",
  "src/deployment-binding-v4-authority.ts",
  "src/deployment-binding-v4.test.ts",
  "src/deployment-binding-v4.ts",
  "src/mutation-link-authority-schema-v12.test.ts",
  "src/mutation-link-authority-schema-v12.ts",
  "src/platform/assertion-consumption-v12-cross-driver.test.ts",
  "src/platform/assertion-consumption-v12.ts",
  "src/platform/canonical-final-v12-model-profile.test.ts",
  "src/platform/canonical-final-v12-model-profile.ts",
  "src/platform/control-plane-publication-kernel.test.ts",
  "src/platform/final-v12-active-physical-position.test.ts",
  "src/platform/final-v12-active-position-manifest.test.ts",
  "src/platform/final-v12-active-position-manifest.ts",
  "src/platform/final-v12-active-upstream-position.test.ts",
  "src/platform/final-v12-p-parent-schema.test.ts",
  "src/platform/final-v12-temporal-owner-real-parent.test.ts",
  "src/platform/final-v12-unknown-commit-temporal-carrier.test.ts",
  "src/platform/final-v12-unknown-commit-temporal-carrier.ts",
  "src/platform/ordinary-admin-mutation-purposes-v12-real-parent-test-support.ts",
  "src/platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts",
  "src/platform/ordinary-admin-mutation-purposes-v12-schema.test.ts",
  "src/platform/registry-admin-policy-v12-agent-create-sqlite.test.ts",
  "src/platform/registry-admin-policy-v12-agent-create-sqlite.ts",
  "src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts",
  "src/platform/registry-admin-policy-v12-aggregate-reopen.ts",
  "src/platform/registry-admin-policy-v12-authority-wiring.test.ts",
  "src/platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts",
  "src/platform/registry-admin-policy-v12-conversation-policy-sqlite.ts",
  "src/platform/registry-admin-policy-v12-dev-preview.test.ts",
  "src/platform/registry-admin-policy-v12-dev-preview.ts",
  "src/platform/registry-admin-policy-v12-kernel.test.ts",
  "src/platform/registry-admin-policy-v12-live-reader-sqlite.test.ts",
  "src/platform/registry-admin-policy-v12-live-reader-sqlite.ts",
  "src/platform/registry-admin-policy-v12-local-kernel.ts",
  "src/platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts",
  "src/platform/registry-admin-policy-v12-local-reopen-sqlite.ts",
  "src/platform/registry-admin-policy-v12-mainline-test-support.test.ts",
  "src/platform/registry-admin-policy-v12-mainline-test-support.ts",
  "src/platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts",
  "src/platform/registry-admin-policy-v12-policy-grants-sqlite.ts",
  "src/platform/registry-admin-policy-v12-production-assembly.test.ts",
  "src/platform/registry-admin-policy-v12-production-assembly.ts",
  "src/platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
  "src/platform/registry-admin-policy-v12-production-runtime.test.ts",
  "src/platform/registry-admin-policy-v12-production-runtime.ts",
  "src/platform/registry-admin-policy-v12-session-create-sqlite.test.ts",
  "src/platform/registry-admin-policy-v12-session-create-sqlite.ts",
  "src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts",
  "src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts",
  "src/platform/registry-agent-assets-v12-operations.test.ts",
  "src/platform/registry-agent-assets-v12-operations.ts",
  "src/platform/registry-agent-configuration-v12-operations.test.ts",
  "src/platform/registry-agent-configuration-v12-operations.ts",
  "src/platform/registry-configuration-v2.test.ts",
  "src/platform/registry-model-only-message-preview-v12.test.ts",
  "src/platform/registry-model-only-message-preview-v12.ts",
  "src/platform/registry-v7-replacement-exclusion.test.ts",
  "src/platform/sandbox-profile-v1.test.ts",
  "src/platform/session-authority-composition-v12-draft.test.ts",
  "src/platform/session-authority-schema-facade-v12.test.ts",
  "src/platform/session-authority-v12-cross-guards.ts",
  "src/platform/session-authority-v12-layout-reopen.test.ts",
  "src/platform/session-authority-v12-real-session-test-support.ts",
  "src/platform/session-capture-claim-recovery-v12.test.ts",
  "src/platform/session-capture-expiry-v12-commit.test.ts",
  "src/platform/session-capture-restored-claim-v12.test.ts",
  "src/platform/session-claim-purpose-v12-blocker-reverse.test.ts",
  "src/platform/session-claim-purpose-v12-capture-recovery.test.ts",
  "src/platform/session-claim-purpose-v12-capture-test-support.ts",
  "src/platform/session-claim-purpose-v12-commit-prefix.test.ts",
  "src/platform/session-claim-purpose-v12-declaration.test.ts",
  "src/platform/session-claim-purpose-v12-fleet-test-support.ts",
  "src/platform/session-claim-purpose-v12-restore-birth.test.ts",
  "src/platform/session-claim-purpose-v12-secondary-owner.test.ts",
  "src/platform/session-claim-purpose-v12-terminal.test.ts",
  "src/platform/session-claim-recovery-v12-test-support.ts",
  "src/platform/session-commit-state-v12-declaration.test.ts",
  "src/platform/session-context-v1.test.ts",
  "src/platform/session-effect-outbox-v12-operations.ts",
  "src/platform/session-execution-v12-real-parent-test-support.ts",
  "src/platform/session-execution-v12-schema-cross-driver.test.ts",
  "src/platform/session-execution-v12-schema.test.ts",
  "src/platform/session-execution-v12-schema.ts",
  "src/platform/session-fleet-cleanup-v12-multi-member.test.ts",
  "src/platform/session-fleet-cleanup-v12-terminal.test.ts",
  "src/platform/session-fleet-down-v12-captured-terminal.test.ts",
  "src/platform/session-fleet-down-v12-loss-terminal.test.ts",
  "src/platform/session-fleet-down-v12-multi-member.test.ts",
  "src/platform/session-fleet-rotate-v12-drain.test.ts",
  "src/platform/session-fleet-rotate-v12-recovery.test.ts",
  "src/platform/session-fleet-rotate-v12-shared-probe-test-support.ts",
  "src/platform/session-fleet-rotate-v12-terminal-test-support.ts",
  "src/platform/session-fleet-rotate-v12-test-support.ts",
  "src/platform/session-fleet-up-v12-first-graph.test.ts",
  "src/platform/session-fleet-up-v12-multi-member.test.ts",
  "src/platform/session-genesis-v12-binding-last.test.ts",
  "src/platform/session-genesis-v12-real-parent-test-support.ts",
  "src/platform/session-genesis-v12.test.ts",
  "src/platform/session-genesis-v12.ts",
  "src/platform/session-interaction-event-v12-schema.ts",
  "src/platform/session-interaction-v12-real-parent-test-support.ts",
  "src/platform/session-lifecycle-v12-birth-authority.test.ts",
  "src/platform/session-lifecycle-v12-declaration.test.ts",
  "src/platform/session-lifecycle-v12-failed-recovery-lease.test.ts",
  "src/platform/session-lifecycle-v12-failed-recovery.test.ts",
  "src/platform/session-lifecycle-v12-real-parent-test-support.ts",
  "src/platform/session-lifecycle-v12-reconciliation-real-parent.test.ts",
  "src/platform/session-lifecycle-v12-recovery-lease.test.ts",
  "src/platform/session-lifecycle-v12-schema.ts",
  "src/platform/session-lifecycle-v12-state-authority.test.ts",
  "src/platform/session-lifecycle-v12-transition-authority.test.ts",
  "src/platform/session-local-retirement-v12-birth.test.ts",
  "src/platform/session-local-retirement-v12-capture.test.ts",
    "src/platform/session-local-retirement-v12-recovery-test-support.ts",
  "src/platform/session-mutation-v12-birth-authority.test.ts",
  "src/platform/session-mutation-v12-birth-predicates.test.ts",
  "src/platform/session-mutation-v12-parent-contract.test.ts",
  "src/platform/session-mutation-v12-schema.ts",
  "src/platform/session-proof-ledger-v12-schema-cross-driver.test.ts",
  "src/platform/session-proof-ledger-v12-schema.test.ts",
  "src/platform/session-restore-v12-concurrency.test.ts",
  "src/platform/session-retirement-v12-declaration.test.ts",
  "src/platform/session-retirement-v12-schema.ts",
  "src/platform/session-route-v12-currentness-predicates.test.ts",
  "src/platform/session-route-v12-member-declaration.test.ts",
  "src/platform/session-route-v12-pointer-predicates.test.ts",
  "src/platform/session-route-v12-schema.ts",
  "src/platform/session-route-v12-scope-declaration.test.ts",
  "src/platform/session-runtime-producer-v12-bridge.ts",
  "src/platform/session-scope-claim-v12-birth.test.ts",
  "src/platform/session-source-parents-v12-cross-driver.test.ts",
  "src/platform/session-startup-v12-declaration.test.ts",
  "src/platform/session-startup-v12-schema.ts",
  "src/platform/session-transcript-action-v12-codec.ts",
  "src/platform/session-transcript-action-v12-cross-driver.test.ts",
  "src/platform/session-transcript-action-v12-operations.ts",
  "src/platform/session-transcript-action-v12-schema.ts",
  "src/platform/session-transcript-action-v12.test.ts",
  "src/platform/session-tree-navigation-v12-schema.ts",
  "src/platform/session-workspace-v12-allocation-guards.test.ts",
  "src/platform/session-workspace-v12-declaration.test.ts",
  "src/platform/session-workspace-v12-proof-authority.test.ts",
  "src/platform/session-workspace-v12-proof-settlement.test.ts",
  "src/platform/session-workspace-v12-schema.ts",
  "src/registry-web-bounded-responses-provider.ts",
  "src/registry-web-message-adapter.test.ts",
  "src/registry-web-message-adapter.ts",
  "src/registry-web-message-service.test.ts",
  "src/registry-web-message-service.ts",
  "src/registry-web-model-runner.test.ts",
  "src/registry-web-model-runner.ts",
  "src/registry-web-server.test.ts",
  "src/registry-web-server.ts",
  "src/rotate-authority-schema-v12.test.ts",
  "src/rotate-authority-schema-v12.ts",
  "src/rotate-authority-v12-real-parent-behavior.test.ts",
  "src/rotate-authority-v12-real-parent-declaration.test.ts",
  "src/rotate-authority-v12-session-composition.test.ts",
  "src/scope-claim-recovery-authority-schema-v12.ts",
  "src/scope-claim-recovery-v12-real-parent-behavior.test.ts",
  "src/scope-claim-recovery-v12-retention.test.ts",
  "src/scope-command-authority-schema-v12.test.ts",
  "src/scope-command-authority-schema-v12.ts",
  "src/scope-command-authority-v12-real-parent-declaration.test.ts",
  "src/scope-command-rotate-composition-schema-v12.ts",
  "src/stage-03-intended-red.test.ts",
  "src/stage-03-owner-boundary.test.ts",
  "src/stage-04-intended-red.test.ts",
  "src/stage-04-owner-boundary.test.ts",
  "src/tool-execution-surface-owner.test.ts",
  "src/web.ts"
] as const;

function allTypeScriptFiles(directory: string): string[] {
  const result: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) result.push(...allTypeScriptFiles(absolute));
    else if (/\.tsx?$/.test(entry.name)) result.push(relative(RUNTIME_DIR, absolute));
  }
  return result.sort();
}

function relativeImportTargets(source: string): string[] {
  const targets: string[] = [];
  const expression = /(?:from\s*|import\s*\(\s*)["']([^"']+)["']/gu;
  for (const match of source.matchAll(expression)) {
    const target = match[1];
    if (target?.startsWith(".")) targets.push(target);
  }
  return targets;
}

function resolveTypeScriptImport(file: string, target: string): string | undefined {
  const absolute = resolve(RUNTIME_DIR, dirname(file), target);
  for (const candidate of [absolute, `${absolute}.ts`, `${absolute}.tsx`, join(absolute, "index.ts")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return relative(RUNTIME_DIR, candidate);
  }
  return undefined;
}

function typeScriptProgramFiles(entry: string): string[] {
  const absoluteEntry = join(RUNTIME_DIR, entry);
  assert.equal(existsSync(absoluteEntry), true, `missing TypeScript entry: ${entry}`);
  const api = new TypeScriptApi();
  const snapshot = api.updateSnapshot({ openFiles: [absoluteEntry] });
  try {
    const project = snapshot.getDefaultProjectForFile(absoluteEntry);
    assert.ok(project, `missing TypeScript project for ${entry}`);
    return project.program.getSourceFileNames()
      .map((file) => relative(RUNTIME_DIR, file).split("/").join("/"))
      .filter((file) => file.startsWith("src/"))
      .sort();
  } finally {
    snapshot.dispose();
    api.close();
  }
}

test("Stage 1 exclusion manifest is literal, complete, and present", () => {
  const tsconfig = JSON.parse(readFileSync(TSCONFIG_PATH, "utf8")) as {
    compilerOptions?: Record<string, unknown>;
    exclude?: unknown;
  };
  assert.equal(Object.prototype.hasOwnProperty.call(tsconfig.compilerOptions ?? {}, "paths"), false, "compilerOptions paths must be absent");
  assert.equal(Object.prototype.hasOwnProperty.call(tsconfig.compilerOptions ?? {}, "baseUrl"), false, "compilerOptions baseUrl must be absent");
  assert.ok(Array.isArray(tsconfig.exclude));
  const excluded = tsconfig.exclude as unknown[];
  assert.deepEqual(excluded, EXPECTED_EXCLUDED_PATHS);
  assert.equal(excluded.length, 177);
  assert.equal(excluded.every((entry) => typeof entry === "string" && !/[*!?[\]]/u.test(entry)), true);
  assert.equal(new Set(excluded).size, excluded.length);
  for (const entry of excluded) {
    assert.equal(typeof entry, "string");
    if (typeof entry !== "string") continue;
    assert.equal(existsSync(join(RUNTIME_DIR, entry)), true, `missing excluded path: ${entry}`);
  }
  const inventory = allTypeScriptFiles(SOURCE_DIR);
  const retained = inventory.filter((file) => !excluded.includes(file));
  assert.equal(inventory.length, 326);
  assert.equal(retained.length, 149);
  assert.equal(new Set([...excluded, ...retained]).size, inventory.length);
});

test("retained TypeScript files have no static or dynamic import edge into excluded files", () => {
  const tsconfig = JSON.parse(readFileSync(TSCONFIG_PATH, "utf8")) as { exclude: string[] };
  const excluded = new Set(tsconfig.exclude);
  const violations: string[] = [];
  for (const file of allTypeScriptFiles(SOURCE_DIR)) {
    if (excluded.has(file)) continue;
    const source = readFileSync(join(RUNTIME_DIR, file), "utf8");
    for (const target of relativeImportTargets(source)) {
      const resolved = resolveTypeScriptImport(file, target);
      if (resolved !== undefined && excluded.has(resolved)) violations.push(`${file} -> ${resolved}`);
    }
  }
  assert.deepEqual(violations, [], `relative import closure: ${violations.join(", ")}`);
  // `getDefaultProjectForFile(...).program` is the complete strict tsconfig program, not only the root's direct imports.
  const runtimeProgramFiles = typeScriptProgramFiles("src/platform/registry-admin-policy-v12.ts");
  const runtimeApiSource = readFileSync(API_PATH, "utf8");
  assert.match(
    runtimeApiSource,
    /from\s+["']\.\/registry-admin-policy-v12-schema\.ts["']/u,
    "runtime API must import registry-admin-policy-v12-schema.ts",
  );
  const webProgramFiles = typeScriptProgramFiles("src/registry-web-app/src/main.tsx");
  assert.equal(
    runtimeProgramFiles.includes("src/platform/registry-admin-policy-v12-schema.ts"),
    true,
    "Runtime TypeScript closure must retain registry-admin-policy-v12-schema.ts",
  );
  const expectedRetainedProgramFiles = allTypeScriptFiles(SOURCE_DIR).filter(
    (file) => !EXPECTED_EXCLUDED_PATHS.includes(file as (typeof EXPECTED_EXCLUDED_PATHS)[number]),
  );
  assert.deepEqual(
    runtimeProgramFiles.filter((file) => file.startsWith("src/")),
    expectedRetainedProgramFiles,
    "full tsconfig program must equal the frozen retained TypeScript set",
  );
  assert.equal(
    webProgramFiles.includes("src/registry-web-wire-limits.ts"),
    true,
    "Web TypeScript closure must retain registry-web-wire-limits.ts",
  );
  const programViolations = [
    ...runtimeProgramFiles.filter((file) => excluded.has(file)).map((file) => `runtime: ${file}`),
    ...webProgramFiles.filter((file) => excluded.has(file)).map((file) => `web: ${file}`),
  ];
  assert.deepEqual(programViolations, [], `full tsconfig program reaches excluded path: ${programViolations.join(", ")}`);
});

test("Stage 1 package entry names every test and no wildcard reaches an excluded path", () => {
  const packageJson = JSON.parse(readFileSync(PACKAGE_PATH, "utf8")) as { scripts?: Record<string, string> };
  const scripts = packageJson.scripts ?? {};
  assert.equal(Object.prototype.hasOwnProperty.call(packageJson, "imports"), false, "runtime package imports mappings must be absent");
  assert.equal(Object.prototype.hasOwnProperty.call(packageJson, "exports"), false, "runtime package exports mappings must be absent");
  const stageScript = scripts["registry-admin-policy-v12-stage-1"] ?? "";
  for (const path of STAGE_1_SCRIPT) {
    assert.equal(stageScript.includes(path), true, `missing Stage-1 test entry: ${path}`);
    assert.equal(existsSync(join(RUNTIME_DIR, path)), true, `missing Stage-1 test path: ${path}`);
  }
  assert.equal((stageScript.match(/src\/[^ ]+\.test\.ts/gu) ?? []).length, STAGE_1_SCRIPT.length);
  const excluded = new Set((JSON.parse(readFileSync(TSCONFIG_PATH, "utf8")) as { exclude: string[] }).exclude);
  for (const [name, command] of Object.entries(scripts)) {
    for (const wildcard of command.match(/src\/[^ ]*[*?\[][^ ]*/gu) ?? []) {
      const expanded = globSync(wildcard, { cwd: RUNTIME_DIR });
      assert.equal(expanded.some((entry) => excluded.has(entry)), false, `${name} wildcard reaches excluded path`);
    }
  }
  const runnerConfigCandidates = globSync("**/{vitest,jest,playwright,mocha}.config.{js,ts,mjs,cjs}", {
    cwd: RUNTIME_DIR,
  }).filter((entry) => !entry.startsWith("node_modules/"));
  assert.deepEqual(
    runnerConfigCandidates,
    [],
    `test runner config must be absent or explicitly audited: ${runnerConfigCandidates.join(", ")}`,
  );
  assert.equal(existsSync(join(RUNTIME_DIR, "src/registry-web-wire-limits.ts")), true);
});

test("Stage 1 runtime API export surface and terminal order are exact", () => {
  assert.deepEqual(Object.keys(registryApi).sort(), [
    "RegistryWriterErrorV12",
    "createRegistrySessionCreateHandleAuthorityV12",
    "encodeRegistryRandomIdV12",
    "inspectCanonicalRegistryRequestV12",
  ]);
  const source = readFileSync(API_PATH, "utf8");
  const terminal = "export function createRegistrySessionCreateHandleAuthorityV12(";
  const terminalStart = source.lastIndexOf(`\n${terminal}`);
  assert.notEqual(terminalStart, -1);
  const suffix = source.slice(terminalStart + 1);
  assert.equal(suffix.includes("\nexport "), false);
  assert.match(suffix, /export function createRegistrySessionCreateHandleAuthorityV12\([\s\S]*\n\}\n$/u);
  assert.deepEqual(Object.keys(registrySchema).sort(), [...EXPECTED_SCHEMA_EXPORTS].sort());
});
