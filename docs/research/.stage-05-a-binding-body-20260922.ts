// Private completed A binding/history predicate. No role, reader or DB handle.
// The exact STRUCT/FK/PS gate and separately decoded singleton precede this unit.
import { parseCanonicalBindingV4Envelope, fullToBareSha256V4, DeploymentBindingV4Error, type CanonicalBindingV4 } from '../../skeleton/runtime/src/deployment-binding-v4.ts';

interface ABindingRecordCandidate {
  readonly canonical:CanonicalBindingV4;
  readonly epoch:bigint;
  readonly seen:Set<number>;
}
function aEqualTextCandidate(row:Record<string,unknown>,column:string,wanted:string):void {
  if(aTextCandidate(row,column,Buffer.byteLength(wanted,'utf8'))!==wanted)aCorruptCandidate();
}
function aEqualBytesCandidate(row:Record<string,unknown>,column:string,wanted:Uint8Array,maximum:number):void {
  const value=aBytesCandidate(aStorageCandidate(row,column,'blob'),maximum);
  if(!Buffer.from(value).equals(wanted))aCorruptCandidate();
}
function aEqualIntegerCandidate(row:Record<string,unknown>,column:string,wanted:bigint):void {
  if(aIntegerCandidate(row,column,0n)!==wanted)aCorruptCandidate();
}
function aBindingNamesCandidate(canonical:CanonicalBindingV4):void {
  const keyToAgent=new Map<string,string>(),agentToKey=new Map<string,string>(),sessions=new Set<string>();
  for(const member of canonical.payload.product_members){
    const agent=JSON.stringify([member.org_id,member.agent_id]);
    const priorAgent=keyToAgent.get(member.agent_key),priorKey=agentToKey.get(agent);
    if((priorAgent!==undefined&&priorAgent!==agent)||(priorKey!==undefined&&priorKey!==member.agent_key))aCorruptCandidate();
    keyToAgent.set(member.agent_key,agent);agentToKey.set(agent,member.agent_key);
    const session=JSON.stringify([member.org_id,member.agent_id,member.session_key]);
    if(sessions.has(session))aCorruptCandidate();sessions.add(session);
  }
}
function assertCompletedABindingRowsCandidate(stateRows:readonly unknown[],bindingRows:readonly unknown[],memberRows:readonly unknown[]):void {
  if(stateRows.length!==1)aCorruptCandidate();
  const state=aRowCandidate(stateRows[0],A_STATE_KEYS_CANDIDATE);
  const deploymentEpoch=aIntegerCandidate(state,'deployment_epoch',1n);
  const bindings=new Map<string,ABindingRecordCandidate>(),storageIds=new Set<bigint>();
  let nextEpoch=1n,last:ABindingRecordCandidate|undefined;
  for(const input of bindingRows){
    const row=aRowCandidate(input,A_BINDING_KEYS_CANDIDATE);
    const rowid=aIntegerCandidate(row,'rowid',1n);
    if(storageIds.has(rowid))aCorruptCandidate();storageIds.add(rowid);
    const epoch=aIntegerCandidate(row,'publication_epoch',1n);
    if(epoch!==nextEpoch||epoch===(1n<<63n)-1n)aCorruptCandidate();
    nextEpoch+=1n;
    const retained=aBytesCandidate(aStorageCandidate(row,'canonical_envelope_bytes','blob'),12*1024*1024);
    let canonical:CanonicalBindingV4;
    try{canonical=parseCanonicalBindingV4Envelope(retained);}
    catch(error){
      if(error instanceof DeploymentBindingV4Error&&(error.code==='INVALID_DEPLOYMENT_BINDING_V4'||error.code==='DEPLOYMENT_BINDING_V4_TOO_LARGE'))aCorruptCandidate();
      throw error;
    }
    const payload=canonical.payload;
    aEqualTextCandidate(row,'binding_id',canonical.bindingId);
    aEqualTextCandidate(row,'binding_digest',canonical.bindingDigest);
    aEqualTextCandidate(row,'scope_id',payload.scope_id);
    aEqualTextCandidate(row,'fleet_owner',payload.fleet_owner);
    aEqualIntegerCandidate(row,'document_version',4n);
    aEqualBytesCandidate(row,'canonical_payload_bytes',canonical.payloadBytes,8*1024*1024);
    aEqualTextCandidate(row,'configured_image_reference',payload.configured_image_reference);
    aEqualTextCandidate(row,'full_image_identity',payload.full_image_identity);
    aEqualTextCandidate(row,'immutable_product_set_digest',payload.immutable_product_set_digest);
    aEqualIntegerCandidate(row,'declared_member_count',BigInt(payload.product_members.length));
    aTextCandidate(row,'created_by_service_principal_id',1024);
    aTextCandidate(row,'created_trace_id',1024);aTextCandidate(row,'created_reason',1024);
    if(aIntegerCandidate(row,'created_deployment_epoch',1n)>deploymentEpoch)aCorruptCandidate();
    aIntegerCandidate(row,'created_at_ms',0n);
    aBindingNamesCandidate(canonical);
    if(bindings.has(canonical.bindingId))aCorruptCandidate();
    last={canonical,epoch,seen:new Set<number>()};bindings.set(canonical.bindingId,last);
  }
  for(const input of memberRows){
    const row=aRowCandidate(input,A_MEMBER_KEYS_CANDIDATE);
    const bindingId=aTextCandidate(row,'binding_id',68),record=bindings.get(bindingId);
    if(record===undefined)aCorruptCandidate();
    aEqualTextCandidate(row,'binding_digest',record.canonical.bindingDigest);
    aEqualIntegerCandidate(row,'publication_epoch',record.epoch);
    const ordinal=aIntegerCandidate(row,'member_ordinal',0n);
    if(ordinal>=BigInt(record.canonical.payload.product_members.length))aCorruptCandidate();
    const index=Number(ordinal);
    if(record.seen.has(index))aCorruptCandidate();record.seen.add(index);
    const member=record.canonical.payload.product_members[index]!;
    aEqualTextCandidate(row,'org_id',member.org_id);
    aEqualTextCandidate(row,'agent_id',member.agent_id);
    aEqualTextCandidate(row,'agent_key',member.agent_key);
    aEqualTextCandidate(row,'session_id',member.session_id);
    aEqualTextCandidate(row,'session_key',member.session_key);
    aEqualTextCandidate(row,'slot_id',member.slot_id);
    aEqualIntegerCandidate(row,'slot_ordinal',BigInt(member.slot_ordinal));
    aEqualIntegerCandidate(row,'config_version',BigInt(member.config_version));
    aEqualTextCandidate(row,'configuration_digest',fullToBareSha256V4(member.configuration_digest));
    aEqualTextCandidate(row,'resolved_bundle_digest',fullToBareSha256V4(member.resolved_bundle_digest));
    aEqualIntegerCandidate(row,'daemon_port',BigInt(member.daemon_port));
    aEqualIntegerCandidate(row,'web_port',BigInt(member.web_port));
    aEqualIntegerCandidate(row,'asset_count',BigInt(member.assets.length));
    aEqualBytesCandidate(row,'assets_canonical_bytes',Buffer.from(JSON.stringify(member.assets),'utf8'),8*1024*1024);
  }
  for(const record of bindings.values())if(record.seen.size!==record.canonical.payload.product_members.length)aCorruptCandidate();
  if(aIntegerCandidate(state,'next_binding_publication_epoch',1n)!==nextEpoch)aCorruptCandidate();
  if(last===undefined){
    for(const column of ['active_binding_id','active_binding_digest','active_binding_publication_epoch']){
      if(aStorageCandidate(state,column,'null')!==null)throw new TypeError('A native null contract');
    }
  }else{
    aEqualTextCandidate(state,'active_binding_id',last.canonical.bindingId);
    aEqualTextCandidate(state,'active_binding_digest',last.canonical.bindingDigest);
    aEqualIntegerCandidate(state,'active_binding_publication_epoch',last.epoch);
  }
}
