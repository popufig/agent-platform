// Private C04 row-predicate generation; no authority exported.
const A_STATE_SQL_CANDIDATE="SELECT\n  typeof(singleton) AS singleton_storage,\n  singleton AS singleton_value,\n  typeof(deployment_epoch) AS deployment_epoch_storage,\n  deployment_epoch AS deployment_epoch_value,\n  typeof(model_profile_digest) AS model_profile_digest_storage,\n  CAST(model_profile_digest AS BLOB) AS model_profile_digest_value,\n  typeof(active_sandbox_profile_id) AS active_sandbox_profile_id_storage,\n  CAST(active_sandbox_profile_id AS BLOB) AS active_sandbox_profile_id_value,\n  typeof(active_sandbox_profile_digest) AS active_sandbox_profile_digest_storage,\n  CAST(active_sandbox_profile_digest AS BLOB) AS active_sandbox_profile_digest_value,\n  typeof(active_binding_id) AS active_binding_id_storage,\n  CAST(active_binding_id AS BLOB) AS active_binding_id_value,\n  typeof(active_binding_digest) AS active_binding_digest_storage,\n  CAST(active_binding_digest AS BLOB) AS active_binding_digest_value,\n  typeof(active_binding_publication_epoch) AS active_binding_publication_epoch_storage,\n  active_binding_publication_epoch AS active_binding_publication_epoch_value,\n  typeof(next_binding_publication_epoch) AS next_binding_publication_epoch_storage,\n  next_binding_publication_epoch AS next_binding_publication_epoch_value,\n  typeof(updated_at_ms) AS updated_at_ms_storage,\n  updated_at_ms AS updated_at_ms_value\nFROM main.platform_authority_state";
const A_STATE_KEYS_CANDIDATE=Object.freeze([
  "singleton_storage",
  "singleton_value",
  "deployment_epoch_storage",
  "deployment_epoch_value",
  "model_profile_digest_storage",
  "model_profile_digest_value",
  "active_sandbox_profile_id_storage",
  "active_sandbox_profile_id_value",
  "active_sandbox_profile_digest_storage",
  "active_sandbox_profile_digest_value",
  "active_binding_id_storage",
  "active_binding_id_value",
  "active_binding_digest_storage",
  "active_binding_digest_value",
  "active_binding_publication_epoch_storage",
  "active_binding_publication_epoch_value",
  "next_binding_publication_epoch_storage",
  "next_binding_publication_epoch_value",
  "updated_at_ms_storage",
  "updated_at_ms_value"
]);
const A_MODEL_SQL_CANDIDATE="SELECT\n  typeof(model_profile_digest) AS model_profile_digest_storage,\n  CAST(model_profile_digest AS BLOB) AS model_profile_digest_value,\n  typeof(canonical_model_profile_bytes) AS canonical_model_profile_bytes_storage,\n  CAST(canonical_model_profile_bytes AS BLOB) AS canonical_model_profile_bytes_value,\n  typeof(provider) AS provider_storage,\n  CAST(provider AS BLOB) AS provider_value,\n  typeof(api) AS api_storage,\n  CAST(api AS BLOB) AS api_value,\n  typeof(base_url) AS base_url_storage,\n  CAST(base_url AS BLOB) AS base_url_value,\n  typeof(model_id) AS model_id_storage,\n  CAST(model_id AS BLOB) AS model_id_value,\n  typeof(effort) AS effort_storage,\n  CAST(effort AS BLOB) AS effort_value,\n  typeof(reasoning) AS reasoning_storage,\n  reasoning AS reasoning_value,\n  typeof(input_kind) AS input_kind_storage,\n  CAST(input_kind AS BLOB) AS input_kind_value,\n  typeof(context_window) AS context_window_storage,\n  context_window AS context_window_value,\n  typeof(max_tokens) AS max_tokens_storage,\n  max_tokens AS max_tokens_value,\n  typeof(created_by_service_principal_id) AS created_by_service_principal_id_storage,\n  CAST(created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value,\n  typeof(created_trace_id) AS created_trace_id_storage,\n  CAST(created_trace_id AS BLOB) AS created_trace_id_value,\n  typeof(created_reason) AS created_reason_storage,\n  CAST(created_reason AS BLOB) AS created_reason_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value\nFROM main.platform_authority_state_model_profile";
const A_MODEL_KEYS_CANDIDATE=Object.freeze([
  "model_profile_digest_storage",
  "model_profile_digest_value",
  "canonical_model_profile_bytes_storage",
  "canonical_model_profile_bytes_value",
  "provider_storage",
  "provider_value",
  "api_storage",
  "api_value",
  "base_url_storage",
  "base_url_value",
  "model_id_storage",
  "model_id_value",
  "effort_storage",
  "effort_value",
  "reasoning_storage",
  "reasoning_value",
  "input_kind_storage",
  "input_kind_value",
  "context_window_storage",
  "context_window_value",
  "max_tokens_storage",
  "max_tokens_value",
  "created_by_service_principal_id_storage",
  "created_by_service_principal_id_value",
  "created_trace_id_storage",
  "created_trace_id_value",
  "created_reason_storage",
  "created_reason_value",
  "created_at_ms_storage",
  "created_at_ms_value"
]);

// Private A-local completed-row generation unit, not a published role/API.
// STRUCT/PS/PP precede this unit. Binding/restore graphs and deployment-source
// capture remain separate required predicates; local shape is not C04 completion.
import { TextDecoder, types as aUtil } from 'node:util';
import { parseCanonicalFinalV12ModelProfile, CanonicalFinalV12ModelProfileValidationError } from './.stage-05-model-origin-draft-20260922.ts';

class AStoredCorruptionCandidate extends Error {
  constructor(){super('candidate stored A-local singleton/model corruption');}
}
function aCorruptCandidate():never { throw new AStoredCorruptionCandidate(); }
const aTypedPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const aBufferGetter=Object.getOwnPropertyDescriptor(aTypedPrototype,'buffer')!.get!;
const aOffsetGetter=Object.getOwnPropertyDescriptor(aTypedPrototype,'byteOffset')!.get!;
const aLengthGetter=Object.getOwnPropertyDescriptor(aTypedPrototype,'byteLength')!.get!;
const aResizableGetter=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')!.get!;
const aDecoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
function aBytesCandidate(value:unknown,maximum:number):Uint8Array {
  if(typeof value!=='object'||value===null||aUtil.isProxy(value)||!aUtil.isUint8Array(value)||
    (Object.getPrototypeOf(value)!==Uint8Array.prototype&&Object.getPrototypeOf(value)!==Buffer.prototype))throw new TypeError('A native bytes contract');
  const backing=Reflect.apply(aBufferGetter,value,[]);
  if(!aUtil.isArrayBuffer(backing)||Reflect.apply(aResizableGetter,backing,[])!==false)throw new TypeError('A fixed byte backing contract');
  const length=Reflect.apply(aLengthGetter,value,[]) as number;
  if(length<1||length>maximum)aCorruptCandidate();
  return new Uint8Array(new Uint8Array(backing,Reflect.apply(aOffsetGetter,value,[]),length));
}
function aRowCandidate(input:unknown,keys:readonly string[]):Record<string,unknown> {
  if(typeof input!=='object'||input===null||aUtil.isProxy(input)||
    (Object.getPrototypeOf(input)!==Object.prototype&&Object.getPrototypeOf(input)!==null))throw new TypeError('A native row contract');
  const own=Reflect.ownKeys(input);
  if(own.length!==keys.length||own.some((key,i)=>key!==keys[i]))throw new TypeError('A projection columns');
  for(const key of own){const d=Object.getOwnPropertyDescriptor(input,key)!;if(!('value'in d)||!d.enumerable)throw new TypeError('A projection accessor');}
  return input as Record<string,unknown>;
}
function aStorageCandidate(row:Record<string,unknown>,column:string,required:string):unknown {
  const kind=row[column+'_storage'];
  if(kind!=='null'&&kind!=='integer'&&kind!=='real'&&kind!=='text'&&kind!=='blob')throw new TypeError('A storage observation contract');
  if(kind!==required)aCorruptCandidate();return row[column+'_value'];
}
function aTextCandidate(row:Record<string,unknown>,column:string,maximum:number):string {
  const bytes=aBytesCandidate(aStorageCandidate(row,column,'text'),maximum);
  let text:string;try{text=aDecoder.decode(bytes);}catch(error){if(error instanceof TypeError)aCorruptCandidate();throw error;}
  if(text.includes('\0')||!Buffer.from(text,'utf8').equals(bytes))aCorruptCandidate();return text;
}
function aIntegerCandidate(row:Record<string,unknown>,column:string,minimum:bigint):bigint {
  const value=aStorageCandidate(row,column,'integer');
  if(typeof value!=='bigint'||value<-(1n<<63n)||value>=(1n<<63n))throw new TypeError('A lossless signed-64 contract');
  if(value<minimum)aCorruptCandidate();return value;
}
function aFormatCandidate(value:string,pattern:RegExp):string {
  if(!pattern.test(value))aCorruptCandidate();return value;
}
function assertCompletedASingletonModelRowsCandidate(stateRows:readonly unknown[],modelRows:readonly unknown[]):void {
  if(stateRows.length!==1||modelRows.length!==1)aCorruptCandidate();
  const model=aRowCandidate(modelRows[0],A_MODEL_KEYS_CANDIDATE);
  const retained=aBytesCandidate(aStorageCandidate(model,'canonical_model_profile_bytes','blob'),8192);
  let canonical:ReturnType<typeof parseCanonicalFinalV12ModelProfile>;
  try{canonical=parseCanonicalFinalV12ModelProfile(retained);}
  catch(error){if(error instanceof CanonicalFinalV12ModelProfileValidationError)aCorruptCandidate();throw error;}
  if(aTextCandidate(model,'model_profile_digest',64)!==canonical.profileDigest)aCorruptCandidate();
  if(aTextCandidate(model,'provider',3)!==canonical.source.provider)aCorruptCandidate();
  if(aTextCandidate(model,'api',16)!==canonical.source.api)aCorruptCandidate();
  if(aTextCandidate(model,'base_url',2048)!==canonical.source.baseUrl)aCorruptCandidate();
  if(aTextCandidate(model,'model_id',256)!==canonical.source.modelId)aCorruptCandidate();
  if(aTextCandidate(model,'effort',6)!==canonical.source.effort)aCorruptCandidate();
  if(aIntegerCandidate(model,'reasoning',0n)!==1n)aCorruptCandidate();
  if(aTextCandidate(model,'input_kind',4)!=='text')aCorruptCandidate();
  if(aIntegerCandidate(model,'context_window',0n)!==400000n)aCorruptCandidate();
  if(aIntegerCandidate(model,'max_tokens',0n)!==128000n)aCorruptCandidate();
  aTextCandidate(model,'created_by_service_principal_id',1024);
  aTextCandidate(model,'created_trace_id',1024);
  aTextCandidate(model,'created_reason',1024);
  aIntegerCandidate(model,'created_at_ms',0n);

  const state=aRowCandidate(stateRows[0],A_STATE_KEYS_CANDIDATE);
  if(aIntegerCandidate(state,'singleton',1n)!==1n)aCorruptCandidate();
  aIntegerCandidate(state,'deployment_epoch',1n);
  if(aTextCandidate(state,'model_profile_digest',64)!==canonical.profileDigest)aCorruptCandidate();
  const profileId=aFormatCandidate(aTextCandidate(state,'active_sandbox_profile_id',68),/^sbp_[0-9a-f]{64}$/u);
  const profileDigest=aFormatCandidate(aTextCandidate(state,'active_sandbox_profile_digest',64),/^[0-9a-f]{64}$/u);
  if(profileId.slice(4)!==profileDigest)aCorruptCandidate();
  const next=aIntegerCandidate(state,'next_binding_publication_epoch',1n);
  aIntegerCandidate(state,'updated_at_ms',0n);
  const pointer=['active_binding_id','active_binding_digest','active_binding_publication_epoch'];
  const nullCount=pointer.filter(c=>state[c+'_storage']==='null').length;
  if(nullCount===3){for(const c of pointer)if(aStorageCandidate(state,c,'null')!==null)throw new TypeError('A native null contract');}
  else {
    if(nullCount!==0)aCorruptCandidate();
    const id=aFormatCandidate(aTextCandidate(state,'active_binding_id',68),/^bdg_[0-9a-f]{64}$/u);
    const digest=aFormatCandidate(aTextCandidate(state,'active_binding_digest',71),/^sha256:[0-9a-f]{64}$/u);
    if(id.slice(4)!==digest.slice(7))aCorruptCandidate();
    if(aIntegerCandidate(state,'active_binding_publication_epoch',1n)>=next)aCorruptCandidate();
  }
}

const A_BINDING_SQL_CANDIDATE="SELECT\n  typeof(rowid) AS rowid_storage,\n  rowid AS rowid_value,\n  typeof(binding_id) AS binding_id_storage,\n  CAST(binding_id AS BLOB) AS binding_id_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(fleet_owner) AS fleet_owner_storage,\n  CAST(fleet_owner AS BLOB) AS fleet_owner_value,\n  typeof(document_version) AS document_version_storage,\n  document_version AS document_version_value,\n  typeof(canonical_payload_bytes) AS canonical_payload_bytes_storage,\n  CAST(canonical_payload_bytes AS BLOB) AS canonical_payload_bytes_value,\n  typeof(binding_digest) AS binding_digest_storage,\n  CAST(binding_digest AS BLOB) AS binding_digest_value,\n  typeof(canonical_envelope_bytes) AS canonical_envelope_bytes_storage,\n  CAST(canonical_envelope_bytes AS BLOB) AS canonical_envelope_bytes_value,\n  typeof(configured_image_reference) AS configured_image_reference_storage,\n  CAST(configured_image_reference AS BLOB) AS configured_image_reference_value,\n  typeof(full_image_identity) AS full_image_identity_storage,\n  CAST(full_image_identity AS BLOB) AS full_image_identity_value,\n  typeof(immutable_product_set_digest) AS immutable_product_set_digest_storage,\n  CAST(immutable_product_set_digest AS BLOB) AS immutable_product_set_digest_value,\n  typeof(declared_member_count) AS declared_member_count_storage,\n  declared_member_count AS declared_member_count_value,\n  typeof(created_by_service_principal_id) AS created_by_service_principal_id_storage,\n  CAST(created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value,\n  typeof(created_trace_id) AS created_trace_id_storage,\n  CAST(created_trace_id AS BLOB) AS created_trace_id_value,\n  typeof(created_reason) AS created_reason_storage,\n  CAST(created_reason AS BLOB) AS created_reason_value,\n  typeof(created_deployment_epoch) AS created_deployment_epoch_storage,\n  created_deployment_epoch AS created_deployment_epoch_value,\n  typeof(publication_epoch) AS publication_epoch_storage,\n  publication_epoch AS publication_epoch_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value\nFROM main.fleet_deployment_bindings\nORDER BY publication_epoch";
const A_BINDING_KEYS_CANDIDATE=Object.freeze([
  "rowid_storage",
  "rowid_value",
  "binding_id_storage",
  "binding_id_value",
  "scope_id_storage",
  "scope_id_value",
  "fleet_owner_storage",
  "fleet_owner_value",
  "document_version_storage",
  "document_version_value",
  "canonical_payload_bytes_storage",
  "canonical_payload_bytes_value",
  "binding_digest_storage",
  "binding_digest_value",
  "canonical_envelope_bytes_storage",
  "canonical_envelope_bytes_value",
  "configured_image_reference_storage",
  "configured_image_reference_value",
  "full_image_identity_storage",
  "full_image_identity_value",
  "immutable_product_set_digest_storage",
  "immutable_product_set_digest_value",
  "declared_member_count_storage",
  "declared_member_count_value",
  "created_by_service_principal_id_storage",
  "created_by_service_principal_id_value",
  "created_trace_id_storage",
  "created_trace_id_value",
  "created_reason_storage",
  "created_reason_value",
  "created_deployment_epoch_storage",
  "created_deployment_epoch_value",
  "publication_epoch_storage",
  "publication_epoch_value",
  "created_at_ms_storage",
  "created_at_ms_value"
]);
const A_MEMBER_SQL_CANDIDATE="SELECT\n  typeof(binding_id) AS binding_id_storage,\n  CAST(binding_id AS BLOB) AS binding_id_value,\n  typeof(binding_digest) AS binding_digest_storage,\n  CAST(binding_digest AS BLOB) AS binding_digest_value,\n  typeof(publication_epoch) AS publication_epoch_storage,\n  publication_epoch AS publication_epoch_value,\n  typeof(member_ordinal) AS member_ordinal_storage,\n  member_ordinal AS member_ordinal_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(agent_key) AS agent_key_storage,\n  CAST(agent_key AS BLOB) AS agent_key_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(session_key) AS session_key_storage,\n  CAST(session_key AS BLOB) AS session_key_value,\n  typeof(slot_id) AS slot_id_storage,\n  CAST(slot_id AS BLOB) AS slot_id_value,\n  typeof(slot_ordinal) AS slot_ordinal_storage,\n  slot_ordinal AS slot_ordinal_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(daemon_port) AS daemon_port_storage,\n  daemon_port AS daemon_port_value,\n  typeof(web_port) AS web_port_storage,\n  web_port AS web_port_value,\n  typeof(asset_count) AS asset_count_storage,\n  asset_count AS asset_count_value,\n  typeof(assets_canonical_bytes) AS assets_canonical_bytes_storage,\n  CAST(assets_canonical_bytes AS BLOB) AS assets_canonical_bytes_value\nFROM main.fleet_deployment_binding_members\nORDER BY publication_epoch, member_ordinal";
const A_MEMBER_KEYS_CANDIDATE=Object.freeze([
  "binding_id_storage",
  "binding_id_value",
  "binding_digest_storage",
  "binding_digest_value",
  "publication_epoch_storage",
  "publication_epoch_value",
  "member_ordinal_storage",
  "member_ordinal_value",
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "agent_key_storage",
  "agent_key_value",
  "session_id_storage",
  "session_id_value",
  "session_key_storage",
  "session_key_value",
  "slot_id_storage",
  "slot_id_value",
  "slot_ordinal_storage",
  "slot_ordinal_value",
  "config_version_storage",
  "config_version_value",
  "configuration_digest_storage",
  "configuration_digest_value",
  "resolved_bundle_digest_storage",
  "resolved_bundle_digest_value",
  "daemon_port_storage",
  "daemon_port_value",
  "web_port_storage",
  "web_port_value",
  "asset_count_storage",
  "asset_count_value",
  "assets_canonical_bytes_storage",
  "assets_canonical_bytes_value"
]);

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

const A_RESTORE_SQL_CANDIDATE="SELECT\n  typeof(rowid) AS rowid_storage,\n  rowid AS rowid_value,\n  typeof(restore_operation_id) AS restore_operation_id_storage,\n  CAST(restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(service_principal_id) AS service_principal_id_storage,\n  CAST(service_principal_id AS BLOB) AS service_principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(reason) AS reason_storage,\n  CAST(reason AS BLOB) AS reason_value,\n  typeof(canonical_backup_root) AS canonical_backup_root_storage,\n  CAST(canonical_backup_root AS BLOB) AS canonical_backup_root_value,\n  typeof(canonical_target_root) AS canonical_target_root_storage,\n  CAST(canonical_target_root AS BLOB) AS canonical_target_root_value,\n  typeof(canonical_fleet_spec_path) AS canonical_fleet_spec_path_storage,\n  CAST(canonical_fleet_spec_path AS BLOB) AS canonical_fleet_spec_path_value,\n  typeof(limits_digest) AS limits_digest_storage,\n  CAST(limits_digest AS BLOB) AS limits_digest_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value,\n  typeof(expected_deployment_epoch) AS expected_deployment_epoch_storage,\n  expected_deployment_epoch AS expected_deployment_epoch_value,\n  typeof(claimed_deployment_epoch) AS claimed_deployment_epoch_storage,\n  claimed_deployment_epoch AS claimed_deployment_epoch_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value\nFROM main.local_workspace_restore_operations\nORDER BY expected_deployment_epoch";
const A_RESTORE_KEYS_CANDIDATE=Object.freeze([
  "rowid_storage",
  "rowid_value",
  "restore_operation_id_storage",
  "restore_operation_id_value",
  "service_principal_id_storage",
  "service_principal_id_value",
  "trace_id_storage",
  "trace_id_value",
  "reason_storage",
  "reason_value",
  "canonical_backup_root_storage",
  "canonical_backup_root_value",
  "canonical_target_root_storage",
  "canonical_target_root_value",
  "canonical_fleet_spec_path_storage",
  "canonical_fleet_spec_path_value",
  "limits_digest_storage",
  "limits_digest_value",
  "immutable_input_digest_storage",
  "immutable_input_digest_value",
  "expected_deployment_epoch_storage",
  "expected_deployment_epoch_value",
  "claimed_deployment_epoch_storage",
  "claimed_deployment_epoch_value",
  "created_at_ms_storage",
  "created_at_ms_value"
]);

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

// Proposed standard completed A intrinsic construction. The full A contribution
// still requires its R-owned product/currentness relations and U13 correlation.
import { createRequire } from 'node:module';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import { assertCanonicalFinalV12ModelProfileOriginCandidate, type CanonicalFinalV12ModelProfile } from './.stage-05-model-origin-draft-20260922.ts';
import { assertRegistryJointDatabaseSessionLifetimePairActiveV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type { RegistryJointDatabaseSessionLifetimeV12,RegistryJointDatabaseSessionLifetimeAcceptorV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
const AStandardBetterCandidate=createRequire(import.meta.url)('../../skeleton/runtime/node_modules/better-sqlite3') as typeof BetterSqlite;
const aStandardPrepareCandidate=AStandardBetterCandidate.prototype.prepare;
class AModelSourceMismatchCandidate extends Error {
  constructor(){super('candidate A deployment model source mismatch');}
}
interface AStandardModelCaptureCandidate { readonly bytes:Uint8Array;readonly digest:string }
export interface CompletedALocalIntrinsicRoleCandidate { assertCompletedALocalIntrinsicInJointSession():void }
export interface CompletedAStandardConstructionCandidate {
  createCompletedALocalIntrinsicRole(lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedALocalIntrinsicRoleCandidate;
  assertCompletedALocalIntrinsicRole(role:CompletedALocalIntrinsicRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void;
}
interface CompletedAStandardRecordCandidate {
  readonly factory:CompletedAStandardConstructionCandidate;
  readonly lifetime:RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly expected:AStandardModelCaptureCandidate;
  readonly state:BetterSqlite.Statement;
  readonly model:BetterSqlite.Statement;
  readonly bindings:BetterSqlite.Statement;
  readonly members:BetterSqlite.Statement;
  readonly restores:BetterSqlite.Statement;
}
const completedAStandardRecordsCandidate=new WeakMap<object,CompletedAStandardRecordCandidate>();
function requireAStandardCandidate(role:CompletedALocalIntrinsicRoleCandidate):CompletedAStandardRecordCandidate {
  const record=completedAStandardRecordsCandidate.get(role);
  if(record===undefined)throw new TypeError('Completed A role is not genuine');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);return record;
}
function prepareAStandardCandidate(raw:BetterSqlite.Database,sql:string,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):BetterSqlite.Statement {
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
  const statement=Reflect.apply(aStandardPrepareCandidate,raw,[sql]) as BetterSqlite.Statement;
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
  statement.safeIntegers(true);
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
  return statement;
}
function readAStandardCandidate(record:CompletedAStandardRecordCandidate,statement:BetterSqlite.Statement):readonly unknown[] {
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);
  const rows=statement.all();
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);
  return rows;
}
interface AStandardReadRowsCandidate { readonly state:readonly unknown[];readonly bindings:readonly unknown[];readonly restores:readonly unknown[] }
function readCompletedAStandardRowsCandidate(own:CompletedAStandardRecordCandidate):AStandardReadRowsCandidate {
  const state=readAStandardCandidate(own,own.state),model=readAStandardCandidate(own,own.model);
  assertCompletedASingletonModelRowsCandidate(state,model);
  const retained=aRowCandidate(model[0],A_MODEL_KEYS_CANDIDATE);
  const bytes=aBytesCandidate(aStorageCandidate(retained,'canonical_model_profile_bytes','blob'),8192);
  const digest=aTextCandidate(retained,'model_profile_digest',64);
  if(digest!==own.expected.digest||!Buffer.from(bytes).equals(own.expected.bytes))throw new AModelSourceMismatchCandidate();
  const bindings=readAStandardCandidate(own,own.bindings),members=readAStandardCandidate(own,own.members);
  assertCompletedABindingRowsCandidate(state,bindings,members);
  const restores=readAStandardCandidate(own,own.restores);
  assertCompletedARestoreRowsCandidate(state,restores);
  return {state,bindings,restores};
}
function publishAStandardCandidate(record:CompletedAStandardRecordCandidate):CompletedALocalIntrinsicRoleCandidate {
  const role:CompletedALocalIntrinsicRoleCandidate=Object.freeze({
    assertCompletedALocalIntrinsicInJointSession(this:CompletedALocalIntrinsicRoleCandidate):void {
      const own=requireAStandardCandidate(this);
      if(this!==role||own!==record)throw new TypeError('Completed A method receiver');
      readCompletedAStandardRowsCandidate(own);
    },
  });completedAStandardRecordsCandidate.set(role,record);return role;
}
export function createCompletedAStandardConstructionCandidate(profile:CanonicalFinalV12ModelProfile):CompletedAStandardConstructionCandidate {
  assertCanonicalFinalV12ModelProfileOriginCandidate(profile);
  const expected:AStandardModelCaptureCandidate=Object.freeze({bytes:aBytesCandidate(profile.canonicalBytes,8192),digest:profile.profileDigest});
  const factory:CompletedAStandardConstructionCandidate=Object.freeze({
    createCompletedALocalIntrinsicRole(this:CompletedAStandardConstructionCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedALocalIntrinsicRoleCandidate {
      if(this!==factory)throw new TypeError('Completed A factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(typeof raw!=='object'||raw===null||aUtil.isProxy(raw)||!(raw instanceof AStandardBetterCandidate))throw new TypeError('Completed A native driver');
      const state=prepareAStandardCandidate(raw,A_STATE_SQL_CANDIDATE,lifetime,acceptor);
      const model=prepareAStandardCandidate(raw,A_MODEL_SQL_CANDIDATE,lifetime,acceptor);
      const bindings=prepareAStandardCandidate(raw,A_BINDING_SQL_CANDIDATE,lifetime,acceptor);
      const members=prepareAStandardCandidate(raw,A_MEMBER_SQL_CANDIDATE,lifetime,acceptor);
      const restores=prepareAStandardCandidate(raw,A_RESTORE_SQL_CANDIDATE,lifetime,acceptor);
      return publishAStandardCandidate(Object.freeze({factory,lifetime,acceptor,expected,state,model,bindings,members,restores}));
    },
    assertCompletedALocalIntrinsicRole(this:CompletedAStandardConstructionCandidate,role:CompletedALocalIntrinsicRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void {
      if(this!==factory)throw new TypeError('Completed A factory receiver');const record=requireAStandardCandidate(role);
      if(record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor)throw new TypeError('Completed A expected factory/session');
    },
  });return factory;
}

// Private A-owned preflight correlation generation. These helpers expose no
// provider/B1 API. Actual preflight admission, F04 attachment, Jdb teardown and
// the validation-only filesystem operation remain separate integration duties.
import { isCanonicalBindingV4 } from '../../skeleton/runtime/src/deployment-binding-v4.ts';
interface AU13RestoreInputCandidate {
  readonly restoreOperationId:string;
  readonly servicePrincipalId:string;
  readonly traceId:string;
  readonly reason:string;
  readonly backupRoot:string;
  readonly targetRoot:string;
  readonly fleetSpecPath:string;
  readonly limitsDigest:string;
  readonly immutableInputDigest:string;
  readonly expectedDeploymentEpoch:bigint;
  readonly claimedDeploymentEpoch:bigint;
}
interface AU13OperationCandidate { readonly aU13Operation:unique symbol }
interface AU13CorrelationCandidate { readonly aU13Correlation:unique symbol }
interface AU13SealRecordCandidate {
  readonly operation:AU13OperationCandidate;
  readonly correlation:AU13CorrelationCandidate;
  readonly binding:CanonicalBindingV4;
  readonly envelope:Uint8Array;
  readonly publicationEpoch:bigint;
  readonly restore:AU13RestoreInputCandidate;
  databaseConstructionIssued:boolean;
  databaseAcquired:boolean;
  databaseAttempted:boolean;
  databasePassed:boolean;
  fileRoleIssued:boolean;
  fileAttempted:boolean;
}
interface AU13PrivateCorrelationFactoryCandidate {
  createOperation():AU13OperationCandidate;
  seal(operation:AU13OperationCandidate,binding:CanonicalBindingV4,publicationEpoch:bigint,restore:AU13RestoreInputCandidate):AU13CorrelationCandidate;
  createDatabaseConstruction(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate,profile:CanonicalFinalV12ModelProfile):CompletedAU13DatabaseConstructionCandidate;
  createFinalFileRole(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):AU13FinalFileRoleCandidate;
  assertFinalFileRole(role:AU13FinalFileRoleCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):void;
}
const A_U13_RESTORE_INPUT_KEYS_CANDIDATE=Object.freeze(['restoreOperationId','servicePrincipalId','traceId','reason','backupRoot','targetRoot','fleetSpecPath','limitsDigest','immutableInputDigest','expectedDeploymentEpoch','claimedDeploymentEpoch']);
function aU13TextCandidate(value:unknown,maximum:number):string {
  if(typeof value!=='string'||value.includes('\0'))throw new TypeError('A U13 preflight text');
  const bytes=Buffer.from(value,'utf8');
  if(bytes.length<1||bytes.length>maximum||bytes.toString('utf8')!==value)throw new TypeError('A U13 preflight text');return value;
}
function aU13EpochCandidate(value:unknown):bigint {
  if(typeof value!=='bigint'||value<1n||value>=(1n<<63n))throw new TypeError('A U13 preflight epoch');return value;
}
function aU13RestoreCopyCandidate(input:AU13RestoreInputCandidate):AU13RestoreInputCandidate {
  if(typeof input!=='object'||input===null||aUtil.isProxy(input)||Object.getPrototypeOf(input)!==Object.prototype)throw new TypeError('A U13 preflight record');
  const keys=Reflect.ownKeys(input);
  if(keys.length!==A_U13_RESTORE_INPUT_KEYS_CANDIDATE.length||keys.some(k=>typeof k!=='string'||!A_U13_RESTORE_INPUT_KEYS_CANDIDATE.includes(k)))throw new TypeError('A U13 preflight fields');
  for(const key of keys){const d=Object.getOwnPropertyDescriptor(input,key)!;if(!('value'in d)||!d.enumerable)throw new TypeError('A U13 preflight accessor');}
  const restoreOperationId=aU13TextCandidate(input.restoreOperationId,36);
  if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/u.test(restoreOperationId))throw new TypeError('A U13 preflight restore UUID');
  const servicePrincipalId=aU13TextCandidate(input.servicePrincipalId,1024),traceId=aU13TextCandidate(input.traceId,1024),reason=aU13TextCandidate(input.reason,1024);
  const backupRoot=aU13TextCandidate(input.backupRoot,4096),targetRoot=aU13TextCandidate(input.targetRoot,4096),fleetSpecPath=aU13TextCandidate(input.fleetSpecPath,4096);
  const limitsDigest=aU13TextCandidate(input.limitsDigest,71),immutableInputDigest=aU13TextCandidate(input.immutableInputDigest,71);
  if(!/^sha256:[0-9a-f]{64}$/u.test(limitsDigest)||!/^sha256:[0-9a-f]{64}$/u.test(immutableInputDigest))throw new TypeError('A U13 preflight digest');
  const expectedDeploymentEpoch=aU13EpochCandidate(input.expectedDeploymentEpoch),claimedDeploymentEpoch=aU13EpochCandidate(input.claimedDeploymentEpoch);
  if(claimedDeploymentEpoch!==expectedDeploymentEpoch+1n)throw new TypeError('A U13 preflight epoch edge');
  return Object.freeze({restoreOperationId,servicePrincipalId,traceId,reason,backupRoot,targetRoot,fleetSpecPath,limitsDigest,immutableInputDigest,expectedDeploymentEpoch,claimedDeploymentEpoch});
}
class AU13CorrelationMismatchCandidate extends Error {
  constructor(){super('candidate U13 restore/binding correlation mismatch');}
}
function aU13MismatchCandidate():never { throw new AU13CorrelationMismatchCandidate(); }
function aU13EqualTextCandidate(row:Record<string,unknown>,column:string,wanted:string,maximum:number):void {
  if(aTextCandidate(row,column,maximum)!==wanted)aU13MismatchCandidate();
}
function aU13EqualIntegerCandidate(row:Record<string,unknown>,column:string,wanted:bigint):void {
  if(aIntegerCandidate(row,column,1n)!==wanted)aU13MismatchCandidate();
}
function aU13EqualBytesCandidate(row:Record<string,unknown>,column:string,wanted:Uint8Array,maximum:number):void {
  if(!Buffer.from(aBytesCandidate(aStorageCandidate(row,column,'blob'),maximum)).equals(wanted))aU13MismatchCandidate();
}
function assertAU13DatabaseCorrelationCandidate(record:AU13SealRecordCandidate,stateRows:readonly unknown[],bindingRows:readonly unknown[],restoreRows:readonly unknown[]):void {
  if(stateRows.length!==1)aU13MismatchCandidate();
  const state=aRowCandidate(stateRows[0],A_STATE_KEYS_CANDIDATE);
  aU13EqualIntegerCandidate(state,'deployment_epoch',record.restore.claimedDeploymentEpoch);
  aU13EqualTextCandidate(state,'active_binding_id',record.binding.bindingId,68);
  aU13EqualTextCandidate(state,'active_binding_digest',record.binding.bindingDigest,71);
  aU13EqualIntegerCandidate(state,'active_binding_publication_epoch',record.publicationEpoch);
  let bindingMatches=0;
  for(const input of bindingRows){
    const row=aRowCandidate(input,A_BINDING_KEYS_CANDIDATE);
    if(aTextCandidate(row,'binding_id',68)!==record.binding.bindingId)continue;
    bindingMatches++;
    aU13EqualTextCandidate(row,'binding_digest',record.binding.bindingDigest,71);
    aU13EqualIntegerCandidate(row,'publication_epoch',record.publicationEpoch);
    aU13EqualBytesCandidate(row,'canonical_envelope_bytes',record.envelope,12*1024*1024);
  }
  if(bindingMatches!==1)aU13MismatchCandidate();
  let restoreMatches=0;
  for(const input of restoreRows){
    const row=aRowCandidate(input,A_RESTORE_KEYS_CANDIDATE);
    if(aTextCandidate(row,'restore_operation_id',36)!==record.restore.restoreOperationId)continue;
    restoreMatches++;
    aU13EqualTextCandidate(row,'service_principal_id',record.restore.servicePrincipalId,1024);
    aU13EqualTextCandidate(row,'trace_id',record.restore.traceId,1024);
    aU13EqualTextCandidate(row,'reason',record.restore.reason,1024);
    aU13EqualTextCandidate(row,'canonical_backup_root',record.restore.backupRoot,4096);
    aU13EqualTextCandidate(row,'canonical_target_root',record.restore.targetRoot,4096);
    aU13EqualTextCandidate(row,'canonical_fleet_spec_path',record.restore.fleetSpecPath,4096);
    aU13EqualTextCandidate(row,'limits_digest',record.restore.limitsDigest,71);
    aU13EqualTextCandidate(row,'immutable_input_digest',record.restore.immutableInputDigest,71);
    aU13EqualIntegerCandidate(row,'expected_deployment_epoch',record.restore.expectedDeploymentEpoch);
    aU13EqualIntegerCandidate(row,'claimed_deployment_epoch',record.restore.claimedDeploymentEpoch);
  }
  if(restoreMatches!==1)aU13MismatchCandidate();
}
function createAU13PrivateCorrelationFactoryCandidate():AU13PrivateCorrelationFactoryCandidate {
  // These A-local operation identities bind two subordinate closures. They are
  // not the B1 whole-restore operation or the R durable outcome/frame authority.
  const operations=new WeakMap<object,{sealed:boolean}>(),records=new WeakMap<object,AU13SealRecordCandidate>(),finalRoles=new WeakMap<object,AU13FinalFileRecordCandidate>();
  const requireRecord=(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):AU13SealRecordCandidate=>{
    const record=records.get(correlation);
    if(record===undefined||record.operation!==operation||!operations.has(operation))throw new TypeError('A U13 correlation provenance');return record;
  };
  const factory:AU13PrivateCorrelationFactoryCandidate=Object.freeze({
    createOperation(this:AU13PrivateCorrelationFactoryCandidate):AU13OperationCandidate {
      if(this!==factory)throw new TypeError('A U13 factory receiver');
      const operation=Object.freeze({}) as AU13OperationCandidate;operations.set(operation,{sealed:false});return operation;
    },
    seal(this:AU13PrivateCorrelationFactoryCandidate,operation:AU13OperationCandidate,binding:CanonicalBindingV4,publicationEpoch:bigint,restore:AU13RestoreInputCandidate):AU13CorrelationCandidate {
      if(this!==factory)throw new TypeError('A U13 factory receiver');
      const state=operations.get(operation);
      if(state===undefined||state.sealed)throw new TypeError('A U13 operation unavailable');
      if(!isCanonicalBindingV4(binding))throw new TypeError('A U13 binding codec origin');
      const epoch=aU13EpochCandidate(publicationEpoch),captured=aU13RestoreCopyCandidate(restore);
      const correlation=Object.freeze({}) as AU13CorrelationCandidate;
      const record:AU13SealRecordCandidate={operation,correlation,binding,envelope:aBytesCandidate(binding.envelopeBytes,12*1024*1024),publicationEpoch:epoch,restore:captured,databaseConstructionIssued:false,databaseAcquired:false,databaseAttempted:false,databasePassed:false,fileRoleIssued:false,fileAttempted:false};
      records.set(correlation,record);state.sealed=true;return correlation;
    },
    createDatabaseConstruction(this:AU13PrivateCorrelationFactoryCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate,profile:CanonicalFinalV12ModelProfile):CompletedAU13DatabaseConstructionCandidate {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation);
      if(record.databaseConstructionIssued)throw new TypeError('A U13 database construction already issued');
      record.databaseConstructionIssued=true;
      return createAU13DatabaseConstructionCandidate(record,profile);
    },
    createFinalFileRole(this:AU13PrivateCorrelationFactoryCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):AU13FinalFileRoleCandidate {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation);
      if(record.fileRoleIssued)throw new TypeError('A U13 final file role already issued');
      record.fileRoleIssued=true;
      const own:AU13FinalFileRecordCandidate={seal:record,outcome:null,attachment:null};
      const role:AU13FinalFileRoleCandidate=Object.freeze({
        async validateFinalBindingFile(this:AU13FinalFileRoleCandidate):Promise<void> {
          if(this!==role||finalRoles.get(this)!==own||requireRecord(correlation,operation)!==record)throw new TypeError('A U13 final file role provenance');
          if(record.fileAttempted)throw new TypeError('A U13 final file role already used');
          record.fileAttempted=true;
          let outcome:AU13FileOutcomeCandidate;
          try {
            if(!record.databasePassed)throw new TypeError('A U13 final file database correlation unavailable');
            outcome=await runAU13FinalFileCandidate(record.restore.targetRoot,record.binding);
          }catch(error){outcome=Object.freeze({failed:true,primary:error,cleanup:Object.freeze([])});}
          own.outcome=outcome;
          if(outcome.failed){
            const attachment=Object.freeze({});aU13FinalFileAttachmentsCandidate.set(attachment,outcome);own.attachment=attachment;
            throw outcome.primary;
          }
        },
        getFinalFileFailureAttachment(this:AU13FinalFileRoleCandidate):unknown {
          if(this!==role||finalRoles.get(this)!==own||requireRecord(correlation,operation)!==record)throw new TypeError('A U13 final file role provenance');
          if(own.outcome===null||!own.outcome.failed||own.attachment===null)throw new TypeError('A U13 final file failure attachment unavailable');
          return own.attachment;
        },
      });finalRoles.set(role,own);return role;
    },
    assertFinalFileRole(this:AU13PrivateCorrelationFactoryCandidate,role:AU13FinalFileRoleCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):void {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation),own=finalRoles.get(role);
      if(own===undefined||own.seal!==record)throw new TypeError('A U13 final file expected factory/operation');
    },
  });return factory;
}

export interface CompletedAU13DatabaseRoleCandidate { assertCompletedAU13DatabaseInJointSession():void }
export interface CompletedAU13DatabaseConstructionCandidate {
  createCompletedAU13DatabaseRole(lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedAU13DatabaseRoleCandidate;
  assertCompletedAU13DatabaseRole(role:CompletedAU13DatabaseRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void;
}
interface AU13DatabaseRecordCandidate {
  readonly factory:CompletedAU13DatabaseConstructionCandidate;
  readonly intrinsic:CompletedAStandardRecordCandidate;
  readonly seal:AU13SealRecordCandidate;
}
const aU13DatabaseRecordsCandidate=new WeakMap<object,AU13DatabaseRecordCandidate>();
function requireAU13DatabaseCandidate(role:CompletedAU13DatabaseRoleCandidate):AU13DatabaseRecordCandidate {
  const record=aU13DatabaseRecordsCandidate.get(role);
  if(record===undefined)throw new TypeError('A U13 database role origin');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.intrinsic.lifetime,record.intrinsic.acceptor);return record;
}
function publishAU13DatabaseCandidate(record:AU13DatabaseRecordCandidate):CompletedAU13DatabaseRoleCandidate {
  const role:CompletedAU13DatabaseRoleCandidate=Object.freeze({
    assertCompletedAU13DatabaseInJointSession(this:CompletedAU13DatabaseRoleCandidate):void {
      const own=requireAU13DatabaseCandidate(this);
      if(this!==role||own!==record)throw new TypeError('A U13 database method receiver');
      if(own.seal.databaseAttempted)throw new TypeError('A U13 database correlation already used');
      own.seal.databaseAttempted=true;
      const rows=readCompletedAStandardRowsCandidate(own.intrinsic);
      assertAU13DatabaseCorrelationCandidate(own.seal,rows.state,rows.bindings,rows.restores);
      own.seal.databasePassed=true;
    },
  });aU13DatabaseRecordsCandidate.set(role,record);return role;
}
function createAU13DatabaseConstructionCandidate(seal:AU13SealRecordCandidate,profile:CanonicalFinalV12ModelProfile):CompletedAU13DatabaseConstructionCandidate {
  const standard=createCompletedAStandardConstructionCandidate(profile);
  const factory:CompletedAU13DatabaseConstructionCandidate=Object.freeze({
    createCompletedAU13DatabaseRole(this:CompletedAU13DatabaseConstructionCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedAU13DatabaseRoleCandidate {
      if(this!==factory)throw new TypeError('A U13 database factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(seal.databaseAcquired||seal.databaseAttempted)throw new TypeError('A U13 database acquisition already used');
      seal.databaseAcquired=true;
      const inner=standard.createCompletedALocalIntrinsicRole(lifetime,acceptor,raw);
      standard.assertCompletedALocalIntrinsicRole(inner,lifetime,acceptor);
      const intrinsic=requireAStandardCandidate(inner);
      return publishAU13DatabaseCandidate(Object.freeze({factory,intrinsic,seal}));
    },
    assertCompletedAU13DatabaseRole(this:CompletedAU13DatabaseConstructionCandidate,role:CompletedAU13DatabaseRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void {
      if(this!==factory)throw new TypeError('A U13 database factory receiver');const record=requireAU13DatabaseCandidate(role);
      if(record.factory!==factory||record.seal!==seal||record.intrinsic.lifetime!==lifetime||record.intrinsic.acceptor!==acceptor)throw new TypeError('A U13 database expected factory/session');
    },
  });return factory;
}

import { constants as aU13FsConstantsCandidate,type BigIntStats } from 'node:fs';
import * as aU13NativeFsCandidate from 'node:fs/promises';
import * as aU13PathCandidate from 'node:path';
const aU13FileFsCandidate=aU13NativeFsCandidate;
const aU13FileUidCandidate=():number=>{
  if(typeof process.getuid!=='function')throw new TypeError('A U13 file uid unavailable');
  return process.getuid();
};
class AU13FinalFileMismatchCandidate extends Error {
  constructor(){super('A U13 final binding file mismatch');this.name='AU13FinalFileMismatchCandidate';}
}
interface AU13FileCleanupFailureCandidate { readonly edge:'file'|'bindings'|'root';readonly error:unknown }
interface AU13FileOutcomeCandidate {
  readonly failed:boolean;
  readonly primary:unknown;
  readonly cleanup:readonly AU13FileCleanupFailureCandidate[];
}
function aU13FileRequireCandidate(value:boolean):void {if(!value)throw new AU13FinalFileMismatchCandidate();}
function aU13FileSameCandidate(a:BigIntStats,b:BigIntStats):void {
  for(const key of ['dev','ino','mode','uid','gid','nlink','size','mtimeNs','ctimeNs'] as const)aU13FileRequireCandidate(a[key]===b[key]);
}
function aU13DirectoryCandidate(stat:BigIntStats,uid:bigint):void {
  aU13FileRequireCandidate(stat.isDirectory()&&!stat.isSymbolicLink()&&stat.uid===uid&&(stat.mode&0o7777n)===0o700n);
}
function aU13RegularFileCandidate(stat:BigIntStats,uid:bigint,size:number):void {
  aU13FileRequireCandidate(stat.isFile()&&!stat.isSymbolicLink()&&stat.uid===uid&&(stat.mode&0o7777n)===0o600n&&stat.nlink===1n&&stat.size===BigInt(size));
}
// Private A-only mechanism. This result is not a public ledger or Jdb/whole-U13 verdict.
async function runAU13FinalFileCandidate(root:string,binding:CanonicalBindingV4):Promise<AU13FileOutcomeCandidate> {
  const owned:{edge:AU13FileCleanupFailureCandidate['edge'];handle:aU13NativeFsCandidate.FileHandle}[]=[];
  const cleanup:AU13FileCleanupFailureCandidate[]=[];let failed=false,primary:unknown;
  try {
    if(!isCanonicalBindingV4(binding))throw new TypeError('A U13 final binding origin');
    if(typeof root!=='string'||!aU13PathCandidate.isAbsolute(root)||root.includes('\0')||root!==aU13PathCandidate.normalize(root)||root===aU13PathCandidate.parse(root).root||root.endsWith(aU13PathCandidate.sep))throw new TypeError('A U13 final canonical root');
    const expected=Buffer.from(binding.envelopeBytes);aU13FileRequireCandidate(expected.length>=1&&expected.length<=12*1024*1024);
    const uidNumber=aU13FileUidCandidate();if(!Number.isSafeInteger(uidNumber)||uidNumber<0)throw new TypeError('A U13 file uid unavailable');const uid=BigInt(uidNumber);
    const bindings=aU13PathCandidate.join(root,'bindings'),target=aU13PathCandidate.join(bindings,binding.bindingId+'.v4.json');
    aU13FileRequireCandidate(aU13PathCandidate.dirname(target)===bindings);
    aU13FileRequireCandidate(await aU13FileFsCandidate.realpath(root)===root);
    const rootNamed=await aU13FileFsCandidate.lstat(root,{bigint:true});aU13DirectoryCandidate(rootNamed,uid);
    const rootHandle=await aU13FileFsCandidate.open(root,aU13FsConstantsCandidate.O_RDONLY|aU13FsConstantsCandidate.O_DIRECTORY|aU13FsConstantsCandidate.O_NOFOLLOW);owned.push({edge:'root',handle:rootHandle});
    const rootBefore=await rootHandle.stat({bigint:true});aU13DirectoryCandidate(rootBefore,uid);aU13FileSameCandidate(rootNamed,rootBefore);
    const bindingsNamed=await aU13FileFsCandidate.lstat(bindings,{bigint:true});aU13DirectoryCandidate(bindingsNamed,uid);
    const bindingsHandle=await aU13FileFsCandidate.open(bindings,aU13FsConstantsCandidate.O_RDONLY|aU13FsConstantsCandidate.O_DIRECTORY|aU13FsConstantsCandidate.O_NOFOLLOW);owned.push({edge:'bindings',handle:bindingsHandle});
    const bindingsBefore=await bindingsHandle.stat({bigint:true});aU13DirectoryCandidate(bindingsBefore,uid);aU13FileSameCandidate(bindingsNamed,bindingsBefore);
    const fileNamed=await aU13FileFsCandidate.lstat(target,{bigint:true});aU13RegularFileCandidate(fileNamed,uid,expected.length);
    const fileHandle=await aU13FileFsCandidate.open(target,aU13FsConstantsCandidate.O_RDONLY|aU13FsConstantsCandidate.O_NOFOLLOW|aU13FsConstantsCandidate.O_NONBLOCK);owned.push({edge:'file',handle:fileHandle});
    const fileBefore=await fileHandle.stat({bigint:true});aU13RegularFileCandidate(fileBefore,uid,expected.length);aU13FileSameCandidate(fileNamed,fileBefore);
    const bytes=Buffer.alloc(expected.length+1);let used=0;
    while(used<bytes.length){
      const result=await fileHandle.read(bytes,used,bytes.length-used,used);
      aU13FileRequireCandidate(Number.isInteger(result.bytesRead)&&result.bytesRead>=0&&result.bytesRead<=bytes.length-used);
      if(result.bytesRead===0)break;used+=result.bytesRead;
    }
    aU13FileRequireCandidate(used===expected.length&&bytes.subarray(0,used).equals(expected));
    const fileAfter=await fileHandle.stat({bigint:true});aU13RegularFileCandidate(fileAfter,uid,expected.length);aU13FileSameCandidate(fileBefore,fileAfter);
    const fileNow=await aU13FileFsCandidate.lstat(target,{bigint:true});aU13RegularFileCandidate(fileNow,uid,expected.length);aU13FileSameCandidate(fileAfter,fileNow);
    const bindingsAfter=await bindingsHandle.stat({bigint:true});aU13DirectoryCandidate(bindingsAfter,uid);aU13FileSameCandidate(bindingsBefore,bindingsAfter);
    const bindingsNow=await aU13FileFsCandidate.lstat(bindings,{bigint:true});aU13DirectoryCandidate(bindingsNow,uid);aU13FileSameCandidate(bindingsAfter,bindingsNow);
    const rootAfter=await rootHandle.stat({bigint:true});aU13DirectoryCandidate(rootAfter,uid);aU13FileSameCandidate(rootBefore,rootAfter);
    const rootNow=await aU13FileFsCandidate.lstat(root,{bigint:true});aU13DirectoryCandidate(rootNow,uid);aU13FileSameCandidate(rootAfter,rootNow);
    aU13FileRequireCandidate(await aU13FileFsCandidate.realpath(root)===root);
  }catch(error){failed=true;primary=error;}
  for(let i=owned.length-1;i>=0;i--){const {edge,handle}=owned[i]!;try{await handle.close();}catch(error){cleanup.push(Object.freeze({edge,error}));if(!failed){failed=true;primary=error;}}}
  return Object.freeze({failed,primary,cleanup:Object.freeze(cleanup)});
}

export interface AU13FinalFileRoleCandidate {
  validateFinalBindingFile():Promise<void>;
  getFinalFileFailureAttachment():unknown;
}
interface AU13FinalFileRecordCandidate {
  readonly seal:AU13SealRecordCandidate;
  outcome:AU13FileOutcomeCandidate|null;
  attachment:object|null;
}
// The empty attachment keeps its A-local ledger alive without exposing fields.
const aU13FinalFileAttachmentsCandidate=new WeakMap<object,AU13FileOutcomeCandidate>();
