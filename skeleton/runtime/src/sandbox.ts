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
import { startEgressProxy, type EgressProxy } from "./egress.ts";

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
}

export type EngineName = SandboxEngine["name"];

export function defaultEngineName(): EngineName {
  const v = process.env.SANDBOX_ENGINE;
  if (v === "docker" || v === "firecracker") return v;
  if (v !== undefined) throw new Error(`SANDBOX_ENGINE must be docker or firecracker, got ${JSON.stringify(v)}`);
  return process.platform === "linux" ? "firecracker" : "docker";
}

/** `stateDir` hosts the Firecracker engine's per-Session disks; Docker uses volumes. */
export function createEngine(name: EngineName, stateDir: string): SandboxEngine {
  return name === "firecracker" ? new FirecrackerEngine(nodePath.join(stateDir, "sandboxes")) : new DockerEngine();
}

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
  readonly image = process.env.AGENTENV_IMAGE ?? "agentenvd:dev";

  containerName = (sessionId: string): string => `agentenv-${sessionId}`;
  volumeName = (sessionId: string): string => `agentenv-ws-${sessionId}`;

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
          this.image,
          "-isolate",
          "-session-dir", "/sessions/one",
          "-skills-dir", "/skills-src",
          "-root", "/", "-addr", "/",
          "-listen", "tcp://0.0.0.0:9090",
          "-session-env-file", "/run/session-env",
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

  async stop(sessionId: string): Promise<void> {
    docker(["rm", "-f", this.containerName(sessionId)]);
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
 * vdc skills (read-only ext4 of the template's skills), vdd token (raw, read-only).
 *
 * VMs are started in their own process group, so a Ctrl-C in the terminal that runs the
 * platform does not kill them mid-write; `stop` asks the guest to shut down (Ctrl-Alt-Del
 * -> daemon exits -> sync -> reboot, which ends the VMM) and only then escalates.
 */
export class FirecrackerEngine implements SandboxEngine {
  readonly name = "firecracker" as const;
  readonly home = process.env.FC_HOME ?? nodePath.join(os.homedir(), ".local/opt/firecracker");
  readonly bin = nodePath.join(this.home, "firecracker");
  readonly kernel = nodePath.join(this.home, process.env.FC_KERNEL ?? "vmlinux-6.1.155");
  readonly rootfs = nodePath.join(this.home, "rootfs.ext4");
  readonly memMib = Number(process.env.FC_MEM_MIB ?? 256);
  readonly workspaceSize = process.env.FC_WORKSPACE_SIZE ?? "1G";

  readonly #egress = new Map<string, EgressProxy>();

  constructor(readonly root: string) {}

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
    run("mkfs.ext4", ["-q", "-L", "skills", "-d", spec.skillsDir, skills, "16M"]);
    const token = nodePath.join(d, "token.raw");
    await fs.rm(token, { force: true });
    await fs.writeFile(token, Buffer.concat([Buffer.from(spec.token, "ascii"), Buffer.alloc(4096 - spec.token.length)]), { mode: 0o600 });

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
    } finally {
      closeSync(log);
    }
  }

  async stop(sessionId: string): Promise<void> {
    const d = this.dirOf(sessionId);
    closeHandshakeProxy(nodePath.join(d, "vsock.sock"), GUEST_VSOCK_PORT);
    this.#egress.get(sessionId)?.close();
    this.#egress.delete(sessionId);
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
      ? "This sandbox has no network access at all."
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

function run(cmd: string, args: string[]): void {
  const r = spawnSync(cmd, args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`${cmd} ${args.join(" ")} failed: ${r.stderr || r.stdout}`);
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
