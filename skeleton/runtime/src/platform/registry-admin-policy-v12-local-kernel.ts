/**
 * Existing-only Registry-local kernel.
 *
 * This entry point deliberately admits only the markerless 142-object
 * Registry/Admin graph used by the local mainline. It is not the final-v12
 * global publisher and never writes either publication marker. The future
 * `initializeControlPlaneV12` must instead compose the complete Registry and
 * route/Turn authority graph in the accepted two-marker transaction.
 */
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { types as utilTypes } from "node:util";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertRegistryAdminPolicyV12GlobalSchemaContribution,
} from "./registry-admin-policy-v12-publication-contribution.ts";
import {
  activateRegistryAdminPolicyV12ProductionRuntime,
  type RegistryAdminPolicyV12ProductionRuntime,
  type RegistryAdminPolicyV12ProductionRuntimeActivationInput,
} from "./registry-admin-policy-v12-production-runtime.ts";
import type {
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedServiceAcceptorV12,
} from "./registry-admin-policy-v12.ts";
import {
  assertExactPlatformServicePrincipalSeed,
  type PlatformServicePrincipalSeed,
} from "./service-principal-seed-v1.ts";
import {
  assertCanonicalControlPlaneDatabasePath,
  assertExistingSecureControlPlaneDatabasePath,
  assertUnchangedControlPlaneDatabasePath,
  type ControlPlaneDatabaseFingerprint,
} from "./sqlite-control-plane.ts";

export interface RegistryAdminPolicyV12LocalKernelInput {
  readonly databasePath: string;
  readonly servicePrincipalSeed: PlatformServicePrincipalSeed;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}

class RegistryAdminPolicyV12LocalKernelCleanupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryAdminPolicyV12LocalKernelCleanupError";
    OBJECT_DEFINE_PROPERTY(this, "code", {
      value: "PROCESS_RESTART_REQUIRED",
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
}

type CapturedInput = Readonly<{
  readonly databasePath: string;
  readonly servicePrincipalSeed: PlatformServicePrincipalSeed;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}>;

const OBJECT_CREATE = Object.create;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTORS = Object.getOwnPropertyDescriptors;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const REFLECT_APPLY = Reflect.apply;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const IS_PROXY = utilTypes.isProxy;
const IS_UINT8_ARRAY = utilTypes.isUint8Array;
const IS_ARRAY_BUFFER = utilTypes.isArrayBuffer;
const UINT8_ARRAY_SET = Uint8Array.prototype.set;
const TEXT_ENCODER = new TextEncoder();
const BETTER_CLOSE = BetterSqlite3.prototype.close;
const NODE_DATABASE_CLOSE = DatabaseSync.prototype.close;
const TYPED_ARRAY_PROTOTYPE = Object.getPrototypeOf(Uint8Array.prototype);
const TYPED_ARRAY_BUFFER_GETTER = Object.getOwnPropertyDescriptor(
  TYPED_ARRAY_PROTOTYPE,
  "buffer",
)!.get!;
const TYPED_ARRAY_BYTE_OFFSET_GETTER = Object.getOwnPropertyDescriptor(
  TYPED_ARRAY_PROTOTYPE,
  "byteOffset",
)!.get!;
const TYPED_ARRAY_BYTE_LENGTH_GETTER = Object.getOwnPropertyDescriptor(
  TYPED_ARRAY_PROTOTYPE,
  "byteLength",
)!.get!;
const ARRAY_BUFFER_BYTE_LENGTH_GETTER = Object.getOwnPropertyDescriptor(
  ArrayBuffer.prototype,
  "byteLength",
)!.get!;
const ARRAY_BUFFER_RESIZABLE_GETTER = Object.getOwnPropertyDescriptor(
  ArrayBuffer.prototype,
  "resizable",
)?.get;

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = OBJECT_CREATE(null) as Result;
  for (const [key, value] of entries) {
    OBJECT_DEFINE_PROPERTY(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return OBJECT_FREEZE(result);
}

function copyRegistryRequestRoot(value: unknown): Uint8Array {
  if (
    typeof value !== "object" || value === null ||
    (REFLECT_APPLY(IS_PROXY, utilTypes, [value]) as boolean) ||
    !(REFLECT_APPLY(IS_UINT8_ARRAY, utilTypes, [value]) as boolean) ||
    OBJECT_GET_PROTOTYPE_OF(value) !== Uint8Array.prototype
  ) {
    throw new TypeError("registryRequestRoot must be an exact private 32-byte Uint8Array");
  }
  let backing: unknown;
  let byteOffset: number;
  let byteLength: number;
  let backingByteLength: number;
  let resizable = false;
  try {
    backing = REFLECT_APPLY(TYPED_ARRAY_BUFFER_GETTER, value, []);
    byteOffset = REFLECT_APPLY(TYPED_ARRAY_BYTE_OFFSET_GETTER, value, []) as number;
    byteLength = REFLECT_APPLY(TYPED_ARRAY_BYTE_LENGTH_GETTER, value, []) as number;
    if (!(REFLECT_APPLY(IS_ARRAY_BUFFER, utilTypes, [backing]) as boolean)) {
      throw new TypeError("registryRequestRoot backing is not an ArrayBuffer");
    }
    backingByteLength = REFLECT_APPLY(
      ARRAY_BUFFER_BYTE_LENGTH_GETTER,
      backing,
      [],
    ) as number;
    if (ARRAY_BUFFER_RESIZABLE_GETTER !== undefined) {
      resizable = REFLECT_APPLY(ARRAY_BUFFER_RESIZABLE_GETTER, backing, []) as boolean;
    }
  } catch {
    throw new TypeError("registryRequestRoot has an invalid or detached backing buffer");
  }
  if (
    byteOffset !== 0 || byteLength !== 32 || backingByteLength !== 32 || resizable
  ) {
    throw new TypeError("registryRequestRoot must be an exact private 32-byte Uint8Array");
  }
  const copy = new Uint8Array(32);
  try {
    REFLECT_APPLY(UINT8_ARRAY_SET, copy, [value]);
  } catch {
    throw new TypeError("registryRequestRoot is detached");
  }
  return copy;
}

function captureInput(value: RegistryAdminPolicyV12LocalKernelInput): CapturedInput {
  if (
    typeof value !== "object" || value === null ||
    (REFLECT_APPLY(IS_PROXY, utilTypes, [value]) as boolean) ||
    (OBJECT_GET_PROTOTYPE_OF(value) !== Object.prototype &&
      OBJECT_GET_PROTOTYPE_OF(value) !== null)
  ) {
    throw new TypeError("Registry-local kernel input must be a plain non-proxy data carrier");
  }
  const descriptors = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(value);
  const expected = [
    "databasePath",
    "servicePrincipalSeed",
    "requestAcceptor",
    "serviceAcceptor",
    "registryRequestRoot",
  ] as const;
  const keys = REFLECT_OWN_KEYS(descriptors);
  if (
    keys.length !== expected.length ||
    keys.some((key, index) => key !== expected[index])
  ) {
    throw new TypeError("Registry-local kernel input has an invalid property set or order");
  }

  const rootDescriptor = descriptors.registryRequestRoot;
  if (
    rootDescriptor === undefined || !("value" in rootDescriptor) ||
    rootDescriptor.enumerable !== true
  ) {
    throw new TypeError(
      "Registry-local kernel input.registryRequestRoot must be an enumerable own data property",
    );
  }
  // Copy the caller-owned root before any filesystem or database operation.
  const root = copyRegistryRequestRoot(rootDescriptor.value);

  const captured = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const key of expected) {
    const descriptor = descriptors[key];
    if (
      descriptor === undefined || !("value" in descriptor) ||
      descriptor.enumerable !== true
    ) {
      throw new TypeError(
        `Registry-local kernel input.${key} must be an enumerable own data property`,
      );
    }
    OBJECT_DEFINE_PROPERTY(captured, key, {
      value: key === "registryRequestRoot" ? root : descriptor.value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }

  return OBJECT_FREEZE(captured) as CapturedInput;
}

function validatePath(value: unknown): Readonly<{
  readonly databasePath: string;
  readonly fingerprint: ControlPlaneDatabaseFingerprint;
}> {
  if (
    typeof value !== "string" || value.length === 0 || value.includes("\0") ||
    TEXT_ENCODER.encode(value).byteLength > 4_096
  ) {
    throw new TypeError("databasePath must be bounded NUL-free text");
  }
  assertCanonicalControlPlaneDatabasePath(value);
  return OBJECT_FREEZE({
    databasePath: value,
    fingerprint: assertExistingSecureControlPlaneDatabasePath(value),
  });
}

function betterReadFacade(database: BetterSqlite3.Database): PublicationReadSql {
  return OBJECT_FREEZE({
    queryOne<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      return OBJECT_FREEZE(database.prepare(sql).all(...bindings) as Row[]);
    },
  });
}

function nodeReadFacade(database: DatabaseSync): PublicationReadSql {
  return OBJECT_FREEZE({
    queryOne<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      return OBJECT_FREEZE(database.prepare(sql).all(...bindings) as Row[]);
    },
  });
}

function assertPragmaValue(
  database: BetterSqlite3.Database,
  name: "foreign_keys" | "recursive_triggers" | "ignore_check_constraints" |
    "defer_foreign_keys" | "trusted_schema" | "query_only" | "synchronous",
  expected: number,
): void {
  const value = database.pragma(name, { simple: true });
  if (value !== expected) {
    throw new Error(`Registry-local kernel PRAGMA ${name} is not exact`);
  }
}

function configureSnapshot(database: BetterSqlite3.Database): void {
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  database.pragma("synchronous = FULL");
  database.pragma("query_only = ON");
  assertPragmaValue(database, "foreign_keys", 1);
  assertPragmaValue(database, "recursive_triggers", 1);
  assertPragmaValue(database, "ignore_check_constraints", 0);
  assertPragmaValue(database, "defer_foreign_keys", 0);
  assertPragmaValue(database, "trusted_schema", 0);
  assertPragmaValue(database, "query_only", 1);
  assertPragmaValue(database, "synchronous", 2);
  const journalMode = database.pragma("journal_mode", { simple: true });
  if (journalMode !== "wal") {
    throw new Error("Registry-local kernel requires an existing WAL database");
  }
}

function assertLocalFacts(
  read: PublicationReadSql,
  servicePrincipalSeed: PlatformServicePrincipalSeed,
): void {
  assertRegistryAdminPolicyV12GlobalSchemaContribution(read);
  const marker = read.queryOne<{ readonly marker_count?: unknown }>(
    "SELECT COUNT(*) AS marker_count FROM main.platform_schema_migrations",
  );
  if (marker?.marker_count !== 0) {
    throw new Error(
      "Registry-local kernel accepts only a markerless local graph; publication markers require the complete global authority graph",
    );
  }
  assertExactPlatformServicePrincipalSeed(read, servicePrincipalSeed);

  const integrity = read.queryAll<{
    readonly integrity_check?: unknown;
  }>("PRAGMA main.integrity_check");
  if (integrity.length !== 1 || integrity[0]?.integrity_check !== "ok") {
    throw new Error("Registry-local kernel SQLite integrity check failed");
  }
  if (read.queryAll("PRAGMA main.foreign_key_check").length !== 0) {
    throw new Error("Registry-local kernel foreign-key graph is not exact");
  }
}

function assertLocalSnapshot(
  database: BetterSqlite3.Database,
  servicePrincipalSeed: PlatformServicePrincipalSeed,
): void {
  const before = database.prepare(
    "SELECT total_changes() AS total_changes",
  ).get() as { readonly total_changes?: unknown } | undefined;
  if (before?.total_changes !== 0) {
    throw new Error("Registry-local kernel snapshot has invalid change accounting");
  }

  assertLocalFacts(betterReadFacade(database), servicePrincipalSeed);

  const after = database.prepare(
    "SELECT total_changes() AS total_changes",
  ).get() as { readonly total_changes?: unknown } | undefined;
  if (after?.total_changes !== before.total_changes) {
    throw new Error("Registry-local kernel admission performed a logical write");
  }
}

function closeSnapshot(
  database: BetterSqlite3.Database,
  snapshotOpen: boolean,
  primary: unknown | null,
): void {
  const failures: unknown[] = [];
  if (primary !== null) failures.push(primary);
  if (snapshotOpen) {
    try {
      database.exec("ROLLBACK");
      if (database.inTransaction) {
        throw new Error("Registry-local kernel rollback left its snapshot open");
      }
    } catch (error) {
      failures.push(error);
    }
  }
  try {
    REFLECT_APPLY(BETTER_CLOSE, database, []);
  } catch (error) {
    failures.push(error);
  }
  if (database.open) {
    try {
      REFLECT_APPLY(BETTER_CLOSE, database, []);
    } catch (error) {
      failures.push(error);
    }
  }
  if (database.open) {
    failures.push(new RegistryAdminPolicyV12LocalKernelCleanupError(
      "Registry-local admission retained its Better connection; the owning process must restart",
    ));
  }
  if (failures.length === 1) throw failures[0];
  if (failures.length > 1) {
    throw new AggregateError(
      failures,
      "Registry-local kernel admission and cleanup failed",
    );
  }
}

function admitExistingLocalGraph(
  path: Readonly<{
    readonly databasePath: string;
    readonly fingerprint: ControlPlaneDatabaseFingerprint;
  }>,
  servicePrincipalSeed: PlatformServicePrincipalSeed,
): void {
  assertUnchangedControlPlaneDatabasePath(path.databasePath, path.fingerprint);
  const database = new BetterSqlite3(path.databasePath, {
    fileMustExist: true,
    readonly: true,
    timeout: 5_000,
  });
  let snapshotOpen = false;
  let primary: unknown | null = null;
  try {
    configureSnapshot(database);
    assertUnchangedControlPlaneDatabasePath(path.databasePath, path.fingerprint);
    database.exec("BEGIN");
    snapshotOpen = true;
    assertLocalSnapshot(database, servicePrincipalSeed);
  } catch (error) {
    primary = error;
  }
  closeSnapshot(database, snapshotOpen, primary);
  assertUnchangedControlPlaneDatabasePath(path.databasePath, path.fingerprint);
}

function nodePragmaInteger(
  database: DatabaseSync,
  name: "foreign_keys" | "recursive_triggers" | "ignore_check_constraints" |
    "defer_foreign_keys" | "trusted_schema" | "query_only" | "synchronous" |
    "busy_timeout",
): number {
  const row = database.prepare(`PRAGMA main.${name}`).get() as
    Record<string, unknown> | undefined;
  const values = row === undefined ? [] : Object.values(row);
  const value = values.length === 1 ? values[0] : undefined;
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`Registry-local activation barrier PRAGMA ${name} is not an integer`);
  }
  return value;
}

function configureActivationBarrier(database: DatabaseSync): void {
  database.exec(
    "PRAGMA main.foreign_keys = ON;" +
      "PRAGMA main.recursive_triggers = ON;" +
      "PRAGMA main.ignore_check_constraints = OFF;" +
      "PRAGMA main.defer_foreign_keys = OFF;" +
      "PRAGMA main.trusted_schema = OFF;" +
      "PRAGMA main.synchronous = FULL;" +
      "PRAGMA main.query_only = OFF;" +
      "PRAGMA main.busy_timeout = 5000;",
  );
  for (const [name, expected] of [
    ["foreign_keys", 1],
    ["recursive_triggers", 1],
    ["ignore_check_constraints", 0],
    ["defer_foreign_keys", 0],
    ["trusted_schema", 0],
    ["query_only", 0],
    ["synchronous", 2],
    ["busy_timeout", 5_000],
  ] as const) {
    if (nodePragmaInteger(database, name) !== expected) {
      throw new Error(`Registry-local activation barrier PRAGMA ${name} is not exact`);
    }
  }
  const journal = database.prepare("PRAGMA main.journal_mode").get() as
    { readonly journal_mode?: unknown } | undefined;
  if (journal?.journal_mode !== "wal") {
    throw new Error("Registry-local activation barrier requires an existing WAL database");
  }
}

function assertActivationBarrierFacts(
  database: DatabaseSync,
  servicePrincipalSeed: PlatformServicePrincipalSeed,
): void {
  const before = database.prepare(
    "SELECT total_changes() AS total_changes",
  ).get() as { readonly total_changes?: unknown } | undefined;
  if (before?.total_changes !== 0) {
    throw new Error("Registry-local activation barrier has invalid change accounting");
  }
  assertLocalFacts(nodeReadFacade(database), servicePrincipalSeed);
  const after = database.prepare(
    "SELECT total_changes() AS total_changes",
  ).get() as { readonly total_changes?: unknown } | undefined;
  if (after?.total_changes !== before.total_changes) {
    throw new Error("Registry-local activation barrier performed a logical write");
  }
}

function releaseActivationBarrier(
  database: DatabaseSync,
  transactionOpen: boolean,
  finalAttempt: boolean,
): unknown[] {
  const failures: unknown[] = [];
  if (transactionOpen && database.isOpen) {
    try {
      database.exec("ROLLBACK");
    } catch (error) {
      failures.push(error);
    }
    if (database.isOpen && database.isTransaction) {
      try {
        database.exec("ROLLBACK");
      } catch (error) {
        failures.push(error);
      }
    }
  }
  if (database.isOpen) {
    try {
      REFLECT_APPLY(NODE_DATABASE_CLOSE, database, []);
    } catch (error) {
      failures.push(error);
    }
  }
  if (database.isOpen) {
    try {
      REFLECT_APPLY(NODE_DATABASE_CLOSE, database, []);
    } catch (error) {
      failures.push(error);
    }
  }
  if (database.isOpen) {
    failures.push(finalAttempt
      ? new RegistryAdminPolicyV12LocalKernelCleanupError(
        database.isTransaction
          ? "Registry-local activation barrier retained its transaction and connection; the owning process must restart"
          : "Registry-local activation barrier retained its connection; the owning process must restart",
      )
      : new Error(
        "Registry-local activation barrier close attempts left its connection open",
      ));
  }
  return failures;
}

function throwFailures(failures: readonly unknown[], message: string): never {
  if (failures.length === 1) throw failures[0];
  throw new AggregateError(failures, message);
}

function activateUnderWriteBarrier(
  path: Readonly<{
    readonly databasePath: string;
    readonly fingerprint: ControlPlaneDatabaseFingerprint;
  }>,
  activation: RegistryAdminPolicyV12ProductionRuntimeActivationInput,
  servicePrincipalSeed: PlatformServicePrincipalSeed,
): RegistryAdminPolicyV12ProductionRuntime {
  assertUnchangedControlPlaneDatabasePath(path.databasePath, path.fingerprint);
  const existingOnly = pathToFileURL(path.databasePath);
  existingOnly.searchParams.set("mode", "rw");
  const barrier = new DatabaseSync(existingOnly, {
    timeout: 5_000,
    readOnly: false,
    readBigInts: false,
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  let transactionOpen = false;
  try {
    configureActivationBarrier(barrier);
    assertUnchangedControlPlaneDatabasePath(path.databasePath, path.fingerprint);
    barrier.exec("BEGIN IMMEDIATE");
    transactionOpen = true;
    if (!barrier.isTransaction) {
      throw new Error("Registry-local activation barrier did not acquire its write lock");
    }
    assertUnchangedControlPlaneDatabasePath(path.databasePath, path.fingerprint);
    assertActivationBarrierFacts(barrier, servicePrincipalSeed);
    assertUnchangedControlPlaneDatabasePath(path.databasePath, path.fingerprint);
    return activateRegistryAdminPolicyV12ProductionRuntime(
      activation,
      path.fingerprint,
      function finalizeAdmissionBarrier(): void {
        assertUnchangedControlPlaneDatabasePath(
          path.databasePath,
          path.fingerprint,
        );
        const releaseFailures = releaseActivationBarrier(
          barrier,
          transactionOpen,
          false,
        );
        transactionOpen = barrier.isOpen && barrier.isTransaction;
        if (releaseFailures.length !== 0) {
          throwFailures(
            releaseFailures,
            "Registry-local activation write-barrier cleanup failed",
          );
        }
        assertUnchangedControlPlaneDatabasePath(
          path.databasePath,
          path.fingerprint,
        );
      },
    );
  } catch (error) {
    const failures = [error];
    if (barrier.isOpen) {
      failures.push(...releaseActivationBarrier(barrier, transactionOpen, true));
    }
    throwFailures(
      failures,
      "Registry-local activation and write-barrier cleanup failed",
    );
  }
}

/**
 * Admit and activate the existing markerless Registry-local mainline.
 * No missing file, schema, row, or publication marker is created by this root;
 * its BEGIN IMMEDIATE transaction is a startup lock and is always rolled back.
 */
export function openRegistryAdminPolicyV12LocalKernel(
  input: RegistryAdminPolicyV12LocalKernelInput,
): RegistryAdminPolicyV12ProductionRuntime {
  const captured = captureInput(input);
  const path = validatePath(captured.databasePath);
  admitExistingLocalGraph(path, captured.servicePrincipalSeed);

  const activation = exactRecord<RegistryAdminPolicyV12ProductionRuntimeActivationInput>([
    ["databasePath", path.databasePath],
    ["requestAcceptor", captured.requestAcceptor],
    ["serviceAcceptor", captured.serviceAcceptor],
    ["registryRequestRoot", captured.registryRequestRoot],
  ]);
  return activateUnderWriteBarrier(
    path,
    activation,
    captured.servicePrincipalSeed,
  );
}
