// Research-only B3-local proof state predicate for the frozen Stage4 grammar.
// Native scalar decoding/canonical identities and complete selection are separate.
export {};

interface WorkspaceProofStateV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly workspaceVersion: bigint;
  readonly workspaceManifestId: string | null;
  readonly workspaceState: string;
  readonly publicationMutationId: string | null;
}

function workspaceProofStateShapesMatchV12(proofs: readonly WorkspaceProofStateV12[]): boolean {
  for (const proof of proofs) {
    if (proof.workspaceVersion < 0n || proof.workspaceVersion > 9223372036854775807n) return false;
    if (proof.workspaceVersion === 0n) {
      if (proof.workspaceManifestId !== null || proof.workspaceState !== 'ABSENT' ||
          proof.publicationMutationId !== null) return false;
    } else {
      if (proof.publicationMutationId === null) return false;
      // The physical table CHECK alone also admits positive ABSENT. The frozen
      // platform_workspace_expiry_proof_birth_exact guard narrows every positive
      // non-PRESENT birth to EXPIRED/null. No new ABSENT publisher is selected.
      if (proof.workspaceState === 'PRESENT') {
        if (proof.workspaceManifestId === null) return false;
      } else if (proof.workspaceState !== 'EXPIRED' || proof.workspaceManifestId !== null) return false;
    }
  }
  return true;
}
