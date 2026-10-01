/**
 * One sandbox per Session: one daemon container plus one Docker volume for its workspace.
 *
 * The daemon is pinned to ONE session for the life of its process, structurally:
 * `-session-dir` never reaches the gRPC server, and the daemon `pivot_root`s its own
 * process into that session root (`daemon/namespace_linux.go`). So which Session an RPC
 * reaches is decided entirely by WHICH DAEMON it is sent to -- the transport is the
 * identity, and the wire carries no Session id (core-principles §7).
 *
 * # Durable workspace
 *
 * The container is disposable; the volume is not. `-session-dir /sessions/one` lives on
 * the per-Session volume mounted at `/sessions`, and the daemon bind-mounts it at
 * `/workspace` inside its private mount namespace. Removing and re-running the container
 * therefore keeps the workspace, while no other Session's container ever mounts that
 * volume. A volume, not a host directory: no host path is shared into the sandbox.
 *
 * # Per-Session credential
 *
 * Each daemon gets its own token, derived by HMAC from a per-install secret seed kept in
 * the state directory (0600). The earlier rig derived tokens from a PUBLISHED constant,
 * which is fine for a loopback-only demo and wrong the moment tenant code runs next to
 * other Sessions: sandboxes are not network-isolated from each other yet, so a public
 * seed would let one sandbox compute another's token. This is depth, not the boundary.
 */
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import * as os from "node:os";
import { spawnSync } from "node:child_process";

export const IMAGE = process.env.AGENTENV_IMAGE ?? "agentenvd:dev";

export const containerName = (sessionId: string): string => `agentenv-${sessionId}`;
export const volumeName = (sessionId: string): string => `agentenv-ws-${sessionId}`;
export const transportFor = (daemonPort: number): string => `tcp://127.0.0.1:${daemonPort}`;

export function deriveToken(seed: string, sessionId: string): string {
  return crypto.createHmac("sha256", seed).update(sessionId).digest("hex");
}

function docker(args: string[], opts: { check?: boolean } = {}): { code: number; out: string } {
  const r = spawnSync("docker", args, { encoding: "utf8" });
  const out = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim();
  if (opts.check && r.status !== 0) throw new Error(`docker ${args.join(" ")} failed:\n${out}`);
  return { code: r.status ?? -1, out };
}

export function assertImageBuilt(): void {
  if (docker(["image", "inspect", IMAGE]).code !== 0) {
    throw new Error(`${IMAGE} is not built. Run \`make daemon-image\` first.`);
  }
}

/**
 * The daemon unlinks its token file right after reading it, so the file DISAPPEARING is a
 * precise, in-band signal that this specific daemon booted and authenticated. Mount the
 * DIRECTORY, never the file: a single-file bind mount is busy inside the container, the
 * unlink fails, and "read once, then unlinked" quietly becomes false.
 */
async function waitForTokenConsumed(tokenFile: string, name: string, timeoutMs = 15_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    if (await fs.stat(tokenFile).then(() => false, () => true)) return;
    if (Date.now() > deadline) {
      throw new Error(
        `${name}: the daemon did not consume its token file within ${timeoutMs}ms, so it never ` +
          `authenticated. Container log:\n${docker(["logs", "--tail", "20", name]).out}`,
      );
    }
    await new Promise((r) => setTimeout(r, 100));
  }
}

export interface SandboxSpec {
  readonly sessionId: string;
  readonly daemonPort: number;
  readonly skillsDir: string;
  readonly token: string;
}

/**
 * (Re)start the Session's container. Always replaces any existing container of that name:
 * a daemon's token is consumed at boot, so a container left over from a previous runtime
 * process is not one this process can prove it authenticated. The volume is reused.
 */
export async function startSandbox(spec: SandboxSpec): Promise<void> {
  const name = containerName(spec.sessionId);
  docker(["rm", "-f", name]);

  const tokDir = await fs.mkdtemp(nodePath.join(os.tmpdir(), `agentenv-tok-${spec.sessionId}-`));
  await fs.chmod(tokDir, 0o700);
  const tokFile = nodePath.join(tokDir, "agentenv-token");
  await fs.writeFile(tokFile, `${spec.token}\n`);
  // After the write: writeFile's mode is masked by umask, and the daemon refuses any
  // token file readable by group or other.
  await fs.chmod(tokFile, 0o600);

  try {
    docker(
      [
        "run", "-d", "--name", name,
        "--label", "agent-platform.session=" + spec.sessionId,
        "--cap-add", "SYS_ADMIN", "--security-opt", "seccomp=unconfined",
        // Loopback only, always: this port is the daemon's ROOT file API.
        "-p", `127.0.0.1:${spec.daemonPort}:9090`,
        "-v", `${volumeName(spec.sessionId)}:/sessions`,
        "-v", `${spec.skillsDir}:/skills-src:ro`,
        "-v", `${tokDir}:/rig-token`,
        IMAGE,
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
    await waitForTokenConsumed(tokFile, name);
  } finally {
    await fs.rm(tokDir, { recursive: true, force: true });
  }
}

/** Stop the container. The workspace volume survives unless `dropWorkspace` is set. */
export function removeSandbox(sessionId: string, opts: { dropWorkspace: boolean }): void {
  docker(["rm", "-f", containerName(sessionId)]);
  if (opts.dropWorkspace) docker(["volume", "rm", "-f", volumeName(sessionId)]);
}

export function volumeExists(sessionId: string): boolean {
  return docker(["volume", "inspect", volumeName(sessionId)]).code === 0;
}
