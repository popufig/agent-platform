// Fixed local decoding into the three previously tested retained-history predicates.
// No peer facts, current lease authorization or recovery executor is introduced.
function b1RecoveryEnumCandidate<T extends string>(row:Record<string,unknown>,column:string,values:readonly T[]):T {
  const value=b1WorkspaceText(row,column,64);if(!values.includes(value as T))b1WorkspaceCorrupt();return value as T;
}
function b1RecoveryNullableEnumCandidate<T extends string>(row:Record<string,unknown>,column:string,values:readonly T[]):T|null {
  return b1WorkspaceNull(row,column)?null:b1RecoveryEnumCandidate(row,column,values);
}
function b1RecoveryUuidCandidate(row:Record<string,unknown>,column:string):string {
  const value=b1WorkspaceText(row,column,36);if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u.test(value))b1WorkspaceCorrupt();return value;
}
function b1RecoveryNullableUuidCandidate(row:Record<string,unknown>,column:string):string|null {
  return b1WorkspaceNull(row,column)?null:b1RecoveryUuidCandidate(row,column);
}
function b1RecoveryScopeCandidate(row:Record<string,unknown>):{orgId:string;agentId:string;sessionId:string} {
  const [orgId,agentId,sessionId]=b1WorkspaceScope(row);return {orgId:orgId!,agentId:agentId!,sessionId:sessionId!};
}
function assertCompletedB1RecoveryHistoryRowsCandidate(
  startupParents:readonly unknown[],startupRecoveries:readonly unknown[],
  retirementParents:readonly unknown[],retirementRecoveries:readonly unknown[],reconciliations:readonly unknown[],
):void {
  const starts:StartupRecoveryParentLocalV12[]=startupParents.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_STARTUP_PARENT_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),startupId:b1RecoveryUuidCandidate(row,'startup_id'),
      adminOperationId:b1WorkspaceText(row,'admin_operation_id'),recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',0n,B1_WORKSPACE_MAX_I64-1n),
      selectedRecoveryId:b1RecoveryNullableUuidCandidate(row,'selected_recovery_id'),
      originalAbandonedStatus:b1RecoveryNullableEnumCandidate(row,'original_abandoned_status',['ABORTED','EXPIRED'] as const)};
  });
  const startRows:StartupRecoveryLocalV12[]=startupRecoveries.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_STARTUP_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),startupId:b1RecoveryUuidCandidate(row,'startup_id'),
      recoveryOperationId:b1RecoveryUuidCandidate(row,'recovery_operation_id'),recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',1n),
      previousRecoveryId:b1RecoveryNullableUuidCandidate(row,'previous_recovery_id'),adminOperationId:b1WorkspaceText(row,'admin_operation_id'),
      abandonedAdminOperationId:b1WorkspaceText(row,'abandoned_admin_operation_id'),abandonedStatus:b1RecoveryEnumCandidate(row,'abandoned_status',['ABORTED','EXPIRED'] as const),
      state:b1RecoveryEnumCandidate(row,'state',['RUNNING','CLEANING','OBSERVED','COMPLETE','ABORTED','EXPIRED'] as const)};
  });
  const retires:RetirementRecoveryParentLocalV12[]=retirementParents.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_RETIREMENT_PARENT_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),retirementId:b1RecoveryUuidCandidate(row,'retirement_id'),
      captureAdminOperationId:b1WorkspaceText(row,'capture_admin_operation_id'),terminalAdminOperationId:b1WorkspaceNullableText(row,'terminal_admin_operation_id'),
      recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',0n),selectedRecoveryId:b1RecoveryNullableUuidCandidate(row,'selected_recovery_id'),
      recoverySourceState:b1RecoveryNullableEnumCandidate(row,'recovery_source_state',['INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED'] as const)};
  });
  const retireRows:RetirementRecoveryLocalV12[]=retirementRecoveries.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_RETIREMENT_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),retirementId:b1RecoveryUuidCandidate(row,'retirement_id'),
      recoveryOperationId:b1RecoveryUuidCandidate(row,'recovery_operation_id'),recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',1n),
      previousRecoveryId:b1RecoveryNullableUuidCandidate(row,'previous_recovery_id'),adminOperationId:b1WorkspaceText(row,'admin_operation_id'),
      abandonedAdminOperationId:b1WorkspaceText(row,'abandoned_admin_operation_id'),abandonedStatus:b1RecoveryEnumCandidate(row,'abandoned_status',['ABORTED','EXPIRED'] as const),
      state:b1RecoveryEnumCandidate(row,'state',['RUNNING','OBSERVED','COMPLETED','ABORTED','EXPIRED'] as const),
      sourceRetirementState:b1RecoveryEnumCandidate(row,'source_retirement_state',['INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED'] as const)};
  });
  const reconciliationRows:ReconciliationLocalV12[]=reconciliations.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_RECONCILIATION_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),reconciliationId:b1WorkspaceText(row,'reconciliation_id',1024),
      previousReconciliationId:b1WorkspaceNull(row,'previous_reconciliation_id')?null:b1WorkspaceText(row,'previous_reconciliation_id',1024),
      sourceRowVersion:b1WorkspaceInteger(row,'source_row_version',0n,B1_WORKSPACE_MAX_I64-1n),targetRowVersion:b1WorkspaceInteger(row,'target_row_version',1n),
      sourceLifecycleState:b1RecoveryEnumCandidate(row,'source_lifecycle_state',['RESTORING','FAILED'] as const),
      targetLifecycleState:b1RecoveryEnumCandidate(row,'target_lifecycle_state',['FAILED','RESTORING'] as const)};
  });
  if(!startupRecoveryRelationsMatchV12(starts,startRows))b1WorkspaceCorrupt();
  if(!retirementRecoveryRelationsMatchV12(retires,retireRows))b1WorkspaceCorrupt();
  if(!reconciliationPredecessorsMatchV12(reconciliationRows))b1WorkspaceCorrupt();
}
