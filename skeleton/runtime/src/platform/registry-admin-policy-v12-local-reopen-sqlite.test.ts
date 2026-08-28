import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import {
  createRegistryAgentCreateSqliteProviderV12,
} from "./registry-admin-policy-v12-agent-create-sqlite.ts";
import {
  createRegistryAdminPolicyLocalReopenSqliteV12,
} from "./registry-admin-policy-v12-local-reopen-sqlite.ts";
import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS,
} from "./registry-admin-policy-v12-schema.ts";
import {
  createRegistryAgentCreateVerticalV12,
  RegistryWriterErrorV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryCreateAgentInputV12,
} from "./registry-admin-policy-v12.ts";

const ROOT = new Uint8Array(32).fill(0x5c);

function openFreshReadOnly(databasePath: string): BetterSqlite3.Database {
  const database = new BetterSqlite3(databasePath, {
    fileMustExist: true,
    readonly: true,
    timeout: 5_000,
  });
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  database.pragma("synchronous = FULL");
  database.pragma("query_only = ON");
  return database;
}

function openFreshNodeReadOnly(databasePath: string): DatabaseSync {
  return new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
    readBigInts: true,
    timeout: 5_000,
  });
}

function reopenInput(databasePath: string, root: Uint8Array = ROOT) {
  return {
    openFreshExistingOnlyConnection: () => openFreshReadOnly(databasePath),
    registryRequestRoot: root,
  };
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const [key, value] of entries) {
    Object.defineProperty(result, key, { value, enumerable: true });
  }
  return Object.freeze(result);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const result = database.prepare(sql);
  result.setReadBigInts(true);
  return result;
}

function createCommittedAgent(t: TestContext): Readonly<{
  database: DatabaseSync;
  databasePath: string;
  operationId: string;
}> {
  const directory = mkdtempSync(join(tmpdir(), "registry-r-reopen-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  const expires = bigintStatement(
    fixture.database,
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE org_id = ? AND application_id = ? AND installation_id = ?
        AND auth_session_id = ?`,
  ).get(
    fixture.context.orgId,
    fixture.context.applicationId,
    fixture.context.installationId,
    fixture.context.authSessionId,
  )?.expires_at_ms;
  assert.equal(typeof expires, "bigint");
  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", fixture.context.orgId],
    ["applicationId", fixture.context.applicationId],
    ["installationId", fixture.context.installationId],
    ["authSessionId", fixture.context.authSessionId],
    ["actorId", fixture.context.actorId],
    ["providerIssuer", fixture.context.issuer],
    ["expiresAtMs", expires],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", fixture.context.servicePrincipalId],
  ]);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
      if (value !== request) throw new TypeError("request rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedServiceContextV12 {
      if (value !== service) throw new TypeError("service rejected");
      return service;
    }],
  ]);
  const provider = createRegistryAgentCreateSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshNodeReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshNodeReadOnly(databasePath),
  });
  const writer = createRegistryAgentCreateVerticalV12({
    configuredWriteRole: provider.configuredWriteRole,
    openFreshClassifierRole: provider.openFreshClassifierRole,
    openFreshDisclosureRole: provider.openFreshDisclosureRole,
    requestAcceptor,
    serviceAcceptor,
    registryRequestRoot: ROOT,
  });
  const input = exactRecord<RegistryCreateAgentInputV12>([
    ["displayName", "Reopen Mainline Agent"],
  ]);
  const prepared = writer.prepareCreateAgent(request, service, input);
  const result = writer.commitCreateAgent(
    request,
    service,
    input,
    prepared.operationHandle,
  );
  return Object.freeze({
    database: fixture.database,
    databasePath,
    operationId: result.operationId,
  });
}

function totalChanges(database: DatabaseSync): bigint {
  const value = bigintStatement(
    database,
    "SELECT total_changes() AS total_changes",
  ).get()?.total_changes;
  assert.equal(typeof value, "bigint");
  return value as bigint;
}

function assertCorrupt(action: () => void): void {
  assert.throws(action, (error: unknown) => {
    assert.ok(error instanceof RegistryWriterErrorV12);
    assert.equal(error.code, "CORRUPT_STORED_STATE");
    return true;
  });
}

test("R-local reopen verifies a real Agent O/A/E/F graph and performs zero logical writes", (t) => {
  const harness = createCommittedAgent(t);
  const root = new Uint8Array(ROOT);
  const reopen = createRegistryAdminPolicyLocalReopenSqliteV12(
    reopenInput(harness.databasePath, root),
  );
  root.fill(0);
  assert.equal(Object.getPrototypeOf(reopen), null);
  assert.equal(Object.isFrozen(reopen), true);
  assert.deepEqual(Reflect.ownKeys(reopen), ["assertAllRegistryAdminPolicyFactsExact"]);
  const before = totalChanges(harness.database);
  reopen.assertAllRegistryAdminPolicyFactsExact();
  reopen.assertAllRegistryAdminPolicyFactsExact();
  assert.equal(totalChanges(harness.database), before);
});

test("R-local reopen rejects a different Registry root before accepting stored authority", (t) => {
  const harness = createCommittedAgent(t);
  const wrongRoot = new Uint8Array(ROOT);
  wrongRoot[0] = wrongRoot[0]! ^ 0xff;
  const reopen = createRegistryAdminPolicyLocalReopenSqliteV12(
    reopenInput(harness.databasePath, wrongRoot),
  );
  assertCorrupt(() => reopen.assertAllRegistryAdminPolicyFactsExact());
});

test("R-local reopen detects request-digest corruption after the exact schema is restored", (t) => {
  const harness = createCommittedAgent(t);
  const immutable = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.find(
    (object) => object.name === "web_registry_write_operations_immutable",
  );
  assert.notEqual(immutable, undefined);
  harness.database.exec("DROP TRIGGER main.web_registry_write_operations_immutable");
  harness.database.prepare(
    `UPDATE main.web_registry_write_operations
        SET canonical_request_digest = ?
      WHERE operation_id = ?`,
  ).run(new Uint8Array(32).fill(0xa5), harness.operationId);
  harness.database.exec(immutable!.sql);
  const reopen = createRegistryAdminPolicyLocalReopenSqliteV12(
    reopenInput(harness.databasePath),
  );
  assertCorrupt(() => reopen.assertAllRegistryAdminPolicyFactsExact());
});

test("R-local reopen rejects noncanonical request bytes even with their matching digest", (t) => {
  const harness = createCommittedAgent(t);
  const immutable = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.find(
    (object) => object.name === "web_registry_write_operations_immutable",
  );
  assert.notEqual(immutable, undefined);
  const stored = harness.database.prepare(
    `SELECT canonical_request_bytes
       FROM main.web_registry_write_operations
      WHERE operation_id = ?`,
  ).get(harness.operationId)?.canonical_request_bytes;
  assert.ok(stored instanceof Uint8Array);
  const noncanonical = new Uint8Array(stored.byteLength + 1);
  noncanonical.set(stored);
  noncanonical[noncanonical.byteLength - 1] = 0;
  const digest = new Uint8Array(createHash("sha256").update(noncanonical).digest());
  harness.database.exec("DROP TRIGGER main.web_registry_write_operations_immutable");
  harness.database.prepare(
    `UPDATE main.web_registry_write_operations
        SET canonical_request_bytes = ?, canonical_request_digest = ?
      WHERE operation_id = ?`,
  ).run(noncanonical, digest, harness.operationId);
  harness.database.exec(immutable!.sql);
  const reopen = createRegistryAdminPolicyLocalReopenSqliteV12(
    reopenInput(harness.databasePath),
  );
  assertCorrupt(() => reopen.assertAllRegistryAdminPolicyFactsExact());
});

test("R-local reopen binds canonical request semantics to the retained fact", (t) => {
  const harness = createCommittedAgent(t);
  const immutable = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.find(
    (object) => object.name === "web_registry_write_operations_immutable",
  );
  assert.notEqual(immutable, undefined);
  const stored = harness.database.prepare(
    `SELECT canonical_request_bytes
       FROM main.web_registry_write_operations
      WHERE operation_id = ?`,
  ).get(harness.operationId)?.canonical_request_bytes;
  assert.ok(stored instanceof Uint8Array);
  const canonicalButWrong = new Uint8Array(stored);
  const original = Buffer.from("Reopen Mainline Agent", "utf8");
  const replacement = Buffer.from("Tamper Mainline Agent", "utf8");
  assert.equal(original.byteLength, replacement.byteLength);
  const offset = Buffer.from(canonicalButWrong).indexOf(original);
  assert.notEqual(offset, -1);
  canonicalButWrong.set(replacement, offset);
  const digest = new Uint8Array(
    createHash("sha256").update(canonicalButWrong).digest(),
  );
  harness.database.exec("DROP TRIGGER main.web_registry_write_operations_immutable");
  harness.database.prepare(
    `UPDATE main.web_registry_write_operations
        SET canonical_request_bytes = ?, canonical_request_digest = ?
      WHERE operation_id = ?`,
  ).run(canonicalButWrong, digest, harness.operationId);
  harness.database.exec(immutable!.sql);
  const reopen = createRegistryAdminPolicyLocalReopenSqliteV12(
    reopenInput(harness.databasePath),
  );
  assertCorrupt(() => reopen.assertAllRegistryAdminPolicyFactsExact());
});

test("R-local reopen capability and factory carriers reject structural forgery", (t) => {
  const harness = createCommittedAgent(t);
  const reopen = createRegistryAdminPolicyLocalReopenSqliteV12(
    reopenInput(harness.databasePath),
  );
  const detached = reopen.assertAllRegistryAdminPolicyFactsExact;
  assert.throws(() => detached(), /invalid R-local reopen receiver/);
  assert.throws(
    () => detached.call({ assertAllRegistryAdminPolicyFactsExact: detached }),
    /invalid R-local reopen receiver/,
  );
  assert.throws(
    () => detached.call(new Proxy(reopen, {})),
    /invalid R-local reopen receiver/,
  );

  let getterCalls = 0;
  const accessor = {} as {
    openFreshExistingOnlyConnection: () => unknown;
    registryRequestRoot: Uint8Array;
  };
  Object.defineProperty(accessor, "openFreshExistingOnlyConnection", {
    enumerable: true,
    get() {
      getterCalls += 1;
      return () => openFreshReadOnly(harness.databasePath);
    },
  });
  Object.defineProperty(accessor, "registryRequestRoot", {
    enumerable: true,
    value: ROOT,
  });
  assert.throws(
    () => createRegistryAdminPolicyLocalReopenSqliteV12(accessor),
    /own data property/,
  );
  assert.equal(getterCalls, 0);
  assert.throws(
    () => createRegistryAdminPolicyLocalReopenSqliteV12({
      openFreshExistingOnlyConnection: () => openFreshReadOnly(harness.databasePath),
      registryRequestRoot: Buffer.from(ROOT),
    }),
    /exact 32-byte Uint8Array/,
  );
  assert.throws(
    () => createRegistryAdminPolicyLocalReopenSqliteV12({
      openFreshExistingOnlyConnection: () => openFreshReadOnly(harness.databasePath),
      registryRequestRoot: new Uint8Array(new SharedArrayBuffer(32)),
    }),
    /exact 32-byte Uint8Array/,
  );
});
