/**
 * A local web UI for the sandboxed agent, with tools and skills loaded from files.
 *
 *   export CRS_API_KEY=...
 *   make daemon-up && make web        # then open http://127.0.0.1:8787
 *
 * # What it is for
 *
 * `make agent` already runs the whole stack, but a terminal REPL shows only the
 * conversation. The three things worth SEEING are structural, and none of them are
 * visible in a transcript:
 *
 *   1. the tool set is a directory of files, and the model's options change when you
 *      add one and press Reload -- no code, no restart;
 *   2. skills are the same, and their scripts run INSIDE the sandbox from a read-only
 *      mount, so `/skills` is real to the model and unwritable to it;
 *   3. the workspace panel is rendered from `listDir` over the wire, so what you see
 *      is what the guest kernel has, not what this process believes.
 *
 * # Zero dependencies on purpose
 *
 * `node:http` plus Server-Sent Events. Adding a web framework here would put it in
 * the runtime's import graph, which is the graph the CI lint has to keep free of
 * anything that reaches `packages/coding-agent` (decision #7). One page, inlined.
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
  type Skill,
  formatSkillsForSystemPrompt,
  loadSkills,
} from "@earendil-works/pi-agent-core";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { ControlPlaneEnv } from "./control-plane-env.ts";
import { loadManifestTools, type LoadedTool } from "./manifest-tools.ts";
import { createSkeletonTools } from "./tools.ts";
import { installPathPolicy } from "./path-policy.ts";

const HERE = nodePath.dirname(fileURLToPath(import.meta.url));
const TRANSPORT = process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090";
const TOKEN = process.env.AGENTENV_TOKEN;
const PORT = Number(process.env.WEB_PORT ?? 8787);
const WORK = "/workspace";

/**
 * Where the control plane's files live on this machine. Defaults into the repo so
 * `make web` is reproducible; override to point at a directory you edit freely.
 *
 * `SKILLS_GUEST_ROOT` must match the daemon's `-skills-dir` MOUNT POINT, not its
 * source: it is the path the model will be told to read.
 */
const TOOLS_DIR = process.env.DEMO_TOOLS_DIR ?? nodePath.resolve(HERE, "../../demo/tools");
const SKILLS_DIR = process.env.DEMO_SKILLS_DIR ?? nodePath.resolve(HERE, "../../demo/skills");
const SKILLS_GUEST_ROOT = process.env.SKILLS_GUEST_ROOT ?? "/skills";

const CRS_BASE = process.env.CRS_BASE_URL ?? "http://100.121.58.122:38780/openai/v1";
const MODEL_ID = process.env.AGENT_MODEL ?? "gpt-5.6-sol";

const model: Model<"openai-responses"> = {
  id: MODEL_ID,
  name: `${MODEL_ID} (via relay)`,
  api: "openai-responses",
  provider: "crs",
  baseUrl: CRS_BASE,
  reasoning: true,
  input: ["text"],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  contextWindow: 400_000,
  maxTokens: 128_000,
};

const BASE_PROMPT = `You are an agent working inside a sandboxed Linux session.

Your workspace is ${WORK}. It is the only writable directory that persists; /tmp is
scratch and is discarded with the session. ${SKILLS_GUEST_ROOT} is mounted read-only
and holds your skills -- you can read and run what is there, and you cannot change it.

The sandbox is a per-session mount namespace and you run as an unprivileged user.
Paths that exist on an ordinary Linux box are deliberately absent here. When a command
fails that way, say so plainly and say what you think stopped it. Do not work around it
silently and do not claim success you did not get.`;

// ---------------------------------------------------------------------------
// Loading control-plane state. Called at boot and again on /reload.
// ---------------------------------------------------------------------------

interface Loaded {
  tools: LoadedTool[];
  skills: Skill[];
  diagnostics: Array<{ kind: "tool" | "skill"; path: string; message: string }>;
}

async function loadControlPlane(sandbox: VsockExecutionEnv, builtinNames: string[]): Promise<Loaded> {
  const diagnostics: Loaded["diagnostics"] = [];

  // Tools: the manifests are read from the HOST by the runtime, but each tool's
  // execute() is bound to the SANDBOX env. Definition and execution live on opposite
  // sides of the wire, which is the whole shape of decision #7.
  const t = await loadManifestTools(TOOLS_DIR, sandbox, builtinNames);
  for (const d of t.diagnostics) diagnostics.push({ kind: "tool", ...d });

  // Skills: loaded through a read-only host-backed env that SPEAKS GUEST PATHS, so
  // every `skill.filePath` is already the path the model can open. Passing `sandbox`
  // here instead would compile, work, and violate non-negotiable #1.
  const cpEnv = new ControlPlaneEnv({ hostDir: SKILLS_DIR, guestRoot: SKILLS_GUEST_ROOT });
  const s = await loadSkills(cpEnv, [SKILLS_GUEST_ROOT]);
  for (const d of s.diagnostics) diagnostics.push({ kind: "skill", path: d.path, message: `${d.code}: ${d.message}` });

  return { tools: t.tools, skills: s.skills, diagnostics };
}

// ---------------------------------------------------------------------------

async function main(): Promise<void> {
  const apiKey = process.env.CRS_API_KEY;
  if (!apiKey) {
    console.error("CRS_API_KEY is not set. This file never reads a key from disk and never writes one.");
    process.exitCode = 1;
    return;
  }

  const env = new VsockExecutionEnv({ transport: TRANSPORT, cwd: WORK, token: TOKEN });
  let health;
  try {
    health = await env.health();
  } catch (e) {
    console.error(`cannot reach the daemon at ${TRANSPORT}: ${String(e)}\nstart it with \`make daemon-up\``);
    process.exitCode = 1;
    return;
  }

  const models = createModels();
  models.setProvider(
    createProvider({
      id: "crs",
      name: "CRS relay",
      baseUrl: CRS_BASE,
      auth: { apiKey: envApiKeyAuth("CRS API key", ["CRS_API_KEY"]) },
      models: [model],
      api: openAIResponsesApi(),
    }),
  );

  /**
   * The built-in tools, constructed ONCE.
   *
   * Not a micro-optimisation: pi's schema validator caches on the `parameters` object's
   * IDENTITY (a WeakMap keyed on the object), so rebuilding these per request or per
   * reload silently recompiles every schema. It also matters for what this rig is
   * measuring -- non-negotiable #5 makes per-session allocation in the runtime
   * load-bearing, and `make mux` is the gate that would catch it.
   */
  const builtinTools = createSkeletonTools(env);
  const builtinNames = builtinTools.map((t) => t.name);

  let loaded = await loadControlPlane(env, builtinNames);

  // The system prompt tells the model that `SKILLS_GUEST_ROOT` is mounted and readable.
  // Nothing so far has checked that, and the failure is quiet: the runtime loads skills
  // from the HOST directory whether or not the daemon was given `-skills-dir`, so a
  // forgotten flag produces an agent confidently told to read a path that is not in its
  // namespace. Checked once, over the wire, and reported as a diagnostic rather than a
  // fatal -- a session with no skill layer is a legitimate configuration, a silent one
  // is not.
  {
    const probe = await env.fileInfo(SKILLS_GUEST_ROOT);
    if (!probe.ok) {
      loaded.diagnostics.push({
        kind: "skill",
        path: SKILLS_GUEST_ROOT,
        message:
          `${probe.error.code}: not present in the guest, but ${loaded.skills.length} skill(s) were ` +
          "loaded and the model will be told to read them there. Start the daemon with " +
          `-skills-dir (see the daemon-up target), or set SKILLS_GUEST_ROOT to match its mount point`,
      });
    } else if (probe.value.kind !== "directory") {
      loaded.diagnostics.push({
        kind: "skill",
        path: SKILLS_GUEST_ROOT,
        message: `exists in the guest but is a ${probe.value.kind}, not a directory`,
      });
    }
  }

  const session = new Session(new InMemorySessionStorage());
  const harness = new AgentHarness({
    models,
    env,
    session,
    model,
    thinkingLevel: (process.env.AGENT_EFFORT as "high" | undefined) ?? "high",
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
      [BASE_PROMPT, formatSkillsForSystemPrompt(resources.skills ?? [])].filter(Boolean).join("\n\n"),
  });

  installPathPolicy(harness, { roots: [WORK, SKILLS_GUEST_ROOT], cwd: WORK });

  // -------------------------------------------------------------------------
  // SSE fan-out
  // -------------------------------------------------------------------------

  const clients = new Set<http.ServerResponse>();

  /**
   * Replay buffer, so opening or reloading the page shows the conversation so far
   * instead of a blank pane.
   *
   * Bounded, and bounded by BYTES rather than by event count: text deltas are tiny and
   * tool outputs are not, so a count-based cap would be a per-session allocation with
   * no ceiling -- which is the thing non-negotiable #5 says to keep small. The oldest
   * frames are dropped, so a long session shows a truncated history rather than
   * growing without limit.
   *
   * This is a UI convenience and NOT the transcript. The transcript is the harness's
   * `Session`, it lives outside the guest, and it is the thing decision #6 is about.
   */
  const HISTORY_BYTES = 2 << 20;
  const history: string[] = [];
  let historySize = 0;

  /** Rule 1 and 2: never throw out of here, never await a socket. */
  function broadcast(type: string, data: unknown): void {
    let frame: string;
    try {
      // Rule 3: stringify NOW, while the partial message still says what it said.
      frame = `event: ${type}\ndata: ${JSON.stringify(data)}\n\n`;
    } catch {
      return;
    }
    history.push(frame);
    historySize += frame.length;
    while (historySize > HISTORY_BYTES && history.length > 1) {
      historySize -= history.shift()!.length;
    }
    for (const res of clients) {
      try {
        if (res.destroyed || res.writableEnded) {
          clients.delete(res);
          continue;
        }
        res.write(frame);
      } catch {
        clients.delete(res);
      }
    }
  }

  harness.subscribe((event) => {
    try {
      switch (event.type) {
        case "agent_start":
          broadcast("run", { state: "start" });
          break;
        case "agent_end":
          broadcast("run", { state: "end" });
          break;
        case "message_start":
          broadcast("message_start", { role: (event.message as { role?: string }).role ?? "assistant" });
          break;
        case "message_update": {
          const e = event.assistantMessageEvent as { type: string; delta?: string };
          if (e.type === "text_delta" && e.delta) broadcast("delta", { text: e.delta });
          else if (e.type === "thinking_delta" && e.delta) broadcast("thinking", { text: e.delta });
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
          broadcast("message_end", {
            role: m.role ?? "assistant",
            stopReason: m.stopReason,
            errorMessage: m.errorMessage,
            usage: m.usage,
          });
          break;
        }
        case "tool_execution_start":
          broadcast("tool_start", { id: event.toolCallId, name: event.toolName, args: event.args });
          break;
        case "tool_execution_end": {
          const r = event.result as { content?: Array<{ type: string; text?: string }> } | undefined;
          const out = (r?.content ?? [])
            .map((c) => (c.type === "text" ? (c.text ?? "") : `[${c.type}]`))
            .join("\n");
          broadcast("tool_end", { id: event.toolCallId, name: event.toolName, isError: event.isError, output: out });
          break;
        }
        default:
          break;
      }
    } catch {
      // A UI bug must never be able to kill a turn.
    }
  });

  // -------------------------------------------------------------------------
  // HTTP
  // -------------------------------------------------------------------------

  /**
   * Admission control for prompts. A server-side flag, NOT `harness.phase`:
   * `phase` returns to "idle" at `agent_end`, before the subscribers are awaited and
   * before `prompt()` resolves. A POST landing in that window would start a second
   * turn whose run promise the first run's disposer then clears.
   */
  let busy = false;

  /**
   * Cross-origin write protection.
   *
   * Binding to 127.0.0.1 keeps other machines out; it does nothing about a page the
   * operator has open in the same browser, which can POST here with no token. The
   * mutating endpoints drive a live agent, so this is a real control and not ceremony.
   *
   * A same-origin `fetch` from `ui.html` sends `Origin: http://127.0.0.1:8787`; a
   * cross-site one sends its own origin. `curl` sends none, which is why an absent
   * Origin is allowed -- driving this from a shell is how the rig is scripted.
   */
  const originAllowed = (req: http.IncomingMessage): boolean => {
    const origin = req.headers.origin;
    if (origin === undefined) return true;
    return origin === `http://127.0.0.1:${PORT}` || origin === `http://localhost:${PORT}`;
  };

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
   * `[R]` `health` was captured once at boot and served forever, so the header still
   * read "isolated true" after the daemon had been stopped -- a status line that reports
   * a property of a connection that no longer exists. It is one RPC and /state is not
   * polled, so it is measured per request; a dead daemon now says so.
   */
  const state = async () => ({
    busy,
    live: await env
      .health()
      .then(() => true)
      .catch(() => false),
    model: MODEL_ID,
    effort: process.env.AGENT_EFFORT ?? "high",
    transport: TRANSPORT,
    health,
    workspace: WORK,
    skillsRoot: SKILLS_GUEST_ROOT,
    toolsDir: TOOLS_DIR,
    skillsDir: SKILLS_DIR,
    tools: [
      ...builtinTools.map((t) => ({
        name: t.name,
        description: t.description,
        source: "built-in (tools.ts)",
        binding: "TypeScript",
      })),
      ...loaded.tools.map((t) => ({
        name: t.manifest.name,
        description: t.manifest.description,
        source: nodePath.relative(nodePath.resolve(HERE, "../.."), t.sourcePath),
        binding: t.binding,
      })),
    ],
    skills: loaded.skills.map((s) => ({
      name: s.name,
      description: s.description,
      filePath: s.filePath,
      bytes: s.content.length,
    })),
    diagnostics: loaded.diagnostics,
  });

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
    try {
      if (req.method === "GET" && url.pathname === "/") {
        const html = await fs.readFile(nodePath.join(HERE, "ui.html"), "utf8");
        // A second mechanism under the quote-escaping in ui.html, not a replacement for
        // it. `default-src 'none'` plus `connect-src 'self'` means that even if a
        // sandbox-authored filename did inject an attribute, the handler cannot run
        // (no 'unsafe-inline' for scripts) and nothing can be beaconed off-box.
        // 'unsafe-inline' IS granted for styles, because the page's styles are inline;
        // that is a deliberate, stated asymmetry.
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "content-security-policy":
            "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; " +
            "connect-src 'self'; img-src 'none'; base-uri 'none'; form-action 'none'",
        });
        res.end(html);
        return;
      }

      if (req.method === "GET" && url.pathname === "/state") {
        send(res, 200, await state());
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
        for (const frame of history) res.write(frame);
        if (busy) res.write(`event: run\ndata: {"state":"start"}\n\n`);
        clients.add(res);
        req.on("close", () => clients.delete(res));
        return;
      }

      // The workspace, as the GUEST sees it. Rendered from listDir over the wire
      // rather than from a host directory, so an empty panel means the session
      // really is empty.
      if (req.method === "GET" && url.pathname === "/fs") {
        const p = url.searchParams.get("path") ?? WORK;
        const r = await env.listDir(p);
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
        const r = await env.readTextLines(p, { maxLines: 400 });
        send(res, 200, r.ok ? { path: p, text: r.value.join("\n") } : { path: p, error: `${r.error.code}: ${r.error.message}` });
        return;
      }

      if (req.method === "POST" && !originAllowed(req)) {
        send(res, 403, { error: `cross-origin request from ${req.headers.origin} refused` });
        return;
      }

      if (req.method === "POST" && url.pathname === "/reload") {
        const next = await loadControlPlane(env, builtinNames);
        const nextTools = [...builtinTools, ...next.tools.map((t) => t.tool)];

        // `[R]` The SECOND argument is the whole feature. `setTools(tools)` without it
        // keeps the PREVIOUS activeToolNames and validates that stale list against the
        // new map (`agent-harness.js:801-805`), and the model is sent `activeTools`, not
        // `getTools()`. So a reload registered the new tool and never offered it -- and
        // deleting a manifest made setTools throw `Unknown tool(s): X`, permanently,
        // because activeToolNames is only assigned after validation passes. Measured
        // against the real harness; `manifest-check.ts` now covers both directions.
        //
        // Timing caveat that remains true: this lands at the next round boundary and
        // cannot revoke a tool mid-batch, which is why reload is offered while idle.
        await harness.setTools(nextTools, nextTools.map((t) => t.name));
        // setResources REPLACES rather than merges -- spread what is already there so
        // prompt templates (none today) do not silently disappear.
        await harness.setResources({ ...harness.getResources(), skills: next.skills });

        // Only now. Assigning `loaded` first meant a throwing setTools left /state
        // advertising tools the harness did not have.
        loaded = next;
        broadcast("reloaded", { tools: loaded.tools.length, skills: loaded.skills.length });
        send(res, 200, await state());
        return;
      }

      if (req.method === "POST" && url.pathname === "/abort") {
        await harness.abort();
        send(res, 200, { ok: true });
        return;
      }

      if (req.method === "POST" && url.pathname === "/prompt") {
        const text = (JSON.parse(await readBody(req)) as { text?: string }).text ?? "";
        if (!text.trim()) {
          send(res, 400, { error: "empty prompt" });
          return;
        }
        if (busy) {
          send(res, 409, { error: "a turn is already running" });
          return;
        }
        busy = true;
        broadcast("user", { text });
        // 202 immediately. Holding the request open for the whole turn would tie the
        // agent's lifetime to a browser socket, and the events already stream.
        send(res, 202, { accepted: true });
        void harness
          .prompt(text)
          .catch((e: unknown) => broadcast("failed", { error: e instanceof Error ? e.message : String(e) }))
          .finally(() => {
            busy = false;
            broadcast("idle", {});
          });
        return;
      }

      send(res, 404, { error: "not found" });
    } catch (e) {
      send(res, 500, { error: e instanceof Error ? e.message : String(e) });
    }
  });

  // 127.0.0.1 only. This process holds the model key and an authenticated handle on
  // the daemon's root file API; it has no business being reachable off the machine.
  server.listen(PORT, "127.0.0.1", () => {
    console.log(`\n  agent web UI   http://127.0.0.1:${PORT}`);
    console.log(`  model ${MODEL_ID} · guest kernel ${health.kernel} · isolated ${health.isolated}`);
    console.log(`  tools  ${TOOLS_DIR}  (${loaded.tools.length} loaded)`);
    console.log(`  skills ${SKILLS_DIR} -> ${SKILLS_GUEST_ROOT}  (${loaded.skills.length} loaded)`);
    for (const d of loaded.diagnostics) console.log(`  ! ${d.kind} ${d.path}: ${d.message}`);
    console.log("");
  });

  // An HTTP server keeps the process alive, so nothing else will ever run the
  // cleanup that the REPL used to run on exit. Without this the vsock client leaks a
  // channel per restart.
  const shutdown = async () => {
    console.log("\n  shutting down");
    for (const c of clients) c.end();
    server.close();
    await harness.abort().catch(() => {});
    await env.cleanup();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((e) => {
  console.error("web crashed:", e);
  process.exitCode = 1;
});
