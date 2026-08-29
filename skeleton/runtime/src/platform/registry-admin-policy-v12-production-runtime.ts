import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { types as utilTypes } from "node:util";

import BetterSqlite3 from "better-sqlite3";

import {
  createRegistryAdminPolicyConfiguredRolesV12,
  createRegistryAdminPolicyV12Assembly,
  type RegistryAdminPolicyConfiguredRolesLifetimeV12,
} from "./registry-admin-policy-v12-production-assembly.ts";
import { createRegistryStoredActorFactAggregateReopenPortV12 } from
  "./registry-admin-policy-v12-aggregate-reopen.ts";
import {
  createRegistrySessionGenesisSqliteBridgeV12,
  type RegistrySessionGenesisSqliteBridgeLifetimeV12,
} from "./registry-admin-policy-v12-session-create-sqlite.ts";
import {
  createRegistryAgentAssetOperationsV12,
  type RegistryAgentAssetOperationsLifetimeV12,
  type RegistryAgentAssetWriterV12,
} from "./registry-agent-assets-v12-operations.ts";
import {
  createRegistryAgentConfigurationOperationsV12,
  type RegistryAgentConfigurationOperationsLifetimeV12,
  type RegistryAgentConfigurationWriterV12,
} from "./registry-agent-configuration-v12-operations.ts";
import {
  assertCanonicalControlPlaneDatabasePath,
  assertUnchangedControlPlaneDatabasePath,
  type ControlPlaneDatabaseFingerprint,
} from "./sqlite-control-plane.ts";
import type {
  RegistryAdminPolicyReaderV12,
  RegistryAdminPolicyWriterV12,
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedServiceAcceptorV12,
} from "./registry-admin-policy-v12.ts";

/** @internal Consumed only by the Registry-local kernel after path admission. */
export interface RegistryAdminPolicyV12ProductionRuntimeActivationInput {
  readonly databasePath: string;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
}

export interface RegistryAdminPolicyV12ProductionRuntime {
  readonly registryWriter: RegistryAdminPolicyWriterV12;
  readonly registryReader: RegistryAdminPolicyReaderV12;
  readonly assetWriter: RegistryAgentAssetWriterV12;
  readonly configurationWriter: RegistryAgentConfigurationWriterV12;
  shutdown(): Promise<void>;
}

class RegistryProductionRuntimeCleanupError extends Error {
  constructor(
    readonly code: "CLEANUP_RETRY_REQUIRED" | "PROCESS_RESTART_REQUIRED",
    message: string,
  ) {
    super(message);
    this.name = "RegistryProductionRuntimeCleanupError";
  }
}

type RuntimeState =
  | "BUILDING"
  | "OPEN"
  | "DRAINING"
  | "CLOSING"
  | "CLOSE_FAILED"
  | "CLOSED";
type NodeConnectionPhase = "BLOCKED" | "CONFIGURED_WRITERS" | "OPEN";

interface RuntimeSource {
  state: RuntimeState;
  readonly databasePath: string;
  readonly fingerprint: ControlPlaneDatabaseFingerprint;
  readonly inFlight: Set<object>;
  startupBetterConnections: BetterSqlite3.Database[] | null;
  registryLifetime: RegistryAdminPolicyConfiguredRolesLifetimeV12 | null;
  sessionLifetime: RegistrySessionGenesisSqliteBridgeLifetimeV12 | null;
  assetLifetime: RegistryAgentAssetOperationsLifetimeV12 | null;
  configurationLifetime: RegistryAgentConfigurationOperationsLifetimeV12 | null;
  registryClose: Function | null;
  sessionClose: Function | null;
  assetClose: Function | null;
  configurationClose: Function | null;
  registryWriterDatabase: DatabaseSync | null;
  sessionWriterDatabase: DatabaseSync | null;
  assetWriterDatabase: DatabaseSync | null;
  configurationWriterDatabase: DatabaseSync | null;
  nodeConnectionPhase: NodeConnectionPhase;
  shutdownPromise: Promise<void> | null;
  resolveShutdown: (() => void) | null;
  rejectShutdown: ((reason: unknown) => void) | null;
}

const OBJECT_CREATE = Object.create;
const OBJECT_DEFINE_PROPERTY = Object.defineProperty;
const OBJECT_FREEZE = Object.freeze;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTORS = Object.getOwnPropertyDescriptors;
const OBJECT_GET_OWN_PROPERTY_DESCRIPTOR = Object.getOwnPropertyDescriptor;
const OBJECT_GET_PROTOTYPE_OF = Object.getPrototypeOf;
const REFLECT_APPLY = Reflect.apply;
const REFLECT_OWN_KEYS = Reflect.ownKeys;
const IS_PROXY = utilTypes.isProxy;
const IS_PROMISE = utilTypes.isPromise;
const DATABASE_CLOSE = DatabaseSync.prototype.close;
const BETTER_CLOSE = BetterSqlite3.prototype.close;
const PROMISE_THEN = Promise.prototype.then;
const PROMISE_CONSTRUCTOR = Promise;
const AGGREGATE_ERROR = AggregateError;
const UINT8_ARRAY_SET = Uint8Array.prototype.set;
const TEXT_ENCODER = new TextEncoder();
const SET_ADD = Set.prototype.add;
const SET_DELETE = Set.prototype.delete;
const SET_SIZE = Object.getOwnPropertyDescriptor(Set.prototype, "size")!.get!;
const WEAK_MAP_GET = WeakMap.prototype.get;
const WEAK_MAP_SET = WeakMap.prototype.set;
const SURFACE_SOURCES = new WeakMap<object, RuntimeSource>();
const TERMINAL_CLOSE_ATTEMPTS = 2;

const REGISTRY_WRITER_METHODS = [
  "prepareCreateAgent",
  "commitCreateAgent",
  "prepareSetOrgAdminActionGrant",
  "commitSetOrgAdminActionGrant",
  "prepareSetAgentAdminActionGrant",
  "commitSetAgentAdminActionGrant",
  "prepareCreateWebConversation",
  "commitCreateWebConversation",
  "prepareSetWebConversationStatus",
  "commitSetWebConversationStatus",
  "prepareSetConversationAgentMembership",
  "commitSetConversationAgentMembership",
  "prepareSetInteractionActionGrant",
  "commitSetInteractionActionGrant",
  "prepareCreateSession",
  "commitCreateSession",
] as const;

const REGISTRY_READER_METHODS = [
  "listAdminAgentsPage",
  "readAdminAgentBootstrap",
  "listSelectableAgentsPage",
  "listSessionsPage",
  "openSession",
  "authorizeSessionMessage",
] as const;

const ASSET_WRITER_METHODS = [
  "preparePublishToolManifestV2",
  "commitPublishToolManifestV2",
  "preparePublishSkillVersionV2",
  "commitPublishSkillVersionV2",
] as const;

const CONFIGURATION_WRITER_METHODS = [
  "preparePublishAgentConfigurationV2",
  "commitPublishAgentConfigurationV2",
] as const;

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

function captureFactoryInput(
  value: RegistryAdminPolicyV12ProductionRuntimeActivationInput,
): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" || value === null ||
    (REFLECT_APPLY(IS_PROXY, utilTypes, [value]) as boolean) ||
    (OBJECT_GET_PROTOTYPE_OF(value) !== Object.prototype &&
      OBJECT_GET_PROTOTYPE_OF(value) !== null)
  ) {
    throw new TypeError("production runtime input must be a plain non-proxy data carrier");
  }
  const descriptors = OBJECT_GET_OWN_PROPERTY_DESCRIPTORS(value);
  const keys = [
    "databasePath", "requestAcceptor", "serviceAcceptor", "registryRequestRoot",
  ] as const;
  const ownKeys = REFLECT_OWN_KEYS(descriptors);
  if (ownKeys.length !== keys.length || ownKeys.some((key, index) => key !== keys[index])) {
    throw new TypeError("production runtime input has an invalid property set or order");
  }
  const result = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const key of keys) {
    const descriptor = descriptors[key];
    if (descriptor === undefined || !("value" in descriptor) || descriptor.enumerable !== true) {
      throw new TypeError(`production runtime input.${key} must be an enumerable own data property`);
    }
    OBJECT_DEFINE_PROPERTY(result, key, { value: descriptor.value, enumerable: true });
  }
  return OBJECT_FREEZE(result);
}

function captureOwnMethod(value: unknown, name: string, label: string): Function {
  if (
    (typeof value !== "object" && typeof value !== "function") || value === null ||
    (REFLECT_APPLY(IS_PROXY, utilTypes, [value]) as boolean)
  ) {
    throw new TypeError(`${label} must be a non-proxy capability`);
  }
  const descriptor = OBJECT_GET_OWN_PROPERTY_DESCRIPTOR(value, name);
  if (
    descriptor === undefined || !("value" in descriptor) ||
    typeof descriptor.value !== "function" || descriptor.enumerable !== true ||
    (REFLECT_APPLY(IS_PROXY, utilTypes, [descriptor.value]) as boolean)
  ) {
    throw new TypeError(`${label}.${name} must be an enumerable own non-proxy data method`);
  }
  return descriptor.value;
}

function copyRegistryRequestRoot(value: unknown): Uint8Array {
  if (
    typeof value !== "object" || value === null ||
    (REFLECT_APPLY(IS_PROXY, utilTypes, [value]) as boolean) ||
    OBJECT_GET_PROTOTYPE_OF(value) !== Uint8Array.prototype ||
    !(value instanceof Uint8Array) || value.byteOffset !== 0 || value.byteLength !== 32 ||
    value.buffer.byteLength !== 32 ||
    (typeof SharedArrayBuffer !== "undefined" && value.buffer instanceof SharedArrayBuffer) ||
    (value.buffer as ArrayBuffer & { readonly resizable?: boolean }).resizable === true
  ) {
    throw new TypeError("registryRequestRoot must be an exact private 32-byte Uint8Array");
  }
  const copy = new Uint8Array(32);
  REFLECT_APPLY(UINT8_ARRAY_SET, copy, [value]);
  return copy;
}

function validateDatabasePath(
  value: unknown,
  admittedFingerprint: ControlPlaneDatabaseFingerprint,
): Readonly<{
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
  assertUnchangedControlPlaneDatabasePath(value, admittedFingerprint);
  return OBJECT_FREEZE({
    databasePath: value,
    fingerprint: admittedFingerprint,
  });
}

function assertPathUnchanged(source: RuntimeSource): void {
  assertUnchangedControlPlaneDatabasePath(source.databasePath, source.fingerprint);
}

function closeNodeIfOpen(database: DatabaseSync): void {
  if (database.isOpen) REFLECT_APPLY(DATABASE_CLOSE, database, []);
}

function closeBetterIfOpen(database: BetterSqlite3.Database): void {
  if (database.open) REFLECT_APPLY(BETTER_CLOSE, database, []);
}

function terminalCloseNode(
  database: DatabaseSync,
  failures: unknown[],
  label: string,
  retryable: boolean,
): void {
  for (let attempt = 0; attempt < TERMINAL_CLOSE_ATTEMPTS && database.isOpen; attempt += 1) {
    try {
      REFLECT_APPLY(DATABASE_CLOSE, database, []);
    } catch (error) {
      failures.push(error);
    }
  }
  if (database.isOpen) {
    failures.push(new RegistryProductionRuntimeCleanupError(
      retryable ? "CLEANUP_RETRY_REQUIRED" : "PROCESS_RESTART_REQUIRED",
      retryable
        ? `${label} remained open; call shutdown again to retry cleanup`
        : `${label} remained open; the owning process must restart`,
    ));
  }
}

function terminalCloseBetter(
  database: BetterSqlite3.Database,
  failures: unknown[],
  label: string,
): void {
  for (let attempt = 0; attempt < TERMINAL_CLOSE_ATTEMPTS && database.open; attempt += 1) {
    try {
      REFLECT_APPLY(BETTER_CLOSE, database, []);
    } catch (error) {
      failures.push(error);
    }
  }
  if (database.open) {
    failures.push(new RegistryProductionRuntimeCleanupError(
      "PROCESS_RESTART_REQUIRED",
      `${label} remained open; the owning process must restart`,
    ));
  }
}

function terminalCloseStartupBetterConnections(
  source: RuntimeSource,
  failures: unknown[],
): void {
  const connections = source.startupBetterConnections;
  if (connections === null) return;
  for (const database of connections) {
    terminalCloseBetter(database, failures, "startup Better snapshot");
  }
  if (connections.every((database) => !database.open)) {
    connections.length = 0;
    source.startupBetterConnections = null;
  }
}

function terminalCloseConfiguredWriters(
  source: RuntimeSource,
  failures: unknown[],
  retryable: boolean,
): void {
  if (source.configurationWriterDatabase !== null) {
    terminalCloseNode(
      source.configurationWriterDatabase,
      failures,
      "Configuration configured writer",
      retryable,
    );
    if (!source.configurationWriterDatabase.isOpen) {
      source.configurationWriterDatabase = null;
    }
  }
  if (source.assetWriterDatabase !== null) {
    terminalCloseNode(
      source.assetWriterDatabase,
      failures,
      "Asset configured writer",
      retryable,
    );
    if (!source.assetWriterDatabase.isOpen) source.assetWriterDatabase = null;
  }
  if (source.sessionWriterDatabase !== null) {
    terminalCloseNode(
      source.sessionWriterDatabase,
      failures,
      "SessionBridge configured writer",
      retryable,
    );
    if (!source.sessionWriterDatabase.isOpen) source.sessionWriterDatabase = null;
  }
  if (source.registryWriterDatabase !== null) {
    terminalCloseNode(
      source.registryWriterDatabase,
      failures,
      "Registry configured writer",
      retryable,
    );
    if (!source.registryWriterDatabase.isOpen) source.registryWriterDatabase = null;
  }
}

function hasOpenConfiguredWriter(source: RuntimeSource): boolean {
  return source.configurationWriterDatabase?.isOpen === true ||
    source.assetWriterDatabase?.isOpen === true ||
    source.sessionWriterDatabase?.isOpen === true ||
    source.registryWriterDatabase?.isOpen === true;
}

function failNodeSetup(database: DatabaseSync, primary: unknown): never {
  const failures: unknown[] = [primary];
  try {
    closeNodeIfOpen(database);
  } catch (closeFailure) {
    failures.push(closeFailure);
  }
  terminalCloseNode(
    database,
    failures,
    "node:sqlite production setup connection",
    false,
  );
  if (failures.length === 1) throw primary;
  throw new AGGREGATE_ERROR(
    failures,
    "node:sqlite production connection setup and cleanup failed",
  );
}

function failBetterSetup(database: BetterSqlite3.Database, primary: unknown): never {
  const failures: unknown[] = [primary];
  try {
    closeBetterIfOpen(database);
  } catch (closeFailure) {
    failures.push(closeFailure);
  }
  terminalCloseBetter(database, failures, "Better production setup connection");
  if (failures.length === 1) throw primary;
  throw new AGGREGATE_ERROR(
    failures,
    "Better production connection setup and cleanup failed",
  );
}

function configureNodeDatabase(database: DatabaseSync, queryOnly: boolean): void {
  database.exec(
    "PRAGMA main.foreign_keys = ON;" +
      "PRAGMA main.recursive_triggers = ON;" +
      "PRAGMA main.ignore_check_constraints = OFF;" +
      "PRAGMA main.defer_foreign_keys = OFF;" +
      "PRAGMA main.trusted_schema = OFF;" +
      "PRAGMA main.synchronous = FULL;" +
      `PRAGMA main.query_only = ${queryOnly ? "ON" : "OFF"};`,
  );
}

function openNodeDatabase(
  source: RuntimeSource,
  readOnly: boolean,
  readBigInts: boolean,
): DatabaseSync {
  if (
    source.nodeConnectionPhase === "BLOCKED" ||
    (readOnly && source.nodeConnectionPhase !== "OPEN") ||
    (!readOnly && source.nodeConnectionPhase !== "CONFIGURED_WRITERS")
  ) {
    throw new TypeError("node:sqlite connections are unavailable before startup reopen succeeds");
  }
  assertPathUnchanged(source);
  const location = readOnly
    ? source.databasePath
    : (() => {
      const existingOnly = pathToFileURL(source.databasePath);
      existingOnly.searchParams.set("mode", "rw");
      return existingOnly;
    })();
  const database = new DatabaseSync(location, {
    timeout: 5_000,
    readOnly,
    readBigInts,
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    configureNodeDatabase(database, readOnly);
    assertPathUnchanged(source);
    return database;
  } catch (error) {
    failNodeSetup(database, error);
  }
}

function openBetterDatabase(source: RuntimeSource): BetterSqlite3.Database {
  if (
    source.state === "CLOSING" || source.state === "CLOSED" ||
    (source.state === "BUILDING" && source.startupBetterConnections === null)
  ) {
    throw new TypeError("Better reopen connections are unavailable outside an admitted snapshot");
  }
  assertPathUnchanged(source);
  const database = new BetterSqlite3(source.databasePath, {
    fileMustExist: true,
    readonly: true,
    timeout: 5_000,
  });
  try {
    database.pragma("foreign_keys = ON");
    database.pragma("recursive_triggers = ON");
    database.pragma("ignore_check_constraints = OFF");
    database.pragma("defer_foreign_keys = OFF");
    database.pragma("trusted_schema = OFF");
    database.pragma("synchronous = FULL");
    database.pragma("query_only = ON");
    assertPathUnchanged(source);
    source.startupBetterConnections?.push(database);
    return database;
  } catch (error) {
    failBetterSetup(database, error);
  }
}

function assertStartupBetterConnectionsClosed(source: RuntimeSource): void {
  const connections = source.startupBetterConnections;
  if (connections === null || connections.length === 0) {
    throw new TypeError("startup aggregate reopen did not open a fresh Better database");
  }
  for (const database of connections) {
    if (database.open) {
      throw new TypeError("startup aggregate reopen retained a Better database handle");
    }
  }
  connections.length = 0;
  source.startupBetterConnections = null;
}

function cleanupFailedStartup(source: RuntimeSource, primary: unknown): never {
  const failures: unknown[] = [primary];
  source.nodeConnectionPhase = "BLOCKED";
  if (source.configurationLifetime !== null && source.configurationClose !== null) {
    try {
      REFLECT_APPLY(source.configurationClose, source.configurationLifetime, []);
    } catch (error) { failures.push(error); }
  }
  if (source.assetLifetime !== null && source.assetClose !== null) {
    try {
      REFLECT_APPLY(source.assetClose, source.assetLifetime, []);
    } catch (error) { failures.push(error); }
  }
  if (source.sessionLifetime !== null && source.sessionClose !== null) {
    try {
      REFLECT_APPLY(source.sessionClose, source.sessionLifetime, []);
    } catch (error) { failures.push(error); }
  }
  if (source.registryLifetime !== null && source.registryClose !== null) {
    try {
      REFLECT_APPLY(source.registryClose, source.registryLifetime, []);
    } catch (error) { failures.push(error); }
  }
  terminalCloseStartupBetterConnections(source, failures);
  terminalCloseConfiguredWriters(source, failures, false);
  source.state = "CLOSED";
  if (failures.length === 1) throw primary;
  throw new AGGREGATE_ERROR(failures, "Registry production runtime startup failed");
}

function inFlightSize(source: RuntimeSource): number {
  return REFLECT_APPLY(SET_SIZE, source.inFlight, []) as number;
}

function performShutdown(source: RuntimeSource): void {
  if (source.state !== "DRAINING" || inFlightSize(source) !== 0) return;
  source.state = "CLOSING";
  source.nodeConnectionPhase = "BLOCKED";
  const failures: unknown[] = [];
  try {
    REFLECT_APPLY(source.configurationClose!, source.configurationLifetime!, []);
  } catch (error) { failures.push(error); }
  try {
    REFLECT_APPLY(source.assetClose!, source.assetLifetime!, []);
  } catch (error) { failures.push(error); }
  try {
    REFLECT_APPLY(source.sessionClose!, source.sessionLifetime!, []);
  } catch (error) { failures.push(error); }
  try {
    REFLECT_APPLY(source.registryClose!, source.registryLifetime!, []);
  } catch (error) { failures.push(error); }
  terminalCloseConfiguredWriters(source, failures, true);
  source.state = hasOpenConfiguredWriter(source) ? "CLOSE_FAILED" : "CLOSED";
  if (failures.length === 0) {
    source.resolveShutdown!();
  } else {
    source.rejectShutdown!(
      new AGGREGATE_ERROR(failures, "Registry production runtime shutdown failed"),
    );
  }
}

function performShutdownRetry(source: RuntimeSource): void {
  source.state = "CLOSING";
  const failures: unknown[] = [];
  terminalCloseConfiguredWriters(source, failures, true);
  source.state = hasOpenConfiguredWriter(source) ? "CLOSE_FAILED" : "CLOSED";
  if (failures.length === 0) {
    source.resolveShutdown!();
  } else {
    source.rejectShutdown!(
      new AGGREGATE_ERROR(
        failures,
        "Registry production runtime shutdown cleanup retry failed",
      ),
    );
  }
}

function createShutdownPromise(source: RuntimeSource): Promise<void> {
  let resolveShutdown!: () => void;
  let rejectShutdown!: (reason: unknown) => void;
  const promise = new PROMISE_CONSTRUCTOR<void>((resolve, reject) => {
    resolveShutdown = resolve;
    rejectShutdown = reject;
  });
  source.resolveShutdown = resolveShutdown;
  source.rejectShutdown = rejectShutdown;
  source.shutdownPromise = promise;
  return promise;
}

function releaseInFlight(source: RuntimeSource, token: object): void {
  REFLECT_APPLY(SET_DELETE, source.inFlight, [token]);
  if (source.state === "DRAINING" && inFlightSize(source) === 0) performShutdown(source);
}

function createAdmittedSurface<Result extends object>(
  source: RuntimeSource,
  target: object,
  methodNames: readonly string[],
  label: string,
): Result {
  const methods = methodNames.map((name) => OBJECT_FREEZE({
    name,
    method: captureOwnMethod(target, name, label),
  }));
  const surface = OBJECT_CREATE(null) as Record<string, unknown>;
  for (const { name, method } of methods) {
    OBJECT_DEFINE_PROPERTY(surface, name, {
      enumerable: true,
      configurable: false,
      writable: false,
      value: function admittedOperation(this: object, ...args: unknown[]): unknown {
        if (REFLECT_APPLY(WEAK_MAP_GET, SURFACE_SOURCES, [this]) !== source) {
          throw new TypeError(`invalid ${label} receiver`);
        }
        if (source.state !== "OPEN") {
          throw new TypeError("Registry production runtime is not open");
        }
        const token = OBJECT_FREEZE(OBJECT_CREATE(null) as object);
        REFLECT_APPLY(SET_ADD, source.inFlight, [token]);
        let result: unknown;
        try {
          result = REFLECT_APPLY(method, target, args);
        } catch (error) {
          releaseInFlight(source, token);
          throw error;
        }
        if (REFLECT_APPLY(IS_PROMISE, utilTypes, [result]) as boolean) {
          try {
            REFLECT_APPLY(PROMISE_THEN, result, [
              () => { releaseInFlight(source, token); },
              () => { releaseInFlight(source, token); },
            ]);
          } catch (error) {
            releaseInFlight(source, token);
            throw error;
          }
          return result;
        }
        releaseInFlight(source, token);
        return result;
      },
    });
  }
  REFLECT_APPLY(WEAK_MAP_SET, SURFACE_SOURCES, [surface, source]);
  return OBJECT_FREEZE(surface) as Result;
}

function createPublicRuntime(
  source: RuntimeSource,
  registryWriterTarget: RegistryAdminPolicyWriterV12,
  registryReaderTarget: RegistryAdminPolicyReaderV12,
  assetWriterTarget: RegistryAgentAssetWriterV12,
  configurationWriterTarget: RegistryAgentConfigurationWriterV12,
): RegistryAdminPolicyV12ProductionRuntime {
  const registryWriter = createAdmittedSurface<RegistryAdminPolicyWriterV12>(
    source, registryWriterTarget, REGISTRY_WRITER_METHODS, "registry writer",
  );
  const registryReader = createAdmittedSurface<RegistryAdminPolicyReaderV12>(
    source, registryReaderTarget, REGISTRY_READER_METHODS, "registry reader",
  );
  const assetWriter = createAdmittedSurface<RegistryAgentAssetWriterV12>(
    source, assetWriterTarget, ASSET_WRITER_METHODS, "asset writer",
  );
  const configurationWriter = createAdmittedSurface<RegistryAgentConfigurationWriterV12>(
    source, configurationWriterTarget, CONFIGURATION_WRITER_METHODS, "configuration writer",
  );
  const runtime = OBJECT_CREATE(null) as RegistryAdminPolicyV12ProductionRuntime;
  for (const [key, value] of [
    ["registryWriter", registryWriter],
    ["registryReader", registryReader],
    ["assetWriter", assetWriter],
    ["configurationWriter", configurationWriter],
  ] as const) {
    OBJECT_DEFINE_PROPERTY(runtime, key, {
      value, enumerable: true, configurable: false, writable: false,
    });
  }
  OBJECT_DEFINE_PROPERTY(runtime, "shutdown", {
    enumerable: true,
    configurable: false,
    writable: false,
    value: function shutdown(this: RegistryAdminPolicyV12ProductionRuntime): Promise<void> {
      if (REFLECT_APPLY(WEAK_MAP_GET, SURFACE_SOURCES, [this as object]) !== source) {
        throw new TypeError("invalid production runtime receiver");
      }
      if (source.state === "CLOSE_FAILED") {
        const retry = createShutdownPromise(source);
        performShutdownRetry(source);
        return retry;
      }
      if (source.shutdownPromise !== null) return source.shutdownPromise;
      if (source.state !== "OPEN") throw new TypeError("Registry production runtime is not open");
      source.state = "DRAINING";
      const promise = createShutdownPromise(source);
      if (inFlightSize(source) === 0) performShutdown(source);
      return promise;
    },
  });
  REFLECT_APPLY(WEAK_MAP_SET, SURFACE_SOURCES, [runtime as object, source]);
  return OBJECT_FREEZE(runtime);
}

/**
 * Builds, reopens, and activates the complete local Registry production graph.
 * The final admission callback runs synchronously after all four writers are
 * configured but before any public capability is constructed. A callback
 * failure tears the complete internal graph down in this same call stack.
 * No database handle, owner lifetime, resolver, or reopen capability escapes.
 */
export function activateRegistryAdminPolicyV12ProductionRuntime(
  input: RegistryAdminPolicyV12ProductionRuntimeActivationInput,
  admittedFingerprint: ControlPlaneDatabaseFingerprint,
  finalizeAdmissionBarrier: () => void,
): RegistryAdminPolicyV12ProductionRuntime {
  const captured = captureFactoryInput(input);
  const path = validateDatabasePath(captured.databasePath, admittedFingerprint);
  const requestAcceptor = captured.requestAcceptor as RegistryAuthenticatedRequestAcceptorV12;
  const serviceAcceptor = captured.serviceAcceptor as RegistryAuthenticatedServiceAcceptorV12;
  captureOwnMethod(requestAcceptor, "accept", "requestAcceptor");
  captureOwnMethod(serviceAcceptor, "accept", "serviceAcceptor");
  if (
    typeof finalizeAdmissionBarrier !== "function" ||
    (REFLECT_APPLY(IS_PROXY, utilTypes, [finalizeAdmissionBarrier]) as boolean)
  ) {
    throw new TypeError("finalizeAdmissionBarrier must be a non-proxy function");
  }
  const registryRequestRoot = copyRegistryRequestRoot(captured.registryRequestRoot);
  const source: RuntimeSource = {
    state: "BUILDING",
    databasePath: path.databasePath,
    fingerprint: path.fingerprint,
    inFlight: new Set<object>(),
    startupBetterConnections: [],
    registryLifetime: null,
    sessionLifetime: null,
    assetLifetime: null,
    configurationLifetime: null,
    registryClose: null,
    sessionClose: null,
    assetClose: null,
    configurationClose: null,
    registryWriterDatabase: null,
    sessionWriterDatabase: null,
    assetWriterDatabase: null,
    configurationWriterDatabase: null,
    nodeConnectionPhase: "BLOCKED",
    shutdownPromise: null,
    resolveShutdown: null,
    rejectShutdown: null,
  };

  try {
    let registryWriterOpened = false;
    const openRegistryConfiguredWriter = (): unknown => {
      if (registryWriterOpened) {
        throw new TypeError("Registry configured writer opener is one-shot");
      }
      registryWriterOpened = true;
      const database = openNodeDatabase(source, false, false);
      source.registryWriterDatabase = database;
      return database;
    };

    let sessionWriterOpened = false;
    const openSessionConfiguredWriter = (): unknown => {
      if (sessionWriterOpened) {
        throw new TypeError("SessionBridge configured writer opener is one-shot");
      }
      sessionWriterOpened = true;
      const database = openNodeDatabase(source, false, false);
      source.sessionWriterDatabase = database;
      return database;
    };

    let assetWriterOpened = false;
    const openAssetConfiguredWriter = (): unknown => {
      if (assetWriterOpened) {
        throw new TypeError("Asset configured writer opener is one-shot");
      }
      assetWriterOpened = true;
      const database = openNodeDatabase(source, false, false);
      source.assetWriterDatabase = database;
      return database;
    };

    let configurationWriterOpened = false;
    const openConfigurationConfiguredWriter = (): unknown => {
      if (configurationWriterOpened) {
        throw new TypeError("Configuration configured writer opener is one-shot");
      }
      configurationWriterOpened = true;
      const database = openNodeDatabase(source, false, false);
      source.configurationWriterDatabase = database;
      return database;
    };
    const freshRegistryClassifierNode = (): unknown => openNodeDatabase(source, true, false);
    const freshRegistryLiveReaderNode = (): unknown => openNodeDatabase(source, true, true);
    const freshSessionNode = (): unknown => openNodeDatabase(source, true, true);
    const freshAssetNode = (): unknown => openNodeDatabase(source, true, false);
    const freshConfigurationNode = (): unknown => openNodeDatabase(source, true, false);
    const freshBetter = (): unknown => openBetterDatabase(source);

    const registryRoles = createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
      ["openConfiguredWriterConnection", openRegistryConfiguredWriter],
      ["openFreshClassifierConnection", freshRegistryClassifierNode],
      ["openFreshLiveReaderConnection", freshRegistryLiveReaderNode],
      ["openFreshReopenConnection", freshBetter],
    ]));
    source.registryLifetime = registryRoles.lifetime;
    source.registryClose = captureOwnMethod(
      registryRoles.lifetime, "close", "Registry lifetime",
    );
    const activateRegistry = captureOwnMethod(
      registryRoles.lifetime, "activateConfiguredWriter", "Registry lifetime",
    );

    const assembly = createRegistryAdminPolicyV12Assembly(exactRecord([
      ["configuredWriteRole", registryRoles.configuredWriteRole],
      ["openFreshClassifierRole", registryRoles.openFreshClassifierRole],
      ["openFreshLiveReaderRole", registryRoles.openFreshLiveReaderRole],
      ["openFreshReopenRole", registryRoles.openFreshReopenRole],
      ["requestAcceptor", requestAcceptor],
      ["serviceAcceptor", serviceAcceptor],
      ["registryRequestRoot", registryRequestRoot],
    ]));

    const sessionBridge = createRegistrySessionGenesisSqliteBridgeV12(exactRecord([
      ["openConfiguredWriterConnection", openSessionConfiguredWriter],
      ["openFreshClassifierConnection", freshSessionNode],
      ["sessionGenesisRequestAcceptor", assembly.sessionGenesisRequestAcceptor],
    ]));
    source.sessionLifetime = sessionBridge.lifetime;
    source.sessionClose = captureOwnMethod(
      sessionBridge.lifetime, "close", "SessionBridge lifetime",
    );
    const activateSession = captureOwnMethod(
      sessionBridge.lifetime, "activateConfiguredWriter", "SessionBridge lifetime",
    );

    const asset = createRegistryAgentAssetOperationsV12(exactRecord([
      ["openConfiguredWriterConnection", openAssetConfiguredWriter],
      ["openFreshClassifierConnection", freshAssetNode],
      ["openFreshReopenConnection", freshBetter],
      ["requestContextAcceptor", requestAcceptor],
      ["serviceContextAcceptor", serviceAcceptor],
      ["publishToolManifestIssuer", assembly.publishToolManifestIssuer],
      ["publishSkillVersionIssuer", assembly.publishSkillVersionIssuer],
      ["writeHandleAcceptor", assembly.writeHandleAcceptor],
      ["actorFactIntegrityPort", assembly.actorFactIntegrity],
      ["storedActorFactIntegrityPort", assembly.storedActorFactIntegrity],
    ]));
    source.assetLifetime = asset.lifetime;
    source.assetClose = captureOwnMethod(asset.lifetime, "close", "Asset lifetime");
    const activateAsset = captureOwnMethod(
      asset.lifetime, "activateConfiguredWriter", "Asset lifetime",
    );

    const configuration = createRegistryAgentConfigurationOperationsV12(exactRecord([
      ["openConfiguredWriterConnection", openConfigurationConfiguredWriter],
      ["openFreshClassifierConnection", freshConfigurationNode],
      ["openFreshReopenConnection", freshBetter],
      ["requestContextAcceptor", requestAcceptor],
      ["serviceContextAcceptor", serviceAcceptor],
      ["publishAgentConfigurationIssuer", assembly.publishAgentConfigurationIssuer],
      ["writeHandleAcceptor", assembly.writeHandleAcceptor],
      ["actorFactIntegrityPort", assembly.actorFactIntegrity],
      ["storedActorFactIntegrityPort", assembly.storedActorFactIntegrity],
      ["assetResolverPort", asset.resolver],
    ]));
    source.configurationLifetime = configuration.lifetime;
    source.configurationClose = captureOwnMethod(
      configuration.lifetime, "close", "Configuration lifetime",
    );
    const activateConfiguration = captureOwnMethod(
      configuration.lifetime, "activateConfiguredWriter", "Configuration lifetime",
    );

    const completeRLocal = captureOwnMethod(assembly, "completeRLocal", "Registry assembly");
    const registry = REFLECT_APPLY(completeRLocal, assembly, [exactRecord([
      ["sessionGenesisPort", sessionBridge.sessionGenesisPort],
    ])]) as ReturnType<typeof assembly.completeRLocal>;

    const aggregate = createRegistryStoredActorFactAggregateReopenPortV12(exactRecord([
      ["assetReopen", asset.reopen],
      ["configurationReopen", configuration.reopen],
      ["registryAdminPolicyReopen", registry.reopen],
    ]));
    assertPathUnchanged(source);
    const assertAll = captureOwnMethod(
      aggregate, "assertAllStoredActorFactsExact", "aggregate reopen",
    );
    REFLECT_APPLY(assertAll, aggregate, []);
    assertStartupBetterConnectionsClosed(source);
    assertPathUnchanged(source);

    source.nodeConnectionPhase = "CONFIGURED_WRITERS";
    REFLECT_APPLY(activateRegistry, registryRoles.lifetime, []);
    REFLECT_APPLY(activateSession, sessionBridge.lifetime, []);
    REFLECT_APPLY(activateAsset, asset.lifetime, []);
    REFLECT_APPLY(activateConfiguration, configuration.lifetime, []);
    if (
      !registryWriterOpened || !sessionWriterOpened ||
      !assetWriterOpened || !configurationWriterOpened ||
      source.registryWriterDatabase === null || source.sessionWriterDatabase === null ||
      source.assetWriterDatabase === null || source.configurationWriterDatabase === null
    ) {
      throw new TypeError("production owners did not each open exactly one configured writer");
    }
    if (
      source.registryWriterDatabase === source.sessionWriterDatabase ||
      source.registryWriterDatabase === source.assetWriterDatabase ||
      source.registryWriterDatabase === source.configurationWriterDatabase ||
      source.sessionWriterDatabase === source.assetWriterDatabase ||
      source.sessionWriterDatabase === source.configurationWriterDatabase ||
      source.assetWriterDatabase === source.configurationWriterDatabase
    ) {
      throw new TypeError("production configured writers must have distinct identities");
    }
    source.nodeConnectionPhase = "OPEN";

    assertPathUnchanged(source);
    REFLECT_APPLY(finalizeAdmissionBarrier, undefined, []);
    assertPathUnchanged(source);

    const runtime = createPublicRuntime(
      source, registry.writer, registry.reader, asset.writer, configuration.writer,
    );
    source.state = "OPEN";
    return runtime;
  } catch (error) {
    cleanupFailedStartup(source, error);
  }
}
