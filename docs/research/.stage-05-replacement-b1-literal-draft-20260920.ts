// Research-only B1-local retained replacement ancestry, not startup admission.
// Canonical/native decoding, full state/recovery/parent predicates stay required.
export {};
interface ReplacementStartupLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly startupId: string;
  readonly purpose: 'RESTORE' | 'ROUTE_REPLACE';
  readonly retirementId: string | null;
  readonly sourceWorkspaceVersion: bigint;
  readonly sourceWorkspaceManifestId: string | null;
  readonly sourceTranscriptVersion: bigint;
  readonly sourceTranscriptHead: string | null;
  readonly sourceCwd: string;
  readonly sourceAgentEnvJson: string;
}
interface ReplacementRetirementLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly retirementId: string;
  readonly capturePurpose: 'HIBERNATE' | 'ROUTE_REPLACE' | 'ROUTE_RETIRE';
  readonly completed: boolean;
  readonly baseWorkspaceVersion: bigint;
  readonly baseWorkspaceManifestId: string | null;
  readonly capturedWorkspaceVersion: bigint | null;
  readonly capturedManifestId: string | null;
  readonly baseTranscriptVersion: bigint;
  readonly baseTranscriptHead: string | null;
  readonly sourceCwd: string;
  readonly sourceAgentEnvJson: string;
}
function replacementCheckpointRelationsMatchV12(
  startups: readonly ReplacementStartupLocalV12[],
  retirements: readonly ReplacementRetirementLocalV12[],
): boolean {
  const byRetirement = new Map<string, ReplacementRetirementLocalV12>();
  for (const retirement of retirements) {
    if (byRetirement.has(retirement.retirementId)) return false;
    byRetirement.set(retirement.retirementId, retirement);
  }
  const seenStartup = new Set<string>();
  for (const startup of startups) {
    if (seenStartup.has(startup.startupId)) return false;
    seenStartup.add(startup.startupId);
    if (startup.purpose === 'RESTORE') {
      if (startup.retirementId !== null) return false;
      continue;
    }
    if (startup.retirementId === null) return false;
    const retirement = byRetirement.get(startup.retirementId);
    if (retirement === undefined || retirement.orgId !== startup.orgId || retirement.agentId !== startup.agentId ||
        retirement.sessionId !== startup.sessionId || retirement.completed !== true ||
        retirement.capturePurpose !== 'ROUTE_REPLACE') return false;
    // Pair presence is governed by captured VERSION, never by independently
    // coalescing a nullable manifest. A half-present captured pair is corrupt.
    if ((retirement.capturedWorkspaceVersion === null) !== (retirement.capturedManifestId === null)) return false;
    const version = retirement.capturedWorkspaceVersion === null ? retirement.baseWorkspaceVersion : retirement.capturedWorkspaceVersion;
    const manifest = retirement.capturedWorkspaceVersion === null ? retirement.baseWorkspaceManifestId : retirement.capturedManifestId;
    if (startup.sourceWorkspaceVersion !== version || startup.sourceWorkspaceManifestId !== manifest ||
        startup.sourceTranscriptVersion !== retirement.baseTranscriptVersion || startup.sourceTranscriptHead !== retirement.baseTranscriptHead ||
        startup.sourceCwd !== retirement.sourceCwd || startup.sourceAgentEnvJson !== retirement.sourceAgentEnvJson) return false;
  }
  // No version advance and no current lease/PSE test: restore consumes an
  // existing checkpoint. Exact target C remains a separate B2-to-R relation.
  return true;
}
