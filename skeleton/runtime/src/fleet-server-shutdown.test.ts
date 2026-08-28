import assert from "node:assert/strict";
import { fork, spawn } from "node:child_process";
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as net from "node:net";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { CONTROL_TOKEN_HEADER } from "./control-auth.ts";
import {
  type MutationLease,
  type MutationStatus,
} from "./control-plane-authority.ts";
import {
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  inspectFleetDockerWorkspaceBinding,
  loadFleet,
  prepareRigFleetStateRemoval,
  loadSessionRoutes,
  openFleetAuthority,
  type Fleet,
  type SessionRoute,
  writeRigFleetProductBindings,
} from "./fleet.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import { executionEnvForSessionRoute } from "./session-route-env.ts";
import { assertCurrentWebDockerRouteBinding } from "./web-docker-route-binding.ts";

const TEST_MODEL_PROFILE = Object.freeze({
  modelProfileId: "test-model-profile-v1",
  modelProfileDigest: "5".repeat(64),
});

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));
const RUNTIME = nodePath.resolve(HERE, "..");
const FLEET_CLI = nodePath.join(HERE, "fleet.ts");
const SHUTDOWN_CHILD = nodePath.join(HERE, "fleet-server-shutdown-child.ts");

interface MutationRow {
  readonly turnId: string;
  readonly status: MutationStatus;
  readonly abortReason: string | null;
  readonly expiresAtMs: number;
}

type ChildMessage =
  | { readonly type: "ready"; readonly panePort: number; readonly controlToken: string }
  | { readonly type: "provider_started" }
  | { readonly type: "shutdown_linearized"; readonly status: string; readonly abortReason: string | null }
  | { readonly type: "shutdown_complete" }
  | { readonly type: "fatal"; readonly message: string };

interface FleetFixture {
  readonly directory: string;
  readonly specPath: string;
  readonly fleet: Fleet;
  readonly slotId: string;
  readonly key: { readonly orgId: string; readonly agentId: string; readonly sessionId: string };
  readonly product: ExplicitRigProductBootstrap;
}

function listen(server: net.Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
}

function close(server: net.Server): Promise<void> {
  if (!server.listening) return Promise.resolve();
  return new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
}

async function reserveTwoPorts(): Promise<readonly [number, number]> {
  const first = net.createServer();
  const second = net.createServer();
  try {
    await Promise.all([listen(first), listen(second)]);
    const firstAddress = first.address();
    const secondAddress = second.address();
    if (typeof firstAddress !== "object" || firstAddress === null || typeof secondAddress !== "object" || secondAddress === null) {
      throw new Error("kernel did not assign TCP ports to shutdown fixture");
    }
    return [firstAddress.port, secondAddress.port];
  } finally {
    await Promise.all([close(first), close(second)]);
  }
}

function runNode(
  args: readonly string[],
  options: { readonly env?: NodeJS.ProcessEnv; readonly timeoutMs?: number } = {},
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, {
      cwd: RUNTIME,
      env: { ...process.env, ...options.env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk: string) => {
      output += chunk;
    });
    child.stderr.on("data", (chunk: string) => {
      output += chunk;
    });
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`command timed out after ${options.timeoutMs ?? 30_000}ms:\n${output}`));
    }, options.timeoutMs ?? 30_000);
    child.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    child.once("exit", (code, signal) => {
      clearTimeout(timer);
      if (code === 0) resolve(output);
      else reject(new Error(`command exited code=${code} signal=${signal}:\n${output}`));
    });
  });
}

async function runFleet(specPath: string, operation: "up" | "down"): Promise<string> {
  return runNode(["--import", "tsx", FLEET_CLI, operation], {
    env: { FLEET_SPEC: specPath },
    timeoutMs: 45_000,
  });
}

async function createFixture(): Promise<FleetFixture> {
  const directory = await fs.mkdtemp(nodePath.join(os.tmpdir(), "agent-platform-shutdown-o12-"));
  const [daemonPort, webPort] = await reserveTwoPorts();
  const suffix = crypto.randomBytes(4).toString("hex");
  const slotId = `sd-${suffix}`;
  const toolsDir = nodePath.join(directory, "tools");
  const skillsDir = nodePath.join(directory, "skills");
  const specPath = nodePath.join(directory, "fleet.json");
  await Promise.all([fs.mkdir(toolsDir), fs.mkdir(skillsDir)]);
  const product = new ExplicitRigProductBootstrap(
    fleetAuthorityDatabasePath({ specPath }),
    { orgId: "rig-local" },
  );
  const productAgent = product.createAgent("Shutdown fixture Agent");
  const productSession = product.createSession(productAgent.agentId, "Shutdown fixture Session");
  const agentId = productAgent.agentId;
  const sessionId = productSession.sessionId;
  const resolved = product.resolveCurrentConfigurationAssets(agentId);
  await fs.writeFile(
    specPath,
    `${JSON.stringify(
      {
        agents: [
          {
            id: slotId,
            agentKey: "shutdown-agent",
            sessionKey: "shutdown-session",
            label: "shutdown fixture",
            actorId: "rig:test/shutdown",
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
  );
  await writeRigFleetProductBindings({ specPath }, [{
    slotId,
    agentKey: "shutdown-agent",
    sessionKey: "shutdown-session",
    agentId,
    sessionId,
    configVersion: resolved.configVersion,
    configDigest: resolved.configDigest,
    resolvedBundleDigest: resolved.resolvedBundleDigest,
  }]);
  const fleet = await loadFleet(specPath);
  try {
    await runFleet(specPath, "up");
    return {
      directory,
      specPath,
      fleet,
      slotId,
      key: { orgId: "rig-local", agentId, sessionId },
      product,
    };
  } catch (error) {
    await runFleet(specPath, "down").catch(() => {});
    product.close();
    await prepareRigFleetStateRemoval(fleet);
    await fs.rm(nodePath.dirname(fleetAuthorityDatabasePath(fleet)), { recursive: true, force: true });
    await fs.rm(directory, { recursive: true, force: true });
    throw error;
  }
}

async function cleanupFixture(fixture: FleetFixture | undefined): Promise<void> {
  if (!fixture) return;
  let cleanupError: unknown;
  try {
    await runFleet(fixture.specPath, "down");
  } catch (error) {
    cleanupError = error;
  }
  fixture.product.close();
  await prepareRigFleetStateRemoval(fixture.fleet);
  await fs.rm(nodePath.dirname(fleetAuthorityDatabasePath(fixture.fleet)), { recursive: true, force: true });
  await fs.rm(fixture.directory, { recursive: true, force: true });
  if (cleanupError) throw cleanupError;
}

function readMutation(databasePath: string, turnId: string): MutationRow {
  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    const row = database
      .prepare(`SELECT turn_id, status, abort_reason, lease_expires_at_ms FROM mutations WHERE turn_id = ?`)
      .get(turnId) as
      | {
          turn_id?: unknown;
          status?: unknown;
          abort_reason?: unknown;
          lease_expires_at_ms?: unknown;
        }
      | undefined;
    if (
      !row ||
      typeof row.turn_id !== "string" ||
      typeof row.status !== "string" ||
      typeof row.lease_expires_at_ms !== "number"
    ) {
      throw new Error(`mutation ${turnId} is absent or malformed`);
    }
    return {
      turnId: row.turn_id,
      status: row.status as MutationStatus,
      abortReason: row.abort_reason === null ? null : String(row.abort_reason),
      expiresAtMs: row.lease_expires_at_ms,
    };
  } finally {
    database.close();
  }
}

function committedCount(databasePath: string, turnId: string): number {
  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    const row = database.prepare("SELECT COUNT(*) AS count FROM transcript_entries WHERE turn_id = ?").get(turnId) as {
      count?: unknown;
    };
    if (typeof row.count !== "number") throw new Error("committed Transcript count is malformed");
    return row.count;
  } finally {
    database.close();
  }
}

class Inbox {
  readonly #messages: ChildMessage[] = [];
  #terminalError: Error | undefined;
  readonly #waiters = new Set<{
    readonly type: ChildMessage["type"];
    readonly resolve: (message: ChildMessage) => void;
    readonly reject: (error: Error) => void;
    readonly timer: NodeJS.Timeout;
  }>();

  constructor(
    readonly child: ReturnType<typeof fork>,
    readonly diagnostics: { output: string },
  ) {
    child.stdout?.setEncoding("utf8");
    child.stderr?.setEncoding("utf8");
    child.stdout?.on("data", (chunk: string) => {
      diagnostics.output += chunk;
    });
    child.stderr?.on("data", (chunk: string) => {
      diagnostics.output += chunk;
    });
    child.on("message", (unknownMessage: unknown) => {
      const message = unknownMessage as ChildMessage;
      if (message.type === "fatal") {
        this.#rejectAll(new Error(`shutdown child failed: ${message.message}\n${diagnostics.output}`));
        return;
      }
      const waiter = [...this.#waiters].find((candidate) => candidate.type === message.type);
      if (waiter) {
        clearTimeout(waiter.timer);
        this.#waiters.delete(waiter);
        waiter.resolve(message);
      } else {
        this.#messages.push(message);
      }
    });
    child.once("error", (error) => this.#rejectAll(error));
    child.once("exit", (code, signal) => {
      this.#rejectAll(new Error(`shutdown child exited before expected message: code=${code} signal=${signal}\n${diagnostics.output}`));
    });
  }

  wait<T extends ChildMessage["type"]>(type: T, timeoutMs = 15_000): Promise<Extract<ChildMessage, { type: T }>> {
    const buffered = this.#messages.findIndex((message) => message.type === type);
    if (buffered >= 0) {
      return Promise.resolve(this.#messages.splice(buffered, 1)[0] as Extract<ChildMessage, { type: T }>);
    }
    if (this.#terminalError) return Promise.reject(this.#terminalError);
    return new Promise((resolve, reject) => {
      const waiter = {
        type,
        resolve: resolve as (message: ChildMessage) => void,
        reject,
        timer: setTimeout(() => {
          this.#waiters.delete(waiter);
          reject(new Error(`timed out waiting for child message ${type}\n${this.diagnostics.output}`));
        }, timeoutMs),
      };
      this.#waiters.add(waiter);
    });
  }

  #rejectAll(error: Error): void {
    this.#terminalError = error;
    for (const waiter of this.#waiters) {
      clearTimeout(waiter.timer);
      waiter.reject(error);
    }
    this.#waiters.clear();
  }
}

function startServerChild(
  specPath: string,
  mode: "graceful" | "crash",
  actorAssertionId: string,
): { child: ReturnType<typeof fork>; inbox: Inbox; diagnostics: { output: string } } {
  const diagnostics = { output: "" };
  const child = fork(SHUTDOWN_CHILD, [specPath, mode, actorAssertionId], {
    cwd: RUNTIME,
    execArgv: ["--import", "tsx"],
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  return { child, inbox: new Inbox(child, diagnostics), diagnostics };
}

function childExit(child: ReturnType<typeof fork>): Promise<{ code: number | null; signal: NodeJS.Signals | null }> {
  return new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });
}

async function admitPrompt(ready: Extract<ChildMessage, { type: "ready" }>): Promise<string> {
  const response = await fetch(`http://127.0.0.1:${ready.panePort}/prompt`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      [CONTROL_TOKEN_HEADER]: ready.controlToken,
    },
    body: JSON.stringify({ text: "block until the Runtime exits" }),
  });
  const body = (await response.json()) as { turnId?: unknown; error?: unknown };
  assert.equal(response.status, 202, JSON.stringify(body));
  assert.equal(typeof body.turnId, "string");
  return body.turnId as string;
}

async function assertPendingPositiveControl(fixture: FleetFixture, turnId: string): Promise<void> {
  const authority = openFleetAuthority(fixture.fleet);
  try {
    const staged = authority.listStagedTranscriptAudit(fixture.key).filter((entry) => entry.turnId === turnId);
    assert.ok(staged.length > 0, "blocked provider Turn must stage input before the process exit control");
    assert.ok(staged.every((entry) => entry.visibility === "PENDING"));
    assert.equal(authority.readCommittedTranscript(fixture.key).length, 0);
  } finally {
    authority.close();
  }
}

/**
 * Prove the route used by a shutdown control is the exact schema-v11 ACTIVE+HEALTHY
 * generation, including current authenticated Health and the physical Docker binding.
 */
async function exactActiveHealthyRoute(
  fixture: FleetFixture,
  previous?: Pick<SessionRoute, "routeId" | "generation" | "sandboxInstanceId">,
): Promise<SessionRoute> {
  const routes = await loadSessionRoutes(fixture.fleet);
  const route = routes.get(fixture.slotId);
  if (!route) throw new Error(`missing current route for ${fixture.slotId}`);
  if (previous) {
    assert.notEqual(route.routeId, previous.routeId, "replacement must have a new opaque route identity");
    assert.ok(route.generation > previous.generation, "replacement generation must advance");
    assert.notEqual(
      route.sandboxInstanceId,
      previous.sandboxInstanceId,
      "replacement must bind a new sandbox instance",
    );
  }
  const spec = fixture.fleet.agents.find((candidate) => candidate.id === fixture.slotId);
  if (!spec) throw new Error(`missing Fleet spec for ${fixture.slotId}`);
  const env = executionEnvForSessionRoute(route);
  const authority = openFleetAuthority(fixture.fleet);
  try {
    authority.assertCurrentRoute(route);
    const health = await env.health();
    const binding = inspectFleetDockerWorkspaceBinding(fixture.fleet, spec, route);
    assertCurrentWebDockerRouteBinding(authority, spec, route, health, binding);
    return route;
  } finally {
    authority.close();
    await env.cleanup();
  }
}

async function establishExactActiveHealthyRoute(
  fixture: FleetFixture,
  previous: Pick<SessionRoute, "routeId" | "generation" | "sandboxInstanceId">,
): Promise<SessionRoute> {
  await runFleet(fixture.specPath, "up");
  return exactActiveHealthyRoute(fixture, previous);
}

async function immediateAdmission(
  fixture: FleetFixture,
  route: SessionRoute,
  turnId: string,
): Promise<MutationLease> {
  const authority = openFleetAuthority(fixture.fleet);
  try {
    authority.assertCurrentRoute(route);
    const assertion = fixture.product.authorizeSessionMessage(route.agentId, route.sessionId);
    return authority.beginTurn(route, {
      ...TEST_MODEL_PROFILE,
      turnId,
      purpose: "SHUTDOWN_RECOVERY_CONTROL",
      ingress: { source: "shutdown-test" },
      actorAssertionId: assertion.actorAssertionId,
      leaseTtlMs: 5_000,
    });
  } finally {
    authority.close();
  }
}

async function abortFresh(fixture: FleetFixture, lease: MutationLease): Promise<void> {
  const authority = openFleetAuthority(fixture.fleet);
  try {
    assert.equal(authority.abortMutation(lease, "TEST_CLEANUP"), true);
  } finally {
    authority.close();
  }
}

test("SIGTERM durably aborts before cancellation, then a fresh ACTIVE+HEALTHY route admits", { timeout: 60_000 }, async () => {
  let fixture: FleetFixture | undefined;
  let child: ReturnType<typeof fork> | undefined;
  try {
    fixture = await createFixture();
    const initialRoute = await exactActiveHealthyRoute(fixture);
    const initialAssertion = fixture.product.authorizeSessionMessage(fixture.key.agentId, fixture.key.sessionId);
    const running = startServerChild(fixture.specPath, "graceful", initialAssertion.actorAssertionId);
    child = running.child;
    const ready = await running.inbox.wait("ready");
    const turnId = await admitPrompt(ready);
    await running.inbox.wait("provider_started");
    await assertPendingPositiveControl(fixture, turnId);
    assert.equal(readMutation(fleetAuthorityDatabasePath(fixture.fleet), turnId).status, "RUNNING");

    const exit = childExit(child);
    const shutdownStartedAt = Date.now();
    assert.equal(child.kill("SIGTERM"), true);
    const linearized = await running.inbox.wait("shutdown_linearized");
    assert.deepEqual(linearized, {
      type: "shutdown_linearized",
      status: "ABORTED",
      abortReason: "RUNTIME_SHUTDOWN",
    });
    await running.inbox.wait("shutdown_complete");
    assert.deepEqual(await exit, { code: 0, signal: null }, running.diagnostics.output);
    assert.ok(Date.now() - shutdownStartedAt < 5_000, "SIGTERM drain must respect the configured global bound");

    const final = readMutation(fleetAuthorityDatabasePath(fixture.fleet), turnId);
    assert.equal(final.status, "ABORTED");
    assert.equal(final.abortReason, "RUNTIME_SHUTDOWN");
    assert.equal(committedCount(fleetAuthorityDatabasePath(fixture.fleet), turnId), 0);
    const authority = openFleetAuthority(fixture.fleet);
    try {
      const audit = authority.listStagedTranscriptAudit(fixture.key).filter((entry) => entry.turnId === turnId);
      assert.ok(audit.length > 0);
      assert.ok(
        audit.every((entry) => entry.visibility === "ABORTED" && entry.abortReason === "RUNTIME_SHUTDOWN"),
      );
    } finally {
      authority.close();
    }

    const replacement = await establishExactActiveHealthyRoute(fixture, initialRoute);
    const fresh = await immediateAdmission(fixture, replacement, `fresh-after-term-${crypto.randomUUID()}`);
    await abortFresh(fixture, fresh);
  } finally {
    if (child?.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
    await cleanupFixture(fixture);
  }
});

test("SIGKILL leaves the Turn RUNNING until database-time expiry, then reaps it as EXPIRED", { timeout: 60_000 }, async () => {
  let fixture: FleetFixture | undefined;
  let child: ReturnType<typeof fork> | undefined;
  try {
    fixture = await createFixture();
    const initialRoute = await exactActiveHealthyRoute(fixture);
    const initialAssertion = fixture.product.authorizeSessionMessage(fixture.key.agentId, fixture.key.sessionId);
    const running = startServerChild(fixture.specPath, "crash", initialAssertion.actorAssertionId);
    child = running.child;
    const ready = await running.inbox.wait("ready");
    const turnId = await admitPrompt(ready);
    await running.inbox.wait("provider_started");
    await assertPendingPositiveControl(fixture, turnId);
    assert.equal(readMutation(fleetAuthorityDatabasePath(fixture.fleet), turnId).status, "RUNNING");

    const exit = childExit(child);
    assert.equal(child.kill("SIGKILL"), true);
    assert.deepEqual(await exit, { code: null, signal: "SIGKILL" }, running.diagnostics.output);

    const afterKill = readMutation(fleetAuthorityDatabasePath(fixture.fleet), turnId);
    assert.equal(afterKill.status, "RUNNING", "hard process death must not impersonate graceful shutdown");
    assert.equal(afterKill.abortReason, null);
    assert.equal(committedCount(fleetAuthorityDatabasePath(fixture.fleet), turnId), 0);

    const authority = openFleetAuthority(fixture.fleet);
    let routeRetiredByExpiry = false;
    const deadline = Date.now() + 5_000;
    try {
      while (!routeRetiredByExpiry && Date.now() < deadline) {
        // loadActiveRoutes is a successful writer transaction: once database time has
        // crossed the mutation lease it commits EXPIRED + route retirement. Probing with
        // beginTurn(oldRoute) would throw ROUTE_NOT_CURRENT and roll that reconciliation
        // back with the failed transaction.
        const active = authority.loadActiveRoutes(fleetOwnerOf(fixture.fleet));
        if (active.length === 0) {
          routeRetiredByExpiry = true;
          break;
        }
        assert.equal(active.length, 1);
        assert.equal(active[0]!.routeId, initialRoute.routeId, "no replacement may appear before expiry");
        assert.equal(readMutation(fleetAuthorityDatabasePath(fixture.fleet), turnId).status, "RUNNING");
        await new Promise((resolve) => setTimeout(resolve, 25));
      }
      assert.ok(routeRetiredByExpiry, `database-time expiry did not retire the tainted route; old expiry was ${afterKill.expiresAtMs}`);

      const expired = readMutation(fleetAuthorityDatabasePath(fixture.fleet), turnId);
      assert.equal(expired.status, "EXPIRED");
      assert.notEqual(expired.abortReason, "RUNTIME_SHUTDOWN");
      assert.equal(committedCount(fleetAuthorityDatabasePath(fixture.fleet), turnId), 0);
      const audit = authority.listStagedTranscriptAudit(fixture.key).filter((entry) => entry.turnId === turnId);
      assert.ok(audit.length > 0);
      assert.ok(audit.every((entry) => entry.visibility === "ABORTED" && entry.abortReason === "LEASE_EXPIRED"));
    } finally {
      authority.close();
    }

    const replacement = await establishExactActiveHealthyRoute(fixture, initialRoute);
    const fresh = await immediateAdmission(fixture, replacement, `fresh-after-kill-${crypto.randomUUID()}`);
    await abortFresh(fixture, fresh);
  } finally {
    if (child?.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
    await cleanupFixture(fixture);
  }
});
