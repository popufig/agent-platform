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
import { parseCanonicalFinalV12ModelProfile, CanonicalFinalV12ModelProfileValidationError } from '../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts';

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
