// Research-only fixed R-private join. The two boolean facts MUST come from
// authenticated complete B2 evidence, never caller input or provider/root.
export {};

interface TranscriptMutationForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly committed: boolean;
  readonly transcriptPublisherKindEligible: boolean;
  readonly transcriptBaseVersion: bigint;
  readonly nextSequence: bigint;
}
interface TranscriptPublicationForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly publicationMutationId: string;
  readonly transcriptVersion: bigint;
  readonly nextMutationSequence: bigint;
}

function transcriptPublisherRelationsMatchV12(
  mutations: readonly TranscriptMutationForRV12[],
  publications: readonly TranscriptPublicationForRV12[],
): boolean {
  const owners = new Map<string, TranscriptMutationForRV12>();
  for (const mutation of mutations) {
    if (owners.has(mutation.mutationId)) return false;
    owners.set(mutation.mutationId, mutation);
  }
  const publishers = new Set<string>();
  for (const publication of publications) {
    if (publishers.has(publication.publicationMutationId)) return false;
    publishers.add(publication.publicationMutationId);
    const owner = owners.get(publication.publicationMutationId);
    if (owner === undefined || owner.orgId !== publication.orgId || owner.agentId !== publication.agentId ||
        owner.sessionId !== publication.sessionId || owner.committed !== true ||
        owner.transcriptPublisherKindEligible !== true || owner.transcriptBaseVersion < 0n ||
        owner.transcriptBaseVersion >= 9223372036854775807n ||
        publication.transcriptVersion !== owner.transcriptBaseVersion + 1n ||
        publication.nextMutationSequence <= 1n || publication.nextMutationSequence !== owner.nextSequence) return false;
  }
  // A generic committed mutation need not publish: navigation no-op and other
  // Admin purposes retain separate no-publication rules. The complete owner
  // entry/status reverse closure remains mandatory elsewhere, not inferred here.
  return true;
}
