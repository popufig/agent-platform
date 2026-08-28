/**
 * Fleet Web executable entry point.
 *
 * HTTP/SSE, authority ownership and shutdown mechanics live in fleet-server.ts so
 * tests can run the exact production server without importing process signal handlers.
 */
import {
  ALLOW_EPHEMERAL_FLEET_STATE_ENV,
  fleetWorkspaceObjectStoreRoot,
  inspectFleetDockerWorkspaceBinding,
  loadFleet,
  resolveFleetStateStoragePolicy,
} from "./fleet.ts";
import { loadDeploymentModelProfile } from "./deployment-model-profile.ts";
import { DockerWorkspaceController } from "./docker-workspace-controller.ts";
import { LocalWorkspaceBundleStore } from "./workspace-bundle-store.ts";
import { LocalWorkspaceDurabilityService } from "./workspace-durability-service.ts";
import {
  DOCKER_COMMAND_TIMEOUT_MS,
  PREVIEW_WORKSPACE_LIMITS,
  WORKSPACE_CANDIDATE_CLAIM_TTL_MS,
} from "./workspace-preview-policy.ts";
import {
  createFleetServer,
  createRelayFleetModels,
  DEFAULT_WEB_PORT,
} from "./fleet-server.ts";
import { assertCurrentWebDockerRouteBinding } from "./web-docker-route-binding.ts";

function webPort(): number {
  const raw = process.env.WEB_PORT;
  if (raw === undefined) return DEFAULT_WEB_PORT;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 65_535) {
    throw new Error(`WEB_PORT must be an integer from 1 through 65535; got ${JSON.stringify(raw)}`);
  }
  return value;
}

async function main(): Promise<void> {
  const statePolicy = resolveFleetStateStoragePolicy();
  if (statePolicy.mode === "ephemeral-preview") {
    console.error(
      `web: ${ALLOW_EPHEMERAL_FLEET_STATE_ENV}=1; state is disposable and this run is not durability evidence`,
    );
  }
  if (!process.env.CRS_API_KEY) {
    throw new Error("CRS_API_KEY is required; credentials are never loaded from a repository file");
  }
  const modelProfile = loadDeploymentModelProfile();
  const fleet = await loadFleet();
  const workspaceStore = await LocalWorkspaceBundleStore.open(
    fleetWorkspaceObjectStoreRoot(fleet),
    PREVIEW_WORKSPACE_LIMITS.maxBundleBytes,
  );
  const server = await createFleetServer({
    fleet,
    shellPort: webPort(),
    ...createRelayFleetModels(modelProfile),
    createWorkspacePublisher: async ({ authority, spec, route, health }) => {
      const binding = inspectFleetDockerWorkspaceBinding(fleet, spec, route);
      assertCurrentWebDockerRouteBinding(authority, spec, route, health, binding);
      const controller = await DockerWorkspaceController.open(binding, {
        commandTimeoutMs: DOCKER_COMMAND_TIMEOUT_MS,
      });
      const durability = new LocalWorkspaceDurabilityService(
        authority,
        workspaceStore,
        PREVIEW_WORKSPACE_LIMITS,
        binding.baseImageDigest,
      );
      return {
        async captureAndFinishTurn(lease, onCommitted) {
          const captured = await durability.captureAndFinishTurn({
            lease,
            workspaceRoot: controller.workspaceRoot,
            quiescence: controller,
            claimTtlMs: WORKSPACE_CANDIDATE_CLAIM_TTL_MS,
            onCommitted: (publication) => onCommitted({
              manifestId: publication.candidate.manifestId,
              committedAtMs: publication.committedAtMs,
            }),
          });
          return {
            authority: "COMMITTED",
            manifestId: captured.candidate.manifestId,
            committedAtMs: captured.committedAtMs,
            sandbox: captured.sandboxRelease.status === "RELEASED"
              ? { disposition: "REUSABLE" }
              : {
                  disposition: "POISON",
                  reason: "WORKSPACE_RELEASE_FAILED",
                  detail: captured.sandboxRelease.error.message,
                },
          };
        },
      };
    },
    log: (line) => console.log(`  ${line}`),
  });

  let shutdown: Promise<void> | undefined;
  const onSignal = (signal: NodeJS.Signals): void => {
    if (shutdown) return;
    console.log(`\n  ${signal}: shutting down`);
    shutdown = server.close("RUNTIME_SHUTDOWN").catch((error) => {
      console.error("web shutdown failed:", error);
      // close() has already attempted durable abort, stopped listeners and started
      // transport cleanup under its global deadline. A model transport that ignores
      // AbortSignal could otherwise keep this SIGTERM-targeted process alive forever.
      process.exit(1);
    });
  };
  process.once("SIGINT", () => onSignal("SIGINT"));
  process.once("SIGTERM", () => onSignal("SIGTERM"));
}

main().catch((error) => {
  console.error("web crashed:", error);
  process.exitCode = 1;
});
