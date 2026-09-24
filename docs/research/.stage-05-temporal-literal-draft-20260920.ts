// Isolated research draft. Final sole value owner is
// registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts.
// This research-only type edge points at the actual preceding declaration unit;
// the complete generation must use its accepted ./registry-admin-policy-v12.ts edge.
import type {
  RegistryAdminPolicyUnknownCommitInvocationV12,
  RegistryJointDatabaseUnknownCommitClassifierOperationV12,
  RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12,
  RegistryAdminPolicyUnknownCommitClassifierCompletionInputV12,
  RegistryAdminPolicyUnknownCommitClassifierCompletionV12,
  RegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12,
} from "./.stage-05-frame-literal-draft-20260920.ts";

type TemporalStateV12 = "PENDING_COMPLETION" | "COMPLETED" | "ACTIVATED" |
  "IN_FLIGHT" | "USED" | "FAILED";

export function createRegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12():
  RegistryAdminPolicyUnknownCommitClassifierTemporalCarrierV12 {
  let state: TemporalStateV12 = "PENDING_COMPLETION";
  // A completion attempt is consumed before inspecting input. A Proxy may
  // reenter during descriptor lookup; it cannot install a second operation.
  let completionStarted = false;
  let operation: RegistryJointDatabaseUnknownCommitClassifierOperationV12;
  let operationMethod: RegistryJointDatabaseUnknownCommitClassifierOperationV12["classifyUnknownCommitInJointSession"];
  let primary: unknown;
  const completionClosed = new Error("Unknown-COMMIT completion is closed");
  const activationClosed = new Error("Unknown-COMMIT activation is closed");
  const operationClosed = new Error("Unknown-COMMIT operation is closed");
  const reentry = new Error("Unknown-COMMIT operation is already in flight");
  const notReady = new Error("Unknown-COMMIT temporal carrier is not ready");
  const nonVoidResult = new TypeError("Unknown-COMMIT operation must return synchronous void");
  const fail = (error: unknown): never => {
    if (state !== "FAILED") {
      primary = error;
      state = "FAILED";
    }
    throw primary;
  };
  const assertPendingAfterInspection = (): void => {
    if (state === "FAILED") throw primary;
    if (state !== "PENDING_COMPLETION") throw completionClosed;
  };
  const completion: RegistryAdminPolicyUnknownCommitClassifierCompletionV12 = Object.freeze({
    completeUnknownCommitClassifier(
      this: RegistryAdminPolicyUnknownCommitClassifierCompletionV12,
      input: RegistryAdminPolicyUnknownCommitClassifierCompletionInputV12,
    ): void {
      if (this !== completion) throw new TypeError("Unknown-COMMIT completion receiver is not genuine");
      if (state !== "PENDING_COMPLETION" || completionStarted) throw completionClosed;
      completionStarted = true;
      try {
        if (typeof input !== "object" || input === null) throw new TypeError("Completion input must be an object");
        const descriptor = Object.getOwnPropertyDescriptor(input, "classifierOperation");
        assertPendingAfterInspection();
        if (descriptor === undefined || !("value" in descriptor) ||
            typeof descriptor.value !== "object" || descriptor.value === null) {
          throw new TypeError("Completion requires its own classifier operation value");
        }
        const candidate = descriptor.value as RegistryJointDatabaseUnknownCommitClassifierOperationV12;
        const method = Object.getOwnPropertyDescriptor(candidate, "classifyUnknownCommitInJointSession");
        assertPendingAfterInspection();
        if (method === undefined || !("value" in method) || typeof method.value !== "function") {
          throw new TypeError("Classifier operation requires its own method value");
        }
        // Shape validation is not provider provenance. Exact production origin
        // is a source/wiring gate; the operation authenticates its own receiver.
        operation = candidate;
        operationMethod = method.value;
        state = "COMPLETED";
      } catch (error) {
        fail(error);
      }
    },
  });
  const collaborator: RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12 = Object.freeze({
    assertCompletedForActivation(this: RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12): void {
      if (this !== collaborator) throw new TypeError("Unknown-COMMIT collaborator receiver is not genuine");
      if (state === "FAILED") throw primary;
      if (state === "PENDING_COMPLETION") fail(notReady);
      if (state !== "COMPLETED") throw activationClosed;
      state = "ACTIVATED";
    },
    classifyUnknownCommit(
      this: RegistryAdminPolicyUnknownCommitClassifierCollaboratorV12,
      invocation: RegistryAdminPolicyUnknownCommitInvocationV12,
    ): void {
      if (this !== collaborator) throw new TypeError("Unknown-COMMIT collaborator receiver is not genuine");
      if (state === "FAILED") throw primary;
      if (state === "USED") throw operationClosed;
      if (state === "IN_FLIGHT") throw reentry;
      if (state !== "ACTIVATED") fail(notReady);
      state = "IN_FLIGHT";
      try {
        const result = Reflect.apply(operationMethod, operation, [invocation]);
        if (result !== undefined) fail(nonVoidResult);
        state = "USED";
      } catch (error) {
        fail(error);
      }
    },
  });
  return Object.freeze({ collaborator, completion });
}
