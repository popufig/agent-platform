// Private retained aggregate/ref/selector consistency. Child digest derivation
// and exact expected child membership remain separate owner-local obligations.
const B1_RECONCILIATION_REF_ARMS_CANDIDATE=Object.freeze(['lazy_startup_id','lazy_recovery_operation_id','route_startup_route_id','workspace_operation_id','prepared_cleanup_operation_id','prepared_cleanup_route_id','restore_crash_recovery_operation_id','startup_orphan_recovery_operation_id','failed_recovery_operation_id'] as const);
const B1_RECONCILIATION_REF_KINDS_CANDIDATE=Object.freeze(['LAZY_STARTUP','LAZY_RECOVERY','ROUTE_STARTUP','WORKSPACE_RESTORE','WORKSPACE_CAPTURE','PREPARED_CLEANUP_ROUTE','RESTORE_CRASH_RECOVERY','STARTUP_ORPHAN_TOMBSTONE','FAILED_RECOVERY'] as const);
interface B1ReconciliationAggregateCandidate {
  readonly relation:ReconciliationLocalV12;
  readonly scope:string;
  readonly count:bigint;
  readonly ordinals:Map<bigint,{rank:number;key1:string;key2:string}>;
  readonly kinds:Map<number,number>;
}
function assertCompletedB1ReconciliationAggregateRowsCandidate(aggregateRows:readonly unknown[],refRows:readonly unknown[],currentRows:readonly unknown[]):void {
  const aggregates=new Map<string,B1ReconciliationAggregateCandidate>(),relations:ReconciliationLocalV12[]=[],rowids=new Set<bigint>();
  for(const value of aggregateRows){
    const row=b1WorkspaceRow(value,B1_RECONCILIATION_AGGREGATE_KEYS_CANDIDATE),identity=b1RecoveryScopeCandidate(row),scope=JSON.stringify([identity.orgId,identity.agentId,identity.sessionId]);
    const rowid=b1WorkspaceInteger(row,'storage_rowid',1n);if(rowids.has(rowid))b1WorkspaceCorrupt();rowids.add(rowid);
    const reconciliationId=b1WorkspaceText(row,'reconciliation_id',1024),previousReconciliationId=b1WorkspaceNull(row,'previous_reconciliation_id')?null:b1WorkspaceText(row,'previous_reconciliation_id',1024);
    const sourceLifecycleState=b1RecoveryEnumCandidate(row,'source_lifecycle_state',['RESTORING','FAILED'] as const),targetLifecycleState=b1RecoveryEnumCandidate(row,'target_lifecycle_state',['FAILED','RESTORING'] as const);
    const sourceRowVersion=b1WorkspaceInteger(row,'source_row_version',0n,B1_WORKSPACE_MAX_I64-1n),targetRowVersion=b1WorkspaceInteger(row,'target_row_version',1n);
    const reason=b1WorkspaceText(row,'reason_code',64);if(reason!==(sourceLifecycleState==='RESTORING'?'SESSION_LAZY_NO_HONEST_SOURCE':'TRUSTED_RECOVERY_SOURCE_ACCEPTED'))b1WorkspaceCorrupt();
    const count=b1WorkspaceInteger(row,'declared_ref_count',1n);b1WorkspaceDigest(row,'evidence_digest');b1WorkspaceInteger(row,'created_at_ms',0n);
    const relation={...identity,reconciliationId,previousReconciliationId,sourceRowVersion,targetRowVersion,sourceLifecycleState,targetLifecycleState};
    if(aggregates.has(reconciliationId))b1WorkspaceCorrupt();aggregates.set(reconciliationId,{relation,scope,count,ordinals:new Map(),kinds:new Map()});relations.push(relation);
  }
  if(!reconciliationPredecessorsMatchV12(relations))b1WorkspaceCorrupt();
  for(const value of refRows){
    const row=b1WorkspaceRow(value,B1_RECONCILIATION_REF_KEYS_CANDIDATE),scope=JSON.stringify(b1WorkspaceScope(row)),id=b1WorkspaceText(row,'reconciliation_id',1024),aggregate=aggregates.get(id);
    if(aggregate===undefined||aggregate.scope!==scope)b1WorkspaceCorrupt();
    const ordinal=b1WorkspaceInteger(row,'ordinal',0n);if(ordinal>=aggregate.count||aggregate.ordinals.has(ordinal))b1WorkspaceCorrupt();
    const kind=b1RecoveryEnumCandidate(row,'evidence_kind',B1_RECONCILIATION_REF_KINDS_CANDIDATE),rank=B1_RECONCILIATION_REF_KINDS_CANDIDATE.indexOf(kind),entry=aggregate.relation.sourceLifecycleState==='RESTORING';
    const role=b1WorkspaceText(row,'observed_role',32),state=b1WorkspaceText(row,'observed_state',64);b1WorkspaceDigest(row,'child_evidence_digest');
    let expectedRole:string,states:readonly string[],activeArms:readonly typeof B1_RECONCILIATION_REF_ARMS_CANDIDATE[number][];
    switch(kind){
      case 'LAZY_STARTUP':expectedRole='ATTEMPT';states=entry?['RECONCILED_FAILED']:[];activeArms=['lazy_startup_id'];break;
      case 'LAZY_RECOVERY':expectedRole='RECOVERY';states=entry?['COMPLETED:RECONCILED_FAILED']:[];activeArms=['lazy_recovery_operation_id'];break;
      case 'ROUTE_STARTUP':expectedRole='ATTEMPT';states=entry?['FAILED']:['INTENDED'];activeArms=['route_startup_route_id'];break;
      case 'WORKSPACE_RESTORE':expectedRole='RESTORE';states=entry?['SUCCEEDED','FAILED','EXPIRED','ABORTED']:['RUNNING'];activeArms=['workspace_operation_id'];break;
      case 'WORKSPACE_CAPTURE':expectedRole='CAPTURE';states=['SUCCEEDED'];activeArms=['workspace_operation_id'];break;
      case 'PREPARED_CLEANUP_ROUTE':expectedRole='CLEANUP';states=entry?['COMPLETED']:[];activeArms=['prepared_cleanup_operation_id','prepared_cleanup_route_id'];break;
      case 'RESTORE_CRASH_RECOVERY':expectedRole='RECOVERY';states=entry?['COMPLETED:FINISHED','COMPLETED:TRUSTED_ABORTED']:[];activeArms=['restore_crash_recovery_operation_id'];break;
      case 'STARTUP_ORPHAN_TOMBSTONE':expectedRole='ORPHAN';states=entry?['REMOVED','ABSENT']:[];activeArms=['startup_orphan_recovery_operation_id'];break;
      case 'FAILED_RECOVERY':expectedRole='RECOVERY';states=entry?[]:['RUNNING'];activeArms=['failed_recovery_operation_id'];break;
    }
    if(role!==expectedRole||!states.includes(state))b1WorkspaceCorrupt();
    const keys:string[]=[];for(const arm of B1_RECONCILIATION_REF_ARMS_CANDIDATE){if(activeArms.includes(arm))keys.push(b1WorkspaceText(row,arm));else if(!b1WorkspaceNull(row,arm))b1WorkspaceCorrupt();}
    aggregate.ordinals.set(ordinal,{rank,key1:keys[0]!,key2:keys[1]??''});aggregate.kinds.set(rank,(aggregate.kinds.get(rank)??0)+1);
  }
  for(const aggregate of aggregates.values()){
    if(BigInt(aggregate.ordinals.size)!==aggregate.count)b1WorkspaceCorrupt();
    const ordered=[...aggregate.ordinals].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
    for(let i=1;i<ordered.length;i++){
      const previous=ordered[i-1]![1],next=ordered[i]![1];
      const order=previous.rank-next.rank||Buffer.compare(Buffer.from(previous.key1,'utf8'),Buffer.from(next.key1,'utf8'))||Buffer.compare(Buffer.from(previous.key2,'utf8'),Buffer.from(next.key2,'utf8'));
      if(order>=0)b1WorkspaceCorrupt();
    }
    const mandatory=aggregate.relation.sourceLifecycleState==='RESTORING'?[0,1,2,3]:[2,3,8];
    for(const rank of mandatory)if(aggregate.kinds.get(rank)!==1)b1WorkspaceCorrupt();
    if((aggregate.kinds.get(4)??0)>1)b1WorkspaceCorrupt();
  }
  const predecessors=new Set(relations.flatMap(r=>r.previousReconciliationId===null?[]:[r.previousReconciliationId])),tails=new Map<string,B1ReconciliationAggregateCandidate>();
  for(const aggregate of aggregates.values())if(!predecessors.has(aggregate.relation.reconciliationId)){if(tails.has(aggregate.scope))b1WorkspaceCorrupt();tails.set(aggregate.scope,aggregate);}
  const sessions=new Set<string>();
  for(const value of currentRows){
    const row=b1WorkspaceRow(value,B1_RECONCILIATION_CURRENT_KEYS_CANDIDATE),scope=JSON.stringify(b1WorkspaceScope(row));if(sessions.has(scope))b1WorkspaceCorrupt();sessions.add(scope);
    const selector=b1WorkspaceNull(row,'last_lifecycle_reconciliation_id')?null:b1WorkspaceText(row,'last_lifecycle_reconciliation_id',1024),version=b1WorkspaceInteger(row,'row_version',0n);
    const state=b1RecoveryEnumCandidate(row,'lifecycle_state',['NEW','RESTORING','HOT','CAPTURING','WARM','COLD','EXPIRED','FAILED'] as const),tail=tails.get(scope);
    if(tail===undefined){if(selector!==null||state==='FAILED')b1WorkspaceCorrupt();}
    else {
      if(selector!==tail.relation.reconciliationId||version<tail.relation.targetRowVersion||(state==='FAILED')!==(tail.relation.targetLifecycleState==='FAILED')||(version===tail.relation.targetRowVersion&&state!==tail.relation.targetLifecycleState))b1WorkspaceCorrupt();
    }
  }
  for(const scope of tails.keys())if(!sessions.has(scope))b1WorkspaceCorrupt();
}
