// Research-only B3-local historical contributor union. No new recipient data.
// Input is the COMPLETE eligible preceding ACTOR-attempt selection for this
// exact Runtime output, after each raw Action/plan/seal has been validated.
export {};

interface RuntimeContributorOutputV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly roundSeq: bigint;
  readonly firstMutationSequence: bigint;
  readonly contributingActorIdsBytes: Uint8Array;
}
interface PriorActorAttemptV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly actionId: string;
  readonly ownerMutationId: string;
  readonly authorKind: string;
  readonly originActorId: string;
  readonly roundSeq: bigint;
  readonly nextMutationSequence: bigint;
}

function runtimeContributorsMatchV12(
  output: RuntimeContributorOutputV12,
  precedingActorAttempts: readonly PriorActorAttemptV12[],
): boolean {
  if (output.roundSeq <= 0n || output.firstMutationSequence <= 0n ||
      output.roundSeq > 9223372036854775807n || output.firstMutationSequence > 9223372036854775807n ||
      output.contributingActorIdsBytes.byteLength > 7425) return false;
  const actors = new Set<string>(), actions = new Set<string>();
  for (const prior of precedingActorAttempts) {
    if (prior.orgId !== output.orgId || prior.agentId !== output.agentId || prior.sessionId !== output.sessionId ||
        prior.ownerMutationId !== output.ownerMutationId || prior.actionId === output.actionId ||
        actions.has(prior.actionId) || prior.authorKind !== 'ACTOR' ||
        prior.roundSeq <= 0n || prior.roundSeq > output.roundSeq ||
        prior.nextMutationSequence <= 1n || prior.nextMutationSequence > output.firstMutationSequence ||
        !/^act_[A-Za-z0-9_-]{22}$/.test(prior.originActorId)) return false;
    actions.add(prior.actionId); actors.add(prior.originActorId);
    if (actors.size > 256) return false;
  }
  // IDs have the exact ASCII platform grammar, so UTF-8 byte sort and the
  // JSON string-array encoding are unambiguous. Do not normalize, truncate,
  // add the output's execution actor, or include merely queued steering.
  const expected = Buffer.from(JSON.stringify([...actors].sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)))));
  return expected.length <= 7425 && expected.equals(Buffer.from(output.contributingActorIdsBytes));
}
