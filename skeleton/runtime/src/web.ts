/**
 * A local web UI for N sandboxed agents: N slots, N sandboxes, ONE runtime process.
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
 *   1. the tool set is a directory of files, and the model's options change when you
 *      add one and press Reload -- no code, no restart;
 *   2. skills are the same, and their scripts run INSIDE the sandbox from a read-only
 *      mount, so `/skills` is real to the model and unwritable to it;
 *   3. the workspace panel is rendered from `listDir` over the wire, so what you see
 *      is what the guest kernel has, not what this process believes;
 *   4. several agents run at once, each in its own sandbox, off one runtime process --
 *      which is non-negotiable #5, the justification for runtime-outside, made visible.
 *
 * # One slot per PORT, and why that is the security design
 *
 * Each agent's console is served on its OWN port, so each pane is its own browser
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
  InMemorySessionStorage,
  Session,
  type SessionMetadata,
  type Skill,
  formatSkillsForSystemPrompt,
  loadSkills,
} from "@earendil-works/pi-agent-core";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { ControlPlaneEnv } from "./control-plane-env.ts";
import { loadManifestTools, type LoadedTool } from "./manifest-tools.ts";
import { createSkeletonTools } from "./tools.ts";
import { installPathPolicy } from "./path-policy.ts";
import { loadFleet, transportOf, deriveToken, SKELETON, type AgentSpec, type Fleet } from "./fleet.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));
/** The SHELL's port. Each agent gets its own from the fleet spec. */
const PORT = Number(process.env.WEB_PORT ?? 8787);
const WORK = "/workspace";

/**
 * `SKILLS_GUEST_ROOT` must match the daemon's `-skills-dir` MOUNT POINT, not its source:
 * it is the path the model will be told to read. The SOURCE is per agent and comes from
 * the fleet spec, which is also what `fleet.ts up` bind-mounts -- one field, so the
 * runtime's skill list and the guest's mount cannot drift apart.
 */
const SKILLS_GUEST_ROOT = process.env.SKILLS_GUEST_ROOT ?? "/skills";

const CRS_BASE = process.env.CRS_BASE_URL ?? "http://100.121.58.122:38780/openai/v1";
const DEFAULT_MODEL = process.env.AGENT_MODEL ?? "gpt-5.6-sol";
const DEFAULT_EFFORT = (process.env.AGENT_EFFORT as "low" | "medium" | "high" | undefined) ?? "high";

const modelFor = (id: string): Model<"openai-responses"> => ({
  id,
  name: `${id} (via relay)`,
  api: "openai-responses",
  provider: "crs",
  baseUrl: CRS_BASE,
  reasoning: true,
  input: ["text"],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  contextWindow: 400_000,
  maxTokens: 128_000,
});

const BASE_PROMPT = `You are an agent working inside a sandboxed Linux session.

Your workspace is ${WORK}. It is the only writable directory that persists; /tmp is
scratch and is discarded with the session. ${SKILLS_GUEST_ROOT} is mounted read-only
and holds your skills -- you can read and run what is there, and you cannot change it.

The sandbox is a per-session mount namespace and you run as an unprivileged user.
Paths that exist on an ordinary Linux box are deliberately absent here. When a command
fails that way, say so plainly and say what you think stopped it. Do not work around it
silently and do not claim success you did not get.`;

/**
 * Attribution before persistence (non-negotiable #4). Storage is in-memory today, so
 * nothing has been violated yet -- which is exactly the window in which this is free.
 * It is on the METADATA, so it exists before the first entry can be appended, and the
 * type makes omitting it a compile error rather than a backfill problem later.
 */
interface FleetSessionMetadata extends SessionMetadata {
  actorId: string;
  agentId: string;
}

// ---------------------------------------------------------------------------
// Slots
// ---------------------------------------------------------------------------

interface Loaded {
  tools: LoadedTool[];
  skills: Skill[];
  diagnostics: Array<{ kind: "tool" | "skill"; path: string; message: string }>;
}

interface Slot {
  readonly spec: AgentSpec;
  readonly env: VsockExecutionEnv;
  readonly session: Session<FleetSessionMetadata>;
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
  readonly model: Model<"openai-responses">;
  readonly clients: Set<http.ServerResponse>;
  readonly history: string[];
  /** Boot snapshot of the guest's kernel/isolation. Liveness is measured per request. */
  readonly bootHealth: Awaited<ReturnType<VsockExecutionEnv["health"]>>;
  loaded: Loaded;
  historySize: number;
  /**
   * Admission control for prompts. A server-side flag, NOT `harness.phase`:
   * `phase` returns to "idle" at `agent_end`, before the subscribers are awaited and
   * before `prompt()` resolves. A POST landing in that window would start a second
   * turn whose run promise the first run's disposer then clears.
   */
  busy: boolean;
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
  // `String.length` is UTF-16 code units, not bytes: for CJK output the real memory is
  // up to ~2x this accounting, so the constant bounds bytes only for Latin-1 content.
  slot.historySize += frame.length;
  while (slot.historySize > HISTORY_BYTES && slot.history.length > 1) {
    slot.historySize -= slot.history.shift()!.length;
  }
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

async function loadControlPlane(spec: AgentSpec, sandbox: VsockExecutionEnv, builtinNames: string[]): Promise<Loaded> {
  const diagnostics: Loaded["diagnostics"] = [];

  // Tools: the manifests are read from the HOST by the runtime, but each tool's
  // execute() is bound to the SANDBOX env. Definition and execution live on opposite
  // sides of the wire, which is the whole shape of decision #7.
  const t = await loadManifestTools(spec.toolsDir, sandbox, builtinNames);
  for (const d of t.diagnostics) diagnostics.push({ kind: "tool", ...d });

  // Skills: loaded through a read-only host-backed env that SPEAKS GUEST PATHS, so
  // every `skill.filePath` is already the path the model can open. Passing `sandbox`
  // here instead would compile, work, and violate non-negotiable #1.
  const cpEnv = new ControlPlaneEnv({ hostDir: spec.skillsDir, guestRoot: SKILLS_GUEST_ROOT });
  const s = await loadSkills(cpEnv, [SKILLS_GUEST_ROOT]);
  for (const d of s.diagnostics) diagnostics.push({ kind: "skill", path: d.path, message: `${d.code}: ${d.message}` });

  return { tools: t.tools, skills: s.skills, diagnostics };
}

interface Shared {
  readonly models: ReturnType<typeof createModels>;
  readonly modelById: ReadonlyMap<string, Model<"openai-responses">>;
}

async function buildSlot(spec: AgentSpec, shared: Shared): Promise<Slot> {
  const transport = transportOf(spec);
  const env = new VsockExecutionEnv({ transport, cwd: WORK, token: deriveToken(spec.id) });

  let bootHealth;
  try {
    bootHealth = await env.health();
  } catch (e) {
    throw new Error(`agent ${spec.id}: cannot reach its daemon at ${transport}: ${String(e)}`);
  }

  const builtinTools = createSkeletonTools(env);
  const builtinNames = builtinTools.map((t) => t.name);
  const loaded = await loadControlPlane(spec, env, builtinNames);

  // The system prompt tells the model that `SKILLS_GUEST_ROOT` is mounted and readable.
  // Nothing so far has checked that, and the failure is quiet: the runtime loads skills
  // from the HOST directory whether or not the daemon was given `-skills-dir`, so a
  // forgotten flag produces an agent confidently told to read a path that is not in its
  // namespace.
  //
  // PER SLOT, not once at boot: daemon 3 can lack the mount while 1 and 2 have it, and a
  // single probe would report agent 1's answer for all three. Reported as a diagnostic
  // rather than a fatal -- a session with no skill layer is a legitimate configuration,
  // a silent one is not.
  const probe = await env.fileInfo(SKILLS_GUEST_ROOT);
  if (!probe.ok) {
    loaded.diagnostics.push({
      kind: "skill",
      path: SKILLS_GUEST_ROOT,
      message:
        `${probe.error.code}: not present in the guest, but ${loaded.skills.length} skill(s) were ` +
        "loaded and the model will be told to read them there. Start the fleet with " +
        "`make fleet-up`, or set SKILLS_GUEST_ROOT to match the daemon's mount point",
    });
  } else if (probe.value.kind !== "directory") {
    loaded.diagnostics.push({
      kind: "skill",
      path: SKILLS_GUEST_ROOT,
      message: `exists in the guest but is a ${probe.value.kind}, not a directory`,
    });
  }

  const model = shared.modelById.get(spec.model ?? DEFAULT_MODEL)!;
  const session = new Session<FleetSessionMetadata>(
    new InMemorySessionStorage<FleetSessionMetadata>({
      metadata: {
        id: `rig-${spec.id}`,
        createdAt: new Date().toISOString(),
        actorId: spec.actorId,
        agentId: spec.id,
      },
    }),
  );

  const harness = new AgentHarness({
    models: shared.models,
    env,
    session,
    model,
    thinkingLevel: spec.effort ?? DEFAULT_EFFORT,
    tools: [...builtinTools, ...loaded.tools.map((t) => t.tool)],
    resources: { skills: loaded.skills },
    // The CALLBACK form, not a string. `createTurnState()` re-invokes it every turn,
    // so the skill list stays current after /reload. A static string would freeze the
    // <available_skills> block at boot while setResources() silently updated only the
    // lookup used by harness.skill().
    //
    // The harness never injects skills on its own -- `formatSkillsForSystemPrompt` is
    // exported and never called by it. Omitting this line means the model is told
    // nothing about the skills that are nonetheless mounted.
    systemPrompt: ({ resources }) =>
      [BASE_PROMPT, spec.prompt, formatSkillsForSystemPrompt(resources.skills ?? [])].filter(Boolean).join("\n\n"),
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
    env,
    session,
    harness,
    builtinTools,
    builtinNames,
    model,
    clients: new Set(),
    history: [],
    bootHealth,
    loaded,
    historySize: 0,
    busy: false,
  };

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
          const m = event.message as {
            role?: string;
            stopReason?: string;
            errorMessage?: string;
            usage?: { input?: number; output?: number };
          };
          // The only error channel there is: a failed or aborted run arrives as a
          // synthesized assistant message with stopReason "error"/"aborted". There is
          // no `error` event to listen for.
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
          const r = event.result as { content?: Array<{ type: string; text?: string }> } | undefined;
          const out = (r?.content ?? [])
            .map((c) => (c.type === "text" ? (c.text ?? "") : `[${c.type}]`))
            .join("\n");
          const capped = out.length > FRAME_TEXT_MAX ? `${out.slice(0, FRAME_TEXT_MAX)}\n… truncated` : out;
          broadcast(slot, "tool_end", { id: event.toolCallId, name: event.toolName, isError: event.isError, output: capped });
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
}

/**
 * `[R]` `health` used to be captured once at boot and served forever, so the header still
 * read "isolated true" after the daemon had been stopped -- a status line that reports a
 * property of a connection that no longer exists. It is one RPC and /state is not polled,
 * so liveness is measured per request; a dead daemon now says so.
 */
async function slotState(slot: Slot): Promise<unknown> {
  return {
    agent: slot.spec.id,
    label: slot.spec.label,
    actorId: slot.spec.actorId,
    busy: slot.busy,
    live: await slot.env
      .health()
      .then(() => true)
      .catch(() => false),
    model: slot.model.id,
    effort: slot.spec.effort ?? DEFAULT_EFFORT,
    transport: transportOf(slot.spec),
    health: slot.bootHealth,
    workspace: WORK,
    skillsRoot: SKILLS_GUEST_ROOT,
    toolsDir: nodePath.relative(SKELETON, slot.spec.toolsDir),
    skillsDir: nodePath.relative(SKELETON, slot.spec.skillsDir),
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
        source: nodePath.relative(SKELETON, t.sourcePath),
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
  const payload = type === "application/json" ? JSON.stringify(body) : String(body);
  res.writeHead(code, { "content-type": type, "cache-control": "no-store" });
  res.end(payload);
};

const readBody = (req: http.IncomingMessage): Promise<string> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on("data", (c: Buffer) => {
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
    "content-security-policy":
      `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; ` +
      `connect-src 'self'; img-src 'none'; base-uri 'none'; form-action 'none'; ${extra}`,
  });
  res.end(html);
}

// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const apiKey = process.env.CRS_API_KEY;
  if (!apiKey) {
    console.error("CRS_API_KEY is not set. This file never reads a key from disk and never writes one.");
    process.exitCode = 1;
    return;
  }

  let fleet: Fleet;
  try {
    fleet = await loadFleet();
  } catch (e) {
    console.error(e instanceof Error ? e.message : String(e));
    process.exitCode = 1;
    return;
  }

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
      for (const [what, value] of [["transport", transportOf(a)], ["token", deriveToken(a.id)]] as const) {
        const key = `${what}:${value}`;
        const prev = seen.get(key);
        if (prev) {
          console.error(
            `agents ${prev} and ${a.id} share a ${what}. They would be the same sandbox rendered twice, ` +
              "and no RPC in this protocol could tell you so.",
          );
          process.exitCode = 1;
          return;
        }
        seen.set(key, a.id);
      }
    }
  }

  /**
   * ONE registry and ONE provider for the whole fleet.
   *
   * `mux.ts` proves N distinct providers coexist in one registry, so per-agent baseUrls
   * would work too; the fleet needs only per-agent MODELS, which one provider carries as
   * a list. The `Model` literals are pure data -- no mutable field -- and are shared by
   * identity so a harness lookup cannot pick a different object than the registry holds.
   */
  const modelById = new Map<string, Model<"openai-responses">>();
  for (const a of fleet.agents) {
    const id = a.model ?? DEFAULT_MODEL;
    if (!modelById.has(id)) modelById.set(id, modelFor(id));
  }
  const models = createModels();
  models.setProvider(
    createProvider({
      id: "crs",
      name: "CRS relay",
      baseUrl: CRS_BASE,
      auth: { apiKey: envApiKeyAuth("CRS API key", ["CRS_API_KEY"]) },
      models: [...modelById.values()],
      api: openAIResponsesApi(),
    }),
  );

  const shared: Shared = { models, modelById };
  const slots: Slot[] = [];
  try {
    for (const spec of fleet.agents) slots.push(await buildSlot(spec, shared));
  } catch (e) {
    console.error(`${e instanceof Error ? e.message : String(e)}\nstart the fleet with \`make fleet-up\``);
    process.exitCode = 1;
    return;
  }

  const byPort = new Map<number, Slot>(slots.map((s) => [s.spec.webPort, s]));
  const paneOrigins = slots.map((s) => `http://127.0.0.1:${s.spec.webPort}`);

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
   * `curl` sends no Origin, which is why an absent one is allowed -- driving this from a
   * shell is how the rig is scripted.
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
      // Identity, plus `busy`, and NO RPC in either case.
      //
      // The shell shows one pane at a time, so without this it could not tell you that a
      // hidden agent is working -- and it CANNOT ask the pane, because the pane is a
      // different origin and no `Access-Control-Allow-Origin` is ever sent. That refusal
      // is the isolation doing its job, so the answer has to come from this server, which
      // holds every slot anyway.
      //
      // `busy` only, deliberately: it is an in-memory boolean, so polling it costs
      // nothing and cannot go stale by more than the poll interval. `live` is NOT here --
      // it is one `health()` per agent per poll, and each pane already measures its own
      // per request. Putting a second liveness indicator in the shell is how the
      // stale-header bug comes back, multiplied by N.
      send(
        res,
        200,
        slots.map((s) => ({
          id: s.spec.id,
          label: s.spec.label,
          port: s.spec.webPort,
          transport: transportOf(s.spec),
          actorId: s.spec.actorId,
          model: s.model.id,
          effort: s.spec.effort ?? DEFAULT_EFFORT,
          tools: nodePath.relative(SKELETON, s.spec.toolsDir),
          skills: nodePath.relative(SKELETON, s.spec.skillsDir),
          busy: s.busy,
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
      await servePage(res, "ui.html", `frame-ancestors http://127.0.0.1:${PORT}`);
      return;
    }

    if (req.method === "GET" && url.pathname === "/state") {
      send(res, 200, await slotState(slot));
      return;
    }

    if (req.method === "GET" && url.pathname === "/events") {
      res.writeHead(200, {
        "content-type": "text/event-stream",
        "cache-control": "no-store",
        connection: "keep-alive",
      });
      res.write(": connected\n\n");
      // Replay before registering, so a frame produced mid-replay cannot arrive
      // ahead of the history it belongs after.
      for (const frame of slot.history) res.write(frame);
      if (slot.busy) res.write(`event: run\ndata: {"state":"start"}\n\n`);
      slot.clients.add(res);
      req.on("close", () => slot.clients.delete(res));
      return;
    }

    // The workspace, as the GUEST sees it. Rendered from listDir over the wire
    // rather than from a host directory, so an empty panel means the session
    // really is empty.
    if (req.method === "GET" && url.pathname === "/fs") {
      const p = url.searchParams.get("path") ?? WORK;
      const r = await slot.env.listDir(p);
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
      const r = await slot.env.readTextLines(p, { maxLines: 400 });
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
      // `[R]` The old comment said the reload timing caveat was "why reload is offered
      // while idle" -- but nothing enforced that, and `setTools` could land mid-turn.
      // The comment is now true instead of aspirational.
      if (slot.busy) {
        send(res, 409, { error: "a turn is already running; reload lands at a round boundary" });
        return;
      }
      const next = await loadControlPlane(slot.spec, slot.env, slot.builtinNames);
      const nextTools = [...slot.builtinTools, ...next.tools.map((t) => t.tool)];

      // `[R]` The SECOND argument is the whole feature. `setTools(tools)` without it
      // keeps the PREVIOUS activeToolNames and validates that stale list against the
      // new map, and the model is sent `activeTools`, not `getTools()`. So a reload
      // registered the new tool and never offered it -- and deleting a manifest made
      // setTools throw `Unknown tool(s): X`, permanently, because activeToolNames is
      // only assigned after validation passes. Measured against the real harness;
      // `manifest-check.ts` covers both directions.
      await slot.harness.setTools(nextTools, nextTools.map((t) => t.name));
      // setResources REPLACES rather than merges -- spread what is already there so
      // prompt templates (none today) do not silently disappear.
      await slot.harness.setResources({ ...slot.harness.getResources(), skills: next.skills });

      // Only now. Assigning `loaded` first meant a throwing setTools left /state
      // advertising tools the harness did not have.
      slot.loaded = next;
      broadcast(slot, "reloaded", { tools: next.tools.length, skills: next.skills.length });
      send(res, 200, await slotState(slot));
      return;
    }

    if (req.method === "POST" && url.pathname === "/abort") {
      await slot.harness.abort();
      send(res, 200, { ok: true });
      return;
    }

    if (req.method === "POST" && url.pathname === "/prompt") {
      let text: string;
      try {
        text = (JSON.parse(await readBody(req)) as { text?: string }).text ?? "";
      } catch {
        send(res, 400, { error: "body must be JSON of the form {\"text\": \"...\"}" });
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
      slot.busy = true;
      broadcast(slot, "user", { text });
      // 202 immediately. Holding the request open for the whole turn would tie the
      // agent's lifetime to a browser socket, and the events already stream. It is
      // also what lets N turns run concurrently off one process.
      send(res, 202, { accepted: true });
      void slot.harness
        .prompt(text)
        .catch((e: unknown) => broadcast(slot, "failed", { error: e instanceof Error ? e.message : String(e) }))
        .finally(() => {
          slot.busy = false;
          broadcast(slot, "idle", {});
        });
      return;
    }

    send(res, 404, { error: "not found" });
  };

  // -------------------------------------------------------------------------

  const handler = async (req: http.IncomingMessage, res: http.ServerResponse): Promise<void> => {
    const port = req.socket.localPort ?? 0;
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${port}`);
    try {
      const slot = byPort.get(port);
      if (slot) await slotRoutes(slot, req, res, url);
      else await shellRoutes(req, res, url);
    } catch (e) {
      send(res, 500, { error: e instanceof Error ? e.message : String(e) });
    }
  };

  // 127.0.0.1 only. This process holds the model key and an authenticated handle on
  // N daemons' root file APIs; it has no business being reachable off the machine.
  //
  // The `error` handler is not optional: `listen` reports EADDRINUSE by EMITTING, so
  // without one the process dies on an unhandled event with a stack trace, several
  // seconds after printing a boot banner that says everything came up. A stale server
  // from a previous run is the single most likely way to meet this.
  const listeners = [PORT, ...slots.map((s) => s.spec.webPort)].map((p) => {
    const srv = http.createServer((req, res) => void handler(req, res));
    srv.on("error", (e: NodeJS.ErrnoException) => {
      console.error(
        e.code === "EADDRINUSE"
          ? `port ${p} is already in use -- another fleet is running, or a previous one did not exit`
          : `listener on ${p}: ${e.message}`,
      );
      process.exit(1);
    });
    return srv.listen(p, "127.0.0.1");
  });

  console.log(`\n  agent fleet    http://127.0.0.1:${PORT}       (${slots.length} sandboxes, one runtime process)`);
  for (const s of slots) {
    console.log(
      `    ${s.spec.id.padEnd(8)} :${s.spec.webPort}  ${transportOf(s.spec).padEnd(22)} ` +
        `${s.model.id}  kernel ${s.bootHealth.kernel}  isolated ${s.bootHealth.isolated}`,
    );
    console.log(
      `             actor ${s.spec.actorId}  tools ${nodePath.relative(SKELETON, s.spec.toolsDir)} ` +
        `(${s.loaded.tools.length})  skills ${nodePath.relative(SKELETON, s.spec.skillsDir)} (${s.loaded.skills.length})`,
    );
    for (const d of s.loaded.diagnostics) console.log(`             ! ${d.kind} ${d.path}: ${d.message}`);
  }
  console.log("");

  /**
   * An HTTP server keeps the process alive, so nothing else will ever run the cleanup
   * that the REPL used to run on exit -- without this the gRPC client leaks a channel
   * per restart, now N of them.
   *
   * Re-entrancy guard because two signal handlers are registered and a second Ctrl-C
   * would otherwise race 2N aborts. Timeout because nothing in `abort()`'s path has one,
   * and one hung daemon must not strand the other N-1 channels.
   */
  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    console.log("\n  shutting down");
    for (const s of slots) for (const c of s.clients) c.end();
    await Promise.all(listeners.map((l) => new Promise<void>((r) => l.close(() => r()))));
    await Promise.race([
      Promise.all(
        slots.map(async (s) => {
          await s.harness.abort().catch(() => {});
          await s.env.cleanup().catch(() => {});
        }),
      ),
      new Promise((r) => setTimeout(r, 5000)),
    ]);
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((e) => {
  console.error("web crashed:", e);
  process.exitCode = 1;
});
