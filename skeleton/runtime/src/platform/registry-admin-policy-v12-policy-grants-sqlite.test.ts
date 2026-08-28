import assert from "node:assert/strict";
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
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestContext,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  createRegistryAdminPolicyLocalReopenSqliteV12,
} from "./registry-admin-policy-v12-local-reopen-sqlite.ts";
import {
  createRegistryPolicyGrantSqliteProviderV12,
  type RegistryPolicyGrantSqliteProviderV12,
} from "./registry-admin-policy-v12-policy-grants-sqlite.ts";
import {
  createRegistryAgentCreateVerticalV12,
  createRegistryPolicyGrantVerticalV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryCreateAgentInputV12,
  type RegistryPolicyGrantWriterV12,
  type RegistryPolicyGrantFreshClassifierRoleFactoryV12,
  type RegistrySetAgentAdminActionGrantInputV12,
  type RegistrySetOrgAdminActionGrantInputV12,
  RegistryWriterErrorV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

const ROOT = new Uint8Array(32).fill(0x53);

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

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = Object.create(null) as Result;
  for (const entry of entries) {
    Object.defineProperty(value, entry[0], { value: entry[1], enumerable: true });
  }
  return Object.freeze(value);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
}

function seedOrganizationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  action: "ORG_ADMIN_GRANT_MANAGE" | "AGENT_ADMIN_GRANT_MANAGE",
  subjectKind: "ACTOR" | "GROUP" | "ROLE",
  subjectIssuer: string,
  subjectId: string,
  traceId: string,
): void {
  database.exec("BEGIN IMMEDIATE");
  try {
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grants(
         org_id, action, subject_kind, subject_issuer, subject_id, current_revision
       ) VALUES (?, ?, ?, ?, ?, 1)`,
    ).run(context.orgId, action, subjectKind, subjectIssuer, subjectId);
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grant_revisions(
         org_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id,
         changed_by_actor_id, changed_by_actor_assertion_id,
         changed_by_audit_event_id, seeded_by_service_principal_id,
         change_trace_id, changed_at_ms
       ) VALUES (
         ?, ?, ?, ?, ?, 1, 'ACTIVE', NULL,
         NULL, NULL, NULL, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER)
       )`,
    ).run(
      context.orgId,
      action,
      subjectKind,
      subjectIssuer,
      subjectId,
      context.servicePrincipalId,
      traceId,
    );
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw cause;
  }
}

function requestFromFixture(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): RegistryAuthenticatedRequestContextV12 {
  const row = bigintStatement(
    database,
    `SELECT expires_at_ms FROM main.web_auth_sessions
      WHERE auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(context.authSessionId);
  assert.notEqual(row, undefined);
  return exactRecord([
    ["orgId", context.orgId], ["applicationId", context.applicationId],
    ["installationId", context.installationId], ["authSessionId", context.authSessionId],
    ["actorId", context.actorId], ["providerIssuer", context.issuer],
    ["expiresAtMs", row!.expires_at_ms],
  ]);
}

interface Harness {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly acceptedRequests: Set<RegistryAuthenticatedRequestContextV12>;
  readonly provider: RegistryPolicyGrantSqliteProviderV12;
  readonly writer: RegistryPolicyGrantWriterV12;
  readonly agentId: string;
}

function createHarness(t: TestContext): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-policy-grants-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  seedOrganizationGrant(
    fixture.database, fixture.context, "ORG_ADMIN_GRANT_MANAGE", "ROLE",
    fixture.context.issuer, fixture.context.roleSubjectId,
    "trc_MMMMMMMMMMMMMMMMMMMMMM",
  );
  seedOrganizationGrant(
    fixture.database, fixture.context, "AGENT_ADMIN_GRANT_MANAGE", "ROLE",
    fixture.context.issuer, fixture.context.roleSubjectId,
    "trc_NNNNNNNNNNNNNNNNNNNNNN",
  );
  const request = requestFromFixture(fixture.database, fixture.context);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", fixture.context.servicePrincipalId],
  ]);
  const acceptedRequests = new Set([request]);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
      if (!acceptedRequests.has(value as RegistryAuthenticatedRequestContextV12)) {
        throw new TypeError("request provenance rejected");
      }
      return value as RegistryAuthenticatedRequestContextV12;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedServiceContextV12 {
      if (value !== service) throw new TypeError("service provenance rejected");
      return service;
    }],
  ]);

  const createProvider = createRegistryAgentCreateSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshNodeReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshNodeReadOnly(databasePath),
  });
  const createWriter = createRegistryAgentCreateVerticalV12({
    ...createProvider,
    requestAcceptor,
    serviceAcceptor,
    registryRequestRoot: ROOT,
  });
  const createInput = exactRecord<RegistryCreateAgentInputV12>([
    ["displayName", "Policy Grant Agent"],
  ]);
  const preparedAgent = createWriter.prepareCreateAgent(request, service, createInput);
  const createdAgent = createWriter.commitCreateAgent(
    request,
    service,
    createInput,
    preparedAgent.operationHandle,
  );

  const provider = createRegistryPolicyGrantSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshNodeReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshNodeReadOnly(databasePath),
  });
  const writer = createRegistryPolicyGrantVerticalV12({
    ...provider,
    requestAcceptor,
    serviceAcceptor,
    registryRequestRoot: ROOT,
  });
  return Object.freeze({
    database: fixture.database,
    databasePath,
    context: fixture.context,
    request,
    service,
    requestAcceptor,
    serviceAcceptor,
    acceptedRequests,
    provider,
    writer,
    agentId: createdAgent.agentId,
  });
}

function orgInput(
  desiredStatus: "ACTIVE" | "REVOKED",
  expectedRevision: string | null,
  subjectId = "group-policy-target",
): RegistrySetOrgAdminActionGrantInputV12 {
  return exactRecord([
    ["targetAction", "ADMIN_AGENT_LIST"], ["subjectKind", "GROUP"],
    ["subjectIssuer", "https://issuer.example.test"], ["subjectId", subjectId],
    ["desiredStatus", desiredStatus], ["expectedRevision", expectedRevision],
  ]);
}

function agentInput(
  agentId: string,
  desiredStatus: "ACTIVE" | "REVOKED",
  expectedRevision: string | null,
): RegistrySetAgentAdminActionGrantInputV12 {
  return exactRecord([
    ["agentId", agentId], ["targetAction", "CONFIG_PUBLISH"],
    ["subjectKind", "ROLE"], ["subjectIssuer", "https://issuer.example.test"],
    ["subjectId", "role-policy-target"], ["desiredStatus", desiredStatus],
    ["expectedRevision", expectedRevision],
  ]);
}

function assertWriterError(code: RegistryWriterErrorCodeV12): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    assert.ok(error instanceof RegistryWriterErrorV12);
    assert.equal(error.code, code);
    return true;
  };
}

function totalChanges(database: DatabaseSync): bigint {
  const row = bigintStatement(database, "SELECT total_changes() AS changes").get();
  assert.notEqual(row, undefined);
  return row!.changes as bigint;
}

function durableGrantCounts(database: DatabaseSync): Record<string, bigint> {
  const row = bigintStatement(
    database,
    `SELECT
       (SELECT count(*) FROM main.web_registry_write_operations) AS operations,
       (SELECT count(*) FROM main.platform_actor_assertions WHERE write_operation_id IS NOT NULL) AS assertions,
       (SELECT count(*) FROM main.platform_actor_audit_events) AS audits,
       (SELECT count(*) FROM main.platform_org_admin_action_grants) AS selectors,
       (SELECT count(*) FROM main.platform_org_admin_action_grant_revisions) AS revisions`,
  ).get();
  assert.notEqual(row, undefined);
  return { ...row } as Record<string, bigint>;
}

function assertForeignKeysEmpty(database: DatabaseSync): void {
  assert.deepEqual(
    database.prepare("PRAGMA foreign_key_check").all().map((row) => ({ ...row })),
    [],
  );
}

function tamperToken(token: string): string {
  const last = token[token.length - 1]!;
  return `${token.slice(0, -1)}${last === "A" ? "B" : "A"}`;
}

test("tag02 birth, locked CAS, stale conflict, replay, revoke, and zero-DML unchanged", (t) => {
  const harness = createHarness(t);
  const birth = orgInput("ACTIVE", null);
  const birthPrepared = harness.writer.prepareSetOrgAdminActionGrant(
    harness.request, harness.service, birth,
  );
  const born = harness.writer.commitSetOrgAdminActionGrant(
    harness.request, harness.service, birth, birthPrepared.operationHandle,
  );
  assert.deepEqual({ ...born }, {
    kind: "CHANGED", operationId: born.kind === "CHANGED" ? born.operationId : "", revision: "1",
  });
  assert.equal(Object.getPrototypeOf(born), null);
  assert.ok(Object.isFrozen(born));

  const revoke = orgInput("REVOKED", "1");
  const first = harness.writer.prepareSetOrgAdminActionGrant(harness.request, harness.service, revoke);
  const stale = harness.writer.prepareSetOrgAdminActionGrant(harness.request, harness.service, revoke);
  const revoked = harness.writer.commitSetOrgAdminActionGrant(
    harness.request, harness.service, revoke, first.operationHandle,
  );
  assert.equal(revoked.kind, "CHANGED");
  if (revoked.kind === "CHANGED") assert.equal(revoked.revision, "2");
  assert.throws(
    () => harness.writer.commitSetOrgAdminActionGrant(
      harness.request, harness.service, revoke, stale.operationHandle,
    ),
    assertWriterError("REVISION_CONFLICT"),
  );
  const replay = harness.writer.commitSetOrgAdminActionGrant(
    harness.request, harness.service, revoke, first.operationHandle,
  );
  assert.equal(replay.kind, "REPLAYED");
  if (replay.kind === "REPLAYED") assert.equal(replay.revision, "2");

  const unchangedInput = orgInput("REVOKED", "2");
  const unchangedPrepared = harness.writer.prepareSetOrgAdminActionGrant(
    harness.request, harness.service, unchangedInput,
  );
  const changesBefore = totalChanges(harness.database);
  const unchanged = harness.writer.commitSetOrgAdminActionGrant(
    harness.request, harness.service, unchangedInput, unchangedPrepared.operationHandle,
  );
  assert.deepEqual({ ...unchanged }, { kind: "UNCHANGED", currentRevision: "2" });
  assert.equal(Object.getPrototypeOf(unchanged), null);
  assert.ok(Object.isFrozen(unchanged));
  assert.equal(totalChanges(harness.database), changesBefore);
  assertForeignKeysEmpty(harness.database);
  createRegistryAdminPolicyLocalReopenSqliteV12({
    openFreshExistingOnlyConnection: () => openFreshReadOnly(harness.databasePath),
    registryRequestRoot: ROOT,
  }).assertAllRegistryAdminPolicyFactsExact();
});

test("tag03 uses an ACTIVE Agent and commits a complete Agent grant graph", (t) => {
  const harness = createHarness(t);
  const birth = agentInput(harness.agentId, "ACTIVE", null);
  const prepared = harness.writer.prepareSetAgentAdminActionGrant(
    harness.request, harness.service, birth,
  );
  const changed = harness.writer.commitSetAgentAdminActionGrant(
    harness.request, harness.service, birth, prepared.operationHandle,
  );
  assert.equal(changed.kind, "CHANGED");
  if (changed.kind === "CHANGED") {
    assert.equal(changed.revision, "1");
    const graph = harness.provider.configuredWriteRole.selectAgentAdminGrantGraph(changed.operationId);
    assert.notEqual(graph, null);
    assert.equal(graph!.agentId, harness.agentId);
    assert.equal(graph!.revisionStatus, "ACTIVE");
    assert.equal(Object.getPrototypeOf(graph), null);
    assert.ok(Object.isFrozen(graph));
  }
  const missing = agentInput("agt_ZZZZZZZZZZZZZZZZZZZZZZ", "ACTIVE", null);
  assert.throws(
    () => harness.writer.prepareSetAgentAdminActionGrant(harness.request, harness.service, missing),
    assertWriterError("INACTIVE_PARENT"),
  );
  assertForeignKeysEmpty(harness.database);
  createRegistryAdminPolicyLocalReopenSqliteV12({
    openFreshExistingOnlyConnection: () => openFreshReadOnly(harness.databasePath),
    registryRequestRoot: ROOT,
  }).assertAllRegistryAdminPolicyFactsExact();
});

test("authorization precedence is ACTOR, GROUP, ROLE and valid-but-ungranted is forbidden", (t) => {
  const harness = createHarness(t);
  seedOrganizationGrant(
    harness.database, harness.context, "ORG_ADMIN_GRANT_MANAGE", "GROUP",
    harness.context.issuer, harness.context.groupSubjectId,
    "trc_OOOOOOOOOOOOOOOOOOOOOO",
  );
  seedOrganizationGrant(
    harness.database, harness.context, "ORG_ADMIN_GRANT_MANAGE", "ACTOR", "",
    harness.context.actorId, "trc_PPPPPPPPPPPPPPPPPPPPPP",
  );
  const admission = harness.provider.configuredWriteRole.selectOrgAdminGrantAdmission(
    harness.request,
    harness.context.servicePrincipalId,
    orgInput("ACTIVE", null, "group-precedence-target"),
  );
  assert.equal(admission.kind, "AUTHORIZED");
  if (admission.kind === "AUTHORIZED") assert.equal(admission.matchedSubjectKind, "ACTOR");

  const actorId = "act_UUUUUUUUUUUUUUUUUUUUUU";
  const authSessionId = "was_VVVVVVVVVVVVVVVVVVVVVV";
  harness.database.exec("BEGIN IMMEDIATE");
  try {
    harness.database.prepare(
      `INSERT INTO main.platform_actor_identities(
         org_id, actor_id, issuer, provider_subject_lookup_v2, status, row_version,
         created_by_service_principal_id, created_trace_id, created_at_ms,
         revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
       ) VALUES (?, ?, ?, ?, 'ACTIVE', 1, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER), NULL, NULL, NULL)`,
    ).run(
      harness.context.orgId, actorId, harness.context.issuer,
      new Uint8Array(32).fill(0x81), harness.context.servicePrincipalId,
      "trc_QQQQQQQQQQQQQQQQQQQQQQ",
    );
    harness.database.prepare(
      `INSERT INTO main.web_auth_sessions(
         org_id, application_id, installation_id, auth_session_id,
         token_digest, csrf_digest, actor_id, issuer,
         provider_issued_at_ms, provider_expires_at_ms, expires_at_ms,
         group_subject_count, role_subject_count, status, row_version,
         created_by_service_principal_id, created_trace_id, created_at_ms,
         revoked_by_service_principal_id, revoked_trace_id, revoked_at_ms
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER) - 1000,
         CAST(unixepoch('subsec') * 1000 AS INTEGER) + 600000,
         CAST(unixepoch('subsec') * 1000 AS INTEGER) + 300000,
         0, 0, 'ACTIVE', 1, ?, ?, CAST(unixepoch('subsec') * 1000 AS INTEGER),
         NULL, NULL, NULL)`,
    ).run(
      harness.context.orgId, harness.context.applicationId, harness.context.installationId,
      authSessionId, new Uint8Array(32).fill(0x82), new Uint8Array(32).fill(0x83),
      actorId, harness.context.issuer, harness.context.servicePrincipalId,
      "trc_RRRRRRRRRRRRRRRRRRRRRR",
    );
    harness.database.exec("COMMIT");
  } catch (cause) {
    if (harness.database.isTransaction) harness.database.exec("ROLLBACK");
    throw cause;
  }
  const row = bigintStatement(
    harness.database,
    "SELECT expires_at_ms FROM main.web_auth_sessions WHERE auth_session_id = ?",
  ).get(authSessionId)!;
  const ungranted = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", harness.context.orgId], ["applicationId", harness.context.applicationId],
    ["installationId", harness.context.installationId], ["authSessionId", authSessionId],
    ["actorId", actorId], ["providerIssuer", harness.context.issuer],
    ["expiresAtMs", row.expires_at_ms],
  ]);
  harness.acceptedRequests.add(ungranted);
  assert.throws(
    () => harness.writer.prepareSetOrgAdminActionGrant(ungranted, harness.service, orgInput("ACTIVE", null)),
    assertWriterError("FORBIDDEN"),
  );
});

test("handle tamper/cross-route, receiver/prototype, and post-O/A/E rollback are closed", (t) => {
  const harness = createHarness(t);
  const input = orgInput("ACTIVE", null, "group-rollback-target");
  const prepared = harness.writer.prepareSetOrgAdminActionGrant(harness.request, harness.service, input);
  assert.throws(
    () => harness.writer.commitSetOrgAdminActionGrant(
      harness.request, harness.service, input, tamperToken(prepared.operationHandle),
    ),
    assertWriterError("INVALID_INPUT"),
  );
  const agentGrant = agentInput(harness.agentId, "ACTIVE", null);
  assert.throws(
    () => harness.writer.commitSetAgentAdminActionGrant(
      harness.request, harness.service, agentGrant, prepared.operationHandle,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  const detached = harness.writer.prepareSetOrgAdminActionGrant;
  assert.throws(
    () => detached(harness.request, harness.service, input),
    /invalid policy-grant writer receiver/,
  );
  assert.equal(Object.getPrototypeOf(harness.writer), null);
  assert.ok(Object.isFrozen(harness.writer));
  const wrongRootWriter = createRegistryPolicyGrantVerticalV12({
    ...harness.provider,
    requestAcceptor: harness.requestAcceptor,
    serviceAcceptor: harness.serviceAcceptor,
    registryRequestRoot: new Uint8Array(32).fill(0x54),
  });
  assert.throws(
    () => wrongRootWriter.prepareSetOrgAdminActionGrant(
      harness.request,
      harness.service,
      input,
    ),
    assertWriterError("CORRUPT_STORED_STATE"),
  );
  const detachedAdmission = harness.provider.configuredWriteRole.selectOrgAdminGrantAdmission;
  assert.throws(
    () => detachedAdmission(
      harness.request,
      harness.context.servicePrincipalId,
      input,
    ),
    /invalid policy-grant configured-write role receiver/,
  );

  let getterCalls = 0;
  const accessorFactoryInput = Object.create(null);
  Object.defineProperty(accessorFactoryInput, "configuredWriteDatabase", {
    enumerable: true,
    get() { getterCalls += 1; return harness.database; },
  });
  Object.defineProperty(accessorFactoryInput, "openFreshClassifierConnection", {
    enumerable: true,
    value: () => openFreshNodeReadOnly(harness.databasePath),
  });
  Object.defineProperty(accessorFactoryInput, "openFreshDisclosureConnection", {
    enumerable: true,
    value: () => openFreshNodeReadOnly(harness.databasePath),
  });
  assert.throws(
    () => createRegistryPolicyGrantSqliteProviderV12(accessorFactoryInput),
    /accessor/,
  );
  assert.equal(getterCalls, 0);

  const partialClassifierFactory = exactRecord<RegistryPolicyGrantFreshClassifierRoleFactoryV12>([
    ["open", function open() {
      const actual = harness.provider.openFreshClassifierRole.open();
      return exactRecord([
        ["selectOrgAdminGrantAdmission", actual.selectOrgAdminGrantAdmission.bind(actual)],
        ["selectAgentAdminGrantAdmission", actual.selectAgentAdminGrantAdmission.bind(actual)],
        ["selectOrgAdminGrantIdOccupancy", function selectOrgAdminGrantIdOccupancy() {
          return exactRecord([
            ["operationIdCount", 0n], ["assertionIdCount", 1n],
            ["auditEventIdCount", 0n], ["traceIdCount", 0n],
          ]);
        }],
        ["selectAgentAdminGrantIdOccupancy", actual.selectAgentAdminGrantIdOccupancy.bind(actual)],
        ["selectOrgAdminGrantGraph", actual.selectOrgAdminGrantGraph.bind(actual)],
        ["selectAgentAdminGrantGraph", actual.selectAgentAdminGrantGraph.bind(actual)],
        ["close", actual.close.bind(actual)],
      ]);
    }],
  ]);
  const partialWriter = createRegistryPolicyGrantVerticalV12({
    configuredWriteRole: harness.provider.configuredWriteRole,
    openFreshClassifierRole: partialClassifierFactory,
    openFreshDisclosureRole: harness.provider.openFreshDisclosureRole,
    requestAcceptor: harness.requestAcceptor,
    serviceAcceptor: harness.serviceAcceptor,
    registryRequestRoot: ROOT,
  });
  const partialInput = orgInput("ACTIVE", null, "group-partial-id-target");
  const partialPrepared = partialWriter.prepareSetOrgAdminActionGrant(
    harness.request,
    harness.service,
    partialInput,
  );
  assert.throws(
    () => partialWriter.commitSetOrgAdminActionGrant(
      harness.request,
      harness.service,
      partialInput,
      partialPrepared.operationHandle,
    ),
    assertWriterError("CORRUPT_STORED_STATE"),
  );

  const before = durableGrantCounts(harness.database);
  harness.database.exec(`CREATE TEMP TRIGGER fail_policy_grant_revision
    BEFORE INSERT ON main.platform_org_admin_action_grant_revisions
    BEGIN SELECT RAISE(ABORT, 'injected revision failure'); END`);
  try {
    assert.throws(
      () => harness.writer.commitSetOrgAdminActionGrant(
        harness.request, harness.service, input, prepared.operationHandle,
      ),
      /injected revision failure/,
    );
  } finally {
    harness.database.exec("DROP TRIGGER temp.fail_policy_grant_revision");
  }
  assert.deepEqual(durableGrantCounts(harness.database), before);
  const count = bigintStatement(
    harness.database,
    `SELECT count(*) AS count FROM main.platform_org_admin_action_grants
      WHERE subject_id COLLATE BINARY = 'group-rollback-target' COLLATE BINARY`,
  ).get()!.count;
  assert.equal(count, 0n);
  assertForeignKeysEmpty(harness.database);
});

test("Policy-grant fresh openers stay route-fixed, once-per-open, and unreusable", (t) => {
  const harness = createHarness(t);
  let classifierCalls = 0;
  let disclosureCalls = 0;
  const provider = createRegistryPolicyGrantSqliteProviderV12(exactRecord([
    ["configuredWriteDatabase", harness.database],
    ["openFreshClassifierConnection", () => {
      classifierCalls += 1;
      return openFreshNodeReadOnly(harness.databasePath);
    }],
    ["openFreshDisclosureConnection", () => {
      disclosureCalls += 1;
      return openFreshNodeReadOnly(harness.databasePath);
    }],
  ]));
  const classifier = provider.openFreshClassifierRole.open();
  assert.deepEqual([classifierCalls, disclosureCalls], [1, 0]);
  classifier.close();
  const disclosure = provider.openFreshDisclosureRole.open();
  assert.deepEqual([classifierCalls, disclosureCalls], [1, 1]);
  disclosure.close();

  let wrongArmCloseCalls = 0;
  const wrongArm = exactRecord([[
    "close", function close(): void { wrongArmCloseCalls += 1; },
  ]]);
  const wrongArmProvider = createRegistryPolicyGrantSqliteProviderV12(exactRecord([
    ["configuredWriteDatabase", harness.database],
    ["openFreshClassifierConnection", () => wrongArm],
    ["openFreshDisclosureConnection", () => openFreshNodeReadOnly(harness.databasePath)],
  ]));
  assert.throws(
    () => wrongArmProvider.openFreshClassifierRole.open(),
    /wrong driver arm/,
  );
  assert.equal(wrongArmCloseCalls, 0);

  const reused = openFreshNodeReadOnly(harness.databasePath);
  let reuseCalls = 0;
  const reuseProvider = createRegistryPolicyGrantSqliteProviderV12(exactRecord([
    ["configuredWriteDatabase", harness.database],
    ["openFreshClassifierConnection", () => { reuseCalls += 1; return reused; }],
    ["openFreshDisclosureConnection", () => { reuseCalls += 1; return reused; }],
  ]));
  const first = reuseProvider.openFreshClassifierRole.open();
  first.close();
  assert.throws(
    () => reuseProvider.openFreshDisclosureRole.open(),
    /non-fresh/,
  );
  assert.equal(reuseCalls, 2);

  const foreignDirectory = mkdtempSync(join(tmpdir(), "registry-policy-grant-foreign-"));
  t.after(() => rmSync(foreignDirectory, { recursive: true, force: true }));
  const foreignPath = join(foreignDirectory, "foreign.sqlite");
  const foreignWriter = new DatabaseSync(foreignPath);
  foreignWriter.close();
  let foreignConnection: DatabaseSync | undefined;
  const foreignProvider = createRegistryPolicyGrantSqliteProviderV12(exactRecord([
    ["configuredWriteDatabase", harness.database],
    ["openFreshClassifierConnection", () => {
      foreignConnection = openFreshNodeReadOnly(foreignPath);
      return foreignConnection;
    }],
    ["openFreshDisclosureConnection", () => openFreshNodeReadOnly(harness.databasePath)],
  ]));
  assert.throws(
    () => foreignProvider.openFreshClassifierRole.open(),
    /different database/,
  );
  assert.equal(foreignConnection?.isOpen, false);
});
