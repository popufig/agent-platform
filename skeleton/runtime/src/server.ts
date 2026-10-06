/**
 * The platform server: N Sessions, N sandboxes, ONE runtime process.
 *
 * `web.ts` is the thin entry point that reads the environment and wires a real model
 * provider; everything that decides behaviour lives here so the end-to-end test can drive
 * the identical code with a faux provider.
 *
 * # One Session per PORT, and why that is the security design
 *
 * Each Session's console is served on its OWN port, so each pane is its own browser
 * ORIGIN; the shell port serves only a page of iframes plus the Session-management API.
 * `falsified.md` records an EXECUTED stored-XSS through a sandbox-chosen filename. Merged
 * into one document, one sandbox would own every peer's transcript and prompt box. The
 * same-origin policy is a control of the shape core-principles §7 accepts ("those bytes
 * are not in this origin"); the escaper and the CSP nonce are depth behind it.
 *
 * # Access
 *
 * Every route, on every port, requires the install's access token: either the HttpOnly
 * cookie set by `/login` or `Authorization: Bearer`. Cookies are scoped by host and not
 * by port, so one login covers every pane; it does NOT let one pane drive another,
 * because every POST also has to carry the pane's own Origin (checked below) and no
 * response ever carries a CORS header.
 *
 * # The three rules the event listener obeys, each from a measured failure mode
 *
 *  1. **Never throw.** A listener throw becomes `AgentHarnessError("hook")` and kills the
 *     turn, and `res.write()` on a socket the browser just closed throws.
 *  2. **Never await the socket.** The agent loop awaits the emit for every text delta.
 *  3. **Serialize synchronously.** `message_update` carries a shallow copy whose `.content`
 *     keeps being mutated; anything stringified later renders the FINAL text.
 */
import * as http from "node:http";
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { fileURLToPath } from "node:url";
import type { Model, createModels } from "@earendil-works/pi-ai";
import {
  AgentHarness,
  DEFAULT_COMPACTION_SETTINGS,
  calculateContextTokens,
  compact as summarizeHistory,
  prepareCompaction,
  estimateContextTokens,
  getLastAssistantUsage,
  shouldCompact,
  Session,
  type JsonlSessionMetadata,
  type Skill,
  formatSkillsForSystemPrompt,
  loadSkills,
} from "@earendil-works/pi-agent-core";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { ControlPlaneEnv } from "./control-plane-env.ts";
import { loadManifestTools, type LoadedTool } from "./manifest-tools.ts";
import { createSkeletonTools } from "./tools.ts";
import { installPathPolicy } from "./path-policy.ts";
import { SKELETON, type AgentTemplate } from "./templates.ts";
import { AgentError, EFFORTS, type AgentStore } from "./agents.ts";
import type { SecretStore } from "./secrets.ts";
import { TOKEN_OPERATOR, type PeerResolver } from "./identity.ts";
import { UserError, type Role, type UserStore } from "./users.ts";
import { StateStore, SESSION_ID_RE, type SessionRecord } from "./state.ts";
import { deriveToken, endpointNote, endpointPlan, type SandboxEngine } from "./sandbox.ts";
import { HostTranscriptFs, openTranscript } from "./transcript-fs.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));
const WORK = "/workspace";

/**
 * Must match the daemon's `-skills-dir` MOUNT POINT: it is the path the model is told to
 * read. The source directory comes from the template, which is also what `sandbox.ts`
 * bind-mounts -- one field, so the skill list and the guest's mount cannot drift apart.
 */
const SKILLS_GUEST_ROOT = "/skills";

/** The authenticated, authorized caller of one request. */
interface Actor {
  readonly login: string;
  readonly role: Role;
  readonly via: "tailscale" | "token";
}

const BASE_PROMPT = `You are an agent working inside a sandboxed Linux session.

Your workspace is ${WORK}. It is the only writable directory that persists across
restarts; /tmp is scratch and is discarded. ${SKILLS_GUEST_ROOT} is mounted read-only and
holds your skills -- you can read and run what is there, and you cannot change it.

The sandbox is a per-session mount namespace and you run as an unprivileged user.
Paths that exist on an ordinary Linux box are deliberately absent here. When a command
fails that way, say so plainly and say what you think stopped it. Do not work around it
silently and do not claim success you did not get.`;

/** Replay buffer cap, by bytes: a UI convenience, NOT the transcript. */
const HISTORY_BYTES = 2 << 20;
/** Per-frame cap on tool output, so one `cat bigfile` cannot park 128 MiB per Session. */
const FRAME_TEXT_MAX = 64 << 10;

const COOKIE = "ap_token";

const IMAGE_TYPES: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp" };

/** Upload cap. Downloads are capped by the daemon's single-read limit (64 MiB). */
const UPLOAD_MAX = 50 << 20;

/**
 * A browser-supplied path, accepted only as a normalized absolute path INSIDE /workspace.
 * Not a boundary -- the daemon resolves inside the Session's own namespace either way --
 * but uploads and downloads are a workspace feature, and the daemon's file RPCs run as
 * root in the guest, so nothing outside the workspace is offered through them.
 */
function workspacePath(raw: string | null): string | null {
  if (!raw || raw.includes("\0")) return null;
  const p = nodePath.posix.normalize(raw);
  return p.startsWith(`${WORK}/`) && p.length > WORK.length + 1 ? p : null;
}

const readBytes = (req: http.IncomingMessage, max: number): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
      size += c.length;
      if (size > max) {
        reject(new Error(`upload larger than ${max} bytes`));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });

// ---------------------------------------------------------------------------

type Models = ReturnType<typeof createModels>;
// biome-ignore lint: pi's Model is generic over the API id; the server does not care which.
type AnyModel = Model<any>;

export interface PlatformOptions {
  readonly store: StateStore;
  /** Versioned Agent configuration (control plane). */
  readonly agents: AgentStore;
  /** Per-Agent secrets, projected into that Agent's sandboxes only. */
  readonly secrets: SecretStore;
  /** Invited users and their roles (the interaction application's access model). */
  readonly users: UserStore;
  /** Transport identity, e.g. Tailscale whois. The access token always works as operator. */
  readonly resolvePeer?: PeerResolver;
  /** A running sandbox with no activity for this long is stopped (default 30 min). */
  readonly idleStopMs?: number;
  /** At most this many sandboxes run at once; the least recently used idle one makes room. */
  readonly maxRunning?: number;
  /** Sessions one person may own (the operator token is exempt). */
  readonly maxSessionsPerUser?: number;
  /** Firecracker on Linux, Docker on macOS (see sandbox.ts). */
  readonly engine: SandboxEngine;
  /** Exact IPv4 address to listen on: loopback, or a Tailscale address for remote use. */
  readonly bindHost: string;
  readonly shellPort: number;
  readonly models: Models;
  readonly resolveModel: (modelId: string) => AnyModel;
  readonly log?: (line: string) => void;
}

export interface Platform {
  readonly shellUrl: string;
  readonly loginUrl: string;
  /** `owner` is the creating actor's login; it owns the Session. */
  createSession(templateId: string, title?: string, owner?: string): Promise<SessionRecord>;
  deleteSession(id: string): Promise<void>;
  /** Stop every running sandbox idle for at least `idleMs` (the sweeper calls it; tests too). */
  sleepIdle(idleMs: number): Promise<string[]>;
  /** Stops containers and listeners; workspaces and transcripts survive. */
  close(): Promise<void>;
}

interface Loaded {
  tools: LoadedTool[];
  skills: Skill[];
  diagnostics: Array<{ kind: "tool" | "skill"; path: string; message: string }>;
}

/**
 * A Session's compute: the sandbox, the tools bound to it and the harness. Disposable --
 * stopped when idle and rebuilt on demand from the durable workspace and transcript
 * (core-principles §8: HOT -> WARM is the cost model, the VM is never the source of truth).
 */
interface Compute {
  readonly template: AgentTemplate;
  readonly env: VsockExecutionEnv;
  readonly harness: AgentHarness;
  /** Per Session, never shared: every tool object closes over ONE sandbox's env. */
  readonly builtinTools: ReturnType<typeof createSkeletonTools>;
  readonly builtinNames: string[];
  readonly model: AnyModel;
  readonly bootHealth: Awaited<ReturnType<VsockExecutionEnv["health"]>>;
  loaded: Loaded;
}

/** What outlives the compute: the record, the transcript, the pane and its listeners. */
interface Slot {
  readonly record: SessionRecord;
  readonly session: Session<JsonlSessionMetadata>;
  readonly clients: Set<http.ServerResponse>;
  readonly history: string[];
  server: http.Server | null;
  historySize: number;
  /** The replay buffer dropped its oldest frames; the pane offers the full history. */
  truncated: boolean;
  /** Admission control: a server-side flag, NOT `harness.phase` (which goes idle early). */
  busy: boolean;
  compute: Compute | null;
  starting: Promise<Compute> | null;
  lastActive: number;
}

class CapacityError extends Error {}

// ---------------------------------------------------------------------------
// Frames
// ---------------------------------------------------------------------------

function pushFrame(slot: Slot, type: string, data: unknown): string | null {
  let frame: string;
  try {
    frame = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
  } catch {
    return null;
  }
  slot.history.push(frame);
  slot.historySize += frame.length;
  while (slot.historySize > HISTORY_BYTES && slot.history.length > 1) {
    slot.historySize -= slot.history.shift()!.length;
    slot.truncated = true;
  }
  return frame;
}

/** Rules 1 and 2: never throw out of here, never await a socket. */
function broadcast(slot: Slot, type: string, data: unknown): void {
  const frame = pushFrame(slot, type, data);
  if (frame === null) return;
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

/** Tool outputs in a full-history download get the same cap as live frames. */
function capFrameData(data: unknown): unknown {
  const d = data as { output?: unknown };
  return typeof d?.output === "string" ? { ...d, output: capText(d.output) } : data;
}

const capText = (s: string): string => (s.length > FRAME_TEXT_MAX ? `${s.slice(0, FRAME_TEXT_MAX)}\n… truncated` : s);

function contentText(content: unknown): string {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((c: { type?: string; text?: string }) => (c.type === "text" ? (c.text ?? "") : `[${c.type ?? "?"}]`))
    .join("\n");
}

/**
 * Rebuild the pane's replay buffer from the durable transcript, so a restarted server
 * shows the conversation so far. Emits the same frames the live listener would have.
 */
async function replayTranscript(slot: Slot): Promise<void> {
  for (const [type, data] of await transcriptFrames(slot.session)) pushFrame(slot, type, data);
}

/**
 * The pane frames for a whole transcript. The full branch, not `buildContext()`: after a
 * compaction the model sees a summary, but people must still see what was said, and by whom.
 */
async function transcriptFrames(session: Session<JsonlSessionMetadata>): Promise<Array<[string, unknown]>> {
  const frames: Array<[string, unknown]> = [];
  const pushFrame = (_: unknown, type: string, data: unknown) => void frames.push([type, data]);
  const slot = null;
  const entries = await session.getBranch();
  let actor: string | undefined;
  let shown = 0;
  for (const entry of entries as unknown as Array<Record<string, unknown>>) {
    if (entry.type === "custom" && entry.customType === "actor") {
      actor = (entry.data as { login?: string } | undefined)?.login;
      continue;
    }
    if (entry.type === "compaction") {
      pushFrame(slot, "note", { text: "earlier turns were summarized for the model to fit its context window" });
      continue;
    }
    if (entry.type !== "message") continue;
    const m = entry.message as Record<string, unknown>;
    shown++;
    if (m.role === "user") {
      pushFrame(slot, "user", { text: contentText(m.content), actor });
      actor = undefined;
    } else if (m.role === "assistant") {
      pushFrame(slot, "message_start", { role: "assistant" });
      for (const c of (m.content as Array<Record<string, unknown>>) ?? []) {
        if (c.type === "thinking" && typeof c.thinking === "string" && c.thinking) {
          pushFrame(slot, "thinking", { text: c.thinking });
        } else if (c.type === "text" && typeof c.text === "string" && c.text) {
          pushFrame(slot, "delta", { text: c.text });
        } else if (c.type === "toolCall") {
          pushFrame(slot, "tool_start", { id: c.id, name: c.name, args: c.arguments });
        }
      }
      pushFrame(slot, "message_end", {
        role: "assistant",
        stopReason: m.stopReason,
        errorMessage: m.errorMessage,
        usage: m.usage,
      });
    } else if (m.role === "toolResult") {
      pushFrame(slot, "tool_end", {
        id: m.toolCallId,
        name: m.toolName,
        isError: m.isError,
        output: capText(contentText(m.content)),
      });
    }
  }
  if (shown > 0) pushFrame(slot, "note", { text: "restored from the durable transcript" });
  return frames;
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

const send = (res: http.ServerResponse, code: number, body: unknown): void => {
  res.writeHead(code, { "content-type": "application/json", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
};

const readBody = (req: http.IncomingMessage): Promise<string> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
      size += c.length;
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
 * Serve a page with a per-response script nonce. `'unsafe-inline'` is allowed for STYLES
 * only; a nonce authorizes the page's own single inline script and leaves inline event
 * handler attributes blocked.
 */
async function servePage(res: http.ServerResponse, file: string, extra: string, img = "'none'"): Promise<void> {
  const nonce = crypto.randomBytes(16).toString("base64");
  const raw = await fs.readFile(nodePath.join(HERE, file), "utf8");
  const html = raw.replace("<script>", `<script nonce="${nonce}">`);
  if (html === raw) throw new Error(`${file}: no bare <script> tag to attach the CSP nonce to`);
  res.writeHead(200, {
    "content-type": "text/html; charset=utf-8",
    "cache-control": "no-store",
    "content-security-policy":
      `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; ` +
      `connect-src 'self'; img-src ${img}; base-uri 'none'; form-action 'none'; ${extra}`,
  });
  res.end(html);
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

function presentedToken(req: http.IncomingMessage): string | null {
  const auth = req.headers.authorization;
  if (auth?.startsWith("Bearer ")) return auth.slice("Bearer ".length).trim();
  for (const part of (req.headers.cookie ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === COOKIE) return v.join("=");
  }
  return null;
}

// ---------------------------------------------------------------------------

export async function startPlatform(opts: PlatformOptions): Promise<Platform> {
  const { store, bindHost, shellPort } = opts;
  const log = opts.log ?? ((line: string) => console.log(line));
  if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(bindHost)) {
    throw new Error(`bind host must be an exact IPv4 literal, got ${JSON.stringify(bindHost)}`);
  }
  const { engine } = opts;
  engine.assertReady();

  const hostFs = new HostTranscriptFs(store.transcriptDir());
  const { agents } = opts;
  /** The Agent's current version, or undefined if it is gone or unusable. */
  const agentOf = (id: string): AgentTemplate | undefined => {
    try {
      return agents.current(id);
    } catch {
      return undefined;
    }
  };
  const slots = new Map<string, Slot>();
  const failures = new Map<string, string>();

  // Loopback may be reached as 127.0.0.1 or localhost; any other bind has one name.
  const hostNames = bindHost === "127.0.0.1" ? ["127.0.0.1", "localhost"] : [bindHost];
  const originsFor = (port: number): string[] => hostNames.map((h) => `http://${h}:${port}`);
  const originAllowed = (req: http.IncomingMessage, port: number): boolean => {
    const origin = req.headers.origin;
    // curl sends no Origin; it still had to present the token to get here.
    return origin === undefined || originsFor(port).includes(origin);
  };
  /**
   * Authentication, then membership. The token is the operator's break-glass admin; every
   * other caller must be a transport-authenticated login that an admin has invited.
   */
  const identify = async (req: http.IncomingMessage): Promise<{ actor: Actor } | { status: 401 } | { status: 403; login: string }> => {
    const t = presentedToken(req);
    if (t !== null && safeEqual(t, store.accessToken)) return { actor: { login: TOKEN_OPERATOR, role: "admin", via: "token" } };
    const peer = opts.resolvePeer ? await opts.resolvePeer(req) : null;
    if (!peer) return { status: 401 };
    const user = opts.users.get(peer.login);
    if (!user) return { status: 403, login: peer.login };
    return { actor: { login: user.login, role: user.role, via: peer.via } };
  };
  /** Members own their Sessions; admins may act on every Session. */
  const canUseSession = (a: Actor, r: SessionRecord) => a.role === "admin" || r.actorId === a.login;
  /** An Agent's access list is an explicit rule; nothing on it means admins only. */
  const canUseAgent = (a: Actor, t: AgentTemplate) => a.role === "admin" || t.access.includes("*") || t.access.includes(a.login);

  // Create/delete/boot are serialized: port allocation and the registry file assume it.
  let chain: Promise<unknown> = Promise.resolve();
  const serialize = <T>(fn: () => Promise<T>): Promise<T> => {
    const next = chain.then(fn, fn);
    chain = next.catch(() => {});
    return next;
  };

  // -------------------------------------------------------------------------
  // Slots
  // -------------------------------------------------------------------------

  async function loadControlPlane(template: AgentTemplate, sandbox: VsockExecutionEnv, builtinNames: string[]): Promise<Loaded> {
    const diagnostics: Loaded["diagnostics"] = [];
    // Manifests are read from the HOST by the runtime; each tool's execute() is bound to
    // the SANDBOX env. Definition and execution live on opposite sides of the wire.
    const t = await loadManifestTools(template.toolsDir, sandbox, builtinNames);
    for (const d of t.diagnostics) diagnostics.push({ kind: "tool", ...d });
    // Skills load through a read-only host env that SPEAKS GUEST PATHS. Passing `sandbox`
    // here would compile, work, and read authority-adjacent data from inside the sandbox.
    const cpEnv = new ControlPlaneEnv({ hostDir: template.skillsDir, guestRoot: SKILLS_GUEST_ROOT });
    const s = await loadSkills(cpEnv, [SKILLS_GUEST_ROOT]);
    for (const d of s.diagnostics) diagnostics.push({ kind: "skill", path: d.path, message: `${d.code}: ${d.message}` });
    return { tools: t.tools, skills: s.skills, diagnostics };
  }

  /** The persistent half of a Session: transcript, replay buffer, no sandbox yet. */
  async function createSlot(record: SessionRecord): Promise<Slot> {
    const session = await openTranscript(hostFs, store.transcriptPath(record.id), {
      sessionId: record.id,
      templateId: record.templateId,
      actorId: record.actorId,
      cwd: WORK,
    });
    const slot: Slot = {
      record,
      session,
      clients: new Set(),
      history: [],
      server: null,
      historySize: 0,
      truncated: false,
      busy: false,
      compute: null,
      starting: null,
      lastActive: Date.now(),
    };
    await replayTranscript(slot);
    return slot;
  }

  /**
   * The daemon consumes its token file BEFORE its gRPC listener is up, so "token gone" is
   * proof of authentication, not of readiness. Measured: the second of two back-to-back
   * Sessions was refused on its first health call. Retry briefly instead of sleeping.
   */
  async function waitHealthy(env: VsockExecutionEnv, timeoutMs = 15_000): Promise<Awaited<ReturnType<VsockExecutionEnv["health"]>>> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      try {
        return await env.health();
      } catch (e) {
        if (Date.now() > deadline) throw e;
        await new Promise((r) => setTimeout(r, 150));
      }
    }
  }

  /** Boot the sandbox and build the harness on the Session's existing transcript. */
  async function startCompute(slot: Slot): Promise<Compute> {
    const record = slot.record;
    const template = agents.current(record.templateId);
    if (!template) throw new Error(`Agent ${JSON.stringify(record.templateId)} no longer exists`);
    const token = deriveToken(store.tokenSeed, record.id);
    await engine.start({
      sessionId: record.id,
      daemonPort: record.daemonPort,
      skillsDir: template.skillsDir,
      token,
      // Live: an edited allowlist applies to the next connection.
      egressAllow: () => agentOf(record.templateId)?.egress ?? [],
      // Fixed per start, like the kit: a changed setting or secret applies from the next start.
      agentConfig: {
        env: { ...template.settings.env, ...opts.secrets.projected(template.id) },
        files: template.settings.files,
      },
      inject: opts.secrets.injections(template.id),
      // Live on the host side (a removed endpoint is refused at once); the guest's
      // listeners and names come from the list as it was at this start.
      endpoints: () => agentOf(record.templateId)?.endpoints ?? [],
    });
    const env = new VsockExecutionEnv({ transport: engine.transportFor(record.id, record.daemonPort), cwd: WORK, token });
    try {
      const bootHealth = await waitHealthy(env);
      const builtinTools = createSkeletonTools(env);
      const builtinNames = builtinTools.map((t) => t.name);
      const loaded = await loadControlPlane(template, env, builtinNames);
      const probe = await env.fileInfo(SKILLS_GUEST_ROOT);
      if (!probe.ok || probe.value.kind !== "directory") {
        loaded.diagnostics.push({
          kind: "skill",
          path: SKILLS_GUEST_ROOT,
          message: `not a directory in the guest, but ${loaded.skills.length} skill(s) were loaded`,
        });
      }
      const model = opts.resolveModel(template.model);
      const injectedHosts = [...new Set(opts.secrets.injections(template.id).map((x) => x.host))];
      const injectNote = injectedHosts.length && engine.name === "firecracker"
        ? `Requests to ${injectedHosts.join(", ")} are authenticated by the platform's proxy automatically; ` +
          "you never see or need those credentials, so do not look for or ask about them."
        : "";
      const endpointsNote = endpointNote(endpointPlan(template.endpoints), engine.brokersEndpoints);
      // Prompt and egress are read live each turn; kit, model and effort are fixed per start.
      const live = (): AgentTemplate => agentOf(record.templateId) ?? template;
      const harness = new AgentHarness({
        models: opts.models,
        env,
        session: slot.session,
        model,
        thinkingLevel: template.effort,
        tools: [...builtinTools, ...loaded.tools.map((t) => t.tool)],
        resources: { skills: loaded.skills },
        // The CALLBACK form, re-invoked every turn, so the skill list stays current after reload.
        systemPrompt: ({ resources }) =>
          [BASE_PROMPT, engine.networkNote(live().egress), endpointsNote, injectNote, live().prompt, formatSkillsForSystemPrompt(resources.skills ?? [])]
            .filter(Boolean)
            .join("\n\n"),
      });
      // Exactly one construction path, and it always installs the policy. The separation
      // between Sessions is N namespaces, never this path rule.
      installPathPolicy(harness, { roots: [WORK, SKILLS_GUEST_ROOT], cwd: WORK });
      installRedaction(harness, template.id);
      subscribe(slot, harness);
      return { template, env, harness, builtinTools, builtinNames, model, bootHealth, loaded };
    } catch (e) {
      await env.cleanup().catch(() => {});
      await engine.stop(record.id).catch(() => {});
      throw e;
    }
  }

  /**
   * Secret values never reach the model, the transcript or the browser through tool output.
   * The patched result is what pi records and what tool_execution_end carries. Hygiene only
   * (secrets.ts): the Agent's code holds the values and can always encode them.
   */
  function installRedaction(harness: AgentHarness, agentId: string): void {
    harness.on("tool_result", (e) => {
      const redactText = (t: string): string => opts.secrets.redact(agentId, t);
      let changed = false;
      const content = e.content.map((c) => {
        if (c.type !== "text") return c;
        const text = redactText(c.text);
        if (text === c.text) return c;
        changed = true;
        return { ...c, text };
      });
      let details = e.details;
      if (details !== undefined) {
        const raw = JSON.stringify(details);
        const clean = raw === undefined ? raw : redactText(raw);
        if (clean !== raw) {
          changed = true;
          try {
            details = JSON.parse(clean!) as unknown;
          } catch {
            details = {}; // a redaction that broke the JSON loses the details, not the secret
          }
        }
      }
      // undefined when nothing matched: emitHook is last-non-undefined-wins.
      return changed ? { content, details } : undefined;
    });
  }

  function subscribe(slot: Slot, harness: AgentHarness): void {
    harness.subscribe((event) => {
      try {
        switch (event.type) {
          case "agent_start":
            broadcast(slot, "run", { state: "start" });
            break;
          case "agent_end":
            broadcast(slot, "run", { state: "end" });
            break;
          case "message_start":
            broadcast(slot, "message_start", { role: (event.message as { role?: string }).role ?? "assistant" });
            break;
          case "message_update": {
            const e = event.assistantMessageEvent as { type: string; delta?: string };
            if (e.type === "text_delta" && e.delta) broadcast(slot, "delta", { text: e.delta });
            else if (e.type === "thinking_delta" && e.delta) broadcast(slot, "thinking", { text: e.delta });
            break;
          }
          case "message_end": {
            const m = event.message as { role?: string; stopReason?: string; errorMessage?: string; usage?: unknown };
            broadcast(slot, "message_end", {
              role: m.role ?? "assistant",
              stopReason: m.stopReason,
              errorMessage: m.errorMessage,
              usage: m.usage,
            });
            break;
          }
          case "tool_execution_start":
            broadcast(slot, "tool_start", { id: event.toolCallId, name: event.toolName, args: event.args });
            break;
          case "tool_execution_end": {
            const r = event.result as { content?: unknown } | undefined;
            broadcast(slot, "tool_end", {
              id: event.toolCallId,
              name: event.toolName,
              isError: event.isError,
              output: capText(contentText(r?.content)),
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
  }

  const idleStopMs = opts.idleStopMs ?? 30 * 60_000;
  const maxRunning = opts.maxRunning ?? 20;

  async function teardownCompute(id: string, c: Compute): Promise<void> {
    await c.harness.abort().catch(() => {});
    await c.env.cleanup().catch(() => {});
    await engine.stop(id).catch(() => {});
  }

  /** Stop a Session's sandbox unless it is mid-turn; the workspace and transcript stay. */
  async function sleep(slot: Slot, reason: string): Promise<boolean> {
    const c = slot.compute;
    if (!c || slot.busy || slot.starting) return false;
    slot.compute = null;
    broadcast(slot, "note", { text: `sandbox stopped (${reason}); it starts again on your next message` });
    broadcast(slot, "sandbox", { running: false });
    await teardownCompute(slot.record.id, c);
    log(`  session ${slot.record.id} sandbox stopped (${reason})`);
    return true;
  }

  /**
   * Make room for one more running sandbox. Synchronous up to the teardown, so two wakes
   * racing each other cannot both see a free place: the victim is detached before any await.
   */
  function makeRoom(self: Slot): Array<[string, Compute]> {
    const others = [...slots.values()].filter((s) => s !== self);
    let running = others.filter((s) => s.compute || s.starting).length;
    const victims: Array<[string, Compute]> = [];
    while (running >= maxRunning) {
      const idle = others
        .filter((s) => s.compute && !s.busy && !s.starting)
        .sort((a, b) => a.lastActive - b.lastActive)[0];
      if (!idle) throw new CapacityError(`all ${maxRunning} sandboxes are busy; try again shortly`);
      victims.push([idle.record.id, idle.compute!]);
      idle.compute = null;
      broadcast(idle, "note", { text: "sandbox stopped to make room for another session; it starts again on your next message" });
      broadcast(idle, "sandbox", { running: false });
      running--;
    }
    return victims;
  }

  /** The Session's compute, started on demand. Concurrent callers share one start. */
  function wake(slot: Slot): Promise<Compute> {
    slot.lastActive = Date.now();
    if (slot.compute) return Promise.resolve(slot.compute);
    if (!slot.starting) {
      const victims = makeRoom(slot); // throws CapacityError before anything is reserved
      slot.starting = (async () => {
        await Promise.all(victims.map(([id, c]) => teardownCompute(id, c)));
        const c = await startCompute(slot);
        slot.compute = c;
        broadcast(slot, "sandbox", { running: true });
        log(`  session ${slot.record.id} sandbox started`);
        return c;
      })().finally(() => {
        slot.starting = null;
      });
    }
    return slot.starting;
  }

  /**
   * Keep the model's context inside its window. Before and after every turn, if the
   * context (the larger of the provider-reported usage and pi's estimate) is within
   * `reserveTokens` of the window, older turns are summarized by the model and recent ones
   * kept verbatim. Without this a long Session eventually fails every turn with a
   * context-length error. The full transcript is kept either way.
   *
   * Not `harness.compact()`: it hard-codes pi's settings, whose cut point counts ~4
   * characters per token. Real usage can be far denser (Chinese is ~1 token per character),
   * and then the cut point keeps everything -- measured: two "compactions" that each called
   * the model and freed nothing. The keep-recent budget is scaled by the measured
   * usage/estimate ratio, and nothing is summarized unless something would be cut.
   */
  async function maybeCompact(slot: Slot, c: Compute): Promise<void> {
    const entries = await slot.session.getBranch();
    const ctx = await slot.session.buildContext();
    const estimated = estimateContextTokens(ctx.messages).tokens;
    const usage = getLastAssistantUsage(entries);
    const reported = usage ? calculateContextTokens(usage) : 0;
    const tokens = Math.max(estimated, reported);
    if (!shouldCompact(tokens, c.model.contextWindow, DEFAULT_COMPACTION_SETTINGS)) return;

    const ratio = estimated > 0 && reported > estimated ? reported / estimated : 1;
    const settings = {
      ...DEFAULT_COMPACTION_SETTINGS,
      keepRecentTokens: Math.max(2_000, Math.floor(DEFAULT_COMPACTION_SETTINGS.keepRecentTokens / ratio)),
    };
    const prep = prepareCompaction(entries, settings);
    if (!prep.ok || !prep.value || (prep.value.messagesToSummarize.length === 0 && prep.value.turnPrefixMessages.length === 0)) {
      broadcast(slot, "note", {
        text: `the conversation is near the model's context window (~${tokens} of ${c.model.contextWindow} tokens) and nothing older can be summarized; consider starting a new session`,
      });
      return;
    }
    broadcast(slot, "note", { text: `compacting the conversation (~${tokens} of ${c.model.contextWindow} tokens)…` });
    try {
      const r = await summarizeHistory(prep.value, opts.models, c.model, undefined, undefined, c.template.effort);
      if (!r.ok) throw r.error;
      await slot.session.appendCompaction(r.value.summary, r.value.firstKeptEntryId, r.value.tokensBefore, r.value.details, false);
      broadcast(slot, "note", {
        text: `earlier turns were summarized (${prep.value.messagesToSummarize.length} messages); the full history stays in the transcript`,
      });
      log(`  session ${slot.record.id} compacted ~${tokens} tokens (ratio ${ratio.toFixed(2)})`);
    } catch (e) {
      broadcast(slot, "note", { text: `compaction failed: ${e instanceof Error ? e.message : String(e)}` });
    }
  }

  /** `wake`, answering 503/500 itself when the sandbox cannot be had. */
  async function wakeFor(slot: Slot, res: http.ServerResponse): Promise<Compute | null> {
    try {
      return await wake(slot);
    } catch (e) {
      send(res, e instanceof CapacityError ? 503 : 500, { error: e instanceof Error ? e.message : String(e) });
      return null;
    }
  }

  async function slotState(slot: Slot): Promise<unknown> {
    const c = slot.compute;
    const t = c?.template ?? agentOf(slot.record.templateId);
    return {
      agent: slot.record.templateId,
      label: slot.record.title,
      session: slot.record.id,
      actorId: slot.record.actorId,
      busy: slot.busy,
      running: c !== null,
      live: c ? await c.env.health().then(() => true, () => false) : false,
      model: c?.model.id ?? t?.model ?? null,
      effort: t?.effort ?? null,
      agentVersion: c?.template.version ?? null,
      agentCurrentVersion: agentOf(slot.record.templateId)?.version ?? null,
      transport: engine.transportFor(slot.record.id, slot.record.daemonPort),
      engine: engine.name,
      health: c?.bootHealth ?? null,
      workspace: WORK,
      skillsRoot: SKILLS_GUEST_ROOT,
      toolsDir: t ? nodePath.relative(SKELETON, t.toolsDir) : null,
      skillsDir: t ? nodePath.relative(SKELETON, t.skillsDir) : null,
      tools: c
        ? [
            ...c.builtinTools.map((x) => ({ name: x.name, description: x.description, source: "built-in (tools.ts)", binding: "TypeScript" })),
            ...c.loaded.tools.map((x) => ({
              name: x.manifest.name,
              description: x.manifest.description,
              source: nodePath.relative(SKELETON, x.sourcePath),
              binding: x.binding,
            })),
          ]
        : [],
      skills: c ? c.loaded.skills.map((x) => ({ name: x.name, description: x.description, filePath: x.filePath, bytes: x.content.length })) : [],
      diagnostics: c ? c.loaded.diagnostics : [],
    };
  }

  // -------------------------------------------------------------------------
  // A pane. Every route reaches its sandbox through `slot` and nothing else.
  // -------------------------------------------------------------------------

  const slotRoutes = async (slot: Slot, req: http.IncomingMessage, res: http.ServerResponse, url: URL, actor: Actor): Promise<void> => {
    if (!canUseSession(actor, slot.record)) {
      send(res, 403, { error: "this Session belongs to someone else" });
      return;
    }
    if (req.method === "GET" && url.pathname === "/") {
      // Only our own shell may frame a pane; `frame-ancestors` does not fall back to default-src.
      // img-src 'self': charts from this Session's own workspace (via /image), nothing else.
      await servePage(res, "ui.html", `frame-ancestors ${originsFor(shellPort).join(" ")}`, "'self'");
      return;
    }
    if (req.method === "GET" && url.pathname === "/state") {
      send(res, 200, await slotState(slot));
      return;
    }
    if (req.method === "GET" && url.pathname === "/events") {
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store", connection: "keep-alive" });
      res.write(": connected\n\n");
      // Replay before registering, so a live frame cannot overtake the history it follows.
      if (slot.truncated) res.write(`event: truncated\ndata: {}\n\n`);
      for (const frame of slot.history) res.write(frame);
      if (slot.busy) res.write(`event: run\ndata: {"state":"start"}\n\n`);
      slot.clients.add(res);
      req.on("close", () => slot.clients.delete(res));
      return;
    }
    // Everything, from the durable transcript (the live buffer keeps only the newest 2 MiB).
    if (req.method === "GET" && url.pathname === "/history") {
      send(res, 200, (await transcriptFrames(slot.session)).map(([type, data]) => ({ type, data: capFrameData(data) })));
      return;
    }
    // The workspace as the GUEST sees it, over the wire -- not a host directory.
    if (req.method === "GET" && url.pathname === "/fs") {
      const p = url.searchParams.get("path") ?? WORK;
      // Never wakes: every open pane lists its workspace on load, and waking all of them
      // would start every sandbox the moment someone opens the page.
      if (!slot.compute) {
        send(res, 200, { path: p, asleep: true, entries: [] });
        return;
      }
      slot.lastActive = Date.now();
      const r = await slot.compute.env.listDir(p);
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
      const p = url.searchParams.get("path") ?? "";
      const c = await wakeFor(slot, res);
      if (!c) return;
      const r = await c.env.readTextLines(p, { maxLines: 400 });
      send(res, 200, r.ok ? { path: p, text: r.value.join("\n") } : { path: p, error: `${r.error.code}: ${r.error.message}` });
      return;
    }

    // Raster images from the workspace, inline in the chat. SVG is excluded on purpose: it can
    // carry script, and these bytes are written by the sandbox.
    if (req.method === "GET" && url.pathname === "/image") {
      const p = workspacePath(url.searchParams.get("path"));
      const type = p ? IMAGE_TYPES[nodePath.posix.extname(p).toLowerCase()] : undefined;
      if (!p || !type) {
        send(res, 415, { error: "only .png, .jpg, .gif and .webp files inside /workspace" });
        return;
      }
      const c = await wakeFor(slot, res);
      if (!c) return;
      const r = await c.env.readBinaryFile(p);
      if (!r.ok) {
        send(res, r.error.code === "not_found" ? 404 : 400, { error: `${r.error.code}: ${r.error.message}` });
        return;
      }
      res.writeHead(200, {
        "content-type": type,
        "content-length": String(r.value.byteLength),
        "x-content-type-options": "nosniff",
        "content-security-policy": "default-src 'none'",
        "cache-control": "no-store",
      });
      res.end(Buffer.from(r.value));
      return;
    }

    if (req.method === "GET" && url.pathname === "/download") {
      const p = workspacePath(url.searchParams.get("path"));
      if (!p) {
        send(res, 400, { error: "path must be a file inside /workspace" });
        return;
      }
      const c = await wakeFor(slot, res);
      if (!c) return;
      const r = await c.env.readBinaryFile(p);
      if (!r.ok) {
        send(res, r.error.code === "not_found" ? 404 : 400, { error: `${r.error.code}: ${r.error.message}` });
        return;
      }
      res.writeHead(200, {
        "content-type": "application/octet-stream",
        "content-disposition": `attachment; filename*=UTF-8''${encodeURIComponent(nodePath.posix.basename(p))}`,
        "content-length": String(r.value.byteLength),
        "x-content-type-options": "nosniff",
        "cache-control": "no-store",
      });
      res.end(Buffer.from(r.value));
      return;
    }

    if (req.method !== "GET" && !originAllowed(req, slot.record.webPort)) {
      send(res, 403, { error: `cross-origin request from ${req.headers.origin} refused` });
      return;
    }
    if (req.method === "POST" && url.pathname === "/wake") {
      if (!(await wakeFor(slot, res))) return;
      send(res, 200, await slotState(slot));
      return;
    }
    if (req.method === "POST" && url.pathname === "/reload") {
      if (slot.busy) {
        send(res, 409, { error: "a turn is already running; reload lands at a round boundary" });
        return;
      }
      const c = await wakeFor(slot, res);
      if (!c) return;
      const next = await loadControlPlane(c.template, c.env, c.builtinNames);
      const nextTools = [...c.builtinTools, ...next.tools.map((t) => t.tool)];
      // The second argument is the whole feature: without it the stale active list is kept.
      await c.harness.setTools(nextTools, nextTools.map((t) => t.name));
      await c.harness.setResources({ ...c.harness.getResources(), skills: next.skills });
      c.loaded = next;
      broadcast(slot, "reloaded", { tools: next.tools.length, skills: next.skills.length });
      send(res, 200, await slotState(slot));
      return;
    }
    if (req.method === "POST" && url.pathname === "/upload") {
      const p = workspacePath(url.searchParams.get("path"));
      if (!p) {
        send(res, 400, { error: "path must be a file inside /workspace" });
        return;
      }
      let bytes: Buffer;
      try {
        bytes = await readBytes(req, UPLOAD_MAX);
      } catch (e) {
        send(res, 413, { error: e instanceof Error ? e.message : String(e) });
        return;
      }
      const c = await wakeFor(slot, res);
      if (!c) return;
      const w = await c.env.writeFile(p, bytes);
      if (!w.ok) {
        send(res, 400, { error: `${w.error.code}: ${w.error.message}` });
        return;
      }
      send(res, 200, { path: p, bytes: bytes.length });
      return;
    }
    if (req.method === "POST" && url.pathname === "/abort") {
      await slot.compute?.harness.abort();
      send(res, 200, { ok: true });
      return;
    }
    if (req.method === "POST" && url.pathname === "/prompt") {
      let text: string;
      try {
        text = (JSON.parse(await readBody(req)) as { text?: string }).text ?? "";
      } catch {
        send(res, 400, { error: 'body must be JSON of the form {"text": "..."}' });
        return;
      }
      if (!text.trim()) {
        send(res, 400, { error: "empty prompt" });
        return;
      }
      if (slot.busy) {
        send(res, 409, { error: "a turn is already running" });
        return;
      }
      // Reserve the turn first, so a sleeping sandbox cannot be chosen as a victim while it wakes.
      slot.busy = true;
      // Show the message at once; a sleeping sandbox takes a few seconds to start.
      broadcast(slot, "user", { text, actor: actor.login });
      broadcast(slot, "run", { state: "start" });
      if (!slot.compute) broadcast(slot, "note", { text: "starting the sandbox…" });
      let c: Compute;
      try {
        c = await wake(slot);
      } catch (e) {
        slot.busy = false;
        const msg = e instanceof Error ? e.message : String(e);
        broadcast(slot, "failed", { error: msg });
        broadcast(slot, "idle", {});
        send(res, e instanceof CapacityError ? 503 : 500, { error: msg });
        return;
      }
      // 202 at once: the turn must not be tied to a browser socket, and events stream anyway.
      send(res, 202, { accepted: true });
      // Attribution precedes the turn (core-principles §9): who asked is in the transcript
      // before anything the model does in response.
      void maybeCompact(slot, c)
        .then(() => slot.session.appendCustomEntry("actor", { login: actor.login, via: actor.via, at: new Date().toISOString() }))
        .then(() => c.harness.prompt(text))
        // Still busy while compacting: no new turn may start on a half-rewritten context.
        .then(() => maybeCompact(slot, c))
        .catch((e: unknown) => broadcast(slot, "failed", { error: e instanceof Error ? e.message : String(e) }))
        .finally(() => {
          slot.busy = false;
          slot.lastActive = Date.now();
          broadcast(slot, "idle", {});
        });
      return;
    }
    send(res, 404, { error: "not found" });
  };

  // -------------------------------------------------------------------------
  // The shell: Session list and management. It owns no agent.
  // -------------------------------------------------------------------------

  const listSessions = (actor: Actor) =>
    store.sessions().filter((r) => canUseSession(actor, r)).map((r) => {
      const slot = slots.get(r.id);
      const template = agentOf(r.templateId);
      return {
        id: r.id,
        title: r.title,
        templateId: r.templateId,
        templateLabel: template?.label ?? r.templateId,
        owner: r.actorId,
        port: r.webPort,
        createdAt: r.createdAt,
        busy: slot?.busy ?? false,
        running: slot?.compute != null,
        model: slot?.compute?.model.id ?? template?.model ?? null,
        engine: engine.name,
        error: slot ? null : (failures.get(r.id) ?? "starting"),
      };
    });

  const shellRoutes = async (req: http.IncomingMessage, res: http.ServerResponse, url: URL, actor: Actor): Promise<void> => {
    if (req.method === "GET" && url.pathname === "/") {
      // Any port on our own host name(s), not the Sessions that exist now: the page creates
      // Sessions without reloading (a load-time list blocked every new pane -- caught in a
      // real browser), and listing a 1000-port range would make a 50 KB header.
      await servePage(res, "fleet.html", `frame-src ${hostNames.map((h) => `http://${h}:*`).join(" ")}`);
      return;
    }
    if (req.method === "GET" && url.pathname === "/me") {
      send(res, 200, actor);
      return;
    }
    if (req.method === "GET" && url.pathname === "/sessions") {
      send(res, 200, listSessions(actor));
      return;
    }
    if (req.method === "GET" && url.pathname === "/users") {
      if (actor.role !== "admin") {
        send(res, 403, { error: "admins only" });
        return;
      }
      send(res, 200, opts.users.list());
      return;
    }
    if (req.method === "GET" && url.pathname === "/agents") {
      const inUse = new Map<string, number>();
      for (const r of store.sessions()) inUse.set(r.templateId, (inUse.get(r.templateId) ?? 0) + 1);
      send(res, 200, {
        agents: agents
          .list()
          .filter((a) => {
            const t = agentOf(a.id);
            return t !== undefined && canUseAgent(actor, t);
          })
          .map((a) => {
            const { settings, ...rest } = a.current;
            const base = { ...rest, id: a.id, versions: a.versions, sessions: inUse.get(a.id) ?? 0 };
            // Tool settings and secret names are the admin's business, not every member's.
            return actor.role === "admin" ? { ...base, settings, secrets: opts.secrets.names(a.id) } : base;
          }),
        canEdit: actor.role === "admin",
        kits: agents.kits.map((k) => k.name),
        models: agents.models,
        efforts: EFFORTS,
      });
      return;
    }
    if (req.method !== "GET" && !originAllowed(req, shellPort)) {
      send(res, 403, { error: `cross-origin request from ${req.headers.origin} refused` });
      return;
    }
    if (req.method === "POST" && url.pathname === "/sessions") {
      let body: { templateId?: unknown; title?: unknown };
      try {
        body = JSON.parse(await readBody(req)) as typeof body;
      } catch {
        send(res, 400, { error: 'body must be JSON of the form {"templateId": "..."}' });
        return;
      }
      const t = typeof body.templateId === "string" ? agentOf(body.templateId) : undefined;
      if (!t) {
        send(res, 400, { error: "unknown Agent" });
        return;
      }
      if (!canUseAgent(actor, t)) {
        send(res, 403, { error: `you are not allowed to use Agent ${t.label}` });
        return;
      }
      const cap = opts.maxSessionsPerUser ?? 10;
      if (actor.via !== "token" && store.sessions().filter((r) => r.actorId === actor.login).length >= cap) {
        send(res, 429, { error: `you already have ${cap} sessions; delete one first` });
        return;
      }
      const title = typeof body.title === "string" && body.title.trim() ? body.title.trim().slice(0, 80) : undefined;
      const record = await platform.createSession(t.id, title, actor.login);
      send(res, 201, listSessions(actor).find((s) => s.id === record.id));
      return;
    }
    const agentPath = /^\/agents\/([^/]+)$/.exec(url.pathname);
    const secretPath = /^\/agents\/([^/]+)\/secrets\/([^/]+)$/.exec(url.pathname);
    const userPath = /^\/users\/([^/]+)$/.exec(url.pathname);
    if ((url.pathname === "/agents" || url.pathname.startsWith("/agents/") || url.pathname.startsWith("/users")) && actor.role !== "admin") {
      send(res, 403, { error: "admins only" });
      return;
    }
    if (req.method === "POST" && url.pathname === "/users") {
      let body: { login?: unknown; role?: unknown };
      try {
        body = JSON.parse(await readBody(req)) as typeof body;
      } catch {
        send(res, 400, { error: "body must be JSON" });
        return;
      }
      try {
        send(res, 201, await opts.users.add(String(body.login ?? ""), body.role as Role, actor.login));
      } catch (e) {
        if (!(e instanceof UserError)) throw e;
        send(res, 400, { error: e.message });
      }
      return;
    }
    if (req.method === "DELETE" && userPath) {
      try {
        await opts.users.remove(decodeURIComponent(userPath[1]!));
        send(res, 200, { deleted: decodeURIComponent(userPath[1]!) });
      } catch (e) {
        if (!(e instanceof UserError)) throw e;
        send(res, /^no user/.test(e.message) ? 404 : 409, { error: e.message });
      }
      return;
    }
    if ((req.method === "POST" && url.pathname === "/agents") || (req.method === "PUT" && agentPath)) {
      let body: unknown;
      try {
        body = JSON.parse(await readBody(req));
      } catch {
        send(res, 400, { error: "body must be JSON" });
        return;
      }
      try {
        const saved = agentPath ? await agents.update(decodeURIComponent(agentPath[1]!), body) : await agents.create(body);
        send(res, agentPath ? 200 : 201, { ...saved.current, id: saved.id });
      } catch (e) {
        if (!(e instanceof AgentError)) throw e;
        send(res, agentPath && /^no Agent/.test(e.message) ? 404 : 400, { error: e.message });
      }
      return;
    }
    if (secretPath && (req.method === "PUT" || req.method === "DELETE")) {
      const id = decodeURIComponent(secretPath[1]!);
      const name = decodeURIComponent(secretPath[2]!);
      if (!agentOf(id)) {
        send(res, 404, { error: `no Agent ${id}` });
        return;
      }
      try {
        if (req.method === "PUT") {
          let body: { value?: unknown; inject?: unknown };
          try {
            body = JSON.parse(await readBody(req)) as typeof body;
          } catch {
            send(res, 400, { error: 'body must be JSON of the form {"value": "...", "inject"?: {"host", "header", "prefix"?}}' });
            return;
          }
          await opts.secrets.set(id, name, body.value, body.inject);
        } else {
          await opts.secrets.remove(id, name);
        }
      } catch (e) {
        if (!(e instanceof AgentError)) throw e;
        send(res, /^no secret/.test(e.message) ? 404 : 400, { error: e.message });
        return;
      }
      log(`secret ${name} of Agent ${id} ${req.method === "PUT" ? "set" : "deleted"} by ${actor.login}`);
      send(res, 200, { secrets: opts.secrets.names(id), note: "applies to sandboxes started from now on" });
      return;
    }
    if (req.method === "DELETE" && agentPath) {
      const id = decodeURIComponent(agentPath[1]!);
      const using = store.sessions().filter((r) => r.templateId === id).length;
      if (using > 0) {
        send(res, 409, { error: `Agent ${id} still has ${using} Session(s); delete them first` });
        return;
      }
      try {
        await agents.remove(id);
        await opts.secrets.removeAgent(id);
      } catch (e) {
        if (!(e instanceof AgentError)) throw e;
        send(res, 404, { error: e.message });
        return;
      }
      send(res, 200, { deleted: id });
      return;
    }
    const del = /^\/sessions\/([^/]+)$/.exec(url.pathname);
    if (req.method === "PATCH" && del) {
      const id = decodeURIComponent(del[1]!);
      const rec = SESSION_ID_RE.test(id) ? store.get(id) : undefined;
      if (!rec) {
        send(res, 404, { error: "no such session" });
        return;
      }
      if (!canUseSession(actor, rec)) {
        send(res, 403, { error: "this Session belongs to someone else" });
        return;
      }
      let body: { title?: unknown };
      try {
        body = JSON.parse(await readBody(req)) as typeof body;
      } catch {
        send(res, 400, { error: "body must be JSON" });
        return;
      }
      const title = typeof body.title === "string" ? body.title.trim() : "";
      if (!title || title.length > 80) {
        send(res, 400, { error: "title must be 1–80 characters" });
        return;
      }
      await store.retitle(id, title);
      send(res, 200, listSessions(actor).find((x) => x.id === id));
      return;
    }
    if (req.method === "DELETE" && del) {
      const id = decodeURIComponent(del[1]!);
      const rec = SESSION_ID_RE.test(id) ? store.get(id) : undefined;
      if (!rec) {
        send(res, 404, { error: "no such session" });
        return;
      }
      if (!canUseSession(actor, rec)) {
        send(res, 403, { error: "this Session belongs to someone else" });
        return;
      }
      await platform.deleteSession(id);
      send(res, 200, { deleted: id });
      return;
    }
    send(res, 404, { error: "not found" });
  };

  // -------------------------------------------------------------------------
  // Listeners
  // -------------------------------------------------------------------------

  const listen = (
    port: number,
    route: (req: http.IncomingMessage, res: http.ServerResponse, url: URL, actor: Actor) => Promise<void>,
  ) =>
    new Promise<http.Server>((resolve, reject) => {
      const srv = http.createServer((req, res) => {
        void (async () => {
          const url = new URL(req.url ?? "/", `http://${bindHost}:${port}`);
          try {
            if (port === shellPort && req.method === "GET" && url.pathname === "/login") {
              const t = url.searchParams.get("token") ?? "";
              if (!safeEqual(t, store.accessToken)) {
                send(res, 401, { error: "invalid token" });
                return;
              }
              // Host-scoped, not port-scoped: one login covers every pane on this host.
              res.writeHead(303, {
                "set-cookie": `${COOKIE}=${store.accessToken}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000`,
                location: "/",
                "cache-control": "no-store",
              });
              res.end();
              return;
            }
            const who = await identify(req);
            if (!("actor" in who)) {
              res.writeHead(who.status, { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
              res.end(
                who.status === 403
                  ? `${who.login} has not been invited to this platform. Ask an admin to add you.\n`
                  : "Not signed in. Connect over Tailscale as an invited user, or use the operator login URL.\n",
              );
              return;
            }
            await route(req, res, url, who.actor);
          } catch (e) {
            if (!res.headersSent) send(res, 500, { error: e instanceof Error ? e.message : String(e) });
            else res.end();
          }
        })();
      });
      srv.once("error", reject);
      srv.listen(port, bindHost, () => {
        srv.off("error", reject);
        srv.on("error", (e) => log(`listener on ${port}: ${e.message}`));
        resolve(srv);
      });
    });

  /** The persistent half plus its listener. No sandbox is started here. */
  async function bringUp(record: SessionRecord): Promise<Slot> {
    const slot = await createSlot(record);
    slot.server = await listen(record.webPort, (req, res, url, actor) => slotRoutes(slot, req, res, url, actor));
    return slot;
  }

  async function tearDown(slot: Slot): Promise<void> {
    for (const c of slot.clients) c.end();
    if (slot.server) {
      slot.server.closeAllConnections();
      await new Promise<void>((r) => slot.server!.close(() => r()));
    }
    await slot.starting?.catch(() => {});
    const c = slot.compute;
    slot.compute = null;
    if (c) await teardownCompute(slot.record.id, c);
  }

  const platform: Platform = {
    shellUrl: `http://${bindHost}:${shellPort}/`,
    loginUrl: `http://${bindHost}:${shellPort}/login?token=${store.accessToken}`,

    createSession: (templateId, title, owner = TOKEN_OPERATOR) =>
      serialize(async () => {
        const template = agentOf(templateId);
        if (!template) throw new Error(`unknown Agent ${JSON.stringify(templateId)}`);
        const record: SessionRecord = {
          id: store.newSessionId(),
          templateId,
          title: title ?? template.label,
          // The creating actor owns the Session (and is the transcript's first attribution).
          actorId: owner,
          ...store.allocatePorts(),
          createdAt: new Date().toISOString(),
        };
        // Recorded first, so attribution exists before any transcript byte or container.
        await store.add(record);
        try {
          const slot = await bringUp(record);
          slots.set(record.id, slot);
          // A new Session is about to be used: start its sandbox now (and prove it works).
          await wake(slot).catch(async (e: unknown) => {
            slots.delete(record.id);
            await tearDown(slot);
            throw e;
          });
        } catch (e) {
          await engine.destroy(record.id).catch(() => {});
          await store.remove(record.id);
          throw e;
        }
        log(`  session ${record.id} (${templateId}) up on :${record.webPort}`);
        return record;
      }),

    deleteSession: (id) =>
      serialize(async () => {
        const slot = slots.get(id);
        if (slot) await tearDown(slot);
        slots.delete(id);
        failures.delete(id);
        await engine.destroy(id);
        await store.remove(id);
        log(`  session ${id} deleted`);
      }),

    sleepIdle: async (idleMs) => {
      const now = Date.now();
      const stopped: string[] = [];
      for (const slot of slots.values()) {
        if (slot.compute && now - slot.lastActive >= idleMs && (await sleep(slot, "idle"))) stopped.push(slot.record.id);
      }
      return stopped;
    },

    close: () =>
      serialize(async () => {
        clearInterval(sweeper);
        await Promise.race([
          Promise.all([...slots.values()].map(tearDown)),
          new Promise((r) => setTimeout(r, 5000)),
        ]);
        await Promise.all([...slots.keys()].map((id) => engine.stop(id).catch(() => {})));
        slots.clear();
        shell.closeAllConnections();
        await new Promise<void>((r) => shell.close(() => r()));
      }),
  };

  const shell = await listen(shellPort, shellRoutes);

  // Restore every recorded Session: a fresh container on its existing volume, and the
  // harness on its existing transcript. One broken Session must not keep the rest down.
  await serialize(async () => {
    for (const record of store.sessions()) {
      try {
        // A sandbox left running by a crashed platform is stopped gracefully before anyone
        // can wake a second one on the same workspace image.
        if (engine.isRunning(record.id)) {
          log(`  session ${record.id}: stopping a sandbox left by a previous run`);
          await engine.stop(record.id);
        }
        slots.set(record.id, await bringUp(record));
        log(`  session ${record.id} (${record.templateId}) restored on :${record.webPort} (sandbox asleep)`);
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e);
        failures.set(record.id, msg);
        await engine.stop(record.id).catch(() => {});
        log(`  session ${record.id} FAILED to restore: ${msg}`);
      }
    }
  });

  // The idle sweeper: HOT -> WARM after `idleStopMs` without activity.
  const sweeper = setInterval(() => void platform.sleepIdle(idleStopMs).catch(() => {}), Math.min(60_000, Math.max(1_000, idleStopMs / 4)));
  sweeper.unref();

  return platform;
}
