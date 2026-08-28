/** Child-process fixture for the O12 cross-process serialization gate. */
import { RigControlPlaneAuthority, type RouteCredential } from "./control-plane-authority.ts";

const TEST_MODEL_PROFILE = Object.freeze({
  modelProfileId: "test-model-profile-v1",
  modelProfileDigest: "4".repeat(64),
});

const [databasePath, encodedRoute, turnId, actorAssertionId] = process.argv.slice(2);
if (!databasePath || !encodedRoute || !turnId || !actorAssertionId || !process.send) {
  throw new Error("race child requires database path, route, turn id, actor assertion, and an IPC channel");
}

const authority = new RigControlPlaneAuthority(databasePath);
const route = JSON.parse(encodedRoute) as RouteCredential;

process.send({ type: "ready" });
process.once("message", (message) => {
  if (message !== "go") return;
  try {
    const lease = authority.beginTurn(route, {
      ...TEST_MODEL_PROFILE,
      turnId,
      purpose: "CHILD_PROCESS_RACE",
      ingress: { childPid: process.pid },
      actorAssertionId,
      leaseTtlMs: 10_000,
    });
    process.send?.({ type: "result", ok: true, lease }, () => process.disconnect?.());
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? String(error.code) : undefined;
    process.send?.({ type: "result", ok: false, code, message: String(error) }, () => process.disconnect?.());
  } finally {
    authority.close();
  }
});
