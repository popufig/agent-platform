import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import BetterSqlite3 from "better-sqlite3";

import {
  createRegistryAdminPolicyConfiguredRolesV12,
  createRegistryAdminPolicyV12Assembly,
} from "./registry-admin-policy-v12-production-assembly.ts";
import { createRegistryAdminPolicyV12MainlineTestDatabase } from "./registry-admin-policy-v12-mainline-test-support.ts";
import {
  createRegistryAdminPolicyAuthorityWiringV12,
  type RegistryAuthenticatedRequestAcceptorV12,
  type RegistryAuthenticatedRequestContextV12,
  type RegistryAuthenticatedServiceAcceptorV12,
  type RegistryAuthenticatedServiceContextV12,
  type RegistryCreateAgentInputV12,
  type RegistryLivePageInputV12,
  type RegistrySetOrgAdminActionGrantInputV12,
  type RegistrySessionGenesisPortV12,
  type RegistrySessionGenesisRequestIssuerV12,
} from "./registry-admin-policy-v12.ts";

const ROOT = new Uint8Array(32).fill(0x6d);

function exactRecord<Result extends object>(
  entries: readonly (readonly [PropertyKey, unknown])[],
): Result {
  const result = Object.create(null) as Result;
  for (const entry of entries) {
    Object.defineProperty(result, entry[0], { value: entry[1], enumerable: true });
  }
  return Object.freeze(result);
}

function openFresh(path: string): DatabaseSync {
  return new DatabaseSync(path, {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
    enableForeignKeyConstraints: true,
    readOnly: true,
    readBigInts: true,
  });
}

function openFreshReopen(path: string): BetterSqlite3.Database {
  const database = new BetterSqlite3(path, {
    fileMustExist: true, readonly: true, timeout: 5_000,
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

function bindRolesForActivation(
  roles: ReturnType<typeof createRegistryAdminPolicyConfiguredRolesV12>,
  assemblyFactory: typeof createRegistryAdminPolicyV12Assembly =
    createRegistryAdminPolicyV12Assembly,
): void {
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const assembly = assemblyFactory(exactRecord([
    ["configuredWriteRole", roles.configuredWriteRole],
    ["openFreshClassifierRole", roles.openFreshClassifierRole],
    ["openFreshLiveReaderRole", roles.openFreshLiveReaderRole],
    ["openFreshReopenRole", roles.openFreshReopenRole],
    ["requestAcceptor", requestAcceptor], ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", ROOT],
  ]));
  assembly.completeRLocal(exactRecord([[
    "sessionGenesisPort",
    exactRecord<RegistrySessionGenesisPortV12>([[
      "createSessionGenesis", async function createSessionGenesis(): Promise<never> {
        throw new Error("not invoked by activation");
      },
    ]]),
  ]]));
}

test("configured roles are dormant, exact, one-shot bound, and activated once", () => {
  const directory = mkdtempSync(join(tmpdir(), "registry-production-assembly-"));
  const path = join(directory, "registry.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(path);
  let writerOpens = 0;
  let classifierOpens = 0;
  let liveOpens = 0;
  let reopenOpens = 0;
  const roles = createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => { writerOpens += 1; return fixture.database; }],
    ["openFreshClassifierConnection", () => { classifierOpens += 1; return openFresh(path); }],
    ["openFreshLiveReaderConnection", () => { liveOpens += 1; return openFresh(path); }],
    ["openFreshReopenConnection", () => {
      reopenOpens += 1;
      return openFreshReopen(path);
    }],
  ]));
  assert.deepEqual(
    [writerOpens, classifierOpens, liveOpens, reopenOpens],
    [0, 0, 0, 0],
  );
  assert.equal(Object.getPrototypeOf(roles), null);
  assert.deepEqual(Reflect.ownKeys(roles), [
    "configuredWriteRole", "openFreshClassifierRole", "openFreshLiveReaderRole",
    "openFreshReopenRole", "lifetime",
  ]);
  assert.ok(Object.isFrozen(roles));

  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const genesisIssuer = exactRecord<RegistrySessionGenesisRequestIssuerV12>([[
    "issue", function issue(value: unknown) { return value; },
  ]]);
  const genesisPort = exactRecord<RegistrySessionGenesisPortV12>([[
    "createSessionGenesis", async function createSessionGenesis(): Promise<never> {
      throw new Error("not invoked by activation");
    },
  ]]);
  const authorityWiring = createRegistryAdminPolicyAuthorityWiringV12(ROOT);
  const writer = roles.configuredWriteRole.bindRLocal(exactRecord([
    ["requestAcceptor", requestAcceptor], ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", ROOT], ["authorityWiring", authorityWiring],
    ["sessionGenesisRequestIssuer", genesisIssuer], ["sessionGenesisPort", genesisPort],
  ]));
  const reader = roles.openFreshLiveReaderRole.bindLiveReader(exactRecord([
    ["requestAcceptor", requestAcceptor], ["registryRequestRoot", ROOT],
  ]));
  const reopen = roles.openFreshReopenRole.bindReopen(exactRecord([
    ["registryRequestRoot", ROOT],
  ]));
  roles.openFreshReopenRole.bindStoredActorFactIntegrity(exactRecord([
    ["registryRequestRoot", ROOT],
  ]));
  reopen.assertAllRegistryAdminPolicyFactsExact();
  assert.equal(reopenOpens, 1);
  assert.equal(Object.getPrototypeOf(writer), null);
  assert.deepEqual(Reflect.ownKeys(writer), [
    "prepareCreateAgent", "commitCreateAgent",
    "prepareSetOrgAdminActionGrant", "commitSetOrgAdminActionGrant",
    "prepareSetAgentAdminActionGrant", "commitSetAgentAdminActionGrant",
    "prepareCreateWebConversation", "commitCreateWebConversation",
    "prepareSetWebConversationStatus", "commitSetWebConversationStatus",
    "prepareSetConversationAgentMembership", "commitSetConversationAgentMembership",
    "prepareSetInteractionActionGrant", "commitSetInteractionActionGrant",
    "prepareCreateSession", "commitCreateSession",
  ]);
  assert.throws(
    () => Reflect.apply(writer.prepareCreateAgent, Object.create(null), []),
    TypeError,
  );
  assert.throws(
    () => Reflect.apply(writer.prepareCreateAgent, writer, []),
    /not active/,
  );
  assert.equal(Object.getPrototypeOf(reader), null);
  assert.equal(Object.getPrototypeOf(reopen), null);
  assert.throws(
    () => roles.configuredWriteRole.bindRLocal(Object.create(null)),
    /exactly once/,
  );
  assert.throws(
    () => Reflect.apply(roles.lifetime.activateConfiguredWriter, Object.create(null), []),
    TypeError,
  );
  roles.lifetime.activateConfiguredWriter();
  assert.deepEqual(
    [writerOpens, classifierOpens, liveOpens, reopenOpens],
    [1, 0, 0, 1],
  );
  assert.throws(() => roles.lifetime.activateConfiguredWriter(), /not completely bound/);
  roles.lifetime.close();
  assert.equal(fixture.database.isOpen, false);
  roles.lifetime.close();
  rmSync(directory, { recursive: true, force: true });
});

test("configured-role factory rejects accessors and activation failure is terminal", () => {
  let opens = 0;
  const accessorInput = Object.create(null) as Record<string, unknown>;
  Object.defineProperty(accessorInput, "openConfiguredWriterConnection", {
    enumerable: true,
    get(): unknown { throw new Error("getter must not run"); },
  });
  for (const key of [
    "openFreshClassifierConnection", "openFreshLiveReaderConnection", "openFreshReopenConnection",
  ]) Object.defineProperty(accessorInput, key, { enumerable: true, value: () => undefined });
  assert.throws(
    () => createRegistryAdminPolicyConfiguredRolesV12(accessorInput as never),
    /own data property/,
  );
  assert.equal(opens, 0);

  const roles = createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => { opens += 1; throw new Error("open failed"); }],
    ["openFreshClassifierConnection", () => undefined],
    ["openFreshLiveReaderConnection", () => undefined],
    ["openFreshReopenConnection", () => undefined],
  ]));
  const acceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const service = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  roles.configuredWriteRole.bindRLocal(exactRecord([
    ["requestAcceptor", acceptor], ["serviceAcceptor", service], ["registryRequestRoot", ROOT],
    ["authorityWiring", createRegistryAdminPolicyAuthorityWiringV12(ROOT)],
    ["sessionGenesisRequestIssuer", exactRecord([["issue", () => undefined]])],
    ["sessionGenesisPort", exactRecord([["createSessionGenesis", async () => { throw new Error(); }]])],
  ]));
  roles.openFreshLiveReaderRole.bindLiveReader(exactRecord([
    ["requestAcceptor", acceptor], ["registryRequestRoot", ROOT],
  ]));
  roles.openFreshReopenRole.bindReopen(exactRecord([["registryRequestRoot", ROOT]]));
  roles.openFreshReopenRole.bindStoredActorFactIntegrity(exactRecord([
    ["registryRequestRoot", ROOT],
  ]));
  let activationFailure: unknown;
  try { roles.lifetime.activateConfiguredWriter(); }
  catch (error) { activationFailure = error; }
  assert.match(String(activationFailure), /open failed/);
  assert.equal(opens, 1);
  assert.throws(
    () => roles.lifetime.activateConfiguredWriter(),
    (error: unknown) => error === activationFailure,
  );
  roles.lifetime.close();
});

test("configured writer adoption rejects reentrancy, reuse, and indirect targets", (t) => {
  const directories: string[] = [];
  const databases: DatabaseSync[] = [];
  const makeFixture = (label: string) => {
    const directory = mkdtempSync(join(tmpdir(), `registry-production-${label}-`));
    directories.push(directory);
    const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(
      join(directory, "registry.sqlite"),
    );
    databases.push(fixture.database);
    return fixture;
  };
  t.after(() => {
    for (const database of databases) {
      if (database.isOpen) database.close();
    }
    for (const directory of directories) rmSync(directory, { recursive: true, force: true });
  });

  const outerFixture = makeFixture("reentrant-outer");
  const nestedFixture = makeFixture("reentrant-nested");
  let nestedOpens = 0;
  const nestedRoles = createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => {
      nestedOpens += 1;
      return nestedFixture.database;
    }],
    ["openFreshClassifierConnection", () => openFresh(nestedFixture.databasePath)],
    ["openFreshLiveReaderConnection", () => openFresh(nestedFixture.databasePath)],
    ["openFreshReopenConnection", () => openFreshReopen(nestedFixture.databasePath)],
  ]));
  let nestedFailure: unknown;
  const outerRoles = createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => {
      try { nestedRoles.lifetime.activateConfiguredWriter(); }
      catch (error) { nestedFailure = error; }
      return outerFixture.database;
    }],
    ["openFreshClassifierConnection", () => openFresh(outerFixture.databasePath)],
    ["openFreshLiveReaderConnection", () => openFresh(outerFixture.databasePath)],
    ["openFreshReopenConnection", () => openFreshReopen(outerFixture.databasePath)],
  ]));
  bindRolesForActivation(nestedRoles);
  bindRolesForActivation(outerRoles);
  outerRoles.lifetime.activateConfiguredWriter();
  assert.match(String(nestedFailure), /adoption is reentrant/);
  assert.equal(nestedOpens, 0);
  outerRoles.lifetime.close();
  nestedRoles.lifetime.close();

  const reusedFixture = makeFixture("reused");
  const makeReusedRoles = () => createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => reusedFixture.database],
    ["openFreshClassifierConnection", () => openFresh(reusedFixture.databasePath)],
    ["openFreshLiveReaderConnection", () => openFresh(reusedFixture.databasePath)],
    ["openFreshReopenConnection", () => openFreshReopen(reusedFixture.databasePath)],
  ]));
  const firstOwner = makeReusedRoles();
  const secondOwner = makeReusedRoles();
  bindRolesForActivation(firstOwner);
  bindRolesForActivation(secondOwner);
  firstOwner.lifetime.activateConfiguredWriter();
  assert.throws(
    () => secondOwner.lifetime.activateConfiguredWriter(),
    /reused database/,
  );
  assert.equal(reusedFixture.database.isOpen, true);
  secondOwner.lifetime.close();
  firstOwner.lifetime.close();

  const indirectFixture = makeFixture("indirect");
  let prototypeReads = 0;
  const indirect = new Proxy(indirectFixture.database, {
    getPrototypeOf(target) {
      prototypeReads += 1;
      return Reflect.getPrototypeOf(target);
    },
  });
  const makeIndirectRoles = () => createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => indirect],
    ["openFreshClassifierConnection", () => openFresh(indirectFixture.databasePath)],
    ["openFreshLiveReaderConnection", () => openFresh(indirectFixture.databasePath)],
    ["openFreshReopenConnection", () => openFreshReopen(indirectFixture.databasePath)],
  ]));
  const indirectOwner = makeIndirectRoles();
  const repeatedIndirectOwner = makeIndirectRoles();
  bindRolesForActivation(indirectOwner);
  bindRolesForActivation(repeatedIndirectOwner);
  assert.throws(
    () => indirectOwner.lifetime.activateConfiguredWriter(),
    /invalid database/,
  );
  assert.equal(prototypeReads, 0);
  assert.throws(
    () => repeatedIndirectOwner.lifetime.activateConfiguredWriter(),
    /reused database/,
  );
  assert.equal(prototypeReads, 0);
  assert.equal(indirectFixture.database.isOpen, true);
  indirectOwner.lifetime.close();
  repeatedIndirectOwner.lifetime.close();
});

test("activation cleanup failure is aggregated and replayed by lifetime close", async (t) => {
  const closeDescriptor = Object.getOwnPropertyDescriptor(DatabaseSync.prototype, "close");
  assert.notEqual(closeDescriptor, undefined);
  assert.equal(typeof closeDescriptor!.value, "function");
  const nativeClose = closeDescriptor!.value as (this: DatabaseSync) => void;
  const cleanupFailure = new Error("injected configured-writer cleanup failure");
  let cleanupTarget: DatabaseSync | null = null;
  Object.defineProperty(DatabaseSync.prototype, "close", {
    ...closeDescriptor,
    value: function close(this: DatabaseSync): void {
      if (this === cleanupTarget) throw cleanupFailure;
      Reflect.apply(nativeClose, this, []);
    },
  });
  let isolated: typeof import("./registry-admin-policy-v12-production-assembly.ts");
  try {
    const url = new URL(
      `./registry-admin-policy-v12-production-assembly.ts?cleanup-replay=${Date.now()}`,
      import.meta.url,
    );
    isolated = await import(url.href) as typeof import(
      "./registry-admin-policy-v12-production-assembly.ts"
    );
  } finally {
    Object.defineProperty(DatabaseSync.prototype, "close", closeDescriptor!);
  }

  const directory = mkdtempSync(join(tmpdir(), "registry-production-cleanup-"));
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(
    join(directory, "registry.sqlite"),
  );
  t.after(() => {
    cleanupTarget = null;
    if (fixture.database.isOpen) fixture.database.close();
    rmSync(directory, { recursive: true, force: true });
  });
  fixture.database.exec("PRAGMA query_only = ON");
  cleanupTarget = fixture.database;
  const roles = isolated.createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => fixture.database],
    ["openFreshClassifierConnection", () => openFresh(fixture.databasePath)],
    ["openFreshLiveReaderConnection", () => openFresh(fixture.databasePath)],
    ["openFreshReopenConnection", () => openFreshReopen(fixture.databasePath)],
  ]));
  bindRolesForActivation(roles, isolated.createRegistryAdminPolicyV12Assembly);
  let activationFailure: unknown;
  try { roles.lifetime.activateConfiguredWriter(); }
  catch (error) { activationFailure = error; }
  assert.ok(activationFailure instanceof AggregateError);
  assert.equal(activationFailure.errors.length, 2);
  assert.match(String(activationFailure.errors[0]), /query_only/);
  assert.equal(activationFailure.errors[1], cleanupFailure);
  assert.throws(
    () => roles.lifetime.close(),
    (error: unknown) => error === cleanupFailure,
  );
  assert.throws(
    () => roles.lifetime.close(),
    (error: unknown) => error === cleanupFailure,
  );
});

test("production assembly exposes only fixed cross-owner roles and completes R-local once", () => {
  const directory = mkdtempSync(join(tmpdir(), "registry-production-composition-"));
  const path = join(directory, "registry.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(path);
  let writerOpens = 0;
  const roles = createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => { writerOpens += 1; return fixture.database; }],
    ["openFreshClassifierConnection", () => openFresh(path)],
    ["openFreshLiveReaderConnection", () => openFresh(path)],
    ["openFreshReopenConnection", () => openFreshReopen(path)],
  ]));
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const assembly = createRegistryAdminPolicyV12Assembly(exactRecord([
    ["configuredWriteRole", roles.configuredWriteRole],
    ["openFreshClassifierRole", roles.openFreshClassifierRole],
    ["openFreshLiveReaderRole", roles.openFreshLiveReaderRole],
    ["openFreshReopenRole", roles.openFreshReopenRole],
    ["requestAcceptor", requestAcceptor], ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", ROOT],
  ]));
  assert.equal(writerOpens, 0);
  assert.equal(Object.getPrototypeOf(assembly), null);
  assert.deepEqual(Reflect.ownKeys(assembly), [
    "publishAgentConfigurationIssuer", "publishToolManifestIssuer",
    "publishSkillVersionIssuer", "writeHandleAcceptor", "actorFactIntegrity",
    "storedActorFactIntegrity", "sessionGenesisRequestAcceptor", "completeRLocal",
  ]);
  assert.equal("createConversationIssuer" in assembly, false);
  assert.throws(
    () => Reflect.apply(assembly.sessionGenesisRequestAcceptor.accept, Object.create(null), [{}]),
    TypeError,
  );
  const port = exactRecord<RegistrySessionGenesisPortV12>([[
    "createSessionGenesis", async function createSessionGenesis(): Promise<never> {
      throw new Error("not invoked by assembly completion");
    },
  ]]);
  assert.throws(
    () => Reflect.apply(assembly.completeRLocal, Object.create(null), [{ sessionGenesisPort: port }]),
    TypeError,
  );
  const local = assembly.completeRLocal(exactRecord([["sessionGenesisPort", port]]));
  assert.equal(Object.getPrototypeOf(local), null);
  assert.deepEqual(Reflect.ownKeys(local), ["writer", "reader", "reopen"]);
  local.reopen.assertAllRegistryAdminPolicyFactsExact();
  assert.throws(
    () => assembly.completeRLocal(exactRecord([["sessionGenesisPort", port]])),
    /exactly once/,
  );
  roles.lifetime.activateConfiguredWriter();
  assert.equal(writerOpens, 1);
  roles.lifetime.close();
  roles.lifetime.close();
  rmSync(directory, { recursive: true, force: true });
});

test("real 142 graph runs tag02 to tag01 to live read and dormant/active reopen", () => {
  const directory = mkdtempSync(join(tmpdir(), "registry-production-mainline-"));
  const path = join(directory, "registry.sqlite");
  const fixture = createRegistryAdminPolicyV12MainlineTestDatabase(path);
  const expiryStatement = fixture.database.prepare(
    "SELECT expires_at_ms FROM main.web_auth_sessions WHERE auth_session_id = ?",
  );
  expiryStatement.setReadBigInts(true);
  const expiry = expiryStatement.get(fixture.context.authSessionId)?.expires_at_ms;
  assert.equal(typeof expiry, "bigint");
  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", fixture.context.orgId], ["applicationId", fixture.context.applicationId],
    ["installationId", fixture.context.installationId],
    ["authSessionId", fixture.context.authSessionId], ["actorId", fixture.context.actorId],
    ["providerIssuer", fixture.context.issuer], ["expiresAtMs", expiry],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", fixture.context.servicePrincipalId],
  ]);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", function accept(value: unknown) {
      if (value !== request) throw new Error("foreign request");
      return request;
    },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", function accept(value: unknown) {
      if (value !== service) throw new Error("foreign service");
      return service;
    },
  ]]);
  fixture.database.exec("BEGIN IMMEDIATE");
  try {
    fixture.database.prepare(`INSERT INTO main.platform_org_admin_action_grants(
      org_id, action, subject_kind, subject_issuer, subject_id, current_revision
    ) VALUES (?, 'ORG_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1)`).run(
      fixture.context.orgId, fixture.context.issuer, fixture.context.roleSubjectId,
    );
    fixture.database.prepare(`INSERT INTO main.platform_org_admin_action_grant_revisions(
      org_id, action, subject_kind, subject_issuer, subject_id, revision, status,
      write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
      changed_by_audit_event_id, seeded_by_service_principal_id, change_trace_id, changed_at_ms
    ) VALUES (?, 'ORG_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1, 'ACTIVE',
      NULL, NULL, NULL, NULL, ?, 'trc_ZZZZZZZZZZZZZZZZZZZZZZ',
      CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(
      fixture.context.orgId, fixture.context.issuer, fixture.context.roleSubjectId,
      fixture.context.servicePrincipalId,
    );
    fixture.database.exec("COMMIT");
  } catch (error) {
    if (fixture.database.isTransaction) fixture.database.exec("ROLLBACK");
    throw error;
  }

  const roles = createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => fixture.database],
    ["openFreshClassifierConnection", () => openFresh(path)],
    ["openFreshLiveReaderConnection", () => openFresh(path)],
    ["openFreshReopenConnection", () => openFreshReopen(path)],
  ]));
  const callerRoot = new Uint8Array(ROOT);
  const assembly = createRegistryAdminPolicyV12Assembly(exactRecord([
    ["configuredWriteRole", roles.configuredWriteRole],
    ["openFreshClassifierRole", roles.openFreshClassifierRole],
    ["openFreshLiveReaderRole", roles.openFreshLiveReaderRole],
    ["openFreshReopenRole", roles.openFreshReopenRole],
    ["requestAcceptor", requestAcceptor], ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", callerRoot],
  ]));
  callerRoot.fill(0xff);
  const local = assembly.completeRLocal(exactRecord([[
    "sessionGenesisPort",
    exactRecord<RegistrySessionGenesisPortV12>([[
      "createSessionGenesis", async function createSessionGenesis(): Promise<never> {
        throw new Error("Session is outside this chain");
      },
    ]]),
  ]]));
  local.reopen.assertAllRegistryAdminPolicyFactsExact();
  roles.lifetime.activateConfiguredWriter();

  const listGrant = exactRecord<RegistrySetOrgAdminActionGrantInputV12>([
    ["targetAction", "ADMIN_AGENT_LIST"], ["subjectKind", "ROLE"],
    ["subjectIssuer", fixture.context.issuer], ["subjectId", fixture.context.roleSubjectId],
    ["desiredStatus", "ACTIVE"], ["expectedRevision", null],
  ]);
  const grantPrepared = local.writer.prepareSetOrgAdminActionGrant(request, service, listGrant);
  const grantResult = local.writer.commitSetOrgAdminActionGrant(
    request, service, listGrant, grantPrepared.operationHandle,
  );
  assert.equal(grantResult.kind, "CHANGED");
  const createInput = exactRecord<RegistryCreateAgentInputV12>([["displayName", "Assembly Agent"]]);
  const createPrepared = local.writer.prepareCreateAgent(request, service, createInput);
  const created = local.writer.commitCreateAgent(
    request, service, createInput, createPrepared.operationHandle,
  );
  assert.equal(created.kind, "CREATED");
  const page = local.reader.listAdminAgentsPage(
    request,
    exactRecord<RegistryLivePageInputV12>([["pageSize", null], ["cursor", null]]),
  );
  assert.deepEqual(page.items.map((item) => item.agentId), [created.agentId]);
  local.reopen.assertAllRegistryAdminPolicyFactsExact();
  assert.deepEqual(
    fixture.database.prepare("PRAGMA main.foreign_key_check").all(),
    [],
  );
  roles.lifetime.close();
  rmSync(directory, { recursive: true, force: true });
});

test("assembly rejects mixed providers, proxy carriers, and non-exact roots before open", () => {
  let opens = 0;
  const makeRoles = () => createRegistryAdminPolicyConfiguredRolesV12(exactRecord([
    ["openConfiguredWriterConnection", () => { opens += 1; throw new Error("must not open"); }],
    ["openFreshClassifierConnection", () => { opens += 1; throw new Error("must not open"); }],
    ["openFreshLiveReaderConnection", () => { opens += 1; throw new Error("must not open"); }],
    ["openFreshReopenConnection", () => { opens += 1; throw new Error("must not open"); }],
  ]));
  const first = makeRoles();
  const second = makeRoles();
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept", function accept(value: unknown) { return value as never; },
  ]]);
  const input = (root: Uint8Array) => exactRecord([
    ["configuredWriteRole", first.configuredWriteRole],
    ["openFreshClassifierRole", second.openFreshClassifierRole],
    ["openFreshLiveReaderRole", first.openFreshLiveReaderRole],
    ["openFreshReopenRole", first.openFreshReopenRole],
    ["requestAcceptor", requestAcceptor], ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", root],
  ]);
  assert.throws(
    () => createRegistryAdminPolicyV12Assembly(input(ROOT) as never),
    /one configured-role provider/,
  );
  const allFirst = (root: Uint8Array) => exactRecord([
    ["configuredWriteRole", first.configuredWriteRole],
    ["openFreshClassifierRole", first.openFreshClassifierRole],
    ["openFreshLiveReaderRole", first.openFreshLiveReaderRole],
    ["openFreshReopenRole", first.openFreshReopenRole],
    ["requestAcceptor", requestAcceptor], ["serviceAcceptor", serviceAcceptor],
    ["registryRequestRoot", root],
  ]);
  assert.throws(
    () => createRegistryAdminPolicyV12Assembly(allFirst(Buffer.alloc(32)) as never),
    /exact private 32-byte/,
  );
  class DerivedRoot extends Uint8Array {}
  assert.throws(
    () => createRegistryAdminPolicyV12Assembly(allFirst(new DerivedRoot(32)) as never),
    /exact private 32-byte/,
  );
  assert.throws(
    () => createRegistryAdminPolicyV12Assembly(new Proxy(allFirst(ROOT), {}) as never),
    /non-proxy/,
  );
  assert.equal(opens, 0);
  first.lifetime.close();
  second.lifetime.close();
});
