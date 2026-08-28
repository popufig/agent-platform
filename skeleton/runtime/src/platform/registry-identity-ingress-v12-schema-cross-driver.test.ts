import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
  PublicationSqlValue,
} from "./control-plane-publication-kernel.ts";
import {
  assertRegistryIdentityIngressV12Schema,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS,
  RegistryIdentityIngressV12SchemaError,
} from "./registry-identity-ingress-v12-schema.ts";

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  executeScript(sql: string): void;
  queryOne<Row extends object>(sql: string, bindings?: PublicationBindings): Row | undefined;
  queryAll<Row extends object>(sql: string, bindings?: PublicationBindings): readonly Row[];
  begin(): void;
  commit(): void;
  rollback(): void;
  close(): void;
}

function configureBetter(recursiveTriggers: boolean): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma(`recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"}`);
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  return {
    label: "better-sqlite3",
    get inTransaction() { return database.inTransaction; },
    execute(sql, bindings = []) { database.prepare(sql).run(...bindings); },
    executeScript(sql) { database.exec(sql); },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() { database.exec("BEGIN IMMEDIATE"); },
    commit() { database.exec("COMMIT"); },
    rollback() { database.exec("ROLLBACK"); },
    close() { database.close(); },
  };
}

function configureNode(recursiveTriggers: boolean): Driver {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"};
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return {
    label: "node:sqlite",
    get inTransaction() { return database.isTransaction; },
    execute(sql, bindings = []) { database.prepare(sql).run(...bindings); },
    executeScript(sql) { database.exec(sql); },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() { database.exec("BEGIN IMMEDIATE"); },
    commit() { database.exec("COMMIT"); },
    rollback() { database.exec("ROLLBACK"); },
    close() { database.close(); },
  };
}

const DRIVER_FACTORIES = [
  ["better-sqlite3", configureBetter],
  ["node:sqlite", configureNode],
] as const;

const ORG_ID = "org-A";
const APPLICATION_ID = "application-A";
const INSTALLATION_ID = `ins_${"I".repeat(22)}`;
const ACTOR_ID = `act_${"A".repeat(22)}`;
const AUTH_SESSION_ID = `was_${"S".repeat(22)}`;
const SECOND_SESSION_ID = `was_${"Q".repeat(22)}`;
const TRACE_ID = `trc_${"T".repeat(22)}`;
const REVOKE_TRACE_ID = `trc_${"R".repeat(22)}`;
const SERVICE_ID = "service/control-plane";
const ISSUER = "https://issuer.example";
const LOOKUP = Buffer.alloc(32, 0x11);
const INSTALLATION_VERIFIER = Buffer.alloc(32, 0x22);
const TOKEN_DIGEST = Buffer.alloc(32, 0x33);
const SECOND_TOKEN_DIGEST = Buffer.alloc(32, 0x55);
const CSRF_DIGEST = Buffer.alloc(32, 0x44);

const EXPECTED_COLUMNS = new Map<string, readonly (readonly [
  string,
  "TEXT" | "BLOB" | "INTEGER",
  number,
  number,
])[]>([
  ["web_application_installations", [
    ["org_id", "TEXT", 1, 1],
    ["application_id", "TEXT", 1, 2],
    ["installation_id", "TEXT", 1, 3],
    ["identity_ingress_key_verifier", "BLOB", 1, 0],
    ["created_by_service_principal_id", "TEXT", 1, 0],
    ["created_trace_id", "TEXT", 1, 0],
    ["created_at_ms", "INTEGER", 1, 0],
  ]],
  ["platform_actor_identities", [
    ["org_id", "TEXT", 1, 1],
    ["actor_id", "TEXT", 1, 2],
    ["issuer", "TEXT", 1, 0],
    ["provider_subject_lookup_v2", "BLOB", 1, 0],
    ["status", "TEXT", 1, 0],
    ["row_version", "INTEGER", 1, 0],
    ["created_by_service_principal_id", "TEXT", 1, 0],
    ["created_trace_id", "TEXT", 1, 0],
    ["created_at_ms", "INTEGER", 1, 0],
    ["revoked_by_service_principal_id", "TEXT", 0, 0],
    ["revoked_trace_id", "TEXT", 0, 0],
    ["revoked_at_ms", "INTEGER", 0, 0],
  ]],
  ["web_auth_session_subjects", [
    ["org_id", "TEXT", 1, 1],
    ["application_id", "TEXT", 1, 2],
    ["installation_id", "TEXT", 1, 3],
    ["auth_session_id", "TEXT", 1, 4],
    ["subject_kind", "TEXT", 1, 5],
    ["subject_id", "TEXT", 1, 6],
  ]],
  ["web_auth_sessions", [
    ["org_id", "TEXT", 1, 1],
    ["application_id", "TEXT", 1, 2],
    ["installation_id", "TEXT", 1, 3],
    ["auth_session_id", "TEXT", 1, 4],
    ["token_digest", "BLOB", 1, 0],
    ["csrf_digest", "BLOB", 1, 0],
    ["actor_id", "TEXT", 1, 0],
    ["issuer", "TEXT", 1, 0],
    ["provider_issued_at_ms", "INTEGER", 1, 0],
    ["provider_expires_at_ms", "INTEGER", 1, 0],
    ["expires_at_ms", "INTEGER", 1, 0],
    ["group_subject_count", "INTEGER", 1, 0],
    ["role_subject_count", "INTEGER", 1, 0],
    ["status", "TEXT", 1, 0],
    ["row_version", "INTEGER", 1, 0],
    ["created_by_service_principal_id", "TEXT", 1, 0],
    ["created_trace_id", "TEXT", 1, 0],
    ["created_at_ms", "INTEGER", 1, 0],
    ["revoked_by_service_principal_id", "TEXT", 0, 0],
    ["revoked_trace_id", "TEXT", 0, 0],
    ["revoked_at_ms", "INTEGER", 0, 0],
  ]],
]);

const EXPECTED_INDEX_DOMAINS = new Map<string, readonly string[]>([
  ["web_application_installations", [
    "org_id|application_id",
    "org_id|application_id|installation_id",
  ]],
  ["platform_actor_identities", [
    "org_id|actor_id",
    "org_id|issuer|provider_subject_lookup_v2",
  ]],
  ["web_auth_session_subjects", [
    "org_id|application_id|installation_id|auth_session_id|subject_kind|subject_id",
  ]],
  ["web_auth_sessions", [
    "auth_session_id",
    "org_id|application_id|installation_id|auth_session_id",
    "org_id|application_id|installation_id|auth_session_id|actor_id",
    "token_digest",
  ]],
]);

const EXPECTED_OBJECT_TUPLE = [
  ["table", "web_application_installations", "web_application_installations"],
  ["table", "platform_actor_identities", "platform_actor_identities"],
  ["table", "web_auth_session_subjects", "web_auth_session_subjects"],
  ["table", "web_auth_sessions", "web_auth_sessions"],
  ["trigger", "web_application_installations_no_replace", "web_application_installations"],
  ["trigger", "web_application_installations_immutable", "web_application_installations"],
  ["trigger", "web_application_installations_retained", "web_application_installations"],
  ["trigger", "platform_actor_identities_no_replace", "platform_actor_identities"],
  ["trigger", "platform_actor_identities_revoke_only", "platform_actor_identities"],
  ["trigger", "platform_actor_identities_retained", "platform_actor_identities"],
  ["trigger", "web_auth_session_subjects_no_replace", "web_auth_session_subjects"],
  ["trigger", "web_auth_session_subjects_immutable", "web_auth_session_subjects"],
  ["trigger", "web_auth_session_subjects_retained", "web_auth_session_subjects"],
  ["trigger", "web_auth_sessions_no_replace", "web_auth_sessions"],
  ["trigger", "web_auth_sessions_revoke_only", "web_auth_sessions"],
  ["trigger", "web_auth_sessions_retained", "web_auth_sessions"],
  ["trigger", "web_auth_sessions_actor_scope", "web_auth_sessions"],
  ["trigger", "web_auth_sessions_subjects_complete", "web_auth_sessions"],
] as const;

test("reports both driver and SQLite versions", (t) => {
  assert.deepEqual(
    DRIVER_FACTORIES.map(([label]) => label),
    ["better-sqlite3", "node:sqlite"],
  );
  const betterPackage = JSON.parse(fs.readFileSync(
    new URL("../../node_modules/better-sqlite3/package.json", import.meta.url),
    "utf8",
  )) as { readonly version: string };
  const diagnostics: string[] = [];
  for (const [label, factory] of DRIVER_FACTORIES) {
    const driver = factory(true);
    try {
      const sqliteVersion = driver.queryOne<{ version: string }>(
        "SELECT sqlite_version() AS version",
      )!.version;
      assert.match(sqliteVersion, /^\d+\.\d+\.\d+$/u);
      const diagnostic = label === "better-sqlite3"
          ? `${label} ${betterPackage.version}; SQLite ${sqliteVersion}`
          : `${label} Node ${process.version}; SQLite ${sqliteVersion}`;
      diagnostics.push(diagnostic);
      t.diagnostic(diagnostic);
    } finally {
      closeDriver(driver);
    }
  }
  assert.equal(diagnostics.length, 2);
  assert.match(diagnostics[0]!, /^better-sqlite3 \d+\.\d+\.\d+; SQLite \d+\.\d+\.\d+$/u);
  assert.match(diagnostics[1]!, /^node:sqlite Node v\d+\.\d+\.\d+; SQLite \d+\.\d+\.\d+$/u);
});

function mutationFacade(
  driver: Driver,
  afterExecute: (sql: string) => void = () => {},
): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true, `${driver.label}: caller transaction missing`);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true, `${driver.label}: fragment ended transaction`);
      afterExecute(sql);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("identity-ingress fragment must not request a savepoint");
    },
  };
}

function readFacade(driver: Driver): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
  };
}

function tableSnapshot(
  driver: Driver,
  table: "web_application_installations" | "platform_actor_identities" |
    "web_auth_session_subjects" | "web_auth_sessions",
): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT * FROM ${table} ORDER BY 1, 2, 3, 4`)
    .map((row) => ({ ...row }));
}

function failureMessage(action: () => void): string {
  try {
    action();
  } catch (error) {
    if (error instanceof Error) return error.message;
    throw error;
  }
  assert.fail("expected operation to fail");
}

function beginInstalled(driver: Driver): void {
  driver.executeScript(`CREATE TABLE platform_service_principals (
    service_principal_id TEXT COLLATE BINARY PRIMARY KEY
  ) STRICT, WITHOUT ROWID`);
  driver.begin();
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
}

function closeDriver(driver: Driver): void {
  if (driver.inTransaction) driver.rollback();
  driver.close();
}

function seedService(driver: Driver): void {
  driver.execute("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)", [SERVICE_ID]);
}

function insertInstallation(driver: Driver, prefix = "INSERT"): void {
  driver.execute(`${prefix} INTO web_application_installations(
    org_id, application_id, installation_id, identity_ingress_key_verifier,
    created_by_service_principal_id, created_trace_id, created_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER))`, [
    ORG_ID, APPLICATION_ID, INSTALLATION_ID, INSTALLATION_VERIFIER, SERVICE_ID, TRACE_ID,
  ]);
}

function insertActor(driver: Driver): void {
  driver.execute(`INSERT INTO platform_actor_identities(
    org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
    created_by_service_principal_id, created_trace_id, created_at_ms,
    revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
  ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?,
    CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`, [
    ORG_ID, ACTOR_ID, ISSUER, LOOKUP, SERVICE_ID, TRACE_ID,
  ]);
}

function insertSubject(
  driver: Driver,
  kind: "GROUP" | "ROLE",
  subjectId: string,
  authSessionId = AUTH_SESSION_ID,
): void {
  driver.execute(`INSERT INTO web_auth_session_subjects(
    org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
  ) VALUES (?, ?, ?, ?, ?, ?)`, [
    ORG_ID, APPLICATION_ID, INSTALLATION_ID, authSessionId, kind, subjectId,
  ]);
}

function insertSession(
  driver: Driver,
  options: {
    readonly authSessionId?: string;
    readonly tokenDigest?: Uint8Array;
    readonly issuer?: string;
    readonly groupCount?: number;
    readonly roleCount?: number;
  } = {},
): void {
  driver.execute(`INSERT INTO web_auth_sessions(
    org_id, application_id, installation_id, auth_session_id,
    token_digest, csrf_digest, actor_id, issuer,
    provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
    group_subject_count, role_subject_count, status, row_version,
    created_by_service_principal_id, created_trace_id, created_at_ms,
    revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
    CAST(unixepoch('subsec') * 1000 AS INTEGER),
    CAST(unixepoch('subsec') * 1000 AS INTEGER) + 900000,
    CAST(unixepoch('subsec') * 1000 AS INTEGER) + 900000,
    ?, ?, 'ACTIVE', 1, ?, ?,
    CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`, [
    ORG_ID,
    APPLICATION_ID,
    INSTALLATION_ID,
    options.authSessionId ?? AUTH_SESSION_ID,
    options.tokenDigest ?? TOKEN_DIGEST,
    CSRF_DIGEST,
    ACTOR_ID,
    options.issuer ?? ISSUER,
    options.groupCount ?? 1,
    options.roleCount ?? 1,
    SERVICE_ID,
    TRACE_ID,
  ]);
}

function seedComplete(driver: Driver): void {
  seedService(driver);
  insertInstallation(driver);
  insertActor(driver);
  insertSubject(driver, "GROUP", "group-A");
  insertSubject(driver, "ROLE", "role-A");
  insertSession(driver);
}

interface InstallationCandidate {
  readonly orgId?: PublicationSqlValue;
  readonly applicationId?: PublicationSqlValue;
  readonly installationId?: PublicationSqlValue;
  readonly verifier?: PublicationSqlValue;
  readonly serviceId?: PublicationSqlValue;
  readonly traceId?: PublicationSqlValue;
  readonly createdAtSql?: string;
  readonly createdAt?: PublicationSqlValue;
}

function insertInstallationCandidate(
  driver: Driver,
  candidate: InstallationCandidate = {},
): void {
  const createdAtSql = candidate.createdAtSql ??
    "CAST(unixepoch('subsec') * 1000 AS INTEGER)";
  const bindings: PublicationSqlValue[] = [
    candidate.orgId ?? ORG_ID,
    candidate.applicationId ?? APPLICATION_ID,
    candidate.installationId ?? INSTALLATION_ID,
    candidate.verifier ?? INSTALLATION_VERIFIER,
    candidate.serviceId ?? SERVICE_ID,
    candidate.traceId ?? TRACE_ID,
  ];
  if (createdAtSql === "?") bindings.push(candidate.createdAt ?? 0);
  driver.execute(`INSERT INTO web_application_installations(
    org_id, application_id, installation_id, identity_ingress_key_verifier,
    created_by_service_principal_id, created_trace_id, created_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, ${createdAtSql})`, bindings);
}

interface ActorCandidate {
  readonly orgId?: PublicationSqlValue;
  readonly actorId?: PublicationSqlValue;
  readonly issuer?: PublicationSqlValue;
  readonly lookup?: PublicationSqlValue;
  readonly status?: PublicationSqlValue;
  readonly rowVersion?: PublicationSqlValue;
  readonly serviceId?: PublicationSqlValue;
  readonly traceId?: PublicationSqlValue;
  readonly createdAtSql?: string;
  readonly createdAt?: PublicationSqlValue;
  readonly revokedServiceId?: PublicationSqlValue;
  readonly revokedTraceId?: PublicationSqlValue;
  readonly revokedAtSql?: string;
  readonly revokedAt?: PublicationSqlValue;
}

function insertActorCandidate(driver: Driver, candidate: ActorCandidate = {}): void {
  const createdAtSql = candidate.createdAtSql ??
    "CAST(unixepoch('subsec') * 1000 AS INTEGER)";
  const revokedAtSql = candidate.revokedAtSql ?? "?";
  const bindings: PublicationSqlValue[] = [
    candidate.orgId ?? ORG_ID,
    candidate.actorId ?? ACTOR_ID,
    candidate.issuer ?? ISSUER,
    candidate.lookup ?? LOOKUP,
    candidate.status ?? "ACTIVE",
    candidate.rowVersion ?? 1,
    candidate.serviceId ?? SERVICE_ID,
    candidate.traceId ?? TRACE_ID,
  ];
  if (createdAtSql === "?") bindings.push(candidate.createdAt ?? 0);
  bindings.push(candidate.revokedServiceId ?? null, candidate.revokedTraceId ?? null);
  if (revokedAtSql === "?") bindings.push(candidate.revokedAt ?? null);
  driver.execute(`INSERT INTO platform_actor_identities(
    org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
    created_by_service_principal_id, created_trace_id, created_at_ms,
    revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${createdAtSql}, ?, ?, ${revokedAtSql})`, bindings);
}

interface SessionCandidate {
  readonly orgId?: PublicationSqlValue;
  readonly applicationId?: PublicationSqlValue;
  readonly installationId?: PublicationSqlValue;
  readonly authSessionId?: PublicationSqlValue;
  readonly tokenDigest?: PublicationSqlValue;
  readonly csrfDigest?: PublicationSqlValue;
  readonly actorId?: PublicationSqlValue;
  readonly issuer?: PublicationSqlValue;
  readonly providerIssuedOffset?: number;
  readonly providerExpiresOffset?: number;
  readonly expiresOffset?: number;
  readonly groupCount?: PublicationSqlValue;
  readonly roleCount?: PublicationSqlValue;
  readonly status?: PublicationSqlValue;
  readonly rowVersion?: PublicationSqlValue;
  readonly serviceId?: PublicationSqlValue;
  readonly traceId?: PublicationSqlValue;
  readonly createdAtSql?: string;
  readonly createdAt?: PublicationSqlValue;
  readonly revokedServiceId?: PublicationSqlValue;
  readonly revokedTraceId?: PublicationSqlValue;
  readonly revokedAtSql?: string;
  readonly revokedAt?: PublicationSqlValue;
}

function insertZeroSubjectSession(
  driver: Driver,
  candidate: SessionCandidate = {},
): void {
  const issuedOffset = candidate.providerIssuedOffset ?? 0;
  const providerExpiresOffset = candidate.providerExpiresOffset ?? 900_000;
  const expiresOffset = candidate.expiresOffset ?? 900_000;
  const createdAtSql = candidate.createdAtSql ??
    "CAST(unixepoch('subsec') * 1000 AS INTEGER)";
  const revokedAtSql = candidate.revokedAtSql ?? "?";
  const bindings: PublicationSqlValue[] = [
    candidate.orgId ?? ORG_ID,
    candidate.applicationId ?? APPLICATION_ID,
    candidate.installationId ?? INSTALLATION_ID,
    candidate.authSessionId ?? AUTH_SESSION_ID,
    candidate.tokenDigest ?? TOKEN_DIGEST,
    candidate.csrfDigest ?? CSRF_DIGEST,
    candidate.actorId ?? ACTOR_ID,
    candidate.issuer ?? ISSUER,
    candidate.groupCount ?? 0,
    candidate.roleCount ?? 0,
    candidate.status ?? "ACTIVE",
    candidate.rowVersion ?? 1,
    candidate.serviceId ?? SERVICE_ID,
    candidate.traceId ?? TRACE_ID,
  ];
  if (createdAtSql === "?") bindings.push(candidate.createdAt ?? 0);
  bindings.push(candidate.revokedServiceId ?? null, candidate.revokedTraceId ?? null);
  if (revokedAtSql === "?") bindings.push(candidate.revokedAt ?? null);
  driver.execute(`INSERT INTO web_auth_sessions(
    org_id, application_id, installation_id, auth_session_id,
    token_digest, csrf_digest, actor_id, issuer,
    provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
    group_subject_count, role_subject_count, status, row_version,
    created_by_service_principal_id, created_trace_id, created_at_ms,
    revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
    CAST(unixepoch('subsec') * 1000 AS INTEGER) + ${issuedOffset},
    CAST(unixepoch('subsec') * 1000 AS INTEGER) + ${providerExpiresOffset},
    CAST(unixepoch('subsec') * 1000 AS INTEGER) + ${expiresOffset},
    ?, ?, ?, ?, ?, ?, ${createdAtSql},
    ?, ?, ${revokedAtSql})`, bindings);
}

function prepareSessionParents(driver: Driver): void {
  seedService(driver);
  insertInstallation(driver);
  insertActor(driver);
}

test("both drivers expose every exact install prefix and outer rollback restores the fixture", () => {
  for (const [, factory] of DRIVER_FACTORIES) {
    for (let failAfter = 1; failAfter <= EXPECTED_OBJECT_TUPLE.length; failAfter += 1) {
      const driver = factory(true);
      try {
        driver.executeScript(`CREATE TABLE platform_service_principals (
          service_principal_id TEXT COLLATE BINARY PRIMARY KEY
        ) STRICT, WITHOUT ROWID`);
        const before = driver.queryAll("SELECT type, name, tbl_name, sql FROM sqlite_schema ORDER BY type, name").map((row) => ({ ...row }));
        driver.begin();
        let executions = 0;
        assert.throws(
          () => REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT.install(
            mutationFacade(driver, () => {
              executions += 1;
              if (executions === failAfter) throw new Error(`fault-${failAfter}`);
            }),
          ),
          new RegExp(`fault-${failAfter}`),
        );
        assert.equal(driver.inTransaction, true);
        assert.equal(
          driver.queryOne<{ count: number }>(`SELECT COUNT(*) AS count FROM sqlite_schema
            WHERE name IN (${EXPECTED_OBJECT_TUPLE.map(() => "?").join(", ")})`,
            EXPECTED_OBJECT_TUPLE.map((object) => object[1]),
          )!.count,
          failAfter,
        );
        driver.rollback();
        assert.deepEqual(
          driver.queryAll("SELECT type, name, tbl_name, sql FROM sqlite_schema ORDER BY type, name").map((row) => ({ ...row })),
          before,
        );
      } finally {
        closeDriver(driver);
      }
    }
  }
});

test("both drivers enforce installation, Actor, subject, and session representation boundaries", () => {
  for (const [, factory] of DRIVER_FACTORIES) {
    const rejectInstallation = (candidate: InstallationCandidate): void => {
      const driver = factory(true);
      try {
        beginInstalled(driver);
        seedService(driver);
        assert.throws(() => insertInstallationCandidate(driver, candidate));
        assert.equal(driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_application_installations")!.count, 0);
      } finally {
        closeDriver(driver);
      }
    };
    for (const candidate of [
      { orgId: "" },
      { orgId: `org\0bad` },
      { orgId: "o".repeat(1_025) },
      { orgId: Buffer.from("org") },
      { applicationId: "" },
      { applicationId: `app\0bad` },
      { applicationId: "a".repeat(1_025) },
      { applicationId: Buffer.from("application") },
      { installationId: `ins_${"I".repeat(21)}` },
      { installationId: `ins_${"I".repeat(23)}` },
      { installationId: `ins_${"I".repeat(18)}\0bad` },
      { installationId: `bad_${"I".repeat(22)}` },
      { installationId: `ins_${"I".repeat(21)}.` },
      { installationId: Buffer.from(INSTALLATION_ID) },
      { verifier: Buffer.alloc(31) },
      { verifier: Buffer.alloc(33) },
      { verifier: "v".repeat(32) },
      { serviceId: "" },
      { serviceId: `service\0bad` },
      { serviceId: "s".repeat(1_025) },
      { serviceId: Buffer.from(SERVICE_ID) },
      { traceId: `trc_${"T".repeat(21)}` },
      { traceId: `trc_${"T".repeat(23)}` },
      { traceId: `trc_${"T".repeat(18)}\0bad` },
      { traceId: `bad_${"T".repeat(22)}` },
      { traceId: `trc_${"T".repeat(21)}.` },
      { traceId: Buffer.from(TRACE_ID) },
      { createdAtSql: "?", createdAt: 0 },
      { createdAtSql: "?", createdAt: Date.now() + 60_000 },
    ] satisfies readonly InstallationCandidate[]) rejectInstallation(candidate);

    for (const endpoint of [
      { orgId: "o", applicationId: "a", serviceId: "s" },
      { orgId: "o".repeat(1_024), applicationId: "a".repeat(1_024), serviceId: "s".repeat(1_024) },
    ] satisfies readonly InstallationCandidate[]) {
      const driver = factory(true);
      try {
        beginInstalled(driver);
        driver.execute("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)", [endpoint.serviceId!]);
        insertInstallationCandidate(driver, endpoint);
        assert.equal(driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_application_installations")!.count, 1);
      } finally {
        closeDriver(driver);
      }
    }

    const rejectActor = (candidate: ActorCandidate): void => {
      const driver = factory(true);
      try {
        beginInstalled(driver);
        seedService(driver);
        assert.throws(() => insertActorCandidate(driver, candidate));
        assert.equal(driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM platform_actor_identities")!.count, 0);
      } finally {
        closeDriver(driver);
      }
    };
    for (const candidate of [
      { orgId: "" },
      { orgId: `org\0bad` },
      { orgId: "o".repeat(1_025) },
      { orgId: Buffer.from("org") },
      { actorId: `act_${"A".repeat(21)}` },
      { actorId: `act_${"A".repeat(23)}` },
      { actorId: `act_${"A".repeat(18)}\0bad` },
      { actorId: `bad_${"A".repeat(22)}` },
      { actorId: `act_${"A".repeat(21)}.` },
      { actorId: Buffer.from(ACTOR_ID) },
      { issuer: "" },
      { issuer: `issuer\0bad` },
      { issuer: "i".repeat(1_025) },
      { issuer: Buffer.from(ISSUER) },
      { lookup: Buffer.alloc(31) },
      { lookup: Buffer.alloc(33) },
      { lookup: "l".repeat(32) },
      { status: "active" },
      { status: Buffer.from("ACTIVE") },
      { status: "REVOKED", revokedServiceId: SERVICE_ID, revokedTraceId: REVOKE_TRACE_ID, revokedAtSql: "CAST(unixepoch('subsec') * 1000 AS INTEGER)" },
      { rowVersion: 0 },
      { rowVersion: 2 },
      { rowVersion: 1.5 },
      { serviceId: "" },
      { serviceId: `service\0bad` },
      { serviceId: "s".repeat(1_025) },
      { serviceId: Buffer.from("service") },
      { serviceId: "missing-service" },
      { traceId: `trc_${"T".repeat(21)}` },
      { traceId: `trc_${"T".repeat(23)}` },
      { traceId: `trc_${"T".repeat(18)}\0bad` },
      { traceId: `trc_${"T".repeat(21)}.` },
      { traceId: Buffer.from(TRACE_ID) },
      { traceId: `bad_${"T".repeat(22)}` },
      { createdAtSql: "?", createdAt: 0 },
      { createdAtSql: "?", createdAt: Date.now() + 60_000 },
      { revokedServiceId: SERVICE_ID },
      { revokedTraceId: REVOKE_TRACE_ID },
      { revokedAt: 1 },
    ] satisfies readonly ActorCandidate[]) rejectActor(candidate);

    const endpointActor = factory(true);
    try {
      beginInstalled(endpointActor);
      const maxService = "s".repeat(1_024);
      endpointActor.execute("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)", [maxService]);
      insertActorCandidate(endpointActor, {
        orgId: "o".repeat(1_024),
        issuer: "i".repeat(1_024),
        serviceId: maxService,
      });
      insertActorCandidate(endpointActor, {
        orgId: "o",
        actorId: `act_${"M".repeat(22)}`,
        issuer: "i",
        lookup: Buffer.alloc(32, 0x92),
        serviceId: maxService,
      });
      assert.equal(endpointActor.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM platform_actor_identities")!.count, 2);
    } finally {
      closeDriver(endpointActor);
    }

    const subjectCases: readonly (readonly [PublicationSqlValue, PublicationSqlValue, PublicationSqlValue, PublicationSqlValue, PublicationSqlValue, PublicationSqlValue])[] = [
      ["", APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      [`org\0bad`, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      ["o".repeat(1_025), APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      [Buffer.from("org"), APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, "", INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, `app\0bad`, INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, "a".repeat(1_025), INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, Buffer.from("application"), INSTALLATION_ID, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, `ins_${"I".repeat(21)}`, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, `ins_${"I".repeat(23)}`, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, `ins_${"I".repeat(18)}\0bad`, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, `bad_${"I".repeat(22)}`, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, `ins_${"I".repeat(21)}.`, AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, Buffer.from(INSTALLATION_ID), AUTH_SESSION_ID, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, `was_${"S".repeat(21)}`, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, `was_${"S".repeat(23)}`, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, `was_${"S".repeat(18)}\0bad`, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, `bad_${"S".repeat(22)}`, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, `was_${"S".repeat(21)}.`, "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, Buffer.from(AUTH_SESSION_ID), "GROUP", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "group", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "ADMIN", "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, Buffer.from("GROUP"), "subject"],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "ROLE", ""],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "ROLE", `subject\0bad`],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "ROLE", "s".repeat(1_025)],
      [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID, "ROLE", Buffer.from("subject")],
    ];
    for (const values of subjectCases) {
      const driver = factory(true);
      try {
        beginInstalled(driver);
        assert.throws(() => driver.execute(`INSERT INTO web_auth_session_subjects(
          org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
        ) VALUES (?, ?, ?, ?, ?, ?)`, values));
      } finally {
        closeDriver(driver);
      }
    }

    const subjectEndpoints = factory(true);
    try {
      beginInstalled(subjectEndpoints);
      subjectEndpoints.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES (?, ?, ?, ?, 'GROUP', ?)`, [
        "o", "a".repeat(1_024), INSTALLATION_ID, AUTH_SESSION_ID, "s",
      ]);
      subjectEndpoints.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES (?, ?, ?, ?, 'ROLE', ?)`, [
        "o".repeat(1_024), "a", INSTALLATION_ID, SECOND_SESSION_ID, "s".repeat(1_024),
      ]);
      assert.equal(subjectEndpoints.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_session_subjects")!.count, 2);
    } finally {
      closeDriver(subjectEndpoints);
    }

    const malformedUtf8 = factory(true);
    try {
      beginInstalled(malformedUtf8);
      malformedUtf8.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES (?, ?, ?, ?, 'GROUP', CAST(x'80' AS TEXT))`, [
        ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID,
      ]);
      assert.deepEqual(
        { ...malformedUtf8.queryOne("SELECT typeof(subject_id) AS type, hex(CAST(subject_id AS BLOB)) AS hex FROM web_auth_session_subjects")! },
        { type: "text", hex: "80" },
      );
    } finally {
      closeDriver(malformedUtf8);
    }

    const rejectSession = (candidate: SessionCandidate): void => {
      const driver = factory(true);
      try {
        beginInstalled(driver);
        prepareSessionParents(driver);
        assert.throws(() => insertZeroSubjectSession(driver, candidate));
        assert.equal(driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 0);
      } finally {
        closeDriver(driver);
      }
    };
    for (const candidate of [
      { orgId: "" },
      { orgId: `org\0bad` },
      { orgId: "o".repeat(1_025) },
      { orgId: Buffer.from("org") },
      { applicationId: "" },
      { applicationId: `app\0bad` },
      { applicationId: "a".repeat(1_025) },
      { applicationId: Buffer.from("application") },
      { installationId: `ins_${"I".repeat(21)}` },
      { installationId: `ins_${"I".repeat(23)}` },
      { installationId: `ins_${"I".repeat(18)}\0bad` },
      { installationId: `bad_${"I".repeat(22)}` },
      { installationId: `ins_${"I".repeat(21)}.` },
      { installationId: Buffer.from(INSTALLATION_ID) },
      { authSessionId: `was_${"S".repeat(21)}` },
      { authSessionId: `was_${"S".repeat(23)}` },
      { authSessionId: `was_${"S".repeat(18)}\0bad` },
      { authSessionId: `bad_${"S".repeat(22)}` },
      { authSessionId: `was_${"S".repeat(21)}.` },
      { authSessionId: Buffer.from(AUTH_SESSION_ID) },
      { tokenDigest: Buffer.alloc(31) },
      { tokenDigest: Buffer.alloc(33) },
      { tokenDigest: "t".repeat(32) },
      { csrfDigest: Buffer.alloc(31) },
      { csrfDigest: Buffer.alloc(33) },
      { csrfDigest: "c".repeat(32) },
      { actorId: `act_${"A".repeat(21)}` },
      { actorId: `act_${"A".repeat(23)}` },
      { actorId: `act_${"A".repeat(18)}\0bad` },
      { actorId: `bad_${"A".repeat(22)}` },
      { actorId: `act_${"A".repeat(21)}.` },
      { actorId: Buffer.from(ACTOR_ID) },
      { issuer: "" },
      { issuer: `${ISSUER}\0bad` },
      { issuer: "i".repeat(1_025) },
      { issuer: Buffer.from(ISSUER) },
      { groupCount: -1 },
      { groupCount: 129 },
      { groupCount: 1.5 },
      { roleCount: -1 },
      { roleCount: 129 },
      { roleCount: 1.5 },
      { status: "active" },
      { status: Buffer.from("ACTIVE") },
      { status: "REVOKED", revokedServiceId: SERVICE_ID, revokedTraceId: REVOKE_TRACE_ID, revokedAtSql: "CAST(unixepoch('subsec') * 1000 AS INTEGER)" },
      { rowVersion: 0 },
      { rowVersion: 2 },
      { rowVersion: 1.5 },
      { rowVersion: 9_223_372_036_854_775_808n },
      { serviceId: "" },
      { serviceId: `service\0bad` },
      { serviceId: "s".repeat(1_025) },
      { serviceId: Buffer.from("service") },
      { serviceId: "missing-service" },
      { traceId: `trc_${"T".repeat(21)}` },
      { traceId: `trc_${"T".repeat(23)}` },
      { traceId: `trc_${"T".repeat(18)}\0bad` },
      { traceId: `trc_${"T".repeat(21)}.` },
      { traceId: Buffer.from(TRACE_ID) },
      { traceId: `bad_${"T".repeat(22)}` },
      { revokedServiceId: SERVICE_ID },
      { revokedServiceId: "" },
      { revokedServiceId: `service\0bad` },
      { revokedServiceId: "s".repeat(1_025) },
      { revokedTraceId: `trc_${"R".repeat(21)}` },
      { revokedTraceId: `trc_${"R".repeat(23)}` },
      { revokedTraceId: `trc_${"R".repeat(18)}\0bad` },
      { revokedTraceId: REVOKE_TRACE_ID },
      { revokedAt: 1 },
      { providerIssuedOffset: 1 },
      { providerIssuedOffset: 0.5 },
      { providerExpiresOffset: 0 },
      { providerExpiresOffset: 0.5 },
      { providerIssuedOffset: -1, providerExpiresOffset: 900_000 },
      { expiresOffset: 0 },
      { expiresOffset: 0.5 },
      { expiresOffset: 900_001 },
      { providerExpiresOffset: 100, expiresOffset: 101 },
    ] satisfies readonly SessionCandidate[]) rejectSession(candidate);

    for (const createdAt of [0, Date.now() + 60_000]) {
      const sessionBirth = factory(true);
      try {
        beginInstalled(sessionBirth);
        prepareSessionParents(sessionBirth);
        assert.equal(
          failureMessage(() => insertZeroSubjectSession(sessionBirth, {
            createdAtSql: "?",
            createdAt,
          })),
          "Registry Web auth-session Actor scope or birth mismatch",
        );
        assert.equal(sessionBirth.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 0);
      } finally {
        closeDriver(sessionBirth);
      }
    }

    const lifetimeEndpoints = factory(true);
    try {
      beginInstalled(lifetimeEndpoints);
      prepareSessionParents(lifetimeEndpoints);
      insertZeroSubjectSession(lifetimeEndpoints, {
        authSessionId: `was_${"M".repeat(22)}`,
        tokenDigest: Buffer.alloc(32, 0x61),
        providerExpiresOffset: 1,
        expiresOffset: 1,
      });
      insertZeroSubjectSession(lifetimeEndpoints, {
        authSessionId: `was_${"X".repeat(22)}`,
        tokenDigest: Buffer.alloc(32, 0x62),
        providerExpiresOffset: 900_000,
        expiresOffset: 900_000,
      });
      assert.equal(lifetimeEndpoints.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 2);
    } finally {
      closeDriver(lifetimeEndpoints);
    }

    const sessionTextEndpoints = factory(true);
    try {
      beginInstalled(sessionTextEndpoints);
      const maxText = "x".repeat(1_024);
      sessionTextEndpoints.execute("INSERT INTO platform_service_principals(service_principal_id) VALUES (?), (?)", ["s", maxText]);
      insertInstallationCandidate(sessionTextEndpoints, {
        orgId: "o",
        applicationId: maxText,
        serviceId: "s",
      });
      insertActorCandidate(sessionTextEndpoints, {
        orgId: "o",
        issuer: maxText,
        serviceId: maxText,
      });
      insertZeroSubjectSession(sessionTextEndpoints, {
        orgId: "o",
        applicationId: maxText,
        issuer: maxText,
        serviceId: "s",
        authSessionId: `was_${"L".repeat(22)}`,
        tokenDigest: Buffer.alloc(32, 0x93),
      });

      insertInstallationCandidate(sessionTextEndpoints, {
        orgId: maxText,
        applicationId: "a",
        serviceId: maxText,
      });
      insertActorCandidate(sessionTextEndpoints, {
        orgId: maxText,
        actorId: `act_${"L".repeat(22)}`,
        issuer: "i",
        lookup: Buffer.alloc(32, 0x94),
        serviceId: "s",
      });
      insertZeroSubjectSession(sessionTextEndpoints, {
        orgId: maxText,
        applicationId: "a",
        actorId: `act_${"L".repeat(22)}`,
        issuer: "i",
        serviceId: maxText,
        authSessionId: `was_${"K".repeat(22)}`,
        tokenDigest: Buffer.alloc(32, 0x95),
      });
      assert.equal(sessionTextEndpoints.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 2);
    } finally {
      closeDriver(sessionTextEndpoints);
    }
  }
});

test("both drivers prove every immediate parent edge and the sole deferred subject edge", () => {
  for (const [, factory] of DRIVER_FACTORIES) {
    const missingInstallationService = factory(true);
    try {
      beginInstalled(missingInstallationService);
      assert.throws(
        () => insertInstallationCandidate(missingInstallationService, { serviceId: "missing-service" }),
        /FOREIGN KEY constraint failed/,
      );
      assert.equal(missingInstallationService.inTransaction, true);
      assert.equal(missingInstallationService.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_application_installations")!.count, 0);
    } finally {
      closeDriver(missingInstallationService);
    }

    const missingActorService = factory(true);
    try {
      beginInstalled(missingActorService);
      assert.throws(
        () => insertActorCandidate(missingActorService, { serviceId: "missing-service" }),
        /FOREIGN KEY constraint failed/,
      );
      assert.equal(missingActorService.inTransaction, true);
      assert.equal(missingActorService.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM platform_actor_identities")!.count, 0);
    } finally {
      closeDriver(missingActorService);
    }

    const sessionParents = factory(true);
    try {
      beginInstalled(sessionParents);
      prepareSessionParents(sessionParents);
      assert.throws(
        () => insertZeroSubjectSession(sessionParents, { serviceId: "missing-service" }),
        /FOREIGN KEY constraint failed/,
      );
      assert.equal(sessionParents.inTransaction, true);
      assert.equal(sessionParents.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 0);
      assert.throws(
        () => insertZeroSubjectSession(sessionParents, {
          installationId: `ins_${"N".repeat(22)}`,
          tokenDigest: Buffer.alloc(32, 0x91),
        }),
        /FOREIGN KEY constraint failed/,
      );
      assert.equal(sessionParents.inTransaction, true);
      assert.equal(sessionParents.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 0);
      assert.throws(
        () => insertZeroSubjectSession(sessionParents, {
          actorId: `act_${"N".repeat(22)}`,
          tokenDigest: Buffer.alloc(32, 0x92),
        }),
        /Actor scope or birth mismatch/,
      );
      assert.equal(sessionParents.inTransaction, true);
      assert.equal(sessionParents.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 0);
    } finally {
      closeDriver(sessionParents);
    }

    const missingActorForeignKey = factory(true);
    try {
      missingActorForeignKey.executeScript(`CREATE TABLE platform_service_principals (
        service_principal_id TEXT COLLATE BINARY PRIMARY KEY
      ) STRICT, WITHOUT ROWID`);
      missingActorForeignKey.begin();
      for (const object of REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.slice(0, 4)) {
        missingActorForeignKey.execute(object.sql);
      }
      seedService(missingActorForeignKey);
      insertInstallation(missingActorForeignKey);
      assert.equal(
        failureMessage(() => insertZeroSubjectSession(missingActorForeignKey)),
        "FOREIGN KEY constraint failed",
      );
      assert.equal(missingActorForeignKey.inTransaction, true);
      assert.equal(missingActorForeignKey.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 0);
    } finally {
      closeDriver(missingActorForeignKey);
    }

    const nullableRevocationParents = factory(true);
    try {
      beginInstalled(nullableRevocationParents);
      seedComplete(nullableRevocationParents);
      assert.throws(() => nullableRevocationParents.execute(`UPDATE platform_actor_identities SET
        status = 'REVOKED', row_version = row_version + 1,
        revoked_by_service_principal_id = 'missing-service', revoked_trace_id = ?,
        revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
        WHERE org_id = ? AND actor_id = ?`, [REVOKE_TRACE_ID, ORG_ID, ACTOR_ID]), /FOREIGN KEY constraint failed/);
      assert.equal(nullableRevocationParents.inTransaction, true);
      assert.deepEqual({ ...nullableRevocationParents.queryOne("SELECT status, row_version FROM platform_actor_identities")! }, { status: "ACTIVE", row_version: 1 });
      assert.throws(() => nullableRevocationParents.execute(`UPDATE web_auth_sessions SET
        status = 'REVOKED', row_version = row_version + 1,
        revoked_by_service_principal_id = 'missing-service', revoked_trace_id = ?,
        revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
        WHERE auth_session_id = ?`, [REVOKE_TRACE_ID, AUTH_SESSION_ID]), /FOREIGN KEY constraint failed/);
      assert.equal(nullableRevocationParents.inTransaction, true);
      assert.deepEqual({ ...nullableRevocationParents.queryOne("SELECT status, row_version FROM web_auth_sessions")! }, { status: "ACTIVE", row_version: 1 });
    } finally {
      closeDriver(nullableRevocationParents);
    }

    const deferredSubject = factory(true);
    try {
      beginInstalled(deferredSubject);
      insertSubject(deferredSubject, "GROUP", "orphan");
      assert.equal(deferredSubject.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_session_subjects")!.count, 1);
      assert.throws(() => deferredSubject.commit(), /FOREIGN KEY constraint failed/);
      assert.equal(deferredSubject.inTransaction, true);
      assert.equal(deferredSubject.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_session_subjects")!.count, 1);
    } finally {
      closeDriver(deferredSubject);
    }
  }
});

test("both drivers close Actor scope and the complete parent-last subject seal", () => {
  for (const [, factory] of DRIVER_FACTORIES) {
    const missingActor = factory(true);
    try {
      beginInstalled(missingActor);
      seedService(missingActor);
      insertInstallation(missingActor);
      assert.throws(() => insertZeroSubjectSession(missingActor), /Actor scope or birth mismatch/);
    } finally {
      closeDriver(missingActor);
    }

    const scoped = factory(true);
    try {
      beginInstalled(scoped);
      prepareSessionParents(scoped);
      assert.throws(() => insertZeroSubjectSession(scoped, {
        orgId: "org-B",
        tokenDigest: Buffer.alloc(32, 0x6d),
      }), /Actor scope or birth mismatch/);
      assert.throws(() => insertZeroSubjectSession(scoped, { actorId: `act_${"B".repeat(22)}` }), /Actor scope or birth mismatch/);
      assert.throws(() => insertZeroSubjectSession(scoped, {
        actorId: ACTOR_ID.toLowerCase(),
        tokenDigest: Buffer.alloc(32, 0x6e),
      }), /Actor scope or birth mismatch/);
      assert.throws(() => insertZeroSubjectSession(scoped, { issuer: ISSUER.toUpperCase() }), /Actor scope or birth mismatch/);

      scoped.execute(`UPDATE platform_actor_identities SET
        status = 'REVOKED', row_version = row_version + 1,
        revoked_by_service_principal_id = ?, revoked_trace_id = ?,
        revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
        WHERE org_id = ? AND actor_id = ?`, [SERVICE_ID, REVOKE_TRACE_ID, ORG_ID, ACTOR_ID]);
      insertActorCandidate(scoped, {
        actorId: `act_${"D".repeat(22)}`,
        lookup: Buffer.alloc(32, 0x71),
      });
      assert.throws(() => insertZeroSubjectSession(scoped), /Actor scope or birth mismatch/);
      insertZeroSubjectSession(scoped, {
        authSessionId: `was_${"D".repeat(22)}`,
        actorId: `act_${"D".repeat(22)}`,
        tokenDigest: Buffer.alloc(32, 0x72),
      });
      assert.equal(scoped.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 1);
    } finally {
      closeDriver(scoped);
    }

    const seal = factory(true);
    try {
      beginInstalled(seal);
      prepareSessionParents(seal);

      insertSubject(seal, "GROUP", "g", `was_${"G".repeat(22)}`);
      insertZeroSubjectSession(seal, {
        authSessionId: `was_${"G".repeat(22)}`,
        tokenDigest: Buffer.alloc(32, 0x73),
        groupCount: 1,
      });
      insertSubject(seal, "ROLE", "r".repeat(1_024), `was_${"R".repeat(22)}`);
      insertZeroSubjectSession(seal, {
        authSessionId: `was_${"R".repeat(22)}`,
        tokenDigest: Buffer.alloc(32, 0x74),
        roleCount: 1,
      });

      const maximumSessionId = `was_${"M".repeat(22)}`;
      for (let index = 0; index < 128; index += 1) {
        insertSubject(seal, "GROUP", `group-${index}`, maximumSessionId);
        insertSubject(seal, "ROLE", `role-${index}`, maximumSessionId);
      }
      insertZeroSubjectSession(seal, {
        authSessionId: maximumSessionId,
        tokenDigest: Buffer.alloc(32, 0x75),
        groupCount: 128,
        roleCount: 128,
      });
      assert.equal(seal.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 3);

      assert.equal(
        failureMessage(() => insertSubject(seal, "GROUP", "late", maximumSessionId)),
        "Registry Web auth-session subjects are sealed or cannot be replaced",
      );
    } finally {
      closeDriver(seal);
    }

    const incomplete = factory(true);
    try {
      beginInstalled(incomplete);
      prepareSessionParents(incomplete);
      const target = `was_${"N".repeat(22)}`;
      insertSubject(incomplete, "GROUP", "group", target);
      assert.equal(
        failureMessage(() => insertSubject(incomplete, "GROUP", "group", target)),
        "Registry Web auth-session subjects are sealed or cannot be replaced",
      );
      assert.throws(() => insertZeroSubjectSession(incomplete, {
        authSessionId: target,
        tokenDigest: Buffer.alloc(32, 0x76),
        groupCount: 0,
      }), /subjects are incomplete/);
      assert.throws(() => insertZeroSubjectSession(incomplete, {
        authSessionId: target,
        tokenDigest: Buffer.alloc(32, 0x76),
        groupCount: 2,
      }), /subjects are incomplete/);

      const parentFirst = `was_${"P".repeat(22)}`;
      assert.throws(() => insertZeroSubjectSession(incomplete, {
        authSessionId: parentFirst,
        tokenDigest: Buffer.alloc(32, 0x77),
        groupCount: 1,
      }), /subjects are incomplete/);

      const wrongNamespace = `was_${"W".repeat(22)}`;
      incomplete.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES (?, 'other-application', ?, ?, 'GROUP', 'group')`, [ORG_ID, INSTALLATION_ID, wrongNamespace]);
      assert.throws(() => insertZeroSubjectSession(incomplete, {
        authSessionId: wrongNamespace,
        tokenDigest: Buffer.alloc(32, 0x78),
        groupCount: 1,
      }), /subjects are incomplete/);

      const wrongOrg = `was_${"O".repeat(22)}`;
      incomplete.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES ('other-org', ?, ?, ?, 'ROLE', 'role')`, [APPLICATION_ID, INSTALLATION_ID, wrongOrg]);
      assert.throws(() => insertZeroSubjectSession(incomplete, {
        authSessionId: wrongOrg,
        tokenDigest: Buffer.alloc(32, 0x7a),
        roleCount: 1,
      }), /subjects are incomplete/);

      const wrongInstallation = `was_${"I".repeat(22)}`;
      incomplete.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES (?, ?, ?, ?, 'GROUP', 'group')`, [
        ORG_ID, APPLICATION_ID, `ins_${"X".repeat(22)}`, wrongInstallation,
      ]);
      assert.throws(() => insertZeroSubjectSession(incomplete, {
        authSessionId: wrongInstallation,
        tokenDigest: Buffer.alloc(32, 0x7b),
        groupCount: 1,
      }), /subjects are incomplete/);

      const tooMany = `was_${"Z".repeat(22)}`;
      for (let index = 0; index < 129; index += 1) {
        insertSubject(incomplete, "GROUP", `group-${index}`, tooMany);
      }
      assert.throws(() => insertZeroSubjectSession(incomplete, {
        authSessionId: tooMany,
        tokenDigest: Buffer.alloc(32, 0x79),
        groupCount: 129,
      }));
    } finally {
      closeDriver(incomplete);
    }
  }
});

test("both drivers close every declared conflict domain under every INSERT spelling", () => {
  const forms = (target: string, updateColumn: string): readonly (readonly [string, string])[] => [
    ["INSERT", ""],
    ["INSERT OR ABORT", ""],
    ["INSERT OR FAIL", ""],
    ["INSERT OR IGNORE", ""],
    ["INSERT OR REPLACE", ""],
    ["REPLACE", ""],
    ["INSERT", `ON CONFLICT${target} DO NOTHING`],
    ["INSERT", "ON CONFLICT DO NOTHING"],
    ["INSERT", `ON CONFLICT${target} DO UPDATE SET ${updateColumn} = excluded.${updateColumn}`],
    ["INSERT", `ON CONFLICT DO UPDATE SET ${updateColumn} = excluded.${updateColumn}`],
  ];

  for (const [, factory] of DRIVER_FACTORIES) {
    for (const recursiveTriggers of [true, false]) {
      const driver = factory(recursiveTriggers);
      try {
        beginInstalled(driver);
        seedComplete(driver);

        const installationSnapshot = { ...driver.queryOne(`SELECT
          org_id, application_id, installation_id,
          hex(identity_ingress_key_verifier) AS verifier,
          created_by_service_principal_id, created_trace_id, created_at_ms
          FROM web_application_installations`)! };
        for (const conflict of [
          {
            target: "(org_id, application_id, installation_id)",
            installationId: INSTALLATION_ID,
          },
          {
            target: "(org_id, application_id)",
            installationId: `ins_${"J".repeat(22)}`,
          },
        ]) {
          for (const [prefix, suffix] of forms(conflict.target, "org_id")) {
            const beforeAttempt = tableSnapshot(driver, "web_application_installations");
            assert.equal(failureMessage(() => driver.execute(`${prefix} INTO web_application_installations(
              org_id, application_id, installation_id, identity_ingress_key_verifier,
              created_by_service_principal_id, created_trace_id, created_at_ms
            ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER)) ${suffix}`, [
              ORG_ID, APPLICATION_ID, conflict.installationId, INSTALLATION_VERIFIER, SERVICE_ID, TRACE_ID,
            ])), "Registry Web application installation birth or conflict invalid");
            assert.deepEqual(tableSnapshot(driver, "web_application_installations"), beforeAttempt);
          }
        }
        assert.deepEqual({ ...driver.queryOne(`SELECT
          org_id, application_id, installation_id,
          hex(identity_ingress_key_verifier) AS verifier,
          created_by_service_principal_id, created_trace_id, created_at_ms
          FROM web_application_installations`)! }, installationSnapshot);

        const actorSnapshot = { ...driver.queryOne(`SELECT
          org_id, actor_id, issuer, hex(provider_subject_lookup_v2) AS lookup,
          status, row_version, created_by_service_principal_id, created_trace_id,
          created_at_ms, revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
          FROM platform_actor_identities`)! };
        for (const conflict of [
          {
            target: "(org_id, actor_id)",
            actorId: ACTOR_ID,
            lookup: Buffer.alloc(32, 0x81),
          },
          {
            target: "(org_id, issuer, provider_subject_lookup_v2)",
            actorId: `act_${"J".repeat(22)}`,
            lookup: LOOKUP,
          },
        ]) {
          for (const [prefix, suffix] of forms(conflict.target, "org_id")) {
            const beforeAttempt = tableSnapshot(driver, "platform_actor_identities");
            assert.equal(failureMessage(() => driver.execute(`${prefix} INTO platform_actor_identities(
              org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
              created_by_service_principal_id, created_trace_id, created_at_ms,
              revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
            ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?,
              CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL) ${suffix}`, [
              ORG_ID, conflict.actorId, ISSUER, conflict.lookup, SERVICE_ID, TRACE_ID,
            ])), "Registry Actor identity birth or conflict invalid");
            assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), beforeAttempt);
          }
        }
        assert.deepEqual({ ...driver.queryOne(`SELECT
          org_id, actor_id, issuer, hex(provider_subject_lookup_v2) AS lookup,
          status, row_version, created_by_service_principal_id, created_trace_id,
          created_at_ms, revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
          FROM platform_actor_identities`)! }, actorSnapshot);

        const unsealedSessionId = `was_${"U".repeat(22)}`;
        insertSubject(driver, "GROUP", "unsealed", unsealedSessionId);
        const subjectSnapshot = { ...driver.queryOne("SELECT * FROM web_auth_session_subjects WHERE auth_session_id = ?", [unsealedSessionId])! };
        const subjectTarget = "(org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id)";
        for (const [prefix, suffix] of forms(subjectTarget, "org_id")) {
          const beforeAttempt = tableSnapshot(driver, "web_auth_session_subjects");
          assert.equal(failureMessage(() => driver.execute(`${prefix} INTO web_auth_session_subjects(
            org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
          ) VALUES (?, ?, ?, ?, 'GROUP', 'unsealed') ${suffix}`, [
            ORG_ID, APPLICATION_ID, INSTALLATION_ID, unsealedSessionId,
          ])), "Registry Web auth-session subjects are sealed or cannot be replaced");
          assert.deepEqual(tableSnapshot(driver, "web_auth_session_subjects"), beforeAttempt);
        }
        assert.deepEqual({ ...driver.queryOne("SELECT * FROM web_auth_session_subjects WHERE auth_session_id = ?", [unsealedSessionId])! }, subjectSnapshot);

        insertInstallationCandidate(driver, {
          orgId: "other-org",
          applicationId: "other-application",
        });
        insertActorCandidate(driver, {
          orgId: "other-org",
          lookup: Buffer.alloc(32, 0x82),
        });
        const sessionSnapshot = { ...driver.queryOne(`SELECT
          org_id, application_id, installation_id, auth_session_id,
          hex(token_digest) AS token_digest, hex(csrf_digest) AS csrf_digest,
          actor_id, issuer, provider_issued_at_ms, provider_expires_at_ms,
          expires_at_ms, group_subject_count, role_subject_count, status,
          row_version, created_by_service_principal_id, created_trace_id,
          created_at_ms, revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
          FROM web_auth_sessions`)! };
        const sessionConflicts = [
          {
            target: "(org_id, application_id, installation_id, auth_session_id)",
            orgId: ORG_ID,
            applicationId: APPLICATION_ID,
            authSessionId: AUTH_SESSION_ID,
            tokenDigest: SECOND_TOKEN_DIGEST,
            groupCount: 1,
            roleCount: 1,
          },
          {
            target: "(auth_session_id)",
            orgId: "other-org",
            applicationId: "other-application",
            authSessionId: AUTH_SESSION_ID,
            tokenDigest: SECOND_TOKEN_DIGEST,
            groupCount: 0,
            roleCount: 0,
          },
          {
            target: "(token_digest)",
            orgId: ORG_ID,
            applicationId: APPLICATION_ID,
            authSessionId: SECOND_SESSION_ID,
            tokenDigest: TOKEN_DIGEST,
            groupCount: 0,
            roleCount: 0,
          },
          {
            target: "(org_id, application_id, installation_id, auth_session_id, actor_id)",
            orgId: ORG_ID,
            applicationId: APPLICATION_ID,
            authSessionId: AUTH_SESSION_ID,
            tokenDigest: SECOND_TOKEN_DIGEST,
            groupCount: 1,
            roleCount: 1,
          },
        ] as const;
        for (const conflict of sessionConflicts) {
          for (const [prefix, suffix] of forms(conflict.target, "org_id")) {
            const beforeAttempt = tableSnapshot(driver, "web_auth_sessions");
            assert.equal(failureMessage(() => driver.execute(`${prefix} INTO web_auth_sessions(
              org_id, application_id, installation_id, auth_session_id,
              token_digest, csrf_digest, actor_id, issuer,
              provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
              group_subject_count, role_subject_count, status, row_version,
              created_by_service_principal_id, created_trace_id, created_at_ms,
              revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
              CAST(unixepoch('subsec') * 1000 AS INTEGER),
              CAST(unixepoch('subsec') * 1000 AS INTEGER) + 900000,
              CAST(unixepoch('subsec') * 1000 AS INTEGER) + 900000,
              ?, ?, 'ACTIVE', 1, ?, ?,
              CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL) ${suffix}`, [
              conflict.orgId,
              conflict.applicationId,
              INSTALLATION_ID,
              conflict.authSessionId,
              conflict.tokenDigest,
              CSRF_DIGEST,
              ACTOR_ID,
              ISSUER,
              conflict.groupCount,
              conflict.roleCount,
              SERVICE_ID,
              TRACE_ID,
            ])), "Registry Web auth sessions cannot be replaced");
            assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), beforeAttempt);
          }
        }
        assert.deepEqual({ ...driver.queryOne(`SELECT
          org_id, application_id, installation_id, auth_session_id,
          hex(token_digest) AS token_digest, hex(csrf_digest) AS csrf_digest,
          actor_id, issuer, provider_issued_at_ms, provider_expires_at_ms,
          expires_at_ms, group_subject_count, role_subject_count, status,
          row_version, created_by_service_principal_id, created_trace_id,
          created_at_ms, revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
          FROM web_auth_sessions`)! }, sessionSnapshot);
      } finally {
        closeDriver(driver);
      }
    }
  }
});

test("both drivers reject the complete local-assertion tamper and shadow matrix", () => {
  type SqlTransform = (sql: string, ordinal: number) => string | undefined;
  const identity: SqlTransform = (sql) => sql;

  for (const [, factory] of DRIVER_FACTORIES) {
    const rejects = (
      transform: SqlTransform,
      afterInstall: (driver: Driver) => void = () => {},
      expected: RegExp = /Registry-identity-ingress-v12/,
    ): void => {
      const driver = factory(true);
      try {
        driver.executeScript(`CREATE TABLE platform_service_principals (
          service_principal_id TEXT COLLATE BINARY PRIMARY KEY
        ) STRICT, WITHOUT ROWID`);
        driver.begin();
        for (const [ordinal, object] of REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.entries()) {
          const sql = transform(object.sql, ordinal);
          if (sql !== undefined) driver.execute(sql);
        }
        afterInstall(driver);
        assert.throws(
          () => assertRegistryIdentityIngressV12Schema(readFacade(driver)),
          (error: unknown) => error instanceof RegistryIdentityIngressV12SchemaError && expected.test(error.message),
        );
      } finally {
        closeDriver(driver);
      }
    };

    rejects((sql, ordinal) => ordinal === 15 ? undefined : sql, () => {}, /missing Registry-identity-ingress-v12 objects/);
    rejects((sql, ordinal) => ordinal === 15
      ? sql.replace("Registry Web auth sessions are retained", "changed retained message")
      : sql);
    rejects((sql, ordinal) => ordinal === 15
      ? sql.replace("web_auth_sessions_retained", "WEB_AUTH_SESSIONS_RETAINED")
      : sql);
    rejects((sql, ordinal) => ordinal === 0
      ? sql.replace("org_id TEXT COLLATE BINARY", "org_id TEXT COLLATE NOCASE")
      : sql);
    rejects((sql, ordinal) => ordinal === 1
      ? sql.replace("org_id TEXT COLLATE BINARY", "org_id TEXT COLLATE NOCASE")
      : sql);
    rejects((sql, ordinal) => ordinal === 1
      ? sql.replace("PRIMARY KEY (org_id, actor_id)", "PRIMARY KEY (actor_id, org_id)")
      : sql);
    rejects((sql, ordinal) => ordinal === 0
      ? sql.replace("BETWEEN 1 AND 1024", "BETWEEN 2 AND 1024")
      : sql);
    rejects((sql, ordinal) => ordinal === 0
      ? sql.replace(") STRICT, WITHOUT ROWID", ") STRICT")
      : sql);
    rejects((sql, ordinal) => ordinal === 2
      ? sql.replace("    DEFERRABLE INITIALLY DEFERRED", "")
      : sql);
    rejects((sql, ordinal) => ordinal === 3
      ? sql.replace(
        "  FOREIGN KEY (org_id, application_id, installation_id)",
        "  UNIQUE (csrf_digest),\n  FOREIGN KEY (org_id, application_id, installation_id)",
      )
      : sql);
    rejects(identity, (driver) => driver.execute("CREATE INDEX identity_extra ON web_auth_sessions(csrf_digest)"), /unexpected Registry-identity-ingress-v12 object/);
    rejects(identity, (driver) => driver.execute("CREATE TRIGGER identity_extra BEFORE DELETE ON web_auth_sessions BEGIN SELECT 1; END"), /unexpected Registry-identity-ingress-v12 object/);
    rejects((sql, ordinal) => ordinal === 15 ? undefined : sql, (driver) => {
      driver.execute("CREATE VIEW web_auth_sessions_retained AS SELECT 1 AS value");
    });
    rejects(identity, (driver) => driver.execute("CREATE TEMP TRIGGER identity_temp BEFORE DELETE ON main.web_auth_sessions BEGIN SELECT 1; END"), /TEMP schema shadows/);
    rejects(identity, (driver) => driver.execute("CREATE TEMP TABLE web_auth_sessions(value TEXT)"), /TEMP schema shadows/);
    rejects(identity, (driver) => driver.execute("ATTACH ':memory:' AS other"), /attached schemas/);
    rejects(identity, (driver) => driver.execute("CREATE TABLE pragma_database_list(value TEXT)"), /database-list authority/);
    rejects(identity, (driver) => {
      driver.execute("CREATE TEMP TABLE pragma_database_list(value TEXT)");
      driver.execute("ATTACH ':memory:' AS other");
    }, /attached schemas/);
  }
});

test("both drivers prove integer endpoints, revocation nullity, and CAS overflow at the table layer", () => {
  const MAX_SAFE = 9_007_199_254_740_991n;
  const MAX_ROW_VERSION = 9_223_372_036_854_775_807n;

  for (const [, factory] of DRIVER_FACTORIES) {
    const driver = factory(true);
    try {
      driver.executeScript(`CREATE TABLE platform_service_principals (
        service_principal_id TEXT COLLATE BINARY PRIMARY KEY
      ) STRICT, WITHOUT ROWID`);
      driver.begin();
      for (const object of REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.slice(0, 4)) {
        driver.execute(object.sql);
      }
      seedService(driver);

      const insertRawInstallation = (
        orgId: string,
        applicationId: string,
        installationId: string,
        createdAt: PublicationSqlValue,
      ): void => driver.execute(`INSERT INTO web_application_installations(
        org_id, application_id, installation_id, identity_ingress_key_verifier,
        created_by_service_principal_id, created_trace_id, created_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`, [
        orgId, applicationId, installationId, INSTALLATION_VERIFIER, SERVICE_ID, TRACE_ID, createdAt,
      ]);
      insertRawInstallation("org-min", "app-min", `ins_${"A".repeat(22)}`, 0);
      insertRawInstallation("org-max", "app-max", `ins_${"B".repeat(22)}`, MAX_SAFE);
      assert.throws(() => insertRawInstallation("org-low", "app-low", `ins_${"C".repeat(22)}`, -1));
      assert.throws(() => insertRawInstallation("org-high", "app-high", `ins_${"D".repeat(22)}`, MAX_SAFE + 1n));
      assert.throws(() => insertRawInstallation("org-real", "app-real", `ins_${"E".repeat(22)}`, 1.5));

      const insertRawActor = (values: readonly PublicationSqlValue[]): void => driver.execute(`INSERT INTO platform_actor_identities(
        org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
        created_by_service_principal_id, created_trace_id, created_at_ms,
        revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, values);
      insertRawActor([
        "org-min", ACTOR_ID, ISSUER, LOOKUP, "ACTIVE", MAX_ROW_VERSION,
        SERVICE_ID, TRACE_ID, 0, null, null, null,
      ]);
      insertRawActor([
        "org-max", `act_${"B".repeat(22)}`, ISSUER, Buffer.alloc(32, 0x83), "ACTIVE", 1,
        SERVICE_ID, TRACE_ID, MAX_SAFE, null, null, null,
      ]);
      insertRawActor([
        "org-revoked", `act_${"C".repeat(22)}`, ISSUER, Buffer.alloc(32, 0x84), "REVOKED", 2,
        SERVICE_ID, TRACE_ID, 0, SERVICE_ID, REVOKE_TRACE_ID, 0,
      ]);
      assert.throws(() => insertRawActor([
        "org-bad-active", `act_${"D".repeat(22)}`, ISSUER, Buffer.alloc(32, 0x85), "ACTIVE", 1,
        SERVICE_ID, TRACE_ID, 0, SERVICE_ID, null, null,
      ]));
      assert.throws(() => insertRawActor([
        "org-bad-revoked", `act_${"E".repeat(22)}`, ISSUER, Buffer.alloc(32, 0x86), "REVOKED", 2,
        SERVICE_ID, TRACE_ID, 1, SERVICE_ID, REVOKE_TRACE_ID, 0,
      ]));
      const incompleteActorRevocationTails = [
        [null, REVOKE_TRACE_ID, 0],
        [SERVICE_ID, null, 0],
        [SERVICE_ID, REVOKE_TRACE_ID, null],
      ] satisfies readonly (readonly [PublicationSqlValue, PublicationSqlValue, PublicationSqlValue])[];
      for (const [index, tail] of incompleteActorRevocationTails.entries()) {
        assert.throws(() => insertRawActor([
          `org-revocation-null-${index}`, `act_${"N".repeat(20)}${index.toString().padStart(2, "0")}`,
          ISSUER, Buffer.alloc(32, 0xb0 + index), "REVOKED", 2,
          SERVICE_ID, TRACE_ID, 0, ...tail,
        ]));
      }
      assert.throws(() => insertRawActor([
        "org-version-low", `act_${"F".repeat(22)}`, ISSUER, Buffer.alloc(32, 0x87), "ACTIVE", 0,
        SERVICE_ID, TRACE_ID, 0, null, null, null,
      ]));
      assert.throws(() => insertRawActor([
        "org-version-high", `act_${"G".repeat(22)}`, ISSUER, Buffer.alloc(32, 0x88), "ACTIVE", MAX_ROW_VERSION + 1n,
        SERVICE_ID, TRACE_ID, 0, null, null, null,
      ]));
      const invalidActorRevocationTails: readonly (readonly [PublicationSqlValue, PublicationSqlValue, PublicationSqlValue])[] = [
        ["", REVOKE_TRACE_ID, 0],
        [`service\0bad`, REVOKE_TRACE_ID, 0],
        ["s".repeat(1_025), REVOKE_TRACE_ID, 0],
        [Buffer.from(SERVICE_ID), REVOKE_TRACE_ID, 0],
        [SERVICE_ID, `trc_${"R".repeat(21)}`, 0],
        [SERVICE_ID, `trc_${"R".repeat(23)}`, 0],
        [SERVICE_ID, `trc_${"R".repeat(18)}\0bad`, 0],
        [SERVICE_ID, `bad_${"R".repeat(22)}`, 0],
        [SERVICE_ID, `trc_${"R".repeat(21)}.`, 0],
        [SERVICE_ID, Buffer.from(REVOKE_TRACE_ID), 0],
        [SERVICE_ID, REVOKE_TRACE_ID, -1],
        [SERVICE_ID, REVOKE_TRACE_ID, MAX_SAFE + 1n],
        [SERVICE_ID, REVOKE_TRACE_ID, 0.5],
      ];
      for (const [index, tail] of invalidActorRevocationTails.entries()) {
        assert.throws(() => insertRawActor([
          `org-revocation-${index}`, `act_${String(index).padStart(22, "0")}`,
          ISSUER, Buffer.alloc(32, 0xa0 + index), "REVOKED", 2,
          SERVICE_ID, TRACE_ID, 0, ...tail,
        ]));
      }

      const insertRawSession = (values: readonly PublicationSqlValue[]): void => driver.execute(`INSERT INTO web_auth_sessions(
        org_id, application_id, installation_id, auth_session_id,
        token_digest, csrf_digest, actor_id, issuer,
        provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
        group_subject_count, role_subject_count, status, row_version,
        created_by_service_principal_id, created_trace_id, created_at_ms,
        revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, values);
      insertRawSession([
        "org-min", "app-min", `ins_${"A".repeat(22)}`, `was_${"O".repeat(22)}`,
        Buffer.alloc(32, 0x89), CSRF_DIGEST, ACTOR_ID, ISSUER,
        0, 1, 1, 0, 0, "ACTIVE", MAX_ROW_VERSION,
        SERVICE_ID, TRACE_ID, 0, null, null, null,
      ]);
      insertRawSession([
        "org-min", "app-min", `ins_${"A".repeat(22)}`, `was_${"V".repeat(22)}`,
        Buffer.alloc(32, 0x8a), CSRF_DIGEST, ACTOR_ID, ISSUER,
        MAX_SAFE - 1n, MAX_SAFE, MAX_SAFE, 0, 0, "ACTIVE", 1,
        SERVICE_ID, TRACE_ID, MAX_SAFE - 1n, null, null, null,
      ]);
      insertRawSession([
        "org-min", "app-min", `ins_${"A".repeat(22)}`, `was_${"R".repeat(22)}`,
        Buffer.alloc(32, 0xc0), CSRF_DIGEST, ACTOR_ID, ISSUER,
        0, 1, 1, 0, 0, "REVOKED", 2,
        SERVICE_ID, TRACE_ID, 0, SERVICE_ID, REVOKE_TRACE_ID, 0,
      ]);
      const invalidSessionRevocationTails = [
        [null, REVOKE_TRACE_ID, 0],
        [SERVICE_ID, null, 0],
        [SERVICE_ID, REVOKE_TRACE_ID, null],
        ["", REVOKE_TRACE_ID, 0],
        [`service\0bad`, REVOKE_TRACE_ID, 0],
        ["s".repeat(1_025), REVOKE_TRACE_ID, 0],
        [Buffer.from(SERVICE_ID), REVOKE_TRACE_ID, 0],
        [SERVICE_ID, `trc_${"R".repeat(21)}`, 0],
        [SERVICE_ID, `trc_${"R".repeat(23)}`, 0],
        [SERVICE_ID, `trc_${"R".repeat(18)}\0bad`, 0],
        [SERVICE_ID, `bad_${"R".repeat(22)}`, 0],
        [SERVICE_ID, `trc_${"R".repeat(21)}.`, 0],
        [SERVICE_ID, Buffer.from(REVOKE_TRACE_ID), 0],
        [SERVICE_ID, REVOKE_TRACE_ID, -1],
        [SERVICE_ID, REVOKE_TRACE_ID, MAX_SAFE + 1n],
        [SERVICE_ID, REVOKE_TRACE_ID, 0.5],
      ] satisfies readonly (readonly [PublicationSqlValue, PublicationSqlValue, PublicationSqlValue])[];
      for (const [index, tail] of invalidSessionRevocationTails.entries()) {
        assert.throws(() => insertRawSession([
          "org-min", "app-min", `ins_${"A".repeat(22)}`,
          `was_${String(index).padStart(22, "0")}`,
          Buffer.alloc(32, 0xc1 + index), CSRF_DIGEST, ACTOR_ID, ISSUER,
          0, 1, 1, 0, 0, "REVOKED", 2,
          SERVICE_ID, TRACE_ID, 0, ...tail,
        ]));
      }
      assert.throws(() => insertRawSession([
        "org-min", "app-min", `ins_${"A".repeat(22)}`, `was_${"Y".repeat(22)}`,
        Buffer.alloc(32, 0x8b), CSRF_DIGEST, ACTOR_ID, ISSUER,
        -1, 1, 1, 0, 0, "ACTIVE", 1,
        SERVICE_ID, TRACE_ID, 0, null, null, null,
      ]));
      assert.throws(() => insertRawSession([
        "org-min", "app-min", `ins_${"A".repeat(22)}`, `was_${"Z".repeat(22)}`,
        Buffer.alloc(32, 0x8c), CSRF_DIGEST, ACTOR_ID, ISSUER,
        MAX_SAFE, MAX_SAFE + 1n, MAX_SAFE + 1n, 0, 0, "ACTIVE", 1,
        SERVICE_ID, TRACE_ID, MAX_SAFE, null, null, null,
      ]));

      for (const object of REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS.slice(4)) {
        driver.execute(object.sql);
      }
      const overflowActorState = (): object => ({ ...driver.queryOne(`SELECT
        status, CAST(row_version AS TEXT) AS row_version,
        revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
        FROM platform_actor_identities WHERE org_id = 'org-min' AND actor_id = ?`, [ACTOR_ID])! });
      const overflowSessionState = (): object => ({ ...driver.queryOne(`SELECT
        status, CAST(row_version AS TEXT) AS row_version,
        revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
        FROM web_auth_sessions WHERE auth_session_id = ?`, [`was_${"O".repeat(22)}`])! });
      const overflowActorSnapshot = overflowActorState();
      const overflowSessionSnapshot = overflowSessionState();
      assert.equal(failureMessage(() => driver.execute(`UPDATE platform_actor_identities SET
        status = 'REVOKED', row_version = row_version,
        revoked_by_service_principal_id = ?, revoked_trace_id = ?,
        revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
        WHERE org_id = 'org-min' AND actor_id = ?`, [SERVICE_ID, REVOKE_TRACE_ID, ACTOR_ID])),
      "Registry Actor identities permit only terminal revocation");
      assert.deepEqual(overflowActorState(), overflowActorSnapshot);
      assert.equal(failureMessage(() => driver.execute(`UPDATE platform_actor_identities SET
        status = 'REVOKED', row_version = row_version + 1,
        revoked_by_service_principal_id = ?, revoked_trace_id = ?,
        revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
        WHERE org_id = 'org-min' AND actor_id = ?`, [SERVICE_ID, REVOKE_TRACE_ID, ACTOR_ID])),
      "cannot store REAL value in INTEGER column platform_actor_identities.row_version");
      assert.deepEqual(overflowActorState(), overflowActorSnapshot);
      assert.equal(failureMessage(() => driver.execute(`UPDATE web_auth_sessions SET
        status = 'REVOKED', row_version = row_version,
        revoked_by_service_principal_id = ?, revoked_trace_id = ?,
        revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
        WHERE auth_session_id = ?`, [SERVICE_ID, REVOKE_TRACE_ID, `was_${"O".repeat(22)}`])),
      "Registry Web auth sessions permit only terminal revocation");
      assert.deepEqual(overflowSessionState(), overflowSessionSnapshot);
      assert.equal(failureMessage(() => driver.execute(`UPDATE web_auth_sessions SET
        status = 'REVOKED', row_version = row_version + 1,
        revoked_by_service_principal_id = ?, revoked_trace_id = ?,
        revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
        WHERE auth_session_id = ?`, [SERVICE_ID, REVOKE_TRACE_ID, `was_${"O".repeat(22)}`])),
      "cannot store REAL value in INTEGER column web_auth_sessions.row_version");
      assert.deepEqual(overflowSessionState(), overflowSessionSnapshot);
      assert.equal(driver.queryAll("PRAGMA foreign_key_check").length, 0);
    } finally {
      closeDriver(driver);
    }
  }
});

for (const [driverLabel, factory] of DRIVER_FACTORIES) {
  for (const recursiveTriggers of [true, false]) {
    const matrixLabel = `${driverLabel}, recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`;

    test(`${matrixLabel}: exact inventory, physical shape, and local assertion`, () => {
      const driver = factory(recursiveTriggers);
      try {
        beginInstalled(driver);
        assert.equal(driver.queryOne<{ count: number }>(`SELECT COUNT(*) AS count FROM sqlite_schema
          WHERE sql IS NOT NULL AND name NOT GLOB 'sqlite_*'
            AND (name IN (${EXPECTED_OBJECT_TUPLE.map(() => "?").join(", ")})
              OR tbl_name IN ('web_application_installations', 'platform_actor_identities',
                              'web_auth_session_subjects', 'web_auth_sessions'))`,
          EXPECTED_OBJECT_TUPLE.map((object) => object[1]),
        )!.count, 18);
        assert.deepEqual(
          driver.queryAll<{ type: string; name: string; tbl_name: string }>(`SELECT type, name, tbl_name
            FROM sqlite_schema
            WHERE name IN (${EXPECTED_OBJECT_TUPLE.map(() => "?").join(", ")})
            ORDER BY rowid`, EXPECTED_OBJECT_TUPLE.map((object) => object[1]))
            .map((row) => [row.type, row.name, row.tbl_name]),
          EXPECTED_OBJECT_TUPLE,
        );
        assertRegistryIdentityIngressV12Schema(readFacade(driver));
        assert.deepEqual(
          [
            driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM pragma_table_xinfo('web_application_installations')")!.count,
            driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM pragma_table_xinfo('platform_actor_identities')")!.count,
            driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM pragma_table_xinfo('web_auth_session_subjects')")!.count,
            driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM pragma_table_xinfo('web_auth_sessions')")!.count,
          ],
          [7, 12, 6, 21],
        );
        assert.deepEqual(
          driver.queryAll<{ name: string; strict: number; wr: number }>("SELECT name, strict, wr FROM pragma_table_list WHERE schema = 'main' AND name IN ('web_application_installations', 'platform_actor_identities', 'web_auth_session_subjects', 'web_auth_sessions') ORDER BY name").map((row) => ({ ...row })),
          [
            { name: "platform_actor_identities", strict: 1, wr: 1 },
            { name: "web_application_installations", strict: 1, wr: 1 },
            { name: "web_auth_session_subjects", strict: 1, wr: 1 },
            { name: "web_auth_sessions", strict: 1, wr: 1 },
          ],
        );
        for (const [table, expectedColumns] of EXPECTED_COLUMNS) {
          const columns = driver.queryAll<{
            name: string;
            type: string;
            notnull: number;
            dflt_value: unknown;
            pk: number;
            hidden: number;
          }>("SELECT name, type, [notnull], dflt_value, pk, hidden FROM pragma_table_xinfo(?) ORDER BY cid", [table]);
          assert.deepEqual(
            columns.map((column) => [column.name, column.type, column.notnull, column.pk]),
            expectedColumns,
          );
          assert.equal(columns.every((column) => column.dflt_value === null && column.hidden === 0), true);

          const indexes = driver.queryAll<{
            name: string;
            origin: string;
            unique: number;
            partial: number;
          }>("SELECT name, origin, [unique], partial FROM pragma_index_list(?)", [table]);
          assert.equal(indexes.every((index) => index.origin !== "c" && index.unique === 1 && index.partial === 0), true);
          const domains = indexes.map((index) => {
            const keys = driver.queryAll<{
              name: string;
              coll: string;
              desc: number;
              key: number;
            }>("SELECT name, coll, [desc], [key] FROM pragma_index_xinfo(?) WHERE [key] = 1 ORDER BY seqno", [index.name]);
            assert.equal(keys.every((key) => key.coll === "BINARY" && key.desc === 0 && key.key === 1), true);
            return keys.map((key) => key.name).join("|");
          }).sort();
          assert.deepEqual(domains, [...EXPECTED_INDEX_DOMAINS.get(table)!].sort());
          assert.throws(() => driver.queryAll(`SELECT rowid, _rowid_, oid FROM ${table}`), /no such column/);
        }
        assert.equal(
          driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM sqlite_schema WHERE type = 'index' AND sql IS NOT NULL AND tbl_name IN ('web_application_installations', 'platform_actor_identities', 'web_auth_session_subjects', 'web_auth_sessions')")!.count,
          0,
        );

        const foreignKeyGroups = (table: string): readonly string[] => {
          const rows = driver.queryAll<{
            id: number;
            seq: number;
            table: string;
            from: string;
            to: string;
            on_update: string;
            on_delete: string;
            match: string;
          }>("SELECT id, seq, [table], [from], [to], on_update, on_delete, match FROM pragma_foreign_key_list(?) ORDER BY id, seq", [table]);
          const groups = new Map<number, string[]>();
          for (const row of rows) {
            assert.deepEqual([row.on_update, row.on_delete, row.match], ["NO ACTION", "NO ACTION", "NONE"]);
            const group = groups.get(row.id) ?? [];
            group.push(`${row.table}:${row.from}->${row.to}`);
            groups.set(row.id, group);
          }
          return [...groups.values()].map((group) => group.join("|")).sort();
        };
        assert.deepEqual(foreignKeyGroups("web_application_installations"), [
          "platform_service_principals:created_by_service_principal_id->service_principal_id",
        ]);
        assert.deepEqual(foreignKeyGroups("platform_actor_identities"), [
          "platform_service_principals:created_by_service_principal_id->service_principal_id",
          "platform_service_principals:revoked_by_service_principal_id->service_principal_id",
        ]);
        assert.deepEqual(foreignKeyGroups("web_auth_session_subjects"), [
          "web_auth_sessions:org_id->org_id|web_auth_sessions:application_id->application_id|web_auth_sessions:installation_id->installation_id|web_auth_sessions:auth_session_id->auth_session_id",
        ]);
        assert.deepEqual(foreignKeyGroups("web_auth_sessions"), [
          "platform_actor_identities:org_id->org_id|platform_actor_identities:actor_id->actor_id",
          "platform_service_principals:created_by_service_principal_id->service_principal_id",
          "platform_service_principals:revoked_by_service_principal_id->service_principal_id",
          "web_application_installations:org_id->org_id|web_application_installations:application_id->application_id|web_application_installations:installation_id->installation_id",
        ]);
        assert.equal(driver.queryAll("PRAGMA foreign_key_check").length, 0);
      } finally {
        closeDriver(driver);
      }
    });

    test(`${matrixLabel}: parent-last seal, Actor scope, history, and every insert conflict mode`, () => {
      const driver = factory(recursiveTriggers);
      try {
        beginInstalled(driver);
        seedComplete(driver);
        const otherService = "service/other";
        driver.execute("INSERT INTO platform_service_principals(service_principal_id) VALUES (?)", [otherService]);

        assert.throws(() => insertSubject(driver, "ROLE", "late-role"), /subjects are sealed or cannot be replaced/);
        const subjectSnapshot = tableSnapshot(driver, "web_auth_session_subjects");
        for (const column of ["org_id", "application_id", "installation_id", "auth_session_id", "subject_kind", "subject_id"]) {
          assert.throws(() => driver.execute(`UPDATE web_auth_session_subjects SET ${column} = ${column}`), /subjects are immutable/);
          assert.deepEqual(tableSnapshot(driver, "web_auth_session_subjects"), subjectSnapshot);
          assert.throws(() => driver.execute(`UPDATE web_auth_session_subjects SET ${column} = ${column} || 'x'`), /subjects are immutable/);
          assert.deepEqual(tableSnapshot(driver, "web_auth_session_subjects"), subjectSnapshot);
          assert.throws(() => driver.execute(`UPDATE OR REPLACE web_auth_session_subjects SET ${column} = ${column} || 'x'`), /subjects are immutable/);
          assert.deepEqual(tableSnapshot(driver, "web_auth_session_subjects"), subjectSnapshot);
        }
        assert.throws(() => driver.execute("DELETE FROM web_auth_session_subjects"), /subjects are retained/);
        assert.deepEqual(tableSnapshot(driver, "web_auth_session_subjects"), subjectSnapshot);
        const installationSnapshot = tableSnapshot(driver, "web_application_installations");
        for (const column of ["org_id", "application_id", "installation_id", "identity_ingress_key_verifier", "created_by_service_principal_id", "created_trace_id", "created_at_ms"]) {
          const changed = column === "identity_ingress_key_verifier"
            ? "zeroblob(32)"
            : column === "created_at_ms"
            ? `${column} + 1`
            : `${column} || 'x'`;
          assert.throws(() => driver.execute(`UPDATE web_application_installations SET ${column} = ${column}`), /installations are immutable/);
          assert.deepEqual(tableSnapshot(driver, "web_application_installations"), installationSnapshot);
          assert.throws(() => driver.execute(`UPDATE web_application_installations SET ${column} = ${changed}`), /installations are immutable/);
          assert.deepEqual(tableSnapshot(driver, "web_application_installations"), installationSnapshot);
          assert.throws(() => driver.execute(`UPDATE OR REPLACE web_application_installations SET ${column} = ${changed}`), /installations are immutable/);
          assert.deepEqual(tableSnapshot(driver, "web_application_installations"), installationSnapshot);
        }
        assert.throws(() => driver.execute("DELETE FROM web_application_installations"), /installations are retained/);
        assert.deepEqual(tableSnapshot(driver, "web_application_installations"), installationSnapshot);
        const sessionSnapshot = tableSnapshot(driver, "web_auth_sessions");
        for (const column of [
          "org_id", "application_id", "installation_id", "auth_session_id",
          "token_digest", "csrf_digest", "actor_id", "issuer",
          "provider_issued_at_ms", "provider_expires_at_ms", "expires_at_ms",
          "group_subject_count", "role_subject_count", "status", "row_version",
          "created_by_service_principal_id", "created_trace_id", "created_at_ms",
          "revoked_by_service_principal_id", "revoked_trace_id", "revoked_at_ms",
        ]) {
          const changed = ["token_digest", "csrf_digest"].includes(column)
            ? "zeroblob(32)"
            : [
              "provider_issued_at_ms", "provider_expires_at_ms", "expires_at_ms",
              "group_subject_count", "role_subject_count", "row_version", "created_at_ms",
            ].includes(column)
            ? `${column} + 1`
            : column === "revoked_at_ms"
            ? "COALESCE(revoked_at_ms, 0) + 1"
            : ["revoked_by_service_principal_id", "revoked_trace_id"].includes(column)
            ? `COALESCE(${column}, 'changed')`
            : `${column} || 'x'`;
          assert.throws(() => driver.execute(`UPDATE web_auth_sessions SET ${column} = ${column}`), /permit only terminal revocation/);
          assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionSnapshot);
          assert.throws(() => driver.execute(`UPDATE web_auth_sessions SET ${column} = ${changed}`), /permit only terminal revocation/);
          assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionSnapshot);
          assert.throws(() => driver.execute(`UPDATE OR REPLACE web_auth_sessions SET ${column} = ${changed}`), /permit only terminal revocation/);
          assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionSnapshot);
        }
        assert.throws(() => driver.execute("DELETE FROM web_auth_sessions"), /Web auth sessions are retained/);
        assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionSnapshot);

        const actorSnapshot = tableSnapshot(driver, "platform_actor_identities");
        for (const column of [
          "org_id", "actor_id", "issuer", "provider_subject_lookup_v2", "status",
          "row_version", "created_by_service_principal_id", "created_trace_id",
          "created_at_ms", "revoked_by_service_principal_id", "revoked_trace_id",
          "revoked_at_ms",
        ]) {
          const changed = column === "provider_subject_lookup_v2"
            ? "zeroblob(32)"
            : ["row_version", "created_at_ms"].includes(column)
            ? `${column} + 1`
            : column === "revoked_at_ms"
            ? "COALESCE(revoked_at_ms, 0) + 1"
            : ["revoked_by_service_principal_id", "revoked_trace_id"].includes(column)
            ? `COALESCE(${column}, 'changed')`
            : `${column} || 'x'`;
          assert.throws(() => driver.execute(`UPDATE platform_actor_identities SET ${column} = ${column}`), /permit only terminal revocation/);
          assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorSnapshot);
          assert.throws(() => driver.execute(`UPDATE platform_actor_identities SET ${column} = ${changed}`), /permit only terminal revocation/);
          assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorSnapshot);
          assert.throws(() => driver.execute(`UPDATE OR REPLACE platform_actor_identities SET ${column} = ${changed}`), /permit only terminal revocation/);
          assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorSnapshot);
        }
        assert.throws(() => driver.execute("DELETE FROM platform_actor_identities"), /Actor identities are retained/);
        assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorSnapshot);

        const conflictPrefixes = [
          "INSERT",
          "INSERT OR ABORT",
          "INSERT OR FAIL",
          "INSERT OR IGNORE",
          "INSERT OR REPLACE",
          "REPLACE",
        ] as const;
        for (const prefix of conflictPrefixes) {
          assert.throws(() => insertInstallation(driver, prefix), /installation birth or conflict invalid/);
        }
        const installationValues = [
          ORG_ID, APPLICATION_ID, INSTALLATION_ID, INSTALLATION_VERIFIER, SERVICE_ID, TRACE_ID,
        ];
        for (const suffix of [
          "ON CONFLICT(org_id, application_id, installation_id) DO NOTHING",
          "ON CONFLICT DO NOTHING",
          "ON CONFLICT(org_id, application_id, installation_id) DO UPDATE SET org_id = excluded.org_id",
          "ON CONFLICT DO UPDATE SET org_id = excluded.org_id",
        ]) {
          assert.throws(() => driver.execute(`INSERT INTO web_application_installations(
            org_id, application_id, installation_id, identity_ingress_key_verifier,
            created_by_service_principal_id, created_trace_id, created_at_ms
          ) VALUES (?, ?, ?, ?, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER)) ${suffix}`, installationValues),
          /installation birth or conflict invalid/);
        }
        assert.equal(
          driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_application_installations")!.count,
          1,
        );

        const actorBeforeRevocation = tableSnapshot(driver, "platform_actor_identities");
        const actorBaseRevocation = `status = 'REVOKED', row_version = 2,
          revoked_by_service_principal_id = '${SERVICE_ID}', revoked_trace_id = '${REVOKE_TRACE_ID}',
          revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)`;
        for (const mutation of [
          actorBaseRevocation.replace("row_version = 2", "row_version = 3"),
          `${actorBaseRevocation}, org_id = 'ORG-A'`,
          `${actorBaseRevocation}, actor_id = 'act_${"B".repeat(22)}'`,
          `${actorBaseRevocation}, issuer = '${ISSUER.toUpperCase()}'`,
          `${actorBaseRevocation}, provider_subject_lookup_v2 = zeroblob(32)`,
          `${actorBaseRevocation}, created_by_service_principal_id = '${otherService}'`,
          `${actorBaseRevocation}, created_trace_id = 'trc_${"C".repeat(22)}'`,
          `${actorBaseRevocation}, created_at_ms = created_at_ms + 1`,
          actorBaseRevocation.replace(`revoked_trace_id = '${REVOKE_TRACE_ID}'`, "revoked_trace_id = NULL"),
          actorBaseRevocation.replace("revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)", "revoked_at_ms = 0"),
        ]) {
          assert.equal(
            failureMessage(() => driver.execute(`UPDATE platform_actor_identities SET ${mutation}
              WHERE org_id = ? AND actor_id = ?`, [ORG_ID, ACTOR_ID])),
            "Registry Actor identities permit only terminal revocation",
          );
          assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorBeforeRevocation);
        }
        const actorMissingService = actorBaseRevocation.replace(
          `revoked_by_service_principal_id = '${SERVICE_ID}'`,
          "revoked_by_service_principal_id = 'missing-service'",
        );
        assert.equal(
          failureMessage(() => driver.execute(`UPDATE platform_actor_identities SET ${actorMissingService}
            WHERE org_id = ? AND actor_id = ?`, [ORG_ID, ACTOR_ID])),
          "FOREIGN KEY constraint failed",
        );
        assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorBeforeRevocation);
        const actorRevocationCas = (expectedRowVersion: number): void => driver.execute(`UPDATE platform_actor_identities SET
          status = 'REVOKED', row_version = row_version + 1,
          revoked_by_service_principal_id = ?, revoked_trace_id = ?,
          revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
          WHERE org_id = ? AND actor_id = ? AND row_version = ?`, [
          SERVICE_ID, REVOKE_TRACE_ID, ORG_ID, ACTOR_ID, expectedRowVersion,
        ]);
        actorRevocationCas(0);
        assert.equal(driver.queryOne<{ changes: number }>("SELECT changes() AS changes")!.changes, 0);
        assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorBeforeRevocation);

        actorRevocationCas(1);
        assert.equal(driver.queryOne<{ changes: number }>("SELECT changes() AS changes")!.changes, 1);
        assert.deepEqual({ ...driver.queryOne("SELECT status, row_version FROM platform_actor_identities")! }, { status: "REVOKED", row_version: 2 });
        assert.deepEqual({ ...driver.queryOne("SELECT status, row_version FROM web_auth_sessions")! }, { status: "ACTIVE", row_version: 1 });
        assert.equal(driver.queryOne<{ count: number }>(`SELECT COUNT(*) AS count
          FROM web_auth_sessions AS session
          JOIN platform_actor_identities AS actor
            ON actor.org_id COLLATE BINARY = session.org_id COLLATE BINARY
           AND actor.actor_id COLLATE BINARY = session.actor_id COLLATE BINARY
           AND actor.issuer COLLATE BINARY = session.issuer COLLATE BINARY
          WHERE session.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
            AND actor.status COLLATE BINARY IS 'ACTIVE' COLLATE BINARY
            AND CAST(unixepoch('subsec') * 1000 AS INTEGER) < session.expires_at_ms
            AND CAST(unixepoch('subsec') * 1000 AS INTEGER) < session.provider_expires_at_ms`)!.count, 0);

        const actorAfterRevocation = tableSnapshot(driver, "platform_actor_identities");
        actorRevocationCas(1);
        assert.equal(driver.queryOne<{ changes: number }>("SELECT changes() AS changes")!.changes, 0);
        assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorAfterRevocation);
        for (const mutation of [
          `status = 'REVOKED', row_version = row_version + 1,
            revoked_by_service_principal_id = revoked_by_service_principal_id,
            revoked_trace_id = revoked_trace_id,
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)`,
          "status = 'ACTIVE', row_version = row_version + 1, revoked_by_service_principal_id = NULL, revoked_trace_id = NULL, revoked_at_ms = NULL",
          `status = 'REVOKED', row_version = row_version + 1,
            revoked_by_service_principal_id = '${otherService}', revoked_trace_id = 'trc_${"D".repeat(22)}',
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)`,
        ]) {
          assert.equal(
            failureMessage(() => driver.execute(`UPDATE platform_actor_identities SET ${mutation}
              WHERE org_id = ? AND actor_id = ?`, [ORG_ID, ACTOR_ID])),
            "Registry Actor identities permit only terminal revocation",
          );
          assert.deepEqual(tableSnapshot(driver, "platform_actor_identities"), actorAfterRevocation);
        }

        const sessionBeforeRevocation = tableSnapshot(driver, "web_auth_sessions");
        const sessionBaseRevocation = `status = 'REVOKED', row_version = 2,
          revoked_by_service_principal_id = '${SERVICE_ID}', revoked_trace_id = '${REVOKE_TRACE_ID}',
          revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)`;
        for (const mutation of [
          sessionBaseRevocation.replace("row_version = 2", "row_version = 3"),
          `${sessionBaseRevocation}, org_id = 'ORG-A'`,
          `${sessionBaseRevocation}, application_id = 'APPLICATION-A'`,
          `${sessionBaseRevocation}, installation_id = 'ins_${"J".repeat(22)}'`,
          `${sessionBaseRevocation}, auth_session_id = 'was_${"J".repeat(22)}'`,
          `${sessionBaseRevocation}, token_digest = zeroblob(32)`,
          `${sessionBaseRevocation}, csrf_digest = zeroblob(32)`,
          `${sessionBaseRevocation}, actor_id = 'act_${"J".repeat(22)}'`,
          `${sessionBaseRevocation}, issuer = '${ISSUER.toUpperCase()}'`,
          `${sessionBaseRevocation}, provider_issued_at_ms = provider_issued_at_ms - 1`,
          `${sessionBaseRevocation}, provider_expires_at_ms = provider_expires_at_ms - 1`,
          `${sessionBaseRevocation}, expires_at_ms = expires_at_ms - 1`,
          `${sessionBaseRevocation}, group_subject_count = 0`,
          `${sessionBaseRevocation}, role_subject_count = 0`,
          `${sessionBaseRevocation}, created_by_service_principal_id = '${otherService}'`,
          `${sessionBaseRevocation}, created_trace_id = 'trc_${"E".repeat(22)}'`,
          `${sessionBaseRevocation}, created_at_ms = created_at_ms + 1`,
          sessionBaseRevocation.replace(`revoked_trace_id = '${REVOKE_TRACE_ID}'`, "revoked_trace_id = NULL"),
          sessionBaseRevocation.replace("revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)", "revoked_at_ms = 0"),
        ]) {
          assert.equal(
            failureMessage(() => driver.execute(`UPDATE web_auth_sessions SET ${mutation}
              WHERE auth_session_id = ?`, [AUTH_SESSION_ID])),
            "Registry Web auth sessions permit only terminal revocation",
          );
          assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionBeforeRevocation);
        }
        const sessionMissingService = sessionBaseRevocation.replace(
          `revoked_by_service_principal_id = '${SERVICE_ID}'`,
          "revoked_by_service_principal_id = 'missing-service'",
        );
        assert.equal(
          failureMessage(() => driver.execute(`UPDATE web_auth_sessions SET ${sessionMissingService}
            WHERE auth_session_id = ?`, [AUTH_SESSION_ID])),
          "FOREIGN KEY constraint failed",
        );
        assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionBeforeRevocation);
        const sessionRevocationCas = (expectedRowVersion: number): void => driver.execute(`UPDATE web_auth_sessions SET
          status = 'REVOKED', row_version = row_version + 1,
          revoked_by_service_principal_id = ?, revoked_trace_id = ?,
          revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
          WHERE auth_session_id = ? AND row_version = ?`, [
          SERVICE_ID, REVOKE_TRACE_ID, AUTH_SESSION_ID, expectedRowVersion,
        ]);
        sessionRevocationCas(0);
        assert.equal(driver.queryOne<{ changes: number }>("SELECT changes() AS changes")!.changes, 0);
        assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionBeforeRevocation);

        sessionRevocationCas(1);
        assert.equal(driver.queryOne<{ changes: number }>("SELECT changes() AS changes")!.changes, 1);
        assert.deepEqual({ ...driver.queryOne("SELECT status, row_version FROM web_auth_sessions")! }, { status: "REVOKED", row_version: 2 });
        const sessionAfterRevocation = tableSnapshot(driver, "web_auth_sessions");
        sessionRevocationCas(1);
        assert.equal(driver.queryOne<{ changes: number }>("SELECT changes() AS changes")!.changes, 0);
        assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionAfterRevocation);
        for (const mutation of [
          `status = 'REVOKED', row_version = row_version + 1,
            revoked_by_service_principal_id = revoked_by_service_principal_id,
            revoked_trace_id = revoked_trace_id,
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)`,
          "status = 'ACTIVE', row_version = row_version + 1, revoked_by_service_principal_id = NULL, revoked_trace_id = NULL, revoked_at_ms = NULL",
          `status = 'REVOKED', row_version = row_version + 1,
            revoked_by_service_principal_id = '${otherService}', revoked_trace_id = 'trc_${"F".repeat(22)}',
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)`,
        ]) {
          assert.equal(
            failureMessage(() => driver.execute(`UPDATE web_auth_sessions SET ${mutation}
              WHERE auth_session_id = ?`, [AUTH_SESSION_ID])),
            "Registry Web auth sessions permit only terminal revocation",
          );
          assert.deepEqual(tableSnapshot(driver, "web_auth_sessions"), sessionAfterRevocation);
        }
        assert.equal(driver.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_sessions")!.count, 1);
        assert.equal(driver.queryAll("PRAGMA foreign_key_check").length, 0);
      } finally {
        closeDriver(driver);
      }
    });

    test(`${matrixLabel}: incomplete, wrong issuer, and deferred orphan fail closed`, () => {
      const driver = factory(recursiveTriggers);
      try {
        beginInstalled(driver);
        seedService(driver);
        insertInstallation(driver);
        insertActor(driver);
        insertSubject(driver, "GROUP", "group-A");
        insertSubject(driver, "ROLE", "role-A");
        assert.throws(() => insertSession(driver, { issuer: `${ISSUER}/wrong` }), /Actor scope or birth mismatch/);
        assert.throws(() => insertSession(driver, { roleCount: 0 }), /subjects are incomplete/);
        insertSession(driver);

        insertSubject(driver, "GROUP", "orphan", SECOND_SESSION_ID);
        assert.throws(() => driver.commit(), /FOREIGN KEY constraint failed/);
        assert.equal(driver.inTransaction, true);
      } finally {
        closeDriver(driver);
      }
    });

    test(`${matrixLabel}: local assertion rejects TEMP and attached aliases`, () => {
      const driver = factory(recursiveTriggers);
      try {
        beginInstalled(driver);
        driver.executeScript("CREATE TEMP TRIGGER identity_temp BEFORE DELETE ON main.web_auth_sessions BEGIN SELECT 1; END");
        assert.throws(
          () => assertRegistryIdentityIngressV12Schema(readFacade(driver)),
          (error: unknown) => error instanceof RegistryIdentityIngressV12SchemaError && /TEMP schema shadows/.test(error.message),
        );
      } finally {
        closeDriver(driver);
      }

      const attached = factory(recursiveTriggers);
      try {
        beginInstalled(attached);
        attached.executeScript("ATTACH ':memory:' AS other");
        assert.throws(
          () => assertRegistryIdentityIngressV12Schema(readFacade(attached)),
          (error: unknown) => error instanceof RegistryIdentityIngressV12SchemaError && /attached schemas/.test(error.message),
        );
      } finally {
        closeDriver(attached);
      }
    });
  }
}

test("both drivers prove required PRAGMAs and all three unsafe-connection controls", () => {
  for (const factory of [configureBetter, configureNode] as const) {
    const configured = factory(true);
    try {
      assert.equal(configured.queryOne<{ foreign_keys: number }>("PRAGMA foreign_keys")!.foreign_keys, 1);
      assert.equal(configured.queryOne<{ recursive_triggers: number }>("PRAGMA recursive_triggers")!.recursive_triggers, 1);
      assert.equal(configured.queryOne<{ ignore_check_constraints: number }>("PRAGMA ignore_check_constraints")!.ignore_check_constraints, 0);
      assert.equal(configured.queryOne<{ defer_foreign_keys: number }>("PRAGMA defer_foreign_keys")!.defer_foreign_keys, 0);
      assert.equal(configured.queryOne<{ trusted_schema: number }>("PRAGMA trusted_schema")!.trusted_schema, 0);
    } finally {
      closeDriver(configured);
    }

    const foreignKeysOff = factory(true);
    try {
      foreignKeysOff.executeScript("PRAGMA foreign_keys = OFF");
      beginInstalled(foreignKeysOff);
      foreignKeysOff.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES (?, ?, ?, ?, 'GROUP', 'orphan')`, [ORG_ID, APPLICATION_ID, INSTALLATION_ID, AUTH_SESSION_ID]);
      foreignKeysOff.commit();
      assert.equal(foreignKeysOff.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_session_subjects")!.count, 1);
    } finally {
      closeDriver(foreignKeysOff);
    }

    const checksOff = factory(true);
    try {
      checksOff.executeScript("PRAGMA ignore_check_constraints = ON");
      beginInstalled(checksOff);
      checksOff.execute(`INSERT INTO web_auth_session_subjects(
        org_id, application_id, installation_id, auth_session_id, subject_kind, subject_id
      ) VALUES ('org', 'app', 'bad', 'bad', 'BAD', '')`);
      assert.equal(checksOff.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_auth_session_subjects")!.count, 1);
    } finally {
      closeDriver(checksOff);
    }

    const globallyDeferred = factory(true);
    try {
      beginInstalled(globallyDeferred);
      globallyDeferred.executeScript("PRAGMA defer_foreign_keys = ON");
      insertInstallationCandidate(globallyDeferred, { serviceId: "missing-service" });
      assert.equal(globallyDeferred.queryOne<{ count: number }>("SELECT COUNT(*) AS count FROM web_application_installations")!.count, 1);
      assert.throws(() => globallyDeferred.commit(), /FOREIGN KEY constraint failed/);
      assert.equal(globallyDeferred.inTransaction, true);
    } finally {
      closeDriver(globallyDeferred);
    }
  }
});
