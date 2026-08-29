import assert from "node:assert/strict";
import { createHmac, hkdfSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { constants, DatabaseSync } from "node:sqlite";
import test from "node:test";

import {
  createRegistryAgentCreateVerticalV12,
  RegistryWriterErrorV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryAgentCreateWriterV12,
  type RegistryCreateAgentInputV12,
  type RegistryLivePageInputV12,
} from "./registry-admin-policy-v12.ts";
import {
  createRegistryAgentCreateSqliteProviderV12,
} from "./registry-admin-policy-v12-agent-create-sqlite.ts";
import {
  createRegistryAdminPolicyV12LiveReaderSqlite,
  type RegistryAdminPolicyV12LiveReaderSqliteFactoryInput,
} from "./registry-admin-policy-v12-live-reader-sqlite.ts";
import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestDatabase,
} from "./registry-admin-policy-v12-mainline-test-support.ts";

const REQUEST_ROOT = new Uint8Array(32).fill(0x51);

function exactRecord<T>(entries: readonly (readonly [string, unknown])[]): T {
  const value = Object.create(null) as Record<string, unknown>;
  for (const [key, entry] of entries) {
    Object.defineProperty(value, key, {
      value: entry,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return Object.freeze(value) as T;
}

function expectCode(code: string): (cause: unknown) => boolean {
  return (cause: unknown): boolean =>
    cause instanceof RegistryWriterErrorV12 && cause.code === code;
}

function openFreshLiveReaderConnection(databasePath: string): DatabaseSync {
  return new DatabaseSync(databasePath, {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
    readOnly: true,
    readBigInts: true,
    timeout: 5_000,
  });
}

interface ReaderFixture {
  readonly directory: string;
  readonly mainline: RegistryAdminPolicyV12MainlineTestDatabase;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  close(): void;
}

function createFixture(): ReaderFixture {
  const directory = mkdtempSync(join(tmpdir(), "registry-v12-live-reader-"));
  const databasePath = join(directory, "authority.sqlite");
  const mainline = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  const expiryStatement = mainline.database.prepare(
    `SELECT expires_at_ms
       FROM main.web_auth_sessions
      WHERE auth_session_id = ?`,
  );
  expiryStatement.setReadBigInts(true);
  const expiry = expiryStatement.get(mainline.context.authSessionId)?.expires_at_ms;
  assert.equal(typeof expiry, "bigint");
  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", mainline.context.orgId],
    ["applicationId", mainline.context.applicationId],
    ["installationId", mainline.context.installationId],
    ["authSessionId", mainline.context.authSessionId],
    ["actorId", mainline.context.actorId],
    ["providerIssuer", mainline.context.issuer],
    ["expiresAtMs", expiry],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", mainline.context.servicePrincipalId],
  ]);
  const requestAcceptor = Object.freeze({
    accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
      if (value !== request) throw new Error("foreign request context");
      return request;
    },
  });
  const serviceAcceptor = Object.freeze({
    accept(value: unknown): RegistryAuthenticatedServiceContextV12 {
      if (value !== service) throw new Error("foreign service context");
      return service;
    },
  });
  return Object.freeze({
    directory,
    mainline,
    request,
    service,
    requestAcceptor,
    serviceAcceptor,
    close(): void {
      try {
        if (mainline.database.isOpen) mainline.database.close();
      } finally {
        rmSync(directory, { recursive: true, force: true });
      }
    },
  });
}

function seedAdminReadGrants(fixture: ReaderFixture): void {
  const insertSelector = fixture.mainline.database.prepare(
    `INSERT INTO main.platform_org_admin_action_grants(
       org_id, action, subject_kind, subject_issuer, subject_id, current_revision
     ) VALUES (?, ?, 'ROLE', ?, ?, 1)`,
  );
  const insertRevision = fixture.mainline.database.prepare(
    `INSERT INTO main.platform_org_admin_action_grant_revisions(
       org_id, action, subject_kind, subject_issuer, subject_id,
       revision, status, write_operation_id,
       changed_by_actor_id, changed_by_actor_assertion_id,
       changed_by_audit_event_id, seeded_by_service_principal_id,
       change_trace_id, changed_at_ms
     ) VALUES (
       ?, ?, 'ROLE', ?, ?, 1, 'ACTIVE', NULL,
       NULL, NULL, NULL, ?, ?,
       CAST(unixepoch('subsec') * 1000 AS INTEGER)
     )`,
  );
  fixture.mainline.database.exec("BEGIN IMMEDIATE");
  try {
    for (const [action, traceId] of [
      ["ADMIN_AGENT_LIST", "trc_EEEEEEEEEEEEEEEEEEEEEE"],
      ["ADMIN_AGENT_READ", "trc_FFFFFFFFFFFFFFFFFFFFFF"],
    ] as const) {
      insertSelector.run(
        fixture.mainline.context.orgId,
        action,
        fixture.mainline.context.issuer,
        fixture.mainline.context.roleSubjectId,
      );
      insertRevision.run(
        fixture.mainline.context.orgId,
        action,
        fixture.mainline.context.issuer,
        fixture.mainline.context.roleSubjectId,
        fixture.mainline.context.servicePrincipalId,
        traceId,
      );
    }
    fixture.mainline.database.exec("COMMIT");
  } catch (cause) {
    if (fixture.mainline.database.isTransaction) fixture.mainline.database.exec("ROLLBACK");
    throw cause;
  }
}

function createAgentWriter(fixture: ReaderFixture): RegistryAgentCreateWriterV12 {
  const provider = createRegistryAgentCreateSqliteProviderV12({
    configuredWriteDatabase: fixture.mainline.database,
    openFreshClassifierConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
    openFreshDisclosureConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
  });
  return createRegistryAgentCreateVerticalV12({
    ...provider,
    requestAcceptor: fixture.requestAcceptor,
    serviceAcceptor: fixture.serviceAcceptor,
    registryRequestRoot: REQUEST_ROOT,
  });
}

function createAgentsWithWriter(
  fixture: ReaderFixture,
  writer: RegistryAgentCreateWriterV12,
  displayNames: readonly string[],
): readonly string[] {
  return Object.freeze(displayNames.map((displayName) => {
    const input = exactRecord<RegistryCreateAgentInputV12>([["displayName", displayName]]);
    const prepared = writer.prepareCreateAgent(fixture.request, fixture.service, input);
    return writer.commitCreateAgent(
      fixture.request,
      fixture.service,
      input,
      prepared.operationHandle,
    ).agentId;
  }));
}

function createAgents(fixture: ReaderFixture, displayNames: readonly string[]): readonly string[] {
  return createAgentsWithWriter(fixture, createAgentWriter(fixture), displayNames);
}

function pageInput(pageSize: number | null, cursor: string | null): RegistryLivePageInputV12 {
  return exactRecord<RegistryLivePageInputV12>([
    ["pageSize", pageSize],
    ["cursor", cursor],
  ]);
}

test("live reader accepts provenance before selectors and fails unauthorized admin reads closed", () => {
  const fixture = createFixture();
  try {
    const capturedRegistryRoot = new Uint8Array(REQUEST_ROOT);
    const reader = createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
      requestAcceptor: fixture.requestAcceptor,
      registryRequestRoot: capturedRegistryRoot,
    });
    capturedRegistryRoot.fill(0xff);
    assert.throws(
      () => reader.listAdminAgentsPage(fixture.request, pageInput(null, null)),
      expectCode("FORBIDDEN"),
    );

    let selectorRead = false;
    const hostileInput = Object.create(null) as RegistryLivePageInputV12;
    Object.defineProperty(hostileInput, "pageSize", {
      enumerable: true,
      configurable: false,
      get() {
        selectorRead = true;
        return null;
      },
    });
    Object.defineProperty(hostileInput, "cursor", {
      value: null,
      enumerable: true,
      configurable: false,
      writable: false,
    });
    Object.freeze(hostileInput);
    const foreign = exactRecord<RegistryAuthenticatedRequestContextV12>([
      ["orgId", fixture.request.orgId],
      ["applicationId", fixture.request.applicationId],
      ["installationId", fixture.request.installationId],
      ["authSessionId", fixture.request.authSessionId],
      ["actorId", fixture.request.actorId],
      ["providerIssuer", fixture.request.providerIssuer],
      ["expiresAtMs", fixture.request.expiresAtMs],
    ]);
    assert.throws(
      () => reader.listAdminAgentsPage(foreign, hostileInput),
      expectCode("UNAUTHENTICATED"),
    );
    assert.equal(selectorRead, false);
  } finally {
    fixture.close();
  }
});

test("Agent-create commits feed BINARY live pagination and exact frozen admin/bootstrap DTOs", () => {
  const fixture = createFixture();
  try {
    seedAdminReadGrants(fixture);
    const createdAgentIds = createAgents(fixture, ["Agent Z", "Agent A", "Agent M"]);
    const reader = createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
      requestAcceptor: fixture.requestAcceptor,
      registryRequestRoot: REQUEST_ROOT,
    });

    const first = reader.listAdminAgentsPage(fixture.request, pageInput(1, null));
    assert.equal(Object.getPrototypeOf(first), null);
    assert.equal(Object.isFrozen(first), true);
    assert.deepEqual(Object.keys(first), ["items", "nextCursor", "pageSize", "consistency"]);
    assert.equal(Object.isFrozen(first.items), true);
    assert.equal(first.items.length, 1);
    assert.equal(Object.getPrototypeOf(first.items[0]!), null);
    assert.equal(Object.isFrozen(first.items[0]!), true);
    assert.deepEqual(Object.keys(first.items[0]!), [
      "agentId",
      "displayName",
      "status",
      "currentConfigVersion",
      "nextConfigVersion",
      "rowVersion",
    ]);
    assert.equal(first.nextCursor?.startsWith("rcu1_"), true);

    const second = reader.listAdminAgentsPage(
      fixture.request,
      pageInput(null, first.nextCursor),
    );
    const third = reader.listAdminAgentsPage(
      fixture.request,
      pageInput(1, second.nextCursor),
    );
    assert.equal(third.nextCursor, null);
    const pagedIds = [first.items[0]!.agentId, second.items[0]!.agentId, third.items[0]!.agentId];
    assert.deepEqual(pagedIds, [...createdAgentIds].sort((left, right) =>
      Buffer.compare(Buffer.from(left), Buffer.from(right))
    ));

    const bootstrapInput = exactRecord<{
      readonly agentId: string;
      readonly conversationId: null;
    }>([
      ["agentId", first.items[0]!.agentId],
      ["conversationId", null],
    ]);
    const bootstrap = reader.readAdminAgentBootstrap(fixture.request, bootstrapInput);
    assert.equal(Object.getPrototypeOf(bootstrap), null);
    assert.equal(Object.isFrozen(bootstrap), true);
    assert.deepEqual(Object.keys(bootstrap), [
      "agent",
      "currentConfiguration",
      "currentAgentAdminGrants",
      "selectedConversation",
    ]);
    assert.equal(bootstrap.agent.agentId, first.items[0]!.agentId);
    assert.equal(bootstrap.currentConfiguration, null);
    assert.deepEqual(bootstrap.currentAgentAdminGrants, []);
    assert.equal(Object.isFrozen(bootstrap.currentAgentAdminGrants), true);
    assert.equal(bootstrap.selectedConversation, null);
  } finally {
    fixture.close();
  }
});

test("cursor rejects tamper, cross-context reuse, and page-size changes before disclosure", () => {
  const fixture = createFixture();
  try {
    seedAdminReadGrants(fixture);
    createAgents(fixture, ["Agent 1", "Agent 2"]);
    const capturedRegistryRoot = new Uint8Array(REQUEST_ROOT);
    const reader = createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
      requestAcceptor: fixture.requestAcceptor,
      registryRequestRoot: capturedRegistryRoot,
    });
    capturedRegistryRoot.fill(0xff);
    const first = reader.listAdminAgentsPage(fixture.request, pageInput(1, null));
    assert.notEqual(first.nextCursor, null);
    const cursor = first.nextCursor!;
    const dot = cursor.indexOf(".");
    assert.equal(dot, cursor.lastIndexOf("."));
    const claims = new Uint8Array(Buffer.from(cursor.slice(5, dot), "base64url"));
    const suppliedMac = new Uint8Array(Buffer.from(cursor.slice(dot + 1), "base64url"));
    const cursorKey = new Uint8Array(hkdfSync(
      "sha256",
      REQUEST_ROOT,
      Buffer.from("agent-platform/registry-request-key-schedule/v1", "ascii"),
      Buffer.from("agent-platform/registry-live-page-cursor-mac-key/v1", "ascii"),
      32,
    ));
    const frameLength = Buffer.alloc(4);
    frameLength.writeUInt32BE(claims.byteLength);
    const expectedMac = new Uint8Array(createHmac("sha256", cursorKey)
      .update(Buffer.from("agent-platform/registry-live-page-cursor/v1\0", "ascii"))
      .update(frameLength)
      .update(claims)
      .digest());
    assert.deepEqual(suppliedMac, expectedMac);
    let claimOffset = 2;
    const claimView = new DataView(claims.buffer, claims.byteOffset, claims.byteLength);
    for (let field = 0; field < 5; field += 1) {
      const length = claimView.getUint32(claimOffset, false);
      claimOffset += 4 + length;
    }
    const scopeLength = claimView.getUint32(claimOffset, false);
    claimOffset += 4 + scopeLength;
    assert.equal(claimView.getBigUint64(claimOffset, false), 1n);
    const issuedAtMs = claimView.getBigUint64(claims.byteLength - 16, false);
    const expiresAtMs = claimView.getBigUint64(claims.byteLength - 8, false);
    assert.equal(expiresAtMs - issuedAtMs <= 900_000n, true);
    const finalCode = cursor.charCodeAt(cursor.length - 1);
    const tampered = cursor.slice(0, -1) + (finalCode === 65 ? "B" : "A");
    assert.throws(
      () => reader.listAdminAgentsPage(fixture.request, pageInput(null, tampered)),
      expectCode("INVALID_CURSOR"),
    );
    assert.throws(
      () => reader.listAdminAgentsPage(fixture.request, pageInput(2, cursor)),
      expectCode("INVALID_CURSOR"),
    );

    const crossRequest = exactRecord<RegistryAuthenticatedRequestContextV12>([
      ["orgId", "org-cross-context"],
      ["applicationId", fixture.request.applicationId],
      ["installationId", fixture.request.installationId],
      ["authSessionId", fixture.request.authSessionId],
      ["actorId", fixture.request.actorId],
      ["providerIssuer", fixture.request.providerIssuer],
      ["expiresAtMs", fixture.request.expiresAtMs],
    ]);
    const crossReader = createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
      requestAcceptor: Object.freeze({
        accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
          if (value !== crossRequest) throw new Error("foreign request context");
          return crossRequest;
        },
      }),
      registryRequestRoot: REQUEST_ROOT,
    });
    assert.throws(
      () => crossReader.listAdminAgentsPage(crossRequest, pageInput(null, cursor)),
      expectCode("INVALID_CURSOR"),
    );
  } finally {
    fixture.close();
  }
});

test("each call uses fresh BEGIN/ROLLBACK snapshot and installs a zero-DML authorizer", () => {
  const fixture = createFixture();
  const originalExec = DatabaseSync.prototype.exec;
  const originalPrepare = DatabaseSync.prototype.prepare;
  const originalSetAuthorizer = DatabaseSync.prototype.setAuthorizer;
  const execSql: string[] = [];
  let installedAuthorizer: ((actionCode: number) => number) | null = null;
  try {
    seedAdminReadGrants(fixture);
    const agentWriter = createAgentWriter(fixture);
    createAgentsWithWriter(fixture, agentWriter, ["Snapshot Agent"]);
    let snapshotInjectionPending = true;
    let snapshotInjectionExecIndex = -1;
    Object.defineProperty(DatabaseSync.prototype, "exec", {
      configurable: true,
      writable: true,
      value: function exec(this: DatabaseSync, sql: string): void {
        execSql.push(sql);
        return Reflect.apply(originalExec, this, [sql]);
      },
    });
    Object.defineProperty(DatabaseSync.prototype, "setAuthorizer", {
      configurable: true,
      writable: true,
      value: function setAuthorizer(
        this: DatabaseSync,
        callback: Parameters<DatabaseSync["setAuthorizer"]>[0],
      ): void {
        installedAuthorizer = callback === null
          ? null
          : (actionCode: number) => callback(actionCode, null, null, null, null);
        return Reflect.apply(originalSetAuthorizer, this, [callback]);
      },
    });
    Object.defineProperty(DatabaseSync.prototype, "prepare", {
      configurable: true,
      writable: true,
      value: function prepare(this: DatabaseSync, sql: string) {
        if (
          snapshotInjectionPending &&
          sql.startsWith("SELECT\n  CAST(agent.agent_id AS BLOB) AS agent_id_bytes")
        ) {
          snapshotInjectionPending = false;
          snapshotInjectionExecIndex = execSql.length;
          createAgentsWithWriter(fixture, agentWriter, ["Committed After Snapshot"]);
        }
        return Reflect.apply(originalPrepare, this, [sql]);
      },
    });
    const reader = createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
      requestAcceptor: fixture.requestAcceptor,
      registryRequestRoot: REQUEST_ROOT,
    });
    const result = reader.listAdminAgentsPage(fixture.request, pageInput(null, null));
    assert.equal(result.items.length, 1);
    assert.equal(snapshotInjectionPending, false);
    assert.equal(
      fixture.mainline.database.prepare(
        "SELECT COUNT(*) AS count FROM main.platform_agents",
      ).get()?.count,
      2,
    );
    assert.notEqual(snapshotInjectionExecIndex, -1);
    assert.equal(execSql.slice(0, snapshotInjectionExecIndex).includes("BEGIN"), true);
    assert.equal(execSql.slice(snapshotInjectionExecIndex).includes("ROLLBACK"), true);
    assert.equal(typeof installedAuthorizer, "function");
    assert.equal(installedAuthorizer!(constants.SQLITE_SELECT), constants.SQLITE_OK);
    assert.equal(installedAuthorizer!(constants.SQLITE_INSERT), constants.SQLITE_DENY);
    assert.equal(installedAuthorizer!(constants.SQLITE_UPDATE), constants.SQLITE_DENY);
    assert.equal(installedAuthorizer!(constants.SQLITE_DELETE), constants.SQLITE_DENY);
    assert.deepEqual(
      fixture.mainline.database.prepare("PRAGMA foreign_key_check").all().map((row) => ({ ...row })),
      [],
    );
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "exec", {
      configurable: true,
      writable: true,
      value: originalExec,
    });
    Object.defineProperty(DatabaseSync.prototype, "setAuthorizer", {
      configurable: true,
      writable: true,
      value: originalSetAuthorizer,
    });
    Object.defineProperty(DatabaseSync.prototype, "prepare", {
      configurable: true,
      writable: true,
      value: originalPrepare,
    });
    fixture.close();
  }
});

test("reader object is an exact capability and all interaction methods fail closed without A+B", () => {
  const fixture = createFixture();
  try {
    const reader = createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(fixture.mainline.databasePath),
      requestAcceptor: fixture.requestAcceptor,
      registryRequestRoot: REQUEST_ROOT,
    });
    assert.equal(Object.getPrototypeOf(reader), null);
    assert.equal(Object.isFrozen(reader), true);
    assert.deepEqual(Reflect.ownKeys(reader), [
      "listAdminAgentsPage",
      "readAdminAgentBootstrap",
      "listSelectableAgentsPage",
      "listSessionsPage",
      "openSession",
      "authorizeSessionMessage",
    ]);
    for (const key of Reflect.ownKeys(reader)) {
      const descriptor = Object.getOwnPropertyDescriptor(reader, key)!;
      assert.equal(descriptor.enumerable, true);
      assert.equal(descriptor.configurable, false);
      assert.equal(descriptor.writable, false);
    }
    const detached = reader.listAdminAgentsPage;
    assert.throws(() => detached(fixture.request, pageInput(null, null)), TypeError);
    assert.throws(
      () => reader.listSelectableAgentsPage(
        fixture.request,
        exactRecord([
          ["conversationId", "\ud800"],
          ["pageSize", null],
          ["cursor", null],
        ]),
      ),
      expectCode("INVALID_INPUT"),
    );
    assert.throws(
      () => reader.listSelectableAgentsPage(
        fixture.request,
        exactRecord([
          ["conversationId", "cnv_AAAAAAAAAAAAAAAAAAAAAA"],
          ["pageSize", null],
          ["cursor", null],
        ]),
      ),
      expectCode("FORBIDDEN"),
    );
    assert.throws(
      () => reader.listSessionsPage(
        fixture.request,
        exactRecord([
          ["conversationId", "cnv_AAAAAAAAAAAAAAAAAAAAAA"],
          ["agentId", "agt_AAAAAAAAAAAAAAAAAAAAAA"],
          ["pageSize", null],
          ["cursor", null],
        ]),
      ),
      expectCode("FORBIDDEN"),
    );
    assert.throws(
      () => reader.openSession(
        fixture.request,
        exactRecord([
          ["conversationId", "cnv_AAAAAAAAAAAAAAAAAAAAAA"],
          ["agentId", "agt_AAAAAAAAAAAAAAAAAAAAAA"],
          ["sessionId", "ses_AAAAAAAAAAAAAAAAAAAAAA"],
        ]),
      ),
      expectCode("FORBIDDEN"),
    );
    assert.throws(
      () => reader.authorizeSessionMessage(
        fixture.request,
        exactRecord([
          ["conversationId", "cnv_AAAAAAAAAAAAAAAAAAAAAA"],
          ["agentId", "agt_AAAAAAAAAAAAAAAAAAAAAA"],
          ["sessionId", "ses_AAAAAAAAAAAAAAAAAAAAAA"],
        ]),
      ),
      expectCode("FORBIDDEN"),
    );
  } finally {
    fixture.close();
  }
});

test("factory captures exact own data fields without invoking getters and rejects non-exact roots", () => {
  const acceptor = Object.freeze({
    accept(): RegistryAuthenticatedRequestContextV12 {
      throw new Error("unused");
    },
  });
  const databasePath = join(tmpdir(), "registry-v12-not-opened.sqlite");
  assert.throws(
    () => createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(databasePath),
      requestAcceptor: acceptor,
      registryRequestRoot: Buffer.alloc(32),
    }),
    expectCode("INVALID_INPUT"),
  );
  class DerivedRoot extends Uint8Array {}
  assert.throws(
    () => createRegistryAdminPolicyV12LiveReaderSqlite({
      openFreshLiveReaderConnection: () => openFreshLiveReaderConnection(databasePath),
      requestAcceptor: acceptor,
      registryRequestRoot: new DerivedRoot(32),
    }),
    expectCode("INVALID_INPUT"),
  );

  let getterCalls = 0;
  const accessorCarrier = {} as RegistryAdminPolicyV12LiveReaderSqliteFactoryInput;
  Object.defineProperties(accessorCarrier, {
    openFreshLiveReaderConnection: {
      enumerable: true,
      configurable: false,
      get() {
        getterCalls += 1;
        return () => openFreshLiveReaderConnection(databasePath);
      },
    },
    requestAcceptor: {
      enumerable: true,
      configurable: false,
      value: acceptor,
      writable: false,
    },
    registryRequestRoot: {
      enumerable: true,
      configurable: false,
      value: new Uint8Array(32),
      writable: false,
    },
  });
  assert.throws(
    () => createRegistryAdminPolicyV12LiveReaderSqlite(accessorCarrier),
    expectCode("INVALID_INPUT"),
  );
  assert.equal(getterCalls, 0);
});
