import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  AuthorityError,
  fenceRestoredControlPlane,
  RigControlPlaneAuthority,
  type MutationLease,
  type RouteCredential,
  type WorkspaceCandidateClaim,
} from "./control-plane-authority.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import {
  syntheticRouteSpecInfrastructureForTests,
  unsafeActivatePreparedRouteBatchForTests,
} from "./authority-test-route-support.ts";

const MODEL = Object.freeze({ modelProfileId: "workspace-test-model", modelProfileDigest: "1".repeat(64) });

function fixture(): {
  authority: RigControlPlaneAuthority;
  readonly databasePath: string;
  readonly product: ExplicitRigProductBootstrap;
  readonly session: { readonly orgId: string; readonly agentId: string; readonly sessionId: string };
  readonly cleanup: () => void;
} {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-workspace-authority-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-workspace" });
  const agent = product.createAgent("Workspace authority Agent");
  const created = product.createSession(agent.agentId, "Workspace authority Session");
  const state = {
    authority: new RigControlPlaneAuthority(databasePath),
    databasePath,
    product,
    session: { orgId: created.orgId, agentId: created.agentId, sessionId: created.sessionId },
    cleanup: () => {
      state.authority.close();
      product.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
  return state;
}

function route(authority: RigControlPlaneAuthority, product: ExplicitRigProductBootstrap, session: ReturnType<typeof fixture>["session"], epoch = 0, suffix = "one"): RouteCredential {
  const config = product.resolveCurrentConfigurationAssets(session.agentId);
  const prepared = authority.prepareRouteBatch({
    scopeId: "workspace-fleet",
    expectedScopeEpoch: epoch,
    preparationTtlMs: 10_000,
    routeTtlMs: 20_000,
    routes: [{
      ...session,
      rigSlotId: `slot-${suffix}`,
      expectedConfigVersion: config.configVersion,
      expectedConfigDigest: config.configDigest,
      ...syntheticRouteSpecInfrastructureForTests(`workspace-authority-${suffix}`, 19_000),
    }],
  });
  return unsafeActivatePreparedRouteBatchForTests(authority, prepared)[0]!;
}

function turn(
  authority: RigControlPlaneAuthority,
  product: ExplicitRigProductBootstrap,
  activeRoute: RouteCredential,
  turnId: string,
): MutationLease {
  const assertion = product.authorizeSessionMessage(activeRoute.agentId, activeRoute.sessionId);
  return authority.beginTurn(activeRoute, {
    ...MODEL,
    turnId,
    purpose: "workspace-test",
    ingress: { channel: "test", turnId },
    actorAssertionId: assertion.actorAssertionId,
    leaseTtlMs: 10_000,
  });
}

function candidate(
  authority: RigControlPlaneAuthority,
  lease: MutationLease,
  label: string,
  ready = true,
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
  if (ready) {
    authority.commitWorkspaceCandidate(lease, claim, () => ({
      digest,
      byteSize: Buffer.byteLength(label),
    }));
  }
  return claim;
}

function expectCode(code: AuthorityError["code"]): (error: unknown) => boolean {
  return (error: unknown) => error instanceof AuthorityError && error.code === code;
}

test("capture publishes Transcript and a READY generation atomically, then orphans the old generation", () => {
  const state = fixture();
  try {
    const activeRoute = route(state.authority, state.product, state.session);
    const first = turn(state.authority, state.product, activeRoute, "capture-one");
    state.authority.appendPendingTranscript(first, {
      entryId: "capture-one-entry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "capture-one-entry",
      entry: { role: "assistant", text: "one" },
    });
    const firstCandidate = candidate(state.authority, first, "bundle-one");
    state.authority.finishMutation(first, { workspaceCandidate: firstCandidate });

    const firstWorkspace = state.authority.getWorkspaceSession(state.session)!;
    assert.equal(firstWorkspace.state, "PRESENT");
    assert.equal(firstWorkspace.currentManifestGeneration, 1);
    assert.equal(firstWorkspace.currentManifestId, firstCandidate.manifestId);
    assert.equal(firstWorkspace.revision, 1);
    assert.deepEqual(
      state.authority.listWorkspaceOperations(state.session)
        .filter((operation) => operation.mutationId === first.turnId)
        .map((operation) => [operation.kind, operation.state]),
      [["CAPTURE", "SUCCEEDED"]],
    );

    const second = turn(state.authority, state.product, activeRoute, "capture-two");
    const secondCandidate = candidate(state.authority, second, "bundle-two");
    const forged = { ...secondCandidate, manifestId: "wsm_forged" } as WorkspaceCandidateClaim;
    assert.throws(
      () => state.authority.finishMutation(second, { workspaceCandidate: forged }),
      expectCode("WORKSPACE_CANDIDATE_STATE"),
    );
    assert.equal(state.authority.getWorkspaceSession(state.session)!.currentManifestId, firstCandidate.manifestId);
    state.authority.finishMutation(second, { workspaceCandidate: secondCandidate });
    assert.deepEqual(
      state.authority.listWorkspaceCandidates(state.session).map((item) => [item.manifestGeneration, item.state]),
      [[1, "ORPHANED"], [2, "READY"]],
    );
    assert.equal(state.authority.getWorkspaceSession(state.session)!.currentManifestId, secondCandidate.manifestId);
    assert.deepEqual(
      state.authority.readCommittedTranscript(state.session).map((entry) => entry.entryId),
      ["capture-one-entry"],
    );
  } finally {
    state.cleanup();
  }
});

test("live execution fences ordinary Workspace Admin, then idle upload and restore use actor assertions", () => {
  const state = fixture();
  try {
    const activeRoute = route(state.authority, state.product, state.session);
    const runningTurn = turn(state.authority, state.product, activeRoute, "busy-turn");
    const blockedRestore = state.product.authorizeSessionRestore(state.session.agentId, state.session.sessionId);
    assert.throws(
      () => state.authority.beginSessionAdminMutation(state.session, {
        mutationId: "restore-while-turn-running",
        purpose: "WORKSPACE_RESTORE",
        actorAssertionId: blockedRestore.actorAssertionId,
        expectedWorkspaceRevision: 0,
        expectedManifestId: null,
        leaseTtlMs: 5_000,
      }),
      expectCode("PREPARED_RESTORE_REQUIRED"),
    );
    const blockedUpload = state.product.authorizeSessionUpload(state.session.agentId, state.session.sessionId);
    assert.throws(
      () => state.authority.beginSessionAdminMutation(state.session, {
        mutationId: "upload-while-turn-running",
        purpose: "WORKSPACE_UPLOAD",
        actorAssertionId: blockedUpload.actorAssertionId,
        expectedWorkspaceRevision: 0,
        expectedManifestId: null,
        leaseTtlMs: 5_000,
      }),
      expectCode("SESSION_BUSY"),
    );
    state.authority.abortMutation(runningTurn, "release Session serialization gate");

    const uploadAssertion = state.product.authorizeSessionUpload(state.session.agentId, state.session.sessionId);
    const upload = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "actor-upload",
      purpose: "WORKSPACE_UPLOAD",
      actorAssertionId: uploadAssertion.actorAssertionId,
      expectedWorkspaceRevision: 0,
      expectedManifestId: null,
      leaseTtlMs: 5_000,
    });
    assert.equal(upload.authorityScope, "SESSION");
    assert.equal(upload.routeId, null);
    const uploaded = candidate(state.authority, upload, "uploaded-bundle");
    state.authority.finishMutation(upload, { workspaceCandidate: uploaded });

    const beforeRestore = state.authority.getWorkspaceSession(state.session)!;
    const restoreAssertion = state.product.authorizeSessionRestore(state.session.agentId, state.session.sessionId);
    const restore = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "actor-restore",
      purpose: "WORKSPACE_RESTORE",
      actorAssertionId: restoreAssertion.actorAssertionId,
      expectedWorkspaceRevision: beforeRestore.revision,
      expectedManifestId: beforeRestore.currentManifestId,
      leaseTtlMs: 5_000,
    });
    const plan = state.authority.planWorkspaceRestore(restore);
    assert.equal(plan.kind, "BUNDLE");
    if (plan.kind === "BUNDLE") {
      assert.equal(plan.manifestId, uploaded.manifestId);
      assert.equal(plan.bundleDigest, uploaded.bundleDigest);
    }
    state.authority.finishMutation(restore, { workspaceRestore: plan });
    const afterRestore = state.authority.getWorkspaceSession(state.session)!;
    assert.equal(afterRestore.currentManifestId, uploaded.manifestId);
    assert.equal(afterRestore.revision, beforeRestore.revision + 1);
    assert.deepEqual(
      state.authority.listWorkspaceOperations(state.session)
        .filter((operation) => operation.mutationId === "actor-upload" || operation.mutationId === "actor-restore")
        .map((operation) => [operation.kind, operation.state])
        .sort((left, right) => String(left[0]).localeCompare(String(right[0]))),
      [["RESTORE", "SUCCEEDED"], ["UPLOAD", "SUCCEEDED"]],
    );
  } finally {
    state.cleanup();
  }
});

test("expiry is deadline-fenced, preserves Session and Transcript, and GC retains a tombstone", () => {
  const state = fixture();
  try {
    const activeRoute = route(state.authority, state.product, state.session);
    const lease = turn(state.authority, state.product, activeRoute, "expiry-seed");
    state.authority.appendPendingTranscript(lease, {
      entryId: "expiry-entry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "expiry-entry",
      entry: { text: "keep transcript" },
    });
    const current = candidate(state.authority, lease, "expiry-bundle");
    state.authority.finishMutation(lease, { workspaceCandidate: current });
    state.authority.retireCurrentRouteAfterCommittedComputeFailure(activeRoute, {
      servicePrincipalId: "service:test/workspace-expiry",
      traceId: "trace-expiry-route-retired",
      reason: "authority-only expiry test has no guest compute to retain",
    });

    let workspace = state.authority.getWorkspaceSession(state.session)!;
    const early = state.authority.beginServiceSessionAdminMutation(state.session, {
      mutationId: "early-expiry",
      purpose: "WORKSPACE_EXPIRE",
      servicePrincipalId: "lifecycle-controller",
      traceId: "trace-early-expiry",
      expectedWorkspaceRevision: workspace.revision,
      expectedManifestId: workspace.currentManifestId,
      leaseTtlMs: 5_000,
    });
    assert.throws(() => state.authority.finishMutation(early, { expireWorkspace: true }), expectCode("WORKSPACE_NOT_EXPIRED"));
    state.authority.abortMutation(early, "deadline gate verified");

    const raw = new DatabaseSync(state.databasePath);
    try {
      raw.prepare(`UPDATE workspace_session_state SET expires_at_ms = 0
                   WHERE org_id = ? AND agent_id = ? AND session_id = ?`)
        .run(state.session.orgId, state.session.agentId, state.session.sessionId);
    } finally {
      raw.close();
    }
    assert.equal(state.authority.listDueWorkspaceExpirations(10).length, 1);
    workspace = state.authority.getWorkspaceSession(state.session)!;
    const expiry = state.authority.beginServiceSessionAdminMutation(state.session, {
      mutationId: "due-expiry",
      purpose: "WORKSPACE_EXPIRE",
      servicePrincipalId: "lifecycle-controller",
      traceId: "trace-due-expiry",
      expectedWorkspaceRevision: workspace.revision,
      expectedManifestId: workspace.currentManifestId,
      leaseTtlMs: 5_000,
    });
    state.authority.finishMutation(expiry, { expireWorkspace: true });
    assert.equal(state.authority.getWorkspaceSession(state.session)!.state, "EXPIRED");
    assert.equal(state.authority.getSessionExecution(state.session)!.workspaceManifestId, null);
    assert.equal(state.authority.getProductSession(state.session)!.status, "ACTIVE");
    assert.deepEqual(state.authority.readCommittedTranscript(state.session).map((entry) => entry.entryId), ["expiry-entry"]);

    const restoreAssertion = state.product.authorizeSessionRestore(state.session.agentId, state.session.sessionId);
    const expiredWorkspace = state.authority.getWorkspaceSession(state.session)!;
    const restore = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "restore-expired-clean",
      purpose: "WORKSPACE_RESTORE",
      actorAssertionId: restoreAssertion.actorAssertionId,
      expectedWorkspaceRevision: expiredWorkspace.revision,
      expectedManifestId: null,
      leaseTtlMs: 5_000,
    });
    const cleanPlan = state.authority.planWorkspaceRestore(restore);
    assert.deepEqual({ kind: cleanPlan.kind, state: cleanPlan.kind === "CLEAN" ? cleanPlan.workspaceState : null }, {
      kind: "CLEAN",
      state: "EXPIRED",
    });
    state.authority.finishMutation(restore, { workspaceRestore: cleanPlan });
    assert.equal(state.authority.getWorkspaceSession(state.session)!.currentManifestId, null);

    const [deletion] = state.authority.claimWorkspaceGarbage({ orphanGraceMs: 0, claimTtlMs: 5_000, limit: 10 });
    assert.ok(deletion);
    assert.throws(
      () => state.authority.completeWorkspaceDeletion(deletion!, () => false),
      expectCode("WORKSPACE_DELETE_NOT_ALLOWED"),
    );
    assert.throws(
      () => state.authority.acquireWorkspaceMaintenanceLease({
        backupId: "blocked-backup",
        servicePrincipalId: "service-backup-test",
        traceId: "trace-blocked-backup",
        leaseTtlMs: 5_000,
      }),
      expectCode("MAINTENANCE_ACTIVE"),
      "backup cannot start while a physical deletion is in flight",
    );
    const tombstone = state.authority.completeWorkspaceDeletion(deletion!, () => true);
    assert.equal(tombstone.state, "DELETED");
    assert.equal(tombstone.manifestId, current.manifestId);

    const maintenance = state.authority.acquireWorkspaceMaintenanceLease({
      backupId: "verified-backup",
      servicePrincipalId: "service-backup-test",
      traceId: "trace-verified-backup",
      leaseTtlMs: 5_000,
    });
    assert.throws(
      () => state.authority.claimWorkspaceGarbage({ orphanGraceMs: 0, claimTtlMs: 5_000, limit: 10 }),
      expectCode("MAINTENANCE_ACTIVE"),
    );
    const blockedUploadAssertion = state.product.authorizeSessionUpload(
      state.session.agentId,
      state.session.sessionId,
    );
    const blockedUpload = state.authority.beginSessionAdminMutation(state.session, {
      mutationId: "capture-during-backup",
      purpose: "WORKSPACE_UPLOAD",
      actorAssertionId: blockedUploadAssertion.actorAssertionId,
      expectedWorkspaceRevision: state.authority.getWorkspaceSession(state.session)!.revision,
      expectedManifestId: null,
      leaseTtlMs: 5_000,
    });
    assert.throws(
      () => candidate(state.authority, blockedUpload, "must-not-allocate-during-backup", false),
      expectCode("MAINTENANCE_ACTIVE"),
    );
    state.authority.abortMutation(blockedUpload, "backup exclusion verified");
    state.authority.releaseWorkspaceMaintenanceLease(maintenance);
    assert.equal(state.authority.getWorkspaceBackupRun("verified-backup")!.state, "ABORTED");
  } finally {
    state.cleanup();
  }
});

test("route replacement after an aborted Turn and explicit capture failure orphan candidates", () => {
  const state = fixture();
  try {
    const oldRoute = route(state.authority, state.product, state.session);
    const stale = turn(state.authority, state.product, oldRoute, "candidate-stale");
    const staleCandidate = candidate(state.authority, stale, "candidate-stale-bundle");
    state.authority.abortMutation(stale, "ROUTE_REPLACED_AFTER_ABORT");
    const replacement = route(
      state.authority,
      state.product,
      state.session,
      state.authority.getScope(oldRoute.scopeId).epoch,
      "replacement",
    );
    assert.throws(
      () => state.authority.finishMutation(stale, { workspaceCandidate: staleCandidate }),
      expectCode("MUTATION_NOT_RUNNING"),
    );
    assert.equal(state.authority.listWorkspaceCandidates(state.session)[0]!.state, "ORPHANED");

    const failed = turn(state.authority, state.product, replacement, "candidate-failed");
    state.authority.appendPendingTranscript(failed, {
      entryId: "must-not-commit-after-capture-failure",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "must-not-commit-after-capture-failure",
      entry: { text: "pending" },
    });
    candidate(state.authority, failed, "failed-bundle", false);
    state.authority.failWorkspaceOperation(failed, "CAPTURE_FAILED", "quiesced bundle capture failed");
    assert.equal(state.authority.readCommittedTranscript(state.session).length, 0);
    assert.deepEqual(
      state.authority.listWorkspaceOperations(state.session)
        .filter((operation) => operation.kind === "CAPTURE")
        .map((operation) => [operation.state, operation.errorCode])
        .sort((left, right) => String(left[0]).localeCompare(String(right[0]))),
      [["ABORTED", "ROUTE_REPLACED_AFTER_ABORT"], ["FAILED", "CAPTURE_FAILED"]],
    );
    assert.deepEqual(
      state.authority.listWorkspaceCandidates(state.session).map((item) => item.state),
      ["ORPHANED", "ORPHANED"],
    );
  } finally {
    state.cleanup();
  }
});

test("offline restore increments deployment epoch, rejects old credentials, and preserves only current READY bytes", () => {
  const state = fixture();
  try {
    const activeRoute = route(state.authority, state.product, state.session);
    const committed = turn(state.authority, state.product, activeRoute, "before-backup-current");
    state.authority.appendPendingTranscript(committed, {
      entryId: "committed-before-backup",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "committed-before-backup",
      entry: { text: "durable" },
    });
    const current = candidate(state.authority, committed, "current-before-backup");
    state.authority.finishMutation(committed, { workspaceCandidate: current });

    const inFlight = turn(state.authority, state.product, activeRoute, "captured-running-turn");
    state.authority.appendPendingTranscript(inFlight, {
      entryId: "pending-in-backup-image",
      parentEntryId: "committed-before-backup",
      expectedLeafId: "committed-before-backup",
      nextLeafId: "pending-in-backup-image",
      entry: { text: "must abort" },
    });
    candidate(state.authority, inFlight, "building-in-backup", false);
    state.authority.close();

    assert.deepEqual(fenceRestoredControlPlane(state.databasePath), {
      previousDeploymentEpoch: 1,
      deploymentEpoch: 2,
    });
    state.authority = new RigControlPlaneAuthority(state.databasePath);
    assert.equal(state.authority.getDeploymentEpoch(), 2);
    assert.equal(state.authority.verifyActivationToken(activeRoute, activeRoute.activationToken), false);
    assert.throws(() => state.authority.assertMutation(inFlight), expectCode("INVALID_LEASE"));
    assert.equal(state.authority.getWorkspaceSession(state.session)!.currentManifestId, current.manifestId);
    assert.deepEqual(
      state.authority.listWorkspaceCandidates(state.session).map((item) => item.state),
      ["READY", "ORPHANED"],
    );
    assert.deepEqual(
      state.authority.readCommittedTranscript(state.session).map((entry) => entry.entryId),
      ["committed-before-backup"],
    );
    assert.deepEqual(
      state.authority.listStagedTranscriptAudit(state.session).map((entry) => [entry.entryId, entry.visibility, entry.abortReason]),
      [["committed-before-backup", "COMMITTED", null], ["pending-in-backup-image", "ABORTED", "DEPLOYMENT_RESTORED"]],
    );
  } finally {
    state.cleanup();
  }
});
