/**
 * The fleet: N agents, N sandboxes, one runtime process.
 *
 *   make fleet-up && make web        # then open http://127.0.0.1:8787
 *
 * # Why this file exists at all
 *
 * The daemon is pinned to ONE session for the life of the process, and not by
 * convention -- structurally. `-session-dir` is read in exactly two places
 * (`daemon/main.go:93`, `:129`) and never reaches the gRPC server; the daemon then
 * `pivot_root`s its OWN process into that session root (`namespace_linux.go:395`),
 * detaches the old root (`:405`), and refuses to build the root at all unless the
 * process lives in exactly one mount namespace (`assertSoleMountNamespace`, `:175-201`).
 * There is no `setns` anywhere in the daemon, and there cannot be: `namespace_linux.go`
 * records the measurement that `unshare(CLONE_NEWNS)` in Go moves one OS thread, and 4
 * of 6 forked shells were blind to the new namespace's mounts.
 *
 * So N agents is N daemon processes. Since a session identifier never crosses the RPC
 * boundary, "which sandbox" is decided entirely by WHICH DAEMON a request is sent to --
 * which makes the transport the identity, and makes this file's job to keep the
 * container fleet and the runtime's view of it from ever disagreeing.
 *
 * # One spec, both sides
 *
 * `demo/fleet.json` is read by the `up`/`down` CLI below to start the containers AND by
 * `web.ts` to build its slots. A second source of truth here would be the classic quiet
 * failure: the runtime talking to a daemon that was started with a different skills
 * mount than the one the runtime loaded skills from, producing an agent confidently told
 * to read a path that is not in its namespace. `web.ts` already probes for exactly that
 * (per slot); this file removes the way to cause it.
 */
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import * as os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));

/** Repo-relative paths in the spec are resolved against this, not against cwd. */
export const SKELETON = nodePath.resolve(HERE, "../..");

export const IMAGE = "agentenvd:dev";

/** `agentenv-<id>`, deliberately NOT `agentenvd`: `make all` must be able to run while a
 *  fleet is up, and `daemon-up` leads with `docker rm -f agentenvd` (`Makefile:57`). */
export const containerName = (id: string): string => `agentenv-${id}`;

// ---------------------------------------------------------------------------
// The spec
// ---------------------------------------------------------------------------

export interface AgentSpec {
  /** Stable, lowercase, and the only name the operator ever types. */
  readonly id: string;
  readonly label: string;
  /**
   * Non-negotiable #4: attribution before persistence. Nothing here persists yet --
   * `web.ts` uses `InMemorySessionStorage` -- which is exactly why this is free to
   * require NOW and permanently expensive to add after the first durable row exists.
   * See hermes's permanently-NULL `sessions.user_id`.
   */
  readonly actorId: string;
  /** Host port forwarded to the container's 9090. Bound to 127.0.0.1 by `up`. */
  readonly daemonPort: number;
  /** Port this agent's console is served on. Its own ORIGIN -- see web.ts. */
  readonly webPort: number;
  /** Host directory of tool manifests. Read by the RUNTIME, never by the sandbox. */
  readonly toolsDir: string;
  /** Host directory of skills. Bind-mounted read-only into the guest by `up`, AND read
   *  by the runtime to build the `<available_skills>` block. Same path, both jobs. */
  readonly skillsDir: string;
  /** Optional per-agent model id; falls back to the fleet default. */
  readonly model?: string;
  readonly effort?: "low" | "medium" | "high";
  /** Optional extra paragraph appended to the shared base prompt. */
  readonly prompt?: string;
}

export interface Fleet {
  readonly specPath: string;
  readonly agents: readonly AgentSpec[];
}

/** The transport IS the sandbox identity: no request carries a session id. */
export const transportOf = (a: AgentSpec): string => `tcp://127.0.0.1:${a.daemonPort}`;

/**
 * RIG ONLY, and derived rather than stored.
 *
 * `Dockerfile.daemon:34` bakes a constant token into the image, and says why that is
 * wrong for production: "a value baked into an image is shared by every container
 * started from it, which is exactly the cross-session reuse the real thing must not
 * have." N containers from that image would share one credential, so the fleet mints a
 * distinct one per agent.
 *
 * Derived from a seed rather than persisted, so no credential is ever written to the
 * repo or to a state file: the only copy that touches disk is the transient file the
 * daemon reads and unlinks at boot (`auth_linux.go:123-127`). The default seed is the
 * published rig constant, for the same reason `Makefile:6` publishes it -- `make` has to
 * be deterministic and the rig has no threat model. `FLEET_TOKEN_SEED` overrides it.
 *
 * This is DEPTH, not a boundary (non-negotiable #2). What it buys is that a misrouted
 * slot fails loudly instead of silently succeeding against the wrong guest.
 */
const RIG_SEED = "rig-only-not-a-production-token-9f2c1e7b";
export function deriveToken(id: string): string {
  const seed = process.env.FLEET_TOKEN_SEED ?? RIG_SEED;
  return crypto.createHash("sha256").update(`${seed}\n${id}`).digest("hex");
}

const ID_RE = /^[a-z0-9][a-z0-9-]{0,15}$/;

class SpecError extends Error {}

function requireString(o: Record<string, unknown>, key: string, where: string): string {
  const v = o[key];
  if (typeof v !== "string" || v === "") throw new SpecError(`${where}: "${key}" must be a non-empty string`);
  return v;
}

function requirePort(o: Record<string, unknown>, key: string, where: string): number {
  const v = o[key];
  if (typeof v !== "number" || !Number.isInteger(v) || v < 1024 || v > 65535) {
    throw new SpecError(`${where}: "${key}" must be an integer port in [1024, 65535], got ${JSON.stringify(v)}`);
  }
  return v;
}

/**
 * Load and validate. Every check here exists because its absence produces a fleet that
 * LOOKS right: two agents sharing a port silently become one agent rendered twice, and a
 * mistyped skills directory yields zero skills with no error anywhere.
 */
export async function loadFleet(specPath?: string): Promise<Fleet> {
  const p = specPath ?? process.env.FLEET_SPEC ?? nodePath.join(SKELETON, "demo/fleet.json");
  let raw: string;
  try {
    raw = await fs.readFile(p, "utf8");
  } catch (e) {
    throw new SpecError(`cannot read the fleet spec at ${p}: ${String(e)}`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    throw new SpecError(`${p} is not valid JSON: ${String(e)}`);
  }
  const root = parsed as { agents?: unknown };
  if (!Array.isArray(root.agents) || root.agents.length === 0) {
    throw new SpecError(`${p}: "agents" must be a non-empty array`);
  }

  const dir = nodePath.dirname(p);
  const agents: AgentSpec[] = [];
  const seenId = new Set<string>();
  const seenPort = new Map<number, string>();

  for (const [i, entry] of root.agents.entries()) {
    const where = `${p} agents[${i}]`;
    if (typeof entry !== "object" || entry === null) throw new SpecError(`${where}: must be an object`);
    const o = entry as Record<string, unknown>;

    const id = requireString(o, "id", where);
    if (!ID_RE.test(id)) throw new SpecError(`${where}: "id" must match ${ID_RE}, got ${JSON.stringify(id)}`);
    if (seenId.has(id)) throw new SpecError(`${where}: duplicate id ${JSON.stringify(id)}`);
    seenId.add(id);

    const daemonPort = requirePort(o, "daemonPort", where);
    const webPort = requirePort(o, "webPort", where);
    // One namespace for both kinds of port. They are unrelated services, but they share a
    // host, and a daemonPort colliding with another agent's webPort would put the guest's
    // root file API where the browser expects a console.
    for (const [port, kind] of [[daemonPort, "daemonPort"], [webPort, "webPort"]] as const) {
      const prev = seenPort.get(port);
      if (prev) throw new SpecError(`${where}: ${kind} ${port} is already used by ${prev}`);
      seenPort.set(port, `${id}.${kind}`);
    }

    const resolveDir = (key: string) => nodePath.resolve(dir, requireString(o, key, where));
    const toolsDir = resolveDir("toolsDir");
    const skillsDir = resolveDir("skillsDir");
    for (const [key, d] of [["toolsDir", toolsDir], ["skillsDir", skillsDir]] as const) {
      const st = await fs.stat(d).catch(() => null);
      if (!st || !st.isDirectory()) throw new SpecError(`${where}: ${key} ${d} does not exist or is not a directory`);
    }

    const model = o.model === undefined ? undefined : requireString(o, "model", where);
    const prompt = o.prompt === undefined ? undefined : requireString(o, "prompt", where);
    const effort = o.effort === undefined ? undefined : requireString(o, "effort", where);
    if (effort !== undefined && effort !== "low" && effort !== "medium" && effort !== "high") {
      throw new SpecError(`${where}: "effort" must be low|medium|high, got ${JSON.stringify(effort)}`);
    }

    agents.push({
      id,
      label: typeof o.label === "string" && o.label !== "" ? o.label : id,
      actorId: requireString(o, "actorId", where),
      daemonPort,
      webPort,
      toolsDir,
      skillsDir,
      model,
      effort: effort as AgentSpec["effort"],
      prompt,
    });
  }

  return { specPath: p, agents };
}

// ---------------------------------------------------------------------------
// docker orchestration
// ---------------------------------------------------------------------------

function docker(args: string[], opts: { check?: boolean } = {}): { code: number; out: string } {
  const r = spawnSync("docker", args, { encoding: "utf8" });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
  if (opts.check && r.status !== 0) throw new Error(`docker ${args.join(" ")} failed:\n${out}`);
  return { code: r.status ?? -1, out };
}

/**
 * The daemon unlinks the token file immediately after reading it (`auth_linux.go:123`),
 * so the file DISAPPEARING is a precise, in-band signal that this specific daemon booted
 * and authenticated -- better than sleeping, and better than grepping logs.
 *
 * Mount the DIRECTORY, never the file. A single-file bind mount is busy from the
 * container's point of view, so `os.Remove` fails with EBUSY; that failure is a warning
 * rather than a fatal (`auth_linux.go:124-126`), so the token would survive on the host
 * and decision #24's "read once, then unlinked" argument would quietly become false.
 */
async function waitForTokenConsumed(tokenFile: string, name: string, timeoutMs = 15_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const gone = await fs.stat(tokenFile).then(() => false, () => true);
    if (gone) return;
    if (Date.now() > deadline) {
      throw new Error(
        `${name}: the daemon did not consume its token file within ${timeoutMs}ms, so it never ` +
          `authenticated. Container log:\n${docker(["logs", "--tail", "20", name]).out}`,
      );
    }
    await new Promise((r) => setTimeout(r, 100));
  }
}

async function startOne(a: AgentSpec): Promise<void> {
  const name = containerName(a.id);
  docker(["rm", "-f", name]);

  const tokDir = await fs.mkdtemp(nodePath.join(os.tmpdir(), `agentenv-tok-${a.id}-`));
  await fs.chmod(tokDir, 0o700);
  const tokFile = nodePath.join(tokDir, "agentenv-token");
  await fs.writeFile(tokFile, `${deriveToken(a.id)}\n`);
  // Explicitly, AFTER the write: writeFile's `mode` is masked by umask, and the daemon
  // refuses any token file readable by group or other (`auth_linux.go:114-117`).
  await fs.chmod(tokFile, 0o600);

  try {
    docker(
      [
        "run", "-d", "--name", name,
        "--cap-add", "SYS_ADMIN", "--security-opt", "seccomp=unconfined",
        // 127.0.0.1, not 0.0.0.0. `Makefile:58` publishes 9090 on every interface, which
        // puts the daemon's ROOT file API on the LAN. Same reasoning the web server
        // already applies to itself (`web.ts:569-571`).
        "-p", `127.0.0.1:${a.daemonPort}:9090`,
        "-v", `${a.skillsDir}:/skills-src:ro`,
        "-v", `${tokDir}:/rig-token`,
        IMAGE,
        "-isolate",
        // Each container has its OWN /sessions/one. The path is identical across the
        // fleet and the bytes are not: that is the whole point of a per-container
        // filesystem, and it is what the isolation matrix measures rather than assumes.
        "-session-dir", "/sessions/one",
        "-skills-dir", "/skills-src",
        "-root", "/", "-addr", "/",
        "-listen", "tcp://0.0.0.0:9090",
        "-session-env-file", "/run/session-env",
        // Overrides the constant baked at `Dockerfile.daemon:34`. The baked file is left
        // unread, so the shared credential does not authenticate anything here.
        "-auth-token-file", "/rig-token/agentenv-token",
      ],
      { check: true },
    );
    await waitForTokenConsumed(tokFile, name);
  } finally {
    await fs.rm(tokDir, { recursive: true, force: true });
  }
}

async function up(fleet: Fleet): Promise<void> {
  const built = docker(["image", "inspect", IMAGE]);
  if (built.code !== 0) throw new Error(`${IMAGE} is not built. Run \`make daemon-image\` first.`);

  for (const a of fleet.agents) {
    await startOne(a);
    console.log(`  ${containerName(a.id).padEnd(20)} daemon 127.0.0.1:${a.daemonPort}  console :${a.webPort}  skills ${nodePath.relative(SKELETON, a.skillsDir)}`);
  }
  console.log(`\n  ${fleet.agents.length} sandbox(es) up, each in its own mount, PID and user namespace.`);
  console.log("  They are NOT isolated from each other by the network -- see `make fleet-isolation`.\n");
}

function down(fleet: Fleet): void {
  for (const a of fleet.agents) docker(["rm", "-f", containerName(a.id)]);
  console.log(`  removed ${fleet.agents.length} container(s)`);
}

function status(fleet: Fleet): void {
  for (const a of fleet.agents) {
    const name = containerName(a.id);
    const r = docker(["inspect", "-f", "{{.State.Status}}", name]);
    console.log(`  ${name.padEnd(20)} ${r.code === 0 ? r.out : "absent"}`);
  }
}

async function cli(): Promise<void> {
  const cmd = process.argv[2] ?? "status";
  const fleet = await loadFleet();
  if (cmd === "up") await up(fleet);
  else if (cmd === "down") down(fleet);
  else if (cmd === "status") status(fleet);
  else {
    console.error(`unknown command ${JSON.stringify(cmd)}; expected up | down | status`);
    process.exitCode = 1;
  }
}

// Only when run directly, so `web.ts` and `fleet-isolation.ts` can import the loader.
if (process.argv[1] && nodePath.resolve(process.argv[1]) === nodePath.resolve(fileURLToPath(import.meta.url))) {
  cli().catch((e) => {
    console.error(`fleet: ${e instanceof Error ? e.message : String(e)}`);
    process.exitCode = 1;
  });
}
