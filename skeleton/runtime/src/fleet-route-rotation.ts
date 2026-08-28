/**
 * Ensure-versus-rotation refusal control.
 *
 * A repeated `fleet up` must Health-check the exact ACTIVE fleet and preserve every
 * route/container/credential identity. Durable replacement, old-channel rejection and
 * same-address ABA remain unimplemented. Until a schema-v11 operation-id rotation
 * authority exists, `fleet rotate` must refuse without changing any authority row or
 * fleet-owned Docker container.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import * as crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import type { VsockExecutionEnv } from "./vsock-env.ts";
import { executionEnvForSessionRoute } from "./session-route-env.ts";
import {
  assertCurrentSessionRoute,
  fleetAuthorityDatabasePath,
  fleetOwnerOf,
  loadFleet,
  loadSessionRoutes,
  type Fleet,
  type SessionRoute,
} from "./fleet.ts";

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function eventuallyHealthy(env: VsockExecutionEnv, label: string): Promise<void> {
  const deadline = Date.now() + 15_000;
  let last: unknown;
  while (Date.now() < deadline) {
    try {
      const h = await env.health();
      if (
        h.root !== "/" ||
        !h.openat2ResolveSupported ||
        !h.isolated ||
        !h.networkIsolated ||
        !h.tenantExecHardened
      ) {
        throw new Error(
          `root=${h.root}, openat2=${h.openat2ResolveSupported}, isolation=${h.isolated}, ` +
            `network=${h.networkIsolated}, tenantHardened=${h.tenantExecHardened}`,
        );
      }
      return;
    } catch (e) {
      last = e;
      await pause(100);
    }
  }
  throw new Error(`${label} never became healthy: ${String(last)}`);
}

function exactRouteIdentity(route: SessionRoute): unknown {
  return {
    orgId: route.orgId,
    agentId: route.agentId,
    sessionId: route.sessionId,
    rigSlotId: route.rigSlotId,
    slotId: route.slotId,
    scopeId: route.scopeId,
    scopeEpoch: route.scopeEpoch,
    batchId: route.batchId,
    batchMemberOrdinal: route.batchMemberOrdinal,
    deploymentEpoch: route.deploymentEpoch,
    routeId: route.routeId,
    generation: route.generation,
    sandboxInstanceId: route.sandboxInstanceId,
    configRevision: route.configRevision,
    configVersion: route.configVersion,
    configDigest: route.configDigest,
    resolvedBundleDigest: route.resolvedBundleDigest,
    containerName: route.containerName,
    bootstrapRef: route.bootstrapRef,
    expectedWorkspaceManifestId: route.expectedWorkspaceManifestId,
    expectedWorkspaceRevision: route.expectedWorkspaceRevision,
    baseImageDigest: route.baseImageDigest,
    labelSetDigest: route.labelSetDigest,
    labelSet: Object.fromEntries(Object.entries(route.labelSet).sort(([left], [right]) => left.localeCompare(right))),
    skillsMountSource: route.skillsMountSource,
    workspaceMountSource: route.workspaceMountSource,
    hostIp: route.hostIp,
    hostPort: route.hostPort,
    guestPort: route.guestPort,
    transport: route.transport,
    token: route.token,
    activationToken: route.activationToken,
    routeSecret: route.routeSecret,
    expiresAtMs: route.expiresAtMs,
  };
}

function canonicalValue(value: unknown): unknown {
  if (typeof value === "bigint") return { bigint: value.toString() };
  if (value instanceof Uint8Array) return { blobHex: Buffer.from(value).toString("hex") };
  if (Array.isArray(value)) return value.map(canonicalValue);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([key, entry]) => [key, canonicalValue(entry)]),
    );
  }
  return value;
}

function canonicalUnorderedSequence(value: unknown): unknown {
  if (!Array.isArray(value)) return canonicalValue(value);
  return value
    .map(canonicalValue)
    .sort((left, right) => JSON.stringify(left).localeCompare(JSON.stringify(right)));
}

function authoritySnapshot(fleet: Fleet): string {
  const database = new DatabaseSync(fleetAuthorityDatabasePath(fleet), { readOnly: true });
  try {
    const migration = database.prepare(
      `SELECT version FROM platform_schema_migrations
       WHERE component = 'route-turn-authority'`,
    ).get() as { version?: unknown } | undefined;
    assert.equal(migration?.version, 11, "rotation refusal gate requires schema-v11 authority");

    const tables = database.prepare(
      `SELECT name, sql FROM sqlite_schema WHERE type = 'table' ORDER BY name`,
    ).all() as Array<{ name?: unknown; sql?: unknown }>;
    const snapshot = tables.map(({ name, sql }) => {
      if (typeof name !== "string") throw new Error("SQLite returned a table without a string name");
      const quoted = `"${name.replaceAll('"', '""')}"`;
      return {
        name,
        sql,
        rows: database.prepare(`SELECT * FROM ${quoted} ORDER BY rowid`).all().map(canonicalValue),
      };
    });
    return JSON.stringify(canonicalValue(snapshot));
  } finally {
    database.close();
  }
}

function checkedDocker(args: readonly string[], context: string): string {
  const result = spawnSync("docker", [...args], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`${context}: ${result.stderr ?? result.stdout ?? result.error?.message ?? "docker failed"}`);
  }
  return (result.stdout ?? "").trim();
}

function fleetDockerSnapshot(fleet: Fleet): string {
  const listed = checkedDocker(
    [
      "ps",
      "-aq",
      "--no-trunc",
      "--filter",
      `label=com.agent-platform.fleet-owner=${fleetOwnerOf(fleet)}`,
    ],
    "could not list fleet-owned Docker containers",
  );
  const ids = listed === "" ? [] : listed.split(/\s+/).sort();
  for (const id of ids) {
    assert.match(id, /^[a-f0-9]{64}$/, "Docker returned a non-immutable container id");
  }
  const records = ids.map((id) => {
    const raw = checkedDocker(["inspect", id], `could not inspect fleet-owned container ${id}`);
    const parsed = JSON.parse(raw) as unknown;
    assert(Array.isArray(parsed) && parsed.length === 1, `Docker id ${id} did not resolve exactly once`);
    const record = parsed[0] as Record<string, unknown> & { Id?: unknown };
    assert.equal(record?.Id, id, `Docker id ${id} resolved to a different container`);
    const config = record.Config as Record<string, unknown> | null | undefined;
    const state = record.State as Record<string, unknown> | null | undefined;
    const host = record.HostConfig as Record<string, unknown> | null | undefined;
    const network = record.NetworkSettings as Record<string, unknown> | null | undefined;
    const rawNetworks = network?.Networks as Record<string, unknown> | null | undefined;
    const networks = rawNetworks && Object.fromEntries(Object.entries(rawNetworks).map(([name, value]) => {
      const attachment = value as Record<string, unknown> | null;
      return [name, attachment && {
        NetworkID: attachment.NetworkID,
        EndpointID: attachment.EndpointID,
        Gateway: attachment.Gateway,
        IPAddress: attachment.IPAddress,
        IPPrefixLen: attachment.IPPrefixLen,
        IPv6Gateway: attachment.IPv6Gateway,
        GlobalIPv6Address: attachment.GlobalIPv6Address,
        GlobalIPv6PrefixLen: attachment.GlobalIPv6PrefixLen,
        MacAddress: attachment.MacAddress,
      }];
    }));
    return {
      Id: record.Id,
      Name: record.Name,
      Image: record.Image,
      Created: record.Created,
      Path: record.Path,
      Args: record.Args,
      Config: config && {
        Image: config.Image,
        Entrypoint: config.Entrypoint,
        Cmd: config.Cmd,
        User: config.User,
        WorkingDir: config.WorkingDir,
        Labels: config.Labels,
      },
      State: state && {
        Status: state.Status,
        Running: state.Running,
        Paused: state.Paused,
        Restarting: state.Restarting,
        OOMKilled: state.OOMKilled,
        Dead: state.Dead,
        Pid: state.Pid,
        ExitCode: state.ExitCode,
        Error: state.Error,
        StartedAt: state.StartedAt,
        FinishedAt: state.FinishedAt,
      },
      RestartCount: record.RestartCount,
      HostConfig: host && {
        Binds: canonicalUnorderedSequence(host.Binds),
        Mounts: canonicalUnorderedSequence(host.Mounts),
        NetworkMode: host.NetworkMode,
        PortBindings: host.PortBindings,
        CapAdd: canonicalUnorderedSequence(host.CapAdd),
        CapDrop: canonicalUnorderedSequence(host.CapDrop),
        Privileged: host.Privileged,
        SecurityOpt: canonicalUnorderedSequence(host.SecurityOpt),
        PidMode: host.PidMode,
        IpcMode: host.IpcMode,
        UsernsMode: host.UsernsMode,
        ReadonlyRootfs: host.ReadonlyRootfs,
        RestartPolicy: host.RestartPolicy,
      },
      Mounts: canonicalUnorderedSequence(record.Mounts),
      NetworkSettings: network && {
        SandboxID: network.SandboxID,
        SandboxKey: network.SandboxKey,
        Ports: network.Ports,
        Networks: networks,
      },
    };
  });
  return JSON.stringify(canonicalValue({ ids, records }));
}

function snapshotDigest(snapshot: string): string {
  return crypto.createHash("sha256").update(snapshot).digest("hex");
}

function snapshotDifferences(before: string, after: string, limit = 8): readonly string[] {
  const differences: string[] = [];
  const visit = (left: unknown, right: unknown, path: string): void => {
    if (differences.length >= limit || Object.is(left, right)) return;
    if (Array.isArray(left) && Array.isArray(right)) {
      if (left.length !== right.length) differences.push(`${path}.length: ${left.length} -> ${right.length}`);
      for (let index = 0; index < Math.min(left.length, right.length); index += 1) {
        visit(left[index], right[index], `${path}[${index}]`);
      }
      return;
    }
    if (
      left !== null && right !== null && typeof left === "object" && typeof right === "object" &&
      !Array.isArray(left) && !Array.isArray(right)
    ) {
      const leftRecord = left as Record<string, unknown>;
      const rightRecord = right as Record<string, unknown>;
      const keys = [...new Set([...Object.keys(leftRecord), ...Object.keys(rightRecord)])].sort();
      for (const key of keys) visit(leftRecord[key], rightRecord[key], path === "" ? key : `${path}.${key}`);
      return;
    }
    differences.push(`${path}: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`);
  };
  visit(JSON.parse(before), JSON.parse(after), "");
  return Object.freeze(differences);
}

async function stableFleetDockerSnapshot(fleet: Fleet): Promise<string> {
  const deadline = Date.now() + 5_000;
  let previous = fleetDockerSnapshot(fleet);
  while (Date.now() < deadline) {
    await pause(100);
    const current = fleetDockerSnapshot(fleet);
    if (current === previous) return current;
    previous = current;
  }
  throw new Error("fleet-owned Docker state did not become stable before rotate refusal was tested");
}

function fleetDockerEvents(fleet: Fleet, sinceMs: number, untilMs: number): readonly string[] {
  const output = checkedDocker(
    [
      "events",
      "--since",
      new Date(sinceMs).toISOString(),
      "--until",
      new Date(untilMs).toISOString(),
      "--filter",
      "type=container",
      "--filter",
      `label=com.agent-platform.fleet-owner=${fleetOwnerOf(fleet)}`,
      "--format",
      "{{.TimeNano}}|{{.Action}}|{{.Actor.ID}}",
    ],
    "could not audit fleet-owned Docker events during rotate refusal",
  );
  return Object.freeze(output === "" ? [] : output.split("\n"));
}

async function main(): Promise<void> {
  const fleet = await loadFleet();
  const oldRoutes = await loadSessionRoutes(fleet);
  const oldEnvs = new Map<string, VsockExecutionEnv>();

  try {
    for (const spec of fleet.agents) {
      const route = oldRoutes.get(spec.id);
      if (!route) throw new Error(`ACTIVE route set omitted slot ${spec.id}`);
      const env = executionEnvForSessionRoute(route);
      oldEnvs.set(spec.id, env);
      await eventuallyHealthy(env, `${spec.id} old generation`);
      await assertCurrentSessionRoute(fleet, route);
    }

    const restarted = spawnSync(process.execPath, ["--import", "tsx", "src/fleet.ts", "up"], {
      cwd: process.cwd(),
      env: process.env,
      stdio: "inherit",
    });
    if (restarted.status !== 0) throw new Error(`fleet ensure exited ${restarted.status ?? "without status"}`);

    const currentRoutes = await loadSessionRoutes(fleet);
    for (const spec of fleet.agents) {
      const before = oldRoutes.get(spec.id)!;
      const current = currentRoutes.get(spec.id)!;
      assert.deepEqual(exactRouteIdentity(current), exactRouteIdentity(before));
      await assertCurrentSessionRoute(fleet, before);
      await assertCurrentSessionRoute(fleet, current);
      await eventuallyHealthy(oldEnvs.get(spec.id)!, `${spec.id} preserved channel`);
      console.log(
        `  ${spec.id.padEnd(8)} exact generation ${before.generation} and route ${before.routeId} preserved`,
      );
    }

    const authorityBefore = authoritySnapshot(fleet);
    const dockerBefore = await stableFleetDockerSnapshot(fleet);
    const rotateStartedAtMs = Date.now();
    const rotate = spawnSync(
      process.execPath,
      ["--import", "tsx", "src/fleet.ts", "rotate", "--operation-id", "00000000-0000-4000-8000-000000000001"],
      { cwd: process.cwd(), env: process.env, encoding: "utf8", timeout: 30_000 },
    );
    const rotateFinishedAtMs = Date.now();
    const authorityAfter = authoritySnapshot(fleet);
    const dockerAfter = fleetDockerSnapshot(fleet);
    const dockerEvents = fleetDockerEvents(fleet, rotateStartedAtMs - 10, rotateFinishedAtMs + 100);
    const afterRoutes = await loadSessionRoutes(fleet);

    if (authorityAfter !== authorityBefore) {
      throw new Error(
        `refused rotate changed schema-v11 authority state ` +
          `(${snapshotDigest(authorityBefore)} -> ${snapshotDigest(authorityAfter)})`,
      );
    }
    if (dockerAfter !== dockerBefore) {
      throw new Error(
        `refused rotate changed fleet-owned Docker state ` +
          `(${snapshotDigest(dockerBefore)} -> ${snapshotDigest(dockerAfter)}): ` +
          snapshotDifferences(dockerBefore, dockerAfter).join("; "),
      );
    }
    if (dockerEvents.length > 0) {
      throw new Error(`refused rotate emitted fleet-owned Docker event(s): ${dockerEvents.join(", ")}`);
    }
    if (rotate.error) throw rotate.error;
    assert.equal(rotate.signal, null, "rotate refusal was terminated by a signal or timeout");
    assert.equal(typeof rotate.status, "number", "rotate refusal exited without a numeric status");
    assert.notEqual(rotate.status, 0, "unimplemented rotate unexpectedly returned success");
    for (const spec of fleet.agents) {
      const before = currentRoutes.get(spec.id)!;
      const after = afterRoutes.get(spec.id)!;
      assert.deepEqual(exactRouteIdentity(after), exactRouteIdentity(before));
      await assertCurrentSessionRoute(fleet, after);
      await eventuallyHealthy(oldEnvs.get(spec.id)!, `${spec.id} channel after refused rotate`);
    }
    assert.match(
      `${rotate.stdout}${rotate.stderr}`,
      /rotate.*operation-id authority.*not implemented/i,
      "rotate refusal did not identify the missing durable operation-id authority",
    );
  } finally {
    await Promise.all([...oldEnvs.values()].map((env) => env.cleanup().catch(() => {})));
  }

  console.log(
    "PASS  repeated up is exact ensure; refused rotate changed zero authority rows and emitted zero fleet Docker mutations",
  );
}

main().catch((e) => {
  console.error("fleet route rotation refusal failed:", e);
  process.exitCode = 1;
});
