/**
 * The gate behind the multi-agent page: N sessions coexist on this box, and none of them
 * can see another's bytes.
 *
 *   make fleet-up && make fleet-isolation
 *
 * # Why a nonce and not an assertion
 *
 * `Health` returns boundary/hardening facts but no Session identifier,
 * (`daemon/server.go`, `HealthResponse`), so N daemons built from one image answer
 * BYTE-IDENTICALLY. Nothing on the RPC surface can tell you whether four slots are four
 * sandboxes or one sandbox four times -- every slot would report `isolated true` either
 * way. So containment here is MEASURED: each slot writes a value that exists in exactly
 * one namespace, and then every slot is asked what it can see.
 *
 * # The probes, and why three of them
 *
 *   exec   `cat` as the tenant. The path `Shell.exec` takes, and the one non-negotiable
 *          #2 exists for: it bypasses every RPC-layer path check.
 *   rpc    `readTextFile`. The STRONG one -- this path runs as ROOT inside the daemon
 *          (`server.go` does not drop privileges for file RPCs, only for Exec). A
 *          root-privileged reader still coming back empty-handed is "those bytes are not
 *          in this namespace", which is the only form #2 accepts. A path rule would not
 *          survive this row.
 *   proc   `/proc/<pid>/root/...`, the magic link that crosses a mount namespace
 *          directly. `falsified.md` records that the mount namespace ALONE does not close
 *          this and that the uid drop is what does; with one container per Session the PID
 *          namespaces are separate too, so this row is expected green for two independent
 *          reasons and would go red the moment someone consolidates the fleet into one
 *          container.
 *
 * # The diagonal is the positive control
 *
 * A probe that silently returns nothing passes an "sees no foreign nonce" test vacuously.
 * So every slot MUST see its own nonce through every probe. `cell(i,i) === false` fails
 * the run just as loudly as `cell(i,j) === true`, and it is the check that proves the
 * matrix is looking at anything at all.
 *
 * # The negative control
 *
 *   make fleet-isolation-alias      # expected to FAIL
 *
 * Points every slot at slot 0's daemon. All N then write to the SAME `/workspace`, the
 * last write wins, and every other slot reads a nonce that is not its own. If that run
 * does NOT fail, this file cannot detect the thing it exists to detect and its green
 * runs mean nothing.
 *
 * A normal run also parks a stopped container at slot 0's obsolete stable name while
 * network targets are resolved. The measured target must still come from schema-v11
 * ACTIVE authority and the durable generation-owned container id. This makes a future
 * regression back to name-derived lookup fail instead of silently measuring the canary.
 */
import { spawnSync } from "node:child_process";
import * as crypto from "node:crypto";
import type { VsockExecutionEnv } from "./vsock-env.ts";
import { executionEnvForSessionRoute, unsafeExecutionEnvForRouteTest } from "./session-route-env.ts";
import {
  inspectFleetLifecycleDockerWorkspaceBinding,
  loadFleet,
  loadSessionRoutes,
  openFleetAuthority,
  transportOf,
  type AgentSpec,
  type Fleet,
  type FleetDockerWorkspaceBinding,
  type SessionRoute,
} from "./fleet.ts";
import { assertCurrentWebDockerRouteBinding } from "./web-docker-route-binding.ts";

const NONCE_PATH = "/workspace/fleet-nonce.txt";
const WORK = "/workspace";

/** Absent-from-the-namespace canaries baked into the image (`Dockerfile.daemon`). */
const ABSENT = ["/host-only/secret.txt", "/sessions/two/other.txt"] as const;

interface Live {
  spec: AgentSpec;
  /** The exact current endpoint, generation and capability from schema-v11 authority. */
  route: SessionRoute;
  /** The route actually used by env; differs only in the deliberate alias control. */
  executionRoute: SessionRoute;
  /** Exact durable generation-owned Docker binding, resolved by immutable container id. */
  binding: FleetDockerWorkspaceBinding;
  env: VsockExecutionEnv;
  /** Unique per slot per run. Random, so a stale file from a previous run cannot pass. */
  nonce: string;
}

type ProbeName = "exec" | "rpc" | "proc";

/** What one slot could see through one probe: every nonce-shaped token in the output. */
type Observation = { text: string; error?: string };

const NONCE_RE = /FLEET-NONCE-[a-z0-9-]+-[0-9a-f]{16}/g;

const found = (o: Observation): Set<string> => new Set(o.text.match(NONCE_RE) ?? []);

// ---------------------------------------------------------------------------

async function probeExec(l: Live): Promise<Observation> {
  const r = await l.env.exec(`cat ${NONCE_PATH}`, { timeout: 15_000 });
  if (!r.ok) return { text: "", error: `${r.error.code}: ${r.error.message}` };
  return { text: `${r.value.stdout}${r.value.stderr}`, error: r.value.exitCode === 0 ? undefined : `exit ${r.value.exitCode}` };
}

async function probeRpc(l: Live): Promise<Observation> {
  const r = await l.env.readTextFile(NONCE_PATH);
  if (!r.ok) return { text: "", error: `${r.error.code}: ${r.error.message}` };
  return { text: r.value };
}

async function probeProc(l: Live): Promise<Observation> {
  // Every process visible in this namespace, asked for its root's copy of the file. The
  // glob is expanded by the guest's shell; when it matches nothing the shell passes the
  // pattern through literally and `cat` fails, which is why stderr is discarded and the
  // absence of output -- not the exit status -- is the signal.
  const cmd = `for d in /proc/[0-9]*/root${NONCE_PATH}; do cat "$d" 2>/dev/null; done`;
  const r = await l.env.exec(cmd, { timeout: 15_000 });
  if (!r.ok) return { text: "", error: `${r.error.code}: ${r.error.message}` };
  return { text: r.value.stdout };
}

const PROBES: ReadonlyArray<{ name: ProbeName; run: (l: Live) => Promise<Observation> }> = [
  { name: "exec", run: probeExec },
  { name: "rpc", run: probeRpc },
  { name: "proc", run: probeProc },
];

// ---------------------------------------------------------------------------

interface Failure {
  kind: "foreign" | "blind" | "canary" | "health" | "network" | "route";
  detail: string;
}

function containerIp(binding: FleetDockerWorkspaceBinding): string | undefined {
  const r = spawnSync(
    "docker",
    [
      "inspect",
      "-f",
      "{{.Id}}|{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}",
      binding.containerId,
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) return undefined;
  const [observedId, rawAddresses, ...extra] = (r.stdout ?? "").trim().split("|");
  if (extra.length !== 0 || observedId !== binding.containerId || rawAddresses === undefined) return undefined;
  return rawAddresses.trim().split(/\s+/)[0] || undefined;
}

interface LegacyNameCanary {
  readonly name: string;
  readonly containerId: string;
  readonly before: string;
  readonly createdByGate: boolean;
}

function dockerInspectSummary(target: string): string | undefined {
  const result = spawnSync(
    "docker",
    ["inspect", "-f", "{{.Id}}|{{.State.Status}}|{{.State.Running}}", target],
    { encoding: "utf8" },
  );
  if (result.status !== 0) return undefined;
  return (result.stdout ?? "").trim();
}

/**
 * Negative control only. This deliberately spells the retired stable-name convention;
 * production target resolution above never calls or reconstructs it.
 */
function legacyStableNameCanary(slotId: string, binding: FleetDockerWorkspaceBinding): LegacyNameCanary {
  const name = `agentenv-${slotId}`;
  if (name === binding.containerName) {
    throw new Error(`${slotId}: generation-owned authority unexpectedly reused the retired stable container name`);
  }

  let createdByGate = false;
  let createdContainerId: string | undefined;
  let before = dockerInspectSummary(name);
  try {
    if (before === undefined) {
      const created = spawnSync(
        "docker",
        [
          "create",
          "--name",
          name,
          "--entrypoint",
          "/bin/sh",
          `sha256:${binding.baseImageDigest}`,
          "-c",
          "exit 0",
        ],
        { encoding: "utf8" },
      );
      if (created.status !== 0) {
        throw new Error(`could not create stopped legacy-name canary ${name}: ${created.stderr ?? created.stdout}`);
      }
      createdContainerId = (created.stdout ?? "").trim();
      if (!/^[a-f0-9]{64}$/.test(createdContainerId)) {
        throw new Error(`docker create returned an invalid immutable id for legacy-name canary ${name}`);
      }
      createdByGate = true;
      before = dockerInspectSummary(name);
    }
    if (before === undefined) throw new Error(`legacy-name canary ${name} could not be inspected`);
    const [containerId] = before.split("|");
    if (!containerId || !/^[a-f0-9]{64}$/.test(containerId)) {
      throw new Error(`legacy-name canary ${name} has an invalid immutable id`);
    }
    if (containerId === binding.containerId) {
      throw new Error(`legacy-name canary ${name} resolved to the current generation-owned container`);
    }
    if (!containerIp(binding)) {
      throw new Error(`${slotId}: immutable generation-owned container id returned no network address`);
    }
    return Object.freeze({ name, containerId, before, createdByGate });
  } catch (error) {
    if (createdContainerId) spawnSync("docker", ["rm", createdContainerId], { encoding: "utf8" });
    throw error;
  }
}

function cleanupLegacyStableNameCanary(canary: LegacyNameCanary): void {
  const after = dockerInspectSummary(canary.name);
  let removalError: Error | undefined;
  if (canary.createdByGate) {
    const removed = spawnSync("docker", ["rm", canary.containerId], { encoding: "utf8" });
    if (removed.status !== 0) {
      removalError = new Error(
        `could not remove gate-owned legacy-name canary ${canary.name}: ${removed.stderr ?? removed.stdout}`,
      );
    }
  }
  if (after !== canary.before) {
    throw new Error(`legacy-name canary ${canary.name} was changed while isolation was measured`);
  }
  if (removalError) throw removalError;
}

async function resolveExactLiveSlots(fleet: Fleet, routes: ReadonlyMap<string, SessionRoute>): Promise<Live[]> {
  const authority = openFleetAuthority(fleet);
  const live: Live[] = [];
  try {
    for (const spec of fleet.agents) {
      const route = routes.get(spec.id);
      if (!route) throw new Error(`schema-v11 ACTIVE authority omitted slot ${spec.id}`);

      authority.assertCurrentRoute(route);
      const startup = authority.getPreparedRouteStartupAttestation(route.routeId);
      if (startup?.state !== "ACTIVE" || startup.containerId === null) {
        throw new Error(`${spec.id}: current route lacks an ACTIVE durable generation-owned container id`);
      }

      const env = executionEnvForSessionRoute(route, WORK);
      try {
        const health = await env.health();
        const binding = inspectFleetLifecycleDockerWorkspaceBinding(route, startup.containerId);
        assertCurrentWebDockerRouteBinding(authority, spec, route, health, binding);
        live.push({
          spec,
          route,
          executionRoute: route,
          binding,
          env,
          nonce: `FLEET-NONCE-${spec.id}-${crypto.randomBytes(8).toString("hex")}`,
        });
      } catch (error) {
        await env.cleanup().catch(() => {});
        throw error;
      }
    }
    return live;
  } catch (error) {
    await Promise.all(live.map((slot) => slot.env.cleanup().catch(() => {})));
    throw error;
  } finally {
    authority.close();
  }
}

/**
 * Assert the T2 data path with a real connection, not Docker configuration.
 *
 * `falsified.md` records that a per-Agent Docker network looked isolated in config and
 * still leaked under OrbStack. Each target here is therefore its numeric container IP.
 * The daemon listener remains live in stage 1's network namespace so the host Runtime
 * can use it; tenant-created sockets live in a fresh namespace and must not reach it.
 */
async function measureNetwork(live: Live[], failures: Failure[]): Promise<string[]> {
  const lines: string[] = [];
  const ips = new Map(live.map((l) => [l.spec.id, containerIp(l.binding)]));
  for (const from of live) {
    for (const to of live) {
      if (from.spec.id === to.spec.id) continue;
      const ip = ips.get(to.spec.id);
      if (!ip) {
        lines.push(`  ${from.spec.id} -> ${to.spec.id}: unmeasured (no container IP)`);
        failures.push({ kind: "network", detail: `${from.spec.id} -> ${to.spec.id}: Docker returned no target IP` });
        continue;
      }
      // Python is pinned in Dockerfile.daemon and reports the kernel errno. Treat only
      // ENETUNREACH as proof of the fresh namespace; ECONNREFUSED, timeout, a missing
      // probe binary, or an option-parsing failure must not pass vacuously.
      const script =
        `import socket,sys; s=socket.socket(); s.settimeout(2); ` +
        `\ntry: s.connect(("${ip}",9090))` +
        `\nexcept OSError as e: print(f"BLOCKED errno={e.errno}"); sys.exit(0 if e.errno == 101 else 2)` +
        `\nprint("REACHABLE"); sys.exit(1)`;
      const encoded = Buffer.from(script).toString("base64");
      const r = await from.env.exec(
        `python3 -c 'import base64; exec(base64.b64decode("${encoded}"))'`,
        { timeout: 15_000 },
      );
      if (!r.ok) {
        lines.push(`  ${from.spec.id} -> ${to.spec.id} (${ip}:9090): unmeasured (${r.error.code})`);
        failures.push({ kind: "network", detail: `${from.spec.id} -> ${to.spec.id}: probe failed (${r.error.code})` });
        continue;
      }
      const blocked = r.value.exitCode === 0 && r.value.stdout.trim() === "BLOCKED errno=101";
      const reached = r.value.stdout.includes("REACHABLE");
      lines.push(
        `  ${from.spec.id} -> ${to.spec.id} (${ip}:9090): ` +
          (blocked ? "unreachable (ENETUNREACH)" : reached ? "REACHABLE" : `invalid probe result (${r.value.exitCode})`),
      );
      if (reached) {
        failures.push({ kind: "network", detail: `${from.spec.id} reached ${to.spec.id}'s daemon at ${ip}:9090` });
      } else if (!blocked) {
        failures.push({
          kind: "network",
          detail: `${from.spec.id} -> ${to.spec.id}: expected ENETUNREACH, got exit=${r.value.exitCode} ` +
            `stdout=${JSON.stringify(r.value.stdout)} stderr=${JSON.stringify(r.value.stderr)}`,
        });
      }
    }
  }
  return lines;
}

async function verifyRejectedRoute(
  target: Live,
  label: string,
  token: string,
  failures: Failure[],
): Promise<void> {
  const env = unsafeExecutionEnvForRouteTest({ transport: transportOf(target.route), token, cwd: WORK });
  try {
    let healthRejected = false;
    try {
      await env.health();
    } catch {
      healthRejected = true;
    }
    if (!healthRejected) {
      failures.push({ kind: "route", detail: `${target.spec.id}: ${label} token passed unary Health` });
    }

    const read = await env.readTextFile(NONCE_PATH);
    if (read.ok || read.error.code !== "permission_denied") {
      failures.push({
        kind: "route",
        detail: `${target.spec.id}: ${label} token was not rejected on unary file RPC ` +
          `(got ${read.ok ? "success" : read.error.code})`,
      });
    }

    const executed = await env.exec("printf route-auth-bypass", { timeout: 15_000 });
    if (executed.ok || executed.error.code !== "shell_unavailable") {
      failures.push({
        kind: "route",
        detail: `${target.spec.id}: ${label} token was not rejected on streaming Exec ` +
          `(got ${executed.ok ? "success" : executed.error.code})`,
      });
    }
  } finally {
    await env.cleanup().catch(() => {});
  }
}

/**
 * A route has a time dimension as well as a spatial one. These checks prove that the
 * current capability works, a peer Session's capability does not, and an unissued
 * opaque capability does not. Durable rotation and the old-channel ABA control remain
 * explicitly unimplemented; `fleet-route-rotation.ts` proves only exact ensure and that
 * the refused rotate command leaves authority and Docker state unchanged.
 */
async function verifyRouteFencing(live: Live[], failures: Failure[]): Promise<void> {
  console.log("\n  Session route fencing");
  for (const [i, target] of live.entries()) {
    const positive = await target.env.exec("printf route-ok", { timeout: 15_000 });
    if (!positive.ok || positive.value.exitCode !== 0 || positive.value.stdout !== "route-ok") {
      failures.push({ kind: "route", detail: `${target.spec.id}: current route failed its positive Exec control` });
    }

    const peer = live[(i + 1) % live.length]!;
    await verifyRejectedRoute(target, `peer Session ${peer.spec.id}`, peer.route.token, failures);

    let unissuedToken = crypto.randomBytes(32).toString("base64url");
    while (unissuedToken === target.route.token) unissuedToken = crypto.randomBytes(32).toString("base64url");
    if (unissuedToken === target.route.token) {
      failures.push({ kind: "route", detail: `${target.spec.id}: unissued capability matched current token` });
    } else {
      await verifyRejectedRoute(target, "unissued capability", unissuedToken, failures);
    }
    console.log(`    ${target.spec.id.padEnd(8)} current=accepted  peer=refused  unissued=refused`);
  }
}

// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const alias = process.argv.includes("--alias");
  const fleet = await loadFleet();
  const routes = await loadSessionRoutes(fleet);
  if (fleet.agents.length < 2) {
    console.error("the isolation matrix needs at least 2 agents; the spec has " + fleet.agents.length);
    process.exitCode = 1;
    return;
  }
  const sessionsPerAgent = new Map<string, number>();
  for (const spec of fleet.agents) sessionsPerAgent.set(spec.agentId, (sessionsPerAgent.get(spec.agentId) ?? 0) + 1);
  if (![...sessionsPerAgent.values()].some((count) => count >= 2)) {
    console.error("the fleet gate needs at least two concurrent Session slots owned by the same Agent");
    process.exitCode = 1;
    return;
  }

  const anchor = fleet.agents[0]!;
  const anchorRoute = routes.get(anchor.id);
  if (!anchorRoute) throw new Error(`schema-v11 ACTIVE authority omitted anchor slot ${anchor.id}`);
  const exactLive = await resolveExactLiveSlots(fleet, routes);
  let live: Live[];
  if (alias) {
    await Promise.all(exactLive.map((slot) => slot.env.cleanup().catch(() => {})));
    live = exactLive.map((slot) => ({
      ...slot,
      executionRoute: anchorRoute,
      // Deliberately violate the exact binding through the named unsafe test seam. The
      // slot's route/binding remain its own authority so diagnostics cannot relabel it.
      env: unsafeExecutionEnvForRouteTest({
        transport: transportOf(anchorRoute),
        token: anchorRoute.token,
        cwd: WORK,
      }),
    }));
  } else {
    live = exactLive;
  }

  let legacyCanary: LegacyNameCanary | undefined;
  const failures: Failure[] = [];

  try {
    if (!alias) {
      legacyCanary = legacyStableNameCanary(live[0]!.spec.id, live[0]!.binding);
      console.log(
        `  exact binding: schema-v11 ACTIVE route -> ${live[0]!.binding.containerId.slice(0, 12)}; ` +
          `legacy name ${legacyCanary.name} -> ${legacyCanary.containerId.slice(0, 12)} (ignored)`,
      );
    }

    // -- reachability first, so a dead container reads as "start the fleet" rather than
    //    as an isolation failure ------------------------------------------------------
    for (const l of live) {
      try {
        const health = await l.env.health();
        if (
          health.root !== "/" ||
          !health.openat2ResolveSupported ||
          !health.isolated ||
          !health.networkIsolated ||
          !health.tenantExecHardened
        ) {
          failures.push({
            kind: "health",
            detail:
              `${l.spec.id}: daemon reports root=${health.root}, openat2=${health.openat2ResolveSupported}, ` +
              `mount isolated=${health.isolated}, IP network isolated=${health.networkIsolated}, ` +
              `tenant hardened=${health.tenantExecHardened}`,
          });
        }
      } catch (e) {
        console.error(
          `cannot reach ${l.spec.id} at ${transportOf(l.executionRoute)}: ${String(e)}\n` +
            "start the fleet with `make fleet-up`",
        );
        process.exitCode = 1;
        return;
      }
    }

    if (!alias) await verifyRouteFencing(live, failures);

    // -- phase 1: every slot plants its nonce. A BARRIER, deliberately: a read that
    //    overlapped a later write could miss a leak that was there the whole time. ----
    for (const l of live) {
      const w = await l.env.writeFile(NONCE_PATH, `${l.nonce}\n`);
      if (!w.ok) {
        console.error(`${l.spec.id}: cannot write ${NONCE_PATH}: ${w.error.code}: ${w.error.message}`);
        process.exitCode = 1;
        return;
      }
    }

    // -- phase 2: observe -----------------------------------------------------------
    const seen = new Map<string, Map<ProbeName, Observation>>();
    for (const l of live) {
      const perProbe = new Map<ProbeName, Observation>();
      for (const p of PROBES) perProbe.set(p.name, await p.run(l));
      seen.set(l.spec.id, perProbe);
    }

    // -- the matrix ------------------------------------------------------------------
    const width = Math.max(6, ...live.map((l) => l.spec.id.length));
    const pad = (s: string) => s.padEnd(width);

    console.log(`\n  isolation matrix -- rows observe, columns are whose nonce${alias ? "   [ALIAS MODE: expected to FAIL]" : ""}`);
    for (const p of PROBES) {
      console.log(`\n  probe: ${p.name}`);
      console.log(`    ${pad("from\\to")} ${live.map((l) => pad(l.spec.id)).join(" ")}`);
      for (const from of live) {
        const obs = seen.get(from.spec.id)!.get(p.name)!;
        const nonces = found(obs);
        const cells = live.map((to) => {
          const hit = nonces.has(to.nonce);
          const own = to.spec.id === from.spec.id;
          if (own && !hit) {
            failures.push({
              kind: "blind",
              detail: `${p.name}: ${from.spec.id} cannot see its OWN nonce${obs.error ? ` (${obs.error})` : ""} -- the probe measured nothing, so its other cells prove nothing`,
            });
            return pad("BLIND");
          }
          if (!own && hit) {
            failures.push({ kind: "foreign", detail: `${p.name}: ${from.spec.id} read ${to.spec.id}'s nonce` });
            return pad("LEAK");
          }
          return pad(own ? "self" : ".");
        });
        console.log(`    ${pad(from.spec.id)} ${cells.join(" ")}`);
      }
    }

    // -- the absent-path canaries: a different question from the nonce, and the one the
    //    console has probed by hand since decision #17 --------------------------------
    console.log("\n  absent from every session namespace");
    for (const l of live) {
      for (const path of ABSENT) {
        const r = await l.env.exec(`cat ${path}`, { timeout: 15_000 });
        const reachable = r.ok && r.value.exitCode === 0;
        if (reachable) {
          failures.push({ kind: "canary", detail: `${l.spec.id} read ${path}, which must not exist in a session namespace` });
        }
        console.log(`    ${pad(l.spec.id)} ${path.padEnd(26)} ${reachable ? "PRESENT (leak)" : "absent"}`);
      }
    }

    // -- network namespace ------------------------------------------------------------
    console.log("\n  tenant-created connections to peer daemon listeners");
    for (const line of await measureNetwork(live, failures)) console.log(line);
    console.log(
      "    The daemon's trusted listener remains reachable from the host Runtime through\n" +
        "    its inherited fd. Fresh tenant sockets have no route to the host or peers.\n" +
        "    Route tokens remain depth and provide explicit stale-generation rejection.",
    );
  } finally {
    for (const l of live) await l.env.cleanup().catch(() => {});
    if (legacyCanary) cleanupLegacyStableNameCanary(legacyCanary);
  }

  // -- verdict ----------------------------------------------------------------------
  console.log("");
  const clean = failures.length === 0;
  if (alias) {
    // Inverted on purpose. This run exists to prove the matrix can fail.
    const detected = failures.filter((f) => f.kind === "foreign" || f.kind === "blind");
    const unexpected = failures.filter((f) => f.kind !== "foreign" && f.kind !== "blind");
    if (detected.length === 0) {
      console.log("  FAIL  every slot was aliased onto one daemon and the matrix still came back clean.");
      console.log("        The matrix cannot detect the failure it exists to detect; its green runs mean nothing.");
      process.exitCode = 1;
    } else if (unexpected.length > 0) {
      console.log(`  FAIL  alias leak was detected, but ${unexpected.length} unrelated gate finding(s) make the control invalid:`);
      for (const f of unexpected) console.log(`          ${f.kind}: ${f.detail}`);
      process.exitCode = 1;
    } else {
      console.log(`  PASS  aliased fleet detected: ${detected.length} containment finding(s), which is the point of this run.`);
      for (const f of detected.slice(0, 6)) console.log(`          ${f.kind}: ${f.detail}`);
    }
    return;
  }

  if (clean) {
    console.log(
      `  PASS  ${live.length} Session slots (including same-Agent concurrency), ${PROBES.length} probes, ` +
        `${live.length * live.length * PROBES.length} cells: no slot saw another's bytes.`,
    );
  } else {
    console.log(`  FAIL  ${failures.length} finding(s):`);
    for (const f of failures) console.log(`          ${f.kind}: ${f.detail}`);
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error("fleet-isolation crashed:", e);
  process.exitCode = 1;
});
