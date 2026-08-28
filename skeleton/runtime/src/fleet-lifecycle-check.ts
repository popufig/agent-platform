/**
 * Executable negative controls for the rig fleet lifecycle.
 *
 * Proves four failure-prone properties against real Docker state:
 *   1. one logical (Agent, Session) cannot be declared twice;
 *   2. repeated exact `up` preserves route/container identity;
 *   3. desired-set drift fails without the old implicit-rotation behavior; and
 *   4. an unrelated legacy stable-name container is neither authority nor collision.
 */
import { spawnSync } from "node:child_process";
import * as fs from "node:fs/promises";
import * as net from "node:net";
import * as os from "node:os";
import * as nodePath from "node:path";
import {
  containerName,
  ALLOW_EPHEMERAL_FLEET_STATE_ENV,
  FLEET_STATE_ROOT_ENV,
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  fleetSandboxStorageRoot,
  loadFleet,
  loadSessionRoutes,
  openFleetAuthority,
  prepareRigFleetStateRemoval,
  SKELETON,
} from "./fleet.ts";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function docker(args: string[]): { status: number; output: string } {
  const result = spawnSync("docker", args, { encoding: "utf8" });
  return {
    status: result.status ?? -1,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`.trim(),
  };
}

function runFleet(specPath: string, command: "provision" | "up" | "down"): { status: number; output: string } {
  const childEnv = { ...process.env };
  delete childEnv[FLEET_STATE_ROOT_ENV];
  delete childEnv[ALLOW_EPHEMERAL_FLEET_STATE_ENV];
  const result = spawnSync(process.execPath, ["--import", "tsx", "src/fleet.ts", command], {
    cwd: nodePath.join(SKELETON, "runtime"),
    env: {
      ...childEnv,
      FLEET_SPEC: specPath,
      [ALLOW_EPHEMERAL_FLEET_STATE_ENV]: "1",
    },
    encoding: "utf8",
  });
  return {
    status: result.status ?? -1,
    output: `${result.stdout ?? ""}${result.stderr ?? ""}`.trim(),
  };
}

async function freePort(): Promise<number> {
  return await new Promise<number>((resolve, reject) => {
    const server = net.createServer();
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (address === null || typeof address === "string") {
        server.close();
        reject(new Error("could not allocate a TCP test port"));
        return;
      }
      server.close((error) => (error ? reject(error) : resolve(address.port)));
    });
  });
}

async function distinctPorts(count: number): Promise<number[]> {
  const ports = new Set<number>();
  while (ports.size < count) ports.add(await freePort());
  return [...ports];
}

async function main(): Promise<void> {
  const temp = await fs.mkdtemp(nodePath.join(os.tmpdir(), "agent-platform-fleet-lifecycle-"));
  const specPath = nodePath.join(temp, "fleet.json");
  const toolsDir = nodePath.join(SKELETON, "demo/kits/data/tools");
  const skillsDir = nodePath.join(SKELETON, "demo/kits/data/skills");
  const [daemonA, webA, daemonB, webB, daemonCollision, webCollision] = (await distinctPorts(6)) as [
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  const foreignName = containerName("life-collision");
  let foreignCreated = false;
  const startBlockerName = `agent-platform-start-blocker-${process.pid}`;
  let startBlockerCreated = false;

  const slot = (id: string, sessionId: string, daemonPort: number, webPort: number) => ({
    id,
    agentKey: "life-agent",
    sessionKey: sessionId,
    label: "lifecycle fixture",
    actorId: `rig:lifecycle/${id}`,
    daemonPort,
    webPort,
    toolsDir,
    skillsDir,
  });
  const writeSpec = async (agents: unknown[]) => {
    await fs.writeFile(specPath, `${JSON.stringify({ agents }, null, 2)}\n`, { mode: 0o600 });
  };

  try {
    // Loader negative control: two slot ids cannot point at one logical Session.
    await writeSpec([
      slot("life-a", "same-session", daemonA, webA),
      slot("life-b", "same-session", daemonB, webB),
    ]);
    const duplicateProvision = runFleet(specPath, "provision");
    const duplicateRejected = duplicateProvision.status !== 0 &&
      duplicateProvision.output.includes("one logical Session cannot have two writable sandboxes");
    assert(duplicateRejected, "duplicate (Agent, Session) fixture was not rejected");

    // Force failure after docker create + durable ALLOCATED but at docker start.
    // Cleanup must claim the complete prepared batch before it inspects/removes
    // compute or generation residue, return the scope to IDLE, and retry fresh.
    await writeSpec([slot("life-start-fail", "start-failure", daemonA, webA)]);
    const failureProvision = runFleet(specPath, "provision");
    assert(failureProvision.status === 0, `start-failure provision failed:\n${failureProvision.output}`);
    const blocker = docker([
      "run", "-d", "--name", startBlockerName,
      "-p", `127.0.0.1:${daemonA}:9090/tcp`,
      "--entrypoint", "/bin/sh", "agentenvd:dev", "-c", "sleep 120",
    ]);
    assert(blocker.status === 0, `could not reserve start-failure port: ${blocker.output}`);
    startBlockerCreated = true;
    const failedStart = runFleet(specPath, "up");
    assert(failedStart.status !== 0, "port-conflicted docker start unexpectedly activated");
    const failedFleet = await loadFleet(specPath);
    const failureAuthority = openFleetAuthority(failedFleet);
    let failedGeneration = 0;
    try {
      const scope = failureAuthority.getScope(fleetOwnerOf(failedFleet));
      assert(scope.state === "IDLE" && scope.currentBatchId === null, "failed start did not finish cleanup to IDLE");
      const failed = failureAuthority.listScopeRouteLifecycle(scope.scopeId)
        .find((route) => route.rigSlotId === "life-start-fail" && route.routeState === "FAILED");
      assert(failed !== undefined, "failed start lost its route tombstone");
      assert(failed.startupState === "FAILED", "failed startup did not reach terminal FAILED");
      assert(failed.allocatedContainerId !== null, "test did not reach durable ALLOCATED before start failure");
      assert(docker(["inspect", failed.allocatedContainerId]).status !== 0, "cleanup retained ALLOCATED compute");
      failedGeneration = failed.generation;
    } finally {
      failureAuthority.close();
    }
    for (const base of ["bootstrap", "workspaces"]) {
      const entries = await fs.readdir(nodePath.join(fleetSandboxStorageRoot(failedFleet), base)).catch(
        (error: NodeJS.ErrnoException) => error.code === "ENOENT" ? [] : Promise.reject(error),
      );
      assert(entries.length === 0, `failed start retained ${base} generation residue`);
    }
    docker(["rm", "-f", startBlockerName]);
    startBlockerCreated = false;
    const retry = runFleet(specPath, "up");
    assert(retry.status === 0, `fresh generation after failed start did not activate:\n${retry.output}`);
    const retryRoute = (await loadSessionRoutes(failedFleet)).get("life-start-fail")!;
    assert(retryRoute.generation > failedGeneration, "startup retry reused the failed generation");
    const retryDown = runFleet(specPath, "down");
    assert(retryDown.status === 0, `start-failure retry down failed:\n${retryDown.output}`);

    // Start two slots and prove that exact repeated up is an ensure no-op.
    await writeSpec([
      slot("life-a", "session-a", daemonA, webA),
      slot("life-b", "session-b", daemonB, webB),
    ]);
    const firstProvision = runFleet(specPath, "provision");
    assert(firstProvision.status === 0, `lifecycle product provision failed:\n${firstProvision.output}`);
    const firstUp = runFleet(specPath, "up");
    assert(firstUp.status === 0, `two-slot lifecycle fixture failed to start:\n${firstUp.output}`);
    let liveFleet = await loadFleet(specPath);
    const firstRoutes = await loadSessionRoutes(liveFleet);
    const firstA = firstRoutes.get("life-a")!;
    const firstB = firstRoutes.get("life-b")!;
    const firstAId = docker(["inspect", "-f", "{{.Id}}", firstA.containerName]).output;
    const firstBId = docker(["inspect", "-f", "{{.Id}}", firstB.containerName]).output;
    assert(firstAId.length === 64 && firstBId.length === 64, "generation-owned containers did not start");

    const ensured = runFleet(specPath, "up");
    assert(ensured.status === 0, `exact fleet ensure failed:\n${ensured.output}`);
    const ensuredRoutes = await loadSessionRoutes(liveFleet);
    assert(ensuredRoutes.get("life-a")!.routeId === firstA.routeId, "exact up rotated life-a");
    assert(ensuredRoutes.get("life-b")!.routeId === firstB.routeId, "exact up rotated life-b");
    assert(docker(["inspect", "-f", "{{.Id}}", firstA.containerName]).output === firstAId, "life-a id changed");
    assert(docker(["inspect", "-f", "{{.Id}}", firstB.containerName]).output === firstBId, "life-b id changed");

    // Removing a desired slot is drift. `up` must not capture, remove, or replace;
    // explicit operation-id rotate authority is a separate, not-yet-built dependency.
    await writeSpec([slot("life-a", "session-a", daemonA, webA)]);
    const reducedProvision = runFleet(specPath, "provision");
    assert(reducedProvision.status === 0, `reduced product provision failed:\n${reducedProvision.output}`);
    const reducedUp = runFleet(specPath, "up");
    assert(reducedUp.status !== 0, "reduced desired set used fleet up as an implicit rotation");
    assert(/explicit fleet rotate/i.test(reducedUp.output), `unexpected ACTIVE drift error:\n${reducedUp.output}`);
    assert(docker(["inspect", "-f", "{{.Id}}", firstA.containerName]).output === firstAId, "drift mutated life-a");
    assert(docker(["inspect", "-f", "{{.Id}}", firstB.containerName]).output === firstBId, "drift removed life-b");

    const stoppedOldFleet = runFleet(specPath, "down");
    assert(stoppedOldFleet.status === 0, `explicit down failed:\n${stoppedOldFleet.output}`);
    assert(docker(["inspect", firstAId]).status !== 0, "down retained life-a");
    assert(docker(["inspect", firstBId]).status !== 0, "down retained removed desired slot life-b");
    const reducedStart = runFleet(specPath, "up");
    assert(reducedStart.status === 0, `reduced IDLE fleet failed to start:\n${reducedStart.output}`);
    const reducedFleet = await loadFleet(specPath);
    const reducedRoutes = await loadSessionRoutes(reducedFleet);
    assert(reducedRoutes.size === 1 && reducedRoutes.has("life-a"), "published route set did not shrink to life-a");
    const reducedDown = runFleet(specPath, "down");
    assert(reducedDown.status === 0, `reduced fleet down failed:\n${reducedDown.output}`);

    // The legacy stable-name alias is no longer used for allocation or status. An
    // unrelated canary at that name remains untouched while a unique generation starts.
    assert(docker(["inspect", foreignName]).status !== 0, `${foreignName} already exists; refusing to touch it`);
    const foreign = docker([
      "run",
      "-d",
      "--name",
      foreignName,
      "--entrypoint",
      "/bin/sh",
      "agentenvd:dev",
      "-c",
      "sleep 120",
    ]);
    assert(foreign.status === 0, `could not start ownership canary: ${foreign.output}`);
    foreignCreated = true;
    const foreignId = docker(["inspect", "-f", "{{.Id}}", foreignName]).output;

    await writeSpec([slot("life-collision", "collision", daemonCollision, webCollision)]);
    const collisionProvision = runFleet(specPath, "provision");
    assert(collisionProvision.status === 0, `collision product provision failed:\n${collisionProvision.output}`);
    const collision = runFleet(specPath, "up");
    assert(collision.status === 0, `generation-owned startup was coupled to a legacy stable name:\n${collision.output}`);
    liveFleet = await loadFleet(specPath);
    const collisionRoute = (await loadSessionRoutes(liveFleet)).get("life-collision")!;
    assert(collisionRoute.containerName !== foreignName, "authority reused the legacy stable name");
    const after = docker(["inspect", "-f", "{{.Id}}|{{.State.Running}}", foreignName]);
    assert(after.status === 0 && after.output === `${foreignId}|true`, "fleet-up touched the unrelated canary");

    console.log("PASS  duplicate rejected; exact up ensured; drift refused; generation-owned name ignored legacy canary");
  } finally {
    runFleet(specPath, "down");
    if (startBlockerCreated) docker(["rm", "-f", startBlockerName]);
    if (foreignCreated) docker(["rm", "-f", foreignName]);
    await prepareRigFleetStateRemoval({ specPath });
    await fs.rm(nodePath.dirname(fleetAuthorityDatabasePath({ specPath })), {
      recursive: true,
      force: true,
    });
    await fs.rm(temp, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error("fleet lifecycle check failed:", error);
  process.exitCode = 1;
});
