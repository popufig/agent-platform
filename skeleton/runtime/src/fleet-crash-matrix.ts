/**
 * Process-level Fleet controller crash and negative-ordering gates.
 *
 * Every crash is an external SIGKILL delivered by this parent process after the
 * child controller durably announces one exact barrier. Exceptions are not used
 * as crash evidence.
 */
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import * as fs from "node:fs";
import * as net from "node:net";
import * as os from "node:os";
import * as nodePath from "node:path";
import {
  ALLOW_EPHEMERAL_FLEET_STATE_ENV,
  FLEET_STATE_ROOT_ENV,
  FLEET_TEST_BARRIER_POINT_ENV,
  FLEET_TEST_BARRIER_READY_ENV,
  FLEET_TEST_BARRIER_RELEASE_ENV,
  FLEET_TEST_EVENT_LOG_ENV,
  FLEET_TEST_PREPARATION_TTL_ENV,
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  loadFleet,
  loadSessionRoutes,
  openFleetAuthority,
  prepareRigFleetStateRemoval,
  SKELETON,
  type Fleet,
  type FleetTestBarrierPoint,
} from "./fleet.ts";
import {
  preparedRouteRestoreStagingRoot,
  type PreparedRouteStartupAttestationSnapshot,
} from "./control-plane-authority.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

interface CommandResult {
  readonly status: number;
  readonly output: string;
}

interface Fixture {
  readonly directory: string;
  readonly specPath: string;
  readonly daemonPort: number;
  readonly slotId: string;
  readonly sessionKey: string;
}

interface BarrierChild {
  readonly child: ChildProcess;
  readonly output: { value: string };
  readonly readyPath: string;
  readonly releasePath: string;
  readonly eventLogPath: string;
}

interface CrashObservation {
  readonly fleet: Fleet;
  readonly routeId: string;
  readonly generation: number;
  readonly containerId: string;
  readonly startup: PreparedRouteStartupAttestationSnapshot;
}

function fleetEnvironment(specPath: string, extra: NodeJS.ProcessEnv = {}): NodeJS.ProcessEnv {
  const environment = { ...process.env };
  delete environment[FLEET_STATE_ROOT_ENV];
  delete environment[ALLOW_EPHEMERAL_FLEET_STATE_ENV];
  delete environment[FLEET_TEST_BARRIER_POINT_ENV];
  delete environment[FLEET_TEST_BARRIER_READY_ENV];
  delete environment[FLEET_TEST_BARRIER_RELEASE_ENV];
  delete environment[FLEET_TEST_EVENT_LOG_ENV];
  delete environment[FLEET_TEST_PREPARATION_TTL_ENV];
  return {
    ...environment,
    FLEET_SPEC: specPath,
    [ALLOW_EPHEMERAL_FLEET_STATE_ENV]: "1",
    ...extra,
  };
}

function runFleet(
  fixture: Pick<Fixture, "specPath">,
  command: "provision" | "up" | "down" | "rotate" | "status",
  extra: NodeJS.ProcessEnv = {},
  trailingArgs: readonly string[] = [],
): CommandResult {
  const result = spawnSync(process.execPath, ["--import", "tsx", "src/fleet.ts", command, ...trailingArgs], {
    cwd: nodePath.join(SKELETON, "runtime"),
    env: fleetEnvironment(fixture.specPath, extra),
    encoding: "utf8",
    maxBuffer: 4 << 20,
  });
  return {
    status: result.status ?? -1,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`.trim(),
  };
}

async function rotateRefusalBeforeLoadScenario(): Promise<void> {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-rotate-refusal-"));
  const fixture = { specPath: nodePath.join(directory, "must-not-be-read.json") };
  try {
    const valid = runFleet(
      fixture,
      "rotate",
      {},
      ["--operation-id", "00000000-0000-4000-8000-000000000001"],
    );
    assert(
      valid.status !== 0 && /operation-id authority is not implemented/.test(valid.output) &&
        !/ENOENT|must-not-be-read/.test(valid.output),
      `valid rotate shape reached loader/materialization before refusal:\n${valid.output}`,
    );
    for (const args of [
      [] as string[],
      ["--operation-id", "00000000-0000-4000-8000-000000000001", "extra"],
      ["--operation-id", "00000000-0000-4000-8000-00000000000A"],
    ]) {
      const malformed = runFleet(fixture, "rotate", {}, args);
      assert(
        malformed.status !== 0 && /requires exactly --operation-id <canonical-lowercase-UUID>/.test(malformed.output) &&
          !/ENOENT|must-not-be-read/.test(malformed.output),
        `malformed rotate reached loader/materialization before validation:\n${malformed.output}`,
      );
    }
    assert(fs.readdirSync(directory).length === 0, "refused rotate materialized filesystem state before refusal");
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
}

function docker(args: readonly string[], check = false): CommandResult {
  const result = spawnSync("docker", [...args], { encoding: "utf8", maxBuffer: 4 << 20 });
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`.trim();
  if (check && result.status !== 0) throw new Error(`docker ${args.join(" ")} failed:\n${output}`);
  return { status: result.status ?? -1, output };
}

async function freePort(): Promise<number> {
  return await new Promise<number>((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        server.close();
        reject(new Error("could not allocate a loopback port"));
        return;
      }
      server.close((error) => error ? reject(error) : resolve(address.port));
    });
  });
}

async function createFixture(name: string): Promise<Fixture> {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), `agent-platform-fleet-crash-${name}-`));
  const specPath = nodePath.join(directory, "fleet.json");
  const daemonPort = await freePort();
  const webPort = await freePort();
  const slotId = `cr-${name}`.slice(0, 16);
  const sessionKey = `session-${name}`.slice(0, 16);
  fs.writeFileSync(specPath, `${JSON.stringify({
    agents: [{
      id: slotId,
      agentKey: `agent-${name}`.slice(0, 16),
      sessionKey,
      label: `crash matrix ${name}`,
      actorId: `rig:crash-matrix/${name}`,
      daemonPort,
      webPort,
      toolsDir: nodePath.join(SKELETON, "demo/kits/data/tools"),
      skillsDir: nodePath.join(SKELETON, "demo/kits/data/skills"),
    }],
  }, null, 2)}\n`, { mode: 0o600 });
  const fixture = { directory, specPath, daemonPort, slotId, sessionKey };
  const provisioned = runFleet(fixture, "provision");
  assert(provisioned.status === 0, `${name}: provision failed:\n${provisioned.output}`);
  return fixture;
}

async function disposeFixture(fixture: Fixture): Promise<void> {
  runFleet(fixture, "down");
  let fleet: Fleet | undefined;
  try {
    fleet = await loadFleet(fixture.specPath);
    const owner = fleetOwnerOf(fleet);
    const listed = docker(["ps", "-aq", "--no-trunc", "--filter", `label=com.agent-platform.fleet-owner=${owner}`]);
    for (const id of listed.output.split(/\s+/).filter((value) => /^[a-f0-9]{64}$/.test(value))) {
      docker(["rm", "-f", id]);
    }
    await prepareRigFleetStateRemoval({ specPath: fixture.specPath });
    fs.rmSync(nodePath.dirname(fleetAuthorityDatabasePath(fleet)), { recursive: true, force: true });
  } finally {
    fs.rmSync(fixture.directory, { recursive: true, force: true });
  }
}

function startBarrierChild(
  fixture: Fixture,
  command: "up" | "down",
  point: FleetTestBarrierPoint,
  extra: NodeJS.ProcessEnv = {},
): BarrierChild {
  const nonce = `${point.toLowerCase()}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const readyPath = nodePath.join(fixture.directory, `${nonce}.ready.json`);
  const releasePath = nodePath.join(fixture.directory, `${nonce}.release`);
  const eventLogPath = nodePath.join(fixture.directory, `${nonce}.events.jsonl`);
  const output = { value: "" };
  const child = spawn(process.execPath, ["--import", "tsx", "src/fleet.ts", command], {
    cwd: nodePath.join(SKELETON, "runtime"),
    env: fleetEnvironment(fixture.specPath, {
      ...extra,
      [FLEET_TEST_BARRIER_POINT_ENV]: point,
      [FLEET_TEST_BARRIER_READY_ENV]: readyPath,
      [FLEET_TEST_BARRIER_RELEASE_ENV]: releasePath,
      [FLEET_TEST_EVENT_LOG_ENV]: eventLogPath,
    }),
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stdout?.setEncoding("utf8");
  child.stderr?.setEncoding("utf8");
  child.stdout?.on("data", (chunk: string) => { output.value += chunk; });
  child.stderr?.on("data", (chunk: string) => { output.value += chunk; });
  return { child, output, readyPath, releasePath, eventLogPath };
}

async function waitForBarrier(barrier: BarrierChild, timeoutMs = 30_000): Promise<Record<string, unknown>> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    try {
      return JSON.parse(fs.readFileSync(barrier.readyPath, "utf8")) as Record<string, unknown>;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    if (barrier.child.exitCode !== null || barrier.child.signalCode !== null) {
      throw new Error(`Fleet child exited before barrier:\n${barrier.output.value}`);
    }
    if (Date.now() >= deadline) {
      barrier.child.kill("SIGKILL");
      throw new Error(`Fleet child did not reach barrier:\n${barrier.output.value}`);
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 20));
  }
}

async function waitForExit(barrier: BarrierChild, timeoutMs = 30_000): Promise<{
  readonly code: number | null;
  readonly signal: NodeJS.Signals | null;
}> {
  if (barrier.child.exitCode !== null || barrier.child.signalCode !== null) {
    return { code: barrier.child.exitCode, signal: barrier.child.signalCode };
  }
  return await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      barrier.child.kill("SIGKILL");
      reject(new Error(`Fleet child did not exit:\n${barrier.output.value}`));
    }, timeoutMs);
    barrier.child.once("exit", (code, signal) => {
      clearTimeout(timer);
      resolve({ code, signal });
    });
    barrier.child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
  });
}

async function hardKillAtBarrier(barrier: BarrierChild): Promise<void> {
  assert(barrier.child.kill("SIGKILL"), `could not SIGKILL Fleet child:\n${barrier.output.value}`);
  const exit = await waitForExit(barrier);
  assert(exit.code === null && exit.signal === "SIGKILL", `Fleet child was not hard-killed: ${JSON.stringify(exit)}`);
}

async function releaseBarrier(barrier: BarrierChild): Promise<CommandResult> {
  fs.writeFileSync(barrier.releasePath, "release\n", { flag: "wx", mode: 0o600 });
  const exit = await waitForExit(barrier);
  return { status: exit.code ?? -1, output: barrier.output.value.trim() };
}

function readEvents(path: string): Array<{ readonly kind: string; readonly [key: string]: unknown }> {
  if (!fs.existsSync(path)) return [];
  return fs.readFileSync(path, "utf8").trim().split("\n").filter(Boolean)
    .map((line) => JSON.parse(line) as { readonly kind: string; readonly [key: string]: unknown });
}

function isRouteTargetingDockerCommand(
  event: { readonly kind: string; readonly [key: string]: unknown },
  observation: CrashObservation,
): boolean {
  if (event.kind !== "DOCKER_COMMAND" || !Array.isArray(event.args)) return false;
  const args = event.args.map(String);
  const exactIdentities = [
    observation.containerId,
    observation.startup.containerName,
    observation.routeId,
  ];
  return args.some((value) => exactIdentities.some((identity) =>
    value === identity || value.endsWith(`=${identity}`)
  ));
}

function markerContainerId(marker: Record<string, unknown>): string {
  if (typeof marker.containerId === "string") return marker.containerId;
  const routes = marker.routes;
  if (Array.isArray(routes) && typeof (routes[0] as { containerId?: unknown } | undefined)?.containerId === "string") {
    return (routes[0] as { containerId: string }).containerId;
  }
  throw new Error(`barrier marker lacks an immutable container id: ${JSON.stringify(marker)}`);
}

async function crashAtStartupPoint(
  fixture: Fixture,
  point: FleetTestBarrierPoint,
  expectedStartupState: "INTENDED" | "ALLOCATED" | "HEALTHY",
  extra: NodeJS.ProcessEnv = {},
): Promise<CrashObservation> {
  const barrier = startBarrierChild(fixture, "up", point, extra);
  const marker = await waitForBarrier(barrier);
  const containerId = markerContainerId(marker);
  const fleet = await loadFleet(fixture.specPath);
  const authority = openFleetAuthority(fleet);
  try {
    const scope = authority.getScope(fleetOwnerOf(fleet));
    assert(scope.state === "PREPARING" && scope.currentBatchId !== null, `${point}: scope is not PREPARING`);
    const route = authority.listScopeRouteLifecycle(scope.scopeId)
      .find((candidate) => candidate.batchId === scope.currentBatchId);
    assert(route !== undefined, `${point}: prepared route is missing`);
    assert(route.startupState === expectedStartupState, `${point}: got startup ${route.startupState}`);
    const startup = authority.getPreparedRouteStartupAttestation(route.routeId);
    assert(startup !== null, `${point}: startup attestation is missing`);
    if (expectedStartupState === "INTENDED") {
      assert(route.allocatedContainerId === null && startup.containerId === null, `${point}: pre-ALLOCATED state has an id`);
    } else {
      assert(route.allocatedContainerId === containerId, `${point}: ALLOCATED id differs from barrier id`);
    }
    await hardKillAtBarrier(barrier);
    return {
      fleet,
      routeId: route.routeId,
      generation: route.generation,
      containerId,
      startup,
    };
  } finally {
    authority.close();
  }
}

function assertContainerExists(containerId: string): void {
  const inspected = docker(["container", "inspect", "-f", "{{.Id}}", containerId]);
  assert(inspected.status === 0 && inspected.output === containerId, `container ${containerId} is not exact and present`);
}

function assertContainerAbsent(containerId: string): void {
  const inspected = docker(["container", "inspect", containerId]);
  assert(inspected.status !== 0 && inspected.output.includes(containerId), `container ${containerId} was not absent`);
}

function assertRouteCleanupFinished(observation: CrashObservation): void {
  const authority = openFleetAuthority(observation.fleet);
  try {
    const scope = authority.getScope(fleetOwnerOf(observation.fleet));
    assert(scope.state === "IDLE" && scope.currentBatchId === null, "startup cleanup did not return scope to IDLE");
    const route = authority.getRouteLifecycle(observation.routeId);
    assert(route?.routeState === "FAILED" && route.startupState === "FAILED", "startup tombstone is not FAILED");
  } finally {
    authority.close();
  }
  assertContainerAbsent(observation.containerId);
  for (const path of [
    observation.startup.bootstrapRef,
    observation.startup.workspaceMountSource,
    preparedRouteRestoreStagingRoot(observation.startup.workspaceMountSource),
  ]) {
    assert(!fs.existsSync(path), `startup cleanup retained generation residue ${path}`);
  }
}

async function assertFreshStart(fixture: Fixture, priorGeneration: number): Promise<void> {
  const started = runFleet(fixture, "up");
  assert(started.status === 0, `fresh startup failed:\n${started.output}`);
  const fleet = await loadFleet(fixture.specPath);
  const route = (await loadSessionRoutes(fleet)).get(fixture.slotId);
  assert(route !== undefined && route.generation > priorGeneration, "fresh startup reused the crashed generation");
}

function parseStartupProgress(output: string): {
  readonly scopeId: string;
  readonly batchId: string;
  readonly prepareExpiresAtMs: number;
  readonly databaseNowMs: number;
} {
  const match = /authority-detail=(\{[^\n]+\})/.exec(output);
  assert(match !== null, `STARTUP_IN_PROGRESS omitted structured authority detail:\n${output}`);
  const detail = JSON.parse(match[1]!) as Record<string, unknown>;
  assert(
    Object.keys(detail).sort().join(",") === "batchId,databaseNowMs,prepareExpiresAtMs,scopeId",
    `unexpected STARTUP_IN_PROGRESS detail shape: ${JSON.stringify(detail)}`,
  );
  assert(
    typeof detail.scopeId === "string" && typeof detail.batchId === "string" &&
    typeof detail.prepareExpiresAtMs === "number" && typeof detail.databaseNowMs === "number",
    "STARTUP_IN_PROGRESS detail has invalid values",
  );
  return detail as ReturnType<typeof parseStartupProgress>;
}

function createExactStoppedOrphan(startup: PreparedRouteStartupAttestationSnapshot): string {
  fs.mkdirSync(startup.bootstrapRef, { recursive: true, mode: 0o700 });
  fs.chmodSync(startup.bootstrapRef, 0o700);
  fs.mkdirSync(startup.workspaceMountSource, { recursive: true, mode: 0o700 });
  fs.chmodSync(startup.workspaceMountSource, 0o700);
  const labels = Object.entries(startup.labelSet).sort(([left], [right]) => left.localeCompare(right))
    .flatMap(([key, value]) => ["--label", `${key}=${value}`]);
  const mounts = startup.bindMounts.flatMap((mount) => [
    "--mount",
    `type=bind,source=${mount.source},target=${mount.destination}${mount.mode === "ro" ? ",readonly" : ""}`,
  ]);
  const created = docker([
    "create",
    "--name",
    startup.containerName,
    ...labels,
    "-p",
    `${startup.hostIp}:${startup.hostPort}:${startup.guestPort}/tcp`,
    ...mounts,
    `sha256:${startup.baseImageDigest}`,
    "/bin/true",
  ], true);
  assert(/^[a-f0-9]{64}$/.test(created.output), `orphan create returned invalid id: ${created.output}`);
  return created.output;
}

async function createBeforeAllocatedScenario(): Promise<void> {
  const fixture = await createFixture("create");
  try {
    const crashed = await crashAtStartupPoint(
      fixture,
      "AFTER_DOCKER_CREATE_BEFORE_ALLOCATED",
      "INTENDED",
    );
    assertContainerExists(crashed.containerId);
    const refused = runFleet(fixture, "up");
    assert(refused.status !== 0 && refused.output.includes("STARTUP_IN_PROGRESS"), `live PREPARING up mutated:\n${refused.output}`);
    parseStartupProgress(refused.output);
    assertContainerExists(crashed.containerId);

    const cleanupBarrier = startBarrierChild(fixture, "down", "BEFORE_PREPARED_CLEANUP_EXTERNAL_WORK");
    const cleanupMarker = await waitForBarrier(cleanupBarrier);
    const recoveryOperationId = String(cleanupMarker.recoveryOperationId);
    const authority = openFleetAuthority(crashed.fleet);
    try {
      const cleanup = authority.getPreparedRouteStartupCleanup(recoveryOperationId);
      assert(cleanup?.state === "RUNNING", "cleanup intent was not durably RUNNING at external-work barrier");
      assert(cleanup.immutableInputDigest === cleanupMarker.immutableInputDigest, "cleanup barrier digest changed");
    } finally {
      authority.close();
    }
    assertContainerExists(crashed.containerId);
    const preReleaseEvents = readEvents(cleanupBarrier.eventLogPath);
    const intentIndex = preReleaseEvents.findIndex((event) => event.kind === "PREPARED_CLEANUP_INTENT_DURABLE");
    assert(intentIndex >= 0, "cleanup event log omitted durable intent");
    assert(
      !preReleaseEvents.some((event) => isRouteTargetingDockerCommand(event, crashed)),
      "route-targeting Docker command happened before durable cleanup intent release",
    );
    const down = await releaseBarrier(cleanupBarrier);
    assert(down.status === 0, `trusted down cleanup failed:\n${down.output}`);
    const completedEvents = readEvents(cleanupBarrier.eventLogPath);
    const releaseIndex = completedEvents.findIndex((event) =>
      event.kind === "BARRIER_RELEASED" && event.point === "BEFORE_PREPARED_CLEANUP_EXTERNAL_WORK"
    );
    const firstRouteDockerIndex = completedEvents.findIndex((event) =>
      isRouteTargetingDockerCommand(event, crashed)
    );
    assert(
      intentIndex < releaseIndex && releaseIndex < firstRouteDockerIndex,
      `cleanup ordering was not intent -> release -> first route Docker work: ${JSON.stringify(completedEvents)}`,
    );
    assertRouteCleanupFinished(crashed);

    // A delayed controller may create exact compute after terminal cleanup. Kill
    // the orphan reaper after rm/absence proof and prove its BOUND record resumes.
    const orphanId = createExactStoppedOrphan(crashed.startup);
    const orphanBarrier = startBarrierChild(fixture, "up", "AFTER_ORPHAN_REMOVE_BEFORE_FINISH");
    const orphanMarker = await waitForBarrier(orphanBarrier);
    assert(String(orphanMarker.containerId) === orphanId, "orphan barrier bound a different container");
    assertContainerAbsent(orphanId);
    const orphanAuthority = openFleetAuthority(crashed.fleet);
    try {
      const recovery = orphanAuthority.getStartupOrphanRecovery(String(orphanMarker.recoveryOperationId));
      assert(recovery?.state === "BOUND", "orphan recovery was not crash-resumable BOUND authority");
    } finally {
      orphanAuthority.close();
    }
    await hardKillAtBarrier(orphanBarrier);
    const replacementOrphanId = createExactStoppedOrphan(crashed.startup);
    assert(replacementOrphanId !== orphanId, "late zombie reused an immutable Docker id");
    await assertFreshStart(fixture, crashed.generation);
    const recoveredAuthority = openFleetAuthority(crashed.fleet);
    try {
      const recoveries = recoveredAuthority.listStartupOrphanRecoveries(crashed.routeId);
      assert(recoveries.length === 2, `late replacement zombie lacked a distinct recovery: ${JSON.stringify(recoveries)}`);
      assert(
        recoveries.map((recovery) => recovery.observedContainerId).sort().join(",") ===
          [orphanId, replacementOrphanId].sort().join(","),
        "startup orphan recovery rebound the wrong immutable container ids",
      );
      assert(
        recoveries.every((recovery) => recovery.state === "ABSENT" || recovery.state === "REMOVED"),
        "startup orphan recovery did not terminalize both immutable ids",
      );
    } finally {
      recoveredAuthority.close();
    }
    assertContainerAbsent(replacementOrphanId);
    const firstDown = runFleet(fixture, "down");
    assert(
      firstDown.status === 0 && /retired 1 current ACTIVE\/DRAINING route/.test(firstDown.output),
      firstDown.output,
    );
    const repeatedDown = runFleet(fixture, "down");
    assert(
      repeatedDown.status === 0 && /retired 0 current ACTIVE\/DRAINING route/.test(repeatedDown.output),
      repeatedDown.output,
    );
  } finally {
    await disposeFixture(fixture);
  }
}

async function startedBeforeHealthScenario(): Promise<void> {
  const fixture = await createFixture("started");
  try {
    const crashed = await crashAtStartupPoint(
      fixture,
      "AFTER_DOCKER_START_BEFORE_HEALTH",
      "ALLOCATED",
      { [FLEET_TEST_PREPARATION_TTL_ENV]: "4000" },
    );
    const running = docker(["inspect", "-f", "{{.State.Running}}", crashed.containerId]);
    assert(running.status === 0 && running.output === "true", "started-before-Health crash did not leave running compute");
    const refused = runFleet(fixture, "up");
    assert(refused.status !== 0 && refused.output.includes("STARTUP_IN_PROGRESS"), refused.output);
    const progress = parseStartupProgress(refused.output);
    assertContainerExists(crashed.containerId);
    const remaining = progress.prepareExpiresAtMs - progress.databaseNowMs;
    assert(remaining > 0 && remaining <= 4_000, `invalid database-time remaining TTL ${remaining}`);
    await new Promise<void>((resolve) => setTimeout(resolve, remaining + 150));
    const recovered = runFleet(fixture, "up");
    assert(recovered.status === 0, `database-expiry recovery/fresh startup failed:\n${recovered.output}`);
    assertContainerAbsent(crashed.containerId);
    const route = (await loadSessionRoutes(crashed.fleet)).get(fixture.slotId)!;
    assert(route.generation > crashed.generation, "database-expiry recovery reused the ALLOCATED generation");
    const down = runFleet(fixture, "down");
    assert(down.status === 0, down.output);
  } finally {
    await disposeFixture(fixture);
  }
}

async function healthBeforeInspectCrashScenario(): Promise<void> {
  const fixture = await createFixture("healthcrash");
  try {
    const crashed = await crashAtStartupPoint(
      fixture,
      "AFTER_AUTHENTICATED_HEALTH_BEFORE_INSPECT",
      "ALLOCATED",
    );
    const refused = runFleet(fixture, "up");
    assert(refused.status !== 0 && refused.output.includes("STARTUP_IN_PROGRESS"), refused.output);
    const down = runFleet(fixture, "down");
    assert(down.status === 0, down.output);
    assertRouteCleanupFinished(crashed);
    await assertFreshStart(fixture, crashed.generation);
    assert(runFleet(fixture, "down").status === 0, "fresh Health-crash route did not drain");
  } finally {
    await disposeFixture(fixture);
  }
}

async function healthTamperScenario(): Promise<void> {
  const fixture = await createFixture("tamper");
  try {
    const barrier = startBarrierChild(fixture, "up", "AFTER_AUTHENTICATED_HEALTH_BEFORE_INSPECT");
    const marker = await waitForBarrier(barrier);
    const containerId = markerContainerId(marker);
    docker(["stop", "--time", "1", containerId], true);
    const stopped = docker(["inspect", "-f", "{{.State.Running}}", containerId], true);
    assert(stopped.output === "false", "post-Health tamper did not stop the exact immutable container");
    const result = await releaseBarrier(barrier);
    assert(result.status !== 0, "post-Health stopped binding incorrectly reached HEALTHY/ACTIVE");
    const events = readEvents(barrier.eventLogPath);
    const healthIndex = events.findIndex((event) => event.kind === "HEALTH_AUTHENTICATED");
    const barrierIndex = events.findIndex((event) => event.kind === "BARRIER_REACHED");
    const postHealthInspect = events.findIndex((event, index) =>
      index > barrierIndex && event.kind === "DOCKER_COMMAND" &&
      Array.isArray(event.args) && event.args.includes(containerId));
    assert(healthIndex >= 0 && healthIndex < barrierIndex && barrierIndex < postHealthInspect, "Health/inspect order was not recorded exactly");
    const fleet = await loadFleet(fixture.specPath);
    const authority = openFleetAuthority(fleet);
    let failedGeneration = 0;
    try {
      const scope = authority.getScope(fleetOwnerOf(fleet));
      assert(scope.state === "IDLE", "post-Health tamper did not finish owner cleanup");
      const failed = authority.listScopeRouteLifecycle(scope.scopeId).find((route) => route.routeState === "FAILED");
      assert(failed?.startupState === "FAILED", "post-Health tamper produced no FAILED tombstone");
      failedGeneration = failed.generation;
    } finally {
      authority.close();
    }
    assertContainerAbsent(containerId);
    await assertFreshStart(fixture, failedGeneration);
    assert(runFleet(fixture, "down").status === 0, "fresh tamper-recovery route did not drain");
  } finally {
    await disposeFixture(fixture);
  }
}

async function healthyBeforeActivationScenario(): Promise<void> {
  const fixture = await createFixture("healthy");
  try {
    const crashed = await crashAtStartupPoint(
      fixture,
      "AFTER_HEALTHY_BEFORE_ACTIVATION",
      "HEALTHY",
    );
    const refused = runFleet(fixture, "up");
    assert(refused.status !== 0 && refused.output.includes("STARTUP_IN_PROGRESS"), refused.output);
    const down = runFleet(fixture, "down");
    assert(down.status === 0, down.output);
    assertRouteCleanupFinished(crashed);
    await assertFreshStart(fixture, crashed.generation);
    assert(runFleet(fixture, "down").status === 0, "fresh HEALTHY-crash route did not drain");
  } finally {
    await disposeFixture(fixture);
  }
}

function authoritySnapshot(fleet: Fleet): string {
  const authority = openFleetAuthority(fleet);
  try {
    const scope = authority.getScope(fleetOwnerOf(fleet));
    const routes = authority.listScopeRouteLifecycle(scope.scopeId);
    return JSON.stringify({
      scope,
      routes,
      startups: routes.map((route) => authority.getPreparedRouteStartupAttestation(route.routeId)),
    });
  } finally {
    authority.close();
  }
}

function allocatedContainerId(fleet: Fleet, routeId: string): string {
  const authority = openFleetAuthority(fleet);
  try {
    const lifecycle = authority.getRouteLifecycle(routeId);
    assert(lifecycle !== null, `route ${routeId}: lifecycle is missing`);
    assert(
      lifecycle.allocatedContainerId !== null,
      `route ${routeId}: immutable allocated container id is missing`,
    );
    return lifecycle.allocatedContainerId;
  } finally {
    authority.close();
  }
}

function assertNoRouteDockerInspect(eventLogPath: string, containerId: string, containerName: string): void {
  const inspected = readEvents(eventLogPath).filter((event) => {
    if (event.kind !== "DOCKER_COMMAND" || !Array.isArray(event.args)) return false;
    const args = event.args.map(String);
    return args.includes(containerId) || args.includes(containerName);
  });
  assert(inspected.length === 0, `unhealthy ACTIVE ensure inspected route Docker state: ${JSON.stringify(inspected)}`);
}

async function listenUnhealthy(port: number): Promise<net.Server> {
  const server = net.createServer((socket) => socket.end("not-grpc"));
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => resolve());
  });
  return server;
}

async function closeServer(server: net.Server): Promise<void> {
  await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
}

async function activeNegativeAndDrainLossScenario(): Promise<void> {
  const fixture = await createFixture("active");
  let unhealthyServer: net.Server | undefined;
  try {
    const started = runFleet(fixture, "up");
    assert(started.status === 0, started.output);
    const fleet = await loadFleet(fixture.specPath);
    let route = (await loadSessionRoutes(fleet)).get(fixture.slotId)!;
    let containerId = allocatedContainerId(fleet, route.routeId);

    // Establish a real committed Workspace manifest before either hard-loss
    // path. Only this canary may survive later compute disappearance.
    fs.writeFileSync(nodePath.join(route.workspaceMountSource, "committed.txt"), "durably committed\n");
    const committedDown = runFleet(fixture, "down");
    assert(committedDown.status === 0, `could not commit baseline Workspace:\n${committedDown.output}`);
    const committedUp = runFleet(fixture, "up");
    assert(committedUp.status === 0, `could not restore baseline Workspace:\n${committedUp.output}`);
    route = (await loadSessionRoutes(fleet)).get(fixture.slotId)!;
    containerId = allocatedContainerId(fleet, route.routeId);
    assert(
      fs.readFileSync(nodePath.join(route.workspaceMountSource, "committed.txt"), "utf8") === "durably committed\n",
      "baseline committed canary did not restore",
    );

    const before = authoritySnapshot(fleet);
    docker(["stop", "--time", "1", route.containerName], true);

    const unreachableLog = nodePath.join(fixture.directory, "active-unreachable.events.jsonl");
    const unreachable = runFleet(fixture, "up", { [FLEET_TEST_EVENT_LOG_ENV]: unreachableLog });
    assert(unreachable.status !== 0, "unreachable ACTIVE route was accepted as ensure");
    assert(authoritySnapshot(fleet) === before, "unreachable ACTIVE ensure mutated authority");
    assertContainerExists(containerId);
    assertNoRouteDockerInspect(unreachableLog, containerId, route.containerName);

    unhealthyServer = await listenUnhealthy(fixture.daemonPort);
    const unhealthyLog = nodePath.join(fixture.directory, "active-unhealthy.events.jsonl");
    const unhealthy = runFleet(fixture, "up", { [FLEET_TEST_EVENT_LOG_ENV]: unhealthyLog });
    assert(unhealthy.status !== 0, "reachable unhealthy ACTIVE route was accepted as ensure");
    assert(authoritySnapshot(fleet) === before, "unhealthy ACTIVE ensure mutated authority");
    assertNoRouteDockerInspect(unhealthyLog, containerId, route.containerName);
    await closeServer(unhealthyServer);
    unhealthyServer = undefined;

    // The bootstrap token is one-shot, so a stopped container is intentionally
    // not restartable. Remove that exact unhealthy compute, retire it through the
    // committed-hard-loss path, then continue on a fresh restored generation.
    docker(["rm", "-f", containerId], true);
    const retiredUnhealthy = runFleet(fixture, "down");
    assert(retiredUnhealthy.status === 0, retiredUnhealthy.output);
    const freshAfterNegative = runFleet(fixture, "up");
    assert(freshAfterNegative.status === 0, freshAfterNegative.output);
    route = (await loadSessionRoutes(fleet)).get(fixture.slotId)!;
    containerId = allocatedContainerId(fleet, route.routeId);
    assert(
      fs.readFileSync(nodePath.join(route.workspaceMountSource, "committed.txt"), "utf8") === "durably committed\n",
      "ACTIVE negative cleanup did not preserve committed Workspace head",
    );
    fs.writeFileSync(nodePath.join(route.workspaceMountSource, "live-only-before-bind.txt"), "must be discarded\n");

    // Compute disappears immediately after scope DRAINING, before bind/freeze or
    // capture. The controller may classify loss but may not traverse host bytes.
    const drainBarrier = startBarrierChild(fixture, "down", "AFTER_SCOPE_DRAIN_BEFORE_ROUTE_BIND");
    await waitForBarrier(drainBarrier);
    docker(["rm", "-f", containerId], true);
    const drained = await releaseBarrier(drainBarrier);
    assert(drained.status === 0, `DRAINING missing-compute recovery failed:\n${drained.output}`);
    assert(
      /retired 1 current ACTIVE\/DRAINING route/.test(drained.output),
      `down summary count was wrong:\n${drained.output}`,
    );
    const repeated = runFleet(fixture, "down");
    assert(
      repeated.status === 0 && /retired 0 current ACTIVE\/DRAINING route/.test(repeated.output),
      repeated.output,
    );

    const restored = runFleet(fixture, "up");
    assert(restored.status === 0, `committed Workspace did not restore after pre-bind loss:\n${restored.output}`);
    route = (await loadSessionRoutes(fleet)).get(fixture.slotId)!;
    containerId = allocatedContainerId(fleet, route.routeId);
    assert(
      fs.readFileSync(nodePath.join(route.workspaceMountSource, "committed.txt"), "utf8") === "durably committed\n",
      "pre-bind loss did not retain the committed Workspace manifest",
    );
    assert(
      !fs.existsSync(nodePath.join(route.workspaceMountSource, "live-only-before-bind.txt")),
      "pre-bind compute loss captured live-only host bytes",
    );

    // Now crash the actual controller after both the eviction mutation and its
    // Workspace operation are durable RUNNING, but before traversal begins.
    fs.writeFileSync(nodePath.join(route.workspaceMountSource, "live-only-running-capture.txt"), "must be discarded\n");
    const captureBarrier = startBarrierChild(
      fixture,
      "down",
      "AFTER_DRAIN_CAPTURE_RUNNING_BEFORE_TRAVERSAL",
    );
    const captureMarker = await waitForBarrier(captureBarrier);
    assert(String(captureMarker.containerId) === containerId, "capture crash barrier named different compute");
    let runningMutationId: string;
    let committedManifestId: string | null;
    let candidateCount: number;
    const barrierAuthority = openFleetAuthority(fleet);
    try {
      const execution = barrierAuthority.getSessionExecution(route)!;
      assert(execution.runningTurnId !== null, "capture crash barrier lacks RUNNING mutation");
      runningMutationId = execution.runningTurnId;
      committedManifestId = execution.workspaceManifestId;
      candidateCount = barrierAuthority.listWorkspaceCandidates(route).length;
      const operation = barrierAuthority.listWorkspaceOperations(route)
        .find((candidate) => candidate.mutationId === runningMutationId);
      assert(
        operation?.state === "RUNNING" && operation.kind === "CAPTURE" &&
          operation.retirementId === String(captureMarker.retirementId),
        "capture operation was not durably RUNNING at crash barrier",
      );
      const retirement = barrierAuthority.getScopeDrain(route.scopeId)?.routes
        .find((candidate) => candidate.retirementId === String(captureMarker.retirementId));
      assert(retirement?.state === "FROZEN", "crash-left capture did not own exact FROZEN retirement");
    } finally {
      barrierAuthority.close();
    }
    await hardKillAtBarrier(captureBarrier);
    assert(
      !readEvents(captureBarrier.eventLogPath).some((event) => event.kind === "DRAIN_CAPTURE_TRAVERSAL_BEGIN"),
      "capture traversed Workspace before the external SIGKILL barrier",
    );
    docker(["rm", "-f", containerId], true);
    const recoveryLog = nodePath.join(fixture.directory, "drain-capture-recovery.events.jsonl");
    const recoveredDown = runFleet(fixture, "down", { [FLEET_TEST_EVENT_LOG_ENV]: recoveryLog });
    assert(recoveredDown.status === 0, `crash-left DRAINING capture recovery failed:\n${recoveredDown.output}`);
    assert(/retired 1 current ACTIVE\/DRAINING route/.test(recoveredDown.output), recoveredDown.output);
    const recoveryEvents = readEvents(recoveryLog);
    const recoveryIndex = recoveryEvents.findIndex((event) => event.kind === "DRAINING_CAPTURE_RECOVERY_DURABLE");
    const lossIndex = recoveryEvents.findIndex((event) => event.kind === "COMPUTE_LOST_DURABLE");
    assert(
      recoveryIndex >= 0 && lossIndex > recoveryIndex &&
        !recoveryEvents.some((event) => event.kind === "DRAIN_CAPTURE_TRAVERSAL_BEGIN"),
      `RUNNING capture was not recovered before no-capture loss: ${JSON.stringify(recoveryEvents)}`,
    );
    const recoveredAuthority = openFleetAuthority(fleet);
    try {
      const execution = recoveredAuthority.getSessionExecution(route)!;
      assert(execution.runningTurnId === null, "crash-left eviction mutation remained RUNNING");
      assert(execution.workspaceManifestId === committedManifestId, "compute loss changed committed Workspace head");
      assert(
        recoveredAuthority.listWorkspaceCandidates(route).length === candidateCount,
        "compute-loss recovery allocated a Workspace candidate",
      );
      const operation = recoveredAuthority.listWorkspaceOperations(route)
        .find((candidate) => candidate.mutationId === runningMutationId);
      assert(
        operation?.state === "ABORTED" && operation.errorCode === "CONTROLLER_CRASH_RECOVERY",
        "crash-left capture operation lacks trusted abort receipt",
      );
      const retirement = recoveredAuthority.getScopeDrain(route.scopeId)?.routes
        .find((candidate) => candidate.retirementId === String(captureMarker.retirementId));
      assert(
        retirement?.state === "CLEANED" && retirement.outcome === "COMPUTE_LOST" &&
          retirement.capturedManifestId === null && retirement.computeLostServicePrincipalId !== null &&
          retirement.computeLostTraceId !== null && retirement.computeLostInputDigest !== null,
        "DRAINING compute loss lacks attributed immutable no-capture outcome",
      );
    } finally {
      recoveredAuthority.close();
    }
    const repeatRecoveredDown = runFleet(fixture, "down");
    assert(
      repeatRecoveredDown.status === 0 &&
        /retired 0 current ACTIVE\/DRAINING route/.test(repeatRecoveredDown.output),
      repeatRecoveredDown.output,
    );

    const restoredAfterCaptureCrash = runFleet(fixture, "up");
    assert(restoredAfterCaptureCrash.status === 0, restoredAfterCaptureCrash.output);
    route = (await loadSessionRoutes(fleet)).get(fixture.slotId)!;
    containerId = allocatedContainerId(fleet, route.routeId);
    assert(
      fs.readFileSync(nodePath.join(route.workspaceMountSource, "committed.txt"), "utf8") === "durably committed\n",
      "RUNNING-capture hard loss did not restore the prior committed manifest",
    );
    assert(
      !fs.existsSync(nodePath.join(route.workspaceMountSource, "live-only-running-capture.txt")),
      "RUNNING-capture hard loss persisted live-only bytes",
    );
    const status = runFleet(fixture, "status");
    assert(status.status === 0 && status.output.includes(`container-id ${containerId}`), status.output);
    assert(runFleet(fixture, "down").status === 0, "restored DRAINING-loss route did not drain");
  } finally {
    if (unhealthyServer !== undefined) await closeServer(unhealthyServer).catch(() => undefined);
    await disposeFixture(fixture);
  }
}

async function main(): Promise<void> {
  await rotateRefusalBeforeLoadScenario();
  await createBeforeAllocatedScenario();
  await startedBeforeHealthScenario();
  await healthBeforeInspectCrashScenario();
  await healthTamperScenario();
  await healthyBeforeActivationScenario();
  await activeNegativeAndDrainLossScenario();
  console.log(
    "PASS  four SIGKILL startup windows; durable cleanup ordering; Health-before-inspect; " +
      "ACTIVE no-mutation negatives; multi-id orphan resume; DRAINING no-capture hard-loss recovery",
  );
}

main().catch((error) => {
  console.error("fleet crash matrix failed:", error);
  process.exitCode = 1;
});
