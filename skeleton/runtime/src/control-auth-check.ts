/** Executable negative controls for the local Web console's confused-deputy guard. */
import assert from "node:assert/strict";
import type * as http from "node:http";
import {
  CONTROL_TOKEN_HEADER,
  CONTROL_TOKEN_QUERY,
  controlRouteAuthorized,
  createControlToken,
} from "./control-auth.ts";

interface Probe {
  readonly method?: string;
  readonly path: string;
  readonly token?: string;
  readonly queryToken?: string;
  readonly origin?: string;
}

/** Exercise the exact predicate used by web.ts, including its pre-dispatch stop. */
function guardedDispatch(expected: string, probe: Probe, dispatched: { count: number }): number {
  const headers: http.IncomingHttpHeaders = {};
  if (probe.token !== undefined) headers[CONTROL_TOKEN_HEADER] = probe.token;
  if (probe.origin !== undefined) headers.origin = probe.origin;
  const req = { method: probe.method ?? "GET", headers } as http.IncomingMessage;
  const url = new URL(probe.path, "http://127.0.0.1:8787");
  if (probe.queryToken !== undefined) url.searchParams.append(CONTROL_TOKEN_QUERY, probe.queryToken);
  if (!controlRouteAuthorized(req, url, expected)) return 401;
  dispatched.count += 1;
  return 200;
}

function main(): void {
  const shell = createControlToken();
  const pane = createControlToken();
  assert.notEqual(shell, pane, "independent control scopes must get independent capabilities");

  const shellDispatch = { count: 0 };
  const shellRequest = (probe: Probe) => guardedDispatch(shell, probe, shellDispatch);

  assert.equal(shellRequest({ path: "/" }), 200, "GET / is the sole public, inert response");
  assert.equal(shellRequest({ method: "POST", path: "/" }), 401, "POST / must not inherit the page exception");
  assert.equal(shellRequest({ path: "/state" }), 401, "missing token must not reach a data route");
  assert.equal(
    shellRequest({ path: "/state", origin: "http://127.0.0.1:8787" }),
    401,
    "a forged or same-origin Origin is not authentication",
  );
  assert.equal(shellRequest({ path: "/state", token: pane }), 401, "another pane's token must not cross scopes");
  assert.equal(
    shellRequest({ path: `/state?${CONTROL_TOKEN_QUERY}=${encodeURIComponent(shell)}` }),
    401,
    "query capabilities are not accepted on ordinary data routes",
  );
  assert.equal(shellRequest({ path: "/state", token: shell }), 200, "the current header capability must work");
  assert.equal(
    shellRequest({ path: `/events?${CONTROL_TOKEN_QUERY}=${encodeURIComponent(shell)}` }),
    200,
    "EventSource's GET endpoint may use its scoped query capability",
  );
  assert.equal(
    shellRequest({ path: `/events?${CONTROL_TOKEN_QUERY}=${encodeURIComponent(pane)}` }),
    401,
    "the EventSource exception must still reject a foreign capability",
  );
  assert.equal(
    shellRequest({ path: "/events", token: pane, queryToken: shell }),
    401,
    "a valid query capability must not override a conflicting header",
  );
  assert.equal(shellDispatch.count, 3, "denied requests must stop before route dispatch");

  const paneDispatch = { count: 0 };
  assert.equal(
    guardedDispatch(pane, { path: "/state", token: shell }, paneDispatch),
    401,
    "the shell token must not operate a pane",
  );
  assert.equal(
    guardedDispatch(pane, { path: "/state", token: pane }, paneDispatch),
    200,
    "the pane's own token must work",
  );
  assert.equal(paneDispatch.count, 1, "only the pane's own capability may enter its routes");

  console.log("PASS  control routes reject missing, forged, cross-scope and misplaced-query capabilities");
}

main();
