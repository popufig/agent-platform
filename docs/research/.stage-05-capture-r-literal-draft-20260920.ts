// Research-only R-private expression. This six-field structural view narrows
// the existing nine-field B2 proof-base candidate; it proposes no new B2 reader.
// B3 supplies only its locally agreed capture base, not candidate/operation rows.
// The two inputs require separate genuine authenticated owner evidence first.
export {};
interface CaptureBaseOperandV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly mutationId: string;
  readonly workspaceBaseVersion: bigint;
  readonly workspaceBaseManifestId: string | null;
}
function capturePublisherBasesMatchV12(
  b2Mutations: readonly CaptureBaseOperandV12[],
  b3CaptureBases: readonly CaptureBaseOperandV12[],
): boolean {
  const mutations = new Map<string, CaptureBaseOperandV12>();
  for (const mutation of b2Mutations) {
    if (mutations.has(mutation.mutationId)) return false;
    mutations.set(mutation.mutationId, mutation);
  }
  for (const base of b3CaptureBases) {
    const mutation = mutations.get(base.mutationId);
    if (mutation === undefined || mutation.orgId !== base.orgId || mutation.agentId !== base.agentId ||
        mutation.sessionId !== base.sessionId || mutation.workspaceBaseVersion !== base.workspaceBaseVersion ||
        mutation.workspaceBaseManifestId !== base.workspaceBaseManifestId) return false;
  }
  // No converse: not every selected mutation captures or publishes a Workspace.
  return true;
}
