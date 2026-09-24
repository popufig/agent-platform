// Research-only B3-local membership body. Complete same-snapshot selection and
// historical raw Action-plan validation precede it; no raw reader is exposed.
export {};

interface TranscriptProofMembershipV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly transcriptVersion: bigint;
  readonly committedTranscriptHead: string | null;
  readonly publicationMutationId: string | null;
}
interface TranscriptEntryMembershipV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly entryId: string;
  readonly ownerMutationId: string;
  readonly mutationSequence: bigint;
  readonly visibility: string;
  readonly publicationVersion: bigint | null;
}
interface TranscriptPublicationForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly publicationMutationId: string;
  readonly transcriptVersion: bigint;
  readonly nextMutationSequence: bigint;
}

function transcriptPublicationMembershipV12(
  proofs: readonly TranscriptProofMembershipV12[],
  entries: readonly TranscriptEntryMembershipV12[],
): readonly TranscriptPublicationForRV12[] | undefined {
  const byScope = new Map<string, Map<string, Map<string, Map<bigint, TranscriptProofMembershipV12>>>>();
  const byPublisher = new Map<string, TranscriptProofMembershipV12>();
  for (const proof of proofs) {
    if (proof.transcriptVersion < 0n || proof.transcriptVersion > 9223372036854775807n) return undefined;
    if (proof.transcriptVersion === 0n) {
      if (proof.committedTranscriptHead !== null || proof.publicationMutationId !== null) return undefined;
    } else if (proof.committedTranscriptHead === null || proof.publicationMutationId === null) return undefined;
    let agents = byScope.get(proof.orgId);
    if (agents === undefined) { agents = new Map(); byScope.set(proof.orgId, agents); }
    let sessions = agents.get(proof.agentId);
    if (sessions === undefined) { sessions = new Map(); agents.set(proof.agentId, sessions); }
    let versions = sessions.get(proof.sessionId);
    if (versions === undefined) { versions = new Map(); sessions.set(proof.sessionId, versions); }
    if (versions.has(proof.transcriptVersion)) return undefined;
    versions.set(proof.transcriptVersion, proof);
    if (proof.publicationMutationId !== null) {
      if (byPublisher.has(proof.publicationMutationId)) return undefined;
      byPublisher.set(proof.publicationMutationId, proof);
    }
  }
  const members = new Map<string, Map<bigint, TranscriptEntryMembershipV12>>();
  const physicalIds = new Map<string, Map<string, Map<string, Set<string>>>>();
  for (const entry of entries) {
    let agents = physicalIds.get(entry.orgId);
    if (agents === undefined) { agents = new Map(); physicalIds.set(entry.orgId, agents); }
    let sessions = agents.get(entry.agentId);
    if (sessions === undefined) { sessions = new Map(); agents.set(entry.agentId, sessions); }
    let ids = sessions.get(entry.sessionId);
    if (ids === undefined) { ids = new Set(); sessions.set(entry.sessionId, ids); }
    if (ids.has(entry.entryId)) return undefined;
    ids.add(entry.entryId);
    if (entry.visibility !== 'COMMITTED') {
      if ((entry.visibility !== 'PENDING' && entry.visibility !== 'ABORTED') ||
          entry.publicationVersion !== null || byPublisher.has(entry.ownerMutationId)) return undefined;
      continue;
    }
    if (entry.publicationVersion === null || entry.publicationVersion <= 0n || entry.mutationSequence <= 0n) return undefined;
    const proof = byScope.get(entry.orgId)?.get(entry.agentId)?.get(entry.sessionId)?.get(entry.publicationVersion);
    if (proof === undefined || proof.publicationMutationId !== entry.ownerMutationId) return undefined;
    let sequence = members.get(entry.ownerMutationId);
    if (sequence === undefined) { sequence = new Map(); members.set(entry.ownerMutationId, sequence); }
    if (sequence.has(entry.mutationSequence)) return undefined;
    sequence.set(entry.mutationSequence, entry);
  }
  const result: TranscriptPublicationForRV12[] = [];
  for (const [publisher, proof] of byPublisher) {
    const sequence = members.get(publisher);
    if (sequence === undefined || sequence.size === 0) return undefined;
    const count = BigInt(sequence.size);
    // Positive distinct sequences, count N and every value <= N prove 1..N.
    // This is membership validation, never MAX-based allocation or selection.
    for (const ordinal of sequence.keys()) if (ordinal > count) return undefined;
    const head = sequence.get(count);
    if (head === undefined || head.entryId !== proof.committedTranscriptHead) return undefined;
    result.push(Object.freeze({ orgId: proof.orgId, agentId: proof.agentId, sessionId: proof.sessionId,
      publicationMutationId: publisher, transcriptVersion: proof.transcriptVersion, nextMutationSequence: count + 1n }));
  }
  // Atomic local result only after ALL components pass. This is not an issued
  // evidence capability. Canonical bytes, seals and visible-reference semantics
  // are not inferred from these eight entry operands.
  return Object.freeze(result);
}
