import assert from "node:assert/strict";
import * as crypto from "node:crypto";
import * as fs from "node:fs";
import * as os from "node:os";
import * as nodePath from "node:path";
import { fork, spawnSync, type ChildProcess } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { createModels, fauxAssistantMessage, fauxProvider, fauxToolCall } from "@earendil-works/pi-ai";
import { AuthorityError } from "./control-plane-authority.ts";
import {
  assertDockerContainerAbsent,
  DockerWorkspaceController,
  DockerWorkspaceRetirementController,
} from "./docker-workspace-controller.ts";
import {
  fleetAuthorityDatabasePath,
  fleetWorkspaceObjectStoreRoot,
  exactDockerContainerExists,
  IMAGE,
  inspectFleetDockerWorkspaceBinding,
  loadFleet,
  loadSessionRoutes,
  openFleetAuthority,
  prepareRigFleetStateRemoval,
  parseDockerContainerIds,
  reconcileFleetHardLostCompute,
  RIG_ORG_ID,
  writeRigFleetProductBindings,
  type Fleet,
} from "./fleet.ts";
import { createFleetServer } from "./fleet-server.ts";
import {
  freeLoopbackPort,
  requestJson,
  runFleetCli,
  SseProbe,
  testDeploymentModelProfile,
} from "./fleet-server-http-test-support.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import { executionEnvForSessionRoute } from "./session-route-env.ts";
import { LocalWorkspaceBundleStore } from "./workspace-bundle-store.ts";
import { parseWorkspaceBundle, type WorkspaceBundleLimits } from "./workspace-bundle.ts";
import { LocalWorkspaceDurabilityService } from "./workspace-durability-service.ts";

const LIMITS: WorkspaceBundleLimits = Object.freeze({
  maxFiles: 128,
  maxDirectories: 64,
  maxTotalFileBytes: 4 << 20,
  maxFileBytes: 2 << 20,
  maxBundleBytes: 8 << 20,
  maxPathBytes: 1_024,
  maxPathComponents: 64,
});

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));
const HARD_LOSS_RUNTIME_CHILD = nodePath.join(HERE, "fleet-hard-loss-runtime-child.ts");

interface HardLossRuntime {
  readonly child: ChildProcess;
  readonly panePort: number;
  readonly controlToken: string;
  readonly diagnostics: { output: string };
}

async function startHardLossRuntime(specPath: string, actorAssertionId: string): Promise<HardLossRuntime> {
  const diagnostics = { output: "" };
  const child = fork(HARD_LOSS_RUNTIME_CHILD, [specPath, actorAssertionId], {
    cwd: nodePath.dirname(HERE),
    execArgv: ["--import", "tsx"],
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  child.stdout?.setEncoding("utf8");
  child.stderr?.setEncoding("utf8");
  child.stdout?.on("data", (chunk: string) => {
    diagnostics.output += chunk;
  });
  child.stderr?.on("data", (chunk: string) => {
    diagnostics.output += chunk;
  });
  return await new Promise<HardLossRuntime>((resolve, reject) => {
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`hard-loss Runtime did not become ready:\n${diagnostics.output}`));
    }, 20_000);
    const onExit = (code: number | null, signal: NodeJS.Signals | null): void => {
      clearTimeout(timer);
      reject(new Error(
        `hard-loss Runtime exited before ready code=${code} signal=${signal}:\n${diagnostics.output}`,
      ));
    };
    child.once("exit", onExit);
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.on("message", (message: unknown) => {
      const typed = message as
        | { readonly type: "ready"; readonly panePort: number; readonly controlToken: string }
        | { readonly type: "fatal"; readonly message: string };
      if (typed.type === "fatal") {
        clearTimeout(timer);
        reject(new Error(`hard-loss Runtime failed: ${typed.message}\n${diagnostics.output}`));
        return;
      }
      if (typed.type !== "ready") return;
      clearTimeout(timer);
      child.off("exit", onExit);
      resolve({
        child,
        panePort: typed.panePort,
        controlToken: typed.controlToken,
        diagnostics,
      });
    });
  });
}

async function hardKillRuntime(runtime: HardLossRuntime): Promise<void> {
  assertRuntimeAliveForHardKill(runtime);
  const exited = new Promise<{ readonly code: number | null; readonly signal: NodeJS.Signals | null }>((resolve) => {
    runtime.child.once("exit", (code, signal) => resolve({ code, signal }));
  });
  assert.equal(runtime.child.kill("SIGKILL"), true, runtime.diagnostics.output);
  const result = await exited;
  assert.deepEqual(result, { code: null, signal: "SIGKILL" }, runtime.diagnostics.output);
}

function assertRuntimeAliveForHardKill(runtime: HardLossRuntime): void {
  assert.equal(runtime.child.exitCode, null, `Runtime exited before hard kill:\n${runtime.diagnostics.output}`);
  assert.equal(runtime.child.signalCode, null, `Runtime exited before hard kill:\n${runtime.diagnostics.output}`);
}

async function cleanupHardLossRuntime(runtime: HardLossRuntime): Promise<void> {
  if (runtime.child.exitCode !== null || runtime.child.signalCode !== null) return;
  await hardKillRuntime(runtime);
}

test("Docker container-id inventory trusts stdout only and rejects malformed identities", () => {
  const first = "a".repeat(64);
  const second = "b".repeat(64);
  assert.deepEqual(
    parseDockerContainerIds({ stdout: "", stderr: `${first}\nwarning: daemon metadata is stale` }, "empty list"),
    [],
    "a stderr warning that resembles an id must not create phantom compute",
  );
  assert.deepEqual(
    parseDockerContainerIds({ stdout: `${first}\n${second}\n`, stderr: "warning only" }, "valid list"),
    [first, second],
  );
  assert.throws(
    () => parseDockerContainerIds({ stdout: first.toUpperCase(), stderr: "" }, "uppercase list"),
    /invalid immutable container id/,
  );
  assert.throws(
    () => parseDockerContainerIds({ stdout: `${first}\nwarning`, stderr: "" }, "mixed list"),
    /invalid immutable container id/,
  );
  assert.throws(
    () => parseDockerContainerIds({ stdout: `${first}\n${first}`, stderr: "" }, "duplicate list"),
    /duplicate container id/,
  );
});

test("exact Docker container existence rejects non-container Docker object identities", () => {
  const inspected = spawnSync("docker", ["image", "inspect", "--format", "{{.Id}}", IMAGE], {
    encoding: "utf8",
  });
  assert.equal(inspected.status, 0, `${inspected.stdout}${inspected.stderr}`);
  const imageIdentity = /^sha256:([a-f0-9]{64})\s*$/.exec(inspected.stdout);
  assert.ok(imageIdentity, `Docker returned an invalid image identity: ${inspected.stdout}`);
  assert.equal(
    exactDockerContainerExists(imageIdentity[1]!),
    false,
    "a Docker image identity must not be classified as an existing container",
  );
  assert.throws(() => exactDockerContainerExists("not-an-immutable-id"), /container id is invalid/);
});

async function fixture(directory: string): Promise<{
  readonly specPath: string;
  readonly product: ExplicitRigProductBootstrap;
}> {
  const daemonPort = await freeLoopbackPort();
  let webPort = await freeLoopbackPort();
  while (webPort === daemonPort) webPort = await freeLoopbackPort();
  const specPath = nodePath.join(directory, "fleet.json");
  const toolsDir = nodePath.join(directory, "tools");
  const skillsDir = nodePath.join(directory, "skills");
  fs.mkdirSync(toolsDir);
  fs.mkdirSync(skillsDir);
  const product = new ExplicitRigProductBootstrap(fleetAuthorityDatabasePath({ specPath }), { orgId: RIG_ORG_ID });
  const agent = product.createAgent("Docker quiescence gate Agent");
  const session = product.createSession(agent.agentId, "Docker quiescence gate Session");
  const resolved = product.resolveCurrentConfigurationAssets(agent.agentId);
  fs.writeFileSync(specPath, `${JSON.stringify({
    agents: [{
      id: "pause-slot",
      agentKey: "pause-agent",
      sessionKey: "pause-session",
      label: "Docker quiescence gate",
      actorId: "rig:test/docker-pause",
      daemonPort,
      webPort,
      toolsDir,
      skillsDir,
    }],
  })}\n`, { mode: 0o600 });
  await writeRigFleetProductBindings({ specPath }, [{
    slotId: "pause-slot",
    agentKey: "pause-agent",
    sessionKey: "pause-session",
    agentId: agent.agentId,
    sessionId: session.sessionId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  }]);
  return { specPath, product };
}

async function waitForSize(path: string, predicate: (size: number) => boolean, timeoutMs = 5_000): Promise<number> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const size = fs.statSync(path, { throwIfNoEntry: false })?.size ?? 0;
    if (predicate(size)) return size;
    if (Date.now() >= deadline) throw new Error(`timed out waiting for ${path} to change`);
    await new Promise<void>((resolve) => setTimeout(resolve, 20));
  }
}

async function removeFixtureState(fleet: Fleet, directory: string): Promise<void> {
  await prepareRigFleetStateRemoval(fleet);
  fs.rmSync(nodePath.dirname(fleetAuthorityDatabasePath(fleet)), { recursive: true, force: true });
  fs.rmSync(directory, { recursive: true, force: true });
}

test("Docker controller freezes detached tenant writers through the publication callback", { timeout: 60_000 }, async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-docker-quiescence-"));
  const { specPath, product } = await fixture(directory);
  let fleet: Fleet | undefined;
  let fleetStarted = false;
  let env: ReturnType<typeof executionEnvForSessionRoute> | undefined;
  try {
    runFleetCli(specPath, "up");
    fleetStarted = true;
    fleet = await loadFleet(specPath);
    const spec = fleet.agents[0]!;
    const route = (await loadSessionRoutes(fleet)).get(spec.id)!;
    const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
    const controller = await DockerWorkspaceController.open(binding, { commandTimeoutMs: 15_000 });
    env = executionEnvForSessionRoute(route);

    const started = await env.exec(
      "(while :; do printf x >> /workspace/background.log; sleep 0.01; done) </dev/null >/dev/null 2>&1 &",
      { timeout: 5_000 },
    );
    assert.equal(started.ok, true);
    if (started.ok) assert.equal(started.value.exitCode, 0);
    const hostFile = nodePath.join(binding.workspaceRoot, "background.log");
    const before = await waitForSize(hostFile, (size) => size >= 4);

    await controller.withQuiescedWorkspace(async () => {
      const frozen = fs.statSync(hostFile);
      await new Promise<void>((resolve) => setTimeout(resolve, 250));
      const stillFrozen = fs.statSync(hostFile);
      assert.ok(frozen.size >= before);
      assert.equal(stillFrozen.size, frozen.size, "a detached writer changed the Workspace while Docker was paused");
      assert.equal(stillFrozen.mtimeMs, frozen.mtimeMs);
    });

    await waitForSize(hostFile, (size) => size > before);
  } finally {
    await env?.cleanup().catch(() => undefined);
    if (fleetStarted) runFleetCli(specPath, "down");
    product.close();
    if (fleet) await removeFixtureState(fleet, directory);
    else fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("real Docker capture stays frozen until an expired mutation fails closed", { timeout: 60_000 }, async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-docker-expired-capture-"));
  const { specPath, product } = await fixture(directory);
  let fleet: Fleet | undefined;
  let fleetStarted = false;
  let env: ReturnType<typeof executionEnvForSessionRoute> | undefined;
  let authority: ReturnType<typeof openFleetAuthority> | undefined;
  let releaseStaging = (): void => undefined;
  try {
    runFleetCli(specPath, "up");
    fleetStarted = true;
    fleet = await loadFleet(specPath);
    const spec = fleet.agents[0]!;
    const route = (await loadSessionRoutes(fleet)).get(spec.id)!;
    const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
    const controller = await DockerWorkspaceController.open(binding, { commandTimeoutMs: 15_000 });
    env = executionEnvForSessionRoute(route);
    authority = openFleetAuthority(fleet);
    const store = await LocalWorkspaceBundleStore.open(fleetWorkspaceObjectStoreRoot(fleet), LIMITS.maxBundleBytes);

    const writer = await env.exec(
      "(while :; do printf z >> /workspace/lease-expiry.log; sleep 0.01; done) </dev/null >/dev/null 2>&1 &",
      { timeout: 5_000 },
    );
    assert.equal(writer.ok, true);
    const hostFile = nodePath.join(binding.workspaceRoot, "lease-expiry.log");
    await waitForSize(hostFile, (size) => size >= 4);

    let stagingReached!: () => void;
    const atStagingBarrier = new Promise<void>((resolve) => {
      stagingReached = resolve;
    });
    const stagingBarrier = new Promise<void>((resolve) => {
      releaseStaging = resolve;
    });
    const originalStage = store.stageImmutable.bind(store);
    Object.defineProperty(store, "stageImmutable", {
      configurable: true,
      value: async (objectKey: string, digest: string, bytes: Uint8Array) => {
        const staged = await originalStage(objectKey, digest, bytes);
        stagingReached();
        await stagingBarrier;
        return staged;
      },
    });

    const profile = testDeploymentModelProfile("docker-expired-capture-model");
    const assertion = product.authorizeSessionMessage(route.agentId, route.sessionId);
    const lease = authority.beginTurn(route, {
      modelProfileId: profile.profileId,
      modelProfileDigest: profile.profileDigest,
      turnId: "docker-expired-capture-turn",
      purpose: "DOCKER_EXPIRY_GATE",
      ingress: { channel: "test" },
      actorAssertionId: assertion.actorAssertionId,
      leaseTtlMs: 1_000,
    });
    authority.appendPendingTranscript(lease, {
      entryId: "docker-expired-capture-entry",
      parentEntryId: null,
      expectedLeafId: null,
      nextLeafId: "docker-expired-capture-entry",
      entry: { text: "must not commit" },
    });
    const durability = new LocalWorkspaceDurabilityService(
      authority,
      store,
      LIMITS,
      binding.baseImageDigest,
    );
    const capture = durability.captureAndFinishTurn({
      lease,
      workspaceRoot: binding.workspaceRoot,
      quiescence: controller,
      claimTtlMs: 10_000,
    });
    await atStagingBarrier;
    const frozen = fs.statSync(hostFile);
    await new Promise<void>((resolve) => setTimeout(
      resolve,
      Math.max(0, lease.expiresAtMs - Date.now() + 150),
    ));
    const stillFrozen = fs.statSync(hostFile);
    assert.equal(stillFrozen.size, frozen.size, "tenant bytes changed while the mutation lease expired");
    assert.equal(stillFrozen.mtimeMs, frozen.mtimeMs);

    releaseStaging();
    await assert.rejects(
      capture,
      (error: unknown) => error instanceof AuthorityError && error.code === "LEASE_EXPIRED",
    );
    assert.equal(authority.getWorkspaceSession(route)!.currentManifestId, null);
    assert.deepEqual(authority.readCommittedTranscript(route), []);
    assert.deepEqual(
      authority.listWorkspaceCandidates(route).map((candidate) => candidate.state),
      ["ORPHANED"],
    );
    const operation = authority
      .listWorkspaceOperations(route)
      .find((item) => item.mutationId === lease.turnId)!;
    assert.deepEqual({ state: operation.state, errorCode: operation.errorCode }, {
      state: "EXPIRED",
      errorCode: "LEASE_EXPIRED",
    });
    await waitForSize(hostFile, (size) => size > stillFrozen.size);
  } finally {
    releaseStaging();
    authority?.close();
    await env?.cleanup().catch(() => undefined);
    if (fleetStarted) runFleetCli(specPath, "down");
    product.close();
    if (fleet) await removeFixtureState(fleet, directory);
    else fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("Docker retirement keeps the exact sandbox frozen through capture and removal", { timeout: 60_000 }, async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-docker-retirement-"));
  const { specPath, product } = await fixture(directory);
  let fleet: Fleet | undefined;
  let fleetStarted = false;
  let env: ReturnType<typeof executionEnvForSessionRoute> | undefined;
  try {
    runFleetCli(specPath, "up");
    fleetStarted = true;
    fleet = await loadFleet(specPath);
    const spec = fleet.agents[0]!;
    const route = (await loadSessionRoutes(fleet)).get(spec.id)!;
    const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
    env = executionEnvForSessionRoute(route);
    const started = await env.exec(
      "(while :; do printf y >> /workspace/eviction.log; sleep 0.01; done) </dev/null >/dev/null 2>&1 &",
      { timeout: 5_000 },
    );
    assert.equal(started.ok, true);
    const hostFile = nodePath.join(binding.workspaceRoot, "eviction.log");
    await waitForSize(hostFile, (size) => size >= 4);

    const first = await DockerWorkspaceRetirementController.open(binding, { commandTimeoutMs: 15_000 });
    await first.freeze();
    await assert.rejects(first.whileFrozen(async () => {
      throw new Error("capture rejected");
    }), /capture rejected/);

    // Reopening models a controller crash after pause: the exact id remains paused
    // and a new controller may resume without ever releasing tenant writers.
    const resumed = await DockerWorkspaceRetirementController.open(binding, { commandTimeoutMs: 15_000 });
    await resumed.freeze();
    await resumed.whileFrozen(async () => {
      const before = fs.statSync(hostFile);
      await new Promise<void>((resolve) => setTimeout(resolve, 250));
      const after = fs.statSync(hostFile);
      assert.equal(after.size, before.size);
      assert.equal(after.mtimeMs, before.mtimeMs);
    });
    await resumed.removeFrozen();
    await assertDockerContainerAbsent(binding.containerId, 15_000);
    fleetStarted = false;
  } finally {
    await env?.cleanup().catch(() => undefined);
    if (fleetStarted) runFleetCli(specPath, "down");
    product.close();
    if (fleet) await removeFixtureState(fleet, directory);
    else fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("Docker release failure preserves a successful callback and aggregates a failed callback", { timeout: 90_000 }, async (t) => {
  for (const callbackFails of [false, true]) {
    await t.test(callbackFails ? "callback and release both fail" : "callback succeeds before release fails", async () => {
      const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-docker-release-"));
      const { specPath, product } = await fixture(directory);
      let fleet: Fleet | undefined;
      let fleetStarted = false;
      try {
        runFleetCli(specPath, "up");
        fleetStarted = true;
        fleet = await loadFleet(specPath);
        const spec = fleet.agents[0]!;
        const route = (await loadSessionRoutes(fleet)).get(spec.id)!;
        const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
        const controller = await DockerWorkspaceController.open(binding, { commandTimeoutMs: 15_000 });
        const callbackError = new Error("publication callback failed");
        const operation = controller.withQuiescedWorkspace(async () => {
          const removed = spawnSync("docker", ["rm", "-f", binding.containerId], { encoding: "utf8" });
          assert.equal(removed.status, 0, `${removed.stdout}${removed.stderr}`);
          fleetStarted = false;
          if (callbackFails) throw callbackError;
          return "authority-committed";
        });
        if (callbackFails) {
          await assert.rejects(
            operation,
            (error: unknown) =>
              error instanceof AggregateError && error.errors[0] === callbackError && error.errors.length === 2,
          );
        } else {
          const completion = await operation;
          assert.equal(completion.value, "authority-committed");
          assert.equal(completion.release.status, "FAILED");
        }
      } finally {
        if (fleetStarted) runFleetCli(specPath, "down");
        product.close();
        if (fleet) await removeFixtureState(fleet, directory);
        else fs.rmSync(directory, { recursive: true, force: true });
      }
    });
  }
});

test("real Fleet tool Turn publishes and restores Workspace plus Transcript after compute replacement", { timeout: 90_000 }, async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-docker-publish-"));
  const { specPath, product } = await fixture(directory);
  let fleet: Fleet | undefined;
  let fleetStarted = false;
  let server: Awaited<ReturnType<typeof createFleetServer>> | undefined;
  let sse: SseProbe | undefined;
  let peer: ReturnType<typeof openFleetAuthority> | undefined;
  let hotEnv: ReturnType<typeof executionEnvForSessionRoute> | undefined;
  let restoredEnv: ReturnType<typeof executionEnvForSessionRoute> | undefined;
  try {
    runFleetCli(specPath, "up");
    fleetStarted = true;
    fleet = await loadFleet(specPath);
    const spec = fleet.agents[0]!;
    const routes = await loadSessionRoutes(fleet);
    const route = routes.get(spec.id)!;
    const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
    const store = await LocalWorkspaceBundleStore.open(fleetWorkspaceObjectStoreRoot(fleet), LIMITS.maxBundleBytes);

    const modelId = "docker-workspace-publish-model";
    const faux = fauxProvider({ provider: `faux-docker-publish-${crypto.randomUUID()}`, models: [{ id: modelId }] });
    const models = createModels();
    models.setProvider(faux.provider);
    faux.setResponses([
      async () => fauxAssistantMessage([fauxToolCall("bash", {
        command:
          "printf 'durable-tool-bytes\\n' > /workspace/from-tool.txt; " +
          "chmod 0750 /workspace/from-tool.txt; " +
          "ln -s from-tool.txt /workspace/from-tool-link; " +
          "printf 'utf8\\n' > '/workspace/你好.txt'",
      })]),
      async () => fauxAssistantMessage("tool result and Workspace are durable"),
    ]);

    server = await createFleetServer({
      fleet,
      shellPort: 0,
      models,
      model: faux.getModel(modelId)!,
      modelProfile: testDeploymentModelProfile(modelId),
      authorizeTurn: ({ agentId, sessionId }) => product.authorizeSessionMessage(agentId, sessionId),
      createWorkspacePublisher: async ({ authority, spec: publisherSpec, route: publisherRoute }) => {
        const publisherBinding = inspectFleetDockerWorkspaceBinding(fleet!, publisherSpec, publisherRoute);
        const controller = await DockerWorkspaceController.open(publisherBinding, { commandTimeoutMs: 15_000 });
        const durability = new LocalWorkspaceDurabilityService(
          authority,
          store,
          LIMITS,
          publisherBinding.baseImageDigest,
        );
        return {
          async captureAndFinishTurn(lease, onCommitted) {
            const captured = await durability.captureAndFinishTurn({
              lease,
              workspaceRoot: controller.workspaceRoot,
              quiescence: controller,
              claimTtlMs: 20_000,
              onCommitted: (publication) => onCommitted({
                manifestId: publication.candidate.manifestId,
                committedAtMs: publication.committedAtMs,
              }),
            });
            return {
              authority: "COMMITTED",
              manifestId: captured.candidate.manifestId,
              committedAtMs: captured.committedAtMs,
              sandbox: captured.sandboxRelease.status === "RELEASED"
                ? { disposition: "REUSABLE" }
                : {
                    disposition: "POISON",
                    reason: "WORKSPACE_RELEASE_FAILED",
                    detail: captured.sandboxRelease.error.message,
                  },
            };
          },
        };
      },
    });
    const pane = server.panes[0]!;
    sse = await SseProbe.connect({ port: pane.port, controlToken: pane.controlToken });
    peer = openFleetAuthority(fleet);
    const accepted = await requestJson({
      port: pane.port,
      path: "/prompt",
      method: "POST",
      controlToken: pane.controlToken,
      body: { text: "write the durable files" },
    });
    assert.equal(accepted.status, 202);
    const turnId = (accepted.body as { turnId: string }).turnId;
    const committedEvent = await sse.waitFor((event) => event.event === "turn_committed");
    assert.equal((committedEvent.data as { turnId: string }).turnId, turnId);

    const key = { orgId: RIG_ORG_ID, agentId: spec.agentId, sessionId: spec.sessionId };
    const workspace = peer.getWorkspaceSession(key)!;
    assert.equal(workspace.state, "PRESENT");
    assert.notEqual(workspace.currentManifestId, null);
    const [candidate] = peer.listWorkspaceCandidates(key);
    assert.ok(candidate);
    assert.equal(candidate.state, "READY");
    assert.equal(candidate.manifestId, workspace.currentManifestId);
    assert.equal(candidate.baseImageDigest, binding.baseImageDigest);
    const stored = await store.getVerified(candidate.objectKey, candidate.bundleDigest, candidate.bundleByteSize);
    const bundle = parseWorkspaceBundle(stored.bytes, LIMITS);
    const file = bundle.entries.find((entry) => entry.path === "from-tool.txt");
    assert.ok(file && file.kind === "file");
    if (file?.kind === "file") {
      assert.equal(Buffer.from(file.content, "base64").toString("utf8"), "durable-tool-bytes\n");
      assert.equal(file.mode, 0o750);
    }
    assert.deepEqual(
      bundle.entries.find((entry) => entry.path === "from-tool-link"),
      { path: "from-tool-link", kind: "symlink", mtimeMs: bundle.entries.find((entry) => entry.path === "from-tool-link")!.mtimeMs, target: "from-tool.txt" },
    );
    assert.ok(bundle.entries.some((entry) => entry.path === "你好.txt" && entry.kind === "file"));
    assert.equal(bundle.entries.some((entry) => entry.path === "after-turn.txt"), false);
    assert.equal(peer.readCommittedTranscript(key).filter((entry) => entry.turnId === turnId).length, 4);

    // This detached writer runs after the Turn commit point. Only the HOT→WARM
    // destroy barrier can preserve it; replaying the Turn manifest cannot.
    hotEnv = executionEnvForSessionRoute(route);
    const detached = await hotEnv.exec(
      "(sleep 0.1; printf 'after-turn-only\\n' > /workspace/after-turn.txt) </dev/null >/dev/null 2>&1 &",
      { timeout: 5_000 },
    );
    assert.equal(detached.ok, true);
    await waitForSize(nodePath.join(binding.workspaceRoot, "after-turn.txt"), (size) => size > 0);

    sse.close();
    sse = undefined;
    peer.close();
    peer = undefined;
    await server.close();
    server = undefined;
    await hotEnv.cleanup();
    hotEnv = undefined;
    runFleetCli(specPath, "down");
    fleetStarted = false;
    runFleetCli(specPath, "up");
    fleetStarted = true;
    fleet = await loadFleet(specPath);
    const restartedSpec = fleet.agents[0]!;
    const restartedRoute = (await loadSessionRoutes(fleet)).get(restartedSpec.id)!;
    assert.ok(restartedRoute.generation > route.generation, "replacement must use a newer route generation");
    restoredEnv = executionEnvForSessionRoute(restartedRoute);
    const restored = await restoredEnv.exec(
      "cat /workspace/from-tool.txt; stat -c '%a' /workspace/from-tool.txt; " +
        "readlink /workspace/from-tool-link; cat '/workspace/你好.txt'; cat /workspace/after-turn.txt",
      { timeout: 10_000 },
    );
    assert.equal(restored.ok, true);
    if (restored.ok) {
      assert.equal(restored.value.exitCode, 0);
      assert.equal(restored.value.stdout, "durable-tool-bytes\n750\nfrom-tool.txt\nutf8\nafter-turn-only\n");
    }
    const restartedAuthority = openFleetAuthority(fleet);
    try {
      assert.equal(restartedAuthority.readCommittedTranscript(key).filter((entry) => entry.turnId === turnId).length, 4);
      const currentManifestId = restartedAuthority.getWorkspaceSession(key)!.currentManifestId;
      assert.notEqual(currentManifestId, null);
      assert.notEqual(
        currentManifestId,
        candidate.manifestId,
        "destroy barrier publishes a new final Workspace generation even when bytes are unchanged",
      );
      const generations = restartedAuthority.listWorkspaceCandidates(key);
      assert.equal(generations.find((item) => item.manifestId === candidate.manifestId)?.state, "ORPHANED");
      assert.equal(generations.find((item) => item.manifestId === currentManifestId)?.state, "READY");
    } finally {
      restartedAuthority.close();
    }
  } finally {
    await hotEnv?.cleanup().catch(() => undefined);
    await restoredEnv?.cleanup().catch(() => undefined);
    sse?.close();
    peer?.close();
    await server?.close().catch(() => undefined);
    if (fleetStarted) runFleetCli(specPath, "down");
    product.close();
    if (fleet) await removeFixtureState(fleet, directory);
    else fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("hard-killed Runtime and exact Docker compute restore only the committed Workspace head", { timeout: 120_000 }, async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-docker-hard-loss-"));
  const { specPath, product } = await fixture(directory);
  let fleet: Fleet | undefined;
  let fleetStarted = false;
  let runtime: HardLossRuntime | undefined;
  let restartedRuntime: HardLossRuntime | undefined;
  let sse: SseProbe | undefined;
  let env: ReturnType<typeof executionEnvForSessionRoute> | undefined;
  let restoredEnv: ReturnType<typeof executionEnvForSessionRoute> | undefined;
  let copiedLabelContainerName: string | undefined;
  try {
    // Seed auditable pending/BUILDING residue on an earlier route. Aborting the
    // mutation must orphan it, and neither normal replacement nor hard-loss restore
    // may ever adopt it as the Session Workspace head.
    runFleetCli(specPath, "up");
    fleetStarted = true;
    fleet = await loadFleet(specPath);
    const spec = fleet.agents[0]!;
    const seedRoute = (await loadSessionRoutes(fleet)).get(spec.id)!;
    const seedBinding = inspectFleetDockerWorkspaceBinding(fleet, spec, seedRoute);
    const seedAuthority = openFleetAuthority(fleet);
    let orphanManifestId: string;
    try {
      const profile = testDeploymentModelProfile("docker-hard-loss-seed");
      const assertion = product.authorizeSessionMessage(spec.agentId, spec.sessionId);
      const seed = seedAuthority.beginTurn(seedRoute, {
        modelProfileId: profile.profileId,
        modelProfileDigest: profile.profileDigest,
        turnId: `hard-loss-seed-${crypto.randomUUID()}`,
        purpose: "HARD_LOSS_NEGATIVE_CONTROL",
        ingress: { channel: "test" },
        actorAssertionId: assertion.actorAssertionId,
        leaseTtlMs: 10_000,
      });
      const pendingEntryId = `hard-loss-pending-${crypto.randomUUID()}`;
      seedAuthority.appendPendingTranscript(seed, {
        entryId: pendingEntryId,
        parentEntryId: null,
        expectedLeafId: null,
        nextLeafId: pendingEntryId,
        entry: { text: "must remain aborted" },
      });
      const bytes = Buffer.from("uncommitted candidate bytes", "utf8");
      const candidate = seedAuthority.allocateWorkspaceCandidate(seed, {
        bundleDigest: crypto.createHash("sha256").update(bytes).digest("hex"),
        bundleByteSize: bytes.byteLength,
        fileCount: 1,
        directoryCount: 0,
        baseImageDigest: seedBinding.baseImageDigest,
        claimTtlMs: 10_000,
      });
      orphanManifestId = candidate.manifestId;
      assert.equal(seedAuthority.abortMutation(seed, "HARD_LOSS_NEGATIVE_CONTROL"), true);
      assert.deepEqual(
        seedAuthority.listStagedTranscriptAudit(seedRoute)
          .filter((entry) => entry.turnId === seed.turnId)
          .map((entry) => [entry.visibility, entry.abortReason]),
        [["ABORTED", "HARD_LOSS_NEGATIVE_CONTROL"]],
      );
      assert.equal(
        seedAuthority.listWorkspaceCandidates(seedRoute)
          .find((candidateSnapshot) => candidateSnapshot.manifestId === orphanManifestId)?.state,
        "ORPHANED",
      );
    } finally {
      seedAuthority.close();
    }

    runFleetCli(specPath, "up");
    fleet = await loadFleet(specPath);
    const route = (await loadSessionRoutes(fleet)).get(spec.id)!;
    assert.ok(route.generation > seedRoute.generation);
    const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
    const activeLifecycle = openFleetAuthority(fleet);
    try {
      assert.equal(activeLifecycle.getRouteLifecycle(route.routeId)?.allocatedContainerId, binding.containerId);
    } finally {
      activeLifecycle.close();
    }

    const actorAssertion = product.authorizeSessionMessage(spec.agentId, spec.sessionId);
    runtime = await startHardLossRuntime(specPath, actorAssertion.actorAssertionId);
    sse = await SseProbe.connect({ port: runtime.panePort, controlToken: runtime.controlToken });
    const accepted = await requestJson({
      port: runtime.panePort,
      path: "/prompt",
      method: "POST",
      controlToken: runtime.controlToken,
      body: { text: "commit a file before hard loss" },
      timeoutMs: 10_000,
    });
    assert.equal(accepted.status, 202);
    const committedTurnId = (accepted.body as { readonly turnId: string }).turnId;
    const committedEvent = await sse.waitFor((event) => event.event === "turn_committed", 30_000);
    assert.equal((committedEvent.data as { readonly turnId: string }).turnId, committedTurnId);

    const key = { orgId: RIG_ORG_ID, agentId: spec.agentId, sessionId: spec.sessionId };
    const beforeLoss = openFleetAuthority(fleet);
    let committedManifestId: string;
    let committedTranscript: ReturnType<typeof beforeLoss.readCommittedTranscript>;
    try {
      const workspace = beforeLoss.getWorkspaceSession(key)!;
      assert.notEqual(workspace.currentManifestId, null);
      committedManifestId = workspace.currentManifestId!;
      committedTranscript = beforeLoss.readCommittedTranscript(key);
      assert.ok(committedTranscript.some((entry) => entry.turnId === committedTurnId));
      assert.equal(
        beforeLoss.listWorkspaceCandidates(key)
          .find((candidate) => candidate.manifestId === orphanManifestId)?.state,
        "ORPHANED",
      );
    } finally {
      beforeLoss.close();
    }

    env = executionEnvForSessionRoute(route);
    const liveOnly = await env.exec(
      "printf 'must-not-survive-hard-loss\\n' > /workspace/uncommitted-live-only.txt",
      { timeout: 5_000 },
    );
    assert.equal(liveOnly.ok, true);
    const liveOnlyHostPath = nodePath.join(binding.workspaceRoot, "uncommitted-live-only.txt");
    assert.equal(fs.readFileSync(liveOnlyHostPath, "utf8"), "must-not-survive-hard-loss\n");
    await env.cleanup();
    env = undefined;

    sse.close();
    sse = undefined;
    assertRuntimeAliveForHardKill(runtime);
    await hardKillRuntime(runtime);
    runtime = undefined;
    const removed = spawnSync("docker", ["rm", "-f", binding.containerId], { encoding: "utf8" });
    assert.equal(removed.status, 0, `${removed.stdout}${removed.stderr}`);
    await assertDockerContainerAbsent(binding.containerId, 15_000);

    // A second container can copy every discoverable route label, but it cannot copy
    // the immutable ALLOCATED receipt. It must not make the missing exact container look
    // healthy, and recovery must not delete the copied-label canary.
    copiedLabelContainerName = `agent-platform-hard-loss-copy-${crypto.randomUUID().slice(0, 8)}`;
    const copied = spawnSync("docker", [
      "run", "-d", "--name", copiedLabelContainerName,
      ...Object.entries(binding.platformLabels).flatMap(([keyName, value]) => ["--label", `${keyName}=${value}`]),
      "--entrypoint", "/bin/sh",
      IMAGE,
      "-c", "sleep 120",
    ], { encoding: "utf8" });
    assert.equal(copied.status, 0, `${copied.stdout}${copied.stderr}`);
    const copiedLabelContainerId = copied.stdout.trim();
    assert.match(copiedLabelContainerId, /^[a-f0-9]{64}$/);
    assert.notEqual(copiedLabelContainerId, binding.containerId);

    // A restarted controller classifies the absent exact route as hard loss. It
    // retires authority without entering freeze/capture, and replay is a no-op.
    const recoveryAuthority = openFleetAuthority(fleet);
    try {
      const first = await reconcileFleetHardLostCompute(fleet, recoveryAuthority);
      assert.deepEqual(first.retiredRoutes, [{
        routeId: route.routeId,
        generation: route.generation,
        sandboxInstanceId: route.sandboxInstanceId,
      }]);
      assert.equal(recoveryAuthority.getWorkspaceSession(key)!.currentManifestId, committedManifestId);
      assert.deepEqual(recoveryAuthority.readCommittedTranscript(key), committedTranscript);
      assert.equal(
        fs.readFileSync(liveOnlyHostPath, "utf8"),
        "must-not-survive-hard-loss\n",
        "hard-loss authority transition must not capture or rewrite lost live bytes",
      );
      const replay = await reconcileFleetHardLostCompute(fleet, recoveryAuthority);
      assert.deepEqual(replay.retiredRoutes, []);
      const canary = spawnSync("docker", ["inspect", "-f", "{{.State.Running}}", copiedLabelContainerId], {
        encoding: "utf8",
      });
      assert.equal(canary.status, 0, `${canary.stdout}${canary.stderr}`);
      assert.equal(canary.stdout.trim(), "true", "recovery acted on copied labels instead of the ALLOCATED container id");
    } finally {
      recoveryAuthority.close();
    }

    const removeCanary = spawnSync("docker", ["rm", "-f", copiedLabelContainerName], { encoding: "utf8" });
    assert.equal(removeCanary.status, 0, `${removeCanary.stdout}${removeCanary.stderr}`);
    copiedLabelContainerName = undefined;

    runFleetCli(specPath, "up");
    fleet = await loadFleet(specPath);
    const restoredSpec = fleet.agents[0]!;
    const restoredRoute = (await loadSessionRoutes(fleet)).get(restoredSpec.id)!;
    assert.ok(restoredRoute.generation > route.generation);
    assert.equal(fs.existsSync(binding.workspaceRoot), false, "lost generation root was not discarded");

    // Starting a fresh Runtime proves the new route/Harness can boot. Read the
    // restored bytes through its independently hydrated sandbox without creating a
    // second Turn that could hide a recovery error.
    restartedRuntime = await startHardLossRuntime(
      specPath,
      product.authorizeSessionMessage(restoredSpec.agentId, restoredSpec.sessionId).actorAssertionId,
    );
    restoredEnv = executionEnvForSessionRoute(restoredRoute);
    const restored = await restoredEnv.exec(
      "cat /workspace/committed.txt; test ! -e /workspace/uncommitted-live-only.txt",
      { timeout: 10_000 },
    );
    assert.equal(restored.ok, true);
    if (restored.ok) {
      assert.equal(restored.value.exitCode, 0);
      assert.equal(restored.value.stdout, "committed-before-hard-loss\n");
    }

    const afterRecovery = openFleetAuthority(fleet);
    try {
      assert.equal(afterRecovery.getWorkspaceSession(key)!.currentManifestId, committedManifestId);
      assert.deepEqual(afterRecovery.readCommittedTranscript(key), committedTranscript);
      const candidates = afterRecovery.listWorkspaceCandidates(key);
      assert.equal(candidates.find((candidate) => candidate.manifestId === committedManifestId)?.state, "READY");
      assert.equal(candidates.find((candidate) => candidate.manifestId === orphanManifestId)?.state, "ORPHANED");
      assert.equal(candidates.length, 2, "hard-loss recovery published an unexpected Workspace candidate");
      const database = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
      try {
        const failure = database
          .prepare("SELECT route_id, reason FROM route_compute_failures WHERE route_id = ?")
          .get(route.routeId) as { readonly route_id?: unknown; readonly reason?: unknown } | undefined;
        assert.equal(failure?.route_id, route.routeId);
        assert.match(String(failure?.reason), /discarded without capture/);
      } finally {
        database.close();
      }
    } finally {
      afterRecovery.close();
    }
  } finally {
    sse?.close();
    await env?.cleanup().catch(() => undefined);
    await restoredEnv?.cleanup().catch(() => undefined);
    if (runtime) await cleanupHardLossRuntime(runtime).catch(() => undefined);
    if (restartedRuntime) await cleanupHardLossRuntime(restartedRuntime).catch(() => undefined);
    if (copiedLabelContainerName) {
      spawnSync("docker", ["rm", "-f", copiedLabelContainerName], { encoding: "utf8" });
    }
    if (fleetStarted) runFleetCli(specPath, "down");
    product.close();
    if (fleet) await removeFixtureState(fleet, directory);
    else fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("hard-loss reconcile treats a peer's exact-route retirement as an idempotent winner", { timeout: 60_000 }, async () => {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-hard-loss-retire-race-"));
  const { specPath, product } = await fixture(directory);
  let fleet: Fleet | undefined;
  let fleetStarted = false;
  let authority: ReturnType<typeof openFleetAuthority> | undefined;
  let peer: ReturnType<typeof openFleetAuthority> | undefined;
  try {
    runFleetCli(specPath, "up");
    fleetStarted = true;
    fleet = await loadFleet(specPath);
    const spec = fleet.agents[0]!;
    const route = (await loadSessionRoutes(fleet)).get(spec.id)!;
    const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
    const removed = spawnSync("docker", ["rm", "-f", binding.containerId], { encoding: "utf8" });
    assert.equal(removed.status, 0, `${removed.stdout}${removed.stderr}`);
    await assertDockerContainerAbsent(binding.containerId, 15_000);

    authority = openFleetAuthority(fleet);
    peer = openFleetAuthority(fleet);
    assert.equal(authority.getRouteLifecycle(route.routeId)?.allocatedContainerId, binding.containerId);
    const originalRetire = authority.retireCurrentRouteAfterCommittedComputeFailure.bind(authority);
    Object.defineProperty(authority, "retireCurrentRouteAfterCommittedComputeFailure", {
      configurable: true,
      value: (...args: Parameters<typeof originalRetire>): ReturnType<typeof originalRetire> => {
        peer!.retireCurrentRouteAfterCommittedComputeFailure(...args);
        return originalRetire(...args);
      },
    });

    const receipt = await reconcileFleetHardLostCompute(fleet, authority);
    assert.deepEqual(receipt.retiredRoutes, [], "losing reconciler claimed the peer's retirement");
    assert.equal(authority.getRouteLifecycle(route.routeId)?.routeState, "RETIRED");
    assert.deepEqual((await reconcileFleetHardLostCompute(fleet, authority)).retiredRoutes, []);
    const database = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
    try {
      const row = database
        .prepare("SELECT COUNT(*) AS count FROM route_compute_failures WHERE route_id = ?")
        .get(route.routeId) as { readonly count: number };
      assert.equal(row.count, 1);
    } finally {
      database.close();
    }
  } finally {
    authority?.close();
    peer?.close();
    if (fleetStarted) runFleetCli(specPath, "down");
    product.close();
    if (fleet) await removeFixtureState(fleet, directory);
    else fs.rmSync(directory, { recursive: true, force: true });
  }
});
