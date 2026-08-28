/** The only application factory that turns a branded Session route into a channel. */
import { type SessionRoute, transportOf } from "./fleet.ts";
import { VsockExecutionEnv } from "./vsock-env.ts";

export function executionEnvForSessionRoute(route: SessionRoute, cwd = "/workspace"): VsockExecutionEnv {
  return new VsockExecutionEnv({ transport: transportOf(route), token: route.token, cwd });
}

/**
 * Negative-test seam for wrong-token and stale-generation probes. Runtime application
 * code must use executionEnvForSessionRoute so endpoint and capability are not assembled
 * independently.
 */
export function unsafeExecutionEnvForRouteTest(opts: {
  readonly transport: string;
  readonly token: string;
  readonly cwd?: string;
}): VsockExecutionEnv {
  return new VsockExecutionEnv(opts);
}
