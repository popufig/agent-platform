/**
 * A Session's brokered egress: an HTTP CONNECT proxy owned by the platform, one per
 * Session, reachable from the guest only through Firecracker's vsock bridge.
 *
 * core-principles §4: policy-controlled egress is brokered by trusted platform components.
 * The microVM has no network device; `egressfwd` inside it carries tenant TCP connections
 * to this listener, and this is where the decision is made:
 *
 *   - only `CONNECT <host>:443` -- an opaque TLS tunnel; no plain HTTP, no other ports;
 *   - <host> must equal an allowlisted domain or be a subdomain of one; IP literals never;
 *   - the host resolves the name ITSELF and refuses the tunnel if ANY answer is not a
 *     public unicast address (loopback, RFC 1918, CGNAT/Tailscale 100.64/10, link-local,
 *     multicast, ULA, ...), then dials the exact address it checked -- no second lookup,
 *     so DNS rebinding cannot swap in an internal address after the check;
 *   - every decision is appended to an audit log the Session cannot reach.
 *
 * The proxy holds no credential and injects none: TLS is end to end between the tenant
 * tool and the remote host.
 */
import * as dns from "node:dns/promises";
import * as fs from "node:fs";
import * as net from "node:net";

const MAX_HEAD = 8 << 10;
const MAX_CONNS = 64;
const HEAD_TIMEOUT_MS = 10_000;
const CONNECT_TIMEOUT_MS = 10_000;

export const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

/**
 * Exact match or a subdomain of an allowlisted domain. "*" admits any domain name (research
 * Agents read arbitrary sites) -- still names only, never IP literals, and the resolved
 * addresses must still be public, so "*" never reaches the host, the tailnet or a LAN.
 */
export function hostAllowed(host: string, allow: readonly string[]): boolean {
  const h = host.toLowerCase().replace(/\.$/, "");
  if (!DOMAIN_RE.test(h)) return false;
  return allow.some((d) => d === "*" || h === d || h.endsWith(`.${d}`));
}

/** True only for globally routable unicast addresses. */
export function isPublicAddress(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number) as [number, number, number, number];
    if (a === 0 || a === 10 || a === 127) return false;
    if (a === 100 && b >= 64 && b <= 127) return false; // CGNAT / Tailscale
    if (a === 169 && b === 254) return false;
    if (a === 172 && b >= 16 && b <= 31) return false;
    if (a === 192 && b === 168) return false;
    if (a === 192 && b === 0) return false; // all of 192.0/16: covers 192.0.0/24 and 192.0.2/24, conservatively
    if (a === 198 && (b === 18 || b === 19)) return false;
    if (a >= 224) return false; // multicast, reserved, broadcast
    return true;
  }
  if (net.isIPv6(ip)) {
    const x = ip.toLowerCase();
    if (x === "::" || x === "::1") return false;
    if (x.startsWith("::ffff:")) return isPublicAddress(x.slice(7));
    if (/^f[cd]/.test(x)) return false; // ULA
    if (/^fe[89ab]/.test(x)) return false; // link-local
    if (x.startsWith("ff")) return false; // multicast
    if (x.startsWith("2001:db8")) return false;
    return /^[23]/.test(x); // 2000::/3 global unicast only
  }
  return false;
}

/** Parse an IPv4 CIDR ("198.18.0.0/15") into a membership test. */
export function ipv4Cidr(cidr: string): (ip: string) => boolean {
  const m = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(cidr);
  if (!m || !net.isIPv4(m[1]!) || Number(m[2]) > 32) throw new Error(`not an IPv4 CIDR: ${JSON.stringify(cidr)}`);
  const toInt = (ip: string) => ip.split(".").reduce((n, o) => (n << 8) + Number(o), 0) >>> 0;
  const bits = Number(m[2]);
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  const base = toInt(m[1]!) & mask;
  return (ip) => net.isIPv4(ip) && (toInt(ip) & mask) === base;
}

export type Decision = { ok: true; host: string; address: string } | { ok: false; reason: string };

export type Resolver = (host: string) => Promise<string[]>;
const systemResolver: Resolver = async (host) => (await dns.lookup(host, { all: true, verbatim: true })).map((a) => a.address);

/** Parse a request head and decide. Pure apart from the resolver. */
/**
 * `fakeIp`: an operator opt-in for hosts whose resolver is a fake-IP proxy (e.g. clash in
 * fake-ip mode answers every name from 198.18.0.0/15 and routes by the NAME). Answers in
 * that range are then accepted; the name has already passed the allowlist, and every
 * other non-public answer is still refused.
 */
export async function decide(
  head: string,
  allow: readonly string[],
  resolve: Resolver = systemResolver,
  fakeIp: (ip: string) => boolean = () => false,
): Promise<Decision> {
  const m = /^CONNECT ([^\s:]+):(\d{1,5}) HTTP\/1\.[01]\r\n/.exec(head);
  if (!m) return { ok: false, reason: "only CONNECT host:443 is supported" };
  const [, host, port] = m as unknown as [string, string, string];
  if (port !== "443") return { ok: false, reason: `port ${port} is not allowed` };
  if (!hostAllowed(host, allow)) return { ok: false, reason: `${host} is not on this Agent's egress allowlist` };
  let addrs: string[];
  try {
    addrs = await resolve(host);
  } catch {
    return { ok: false, reason: `${host} does not resolve` };
  }
  if (addrs.length === 0) return { ok: false, reason: `${host} does not resolve` };
  const bad = addrs.find((a) => !isPublicAddress(a) && !fakeIp(a));
  if (bad) return { ok: false, reason: `${host} resolves to non-public address ${bad}` };
  // Prefer IPv4: a host without an IPv6 route would otherwise fail on the first answer.
  return { ok: true, host, address: addrs.find((a) => net.isIPv4(a)) ?? addrs[0]! };
}

export interface EgressProxy {
  close(): void;
}

export interface EgressOptions {
  /** Unix socket path Firecracker forwards guest vsock connections to. */
  readonly socketPath: string;
  /** Read per connection, so an edited allowlist applies to the next tunnel. */
  readonly allow: () => readonly string[];
  /** Append-only audit file, outside anything the Session can reach. */
  readonly auditPath: string;
  readonly resolve?: Resolver;
  /** Operator opt-in, see `decide`. */
  readonly fakeIpCidr?: string;
}

export function startEgressProxy(opts: EgressOptions): EgressProxy {
  const fakeIp = opts.fakeIpCidr ? ipv4Cidr(opts.fakeIpCidr) : () => false;
  try {
    fs.rmSync(opts.socketPath, { force: true });
  } catch {
    // a fresh path is all that matters
  }
  const audit = (entry: Record<string, unknown>) => {
    try {
      fs.appendFileSync(opts.auditPath, `${JSON.stringify({ ts: new Date().toISOString(), ...entry })}\n`, { mode: 0o600 });
    } catch {
      // auditing must never take the proxy down
    }
  };
  let open = 0;
  const server = net.createServer((client) => {
    if (open >= MAX_CONNS) {
      client.end("HTTP/1.1 429 Too Many Requests\r\nContent-Length: 0\r\n\r\n");
      return;
    }
    open++;
    client.on("close", () => open--);
    client.on("error", () => client.destroy());
    client.setTimeout(HEAD_TIMEOUT_MS, () => client.destroy());

    let buf = Buffer.alloc(0);
    const onData = (chunk: Buffer) => {
      buf = Buffer.concat([buf, chunk]);
      const end = buf.indexOf("\r\n\r\n");
      if (end < 0) {
        if (buf.length > MAX_HEAD) client.destroy();
        return;
      }
      client.off("data", onData);
      client.pause();
      const head = buf.subarray(0, end + 4).toString("latin1");
      const rest = buf.subarray(end + 4);
      void decide(head, opts.allow(), opts.resolve, fakeIp).then((d) => {
        const target = /^CONNECT (\S+)/.exec(head)?.[1] ?? head.split("\r\n")[0]!.slice(0, 120);
        if (!d.ok) {
          audit({ decision: "deny", target, reason: d.reason });
          client.end(`HTTP/1.1 403 Forbidden\r\nContent-Type: text/plain\r\nConnection: close\r\n\r\negress denied: ${d.reason}\n`);
          return;
        }
        const upstream = net.connect({ host: d.address, port: 443, timeout: CONNECT_TIMEOUT_MS });
        upstream.once("timeout", () => upstream.destroy(new Error("connect timeout")));
        upstream.once("connect", () => {
          upstream.setTimeout(0);
          client.setTimeout(0);
          audit({ decision: "allow", target, address: d.address });
          client.write("HTTP/1.1 200 Connection Established\r\n\r\n");
          if (rest.length) upstream.write(rest);
          upstream.pipe(client);
          client.pipe(upstream);
          client.resume();
        });
        upstream.on("error", (e) => {
          if (!client.writableEnded && client.bytesWritten === 0) {
            audit({ decision: "error", target, address: d.address, reason: e.message });
            client.end("HTTP/1.1 502 Bad Gateway\r\nConnection: close\r\n\r\n");
          } else {
            client.destroy();
          }
        });
        client.on("close", () => upstream.destroy());
        upstream.on("close", () => client.destroy());
      });
    };
    client.on("data", onData);
  });
  server.listen(opts.socketPath);
  server.unref();
  return {
    close: () => {
      server.close();
      try {
        fs.rmSync(opts.socketPath, { force: true });
      } catch {
        // already gone
      }
    },
  };
}
