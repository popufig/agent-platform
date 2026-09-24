import {parseCanonicalSessionContextV1,SessionContextV1ValidationError} from '../../skeleton/runtime/src/platform/session-context-v1.ts';
function assertB1CanonicalContextCandidate(row:Record<string,unknown>,cwdColumn:string,envColumn:string,digestColumn:string|null):void {
  const cwdBytes=b1WorkspaceBytes(b1WorkspaceStorage(row,cwdColumn,'text'),4096),agentEnvJsonBytes=b1WorkspaceBytes(b1WorkspaceStorage(row,envColumn,'text'),65536);
  const expected=digestColumn===null?null:b1WorkspaceDigest(row,digestColumn);
  try {
    const context=parseCanonicalSessionContextV1({cwdBytes,agentEnvJsonBytes});
    if(expected!==null&&context.contextDigest!==expected)b1WorkspaceCorrupt();
  }catch(error){if(error instanceof SessionContextV1ValidationError)b1WorkspaceCorrupt();throw error;}
}
function assertCompletedB1RetainedContextsCandidate(startupRows:readonly unknown[],retirementRows:readonly unknown[],fleetRetirementRows:readonly unknown[],lazyRows:readonly unknown[],failedRows:readonly unknown[],routeRows:readonly unknown[],captureRecoveryRows:readonly unknown[]):void {
  for(const [values,keys,idColumn,digestColumn]of [
    [startupRows,B1_CONTEXT_STARTUP_KEYS_CANDIDATE,'startup_id','source_context_digest'],
    [retirementRows,B1_CONTEXT_RETIREMENT_KEYS_CANDIDATE,'retirement_id','source_context_digest'],
    [fleetRetirementRows,B1_CONTEXT_FLEET_RETIREMENT_KEYS_CANDIDATE,'retirement_id',null],
    [lazyRows,B1_CONTEXT_LAZY_KEYS_CANDIDATE,'lazy_startup_id','source_context_digest'],
    [failedRows,B1_CONTEXT_FAILED_KEYS_CANDIDATE,'recovery_operation_id','source_context_digest'],
    [captureRecoveryRows,B1_CAPTURE_RECOVERY_KEYS_CANDIDATE,'recovery_operation_id','source_context_digest'],
  ] as const){
    const seen=new Set<string>();
    for(const value of values){const row=b1WorkspaceRow(value,keys),identity=JSON.stringify([...b1WorkspaceScope(row),b1WorkspaceText(row,idColumn)]);if(seen.has(identity))b1WorkspaceCorrupt();seen.add(identity);assertB1CanonicalContextCandidate(row,'source_cwd','source_agent_env_json',digestColumn);}
  }
  const routes=new Set<string>();
  for(const value of routeRows){
    const row=b1WorkspaceRow(value,B1_CONTEXT_ROUTE_KEYS_CANDIDATE),identity=JSON.stringify([...b1WorkspaceScope(row),b1WorkspaceText(row,'route_id')]);if(routes.has(identity))b1WorkspaceCorrupt();routes.add(identity);
    const kind=b1WorkspaceText(row,'scope_kind'),lifecycle=b1WorkspaceNullableText(row,'fleet_source_lifecycle_state');
    if(kind==='FLEET'){
      if(lifecycle===null||!['NEW','WARM','COLD','EXPIRED'].includes(lifecycle))b1WorkspaceCorrupt();
      assertB1CanonicalContextCandidate(row,'fleet_source_cwd','fleet_source_agent_env_json',null);
    }else if(kind!=='SESSION_LAZY'||lifecycle!==null||!b1WorkspaceNull(row,'fleet_source_cwd')||!b1WorkspaceNull(row,'fleet_source_agent_env_json'))b1WorkspaceCorrupt();
  }
}
