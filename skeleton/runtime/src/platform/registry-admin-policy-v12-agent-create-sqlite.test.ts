import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { type TestContext } from "node:test";
import { DatabaseSync, type StatementSync } from "node:sqlite";

import {
  createRegistryAgentCreateSqliteProviderV12,
  type RegistryAgentCreateSqliteProviderV12,
} from "./registry-admin-policy-v12-agent-create-sqlite.ts";
import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestContext,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  createRegistryAgentCreateVerticalV12,
  type RegistryAgentCreateConfiguredWriteRoleV12,
  type RegistryAgentCreateIdentifiersV12,
  type RegistryAgentCreateWriterV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryCreateAgentInputV12,
  RegistryWriterErrorV12,
  type RegistryWriterErrorCodeV12,
} from "./registry-admin-policy-v12.ts";

const ROOT = new Uint8Array(32).fill(0x71);

interface Harness {
  readonly database: DatabaseSync;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly createInput: RegistryCreateAgentInputV12;
  readonly provider: RegistryAgentCreateSqliteProviderV12;
  readonly writer: RegistryAgentCreateWriterV12;
}

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const value = Object.create(null) as Result;
  for (const [key, entryValue] of entries) {
    Object.defineProperty(value, key, { value: entryValue, enumerable: true });
  }
  return Object.freeze(value);
}

function bigintStatement(database: DatabaseSync, sql: string): StatementSync {
  const statement = database.prepare(sql);
  statement.setReadBigInts(true);
  return statement;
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

function createHarness(t: TestContext): Harness {
  const directory = mkdtempSync(join(tmpdir(), "registry-agent-create-v12-"));
  const databasePath = join(directory, "control-plane.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  t.after(() => {
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });

  const authRow = bigintStatement(
    fixture.database,
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE org_id COLLATE BINARY = ? COLLATE BINARY
        AND application_id COLLATE BINARY = ? COLLATE BINARY
        AND installation_id COLLATE BINARY = ? COLLATE BINARY
        AND auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(
    fixture.context.orgId,
    fixture.context.applicationId,
    fixture.context.installationId,
    fixture.context.authSessionId,
  );
  assert.notEqual(authRow, undefined);
  assert.equal(typeof authRow!.expires_at_ms, "bigint");

  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", fixture.context.orgId],
    ["applicationId", fixture.context.applicationId],
    ["installationId", fixture.context.installationId],
    ["authSessionId", fixture.context.authSessionId],
    ["actorId", fixture.context.actorId],
    ["providerIssuer", fixture.context.issuer],
    ["expiresAtMs", authRow!.expires_at_ms],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", fixture.context.servicePrincipalId],
  ]);
  const createInput = exactRecord<RegistryCreateAgentInputV12>([
    ["displayName", "Mainline Agent"],
  ]);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
      if (value !== request) throw new TypeError("request provenance rejected");
      return request;
    }],
  ]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
    ["accept", function accept(value: unknown): RegistryAuthenticatedServiceContextV12 {
      if (value !== service) throw new TypeError("service provenance rejected");
      return service;
    }],
  ]);
  const provider = createRegistryAgentCreateSqliteProviderV12({
    configuredWriteDatabase: fixture.database,
    openFreshClassifierConnection: () => openFreshNodeReadOnly(databasePath),
    openFreshDisclosureConnection: () => openFreshNodeReadOnly(databasePath),
  });
  const writer = createRegistryAgentCreateVerticalV12({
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
    createInput,
    provider,
    writer,
  });
}

function assertWriterError(code: RegistryWriterErrorCodeV12): (error: unknown) => boolean {
  return (error: unknown): boolean => {
    assert.ok(error instanceof RegistryWriterErrorV12);
    assert.equal(error.code, code);
    return true;
  };
}

function seedOrganizationGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
  action: "AGENT_CREATE" | "ORG_ADMIN_GRANT_MANAGE",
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
         NULL, NULL, NULL, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER)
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

function idRowForOperation(
  database: DatabaseSync,
  operationId: string,
): RegistryAgentCreateIdentifiersV12 {
  const row = database.prepare(
    `SELECT operation_id, agent_id, assertion_id, audit_event_id, trace_id
       FROM main.web_registry_write_operations
      WHERE operation_id COLLATE BINARY = ? COLLATE BINARY`,
  ).get(operationId);
  assert.notEqual(row, undefined);
  return Object.freeze({
    operationId: row!.operation_id as string,
    agentId: row!.agent_id as string,
    assertionId: row!.assertion_id as string,
    auditEventId: row!.audit_event_id as string,
    traceId: row!.trace_id as string,
  });
}

function graphCounts(database: DatabaseSync): Record<string, bigint> {
  const statement = bigintStatement(
    database,
    `SELECT
       (SELECT count(*) FROM main.web_registry_request_key_profiles) AS profiles,
       (SELECT count(*) FROM main.web_registry_write_operations) AS operations,
       (SELECT count(*) FROM main.platform_actor_assertions
         WHERE write_operation_id IS NOT NULL) AS assertions,
       (SELECT count(*) FROM main.platform_actor_audit_events) AS audit_events,
       (SELECT count(*) FROM main.platform_agents) AS agents`,
  );
  return { ...statement.get() } as Record<string, bigint>;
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

test("Agent-create admission precedence is ACTOR, then GROUP, then ROLE", async (t) => {
  await t.test("ROLE is selected when it is the only matching class", (subtest) => {
    const harness = createHarness(subtest);
    const admission = harness.provider.configuredWriteRole.selectAgentCreateAdmission(
      harness.request,
      harness.context.servicePrincipalId,
    );
    assert.equal(admission.kind, "AUTHORIZED");
    if (admission.kind === "AUTHORIZED") {
      assert.equal(admission.matchedSubjectKind, "ROLE");
      assert.equal(admission.matchedSubjectId, harness.context.roleSubjectId);
    }
  });

  await t.test("GROUP is selected ahead of ROLE", (subtest) => {
    const harness = createHarness(subtest);
    seedOrganizationGrant(
      harness.database,
      harness.context,
      "AGENT_CREATE",
      "GROUP",
      harness.context.issuer,
      harness.context.groupSubjectId,
      "trc_IIIIIIIIIIIIIIIIIIIIII",
    );
    const admission = harness.provider.configuredWriteRole.selectAgentCreateAdmission(
      harness.request,
      harness.context.servicePrincipalId,
    );
    assert.equal(admission.kind, "AUTHORIZED");
    if (admission.kind === "AUTHORIZED") {
      assert.equal(admission.matchedSubjectKind, "GROUP");
      assert.equal(admission.matchedSubjectId, harness.context.groupSubjectId);
    }
  });

  await t.test("ACTOR is selected ahead of GROUP and ROLE", (subtest) => {
    const harness = createHarness(subtest);
    seedOrganizationGrant(
      harness.database,
      harness.context,
      "AGENT_CREATE",
      "GROUP",
      harness.context.issuer,
      harness.context.groupSubjectId,
      "trc_JJJJJJJJJJJJJJJJJJJJJJ",
    );
    seedOrganizationGrant(
      harness.database,
      harness.context,
      "AGENT_CREATE",
      "ACTOR",
      "",
      harness.context.actorId,
      "trc_KKKKKKKKKKKKKKKKKKKKKK",
    );
    const admission = harness.provider.configuredWriteRole.selectAgentCreateAdmission(
      harness.request,
      harness.context.servicePrincipalId,
    );
    assert.equal(admission.kind, "AUTHORIZED");
    if (admission.kind === "AUTHORIZED") {
      assert.equal(admission.matchedSubjectKind, "ACTOR");
      assert.equal(admission.matchedSubjectIssuer, "");
      assert.equal(admission.matchedSubjectId, harness.context.actorId);
    }
  });
});

test("Agent-create admission requires both the service namespace and an ACTIVE Actor", (t) => {
  const harness = createHarness(t);
  assert.deepEqual(
    { ...harness.provider.configuredWriteRole.selectAgentCreateAdmission(
      harness.request,
      "service-principal-not-in-namespace",
    ) },
    { kind: "UNAUTHENTICATED" },
  );
  harness.database.prepare(
    `UPDATE main.platform_actor_identities
        SET status = 'REVOKED',
            row_version = row_version + 1,
            revoked_by_service_principal_id = ?,
            revoked_trace_id = 'trc_LLLLLLLLLLLLLLLLLLLLLL',
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
      WHERE org_id COLLATE BINARY = ? COLLATE BINARY
        AND actor_id COLLATE BINARY = ? COLLATE BINARY`,
  ).run(
    harness.context.servicePrincipalId,
    harness.context.orgId,
    harness.context.actorId,
  );
  assert.deepEqual(
    { ...harness.provider.configuredWriteRole.selectAgentCreateAdmission(
      harness.request,
      harness.context.servicePrincipalId,
    ) },
    { kind: "UNAUTHENTICATED" },
  );
  assertForeignKeysEmpty(harness.database);
});

test("Agent-create SQLite vertical commits exact O→A→E→F, uses ACTOR precedence, and replays", (t) => {
  const harness = createHarness(t);
  seedOrganizationGrant(
    harness.database,
    harness.context,
    "AGENT_CREATE",
    "GROUP",
    harness.context.issuer,
    harness.context.groupSubjectId,
    "trc_GGGGGGGGGGGGGGGGGGGGGG",
  );
  seedOrganizationGrant(
    harness.database,
    harness.context,
    "AGENT_CREATE",
    "ACTOR",
    "",
    harness.context.actorId,
    "trc_HHHHHHHHHHHHHHHHHHHHHH",
  );

  const prepared = harness.writer.prepareCreateAgent(
    harness.request,
    harness.service,
    harness.createInput,
  );
  const classifierSnapshot = harness.provider.openFreshClassifierRole.open();
  assert.deepEqual(
    { ...classifierSnapshot.selectAgentCreateIdOccupancy(Object.freeze({
      operationId: "rwo_ZZZZZZZZZZZZZZZZZZZZZZ",
      agentId: "agt_ZZZZZZZZZZZZZZZZZZZZZZ",
      assertionId: "asn_ZZZZZZZZZZZZZZZZZZZZZZ",
      auditEventId: "aud_ZZZZZZZZZZZZZZZZZZZZZZ",
      traceId: "trc_ZZZZZZZZZZZZZZZZZZZZZZ",
    })) },
    {
      operationIdCount: 0n,
      agentIdCount: 0n,
      assertionIdCount: 0n,
      auditEventIdCount: 0n,
      traceIdCount: 0n,
    },
  );
  const disclosureSnapshot = harness.provider.openFreshDisclosureRole.open();
  const snapshotAdmission = disclosureSnapshot.selectAgentCreateAdmission(
    harness.request,
    harness.context.servicePrincipalId,
  );
  assert.equal(snapshotAdmission.kind, "AUTHORIZED");
  if (snapshotAdmission.kind === "AUTHORIZED") {
    assert.equal(snapshotAdmission.matchedSubjectKind, "ACTOR");
  }
  const created = harness.writer.commitCreateAgent(
    harness.request,
    harness.service,
    harness.createInput,
    prepared.operationHandle,
  );
  assert.equal(created.kind, "CREATED");
  assert.equal(created.orgId, harness.context.orgId);
  assert.equal(created.currentConfigVersion, null);
  assert.equal(created.nextConfigVersion, "1");
  assert.equal(created.rowVersion, "1");
  assert.equal(Object.getPrototypeOf(created), null);
  assert.ok(Object.isFrozen(created));

  const fact = bigintStatement(
    harness.database,
    `SELECT
       operation.fact_kind,
       operation.authorizing_action,
       assertion.matched_subject_kind,
       assertion.matched_subject_issuer,
       assertion.matched_subject_id,
       assertion.authorization_revision,
       audit.audit_action,
       agent.display_name,
       agent.status,
       agent.current_config_version,
       agent.next_config_version,
       agent.row_version
     FROM main.web_registry_write_operations AS operation
     JOIN main.platform_actor_assertions AS assertion
       ON assertion.assertion_id = operation.assertion_id
      AND assertion.write_operation_id = operation.operation_id
     JOIN main.platform_actor_audit_events AS audit
       ON audit.audit_event_id = operation.audit_event_id
      AND audit.actor_assertion_id = assertion.assertion_id
      AND audit.write_operation_id = operation.operation_id
     JOIN main.platform_agents AS agent
       ON agent.created_by_write_operation_id = operation.operation_id
      AND agent.created_by_actor_assertion_id = assertion.assertion_id
     WHERE operation.operation_id = ?`,
  ).get(created.operationId);
  assert.deepEqual(fact === undefined ? undefined : { ...fact }, {
    fact_kind: "AGENT",
    authorizing_action: "AGENT_CREATE",
    matched_subject_kind: "ACTOR",
    matched_subject_issuer: "",
    matched_subject_id: harness.context.actorId,
    authorization_revision: 1n,
    audit_action: "AGENT_CREATED",
    display_name: "Mainline Agent",
    status: "ACTIVE",
    current_config_version: null,
    next_config_version: 1n,
    row_version: 1n,
  });

  const ids = idRowForOperation(harness.database, created.operationId);
  assert.deepEqual({ ...classifierSnapshot.selectAgentCreateIdOccupancy(ids) }, {
    operationIdCount: 0n,
    agentIdCount: 0n,
    assertionIdCount: 0n,
    auditEventIdCount: 0n,
    traceIdCount: 0n,
  });
  assert.equal(disclosureSnapshot.selectAgentCreateGraph(created.operationId), null);
  classifierSnapshot.close();
  disclosureSnapshot.close();
  assert.deepEqual({ ...harness.provider.configuredWriteRole.selectAgentCreateIdOccupancy(ids) }, {
    operationIdCount: 1n,
    agentIdCount: 1n,
    assertionIdCount: 1n,
    auditEventIdCount: 1n,
    traceIdCount: 1n,
  });
  const graphOne = harness.provider.configuredWriteRole.selectAgentCreateGraph(created.operationId);
  const graphTwo = harness.provider.configuredWriteRole.selectAgentCreateGraph(created.operationId);
  assert.notEqual(graphOne, null);
  assert.notEqual(graphTwo, null);
  assert.equal(graphOne!.agentStatus, "ACTIVE");
  assert.equal(graphOne!.agentCreatedByOperationId, created.operationId);
  assert.notStrictEqual(graphOne!.canonicalRequestBytes, graphTwo!.canonicalRequestBytes);
  const graphOneBytes = graphOne!.canonicalRequestBytes;
  const originalByte = graphTwo!.canonicalRequestBytes[0]!;
  graphOneBytes[0] = graphOneBytes[0]! ^ 0xff;
  assert.equal(graphTwo!.canonicalRequestBytes[0], originalByte);

  const verifierOne = harness.provider.configuredWriteRole.selectRegistryRequestKeyVerifier(
    harness.context.orgId,
    harness.context.applicationId,
    harness.context.installationId,
  );
  const verifierTwo = harness.provider.configuredWriteRole.selectRegistryRequestKeyVerifier(
    harness.context.orgId,
    harness.context.applicationId,
    harness.context.installationId,
  );
  assert.notEqual(verifierOne, null);
  assert.notEqual(verifierTwo, null);
  assert.notStrictEqual(verifierOne, verifierTwo);
  const verifierByte = verifierTwo![0]!;
  verifierOne![0] = verifierOne![0]! ^ 0xff;
  assert.equal(verifierTwo![0], verifierByte);

  const classifier = harness.provider.openFreshClassifierRole.open();
  assert.equal(classifier.selectAgentCreateGraph(created.operationId)?.operationId, created.operationId);
  classifier.close();
  assert.throws(
    () => classifier.selectAgentCreateGraph(created.operationId),
    /classifier role is closed/,
  );
  const detachedOpen = harness.provider.openFreshClassifierRole.open;
  assert.throws(
    () => Reflect.apply(detachedOpen, Object.create(null), []),
    /invalid Agent-create classifier-role factory receiver/,
  );
  const detachedTransactionProbe = harness.provider.configuredWriteRole.isTransactionOpen;
  assert.throws(
    () => Reflect.apply(detachedTransactionProbe, Object.create(null), []),
    /invalid Agent-create configured-write role receiver/,
  );

  const replayed = harness.writer.commitCreateAgent(
    harness.request,
    harness.service,
    harness.createInput,
    prepared.operationHandle,
  );
  assert.equal(replayed.kind, "REPLAYED");
  assert.equal(replayed.operationId, created.operationId);
  assert.deepEqual(graphCounts(harness.database), {
    profiles: 1n,
    operations: 1n,
    assertions: 1n,
    audit_events: 1n,
    agents: 1n,
  });
  assert.equal(harness.database.isOpen, true, "provider must not close the configured writer");
  assertForeignKeysEmpty(harness.database);
});

test("Agent-create handle and canonical body tampering fail before any partial fact", (t) => {
  const harness = createHarness(t);
  const prepared = harness.writer.prepareCreateAgent(
    harness.request,
    harness.service,
    harness.createInput,
  );
  assert.throws(
    () => harness.writer.commitCreateAgent(
      harness.request,
      harness.service,
      harness.createInput,
      tamperToken(prepared.operationHandle),
    ),
    assertWriterError("INVALID_INPUT"),
  );
  const changedBody = exactRecord<RegistryCreateAgentInputV12>([
    ["displayName", "Tampered Agent"],
  ]);
  assert.throws(
    () => harness.writer.commitCreateAgent(
      harness.request,
      harness.service,
      changedBody,
      prepared.operationHandle,
    ),
    assertWriterError("INVALID_INPUT"),
  );
  assert.deepEqual(graphCounts(harness.database), {
    profiles: 0n,
    operations: 0n,
    assertions: 0n,
    audit_events: 0n,
    agents: 0n,
  });
  assertForeignKeysEmpty(harness.database);
});

test("Agent-create commit rechecks a terminally revoked auth session", (t) => {
  const harness = createHarness(t);
  const prepared = harness.writer.prepareCreateAgent(
    harness.request,
    harness.service,
    harness.createInput,
  );
  harness.database.prepare(
    `UPDATE main.web_auth_sessions
        SET status = 'REVOKED',
            row_version = row_version + 1,
            revoked_by_service_principal_id = ?,
            revoked_trace_id = 'trc_VVVVVVVVVVVVVVVVVVVVVV',
            revoked_at_ms = CAST(unixepoch('subsec') * 1000 AS INTEGER)
      WHERE org_id COLLATE BINARY = ? COLLATE BINARY
        AND application_id COLLATE BINARY = ? COLLATE BINARY
        AND installation_id COLLATE BINARY = ? COLLATE BINARY
        AND auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
  ).run(
    harness.context.servicePrincipalId,
    harness.context.orgId,
    harness.context.applicationId,
    harness.context.installationId,
    harness.context.authSessionId,
  );
  assert.throws(
    () => harness.writer.commitCreateAgent(
      harness.request,
      harness.service,
      harness.createInput,
      prepared.operationHandle,
    ),
    assertWriterError("UNAUTHENTICATED"),
  );
  assert.deepEqual(graphCounts(harness.database), {
    profiles: 0n,
    operations: 0n,
    assertions: 0n,
    audit_events: 0n,
    agents: 0n,
  });
  assertForeignKeysEmpty(harness.database);
});

function revokeAgentCreateGrant(
  database: DatabaseSync,
  context: RegistryAdminPolicyV12MainlineTestContext,
): void {
  const operationId = "rwo_RRRRRRRRRRRRRRRRRRRRRR";
  const assertionId = "asn_SSSSSSSSSSSSSSSSSSSSSS";
  const auditEventId = "aud_TTTTTTTTTTTTTTTTTTTTTT";
  const traceId = "trc_UUUUUUUUUUUUUUUUUUUUUU";
  database.exec("BEGIN IMMEDIATE");
  try {
    const authExpiryRow = bigintStatement(
      database,
      `SELECT min(expires_at_ms, provider_expires_at_ms) AS expires_at_ms
         FROM main.web_auth_sessions
        WHERE org_id COLLATE BINARY = ? COLLATE BINARY
          AND application_id COLLATE BINARY = ? COLLATE BINARY
          AND installation_id COLLATE BINARY = ? COLLATE BINARY
          AND auth_session_id COLLATE BINARY = ? COLLATE BINARY`,
    ).get(
      context.orgId,
      context.applicationId,
      context.installationId,
      context.authSessionId,
    );
    assert.notEqual(authExpiryRow, undefined);
    const authorityExpiresAtMs = authExpiryRow!.expires_at_ms as bigint;
    const operation = bigintStatement(
      database,
      `INSERT INTO main.web_registry_write_operations(
         operation_id, org_id, application_id, installation_id,
         auth_session_id, actor_id, authorizing_action, fact_kind,
         canonical_request_bytes, canonical_request_digest,
         assertion_id, audit_event_id, trace_id,
         executor_service_principal_id,
         issued_at_ms, expires_at_ms, committed_at_ms,
         target_admin_action, subject_kind, subject_issuer, subject_id,
         desired_status, expected_revision, resulting_revision,
         org_grant_fact_operation_id
       ) VALUES (
         ?, ?, ?, ?, ?, ?, 'ORG_ADMIN_GRANT_MANAGE', 'ORG_GRANT_REVISION',
         ?, ?, ?, ?, ?, ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER),
         ?,
         CAST(unixepoch('subsec') * 1000 AS INTEGER),
         'AGENT_CREATE', 'ROLE', ?, ?, 'REVOKED', 1, 2, ?
       ) RETURNING committed_at_ms, expires_at_ms`,
    ).get(
      operationId,
      context.orgId,
      context.applicationId,
      context.installationId,
      context.authSessionId,
      context.actorId,
      Uint8Array.of(0x07),
      new Uint8Array(32).fill(0x17),
      assertionId,
      auditEventId,
      traceId,
      context.servicePrincipalId,
      authorityExpiresAtMs,
      context.issuer,
      context.roleSubjectId,
      operationId,
    );
    assert.notEqual(operation, undefined);
    const committedAtMs = operation!.committed_at_ms as bigint;
    const expiresAtMs = operation!.expires_at_ms as bigint;

    database.prepare(
      `INSERT INTO main.platform_actor_assertions(
         assertion_id, org_id, auth_session_id, actor_id, write_operation_id,
         action, authorization_plane, authorizing_action,
         matched_subject_kind, matched_subject_issuer, matched_subject_id,
         authorization_revision, expected_target_revision,
         trace_id, expires_at_ms, created_at_ms
       ) VALUES (
         ?, ?, ?, ?, ?,
         'ORG_ADMIN_GRANT_MANAGE', 'ORG_ADMIN', 'ORG_ADMIN_GRANT_MANAGE',
         'ROLE', ?, ?, 1, 1, ?, ?, ?
       )`,
    ).run(
      assertionId,
      context.orgId,
      context.authSessionId,
      context.actorId,
      operationId,
      context.issuer,
      context.roleSubjectId,
      traceId,
      expiresAtMs,
      committedAtMs,
    );
    database.prepare(
      `INSERT INTO main.platform_actor_audit_events(
         audit_event_id, actor_assertion_id, write_operation_id,
         audit_action, org_id, actor_id, executor_service_principal_id,
         trace_id, created_at_ms, fact_revision,
         policy_action, subject_kind, subject_issuer, subject_id, resulting_status
       ) VALUES (
         ?, ?, ?, 'ORG_ADMIN_GRANT_CHANGED', ?, ?, ?, ?, ?, 2,
         'AGENT_CREATE', 'ROLE', ?, ?, 'REVOKED'
       )`,
    ).run(
      auditEventId,
      assertionId,
      operationId,
      context.orgId,
      context.actorId,
      context.servicePrincipalId,
      traceId,
      committedAtMs,
      context.issuer,
      context.roleSubjectId,
    );
    database.prepare(
      `UPDATE main.platform_org_admin_action_grants
          SET current_revision = 2
        WHERE org_id COLLATE BINARY = ? COLLATE BINARY
          AND action COLLATE BINARY IS 'AGENT_CREATE' COLLATE BINARY
          AND subject_kind COLLATE BINARY IS 'ROLE' COLLATE BINARY
          AND subject_issuer COLLATE BINARY = ? COLLATE BINARY
          AND subject_id COLLATE BINARY = ? COLLATE BINARY`,
    ).run(context.orgId, context.issuer, context.roleSubjectId);
    database.prepare(
      `INSERT INTO main.platform_org_admin_action_grant_revisions(
         org_id, action, subject_kind, subject_issuer, subject_id,
         revision, status, write_operation_id,
         changed_by_actor_id, changed_by_actor_assertion_id,
         changed_by_audit_event_id, seeded_by_service_principal_id,
         change_trace_id, changed_at_ms
       ) VALUES (
         ?, 'AGENT_CREATE', 'ROLE', ?, ?,
         2, 'REVOKED', ?, ?, ?, ?, NULL, ?, ?
       )`,
    ).run(
      context.orgId,
      context.issuer,
      context.roleSubjectId,
      operationId,
      context.actorId,
      assertionId,
      auditEventId,
      traceId,
      committedAtMs,
    );
    database.exec("COMMIT");
  } catch (cause) {
    if (database.isTransaction) database.exec("ROLLBACK");
    throw cause;
  }
}

test("Agent-create commit rechecks a causally revoked AGENT_CREATE authorization", (t) => {
  const harness = createHarness(t);
  seedOrganizationGrant(
    harness.database,
    harness.context,
    "ORG_ADMIN_GRANT_MANAGE",
    "ROLE",
    harness.context.issuer,
    harness.context.roleSubjectId,
    "trc_MMMMMMMMMMMMMMMMMMMMMM",
  );
  const prepared = harness.writer.prepareCreateAgent(
    harness.request,
    harness.service,
    harness.createInput,
  );
  revokeAgentCreateGrant(harness.database, harness.context);
  assertForeignKeysEmpty(harness.database);
  assert.throws(
    () => harness.writer.commitCreateAgent(
      harness.request,
      harness.service,
      harness.createInput,
      prepared.operationHandle,
    ),
    assertWriterError("FORBIDDEN"),
  );
  assert.equal(
    bigintStatement(
      harness.database,
      "SELECT count(*) AS count FROM main.platform_agents",
    ).get()!.count,
    0n,
  );
  assert.equal(
    bigintStatement(
      harness.database,
      `SELECT count(*) AS count
         FROM main.web_registry_write_operations
        WHERE fact_kind COLLATE BINARY IS 'AGENT' COLLATE BINARY`,
    ).get()!.count,
    0n,
  );
  assertForeignKeysEmpty(harness.database);
});

function failureInjectedRole(
  base: RegistryAgentCreateConfiguredWriteRoleV12,
): RegistryAgentCreateConfiguredWriteRoleV12 {
  const role: RegistryAgentCreateConfiguredWriteRoleV12 = {
    beginImmediate: (): void => base.beginImmediate(),
    commit: (): void => base.commit(),
    rollback: (): void => base.rollback(),
    isTransactionOpen: (): boolean => base.isTransactionOpen(),
    selectAgentCreateAdmission: (
      request: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["selectAgentCreateAdmission"]>[0],
      servicePrincipalId: string,
    ) =>
      base.selectAgentCreateAdmission(request, servicePrincipalId),
    selectRegistryRequestKeyVerifier: (
      orgId: string, applicationId: string, installationId: string,
    ) =>
      base.selectRegistryRequestKeyVerifier(orgId, applicationId, installationId),
    insertRegistryRequestKeyProfile: (...args: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["insertRegistryRequestKeyProfile"]>): void =>
      base.insertRegistryRequestKeyProfile(...args),
    selectAgentCreateIdOccupancy: (ids) => base.selectAgentCreateIdOccupancy(ids),
    selectAgentCreateGraph: (operationId) => base.selectAgentCreateGraph(operationId),
    insertAgentCreateOperation: (operation): bigint => base.insertAgentCreateOperation(operation),
    insertAgentCreateAssertion: (fact): void => base.insertAgentCreateAssertion(fact),
    insertAgentCreateAuditEvent: (fact): void => base.insertAgentCreateAuditEvent(fact),
    insertAgent: (): never => {
      throw new Error("injected failure before Agent F insert");
    },
  };
  return Object.freeze(role);
}

test("Agent-create failure after O/A/E rolls back profile and every partial fact", (t) => {
  const harness = createHarness(t);
  const faultyWriter = createRegistryAgentCreateVerticalV12({
    configuredWriteRole: failureInjectedRole(harness.provider.configuredWriteRole),
    openFreshClassifierRole: harness.provider.openFreshClassifierRole,
    openFreshDisclosureRole: harness.provider.openFreshDisclosureRole,
    requestAcceptor: exactRecord<RegistryAuthenticatedRequestAcceptorV12>([
      ["accept", (value: unknown): RegistryAuthenticatedRequestContextV12 => {
        if (value !== harness.request) throw new TypeError("request provenance rejected");
        return harness.request;
      }],
    ]),
    serviceAcceptor: exactRecord<RegistryAuthenticatedServiceAcceptorV12>([
      ["accept", (value: unknown): RegistryAuthenticatedServiceContextV12 => {
        if (value !== harness.service) throw new TypeError("service provenance rejected");
        return harness.service;
      }],
    ]),
    registryRequestRoot: ROOT,
  });
  const prepared = faultyWriter.prepareCreateAgent(
    harness.request,
    harness.service,
    harness.createInput,
  );
  assert.throws(
    () => faultyWriter.commitCreateAgent(
      harness.request,
      harness.service,
      harness.createInput,
      prepared.operationHandle,
    ),
    /injected failure before Agent F insert/,
  );
  assert.equal(harness.database.isTransaction, false);
  assert.deepEqual(graphCounts(harness.database), {
    profiles: 0n,
    operations: 0n,
    assertions: 0n,
    audit_events: 0n,
    agents: 0n,
  });
  assertForeignKeysEmpty(harness.database);
});

test("Agent-create treats non-operation partial id occupancy as corruption", (t) => {
  const harness = createHarness(t);
  const base = harness.provider.configuredWriteRole;
  const partialRole: RegistryAgentCreateConfiguredWriteRoleV12 = Object.freeze({
    beginImmediate: (): void => base.beginImmediate(),
    commit: (): void => base.commit(),
    rollback: (): void => base.rollback(),
    isTransactionOpen: (): boolean => base.isTransactionOpen(),
    selectAgentCreateAdmission: (
      request: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["selectAgentCreateAdmission"]>[0],
      servicePrincipalId: string,
    ) =>
      base.selectAgentCreateAdmission(request, servicePrincipalId),
    selectRegistryRequestKeyVerifier: (
      orgId: string,
      applicationId: string,
      installationId: string,
    ) =>
      base.selectRegistryRequestKeyVerifier(orgId, applicationId, installationId),
    insertRegistryRequestKeyProfile: (...args: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["insertRegistryRequestKeyProfile"]>): void =>
      base.insertRegistryRequestKeyProfile(...args),
    selectAgentCreateIdOccupancy: () => Object.freeze({
      operationIdCount: 0n,
      agentIdCount: 0n,
      assertionIdCount: 1n,
      auditEventIdCount: 0n,
      traceIdCount: 0n,
    }),
    selectAgentCreateGraph: () => null,
    insertAgentCreateOperation: (
      operation: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["insertAgentCreateOperation"]>[0],
    ): bigint => base.insertAgentCreateOperation(operation),
    insertAgentCreateAssertion: (
      fact: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["insertAgentCreateAssertion"]>[0],
    ): void => base.insertAgentCreateAssertion(fact),
    insertAgentCreateAuditEvent: (
      fact: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["insertAgentCreateAuditEvent"]>[0],
    ): void => base.insertAgentCreateAuditEvent(fact),
    insertAgent: (
      fact: Parameters<RegistryAgentCreateConfiguredWriteRoleV12["insertAgent"]>[0],
    ): void => base.insertAgent(fact),
  });
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", (value: unknown): RegistryAuthenticatedRequestContextV12 => {
      if (value !== harness.request) throw new TypeError("request provenance rejected");
      return harness.request;
    },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", (value: unknown): RegistryAuthenticatedServiceContextV12 => {
      if (value !== harness.service) throw new TypeError("service provenance rejected");
      return harness.service;
    },
  ]]);
  const writer = createRegistryAgentCreateVerticalV12({
    configuredWriteRole: partialRole,
    openFreshClassifierRole: harness.provider.openFreshClassifierRole,
    openFreshDisclosureRole: harness.provider.openFreshDisclosureRole,
    requestAcceptor,
    serviceAcceptor,
    registryRequestRoot: ROOT,
  });
  const prepared = writer.prepareCreateAgent(harness.request, harness.service, harness.createInput);
  assert.throws(
    () => writer.commitCreateAgent(
      harness.request, harness.service, harness.createInput, prepared.operationHandle,
    ),
    assertWriterError("CORRUPT_STORED_STATE"),
  );
  assert.deepEqual(graphCounts(harness.database), {
    profiles: 0n, operations: 0n, assertions: 0n, audit_events: 0n, agents: 0n,
  });
});

test("Agent-create fresh openers are fixed, once-per-open, fresh, and same-database", (t) => {
  const harness = createHarness(t);
  let classifierCalls = 0;
  let disclosureCalls = 0;
  const provider = createRegistryAgentCreateSqliteProviderV12(exactRecord([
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
  const wrongArmProvider = createRegistryAgentCreateSqliteProviderV12(exactRecord([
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
  const reuseProvider = createRegistryAgentCreateSqliteProviderV12(exactRecord([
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

  const foreignDirectory = mkdtempSync(join(tmpdir(), "registry-agent-create-foreign-"));
  const foreignPath = join(foreignDirectory, "foreign.sqlite");
  const foreignWriter = new DatabaseSync(foreignPath);
  foreignWriter.close();
  let foreignConnection: DatabaseSync | undefined;
  const foreignProvider = createRegistryAgentCreateSqliteProviderV12(exactRecord([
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
  rmSync(foreignDirectory, { recursive: true, force: true });
});
