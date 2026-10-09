/**
 * Remote MCP servers for Agents, called from the platform host (decision #91).
 *
 * An Agent lists MCP servers (Streamable HTTP); their tools join the Agent's tools as
 * `<server>__<tool>`. The client runs in the platform process, so:
 *
 *   - credentials stay on the host: an injected secret of the Agent whose host is the
 *     server's host is added as a request header (#85's model), never seen by a sandbox or
 *     the model, and redacted from results like every secret;
 *   - this is a new egress path that does NOT pass the sandbox's proxy, so it carries its
 *     own controls: only admin-configured URLs; every connection resolves the name itself,
 *     refuses loopback, link-local (metadata), multicast and the host's own addresses, and
 *     dials exactly the address it checked; requests may not leave the configured origin
 *     (redirects included);
 *   - one connection per Agent and server, shared by that Agent's Sessions (isolation is
 *     per Agent, decision #83); nothing is shared between Agents.
 */
import * as dns from "node:dns";
import * as net from "node:net";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { Agent as Dispatcher, fetch as undiciFetch } from "undici";
import { forbiddenInternal, hostAddress, type Injection } from "./egress.ts";

export interface McpServerConfig {
  readonly name: string;
  readonly url: string;
  /** Tool names (as the server names them) the Agent may use; absent: all of them. */
  readonly allow?: readonly string[];
}

export interface McpTool {
  /** As the model sees it: `<server>__<tool>`. */
  readonly name: string;
  /** As the server names it. */
  readonly remoteName: string;
  readonly description: string;
  readonly inputSchema: Record<string, unknown>;
}

export interface McpServerState {
  readonly name: string;
  readonly url: string;
  readonly ok: boolean;
  readonly error?: string;
  /** Every tool the server offers, marked by whether the allow list admits it. */
  readonly tools: ReadonlyArray<McpTool & { readonly allowed: boolean }>;
}

export const MCP_NAME_RE = /^[a-z][a-z0-9]{0,23}$/;

/** The model-facing name: provider-safe characters, at most 64. */
export function mcpToolName(server: string, tool: string): string {
  return `${server}__${tool.replace(/[^A-Za-z0-9_-]/g, "_")}`.slice(0, 64);
}

export interface McpHubOptions {
  /** The Agent's injected secrets, read per request (a rotated secret applies at once). */
  readonly injections: (agentId: string) => readonly Injection[];
  readonly log: (line: string) => void;
  /** TEST ONLY: which resolved addresses are refused (default: forbiddenInternal with the host's addresses). */
  readonly forbidden?: (ip: string) => string | null;
  readonly timeoutMs?: number;
  /** How long a server's tool list is reused before it is fetched again. */
  readonly toolsTtlMs?: number;
}

interface Conn {
  client: Client;
  tools?: { at: number; list: McpTool[] };
}

export class McpHub {
  readonly #o: McpHubOptions;
  readonly #conns = new Map<string, Promise<Conn>>();
  readonly #dispatcher: Dispatcher;

  constructor(o: McpHubOptions) {
    this.#o = o;
    const forbidden = o.forbidden ?? ((ip: string) => forbiddenInternal(ip, hostAddress));
    // Every connection resolves here and dials what was checked: no second lookup between
    // the check and the connect, so a rebinding answer cannot slip in.
    const lookup = (hostname: string, _opts: unknown, cb: (e: Error | null, address?: string | dns.LookupAddress[], family?: number) => void) => {
      dns.lookup(hostname, { all: true, verbatim: true }, (err, addrs) => {
        if (err) return cb(err);
        for (const a of addrs) {
          const why = forbidden(a.address);
          if (why) return cb(new Error(`${hostname} resolves to ${a.address}, ${why}: refused`));
        }
        const pick = addrs.find((a) => a.family === 4) ?? addrs[0]!;
        const all = (_opts as { all?: boolean } | undefined)?.all;
        return all ? cb(null, [pick]) : cb(null, pick.address, pick.family);
      });
    };
    this.#dispatcher = new Dispatcher({ connect: { lookup: lookup as never } });
  }

  /** fetch for one Agent and server: its origin only, injected headers added per request. */
  #fetchFor(agentId: string, cfg: McpServerConfig) {
    const origin = new URL(cfg.url).origin;
    const forbidden = this.#o.forbidden ?? ((ip: string) => forbiddenInternal(ip, hostAddress));
    return async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
      const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url);
      if (url.origin !== origin) throw new Error(`MCP server ${cfg.name}: request to ${url.origin} refused (only ${origin})`);
      // An IP literal never reaches the lookup above; check it here.
      const literal = url.hostname.replace(/^\[|\]$/g, "");
      if (net.isIP(literal)) {
        const why = forbidden(literal);
        if (why) throw new Error(`MCP server ${cfg.name}: ${literal} is ${why}: refused`);
      }
      const headers = new Headers(init?.headers);
      for (const i of this.#o.injections(agentId)) if (i.host === url.hostname.toLowerCase()) headers.set(i.header, i.value);
      // Redirects are not followed at all: a server that moved is reconfigured by an admin.
      return (await undiciFetch(url, { ...(init as object), headers, redirect: "manual", dispatcher: this.#dispatcher } as never)) as unknown as Response;
    };
  }

  #key(agentId: string, cfg: McpServerConfig): string {
    return `${agentId}\u0000${cfg.name}\u0000${cfg.url}`;
  }

  #connect(agentId: string, cfg: McpServerConfig): Promise<Conn> {
    const key = this.#key(agentId, cfg);
    let c = this.#conns.get(key);
    if (!c) {
      c = (async () => {
        const client = new Client({ name: "agent-platform", version: "1" });
        const transport = new StreamableHTTPClientTransport(new URL(cfg.url), { fetch: this.#fetchFor(agentId, cfg) as never });
        await client.connect(transport, { timeout: this.#o.timeoutMs ?? 30_000 });
        client.onclose = () => this.#conns.delete(key);
        return { client };
      })();
      // A failed connect is not cached: the next use tries again.
      c.catch(() => this.#conns.delete(key));
      this.#conns.set(key, c);
    }
    return c;
  }

  /** The server's tools, all of them, marked allowed or not; never throws. */
  async inspect(agentId: string, cfg: McpServerConfig, fresh = false): Promise<McpServerState> {
    try {
      const conn = await this.#connect(agentId, cfg);
      const ttl = this.#o.toolsTtlMs ?? 5 * 60_000;
      if (fresh || !conn.tools || Date.now() - conn.tools.at > ttl) {
        const list: McpTool[] = [];
        let cursor: string | undefined;
        do {
          const page = await conn.client.listTools(cursor ? { cursor } : {}, { timeout: this.#o.timeoutMs ?? 30_000 });
          for (const t of page.tools) {
            list.push({
              name: mcpToolName(cfg.name, t.name),
              remoteName: t.name,
              description: (t.description ?? "").slice(0, 2000),
              inputSchema: (t.inputSchema ?? { type: "object", properties: {} }) as Record<string, unknown>,
            });
          }
          cursor = page.nextCursor;
        } while (cursor && list.length < 500);
        conn.tools = { at: Date.now(), list };
      }
      const allow = cfg.allow ? new Set(cfg.allow) : null;
      return { name: cfg.name, url: cfg.url, ok: true, tools: conn.tools.list.map((t) => ({ ...t, allowed: !allow || allow.has(t.remoteName) })) };
    } catch (e) {
      // A broken connection must not be reused; the next attempt connects again.
      this.#conns.delete(this.#key(agentId, cfg));
      return { name: cfg.name, url: cfg.url, ok: false, error: e instanceof Error ? e.message : String(e), tools: [] };
    }
  }

  async call(agentId: string, cfg: McpServerConfig, remoteName: string, args: Record<string, unknown>, signal?: AbortSignal) {
    if (cfg.allow && !cfg.allow.includes(remoteName)) throw new Error(`${remoteName} is not allowed for this Agent`);
    const conn = await this.#connect(agentId, cfg);
    const started = Date.now();
    try {
      const r = await conn.client.callTool({ name: remoteName, arguments: args }, undefined, { timeout: this.#o.timeoutMs ?? 120_000, signal });
      this.#o.log(`  mcp ${agentId}/${cfg.name}.${remoteName} ${r.isError ? "error" : "ok"} ${Date.now() - started}ms`);
      return r;
    } catch (e) {
      this.#conns.delete(this.#key(agentId, cfg));
      this.#o.log(`  mcp ${agentId}/${cfg.name}.${remoteName} failed ${Date.now() - started}ms`);
      throw e;
    }
  }

  /** Drop an Agent's connections (its MCP list changed, or it was deleted). */
  async forget(agentId: string): Promise<void> {
    for (const [key, c] of this.#conns) {
      if (!key.startsWith(`${agentId}\u0000`)) continue;
      this.#conns.delete(key);
      await c.then((x) => x.client.close(), () => {});
    }
  }

  async close(): Promise<void> {
    for (const c of this.#conns.values()) await c.then((x) => x.client.close(), () => {});
    this.#conns.clear();
    await this.#dispatcher.close();
  }
}
