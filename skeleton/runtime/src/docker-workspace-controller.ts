import { execFile } from "node:child_process";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import type { FleetDockerWorkspaceBinding } from "./fleet.ts";
import type {
  QuiescedWorkspaceCompletion,
  WorkspaceQuiescenceController,
} from "./workspace-durability-service.ts";

interface DockerInspectRecord {
  readonly Id?: unknown;
  readonly Name?: unknown;
  readonly Image?: unknown;
  readonly Config?: { readonly Labels?: Record<string, string> | null } | null;
  readonly State?: { readonly Running?: unknown; readonly Paused?: unknown } | null;
  readonly HostConfig?: {
    readonly PortBindings?: Record<string, readonly {
      readonly HostIp?: unknown;
      readonly HostPort?: unknown;
    }[] | null> | null;
  } | null;
  readonly Mounts?: readonly {
    readonly Type?: unknown;
    readonly Source?: unknown;
    readonly Destination?: unknown;
    readonly RW?: unknown;
  }[] | null;
  readonly NetworkSettings?: {
    readonly Ports?: Record<string, readonly {
      readonly HostIp?: unknown;
      readonly HostPort?: unknown;
    }[] | null> | null;
  } | null;
}

function positiveBoundedInteger(value: number, name: string, maximum: number): number {
  if (!Number.isSafeInteger(value) || value < 1 || value > maximum) {
    throw new TypeError(`${name} must be an integer from 1 through ${maximum}`);
  }
  return value;
}

function runDocker(args: readonly string[], timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      "docker",
      [...args],
      { encoding: "utf8", maxBuffer: 1 << 20, timeout: timeoutMs, killSignal: "SIGKILL" },
      (error, stdout, stderr) => {
        if (error) {
          reject(new Error(`docker ${args[0] ?? "command"} failed: ${(stderr || error.message).trim()}`));
          return;
        }
        resolve(stdout.trim());
      },
    );
  });
}

function parseInspect(raw: string, containerId: string): DockerInspectRecord {
  let records: unknown;
  try {
    records = JSON.parse(raw) as unknown;
  } catch (error) {
    throw new Error(`Docker inspect for ${containerId} returned invalid JSON: ${String(error)}`);
  }
  if (!Array.isArray(records) || records.length !== 1 || records[0] === null || typeof records[0] !== "object") {
    throw new Error(`Docker inspect for ${containerId} did not resolve exactly one container`);
  }
  return records[0] as DockerInspectRecord;
}

function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error(`non-Error thrown: ${String(error)}`);
}

async function validateBindingFilesystem(binding: FleetDockerWorkspaceBinding): Promise<void> {
  if (!/^[a-f0-9]{64}$/.test(binding.containerId)) {
    throw new TypeError("Docker Workspace binding has an invalid immutable container id");
  }
  if (!/^[a-f0-9]{64}$/.test(binding.baseImageDigest)) {
    throw new TypeError("Docker Workspace binding has an invalid image digest");
  }
  if (
    !nodePath.isAbsolute(binding.workspaceRoot) || binding.workspaceRoot.includes("\0") ||
    nodePath.resolve(binding.workspaceRoot) !== binding.workspaceRoot ||
    binding.workspaceRoot === nodePath.parse(binding.workspaceRoot).root
  ) {
    throw new TypeError("Docker Workspace binding path must be canonical, absolute, and non-root");
  }
  const parent = await fs.lstat(nodePath.dirname(binding.workspaceRoot));
  const root = await fs.lstat(binding.workspaceRoot);
  if (!parent.isDirectory() || parent.isSymbolicLink() || !root.isDirectory() || root.isSymbolicLink()) {
    throw new Error("Docker Workspace binding must use real controller directories");
  }
  if (
    typeof process.getuid === "function" &&
    (parent.uid !== process.getuid() || (parent.mode & 0o077) !== 0)
  ) {
    throw new Error("Docker Workspace parent must be current-user-owned and mode 0700");
  }
}

async function inspectBindingState(
  binding: FleetDockerWorkspaceBinding,
  commandTimeoutMs: number,
): Promise<boolean> {
  const raw = await runDocker(["inspect", binding.containerId], commandTimeoutMs);
  const record = parseInspect(raw, binding.containerId);
  if (record.Id !== binding.containerId) throw new Error("Docker inspect returned a different container identity");
  const name = typeof record.Name === "string" && record.Name.startsWith("/")
    ? record.Name.slice(1)
    : record.Name;
  if (name !== binding.containerName) throw new Error("Docker sandbox name changed from its route binding");
  if (record.Image !== `sha256:${binding.baseImageDigest}`) {
    throw new Error("Docker sandbox image changed from its trusted binding");
  }
  if (record.State?.Running !== true || typeof record.State.Paused !== "boolean") {
    throw new Error("Docker sandbox is not running with a definite pause state");
  }
  const labels = record.Config?.Labels ?? {};
  const platformLabels = Object.fromEntries(
    Object.entries(labels)
      .filter(([key]) => key.startsWith("com.agent-platform."))
      .sort(([left], [right]) => left.localeCompare(right)),
  );
  if (
    JSON.stringify(platformLabels) !==
    JSON.stringify(Object.fromEntries(Object.entries(binding.platformLabels).sort(([left], [right]) => left.localeCompare(right))))
  ) {
    throw new Error("Docker sandbox platform label set changed from its route binding");
  }
  const mounts = (record.Mounts ?? []).filter((mount) => mount.Type === "bind");
  if (mounts.length !== 3) throw new Error("Docker sandbox no longer has exactly three bind mounts");
  const actualMounts = mounts.map((mount) => {
    if (
      typeof mount.Source !== "string" || typeof mount.Destination !== "string" ||
      typeof mount.RW !== "boolean"
    ) {
      throw new Error("Docker sandbox returned an incomplete bind mount");
    }
    return { source: mount.Source, destination: mount.Destination, mode: mount.RW ? "rw" : "ro" };
  }).sort((left, right) => left.destination.localeCompare(right.destination));
  const expectedMounts = [...binding.bindMounts].sort((left, right) => left.destination.localeCompare(right.destination));
  if (JSON.stringify(actualMounts) !== JSON.stringify(expectedMounts)) {
    throw new Error("Docker sandbox bind set changed from its route binding");
  }

  const parsePorts = (
    source: Readonly<Record<string, readonly { readonly HostIp?: unknown; readonly HostPort?: unknown }[] | null>>,
  ): Array<{ hostIp: string; hostPort: number; guestPort: number; protocol: string }> => {
    const parsed: Array<{ hostIp: string; hostPort: number; guestPort: number; protocol: string }> = [];
    for (const [guestBinding, hostBindings] of Object.entries(source)) {
      if (hostBindings === null) continue;
      const match = /^(\d+)\/(tcp|udp)$/.exec(guestBinding);
      if (!match) throw new Error("Docker sandbox returned an invalid published-port key");
      for (const hostBinding of hostBindings) {
        parsed.push({
          hostIp: String(hostBinding.HostIp),
          hostPort: Number(hostBinding.HostPort),
          guestPort: Number(match[1]),
          protocol: match[2]!,
        });
      }
    }
    return parsed;
  };
  const configuredPorts = parsePorts(record.HostConfig?.PortBindings ?? {});
  const publishedPorts = parsePorts(record.NetworkSettings?.Ports ?? {});
  if (
    JSON.stringify(configuredPorts) !== JSON.stringify(binding.publishedPorts) ||
    JSON.stringify(publishedPorts) !== JSON.stringify(binding.publishedPorts)
  ) {
    throw new Error("Docker sandbox published-port set changed from its route binding");
  }
  return record.State.Paused;
}

async function inspectBinding(
  binding: FleetDockerWorkspaceBinding,
  expectedPaused: boolean,
  commandTimeoutMs: number,
): Promise<void> {
  const paused = await inspectBindingState(binding, commandTimeoutMs);
  if (paused !== expectedPaused) {
    throw new Error(`Docker sandbox is not running with paused=${expectedPaused}`);
  }
}

/** Exact-id absence proof used to close the crash window after `docker rm`. */
export async function assertDockerContainerAbsent(containerId: string, commandTimeoutMs: number): Promise<void> {
  if (!/^[a-f0-9]{64}$/.test(containerId)) throw new TypeError("Docker container id is invalid");
  const timeout = positiveBoundedInteger(commandTimeoutMs, "commandTimeoutMs", 60_000);
  await new Promise<void>((resolve, reject) => {
    execFile(
      "docker",
      ["inspect", containerId],
      { encoding: "utf8", maxBuffer: 1 << 20, timeout, killSignal: "SIGKILL" },
      (error, stdout, stderr) => {
        if (!error) {
          reject(new Error(`Docker container ${containerId} still exists`));
          return;
        }
        const detail = `${stdout}${stderr}${error.message}`;
        if (/No such (object|container)/i.test(detail) && detail.includes(containerId)) {
          resolve();
          return;
        }
        reject(new Error(`Docker could not prove container ${containerId} absent: ${detail.trim()}`));
      },
    );
  });
}

/**
 * Docker functional-preview implementation of the Workspace quiescence contract.
 *
 * It acts only on an immutable container id. A reusable container name is never an
 * authority input, so a late release cannot unpause a replacement sandbox (ABA).
 */
export class DockerWorkspaceController implements WorkspaceQuiescenceController {
  readonly workspaceRoot: string;
  readonly #binding: FleetDockerWorkspaceBinding;
  readonly #commandTimeoutMs: number;
  #busy = false;

  private constructor(binding: FleetDockerWorkspaceBinding, commandTimeoutMs: number) {
    this.#binding = binding;
    this.workspaceRoot = binding.workspaceRoot;
    this.#commandTimeoutMs = commandTimeoutMs;
  }

  static async open(
    binding: FleetDockerWorkspaceBinding,
    options: { readonly commandTimeoutMs: number },
  ): Promise<DockerWorkspaceController> {
    await validateBindingFilesystem(binding);
    const commandTimeoutMs = positiveBoundedInteger(options.commandTimeoutMs, "commandTimeoutMs", 60_000);
    const controller = new DockerWorkspaceController(binding, commandTimeoutMs);
    await controller.#inspect(false);
    return controller;
  }

  async #inspect(expectedPaused: boolean): Promise<void> {
    await inspectBinding(this.#binding, expectedPaused, this.#commandTimeoutMs);
  }

  async withQuiescedWorkspace<T>(callback: () => Promise<T>): Promise<QuiescedWorkspaceCompletion<T>> {
    if (this.#busy) throw new Error("Docker Workspace quiescence is already active");
    this.#busy = true;
    let paused = false;
    let callbackResult: T | undefined;
    let operationFailed = false;
    let callbackError: unknown;
    try {
      await this.#inspect(false);
      await runDocker(["pause", this.#binding.containerId], this.#commandTimeoutMs);
      paused = true;
      await this.#inspect(true);
      callbackResult = await callback();
    } catch (error) {
      operationFailed = true;
      callbackError = error;
    }
    let releaseFailed = false;
    let releaseError: unknown;
    if (paused) {
      try {
        await this.#inspect(true);
        await runDocker(["unpause", this.#binding.containerId], this.#commandTimeoutMs);
        await this.#inspect(false);
      } catch (error) {
        releaseFailed = true;
        releaseError = error;
      }
    }
    this.#busy = false;
    if (operationFailed) {
      if (releaseFailed) {
        throw new AggregateError(
          [callbackError, releaseError],
          "Workspace publication failed and the exact Docker sandbox could not be released",
        );
      }
      throw callbackError;
    }
    if (releaseFailed) {
      return {
        value: callbackResult as T,
        release: { status: "FAILED", error: asError(releaseError) },
      };
    }
    return { value: callbackResult as T, release: { status: "RELEASED" } };
  }
}

/**
 * Destroy-barrier controller. It never unpauses: once frozen, the exact container
 * stays frozen until its committed Workspace is removed by immutable id.
 */
export class DockerWorkspaceRetirementController {
  readonly workspaceRoot: string;
  readonly containerId: string;
  readonly #binding: FleetDockerWorkspaceBinding;
  readonly #commandTimeoutMs: number;
  #frozen: boolean;
  #busy = false;

  get frozen(): boolean {
    return this.#frozen;
  }

  private constructor(binding: FleetDockerWorkspaceBinding, commandTimeoutMs: number, frozen: boolean) {
    this.#binding = binding;
    this.workspaceRoot = binding.workspaceRoot;
    this.containerId = binding.containerId;
    this.#commandTimeoutMs = commandTimeoutMs;
    this.#frozen = frozen;
  }

  static async open(
    binding: FleetDockerWorkspaceBinding,
    options: { readonly commandTimeoutMs: number },
  ): Promise<DockerWorkspaceRetirementController> {
    await validateBindingFilesystem(binding);
    const commandTimeoutMs = positiveBoundedInteger(options.commandTimeoutMs, "commandTimeoutMs", 60_000);
    const frozen = await inspectBindingState(binding, commandTimeoutMs);
    return new DockerWorkspaceRetirementController(binding, commandTimeoutMs, frozen);
  }

  async freeze(): Promise<void> {
    if (this.#busy) throw new Error("Docker Workspace retirement is already active");
    this.#busy = true;
    try {
      const alreadyFrozen = await inspectBindingState(this.#binding, this.#commandTimeoutMs);
      if (!alreadyFrozen) await runDocker(["pause", this.containerId], this.#commandTimeoutMs);
      await inspectBinding(this.#binding, true, this.#commandTimeoutMs);
      this.#frozen = true;
    } finally {
      this.#busy = false;
    }
  }

  async whileFrozen<T>(callback: () => Promise<T>): Promise<T> {
    if (this.#busy) throw new Error("Docker Workspace retirement is already active");
    if (!this.#frozen) throw new Error("Docker Workspace must be frozen before capture");
    this.#busy = true;
    try {
      await inspectBinding(this.#binding, true, this.#commandTimeoutMs);
      const value = await callback();
      await inspectBinding(this.#binding, true, this.#commandTimeoutMs);
      return value;
    } finally {
      this.#busy = false;
    }
  }

  async removeFrozen(): Promise<void> {
    if (this.#busy) throw new Error("Docker Workspace retirement is already active");
    if (!this.#frozen) throw new Error("Docker Workspace must be frozen before removal");
    this.#busy = true;
    try {
      await inspectBinding(this.#binding, true, this.#commandTimeoutMs);
      await runDocker(["rm", "-f", this.containerId], this.#commandTimeoutMs);
      await assertDockerContainerAbsent(this.containerId, this.#commandTimeoutMs);
    } finally {
      this.#busy = false;
    }
  }
}
