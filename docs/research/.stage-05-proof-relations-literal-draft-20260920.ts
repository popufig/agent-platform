// Research-only R-private fixed relations, not a reader, decoder or classifier.
// Actual callers must authenticate complete same-operation/phase/F04 owner
// evidence first. Native grammar, coverage and owner-local semantics stay owned.
export {};

interface B2MutationProofBaseForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly committed: boolean;
  readonly transcriptBaseVersion: bigint;
  readonly transcriptBaseHead: string | null;
  readonly workspaceBaseVersion: bigint;
  readonly workspaceBaseManifestId: string | null;
}
interface B3TranscriptProofForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly transcriptVersion: bigint;
  readonly committedTranscriptHead: string | null;
  readonly publicationMutationId: string | null;
}
interface B3WorkspaceProofForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly workspaceVersion: bigint;
  readonly workspaceManifestId: string | null;
  readonly publicationMutationId: string | null;
}

function mutationProofRelationsMatchV12(
  mutations: readonly B2MutationProofBaseForRV12[],
  transcripts: readonly B3TranscriptProofForRV12[],
  workspaces: readonly B3WorkspaceProofForRV12[],
): boolean {
  const byMutation = new Map<string, B2MutationProofBaseForRV12>();
  for (const mutation of mutations) {
    // turn_id is a globally UNIQUE immutable mutation identity in the real DDL.
    if (byMutation.has(mutation.mutationId)) return false;
    byMutation.set(mutation.mutationId, mutation);
  }
  const byTranscript = new Map<string, Map<string, Map<string, Map<bigint, B3TranscriptProofForRV12>>>>();
  for (const proof of transcripts) {
    let agents = byTranscript.get(proof.orgId);
    if (agents === undefined) { agents = new Map(); byTranscript.set(proof.orgId, agents); }
    let sessions = agents.get(proof.agentId);
    if (sessions === undefined) { sessions = new Map(); agents.set(proof.agentId, sessions); }
    let versions = sessions.get(proof.sessionId);
    if (versions === undefined) { versions = new Map(); sessions.set(proof.sessionId, versions); }
    if (versions.has(proof.transcriptVersion)) return false;
    versions.set(proof.transcriptVersion, proof);
  }
  const byWorkspace = new Map<string, Map<string, Map<string, Map<bigint, B3WorkspaceProofForRV12>>>>();
  for (const proof of workspaces) {
    let agents = byWorkspace.get(proof.orgId);
    if (agents === undefined) { agents = new Map(); byWorkspace.set(proof.orgId, agents); }
    let sessions = agents.get(proof.agentId);
    if (sessions === undefined) { sessions = new Map(); agents.set(proof.agentId, sessions); }
    let versions = sessions.get(proof.sessionId);
    if (versions === undefined) { versions = new Map(); sessions.set(proof.sessionId, versions); }
    if (versions.has(proof.workspaceVersion)) return false;
    versions.set(proof.workspaceVersion, proof);
  }
  for (const mutation of mutations) {
    const transcript = byTranscript.get(mutation.orgId)?.get(mutation.agentId)?.get(mutation.sessionId)
      ?.get(mutation.transcriptBaseVersion);
    const workspace = byWorkspace.get(mutation.orgId)?.get(mutation.agentId)?.get(mutation.sessionId)
      ?.get(mutation.workspaceBaseVersion);
    if (transcript === undefined || transcript.committedTranscriptHead !== mutation.transcriptBaseHead ||
        workspace === undefined || workspace.workspaceManifestId !== mutation.workspaceBaseManifestId) return false;
  }
  for (const proof of transcripts) {
    // Genesis shape and all intrinsic proof rules were already validated by B3.
    if (proof.transcriptVersion === 0n) continue;
    if (proof.publicationMutationId === null) return false;
    const publisher = byMutation.get(proof.publicationMutationId);
    if (publisher === undefined || publisher.orgId !== proof.orgId || publisher.agentId !== proof.agentId ||
        publisher.sessionId !== proof.sessionId || publisher.committed !== true ||
        publisher.transcriptBaseVersion !== proof.transcriptVersion - 1n) return false;
  }
  for (const proof of workspaces) {
    if (proof.workspaceVersion === 0n) continue;
    if (proof.publicationMutationId === null) return false;
    const publisher = byMutation.get(proof.publicationMutationId);
    if (publisher === undefined || publisher.orgId !== proof.orgId || publisher.agentId !== proof.agentId ||
        publisher.sessionId !== proof.sessionId || publisher.committed !== true ||
        publisher.workspaceBaseVersion !== proof.workspaceVersion - 1n) return false;
  }
  // Direct retained base proofs predate this mutation's admission. Their exact
  // publishers cannot have a later base on the other monotonic proof axis.
  // With the successor equations above, each such dependency strictly lowers
  // T+W. This checks the premises; it does not assume a global scalar rank,
  // traverse Action/recovery edges, or discover any additional row.
  for (const mutation of mutations) {
    const transcript = byTranscript.get(mutation.orgId)?.get(mutation.agentId)?.get(mutation.sessionId)
      ?.get(mutation.transcriptBaseVersion);
    const workspace = byWorkspace.get(mutation.orgId)?.get(mutation.agentId)?.get(mutation.sessionId)
      ?.get(mutation.workspaceBaseVersion);
    if (transcript === undefined || workspace === undefined) return false;
    if (transcript.publicationMutationId !== null) {
      const prior = byMutation.get(transcript.publicationMutationId);
      if (prior === undefined || prior.workspaceBaseVersion > mutation.workspaceBaseVersion) return false;
    }
    if (workspace.publicationMutationId !== null) {
      const prior = byMutation.get(workspace.publicationMutationId);
      if (prior === undefined || prior.transcriptBaseVersion > mutation.transcriptBaseVersion) return false;
    }
  }
  // No converse: a committed no-op or restore may publish neither new proof.
  // This predicate does not prove Action membership, candidate/capture, purpose
  // eligibility, current PSE selection, or the full historical dependency graph.
  return true;
}
