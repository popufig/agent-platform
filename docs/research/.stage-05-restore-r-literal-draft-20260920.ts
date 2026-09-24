// Research-only R-private residual joins. No peer reader or current admission.
export {};
interface SessionRestoreOperandForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly startupId: string;
  readonly operationId: string;
  readonly mutationId: string;
  readonly workspaceVersion: bigint;
  readonly workspaceManifestId: string | null;
  readonly servicePrincipalId: string;
  readonly traceId: string;
}
function sessionRestoreRelationsMatchV12(
  b1Startups: readonly SessionRestoreOperandForRV12[],
  b3Restores: readonly SessionRestoreOperandForRV12[],
): boolean {
  const startups = new Map<string, SessionRestoreOperandForRV12>();
  for (const startup of b1Startups) {
    if (startups.has(startup.startupId)) return false;
    startups.set(startup.startupId, startup);
  }
  const restored = new Set<string>();
  for (const restore of b3Restores) {
    const startup = startups.get(restore.startupId);
    if (startup === undefined || restored.has(restore.startupId) || restore.orgId !== startup.orgId ||
        restore.agentId !== startup.agentId || restore.sessionId !== startup.sessionId ||
        restore.operationId !== startup.operationId || restore.mutationId !== startup.mutationId ||
        restore.workspaceVersion !== startup.workspaceVersion || restore.workspaceManifestId !== startup.workspaceManifestId ||
        restore.servicePrincipalId !== startup.servicePrincipalId || restore.traceId !== startup.traceId) return false;
    restored.add(restore.startupId);
  }
  for (const startup of b1Startups) if (!restored.has(startup.startupId)) return false;
  // B3 must independently prove its SESSION_ADMIN operation is SERVICE RESTORE;
  // B1/B3 full state predicates decide RUNNING/terminal/recovery arms, not here.
  return true;
}
interface ReplacementTargetForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly startupAdminId: string;
  readonly captureAdminId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}
interface OrdinaryTargetForRV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly adminOperationId: string;
  readonly purpose: string;
  readonly targetConfigVersion: bigint | null;
  readonly targetConfigurationDigest: string | null;
  readonly targetResolvedBundleDigest: string | null;
}
function replacementTargetRelationsMatchV12(
  replacements: readonly ReplacementTargetForRV12[],
  purposes: readonly OrdinaryTargetForRV12[],
): boolean {
  const byAdmin = new Map<string, OrdinaryTargetForRV12>();
  for (const purpose of purposes) {
    if (byAdmin.has(purpose.adminOperationId)) return false;
    byAdmin.set(purpose.adminOperationId, purpose);
  }
  for (const replacement of replacements) {
    if (replacement.startupAdminId === replacement.captureAdminId) return false;
    // These are the two fixed independent source parents, not an arbitrary
    // caller-selected owner family. Old/source C does not replace target C.
    for (const adminId of [replacement.startupAdminId, replacement.captureAdminId]) {
      const purpose = byAdmin.get(adminId);
      if (purpose === undefined || purpose.orgId !== replacement.orgId || purpose.agentId !== replacement.agentId ||
          purpose.sessionId !== replacement.sessionId || purpose.purpose !== 'ROUTE_REPLACE' ||
          purpose.targetConfigVersion !== replacement.configVersion ||
          purpose.targetConfigurationDigest !== replacement.configurationDigest ||
          purpose.targetResolvedBundleDigest !== replacement.resolvedBundleDigest) return false;
    }
  }
  return true;
}
