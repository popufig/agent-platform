function assertCompletedB1WorkspacePurposeRowsCandidate(capturePurposeRows:readonly unknown[],restorePurposeRows:readonly unknown[],operationRows:readonly unknown[],candidateRows:readonly unknown[]):void {
  const operations=new Map<string,Record<string,unknown>>(),candidates=new Map<string,Record<string,unknown>>();
  for(const value of operationRows){const row=b1WorkspaceRow(value,B1_WORKSPACE_OPERATION_KEYS_CANDIDATE),id=b1WorkspaceText(row,'operation_id');if(operations.has(id))b1WorkspaceCorrupt();operations.set(id,row);}
  for(const value of candidateRows){const row=b1WorkspaceRow(value,B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE),id=b1WorkspaceText(row,'capture_operation_id');if(candidates.has(id))b1WorkspaceCorrupt();candidates.set(id,row);}
  const seen=new Set<string>(),selected=new Set<string>();
  for(const [kind,values,keys] of [
    ['CAPTURE',capturePurposeRows,B1_WORKSPACE_CAPTURE_PURPOSE_KEYS_CANDIDATE],
    ['RESTORE',restorePurposeRows,B1_WORKSPACE_RESTORE_PURPOSE_KEYS_CANDIDATE],
  ] as const){
    for(const value of values){
      const row=b1WorkspaceRow(value,keys),scope=JSON.stringify(b1WorkspaceScope(row)),admin=b1WorkspaceText(row,'admin_operation_id',36),id=b1WorkspaceText(row,'workspace_operation_id'),operation=operations.get(id);
      if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(admin)||seen.has(admin)||selected.has(id))b1WorkspaceCorrupt();seen.add(admin);selected.add(id);
      const epoch=b1WorkspaceInteger(row,'admission_deployment_epoch',1n),lifecycle=b1WorkspaceText(row,'expected_lifecycle_state');
      if(lifecycle!==(kind==='CAPTURE'?'CAPTURING':'RESTORING'))b1WorkspaceCorrupt();
      b1WorkspaceInteger(row,'expected_row_version',1n);b1WorkspaceNullableText(row,'expected_previous_reconciliation_id');
      b1WorkspaceInteger(row,'base_transcript_version',0n);b1WorkspaceNullableText(row,'base_transcript_head_entry_id');
      const baseVersion=b1WorkspaceInteger(row,'base_workspace_version',0n),baseManifest=b1WorkspaceNullableText(row,'base_workspace_manifest_id');
      const config=b1WorkspaceInteger(row,'config_version',1n),configDigest=b1WorkspaceDigest(row,'configuration_digest'),bundleDigest=b1WorkspaceDigest(row,'resolved_bundle_digest');
      const route=b1WorkspaceText(row,'route_id'),generation=b1WorkspaceInteger(row,'generation',1n),sandbox=b1WorkspaceText(row,'sandbox_instance_id'),routeEpoch=b1WorkspaceInteger(row,'route_deployment_epoch',1n);
      if(operation===undefined||b1WorkspaceText(operation,'kind')!==kind||JSON.stringify(b1WorkspaceScope(operation))!==scope||b1WorkspaceText(operation,'mutation_id')!==admin)b1WorkspaceCorrupt();
      if(b1WorkspaceInteger(operation,'expected_workspace_revision',0n)!==baseVersion||b1WorkspaceNullableText(operation,'expected_manifest_id')!==baseManifest)b1WorkspaceCorrupt();
      if(kind==='CAPTURE'){
        const retirement=b1WorkspaceText(row,'retirement_id'),candidate=candidates.get(id);
        if(b1WorkspaceNullableText(operation,'retirement_id')!==retirement||candidate===undefined)b1WorkspaceCorrupt();
        if(JSON.stringify(b1WorkspaceScope(candidate))!==scope||b1WorkspaceText(candidate,'mutation_id')!==admin||b1WorkspaceInteger(candidate,'deployment_epoch',1n)!==epoch)b1WorkspaceCorrupt();
        if(b1WorkspaceText(candidate,'route_id')!==route||b1WorkspaceInteger(candidate,'route_generation',1n)!==generation||b1WorkspaceText(candidate,'sandbox_instance_id')!==sandbox||b1WorkspaceInteger(candidate,'route_deployment_epoch',1n)!==routeEpoch)b1WorkspaceCorrupt();
        if(b1WorkspaceInteger(candidate,'config_version',1n)!==config||b1WorkspaceDigest(candidate,'configuration_digest')!==configDigest||b1WorkspaceDigest(candidate,'resolved_bundle_digest')!==bundleDigest)b1WorkspaceCorrupt();
      }else {
        if(b1WorkspaceText(operation,'scope_kind')!=='FLEET'||b1WorkspaceText(operation,'batch_kind')!=='FLEET')b1WorkspaceCorrupt();
        if(b1WorkspaceText(operation,'target_route_id')!==route||b1WorkspaceInteger(operation,'route_generation',1n)!==generation||b1WorkspaceText(operation,'sandbox_instance_id')!==sandbox||b1WorkspaceInteger(operation,'startup_deployment_epoch',1n)!==routeEpoch)b1WorkspaceCorrupt();
        if(b1WorkspaceInteger(operation,'config_version',1n)!==config||b1WorkspaceDigest(operation,'configuration_digest')!==configDigest||b1WorkspaceDigest(operation,'resolved_bundle_digest')!==bundleDigest)b1WorkspaceCorrupt();
      }
    }
  }
}
function assertCompletedB1WorkspaceWithPurposesCandidate(allocatorRows:readonly unknown[],candidateRows:readonly unknown[],operationRows:readonly unknown[],capturePurposeRows:readonly unknown[],restorePurposeRows:readonly unknown[]):void {
  assertCompletedB1WorkspaceFamilyCandidate(allocatorRows,candidateRows,operationRows);
  assertCompletedB1WorkspacePurposeRowsCandidate(capturePurposeRows,restorePurposeRows,operationRows,candidateRows);
}
