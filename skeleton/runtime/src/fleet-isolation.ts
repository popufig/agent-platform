/**
 * The gate behind the multi-agent page: N sessions coexist on this box, and none of them
 * can see another's bytes.
 *
 *   make up            # in another terminal, with at least two Sessions created
 *   make fleet-isolation
 *
 * # Why a nonce and not an assertion
 *
 * `Health` returns `{root, openat2ResolveSupported, kernel, isolated}` and nothing else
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
 *          this and that the uid drop is what does; with one container per agent the PID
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
 */
import { spawnSync } from "node:child_process";
import * as crypto from "node:crypto";
import { VsockExecutionEnv, runCollect } from "./vsock-env.ts";
import { BACKGROUND_CONTEXT as BG } from "@earendil-works/chord/context";
import { StateStore, defaultStateDir, type SessionRecord } from "./state.ts";
import { DockerEngine, createEngine, defaultEngineName, deriveToken, type SandboxEngine } from "./sandbox.ts";

const NONCE_PATH = "/workspace/.fleet-isolation-nonce";
const WORK = "/workspace";

/** Absent-from-the-namespace canaries baked into the image (`Dockerfile.daemon`). */
const ABSENT = ["/host-only/secret.txt", "/sessions/two/other.txt"] as const;

interface Live {
  spec: SessionRecord;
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
  const r = await runCollect(l.env, `cat ${NONCE_PATH}`, { timeout: 15 });
  if (!r.ok) return { text: "", error: `${r.error.code}: ${r.error.message}` };
  return { text: `${r.value.stdout}${r.value.stderr}`, error: r.value.exitCode === 0 ? undefined : `exit ${r.value.exitCode}` };
}

async function probeRpc(l: Live): Promise<Observation> {
  const r = await l.env.readTextFile(NONCE_PATH, BG);
  if (!r.ok) return { text: "", error: `${r.error.code}: ${r.error.message}` };
  return { text: r.value };
}

async function probeProc(l: Live): Promise<Observation> {
  // Every process visible in this namespace, asked for its root's copy of the file. The
  // glob is expanded by the guest's shell; when it matches nothing the shell passes the
  // pattern through literally and `cat` fails, which is why stderr is discarded and the
  // absence of output -- not the exit status -- is the signal.
  const cmd = `for d in /proc/[0-9]*/root${NONCE_PATH}; do cat "$d" 2>/dev/null; done`;
  const r = await runCollect(l.env, cmd, { timeout: 15 });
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
  kind: "foreign" | "blind" | "canary";
  detail: string;
}

let engine: SandboxEngine;

function containerIp(id: string): string | undefined {
  if (!(engine instanceof DockerEngine)) return undefined;
  const r = spawnSync(
    "docker",
    ["inspect", "-f", "{{range .NetworkSettings.Networks}}{{.IPAddress}} {{end}}", engine.containerName(id)],
    { encoding: "utf8" },
  );
  if (r.status !== 0) return undefined;
  return (r.stdout ?? "").trim().split(/\s+/)[0] || undefined;
}

/**
 * REPORTED, never asserted.
 *
 * `falsified.md` records that a per-agent docker network does not fix this -- OrbStack
 * injects `-A DOCKER-USER -j ACCEPT` and a cross-network leak was reproduced by real IP.
 * So this row prints what is true rather than pretending to enforce something. Per-agent
 * tokens make a misrouted client fail loudly; they are depth, not a boundary (#2), and
 * writing them down as one would be exactly the wrong stated reason this repo keeps
 * getting burned by.
 */
async function measureNetwork(live: Live[]): Promise<string[]> {
  const lines: string[] = [];
  if (engine.name === "firecracker") {
    // Measured, not assumed. /proc/net/dev, not /sys/class/net: the session root has no
    // /sys, and an empty `ls` there read as "no interfaces" when it meant "no /sys".
    for (const l of live) {
      const r = await runCollect(l.env, "cat /proc/net/dev", { timeout: 15 });
      const ifaces = r.ok && r.value.exitCode === 0
        ? r.value.stdout.split("\n").slice(2).map((x) => x.split(":")[0]!.trim()).filter(Boolean)
        : null;
      lines.push(`  ${l.spec.id}: network interfaces = ${ifaces ? ifaces.join(",") || "(none)" : "unmeasured"}`);
    }
    return lines;
  }
  const ips = new Map(live.map((l) => [l.spec.id, containerIp(l.spec.id)]));
  for (const from of live) {
    for (const to of live) {
      if (from.spec.id === to.spec.id) continue;
      const ip = ips.get(to.spec.id);
      if (!ip) {
        lines.push(`  ${from.spec.id} -> ${to.spec.id}: unmeasured (no container IP)`);
        continue;
      }
      const r = await runCollect(from.env, `nc -z -w2 ${ip} 9090; echo rc=$?`, { timeout: 15 });
      if (!r.ok) {
        lines.push(`  ${from.spec.id} -> ${to.spec.id} (${ip}:9090): unmeasured (${r.error.code})`);
        continue;
      }
      const rc = /rc=(\d+)/.exec(r.value.stdout)?.[1];
      lines.push(`  ${from.spec.id} -> ${to.spec.id} (${ip}:9090): ${rc === "0" ? "REACHABLE" : `unreachable (rc=${rc ?? "?"})`}`);
    }
  }
  return lines;
}

// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const alias = process.argv.includes("--alias");
  const store = await StateStore.open(defaultStateDir());
  engine = createEngine(defaultEngineName(), store.dir);
  const sessions = store.sessions();
  if (sessions.length < 2) {
    console.error(`the isolation matrix needs at least 2 live sessions; ${store.dir} has ${sessions.length}. Create them in the UI first.`);
    process.exitCode = 1;
    return;
  }

  const anchor = sessions[0]!;
  const live: Live[] = sessions.map((spec) => ({
    spec,
    env: new VsockExecutionEnv({
      // In alias mode every slot is pointed at the FIRST session's daemon, with that
      // session's token. Rows keep their intended identity, which makes the failure legible.
      transport: engine.transportFor((alias ? anchor : spec).id, (alias ? anchor : spec).daemonPort),
      token: deriveToken(store.tokenSeed, (alias ? anchor : spec).id),
      cwd: WORK,
    }),
    nonce: `FLEET-NONCE-${spec.id}-${crypto.randomBytes(8).toString("hex")}`,
  }));

  const failures: Failure[] = [];

  try {
    // -- reachability first, so a dead container reads as "start the fleet" rather than
    //    as an isolation failure ------------------------------------------------------
    for (const l of live) {
      try {
        await l.env.health();
      } catch (e) {
        console.error(
          `cannot reach ${l.spec.id} at ${engine.transportFor(l.spec.id, l.spec.daemonPort)}: ${String(e)}\nstart the platform with \`make up\``,
        );
        process.exitCode = 1;
        return;
      }
    }

    // -- phase 1: every slot plants its nonce. A BARRIER, deliberately: a read that
    //    overlapped a later write could miss a leak that was there the whole time. ----
    for (const l of live) {
      const w = await l.env.writeFile(NONCE_PATH, `${l.nonce}\n`, BG);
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
        const r = await runCollect(l.env, `cat ${path}`, { timeout: 15 });
        const reachable = r.ok && r.value.exitCode === 0;
        if (reachable) {
          failures.push({ kind: "canary", detail: `${l.spec.id} read ${path}, which must not exist in a session namespace` });
        }
        console.log(`    ${pad(l.spec.id)} ${path.padEnd(26)} ${reachable ? "PRESENT (leak)" : "absent"}`);
      }
    }

    // -- reported, not asserted ------------------------------------------------------
    console.log(`\n  network (${engine.name}; reported, NOT asserted)`);
    for (const line of await measureNetwork(live)) console.log(line);
    console.log(
      engine.name === "firecracker"
        ? "    Each Session is its own microVM; no NIC is configured, so only loopback can appear above."
        : "    These sandboxes are isolated from each other by mount, PID and user namespace.\n" +
          "    They are NOT isolated from each other by the network. Per-agent tokens make a\n" +
          "    misrouted client fail loudly; authentication is depth, not a boundary (#2).",
    );
  } finally {
    // The nonce lives in a user's real workspace; leave nothing behind.
    for (const l of live) await runCollect(l.env, `rm -f ${NONCE_PATH}`, { timeout: 15 }).catch(() => {});
    for (const l of live) await l.env.cleanup().catch(() => {});
  }

  // -- verdict ----------------------------------------------------------------------
  console.log("");
  const clean = failures.length === 0;
  if (alias) {
    // Inverted on purpose. This run exists to prove the matrix can fail.
    if (clean) {
      console.log("  FAIL  every slot was aliased onto one daemon and the matrix still came back clean.");
      console.log("        The matrix cannot detect the failure it exists to detect; its green runs mean nothing.");
      process.exitCode = 1;
    } else {
      console.log(`  PASS  aliased fleet detected: ${failures.length} finding(s), which is the point of this run.`);
      for (const f of failures.slice(0, 6)) console.log(`          ${f.kind}: ${f.detail}`);
    }
    return;
  }

  if (clean) {
    console.log(`  PASS  ${live.length} sessions, ${PROBES.length} probes, ${live.length * live.length * PROBES.length} cells: no slot saw another's bytes.`);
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
