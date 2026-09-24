// Research-only B2-owned derived predicate over already decoded native fields.
// It does not validate the full mutation, issuer, authority or current lease.
export {};

function transcriptPublisherKindEligibleV12(kind: string, purpose: string): boolean {
  return (kind === 'TURN' && purpose === 'INTERACTION_TURN') ||
    (kind === 'ADMIN' && purpose === 'TREE_NAVIGATION');
}
