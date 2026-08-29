import assert from "node:assert/strict";
import {
  after,
  before,
  test,
} from "node:test";
import {
  chmodSync,
  existsSync,
  linkSync,
  lstatSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, relative, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";

import BetterSqlite3 from "better-sqlite3";
import { buildSync, type Loader } from "esbuild";

import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import type {
  RegistryAdminPolicyV12LocalKernelInput,
} from "./registry-admin-policy-v12-local-kernel.ts";
import type {
  RegistryAdminPolicyV12ProductionRuntimeActivationInput,
} from "./registry-admin-policy-v12-production-runtime.ts";
import type {
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedRequestContextV12,
  RegistryAuthenticatedServiceAcceptorV12,
  RegistryAuthenticatedServiceContextV12,
} from "./registry-admin-policy-v12.ts";
import {
  capturePlatformServicePrincipalSeed,
  type PlatformServicePrincipalSeed,
} from "./service-principal-seed-v1.ts";

type LocalKernelModule = typeof import("./registry-admin-policy-v12-local-kernel.ts");
type LocalKernel = ReturnType<LocalKernelModule["openRegistryAdminPolicyV12LocalKernel"]>;
type ProductionRuntimeModule = typeof import("./registry-admin-policy-v12-production-runtime.ts");

const WRITER_CONFIGURATION_PREFIX =
  "PRAGMA main.foreign_keys = ON;PRAGMA main.recursive_triggers = ON;";
const originalNodeExec = DatabaseSync.prototype.exec;
const originalNodeClose = DatabaseSync.prototype.close;
const originalBetterClose = BetterSqlite3.prototype.close;
const originalUint8ArraySet = Uint8Array.prototype.set;
let observedWriterActivations: DatabaseSync[] | null = null;
let injectedBetterCloseFailure: Error | null = null;
let injectedBetterPreNativeCloseFailure: Error | null = null;
let injectedBetterCloseAttempts = 0;
let observedBetterCloseCalls = 0;
let lastObservedBetterConnection: BetterSqlite3.Database | null = null;
let betterNativeCloseObserver:
  ((database: BetterSqlite3.Database, ordinal: number) => void) | null = null;
let configuredWriterObserver:
  ((database: DatabaseSync, ordinal: number) => void) | null = null;
let injectedBarrierCloseFailure: Error | null = null;
let injectedWriterCloseFailure: Error | null = null;
let barrierNativeCloseObserver: (() => void) | null = null;
let injectedBarrierPreNativeCloseFailures: Error[] = [];
let injectedBarrierNoopCloses = 0;

interface RootCopyObservation {
  readonly caller: Uint8Array;
  firstCopy: Uint8Array | null;
  callerCopyCount: number;
  pathMutationOccurred: boolean;
  readonly downstreamCopyBytes: number[][];
}

let rootCopyObservation: RootCopyObservation | null = null;

Object.defineProperty(DatabaseSync.prototype, "exec", {
  configurable: true,
  writable: true,
  value: function observedExec(this: DatabaseSync, sql: string): void {
    let writerOrdinal = 0;
    if (
      observedWriterActivations !== null &&
      sql.startsWith(WRITER_CONFIGURATION_PREFIX) &&
      sql.endsWith("PRAGMA main.query_only = OFF;")
    ) {
      observedWriterActivations.push(this);
      writerOrdinal = observedWriterActivations.length;
    }
    Reflect.apply(originalNodeExec, this, [sql]);
    if (writerOrdinal !== 0) configuredWriterObserver?.(this, writerOrdinal);
  },
});

Object.defineProperty(DatabaseSync.prototype, "close", {
  configurable: true,
  writable: true,
  value: function observedNodeClose(this: DatabaseSync): void {
    const writers = observedWriterActivations;
    const writer = writers?.includes(this) === true;
    if (
      !writer && writers !== null && writers.length === 4 &&
      injectedBarrierPreNativeCloseFailures.length !== 0
    ) {
      throw injectedBarrierPreNativeCloseFailures.shift();
    }
    if (!writer && writers !== null && writers.length === 4 && injectedBarrierNoopCloses > 0) {
      injectedBarrierNoopCloses -= 1;
      return;
    }
    Reflect.apply(originalNodeClose, this, []);
    if (!writer && writers !== null && writers.length === 4) {
      barrierNativeCloseObserver?.();
    }
    if (writer && injectedWriterCloseFailure !== null) {
      const failure = injectedWriterCloseFailure;
      injectedWriterCloseFailure = null;
      throw failure;
    }
    if (
      !writer && writers !== null && writers.length === 4 &&
      injectedBarrierCloseFailure !== null
    ) {
      const failure = injectedBarrierCloseFailure;
      injectedBarrierCloseFailure = null;
      throw failure;
    }
  },
});

Object.defineProperty(BetterSqlite3.prototype, "close", {
  configurable: true,
  writable: true,
  value: function observedBetterClose(this: BetterSqlite3.Database): void {
    observedBetterCloseCalls += 1;
    lastObservedBetterConnection = this;
    const preNativeFailure = injectedBetterPreNativeCloseFailure;
    if (preNativeFailure !== null) {
      injectedBetterPreNativeCloseFailure = null;
      throw preNativeFailure;
    }
    Reflect.apply(originalBetterClose, this, []);
    betterNativeCloseObserver?.(this, observedBetterCloseCalls);
    const failure = injectedBetterCloseFailure;
    if (failure !== null) {
      injectedBetterCloseAttempts += 1;
      throw failure;
    }
  },
});

Object.defineProperty(Uint8Array.prototype, "set", {
  configurable: true,
  writable: true,
  value: function observedUint8ArraySet(
    this: Uint8Array,
    source: ArrayLike<number>,
    offset?: number,
  ): void {
    if (offset === undefined) {
      Reflect.apply(originalUint8ArraySet, this, [source]);
    } else {
      Reflect.apply(originalUint8ArraySet, this, [source, offset]);
    }
    const current = rootCopyObservation;
    if (current === null) return;
    if (source === current.caller) {
      current.callerCopyCount += 1;
      current.firstCopy ??= this;
      return;
    }
    if (current.pathMutationOccurred && source === current.firstCopy) {
      current.downstreamCopyBytes.push(Array.from(this));
    }
  },
});

let localKernelModule: LocalKernelModule;
let productionRuntimeModule: ProductionRuntimeModule;

before(async () => {
  [localKernelModule, productionRuntimeModule] = await Promise.all([
    import("./registry-admin-policy-v12-local-kernel.ts"),
    import("./registry-admin-policy-v12-production-runtime.ts"),
  ]);
});

after(() => {
  observedWriterActivations = null;
  injectedBetterCloseFailure = null;
  injectedBetterPreNativeCloseFailure = null;
  betterNativeCloseObserver = null;
  configuredWriterObserver = null;
  injectedBarrierCloseFailure = null;
  injectedWriterCloseFailure = null;
  barrierNativeCloseObserver = null;
  injectedBarrierPreNativeCloseFailures = [];
  injectedBarrierNoopCloses = 0;
  lastObservedBetterConnection = null;
  rootCopyObservation = null;
  Object.defineProperty(DatabaseSync.prototype, "exec", {
    configurable: true,
    writable: true,
    value: originalNodeExec,
  });
  Object.defineProperty(DatabaseSync.prototype, "close", {
    configurable: true,
    writable: true,
    value: originalNodeClose,
  });
  Object.defineProperty(BetterSqlite3.prototype, "close", {
    configurable: true,
    writable: true,
    value: originalBetterClose,
  });
  Object.defineProperty(Uint8Array.prototype, "set", {
    configurable: true,
    writable: true,
    value: originalUint8ArraySet,
  });
});

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(result);
}

function errorTreeContains(root: unknown, target: unknown): boolean {
  if (root === target) return true;
  return root instanceof AggregateError && root.errors.some(
    (error: unknown) => errorTreeContains(error, target),
  );
}

function errorTreeContainsCode(root: unknown, code: string): boolean {
  if (
    typeof root === "object" && root !== null && "code" in root &&
    root.code === code
  ) {
    return true;
  }
  return root instanceof AggregateError && root.errors.some(
    (error: unknown) => errorTreeContainsCode(error, code),
  );
}

function listSourceFiles(directory: string): string[] {
  const result: string[] = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (
      entry.isDirectory() &&
      entry.name !== "node_modules" &&
      entry.name !== "dist"
    ) {
      result.push(...listSourceFiles(path));
    } else if (entry.isFile() && /\.[cm]?[jt]sx?$/u.test(entry.name)) {
      result.push(path);
    }
  }
  return result.sort();
}

function sourceLoader(filePath: string): Loader {
  const extension = extname(filePath).toLowerCase();
  if (extension === ".tsx") return "tsx";
  if (extension === ".jsx") return "jsx";
  if (extension === ".ts" || extension === ".mts" || extension === ".cts") return "ts";
  return "js";
}

function literalImportSpecifiers(filePath: string): readonly string[] {
  const result = buildSync({
    stdin: {
      contents: readFileSync(filePath, "utf8"),
      loader: sourceLoader(filePath),
      resolveDir: dirname(filePath),
      sourcefile: filePath,
    },
    bundle: true,
    external: ["*"],
    format: "esm",
    logLevel: "silent",
    metafile: true,
    platform: "node",
    write: false,
  });
  const input = Object.values(result.metafile.inputs)[0];
  if (input === undefined) throw new Error(`esbuild did not report ${filePath}`);
  return input.imports.map((dependency) => dependency.path);
}

function resolvesToSource(importer: string, specifier: string, target: string): boolean {
  let resolved: string;
  try {
    const url = new URL(specifier, pathToFileURL(importer));
    if (url.protocol !== "file:") return false;
    url.search = "";
    url.hash = "";
    resolved = fileURLToPath(url);
  } catch {
    return false;
  }
  const candidates = new Set([
    resolved,
    `${resolved}.ts`,
    `${resolved}.tsx`,
    `${resolved}.mts`,
    `${resolved}.cts`,
  ]);
  const replacements = new Map([
    [".js", [".ts", ".tsx"]],
    [".jsx", [".tsx", ".ts"]],
    [".mjs", [".mts"]],
    [".cjs", [".cts"]],
  ] as const).get(extname(resolved) as ".js" | ".jsx" | ".mjs" | ".cjs");
  if (replacements !== undefined) {
    const base = resolved.slice(0, -extname(resolved).length);
    for (const replacement of replacements) candidates.add(`${base}${replacement}`);
  }
  const targetStat = statSync(target);
  for (const candidate of candidates) {
    try {
      const candidateStat = statSync(realpathSync.native(candidate));
      if (candidateStat.dev === targetStat.dev && candidateStat.ino === targetStat.ino) return true;
    } catch (error) {
      const code = error instanceof Error && "code" in error ? error.code : undefined;
      if (code !== "ENOENT" && code !== "ENOTDIR") throw error;
    }
  }
  return false;
}

function createRequestAcceptor(): RegistryAuthenticatedRequestAcceptorV12 {
  return exactRecord([["accept", function accept(
    _value: unknown,
  ): RegistryAuthenticatedRequestContextV12 {
    throw new TypeError("test request acceptor has no admitted request");
  }]]);
}

function createServiceAcceptor(): RegistryAuthenticatedServiceAcceptorV12 {
  return exactRecord([["accept", function accept(
    _value: unknown,
  ): RegistryAuthenticatedServiceContextV12 {
    throw new TypeError("test service acceptor has no admitted service");
  }]]);
}

interface LocalKernelFixture {
  readonly directory: string;
  readonly databasePath: string;
  readonly servicePrincipalId: string;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
  input(seed?: PlatformServicePrincipalSeed): RegistryAdminPolicyV12LocalKernelInput;
  remove(): void;
}

function createLocalKernelFixture(
  mutate?: (database: DatabaseSync) => void,
): LocalKernelFixture {
  const directory = mkdtempSync(join(tmpdir(), "registry-local-kernel-"));
  const databasePath = join(directory, "registry.sqlite");
  const mainline = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  try {
    mutate?.(mainline.database);
  } catch (error) {
    mainline.database.close();
    rmSync(directory, { recursive: true, force: true });
    throw error;
  }
  mainline.database.close();
  chmodSync(databasePath, 0o600);

  const servicePrincipalId = mainline.context.servicePrincipalId;
  const requestAcceptor = createRequestAcceptor();
  const serviceAcceptor = createServiceAcceptor();
  const registryRequestRoot = new Uint8Array(32).fill(0x51);
  return Object.freeze({
    directory,
    databasePath,
    servicePrincipalId,
    requestAcceptor,
    serviceAcceptor,
    registryRequestRoot,
    input(
      seed = capturePlatformServicePrincipalSeed(servicePrincipalId),
    ): RegistryAdminPolicyV12LocalKernelInput {
      return exactRecord([
        ["databasePath", databasePath],
        ["servicePrincipalSeed", seed],
        ["requestAcceptor", requestAcceptor],
        ["serviceAcceptor", serviceAcceptor],
        ["registryRequestRoot", registryRequestRoot],
      ]);
    },
    remove(): void {
      rmSync(directory, { recursive: true, force: true });
    },
  });
}

async function expectRejectedBeforeWriterActivation(
  input: RegistryAdminPolicyV12LocalKernelInput,
): Promise<unknown> {
  return expectOpenRejectedBeforeWriterActivation(
    () => localKernelModule.openRegistryAdminPolicyV12LocalKernel(input),
  );
}

async function expectOpenRejectedBeforeWriterActivation(
  open: () => LocalKernel,
): Promise<unknown> {
  const writers: DatabaseSync[] = [];
  observedWriterActivations = writers;
  let escaped: LocalKernel | undefined;
  let failure: unknown;
  try {
    escaped = open();
  } catch (error) {
    failure = error;
  } finally {
    observedWriterActivations = null;
  }
  if (escaped !== undefined) await escaped.shutdown();
  assert.notEqual(failure, undefined, "local kernel unexpectedly opened");
  assert.equal(
    writers.length,
    0,
    "local-kernel rejection must precede every Node writer activation",
  );
  return failure;
}

test("local kernel validates the markerless 142-object graph before opening and closes normally", async () => {
  const fixture = createLocalKernelFixture();
  const writers: DatabaseSync[] = [];
  observedWriterActivations = writers;
  let kernel: LocalKernel | undefined;
  try {
    kernel = localKernelModule.openRegistryAdminPolicyV12LocalKernel(fixture.input());
    observedWriterActivations = null;
    assert.equal(writers.length, 4);
    assert.equal(new Set(writers).size, 4);

    const shutdown = kernel.shutdown();
    assert.ok(shutdown instanceof Promise);
    await shutdown;
    assert.ok(writers.every((database) => !database.isOpen));
  } finally {
    observedWriterActivations = null;
    if (kernel !== undefined) await kernel.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("local kernel rejects a different opaque service-principal seed before writer activation", async () => {
  const fixture = createLocalKernelFixture();
  try {
    const failure = await expectRejectedBeforeWriterActivation(
      fixture.input(capturePlatformServicePrincipalSeed("different-local-kernel-service")),
    );
    assert.match(String(failure), /SEED_MISMATCH|does not match/i);
  } finally {
    fixture.remove();
  }
});

test("local kernel rejects reordered or extended input carriers before writer activation", async () => {
  const fixture = createLocalKernelFixture();
  const seed = capturePlatformServicePrincipalSeed(fixture.servicePrincipalId);
  try {
    const reordered = exactRecord<RegistryAdminPolicyV12LocalKernelInput>([
      ["servicePrincipalSeed", seed],
      ["databasePath", fixture.databasePath],
      ["requestAcceptor", fixture.requestAcceptor],
      ["serviceAcceptor", fixture.serviceAcceptor],
      ["registryRequestRoot", fixture.registryRequestRoot],
    ]);
    assert.match(
      String(await expectRejectedBeforeWriterActivation(reordered)),
      /property set or order/i,
    );

    const extended = exactRecord<RegistryAdminPolicyV12LocalKernelInput>([
      ["databasePath", fixture.databasePath],
      ["servicePrincipalSeed", seed],
      ["requestAcceptor", fixture.requestAcceptor],
      ["serviceAcceptor", fixture.serviceAcceptor],
      ["registryRequestRoot", fixture.registryRequestRoot],
      ["unexpected", true],
    ]);
    assert.match(
      String(await expectRejectedBeforeWriterActivation(extended)),
      /property set or order/i,
    );
  } finally {
    fixture.remove();
  }
});

test("local kernel rejects every publication-marker shape before writer activation", async () => {
  const markerSets = [
    [["registry", 7, 1]] as const,
    [["route-turn-authority", 12, 2]] as const,
    [["registry", 7, 1], ["route-turn-authority", 12, 2]] as const,
  ];
  for (const markerSet of markerSets) {
    const fixture = createLocalKernelFixture((database) => {
      const insert = database.prepare(
        `INSERT INTO main.platform_schema_migrations(
           component, version, applied_at_ms
         ) VALUES (?, ?, ?)`,
      );
      for (const marker of markerSet) insert.run(...marker);
    });
    try {
      await expectRejectedBeforeWriterActivation(fixture.input());
    } finally {
      fixture.remove();
    }
  }
});

test("local kernel rejects an extra application object before writer activation", async () => {
  const fixture = createLocalKernelFixture((database) => {
    database.exec(
      "CREATE TABLE main.unexpected_registry_local_kernel_object (value INTEGER) STRICT",
    );
  });
  try {
    await expectRejectedBeforeWriterActivation(fixture.input());
  } finally {
    fixture.remove();
  }
});

test("local kernel rejects a byte-drifted owned object before writer activation", async () => {
  const fixture = createLocalKernelFixture((database) => {
    database.exec(`
      DROP TRIGGER main.platform_schema_migrations_no_update;
      CREATE TRIGGER platform_schema_migrations_no_update
      BEFORE UPDATE ON platform_schema_migrations
      BEGIN
        SELECT RAISE(ABORT, 'tampered publication markers are immutable');
      END;
    `);
  });
  try {
    await expectRejectedBeforeWriterActivation(fixture.input());
  } finally {
    fixture.remove();
  }
});

test("local kernel refuses a missing path without creating a database or activating a writer", async () => {
  const directory = mkdtempSync(join(tmpdir(), "registry-local-kernel-missing-"));
  const databasePath = join(directory, "missing.sqlite");
  const input = exactRecord<RegistryAdminPolicyV12LocalKernelInput>([
    ["databasePath", databasePath],
    ["servicePrincipalSeed", capturePlatformServicePrincipalSeed("missing-path-service")],
    ["requestAcceptor", createRequestAcceptor()],
    ["serviceAcceptor", createServiceAcceptor()],
    ["registryRequestRoot", new Uint8Array(32).fill(0x52)],
  ]);
  try {
    assert.equal(existsSync(databasePath), false);
    await expectRejectedBeforeWriterActivation(input);
    assert.equal(existsSync(databasePath), false);
    assert.deepEqual(readdirSync(directory), []);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("local kernel rejects accessor and Proxy input carriers without invoking their traps or a writer", async () => {
  const seed = capturePlatformServicePrincipalSeed("carrier-test-service");
  const requestAcceptor = createRequestAcceptor();
  const serviceAcceptor = createServiceAcceptor();
  const root = new Uint8Array(32).fill(0x53);

  let getterCalls = 0;
  const accessor = Object.create(null) as Record<string, unknown>;
  Object.defineProperty(accessor, "databasePath", {
    enumerable: true,
    get() {
      getterCalls += 1;
      return "/must/not/open.sqlite";
    },
  });
  for (const [key, value] of [
    ["servicePrincipalSeed", seed],
    ["requestAcceptor", requestAcceptor],
    ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", root],
  ] as const) {
    Object.defineProperty(accessor, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  await expectRejectedBeforeWriterActivation(
    accessor as unknown as RegistryAdminPolicyV12LocalKernelInput,
  );
  assert.equal(getterCalls, 0);

  let proxyTrapCalls = 0;
  const proxy = new Proxy(
    exactRecord<RegistryAdminPolicyV12LocalKernelInput>([
      ["databasePath", "/must/not/open.sqlite"],
      ["servicePrincipalSeed", seed],
      ["requestAcceptor", requestAcceptor],
      ["serviceAcceptor", serviceAcceptor],
      ["registryRequestRoot", root],
    ]),
    {
      ownKeys() {
        proxyTrapCalls += 1;
        return [];
      },
    },
  );
  await expectRejectedBeforeWriterActivation(proxy);
  assert.equal(proxyTrapCalls, 0);
});

test("local kernel reads request-root geometry through native brands and rejects unsafe backing", async () => {
  const fixture = createLocalKernelFixture();
  const invalidRoots: Uint8Array[] = [
    new Uint8Array(31),
    new Uint8Array(new ArrayBuffer(33), 1, 32),
  ];
  if (typeof SharedArrayBuffer === "function") {
    invalidRoots.push(new Uint8Array(new SharedArrayBuffer(32)));
  }
  const ResizableArrayBuffer = ArrayBuffer as unknown as new(
    byteLength: number,
    options: { readonly maxByteLength: number },
  ) => ArrayBuffer;
  const resizable = new ResizableArrayBuffer(32, { maxByteLength: 64 });
  if ((resizable as ArrayBuffer & { readonly resizable?: boolean }).resizable === true) {
    invalidRoots.push(new Uint8Array(resizable));
  }
  const detachedBacking = new ArrayBuffer(32);
  const detached = new Uint8Array(detachedBacking);
  structuredClone(detachedBacking, { transfer: [detachedBacking] });
  invalidRoots.push(detached);

  const shadowed = new Uint8Array(new ArrayBuffer(64), 16, 32);
  Object.defineProperties(shadowed, {
    buffer: { value: new ArrayBuffer(32), enumerable: false },
    byteOffset: { value: 0, enumerable: false },
    byteLength: { value: 32, enumerable: false },
  });
  invalidRoots.push(shadowed);

  try {
    for (const registryRequestRoot of invalidRoots) {
      const input = exactRecord<RegistryAdminPolicyV12LocalKernelInput>([
        ["databasePath", fixture.databasePath],
        ["servicePrincipalSeed", capturePlatformServicePrincipalSeed(
          fixture.servicePrincipalId,
        )],
        ["requestAcceptor", fixture.requestAcceptor],
        ["serviceAcceptor", fixture.serviceAcceptor],
        ["registryRequestRoot", registryRequestRoot],
      ]);
      await expectRejectedBeforeWriterActivation(input);
    }
  } finally {
    fixture.remove();
  }
});

test("local kernel rejects mode-0644, hard-linked, and symbolic-link database paths without repair", async () => {
  const modeFixture = createLocalKernelFixture();
  try {
    chmodSync(modeFixture.databasePath, 0o644);
    await expectRejectedBeforeWriterActivation(modeFixture.input());
    assert.equal(statSync(modeFixture.databasePath).mode & 0o7777, 0o644);
  } finally {
    modeFixture.remove();
  }

  const hardlinkFixture = createLocalKernelFixture();
  try {
    const secondPath = join(hardlinkFixture.directory, "registry-hardlink.sqlite");
    linkSync(hardlinkFixture.databasePath, secondPath);
    await expectRejectedBeforeWriterActivation(hardlinkFixture.input());
    assert.equal(lstatSync(hardlinkFixture.databasePath).nlink, 2);
  } finally {
    hardlinkFixture.remove();
  }

  const symlinkFixture = createLocalKernelFixture();
  try {
    const symlinkPath = join(symlinkFixture.directory, "registry-symlink.sqlite");
    symlinkSync(symlinkFixture.databasePath, symlinkPath);
    const input = exactRecord<RegistryAdminPolicyV12LocalKernelInput>([
      ["databasePath", symlinkPath],
      ["servicePrincipalSeed", capturePlatformServicePrincipalSeed(
        symlinkFixture.servicePrincipalId,
      )],
      ["requestAcceptor", symlinkFixture.requestAcceptor],
      ["serviceAcceptor", symlinkFixture.serviceAcceptor],
      ["registryRequestRoot", symlinkFixture.registryRequestRoot],
    ]);
    await expectRejectedBeforeWriterActivation(input);
    assert.equal(lstatSync(symlinkPath).isSymbolicLink(), true);
  } finally {
    symlinkFixture.remove();
  }
});

test("local kernel uses its pre-path-check copy when the caller mutates the request root during path inspection", async () => {
  const fixture = createLocalKernelFixture();
  const input = fixture.input();
  const originalRoot = Array.from(fixture.registryRequestRoot);
  const current: RootCopyObservation = {
    caller: fixture.registryRequestRoot,
    firstCopy: null,
    callerCopyCount: 0,
    pathMutationOccurred: false,
    downstreamCopyBytes: [],
  };
  const nativeGetuidDescriptor = Object.getOwnPropertyDescriptor(process, "getuid");
  const nativeGetuid = process.getuid;
  const expectedUid = statSync(fixture.directory).uid;
  const writers: DatabaseSync[] = [];
  let kernel: LocalKernel | undefined;
  rootCopyObservation = current;
  observedWriterActivations = writers;
  Object.defineProperty(process, "getuid", {
    configurable: true,
    enumerable: nativeGetuidDescriptor?.enumerable ?? true,
    writable: true,
    value: function observedPathOwnershipCheck(): number {
      if (!current.pathMutationOccurred) {
        assert.notEqual(
          current.firstCopy,
          null,
          "root must be copied before the first path ownership check",
        );
        fixture.registryRequestRoot.fill(0xee);
        current.pathMutationOccurred = true;
      }
      return typeof nativeGetuid === "function" ? nativeGetuid() : expectedUid;
    },
  });
  try {
    kernel = localKernelModule.openRegistryAdminPolicyV12LocalKernel(input);
    assert.equal(current.pathMutationOccurred, true);
    assert.deepEqual(Array.from(fixture.registryRequestRoot), new Array(32).fill(0xee));
    assert.deepEqual(Array.from(current.firstCopy!), originalRoot);
    assert.equal(current.callerCopyCount, 1);
    assert.ok(current.downstreamCopyBytes.length >= 1);
    assert.ok(current.downstreamCopyBytes.every((bytes) =>
      bytes.length === originalRoot.length &&
      bytes.every((value, index) => value === originalRoot[index])
    ));
    assert.equal(writers.length, 4);
  } finally {
    if (nativeGetuidDescriptor === undefined) delete (process as { getuid?: unknown }).getuid;
    else Object.defineProperty(process, "getuid", nativeGetuidDescriptor);
    observedWriterActivations = null;
    rootCopyObservation = null;
    if (kernel !== undefined) await kernel.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("local kernel stops after an admitted-snapshot Better close failure and opens no Node writer", async () => {
  const fixture = createLocalKernelFixture();
  const closeFailure = new Error("injected Registry-local admission close failure");
  injectedBetterCloseFailure = closeFailure;
  injectedBetterCloseAttempts = 0;
  try {
    const failure = await expectRejectedBeforeWriterActivation(fixture.input());
    assert.strictEqual(failure, closeFailure);
    assert.equal(injectedBetterCloseAttempts, 1);
  } finally {
    injectedBetterCloseFailure = null;
    fixture.remove();
  }
});

test("local kernel terminally closes its admitted snapshot when Better close throws before native close", async () => {
  const fixture = createLocalKernelFixture();
  const closeFailure = new Error(
    "injected pre-native Registry-local admission close failure",
  );
  injectedBetterPreNativeCloseFailure = closeFailure;
  observedBetterCloseCalls = 0;
  lastObservedBetterConnection = null;
  try {
    const failure = await expectRejectedBeforeWriterActivation(fixture.input());
    assert.strictEqual(failure, closeFailure);
    assert.equal(observedBetterCloseCalls, 2);
    assert.notEqual(lastObservedBetterConnection, null);
    assert.equal(lastObservedBetterConnection!.open, false);
  } finally {
    injectedBetterPreNativeCloseFailure = null;
    fixture.remove();
  }
});

test("local kernel revalidates same-inode content changed after its first snapshot", async () => {
  const fixture = createLocalKernelFixture();
  let mutationCompleted = false;
  observedBetterCloseCalls = 0;
  betterNativeCloseObserver = (_database, ordinal) => {
    if (ordinal !== 1) return;
    const existingOnly = pathToFileURL(fixture.databasePath);
    existingOnly.searchParams.set("mode", "rw");
    const mutator = new DatabaseSync(existingOnly, {
      timeout: 0,
      readOnly: false,
      allowExtension: false,
      enableForeignKeyConstraints: true,
      enableDoubleQuotedStringLiterals: false,
    });
    try {
      mutator.exec("DROP TRIGGER main.platform_schema_migrations_no_update");
      mutationCompleted = true;
    } finally {
      mutator.close();
    }
  };
  try {
    const before = statSync(fixture.databasePath, { bigint: true });
    await expectRejectedBeforeWriterActivation(fixture.input());
    const after = statSync(fixture.databasePath, { bigint: true });
    assert.equal(mutationCompleted, true);
    assert.equal(after.dev, before.dev);
    assert.equal(after.ino, before.ino);
    const verifier = new DatabaseSync(fixture.databasePath, { readOnly: true });
    try {
      const row = verifier.prepare(
        `SELECT COUNT(*) AS object_count
         FROM main.sqlite_schema
         WHERE type = 'trigger'
           AND name = 'platform_schema_migrations_no_update'`,
      ).get() as { readonly object_count?: unknown } | undefined;
      assert.equal(row?.object_count, 0);
    } finally {
      verifier.close();
    }
  } finally {
    betterNativeCloseObserver = null;
    fixture.remove();
  }
});

test("local kernel holds the write barrier through aggregate reopen and writer activation", async () => {
  const fixture = createLocalKernelFixture();
  let mutationAttempted = false;
  let mutationFailure: unknown;
  const writers: DatabaseSync[] = [];
  observedWriterActivations = writers;
  configuredWriterObserver = (_database, ordinal) => {
    if (ordinal !== 4) return;
    const existingOnly = pathToFileURL(fixture.databasePath);
    existingOnly.searchParams.set("mode", "rw");
    const mutator = new DatabaseSync(existingOnly, {
      timeout: 0,
      readOnly: false,
      allowExtension: false,
      enableForeignKeyConstraints: true,
      enableDoubleQuotedStringLiterals: false,
    });
    try {
      mutationAttempted = true;
      mutator.exec("DROP TRIGGER main.platform_schema_migrations_no_update");
    } catch (error) {
      mutationFailure = error;
    } finally {
      mutator.close();
    }
  };
  let kernel: LocalKernel | undefined;
  try {
    kernel = localKernelModule.openRegistryAdminPolicyV12LocalKernel(fixture.input());
    assert.equal(mutationAttempted, true);
    assert.equal(writers.length, 4);
    assert.match(String(mutationFailure), /SQLITE_BUSY|database is locked/i);
    const verifier = new DatabaseSync(fixture.databasePath, { readOnly: true });
    try {
      const row = verifier.prepare(
        `SELECT COUNT(*) AS object_count
         FROM main.sqlite_schema
         WHERE type = 'trigger'
           AND name = 'platform_schema_migrations_no_update'`,
      ).get() as { readonly object_count?: unknown } | undefined;
      assert.equal(row?.object_count, 1);
    } finally {
      verifier.close();
    }
  } finally {
    observedWriterActivations = null;
    configuredWriterObserver = null;
    if (kernel !== undefined) await kernel.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("local kernel preserves barrier and writer cleanup failures before any runtime escapes", async () => {
  const fixture = createLocalKernelFixture();
  const barrierFailure = new Error("injected activation barrier close failure");
  const writerFailure = new Error("injected activated writer close failure");
  const writers: DatabaseSync[] = [];
  injectedBarrierCloseFailure = barrierFailure;
  injectedWriterCloseFailure = writerFailure;
  observedWriterActivations = writers;
  let escaped: LocalKernel | undefined;
  let failure: unknown;
  try {
    try {
      escaped = localKernelModule.openRegistryAdminPolicyV12LocalKernel(fixture.input());
    } catch (error) {
      failure = error;
    }
    assert.equal(escaped, undefined);
    assert.equal(writers.length, 4);
    assert.ok(errorTreeContains(failure, barrierFailure));
    assert.ok(errorTreeContains(failure, writerFailure));
    assert.ok(writers.every((database) => !database.isOpen));
  } finally {
    observedWriterActivations = null;
    injectedBarrierCloseFailure = null;
    injectedWriterCloseFailure = null;
    if (escaped !== undefined) await escaped.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("local kernel does not demand restart when its outer barrier close retry succeeds", async () => {
  const fixture = createLocalKernelFixture();
  const firstCloseFailure = new Error("injected first barrier pre-native close failure");
  const secondCloseFailure = new Error("injected second barrier pre-native close failure");
  injectedBarrierPreNativeCloseFailures = [firstCloseFailure, secondCloseFailure];
  const writers: DatabaseSync[] = [];
  observedWriterActivations = writers;
  let escaped: LocalKernel | undefined;
  let failure: unknown;
  try {
    try {
      escaped = localKernelModule.openRegistryAdminPolicyV12LocalKernel(fixture.input());
    } catch (error) {
      failure = error;
    }
    assert.equal(escaped, undefined);
    assert.ok(errorTreeContains(failure, firstCloseFailure));
    assert.ok(errorTreeContains(failure, secondCloseFailure));
    assert.equal(errorTreeContainsCode(failure, "PROCESS_RESTART_REQUIRED"), false);
    assert.equal(injectedBarrierPreNativeCloseFailures.length, 0);
    assert.ok(writers.every((database) => !database.isOpen));

    const existingOnly = pathToFileURL(fixture.databasePath);
    existingOnly.searchParams.set("mode", "rw");
    const verifier = new DatabaseSync(existingOnly, { timeout: 0, readOnly: false });
    try {
      verifier.exec("BEGIN IMMEDIATE; ROLLBACK");
    } finally {
      verifier.close();
    }
  } finally {
    observedWriterActivations = null;
    injectedBarrierPreNativeCloseFailures = [];
    if (escaped !== undefined) await escaped.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("local kernel tears writers down when barrier close returns without closing", async () => {
  const fixture = createLocalKernelFixture();
  injectedBarrierNoopCloses = 2;
  const writers: DatabaseSync[] = [];
  observedWriterActivations = writers;
  let escaped: LocalKernel | undefined;
  let failure: unknown;
  try {
    try {
      escaped = localKernelModule.openRegistryAdminPolicyV12LocalKernel(fixture.input());
    } catch (error) {
      failure = error;
    }
    assert.equal(escaped, undefined);
    assert.match(String(failure), /close attempts left its connection open/i);
    assert.equal(errorTreeContainsCode(failure, "PROCESS_RESTART_REQUIRED"), false);
    assert.equal(injectedBarrierNoopCloses, 0);
    assert.equal(writers.length, 4);
    assert.ok(writers.every((database) => !database.isOpen));

    const existingOnly = pathToFileURL(fixture.databasePath);
    existingOnly.searchParams.set("mode", "rw");
    const verifier = new DatabaseSync(existingOnly, { timeout: 0, readOnly: false });
    try {
      verifier.exec("BEGIN IMMEDIATE; ROLLBACK");
    } finally {
      verifier.close();
    }
  } finally {
    observedWriterActivations = null;
    injectedBarrierNoopCloses = 0;
    if (escaped !== undefined) await escaped.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("local kernel rejects a persistent path replacement made as the barrier closes", async () => {
  const fixture = createLocalKernelFixture();
  const replacementPath = join(fixture.directory, "replacement.sqlite");
  const displacedPath = join(fixture.directory, "displaced.sqlite");
  const replacement = createRegistryAdminPolicyV12MainlineTestDatabase(replacementPath);
  replacement.database.close();
  chmodSync(replacementPath, 0o600);
  const admitted = statSync(fixture.databasePath, { bigint: true });
  const writers: DatabaseSync[] = [];
  observedWriterActivations = writers;
  let replacementCompleted = false;
  barrierNativeCloseObserver = () => {
    renameSync(fixture.databasePath, displacedPath);
    renameSync(replacementPath, fixture.databasePath);
    replacementCompleted = true;
  };
  let escaped: LocalKernel | undefined;
  let failure: unknown;
  try {
    try {
      escaped = localKernelModule.openRegistryAdminPolicyV12LocalKernel(fixture.input());
    } catch (error) {
      failure = error;
    }
    assert.equal(escaped, undefined);
    assert.equal(replacementCompleted, true);
    assert.match(String(failure), /changed while its connection was opening/i);
    const current = statSync(fixture.databasePath, { bigint: true });
    assert.notEqual(current.ino, admitted.ino);
    assert.equal(writers.length, 4);
    assert.ok(writers.every((database) => !database.isOpen));
  } finally {
    observedWriterActivations = null;
    barrierNativeCloseObserver = null;
    if (escaped !== undefined) await escaped.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("runtime activation accepts only an issued fingerprint from one source importer", async () => {
  const sourceDirectory = mkdtempSync(join(tmpdir(), "registry-source-inventory-"));
  try {
    mkdirSync(join(sourceDirectory, "node_modules", "dependency"), { recursive: true });
    mkdirSync(join(sourceDirectory, "dist"), { recursive: true });
    writeFileSync(join(sourceDirectory, "source.ts"), "export const source = true;\n");
    writeFileSync(
      join(sourceDirectory, "node_modules", "dependency", "index.d.ts"),
      "export declare const dependency: true;\n",
    );
    writeFileSync(
      join(sourceDirectory, "dist", "bundle.js"),
      "export const bundle = true;\n",
    );
    assert.deepEqual(
      listSourceFiles(sourceDirectory).map((filePath) => relative(sourceDirectory, filePath)),
      ["source.ts"],
    );
  } finally {
    rmSync(sourceDirectory, { recursive: true, force: true });
  }

  const runtimePath = fileURLToPath(
    new URL("./registry-admin-policy-v12-production-runtime.ts", import.meta.url),
  );
  const localKernelPath = fileURLToPath(
    new URL("./registry-admin-policy-v12-local-kernel.ts", import.meta.url),
  );
  const sourceRoot = fileURLToPath(new URL("../", import.meta.url));
  const nonTestImporters = listSourceFiles(sourceRoot)
    .filter((filePath) => !/\.test\.[cm]?[jt]sx?$/u.test(filePath))
    .filter((filePath) => literalImportSpecifiers(filePath)
      .some((specifier) => resolvesToSource(filePath, specifier, runtimePath)))
    .map((filePath) => relative(sourceRoot, filePath).split(sep).join("/"))
    .sort();
  assert.deepEqual(nonTestImporters, [
    "platform/registry-admin-policy-v12-local-kernel.ts",
  ]);

  const runtimeSource = readFileSync(runtimePath, "utf8");
  const localKernelSource = readFileSync(localKernelPath, "utf8");
  assert.equal(runtimeSource.includes("assertExistingSecureControlPlaneDatabasePath"), false);
  assert.match(
    runtimeSource,
    /assertUnchangedControlPlaneDatabasePath\(value, admittedFingerprint\)/u,
  );
  assert.match(
    localKernelSource,
    /fingerprint: assertExistingSecureControlPlaneDatabasePath\(value\)/u,
  );
  assert.match(
    localKernelSource,
    /activateRegistryAdminPolicyV12ProductionRuntime\([\s\S]*?path\.fingerprint,[\s\S]*?\)/u,
  );

  const fixture = createLocalKernelFixture();
  const file = statSync(fixture.databasePath, { bigint: true });
  const forgedFingerprint = exactRecord<
    Parameters<ProductionRuntimeModule["activateRegistryAdminPolicyV12ProductionRuntime"]>[1]
  >([
    ["device", file.dev],
    ["inode", file.ino],
  ]);
  const activationInput = exactRecord<RegistryAdminPolicyV12ProductionRuntimeActivationInput>([
    ["databasePath", fixture.databasePath],
    ["requestAcceptor", fixture.requestAcceptor],
    ["serviceAcceptor", fixture.serviceAcceptor],
    ["registryRequestRoot", fixture.registryRequestRoot],
  ]);
  try {
    const failure = await expectOpenRejectedBeforeWriterActivation(
      () => productionRuntimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
        activationInput,
        forgedFingerprint,
        () => {},
      ),
    );
    assert.match(String(failure), /not an issued path identity/i);
  } finally {
    fixture.remove();
  }
});
