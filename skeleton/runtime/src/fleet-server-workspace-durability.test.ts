import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { createModels, fauxAssistantMessage, fauxProvider } from "@earendil-works/pi-ai";
import { NodeExecutionEnv } from "@earendil-works/pi-agent-core/node";
import type {
  PreparedRouteStartupAttestationSnapshot,
  RigRouteLifecycleSnapshot,
} from "./control-plane-authority.ts";
import {
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  loadFleet,
  loadSessionRoutes,
  openFleetAuthority,
  prepareRigFleetStateRemoval,
  RIG_ORG_ID,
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
} from "./fleet-server-http-test-support.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import { LocalWorkspaceBundleStore } from "./workspace-bundle-store.ts";
import type { WorkspaceBundleLimits } from "./workspace-bundle.ts";
import { LocalWorkspaceDurabilityService } from "./workspace-durability-service.ts";
import {
  assertCurrentWebDockerRouteBinding,
  type WebDockerRouteAuthority,
} from "./web-docker-route-binding.ts";

const MODEL_ID = "workspace-durability-model";
const LIMITS: WorkspaceBundleLimits = Object.freeze({
  maxFiles: 64,
  maxDirectories: 32,
  maxTotalFileBytes: 2 << 20,
  maxFileBytes: 1 << 20,
  maxBundleBytes: 4 << 20,
  maxPathBytes: 512,
  maxPathComponents: 32,
});
const BASE_IMAGE_DIGEST = crypto.createHash("sha256").update("workspace-test-image").digest("hex");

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

class NeverHealthyExecutionEnv extends UnsafeLocalExecutionEnv {
  cleanupCalls = 0;

  override async health(): Promise<never> {
    return await new Promise<never>(() => {});
  }

  override async cleanup(): Promise<void> {
    this.cleanupCalls += 1;
    await super.cleanup();
  }
}

class OrderedAdmissionExecutionEnv extends UnsafeLocalExecutionEnv {
  constructor(
    options: ConstructorParameters<typeof NodeExecutionEnv>[0],
    skillMarker: string,
    readonly events: string[],
  ) {
    super(options, skillMarker);
  }

  override async health() {
    this.events.push("health");
    return await super.health();
  }

  override async readTextFile(path: string, abortSignal?: AbortSignal) {
    this.events.push(`read:${path}`);
    return await super.readTextFile(path, abortSignal);
  }

  override async fileInfo(path: string, abortSignal?: AbortSignal) {
    this.events.push(`info:${path}`);
    return await super.fileInfo(path, abortSignal);
  }
}

async function fixture(): Promise<{
  readonly directory: string;
  readonly fleet: Fleet;
  readonly product: ExplicitRigProductBootstrap;
  readonly workspaceRoot: string;
}> {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-fleet-workspace-"));
  const toolsDir = nodePath.join(directory, "tools");
  const skillsDir = nodePath.join(directory, "skills");
  const workspaceRoot = nodePath.join(directory, "workspace");
  fs.mkdirSync(toolsDir);
  fs.mkdirSync(skillsDir);
  fs.mkdirSync(workspaceRoot);
  fs.writeFileSync(nodePath.join(workspaceRoot, "turn-output.txt"), "durable bytes\n");
  const daemonPort = await freeLoopbackPort();
  let webPort = await freeLoopbackPort();
  while (webPort === daemonPort) webPort = await freeLoopbackPort();
  const specPath = nodePath.join(directory, "fleet.json");
  const product = new ExplicitRigProductBootstrap(fleetAuthorityDatabasePath({ specPath }), { orgId: RIG_ORG_ID });
  const agent = product.createAgent("Workspace durability gate Agent");
  const session = product.createSession(agent.agentId, "Workspace durability gate Session");
  const resolved = product.resolveCurrentConfigurationAssets(agent.agentId);
  fs.writeFileSync(specPath, `${JSON.stringify({
    agents: [{
      id: "workspace-slot",
      agentKey: "workspace-agent",
      sessionKey: "ws-session",
      label: "workspace durability gate",
      actorId: "rig:test/workspace",
      daemonPort,
      webPort,
      toolsDir,
      skillsDir,
    }],
  })}\n`, { mode: 0o600 });
  await writeRigFleetProductBindings({ specPath }, [{
    slotId: "workspace-slot",
    agentKey: "workspace-agent",
    sessionKey: "ws-session",
    agentId: agent.agentId,
    sessionId: session.sessionId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  }]);
  const fleet = await loadFleet(specPath);
  const authority = openFleetAuthority(fleet);
  try {
    const batch = authority.prepareRouteBatch({
      scopeId: fleetOwnerOf(fleet),
      expectedScopeEpoch: 0,
      preparationTtlMs: 10_000,
      routeTtlMs: 30_000,
      routes: [{
        orgId: RIG_ORG_ID,
        agentId: fleet.agents[0]!.agentId,
        sessionId: fleet.agents[0]!.sessionId,
        rigSlotId: fleet.agents[0]!.id,
        expectedConfigVersion: fleet.agents[0]!.configVersion,
        expectedConfigDigest: fleet.agents[0]!.configDigest,
        ...syntheticRouteSpecInfrastructureForTests("workspace-durability", daemonPort),
      }],
    });
    unsafeActivatePreparedRouteBatchForTests(authority, batch);
  } finally {
    authority.close();
  }
  return { directory, fleet, product, workspaceRoot };
}

async function cleanup(fleet: Fleet, directory: string): Promise<void> {
  await prepareRigFleetStateRemoval(fleet);
  fs.rmSync(nodePath.dirname(fleetAuthorityDatabasePath(fleet)), { recursive: true, force: true });
  fs.rmSync(directory, { recursive: true, force: true });
}

test("Web bounds authenticated Health before physical admission or any other sandbox RPC", async () => {
  const state = await fixture();
  const spec = state.fleet.agents[0]!;
  const faux = fauxProvider({ provider: `faux-health-timeout-${crypto.randomUUID()}` });
  const models = createModels();
  models.setProvider(faux.provider);
  const model = faux.getModel();
  const env = new NeverHealthyExecutionEnv({ cwd: "/workspace" }, spec.expectedSkillsMarker);
  let physicalAdmissionCalls = 0;
  const startedAt = Date.now();
  try {
    await assert.rejects(
      createFleetServer({
        fleet: state.fleet,
        shellPort: 0,
        models,
        model,
        modelProfile: testDeploymentModelProfile(model.id),
        unsafeTestExecutionEnvFactory: () => env,
        timing: { routeAdmissionHealthTimeoutMs: 25 },
        createWorkspacePublisher: () => {
          physicalAdmissionCalls += 1;
          throw new Error("physical admission must not run after a Health timeout");
        },
      }),
      /route-authenticated Health timed out after 25 ms/,
    );
    assert.equal(physicalAdmissionCalls, 0);
    assert.equal(env.cleanupCalls, 1, "a timed-out route channel is closed before startup returns");
    assert.ok(Date.now() - startedAt < 1_000, "Web Health refusal is bounded rather than awaiting the daemon forever");
  } finally {
    state.product.close();
    await cleanup(state.fleet, state.directory);
  }
});

test("Web orders current-route Health before physical admission and every other sandbox RPC", async () => {
  const state = await fixture();
  const spec = state.fleet.agents[0]!;
  const faux = fauxProvider({ provider: `faux-health-order-${crypto.randomUUID()}` });
  const models = createModels();
  models.setProvider(faux.provider);
  const model = faux.getModel();
  const events: string[] = [];
  const env = new OrderedAdmissionExecutionEnv({ cwd: "/workspace" }, spec.expectedSkillsMarker, events);
  let server: Awaited<ReturnType<typeof createFleetServer>> | undefined;
  try {
    server = await createFleetServer({
      fleet: state.fleet,
      shellPort: 0,
      models,
      model,
      modelProfile: testDeploymentModelProfile(model.id),
      unsafeTestExecutionEnvFactory: () => env,
      createWorkspacePublisher: ({ health }) => {
        assert.equal(health.root, "/");
        assert.equal(health.networkIsolated, true);
        events.push("physical-admission");
        return {
          async captureAndFinishTurn() {
            throw new Error("this ordering-only test does not admit a Turn");
          },
        };
      },
    });
    assert.deepEqual(
      events.slice(0, 4),
      ["health", "physical-admission", "read:/skills/.agent-platform-bundle.json", "info:/skills"],
      "no Skill, Workspace, model, or tool RPC may precede post-Health physical admission",
    );
  } finally {
    await server?.close();
    state.product.close();
    await cleanup(state.fleet, state.directory);
  }
});

test("Web admits only the exact ACTIVE schema-v11 Health and Docker binding", async () => {
  const state = await fixture();
  const authority = openFleetAuthority(state.fleet);
  try {
    const spec = state.fleet.agents[0]!;
    const route = (await loadSessionRoutes(state.fleet)).get(spec.id)!;
    const lifecycle = authority.getRouteLifecycle(route.routeId);
    const startup = authority.getPreparedRouteStartupAttestation(route.routeId);
    if (!lifecycle || !startup || !startup.containerId || !startup.healthObservation) {
      throw new Error("test fixture did not produce a complete ACTIVE startup attestation");
    }
    const health = startup.healthObservation;
    const observed = Object.freeze({
      containerName: startup.containerName,
      containerId: startup.containerId,
      baseImageDigest: startup.baseImageDigest,
      platformLabels: startup.labelSet,
      bindMounts: startup.bindMounts,
      publishedPorts: startup.publishedPorts,
      observedRunning: true,
      observedPaused: false,
    });

    assert.doesNotThrow(() =>
      assertCurrentWebDockerRouteBinding(authority, spec, route, health, observed)
    );
    for (const [field, substitution] of [
      ["container id", { containerId: "f".repeat(64) }],
      ["container name", { containerName: `${observed.containerName}-reused` }],
      ["image digest", { baseImageDigest: "e".repeat(64) }],
    ] as const) {
      assert.throws(
        () => assertCurrentWebDockerRouteBinding(authority, spec, route, health, {
          ...observed,
          ...substitution,
        }),
        /post-Health Docker identity does not match.*allocation receipt/,
        field,
      );
    }

    const lifecycleAuthority = (
      lifecycleSnapshot: RigRouteLifecycleSnapshot | null,
      startupSnapshot: PreparedRouteStartupAttestationSnapshot | null = startup,
    ): WebDockerRouteAuthority => ({
      assertCurrentRoute() {},
      getRouteLifecycle: () => lifecycleSnapshot,
      getPreparedRouteStartupAttestation: () => startupSnapshot,
    });
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        lifecycleAuthority({ ...lifecycle, startupState: "HEALTHY" }),
        spec,
        route,
        health,
        observed,
      ),
      /startup is HEALTHY, not ACTIVE/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        lifecycleAuthority({ ...lifecycle, sandboxInstanceId: "wrong-sandbox-instance" }),
        spec,
        route,
        health,
        observed,
      ),
      /identity mismatch in sandboxInstanceId/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        lifecycleAuthority({ ...lifecycle, batchMemberOrdinal: lifecycle.batchMemberOrdinal + 1 }),
        spec,
        route,
        health,
        observed,
      ),
      /identity mismatch in batchMemberOrdinal/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        lifecycleAuthority(lifecycle),
        spec,
        { ...route, rigSlotId: "wrong-route-slot" },
        health,
        observed,
      ),
      /identity mismatch in lifecycleRigSlotId, routeRigSlotId/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        lifecycleAuthority({ ...lifecycle, routeState: "RETIRED" }),
        spec,
        route,
        health,
        observed,
      ),
      /is RETIRED, not ACTIVE/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(lifecycleAuthority(null), spec, route, health, observed),
      /has no lifecycle record/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        {
          assertCurrentRoute() {},
          getRouteLifecycle: () => lifecycle,
          getPreparedRouteStartupAttestation: () => null,
        },
        spec,
        route,
        health,
        observed,
      ),
      /has no durable startup attestation/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        lifecycleAuthority(lifecycle, { ...startup, healthAuthenticated: false }),
        spec,
        route,
        health,
        observed,
      ),
      /lacks a complete durable ALLOCATED and HEALTHY attestation/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        authority,
        spec,
        route,
        { ...health, networkIsolated: false },
        observed,
      ),
      /continuing authenticated Health did not prove/,
    );
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        lifecycleAuthority(lifecycle, {
          ...startup,
          healthObservation: { ...health, networkIsolated: false },
        }),
        spec,
        route,
        health,
        observed,
      ),
      /durable HEALTHY receipt did not prove/,
    );
    const labelEntries = Object.entries(observed.platformLabels);
    for (const [caseName, platformLabels] of [
      ["missing label", Object.fromEntries(labelEntries.slice(1))],
      ["wrong label", { ...observed.platformLabels, "com.agent-platform.route-id": "wrong-route" }],
      ["unexpected label", { ...observed.platformLabels, "com.agent-platform.unexpected": "x" }],
    ] as const) {
      assert.throws(
        () => assertCurrentWebDockerRouteBinding(authority, spec, route, health, {
          ...observed,
          platformLabels,
        }),
        /platform labels do not exactly match/,
        caseName,
      );
    }

    const wrongMountSource = observed.bindMounts.map((mount, index) =>
      index === 0 ? { ...mount, source: `${mount.source}-substituted` } : mount
    );
    const wrongMountDestination = observed.bindMounts.map((mount, index) =>
      index === 0 ? { ...mount, destination: "/skills-src" as const } : mount
    );
    const wrongMountMode = observed.bindMounts.map((mount, index) =>
      index === 0 ? { ...mount, mode: "ro" as const } : mount
    );
    for (const [caseName, bindMounts] of [
      ["wrong bind source", wrongMountSource],
      ["wrong bind destination", wrongMountDestination],
      ["wrong bind mode", wrongMountMode],
      ["missing bind", observed.bindMounts.slice(0, 2)],
      ["additional bind", [...observed.bindMounts, observed.bindMounts[0]!]],
    ] as const) {
      assert.throws(
        () => assertCurrentWebDockerRouteBinding(authority, spec, route, health, {
          ...observed,
          bindMounts,
        }),
        /bind mounts do not exactly match/,
        caseName,
      );
    }

    for (const [caseName, publishedPorts] of [
      ["wrong host port", [{ ...observed.publishedPorts[0]!, hostPort: route.hostPort + 1 }]],
      ["additional port", [...observed.publishedPorts, observed.publishedPorts[0]!]],
    ] as const) {
      assert.throws(
        () => assertCurrentWebDockerRouteBinding(authority, spec, route, health, {
          ...observed,
          publishedPorts,
        }),
        /port binding does not exactly match/,
        caseName,
      );
    }

    for (const [caseName, state] of [
      ["not running", { observedRunning: false, observedPaused: false }],
      ["paused", { observedRunning: true, observedPaused: true }],
    ] as const) {
      assert.throws(
        () => assertCurrentWebDockerRouteBinding(authority, spec, route, health, {
          ...observed,
          ...state,
        }),
        /state is not running and unpaused/,
        caseName,
      );
    }

    let currentAssertions = 0;
    const staleAfterPostHealthInspection: WebDockerRouteAuthority = {
      assertCurrentRoute() {
        currentAssertions += 1;
        if (currentAssertions === 2) {
          throw new Error("route became stale after post-Health Docker inspection");
        }
      },
      getRouteLifecycle: () => lifecycle,
      getPreparedRouteStartupAttestation: () => startup,
    };
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(
        staleAfterPostHealthInspection,
        spec,
        route,
        health,
        observed,
      ),
      /became stale after post-Health Docker inspection/,
    );
    assert.equal(currentAssertions, 2);

    authority.retireCurrentRouteAfterCommittedComputeFailure(route, {
      servicePrincipalId: "service:test/web-binding",
      traceId: `trace_${crypto.randomUUID()}`,
      reason: "test stale Web binding after exact-current positive control",
    });
    assert.throws(
      () => assertCurrentWebDockerRouteBinding(authority, spec, route, health, observed),
      /route generation is not current/,
    );
  } finally {
    authority.close();
    state.product.close();
    await cleanup(state.fleet, state.directory);
  }
});

test("Fleet emits committed only after quiesced Workspace and Transcript publish atomically", async () => {
  const state = await fixture();
  const spec = state.fleet.agents[0]!;
  const faux = fauxProvider({ provider: `faux-workspace-${crypto.randomUUID()}`, models: [{ id: MODEL_ID }] });
  const models = createModels();
  models.setProvider(faux.provider);
  faux.setResponses([async () => fauxAssistantMessage("the durable response")]);

  const store = await LocalWorkspaceBundleStore.open(nodePath.join(state.directory, "objects"), LIMITS.maxBundleBytes);
  let captureEntered!: () => void;
  const captureStarted = new Promise<void>((resolve) => {
    captureEntered = resolve;
  });
  let releaseCapture!: () => void;
  const captureGate = new Promise<void>((resolve) => {
    releaseCapture = resolve;
  });

  const server = await createFleetServer({
    fleet: state.fleet,
    shellPort: 0,
    models,
    model: faux.getModel(MODEL_ID)!,
    modelProfile: testDeploymentModelProfile(MODEL_ID),
    authorizeTurn: ({ agentId, sessionId }) => state.product.authorizeSessionMessage(agentId, sessionId),
    unsafeTestExecutionEnvFactory: (_route, cwd) =>
      new UnsafeLocalExecutionEnv({ cwd }, spec.expectedSkillsMarker),
    createWorkspacePublisher: ({ authority }) => {
      const durability = new LocalWorkspaceDurabilityService(authority, store, LIMITS, BASE_IMAGE_DIGEST);
      return {
        async captureAndFinishTurn(lease, onCommitted) {
          const captured = await durability.captureAndFinishTurn({
            lease,
            workspaceRoot: state.workspaceRoot,
            claimTtlMs: 10_000,
            onCommitted: (publication) => onCommitted({
              manifestId: publication.candidate.manifestId,
              committedAtMs: publication.committedAtMs,
            }),
            quiescence: {
              async withQuiescedWorkspace(callback) {
                captureEntered();
                await captureGate;
                return { value: await callback(), release: { status: "RELEASED" } };
              },
            },
          });
          return {
            authority: "COMMITTED",
            manifestId: captured.candidate.manifestId,
            committedAtMs: captured.committedAtMs,
            sandbox: { disposition: "REUSABLE" },
          };
        },
      };
    },
  });
  const pane = server.panes[0]!;
  const sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
  const peer = openFleetAuthority(state.fleet);
  try {
    const accepted = await requestJson({
      port: pane.port,
      path: "/prompt",
      method: "POST",
      controlToken: pane.controlToken,
      body: { text: "commit a Workspace checkpoint" },
    });
    assert.equal(accepted.status, 202);
    const turnId = (accepted.body as { turnId: string }).turnId;
    await captureStarted;

    const beforeDatabase = new DatabaseSync(fleetAuthorityDatabasePath(state.fleet), { readOnly: true });
    try {
      const mutation = beforeDatabase.prepare("SELECT status FROM mutations WHERE turn_id = ?").get(turnId) as {
        status: string;
      };
      const pending = beforeDatabase.prepare(
        "SELECT COUNT(*) AS count FROM pending_transcript_entries WHERE turn_id = ? AND visibility = 'PENDING'",
      ).get(turnId) as { count: number };
      const committed = beforeDatabase.prepare(
        "SELECT COUNT(*) AS count FROM transcript_entries WHERE turn_id = ?",
      ).get(turnId) as { count: number };
      const operation = beforeDatabase.prepare(
        "SELECT state FROM workspace_operations WHERE mutation_id = ?",
      ).get(turnId) as { state: string };
      assert.equal(mutation.status, "RUNNING");
      assert.ok(pending.count > 0);
      assert.equal(committed.count, 0);
      assert.equal(operation.state, "RUNNING");
    } finally {
      beforeDatabase.close();
    }
    const sessionKey = { orgId: RIG_ORG_ID, agentId: spec.agentId, sessionId: spec.sessionId };
    assert.equal(peer.getWorkspaceSession(sessionKey)!.currentManifestId, null);
    assert.equal(sse.events.some((event) => event.event === "turn_committed" || event.event === "idle"), false);

    releaseCapture();
    const terminal = await sse.waitFor((event) => event.event === "turn_committed");
    assert.equal((terminal.data as { turnId: string }).turnId, turnId);
    await sse.waitFor((event) => event.event === "idle");

    const afterDatabase = new DatabaseSync(fleetAuthorityDatabasePath(state.fleet), { readOnly: true });
    try {
      const truth = afterDatabase.prepare(`SELECT mutation.status, operation.state AS operation_state,
          (SELECT COUNT(*) FROM transcript_entries WHERE turn_id = mutation.turn_id) AS transcript_count,
          candidate.state AS candidate_state
        FROM mutations mutation
        JOIN workspace_operations operation ON operation.mutation_id = mutation.turn_id
        JOIN workspace_manifest_candidates candidate
          ON candidate.org_id = mutation.org_id AND candidate.agent_id = mutation.agent_id
         AND candidate.session_id = mutation.session_id
         AND candidate.manifest_generation = operation.candidate_generation
        WHERE mutation.turn_id = ?`).get(turnId) as {
          status: string;
          operation_state: string;
          transcript_count: number;
          candidate_state: string;
        };
      assert.deepEqual({ ...truth }, {
        status: "COMMITTED",
        operation_state: "SUCCEEDED",
        transcript_count: 2,
        candidate_state: "READY",
      });
    } finally {
      afterDatabase.close();
    }
    assert.notEqual(peer.getWorkspaceSession(sessionKey)!.currentManifestId, null);
  } finally {
    sse.close();
    peer.close();
    await server.close();
    state.product.close();
    await cleanup(state.fleet, state.directory);
  }
});

test("Fleet reports committed and poisons compute when sandbox release fails after publication", async () => {
  const state = await fixture();
  const spec = state.fleet.agents[0]!;
  const faux = fauxProvider({ provider: `faux-workspace-release-${crypto.randomUUID()}`, models: [{ id: MODEL_ID }] });
  const models = createModels();
  models.setProvider(faux.provider);
  faux.setResponses([async () => fauxAssistantMessage("committed before release failure")]);
  const store = await LocalWorkspaceBundleStore.open(
    nodePath.join(state.directory, "release-failure-objects"),
    LIMITS.maxBundleBytes,
  );
  const server = await createFleetServer({
    fleet: state.fleet,
    shellPort: 0,
    models,
    model: faux.getModel(MODEL_ID)!,
    modelProfile: testDeploymentModelProfile(MODEL_ID),
    timing: { mutationLeaseTtlMs: 1_000, mutationRenewEveryMs: 50 },
    authorizeTurn: ({ agentId, sessionId }) => state.product.authorizeSessionMessage(agentId, sessionId),
    unsafeTestExecutionEnvFactory: (_route, cwd) =>
      new UnsafeLocalExecutionEnv({ cwd }, spec.expectedSkillsMarker),
    createWorkspacePublisher: ({ authority }) => {
      const durability = new LocalWorkspaceDurabilityService(authority, store, LIMITS, BASE_IMAGE_DIGEST);
      return {
        async captureAndFinishTurn(lease, onCommitted) {
          const captured = await durability.captureAndFinishTurn({
            lease,
            workspaceRoot: state.workspaceRoot,
            claimTtlMs: 10_000,
            onCommitted: (publication) => onCommitted({
              manifestId: publication.candidate.manifestId,
              committedAtMs: publication.committedAtMs,
            }),
            quiescence: {
              async withQuiescedWorkspace(callback) {
                const value = await callback();
                // Cross several renewal ticks after the authority commit. Runtime
                // must already know the Turn is terminal while release is pending.
                await new Promise((resolve) => setTimeout(resolve, 200));
                return {
                  value,
                  release: { status: "FAILED", error: new Error("post-commit unpause failed") },
                };
              },
            },
          });
          assert.equal(captured.sandboxRelease.status, "FAILED");
          return {
            authority: "COMMITTED",
            manifestId: captured.candidate.manifestId,
            committedAtMs: captured.committedAtMs,
            sandbox: {
              disposition: "POISON",
              reason: "WORKSPACE_RELEASE_FAILED",
              detail: "post-commit unpause failed",
            },
          };
        },
      };
    },
  });
  const pane = server.panes[0]!;
  const sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
  try {
    const accepted = await requestJson({
      port: pane.port,
      path: "/prompt",
      method: "POST",
      controlToken: pane.controlToken,
      body: { text: "commit, then fail sandbox release" },
    });
    assert.equal(accepted.status, 202);
    const turnId = (accepted.body as { turnId: string }).turnId;
    await sse.waitFor((event) => event.event === "turn_committed" &&
      (event.data as { turnId?: string }).turnId === turnId);
    await sse.waitFor((event) => event.event === "slot_state" &&
      (event.data as { state?: string }).state === "POISONED");

    const database = new DatabaseSync(fleetAuthorityDatabasePath(state.fleet), { readOnly: true });
    try {
      assert.equal(
        (database.prepare("SELECT status FROM mutations WHERE turn_id = ?").get(turnId) as { status: string }).status,
        "COMMITTED",
      );
    } finally {
      database.close();
    }
    assert.equal(
      sse.events.some((event) => ["failed", "turn_aborted", "idle"].includes(event.event) &&
        (event.data as { turnId?: string }).turnId === turnId),
      false,
    );
    const rejected = await requestJson({
      port: pane.port,
      path: "/prompt",
      method: "POST",
      controlToken: pane.controlToken,
      body: { text: "must not reuse poisoned compute" },
    });
    assert.equal(rejected.status, 409);
  } finally {
    sse.close();
    await server.close();
    state.product.close();
    await cleanup(state.fleet, state.directory);
  }
});

test("an uncapturable Workspace fails audibly and publishes neither Transcript nor pointer", async () => {
  const state = await fixture();
  const spec = state.fleet.agents[0]!;
  execFileSync("mkfifo", [nodePath.join(state.workspaceRoot, "unsupported.fifo")]);
  const faux = fauxProvider({ provider: `faux-workspace-fail-${crypto.randomUUID()}`, models: [{ id: MODEL_ID }] });
  const models = createModels();
  models.setProvider(faux.provider);
  faux.setResponses([async () => fauxAssistantMessage("must remain pending")]);
  const store = await LocalWorkspaceBundleStore.open(nodePath.join(state.directory, "objects"), LIMITS.maxBundleBytes);
  const server = await createFleetServer({
    fleet: state.fleet,
    shellPort: 0,
    models,
    model: faux.getModel(MODEL_ID)!,
    modelProfile: testDeploymentModelProfile(MODEL_ID),
    authorizeTurn: ({ agentId, sessionId }) => state.product.authorizeSessionMessage(agentId, sessionId),
    unsafeTestExecutionEnvFactory: (_route, cwd) =>
      new UnsafeLocalExecutionEnv({ cwd }, spec.expectedSkillsMarker),
    createWorkspacePublisher: ({ authority }) => {
      const durability = new LocalWorkspaceDurabilityService(authority, store, LIMITS, BASE_IMAGE_DIGEST);
      return {
        async captureAndFinishTurn(lease, onCommitted) {
          const captured = await durability.captureAndFinishTurn({
            lease,
            workspaceRoot: state.workspaceRoot,
            claimTtlMs: 10_000,
            onCommitted: (publication) => onCommitted({
              manifestId: publication.candidate.manifestId,
              committedAtMs: publication.committedAtMs,
            }),
            quiescence: {
              async withQuiescedWorkspace(callback) {
                return { value: await callback(), release: { status: "RELEASED" } };
              },
            },
          });
          return {
            authority: "COMMITTED",
            manifestId: captured.candidate.manifestId,
            committedAtMs: captured.committedAtMs,
            sandbox: { disposition: "REUSABLE" },
          };
        },
      };
    },
  });
  const pane = server.panes[0]!;
  const sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
  const peer = openFleetAuthority(state.fleet);
  try {
    const accepted = await requestJson({
      port: pane.port,
      path: "/prompt",
      method: "POST",
      controlToken: pane.controlToken,
      body: { text: "capture must reject the FIFO" },
    });
    assert.equal(accepted.status, 202);
    const turnId = (accepted.body as { turnId: string }).turnId;
    const terminal = await sse.waitFor((event) => event.event === "turn_aborted");
    assert.equal((terminal.data as { turnId: string }).turnId, turnId);
    await sse.waitFor((event) => event.event === "slot_state" &&
      (event.data as { state?: string }).state === "POISONED");

    const database = new DatabaseSync(fleetAuthorityDatabasePath(state.fleet), { readOnly: true });
    try {
      const truth = database.prepare(`SELECT mutation.status, operation.state AS operation_state,
          operation.error_code,
          (SELECT COUNT(*) FROM transcript_entries WHERE turn_id = mutation.turn_id) AS transcript_count,
          (SELECT COUNT(*) FROM pending_transcript_entries
             WHERE turn_id = mutation.turn_id AND visibility = 'ABORTED') AS aborted_pending,
          (SELECT COUNT(*) FROM workspace_manifest_candidates
             WHERE mutation_id = mutation.turn_id) AS candidate_count
        FROM mutations mutation
        JOIN workspace_operations operation ON operation.mutation_id = mutation.turn_id
        WHERE mutation.turn_id = ?`).get(turnId) as {
          status: string;
          operation_state: string;
          error_code: string;
          transcript_count: number;
          aborted_pending: number;
          candidate_count: number;
        };
      assert.equal(truth.status, "ABORTED");
      assert.equal(truth.operation_state, "FAILED");
      assert.equal(truth.error_code, "UNSAFE_ENTRY");
      assert.equal(truth.transcript_count, 0);
      assert.ok(truth.aborted_pending > 0);
      assert.equal(truth.candidate_count, 0);
    } finally {
      database.close();
    }
    const sessionKey = { orgId: RIG_ORG_ID, agentId: spec.agentId, sessionId: spec.sessionId };
    assert.equal(peer.getWorkspaceSession(sessionKey)!.currentManifestId, null);
    assert.equal(sse.events.some((event) => event.event === "turn_committed" || event.event === "idle"), false);
  } finally {
    sse.close();
    peer.close();
    await server.close();
    state.product.close();
    await cleanup(state.fleet, state.directory);
  }
});
