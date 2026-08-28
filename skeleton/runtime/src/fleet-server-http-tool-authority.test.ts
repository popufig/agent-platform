import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import test from "node:test";
import {
  createModels,
  fauxAssistantMessage,
  fauxProvider,
  fauxToolCall,
} from "@earendil-works/pi-ai";
import { AuthorityError, RigControlPlaneAuthority } from "./control-plane-authority.ts";
import {
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  loadFleet,
  loadSessionRoutes,
  openFleetAuthority,
  prepareRigFleetStateRemoval,
  RIG_ORG_ID,
  SKELETON,
  type Fleet,
  writeRigFleetProductBindings,
} from "./fleet.ts";
import { createFleetServer, type FleetServerHandle } from "./fleet-server.ts";
import { syntheticRouteSpecInfrastructureForTests } from "./authority-test-route-support.ts";
import { executionEnvForSessionRoute } from "./session-route-env.ts";
import {
  freeLoopbackPort,
  requestJson,
  runFleetCli,
  SseProbe,
  testDeploymentModelProfile,
  unsafeImmediateWorkspacePublisherFactoryForTests,
  type SseEvent,
} from "./fleet-server-http-test-support.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import { captureAgentAssets } from "./resolved-agent-assets.ts";

const TEST_MODEL_ID = "tool-gate-model";

const eventData = (event: SseEvent): Record<string, unknown> => {
  assert.equal(typeof event.data, "object");
  assert.notEqual(event.data, null);
  return event.data as Record<string, unknown>;
};

async function waitForFile(
  env: ReturnType<typeof executionEnvForSessionRoute>,
  path: string,
  expected: string,
  timeoutMs = 5_000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const result = await env.readTextFile(path);
    if (result.ok) {
      assert.equal(result.value, expected);
      return;
    }
    if (result.error.code !== "not_found") {
      throw new Error(`trusted RPC could not read ${path}: ${result.error.code}: ${result.error.message}`);
    }
    if (Date.now() >= deadline) throw new Error(`timed out waiting for trusted RPC canary ${path}`);
    await new Promise<void>((resolve) => setTimeout(resolve, 20));
  }
}

async function writeFleetSpec(
  directory: string,
): Promise<{ specPath: string; product: ExplicitRigProductBootstrap }> {
  const daemonPort = await freeLoopbackPort();
  let webPort = await freeLoopbackPort();
  while (webPort === daemonPort) webPort = await freeLoopbackPort();
  const suffix = crypto.randomBytes(3).toString("hex");
  const specPath = nodePath.join(directory, "fleet.json");
  const toolsDir = nodePath.join(SKELETON, "demo/kits/text/tools");
  const skillsDir = nodePath.join(SKELETON, "demo/kits/text/skills");
  const product = new ExplicitRigProductBootstrap(
    fleetAuthorityDatabasePath({ specPath }),
    { orgId: RIG_ORG_ID },
  );
  let productAgent = product.createAgent("Post-tool authority Agent");
  const captured = await captureAgentAssets(toolsDir, skillsDir, ["read", "write", "bash"]);
  const manifests = captured.toolManifests.map((source) =>
    product.publishToolManifestVersion(productAgent.agentId, source.manifest)
  );
  const skills = captured.skills.map((source) => product.publishSkillVersion(productAgent.agentId, source.files));
  productAgent = product.ensureAgent("Post-tool authority Agent", {
    prompt: "",
    tools: { builtins: ["read", "write", "bash"], manifests: manifests.map((asset) => asset.assetVersionId) },
    skills: skills.map((asset) => asset.assetVersionId),
    policy: {
      tenantNetworkEgress: "none",
      credentialProjection: "none",
      privilegedExternalEffects: "none",
      agentInvocation: "none",
    },
  });
  const productSession = product.createSession(productAgent.agentId, "Post-tool authority Session");
  const resolved = product.resolveCurrentConfigurationAssets(productAgent.agentId);
  fs.writeFileSync(
    specPath,
    `${JSON.stringify(
      {
        agents: [
          {
            id: `tool-${suffix}`,
            agentKey: "tool-agent",
            sessionKey: "tool-session",
            label: "post-tool authority gate",
            actorId: "rig:test/post-tool-authority",
            daemonPort,
            webPort,
            toolsDir,
            skillsDir,
          },
        ],
      },
      null,
      2,
    )}\n`,
    { mode: 0o600 },
  );
  await writeRigFleetProductBindings({ specPath }, [{
    slotId: `tool-${suffix}`,
    agentKey: "tool-agent",
    sessionKey: "tool-session",
    agentId: productAgent.agentId,
    sessionId: productSession.sessionId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  }]);
  return { specPath, product };
}

test(
  "in-flight tool replacement is refused until durable abort retires the old Harness",
  { timeout: 90_000 },
  async () => {
    const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-tool-o12-"));
    const { specPath, product } = await writeFleetSpec(directory);
    let fleet: Fleet | undefined;
    let server: FleetServerHandle | undefined;
    let sse: SseProbe | undefined;
    let peer: RigControlPlaneAuthority | undefined;
    let trustedEnv: ReturnType<typeof executionEnvForSessionRoute> | undefined;
    let trustedReleasePath: string | undefined;
    let fleetStarted = false;
    let bodyError: unknown;
    let releasePostTool: () => void = () => {};
    try {
      runFleetCli(specPath, "up");
      fleetStarted = true;
      fleet = await loadFleet(specPath);
      const [spec] = fleet.agents;
      assert.ok(spec);
      const trustedRoutes = await loadSessionRoutes(fleet);
      const trustedOldRoute = trustedRoutes.get(spec.id);
      assert.ok(trustedOldRoute);
      trustedEnv = executionEnvForSessionRoute(trustedOldRoute);
      const trustedHealth = await trustedEnv.health();
      assert.equal(trustedHealth.isolated, true);
      const sessionKey = {
        orgId: RIG_ORG_ID,
        agentId: spec.agentId,
        sessionId: spec.sessionId,
      } as const;

      const postToolGate = new Promise<void>((resolve) => {
        releasePostTool = resolve;
      });

      const oldFaux = fauxProvider({
        provider: `faux-old-tool-${crypto.randomUUID()}`,
        models: [{ id: TEST_MODEL_ID }],
      });
      const oldModels = createModels();
      oldModels.setProvider(oldFaux.provider);
      let oldProviderInvocations = 0;
      let oldToolCompletions = 0;
      server = await createFleetServer({
        fleet,
        createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
        models: oldModels,
        model: oldFaux.getModel(TEST_MODEL_ID)!,
        modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
        authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
        shellPort: 0,
        unsafeTestBarriers: {
          // This is deliberately post-tool/pre-append evidence. The real daemon RPC
          // has already returned; the barrier does not claim to block an in-flight RPC.
          afterToolExecution: async () => {
            oldToolCompletions += 1;
            await postToolGate;
          },
        },
        timing: {
          mutationLeaseTtlMs: 10_000,
          mutationRenewEveryMs: 2_000,
          routeRenewEveryMs: 10_000,
          shutdownTimeoutMs: 5_000,
        },
      });
      const [oldPane] = server.panes;
      assert.ok(oldPane);
      sse = await SseProbe.connect({ port: oldPane.port, controlToken: oldPane.controlToken });
      await sse.waitFor((event) => event.event === "slot_state" && eventData(event).state === "HEALTHY");

      const startedCanary = `started-${crypto.randomUUID()}`;
      const completedCanary = `completed-${crypto.randomUUID()}`;
      const oldToolOutput = `output-${crypto.randomUUID()}`;
      const startedPath = "/workspace/post-tool-started.txt";
      trustedReleasePath = "/workspace/post-tool-release.txt";
      const completedPath = "/workspace/post-tool-old.txt";
      const outputPath = "/workspace/post-tool-output.txt";
      oldFaux.setResponses([
        async () => {
          oldProviderInvocations += 1;
          return fauxAssistantMessage([
            fauxToolCall("bash", {
              command:
                `printf '%s' '${startedCanary}' > '${startedPath}'; ` +
                `while [ ! -f '${trustedReleasePath}' ]; do sleep 0.02; done; ` +
                `printf '%s' '${completedCanary}' > '${completedPath}'; ` +
                `printf '%s' '${oldToolOutput}' > '${outputPath}'; ` +
                `printf '%s' '${oldToolOutput}'`,
            }),
          ]);
        },
        async () => {
          oldProviderInvocations += 1;
          return fauxAssistantMessage("the aborted Harness must never request this response");
        },
      ]);
      const accepted = await requestJson({
        port: oldPane.port,
        path: "/prompt",
        method: "POST",
        controlToken: oldPane.controlToken,
        body: { text: "run the tool" },
      });
      assert.equal(accepted.status, 202);
      const oldTurn = accepted.body as { turnId?: unknown; generation?: unknown };
      assert.equal(typeof oldTurn.turnId, "string");
      assert.equal(typeof oldTurn.generation, "number");

      await sse.waitFor((event) => event.event === "tool_start" && eventData(event).turnId === oldTurn.turnId);
      await waitForFile(trustedEnv, startedPath, startedCanary);
      const completedBeforeAbort = await trustedEnv.fileInfo(completedPath);
      assert.equal(completedBeforeAbort.ok, false);
      if (!completedBeforeAbort.ok) assert.equal(completedBeforeAbort.error.code, "not_found");
      assert.equal(oldToolCompletions, 0, "afterToolExecution has not fired while the real bash RPC is in flight");

      peer = openFleetAuthority(fleet);
      const scopeId = fleetOwnerOf(fleet);
      const scope = peer.getScope(scopeId);
      const [oldRoute] = peer.loadActiveRoutes(scopeId);
      assert.ok(oldRoute);
      const activeRoutes = peer.loadActiveRoutes(scopeId);
      assert.throws(
        () => peer!.prepareRouteBatch({
          scopeId,
          expectedScopeEpoch: scope.epoch,
          preparationTtlMs: 10_000,
          routeTtlMs: 10_000,
          routes: [
            {
              orgId: oldRoute.orgId,
              agentId: oldRoute.agentId,
              sessionId: oldRoute.sessionId,
              rigSlotId: oldRoute.rigSlotId,
              expectedConfigVersion: fleet!.agents[0]!.configVersion,
              expectedConfigDigest: fleet!.agents[0]!.configDigest,
              ...syntheticRouteSpecInfrastructureForTests(
                `fleet-server-http-tool-authority-${scope.epoch}`,
                fleet!.agents[0]!.daemonPort,
              ),
            },
          ],
        }),
        (error: unknown) => error instanceof AuthorityError && error.code === "SESSION_BUSY",
        "a replacement cannot compete with a RUNNING tool Turn",
      );
      assert.deepEqual(peer.getScope(scopeId), scope, "refused replacement leaves the active scope unchanged");
      assert.deepEqual(peer.loadActiveRoutes(scopeId), activeRoutes, "refused replacement leaves the route unchanged");

      const abortBoundary = sse.events.length;
      const abort = await requestJson({
        port: oldPane.port,
        path: "/abort",
        method: "POST",
        controlToken: oldPane.controlToken,
      });
      assert.equal(abort.status, 200);
      assert.deepEqual(abort.body, {
        ok: true,
        state: "ABORTED",
        turnId: oldTurn.turnId,
        replacementRequired: true,
      });
      assert.deepEqual(peer.loadActiveRoutes(scopeId), [], "durable abort retires the tool-tainted route");
      assert.deepEqual(
        peer.getScope(scopeId),
        { scopeId, epoch: scope.epoch + 1, state: "IDLE", currentBatchId: null },
        "only durable abort makes the scope eligible for a fresh route",
      );

      const aborted = await sse.waitFor(
        (event) => event.event === "turn_aborted" && eventData(event).turnId === oldTurn.turnId,
      );
      assert.equal(eventData(aborted).reason, "OPERATOR_ABORT");
      await sse.waitFor((event) => event.event === "slot_state" && eventData(event).state === "POISONED");

      // Cancellation and transport teardown are asynchronous. This independent trusted
      // channel releases the already-running shell if the daemon kept it alive; neither
      // its eventual output nor RPC completion can regain publication authority.
      const released = await trustedEnv.writeFile(trustedReleasePath, "release");
      assert.equal(released.ok, true, "the independent trusted channel can release the old shell for cleanup");
      releasePostTool();
      await new Promise<void>((resolve) => setTimeout(resolve, 100));

      assert.deepEqual(peer.readCommittedTranscript(sessionKey), [], "operator-aborted tool output publishes no Transcript rows");
      const oldAudit = peer.listStagedTranscriptAudit(sessionKey).filter((entry) => entry.turnId === oldTurn.turnId);
      assert.ok(oldAudit.length >= 1, "the operator-aborted Turn remains auditable");
      assert.ok(
        oldAudit.every(
          (entry) => entry.visibility === "ABORTED" && entry.abortReason === "OPERATOR_ABORT",
        ),
        "every old Turn staging row is aborted with the operator reason",
      );
      assert.equal(oldProviderInvocations, 1, "the aborted Harness never requests its post-tool model round");
      assert.ok(oldToolCompletions <= 1, "cancellation permits at most the one already-running tool RPC to return");
      const oldTerminal = sse.events.slice(abortBoundary);
      assert.equal(
        oldTerminal.some(
          (event) => event.event === "turn_committed" && eventData(event).turnId === oldTurn.turnId,
        ),
        false,
      );
      assert.equal(
        oldTerminal.some((event) => event.event === "idle" && eventData(event).turnId === oldTurn.turnId),
        false,
      );
      assert.equal(
        oldTerminal.some(
          (event) => event.event === "slot_state" && eventData(event).state === "HEALTHY",
        ),
        false,
      );

      // The old Web process remains bound to the aborted Env/tools/Harness and cannot be
      // rebound. Both mutation paths must reject before any provider or tool activity.
      const rejectionBoundary = sse.events.length;
      const rejectedPrompt = await requestJson({
        port: oldPane.port,
        path: "/prompt",
        method: "POST",
        controlToken: oldPane.controlToken,
        body: { text: "try to reuse the old Harness" },
      });
      const rejectedReload = await requestJson({
        port: oldPane.port,
        path: "/reload",
        method: "POST",
        controlToken: oldPane.controlToken,
      });
      assert.equal(rejectedPrompt.status, 409);
      assert.equal(rejectedReload.status, 409);
      await new Promise<void>((resolve) => setTimeout(resolve, 50));
      assert.equal(oldProviderInvocations, 1);
      assert.ok(oldToolCompletions <= 1);
      assert.equal(
        sse.events.slice(rejectionBoundary).some((event) => event.event === "user" || event.event === "tool_start"),
        false,
        "rejected reuse reaches neither a new Turn frame nor tool dispatch",
      );

      // Retire the complete old Runtime object before rebuilding on the same pane port.
      // The explicit abort above put the scope in IDLE; only now may Fleet up create and
      // activate a fresh candidate, remove old compute, and bind a new capability.
      sse.close();
      sse = undefined;
      await trustedEnv.cleanup();
      trustedEnv = undefined;
      await server.close();
      server = undefined;
      peer.close();
      peer = undefined;
      runFleetCli(specPath, "up");

      peer = openFleetAuthority(fleet);
      const [freshRoute] = peer.loadActiveRoutes(scopeId);
      assert.ok(freshRoute);
      assert.ok(freshRoute.generation > oldRoute.generation);
      assert.notEqual(freshRoute.sandboxInstanceId, oldRoute.sandboxInstanceId);

      const freshFaux = fauxProvider({
        provider: `faux-fresh-tool-${crypto.randomUUID()}`,
        models: [{ id: TEST_MODEL_ID }],
      });
      const freshModels = createModels();
      freshModels.setProvider(freshFaux.provider);
      let freshProviderInvocations = 0;
      const freshCanary = `fresh-tool-${crypto.randomUUID()}`;
      freshFaux.setResponses([
        async () => {
          freshProviderInvocations += 1;
          return fauxAssistantMessage([
            fauxToolCall("bash", {
              command: `printf '%s' '${freshCanary}' > /workspace/post-tool-fresh.txt`,
            }),
          ]);
        },
        async () => {
          freshProviderInvocations += 1;
          return fauxAssistantMessage("fresh Harness committed after a real tool call");
        },
      ]);
      server = await createFleetServer({
        fleet,
        createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
        models: freshModels,
        model: freshFaux.getModel(TEST_MODEL_ID)!,
        modelProfile: testDeploymentModelProfile(TEST_MODEL_ID),
        authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
        shellPort: 0,
      });
      const [freshPane] = server.panes;
      assert.ok(freshPane);
      sse = await SseProbe.connect({ port: freshPane.port, controlToken: freshPane.controlToken });
      await sse.waitFor((event) => event.event === "slot_state" && eventData(event).state === "HEALTHY");
      const freshAccepted = await requestJson({
        port: freshPane.port,
        path: "/prompt",
        method: "POST",
        controlToken: freshPane.controlToken,
        body: { text: "run the fresh tool" },
      });
      assert.equal(freshAccepted.status, 202);
      const freshTurn = freshAccepted.body as { turnId?: unknown; generation?: unknown };
      assert.equal(typeof freshTurn.turnId, "string");
      assert.equal(freshTurn.generation, freshRoute.generation);
      const freshToolEnd = await sse.waitFor(
        (event) => event.event === "tool_end" && eventData(event).turnId === freshTurn.turnId,
      );
      assert.equal(eventData(freshToolEnd).isError, false);
      await sse.waitFor(
        (event) => event.event === "turn_committed" && eventData(event).turnId === freshTurn.turnId,
      );
      await sse.waitFor((event) => event.event === "idle" && eventData(event).turnId === freshTurn.turnId);
      const freshFile = await requestJson({
        port: freshPane.port,
        path: "/file?path=%2Fworkspace%2Fpost-tool-fresh.txt",
        controlToken: freshPane.controlToken,
      });
      assert.equal(freshFile.status, 200);
      assert.equal((freshFile.body as { text?: unknown }).text, freshCanary);
      const oldFileOnFreshDaemon = await requestJson({
        port: freshPane.port,
        path: "/file?path=%2Fworkspace%2Fpost-tool-old.txt",
        controlToken: freshPane.controlToken,
      });
      assert.match(
        JSON.stringify(oldFileOnFreshDaemon.body),
        /not_found|no such file/i,
        "the fresh Env reaches the rebuilt daemon, not the old container workspace",
      );
      assert.equal(freshProviderInvocations, 2, "the fresh Harness completes tool and final model rounds");

      const committed = peer.readCommittedTranscript(sessionKey);
      assert.ok(committed.length >= 4, "fresh user/tool/result/final entries publish together");
      assert.ok(committed.every((entry) => entry.turnId === freshTurn.turnId));
      assert.ok(committed.every((entry) => entry.generation === freshRoute.generation));
      assert.ok(
        peer
          .listStagedTranscriptAudit(sessionKey)
          .filter((entry) => entry.turnId === oldTurn.turnId)
          .every((entry) => entry.visibility === "ABORTED"),
        "fresh publication does not adopt old-generation staging",
      );
    } catch (error) {
      bodyError = error;
    } finally {
      const cleanupErrors: unknown[] = [];
      releasePostTool();
      sse?.close();
      if (trustedEnv && trustedReleasePath) {
        try {
          await trustedEnv.writeFile(trustedReleasePath, "cleanup-release");
        } catch (error) {
          cleanupErrors.push(error);
        }
      }
      try {
        await trustedEnv?.cleanup();
      } catch (error) {
        cleanupErrors.push(error);
      }
      try {
        peer?.close();
      } catch (error) {
        cleanupErrors.push(error);
      }
      try {
        await server?.close();
      } catch (error) {
        cleanupErrors.push(error);
      }
      if (fleetStarted) {
        try {
          runFleetCli(specPath, "down");
        } catch (error) {
          cleanupErrors.push(error);
        }
      }
      try {
        product.close();
      } catch (error) {
        cleanupErrors.push(error);
      }
      if (fleet) {
        try {
          await prepareRigFleetStateRemoval(fleet);
          fs.rmSync(nodePath.dirname(fleetAuthorityDatabasePath(fleet)), { recursive: true, force: true });
        } catch (error) {
          cleanupErrors.push(error);
        }
      }
      try {
        fs.rmSync(directory, { recursive: true, force: true });
      } catch (error) {
        cleanupErrors.push(error);
      }
      if (bodyError !== undefined && cleanupErrors.length > 0) {
        throw new AggregateError([bodyError, ...cleanupErrors], "post-tool authority gate and cleanup both failed");
      }
      if (bodyError !== undefined) throw bodyError;
      if (cleanupErrors.length > 0) throw new AggregateError(cleanupErrors, "post-tool authority cleanup failed");
    }
  },
);
