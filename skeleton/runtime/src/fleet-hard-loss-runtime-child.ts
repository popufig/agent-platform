/**
 * Test-only real Runtime process for the Docker hard-loss recovery gate.
 *
 * There are intentionally no signal handlers. The parent uses SIGKILL so this process
 * cannot run FleetServer.close(), abort work, or turn hard loss into graceful drain.
 */
import * as crypto from "node:crypto";
import { createModels, fauxAssistantMessage, fauxProvider, fauxToolCall } from "@earendil-works/pi-ai";
import { DockerWorkspaceController } from "./docker-workspace-controller.ts";
import { createFleetServer } from "./fleet-server.ts";
import { testDeploymentModelProfile } from "./fleet-server-http-test-support.ts";
import {
  fleetWorkspaceObjectStoreRoot,
  inspectFleetDockerWorkspaceBinding,
  loadFleet,
} from "./fleet.ts";
import { LocalWorkspaceBundleStore } from "./workspace-bundle-store.ts";
import { LocalWorkspaceDurabilityService } from "./workspace-durability-service.ts";
import {
  DOCKER_COMMAND_TIMEOUT_MS,
  PREVIEW_WORKSPACE_LIMITS,
  WORKSPACE_CANDIDATE_CLAIM_TTL_MS,
} from "./workspace-preview-policy.ts";

type ChildMessage =
  | { readonly type: "ready"; readonly panePort: number; readonly controlToken: string }
  | { readonly type: "fatal"; readonly message: string };

function send(message: ChildMessage): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!process.send) {
      reject(new Error("hard-loss Runtime child requires an IPC channel"));
      return;
    }
    process.send(message, (error) => (error ? reject(error) : resolve()));
  });
}

async function main(): Promise<void> {
  if (!process.send) throw new Error("hard-loss Runtime child requires an IPC channel");
  const specPath = process.argv[2];
  const actorAssertionId = process.argv[3];
  if (!specPath || !actorAssertionId) {
    throw new Error("hard-loss Runtime child requires fleet spec and actor assertion arguments");
  }
  const fleet = await loadFleet(specPath);
  if (fleet.agents.length !== 1) throw new Error("hard-loss Runtime fixture requires exactly one Session slot");
  const spec = fleet.agents[0]!;
  const store = await LocalWorkspaceBundleStore.open(
    fleetWorkspaceObjectStoreRoot(fleet),
    PREVIEW_WORKSPACE_LIMITS.maxBundleBytes,
  );
  const modelId = "docker-hard-loss-model";
  const faux = fauxProvider({
    provider: `docker-hard-loss-${process.pid}-${crypto.randomUUID()}`,
    models: [{ id: modelId }],
  });
  const models = createModels();
  models.setProvider(faux.provider);
  faux.setResponses([
    async () => fauxAssistantMessage([fauxToolCall("bash", {
      command: "printf 'committed-before-hard-loss\\n' > /workspace/committed.txt",
    })]),
    async () => fauxAssistantMessage("committed Workspace is ready for recovery"),
  ]);

  const server = await createFleetServer({
    fleet,
    shellPort: 0,
    models,
    model: faux.getModel(modelId)!,
    modelProfile: testDeploymentModelProfile(modelId),
    authorizeTurn: ({ orgId, agentId, sessionId }) => {
      if (orgId !== "rig-local" || agentId !== spec.agentId || sessionId !== spec.sessionId) {
        throw new Error("hard-loss Runtime authorization scope mismatch");
      }
      return { actorAssertionId };
    },
    createWorkspacePublisher: async ({ authority, spec: publisherSpec, route }) => {
      const binding = inspectFleetDockerWorkspaceBinding(fleet, publisherSpec, route);
      const controller = await DockerWorkspaceController.open(binding, {
        commandTimeoutMs: DOCKER_COMMAND_TIMEOUT_MS,
      });
      const durability = new LocalWorkspaceDurabilityService(
        authority,
        store,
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
            authority: "COMMITTED" as const,
            manifestId: captured.candidate.manifestId,
            committedAtMs: captured.committedAtMs,
            sandbox: captured.sandboxRelease.status === "RELEASED"
              ? { disposition: "REUSABLE" as const }
              : {
                  disposition: "POISON" as const,
                  reason: "WORKSPACE_RELEASE_FAILED",
                  detail: captured.sandboxRelease.error.message,
                },
          };
        },
      };
    },
  });
  const pane = server.panes[0]!;
  await send({ type: "ready", panePort: pane.port, controlToken: pane.controlToken });
}

main().catch(async (error) => {
  process.exitCode = 1;
  await send({
    type: "fatal",
    message: error instanceof Error ? error.stack ?? error.message : String(error),
  }).catch(() => {});
  process.disconnect?.();
});
