// B1-local completed coverage candidate, not a production role or PSE reader.
import { types as nativeTypes } from 'node:util';

// B1 owns Session genesis and the allocator. Structural verification separately
// proves allocator -> PSE -> Session exact FKs in this same snapshot. This query
// supplies the missing Session -> allocator totality, not a second PSE scan.
const B1_SESSION_ALLOCATOR_GAPS_SQL = `SELECT 1 AS missing_allocator
FROM main.platform_sessions AS s
WHERE NOT EXISTS (
  SELECT 1 FROM main.platform_workspace_generation_allocators AS a
  WHERE CAST(a.org_id AS BLOB) = CAST(s.org_id AS BLOB)
    AND CAST(a.agent_id AS BLOB) = CAST(s.agent_id AS BLOB)
    AND CAST(a.session_id AS BLOB) = CAST(s.session_id AS BLOB)
)
ORDER BY CAST(s.org_id AS BLOB), CAST(s.agent_id AS BLOB), CAST(s.session_id AS BLOB)`;

class B1SessionAllocatorGapCandidate extends Error {
  constructor() { super('candidate B1 Session has no exact allocator'); }
}

// The iterable is the private fixed prepared statement's result, not an API
// parameter or callback given to provider/root. Consume it completely: a known
// gap cannot hide a later operational/native contract failure.
function assertB1SessionAllocatorCoverageCandidate(rows: Iterable<unknown>): void {
  let gap = false;
  for (const row of rows) {
    if (typeof row !== 'object' || row === null || nativeTypes.isProxy(row) ||
        ![Object.prototype, null].includes(Object.getPrototypeOf(row))) {
      throw new TypeError('B1 coverage native row contract');
    }
    const keys = Reflect.ownKeys(row);
    const descriptor = Object.getOwnPropertyDescriptor(row, 'missing_allocator');
    if (keys.length !== 1 || keys[0] !== 'missing_allocator' || !descriptor ||
        !('value' in descriptor) || !descriptor.enumerable || descriptor.value !== 1n) {
      throw new TypeError('B1 coverage fixed projection contract');
    }
    gap = true;
  }
  if (gap) throw new B1SessionAllocatorGapCandidate();
}

const B1_WORKSPACE_ALLOCATOR_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(next_manifest_generation) AS next_manifest_generation_storage,\n  next_manifest_generation AS next_manifest_generation_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value\nFROM main.platform_workspace_generation_allocators\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB)";
const B1_WORKSPACE_ALLOCATOR_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "next_manifest_generation_storage",
  "next_manifest_generation_value",
  "created_at_ms_storage",
  "created_at_ms_value"
]);

const B1_WORKSPACE_CANDIDATE_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(manifest_generation) AS manifest_generation_storage,\n  manifest_generation AS manifest_generation_value,\n  typeof(manifest_id) AS manifest_id_storage,\n  CAST(manifest_id AS BLOB) AS manifest_id_value,\n  typeof(mutation_id) AS mutation_id_storage,\n  CAST(mutation_id AS BLOB) AS mutation_id_value,\n  typeof(capture_operation_id) AS capture_operation_id_storage,\n  CAST(capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(deployment_epoch) AS deployment_epoch_storage,\n  deployment_epoch AS deployment_epoch_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(route_generation) AS route_generation_storage,\n  route_generation AS route_generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(route_deployment_epoch) AS route_deployment_epoch_storage,\n  route_deployment_epoch AS route_deployment_epoch_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(base_manifest_id) AS base_manifest_id_storage,\n  CAST(base_manifest_id AS BLOB) AS base_manifest_id_value,\n  typeof(base_workspace_version) AS base_workspace_version_storage,\n  base_workspace_version AS base_workspace_version_value,\n  typeof(object_key) AS object_key_storage,\n  CAST(object_key AS BLOB) AS object_key_value,\n  typeof(bundle_digest) AS bundle_digest_storage,\n  CAST(bundle_digest AS BLOB) AS bundle_digest_value,\n  typeof(bundle_byte_size) AS bundle_byte_size_storage,\n  bundle_byte_size AS bundle_byte_size_value,\n  typeof(file_count) AS file_count_storage,\n  file_count AS file_count_value,\n  typeof(directory_count) AS directory_count_storage,\n  directory_count AS directory_count_value,\n  typeof(base_image_digest) AS base_image_digest_storage,\n  CAST(base_image_digest AS BLOB) AS base_image_digest_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(claim_secret_hash) AS claim_secret_hash_storage,\n  CAST(claim_secret_hash AS BLOB) AS claim_secret_hash_value,\n  typeof(claim_expires_at_ms) AS claim_expires_at_ms_storage,\n  claim_expires_at_ms AS claim_expires_at_ms_value,\n  typeof(deletion_secret_hash) AS deletion_secret_hash_storage,\n  CAST(deletion_secret_hash AS BLOB) AS deletion_secret_hash_value,\n  typeof(deletion_claim_expires_at_ms) AS deletion_claim_expires_at_ms_storage,\n  deletion_claim_expires_at_ms AS deletion_claim_expires_at_ms_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value,\n  typeof(ready_at_ms) AS ready_at_ms_storage,\n  ready_at_ms AS ready_at_ms_value,\n  typeof(orphaned_at_ms) AS orphaned_at_ms_storage,\n  orphaned_at_ms AS orphaned_at_ms_value,\n  typeof(deleting_at_ms) AS deleting_at_ms_storage,\n  deleting_at_ms AS deleting_at_ms_value,\n  typeof(deleted_at_ms) AS deleted_at_ms_storage,\n  deleted_at_ms AS deleted_at_ms_value,\n  typeof(recoverable_manifest_generation) AS recoverable_manifest_generation_storage,\n  recoverable_manifest_generation AS recoverable_manifest_generation_value\nFROM main.platform_workspace_manifest_candidates\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), manifest_generation";
const B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "manifest_generation_storage",
  "manifest_generation_value",
  "manifest_id_storage",
  "manifest_id_value",
  "mutation_id_storage",
  "mutation_id_value",
  "capture_operation_id_storage",
  "capture_operation_id_value",
  "deployment_epoch_storage",
  "deployment_epoch_value",
  "route_id_storage",
  "route_id_value",
  "route_generation_storage",
  "route_generation_value",
  "sandbox_instance_id_storage",
  "sandbox_instance_id_value",
  "route_deployment_epoch_storage",
  "route_deployment_epoch_value",
  "config_version_storage",
  "config_version_value",
  "configuration_digest_storage",
  "configuration_digest_value",
  "resolved_bundle_digest_storage",
  "resolved_bundle_digest_value",
  "base_manifest_id_storage",
  "base_manifest_id_value",
  "base_workspace_version_storage",
  "base_workspace_version_value",
  "object_key_storage",
  "object_key_value",
  "bundle_digest_storage",
  "bundle_digest_value",
  "bundle_byte_size_storage",
  "bundle_byte_size_value",
  "file_count_storage",
  "file_count_value",
  "directory_count_storage",
  "directory_count_value",
  "base_image_digest_storage",
  "base_image_digest_value",
  "state_storage",
  "state_value",
  "claim_secret_hash_storage",
  "claim_secret_hash_value",
  "claim_expires_at_ms_storage",
  "claim_expires_at_ms_value",
  "deletion_secret_hash_storage",
  "deletion_secret_hash_value",
  "deletion_claim_expires_at_ms_storage",
  "deletion_claim_expires_at_ms_value",
  "created_at_ms_storage",
  "created_at_ms_value",
  "ready_at_ms_storage",
  "ready_at_ms_value",
  "orphaned_at_ms_storage",
  "orphaned_at_ms_value",
  "deleting_at_ms_storage",
  "deleting_at_ms_value",
  "deleted_at_ms_storage",
  "deleted_at_ms_value",
  "recoverable_manifest_generation_storage",
  "recoverable_manifest_generation_value"
]);

import { TextDecoder,types as b1WorkspaceUtil } from 'node:util';
class B1WorkspaceStoredCorruptionCandidate extends Error {
  constructor(){super('candidate stored B1 Workspace allocator/candidate corruption');}
}
function b1WorkspaceCorrupt():never {throw new B1WorkspaceStoredCorruptionCandidate();}
const b1WorkspaceTypedPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const b1WorkspaceBufferGetter=Object.getOwnPropertyDescriptor(b1WorkspaceTypedPrototype,'buffer')!.get!;
const b1WorkspaceOffsetGetter=Object.getOwnPropertyDescriptor(b1WorkspaceTypedPrototype,'byteOffset')!.get!;
const b1WorkspaceLengthGetter=Object.getOwnPropertyDescriptor(b1WorkspaceTypedPrototype,'byteLength')!.get!;
const b1WorkspaceResizableGetter=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')!.get!;
const b1WorkspaceDecoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const B1_WORKSPACE_MAX_I64=(1n<<63n)-1n;
function b1WorkspaceBytes(value:unknown,maximum:number):Uint8Array {
  if(typeof value!=='object'||value===null||b1WorkspaceUtil.isProxy(value)||!b1WorkspaceUtil.isUint8Array(value)||![Uint8Array.prototype,Buffer.prototype].includes(Object.getPrototypeOf(value)))throw new TypeError('B1 native bytes contract');
  const backing=Reflect.apply(b1WorkspaceBufferGetter,value,[]);
  if(!b1WorkspaceUtil.isArrayBuffer(backing)||Reflect.apply(b1WorkspaceResizableGetter,backing,[])!==false)throw new TypeError('B1 fixed byte backing contract');
  const length=Reflect.apply(b1WorkspaceLengthGetter,value,[]) as number;if(length<1||length>maximum)b1WorkspaceCorrupt();
  return new Uint8Array(new Uint8Array(backing,Reflect.apply(b1WorkspaceOffsetGetter,value,[]),length));
}
function b1WorkspaceRow(value:unknown,keys:readonly string[]):Record<string,unknown> {
  if(typeof value!=='object'||value===null||b1WorkspaceUtil.isProxy(value)||![Object.prototype,null].includes(Object.getPrototypeOf(value)))throw new TypeError('B1 native row contract');
  const own=Reflect.ownKeys(value);if(own.length!==keys.length||own.some((k,i)=>k!==keys[i]))throw new TypeError('B1 projection columns');
  for(const key of own){const d=Object.getOwnPropertyDescriptor(value,key)!;if(!('value'in d)||!d.enumerable)throw new TypeError('B1 projection accessor');}
  return value as Record<string,unknown>;
}
function b1WorkspaceStorage(row:Record<string,unknown>,column:string,required:string):unknown {
  const kind=row[column+'_storage'];if(!['null','integer','real','text','blob'].includes(kind as string))throw new TypeError('B1 storage observation contract');
  if(kind!==required)b1WorkspaceCorrupt();return row[column+'_value'];
}
function b1WorkspaceNull(row:Record<string,unknown>,column:string):boolean {
  if(row[column+'_storage']!=='null')return false;
  if(b1WorkspaceStorage(row,column,'null')!==null)throw new TypeError('B1 native null contract');return true;
}
function b1WorkspaceText(row:Record<string,unknown>,column:string,maximum=16384):string {
  const bytes=b1WorkspaceBytes(b1WorkspaceStorage(row,column,'text'),maximum);let text:string;
  try{text=b1WorkspaceDecoder.decode(bytes);}catch(error){if(error instanceof TypeError)b1WorkspaceCorrupt();throw error;}
  if(text.includes('\0')||!Buffer.from(text,'utf8').equals(bytes))b1WorkspaceCorrupt();return text;
}
function b1WorkspaceInteger(row:Record<string,unknown>,column:string,min:bigint,max=B1_WORKSPACE_MAX_I64):bigint {
  const value=b1WorkspaceStorage(row,column,'integer');if(typeof value!=='bigint'||value<-(1n<<63n)||value>B1_WORKSPACE_MAX_I64)throw new TypeError('B1 lossless signed-64 contract');
  if(value<min||value>max)b1WorkspaceCorrupt();return value;
}
function b1WorkspaceDigest(row:Record<string,unknown>,column:string):string {const s=b1WorkspaceText(row,column,64);if(!/^[0-9a-f]{64}$/u.test(s))b1WorkspaceCorrupt();return s;}
function b1WorkspaceNullableInteger(row:Record<string,unknown>,column:string,min:bigint):bigint|null {return b1WorkspaceNull(row,column)?null:b1WorkspaceInteger(row,column,min);}
function b1WorkspaceNullableText(row:Record<string,unknown>,column:string):string|null {return b1WorkspaceNull(row,column)?null:b1WorkspaceText(row,column);}
function b1WorkspaceScope(row:Record<string,unknown>):readonly string[] {return [b1WorkspaceText(row,'org_id'),b1WorkspaceText(row,'agent_id'),b1WorkspaceText(row,'session_id')];}
function assertCompletedB1WorkspaceRowsCandidate(allocatorRows:readonly unknown[],candidateRows:readonly unknown[]):void {
  const allocators=new Map<string,{next:bigint;generations:Set<bigint>}>();
  for(const value of allocatorRows){const row=b1WorkspaceRow(value,B1_WORKSPACE_ALLOCATOR_KEYS_CANDIDATE),key=JSON.stringify(b1WorkspaceScope(row));if(allocators.has(key))b1WorkspaceCorrupt();const next=b1WorkspaceInteger(row,'next_manifest_generation',1n);b1WorkspaceInteger(row,'created_at_ms',0n);allocators.set(key,{next,generations:new Set()});}
  const manifests=new Set<string>(),objects=new Set<string>(),mutations=new Set<string>(),captures=new Set<string>();
  for(const value of candidateRows){
    const row=b1WorkspaceRow(value,B1_WORKSPACE_CANDIDATE_KEYS_CANDIDATE),scope=b1WorkspaceScope(row),owner=allocators.get(JSON.stringify(scope));if(owner===undefined)b1WorkspaceCorrupt();
    const generation=b1WorkspaceInteger(row,'manifest_generation',1n,B1_WORKSPACE_MAX_I64-1n);
    if(generation>=owner.next||owner.generations.has(generation))b1WorkspaceCorrupt();owner.generations.add(generation);
    const manifest=b1WorkspaceText(row,'manifest_id',1024),mutation=b1WorkspaceText(row,'mutation_id'),capture=b1WorkspaceText(row,'capture_operation_id');
    const object=b1WorkspaceText(row,'object_key',16384),digest=b1WorkspaceDigest(row,'bundle_digest');
    for(const [set,key]of [[manifests,manifest],[objects,object],[mutations,mutation],[captures,capture]] as const){if(set.has(key))b1WorkspaceCorrupt();set.add(key);}
    const [org,agent,session]=scope.map(s=>Buffer.from(s,'utf8').toString('hex'));
    if(object!=='org/'+org+'/agent/'+agent+'/session/'+session+'/manifest-generation/'+generation.toString()+'/'+digest)b1WorkspaceCorrupt();
    b1WorkspaceInteger(row,'deployment_epoch',1n);b1WorkspaceInteger(row,'config_version',1n);b1WorkspaceDigest(row,'configuration_digest');b1WorkspaceDigest(row,'resolved_bundle_digest');b1WorkspaceDigest(row,'base_image_digest');
    b1WorkspaceNullableText(row,'base_manifest_id');b1WorkspaceInteger(row,'base_workspace_version',0n);
    const route=b1WorkspaceNullableText(row,'route_id'),routeGeneration=b1WorkspaceNullableInteger(row,'route_generation',1n),sandbox=b1WorkspaceNullableText(row,'sandbox_instance_id'),routeEpoch=b1WorkspaceNullableInteger(row,'route_deployment_epoch',1n);
    const routeNulls=[route,routeGeneration,sandbox,routeEpoch].filter(v=>v===null).length;if(routeNulls!==0&&routeNulls!==4)b1WorkspaceCorrupt();
    b1WorkspaceInteger(row,'bundle_byte_size',0n,1073741824n);const files=b1WorkspaceInteger(row,'file_count',0n,1000000n),directories=b1WorkspaceInteger(row,'directory_count',0n,1000000n);if(files+directories>1000000n)b1WorkspaceCorrupt();
    const state=b1WorkspaceText(row,'state',8);if(!['BUILDING','READY','ORPHANED','DELETING','DELETED'].includes(state))b1WorkspaceCorrupt();
    const secret=(column:string):boolean=>{if(b1WorkspaceNull(row,column))return false;if(b1WorkspaceBytes(b1WorkspaceStorage(row,column,'blob'),32).length!==32)b1WorkspaceCorrupt();return true;};
    const claim=secret('claim_secret_hash'),deletion=secret('deletion_secret_hash'),claimExpires=b1WorkspaceNullableInteger(row,'claim_expires_at_ms',0n),deletionExpires=b1WorkspaceNullableInteger(row,'deletion_claim_expires_at_ms',0n);
    const created=b1WorkspaceInteger(row,'created_at_ms',0n),ready=b1WorkspaceNullableInteger(row,'ready_at_ms',0n),orphaned=b1WorkspaceNullableInteger(row,'orphaned_at_ms',0n),deleting=b1WorkspaceNullableInteger(row,'deleting_at_ms',0n),deleted=b1WorkspaceNullableInteger(row,'deleted_at_ms',0n);
    if((ready!==null&&ready<created)||(orphaned!==null&&orphaned<created)||(deleting!==null&&(orphaned===null||deleting<orphaned))||(deleted!==null&&(deleting===null||deleted<deleting)))b1WorkspaceCorrupt();
    if(state==='BUILDING'){if(!claim||claimExpires===null||claimExpires<=created||ready!==null||orphaned!==null||deleting!==null||deleted!==null)b1WorkspaceCorrupt();}
    else {
      if(claim||claimExpires!==null)b1WorkspaceCorrupt();
      if(state==='READY'){if(ready===null||orphaned!==null||deleting!==null||deleted!==null)b1WorkspaceCorrupt();}
      else if(orphaned===null||(state==='ORPHANED'&&(deleting!==null||deleted!==null))||(state==='DELETING'&&(deleting===null||deleted!==null))||(state==='DELETED'&&(deleting===null||deleted===null)))b1WorkspaceCorrupt();
    }
    if(state==='DELETING'){if(!deletion||deletionExpires===null||deleting===null||deletionExpires<=deleting)b1WorkspaceCorrupt();}
    else if(deletion||deletionExpires!==null)b1WorkspaceCorrupt();
    const recoverable=b1WorkspaceNullableInteger(row,'recoverable_manifest_generation',1n);if(recoverable!==(['BUILDING','READY'].includes(state)?generation:null))b1WorkspaceCorrupt();
  }
  for(const owner of allocators.values())if(BigInt(owner.generations.size)!==owner.next-1n)b1WorkspaceCorrupt();
}
