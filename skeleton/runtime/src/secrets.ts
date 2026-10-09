/**
 * Per-Agent secrets, kept apart from the versioned Agent configuration.
 *
 *   <stateDir>/secrets.json   0600, rewritten atomically; no API ever returns a value
 *
 * Two deliveries, chosen per secret:
 *
 *   variable  projected into this Agent's sandboxes -- and no other Agent's -- as an
 *             environment variable (decision #84). Readable by the Agent's code and so by
 *             its model (core-principles §4); values are redacted from tool output, which
 *             is hygiene, not a boundary.
 *   inject    never enters a sandbox: the egress proxy adds it as a request header to
 *             exactly one HTTPS host (decision #85). The Agent can USE the credential
 *             against that host but cannot read it.
 */
import * as fs from "node:fs/promises";
import * as nodePath from "node:path";
import { parseEndpoint, type Injection } from "./egress.ts";
import { AgentError, validateEnvName } from "./agents.ts";

export interface InjectTarget {
  readonly host: string;
  readonly header: string;
  readonly prefix?: string;
}
interface Secret {
  readonly value: string;
  readonly inject?: InjectTarget;
}
type Data = Record<string, Record<string, Secret>>;

const HEADER_RE = /^[A-Za-z0-9-]{1,64}$/;
/** Headers that frame or route the request; injecting them would break or redirect it. */
const FORBIDDEN_HEADERS = /^(host|content-length|content-type|transfer-encoding|connection|upgrade|te|trailer|keep-alive|proxy-.*|cookie)$/i;

function validateInject(raw: unknown): InjectTarget | undefined {
  if (raw === undefined || raw === null) return undefined;
  const o = raw as Record<string, unknown>;
  const host = typeof o.host === "string" ? o.host.trim().toLowerCase() : "";
  const header = typeof o.header === "string" ? o.header.trim() : "";
  const prefix = typeof o.prefix === "string" && o.prefix !== "" ? o.prefix : undefined;
  // A host as endpoints write it: a domain, a single-label internal name or an IPv4 literal
  // (an MCP server on the company network is often one of the latter two).
  if (!parseEndpoint(`${host}:1`)) throw new AgentError("inject.host must be a host name such as api.search.brave.com, or an IPv4 address");
  if (!HEADER_RE.test(header) || FORBIDDEN_HEADERS.test(header)) {
    throw new AgentError("inject.header must be a request header name such as X-Api-Key or Authorization");
  }
  if (prefix !== undefined && (prefix.length > 32 || /[\0\r\n]/.test(prefix))) throw new AgentError("inject.prefix: at most 32 characters, one line");
  return { host, header, prefix };
}

/** Shorter values are not redacted: replacing every "abc" in tool output would destroy it. */
const MIN_REDACT = 6;

export class SecretStore {
  readonly #file: string;
  #data: Data;

  private constructor(file: string, data: Data) {
    this.#file = file;
    this.#data = data;
  }

  static async open(stateDir: string): Promise<SecretStore> {
    const file = nodePath.join(stateDir, "secrets.json");
    let data: Data = {};
    try {
      data = JSON.parse(await fs.readFile(file, "utf8")) as Data;
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
    }
    const ok = typeof data === "object" && data !== null && !Array.isArray(data) &&
      Object.values(data).every((m) => typeof m === "object" && m !== null &&
        Object.values(m).every((v) => typeof v === "object" && v !== null && typeof (v as Secret).value === "string"));
    if (!ok) throw new Error(`${file} is malformed; refusing to guess which secrets exist`);
    return new SecretStore(file, data);
  }

  /** Names and delivery -- never values. */
  names(agentId: string): Array<{ name: string; inject?: InjectTarget }> {
    return Object.entries(this.#data[agentId] ?? {})
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, s]) => (s.inject ? { name, inject: s.inject } : { name }));
  }

  async set(agentId: string, name: string, value: unknown, injectRaw?: unknown): Promise<void> {
    validateEnvName(name);
    const inject = validateInject(injectRaw);
    if (inject) {
      const clash = Object.entries(this.#data[agentId] ?? {}).find(
        ([n, s]) => n !== name && s.inject?.host === inject.host && s.inject.header.toLowerCase() === inject.header.toLowerCase(),
      );
      if (clash) throw new AgentError(`${clash[0]} already injects ${inject.header} for ${inject.host}`);
    }
    if (typeof value !== "string" || value.length < MIN_REDACT || value.length > 8192 || /[\0\r\n]/.test(value) || value.trim() !== value) {
      throw new AgentError(`a secret value must be a single line of ${MIN_REDACT}–8192 characters without surrounding spaces`);
    }
    const secret: Secret = inject ? { value, inject } : { value };
    await this.#persist({ ...this.#data, [agentId]: { ...(this.#data[agentId] ?? {}), [name]: secret } });
  }

  async remove(agentId: string, name: string): Promise<void> {
    if (this.#data[agentId]?.[name] === undefined) throw new AgentError(`no secret ${name}`);
    const { [name]: _, ...rest } = this.#data[agentId]!;
    await this.#persist({ ...this.#data, [agentId]: rest });
  }

  async removeAgent(agentId: string): Promise<void> {
    if (!this.#data[agentId]) return;
    const { [agentId]: _, ...rest } = this.#data;
    await this.#persist(rest);
  }

  /** Every value of this Agent, for redaction that must see a value split across chunks. */
  values(agentId: string): string[] {
    return Object.values(this.#data[agentId] ?? {}).map((s) => s.value);
  }

  /** Variables projected into this Agent's sandboxes (injected secrets never are). */
  projected(agentId: string): Record<string, string> {
    const out: Record<string, string> = {};
    for (const [name, s] of Object.entries(this.#data[agentId] ?? {})) if (!s.inject) out[name] = s.value;
    return out;
  }

  /** What the egress proxy adds for this Agent. */
  injections(agentId: string): Injection[] {
    return Object.values(this.#data[agentId] ?? {})
      .filter((s) => s.inject)
      .map((s) => ({ host: s.inject!.host, header: s.inject!.header, value: `${s.inject!.prefix ?? ""}${s.value}` }));
  }

  /**
   * Replace every secret value of this Agent in `text` by [secret:NAME]. Injected values
   * too: a remote API that echoes a request header would otherwise hand it to the model.
   */
  redact(agentId: string, text: string): string {
    let out = text;
    for (const [name, { value }] of Object.entries(this.#data[agentId] ?? {})) {
      if (out.includes(value)) out = out.split(value).join(`[secret:${name}]`);
    }
    return out;
  }

  async #persist(next: Data): Promise<void> {
    const tmp = `${this.#file}.${process.pid}.tmp`;
    await fs.writeFile(tmp, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
    await fs.rename(tmp, this.#file);
    this.#data = next;
  }
}
