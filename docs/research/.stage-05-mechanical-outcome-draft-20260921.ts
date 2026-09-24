// Provider-private mechanical failure disposition, never a semantic class DTO.
// Inputs come from the provider's own catch flag and its completed cleanup body.
interface JointMechanicalOutcomeCandidate {
  readonly failed: boolean;
  readonly primary: unknown;
  readonly subordinates: readonly unknown[];
}

function freezeJointMechanicalOutcomeCandidate(
  operationFailed: boolean,
  operationError: unknown,
  cleanupFailures: readonly unknown[],
): JointMechanicalOutcomeCandidate {
  // Do not test the error's truthiness or inspect its code/message/prototype.
  // A thrown undefined is still a failure; a successful operation may leave an
  // unused variable containing anything without making that value an error.
  if (operationFailed) {
    return Object.freeze({
      failed: true,
      primary: operationError,
      subordinates: Object.freeze([...cleanupFailures]),
    });
  }
  if (cleanupFailures.length !== 0) {
    return Object.freeze({
      failed: true,
      primary: cleanupFailures[0],
      subordinates: Object.freeze(cleanupFailures.slice(1)),
    });
  }
  return Object.freeze({ failed: false, primary: undefined, subordinates: Object.freeze([]) });
}

function returnOrThrowJointMechanicalOutcomeCandidate(outcome: JointMechanicalOutcomeCandidate): void {
  if (outcome.failed) throw outcome.primary;
}
