/**
 * End-to-end over real sandboxes -- Firecracker on Linux, Docker on macOS (SANDBOX_ENGINE
 * overrides) -- with a faux model (no credentials needed).
 *
 *   make e2e
 *
 * What it proves, in order:
 *   1. access: every route needs the token; a foreign Origin cannot create or prompt;
 *   2. two Sessions of different templates each run a real tool call in their own sandbox,
 *      and neither can see the other's file (positive AND negative control);
 *   3. restart: after `close()` and a fresh `startPlatform` on the same state directory,
 *      the workspace file, the replayed conversation and the MODEL CONTEXT all survive;
 *   4. delete: the container, the volume, the transcript and the record are gone.
 *   ... 5-8: Agents, people, compaction, kits;
 *   9. tool settings and secrets reach only their own Agent's sandboxes, read-only, and
 *      secret values are redacted from what the model, the transcript and the browser see;
 *  10. (Firecracker) an injected credential is added by the proxy for its one host, the
 *      guest trusts the platform CA only there, and the value never enters the sandbox;
 *  11. (Firecracker) internal endpoints carry plain TCP to exactly the approved host:port,
 *      by name or alias; nothing unlisted, never the platform host; removal applies at once;
 *  12. reference files: admin-only, size-limited, read-only at /agent/data in exactly their
 *      Agent's sandboxes, byte-exact, named to the model, changed from the next start;
 *  13. kits authored by an admin: validated before they are saved, run in the sandbox,
 *      picked up on the next start after an edit, never deleted while an Agent uses them;
 *  14. remote MCP: only allowed tools offered, credential injected for the server's host
 *      and redacted from results, remote paths not policed, nothing for other Agents.
 *
 * It listens on ports disjoint from `make up`'s defaults so it can run beside a live one.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs/promises";
import * as os from "node:os";
import * as nodePath from "node:path";
import * as net from "node:net";
import * as dns from "node:dns/promises";
import { createModels, fauxAssistantMessage, fauxProvider, fauxText, fauxToolCall, type Context } from "@earendil-works/pi-ai";
import { loadSeed } from "./templates.ts";
import { AgentStore } from "./agents.ts";
import { KitStore } from "./kits.ts";
import { Monitor } from "./monitor.ts";
import { McpHub } from "./mcp.ts";
import { startTestMcpServer } from "./mcp-test-server.ts";
import { UserStore } from "./users.ts";
import { SecretStore } from "./secrets.ts";
import { AgentDataStore } from "./agent-data.ts";
import { StateStore } from "./state.ts";
import { startPlatform, type Platform } from "./server.ts";
import { createEngine, defaultEngineName, deriveToken, type SandboxEngine } from "./sandbox.ts";
import { VsockExecutionEnv, runCollect } from "./vsock-env.ts";
import { BACKGROUND_CONTEXT as BG } from "@earendil-works/chord/context";

const SHELL = 18787;
const PORTS = { daemon: [19101, 19120], web: [18788, 18800] } as const;
const HOST = "127.0.0.1";

// faux-small has a window small enough to make a two-turn conversation need compaction.
const faux = fauxProvider({ provider: "faux", models: [{ id: "faux-1" }, { id: "faux-small", contextWindow: 50_000 }] });
const models = createModels();
models.setProvider(faux.provider);

async function boot(stateDir: string, engine: SandboxEngine): Promise<{ platform: Platform; store: StateStore }> {
  const store = await StateStore.open(stateDir, PORTS);
  const kits = await KitStore.open(stateDir);
  const agents = await AgentStore.open({
    stateDir,
    kits: () => kits.list(),
    models: ["faux-1", "faux-small"],
    seed: await loadSeed({ model: "faux-1", effort: "low" }),
  });
  const users = await UserStore.open(stateDir, ["admin@test.example"]);
  if (!users.get("member@test.example")) await users.add("member@test.example", "member", "test");
  const secrets = await SecretStore.open(stateDir);
  const platform = await startPlatform({
    store,
    agents,
    secrets,
    kits,
    monitor: new Monitor({ name: "e2e", stateDir: store.dir, log: () => {} }),
    // TEST ONLY: the test MCP server listens on loopback, which production refuses.
    mcp: new McpHub({ injections: (id) => secrets.injections(id), log: () => {}, forbidden: () => null }),
    // Small limits, so the e2e can prove they are enforced.
    data: new AgentDataStore(store.dir, { fileMax: 1 << 20, agentMax: 3 << 19 }),
    users,
    // TEST ONLY: identity from a header, standing in for Tailscale whois.
    resolvePeer: async (req) => {
      const l = req.headers["x-test-login"];
      return typeof l === "string" ? { login: l, via: "tailscale" } : null;
    },
    engine,
    bindHost: HOST,
    shellPort: SHELL,
    models,
    modelRef: (id) => ({ provider: "faux", modelId: id }),
    // Deterministic lifecycle: no background sweeps (the test calls sleepIdle), two
    // sandboxes at most, two Sessions per person.
    idleStopMs: 3_600_000,
    maxRunning: 2,
    maxSessionsPerUser: 2,
    log: () => {},
  });
  return { platform, store };
}

function client(token: string) {
  return async (port: number, path: string, init: RequestInit & { origin?: string } = {}) => {
    const headers = new Headers(init.headers);
    headers.set("authorization", `Bearer ${token}`);
    if (init.origin) headers.set("origin", init.origin);
    return fetch(`http://${HOST}:${port}${path}`, { ...init, headers });
  };
}

/** Everything the Session's conversation store holds, as text: pi-durable JSONL files. */
async function transcriptText(store: StateStore, id: string): Promise<string> {
  const dir = store.conversationDir(id);
  const out: string[] = [];
  for (const f of (await fs.readdir(dir, { recursive: true })) as string[]) {
    const p = nodePath.join(dir, f);
    if ((await fs.stat(p)).isFile()) out.push(await fs.readFile(p, "utf8"));
  }
  return out.join("\n");
}

async function waitIdle(call: ReturnType<typeof client>, port: number): Promise<void> {
  const deadline = Date.now() + 30_000;
  for (;;) {
    const s = (await (await call(port, "/state")).json()) as { busy: boolean };
    if (!s.busy) return;
    if (Date.now() > deadline) throw new Error(`session on :${port} stayed busy`);
    await new Promise((r) => setTimeout(r, 100));
  }
}

async function listing(call: ReturnType<typeof client>, port: number): Promise<string[]> {
  const r = (await (await call(port, "/fs?path=/workspace")).json()) as { entries: Array<{ name: string }> };
  return r.entries.map((e) => e.name);
}

/** One turn: the model calls `bash`, then answers. */
function scriptTurn(command: string, answer: string): void {
  faux.appendResponses([
    fauxAssistantMessage([fauxToolCall("bash", { command })], { stopReason: "toolUse" }),
    fauxAssistantMessage([fauxText(answer)]),
  ]);
}

test(`create, isolate, restart, delete (${defaultEngineName()})`, { timeout: 180_000 }, async () => {
  const stateDir = await fs.mkdtemp(nodePath.join(os.tmpdir(), "agent-platform-e2e-"));
  // A stand-in for a company database on a private network this test host does not have:
  // the platform resolves warehouse.e2e.internal to 10.99.0.7 and the test hook dials that
  // address to a local server that greets first (like MySQL) and then echoes.
  const warehouse = net.createServer((c) => {
    c.write("WAREHOUSE-READY\n");
    c.on("data", (d) => c.write(`echo:${d}`));
  });
  await new Promise<void>((r) => warehouse.listen(0, "127.0.0.1", r));
  const warehousePort = (warehouse.address() as net.AddressInfo).port;
  const engine = createEngine(defaultEngineName(), stateDir, {
    // self.e2e.internal: an admin listing the platform host itself must still be refused.
    resolve: async (h) =>
      h === "warehouse.e2e.internal" ? ["10.99.0.7"]
        : h === "self.e2e.internal" ? [Object.values(os.networkInterfaces()).flat().find((a) => a && a.family === "IPv4" && !a.internal)!.address]
        : (await dns.lookup(h, { all: true, verbatim: true })).map((a) => a.address),
    connectTcp: (address, port) =>
      ["10.99.0.7", "10.99.0.8"].includes(address) ? net.connect(warehousePort, "127.0.0.1") : net.connect({ host: address, port, timeout: 10_000 }),
  });
  let { platform, store } = await boot(stateDir, engine);
  const call = client(store.accessToken);
  const created: string[] = [];
  try {
    // -- 1. access ------------------------------------------------------------------
    assert.equal((await fetch(`http://${HOST}:${SHELL}/sessions`)).status, 401, "no token must be refused");
    assert.equal(
      (await fetch(`http://${HOST}:${SHELL}/sessions`, { headers: { authorization: "Bearer nope" } })).status,
      401,
      "a wrong token must be refused",
    );
    const login = await fetch(`http://${HOST}:${SHELL}/login?token=${store.accessToken}`, { redirect: "manual" });
    assert.equal(login.status, 303);
    assert.match(login.headers.get("set-cookie") ?? "", /HttpOnly; SameSite=Strict/);
    const hz = await fetch(`http://${HOST}:${SHELL}/healthz`);
    assert.equal(hz.status, 200, "health needs no credentials");
    assert.deepEqual(Object.keys((await hz.json()) as object).sort(), ["issues", "ok"], "and reveals nothing but a verdict and a count");
    assert.equal((await fetch(`http://${HOST}:${SHELL}/health`)).status, 401, "the details do need credentials");
    assert.ok(Array.isArray(((await (await call(SHELL, "/health")).json()) as { issues: unknown[] }).issues));
    const foreign = await call(SHELL, "/sessions", {
      method: "POST",
      origin: "http://evil.example",
      body: JSON.stringify({ templateId: "data" }),
    });
    assert.equal(foreign.status, 403, "a foreign Origin must not create Sessions");

    // -- 2. two Sessions, each works in its own sandbox -------------------------------
    const mk = await call(SHELL, "/sessions", {
      method: "POST",
      origin: `http://${HOST}:${SHELL}`,
      body: JSON.stringify({ templateId: "data" }),
    });
    assert.equal(mk.status, 201);
    const a = (await mk.json()) as { id: string; port: number };
    created.push(a.id);
    const b = await platform.createSession("search");
    created.push(b.id);
    assert.notEqual(a.port, b.webPort);

    const crossPane = await call(b.webPort, "/prompt", {
      method: "POST",
      origin: `http://${HOST}:${a.port}`,
      body: JSON.stringify({ text: "hijack" }),
    });
    assert.equal(crossPane.status, 403, "pane A's origin must not drive pane B");

    scriptTurn("echo hello-from-A > /workspace/a.txt", "wrote a.txt");
    assert.equal((await call(a.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "write a.txt" }) })).status, 202);
    await waitIdle(call, a.port);
    scriptTurn("echo hello-from-B > /workspace/b.txt", "wrote b.txt");
    assert.equal((await call(b.webPort, "/prompt", { method: "POST", body: JSON.stringify({ text: "write b.txt" }) })).status, 202);
    await waitIdle(call, b.webPort);

    const inA = await listing(call, a.port);
    const inB = await listing(call, b.webPort);
    assert.ok(inA.includes("a.txt"), `A must see its own file (positive control): ${inA}`);
    assert.ok(inB.includes("b.txt"), `B must see its own file (positive control): ${inB}`);
    assert.ok(!inA.includes("b.txt") && !inB.includes("a.txt"), "neither Session may see the other's file");

    // -- 2b. upload / download: binary-exact, workspace-only, origin-checked ----------------
    const blob = Buffer.from([0, 1, 2, 0xff, 0xfe, 0x80, 10, 13, 0]);
    const up = await call(a.port, "/upload?path=/workspace/in/data.bin", { method: "POST", body: blob });
    assert.equal(up.status, 200, await up.clone().text());
    const down = await call(a.port, "/download?path=/workspace/in/data.bin");
    assert.equal(down.status, 200);
    assert.match(down.headers.get("content-disposition") ?? "", /attachment; filename\*=UTF-8''data\.bin/);
    assert.deepEqual(Buffer.from(await down.arrayBuffer()), blob, "download returns the uploaded bytes exactly");
    for (const bad of ["/workspace/../etc/passwd", "/etc/passwd", "/workspace", "relative.txt"]) {
      const u = await call(a.port, `/upload?path=${encodeURIComponent(bad)}`, { method: "POST", body: "x" });
      assert.equal(u.status, 400, `upload to ${bad} must be refused`);
      const d = await call(a.port, `/download?path=${encodeURIComponent(bad)}`);
      assert.equal(d.status, 400, `download of ${bad} must be refused`);
    }
    const crossUpload = await call(b.webPort, "/upload?path=/workspace/x.txt", {
      method: "POST",
      origin: `http://${HOST}:${a.port}`,
      body: "x",
    });
    assert.equal(crossUpload.status, 403, "pane A's origin must not upload into pane B");
    assert.equal((await call(b.webPort, "/download?path=/workspace/in/data.bin")).status, 404, "B cannot download A's upload");

    // -- 2c. brokered egress (Firecracker): allowlisted HTTPS only, through the platform ---
    if (engine.name === "firecracker") {
      const env = new VsockExecutionEnv({
        transport: engine.transportFor(a.id, 0),
        token: deriveToken(store.tokenSeed, a.id),
        cwd: "/workspace",
      });
      const sh = async (cmd: string) => {
        const r = await runCollect(env, cmd, { timeout: 60 });
        assert.ok(r.ok, `exec ${cmd}`);
        return r.value;
      };
      try {
        const okRun = await sh("curl -sS -o /dev/null -w '%{http_code}' https://pypi.org/simple/requests/");
        assert.equal(okRun.stdout.trim(), "200", `allowlisted HTTPS must work: ${okRun.stderr}`);
        const denied = await sh("curl -sS -o /dev/null https://example.com/ 2>&1; echo rc=$?");
        assert.match(denied.stdout, /403/, `non-allowlisted host must be refused by the proxy: ${denied.stdout}`);
        const ipLiteral = await sh("curl -sS -o /dev/null https://1.1.1.1/ 2>&1; echo rc=$?");
        assert.match(ipLiteral.stdout, /403/, `IP literals must be refused: ${ipLiteral.stdout}`);
        const direct = await sh("curl -sS --max-time 5 --noproxy '*' -o /dev/null https://pypi.org/ 2>&1; echo rc=$?");
        assert.doesNotMatch(direct.stdout, /rc=0/, `bypassing the proxy must fail (no NIC): ${direct.stdout}`);
        const audit = await fs.readFile(nodePath.join(stateDir, "sandboxes", a.id, "egress.log"), "utf8");
        assert.match(audit, /"decision":"allow","target":"pypi.org:443"/);
        assert.match(audit, /"decision":"deny","target":"example.com:443"/);
      } finally {
        await env.cleanup();
      }
    }

    // -- 3. restart -------------------------------------------------------------------
    await platform.close();
    assert.equal(engine.isRunning(a.id), false, "close() stops the sandbox");
    assert.equal(engine.workspaceExists(a.id), true, "close() keeps the workspace");

    ({ platform, store } = await boot(stateDir, engine));
    assert.equal(engine.isRunning(a.id), false, "a restarted platform restores Sessions asleep");
    assert.equal(((await (await call(a.port, "/fs?path=/workspace")).json()) as { asleep?: boolean }).asleep, true);
    assert.equal(engine.isRunning(a.id), false, "listing the workspace does not wake the sandbox");
    assert.equal((await call(a.port, "/wake", { method: "POST" })).status, 200);
    assert.equal(engine.isRunning(a.id), true);
    const after = await listing(call, a.port);
    assert.ok(after.includes("a.txt"), `the workspace must survive a restart: ${after}`);
    const text = (await (await call(a.port, "/file?path=/workspace/a.txt")).json()) as { text: string };
    assert.equal(text.text.trim(), "hello-from-A");

    // The pane replays the durable transcript.
    const ctl = new AbortController();
    const events = await call(a.port, "/events", { signal: ctl.signal });
    const reader = events.body!.getReader();
    let replay = "";
    const until = Date.now() + 5_000;
    while (!replay.includes("restored from the durable transcript") && Date.now() < until) {
      const { value, done } = await reader.read();
      if (done) break;
      replay += new TextDecoder().decode(value);
    }
    ctl.abort();
    assert.match(replay, /"text":"write a.txt"/, "the user's earlier prompt is replayed");
    assert.match(replay, /wrote a.txt/, "the earlier answer is replayed");

    // And the MODEL sees the old conversation, not only the UI.
    let seen: Context | undefined;
    faux.appendResponses([
      (context) => {
        seen = context;
        return fauxAssistantMessage([fauxText("I remember")]);
      },
    ]);
    await call(a.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "what did you write?" }) });
    await waitIdle(call, a.port);
    const userTexts = (seen?.messages ?? [])
      .filter((m) => m.role === "user")
      .map((m) => (typeof m.content === "string" ? m.content : m.content.map((c) => ("text" in c ? c.text : "")).join("")));
    assert.ok(userTexts.includes("write a.txt"), `model context after restart: ${JSON.stringify(userTexts)}`);

    // -- 3b. the path policy gates real turns; a turn cut by a restart resumes ---------------
    faux.setResponses([
      fauxAssistantMessage([fauxToolCall("read", { path: "/etc/passwd" })], { stopReason: "toolUse" }),
      fauxAssistantMessage([fauxText("blocked as expected")]),
    ]);
    await call(a.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "read the password file" }) });
    await waitIdle(call, a.port);
    const h3 = (await (await call(a.port, "/history")).json()) as Array<{ type: string; data: { name?: string; isError?: boolean; output?: string; text?: string } }>;
    const refused = h3.find((f) => f.type === "tool_end" && f.data.name === "read");
    assert.ok(refused?.data.isError && /outside the session workspace/.test(refused.data.output ?? ""), JSON.stringify(refused));
    assert.ok(!(await transcriptText(store, a.id)).includes("root:x:0:0"), "the file was never read");

    faux.setResponses([
      fauxAssistantMessage([fauxToolCall("bash", { command: "sleep 6; echo slept" })], { stopReason: "toolUse" }),
      fauxAssistantMessage([fauxText("RESUMED-AFTER-RESTART")]),
    ]);
    await call(a.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "take your time" }) });
    for (const until = Date.now() + 15_000; Date.now() < until; await new Promise((r) => setTimeout(r, 100))) {
      const st = (await (await call(a.port, "/state")).json()) as { busy: boolean };
      const h = await (await call(a.port, "/history")).text();
      if (st.busy && h.includes('"name":"bash"')) break;
    }
    // The call is committed before it runs; give the command time to be running, so the close
    // lands mid-execution rather than before the intent (which would simply run on resume).
    await new Promise((r) => setTimeout(r, 2_500));
    await platform.close(); // mid-tool: the turn is pending in the store, not finished
    ({ platform, store } = await boot(stateDir, engine));
    await waitIdle(call, a.port);
    const h3b = (await (await call(a.port, "/history")).json()) as Array<{ type: string; data: { name?: string; isError?: boolean; output?: string; text?: string } }>;
    assert.ok(h3b.some((f) => f.type === "delta" && f.data.text === "RESUMED-AFTER-RESTART"), "the interrupted turn finished after the restart");
    const cut = h3b.filter((f) => f.type === "tool_end" && f.data.name === "bash").at(-1);
    assert.ok(cut?.data.isError && !/^slept/.test(cut.data.output ?? ""), `the cut tool call is reported as interrupted, not replayed: ${JSON.stringify(cut)}`);

    // -- 4. delete --------------------------------------------------------------------
    const del = await call(SHELL, `/sessions/${a.id}`, { method: "DELETE", origin: `http://${HOST}:${SHELL}` });
    assert.equal(del.status, 200);
    created.splice(created.indexOf(a.id), 1);
    assert.equal(engine.isRunning(a.id), false, "sandbox stopped");
    assert.equal(engine.workspaceExists(a.id), false, "workspace removed");
    await assert.rejects(fs.stat(store.conversationDir(a.id)), "transcript removed");
    const left = (await (await call(SHELL, "/sessions")).json()) as Array<{ id: string }>;
    assert.deepEqual(left.map((s) => s.id), [b.id]);

    // -- 4b. idle: sleep, stay asleep on a listing, wake on a prompt with context intact ---
    assert.equal((await call(b.webPort, "/wake", { method: "POST" })).status, 200);
    assert.ok((await platform.sleepIdle(0)).includes(b.id));
    assert.equal(engine.isRunning(b.id), false, "an idle sandbox is stopped");
    assert.equal(engine.workspaceExists(b.id), true, "its workspace is kept");
    assert.equal(((await (await call(b.webPort, "/state")).json()) as { running: boolean }).running, false);
    let woke: Context | undefined;
    faux.appendResponses([
      (context) => {
        woke = context;
        return fauxAssistantMessage([fauxText("awake")]);
      },
    ]);
    assert.equal((await call(b.webPort, "/prompt", { method: "POST", body: JSON.stringify({ text: "still there?" }) })).status, 202);
    await waitIdle(call, b.webPort);
    assert.equal(engine.isRunning(b.id), true, "a prompt wakes the sandbox");
    const wokeTexts = (woke?.messages ?? [])
      .filter((m) => m.role === "user")
      .map((m) => (typeof m.content === "string" ? m.content : m.content.map((c) => ("text" in c ? c.text : "")).join("")));
    assert.ok(wokeTexts.includes("write b.txt"), `context survives sleeping: ${JSON.stringify(wokeTexts)}`);
    assert.ok((await listing(call, b.webPort)).includes("b.txt"), "and so does the workspace");

    // -- 5. Agents: create, use, version, refuse delete while in use -----------------------
    const shellOrigin = `http://${HOST}:${SHELL}`;
    const agentBody = { label: "Notes bot", prompt: "Be terse.", model: "faux-1", effort: "low", kit: "text", egress: [] };
    assert.equal(
      (await call(SHELL, "/agents", { method: "POST", origin: "http://evil.example", body: JSON.stringify(agentBody) })).status,
      403,
      "a foreign Origin must not create Agents",
    );
    assert.equal((await call(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify({ ...agentBody, kit: "nope" }) })).status, 400);
    const ca = await call(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify(agentBody) });
    assert.equal(ca.status, 201);
    const agent = (await ca.json()) as { id: string; version: number };
    assert.equal(agent.version, 1);
    const cs = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: agent.id }) });
    assert.equal(cs.status, 201);
    const n = (await cs.json()) as { id: string; port: number; templateLabel: string };
    created.push(n.id);
    assert.equal(n.templateLabel, "Notes bot");
    const st1 = (await (await call(n.port, "/state")).json()) as { agent: string; agentVersion: number; tools: Array<{ name: string }> };
    assert.equal(st1.agent, agent.id);
    assert.ok(st1.tools.some((t) => t.name === "word_count"), "the session uses the Agent's kit");
    const edited = await call(SHELL, `/agents/${agent.id}`, { method: "PUT", origin: shellOrigin, body: JSON.stringify({ ...agentBody, prompt: "Be very terse." }) });
    assert.equal(((await edited.json()) as { version: number }).version, 2);
    const st2 = (await (await call(n.port, "/state")).json()) as { agentVersion: number; agentCurrentVersion: number };
    assert.deepEqual([st2.agentVersion, st2.agentCurrentVersion], [1, 2], "a running session reports the newer version");
    assert.equal((await call(SHELL, `/agents/${agent.id}`, { method: "DELETE", origin: shellOrigin })).status, 409);
    await call(SHELL, `/sessions/${n.id}`, { method: "DELETE", origin: shellOrigin });
    created.splice(created.indexOf(n.id), 1);
    assert.equal((await call(SHELL, `/agents/${agent.id}`, { method: "DELETE", origin: shellOrigin })).status, 200);
    const cat = (await (await call(SHELL, "/agents")).json()) as { agents: Array<{ id: string }>; kits: string[] };
    assert.ok(!cat.agents.some((a) => a.id === agent.id));
    assert.deepEqual(cat.kits, ["analysis", "data", "docs", "research", "search", "text"]);

    // -- 6. people: identity, membership, ownership, Agent access, attribution -------------
    const as = (login: string | null) => async (port: number, path: string, init: RequestInit & { origin?: string } = {}) => {
      const headers = new Headers(init.headers);
      if (login) headers.set("x-test-login", login);
      if (init.origin) headers.set("origin", init.origin);
      return fetch(`http://${HOST}:${port}${path}`, { ...init, headers });
    };
    const admin = as("admin@test.example");
    const member = as("member@test.example");
    const other = as("other@test.example");
    assert.equal((await as(null)(SHELL, "/sessions")).status, 401, "no identity");
    assert.equal((await as("stranger@test.example")(SHELL, "/sessions")).status, 403, "authenticated but not invited");
    assert.deepEqual(await (await member(SHELL, "/me")).json(), { login: "member@test.example", role: "member", via: "tailscale" });
    assert.equal((await member(SHELL, "/users")).status, 403, "members cannot list users");
    assert.equal((await member(SHELL, "/health")).status, 403, "members do not see platform health details");
    assert.equal(
      (await member(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify(agentBody) })).status,
      403,
      "members cannot create Agents",
    );
    assert.equal(((await (await member(SHELL, "/agents")).json()) as { canEdit: boolean }).canEdit, false);
    assert.equal(
      (await admin(SHELL, "/users", { method: "POST", origin: shellOrigin, body: JSON.stringify({ login: "Other@Test.example", role: "member" }) })).status,
      201,
      "an admin invites a member (login normalized)",
    );
    assert.equal(
      (await admin(SHELL, "/users/admin@test.example", { method: "DELETE", origin: shellOrigin })).status,
      409,
      "the last admin cannot be removed",
    );

    const ms = await member(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: "text" }) });
    assert.equal(ms.status, 201);
    const mine = (await ms.json()) as { id: string; port: number; owner: string };
    created.push(mine.id);
    assert.equal(mine.owner, "member@test.example");
    const second = await member(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: "text" }) });
    assert.equal(second.status, 201);
    const secondId = ((await second.json()) as { id: string }).id;
    created.push(secondId);
    assert.equal(
      (await member(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: "text" }) })).status,
      429,
      "per-person Session cap",
    );
    const running = [...created].filter((id) => engine.isRunning(id)).length;
    assert.ok(running <= 2, `never more than maxRunning sandboxes: ${running}`);
    await member(SHELL, `/sessions/${secondId}`, { method: "DELETE", origin: shellOrigin });
    created.splice(created.indexOf(secondId), 1);
    const otherList = (await (await other(SHELL, "/sessions")).json()) as Array<{ id: string }>;
    assert.ok(!otherList.some((x) => x.id === mine.id), "another member does not see it");
    assert.ok(((await (await admin(SHELL, "/sessions")).json()) as Array<{ id: string }>).some((x) => x.id === mine.id), "an admin does");
    assert.equal((await other(mine.port, "/state")).status, 403, "another member cannot read it");
    assert.equal(
      (await other(mine.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "hi" }) })).status,
      403,
      "another member cannot drive it",
    );
    assert.equal((await other(SHELL, `/sessions/${mine.id}`, { method: "DELETE", origin: shellOrigin })).status, 403);
    const rename = (who: typeof member, title: string) =>
      who(SHELL, `/sessions/${mine.id}`, { method: "PATCH", origin: shellOrigin, body: JSON.stringify({ title }) });
    assert.equal((await rename(other, "hijacked")).status, 403, "only the owner (or an admin) renames");
    assert.equal((await rename(member, "  ")).status, 400);
    const renamed = await rename(member, "Quarterly numbers");
    assert.equal(renamed.status, 200);
    assert.equal(((await renamed.json()) as { title: string }).title, "Quarterly numbers");

    faux.appendResponses([fauxAssistantMessage([fauxText("noted")])]);
    assert.equal((await member(mine.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "attribute me" }) })).status, 202);
    await waitIdle(member as unknown as ReturnType<typeof client>, mine.port);
    const transcript = await transcriptText(store, mine.id);
    assert.match(transcript, /"kind":"platform\.actor","data":\{"login":"member@test\.example","via":"tailscale"/, "who asked is in the transcript");
    const history = (await (await member(mine.port, "/history")).json()) as Array<{ type: string; data: { text?: string; actor?: string } }>;
    assert.ok(
      history.some((f) => f.type === "user" && f.data.text === "attribute me" && f.data.actor === "member@test.example"),
      "the full history carries the prompt and who sent it",
    );
    assert.equal((await other(mine.port, "/history")).status, 403);

    const ra = await admin(SHELL, "/agents", {
      method: "POST",
      origin: shellOrigin,
      body: JSON.stringify({ ...agentBody, label: "Restricted", access: ["member@test.example"] }),
    });
    const restricted = (await ra.json()) as { id: string };
    assert.ok(!((await (await other(SHELL, "/agents")).json()) as { agents: Array<{ id: string }> }).agents.some((x) => x.id === restricted.id));
    assert.equal(
      (await other(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: restricted.id }) })).status,
      403,
      "an Agent's access list is enforced",
    );
    assert.equal((await member(SHELL, `/sessions/${mine.id}`, { method: "DELETE", origin: shellOrigin })).status, 200, "owners delete their own");
    created.splice(created.indexOf(mine.id), 1);
    await admin(SHELL, `/agents/${restricted.id}`, { method: "DELETE", origin: shellOrigin });

    // -- 7. context compaction: older turns summarized for the model, full history kept --
    const small = (await (
      await call(SHELL, "/agents", {
        method: "POST",
        origin: shellOrigin,
        body: JSON.stringify({ label: "Small window", model: "faux-small", effort: "low", kit: "text", egress: [] }),
      })
    ).json()) as { id: string };
    const cs7 = (await (
      await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: small.id }) })
    ).json()) as { id: string; port: number };
    created.push(cs7.id);
    // ~88k characters per big turn: ~22k tokens by pi's estimate, so the second turn crosses
    // 50k - 16k reserve and the first is summarized while the second stays verbatim.
    const big = (tag: string) => `${tag}: ${"lorem ipsum ".repeat(7_400)}`;
    // Answer by content, not by order: a compaction is itself a model call.
    const contexts7: Context[] = [];
    const respond = (context: Context) => {
      // pi-durable's summarizer announces itself in its system prompt.
      if (JSON.stringify(context).includes("context summarization assistant")) return fauxAssistantMessage([fauxText("SUMMARY-OF-TURN-ONE")]);
      contexts7.push(context);
      return fauxAssistantMessage([fauxText("ack")]);
    };
    faux.appendResponses(Array.from({ length: 8 }, () => respond));
    for (const text of [big("TURN-ONE"), big("TURN-TWO"), "and now?"]) {
      assert.equal((await call(cs7.port, "/prompt", { method: "POST", body: JSON.stringify({ text }) })).status, 202);
      await waitIdle(call, cs7.port);
    }
    const afterCompaction = contexts7.at(-1);
    const seen7 = JSON.stringify(afterCompaction?.messages ?? []);
    assert.ok(!seen7.includes("TURN-ONE: lorem"), "the summarized turn is no longer sent verbatim");
    assert.ok(seen7.includes("TURN-TWO: lorem"), "the recent turn is kept verbatim");
    assert.ok(seen7.includes("SUMMARY-OF-TURN-ONE"), "the model sees the summary");
    // One pi.compaction entry is one "were summarized" frame in the full history.
    const history7 = (await (await call(cs7.port, "/history")).json()) as Array<{ type: string; data: { text?: string } }>;
    const compactions = history7.filter((f) => f.type === "note" && /were summarized/.test(f.data.text ?? ""));
    assert.equal(compactions.length, 1, "exactly one compaction, and no repeated no-op ones");
    const ctl7 = new AbortController();
    const ev7 = await call(cs7.port, "/events", { signal: ctl7.signal });
    const rd7 = ev7.body!.getReader();
    let replay7 = "";
    const until7 = Date.now() + 5_000;
    while (!replay7.includes("and now?") && Date.now() < until7) {
      const { value, done } = await rd7.read();
      if (done) break;
      replay7 += new TextDecoder().decode(value);
    }
    ctl7.abort();
    assert.ok(replay7.includes("TURN-ONE: lorem"), "people still see the full history");
    assert.match(replay7, /were summarized/);

    // -- 8. the kits' software really works inside a sandbox -----------------------------
    const kitPorts = new Map<string, number>();
    const rec7port = (templateId: string) => kitPorts.get(templateId)!;
    const kitSession = async (templateId: string) => {
      const r = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId }) });
      assert.equal(r.status, 201, `session from ${templateId}`);
      const rec = (await r.json()) as { id: string; port: number };
      created.push(rec.id);
      kitPorts.set(templateId, rec.port);
      const env = new VsockExecutionEnv({
        transport: engine.transportFor(rec.id, store.get(rec.id)!.daemonPort),
        token: deriveToken(store.tokenSeed, rec.id),
        cwd: "/workspace",
      });
      const sh = async (cmd: string) => {
        const x = await runCollect(env, cmd, { timeout: 120 });
        assert.ok(x.ok, `exec ${cmd}`);
        return x.value;
      };
      return { env, sh };
    };
    {
      const { env, sh } = await kitSession("analyst");
      try {
        const libs = await sh("python3 -c 'import pandas, numpy, scipy, pyarrow, openpyxl, matplotlib, tabulate; print(\"libs ok\")'");
        assert.match(libs.stdout, /libs ok/, libs.stderr);
        await env.writeFile("/workspace/sales.csv", "月份,地区,收入\n1月,华东,120\n1月,华北,80\n2月,华东,150\n2月,华北,95\n", BG);
        const info = await sh("python3 /skills/data-analysis/scripts/table_info.py /workspace/sales.csv");
        assert.match(info.stdout, /4 rows x 3 columns/, info.stderr);
        const q = await sh(`python3 /skills/data-analysis/scripts/sql.py "SELECT 地区, SUM(收入) AS total FROM sales GROUP BY 地区 ORDER BY total DESC" /workspace/sales.csv`);
        assert.match(q.stdout, /华东\s*\|\s*270/, q.stdout + q.stderr);
        // One column: a sniffer free to pick any delimiter once split "x,1,2" into garbage.
        await env.writeFile("/workspace/n.csv", "x\n1\n2\n3\n4\n5\n", BG);
        const one = await sh(`python3 /skills/data-analysis/scripts/sql.py "SELECT SUM(x) AS total FROM n" /workspace/n.csv`);
        assert.match(one.stdout, /\|\s*15\s*\|/, one.stdout + one.stderr);
        const chart = await sh(
          "python3 -c 'import pandas as pd, matplotlib.pyplot as plt; df=pd.read_csv(\"/workspace/sales.csv\"); " +
            "ax=df.groupby(\"月份\")[\"收入\"].sum().plot.bar(title=\"每月收入\"); ax.figure.savefig(\"/workspace/c.png\"); " +
            "import matplotlib; print(matplotlib.get_backend(), matplotlib.rcParams[\"font.sans-serif\"][0])' 2>&1; ls -l /workspace/c.png",
        );
        assert.match(chart.stdout, /agg WenQuanYi Zen Hei/i, chart.stdout);
        assert.doesNotMatch(chart.stdout, /missing from font|Glyph \d+/i, "Chinese glyphs render without warnings");
        assert.match(chart.stdout, /c\.png/);
        const img = await call(rec7port("analyst"), "/image?path=/workspace/c.png");
        assert.equal(img.status, 200);
        assert.equal(img.headers.get("content-type"), "image/png");
        assert.equal(Buffer.from(await img.arrayBuffer()).subarray(1, 4).toString(), "PNG");
        await env.writeFile("/workspace/x.svg", "<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>", BG);
        assert.equal((await call(rec7port("analyst"), "/image?path=/workspace/x.svg")).status, 415, "SVG is never served as an image");
      } finally {
        await env.cleanup();
      }
    }
    {
      const { env, sh } = await kitSession("writer");
      try {
        await env.writeFile("/workspace/r.md", "# 季度报告\n\n收入增长 **20%**。\n\n| 指标 | 数值 |\n|---|---|\n| 收入 | 270 |\n", BG);
        const toDocx = await sh("python3 /skills/documents/scripts/convert.py /workspace/r.md /workspace/r.docx");
        assert.match(toDocx.stdout, /wrote \/workspace\/r\.docx/, toDocx.stderr);
        const back = await sh("python3 /skills/documents/scripts/convert.py /workspace/r.docx /workspace/back.md");
        assert.match(back.stdout, /季度报告/, back.stdout + back.stderr);
        const docx = await sh("python3 -c 'from docx import Document; print(Document(\"/workspace/r.docx\").paragraphs[0].text)'");
        assert.match(docx.stdout, /季度报告/, docx.stderr);
      } finally {
        await env.cleanup();
      }
    }
    {
      const { env, sh } = await kitSession("researcher");
      try {
        const page = await sh("python3 /skills/web-research/scripts/fetch.py https://pypi.org/project/requests/ 2>&1 | head -5");
        assert.match(page.stdout, /Source: https:\/\/pypi\.org\/project\/requests\//, page.stdout);
        const doc = await sh("python3 /skills/web-research/scripts/fetch.py https://docs.python.org/3/whatsnew/3.14.html 2>&1 | head -1");
        assert.match(doc.stdout, /What\u2019s new in Python 3\.14/, `decoded as UTF-8, not ISO-8859-1: ${doc.stdout}`);
        if (engine.name === "firecracker") {
          const inside = await sh("python3 /skills/web-research/scripts/fetch.py https://100.86.7.61/ 2>&1; echo rc=$?");
          assert.doesNotMatch(inside.stdout, /rc=0/, `"*" must not reach internal addresses: ${inside.stdout}`);
        }
      } finally {
        await env.cleanup();
      }
    }

    // -- 9. tool settings and secrets are per Agent, and secrets stay out of the record ----
    const SECRET = "tok-AAAA-1234567890";
    const withSettings = async (label: string, region: string, endpoint: string) => {
      const r = await admin(SHELL, "/agents", {
        method: "POST",
        origin: shellOrigin,
        body: JSON.stringify({
          ...agentBody,
          label,
          settings: { env: { TOOL_REGION: region }, files: [{ path: "mytool/config.toml", content: `endpoint = "${endpoint}"\n` }] },
        }),
      });
      assert.equal(r.status, 201, await r.clone().text());
      return ((await r.json()) as { id: string }).id;
    };
    const agentA = await withSettings("Tool A", "eu-west", "https://a.example");
    const agentB = await withSettings("Tool B", "us-east", "https://b.example");
    const putSecret = (who: typeof admin, agentId: string, name: string, value: string) =>
      who(SHELL, `/agents/${agentId}/secrets/${name}`, { method: "PUT", origin: shellOrigin, body: JSON.stringify({ value }) });
    assert.equal((await putSecret(member, agentA, "MYTOOL_TOKEN", SECRET)).status, 403, "members cannot set secrets");
    assert.equal((await putSecret(admin, agentA, "PATH", SECRET)).status, 400, "platform variables are reserved");
    assert.equal((await putSecret(admin, agentA, "MYTOOL_TOKEN", SECRET)).status, 200);
    const adminView = await (await admin(SHELL, "/agents")).text();
    assert.ok(adminView.includes('"MYTOOL_TOKEN"') && !adminView.includes(SECRET), "names are listed, values never");
    const memberView = (await (await member(SHELL, "/agents")).json()) as { agents: Array<Record<string, unknown>> };
    assert.ok(memberView.agents.every((x) => !("settings" in x) && !("secrets" in x)), "members see neither settings nor secret names");
    assert.equal(
      (await admin(SHELL, "/agents", {
        method: "POST",
        origin: shellOrigin,
        body: JSON.stringify({ ...agentBody, settings: { files: [{ path: "../escape", content: "x" }] } }),
      })).status,
      400,
      "config paths stay inside /agent/config",
    );

    const probe = async (templateId: string) => {
      const r = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId }) });
      const rec = (await r.json()) as { id: string; port: number };
      created.push(rec.id);
      // Start the sandbox through the platform (a turn), then look inside with the daemon.
      // set, not append: section 7 leaves unused responders queued.
      faux.setResponses([fauxAssistantMessage([fauxText("ready")])]);
      await call(rec.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "start" }) });
      await waitIdle(call, rec.port);
      const env = new VsockExecutionEnv({
        transport: engine.transportFor(rec.id, store.get(rec.id)!.daemonPort),
        token: deriveToken(store.tokenSeed, rec.id),
        cwd: "/workspace",
      });
      try {
        const x = await runCollect(env, 
          'echo "region=$TOOL_REGION token=${MYTOOL_TOKEN:-none} xdg=$XDG_CONFIG_HOME"; cat "$XDG_CONFIG_HOME/mytool/config.toml"; ' +
            "touch /agent/config/w 2>/dev/null && echo WRITABLE || echo readonly; ls /run/agent-src 2>/dev/null && echo LEAK || echo hidden",
          { timeout: 30 },
        );
        assert.ok(x.ok);
        return { rec, out: x.value.stdout + x.value.stderr };
      } finally {
        await env.cleanup();
      }
    };
    const toolA = await probe(agentA);
    assert.match(toolA.out, new RegExp(`region=eu-west token=${SECRET} xdg=/agent/config`), toolA.out);
    assert.match(toolA.out, /endpoint = "https:\/\/a\.example"/);
    assert.match(toolA.out, /readonly/, "a Session cannot change its Agent's settings");
    assert.match(toolA.out, /hidden/, "the config drive itself is not in the session root");
    const toolB = await probe(agentB);
    assert.match(toolB.out, /region=us-east token=none/, `the other Agent's secret is absent: ${toolB.out}`);
    assert.match(toolB.out, /endpoint = "https:\/\/b\.example"/);
    if (engine.name === "firecracker") {
      const img = nodePath.join(stateDir, "sandboxes", toolA.rec.id, "agent-config.ext4");
      assert.equal(await fs.stat(img).then(() => true, () => false), false, "the config image is unlinked once the VMM holds it");
    }

    const seen9: Context[] = [];
    faux.setResponses([
      fauxAssistantMessage([fauxToolCall("bash", { command: "echo token=$MYTOOL_TOKEN" })], { stopReason: "toolUse" }),
      (context: Context) => {
        seen9.push(context);
        return fauxAssistantMessage([fauxText("done")]);
      },
    ]);
    await call(toolA.rec.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "show the token" }) });
    await waitIdle(call, toolA.rec.port);
    const toModel = JSON.stringify(seen9.at(-1)?.messages ?? []);
    assert.ok(toModel.includes("token=[secret:MYTOOL_TOKEN]") && !toModel.includes(SECRET), `redacted for the model: ${toModel.slice(-400)}`);
    const t9 = await transcriptText(store, toolA.rec.id);
    assert.ok(t9.includes("[secret:MYTOOL_TOKEN]") && !t9.includes(SECRET), "redacted in the transcript");
    const h9 = await (await call(toolA.rec.port, "/history")).text();
    assert.ok(!h9.includes(SECRET), "redacted in what the browser replays");

    for (const id of [toolA.rec.id, toolB.rec.id]) {
      await platform.deleteSession(id);
      created.splice(created.indexOf(id), 1);
    }
    assert.equal((await admin(SHELL, `/agents/${agentA}`, { method: "DELETE", origin: shellOrigin })).status, 200);
    const secretsFile = await fs.readFile(nodePath.join(stateDir, "secrets.json"), "utf8");
    assert.ok(!secretsFile.includes(SECRET), "deleting an Agent deletes its secrets");
    assert.equal((await fs.stat(nodePath.join(stateDir, "secrets.json"))).mode & 0o777, 0o600);

    // -- 10. an injected credential is used through the proxy, never seen in the sandbox --
    if (engine.name === "firecracker") {
      const PROBE = "probe-value-0123456789";
      const ri = await admin(SHELL, "/agents", {
        method: "POST",
        origin: shellOrigin,
        body: JSON.stringify({ ...agentBody, label: "Injector", egress: ["pypi.org", "python.org"] }),
      });
      const injector = ((await ri.json()) as { id: string }).id;
      const put = await admin(SHELL, `/agents/${injector}/secrets/PROBE_KEY`, {
        method: "PUT",
        origin: shellOrigin,
        body: JSON.stringify({ value: PROBE, inject: { host: "pypi.org", header: "X-Platform-Probe" } }),
      });
      assert.equal(put.status, 200, await put.clone().text());
      const r = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: injector }) });
      const rec = (await r.json()) as { id: string; port: number };
      created.push(rec.id);
      faux.setResponses([fauxAssistantMessage([fauxText("ready")])]);
      await call(rec.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "start" }) });
      await waitIdle(call, rec.port);
      const env = new VsockExecutionEnv({
        transport: engine.transportFor(rec.id, store.get(rec.id)!.daemonPort),
        token: deriveToken(store.tokenSeed, rec.id),
        cwd: "/workspace",
      });
      try {
        const x = await runCollect(env, 
          [
            `env | grep -c ${PROBE} || true`,
            "ls -l /agent/trust/ca-bundle.pem; touch /agent/trust/x 2>/dev/null && echo WRITABLE || echo readonly",
            "python3 -c \"import requests; print('py', requests.get('https://pypi.org/simple/requests/', timeout=60).status_code)\"",
            "curl -sS -o /dev/null -w 'curl %{http_code}\\n' https://pypi.org/simple/",
            "curl -svo /dev/null https://pypi.org/simple/ 2>&1 | grep -i 'issuer:' | sed 's/^/pypi /'",
            "curl -svo /dev/null https://docs.python.org/3/ 2>&1 | grep -i 'issuer:' | sed 's/^/docs /'",
          ].join("; "),
          { timeout: 180 },
        );
        assert.ok(x.ok);
        const out = x.value.stdout + x.value.stderr;
        assert.match(out, /^0$/m, `the injected value is not in the sandbox's environment: ${out}`);
        assert.match(out, /-rw-r--r--\s+1 root\s+root .*ca-bundle\.pem/, out);
        assert.match(out, /readonly/, "the trust bundle cannot be replaced by the tenant");
        assert.match(out, /^py 200$/m, `Python trusts the proxy's certificate: ${out}`);
        assert.match(out, /^curl 200$/m, `curl trusts it: ${out}`);
        assert.match(out, /^pypi .*agent-platform egress CA/m, `the injected host is terminated by the platform: ${out}`);
        assert.match(out, /^docs .*issuer:/m, out);
        assert.doesNotMatch(out, /^docs .*agent-platform egress CA/m, "every other host stays end-to-end TLS");
      } finally {
        await env.cleanup();
      }
      const audit10 = await fs.readFile(nodePath.join(stateDir, "sandboxes", rec.id, "egress.log"), "utf8");
      assert.match(audit10, /"decision":"inject","target":"pypi\.org:443".*"status":200.*"headers":\["X-Platform-Probe"\]/, audit10.slice(-600));
      assert.ok(!audit10.includes(PROBE), "the audit log never holds the value");
      await platform.deleteSession(rec.id);
      created.splice(created.indexOf(rec.id), 1);
      await admin(SHELL, `/agents/${injector}`, { method: "DELETE", origin: shellOrigin });
    }

    // -- 11. internal endpoints: plain TCP to an approved private host:port, nothing else --
    if (engine.name === "firecracker") {
      const body11 = { ...agentBody, label: "Warehouse", egress: [], endpoints: ["warehouse.e2e.internal:5432", "10.99.0.8:3306", `self.e2e.internal:${SHELL}`] };
      const r11 = await admin(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify(body11) });
      assert.equal(r11.status, 201, await r11.clone().text());
      const wh = ((await r11.json()) as { id: string }).id;
      const r = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: wh }) });
      const rec = (await r.json()) as { id: string; port: number };
      created.push(rec.id);
      const contexts11: Context[] = [];
      faux.setResponses([(context: Context) => {
        contexts11.push(context);
        return fauxAssistantMessage([fauxText("ready")]);
      }]);
      await call(rec.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "start" }) });
      await waitIdle(call, rec.port);
      // pi-ai 1.0 carries the system prompt as transcript system messages, so look at the whole request.
      assert.match(JSON.stringify(contexts11[0] ?? ""), /warehouse\.e2e\.internal:5432.*10\.99\.0\.8:3306 \(connect to 127\.0\.0\.11:3306\)/, "the model is told how to reach them");
      const env = new VsockExecutionEnv({
        transport: engine.transportFor(rec.id, store.get(rec.id)!.daemonPort),
        token: deriveToken(store.tokenSeed, rec.id),
        cwd: "/workspace",
      });
      const probe = `
import socket, sys
def talk(host, port):
    try:
        s = socket.create_connection((host, port), timeout=10)
        got = s.recv(100)
        s.sendall(b"ping")
        got += s.recv(100)
        return got.decode().replace("\\n", "|")
    except Exception as e:
        return "ERR " + type(e).__name__
def connect_via_proxy(target):
    s = socket.create_connection(("127.0.0.1", 3128), timeout=10)
    s.sendall(("CONNECT %s HTTP/1.1\\r\\n\\r\\n" % target).encode())
    return s.recv(200).decode().split("\\r\\n")[0]
print("named", talk("warehouse.e2e.internal", 5432))
print("alias", talk("127.0.0.11", 3306))
print("otherport", talk("warehouse.e2e.internal", 5433))
print("unlisted", connect_via_proxy("10.99.0.9:5432"))
print("hostself", connect_via_proxy("127.0.0.1:${SHELL}"))
print("selfep", talk("self.e2e.internal", ${SHELL}))
`;
      try {
        await env.writeFile("/workspace/probe.py", probe, BG);
        const run = async () => {
          const x = await runCollect(env, "cat /etc/hosts; python3 /workspace/probe.py", { timeout: 60 });
          assert.ok(x.ok);
          return x.value.stdout + x.value.stderr;
        };
        const out = await run();
        assert.match(out, /127\.0\.0\.10\s+warehouse\.e2e\.internal/, out);
        assert.match(out, /^named WAREHOUSE-READY\|echo:ping$/m, `by name, server speaks first: ${out}`);
        assert.match(out, /^alias WAREHOUSE-READY\|echo:ping$/m, `an IP endpoint through its alias: ${out}`);
        assert.match(out, /^otherport ERR /m, out);
        assert.match(out, /^unlisted HTTP\/1\.1 403/m, out);
        assert.match(out, /^hostself HTTP\/1\.1 403/m, out);
        assert.match(out, /^selfep (ERR .*)?$/m, `the platform host is never an endpoint: ${out}`);
        // Removing the endpoint applies to the next connection, without a restart.
        await admin(SHELL, `/agents/${wh}`, { method: "PUT", origin: shellOrigin, body: JSON.stringify({ ...body11, endpoints: ["10.99.0.8:3306", `self.e2e.internal:${SHELL}`] }) });
        const after = await run();
        // The guest listener still accepts, then egressfwd closes it on the proxy's 403.
        assert.match(after, /^named (ERR .*)?$/m, `a removed endpoint is refused at once: ${after}`);
        assert.match(after, /^alias WAREHOUSE-READY/m, after);
      } finally {
        await env.cleanup();
      }
      const audit11 = await fs.readFile(nodePath.join(stateDir, "sandboxes", rec.id, "egress.log"), "utf8");
      assert.match(audit11, /"decision":"allow","target":"warehouse\.e2e\.internal:5432","address":"10\.99\.0\.7","endpoint":true/);
      assert.match(audit11, /"decision":"deny","target":"self\.e2e\.internal:18787".*an address of the platform host/);
      assert.match(audit11, /"decision":"deny","target":"warehouse\.e2e\.internal:5432".*not one of this Agent's internal endpoints/, "the removal, audited");
      await platform.deleteSession(rec.id);
      created.splice(created.indexOf(rec.id), 1);
      await admin(SHELL, `/agents/${wh}`, { method: "DELETE", origin: shellOrigin });
    }

    // -- 12. reference files: admin-managed, read-only at /agent/data, per Agent, per start --
    {
      const mkAgent = async (label: string) =>
        ((await (await admin(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify({ ...agentBody, label }) })).json()) as { id: string }).id;
      const withData = await mkAgent("With data");
      const without = await mkAgent("Without data");
      const putData = (who: typeof admin, id: string, name: string, bytes: Buffer | string) =>
        who(SHELL, `/agents/${id}/data/${encodeURIComponent(name)}`, { method: "PUT", origin: shellOrigin, body: typeof bytes === "string" ? bytes : new Uint8Array(bytes) });
      const binary = Buffer.from(Array.from({ length: 256 }, (_, i) => i));
      assert.equal((await putData(member, withData, "x.txt", "no")).status, 403, "members cannot add reference files");
      assert.equal((await putData(admin, withData, "术语表.md", "# 术语\n毛利率: gross margin\n")).status, 200);
      assert.equal((await putData(admin, withData, "bytes.bin", binary)).status, 200);
      assert.equal((await putData(admin, withData, ".hidden", "x")).status, 400);
      assert.equal((await putData(admin, withData, "huge.bin", Buffer.alloc((1 << 20) + 1))).status, 400, "per-file limit");
      assert.equal((await putData(admin, withData, "fill1.bin", Buffer.alloc(900 << 10))).status, 200);
      assert.equal((await putData(admin, withData, "fill2.bin", Buffer.alloc(900 << 10))).status, 400, "per-Agent total (1.5 MiB)");
      assert.equal((await admin(SHELL, `/agents/${withData}/data/fill1.bin`, { method: "DELETE", origin: shellOrigin })).status, 200);
      const listed = ((await (await admin(SHELL, "/agents")).json()) as { agents: Array<{ id: string; data?: Array<{ name: string }> }> })
        .agents.find((x) => x.id === withData)!.data!.map((f) => f.name);
      assert.deepEqual(listed, ["bytes.bin", "术语表.md"]);

      const open12 = async (templateId: string) => {
        const r = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId }) });
        const rec = (await r.json()) as { id: string; port: number };
        created.push(rec.id);
        const seen: Context[] = [];
        faux.setResponses([(context: Context) => (seen.push(context), fauxAssistantMessage([fauxText("ok")]))]);
        await call(rec.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "start" }) });
        await waitIdle(call, rec.port);
        const env = new VsockExecutionEnv({ transport: engine.transportFor(rec.id, store.get(rec.id)!.daemonPort), token: deriveToken(store.tokenSeed, rec.id), cwd: "/workspace" });
        return { rec, env, prompt: JSON.stringify(seen[0] ?? "") };
      };
      const a12 = await open12(withData);
      try {
        const x = await runCollect(a12.env, "ls /agent/data; cat /agent/data/术语表.md; sha256sum /agent/data/bytes.bin; touch /agent/data/new 2>/dev/null && echo WRITABLE || echo readonly", { timeout: 30 });
        assert.ok(x.ok);
        const out = x.value.stdout;
        assert.match(out, /bytes\.bin\n术语表\.md/, out);
        assert.match(out, /毛利率: gross margin/);
        const sha = (await import("node:crypto")).createHash("sha256").update(binary).digest("hex");
        assert.ok(out.includes(sha), "binary content arrives byte-exact");
        assert.match(out, /readonly/, "a Session cannot change its Agent's reference files");
        assert.match(a12.prompt, /\/agent\/data\/术语表\.md/, "the model is told which files exist");
      } finally {
        await a12.env.cleanup();
      }
      const b12 = await open12(without);
      try {
        const y = await runCollect(b12.env, "ls /agent/data 2>&1 || true", { timeout: 30 });
        assert.ok(y.ok && !y.value.stdout.includes("术语表"), `another Agent has no such files: ${y.ok ? y.value.stdout : ""}`);
        assert.doesNotMatch(b12.prompt, /\/agent\/data/);
      } finally {
        await b12.env.cleanup();
      }
      // A change applies from the next start, and a running Session keeps what it started with.
      assert.equal((await admin(SHELL, `/agents/${withData}/data/bytes.bin`, { method: "DELETE", origin: shellOrigin })).status, 200);
      const c12 = await open12(withData);
      try {
        const z = await runCollect(c12.env, "ls /agent/data", { timeout: 30 });
        assert.ok(z.ok && !z.value.stdout.includes("bytes.bin") && z.value.stdout.includes("术语表.md"), z.ok ? z.value.stdout : "");
      } finally {
        await c12.env.cleanup();
      }
      for (const r of [a12.rec, b12.rec, c12.rec]) {
        await platform.deleteSession(r.id);
        created.splice(created.indexOf(r.id), 1);
      }
      for (const id of [withData, without]) assert.equal((await admin(SHELL, `/agents/${id}`, { method: "DELETE", origin: shellOrigin })).status, 200);
      await assert.rejects(fs.stat(nodePath.join(stateDir, "agent-data", withData)), "deleting the Agent deletes its files");
      if (engine.name === "firecracker") {
        const imgs = await fs.readdir(nodePath.join(stateDir, "sandboxes", ".agent-data")).catch(() => [] as string[]);
        assert.ok(!imgs.some((f) => f.startsWith(`${withData}-`)), `and its images: ${imgs}`);
      }
    }

    // -- 13. kits authored by an admin: validated, used by an Agent, edited, removed --------
    {
      assert.equal((await member(SHELL, "/kits")).status, 403, "members cannot see kits");
      const list = (await (await admin(SHELL, "/kits")).json()) as { kits: Array<{ name: string; custom: boolean }> };
      assert.ok(list.kits.some((k) => k.name === "analysis" && !k.custom));
      const builtinFiles = (await (await admin(SHELL, "/kits/analysis")).json()) as { files: Array<{ path: string }> };
      assert.ok(builtinFiles.files.some((f) => f.path === "skills/data-analysis/SKILL.md"), "a built-in kit can be read as a template");
      const manifest = (word: string) => JSON.stringify({
        name: "shout",
        label: "Shout",
        description: "Repeat a word in capitals",
        parameters: { type: "object", properties: { word: { type: "string" } }, required: ["word"] },
        run: { exec: { argv: ["python3", "/skills/shouting/scripts/shout.py", word, "{{word}}"] } },
      });
      const kitFiles = (word: string) => [
        { path: "tools/shout.json", content: manifest(word) },
        { path: "skills/shouting/SKILL.md", content: "---\nname: shouting\ndescription: Shout words when asked.\n---\nUse the shout tool.\n" },
        { path: "skills/shouting/scripts/shout.py", content: "import sys\nprint(sys.argv[1] + ':' + sys.argv[2].upper())\n" },
      ];
      const putKit = (name: string, files: unknown) => admin(SHELL, `/kits/${name}`, { method: "PUT", origin: shellOrigin, body: JSON.stringify({ files }) });
      assert.equal((await putKit("analysis", kitFiles("v1"))).status, 400, "a built-in kit cannot be overwritten");
      const bad = await putKit("my-kit", [{ path: "tools/shout.json", content: "{not json" }]);
      assert.equal(bad.status, 400);
      assert.match(((await bad.json()) as { error: string }).error, /tools\/shout\.json/, "the reason names the file");
      assert.equal((await putKit("my-kit", [{ path: "tools/bash.json", content: manifest("x").replace('"shout"', '"bash"') }])).status, 400, "a kit tool cannot shadow a platform tool");
      assert.equal((await putKit("my-kit", [{ path: "../escape.json", content: "{}" }])).status, 400);
      assert.equal((await putKit("my-kit", kitFiles("v1"))).status, 200);
      assert.equal((await member(SHELL, "/kits/my-kit", { method: "PUT", origin: shellOrigin, body: JSON.stringify({ files: kitFiles("x") }) })).status, 403);

      const ka = ((await (await admin(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify({ ...agentBody, label: "Shouter", kit: "my-kit" }) })).json()) as { id: string }).id;
      const shoutOnce = async () => {
        const r = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId: ka }) });
        const rec = (await r.json()) as { id: string; port: number };
        created.push(rec.id);
        faux.setResponses([
          fauxAssistantMessage([fauxToolCall("shout", { word: "hello; rm -rf /" })], { stopReason: "toolUse" }),
          fauxAssistantMessage([fauxText("done")]),
        ]);
        await call(rec.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "shout" }) });
        await waitIdle(call, rec.port);
        const h = (await (await call(rec.port, "/history")).json()) as Array<{ type: string; data: { name?: string; output?: string } }>;
        await platform.deleteSession(rec.id);
        created.splice(created.indexOf(rec.id), 1);
        return h.find((f) => f.type === "tool_end" && f.data.name === "shout")?.data.output ?? "";
      };
      assert.equal((await shoutOnce()).trim(), "v1:HELLO; RM -RF /", "the custom tool runs in the sandbox, its argument one argv element");
      assert.equal((await putKit("my-kit", kitFiles("v2"))).status, 200);
      assert.equal((await shoutOnce()).trim(), "v2:HELLO; RM -RF /", "an edited kit applies to the next session start");
      assert.equal((await admin(SHELL, "/kits/my-kit", { method: "DELETE", origin: shellOrigin })).status, 409, "not while an Agent uses it");
      assert.equal((await admin(SHELL, `/agents/${ka}`, { method: "DELETE", origin: shellOrigin })).status, 200);
      assert.equal((await admin(SHELL, "/kits/my-kit", { method: "DELETE", origin: shellOrigin })).status, 200);
      assert.ok(!((await (await admin(SHELL, "/kits")).json()) as { kits: Array<{ name: string }> }).kits.some((k) => k.name === "my-kit"));
    }

    // -- 14. remote MCP: per-Agent servers, allow list, injected credential, redaction ------
    {
      const mcpServer = await startTestMcpServer();
      try {
        const wikiBody = { ...agentBody, label: "Wiki user", mcp: [{ name: "wiki", url: mcpServer.url, allow: ["echo", "whoami"] }] };
        const bad = await admin(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify({ ...wikiBody, mcp: [{ name: "Wiki", url: "ftp://x" }] }) });
        assert.equal(bad.status, 400, "MCP names and URLs are validated");
        const wa = ((await (await admin(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify(wikiBody) })).json()) as { id: string }).id;
        const plain = ((await (await admin(SHELL, "/agents", { method: "POST", origin: shellOrigin, body: JSON.stringify({ ...agentBody, label: "No MCP" }) })).json()) as { id: string }).id;
        const WIKI = "wiki-secret-0123456789";
        assert.equal((await admin(SHELL, `/agents/${wa}/secrets/WIKI_TOKEN`, {
          method: "PUT", origin: shellOrigin,
          body: JSON.stringify({ value: WIKI, inject: { host: "127.0.0.1", header: "Authorization", prefix: "Bearer " } }),
        })).status, 200);
        assert.equal((await member(SHELL, `/agents/${wa}/mcp`)).status, 403, "members cannot inspect MCP servers");
        const check = (await (await admin(SHELL, `/agents/${wa}/mcp`)).json()) as { servers: Array<{ ok: boolean; tools: Array<{ remoteName: string; allowed: boolean }> }> };
        assert.ok(check.servers[0]!.ok);
        assert.deepEqual(check.servers[0]!.tools.map((t) => [t.remoteName, t.allowed]), [["echo", true], ["add", false], ["whoami", true]]);

        const run14 = async (templateId: string, steps: Array<ReturnType<typeof fauxAssistantMessage>>) => {
          const r = await call(SHELL, "/sessions", { method: "POST", origin: shellOrigin, body: JSON.stringify({ templateId }) });
          const rec = (await r.json()) as { id: string; port: number };
          created.push(rec.id);
          const seen: Context[] = [];
          faux.setResponses(steps.map((m) => (context: Context) => (seen.push(context), m)));
          await call(rec.port, "/prompt", { method: "POST", body: JSON.stringify({ text: "use the wiki" }) });
          await waitIdle(call, rec.port);
          const h = (await (await call(rec.port, "/history")).json()) as Array<{ type: string; data: { name?: string; output?: string; isError?: boolean } }>;
          return { rec, seen, h };
        };
        const w = await run14(wa, [
          fauxAssistantMessage([fauxToolCall("wiki__whoami", { path: "/srv/docs/handbook" })], { stopReason: "toolUse" }),
          fauxAssistantMessage([fauxToolCall("wiki__echo", { text: "你好" })], { stopReason: "toolUse" }),
          fauxAssistantMessage([fauxText("done")]),
        ]);
        const offered = JSON.stringify(w.seen[0] ?? "");
        assert.ok(offered.includes("wiki__echo") && offered.includes("wiki__whoami"), "allowed MCP tools are offered to the model");
        assert.ok(!offered.includes("wiki__add"), "a tool outside the allow list is not");
        const who = w.h.find((f) => f.type === "tool_end" && f.data.name === "wiki__whoami");
        assert.ok(who && !who.data.isError, `a remote 'path' is not a sandbox path: ${JSON.stringify(who)}`);
        assert.match(who.data.output ?? "", /auth=Bearer \[secret:WIKI_TOKEN\] path=\/srv\/docs\/handbook/, "the credential reached the server, and its echo is redacted");
        assert.match(w.h.find((f) => f.type === "tool_end" && f.data.name === "wiki__echo")?.data.output ?? "", /echo: 你好/);
        assert.ok(mcpServer.calls.includes("whoami:/srv/docs/handbook") && mcpServer.calls.includes("echo:你好"));
        const t14 = await transcriptText(store, w.rec.id);
        assert.ok(!t14.includes(WIKI), "the credential is nowhere in the conversation store");

        const p = await run14(plain, [fauxAssistantMessage([fauxText("no wiki here")])]);
        assert.ok(!JSON.stringify(p.seen[0] ?? "").includes("wiki__"), "another Agent has no MCP tools");
        for (const id of [w.rec.id, p.rec.id]) {
          await platform.deleteSession(id);
          created.splice(created.indexOf(id), 1);
        }
        for (const id of [wa, plain]) assert.equal((await admin(SHELL, `/agents/${id}`, { method: "DELETE", origin: shellOrigin })).status, 200);
      } finally {
        await mcpServer.close();
      }
    }
  } finally {
    warehouse.close();
    for (const id of created) await platform.deleteSession(id).catch(() => {});
    await platform.close().catch(() => {});
    await fs.rm(stateDir, { recursive: true, force: true });
  }
});
