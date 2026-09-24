function b1CaptureRecoveryEnvironmentShapeCandidate(raw:string):void {
  let offset=0;
  const token=/"(?:[^"\\\u0000-\u001f]|\\["\\/bfnrt]|\\u[0-9a-fA-F]{4})*"/y;
  const space=():void=>{while(/[ \t\r\n]/.test(raw.charAt(offset)))offset++;};
  const string=():void=>{space();token.lastIndex=offset;const match=token.exec(raw);if(match===null)b1WorkspaceCorrupt();offset=token.lastIndex;const value:unknown=JSON.parse(match[0]);if(typeof value!=='string'||value.includes('\0'))b1WorkspaceCorrupt();};
  space();if(raw.charAt(offset++)!=='{')b1WorkspaceCorrupt();space();
  if(raw.charAt(offset)!=='}')for(;;){string();space();if(raw.charAt(offset++)!==':')b1WorkspaceCorrupt();string();space();if(raw.charAt(offset)!==',')break;offset++;}
  if(raw.charAt(offset++)!=='}')b1WorkspaceCorrupt();space();if(offset!==raw.length)b1WorkspaceCorrupt();
}
function assertCompletedB1CaptureRecoveryRowsCandidate(recoveryRows:readonly unknown[],operationRows:readonly unknown[],candidateRows:readonly unknown[],capturePurposeRows:readonly unknown[]):void {
  const operations=new Map<string,Record<string,unknown>>(),candidates=new Map<string,Record<string,unknown>>(),purposes=new Map<string,Record<string,unknown>>();
  for(const [values,keys,column,map]of [[operationRows,B1_WORKSPACE_OPERATION_KEYS_CANDIDATE,'operation_id',operations],[candidateRows,B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE,'capture_operation_id',candidates],[capturePurposeRows,B1_WORKSPACE_CAPTURE_PURPOSE_KEYS_CANDIDATE,'workspace_operation_id',purposes]] as const){for(const value of values){const row=b1WorkspaceRow(value,keys),id=b1WorkspaceText(row,column);if(map.has(id))b1WorkspaceCorrupt();map.set(id,row);}}
  const ids=new Set<string>(),captures=new Set<string>();
  for(const value of recoveryRows){
    const row=b1WorkspaceRow(value,B1_CAPTURE_RECOVERY_KEYS_CANDIDATE),id=b1WorkspaceText(row,'recovery_operation_id',36),scope=JSON.stringify(b1WorkspaceScope(row)),capture=b1WorkspaceText(row,'capture_operation_id'),admin=b1WorkspaceText(row,'capture_admin_operation_id'),retirement=b1WorkspaceText(row,'retirement_id');
    if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id)||ids.has(id)||captures.has(capture))b1WorkspaceCorrupt();ids.add(id);captures.add(capture);
    const generation=b1WorkspaceInteger(row,'candidate_generation',1n),baseVersion=b1WorkspaceInteger(row,'base_workspace_version',0n),baseManifest=b1WorkspaceNullableText(row,'base_workspace_manifest_id');
    b1WorkspaceText(row,'source_cwd',4096);b1CaptureRecoveryEnvironmentShapeCandidate(b1WorkspaceText(row,'source_agent_env_json',65536));b1WorkspaceDigest(row,'source_context_digest');b1WorkspaceText(row,'service_principal_id');b1WorkspaceText(row,'trace_id',1024);
    const reason=b1WorkspaceText(row,'reason'),epoch=b1WorkspaceInteger(row,'creator_deployment_epoch',1n),state=b1WorkspaceText(row,'state'),result=b1WorkspaceNullableText(row,'terminal_capture_result'),lifecycle=b1WorkspaceNullableText(row,'terminal_lifecycle_state'),source=b1WorkspaceText(row,'source_mutation_status');
    const created=b1WorkspaceInteger(row,'created_at_ms',0n),completed=b1WorkspaceNullableInteger(row,'completed_at_ms',0n);
    if(!['CAPTURE_OWNER_FAILURE','CAPTURE_DB_EXPIRY','DEPLOYMENT_RESTORED'].includes(reason)||!['CLAIMED','COMPLETED'].includes(state)||!['RUNNING','ABORTED','EXPIRED'].includes(source))b1WorkspaceCorrupt();
    if(state==='CLAIMED'?(result!==null||lifecycle!==null||completed!==null):(result===null||!['ABORTED','EXPIRED'].includes(result)||lifecycle===null||!['HOT','COLD'].includes(lifecycle)||completed===null||completed<created))b1WorkspaceCorrupt();
    const claimed=state==='CLAIMED';
    if(b1WorkspaceNullableText(row,'required_running_workspace_state')!==(claimed?'RUNNING':null)||b1WorkspaceNullableInteger(row,'required_unsettled_candidate_generation',1n)!==(claimed?generation:null)||b1WorkspaceNullableText(row,'required_capturing_lifecycle_state')!==(claimed?'CAPTURING':null)||b1WorkspaceNullableText(row,'required_unsettled_mutation_status')!==(claimed?source:null))b1WorkspaceCorrupt();
    const operation=operations.get(capture),candidate=candidates.get(capture),purpose=purposes.get(capture);
    if(operation===undefined||candidate===undefined||purpose===undefined)b1WorkspaceCorrupt();
    if(b1WorkspaceText(operation,'kind')!=='CAPTURE'||JSON.stringify(b1WorkspaceScope(operation))!==scope||b1WorkspaceText(operation,'mutation_id')!==admin||b1WorkspaceNullableText(operation,'retirement_id')!==retirement||b1WorkspaceInteger(operation,'candidate_generation',1n)!==generation)b1WorkspaceCorrupt();
    if(b1WorkspaceInteger(operation,'expected_workspace_revision',0n)!==baseVersion||b1WorkspaceNullableText(operation,'expected_manifest_id')!==baseManifest)b1WorkspaceCorrupt();
    if(JSON.stringify(b1WorkspaceScope(candidate))!==scope||b1WorkspaceText(candidate,'mutation_id')!==admin||b1WorkspaceInteger(candidate,'manifest_generation',1n)!==generation||b1WorkspaceInteger(candidate,'base_workspace_version',0n)!==baseVersion||b1WorkspaceNullableText(candidate,'base_manifest_id')!==baseManifest)b1WorkspaceCorrupt();
    if(JSON.stringify(b1WorkspaceScope(purpose))!==scope||b1WorkspaceText(purpose,'admin_operation_id')!==admin||b1WorkspaceText(purpose,'retirement_id')!==retirement)b1WorkspaceCorrupt();
    const admission=b1WorkspaceInteger(purpose,'admission_deployment_epoch',1n);
    if(reason==='DEPLOYMENT_RESTORED'?epoch<=admission:epoch!==admission)b1WorkspaceCorrupt();
    if(reason==='CAPTURE_OWNER_FAILURE'&&source!=='ABORTED')b1WorkspaceCorrupt();
    const operationState=b1WorkspaceText(operation,'state'),candidateState=b1WorkspaceText(candidate,'state');
    if(claimed?(operationState!=='RUNNING'||!['BUILDING','READY'].includes(candidateState)):(operationState!==result||!['ORPHANED','DELETING','DELETED'].includes(candidateState)))b1WorkspaceCorrupt();
  }
}
function assertCompletedB1WorkspaceWithRecoveryCandidate(allocatorRows:readonly unknown[],candidateRows:readonly unknown[],operationRows:readonly unknown[],capturePurposeRows:readonly unknown[],restorePurposeRows:readonly unknown[],recoveryRows:readonly unknown[]):void {
  assertCompletedB1WorkspaceWithPurposesCandidate(allocatorRows,candidateRows,operationRows,capturePurposeRows,restorePurposeRows);
  const selected=new Set([...capturePurposeRows,...restorePurposeRows].map(value=>b1WorkspaceText(value as Record<string,unknown>,'workspace_operation_id')));
  for(const value of operationRows){const row=value as Record<string,unknown>;if(selected.has(b1WorkspaceText(row,'operation_id'))&&b1WorkspaceText(row,'principal_kind')!=='SERVICE')b1WorkspaceCorrupt();}
  assertCompletedB1CaptureRecoveryRowsCandidate(recoveryRows,operationRows,candidateRows,capturePurposeRows);
}
