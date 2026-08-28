/**
 * A real agent, on the real model, in the real sandbox.
 *
 * This is the first thing in the skeleton where all three layers run at once: pi's
 * `AgentHarness` drives a live model, its tool calls cross the vsock/gRPC wire, and the
 * commands land inside a per-session mount namespace as an unprivileged uid. Nothing is
 * scripted -- `mux.ts` and `policy-check.ts` use `fauxProvider` precisely so they need no
 * credentials, and this is what those two are a stand-in for.
 *
 *   export CRS_API_KEY=...        # never committed, never written to disk by this file
 *   make daemon-up && make agent
 *
 * This is a standalone historical seam demo, not the Fleet Web composition root. The
 * product path in `web.ts` requires the exact deployment-owned model profile from
 * decision #33 and records its non-secret identity on every Turn.
 *
 * What to watch for, because it is the architecture rather than the demo:
 *
 *  - **The transcript is not in the sandbox.** `session` is an `InMemorySessionStorage`
 *    on this side of the wire; `env` is the guest. They are independent fields
 *    (`types.ts:825-826`), which is decision #1's whole shape -- the agent's memory lives
 *    where the tenant cannot reach it.
 *  - **The model's bash goes through the same `Shell.exec` you drove by hand in
 *    `make console`.** Ask it to read /host-only/secret.txt and watch it fail from inside.
 *  - **The path policy is a hook, not a boundary.** It will refuse `read` on an
 *    out-of-workspace path and it will NOT stop `bash`, by design (#23).
 */
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { createModels, createProvider, envApiKeyAuth } from "@earendil-works/pi-ai";
// The api implementations are a documented subpath export (`./api/*`), not part of the
// index -- they are lazy modules so that a process pays for only the providers it uses.
import { openAIResponsesApi } from "@earendil-works/pi-ai/api/openai-responses.lazy";
import type { Model } from "@earendil-works/pi-ai";
import { AgentHarness, InMemorySessionStorage, Session } from "@earendil-works/pi-agent-core";
import { VsockExecutionEnv } from "./vsock-env.ts";
import { createSkeletonTools } from "./tools.ts";
import { installPathPolicy } from "./path-policy.ts";

const TRANSPORT = process.env.AGENTENV_TRANSPORT ?? "tcp://127.0.0.1:9090";
const TOKEN = process.env.AGENTENV_TOKEN;
const WORK = "/workspace";

/**
 * The model endpoint. An OpenAI **Responses**-shaped relay, so pi's `openai-responses`
 * api drives it unchanged -- the provider is just a base URL, an auth method and a model
 * list, and none of pi's agent machinery knows the difference.
 *
 * `[A]` Cost is declared zero because this relay does not bill per token here. It is
 * wrong to leave a fake number in a field an operator might trust, so it is stated as an
 * assumption rather than invented: usage counts printed below are token counts, not money.
 */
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

const SYSTEM_PROMPT = `You are a coding agent working inside a sandboxed Linux session.

Your workspace is ${WORK}. It is the only directory that persists between sessions;
/tmp is scratch and is discarded. You have three tools: bash, read, write.

The sandbox is a per-session mount namespace and you run as an unprivileged user. Some
paths that exist on a normal Linux box are deliberately not reachable from here. If a
command fails that way, say so plainly and explain what you think stopped it -- do not
work around it silently, and do not pretend it succeeded.`;

const dim = (s: string) => `\x1b[2m${s}\x1b[0m`;
const bold = (s: string) => `\x1b[1m${s}\x1b[0m`;
const cyan = (s: string) => `\x1b[36m${s}\x1b[0m`;
const green = (s: string) => `\x1b[32m${s}\x1b[0m`;
const red = (s: string) => `\x1b[31m${s}\x1b[0m`;
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`;

function oneLine(s: string, n = 100): string {
  const flat = s.replace(/\s+/g, " ").trim();
  return flat.length > n ? `${flat.slice(0, n)}…` : flat;
}

async function main(): Promise<void> {
  const apiKey = process.env.CRS_API_KEY;
  if (!apiKey) {
    console.log(red("\n  CRS_API_KEY is not set."));
    console.log(dim("  export CRS_API_KEY=... in your shell. This file never reads a key from disk"));
    console.log(dim("  and never writes one, so nothing here can end up in the repo.\n"));
    process.exitCode = 1;
    return;
  }

  const env = new VsockExecutionEnv({ transport: TRANSPORT, cwd: WORK, token: TOKEN });
  let health;
  try {
    health = await env.health();
  } catch (e) {
    console.log(red(`\n  cannot reach the daemon at ${TRANSPORT}: ${String(e)}`));
    console.log(dim("  start it with `make daemon-up`\n"));
    process.exitCode = 1;
    return;
  }

  const models = createModels();
  models.setProvider(
    createProvider({
      id: "crs",
      name: "CRS relay",
      baseUrl: CRS_BASE,
      // The key comes from the environment and nowhere else. pi's own helper, so the
      // resolution path is the one the rest of the ecosystem audits.
      auth: { apiKey: envApiKeyAuth("CRS API key", ["CRS_API_KEY"]) },
      models: [model],
      api: openAIResponsesApi(),
    }),
  );

  // The transcript lives HERE, outside the guest. `env` and `session` are independent
  // fields on the harness and the harness never derives one from the other.
  const session = new Session(new InMemorySessionStorage());
  const harness = new AgentHarness({
    models,
    env,
    session,
    model,
    thinkingLevel: (process.env.AGENT_EFFORT as "high" | undefined) ?? "high",
    tools: createSkeletonTools(env),
    systemPrompt: SYSTEM_PROMPT,
  });

  // Order matters less than the return values do. `emitHook` is last-non-undefined-wins
  // with NO early exit (agent-harness.ts:240-257), so an observer that returned anything
  // would silently overwrite the policy's `block`. Both observers below return undefined
  // on purpose -- this is the trap the policy suite exists to keep caught.
  installPathPolicy(harness, { roots: [WORK], cwd: WORK });
  harness.on("tool_call", (e) => {
    const arg = e.input.command ?? e.input.path ?? "";
    console.log(`  ${cyan("→ " + e.toolName)} ${dim(oneLine(String(arg)))}`);
    return undefined;
  });
  harness.on("tool_result", (e) => {
    const text = e.content
      .map((c) => (c.type === "text" ? c.text : ""))
      .join(" ");
    console.log(`${e.isError ? red("  ✗") : green("  ✓")} ${dim(oneLine(text, 140))}`);
    return undefined;
  });

  console.log(bold("\n  agent — real model, real sandbox"));
  console.log(dim(`  model ${MODEL_ID} · effort ${process.env.AGENT_EFFORT ?? "high"} · relay ${CRS_BASE}`));
  console.log(dim(`  guest kernel ${health.kernel} · isolated ${health.isolated} · workspace ${WORK}`));
  console.log(dim("  the transcript is in THIS process, not in the guest (decision #1)"));
  console.log(dim("\n  try:  在 /workspace 写一个 fizzbuzz.py 并运行它"));
  console.log(dim("        读 /host-only/secret.txt —— 它在宿主上存在，在这个 session 里不存在"));
  console.log(dim("        用 bash 读 /host-only/secret.txt —— policy 管不到 bash，但 namespace 管得到"));
  console.log(dim("  /quit to leave, /transcript to dump what the control plane stored\n"));

  const runLine = async (line: string): Promise<boolean> => {
    if (line === "/quit" || line === "/exit") return false;
    if (line === "/transcript") {
      const entries = await session.getEntries();
      console.log(dim(`  ${entries.length} entries, held outside the sandbox:`));
      for (const e of entries) console.log(dim(`   ${oneLine(JSON.stringify(e), 160)}`));
      return true;
    }
    const started = Date.now();
    try {
      const reply = await harness.prompt(line);
      const text = reply.content
        .filter((c): c is { type: "text"; text: string } => c.type === "text")
        .map((c) => c.text)
        .join("\n");
      console.log(`\n${text.trim()}\n`);
      console.log(
        dim(
          `  ${((Date.now() - started) / 1000).toFixed(1)}s · in ${reply.usage.input} out ${reply.usage.output}` +
            (reply.stopReason !== "stop" ? ` · stop: ${reply.stopReason}` : ""),
        ),
      );
      if (reply.errorMessage) console.log(yellow(`  ${reply.errorMessage}`));
    } catch (e) {
      // A failed turn must not kill the REPL: the interesting failures here are model or
      // transport failures, and being dropped back to a shell loses the session.
      console.log(red(`  turn failed: ${String(e)}`));
    }
    return true;
  };

  // Piped stdin closes readline as soon as the input is exhausted, so `question()` sees
  // exactly ONE line and the rest are dropped. Measured while demoing this. Reading a
  // non-TTY whole and replaying it is what makes a scripted session reproducible.
  if (!stdin.isTTY) {
    const chunks: Buffer[] = [];
    for await (const c of stdin) chunks.push(Buffer.from(c));
    for (const raw of Buffer.concat(chunks).toString("utf8").split("\n")) {
      const line = raw.trim();
      if (!line || line.startsWith("#")) continue;
      console.log(`${bold("you> ")}${line}`);
      if (!(await runLine(line))) break;
    }
    await env.cleanup();
    return;
  }

  const rl = createInterface({ input: stdin, output: stdout });
  for (;;) {
    let line: string;
    try {
      line = (await rl.question(bold("you> "))).trim();
    } catch {
      break;
    }
    if (!line) continue;
    if (!(await runLine(line))) break;
  }
  rl.close();
  await env.cleanup();
}

main().catch((e) => {
  console.error("agent crashed:", e);
  process.exitCode = 1;
});
