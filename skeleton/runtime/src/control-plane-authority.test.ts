import assert from "node:assert/strict";
import { fork, spawnSync } from "node:child_process";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import {
  AuthorityError,
  fenceRestoredControlPlane,
  RigControlPlaneAuthority,
  type ControllerCrashRouteIdentity,
  type MutationLease,
  type PreparedRouteBatch,
  type PreparedRouteHealthyReceipt,
  type PreparedRoutePhysicalAttestation,
  type RouteCredential,
  type RouteSpec,
  type ScopeDrainLease,
  type WorkspaceCandidateClaim,
} from "./control-plane-authority.ts";
import { openControlPlaneWriterDatabase } from "./platform/sqlite-control-plane.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";

const TEST_MODEL_PROFILE = Object.freeze({
  modelProfileId: "test-model-profile-v1",
  modelProfileDigest: "1".repeat(64),
});

type TestSessionKey = { readonly orgId: string; readonly agentId: string; readonly sessionId: string };
const PRODUCT_BY_SESSION = new Map<string, ExplicitRigProductBootstrap>();
const SESSIONS_BY_AUTHORITY = new WeakMap<RigControlPlaneAuthority, readonly [TestSessionKey, TestSessionKey]>();
const sessionMapKey = (key: TestSessionKey): string => JSON.stringify([key.orgId, key.agentId, key.sessionId]);

function testSession(authority: RigControlPlaneAuthority, index = 0): TestSessionKey {
  const sessions = SESSIONS_BY_AUTHORITY.get(authority);
  if (!sessions) throw new Error("test authority has no explicit product bootstrap");
  return sessions[index] ?? sessions[0];
}

function fixture(): {
  authority: RigControlPlaneAuthority;
  databasePath: string;
  product: ExplicitRigProductBootstrap;
  sessions: readonly [TestSessionKey, TestSessionKey];
  cleanup: () => void;
} {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-o12-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-one" });
  const agent = product.createAgent("Authority Test Agent");
  const first = product.createSession(agent.agentId, "Session one");
  const second = product.createSession(agent.agentId, "Session two");
  const sessions = [
    { orgId: first.orgId, agentId: first.agentId, sessionId: first.sessionId },
    { orgId: second.orgId, agentId: second.agentId, sessionId: second.sessionId },
  ] as const;
  for (const session of sessions) PRODUCT_BY_SESSION.set(sessionMapKey(session), product);
  const authority = new RigControlPlaneAuthority(databasePath);
  SESSIONS_BY_AUTHORITY.set(authority, sessions);
  return {
    authority,
    databasePath,
    product,
    sessions,
    cleanup: () => {
      authority.close();
      for (const session of sessions) PRODUCT_BY_SESSION.delete(sessionMapKey(session));
      product.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

function routeSpec(
  authority: RigControlPlaneAuthority,
  suffix = "one",
  session: TestSessionKey = testSession(authority),
): RouteSpec {
  const configurationSession = PRODUCT_BY_SESSION.has(sessionMapKey(session)) ? session : testSession(authority);
  const product = PRODUCT_BY_SESSION.get(sessionMapKey(configurationSession));
  if (!product) throw new Error("test authority has no product configuration");
  const configuration = product.resolveCurrentConfigurationAssets(configurationSession.agentId);
  return {
    ...session,
    rigSlotId: `slot-${suffix}`,
    expectedConfigVersion: configuration.configVersion,
    expectedConfigDigest: configuration.configDigest,
    baseImageDigest: "b".repeat(64),
    bootstrapBaseRoot: "/private/tmp/agent-platform-authority/bootstrap",
    skillsMountSource: "/private/tmp/agent-platform-authority/skills",
    workspaceBaseRoot: "/private/tmp/agent-platform-authority/workspace",
    hostIp: "127.0.0.1",
    hostPort: 20_000 + (crypto.createHash("sha256").update(suffix).digest().readUInt16BE(0) % 20_000),
    guestPort: 9090,
  };
}

function activate(
  authority: RigControlPlaneAuthority,
  expectedScopeEpoch = 0,
  spec: RouteSpec = routeSpec(authority),
): RouteCredential {
  const batch = authority.prepareRouteBatch({
    scopeId: "fleet-spec-a",
    expectedScopeEpoch,
    preparationTtlMs: 10_000,
    routeTtlMs: 10_000,
    routes: [spec],
  });
  assert.equal(authority.loadActiveRoutes("fleet-spec-a").length, 0, "PREPARED routes are not authority");
  const healthyRoutes = attestPreparedRoutes(authority, batch);
  const routes = authority.activatePreparedRouteBatch(batch, healthyRoutes);
  assert.equal(routes.length, 1);
  return routes[0]!;
}

function attestPreparedRoutes(
  authority: RigControlPlaneAuthority,
  batch: PreparedRouteBatch,
): readonly PreparedRouteHealthyReceipt[] {
  const healthyRoutes: PreparedRouteHealthyReceipt[] = [];
  for (const route of batch.routes) {
    restorePreparedRoute(authority, batch, route);
    const physical = preparedPhysicalAttestation(route, false);
    authority.recordPreparedRouteAllocated(batch, route, { ...physical, healthTtlMs: 5_000 });
    healthyRoutes.push(authority.recordPreparedRouteHealthy(batch, route, {
      ...preparedPhysicalAttestation(route, true),
      authenticated: true,
      observation: {
        root: "/",
        openat2ResolveSupported: true,
        kernel: "test-kernel",
        isolated: true,
        networkIsolated: true,
        tenantExecHardened: true,
      },
    }));
  }
  return Object.freeze(healthyRoutes);
}

function restorePreparedRoute(
  authority: RigControlPlaneAuthority,
  batch: PreparedRouteBatch,
  route: RouteCredential,
): void {
  const workspace = authority.getWorkspaceSession(route);
  if (!workspace) throw new Error("prepared route has no Workspace authority");
  assert.equal(route.expectedWorkspaceRevision, workspace.revision);
  assert.equal(route.expectedWorkspaceManifestId, workspace.currentManifestId);
  const lease = authority.beginServicePreparedRouteRestore(batch, route, {
    mutationId: `restore_${crypto.randomUUID()}`,
    servicePrincipalId: "service:test-lifecycle",
    traceId: `trace_${crypto.randomUUID()}`,
    leaseTtlMs: 10_000,
  });
  const plan = authority.planWorkspaceRestore(lease);
  authority.finishMutation(lease, { workspaceRestore: plan });
}

function preparedPhysicalAttestation(route: RouteCredential, running: boolean) {
  return {
    containerName: route.containerName,
    containerId: crypto.createHash("sha256").update(route.routeId).digest("hex"),
    baseImageDigest: route.baseImageDigest,
    platformLabels: route.labelSet,
    bindMounts: [
      { source: route.bootstrapRef, destination: "/rig-token" as const, mode: "rw" as const },
      { source: route.skillsMountSource, destination: "/skills-src" as const, mode: "ro" as const },
      { source: route.workspaceMountSource, destination: "/sessions/one" as const, mode: "rw" as const },
    ],
    publishedPorts: [{
      hostIp: "127.0.0.1" as const,
      hostPort: route.hostPort,
      guestPort: 9090 as const,
      protocol: "tcp" as const,
    }],
    observedRunning: running,
    observedPaused: false,
  };
}

function preparedHealthAttestation(route: RouteCredential) {
  return {
    ...preparedPhysicalAttestation(route, true),
    authenticated: true as const,
    observation: {
      root: "/",
      openat2ResolveSupported: true,
      kernel: "test-kernel",
      isolated: true,
      networkIsolated: true,
      tenantExecHardened: true,
    },
  };
}

function cleanupPreparedBatch(
  authority: RigControlPlaneAuthority,
  batch: PreparedRouteBatch,
  suffix: string,
  reason = "TEST_PREPARED_STARTUP_ABANDONED",
  forceDatabaseTimeExpiry = false,
): number {
  const startupContainers = new Map(batch.routes.map((route) => [
    route.routeId,
    authority.getPreparedRouteStartupAttestation(route.routeId)?.containerId ?? null,
  ]));
  const request = {
    recoveryOperationId: `cleanup_${suffix}`,
    servicePrincipalId: "service:test-lifecycle",
    traceId: `trace_cleanup_${suffix}`,
    reason,
    scopeId: batch.scopeId,
    scopeEpoch: batch.scopeEpoch,
    batchId: batch.batchId,
    routes: batch.routes,
  } as const;
  let cleanup = forceDatabaseTimeExpiry || batch.routes.some(
    (route) => authority.getRouteLifecycle(route.routeId)?.startupCleanupReason === "DATABASE_TIME_EXPIRY",
  )
    ? authority.claimExpiredPreparedBatch(request)
    : authority.abandonPreparedBatch(request);
  for (const route of cleanup.routes) {
    const startupContainerId = startupContainers.get(route.routeId) ?? null;
    if (startupContainerId !== null) {
      const stoppedInspection = preparedPhysicalAttestation(
        batch.routes.find((candidate) => candidate.routeId === route.routeId)!,
        false,
      );
      assert.equal(stoppedInspection.containerId, startupContainerId);
      cleanup = authority.bindPreparedRouteStartupCleanupCompute(
        cleanup,
        route.routeId,
        stoppedInspection,
      );
    }
    cleanup = authority.markPreparedRouteStartupComputeRemoved(cleanup, route.routeId, startupContainerId);
    cleanup = authority.markPreparedRouteStartupResidueRemoved(cleanup, route.routeId);
  }
  return authority.finishPreparedRouteStartupCleanup(cleanup);
}

function replaceRetiredRoute(
  authority: RigControlPlaneAuthority,
  retired: RouteCredential,
  suffix: string,
): RouteCredential {
  return activate(
    authority,
    authority.getScope(retired.scopeId).epoch,
    routeSpec(authority, suffix, retired),
  );
}

function controllerCrashRouteIdentity(
  authority: RigControlPlaneAuthority,
  route: Pick<RouteCredential, "routeId">,
): ControllerCrashRouteIdentity {
  const lifecycle = authority.getRouteLifecycle(route.routeId);
  if (!lifecycle) throw new Error("test route has no retained lifecycle identity");
  return {
    orgId: lifecycle.orgId,
    agentId: lifecycle.agentId,
    sessionId: lifecycle.sessionId,
    scopeId: lifecycle.scopeId,
    scopeEpoch: lifecycle.scopeEpoch,
    batchId: lifecycle.batchId,
    deploymentEpoch: lifecycle.deploymentEpoch,
    routeId: lifecycle.routeId,
    generation: lifecycle.generation,
    sandboxInstanceId: lifecycle.sandboxInstanceId,
    allocatedContainerId: lifecycle.allocatedContainerId,
    retirementId: lifecycle.retirementId,
  };
}

function begin(
  authority: RigControlPlaneAuthority,
  route: RouteCredential,
  turnId: string,
  kind: "TURN" | "ADMIN" = "TURN",
  leaseTtlMs = 10_000,
): MutationLease {
  if (kind === "ADMIN") {
    return authority.beginAdminMutation(route, {
      mutationId: turnId,
      purpose: "reload-config",
      actorId: "actor-alice",
      traceId: `trace-${turnId}`,
      leaseTtlMs,
    });
  }
  const product = PRODUCT_BY_SESSION.get(sessionMapKey(route));
  if (!product) throw new Error("route has no explicit product bootstrap");
  const assertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
  return authority.beginTurn(route, {
    ...TEST_MODEL_PROFILE,
    turnId,
    purpose: "web-prompt",
    ingress: { channel: "test", text: turnId },
    actorAssertionId: assertion.actorAssertionId,
    leaseTtlMs,
  });
}

function expectCode(code: AuthorityError["code"]): (error: unknown) => boolean {
  return (error: unknown): boolean => error instanceof AuthorityError && error.code === code;
}

type RawSqlRow = Record<string, null | number | bigint | string | Uint8Array>;

function quotedSqliteIdentifier(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function replacementSql(
  table: string,
  verb: "INSERT OR REPLACE" | "REPLACE",
  row: RawSqlRow,
  changes: Readonly<Record<string, RawSqlRow[string]>>,
): { readonly sql: string; readonly values: readonly RawSqlRow[string][] } {
  const replacement = { ...row, ...changes };
  const columns = Object.keys(replacement);
  return {
    sql: `${verb} INTO ${quotedSqliteIdentifier(table)} ` +
      `(${columns.map(quotedSqliteIdentifier).join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`,
    values: columns.map((column) => replacement[column]!),
  };
}

function assertNoForeignKeyViolations(database: import("node:sqlite").DatabaseSync): void {
  assert.deepEqual(database.prepare("PRAGMA foreign_key_check").all(), []);
}

function readyWorkspaceCandidate(
  authority: RigControlPlaneAuthority,
  lease: MutationLease,
  label: string,
): WorkspaceCandidateClaim {
  const digest = crypto.createHash("sha256").update(label).digest("hex");
  const claim = authority.allocateWorkspaceCandidate(lease, {
    bundleDigest: digest,
    bundleByteSize: Buffer.byteLength(label),
    fileCount: 1,
    directoryCount: 0,
    baseImageDigest: "b".repeat(64),
    claimTtlMs: 5_000,
  });
  authority.commitWorkspaceCandidate(lease, claim, () => ({ digest, byteSize: Buffer.byteLength(label) }));
  return claim;
}

function finishDrainAndRetire(authority: RigControlPlaneAuthority, drain: ScopeDrainLease): number {
  for (const retirement of drain.routes) {
    const containerId = crypto.createHash("sha256").update(retirement.routeId).digest("hex");
    authority.bindRouteRetirement(retirement, {
      containerId,
      workspaceRoot: `/controller/${retirement.routeId}/workspace`,
      baseImageDigest: "b".repeat(64),
    });
    authority.markRouteRetirementFrozen(retirement);
    const capture = authority.beginServiceEvictionCapture(retirement, {
      mutationId: `evict_${crypto.randomUUID()}`,
      leaseTtlMs: 10_000,
    });
    authority.beginWorkspaceCaptureOperation(capture);
    const candidate = readyWorkspaceCandidate(authority, capture, `evict-${retirement.routeId}`);
    authority.finishMutation(capture, { workspaceCandidate: candidate });
    authority.markRouteRetirementRemoved(retirement, containerId);
    authority.markRouteRetirementCleaned(retirement);
  }
  return authority.finishScopeDrain(drain);
}

function drainAndRetire(authority: RigControlPlaneAuthority, scopeId = "fleet-spec-a"): number {
  const scope = authority.getScope(scopeId);
  return finishDrainAndRetire(authority, authority.beginScopeDrain({
    scopeId,
    expectedScopeEpoch: scope.epoch,
    servicePrincipalId: "service:test-lifecycle",
    traceId: `trace_drain_${crypto.randomUUID()}`,
    leaseTtlMs: 10_000,
  }));
}

function replacementAuthoritySnapshot(databasePath: string, scopeId: string): Readonly<Record<string, unknown>> {
  const database = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
  try {
    const scope = database
      .prepare("SELECT scope_id, epoch, state, current_batch_id FROM route_scopes WHERE scope_id = ?")
      .get(scopeId) as Record<string, unknown>;
    const executions = database
      .prepare(`SELECT org_id, agent_id, session_id, prepared_route_id, current_route_id,
                       current_generation, running_mutation_id, next_generation, committed_leaf_id,
                       workspace_manifest_id, revision
                FROM platform_session_execution
                ORDER BY org_id, agent_id, session_id`)
      .all()
      .map((row) => ({ ...row }));
    const batches = database
      .prepare(`SELECT batch_id, scope_id, scope_epoch, state, prepare_expires_at_ms,
                       created_at_ms, activated_at_ms
                FROM route_batches WHERE scope_id = ? ORDER BY scope_epoch, batch_id`)
      .all(scopeId)
      .map((row) => ({ ...row }));
    const routes = database
      .prepare(`SELECT route_id, org_id, agent_id, session_id, generation, scope_id,
                       scope_epoch, batch_id, state, created_at_ms, activated_at_ms, retired_at_ms
                FROM route_generations WHERE scope_id = ? ORDER BY generation, route_id`)
      .all(scopeId)
      .map((row) => ({ ...row }));
    const mutations = database
      .prepare(`SELECT turn_id, org_id, agent_id, session_id, route_id, generation,
                       status, abort_reason, finished_at_ms
                FROM mutations ORDER BY turn_id`)
      .all()
      .map((row) => ({ ...row }));
    const transcript = database
      .prepare(`SELECT turn_id, entry_id, sequence, visibility, abort_reason, finalized_at_ms
                FROM pending_transcript_entries ORDER BY turn_id, sequence`)
      .all()
      .map((row) => ({ ...row }));
    return Object.freeze({
      scope: { ...scope },
      executions: Object.freeze(executions),
      batches: Object.freeze(batches),
      routes: Object.freeze(routes),
      mutations: Object.freeze(mutations),
      transcript: Object.freeze(transcript),
    });
  } finally {
    database.close();
  }
}

function authorityContentSnapshotBytes(databasePath: string): Buffer {
  const database = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
  try {
    const schema = database
      .prepare(`SELECT type, name, tbl_name, sql
                FROM sqlite_master
                WHERE name NOT LIKE 'sqlite_autoindex_%'
                ORDER BY type, name`)
      .all()
      .map((row) => ({ ...row }));
    const tableNames = schema
      .filter((row) => row.type === "table")
      .map((row) => String(row.name));
    const tables = tableNames.map((tableName) => {
      const columns = database
        .prepare(`PRAGMA table_info(${quotedSqliteIdentifier(tableName)})`)
        .all()
        .map((row) => String((row as { name: string }).name));
      const orderBy = columns.map(quotedSqliteIdentifier).join(", ");
      const rows = database
        .prepare(`SELECT * FROM ${quotedSqliteIdentifier(tableName)}${orderBy === "" ? "" : ` ORDER BY ${orderBy}`}`)
        .all()
        .map((row) => columns.map((column) => {
          const value = (row as Record<string, unknown>)[column];
          if (typeof value === "bigint") return { bigint: value.toString() };
          if (value instanceof Uint8Array) return { blobHex: Buffer.from(value).toString("hex") };
          return value;
        }));
      return { tableName, columns, rows };
    });
    return Buffer.from(JSON.stringify({
      applicationId: database.prepare("PRAGMA application_id").get(),
      userVersion: database.prepare("PRAGMA user_version").get(),
      schema,
      tables,
    }));
  } finally {
    database.close();
  }
}

type OrderingChildRequest =
  | {
      readonly operation: "finish";
      readonly lease: MutationLease;
      readonly workspaceCandidate: WorkspaceCandidateClaim;
    }
  | {
      readonly operation: "abort";
      readonly lease: MutationLease;
      readonly reason: string;
    }
  | {
      readonly operation: "drain";
      readonly input: Parameters<RigControlPlaneAuthority["beginScopeDrain"]>[0];
    };

type OrderingChildResult = Readonly<{
  type: "result";
  operation: OrderingChildRequest["operation"];
  ok: boolean;
  value?: unknown;
  code?: string;
  message?: string;
}>;

function spawnOrderingChild(
  databasePath: string,
  request: OrderingChildRequest,
): ReturnType<typeof fork> {
  const worker = fileURLToPath(new URL("./control-plane-authority-ordering-child.ts", import.meta.url));
  return fork(worker, [databasePath, JSON.stringify(request)], {
    execArgv: ["--import", "tsx"],
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
}

function waitForOrderingChildMessage<T extends "ready" | "calling" | "result">(
  child: ReturnType<typeof fork>,
  type: T,
): Promise<T extends "result"
  ? OrderingChildResult
  : Readonly<{ type: "ready" | "calling"; operation: string }>> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      cleanup();
      reject(new Error(`ordering child did not send ${type}`));
    }, 10_000);
    const onError = (error: Error) => {
      cleanup();
      reject(error);
    };
    const onExit = (code: number | null, signal: NodeJS.Signals | null) => {
      cleanup();
      reject(new Error(`ordering child exited before ${type}: code=${code} signal=${signal}`));
    };
    const onMessage = (message: unknown) => {
      if ((message as { type?: string })?.type !== type) return;
      cleanup();
      resolve(message as never);
    };
    const cleanup = () => {
      clearTimeout(timeout);
      child.off("error", onError);
      child.off("exit", onExit);
      child.off("message", onMessage);
    };
    child.on("error", onError);
    child.on("exit", onExit);
    child.on("message", onMessage);
  });
}

function prepareRouteBatchInChild(
  databasePath: string,
  input: Parameters<RigControlPlaneAuthority["prepareRouteBatch"]>[0],
): Readonly<{ readonly ok: boolean; readonly code?: string; readonly message?: string }> {
  const authorityModule = new URL("./control-plane-authority.ts", import.meta.url).href;
  const program = `
    import { RigControlPlaneAuthority } from ${JSON.stringify(authorityModule)};
    const [databasePath, encodedInput] = process.argv.slice(1);
    const authority = new RigControlPlaneAuthority(databasePath);
    try {
      authority.prepareRouteBatch(JSON.parse(encodedInput));
      process.stdout.write(JSON.stringify({ ok: true }));
    } catch (error) {
      const code = typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : undefined;
      process.stdout.write(JSON.stringify({ ok: false, code, message: String(error) }));
    } finally {
      authority.close();
    }
  `;
  const child = spawnSync(
    process.execPath,
    ["--import", "tsx", "--input-type=module", "--eval", program, databasePath, JSON.stringify(input)],
    { encoding: "utf8", timeout: 10_000 },
  );
  if (child.error) throw child.error;
  assert.equal(child.signal, null, child.stderr);
  assert.equal(child.status, 0, child.stderr);
  return JSON.parse(child.stdout) as Readonly<{ readonly ok: boolean; readonly code?: string; readonly message?: string }>;
}

test("route authority requires an initialized product Registry and leaves no partial authority schema", () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-o12-open-order-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  let product: ExplicitRigProductBootstrap | undefined;
  let authority: RigControlPlaneAuthority | undefined;
  try {
    assert.throws(() => new RigControlPlaneAuthority(databasePath), expectCode("REGISTRY_NOT_INITIALIZED"));
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      const names = raw
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")
        .all()
        .map((row) => (row as { name: string }).name);
      assert.equal(names.includes("route_scopes"), false);
      assert.equal(names.includes("platform_schema_migrations"), false);
    } finally {
      raw.close();
    }

    product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-open-order" });
    const agent = product.createAgent("Open order Agent");
    const session = product.createSession(agent.agentId, "Open order Session");
    authority = new RigControlPlaneAuthority(databasePath);
    assert.deepEqual(authority.getProductSession(session), {
      orgId: session.orgId,
      agentId: session.agentId,
      sessionId: session.sessionId,
      status: "ACTIVE",
      createdConfigVersion: session.createdConfigVersion,
    });
  } finally {
    authority?.close();
    product?.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("a colliding but structurally weaker Session execution table fails closed", () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-o12-schema-collision-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-schema-collision" });
  try {
    const raw = new (awaitableDatabaseSync())(databasePath);
    try {
      raw.exec("PRAGMA foreign_keys = OFF; DROP TABLE platform_session_execution");
      raw.exec(`CREATE TABLE platform_session_execution (
        org_id TEXT NOT NULL,
        agent_id TEXT NOT NULL,
        session_id TEXT NOT NULL,
        prepared_route_id TEXT,
        prepared_route_expires_at_ms INTEGER,
        current_route_id TEXT,
        current_generation INTEGER,
        current_route_expires_at_ms INTEGER,
        running_mutation_id TEXT,
        running_mutation_expires_at_ms INTEGER,
        next_generation INTEGER NOT NULL DEFAULT 1,
        committed_leaf_id TEXT,
        workspace_manifest_id TEXT,
        revision INTEGER NOT NULL DEFAULT 0,
        updated_at_ms INTEGER NOT NULL,
        PRIMARY KEY (org_id, agent_id, session_id),
        FOREIGN KEY (org_id, agent_id, session_id)
          REFERENCES platform_sessions(org_id, agent_id, session_id) ON DELETE RESTRICT
      ) STRICT`);
    } finally {
      raw.close();
    }
    assert.throws(() => new RigControlPlaneAuthority(databasePath), expectCode("REGISTRY_NOT_INITIALIZED"));
  } finally {
    product.close();
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("prepare rejects unknown, archived, and cross-Agent Sessions without creating execution authority", () => {
  const { authority, product, sessions, cleanup } = fixture();
  try {
    const unknown = { ...sessions[0], sessionId: `ses_${"Z".repeat(22)}` };
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: "unknown-session",
        expectedScopeEpoch: 0,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [routeSpec(authority, "unknown", unknown)],
      }),
      expectCode("SESSION_NOT_REGISTERED"),
    );
    assert.equal(authority.getProductSession(unknown), null);
    assert.equal(authority.getSessionExecution(unknown), null);
    assert.deepEqual(authority.getScope("unknown-session"), {
      scopeId: "unknown-session",
      epoch: 0,
      state: "IDLE",
      currentBatchId: null,
    });

    const otherAgent = product.createAgent("Other Agent");
    const otherSession = product.createSession(otherAgent.agentId, "Other Session");
    const crossAgent = { ...sessions[0], sessionId: otherSession.sessionId };
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: "cross-agent-session",
        expectedScopeEpoch: 0,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [routeSpec(authority, "cross-agent", crossAgent)],
      }),
      expectCode("SESSION_NOT_REGISTERED"),
    );

    product.archiveSession(sessions[1].agentId, sessions[1].sessionId);
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: "archived-session",
        expectedScopeEpoch: 0,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [routeSpec(authority, "archived", sessions[1])],
      }),
      expectCode("SESSION_INACTIVE"),
    );
    assert.equal(authority.getSessionExecution(sessions[1])!.nextGeneration, 1);
  } finally {
    cleanup();
  }
});

test("mixed valid and invalid route batches roll back before allocating any generation", () => {
  const { authority, sessions, databasePath, cleanup } = fixture();
  try {
    const unknown = { ...sessions[0], sessionId: `ses_${"Y".repeat(22)}` };
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: "mixed-product-batch",
        expectedScopeEpoch: 0,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [routeSpec(authority, "valid", sessions[0]), routeSpec(authority, "invalid", unknown)],
      }),
      expectCode("SESSION_NOT_REGISTERED"),
    );
    assert.equal(authority.getSessionExecution(sessions[0])!.nextGeneration, 1);
    assert.equal(authority.getSessionExecution(sessions[0])!.preparedRouteId, null);
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.equal((raw.prepare("SELECT COUNT(*) AS count FROM route_batches").get() as { count: number }).count, 0);
      assert.equal((raw.prepare("SELECT COUNT(*) AS count FROM route_generations").get() as { count: number }).count, 0);
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("product archive refuses live execution markers and succeeds only after explicit retirement", () => {
  const { authority, product, sessions, cleanup } = fixture();
  try {
    activate(authority);
    assert.throws(
      () => product.archiveSession(sessions[0].agentId, sessions[0].sessionId),
      (error: unknown) =>
        error instanceof Error && "code" in error && (error as { code?: string }).code === "SESSION_BUSY",
    );
    drainAndRetire(authority);
    const archived = product.archiveSession(sessions[0].agentId, sessions[0].sessionId);
    assert.equal(archived.value.status, "ARCHIVED");
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: "after-archive",
        expectedScopeEpoch: 0,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [routeSpec(authority, "after-archive", sessions[0])],
      }),
      expectCode("SESSION_INACTIVE"),
    );
  } finally {
    cleanup();
  }
});

test("route batches use owner-only WAL state, random credentials, and atomic activation", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const second = routeSpec(authority, "two", testSession(authority, 1));
    const batch = authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "one"), second],
    });
    assert.equal(authority.getScope("fleet-spec-a").state, "PREPARING");
    assert.equal(authority.loadActiveRoutes("fleet-spec-a").length, 0);
    assert.notEqual(batch.routes[0]!.activationToken, batch.routes[1]!.activationToken);
    assert.notEqual(batch.routes[0]!.routeSecret, batch.routes[0]!.activationToken);
    assert.equal(
      authority.verifyActivationToken(batch.routes[0]!, batch.routes[0]!.activationToken),
      false,
      "a PREPARED route has no current Session binding and must return false rather than throw",
    );
    const beforeRejectedReplacement = replacementAuthoritySnapshot(databasePath, "fleet-spec-a");
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: "fleet-spec-a",
        expectedScopeEpoch: batch.scopeEpoch,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [
          routeSpec(authority, "implicit-replacement-one"),
          routeSpec(authority, "implicit-replacement-two", testSession(authority, 1)),
        ],
      }),
      expectCode("SESSION_BUSY"),
    );
    assert.deepEqual(
      replacementAuthoritySnapshot(databasePath, "fleet-spec-a"),
      beforeRejectedReplacement,
      "a PREPARING batch is never an implicit replacement loser",
    );

    const healthyRoutes = attestPreparedRoutes(authority, batch);
    const active = authority.activatePreparedRouteBatch(batch, healthyRoutes);
    assert.equal(active.length, 2, "the whole batch becomes visible in one transaction");
    assert.ok(active.every((route) => route.expiresAtMs !== null));
    assert.equal(authority.verifyActivationToken(active[0]!, active[0]!.activationToken), true);
    assert.equal(authority.verifyActivationToken(active[0]!, active[1]!.activationToken), false);

    const secondProcessView = new RigControlPlaneAuthority(databasePath);
    try {
      assert.deepEqual(
        secondProcessView.loadActiveRoutes("fleet-spec-a").map((route) => route.activationToken),
        active.map((route) => route.activationToken),
        "the owner-only control-plane DB carries the raw rig token across independent authority connections",
      );
      const journal = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
      try {
        assert.equal((journal.prepare("PRAGMA journal_mode").get() as { journal_mode: string }).journal_mode, "wal");
      } finally {
        journal.close();
      }
    } finally {
      secondProcessView.close();
    }
    assert.equal(fs.statSync(databasePath).mode & 0o777, 0o600);
    assert.equal(fs.statSync(nodePath.dirname(databasePath)).mode & 0o777, 0o700);
  } finally {
    cleanup();
  }
});

test("PREPARING abandonment requires attributed cleanup after its restore mutation is durably aborted", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const initial = authority.prepareRouteBatch({
      scopeId: "preparing-retirement",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "preparing-retirement")],
    });
    const route = initial.routes[0]!;
    const workspace = authority.getWorkspaceSession(route)!;
    const restore = authority.beginServicePreparedRouteRestore(initial, route, {
      mutationId: "restore-running-before-retirement",
      servicePrincipalId: "service:test-lifecycle",
      traceId: "trace-restore-running-before-retirement",
      leaseTtlMs: 10_000,
    });
    const beforeRetirement = replacementAuthoritySnapshot(databasePath, initial.scopeId);
    assert.throws(
      () => authority.retireScope(initial.scopeId, initial.scopeEpoch),
      expectCode("PREPARED_STARTUP_CLEANUP_REQUIRED"),
    );
    assert.throws(
      () => authority.abandonPreparedBatch({
        recoveryOperationId: "cleanup_preparing_retirement_blocked",
        servicePrincipalId: "service:test-lifecycle",
        traceId: "trace_cleanup_preparing_retirement_blocked",
        reason: "TEST_PREPARED_STARTUP_ABANDONED",
        scopeId: initial.scopeId,
        scopeEpoch: initial.scopeEpoch,
        batchId: initial.batchId,
        routes: initial.routes,
      }),
      expectCode("SESSION_BUSY"),
    );
    assert.deepEqual(
      replacementAuthoritySnapshot(databasePath, initial.scopeId),
      beforeRetirement,
      "retirement refusal must preserve the prepared batch, generation, route, and restore mutation",
    );
    authority.assertMutation(restore);

    assert.equal(authority.abortMutation(restore, "explicit restore abort before retirement"), true);
    const durableAbort = replacementAuthoritySnapshot(databasePath, initial.scopeId);
    const restoreRow = (durableAbort.mutations as readonly Record<string, unknown>[])
      .find((row) => row.turn_id === restore.turnId)!;
    assert.equal(restoreRow.status, "ABORTED");
    assert.equal(restoreRow.abort_reason, "explicit restore abort before retirement");
    assert.equal(typeof restoreRow.finished_at_ms, "number");

    const idleEpoch = cleanupPreparedBatch(authority, initial, "preparing_retirement");
    assert.deepEqual(authority.getScope(initial.scopeId), {
      scopeId: initial.scopeId,
      epoch: idleEpoch,
      state: "IDLE",
      currentBatchId: null,
    });
    const replacement = authority.prepareRouteBatch({
      scopeId: initial.scopeId,
      expectedScopeEpoch: idleEpoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "after-preparing-retirement")],
    });
    assert.equal(replacement.routes[0]!.generation, route.generation + 1);
  } finally {
    cleanup();
  }
});

test("route preparation rejects a stale completed config binding without touching the active batch", () => {
  const { authority, product, cleanup } = fixture();
  try {
    const staleSpec = routeSpec(authority, "stale-binding");
    const active = activate(authority, 0, staleSpec);
    product.ensureAgent("Authority Test Agent", {
      prompt: "new immutable configuration",
      tools: { builtins: ["read", "write", "bash"], manifests: [] },
      skills: [],
      policy: {
        tenantNetworkEgress: "none",
        credentialProjection: "none",
        privilegedExternalEffects: "none",
        agentInvocation: "none",
      },
    });
    const before = authority.getScope("fleet-spec-a");
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: "fleet-spec-a",
        expectedScopeEpoch: before.epoch,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [staleSpec],
      }),
      expectCode("ROUTE_CONFIG_STALE"),
    );
    assert.deepEqual(authority.getScope("fleet-spec-a"), before);
    assert.deepEqual(authority.loadActiveRoutes("fleet-spec-a").map((route) => route.routeId), [active.routeId]);

    const nextEpoch = drainAndRetire(authority);
    const currentSpec = routeSpec(authority, "current-binding");
    const replacement = authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: nextEpoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [currentSpec],
    });
    assert.equal(replacement.routes[0]!.configRevision, `v${currentSpec.expectedConfigVersion}:${currentSpec.expectedConfigDigest}`);
  } finally {
    cleanup();
  }
});

test("scope drain persists exact route retirement order, survives controller recovery, and retires only after cleanup", () => {
  const { authority, databasePath, cleanup } = fixture();
  let recovered: RigControlPlaneAuthority | undefined;
  try {
    const route = activate(authority);
    const workspaceBefore = authority.getWorkspaceSession(route)!;
    const drain = authority.beginScopeDrain({
      scopeId: route.scopeId,
      expectedScopeEpoch: route.scopeEpoch,
      servicePrincipalId: "service:lifecycle-owner",
      traceId: "trace-drain-exact-route",
      leaseTtlMs: 10_000,
    });
    assert.equal(authority.getScope(route.scopeId).state, "DRAINING");
    assert.equal(drain.routes.length, 1);
    const originalRetirement = drain.routes[0]!;
    assert.deepEqual(
      {
        routeId: originalRetirement.routeId,
        generation: originalRetirement.generation,
        sandboxInstanceId: originalRetirement.sandboxInstanceId,
        expectedWorkspaceRevision: originalRetirement.expectedWorkspaceRevision,
        expectedManifestId: originalRetirement.expectedManifestId,
        servicePrincipalId: originalRetirement.servicePrincipalId,
        traceId: originalRetirement.traceId,
      },
      {
        routeId: route.routeId,
        generation: route.generation,
        sandboxInstanceId: route.sandboxInstanceId,
        expectedWorkspaceRevision: workspaceBefore.revision,
        expectedManifestId: workspaceBefore.currentManifestId,
        servicePrincipalId: "service:lifecycle-owner",
        traceId: "trace-drain-exact-route",
      },
    );
    assert.throws(() => authority.renewRoute(route, 10_000), expectCode("ROUTE_NOT_CURRENT"));
    assert.throws(() => begin(authority, route, "turn-after-drain"), expectCode("ROUTE_NOT_CURRENT"));
    assert.throws(() => authority.finishScopeDrain(drain), expectCode("ROUTE_RETIREMENT_STATE"));

    const containerId = crypto.createHash("sha256").update(route.routeId).digest("hex");
    const binding = {
      containerId,
      workspaceRoot: `/controller/${route.routeId}/workspace`,
      baseImageDigest: "b".repeat(64),
    };
    assert.equal(authority.bindRouteRetirement(originalRetirement, binding).state, "BOUND");
    assert.equal(authority.bindRouteRetirement(originalRetirement, binding).state, "BOUND");
    assert.throws(
      () => authority.bindRouteRetirement(originalRetirement, { ...binding, workspaceRoot: "/different/workspace" }),
      expectCode("ROUTE_RETIREMENT_STATE"),
    );

    recovered = new RigControlPlaneAuthority(databasePath);
    assert.throws(
      () => recovered!.resumeScopeDrain({
        scopeId: route.scopeId,
        servicePrincipalId: "service:not-owner",
        leaseTtlMs: 10_000,
      }),
      expectCode("SCOPE_DRAIN_NOT_CURRENT"),
    );
    const resumed = recovered.resumeScopeDrain({
      scopeId: route.scopeId,
      servicePrincipalId: "service:lifecycle-owner",
      leaseTtlMs: 10_000,
    });
    const retirement = resumed.routes[0]!;
    assert.notEqual(resumed.leaseSecret, drain.leaseSecret);
    assert.notEqual(retirement.leaseSecret, originalRetirement.leaseSecret);
    assert.throws(
      () => authority.markRouteRetirementFrozen(originalRetirement),
      expectCode("INVALID_LEASE"),
    );
    const forgedRetirement = { ...retirement, traceId: "trace-forged-retirement" } as typeof retirement;
    assert.throws(
      () => recovered!.bindRouteRetirement(forgedRetirement, binding),
      expectCode("ROUTE_RETIREMENT_NOT_FOUND"),
    );
    assert.equal(recovered.markRouteRetirementFrozen(retirement).state, "FROZEN");
    assert.equal(recovered.markRouteRetirementFrozen(retirement).state, "FROZEN");

    const capture = recovered.beginServiceEvictionCapture(retirement, {
      mutationId: "evict-recovered-route",
      leaseTtlMs: 10_000,
    });
    assert.deepEqual(
      {
        purpose: capture.purpose,
        authorityScope: capture.authorityScope,
        targetRouteId: capture.targetRouteId,
        retirementId: capture.retirementId,
        actorId: capture.actorId,
        traceId: capture.traceId,
      },
      {
        purpose: "WORKSPACE_EVICT_CAPTURE",
        authorityScope: "SESSION",
        targetRouteId: route.routeId,
        retirementId: retirement.retirementId,
        actorId: "service:lifecycle-owner",
        traceId: "trace-drain-exact-route",
      },
    );
    recovered.beginWorkspaceCaptureOperation(capture);
    const capturedCandidate = readyWorkspaceCandidate(recovered, capture, "recovered-eviction-capture");
    recovered.finishMutation(capture, { workspaceCandidate: capturedCandidate });
    const captured = recovered.getScopeDrain(route.scopeId)!;
    assert.equal(captured.routes[0]!.state, "CAPTURED");
    assert.equal(captured.routes[0]!.capturedManifestId, capturedCandidate.manifestId);
    assert.equal(
      recovered.getSessionExecution(route)!.workspaceManifestId,
      capturedCandidate.manifestId,
      "Workspace pointer publication and CAPTURED must be visible together",
    );
    const operation = recovered.listWorkspaceOperations(route).at(-1)!;
    assert.deepEqual(
      {
        kind: operation.kind,
        state: operation.state,
        principalId: operation.principalId,
        traceId: operation.traceId,
        targetRouteId: operation.targetRouteId,
        retirementId: operation.retirementId,
      },
      {
        kind: "CAPTURE",
        state: "SUCCEEDED",
        principalId: "service:lifecycle-owner",
        traceId: "trace-drain-exact-route",
        targetRouteId: route.routeId,
        retirementId: retirement.retirementId,
      },
    );

    assert.throws(
      () => recovered!.markRouteRetirementRemoved(retirement, "f".repeat(64)),
      expectCode("ROUTE_RETIREMENT_STATE"),
    );
    assert.equal(recovered.markRouteRetirementRemoved(retirement, containerId).state, "REMOVED");
    assert.equal(recovered.markRouteRetirementRemoved(retirement, containerId).state, "REMOVED");
    assert.equal(recovered.markRouteRetirementCleaned(retirement).state, "CLEANED");
    assert.equal(recovered.markRouteRetirementCleaned(retirement).state, "CLEANED");
    assert.equal(recovered.finishScopeDrain(resumed), route.scopeEpoch + 1);
    assert.equal(recovered.finishScopeDrain(resumed), route.scopeEpoch + 1);
    assert.deepEqual(recovered.getScope(route.scopeId), {
      scopeId: route.scopeId,
      epoch: route.scopeEpoch + 1,
      state: "IDLE",
      currentBatchId: null,
    });
    const lifecycle = recovered.listScopeRouteLifecycle(route.scopeId, 1);
    assert.deepEqual(
      lifecycle.map((entry) => ({
        routeId: entry.routeId,
        generation: entry.generation,
        rigSlotId: entry.rigSlotId,
        sandboxInstanceId: entry.sandboxInstanceId,
        configRevision: entry.configRevision,
        routeState: entry.routeState,
        retirementState: entry.retirementState,
        containerId: entry.containerId,
      })),
      [{
        routeId: route.routeId,
        generation: route.generation,
        rigSlotId: route.rigSlotId ?? null,
        sandboxInstanceId: route.sandboxInstanceId,
        configRevision: route.configRevision,
        routeState: "RETIRED",
        retirementState: "CLEANED",
        containerId,
      }],
    );
    assert.throws(() => authority.finishScopeDrain(drain), expectCode("INVALID_LEASE"));
  } finally {
    recovered?.close();
    cleanup();
  }
});

test("DRAINING hard loss records no-capture outcome and retains only the committed Workspace head", () => {
  const { authority, cleanup } = fixture();
  try {
    const route = activate(authority);
    const committed = begin(authority, route, "turn-before-drain-compute-loss");
    const committedCandidate = readyWorkspaceCandidate(authority, committed, "committed-before-drain-compute-loss");
    authority.finishMutation(committed, { workspaceCandidate: committedCandidate });
    const before = authority.getSessionExecution(route)!;
    const workspaceBefore = authority.getWorkspaceSession(route)!;
    const drain = authority.beginScopeDrain({
      scopeId: route.scopeId,
      expectedScopeEpoch: route.scopeEpoch,
      servicePrincipalId: "service:lifecycle-owner",
      traceId: "trace-drain-compute-lost",
      leaseTtlMs: 10_000,
    });
    const retirement = drain.routes[0]!;
    const containerId = crypto.createHash("sha256").update(`lost:${route.routeId}`).digest("hex");
    authority.bindRouteRetirement(retirement, {
      containerId,
      workspaceRoot: `/controller/${route.routeId}/workspace`,
      baseImageDigest: "b".repeat(64),
    });
    const reason = "exact compute disappeared before eviction capture; retain committed head";
    const lostInput = {
      recoveryOperationId: "compute-loss-after-drain-1",
      servicePrincipalId: "service:compute-loss-observer",
      traceId: "trace-observed-drain-compute-loss",
      containerId,
      reason,
    } as const;
    const lost = authority.markRouteRetirementComputeLost(retirement, lostInput);
    assert.deepEqual(
      {
        state: lost.state,
        outcome: lost.outcome,
        expectedManifestId: lost.expectedManifestId,
        expectedWorkspaceRevision: lost.expectedWorkspaceRevision,
        capturedManifestId: lost.capturedManifestId,
        capturedWorkspaceRevision: lost.capturedWorkspaceRevision,
        computeLostOperationId: lost.computeLostOperationId,
        computeLostServicePrincipalId: lost.computeLostServicePrincipalId,
        computeLostTraceId: lost.computeLostTraceId,
        computeLostReason: lost.computeLostReason,
        computeLostInputDigest: lost.computeLostInputDigest,
        servicePrincipalId: lost.servicePrincipalId,
        traceId: lost.traceId,
      },
      {
        state: "COMPUTE_LOST",
        outcome: "COMPUTE_LOST",
        expectedManifestId: committedCandidate.manifestId,
        expectedWorkspaceRevision: workspaceBefore.revision,
        capturedManifestId: null,
        capturedWorkspaceRevision: null,
        computeLostOperationId: lostInput.recoveryOperationId,
        computeLostServicePrincipalId: lostInput.servicePrincipalId,
        computeLostTraceId: lostInput.traceId,
        computeLostReason: reason,
        computeLostInputDigest: lost.computeLostInputDigest,
        servicePrincipalId: "service:lifecycle-owner",
        traceId: "trace-drain-compute-lost",
      },
    );
    assert.match(lost.computeLostInputDigest!, /^[a-f0-9]{64}$/);
    assert.equal(typeof lost.computeLostAtMs, "number");
    assert.equal(
      authority.markRouteRetirementComputeLost(retirement, lostInput).state,
      "COMPUTE_LOST",
    );
    assert.throws(
      () => authority.markRouteRetirementComputeLost(retirement, {
        ...lostInput,
        servicePrincipalId: "service:different-compute-loss-observer",
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.markRouteRetirementComputeLost(retirement, {
        ...lostInput,
        traceId: "trace-different-observation",
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.markRouteRetirementComputeLost(retirement, {
        ...lostInput,
        recoveryOperationId: "compute-loss-second-claim",
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.beginServiceEvictionCapture(retirement, {
        mutationId: "capture-after-compute-loss",
        leaseTtlMs: 10_000,
      }),
      expectCode("ROUTE_RETIREMENT_STATE"),
    );
    assert.equal(authority.markRouteRetirementRemoved(retirement, containerId).state, "REMOVED");
    const cleaned = authority.markRouteRetirementCleaned(retirement);
    assert.equal(cleaned.state, "CLEANED");
    assert.equal(authority.finishScopeDrain(drain), route.scopeEpoch + 1);
    assert.deepEqual(
      authority.markRouteRetirementComputeLost(retirement, lostInput),
      cleaned,
      "terminal exact replay must return the retained immutable receipt after finishScopeDrain",
    );
    assert.throws(
      () => authority.markRouteRetirementComputeLost(retirement, {
        ...lostInput,
        reason: `${reason}; forged terminal rewrite`,
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
      "terminal replay with a different input digest must conflict",
    );
    const after = authority.getSessionExecution(route)!;
    assert.equal(after.currentRouteId, null);
    assert.equal(after.currentGeneration, null);
    assert.equal(after.workspaceManifestId, committedCandidate.manifestId);
    assert.equal(after.revision, before.revision);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "RETIRED");
  } finally {
    cleanup();
  }
});

test("compute-loss recovery operation ids cannot be reused across two routes in one scope", () => {
  const { authority, cleanup } = fixture();
  try {
    const scopeId = "compute-loss-operation-scope";
    const batch = authority.prepareRouteBatch({
      scopeId,
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "compute-loss-route-a", testSession(authority, 0)),
        routeSpec(authority, "compute-loss-route-b", testSession(authority, 1)),
      ],
    });
    const routes = authority.activatePreparedRouteBatch(batch, attestPreparedRoutes(authority, batch));
    const drain = authority.beginScopeDrain({
      scopeId,
      expectedScopeEpoch: routes[0]!.scopeEpoch,
      servicePrincipalId: "service:lifecycle-owner",
      traceId: "trace-compute-loss-operation-scope",
      leaseTtlMs: 10_000,
    });
    const byRoute = new Map(drain.routes.map((retirement) => [retirement.routeId, retirement]));
    const [routeA, routeB] = routes;
    const retirementA = byRoute.get(routeA!.routeId)!;
    const retirementB = byRoute.get(routeB!.routeId)!;
    const containerA = crypto.createHash("sha256").update(`loss-a:${routeA!.routeId}`).digest("hex");
    const containerB = crypto.createHash("sha256").update(`loss-b:${routeB!.routeId}`).digest("hex");
    authority.bindRouteRetirement(retirementA, {
      containerId: containerA,
      workspaceRoot: `/controller/${routeA!.routeId}/workspace`,
      baseImageDigest: "b".repeat(64),
    });
    authority.bindRouteRetirement(retirementB, {
      containerId: containerB,
      workspaceRoot: `/controller/${routeB!.routeId}/workspace`,
      baseImageDigest: "b".repeat(64),
    });
    const recoveryOperationId = "compute-loss-operation-shared-negative";
    assert.equal(authority.markRouteRetirementComputeLost(retirementA, {
      recoveryOperationId,
      servicePrincipalId: "service:compute-loss-observer-a",
      traceId: "trace-compute-loss-observer-a",
      containerId: containerA,
      reason: "route A exact compute disappeared",
    }).state, "COMPUTE_LOST");
    const retirementBBefore = authority.getScopeDrain(scopeId)!.routes
      .find((candidate) => candidate.retirementId === retirementB.retirementId)!;
    const executionBBefore = authority.getSessionExecution(routeB!)!;
    const workspaceBBefore = authority.getWorkspaceSession(routeB!)!;
    assert.throws(
      () => authority.markRouteRetirementComputeLost(retirementB, {
        recoveryOperationId,
        servicePrincipalId: "service:compute-loss-observer-b",
        traceId: "trace-compute-loss-observer-b",
        containerId: containerB,
        reason: "route B must not reuse route A recovery identity",
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.deepEqual(
      authority.getScopeDrain(scopeId)!.routes
        .find((candidate) => candidate.retirementId === retirementB.retirementId),
      retirementBBefore,
    );
    assert.deepEqual(authority.getSessionExecution(routeB!), executionBBefore);
    assert.deepEqual(authority.getWorkspaceSession(routeB!), workspaceBBefore);
  } finally {
    cleanup();
  }
});

test("raw SQL cannot rewrite, delete, skip, or reverse retained drain authority while same-state lease renewal remains legal", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const route = activate(authority);
    const initialDrain = authority.beginScopeDrain({
      scopeId: route.scopeId,
      expectedScopeEpoch: route.scopeEpoch,
      servicePrincipalId: "service:lifecycle-owner",
      traceId: "trace-drain-trigger-proof",
      leaseTtlMs: 10_000,
    });
    const drain = authority.resumeScopeDrain({
      scopeId: route.scopeId,
      servicePrincipalId: "service:lifecycle-owner",
      leaseTtlMs: 10_000,
    });
    assert.notEqual(drain.leaseSecret, initialDrain.leaseSecret, "scope same-state renewal did not rotate its lease");
    assert.notEqual(
      drain.routes[0]!.leaseSecret,
      initialDrain.routes[0]!.leaseSecret,
      "retirement same-state renewal did not rotate its lease",
    );
    const retirement = drain.routes[0]!;
    const raw = new (awaitableDatabaseSync())(databasePath);
    try {
      assert.throws(
        () => raw.prepare("UPDATE scope_drains SET trace_id = ? WHERE drain_id = ?")
          .run("trace-forged-drain", drain.drainId),
        /Scope drain identity is immutable/,
      );
      assert.throws(
        () => raw.prepare("UPDATE route_retirements SET sandbox_instance_id = ? WHERE retirement_id = ?")
          .run("sandbox_forged_retirement", retirement.retirementId),
        /Route retirement identity is immutable/,
      );
      assert.throws(
        () => raw.prepare("UPDATE route_retirements SET state = 'FROZEN' WHERE retirement_id = ?")
          .run(retirement.retirementId),
        /Route retirement transition is not monotonic/,
      );
      assert.throws(
        () => raw.prepare(`UPDATE route_retirements
                           SET updated_at_ms = updated_at_ms - 1
                           WHERE retirement_id = ?`)
          .run(retirement.retirementId),
        /Route retirement updated_at is monotonic/,
      );
      assert.throws(
        () => raw.prepare("DELETE FROM route_retirements WHERE retirement_id = ?")
          .run(retirement.retirementId),
        /Route retirements are retained/,
      );
      assert.throws(
        () => raw.prepare("DELETE FROM scope_drains WHERE drain_id = ?").run(drain.drainId),
        /Scope drains are retained/,
      );
    } finally {
      raw.close();
    }

    const containerId = crypto.createHash("sha256").update(`trigger-proof:${route.routeId}`).digest("hex");
    authority.bindRouteRetirement(retirement, {
      containerId,
      workspaceRoot: `/controller/${route.routeId}/workspace`,
      baseImageDigest: "b".repeat(64),
    });
    authority.markRouteRetirementFrozen(retirement);
    const backward = new (awaitableDatabaseSync())(databasePath);
    try {
      assert.throws(
        () => backward.prepare("UPDATE route_retirements SET state = 'BOUND' WHERE retirement_id = ?")
          .run(retirement.retirementId),
        /Route retirement transition is not monotonic/,
      );
    } finally {
      backward.close();
    }

    authority.markRouteRetirementComputeLost(retirement, {
      recoveryOperationId: "compute-loss-trigger-proof",
      servicePrincipalId: "service:compute-loss-observer",
      traceId: "trace-compute-loss-trigger-proof",
      containerId,
      reason: "terminalize raw SQL trigger proof without capturing synthetic bytes",
    });
    const computeLossAudit = new (awaitableDatabaseSync())(databasePath);
    try {
      const receiptBefore = computeLossAudit.prepare(`SELECT compute_lost_service_principal_id,
          compute_lost_trace_id, compute_lost_reason, compute_lost_input_digest, compute_lost_at_ms
        FROM route_retirements WHERE retirement_id = ?`).get(retirement.retirementId);
      for (const statement of [
        "UPDATE route_retirements SET compute_lost_service_principal_id = 'service:forged' WHERE retirement_id = ?",
        "UPDATE route_retirements SET compute_lost_trace_id = 'trace-forged' WHERE retirement_id = ?",
        "UPDATE route_retirements SET compute_lost_reason = 'forged reason' WHERE retirement_id = ?",
        `UPDATE route_retirements SET compute_lost_input_digest = '${"f".repeat(64)}' WHERE retirement_id = ?`,
        "UPDATE route_retirements SET compute_lost_at_ms = compute_lost_at_ms + 1 WHERE retirement_id = ?",
      ]) {
        assert.throws(
          () => computeLossAudit.prepare(statement).run(retirement.retirementId),
          /Route retirement compute-loss receipt is immutable/,
        );
      }
      assert.deepEqual(
        computeLossAudit.prepare(`SELECT compute_lost_service_principal_id,
            compute_lost_trace_id, compute_lost_reason, compute_lost_input_digest, compute_lost_at_ms
          FROM route_retirements WHERE retirement_id = ?`).get(retirement.retirementId),
        receiptBefore,
      );
    } finally {
      computeLossAudit.close();
    }
    authority.markRouteRetirementRemoved(retirement, containerId);
    authority.markRouteRetirementCleaned(retirement);
    const terminalReadyDrain = authority.resumeScopeDrain({
      scopeId: route.scopeId,
      servicePrincipalId: "service:lifecycle-owner",
      leaseTtlMs: 10_000,
    });
    assert.notEqual(
      terminalReadyDrain.routes[0]!.leaseSecret,
      retirement.leaseSecret,
      "a CLEANED retirement must remain renewable until its parent scope drain finishes",
    );
    assert.equal(authority.getScopeDrain(route.scopeId)?.routes[0]?.state, "CLEANED");
    authority.finishScopeDrain(terminalReadyDrain);
    const terminalBackward = new (awaitableDatabaseSync())(databasePath);
    try {
      assert.throws(
        () => terminalBackward.prepare("UPDATE scope_drains SET state = 'DRAINING' WHERE drain_id = ?")
          .run(drain.drainId),
        /Scope drain transition is not monotonic/,
      );
      assert.throws(
        () => terminalBackward.prepare("UPDATE route_retirements SET state = 'REMOVED' WHERE retirement_id = ?")
          .run(retirement.retirementId),
        /Route retirement is immutable after its scope drain retires/,
      );
      assert.throws(
        () => terminalBackward.prepare(`UPDATE scope_drains
                                         SET lease_expires_at_ms = lease_expires_at_ms + 1
                                         WHERE drain_id = ?`)
          .run(drain.drainId),
        /Retired scope drain lease is immutable/,
      );
      assert.throws(
        () => terminalBackward.prepare(`UPDATE route_retirements
                                         SET lease_expires_at_ms = lease_expires_at_ms + 1
                                         WHERE retirement_id = ?`)
          .run(retirement.retirementId),
        /Route retirement is immutable after its scope drain retires/,
      );
      assert.throws(
        () => terminalBackward.prepare(`UPDATE route_retirements
                                         SET updated_at_ms = updated_at_ms + 1
                                         WHERE retirement_id = ?`)
          .run(retirement.retirementId),
        /Route retirement is immutable after its scope drain retires/,
      );
      assert.throws(
        () => terminalBackward.prepare(`UPDATE route_retirements
                                         SET updated_at_ms = updated_at_ms
                                         WHERE retirement_id = ?`)
          .run(retirement.retirementId),
        /Route retirement is immutable after its scope drain retires/,
      );
    } finally {
      terminalBackward.close();
    }
  } finally {
    cleanup();
  }
});

test("the common authority writer rejects replacement of retained recovery and unreferenced retirement rows", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const recoveredRoute = activate(authority, 0, routeSpec(authority, "replace-recovery"));
    begin(authority, recoveredRoute, "turn-replace-recovery");
    const recoveryIdentity = controllerCrashRouteIdentity(authority, recoveredRoute);
    assert.notEqual(recoveryIdentity.allocatedContainerId, null);
    const recovery = authority.recoverRouteAfterControllerCrash({
      ...recoveryIdentity,
      recoveryOperationId: "recovery-replace-proof",
      servicePrincipalId: "service:replacement-proof",
      traceId: "trace-replacement-proof",
    });

    const scope = authority.getScope(recoveredRoute.scopeId);
    const nextBatch = authority.prepareRouteBatch({
      scopeId: recoveredRoute.scopeId,
      expectedScopeEpoch: scope.epoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "replace-retirement-a", testSession(authority, 0)),
        routeSpec(authority, "replace-retirement-b", testSession(authority, 1)),
      ],
    });
    const activeRoutes = authority.activatePreparedRouteBatch(nextBatch, attestPreparedRoutes(authority, nextBatch));
    const drain = authority.beginScopeDrain({
      scopeId: recoveredRoute.scopeId,
      expectedScopeEpoch: activeRoutes[0]!.scopeEpoch,
      servicePrincipalId: "service:replacement-proof",
      traceId: "trace-unreferenced-retirement-proof",
      leaseTtlMs: 10_000,
    });
    assert.equal(drain.routes.length, 2);

    const database = openControlPlaneWriterDatabase(databasePath);
    try {
      assert.equal(
        (database.prepare("PRAGMA foreign_keys").get() as { foreign_keys: number }).foreign_keys,
        1,
      );
      assert.equal(
        (database.prepare("PRAGMA recursive_triggers").get() as { recursive_triggers: number }).recursive_triggers,
        1,
      );
      assert.equal(
        (database.prepare("PRAGMA query_only").get() as { query_only: number }).query_only,
        0,
      );

      const recoveryBefore = database
        .prepare("SELECT * FROM controller_crash_route_recoveries WHERE recovery_operation_id = ?")
        .get(recovery.recoveryOperationId) as RawSqlRow;
      for (const verb of ["INSERT OR REPLACE", "REPLACE"] as const) {
        const replacement = replacementSql(
          "controller_crash_route_recoveries",
          verb,
          recoveryBefore,
          { trace_id: `trace-forged-by-${verb.toLowerCase().replaceAll(" ", "-")}` },
        );
        assert.throws(
          () => database.prepare(replacement.sql).run(...replacement.values),
          /Controller crash recovery audit rows are retained/,
        );
        assert.deepEqual(
          database.prepare("SELECT * FROM controller_crash_route_recoveries WHERE recovery_operation_id = ?")
            .get(recovery.recoveryOperationId),
          recoveryBefore,
        );
        assertNoForeignKeyViolations(database);
      }

      const retirement = drain.routes[0]!;
      const retirementBefore = database
        .prepare("SELECT * FROM route_retirements WHERE retirement_id = ?")
        .get(retirement.retirementId) as RawSqlRow;
      const childReferenceCount = (database.prepare(`SELECT
          (SELECT COUNT(*) FROM mutations WHERE retirement_id = ?) +
          (SELECT COUNT(*) FROM controller_crash_route_recoveries WHERE retirement_id = ?) +
          (SELECT COUNT(*) FROM workspace_operations WHERE retirement_id = ?) AS count`)
        .get(retirement.retirementId, retirement.retirementId, retirement.retirementId) as { count: number }).count;
      assert.equal(childReferenceCount, 0, "the retirement replacement proof requires no child FK backstop");
      for (const verb of ["INSERT OR REPLACE", "REPLACE"] as const) {
        const replacement = replacementSql(
          "route_retirements",
          verb,
          retirementBefore,
          { trace_id: `trace-forged-by-${verb.toLowerCase().replaceAll(" ", "-")}` },
        );
        assert.throws(
          () => database.prepare(replacement.sql).run(...replacement.values),
          /Route retirements are retained/,
        );
        assert.deepEqual(
          database.prepare("SELECT * FROM route_retirements WHERE retirement_id = ?")
            .get(retirement.retirementId),
          retirementBefore,
        );
        assertNoForeignKeyViolations(database);
      }

      const allRetirementsBefore = database
        .prepare("SELECT * FROM route_retirements WHERE drain_id = ? ORDER BY retirement_id")
        .all(drain.drainId);
      assert.throws(
        () => database.prepare(`UPDATE OR REPLACE route_retirements SET route_id = ? WHERE retirement_id = ?`)
          .run(drain.routes[1]!.routeId, retirement.retirementId),
        /Route retirement identity is immutable/,
      );
      assert.deepEqual(
        database.prepare("SELECT * FROM route_retirements WHERE drain_id = ? ORDER BY retirement_id")
          .all(drain.drainId),
        allRetirementsBefore,
      );
      assertNoForeignKeyViolations(database);
    } finally {
      database.close();
    }
  } finally {
    cleanup();
  }
});

test("offline fencing freezes every BOUND or FROZEN retirement before raw SQL can forge compute loss", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const scopeId = "offline-fence-retirement-freeze";
    const batch = authority.prepareRouteBatch({
      scopeId,
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "offline-bound", testSession(authority, 0)),
        routeSpec(authority, "offline-frozen", testSession(authority, 1)),
      ],
    });
    const routes = authority.activatePreparedRouteBatch(batch, attestPreparedRoutes(authority, batch));
    const drain = authority.beginScopeDrain({
      scopeId,
      expectedScopeEpoch: routes[0]!.scopeEpoch,
      servicePrincipalId: "service:offline-fence-owner",
      traceId: "trace-offline-fence-owner",
      leaseTtlMs: 10_000,
    });
    for (const [index, retirement] of drain.routes.entries()) {
      authority.bindRouteRetirement(retirement, {
        containerId: crypto.createHash("sha256").update(`offline:${retirement.routeId}`).digest("hex"),
        workspaceRoot: `/controller/${retirement.routeId}/workspace`,
        baseImageDigest: "b".repeat(64),
      });
      if (index === 1) authority.markRouteRetirementFrozen(retirement);
    }
    assert.deepEqual(
      authority.getScopeDrain(scopeId)!.routes.map((retirement) => retirement.state).sort(),
      ["BOUND", "FROZEN"],
    );

    assert.deepEqual(fenceRestoredControlPlane(databasePath), {
      previousDeploymentEpoch: 1,
      deploymentEpoch: 2,
    });
    const raw = new (awaitableDatabaseSync())(databasePath);
    try {
      const before = raw.prepare(`SELECT retirement_id, state, outcome, compute_lost_operation_id,
          compute_lost_service_principal_id, compute_lost_trace_id, compute_lost_reason,
          compute_lost_input_digest, compute_lost_at_ms, updated_at_ms
        FROM route_retirements WHERE drain_id = ? ORDER BY route_id`).all(drain.drainId);
      assert.deepEqual(before.map((row) => (row as { state: string }).state).sort(), ["BOUND", "FROZEN"]);
      assert.equal(
        (raw.prepare("SELECT state FROM scope_drains WHERE drain_id = ?").get(drain.drainId) as { state: string }).state,
        "RETIRED",
      );
      assert.deepEqual(
        raw.prepare("SELECT state FROM route_generations WHERE batch_id = ? ORDER BY route_id").all(batch.batchId)
          .map((row) => (row as { state: string }).state),
        ["EXPIRED", "EXPIRED"],
      );
      for (const [index, retirement] of drain.routes.entries()) {
        assert.throws(
          () => raw.prepare(`UPDATE route_retirements
              SET state = 'COMPUTE_LOST', outcome = 'COMPUTE_LOST',
                  compute_lost_operation_id = ?, compute_lost_service_principal_id = ?,
                  compute_lost_trace_id = ?, compute_lost_reason = ?,
                  compute_lost_input_digest = ?, compute_lost_at_ms = ?, updated_at_ms = updated_at_ms + 1
              WHERE retirement_id = ?`).run(
            `offline-forged-compute-loss-${index}`,
            "service:offline-forger",
            `trace-offline-forger-${index}`,
            "offline restore must not acquire physical-loss authority",
            "e".repeat(64),
            Date.now(),
            retirement.retirementId,
          ),
          /Route retirement is immutable after its scope drain retires/,
        );
      }
      assert.deepEqual(
        raw.prepare(`SELECT retirement_id, state, outcome, compute_lost_operation_id,
            compute_lost_service_principal_id, compute_lost_trace_id, compute_lost_reason,
            compute_lost_input_digest, compute_lost_at_ms, updated_at_ms
          FROM route_retirements WHERE drain_id = ? ORDER BY route_id`).all(drain.drainId),
        before,
      );
      assert.equal(routes.length, 2);
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("immutable startup attestation survives current-config drift and DRAINING recovery", () => {
  const { authority, product, cleanup } = fixture();
  try {
    const route = activate(authority, 0, routeSpec(authority, "attestation-draining"));
    const attestation = authority.getPreparedRouteStartupAttestation(route.routeId)!;
    assert.equal(attestation.state, "ACTIVE");
    assert.equal(attestation.batchMemberOrdinal, 0);
    assert.equal(attestation.expectedWorkspaceManifestId, route.expectedWorkspaceManifestId);
    assert.equal(attestation.expectedWorkspaceRevision, route.expectedWorkspaceRevision);
    assert.deepEqual(attestation.bindMounts, [
      { source: route.bootstrapRef, destination: "/rig-token", mode: "rw" },
      { source: route.skillsMountSource, destination: "/skills-src", mode: "ro" },
      { source: route.workspaceMountSource, destination: "/sessions/one", mode: "rw" },
    ]);
    assert.deepEqual(attestation.publishedPorts, [{
      hostIp: "127.0.0.1",
      hostPort: route.hostPort,
      guestPort: 9090,
      protocol: "tcp",
    }]);
    product.ensureAgent("Authority Test Agent", {
      prompt: "new configuration after the old generation became active",
      tools: { builtins: ["read", "write", "bash"], manifests: [] },
      skills: [],
      policy: {
        tenantNetworkEgress: "none",
        credentialProjection: "none",
        privilegedExternalEffects: "none",
        agentInvocation: "none",
      },
    });
    assert.deepEqual(authority.getPreparedRouteStartupAttestation(route.routeId), attestation);
    authority.beginScopeDrain({
      scopeId: route.scopeId,
      expectedScopeEpoch: route.scopeEpoch,
      servicePrincipalId: "service:attestation-recovery",
      traceId: "trace-attestation-draining",
      leaseTtlMs: 10_000,
    });
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "DRAINING");
    assert.deepEqual(
      authority.getPreparedRouteStartupAttestation(route.routeId),
      attestation,
      "DRAINING cleanup consumes the retained old-generation facts rather than current Agent config",
    );
  } finally {
    cleanup();
  }
});

test("immutable startup attestation remains available after route expiry", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const route = activate(authority, 0, routeSpec(authority, "attestation-expired"));
    const attestation = authority.getPreparedRouteStartupAttestation(route.routeId)!;
    const writer = new (awaitableDatabaseSync())(databasePath);
    try {
      writer.prepare("UPDATE route_generations SET expires_at_ms = 0 WHERE route_id = ?").run(route.routeId);
      writer.prepare(
        "UPDATE platform_session_execution SET current_route_expires_at_ms = 0 WHERE current_route_id = ?",
      ).run(route.routeId);
    } finally {
      writer.close();
    }
    assert.deepEqual(authority.loadActiveRoutes(route.scopeId), []);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "EXPIRED");
    assert.deepEqual(authority.getPreparedRouteStartupAttestation(route.routeId), attestation);
  } finally {
    cleanup();
  }
});

test("route-less Workspace Admin blocks cross-process preparation without one authority-byte change", () => {
  for (const purpose of ["WORKSPACE_RESTORE", "WORKSPACE_UPLOAD"] as const) {
    const { authority, product, databasePath, cleanup } = fixture();
    try {
      const session = testSession(authority);
      const initialWorkspace = authority.getWorkspaceSession(session)!;
      assert.deepEqual(authority.getScope("fleet-spec-a"), {
        scopeId: "fleet-spec-a",
        epoch: 0,
        state: "IDLE",
        currentBatchId: null,
      });
      assert.equal(initialWorkspace.revision, 0);
      assert.equal(initialWorkspace.currentManifestId, null);
      const assertion = purpose === "WORKSPACE_UPLOAD"
        ? product.authorizeSessionUpload(session.agentId, session.sessionId)
        : product.authorizeSessionRestore(session.agentId, session.sessionId);
      const mutation = authority.beginSessionAdminMutation(session, {
        mutationId: `idle-${purpose.toLowerCase()}`,
        purpose,
        actorAssertionId: assertion.actorAssertionId,
        expectedWorkspaceRevision: initialWorkspace.revision,
        expectedManifestId: initialWorkspace.currentManifestId,
        leaseTtlMs: 10_000,
      });
      assert.equal(mutation.authorityScope, "SESSION");
      assert.equal(mutation.routeId, null);
      assert.equal(mutation.generation, null);
      assert.deepEqual(
        authority.listWorkspaceOperations(session)
          .filter((operation) => operation.mutationId === mutation.turnId)
          .map((operation) => [operation.kind, operation.state]),
        [[purpose === "WORKSPACE_UPLOAD" ? "UPLOAD" : "RESTORE", "RUNNING"]],
      );

      const preparation = {
        scopeId: "fleet-spec-a",
        expectedScopeEpoch: 0,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [routeSpec(authority, `idle-${purpose.toLowerCase()}-blocked`)],
      } as const;
      const before = authorityContentSnapshotBytes(databasePath);
      assert.deepEqual(
        prepareRouteBatchInChild(databasePath, preparation),
        {
          ok: false,
          code: "SESSION_BUSY",
          message: `AuthorityError: Session already has running mutation ${mutation.turnId}`,
        },
      );
      assert.equal(
        Buffer.compare(authorityContentSnapshotBytes(databasePath), before),
        0,
        "the rejected child-process prepare changed logical authority bytes",
      );
      assert.deepEqual(authority.getScope("fleet-spec-a"), {
        scopeId: "fleet-spec-a",
        epoch: 0,
        state: "IDLE",
        currentBatchId: null,
      });

      let uploaded: WorkspaceCandidateClaim | null = null;
      if (purpose === "WORKSPACE_UPLOAD") {
        uploaded = readyWorkspaceCandidate(authority, mutation, "idle-route-less-upload");
        authority.finishMutation(mutation, { workspaceCandidate: uploaded });
      } else {
        const plan = authority.planWorkspaceRestore(mutation);
        assert.equal(plan.kind, "CLEAN");
        authority.finishMutation(mutation, { workspaceRestore: plan });
      }
      assert.deepEqual(
        authority.listWorkspaceOperations(session)
          .filter((operation) => operation.mutationId === mutation.turnId)
          .map((operation) => [operation.kind, operation.state]),
        [[purpose === "WORKSPACE_UPLOAD" ? "UPLOAD" : "RESTORE", "SUCCEEDED"]],
      );

      const workspaceBeforePreparation = authority.getWorkspaceSession(session)!;
      const batch = authority.prepareRouteBatch(preparation);
      const prepared = batch.routes[0]!;
      assert.equal(prepared.expectedWorkspaceRevision, workspaceBeforePreparation.revision);
      assert.equal(prepared.expectedWorkspaceManifestId, workspaceBeforePreparation.currentManifestId);
      const restore = authority.beginServicePreparedRouteRestore(batch, prepared, {
        mutationId: `prepared-after-${purpose.toLowerCase()}`,
        servicePrincipalId: "service:test-lifecycle",
        traceId: `trace-prepared-after-${purpose.toLowerCase()}`,
        leaseTtlMs: 10_000,
      });
      const restorePlan = authority.planWorkspaceRestore(restore);
      assert.equal(restorePlan.kind, uploaded === null ? "CLEAN" : "BUNDLE");
      if (restorePlan.kind === "BUNDLE") {
        assert.equal(restorePlan.manifestId, uploaded!.manifestId);
        assert.equal(restorePlan.bundleDigest, uploaded!.bundleDigest);
      }
      authority.finishMutation(restore, { workspaceRestore: restorePlan });
      assert.equal(authority.getRouteLifecycle(prepared.routeId)!.startupState, "INTENDED");

      const allocated = authority.recordPreparedRouteAllocated(batch, prepared, {
        ...preparedPhysicalAttestation(prepared, false),
        healthTtlMs: 5_000,
      });
      assert.equal(allocated.routeId, prepared.routeId);
      assert.equal(authority.getRouteLifecycle(prepared.routeId)!.startupState, "ALLOCATED");
      const healthy = authority.recordPreparedRouteHealthy(batch, prepared, preparedHealthAttestation(prepared));
      assert.equal(healthy.routeId, prepared.routeId);
      assert.equal(authority.getRouteLifecycle(prepared.routeId)!.startupState, "HEALTHY");
      const [active] = authority.activatePreparedRouteBatch(batch, [healthy]);
      assert.equal(active!.routeId, prepared.routeId);
      assert.equal(authority.getRouteLifecycle(prepared.routeId)!.startupState, "ACTIVE");
      assert.equal(authority.getSessionExecution(session)!.currentRouteId, prepared.routeId);
      assert.equal(
        authority.getWorkspaceSession(session)!.currentManifestId,
        uploaded?.manifestId ?? null,
        "exact prepared restore and activation must preserve the terminal route-less Workspace result",
      );
    } finally {
      cleanup();
    }
  }
});

test("prepared activation requires exact restore, ALLOCATED, and authenticated HEALTHY receipts", () => {
  const { authority, product, databasePath, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "prepared-attestation")],
    });
    const route = batch.routes[0]!;
    const resolvedConfiguration = PRODUCT_BY_SESSION.get(sessionMapKey(route))!
      .resolveCurrentConfigurationAssets(route.agentId);
    assert.equal(route.configVersion, resolvedConfiguration.configVersion);
    assert.equal(route.configDigest, resolvedConfiguration.configDigest);
    assert.equal(route.resolvedBundleDigest, resolvedConfiguration.resolvedBundleDigest);
    const workspace = authority.getWorkspaceSession(route)!;
    assert.throws(() => authority.activatePreparedRouteBatch(batch, []), expectCode("PREPARED_STARTUP_STATE"));
    assert.throws(
      () => authority.beginServiceSessionAdminMutation(route, {
        mutationId: "ordinary-prepared-restore",
        purpose: "WORKSPACE_RESTORE",
        servicePrincipalId: "service:not-prepared-authority",
        traceId: "trace-ordinary-prepared-restore",
        expectedWorkspaceRevision: workspace.revision,
        expectedManifestId: workspace.currentManifestId,
        leaseTtlMs: 10_000,
      }),
      expectCode("PREPARED_RESTORE_REQUIRED"),
    );
    assert.throws(
      () => authority.beginServiceSessionAdminMutation(route, {
        mutationId: "ordinary-prepared-expire",
        purpose: "WORKSPACE_EXPIRE",
        servicePrincipalId: "service:not-prepared-authority",
        traceId: "trace-ordinary-prepared-expire",
        expectedWorkspaceRevision: workspace.revision,
        expectedManifestId: workspace.currentManifestId,
        leaseTtlMs: 10_000,
      }),
      expectCode("SESSION_BUSY"),
    );
    const uploadAssertion = product.authorizeSessionUpload(route.agentId, route.sessionId);
    assert.throws(
      () => authority.beginSessionAdminMutation(route, {
        mutationId: "ordinary-prepared-upload",
        purpose: "WORKSPACE_UPLOAD",
        actorAssertionId: uploadAssertion.actorAssertionId,
        expectedWorkspaceRevision: workspace.revision,
        expectedManifestId: workspace.currentManifestId,
        leaseTtlMs: 10_000,
      }),
      expectCode("SESSION_BUSY"),
    );

    const restore = authority.beginServicePreparedRouteRestore(batch, route, {
      mutationId: "exact-prepared-restore",
      servicePrincipalId: "service:lifecycle-owner",
      traceId: "trace-exact-prepared-restore",
      leaseTtlMs: 10_000,
    });
    const plan = authority.planWorkspaceRestore(restore);
    authority.finishMutation(restore, { workspaceRestore: plan });
    const restoreOperation = authority.listWorkspaceOperations(route).at(-1)!;
    assert.equal(restoreOperation.targetRouteId, route.routeId);
    assert.equal(restoreOperation.retirementId, null);
    assert.throws(() => authority.activatePreparedRouteBatch(batch, []), expectCode("PREPARED_STARTUP_STATE"));
    const physical = { ...preparedPhysicalAttestation(route, false), containerId: "c".repeat(64) };
    assert.throws(
      () => authority.recordPreparedRouteAllocated(
        batch,
        { ...route, routeId: "route_not_exact" } as RouteCredential,
        { ...physical, healthTtlMs: 5_000 },
      ),
      expectCode("STARTUP_ROUTE_NOT_CURRENT"),
    );
    const physicalWithUnrelatedEmptyLabels = {
      ...physical,
      platformLabels: {
        ...physical.platformLabels,
        "org.opencontainers.image.title": "",
        "com.example.empty": "",
      },
    };
    const allocated = authority.recordPreparedRouteAllocated(batch, route, {
      ...physicalWithUnrelatedEmptyLabels,
      healthTtlMs: 5_000,
    });
    assert.equal(allocated.routeId, route.routeId);
    assert.deepEqual(
      authority.recordPreparedRouteAllocated(batch, route, { ...physical, healthTtlMs: 5_000 }),
      allocated,
    );
    assert.throws(
      () => authority.recordPreparedRouteAllocated(batch, route, {
        ...physical,
        containerId: "d".repeat(64),
        healthTtlMs: 5_000,
      }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );
    assert.throws(() => authority.activatePreparedRouteBatch(batch, []), expectCode("PREPARED_STARTUP_STATE"));
    const healthyInput = {
      ...physical,
      observedRunning: true,
      authenticated: true as const,
      observation: {
        root: "/",
        openat2ResolveSupported: true,
        kernel: "test-kernel",
        isolated: true,
        networkIsolated: true,
        tenantExecHardened: true,
      },
    };
    const healthy = authority.recordPreparedRouteHealthy(batch, route, healthyInput);
    assert.deepEqual(authority.recordPreparedRouteHealthy(batch, route, healthyInput), healthy);
    assert.throws(
      () => authority.recordPreparedRouteHealthy(batch, route, {
        ...healthyInput,
        publishedPorts: [{ ...healthyInput.publishedPorts[0]!, hostPort: route.hostPort + 1 }],
      }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );

    const raw = new (awaitableDatabaseSync())(databasePath);
    try {
      raw.prepare(`UPDATE workspace_session_state SET revision = revision + 1
                   WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .run(route.orgId, route.agentId, route.sessionId);
    } finally {
      raw.close();
    }
    assert.throws(() => authority.activatePreparedRouteBatch(batch, [healthy]), expectCode("PREPARED_STARTUP_STATE"));
    const repair = new (awaitableDatabaseSync())(databasePath);
    try {
      repair.prepare(`UPDATE workspace_session_state SET revision = revision - 1
                      WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .run(route.orgId, route.agentId, route.sessionId);
    } finally {
      repair.close();
    }
    const [active] = authority.activatePreparedRouteBatch(batch, [healthy]);
    assert.equal(active!.routeId, route.routeId);

    const activeWorkspace = authority.getWorkspaceSession(active!)!;
    const activeUploadAssertion = product.authorizeSessionUpload(active!.agentId, active!.sessionId);
    assert.throws(
      () => authority.beginSessionAdminMutation(active!, {
        mutationId: "ordinary-active-upload",
        purpose: "WORKSPACE_UPLOAD",
        actorAssertionId: activeUploadAssertion.actorAssertionId,
        expectedWorkspaceRevision: activeWorkspace.revision,
        expectedManifestId: activeWorkspace.currentManifestId,
        leaseTtlMs: 10_000,
      }),
      expectCode("SESSION_BUSY"),
    );
    assert.throws(
      () => authority.beginServiceSessionAdminMutation(active!, {
        mutationId: "ordinary-active-expire",
        purpose: "WORKSPACE_EXPIRE",
        servicePrincipalId: "service:not-lifecycle",
        traceId: "trace-ordinary-active-expire",
        expectedWorkspaceRevision: activeWorkspace.revision,
        expectedManifestId: activeWorkspace.currentManifestId,
        leaseTtlMs: 10_000,
      }),
      expectCode("SESSION_BUSY"),
    );
  } finally {
    cleanup();
  }
});

test("INTENDED freezes authority-derived physical intent and ALLOCATED rejects every observed drift", () => {
  const { authority, cleanup } = fixture();
  try {
    const spec = routeSpec(authority, "strict-intent");
    const batch = authority.prepareRouteBatch({
      scopeId: "strict-intent",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [spec],
    });
    const route = batch.routes[0]!;
    const workspace = authority.getWorkspaceSession(route)!;
    const suffix = `g${route.generation}-${crypto.createHash("sha256")
      .update(`${route.routeId}\0${route.generation}\0${route.sandboxInstanceId}`)
      .digest("hex")
      .slice(0, 24)}`;
    assert.equal(route.containerName, `agent-route-${suffix}`);
    assert.equal(route.bootstrapRef, nodePath.join(spec.bootstrapBaseRoot, suffix));
    assert.equal(route.workspaceMountSource, nodePath.join(spec.workspaceBaseRoot, suffix));
    assert.equal(route.transport, `tcp://127.0.0.1:${spec.hostPort}`);
    assert.deepEqual(route.labelSet, {
      "com.agent-platform.base-image-digest": route.baseImageDigest,
      "com.agent-platform.config-digest": route.configDigest,
      "com.agent-platform.config-revision": route.configRevision,
      "com.agent-platform.config-version": String(route.configVersion),
      "com.agent-platform.fleet-owner": route.scopeId,
      "com.agent-platform.generation": String(route.generation),
      "com.agent-platform.instance": route.sandboxInstanceId,
      "com.agent-platform.resolved-bundle-digest": route.resolvedBundleDigest,
      "com.agent-platform.route-id": route.routeId,
      "com.agent-platform.slot": route.rigSlotId,
    });
    assert.equal(
      route.labelSetDigest,
      crypto.createHash("sha256").update(JSON.stringify(route.labelSet)).digest("hex"),
    );
    assert.deepEqual(authority.getPreparedRouteStartupAttestation(route.routeId), {
      ...authority.getPreparedRouteStartupAttestation(route.routeId)!,
      state: "INTENDED",
      expectedWorkspaceManifestId: workspace.currentManifestId,
      expectedWorkspaceRevision: workspace.revision,
      containerId: null,
      allocatedAtMs: null,
      healthDeadlineAtMs: null,
      healthAuthenticated: false,
      healthObservation: null,
      healthObservationDigest: null,
      healthyAtMs: null,
      cleanupReason: null,
    });

    restorePreparedRoute(authority, batch, route);
    const physical = preparedPhysicalAttestation(route, false);
    const rejectDrift = (
      candidate: PreparedRoutePhysicalAttestation,
      code: "PREPARED_STARTUP_CONFLICT" | "PREPARED_STARTUP_STATE" = "PREPARED_STARTUP_CONFLICT",
    ) => {
      assert.throws(
        () => authority.recordPreparedRouteAllocated(batch, route, { ...candidate, healthTtlMs: 5_000 }),
        expectCode(code),
      );
      assert.equal(authority.getRouteLifecycle(route.routeId)!.startupState, "INTENDED");
    };
    rejectDrift({ ...physical, observedRunning: true }, "PREPARED_STARTUP_STATE");
    rejectDrift({ ...physical, observedPaused: true }, "PREPARED_STARTUP_STATE");
    rejectDrift({ ...physical, containerName: "wrong-generation-owner" });
    rejectDrift({ ...physical, baseImageDigest: "a".repeat(64) });
    rejectDrift({
      ...physical,
      platformLabels: { ...route.labelSet, "com.agent-platform.unexpected": "label" },
    });
    rejectDrift({
      ...physical,
      bindMounts: [
        { ...physical.bindMounts[0]!, mode: "ro" },
        physical.bindMounts[1]!,
        physical.bindMounts[2]!,
      ],
    });
    rejectDrift({
      ...physical,
      bindMounts: [
        { ...physical.bindMounts[0]!, source: `${spec.bootstrapBaseRoot}/wrong-generation` },
        physical.bindMounts[1]!,
        physical.bindMounts[2]!,
      ],
    });
    rejectDrift({
      ...physical,
      bindMounts: [
        { ...physical.bindMounts[0]!, destination: "/skills-src" },
        physical.bindMounts[1]!,
        physical.bindMounts[2]!,
      ],
    });
    rejectDrift({
      ...physical,
      bindMounts: [
        ...physical.bindMounts,
        { source: "/private/tmp/unexpected", destination: "/sessions/one", mode: "ro" },
      ],
    });
    rejectDrift({
      ...physical,
      publishedPorts: [{ ...physical.publishedPorts[0]!, hostPort: route.hostPort + 1 }],
    });
    rejectDrift({
      ...physical,
      publishedPorts: [{ ...physical.publishedPorts[0]!, hostIp: "0.0.0.0" }],
    } as unknown as PreparedRoutePhysicalAttestation);
    rejectDrift({
      ...physical,
      publishedPorts: [...physical.publishedPorts, physical.publishedPorts[0]!],
    });

    const allocated = authority.recordPreparedRouteAllocated(batch, route, { ...physical, healthTtlMs: 5_000 });
    assert.equal(allocated.containerId, physical.containerId);
    assert.equal(allocated.healthTtlMs, 5_000);
    assert.ok(allocated.healthDeadlineAtMs > allocated.allocatedAtMs);
    assert.ok(allocated.healthDeadlineAtMs <= allocated.allocatedAtMs + 5_000);
    assert.ok(allocated.healthDeadlineAtMs <= batch.prepareExpiresAtMs);
    assert.equal(allocated.allocationObservedRunning, false);
    assert.equal(allocated.allocationObservedPaused, false);
    assert.match(allocated.allocationBindingDigest, /^[a-f0-9]{64}$/);
    assert.deepEqual(
      authority.recordPreparedRouteAllocated(batch, route, { ...physical, healthTtlMs: 5_000 }),
      allocated,
    );
    assert.throws(
      () => authority.recordPreparedRouteAllocated(batch, route, { ...physical, healthTtlMs: 1_000 }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );
    const attestation = authority.getPreparedRouteStartupAttestation(route.routeId)!;
    assert.equal(attestation.state, "ALLOCATED");
    assert.deepEqual(attestation.bindMounts, physical.bindMounts);
    assert.deepEqual(attestation.publishedPorts, physical.publishedPorts);
    assert.equal(attestation.mountSetDigest, crypto.createHash("sha256").update(JSON.stringify(physical.bindMounts)).digest("hex"));
    assert.equal(attestation.allocationObservedRunning, false);
    assert.equal(attestation.allocationObservedPaused, false);
    assert.equal(attestation.allocationBindingDigest, allocated.allocationBindingDigest);
    cleanupPreparedBatch(authority, batch, "strict_intent");
  } finally {
    cleanup();
  }
});

test("HEALTHY requires authenticated Health plus an exact post-start reinspection", () => {
  const { authority, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "strict-health",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "strict-health")],
    });
    const route = batch.routes[0]!;
    restorePreparedRoute(authority, batch, route);
    const physical = preparedPhysicalAttestation(route, false);
    authority.recordPreparedRouteAllocated(batch, route, { ...physical, healthTtlMs: 5_000 });
    const healthyInput = preparedHealthAttestation(route);
    const rejectHealth = (
      candidate: typeof healthyInput,
      code: "INVALID_ARGUMENT" | "PREPARED_STARTUP_STATE" | "PREPARED_STARTUP_CONFLICT",
    ) => {
      assert.throws(() => authority.recordPreparedRouteHealthy(batch, route, candidate), expectCode(code));
      assert.equal(authority.getRouteLifecycle(route.routeId)!.startupState, "ALLOCATED");
    };
    rejectHealth(
      { ...healthyInput, authenticated: false } as unknown as typeof healthyInput,
      "INVALID_ARGUMENT",
    );
    rejectHealth({ ...healthyInput, observedRunning: false }, "PREPARED_STARTUP_STATE");
    rejectHealth({ ...healthyInput, observedPaused: true }, "PREPARED_STARTUP_STATE");
    rejectHealth({ ...healthyInput, containerName: "wrong-post-health-container" }, "PREPARED_STARTUP_CONFLICT");
    rejectHealth({
      ...healthyInput,
      bindMounts: [
        healthyInput.bindMounts[0]!,
        { ...healthyInput.bindMounts[1]!, source: "/private/tmp/wrong-skills" },
        healthyInput.bindMounts[2]!,
      ],
    }, "PREPARED_STARTUP_CONFLICT");
    rejectHealth({
      ...healthyInput,
      publishedPorts: [{ ...healthyInput.publishedPorts[0]!, hostPort: route.hostPort + 1 }],
    }, "PREPARED_STARTUP_CONFLICT");
    for (const observation of [
      { ...healthyInput.observation, root: "/sessions/one" },
      { ...healthyInput.observation, openat2ResolveSupported: false },
      { ...healthyInput.observation, isolated: false },
      { ...healthyInput.observation, networkIsolated: false },
      { ...healthyInput.observation, tenantExecHardened: false },
    ]) {
      rejectHealth({ ...healthyInput, observation }, "PREPARED_STARTUP_STATE");
    }
    const healthy = authority.recordPreparedRouteHealthy(batch, route, healthyInput);
    assert.equal(healthy.authenticated, true);
    assert.deepEqual(authority.recordPreparedRouteHealthy(batch, route, healthyInput), healthy);
    assert.throws(
      () => authority.recordPreparedRouteHealthy(batch, route, {
        ...healthyInput,
        observation: { ...healthyInput.observation, kernel: "different-observation" },
      }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );
    const attestation = authority.getPreparedRouteStartupAttestation(route.routeId)!;
    assert.equal(attestation.state, "HEALTHY");
    assert.equal(attestation.healthAuthenticated, true);
    assert.deepEqual(attestation.healthObservation, healthyInput.observation);
    assert.equal(attestation.healthObservationDigest, healthy.observationDigest);
    assert.equal(healthy.healthObservedRunning, true);
    assert.equal(healthy.healthObservedPaused, false);
    assert.match(healthy.healthBindingDigest, /^[a-f0-9]{64}$/);
    assert.equal(attestation.healthObservedRunning, true);
    assert.equal(attestation.healthObservedPaused, false);
    assert.equal(attestation.healthBindingDigest, healthy.healthBindingDigest);
    cleanupPreparedBatch(authority, batch, "strict_health");
  } finally {
    cleanup();
  }
});

test("Health deadline expiry durably requires cleanup before any replacement", async () => {
  const { authority, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "health-deadline",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "health-deadline")],
    });
    const route = batch.routes[0]!;
    restorePreparedRoute(authority, batch, route);
    authority.recordPreparedRouteAllocated(batch, route, {
      ...preparedPhysicalAttestation(route, false),
      healthTtlMs: 10,
    });
    await new Promise((resolve) => setTimeout(resolve, 25));
    assert.throws(
      () => authority.recordPreparedRouteHealthy(batch, route, preparedHealthAttestation(route)),
      expectCode("BATCH_EXPIRED"),
    );
    assert.equal(authority.getRouteLifecycle(route.routeId)!.startupState, "CLEANUP_REQUIRED");
    assert.equal(authority.getRouteLifecycle(route.routeId)!.startupCleanupReason, "DATABASE_TIME_EXPIRY");
    assert.throws(
      () => authority.prepareRouteBatch({
        scopeId: batch.scopeId,
        expectedScopeEpoch: batch.scopeEpoch,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [routeSpec(authority, "health-deadline-replacement")],
      }),
      expectCode("SESSION_BUSY"),
    );
    const nextEpoch = cleanupPreparedBatch(
      authority,
      batch,
      "health_deadline",
      "HEALTH_DEADLINE_EXPIRED",
    );
    assert.equal(nextEpoch, batch.scopeEpoch + 1);
  } finally {
    cleanup();
  }
});

test("batch activation is all-or-nothing until every startup is exactly HEALTHY", () => {
  const { authority, sessions, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "whole-healthy-batch",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "whole-healthy-a", sessions[0]),
        routeSpec(authority, "whole-healthy-b", sessions[1]),
      ],
    });
    const [first, second] = batch.routes;
    restorePreparedRoute(authority, batch, first!);
    restorePreparedRoute(authority, batch, second!);
    authority.recordPreparedRouteAllocated(batch, first!, {
      ...preparedPhysicalAttestation(first!, false),
      healthTtlMs: 5_000,
    });
    const firstHealthy = authority.recordPreparedRouteHealthy(batch, first!, preparedHealthAttestation(first!));
    authority.recordPreparedRouteAllocated(batch, second!, {
      ...preparedPhysicalAttestation(second!, false),
      healthTtlMs: 5_000,
    });
    assert.throws(() => authority.activatePreparedRouteBatch(batch, [firstHealthy]), expectCode("PREPARED_STARTUP_STATE"));
    assert.deepEqual(
      batch.routes.map((route) => ({
        routeState: authority.getRouteLifecycle(route.routeId)!.routeState,
        startupState: authority.getRouteLifecycle(route.routeId)!.startupState,
        currentRouteId: authority.getSessionExecution(route)!.currentRouteId,
      })),
      [
        { routeState: "PREPARED", startupState: "HEALTHY", currentRouteId: null },
        { routeState: "PREPARED", startupState: "ALLOCATED", currentRouteId: null },
      ],
    );
    const secondHealthy = authority.recordPreparedRouteHealthy(batch, second!, preparedHealthAttestation(second!));
    assert.throws(
      () => authority.activatePreparedRouteBatch(batch, [secondHealthy, firstHealthy]),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.throws(
      () => authority.activatePreparedRouteBatch(batch, [
        { ...firstHealthy, batchMemberOrdinal: 1 },
        secondHealthy,
      ]),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.throws(
      () => authority.activatePreparedRouteBatch(batch, [firstHealthy, firstHealthy]),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.ok(batch.routes.every((route) => authority.getRouteLifecycle(route.routeId)!.startupState === "HEALTHY"));
    assert.equal(authority.activatePreparedRouteBatch(batch, [firstHealthy, secondHealthy]).length, 2);
  } finally {
    cleanup();
  }
});

test("activation rejects cross-batch, extra, stale-config, and non-complete batch receipts", () => {
  const { authority, sessions, databasePath, cleanup } = fixture();
  try {
    const firstBatch = authority.prepareRouteBatch({
      scopeId: "receipt-batch-first",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "receipt-first", sessions[0])],
    });
    const secondBatch = authority.prepareRouteBatch({
      scopeId: "receipt-batch-second",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "receipt-second", sessions[1])],
    });
    const firstHealthy = attestPreparedRoutes(authority, firstBatch)[0]!;
    const secondHealthy = attestPreparedRoutes(authority, secondBatch)[0]!;
    assert.throws(
      () => authority.activatePreparedRouteBatch(firstBatch, [secondHealthy]),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.throws(
      () => authority.activatePreparedRouteBatch(firstBatch, [firstHealthy, firstHealthy]),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.throws(
      () => authority.activatePreparedRouteBatch(firstBatch, [{
        ...firstHealthy,
        configRevision: `${firstHealthy.configRevision}:stale`,
      }]),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.equal(authority.activatePreparedRouteBatch(firstBatch, [firstHealthy]).length, 1);

    const raw = new (awaitableDatabaseSync())(databasePath);
    try {
      raw.prepare("UPDATE route_generations SET state = 'FAILED' WHERE route_id = ? AND state = 'PREPARED'")
        .run(secondBatch.routes[0]!.routeId);
    } finally {
      raw.close();
    }
    assert.throws(
      () => authority.activatePreparedRouteBatch(secondBatch, [secondHealthy]),
      expectCode("BATCH_NOT_CURRENT"),
    );
    assert.equal(authority.getRouteLifecycle(secondBatch.routes[0]!.routeId)!.routeState, "FAILED");
  } finally {
    cleanup();
  }
});

test("PREPARING cleanup is attributed, ordered, replay-safe, binds pre-terminal late create, and never captures Workspace", () => {
  const { authority, sessions, databasePath, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "strict-startup-cleanup",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "strict-cleanup-a", sessions[0]),
        routeSpec(authority, "strict-cleanup-b", sessions[1]),
      ],
    });
    const [first, second] = batch.routes;
    restorePreparedRoute(authority, batch, first!);
    restorePreparedRoute(authority, batch, second!);
    authority.recordPreparedRouteAllocated(batch, first!, {
      ...preparedPhysicalAttestation(first!, false),
      healthTtlMs: 5_000,
    });
    const workspaceBefore = batch.routes.map((route) => authority.getWorkspaceSession(route));
    const transcriptBefore = batch.routes.map((route) => authority.readCommittedTranscript(route));
    const cleanupInput = {
      recoveryOperationId: "cleanup_strict_startup",
      servicePrincipalId: "service:startup-reaper",
      traceId: "trace-strict-startup-cleanup",
      reason: "EXPLICIT_PREPARED_STARTUP_ABANDONMENT",
      scopeId: batch.scopeId,
      scopeEpoch: batch.scopeEpoch,
      batchId: batch.batchId,
      routes: [second!, first!],
    } as const;
    let recovery = authority.abandonPreparedBatch(cleanupInput);
    assert.equal(recovery.state, "RUNNING");
    assert.deepEqual(
      recovery.routes.map((route) => [route.ordinal, route.batchMemberOrdinal, route.routeId, route.state]),
      [
        [0, 0, first!.routeId, "CLAIMED"],
        [1, 1, second!.routeId, "CLAIMED"],
      ],
    );
    assert.ok(recovery.routes.every((route) => route.observedRunning === null));
    assert.deepEqual(authority.abandonPreparedBatch(cleanupInput), recovery);
    assert.throws(
      () => authority.abandonPreparedBatch({
        ...cleanupInput,
        servicePrincipalId: "service:different-reaper",
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.abandonPreparedBatch({ ...cleanupInput, traceId: "trace-different" }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.abandonPreparedBatch({
        ...cleanupInput,
        routes: [second!, { ...first!, batchMemberOrdinal: 99 }],
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.abandonPreparedBatch({
        ...cleanupInput,
        recoveryOperationId: "cleanup_competing_executor",
      }),
      expectCode("STARTUP_ROUTE_NOT_CURRENT"),
    );
    assert.throws(
      () => authority.finishPreparedRouteStartupCleanup(recovery),
      expectCode("PREPARED_STARTUP_CLEANUP_REQUIRED"),
    );
    assert.throws(
      () => authority.markPreparedRouteStartupComputeRemoved(
        { ...recovery, traceId: "trace-forged-cleanup-handle" },
        first!.routeId,
        preparedPhysicalAttestation(first!, false).containerId,
      ),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.markPreparedRouteStartupComputeRemoved(
        { ...recovery, immutableInputDigest: "0".repeat(64) },
        first!.routeId,
        preparedPhysicalAttestation(first!, false).containerId,
      ),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.markPreparedRouteStartupResidueRemoved(recovery, second!.routeId),
      expectCode("PREPARED_STARTUP_STATE"),
    );

    const stoppedFirst = preparedPhysicalAttestation(first!, false);
    assert.throws(
      () => authority.bindPreparedRouteStartupCleanupCompute(recovery, first!.routeId, {
        ...stoppedFirst,
        observedRunning: undefined,
      } as unknown as PreparedRoutePhysicalAttestation),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.throws(
      () => authority.bindPreparedRouteStartupCleanupCompute(recovery, first!.routeId, {
        ...stoppedFirst,
        observedPaused: true,
      }),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    recovery = authority.bindPreparedRouteStartupCleanupCompute(recovery, first!.routeId, stoppedFirst);
    assert.equal(recovery.routes[0]!.state, "BOUND");
    assert.equal(recovery.routes[0]!.observedRunning, false);
    assert.equal(recovery.routes[0]!.observedPaused, false);
    assert.match(recovery.routes[0]!.observedContainerBindingDigest!, /^[a-f0-9]{64}$/);
    assert.deepEqual(
      authority.bindPreparedRouteStartupCleanupCompute(recovery, first!.routeId, stoppedFirst),
      recovery,
    );
    assert.throws(
      () => authority.bindPreparedRouteStartupCleanupCompute(recovery, first!.routeId, {
        ...stoppedFirst,
        observedRunning: true,
      }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );

    const lateZombie = preparedPhysicalAttestation(second!, true);
    assert.throws(
      () => authority.bindPreparedRouteStartupCleanupCompute(recovery, second!.routeId, {
        ...lateZombie,
        platformLabels: { ...lateZombie.platformLabels, "com.agent-platform.unexpected": "late-zombie" },
      }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );
    recovery = authority.bindPreparedRouteStartupCleanupCompute(recovery, second!.routeId, lateZombie);
    assert.equal(recovery.routes[1]!.state, "BOUND");
    assert.equal(recovery.routes[1]!.containerId, lateZombie.containerId);
    assert.deepEqual(
      authority.bindPreparedRouteStartupCleanupCompute(recovery, second!.routeId, lateZombie),
      recovery,
    );

    const firstContainerId = stoppedFirst.containerId;
    assert.throws(
      () => authority.markPreparedRouteStartupComputeRemoved(recovery, first!.routeId, "f".repeat(64)),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );
    recovery = authority.markPreparedRouteStartupComputeRemoved(recovery, first!.routeId, firstContainerId);
    assert.equal(recovery.state, "RUNNING");
    assert.equal(recovery.routes[0]!.state, "COMPUTE_REMOVED");
    assert.deepEqual(
      authority.markPreparedRouteStartupComputeRemoved(recovery, first!.routeId, firstContainerId),
      recovery,
    );
    recovery = authority.markPreparedRouteStartupResidueRemoved(recovery, first!.routeId);
    assert.equal(recovery.routes[0]!.state, "RESIDUE_REMOVED");
    assert.deepEqual(authority.markPreparedRouteStartupResidueRemoved(recovery, first!.routeId), recovery);
    assert.throws(
      () => authority.finishPreparedRouteStartupCleanup(recovery),
      expectCode("PREPARED_STARTUP_CLEANUP_REQUIRED"),
    );
    recovery = authority.markPreparedRouteStartupComputeRemoved(recovery, second!.routeId, lateZombie.containerId);
    recovery = authority.markPreparedRouteStartupResidueRemoved(recovery, second!.routeId);
    assert.deepEqual(batch.routes.map((route) => authority.getWorkspaceSession(route)), workspaceBefore);
    assert.deepEqual(batch.routes.map((route) => authority.readCommittedTranscript(route)), transcriptBefore);
    const auditBeforeFinish = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.equal(
        (auditBeforeFinish.prepare("SELECT COUNT(*) AS count FROM workspace_operations WHERE kind = 'CAPTURE'")
          .get() as { count: number }).count,
        0,
      );
    } finally {
      auditBeforeFinish.close();
    }

    const nextEpoch = authority.finishPreparedRouteStartupCleanup(recovery);
    assert.equal(nextEpoch, batch.scopeEpoch + 1);
    assert.equal(authority.finishPreparedRouteStartupCleanup(recovery), nextEpoch);
    const completed = authority.getPreparedRouteStartupCleanup(cleanupInput.recoveryOperationId)!;
    assert.equal(completed.state, "COMPLETED");
    assert.equal(completed.terminalScopeEpoch, nextEpoch);
    assert.match(completed.terminalResultDigest!, /^[a-f0-9]{64}$/);
    assert.ok(completed.routes.every((route) => route.state === "COMPLETED"));
    assert.ok(batch.routes.every((route) => authority.getRouteLifecycle(route.routeId)!.routeState === "FAILED"));
    assert.ok(batch.routes.every((route) => authority.getRouteLifecycle(route.routeId)!.startupState === "FAILED"));
    const immutableCleanupAudit = new (awaitableDatabaseSync())(databasePath);
    try {
      assert.throws(
        () => immutableCleanupAudit.prepare(`UPDATE prepared_route_startup_cleanup_operations
                                             SET state = 'RUNNING', completed_at_ms = NULL,
                                                 terminal_scope_epoch = NULL, terminal_result_digest = NULL
                                             WHERE recovery_operation_id = ?`)
          .run(cleanupInput.recoveryOperationId),
        /Prepared startup cleanup operation state is monotonic/,
      );
      assert.throws(
        () => immutableCleanupAudit.prepare(`DELETE FROM prepared_route_startup_cleanup_operations
                                             WHERE recovery_operation_id = ?`)
          .run(cleanupInput.recoveryOperationId),
        /Prepared startup cleanup operations are retained/,
      );
    } finally {
      immutableCleanupAudit.close();
    }

    const replacement = authority.prepareRouteBatch({
      scopeId: batch.scopeId,
      expectedScopeEpoch: nextEpoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "strict-cleanup-replacement-a", sessions[0]),
        routeSpec(authority, "strict-cleanup-replacement-b", sessions[1]),
      ],
    });
    const replacementHealthy = attestPreparedRoutes(authority, replacement);
    const active = authority.activatePreparedRouteBatch(replacement, replacementHealthy);
    assert.equal(active.length, 2);
    assert.equal(authority.finishPreparedRouteStartupCleanup(recovery), nextEpoch);
    assert.deepEqual(authority.abandonPreparedBatch(cleanupInput), completed);
    assert.deepEqual(authority.getPreparedRouteStartupCleanup(cleanupInput.recoveryOperationId), completed);
    assert.ok(active.every((route) => authority.getRouteLifecycle(route.routeId)!.routeState === "ACTIVE"));
    assert.throws(
      () => authority.bindPreparedRouteStartupCleanupCompute(completed, second!.routeId, {
        ...lateZombie,
        containerId: "e".repeat(64),
      }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );
  } finally {
    cleanup();
  }
});

test("typed owner cleanup refuses terminal startup replay and fences new restores for the whole cleanup window", () => {
  const { authority, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "typed-owner-cleanup",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "typed-owner-cleanup")],
    });
    const route = batch.routes[0]!;
    const request = {
      recoveryOperationId: "cleanup_typed_owner_failure",
      servicePrincipalId: "service:startup-owner",
      traceId: "trace-typed-owner-failure",
      reason: "docker start failed after durable Health",
      scopeId: batch.scopeId,
      scopeEpoch: batch.scopeEpoch,
      batchId: batch.batchId,
      routes: batch.routes,
    } as const;
    let startupProgress: AuthorityError | undefined;
    try {
      authority.claimExpiredPreparedBatch({ ...request, recoveryOperationId: "cleanup_too_early" });
    } catch (error) {
      if (error instanceof AuthorityError) startupProgress = error;
      else throw error;
    }
    assert.equal(startupProgress?.code, "STARTUP_IN_PROGRESS");
    assert.deepEqual(Object.keys(startupProgress!.detail!).sort(), [
      "batchId",
      "databaseNowMs",
      "prepareExpiresAtMs",
      "scopeId",
    ]);
    assert.equal(startupProgress!.detail!.scopeId, batch.scopeId);
    assert.equal(startupProgress!.detail!.batchId, batch.batchId);
    assert.equal(startupProgress!.detail!.prepareExpiresAtMs, batch.prepareExpiresAtMs);
    assert.ok(startupProgress!.detail!.databaseNowMs < batch.prepareExpiresAtMs);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.startupState, "INTENDED");
    assert.throws(
      () => authority.failPreparedBatch(
        { ...batch, batchSecret: "forged-owner-secret" } as PreparedRouteBatch,
        request,
      ),
      expectCode("INVALID_LEASE"),
    );

    restorePreparedRoute(authority, batch, route);
    const allocationInput = { ...preparedPhysicalAttestation(route, false), healthTtlMs: 5_000 };
    const healthInput = preparedHealthAttestation(route);
    authority.recordPreparedRouteAllocated(batch, route, allocationInput);
    authority.recordPreparedRouteHealthy(batch, route, healthInput);
    let recovery = authority.failPreparedBatch(batch, request);
    assert.equal(recovery.cause, "OWNER_FAILURE");
    assert.equal(recovery.state, "RUNNING");
    assert.equal(recovery.routes[0]!.state, "CLAIMED");
    assert.equal(recovery.routes[0]!.observedRunning, null);
    const runningCleanupInspection = preparedPhysicalAttestation(route, true);
    recovery = authority.bindPreparedRouteStartupCleanupCompute(
      recovery,
      route.routeId,
      runningCleanupInspection,
    );
    assert.equal(recovery.routes[0]!.observedRunning, true);
    assert.equal(recovery.routes[0]!.observedPaused, false);
    assert.match(recovery.routes[0]!.observedContainerBindingDigest!, /^[a-f0-9]{64}$/);
    assert.throws(
      () => authority.bindPreparedRouteStartupCleanupCompute(recovery, route.routeId, {
        ...runningCleanupInspection,
        observedRunning: false,
      }),
      expectCode("PREPARED_STARTUP_CONFLICT"),
    );
    assert.throws(
      () => authority.recordPreparedRouteAllocated(batch, route, allocationInput),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    assert.throws(
      () => authority.recordPreparedRouteHealthy(batch, route, healthInput),
      expectCode("PREPARED_STARTUP_STATE"),
    );
    const refuseRestore = (mutationId: string) => assert.throws(
      () => authority.beginServicePreparedRouteRestore(batch, route, {
        mutationId,
        servicePrincipalId: "service:startup-owner",
        traceId: `trace-${mutationId}`,
        leaseTtlMs: 10_000,
      }),
      expectCode("PREPARED_RESTORE_REQUIRED"),
    );
    refuseRestore("restore-after-cleanup-claim");
    recovery = authority.markPreparedRouteStartupComputeRemoved(
      recovery,
      route.routeId,
      runningCleanupInspection.containerId,
    );
    refuseRestore("restore-after-compute-removal");
    recovery = authority.markPreparedRouteStartupResidueRemoved(recovery, route.routeId);
    refuseRestore("restore-after-residue-removal");
    const terminalEpoch = authority.finishPreparedRouteStartupCleanup(recovery);
    const completed = authority.getPreparedRouteStartupCleanup(request.recoveryOperationId)!;
    assert.equal(completed.terminalScopeEpoch, terminalEpoch);
    assert.match(completed.terminalResultDigest!, /^[a-f0-9]{64}$/);
    assert.deepEqual(authority.failPreparedBatch(batch, request), completed);
    assert.throws(
      () => authority.failPreparedBatch(
        { ...batch, batchSecret: "forged-replay-secret" } as PreparedRouteBatch,
        request,
      ),
      expectCode("INVALID_LEASE"),
    );
    assert.equal(authority.finishPreparedRouteStartupCleanup(completed), terminalEpoch);
    assert.throws(
      () => authority.finishPreparedRouteStartupCleanup({
        ...completed,
        recoveryOperationId: "cleanup_unknown_handle",
      }),
      expectCode("STARTUP_ROUTE_NOT_CURRENT"),
    );
    assert.throws(
      () => authority.finishPreparedRouteStartupCleanup({ ...completed, reason: "changed reason" }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
  } finally {
    cleanup();
  }
});

test("post-terminal startup orphan recovery binds a running zombie before removal without touching newer ACTIVE authority", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "post-terminal-orphan",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "post-terminal-orphan-old")],
    });
    const oldRoute = batch.routes[0]!;
    let cleanupHandle = authority.abandonPreparedBatch({
      recoveryOperationId: "cleanup_before_delayed_create",
      servicePrincipalId: "service:startup-reaper",
      traceId: "trace-cleanup-before-delayed-create",
      reason: "controller abandoned before docker create returned",
      scopeId: batch.scopeId,
      scopeEpoch: batch.scopeEpoch,
      batchId: batch.batchId,
      routes: batch.routes,
    });
    assert.equal(cleanupHandle.routes[0]!.state, "CLAIMED");
    assert.equal(cleanupHandle.routes[0]!.containerId, null);
    assert.equal(cleanupHandle.routes[0]!.observedRunning, null);
    cleanupHandle = authority.markPreparedRouteStartupComputeRemoved(cleanupHandle, oldRoute.routeId, null);
    assert.equal(cleanupHandle.routes[0]!.state, "COMPUTE_REMOVED");
    assert.equal(cleanupHandle.routes[0]!.containerId, null);
    assert.equal(cleanupHandle.routes[0]!.observedRunning, null);
    assert.equal(cleanupHandle.routes[0]!.observedContainerBindingDigest, null);
    const absenceAudit = new (awaitableDatabaseSync())(databasePath);
    try {
      assert.throws(
        () => absenceAudit.prepare(`UPDATE prepared_route_startup_cleanup_routes
                                    SET state = 'RESIDUE_REMOVED', container_id = ?,
                                        observed_running = 1, observed_paused = 0,
                                        observed_container_binding_digest = ?,
                                        residue_removed_at_ms = compute_removed_at_ms
                                    WHERE recovery_operation_id = ? AND route_id = ?`)
          .run(
            "d".repeat(64),
            "e".repeat(64),
            cleanupHandle.recoveryOperationId,
            oldRoute.routeId,
          ),
        /Prepared route startup cleanup identity is immutable/,
      );
    } finally {
      absenceAudit.close();
    }
    cleanupHandle = authority.markPreparedRouteStartupResidueRemoved(cleanupHandle, oldRoute.routeId);
    const nextEpoch = authority.finishPreparedRouteStartupCleanup(cleanupHandle);
    assert.equal(authority.getRouteLifecycle(oldRoute.routeId)!.startupState, "FAILED");

    const replacementBatch = authority.prepareRouteBatch({
      scopeId: batch.scopeId,
      expectedScopeEpoch: nextEpoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "post-terminal-orphan-new")],
    });
    const replacement = authority.activatePreparedRouteBatch(
      replacementBatch,
      attestPreparedRoutes(authority, replacementBatch),
    )[0]!;
    const zombie = preparedPhysicalAttestation(oldRoute, true);
    const request = {
      orphanRecoveryOperationId: "orphan_delayed_running_create",
      servicePrincipalId: "service:startup-orphan-reaper",
      traceId: "trace-orphan-delayed-running-create",
      reason: "delayed controller created old generation after terminal cleanup",
      route: oldRoute,
      observed: zombie,
    } as const;
    const bound = authority.bindStartupOrphan(request);
    assert.equal(bound.state, "BOUND");
    assert.equal(bound.observedContainerId, zombie.containerId);
    assert.equal(bound.observedRunning, true);
    assert.equal(bound.observedPaused, false);
    assert.match(bound.expectedStartupBindingDigest, /^[a-f0-9]{64}$/);
    assert.match(bound.observedContainerBindingDigest, /^[a-f0-9]{64}$/);
    assert.deepEqual(authority.bindStartupOrphan(request), bound);
    assert.throws(
      () => authority.bindStartupOrphan({
        ...request,
        observed: { ...zombie, observedRunning: false },
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.bindStartupOrphan({ ...request, traceId: "trace-changed" }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.bindStartupOrphan({
        ...request,
        orphanRecoveryOperationId: "orphan_competing_reaper",
      }),
      expectCode("ORPHAN_ALREADY_BOUND"),
    );
    assert.throws(
      () => authority.bindStartupOrphan({
        ...request,
        orphanRecoveryOperationId: "orphan_current_container_exclusion",
        observed: { ...zombie, containerId: preparedPhysicalAttestation(replacement, true).containerId },
      }),
      expectCode("ORPHAN_COMPUTE_CURRENT"),
    );
    assert.throws(
      () => authority.bindStartupOrphan({
        ...request,
        orphanRecoveryOperationId: "orphan_nonterminal_route",
        route: replacement,
        observed: preparedPhysicalAttestation(replacement, true),
      }),
      expectCode("ORPHAN_ROUTE_NOT_TERMINAL"),
    );
    const removed = authority.finishStartupOrphanRecovery(bound, {
      state: "REMOVED",
      observedContainerId: zombie.containerId,
    });
    assert.equal(removed.state, "REMOVED");
    assert.deepEqual(authority.finishStartupOrphanRecovery(removed, {
      state: "REMOVED",
      observedContainerId: zombie.containerId,
    }), removed);
    const orphanAudit = new (awaitableDatabaseSync())(databasePath);
    try {
      assert.throws(
        () => orphanAudit.prepare(`UPDATE startup_orphan_recovery SET service_principal_id = 'forged'
                                   WHERE orphan_recovery_operation_id = ?`)
          .run(request.orphanRecoveryOperationId),
        /Startup orphan recovery (identity is immutable|transition is not monotonic)/,
      );
      assert.throws(
        () => orphanAudit.prepare("DELETE FROM startup_orphan_recovery WHERE orphan_recovery_operation_id = ?")
          .run(request.orphanRecoveryOperationId),
        /Startup orphan recovery records are retained/,
      );
    } finally {
      orphanAudit.close();
    }
    assert.equal(authority.getRouteLifecycle(oldRoute.routeId)!.routeState, "FAILED");
    assert.equal(authority.getRouteLifecycle(replacement.routeId)!.routeState, "ACTIVE");
    assert.equal(authority.loadActiveRoutes(batch.scopeId)[0]!.routeId, replacement.routeId);
  } finally {
    cleanup();
  }
});

test("raw SQL cannot rewrite retained route/startup identity or terminal state, and a missing startup row is corruption", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "raw-trigger-proof",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "raw-trigger-proof")],
    });
    const route = authority.activatePreparedRouteBatch(batch, attestPreparedRoutes(authority, batch))[0]!;
    const raw = new (awaitableDatabaseSync())(databasePath);
    try {
      assert.throws(
        () => raw.prepare("UPDATE route_generations SET sandbox_instance_id = ? WHERE route_id = ?")
          .run("sandbox_forged_identity", route.routeId),
        /Route generation identity is immutable/,
      );
      assert.throws(
        () => raw.prepare("UPDATE route_generations SET state = 'PREPARED' WHERE route_id = ?")
          .run(route.routeId),
        /Route generation transition is not monotonic/,
      );
      assert.throws(
        () => raw.prepare("DELETE FROM route_generations WHERE route_id = ?").run(route.routeId),
        /Route generations are retained/,
      );
      assert.throws(
        () => raw.prepare("UPDATE prepared_route_startups SET health_authenticated = NULL WHERE route_id = ?")
          .run(route.routeId),
        /Prepared route startup (identity is immutable|transition is not monotonic)/,
      );
      assert.throws(
        () => raw.prepare("UPDATE prepared_route_startups SET state = 'FAILED' WHERE route_id = ?")
          .run(route.routeId),
        /Prepared route startup transition is not monotonic/,
      );
      assert.throws(
        () => raw.prepare("DELETE FROM prepared_route_startups WHERE route_id = ?").run(route.routeId),
        /Prepared route startup receipts are retained/,
      );
      const sandboxIndexes = raw.prepare("PRAGMA index_list('route_generations')").all() as Array<{
        readonly name: string;
        readonly unique: number;
      }>;
      assert.ok(sandboxIndexes.some((index) => index.unique === 1 && (
        raw.prepare(`PRAGMA index_info('${index.name}')`).all() as Array<{ readonly name: string }>
      ).some((column) => column.name === "sandbox_instance_id")));

      raw.exec("DROP TRIGGER prepared_route_startup_no_delete");
      raw.prepare("DELETE FROM prepared_route_startups WHERE route_id = ?").run(route.routeId);
    } finally {
      raw.close();
    }
    assert.throws(
      () => authority.getRouteLifecycle(route.routeId),
      /missing its startup authority row/,
    );
  } finally {
    cleanup();
  }
});

test("committed compute failure retires only the exact current route and preserves the Workspace head", () => {
  const { authority, cleanup } = fixture();
  try {
    const route = activate(authority);
    const turn = begin(authority, route, "turn-before-compute-failure");
    const candidate = readyWorkspaceCandidate(authority, turn, "committed-before-compute-failure");
    authority.finishMutation(turn, { workspaceCandidate: candidate });
    const before = authority.getSessionExecution(route)!;
    authority.retireCurrentRouteAfterCommittedComputeFailure(route, {
      servicePrincipalId: "service:fleet-owner",
      traceId: "trace-compute-failure",
      reason: "container exited after durable mutation commit",
    });
    const after = authority.getSessionExecution(route)!;
    assert.equal(after.currentRouteId, null);
    assert.equal(after.currentGeneration, null);
    assert.equal(after.workspaceManifestId, candidate.manifestId);
    assert.equal(after.revision, before.revision);
    assert.deepEqual(
      authority.listScopeRouteLifecycle(route.scopeId, 1).map((entry) => ({
        routeId: entry.routeId,
        generation: entry.generation,
        rigSlotId: entry.rigSlotId,
        configRevision: entry.configRevision,
        routeState: entry.routeState,
      })),
      [{
        routeId: route.routeId,
        generation: route.generation,
        rigSlotId: route.rigSlotId ?? null,
        configRevision: route.configRevision,
        routeState: "RETIRED",
      }],
    );
    assert.throws(
      () => authority.retireCurrentRouteAfterCommittedComputeFailure(route, {
        servicePrincipalId: "service:fleet-owner",
        traceId: "trace-stale-compute-failure",
        reason: "stale duplicate callback",
      }),
      expectCode("ROUTE_NOT_CURRENT"),
    );
    const forged = { ...route, routeId: "route_not_current" } as RouteCredential;
    assert.throws(
      () => authority.retireCurrentRouteAfterCommittedComputeFailure(forged, {
        servicePrincipalId: "service:fleet-owner",
        traceId: "trace-forged-compute-failure",
        reason: "forged callback",
      }),
      expectCode("INVALID_LEASE"),
    );
    const replacement = activate(
      authority,
      authority.getScope(route.scopeId).epoch,
      routeSpec(authority, "after-compute-failure"),
    );
    assert.equal(replacement.generation, route.generation + 1);
    assert.equal(authority.getSessionExecution(replacement)!.workspaceManifestId, candidate.manifestId);
    assert.deepEqual(
      authority.listScopeRouteLifecycle(route.scopeId, 2).map((entry) => [
        entry.routeId,
        entry.generation,
        entry.rigSlotId,
        entry.configRevision,
        entry.routeState,
      ]),
      [
        [
          replacement.routeId,
          replacement.generation,
          replacement.rigSlotId ?? null,
          replacement.configRevision,
          "ACTIVE",
        ],
        [route.routeId, route.generation, route.rigSlotId ?? null, route.configRevision, "RETIRED"],
      ],
      "bounded lifecycle recovery includes both the current and immediately recent scope batches",
    );
  } finally {
    cleanup();
  }
});

test("trusted controller crash recovery aborts one exact ACTIVE mutation and preserves committed state", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const route = activate(authority);
    const committed = begin(authority, route, "turn-committed-before-controller-crash");
    authority.appendPendingTranscript(committed, {
      entryId: "committed-before-controller-crash",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "committed-before-controller-crash",
      entry: { text: "durable before compute loss" },
    });
    const committedCandidate = readyWorkspaceCandidate(authority, committed, "workspace-before-controller-crash");
    authority.finishMutation(committed, { workspaceCandidate: committedCandidate });
    const committedExecution = authority.getSessionExecution(route)!;

    const running = begin(authority, route, "turn-running-during-controller-crash");
    authority.appendPendingTranscript(running, {
      entryId: "pending-during-controller-crash",
      parentEntryId: "committed-before-controller-crash",
      expectedLeafId: "committed-before-controller-crash",
      nextLeafId: "pending-during-controller-crash",
      entry: { text: "must never publish" },
    });
    const orphanedCandidate = readyWorkspaceCandidate(authority, running, "workspace-during-controller-crash");
    const identity = controllerCrashRouteIdentity(authority, route);
    assert.notEqual(identity.allocatedContainerId, null);
    const attributed = {
      ...identity,
      recoveryOperationId: "recovery-active-controller-crash",
      servicePrincipalId: "service:controller-recovery",
      traceId: "trace-active-controller-crash",
    };

    for (const wrong of [
      { ...attributed, sessionId: testSession(authority, 1).sessionId },
      { ...attributed, scopeId: "wrong-scope" },
      { ...attributed, scopeEpoch: attributed.scopeEpoch + 1 },
      { ...attributed, batchId: "wrong-batch" },
      { ...attributed, deploymentEpoch: attributed.deploymentEpoch + 1 },
      { ...attributed, generation: attributed.generation + 1 },
      { ...attributed, sandboxInstanceId: "wrong-sandbox" },
      { ...attributed, allocatedContainerId: "f".repeat(64) },
    ]) {
      assert.throws(() => authority.recoverRouteAfterControllerCrash(wrong), expectCode("ROUTE_NOT_CURRENT"));
    }
    assert.throws(
      () => authority.recoverRouteAfterControllerCrash({ ...attributed, servicePrincipalId: "" }),
      expectCode("INVALID_ARGUMENT"),
    );
    assert.deepEqual(
      authority.listWorkspaceCandidates(route).map((candidate) => [candidate.manifestId, candidate.state]),
      [
        [committedCandidate.manifestId, "READY"],
        [orphanedCandidate.manifestId, "READY"],
      ],
      "rejected recovery attempts are rollback-clean",
    );

    const recovered = authority.recoverRouteAfterControllerCrash(attributed);
    assert.deepEqual(
      {
        recoveryKind: recovered.recoveryKind,
        priorRouteState: recovered.priorRouteState,
        resultRouteState: recovered.resultRouteState,
        abortedMutationId: recovered.abortedMutationId,
        abortReason: recovered.abortReason,
        allocatedContainerId: recovered.allocatedContainerId,
        servicePrincipalId: recovered.servicePrincipalId,
        traceId: recovered.traceId,
      },
      {
        recoveryKind: "ACTIVE_MUTATION_ABORTED",
        priorRouteState: "ACTIVE",
        resultRouteState: "RETIRED",
        abortedMutationId: running.turnId,
        abortReason: "CONTROLLER_CRASH_RECOVERY",
        allocatedContainerId: identity.allocatedContainerId,
        servicePrincipalId: "service:controller-recovery",
        traceId: "trace-active-controller-crash",
      },
    );
    assert.deepEqual(authority.recoverRouteAfterControllerCrash(attributed), recovered, "exact replay is idempotent");
    const recoveredAuthority = new RigControlPlaneAuthority(databasePath);
    try {
      assert.deepEqual(
        recoveredAuthority.recoverRouteAfterControllerCrash(attributed),
        recovered,
        "durable recovery replay survives authority process restart",
      );
    } finally {
      recoveredAuthority.close();
    }
    assert.throws(
      () => authority.recoverRouteAfterControllerCrash({ ...attributed, traceId: "trace-conflicting-replay" }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.recoverRouteAfterControllerCrash({
        ...attributed,
        servicePrincipalId: "service:different-controller",
      }),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );

    const after = authority.getSessionExecution(route)!;
    assert.equal(after.currentRouteId, null);
    assert.equal(after.currentGeneration, null);
    assert.equal(after.runningTurnId, null);
    assert.equal(after.committedLeafId, committedExecution.committedLeafId);
    assert.equal(after.workspaceManifestId, committedCandidate.manifestId);
    assert.equal(after.revision, committedExecution.revision);
    assert.deepEqual(
      authority.readCommittedTranscript(route).map((entry) => entry.entryId),
      ["committed-before-controller-crash"],
    );
    assert.deepEqual(
      authority.listStagedTranscriptAudit(route).map((entry) => ({
        entryId: entry.entryId,
        visibility: entry.visibility,
        abortReason: entry.abortReason,
      })),
      [
        { entryId: "committed-before-controller-crash", visibility: "COMMITTED", abortReason: null },
        {
          entryId: "pending-during-controller-crash",
          visibility: "ABORTED",
          abortReason: "CONTROLLER_CRASH_RECOVERY",
        },
      ],
    );
    assert.deepEqual(
      authority.listWorkspaceCandidates(route).map((candidate) => [candidate.manifestId, candidate.state]),
      [
        [committedCandidate.manifestId, "READY"],
        [orphanedCandidate.manifestId, "ORPHANED"],
      ],
    );
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "RETIRED");
    assert.deepEqual(authority.getScope(route.scopeId), {
      scopeId: route.scopeId,
      epoch: route.scopeEpoch + 1,
      state: "IDLE",
      currentBatchId: null,
    });
    assert.throws(() => authority.finishMutation(running), expectCode("MUTATION_NOT_RUNNING"));

    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.deepEqual(
        { ...raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(running.turnId) },
        { status: "ABORTED", abort_reason: "CONTROLLER_CRASH_RECOVERY" },
      );
      assert.equal(
        (raw.prepare("SELECT COUNT(*) AS count FROM controller_crash_route_recoveries WHERE route_id = ?")
          .get(route.routeId) as { count: number }).count,
        1,
      );
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("trusted controller crash recovery aborts only the exact DRAINING eviction capture without advancing retirement", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const route = activate(authority);
    const committed = begin(authority, route, "turn-committed-before-draining-crash");
    authority.appendPendingTranscript(committed, {
      entryId: "committed-before-draining-crash",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "committed-before-draining-crash",
      entry: { text: "must remain committed" },
    });
    const committedCandidate = readyWorkspaceCandidate(authority, committed, "workspace-before-draining-crash");
    authority.finishMutation(committed, { workspaceCandidate: committedCandidate });
    const committedExecution = authority.getSessionExecution(route)!;

    const drain = authority.beginScopeDrain({
      scopeId: route.scopeId,
      expectedScopeEpoch: route.scopeEpoch,
      servicePrincipalId: "service:drain-owner",
      traceId: "trace-drain-owner",
      leaseTtlMs: 10_000,
    });
    const retirement = drain.routes[0]!;
    const allocatedContainerId = controllerCrashRouteIdentity(authority, route).allocatedContainerId;
    assert.notEqual(allocatedContainerId, null);
    authority.bindRouteRetirement(retirement, {
      containerId: allocatedContainerId!,
      workspaceRoot: `/controller/${route.routeId}/workspace`,
      baseImageDigest: "b".repeat(64),
    });
    authority.markRouteRetirementFrozen(retirement);
    const capture = authority.beginServiceEvictionCapture(retirement, {
      mutationId: "capture-running-during-controller-crash",
      leaseTtlMs: 10_000,
    });
    authority.beginWorkspaceCaptureOperation(capture);
    const orphanedCandidate = readyWorkspaceCandidate(authority, capture, "workspace-during-draining-crash");
    const retirementBeforeBusyLoss = authority.getScopeDrain(route.scopeId)!.routes[0]!;
    const executionBeforeBusyLoss = authority.getSessionExecution(route)!;
    const workspaceBeforeBusyLoss = authority.getWorkspaceSession(route)!;
    assert.throws(
      () => authority.markRouteRetirementComputeLost(retirement, {
        recoveryOperationId: "compute-loss-must-not-bypass-running-capture",
        servicePrincipalId: "service:compute-loss-observer",
        traceId: "trace-compute-loss-must-not-bypass-running-capture",
        containerId: allocatedContainerId!,
        reason: "negative gate: a RUNNING eviction capture owns the frozen Workspace",
      }),
      expectCode("SESSION_BUSY"),
    );
    assert.deepEqual(
      authority.getScopeDrain(route.scopeId)!.routes[0],
      retirementBeforeBusyLoss,
      "SESSION_BUSY compute loss must not write a receipt or advance FROZEN retirement",
    );
    assert.deepEqual(authority.getSessionExecution(route), executionBeforeBusyLoss);
    assert.deepEqual(authority.getWorkspaceSession(route), workspaceBeforeBusyLoss);
    const identity = controllerCrashRouteIdentity(authority, route);
    assert.equal(identity.retirementId, retirement.retirementId);
    const attributed = {
      ...identity,
      recoveryOperationId: "recovery-draining-controller-crash-1",
      servicePrincipalId: "service:controller-recovery",
      traceId: "trace-draining-controller-crash",
    };

    assert.throws(
      () => authority.recoverRouteAfterControllerCrash({ ...attributed, retirementId: "wrong-retirement" }),
      expectCode("ROUTE_NOT_CURRENT"),
    );
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, capture.turnId);
    assert.equal(authority.listWorkspaceCandidates(route).at(-1)!.state, "READY");

    const recovered = authority.recoverRouteAfterControllerCrash(attributed);
    assert.deepEqual(
      {
        recoveryKind: recovered.recoveryKind,
        priorRouteState: recovered.priorRouteState,
        resultRouteState: recovered.resultRouteState,
        abortedMutationId: recovered.abortedMutationId,
        abortReason: recovered.abortReason,
        retirementId: recovered.retirementId,
        allocatedContainerId: recovered.allocatedContainerId,
      },
      {
        recoveryKind: "DRAINING_CAPTURE_ABORTED",
        priorRouteState: "DRAINING",
        resultRouteState: "DRAINING",
        abortedMutationId: capture.turnId,
        abortReason: "CONTROLLER_CRASH_RECOVERY",
        retirementId: retirement.retirementId,
        allocatedContainerId,
      },
    );
    assert.deepEqual(authority.recoverRouteAfterControllerCrash(attributed), recovered);
    const execution = authority.getSessionExecution(route)!;
    assert.equal(execution.currentRouteId, route.routeId);
    assert.equal(execution.currentGeneration, route.generation);
    assert.equal(execution.runningTurnId, null);
    assert.equal(execution.workspaceManifestId, committedCandidate.manifestId);
    assert.equal(execution.committedLeafId, committedExecution.committedLeafId);
    assert.equal(execution.revision, committedExecution.revision);
    assert.deepEqual(authority.readCommittedTranscript(route).map((entry) => entry.entryId), ["committed-before-draining-crash"]);
    assert.deepEqual(
      authority.listWorkspaceCandidates(route).map((candidate) => [candidate.manifestId, candidate.state]),
      [
        [committedCandidate.manifestId, "READY"],
        [orphanedCandidate.manifestId, "ORPHANED"],
      ],
    );
    const operation = authority.listWorkspaceOperations(route).at(-1)!;
    assert.deepEqual(
      {
        mutationId: operation.mutationId,
        state: operation.state,
        errorCode: operation.errorCode,
        targetRouteId: operation.targetRouteId,
        retirementId: operation.retirementId,
      },
      {
        mutationId: capture.turnId,
        state: "ABORTED",
        errorCode: "CONTROLLER_CRASH_RECOVERY",
        targetRouteId: route.routeId,
        retirementId: retirement.retirementId,
      },
    );
    const secondCapture = authority.beginServiceEvictionCapture(retirement, {
      mutationId: "capture-running-during-second-controller-crash",
      leaseTtlMs: 10_000,
    });
    authority.beginWorkspaceCaptureOperation(secondCapture);
    const secondOrphanedCandidate = readyWorkspaceCandidate(authority, secondCapture, "workspace-during-second-draining-crash");
    assert.deepEqual(
      authority.recoverRouteAfterControllerCrash(attributed),
      recovered,
      "replaying the first capture recovery must not consume a later capture",
    );
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, secondCapture.turnId);
    assert.equal(authority.listWorkspaceCandidates(route).at(-1)!.state, "READY");
    const secondRecovered = authority.recoverRouteAfterControllerCrash({
      ...attributed,
      recoveryOperationId: "recovery-draining-controller-crash-2",
      traceId: "trace-draining-controller-crash-2",
    });
    assert.equal(secondRecovered.recoveryKind, "DRAINING_CAPTURE_ABORTED");
    assert.equal(secondRecovered.abortedMutationId, secondCapture.turnId);
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, null);
    assert.deepEqual(
      authority.listWorkspaceCandidates(route).map((candidate) => [candidate.manifestId, candidate.state]),
      [
        [committedCandidate.manifestId, "READY"],
        [orphanedCandidate.manifestId, "ORPHANED"],
        [secondOrphanedCandidate.manifestId, "ORPHANED"],
      ],
    );
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.equal(
        (raw.prepare("SELECT COUNT(*) AS count FROM controller_crash_route_recoveries WHERE route_id = ?")
          .get(route.routeId) as { count: number }).count,
        2,
      );
    } finally {
      raw.close();
    }
    const lifecycle = authority.getRouteLifecycle(route.routeId)!;
    assert.equal(lifecycle.routeState, "DRAINING");
    assert.equal(lifecycle.retirementState, "FROZEN");
    assert.throws(() => authority.finishScopeDrain(drain), expectCode("ROUTE_RETIREMENT_STATE"));
    assert.throws(() => authority.finishMutation(capture), expectCode("MUTATION_NOT_RUNNING"));
  } finally {
    cleanup();
  }
});

test("attributed PREPARED restore recovery persists, fences, and terminalizes before startup cleanup", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "prepared-controller-crash",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "prepared-controller-crash")],
    });
    const route = batch.routes[0]!;
    const workspace = authority.getWorkspaceSession(route)!;
    const restore = authority.beginServicePreparedRouteRestore(batch, route, {
      mutationId: "restore-running-during-controller-crash",
      servicePrincipalId: "service:preparing-owner",
      traceId: "trace-original-preparing-restore",
      leaseTtlMs: 10_000,
    });
    const lifecycle = authority.getRouteLifecycle(route.routeId)!;
    const restoreOperation = authority.listWorkspaceOperations(route)[0]!;
    const attributed = {
      orgId: route.orgId,
      agentId: route.agentId,
      sessionId: route.sessionId,
      scopeId: route.scopeId,
      scopeEpoch: route.scopeEpoch,
      batchId: route.batchId,
      batchMemberOrdinal: route.batchMemberOrdinal,
      deploymentEpoch: route.deploymentEpoch,
      routeId: route.routeId,
      generation: route.generation,
      sandboxInstanceId: route.sandboxInstanceId,
      configRevision: route.configRevision,
      restoreRecoveryOperationId: "recovery-prepared-controller-crash-1",
      servicePrincipalId: "service:controller-recovery",
      traceId: "trace-prepared-controller-crash",
      reason: "trusted controller abandoned one crash-left prepared restore",
      cleanupCause: "TRUSTED_ABANDONMENT" as const,
      expectedWorkspaceManifestId: route.expectedWorkspaceManifestId,
      expectedWorkspaceRevision: route.expectedWorkspaceRevision,
      restoreOperationId: restoreOperation.operationId,
      expectedRestoreState: "RUNNING" as const,
    } as const;

    assert.throws(
      () => authority.claimPreparedRestoreAfterControllerCrash({ ...attributed, routeId: "wrong-prepared-route" }, null),
      expectCode("ROUTE_NOT_CURRENT"),
    );
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, restore.turnId);
    const claimed = authority.claimPreparedRestoreAfterControllerCrash(attributed, null);
    assert.deepEqual(
      {
        state: claimed.state,
        terminalRestoreResult: claimed.terminalRestoreResult,
        cleanupCause: claimed.cleanupCause,
        restoreOperationId: claimed.restoreOperationId,
        expectedRestoreState: claimed.expectedRestoreState,
        expectedWorkspaceManifestId: claimed.expectedWorkspaceManifestId,
        expectedWorkspaceRevision: claimed.expectedWorkspaceRevision,
      },
      {
        state: "CLAIMED",
        terminalRestoreResult: null,
        cleanupCause: "TRUSTED_ABANDONMENT",
        restoreOperationId: restoreOperation.operationId,
        expectedRestoreState: "RUNNING",
        expectedWorkspaceManifestId: route.expectedWorkspaceManifestId,
        expectedWorkspaceRevision: route.expectedWorkspaceRevision,
      },
    );
    assert.match(claimed.immutableInputDigest, /^[a-f0-9]{64}$/);
    assert.deepEqual(authority.claimPreparedRestoreAfterControllerCrash(attributed, null), claimed);
    assert.throws(
      () => authority.claimPreparedRestoreAfterControllerCrash({ ...attributed, reason: "changed" }, null),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.throws(
      () => authority.claimPreparedRestoreAfterControllerCrash({
        ...attributed,
        restoreRecoveryOperationId: "recovery-prepared-controller-crash-second-claim",
      }, null),
      expectCode("RECOVERY_OPERATION_CONFLICT"),
    );
    assert.equal(authority.listWorkspaceOperations(route)[0]!.state, "RUNNING");
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, restore.turnId);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "PREPARED");
    assert.throws(() => authority.planWorkspaceRestore(restore), expectCode("INVALID_LEASE"));

    const recovered = authority.finishPreparedRestoreCrashRecovery(claimed);
    assert.equal(recovered.state, "COMPLETED");
    assert.equal(recovered.terminalRestoreResult, "TRUSTED_ABORTED");
    assert.deepEqual(authority.finishPreparedRestoreCrashRecovery(recovered), recovered);
    const execution = authority.getSessionExecution(route)!;
    assert.equal(execution.preparedRouteId, route.routeId);
    assert.equal(execution.currentRouteId, null);
    assert.equal(execution.runningTurnId, null);
    assert.equal(execution.workspaceManifestId, workspace.currentManifestId);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "PREPARED");
    assert.deepEqual(
      authority.listWorkspaceOperations(route).map((operation) => ({
        mutationId: operation.mutationId,
        state: operation.state,
        errorCode: operation.errorCode,
        targetRouteId: operation.targetRouteId,
      })),
      [{
        mutationId: restore.turnId,
        state: "ABORTED",
        errorCode: "CONTROLLER_CRASH_RECOVERY",
        targetRouteId: route.routeId,
      }],
    );
    assert.deepEqual(authority.readCommittedTranscript(route), []);
    assert.deepEqual(authority.listWorkspaceCandidates(route), []);
    assert.throws(() => authority.planWorkspaceRestore(restore), expectCode("INVALID_LEASE"));

    const secondRestore = authority.beginServicePreparedRouteRestore(batch, route, {
      mutationId: "restore-running-during-second-controller-crash",
      servicePrincipalId: "service:preparing-owner",
      traceId: "trace-second-preparing-restore",
      leaseTtlMs: 10_000,
    });
    assert.deepEqual(authority.claimPreparedRestoreAfterControllerCrash(attributed, null), recovered);
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, secondRestore.turnId);
    assert.equal(authority.listWorkspaceOperations(route).at(-1)!.state, "RUNNING");
    const secondOperation = authority.listWorkspaceOperations(route).at(-1)!;
    const secondClaim = authority.claimPreparedRestoreAfterControllerCrash({
      ...attributed,
      restoreRecoveryOperationId: "recovery-prepared-controller-crash-2",
      traceId: "trace-prepared-controller-crash-2",
      restoreOperationId: secondOperation.operationId,
    }, null);
    const secondRecovered = authority.finishPreparedRestoreCrashRecovery(secondClaim);
    assert.equal(secondRecovered.terminalRestoreResult, "TRUSTED_ABORTED");
    assert.notEqual(secondRecovered.restoreRecoveryOperationId, recovered.restoreRecoveryOperationId);
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, null);
    assert.deepEqual(
      authority.listWorkspaceOperations(route).map((operation) => [operation.mutationId, operation.state, operation.errorCode]),
      [
        [restore.turnId, "ABORTED", "CONTROLLER_CRASH_RECOVERY"],
        [secondRestore.turnId, "ABORTED", "CONTROLLER_CRASH_RECOVERY"],
      ],
    );

    const nextEpoch = cleanupPreparedBatch(authority, batch, "prepared_controller_crash");
    assert.equal(nextEpoch, route.scopeEpoch + 1);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "FAILED");
    assert.deepEqual(
      authority.claimPreparedRestoreAfterControllerCrash(attributed, null),
      recovered,
      "replay survives later startup cleanup",
    );
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.deepEqual(
        { ...raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(restore.turnId) },
        { status: "ABORTED", abort_reason: "CONTROLLER_CRASH_RECOVERY" },
      );
      assert.deepEqual(
        { ...raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(secondRestore.turnId) },
        { status: "ABORTED", abort_reason: "CONTROLLER_CRASH_RECOVERY" },
      );
      assert.equal(
        (raw.prepare("SELECT COUNT(*) AS count FROM prepared_restore_crash_recoveries WHERE route_id = ?")
          .get(route.routeId) as { count: number }).count,
        2,
      );
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("EXPIRED compute recovery is exact and idempotent without disturbing a newer active mutation", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const route = activate(authority);
    const committed = begin(authority, route, "turn-committed-before-route-expiry");
    authority.appendPendingTranscript(committed, {
      entryId: "committed-before-route-expiry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "committed-before-route-expiry",
      entry: { text: "survives route expiry recovery" },
    });
    const committedCandidate = readyWorkspaceCandidate(authority, committed, "workspace-before-route-expiry");
    authority.finishMutation(committed, { workspaceCandidate: committedCandidate });
    const before = authority.getSessionExecution(route)!;

    const expiryWriter = new (awaitableDatabaseSync())(databasePath);
    try {
      expiryWriter.prepare("UPDATE route_generations SET expires_at_ms = 0 WHERE route_id = ?").run(route.routeId);
      expiryWriter.prepare(
        "UPDATE platform_session_execution SET current_route_expires_at_ms = 0 WHERE current_route_id = ?",
      ).run(route.routeId);
    } finally {
      expiryWriter.close();
    }
    assert.deepEqual(authority.loadActiveRoutes(route.scopeId), []);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "EXPIRED");
    const identity = controllerCrashRouteIdentity(authority, route);
    const attributed = {
      ...identity,
      recoveryOperationId: "recovery-expired-controller-crash-1",
      servicePrincipalId: "service:controller-recovery",
      traceId: "trace-expired-controller-crash",
    };
    const claimed = authority.recoverRouteAfterControllerCrash(attributed);
    assert.deepEqual(
      {
        recoveryKind: claimed.recoveryKind,
        priorRouteState: claimed.priorRouteState,
        resultRouteState: claimed.resultRouteState,
        abortedMutationId: claimed.abortedMutationId,
        abortReason: claimed.abortReason,
        allocatedContainerId: claimed.allocatedContainerId,
      },
      {
        recoveryKind: "EXPIRED_COMPUTE_CLAIMED",
        priorRouteState: "EXPIRED",
        resultRouteState: "EXPIRED",
        abortedMutationId: null,
        abortReason: null,
        allocatedContainerId: identity.allocatedContainerId,
      },
    );
    assert.deepEqual(authority.recoverRouteAfterControllerCrash(attributed), claimed);
    const after = authority.getSessionExecution(route)!;
    assert.equal(after.currentRouteId, null);
    assert.equal(after.workspaceManifestId, before.workspaceManifestId);
    assert.equal(after.committedLeafId, before.committedLeafId);
    assert.equal(after.revision, before.revision);
    assert.deepEqual(authority.readCommittedTranscript(route).map((entry) => entry.entryId), ["committed-before-route-expiry"]);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "EXPIRED");

    const replacement = activate(
      authority,
      authority.getScope(route.scopeId).epoch,
      routeSpec(authority, "after-expired-claim"),
    );
    assert.deepEqual(
      authority.recoverRouteAfterControllerCrash(attributed),
      claimed,
      "an already-recorded exact cleanup claim remains replayable after a newer route starts",
    );

    const secondExpiryWriter = new (awaitableDatabaseSync())(databasePath);
    try {
      secondExpiryWriter.prepare("UPDATE route_generations SET expires_at_ms = 0 WHERE route_id = ?").run(replacement.routeId);
      secondExpiryWriter.prepare(
        "UPDATE platform_session_execution SET current_route_expires_at_ms = 0 WHERE current_route_id = ?",
      ).run(replacement.routeId);
    } finally {
      secondExpiryWriter.close();
    }
    assert.deepEqual(authority.loadActiveRoutes(replacement.scopeId), []);
    const unclaimedExpiredIdentity = controllerCrashRouteIdentity(authority, replacement);
    const newer = activate(
      authority,
      authority.getScope(replacement.scopeId).epoch,
      routeSpec(authority, "newer-than-unclaimed-expired"),
    );
    assert.equal(newer.generation, replacement.generation + 1);
    const newerTurn = begin(authority, newer, "turn-running-on-newer-route");
    authority.appendPendingTranscript(newerTurn, {
      entryId: "pending-on-newer-route",
      parentEntryId: "committed-before-route-expiry",
      expectedLeafId: "committed-before-route-expiry",
      nextLeafId: "pending-on-newer-route",
      entry: { text: "newer generation stays running" },
    });
    readyWorkspaceCandidate(authority, newerTurn, "workspace-on-newer-route");
    const newerExecutionBefore = authority.getSessionExecution(newer)!;
    const committedBeforeOldClaim = authority.readCommittedTranscript(newer);
    const stagedBeforeOldClaim = authority.listStagedTranscriptAudit(newer);
    const candidatesBeforeOldClaim = authority.listWorkspaceCandidates(newer);
    const allocatedContainerId = unclaimedExpiredIdentity.allocatedContainerId!;
    const wrongAllocatedContainerId = `${allocatedContainerId[0] === "0" ? "1" : "0"}${allocatedContainerId.slice(1)}`;
    const lateAttributed = {
      ...unclaimedExpiredIdentity,
      recoveryOperationId: "recovery-expired-controller-crash-2",
      servicePrincipalId: "service:controller-recovery",
      traceId: "trace-unclaimed-expired-after-newer",
    };
    assert.throws(
      () => authority.recoverRouteAfterControllerCrash({
        ...lateAttributed,
        allocatedContainerId: wrongAllocatedContainerId,
      }),
      expectCode("ROUTE_NOT_CURRENT"),
    );
    const lateClaim = authority.recoverRouteAfterControllerCrash(lateAttributed);
    assert.equal(lateClaim.recoveryKind, "EXPIRED_COMPUTE_CLAIMED");
    assert.equal(lateClaim.routeId, replacement.routeId);
    assert.equal(lateClaim.allocatedContainerId, unclaimedExpiredIdentity.allocatedContainerId);
    assert.deepEqual(authority.getSessionExecution(newer), newerExecutionBefore);
    assert.deepEqual(authority.readCommittedTranscript(newer), committedBeforeOldClaim);
    assert.deepEqual(authority.listStagedTranscriptAudit(newer), stagedBeforeOldClaim);
    assert.deepEqual(authority.listWorkspaceCandidates(newer), candidatesBeforeOldClaim);
    assert.equal(authority.getRouteLifecycle(newer.routeId)!.routeState, "ACTIVE");
    assert.equal(authority.getRouteLifecycle(replacement.routeId)!.routeState, "EXPIRED");
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.equal(
        (raw.prepare("SELECT COUNT(*) AS count FROM controller_crash_route_recoveries").get() as { count: number }).count,
        2,
      );
      assert.equal(
        (raw.prepare("SELECT state FROM route_generations WHERE route_id = ?").get(replacement.routeId) as { state: string }).state,
        "EXPIRED",
      );
      assert.deepEqual(
        { ...raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(newerTurn.turnId) },
        { status: "RUNNING", abort_reason: null },
      );
    } finally {
      raw.close();
    }
    assert.equal(authority.abortMutation(newerTurn, "test cleanup"), true);
  } finally {
    cleanup();
  }
});

test("batch activation rolls back every route when one Session no longer accepts its prepared binding", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const second = routeSpec(authority, "two", testSession(authority, 1));
    const batch = authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "one"), second],
    });
    const healthyRoutes = attestPreparedRoutes(authority, batch);
    const conflicted = batch.routes[0]!;
    const database = new (awaitableDatabaseSync())(databasePath);
    try {
      database
        .prepare(`UPDATE platform_session_execution
                  SET prepared_route_id = NULL, prepared_route_expires_at_ms = NULL,
                      current_route_id = ?, current_generation = ?, current_route_expires_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .run(
          conflicted.routeId,
          conflicted.generation,
          Date.now() + 60_000,
          conflicted.orgId,
          conflicted.agentId,
          conflicted.sessionId,
        );
    } finally {
      database.close();
    }

    assert.throws(() => authority.activatePreparedRouteBatch(batch, healthyRoutes), expectCode("BATCH_NOT_CURRENT"));
    const audit = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      const routeStates = audit
        .prepare("SELECT state FROM route_generations WHERE batch_id = ? ORDER BY route_id")
        .all(batch.batchId) as Array<{ state: string }>;
      assert.deepEqual(routeStates.map((row) => row.state), ["PREPARED", "PREPARED"]);
      assert.equal(
        (audit.prepare("SELECT state FROM route_batches WHERE batch_id = ?").get(batch.batchId) as { state: string })
          .state,
        "PREPARED",
      );
      assert.equal(authority.getScope("fleet-spec-a").state, "PREPARING");
    } finally {
      audit.close();
    }
  } finally {
    cleanup();
  }
});

// Kept behind a function so the test's primary import surface remains the authority module.
function awaitableDatabaseSync(): typeof import("node:sqlite").DatabaseSync {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return requireNodeSqlite();
}

function requireNodeSqlite(): typeof import("node:sqlite").DatabaseSync {
  // This test file is ESM; createRequire avoids a top-level implementation import.
  return createNodeRequire(import.meta.url)("node:sqlite").DatabaseSync as typeof import("node:sqlite").DatabaseSync;
}

import { createRequire as createNodeRequire } from "node:module";

interface UnsafeCachedPublication {
  readonly entryId: string;
  readonly parentEntryId: string | null;
  readonly turnSequence: number;
  readonly entryJson: string;
  readonly actorId: string;
  readonly traceId: string;
  readonly generation: number;
  readonly configRevision: string;
}

/**
 * Test-only negative control for the forbidden check-then-write design. It validates
 * authority now, caches publication data, and returns a writer that deliberately does
 * not revalidate mutation/route/generation in its later transaction. This helper lives
 * only in the test module; production code must never expose an equivalent seam.
 */
function unsafePointCheckedPublicationForTest(
  authority: RigControlPlaneAuthority,
  databasePath: string,
  lease: MutationLease,
): () => void {
  authority.assertMutation(lease);
  const snapshot = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
  let cached: UnsafeCachedPublication;
  try {
    const row = snapshot
      .prepare(`SELECT p.entry_id, p.parent_entry_id, p.sequence, p.entry_json,
                       m.actor_id, m.trace_id, m.generation, m.config_revision
                FROM pending_transcript_entries p JOIN mutations m USING(turn_id)
                WHERE p.turn_id = ? AND p.visibility = 'PENDING'
                ORDER BY p.sequence LIMIT 1`)
      .get(lease.turnId) as
      | {
          entry_id: string;
          parent_entry_id: string | null;
          sequence: number;
          entry_json: string;
          actor_id: string;
          trace_id: string;
          generation: number;
          config_revision: string;
        }
      | undefined;
    assert.ok(row, "unsafe negative control requires one cached pending entry");
    cached = {
      entryId: row.entry_id,
      parentEntryId: row.parent_entry_id,
      turnSequence: row.sequence,
      entryJson: row.entry_json,
      actorId: row.actor_id,
      traceId: row.trace_id,
      generation: row.generation,
      configRevision: row.config_revision,
    };
  } finally {
    snapshot.close();
  }

  return () => {
    const writer = new (awaitableDatabaseSync())(databasePath);
    try {
      writer.exec("BEGIN IMMEDIATE");
      const { now_ms: now } = writer
        .prepare("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms")
        .get() as { now_ms: number };
      const { max_sequence: maxSequence } = writer
        .prepare(`SELECT COALESCE(MAX(session_sequence), 0) AS max_sequence FROM transcript_entries
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .get(lease.orgId, lease.agentId, lease.sessionId) as { max_sequence: number };
      writer
        .prepare(`INSERT INTO transcript_entries
          (entry_id, org_id, agent_id, session_id, turn_id, turn_sequence,
           session_sequence, parent_entry_id, actor_id, trace_id, generation,
           config_revision, entry_json, committed_at_ms)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(
          cached.entryId,
          lease.orgId,
          lease.agentId,
          lease.sessionId,
          lease.turnId,
          cached.turnSequence,
          maxSequence + 1,
          cached.parentEntryId,
          cached.actorId,
          cached.traceId,
          cached.generation,
          cached.configRevision,
          cached.entryJson,
          now,
        );
      writer
        .prepare(`UPDATE platform_session_execution
                  SET committed_leaf_id = ?, revision = revision + 1, updated_at_ms = ?
                  WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .run(cached.entryId, now, lease.orgId, lease.agentId, lease.sessionId);
      writer.exec("COMMIT");
    } catch (error) {
      if (writer.isTransaction) writer.exec("ROLLBACK");
      throw error;
    } finally {
      writer.close();
    }
  };
}

test("finish publishes Transcript, leaf, Workspace pointer, and effect intents together", () => {
  const { authority, cleanup } = fixture();
  try {
    const route = activate(authority);
    const lease = begin(authority, route, "turn-commit");
    assert.equal(
      authority.appendPendingTranscript(lease, {
        entryId: "entry-user",
        parentEntryId: null,
        expectedLeafId: null,
        nextLeafId: "entry-user",
        entry: { type: "message", role: "user", text: "hello" },
      }),
      1,
    );
    authority.appendPendingTranscript(lease, {
      entryId: "entry-assistant",
      parentEntryId: "entry-user",
      expectedLeafId: "entry-user",
      nextLeafId: "entry-assistant",
      entry: { type: "message", role: "assistant", text: "done" },
    });

    assert.equal(authority.readCommittedTranscript(testSession(authority)).length, 0, "pending rows are not public Transcript rows");
    assert.deepEqual(
      authority.readVisibleTranscript(lease).map((entry) => entry.state),
      ["PENDING", "PENDING"],
    );

    const workspaceCandidate = readyWorkspaceCandidate(authority, lease, "workspace-v1");
    const result = authority.finishMutation(lease, {
      workspaceCandidate,
      effectIntents: [
        {
          effectId: "effect-one",
          idempotencyKey: "agent-one/send/turn-commit/1",
          kind: "send-message",
          payload: { destination: "test-sink", body: "done" },
        },
      ],
    });
    assert.deepEqual(
      { transcriptEntries: result.transcriptEntries, effectIntents: result.effectIntents },
      { transcriptEntries: 2, effectIntents: 1 },
    );
    const committed = authority.readCommittedTranscript(testSession(authority));
    assert.deepEqual(committed.map((entry) => entry.sessionSequence), [1, 2]);
    assert.ok(committed.every((entry) => entry.actorId === lease.actorId));
    assert.ok(committed.every((entry) => entry.traceId === lease.traceId));
    assert.equal(authority.getSessionExecution(testSession(authority))!.committedLeafId, "entry-assistant");
    assert.equal(authority.getSessionExecution(testSession(authority))!.workspaceManifestId, workspaceCandidate.manifestId);
    assert.deepEqual(authority.listEffectIntents(testSession(authority)).map((intent) => intent.status), ["DISPATCHABLE"]);
  } finally {
    cleanup();
  }
});

test("TURN admission durably stores purpose, actor, trace, and ingress before returning", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const route = activate(authority);
    const product = PRODUCT_BY_SESSION.get(sessionMapKey(route))!;
    const missingIngressAssertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
    assert.throws(
      () =>
        authority.beginTurn(route, {
          ...TEST_MODEL_PROFILE,
          turnId: "turn-without-ingress",
          purpose: "WEB_PROMPT",
          actorAssertionId: missingIngressAssertion.actorAssertionId,
          leaseTtlMs: 10_000,
        } as unknown as Parameters<RigControlPlaneAuthority["beginTurn"]>[1]),
      expectCode("INVALID_ARGUMENT"),
    );
    const ingressAssertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
    const lease = authority.beginTurn(route, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-ingress",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web", text: "accepted" },
      actorAssertionId: ingressAssertion.actorAssertionId,
      leaseTtlMs: 10_000,
    });
    const database = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      const row = database
        .prepare(`SELECT purpose, actor_id, trace_id, ingress_json,
                         model_profile_id, model_profile_digest, status
                  FROM mutations WHERE turn_id = ?`)
        .get(lease.turnId) as Record<string, unknown>;
      assert.deepEqual({ ...row }, {
        purpose: "WEB_PROMPT",
        actor_id: lease.actorId,
        trace_id: lease.traceId,
        ingress_json: JSON.stringify({ channel: "web", text: "accepted" }),
        model_profile_id: TEST_MODEL_PROFILE.modelProfileId,
        model_profile_digest: TEST_MODEL_PROFILE.modelProfileDigest,
        status: "RUNNING",
      });
    } finally {
      database.close();
    }
    authority.abortMutation(lease, "test cleanup");
  } finally {
    cleanup();
  }
});

test("TURN accepts only an exact current SESSION_MESSAGE assertion and derives actor plus trace", () => {
  const { authority, product, sessions, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "assertion-scope",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "assertion-one", sessions[0]), routeSpec(authority, "assertion-two", sessions[1])],
    });
    const healthyRoutes = attestPreparedRoutes(authority, batch);
    const [first, second] = authority.activatePreparedRouteBatch(batch, healthyRoutes);
    const wrongAction = product.authorizeSessionOpen(first!.agentId, first!.sessionId);
    assert.throws(
      () => authority.beginTurn(first!, {
        ...TEST_MODEL_PROFILE,
        turnId: "turn-wrong-action",
        purpose: "WEB_PROMPT",
        ingress: { channel: "web" },
        actorAssertionId: wrongAction.actorAssertionId,
        leaseTtlMs: 10_000,
      }),
      expectCode("ACTOR_ASSERTION_INVALID"),
    );

    const wrongSession = product.authorizeSessionMessage(first!.agentId, first!.sessionId);
    assert.throws(
      () => authority.beginTurn(second!, {
        ...TEST_MODEL_PROFILE,
        turnId: "turn-wrong-session",
        purpose: "WEB_PROMPT",
        ingress: { channel: "web" },
        actorAssertionId: wrongSession.actorAssertionId,
        leaseTtlMs: 10_000,
      }),
      expectCode("ACTOR_ASSERTION_INVALID"),
    );

    const exact = product.authorizeSessionMessage(first!.agentId, first!.sessionId);
    const lease = authority.beginTurn(first!, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-exact-assertion",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web" },
      actorAssertionId: exact.actorAssertionId,
      leaseTtlMs: 10_000,
    });
    assert.equal(lease.actorAssertionId, exact.actorAssertionId);
    assert.equal(lease.actorId, product.actorId);
    assert.equal(lease.traceId, exact.traceId);
    assert.equal(lease.modelProfileId, TEST_MODEL_PROFILE.modelProfileId);
    assert.equal(lease.modelProfileDigest, TEST_MODEL_PROFILE.modelProfileDigest);
    authority.abortMutation(lease, "test cleanup");
  } finally {
    cleanup();
  }
});

test("a SESSION_MESSAGE assertion is one-shot across abort and authority restart", () => {
  const { authority, product, databasePath, cleanup } = fixture();
  let peer: RigControlPlaneAuthority | undefined;
  try {
    const route = activate(authority);
    const replayed = product.authorizeSessionMessage(route.agentId, route.sessionId);
    const first = authority.beginTurn(route, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-assertion-first-use",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web" },
      actorAssertionId: replayed.actorAssertionId,
      leaseTtlMs: 10_000,
    });
    authority.abortMutation(first, "first use complete");

    peer = new RigControlPlaneAuthority(databasePath);
    const rebuilt = replaceRetiredRoute(peer, route, "assertion-restart");
    assert.throws(
      () => peer!.beginTurn(rebuilt, {
        ...TEST_MODEL_PROFILE,
        turnId: "turn-assertion-replay",
        purpose: "WEB_PROMPT",
        ingress: { channel: "web" },
        actorAssertionId: replayed.actorAssertionId,
        leaseTtlMs: 10_000,
      }),
      expectCode("ACTOR_ASSERTION_REPLAY"),
    );

    const survivesRestart = product.authorizeSessionMessage(route.agentId, route.sessionId);
    const afterRestart = peer.beginTurn(rebuilt, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-assertion-after-restart",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web" },
      actorAssertionId: survivesRestart.actorAssertionId,
      leaseTtlMs: 10_000,
    });
    assert.equal(peer.abortMutation(afterRestart, "restart cleanup"), true);
  } finally {
    peer?.close();
    cleanup();
  }
});

test("interaction revocation invalidates both unconsumed and already-running TURN assertions", () => {
  const { authority, product, databasePath, cleanup } = fixture();
  try {
    const route = activate(authority);
    const beforeAdmission = product.authorizeSessionMessage(route.agentId, route.sessionId);
    let grantVersion = product.setMessageGrant(route.agentId, false, 1);
    assert.throws(
      () => authority.beginTurn(route, {
        ...TEST_MODEL_PROFILE,
        turnId: "turn-revoked-before-admission",
        purpose: "WEB_PROMPT",
        ingress: { channel: "web" },
        actorAssertionId: beforeAdmission.actorAssertionId,
        leaseTtlMs: 10_000,
      }),
      expectCode("ACTOR_ASSERTION_INVALID"),
    );

    grantVersion = product.setMessageGrant(route.agentId, true, grantVersion);
    const inFlightAssertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
    const lease = authority.beginTurn(route, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-revoked-in-flight",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web" },
      actorAssertionId: inFlightAssertion.actorAssertionId,
      leaseTtlMs: 10_000,
    });
    grantVersion = product.setMessageGrant(route.agentId, false, grantVersion);
    assert.equal(grantVersion, 4);
    assert.throws(
      () => authority.appendPendingTranscript(lease, {
        entryId: "must-not-stage-after-revocation",
        parentEntryId: null,
        expectedLeafId: null,
        nextLeafId: "must-not-stage-after-revocation",
        entry: { text: "revoked" },
      }),
      expectCode("ACTOR_ASSERTION_INVALID"),
    );
    assert.equal(authority.getSessionExecution(route)!.runningTurnId, null);
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.deepEqual(
        { ...raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(lease.turnId) },
        { status: "ABORTED", abort_reason: "ACTOR_ASSERTION_INVALID" },
      );
      assert.equal(
        raw.prepare("SELECT 1 FROM pending_transcript_entries WHERE entry_id = ?").get("must-not-stage-after-revocation"),
        undefined,
        "the exceptional classification commit must not include the rejected business write",
      );
    } finally {
      raw.close();
    }
  } finally {
    cleanup();
  }
});

test("an independent replacement process is side-effect free until durable abort and old-first drain complete", () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const initial = authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "running-one"),
        routeSpec(authority, "drain-two", testSession(authority, 1)),
      ],
    });
    const initialHealthyRoutes = attestPreparedRoutes(authority, initial);
    const activeRoutes = authority.activatePreparedRouteBatch(initial, initialHealthyRoutes);
    const oldRoute = activeRoutes.find((route) => route.sessionId === testSession(authority).sessionId);
    const remainingRoute = activeRoutes.find((route) => route.sessionId === testSession(authority, 1).sessionId);
    assert.ok(oldRoute);
    assert.ok(remainingRoute);
    const staleLease = begin(authority, oldRoute, "turn-stale");
    authority.appendPendingTranscript(staleLease, {
      entryId: "stale-entry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "stale-entry",
      entry: { text: "must never publish" },
    });
    const replacementInput = {
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: oldRoute.scopeEpoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        routeSpec(authority, "replacement-one"),
        routeSpec(authority, "replacement-two", testSession(authority, 1)),
      ],
    } as const;
    const beforeConcurrentAttempt = replacementAuthoritySnapshot(databasePath, oldRoute.scopeId);
    assert.deepEqual(
      prepareRouteBatchInChild(databasePath, replacementInput),
      { ok: false, code: "SESSION_BUSY", message: "AuthorityError: route preparation requires the prior scope to reach IDLE" },
    );
    assert.deepEqual(
      replacementAuthoritySnapshot(databasePath, oldRoute.scopeId),
      beforeConcurrentAttempt,
      "replacement refusal must not change generation, batch, route, mutation, or pending Transcript state",
    );
    assert.throws(
      () => authority.beginScopeDrain({
        scopeId: "fleet-spec-a",
        expectedScopeEpoch: oldRoute.scopeEpoch,
        servicePrincipalId: "service:test-lifecycle",
        traceId: "trace-running-mutation",
        leaseTtlMs: 10_000,
      }),
      expectCode("SESSION_BUSY"),
    );
    assert.equal(authority.getScope(oldRoute.scopeId).state, "ACTIVE");
    assert.deepEqual(
      authority.loadActiveRoutes(oldRoute.scopeId).map((route) => route.routeId).sort(),
      [oldRoute.routeId, remainingRoute.routeId].sort(),
    );
    authority.renewRoute(oldRoute, 10_000);
    assert.equal(authority.abortMutation(staleLease, "explicit retirement barrier"), true);
    const afterAbort = replacementAuthoritySnapshot(databasePath, oldRoute.scopeId);
    assert.deepEqual(
      (afterAbort.mutations as readonly Record<string, unknown>[]).find((row) => row.turn_id === staleLease.turnId),
      {
        turn_id: staleLease.turnId,
        org_id: staleLease.orgId,
        agent_id: staleLease.agentId,
        session_id: staleLease.sessionId,
        route_id: staleLease.routeId,
        generation: staleLease.generation,
        status: "ABORTED",
        abort_reason: "explicit retirement barrier",
        finished_at_ms: (afterAbort.mutations as readonly Record<string, unknown>[])
          .find((row) => row.turn_id === staleLease.turnId)!.finished_at_ms,
      },
      "the abort classification must be durable before replacement progresses",
    );
    assert.equal(typeof ((afterAbort.mutations as readonly Record<string, unknown>[])
      .find((row) => row.turn_id === staleLease.turnId)!.finished_at_ms), "number");
    assert.equal(authority.getScope(oldRoute.scopeId).state, "ACTIVE");
    assert.deepEqual(authority.loadActiveRoutes(oldRoute.scopeId).map((route) => route.routeId), [remainingRoute.routeId]);
    const beforeDrain = replacementAuthoritySnapshot(databasePath, oldRoute.scopeId);
    assert.deepEqual(prepareRouteBatchInChild(databasePath, replacementInput).code, "SESSION_BUSY");
    assert.deepEqual(replacementAuthoritySnapshot(databasePath, oldRoute.scopeId), beforeDrain);

    const idleEpoch = drainAndRetire(authority, oldRoute.scopeId);
    assert.deepEqual(authority.getScope(oldRoute.scopeId), {
      scopeId: oldRoute.scopeId,
      epoch: idleEpoch,
      state: "IDLE",
      currentBatchId: null,
    });
    const replacement = authority.prepareRouteBatch({
      ...replacementInput,
      expectedScopeEpoch: idleEpoch,
    });
    assert.equal(authority.loadActiveRoutes("fleet-spec-a").length, 0, "PREPARED replacement is not current authority");
    assert.throws(() => authority.renewRoute(oldRoute, 10_000), expectCode("ROUTE_NOT_CURRENT"));
    assert.throws(
      () =>
        authority.finishMutation(staleLease, {
          effectIntents: [
            { effectId: "stale-effect", idempotencyKey: "stale-effect", kind: "send", payload: {} },
          ],
        }),
      expectCode("MUTATION_NOT_RUNNING"),
    );
    assert.equal(authority.readCommittedTranscript(testSession(authority)).length, 0);
    assert.deepEqual(
      authority.listStagedTranscriptAudit(testSession(authority)).map((entry) => [entry.entryId, entry.visibility, entry.abortReason]),
      [["stale-entry", "ABORTED", "explicit retirement barrier"]],
      "aborted pending Transcript remains auditable rather than being deleted",
    );
    assert.equal(authority.getSessionExecution(testSession(authority))!.workspaceManifestId, null);
    assert.equal(authority.listEffectIntents(testSession(authority)).length, 0);

    const replacementHealthyRoutes = attestPreparedRoutes(authority, replacement);
    const replacementRoutes = authority.activatePreparedRouteBatch(replacement, replacementHealthyRoutes);
    const newRoute = replacementRoutes.find((route) => route.sessionId === oldRoute.sessionId);
    const newRemainingRoute = replacementRoutes.find((route) => route.sessionId === remainingRoute.sessionId);
    assert.ok(newRoute);
    assert.ok(newRemainingRoute);
    assert.equal(newRoute!.generation, oldRoute.generation + 1, "Session generations are monotonic and never reused");
    assert.equal(newRemainingRoute!.generation, remainingRoute.generation + 1);
    const newLease = begin(authority, newRoute!, "turn-after-rotation");
    assert.equal(authority.abortMutation(newLease, "test cleanup"), true);
    assert.equal(
      authority.abortMutation(staleLease, "drain stale worker"),
      false,
      "cleanup cannot rewrite the terminal ABORTED classification",
    );
  } finally {
    cleanup();
  }
});

test("an IPC barrier linearizes finish-or-abort against drain before old-first replacement", async () => {
  for (const terminalOperation of ["finish", "abort"] as const) {
    const { authority, databasePath, cleanup } = fixture();
    const children: ReturnType<typeof fork>[] = [];
    try {
      const initial = authority.prepareRouteBatch({
        scopeId: "fleet-spec-a",
        expectedScopeEpoch: 0,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [
          routeSpec(authority, `${terminalOperation}-race-one`),
          routeSpec(authority, `${terminalOperation}-race-two`, testSession(authority, 1)),
        ],
      });
      const active = authority.activatePreparedRouteBatch(initial, attestPreparedRoutes(authority, initial));
      const route = active.find((candidate) => candidate.sessionId === testSession(authority).sessionId)!;
      const peerRoute = active.find((candidate) => candidate.sessionId === testSession(authority, 1).sessionId)!;
      const lease = begin(authority, route, `${terminalOperation}-racing-with-drain`);
      const entryId = `${terminalOperation}-race-entry`;
      authority.appendPendingTranscript(lease, {
        entryId,
        parentEntryId: null,
        expectedLeafId: null,
        nextLeafId: entryId,
        entry: { terminalOperation },
      });
      const candidate = terminalOperation === "finish"
        ? readyWorkspaceCandidate(authority, lease, `${terminalOperation}-race-candidate`)
        : null;

      const terminalRequest: OrderingChildRequest = terminalOperation === "finish"
        ? { operation: "finish", lease, workspaceCandidate: candidate! }
        : { operation: "abort", lease, reason: "explicit IPC ordering abort" };
      const drainRequest: OrderingChildRequest = {
        operation: "drain",
        input: {
          scopeId: route.scopeId,
          expectedScopeEpoch: route.scopeEpoch,
          servicePrincipalId: "service:ipc-ordering-controller",
          traceId: `trace-ipc-${terminalOperation}-drain`,
          leaseTtlMs: 10_000,
        },
      };
      const terminalChild = spawnOrderingChild(databasePath, terminalRequest);
      children.push(terminalChild);
      const terminalReady = waitForOrderingChildMessage(terminalChild, "ready");
      const drainChild = spawnOrderingChild(databasePath, drainRequest);
      children.push(drainChild);
      const drainReady = waitForOrderingChildMessage(drainChild, "ready");
      await Promise.all([terminalReady, drainReady]);
      const terminalCalling = waitForOrderingChildMessage(terminalChild, "calling");
      const drainCalling = waitForOrderingChildMessage(drainChild, "calling");
      const terminalResultPromise = waitForOrderingChildMessage(terminalChild, "result");
      const drainResultPromise = waitForOrderingChildMessage(drainChild, "result");
      const writerBarrier = new (awaitableDatabaseSync())(databasePath, { timeout: 0 });
      let outcomes: readonly [OrderingChildResult, OrderingChildResult] | undefined;
      try {
        writerBarrier.exec("BEGIN IMMEDIATE");
        terminalChild.send("go");
        drainChild.send("go");
        await Promise.all([terminalCalling, drainCalling]);
        assert.equal(writerBarrier.isTransaction, true, "the parent writer barrier must still block both callers");
        writerBarrier.exec("COMMIT");
        outcomes = await Promise.all([terminalResultPromise, drainResultPromise]);
      } finally {
        if (writerBarrier.isTransaction) writerBarrier.exec("ROLLBACK");
        writerBarrier.close();
      }
      const [terminalResult, drainResult] = outcomes!;

      assert.equal(terminalResult.ok, true, terminalResult.message ?? "terminal child failed without a message");
      if (terminalOperation === "abort") assert.equal(terminalResult.value, true);
      assert.equal(drainResult.operation, "drain");
      assert.ok(
        drainResult.ok || drainResult.code === "SESSION_BUSY",
        `illegal drain outcome: ${JSON.stringify(drainResult)}`,
      );

      if (terminalOperation === "finish") {
        assert.deepEqual(
          authority.readCommittedTranscript(testSession(authority)).map((entry) => entry.entryId),
          [entryId],
        );
        assert.equal(
          authority.getWorkspaceSession(testSession(authority))!.currentManifestId,
          candidate!.manifestId,
        );
        assert.deepEqual(
          authority.listStagedTranscriptAudit(testSession(authority))
            .map((entry) => [entry.entryId, entry.visibility, entry.abortReason]),
          [[entryId, "COMMITTED", null]],
        );
      } else {
        assert.deepEqual(authority.readCommittedTranscript(testSession(authority)), []);
        assert.deepEqual(
          authority.listStagedTranscriptAudit(testSession(authority))
            .map((entry) => [entry.entryId, entry.visibility, entry.abortReason]),
          [[entryId, "ABORTED", "explicit IPC ordering abort"]],
        );
        assert.equal(
          authority.loadActiveRoutes(route.scopeId).some((candidateRoute) => candidateRoute.routeId === route.routeId),
          false,
          "durable abort retires the exact dirtied route before drain can own its peer",
        );
        assert.equal(
          authority.getRouteLifecycle(peerRoute.routeId)!.routeState,
          drainResult.ok ? "DRAINING" : "ACTIVE",
          "the peer is either already owned by the successful drain or remains ACTIVE for the retry",
        );
      }

      const drain = drainResult.ok
        ? drainResult.value as ScopeDrainLease
        : authority.beginScopeDrain(drainRequest.input);
      assert.equal(authority.getScope(route.scopeId).state, "DRAINING");
      const idleEpoch = finishDrainAndRetire(authority, drain);
      assert.deepEqual(authority.getScope(route.scopeId), {
        scopeId: route.scopeId,
        epoch: idleEpoch,
        state: "IDLE",
        currentBatchId: null,
      });

      const replacement = activate(
        authority,
        idleEpoch,
        routeSpec(authority, `${terminalOperation}-race-replacement`, route),
      );
      assert.equal(replacement.generation, route.generation + 1);
      assert.equal(authority.getRouteLifecycle(replacement.routeId)!.startupState, "ACTIVE");
      if (terminalOperation === "finish") {
        assert.deepEqual(
          authority.readCommittedTranscript(testSession(authority)).map((entry) => entry.entryId),
          [entryId],
          "old-first drain and replacement cannot roll back the finish winner",
        );
      } else {
        assert.deepEqual(
          authority.readCommittedTranscript(testSession(authority)),
          [],
          "old-first replacement cannot publish the abort loser's pending entry",
        );
      }
    } finally {
      for (const child of children) {
        if (child.connected) child.disconnect();
        if (child.exitCode === null) child.kill();
      }
      cleanup();
    }
  }
});

test("unsafe separated check/write exhibits a stale commit that the real authority transaction prevents", () => {
  const unsafeFixture = fixture();
  try {
    const oldRoute = activate(unsafeFixture.authority);
    const staleLease = begin(unsafeFixture.authority, oldRoute, "turn-unsafe-toctou");
    unsafeFixture.authority.appendPendingTranscript(staleLease, {
      entryId: "unsafe-stale-entry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "unsafe-stale-entry",
      entry: { text: "the negative control must publish this stale entry" },
    });

    // This closure has already checked and cached authority. The deterministic gap
    // below is the forbidden TOCTOU window that a second point check cannot close.
    const unsafePublish = unsafePointCheckedPublicationForTest(
      unsafeFixture.authority,
      unsafeFixture.databasePath,
      staleLease,
    );
    assert.equal(unsafeFixture.authority.abortMutation(staleLease, "explicit unsafe retirement"), true);
    const replacement = unsafeFixture.authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: unsafeFixture.authority.getScope("fleet-spec-a").epoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(unsafeFixture.authority, "unsafe-toctou-replacement")],
    });
    const replacementHealthyRoutes = attestPreparedRoutes(unsafeFixture.authority, replacement);
    const [freshRoute] = unsafeFixture.authority.activatePreparedRouteBatch(replacement, replacementHealthyRoutes);
    assert.equal(freshRoute!.generation, oldRoute.generation + 1);
    assert.deepEqual(
      unsafeFixture.authority
        .listStagedTranscriptAudit(testSession(unsafeFixture.authority))
        .map((entry) => [entry.entryId, entry.visibility, entry.abortReason]),
      [["unsafe-stale-entry", "ABORTED", "explicit unsafe retirement"]],
      "explicit retirement has already fenced and classified the old Turn",
    );

    const beforeUnsafePublication = unsafeFixture.authority.getSessionExecution(testSession(unsafeFixture.authority))!;
    unsafePublish();
    const staleCommitted = unsafeFixture.authority.readCommittedTranscript(testSession(unsafeFixture.authority));
    assert.equal(
      staleCommitted.length,
      1,
      "unsafe negative control unexpectedly stayed clean; it no longer detects the TOCTOU defect class",
    );
    assert.deepEqual(
      {
        entryId: staleCommitted[0]!.entryId,
        generation: staleCommitted[0]!.generation,
      },
      { entryId: "unsafe-stale-entry", generation: oldRoute.generation },
    );
    const corrupted = unsafeFixture.authority.getSessionExecution(testSession(unsafeFixture.authority))!;
    assert.deepEqual(
      {
        currentGeneration: corrupted.currentGeneration,
        committedLeafId: corrupted.committedLeafId,
        revision: corrupted.revision,
      },
      {
        currentGeneration: freshRoute!.generation,
        committedLeafId: "unsafe-stale-entry",
        revision: beforeUnsafePublication.revision + 1,
      },
      "the unsafe adapter demonstrates old-generation publication under a new current route",
    );
  } finally {
    unsafeFixture.cleanup();
  }

  const realFixture = fixture();
  try {
    const oldRoute = activate(realFixture.authority);
    const staleLease = begin(realFixture.authority, oldRoute, "turn-real-toctou-control");
    realFixture.authority.appendPendingTranscript(staleLease, {
      entryId: "real-fenced-entry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "real-fenced-entry",
      entry: { text: "must remain unpublished" },
    });
    realFixture.authority.assertMutation(staleLease);
    assert.equal(realFixture.authority.abortMutation(staleLease, "explicit real retirement"), true);
    const replacement = realFixture.authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: realFixture.authority.getScope("fleet-spec-a").epoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(realFixture.authority, "real-toctou-replacement")],
    });
    const replacementHealthyRoutes = attestPreparedRoutes(realFixture.authority, replacement);
    const [freshRoute] = realFixture.authority.activatePreparedRouteBatch(replacement, replacementHealthyRoutes);
    const beforeRejectedPublication = realFixture.authority.getSessionExecution(testSession(realFixture.authority))!;
    assert.throws(
      () =>
        realFixture.authority.finishMutation(staleLease, {
          effectIntents: [
            {
              effectId: "must-not-dispatch",
              idempotencyKey: "must-not-dispatch",
              kind: "send",
              payload: {},
            },
          ],
        }),
      expectCode("MUTATION_NOT_RUNNING"),
    );
    assert.deepEqual(realFixture.authority.readCommittedTranscript(testSession(realFixture.authority)), []);
    const current = realFixture.authority.getSessionExecution(testSession(realFixture.authority))!;
    assert.deepEqual(
      {
        currentGeneration: current.currentGeneration,
        committedLeafId: current.committedLeafId,
        workspaceManifestId: current.workspaceManifestId,
        revision: current.revision,
      },
      {
        currentGeneration: freshRoute!.generation,
        committedLeafId: null,
        workspaceManifestId: null,
        revision: beforeRejectedPublication.revision,
      },
    );
    assert.deepEqual(realFixture.authority.listEffectIntents(testSession(realFixture.authority)), []);
    assert.deepEqual(
      realFixture.authority
        .listStagedTranscriptAudit(testSession(realFixture.authority))
        .map((entry) => [entry.entryId, entry.visibility, entry.abortReason]),
      [["real-fenced-entry", "ABORTED", "explicit real retirement"]],
    );
  } finally {
    realFixture.cleanup();
  }
});

test("two stale point reads are not admission; the DB still allows only one TURN-or-ADMIN", () => {
  const { authority, databasePath, cleanup } = fixture();
  let peer: RigControlPlaneAuthority | undefined;
  try {
    const route = activate(authority);
    peer = new RigControlPlaneAuthority(databasePath);

    // Negative control: both would-be writers observe "free" before either asks the
    // authority. Treating these reads as admission would allow both through.
    assert.equal(authority.getSessionExecution(testSession(authority))!.runningTurnId, null);
    assert.equal(peer.getSessionExecution(testSession(authority))!.runningTurnId, null);

    const admin = begin(authority, route, "admin-reload", "ADMIN");
    assert.throws(() => begin(peer!, route, "turn-racing-with-reload", "TURN"), expectCode("SESSION_BUSY"));
    assert.equal(authority.abortMutation(admin, "reload complete"), true);
    const turn = begin(peer, route, "turn-after-admin", "TURN");
    assert.equal(peer.abortMutation(turn, "test cleanup"), true);
  } finally {
    peer?.close();
    cleanup();
  }
});

test("the same Agent can run different Sessions concurrently", () => {
  const { authority, cleanup } = fixture();
  try {
    const prepared = authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "one"), routeSpec(authority, "two", testSession(authority, 1))],
    });
    const healthyRoutes = attestPreparedRoutes(authority, prepared);
    const [first, second] = authority.activatePreparedRouteBatch(prepared, healthyRoutes);
    const firstLease = begin(authority, first!, "parallel-session-one");
    const secondLease = begin(authority, second!, "parallel-session-two");
    assert.equal(authority.getSessionExecution(testSession(authority))!.runningTurnId, firstLease.turnId);
    assert.equal(
      authority.getSessionExecution(testSession(authority, 1))!.runningTurnId,
      secondLease.turnId,
    );
    authority.abortMutation(firstLease, "test cleanup");
    authority.abortMutation(secondLease, "test cleanup");
  } finally {
    cleanup();
  }
});

test("a simultaneous Transcript and Workspace finish survives exact restore and replacement activation", () => {
  const { authority, cleanup } = fixture();
  try {
    const route = activate(authority);
    const lease = begin(authority, route, "turn-before-replacement");
    authority.appendPendingTranscript(lease, {
      entryId: "committed-before-replacement",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "committed-before-replacement",
      entry: { type: "custom", value: "committed" },
    });
    const workspaceCandidate = readyWorkspaceCandidate(authority, lease, "before-replacement");
    authority.finishMutation(lease, { workspaceCandidate });
    const committedWorkspace = authority.getWorkspaceSession(testSession(authority))!;
    assert.equal(committedWorkspace.currentManifestId, workspaceCandidate.manifestId);
    assert.equal(committedWorkspace.revision, 1);
    authority.retireCurrentRouteAfterCommittedComputeFailure(route, {
      servicePrincipalId: "service:test-lifecycle",
      traceId: "trace-finish-before-replacement",
      reason: "compute failed after durable commit",
    });
    const replacement = authority.prepareRouteBatch({
      scopeId: "fleet-spec-a",
      expectedScopeEpoch: authority.getScope("fleet-spec-a").epoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "replacement-after-finish")],
    });
    const prepared = replacement.routes[0]!;
    assert.equal(prepared.expectedWorkspaceManifestId, workspaceCandidate.manifestId);
    assert.equal(prepared.expectedWorkspaceRevision, committedWorkspace.revision);
    const restore = authority.beginServicePreparedRouteRestore(replacement, prepared, {
      mutationId: "restore-finish-before-replacement",
      servicePrincipalId: "service:test-lifecycle",
      traceId: "trace-restore-finish-before-replacement",
      leaseTtlMs: 10_000,
    });
    const restorePlan = authority.planWorkspaceRestore(restore);
    assert.equal(restorePlan.kind, "BUNDLE");
    if (restorePlan.kind === "BUNDLE") {
      assert.equal(restorePlan.manifestId, workspaceCandidate.manifestId);
      assert.equal(restorePlan.bundleDigest, workspaceCandidate.bundleDigest);
    }
    authority.finishMutation(restore, { workspaceRestore: restorePlan });
    const allocated = authority.recordPreparedRouteAllocated(replacement, prepared, {
      ...preparedPhysicalAttestation(prepared, false),
      healthTtlMs: 5_000,
    });
    assert.equal(allocated.routeId, prepared.routeId);
    assert.equal(authority.getRouteLifecycle(prepared.routeId)!.startupState, "ALLOCATED");
    const healthy = authority.recordPreparedRouteHealthy(
      replacement,
      prepared,
      preparedHealthAttestation(prepared),
    );
    assert.equal(authority.getRouteLifecycle(prepared.routeId)!.startupState, "HEALTHY");
    const [active] = authority.activatePreparedRouteBatch(replacement, [healthy]);
    assert.equal(active!.generation, route.generation + 1);
    assert.equal(authority.getRouteLifecycle(prepared.routeId)!.startupState, "ACTIVE");
    assert.deepEqual(
      authority.readCommittedTranscript(testSession(authority)).map((entry) => entry.entryId),
      ["committed-before-replacement"],
    );
    assert.equal(authority.getSessionExecution(testSession(authority))!.committedLeafId, "committed-before-replacement");
    assert.equal(authority.getSessionExecution(testSession(authority))!.workspaceManifestId, workspaceCandidate.manifestId);
    assert.equal(authority.getWorkspaceSession(testSession(authority))!.currentManifestId, workspaceCandidate.manifestId);
    assert.deepEqual(
      authority.listWorkspaceCandidates(testSession(authority)).map((candidate) => [candidate.manifestId, candidate.state]),
      [[workspaceCandidate.manifestId, "READY"]],
      "replacement restore and activation must not orphan or substitute the already committed Workspace",
    );
  } finally {
    cleanup();
  }
});

test("SQLite-time mutation TTL expires and renewal extends authority", async () => {
  const { authority, cleanup } = fixture();
  try {
    const route = activate(authority);
    const short = begin(authority, route, "turn-short", "TURN", 25);
    await new Promise((resolve) => setTimeout(resolve, 45));
    assert.throws(
      () => authority.appendPendingTranscript(short, {
        entryId: "too-late",
        parentEntryId: null,
        expectedLeafId: null,
        nextLeafId: "too-late",
        entry: {},
      }),
      expectCode("LEASE_EXPIRED"),
    );

    const rebuilt = replaceRetiredRoute(authority, route, "after-expired-turn");
    const next = begin(authority, rebuilt, "turn-renewed", "TURN", 50);
    await new Promise((resolve) => setTimeout(resolve, 20));
    const renewed = authority.renewMutation(next, 500);
    await new Promise((resolve) => setTimeout(resolve, 55));
    assert.equal(
      authority.appendPendingTranscript(renewed, {
        entryId: "after-renew",
        parentEntryId: null,
        expectedLeafId: null,
        nextLeafId: "after-renew",
        entry: {},
      }),
      1,
    );
    authority.abortMutation(renewed, "test cleanup");
  } finally {
    cleanup();
  }
});

test("prepared-route expiry terminalizes its restore before replacement restore succeeds", async () => {
  const { authority, databasePath, cleanup } = fixture();
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "prepared-expiry",
      expectedScopeEpoch: 0,
      preparationTtlMs: 25,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "prepared-expiry")],
    });
    const route = batch.routes[0]!;
    const workspace = authority.getWorkspaceSession(route)!;
    const restore = authority.beginServicePreparedRouteRestore(batch, route, {
      mutationId: "restore-expired-with-prepared-route",
      servicePrincipalId: "service:test-lifecycle",
      traceId: "trace-restore-expired-with-prepared-route",
      leaseTtlMs: 10_000,
    });
    await new Promise((resolve) => setTimeout(resolve, 45));
    assert.throws(() => authority.activatePreparedRouteBatch(batch, []), expectCode("BATCH_EXPIRED"));
    assert.deepEqual(authority.getScope("prepared-expiry"), {
      scopeId: "prepared-expiry",
      epoch: 1,
      state: "PREPARING",
      currentBatchId: batch.batchId,
    });
    const execution = authority.getSessionExecution(testSession(authority))!;
    assert.equal(execution.preparedRouteId, route.routeId);
    assert.equal(execution.currentRouteId, null);
    assert.equal(execution.nextGeneration, 2, "an expired generation is never reused");
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.equal(
        (raw.prepare("SELECT state FROM route_batches WHERE batch_id = ?").get(batch.batchId) as { state: string }).state,
        "PREPARED",
      );
      assert.equal(
        (raw.prepare("SELECT state FROM route_generations WHERE batch_id = ?").get(batch.batchId) as { state: string }).state,
        "PREPARED",
      );
      assert.deepEqual(
        { ...(raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(restore.turnId) as object) },
        { status: "RUNNING", abort_reason: null },
      );
      assert.deepEqual(
        {
          ...(raw.prepare("SELECT state, error_code FROM workspace_operations WHERE mutation_id = ?").get(
            restore.turnId,
          ) as object),
        },
        { state: "RUNNING", error_code: null },
      );
      assert.equal(
        (raw.prepare("SELECT COUNT(*) AS count FROM prepared_route_startup_cleanup_operations")
          .get() as { count: number }).count,
        0,
      );
    } finally {
      raw.close();
    }
    const operation = authority.listWorkspaceOperations(route)[0]!;
    const crashRecovery = authority.claimPreparedRestoreAfterControllerCrash({
      orgId: route.orgId,
      agentId: route.agentId,
      sessionId: route.sessionId,
      scopeId: route.scopeId,
      scopeEpoch: route.scopeEpoch,
      batchId: route.batchId,
      batchMemberOrdinal: route.batchMemberOrdinal,
      deploymentEpoch: route.deploymentEpoch,
      routeId: route.routeId,
      generation: route.generation,
      sandboxInstanceId: route.sandboxInstanceId,
      configRevision: route.configRevision,
      restoreRecoveryOperationId: "recovery-prepared-database-expiry",
      servicePrincipalId: "service:test-lifecycle",
      traceId: "trace-recovery-prepared-database-expiry",
      reason: "database-time expiry recovery must precede prepared cleanup",
      cleanupCause: "DATABASE_TIME_EXPIRY",
      expectedWorkspaceManifestId: route.expectedWorkspaceManifestId,
      expectedWorkspaceRevision: route.expectedWorkspaceRevision,
      restoreOperationId: operation.operationId,
      expectedRestoreState: "RUNNING",
    }, null);
    assert.equal(crashRecovery.state, "CLAIMED");
    assert.equal(authority.getRouteLifecycle(route.routeId)!.startupState, "INTENDED");
    const terminalRecovery = authority.finishPreparedRestoreCrashRecovery(crashRecovery);
    assert.equal(terminalRecovery.terminalRestoreResult, "TRUSTED_ABORTED");
    const replacementEpoch = cleanupPreparedBatch(
      authority,
      batch,
      "prepared_expiry",
      "PREPARATION_TTL_EXPIRED",
      true,
    );
    assert.equal(replacementEpoch, 2);
    assert.deepEqual(authority.getScope("prepared-expiry"), {
      scopeId: "prepared-expiry",
      epoch: replacementEpoch,
      state: "IDLE",
      currentBatchId: null,
    });
    assert.equal(authority.getSessionExecution(testSession(authority))!.preparedRouteId, null);
    assert.equal(authority.getRouteLifecycle(route.routeId)!.routeState, "FAILED");
    const replacement = authority.prepareRouteBatch({
      scopeId: "prepared-expiry",
      expectedScopeEpoch: replacementEpoch,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "after-prepared-expiry")],
    });
    const healthyRoutes = attestPreparedRoutes(authority, replacement);
    const [active] = authority.activatePreparedRouteBatch(replacement, healthyRoutes);
    assert.equal(active!.generation, route.generation + 1);
  } finally {
    cleanup();
  }
});

test("authority reopen reconciles an expired current route and aborts its pending TURN", async () => {
  const { authority, product, databasePath, cleanup } = fixture();
  let peer: RigControlPlaneAuthority | undefined;
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: "current-route-expiry",
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [routeSpec(authority, "current-route-expiry")],
    });
    const healthyRoutes = attestPreparedRoutes(authority, batch);
    const [route] = authority.activatePreparedRouteBatch(batch, healthyRoutes);
    const assertion = product.authorizeSessionMessage(route!.agentId, route!.sessionId);
    const lease = authority.beginTurn(route!, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-current-route-expiry",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web" },
      actorAssertionId: assertion.actorAssertionId,
      leaseTtlMs: 10_000,
    });
    authority.appendPendingTranscript(lease, {
      entryId: "pending-current-route-expiry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "pending-current-route-expiry",
      entry: { text: "must expire" },
    });
    // Expiry is the input to this reopen/reconciliation test, not a scheduler race.
    // Force the persisted route deadline into the past only after pending state exists;
    // a 5 ms live TTL made unrelated parallel-test load decide whether setup succeeded.
    const expiryWriter = new (awaitableDatabaseSync())(databasePath);
    try {
      expiryWriter.prepare("UPDATE route_generations SET expires_at_ms = 0 WHERE route_id = ?").run(route!.routeId);
      expiryWriter.prepare(
        "UPDATE platform_session_execution SET current_route_expires_at_ms = 0 WHERE current_route_id = ?",
      ).run(route!.routeId);
    } finally {
      expiryWriter.close();
    }

    peer = new RigControlPlaneAuthority(databasePath);
    assert.deepEqual(peer.getScope("current-route-expiry"), {
      scopeId: "current-route-expiry",
      epoch: 2,
      state: "IDLE",
      currentBatchId: null,
    });
    const execution = peer.getSessionExecution(route!)!;
    assert.equal(execution.currentRouteId, null);
    assert.equal(execution.currentGeneration, null);
    assert.equal(execution.runningTurnId, null);
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.deepEqual(
        { ...raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(lease.turnId) },
        { status: "EXPIRED", abort_reason: "ROUTE_EXPIRED" },
      );
      assert.deepEqual(
        { ...raw.prepare("SELECT visibility, abort_reason FROM pending_transcript_entries WHERE turn_id = ?").get(lease.turnId) },
        { visibility: "ABORTED", abort_reason: "ROUTE_EXPIRED" },
      );
    } finally {
      raw.close();
    }
  } finally {
    peer?.close();
    cleanup();
  }
});

test("authority reopen retires a route whose expired Turn may have dirtied its Workspace", async () => {
  const { authority, product, databasePath, cleanup } = fixture();
  let peer: RigControlPlaneAuthority | undefined;
  try {
    const route = activate(authority);
    const assertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
    const lease = authority.beginTurn(route, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-running-marker-expiry",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web" },
      actorAssertionId: assertion.actorAssertionId,
      leaseTtlMs: 5,
    });
    authority.appendPendingTranscript(lease, {
      entryId: "pending-running-marker-expiry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "pending-running-marker-expiry",
      entry: { text: "must expire" },
    });
    await new Promise((resolve) => setTimeout(resolve, 25));

    peer = new RigControlPlaneAuthority(databasePath);
    const execution = peer.getSessionExecution(route)!;
    assert.equal(execution.currentRouteId, null);
    assert.equal(execution.currentGeneration, null);
    assert.equal(execution.runningTurnId, null);
    assert.equal(peer.loadActiveRoutes(route.scopeId).length, 0);
    const raw = new (awaitableDatabaseSync())(databasePath, { readOnly: true });
    try {
      assert.deepEqual(
        { ...raw.prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?").get(lease.turnId) },
        { status: "EXPIRED", abort_reason: "LEASE_EXPIRED" },
      );
      assert.deepEqual(
        { ...raw.prepare("SELECT visibility, abort_reason FROM pending_transcript_entries WHERE turn_id = ?").get(lease.turnId) },
        { visibility: "ABORTED", abort_reason: "LEASE_EXPIRED" },
      );
    } finally {
      raw.close();
    }
    assert.throws(
      () => peer!.assertCurrentRoute(route),
      expectCode("ROUTE_NOT_CURRENT"),
    );
    const rebuilt = replaceRetiredRoute(peer, route, "after-running-marker-expiry");
    const replacementAssertion = product.authorizeSessionMessage(rebuilt.agentId, rebuilt.sessionId);
    const replacement = peer.beginTurn(rebuilt, {
      ...TEST_MODEL_PROFILE,
      turnId: "turn-after-running-marker-expiry",
      purpose: "WEB_PROMPT",
      ingress: { channel: "web" },
      actorAssertionId: replacementAssertion.actorAssertionId,
      leaseTtlMs: 10_000,
    });
    peer.abortMutation(replacement, "test cleanup");
  } finally {
    peer?.close();
    cleanup();
  }
});

test("a bounded SQLite writer lock fails closed as typed UNAVAILABLE", () => {
  const { authority, databasePath, cleanup } = fixture();
  let peer: RigControlPlaneAuthority | undefined;
  const locker = new (awaitableDatabaseSync())(databasePath, { timeout: 0 });
  try {
    activate(authority);
    peer = new RigControlPlaneAuthority(databasePath, { timeoutMs: 1 });
    locker.exec("BEGIN IMMEDIATE");
    assert.throws(() => peer!.retireScope("fleet-spec-a", 1), expectCode("UNAVAILABLE"));
    locker.exec("ROLLBACK");
  } finally {
    if (locker.isTransaction) locker.exec("ROLLBACK");
    locker.close();
    peer?.close();
    cleanup();
  }
});

test("two real OS processes racing beginMutation serialize to exactly one winner", async () => {
  const { authority, databasePath, cleanup } = fixture();
  const children: ReturnType<typeof fork>[] = [];
  try {
    const route = activate(authority);
    const worker = fileURLToPath(new URL("./control-plane-authority-race-child.ts", import.meta.url));
    const encodedRoute = JSON.stringify(route);
    const product = PRODUCT_BY_SESSION.get(sessionMapKey(route))!;
    const spawn = (turnId: string) => {
      const assertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
      const child = fork(worker, [databasePath, encodedRoute, turnId, assertion.actorAssertionId], {
        execArgv: ["--import", "tsx"],
        stdio: ["ignore", "pipe", "pipe", "ipc"],
      });
      children.push(child);
      return child;
    };
    const first = spawn("child-turn-one");
    const second = spawn("child-turn-two");
    const ready = (child: ReturnType<typeof fork>) =>
      new Promise<void>((resolve, reject) => {
        child.once("error", reject);
        child.on("message", (message: unknown) => {
          if ((message as { type?: string })?.type === "ready") resolve();
        });
      });
    await Promise.all([ready(first), ready(second)]);
    const result = (child: ReturnType<typeof fork>) =>
      new Promise<Record<string, unknown>>((resolve, reject) => {
        child.once("error", reject);
        child.on("message", (message: unknown) => {
          if ((message as { type?: string })?.type === "result") resolve(message as Record<string, unknown>);
        });
      });
    const firstResult = result(first);
    const secondResult = result(second);
    first.send("go");
    second.send("go");
    const outcomes = await Promise.all([firstResult, secondResult]);
    assert.equal(outcomes.filter((outcome) => outcome.ok === true).length, 1);
    assert.deepEqual(
      outcomes.filter((outcome) => outcome.ok === false).map((outcome) => outcome.code),
      ["SESSION_BUSY"],
    );
    const winner = outcomes.find((outcome) => outcome.ok === true)!.lease as MutationLease;
    assert.equal(authority.abortMutation(winner, "race cleanup"), true);
  } finally {
    for (const child of children) {
      if (child.connected) child.disconnect();
      if (child.exitCode === null) child.kill();
    }
    cleanup();
  }
});

test("two OS processes cannot consume the same actor assertion twice", async () => {
  const { authority, product, databasePath, cleanup } = fixture();
  const children: ReturnType<typeof fork>[] = [];
  try {
    const route = activate(authority);
    const assertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
    const worker = fileURLToPath(new URL("./control-plane-authority-race-child.ts", import.meta.url));
    const encodedRoute = JSON.stringify(route);
    const spawn = (turnId: string) => {
      const child = fork(worker, [databasePath, encodedRoute, turnId, assertion.actorAssertionId], {
        execArgv: ["--import", "tsx"],
        stdio: ["ignore", "pipe", "pipe", "ipc"],
      });
      children.push(child);
      return child;
    };
    const first = spawn("child-shared-assertion-one");
    const second = spawn("child-shared-assertion-two");
    const ready = (child: ReturnType<typeof fork>) =>
      new Promise<void>((resolve, reject) => {
        child.once("error", reject);
        child.on("message", (message: unknown) => {
          if ((message as { type?: string })?.type === "ready") resolve();
        });
      });
    await Promise.all([ready(first), ready(second)]);
    const result = (child: ReturnType<typeof fork>) =>
      new Promise<Record<string, unknown>>((resolve, reject) => {
        child.once("error", reject);
        child.on("message", (message: unknown) => {
          if ((message as { type?: string })?.type === "result") resolve(message as Record<string, unknown>);
        });
      });
    const outcomesPromise = Promise.all([result(first), result(second)]);
    first.send("go");
    second.send("go");
    const outcomes = await outcomesPromise;
    assert.equal(outcomes.filter((outcome) => outcome.ok === true).length, 1);
    assert.deepEqual(
      outcomes.filter((outcome) => outcome.ok === false).map((outcome) => outcome.code),
      ["ACTOR_ASSERTION_REPLAY"],
    );
    const winner = outcomes.find((outcome) => outcome.ok === true)!.lease as MutationLease;
    authority.abortMutation(winner, "shared assertion race cleanup");
  } finally {
    for (const child of children) {
      if (child.connected) child.disconnect();
      if (child.exitCode === null) child.kill();
    }
    cleanup();
  }
});
