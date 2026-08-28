/**
 * The fleet: N active Session slots, N sandboxes, one runtime process.
 *
 *   make fleet-provision && make fleet-up && make web
 *                                      # then open http://127.0.0.1:8787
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
 * So N active Sessions is N daemon processes. Since a session identifier never crosses the RPC
 * boundary, "which sandbox" is decided entirely by WHICH DAEMON a request is sent to --
 * which makes the transport the identity, and makes this file's job to keep the
 * container fleet and the runtime's view of it from ever disagreeing.
 *
 * # One placement spec, immutable product configuration
 *
 * `demo/fleet.json` remains the rig placement/provisioning input for both Docker and Web:
 * slots, ports, stable source keys, and operator-owned publication sources. Tool, Skill,
 * prompt, and policy authority do not remain in that file or its directories. Explicit
 * provisioning captures and publishes immutable product records, then writes an
 * owner-only binding containing the exact config version/digest and resolved bundle
 * digest. Runtime startup resolves only that completed binding and materializes the same
 * verified read-only Skill projection that Docker mounts. Source edits after publication
 * therefore cannot quietly change a running Agent or make the two sides drift.
 */
import * as crypto from "node:crypto";
import { constants as fsConstants } from "node:fs";
import * as fsSync from "node:fs";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import * as os from "node:os";
import { spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import {
  AuthorityError,
  preparedRouteRestoreStagingRoot,
  RigControlPlaneAuthority,
  type PreparedRouteBatch,
  type PreparedRouteBindMount,
  type PreparedRouteHealthyReceipt,
  type PreparedRoutePhysicalAttestation,
  type PreparedRouteStartupAttestationSnapshot,
  type PreparedRouteStartupCleanupCause,
  type PreparedRouteStartupCleanupIdentity,
  type PreparedRouteStartupCleanupRequest,
  type PreparedRouteStartupCleanupRouteSnapshot,
  type PreparedRouteStartupCleanupSnapshot,
  type RouteCredential,
  type RouteRetirementLease,
  type RigRouteLifecycleSnapshot,
  type ScopeDrainLease,
  type RouteSpec,
} from "./control-plane-authority.ts";
import { ExplicitRigProductBootstrap } from "./rig-product-bootstrap.ts";
import {
  openPlatformRuntimeControlPlane,
  type ResolvedAgentConfiguration,
  type SkillVersionRecord,
  type ToolManifestVersionRecord,
} from "./platform/registry.ts";
import {
  captureAgentAssets,
  expectedResolvedSkillMarker,
  makeResolvedAssetCacheRemovable,
  materializeResolvedSkills,
  type CapturedAgentAssets,
} from "./resolved-agent-assets.ts";
import { LocalWorkspaceBundleStore } from "./workspace-bundle-store.ts";
import {
  LocalWorkspaceDurabilityService,
  removeAccountedPreparedRestoreRoots,
} from "./workspace-durability-service.ts";
import {
  assertDockerContainerAbsent,
  DockerWorkspaceRetirementController,
} from "./docker-workspace-controller.ts";
import {
  DOCKER_COMMAND_TIMEOUT_MS,
  PREVIEW_WORKSPACE_LIMITS,
  WORKSPACE_CANDIDATE_CLAIM_TTL_MS,
  WORKSPACE_LIFECYCLE_LEASE_TTL_MS,
  WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
} from "./workspace-preview-policy.ts";
import { type HealthReport, VsockExecutionEnv } from "./vsock-env.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));

/** Repo-relative paths in the spec are resolved against this, not against cwd. */
export const SKELETON = nodePath.resolve(HERE, "../..");

export const IMAGE = "agentenvd:dev";

export const FLEET_STATE_ROOT_ENV = "AGENT_PLATFORM_STATE_ROOT";
export const ALLOW_EPHEMERAL_FLEET_STATE_ENV = "AGENT_PLATFORM_ALLOW_EPHEMERAL_STATE";
export const FLEET_SANDBOX_ROOT_ENV = "AGENT_PLATFORM_SANDBOX_ROOT";
export const FLEET_TEST_BARRIER_POINT_ENV = "AGENT_PLATFORM_FLEET_TEST_BARRIER_POINT";
export const FLEET_TEST_BARRIER_READY_ENV = "AGENT_PLATFORM_FLEET_TEST_BARRIER_READY";
export const FLEET_TEST_BARRIER_RELEASE_ENV = "AGENT_PLATFORM_FLEET_TEST_BARRIER_RELEASE";
export const FLEET_TEST_EVENT_LOG_ENV = "AGENT_PLATFORM_FLEET_TEST_EVENT_LOG";
export const FLEET_TEST_PREPARATION_TTL_ENV = "AGENT_PLATFORM_FLEET_TEST_PREPARATION_TTL_MS";

export type FleetTestBarrierPoint =
  | "AFTER_DOCKER_CREATE_BEFORE_ALLOCATED"
  | "AFTER_DOCKER_START_BEFORE_HEALTH"
  | "AFTER_AUTHENTICATED_HEALTH_BEFORE_INSPECT"
  | "AFTER_HEALTHY_BEFORE_ACTIVATION"
  | "BEFORE_PREPARED_CLEANUP_EXTERNAL_WORK"
  | "AFTER_ORPHAN_REMOVE_BEFORE_FINISH"
  | "AFTER_SCOPE_DRAIN_BEFORE_ROUTE_BIND"
  | "AFTER_DRAIN_CAPTURE_RUNNING_BEFORE_TRAVERSAL";

/** `agentenv-<id>`, deliberately NOT `agentenvd`: `make all` must be able to run while a
 *  fleet is up, and `daemon-up` leads with `docker rm -f agentenvd` (`Makefile:57`). */
export const containerName = (id: string): string => `agentenv-${id}`;

const FLEET_OWNER_LABEL = "com.agent-platform.fleet-owner";
const SLOT_LABEL = "com.agent-platform.slot";
export const RIG_ORG_ID = "rig-local";
const ROUTE_PREPARATION_TTL_MS = 5 * 60 * 1_000;
const ROUTE_HEALTH_TTL_MS = 30_000;
const ROUTE_HEALTH_RPC_TIMEOUT_MS = 2_000;
const ACTIVE_ENSURE_HEALTH_TIMEOUT_MS = 5_000;
export const ROUTE_TTL_MS = 24 * 60 * 60 * 1_000;
const FLEET_DRAIN_ADMISSION_WAIT_MS = 30_000;

// ---------------------------------------------------------------------------
// The spec
// ---------------------------------------------------------------------------

export interface AgentSpec {
  /** Stable rig slot id. Multiple slots may belong to one Agent. */
  readonly id: string;
  /** Stable source key used only by the explicit rig product-provisioning command. */
  readonly agentKey: string;
  /** Stable source key for one Session within agentKey. */
  readonly sessionKey: string;
  /** Long-lived Agent security identity; intentionally not unique across Session slots. */
  readonly agentId: string;
  readonly label: string;
  /**
   * Non-negotiable #4: attribution before persistence. Nothing here persists yet --
   * Web records this actor on every TURN/ADMIN mutation before any durable Session
   * entry is published. It is deliberately not stable Session metadata.
   */
  readonly actorId: string;
  /** Explicit even in the rig: an Agent may own many Sessions in production. */
  readonly sessionId: string;
  /** Host port forwarded to the container's 9090. Bound to 127.0.0.1 by `up`. */
  readonly daemonPort: number;
  /** Port this Session slot's console is served on. Its own ORIGIN -- see web.ts. */
  readonly webPort: number;
  /** Exact immutable Agent configuration consumed by this route generation. */
  readonly configVersion: number;
  readonly configDigest: string;
  readonly configRevision: string;
  readonly resolvedBundleDigest: string;
  readonly builtinToolNames: readonly string[];
  readonly toolManifests: readonly ToolManifestVersionRecord[];
  readonly skillVersions: readonly SkillVersionRecord[];
  /** Disposable, byte-verified projection of the resolved Skill records. */
  readonly skillsDir: string;
  readonly expectedSkillsMarker: string;
  /** Prompt from the immutable control-plane configuration, never from the source spec at Runtime. */
  readonly prompt: string;
}

export interface Fleet {
  readonly specPath: string;
  readonly agents: readonly AgentSpec[];
}

interface FleetSourceAgentSpec {
  readonly id: string;
  readonly agentKey: string;
  readonly sessionKey: string;
  readonly agentId: string;
  readonly label: string;
  readonly actorId: string;
  readonly sessionId: string;
  readonly daemonPort: number;
  readonly webPort: number;
  readonly toolsDir: string;
  readonly skillsDir: string;
  readonly prompt?: string;
}

interface FleetSource {
  readonly specPath: string;
  readonly agents: readonly FleetSourceAgentSpec[];
}

declare const sessionRouteBrand: unique symbol;
const installedWorkspaceBrand: unique symbol = Symbol("InstalledWorkspace");

/**
 * One atomic route handle. Runtime code must not assemble a Session, endpoint, and
 * token independently: that is how an old channel silently reconnects to a new sandbox
 * generation at the same address.
 *
 * The rig authority mints a random activation capability and a separate control-plane
 * lease secret. Raw rig credentials cross the `fleet-up`/Web process boundary through
 * an owner-only SQLite file; production must replace that local handoff.
 */
export interface SessionRoute extends RouteCredential {
  readonly [sessionRouteBrand]: "SessionRoute";
  readonly slotId: string;
  /** Daemon-facing alias for the activation capability carried by RouteCredential. */
  readonly token: string;
}

interface InstalledWorkspace {
  readonly [installedWorkspaceBrand]: "InstalledWorkspace";
  readonly routeId: string;
  readonly generation: number;
  readonly sandboxInstanceId: string;
  readonly path: string;
  readonly manifestId: string | null;
  readonly workspaceRevision: number;
  readonly baseImageDigest: string;
}

/** The transport IS the sandbox identity on the wire; no request carries a Session id. */
export const transportOf = (route: SessionRoute): string => route.transport;

export interface FleetStateStoragePolicy {
  readonly mode: "configured" | "ephemeral-preview";
  readonly baseRoot: string;
}

function pathIsWithin(candidate: string, root: string): boolean {
  const relative = nodePath.relative(root, candidate);
  return relative === "" || (!relative.startsWith(`..${nodePath.sep}`) && relative !== "..");
}

function testOnlyFleetPath(environmentName: string): string | null {
  const raw = process.env[environmentName];
  if (raw === undefined) return null;
  if (process.env[ALLOW_EPHEMERAL_FLEET_STATE_ENV] !== "1") {
    throw new Error(`${environmentName} is permitted only with explicit ephemeral-preview state`);
  }
  if (
    raw.length === 0 || raw.includes("\0") || !nodePath.isAbsolute(raw) ||
    nodePath.resolve(raw) !== raw || !pathIsWithin(raw, nodePath.resolve(os.tmpdir()))
  ) {
    throw new Error(`${environmentName} must be a canonical absolute path below the OS temporary directory`);
  }
  return raw;
}

function recordFleetTestEvent(kind: string, detail: Readonly<Record<string, unknown>> = {}): void {
  const path = testOnlyFleetPath(FLEET_TEST_EVENT_LOG_ENV);
  if (path === null) return;
  const descriptor = fsSync.openSync(
    path,
    fsConstants.O_CREAT | fsConstants.O_APPEND | fsConstants.O_WRONLY | fsConstants.O_NOFOLLOW,
    0o600,
  );
  try {
    const stat = fsSync.fstatSync(descriptor);
    const ownerUid = process.getuid?.();
    if (
      !stat.isFile() || (stat.mode & 0o777) !== 0o600 ||
      (ownerUid !== undefined && stat.uid !== ownerUid)
    ) {
      throw new Error(`${FLEET_TEST_EVENT_LOG_ENV} must be an owner-owned 0600 regular file`);
    }
    fsSync.writeSync(descriptor, `${JSON.stringify({ kind, ...detail })}\n`);
    fsSync.fsyncSync(descriptor);
  } finally {
    fsSync.closeSync(descriptor);
  }
}

async function fleetTestBarrier(
  point: FleetTestBarrierPoint,
  detail: Readonly<Record<string, unknown>> = {},
): Promise<void> {
  const selected = process.env[FLEET_TEST_BARRIER_POINT_ENV];
  if (selected === undefined || selected !== point) return;
  const readyPath = testOnlyFleetPath(FLEET_TEST_BARRIER_READY_ENV);
  const releasePath = testOnlyFleetPath(FLEET_TEST_BARRIER_RELEASE_ENV);
  if (readyPath === null || releasePath === null) {
    throw new Error("Fleet test barriers require exact ready and release paths");
  }
  recordFleetTestEvent("BARRIER_REACHED", { point, ...detail });
  const handle = await fs.open(readyPath, fsConstants.O_CREAT | fsConstants.O_EXCL | fsConstants.O_WRONLY, 0o600);
  try {
    await handle.writeFile(`${JSON.stringify({ point, pid: process.pid, ...detail })}\n`);
    await handle.sync();
  } finally {
    await handle.close();
  }
  await syncDirectory(nodePath.dirname(readyPath));
  for (;;) {
    const released = await fs.lstat(releasePath).then(
      (stat) => {
        if (!stat.isFile() || stat.isSymbolicLink()) {
          throw new Error("Fleet test barrier release must be a regular file");
        }
        return true;
      },
      (error: NodeJS.ErrnoException) => {
        if (error.code === "ENOENT") return false;
        throw error;
      },
    );
    if (released) {
      recordFleetTestEvent("BARRIER_RELEASED", { point, ...detail });
      return;
    }
    await new Promise<void>((resolve) => setTimeout(resolve, 20));
  }
}

function routePreparationTtlMs(): number {
  const raw = process.env[FLEET_TEST_PREPARATION_TTL_ENV];
  if (raw === undefined) return ROUTE_PREPARATION_TTL_MS;
  if (process.env[ALLOW_EPHEMERAL_FLEET_STATE_ENV] !== "1") {
    throw new Error(`${FLEET_TEST_PREPARATION_TTL_ENV} is test-only ephemeral-preview policy`);
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 1_000 || parsed > ROUTE_PREPARATION_TTL_MS) {
    throw new Error(`${FLEET_TEST_PREPARATION_TTL_ENV} must be an integer from 1000 through ${ROUTE_PREPARATION_TTL_MS}`);
  }
  return parsed;
}

function configuredFleetStateBase(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const raw = env[FLEET_STATE_ROOT_ENV];
  if (raw === undefined) return undefined;
  if (raw.length === 0 || raw.includes("\0") || !nodePath.isAbsolute(raw)) {
    throw new Error(`${FLEET_STATE_ROOT_ENV} must be a non-empty absolute path`);
  }
  const resolved = nodePath.resolve(raw);
  if (resolved === nodePath.parse(resolved).root) {
    throw new Error(`${FLEET_STATE_ROOT_ENV} must not be a filesystem root`);
  }
  return resolved;
}

/**
 * Executable fleet commands must never silently claim restart durability for state in
 * the operating system's temporary directory. Tests and disposable local experiments
 * may opt in explicitly; that mode is evidence for mechanics, not for durable restart.
 */
export function resolveFleetStateStoragePolicy(
  env: NodeJS.ProcessEnv = process.env,
): FleetStateStoragePolicy {
  const configured = configuredFleetStateBase(env);
  const ephemeral = env[ALLOW_EPHEMERAL_FLEET_STATE_ENV];
  if (configured !== undefined && ephemeral !== undefined) {
    throw new Error(`${FLEET_STATE_ROOT_ENV} and ${ALLOW_EPHEMERAL_FLEET_STATE_ENV} are mutually exclusive`);
  }
  if (configured !== undefined) {
    const repositoryRoot = nodePath.dirname(SKELETON);
    const disallowedRoots = [os.tmpdir(), "/tmp", "/private/tmp", "/var/tmp"]
      .map((value) => nodePath.resolve(value));
    if (pathIsWithin(configured, repositoryRoot)) {
      throw new Error(`${FLEET_STATE_ROOT_ENV} must not be inside the source repository`);
    }
    if (disallowedRoots.some((root) => pathIsWithin(configured, root))) {
      throw new Error(`${FLEET_STATE_ROOT_ENV} must not be inside an operating-system temporary directory`);
    }
    return Object.freeze({ mode: "configured", baseRoot: configured });
  }
  if (ephemeral === "1") {
    return Object.freeze({
      mode: "ephemeral-preview",
      baseRoot: nodePath.join(fsSync.realpathSync(os.tmpdir()), "agent-platform-rig"),
    });
  }
  throw new Error(
    `${FLEET_STATE_ROOT_ENV} is required and must name an explicit durable state directory; ` +
      `tests or disposable local previews may instead set ${ALLOW_EPHEMERAL_FLEET_STATE_ENV}=1, ` +
      "which does not qualify as restart-durability evidence",
  );
}

const stateRoot = (fleet: Pick<Fleet, "specPath">): string => {
  const key = crypto.createHash("sha256").update(nodePath.resolve(fleet.specPath)).digest("hex").slice(0, 16);
  return nodePath.join(resolveFleetStateStoragePolicy().baseRoot, key);
};

function sandboxBaseRoot(env: NodeJS.ProcessEnv = process.env): string {
  const configured = env[FLEET_SANDBOX_ROOT_ENV];
  if (configured === undefined) {
    return nodePath.join(fsSync.realpathSync(os.tmpdir()), "agent-platform-rig-sandboxes");
  }
  if (
    configured.length === 0 || configured.includes("\0") || !nodePath.isAbsolute(configured) ||
    nodePath.resolve(configured) === nodePath.parse(nodePath.resolve(configured)).root
  ) {
    throw new Error(`${FLEET_SANDBOX_ROOT_ENV} must be a canonicalizable absolute non-root path`);
  }
  return nodePath.resolve(configured);
}

/** Live writable guest bytes are deliberately outside the durable authority/CAS root. */
export const fleetSandboxStorageRoot = (fleet: Pick<Fleet, "specPath">): string => {
  const key = crypto.createHash("sha256").update(nodePath.resolve(fleet.specPath)).digest("hex").slice(0, 16);
  return nodePath.join(sandboxBaseRoot(), key);
};

function ensureOwnerOnlyStateDirectory(path: string, mode: FleetStateStoragePolicy["mode"]): void {
  const existed = fsSync.existsSync(path);
  fsSync.mkdirSync(path, { recursive: true, mode: 0o700 });
  const stat = fsSync.lstatSync(path);
  const ownerUid = process.getuid?.();
  if (
    !stat.isDirectory() || stat.isSymbolicLink() || (stat.mode & 0o077) !== 0 ||
    (ownerUid !== undefined && stat.uid !== ownerUid)
  ) {
    throw new Error(`${path}: fleet state directories must be real, current-user-owned, and mode 0700`);
  }
  const real = fsSync.realpathSync(path);
  if (real !== path) throw new Error(`${path}: fleet state path must be canonical and contain no symbolic-link traversal`);
  if (mode === "configured") {
    const repositoryRoot = fsSync.realpathSync(nodePath.dirname(SKELETON));
    const temporaryRoots = [os.tmpdir(), "/tmp", "/private/tmp", "/var/tmp"]
      .filter((candidate) => fsSync.existsSync(candidate))
      .map((candidate) => fsSync.realpathSync(candidate));
    if (pathIsWithin(real, repositoryRoot) || temporaryRoots.some((root) => pathIsWithin(real, root))) {
      throw new Error(`${path}: configured fleet state resolved into a repository or temporary directory`);
    }
  }
  if (!existed) {
    // A successful mkdir is not a restart-durability receipt. Persist both the new
    // directory inode and its parent entry before any SQLite/CAS path is opened.
    for (const directory of [real, nodePath.dirname(real)]) {
      const handle = fsSync.openSync(
        directory,
        fsConstants.O_RDONLY | fsConstants.O_DIRECTORY | fsConstants.O_NOFOLLOW,
      );
      try {
        fsSync.fsyncSync(handle);
      } finally {
        fsSync.closeSync(handle);
      }
    }
  }
}

function ensureFleetStateRoot(fleet: Pick<Fleet, "specPath">): string {
  const policy = resolveFleetStateStoragePolicy();
  ensureOwnerOnlyStateDirectory(policy.baseRoot, policy.mode);
  const root = stateRoot(fleet);
  ensureOwnerOnlyStateDirectory(root, policy.mode);
  return root;
}

function ensureFleetSandboxRoot(fleet: Pick<Fleet, "specPath">): string {
  const base = sandboxBaseRoot();
  ensureOwnerOnlyStateDirectory(base, "ephemeral-preview");
  const root = fleetSandboxStorageRoot(fleet);
  ensureOwnerOnlyStateDirectory(root, "ephemeral-preview");
  return root;
}

function fleetRouteBaseRoots(fleet: Pick<Fleet, "specPath">): {
  readonly bootstrapBaseRoot: string;
  readonly workspaceBaseRoot: string;
} {
  const root = fleetSandboxStorageRoot(fleet);
  return Object.freeze({
    bootstrapBaseRoot: nodePath.join(root, "bootstrap"),
    workspaceBaseRoot: nodePath.join(root, "workspaces"),
  });
}

function ensureFleetRouteBaseRoots(fleet: Pick<Fleet, "specPath">): {
  readonly bootstrapBaseRoot: string;
  readonly workspaceBaseRoot: string;
} {
  ensureFleetSandboxRoot(fleet);
  const { bootstrapBaseRoot, workspaceBaseRoot } = fleetRouteBaseRoots(fleet);
  ensureOwnerOnlyStateDirectory(bootstrapBaseRoot, "ephemeral-preview");
  ensureOwnerOnlyStateDirectory(workspaceBaseRoot, "ephemeral-preview");
  return Object.freeze({ bootstrapBaseRoot, workspaceBaseRoot });
}

export const fleetAuthorityDatabasePath = (fleet: Pick<Fleet, "specPath">): string =>
  nodePath.join(stateRoot(fleet), "authority.sqlite");
export const fleetWorkspaceObjectStoreRoot = (fleet: Pick<Fleet, "specPath">): string =>
  nodePath.join(stateRoot(fleet), "workspace-objects");

function generationOwnedRouteSuffix(
  route: Pick<SessionRoute, "routeId" | "generation" | "sandboxInstanceId">,
): string {
  const digest = crypto
    .createHash("sha256")
    .update(`${route.routeId}\0${route.generation}\0${route.sandboxInstanceId}`)
    .digest("hex")
    .slice(0, 24);
  return `g${route.generation}-${digest}`;
}

/** Generation/instance-owned controller path; mirrors the authority derivation exactly. */
export const fleetSandboxWorkspaceRoot = (
  fleet: Pick<Fleet, "specPath">,
  route: Pick<SessionRoute, "routeId" | "generation" | "sandboxInstanceId">,
): string => {
  return nodePath.join(fleetSandboxStorageRoot(fleet), "workspaces", generationOwnedRouteSuffix(route));
};
export const fleetMutationLockDatabasePath = (fleet: Pick<Fleet, "specPath">): string =>
  nodePath.join(stateRoot(fleet), "mutation-lock.sqlite");
const productBindingsPath = (fleet: Pick<Fleet, "specPath">): string => nodePath.join(stateRoot(fleet), "product-bindings.json");

/** Stable for one spec path even when slots are removed or renamed. */
export function fleetOwnerOf(fleet: Pick<Fleet, "specPath">): string {
  return crypto.createHash("sha256").update(nodePath.resolve(fleet.specPath)).digest("hex").slice(0, 32);
}

interface RigFleetProductIdentityBinding {
  readonly slotId: string;
  readonly agentKey: string;
  readonly sessionKey: string;
  readonly agentId: string;
  readonly sessionId: string;
}

export interface RigFleetProductBinding extends RigFleetProductIdentityBinding {
  readonly configVersion: number;
  readonly configDigest: string;
  readonly resolvedBundleDigest: string;
}

interface RigFleetProductBindingsDocument {
  readonly version: 2;
  readonly fleetOwner: string;
  readonly bindings: readonly RigFleetProductBinding[];
}

const BINDING_DIGEST_RE = /^[a-f0-9]{64}$/;
const MAX_PRODUCT_BINDINGS_BYTES = 16 * 1_024 * 1_024;

function exactObjectKeys(value: object, expected: readonly string[], where: string): void {
  const keys = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (JSON.stringify(keys) !== JSON.stringify(wanted)) {
    throw new SpecError(`${where} must contain exactly ${wanted.join(", ")}`);
  }
}

function validatedProductBinding(value: unknown, where: string): RigFleetProductBinding {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new SpecError(`${where} must be an object`);
  }
  exactObjectKeys(value, [
    "slotId",
    "agentKey",
    "sessionKey",
    "agentId",
    "sessionId",
    "configVersion",
    "configDigest",
    "resolvedBundleDigest",
  ], where);
  const binding = value as Record<string, unknown>;
  if (
    typeof binding.slotId !== "string" || !ID_RE.test(binding.slotId) ||
    typeof binding.agentKey !== "string" || !ID_RE.test(binding.agentKey) ||
    typeof binding.sessionKey !== "string" || !ID_RE.test(binding.sessionKey) ||
    typeof binding.agentId !== "string" || !AGENT_ID_RE.test(binding.agentId) ||
    typeof binding.sessionId !== "string" || !SESSION_ID_RE.test(binding.sessionId) ||
    typeof binding.configVersion !== "number" || !Number.isSafeInteger(binding.configVersion) || binding.configVersion < 1 ||
    typeof binding.configDigest !== "string" || !BINDING_DIGEST_RE.test(binding.configDigest) ||
    typeof binding.resolvedBundleDigest !== "string" || !BINDING_DIGEST_RE.test(binding.resolvedBundleDigest)
  ) {
    throw new SpecError(`${where} contains an invalid key, product id, configuration version, or digest`);
  }
  return Object.freeze({
    slotId: binding.slotId,
    agentKey: binding.agentKey,
    sessionKey: binding.sessionKey,
    agentId: binding.agentId,
    sessionId: binding.sessionId,
    configVersion: binding.configVersion,
    configDigest: binding.configDigest,
    resolvedBundleDigest: binding.resolvedBundleDigest,
  });
}

function validateProductBindingSet(
  bindings: readonly RigFleetProductBinding[],
  where: string,
): readonly RigFleetProductBinding[] {
  const slots = new Set<string>();
  const agentConfigurations = new Map<string, string>();
  for (const binding of bindings) {
    if (slots.has(binding.slotId)) throw new SpecError(`${where}: duplicate product binding for slot ${binding.slotId}`);
    slots.add(binding.slotId);
    const configuration = JSON.stringify([
      binding.configVersion,
      binding.configDigest,
      binding.resolvedBundleDigest,
    ]);
    const prior = agentConfigurations.get(binding.agentId);
    if (prior !== undefined && prior !== configuration) {
      throw new SpecError(`${where}: Agent ${binding.agentId} has more than one immutable configuration bundle`);
    }
    agentConfigurations.set(binding.agentId, configuration);
  }
  return bindings;
}

async function syncDirectory(path: string): Promise<void> {
  const handle = await fs.open(path, fsConstants.O_RDONLY | fsConstants.O_DIRECTORY | fsConstants.O_NOFOLLOW);
  try {
    await handle.sync();
  } finally {
    await handle.close();
  }
}

/**
 * Explicit local-rig handoff. Tests and `fleet provision` write Registry Agent/Session
 * identities plus the exact immutable config version/digest and resolved bundle digest.
 * `fleet up` consumes this owner-only completed binding and never creates product objects
 * or chooses a newer configuration itself.
 */
export async function writeRigFleetProductBindings(
  fleet: Pick<Fleet, "specPath">,
  bindings: readonly RigFleetProductBinding[],
): Promise<void> {
  const fleetShape = { specPath: fleet.specPath };
  const root = ensureFleetStateRoot(fleetShape);
  const destination = productBindingsPath(fleetShape);
  const temporary = nodePath.join(root, `product-bindings.${process.pid}.${crypto.randomUUID()}.tmp`);
  const checkedBindings = validateProductBindingSet(
    bindings.map((binding, index) => validatedProductBinding(binding, `bindings[${index}]`)),
    "bindings",
  );
  const document: RigFleetProductBindingsDocument = {
    version: 2,
    fleetOwner: fleetOwnerOf(fleetShape),
    bindings: checkedBindings,
  };
  try {
    const handle = await fs.open(temporary, "wx", 0o600);
    try {
      await handle.writeFile(`${JSON.stringify(document, null, 2)}\n`);
      await handle.sync();
    } finally {
      await handle.close();
    }
    await fs.chmod(temporary, 0o600);
    await fs.rename(temporary, destination);
    await fs.chmod(destination, 0o600);
    await syncDirectory(root);
  } finally {
    await fs.rm(temporary, { force: true });
  }
}

async function readRigFleetProductBindings(
  fleet: Pick<Fleet, "specPath">,
): Promise<ReadonlyMap<string, RigFleetProductBinding>> {
  const fleetShape = { specPath: fleet.specPath };
  const path = productBindingsPath(fleetShape);
  const root = stateRoot(fleetShape);
  let parsed: unknown;
  let rootStat: Awaited<ReturnType<typeof fs.lstat>>;
  try {
    rootStat = await fs.lstat(root);
    const handle = await fs.open(path, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW);
    try {
      const before = await handle.stat();
      if (!before.isFile() || before.size > MAX_PRODUCT_BINDINGS_BYTES) {
        throw new Error(`binding handoff must be a regular file of at most ${MAX_PRODUCT_BINDINGS_BYTES} bytes`);
      }
      const raw = await handle.readFile("utf8");
      const after = await handle.stat();
      if (
        before.dev !== after.dev || before.ino !== after.ino || before.size !== after.size ||
        before.mtimeMs !== after.mtimeMs || before.ctimeMs !== after.ctimeMs || Buffer.byteLength(raw) !== after.size
      ) {
        throw new Error("binding handoff changed while it was being read");
      }
      const ownerUid = process.getuid?.();
      if ((after.mode & 0o077) !== 0 || (ownerUid !== undefined && after.uid !== ownerUid)) {
        throw new Error("binding handoff must be owner-only and owned by the current uid");
      }
      parsed = JSON.parse(raw);
    } finally {
      await handle.close();
    }
  } catch (error) {
    throw new SpecError(
      `fleet product bindings are absent or invalid at ${path}: ${String(error)}; run \`make fleet-provision\``,
    );
  }
  const ownerUid = process.getuid?.();
  if (
    !rootStat.isDirectory() ||
    rootStat.isSymbolicLink() ||
    (rootStat.mode & 0o077) !== 0 ||
    (ownerUid !== undefined && rootStat.uid !== ownerUid)
  ) {
    throw new SpecError(`${path}: product bindings must be an owner-only regular file beneath an owner-only directory`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new SpecError(`${path}: product bindings must be an object`);
  }
  exactObjectKeys(parsed, ["version", "fleetOwner", "bindings"], path);
  const document = parsed as Partial<RigFleetProductBindingsDocument>;
  if (document.version !== 2 || document.fleetOwner !== fleetOwnerOf(fleetShape) || !Array.isArray(document.bindings)) {
    throw new SpecError(`${path}: product bindings do not belong to this fleet specification`);
  }
  const bySlot = new Map<string, RigFleetProductBinding>();
  for (const [index, value] of document.bindings.entries()) {
    const binding = validatedProductBinding(value, `${path} bindings[${index}]`);
    if (bySlot.has(binding.slotId)) throw new SpecError(`${path}: duplicate product binding for slot ${binding.slotId}`);
    bySlot.set(binding.slotId, binding);
  }
  validateProductBindingSet([...bySlot.values()], path);
  return bySlot;
}

export function openFleetAuthority(
  fleet: Fleet,
  options: { readonly timeoutMs?: number } = {},
): RigControlPlaneAuthority {
  ensureFleetStateRoot(fleet);
  return new RigControlPlaneAuthority(fleetAuthorityDatabasePath(fleet), options);
}

const FLEET_MUTATION_LOCK_APPLICATION_ID = 0x41504d4c; // "APML"
const FLEET_MUTATION_LOCK_SCHEMA_VERSION = 1;
export const FLEET_MUTATION_LOCK_BUSY_TIMEOUT_MS = 250;

const MUTATION_LOCK_METADATA_SCHEMA = `CREATE TABLE fleet_mutation_lock_metadata (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  component TEXT NOT NULL CHECK (component = 'fleet-mutation-lock'),
  schema_version INTEGER NOT NULL CHECK (schema_version = 1)
) STRICT`;
const MUTATION_LOCK_OWNER_SCHEMA = `CREATE TABLE fleet_mutation_lock_owner (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  owner_id TEXT NOT NULL CHECK (length(owner_id) = 36),
  owner_pid INTEGER NOT NULL CHECK (owner_pid > 0),
  acquired_at TEXT NOT NULL
) STRICT`;

export class FleetMutationLockUnavailableError extends Error {
  readonly code = "FLEET_MUTATION_LOCK_UNAVAILABLE" as const;

  constructor() {
    super(`fleet mutation lock is held; acquisition exceeded ${FLEET_MUTATION_LOCK_BUSY_TIMEOUT_MS} ms`);
    this.name = "FleetMutationLockUnavailableError";
  }
}

function sqliteInteger(row: unknown, key: string): number {
  if (typeof row !== "object" || row === null || !(key in row)) {
    throw new Error(`fleet mutation lock database omitted ${key}`);
  }
  const value = (row as Record<string, unknown>)[key];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`fleet mutation lock database returned non-integer ${key}`);
  }
  return value;
}

export function isSqliteLockUnavailable(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const detail = error as Error & { readonly code?: string; readonly errcode?: number };
  const primaryResultCode = typeof detail.errcode === "number" ? detail.errcode & 0xff : undefined;
  return (
    primaryResultCode === 5 || primaryResultCode === 6 ||
    detail.code === "SQLITE_BUSY" || detail.code === "SQLITE_LOCKED" ||
    /database (?:is locked|is busy)/i.test(detail.message)
  );
}

interface FleetMutationLockFileIdentity {
  readonly path: string;
  readonly descriptor: number;
  readonly dev: number;
  readonly ino: number;
}

function assertFleetMutationLockFileIdentity(identity: FleetMutationLockFileIdentity): void {
  const held = fsSync.fstatSync(identity.descriptor);
  let current: fsSync.Stats;
  try {
    current = fsSync.lstatSync(identity.path);
  } catch (error) {
    throw new Error(`fleet mutation lock database path disappeared while held: ${String(error)}`);
  }
  const ownerUid = process.getuid?.();
  if (
    !held.isFile() || held.nlink !== 1 || held.dev !== identity.dev || held.ino !== identity.ino ||
    !current.isFile() || current.isSymbolicLink() || current.dev !== identity.dev || current.ino !== identity.ino ||
    current.nlink !== 1 || (current.mode & 0o777) !== 0o600 ||
    (ownerUid !== undefined && current.uid !== ownerUid)
  ) {
    throw new Error(
      "fleet mutation lock database was unlinked, replaced, or changed while its SQLite lock was held",
    );
  }
}

function secureFleetMutationLockDatabasePath(
  fleet: Pick<Fleet, "specPath">,
): FleetMutationLockFileIdentity {
  ensureFleetStateRoot(fleet);
  const path = fleetMutationLockDatabasePath(fleet);
  let descriptor: number | undefined;
  try {
    descriptor = fsSync.openSync(
      path,
      fsConstants.O_CREAT | fsConstants.O_EXCL | fsConstants.O_RDWR | fsConstants.O_NOFOLLOW,
      0o600,
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  } finally {
    if (descriptor !== undefined) fsSync.closeSync(descriptor);
  }
  const stat = fsSync.lstatSync(path);
  const ownerUid = process.getuid?.();
  if (
    !stat.isFile() || stat.isSymbolicLink() || (stat.mode & 0o777) !== 0o600 ||
    (ownerUid !== undefined && stat.uid !== ownerUid)
  ) {
    throw new Error("fleet mutation lock database must be an owner-owned 0600 regular file");
  }
  const guard = fsSync.openSync(path, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW);
  const held = fsSync.fstatSync(guard);
  const identity = Object.freeze({ path, descriptor: guard, dev: held.dev, ino: held.ino });
  try {
    assertFleetMutationLockFileIdentity(identity);
    return identity;
  } catch (error) {
    fsSync.closeSync(guard);
    throw error;
  }
}

function normalizedSchema(sql: string): string {
  return sql.trim().replace(/\s+/g, " ");
}

function assertOrInitializeMutationLockSchema(database: DatabaseSync): void {
  const applicationId = sqliteInteger(
    database.prepare("PRAGMA application_id").get(),
    "application_id",
  );
  const userVersion = sqliteInteger(database.prepare("PRAGMA user_version").get(), "user_version");
  const objects = database
    .prepare(
      `SELECT type, name, tbl_name, sql
       FROM sqlite_schema
       WHERE name NOT LIKE 'sqlite_%'
       ORDER BY type, name`,
    )
    .all() as Array<{ type: string; name: string; tbl_name: string; sql: string | null }>;

  if (applicationId === 0 && userVersion === 0 && objects.length === 0) {
    database.exec(`
      ${MUTATION_LOCK_METADATA_SCHEMA};
      ${MUTATION_LOCK_OWNER_SCHEMA};
      INSERT INTO fleet_mutation_lock_metadata(singleton, component, schema_version)
      VALUES (1, 'fleet-mutation-lock', ${FLEET_MUTATION_LOCK_SCHEMA_VERSION});
      PRAGMA application_id = ${FLEET_MUTATION_LOCK_APPLICATION_ID};
      PRAGMA user_version = ${FLEET_MUTATION_LOCK_SCHEMA_VERSION};
    `);
  } else if (
    applicationId !== FLEET_MUTATION_LOCK_APPLICATION_ID ||
    userVersion !== FLEET_MUTATION_LOCK_SCHEMA_VERSION
  ) {
    throw new Error(
      `unsupported fleet mutation lock database identity/version ${applicationId}/${userVersion}`,
    );
  }

  const expectedSchemas = new Map([
    ["fleet_mutation_lock_metadata", normalizedSchema(MUTATION_LOCK_METADATA_SCHEMA)],
    ["fleet_mutation_lock_owner", normalizedSchema(MUTATION_LOCK_OWNER_SCHEMA)],
  ]);
  const currentObjects = database
    .prepare(
      `SELECT type, name, tbl_name, sql
       FROM sqlite_schema
       WHERE name NOT LIKE 'sqlite_%'
       ORDER BY type, name`,
    )
    .all() as Array<{ type: string; name: string; tbl_name: string; sql: string | null }>;
  if (currentObjects.length !== expectedSchemas.size) {
    throw new Error("fleet mutation lock database has an unexpected schema object set");
  }
  for (const object of currentObjects) {
    const expected = expectedSchemas.get(object.name);
    if (
      object.type !== "table" || object.tbl_name !== object.name ||
      object.sql === null || expected === undefined || normalizedSchema(object.sql) !== expected
    ) {
      throw new Error(`fleet mutation lock database schema object ${object.name} is invalid`);
    }
  }
  const metadata = database
    .prepare(
      `SELECT singleton, component, schema_version
       FROM fleet_mutation_lock_metadata`,
    )
    .all() as Array<{ singleton: number; component: string; schema_version: number }>;
  if (
    metadata.length !== 1 || metadata[0]?.singleton !== 1 ||
    metadata[0]?.component !== "fleet-mutation-lock" ||
    metadata[0]?.schema_version !== FLEET_MUTATION_LOCK_SCHEMA_VERSION
  ) {
    throw new Error("fleet mutation lock database metadata is invalid");
  }
}

/**
 * Serialize lifecycle mutations with a dedicated SQLite writer transaction. The open
 * connection and BEGIN IMMEDIATE transaction are the lock: process exit, including
 * SIGKILL, makes the kernel release it and SQLite rolls back the diagnostic owner row.
 */
export async function acquireFleetMutationLock(
  fleet: Pick<Fleet, "specPath">,
): Promise<() => Promise<void>> {
  let database: DatabaseSync | undefined;
  let lockFile: FleetMutationLockFileIdentity | undefined;
  try {
    lockFile = secureFleetMutationLockDatabasePath(fleet);
    database = new DatabaseSync(lockFile.path, {
      timeout: FLEET_MUTATION_LOCK_BUSY_TIMEOUT_MS,
      allowExtension: false,
      enableForeignKeyConstraints: true,
      enableDoubleQuotedStringLiterals: false,
    });
    database.exec("PRAGMA synchronous = FULL; PRAGMA trusted_schema = OFF;");
    const journal = database.prepare("PRAGMA journal_mode").get() as { journal_mode?: unknown } | undefined;
    if (typeof journal?.journal_mode !== "string" || journal.journal_mode.toLowerCase() !== "delete") {
      throw new Error("fleet mutation lock database must use DELETE journal mode");
    }
    database.exec("BEGIN IMMEDIATE");
    assertFleetMutationLockFileIdentity(lockFile);
    assertOrInitializeMutationLockSchema(database);
    // Diagnostics only. Ownership is the live SQLite transaction; no code reads this
    // PID or timestamp to decide whether a lock is held, stale, or recoverable.
    database
      .prepare(
        `INSERT INTO fleet_mutation_lock_owner(singleton, owner_id, owner_pid, acquired_at)
         VALUES (1, ?, ?, ?)
         ON CONFLICT(singleton) DO UPDATE SET
           owner_id = excluded.owner_id,
           owner_pid = excluded.owner_pid,
           acquired_at = excluded.acquired_at`,
      )
      .run(crypto.randomUUID(), process.pid, new Date().toISOString());
  } catch (error) {
    if (database?.isTransaction) {
      try {
        database.exec("ROLLBACK");
      } catch {
        // Preserve the acquisition error; close still releases every SQLite/kernel lock.
      }
    }
    database?.close();
    if (lockFile !== undefined) fsSync.closeSync(lockFile.descriptor);
    if (isSqliteLockUnavailable(error)) throw new FleetMutationLockUnavailableError();
    throw error;
  }

  let released = false;
  return async () => {
    if (released) return;
    released = true;
    const errors: unknown[] = [];
    try {
      assertFleetMutationLockFileIdentity(lockFile!);
      database!.exec("COMMIT");
    } catch (error) {
      errors.push(error);
      if (database!.isTransaction) {
        try {
          database!.exec("ROLLBACK");
        } catch (rollbackError) {
          errors.push(rollbackError);
        }
      }
    }
    try {
      database!.close();
    } catch (error) {
      errors.push(error);
    }
    try {
      fsSync.closeSync(lockFile!.descriptor);
    } catch (error) {
      errors.push(error);
    }
    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) {
      throw new AggregateError(errors, "fleet mutation lock release failed at multiple boundaries");
    }
  };
}

export async function withFleetMutationLock<T>(
  fleet: Pick<Fleet, "specPath">,
  fn: () => Promise<T>,
): Promise<T> {
  const release = await acquireFleetMutationLock(fleet);
  let value: T | undefined;
  let operationError: unknown;
  let operationFailed = false;
  try {
    value = await fn();
  } catch (error) {
    operationFailed = true;
    operationError = error;
  }
  try {
    await release();
  } catch (releaseError) {
    if (operationFailed) {
      throw new AggregateError(
        [operationError, releaseError],
        "fleet mutation and SQLite lock release both failed",
      );
    }
    throw releaseError;
  }
  if (operationFailed) throw operationError;
  return value as T;
}

function bindRoute(credential: RouteCredential): SessionRoute {
  if (!credential.rigSlotId) throw new Error(`active route ${credential.routeId} has no rig slot id`);
  return Object.freeze({
    ...credential,
    slotId: credential.rigSlotId,
    token: credential.activationToken,
  }) as SessionRoute;
}

function routeSpecFor(fleet: Fleet, a: AgentSpec, baseImageDigest: string): RouteSpec {
  const { bootstrapBaseRoot, workspaceBaseRoot } = ensureFleetRouteBaseRoots(fleet);
  const skillsMountSource = fsSync.realpathSync(a.skillsDir);
  if (skillsMountSource !== a.skillsDir) {
    throw new Error(`slot ${a.id}: resolved Skills projection path must already be canonical`);
  }
  return {
    orgId: RIG_ORG_ID,
    agentId: a.agentId,
    sessionId: a.sessionId,
    rigSlotId: a.id,
    expectedConfigVersion: a.configVersion,
    expectedConfigDigest: a.configDigest,
    baseImageDigest,
    bootstrapBaseRoot,
    skillsMountSource,
    workspaceBaseRoot,
    hostIp: "127.0.0.1",
    hostPort: a.daemonPort,
    guestPort: 9090,
  };
}

/** Load the one active authority batch. PREPARED and expired routes are invisible. */
export async function loadSessionRoutes(fleet: Fleet): Promise<ReadonlyMap<string, SessionRoute>> {
  const authority = openFleetAuthority(fleet);
  let active: readonly RouteCredential[];
  try {
    active = authority.loadActiveRoutes(fleetOwnerOf(fleet));
  } catch (e) {
    throw new Error(`cannot read current fleet authority: ${String(e)}; run \`make fleet-up\``);
  } finally {
    authority.close();
  }
  const bySlot = new Map<string, SessionRoute>();
  for (const credential of active) {
    const route = bindRoute(credential);
    if (bySlot.has(route.slotId)) throw new Error(`duplicate active route for slot ${route.slotId}`);
    bySlot.set(route.slotId, route);
  }
  for (const spec of fleet.agents) {
    const route = bySlot.get(spec.id);
    if (!route) throw new Error(`no active route for slot ${spec.id}; run \`make fleet-up\``);
    if (route.agentId !== spec.agentId || route.sessionId !== spec.sessionId) {
      throw new Error(
        `route for slot ${spec.id} belongs to ${route.agentId}/${route.sessionId}, ` +
          `want ${spec.agentId}/${spec.sessionId}`,
      );
    }
    if (route.configRevision !== spec.configRevision) {
      throw new Error(
        `route for slot ${spec.id} pins ${route.configRevision}, want completed binding ${spec.configRevision}`,
      );
    }
    const expectedTransport = `tcp://127.0.0.1:${spec.daemonPort}`;
    if (route.transport !== expectedTransport) {
      throw new Error(`route for slot ${spec.id} uses ${route.transport}, want ${expectedTransport}`);
    }
  }
  if (bySlot.size !== fleet.agents.length) throw new Error("active route set does not match the fleet spec");
  return bySlot;
}

function sameRoute(a: SessionRoute, b: SessionRoute): boolean {
  return a.slotId === b.slotId &&
    a.agentId === b.agentId &&
    a.sessionId === b.sessionId &&
    a.configRevision === b.configRevision &&
    a.generation === b.generation &&
    a.routeId === b.routeId &&
    a.sandboxInstanceId === b.sandboxInstanceId &&
    a.transport === b.transport &&
    a.token === b.token;
}

/**
 * Rig lease check used immediately before a Web request enters a Session slot.
 *
 * This remains useful as a diagnostic point check. Turn correctness does not depend on
 * it: Web obtains a durable mutation lease and every persistence boundary revalidates
 * the route generation in the same authority transaction.
 */
export async function assertCurrentSessionRoute(fleet: Fleet, expected: SessionRoute): Promise<void> {
  const authority = openFleetAuthority(fleet);
  let current: SessionRoute | undefined;
  let tokenCurrent = false;
  try {
    current = authority
      .loadActiveRoutes(fleetOwnerOf(fleet))
      .map(bindRoute)
      .find((route) => route.slotId === expected.slotId);
    tokenCurrent = authority.verifyActivationToken(expected, expected.token);
  } finally {
    authority.close();
  }
  if (!current || !sameRoute(current, expected) || !tokenCurrent) {
    throw new Error(
      `stale Session route for ${expected.agentId}/${expected.sessionId} (slot ${expected.slotId}) ` +
        `generation ${expected.generation}; ` +
        "reload the Runtime against the current fleet generation",
    );
  }
}

const ID_RE = /^[a-z0-9][a-z0-9-]{0,15}$/;
const AGENT_ID_RE = /^agt_[A-Za-z0-9_-]{22}$/;
const SESSION_ID_RE = /^ses_[A-Za-z0-9_-]{22}$/;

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

async function readFleetRoot(p: string): Promise<{ agents?: unknown }> {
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
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new SpecError(`${p}: fleet specification must be an object`);
  }
  return parsed as { agents?: unknown };
}

function syntheticProductId(prefix: "agt" | "ses", value: string): string {
  return `${prefix}_${crypto.createHash("sha256").update(value).digest("base64url").slice(0, 22)}`;
}

function fleetSpecPath(specPath?: string): string {
  return specPath ?? process.env.FLEET_SPEC ?? nodePath.join(SKELETON, "demo/fleet.json");
}

function rigAgentConfiguration(
  spec: FleetSourceAgentSpec,
  assets: {
    readonly manifests: readonly ToolManifestVersionRecord[];
    readonly skills: readonly SkillVersionRecord[];
  },
): unknown {
  return {
    prompt: spec.prompt ?? "",
    tools: {
      builtins: ["read", "write", "bash"],
      manifests: assets.manifests.map((asset) => asset.assetVersionId),
    },
    skills: assets.skills.map((asset) => asset.assetVersionId),
    policy: {
      tenantNetworkEgress: "none",
      credentialProjection: "none",
      privilegedExternalEffects: "none",
      agentInvocation: "none",
    },
  };
}

function configRevision(configVersion: number, configDigest: string): string {
  return `v${configVersion}:${configDigest}`;
}

const resolvedAssetCacheRoot = (fleet: Pick<Fleet, "specPath">): string =>
  nodePath.join(stateRoot(fleet), "resolved-assets");

/** Make only disposable derived projections removable before an explicit state-root cleanup. */
export async function prepareRigFleetStateRemoval(fleet: Pick<Fleet, "specPath">): Promise<void> {
  await makeResolvedAssetCacheRemovable(resolvedAssetCacheRoot(fleet));
}

/**
 * Load and validate. Every check here exists because its absence produces a fleet that
 * LOOKS right: two agents sharing a port silently become one agent rendered twice, and a
 * mistyped skills directory yields zero skills with no error anywhere.
 */
export async function loadFleet(specPath?: string): Promise<Fleet> {
  const p = fleetSpecPath(specPath);
  const root = await readFleetRoot(p);
  if (!Array.isArray(root.agents) || root.agents.length === 0) {
    throw new SpecError(`${p}: "agents" must be a non-empty array`);
  }
  const productBindings = await readRigFleetProductBindings({ specPath: p });
  const sourceFleet = await parseFleetSourceRoot(p, root, productBindings);
  return await resolveFleet(sourceFleet, productBindings);
}

/**
 * Explicit rig/local product provisioning. It is the only fleet command allowed
 * to create Agent or Session facts. Stable source keys and deterministic names let
 * a retry recover a product object created immediately before a process crash.
 */
export async function provisionFleetProducts(specPath?: string): Promise<Fleet> {
  const p = fleetSpecPath(specPath);
  const fleetShape = { specPath: p };
  return await withFleetMutationLock(fleetShape, async () => {
    const root = await readFleetRoot(p);
    if (!Array.isArray(root.agents) || root.agents.length === 0) {
      throw new SpecError(`${p}: "agents" must be a non-empty array`);
    }
    const owner = fleetOwnerOf(fleetShape);
    const syntheticBindings = new Map<string, RigFleetProductIdentityBinding>();
    for (const [index, entry] of root.agents.entries()) {
      const where = `${p} agents[${index}]`;
      if (typeof entry !== "object" || entry === null || Array.isArray(entry)) {
        throw new SpecError(`${where}: must be an object`);
      }
      const record = entry as Record<string, unknown>;
      const slotId = requireString(record, "id", where);
      const agentKey = requireString(record, "agentKey", where);
      const sessionKey = requireString(record, "sessionKey", where);
      syntheticBindings.set(slotId, {
        slotId,
        agentKey,
        sessionKey,
        agentId: syntheticProductId("agt", `${owner}\0${agentKey}`),
        sessionId: syntheticProductId("ses", `${owner}\0${agentKey}\0${sessionKey}`),
      });
    }
    const sourceFleet = await parseFleetSourceRoot(p, root, syntheticBindings);
    // Every source byte and semantic collision is checked before opening a mutating
    // product facade. A late malformed Skill must not leave earlier assets published.
    const capturedByAgentKey = new Map<string, CapturedAgentAssets>();
    for (const spec of sourceFleet.agents) {
      if (capturedByAgentKey.has(spec.agentKey)) continue;
      capturedByAgentKey.set(
        spec.agentKey,
        await captureAgentAssets(spec.toolsDir, spec.skillsDir, ["read", "write", "bash"]),
      );
    }
    const product = new ExplicitRigProductBootstrap(fleetAuthorityDatabasePath(sourceFleet), {
      orgId: RIG_ORG_ID,
      applicationId: "web-rig",
      conversationId: `fleet-${owner}`,
    });
    try {
      const identitiesByKey = new Map<string, ReturnType<ExplicitRigProductBootstrap["ensureAgentIdentity"]>>();
      for (const spec of sourceFleet.agents) {
        if (identitiesByKey.has(spec.agentKey)) continue;
        const displayName = `[rig-fleet:${owner}] Agent ${spec.agentKey}`;
        identitiesByKey.set(spec.agentKey, product.ensureAgentIdentity(displayName));
      }
      const agentsByKey = new Map<string, ReturnType<ExplicitRigProductBootstrap["ensureAgent"]>>();
      const resolvedByAgentKey = new Map<string, ResolvedAgentConfiguration>();
      for (const spec of sourceFleet.agents) {
        if (agentsByKey.has(spec.agentKey)) continue;
        const identity = identitiesByKey.get(spec.agentKey)!;
        const captured = capturedByAgentKey.get(spec.agentKey)!;
        const manifests = captured.toolManifests.map((source) =>
          product.publishToolManifestVersion(identity.agentId, source.manifest)
        );
        const skills = captured.skills.map((source) => product.publishSkillVersion(identity.agentId, source.files));
        const displayName = `[rig-fleet:${owner}] Agent ${spec.agentKey}`;
        const agent = product.ensureAgent(displayName, rigAgentConfiguration(spec, { manifests, skills }));
        if (agent.agentId !== identity.agentId || agent.currentConfigVersion === null) {
          throw new Error(`rig product Agent identity/configuration reconciliation drifted for ${spec.agentKey}`);
        }
        const configuration = product.getConfiguration(agent.agentId, agent.currentConfigVersion);
        const resolved = product.resolveConfigurationAssets(
          agent.agentId,
          configuration.configVersion,
          configuration.digest,
        );
        agentsByKey.set(spec.agentKey, agent);
        resolvedByAgentKey.set(spec.agentKey, resolved);
      }
      const bindings: RigFleetProductBinding[] = [];
      for (const spec of sourceFleet.agents) {
        const agent = agentsByKey.get(spec.agentKey)!;
        const resolved = resolvedByAgentKey.get(spec.agentKey)!;
        const title = `[rig-fleet:${owner}] Session ${spec.agentKey}/${spec.sessionKey}`;
        const session = product.ensureSession(agent.agentId, title);
        bindings.push({
          slotId: spec.id,
          agentKey: spec.agentKey,
          sessionKey: spec.sessionKey,
          agentId: agent.agentId,
          sessionId: session.sessionId,
          configVersion: resolved.configVersion,
          configDigest: resolved.configDigest,
          resolvedBundleDigest: resolved.resolvedBundleDigest,
        });
      }
      await writeRigFleetProductBindings(sourceFleet, bindings);
    } finally {
      product.close();
    }
    return await loadFleet(p);
  });
}

async function parseFleetSourceRoot(
  p: string,
  root: { agents?: unknown },
  productBindings: ReadonlyMap<string, RigFleetProductIdentityBinding>,
): Promise<FleetSource> {
  if (!Array.isArray(root.agents) || root.agents.length === 0) {
    throw new SpecError(`${p}: "agents" must be a non-empty array`);
  }
  const dir = nodePath.dirname(p);
  const agents: FleetSourceAgentSpec[] = [];
  const seenId = new Set<string>();
  const seenPort = new Map<number, string>();
  const agentConfig = new Map<string, string>();
  const seenSession = new Map<string, string>();
  const agentIdsByKey = new Map<string, string>();
  const agentKeysById = new Map<string, string>();

  for (const [i, entry] of root.agents.entries()) {
    const where = `${p} agents[${i}]`;
    if (typeof entry !== "object" || entry === null) throw new SpecError(`${where}: must be an object`);
    const o = entry as Record<string, unknown>;
    const allowedKeys = new Set([
      "id",
      "agentKey",
      "sessionKey",
      "label",
      "actorId",
      "daemonPort",
      "webPort",
      "toolsDir",
      "skillsDir",
      "prompt",
    ]);
    const unknownKeys = Object.keys(o).filter((key) => !allowedKeys.has(key)).sort();
    if (unknownKeys.length > 0) {
      throw new SpecError(`${where}: unknown keys: ${unknownKeys.join(", ")}`);
    }

    const id = requireString(o, "id", where);
    if (!ID_RE.test(id)) throw new SpecError(`${where}: "id" must match ${ID_RE}, got ${JSON.stringify(id)}`);
    if (seenId.has(id)) throw new SpecError(`${where}: duplicate id ${JSON.stringify(id)}`);
    seenId.add(id);
    const agentKey = requireString(o, "agentKey", where);
    const sessionKey = requireString(o, "sessionKey", where);
    if (!ID_RE.test(agentKey)) throw new SpecError(`${where}: "agentKey" must match ${ID_RE}`);
    if (!ID_RE.test(sessionKey)) throw new SpecError(`${where}: "sessionKey" must match ${ID_RE}`);
    const binding = productBindings.get(id);
    if (!binding || binding.agentKey !== agentKey || binding.sessionKey !== sessionKey) {
      throw new SpecError(`${where}: owner-only product binding is missing or does not match agentKey/sessionKey`);
    }
    const { agentId, sessionId } = binding;
    const boundAgentId = agentIdsByKey.get(agentKey);
    if (boundAgentId !== undefined && boundAgentId !== agentId) {
      throw new SpecError(`${where}: agentKey ${agentKey} resolves to more than one product Agent`);
    }
    const boundAgentKey = agentKeysById.get(agentId);
    if (boundAgentKey !== undefined && boundAgentKey !== agentKey) {
      throw new SpecError(`${where}: product Agent ${agentId} is aliased by more than one agentKey`);
    }
    agentIdsByKey.set(agentKey, agentId);
    agentKeysById.set(agentId, agentKey);
    const actorId = requireString(o, "actorId", where);
    const productSessionKey = JSON.stringify([agentId, sessionId]);
    const priorSlot = seenSession.get(productSessionKey);
    if (priorSlot !== undefined) {
      throw new SpecError(
        `${where}: Agent ${agentId} Session ${sessionId} is already represented by slot ${priorSlot}; ` +
          "one logical Session cannot have two writable sandboxes",
      );
    }
    seenSession.set(productSessionKey, id);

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
    const prompt = o.prompt === undefined ? undefined : requireString(o, "prompt", where);
    const label = o.label === undefined ? agentId : requireString(o, "label", where);

    const agentScoped = JSON.stringify({
      label,
      toolsDir,
      skillsDir,
      prompt,
    });
    const priorAgentConfig = agentConfig.get(agentId);
    if (priorAgentConfig !== undefined && priorAgentConfig !== agentScoped) {
      throw new SpecError(`${where}: Session slots for Agent ${agentId} must share label, tools, skills and prompt`);
    }
    agentConfig.set(agentId, agentScoped);

    agents.push({
      id,
      agentKey,
      sessionKey,
      agentId,
      label,
      actorId,
      sessionId,
      daemonPort,
      webPort,
      toolsDir,
      skillsDir,
      prompt,
    });
  }

  if (productBindings.size !== agents.length) {
    throw new SpecError("owner-only product bindings contain slots not present in the fleet specification");
  }

  return { specPath: p, agents };
}

async function resolveFleet(
  sourceFleet: FleetSource,
  bindings: ReadonlyMap<string, RigFleetProductBinding>,
): Promise<Fleet> {
  const runtimeHandle = openPlatformRuntimeControlPlane(fleetAuthorityDatabasePath(sourceFleet), {
    orgId: RIG_ORG_ID,
  });
  try {
    const resolvedByAgent = new Map<string, {
      readonly binding: RigFleetProductBinding;
      readonly resolved: ResolvedAgentConfiguration;
      readonly skillsDir: string;
      readonly marker: string;
    }>();
    for (const source of sourceFleet.agents) {
      const binding = bindings.get(source.id);
      if (!binding) throw new SpecError(`slot ${source.id}: immutable product binding is missing`);
      const prior = resolvedByAgent.get(binding.agentId);
      if (prior) {
        if (
          prior.binding.configVersion !== binding.configVersion ||
          prior.binding.configDigest !== binding.configDigest ||
          prior.binding.resolvedBundleDigest !== binding.resolvedBundleDigest
        ) {
          throw new SpecError(`Agent ${binding.agentId}: Session slots do not share one immutable configuration bundle`);
        }
        continue;
      }
      const resolved = runtimeHandle.runtime.resolveConfigurationAssets(
        binding.agentId,
        binding.configVersion,
        binding.configDigest,
      );
      if (resolved.resolvedBundleDigest !== binding.resolvedBundleDigest) {
        throw new SpecError(`Agent ${binding.agentId}: resolved bundle digest does not match the completed binding`);
      }
      const skillsDir = await materializeResolvedSkills(resolvedAssetCacheRoot(sourceFleet), resolved);
      resolvedByAgent.set(binding.agentId, Object.freeze({
        binding,
        resolved,
        skillsDir,
        marker: expectedResolvedSkillMarker(resolved),
      }));
    }

    const agents = sourceFleet.agents.map((source): AgentSpec => {
      const binding = bindings.get(source.id)!;
      const projection = resolvedByAgent.get(binding.agentId)!;
      const configuration = projection.resolved.configurationRecord.configuration;
      return Object.freeze({
        id: source.id,
        agentKey: source.agentKey,
        sessionKey: source.sessionKey,
        agentId: source.agentId,
        label: source.label,
        actorId: source.actorId,
        sessionId: source.sessionId,
        daemonPort: source.daemonPort,
        webPort: source.webPort,
        configVersion: binding.configVersion,
        configDigest: binding.configDigest,
        configRevision: configRevision(binding.configVersion, binding.configDigest),
        resolvedBundleDigest: binding.resolvedBundleDigest,
        builtinToolNames: configuration.tools.builtins,
        toolManifests: projection.resolved.toolManifests,
        skillVersions: projection.resolved.skills,
        skillsDir: projection.skillsDir,
        expectedSkillsMarker: projection.marker,
        prompt: configuration.prompt,
      });
    });
    return Object.freeze({ specPath: sourceFleet.specPath, agents: Object.freeze(agents) });
  } finally {
    runtimeHandle.close();
  }
}

// ---------------------------------------------------------------------------
// docker orchestration
// ---------------------------------------------------------------------------

interface DockerCommandResult {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
  readonly detail: string;
}

function docker(args: string[], opts: { check?: boolean } = {}): DockerCommandResult {
  recordFleetTestEvent("DOCKER_COMMAND", { args });
  const r = spawnSync("docker", args, { encoding: "utf8" });
  const stdout = (r.stdout ?? "").trim();
  const stderr = (r.stderr ?? "").trim();
  const detail = [stdout, stderr, r.error?.message ?? ""].filter(Boolean).join("\n");
  if (opts.check && (r.error || r.status !== 0)) {
    throw new Error(`docker ${args.join(" ")} failed:\n${detail}`);
  }
  return { code: r.status ?? -1, stdout, stderr, detail };
}

function currentDaemonImageDigest(): string {
  const inspected = docker(["image", "inspect", "--format", "{{.Id}}", IMAGE], { check: true }).stdout;
  const match = /^sha256:([a-f0-9]{64})$/.exec(inspected);
  if (!match) throw new Error(`${IMAGE}: Docker returned an invalid immutable image identity`);
  return match[1]!;
}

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

export interface FleetDockerWorkspaceBinding extends PreparedRoutePhysicalAttestation {
  readonly workspaceRoot: string;
}

export interface FleetDockerLifecycleRoute {
  readonly routeId: string;
  readonly containerName: string;
  readonly baseImageDigest: string;
  readonly labelSet: Readonly<Record<string, string>>;
  readonly bootstrapRef: string;
  readonly skillsMountSource: string;
  readonly workspaceMountSource: string;
  readonly hostIp: "127.0.0.1";
  readonly hostPort: number;
  readonly guestPort: number;
}

function canonicalPlatformLabels(labels: Readonly<Record<string, string>>): Readonly<Record<string, string>> {
  return Object.freeze(Object.fromEntries(
    Object.entries(labels)
      .filter(([key]) => key.startsWith("com.agent-platform."))
      .sort(([left], [right]) => left.localeCompare(right)),
  ));
}

function sameStringRecord(
  left: Readonly<Record<string, string>>,
  right: Readonly<Record<string, string>>,
): boolean {
  return JSON.stringify(Object.entries(left).sort()) === JSON.stringify(Object.entries(right).sort());
}

function inspectDockerWorkspaceBinding(
  route: FleetDockerLifecycleRoute,
  target: string,
  running: boolean | "EITHER",
  paused: boolean | "EITHER",
): FleetDockerWorkspaceBinding {
  if (route.hostIp !== "127.0.0.1" || route.guestPort !== 9090) {
    throw new Error(`route ${route.routeId}: authority management binding is not Docker v10 loopback/9090`);
  }
  const raw = docker(["inspect", target], { check: true }).stdout;
  let records: unknown;
  try {
    records = JSON.parse(raw) as unknown;
  } catch (error) {
    throw new Error(`route ${route.routeId}: Docker inspect returned invalid JSON: ${String(error)}`);
  }
  if (!Array.isArray(records) || records.length !== 1 || records[0] === null || typeof records[0] !== "object") {
    throw new Error(`route ${route.routeId}: Docker inspect did not resolve exactly one container`);
  }
  const record = records[0] as DockerInspectRecord;
  const actualName = typeof record.Name === "string" && record.Name.startsWith("/")
    ? record.Name.slice(1)
    : record.Name;
  if (actualName !== route.containerName) {
    throw new Error(`route ${route.routeId}: Docker name does not match generation-owned authority`);
  }
  if (
    typeof record.State?.Running !== "boolean" || typeof record.State.Paused !== "boolean" ||
    (running !== "EITHER" && record.State.Running !== running) ||
    (paused !== "EITHER" && record.State.Paused !== paused)
  ) {
    throw new Error(`route ${route.routeId}: Docker sandbox is not in the required running/pause state`);
  }
  if (typeof record.Id !== "string" || !/^[a-f0-9]{64}$/.test(record.Id)) {
    throw new Error(`route ${route.routeId}: Docker container id is invalid`);
  }
  if (record.Image !== `sha256:${route.baseImageDigest}`) {
    throw new Error(`route ${route.routeId}: Docker image identity does not match authority`);
  }
  const rawLabels = record.Config?.Labels ?? {};
  if (Object.values(rawLabels).some((value) => typeof value !== "string")) {
    throw new Error(`route ${route.routeId}: Docker returned a non-string label value`);
  }
  const platformLabels = canonicalPlatformLabels(rawLabels);
  if (!sameStringRecord(platformLabels, route.labelSet)) {
    throw new Error(`route ${route.routeId}: Docker platform label set is missing, changed, or has extras`);
  }

  const rawBinds = (record.Mounts ?? []).filter((mount) => mount.Type === "bind");
  if (rawBinds.length !== 3) {
    throw new Error(`route ${route.routeId}: Docker must have exactly three bind mounts`);
  }
  const parsedBinds = rawBinds.map((mount) => {
    if (
      typeof mount.Source !== "string" || typeof mount.Destination !== "string" ||
      typeof mount.RW !== "boolean"
    ) {
      throw new Error(`route ${route.routeId}: Docker returned an incomplete bind mount`);
    }
    return Object.freeze({
      source: mount.Source,
      destination: mount.Destination,
      mode: mount.RW ? "rw" as const : "ro" as const,
    });
  });
  const intendedDestinations = ["/rig-token", "/skills-src", "/sessions/one"] as const;
  const bindByDestination = new Map(parsedBinds.map((mount) => [mount.destination, mount]));
  const bindMounts: readonly PreparedRouteBindMount[] = Object.freeze(intendedDestinations.map((destination) => {
    const mount = bindByDestination.get(destination);
    if (!mount) throw new Error(`route ${route.routeId}: Docker bind ${destination} is missing`);
    return Object.freeze({ ...mount, destination });
  }));
  const expectedBinds = Object.freeze([
    Object.freeze({ source: route.bootstrapRef, destination: "/rig-token", mode: "rw" as const }),
    Object.freeze({ source: route.skillsMountSource, destination: "/skills-src", mode: "ro" as const }),
    Object.freeze({ source: route.workspaceMountSource, destination: "/sessions/one", mode: "rw" as const }),
  ]);
  if (JSON.stringify(bindMounts) !== JSON.stringify(expectedBinds)) {
    throw new Error(`route ${route.routeId}: Docker bind set does not match exact startup authority`);
  }

  const parsePublishedPorts = (
    source: Readonly<Record<string, readonly { readonly HostIp?: unknown; readonly HostPort?: unknown }[] | null>>,
    where: string,
  ): Array<{
    readonly hostIp: "127.0.0.1";
    readonly hostPort: number;
    readonly guestPort: 9090;
    readonly protocol: "tcp";
  }> => {
    const parsed: Array<{
      readonly hostIp: "127.0.0.1";
      readonly hostPort: number;
      readonly guestPort: 9090;
      readonly protocol: "tcp";
    }> = [];
    for (const [guestBinding, hostBindings] of Object.entries(source)) {
      if (hostBindings === null) continue;
      const match = /^(\d+)\/(tcp|udp)$/.exec(guestBinding);
      if (!match) throw new Error(`route ${route.routeId}: Docker returned an invalid ${where} port key`);
      for (const hostBinding of hostBindings) {
        const hostPort = typeof hostBinding.HostPort === "string" ? Number(hostBinding.HostPort) : NaN;
        if (
          hostBinding.HostIp !== "127.0.0.1" || match[2] !== "tcp" || Number(match[1]) !== 9090 ||
          !Number.isSafeInteger(hostPort) || hostPort < 1 || hostPort > 65_535
        ) {
          throw new Error(`route ${route.routeId}: Docker published an unexpected ${where} management port`);
        }
        parsed.push(Object.freeze({
          hostIp: "127.0.0.1",
          hostPort,
          guestPort: 9090,
          protocol: "tcp",
        }));
      }
    }
    return parsed;
  };
  const configuredPorts = parsePublishedPorts(record.HostConfig?.PortBindings ?? {}, "configured");
  const livePorts = parsePublishedPorts(record.NetworkSettings?.Ports ?? {}, "live");
  const publishedPorts = record.State.Running ? livePorts : configuredPorts;
  if (
    configuredPorts.length !== 1 ||
    publishedPorts.length !== 1 || publishedPorts[0]!.hostIp !== route.hostIp ||
    publishedPorts[0]!.hostPort !== route.hostPort || publishedPorts[0]!.guestPort !== route.guestPort ||
    JSON.stringify(configuredPorts) !== JSON.stringify(publishedPorts)
  ) {
    throw new Error(`route ${route.routeId}: Docker must publish only the exact loopback management port`);
  }

  return Object.freeze({
    containerName: route.containerName,
    containerId: record.Id,
    baseImageDigest: route.baseImageDigest,
    platformLabels,
    bindMounts,
    publishedPorts: Object.freeze(publishedPorts),
    observedRunning: record.State.Running,
    observedPaused: record.State.Paused,
    workspaceRoot: route.workspaceMountSource,
  });
}

/** Resolve one current route to an immutable Docker container id and exact host mount. */
export function inspectFleetDockerWorkspaceBinding(
  fleet: Fleet,
  spec: AgentSpec,
  route: SessionRoute,
): FleetDockerWorkspaceBinding {
  if (route.rigSlotId !== spec.id || route.scopeId !== fleetOwnerOf(fleet)) {
    throw new Error(`slot ${spec.id}: route is not owned by this exact fleet placement`);
  }
  return inspectDockerWorkspaceBinding(route, route.containerName, true, false);
}

/** Resolve a draining route without consulting the current placement spec or a reusable name. */
export function inspectFleetLifecycleDockerWorkspaceBinding(
  route: FleetDockerLifecycleRoute,
  expectedContainerId: string,
  expectedPaused: boolean | "EITHER" = "EITHER",
): FleetDockerWorkspaceBinding {
  if (!/^[a-f0-9]{64}$/.test(expectedContainerId)) {
    throw new Error(`route ${route.routeId}: invalid exact container id`);
  }
  const binding = inspectDockerWorkspaceBinding(route, expectedContainerId, true, expectedPaused);
  if (binding.containerId !== expectedContainerId) {
    throw new Error(`route ${route.routeId}: Docker inspect resolved a different immutable id`);
  }
  return binding;
}

export function parseDockerContainerIds(
  output: { readonly stdout: string; readonly stderr: string },
  context: string,
): readonly string[] {
  const stdout = output.stdout.trim();
  if (stdout === "") return Object.freeze([]);
  const ids = stdout.split(/\s+/);
  const seen = new Set<string>();
  for (const id of ids) {
    if (!/^[a-f0-9]{64}$/.test(id)) {
      throw new Error(`${context}: Docker returned an invalid immutable container id in stdout`);
    }
    if (seen.has(id)) throw new Error(`${context}: Docker returned a duplicate container id`);
    seen.add(id);
  }
  return Object.freeze(ids);
}

function fleetRouteContainerIds(fleet: Fleet, routeId: string): string[] {
  const listed = docker([
    "ps", "-aq", "--no-trunc",
    "--filter", `label=${FLEET_OWNER_LABEL}=${fleetOwnerOf(fleet)}`,
    "--filter", "label=com.agent-platform.route-id=" + routeId,
  ], { check: true });
  return [...parseDockerContainerIds(listed, `route ${routeId}`)];
}

export interface FleetHardLossRecoveryReceipt {
  readonly scopeId: string;
  readonly retiredRoutes: readonly {
    readonly routeId: string;
    readonly generation: number;
    readonly sandboxInstanceId: string;
  }[];
}

/**
 * Reconcile active authority routes whose exact Docker compute has disappeared.
 *
 * This is deliberately separate from graceful drain. Once no fleet-owned container
 * carries the current route id, there is no process that can prove the live Workspace
 * quiescent, so those host bytes are uncommitted residue. The authority keeps the last
 * committed Transcript and READY manifest, retires only that current route, and the
 * normal prepared-route restore path later hydrates a fresh generation from that head.
 *
 * The caller owns the fleet mutation lock. Replaying this function is idempotent: a
 * retired route is no longer returned by loadActiveRoutes and can never be retired as
 * a newer route merely because the slot name was reused.
 */
export async function reconcileFleetHardLostCompute(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
): Promise<FleetHardLossRecoveryReceipt> {
  const scopeId = fleetOwnerOf(fleet);
  const retiredRoutes: Array<{
    readonly routeId: string;
    readonly generation: number;
    readonly sandboxInstanceId: string;
  }> = [];
  for (const route of authority.loadActiveRoutes(scopeId)) {
    const lifecycle = authority.getRouteLifecycle(route.routeId);
    if (!lifecycle) throw new Error(`route ${route.routeId}: active lifecycle row disappeared`);
    if (lifecycle.routeState !== "ACTIVE") continue;
    if (
      lifecycle.scopeId !== route.scopeId || lifecycle.scopeEpoch !== route.scopeEpoch ||
      lifecycle.batchId !== route.batchId || lifecycle.generation !== route.generation ||
      lifecycle.sandboxInstanceId !== route.sandboxInstanceId
    ) {
      throw new Error(`route ${route.routeId}: active lifecycle identity changed after authority load`);
    }
    const expectedContainerId = lifecycle.allocatedContainerId;
    if (expectedContainerId === null) {
      throw new Error(`route ${route.routeId}: ACTIVE route lacks its immutable ALLOCATED container receipt`);
    }
    const discoveredContainerIds = fleetRouteContainerIds(fleet, route.routeId);
    if (exactDockerContainerExists(expectedContainerId)) {
      if (
        discoveredContainerIds.length !== 1 ||
        discoveredContainerIds[0] !== expectedContainerId
      ) {
        throw new Error(
          `route ${route.routeId}: immutable ALLOCATED container ${expectedContainerId} exists but Docker label discovery disagrees`,
        );
      }
      continue;
    }

    try {
      authority.retireCurrentRouteAfterCommittedComputeFailure(route, {
        servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
        traceId: `trace_hard_loss_${crypto.randomUUID()}`,
        reason:
          "exact Docker route compute was absent during controller reconciliation; " +
          "live Workspace bytes were discarded without capture",
      });
    } catch (error) {
      if (!(error instanceof AuthorityError) || error.code !== "ROUTE_NOT_CURRENT") throw error;
      const after = authority.getRouteLifecycle(route.routeId);
      if (!after || after.routeState === "ACTIVE") throw error;
      continue;
    }
    retiredRoutes.push(Object.freeze({
      routeId: route.routeId,
      generation: route.generation,
      sandboxInstanceId: route.sandboxInstanceId,
    }));
  }
  return Object.freeze({ scopeId, retiredRoutes: Object.freeze(retiredRoutes) });
}

export function exactDockerContainerExists(containerId: string): boolean {
  if (!/^[a-f0-9]{64}$/.test(containerId)) {
    throw new TypeError("Docker container id is invalid");
  }
  const inspected = docker(["container", "inspect", containerId]);
  if (inspected.code === 0) return true;
  if (/No such container/i.test(inspected.detail) && inspected.detail.includes(containerId)) return false;
  throw new Error(`Docker could not classify exact container ${containerId}: ${inspected.detail}`);
}

async function restoreWorkspaceForPreparedRoute(
  fleet: Fleet,
  spec: AgentSpec,
  batch: PreparedRouteBatch,
  route: SessionRoute,
  authority: RigControlPlaneAuthority,
  store: LocalWorkspaceBundleStore,
  baseImageDigest: string,
): Promise<InstalledWorkspace> {
  ensureFleetRouteBaseRoots(fleet);
  const workspaceRoot = route.workspaceMountSource;
  if (workspaceRoot !== fleetSandboxWorkspaceRoot(fleet, route)) {
    throw new Error(`slot ${spec.id}: authority Workspace source is outside the exact fleet generation path`);
  }
  const existing = await fs.lstat(workspaceRoot).then(() => true, () => false);
  if (existing) throw new Error(`slot ${spec.id}: prepared Workspace destination already exists`);

  const session = { orgId: route.orgId, agentId: route.agentId, sessionId: route.sessionId } as const;
  const lease = authority.beginServicePreparedRouteRestore(batch, route, {
    mutationId: `restore_${crypto.randomUUID()}`,
    servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
    traceId: `trace_restore_${crypto.randomUUID()}`,
    leaseTtlMs: WORKSPACE_LIFECYCLE_LEASE_TTL_MS,
  });
  const durability = new LocalWorkspaceDurabilityService(
    authority,
    store,
    PREVIEW_WORKSPACE_LIMITS,
    baseImageDigest,
  );
  try {
    const restored = await durability.restoreAndFinish({
      lease,
      hydratedStagingRoot: workspaceRoot,
    });
    if (restored.kind === "CLEAN") await fs.mkdir(workspaceRoot, { mode: 0o700 });
    const stat = await fs.lstat(workspaceRoot);
    const ownerUid = process.getuid?.();
    if (
      !stat.isDirectory() || stat.isSymbolicLink() || (stat.mode & 0o077) !== 0 ||
      (ownerUid !== undefined && stat.uid !== ownerUid)
    ) {
      throw new Error(`slot ${spec.id}: restored Workspace root is not an owner-only controller directory`);
    }
    const after = authority.getWorkspaceSession(session);
    if (!after) throw new Error(`slot ${spec.id}: Workspace authority disappeared after restore`);
    const expectedInstalledRevision = route.expectedWorkspaceRevision +
      (route.expectedWorkspaceManifestId === null ? 0 : 1);
    if (
      restored.manifestId !== route.expectedWorkspaceManifestId ||
      after.revision !== expectedInstalledRevision ||
      after.currentManifestId !== route.expectedWorkspaceManifestId
    ) {
      throw new Error(`slot ${spec.id}: restored Workspace does not match the frozen INTENDED head`);
    }
    return Object.freeze({
      [installedWorkspaceBrand]: "InstalledWorkspace",
      routeId: route.routeId,
      generation: route.generation,
      sandboxInstanceId: route.sandboxInstanceId,
      path: workspaceRoot,
      manifestId: restored.manifestId,
      workspaceRevision: after.revision,
      baseImageDigest,
    }) as InstalledWorkspace;
  } catch (error) {
    // The authority-recorded final root and deterministic hydration sibling are
    // cleanup residue. Both remain intact until the complete prepared-startup
    // cleanup intent is durable; deleting either here would put a physical
    // mutation ahead of authority after restore failure or controller SIGKILL.
    throw error;
  }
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
    const gone = await fs.stat(tokenFile).then(
      () => false,
      (error: NodeJS.ErrnoException) => {
        if (error.code === "ENOENT") return true;
        throw error;
      },
    );
    if (gone) return;
    if (Date.now() > deadline) {
      throw new Error(
        `${name}: the daemon did not consume its token file within ${timeoutMs}ms, so it never ` +
          `authenticated. Container log:\n${docker(["logs", "--tail", "20", name]).detail}`,
      );
    }
    await new Promise((r) => setTimeout(r, 100));
  }
}

function inspectOwnership(name: string): { owner: string; slot: string } | undefined {
  const inspected = docker([
    "inspect",
    "-f",
    `{{index .Config.Labels "${FLEET_OWNER_LABEL}"}}|{{index .Config.Labels "${SLOT_LABEL}"}}`,
    name,
  ]);
  if (inspected.code !== 0) return undefined;
  const [owner = "", slot = ""] = inspected.stdout.split("|", 2);
  return { owner, slot };
}

function ownedContainerIds(fleet: Fleet): string[] {
  const owner = fleetOwnerOf(fleet);
  const listed = docker(["ps", "-aq", "--no-trunc", "--filter", `label=${FLEET_OWNER_LABEL}=${owner}`], { check: true });
  return [...parseDockerContainerIds(listed, `fleet owner ${owner}`)];
}

function startupAttestationForLifecycle(
  authority: RigControlPlaneAuthority,
  route: RigRouteLifecycleSnapshot,
): PreparedRouteStartupAttestationSnapshot {
  const startup = authority.getPreparedRouteStartupAttestation(route.routeId);
  if (
    !startup || startup.routeId !== route.routeId || startup.scopeId !== route.scopeId ||
    startup.scopeEpoch !== route.scopeEpoch || startup.batchId !== route.batchId ||
    startup.generation !== route.generation || startup.sandboxInstanceId !== route.sandboxInstanceId ||
    startup.configRevision !== route.configRevision
  ) {
    throw new Error(`route ${route.routeId}: startup attestation does not match lifecycle authority`);
  }
  return startup;
}

async function removeExactRouteResidue(
  fleet: Fleet,
  startup: Pick<PreparedRouteStartupAttestationSnapshot, "routeId" | "bootstrapRef" | "workspaceMountSource">,
): Promise<void> {
  const { bootstrapBaseRoot, workspaceBaseRoot } = fleetRouteBaseRoots(fleet);
  if (
    nodePath.dirname(startup.bootstrapRef) !== bootstrapBaseRoot ||
    nodePath.dirname(startup.workspaceMountSource) !== workspaceBaseRoot
  ) {
    throw new Error(`route ${startup.routeId}: generation residue paths are outside controller base roots`);
  }
  await fs.rm(startup.bootstrapRef, { recursive: true, force: true });
  await removeAccountedPreparedRestoreRoots({
    workspaceBaseRoot,
    restoreDestinationRoot: startup.workspaceMountSource,
    restoreStagingRoot: preparedRouteRestoreStagingRoot(startup.workspaceMountSource),
  });
  await syncDirectory(bootstrapBaseRoot);
}

async function discardAlreadyRetiredRouteCompute(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  route: RigRouteLifecycleSnapshot,
): Promise<void> {
  const startup = startupAttestationForLifecycle(authority, route);
  const discoveredContainerIds = fleetRouteContainerIds(fleet, route.routeId);
  if (route.allocatedContainerId === null) {
    if (discoveredContainerIds.length > 0) {
      throw new Error(`route ${route.routeId}: unallocated route has Docker containers without cleanup authority`);
    }
  } else if (exactDockerContainerExists(route.allocatedContainerId)) {
    if (
      discoveredContainerIds.length !== 1 ||
      discoveredContainerIds[0] !== route.allocatedContainerId
    ) {
      throw new Error(`route ${route.routeId}: immutable ALLOCATED container and Docker label discovery disagree`);
    }
    const binding = inspectFleetLifecycleDockerWorkspaceBinding(
      startup,
      route.allocatedContainerId,
    );
    const controller = await DockerWorkspaceRetirementController.open(binding, {
      commandTimeoutMs: DOCKER_COMMAND_TIMEOUT_MS,
    });
    await controller.freeze();
    await controller.removeFrozen();
  }
  await removeExactRouteResidue(fleet, startup);
}

const PREPARED_CLEANUP_CAUSES: readonly PreparedRouteStartupCleanupCause[] = [
  "OWNER_FAILURE",
  "TRUSTED_ABANDONMENT",
  "DATABASE_TIME_EXPIRY",
];

function preparedCleanupOperationId(
  cause: PreparedRouteStartupCleanupCause,
  scopeId: string,
  batchId: string,
): string {
  const digest = crypto.createHash("sha256").update(`${cause}\0${scopeId}\0${batchId}`).digest("hex");
  return `fleet-startup-cleanup-${digest}`;
}

function preparedCleanupReason(cause: PreparedRouteStartupCleanupCause): string {
  if (cause === "OWNER_FAILURE") return "fleet startup owner reported a terminal startup failure";
  if (cause === "TRUSTED_ABANDONMENT") return "fleet down explicitly abandoned a non-callable prepared batch";
  return "prepared batch reached its authority database-time expiry";
}

function preparedCleanupIdentity(route: RigRouteLifecycleSnapshot): PreparedRouteStartupCleanupIdentity {
  return Object.freeze({
    orgId: route.orgId,
    agentId: route.agentId,
    sessionId: route.sessionId,
    scopeId: route.scopeId,
    scopeEpoch: route.scopeEpoch,
    batchId: route.batchId,
    batchMemberOrdinal: route.batchMemberOrdinal,
    deploymentEpoch: route.deploymentEpoch,
    routeId: route.routeId,
    generation: route.generation,
    sandboxInstanceId: route.sandboxInstanceId,
    configRevision: route.configRevision,
  });
}

function preparedBatchLifecycle(
  authority: RigControlPlaneAuthority,
  scopeId: string,
  batchId: string,
): readonly RigRouteLifecycleSnapshot[] {
  const routes = authority.listScopeRouteLifecycle(scopeId)
    .filter((route) => route.batchId === batchId)
    .sort((left, right) => left.batchMemberOrdinal - right.batchMemberOrdinal);
  if (
    routes.length === 0 || routes.some((route, ordinal) =>
      route.routeState !== "PREPARED" || route.batchMemberOrdinal !== ordinal)
  ) {
    throw new Error(`batch ${batchId}: PREPARING lifecycle is incomplete or out of canonical order`);
  }
  return Object.freeze(routes);
}

function preparedCleanupRequest(
  cause: PreparedRouteStartupCleanupCause,
  scopeId: string,
  scopeEpoch: number,
  batchId: string,
  routes: readonly RigRouteLifecycleSnapshot[],
): PreparedRouteStartupCleanupRequest {
  const operationId = preparedCleanupOperationId(cause, scopeId, batchId);
  return Object.freeze({
    recoveryOperationId: operationId,
    servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
    traceId: `trace_${operationId}`,
    reason: preparedCleanupReason(cause),
    scopeId,
    scopeEpoch,
    batchId,
    routes: Object.freeze(routes.map(preparedCleanupIdentity)),
  });
}

function recoverCrashLeftPreparedRestores(
  authority: RigControlPlaneAuthority,
  routes: readonly RigRouteLifecycleSnapshot[],
  cause: PreparedRouteStartupCleanupCause,
  ownerBatch: PreparedRouteBatch | null,
): void {
  for (const route of routes) {
    const execution = authority.getSessionExecution(route);
    if (execution?.runningTurnId === null || execution?.runningTurnId === undefined) continue;
    if (route.allocatedContainerId !== null) {
      throw new Error(`route ${route.routeId}: PREPARING restore recovery has allocated container ${route.allocatedContainerId}`);
    }
    const startup = startupAttestationForLifecycle(authority, route);
    const operations = authority.listWorkspaceOperations(route)
      .filter((operation) => operation.mutationId === execution.runningTurnId);
    if (
      operations.length !== 1 || operations[0]!.kind !== "RESTORE" ||
      operations[0]!.state !== "RUNNING" || operations[0]!.targetRouteId !== route.routeId
    ) {
      throw new Error(`route ${route.routeId}: crash-left restore operation is not one exact RUNNING target`);
    }
    const operation = operations[0]!;
    const digest = crypto.createHash("sha256")
      .update(`${cause}\0${route.batchId}\0${route.routeId}\0${operation.operationId}`)
      .digest("hex");
    const recovery = authority.claimPreparedRestoreAfterControllerCrash({
      ...preparedCleanupIdentity(route),
      restoreRecoveryOperationId: `fleet-restore-recovery-${digest}`,
      servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
      traceId: `trace_fleet_restore_recovery_${digest}`,
      reason: `terminalize crash-left prepared Workspace restore before ${preparedCleanupReason(cause)}`,
      cleanupCause: cause,
      expectedWorkspaceManifestId: startup.expectedWorkspaceManifestId,
      expectedWorkspaceRevision: startup.expectedWorkspaceRevision,
      restoreOperationId: operation.operationId,
      expectedRestoreState: "RUNNING",
    }, ownerBatch);
    recordFleetTestEvent("PREPARED_RESTORE_RECOVERY_DURABLE", {
      restoreRecoveryOperationId: recovery.restoreRecoveryOperationId,
      immutableInputDigest: recovery.immutableInputDigest,
      state: recovery.state,
      cleanupCause: recovery.cleanupCause,
    });
    authority.finishPreparedRestoreCrashRecovery(recovery);
  }
}

function exactPreparedContainer(
  route: FleetDockerLifecycleRoute,
): FleetDockerWorkspaceBinding | null {
  const inspected = docker(["container", "inspect", route.containerName]);
  if (inspected.code !== 0) {
    if (/No such container/i.test(inspected.detail) && inspected.detail.includes(route.containerName)) return null;
    throw new Error(`route ${route.routeId}: Docker could not classify generation-owned name: ${inspected.detail}`);
  }
  return inspectDockerWorkspaceBinding(route, route.containerName, "EITHER", false);
}

async function removePreparedCleanupCompute(
  route: PreparedRouteStartupCleanupRouteSnapshot,
  binding: FleetDockerWorkspaceBinding,
): Promise<void> {
  if (binding.containerId !== route.containerId) {
    throw new Error(`route ${route.routeId}: cleanup binding changed immutable container id`);
  }
  if (exactDockerContainerExists(binding.containerId)) {
    docker(["rm", "-f", binding.containerId], { check: true });
  }
  await assertDockerContainerAbsent(binding.containerId, DOCKER_COMMAND_TIMEOUT_MS);
}

async function performPreparedStartupCleanup(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  initial: PreparedRouteStartupCleanupSnapshot,
): Promise<number> {
  let cleanup = initial;
  if (cleanup.state === "RUNNING") {
    const durable = authority.getPreparedRouteStartupCleanup(cleanup.recoveryOperationId);
    if (
      durable === null || durable.state !== "RUNNING" ||
      durable.immutableInputDigest !== cleanup.immutableInputDigest ||
      durable.routes.length !== cleanup.routes.length
    ) {
      throw new Error(`cleanup ${cleanup.recoveryOperationId}: RUNNING intent is not durable and exact`);
    }
    cleanup = durable;
    recordFleetTestEvent("PREPARED_CLEANUP_INTENT_DURABLE", {
      recoveryOperationId: cleanup.recoveryOperationId,
      immutableInputDigest: cleanup.immutableInputDigest,
      state: cleanup.state,
    });
    await fleetTestBarrier("BEFORE_PREPARED_CLEANUP_EXTERNAL_WORK", {
      recoveryOperationId: cleanup.recoveryOperationId,
      immutableInputDigest: cleanup.immutableInputDigest,
      state: cleanup.state,
    });
  }
  for (const initialRoute of initial.routes) {
    let route = cleanup.routes.find((candidate) => candidate.routeId === initialRoute.routeId);
    if (!route) throw new Error(`cleanup ${cleanup.recoveryOperationId}: route set changed`);
    if (route.state === "CLAIMED") {
      const startup = authority.getPreparedRouteStartupAttestation(route.routeId);
      if (!startup) throw new Error(`route ${route.routeId}: cleanup lost startup attestation`);
      const binding = exactPreparedContainer(route);
      const discovered = fleetRouteContainerIds(fleet, route.routeId);
      if (binding !== null) {
        if (discovered.length !== 1 || discovered[0] !== binding.containerId) {
          throw new Error(`route ${route.routeId}: cleanup name and canonical owner-label discovery disagree`);
        }
        if (startup.containerId !== null && startup.containerId !== binding.containerId) {
          throw new Error(`route ${route.routeId}: discovered compute conflicts with ALLOCATED authority`);
        }
        cleanup = authority.bindPreparedRouteStartupCleanupCompute(cleanup, route.routeId, binding);
      } else if (
        discovered.length > 0 ||
        (startup.containerId !== null && exactDockerContainerExists(startup.containerId))
      ) {
        throw new Error(`route ${route.routeId}: explicit cleanup absence conflicts with retained compute identity`);
      }
      route = cleanup.routes.find((candidate) => candidate.routeId === initialRoute.routeId)!;
      if (binding === null) {
        cleanup = authority.markPreparedRouteStartupComputeRemoved(cleanup, route.routeId, null);
      }
    }
    route = cleanup.routes.find((candidate) => candidate.routeId === initialRoute.routeId)!;
    if (route.state === "BOUND") {
      if (route.containerId === null) throw new Error(`route ${route.routeId}: BOUND cleanup lacks container id`);
      let binding: FleetDockerWorkspaceBinding;
      if (exactDockerContainerExists(route.containerId)) {
        binding = inspectDockerWorkspaceBinding(route, route.containerId, "EITHER", false);
        await removePreparedCleanupCompute(route, binding);
      } else {
        await assertDockerContainerAbsent(route.containerId, DOCKER_COMMAND_TIMEOUT_MS);
      }
      cleanup = authority.markPreparedRouteStartupComputeRemoved(cleanup, route.routeId, route.containerId);
    }
    route = cleanup.routes.find((candidate) => candidate.routeId === initialRoute.routeId)!;
    if (route.state === "COMPUTE_REMOVED") {
      await removeExactRouteResidue(fleet, route);
      cleanup = authority.markPreparedRouteStartupResidueRemoved(cleanup, route.routeId);
    }
  }
  return authority.finishPreparedRouteStartupCleanup(cleanup);
}

function existingPreparedCleanup(
  authority: RigControlPlaneAuthority,
  scopeId: string,
  batchId: string,
): PreparedRouteStartupCleanupSnapshot | null {
  for (const cause of PREPARED_CLEANUP_CAUSES) {
    const cleanup = authority.getPreparedRouteStartupCleanup(preparedCleanupOperationId(cause, scopeId, batchId));
    if (cleanup !== null) return cleanup;
  }
  return null;
}

async function reapTerminalStartupOrphans(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
): Promise<void> {
  const scopeId = fleetOwnerOf(fleet);
  for (const route of authority.listScopeRouteLifecycle(scopeId).filter((candidate) => candidate.routeState === "FAILED")) {
    const startup = startupAttestationForLifecycle(authority, route);
    const inspectCurrentOrphan = (): FleetDockerWorkspaceBinding | null => {
      const discovered = fleetRouteContainerIds(fleet, route.routeId);
      const named = exactPreparedContainer(startup);
      if (named === null) {
        if (
          discovered.length > 0 ||
          (startup.containerId !== null && exactDockerContainerExists(startup.containerId))
        ) {
          throw new Error(
            `route ${route.routeId}: terminal route compute conflicts with expected name; ` +
              `allocated container id ${startup.containerId ?? "unallocated"}`,
          );
        }
        return null;
      }
      if (discovered.length !== 1 || discovered[0] !== named.containerId) {
        throw new Error(
          `route ${route.routeId}: terminal orphan ${named.containerId} name and canonical labels disagree`,
        );
      }
      return named;
    };

    for (;;) {
      const bound = authority.listStartupOrphanRecoveries(route.routeId)
        .find((candidate) => candidate.state === "BOUND");
      if (bound !== undefined) {
        const containerId = bound.observedContainerId;
        const existed = exactDockerContainerExists(containerId);
        if (existed) {
          const current = inspectCurrentOrphan();
          if (current?.containerId !== containerId) {
            throw new Error(`route ${route.routeId}: BOUND orphan ${containerId} was replaced before removal`);
          }
          // Reinspect the complete immutable binding immediately before rm; the
          // retained BOUND row is authority, not current physical evidence.
          inspectDockerWorkspaceBinding(startup, containerId, "EITHER", false);
          docker(["rm", "-f", containerId], { check: true });
        }
        await assertDockerContainerAbsent(containerId, DOCKER_COMMAND_TIMEOUT_MS);
        if (existed) {
          await fleetTestBarrier("AFTER_ORPHAN_REMOVE_BEFORE_FINISH", {
            routeId: route.routeId,
            containerId,
            recoveryOperationId: bound.orphanRecoveryOperationId,
          });
        }

        // A delayed zombie can allocate a new immutable id after the old rm. It
        // must receive a new durable BOUND record; never delete its mounted root
        // under the old operation.
        const replacement = inspectCurrentOrphan();
        if (replacement === null) {
          await removeExactRouteResidue(fleet, startup);
        } else if (replacement.containerId === containerId) {
          throw new Error(`route ${route.routeId}: removed orphan id reappeared during terminal reinspection`);
        }
        authority.finishStartupOrphanRecovery(bound, {
          state: existed ? "REMOVED" : "ABSENT",
          observedContainerId: containerId,
        });
        continue;
      }

      const binding = inspectCurrentOrphan();
      if (binding === null) {
        // One last complete name/label/id absence proof immediately precedes
        // generation-residue deletion.
        if (inspectCurrentOrphan() !== null) continue;
        await removeExactRouteResidue(fleet, startup);
        break;
      }
      const recoveryDigest = crypto.createHash("sha256")
        .update(JSON.stringify([route.routeId, binding.containerId]))
        .digest("hex");
      const recoveryOperationId = `fleet-startup-orphan-${recoveryDigest}`;
      authority.bindStartupOrphan({
        orphanRecoveryOperationId: recoveryOperationId,
        servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
        traceId: `trace_fleet_startup_orphan_${recoveryDigest}`,
        reason: "remove exact late startup compute for a terminal failed route",
        route: preparedCleanupIdentity(route),
        observed: binding,
      });
    }
  }
}

async function abandonPreparingBatchForDown(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
): Promise<void> {
  const scopeId = fleetOwnerOf(fleet);
  const scope = authority.getScope(scopeId);
  if (scope.state !== "PREPARING" || scope.currentBatchId === null) return;
  const routes = preparedBatchLifecycle(authority, scopeId, scope.currentBatchId);
  const existing = existingPreparedCleanup(authority, scopeId, scope.currentBatchId);
  if (existing !== null) {
    await performPreparedStartupCleanup(fleet, authority, existing);
    return;
  }

  const retainedCause = routes[0]!.startupCleanupReason as PreparedRouteStartupCleanupCause | null;
  if (routes.some((route) => route.startupCleanupReason !== retainedCause)) {
    throw new Error(`batch ${scope.currentBatchId}: startup cleanup causes disagree`);
  }
  const cause = retainedCause ?? "TRUSTED_ABANDONMENT";
  if (cause === "OWNER_FAILURE") {
    throw new Error(`batch ${scope.currentBatchId}: owner-failure cleanup handle is missing`);
  }
  const request = preparedCleanupRequest(cause, scopeId, scope.epoch, scope.currentBatchId, routes);
  const claim = () => cause === "DATABASE_TIME_EXPIRY"
    ? authority.claimExpiredPreparedBatch(request)
    : authority.abandonPreparedBatch(request);
  let cleanup: PreparedRouteStartupCleanupSnapshot;
  try {
    cleanup = claim();
  } catch (error) {
    if (!(error instanceof AuthorityError) || error.code !== "SESSION_BUSY") throw error;
    recoverCrashLeftPreparedRestores(authority, routes, cause, null);
    cleanup = claim();
  }
  await performPreparedStartupCleanup(fleet, authority, cleanup);
}

async function beginOrResumeFleetDrain(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
): Promise<ScopeDrainLease | null> {
  const scopeId = fleetOwnerOf(fleet);
  let scope = authority.getScope(scopeId);

  if (scope.state === "PREPARING") {
    await abandonPreparingBatchForDown(fleet, authority);
    return null;
  }

  // A failed or expired Turn retires its exact route immediately because its
  // filesystem may contain uncommitted bytes. The scope can therefore already be
  // IDLE while that tainted container/root still exists. Reconcile those bytes
  // before any state-specific early return.
  for (const route of authority.listScopeRouteLifecycle(scopeId)) {
    if (route.routeState === "RETIRED" && route.retirementId === null) {
      await discardAlreadyRetiredRouteCompute(fleet, authority, route);
    }
  }
  if (scope.state === "IDLE") return null;
  if (scope.state === "DRAINING") {
    return authority.resumeScopeDrain({
      scopeId,
      servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
      leaseTtlMs: WORKSPACE_LIFECYCLE_LEASE_TTL_MS,
    });
  }

  scope = authority.getScope(scopeId);
  const activeRoutes = authority.listScopeRouteLifecycle(scopeId).filter((route) => route.routeState === "ACTIVE");
  if (activeRoutes.length === 0) {
    authority.retireScope(scopeId, scope.epoch);
    return null;
  }

  const deadline = Date.now() + FLEET_DRAIN_ADMISSION_WAIT_MS;
  for (;;) {
    try {
      return authority.beginScopeDrain({
        scopeId,
        expectedScopeEpoch: scope.epoch,
        servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
        traceId: `trace_drain_${crypto.randomUUID()}`,
        leaseTtlMs: WORKSPACE_LIFECYCLE_LEASE_TTL_MS,
      });
    } catch (error) {
      if (!(error instanceof AuthorityError) || error.code !== "SESSION_BUSY" || Date.now() >= deadline) throw error;
      await new Promise<void>((resolve) => setTimeout(resolve, 100));
    }
  }
}

function routeRetirementSnapshot(
  authority: RigControlPlaneAuthority,
  lease: RouteRetirementLease,
) {
  const drain = authority.getScopeDrain(lease.scopeId);
  const retirement = drain?.routes.find((candidate) => candidate.retirementId === lease.retirementId);
  if (!retirement) throw new Error(`route ${lease.routeId}: retirement audit disappeared`);
  return retirement;
}

function lifecycleRecoveryOperationId(prefix: string, ...identity: readonly string[]): string {
  const digest = crypto.createHash("sha256").update(JSON.stringify(identity)).digest("hex");
  return `${prefix}_${digest}`;
}

function recoverCrashLeftDrainingCapture(
  authority: RigControlPlaneAuthority,
  route: RigRouteLifecycleSnapshot,
  lease: RouteRetirementLease,
): void {
  const execution = authority.getSessionExecution(route);
  if (execution?.runningTurnId === null || execution === null) return;
  const runningMutationId = execution.runningTurnId;
  const operation = authority.listWorkspaceOperations(route)
    .find((candidate) => candidate.mutationId === runningMutationId);
  if (
    operation !== undefined &&
    (
      operation.kind !== "CAPTURE" || operation.state !== "RUNNING" ||
      operation.targetRouteId !== route.routeId || operation.retirementId !== lease.retirementId
    )
  ) {
    throw new Error(`route ${route.routeId}: running DRAINING mutation owns an unexpected Workspace operation`);
  }
  const recoveryOperationId = lifecycleRecoveryOperationId(
    "recover_drain_capture",
    lease.retirementId,
    runningMutationId,
  );
  const traceId = `trace_${recoveryOperationId}`;
  const recovered = authority.recoverRouteAfterControllerCrash({
    orgId: route.orgId,
    agentId: route.agentId,
    sessionId: route.sessionId,
    scopeId: route.scopeId,
    scopeEpoch: route.scopeEpoch,
    batchId: route.batchId,
    deploymentEpoch: route.deploymentEpoch,
    routeId: route.routeId,
    generation: route.generation,
    sandboxInstanceId: route.sandboxInstanceId,
    allocatedContainerId: route.allocatedContainerId,
    retirementId: lease.retirementId,
    recoveryOperationId,
    servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
    traceId,
  });
  if (
    recovered.recoveryKind !== "DRAINING_CAPTURE_ABORTED" ||
    recovered.abortedMutationId !== runningMutationId || recovered.resultRouteState !== "DRAINING"
  ) {
    throw new Error(`route ${route.routeId}: trusted DRAINING capture recovery returned the wrong receipt`);
  }
  recordFleetTestEvent("DRAINING_CAPTURE_RECOVERY_DURABLE", {
    recoveryOperationId,
    routeId: route.routeId,
    retirementId: lease.retirementId,
    abortedMutationId: runningMutationId,
    servicePrincipalId: recovered.servicePrincipalId,
    traceId: recovered.traceId,
  });
}

function markRetirementComputeLost(
  authority: RigControlPlaneAuthority,
  route: RigRouteLifecycleSnapshot,
  lease: RouteRetirementLease,
  containerId: string,
  reason: string,
) {
  recoverCrashLeftDrainingCapture(authority, route, lease);
  const recoveryOperationId = lifecycleRecoveryOperationId(
    "compute_lost",
    lease.retirementId,
    containerId,
  );
  const receipt = authority.markRouteRetirementComputeLost(lease, {
    recoveryOperationId,
    servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
    traceId: `trace_${recoveryOperationId}`,
    containerId,
    reason,
  });
  recordFleetTestEvent("COMPUTE_LOST_DURABLE", {
    recoveryOperationId,
    routeId: route.routeId,
    retirementId: lease.retirementId,
    containerId,
    servicePrincipalId: receipt.computeLostServicePrincipalId,
    traceId: receipt.computeLostTraceId,
    immutableInputDigest: receipt.computeLostInputDigest,
  });
  return receipt;
}

async function assertRetiringRouteComputeAbsent(
  fleet: Fleet,
  startup: PreparedRouteStartupAttestationSnapshot,
  containerId: string,
): Promise<void> {
  await assertDockerContainerAbsent(containerId, DOCKER_COMMAND_TIMEOUT_MS);
  const discovered = fleetRouteContainerIds(fleet, startup.routeId);
  const named = exactPreparedContainer(startup);
  if (discovered.length !== 0 || named !== null) {
    throw new Error(
      `route ${startup.routeId}: immutable container ${containerId} is absent but replacement/copy compute exists`,
    );
  }
}

async function captureAndRemoveRetiringRoute(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  store: LocalWorkspaceBundleStore,
  route: RigRouteLifecycleSnapshot,
  lease: RouteRetirementLease,
): Promise<void> {
  let retirement = routeRetirementSnapshot(authority, lease);
  const startup = startupAttestationForLifecycle(authority, route);
  let binding: FleetDockerWorkspaceBinding | undefined;
  let controller: DockerWorkspaceRetirementController | undefined;
  const computeLostReason =
    "exact Docker route compute disappeared before Workspace capture; " +
    "retain the previously committed Workspace head and discard generation residue without capture";

  if (retirement.state === "DRAINING") {
    if (route.allocatedContainerId === null) {
      throw new Error(`route ${route.routeId}: draining ACTIVE route lacks its immutable ALLOCATED container receipt`);
    }
    if (exactDockerContainerExists(route.allocatedContainerId)) {
      binding = inspectFleetLifecycleDockerWorkspaceBinding(
        startup,
        route.allocatedContainerId,
      );
      retirement = authority.bindRouteRetirement(lease, {
        containerId: binding.containerId,
        workspaceRoot: binding.workspaceRoot,
        baseImageDigest: binding.baseImageDigest,
      });
    } else {
      await assertRetiringRouteComputeAbsent(fleet, startup, route.allocatedContainerId);
      retirement = authority.bindRouteRetirement(lease, {
        containerId: route.allocatedContainerId,
        workspaceRoot: startup.workspaceMountSource,
        baseImageDigest: startup.baseImageDigest,
      });
      retirement = markRetirementComputeLost(
        authority,
        route,
        lease,
        route.allocatedContainerId,
        computeLostReason,
      );
    }
  }
  if (["BOUND", "FROZEN", "CAPTURED", "COMPUTE_LOST"].includes(retirement.state)) {
    if (retirement.containerId === null || retirement.workspaceRoot === null || retirement.baseImageDigest === null) {
      throw new Error(`route ${route.routeId}: bound retirement lacks immutable Docker evidence`);
    }
    if (retirement.state === "COMPUTE_LOST") {
      await assertRetiringRouteComputeAbsent(fleet, startup, retirement.containerId);
    } else if (exactDockerContainerExists(retirement.containerId)) {
      binding = inspectFleetLifecycleDockerWorkspaceBinding(
        startup,
        retirement.containerId,
      );
      if (
        binding.workspaceRoot !== retirement.workspaceRoot ||
        binding.baseImageDigest !== retirement.baseImageDigest
      ) {
        throw new Error(`route ${route.routeId}: Docker binding changed after authority bind`);
      }
      controller = await DockerWorkspaceRetirementController.open(binding, {
        commandTimeoutMs: DOCKER_COMMAND_TIMEOUT_MS,
      });
    } else {
      await assertRetiringRouteComputeAbsent(fleet, startup, retirement.containerId);
      if (retirement.state === "BOUND" || retirement.state === "FROZEN") {
        retirement = markRetirementComputeLost(
          authority,
          route,
          lease,
          retirement.containerId,
          computeLostReason,
        );
      }
    }
  }
  if (retirement.state === "BOUND") {
    await controller!.freeze();
    retirement = authority.markRouteRetirementFrozen(lease);
  }
  if (retirement.state === "FROZEN") {
    if (!controller?.frozen) {
      throw new Error(`route ${route.routeId}: authority says FROZEN but exact Docker container is not paused`);
    }
    const mutation = authority.beginServiceEvictionCapture(lease, {
      mutationId: `evict_${crypto.randomUUID()}`,
      leaseTtlMs: WORKSPACE_LIFECYCLE_LEASE_TTL_MS,
    });
    authority.beginWorkspaceCaptureOperation(mutation);
    recordFleetTestEvent("DRAIN_CAPTURE_INTENT_DURABLE", {
      routeId: route.routeId,
      retirementId: lease.retirementId,
      mutationId: mutation.turnId,
    });
    await fleetTestBarrier("AFTER_DRAIN_CAPTURE_RUNNING_BEFORE_TRAVERSAL", {
      routeId: route.routeId,
      retirementId: lease.retirementId,
      mutationId: mutation.turnId,
      containerId: retirement.containerId,
    });
    const durability = new LocalWorkspaceDurabilityService(
      authority,
      store,
      PREVIEW_WORKSPACE_LIMITS,
      retirement.baseImageDigest!,
    );
    await durability.captureAndFinishTurn({
      lease: mutation,
      workspaceRoot: retirement.workspaceRoot!,
      claimTtlMs: WORKSPACE_CANDIDATE_CLAIM_TTL_MS,
      quiescence: {
        async withQuiescedWorkspace(callback) {
          recordFleetTestEvent("DRAIN_CAPTURE_TRAVERSAL_BEGIN", {
            routeId: route.routeId,
            retirementId: lease.retirementId,
            mutationId: mutation.turnId,
          });
          return { value: await controller!.whileFrozen(callback), release: { status: "RELEASED" } };
        },
      },
    });
    retirement = routeRetirementSnapshot(authority, lease);
    if (retirement.state !== "CAPTURED") {
      throw new Error(`route ${route.routeId}: Workspace committed without atomic CAPTURED lifecycle state`);
    }
  }
  if (retirement.state === "CAPTURED" || retirement.state === "COMPUTE_LOST") {
    if (retirement.containerId === null) throw new Error(`route ${route.routeId}: terminal outcome lacks container id`);
    if (retirement.state === "CAPTURED" && exactDockerContainerExists(retirement.containerId)) {
      if (!controller?.frozen) {
        throw new Error(`route ${route.routeId}: captured container was released before exact removal`);
      }
      await controller.removeFrozen();
    } else {
      await assertRetiringRouteComputeAbsent(fleet, startup, retirement.containerId);
    }
    retirement = authority.markRouteRetirementRemoved(lease, retirement.containerId);
  }
  if (retirement.state === "REMOVED") {
    if (retirement.containerId === null) throw new Error(`route ${route.routeId}: REMOVED state lacks container id`);
    await assertDockerContainerAbsent(retirement.containerId, DOCKER_COMMAND_TIMEOUT_MS);
    await removeExactRouteResidue(fleet, startup);
    retirement = authority.markRouteRetirementCleaned(lease);
  }
  if (retirement.state !== "CLEANED") {
    throw new Error(`route ${route.routeId}: lifecycle stopped at ${retirement.state}`);
  }
}

async function drainFleetComputeBeforeReplacement(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  store: LocalWorkspaceBundleStore,
): Promise<void> {
  await reconcileFleetHardLostCompute(fleet, authority);
  const drain = await beginOrResumeFleetDrain(fleet, authority);
  if (!drain) return;
  await fleetTestBarrier("AFTER_SCOPE_DRAIN_BEFORE_ROUTE_BIND", {
    scopeId: drain.scopeId,
    batchId: drain.batchId,
    drainId: drain.drainId,
  });
  const routes = new Map(authority.listScopeRouteLifecycle(drain.scopeId).map((route) => [route.routeId, route]));
  for (const retirement of drain.routes) {
    const route = routes.get(retirement.routeId);
    if (!route) throw new Error(`drain ${drain.drainId}: route ${retirement.routeId} is missing`);
    await captureAndRemoveRetiringRoute(fleet, authority, store, route, retirement);
  }
  authority.finishScopeDrain(drain);
}

function validatedRouteHealth(route: SessionRoute, report: HealthReport): HealthReport {
  if (
    report.root !== "/" || report.openat2ResolveSupported !== true || report.isolated !== true ||
    report.networkIsolated !== true || report.tenantExecHardened !== true ||
    typeof report.kernel !== "string" || report.kernel.length === 0
  ) {
    throw new Error(
      `route ${route.routeId}: authenticated Health did not prove root/openat2/mount/network/tenant-exec hardening`,
    );
  }
  return Object.freeze({ ...report });
}

async function waitForAuthenticatedRouteHealth(
  route: SessionRoute,
  deadlineAtMs: number,
): Promise<HealthReport> {
  recordFleetTestEvent("HEALTH_BEGIN", {
    routeId: route.routeId,
    containerName: route.containerName,
  });
  const env = new VsockExecutionEnv({ transport: route.transport, cwd: "/", token: route.activationToken });
  let lastError: unknown;
  try {
    for (;;) {
      const remainingMs = deadlineAtMs - Date.now();
      if (remainingMs <= 0) {
        throw new Error(`route ${route.routeId}: authenticated Health deadline elapsed: ${String(lastError)}`);
      }
      try {
        const report = validatedRouteHealth(
          route,
          await env.health({ timeoutMs: Math.min(ROUTE_HEALTH_RPC_TIMEOUT_MS, remainingMs) }),
        );
        recordFleetTestEvent("HEALTH_AUTHENTICATED", {
          routeId: route.routeId,
          containerName: route.containerName,
          observation: report,
        });
        return report;
      } catch (error) {
        lastError = error;
        if ((error as { readonly code?: unknown })?.code === 16) throw error;
      }
      await new Promise<void>((resolve) => setTimeout(resolve, Math.min(50, Math.max(1, remainingMs))));
    }
  } finally {
    await env.cleanup();
  }
}

async function startOne(
  fleet: Fleet,
  a: AgentSpec,
  batch: PreparedRouteBatch,
  route: SessionRoute,
  installedWorkspace: InstalledWorkspace,
  authority: RigControlPlaneAuthority,
): Promise<PreparedRouteHealthyReceipt> {
  const workspaceRoot = route.workspaceMountSource;
  if (
    installedWorkspace[installedWorkspaceBrand] !== "InstalledWorkspace" ||
    installedWorkspace.routeId !== route.routeId ||
    installedWorkspace.generation !== route.generation ||
    installedWorkspace.sandboxInstanceId !== route.sandboxInstanceId ||
    installedWorkspace.path !== workspaceRoot ||
    installedWorkspace.baseImageDigest !== route.baseImageDigest
  ) {
    throw new Error(`slot ${a.id}: start requires the exact restored Workspace for this prepared route`);
  }
  const workspaceStat = await fs.lstat(workspaceRoot);
  if (!workspaceStat.isDirectory() || workspaceStat.isSymbolicLink()) {
    throw new Error(`slot ${a.id}: installed Workspace is not a real directory`);
  }

  const hostUid = typeof process.getuid === "function" ? process.getuid() : 65_534;
  const hostGid = typeof process.getgid === "function" ? process.getgid() : 65_534;
  const tenantUid = hostUid > 0 ? hostUid : 65_534;
  const tenantGid = hostUid > 0 && hostGid > 0 ? hostGid : 65_534;

  const { bootstrapBaseRoot } = ensureFleetRouteBaseRoots(fleet);
  if (
    route.bootstrapRef !== nodePath.join(bootstrapBaseRoot, generationOwnedRouteSuffix(route)) ||
    nodePath.dirname(route.workspaceMountSource) !== ensureFleetRouteBaseRoots(fleet).workspaceBaseRoot
  ) {
    throw new Error(`slot ${a.id}: authority-derived route paths do not match controller base roots`);
  }
  await fs.mkdir(route.bootstrapRef, { mode: 0o700 });
  const tokFile = nodePath.join(route.bootstrapRef, "agentenv-token");
  await fs.writeFile(tokFile, `${route.token}\n`, { flag: "wx", mode: 0o600 });
  await fs.chmod(tokFile, 0o600);
  const tokenHandle = await fs.open(tokFile, fsConstants.O_RDONLY | fsConstants.O_NOFOLLOW);
  try {
    await tokenHandle.sync();
  } finally {
    await tokenHandle.close();
  }
  await syncDirectory(route.bootstrapRef);

  const labels = Object.entries(route.labelSet)
    .sort(([left], [right]) => left.localeCompare(right))
    .flatMap(([key, value]) => ["--label", `${key}=${value}`]);
  const created = docker([
    "create", "--name", route.containerName,
    ...labels,
    "--cap-add", "SYS_ADMIN", "--cap-add", "NET_ADMIN", "--security-opt", "seccomp=unconfined",
    "-p", `${route.hostIp}:${route.hostPort}:${route.guestPort}/tcp`,
    "--mount", `type=bind,source=${route.bootstrapRef},target=/rig-token`,
    "--mount", `type=bind,source=${route.skillsMountSource},target=/skills-src,readonly`,
    "--mount", `type=bind,source=${route.workspaceMountSource},target=/sessions/one`,
    `sha256:${route.baseImageDigest}`,
    "-isolate",
    "-session-dir", "/sessions/one",
    "-tenant-uid", String(tenantUid),
    "-tenant-gid", String(tenantGid),
    "-skills-dir", "/skills-src",
    "-root", "/", "-addr", "/",
    "-listen", "tcp://0.0.0.0:9090",
    "-session-env-file", "/run/session-env",
    "-auth-token-file", "/rig-token/agentenv-token",
  ], { check: true });
  if (!/^[a-f0-9]{64}$/.test(created.stdout)) {
    throw new Error(`slot ${a.id}: docker create did not return one immutable container id`);
  }
  const allocation = inspectDockerWorkspaceBinding(route, created.stdout, false, false);
  if (allocation.containerId !== created.stdout) {
    throw new Error(`slot ${a.id}: stopped allocation inspect changed the docker create identity`);
  }
  await fleetTestBarrier("AFTER_DOCKER_CREATE_BEFORE_ALLOCATED", {
    routeId: route.routeId,
    containerId: allocation.containerId,
    containerName: route.containerName,
    generation: route.generation,
  });
  const allocationReceipt = authority.recordPreparedRouteAllocated(batch, route, {
    ...allocation,
    healthTtlMs: ROUTE_HEALTH_TTL_MS,
  });

  docker(["start", allocationReceipt.containerId], { check: true });
  await fleetTestBarrier("AFTER_DOCKER_START_BEFORE_HEALTH", {
    routeId: route.routeId,
    containerId: allocationReceipt.containerId,
    containerName: route.containerName,
    generation: route.generation,
  });
  const tokenWaitMs = Math.max(1, Math.min(15_000, allocationReceipt.healthDeadlineAtMs - Date.now()));
  await waitForTokenConsumed(tokFile, route.containerName, tokenWaitMs);
  const observation = await waitForAuthenticatedRouteHealth(route, allocationReceipt.healthDeadlineAtMs);
  await fleetTestBarrier("AFTER_AUTHENTICATED_HEALTH_BEFORE_INSPECT", {
    routeId: route.routeId,
    containerId: allocationReceipt.containerId,
    containerName: route.containerName,
    generation: route.generation,
    observation,
  });
  const healthyBinding = inspectDockerWorkspaceBinding(route, allocationReceipt.containerId, true, false);
  return authority.recordPreparedRouteHealthy(batch, route, {
    ...healthyBinding,
    authenticated: true,
    observation,
  });
}

function exactActiveDesiredRoutes(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  baseImageDigest: string,
): readonly SessionRoute[] {
  const scopeId = fleetOwnerOf(fleet);
  const scope = authority.getScope(scopeId);
  if (scope.state !== "ACTIVE" || scope.currentBatchId === null) {
    throw new Error(`scope ${scopeId}: expected ACTIVE authority`);
  }
  const routes = authority.loadActiveRoutes(scopeId)
    .map(bindRoute)
    .sort((left, right) => left.batchMemberOrdinal - right.batchMemberOrdinal);
  const { bootstrapBaseRoot, workspaceBaseRoot } = fleetRouteBaseRoots(fleet);
  const drift = (detail: string): never => {
    throw new Error(
      `fleet up refused ACTIVE drift (${detail}); explicit fleet rotate --operation-id <uuid> is required, ` +
        "and schema-v11 rotate authority is not implemented yet",
    );
  };
  if (routes.length !== fleet.agents.length) drift("route count differs from the desired fleet");
  for (const [ordinal, spec] of fleet.agents.entries()) {
    const route = routes[ordinal]!;
    const skillsMountSource = fsSync.realpathSync(spec.skillsDir);
    if (
      route.batchMemberOrdinal !== ordinal || route.scopeEpoch !== scope.epoch ||
      route.batchId !== scope.currentBatchId || route.scopeId !== scopeId ||
      route.rigSlotId !== spec.id || route.orgId !== RIG_ORG_ID ||
      route.agentId !== spec.agentId || route.sessionId !== spec.sessionId ||
      route.configRevision !== spec.configRevision || route.configVersion !== spec.configVersion ||
      route.configDigest !== spec.configDigest || route.resolvedBundleDigest !== spec.resolvedBundleDigest ||
      route.baseImageDigest !== baseImageDigest || route.skillsMountSource !== skillsMountSource ||
      nodePath.dirname(route.bootstrapRef) !== bootstrapBaseRoot ||
      nodePath.dirname(route.workspaceMountSource) !== workspaceBaseRoot ||
      route.hostIp !== "127.0.0.1" || route.hostPort !== spec.daemonPort || route.guestPort !== 9090 ||
      route.transport !== `tcp://127.0.0.1:${spec.daemonPort}`
    ) {
      drift(`slot ${spec.id} immutable authority differs`);
    }
  }
  return Object.freeze(routes);
}

async function ensureExactActiveFleet(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  baseImageDigest: string,
): Promise<readonly SessionRoute[]> {
  const routes = exactActiveDesiredRoutes(fleet, authority, baseImageDigest);

  // Ordering is deliberate: every exact route-authenticated Health proof happens
  // before the first Docker reinspection, so a partial inspect cannot be reported
  // as an ensure no-op when another route is already unhealthy.
  for (const route of routes) {
    await waitForAuthenticatedRouteHealth(route, Date.now() + ACTIVE_ENSURE_HEALTH_TIMEOUT_MS);
  }
  for (const route of routes) {
    const lifecycle = authority.getRouteLifecycle(route.routeId);
    const startup = authority.getPreparedRouteStartupAttestation(route.routeId);
    if (
      !lifecycle || !startup || lifecycle.routeState !== "ACTIVE" || lifecycle.startupState !== "ACTIVE" ||
      lifecycle.allocatedContainerId === null || startup.state !== "ACTIVE" ||
      startup.containerId !== lifecycle.allocatedContainerId
    ) {
      throw new Error(
        `fleet up refused unhealthy ACTIVE route ${route.routeId}; explicit fleet rotate is required`,
      );
    }
    inspectFleetLifecycleDockerWorkspaceBinding(startup, lifecycle.allocatedContainerId, false);
  }
  for (const route of routes) authority.assertCurrentRoute(route);
  return routes;
}

async function resumeExpiredOrClaimedPreparingForUp(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
): Promise<void> {
  const scopeId = fleetOwnerOf(fleet);
  const scope = authority.getScope(scopeId);
  if (scope.state !== "PREPARING" || scope.currentBatchId === null) return;
  const routes = preparedBatchLifecycle(authority, scopeId, scope.currentBatchId);
  const existing = existingPreparedCleanup(authority, scopeId, scope.currentBatchId);
  if (existing !== null) {
    await performPreparedStartupCleanup(fleet, authority, existing);
    return;
  }

  const retainedCause = routes[0]!.startupCleanupReason as PreparedRouteStartupCleanupCause | null;
  if (routes.some((route) => route.startupCleanupReason !== retainedCause)) {
    throw new Error(`batch ${scope.currentBatchId}: startup cleanup causes disagree`);
  }
  if (retainedCause === "OWNER_FAILURE") {
    throw new Error(`batch ${scope.currentBatchId}: owner-failure cleanup handle is missing`);
  }
  if (retainedCause === "TRUSTED_ABANDONMENT") {
    const cleanup = authority.abandonPreparedBatch(
      preparedCleanupRequest(retainedCause, scopeId, scope.epoch, scope.currentBatchId, routes),
    );
    await performPreparedStartupCleanup(fleet, authority, cleanup);
    return;
  }

  const request = preparedCleanupRequest(
    "DATABASE_TIME_EXPIRY",
    scopeId,
    scope.epoch,
    scope.currentBatchId,
    routes,
  );
  let cleanup: PreparedRouteStartupCleanupSnapshot;
  try {
    cleanup = authority.claimExpiredPreparedBatch(request);
  } catch (error) {
    if (error instanceof AuthorityError && error.code === "STARTUP_IN_PROGRESS") {
      throw new AuthorityError(
        "STARTUP_IN_PROGRESS",
        `scope ${scopeId} batch ${scope.currentBatchId} is live PREPARING authority`,
        error.detail,
      );
    }
    if (error instanceof AuthorityError && error.code === "SESSION_BUSY") {
      recoverCrashLeftPreparedRestores(authority, routes, "DATABASE_TIME_EXPIRY", null);
      cleanup = authority.claimExpiredPreparedBatch(request);
    } else {
      throw error;
    }
  }
  await performPreparedStartupCleanup(fleet, authority, cleanup);
}

async function failOwnedPreparedStartup(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  batch: PreparedRouteBatch,
): Promise<void> {
  const routes = preparedBatchLifecycle(authority, batch.scopeId, batch.batchId);
  const retainedCause = routes[0]!.startupCleanupReason as PreparedRouteStartupCleanupCause | null;
  const cause = retainedCause === "DATABASE_TIME_EXPIRY" ? retainedCause : "OWNER_FAILURE";
  const request = preparedCleanupRequest(cause, batch.scopeId, batch.scopeEpoch, batch.batchId, routes);
  const claim = () => cause === "DATABASE_TIME_EXPIRY"
    ? authority.claimExpiredPreparedBatch(request)
    : authority.failPreparedBatch(batch, request);
  let cleanup: PreparedRouteStartupCleanupSnapshot;
  try {
    cleanup = claim();
  } catch (error) {
    if (!(error instanceof AuthorityError) || error.code !== "SESSION_BUSY") throw error;
    recoverCrashLeftPreparedRestores(authority, routes, cause, cause === "OWNER_FAILURE" ? batch : null);
    cleanup = claim();
  }
  await performPreparedStartupCleanup(fleet, authority, cleanup);
  await reapTerminalStartupOrphans(fleet, authority);
}

async function startIdleFleet(
  fleet: Fleet,
  authority: RigControlPlaneAuthority,
  baseImageDigest: string,
): Promise<readonly SessionRoute[]> {
  const scopeId = fleetOwnerOf(fleet);
  for (const route of authority.listScopeRouteLifecycle(scopeId)) {
    if (route.routeState === "RETIRED" && route.retirementId === null) {
      await discardAlreadyRetiredRouteCompute(fleet, authority, route);
    }
  }
  await reapTerminalStartupOrphans(fleet, authority);
  const leftovers = ownedContainerIds(fleet);
  if (leftovers.length > 0) {
    throw new Error(`fleet has ${leftovers.length} container(s) without exact lifecycle authority`);
  }
  const workspaceStore = await LocalWorkspaceBundleStore.open(
    fleetWorkspaceObjectStoreRoot(fleet),
    PREVIEW_WORKSPACE_LIMITS.maxBundleBytes,
  );
  const scope = authority.getScope(scopeId);
  if (scope.state !== "IDLE" || scope.currentBatchId !== null) {
    throw new Error(`scope ${scopeId}: fresh startup requires exact IDLE authority`);
  }
  const batch = authority.prepareRouteBatch({
    scopeId,
    expectedScopeEpoch: scope.epoch,
    preparationTtlMs: routePreparationTtlMs(),
    routeTtlMs: ROUTE_TTL_MS,
    routes: fleet.agents.map((agent) => routeSpecFor(fleet, agent, baseImageDigest)),
  });
  const routes = batch.routes.map(bindRoute);
  const healthy: PreparedRouteHealthyReceipt[] = [];
  try {
    for (const [ordinal, spec] of fleet.agents.entries()) {
      const route = routes[ordinal]!;
      const installed = await restoreWorkspaceForPreparedRoute(
        fleet,
        spec,
        batch,
        route,
        authority,
        workspaceStore,
        route.baseImageDigest,
      );
      healthy.push(await startOne(fleet, spec, batch, route, installed, authority));
    }
    await fleetTestBarrier("AFTER_HEALTHY_BEFORE_ACTIVATION", {
      scopeId: batch.scopeId,
      batchId: batch.batchId,
      routes: healthy.map((receipt) => ({
        routeId: receipt.routeId,
        containerId: receipt.containerId,
        generation: receipt.generation,
      })),
    });
    return Object.freeze(authority.activatePreparedRouteBatch(batch, healthy).map(bindRoute));
  } catch (startupError) {
    if (authority.getScope(scopeId).state === "ACTIVE") throw startupError;
    try {
      await failOwnedPreparedStartup(fleet, authority, batch);
    } catch (cleanupError) {
      throw new AggregateError(
        [startupError, cleanupError],
        "fleet startup failed and authority-first prepared cleanup did not complete",
      );
    }
    throw startupError;
  }
}

async function up(fleet: Fleet): Promise<void> {
  const authority = openFleetAuthority(fleet);
  let routes: readonly SessionRoute[];
  let ensured = false;
  try {
    let scope = authority.getScope(fleetOwnerOf(fleet));
    if (scope.state === "PREPARING") {
      await resumeExpiredOrClaimedPreparingForUp(fleet, authority);
      scope = authority.getScope(fleetOwnerOf(fleet));
    }
    const built = docker(["image", "inspect", IMAGE]);
    if (built.code !== 0) throw new Error(`${IMAGE} is not built. Run \`make daemon-image\` first.`);
    const baseImageDigest = currentDaemonImageDigest();
    if (scope.state === "ACTIVE") {
      routes = await ensureExactActiveFleet(fleet, authority, baseImageDigest);
      ensured = true;
    } else {
      if (scope.state !== "IDLE") {
        throw new AuthorityError(
          "SESSION_BUSY",
          `fleet up cannot replace scope state ${scope.state}; use explicit fleet rotate or finish fleet down`,
        );
      }
      routes = await startIdleFleet(fleet, authority, baseImageDigest);
    }
  } finally {
    authority.close();
  }
  const bySlot = new Map(routes.map((route) => [route.rigSlotId, route]));
  for (const spec of fleet.agents) {
    const route = bySlot.get(spec.id);
    if (!route) throw new Error(`active batch omitted slot ${spec.id}`);
    console.log(
      `  ${route.containerName.padEnd(42)} ${route.transport.padEnd(24)} Session ${spec.sessionId} ` +
        `generation ${route.generation}  console :${spec.webPort}`,
    );
  }
  console.log(
    ensured
      ? `\n  ${fleet.agents.length} healthy sandbox(es) already matched exact ACTIVE authority; no rotation occurred.\n`
      : `\n  ${fleet.agents.length} sandbox(es) activated through durable ALLOCATED and HEALTHY receipts.\n`,
  );
}

async function down(fleet: Fleet): Promise<void> {
  const authority = openFleetAuthority(fleet);
  const before = authority.listScopeRouteLifecycle(fleetOwnerOf(fleet))
    .filter((route) =>
      route.allocatedContainerId !== null &&
      (route.routeState === "ACTIVE" || route.routeState === "DRAINING"))
    .length;
  try {
    if (authority.getScope(fleetOwnerOf(fleet)).state === "PREPARING") {
      await abandonPreparingBatchForDown(fleet, authority);
    }
    await reapTerminalStartupOrphans(fleet, authority);
    const workspaceStore = await LocalWorkspaceBundleStore.open(
      fleetWorkspaceObjectStoreRoot(fleet),
      PREVIEW_WORKSPACE_LIMITS.maxBundleBytes,
    );
    await drainFleetComputeBeforeReplacement(fleet, authority, workspaceStore);
    await reapTerminalStartupOrphans(fleet, authority);
  } finally {
    authority.close();
  }
  const leftovers = ownedContainerIds(fleet);
  if (leftovers.length > 0) {
    throw new Error(`fleet down stopped with ${leftovers.length} container(s) lacking a safe lifecycle receipt`);
  }
  console.log(
    `  completed fleet shutdown: retired ${before} current ACTIVE/DRAINING route(s); ` +
      "no unaccounted fleet-owned containers remain",
  );
}

function status(fleet: Fleet): void {
  const authority = openFleetAuthority(fleet);
  try {
    const scope = authority.getScope(fleetOwnerOf(fleet));
    const current = authority.listScopeRouteLifecycle(scope.scopeId)
      .filter((route) => route.batchId === scope.currentBatchId)
      .sort((left, right) => left.batchMemberOrdinal - right.batchMemberOrdinal);
    const bySlot = new Map(current.map((route) => [route.rigSlotId, route]));
    for (const spec of fleet.agents) {
      const route = bySlot.get(spec.id);
      if (!route) {
        console.log(`  ${spec.id.padEnd(16)} absent (scope ${scope.state})`);
        continue;
      }
      const startup = startupAttestationForLifecycle(authority, route);
      const inspected = route.allocatedContainerId === null
        ? null
        : docker(["container", "inspect", "-f", "{{.State.Status}}", route.allocatedContainerId]);
      const physical = inspected === null ? "unallocated" : inspected.code === 0 ? inspected.stdout : "absent";
      console.log(
        `  ${spec.id.padEnd(16)} generation ${String(route.generation).padEnd(6)} ` +
          `${route.routeState}/${route.startupState}  container-id ` +
          `${route.allocatedContainerId ?? "unallocated"}  expected-name ${startup.containerName}  ${physical}`,
      );
    }
    const owned = ownedContainerIds(fleet).length;
    if (owned > current.filter((route) => route.allocatedContainerId !== null).length) {
      console.log(`  ${owned} fleet-owned container(s) include terminal or crash-left generation identities`);
    }
  } finally {
    authority.close();
  }
}

async function cli(): Promise<void> {
  const cmd = process.argv[2] ?? "status";
  if (cmd === "rotate") {
    const args = process.argv.slice(3);
    if (
      args.length !== 2 || args[0] !== "--operation-id" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(args[1] ?? "")
    ) {
      throw new Error(
        "fleet rotate requires exactly --operation-id <canonical-lowercase-UUID>; no implicit or compatibility form exists",
      );
    }
    throw new Error(
      "fleet rotate --operation-id authority is not implemented; fleet up is ensure and cannot replace ACTIVE routes",
    );
  }
  const statePolicy = resolveFleetStateStoragePolicy();
  if (statePolicy.mode === "ephemeral-preview") {
    console.error(
      `fleet: ${ALLOW_EPHEMERAL_FLEET_STATE_ENV}=1; state is disposable and this run is not durability evidence`,
    );
  }
  if (cmd === "provision") {
    const fleet = await provisionFleetProducts();
    console.log(`  provisioned ${new Set(fleet.agents.map((agent) => agent.agentId)).size} Agent(s) and ` +
      `${fleet.agents.length} Session(s) for ${fleet.specPath}`);
    console.log(
      statePolicy.mode === "configured"
        ? "  product facts are durable; fleet up will only consume these bindings\n"
        : "  product facts are disposable preview state; fleet up will only consume these bindings\n",
    );
    return;
  }
  const fleet = await loadFleet();
  if (cmd === "up") {
    await withFleetMutationLock(fleet, async () => up(await loadFleet(fleet.specPath)));
  } else if (cmd === "down") {
    await withFleetMutationLock(fleet, async () => down(await loadFleet(fleet.specPath)));
  } else if (cmd === "status") status(fleet);
  else {
    console.error(`unknown command ${JSON.stringify(cmd)}; expected provision | up | down | rotate | status`);
    process.exitCode = 1;
  }
}

// Only when run directly, so `web.ts` and `fleet-isolation.ts` can import the loader.
if (process.argv[1] && nodePath.resolve(process.argv[1]) === nodePath.resolve(fileURLToPath(import.meta.url))) {
  cli().catch((e) => {
    const detail = (error: unknown): string => {
      if (error instanceof AggregateError) {
        return `${error.message}\n${error.errors.map((cause, index) => `  [${index + 1}] ${detail(cause)}`).join("\n")}`;
      }
      if (error instanceof AuthorityError && error.detail !== null) {
        return `${error.code}: ${error.message}; authority-detail=${JSON.stringify(error.detail)}`;
      }
      return error instanceof Error ? error.message : String(error);
    };
    console.error(`fleet: ${detail(e)}`);
    process.exitCode = 1;
  });
}
