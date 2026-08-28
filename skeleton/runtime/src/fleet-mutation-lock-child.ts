/** Test-only real process for deterministic fleet mutation-lock contention gates. */
import {
  acquireFleetMutationLock,
  FleetMutationLockUnavailableError,
} from "./fleet.ts";

type ParentCommand = { readonly type: "acquire" } | { readonly type: "release" };
type ChildMessage =
  | { readonly type: "ready" }
  | { readonly type: "acquired" }
  | { readonly type: "unavailable"; readonly code: "FLEET_MUTATION_LOCK_UNAVAILABLE" }
  | { readonly type: "released" }
  | { readonly type: "fatal"; readonly message: string };

function send(message: ChildMessage): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!process.send) {
      reject(new Error("mutation-lock child requires IPC"));
      return;
    }
    process.send(message, (error) => (error ? reject(error) : resolve()));
  });
}

function receive(): Promise<ParentCommand> {
  return new Promise((resolve, reject) => {
    process.once("message", (message: unknown) => {
      if (
        typeof message === "object" && message !== null && "type" in message &&
        (message.type === "acquire" || message.type === "release")
      ) {
        resolve({ type: message.type });
      } else {
        reject(new Error(`invalid mutation-lock child command ${JSON.stringify(message)}`));
      }
    });
  });
}

async function main(): Promise<void> {
  const specPath = process.argv[2];
  if (!specPath || !process.send) throw new Error("mutation-lock child requires a fleet spec path and IPC");
  await send({ type: "ready" });
  if ((await receive()).type !== "acquire") throw new Error("first mutation-lock child command must be acquire");

  let release: (() => Promise<void>) | undefined;
  try {
    release = await acquireFleetMutationLock({ specPath });
  } catch (error) {
    if (error instanceof FleetMutationLockUnavailableError) {
      await send({ type: "unavailable", code: error.code });
      return;
    }
    throw error;
  }
  await send({ type: "acquired" });
  if ((await receive()).type !== "release") throw new Error("lock owner requires an explicit release command");
  await release();
  await send({ type: "released" });
}

main().catch(async (error) => {
  await send({ type: "fatal", message: error instanceof Error ? error.message : String(error) }).catch(() => undefined);
  process.exitCode = 1;
});
