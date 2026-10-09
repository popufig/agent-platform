/**
 * Agents: long-lived, versioned configuration owned by the control plane (core-principles
 * §1–§2). An Agent is a kit (tools + skills), a prompt, a model, an effort and an egress
 * allowlist. Editing an Agent appends a new immutable version; nothing is rewritten.
 * Sessions are created from an Agent and pick up its current version when they (re)start;
 * the prompt and the egress allowlist are read live, every turn and every connection.
 *
 *   <stateDir>/agents.json   0600, rewritten atomically
 *
 * Kits are `<name>/{tools,skills}` directories: the code-reviewed built-ins under
 * `demo/kits/`, and admin-authored ones under `<stateDir>/kits/` (kits.ts, decision #89).
 * Tool manifests are read by the runtime only; skills are mounted read-only into the sandbox.
 */
import * as crypto from "node:crypto";
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { DOMAIN_RE, parseEndpoint } from "./egress.ts";
import { MCP_NAME_RE, type McpServerConfig } from "./mcp.ts";
import { LOGIN_RE } from "./users.ts";
import { SKELETON, TEMPLATE_ID_RE, type AgentTemplate, type Effort } from "./templates.ts";

export interface Kit {
  readonly name: string;
  readonly toolsDir: string;
  readonly skillsDir: string;
  /** Authored by an admin in the platform, not shipped with it. */
  readonly custom?: boolean;
}

export interface AgentInput {
  readonly label: string;
  readonly prompt?: string;
  readonly model: string;
  readonly effort: Effort;
  readonly kit: string;
  readonly egress: readonly string[];
  /** Admin-approved internal `host:port`s, any port, private addresses allowed (decision #86). */
  readonly endpoints: readonly string[];
  /** Remote MCP servers whose tools this Agent gets (decision #91). */
  readonly mcp: readonly McpServerConfig[];
  /** Who may start Sessions of this Agent: logins, or ["*"] for every member. Admins always may. */
  readonly access: readonly string[];
  /** Non-secret tool settings for this Agent only (secrets live in secrets.ts). */
  readonly settings: AgentSettings;
}

/**
 * What a CLI or library needs to find its configuration: variables, and files rendered
 * under /agent/config (XDG_CONFIG_HOME) in this Agent's sandboxes and in no other Agent's.
 */
export interface AgentSettings {
  readonly env: Readonly<Record<string, string>>;
  readonly files: ReadonlyArray<{ readonly path: string; readonly content: string }>;
}

export const EMPTY_SETTINGS: AgentSettings = Object.freeze({ env: Object.freeze({}), files: Object.freeze([]) });

/** Variable names an Agent may set; the platform's own are reserved. */
export const ENV_NAME_RE = /^[A-Z_][A-Z0-9_]{0,63}$/;
export const RESERVED_ENV = new Set([
  "PATH", "HOME", "XDG_CONFIG_HOME", "HTTPS_PROXY", "HTTP_PROXY", "NO_PROXY", "MATPLOTLIBRC", "MPLBACKEND",
  "PIP_DISABLE_PIP_VERSION_CHECK", "DEMO_SESSION_VAR", "LD_PRELOAD", "LD_LIBRARY_PATH",
  // The trust bundle for injected credentials (decision #85).
  "SSL_CERT_FILE", "SSL_CERT_DIR", "REQUESTS_CA_BUNDLE", "CURL_CA_BUNDLE", "NODE_EXTRA_CA_CERTS", "PIP_CERT", "GIT_SSL_CAINFO",
]);
const FILE_PATH_RE = /^[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+){0,5}$/;

export function validateEnvName(name: string): void {
  if (!ENV_NAME_RE.test(name) || RESERVED_ENV.has(name) || name.startsWith("AGENTENV")) {
    throw new AgentError(`${JSON.stringify(name)} is not an allowed variable name (UPPER_CASE, not a platform variable)`);
  }
}

function validateSettings(raw: unknown): AgentSettings {
  if (raw === undefined || raw === null) return EMPTY_SETTINGS;
  const o = raw as { env?: unknown; files?: unknown };
  const env: Record<string, string> = {};
  if (o.env !== undefined) {
    if (typeof o.env !== "object" || o.env === null || Array.isArray(o.env)) throw new AgentError("settings.env must be an object");
    const entries = Object.entries(o.env as Record<string, unknown>);
    if (entries.length > 50) throw new AgentError("settings.env: at most 50 variables");
    for (const [k, v] of entries) {
      validateEnvName(k);
      if (typeof v !== "string" || v.length > 4096 || /[\0\n\r]/.test(v) || v.trim() !== v) {
        throw new AgentError(`settings.env.${k} must be a single line of at most 4096 characters without surrounding spaces`);
      }
      env[k] = v;
    }
  }
  const files: Array<{ path: string; content: string }> = [];
  if (o.files !== undefined) {
    if (!Array.isArray(o.files) || o.files.length > 30) throw new AgentError("settings.files must be a list of at most 30 files");
    const seen = new Set<string>();
    for (const f of o.files as Array<{ path?: unknown; content?: unknown }>) {
      const p = typeof f?.path === "string" ? f.path : "";
      if (!FILE_PATH_RE.test(p) || p.split("/").some((seg) => seg === "." || seg === "..") || seen.has(p)) {
        throw new AgentError(`settings.files: ${JSON.stringify(p)} must be a unique relative path like gh/config.yml`);
      }
      if (typeof f.content !== "string" || f.content.length > 65_536 || f.content.includes("\0")) {
        throw new AgentError(`settings.files ${p}: content must be text of at most 64 KiB`);
      }
      seen.add(p);
      files.push({ path: p, content: f.content });
    }
  }
  return { env, files };
}

/** MCP servers: unique lowercase names, http(s) URLs without credentials, optional tool allow lists. */
function validateMcp(raw: unknown): McpServerConfig[] {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > 10) throw new AgentError("mcp must be a list of at most 10 servers");
  const seen = new Set<string>();
  return raw.map((x: { name?: unknown; url?: unknown; allow?: unknown }) => {
    const name = typeof x?.name === "string" ? x.name : "";
    if (!MCP_NAME_RE.test(name) || seen.has(name)) throw new AgentError(`MCP server name ${JSON.stringify(name)} must be unique, lowercase letters and digits`);
    seen.add(name);
    let url: URL;
    try {
      url = new URL(String(x.url ?? ""));
    } catch {
      throw new AgentError(`MCP server ${name}: url is not a URL`);
    }
    if (!/^https?:$/.test(url.protocol) || url.username || url.password || String(x.url).length > 500) {
      throw new AgentError(`MCP server ${name}: url must be http(s), without credentials (use an injected secret for its host)`);
    }
    let allow: string[] | undefined;
    if (x.allow !== undefined && x.allow !== null) {
      if (!Array.isArray(x.allow) || x.allow.length > 200 || !x.allow.every((t) => typeof t === "string" && t.length > 0 && t.length <= 128)) {
        throw new AgentError(`MCP server ${name}: allow must be a list of tool names`);
      }
      allow = [...new Set(x.allow as string[])];
    }
    return { name, url: url.toString(), ...(allow ? { allow } : {}) };
  });
}

export interface AgentVersion extends AgentInput {
  readonly version: number;
  readonly createdAt: string;
}

interface AgentDoc {
  readonly id: string;
  readonly versions: readonly AgentVersion[];
}

export interface AgentSummary {
  readonly id: string;
  readonly version: number;
  readonly versions: number;
  readonly current: AgentVersion;
}

export class AgentError extends Error {}

export const EFFORTS: readonly Effort[] = ["low", "medium", "high"];
const LABEL_MAX = 60;
const PROMPT_MAX = 8_000;
const EGRESS_MAX = 50;
const ENDPOINTS_MAX = 20;
/** Each distinct host gets its own guest loopback alias (sandbox.ts endpointPlan). */
const ENDPOINT_HOSTS_MAX = 20;

export async function loadKits(root = nodePath.join(SKELETON, "demo/kits")): Promise<Kit[]> {
  const kits: Kit[] = [];
  for (const name of (await fs.readdir(root)).sort()) {
    const toolsDir = nodePath.join(root, name, "tools");
    const skillsDir = nodePath.join(root, name, "skills");
    const ok = await Promise.all([toolsDir, skillsDir].map((d) => fs.stat(d).then((s) => s.isDirectory(), () => false)));
    if (ok.every(Boolean) && TEMPLATE_ID_RE.test(name)) kits.push({ name, toolsDir, skillsDir });
  }
  return kits;
}

export class AgentStore {
  readonly #file: string;
  readonly #kits: () => readonly Kit[];
  readonly models: readonly string[];
  #docs: AgentDoc[];

  private constructor(file: string, kits: () => readonly Kit[], models: string[], docs: AgentDoc[]) {
    this.#file = file;
    this.#kits = kits;
    this.models = models;
    this.#docs = docs;
  }

  /** Read at every use: admins add and remove custom kits while the platform runs. */
  get kits(): readonly Kit[] {
    return this.#kits();
  }

  /** Agents whose current version uses `kit`. */
  usingKit(kit: string): string[] {
    return this.#docs.filter((d) => d.versions.at(-1)!.kit === kit).map((d) => d.id);
  }

  /**
   * Open the store; on first use, seed it from `seed` (the demo templates). Seeding is
   * initialization of an empty store, not a migration: an existing file is never merged.
   */
  static async open(opts: {
    stateDir: string;
    kits: readonly Kit[] | (() => readonly Kit[]);
    models: string[];
    seed: ReadonlyArray<{ id: string } & AgentInput>;
  }): Promise<AgentStore> {
    if (opts.models.length === 0) throw new AgentError("at least one model must be configured");
    const file = nodePath.join(opts.stateDir, "agents.json");
    let docs: AgentDoc[];
    try {
      docs = JSON.parse(await fs.readFile(file, "utf8")) as AgentDoc[];
      if (!Array.isArray(docs) || !docs.every((d) => TEMPLATE_ID_RE.test(d?.id) && Array.isArray(d.versions) && d.versions.length > 0)) {
        throw new AgentError(`${file} is malformed; refusing to guess which Agents exist`);
      }
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      docs = [];
    }
    const kits = opts.kits;
    const store = new AgentStore(file, typeof kits === "function" ? kits : () => kits, opts.models, docs);
    if (docs.length === 0) {
      const at = new Date().toISOString();
      store.#docs = opts.seed.map(({ id, ...input }) => ({ id, versions: [{ ...store.#validate(input), version: 1, createdAt: at }] }));
      await store.#persist();
    }
    return store;
  }

  list(): AgentSummary[] {
    return this.#docs.map((d) => ({ id: d.id, version: d.versions.at(-1)!.version, versions: d.versions.length, current: d.versions.at(-1)! }));
  }

  /** The current version, resolved to what the runtime needs; undefined if unknown. */
  current(id: string): AgentTemplate | undefined {
    const v = this.#docs.find((d) => d.id === id)?.versions.at(-1);
    if (!v) return undefined;
    // A kit removed from disk after the Agent was saved: fail loudly at use, not silently.
    const kit = this.kits.find((k) => k.name === v.kit);
    if (!kit) throw new AgentError(`Agent ${id} uses kit ${JSON.stringify(v.kit)}, which no longer exists`);
    return {
      id,
      version: v.version,
      label: v.label,
      prompt: v.prompt,
      model: v.model,
      effort: v.effort,
      kit: v.kit,
      toolsDir: kit.toolsDir,
      skillsDir: kit.skillsDir,
      egress: v.egress,
      endpoints: v.endpoints ?? [],
      mcp: v.mcp ?? [],
      // A version saved without an access list grants nobody but admins (fail closed).
      access: v.access ?? [],
      settings: v.settings ?? EMPTY_SETTINGS,
    };
  }

  async create(input: unknown): Promise<AgentSummary> {
    const v = this.#validate(input);
    const slug = v.label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 10) || "agent";
    let id: string;
    do id = `${slug}-${crypto.randomBytes(2).toString("hex")}`;
    while (this.#docs.some((d) => d.id === id));
    this.#docs = [...this.#docs, { id, versions: [{ ...v, version: 1, createdAt: new Date().toISOString() }] }];
    await this.#persist();
    return this.list().find((a) => a.id === id)!;
  }

  async update(id: string, input: unknown): Promise<AgentSummary> {
    const doc = this.#docs.find((d) => d.id === id);
    if (!doc) throw new AgentError(`no Agent ${JSON.stringify(id)}`);
    const v = this.#validate(input);
    const next: AgentDoc = { id, versions: [...doc.versions, { ...v, version: doc.versions.at(-1)!.version + 1, createdAt: new Date().toISOString() }] };
    this.#docs = this.#docs.map((d) => (d.id === id ? next : d));
    await this.#persist();
    return this.list().find((a) => a.id === id)!;
  }

  async remove(id: string): Promise<void> {
    if (!this.#docs.some((d) => d.id === id)) throw new AgentError(`no Agent ${JSON.stringify(id)}`);
    this.#docs = this.#docs.filter((d) => d.id !== id);
    await this.#persist();
  }

  #validate(raw: unknown): AgentInput {
    const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
    const label = typeof o.label === "string" ? o.label.trim() : "";
    if (!label || label.length > LABEL_MAX) throw new AgentError(`label must be 1–${LABEL_MAX} characters`);
    const prompt = o.prompt === undefined || o.prompt === null ? undefined : o.prompt;
    if (prompt !== undefined && (typeof prompt !== "string" || prompt.length > PROMPT_MAX)) {
      throw new AgentError(`prompt must be text of at most ${PROMPT_MAX} characters`);
    }
    if (typeof o.model !== "string" || !this.models.includes(o.model)) {
      throw new AgentError(`model must be one of: ${this.models.join(", ")}`);
    }
    if (typeof o.effort !== "string" || !EFFORTS.includes(o.effort as Effort)) throw new AgentError("effort must be low, medium or high");
    if (typeof o.kit !== "string" || !this.kits.some((k) => k.name === o.kit)) {
      throw new AgentError(`kit must be one of: ${this.kits.map((k) => k.name).join(", ")}`);
    }
    const egress = o.egress === undefined ? [] : o.egress;
    if (
      !Array.isArray(egress) || egress.length > EGRESS_MAX ||
      !egress.every((d) => d === "*" || (typeof d === "string" && DOMAIN_RE.test(d)))
    ) {
      throw new AgentError(`egress must be at most ${EGRESS_MAX} lowercase domain names, or "*" for any public site`);
    }
    const endpoints = o.endpoints === undefined ? [] : o.endpoints;
    if (!Array.isArray(endpoints) || endpoints.length > ENDPOINTS_MAX || !endpoints.every((e) => typeof e === "string" && parseEndpoint(e))) {
      throw new AgentError(`endpoints must be at most ${ENDPOINTS_MAX} lowercase host:port entries, e.g. db.corp.internal:5432 or 10.0.0.5:5432`);
    }
    if (new Set(endpoints.map((e) => parseEndpoint(e as string)!.host)).size > ENDPOINT_HOSTS_MAX) {
      throw new AgentError(`endpoints may name at most ${ENDPOINT_HOSTS_MAX} distinct hosts`);
    }
    const mcp = validateMcp(o.mcp);
    const access = o.access === undefined ? ["*"] : o.access;
    if (
      !Array.isArray(access) || access.length > 200 ||
      !access.every((a) => a === "*" || (typeof a === "string" && LOGIN_RE.test(a)))
    ) {
      throw new AgentError('access must be ["*"] or a list of login names');
    }
    return {
      label,
      prompt: prompt?.trim() ? prompt : undefined,
      model: o.model,
      effort: o.effort as Effort,
      kit: o.kit,
      egress: [...new Set(egress as string[])],
      endpoints: [...new Set(endpoints as string[])],
      mcp,
      access: [...new Set(access as string[])],
      settings: validateSettings(o.settings),
    };
  }

  async #persist(): Promise<void> {
    const tmp = `${this.#file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(this.#docs, null, 2)}\n`, { mode: 0o600 });
    await fs.rename(tmp, this.#file);
  }
}
