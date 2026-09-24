// Research-only B2-local retained snapshot relation, NOT use-event validation.
// Complete native decoding, scoped selection and owner semantics are prerequisites.
// No timestamp of a source mutation is treated as a Workspace-use event time.
export {};

interface OrdinaryRetentionSnapshotV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly adminOperationId: string;
  readonly purpose: string;
  readonly expectedWorkspaceLastUsedAtMs: bigint | null;
  readonly expectedWorkspaceLastUseMutationId: string | null;
}

interface RetentionMutationIdentityV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly kind: string;
  readonly purpose: string;
  readonly startedAtMs: bigint;
}

function expirySnapshotRelationsMatchV12(
  purposes: readonly OrdinaryRetentionSnapshotV12[],
  mutations: readonly RetentionMutationIdentityV12[],
): boolean {
  const byMutation = new Map<string, RetentionMutationIdentityV12>();
  for (const mutation of mutations) {
    if (byMutation.has(mutation.mutationId)) return false;
    byMutation.set(mutation.mutationId, mutation);
  }
  const seen = new Set<string>();
  for (const purpose of purposes) {
    if (seen.has(purpose.adminOperationId)) return false;
    seen.add(purpose.adminOperationId);
    const owner = byMutation.get(purpose.adminOperationId);
    if (owner === undefined || owner.orgId !== purpose.orgId ||
        owner.agentId !== purpose.agentId || owner.sessionId !== purpose.sessionId ||
        owner.kind !== 'ADMIN' || owner.purpose !== purpose.purpose) return false;
    if (purpose.purpose !== 'WORKSPACE_EXPIRE') {
      if (purpose.expectedWorkspaceLastUsedAtMs !== null ||
          purpose.expectedWorkspaceLastUseMutationId !== null) return false;
      continue;
    }
    if (purpose.expectedWorkspaceLastUsedAtMs === null ||
        purpose.expectedWorkspaceLastUseMutationId === null ||
        purpose.expectedWorkspaceLastUsedAtMs < 0n ||
        purpose.expectedWorkspaceLastUseMutationId === purpose.adminOperationId) return false;
    // The expiry's own birth statement fixes started_at_ms to the same SQL
    // database time at which expiryOwnerSql checks this due relation. It is
    // immutable afterwards; do not substitute today's clock or ended_at_ms.
    if (owner.startedAtMs < purpose.expectedWorkspaceLastUsedAtMs ||
        owner.startedAtMs - purpose.expectedWorkspaceLastUsedAtMs < 2592000000n) return false;
    const source = byMutation.get(purpose.expectedWorkspaceLastUseMutationId);
    if (source === undefined || source.orgId !== purpose.orgId ||
        source.agentId !== purpose.agentId || source.sessionId !== purpose.sessionId) return false;
    // Mere parent identity is deliberately NOT a claim that the parent caused
    // a qualifying event, that this timestamp was sampled then, or that no
    // intervening use occurred. Those historical facts need an explicit ledger
    // disposition; no event boolean or current-PSE equality is fabricated here.
  }
  return true;
}
