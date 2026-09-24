// Research-only B3-private decoded relation body, not a reader or issuer.
// Canonical/native decoding, complete selection and other local predicates
// precede this cut. No B2 row, PSE selector or object bytes enter this owner.
export {};

interface CaptureProofLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly workspaceManifestId: string | null;
  readonly workspaceState: 'ABSENT' | 'PRESENT' | 'EXPIRED';
  readonly publicationMutationId: string | null;
}
interface CaptureCandidateLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly manifestId: string;
  readonly manifestGeneration: bigint;
  readonly mutationId: string;
  readonly captureOperationId: string;
  readonly baseWorkspaceVersion: bigint;
  readonly baseManifestId: string | null;
  readonly state: 'BUILDING' | 'READY' | 'ORPHANED' | 'DELETING' | 'DELETED';
  readonly readyAtMs: bigint | null;
}
interface CaptureOperationLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly operationId: string;
  readonly mutationId: string;
  readonly kind: 'CAPTURE' | 'RESTORE';
  readonly state: 'RUNNING' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED' | 'ABORTED';
  readonly candidateGeneration: bigint | null;
  readonly expectedWorkspaceRevision: bigint;
  readonly expectedManifestId: string | null;
}
// Candidate projection after B3-local agreement; actual authenticated issuance
// is not implemented. Only these six operands, not local rows, are proposed
// for the R relation. A shape-matching object never authenticates its origin.
interface CaptureBaseForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly workspaceBaseVersion: bigint;
  readonly workspaceBaseManifestId: string | null;
}

function presentCaptureBasesV12(
  proofs: readonly CaptureProofLocalV12[],
  candidates: readonly CaptureCandidateLocalV12[],
  operations: readonly CaptureOperationLocalV12[],
): readonly CaptureBaseForRV12[] | undefined {
  // Actual DDL makes each manifest_id and operation_id globally unique.
  const byManifest = new Map<string, CaptureCandidateLocalV12>();
  for (const candidate of candidates) {
    if (byManifest.has(candidate.manifestId)) return undefined;
    byManifest.set(candidate.manifestId, candidate);
  }
  const byOperation = new Map<string, CaptureOperationLocalV12>();
  for (const operation of operations) {
    if (byOperation.has(operation.operationId)) return undefined;
    byOperation.set(operation.operationId, operation);
  }
  const bases: CaptureBaseForRV12[] = [];
  for (const proof of proofs) {
    if (proof.workspaceState !== 'PRESENT') {
      if (proof.workspaceManifestId !== null) return undefined;
      continue; // Null-manifest proofs do not invent a CAPTURE component.
    }
    if (proof.workspaceManifestId === null || proof.publicationMutationId === null) return undefined;
    const candidate = byManifest.get(proof.workspaceManifestId);
    if (candidate === undefined || candidate.orgId !== proof.orgId || candidate.agentId !== proof.agentId ||
        candidate.sessionId !== proof.sessionId || candidate.mutationId !== proof.publicationMutationId) return undefined;
    // A historical publication retains a once-READY tombstone after detachment.
    // BUILDING->ORPHANED alone never establishes that it was READY. Current PSE
    // selection still requires READY elsewhere; this is not a currentness test.
    if (candidate.state === 'BUILDING' || candidate.readyAtMs === null) return undefined;
    const capture = byOperation.get(candidate.captureOperationId);
    if (capture === undefined || capture.orgId !== candidate.orgId || capture.agentId !== candidate.agentId ||
        capture.sessionId !== candidate.sessionId || capture.mutationId !== candidate.mutationId ||
        capture.kind !== 'CAPTURE' || capture.state !== 'SUCCEEDED' ||
        capture.candidateGeneration !== candidate.manifestGeneration ||
        capture.expectedWorkspaceRevision !== candidate.baseWorkspaceVersion ||
        capture.expectedManifestId !== candidate.baseManifestId) return undefined;
    bases.push(Object.freeze({ orgId: candidate.orgId, agentId: candidate.agentId, sessionId: candidate.sessionId,
      mutationId: candidate.mutationId, workspaceBaseVersion: candidate.baseWorkspaceVersion,
      workspaceBaseManifestId: candidate.baseManifestId }));
  }
  // No observations escape on any failed component, including a bad last row.
  return Object.freeze(bases);
}
