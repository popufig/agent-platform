import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const RUNTIME_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_NODE_VERSION = "24.15.0";
const EXPECTED_NODE_TYPES_VERSION = "24.13.3";

const EXPECTED_ASSERTION_SOURCE = `import { readFile } from "node:fs/promises";

const canonicalNodeVersionUrl = new URL("../.node-version", import.meta.url);
const supportedNodeVersion = (await readFile(canonicalNodeVersionUrl, "utf8")).trim();
const expectedProcessVersion = \`v\${supportedNodeVersion}\`;

if (process.version !== expectedProcessVersion) {
  process.stderr.write(
    \`unsupported Node runtime: expected \${expectedProcessVersion}, observed \${process.version}\\n\`,
  );
  process.exitCode = 1;
}
`;

interface PackageDocument {
  readonly engines?: Readonly<Record<string, unknown>>;
  readonly scripts?: Readonly<Record<string, unknown>>;
  readonly devDependencies?: Readonly<Record<string, unknown>>;
  readonly packages?: Readonly<Record<string, PackageDocument>>;
  readonly name?: unknown;
  readonly version?: unknown;
}

function readText(filePath: string, label: string, failures: string[]): string | undefined {
  try {
    const stat = fs.lstatSync(filePath);
    if (!stat.isFile() || stat.isSymbolicLink()) {
      failures.push(`${label}: not a regular non-symlink file`);
      return undefined;
    }
    return fs.readFileSync(filePath, "utf8");
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    failures.push(`${label}: ${code === "ENOENT" ? "missing" : `unreadable ${String(code)}`}`);
    return undefined;
  }
}

function readJson(filePath: string, label: string, failures: string[]): PackageDocument | undefined {
  const source = readText(filePath, label, failures);
  if (source === undefined) return undefined;
  try {
    return JSON.parse(source) as PackageDocument;
  } catch {
    failures.push(`${label}: invalid JSON`);
    return undefined;
  }
}

function expectEqual(
  failures: string[],
  label: string,
  actual: unknown,
  expected: unknown,
): void {
  if (actual !== expected) {
    failures.push(`${label}: expected ${JSON.stringify(expected)}, observed ${JSON.stringify(actual)}`);
  }
}

function inspectPackageRoot(
  root: string,
  label: string,
  expectedPreinstall: string,
  failures: string[],
): void {
  const manifest = readJson(path.join(root, "package.json"), `${label} manifest`, failures);
  const lock = readJson(path.join(root, "package-lock.json"), `${label} lock`, failures);
  const installed = readJson(
    path.join(root, "node_modules/@types/node/package.json"),
    `${label} installed @types/node`,
    failures,
  );
  const npmrc = readText(path.join(root, ".npmrc"), `${label} .npmrc`, failures);

  expectEqual(failures, `${label} manifest engines.node`, manifest?.engines?.node, EXPECTED_NODE_VERSION);
  expectEqual(failures, `${label} lock engines.node`, lock?.packages?.[""]?.engines?.node, EXPECTED_NODE_VERSION);
  expectEqual(
    failures,
    `${label} manifest @types/node request`,
    manifest?.devDependencies?.["@types/node"],
    EXPECTED_NODE_TYPES_VERSION,
  );
  expectEqual(
    failures,
    `${label} lock @types/node request`,
    lock?.packages?.[""]?.devDependencies?.["@types/node"],
    EXPECTED_NODE_TYPES_VERSION,
  );
  expectEqual(
    failures,
    `${label} lock @types/node version`,
    lock?.packages?.["node_modules/@types/node"]?.version,
    EXPECTED_NODE_TYPES_VERSION,
  );
  expectEqual(failures, `${label} installed @types/node name`, installed?.name, "@types/node");
  expectEqual(
    failures,
    `${label} installed @types/node version`,
    installed?.version,
    EXPECTED_NODE_TYPES_VERSION,
  );
  expectEqual(failures, `${label} preinstall`, manifest?.scripts?.preinstall, expectedPreinstall);
  expectEqual(failures, `${label} .npmrc bytes`, npmrc, "engine-strict=true\n");
}

function collectAgreementFailures(
  runtimeRoot = RUNTIME_ROOT,
  observedProcessVersion = process.version,
): readonly string[] {
  const failures: string[] = [];
  const webRoot = path.join(runtimeRoot, "src/registry-web-app");
  const canonical = readText(path.join(runtimeRoot, ".node-version"), "canonical .node-version", failures);
  expectEqual(failures, "canonical .node-version bytes", canonical, `${EXPECTED_NODE_VERSION}\n`);
  expectEqual(failures, "observed process.version", observedProcessVersion, `v${EXPECTED_NODE_VERSION}`);

  inspectPackageRoot(
    runtimeRoot,
    "runtime root",
    "node scripts/assert-node-version.mjs",
    failures,
  );
  inspectPackageRoot(
    webRoot,
    "Registry Web root",
    "node ../../scripts/assert-node-version.mjs",
    failures,
  );

  const assertionSource = readText(
    path.join(runtimeRoot, "scripts/assert-node-version.mjs"),
    "Node assertion script",
    failures,
  );
  expectEqual(failures, "Node assertion script bytes", assertionSource, EXPECTED_ASSERTION_SOURCE);
  if (assertionSource?.includes(EXPECTED_NODE_VERSION) === true) {
    failures.push("Node assertion script: contains a second Node version literal");
  }

  const hostRunner = readText(
    path.join(runtimeRoot, "scripts/run-gate-2-permission-grpc-tls.sh"),
    "host Gate-2 runner",
    failures,
  );
  const linuxRunner = readText(
    path.join(runtimeRoot, "scripts/run-gate-2-permission-grpc-tls-linux.sh"),
    "Linux Gate-2 runner",
    failures,
  );
  for (const [label, source, requiredLine] of [
    ["host Gate-2 runner", hostRunner, 'node "$runtime_root/scripts/assert-node-version.mjs"'],
    [
      "Linux Gate-2 canonical/.npmrc copy",
      linuxRunner,
      "cp /source/skeleton/runtime/.node-version /source/skeleton/runtime/.npmrc \\",
    ],
    [
      "Linux Gate-2 assertion copy",
      linuxRunner,
      "cp /source/skeleton/runtime/scripts/assert-node-version.mjs \\",
    ],
    ["Linux Gate-2 assertion run", linuxRunner, "node scripts/assert-node-version.mjs"],
  ] as const) {
    const activeLines = source
      ?.split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0 && !line.startsWith("#"));
    if (activeLines?.includes(requiredLine) !== true) {
      failures.push(`${label}: missing exact active line ${requiredLine}`);
    }
  }

  return failures;
}

const PROTOCOL_FIXTURE_PATHS = Object.freeze([
  ".node-version",
  ".npmrc",
  "package.json",
  "package-lock.json",
  "scripts/assert-node-version.mjs",
  "scripts/run-gate-2-permission-grpc-tls.sh",
  "scripts/run-gate-2-permission-grpc-tls-linux.sh",
  "src/registry-web-app/.npmrc",
  "src/registry-web-app/package.json",
  "src/registry-web-app/package-lock.json",
]);

function copyProtocolFixture(targetRoot: string): void {
  for (const relativePath of PROTOCOL_FIXTURE_PATHS) {
    const targetPath = path.join(targetRoot, relativePath);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.copyFileSync(path.join(RUNTIME_ROOT, relativePath), targetPath, fs.constants.COPYFILE_EXCL);
  }
  for (const relativePath of [
    "node_modules/@types/node/package.json",
    "src/registry-web-app/node_modules/@types/node/package.json",
  ]) {
    const targetPath = path.join(targetRoot, relativePath);
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(
      targetPath,
      `${JSON.stringify({ name: "@types/node", version: EXPECTED_NODE_TYPES_VERSION })}\n`,
      { flag: "wx" },
    );
  }
}

function mutateJson(
  filePath: string,
  mutate: (document: Record<string, unknown>) => void,
): void {
  const document = JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, unknown>;
  mutate(document);
  fs.writeFileSync(filePath, `${JSON.stringify(document, null, 2)}\n`);
}

function assertProtocolMutationDetected(
  mutate: (fixtureRoot: string) => void,
  expectedFailure: RegExp,
  expectedFailureCount = 1,
  observedProcessVersion = `v${EXPECTED_NODE_VERSION}`,
): void {
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "node-package-root-agreement-"));
  try {
    copyProtocolFixture(fixtureRoot);
    mutate(fixtureRoot);
    const failures = collectAgreementFailures(fixtureRoot, observedProcessVersion);
    assert.equal(failures.length, expectedFailureCount, failures.join("\n"));
    assert.match(failures.join("\n"), expectedFailure);
  } finally {
    fs.rmSync(fixtureRoot, { force: true, recursive: true });
  }
}

function assertHostRunnerExecutesNodeAssertion(): void {
  const fixtureRoot = fs.mkdtempSync(path.join(os.tmpdir(), "node-package-root-runner-"));
  try {
    copyProtocolFixture(fixtureRoot);
    const unsupportedVersion = `${EXPECTED_NODE_VERSION}-drift`;
    fs.writeFileSync(path.join(fixtureRoot, ".node-version"), `${unsupportedVersion}\n`);
    const result = spawnSync(
      "sh",
      [path.join(fixtureRoot, "scripts/run-gate-2-permission-grpc-tls.sh")],
      { encoding: "utf8" },
    );
    assert.equal(result.error, undefined);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.equal(
      result.stderr,
      `unsupported Node runtime: expected v${unsupportedVersion}, observed ${process.version}\n`,
    );
  } finally {
    fs.rmSync(fixtureRoot, { force: true, recursive: true });
  }
}

test("N24 and S0-06 exact Node/package-root agreement", () => {
  assert.deepEqual(collectAgreementFailures(), []);
});

test("N24 and S0-06 agreement protocol mutations fail closed", () => {
  assertHostRunnerExecutesNodeAssertion();
  assertProtocolMutationDetected(
    () => undefined,
    /observed process\.version/u,
    1,
    `v${EXPECTED_NODE_VERSION}-drift`,
  );
  assertProtocolMutationDetected(
    (root) => fs.writeFileSync(path.join(root, ".node-version"), "24.15.1\n"),
    /canonical \.node-version bytes/u,
  );
  assertProtocolMutationDetected(
    (root) => fs.writeFileSync(path.join(root, ".npmrc"), "engine-strict=false\n"),
    /runtime root \.npmrc bytes/u,
  );
  assertProtocolMutationDetected((root) => {
    mutateJson(path.join(root, "src/registry-web-app/package.json"), (document) => {
      (document.devDependencies as Record<string, unknown>)["@types/node"] = "24.13.2";
    });
  }, /Registry Web root manifest @types\/node request/u);
  assertProtocolMutationDetected((root) => {
    mutateJson(path.join(root, "node_modules/@types/node/package.json"), (document) => {
      document.version = "24.13.2";
    });
  }, /runtime root installed @types\/node version/u);
  assertProtocolMutationDetected((root) => {
    mutateJson(
      path.join(root, "src/registry-web-app/node_modules/@types/node/package.json"),
      (document) => {
        document.name = "@types/not-node";
      },
    );
  }, /Registry Web root installed @types\/node name/u);
  assertProtocolMutationDetected((root) => {
    fs.appendFileSync(
      path.join(root, "scripts/assert-node-version.mjs"),
      'const forbiddenSecondVersionLiteral = "24.15.0";\n',
    );
  }, /Node assertion script: contains a second Node version literal/u, 2);
  assertProtocolMutationDetected((root) => {
    const runner = path.join(root, "scripts/run-gate-2-permission-grpc-tls.sh");
    fs.writeFileSync(
      runner,
      fs.readFileSync(runner, "utf8").replace(
        'node "$runtime_root/scripts/assert-node-version.mjs"',
        "true",
      ),
    );
  }, /host Gate-2 runner: missing/u);
  assertProtocolMutationDetected((root) => {
    const runner = path.join(root, "scripts/run-gate-2-permission-grpc-tls-linux.sh");
    fs.writeFileSync(
      runner,
      fs.readFileSync(runner, "utf8").replace(
        "/source/skeleton/runtime/.npmrc",
        "/source/skeleton/runtime/npmrc",
      ),
    );
  }, /Linux Gate-2 canonical\/\.npmrc copy: missing/u);
  assertProtocolMutationDetected((root) => {
    const runner = path.join(root, "scripts/run-gate-2-permission-grpc-tls-linux.sh");
    fs.writeFileSync(
      runner,
      fs.readFileSync(runner, "utf8").replace(
        "/source/skeleton/runtime/scripts/assert-node-version.mjs",
        "/source/skeleton/runtime/scripts/assert-node-version-removed.mjs",
      ),
    );
  }, /Linux Gate-2 assertion copy: missing/u);
  assertProtocolMutationDetected((root) => {
    const runner = path.join(root, "scripts/run-gate-2-permission-grpc-tls-linux.sh");
    fs.writeFileSync(
      runner,
      fs.readFileSync(runner, "utf8").replace("node scripts/assert-node-version.mjs", "true"),
    );
  }, /Linux Gate-2 assertion run: missing/u);
  assertProtocolMutationDetected(
    (root) => fs.rmSync(path.join(root, "src/registry-web-app/.npmrc")),
    /Registry Web root \.npmrc: missing/u,
    2,
  );
  assertProtocolMutationDetected((root) => {
    mutateJson(path.join(root, "src/registry-web-app/package-lock.json"), (document) => {
      delete ((document.packages as Record<string, Record<string, unknown>>)[""]!.engines as
        Record<string, unknown>).node;
    });
  }, /Registry Web root lock engines\.node/u);
});
