/**
 * Markerless Registry/Admin v12 developer-preview Web entry point.
 *
 * This process deliberately does not compose the historical Fleet v6/v11 Web
 * path. It opens a fresh synthetic v12 preview database, exposes only the
 * Registry/Admin capabilities that exist today, and leaves Turn/model/runtime
 * execution unavailable until the final-v12 authority composition exists.
 */
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  startRegistryAdminPolicyV12DevPreview,
} from "./platform/registry-admin-policy-v12-dev-preview.ts";
import {
  parseRegistryWebBindIp,
  startRegistryWebServer,
} from "./registry-web-server.ts";

// An OS-selected port avoids reusing a browser origin that may retain state from
// an unrelated local application. Operators with a port-specific Tailnet ACL
// can opt into one explicit port with WEB_PORT.
const DEFAULT_WEB_PORT = 0;

function webPort(raw: string | undefined): number {
  if (raw === undefined) return DEFAULT_WEB_PORT;
  if (!/^(0|[1-9][0-9]{0,4})$/.test(raw)) {
    throw new Error(`WEB_PORT must be an integer from 0 through 65535; got ${JSON.stringify(raw)}`);
  }
  const value = Number(raw);
  if (value > 65_535) {
    throw new Error(`WEB_PORT must be an integer from 0 through 65535; got ${JSON.stringify(raw)}`);
  }
  return value;
}

function defaultPreviewStateRoot(): string {
  const uid = typeof process.getuid === "function" ? String(process.getuid()) : "unknown";
  return join(tmpdir(), `agent-platform-registry-web-preview-${uid}`);
}

async function main(): Promise<void> {
  const bindIp = parseRegistryWebBindIp(process.env.WEB_BIND_IP);
  const port = webPort(process.env.WEB_PORT);
  const stateRoot = process.env.REGISTRY_WEB_PREVIEW_STATE_ROOT ?? defaultPreviewStateRoot();
  const preview = await startRegistryAdminPolicyV12DevPreview({ stateRoot });

  let web: Awaited<ReturnType<typeof startRegistryWebServer>>;
  try {
    web = await startRegistryWebServer({
      runtime: preview.runtime,
      requestContext: preview.request,
      serviceContext: preview.service,
      previewRoleSubjectIssuer: preview.context.issuer,
      previewRoleSubjectId: preview.context.roleSubjectId,
      identityExpiresAtMs: preview.expiresAtMs,
      bindIp,
      port,
      log: (line) => console.log(`  ${line}`),
    });
  } catch (cause) {
    try {
      await preview.shutdown();
    } catch (cleanupCause) {
      throw new AggregateError(
        [cause, cleanupCause],
        `Registry Web startup and cleanup failed; disposable state remains at ${preview.databasePath}`,
      );
    }
    throw new AggregateError(
      [cause],
      `Registry Web startup failed; disposable state remains at ${preview.databasePath}`,
    );
  }

  console.log("\n  MARKERLESS LOCAL DEV PREVIEW — not final-v12 product readiness");
  console.log("  backend: Registry/Admin v12 (fresh disposable database)");
  console.log(`  state:   ${preview.databasePath}`);
  console.log(`  expires: ${new Date(Number(preview.expiresAtMs)).toISOString()}`);
  console.log(`  open:    ${web.origin}/#token=${web.controlToken}`);
  if (bindIp !== "127.0.0.1") {
    console.log("  ingress: exact operator-supplied CGNAT IPv4 bind (use tailscale ip -4)");
    console.log("           address ownership is not proved here; Tailnet ACLs remain required");
  }
  console.log("  limits:  no prompt/model/Turn/Transcript/Workspace execution\n");

  let shutdown: Promise<void> | undefined;
  let expiryTimer: NodeJS.Timeout | undefined;
  const beginShutdown = (reason: NodeJS.Signals | "IDENTITY_EXPIRED"): Promise<void> => {
    if (shutdown !== undefined) return shutdown;
    if (expiryTimer !== undefined) clearTimeout(expiryTimer);
    console.log(`\n  ${reason}: shutting down`);
    shutdown = (async () => {
      const errors: unknown[] = [];
      try {
        await web.close();
      } catch (error) {
        errors.push(error);
      }
      try {
        await preview.shutdown();
      } catch (error) {
        errors.push(error);
      }
      if (errors.length !== 0) {
        throw new AggregateError(errors, "Registry Web preview shutdown failed");
      }
    })();
    void shutdown.catch((error) => {
      console.error("web shutdown failed:", error);
      process.exitCode = 1;
    });
    return shutdown;
  };
  const expiresInMs = Number(preview.expiresAtMs - BigInt(Date.now()));
  expiryTimer = setTimeout(
    () => void beginShutdown("IDENTITY_EXPIRED"),
    Math.max(1, expiresInMs),
  );
  process.once("SIGINT", () => void beginShutdown("SIGINT"));
  process.once("SIGTERM", () => void beginShutdown("SIGTERM"));
}

main().catch((error) => {
  console.error("web crashed:", error);
  process.exitCode = 1;
});
