/** R-private candidate minimum relation. Inputs require complete authenticated
 * B2/B3 observations in the same operation/F04; plain objects are not evidence. */
interface ReferenceMutationBaseV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly transcriptBaseVersion: bigint;
  readonly transcriptBaseHead: string | null;
}
interface ReferenceProofReplayV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly transcriptVersion: bigint;
  readonly physicalHead: string | null;
  readonly semanticLeaf: string | null;
}
interface ReferenceOwnerConstraintV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly initialSemanticParent: string | null;
  readonly minimumVisibleVersion: bigint;
}
function historicalReferenceBasesMatchV12(
  constraints: readonly ReferenceOwnerConstraintV12[],
  mutations: readonly ReferenceMutationBaseV12[],
  proofs: readonly ReferenceProofReplayV12[],
): boolean {
  const sameScope = (a: ReferenceOwnerConstraintV12 | ReferenceMutationBaseV12 | ReferenceProofReplayV12,
    b: ReferenceOwnerConstraintV12 | ReferenceMutationBaseV12 | ReferenceProofReplayV12): boolean =>
    a.orgId === b.orgId && a.agentId === b.agentId && a.sessionId === b.sessionId;
  const max = 9223372036854775807n;
  for (let i = 0; i < mutations.length; i++) {
    const m = mutations[i];
    if (m.transcriptBaseVersion < 0n || m.transcriptBaseVersion > max ||
        mutations.slice(0, i).some(p => sameScope(m, p) && m.mutationId === p.mutationId)) return false;
  }
  for (let i = 0; i < proofs.length; i++) {
    const p = proofs[i];
    if (p.transcriptVersion < 0n || p.transcriptVersion > max ||
        (p.transcriptVersion === 0n) !== (p.physicalHead === null) ||
        (p.transcriptVersion === 0n && p.semanticLeaf !== null) ||
        proofs.slice(0, i).some(q => sameScope(p, q) && p.transcriptVersion === q.transcriptVersion)) return false;
  }
  for (let i = 0; i < constraints.length; i++) {
    const c = constraints[i];
    if (c.minimumVisibleVersion < 0n || c.minimumVisibleVersion > max ||
        constraints.slice(0, i).some(p => sameScope(c, p) && c.mutationId === p.mutationId)) return false;
    const m = mutations.find(p => sameScope(c, p) && c.mutationId === p.mutationId);
    if (!m || c.minimumVisibleVersion > m.transcriptBaseVersion) return false;
    const proof = proofs.find(p => sameScope(m, p) && p.transcriptVersion === m.transcriptBaseVersion);
    if (!proof || m.transcriptBaseHead !== proof.physicalHead || c.initialSemanticParent !== proof.semanticLeaf) return false;
  }
  return true;
}
