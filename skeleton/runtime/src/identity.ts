/**
 * Who is making this request.
 *
 * Two authenticators, both resolved by the server and never taken from the request body:
 *
 *   tailscale  the peer's tailnet address is authenticated by WireGuard; `tailscale whois`
 *              maps it to the login that owns the device. Tagged devices (no human owner)
 *              are refused. Answers are cached briefly per address.
 *   token      the install's access token (cookie or Bearer): a break-glass operator
 *              identity for loopback use and scripts, acting as admin.
 *
 * Identity is not authorization: the caller still has to be a known user (users.ts), and
 * every route checks what that user may touch.
 */
import { execFile } from "node:child_process";
import type * as http from "node:http";
import * as net from "node:net";

export interface Peer {
  /** The authenticated login, e.g. alice@example.com, or "operator@token". */
  readonly login: string;
  readonly via: "tailscale" | "token";
}

export type PeerResolver = (req: http.IncomingMessage) => Promise<Peer | null>;

export const TOKEN_OPERATOR = "operator@token";

const isTailnet = (ip: string) => {
  if (!net.isIPv4(ip)) return false;
  const [a, b] = ip.split(".").map(Number) as [number, number];
  return a === 100 && b >= 64 && b <= 127;
};

/** `tailscale whois` for the request's remote address, cached for `ttlMs`. */
export function tailscaleResolver(ttlMs = 60_000): PeerResolver {
  const cache = new Map<string, { at: number; login: string | null }>();
  const whois = (ip: string) =>
    new Promise<string | null>((resolve) => {
      execFile("tailscale", ["whois", "--json", ip], { timeout: 5_000 }, (err, stdout) => {
        if (err) return resolve(null);
        try {
          const d = JSON.parse(stdout) as { UserProfile?: { LoginName?: string }; Node?: { Tags?: string[] } };
          // A tagged device belongs to no person; it cannot be an actor.
          if (d.Node?.Tags && d.Node.Tags.length > 0) return resolve(null);
          const login = d.UserProfile?.LoginName?.toLowerCase();
          resolve(login && login.includes("@") ? login : null);
        } catch {
          resolve(null);
        }
      });
    });
  return async (req) => {
    const ip = (req.socket.remoteAddress ?? "").replace(/^::ffff:/, "");
    if (!isTailnet(ip)) return null;
    const hit = cache.get(ip);
    let login = hit && Date.now() - hit.at < ttlMs ? hit.login : undefined;
    if (login === undefined) {
      login = await whois(ip);
      cache.set(ip, { at: Date.now(), login });
    }
    return login ? { login, via: "tailscale" } : null;
  };
}
