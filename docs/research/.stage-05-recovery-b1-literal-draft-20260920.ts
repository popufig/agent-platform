// Research-only fixed B1-local relations over complete decoded component sets.
// No discovery, generic resolver, peer reader, lease test or recovery action.
export {};
interface StartupRecoveryParentLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly startupId: string;
  readonly adminOperationId: string;
  readonly recoveryEpoch: bigint;
  readonly selectedRecoveryId: string | null;
  readonly originalAbandonedStatus: 'ABORTED' | 'EXPIRED' | null;
}
interface StartupRecoveryLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly startupId: string;
  readonly recoveryOperationId: string;
  readonly recoveryEpoch: bigint;
  readonly previousRecoveryId: string | null;
  readonly adminOperationId: string;
  readonly abandonedAdminOperationId: string;
  readonly abandonedStatus: 'ABORTED' | 'EXPIRED';
  readonly state: 'RUNNING' | 'CLEANING' | 'OBSERVED' | 'COMPLETE' | 'ABORTED' | 'EXPIRED';
}
function startupRecoveryRelationsMatchV12(
  parents: readonly StartupRecoveryParentLocalV12[], rows: readonly StartupRecoveryLocalV12[],
): boolean {
  const byParent = new Map<string, StartupRecoveryParentLocalV12>();
  for (const parent of parents) {
    if (byParent.has(parent.startupId)) return false;
    byParent.set(parent.startupId, parent);
  }
  const byId = new Map<string, StartupRecoveryLocalV12>();
  const epochs = new Map<string, Map<bigint, StartupRecoveryLocalV12>>();
  const admins = new Set<string>();
  for (const row of rows) {
    const parent = byParent.get(row.startupId);
    if (parent === undefined || row.orgId !== parent.orgId || row.agentId !== parent.agentId || row.sessionId !== parent.sessionId ||
        row.recoveryEpoch < 1n || row.recoveryEpoch > parent.recoveryEpoch || byId.has(row.recoveryOperationId) ||
        admins.has(row.adminOperationId) || row.adminOperationId === parent.adminOperationId ||
        row.adminOperationId === row.abandonedAdminOperationId) return false;
    let members = epochs.get(row.startupId);
    if (members === undefined) { members = new Map(); epochs.set(row.startupId, members); }
    if (members.has(row.recoveryEpoch)) return false;
    members.set(row.recoveryEpoch, row); byId.set(row.recoveryOperationId, row); admins.add(row.adminOperationId);
  }
  for (const row of rows) {
    const parent = byParent.get(row.startupId)!;
    if (row.recoveryEpoch === 1n) {
      if (row.previousRecoveryId !== null || row.abandonedAdminOperationId !== parent.adminOperationId ||
          row.abandonedStatus !== parent.originalAbandonedStatus) return false;
    } else {
      if (row.previousRecoveryId === null) return false;
      const previous = byId.get(row.previousRecoveryId);
      if (previous === undefined || previous.startupId !== row.startupId || previous.recoveryEpoch !== row.recoveryEpoch - 1n ||
          previous.adminOperationId !== row.abandonedAdminOperationId || previous.state !== row.abandonedStatus) return false;
    }
  }
  for (const parent of parents) {
    const members = epochs.get(parent.startupId);
    if (parent.recoveryEpoch < 0n || BigInt(members?.size ?? 0) !== parent.recoveryEpoch) return false;
    if (parent.recoveryEpoch === 0n) {
      if (parent.selectedRecoveryId !== null || parent.originalAbandonedStatus !== null) return false;
    } else if (parent.selectedRecoveryId === null ||
        members?.get(parent.recoveryEpoch)?.recoveryOperationId !== parent.selectedRecoveryId) return false;
  }
  return true;
}

interface RetirementRecoveryParentLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly retirementId: string;
  readonly captureAdminOperationId: string;
  readonly terminalAdminOperationId: string | null;
  readonly recoveryEpoch: bigint;
  readonly selectedRecoveryId: string | null;
  readonly recoverySourceState: 'INTENDED' | 'FROZEN' | 'CAPTURING' | 'REMOVING' | 'REMOVED' | null;
}
interface RetirementRecoveryLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly retirementId: string;
  readonly recoveryOperationId: string;
  readonly recoveryEpoch: bigint;
  readonly previousRecoveryId: string | null;
  readonly adminOperationId: string;
  readonly abandonedAdminOperationId: string;
  readonly abandonedStatus: 'ABORTED' | 'EXPIRED';
  readonly state: 'RUNNING' | 'OBSERVED' | 'COMPLETED' | 'ABORTED' | 'EXPIRED';
  readonly sourceRetirementState: 'INTENDED' | 'FROZEN' | 'CAPTURING' | 'REMOVING' | 'REMOVED';
}
function retirementRecoveryRelationsMatchV12(
  parents: readonly RetirementRecoveryParentLocalV12[], rows: readonly RetirementRecoveryLocalV12[],
): boolean {
  const byParent = new Map<string, RetirementRecoveryParentLocalV12>();
  for (const parent of parents) {
    if (byParent.has(parent.retirementId)) return false;
    byParent.set(parent.retirementId, parent);
  }
  const byId = new Map<string, RetirementRecoveryLocalV12>();
  const epochs = new Map<string, Map<bigint, RetirementRecoveryLocalV12>>();
  const admins = new Set<string>();
  for (const row of rows) {
    const parent = byParent.get(row.retirementId);
    if (parent === undefined || row.orgId !== parent.orgId || row.agentId !== parent.agentId || row.sessionId !== parent.sessionId ||
        row.recoveryEpoch < 1n || row.recoveryEpoch > parent.recoveryEpoch || byId.has(row.recoveryOperationId) ||
        admins.has(row.adminOperationId) || row.adminOperationId === parent.captureAdminOperationId ||
        row.adminOperationId === parent.terminalAdminOperationId || row.adminOperationId === row.abandonedAdminOperationId ||
        row.sourceRetirementState !== parent.recoverySourceState) return false;
    let members = epochs.get(row.retirementId);
    if (members === undefined) { members = new Map(); epochs.set(row.retirementId, members); }
    if (members.has(row.recoveryEpoch)) return false;
    members.set(row.recoveryEpoch, row); byId.set(row.recoveryOperationId, row); admins.add(row.adminOperationId);
  }
  for (const row of rows) {
    const parent = byParent.get(row.retirementId)!;
    if (row.recoveryEpoch === 1n) {
      const abandoned = row.sourceRetirementState === 'REMOVING' || row.sourceRetirementState === 'REMOVED'
        ? parent.terminalAdminOperationId : parent.captureAdminOperationId;
      if (row.previousRecoveryId !== null || abandoned === null || row.abandonedAdminOperationId !== abandoned) return false;
    } else {
      if (row.previousRecoveryId === null) return false;
      const previous = byId.get(row.previousRecoveryId);
      if (previous === undefined || previous.retirementId !== row.retirementId || previous.recoveryEpoch !== row.recoveryEpoch - 1n ||
          previous.adminOperationId !== row.abandonedAdminOperationId || previous.state !== row.abandonedStatus) return false;
    }
  }
  for (const parent of parents) {
    const members = epochs.get(parent.retirementId);
    if (parent.recoveryEpoch < 0n || BigInt(members?.size ?? 0) !== parent.recoveryEpoch) return false;
    if (parent.recoveryEpoch === 0n) {
      if (parent.selectedRecoveryId !== null || parent.recoverySourceState !== null) return false;
    } else if (parent.selectedRecoveryId === null ||
        members?.get(parent.recoveryEpoch)?.recoveryOperationId !== parent.selectedRecoveryId) return false;
  }
  return true;
}

interface ReconciliationLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly reconciliationId: string;
  readonly previousReconciliationId: string | null;
  readonly sourceRowVersion: bigint;
  readonly targetRowVersion: bigint;
  readonly sourceLifecycleState: 'RESTORING' | 'FAILED';
  readonly targetLifecycleState: 'FAILED' | 'RESTORING';
}
function reconciliationPredecessorsMatchV12(rows: readonly ReconciliationLocalV12[]): boolean {
  const byId = new Map<string, ReconciliationLocalV12>();
  for (const row of rows) {
    if (byId.has(row.reconciliationId) || row.sourceRowVersion < 0n || row.targetRowVersion !== row.sourceRowVersion + 1n ||
        row.sourceLifecycleState === row.targetLifecycleState) return false;
    byId.set(row.reconciliationId, row);
  }
  // Reconciliation topology repair: a Session selector never resets its last
  // reconciliation or selects two successors of the same previous boundary.
  const rootSessions = new Map<string, Map<string, Set<string>>>();
  const usedPredecessors = new Set<string>();
  for (const row of rows) {
    if (row.previousReconciliationId === null) {
      let agents = rootSessions.get(row.orgId);
      if (agents === undefined) { agents = new Map(); rootSessions.set(row.orgId, agents); }
      let sessions = agents.get(row.agentId);
      if (sessions === undefined) { sessions = new Set(); agents.set(row.agentId, sessions); }
      if (sessions.has(row.sessionId)) return false;
      sessions.add(row.sessionId);
    } else {
      if (usedPredecessors.has(row.previousReconciliationId)) return false;
      usedPredecessors.add(row.previousReconciliationId);
    }
  }
  // End reconciliation topology repair.
  for (const row of rows) {
    if (row.previousReconciliationId === null) {
      if (row.sourceLifecycleState === 'FAILED') return false;
      continue;
    }
    const previous = byId.get(row.previousReconciliationId);
    if (previous === undefined || previous.orgId !== row.orgId || previous.agentId !== row.agentId || previous.sessionId !== row.sessionId ||
        previous.targetRowVersion > row.sourceRowVersion || previous.targetLifecycleState !== row.sourceLifecycleState) return false;
    if (row.sourceLifecycleState === 'FAILED' && previous.targetRowVersion >= row.sourceRowVersion) return false;
  }
  // Necessary scoped predecessor/context checks only, not complete aggregate
  // refs, transition authority or whole-Snapshot discovery. No current PSE test.
  return true;
}
