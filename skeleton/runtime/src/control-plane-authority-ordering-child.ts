/** Child-process fixture for deterministic O12 terminal-mutation/drain ordering races. */
import {
  RigControlPlaneAuthority,
  type MutationLease,
  type ScopeDrainLease,
  type WorkspaceCandidateClaim,
} from "./control-plane-authority.ts";

type OrderingRequest =
  | {
      readonly operation: "finish";
      readonly lease: MutationLease;
      readonly workspaceCandidate: WorkspaceCandidateClaim;
    }
  | {
      readonly operation: "abort";
      readonly lease: MutationLease;
      readonly reason: string;
    }
  | {
      readonly operation: "drain";
      readonly input: Parameters<RigControlPlaneAuthority["beginScopeDrain"]>[0];
    };

const [databasePath, encodedRequest] = process.argv.slice(2);
if (!databasePath || !encodedRequest || !process.send) {
  throw new Error("ordering child requires database path, encoded request, and an IPC channel");
}

const request = JSON.parse(encodedRequest) as OrderingRequest;
const authority = new RigControlPlaneAuthority(databasePath);

process.send({ type: "ready", operation: request.operation });
function executeRequest(): void {
  try {
    let value: ReturnType<RigControlPlaneAuthority["finishMutation"]> | boolean | ScopeDrainLease;
    switch (request.operation) {
      case "finish":
        value = authority.finishMutation(request.lease, {
          workspaceCandidate: request.workspaceCandidate,
        });
        break;
      case "abort":
        value = authority.abortMutation(request.lease, request.reason);
        break;
      case "drain":
        value = authority.beginScopeDrain(request.input);
        break;
    }
    process.send?.(
      { type: "result", operation: request.operation, ok: true, value },
      () => process.disconnect?.(),
    );
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error
      ? String(error.code)
      : undefined;
    process.send?.(
      { type: "result", operation: request.operation, ok: false, code, message: String(error) },
      () => process.disconnect?.(),
    );
  } finally {
    authority.close();
  }
}

process.once("message", (message) => {
  if (message !== "go") return;
  process.send?.({ type: "calling", operation: request.operation }, (error) => {
    if (error) {
      authority.close();
      process.disconnect?.();
      return;
    }
    executeRequest();
  });
});
