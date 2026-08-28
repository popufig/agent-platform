import * as crypto from "node:crypto";
import type * as http from "node:http";

export const CONTROL_TOKEN_HEADER = "x-agent-control-token";
export const CONTROL_TOKEN_QUERY = "control_token";

/**
 * A boot-scoped operator capability for the local rig.
 *
 * It is generated in the trusted Runtime process and never written to disk or embedded
 * in public HTML. The shell token is printed as a URL fragment; pane tokens are returned
 * only by the shell-token-protected, no-store `/agents` bootstrap response and then put
 * in per-pane fragments. This is not the production actor-auth mechanism; its job is to
 * ensure that a tenant HTTP client which reaches a loopback bridge cannot turn the local
 * console into a confused-deputy root RPC proxy.
 */
export const createControlToken = (): string => crypto.randomBytes(32).toString("base64url");

function equalToken(candidate: string, expected: string): boolean {
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/**
 * The one authorization predicate for every local-console request.
 *
 * Only the inert HTML shell is public. Fetch carries the capability in a header; query
 * authorization is accepted solely for the GET EventSource endpoint because native
 * EventSource cannot set headers. Keeping query capabilities off all other routes limits
 * accidental exposure through copied URLs and HTTP diagnostics.
 */
export function controlRouteAuthorized(req: http.IncomingMessage, url: URL, expected: string): boolean {
  if (req.method === "GET" && url.pathname === "/") return true;
  const raw = req.headers[CONTROL_TOKEN_HEADER];
  const headerCandidates = Array.isArray(raw) ? raw : raw === undefined ? [] : [raw];
  const queryCandidates = url.searchParams.getAll(CONTROL_TOKEN_QUERY);
  const queryAllowed = req.method === "GET" && url.pathname === "/events";
  if (queryCandidates.length > 0 && !queryAllowed) return false;

  // Multiple credential channels are ambiguous. Do not let a valid query capability
  // override a wrong header (or vice versa), and reject duplicate query credentials.
  const candidates = [...headerCandidates, ...queryCandidates];
  return candidates.length === 1 && equalToken(candidates[0]!, expected);
}
