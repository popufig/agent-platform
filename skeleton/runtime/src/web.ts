/**
 * Entry point: read the environment, wire the real model provider, start the platform.
 *
 *   export CRS_API_KEY=...
 *   make up                               # then open the printed login URL
 *   WEB_BIND_IP=$(tailscale ip -4) make up  # reachable from your other Tailnet devices
 *
 * The key is read from the environment only; this process never writes it anywhere, and
 * it never reaches a sandbox or the browser.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import * as os from "node:os";
import { createModels, createProvider, envApiKeyAuth } from "@earendil-works/pi-ai";
import { openAIResponsesApi } from "@earendil-works/pi-ai/api/openai-responses.lazy";
import type { Model } from "@earendil-works/pi-ai";
import { loadSeed, type Effort } from "./templates.ts";
import { AgentStore } from "./agents.ts";
import { UserStore } from "./users.ts";
import { SecretStore } from "./secrets.ts";
import { AgentDataStore } from "./agent-data.ts";
import { KitStore } from "./kits.ts";
import { Monitor, markRunning, webhookNotifier, type WebhookKind } from "./monitor.ts";
import { McpHub } from "./mcp.ts";
import { tailscaleResolver } from "./identity.ts";
import { StateStore, defaultStateDir, portRangesFromEnv } from "./state.ts";
import { startPlatform } from "./server.ts";
import { createEngine, defaultEngineName } from "./sandbox.ts";

const CRS_BASE = process.env.CRS_BASE_URL ?? "http://100.121.58.122:38780/openai/v1";
const DEFAULT_MODEL = process.env.AGENT_MODEL ?? "gpt-5.6-sol";
const DEFAULT_EFFORT = (process.env.AGENT_EFFORT ?? "high") as Effort;
/** Models an Agent may be configured with; the relay must serve every one of them. */
const MODELS = [...new Set([DEFAULT_MODEL, ...(process.env.AGENT_MODELS ?? "").split(",").map((m) => m.trim()).filter(Boolean)])];
const SHELL_PORT = Number(process.env.WEB_PORT ?? 8787);
const CONTEXT_WINDOW = Number(process.env.AGENT_CONTEXT_WINDOW ?? 272_000);
const BIND_IP = process.env.WEB_BIND_IP ?? "127.0.0.1";

const modelFor = (id: string): Model<"openai-responses"> => ({
  id,
  name: `${id} (via relay)`,
  api: "openai-responses",
  provider: "crs",
  baseUrl: CRS_BASE,
  reasoning: true,
  input: ["text"],
  cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
  // The relay's real window for these models (pi's config says 272k); compaction triggers
  // `reserveTokens` below it, so overstating it means compacting too late.
  contextWindow: CONTEXT_WINDOW,
  maxTokens: 128_000,
});

/**
 * Loopback, or the Tailscale CGNAT range. Wildcard, hostname, LAN and public binds are
 * refused: this process holds the model key and a root handle on every daemon, and its
 * only credential is one shared token over plain HTTP. Tailscale supplies the encryption.
 */
function checkBindIp(ip: string): void {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  const [a, b] = m ? [Number(m[1]), Number(m[2])] : [NaN, NaN];
  const loopback = a === 127;
  const tailnet = a === 100 && b >= 64 && b <= 127;
  if (!m || !(loopback || tailnet)) {
    throw new Error(`WEB_BIND_IP must be a loopback or Tailscale (100.64.0.0/10) IPv4 address, got ${JSON.stringify(ip)}`);
  }
}

function positive(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) throw new Error(`${name} must be a positive number`);
  return n;
}

/**
 * CRS_API_KEY_COMMAND: a command that prints the key (like an apiKeyHelper), so a service
 * can take it from an existing secret store instead of a new file. The key lands in this
 * process's environment only; it is never written anywhere by the platform.
 */
function loadKeyFromCommand(): void {
  const cmd = process.env.CRS_API_KEY_COMMAND;
  if (process.env.CRS_API_KEY || !cmd) return;
  const key = execFileSync("/bin/sh", ["-c", cmd], { encoding: "utf8", timeout: 10_000, stdio: ["ignore", "pipe", "inherit"] }).trim();
  if (!key) throw new Error("CRS_API_KEY_COMMAND printed nothing");
  process.env.CRS_API_KEY = key;
  delete process.env.CRS_API_KEY_COMMAND;
}

async function main(): Promise<void> {
  loadKeyFromCommand();
  if (!process.env.CRS_API_KEY) {
    throw new Error("CRS_API_KEY is not set. This process never reads a key from disk and never writes one.");
  }
  if (!["low", "medium", "high"].includes(DEFAULT_EFFORT)) throw new Error("AGENT_EFFORT must be low, medium or high");
  checkBindIp(BIND_IP);

  const store = await StateStore.open(defaultStateDir(), portRangesFromEnv());
  const kits = await KitStore.open(store.dir);
  const agents = await AgentStore.open({
    stateDir: store.dir,
    kits: () => kits.list(),
    models: MODELS,
    seed: await loadSeed({ model: DEFAULT_MODEL, effort: DEFAULT_EFFORT }),
  });

  // PLATFORM_ADMINS (comma-separated logins) seeds an EMPTY user list; afterwards admins
  // invite people in the UI.
  const users = await UserStore.open(
    store.dir,
    (process.env.PLATFORM_ADMINS ?? "").split(",").map((l) => l.trim().toLowerCase()).filter(Boolean),
  );
  const tailnet = BIND_IP.startsWith("100.");
  if (tailnet && users.list().length === 0) {
    console.warn("  no users yet: set PLATFORM_ADMINS=you@example.com to let Tailscale logins in; only the operator token works now");
  }

  const modelById = new Map(MODELS.map((id) => [id, modelFor(id)]));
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

  // ALERT_WEBHOOK_URL is a credential of sorts (anyone holding it can post to the channel):
  // it comes from the environment and is never logged.
  const hook = process.env.ALERT_WEBHOOK_URL;
  const kind = (process.env.ALERT_WEBHOOK_KIND ?? "generic") as WebhookKind;
  if (!["feishu", "wecom", "slack", "generic"].includes(kind)) throw new Error("ALERT_WEBHOOK_KIND must be feishu, wecom, slack or generic");
  const monitor = new Monitor({
    name: process.env.PLATFORM_NAME ?? "agent-platform",
    stateDir: store.dir,
    // backup.sh's own default, watched only where backups are actually being made.
    backupDir: process.env.BACKUP_DIR || (existsSync(`${os.homedir()}/agent-platform-backups`) ? `${os.homedir()}/agent-platform-backups` : undefined),
    notify: hook ? webhookNotifier(hook, kind, (l) => console.log(l)) : undefined,
    log: (l) => console.log(l),
  });
  const running = await markRunning(store.dir);

  const secrets = await SecretStore.open(store.dir);
  const engine = createEngine(defaultEngineName(), store.dir);
  console.log(`\n  state      ${store.dir}`);
  console.log(`  sandboxes  ${engine.name}`);
  const platform = await startPlatform({
    store,
    agents,
    secrets,
    kits,
    monitor,
    mcp: new McpHub({ injections: (id) => secrets.injections(id), log: (l) => console.log(l) }),
    data: new AgentDataStore(store.dir, {
      fileMax: positive("AGENT_DATA_FILE_MB", 500) * (1 << 20),
      agentMax: positive("AGENT_DATA_AGENT_MB", 2048) * (1 << 20),
    }),
    users,
    // On a tailnet bind, people are identified by Tailscale; on loopback only the operator token exists.
    resolvePeer: tailnet ? tailscaleResolver() : undefined,
    idleStopMs: positive("IDLE_STOP_MINUTES", 30) * 60_000,
    maxRunning: positive("MAX_RUNNING_SANDBOXES", 20),
    maxSessionsPerUser: positive("MAX_SESSIONS_PER_USER", 10),
    engine,
    bindHost: BIND_IP,
    shellPort: SHELL_PORT,
    models,
    modelRef: (id) => {
      if (!modelById.has(id)) throw new Error(`model ${JSON.stringify(id)} is not in AGENT_MODELS`);
      return { provider: "crs", modelId: id };
    },
  });
  console.log(`\n  agent platform   ${platform.shellUrl}`);
  // The login URL carries the operator token: print it to a terminal, never into a log
  // (under systemd stdout is the journal, which persists and is readable by log admins).
  if (process.stdout.isTTY) console.log(`  operator login   ${platform.loginUrl}\n`);
  else console.log(`  operator login   token in ${store.dir}/access-token (not logged)\n`);

  if (running.uncleanBefore) await monitor.announce("restarted after the previous run ended without a clean shutdown (crash, kill or power loss); interrupted turns resume");
  await monitor.check();
  monitor.start();
  console.log(`  alerts           ${hook ? `${kind} webhook` : "log and admin page only (set ALERT_WEBHOOK_URL)"}`);

  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    console.log("\n  shutting down (workspaces and transcripts are kept)");
    monitor.stop();
    await platform.close();
    await running.clear();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown());
  process.on("SIGTERM", () => void shutdown());
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(1);
});
