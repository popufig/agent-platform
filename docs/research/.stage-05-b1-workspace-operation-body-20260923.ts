interface B1WorkspaceOperationLinkCandidate {
  readonly id:string;readonly mutation:string;readonly scope:string;
  readonly kind:string;readonly generation:bigint|null;
  readonly baseManifest:string|null;readonly baseVersion:bigint;
}
function b1WorkspaceOperationOptionalText(row:Record<string,unknown>,column:string,max=16384):string|null {return b1WorkspaceNull(row,column)?null:b1WorkspaceText(row,column,max);}
function b1WorkspaceOperationOptionalDigest(row:Record<string,unknown>,column:string):string|null {return b1WorkspaceNull(row,column)?null:b1WorkspaceDigest(row,column);}
function assertCompletedB1WorkspaceOperationRowsCandidate(operationRows:readonly unknown[],candidateRows:readonly unknown[]):void {
  const operations=new Map<string,B1WorkspaceOperationLinkCandidate>(),rowids=new Set<bigint>(),mutations=new Set<string>();
  for(const value of operationRows){
    const row=b1WorkspaceRow(value,B1_WORKSPACE_OPERATION_KEYS_CANDIDATE),rowid=b1WorkspaceInteger(row,'rowid',1n),id=b1WorkspaceText(row,'operation_id',1024),mutation=b1WorkspaceText(row,'mutation_id'),scope=JSON.stringify(b1WorkspaceScope(row));
    if(rowids.has(rowid)||operations.has(id)||mutations.has(mutation))b1WorkspaceCorrupt();rowids.add(rowid);mutations.add(mutation);
    const kind=b1WorkspaceText(row,'kind',7),state=b1WorkspaceText(row,'state',9),principal=b1WorkspaceText(row,'principal_kind',7);
    if(!['CAPTURE','RESTORE'].includes(kind)||!['RUNNING','SUCCEEDED','FAILED','EXPIRED','ABORTED'].includes(state)||!['ACTOR','SERVICE'].includes(principal))b1WorkspaceCorrupt();
    b1WorkspaceText(row,'principal_id');b1WorkspaceText(row,'trace_id',1024);b1WorkspaceDigest(row,'immutable_input_digest');
    const generation=b1WorkspaceNullableInteger(row,'candidate_generation',1n),baseManifest=b1WorkspaceOperationOptionalText(row,'expected_manifest_id'),baseVersion=b1WorkspaceInteger(row,'expected_workspace_revision',0n);
    const targetRoute=b1WorkspaceOperationOptionalText(row,'target_route_id'),retirement=b1WorkspaceOperationOptionalText(row,'retirement_id'),destination=b1WorkspaceOperationOptionalText(row,'restore_destination_root',4096),staging=b1WorkspaceOperationOptionalText(row,'restore_staging_root',4096);
    const scopeKind=b1WorkspaceOperationOptionalText(row,'scope_kind'),batchKind=b1WorkspaceOperationOptionalText(row,'batch_kind'),scopeId=b1WorkspaceOperationOptionalText(row,'scope_id'),scopeEpoch=b1WorkspaceNullableInteger(row,'scope_epoch',1n),batchId=b1WorkspaceOperationOptionalText(row,'batch_id'),ordinal=b1WorkspaceNullableInteger(row,'batch_member_ordinal',0n);
    const routeGeneration=b1WorkspaceNullableInteger(row,'route_generation',1n),sandbox=b1WorkspaceOperationOptionalText(row,'sandbox_instance_id'),configVersion=b1WorkspaceNullableInteger(row,'config_version',1n),configDigest=b1WorkspaceOperationOptionalDigest(row,'configuration_digest'),bundleDigest=b1WorkspaceOperationOptionalDigest(row,'resolved_bundle_digest'),startupEpoch=b1WorkspaceNullableInteger(row,'startup_deployment_epoch',1n);
    const lazy=b1WorkspaceOperationOptionalText(row,'session_lazy_startup_id'),recovery=b1WorkspaceOperationOptionalText(row,'failed_recovery_operation_id'),admin=b1WorkspaceOperationOptionalText(row,'session_admin_startup_id');
    const started=b1WorkspaceInteger(row,'started_at_ms',0n),finished=b1WorkspaceNullableInteger(row,'finished_at_ms',0n),errorCode=b1WorkspaceOperationOptionalText(row,'error_code',1024),errorDetail=b1WorkspaceOperationOptionalText(row,'error_detail',65536);
    if((finished!==null&&finished<started)||(state==='RUNNING'&&(finished!==null||errorCode!==null||errorDetail!==null))||(state==='SUCCEEDED'&&(finished===null||errorCode!==null||errorDetail!==null))||(['FAILED','EXPIRED','ABORTED'].includes(state)&&finished===null))b1WorkspaceCorrupt();
    const rotateId=b1WorkspaceOperationOptionalText(row,'rotate_operation_id'),step=b1WorkspaceNullableInteger(row,'rotate_step_ordinal',1n),claim=b1WorkspaceOperationOptionalText(row,'rotate_scope_claim_id'),claimEpoch=b1WorkspaceNullableInteger(row,'rotate_scope_claim_epoch',1n),rotateScope=b1WorkspaceOperationOptionalText(row,'rotate_scope_id'),claimKind=b1WorkspaceOperationOptionalText(row,'rotate_scope_claim_kind'),claimShape=b1WorkspaceOperationOptionalText(row,'rotate_scope_claim_shape'),request=b1WorkspaceOperationOptionalDigest(row,'rotate_immutable_request_digest'),childKind=b1WorkspaceOperationOptionalText(row,'rotate_child_kind'),child=b1WorkspaceOperationOptionalText(row,'rotate_child_authority_id'),executor=b1WorkspaceNullableInteger(row,'rotate_creator_executor_epoch',1n),deployment=b1WorkspaceNullableInteger(row,'rotate_creator_deployment_epoch',1n),childDigest=b1WorkspaceOperationOptionalDigest(row,'rotate_immutable_child_digest');
    const rotate=[rotateId,step,claim,claimEpoch,rotateScope,claimKind,claimShape,request,childKind,child,executor,deployment,childDigest],rotateNulls=rotate.filter(v=>v===null).length;
    if(rotateNulls!==0&&rotateNulls!==13)b1WorkspaceCorrupt();
    if(rotateNulls===0&&(claimKind!=='ROTATE'||claimShape!=='ROTATE_ACTIVE'||child!==id||childKind!==(kind==='CAPTURE'?'WORKSPACE_CAPTURE':'WORKSPACE_RESTORE')))b1WorkspaceCorrupt();
    if(batchKind==='SESSION_ADMIN'){if(admin===null||lazy!==null||recovery!==null)b1WorkspaceCorrupt();}else if(admin!==null)b1WorkspaceCorrupt();
    const route=[scopeKind,scopeId,scopeEpoch,batchKind,batchId,ordinal,targetRoute,routeGeneration,sandbox,configVersion,configDigest,bundleDigest,startupEpoch];
    if(kind==='CAPTURE'){
      if(generation===null||[...route,lazy,recovery,admin,destination,staging].some(v=>v!==null))b1WorkspaceCorrupt();
    }else {
      if(generation!==null||retirement!==null||destination===null||staging===null||destination===staging||route.some(v=>v===null))b1WorkspaceCorrupt();
      const fleet=scopeKind==='FLEET'&&batchKind==='FLEET'&&lazy===null&&recovery===null&&admin===null;
      const session=scopeKind==='SESSION_LAZY'&&rotateId===null&&((batchKind==='SESSION_LAZY'&&lazy!==null&&recovery===null&&admin===null)||(batchKind==='FAILED_RECOVERY'&&lazy===null&&recovery!==null&&admin===null)||(batchKind==='SESSION_ADMIN'&&lazy===null&&recovery===null&&admin!==null));
      if(!fleet&&!session)b1WorkspaceCorrupt();
    }
    operations.set(id,{id,mutation,scope,kind,generation,baseManifest,baseVersion});
  }
  const consumed=new Set<string>();
  for(const value of candidateRows){
    const row=b1WorkspaceRow(value,B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE),id=b1WorkspaceText(row,'capture_operation_id'),operation=operations.get(id);
    if(operation===undefined||operation.kind!=='CAPTURE'||consumed.has(id))b1WorkspaceCorrupt();
    if(operation.scope!==JSON.stringify(b1WorkspaceScope(row))||operation.mutation!==b1WorkspaceText(row,'mutation_id')||operation.generation!==b1WorkspaceInteger(row,'manifest_generation',1n)||operation.baseVersion!==b1WorkspaceInteger(row,'base_workspace_version',0n)||operation.baseManifest!==b1WorkspaceNullableText(row,'base_manifest_id'))b1WorkspaceCorrupt();
    consumed.add(id);
  }
  for(const operation of operations.values())if(operation.kind==='CAPTURE'&&!consumed.has(operation.id))b1WorkspaceCorrupt();
}
function assertCompletedB1WorkspaceFamilyCandidate(allocatorRows:readonly unknown[],candidateRows:readonly unknown[],operationRows:readonly unknown[]):void {
  assertCompletedB1WorkspaceRowsCandidate(allocatorRows,candidateRows);
  assertCompletedB1WorkspaceOperationRowsCandidate(operationRows,candidateRows);
}
