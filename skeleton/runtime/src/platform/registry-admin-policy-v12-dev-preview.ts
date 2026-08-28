/**
 * Disposable Registry/Admin v12 development-preview composition.
 *
 * This is deliberately not `initializeControlPlaneV12`: it creates one new,
 * markerless Registry-local database containing only synthetic identity data,
 * then hands that database to the existing-only local kernel. It has no reopen,
 * migration, repair, legacy, marker, or production-publication branch.
 */
import { randomBytes, randomUUID } from "node:crypto";
import {
  closeSync,
  constants as fsConstants,
  fchmodSync,
  lstatSync,
  mkdirSync,
  openSync,
} from "node:fs";
import { isAbsolute, join, parse, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { types as utilTypes } from "node:util";

import type {
  PublicationBindings,
  PublicationMutationSql,
} from "./control-plane-publication-kernel.ts";
import {
  openRegistryAdminPolicyV12LocalKernel,
} from "./registry-admin-policy-v12-local-kernel.ts";
import type {
  RegistryAdminPolicyV12ProductionRuntime,
} from "./registry-admin-policy-v12-production-runtime.ts";
import {
  assertRegistryAdminPolicyV12GlobalSchemaContribution,
  installRegistryAdminPolicyV12PublicationContribution,
} from "./registry-admin-policy-v12-publication-contribution.ts";
import type {
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedRequestContextV12,
  RegistryAuthenticatedServiceAcceptorV12,
  RegistryAuthenticatedServiceContextV12,
  RegistrySetOrgAdminActionGrantInputV12,
} from "./registry-admin-policy-v12.ts";
import {
  capturePlatformServicePrincipalSeed,
  writeFreshPlatformServicePrincipalSeed,
} from "./service-principal-seed-v1.ts";
import {
  assertExistingSecureControlPlaneDatabasePath,
  assertSecureControlPlaneDatabaseParent,
  assertUnchangedControlPlaneDatabasePath,
  type ControlPlaneDatabaseFingerprint,
} from "./sqlite-control-plane.ts";

export interface RegistryAdminPolicyV12DevPreviewInput {
  readonly stateRoot: string;
}

export interface RegistryAdminPolicyV12DevPreviewContext {
  readonly dataClassification: "SYNTHETIC_DISPOSABLE";
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly issuer: string;
  readonly roleSubjectId: string;
  readonly servicePrincipalId: string;
}

export interface RegistryAdminPolicyV12DevPreview {
  readonly mode: "DEV_PREVIEW";
  readonly runtime: RegistryAdminPolicyV12ProductionRuntime;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly context: RegistryAdminPolicyV12DevPreviewContext;
  readonly databasePath: string;
  readonly expiresAtMs: bigint;
  shutdown(): Promise<void>;
}

export class RegistryAdminPolicyV12DevPreviewError extends Error {
  constructor(message: string, options: ErrorOptions = {}) {
    super(message, options);
    this.name = "RegistryAdminPolicyV12DevPreviewError";
  }
}

type RootOrgAction = RegistrySetOrgAdminActionGrantInputV12["targetAction"];

const SYNTHETIC_CONTEXT: RegistryAdminPolicyV12DevPreviewContext = Object.freeze({
  dataClassification: "SYNTHETIC_DISPOSABLE",
  orgId: "org-dev-preview",
  applicationId: "application-dev-preview",
  installationId: "ins_AAAAAAAAAAAAAAAAAAAAAA",
  actorId: "act_AAAAAAAAAAAAAAAAAAAAAA",
  authSessionId: "was_AAAAAAAAAAAAAAAAAAAAAA",
  issuer: "https://identity.dev-preview.invalid",
  roleSubjectId: "role-registry-preview-root",
  servicePrincipalId: "registry-v12-dev-preview",
});

const ROOT_ORG_ACTIONS: readonly RootOrgAction[] = Object.freeze([
  "ADMIN_AGENT_LIST",
  "ADMIN_AGENT_READ",
  "AGENT_CREATE",
  "CONVERSATION_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "AGENT_ADMIN_GRANT_MANAGE",
]);

const PREVIEW_LIFETIME_MS = 15 * 60 * 1_000;
const SQLITE_NOW_MS = "CAST(unixepoch('subsec') * 1000 AS INTEGER)";
const TEXT_ENCODER = new TextEncoder();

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

function fail(message: string, cause?: unknown): never {
  throw new RegistryAdminPolicyV12DevPreviewError(
    message,
    cause === undefined ? {} : { cause },
  );
}

function captureStateRoot(input: RegistryAdminPolicyV12DevPreviewInput): string {
  if (
    typeof input !== "object" || input === null || utilTypes.isProxy(input) ||
    (Object.getPrototypeOf(input) !== Object.prototype &&
      Object.getPrototypeOf(input) !== null)
  ) {
    fail("DEV PREVIEW input must be one plain non-proxy data carrier");
  }
  const descriptors = Object.getOwnPropertyDescriptors(input);
  const keys = Reflect.ownKeys(descriptors);
  const stateRootDescriptor = descriptors.stateRoot;
  if (
    keys.length !== 1 || keys[0] !== "stateRoot" ||
    stateRootDescriptor === undefined || !("value" in stateRootDescriptor) ||
    stateRootDescriptor.enumerable !== true
  ) {
    fail("DEV PREVIEW input must contain only one enumerable stateRoot value");
  }
  const value = stateRootDescriptor.value;
  if (
    typeof value !== "string" || value.length === 0 || value.includes("\0") ||
    TEXT_ENCODER.encode(value).byteLength > 4_096 || !isAbsolute(value) ||
    resolve(value) !== value || value === parse(value).root
  ) {
    fail("DEV PREVIEW stateRoot must be a bounded canonical absolute directory path");
  }
  return value;
}

function modeBits(mode: number): number {
  return mode & 0o7777;
}

function assertPrivateDirectory(path: string, label: string): void {
  let stat;
  try {
    stat = lstatSync(path);
  } catch (cause) {
    fail(`${label} is unavailable`, cause);
  }
  if (!stat.isDirectory() || stat.isSymbolicLink()) {
    fail(`${label} must be a real directory`);
  }
  if (typeof process.getuid === "function" && stat.uid !== process.getuid()) {
    fail(`${label} must be owned by the current uid`);
  }
  if (modeBits(stat.mode) !== 0o700) {
    fail(`${label} must have mode 0700`);
  }
}

function ensureExplicitStateRoot(stateRoot: string): void {
  try {
    mkdirSync(stateRoot, { mode: 0o700, recursive: false });
  } catch (cause) {
    if ((cause as NodeJS.ErrnoException).code !== "EEXIST") {
      fail("DEV PREVIEW stateRoot could not be created", cause);
    }
  }
  assertPrivateDirectory(stateRoot, "DEV PREVIEW stateRoot");
}

function createRunDirectory(stateRoot: string): string {
  const runDirectory = join(
    stateRoot,
    `registry-admin-v12-dev-preview-${randomUUID()}`,
  );
  try {
    mkdirSync(runDirectory, { mode: 0o700, recursive: false });
  } catch (cause) {
    fail("DEV PREVIEW run directory must be newly and exclusively created", cause);
  }
  assertPrivateDirectory(runDirectory, "DEV PREVIEW run directory");
  return runDirectory;
}

function createExclusiveDatabasePath(runDirectory: string): Readonly<{
  readonly databasePath: string;
  readonly fingerprint: ControlPlaneDatabaseFingerprint;
}> {
  const databasePath = join(runDirectory, "authority.sqlite");
  assertSecureControlPlaneDatabaseParent(databasePath);

  let descriptor: number | null = null;
  let primary: unknown | null = null;
  try {
    descriptor = openSync(
      databasePath,
      fsConstants.O_CREAT |
        fsConstants.O_EXCL |
        fsConstants.O_RDWR |
        fsConstants.O_NOFOLLOW,
      0o600,
    );
    fchmodSync(descriptor, 0o600);
  } catch (cause) {
    primary = cause;
  }
  if (descriptor !== null) {
    try {
      closeSync(descriptor);
    } catch (cause) {
      if (primary === null) primary = cause;
      else {
        throw new AggregateError(
          [primary, cause],
          "DEV PREVIEW database creation and descriptor cleanup failed",
        );
      }
    }
  }
  if (primary !== null) {
    fail("DEV PREVIEW database must not already exist and could not be created", primary);
  }

  const stat = lstatSync(databasePath);
  if (stat.size !== 0) {
    fail("DEV PREVIEW exclusively created database is not byte-empty");
  }
  return Object.freeze({
    databasePath,
    fingerprint: assertExistingSecureControlPlaneDatabasePath(databasePath),
  });
}

function createSqlFacade(database: DatabaseSync): PublicationMutationSql {
  let savepointOrdinal = 0;
  const facade: PublicationMutationSql = {
    execute(sql: string, bindings: PublicationBindings = []): void {
      database.prepare(sql).run(...bindings);
    },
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
      return Object.freeze(database.prepare(sql).all(...bindings) as Row[]);
    },
    withSavepoint<Result>(
      _label: string,
      body: (sql: PublicationMutationSql) => Result,
    ): Result {
      const name = `registry_dev_preview_${savepointOrdinal}`;
      savepointOrdinal += 1;
      database.exec(`SAVEPOINT ${name}`);
      try {
        const result = body(facade);
        database.exec(`RELEASE SAVEPOINT ${name}`);
        return result;
      } catch (cause) {
        try {
          database.exec(`ROLLBACK TO SAVEPOINT ${name}; RELEASE SAVEPOINT ${name}`);
        } catch (rollbackCause) {
          throw new AggregateError(
            [cause, rollbackCause],
            "DEV PREVIEW publication savepoint cleanup failed",
          );
        }
        throw cause;
      }
    },
  };
  return Object.freeze(facade);
}

function pragmaInteger(database: DatabaseSync, name: string): number {
  const row = database.prepare(`PRAGMA main.${name}`).get() as
    Record<string, unknown> | undefined;
  const values = row === undefined ? [] : Object.values(row);
  if (
    values.length !== 1 || typeof values[0] !== "number" ||
    !Number.isSafeInteger(values[0])
  ) {
    fail(`DEV PREVIEW PRAGMA ${name} is not one integer`);
  }
  return values[0];
}

function configureFreshDatabase(database: DatabaseSync): void {
  database.exec(
    "PRAGMA main.foreign_keys = ON;" +
      "PRAGMA main.recursive_triggers = ON;" +
      "PRAGMA main.ignore_check_constraints = OFF;" +
      "PRAGMA main.defer_foreign_keys = OFF;" +
      "PRAGMA main.trusted_schema = OFF;" +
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
    ["busy_timeout", 5_000],
  ] as const) {
    if (pragmaInteger(database, name) !== expected) {
      fail(`DEV PREVIEW PRAGMA ${name} is not exact`);
    }
  }
}

function requireExactEmptyDatabase(database: DatabaseSync): void {
  const row = database.prepare(
    `SELECT COUNT(*) AS object_count
       FROM main.sqlite_schema`,
  ).get() as { readonly object_count?: unknown } | undefined;
  if (row?.object_count !== 0) {
    fail(
      "DEV PREVIEW accepts only its exclusively created empty database; legacy, marker, partial, or existing graphs are forbidden",
    );
  }
  const temporary = database.prepare(
    "SELECT COUNT(*) AS object_count FROM temp.sqlite_schema",
  ).get() as { readonly object_count?: unknown } | undefined;
  if (temporary?.object_count !== 0) {
    fail("DEV PREVIEW fresh database has temporary schema objects");
  }
  const databases = database.prepare(
    "SELECT name FROM main.pragma_database_list() ORDER BY seq",
  ).all();
  if (
    databases.length !== 2 || databases[0]?.name !== "main" ||
    databases[1]?.name !== "temp"
  ) {
    fail("DEV PREVIEW fresh database has an attached or shadow authority");
  }
}

function exactNowMs(database: DatabaseSync): number {
  const row = database.prepare(
    `SELECT ${SQLITE_NOW_MS} AS now_ms`,
  ).get() as { readonly now_ms?: unknown } | undefined;
  if (
    typeof row?.now_ms !== "number" || !Number.isSafeInteger(row.now_ms) ||
    row.now_ms < 0
  ) {
    fail("DEV PREVIEW SQLite clock is unavailable");
  }
  return row.now_ms;
}

function traceId(ordinal: number): string {
  return `trc_${String(ordinal).padStart(22, "0")}`;
}

function seedSyntheticContext(
  database: DatabaseSync,
  sql: PublicationMutationSql,
  servicePrincipalSeed: ReturnType<typeof capturePlatformServicePrincipalSeed>,
): bigint {
  writeFreshPlatformServicePrincipalSeed(sql, servicePrincipalSeed);

  database.prepare(
    `INSERT INTO main.web_application_installations(
       org_id, application_id, installation_id,
       identity_ingress_key_verifier,
       created_by_service_principal_id, created_trace_id, created_at_ms
     ) VALUES (?, ?, ?, ?, ?, ?, ${SQLITE_NOW_MS})`,
  ).run(
    SYNTHETIC_CONTEXT.orgId,
    SYNTHETIC_CONTEXT.applicationId,
    SYNTHETIC_CONTEXT.installationId,
    new Uint8Array(32).fill(0x11),
    SYNTHETIC_CONTEXT.servicePrincipalId,
    traceId(1),
  );

  database.prepare(
    `INSERT INTO main.platform_actor_identities(
       org_id, actor_id, issuer, provider_subject_lookup_v2,
       status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (
       ?, ?, ?, ?, 'ACTIVE', 1, ?, ?, ${SQLITE_NOW_MS}, NULL, NULL, NULL
     )`,
  ).run(
    SYNTHETIC_CONTEXT.orgId,
    SYNTHETIC_CONTEXT.actorId,
    SYNTHETIC_CONTEXT.issuer,
    new Uint8Array(32).fill(0x22),
    SYNTHETIC_CONTEXT.servicePrincipalId,
    traceId(2),
  );

  database.prepare(
    `INSERT INTO main.web_auth_session_subjects(
       org_id, application_id, installation_id, auth_session_id,
       subject_kind, subject_id
     ) VALUES (?, ?, ?, ?, 'ROLE', ?)`,
  ).run(
    SYNTHETIC_CONTEXT.orgId,
    SYNTHETIC_CONTEXT.applicationId,
    SYNTHETIC_CONTEXT.installationId,
    SYNTHETIC_CONTEXT.authSessionId,
    SYNTHETIC_CONTEXT.roleSubjectId,
  );

  const providerIssuedAtMs = exactNowMs(database);
  const expiresAtMs = providerIssuedAtMs + PREVIEW_LIFETIME_MS;
  database.prepare(
    `INSERT INTO main.web_auth_sessions(
       org_id, application_id, installation_id, auth_session_id,
       token_digest, csrf_digest, actor_id, issuer,
       provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
       group_subject_count, role_subject_count, status, row_version,
       created_by_service_principal_id, created_trace_id, created_at_ms,
       revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
     ) VALUES (
       ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?,
       0, 1, 'ACTIVE', 1, ?, ?, ${SQLITE_NOW_MS}, NULL, NULL, NULL
     )`,
  ).run(
    SYNTHETIC_CONTEXT.orgId,
    SYNTHETIC_CONTEXT.applicationId,
    SYNTHETIC_CONTEXT.installationId,
    SYNTHETIC_CONTEXT.authSessionId,
    new Uint8Array(32).fill(0x33),
    new Uint8Array(32).fill(0x44),
    SYNTHETIC_CONTEXT.actorId,
    SYNTHETIC_CONTEXT.issuer,
    providerIssuedAtMs,
    expiresAtMs,
    expiresAtMs,
    SYNTHETIC_CONTEXT.servicePrincipalId,
    traceId(3),
  );

  const insertSelector = database.prepare(
    `INSERT INTO main.platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id,
       current_revision
     ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
  );
  const insertRevision = database.prepare(
    `INSERT INTO main.platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id,
       changed_by_actor_id, changed_by_actor_assertion_id,
       changed_by_audit_event_id, seeded_by_service_principal_id,
       change_trace_id, changed_at_ms
     ) VALUES (
       ?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL,
       NULL, NULL, NULL, ?, ?, ${SQLITE_NOW_MS}
     )`,
  );
  for (let index = 0; index < ROOT_ORG_ACTIONS.length; index += 1) {
    const action = ROOT_ORG_ACTIONS[index]!;
    insertSelector.run(
      SYNTHETIC_CONTEXT.orgId,
      action,
      SYNTHETIC_CONTEXT.issuer,
      SYNTHETIC_CONTEXT.roleSubjectId,
    );
    insertRevision.run(
      SYNTHETIC_CONTEXT.orgId,
      action,
      SYNTHETIC_CONTEXT.issuer,
      SYNTHETIC_CONTEXT.roleSubjectId,
      SYNTHETIC_CONTEXT.servicePrincipalId,
      traceId(10 + index),
    );
  }
  return BigInt(expiresAtMs);
}

function assertCommittedPreviewFacts(
  database: DatabaseSync,
  sql: PublicationMutationSql,
): void {
  assertRegistryAdminPolicyV12GlobalSchemaContribution(sql);
  const marker = database.prepare(
    "SELECT COUNT(*) AS marker_count FROM main.platform_schema_migrations",
  ).get() as { readonly marker_count?: unknown } | undefined;
  if (marker?.marker_count !== 0) {
    fail("DEV PREVIEW Registry-local database must remain markerless");
  }
  const grants = database.prepare(
    `SELECT COUNT(*) AS grant_count
       FROM main.platform_org_admin_action_grants
      WHERE org_id COLLATE BINARY = ? COLLATE BINARY
        AND subject_kind COLLATE BINARY = 'ROLE' COLLATE BINARY
        AND subject_issuer COLLATE BINARY = ? COLLATE BINARY
        AND subject_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(
    SYNTHETIC_CONTEXT.orgId,
    SYNTHETIC_CONTEXT.issuer,
    SYNTHETIC_CONTEXT.roleSubjectId,
  ) as { readonly grant_count?: unknown } | undefined;
  if (grants?.grant_count !== ROOT_ORG_ACTIONS.length) {
    fail("DEV PREVIEW root organization grant set is incomplete");
  }
  if (database.prepare("PRAGMA main.foreign_key_check").all().length !== 0) {
    fail("DEV PREVIEW Registry-local graph has foreign-key violations");
  }
  const integrity = database.prepare("PRAGMA main.integrity_check").all() as
    readonly { readonly integrity_check?: unknown }[];
  if (integrity.length !== 1 || integrity[0]?.integrity_check !== "ok") {
    fail("DEV PREVIEW Registry-local graph failed SQLite integrity_check");
  }
}

function initializeFreshPreviewDatabase(
  databasePath: string,
  fingerprint: ControlPlaneDatabaseFingerprint,
  servicePrincipalSeed: ReturnType<typeof capturePlatformServicePrincipalSeed>,
): bigint {
  assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
  const existingOnly = pathToFileURL(databasePath);
  existingOnly.searchParams.set("mode", "rw");
  const database = new DatabaseSync(existingOnly, {
    timeout: 5_000,
    readOnly: false,
    readBigInts: false,
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  let transactionOpen = false;
  let primary: unknown | null = null;
  let expiresAtMs: bigint | null = null;
  try {
    configureFreshDatabase(database);
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
    requireExactEmptyDatabase(database);

    database.exec("PRAGMA main.journal_mode = WAL; PRAGMA main.synchronous = FULL;");
    const journal = database.prepare("PRAGMA main.journal_mode").get() as
      { readonly journal_mode?: unknown } | undefined;
    if (journal?.journal_mode !== "wal" || pragmaInteger(database, "synchronous") !== 2) {
      fail("DEV PREVIEW database refused WAL/FULL authority mode");
    }
    requireExactEmptyDatabase(database);
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);

    database.exec("BEGIN IMMEDIATE");
    transactionOpen = true;
    const sql = createSqlFacade(database);
    installRegistryAdminPolicyV12PublicationContribution(sql);
    expiresAtMs = seedSyntheticContext(database, sql, servicePrincipalSeed);
    assertCommittedPreviewFacts(database, sql);
    database.exec("COMMIT");
    transactionOpen = false;
    database.exec("PRAGMA main.wal_checkpoint(TRUNCATE)");
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
  } catch (cause) {
    primary = cause;
    if (transactionOpen && database.isOpen) {
      try {
        database.exec("ROLLBACK");
        transactionOpen = false;
      } catch (rollbackCause) {
        primary = new AggregateError(
          [cause, rollbackCause],
          "DEV PREVIEW publication and rollback both failed",
        );
      }
    }
  }
  try {
    if (database.isOpen) database.close();
  } catch (closeCause) {
    primary = primary === null
      ? closeCause
      : new AggregateError(
        [primary, closeCause],
        "DEV PREVIEW publication and connection cleanup failed",
      );
  }
  if (database.isOpen) {
    const closeFailure = new Error(
      "DEV PREVIEW initializer retained its SQLite connection; process restart is required",
    );
    primary = primary === null
      ? closeFailure
      : new AggregateError([primary, closeFailure], closeFailure.message);
  }
  if (primary !== null) throw primary;
  if (expiresAtMs === null) fail("DEV PREVIEW publication produced no identity expiry");
  assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
  return expiresAtMs;
}

function createContextCapabilities(expiresAtMs: bigint): Readonly<{
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
}> {
  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", SYNTHETIC_CONTEXT.orgId],
    ["applicationId", SYNTHETIC_CONTEXT.applicationId],
    ["installationId", SYNTHETIC_CONTEXT.installationId],
    ["authSessionId", SYNTHETIC_CONTEXT.authSessionId],
    ["actorId", SYNTHETIC_CONTEXT.actorId],
    ["providerIssuer", SYNTHETIC_CONTEXT.issuer],
    ["expiresAtMs", expiresAtMs],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", SYNTHETIC_CONTEXT.servicePrincipalId],
  ]);

  const acceptedRequests = new WeakSet<object>();
  const acceptedServices = new WeakSet<object>();
  const requestAcceptorReceivers = new WeakSet<object>();
  const serviceAcceptorReceivers = new WeakSet<object>();
  acceptedRequests.add(request as object);
  acceptedServices.add(service as object);

  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept",
    function accept(
      this: RegistryAuthenticatedRequestAcceptorV12,
      value: unknown,
    ): RegistryAuthenticatedRequestContextV12 {
      if (
        !requestAcceptorReceivers.has(this as object) ||
        typeof value !== "object" || value === null ||
        !acceptedRequests.has(value)
      ) {
        throw new TypeError("foreign DEV PREVIEW request context");
      }
      return request;
    },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept",
    function accept(
      this: RegistryAuthenticatedServiceAcceptorV12,
      value: unknown,
    ): RegistryAuthenticatedServiceContextV12 {
      if (
        !serviceAcceptorReceivers.has(this as object) ||
        typeof value !== "object" || value === null ||
        !acceptedServices.has(value)
      ) {
        throw new TypeError("foreign DEV PREVIEW service context");
      }
      return service;
    },
  ]]);
  requestAcceptorReceivers.add(requestAcceptor as object);
  serviceAcceptorReceivers.add(serviceAcceptor as object);
  return Object.freeze({ request, service, requestAcceptor, serviceAcceptor });
}

/**
 * Start one fresh, disposable, markerless Registry/Admin v12 DEV PREVIEW.
 *
 * `stateRoot` is explicit. Each invocation exclusively creates a different run
 * directory and database; existing state is never opened, removed, repaired,
 * migrated, or overwritten. `shutdown()` closes runtime connections but leaves
 * the synthetic database in place for inspection and caller-owned disposal.
 */
export function startRegistryAdminPolicyV12DevPreview(
  input: RegistryAdminPolicyV12DevPreviewInput,
): RegistryAdminPolicyV12DevPreview {
  const stateRoot = captureStateRoot(input);
  const servicePrincipalSeed = capturePlatformServicePrincipalSeed(
    SYNTHETIC_CONTEXT.servicePrincipalId,
  );
  ensureExplicitStateRoot(stateRoot);
  const runDirectory = createRunDirectory(stateRoot);
  const path = createExclusiveDatabasePath(runDirectory);
  try {
    const expiresAtMs = initializeFreshPreviewDatabase(
      path.databasePath,
      path.fingerprint,
      servicePrincipalSeed,
    );
    const capabilities = createContextCapabilities(expiresAtMs);
    const registryRequestRoot = new Uint8Array(randomBytes(32));
    let runtime: RegistryAdminPolicyV12ProductionRuntime;
    try {
      runtime = openRegistryAdminPolicyV12LocalKernel(exactRecord([
        ["databasePath", path.databasePath],
        ["servicePrincipalSeed", servicePrincipalSeed],
        ["requestAcceptor", capabilities.requestAcceptor],
        ["serviceAcceptor", capabilities.serviceAcceptor],
        ["registryRequestRoot", registryRequestRoot],
      ]));
    } finally {
      registryRequestRoot.fill(0);
    }

    return exactRecord<RegistryAdminPolicyV12DevPreview>([
      ["mode", "DEV_PREVIEW"],
      ["runtime", runtime],
      ["request", capabilities.request],
      ["service", capabilities.service],
      ["context", SYNTHETIC_CONTEXT],
      ["databasePath", path.databasePath],
      ["expiresAtMs", expiresAtMs],
      [
        "shutdown",
        function shutdown(): Promise<void> {
          return runtime.shutdown();
        },
      ],
    ]);
  } catch (cause) {
    throw new AggregateError(
      [cause],
      `DEV PREVIEW startup failed; retained database is at ${path.databasePath}`,
    );
  }
}
