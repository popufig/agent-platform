// Retained A-local restore-row shape and complete +1 lineage only. Filesystem
// authority, backup material and input-digest construction are not inferred.
function assertCompletedARestoreRowsCandidate(stateRows:readonly unknown[],restoreRows:readonly unknown[]):void {
  if(stateRows.length!==1)aCorruptCandidate();
  const state=aRowCandidate(stateRows[0],A_STATE_KEYS_CANDIDATE);
  const deploymentEpoch=aIntegerCandidate(state,'deployment_epoch',1n);
  const identities=new Set<string>(),storageIds=new Set<bigint>();
  let nextExpected=1n;
  for(const input of restoreRows){
    const row=aRowCandidate(input,A_RESTORE_KEYS_CANDIDATE);
    const storageId=aIntegerCandidate(row,'rowid',1n);
    if(storageIds.has(storageId))aCorruptCandidate();storageIds.add(storageId);
    const id=aFormatCandidate(aTextCandidate(row,'restore_operation_id',36),/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u);
    if(identities.has(id))aCorruptCandidate();identities.add(id);
    aTextCandidate(row,'service_principal_id',1024);
    aTextCandidate(row,'trace_id',1024);aTextCandidate(row,'reason',1024);
    aTextCandidate(row,'canonical_backup_root',4096);
    aTextCandidate(row,'canonical_target_root',4096);
    aTextCandidate(row,'canonical_fleet_spec_path',4096);
    aFormatCandidate(aTextCandidate(row,'limits_digest',71),/^sha256:[0-9a-f]{64}$/u);
    aFormatCandidate(aTextCandidate(row,'immutable_input_digest',71),/^sha256:[0-9a-f]{64}$/u);
    const expected=aIntegerCandidate(row,'expected_deployment_epoch',1n);
    if(expected!==nextExpected||expected===(1n<<63n)-1n)aCorruptCandidate();
    const claimed=aIntegerCandidate(row,'claimed_deployment_epoch',1n);
    if(claimed!==expected+1n)aCorruptCandidate();
    aIntegerCandidate(row,'created_at_ms',0n);
    nextExpected=claimed;
  }
  if(nextExpected!==deploymentEpoch)aCorruptCandidate();
}
