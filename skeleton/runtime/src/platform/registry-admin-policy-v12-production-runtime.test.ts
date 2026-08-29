import assert from "node:assert/strict";
import {
  after,
  before,
  test,
} from "node:test";
import {
  chmodSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

import BetterSqlite3 from "better-sqlite3";

import {
  createRegistryAdminPolicyV12MainlineTestDatabase,
  type RegistryAdminPolicyV12MainlineTestContext,
} from "./registry-admin-policy-v12-mainline-test-support.ts";
import type {
  RegistryAuthenticatedRequestAcceptorV12,
  RegistryAuthenticatedRequestContextV12,
  RegistryAuthenticatedServiceAcceptorV12,
  RegistryAuthenticatedServiceContextV12,
  RegistryCreateAgentInputV12,
  RegistryCreateSessionInputV12,
  RegistryLivePageInputV12,
  RegistrySetOrgAdminActionGrantInputV12,
} from "./registry-admin-policy-v12.ts";
import type {
  RegistryAdminPolicyV12ProductionRuntime,
  RegistryAdminPolicyV12ProductionRuntimeActivationInput,
} from "./registry-admin-policy-v12-production-runtime.ts";
import {
  assertExistingSecureControlPlaneDatabasePath,
} from "./sqlite-control-plane.ts";

type RuntimeModule = typeof import("./registry-admin-policy-v12-production-runtime.ts");

const ROOT_NODE_CONFIGURATION_PREFIX =
  "PRAGMA main.foreign_keys = ON;PRAGMA main.recursive_triggers = ON;";
const ACTIVATION_ORDER = ["Registry", "SessionBridge", "Asset", "Configuration"] as const;

interface Observation {
  readonly betterSeen: Set<BetterSqlite3.Database>;
  readonly liveBetter: Set<BetterSqlite3.Database>;
  readonly writerCandidates: DatabaseSync[];
  readonly nodeOpenedWithLiveBetter: boolean[];
  readonly configuredCloseOrder: string[];
  readonly closeFailures: Error[];
  readonly closeFaultLabels: Set<string>;
  readonly closeBeforeNativeFaultLabels: Set<string>;
  readonly nodeCloseBeforeNativeSeen: Set<DatabaseSync>;
  readonly repeatedCloseBeforeNativeFaults: Map<string, number>;
  failActivationAt: number | null;
  failBetterSetup: boolean;
  failBetterClose: boolean;
  failBetterCloseBeforeNative: number;
}

const originalNodeExec = DatabaseSync.prototype.exec;
const originalNodeClose = DatabaseSync.prototype.close;
const originalBetterPragma = BetterSqlite3.prototype.pragma;
const originalBetterClose = BetterSqlite3.prototype.close;
let observation: Observation | null = null;

function currentLabel(current: Observation, database: DatabaseSync): string | null {
  const index = current.writerCandidates.indexOf(database);
  return index < 0 ? null : (ACTIVATION_ORDER[index] ?? `Unexpected-${index}`);
}

Object.defineProperty(DatabaseSync.prototype, "exec", {
  configurable: true,
  writable: true,
  value: function observedExec(this: DatabaseSync, sql: string): void {
    Reflect.apply(originalNodeExec, this, [sql]);
    const current = observation;
    if (
      current !== null && sql.startsWith(ROOT_NODE_CONFIGURATION_PREFIX) &&
      sql.endsWith("PRAGMA main.query_only = OFF;")
    ) {
      current.writerCandidates.push(this);
      current.nodeOpenedWithLiveBetter.push(current.liveBetter.size !== 0);
      if (current.failActivationAt === current.writerCandidates.length) {
        throw new Error(`injected activation failure ${current.failActivationAt}`);
      }
    }
  },
});

Object.defineProperty(DatabaseSync.prototype, "close", {
  configurable: true,
  writable: true,
  value: function observedNodeClose(this: DatabaseSync): void {
    const current = observation;
    const label = current === null ? null : currentLabel(current, this);
    const previousAttempts = current?.nodeCloseBeforeNativeSeen.has(this) === true ? 1 : 0;
    const repeatedBudget = label === null
      ? 0
      : (current?.repeatedCloseBeforeNativeFaults.get(label) ?? 0);
    if (
      current !== null && label !== null &&
      ((current.closeBeforeNativeFaultLabels.has(label) && previousAttempts === 0) ||
        repeatedBudget > 0)
    ) {
      current.nodeCloseBeforeNativeSeen.add(this);
      if (repeatedBudget > 0) {
        current.repeatedCloseBeforeNativeFaults.set(label, repeatedBudget - 1);
      }
      const failure = new Error(`injected ${label} pre-native close failure`);
      current.closeFailures.push(failure);
      throw failure;
    }
    Reflect.apply(originalNodeClose, this, []);
    if (current !== null && label !== null) {
      current.configuredCloseOrder.push(label);
      if (current.closeFaultLabels.has(label)) {
        const failure = new Error(`injected ${label} close failure`);
        current.closeFailures.push(failure);
        throw failure;
      }
    }
  },
});

Object.defineProperty(BetterSqlite3.prototype, "pragma", {
  configurable: true,
  writable: true,
  value: function observedPragma(
    this: BetterSqlite3.Database,
    source: string,
    options?: unknown,
  ): unknown {
    const current = observation;
    if (current !== null && source === "foreign_keys = ON") {
      current.betterSeen.add(this);
      current.liveBetter.add(this);
    }
    const result = options === undefined
      ? Reflect.apply(originalBetterPragma as Function, this, [source])
      : Reflect.apply(originalBetterPragma as Function, this, [source, options]);
    if (current !== null && current.failBetterSetup && source === "query_only = ON") {
      throw new Error("injected Better setup failure");
    }
    return result;
  },
});

Object.defineProperty(BetterSqlite3.prototype, "close", {
  configurable: true,
  writable: true,
  value: function observedBetterClose(this: BetterSqlite3.Database): void {
    const current = observation;
    if (current !== null && current.failBetterCloseBeforeNative > 0) {
      current.failBetterCloseBeforeNative -= 1;
      const failure = new Error("injected Better pre-native close failure");
      current.closeFailures.push(failure);
      throw failure;
    }
    Reflect.apply(originalBetterClose, this, []);
    current?.liveBetter.delete(this);
    if (current?.failBetterClose === true) {
      const failure = new Error("injected Better close failure");
      current.closeFailures.push(failure);
      throw failure;
    }
  },
});

let runtimeModule: RuntimeModule;

before(async () => {
  runtimeModule = await import("./registry-admin-policy-v12-production-runtime.ts");
});

after(() => {
  Object.defineProperty(DatabaseSync.prototype, "exec", {
    configurable: true, writable: true, value: originalNodeExec,
  });
  Object.defineProperty(DatabaseSync.prototype, "close", {
    configurable: true, writable: true, value: originalNodeClose,
  });
  Object.defineProperty(BetterSqlite3.prototype, "pragma", {
    configurable: true, writable: true, value: originalBetterPragma,
  });
  Object.defineProperty(BetterSqlite3.prototype, "close", {
    configurable: true, writable: true, value: originalBetterClose,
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

function newObservation(): Observation {
  return {
    betterSeen: new Set<BetterSqlite3.Database>(),
    liveBetter: new Set<BetterSqlite3.Database>(),
    writerCandidates: [],
    nodeOpenedWithLiveBetter: [],
    configuredCloseOrder: [],
    closeFailures: [],
    closeFaultLabels: new Set<string>(),
    closeBeforeNativeFaultLabels: new Set<string>(),
    nodeCloseBeforeNativeSeen: new Set<DatabaseSync>(),
    repeatedCloseBeforeNativeFaults: new Map<string, number>(),
    failActivationAt: null,
    failBetterSetup: false,
    failBetterClose: false,
    failBetterCloseBeforeNative: 0,
  };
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

interface RuntimeFixture {
  readonly directory: string;
  readonly databasePath: string;
  readonly context: RegistryAdminPolicyV12MainlineTestContext;
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly service: RegistryAuthenticatedServiceContextV12;
  readonly requestAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly registryRequestRoot: Uint8Array;
  input(): RegistryAdminPolicyV12ProductionRuntimeActivationInput;
  remove(): void;
}

function createRuntimeFixture(prefix = "registry-production-runtime-"): RuntimeFixture {
  const directory = mkdtempSync(join(tmpdir(), prefix));
  const databasePath = join(directory, "registry.sqlite");
  const mainline = createRegistryAdminPolicyV12MainlineTestDatabase(databasePath);
  const expiryStatement = mainline.database.prepare(
    "SELECT expires_at_ms FROM main.web_auth_sessions WHERE auth_session_id = ?",
  );
  expiryStatement.setReadBigInts(true);
  const expiresAtMs = expiryStatement.get(mainline.context.authSessionId)?.expires_at_ms;
  assert.equal(typeof expiresAtMs, "bigint");
  const request = exactRecord<RegistryAuthenticatedRequestContextV12>([
    ["orgId", mainline.context.orgId],
    ["applicationId", mainline.context.applicationId],
    ["installationId", mainline.context.installationId],
    ["authSessionId", mainline.context.authSessionId],
    ["actorId", mainline.context.actorId],
    ["providerIssuer", mainline.context.issuer],
    ["expiresAtMs", expiresAtMs],
  ]);
  const service = exactRecord<RegistryAuthenticatedServiceContextV12>([
    ["servicePrincipalId", mainline.context.servicePrincipalId],
  ]);
  const requestAcceptor = exactRecord<RegistryAuthenticatedRequestAcceptorV12>([[
    "accept",
    function accept(value: unknown): RegistryAuthenticatedRequestContextV12 {
      if (value !== request) throw new TypeError("foreign request context");
      return request;
    },
  ]]);
  const serviceAcceptor = exactRecord<RegistryAuthenticatedServiceAcceptorV12>([[
    "accept",
    function accept(value: unknown): RegistryAuthenticatedServiceContextV12 {
      if (value !== service) throw new TypeError("foreign service context");
      return service;
    },
  ]]);
  mainline.database.exec("BEGIN IMMEDIATE");
  try {
    mainline.database.prepare(`INSERT INTO main.platform_org_admin_action_grants(
      org_id, action, subject_kind, subject_issuer, subject_id, current_revision
    ) VALUES (?, 'ORG_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1)`).run(
      mainline.context.orgId,
      mainline.context.issuer,
      mainline.context.roleSubjectId,
    );
    mainline.database.prepare(`INSERT INTO main.platform_org_admin_action_grant_revisions(
      org_id, action, subject_kind, subject_issuer, subject_id, revision, status,
      write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
      changed_by_audit_event_id, seeded_by_service_principal_id, change_trace_id, changed_at_ms
    ) VALUES (?, 'ORG_ADMIN_GRANT_MANAGE', 'ROLE', ?, ?, 1, 'ACTIVE',
      NULL, NULL, NULL, NULL, ?, 'trc_RRRRRRRRRRRRRRRRRRRRRR',
      CAST(unixepoch('subsec') * 1000 AS INTEGER))`).run(
      mainline.context.orgId,
      mainline.context.issuer,
      mainline.context.roleSubjectId,
      mainline.context.servicePrincipalId,
    );
    mainline.database.exec("COMMIT");
  } catch (error) {
    if (mainline.database.isTransaction) mainline.database.exec("ROLLBACK");
    throw error;
  }
  mainline.database.close();
  chmodSync(databasePath, 0o600);
  const registryRequestRoot = new Uint8Array(32).fill(0x71);
  return Object.freeze({
    directory,
    databasePath,
    context: mainline.context,
    request,
    service,
    requestAcceptor,
    serviceAcceptor,
    registryRequestRoot,
    input(): RegistryAdminPolicyV12ProductionRuntimeActivationInput {
      return exactRecord([
        ["databasePath", databasePath],
        ["requestAcceptor", requestAcceptor],
        ["serviceAcceptor", serviceAcceptor],
        ["registryRequestRoot", registryRequestRoot],
      ]);
    },
    remove(): void { rmSync(directory, { recursive: true, force: true }); },
  });
}

function createRuntime(fixture: RuntimeFixture): RegistryAdminPolicyV12ProductionRuntime {
  return runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
    fixture.input(),
    assertExistingSecureControlPlaneDatabasePath(fixture.databasePath),
    () => {},
  );
}

test("production runtime keeps each configured writer opener owner-specific in source", () => {
  const source = readFileSync(
    new URL("./registry-admin-policy-v12-production-runtime.ts", import.meta.url),
    "utf8",
  );

  assert.equal(source.includes("type OwnerName"), false);
  assert.equal(source.includes("ConfiguredWriterSlot"), false);
  assert.equal(source.includes("createConfiguredWriterSlot"), false);
  assert.equal(source.includes("assertConfiguredWriterSet"), false);
  assert.equal(source.includes("registrySlot"), false);
  assert.equal(source.includes("sessionSlot"), false);
  assert.equal(source.includes("assetSlot"), false);
  assert.equal(source.includes("configurationSlot"), false);
  assert.equal(source.includes("wasOpened"), false);
  assert.equal(source.includes(".some((slot)"), false);
  assert.doesNotMatch(
    source,
    /new Set\(\[\s*source\.registryWriterDatabase/,
  );

  assert.match(source, /let registryWriterOpened = false/);
  assert.match(source, /let sessionWriterOpened = false/);
  assert.match(source, /let assetWriterOpened = false/);
  assert.match(source, /let configurationWriterOpened = false/);
  assert.match(source, /const openRegistryConfiguredWriter = \(\): unknown =>/);
  assert.match(source, /const openSessionConfiguredWriter = \(\): unknown =>/);
  assert.match(source, /const openAssetConfiguredWriter = \(\): unknown =>/);
  assert.match(source, /const openConfigurationConfiguredWriter = \(\): unknown =>/);
  assert.match(
    source,
    /source\.registryWriterDatabase === source\.sessionWriterDatabase/,
  );
  assert.match(
    source,
    /source\.registryWriterDatabase === source\.assetWriterDatabase/,
  );
  assert.match(
    source,
    /source\.registryWriterDatabase === source\.configurationWriterDatabase/,
  );
  assert.match(
    source,
    /source\.sessionWriterDatabase === source\.assetWriterDatabase/,
  );
  assert.match(
    source,
    /source\.sessionWriterDatabase === source\.configurationWriterDatabase/,
  );
  assert.match(
    source,
    /source\.assetWriterDatabase === source\.configurationWriterDatabase/,
  );
});

test("production runtime rejects accessor/proxy carriers and insecure paths before opening", () => {
  const admissionFixture = createRuntimeFixture("registry-production-admission-");
  const admittedFingerprint = assertExistingSecureControlPlaneDatabasePath(
    admissionFixture.databasePath,
  );
  try {
  let getterCalls = 0;
  const accessor = Object.create(null) as Record<string, unknown>;
  Object.defineProperty(accessor, "databasePath", {
    enumerable: true,
    get() { getterCalls += 1; return "/must/not/open.sqlite"; },
  });
  for (const key of ["requestAcceptor", "serviceAcceptor", "registryRequestRoot"]) {
    Object.defineProperty(accessor, key, { value: null, enumerable: true });
  }
  assert.throws(
    () => runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
      accessor as unknown as RegistryAdminPolicyV12ProductionRuntimeActivationInput,
      admittedFingerprint,
      () => {},
    ),
    /own data property/,
  );
  assert.equal(getterCalls, 0);

  let proxyTrapCalls = 0;
  const proxy = new Proxy(Object.create(null) as RegistryAdminPolicyV12ProductionRuntimeActivationInput, {
    ownKeys() { proxyTrapCalls += 1; return []; },
  });
  assert.throws(
    () => runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
      proxy,
      admittedFingerprint,
      () => {},
    ),
    /non-proxy/,
  );
  assert.equal(proxyTrapCalls, 0);

  const fixture = createRuntimeFixture("registry-production-paths-");
  try {
    const relative = exactRecord<RegistryAdminPolicyV12ProductionRuntimeActivationInput>([
      ["databasePath", "relative.sqlite"],
      ["requestAcceptor", fixture.requestAcceptor],
      ["serviceAcceptor", fixture.serviceAcceptor],
      ["registryRequestRoot", fixture.registryRequestRoot],
    ]);
    assert.throws(
      () => runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
        relative,
        admittedFingerprint,
        () => {},
      ),
      /canonical absolute file path/,
    );
    const missing = exactRecord<RegistryAdminPolicyV12ProductionRuntimeActivationInput>([
      ["databasePath", join(fixture.directory, "missing.sqlite")],
      ["requestAcceptor", fixture.requestAcceptor],
      ["serviceAcceptor", fixture.serviceAcceptor],
      ["registryRequestRoot", fixture.registryRequestRoot],
    ]);
    assert.throws(
      () => runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
        missing,
        admittedFingerprint,
        () => {},
      ),
      /unavailable/,
    );
    const linkPath = join(fixture.directory, "linked.sqlite");
    symlinkSync(fixture.databasePath, linkPath);
    const linked = exactRecord<RegistryAdminPolicyV12ProductionRuntimeActivationInput>([
      ["databasePath", linkPath],
      ["requestAcceptor", fixture.requestAcceptor],
      ["serviceAcceptor", fixture.serviceAcceptor],
      ["registryRequestRoot", fixture.registryRequestRoot],
    ]);
    assert.throws(
      () => runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
        linked,
        admittedFingerprint,
        () => {},
      ),
      /regular file, not a symlink/,
    );
  } finally {
    fixture.remove();
  }
  } finally {
    admissionFixture.remove();
  }
});

test("startup closes every Better snapshot before four ordered distinct writer activations", async () => {
  const fixture = createRuntimeFixture();
  const current = newObservation();
  observation = current;
  let runtime: RegistryAdminPolicyV12ProductionRuntime | null = null;
  try {
    runtime = createRuntime(fixture);
    assert.ok(current.betterSeen.size >= 3, "aggregate reopen must use fresh Better snapshots");
    assert.equal(current.liveBetter.size, 0);
    assert.deepEqual(current.nodeOpenedWithLiveBetter, [false, false, false, false]);
    assert.equal(new Set(current.writerCandidates).size, 4);
    assert.deepEqual(
      current.writerCandidates.map((database) => currentLabel(current, database)),
      [...ACTIVATION_ORDER],
    );

    assert.equal(Object.getPrototypeOf(runtime), null);
    assert.ok(Object.isFrozen(runtime));
    assert.deepEqual(Reflect.ownKeys(runtime), [
      "registryWriter", "registryReader", "assetWriter", "configurationWriter", "shutdown",
    ]);
    assert.equal(new Set([
      runtime.registryWriter,
      runtime.registryReader,
      runtime.assetWriter,
      runtime.configurationWriter,
    ]).size, 4);
    assert.equal("lifetime" in runtime, false);
    assert.equal("reopen" in runtime, false);
    assert.equal("resolver" in runtime, false);
    assert.deepEqual(Reflect.ownKeys(runtime.registryWriter), [
      "prepareCreateAgent", "commitCreateAgent",
      "prepareSetOrgAdminActionGrant", "commitSetOrgAdminActionGrant",
      "prepareSetAgentAdminActionGrant", "commitSetAgentAdminActionGrant",
      "prepareCreateWebConversation", "commitCreateWebConversation",
      "prepareSetWebConversationStatus", "commitSetWebConversationStatus",
      "prepareSetConversationAgentMembership", "commitSetConversationAgentMembership",
      "prepareSetInteractionActionGrant", "commitSetInteractionActionGrant",
      "prepareCreateSession", "commitCreateSession",
    ]);
    assert.deepEqual(Reflect.ownKeys(runtime.registryReader), [
      "listAdminAgentsPage", "readAdminAgentBootstrap", "listSelectableAgentsPage",
      "listSessionsPage", "openSession", "authorizeSessionMessage",
    ]);
    assert.deepEqual(Reflect.ownKeys(runtime.assetWriter), [
      "preparePublishToolManifestV2", "commitPublishToolManifestV2",
      "preparePublishSkillVersionV2", "commitPublishSkillVersionV2",
    ]);
    assert.deepEqual(Reflect.ownKeys(runtime.configurationWriter), [
      "preparePublishAgentConfigurationV2", "commitPublishAgentConfigurationV2",
    ]);

    const input = exactRecord<RegistryCreateAgentInputV12>([["displayName", "Runtime Agent"]]);
    const prepared = runtime.registryWriter.prepareCreateAgent(
      fixture.request, fixture.service, input,
    );
    const created = runtime.registryWriter.commitCreateAgent(
      fixture.request, fixture.service, input, prepared.operationHandle,
    );
    assert.equal(created.kind, "CREATED");
    assert.equal(created.orgId, fixture.context.orgId);
    const listGrant = exactRecord<RegistrySetOrgAdminActionGrantInputV12>([
      ["targetAction", "ADMIN_AGENT_LIST"],
      ["subjectKind", "ROLE"],
      ["subjectIssuer", fixture.context.issuer],
      ["subjectId", fixture.context.roleSubjectId],
      ["desiredStatus", "ACTIVE"],
      ["expectedRevision", null],
    ]);
    const grantPrepared = runtime.registryWriter.prepareSetOrgAdminActionGrant(
      fixture.request, fixture.service, listGrant,
    );
    const grant = runtime.registryWriter.commitSetOrgAdminActionGrant(
      fixture.request, fixture.service, listGrant, grantPrepared.operationHandle,
    );
    assert.equal(grant.kind, "CHANGED");
    const page = runtime.registryReader.listAdminAgentsPage(
      fixture.request,
      exactRecord<RegistryLivePageInputV12>([["pageSize", null], ["cursor", null]]),
    );
    assert.deepEqual(page.items.map((item) => item.agentId), [created.agentId]);

    assert.throws(
      () => Reflect.apply(runtime!.registryWriter.prepareCreateAgent, Object.create(null), []),
      /invalid registry writer receiver/,
    );
    assert.throws(
      () => Reflect.apply(
        runtime!.registryReader.openSession,
        new Proxy(runtime!.registryReader, {}),
        [],
      ),
      /invalid registry reader receiver/,
    );
    assert.throws(
      () => Reflect.apply(runtime!.assetWriter.preparePublishToolManifestV2, Object.create(null), []),
      /invalid asset writer receiver/,
    );
    assert.throws(
      () => Reflect.apply(
        runtime!.configurationWriter.preparePublishAgentConfigurationV2,
        Object.create(null),
        [],
      ),
      /invalid configuration writer receiver/,
    );
    assert.throws(
      () => Reflect.apply(runtime!.shutdown, Object.create(null), []),
      /invalid production runtime receiver/,
    );
    const first = runtime.shutdown();
    const second = runtime.shutdown();
    assert.strictEqual(second, first);
    await first;
    assert.deepEqual(current.configuredCloseOrder, [
      "Configuration", "Asset", "SessionBridge", "Registry",
    ]);
    assert.ok(current.writerCandidates.every((database) => !database.isOpen));
    assert.strictEqual(runtime.shutdown(), first);
    assert.throws(
      () => runtime!.registryWriter.prepareCreateAgent(fixture.request, fixture.service, input),
      /not open/,
    );
  } finally {
    observation = null;
    if (runtime !== null) await runtime.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("activation failure closes all acquired handles and never returns a surface", () => {
  const fixture = createRuntimeFixture("registry-production-activation-fail-");
  const current = newObservation();
  current.failActivationAt = 2;
  observation = current;
  let escaped: RegistryAdminPolicyV12ProductionRuntime | undefined;
  try {
    assert.throws(
      () => { escaped = createRuntime(fixture); },
      /injected activation failure 2/,
    );
    assert.equal(escaped, undefined);
    assert.equal(current.writerCandidates.length, 2);
    assert.ok(current.writerCandidates.every((database) => !database.isOpen));
    assert.equal(current.liveBetter.size, 0);
  } finally {
    observation = null;
    fixture.remove();
  }
});

test("startup terminally closes a Better snapshot when close throws before native close", () => {
  const fixture = createRuntimeFixture("registry-production-better-pre-close-fail-");
  const current = newObservation();
  current.failBetterCloseBeforeNative = 1;
  observation = current;
  let escaped: RegistryAdminPolicyV12ProductionRuntime | undefined;
  try {
    let failure: unknown;
    try { escaped = createRuntime(fixture); } catch (error) { failure = error; }
    assert.equal(escaped, undefined);
    assert.equal(current.closeFailures.length, 1);
    assert.ok(errorTreeContains(failure, current.closeFailures[0]));
    assert.ok(current.betterSeen.size > 0);
    assert.equal(current.liveBetter.size, 0);
    assert.ok([...current.betterSeen].every((database) => !database.open));
    assert.equal(current.writerCandidates.length, 0);
  } finally {
    observation = null;
    fixture.remove();
  }
});

test("startup exhausts a second Better terminal fallback without retaining the snapshot", () => {
  const fixture = createRuntimeFixture("registry-production-better-double-close-fail-");
  const current = newObservation();
  current.failBetterCloseBeforeNative = 2;
  observation = current;
  try {
    let failure: unknown;
    try { createRuntime(fixture); } catch (error) { failure = error; }
    assert.equal(current.closeFailures.length, 2);
    assert.ok(errorTreeContains(failure, current.closeFailures[0]));
    assert.ok(errorTreeContains(failure, current.closeFailures[1]));
    assert.ok(current.betterSeen.size > 0);
    assert.equal(current.liveBetter.size, 0);
    assert.ok([...current.betterSeen].every((database) => !database.open));
    assert.equal(current.writerCandidates.length, 0);
  } finally {
    observation = null;
    fixture.remove();
  }
});

test("startup classifies a persistently uncloseable Better snapshot as process-fatal", () => {
  const fixture = createRuntimeFixture("registry-production-better-fatal-close-");
  const current = newObservation();
  current.failBetterCloseBeforeNative = 3;
  observation = current;
  try {
    let failure: unknown;
    try { createRuntime(fixture); } catch (error) { failure = error; }
    assert.equal(current.closeFailures.length, 3);
    assert.equal(current.liveBetter.size, 1);
    assert.ok(errorTreeContainsCode(failure, "PROCESS_RESTART_REQUIRED"));
  } finally {
    observation = null;
    for (const database of current.liveBetter) {
      if (database.open) Reflect.apply(originalBetterClose, database, []);
    }
    current.liveBetter.clear();
    fixture.remove();
  }
});

test("a final admission callback failure synchronously tears down all activated writers", () => {
  const fixture = createRuntimeFixture("registry-production-finalize-fail-");
  const current = newObservation();
  current.closeFaultLabels.add("SessionBridge");
  const finalizeFailure = new Error("injected final admission barrier failure");
  observation = current;
  let finalizeCalls = 0;
  let escaped: RegistryAdminPolicyV12ProductionRuntime | undefined;
  try {
    let failure: unknown;
    try {
      escaped = runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
        fixture.input(),
        assertExistingSecureControlPlaneDatabasePath(fixture.databasePath),
        () => {
          finalizeCalls += 1;
          assert.equal(current.writerCandidates.length, 4);
          assert.ok(current.writerCandidates.every((database) => database.isOpen));
          throw finalizeFailure;
        },
      );
    } catch (error) {
      failure = error;
    }
    assert.equal(escaped, undefined);
    assert.equal(finalizeCalls, 1);
    assert.ok(errorTreeContains(failure, finalizeFailure));
    assert.equal(current.closeFailures.length, 1);
    assert.ok(errorTreeContains(failure, current.closeFailures[0]));
    assert.ok(current.writerCandidates.every((database) => !database.isOpen));
  } finally {
    observation = null;
    fixture.remove();
  }
});

test("a final admission failure classifies a persistently open writer as process-fatal", () => {
  const fixture = createRuntimeFixture("registry-production-finalize-fatal-close-");
  const current = newObservation();
  current.repeatedCloseBeforeNativeFaults.set("SessionBridge", 3);
  const finalizeFailure = new Error("injected fatal final admission failure");
  observation = current;
  let escaped: RegistryAdminPolicyV12ProductionRuntime | undefined;
  try {
    let failure: unknown;
    try {
      escaped = runtimeModule.activateRegistryAdminPolicyV12ProductionRuntime(
        fixture.input(),
        assertExistingSecureControlPlaneDatabasePath(fixture.databasePath),
        () => { throw finalizeFailure; },
      );
    } catch (error) {
      failure = error;
    }
    assert.equal(escaped, undefined);
    assert.ok(errorTreeContains(failure, finalizeFailure));
    assert.ok(errorTreeContainsCode(failure, "PROCESS_RESTART_REQUIRED"));
    assert.equal(errorTreeContainsCode(failure, "CLEANUP_RETRY_REQUIRED"), false);
    assert.equal(current.writerCandidates[1]?.isOpen, true);
  } finally {
    observation = null;
    for (const database of current.writerCandidates) {
      if (database.isOpen) Reflect.apply(originalNodeClose, database, []);
    }
    fixture.remove();
  }
});

test("connection setup preserves primary and close failures without a second raw close", () => {
  const nodeFixture = createRuntimeFixture("registry-production-node-setup-fail-");
  const nodeObservation = newObservation();
  nodeObservation.failActivationAt = 2;
  nodeObservation.closeFaultLabels.add("SessionBridge");
  observation = nodeObservation;
  try {
    let failure: unknown;
    try { createRuntime(nodeFixture); } catch (error) { failure = error; }
    assert.ok(failure instanceof AggregateError);
    assert.deepEqual(
      failure.errors.map((error: Error) => error.message),
      ["injected activation failure 2", "injected SessionBridge close failure"],
    );
    assert.equal(
      nodeObservation.configuredCloseOrder.filter((label) => label === "SessionBridge").length,
      1,
      "a raw writer whose setup failed must not be closed twice",
    );
  } finally {
    observation = null;
    nodeFixture.remove();
  }

  const betterFixture = createRuntimeFixture("registry-production-better-setup-fail-");
  const betterObservation = newObservation();
  betterObservation.failBetterSetup = true;
  betterObservation.failBetterClose = true;
  observation = betterObservation;
  try {
    let failure: unknown;
    try { createRuntime(betterFixture); } catch (error) { failure = error; }
    assert.ok(failure instanceof AggregateError);
    assert.deepEqual(
      failure.errors.map((error: Error) => error.message),
      ["injected Better setup failure", "injected Better close failure"],
    );
    assert.equal(betterObservation.closeFailures.length, 1);
    assert.equal(betterObservation.liveBetter.size, 0);
    assert.equal(betterObservation.writerCandidates.length, 0);
  } finally {
    observation = null;
    betterFixture.remove();
  }
});

test("shutdown drains a native Promise operation before closing owners", async () => {
  const fixture = createRuntimeFixture("registry-production-drain-");
  const current = newObservation();
  observation = current;
  let runtime: RegistryAdminPolicyV12ProductionRuntime | null = null;
  try {
    runtime = createRuntime(fixture);
    const invalidRequest = exactRecord<RegistryAuthenticatedRequestContextV12>([]);
    const invalidService = exactRecord<RegistryAuthenticatedServiceContextV12>([]);
    const invalidInput = exactRecord<RegistryCreateSessionInputV12>([]);
    const pending = runtime.registryWriter.commitCreateSession(
      invalidRequest, invalidService, invalidInput, "invalid-handle",
    );
    assert.ok(pending instanceof Promise);
    const shutdown = runtime.shutdown();
    assert.deepEqual(current.configuredCloseOrder, [], "shutdown must wait for the Promise token");
    await assert.rejects(pending);
    await shutdown;
    assert.deepEqual(current.configuredCloseOrder, [
      "Configuration", "Asset", "SessionBridge", "Registry",
    ]);
  } finally {
    observation = null;
    if (runtime !== null) await runtime.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("shutdown attempts every owner and replays one Promise and ordered AggregateError", async () => {
  const fixture = createRuntimeFixture("registry-production-close-fail-");
  const current = newObservation();
  current.closeFaultLabels.add("Asset");
  current.closeFaultLabels.add("Registry");
  observation = current;
  let runtime: RegistryAdminPolicyV12ProductionRuntime | null = null;
  try {
    runtime = createRuntime(fixture);
    const first = runtime.shutdown();
    const second = runtime.shutdown();
    assert.strictEqual(second, first);
    let firstFailure: unknown;
    try { await first; } catch (error) { firstFailure = error; }
    assert.ok(firstFailure instanceof AggregateError);
    assert.deepEqual(current.configuredCloseOrder, [
      "Configuration", "Asset", "SessionBridge", "Registry",
    ]);
    assert.deepEqual(firstFailure.errors, current.closeFailures);
    assert.deepEqual(
      firstFailure.errors.map((error: Error) => error.message),
      ["injected Asset close failure", "injected Registry close failure"],
    );
    assert.strictEqual(runtime.shutdown(), first);
    let replayFailure: unknown;
    try { await runtime.shutdown(); } catch (error) { replayFailure = error; }
    assert.strictEqual(replayFailure, firstFailure);
  } finally {
    observation = null;
    if (runtime !== null) await runtime.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("shutdown terminally closes a writer when owner close throws before native close", async () => {
  const fixture = createRuntimeFixture("registry-production-writer-pre-close-fail-");
  const current = newObservation();
  current.closeBeforeNativeFaultLabels.add("SessionBridge");
  observation = current;
  let runtime: RegistryAdminPolicyV12ProductionRuntime | null = null;
  try {
    runtime = createRuntime(fixture);
    let failure: unknown;
    try { await runtime.shutdown(); } catch (error) { failure = error; }
    assert.ok(failure instanceof AggregateError);
    assert.equal(current.closeFailures.length, 1);
    assert.deepEqual(failure.errors, current.closeFailures);
    assert.equal(
      current.closeFailures[0]?.message,
      "injected SessionBridge pre-native close failure",
    );
    assert.ok(current.writerCandidates.every((database) => !database.isOpen));
    assert.deepEqual(current.configuredCloseOrder, [
      "Configuration", "Asset", "Registry", "SessionBridge",
    ]);
    assert.strictEqual(runtime.shutdown(), runtime.shutdown());
  } finally {
    observation = null;
    if (runtime !== null) await runtime.shutdown().catch(() => undefined);
    fixture.remove();
  }
});

test("shutdown retries retained writer cleanup after owner plus both terminal closes fail", async () => {
  const fixture = createRuntimeFixture("registry-production-writer-close-retry-");
  const current = newObservation();
  current.repeatedCloseBeforeNativeFaults.set("SessionBridge", 3);
  observation = current;
  let runtime: RegistryAdminPolicyV12ProductionRuntime | null = null;
  try {
    runtime = createRuntime(fixture);
    const first = runtime.shutdown();
    await assert.rejects(first);
    assert.equal(current.closeFailures.length, 3);
    assert.equal(current.writerCandidates[1]?.isOpen, true);

    const retry = runtime.shutdown();
    assert.notStrictEqual(retry, first);
    await retry;
    assert.ok(current.writerCandidates.every((database) => !database.isOpen));
    assert.strictEqual(runtime.shutdown(), retry);
  } finally {
    observation = null;
    if (runtime !== null) await runtime.shutdown().catch(() => undefined);
    fixture.remove();
  }
});
