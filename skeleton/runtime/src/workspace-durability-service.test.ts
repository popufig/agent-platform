import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { Worker } from "node:worker_threads";
import {
  fenceRestoredControlPlane,
  preparedRouteRestoreStagingRoot,
  RigControlPlaneAuthority,
  type MutationLease,
  type RouteCredential,
  type WorkspaceBackupCommitBinding,
} from "./control-plane-authority.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import {
  syntheticRouteSpecInfrastructureForTests,
  unsafeActivatePreparedRouteBatchForTests,
} from "./authority-test-route-support.ts";
import {
  collectWorkspaceGarbage,
  LocalWorkspaceDurabilityService,
  removeAccountedPreparedRestoreRoots,
} from "./workspace-durability-service.ts";
import { LocalWorkspaceBundleStore, WorkspaceBundleStoreError } from "./workspace-bundle-store.ts";
import type { WorkspaceBundleLimits } from "./workspace-bundle.ts";
import {
  createLocalWorkspaceBackup,
  reconcileLocalWorkspaceBackupCommit,
  restoreLocalWorkspaceBackup,
  verifyLocalWorkspaceBackup,
  WorkspaceBackupError,
  type LocalWorkspaceBackupLimits,
  type LocalWorkspaceBackupMarker,
  type UnsafeWorkspaceBackupCrashPointForTests,
} from "./workspace-backup.ts";

const BUNDLE_LIMITS: WorkspaceBundleLimits = Object.freeze({
  maxFiles: 64,
  maxDirectories: 32,
  maxTotalFileBytes: 2 * 1024 * 1024,
  maxFileBytes: 1024 * 1024,
  maxBundleBytes: 4 * 1024 * 1024,
  maxPathBytes: 512,
  maxPathComponents: 32,
});

const BACKUP_LIMITS: LocalWorkspaceBackupLimits = Object.freeze({
  maxObjects: 100,
  maxObjectBytes: BUNDLE_LIMITS.maxBundleBytes,
  maxTotalObjectBytes: 32 * 1024 * 1024,
  maxDatabaseBytes: 32 * 1024 * 1024,
  maxMarkerBytes: 1024 * 1024,
});
const MAX_SIGNED_SQLITE_PAGES_FOR_TEST = 0x7fff_ffff;

const MODEL = Object.freeze({ modelProfileId: "durability-service-model", modelProfileDigest: "1".repeat(64) });

async function fixture(): Promise<{
  readonly directory: string;
  readonly databasePath: string;
  readonly product: ExplicitRigProductBootstrap;
  readonly authority: RigControlPlaneAuthority;
  readonly store: LocalWorkspaceBundleStore;
  readonly service: LocalWorkspaceDurabilityService;
  readonly session: { readonly orgId: string; readonly agentId: string; readonly sessionId: string };
  readonly route: RouteCredential;
  readonly cleanup: () => void;
}> {
  const directory = fs.mkdtempSync("/tmp/agent-platform-durability-service-");
  fs.chmodSync(directory, 0o700);
  const databasePath = nodePath.join(directory, "control-plane.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-durability" });
  const agent = product.createAgent("Durability service Agent");
  const created = product.createSession(agent.agentId, "Durability service Session");
  const session = { orgId: created.orgId, agentId: created.agentId, sessionId: created.sessionId };
  const authority = new RigControlPlaneAuthority(databasePath);
  const config = product.resolveCurrentConfigurationAssets(session.agentId);
  const prepared = authority.prepareRouteBatch({
    scopeId: "durability-fleet",
    expectedScopeEpoch: 0,
    preparationTtlMs: 10_000,
    routeTtlMs: 30_000,
    routes: [{
      ...session,
      rigSlotId: "durability-slot",
      expectedConfigVersion: config.configVersion,
      expectedConfigDigest: config.configDigest,
      ...syntheticRouteSpecInfrastructureForTests("workspace-durability-service", 19_100),
    }],
  });
  const route = unsafeActivatePreparedRouteBatchForTests(authority, prepared)[0]!;
  const store = await LocalWorkspaceBundleStore.open(
    nodePath.join(directory, "workspace-objects"),
    BUNDLE_LIMITS.maxBundleBytes,
  );
  const service = new LocalWorkspaceDurabilityService(
    authority,
    store,
    BUNDLE_LIMITS,
    "b".repeat(64),
  );
  return {
    directory,
    databasePath,
    product,
    authority,
    store,
    service,
    session,
    route,
    cleanup: () => {
      authority.close();
      product.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

function beginTurn(
  authority: RigControlPlaneAuthority,
  product: ExplicitRigProductBootstrap,
  route: RouteCredential,
  turnId: string,
): MutationLease {
  const assertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
  return authority.beginTurn(route, {
    ...MODEL,
    turnId,
    purpose: "durability-service-test",
    ingress: { turnId },
    actorAssertionId: assertion.actorAssertionId,
    leaseTtlMs: 10_000,
  });
}

type DurabilityFixture = Awaited<ReturnType<typeof fixture>>;

async function prepareRecordedBundleRestore(
  state: DurabilityFixture,
  id: string,
  bundleBytes: Buffer,
  fileCount: number,
): Promise<{
  readonly batch: ReturnType<RigControlPlaneAuthority["prepareRouteBatch"]>;
  readonly route: RouteCredential;
  readonly restore: MutationLease;
}> {
  const digest = crypto.createHash("sha256").update(bundleBytes).digest("hex");
  const seed = beginTurn(state.authority, state.product, state.route, `${id}-seed`);
  state.authority.beginWorkspaceCaptureOperation(seed);
  const candidate = state.authority.allocateWorkspaceCandidate(seed, {
    bundleDigest: digest,
    bundleByteSize: bundleBytes.byteLength,
    fileCount,
    directoryCount: 0,
    baseImageDigest: "b".repeat(64),
    claimTtlMs: 5_000,
  });
  const staged = await state.store.stageImmutable(candidate.objectKey, candidate.bundleDigest, bundleBytes);
  state.authority.commitWorkspaceCandidate(
    seed,
    candidate,
    () => state.store.commitStagedImmutable(staged),
  );
  state.authority.finishMutation(seed, { workspaceCandidate: candidate });
  state.authority.retireCurrentRouteAfterCommittedComputeFailure(state.route, {
    servicePrincipalId: `service:test/${id}`,
    traceId: `trace-${id}-old-route-retired`,
    reason: "prepare an exact new route for deterministic restore staging verification",
  });

  const scope = state.authority.getScope(state.route.scopeId);
  const config = state.product.resolveCurrentConfigurationAssets(state.session.agentId);
  const port = 20_000 + (crypto.createHash("sha256").update(id).digest().readUInt16BE(0) % 20_000);
  const batch = state.authority.prepareRouteBatch({
    scopeId: state.route.scopeId,
    expectedScopeEpoch: scope.epoch,
    preparationTtlMs: 10_000,
    routeTtlMs: 30_000,
    routes: [{
      ...state.session,
      rigSlotId: `${id}-slot`,
      expectedConfigVersion: config.configVersion,
      expectedConfigDigest: config.configDigest,
      ...syntheticRouteSpecInfrastructureForTests(id, port),
    }],
  });
  const route = batch.routes[0]!;
  fs.mkdirSync(nodePath.dirname(route.workspaceMountSource), { recursive: true, mode: 0o700 });
  fs.chmodSync(nodePath.dirname(route.workspaceMountSource), 0o700);
  const restore = state.authority.beginServicePreparedRouteRestore(batch, route, {
    mutationId: `${id}-restore`,
    servicePrincipalId: "service:prepared-restore-test",
    traceId: `trace-${id}-restore`,
    leaseTtlMs: 10_000,
  });
  return { batch, route, restore };
}

async function crashWorkspaceBackup(
  state: DurabilityFixture,
  backupId: string,
  point: UnsafeWorkspaceBackupCrashPointForTests,
): Promise<{
  readonly backupRoot: string;
  readonly maintenanceLease: ReturnType<RigControlPlaneAuthority["acquireWorkspaceMaintenanceLease"]>;
}> {
  const maintenanceLease = state.authority.acquireWorkspaceMaintenanceLease({
    backupId,
    servicePrincipalId: `service-${backupId}`,
    traceId: `trace-${backupId}`,
    leaseTtlMs: 20_000,
  });
  const backupRoot = nodePath.join(state.directory, backupId);
  await assert.rejects(
    createLocalWorkspaceBackup({
      authority: state.authority,
      maintenanceLease,
      maintenanceLeaseTtlMs: 20_000,
      backupId,
      databasePath: state.databasePath,
      sourceStore: state.store,
      destinationRoot: backupRoot,
      limits: BACKUP_LIMITS,
      unsafeTestCrashAfter: point,
    }),
    new RegExp(point),
  );
  return { backupRoot, maintenanceLease };
}

function markerDigest(bytes: Buffer): string {
  return crypto.createHash("sha256").update(bytes).digest("hex");
}

function pendingMarkerCommitBinding(backupRoot: string): WorkspaceBackupCommitBinding {
  const markerBytes = fs.readFileSync(nodePath.join(backupRoot, "backup-set.pending.json"));
  const marker = JSON.parse(markerBytes.toString("utf8")) as LocalWorkspaceBackupMarker;
  return Object.freeze({
    backupId: marker.backupId,
    deploymentEpoch: marker.sourceDeploymentEpoch,
    servicePrincipalId: marker.servicePrincipalId,
    traceId: marker.traceId,
    authoritySchemaVersion: marker.authoritySchemaVersion,
    databaseDigest: marker.databaseDigest,
    databaseByteSize: marker.databaseByteSize,
    objectInventoryDigest: marker.objectInventoryDigest,
    objectCount: marker.objectCount,
    totalObjectBytes: marker.totalObjectBytes,
    markerDigest: markerDigest(markerBytes),
    markerByteSize: markerBytes.byteLength,
  });
}

async function startIndependentPageWriter(
  databasePath: string,
  counters: SharedArrayBuffer,
): Promise<{ readonly worker: Worker; readonly exited: Promise<void> }> {
  const worker = new Worker(`
    const { parentPort, workerData } = require("node:worker_threads");
    const { DatabaseSync } = require("node:sqlite");
    const counters = new Int32Array(workerData.counters);
    const database = new DatabaseSync(workerData.databasePath, { timeout: 1_000 });
    const append = database.prepare(
      "INSERT INTO backup_copy_growth(phase, payload) VALUES (?, zeroblob(?))"
    );
    const deadline = Date.now() + 5_000;
    let stopping = false;
    parentPort.on("message", (message) => {
      if (message === "STOP") stopping = true;
    });
    function finish() {
      Atomics.store(counters, 1, 0);
      database.close();
      parentPort.postMessage({ type: "DONE" });
      parentPort.close();
    }
    function write() {
      if (stopping || Atomics.load(counters, 2) === 1 || Date.now() >= deadline) {
        finish();
        return;
      }
      try {
        const phase = Atomics.load(counters, 3);
        append.run(phase, 16 * 1_024);
        const count = Atomics.add(counters, 0, 1) + 1;
        if (phase === 1) Atomics.add(counters, 4, 1);
        if (count === 1) parentPort.postMessage({ type: "READY" });
      } catch (error) {
        if (error && (error.code === "ERR_SQLITE_ERROR" || error.code === "SQLITE_BUSY")) {
          setTimeout(write, 1);
          return;
        }
        parentPort.postMessage({ type: "ERROR", message: String(error && error.stack || error) });
        finish();
        return;
      }
      setTimeout(write, 1);
    }
    Atomics.store(counters, 1, 1);
    write();
  `, {
    eval: true,
    workerData: { databasePath, counters },
  });
  let ready!: () => void;
  let failReady!: (error: Error) => void;
  const started = new Promise<void>((resolve, reject) => {
    ready = resolve;
    failReady = reject;
  });
  const exited = new Promise<void>((resolve, reject) => {
    worker.on("message", (message: unknown) => {
      if (message && typeof message === "object" && "type" in message) {
        if (message.type === "READY") ready();
        if (message.type === "DONE") resolve();
        if (message.type === "ERROR") {
          const error = new Error("message" in message ? String(message.message) : "page writer failed");
          failReady(error);
          reject(error);
        }
      }
    });
    worker.once("error", (error) => {
      const failure = error instanceof Error ? error : new Error(String(error));
      failReady(failure);
      reject(failure);
    });
    worker.once("exit", (code) => {
      if (code !== 0) {
        const error = new Error(`page writer exited as ${code}`);
        failReady(error);
        reject(error);
      }
    });
  });
  await started;
  return Object.freeze({ worker, exited });
}

function rewriteMarkerDatabaseProof(backupRoot: string): void {
  const markerPath = nodePath.join(backupRoot, "backup-set.json");
  const databasePath = nodePath.join(backupRoot, "control-plane.sqlite");
  const marker = JSON.parse(fs.readFileSync(markerPath, "utf8")) as LocalWorkspaceBackupMarker;
  const databaseBytes = fs.readFileSync(databasePath);
  const rewritten = {
    ...marker,
    databaseDigest: markerDigest(databaseBytes),
    databaseByteSize: databaseBytes.byteLength,
  };
  fs.chmodSync(markerPath, 0o600);
  fs.writeFileSync(markerPath, JSON.stringify(rewritten));
  fs.chmodSync(markerPath, 0o400);
}

test("quiesced capture, physical immutable commit, restore, and GC form one durable loop", async () => {
  const state = await fixture();
  try {
    const workspace = nodePath.join(state.directory, "sandbox-workspace");
    fs.mkdirSync(workspace, { mode: 0o700 });
    fs.writeFileSync(nodePath.join(workspace, "answer.txt"), "one\n");
    let quiesced = false;
    const quiescence = {
      withQuiescedWorkspace: async <T>(callback: () => Promise<T>) => {
        assert.equal(quiesced, false);
        quiesced = true;
        try {
          return { value: await callback(), release: { status: "RELEASED" as const } };
        } finally {
          quiesced = false;
        }
      },
    };
    const firstLease = beginTurn(state.authority, state.product, state.route, "physical-capture-one");
    state.authority.appendPendingTranscript(firstLease, {
      entryId: "physical-entry-one",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "physical-entry-one",
      entry: { text: "one" },
    });
    const first = await state.service.captureAndFinishTurn({
      lease: firstLease,
      workspaceRoot: workspace,
      quiescence,
      claimTtlMs: 5_000,
    });
    assert.equal(quiesced, false);
    assert.equal(
      (await state.store.getVerified(
        first.candidate.objectKey,
        first.candidate.bundleDigest,
        first.candidate.bundleByteSize,
      )).digest,
      first.candidate.bundleDigest,
    );

    fs.writeFileSync(nodePath.join(workspace, "answer.txt"), "two\n");
    const secondLease = beginTurn(state.authority, state.product, state.route, "physical-capture-two");
    const second = await state.service.captureAndFinishTurn({
      lease: secondLease,
      workspaceRoot: workspace,
      quiescence,
      claimTtlMs: 5_000,
    });
    assert.deepEqual(
      state.authority.listWorkspaceCandidates(state.session).map((candidate) => candidate.state),
      ["ORPHANED", "READY"],
    );
    state.authority.retireCurrentRouteAfterCommittedComputeFailure(state.route, {
      servicePrincipalId: "service:test/durability-restore",
      traceId: "trace-physical-restore-route-retired",
      reason: "service-unit test restores durable bytes without retaining synthetic compute",
    });

    const restoreAssertion = state.product.authorizeSessionRestore(state.session.agentId, state.session.sessionId);
    const durable = state.authority.getWorkspaceSession(state.session)!;
    const restoreLease = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "physical-restore",
      purpose: "WORKSPACE_RESTORE",
      actorAssertionId: restoreAssertion.actorAssertionId,
      expectedWorkspaceRevision: durable.revision,
      expectedManifestId: durable.currentManifestId,
      leaseTtlMs: 5_000,
    });
    const hydrated = nodePath.join(state.directory, "hydrated-staging");
    assert.deepEqual(await state.service.restoreAndFinish({ lease: restoreLease, hydratedStagingRoot: hydrated }), {
      kind: "BUNDLE",
      manifestId: second.candidate.manifestId,
    });
    assert.equal(fs.readFileSync(nodePath.join(hydrated, "answer.txt"), "utf8"), "two\n");

    const deleted = await collectWorkspaceGarbage({
      authority: state.authority,
      store: state.store,
      orphanGraceMs: 0,
      claimTtlMs: 5_000,
      limit: 10,
    });
    assert.deepEqual(deleted.map((candidate) => candidate.state), ["DELETED"]);
    assert.equal(state.store.confirmAbsentSync(first.candidate.objectKey), true);
    assert.equal(state.store.confirmAbsentSync(second.candidate.objectKey), false);
  } finally {
    state.cleanup();
  }
});

test("a post-commit sandbox release failure cannot turn durable publication into an abort", async () => {
  const state = await fixture();
  try {
    const workspace = nodePath.join(state.directory, "release-failure-workspace");
    fs.mkdirSync(workspace, { mode: 0o700 });
    fs.writeFileSync(nodePath.join(workspace, "committed.txt"), "committed\n");
    const lease = beginTurn(state.authority, state.product, state.route, "release-failure-turn");
    state.authority.appendPendingTranscript(lease, {
      entryId: "release-failure-entry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "release-failure-entry",
      entry: { text: "committed despite release failure" },
    });
    const releaseError = new Error("sandbox could not be unpaused");
    const captured = await state.service.captureAndFinishTurn({
      lease,
      workspaceRoot: workspace,
      claimTtlMs: 5_000,
      quiescence: {
        async withQuiescedWorkspace(callback) {
          return {
            value: await callback(),
            release: { status: "FAILED", error: releaseError },
          };
        },
      },
    });

    assert.deepEqual(captured.sandboxRelease, { status: "FAILED", error: releaseError });
    assert.equal(state.authority.getWorkspaceSession(state.session)!.currentManifestId, captured.candidate.manifestId);
    assert.deepEqual(
      state.authority.readCommittedTranscript(state.session).map((entry) => entry.entryId),
      ["release-failure-entry"],
    );
    const operation = state.authority
      .listWorkspaceOperations(state.session)
      .find((item) => item.mutationId === lease.turnId)!;
    assert.deepEqual({ state: operation.state, errorCode: operation.errorCode }, {
      state: "SUCCEEDED",
      errorCode: null,
    });
  } finally {
    state.cleanup();
  }
});

test("upload bundle construction failure terminates authority before candidate allocation", async () => {
  const state = await fixture();
  try {
    state.authority.retireCurrentRouteAfterCommittedComputeFailure(state.route, {
      servicePrincipalId: "service:test/upload-failure",
      traceId: "trace-upload-failure-route-retired",
      reason: "service-unit test exercises route-less upload without synthetic compute",
    });
    const uploaded = nodePath.join(state.directory, "oversized-upload");
    fs.mkdirSync(uploaded, { mode: 0o700 });
    fs.writeFileSync(nodePath.join(uploaded, "too-large.bin"), Buffer.alloc(BUNDLE_LIMITS.maxFileBytes + 1));
    const workspace = state.authority.getWorkspaceSession(state.session)!;
    const assertion = state.product.authorizeSessionUpload(state.session.agentId, state.session.sessionId);
    const lease = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "oversized-upload",
      purpose: "WORKSPACE_UPLOAD",
      actorAssertionId: assertion.actorAssertionId,
      expectedWorkspaceRevision: workspace.revision,
      expectedManifestId: workspace.currentManifestId,
      leaseTtlMs: 60_000,
    });

    await assert.rejects(
      state.service.uploadAndFinish({
        lease,
        uploadedWorkspaceRoot: uploaded,
        claimTtlMs: 5_000,
      }),
      (error: unknown) =>
        error instanceof Error && "code" in error && error.code === "LIMIT_EXCEEDED",
    );
    assert.deepEqual(state.authority.listWorkspaceCandidates(state.session), []);
    const operation = state.authority
      .listWorkspaceOperations(state.session)
      .find((item) => item.mutationId === lease.turnId)!;
    assert.deepEqual({ state: operation.state, errorCode: operation.errorCode }, {
      state: "FAILED",
      errorCode: "LIMIT_EXCEEDED",
    });
    assert.equal(state.authority.getSessionExecution(state.session)!.runningTurnId, null);

    const retryAssertion = state.product.authorizeSessionUpload(state.session.agentId, state.session.sessionId);
    const retry = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "upload-after-construction-failure",
      purpose: "WORKSPACE_UPLOAD",
      actorAssertionId: retryAssertion.actorAssertionId,
      expectedWorkspaceRevision: workspace.revision,
      expectedManifestId: workspace.currentManifestId,
      leaseTtlMs: 5_000,
    });
    state.authority.abortMutation(retry, "regression gate completed");
  } finally {
    state.cleanup();
  }
});

test("backup marker commits last and clean restore fences every captured credential", async () => {
  const state = await fixture();
  let restoredAuthority: RigControlPlaneAuthority | undefined;
  try {
    const workspace = nodePath.join(state.directory, "backup-workspace");
    fs.mkdirSync(workspace, { mode: 0o700 });
    fs.writeFileSync(nodePath.join(workspace, "durable.txt"), "backup\n");
    const lease = beginTurn(state.authority, state.product, state.route, "backup-seed");
    const captured = await state.service.captureAndFinishTurn({
      lease,
      workspaceRoot: workspace,
      quiescence: {
        async withQuiescedWorkspace(callback) {
          return { value: await callback(), release: { status: "RELEASED" } };
        },
      },
      claimTtlMs: 5_000,
    });
    const maintenance = state.authority.acquireWorkspaceMaintenanceLease({
      backupId: "backup-one",
      servicePrincipalId: "service-backup-test",
      traceId: "trace-backup-one",
      leaseTtlMs: 20_000,
    });
    const backupRoot = nodePath.join(state.directory, "backup-one");
    const marker = await createLocalWorkspaceBackup({
      authority: state.authority,
      maintenanceLease: maintenance,
      backupId: "backup-one",
      databasePath: state.databasePath,
      sourceStore: state.store,
      destinationRoot: backupRoot,
      limits: BACKUP_LIMITS,
      maintenanceLeaseTtlMs: 20_000,
    });
    assert.equal(state.authority.getWorkspaceBackupRun("backup-one")!.state, "SUCCEEDED");
    assert.equal(marker.sourceDeploymentEpoch, 1);
    assert.deepEqual(await verifyLocalWorkspaceBackup(backupRoot, BACKUP_LIMITS), marker);

    const incomplete = nodePath.join(state.directory, "incomplete-backup");
    fs.mkdirSync(incomplete, { mode: 0o700 });
    await assert.rejects(
      verifyLocalWorkspaceBackup(incomplete, BACKUP_LIMITS),
      (error: unknown) => error instanceof WorkspaceBackupError && error.code === "BACKUP_INCOMPLETE",
    );

    const restored = await restoreLocalWorkspaceBackup({
      backupRoot,
      targetRoot: nodePath.join(state.directory, "restored-installation"),
      limits: BACKUP_LIMITS,
    });
    assert.deepEqual(
      { previous: restored.previousDeploymentEpoch, current: restored.deploymentEpoch },
      { previous: 1, current: 2 },
    );
    restoredAuthority = new RigControlPlaneAuthority(restored.databasePath);
    assert.equal(restoredAuthority.getDeploymentEpoch(), 2);
    assert.equal(restoredAuthority.getWorkspaceBackupRun("backup-one")!.state, "ABORTED");
    assert.equal(restoredAuthority.getWorkspaceBackupRun("backup-one")!.errorCode, "DEPLOYMENT_RESTORED");
    assert.equal(restoredAuthority.verifyActivationToken(state.route, state.route.activationToken), false);
    assert.equal(restoredAuthority.getWorkspaceSession(state.session)!.currentManifestId, captured.candidate.manifestId);
    const restoredStore = await LocalWorkspaceBundleStore.open(restored.storeRoot, BUNDLE_LIMITS.maxBundleBytes);
    assert.equal(
      (await restoredStore.getVerified(
        captured.candidate.objectKey,
        captured.candidate.bundleDigest,
        captured.candidate.bundleByteSize,
      )).digest,
      captured.candidate.bundleDigest,
    );

    fs.chmodSync(nodePath.join(backupRoot, "backup-set.json"), 0o600);
    await assert.rejects(
      verifyLocalWorkspaceBackup(backupRoot, BACKUP_LIMITS),
      (error: unknown) => error instanceof WorkspaceBackupError && error.code === "BACKUP_CORRUPT",
    );
  } finally {
    restoredAuthority?.close();
    state.cleanup();
  }
});

test("SQLite backup finishes in one bounded step while an independent connection keeps writing", async () => {
  const state = await fixture();
  let writer: Awaited<ReturnType<typeof startIndependentPageWriter>> | undefined;
  let writerCounters: Int32Array | undefined;
  try {
    const load = new DatabaseSync(state.databasePath, { timeout: 1_000 });
    try {
      load.exec("CREATE TABLE backup_copy_load (id INTEGER PRIMARY KEY, payload BLOB NOT NULL) STRICT");
      load.exec(`CREATE TABLE backup_copy_growth (
                   id INTEGER PRIMARY KEY,
                   phase INTEGER NOT NULL CHECK (phase IN (0, 1)),
                   payload BLOB NOT NULL
                 ) STRICT`);
      load.prepare("INSERT INTO backup_copy_load(payload) VALUES (zeroblob(?))").run(12 * 1_024 * 1_024);
      load.exec("PRAGMA wal_checkpoint(TRUNCATE)");
    } finally {
      load.close();
    }
    assert.ok(fs.statSync(state.databasePath).size < BACKUP_LIMITS.maxDatabaseBytes);

    const backupId = "single-step-under-writes";
    const maintenance = state.authority.acquireWorkspaceMaintenanceLease({
      backupId,
      servicePrincipalId: "service-single-step",
      traceId: "trace-single-step",
      leaseTtlMs: 20_000,
    });
    const counterBuffer = new SharedArrayBuffer(Int32Array.BYTES_PER_ELEMENT * 5);
    const counters = new Int32Array(counterBuffer);
    writerCounters = counters;
    writer = await startIndependentPageWriter(state.databasePath, counterBuffer);
    let writesAtStart = -1;
    let writesAtFinish = -1;
    let writerActiveAtFinish = 0;
    let postStartWritesAtFinish = -1;
    const backupRoot = nodePath.join(state.directory, backupId);
    const marker = await createLocalWorkspaceBackup({
      authority: state.authority,
      maintenanceLease: maintenance,
      maintenanceLeaseTtlMs: 20_000,
      backupId,
      databasePath: state.databasePath,
      sourceStore: state.store,
      destinationRoot: backupRoot,
      limits: BACKUP_LIMITS,
      unsafeTestObserveDatabaseBackup(phase) {
        if (phase === "START") {
          writesAtStart = Atomics.load(counters, 0);
          Atomics.store(counters, 3, 1);
        } else {
          writesAtFinish = Atomics.load(counters, 0);
          writerActiveAtFinish = Atomics.load(counters, 1);
          postStartWritesAtFinish = Atomics.load(counters, 4);
          Atomics.store(counters, 2, 1);
        }
      },
    });
    await writer.exited;
    assert.equal(writerActiveAtFinish, 1);
    assert.ok(writesAtFinish > writesAtStart, `${writesAtFinish} writes did not advance past ${writesAtStart}`);
    assert.ok(postStartWritesAtFinish > 0, "the external writer did not append a page after snapshot pinning");

    const snapshot = new DatabaseSync(nodePath.join(backupRoot, "control-plane.sqlite"), { readOnly: true });
    const source = new DatabaseSync(state.databasePath, { readOnly: true });
    try {
      const snapshotBefore = snapshot.prepare(
        "SELECT COUNT(*) AS count FROM backup_copy_growth WHERE phase = 0",
      ).get() as { count: number };
      const snapshotAfter = snapshot.prepare(
        "SELECT COUNT(*) AS count FROM backup_copy_growth WHERE phase = 1",
      ).get() as { count: number };
      const sourceAfter = source.prepare(
        "SELECT COUNT(*) AS count FROM backup_copy_growth WHERE phase = 1",
      ).get() as { count: number };
      assert.ok(snapshotBefore.count > 0, "the pinned snapshot omitted writes committed before backup started");
      assert.equal(snapshotAfter.count, 0);
      assert.ok(sourceAfter.count > 0, "the source database did not retain post-START growth");
    } finally {
      snapshot.close();
      source.close();
    }
    assert.ok(marker.databaseByteSize <= BACKUP_LIMITS.maxDatabaseBytes);
    assert.deepEqual(await verifyLocalWorkspaceBackup(backupRoot, BACKUP_LIMITS), marker);
  } finally {
    if (writerCounters) Atomics.store(writerCounters, 2, 1);
    writer?.worker.postMessage("STOP");
    await writer?.exited;
    state.cleanup();
  }
});

test("SQLite backup rejects oversized sources and unrepresentable one-step limits before copying", async () => {
  const state = await fixture();
  try {
    const backupId = "database-preflight-limit";
    const maintenance = state.authority.acquireWorkspaceMaintenanceLease({
      backupId,
      servicePrincipalId: "service-database-preflight",
      traceId: "trace-database-preflight",
      leaseTtlMs: 20_000,
    });
    const backupRoot = nodePath.join(state.directory, backupId);
    let backupStarted = false;
    await assert.rejects(
      createLocalWorkspaceBackup({
        authority: state.authority,
        maintenanceLease: maintenance,
        maintenanceLeaseTtlMs: 20_000,
        backupId,
        databasePath: state.databasePath,
        sourceStore: state.store,
        destinationRoot: backupRoot,
        limits: { ...BACKUP_LIMITS, maxDatabaseBytes: 512 },
        unsafeTestObserveDatabaseBackup(phase) {
          if (phase === "START") backupStarted = true;
        },
      }),
      (error: unknown) => error instanceof WorkspaceBackupError && error.code === "LIMIT_EXCEEDED",
    );
    assert.equal(backupStarted, false);
    assert.equal(fs.existsSync(nodePath.join(backupRoot, "control-plane.sqlite")), false);
    assert.equal(state.authority.getWorkspaceBackupRun(backupId)!.state, "FAILED");

    await assert.rejects(
      verifyLocalWorkspaceBackup(backupRoot, {
        ...BACKUP_LIMITS,
        maxDatabaseBytes: MAX_SIGNED_SQLITE_PAGES_FOR_TEST * 512 + 1,
      }),
      (error: unknown) => error instanceof WorkspaceBackupError && error.code === "INVALID_ARGUMENT",
    );
  } finally {
    state.cleanup();
  }
});

test("backup commit crash windows either fail closed or reconcile idempotently", async (context) => {
  const points: readonly UnsafeWorkspaceBackupCrashPointForTests[] = [
    "PENDING_DURABLE",
    "COMMIT_PREPARED",
    "FINAL_LINKED",
    "AUTHORITY_FINALIZED",
  ];
  for (const point of points) {
    await context.test(point, async () => {
      const state = await fixture();
      try {
        const backupId = `crash-${point.toLowerCase().replaceAll("_", "-")}`;
        const crashed = await crashWorkspaceBackup(state, backupId, point);
        const pendingPath = nodePath.join(crashed.backupRoot, "backup-set.pending.json");
        const finalPath = nodePath.join(crashed.backupRoot, "backup-set.json");
        assert.equal(fs.existsSync(pendingPath), true);

        if (point === "PENDING_DURABLE") {
          assert.equal(state.authority.getWorkspaceBackupRun(backupId)!.state, "RUNNING");
          assert.equal(fs.existsSync(finalPath), false);
          await assert.rejects(
            reconcileLocalWorkspaceBackupCommit({
              authority: state.authority,
              backupRoot: crashed.backupRoot,
              limits: BACKUP_LIMITS,
            }),
            (error: unknown) => error instanceof WorkspaceBackupError && error.code === "BACKUP_INCOMPLETE",
          );
          await assert.rejects(
            verifyLocalWorkspaceBackup(crashed.backupRoot, BACKUP_LIMITS),
            (error: unknown) => error instanceof WorkspaceBackupError && error.code === "BACKUP_INCOMPLETE",
          );
          state.authority.releaseWorkspaceMaintenanceLease(crashed.maintenanceLease);
          assert.equal(state.authority.getWorkspaceBackupRun(backupId)!.state, "ABORTED");
          return;
        }

        const before = state.authority.getWorkspaceBackupRun(backupId)!;
        assert.equal(before.state, point === "AUTHORITY_FINALIZED" ? "SUCCEEDED" : "COMMITTING");
        assert.equal(before.markerDigest?.length, 64);
        assert.ok((before.markerByteSize ?? 0) > 0);
        assert.ok((before.committingAtMs ?? -1) >= before.startedAtMs);
        assert.equal(fs.existsSync(finalPath), point !== "COMMIT_PREPARED");
        await assert.rejects(
          verifyLocalWorkspaceBackup(crashed.backupRoot, BACKUP_LIMITS),
          (error: unknown) => error instanceof WorkspaceBackupError && error.code === "BACKUP_INCOMPLETE",
        );

        const reconciled = await reconcileLocalWorkspaceBackupCommit({
          authority: state.authority,
          backupRoot: crashed.backupRoot,
          limits: BACKUP_LIMITS,
        });
        assert.equal(reconciled.backupId, backupId);
        assert.equal(reconciled.servicePrincipalId, `service-${backupId}`);
        assert.equal(reconciled.traceId, `trace-${backupId}`);
        assert.equal(reconciled.objectCount, 0);
        assert.equal(reconciled.totalObjectBytes, 0);
        assert.equal(state.authority.getWorkspaceBackupRun(backupId)!.state, "SUCCEEDED");
        assert.equal(fs.existsSync(pendingPath), false);
        assert.equal(fs.existsSync(finalPath), true);
        assert.deepEqual(
          await reconcileLocalWorkspaceBackupCommit({
            authority: state.authority,
            backupRoot: crashed.backupRoot,
            limits: BACKUP_LIMITS,
          }),
          reconciled,
        );
        assert.deepEqual(await verifyLocalWorkspaceBackup(crashed.backupRoot, BACKUP_LIMITS), reconciled);
      } finally {
        state.cleanup();
      }
    });
  }
});

test("backup reconciliation rejects marker, hardlink, identity, and authority tampering", async (context) => {
  const cases: readonly {
    readonly name: string;
    readonly point: UnsafeWorkspaceBackupCrashPointForTests;
    readonly tamper: (state: DurabilityFixture, backupRoot: string, backupId: string) => void;
  }[] = [
    {
      name: "pending marker bytes",
      point: "COMMIT_PREPARED",
      tamper: (_state, backupRoot) => {
        const path = nodePath.join(backupRoot, "backup-set.pending.json");
        fs.chmodSync(path, 0o600);
        fs.appendFileSync(path, " ");
        fs.chmodSync(path, 0o400);
      },
    },
    {
      name: "marker service identity",
      point: "COMMIT_PREPARED",
      tamper: (_state, backupRoot) => {
        const path = nodePath.join(backupRoot, "backup-set.pending.json");
        const marker = JSON.parse(fs.readFileSync(path, "utf8")) as Record<string, unknown>;
        marker.traceId = "trace-tampered";
        fs.chmodSync(path, 0o600);
        fs.writeFileSync(path, JSON.stringify(marker));
        fs.chmodSync(path, 0o400);
      },
    },
    {
      name: "final marker is a copy rather than the prepared hardlink",
      point: "FINAL_LINKED",
      tamper: (_state, backupRoot) => {
        const pending = nodePath.join(backupRoot, "backup-set.pending.json");
        const final = nodePath.join(backupRoot, "backup-set.json");
        fs.unlinkSync(final);
        fs.copyFileSync(pending, final, fs.constants.COPYFILE_EXCL);
        fs.chmodSync(final, 0o400);
      },
    },
    {
      name: "authority marker digest binding",
      point: "COMMIT_PREPARED",
      tamper: (state, _backupRoot, backupId) => {
        const database = new DatabaseSync(state.databasePath);
        try {
          database.prepare("UPDATE workspace_backup_runs SET marker_digest = ? WHERE backup_id = ?")
            .run("0".repeat(64), backupId);
        } finally {
          database.close();
        }
      },
    },
  ];

  for (const item of cases) {
    await context.test(item.name, async () => {
      const state = await fixture();
      try {
        const backupId = `tamper-${item.name.replaceAll(/[^a-z]+/gi, "-").toLowerCase()}`.slice(0, 120);
        const crashed = await crashWorkspaceBackup(state, backupId, item.point);
        item.tamper(state, crashed.backupRoot, backupId);
        await assert.rejects(
          reconcileLocalWorkspaceBackupCommit({
            authority: state.authority,
            backupRoot: crashed.backupRoot,
            limits: BACKUP_LIMITS,
          }),
          (error: unknown) => error instanceof WorkspaceBackupError && error.code === "BACKUP_CORRUPT",
        );
        assert.equal(state.authority.getWorkspaceBackupRun(backupId)!.state, "COMMITTING");
      } finally {
        state.cleanup();
      }
    });
  }
});

test("backup verification binds the SQLite snapshot to the exact RUNNING backup identity", async (context) => {
  for (const tamper of ["SERVICE_IDENTITY", "RUN_STATE"] as const) {
    await context.test(tamper, async () => {
      const state = await fixture();
      try {
        const backupId = `snapshot-${tamper.toLowerCase().replace("_", "-")}`;
        const maintenance = state.authority.acquireWorkspaceMaintenanceLease({
          backupId,
          servicePrincipalId: `service-${backupId}`,
          traceId: `trace-${backupId}`,
          leaseTtlMs: 20_000,
        });
        const backupRoot = nodePath.join(state.directory, backupId);
        await createLocalWorkspaceBackup({
          authority: state.authority,
          maintenanceLease: maintenance,
          maintenanceLeaseTtlMs: 20_000,
          backupId,
          databasePath: state.databasePath,
          sourceStore: state.store,
          destinationRoot: backupRoot,
          limits: BACKUP_LIMITS,
        });

        const snapshotPath = nodePath.join(backupRoot, "control-plane.sqlite");
        for (const path of [snapshotPath, `${snapshotPath}-wal`, `${snapshotPath}-shm`]) {
          if (fs.existsSync(path)) fs.chmodSync(path, 0o600);
        }
        const snapshot = new DatabaseSync(snapshotPath);
        try {
          if (tamper === "SERVICE_IDENTITY") {
            snapshot.prepare("UPDATE workspace_backup_runs SET service_principal_id = ? WHERE backup_id = ?")
              .run("service-other", backupId);
          } else {
            snapshot.prepare(`UPDATE workspace_backup_runs
                              SET state = 'ABORTED', error_code = 'TAMPERED',
                                  error_detail = 'test tamper', finished_at_ms = started_at_ms
                              WHERE backup_id = ?`)
              .run(backupId);
          }
          snapshot.exec("PRAGMA wal_checkpoint(TRUNCATE)");
        } finally {
          snapshot.close();
        }
        fs.chmodSync(snapshotPath, 0o400);
        rewriteMarkerDatabaseProof(backupRoot);

        await assert.rejects(
          verifyLocalWorkspaceBackup(backupRoot, BACKUP_LIMITS),
          (error: unknown) => error instanceof WorkspaceBackupError && error.code === "BACKUP_CORRUPT",
        );
      } finally {
        state.cleanup();
      }
    });
  }
});

test("a stale reconciler rereads authority after its peer prepares a pending-only commit", async () => {
  const state = await fixture();
  const peer = new RigControlPlaneAuthority(state.databasePath);
  try {
    const backupId = "concurrent-prepare";
    const crashed = await crashWorkspaceBackup(state, backupId, "PENDING_DURABLE");
    const binding = pendingMarkerCommitBinding(crashed.backupRoot);
    let markAuthorityRead!: () => void;
    let releaseAuthorityRead!: () => void;
    const authorityRead = new Promise<void>((resolve) => { markAuthorityRead = resolve; });
    const authorityRelease = new Promise<void>((resolve) => { releaseAuthorityRead = resolve; });
    let heldFirstRead = false;
    const reconciled = reconcileLocalWorkspaceBackupCommit({
      authority: peer,
      backupRoot: crashed.backupRoot,
      limits: BACKUP_LIMITS,
      unsafeTestAfterAuthorityRead: async (run) => {
        if (heldFirstRead) return;
        heldFirstRead = true;
        assert.equal(run?.state, "RUNNING");
        markAuthorityRead();
        await authorityRelease;
      },
    });
    const prepared = (async () => {
      await authorityRead;
      assert.equal(fs.existsSync(nodePath.join(crashed.backupRoot, "backup-set.json")), false);
      try {
        const run = state.authority.prepareWorkspaceBackupCommit(crashed.maintenanceLease, binding);
        assert.equal(run.state, "COMMITTING");
        return run;
      } finally {
        releaseAuthorityRead();
      }
    })();
    const [marker, committing] = await Promise.all([reconciled, prepared]);
    assert.equal(committing.state, "COMMITTING");
    assert.equal(state.authority.getWorkspaceBackupRun(backupId)!.state, "SUCCEEDED");
    assert.equal(fs.existsSync(nodePath.join(crashed.backupRoot, "backup-set.pending.json")), false);
    assert.equal(fs.existsSync(nodePath.join(crashed.backupRoot, "backup-set.json")), true);
    assert.deepEqual(await verifyLocalWorkspaceBackup(crashed.backupRoot, BACKUP_LIMITS), marker);
    assert.deepEqual(
      await reconcileLocalWorkspaceBackupCommit({
        authority: state.authority,
        backupRoot: crashed.backupRoot,
        limits: BACKUP_LIMITS,
      }),
      marker,
    );
  } finally {
    peer.close();
    state.cleanup();
  }
});

test("a stale reconciler converges after its peer finalizes and removes the pending marker", async () => {
  const state = await fixture();
  const peer = new RigControlPlaneAuthority(state.databasePath);
  try {
    const backupId = "concurrent-finalize";
    const crashed = await crashWorkspaceBackup(state, backupId, "COMMIT_PREPARED");
    let markLateRead!: () => void;
    let releaseLate!: () => void;
    const lateRead = new Promise<void>((resolve) => { markLateRead = resolve; });
    const lateRelease = new Promise<void>((resolve) => { releaseLate = resolve; });
    const late = reconcileLocalWorkspaceBackupCommit({
      authority: peer,
      backupRoot: crashed.backupRoot,
      limits: BACKUP_LIMITS,
      unsafeTestBeforePendingLink: async () => {
        markLateRead();
        await lateRelease;
      },
    });
    const winner = (async () => {
      await lateRead;
      assert.equal(fs.existsSync(nodePath.join(crashed.backupRoot, "backup-set.json")), false);
      try {
        const marker = await reconcileLocalWorkspaceBackupCommit({
          authority: state.authority,
          backupRoot: crashed.backupRoot,
          limits: BACKUP_LIMITS,
        });
        assert.equal(fs.existsSync(nodePath.join(crashed.backupRoot, "backup-set.pending.json")), false);
        assert.equal(fs.existsSync(nodePath.join(crashed.backupRoot, "backup-set.json")), true);
        return marker;
      } finally {
        releaseLate();
      }
    })();
    const [first, second] = await Promise.all([winner, late]);
    assert.deepEqual(first, second);
    assert.equal(state.authority.getWorkspaceBackupRun(backupId)!.state, "SUCCEEDED");
    assert.equal(fs.existsSync(nodePath.join(crashed.backupRoot, "backup-set.pending.json")), false);
    assert.deepEqual(await verifyLocalWorkspaceBackup(crashed.backupRoot, BACKUP_LIMITS), first);
  } finally {
    peer.close();
    state.cleanup();
  }
});

test("offline restore fences RUNNING and COMMITTING backups while retaining prepared proof", async (context) => {
  for (const stateBefore of ["RUNNING", "COMMITTING"] as const) {
    await context.test(stateBefore, async () => {
      const state = await fixture();
      let restored: RigControlPlaneAuthority | undefined;
      let originalClosed = false;
      try {
        const backupId = `restore-fence-${stateBefore.toLowerCase()}`;
        if (stateBefore === "RUNNING") {
          state.authority.acquireWorkspaceMaintenanceLease({
            backupId,
            servicePrincipalId: `service-${backupId}`,
            traceId: `trace-${backupId}`,
            leaseTtlMs: 20_000,
          });
        } else {
          await crashWorkspaceBackup(state, backupId, "COMMIT_PREPARED");
        }
        const before = state.authority.getWorkspaceBackupRun(backupId)!;
        assert.equal(before.state, stateBefore);
        state.authority.close();
        originalClosed = true;

        assert.deepEqual(fenceRestoredControlPlane(state.databasePath), {
          previousDeploymentEpoch: 1,
          deploymentEpoch: 2,
        });
        restored = new RigControlPlaneAuthority(state.databasePath);
        const after = restored.getWorkspaceBackupRun(backupId)!;
        assert.equal(after.state, "ABORTED");
        assert.equal(after.errorCode, "DEPLOYMENT_RESTORED");
        assert.ok(after.finishedAtMs !== null);
        if (stateBefore === "RUNNING") {
          assert.equal(after.markerDigest, null);
          assert.equal(after.committingAtMs, null);
        } else {
          assert.deepEqual(
            {
              databaseDigest: after.databaseDigest,
              databaseByteSize: after.databaseByteSize,
              objectInventoryDigest: after.objectInventoryDigest,
              objectCount: after.objectCount,
              totalObjectBytes: after.totalObjectBytes,
              markerDigest: after.markerDigest,
              markerByteSize: after.markerByteSize,
              committingAtMs: after.committingAtMs,
            },
            {
              databaseDigest: before.databaseDigest,
              databaseByteSize: before.databaseByteSize,
              objectInventoryDigest: before.objectInventoryDigest,
              objectCount: before.objectCount,
              totalObjectBytes: before.totalObjectBytes,
              markerDigest: before.markerDigest,
              markerByteSize: before.markerByteSize,
              committingAtMs: before.committingAtMs,
            },
          );
        }
      } finally {
        restored?.close();
        if (!originalClosed) state.authority.close();
        state.product.close();
        fs.rmSync(state.directory, { recursive: true, force: true });
      }
    });
  }
});

test("backup failures are retained with service attribution and release maintenance exclusion", async () => {
  const state = await fixture();
  try {
    const maintenance = state.authority.acquireWorkspaceMaintenanceLease({
      backupId: "backup-failure",
      servicePrincipalId: "service-backup-test",
      traceId: "trace-backup-failure",
      leaseTtlMs: 20_000,
    });
    const occupied = nodePath.join(state.directory, "occupied-backup-root");
    fs.mkdirSync(occupied, { mode: 0o700 });
    await assert.rejects(
      createLocalWorkspaceBackup({
        authority: state.authority,
        maintenanceLease: maintenance,
        maintenanceLeaseTtlMs: 20_000,
        backupId: "backup-failure",
        databasePath: state.databasePath,
        sourceStore: state.store,
        destinationRoot: occupied,
        limits: BACKUP_LIMITS,
      }),
      (error: unknown) => error instanceof WorkspaceBackupError && error.code === "DESTINATION_EXISTS",
    );
    const failed = state.authority.getWorkspaceBackupRun("backup-failure")!;
    assert.equal(failed.state, "FAILED");
    assert.equal(failed.servicePrincipalId, "service-backup-test");
    assert.equal(failed.traceId, "trace-backup-failure");
    assert.equal(failed.errorCode, "DESTINATION_EXISTS");

    const retry = state.authority.acquireWorkspaceMaintenanceLease({
      backupId: "backup-after-failure",
      servicePrincipalId: "service-backup-test",
      traceId: "trace-backup-after-failure",
      leaseTtlMs: 5_000,
    });
    state.authority.releaseWorkspaceMaintenanceLease(retry);
    assert.equal(state.authority.getWorkspaceBackupRun("backup-after-failure")!.state, "ABORTED");
  } finally {
    state.cleanup();
  }
});

test("corrupt current bytes fail restore explicitly and never present an empty healthy Workspace", async () => {
  const state = await fixture();
  try {
    const workspace = nodePath.join(state.directory, "corrupt-workspace");
    fs.mkdirSync(workspace, { mode: 0o700 });
    fs.writeFileSync(nodePath.join(workspace, "must-survive.txt"), "important\n");
    const seed = beginTurn(state.authority, state.product, state.route, "corrupt-seed");
    const captured = await state.service.captureAndFinishTurn({
      lease: seed,
      workspaceRoot: workspace,
      quiescence: {
        async withQuiescedWorkspace(callback) {
          return { value: await callback(), release: { status: "RELEASED" } };
        },
      },
      claimTtlMs: 5_000,
    });
    const objectPath = nodePath.join(state.store.root, ...captured.candidate.objectKey.split("/"));
    fs.chmodSync(objectPath, 0o600);
    state.authority.retireCurrentRouteAfterCommittedComputeFailure(state.route, {
      servicePrincipalId: "service:test/corrupt-restore",
      traceId: "trace-corrupt-restore-route-retired",
      reason: "service-unit test restores durable bytes without retaining synthetic compute",
    });

    const current = state.authority.getWorkspaceSession(state.session)!;
    const assertion = state.product.authorizeSessionRestore(state.session.agentId, state.session.sessionId);
    const restore = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "corrupt-restore",
      purpose: "WORKSPACE_RESTORE",
      actorAssertionId: assertion.actorAssertionId,
      expectedWorkspaceRevision: current.revision,
      expectedManifestId: current.currentManifestId,
      leaseTtlMs: 5_000,
    });
    const destination = nodePath.join(state.directory, "must-not-exist");
    await assert.rejects(
      state.service.restoreAndFinish({ lease: restore, hydratedStagingRoot: destination }),
      (error: unknown) => error instanceof WorkspaceBundleStoreError && error.code === "CORRUPT_OBJECT",
    );
    assert.equal(fs.existsSync(destination), false);
    assert.equal(state.authority.getWorkspaceSession(state.session)!.currentManifestId, captured.candidate.manifestId);
    const operation = state.authority
      .listWorkspaceOperations(state.session)
      .find((item) => item.mutationId === "corrupt-restore")!;
    assert.deepEqual({ state: operation.state, errorCode: operation.errorCode }, {
      state: "FAILED",
      errorCode: "BUNDLE_CORRUPT",
    });
  } finally {
    state.cleanup();
  }
});

test("prepared restore retains deterministic partial staging until durable startup cleanup removes both exact roots", async () => {
  const state = await fixture();
  try {
    const firstPath = "a-first.txt";
    const overlongPath = `z-${"x".repeat(300)}`;
    const bundleBytes = Buffer.from(JSON.stringify({
      format: "agent-platform/workspace-bundle/v1",
      entries: [
        { path: firstPath, kind: "file", mode: 0o600, mtimeMs: 0, content: Buffer.from("partial\n").toString("base64") },
        { path: overlongPath, kind: "file", mode: 0o600, mtimeMs: 0, content: Buffer.from("never\n").toString("base64") },
      ],
    }));
    const { batch, route, restore } = await prepareRecordedBundleRestore(
      state,
      "partial-hydrate",
      bundleBytes,
      2,
    );
    const stagingRoot = preparedRouteRestoreStagingRoot(route.workspaceMountSource);
    const operationBefore = state.authority.listWorkspaceOperations(state.session)
      .find((operation) => operation.mutationId === restore.turnId)!;
    assert.deepEqual(
      {
        state: operationBefore.state,
        destination: operationBefore.restoreDestinationRoot,
        staging: operationBefore.restoreStagingRoot,
      },
      { state: "RUNNING", destination: route.workspaceMountSource, staging: stagingRoot },
      "prepared restore roots must be recorded before hydration starts",
    );

    await assert.rejects(
      state.service.restoreAndFinish({ lease: restore, hydratedStagingRoot: route.workspaceMountSource }),
      (error: unknown) => error instanceof Error && "code" in error && error.code === "ENAMETOOLONG",
    );
    assert.equal(fs.existsSync(route.workspaceMountSource), false, "failed hydration must not publish its final root");
    assert.equal(fs.readFileSync(nodePath.join(stagingRoot, firstPath), "utf8"), "partial\n");
    assert.equal(fs.existsSync(nodePath.join(stagingRoot, overlongPath)), false);
    assert.deepEqual(
      state.authority.listWorkspaceOperations(state.session)
        .filter((operation) => operation.mutationId === restore.turnId)
        .map((operation) => [operation.state, operation.errorCode]),
      [["FAILED", "BUNDLE_CORRUPT"]],
      "authority must be terminal before any partial restore bytes are removed",
    );
    assert.deepEqual(
      fs.readdirSync(nodePath.dirname(route.workspaceMountSource))
        .filter((name) => name.includes(".hydrate-")),
      [],
      "prepared restore must never allocate an unaccounted random hydration sibling",
    );

    let cleanup = state.authority.failPreparedBatch(batch, {
      recoveryOperationId: "partial-hydrate-cleanup",
      servicePrincipalId: "service:prepared-cleanup-test",
      traceId: "trace-partial-hydrate-cleanup",
      reason: "remove deterministic failed restore residue",
      scopeId: route.scopeId,
      scopeEpoch: route.scopeEpoch,
      batchId: route.batchId,
      routes: [{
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
      }],
    });
    assert.equal(fs.existsSync(stagingRoot), true, "durable cleanup intent itself must not mutate physical residue");
    cleanup = state.authority.markPreparedRouteStartupComputeRemoved(cleanup, route.routeId, null);
    await removeAccountedPreparedRestoreRoots({
      workspaceBaseRoot: nodePath.dirname(route.workspaceMountSource),
      restoreDestinationRoot: route.workspaceMountSource,
      restoreStagingRoot: stagingRoot,
    });
    assert.equal(fs.existsSync(route.workspaceMountSource), false);
    assert.equal(fs.existsSync(stagingRoot), false);
    cleanup = state.authority.markPreparedRouteStartupResidueRemoved(cleanup, route.routeId);
    assert.equal(state.authority.finishPreparedRouteStartupCleanup(cleanup), route.scopeEpoch + 1);
  } finally {
    state.cleanup();
  }
});

test("restore preserves a complete root and both failures when authority terminalization also fails", async (context) => {
  const state = await fixture();
  try {
    const bundleBytes = Buffer.from(JSON.stringify({
      format: "agent-platform/workspace-bundle/v1",
      entries: [
        { path: "a.txt", kind: "file", mode: 0o600, mtimeMs: 0, content: Buffer.from("a\n").toString("base64") },
        { path: "b.txt", kind: "file", mode: 0o600, mtimeMs: 0, content: Buffer.from("b\n").toString("base64") },
      ],
    }));
    const { route, restore } = await prepareRecordedBundleRestore(state, "aggregate-restore", bundleBytes, 2);
    const finishFailure = new Error("injected finishMutation failure after complete hydration");
    const terminalFailure = new Error("injected failWorkspaceOperation failure");
    context.mock.method(state.authority, "finishMutation", () => {
      throw finishFailure;
    });
    context.mock.method(state.authority, "failWorkspaceOperation", () => {
      throw terminalFailure;
    });

    await assert.rejects(
      state.service.restoreAndFinish({ lease: restore, hydratedStagingRoot: route.workspaceMountSource }),
      (error: unknown) => {
        assert.ok(error instanceof AggregateError);
        assert.deepEqual(error.errors, [finishFailure, terminalFailure]);
        return true;
      },
    );
    assert.equal(fs.readFileSync(nodePath.join(route.workspaceMountSource, "a.txt"), "utf8"), "a\n");
    assert.equal(fs.readFileSync(nodePath.join(route.workspaceMountSource, "b.txt"), "utf8"), "b\n");
    assert.equal(fs.existsSync(preparedRouteRestoreStagingRoot(route.workspaceMountSource)), false);
    assert.equal(
      state.authority.listWorkspaceOperations(state.session)
        .find((operation) => operation.mutationId === restore.turnId)!.state,
      "RUNNING",
      "the AggregateError must not invent a terminal receipt when authority rejected it",
    );
  } finally {
    state.cleanup();
  }
});
