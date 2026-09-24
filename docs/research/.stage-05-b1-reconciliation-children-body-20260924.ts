interface B1ReconciliationSourceForRCandidate {
  readonly orgId:string;readonly agentId:string;readonly sessionId:string;readonly reconciliationId:string;
  readonly workspaceVersion:bigint;readonly workspaceManifestId:string|null;readonly captureOperationId:string|null;
}
interface B1ReconciliationCaptureForRCandidate {
  readonly orgId:string;readonly agentId:string;readonly sessionId:string;readonly operationId:string;readonly mutationId:string;
}
type B1ReconciliationChildRowsCandidate=readonly [readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[]];
type B1ReconciliationChildStatesCandidate=readonly [readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[],readonly unknown[]];
// These return values stay inside the issuing owner until a genuine fixed R reader exists.
// They are not public evidence, a whole-row reader, or a B1-to-B3 permission.
function assertCompletedB1ReconciliationChildrenCandidate(
  aggregateRows:readonly unknown[],refRows:readonly unknown[],currentRows:readonly unknown[],
  childRows:B1ReconciliationChildRowsCandidate,stateRows:B1ReconciliationChildStatesCandidate,
):{readonly sources:readonly B1ReconciliationSourceForRCandidate[];readonly captures:readonly B1ReconciliationCaptureForRCandidate[]} {
  assertCompletedB1ReconciliationDigestRowsCandidate(aggregateRows,refRows,currentRows);
  assertCompletedB1ChildDigestRowsCandidate(...childRows);
  const children=childRows.map((rows,i)=>{const format=B1_RECONCILIATION_CHILD_FORMATS_CANDIDATE[i]!;return decodeB1ChildDigestRowsCandidate(rows,format[0],format[1]);});
  const states=stateRows.map((rows,i)=>{const format=B1_RECONCILIATION_STATE_FORMATS_CANDIDATE[i]!;return decodeB1ChildDigestRowsCandidate(rows,format[0],format[1]);});
  const ids=[['lazy_startup_id'],['recovery_operation_id'],['route_id'],['operation_id'],['recovery_operation_id'],['recovery_operation_id','route_id'],['restore_recovery_operation_id'],['orphan_recovery_operation_id'],['recovery_operation_id']] as const;
  const parentMaps=ids.map((keys,i)=>{
    const key=(row:B1ChildDigestRowCandidate)=>JSON.stringify(keys.map(k=>row[k])),byId=new Map<string,B1ChildDigestRowCandidate>(),stateById=new Map<string,B1ChildDigestRowCandidate>();
    for(const state of states[i]!){const id=key(state);if(stateById.has(id))b1WorkspaceCorrupt();stateById.set(id,state);}
    for(const row of children[i]!){const id=key(row),state=stateById.get(id);if(byId.has(id)||state===undefined)b1WorkspaceCorrupt();byId.set(id,{...row,...state});}
    if(byId.size!==stateById.size)b1WorkspaceCorrupt();return byId;
  });
  const sameScope=(a:B1ChildDigestRowCandidate,b:B1ChildDigestRowCandidate)=>['org_id','agent_id','session_id'].every(k=>a[k]===b[k]);
  const select=(family:number,key:readonly B1ChildDigestScalarCandidate[],scope:B1ChildDigestRowCandidate):B1ChildDigestRowCandidate=>{const row=parentMaps[family]!.get(JSON.stringify(key));if(row===undefined||!sameScope(row,scope))b1WorkspaceCorrupt();return row;};
  const byAdmin=(family:number,id:string,scope:B1ChildDigestRowCandidate):B1ChildDigestRowCandidate=>{const rows=[...parentMaps[family]!.values()].filter(row=>row.admin_operation_id===id&&sameScope(row,scope));if(rows.length!==1)b1WorkspaceCorrupt();return rows[0]!;};
  const refGroups=new Map<string,Record<string,unknown>[]>();
  for(const value of refRows){const row=b1WorkspaceRow(value,B1_RECONCILIATION_REF_KEYS_CANDIDATE),id=b1WorkspaceText(row,'reconciliation_id');const group=refGroups.get(id);if(group===undefined)refGroups.set(id,[row]);else group.push(row);}
  const sources:B1ReconciliationSourceForRCandidate[]=[];
  for(const value of aggregateRows){
    const raw=b1WorkspaceRow(value,B1_RECONCILIATION_AGGREGATE_KEYS_CANDIDATE),id=b1WorkspaceText(raw,'reconciliation_id'),scope:B1ChildDigestRowCandidate={org_id:b1WorkspaceText(raw,'org_id'),agent_id:b1WorkspaceText(raw,'agent_id'),session_id:b1WorkspaceText(raw,'session_id')};
    const entry=b1WorkspaceText(raw,'source_lifecycle_state')==='RESTORING',owner=byAdmin(entry?1:8,id,scope),source=entry?select(0,[owner.lazy_startup_id],scope):owner;
    const routeId=entry?source.route_id:source.prepared_route_id,route=select(2,[routeId],scope),restore=select(3,[source.workspace_restore_operation_id],scope);
    if(owner[entry?'expected_restoring_row_version':'expected_failed_row_version']!==b1WorkspaceInteger(raw,'source_row_version',0n))b1WorkspaceCorrupt();
    if(entry){
      if(owner.source_turn_id!==source.turn_id||owner.expected_prepared_route_id!==routeId||owner.expected_route_generation!==source.generation||owner.expected_batch_id!==source.batch_id||source.current_recovery_operation_id!==owner.recovery_operation_id)b1WorkspaceCorrupt();
    }else if(owner.expected_previous_reconciliation_id!==b1WorkspaceNullableText(raw,'previous_reconciliation_id'))b1WorkspaceCorrupt();
    const generation=source[entry?'generation':'route_generation'],deployment=source[entry?'deployment_epoch':'startup_deployment_epoch'];
    if(source.scope_kind!=='SESSION_LAZY'||source.batch_kind!==(entry?'SESSION_LAZY':'FAILED_RECOVERY')||route.generation!==generation||route.deployment_epoch!==deployment||restore.route_generation!==generation||restore.startup_deployment_epoch!==deployment)b1WorkspaceCorrupt();
    for(const field of ['scope_kind','batch_kind','scope_id','scope_epoch','batch_id','batch_member_ordinal','sandbox_instance_id','config_version','configuration_digest','resolved_bundle_digest'])if(route[field]!==source[field]||restore[field]!==source[field])b1WorkspaceCorrupt();
    for(const field of ['sandbox_profile_id','sandbox_profile_digest'])if(route[field]!==source[field])b1WorkspaceCorrupt();
    if(route.image_digest!==source.base_image_digest||route.workspace_manifest_id!==source.source_workspace_manifest_id||route.workspace_revision!==source.source_workspace_version||restore.expected_manifest_id!==source.source_workspace_manifest_id||restore.expected_workspace_revision!==source.source_workspace_version||restore.target_route_id!==routeId||restore.kind!=='RESTORE'||restore.mutation_id!==(entry?source.turn_id:id))b1WorkspaceCorrupt();
    for(const row of [route,restore])if(row.session_lazy_startup_id!==(entry?source.lazy_startup_id:null)||row.failed_recovery_operation_id!==(entry?null:source.recovery_operation_id))b1WorkspaceCorrupt();
    const expected=new Map<string,{digest:B1ChildDigestScalarCandidate;state:B1ChildDigestScalarCandidate}>();
    const add=(kind:string,keys:readonly B1ChildDigestScalarCandidate[],row:B1ChildDigestRowCandidate,state:B1ChildDigestScalarCandidate)=>{const key=JSON.stringify([kind,...keys]);if(expected.has(key))b1WorkspaceCorrupt();expected.set(key,{digest:row.immutable_input_digest,state});};
    if(entry){add('LAZY_STARTUP',[source.lazy_startup_id],source,source.state);add('LAZY_RECOVERY',[owner.recovery_operation_id],owner,owner.state+':'+owner.outcome);}
    else add('FAILED_RECOVERY',[owner.recovery_operation_id],owner,'RUNNING');
    add('ROUTE_STARTUP',[routeId],route,entry?route.phase:'INTENDED');
    add('WORKSPACE_RESTORE',[restore.operation_id],restore,entry?restore.state:'RUNNING');
    if(entry){
      for(const child of parentMaps[5]!.values())if(sameScope(child,scope)&&child.route_id===routeId){const parent=parentMaps[4]!.get(JSON.stringify([child.recovery_operation_id]));if(parent===undefined||parent.state!=='COMPLETED')b1WorkspaceCorrupt();add('PREPARED_CLEANUP_ROUTE',[child.recovery_operation_id,routeId],parent,child.state);}
      for(const family of [6,7])for(const child of parentMaps[family]!.values())if(sameScope(child,scope)&&child.route_id===routeId){
        for(const field of ['scope_id','scope_epoch','batch_id','generation','sandbox_instance_id'])if(child[field]!==route[field])b1WorkspaceCorrupt();
        if(family===6){
          for(const field of ['config_version','configuration_digest','resolved_bundle_digest','deployment_epoch','workspace_manifest_id','workspace_revision'])if(child[field]!==route[field])b1WorkspaceCorrupt();
          if(child.restore_operation_id!==restore.operation_id)b1WorkspaceCorrupt();
          add('RESTORE_CRASH_RECOVERY',[child.restore_recovery_operation_id],child,child.state+':'+child.terminal_restore_result);
        }else add('STARTUP_ORPHAN_TOMBSTONE',[child.orphan_recovery_operation_id],child,child.state);
      }
    }
    let captureId:string|null=null;
    const actual=new Set<string>();
    for(const ref of refGroups.get(id)!){
      const kind=b1WorkspaceText(ref,'evidence_kind'),keys=B1_RECONCILIATION_REF_ARMS_CANDIDATE.flatMap(arm=>b1WorkspaceNull(ref,arm)?[]:[b1WorkspaceText(ref,arm)]);
      if(kind==='WORKSPACE_CAPTURE'){
        const capture=select(3,keys,scope);if(capture.kind!=='CAPTURE'||capture.state!=='SUCCEEDED')b1WorkspaceCorrupt();
        add(kind,keys,capture,'SUCCEEDED');captureId=capture.operation_id as string;
      }
      const key=JSON.stringify([kind,...keys]),target=expected.get(key);if(target===undefined||actual.has(key)||target.digest!==b1WorkspaceDigest(ref,'child_evidence_digest')||target.state!==b1WorkspaceText(ref,'observed_state'))b1WorkspaceCorrupt();actual.add(key);
    }
    if(actual.size!==expected.size)b1WorkspaceCorrupt();
    sources.push({orgId:scope.org_id as string,agentId:scope.agent_id as string,sessionId:scope.session_id as string,reconciliationId:id,workspaceVersion:source.source_workspace_version as bigint,workspaceManifestId:source.source_workspace_manifest_id as string|null,captureOperationId:captureId});
  }
  const captures=[...parentMaps[3]!.values()].filter(row=>row.kind==='CAPTURE').map(row=>({orgId:row.org_id as string,agentId:row.agent_id as string,sessionId:row.session_id as string,operationId:row.operation_id as string,mutationId:row.mutation_id as string}));
  return {sources,captures};
}
