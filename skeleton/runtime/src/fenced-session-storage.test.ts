import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import type { SessionTreeEntry } from "@earendil-works/pi-agent-core";
import { AuthoritySessionBackend } from "./authority-session-backend.ts";
import {
  AuthorityError,
  RigControlPlaneAuthority,
  type MutationLease,
  type RouteCredential,
} from "./control-plane-authority.ts";
import {
  FencedSessionStorage,
  type FencedSessionBackend,
} from "./fenced-session-storage.ts";
import {
  syntheticRouteSpecInfrastructureForTests,
  unsafeActivatePreparedRouteBatchForTests,
} from "./authority-test-route-support.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";

const TEST_MODEL_PROFILE = Object.freeze({
  modelProfileId: "test-model-profile-v1",
  modelProfileDigest: "2".repeat(64),
});

function configPrecondition(product: ExplicitRigProductBootstrap, agentId: string) {
  const resolved = product.resolveCurrentConfigurationAssets(agentId);
  return { expectedConfigVersion: resolved.configVersion, expectedConfigDigest: resolved.configDigest };
}

function fixture(): {
  authority: RigControlPlaneAuthority;
  route: RouteCredential;
  storage: FencedSessionStorage;
  product: ExplicitRigProductBootstrap;
  databasePath: string;
  key: { readonly orgId: string; readonly agentId: string; readonly sessionId: string };
  cleanup: () => void;
} {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-storage-"));
  const databasePath = nodePath.join(directory, "authority.sqlite");
  const product = new ExplicitRigProductBootstrap(databasePath, { orgId: "org-storage" });
  const agent = product.createAgent("Storage Test Agent");
  const session = product.createSession(agent.agentId);
  const key = { orgId: session.orgId, agentId: session.agentId, sessionId: session.sessionId };
  const authority = new RigControlPlaneAuthority(databasePath);
  const prepared = authority.prepareRouteBatch({
    scopeId: "scope",
    expectedScopeEpoch: 0,
    preparationTtlMs: 10_000,
    routeTtlMs: 10_000,
    routes: [
      {
        ...key,
        rigSlotId: "slot",
        ...configPrecondition(product, key.agentId),
        ...syntheticRouteSpecInfrastructureForTests("fenced-session-storage", 9_999),
      },
    ],
  });
  const [route] = unsafeActivatePreparedRouteBatchForTests(authority, prepared);
  const storage = new FencedSessionStorage({
    metadata: { id: key.sessionId, createdAt: new Date().toISOString() },
    backend: new AuthoritySessionBackend(authority, key),
  });
  return {
    authority,
    route: route!,
    storage,
    product,
    databasePath,
    key,
    cleanup: () => {
      authority.close();
      product.close();
      fs.rmSync(directory, { recursive: true, force: true });
    },
  };
}

function begin(
  authority: RigControlPlaneAuthority,
  route: RouteCredential,
  id: string,
  kind: "TURN" | "ADMIN" = "TURN",
  product?: ExplicitRigProductBootstrap,
): MutationLease {
  if (kind === "ADMIN") {
    return authority.beginAdminMutation(route, {
      mutationId: id,
      purpose: "TEST_ADMIN",
      actorId: "actor",
      traceId: `trace-${id}`,
      leaseTtlMs: 10_000,
    });
  }
  if (!product) throw new Error("TURN test requires explicit product bootstrap");
  return authority.beginTurn(route, {
    ...TEST_MODEL_PROFILE,
    turnId: id,
    purpose: "TEST_TURN",
    ingress: { text: id },
    actorAssertionId: product.authorizeSessionMessage(route.agentId, route.sessionId).actorAssertionId,
    leaseTtlMs: 10_000,
  });
}

function entry(id: string, parentId: string | null): SessionTreeEntry {
  return {
    type: "custom",
    id,
    parentId,
    timestamp: new Date().toISOString(),
    customType: "test",
    data: { id },
  };
}

test("writes require a lease; own pending is private until atomic finish", async () => {
  const { authority, route, storage, product, cleanup } = fixture();
  try {
    await assert.rejects(() => storage.appendEntry(entry("outside", null)), /requires an active TURN or ADMIN/);
    const lease = begin(authority, route, "turn-one", "TURN", product);
    await storage.runWithMutationContext(lease, async () => {
      await storage.appendEntry(entry("entry-one", null));
      assert.deepEqual((await storage.getEntries()).map((item) => item.id), ["entry-one"]);
    });
    assert.deepEqual(await storage.getEntries(), [], "pending entries are not public outside their lease");
    authority.finishMutation(lease);
    assert.deepEqual((await storage.getEntries()).map((item) => item.id), ["entry-one"]);
  } finally {
    cleanup();
  }
});

test("concurrent appends with one lease fail closed on a shared Transcript head", { timeout: 5_000 }, async () => {
  const { authority, route, product, key, cleanup } = fixture();
  try {
    const delegate = new AuthoritySessionBackend(authority, key);
    const contenderIds = ["contender-a", "contender-b"] as const;
    const expectedHeads: Array<string | null> = [];
    let contenderArrivals = 0;
    let releaseContenders: () => void = () => {};
    const bothContendersArrived = new Promise<void>((resolve) => {
      releaseContenders = resolve;
    });
    const coordinatedBackend: FencedSessionBackend<MutationLease> = {
      listVisibleEntries: (lease) => delegate.listVisibleEntries(lease),
      assertLease: (lease) => delegate.assertLease(lease),
      async stageEntry(lease, candidate, expectedHead, nextHead): Promise<void> {
        if (contenderIds.some((id) => id === candidate.id)) {
          expectedHeads.push(expectedHead);
          contenderArrivals += 1;
          if (contenderArrivals === contenderIds.length) releaseContenders();
          await bothContendersArrived;
        }
        await delegate.stageEntry(lease, candidate, expectedHead, nextHead);
      },
    };
    const concurrentStorage = new FencedSessionStorage({
      metadata: { id: key.sessionId, createdAt: new Date().toISOString() },
      backend: coordinatedBackend,
    });
    const lease = begin(authority, route, "turn-head-conflict", "TURN", product);
    let survivorId = "";
    let rejectedId = "";

    await concurrentStorage.runWithMutationContext(lease, async () => {
      await concurrentStorage.appendEntry(entry("seed", null));
      const outcomes = await Promise.allSettled(
        contenderIds.map((id) => concurrentStorage.appendEntry(entry(id, "seed"))),
      );

      assert.deepEqual(expectedHeads, ["seed", "seed"], "both appends must race from the same visible head");
      const fulfilledIds: string[] = [];
      const rejected: Array<{ readonly id: string; readonly reason: unknown }> = [];
      for (const [index, outcome] of outcomes.entries()) {
        const id = contenderIds[index]!;
        if (outcome.status === "fulfilled") fulfilledIds.push(id);
        else rejected.push({ id, reason: outcome.reason });
      }
      assert.equal(fulfilledIds.length, 1, "exactly one append may advance the shared head");
      assert.equal(rejected.length, 1, "the losing append must fail closed");
      assert.ok(rejected[0]!.reason instanceof AuthorityError);
      assert.equal(rejected[0]!.reason.code, "TRANSCRIPT_HEAD_CONFLICT");
      survivorId = fulfilledIds[0]!;
      rejectedId = rejected[0]!.id;
      assert.deepEqual(
        (await concurrentStorage.getEntries()).map((item) => item.id),
        ["seed", survivorId],
        "the failed append must not remain pending in its own mutation view",
      );
    });

    const completion = authority.finishMutation(lease);
    assert.equal(completion.transcriptEntries, 2);
    const committed = authority.readCommittedTranscript(key);
    assert.deepEqual(committed.map((row) => row.entryId), ["seed", survivorId]);
    assert.equal(committed.some((row) => row.entryId === rejectedId), false);
    assert.deepEqual(committed.map((row) => row.turnSequence), [1, 2]);
    assert.deepEqual(committed.map((row) => row.sessionSequence), [1, 2]);
  } finally {
    cleanup();
  }
});

test("TURN cannot navigate the tree; ADMIN can publish an explicit leaf", async () => {
  const { authority, route, storage, product, cleanup } = fixture();
  try {
    const seed = begin(authority, route, "turn-seed", "TURN", product);
    await storage.runWithMutationContext(seed, () => storage.appendEntry(entry("root", null)));
    authority.finishMutation(seed);

    const turn = begin(authority, route, "turn-no-navigation", "TURN", product);
    await assert.rejects(
      () => storage.runWithMutationContext(turn, () => storage.setLeafId("root")),
      /requires an ADMIN/,
    );
    const forgedKind = { ...turn, kind: "ADMIN" as const } as MutationLease;
    await assert.rejects(
      () => storage.runWithMutationContext(forgedKind, () => storage.setLeafId(null)),
      (error: unknown) => error instanceof AuthorityError && error.code === "INVALID_LEASE",
      "copying a TURN lease and changing its public kind field must not grant ADMIN authority",
    );
    await assert.rejects(
      () =>
        storage.runWithMutationContext(turn, () =>
          storage.appendEntry({
            type: "leaf",
            id: "forged-leaf",
            parentId: "root",
            timestamp: new Date().toISOString(),
            targetId: null,
          }),
        ),
      /TURN transcript appends must advance the leaf/,
      "the authority must reject tree navigation even when a caller bypasses setLeafId",
    );
    authority.finishMutation(turn);

    const admin = begin(authority, route, "admin-navigation", "ADMIN");
    await storage.runWithMutationContext(admin, () => storage.setLeafId("root"));
    authority.finishMutation(admin);
    assert.equal(await storage.getLeafId(), "root");
  } finally {
    cleanup();
  }
});

test("detached async work cannot retain ambient storage authority", async () => {
  const { authority, route, storage, product, cleanup } = fixture();
  try {
    const lease = begin(authority, route, "turn-detached", "TURN", product);
    let detached!: Promise<void>;
    await storage.runWithMutationContext(lease, () => {
      detached = new Promise<void>((resolve, reject) => {
        setImmediate(() => storage.appendEntry(entry("detached", null)).then(resolve, reject));
      });
    });
    await assert.rejects(detached, /expired Session mutation context/);
    authority.abortMutation(lease, "negative control");
  } finally {
    cleanup();
  }
});

test("route-lease expiry rejects repeated failure-report writes and retains only ABORTED staging", async () => {
  const { authority, route, storage, product, key, databasePath, cleanup } = fixture();
  try {
    const lease = begin(authority, route, "turn-stale", "TURN", product);
    await storage.runWithMutationContext(lease, () => storage.appendEntry(entry("pending", null)));
    const expiryWriter = new DatabaseSync(databasePath);
    try {
      expiryWriter.prepare("UPDATE route_generations SET expires_at_ms = 0 WHERE route_id = ?").run(route.routeId);
      expiryWriter.prepare(
        "UPDATE platform_session_execution SET current_route_expires_at_ms = 0 WHERE current_route_id = ?",
      ).run(route.routeId);
    } finally {
      expiryWriter.close();
    }
    assert.deepEqual(authority.loadActiveRoutes("scope"), []);
    for (const id of ["late-assistant", "late-failure-report"]) {
      await assert.rejects(
        () => storage.runWithMutationContext(lease, () => storage.appendEntry(entry(id, "pending"))),
        (error: unknown) => error instanceof AuthorityError && error.code === "LEASE_EXPIRED",
      );
    }
    assert.deepEqual(authority.readCommittedTranscript(key), []);
    assert.deepEqual(
      authority.listStagedTranscriptAudit(key).map((row) => [row.entryId, row.visibility, row.abortReason]),
      [["pending", "ABORTED", "ROUTE_EXPIRED"]],
    );
  } finally {
    cleanup();
  }
});
