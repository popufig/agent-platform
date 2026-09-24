# Corrected Stage 1 Option-A implementation postimages — 2026-09-03

Status: `[V] FROZEN OPTION-A BUNDLE / INDEPENDENTLY REVIEWED / STAGE-2 READY`

Current packet measurement: `443 LF / 29,699 bytes` (the SHA-256 is recomputed after each document rebinding).

Boss selected the recommended fresh-only Option A in the 2026-09-03 continuation turn. This packet freezes
the exact compile/test-surface disposition required before touching production source and supersedes the
unselected package annex in `stage-01-r-schema-api-literal-postimage-20260903.md`. The earlier checkpoint
is historical evidence that its whole-SHA gate was open before selection. No deferred source or test file
is deleted, renamed, aliased, migrated, or edited here.

## Frozen identities

| Input | SHA-256 | Lines / bytes | Role |
|---|---|---:|---|
| Stage-1 R schema candidate | `36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f` | 3,147 / 177,925 | predecessor candidate |
| Stage-1 R API terminal prefix | `590d8e5a7e38b7032d0dfe2a2d5c774e719044b28e82158e65206c67c75a5ae8` | 3,478 / 120,410 | complete Stage-1 API postimage |
| candidate schema/API/test packet | `4a5592813ebcb8fa5ee5ba08317ff4f04fab918ac97c75028e44475b548c05d7` | 7,353 / 351,713 | frozen predecessor |
| Option-A `package.json` below | `716713d47f611df6717fe3c132d5f2991f56c4e3288918f2040f29841bf4dc72` | 76 / 7,271 | selected postimage |
| Option-A `tsconfig.json` below | `239fec9bc4b8b26063eb9da659abd51634035f4a5fc9c445765a47dc6a75e9fd` | 69 / 3,400 | selected postimage |

Hashes cover the exact LF-terminated UTF-8 JSON code blocks below.

## Individual Stage-1 test identities

| Test postimage | SHA-256 | Lines / bytes | Note |
|---|---|---:|---|
| `src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts` | `331cf3af962c57dc9d47fe98ad85bf1aceba378bb0d2ca8083245d48445a6ba8` | 88 / 4,762 |
| `src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts` | `b5a417b8b599631da60358e86bd5fa95e938bb7fd01e1be86051bc19b54b34f7` | 99 / 3,941 |
| `src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts` | `041ca798e62a5a4329e82a81404834bd34c48fd341ef8e857cda309ebf39a615` | 196 / 9,626 |
| `src/platform/registry-admin-policy-v12-stage-1-surface.test.ts` | `cece0b97ad055f56963f9defde0251c5cf47c6d692f5912121f4972b200ea6a4` | 249 / 12,882 | executable exclusion/import/program/glob/export guard |
| `src/platform/registry-admin-policy-v12-schema.test.ts` (retained) | `11ae32340d8325e6cd12b9b4f2873d0b37ccc372e5fec1dcc429aa11aaab9812` | 760 / 25,149 | frozen at predecessor |
| `src/platform/registry-admin-policy-v12-random-id.test.ts` (retained) | `ca5c92cc4b6ceb3aab21700085194fcc037e5628d0baa285693020b7d2a3a32c` | 123 / 3,954 |

The canonical test differs from the candidate packet by two fresh-only repairs: its indexed mutation now
uses `fill(1, 0, 1)` instead of an unchecked indexed read, and it restores the input byte before checking
that a mutated returned payload cannot write back. These preserve the negative reason and satisfy the
retained `noUncheckedIndexedAccess` gate; the candidate SHA remains historical input, and this replacement
SHA is the implemented postimage.

## Exact Option-A disposition

Keep the API cut and remove all Stage-5 providers, production assembly/runtime, local kernel/reopen chain,
web service/server entrypoints, operations writers, model-only preview, web message adapter/model runner and their bounded-provider dependencies (the shared web-wire-limits module remains in the compile surface because the retained Web app imports it),
mainline fixture, and source-shape audits consuming that later surface from Stage-1 compile/test discovery.
Their tracked bytes remain unchanged for fresh Stage-5 re-rendering. Retain schema, random-id,
publication-contribution, operations-cross-guards, and the new pure/canonical API tests.
`platform-registry` and `sqlite-publication-foundation` remain with only their retained tests;
`registry-web-build` and unrelated scripts remain unchanged.

Excluded paths (complete set; 48 files):

```text
src/platform/registry-admin-policy-v12-agent-create-sqlite.ts
src/platform/registry-admin-policy-v12-agent-create-sqlite.test.ts
src/platform/registry-admin-policy-v12-policy-grants-sqlite.ts
src/platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts
src/platform/registry-admin-policy-v12-conversation-policy-sqlite.ts
src/platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts
src/platform/registry-admin-policy-v12-live-reader-sqlite.ts
src/platform/registry-admin-policy-v12-live-reader-sqlite.test.ts
src/platform/registry-admin-policy-v12-local-reopen-sqlite.ts
src/platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts
src/platform/registry-admin-policy-v12-session-create-sqlite.ts
src/platform/registry-admin-policy-v12-session-create-sqlite.test.ts
src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts
src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts
src/platform/registry-admin-policy-v12-production-assembly.ts
src/platform/registry-admin-policy-v12-production-assembly.test.ts
src/platform/registry-admin-policy-v12-production-runtime.ts
src/platform/registry-admin-policy-v12-production-runtime.test.ts
src/platform/registry-admin-policy-v12-production-runtime-e2e.test.ts
src/platform/registry-admin-policy-v12-aggregate-reopen.ts
src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts
src/platform/registry-admin-policy-v12-local-kernel.ts
src/platform/registry-admin-policy-v12-kernel.test.ts
src/platform/registry-admin-policy-v12-authority-wiring.test.ts
src/platform/registry-admin-policy-v12-dev-preview.ts
src/platform/registry-admin-policy-v12-dev-preview.test.ts
src/platform/registry-admin-policy-v12-mainline-test-support.ts
src/platform/registry-admin-policy-v12-mainline-test-support.test.ts
src/platform/registry-agent-assets-v12-operations.ts
src/platform/registry-agent-assets-v12-operations.test.ts
src/platform/registry-agent-configuration-v12-operations.ts
src/platform/registry-agent-configuration-v12-operations.test.ts
src/platform/registry-model-only-message-preview-v12.ts
src/platform/registry-model-only-message-preview-v12.test.ts
src/registry-web-message-adapter.test.ts
src/registry-web-model-runner.test.ts
src/registry-web-message-adapter.ts
src/registry-web-model-runner.ts
src/registry-web-bounded-responses-provider.ts
src/registry-web-message-service.ts
src/registry-web-message-service.test.ts
src/registry-web-server.ts
src/registry-web-server.test.ts
src/web.ts
src/platform/control-plane-publication-kernel.test.ts
src/platform/registry-v7-replacement-exclusion.test.ts
src/platform/registry-configuration-v2.test.ts
src/tool-execution-surface-owner.test.ts
```

Removed package scripts: `tool-execution-surface-owner`, `registry-configuration-v2`,
`registry-admin-policy-v12-authority-wiring`, `registry-admin-policy-v12-live-reader-sqlite`,
`registry-admin-policy-v12-agent-create-sqlite`, `registry-admin-policy-v12-policy-grants-sqlite`,
`registry-admin-policy-v12-conversation-policy-sqlite`, `registry-admin-policy-v12-session-create-sqlite`,
`registry-admin-policy-v12-production-assembly`, `registry-admin-policy-v12-aggregate-reopen`,
`registry-admin-policy-v12-production-runtime`, `registry-admin-policy-v12-local-kernel`,
`registry-admin-policy-v12-local-reopen-sqlite`, `registry-admin-policy-v12-stored-fact-integrity-sqlite`,
`registry-admin-policy-v12-mainline`, `registry-agent-assets-v12-operations`,
`registry-agent-configuration-v12-operations`, `registry-v7-replacement-exclusion`,
`registry-web-message-preview`, `web`, and `registry-web-preview`. `platform-registry` and
`sqlite-publication-foundation` remain with their deferred consumers removed; `typecheck` remains and
uses the exact tsconfig set. This is surface disposition, not source deletion.

## Complete `skeleton/runtime/package.json` postimage

```json
{
  "name": "@agent-platform/skeleton-runtime",
  "private": true,
  "type": "module",
  "engines": {
    "node": "24.15.0"
  },
  "scripts": {
    "preinstall": "node scripts/assert-node-version.mjs",
    "typecheck": "tsc --noEmit",
    "node-package-root-agreement": "node --import tsx --test src/node-package-root-agreement.test.ts",
    "walking-skeleton-gate-2": "sh scripts/run-gate-2-permission-grpc-tls.sh",
    "walking-skeleton-gate-2-linux": "sh scripts/run-gate-2-permission-grpc-tls-linux.sh",
    "conformance": "tsx src/conformance.ts",
    "control-auth": "node --import tsx src/control-auth-check.ts",
    "fleet-lifecycle": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx src/fleet-lifecycle-check.ts",
    "fleet-crash-matrix": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx src/fleet-crash-matrix.ts",
    "fleet-route-rotation": "node --import tsx src/fleet-route-rotation.ts",
    "turn-authority": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/control-plane-authority.test.ts src/fenced-session-storage.test.ts src/fleet-authority.test.ts src/turn-authority-harness.test.ts",
    "platform-registry": "node --import tsx --test src/deployment-model-profile.test.ts src/manifest-tools.test.ts src/platform/agent-assets.test.ts src/platform/agent-config-v1.test.ts src/platform/policy-recovery.test.ts src/platform/registry.test.ts src/platform/sqlite-control-plane-roles.test.ts src/platform/verified-web-identity.test.ts src/platform/verified-web-interaction.test.ts src/platform/web-authorization.test.ts",
    "sqlite-publication-foundation": "node --experimental-import-meta-resolve --import tsx --test src/platform/control-plane-publication-bootstrap.test.ts src/platform/sqlite-driver-conformance.test.ts src/platform/sqlite-publication-handoff.test.ts src/platform/sqlite-control-plane-roles.test.ts",
    "fresh-v12-schema-root": "node --import tsx --test src/platform/registry-v7-schema-primitives.test.ts src/platform/control-plane-publication-catalog-v12.test.ts src/platform/sandbox-profile-v1.test.ts",
    "registry-v7-core-schema": "node --import tsx --test src/platform/registry-v7-schema-primitives.test.ts src/platform/registry-v7-core-schema.test.ts src/platform/registry-v7-core-schema-cross-driver.test.ts",
    "session-proof-ledger-v12-schema": "node --import tsx --test src/platform/session-proof-ledger-v12-schema.test.ts src/platform/session-proof-ledger-v12-schema-cross-driver.test.ts",
    "session-execution-v12-schema": "node --import tsx --test src/platform/session-execution-v12-schema.test.ts src/platform/session-execution-v12-schema-cross-driver.test.ts",
    "ordinary-admin-mutation-purposes-v12-schema": "node --import tsx --test src/platform/ordinary-admin-mutation-purposes-v12-schema.test.ts src/platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts",
    "service-principal-namespace-v12-schema": "node --import tsx --test src/platform/service-principal-namespace-v12-schema.test.ts src/platform/service-principal-namespace-v12-schema-cross-driver.test.ts",
    "service-principal-seed-v1": "node --import tsx --test src/platform/service-principal-seed-v1.test.ts",
    "registry-configuration-c-v12-schema": "node --import tsx --test src/platform/registry-configuration-c-v12-schema.test.ts src/platform/registry-configuration-c-v12-schema-cross-driver.test.ts",
    "identity-ingress-crypto-v2": "node --import tsx --test src/platform/identity-ingress-crypto-v2.test.ts",
    "registry-identity-ingress-v12-schema": "node --import tsx --test src/platform/registry-identity-ingress-v12-schema.test.ts src/platform/registry-identity-ingress-v12-schema-cross-driver.test.ts",
    "registry-agent-assets-v12-schema": "node --import tsx --test src/platform/registry-agent-assets-v12-schema.test.ts src/platform/registry-agent-assets-v12-schema-cross-driver.test.ts",
    "registry-admin-policy-v12-schema": "node --import tsx --test src/platform/registry-admin-policy-v12-schema.test.ts",
    "registry-admin-policy-v12-random-id": "node --import tsx --test src/platform/registry-admin-policy-v12-random-id.test.ts",
    "registry-admin-policy-v12-stage-1": "node --import tsx --test src/platform/registry-admin-policy-v12-schema.test.ts src/platform/registry-admin-policy-v12-random-id.test.ts src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts src/platform/registry-admin-policy-v12-stage-1-surface.test.ts",
    "registry-admin-policy-v12-publication-contribution": "node --import tsx --test src/platform/registry-admin-policy-v12-publication-contribution.test.ts",
    "registry-operations-cross-guards-v12-schema": "node --import tsx --test src/platform/registry-operations-cross-guards-v12-schema.test.ts",
    "registry-agent-assets-v2": "node --import tsx --test src/platform/registry-agent-assets-v2.test.ts",
    "verified-web-boundaries": "node --import tsx --test src/platform/verified-web-identity.test.ts src/platform/verified-web-interaction.test.ts",
    "session-context-v1": "node --import tsx --test src/platform/session-context-v1.test.ts",
    "web-authority-local": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-server-renewal.test.ts",
    "web-authority-daemon": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-server-http-authority.test.ts src/fleet-server-http-tool-authority.test.ts src/fleet-server-shutdown.test.ts",
    "workspace-durability-local": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/fleet-state-root.test.ts src/fleet-mutation-lock.test.ts src/workspace-bundle.test.ts src/workspace-durability-authority.test.ts src/workspace-durability-service.test.ts src/fleet-server-workspace-durability.test.ts",
    "workspace-durability-docker": "env -u AGENT_PLATFORM_STATE_ROOT AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE=1 node --import tsx --test src/docker-workspace-controller.test.ts",
    "policy": "tsx src/policy-check.ts",
    "console": "tsx src/console.ts",
    "agent": "tsx src/agent.ts",
    "registry-web-build": "vite build --config src/registry-web-app/vite.config.ts",
    "registry-web-app-test": "node --import tsx --test src/registry-web-app/src/*.test.ts",
    "mux": "tsx src/mux.ts",
    "latency": "tsx src/latency.ts"
  },
  "dependencies": {
    "@assistant-ui/react": "0.15.17",
    "@earendil-works/pi-agent-core": "^0.80.10",
    "@earendil-works/pi-ai": "^0.80.10",
    "@grpc/grpc-js": "^1.14.4",
    "@grpc/proto-loader": "^0.8.1",
    "better-sqlite3": "13.0.3",
    "openai": "6.26.0",
    "react": "19.2.8",
    "react-dom": "19.2.8",
    "yaml": "2.9.0"
  },
  "devDependencies": {
    "@types/better-sqlite3": "9.6.0",
    "@types/node": "24.13.3",
    "@types/react": "19.2.18",
    "@types/react-dom": "19.2.5",
    "@vitejs/plugin-react": "6.1.1",
    "esbuild": "^0.28.1",
    "tsx": "4.23.1",
    "typescript": "7.0.2",
    "vite": "8.2.2"
  }
}
```

## Complete `skeleton/runtime/tsconfig.json` postimage

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "skipLibCheck": true,
    "types": [
      "node"
    ],
    "jsx": "react-jsx",
    "noEmit": true,
    "allowImportingTsExtensions": true
  },
  "include": [
    "src"
  ],
  "exclude": [
    "src/platform/registry-admin-policy-v12-agent-create-sqlite.ts",
    "src/platform/registry-admin-policy-v12-agent-create-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-policy-grants-sqlite.ts",
    "src/platform/registry-admin-policy-v12-policy-grants-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-conversation-policy-sqlite.ts",
    "src/platform/registry-admin-policy-v12-conversation-policy-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-live-reader-sqlite.ts",
    "src/platform/registry-admin-policy-v12-live-reader-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-local-reopen-sqlite.ts",
    "src/platform/registry-admin-policy-v12-local-reopen-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-session-create-sqlite.ts",
    "src/platform/registry-admin-policy-v12-session-create-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.ts",
    "src/platform/registry-admin-policy-v12-stored-fact-integrity-sqlite.test.ts",
    "src/platform/registry-admin-policy-v12-production-assembly.ts",
    "src/platform/registry-admin-policy-v12-production-assembly.test.ts",
    "src/platform/registry-admin-policy-v12-production-runtime.ts",
    "src/platform/registry-admin-policy-v12-production-runtime.test.ts",
    "src/platform/registry-admin-policy-v12-production-runtime-e2e.test.ts",
    "src/platform/registry-admin-policy-v12-aggregate-reopen.ts",
    "src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts",
    "src/platform/registry-admin-policy-v12-local-kernel.ts",
    "src/platform/registry-admin-policy-v12-kernel.test.ts",
    "src/platform/registry-admin-policy-v12-authority-wiring.test.ts",
    "src/platform/registry-admin-policy-v12-dev-preview.ts",
    "src/platform/registry-admin-policy-v12-dev-preview.test.ts",
    "src/platform/registry-admin-policy-v12-mainline-test-support.ts",
    "src/platform/registry-admin-policy-v12-mainline-test-support.test.ts",
    "src/platform/registry-agent-assets-v12-operations.ts",
    "src/platform/registry-agent-assets-v12-operations.test.ts",
    "src/platform/registry-agent-configuration-v12-operations.ts",
    "src/platform/registry-agent-configuration-v12-operations.test.ts",
    "src/platform/registry-model-only-message-preview-v12.ts",
    "src/platform/registry-model-only-message-preview-v12.test.ts",
    "src/registry-web-message-adapter.test.ts",
    "src/registry-web-model-runner.test.ts",
    "src/registry-web-message-adapter.ts",
    "src/registry-web-model-runner.ts",
    "src/registry-web-bounded-responses-provider.ts",
    "src/registry-web-message-service.ts",
    "src/registry-web-message-service.test.ts",
    "src/registry-web-server.ts",
    "src/registry-web-server.test.ts",
    "src/web.ts",
    "src/platform/control-plane-publication-kernel.test.ts",
    "src/platform/registry-v7-replacement-exclusion.test.ts",
    "src/platform/registry-configuration-v2.test.ts",
    "src/tool-execution-surface-owner.test.ts"
  ]
}
```

## Complete Stage-1 surface-guard test postimage

```ts
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLATFORM_DIR = dirname(fileURLToPath(import.meta.url));
const RUNTIME_DIR = resolve(PLATFORM_DIR, "../..");
const SOURCE_DIR = join(RUNTIME_DIR, "src");
const TSCONFIG_PATH = join(RUNTIME_DIR, "tsconfig.json");
const PACKAGE_PATH = join(RUNTIME_DIR, "package.json");
const STAGE_1_SCRIPT = [
  "src/platform/registry-admin-policy-v12-schema.test.ts",
  "src/platform/registry-admin-policy-v12-random-id.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-boundary.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-canonical.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-session-authority.test.ts",
  "src/platform/registry-admin-policy-v12-stage-1-surface.test.ts",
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

test("Stage 1 exclusion manifest is literal, complete, and present", () => {
  const tsconfig = JSON.parse(readFileSync(TSCONFIG_PATH, "utf8")) as { exclude?: unknown };
  assert.ok(Array.isArray(tsconfig.exclude));
  const excluded = tsconfig.exclude as unknown[];
  assert.equal(excluded.length, 48);
  assert.equal(excluded.every((entry) => typeof entry === "string" && !/[*!?[\]]/u.test(entry)), true);
  assert.equal(new Set(excluded).size, excluded.length);
  for (const entry of excluded) {
    assert.equal(typeof entry, "string");
    if (typeof entry !== "string") continue;
    assert.equal(existsSync(join(RUNTIME_DIR, entry)), true, `missing excluded path: ${entry}`);
  }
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
  assert.deepEqual(violations, []);
});

test("Stage 1 package entry names every test and no wildcard reaches an excluded path", () => {
  const packageJson = JSON.parse(readFileSync(PACKAGE_PATH, "utf8")) as { scripts?: Record<string, string> };
  const scripts = packageJson.scripts ?? {};
  const stageScript = scripts["registry-admin-policy-v12-stage-1"] ?? "";
  for (const path of STAGE_1_SCRIPT) assert.equal(stageScript.includes(path), true, `missing Stage-1 test: ${path}`);
  assert.equal((stageScript.match(/src\/[^ ]+\.test\.ts/gu) ?? []).length, STAGE_1_SCRIPT.length);
  const excluded = new Set((JSON.parse(readFileSync(TSCONFIG_PATH, "utf8")) as { exclude: string[] }).exclude);
  for (const [name, command] of Object.entries(scripts)) {
    for (const wildcard of command.match(/src\/[^ ]*[*?\[][^ ]*/gu) ?? []) {
      assert.equal([...excluded].some((entry) => wildcard.includes(entry)), false, `${name} wildcard reaches excluded path`);
    }
  }
  assert.equal(existsSync(join(RUNTIME_DIR, "src/registry-web-wire-limits.ts")), true);
});
```

The excluded recursive audits are deliberately deferred with their Stage-5 consumers; Stage-1 ownership
is not implicit. The frozen `registry-admin-policy-v12-stage-1` package script is the sole Stage-1 test
entry and names all six Stage-1 tests. Before GREEN, run a read-only full-tree importer/closure scan,
package-script membership and wildcard audit, and assert that every retained source/test file has no import
edge to an excluded path; after GREEN, rerun the same manifests and record them in the completion receipt.
The only retained wildcard is the Web-app-local `src/registry-web-app/src/*.test.ts`, which cannot match
the excluded root-level Stage-5 paths. The deferred audits MUST be re-rendered and rerun at their owning
later stage.

## Post-review repair amendment — 2026-09-03

The initial guard code block above is superseded by the current fresh-only guard postimage at
`src/platform/registry-admin-policy-v12-stage-1-surface.test.ts`, SHA-256
`cece0b97ad055f56963f9defde0251c5cf47c6d692f5912121f4972b200ea6a4`, 249 LF / 12,882 bytes. The repair
keeps the literal 48-entry manifest and adds an independently measured inventory partition (214 total,
48 excluded, 166 retained), TypeScript actual-program closure checks for both the runtime API and the Web
app entry (both root entries must exist; the runtime closure must retain the imported schema module and the Web closure must retain
`registry-web-wire-limits.ts`), no retained file contributes a relative-import edge into an excluded path, and
shell-glob matching against every excluded path. `compilerOptions` has no `paths` or
`baseUrl` keys; the runtime package has no `imports` or `exports` mappings. The boundary test postimage is
likewise superseded by the API-and-schema retained-source
marker assertion, SHA-256 `331cf3af962c57dc9d47fe98ad85bf1aceba378bb0d2ca8083245d48445a6ba8`, 88 LF /
4,762 bytes. The canonical test postimage is likewise superseded by the exact export-identity assertion,
SHA-256 `b5a417b8b599631da60358e86bd5fa95e938bb7fd01e1be86051bc19b54b34f7`, 99 LF / 3,941 bytes.
These are ordinary review repairs; the package and tsconfig postimages remain byte-identical to the
selected Option-A bundle above.

## Review-target document identities — 2026-09-03

The execution receipt and Stage-1-to-Stage-2 handoff reviewed with this packet are themselves bound here:

| Document | SHA-256 | LF / bytes |
|---|---|---:|
| `docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md` | `47283b7413a3831ebfa15a1924f71bff9d80a0d4d610ca93ca5d1b9411c62cc9` | 239 / 20,938 |
| `docs/handoffs/stage-01-to-stage-02-20260903.md` | `96137a50febe5ac40d95f3e923e0256412ce16935b94137f5d43f22c0bf4d1aa` | 99 / 9,664 |
| `docs/handoffs/stage-01-checkpoint-20260903.md` | `28e47f2ab5b45a41306753a2097aa9defc08f28d854c72b486190b3c119c1364` | 77 / 5,616 | superseded checkpoint; non-binding historical evidence |
| `docs/research/stage-01-r-schema-api-literal-postimage-20260903.md` | `4a5592813ebcb8fa5ee5ba08317ff4f04fab918ac97c75028e44475b548c05d7` | 7,353 / 351,713 | superseded candidate packet; non-binding historical evidence |
| `docs/implementation-stage-execution-plan.md` | `1f32707643a0e1d355c44bac089023bda87349c3b893360d80cd4fd0ffae8902` | 670 / 40,320 | live plan status sync; active attachment-backed service goal |
| `docs/remaining-implementation-plan.md` | `bbc41e5667d4564aa758bae31021e4db1d73f136af9f64fce1820b5475ac55c6` | 627 / 51,362 | live plan status sync |
| `docs/remaining-plan-handoff.md` | `80d8628ad421e177d0e09d027b1f619d110c9fa21dccccaba51541678a48cc47` | 1,015 / 80,216 | live plan status sync |

These hashes bind the current `[V]` documents after the final external verdict conjunction; any later status-only
closure update must be rehashed and re-recorded before the next Stage starts. Receipt and handoff contain no
current/final packet SHA; the receipt records only the historical predecessor pointer `1d7ec445a9ee1e1121e406b7c408d2a6ecb4b7c0a041c727dc1f9a8467fa95c5`, so the binding remains one-way and the closure order is receipt/handoff then packet in one terminating pass. The boundary oracle derives its retained/excluded sets from the same tsconfig `exclude` array
used by the surface guard. The finite seven-name sentinel list is absent from every retained TypeScript source
except its own oracle definition and requires one excluded Stage-5 provider witness for each name.

`RegistryWriterErrorV12` has retained consumers in the fresh canonical, Session-authority, and retained
random-id tests; its closed name/code contract is pinned there and it is not a Stage-5 writer or publisher.
The API export names in the review summaries are ASCII-sorted set notation; the source declaration order is
the frozen declarations with `createRegistrySessionCreateHandleAuthorityV12` as the final export.
No Vitest/Jest/Playwright/Mocha runner config exists under the runtime root outside `node_modules`; the package
guard rejects a config include that reaches an excluded test.

## SO03 supersession

Because the selected bundle changes the Stage-1 compile/test surface, historical Stage-0 SO03 evidence
(mainline 159/159 and production-runtime 15/15 with typecheck PASS) is superseded on this branch. The
completion receipt MUST record the old receipt/handoff SHAs, selected package/tsconfig SHAs, fresh
replacement checks, and that the historical 160/160 source/test bytes (a distinct historical count from
the committed 159/159 rerun) are unavailable locally. No Stage-2 work begins before that receipt and the
Stage-1-to-Stage-2 handoff.

## Review protocol

The five-file pre-GREEN characterization deliberately preserves one intended boundary RED. A supplemental
surface-guard run against the exact HEAD preimage fails all four target-state tests: manifest (`exclude` absent),
complete-program retained-set equality (preimage includes excluded files), Stage-1 script membership, and extra
API exports. The postimage guard's isolated mutation matrix supplies each named negative reason. Receipt and
handoff contain no current/final packet SHA, so status closure is a single acyclic
receipt/handoff-then-packet rebind.

Final current-byte review conjunction: `claude-opus-5` session `17727` (`high`) = `CLEAN`; `claude-fable-5`
session `41399` (`high`) = `CLEAN`. The final `[V]` receipt/handoff status closure is administrative only;
implementation postimages and their SHA-256 identities are unchanged.
