/**
 * The lifecycle-managed Web server for N sandboxed agents: N slots, N sandboxes,
 * ONE runtime process. The executable entry point lives in web.ts.
 *
 *   export CRS_API_KEY=...
 *   make fleet-up && make web        # then open http://127.0.0.1:8787
 *
 * # What it is for
 *
 * `make agent` already runs the whole stack, but a terminal REPL shows only the
 * conversation. The four things worth SEEING are structural, and none of them are
 * visible in a transcript:
 *
 *   1. the tool set is immutable declarative control-plane data, resolved at the exact
 *      Agent configuration version and freshly bound to each Session's ExecutionEnv;
 *   2. skills come from the same resolved bundle, and their scripts run INSIDE the
 *      sandbox from a verified read-only projection, so `/skills` is real to the model
 *      and unwritable to it;
 *   3. the workspace panel is rendered from `listDir` over the wire, so what you see
 *      is what the guest kernel has, not what this process believes;
 *   4. several agents run at once, each in its own sandbox, off one runtime process --
 *      which is non-negotiable #5, the justification for runtime-outside, made visible.
 *
 * # One slot per PORT, and why that is the security design
 *
 * Each Session slot's console is served on its OWN port, so each pane is its own browser
 * ORIGIN. `WEB_PORT` serves only a shell page of iframes.
 *
 * That is not cosmetic. `falsified.md` records an EXECUTED stored-XSS against this exact
 * page: a sandbox-chosen filename that closes a `data-path` attribute and fires
 * `onanimationstart` on render, with no click. At N=1 that is one sandbox owning one
 * page. Merged into one document, it would be one sandbox owning N-1 peers' transcripts
 * AND their prompt boxes -- and, because each pane is same-origin with its own daemon,
 * driving N-1 sandboxes it was never given. The same-origin policy is a control of the
 * shape non-negotiable #2 accepts ("those bytes are not in this origin"); an escaper is
 * not. So the escaper and the CSP nonce are depth BEHIND the origin split, not the
 * boundary itself.
 *
 * The corollary is a rule for whoever edits `ui.html` next: `block(cls, who)` builds its
 * header with `innerHTML` and an unescaped `${who}`. It is safe only because all three
 * call sites pass literals. The agent label goes through `textContent` and never through
 * `block()`.
 *
 * # Zero dependencies on purpose
 *
 * `node:http` plus Server-Sent Events. Adding a web framework here would put it in
 * the runtime's import graph, which is the graph the CI lint has to keep free of
 * anything that reaches `packages/coding-agent` (decision #7). Two pages, inlined.
 *
 * # The three rules the event listener obeys, each from a measured failure mode
 *
 *  1. **Never throw.** `emitOwn`/`emitAny` convert a listener throw into
 *     `AgentHarnessError("hook")` and kill the turn -- and `res.write()` on a socket
 *     the browser just closed throws. So the body is wrapped and dead clients are
 *     dropped.
 *  2. **Never await the socket.** The agent loop awaits the emit for every text
 *     delta; awaiting a half-open TCP connection would stall the agent with no
 *     timeout anywhere in the path. Writes are fire-and-forget.
 *  3. **Serialize synchronously.** `message_update` carries a shallow copy whose
 *     `.content` array keeps being mutated. Anything buffered and stringified later
 *     renders the FINAL text, so every frame would look identical.
 */
import * as http from "node:http";
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { fileURLToPath } from "node:url";
import { createModels, createProvider, envApiKeyAuth } from "@earendil-works/pi-ai";
import { openAIResponsesApi } from "@earendil-works/pi-ai/api/openai-responses.lazy";
import type { Model } from "@earendil-works/pi-ai";
import {
  AgentHarness,
  Session,
  type ExecutionEnv,
  type SessionMetadata,
  type Skill,
  formatSkillsForSystemPrompt,
} from "@earendil-works/pi-agent-core";
import {
  AuthorityError,
  type MutationLease,
  type MutationKind,
  type PreparedRouteHealthObservation,
  type RouteCredential,
  type RigControlPlaneAuthority,
} from "./control-plane-authority.ts";
import { AuthoritySessionBackend } from "./authority-session-backend.ts";
import { FencedSessionStorage } from "./fenced-session-storage.ts";
import type { VsockExecutionEnv } from "./vsock-env.ts";
import { executionEnvForSessionRoute } from "./session-route-env.ts";
import { bindResolvedManifestTools, type LoadedTool } from "./manifest-tools.ts";
import { resolvedRuntimeSkills } from "./resolved-agent-assets.ts";
import { createSkeletonTools } from "./tools.ts";
import { installPathPolicy } from "./path-policy.ts";
import { createControlToken, controlRouteAuthorized } from "./control-auth.ts";
import { WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL } from "./workspace-preview-policy.ts";
import {
  type DeploymentModelProfile,
} from "./deployment-model-profile.ts";
import {
  loadSessionRoutes,
  fleetOwnerOf,
  openFleetAuthority,
  RIG_ORG_ID,
  ROUTE_TTL_MS,
  transportOf,
  type AgentSpec,
  type Fleet,
  type SessionRoute,
} from "./fleet.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));
/** The default SHELL port. Each Session pane gets its own from the fleet spec. */
export const DEFAULT_WEB_PORT = 8787;
const WORK = "/workspace";

/**
 * `SKILLS_GUEST_ROOT` must match the daemon's `-skills-dir` MOUNT POINT, not its source:
 * it is the path the model will be told to read. The SOURCE is per agent and comes from
 * the fleet spec, which is also what `fleet.ts up` bind-mounts -- one field, so the
 * runtime's skill list and the guest's mount cannot drift apart.
 */
const SKILLS_GUEST_ROOT = process.env.SKILLS_GUEST_ROOT ?? "/skills";

const modelFor = (profile: DeploymentModelProfile): Model<"openai-responses"> => ({
  id: profile.modelId,
  name: `${profile.modelId} (via relay)`,
  api: "openai-responses",
  provider: "crs",
  baseUrl: profile.baseUrl,
  reasoning: profile.reasoning,
  input: [...profile.input],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  contextWindow: profile.contextWindow,
  maxTokens: profile.maxTokens,
});

const BASE_PROMPT = `You are an agent working inside a sandboxed Linux session.

Your workspace is ${WORK}. It is the only writable directory that persists; /tmp is
scratch and is discarded with the session. ${SKILLS_GUEST_ROOT} is mounted read-only
and holds your skills -- you can read and run what is there, and you cannot change it.

The sandbox is a per-session mount namespace and you run as an unprivileged user.
Paths that exist on an ordinary Linux box are deliberately absent here. When a command
fails that way, say so plainly and say what you think stopped it. Do not work around it
silently and do not claim success you did not get.`;

/** Stable identity only. Actor, trace, purpose and generation belong to each mutation. */
interface FleetSessionMetadata extends SessionMetadata {
  orgId: string;
  agentId: string;
  sessionId: string;
}

// ---------------------------------------------------------------------------
// Slots
// ---------------------------------------------------------------------------

interface Loaded {
  tools: LoadedTool[];
  skills: Skill[];
  diagnostics: Array<{ kind: "tool" | "skill"; path: string; message: string }>;
}

/** Production uses VsockExecutionEnv; the wider shape exists only for non-RPC Web gates. */
export interface ManagedFleetExecutionEnv extends ExecutionEnv {
  health(): ReturnType<VsockExecutionEnv["health"]>;
  cleanup(): Promise<void>;
}

/** Route-bound durability barrier for one sandbox-bearing Session slot. */
export interface FleetTurnWorkspaceCommit {
  readonly authority: "COMMITTED";
  readonly manifestId: string | null;
  readonly committedAtMs: number;
  readonly sandbox:
    | { readonly disposition: "REUSABLE" }
    | { readonly disposition: "POISON"; readonly reason: "WORKSPACE_RELEASE_FAILED"; readonly detail: string };
}

export interface FleetTurnWorkspacePublisher {
  /** Report authority commit synchronously; resolve only after sandbox release settles. */
  captureAndFinishTurn(
    lease: MutationLease,
    onCommitted: (commit: Pick<FleetTurnWorkspaceCommit, "manifestId" | "committedAtMs">) => void,
  ): Promise<FleetTurnWorkspaceCommit>;
}

interface Slot {
  readonly spec: AgentSpec;
  readonly route: SessionRoute;
  readonly controlToken: string;
  readonly env: ManagedFleetExecutionEnv;
  readonly workspacePublisher: FleetTurnWorkspacePublisher;
  readonly session: Session<FleetSessionMetadata>;
  readonly storage: FencedSessionStorage<FleetSessionMetadata, MutationLease>;
  readonly harness: AgentHarness;
  /**
   * Per slot, and NOT an optimisation to undo. A tool object IS a binding to one
   * sandbox: every factory in `tools.ts` closes over `env` and its `execute` calls
   * `env.exec`/`env.readTextLines`/`env.writeFile`. Sharing one array across N harnesses
   * routes every agent's `bash` into slot 1's sandbox -- and it compiles, and `/state`
   * renders tools by name with no env identity, so it looks entirely correct.
   *
   * It is also nearly free: `readSchema`, `writeSchema` and `bashSchema` are module-level
   * consts in `tools.ts`, so N calls yield 3N tool objects referencing 3 schema objects,
   * and pi's identity-keyed validator WeakMap hits every time.
   */
  readonly builtinTools: ReturnType<typeof createSkeletonTools>;
  readonly builtinNames: string[];
  readonly model: Model<string>;
  readonly modelProfile: DeploymentModelProfile;
  readonly reloadEnabled: boolean;
  readonly timing: FleetServerTiming;
  readonly historyBytes: number;
  readonly unsafeTestBarriers?: UnsafeFleetServerTestBarriers;
  readonly log: (line: string) => void;
  readonly clients: Set<http.ServerResponse>;
  readonly history: string[];
  /** Boot snapshot of the guest's kernel/isolation. Liveness is measured per request. */
  readonly bootHealth: Awaited<ReturnType<VsockExecutionEnv["health"]>>;
  loaded: Loaded;
  historySize: number;
  historyTruncated: boolean;
  /**
   * Admission control for prompts. A server-side flag, NOT `harness.phase`:
   * `phase` returns to "idle" at `agent_end`, before the subscribers are awaited and
   * before `prompt()` resolves. A POST landing in that window would start a second
   * turn whose run promise the first run's disposer then clears.
   */
  busy: boolean;
  activeMutation?: ActiveMutation;
  poisoned: boolean;
  poisonReason?: string;
  backgroundCleanupStarted: boolean;
  /** Set synchronously by close(); the durable terminal state is still authority-owned. */
  shutdownReason?: "RUNTIME_SHUTDOWN";
}

interface ActiveMutation {
  readonly turnId: string;
  readonly kind: MutationKind;
  lease: MutationLease;
  terminal: "OPEN" | "COMMITTED" | "ABORTED";
  renewTimer?: NodeJS.Timeout;
  /** Set only after the authority has durably linearized an operator cancellation. */
  abortReason?: string;
  /** The accepted Turn run; cancellation may not make it settle. */
  completion?: Promise<void>;
  abortReported?: boolean;
  /** Consecutive DB lock failures only; reset by every successful renewal. */
  unavailableRenewals?: number;
}

/**
 * Replay buffer, so opening or reloading a pane shows its conversation so far instead of
 * a blank stream.
 *
 * Bounded, and bounded by BYTES rather than by event count: text deltas are tiny and
 * tool outputs are not, so a count-based cap would be a per-session allocation with no
 * ceiling -- which is the thing non-negotiable #5 says to keep small. The oldest frames
 * are dropped, so a long session shows a truncated history rather than growing without
 * limit.
 *
 * This is a UI convenience and NOT the transcript. The transcript is the harness's
 * `Session`, it lives outside the guest, and it is the thing decision #6 is about.
 */
const HISTORY_BYTES = 2 << 20;

export interface FleetServerTiming {
  readonly mutationLeaseTtlMs: number;
  readonly mutationRenewEveryMs: number;
  readonly routeRenewEveryMs: number;
  /** Caller-side bound for continuing route-token-authenticated Web admission Health. */
  readonly routeAdmissionHealthTimeoutMs: number;
  readonly shutdownTimeoutMs: number;
}

const DEFAULT_TIMING: FleetServerTiming = Object.freeze({
  mutationLeaseTtlMs: 60_000,
  mutationRenewEveryMs: 15_000,
  routeRenewEveryMs: 5 * 60_000,
  routeAdmissionHealthTimeoutMs: 5_000,
  shutdownTimeoutMs: 5_000,
});

export interface UnsafeFleetServerTestBarriers {
  /** Observes the first request-body chunk after the server has consumed it. */
  readonly afterRequestBodyChunk?: (context: {
    readonly slotId: string;
    readonly pathname: string;
    readonly bytes: number;
  }) => void;
  /** After a real tool implementation returns, before its result enters Harness state. */
  readonly afterToolExecution?: (context: {
    readonly slotId: string;
    readonly turnId: string;
    readonly toolName: string;
  }) => Promise<void>;
  /** Immediately before the final authority transaction; never a production policy hook. */
  readonly beforeFinishMutation?: (context: {
    readonly slotId: string;
    readonly turnId: string;
    readonly kind: MutationKind;
  }) => Promise<void>;
  /** Observes real renewal outcomes without changing authority or Runtime timing. */
  readonly afterMutationRenewalAttempt?: (context: {
    readonly slotId: string;
    readonly turnId: string;
    readonly result: "RENEWED" | "UNAVAILABLE";
    readonly consecutiveUnavailable: number;
  }) => void;
}

/**
 * Per-frame cap, and the reason it is not optional at N.
 *
 * Eviction is `while (historySize > HISTORY_BYTES && history.length > 1)`, so the LAST
 * frame is never evicted, and the gRPC receive ceiling is 128 MiB (`vsock-env.ts`). One
 * `bash("cat bigfile")` therefore parks up to 128 MiB in the buffer -- per slot. Capping
 * the DATA rather than the frame keeps the JSON parseable.
 *
 * `broadcast` also pushes to `history` before it looks at `clients`, so this accrues
 * with nobody watching -- a curl-driven headless agent fills it just as fast.
 */
const FRAME_TEXT_MAX = 64 << 10;

/** Rule 1 and 2: never throw out of here, never await a socket. */
function broadcast(slot: Slot, type: string, data: unknown): void {
  let frame: string;
  try {
    // Rule 3: stringify NOW, while the partial message still says what it said.
    frame = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  } catch {
    return;
  }
  slot.history.push(frame);
  slot.historySize += Buffer.byteLength(frame);
  let evicted = false;
  while (slot.historySize > slot.historyBytes && slot.history.length > 1) {
    slot.historySize -= Buffer.byteLength(slot.history.shift()!);
    evicted = true;
  }
  if (evicted) slot.historyTruncated = true;
  for (const res of slot.clients) {
    try {
      if (res.destroyed || res.writableEnded) {
        slot.clients.delete(res);
        continue;
      }
      res.write(frame);
    } catch {
      slot.clients.delete(res);
    }
  }
}

function broadcastTurn(slot: Slot, type: string, data: Record<string, unknown> = {}): void {
  const active = slot.activeMutation;
  // turn_aborted is terminal in the live stream. Harness unwind may still emit its
  // ordinary message_end/agent_end hooks; suppress them rather than appending frames
  // after the terminal event or resurrecting a poisoned/shutting-down Slot.
  if (slot.poisoned || slot.shutdownReason || active?.abortReported) return;
  broadcast(slot, type, {
    ...data,
    turnId: active?.turnId,
    generation: active?.lease.generation ?? slot.route.generation,
    status: "PROVISIONAL",
  });
}

function slotAuthorityState(slot: Slot): Record<string, unknown> {
  return {
    state: slot.poisoned ? "POISONED" : slot.busy ? "RUNNING" : "HEALTHY",
    poisoned: slot.poisoned,
    reason: slot.poisonReason,
    busy: slot.busy,
    turnId: slot.activeMutation?.turnId,
    generation: slot.route.generation,
  };
}

function sameRouteBinding(slot: Slot, current: RouteCredential | undefined): boolean {
  return Boolean(
    current &&
      current.rigSlotId === slot.spec.id &&
      current.orgId === slot.route.orgId &&
      current.agentId === slot.route.agentId &&
      current.sessionId === slot.route.sessionId &&
      current.routeId === slot.route.routeId &&
      current.generation === slot.route.generation &&
      current.configRevision === slot.route.configRevision &&
      current.sandboxInstanceId === slot.route.sandboxInstanceId &&
      current.transport === slot.route.transport,
  );
}

function findAuthorityError(error: unknown, seen = new Set<unknown>()): AuthorityError | undefined {
  if (error instanceof AuthorityError) return error;
  if ((typeof error !== "object" && typeof error !== "function") || error === null || seen.has(error)) return undefined;
  seen.add(error);
  if (error instanceof AggregateError) {
    for (const nested of error.errors) {
      const found = findAuthorityError(nested, seen);
      if (found) return found;
    }
  }
  if ("cause" in error) return findAuthorityError((error as { cause?: unknown }).cause, seen);
  return undefined;
}

function failureReason(error: unknown): string {
  const authority = findAuthorityError(error);
  if (authority) return `${authority.code}: ${authority.message}`;
  return error instanceof Error ? error.message : String(error);
}

function startObservedBackgroundCleanup(slot: Slot, context: string): void {
  if (slot.backgroundCleanupStarted) return;
  slot.backgroundCleanupStarted = true;
  const observed = (component: "Harness abort" | "ExecutionEnv cleanup", operation: () => Promise<unknown>) =>
    Promise.resolve()
      .then(operation)
      .catch((error: unknown) => {
        try {
          slot.log(`slot ${slot.spec.id}: background ${component} failed during ${context}: ${failureReason(error)}`);
        } catch {
          // A broken logging sink cannot restore authority or make cleanup blocking.
        }
      });
  void Promise.allSettled([
    observed("Harness abort", () => slot.harness.abort()),
    observed("ExecutionEnv cleanup", () => slot.env.cleanup()),
  ]);
}

function poisonSlot(
  authority: RigControlPlaneAuthority,
  slot: Slot,
  error: unknown,
  active = slot.activeMutation,
): void {
  if (active?.terminal === "COMMITTED") {
    poisonCommittedSlot(slot, failureReason(error));
    return;
  }
  if (slot.poisoned) {
    // A previous best-effort abort may have lost a transient SQLite lock. Retrying is
    // safe and idempotent; the authority preserves whichever terminal state won.
    if (active) {
      try {
        if (authority.abortMutation(active.lease, slot.poisonReason ?? failureReason(error))) {
          active.terminal = "ABORTED";
        }
      } catch {
        // The durable fence and lease TTL remain the final fallback.
      }
    }
    return;
  }
  slot.poisoned = true;
  slot.poisonReason = failureReason(error);
  slot.busy = false;
  if (active?.renewTimer) clearInterval(active.renewTimer);
  if (active) {
    try {
      if (authority.abortMutation(active.lease, slot.poisonReason)) active.terminal = "ABORTED";
    } catch {
      // Supersession/expiry already owns the terminal classification. Cleanup is best effort.
    }
    if (!active.abortReported) {
      broadcast(slot, "turn_aborted", {
        turnId: active.turnId,
        generation: active.lease.generation,
        reason: slot.poisonReason,
        poisoned: true,
      });
    }
    active.abortReported = true;
  }
  broadcast(slot, "slot_state", slotAuthorityState(slot));
  // Cleanup must run alongside Harness unwind: a provider/tool may ignore its abort
  // signal, while closing the old transport is precisely what can break that wait.
  startObservedBackgroundCleanup(slot, "slot poison");
}

/** Compute-only failure after the authority commit point: never attempt to abort it. */
function poisonCommittedSlot(slot: Slot, reason: string): void {
  if (!slot.poisoned) {
    slot.poisoned = true;
    slot.poisonReason = reason;
    slot.busy = false;
    slot.activeMutation = undefined;
    broadcast(slot, "slot_state", slotAuthorityState(slot));
  }
  startObservedBackgroundCleanup(slot, "committed-slot poison");
}

function startMutationRenewal(
  authority: RigControlPlaneAuthority,
  slot: Slot,
  active: ActiveMutation,
): void {
  active.renewTimer = setInterval(() => {
    if (slot.poisoned || slot.activeMutation !== active || active.abortReason) return;
    try {
      active.lease = authority.renewMutation(active.lease, slot.timing.mutationLeaseTtlMs);
      active.unavailableRenewals = 0;
      slot.unsafeTestBarriers?.afterMutationRenewalAttempt?.({
        slotId: slot.spec.id,
        turnId: active.turnId,
        result: "RENEWED",
        consecutiveUnavailable: 0,
      });
    } catch (error) {
      const authorityError = findAuthorityError(error);
      // One transient SQLite lock gets one conservative retry. We deliberately do not
      // compare the database-issued expiry with Runtime wall-clock time: only the
      // authority may classify expiry. finishMutation remains the final DB-time fence
      // if the Turn completes before the next tick.
      if (authorityError?.code === "UNAVAILABLE") {
        active.unavailableRenewals = (active.unavailableRenewals ?? 0) + 1;
        slot.unsafeTestBarriers?.afterMutationRenewalAttempt?.({
          slotId: slot.spec.id,
          turnId: active.turnId,
          result: "UNAVAILABLE",
          consecutiveUnavailable: active.unavailableRenewals,
        });
        if (active.unavailableRenewals === 1) return;
      }
      poisonSlot(authority, slot, error, active);
    }
  }, slot.timing.mutationRenewEveryMs);
  active.renewTimer.unref();
}

function settleExpectedAbort(slot: Slot, active: ActiveMutation): void {
  if (active.abortReported) return;
  active.abortReported = true;
  broadcast(slot, "turn_aborted", {
    turnId: active.turnId,
    generation: active.lease.generation,
    reason: active.abortReason ?? "ABORTED",
    poisoned: true,
  });
}

async function finishOwnedMutation(
  authority: RigControlPlaneAuthority,
  slot: Slot,
  active: ActiveMutation,
): Promise<void> {
  await slot.unsafeTestBarriers?.beforeFinishMutation?.({
    slotId: slot.spec.id,
    turnId: active.turnId,
    kind: active.kind,
  });
  if (slot.shutdownReason) throw new Error(slot.shutdownReason);
  if (slot.poisoned || slot.activeMutation !== active) {
    throw new Error(`Session slot lost ${active.kind} mutation ownership before commit`);
  }
  authority.finishMutation(active.lease);
  active.terminal = "COMMITTED";
}

function retireAbortedSlot(slot: Slot, active: ActiveMutation): void {
  if (slot.activeMutation !== active) return;
  settleExpectedAbort(slot, active);
  if (!slot.poisoned) {
    slot.poisoned = true;
    slot.poisonReason = "aborted Turn tainted the live Workspace; rebuild this route from the committed manifest";
    slot.busy = false;
    broadcast(slot, "slot_state", slotAuthorityState(slot));
  }
  // Do not await either operation here. AgentHarness.abort() waits for idle, and a
  // provider is allowed to ignore AbortSignal forever. Closing the ExecutionEnv in
  // parallel may unblock sandbox work; neither cleanup path owns HTTP liveness.
  startObservedBackgroundCleanup(slot, "operator abort");
}

async function runAcceptedTurn(
  authority: RigControlPlaneAuthority,
  slot: Slot,
  active: ActiveMutation,
  text: string,
): Promise<void> {
  startMutationRenewal(authority, slot, active);
  try {
    await slot.storage.runWithMutationContext(active.lease, () => slot.harness.prompt(text));
    // /abort linearizes in SQLite before asking the Harness to unwind. AgentHarness
    // may resolve normally with stopReason="aborted"; that is still an aborted Turn,
    // never permission to call finishMutation.
    if (active.abortReason) {
      settleExpectedAbort(slot, active);
      return;
    }
    await slot.unsafeTestBarriers?.beforeFinishMutation?.({
      slotId: slot.spec.id,
      turnId: active.turnId,
      kind: active.kind,
    });
    if (slot.shutdownReason) throw new Error(slot.shutdownReason);
    if (slot.poisoned || slot.activeMutation !== active) {
      throw new Error(`Session slot lost ${active.kind} mutation ownership before Workspace capture`);
    }
    let authorityCommitObserved = false;
    const commit = await slot.workspacePublisher.captureAndFinishTurn(active.lease, (publication) => {
      if (authorityCommitObserved) throw new Error("Workspace publisher reported authority commit more than once");
      authorityCommitObserved = true;
      active.terminal = "COMMITTED";
      if (active.renewTimer) {
        clearInterval(active.renewTimer);
        active.renewTimer = undefined;
      }
      if (!Number.isSafeInteger(publication.committedAtMs)) {
        throw new Error("Workspace publisher reported an invalid commit receipt");
      }
    });
    if (!authorityCommitObserved || active.terminal !== "COMMITTED") {
      throw new Error("Workspace publisher returned without reporting its authority commit");
    }
    if (slot.shutdownReason) return;
    // Authority already committed inside the callback, but sandbox release may have
    // remained in flight. A route watcher or release failure can poison the old Slot
    // during that interval; durable success remains true, but no later frame may
    // resurrect the Slot as committed/idle after POISONED was published.
    if (slot.poisoned || slot.activeMutation !== active) return;
    broadcast(slot, "turn_committed", {
      turnId: active.turnId,
      generation: active.lease.generation,
      manifestId: commit.manifestId,
      sandboxReusable: commit.sandbox.disposition === "REUSABLE",
    });
    if (commit.sandbox.disposition === "POISON") {
      const reason = `${commit.sandbox.reason}: ${commit.sandbox.detail}`;
      try {
        authority.retireCurrentRouteAfterCommittedComputeFailure(slot.route, {
          servicePrincipalId: WORKSPACE_LIFECYCLE_SERVICE_PRINCIPAL,
          traceId: `trace_compute_failure_${crypto.randomUUID()}`,
          reason,
        });
      } catch (error) {
        const authorityError = findAuthorityError(error);
        if (!authorityError || !["ROUTE_NOT_CURRENT", "ROUTE_EXPIRED"].includes(authorityError.code)) {
          poisonCommittedSlot(slot, `${reason}; durable route retirement failed: ${failureReason(error)}`);
          return;
        }
      }
      poisonCommittedSlot(slot, reason);
      return;
    }
    slot.activeMutation = undefined;
    slot.busy = false;
    broadcast(slot, "idle", { turnId: active.turnId, generation: active.lease.generation });
    broadcast(slot, "slot_state", slotAuthorityState(slot));
  } catch (error) {
    // Once the authority has accepted the operator abort, rejected failure-report
    // writes are expected fencing, not evidence that this route/Harness is stale.
    if (active.abortReason) {
      settleExpectedAbort(slot, active);
      return;
    }
    // close() owns the durable RUNTIME_SHUTDOWN classification. Never race it with a
    // local failure classification, and never let a completed model call commit after
    // shutdown has begun.
    if (slot.shutdownReason) return;
    if (slot.poisoned) return;
    broadcastTurn(slot, "failed", { error: failureReason(error) });
    poisonSlot(authority, slot, error, active);
  } finally {
    if (active.renewTimer) clearInterval(active.renewTimer);
  }
}

async function loadControlPlane(
  spec: AgentSpec,
  sandbox: ManagedFleetExecutionEnv,
  builtinNames: string[],
): Promise<Loaded> {
  // Records were parsed and digest-verified by the Runtime control-plane facade.
  // Binding creates fresh AgentTool objects for this Session Env; no executable Tool
  // object or mutable ExecutionEnv is shared between two Session slots.
  const tools = bindResolvedManifestTools(spec.toolManifests, sandbox, builtinNames);
  const skills = resolvedRuntimeSkills(spec.skillVersions);
  return { tools: [...tools], skills: [...skills], diagnostics: [] };
}

async function assertResolvedSkillsMount(spec: AgentSpec, env: ExecutionEnv): Promise<void> {
  const marker = await env.readTextFile(`${SKILLS_GUEST_ROOT}/.agent-platform-bundle.json`);
  if (!marker.ok || marker.value !== spec.expectedSkillsMarker) {
    throw new Error(
      `slot ${spec.id}: guest Skill layer does not match immutable bundle ${spec.resolvedBundleDigest}`,
    );
  }
}

interface Shared {
  readonly models: ReturnType<typeof createModels>;
  readonly model: Model<string>;
  readonly modelProfile: DeploymentModelProfile;
  readonly reloadEnabled: boolean;
  readonly authority: RigControlPlaneAuthority;
  readonly timing: FleetServerTiming;
  readonly historyBytes: number;
  readonly executionEnvFactory: (route: SessionRoute, cwd: string) => ManagedFleetExecutionEnv;
  readonly createWorkspacePublisher: CreateFleetServerOptions["createWorkspacePublisher"];
  readonly unsafeTestBarriers?: UnsafeFleetServerTestBarriers;
  readonly log: (line: string) => void;
}

async function boundedRouteAdmissionHealth(
  env: ManagedFleetExecutionEnv,
  timeoutMs: number,
): Promise<PreparedRouteHealthObservation> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(
      () => reject(new Error(`route-authenticated Health timed out after ${timeoutMs} ms`)),
      timeoutMs,
    );
  });
  try {
    // VsockExecutionEnv does not yet expose a per-call gRPC deadline. buildSlot pairs
    // this caller bound with fail-closed env.cleanup(), which closes the route channel
    // immediately after a timeout. The timeout is continuing Runtime evidence, never
    // the durable startup HEALTHY receipt.
    return await Promise.race([env.health(), timeout]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function buildSlot(spec: AgentSpec, route: SessionRoute, shared: Shared): Promise<Slot> {
  if (route.slotId !== spec.id || route.agentId !== spec.agentId || route.sessionId !== spec.sessionId) {
    throw new Error(
      `route slot ${route.slotId} ${route.agentId}/${route.sessionId} cannot bind ` +
        `slot ${spec.id} ${spec.agentId}/${spec.sessionId}`,
    );
  }
  const transport = transportOf(route);
  const env = shared.executionEnvFactory(route, WORK);
  const construct = async (): Promise<Slot> => {

  let bootHealth;
  // First current-route CAS precedes Health. The trusted Web composition callback
  // performs exact post-Health Docker reinspection and the second current-route CAS.
  try {
    shared.authority.assertCurrentRoute(route);
  } catch (error) {
    throw new Error(`slot ${spec.id}: route authority changed before Web Health: ${failureReason(error)}`);
  }
  try {
    bootHealth = await boundedRouteAdmissionHealth(env, shared.timing.routeAdmissionHealthTimeoutMs);
  } catch (e) {
    throw new Error(`agent ${spec.id}: cannot reach its daemon at ${transport}: ${String(e)}`);
  }
  if (
    !bootHealth.isolated ||
    !bootHealth.networkIsolated ||
    !bootHealth.tenantExecHardened ||
    !bootHealth.openat2ResolveSupported ||
    bootHealth.root !== "/"
  ) {
    throw new Error(
      `slot ${spec.id}: fleet mode requires root=/, openat2, mount/IP isolation and hardened tenant Exec; daemon reports ` +
        `root=${bootHealth.root}, openat2=${bootHealth.openat2ResolveSupported}, ` +
        `isolated=${bootHealth.isolated}, networkIsolated=${bootHealth.networkIsolated}, ` +
        `tenantExecHardened=${bootHealth.tenantExecHardened}`,
    );
  }

  // This required trusted callback is deliberately the first operation after Health.
  // Production Web uses it to re-inspect the exact route-owned Docker id/name/image,
  // platform labels, three binds, and sole loopback port before any other sandbox RPC.
  const workspacePublisher = await shared.createWorkspacePublisher({
    authority: shared.authority,
    spec,
    route,
    health: bootHealth,
  });

  const availableBuiltins = new Map(createSkeletonTools(env).map((tool) => [tool.name, tool]));
  const builtinTools = spec.builtinToolNames.map((name) => {
    const tool = availableBuiltins.get(name);
    if (!tool) throw new Error(`slot ${spec.id}: configured built-in Tool ${name} is unavailable in this Runtime`);
    return tool;
  });
  const builtinNames = builtinTools.map((t) => t.name);
  const loaded = await loadControlPlane(spec, env, builtinNames);
  await assertResolvedSkillsMount(spec, env);

  // The system prompt tells the model that `SKILLS_GUEST_ROOT` is mounted and readable.
  // The exact marker check above proves this guest received the completed immutable
  // bundle; this directory probe adds a legible diagnostic for the ExecutionEnv shape.
  //
  // PER SLOT, not once at boot: daemon 3 can lack the mount while 1 and 2 have it, and a
  // single probe would report agent 1's answer for all three. Even an Agent with no
  // Skills receives the bundle marker, so a missing projection is never silently treated
  // as an empty configuration.
  const probe = await env.fileInfo(SKILLS_GUEST_ROOT);
  if (!probe.ok) {
    throw new Error(
      `slot ${spec.id}: resolved Skill root ${SKILLS_GUEST_ROOT} disappeared after marker verification: ` +
        `${probe.error.code}: ${probe.error.message}`,
    );
  } else if (probe.value.kind !== "directory") {
    throw new Error(
      `slot ${spec.id}: resolved Skill root ${SKILLS_GUEST_ROOT} is a ${probe.value.kind}, not a directory`,
    );
  }

  const model = shared.model;
  const storage = new FencedSessionStorage<FleetSessionMetadata, MutationLease>({
    metadata: {
      id: spec.sessionId,
      createdAt: new Date().toISOString(),
      orgId: route.orgId,
      agentId: spec.agentId,
      sessionId: spec.sessionId,
    },
    backend: new AuthoritySessionBackend(shared.authority, route),
  });
  const session = new Session<FleetSessionMetadata>(storage);

  const harness = new AgentHarness({
    models: shared.models,
    env,
    session,
    model,
    thinkingLevel: shared.modelProfile.effort,
    tools: [...builtinTools, ...loaded.tools.map((t) => t.tool)],
    resources: { skills: loaded.skills },
    // The CALLBACK form, not a string. `createTurnState()` re-invokes it every turn,
    // so a trusted ADMIN reprojection of this same immutable bundle cannot leave the
    // <available_skills> block inconsistent with the lookup used by harness.skill().
    //
    // The harness never injects skills on its own -- `formatSkillsForSystemPrompt` is
    // exported and never called by it. Omitting this line means the model is told
    // nothing about the skills that are nonetheless mounted.
    systemPrompt: ({ resources }) =>
      [BASE_PROMPT, spec.prompt, formatSkillsForSystemPrompt(resources.skills ?? [])].filter(Boolean).join("\n\n"),
  });

  // These hooks reduce wasted work after authority loss. The storage CAS remains the
  // final boundary, because generation can change after a hook returns.
  harness.on("before_provider_request", async () => {
    await storage.assertCurrentMutation();
    return undefined;
  });
  harness.on("tool_call", async () => {
    await storage.assertCurrentMutation();
    return undefined;
  });
  // This hook runs after the sandbox tool implementation has returned but before pi
  // emits or persists its tool-result message. The pre-call hook reduces wasted work;
  // this post-call fence closes the equally important window in which old compute has
  // produced bytes but has not yet attempted a fenced SessionStorage append.
  harness.on("tool_result", async (event) => {
    const active = slot.activeMutation;
    if (active) {
      await shared.unsafeTestBarriers?.afterToolExecution?.({
        slotId: spec.id,
        turnId: active.turnId,
        toolName: event.toolName,
      });
    }
    await storage.assertCurrentMutation();
    return undefined;
  });

  // Inside buildSlot, and there is exactly one of these. Of the two harness construction
  // sites this repo had, ONE shipped with no policy and was indistinguishable at runtime
  // from a policed one; a single construction path is the whole mitigation.
  //
  // `roots` is pinned to WORK. A per-agent SUBDIRECTORY of one shared sandbox would
  // compile, be accepted here without complaint, and be wrong: `path-policy.ts`'s
  // PATH_WORDS has no `command`, so `read {path: "../other/x"}` is blocked while
  // `bash "cat ../other/x"` is allowed. That is non-negotiable #2 verbatim -- the
  // separation between agents is N namespaces, never a path rule.
  installPathPolicy(harness, { roots: [WORK, SKILLS_GUEST_ROOT], cwd: WORK });

  const slot: Slot = {
    spec,
    route,
    controlToken: createControlToken(),
    env,
    workspacePublisher,
    session,
    storage,
    harness,
    builtinTools,
    builtinNames,
    model,
    modelProfile: shared.modelProfile,
    reloadEnabled: shared.reloadEnabled,
    timing: shared.timing,
    historyBytes: shared.historyBytes,
    unsafeTestBarriers: shared.unsafeTestBarriers,
    log: shared.log,
    clients: new Set(),
    history: [],
    bootHealth,
    loaded,
    historySize: 0,
    historyTruncated: false,
    busy: false,
    poisoned: false,
    backgroundCleanupStarted: false,
  };

  harness.subscribe((event) => {
    try {
      switch (event.type) {
        case "agent_start":
          broadcastTurn(slot, "run", { state: "start" });
          break;
        case "agent_end":
          broadcastTurn(slot, "run", { state: "end" });
          break;
        case "message_start":
          broadcastTurn(slot, "message_start", { role: (event.message as { role?: string }).role ?? "assistant" });
          break;
        case "message_update": {
          const e = event.assistantMessageEvent as { type: string; delta?: string };
          if (e.type === "text_delta" && e.delta) broadcastTurn(slot, "delta", { text: e.delta });
          else if (e.type === "thinking_delta" && e.delta) broadcastTurn(slot, "thinking", { text: e.delta });
          break;
        }
        case "message_end": {
          const m = event.message as {
            role?: string;
            stopReason?: string;
            errorMessage?: string;
            usage?: { input?: number; output?: number };
          };
          // The only error channel there is: a failed or aborted run arrives as a
          // synthesized assistant message with stopReason "error"/"aborted". There is
          // no `error` event to listen for.
          broadcastTurn(slot, "message_end", {
            role: m.role ?? "assistant",
            stopReason: m.stopReason,
            errorMessage: m.errorMessage,
            usage: m.usage,
          });
          break;
        }
        case "tool_execution_start":
          broadcastTurn(slot, "tool_start", { id: event.toolCallId, name: event.toolName, args: event.args });
          break;
        case "tool_execution_end": {
          const r = event.result as { content?: Array<{ type: string; text?: string }> } | undefined;
          const out = (r?.content ?? [])
            .map((c) => (c.type === "text" ? (c.text ?? "") : `[${c.type}]`))
            .join("\n");
          const capped = out.length > FRAME_TEXT_MAX ? `${out.slice(0, FRAME_TEXT_MAX)}\n… truncated` : out;
          broadcastTurn(slot, "tool_end", {
            id: event.toolCallId,
            name: event.toolName,
            isError: event.isError,
            output: capped,
          });
          break;
        }
        default:
          break;
      }
    } catch {
      // A UI bug must never be able to kill a turn.
    }
  });

  return slot;
  };
  try {
    return await construct();
  } catch (error) {
    await env.cleanup().catch(() => {});
    throw error;
  }
}

/**
 * `[R]` `health` used to be captured once at boot and served forever, so the header still
 * read "isolated true" after the daemon had been stopped -- a status line that reports a
 * property of a connection that no longer exists. It is one RPC and /state is not polled,
 * so liveness is measured per request; a dead daemon now says so.
 */
async function slotState(slot: Slot): Promise<unknown> {
  return {
    agent: slot.spec.agentId,
    slotId: slot.spec.id,
    label: slot.spec.label,
    actorId: slot.spec.actorId,
    sessionId: slot.spec.sessionId,
    generation: slot.route.generation,
    sandboxInstanceId: slot.route.sandboxInstanceId,
    busy: slot.busy,
    authorityState: slot.poisoned ? "POISONED" : slot.busy ? "RUNNING" : "HEALTHY",
    poisoned: slot.poisoned,
    poisonReason: slot.poisonReason,
    activeTurnId: slot.activeMutation?.turnId,
    live: await slot.env
      .health()
      .then(() => true)
      .catch(() => false),
    model: slot.model.id,
    effort: slot.modelProfile.effort,
    modelProfileId: slot.modelProfile.profileId,
    modelProfileDigest: slot.modelProfile.profileDigest,
    reloadEnabled: slot.reloadEnabled,
    transport: transportOf(slot.route),
    health: slot.bootHealth,
    workspace: WORK,
    skillsRoot: SKILLS_GUEST_ROOT,
    configVersion: slot.spec.configVersion,
    configDigest: slot.spec.configDigest,
    resolvedBundleDigest: slot.spec.resolvedBundleDigest,
    tools: [
      ...slot.builtinTools.map((t) => ({
        name: t.name,
        description: t.description,
        source: "built-in (tools.ts)",
        binding: "TypeScript",
      })),
      ...slot.loaded.tools.map((t) => ({
        name: t.manifest.name,
        description: t.manifest.description,
        source: t.sourcePath,
        binding: t.binding,
      })),
    ],
    skills: slot.loaded.skills.map((s) => ({
      name: s.name,
      description: s.description,
      filePath: s.filePath,
      bytes: s.content.length,
    })),
    diagnostics: slot.loaded.diagnostics,
  };
}

// ---------------------------------------------------------------------------

const send = (res: http.ServerResponse, code: number, body: unknown, type = "application/json") => {
  if (res.destroyed || res.writableEnded || res.headersSent) return;
  const payload = type === "application/json" ? JSON.stringify(body) : String(body);
  try {
    res.writeHead(code, { "content-type": type, "cache-control": "no-store" });
    res.end(payload);
  } catch {
    // A disconnected control client must never escape into the Agent/Harness path.
  }
};

const readBody = (req: http.IncomingMessage, onFirstChunk?: (bytes: number) => void): Promise<string> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    let first = true;
    req.on("data", (c: Buffer) => {
      if (first) {
        first = false;
        onFirstChunk?.(c.length);
      }
      size += c.length;
      // A prompt is text. Anything larger is a mistake or a probe, and buffering it
      // would be the only unbounded allocation in the process.
      if (size > 1 << 20) {
        reject(new Error("request body too large"));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });

/**
 * Serve a page with a per-response script nonce.
 *
 * `[R]` The previous policy granted `script-src 'unsafe-inline'` while its own comment
 * claimed that an injected attribute "cannot run (no 'unsafe-inline' for scripts)".
 * `'unsafe-inline'` is exactly the keyword that permits inline event-handler attributes,
 * so the second line of defence described did not exist. A nonce authorizes the page's
 * own single inline script and leaves handler attributes blocked -- which is what lets
 * this design honestly claim the XSS blast radius does not grow with N.
 *
 * `'unsafe-inline'` remains for STYLES, because the pages' styles are inline; that is a
 * deliberate, stated asymmetry.
 */
async function servePage(res: http.ServerResponse, file: string, extra: string): Promise<void> {
  const nonce = crypto.randomBytes(16).toString("base64");
  const raw = await fs.readFile(nodePath.join(HERE, file), "utf8");
  const html = raw.replace("<script>", `<script nonce="${nonce}">`);
  // Fail loudly. If the tag ever grows an attribute or a second one appears, the nonce
  // silently misses, the CSP blocks the page's own script, and the symptom is a blank
  // pane with an error only in the browser console -- a client-side mystery caused by a
  // server-side edit.
  if (html === raw) throw new Error(`${file}: no bare <script> tag to attach the CSP nonce to`);
  res.writeHead(200, {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
    "referrer-policy": "no-referrer",
    "content-security-policy":
      `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; ` +
      `connect-src 'self'; img-src 'none'; base-uri 'none'; form-action 'none'; ${extra}`,
  });
  res.end(html);
}

function listenOnLoopback(server: http.Server, port: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const onError = (error: Error) => {
      server.off("listening", onListening);
      reject(error);
    };
    const onListening = () => {
      server.off("error", onError);
      const address = server.address();
      if (!address || typeof address === "string") {
        reject(new Error("HTTP listener did not receive a TCP address"));
        return;
      }
      resolve(address.port);
    };
    server.once("error", onError);
    server.once("listening", onListening);
    server.listen(port, "127.0.0.1");
  });
}

function closeListener(server: http.Server): Promise<void> {
  if (!server.listening) return Promise.resolve();
  return new Promise((resolve) => server.close(() => resolve()));
}

// ---------------------------------------------------------------------------

export interface FleetServerModels {
  readonly models: ReturnType<typeof createModels>;
  readonly model: Model<string>;
  readonly modelProfile: DeploymentModelProfile;
}

export interface CreateFleetServerOptions extends FleetServerModels {
  readonly fleet: Fleet;
  /**
   * Trusted route-bound admission and durability composition. It runs immediately
   * after bounded authenticated Health and before every other sandbox RPC. Production
   * must exact-reinspect compute and finish its current-route CAS here before returning
   * a publisher. There is intentionally no default: accepting a Turn without this
   * barrier could bind substituted compute or acknowledge a Transcript whose tool writes
   * disappear with the sandbox.
   */
  readonly createWorkspacePublisher: (scope: {
    readonly authority: RigControlPlaneAuthority;
    readonly spec: AgentSpec;
    readonly route: SessionRoute;
    /** Continuing authenticated Health observed immediately before physical reinspection. */
    readonly health: PreparedRouteHealthObservation;
  }) => FleetTurnWorkspacePublisher | Promise<FleetTurnWorkspacePublisher>;
  /** 0 asks the kernel for an ephemeral shell port; pane ports remain fleet facts. */
  readonly shellPort?: number;
  readonly timing?: Partial<FleetServerTiming>;
  readonly authorityTimeoutMs?: number;
  /**
   * Trusted Web composition seam. The HTTP client never supplies an assertion id:
   * the verified Web identity/conversation layer mints one for this exact product
   * Session immediately before O12 Turn admission. When absent, prompts fail closed.
   */
  readonly authorizeTurn?: (scope: {
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
  }) =>
    | { readonly actorAssertionId: string }
    | Promise<{ readonly actorAssertionId: string }>;
  /**
   * Trusted operator-only composition seam. The browser cannot supply audit
   * attribution; leaving this absent disables /reload.
   */
  readonly authorizeReload?: (scope: {
    readonly orgId: string;
    readonly agentId: string;
    readonly sessionId: string;
  }) =>
    | { readonly actorId: string; readonly traceId: string }
    | Promise<{ readonly actorId: string; readonly traceId: string }>;
  /** Bound for the non-durable SSE replay cache; injectable for truncation gates. */
  readonly historyBytes?: number;
  readonly unsafeTestBarriers?: UnsafeFleetServerTestBarriers;
  /**
   * Explicitly unsafe test seam for HTTP/Harness state-machine tests. Any test using
   * this factory is not evidence of real sandbox RPC or containment.
   */
  readonly unsafeTestExecutionEnvFactory?: (
    route: SessionRoute,
    cwd: string,
  ) => ManagedFleetExecutionEnv;
  readonly log?: (line: string) => void;
}

export interface FleetServerHandle {
  readonly shellPort: number;
  readonly shellControlToken: string;
  readonly panes: readonly {
    readonly slotId: string;
    readonly port: number;
    readonly controlToken: string;
  }[];
  readonly closing: boolean;
  close(reason?: "RUNTIME_SHUTDOWN"): Promise<void>;
}

/** ONE deployment-owned model profile and ONE provider for the complete Fleet. */
export function createRelayFleetModels(modelProfile: DeploymentModelProfile): FleetServerModels {
  const model = modelFor(modelProfile);
  const models = createModels();
  models.setProvider(
    createProvider({
      id: "crs",
      name: "CRS relay",
      baseUrl: modelProfile.baseUrl,
      auth: { apiKey: envApiKeyAuth("CRS API key", ["CRS_API_KEY"]) },
      models: [model],
      api: openAIResponsesApi(),
    }),
  );
  return { models, model, modelProfile };
}

function serverTiming(overrides: Partial<FleetServerTiming> | undefined): FleetServerTiming {
  const timing = { ...DEFAULT_TIMING, ...overrides };
  for (const [name, value] of [
    ["mutationLeaseTtlMs", timing.mutationLeaseTtlMs],
    ["mutationRenewEveryMs", timing.mutationRenewEveryMs],
    ["routeRenewEveryMs", timing.routeRenewEveryMs],
    ["routeAdmissionHealthTimeoutMs", timing.routeAdmissionHealthTimeoutMs],
    ["shutdownTimeoutMs", timing.shutdownTimeoutMs],
  ] as const) {
    if (!Number.isFinite(value) || value <= 0) throw new Error(`${name} must be a positive finite duration`);
  }
  if (timing.mutationLeaseTtlMs < timing.mutationRenewEveryMs * 3) {
    throw new Error("mutationLeaseTtlMs must allow the configured renewal interval plus one transient retry");
  }
  return Object.freeze(timing);
}

export async function createFleetServer(options: CreateFleetServerOptions): Promise<FleetServerHandle> {
  const { fleet, models, model, modelProfile } = options;
  const requestedShellPort = options.shellPort ?? DEFAULT_WEB_PORT;
  if (!Number.isInteger(requestedShellPort) || requestedShellPort < 0 || requestedShellPort > 65_535) {
    throw new Error(`shellPort must be an integer from 0 through 65535; got ${JSON.stringify(requestedShellPort)}`);
  }
  const timing = serverTiming(options.timing);
  const historyBytes = options.historyBytes ?? HISTORY_BYTES;
  if (!Number.isSafeInteger(historyBytes) || historyBytes <= 0) {
    throw new Error("historyBytes must be a positive safe integer");
  }
  const log = options.log ?? (() => {});

  for (const spec of fleet.agents) {
    if (requestedShellPort !== 0 && (requestedShellPort === spec.daemonPort || requestedShellPort === spec.webPort)) {
      throw new Error(
        `shellPort ${requestedShellPort} conflicts with ${spec.id}.` +
          `${requestedShellPort === spec.daemonPort ? "daemonPort" : "webPort"}; ` +
          "the shell and every daemon/pane listener must have distinct host ports",
      );
    }
  }
  if (model.id !== modelProfile.modelId) {
    throw new Error(
      `deployment model ${JSON.stringify(model.id)} does not match profile model ${JSON.stringify(modelProfile.modelId)}`,
    );
  }

  const routes = await loadSessionRoutes(fleet);

  /**
   * Boot assertion, and the single most valuable check in this file.
   *
   * `Health` returns no session identifier, so N daemons from one image answer
   * BYTE-IDENTICALLY. Two slots aliased onto one daemon would render the same namespace
   * under two headings, both reporting `isolated true`, and nothing downstream could
   * notice. `fleet.ts` already forbids duplicate ports; this forbids the two fields that
   * actually decide which sandbox a request reaches.
   */
  {
    const seen = new Map<string, string>();
    for (const a of fleet.agents) {
      const route = routes.get(a.id)!;
      for (const [what, value] of [
        ["transport", transportOf(route)],
        ["token", route.token],
        ["route id", route.routeId],
        ["sandbox instance", route.sandboxInstanceId],
      ] as const) {
        const key = `${what}:${value}`;
        const prev = seen.get(key);
        if (prev) {
          throw new Error(
            `agents ${prev} and ${a.id} share a ${what}. They would be the same sandbox rendered twice, ` +
              "and no RPC in this protocol could tell you so.",
          );
        }
        seen.set(key, a.id);
      }
    }
  }

  const authority = openFleetAuthority(fleet, { timeoutMs: options.authorityTimeoutMs });
  // Shutdown must obey one global deadline across N Slots. The ordinary authority may
  // wait up to its operational busy timeout per synchronous write; a second real SQLite
  // connection with a short busy timeout bounds each retry without weakening normal
  // admission/finish behavior.
  const shutdownAuthority = (() => {
    try {
      return openFleetAuthority(fleet, {
        timeoutMs: Math.max(1, Math.min(25, timing.shutdownTimeoutMs)),
      });
    } catch (error) {
      authority.close();
      throw error;
    }
  })();
  try {
    for (const route of routes.values()) authority.assertCurrentRoute(route);
  } catch (error) {
    shutdownAuthority.close();
    authority.close();
    throw new Error(`fleet authority changed during Web startup: ${failureReason(error)}`);
  }

  const shared: Shared = {
    models,
    model,
    modelProfile,
    reloadEnabled: options.authorizeReload !== undefined,
    authority,
    timing,
    historyBytes,
    executionEnvFactory: options.unsafeTestExecutionEnvFactory ?? executionEnvForSessionRoute,
    createWorkspacePublisher: options.createWorkspacePublisher,
    unsafeTestBarriers: options.unsafeTestBarriers,
    log,
  };
  const slots: Slot[] = [];
  try {
    for (const spec of fleet.agents) slots.push(await buildSlot(spec, routes.get(spec.id)!, shared));
  } catch (e) {
    await Promise.all(slots.map((slot) => slot.env.cleanup().catch(() => {})));
    shutdownAuthority.close();
    authority.close();
    throw new Error(`${e instanceof Error ? e.message : String(e)}\nstart the fleet with \`make fleet-up\``);
  }

  const paneOrigins = slots.map((s) => `http://127.0.0.1:${s.spec.webPort}`);
  const shellControlToken = createControlToken();
  let boundShellPort = requestedShellPort;
  let closing = false;

  /**
   * Cross-origin write protection, per pane.
   *
   * Binding to 127.0.0.1 keeps other machines out; it does nothing about a page the
   * operator has open in the same browser, which can POST here with no token. The
   * mutating endpoints drive a live agent, so this is a real control and not ceremony.
   *
   * Because each pane is its own origin, this now also gates CROSS-AGENT drive-by for
   * free: a script in agent two's page POSTing to agent three's `/prompt` sends
   * `Origin: http://127.0.0.1:8789`, mismatches, and gets 403.
   *
   * Origin remains CSRF depth. A non-browser caller can omit or forge it, so the
   * boot-scoped control token gates every data and mutation route before this check.
   */
  const originAllowed = (req: http.IncomingMessage, port: number): boolean => {
    const origin = req.headers.origin;
    if (origin === undefined) return true;
    return origin === `http://127.0.0.1:${port}` || origin === `http://localhost:${port}`;
  };

  // -------------------------------------------------------------------------
  // The shell: the only thing on WEB_PORT. It owns no agent.
  // -------------------------------------------------------------------------

  const shellRoutes = async (req: http.IncomingMessage, res: http.ServerResponse, url: URL): Promise<void> => {
    if (req.method === "GET" && url.pathname === "/") {
      await servePage(res, "fleet.html", `frame-src ${paneOrigins.join(" ")}`);
      return;
    }
    if (req.method === "GET" && url.pathname === "/agents") {
      // One authority read for the complete Fleet, never one RPC/query per Session.
      // `busy` remains an in-memory UX fact. Current-route identity is not: another
      // controller can replace the Fleet while this process and its hidden iframes stay
      // alive, so polling only local poison would display a stale Slot as HEALTHY until
      // the five-minute renewal timer happened to run.
      let currentRoutes: readonly RouteCredential[];
      try {
        currentRoutes = authority.loadActiveRoutes(fleetOwnerOf(fleet));
      } catch (error) {
        if (findAuthorityError(error)?.code === "UNAVAILABLE") {
          send(res, 503, { error: failureReason(error) });
          return;
        }
        throw error;
      }
      const currentBySlot = new Map(currentRoutes.map((route) => [route.rigSlotId, route]));
      for (const slot of slots) {
        if (!slot.poisoned && !sameRouteBinding(slot, currentBySlot.get(slot.spec.id))) {
          poisonSlot(
            authority,
            slot,
            new AuthorityError(
              "ROUTE_NOT_CURRENT",
              `Session route ${slot.route.routeId} generation ${slot.route.generation} is no longer current`,
            ),
          );
        }
      }

      // Identity plus reconciled in-memory activity/authority state, and no daemon RPC.
      //
      // The shell shows one pane at a time, so without this it could not tell you that a
      // hidden agent is working -- and it CANNOT ask the pane, because the pane is a
      // different origin and no `Access-Control-Allow-Origin` is ever sent. That refusal
      // is the isolation doing its job, so the answer has to come from this server, which
      // holds every slot anyway.
      //
      // `live` is NOT here -- it is one `health()` per agent per poll, and
      // each pane already measures its own per request. Putting a second liveness
      // indicator in the shell is how the stale-header bug comes back, multiplied by N.
      send(
        res,
        200,
        slots.map((s) => ({
          id: s.spec.id,
          agentId: s.spec.agentId,
          label: s.spec.label,
          port: s.spec.webPort,
          sessionId: s.spec.sessionId,
          generation: s.route.generation,
          transport: transportOf(s.route),
          mountIsolated: s.bootHealth.isolated,
          ipNetworkIsolated: s.bootHealth.networkIsolated,
          tenantExecHardened: s.bootHealth.tenantExecHardened,
          controlToken: s.controlToken,
          actorId: s.spec.actorId,
          model: s.model.id,
          effort: s.modelProfile.effort,
          modelProfileId: s.modelProfile.profileId,
          modelProfileDigest: s.modelProfile.profileDigest,
          reloadEnabled: s.reloadEnabled,
          tools: `config v${s.spec.configVersion}`,
          skills: `bundle ${s.spec.resolvedBundleDigest.slice(0, 12)}`,
          busy: s.busy,
          authorityState: s.poisoned ? "POISONED" : s.busy ? "RUNNING" : "HEALTHY",
          poisoned: s.poisoned,
          poisonReason: s.poisonReason,
        })),
      );
      return;
    }
    send(res, 404, { error: "not found" });
  };

  // -------------------------------------------------------------------------
  // A pane. Every route body reaches its sandbox through `slot` and nothing else:
  // after this extraction the identifiers `env`, `harness`, `busy`, `loaded`,
  // `history` and `clients` do not exist in this scope, so a route arm that forgets
  // which agent it is serving fails to COMPILE rather than returning the wrong
  // filesystem. Same move `path-policy.ts` made when it made `cwd` required.
  // -------------------------------------------------------------------------

  const slotRoutes = async (
    slot: Slot,
    req: http.IncomingMessage,
    res: http.ServerResponse,
    url: URL,
  ): Promise<void> => {
    if (req.method === "GET" && url.pathname === "/") {
      // Only our own shell may frame a pane. `frame-ancestors` does NOT fall back to
      // default-src, so without this line any page could embed one.
      await servePage(res, "ui.html", `frame-ancestors http://127.0.0.1:${boundShellPort}`);
      return;
    }

    if (req.method === "GET" && url.pathname === "/state") {
      if (!slot.poisoned) {
        try {
          authority.assertCurrentRoute(slot.route);
        } catch (error) {
          if (findAuthorityError(error)?.code === "UNAVAILABLE") {
            send(res, 503, { error: failureReason(error) });
            return;
          }
          poisonSlot(authority, slot, error);
        }
      }
      const state = await slotState(slot);
      if (closing) {
        send(res, 503, { error: "Runtime is shutting down" });
        return;
      }
      send(res, 200, state);
      return;
    }

    if (req.method === "GET" && url.pathname === "/events") {
      if (!slot.poisoned) {
        try {
          authority.assertCurrentRoute(slot.route);
        } catch (error) {
          if (findAuthorityError(error)?.code === "UNAVAILABLE") {
            send(res, 503, { error: failureReason(error) });
            return;
          }
          poisonSlot(authority, slot, error);
        }
      }
      res.writeHead(200, {
        "content-type": "text/event-stream",
        "cache-control": "no-store",
        connection: "keep-alive",
      });
      res.write(": connected\n\n");
      if (slot.historyTruncated) {
        res.write(
          `event: history_truncated\ndata: ${JSON.stringify({
            retainedBytes: slot.historySize,
            configuredLimit: slot.historyBytes,
          })}\n\n`,
        );
      }
      // Replay before registering, so a frame produced mid-replay cannot arrive
      // ahead of the history it belongs after.
      for (const frame of slot.history) res.write(frame);
      res.write(`event: slot_state\ndata: ${JSON.stringify(slotAuthorityState(slot))}\n\n`);
      if (slot.busy) {
        res.write(
          `event: run\ndata: ${JSON.stringify({
            state: "start",
            turnId: slot.activeMutation?.turnId,
            generation: slot.route.generation,
            status: "PROVISIONAL",
          })}\n\n`,
        );
      }
      slot.clients.add(res);
      req.on("close", () => slot.clients.delete(res));
      return;
    }

    if (req.method === "GET" && (url.pathname === "/fs" || url.pathname === "/file") && !slot.poisoned) {
      try {
        authority.assertCurrentRoute(slot.route);
      } catch (error) {
        if (findAuthorityError(error)?.code !== "UNAVAILABLE") poisonSlot(authority, slot, error);
        send(res, findAuthorityError(error)?.code === "UNAVAILABLE" ? 503 : 409, { error: failureReason(error) });
        return;
      }
    }

    // The workspace, as the GUEST sees it. Rendered from listDir over the wire
    // rather than from a host directory, so an empty panel means the session
    // really is empty.
    if (req.method === "GET" && url.pathname === "/fs") {
      if (slot.poisoned) {
        send(res, 409, { error: slot.poisonReason ?? "Session slot is retired" });
        return;
      }
      const p = url.searchParams.get("path") ?? WORK;
      const r = await slot.env.listDir(p);
      if (closing) {
        send(res, 503, { error: "Runtime is shutting down" });
        return;
      }
      if (!r.ok) {
        send(res, 200, { path: p, error: `${r.error.code}: ${r.error.message}`, entries: [] });
        return;
      }
      send(res, 200, {
        path: p,
        entries: r.value
          .map((e) => ({ name: e.name, path: e.path, kind: e.kind, size: e.size }))
          .sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "directory" ? -1 : 1)),
      });
      return;
    }

    if (req.method === "GET" && url.pathname === "/file") {
      if (slot.poisoned) {
        send(res, 409, { error: slot.poisonReason ?? "Session slot is retired" });
        return;
      }
      const p = url.searchParams.get("path") ?? "";
      const r = await slot.env.readTextLines(p, { maxLines: 400 });
      if (closing) {
        send(res, 503, { error: "Runtime is shutting down" });
        return;
      }
      send(
        res,
        200,
        r.ok ? { path: p, text: r.value.join("\n") } : { path: p, error: `${r.error.code}: ${r.error.message}` },
      );
      return;
    }

    if (req.method === "POST" && !originAllowed(req, slot.spec.webPort)) {
      send(res, 403, { error: `cross-origin request from ${req.headers.origin} refused` });
      return;
    }

    if (req.method === "POST" && url.pathname === "/reload") {
      if (closing) {
        send(res, 503, { error: "Runtime is shutting down" });
        return;
      }
      if (slot.poisoned) {
        send(res, 409, { error: slot.poisonReason ?? "Session slot is retired" });
        return;
      }
      if (slot.activeMutation) {
        send(res, 409, { error: `Session slot is still finishing ${slot.activeMutation.turnId}` });
        return;
      }
      if (!options.authorizeReload) {
        send(res, 404, { error: "trusted operator reload is disabled" });
        return;
      }
      const mutationId = `admin_${crypto.randomUUID()}`;
      let lease: MutationLease;
      try {
        const operator = await options.authorizeReload({
          orgId: slot.route.orgId,
          agentId: slot.route.agentId,
          sessionId: slot.route.sessionId,
        });
        // Authorization is an external trusted await. close() may have started after
        // the pre-await lifecycle check and already snapshotted every local mutation it
        // must durably abort. Never create a mutation outside that shutdown snapshot.
        if (closing || slot.shutdownReason) {
          send(res, 503, { error: slot.shutdownReason ?? "Runtime is shutting down" });
          return;
        }
        lease = authority.beginAdminMutation(slot.route, {
          mutationId,
          purpose: "CONFIG_RELOAD",
          actorId: operator.actorId,
          traceId: operator.traceId,
          leaseTtlMs: slot.timing.mutationLeaseTtlMs,
        });
      } catch (error) {
        const code = findAuthorityError(error)?.code;
        if (code !== "SESSION_BUSY" && code !== "UNAVAILABLE") poisonSlot(authority, slot, error);
        send(res, code === "SESSION_BUSY" ? 409 : 503, { error: failureReason(error) });
        return;
      }
      const active: ActiveMutation = { turnId: mutationId, kind: "ADMIN", lease, terminal: "OPEN" };
      slot.activeMutation = active;
      slot.busy = true;
      broadcast(slot, "slot_state", slotAuthorityState(slot));
      startMutationRenewal(authority, slot, active);
      try {
        await assertResolvedSkillsMount(slot.spec, slot.env);
        const next = await loadControlPlane(slot.spec, slot.env, slot.builtinNames);
        const nextTools = [...slot.builtinTools, ...next.tools.map((t) => t.tool)];
        await slot.storage.runWithMutationContext(active.lease, async () => {
          await slot.harness.setTools(nextTools, nextTools.map((t) => t.name));
          await slot.harness.setResources({ ...slot.harness.getResources(), skills: next.skills });
        });
        await finishOwnedMutation(authority, slot, active);
        if (slot.shutdownReason) {
          send(res, 503, { error: slot.shutdownReason });
          return;
        }
        slot.loaded = next;
        slot.activeMutation = undefined;
        slot.busy = false;
        broadcast(slot, "reloaded", { tools: next.tools.length, skills: next.skills.length });
        broadcast(slot, "slot_state", slotAuthorityState(slot));
        send(res, 200, await slotState(slot));
      } catch (error) {
        if (slot.shutdownReason) {
          send(res, 503, { error: slot.shutdownReason });
          return;
        }
        poisonSlot(authority, slot, error, active);
        send(res, 503, { error: failureReason(error) });
      } finally {
        if (active.renewTimer) clearInterval(active.renewTimer);
      }
      return;
    }

    if (req.method === "POST" && url.pathname === "/abort") {
      const active = slot.activeMutation;
      if (!active) {
        send(res, 200, slot.poisoned
          ? {
              ok: true,
              state: "POISONED",
              poisoned: true,
              reason: slot.poisonReason,
            }
          : { ok: true, state: "IDLE" });
        return;
      }
      if (active.kind !== "TURN") {
        send(res, 409, { error: `cannot cancel active ${active.kind} mutation through /abort` });
        return;
      }
      if (active.terminal === "COMMITTED") {
        send(res, 200, {
          ok: true,
          state: "COMMITTED",
          turnId: active.turnId,
          alreadyCommitted: true,
        });
        return;
      }
      if (active.abortReason) {
        retireAbortedSlot(slot, active);
        send(res, 200, {
          ok: true,
          state: "ABORTED",
          turnId: active.turnId,
          replacementRequired: true,
        });
        return;
      }

      const reason = "OPERATOR_ABORT";
      let aborted: boolean;
      try {
        // This synchronous authority transaction is the cancellation linearization
        // point. Only after it commits may cancellation reach the model/tool loop.
        aborted = authority.abortMutation(active.lease, reason);
      } catch (error) {
        poisonSlot(authority, slot, error, active);
        send(res, findAuthorityError(error)?.code === "UNAVAILABLE" ? 503 : 409, {
          error: failureReason(error),
        });
        return;
      }
      if (!aborted) {
        // With one JS event loop, a normal finish cannot interleave inside the
        // synchronous abort transaction, and a locally observed finish-first commit was
        // returned above. Any other still-active non-RUNNING mutation therefore means
        // external replacement/expiry or inconsistent local state.
        poisonSlot(authority, slot, new Error("active TURN was already terminal before operator abort"), active);
        send(res, 409, { error: slot.poisonReason });
        return;
      }
      active.abortReason = reason;
      active.terminal = "ABORTED";
      if (active.renewTimer) clearInterval(active.renewTimer);
      // The same authority transaction that accepted the abort retired this route:
      // tool writes may already have reached the live filesystem, so poison it before
      // responding. Harness/provider unwind continues asynchronously and can never
      // hold either the first or a duplicate HTTP abort request open.
      retireAbortedSlot(slot, active);
      send(res, 200, {
        ok: true,
        state: "ABORTED",
        turnId: active.turnId,
        replacementRequired: true,
      });
      return;
    }

    if (req.method === "POST" && url.pathname === "/prompt") {
      let body: unknown;
      try {
        body = JSON.parse(
          await readBody(req, (bytes) =>
            slot.unsafeTestBarriers?.afterRequestBodyChunk?.({
              slotId: slot.spec.id,
              pathname: url.pathname,
              bytes,
            }),
          ),
        );
      } catch {
        send(res, 400, { error: "body must be JSON of the form {\"text\": \"...\"}" });
        return;
      }
      const text =
        typeof body === "object" && body !== null && typeof (body as { text?: unknown }).text === "string"
          ? (body as { text: string }).text
          : "";
      if (!text.trim()) {
        send(res, 400, { error: "empty prompt" });
        return;
      }
      // The request may have started before close() and held its body open. Listener
      // closure prevents new sockets; this second lifecycle check prevents that already-
      // accepted slow body from acquiring durable Turn authority during shutdown.
      if (closing) {
        send(res, 503, { error: "Runtime is shutting down" });
        return;
      }
      if (slot.poisoned) {
        send(res, 409, { error: slot.poisonReason ?? "Session slot is retired" });
        return;
      }
      // The database is the cross-process serialization authority. This additional
      // process-local guard prevents a new Turn from reusing the same Harness during
      // the short interval after durable abort but before cancellation has unwound.
      if (slot.activeMutation) {
        send(res, 409, { error: `Session slot is still finishing ${slot.activeMutation.turnId}` });
        return;
      }
      const turnId = `turn_${crypto.randomUUID()}`;
      let lease: MutationLease;
      if (!options.authorizeTurn) {
        send(res, 503, { error: "verified Web TURN authorization is not configured" });
        return;
      }
      try {
        const assertion = await options.authorizeTurn({
          orgId: slot.route.orgId,
          agentId: slot.route.agentId,
          sessionId: slot.route.sessionId,
        });
        // Same shutdown fence as reload: an authorization result is not admission
        // authority after close() has taken its active-mutation snapshot.
        if (closing || slot.shutdownReason) {
          send(res, 503, { error: slot.shutdownReason ?? "Runtime is shutting down" });
          return;
        }
        lease = authority.beginTurn(slot.route, {
          turnId,
          purpose: "WEB_PROMPT",
          ingress: { channel: "web", text },
          actorAssertionId: assertion.actorAssertionId,
          modelProfileId: slot.modelProfile.profileId,
          modelProfileDigest: slot.modelProfile.profileDigest,
          leaseTtlMs: slot.timing.mutationLeaseTtlMs,
        });
      } catch (error) {
        const code = findAuthorityError(error)?.code;
        if (code !== "SESSION_BUSY" && code !== "UNAVAILABLE") poisonSlot(authority, slot, error);
        send(res, code === "SESSION_BUSY" ? 409 : code === "UNAVAILABLE" ? 503 : 409, {
          error: failureReason(error),
        });
        return;
      }
      const active: ActiveMutation = { turnId, kind: "TURN", lease, terminal: "OPEN" };
      slot.activeMutation = active;
      slot.busy = true;
      broadcastTurn(slot, "user", { text });
      broadcast(slot, "slot_state", slotAuthorityState(slot));
      // 202 immediately. Holding the request open for the whole turn would tie the
      // agent's lifetime to a browser socket, and the events already stream. It is
      // also what lets N turns run concurrently off one process.
      send(res, 202, { accepted: true, turnId, generation: lease.generation });
      active.completion = runAcceptedTurn(authority, slot, active, text);
      void active.completion;
      return;
    }

    send(res, 404, { error: "not found" });
  };

  // -------------------------------------------------------------------------

  const handler = async (
    slot: Slot | undefined,
    req: http.IncomingMessage,
    res: http.ServerResponse,
  ): Promise<void> => {
    const port = req.socket.localPort ?? 0;
    try {
      const target = req.url ?? "/";
      if (!target.startsWith("/") || target.startsWith("//")) {
        send(res, 400, { error: "request target must use origin-form" });
        return;
      }
      let url: URL;
      try {
        url = new URL(target, `http://127.0.0.1:${port}`);
      } catch {
        send(res, 400, { error: "malformed request target" });
        return;
      }
      // Pages contain no authority and are public so the token can stay in a URL
      // fragment (fragments are never sent to HTTP). Every route that returns data or
      // performs work crosses this single guard, including future routes.
      const expected = slot?.controlToken ?? shellControlToken;
      if (!controlRouteAuthorized(req, url, expected)) {
        send(res, 401, { error: "operator control token missing or invalid" });
        return;
      }
      if (closing) {
        send(res, 503, { error: "Runtime is shutting down" });
        return;
      }
      if (slot) await slotRoutes(slot, req, res, url);
      else await shellRoutes(req, res, url);
    } catch (e) {
      send(res, 500, { error: e instanceof Error ? e.message : String(e) });
    }
  };

  // 127.0.0.1 only. This process holds the model key and an authenticated handle on
  // N daemons' root file APIs; it has no business being reachable off the machine.
  //
  // `listen` reports EADDRINUSE by emitting, not throwing. Await every listener before
  // returning the handle, and roll back all previously opened listeners/ExecutionEnvs
  // if any later pane fails to bind.
  const listeners: http.Server[] = [];
  const inFlightRequests = new Set<Promise<void>>();
  const dispatch = (
    slot: Slot | undefined,
    req: http.IncomingMessage,
    res: http.ServerResponse,
  ): void => {
    const request = handler(slot, req, res).finally(() => inFlightRequests.delete(request));
    inFlightRequests.add(request);
  };
  try {
    const shell = http.createServer((req, res) => dispatch(undefined, req, res));
    shell.on("error", (error) => log(`Fleet shell listener error: ${failureReason(error)}`));
    boundShellPort = await listenOnLoopback(shell, requestedShellPort);
    listeners.push(shell);
    for (const slot of slots) {
      const pane = http.createServer((req, res) => dispatch(slot, req, res));
      pane.on("error", (error) => log(`Fleet pane ${slot.spec.id} listener error: ${failureReason(error)}`));
      await listenOnLoopback(pane, slot.spec.webPort);
      listeners.push(pane);
    }
  } catch (error) {
    closing = true;
    const listenerClosures = listeners.map(closeListener);
    for (const listener of listeners) listener.closeAllConnections();
    await Promise.allSettled([
      ...listenerClosures,
      ...slots.map((slot) => slot.env.cleanup()),
    ]);
    shutdownAuthority.close();
    authority.close();
    const code = (error as NodeJS.ErrnoException).code;
    throw new Error(
      code === "EADDRINUSE"
        ? "a Fleet Web listener port is already in use -- another fleet is running, or a previous one did not exit"
        : `cannot start Fleet Web listeners: ${failureReason(error)}`,
    );
  }

  const routeRenewal = setInterval(() => {
    for (const slot of slots) {
      if (slot.poisoned) continue;
      try {
        authority.renewRoute(slot.route, ROUTE_TTL_MS);
      } catch (error) {
        if (findAuthorityError(error)?.code !== "UNAVAILABLE") poisonSlot(authority, slot, error);
      }
    }
  }, timing.routeRenewEveryMs);
  routeRenewal.unref();

  log(
    `agent fleet http://127.0.0.1:${boundShellPort}/#control_token=${shellControlToken} ` +
      `(${slots.length} sandboxes, one runtime process)`,
  );
  for (const s of slots) {
    log(
      `    ${s.spec.id.padEnd(8)} :${s.spec.webPort}  ${transportOf(s.route).padEnd(22)} ` +
        `${s.model.id}  kernel ${s.bootHealth.kernel}  isolated ${s.bootHealth.isolated}`,
    );
    log(
      `             actor ${s.spec.actorId}  config v${s.spec.configVersion} ` +
        `${s.spec.configDigest.slice(0, 12)}  manifests ${s.loaded.tools.length}  ` +
        `skills ${s.loaded.skills.length}  bundle ${s.spec.resolvedBundleDigest.slice(0, 12)}`,
    );
    for (const d of s.loaded.diagnostics) log(`             ! ${d.kind} ${d.path}: ${d.message}`);
  }

  let closePromise: Promise<void> | undefined;
  const close = (reason: "RUNTIME_SHUTDOWN" = "RUNTIME_SHUTDOWN"): Promise<void> => {
    if (closePromise) return closePromise;
    closePromise = (async () => {
      closing = true;
      clearInterval(routeRenewal);
      const deadline = Date.now() + timing.shutdownTimeoutMs;
      const listenerClosures = listeners.map(closeListener);
      const activeAtShutdown = slots.flatMap((slot) => {
        slot.shutdownReason = reason;
        const active = slot.activeMutation;
        if (active?.renewTimer) clearInterval(active.renewTimer);
        return active ? [{ slot, active }] : [];
      });

      // This first pass runs synchronously before the first await in close(). A Turn
      // cannot publish between CLOSING and the durable abort attempt. Transient DB locks
      // are retried within the one global shutdown deadline.
      const pendingAbort = new Set(activeAtShutdown);
      const abortErrors: string[] = [];
      const attemptDurableAborts = (): void => {
        for (const item of pendingAbort) {
          if (Date.now() >= deadline) return;
          try {
            const aborted = shutdownAuthority.abortMutation(item.active.lease, reason);
            pendingAbort.delete(item);
            if (aborted) {
              item.active.abortReason = reason;
              item.active.terminal = "ABORTED";
              if (item.active.kind === "TURN") settleExpectedAbort(item.slot, item.active);
            }
          } catch (error) {
            if (findAuthorityError(error)?.code === "UNAVAILABLE") continue;
            pendingAbort.delete(item);
            abortErrors.push(`${item.slot.spec.id}: ${failureReason(error)}`);
          }
        }
      };
      attemptDurableAborts();
      while (pendingAbort.size > 0 && Date.now() < deadline) {
        await new Promise<void>((resolve) => setTimeout(resolve, Math.min(25, Math.max(1, deadline - Date.now()))));
        attemptDurableAborts();
      }

      // No browser socket is part of durability. Once the DB result is known (or the
      // deadline has expired), terminate SSE/slow bodies so listener drain cannot own a
      // second, unbounded timeout.
      for (const slot of slots) {
        for (const client of slot.clients) {
          try {
            if (!client.destroyed && !client.writableEnded) client.end();
          } catch {
            // A stale SSE response cannot be allowed to skip transport/authority cleanup.
          }
        }
        slot.clients.clear();
      }
      for (const listener of listeners) listener.closeAllConnections();

      // Run transport cleanup concurrently with Harness unwind. A provider/tool that
      // ignores AbortSignal must not prevent its gRPC channel from being closed, and a
      // slow body/reload must not keep env.cleanup queued behind in-flight drain.
      const unwindAndCleanup = Promise.allSettled([
        ...slots.map((slot) => slot.harness.abort()),
        ...slots.map((slot) => slot.env.cleanup()),
        ...listenerClosures,
        ...inFlightRequests,
      ]).then(() => undefined);
      const remaining = Math.max(0, deadline - Date.now());
      let cleanupTimedOut = false;
      if (remaining === 0) {
        cleanupTimedOut = true;
      } else {
        let timeout: NodeJS.Timeout | undefined;
        try {
          await Promise.race([
            unwindAndCleanup,
            new Promise<void>((resolve) => {
              timeout = setTimeout(() => {
                cleanupTimedOut = true;
                resolve();
              }, remaining);
            }),
          ]);
        } finally {
          if (timeout) clearTimeout(timeout);
        }
      }
      shutdownAuthority.close();
      authority.close();

      if (pendingAbort.size > 0 || abortErrors.length > 0 || cleanupTimedOut) {
        const details = [
          pendingAbort.size > 0 ? `${pendingAbort.size} mutation abort(s) did not reach durable authority` : "",
          ...abortErrors,
          cleanupTimedOut ? "shutdown cleanup exceeded its global deadline" : "",
        ].filter(Boolean);
        throw new Error(`Fleet shutdown incomplete: ${details.join("; ")}`);
      }
    })();
    return closePromise;
  };

  return {
    shellPort: boundShellPort,
    shellControlToken,
    panes: slots.map((slot) => ({
      slotId: slot.spec.id,
      port: slot.spec.webPort,
      controlToken: slot.controlToken,
    })),
    get closing() {
      return closing;
    },
    close,
  };
}
