import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { NodeExecutionEnv } from "@earendil-works/pi-agent-core/node";
import { createModels, fauxAssistantMessage, fauxProvider } from "@earendil-works/pi-ai";
import {
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  loadFleet,
  openFleetAuthority,
  RIG_ORG_ID,
  prepareRigFleetStateRemoval,
  writeRigFleetProductBindings,
  type Fleet,
} from "./fleet.ts";
import { createFleetServer, type ManagedFleetExecutionEnv } from "./fleet-server.ts";
import {
  syntheticRouteSpecInfrastructureForTests,
  unsafeActivatePreparedRouteBatchForTests,
} from "./authority-test-route-support.ts";
import {
  freeLoopbackPort,
  requestJson,
  SseProbe,
  testDeploymentModelProfile,
  unsafeImmediateWorkspacePublisherFactoryForTests,
} from "./fleet-server-http-test-support.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";

class UnsafeLocalExecutionEnv extends NodeExecutionEnv implements ManagedFleetExecutionEnv {
  constructor(options: ConstructorParameters<typeof NodeExecutionEnv>[0], readonly skillMarker: string) {
    super(options);
  }

  override async readTextFile(path: string, abortSignal?: AbortSignal) {
    if (path === "/skills/.agent-platform-bundle.json") {
      return { ok: true as const, value: this.skillMarker };
    }
    return await super.readTextFile(path, abortSignal);
  }

  override async fileInfo(path: string, abortSignal?: AbortSignal) {
    if (path === "/skills") {
      return {
        ok: true as const,
        value: { name: "skills", path, kind: "directory" as const, size: 0, mtimeMs: 0 },
      };
    }
    return await super.fileInfo(path);
  }

  async health() {
    return {
      root: "/",
      openat2ResolveSupported: true,
      kernel: "test-only-node-env",
      isolated: true,
      networkIsolated: true,
      tenantExecHardened: true,
    };
  }
}

const TEST_MODEL_ID = "renewal-model";

interface FixtureAuthorityBaseline {
  readonly mutationCount: number;
  readonly adminMutationCount: number;
  readonly sessionRevision: number;
}

async function fixture(): Promise<{
  directory: string;
  fleet: Fleet;
  product: ExplicitRigProductBootstrap;
  authorityBaseline: FixtureAuthorityBaseline;
}> {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-renewal-o12-"));
  const toolsDir = nodePath.join(directory, "tools");
  const skillsDir = nodePath.join(directory, "skills");
  fs.mkdirSync(toolsDir);
  fs.mkdirSync(skillsDir);
  const daemonPort = await freeLoopbackPort();
  let webPort = await freeLoopbackPort();
  while (webPort === daemonPort) webPort = await freeLoopbackPort();
  const specPath = nodePath.join(directory, "fleet.json");
  const product = new ExplicitRigProductBootstrap(
    fleetAuthorityDatabasePath({ specPath }),
    { orgId: RIG_ORG_ID },
  );
  const productAgent = product.createAgent("Renewal gate Agent");
  const productSession = product.createSession(productAgent.agentId, "Renewal gate Session");
  const resolved = product.resolveCurrentConfigurationAssets(productAgent.agentId);
  fs.writeFileSync(
    specPath,
    `${JSON.stringify({
      agents: [
        {
          id: "renew-slot",
          agentKey: "renew-agent",
          sessionKey: "renew-session",
          label: "renewal gate",
          actorId: "rig:test/renewal",
          daemonPort,
          webPort,
          toolsDir,
          skillsDir,
        },
      ],
    })}\n`,
    { mode: 0o600 },
  );
  await writeRigFleetProductBindings({ specPath }, [{
    slotId: "renew-slot",
    agentKey: "renew-agent",
    sessionKey: "renew-session",
    agentId: productAgent.agentId,
    sessionId: productSession.sessionId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  }]);
  const fleet = await loadFleet(specPath);
  const authority = openFleetAuthority(fleet);
  let sessionRevision: number | undefined;
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: fleetOwnerOf(fleet),
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 10_000,
      routes: [
        {
          orgId: RIG_ORG_ID,
          agentId: fleet.agents[0]!.agentId,
          sessionId: fleet.agents[0]!.sessionId,
          rigSlotId: fleet.agents[0]!.id,
          expectedConfigVersion: fleet.agents[0]!.configVersion,
          expectedConfigDigest: fleet.agents[0]!.configDigest,
          ...syntheticRouteSpecInfrastructureForTests("fleet-server-renewal", daemonPort),
        },
      ],
    });
    unsafeActivatePreparedRouteBatchForTests(authority, batch);
    const execution = authority.getSessionExecution({
      orgId: RIG_ORG_ID,
      agentId: fleet.agents[0]!.agentId,
      sessionId: fleet.agents[0]!.sessionId,
    });
    if (!execution) throw new Error("fixture route activation omitted Session execution authority");
    sessionRevision = execution.revision;
  } finally {
    authority.close();
  }
  if (sessionRevision === undefined) throw new Error("fixture omitted its Session revision baseline");
  const database = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
  let authorityBaseline: FixtureAuthorityBaseline;
  try {
    const mutations = database
      .prepare("SELECT kind, purpose, status FROM mutations")
      .all()
      .map((mutation) => ({ ...mutation })) as Array<{ kind: string; purpose: string; status: string }>;
    assert.deepEqual(
      mutations,
      [{ kind: "ADMIN", purpose: "WORKSPACE_RESTORE", status: "COMMITTED" }],
      "fixture route activation has exactly one synthetic WORKSPACE_RESTORE mutation baseline",
    );
    authorityBaseline = {
      mutationCount: mutations.length,
      adminMutationCount: mutations.filter((mutation) => mutation.kind === "ADMIN").length,
      sessionRevision,
    };
  } finally {
    database.close();
  }
  return { directory, fleet, product, authorityBaseline };
}

async function removeFixtureState(fleet: Fleet, directory: string): Promise<void> {
  await prepareRigFleetStateRemoval(fleet);
  fs.rmSync(nodePath.dirname(fleetAuthorityDatabasePath(fleet)), { recursive: true, force: true });
  fs.rmSync(directory, { recursive: true, force: true });
}

async function settleWithin<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  let timeout: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timeout = setTimeout(() => reject(new Error(message)), timeoutMs);
      }),
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

test(
  "one transient SQLite renewal lock does not become a sticky Turn failure",
  { timeout: 15_000 },
  async () => {
    const { directory, fleet, product, authorityBaseline } = await fixture();
    const spec = fleet.agents[0]!;
    const faux = fauxProvider({
      provider: `faux-renewal-${crypto.randomUUID()}`,
      models: [{ id: TEST_MODEL_ID }],
    });
    const models = createModels();
    models.setProvider(faux.provider);
    const model = faux.getModel(TEST_MODEL_ID);
    assert.ok(model);

    let providerStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      providerStarted = resolve;
    });
    let releaseProvider!: () => void;
    const providerGate = new Promise<void>((resolve) => {
      releaseProvider = resolve;
    });
    faux.setResponses([
      async () => {
        providerStarted();
        await providerGate;
        return fauxAssistantMessage("transient lock recovered");
      },
    ]);
    let unavailableObserved!: () => void;
    const firstUnavailable = new Promise<void>((resolve) => {
      unavailableObserved = resolve;
    });
    let recoveryObserved!: () => void;
    const recoveredRenewal = new Promise<void>((resolve) => {
      recoveryObserved = resolve;
    });
    let sawUnavailable = false;

    const server = await createFleetServer({
      fleet,
      createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
      shellPort: 0,
      models,
      model,
      modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
      authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
      authorityTimeoutMs: 5,
      timing: {
        mutationLeaseTtlMs: 600,
        mutationRenewEveryMs: 100,
        routeRenewEveryMs: 10_000,
        shutdownTimeoutMs: 2_000,
      },
      unsafeTestBarriers: {
        afterMutationRenewalAttempt: ({ result, consecutiveUnavailable }) => {
          if (result === "UNAVAILABLE" && consecutiveUnavailable === 1) {
            sawUnavailable = true;
            unavailableObserved();
          } else if (result === "RENEWED" && sawUnavailable) {
            recoveryObserved();
          }
        },
      },
      // This test proves authority/renewal behavior, not RPC or containment. The
      // Docker-backed HTTP and mid-tool suites are separate evidence.
      unsafeTestExecutionEnvFactory: (_route, cwd) =>
        new UnsafeLocalExecutionEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
    });
    const pane = server.panes[0]!;
    const sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
    const databasePath = fleetAuthorityDatabasePath(fleet);
    const writer = new DatabaseSync(databasePath, { timeout: 5 });
    try {
      const disabledReload = await requestJson({
        port: pane.port,
        path: "/reload",
        method: "POST",
        controlToken: pane.controlToken,
      });
      assert.equal(disabledReload.status, 404);
      assert.equal(
        (writer.prepare("SELECT COUNT(*) AS count FROM mutations WHERE kind = 'ADMIN'").get() as { count: number }).count,
        authorityBaseline.adminMutationCount,
        "disabled reload adds no ADMIN mutation beyond the fixture restore baseline",
      );
      writer.exec("BEGIN IMMEDIATE");
      const [unavailableState, unavailableEvents] = await Promise.all([
        requestJson({ port: pane.port, path: "/state", controlToken: pane.controlToken }),
        requestJson({ port: pane.port, path: "/events", controlToken: pane.controlToken }),
      ]);
      assert.equal(unavailableState.status, 503, "authority loss cannot be rendered as a HEALTHY state snapshot");
      assert.equal(unavailableEvents.status, 503, "authority loss cannot establish a HEALTHY SSE stream");
      writer.exec("COMMIT");

      const accepted = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "wait across one renewal lock" },
      });
      assert.equal(accepted.status, 202);
      const turnId = (accepted.body as { turnId?: unknown }).turnId;
      assert.equal(typeof turnId, "string");
      await started;

      writer.exec("BEGIN IMMEDIATE");
      await settleWithin(
        firstUnavailable,
        1_000,
        "writer lock did not reach the first real UNAVAILABLE renewal result",
      );
      writer.exec("COMMIT");
      await settleWithin(
        recoveredRenewal,
        1_000,
        "renewal did not recover on the first tick after the writer lock was released",
      );
      releaseProvider();

      await sse.waitFor(
        (event) =>
          event.event === "turn_committed" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { turnId?: unknown }).turnId === turnId,
      );
      const authority = openFleetAuthority(fleet);
      try {
        const key = {
          orgId: RIG_ORG_ID,
          agentId: spec.agentId,
          sessionId: spec.sessionId,
        } as const;
        const committed = authority.readCommittedTranscript(key);
        assert.equal(committed.length, 2);
        assert.equal(authority.getSessionExecution(key)!.runningTurnId, null);
      } finally {
        authority.close();
      }
      assert.equal(faux.state.callCount, 1);
    } finally {
      try {
        writer.exec("ROLLBACK");
      } catch {
        // No transaction remains after the expected COMMIT.
      }
      writer.close();
      sse.close();
      await server.close();
      product.close();
      await removeFixtureState(fleet, directory);
    }
  },
);

test("trusted reload attribution comes only from the operator composition callback", async () => {
  const { directory, fleet, product } = await fixture();
  const spec = fleet.agents[0]!;
  const faux = fauxProvider({
    provider: `faux-reload-${crypto.randomUUID()}`,
    models: [{ id: TEST_MODEL_ID }],
  });
  const models = createModels();
  models.setProvider(faux.provider);
  const model = faux.getModel(TEST_MODEL_ID)!;
  const actorId = "trusted:operator/reloader";
  const traceId = `reload-${crypto.randomUUID()}`;
  const server = await createFleetServer({
    fleet,
    createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
    shellPort: 0,
    models,
    model,
    modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
    authorizeReload: (scope) => {
      assert.deepEqual(scope, {
        orgId: RIG_ORG_ID,
        agentId: spec.agentId,
        sessionId: spec.sessionId,
      });
      return { actorId, traceId };
    },
    unsafeTestExecutionEnvFactory: (_route, cwd) =>
      new UnsafeLocalExecutionEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
  });
  try {
    const pane = server.panes[0]!;
    const result = await requestJson({
      port: pane.port,
      path: "/reload",
      method: "POST",
      controlToken: pane.controlToken,
    });
    assert.equal(result.status, 200);
    const database = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
    try {
      const row = database.prepare(
        `SELECT actor_id, trace_id, actor_assertion_id, model_profile_id, model_profile_digest, status
         FROM mutations WHERE kind = 'ADMIN' AND purpose = 'CONFIG_RELOAD'`,
      ).get() as Record<string, unknown>;
      assert.deepEqual({ ...row }, {
        actor_id: actorId,
        trace_id: traceId,
        actor_assertion_id: null,
        model_profile_id: null,
        model_profile_digest: null,
        status: "COMMITTED",
      });
    } finally {
      database.close();
    }
  } finally {
    await server.close();
    product.close();
    await removeFixtureState(fleet, directory);
  }
});

test("a Fleet server without verified Web TURN authorization fails before mutation or model admission", async () => {
  const { directory, fleet, product, authorityBaseline } = await fixture();
  const spec = fleet.agents[0]!;
  const faux = fauxProvider({
    provider: `faux-missing-web-authorization-${crypto.randomUUID()}`,
    models: [{ id: TEST_MODEL_ID }],
  });
  const models = createModels();
  models.setProvider(faux.provider);
  const model = faux.getModel(TEST_MODEL_ID);
  assert.ok(model);
  faux.setResponses([async () => fauxAssistantMessage("must not be called")]);
  const server = await createFleetServer({
    fleet,
    createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
    shellPort: 0,
    models,
    model,
    modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
    unsafeTestExecutionEnvFactory: (_route, cwd) =>
      new UnsafeLocalExecutionEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
  });
  try {
    const pane = server.panes[0]!;
    const response = await requestJson({
      port: pane.port,
      path: "/prompt",
      method: "POST",
      controlToken: pane.controlToken,
      body: { text: "no verified actor" },
    });
    assert.equal(response.status, 503);
    assert.match(JSON.stringify(response.body), /verified Web TURN authorization/i);
    const database = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
    try {
      assert.equal(
        (database.prepare("SELECT COUNT(*) AS count FROM mutations").get() as { count: number }).count,
        authorityBaseline.mutationCount,
        "failed Web authorization adds no mutation beyond the fixture restore baseline",
      );
    } finally {
      database.close();
    }
    assert.equal(faux.state.callCount, 0);
  } finally {
    await server.close();
    product.close();
    await removeFixtureState(fleet, directory);
  }
});

test(
  "operator abort reports COMMITTED while sandbox release is pending after finish-first publication",
  { timeout: 10_000 },
  async () => {
    const { directory, fleet, product, authorityBaseline } = await fixture();
    const spec = fleet.agents[0]!;
    const faux = fauxProvider({
      provider: `faux-finish-first-abort-${crypto.randomUUID()}`,
      models: [{ id: TEST_MODEL_ID }],
    });
    const models = createModels();
    models.setProvider(faux.provider);
    const model = faux.getModel(TEST_MODEL_ID);
    assert.ok(model);
    faux.setResponses([async () => fauxAssistantMessage("finish-first publication remains committed")]);

    let authorityCommitObserved!: () => void;
    const authorityCommitted = new Promise<void>((resolve) => {
      authorityCommitObserved = resolve;
    });
    let releaseSandbox: () => void = () => {};
    const sandboxRelease = new Promise<void>((resolve) => {
      releaseSandbox = resolve;
    });
    let cleanupCalls = 0;
    class CleanupCountingEnv extends UnsafeLocalExecutionEnv {
      override async cleanup(): Promise<void> {
        cleanupCalls += 1;
        await super.cleanup();
      }
    }

    let server: Awaited<ReturnType<typeof createFleetServer>> | undefined;
    let sse: SseProbe | undefined;
    let peer: ReturnType<typeof openFleetAuthority> | undefined;
    try {
      server = await createFleetServer({
        fleet,
        createWorkspacePublisher: ({ authority }) => ({
          async captureAndFinishTurn(lease, onCommitted) {
            const committed = authority.finishMutation(lease);
            onCommitted({ manifestId: null, committedAtMs: committed.committedAtMs });
            authorityCommitObserved();
            await sandboxRelease;
            return {
              authority: "COMMITTED",
              manifestId: null,
              committedAtMs: committed.committedAtMs,
              sandbox: { disposition: "REUSABLE" },
            };
          },
        }),
        shellPort: 0,
        models,
        model,
        modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
        authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
        unsafeTestExecutionEnvFactory: (_route, cwd) =>
          new CleanupCountingEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
      });
      const pane = server.panes[0]!;
      sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
      await sse.waitFor(
        (event) =>
          event.event === "slot_state" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { state?: unknown }).state === "HEALTHY",
      );

      const accepted = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "commit before sandbox release" },
      });
      assert.equal(accepted.status, 202);
      const turnId = (accepted.body as { turnId?: unknown }).turnId;
      assert.equal(typeof turnId, "string");
      if (typeof turnId !== "string") throw new Error("accepted response omitted turnId");
      await settleWithin(
        authorityCommitted,
        1_000,
        "Workspace publisher did not reach its authority-commit callback barrier",
      );

      peer = openFleetAuthority(fleet);
      const key = {
        orgId: RIG_ORG_ID,
        agentId: spec.agentId,
        sessionId: spec.sessionId,
      } as const;
      const committedTranscriptBeforeRelease = peer.readCommittedTranscript(key);
      assert.equal(committedTranscriptBeforeRelease.length, 2, "Transcript is durable before sandbox release");
      const committedBeforeRelease = peer.getSessionExecution(key);
      assert.ok(committedBeforeRelease);
      assert.deepEqual(
        {
          runningTurnId: committedBeforeRelease.runningTurnId,
          workspaceManifestId: committedBeforeRelease.workspaceManifestId,
          revision: committedBeforeRelease.revision,
        },
        {
          runningTurnId: null,
          workspaceManifestId: null,
          revision: authorityBaseline.sessionRevision + 1,
        },
      );

      const abortResponses = await settleWithin(
        Promise.all([
          requestJson({
            port: pane.port,
            path: "/abort",
            method: "POST",
            controlToken: pane.controlToken,
          }),
          requestJson({
            port: pane.port,
            path: "/abort",
            method: "POST",
            controlToken: pane.controlToken,
          }),
        ]),
        1_000,
        "finish-first /abort waited for sandbox release",
      );
      const expectedCommitted = {
        ok: true,
        state: "COMMITTED",
        turnId,
        alreadyCommitted: true,
      };
      for (const response of abortResponses) {
        assert.equal(response.status, 200);
        assert.deepEqual(response.body, expectedCommitted);
      }
      const committedMutation = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
      try {
        assert.deepEqual(
          {
            ...committedMutation
              .prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?")
              .get(turnId),
          },
          { status: "COMMITTED", abort_reason: null },
          "finish-first /abort preserves the durable COMMITTED classification",
        );
      } finally {
        committedMutation.close();
      }
      assert.deepEqual(
        peer.readCommittedTranscript(key),
        committedTranscriptBeforeRelease,
        "finish-first /abort preserves the committed Transcript",
      );
      assert.deepEqual(
        {
          workspaceManifestId: peer.getSessionExecution(key)?.workspaceManifestId,
          revision: peer.getSessionExecution(key)?.revision,
        },
        {
          workspaceManifestId: committedBeforeRelease.workspaceManifestId,
          revision: committedBeforeRelease.revision,
        },
        "finish-first /abort preserves the committed Workspace pointer and Session revision",
      );
      assert.equal(cleanupCalls, 0, "finish-first /abort does not clean up committed compute");
      assert.equal(
        sse.events.some((event) => event.event === "turn_aborted"),
        false,
        "finish-first /abort emits no terminal abort",
      );
      assert.equal(
        sse.events.some(
          (event) =>
            event.event === "slot_state" &&
            typeof event.data === "object" &&
            event.data !== null &&
            (event.data as { state?: unknown }).state === "POISONED",
        ),
        false,
        "finish-first /abort never poisons the Slot",
      );
      assert.equal(
        sse.events.some((event) => event.event === "turn_committed"),
        false,
        "turn_committed waits for sandbox release even though authority is already durable",
      );

      releaseSandbox();
      const committed = await sse.waitFor(
        (event) =>
          event.event === "turn_committed" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { turnId?: unknown }).turnId === turnId,
      );
      assert.equal((committed.data as { manifestId?: unknown }).manifestId, null);
      await sse.waitFor(
        (event) =>
          event.event === "idle" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { turnId?: unknown }).turnId === turnId,
      );
      await sse.waitFor(
        (event) =>
          event.event === "slot_state" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { state?: unknown }).state === "HEALTHY",
      );
      const finalState = await requestJson({ port: pane.port, path: "/state", controlToken: pane.controlToken });
      assert.equal(finalState.status, 200);
      assert.deepEqual(
        {
          authorityState: (finalState.body as { authorityState?: unknown }).authorityState,
          busy: (finalState.body as { busy?: unknown }).busy,
          poisoned: (finalState.body as { poisoned?: unknown }).poisoned,
        },
        { authorityState: "HEALTHY", busy: false, poisoned: false },
      );
      const afterCompletionAbort = await requestJson({
        port: pane.port,
        path: "/abort",
        method: "POST",
        controlToken: pane.controlToken,
      });
      assert.deepEqual(afterCompletionAbort, { status: 200, body: { ok: true, state: "IDLE" } });
      assert.equal(cleanupCalls, 0);
      assert.equal(faux.state.callCount, 1);
      assert.deepEqual(peer.readCommittedTranscript(key), committedTranscriptBeforeRelease);
      assert.equal(
        sse.events.some((event) => event.event === "turn_aborted"),
        false,
      );
      assert.equal(
        sse.events.some(
          (event) =>
            event.event === "slot_state" &&
            typeof event.data === "object" &&
            event.data !== null &&
            (event.data as { state?: unknown }).state === "POISONED",
        ),
        false,
      );
    } finally {
      releaseSandbox();
      sse?.close();
      try {
        peer?.close();
      } catch {
        // Preserve the primary assertion failure.
      }
      if (server) await server.close();
      product.close();
      await removeFixtureState(fleet, directory);
    }
  },
);

test(
  "real HTTP operator abort stays terminal across provider unwind and peer route replacement",
  { timeout: 15_000 },
  async () => {
    const { directory, fleet, product, authorityBaseline } = await fixture();
    const spec = fleet.agents[0]!;
    const faux = fauxProvider({
      provider: `faux-http-abort-${crypto.randomUUID()}`,
      models: [{ id: TEST_MODEL_ID }],
    });
    const models = createModels();
    models.setProvider(faux.provider);
    const model = faux.getModel(TEST_MODEL_ID);
    assert.ok(model);
    let providerStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      providerStarted = resolve;
    });
    let providerAbortObserved!: () => void;
    const providerAborted = new Promise<void>((resolve) => {
      providerAbortObserved = resolve;
    });
    let releaseProvider: () => void = () => {};
    const providerRelease = new Promise<void>((resolve) => {
      releaseProvider = resolve;
    });
    let acceptedTurnIdForAbort: string | undefined;
    let providerAbortSnapshot: { status: unknown; abortReason: unknown } | undefined;
    let providerAbortSnapshotError: unknown;
    let auditDatabase: DatabaseSync | undefined;
    faux.setResponses([
      async (_context, options) => {
        const signal = options?.signal;
        if (!signal) throw new Error("AgentHarness omitted the provider AbortSignal");
        let observed = false;
        const observeAbort = (): void => {
          if (observed) return;
          observed = true;
          try {
            if (!auditDatabase || !acceptedTurnIdForAbort) {
              throw new Error("abort observer was not armed with the durable Turn identity");
            }
            const row = auditDatabase
              .prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?")
              .get(acceptedTurnIdForAbort) as { status?: unknown; abort_reason?: unknown } | undefined;
            providerAbortSnapshot = {
              status: row?.status,
              abortReason: row?.abort_reason,
            };
          } catch (error) {
            providerAbortSnapshotError = error;
          } finally {
            providerAbortObserved();
          }
        };
        signal.addEventListener("abort", observeAbort, { once: true });
        if (signal.aborted) observeAbort();
        providerStarted();
        // Deliberately ignore cancellation until the test releases this callback. HTTP
        // abort must finish while this Harness/provider unwind remains pending.
        await providerRelease;
        return fauxAssistantMessage("must remain unpublished");
      },
    ]);

    let server: Awaited<ReturnType<typeof createFleetServer>> | undefined;
    let sse: SseProbe | undefined;
    let peer: ReturnType<typeof openFleetAuthority> | undefined;
    try {
      server = await createFleetServer({
        fleet,
        createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
        shellPort: 0,
        models,
        model,
        modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
        authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
        timing: {
          mutationLeaseTtlMs: 5_000,
          mutationRenewEveryMs: 1_000,
          routeRenewEveryMs: 10_000,
          shutdownTimeoutMs: 2_000,
        },
        // This gate targets real node:http/SSE, AgentHarness and SQLite ordering. The
        // separate daemon-backed suite owns RPC and containment evidence.
        unsafeTestExecutionEnvFactory: (_route, cwd) =>
          new UnsafeLocalExecutionEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
      });
      const pane = server.panes[0]!;
      sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
      await sse.waitFor(
        (event) =>
          event.event === "slot_state" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { state?: unknown }).state === "HEALTHY",
      );
      auditDatabase = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });

      const accepted = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "abort while the provider is still running" },
      });
      assert.equal(accepted.status, 202);
      const acceptedTurnId = (accepted.body as { turnId?: unknown }).turnId;
      assert.equal(typeof acceptedTurnId, "string");
      if (typeof acceptedTurnId !== "string") throw new Error("accepted response omitted turnId");
      const turnId = acceptedTurnId;
      acceptedTurnIdForAbort = turnId;
      await started;

      // Both requests traverse the real HTTP route. The first one durably linearizes
      // OPERATOR_ABORT; the duplicate must read the same terminal state without
      // attempting a second cancellation or waiting for Harness/provider unwind.
      const firstAbort = requestJson({
        port: pane.port,
        path: "/abort",
        method: "POST",
        controlToken: pane.controlToken,
      }).catch((error: unknown) => {
        throw new Error("first operator abort request lost its terminal HTTP response", { cause: error });
      });
      const duplicateAbort = requestJson({
        port: pane.port,
        path: "/abort",
        method: "POST",
        controlToken: pane.controlToken,
      }).catch((error: unknown) => {
        throw new Error("duplicate operator abort request lost its terminal HTTP response", { cause: error });
      });

      // The endpoint performs its synchronous SQLite abort before Harness cancellation.
      // Snapshotting SQLite synchronously inside the provider's abort listener proves
      // that ordering; querying only after an awaited Promise could produce a false
      // green if a regressed implementation dispatched the signal before COMMIT.
      await providerAborted;
      if (providerAbortSnapshotError !== undefined) throw providerAbortSnapshotError;
      assert.deepEqual(
        providerAbortSnapshot,
        { status: "ABORTED", abortReason: "OPERATOR_ABORT" },
        "provider cancellation is observable only after the operator abort commits",
      );
      const [firstResponse, duplicateResponse] = await settleWithin(
        Promise.all([firstAbort, duplicateAbort]),
        1_000,
        "operator abort HTTP waited for the cancellation-ignoring provider",
      );
      for (const response of [firstResponse, duplicateResponse]) {
        assert.equal(response.status, 200);
        assert.deepEqual(response.body, {
          ok: true,
          state: "ABORTED",
          turnId,
          replacementRequired: true,
        });
      }

      peer = openFleetAuthority(fleet);
      const key = {
        orgId: RIG_ORG_ID,
        agentId: spec.agentId,
        sessionId: spec.sessionId,
      } as const;
      assert.deepEqual(peer.readCommittedTranscript(key), [], "operator abort publishes no Transcript entry");
      const stagedBeforeRelease = peer.listStagedTranscriptAudit(key).filter((entry) => entry.turnId === turnId);
      assert.ok(stagedBeforeRelease.length >= 1, "the aborted Turn remains durably auditable");
      assert.ok(
        stagedBeforeRelease.every(
          (entry) => entry.visibility === "ABORTED" && entry.abortReason === "OPERATOR_ABORT",
        ),
        "every staged row is aborted before provider release or peer route replacement",
      );

      const rejectedDuringUnwind = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "must not reuse the unwinding Harness" },
      }).catch((error: unknown) => {
        throw new Error("prompt admission during abort unwind lost its HTTP response", { cause: error });
      });
      assert.notEqual(rejectedDuringUnwind.status, 202, "the unwinding Harness cannot accept a second Turn");
      const mutationCount = auditDatabase.prepare("SELECT COUNT(*) AS count FROM mutations").get() as {
        count: number;
      };
      assert.equal(
        mutationCount.count,
        authorityBaseline.mutationCount + 1,
        "rejected admission creates no second durable Turn identity beyond the fixture and accepted Turn",
      );

      // Replace the route after cancellation is durable but while the provider callback
      // deliberately remains in flight. A clean unwind must not make this stale Slot
      // healthy again.
      const scopeId = fleetOwnerOf(fleet);
      const scope = peer.getScope(scopeId);
      assert.equal(
        peer.loadActiveRoutes(scopeId).length,
        0,
        "durable abort retires the tainted route before cancellation reaches the provider",
      );
      const replacementBoundary = sse.events.length;
      peer.prepareRouteBatch({
        scopeId,
        expectedScopeEpoch: scope.epoch,
        preparationTtlMs: 10_000,
        routeTtlMs: 10_000,
        routes: [
          {
            orgId: RIG_ORG_ID,
            agentId: spec.agentId,
            sessionId: spec.sessionId,
            rigSlotId: spec.id,
            expectedConfigVersion: spec.configVersion,
            expectedConfigDigest: spec.configDigest,
            ...syntheticRouteSpecInfrastructureForTests(
              `fleet-server-renewal-replacement-${scope.epoch}`,
              spec.daemonPort,
            ),
          },
        ],
      });

      releaseProvider();

      const aborted = await sse.waitFor(
        (event) =>
          event.event === "turn_aborted" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { turnId?: unknown }).turnId === turnId,
      );
      assert.equal((aborted.data as { reason?: unknown }).reason, "OPERATOR_ABORT");
      await sse.waitFor(
        (event) =>
          event.event === "slot_state" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { state?: unknown }).state === "POISONED",
      );
      const terminalEvents = sse.events.filter(
        (event) =>
          event.event === "turn_aborted" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { turnId?: unknown }).turnId === turnId,
      );
      assert.equal(terminalEvents.length, 1, "duplicate HTTP aborts emit one terminal Turn event");
      const abortedIndex = sse.events.indexOf(aborted);
      const afterAbort = sse.events.slice(abortedIndex + 1);
      for (const forbidden of ["failed", "message_end", "turn_committed", "idle"] as const) {
        assert.equal(
          afterAbort.some(
            (event) =>
              event.event === forbidden &&
              typeof event.data === "object" &&
              event.data !== null &&
              (event.data as { turnId?: unknown }).turnId === turnId,
          ),
          false,
          `operator-aborted Turn emits no ${forbidden}`,
        );
      }
      assert.equal(
        afterAbort.some(
          (event) =>
            event.event === "run" &&
            typeof event.data === "object" &&
            event.data !== null &&
            (event.data as { turnId?: unknown; state?: unknown }).turnId === turnId &&
            (event.data as { state?: unknown }).state === "end",
        ),
        false,
        "operator-aborted Turn emits no run:end after its terminal event",
      );
      assert.equal(
        sse.events.slice(replacementBoundary).some(
          (event) =>
            event.event === "slot_state" &&
            typeof event.data === "object" &&
            event.data !== null &&
            (event.data as { state?: unknown }).state === "HEALTHY",
        ),
        false,
        "route replacement during abort unwind never resurrects the old Slot",
      );
      assert.deepEqual(peer.readCommittedTranscript(key), []);
      const finalSession = peer.getSessionExecution(key);
      assert.ok(finalSession);
      assert.deepEqual(
        {
          runningTurnId: finalSession.runningTurnId,
          committedLeafId: finalSession.committedLeafId,
          workspaceManifestId: finalSession.workspaceManifestId,
          revision: finalSession.revision,
        },
        {
          runningTurnId: null,
          committedLeafId: null,
          workspaceManifestId: null,
          revision: authorityBaseline.sessionRevision,
        },
      );
      const outboxCount = auditDatabase.prepare("SELECT COUNT(*) AS count FROM effect_outbox").get() as {
        count: number;
      };
      assert.equal(outboxCount.count, 0);
      assert.ok(
        peer
          .listStagedTranscriptAudit(key)
          .filter((entry) => entry.turnId === turnId)
          .every((entry) => entry.visibility === "ABORTED" && entry.abortReason === "OPERATOR_ABORT"),
      );
      assert.equal(faux.state.callCount, 1);
    } finally {
      releaseProvider();
      sse?.close();
      try {
        auditDatabase?.close();
      } catch {
        // Preserve the primary assertion failure.
      }
      try {
        peer?.close();
      } catch {
        // Preserve the primary assertion failure.
      }
      await server?.close().catch(() => {});
      product.close();
      await removeFixtureState(fleet, directory);
    }
  },
);

test(
  "operator abort HTTP is bounded when the provider never settles",
  { timeout: 10_000 },
  async () => {
    const { directory, fleet, product, authorityBaseline } = await fixture();
    const spec = fleet.agents[0]!;
    const faux = fauxProvider({
      provider: `faux-never-settling-abort-${crypto.randomUUID()}`,
      models: [{ id: TEST_MODEL_ID }],
    });
    const models = createModels();
    models.setProvider(faux.provider);
    const model = faux.getModel(TEST_MODEL_ID);
    assert.ok(model);

    let providerStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      providerStarted = resolve;
    });
    let providerAbortObserved!: () => void;
    const providerAborted = new Promise<void>((resolve) => {
      providerAbortObserved = resolve;
    });
    let providerIsPending = false;
    const neverSettles = new Promise<never>(() => {});
    faux.setResponses([
      async (_context, options) => {
        const signal = options?.signal;
        if (!signal) throw new Error("AgentHarness omitted the provider AbortSignal");
        signal.addEventListener("abort", providerAbortObserved, { once: true });
        if (signal.aborted) providerAbortObserved();
        providerIsPending = true;
        providerStarted();
        await neverSettles;
        throw new Error("unreachable provider completion");
      },
    ]);

    let cleanupCalls = 0;
    let cleanupObserved!: () => void;
    const cleanupStarted = new Promise<void>((resolve) => {
      cleanupObserved = resolve;
    });
    let cleanupFailureObserved!: () => void;
    const cleanupFailureLogged = new Promise<void>((resolve) => {
      cleanupFailureObserved = resolve;
    });
    const logs: string[] = [];
    class CleanupObservedEnv extends UnsafeLocalExecutionEnv {
      override async cleanup(): Promise<void> {
        cleanupCalls += 1;
        cleanupObserved();
        await super.cleanup();
        throw new Error("deterministic background cleanup failure");
      }
    }

    let server: Awaited<ReturnType<typeof createFleetServer>> | undefined;
    let sse: SseProbe | undefined;
    let auditDatabase: DatabaseSync | undefined;
    let peer: ReturnType<typeof openFleetAuthority> | undefined;
    try {
      server = await createFleetServer({
        fleet,
        createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
        shellPort: 0,
        models,
        model,
        modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
        authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
        timing: {
          mutationLeaseTtlMs: 5_000,
          mutationRenewEveryMs: 1_000,
          routeRenewEveryMs: 10_000,
          shutdownTimeoutMs: 250,
        },
        unsafeTestExecutionEnvFactory: (_route, cwd) =>
          new CleanupObservedEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
        log: (line) => {
          logs.push(line);
          if (line.includes("background ExecutionEnv cleanup failed during operator abort")) {
            cleanupFailureObserved();
          }
        },
      });
      const pane = server.panes[0]!;
      sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
      await sse.waitFor(
        (event) =>
          event.event === "slot_state" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { state?: unknown }).state === "HEALTHY",
      );
      auditDatabase = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });

      const accepted = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "abort a provider that never settles" },
      });
      assert.equal(accepted.status, 202);
      const turnId = (accepted.body as { turnId?: unknown }).turnId;
      assert.equal(typeof turnId, "string");
      if (typeof turnId !== "string") throw new Error("accepted response omitted turnId");
      await started;

      const abortRequests = Promise.all([
        requestJson({
          port: pane.port,
          path: "/abort",
          method: "POST",
          controlToken: pane.controlToken,
        }),
        requestJson({
          port: pane.port,
          path: "/abort",
          method: "POST",
          controlToken: pane.controlToken,
        }),
      ]);
      const responses = await settleWithin(
        abortRequests,
        1_000,
        "first or duplicate /abort waited for a provider that never settles",
      );
      await settleWithin(
        Promise.all([providerAborted, cleanupStarted, cleanupFailureLogged]),
        1_000,
        "operator abort did not start and report background cancellation/cleanup",
      );
      const expectedResponse = {
        ok: true,
        state: "ABORTED",
        turnId,
        replacementRequired: true,
      };
      for (const response of responses) {
        assert.equal(response.status, 200);
        assert.deepEqual(response.body, expectedResponse);
      }
      assert.equal(cleanupCalls, 1, "duplicate /abort starts one background ExecutionEnv cleanup");
      assert.ok(
        logs.some((line) =>
          line.includes(
            "background ExecutionEnv cleanup failed during operator abort: deterministic background cleanup failure",
          ),
        ),
        "background cleanup failure is observable through the Fleet log seam",
      );

      const aborted = await sse.waitFor(
        (event) =>
          event.event === "turn_aborted" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { turnId?: unknown }).turnId === turnId,
      );
      assert.equal((aborted.data as { reason?: unknown }).reason, "OPERATOR_ABORT");
      await sse.waitFor(
        (event) =>
          event.event === "slot_state" &&
          typeof event.data === "object" &&
          event.data !== null &&
          (event.data as { state?: unknown }).state === "POISONED",
      );
      assert.equal(
        sse.events.filter(
          (event) =>
            event.event === "turn_aborted" &&
            typeof event.data === "object" &&
            event.data !== null &&
            (event.data as { turnId?: unknown }).turnId === turnId,
        ).length,
        1,
        "first and duplicate abort emit one terminal Turn event",
      );

      const state = await requestJson({ port: pane.port, path: "/state", controlToken: pane.controlToken });
      assert.equal(state.status, 200);
      assert.equal((state.body as { authorityState?: unknown }).authorityState, "POISONED");
      assert.equal((state.body as { poisoned?: unknown }).poisoned, true);
      const rejectedPrompt = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "the old Slot must stay retired" },
      });
      assert.equal(rejectedPrompt.status, 409);
      assert.equal(faux.state.callCount, 1, "the poisoned Slot never starts a second model call");
      const lateDuplicate = await settleWithin(
        requestJson({
          port: pane.port,
          path: "/abort",
          method: "POST",
          controlToken: pane.controlToken,
        }),
        1_000,
        "a later duplicate /abort waited for the never-settling provider",
      );
      assert.equal(lateDuplicate.status, 200);
      assert.deepEqual(lateDuplicate.body, expectedResponse);
      assert.equal(cleanupCalls, 1, "a later duplicate does not restart background cleanup");

      const mutation = auditDatabase
        .prepare("SELECT status, abort_reason FROM mutations WHERE turn_id = ?")
        .get(turnId) as { status?: unknown; abort_reason?: unknown } | undefined;
      assert.deepEqual(
        mutation ? { ...mutation } : mutation,
        { status: "ABORTED", abort_reason: "OPERATOR_ABORT" },
      );
      assert.equal(
        (auditDatabase
          .prepare("SELECT COUNT(*) AS count FROM workspace_publications WHERE turn_id = ?")
          .get(turnId) as { count: number }).count,
        0,
      );
      assert.equal(
        (auditDatabase.prepare("SELECT COUNT(*) AS count FROM effect_outbox WHERE turn_id = ?").get(turnId) as {
          count: number;
        }).count,
        0,
      );

      peer = openFleetAuthority(fleet);
      const key = {
        orgId: RIG_ORG_ID,
        agentId: spec.agentId,
        sessionId: spec.sessionId,
      } as const;
      assert.deepEqual(peer.readCommittedTranscript(key), []);
      const session = peer.getSessionExecution(key);
      assert.ok(session);
      assert.deepEqual(
        {
          runningTurnId: session.runningTurnId,
          committedLeafId: session.committedLeafId,
          workspaceManifestId: session.workspaceManifestId,
          revision: session.revision,
        },
        {
          runningTurnId: null,
          committedLeafId: null,
          workspaceManifestId: null,
          revision: authorityBaseline.sessionRevision,
        },
      );
      const staged = peer.listStagedTranscriptAudit(key).filter((entry) => entry.turnId === turnId);
      assert.ok(staged.length >= 1);
      assert.ok(
        staged.every((entry) => entry.visibility === "ABORTED" && entry.abortReason === "OPERATOR_ABORT"),
      );
    } finally {
      sse?.close();
      try {
        auditDatabase?.close();
      } catch {
        // Preserve the primary assertion failure.
      }
      try {
        peer?.close();
      } catch {
        // Preserve the primary assertion failure.
      }
      if (server) {
        if (providerIsPending) {
          await assert.rejects(
            settleWithin(
              server.close(),
              1_000,
              "bounded Runtime shutdown did not close listeners around the never-settling provider",
            ),
            /shutdown cleanup exceeded its global deadline/,
          );
        } else {
          await server.close();
        }
      }
      product.close();
      await removeFixtureState(fleet, directory);
    }
  },
);

test("slot construction failure closes the current ExecutionEnv exactly once", { timeout: 10_000 }, async () => {
  const { directory, fleet, product } = await fixture();
  const spec = fleet.agents[0]!;
  const faux = fauxProvider({
    provider: `faux-startup-cleanup-${crypto.randomUUID()}`,
    models: [{ id: TEST_MODEL_ID }],
  });
  const models = createModels();
  models.setProvider(faux.provider);
  const model = faux.getModel(TEST_MODEL_ID);
  assert.ok(model);
  let cleanupCalls = 0;
  class FailingEnv extends UnsafeLocalExecutionEnv {
    override async health(): Promise<never> {
      throw new Error("deterministic startup health failure");
    }

    override async cleanup(): Promise<void> {
      cleanupCalls += 1;
      await super.cleanup();
    }
  }
  try {
    await assert.rejects(
      createFleetServer({
        fleet,
        createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
        models,
        model,
        modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
        authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
        unsafeTestExecutionEnvFactory: (_route, cwd) =>
          new FailingEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
      }),
      /deterministic startup health failure/,
    );
    assert.equal(cleanupCalls, 1);
  } finally {
    product.close();
    await removeFixtureState(fleet, directory);
  }
});

test("shutdown starts ExecutionEnv cleanup concurrently with a provider that ignores abort", { timeout: 10_000 }, async () => {
  const { directory, fleet, product } = await fixture();
  const spec = fleet.agents[0]!;
  const faux = fauxProvider({
    provider: `faux-shutdown-cleanup-${crypto.randomUUID()}`,
    models: [{ id: TEST_MODEL_ID }],
  });
  const models = createModels();
  models.setProvider(faux.provider);
  const model = faux.getModel(TEST_MODEL_ID);
  assert.ok(model);
  let providerStarted!: () => void;
  const started = new Promise<void>((resolve) => {
    providerStarted = resolve;
  });
  let cleanupReleased!: () => void;
  const cleanupRelease = new Promise<void>((resolve) => {
    cleanupReleased = resolve;
  });
  faux.setResponses([
    async () => {
      providerStarted();
      // Deliberately ignore the provider AbortSignal. The env cleanup path is the only
      // release, so serial `await harness.abort(); env.cleanup()` would time out.
      await cleanupRelease;
      return fauxAssistantMessage("must remain aborted");
    },
  ]);
  let cleanupCalls = 0;
  let stateHealthStarted!: () => void;
  const stateHealth = new Promise<void>((resolve) => {
    stateHealthStarted = resolve;
  });
  let releaseStateHealth!: () => void;
  const stateHealthRelease = new Promise<void>((resolve) => {
    releaseStateHealth = resolve;
  });
  let healthCalls = 0;
  class CleanupReleasesEnv extends UnsafeLocalExecutionEnv {
    override async health() {
      healthCalls += 1;
      if (healthCalls > 1) {
        stateHealthStarted();
        await stateHealthRelease;
      }
      return await super.health();
    }

    override async cleanup(): Promise<void> {
      cleanupCalls += 1;
      cleanupReleased();
      await super.cleanup();
    }
  }
  const server = await createFleetServer({
    fleet,
    createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
    shellPort: 0,
    models,
    model,
    modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
    authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
    timing: {
      mutationLeaseTtlMs: 600,
      mutationRenewEveryMs: 100,
      routeRenewEveryMs: 10_000,
      shutdownTimeoutMs: 1_000,
    },
    unsafeTestExecutionEnvFactory: (_route, cwd) =>
      new CleanupReleasesEnv({ cwd }, fleet.agents[0]!.expectedSkillsMarker),
  });
  const writer = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { timeout: 5 });
  try {
    const pane = server.panes[0]!;
    const accepted = await requestJson({
      port: pane.port,
      path: "/prompt",
      method: "POST",
      controlToken: pane.controlToken,
      body: { text: "provider ignores abort" },
    });
    assert.equal(accepted.status, 202);
    await started;
    const stateResponse = requestJson({
      port: pane.port,
      path: "/state",
      controlToken: pane.controlToken,
    });
    await stateHealth;
    writer.exec("BEGIN IMMEDIATE");
    const firstClose = server.close("RUNTIME_SHUTDOWN");
    const secondClose = server.close("RUNTIME_SHUTDOWN");
    assert.strictEqual(secondClose, firstClose, "close is idempotent and shares one cleanup operation");
    releaseStateHealth();
    assert.equal(
      (await stateResponse).status,
      503,
      "an in-flight health probe cannot publish HTTP 200 HEALTHY after shutdown starts",
    );
    writer.exec("COMMIT");
    await firstClose;
    assert.equal(cleanupCalls, 1);

    const authority = openFleetAuthority(fleet);
    try {
      const audit = authority.listStagedTranscriptAudit({
        orgId: RIG_ORG_ID,
        agentId: spec.agentId,
        sessionId: spec.sessionId,
      });
      assert.ok(audit.length > 0);
      assert.ok(
        audit.every((entry) => entry.visibility === "ABORTED" && entry.abortReason === "RUNTIME_SHUTDOWN"),
      );
    } finally {
      authority.close();
    }
  } finally {
    try {
      writer.exec("ROLLBACK");
    } catch {
      // No writer transaction remains after the expected COMMIT.
    }
    writer.close();
    await server.close().catch(() => {});
    product.close();
    await removeFixtureState(fleet, directory);
  }
});

for (const admission of [
  { kind: "TURN" as const, path: "/prompt", body: { text: "authorization waits across shutdown" } },
  { kind: "ADMIN" as const, path: "/reload", body: undefined },
]) {
  test(`shutdown fences a pending trusted ${admission.kind} authorization before mutation admission`, async () => {
    const { directory, fleet, product, authorityBaseline } = await fixture();
    const spec = fleet.agents[0]!;
    const faux = fauxProvider({
      provider: `faux-shutdown-authorization-${admission.kind.toLowerCase()}-${crypto.randomUUID()}`,
      models: [{ id: TEST_MODEL_ID }],
    });
    const models = createModels();
    models.setProvider(faux.provider);
    const model = faux.getModel(TEST_MODEL_ID);
    assert.ok(model);
    faux.setResponses([async () => fauxAssistantMessage("shutdown must prevent this model admission")]);

    const turnAssertion = product.authorizeSessionMessage(spec.agentId, spec.sessionId);
    let authorizationStarted!: () => void;
    const started = new Promise<void>((resolve) => {
      authorizationStarted = resolve;
    });
    let releaseAuthorization: () => void = () => {};
    const authorizationGate = new Promise<void>((resolve) => {
      releaseAuthorization = resolve;
    });
    let authorizationCalls = 0;
    const awaitAuthorization = async (): Promise<void> => {
      authorizationCalls += 1;
      authorizationStarted();
      await authorizationGate;
    };

    let server: Awaited<ReturnType<typeof createFleetServer>> | undefined;
    try {
      server = await createFleetServer({
        fleet,
        createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
        shellPort: 0,
        models,
        model,
        modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
        authorizeTurn: admission.kind === "TURN"
          ? async () => {
              await awaitAuthorization();
              return turnAssertion;
            }
          : undefined,
        authorizeReload: admission.kind === "ADMIN"
          ? async () => {
              await awaitAuthorization();
              return {
                actorId: "trusted:operator/shutdown-race",
                traceId: `shutdown-race-${crypto.randomUUID()}`,
              };
            }
          : undefined,
        timing: { shutdownTimeoutMs: 1_000 },
        unsafeTestExecutionEnvFactory: (_route, cwd) =>
          new UnsafeLocalExecutionEnv({ cwd }, spec.expectedSkillsMarker),
      });
      const pane = server.panes[0]!;
      const pending = requestJson({
        port: pane.port,
        path: admission.path,
        method: "POST",
        controlToken: pane.controlToken,
        body: admission.body,
      });
      // Observe connection teardown immediately: closeAllConnections may reset this
      // socket before the route can return its 503, but it must never mask a mutation.
      const requestOutcome = pending.then(
        (value) => ({ ok: true as const, value }),
        (error: unknown) => ({ ok: false as const, error }),
      );
      await started;

      const closing = server.close("RUNTIME_SHUTDOWN");
      releaseAuthorization();
      await settleWithin(closing, 2_000, `${admission.kind} authorization stranded bounded shutdown`);
      const outcome = await requestOutcome;
      if (outcome.ok) {
        assert.equal(outcome.value.status, 503, "a post-shutdown authorization result cannot be admitted");
      } else {
        assert.match(String(outcome.error), /socket hang up|ECONNRESET/i);
      }

      const database = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
      try {
        assert.equal(
          (database.prepare("SELECT COUNT(*) AS count FROM mutations").get() as { count: number }).count,
          authorityBaseline.mutationCount,
          "shutdown authorization race creates no mutation outside the close() snapshot",
        );
        assert.equal(
          (database
            .prepare("SELECT COUNT(*) AS count FROM mutations WHERE purpose IN ('WEB_PROMPT', 'CONFIG_RELOAD')")
            .get() as { count: number }).count,
          0,
        );
      } finally {
        database.close();
      }
      assert.equal(authorizationCalls, 1);
      assert.equal(faux.state.callCount, 0);
    } finally {
      releaseAuthorization();
      await server?.close().catch(() => {});
      product.close();
      await removeFixtureState(fleet, directory);
    }
  });
}
