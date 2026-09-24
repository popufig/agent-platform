// Research-only R-private publication relations, not an evidence reader.
// Called only after complete same-operation native/owner validation in the
// admitted read-only snapshot. Never apply to a writer's intermediate DML state.
export {};

interface B2WorkspaceExpiryForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly committed: boolean;
  readonly workspaceBaseVersion: bigint;
  readonly workspaceBaseManifestId: string | null;
}

// Same six actual operands as the existing R Workspace-proof projection.
// B3 has already checked state: positive/null means EXPIRED, zero/null ABSENT.
interface B3WorkspaceProofForExpiryRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly workspaceVersion: bigint;
  readonly workspaceManifestId: string | null;
  readonly publicationMutationId: string | null;
}

function expiryPublicationRelationsMatchV12(
  expiries: readonly B2WorkspaceExpiryForRV12[],
  proofs: readonly B3WorkspaceProofForExpiryRV12[],
): boolean {
  // B2 must select exactly the WORKSPACE_EXPIRE subset and validate all of its
  // ordinary Admin/source predicates. A caller-supplied purpose-free row cannot
  // establish membership; these private decoded fixtures do not authenticate it.
  const byExpiry = new Map<string, B2WorkspaceExpiryForRV12>();
  for (const expiry of expiries) {
    if (byExpiry.has(expiry.mutationId)) return false;
    byExpiry.set(expiry.mutationId, expiry);
  }
  const byScope = new Map<string, Map<string, Map<string, Map<bigint, B3WorkspaceProofForExpiryRV12>>>>();
  const byPublisher = new Map<string, B3WorkspaceProofForExpiryRV12>();
  for (const proof of proofs) {
    let agents = byScope.get(proof.orgId);
    if (agents === undefined) { agents = new Map(); byScope.set(proof.orgId, agents); }
    let sessions = agents.get(proof.agentId);
    if (sessions === undefined) { sessions = new Map(); agents.set(proof.agentId, sessions); }
    let versions = sessions.get(proof.sessionId);
    if (versions === undefined) { versions = new Map(); sessions.set(proof.sessionId, versions); }
    if (versions.has(proof.workspaceVersion)) return false;
    versions.set(proof.workspaceVersion, proof);
    if (proof.publicationMutationId !== null) {
      if (byPublisher.has(proof.publicationMutationId)) return false;
      byPublisher.set(proof.publicationMutationId, proof);
    }
  }
  for (const proof of proofs) {
    if (proof.workspaceVersion === 0n || proof.workspaceManifestId !== null) continue;
    // Establish typed membership here. The single reverse check below owns
    // scope, commitment, successor and manifest agreement for that exact ID.
    if (proof.publicationMutationId === null || !byExpiry.has(proof.publicationMutationId)) return false;
  }
  for (const expiry of expiries) {
    // Expiry is PRESENT -> EXPIRED, never W0 -> EXPIRED or a repeat expiry.
    if (expiry.workspaceBaseVersion <= 0n || expiry.workspaceBaseVersion >= 9223372036854775807n ||
        expiry.workspaceBaseManifestId === null) return false;
    const base = byScope.get(expiry.orgId)?.get(expiry.agentId)?.get(expiry.sessionId)
      ?.get(expiry.workspaceBaseVersion);
    if (base === undefined || base.workspaceManifestId !== expiry.workspaceBaseManifestId) return false;
    const published = byPublisher.get(expiry.mutationId);
    if (expiry.committed === true) {
      if (published === undefined || published.orgId !== expiry.orgId || published.agentId !== expiry.agentId ||
          published.sessionId !== expiry.sessionId || published.workspaceVersion !== expiry.workspaceBaseVersion + 1n ||
          published.workspaceManifestId !== null) return false;
    } else if (published !== undefined) return false;
  }
  // No current PSE/candidate state, retention-event claim, lease/clock replay,
  // T publication prohibition or foreign-purpose eligibility is implied here.
  return true;
}
