/**
 * One sandbox per Session, behind one interface with two engines:
 *
 *   firecracker  a microVM per Session on a Linux/KVM host -- the accepted engine
 *                (sandbox-engine.md, core-principles §5); the default on Linux
 *   docker       a container per Session -- the macOS development stand-in
 *
 * Either way the daemon is pinned to ONE Session for the life of its process, and which
 * Session an RPC reaches is decided entirely by WHICH DAEMON it is sent to: the transport
 * is the identity, and the wire carries no Session id (core-principles §7).
 *
 * The workspace is the durable part and the compute is disposable: a Docker volume, or a
 * per-Session ext4 image attached as a virtio-blk drive. No host path is ever shared into
 * a sandbox.
 *
 * Each daemon gets its own token, an HMAC of the Session id under a per-install secret
 * seed (state.ts). Sandboxes must not be able to compute each other's tokens; that is
 * depth, not the boundary.
 */
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import { existsSync, openSync, closeSync, readFileSync } from "node:fs";
import * as http from "node:http";
import * as nodePath from "node:path";
import * as os from "node:os";
import { spawn, spawnSync } from "node:child_process";
import { closeHandshakeProxy } from "./dialer.ts";
import * as net from "node:net";
import { parseEndpoint, startEgressProxy, type EgressOptions, type EgressProxy, type Injection } from "./egress.ts";
import { EgressCa } from "./egress-ca.ts";
import type { AgentSettings } from "./agents.ts";

export function deriveToken(seed: string, sessionId: string): string {
  return crypto.createHmac("sha256", seed).update(sessionId).digest("hex");
}

export interface SandboxSpec {
  readonly sessionId: string;
  /** Host port for the Docker engine's daemon; unused by Firecracker (vsock). */
  readonly daemonPort: number;
  readonly skillsDir: string;
  readonly token: string;
  /** Allowlisted egress domains, read per connection (Firecracker brokers them; Docker does not restrict). */
  readonly egressAllow: () => readonly string[];
  /**
   * This Agent's tool settings, fixed for the life of the compute: `env` (settings plus
   * projected secrets) is merged into the tenant environment, `files` are served read-only
   * at /agent/config with XDG_CONFIG_HOME pointing there. Nothing of it is shared with any
   * other Agent's sandboxes (decision #84).
   */
  readonly agentConfig: AgentSettings;
  /**
   * Credentials the egress proxy adds per host; they never enter the sandbox (decision #85).
   * Firecracker only: the Docker engine has no egress proxy, so it cannot inject.
   */
  readonly inject: readonly Injection[];
  /**
   * Internal endpoints (`host:port`). The proxy reads them per connection (a removal applies
   * at once); the guest's local listeners and names are fixed per start.
   */
  readonly endpoints: () => readonly string[];
  /**
   * The Agent's reference files (decision #88), read-only at /agent/data, fixed per start;
   * null when the Agent has none. `version` identifies the content, so one image serves
   * every Session of the Agent until a file changes.
   */
  readonly agentData: { readonly agentId: string; readonly dir: string; readonly version: string } | null;
}

/** How the guest reaches one internal endpoint: a loopback alias per host, same port. */
export interface EndpointRoute {
  readonly target: string;
  readonly host: string;
  readonly port: number;
  /** Guest loopback address standing in for `host`. */
  readonly alias: string;
  /** False for an IPv4 literal: no name to map, the tenant dials `alias` itself. */
  readonly named: boolean;
}

/**
 * The microVM has no network device, so a database client cannot dial a private address.
 * Each endpoint host gets a guest loopback alias (127.0.0.10, .11, ...) where egressfwd
 * listens on the endpoint's port and turns each connection into a CONNECT to the host-side
 * proxy; /etc/hosts maps the name to the alias, so `psql -h db.corp.internal` and TLS
 * name verification work unchanged.
 */
export function endpointPlan(endpoints: readonly string[]): EndpointRoute[] {
  const aliases = new Map<string, string>();
  return endpoints.map((target) => {
    const { host, port } = parseEndpoint(target)!;
    if (!aliases.has(host)) aliases.set(host, `127.0.0.${10 + aliases.size}`);
    return { target, host, port, alias: aliases.get(host)!, named: !net.isIPv4(host) };
  });
}

function hostsFile(plan: readonly EndpointRoute[]): string {
  const names = new Map<string, string>();
  for (const r of plan) if (r.named) names.set(r.host, r.alias);
  return [
    "127.0.0.1\tlocalhost localhost.localdomain",
    "::1\tlocalhost localhost.localdomain",
    ...[...names].map(([h, a]) => `${a}\t${h}`),
    "",
  ].join("\n");
}

/** One sentence for the system prompt; empty without endpoints. */
export function endpointNote(plan: readonly EndpointRoute[], brokered: boolean): string {
  if (plan.length === 0) return "";
  const list = plan
    .map((r) => (!brokered || r.named ? `${r.target}` : `${r.target} (connect to ${r.alias}:${r.port})`))
    .join(", ");
  return `Internal endpoints approved for this Agent, plain TCP so any client works (psql, mysql, HTTP): ${list}. ` +
    "Connect to them directly by the name and port shown; no proxy setting is needed. Credentials, if any, are in " +
    "this Agent's environment or configuration. No other internal address is reachable.";
}

/** Where the daemon writes the system roots plus the platform egress CA (daemon -trust-ca). */
export const TRUST_BUNDLE = "/agent/trust/ca-bundle.pem";
/** Every common spelling, because each tool family reads its own (several REPLACE the default store). */
const TRUST_ENV: Readonly<Record<string, string>> = Object.fromEntries(
  ["SSL_CERT_FILE", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE", "NODE_EXTRA_CA_CERTS", "PIP_CERT", "GIT_SSL_CAINFO"].map((k) => [k, TRUST_BUNDLE]),
);

/** Baseline projection both engines give every Session, before the Agent's own variables. */
const BASE_ENV: Readonly<Record<string, string>> = {
  DEMO_SESSION_VAR: "projected-by-the-control-plane",
  MATPLOTLIBRC: "/etc/matplotlibrc",
  MPLBACKEND: "Agg",
};

export const AGENT_CONFIG_DIR = "/agent/config";

function envLines(env: Readonly<Record<string, string>>): string {
  return Object.entries(env).map(([k, v]) => `${k}=${v}\n`).join("");
}

/** Writes `files` under `dir`, world-readable: the tenant uid reads them, and none is secret. */
async function writeConfigFiles(dir: string, cfg: AgentSettings): Promise<void> {
  await fs.mkdir(dir, { recursive: true, mode: 0o755 });
  await fs.chmod(dir, 0o755);
  for (const f of cfg.files) {
    const p = nodePath.join(dir, f.path);
    await fs.mkdir(nodePath.dirname(p), { recursive: true, mode: 0o755 });
    await fs.writeFile(p, f.content, { mode: 0o644 });
  }
}

export interface SandboxEngine {
  readonly name: "docker" | "firecracker";
  /** Throws with an actionable message if the engine cannot run here. */
  assertReady(): void;
  /** The transport `VsockExecutionEnv` dials for this Session. Deterministic. */
  transportFor(sessionId: string, daemonPort: number): string;
  /** (Re)start the Session's sandbox on its existing workspace, creating it if new. */
  start(spec: SandboxSpec): Promise<void>;
  /** Stop the compute; the workspace survives. */
  stop(sessionId: string): Promise<void>;
  /** Stop the compute and delete the workspace. */
  destroy(sessionId: string): Promise<void>;
  isRunning(sessionId: string): boolean;
  workspaceExists(sessionId: string): boolean;
  /** One sentence for the system prompt about what the sandbox can reach. */
  networkNote(egressAllow: readonly string[]): string;
  /** Forget the Agent's reference-data images, if the engine keeps any. */
  dropAgentData?(agentId: string): Promise<void>;
  /** True when internal endpoints go through the platform (guest aliases); false: direct network. */
  readonly brokersEndpoints: boolean;
}

export type EngineName = SandboxEngine["name"];

export function defaultEngineName(): EngineName {
  const v = process.env.SANDBOX_ENGINE;
  if (v === "docker" || v === "firecracker") return v;
  if (v !== undefined) throw new Error(`SANDBOX_ENGINE must be docker or firecracker, got ${JSON.stringify(v)}`);
  return process.platform === "linux" ? "firecracker" : "docker";
}

/** `stateDir` hosts the Firecracker engine's per-Session disks; Docker uses volumes. */
export function createEngine(name: EngineName, stateDir: string, egressTest?: EgressTestHooks): SandboxEngine {
  return name === "firecracker" ? new FirecrackerEngine(nodePath.join(stateDir, "sandboxes"), stateDir, egressTest) : new DockerEngine();
}

/** TEST ONLY: lets an e2e stand in for a private network the test host does not have. */
export type EgressTestHooks = Pick<EgressOptions, "resolve" | "isSelf" | "connectTcp">;

// ---------------------------------------------------------------------------
// Docker (macOS development)
// ---------------------------------------------------------------------------

function docker(args: string[], opts: { check?: boolean } = {}): { code: number; out: string } {
  const r = spawnSync("docker", args, { encoding: "utf8" });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
  if (opts.check && r.status !== 0) throw new Error(`docker ${args.join(" ")} failed:\n${out}`);
  return { code: r.status ?? -1, out };
}

export class DockerEngine implements SandboxEngine {
  readonly name = "docker" as const;
  readonly brokersEndpoints = false;
  readonly image = process.env.AGENTENV_IMAGE ?? "agentenvd:dev";

  containerName = (sessionId: string): string => `agentenv-${sessionId}`;
  volumeName = (sessionId: string): string => `agentenv-ws-${sessionId}`;
  /** Bind source of /agent/config; it must outlive the container's start, so it lives until stop. */
  configDir = (sessionId: string): string => nodePath.join(os.tmpdir(), `agentenv-cfg-${sessionId}`);

  assertReady(): void {
    if (docker(["image", "inspect", this.image]).code !== 0) {
      throw new Error(`${this.image} is not built. Run \`make daemon-image\` first.`);
    }
  }

  transportFor(_sessionId: string, daemonPort: number): string {
    return `tcp://127.0.0.1:${daemonPort}`;
  }

  /**
   * Always replaces any existing container: a daemon's token is consumed at boot, so a
   * container left by a previous runtime process is not one this process can prove it
   * authenticated. The volume is reused.
   */
  async start(spec: SandboxSpec): Promise<void> {
    const name = this.containerName(spec.sessionId);
    docker(["rm", "-f", name]);

    // Mount the DIRECTORY, never the file: a single-file bind mount is busy inside the
    // container, the daemon's unlink fails, and "read once, then unlinked" becomes false.
    const tokDir = await fs.mkdtemp(nodePath.join(os.tmpdir(), `agentenv-tok-${spec.sessionId}-`));
    await fs.chmod(tokDir, 0o700);
    const tokFile = nodePath.join(tokDir, "agentenv-token");
    await fs.writeFile(tokFile, `${spec.token}\n`);
    await fs.chmod(tokFile, 0o600);
    // Same directory, same contract: read once by the daemon and unlinked.
    const envFile = nodePath.join(tokDir, "session-env");
    await fs.writeFile(envFile, envLines({ ...BASE_ENV, ...this.#xdg(spec), ...spec.agentConfig.env }), { mode: 0o600 });
    const cfgDir = this.configDir(spec.sessionId);
    await fs.rm(cfgDir, { recursive: true, force: true });
    const configArgs: string[] = [];
    const configMount: string[] = [];
    if (spec.agentConfig.files.length > 0) {
      await writeConfigFiles(cfgDir, spec.agentConfig);
      configMount.push("-v", `${cfgDir}:/agent-config-src:ro`);
      configArgs.push("-config-dir", "/agent-config-src");
    }
    if (spec.agentData) {
      configMount.push("-v", `${spec.agentData.dir}:/agent-data-src:ro`);
      configArgs.push("-data-dir", "/agent-data-src");
    }
    try {
      docker(
        [
          "run", "-d", "--name", name,
          "--label", `agent-platform.session=${spec.sessionId}`,
          "--cap-add", "SYS_ADMIN", "--security-opt", "seccomp=unconfined",
          // Loopback only, always: this port is the daemon's ROOT file API.
          "-p", `127.0.0.1:${spec.daemonPort}:9090`,
          "-v", `${this.volumeName(spec.sessionId)}:/sessions`,
          "-v", `${spec.skillsDir}:/skills-src:ro`,
          "-v", `${tokDir}:/rig-token`,
          ...configMount,
          this.image,
          "-isolate",
          "-session-dir", "/sessions/one",
          "-skills-dir", "/skills-src",
          ...configArgs,
          "-root", "/", "-addr", "/",
          "-listen", "tcp://0.0.0.0:9090",
          "-session-env-file", "/rig-token/session-env",
          "-auth-token-file", "/rig-token/agentenv-token",
        ],
        { check: true },
      );
      // The file DISAPPEARING proves this daemon booted and authenticated; readiness of
      // its listener is the caller's health check.
      const deadline = Date.now() + 15_000;
      while (await fs.stat(tokFile).then(() => true, () => false)) {
        if (Date.now() > deadline) {
          throw new Error(`${name}: the daemon never consumed its token. Log:\n${docker(["logs", "--tail", "20", name]).out}`);
        }
        await new Promise((r) => setTimeout(r, 100));
      }
    } finally {
      await fs.rm(tokDir, { recursive: true, force: true });
    }
  }

  #xdg(spec: SandboxSpec): Record<string, string> {
    return spec.agentConfig.files.length > 0 ? { XDG_CONFIG_HOME: AGENT_CONFIG_DIR } : {};
  }

  async stop(sessionId: string): Promise<void> {
    docker(["rm", "-f", this.containerName(sessionId)]);
    await fs.rm(this.configDir(sessionId), { recursive: true, force: true });
  }

  async destroy(sessionId: string): Promise<void> {
    await this.stop(sessionId);
    docker(["volume", "rm", "-f", this.volumeName(sessionId)]);
  }

  isRunning(sessionId: string): boolean {
    return docker(["inspect", "-f", "{{.State.Running}}", this.containerName(sessionId)]).out === "true";
  }

  workspaceExists(sessionId: string): boolean {
    return docker(["volume", "inspect", this.volumeName(sessionId)]).code === 0;
  }

  networkNote(): string {
    return "Network access is unrestricted in this development sandbox.";
  }
}

// ---------------------------------------------------------------------------
// Firecracker (Linux/KVM)
// ---------------------------------------------------------------------------

const GUEST_VSOCK_PORT = 1024;
const EGRESS_VSOCK_PORT = 3128;

/**
 * A microVM per Session. Drives, in the order `firecracker/agent-init` expects:
 * vda rootfs (shared, read-only), vdb workspace (this Session's ext4, read-write),
 * vdc skills (read-only ext4 of the template's skills), vdd token (raw, read-only),
 * vde agent config (read-only ext4: `env`, and `config/` for /agent/config). The vde image
 * carries projected secrets, so it is unlinked on the host as soon as the VMM holds it open.
 *
 * VMs are started in their own process group, so a Ctrl-C in the terminal that runs the
 * platform does not kill them mid-write; `stop` asks the guest to shut down (Ctrl-Alt-Del
 * -> daemon exits -> sync -> reboot, which ends the VMM) and only then escalates.
 */
export class FirecrackerEngine implements SandboxEngine {
  readonly name = "firecracker" as const;
  readonly brokersEndpoints = true;
  readonly home = process.env.FC_HOME ?? nodePath.join(os.homedir(), ".local/opt/firecracker");
  readonly bin = nodePath.join(this.home, "firecracker");
  readonly kernel = nodePath.join(this.home, process.env.FC_KERNEL ?? "vmlinux-6.1.155");
  readonly rootfs = nodePath.join(this.home, "rootfs.ext4");
  readonly memMib = Number(process.env.FC_MEM_MIB ?? 256);
  readonly workspaceSize = process.env.FC_WORKSPACE_SIZE ?? "1G";

  readonly #egress = new Map<string, EgressProxy>();
  #ca: EgressCa | undefined;

  /** `stateDir` holds the egress CA, created on the first start that injects a credential. */
  constructor(readonly root: string, readonly stateDir: string, readonly egressTest?: EgressTestHooks) {}

  dirOf = (sessionId: string): string => nodePath.join(this.root, sessionId);

  assertReady(): void {
    for (const [what, p] of [["firecracker binary", this.bin], ["guest kernel", this.kernel], ["rootfs", this.rootfs]] as const) {
      if (!existsSync(p)) {
        throw new Error(`${what} missing at ${p}. Run \`firecracker/install.sh\` and \`firecracker/build-rootfs.sh\`.`);
      }
    }
    try {
      closeSync(openSync("/dev/kvm", "r+"));
    } catch (e) {
      throw new Error(`/dev/kvm is not usable by this user: ${String(e)}`);
    }
    if (!Number.isInteger(this.memMib) || this.memMib < 64) throw new Error("FC_MEM_MIB must be an integer >= 64");
  }

  transportFor(sessionId: string): string {
    return `vsock://${nodePath.join(this.dirOf(sessionId), "vsock.sock")}:${GUEST_VSOCK_PORT}`;
  }

  async start(spec: SandboxSpec): Promise<void> {
    const d = this.dirOf(spec.sessionId);
    await fs.mkdir(d, { recursive: true, mode: 0o700 });
    await fs.chmod(this.root, 0o700);
    // Two VMMs on one workspace image would corrupt it. A VM left by a crashed runtime
    // process is stopped before anything else touches the disk.
    await this.stop(spec.sessionId);

    const ws = nodePath.join(d, "workspace.ext4");
    if (!existsSync(ws)) {
      run("truncate", ["-s", this.workspaceSize, ws]);
      run("mkfs.ext4", ["-q", "-L", "workspace", ws]);
    }
    const skills = nodePath.join(d, "skills.ext4");
    await fs.rm(skills, { force: true });
    mkfsFrom(spec.skillsDir, skills, "skills", "16M");
    const token = nodePath.join(d, "token.raw");
    await fs.rm(token, { force: true });
    await fs.writeFile(token, Buffer.concat([Buffer.from(spec.token, "ascii"), Buffer.alloc(4096 - spec.token.length)]), { mode: 0o600 });
    const ca = spec.inject.length > 0 ? (this.#ca ??= EgressCa.open(this.stateDir)) : undefined;
    const agentCfg = await this.#buildConfigImage(d, spec.agentConfig, ca?.certPem, endpointPlan(spec.endpoints()));
    const dataImage = spec.agentData ? await this.#dataImage(spec.agentData) : null;

    const api = nodePath.join(d, "api.sock");
    const vsock = nodePath.join(d, "vsock.sock");
    await fs.rm(api, { force: true });
    await fs.rm(vsock, { force: true });
    closeHandshakeProxy(vsock, GUEST_VSOCK_PORT);
    // Guest-initiated vsock connections to port P arrive at "<uds_path>_P" on the host.
    this.#egress.get(spec.sessionId)?.close();
    this.#egress.set(
      spec.sessionId,
      startEgressProxy({
        socketPath: `${vsock}_${EGRESS_VSOCK_PORT}`,
        allow: spec.egressAllow,
        auditPath: nodePath.join(d, "egress.log"),
        // Host operator opt-in for a fake-IP resolver (see egress.ts `decide`).
        fakeIpCidr: process.env.EGRESS_FAKE_IP_CIDR || undefined,
        inject: spec.inject,
        ca,
        endpoints: spec.endpoints,
        ...this.egressTest,
      }),
    );
    const config = nodePath.join(d, "config.json");
    await fs.writeFile(
      config,
      JSON.stringify({
        "boot-source": {
          kernel_image_path: this.kernel,
          boot_args: "console=ttyS0 reboot=k panic=1 pci=off ro init=/sbin/agent-init",
        },
        drives: [
          { drive_id: "rootfs", path_on_host: this.rootfs, is_root_device: true, is_read_only: true },
          { drive_id: "workspace", path_on_host: ws, is_root_device: false, is_read_only: false },
          { drive_id: "skills", path_on_host: skills, is_root_device: false, is_read_only: true },
          { drive_id: "token", path_on_host: token, is_root_device: false, is_read_only: true },
          { drive_id: "agentcfg", path_on_host: agentCfg, is_root_device: false, is_read_only: true },
          // vdf: shared by every VM of the Agent, read-only (like the rootfs).
          ...(dataImage ? [{ drive_id: "agentdata", path_on_host: dataImage, is_root_device: false, is_read_only: true }] : []),
        ],
        "machine-config": { vcpu_count: 1, mem_size_mib: this.memMib },
        vsock: { guest_cid: 3, uds_path: vsock },
      }),
      { mode: 0o600 },
    );

    const log = openSync(nodePath.join(d, "console.log"), "w", 0o600);
    try {
      const child = spawn(this.bin, ["--api-sock", api, "--config-file", config], {
        detached: true,
        stdio: ["ignore", log, log],
        // An empty environment: the platform process holds the model key, and a VMM
        // needs nothing from it. Nothing the runtime holds should reach a VM's process.
        env: {},
      });
      child.unref();
      if (child.pid === undefined) throw new Error(`failed to spawn ${this.bin}`);
      await fs.writeFile(nodePath.join(d, "pid"), `${child.pid}\n`, { mode: 0o600 });
      await unlinkOnceOpen(child.pid, agentCfg);
    } finally {
      closeSync(log);
    }
  }

  /**
   * One read-only ext4 per Agent content version, built on first use and shared by every
   * VM of that Agent. Older versions are unlinked once a newer one exists; a VM still
   * running on one keeps reading it through its open file.
   */
  async #dataImage(data: NonNullable<SandboxSpec["agentData"]>): Promise<string> {
    const dir = nodePath.join(this.root, ".agent-data");
    await fs.mkdir(dir, { recursive: true, mode: 0o700 });
    const img = nodePath.join(dir, `${data.agentId}-${data.version}.ext4`);
    if (!existsSync(img)) {
      let bytes = 0;
      for (const f of await fs.readdir(data.dir)) bytes += (await fs.stat(nodePath.join(data.dir, f))).size;
      // ext4 metadata and slack: 15% plus 32 MiB is ample for a flat directory.
      const mib = Math.ceil((bytes * 1.15) / (1 << 20)) + 32;
      // Two Sessions of one Agent may start together: each builds its own temp image.
      const tmp = `${img}.${crypto.randomBytes(4).toString("hex")}.tmp`;
      mkfsFrom(data.dir, tmp, "agentdata", `${mib}M`);
      await fs.rename(tmp, img);
    }
    for (const f of await fs.readdir(dir)) {
      if (dataImageOf(data.agentId).test(f) && f !== nodePath.basename(img)) await fs.rm(nodePath.join(dir, f), { force: true });
    }
    return img;
  }

  /** Forget an Agent's data images (the Agent was deleted). */
  async dropAgentData(agentId: string): Promise<void> {
    const dir = nodePath.join(this.root, ".agent-data");
    for (const f of await fs.readdir(dir).catch(() => [] as string[])) {
      if (dataImageOf(agentId).test(f)) await fs.rm(nodePath.join(dir, f), { force: true });
    }
  }

  /**
   * `env` (0600, read by guest init), `config/` (0755/0644, bound for the tenant) and, when
   * the Agent has injected credentials, `trust-ca.pem` for the daemon's -trust-ca.
   */
  async #buildConfigImage(d: string, cfg: AgentSettings, trustPem: string | undefined, plan: readonly EndpointRoute[]): Promise<string> {
    const src = nodePath.join(d, "agent-config");
    const img = nodePath.join(d, "agent-config.ext4");
    await fs.rm(src, { recursive: true, force: true });
    await fs.rm(img, { force: true });
    await fs.mkdir(src, { mode: 0o700 });
    try {
      await writeConfigFiles(nodePath.join(src, "config"), cfg);
      await fs.writeFile(nodePath.join(src, "env"), envLines({ ...cfg.env, ...(trustPem ? TRUST_ENV : {}) }), { mode: 0o600 });
      if (trustPem) await fs.writeFile(nodePath.join(src, "trust-ca.pem"), trustPem, { mode: 0o644 });
      if (plan.length > 0) {
        // `<listen> <target>` per line for egressfwd; hosts is bound over /etc/hosts by init.
        await fs.writeFile(nodePath.join(src, "endpoints"), plan.map((r) => `${r.alias}:${r.port} ${r.target}\n`).join(""), { mode: 0o644 });
        await fs.writeFile(nodePath.join(src, "hosts"), hostsFile(plan), { mode: 0o644 });
      }
      run("mkfs.ext4", ["-q", "-L", "agentcfg", "-d", src, img, "8M"]);
      await fs.chmod(img, 0o600);
    } finally {
      await fs.rm(src, { recursive: true, force: true });
    }
    return img;
  }

  async stop(sessionId: string): Promise<void> {
    const d = this.dirOf(sessionId);
    closeHandshakeProxy(nodePath.join(d, "vsock.sock"), GUEST_VSOCK_PORT);
    this.#egress.get(sessionId)?.close();
    this.#egress.delete(sessionId);
    await fs.rm(nodePath.join(d, "agent-config.ext4"), { force: true });
    const pid = this.#ownPid(sessionId);
    if (pid === null) return;
    // Graceful first: the guest flushes the workspace and reboots, which ends the VMM.
    await ctrlAltDel(nodePath.join(d, "api.sock")).catch(() => {});
    if (await waitExit(pid, 5_000)) return;
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      return;
    }
    await waitExit(pid, 2_000);
  }

  async destroy(sessionId: string): Promise<void> {
    await this.stop(sessionId);
    await fs.rm(this.dirOf(sessionId), { recursive: true, force: true });
  }

  isRunning(sessionId: string): boolean {
    return this.#ownPid(sessionId) !== null;
  }

  workspaceExists(sessionId: string): boolean {
    return existsSync(nodePath.join(this.dirOf(sessionId), "workspace.ext4"));
  }

  networkNote(egressAllow: readonly string[]): string {
    if (egressAllow.includes("*")) {
      return "This sandbox has no direct network access. HTTPS (port 443 only) to any public website is " +
        "available through the proxy already set in HTTPS_PROXY; internal and private addresses are refused. " +
        "For Python packages create a virtualenv in /workspace (python3 -m venv /workspace/.venv).";
    }
    return egressAllow.length === 0
      ? "This sandbox has no internet access."
      : "This sandbox has no direct network access. HTTPS (port 443 only) is available through the " +
          `proxy already set in HTTPS_PROXY, and only to: ${egressAllow.join(", ")} (and their subdomains). ` +
          "Everything else is refused by the platform; do not try to work around it. For Python packages " +
          "create a virtualenv in /workspace (python3 -m venv /workspace/.venv) and pip install into it.";
  }

  /**
   * The recorded pid, but only if it is still THIS Session's firecracker: a pid can be
   * reused after a reboot, and signalling an unrelated process is not a recovery step.
   */
  #ownPid(sessionId: string): number | null {
    const d = this.dirOf(sessionId);
    let pid: number;
    try {
      pid = Number(readFileSync(nodePath.join(d, "pid"), "utf8").trim());
    } catch {
      return null;
    }
    if (!Number.isInteger(pid) || pid <= 1) return null;
    try {
      const cmdline = readFileSync(`/proc/${pid}/cmdline`, "utf8");
      return cmdline.includes(nodePath.join(d, "config.json")) ? pid : null;
    } catch {
      return null;
    }
  }
}

/** Exactly this Agent's images: "data" must never match "data-ab12"'s. */
const dataImageOf = (agentId: string): RegExp => new RegExp(`^${agentId.replace(/[^a-z0-9-]/g, "")}-[0-9a-f]{16}\\.ext4$`);

/**
 * An ext4 image holding exactly `src`. mkfs always adds lost+found, which the tenant would
 * then see in /skills or /agent/data; it is removed again (best effort: it is root-only
 * and harmless, only noise to the model).
 */
function mkfsFrom(src: string, img: string, label: string, size: string): void {
  run("mkfs.ext4", ["-q", "-L", label, "-d", src, img, size]);
  spawnSync("debugfs", ["-w", "-R", "rmdir lost+found", img], { stdio: "ignore" });
}

function run(cmd: string, args: string[]): void {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed: ${r.stderr || r.stdout}`);
}

/**
 * Unlink `file` once process `pid` has it open (the VMM keeps reading the inode). If the
 * VMM never opens it -- it failed to boot -- the file is removed anyway: a VM that did not
 * start needs no config, and the next start builds a fresh one.
 */
async function unlinkOnceOpen(pid: number, file: string): Promise<void> {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    let fds: string[];
    try {
      fds = await fs.readdir(`/proc/${pid}/fd`);
    } catch {
      break; // exited
    }
    const open = await Promise.all(fds.map((fd) => fs.readlink(`/proc/${pid}/fd/${fd}`).catch(() => "")));
    if (open.includes(file)) break;
    await new Promise((r) => setTimeout(r, 20));
  }
  await fs.rm(file, { force: true });
}

function ctrlAltDel(apiSock: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const req = http.request(
      { socketPath: apiSock, path: "/actions", method: "PUT", headers: { "content-type": "application/json" }, timeout: 2_000 },
      (res) => {
        res.resume();
        res.on("end", () => (res.statusCode === 204 ? resolve() : reject(new Error(`SendCtrlAltDel: HTTP ${res.statusCode}`))));
      },
    );
    req.on("error", reject);
    req.on("timeout", () => req.destroy(new Error("SendCtrlAltDel timed out")));
    req.end(JSON.stringify({ action_type: "SendCtrlAltDel" }));
  });
}

async function waitExit(pid: number, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    try {
      process.kill(pid, 0);
    } catch {
      return true;
    }
    if (Date.now() > deadline) return false;
    await new Promise((r) => setTimeout(r, 50));
  }
}
