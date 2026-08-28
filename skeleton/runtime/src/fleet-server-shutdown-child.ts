/**
 * Test-only child process for the O12 Runtime shutdown/crash gates.
 *
 * This process deliberately starts the real Fleet server against a daemon-backed
 * Session route and the real SQLite authority. The model provider is deterministic and
 * blocks until graceful shutdown has durably classified the active Turn. SIGKILL has no
 * handler, so it cannot accidentally acquire graceful-shutdown semantics.
 */
import { DatabaseSync } from "node:sqlite";
import { createModels, fauxAssistantMessage, fauxProvider } from "@earendil-works/pi-ai";
import { createDeploymentModelProfile } from "./deployment-model-profile.ts";
import { createFleetServer } from "./fleet-server.ts";
import { unsafeImmediateWorkspacePublisherFactoryForTests } from "./fleet-server-http-test-support.ts";
import { fleetAuthorityDatabasePath, loadFleet } from "./fleet.ts";

const TEST_MODEL_ID = "shutdown-model";

type ChildMessage =
  | {
      readonly type: "ready";
      readonly panePort: number;
      readonly controlToken: string;
    }
  | {
      readonly type: "provider_started";
    }
  | {
      readonly type: "shutdown_linearized";
      readonly status: string;
      readonly abortReason: string | null;
    }
  | {
      readonly type: "shutdown_complete";
    }
  | {
      readonly type: "fatal";
      readonly message: string;
    };

function send(message: ChildMessage): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!process.send) {
      reject(new Error("shutdown child requires an IPC channel"));
      return;
    }
    process.send(message, (error) => (error ? reject(error) : resolve()));
  });
}

function latestMutation(databasePath: string): { status: string; abortReason: string | null } {
  const database = new DatabaseSync(databasePath, { readOnly: true });
  try {
    const row = database
      .prepare(`SELECT status, abort_reason FROM mutations ORDER BY started_at_ms DESC LIMIT 1`)
      .get() as { status?: unknown; abort_reason?: unknown } | undefined;
    if (!row || typeof row.status !== "string") {
      throw new Error("graceful shutdown observed no admitted mutation");
    }
    return {
      status: row.status,
      abortReason: row.abort_reason === null ? null : String(row.abort_reason),
    };
  } finally {
    database.close();
  }
}

async function main(): Promise<void> {
  if (!process.send) throw new Error("shutdown child requires an IPC channel");

  const fleet = await loadFleet(process.argv[2]);
  const mode = process.argv[3];
  const actorAssertionId = process.argv[4];
  if (mode !== "graceful" && mode !== "crash") {
    throw new Error("shutdown child mode must be graceful or crash");
  }
  if (!actorAssertionId) throw new Error("shutdown child requires a pre-authorized product actor assertion");
  if (fleet.agents.length !== 1) throw new Error("shutdown child fixture requires exactly one Session slot");
  const spec = fleet.agents[0]!;
  const models = createModels();
  const faux = fauxProvider({
    provider: `shutdown-fixture-${process.pid}`,
    models: [{ id: TEST_MODEL_ID }],
  });
  models.setProvider(faux.provider);
  const model = faux.getModel(TEST_MODEL_ID);
  if (!model) throw new Error(`faux provider did not register model ${TEST_MODEL_ID}`);

  let releaseProvider!: () => void;
  const providerRelease = new Promise<void>((resolve) => {
    releaseProvider = resolve;
  });
  faux.setResponses([
    async () => {
      await send({ type: "provider_started" });
      await providerRelease;
      return fauxAssistantMessage("shutdown fixture response must never commit");
    },
  ]);

  const server = await createFleetServer({
    fleet,
    createWorkspacePublisher: unsafeImmediateWorkspacePublisherFactoryForTests,
    shellPort: 0,
    models,
    model,
    modelProfile: createDeploymentModelProfile({
      profileId: "test-shutdown-model-v1",
      baseUrl: "https://model.test.invalid/openai/v1",
      modelId: TEST_MODEL_ID,
      effort: "high",
    }),
    authorizeTurn: ({ orgId, agentId, sessionId }) => {
      if (orgId !== "rig-local" || agentId !== spec.agentId || sessionId !== spec.sessionId) {
        throw new Error("shutdown child authorization scope mismatch");
      }
      return { actorAssertionId };
    },
    timing: {
      // Graceful shutdown must not become a lease-expiry test when a loaded test host
      // pauses briefly. The crash fixture uses a short TTL so recovery stays fast.
      mutationLeaseTtlMs: mode === "graceful" ? 10_000 : 900,
      mutationRenewEveryMs: mode === "graceful" ? 2_000 : 200,
      routeRenewEveryMs: 60_000,
      shutdownTimeoutMs: 3_000,
    },
  });
  const pane = server.panes[0]!;

  let shutdown: Promise<void> | undefined;
  const onSigterm = (): void => {
    if (shutdown) return;
    shutdown = (async () => {
      // createFleetServer.close() is required to perform its first durable abort pass
      // synchronously before returning this Promise. Check that exact ordering before
      // releasing the deterministic provider, so cancellation alone cannot make this
      // test green.
      const closing = server.close("RUNTIME_SHUTDOWN");
      let classificationError: unknown;
      try {
        const mutation = latestMutation(fleetAuthorityDatabasePath(fleet));
        if (mutation.status !== "ABORTED" || mutation.abortReason !== "RUNTIME_SHUTDOWN") {
          throw new Error(
            `shutdown returned before durable classification: ${mutation.status}/${mutation.abortReason ?? "null"}`,
          );
        }
        await send({
          type: "shutdown_linearized",
          status: mutation.status,
          abortReason: mutation.abortReason,
        });
      } catch (error) {
        classificationError = error;
      }
      releaseProvider();
      let closingError: unknown;
      try {
        await closing;
      } catch (error) {
        closingError = error;
      }
      if (classificationError && closingError) {
        throw new AggregateError([classificationError, closingError], "shutdown classification and cleanup both failed");
      }
      if (classificationError) throw classificationError;
      if (closingError) throw closingError;
      await send({ type: "shutdown_complete" });
      process.disconnect?.();
    })().catch(async (error) => {
      process.exitCode = 1;
      await send({ type: "fatal", message: error instanceof Error ? error.stack ?? error.message : String(error) }).catch(
        () => {},
      );
      process.disconnect?.();
    });
  };
  process.once("SIGTERM", onSigterm);

  await send({
    type: "ready",
    panePort: pane.port,
    controlToken: pane.controlToken,
  });
}

main().catch(async (error) => {
  process.exitCode = 1;
  await send({ type: "fatal", message: error instanceof Error ? error.stack ?? error.message : String(error) }).catch(
    () => {},
  );
  process.disconnect?.();
});
