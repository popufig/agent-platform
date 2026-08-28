import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { createModels, fauxAssistantMessage, fauxProvider } from "@earendil-works/pi-ai";
import { AuthorityError, RigControlPlaneAuthority } from "./control-plane-authority.ts";
import {
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  loadFleet,
  openFleetAuthority,
  prepareRigFleetStateRemoval,
  RIG_ORG_ID,
  SKELETON,
  writeRigFleetProductBindings,
  type Fleet,
} from "./fleet.ts";
import { createFleetServer, type FleetServerHandle } from "./fleet-server.ts";
import { syntheticRouteSpecInfrastructureForTests } from "./authority-test-route-support.ts";
import {
  beginChunkedJsonRequest,
  freeLoopbackPort,
  requestJson,
  runFleetCli,
  SseProbe,
  testDeploymentModelProfile,
  unsafeImmediateWorkspacePublisherFactoryForTests,
  type ChunkedJsonRequest,
  type SseEvent,
} from "./fleet-server-http-test-support.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";

const eventData = (event: SseEvent): Record<string, unknown> => {
  assert.equal(typeof event.data, "object");
  assert.notEqual(event.data, null);
  return event.data as Record<string, unknown>;
};

async function temporaryFleetSpec(
  directory: string,
): Promise<{ specPath: string; product: ExplicitRigProductBootstrap }> {
  const daemonPort = await freeLoopbackPort();
  let webPort = await freeLoopbackPort();
  while (webPort === daemonPort) webPort = await freeLoopbackPort();
  const slotId = `h${process.pid.toString(36)}${crypto.randomBytes(2).toString("hex")}`.slice(0, 16);
  const specPath = nodePath.join(directory, "fleet.json");
  const product = new ExplicitRigProductBootstrap(
    fleetAuthorityDatabasePath({ specPath }),
    { orgId: RIG_ORG_ID },
  );
  const productAgent = product.createAgent("HTTP authority Agent");
  const productSession = product.createSession(productAgent.agentId, "HTTP authority Session");
  const resolved = product.resolveCurrentConfigurationAssets(productAgent.agentId);
  fs.writeFileSync(
    specPath,
    `${JSON.stringify(
      {
        agents: [
          {
            id: slotId,
            agentKey: "http-agent",
            sessionKey: "http-session",
            label: "HTTP authority gate",
            actorId: "rig:test/http-authority",
            daemonPort,
            webPort,
            toolsDir: nodePath.join(SKELETON, "demo/kits/text/tools"),
            skillsDir: nodePath.join(SKELETON, "demo/kits/text/skills"),
          },
        ],
      },
      null,
      2,
    )}\n`,
    { mode: 0o600 },
  );
  await writeRigFleetProductBindings({ specPath }, [{
    slotId,
    agentKey: "http-agent",
    sessionKey: "http-session",
    agentId: productAgent.agentId,
    sessionId: productSession.sessionId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  }]);
  return { specPath, product };
}

test(
  "real HTTP/SSE mid-model replacement is refused until durable abort poisons the old Slot",
  { timeout: 90_000 },
  async () => {
    const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-http-o12-"));
    const { specPath, product } = await temporaryFleetSpec(directory);
    let fleet: Fleet | undefined;
    let server: FleetServerHandle | undefined;
    let sse: SseProbe | undefined;
    let reconnect: SseProbe | undefined;
    let slowRequest: ChunkedJsonRequest | undefined;
    let peer: RigControlPlaneAuthority | undefined;
    let auditDatabase: DatabaseSync | undefined;
    let fleetStarted = false;
    let bodyError: unknown;
    let slowBodyArmed = false;
    let releaseProvider: () => void = () => {};
    let slowChunkObserved!: () => void;
    const slowChunk = new Promise<void>((resolve) => {
      slowChunkObserved = resolve;
    });
    try {
      // This boots the real isolated daemon and activates its real SQLite route. If
      // Docker or agentenvd:dev is unavailable, the gate fails instead of silently
      // substituting an in-memory ExecutionEnv.
      runFleetCli(specPath, "up");
      fleetStarted = true;
      fleet = await loadFleet(specPath);
      const [spec] = fleet.agents;
      assert.ok(spec);

      const faux = fauxProvider({ provider: `faux-http-${crypto.randomUUID()}` });
      const models = createModels();
      models.setProvider(faux.provider);
      const model = faux.getModel();
      server = await createFleetServer({
        fleet,
        createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
        models,
        model,
        modelProfile: testDeploymentModelProfile(model.id),
        authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
        shellPort: 0,
        // A deliberately tiny replay cache makes truncation deterministic. It is still
        // only the UI replay cache; the committed Transcript assertions below query the
        // real SQLite authority independently.
        historyBytes: 512,
        unsafeTestBarriers: {
          afterRequestBodyChunk: () => {
            if (slowBodyArmed) slowChunkObserved();
          },
        },
        timing: {
          mutationLeaseTtlMs: 10_000,
          mutationRenewEveryMs: 2_000,
          routeRenewEveryMs: 10_000,
          shutdownTimeoutMs: 5_000,
        },
      });
      const [pane] = server.panes;
      assert.ok(pane);
      sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
      await sse.waitFor((event) => event.event === "slot_state" && eventData(event).state === "HEALTHY");

      // Positive control: prove this exact node:http -> AgentHarness -> faux-provider ->
      // SQLite path can commit and that the SSE observer detects its success events.
      let providerInvocations = 0;
      faux.setResponses([
        async () => {
          providerInvocations += 1;
          return fauxAssistantMessage("baseline commits");
        },
      ]);
      const baseline = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "baseline" },
      });
      assert.equal(baseline.status, 202);
      const baselineBody = baseline.body as { turnId?: unknown; generation?: unknown };
      assert.equal(typeof baselineBody.turnId, "string");
      await sse.waitFor(
        (event) => event.event === "turn_committed" && eventData(event).turnId === baselineBody.turnId,
      );
      await sse.waitFor((event) => event.event === "idle" && eventData(event).turnId === baselineBody.turnId);

      const sessionKey = {
        orgId: RIG_ORG_ID,
        agentId: spec.agentId,
        sessionId: spec.sessionId,
      } as const;
      peer = openFleetAuthority(fleet);
      const committedBefore = peer.readCommittedTranscript(sessionKey);
      assert.equal(committedBefore.length, 2, "positive control commits one user and one assistant entry");

      // Start a second real HTTP request but withhold the end of its JSON body. The
      // barrier proves the server, not merely the client socket, consumed this chunk
      // while the old generation was still current.
      slowBodyArmed = true;
      slowRequest = beginChunkedJsonRequest({
        port: pane.port,
        path: "/prompt",
        controlToken: pane.controlToken,
      });
      // Observe rejection immediately. A later assertion may enter cleanup before this
      // deliberately held-open request is completed, and destroying it must not mask the
      // real assertion with an unhandled ECONNRESET.
      const slowOutcome = slowRequest.response.then(
        (value) => ({ ok: true as const, value }),
        (error: unknown) => ({ ok: false as const, error }),
      );
      slowRequest.write('{"text":"slow');
      await slowChunk;
      slowBodyArmed = false;

      let providerStarted!: () => void;
      const started = new Promise<void>((resolve) => {
        providerStarted = resolve;
      });
      const providerGate = new Promise<void>((resolve) => {
        releaseProvider = resolve;
      });
      let providerReturned!: () => void;
      const returned = new Promise<void>((resolve) => {
        providerReturned = resolve;
      });
      faux.setResponses([
        async () => {
          providerInvocations += 1;
          providerStarted();
          await providerGate;
          providerReturned();
          return fauxAssistantMessage("aborted response must not commit");
        },
        async () => {
          providerInvocations += 1;
          return fauxAssistantMessage("the slow body must never invoke this response");
        },
      ]);

      const blocked = await requestJson({
        port: pane.port,
        path: "/prompt",
        method: "POST",
        controlToken: pane.controlToken,
        body: { text: "block in the model" },
      });
      assert.equal(blocked.status, 202);
      const blockedBody = blocked.body as { turnId?: unknown; generation?: unknown };
      assert.equal(typeof blockedBody.turnId, "string");
      assert.equal(typeof blockedBody.generation, "number");
      await started;
      auditDatabase = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
      const webTurnCount = (): number => {
        const row = auditDatabase!
          .prepare("SELECT COUNT(*) AS count FROM mutations WHERE kind = 'TURN' AND purpose = 'WEB_PROMPT'")
          .get() as { count: number };
        return row.count;
      };
      const mutationCountAfterAcceptedTurns = webTurnCount();
      assert.equal(mutationCountAfterAcceptedTurns, 2, "only the baseline and blocked Turn have durable identities");
      const provisional = await sse.waitFor(
        (event) => event.event === "user" && eventData(event).turnId === blockedBody.turnId,
      );
      assert.deepEqual(
        {
          generation: eventData(provisional).generation,
          status: eventData(provisional).status,
        },
        { generation: blockedBody.generation, status: "PROVISIONAL" },
        "provisional SSE frames identify the exact Turn and generation",
      );

      const scopeId = fleetOwnerOf(fleet);
      const scope = peer.getScope(scopeId);
      const currentRoutes = peer.loadActiveRoutes(scopeId);
      assert.equal(currentRoutes.length, 1);
      const current = currentRoutes[0]!;
      assert.throws(
        () => peer!.prepareRouteBatch({
          scopeId,
          expectedScopeEpoch: scope.epoch,
          preparationTtlMs: 10_000,
          routeTtlMs: 10_000,
          routes: [
            {
              orgId: current.orgId,
              agentId: current.agentId,
              sessionId: current.sessionId,
              rigSlotId: current.rigSlotId,
              expectedConfigVersion: fleet!.agents[0]!.configVersion,
              expectedConfigDigest: fleet!.agents[0]!.configDigest,
              ...syntheticRouteSpecInfrastructureForTests(
                `fleet-server-http-authority-${scope.epoch}`,
                fleet!.agents[0]!.daemonPort,
              ),
            },
          ],
        }),
        (error: unknown) => error instanceof AuthorityError && error.code === "SESSION_BUSY",
        "a replacement cannot become a competing truth while the old Turn is RUNNING",
      );
      assert.deepEqual(peer.getScope(scopeId), scope, "refused replacement leaves the scope byte-for-byte unchanged");
      assert.deepEqual(
        peer.loadActiveRoutes(scopeId),
        currentRoutes,
        "refused replacement leaves the exact active route unchanged",
      );

      const abortBoundary = sse.events.length;
      const abort = await requestJson({
        port: pane.port,
        path: "/abort",
        method: "POST",
        controlToken: pane.controlToken,
      }).catch((error: unknown) => {
        throw new Error("operator abort HTTP request failed", { cause: error });
      });
      assert.equal(abort.status, 200);
      assert.deepEqual(abort.body, {
        ok: true,
        state: "ABORTED",
        turnId: blockedBody.turnId,
        replacementRequired: true,
      });
      assert.deepEqual(peer.loadActiveRoutes(scopeId), [], "durable abort retires the tainted route");
      assert.deepEqual(
        peer.getScope(scopeId),
        { scopeId, epoch: scope.epoch + 1, state: "IDLE", currentBatchId: null },
        "only durable abort returns the old scope to IDLE for a later replacement",
      );

      // /agents must reconcile from one authority snapshot before it serializes this
      // very response. Local slot.busy/poison state alone cannot satisfy this check.
      const agents = await requestJson({
        port: server.shellPort,
        path: "/agents",
        controlToken: server.shellControlToken,
      }).catch((error: unknown) => {
        throw new Error("post-abort /agents HTTP request failed", { cause: error });
      });
      assert.equal(agents.status, 200);
      assert.ok(Array.isArray(agents.body));
      const [reported] = agents.body as Array<Record<string, unknown>>;
      assert.ok(reported);
      assert.deepEqual(
        {
          authorityState: reported.authorityState,
          poisoned: reported.poisoned,
          busy: reported.busy,
        },
        { authorityState: "POISONED", poisoned: true, busy: false },
        "the same /agents response reports the explicitly aborted Slot as POISONED",
      );

      // Complete the request that began before abort. The server must reject it
      // after body parsing and before beginMutation/model/tool dispatch. This is a real
      // node:http slow-body gate; afterRequestBodyChunk only provides a deterministic
      // observation point and does not replace the HTTP or authority path.
      slowRequest.end(' body"}');
      const slowResult = await slowOutcome;
      if (!slowResult.ok) throw new Error("pre-abort slow-body HTTP request failed", { cause: slowResult.error });
      const slowResponse = slowResult.value;
      assert.equal(slowResponse.status, 409);
      assert.match(JSON.stringify(slowResponse.body), /aborted Turn tainted|retired|poison/i);
      assert.equal(webTurnCount(), mutationCountAfterAcceptedTurns, "slow body creates no durable Turn identity");
      assert.equal(providerInvocations, 2, "slow body never reaches the model provider");

      const aborted = await sse.waitFor(
        (event) => event.event === "turn_aborted" && eventData(event).turnId === blockedBody.turnId,
      );
      assert.equal(eventData(aborted).reason, "OPERATOR_ABORT");
      await sse.waitFor(
        (event) => event.event === "slot_state" && eventData(event).state === "POISONED",
      );

      const abortedIndex = sse.events.indexOf(aborted);
      releaseProvider();
      await returned;
      await new Promise<void>((resolve) => setTimeout(resolve, 100));

      // turn_aborted is terminal. Harness cancellation/unwind must not append a second
      // contradictory ending after it.
      const afterAbort = sse.events.slice(abortedIndex + 1);
      for (const forbidden of ["failed", "message_end", "turn_committed", "idle"] as const) {
        assert.equal(
          afterAbort.some((event) => event.event === forbidden && eventData(event).turnId === blockedBody.turnId),
          false,
          `SSE emits no ${forbidden} for the Turn after turn_aborted`,
        );
      }
      assert.equal(
        afterAbort.some(
          (event) =>
            event.event === "run" &&
            eventData(event).turnId === blockedBody.turnId &&
            eventData(event).state === "end",
        ),
        false,
        "SSE emits no run:end for the Turn after turn_aborted",
      );

      assert.equal(
        peer.readCommittedTranscript(sessionKey).length,
        committedBefore.length,
        "the aborted model response advances no committed Transcript state",
      );
      const abortedAudit = peer
        .listStagedTranscriptAudit(sessionKey)
        .filter((entry) => entry.turnId === blockedBody.turnId);
      assert.ok(abortedAudit.length >= 1, "the accepted aborted Turn remains auditable");
      assert.ok(
        abortedAudit.every(
          (entry) => entry.visibility === "ABORTED" && entry.abortReason === "OPERATOR_ABORT",
        ),
        "every row staged by the aborted Turn is auditable with the operator reason",
      );

      const afterAbortRequest = sse.events.slice(abortBoundary);
      assert.ok(
        afterAbortRequest.some(
          (event) => event.event === "turn_aborted" && eventData(event).turnId === blockedBody.turnId,
        ),
        "SSE explicitly terminates the operator-aborted Turn",
      );
      assert.equal(
        afterAbortRequest.some(
          (event) => event.event === "turn_committed" && eventData(event).turnId === blockedBody.turnId,
        ),
        false,
        "SSE never claims the aborted Turn committed",
      );
      assert.equal(
        afterAbortRequest.some(
          (event) => event.event === "idle" && eventData(event).turnId === blockedBody.turnId,
        ),
        false,
        "SSE never returns the aborted Turn to idle",
      );
      assert.equal(
        afterAbortRequest.some(
          (event) => event.event === "slot_state" && eventData(event).state === "HEALTHY",
        ),
        false,
        "SSE never resurrects the aborted Slot as healthy",
      );

      // Reconnect after enough frames have exceeded the tiny replay cap. The server
      // must disclose truncation and then end the replay with a current authoritative
      // POISONED snapshot; replayed historical UI frames are never the authority.
      reconnect = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
      await reconnect.waitFor((event) => event.event === "history_truncated");
      await reconnect.waitFor(
        (event) => event.event === "slot_state" && eventData(event).state === "POISONED",
      );
      await new Promise<void>((resolve) => setTimeout(resolve, 20));
      const truncatedAt = reconnect.events.findIndex((event) => event.event === "history_truncated");
      const replayStates = reconnect.events
        .map((event, index) => ({ event, index }))
        .filter(({ event }) => event.event === "slot_state");
      assert.equal(truncatedAt, 0, "the reconnect discloses truncation before replaying retained frames");
      assert.ok(replayStates.length >= 1);
      assert.equal(eventData(replayStates.at(-1)!.event).state, "POISONED");
      assert.ok(
        replayStates.at(-1)!.index > truncatedAt,
        "the current POISONED authority snapshot follows the truncation marker and replay",
      );
      const lastReconnectEvent = reconnect.events.at(-1)!;
      assert.equal(lastReconnectEvent.event, "slot_state");
      assert.equal(
        eventData(lastReconnectEvent).state,
        "POISONED",
        "the reconnect's final frame is the authoritative current Slot state",
      );
    } catch (error) {
      bodyError = error;
    } finally {
      const cleanupErrors: unknown[] = [];
      releaseProvider();
      slowRequest?.destroy();
      reconnect?.close();
      sse?.close();
      try {
        auditDatabase?.close();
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
        throw new AggregateError([bodyError, ...cleanupErrors], "HTTP authority gate and cleanup both failed");
      }
      if (bodyError !== undefined) throw bodyError;
      if (cleanupErrors.length > 0) throw new AggregateError(cleanupErrors, "HTTP authority gate cleanup failed");
    }
  },
);
