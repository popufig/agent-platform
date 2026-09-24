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

const B1_WORKSPACE_OPERATION_SQL_CANDIDATE="SELECT\n  typeof(rowid) AS rowid_storage,\n  rowid AS rowid_value,\n  typeof(operation_id) AS operation_id_storage,\n  CAST(operation_id AS BLOB) AS operation_id_value,\n  typeof(mutation_id) AS mutation_id_storage,\n  CAST(mutation_id AS BLOB) AS mutation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(kind) AS kind_storage,\n  CAST(kind AS BLOB) AS kind_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(candidate_generation) AS candidate_generation_storage,\n  candidate_generation AS candidate_generation_value,\n  typeof(expected_manifest_id) AS expected_manifest_id_storage,\n  CAST(expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(expected_workspace_revision) AS expected_workspace_revision_storage,\n  expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(principal_kind) AS principal_kind_storage,\n  CAST(principal_kind AS BLOB) AS principal_kind_value,\n  typeof(principal_id) AS principal_id_storage,\n  CAST(principal_id AS BLOB) AS principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(target_route_id) AS target_route_id_storage,\n  CAST(target_route_id AS BLOB) AS target_route_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(restore_destination_root) AS restore_destination_root_storage,\n  CAST(restore_destination_root AS BLOB) AS restore_destination_root_value,\n  typeof(restore_staging_root) AS restore_staging_root_storage,\n  CAST(restore_staging_root AS BLOB) AS restore_staging_root_value,\n  typeof(scope_kind) AS scope_kind_storage,\n  CAST(scope_kind AS BLOB) AS scope_kind_value,\n  typeof(batch_kind) AS batch_kind_storage,\n  CAST(batch_kind AS BLOB) AS batch_kind_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(batch_member_ordinal) AS batch_member_ordinal_storage,\n  batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(route_generation) AS route_generation_storage,\n  route_generation AS route_generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(startup_deployment_epoch) AS startup_deployment_epoch_storage,\n  startup_deployment_epoch AS startup_deployment_epoch_value,\n  typeof(session_lazy_startup_id) AS session_lazy_startup_id_storage,\n  CAST(session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(failed_recovery_operation_id) AS failed_recovery_operation_id_storage,\n  CAST(failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(session_admin_startup_id) AS session_admin_startup_id_storage,\n  CAST(session_admin_startup_id AS BLOB) AS session_admin_startup_id_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value,\n  typeof(error_code) AS error_code_storage,\n  CAST(error_code AS BLOB) AS error_code_value,\n  typeof(error_detail) AS error_detail_storage,\n  CAST(error_detail AS BLOB) AS error_detail_value,\n  typeof(started_at_ms) AS started_at_ms_storage,\n  started_at_ms AS started_at_ms_value,\n  typeof(finished_at_ms) AS finished_at_ms_storage,\n  finished_at_ms AS finished_at_ms_value,\n  typeof(rotate_operation_id) AS rotate_operation_id_storage,\n  CAST(rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(rotate_step_ordinal) AS rotate_step_ordinal_storage,\n  rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(rotate_scope_claim_id) AS rotate_scope_claim_id_storage,\n  CAST(rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage,\n  rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(rotate_scope_id) AS rotate_scope_id_storage,\n  CAST(rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(rotate_scope_claim_kind) AS rotate_scope_claim_kind_storage,\n  CAST(rotate_scope_claim_kind AS BLOB) AS rotate_scope_claim_kind_value,\n  typeof(rotate_scope_claim_shape) AS rotate_scope_claim_shape_storage,\n  CAST(rotate_scope_claim_shape AS BLOB) AS rotate_scope_claim_shape_value,\n  typeof(rotate_immutable_request_digest) AS rotate_immutable_request_digest_storage,\n  CAST(rotate_immutable_request_digest AS BLOB) AS rotate_immutable_request_digest_value,\n  typeof(rotate_child_kind) AS rotate_child_kind_storage,\n  CAST(rotate_child_kind AS BLOB) AS rotate_child_kind_value,\n  typeof(rotate_child_authority_id) AS rotate_child_authority_id_storage,\n  CAST(rotate_child_authority_id AS BLOB) AS rotate_child_authority_id_value,\n  typeof(rotate_creator_executor_epoch) AS rotate_creator_executor_epoch_storage,\n  rotate_creator_executor_epoch AS rotate_creator_executor_epoch_value,\n  typeof(rotate_creator_deployment_epoch) AS rotate_creator_deployment_epoch_storage,\n  rotate_creator_deployment_epoch AS rotate_creator_deployment_epoch_value,\n  typeof(rotate_immutable_child_digest) AS rotate_immutable_child_digest_storage,\n  CAST(rotate_immutable_child_digest AS BLOB) AS rotate_immutable_child_digest_value\nFROM main.workspace_operations\nORDER BY CAST(operation_id AS BLOB)";
const B1_WORKSPACE_OPERATION_KEYS_CANDIDATE=Object.freeze([
  "rowid_storage",
  "rowid_value",
  "operation_id_storage",
  "operation_id_value",
  "mutation_id_storage",
  "mutation_id_value",
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "kind_storage",
  "kind_value",
  "state_storage",
  "state_value",
  "candidate_generation_storage",
  "candidate_generation_value",
  "expected_manifest_id_storage",
  "expected_manifest_id_value",
  "expected_workspace_revision_storage",
  "expected_workspace_revision_value",
  "principal_kind_storage",
  "principal_kind_value",
  "principal_id_storage",
  "principal_id_value",
  "trace_id_storage",
  "trace_id_value",
  "target_route_id_storage",
  "target_route_id_value",
  "retirement_id_storage",
  "retirement_id_value",
  "restore_destination_root_storage",
  "restore_destination_root_value",
  "restore_staging_root_storage",
  "restore_staging_root_value",
  "scope_kind_storage",
  "scope_kind_value",
  "batch_kind_storage",
  "batch_kind_value",
  "scope_id_storage",
  "scope_id_value",
  "scope_epoch_storage",
  "scope_epoch_value",
  "batch_id_storage",
  "batch_id_value",
  "batch_member_ordinal_storage",
  "batch_member_ordinal_value",
  "route_generation_storage",
  "route_generation_value",
  "sandbox_instance_id_storage",
  "sandbox_instance_id_value",
  "config_version_storage",
  "config_version_value",
  "configuration_digest_storage",
  "configuration_digest_value",
  "resolved_bundle_digest_storage",
  "resolved_bundle_digest_value",
  "startup_deployment_epoch_storage",
  "startup_deployment_epoch_value",
  "session_lazy_startup_id_storage",
  "session_lazy_startup_id_value",
  "failed_recovery_operation_id_storage",
  "failed_recovery_operation_id_value",
  "session_admin_startup_id_storage",
  "session_admin_startup_id_value",
  "immutable_input_digest_storage",
  "immutable_input_digest_value",
  "error_code_storage",
  "error_code_value",
  "error_detail_storage",
  "error_detail_value",
  "started_at_ms_storage",
  "started_at_ms_value",
  "finished_at_ms_storage",
  "finished_at_ms_value",
  "rotate_operation_id_storage",
  "rotate_operation_id_value",
  "rotate_step_ordinal_storage",
  "rotate_step_ordinal_value",
  "rotate_scope_claim_id_storage",
  "rotate_scope_claim_id_value",
  "rotate_scope_claim_epoch_storage",
  "rotate_scope_claim_epoch_value",
  "rotate_scope_id_storage",
  "rotate_scope_id_value",
  "rotate_scope_claim_kind_storage",
  "rotate_scope_claim_kind_value",
  "rotate_scope_claim_shape_storage",
  "rotate_scope_claim_shape_value",
  "rotate_immutable_request_digest_storage",
  "rotate_immutable_request_digest_value",
  "rotate_child_kind_storage",
  "rotate_child_kind_value",
  "rotate_child_authority_id_storage",
  "rotate_child_authority_id_value",
  "rotate_creator_executor_epoch_storage",
  "rotate_creator_executor_epoch_value",
  "rotate_creator_deployment_epoch_storage",
  "rotate_creator_deployment_epoch_value",
  "rotate_immutable_child_digest_storage",
  "rotate_immutable_child_digest_value"
]);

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

const B1_WORKSPACE_CAPTURE_PURPOSE_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(admin_operation_id) AS admin_operation_id_storage,\n  CAST(admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(admission_deployment_epoch) AS admission_deployment_epoch_storage,\n  admission_deployment_epoch AS admission_deployment_epoch_value,\n  typeof(expected_lifecycle_state) AS expected_lifecycle_state_storage,\n  CAST(expected_lifecycle_state AS BLOB) AS expected_lifecycle_state_value,\n  typeof(expected_row_version) AS expected_row_version_storage,\n  expected_row_version AS expected_row_version_value,\n  typeof(expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage,\n  CAST(expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(route_deployment_epoch) AS route_deployment_epoch_storage,\n  route_deployment_epoch AS route_deployment_epoch_value,\n  typeof(base_transcript_version) AS base_transcript_version_storage,\n  base_transcript_version AS base_transcript_version_value,\n  typeof(base_transcript_head_entry_id) AS base_transcript_head_entry_id_storage,\n  CAST(base_transcript_head_entry_id AS BLOB) AS base_transcript_head_entry_id_value,\n  typeof(base_workspace_version) AS base_workspace_version_storage,\n  base_workspace_version AS base_workspace_version_value,\n  typeof(base_workspace_manifest_id) AS base_workspace_manifest_id_storage,\n  CAST(base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(workspace_operation_id) AS workspace_operation_id_storage,\n  CAST(workspace_operation_id AS BLOB) AS workspace_operation_id_value\nFROM main.platform_claim_workspace_capture_mutation_purposes\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(admin_operation_id AS BLOB)";
const B1_WORKSPACE_CAPTURE_PURPOSE_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "admin_operation_id_storage",
  "admin_operation_id_value",
  "admission_deployment_epoch_storage",
  "admission_deployment_epoch_value",
  "expected_lifecycle_state_storage",
  "expected_lifecycle_state_value",
  "expected_row_version_storage",
  "expected_row_version_value",
  "expected_previous_reconciliation_id_storage",
  "expected_previous_reconciliation_id_value",
  "config_version_storage",
  "config_version_value",
  "configuration_digest_storage",
  "configuration_digest_value",
  "resolved_bundle_digest_storage",
  "resolved_bundle_digest_value",
  "route_id_storage",
  "route_id_value",
  "generation_storage",
  "generation_value",
  "sandbox_instance_id_storage",
  "sandbox_instance_id_value",
  "route_deployment_epoch_storage",
  "route_deployment_epoch_value",
  "base_transcript_version_storage",
  "base_transcript_version_value",
  "base_transcript_head_entry_id_storage",
  "base_transcript_head_entry_id_value",
  "base_workspace_version_storage",
  "base_workspace_version_value",
  "base_workspace_manifest_id_storage",
  "base_workspace_manifest_id_value",
  "retirement_id_storage",
  "retirement_id_value",
  "workspace_operation_id_storage",
  "workspace_operation_id_value"
]);

const B1_WORKSPACE_RESTORE_PURPOSE_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(admin_operation_id) AS admin_operation_id_storage,\n  CAST(admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(admission_deployment_epoch) AS admission_deployment_epoch_storage,\n  admission_deployment_epoch AS admission_deployment_epoch_value,\n  typeof(expected_lifecycle_state) AS expected_lifecycle_state_storage,\n  CAST(expected_lifecycle_state AS BLOB) AS expected_lifecycle_state_value,\n  typeof(expected_row_version) AS expected_row_version_storage,\n  expected_row_version AS expected_row_version_value,\n  typeof(expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage,\n  CAST(expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(route_deployment_epoch) AS route_deployment_epoch_storage,\n  route_deployment_epoch AS route_deployment_epoch_value,\n  typeof(base_transcript_version) AS base_transcript_version_storage,\n  base_transcript_version AS base_transcript_version_value,\n  typeof(base_transcript_head_entry_id) AS base_transcript_head_entry_id_storage,\n  CAST(base_transcript_head_entry_id AS BLOB) AS base_transcript_head_entry_id_value,\n  typeof(base_workspace_version) AS base_workspace_version_storage,\n  base_workspace_version AS base_workspace_version_value,\n  typeof(base_workspace_manifest_id) AS base_workspace_manifest_id_storage,\n  CAST(base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(workspace_operation_id) AS workspace_operation_id_storage,\n  CAST(workspace_operation_id AS BLOB) AS workspace_operation_id_value\nFROM main.platform_claim_restore_mutation_purposes\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(admin_operation_id AS BLOB)";
const B1_WORKSPACE_RESTORE_PURPOSE_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "admin_operation_id_storage",
  "admin_operation_id_value",
  "admission_deployment_epoch_storage",
  "admission_deployment_epoch_value",
  "expected_lifecycle_state_storage",
  "expected_lifecycle_state_value",
  "expected_row_version_storage",
  "expected_row_version_value",
  "expected_previous_reconciliation_id_storage",
  "expected_previous_reconciliation_id_value",
  "config_version_storage",
  "config_version_value",
  "configuration_digest_storage",
  "configuration_digest_value",
  "resolved_bundle_digest_storage",
  "resolved_bundle_digest_value",
  "route_id_storage",
  "route_id_value",
  "generation_storage",
  "generation_value",
  "sandbox_instance_id_storage",
  "sandbox_instance_id_value",
  "route_deployment_epoch_storage",
  "route_deployment_epoch_value",
  "base_transcript_version_storage",
  "base_transcript_version_value",
  "base_transcript_head_entry_id_storage",
  "base_transcript_head_entry_id_value",
  "base_workspace_version_storage",
  "base_workspace_version_value",
  "base_workspace_manifest_id_storage",
  "base_workspace_manifest_id_value",
  "workspace_operation_id_storage",
  "workspace_operation_id_value"
]);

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

const B1_CAPTURE_RECOVERY_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(capture_operation_id) AS capture_operation_id_storage,\n  CAST(capture_operation_id AS BLOB) AS capture_operation_id_value,\n  typeof(capture_admin_operation_id) AS capture_admin_operation_id_storage,\n  CAST(capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(candidate_generation) AS candidate_generation_storage,\n  candidate_generation AS candidate_generation_value,\n  typeof(base_workspace_version) AS base_workspace_version_storage,\n  base_workspace_version AS base_workspace_version_value,\n  typeof(base_workspace_manifest_id) AS base_workspace_manifest_id_storage,\n  CAST(base_workspace_manifest_id AS BLOB) AS base_workspace_manifest_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value,\n  typeof(source_context_digest) AS source_context_digest_storage,\n  CAST(source_context_digest AS BLOB) AS source_context_digest_value,\n  typeof(service_principal_id) AS service_principal_id_storage,\n  CAST(service_principal_id AS BLOB) AS service_principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(reason) AS reason_storage,\n  CAST(reason AS BLOB) AS reason_value,\n  typeof(creator_deployment_epoch) AS creator_deployment_epoch_storage,\n  creator_deployment_epoch AS creator_deployment_epoch_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(terminal_capture_result) AS terminal_capture_result_storage,\n  CAST(terminal_capture_result AS BLOB) AS terminal_capture_result_value,\n  typeof(terminal_lifecycle_state) AS terminal_lifecycle_state_storage,\n  CAST(terminal_lifecycle_state AS BLOB) AS terminal_lifecycle_state_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value,\n  typeof(completed_at_ms) AS completed_at_ms_storage,\n  completed_at_ms AS completed_at_ms_value,\n  typeof(source_mutation_status) AS source_mutation_status_storage,\n  CAST(source_mutation_status AS BLOB) AS source_mutation_status_value,\n  typeof(required_running_workspace_state) AS required_running_workspace_state_storage,\n  CAST(required_running_workspace_state AS BLOB) AS required_running_workspace_state_value,\n  typeof(required_unsettled_candidate_generation) AS required_unsettled_candidate_generation_storage,\n  required_unsettled_candidate_generation AS required_unsettled_candidate_generation_value,\n  typeof(required_capturing_lifecycle_state) AS required_capturing_lifecycle_state_storage,\n  CAST(required_capturing_lifecycle_state AS BLOB) AS required_capturing_lifecycle_state_value,\n  typeof(required_unsettled_mutation_status) AS required_unsettled_mutation_status_storage,\n  CAST(required_unsettled_mutation_status AS BLOB) AS required_unsettled_mutation_status_value\nFROM main.platform_workspace_capture_recoveries\nORDER BY CAST(recovery_operation_id AS BLOB)";
const B1_CAPTURE_RECOVERY_KEYS_CANDIDATE=Object.freeze([
  "recovery_operation_id_storage",
  "recovery_operation_id_value",
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "capture_operation_id_storage",
  "capture_operation_id_value",
  "capture_admin_operation_id_storage",
  "capture_admin_operation_id_value",
  "retirement_id_storage",
  "retirement_id_value",
  "candidate_generation_storage",
  "candidate_generation_value",
  "base_workspace_version_storage",
  "base_workspace_version_value",
  "base_workspace_manifest_id_storage",
  "base_workspace_manifest_id_value",
  "source_cwd_storage",
  "source_cwd_value",
  "source_agent_env_json_storage",
  "source_agent_env_json_value",
  "source_context_digest_storage",
  "source_context_digest_value",
  "service_principal_id_storage",
  "service_principal_id_value",
  "trace_id_storage",
  "trace_id_value",
  "reason_storage",
  "reason_value",
  "creator_deployment_epoch_storage",
  "creator_deployment_epoch_value",
  "state_storage",
  "state_value",
  "terminal_capture_result_storage",
  "terminal_capture_result_value",
  "terminal_lifecycle_state_storage",
  "terminal_lifecycle_state_value",
  "created_at_ms_storage",
  "created_at_ms_value",
  "completed_at_ms_storage",
  "completed_at_ms_value",
  "source_mutation_status_storage",
  "source_mutation_status_value",
  "required_running_workspace_state_storage",
  "required_running_workspace_state_value",
  "required_unsettled_candidate_generation_storage",
  "required_unsettled_candidate_generation_value",
  "required_capturing_lifecycle_state_storage",
  "required_capturing_lifecycle_state_value",
  "required_unsettled_mutation_status_storage",
  "required_unsettled_mutation_status_value"
]);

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

const B1_CONTEXT_STARTUP_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(startup_id) AS startup_id_storage,\n  CAST(startup_id AS BLOB) AS startup_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value,\n  typeof(source_context_digest) AS source_context_digest_storage,\n  CAST(source_context_digest AS BLOB) AS source_context_digest_value\nFROM main.platform_session_route_startups\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(startup_id AS BLOB)";
const B1_CONTEXT_STARTUP_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "startup_id_storage",
  "startup_id_value",
  "source_cwd_storage",
  "source_cwd_value",
  "source_agent_env_json_storage",
  "source_agent_env_json_value",
  "source_context_digest_storage",
  "source_context_digest_value"
]);

const B1_CONTEXT_RETIREMENT_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value,\n  typeof(source_context_digest) AS source_context_digest_storage,\n  CAST(source_context_digest AS BLOB) AS source_context_digest_value\nFROM main.platform_session_route_retirements\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(retirement_id AS BLOB)";
const B1_CONTEXT_RETIREMENT_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "retirement_id_storage",
  "retirement_id_value",
  "source_cwd_storage",
  "source_cwd_value",
  "source_agent_env_json_storage",
  "source_agent_env_json_value",
  "source_context_digest_storage",
  "source_context_digest_value"
]);

const B1_CONTEXT_FLEET_RETIREMENT_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value\nFROM main.route_retirements\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(retirement_id AS BLOB)";
const B1_CONTEXT_FLEET_RETIREMENT_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "retirement_id_storage",
  "retirement_id_value",
  "source_cwd_storage",
  "source_cwd_value",
  "source_agent_env_json_storage",
  "source_agent_env_json_value"
]);

const B1_CONTEXT_LAZY_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(lazy_startup_id) AS lazy_startup_id_storage,\n  CAST(lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value,\n  typeof(source_context_digest) AS source_context_digest_storage,\n  CAST(source_context_digest AS BLOB) AS source_context_digest_value\nFROM main.platform_session_lazy_startups\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(lazy_startup_id AS BLOB)";
const B1_CONTEXT_LAZY_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "lazy_startup_id_storage",
  "lazy_startup_id_value",
  "source_cwd_storage",
  "source_cwd_value",
  "source_agent_env_json_storage",
  "source_agent_env_json_value",
  "source_context_digest_storage",
  "source_context_digest_value"
]);

const B1_CONTEXT_FAILED_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value,\n  typeof(source_context_digest) AS source_context_digest_storage,\n  CAST(source_context_digest AS BLOB) AS source_context_digest_value\nFROM main.platform_session_lifecycle_recovery_operations\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(recovery_operation_id AS BLOB)";
const B1_CONTEXT_FAILED_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "recovery_operation_id_storage",
  "recovery_operation_id_value",
  "source_cwd_storage",
  "source_cwd_value",
  "source_agent_env_json_storage",
  "source_agent_env_json_value",
  "source_context_digest_storage",
  "source_context_digest_value"
]);

const B1_CONTEXT_ROUTE_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(scope_kind) AS scope_kind_storage,\n  CAST(scope_kind AS BLOB) AS scope_kind_value,\n  typeof(fleet_source_lifecycle_state) AS fleet_source_lifecycle_state_storage,\n  CAST(fleet_source_lifecycle_state AS BLOB) AS fleet_source_lifecycle_state_value,\n  typeof(fleet_source_cwd) AS fleet_source_cwd_storage,\n  CAST(fleet_source_cwd AS BLOB) AS fleet_source_cwd_value,\n  typeof(fleet_source_agent_env_json) AS fleet_source_agent_env_json_storage,\n  CAST(fleet_source_agent_env_json AS BLOB) AS fleet_source_agent_env_json_value\nFROM main.route_generations\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB), CAST(route_id AS BLOB)";
const B1_CONTEXT_ROUTE_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "route_id_storage",
  "route_id_value",
  "scope_kind_storage",
  "scope_kind_value",
  "fleet_source_lifecycle_state_storage",
  "fleet_source_lifecycle_state_value",
  "fleet_source_cwd_storage",
  "fleet_source_cwd_value",
  "fleet_source_agent_env_json_storage",
  "fleet_source_agent_env_json_value"
]);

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

const B1_CURRENT_CONTEXT_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(cwd) AS cwd_storage,\n  CAST(cwd AS BLOB) AS cwd_value,\n  typeof(agent_env_json) AS agent_env_json_storage,\n  CAST(agent_env_json AS BLOB) AS agent_env_json_value\nFROM main.platform_session_execution\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB)";
const B1_CURRENT_CONTEXT_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "cwd_storage",
  "cwd_value",
  "agent_env_json_storage",
  "agent_env_json_value"
]);

import {createRequire as b1ContextCreateRequire} from 'node:module';
import type B1ContextBetter from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import {assertRegistryJointDatabaseSessionLifetimePairActiveV12} from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type {RegistryJointDatabaseSessionLifetimeV12,RegistryJointDatabaseSessionLifetimeAcceptorV12} from './.stage-05-frame-auth-literal-draft-20260921.ts';
// Research spelling only; complete F18 must retain the one fixed production driver edge.
const B1ContextBetterDriverCandidate=b1ContextCreateRequire(import.meta.url)('../../skeleton/runtime/node_modules/better-sqlite3') as typeof B1ContextBetter;
const b1ContextPrepareCandidate=B1ContextBetterDriverCandidate.prototype.prepare;
function assertCompletedB1CurrentContextRowsCandidate(rows:readonly unknown[]):void {
  for(const value of rows){const row=b1WorkspaceRow(value,B1_CURRENT_CONTEXT_KEYS_CANDIDATE);b1WorkspaceScope(row);assertB1CanonicalContextCandidate(row,'cwd','agent_env_json',null);}
}
// Private prototype for the X05 component of C05, not an additional provider position.
interface CompletedB1CurrentContextRoleCandidate {assertCompletedB1CurrentContexts():void;}
interface CompletedB1CurrentContextFactoryCandidate {
  createCompletedB1CurrentContext(lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:B1ContextBetter.Database):CompletedB1CurrentContextRoleCandidate;
  assertCompletedB1CurrentContextRole(role:CompletedB1CurrentContextRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void;
}
interface CompletedB1CurrentContextRecordCandidate {
  readonly factory:CompletedB1CurrentContextFactoryCandidate;
  readonly phase:'COMPLETED';
  readonly lifetime:RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly statement:B1ContextBetter.Statement;
}
const completedB1CurrentContextRolesCandidate=new WeakMap<object,CompletedB1CurrentContextRecordCandidate>();
function requireCompletedB1CurrentContextCandidate(role:CompletedB1CurrentContextRoleCandidate):CompletedB1CurrentContextRecordCandidate {
  const record=completedB1CurrentContextRolesCandidate.get(role);
  if(record===undefined||record.phase!=='COMPLETED')throw new TypeError('B1 current-context role is not genuine');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);
  return record;
}
function publishCompletedB1CurrentContextCandidate(record:CompletedB1CurrentContextRecordCandidate):CompletedB1CurrentContextRoleCandidate {
  const role:CompletedB1CurrentContextRoleCandidate=Object.freeze({
    assertCompletedB1CurrentContexts(this:CompletedB1CurrentContextRoleCandidate):void {
      const own=requireCompletedB1CurrentContextCandidate(this);
      if(this!==role||own!==record)throw new TypeError('B1 current-context method receiver');
      const rows=own.statement.all();
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(own.lifetime,own.acceptor);
      assertCompletedB1CurrentContextRowsCandidate(rows);
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(own.lifetime,own.acceptor);
    },
  });
  completedB1CurrentContextRolesCandidate.set(role,record);return role;
}
function createCompletedB1CurrentContextFactoryCandidate():CompletedB1CurrentContextFactoryCandidate {
  const factory:CompletedB1CurrentContextFactoryCandidate=Object.freeze({
    createCompletedB1CurrentContext(this:CompletedB1CurrentContextFactoryCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:B1ContextBetter.Database):CompletedB1CurrentContextRoleCandidate {
      if(this!==factory)throw new TypeError('B1 current-context factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(typeof raw!=='object'||raw===null||b1WorkspaceUtil.isProxy(raw)||!(raw instanceof B1ContextBetterDriverCandidate))throw new TypeError('B1 current-context native driver');
      const statement=Reflect.apply(b1ContextPrepareCandidate,raw,[B1_CURRENT_CONTEXT_SQL_CANDIDATE]) as B1ContextBetter.Statement;
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      return publishCompletedB1CurrentContextCandidate(Object.freeze({factory,phase:'COMPLETED',lifetime,acceptor,statement}));
    },
    assertCompletedB1CurrentContextRole(this:CompletedB1CurrentContextFactoryCandidate,role:CompletedB1CurrentContextRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void {
      if(this!==factory)throw new TypeError('B1 current-context factory receiver');
      const record=requireCompletedB1CurrentContextCandidate(role);
      if(record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor)throw new TypeError('B1 current-context expected factory/session mismatch');
    },
  });return factory;
}

// Research-only fixed B1-local relations over complete decoded component sets.
// No discovery, generic resolver, peer reader, lease test or recovery action.
interface StartupRecoveryParentLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly startupId: string;
  readonly adminOperationId: string;
  readonly recoveryEpoch: bigint;
  readonly selectedRecoveryId: string | null;
  readonly originalAbandonedStatus: 'ABORTED' | 'EXPIRED' | null;
}
interface StartupRecoveryLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly startupId: string;
  readonly recoveryOperationId: string;
  readonly recoveryEpoch: bigint;
  readonly previousRecoveryId: string | null;
  readonly adminOperationId: string;
  readonly abandonedAdminOperationId: string;
  readonly abandonedStatus: 'ABORTED' | 'EXPIRED';
  readonly state: 'RUNNING' | 'CLEANING' | 'OBSERVED' | 'COMPLETE' | 'ABORTED' | 'EXPIRED';
}
function startupRecoveryRelationsMatchV12(
  parents: readonly StartupRecoveryParentLocalV12[], rows: readonly StartupRecoveryLocalV12[],
): boolean {
  const byParent = new Map<string, StartupRecoveryParentLocalV12>();
  for (const parent of parents) {
    if (byParent.has(parent.startupId)) return false;
    byParent.set(parent.startupId, parent);
  }
  const byId = new Map<string, StartupRecoveryLocalV12>();
  const epochs = new Map<string, Map<bigint, StartupRecoveryLocalV12>>();
  const admins = new Set<string>();
  for (const row of rows) {
    const parent = byParent.get(row.startupId);
    if (parent === undefined || row.orgId !== parent.orgId || row.agentId !== parent.agentId || row.sessionId !== parent.sessionId ||
        row.recoveryEpoch < 1n || row.recoveryEpoch > parent.recoveryEpoch || byId.has(row.recoveryOperationId) ||
        admins.has(row.adminOperationId) || row.adminOperationId === parent.adminOperationId ||
        row.adminOperationId === row.abandonedAdminOperationId) return false;
    let members = epochs.get(row.startupId);
    if (members === undefined) { members = new Map(); epochs.set(row.startupId, members); }
    if (members.has(row.recoveryEpoch)) return false;
    members.set(row.recoveryEpoch, row); byId.set(row.recoveryOperationId, row); admins.add(row.adminOperationId);
  }
  for (const row of rows) {
    const parent = byParent.get(row.startupId)!;
    if (row.recoveryEpoch === 1n) {
      if (row.previousRecoveryId !== null || row.abandonedAdminOperationId !== parent.adminOperationId ||
          row.abandonedStatus !== parent.originalAbandonedStatus) return false;
    } else {
      if (row.previousRecoveryId === null) return false;
      const previous = byId.get(row.previousRecoveryId);
      if (previous === undefined || previous.startupId !== row.startupId || previous.recoveryEpoch !== row.recoveryEpoch - 1n ||
          previous.adminOperationId !== row.abandonedAdminOperationId || previous.state !== row.abandonedStatus) return false;
    }
  }
  for (const parent of parents) {
    const members = epochs.get(parent.startupId);
    if (parent.recoveryEpoch < 0n || BigInt(members?.size ?? 0) !== parent.recoveryEpoch) return false;
    if (parent.recoveryEpoch === 0n) {
      if (parent.selectedRecoveryId !== null || parent.originalAbandonedStatus !== null) return false;
    } else if (parent.selectedRecoveryId === null ||
        members?.get(parent.recoveryEpoch)?.recoveryOperationId !== parent.selectedRecoveryId) return false;
  }
  return true;
}

interface RetirementRecoveryParentLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly retirementId: string;
  readonly captureAdminOperationId: string;
  readonly terminalAdminOperationId: string | null;
  readonly recoveryEpoch: bigint;
  readonly selectedRecoveryId: string | null;
  readonly recoverySourceState: 'INTENDED' | 'FROZEN' | 'CAPTURING' | 'REMOVING' | 'REMOVED' | null;
}
interface RetirementRecoveryLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly retirementId: string;
  readonly recoveryOperationId: string;
  readonly recoveryEpoch: bigint;
  readonly previousRecoveryId: string | null;
  readonly adminOperationId: string;
  readonly abandonedAdminOperationId: string;
  readonly abandonedStatus: 'ABORTED' | 'EXPIRED';
  readonly state: 'RUNNING' | 'OBSERVED' | 'COMPLETED' | 'ABORTED' | 'EXPIRED';
  readonly sourceRetirementState: 'INTENDED' | 'FROZEN' | 'CAPTURING' | 'REMOVING' | 'REMOVED';
}
function retirementRecoveryRelationsMatchV12(
  parents: readonly RetirementRecoveryParentLocalV12[], rows: readonly RetirementRecoveryLocalV12[],
): boolean {
  const byParent = new Map<string, RetirementRecoveryParentLocalV12>();
  for (const parent of parents) {
    if (byParent.has(parent.retirementId)) return false;
    byParent.set(parent.retirementId, parent);
  }
  const byId = new Map<string, RetirementRecoveryLocalV12>();
  const epochs = new Map<string, Map<bigint, RetirementRecoveryLocalV12>>();
  const admins = new Set<string>();
  for (const row of rows) {
    const parent = byParent.get(row.retirementId);
    if (parent === undefined || row.orgId !== parent.orgId || row.agentId !== parent.agentId || row.sessionId !== parent.sessionId ||
        row.recoveryEpoch < 1n || row.recoveryEpoch > parent.recoveryEpoch || byId.has(row.recoveryOperationId) ||
        admins.has(row.adminOperationId) || row.adminOperationId === parent.captureAdminOperationId ||
        row.adminOperationId === parent.terminalAdminOperationId || row.adminOperationId === row.abandonedAdminOperationId ||
        row.sourceRetirementState !== parent.recoverySourceState) return false;
    let members = epochs.get(row.retirementId);
    if (members === undefined) { members = new Map(); epochs.set(row.retirementId, members); }
    if (members.has(row.recoveryEpoch)) return false;
    members.set(row.recoveryEpoch, row); byId.set(row.recoveryOperationId, row); admins.add(row.adminOperationId);
  }
  for (const row of rows) {
    const parent = byParent.get(row.retirementId)!;
    if (row.recoveryEpoch === 1n) {
      const abandoned = row.sourceRetirementState === 'REMOVING' || row.sourceRetirementState === 'REMOVED'
        ? parent.terminalAdminOperationId : parent.captureAdminOperationId;
      if (row.previousRecoveryId !== null || abandoned === null || row.abandonedAdminOperationId !== abandoned) return false;
    } else {
      if (row.previousRecoveryId === null) return false;
      const previous = byId.get(row.previousRecoveryId);
      if (previous === undefined || previous.retirementId !== row.retirementId || previous.recoveryEpoch !== row.recoveryEpoch - 1n ||
          previous.adminOperationId !== row.abandonedAdminOperationId || previous.state !== row.abandonedStatus) return false;
    }
  }
  for (const parent of parents) {
    const members = epochs.get(parent.retirementId);
    if (parent.recoveryEpoch < 0n || BigInt(members?.size ?? 0) !== parent.recoveryEpoch) return false;
    if (parent.recoveryEpoch === 0n) {
      if (parent.selectedRecoveryId !== null || parent.recoverySourceState !== null) return false;
    } else if (parent.selectedRecoveryId === null ||
        members?.get(parent.recoveryEpoch)?.recoveryOperationId !== parent.selectedRecoveryId) return false;
  }
  return true;
}

interface ReconciliationLocalV12 {
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly reconciliationId: string;
  readonly previousReconciliationId: string | null;
  readonly sourceRowVersion: bigint;
  readonly targetRowVersion: bigint;
  readonly sourceLifecycleState: 'RESTORING' | 'FAILED';
  readonly targetLifecycleState: 'FAILED' | 'RESTORING';
}
function reconciliationPredecessorsMatchV12(rows: readonly ReconciliationLocalV12[]): boolean {
  const byId = new Map<string, ReconciliationLocalV12>();
  for (const row of rows) {
    if (byId.has(row.reconciliationId) || row.sourceRowVersion < 0n || row.targetRowVersion !== row.sourceRowVersion + 1n ||
        row.sourceLifecycleState === row.targetLifecycleState) return false;
    byId.set(row.reconciliationId, row);
  }
  // Reconciliation topology repair: a Session selector never resets its last
  // reconciliation or selects two successors of the same previous boundary.
  const rootSessions = new Map<string, Map<string, Set<string>>>();
  const usedPredecessors = new Set<string>();
  for (const row of rows) {
    if (row.previousReconciliationId === null) {
      let agents = rootSessions.get(row.orgId);
      if (agents === undefined) { agents = new Map(); rootSessions.set(row.orgId, agents); }
      let sessions = agents.get(row.agentId);
      if (sessions === undefined) { sessions = new Set(); agents.set(row.agentId, sessions); }
      if (sessions.has(row.sessionId)) return false;
      sessions.add(row.sessionId);
    } else {
      if (usedPredecessors.has(row.previousReconciliationId)) return false;
      usedPredecessors.add(row.previousReconciliationId);
    }
  }
  // End reconciliation topology repair.
  for (const row of rows) {
    if (row.previousReconciliationId === null) {
      if (row.sourceLifecycleState === 'FAILED') return false;
      continue;
    }
    const previous = byId.get(row.previousReconciliationId);
    if (previous === undefined || previous.orgId !== row.orgId || previous.agentId !== row.agentId || previous.sessionId !== row.sessionId ||
        previous.targetRowVersion > row.sourceRowVersion || previous.targetLifecycleState !== row.sourceLifecycleState) return false;
    if (row.sourceLifecycleState === 'FAILED' && previous.targetRowVersion >= row.sourceRowVersion) return false;
  }
  // Necessary scoped predecessor/context checks only, not complete aggregate
  // refs, transition authority or whole-Snapshot discovery. No current PSE test.
  return true;
}

const B1_RECOVERY_STARTUP_PARENT_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(startup_id) AS startup_id_storage,\n  CAST(startup_id AS BLOB) AS startup_id_value,\n  typeof(admin_operation_id) AS admin_operation_id_storage,\n  CAST(admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(recovery_epoch) AS recovery_epoch_storage,\n  recovery_epoch AS recovery_epoch_value,\n  typeof(selected_recovery_id) AS selected_recovery_id_storage,\n  CAST(selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(original_abandoned_status) AS original_abandoned_status_storage,\n  CAST(original_abandoned_status AS BLOB) AS original_abandoned_status_value\nFROM main.platform_session_route_startups\nORDER BY CAST(startup_id AS BLOB)";
const B1_RECOVERY_STARTUP_PARENT_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "startup_id_storage",
  "startup_id_value",
  "admin_operation_id_storage",
  "admin_operation_id_value",
  "recovery_epoch_storage",
  "recovery_epoch_value",
  "selected_recovery_id_storage",
  "selected_recovery_id_value",
  "original_abandoned_status_storage",
  "original_abandoned_status_value"
]);

const B1_RECOVERY_STARTUP_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(startup_id) AS startup_id_storage,\n  CAST(startup_id AS BLOB) AS startup_id_value,\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(recovery_epoch) AS recovery_epoch_storage,\n  recovery_epoch AS recovery_epoch_value,\n  typeof(previous_recovery_id) AS previous_recovery_id_storage,\n  CAST(previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(admin_operation_id) AS admin_operation_id_storage,\n  CAST(admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage,\n  CAST(abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value,\n  typeof(abandoned_status) AS abandoned_status_storage,\n  CAST(abandoned_status AS BLOB) AS abandoned_status_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value\nFROM main.platform_session_route_startup_recoveries\nORDER BY CAST(recovery_operation_id AS BLOB)";
const B1_RECOVERY_STARTUP_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "startup_id_storage",
  "startup_id_value",
  "recovery_operation_id_storage",
  "recovery_operation_id_value",
  "recovery_epoch_storage",
  "recovery_epoch_value",
  "previous_recovery_id_storage",
  "previous_recovery_id_value",
  "admin_operation_id_storage",
  "admin_operation_id_value",
  "abandoned_admin_operation_id_storage",
  "abandoned_admin_operation_id_value",
  "abandoned_status_storage",
  "abandoned_status_value",
  "state_storage",
  "state_value"
]);

const B1_RECOVERY_RETIREMENT_PARENT_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(capture_admin_operation_id) AS capture_admin_operation_id_storage,\n  CAST(capture_admin_operation_id AS BLOB) AS capture_admin_operation_id_value,\n  typeof(terminal_admin_operation_id) AS terminal_admin_operation_id_storage,\n  CAST(terminal_admin_operation_id AS BLOB) AS terminal_admin_operation_id_value,\n  typeof(recovery_epoch) AS recovery_epoch_storage,\n  recovery_epoch AS recovery_epoch_value,\n  typeof(selected_recovery_id) AS selected_recovery_id_storage,\n  CAST(selected_recovery_id AS BLOB) AS selected_recovery_id_value,\n  typeof(recovery_source_state) AS recovery_source_state_storage,\n  CAST(recovery_source_state AS BLOB) AS recovery_source_state_value\nFROM main.platform_session_route_retirements\nORDER BY CAST(retirement_id AS BLOB)";
const B1_RECOVERY_RETIREMENT_PARENT_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "retirement_id_storage",
  "retirement_id_value",
  "capture_admin_operation_id_storage",
  "capture_admin_operation_id_value",
  "terminal_admin_operation_id_storage",
  "terminal_admin_operation_id_value",
  "recovery_epoch_storage",
  "recovery_epoch_value",
  "selected_recovery_id_storage",
  "selected_recovery_id_value",
  "recovery_source_state_storage",
  "recovery_source_state_value"
]);

const B1_RECOVERY_RETIREMENT_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(recovery_epoch) AS recovery_epoch_storage,\n  recovery_epoch AS recovery_epoch_value,\n  typeof(previous_recovery_id) AS previous_recovery_id_storage,\n  CAST(previous_recovery_id AS BLOB) AS previous_recovery_id_value,\n  typeof(admin_operation_id) AS admin_operation_id_storage,\n  CAST(admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(abandoned_admin_operation_id) AS abandoned_admin_operation_id_storage,\n  CAST(abandoned_admin_operation_id AS BLOB) AS abandoned_admin_operation_id_value,\n  typeof(abandoned_status) AS abandoned_status_storage,\n  CAST(abandoned_status AS BLOB) AS abandoned_status_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(source_retirement_state) AS source_retirement_state_storage,\n  CAST(source_retirement_state AS BLOB) AS source_retirement_state_value\nFROM main.platform_session_route_retirement_recoveries\nORDER BY CAST(recovery_operation_id AS BLOB)";
const B1_RECOVERY_RETIREMENT_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "retirement_id_storage",
  "retirement_id_value",
  "recovery_operation_id_storage",
  "recovery_operation_id_value",
  "recovery_epoch_storage",
  "recovery_epoch_value",
  "previous_recovery_id_storage",
  "previous_recovery_id_value",
  "admin_operation_id_storage",
  "admin_operation_id_value",
  "abandoned_admin_operation_id_storage",
  "abandoned_admin_operation_id_value",
  "abandoned_status_storage",
  "abandoned_status_value",
  "state_storage",
  "state_value",
  "source_retirement_state_storage",
  "source_retirement_state_value"
]);

const B1_RECOVERY_RECONCILIATION_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(reconciliation_id) AS reconciliation_id_storage,\n  CAST(reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(previous_reconciliation_id) AS previous_reconciliation_id_storage,\n  CAST(previous_reconciliation_id AS BLOB) AS previous_reconciliation_id_value,\n  typeof(source_row_version) AS source_row_version_storage,\n  source_row_version AS source_row_version_value,\n  typeof(target_row_version) AS target_row_version_storage,\n  target_row_version AS target_row_version_value,\n  typeof(source_lifecycle_state) AS source_lifecycle_state_storage,\n  CAST(source_lifecycle_state AS BLOB) AS source_lifecycle_state_value,\n  typeof(target_lifecycle_state) AS target_lifecycle_state_storage,\n  CAST(target_lifecycle_state AS BLOB) AS target_lifecycle_state_value\nFROM main.platform_session_lifecycle_reconciliations\nORDER BY CAST(reconciliation_id AS BLOB)";
const B1_RECOVERY_RECONCILIATION_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "reconciliation_id_storage",
  "reconciliation_id_value",
  "previous_reconciliation_id_storage",
  "previous_reconciliation_id_value",
  "source_row_version_storage",
  "source_row_version_value",
  "target_row_version_storage",
  "target_row_version_value",
  "source_lifecycle_state_storage",
  "source_lifecycle_state_value",
  "target_lifecycle_state_storage",
  "target_lifecycle_state_value"
]);

// Fixed local decoding into the three previously tested retained-history predicates.
// No peer facts, current lease authorization or recovery executor is introduced.
function b1RecoveryEnumCandidate<T extends string>(row:Record<string,unknown>,column:string,values:readonly T[]):T {
  const value=b1WorkspaceText(row,column,64);if(!values.includes(value as T))b1WorkspaceCorrupt();return value as T;
}
function b1RecoveryNullableEnumCandidate<T extends string>(row:Record<string,unknown>,column:string,values:readonly T[]):T|null {
  return b1WorkspaceNull(row,column)?null:b1RecoveryEnumCandidate(row,column,values);
}
function b1RecoveryUuidCandidate(row:Record<string,unknown>,column:string):string {
  const value=b1WorkspaceText(row,column,36);if(!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u.test(value))b1WorkspaceCorrupt();return value;
}
function b1RecoveryNullableUuidCandidate(row:Record<string,unknown>,column:string):string|null {
  return b1WorkspaceNull(row,column)?null:b1RecoveryUuidCandidate(row,column);
}
function b1RecoveryScopeCandidate(row:Record<string,unknown>):{orgId:string;agentId:string;sessionId:string} {
  const [orgId,agentId,sessionId]=b1WorkspaceScope(row);return {orgId:orgId!,agentId:agentId!,sessionId:sessionId!};
}
function assertCompletedB1RecoveryHistoryRowsCandidate(
  startupParents:readonly unknown[],startupRecoveries:readonly unknown[],
  retirementParents:readonly unknown[],retirementRecoveries:readonly unknown[],reconciliations:readonly unknown[],
):void {
  const starts:StartupRecoveryParentLocalV12[]=startupParents.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_STARTUP_PARENT_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),startupId:b1RecoveryUuidCandidate(row,'startup_id'),
      adminOperationId:b1WorkspaceText(row,'admin_operation_id'),recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',0n,B1_WORKSPACE_MAX_I64-1n),
      selectedRecoveryId:b1RecoveryNullableUuidCandidate(row,'selected_recovery_id'),
      originalAbandonedStatus:b1RecoveryNullableEnumCandidate(row,'original_abandoned_status',['ABORTED','EXPIRED'] as const)};
  });
  const startRows:StartupRecoveryLocalV12[]=startupRecoveries.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_STARTUP_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),startupId:b1RecoveryUuidCandidate(row,'startup_id'),
      recoveryOperationId:b1RecoveryUuidCandidate(row,'recovery_operation_id'),recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',1n),
      previousRecoveryId:b1RecoveryNullableUuidCandidate(row,'previous_recovery_id'),adminOperationId:b1WorkspaceText(row,'admin_operation_id'),
      abandonedAdminOperationId:b1WorkspaceText(row,'abandoned_admin_operation_id'),abandonedStatus:b1RecoveryEnumCandidate(row,'abandoned_status',['ABORTED','EXPIRED'] as const),
      state:b1RecoveryEnumCandidate(row,'state',['RUNNING','CLEANING','OBSERVED','COMPLETE','ABORTED','EXPIRED'] as const)};
  });
  const retires:RetirementRecoveryParentLocalV12[]=retirementParents.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_RETIREMENT_PARENT_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),retirementId:b1RecoveryUuidCandidate(row,'retirement_id'),
      captureAdminOperationId:b1WorkspaceText(row,'capture_admin_operation_id'),terminalAdminOperationId:b1WorkspaceNullableText(row,'terminal_admin_operation_id'),
      recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',0n),selectedRecoveryId:b1RecoveryNullableUuidCandidate(row,'selected_recovery_id'),
      recoverySourceState:b1RecoveryNullableEnumCandidate(row,'recovery_source_state',['INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED'] as const)};
  });
  const retireRows:RetirementRecoveryLocalV12[]=retirementRecoveries.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_RETIREMENT_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),retirementId:b1RecoveryUuidCandidate(row,'retirement_id'),
      recoveryOperationId:b1RecoveryUuidCandidate(row,'recovery_operation_id'),recoveryEpoch:b1WorkspaceInteger(row,'recovery_epoch',1n),
      previousRecoveryId:b1RecoveryNullableUuidCandidate(row,'previous_recovery_id'),adminOperationId:b1WorkspaceText(row,'admin_operation_id'),
      abandonedAdminOperationId:b1WorkspaceText(row,'abandoned_admin_operation_id'),abandonedStatus:b1RecoveryEnumCandidate(row,'abandoned_status',['ABORTED','EXPIRED'] as const),
      state:b1RecoveryEnumCandidate(row,'state',['RUNNING','OBSERVED','COMPLETED','ABORTED','EXPIRED'] as const),
      sourceRetirementState:b1RecoveryEnumCandidate(row,'source_retirement_state',['INTENDED','FROZEN','CAPTURING','REMOVING','REMOVED'] as const)};
  });
  const reconciliationRows:ReconciliationLocalV12[]=reconciliations.map(value=>{
    const row=b1WorkspaceRow(value,B1_RECOVERY_RECONCILIATION_KEYS_CANDIDATE);
    return {...b1RecoveryScopeCandidate(row),reconciliationId:b1WorkspaceText(row,'reconciliation_id',1024),
      previousReconciliationId:b1WorkspaceNull(row,'previous_reconciliation_id')?null:b1WorkspaceText(row,'previous_reconciliation_id',1024),
      sourceRowVersion:b1WorkspaceInteger(row,'source_row_version',0n,B1_WORKSPACE_MAX_I64-1n),targetRowVersion:b1WorkspaceInteger(row,'target_row_version',1n),
      sourceLifecycleState:b1RecoveryEnumCandidate(row,'source_lifecycle_state',['RESTORING','FAILED'] as const),
      targetLifecycleState:b1RecoveryEnumCandidate(row,'target_lifecycle_state',['FAILED','RESTORING'] as const)};
  });
  if(!startupRecoveryRelationsMatchV12(starts,startRows))b1WorkspaceCorrupt();
  if(!retirementRecoveryRelationsMatchV12(retires,retireRows))b1WorkspaceCorrupt();
  if(!reconciliationPredecessorsMatchV12(reconciliationRows))b1WorkspaceCorrupt();
}

const B1_RECONCILIATION_AGGREGATE_SQL_CANDIDATE="SELECT\n  typeof(rowid) AS storage_rowid_storage,\n  rowid AS storage_rowid_value,\n  typeof(reconciliation_id) AS reconciliation_id_storage,\n  CAST(reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(previous_reconciliation_id) AS previous_reconciliation_id_storage,\n  CAST(previous_reconciliation_id AS BLOB) AS previous_reconciliation_id_value,\n  typeof(source_lifecycle_state) AS source_lifecycle_state_storage,\n  CAST(source_lifecycle_state AS BLOB) AS source_lifecycle_state_value,\n  typeof(source_row_version) AS source_row_version_storage,\n  source_row_version AS source_row_version_value,\n  typeof(target_lifecycle_state) AS target_lifecycle_state_storage,\n  CAST(target_lifecycle_state AS BLOB) AS target_lifecycle_state_value,\n  typeof(target_row_version) AS target_row_version_storage,\n  target_row_version AS target_row_version_value,\n  typeof(reason_code) AS reason_code_storage,\n  CAST(reason_code AS BLOB) AS reason_code_value,\n  typeof(declared_ref_count) AS declared_ref_count_storage,\n  declared_ref_count AS declared_ref_count_value,\n  typeof(evidence_digest) AS evidence_digest_storage,\n  CAST(evidence_digest AS BLOB) AS evidence_digest_value,\n  typeof(created_at_ms) AS created_at_ms_storage,\n  created_at_ms AS created_at_ms_value\nFROM main.platform_session_lifecycle_reconciliations\nORDER BY CAST(reconciliation_id AS BLOB)";
const B1_RECONCILIATION_AGGREGATE_KEYS_CANDIDATE=Object.freeze([
  "storage_rowid_storage",
  "storage_rowid_value",
  "reconciliation_id_storage",
  "reconciliation_id_value",
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "previous_reconciliation_id_storage",
  "previous_reconciliation_id_value",
  "source_lifecycle_state_storage",
  "source_lifecycle_state_value",
  "source_row_version_storage",
  "source_row_version_value",
  "target_lifecycle_state_storage",
  "target_lifecycle_state_value",
  "target_row_version_storage",
  "target_row_version_value",
  "reason_code_storage",
  "reason_code_value",
  "declared_ref_count_storage",
  "declared_ref_count_value",
  "evidence_digest_storage",
  "evidence_digest_value",
  "created_at_ms_storage",
  "created_at_ms_value"
]);

const B1_RECONCILIATION_REF_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(reconciliation_id) AS reconciliation_id_storage,\n  CAST(reconciliation_id AS BLOB) AS reconciliation_id_value,\n  typeof(ordinal) AS ordinal_storage,\n  ordinal AS ordinal_value,\n  typeof(evidence_kind) AS evidence_kind_storage,\n  CAST(evidence_kind AS BLOB) AS evidence_kind_value,\n  typeof(observed_role) AS observed_role_storage,\n  CAST(observed_role AS BLOB) AS observed_role_value,\n  typeof(observed_state) AS observed_state_storage,\n  CAST(observed_state AS BLOB) AS observed_state_value,\n  typeof(child_evidence_digest) AS child_evidence_digest_storage,\n  CAST(child_evidence_digest AS BLOB) AS child_evidence_digest_value,\n  typeof(lazy_startup_id) AS lazy_startup_id_storage,\n  CAST(lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(lazy_recovery_operation_id) AS lazy_recovery_operation_id_storage,\n  CAST(lazy_recovery_operation_id AS BLOB) AS lazy_recovery_operation_id_value,\n  typeof(route_startup_route_id) AS route_startup_route_id_storage,\n  CAST(route_startup_route_id AS BLOB) AS route_startup_route_id_value,\n  typeof(workspace_operation_id) AS workspace_operation_id_storage,\n  CAST(workspace_operation_id AS BLOB) AS workspace_operation_id_value,\n  typeof(prepared_cleanup_operation_id) AS prepared_cleanup_operation_id_storage,\n  CAST(prepared_cleanup_operation_id AS BLOB) AS prepared_cleanup_operation_id_value,\n  typeof(prepared_cleanup_route_id) AS prepared_cleanup_route_id_storage,\n  CAST(prepared_cleanup_route_id AS BLOB) AS prepared_cleanup_route_id_value,\n  typeof(restore_crash_recovery_operation_id) AS restore_crash_recovery_operation_id_storage,\n  CAST(restore_crash_recovery_operation_id AS BLOB) AS restore_crash_recovery_operation_id_value,\n  typeof(startup_orphan_recovery_operation_id) AS startup_orphan_recovery_operation_id_storage,\n  CAST(startup_orphan_recovery_operation_id AS BLOB) AS startup_orphan_recovery_operation_id_value,\n  typeof(failed_recovery_operation_id) AS failed_recovery_operation_id_storage,\n  CAST(failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value\nFROM main.platform_session_lifecycle_reconciliation_refs\nORDER BY CAST(org_id AS BLOB),CAST(agent_id AS BLOB),CAST(session_id AS BLOB),CAST(reconciliation_id AS BLOB),ordinal";
const B1_RECONCILIATION_REF_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "reconciliation_id_storage",
  "reconciliation_id_value",
  "ordinal_storage",
  "ordinal_value",
  "evidence_kind_storage",
  "evidence_kind_value",
  "observed_role_storage",
  "observed_role_value",
  "observed_state_storage",
  "observed_state_value",
  "child_evidence_digest_storage",
  "child_evidence_digest_value",
  "lazy_startup_id_storage",
  "lazy_startup_id_value",
  "lazy_recovery_operation_id_storage",
  "lazy_recovery_operation_id_value",
  "route_startup_route_id_storage",
  "route_startup_route_id_value",
  "workspace_operation_id_storage",
  "workspace_operation_id_value",
  "prepared_cleanup_operation_id_storage",
  "prepared_cleanup_operation_id_value",
  "prepared_cleanup_route_id_storage",
  "prepared_cleanup_route_id_value",
  "restore_crash_recovery_operation_id_storage",
  "restore_crash_recovery_operation_id_value",
  "startup_orphan_recovery_operation_id_storage",
  "startup_orphan_recovery_operation_id_value",
  "failed_recovery_operation_id_storage",
  "failed_recovery_operation_id_value"
]);

const B1_RECONCILIATION_CURRENT_SQL_CANDIDATE="SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(last_lifecycle_reconciliation_id) AS last_lifecycle_reconciliation_id_storage,\n  CAST(last_lifecycle_reconciliation_id AS BLOB) AS last_lifecycle_reconciliation_id_value,\n  typeof(row_version) AS row_version_storage,\n  row_version AS row_version_value,\n  typeof(lifecycle_state) AS lifecycle_state_storage,\n  CAST(lifecycle_state AS BLOB) AS lifecycle_state_value\nFROM main.platform_session_execution\nORDER BY CAST(org_id AS BLOB),CAST(agent_id AS BLOB),CAST(session_id AS BLOB)";
const B1_RECONCILIATION_CURRENT_KEYS_CANDIDATE=Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "last_lifecycle_reconciliation_id_storage",
  "last_lifecycle_reconciliation_id_value",
  "row_version_storage",
  "row_version_value",
  "lifecycle_state_storage",
  "lifecycle_state_value"
]);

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

import {createHash as b1ReconciliationCreateHashCandidate} from 'node:crypto';
import type {Hash as B1ReconciliationHashCandidate} from 'node:crypto';
// Existing canonicalAuthorityTupleV1 framing, private to this fixed aggregate.
function appendB1ReconciliationFieldCandidate(hash:B1ReconciliationHashCandidate,value:null|string|bigint):void {
  if(value===null){hash.update(new Uint8Array([0]));return;}
  if(typeof value==='bigint'){
    if(value<0n||value>B1_WORKSPACE_MAX_I64)throw new TypeError('B1 authority tuple integer contract');
    const prefix=new Uint8Array(9);prefix[0]=2;new DataView(prefix.buffer).setBigUint64(1,value,false);hash.update(prefix);return;
  }
  if(typeof value!=='string')throw new TypeError('B1 authority tuple scalar contract');
  const bytes=Buffer.from(value,'utf8');if(bytes.length>0xffffffff)throw new TypeError('B1 authority tuple text length');
  const prefix=new Uint8Array(5);prefix[0]=1;new DataView(prefix.buffer).setUint32(1,bytes.length,false);hash.update(prefix);hash.update(bytes);
}
function assertCompletedB1ReconciliationDigestRowsCandidate(aggregateRows:readonly unknown[],refRows:readonly unknown[],currentRows:readonly unknown[]):void {
  assertCompletedB1ReconciliationAggregateRowsCandidate(aggregateRows,refRows,currentRows);
  const refs=new Map<string,Record<string,unknown>[]>();
  for(const value of refRows){const row=b1WorkspaceRow(value,B1_RECONCILIATION_REF_KEYS_CANDIDATE),id=b1WorkspaceText(row,'reconciliation_id',1024);const group=refs.get(id);if(group===undefined)refs.set(id,[row]);else group.push(row);}
  for(const value of aggregateRows){
    const row=b1WorkspaceRow(value,B1_RECONCILIATION_AGGREGATE_KEYS_CANDIDATE),id=b1WorkspaceText(row,'reconciliation_id',1024);
    const hash=b1ReconciliationCreateHashCandidate('sha256');hash.update('agent-platform/session-lifecycle-reconciliation/v1\0','ascii');
    for(const field of ['reconciliation_id','org_id','agent_id','session_id','previous_reconciliation_id','source_lifecycle_state','source_row_version','target_lifecycle_state','target_row_version','reason_code','declared_ref_count'] as const){
      const value=field==='source_row_version'||field==='target_row_version'||field==='declared_ref_count'?b1WorkspaceInteger(row,field,0n):b1WorkspaceNullableText(row,field);appendB1ReconciliationFieldCandidate(hash,value);
    }
    const ordered=refs.get(id)!;ordered.sort((a,b)=>{const left=b1WorkspaceInteger(a,'ordinal',0n),right=b1WorkspaceInteger(b,'ordinal',0n);return left<right?-1:left>right?1:0;});
    for(const ref of ordered){
      appendB1ReconciliationFieldCandidate(hash,b1WorkspaceInteger(ref,'ordinal',0n));
      for(const field of ['evidence_kind','observed_role','observed_state','child_evidence_digest',...B1_RECONCILIATION_REF_ARMS_CANDIDATE])appendB1ReconciliationFieldCandidate(hash,b1WorkspaceNullableText(ref,field));
    }
    if(hash.digest('hex')!==b1WorkspaceDigest(row,'evidence_digest'))b1WorkspaceCorrupt();
  }
}

const B1_CHILD_LAZY_STARTUP_SQL_CANDIDATE="SELECT\n  typeof(lazy_startup_id) AS lazy_startup_id_storage,\n  CAST(lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(turn_id) AS turn_id_storage,\n  CAST(turn_id AS BLOB) AS turn_id_value,\n  typeof(source_lifecycle_state) AS source_lifecycle_state_storage,\n  CAST(source_lifecycle_state AS BLOB) AS source_lifecycle_state_value,\n  typeof(source_row_version) AS source_row_version_storage,\n  source_row_version AS source_row_version_value,\n  typeof(restoring_row_version) AS restoring_row_version_storage,\n  restoring_row_version AS restoring_row_version_value,\n  typeof(source_workspace_version) AS source_workspace_version_storage,\n  source_workspace_version AS source_workspace_version_value,\n  typeof(source_workspace_manifest_id) AS source_workspace_manifest_id_storage,\n  CAST(source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value,\n  typeof(source_context_digest) AS source_context_digest_storage,\n  CAST(source_context_digest AS BLOB) AS source_context_digest_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(sandbox_profile_id) AS sandbox_profile_id_storage,\n  CAST(sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(sandbox_profile_digest) AS sandbox_profile_digest_storage,\n  CAST(sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(base_image_digest) AS base_image_digest_storage,\n  CAST(base_image_digest AS BLOB) AS base_image_digest_value,\n  typeof(deployment_epoch) AS deployment_epoch_storage,\n  deployment_epoch AS deployment_epoch_value,\n  typeof(scope_kind) AS scope_kind_storage,\n  CAST(scope_kind AS BLOB) AS scope_kind_value,\n  typeof(batch_kind) AS batch_kind_storage,\n  CAST(batch_kind AS BLOB) AS batch_kind_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(declared_member_count) AS declared_member_count_storage,\n  declared_member_count AS declared_member_count_value,\n  typeof(batch_member_ordinal) AS batch_member_ordinal_storage,\n  batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(workspace_restore_operation_id) AS workspace_restore_operation_id_storage,\n  CAST(workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.platform_session_lazy_startups";
const B1_CHILD_LAZY_STARTUP_KEYS_CANDIDATE=Object.freeze(["lazy_startup_id_storage","lazy_startup_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","turn_id_storage","turn_id_value","source_lifecycle_state_storage","source_lifecycle_state_value","source_row_version_storage","source_row_version_value","restoring_row_version_storage","restoring_row_version_value","source_workspace_version_storage","source_workspace_version_value","source_workspace_manifest_id_storage","source_workspace_manifest_id_value","source_cwd_storage","source_cwd_value","source_agent_env_json_storage","source_agent_env_json_value","source_context_digest_storage","source_context_digest_value","config_version_storage","config_version_value","configuration_digest_storage","configuration_digest_value","resolved_bundle_digest_storage","resolved_bundle_digest_value","sandbox_profile_id_storage","sandbox_profile_id_value","sandbox_profile_digest_storage","sandbox_profile_digest_value","base_image_digest_storage","base_image_digest_value","deployment_epoch_storage","deployment_epoch_value","scope_kind_storage","scope_kind_value","batch_kind_storage","batch_kind_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_id_storage","batch_id_value","declared_member_count_storage","declared_member_count_value","batch_member_ordinal_storage","batch_member_ordinal_value","route_id_storage","route_id_value","generation_storage","generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","workspace_restore_operation_id_storage","workspace_restore_operation_id_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_LAZY_STARTUP_LAYOUT_CANDIDATE=[["lazy_startup_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["turn_id","TEXT",false,16384],["source_lifecycle_state","TEXT",false,16384],["source_row_version","INTEGER",false,16384],["restoring_row_version","INTEGER",false,16384],["source_workspace_version","INTEGER",false,16384],["source_workspace_manifest_id","TEXT",true,16384],["source_cwd","TEXT",false,16384],["source_agent_env_json","TEXT",false,65536],["source_context_digest","TEXT",false,16384],["config_version","INTEGER",false,16384],["configuration_digest","TEXT",false,16384],["resolved_bundle_digest","TEXT",false,16384],["sandbox_profile_id","TEXT",false,16384],["sandbox_profile_digest","TEXT",false,16384],["base_image_digest","TEXT",false,16384],["deployment_epoch","INTEGER",false,16384],["scope_kind","TEXT",false,16384],["batch_kind","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["batch_id","TEXT",false,16384],["declared_member_count","INTEGER",false,16384],["batch_member_ordinal","INTEGER",false,16384],["route_id","TEXT",false,16384],["generation","INTEGER",false,16384],["sandbox_instance_id","TEXT",false,16384],["workspace_restore_operation_id","TEXT",false,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_LAZY_STARTUP_TUPLE_CANDIDATE=["lazy_startup_id","org_id","agent_id","session_id","turn_id","source_lifecycle_state","source_row_version","restoring_row_version","source_workspace_version","source_workspace_manifest_id","source_cwd","source_agent_env_json","source_context_digest","config_version","configuration_digest","resolved_bundle_digest","sandbox_profile_id","sandbox_profile_digest","base_image_digest","deployment_epoch","scope_kind","batch_kind","scope_id","scope_epoch","batch_id","declared_member_count","batch_member_ordinal","route_id","generation","sandbox_instance_id","workspace_restore_operation_id"] as const;
const B1_CHILD_LAZY_STARTUP_DOMAIN_CANDIDATE="agent-platform/session-lazy-startup/v2";

const B1_CHILD_LAZY_RECOVERY_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(lazy_startup_id) AS lazy_startup_id_storage,\n  CAST(lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(source_turn_id) AS source_turn_id_storage,\n  CAST(source_turn_id AS BLOB) AS source_turn_id_value,\n  typeof(admin_operation_id) AS admin_operation_id_storage,\n  CAST(admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(expected_restoring_row_version) AS expected_restoring_row_version_storage,\n  expected_restoring_row_version AS expected_restoring_row_version_value,\n  typeof(expected_prepared_route_id) AS expected_prepared_route_id_storage,\n  CAST(expected_prepared_route_id AS BLOB) AS expected_prepared_route_id_value,\n  typeof(expected_route_generation) AS expected_route_generation_storage,\n  expected_route_generation AS expected_route_generation_value,\n  typeof(expected_batch_id) AS expected_batch_id_storage,\n  CAST(expected_batch_id AS BLOB) AS expected_batch_id_value,\n  typeof(service_principal_id) AS service_principal_id_storage,\n  CAST(service_principal_id AS BLOB) AS service_principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(reason) AS reason_storage,\n  CAST(reason AS BLOB) AS reason_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.platform_session_lazy_startup_recoveries";
const B1_CHILD_LAZY_RECOVERY_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","lazy_startup_id_storage","lazy_startup_id_value","source_turn_id_storage","source_turn_id_value","admin_operation_id_storage","admin_operation_id_value","expected_restoring_row_version_storage","expected_restoring_row_version_value","expected_prepared_route_id_storage","expected_prepared_route_id_value","expected_route_generation_storage","expected_route_generation_value","expected_batch_id_storage","expected_batch_id_value","service_principal_id_storage","service_principal_id_value","trace_id_storage","trace_id_value","reason_storage","reason_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_LAZY_RECOVERY_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["lazy_startup_id","TEXT",false,16384],["source_turn_id","TEXT",false,16384],["admin_operation_id","TEXT",false,16384],["expected_restoring_row_version","INTEGER",false,16384],["expected_prepared_route_id","TEXT",false,16384],["expected_route_generation","INTEGER",false,16384],["expected_batch_id","TEXT",false,16384],["service_principal_id","TEXT",false,16384],["trace_id","TEXT",false,16384],["reason","TEXT",false,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_LAZY_RECOVERY_TUPLE_CANDIDATE=["recovery_operation_id","org_id","agent_id","session_id","lazy_startup_id","source_turn_id","admin_operation_id","expected_restoring_row_version","expected_prepared_route_id","expected_route_generation","expected_batch_id","service_principal_id","trace_id","reason"] as const;
const B1_CHILD_LAZY_RECOVERY_DOMAIN_CANDIDATE="agent-platform/session-lazy-startup-recovery/v2";

const B1_CHILD_ROUTE_STARTUP_SQL_CANDIDATE="SELECT\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(scope_kind) AS scope_kind_storage,\n  CAST(scope_kind AS BLOB) AS scope_kind_value,\n  typeof(batch_kind) AS batch_kind_storage,\n  CAST(batch_kind AS BLOB) AS batch_kind_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(batch_member_ordinal) AS batch_member_ordinal_storage,\n  batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(session_lazy_startup_id) AS session_lazy_startup_id_storage,\n  CAST(session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(failed_recovery_operation_id) AS failed_recovery_operation_id_storage,\n  CAST(failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(deployment_epoch) AS deployment_epoch_storage,\n  deployment_epoch AS deployment_epoch_value,\n  typeof(bootstrap_mount_source) AS bootstrap_mount_source_storage,\n  CAST(bootstrap_mount_source AS BLOB) AS bootstrap_mount_source_value,\n  typeof(bootstrap_mount_destination) AS bootstrap_mount_destination_storage,\n  CAST(bootstrap_mount_destination AS BLOB) AS bootstrap_mount_destination_value,\n  typeof(bootstrap_mount_rw) AS bootstrap_mount_rw_storage,\n  bootstrap_mount_rw AS bootstrap_mount_rw_value,\n  typeof(skills_mount_source) AS skills_mount_source_storage,\n  CAST(skills_mount_source AS BLOB) AS skills_mount_source_value,\n  typeof(skills_mount_destination) AS skills_mount_destination_storage,\n  CAST(skills_mount_destination AS BLOB) AS skills_mount_destination_value,\n  typeof(skills_mount_rw) AS skills_mount_rw_storage,\n  skills_mount_rw AS skills_mount_rw_value,\n  typeof(workspace_manifest_id) AS workspace_manifest_id_storage,\n  CAST(workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(workspace_revision) AS workspace_revision_storage,\n  workspace_revision AS workspace_revision_value,\n  typeof(workspace_mount_source) AS workspace_mount_source_storage,\n  CAST(workspace_mount_source AS BLOB) AS workspace_mount_source_value,\n  typeof(workspace_mount_destination) AS workspace_mount_destination_storage,\n  CAST(workspace_mount_destination AS BLOB) AS workspace_mount_destination_value,\n  typeof(workspace_mount_rw) AS workspace_mount_rw_storage,\n  workspace_mount_rw AS workspace_mount_rw_value,\n  typeof(container_name) AS container_name_storage,\n  CAST(container_name AS BLOB) AS container_name_value,\n  typeof(image_digest) AS image_digest_storage,\n  CAST(image_digest AS BLOB) AS image_digest_value,\n  typeof(sandbox_profile_id) AS sandbox_profile_id_storage,\n  CAST(sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(sandbox_profile_digest) AS sandbox_profile_digest_storage,\n  CAST(sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(label_set_digest) AS label_set_digest_storage,\n  CAST(label_set_digest AS BLOB) AS label_set_digest_value,\n  typeof(host_ip) AS host_ip_storage,\n  CAST(host_ip AS BLOB) AS host_ip_value,\n  typeof(host_port) AS host_port_storage,\n  host_port AS host_port_value,\n  typeof(guest_port) AS guest_port_storage,\n  guest_port AS guest_port_value,\n  typeof(transport) AS transport_storage,\n  CAST(transport AS BLOB) AS transport_value,\n  typeof(health_policy_ttl_ms) AS health_policy_ttl_ms_storage,\n  health_policy_ttl_ms AS health_policy_ttl_ms_value,\n  typeof(rotate_operation_id) AS rotate_operation_id_storage,\n  CAST(rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(rotate_step_ordinal) AS rotate_step_ordinal_storage,\n  rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(rotate_scope_claim_id) AS rotate_scope_claim_id_storage,\n  CAST(rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage,\n  rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(rotate_scope_id) AS rotate_scope_id_storage,\n  CAST(rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(rotate_scope_claim_kind) AS rotate_scope_claim_kind_storage,\n  CAST(rotate_scope_claim_kind AS BLOB) AS rotate_scope_claim_kind_value,\n  typeof(rotate_scope_claim_shape) AS rotate_scope_claim_shape_storage,\n  CAST(rotate_scope_claim_shape AS BLOB) AS rotate_scope_claim_shape_value,\n  typeof(rotate_immutable_request_digest) AS rotate_immutable_request_digest_storage,\n  CAST(rotate_immutable_request_digest AS BLOB) AS rotate_immutable_request_digest_value,\n  typeof(rotate_child_kind) AS rotate_child_kind_storage,\n  CAST(rotate_child_kind AS BLOB) AS rotate_child_kind_value,\n  typeof(rotate_child_authority_id) AS rotate_child_authority_id_storage,\n  CAST(rotate_child_authority_id AS BLOB) AS rotate_child_authority_id_value,\n  typeof(rotate_creator_executor_epoch) AS rotate_creator_executor_epoch_storage,\n  rotate_creator_executor_epoch AS rotate_creator_executor_epoch_value,\n  typeof(rotate_creator_deployment_epoch) AS rotate_creator_deployment_epoch_storage,\n  rotate_creator_deployment_epoch AS rotate_creator_deployment_epoch_value,\n  typeof(rotate_immutable_child_digest) AS rotate_immutable_child_digest_storage,\n  CAST(rotate_immutable_child_digest AS BLOB) AS rotate_immutable_child_digest_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.prepared_route_startups";
const B1_CHILD_ROUTE_STARTUP_KEYS_CANDIDATE=Object.freeze(["route_id_storage","route_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","scope_kind_storage","scope_kind_value","batch_kind_storage","batch_kind_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_id_storage","batch_id_value","batch_member_ordinal_storage","batch_member_ordinal_value","session_lazy_startup_id_storage","session_lazy_startup_id_value","failed_recovery_operation_id_storage","failed_recovery_operation_id_value","generation_storage","generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","config_version_storage","config_version_value","configuration_digest_storage","configuration_digest_value","resolved_bundle_digest_storage","resolved_bundle_digest_value","deployment_epoch_storage","deployment_epoch_value","bootstrap_mount_source_storage","bootstrap_mount_source_value","bootstrap_mount_destination_storage","bootstrap_mount_destination_value","bootstrap_mount_rw_storage","bootstrap_mount_rw_value","skills_mount_source_storage","skills_mount_source_value","skills_mount_destination_storage","skills_mount_destination_value","skills_mount_rw_storage","skills_mount_rw_value","workspace_manifest_id_storage","workspace_manifest_id_value","workspace_revision_storage","workspace_revision_value","workspace_mount_source_storage","workspace_mount_source_value","workspace_mount_destination_storage","workspace_mount_destination_value","workspace_mount_rw_storage","workspace_mount_rw_value","container_name_storage","container_name_value","image_digest_storage","image_digest_value","sandbox_profile_id_storage","sandbox_profile_id_value","sandbox_profile_digest_storage","sandbox_profile_digest_value","label_set_digest_storage","label_set_digest_value","host_ip_storage","host_ip_value","host_port_storage","host_port_value","guest_port_storage","guest_port_value","transport_storage","transport_value","health_policy_ttl_ms_storage","health_policy_ttl_ms_value","rotate_operation_id_storage","rotate_operation_id_value","rotate_step_ordinal_storage","rotate_step_ordinal_value","rotate_scope_claim_id_storage","rotate_scope_claim_id_value","rotate_scope_claim_epoch_storage","rotate_scope_claim_epoch_value","rotate_scope_id_storage","rotate_scope_id_value","rotate_scope_claim_kind_storage","rotate_scope_claim_kind_value","rotate_scope_claim_shape_storage","rotate_scope_claim_shape_value","rotate_immutable_request_digest_storage","rotate_immutable_request_digest_value","rotate_child_kind_storage","rotate_child_kind_value","rotate_child_authority_id_storage","rotate_child_authority_id_value","rotate_creator_executor_epoch_storage","rotate_creator_executor_epoch_value","rotate_creator_deployment_epoch_storage","rotate_creator_deployment_epoch_value","rotate_immutable_child_digest_storage","rotate_immutable_child_digest_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_ROUTE_STARTUP_LAYOUT_CANDIDATE=[["route_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["scope_kind","TEXT",false,16384],["batch_kind","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["batch_id","TEXT",false,16384],["batch_member_ordinal","INTEGER",false,16384],["session_lazy_startup_id","TEXT",true,16384],["failed_recovery_operation_id","TEXT",true,16384],["generation","INTEGER",false,16384],["sandbox_instance_id","TEXT",false,16384],["config_version","INTEGER",false,16384],["configuration_digest","TEXT",false,16384],["resolved_bundle_digest","TEXT",false,16384],["deployment_epoch","INTEGER",false,16384],["bootstrap_mount_source","TEXT",false,16384],["bootstrap_mount_destination","TEXT",false,16384],["bootstrap_mount_rw","INTEGER",false,16384],["skills_mount_source","TEXT",false,16384],["skills_mount_destination","TEXT",false,16384],["skills_mount_rw","INTEGER",false,16384],["workspace_manifest_id","TEXT",true,16384],["workspace_revision","INTEGER",false,16384],["workspace_mount_source","TEXT",false,16384],["workspace_mount_destination","TEXT",false,16384],["workspace_mount_rw","INTEGER",false,16384],["container_name","TEXT",false,16384],["image_digest","TEXT",false,16384],["sandbox_profile_id","TEXT",true,16384],["sandbox_profile_digest","TEXT",true,16384],["label_set_digest","TEXT",false,16384],["host_ip","TEXT",false,16384],["host_port","INTEGER",false,16384],["guest_port","INTEGER",false,16384],["transport","TEXT",false,16384],["health_policy_ttl_ms","INTEGER",false,16384],["rotate_operation_id","TEXT",true,16384],["rotate_step_ordinal","INTEGER",true,16384],["rotate_scope_claim_id","TEXT",true,16384],["rotate_scope_claim_epoch","INTEGER",true,16384],["rotate_scope_id","TEXT",true,16384],["rotate_scope_claim_kind","TEXT",true,16384],["rotate_scope_claim_shape","TEXT",true,16384],["rotate_immutable_request_digest","TEXT",true,16384],["rotate_child_kind","TEXT",true,16384],["rotate_child_authority_id","TEXT",true,16384],["rotate_creator_executor_epoch","INTEGER",true,16384],["rotate_creator_deployment_epoch","INTEGER",true,16384],["rotate_immutable_child_digest","TEXT",true,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_ROUTE_STARTUP_TUPLE_CANDIDATE=["route_id","org_id","agent_id","session_id","scope_kind","batch_kind","scope_id","scope_epoch","batch_id","batch_member_ordinal","session_lazy_startup_id","failed_recovery_operation_id","generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest","deployment_epoch","bootstrap_mount_source","bootstrap_mount_destination","bootstrap_mount_rw","skills_mount_source","skills_mount_destination","skills_mount_rw","workspace_manifest_id","workspace_revision","workspace_mount_source","workspace_mount_destination","workspace_mount_rw","container_name","image_digest","sandbox_profile_id","sandbox_profile_digest","label_set_digest","host_ip","host_port","guest_port","transport","health_policy_ttl_ms","rotate_operation_id","rotate_step_ordinal","rotate_scope_claim_id","rotate_scope_claim_epoch","rotate_scope_id","rotate_scope_claim_kind","rotate_scope_claim_shape","rotate_immutable_request_digest","rotate_child_kind","rotate_child_authority_id","rotate_creator_executor_epoch","rotate_creator_deployment_epoch","rotate_immutable_child_digest"] as const;
const B1_CHILD_ROUTE_STARTUP_DOMAIN_CANDIDATE="agent-platform/prepared-route-startup/v2";

const B1_CHILD_WORKSPACE_SQL_CANDIDATE="SELECT\n  typeof(operation_id) AS operation_id_storage,\n  CAST(operation_id AS BLOB) AS operation_id_value,\n  typeof(mutation_id) AS mutation_id_storage,\n  CAST(mutation_id AS BLOB) AS mutation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(kind) AS kind_storage,\n  CAST(kind AS BLOB) AS kind_value,\n  typeof(candidate_generation) AS candidate_generation_storage,\n  candidate_generation AS candidate_generation_value,\n  typeof(expected_manifest_id) AS expected_manifest_id_storage,\n  CAST(expected_manifest_id AS BLOB) AS expected_manifest_id_value,\n  typeof(expected_workspace_revision) AS expected_workspace_revision_storage,\n  expected_workspace_revision AS expected_workspace_revision_value,\n  typeof(principal_kind) AS principal_kind_storage,\n  CAST(principal_kind AS BLOB) AS principal_kind_value,\n  typeof(principal_id) AS principal_id_storage,\n  CAST(principal_id AS BLOB) AS principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(target_route_id) AS target_route_id_storage,\n  CAST(target_route_id AS BLOB) AS target_route_id_value,\n  typeof(retirement_id) AS retirement_id_storage,\n  CAST(retirement_id AS BLOB) AS retirement_id_value,\n  typeof(restore_destination_root) AS restore_destination_root_storage,\n  CAST(restore_destination_root AS BLOB) AS restore_destination_root_value,\n  typeof(restore_staging_root) AS restore_staging_root_storage,\n  CAST(restore_staging_root AS BLOB) AS restore_staging_root_value,\n  typeof(scope_kind) AS scope_kind_storage,\n  CAST(scope_kind AS BLOB) AS scope_kind_value,\n  typeof(batch_kind) AS batch_kind_storage,\n  CAST(batch_kind AS BLOB) AS batch_kind_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(batch_member_ordinal) AS batch_member_ordinal_storage,\n  batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(route_generation) AS route_generation_storage,\n  route_generation AS route_generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(startup_deployment_epoch) AS startup_deployment_epoch_storage,\n  startup_deployment_epoch AS startup_deployment_epoch_value,\n  typeof(session_lazy_startup_id) AS session_lazy_startup_id_storage,\n  CAST(session_lazy_startup_id AS BLOB) AS session_lazy_startup_id_value,\n  typeof(failed_recovery_operation_id) AS failed_recovery_operation_id_storage,\n  CAST(failed_recovery_operation_id AS BLOB) AS failed_recovery_operation_id_value,\n  typeof(rotate_operation_id) AS rotate_operation_id_storage,\n  CAST(rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(rotate_step_ordinal) AS rotate_step_ordinal_storage,\n  rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(rotate_scope_claim_id) AS rotate_scope_claim_id_storage,\n  CAST(rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage,\n  rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(rotate_scope_id) AS rotate_scope_id_storage,\n  CAST(rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(rotate_scope_claim_kind) AS rotate_scope_claim_kind_storage,\n  CAST(rotate_scope_claim_kind AS BLOB) AS rotate_scope_claim_kind_value,\n  typeof(rotate_scope_claim_shape) AS rotate_scope_claim_shape_storage,\n  CAST(rotate_scope_claim_shape AS BLOB) AS rotate_scope_claim_shape_value,\n  typeof(rotate_immutable_request_digest) AS rotate_immutable_request_digest_storage,\n  CAST(rotate_immutable_request_digest AS BLOB) AS rotate_immutable_request_digest_value,\n  typeof(rotate_child_kind) AS rotate_child_kind_storage,\n  CAST(rotate_child_kind AS BLOB) AS rotate_child_kind_value,\n  typeof(rotate_child_authority_id) AS rotate_child_authority_id_storage,\n  CAST(rotate_child_authority_id AS BLOB) AS rotate_child_authority_id_value,\n  typeof(rotate_creator_executor_epoch) AS rotate_creator_executor_epoch_storage,\n  rotate_creator_executor_epoch AS rotate_creator_executor_epoch_value,\n  typeof(rotate_creator_deployment_epoch) AS rotate_creator_deployment_epoch_storage,\n  rotate_creator_deployment_epoch AS rotate_creator_deployment_epoch_value,\n  typeof(rotate_immutable_child_digest) AS rotate_immutable_child_digest_storage,\n  CAST(rotate_immutable_child_digest AS BLOB) AS rotate_immutable_child_digest_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.workspace_operations";
const B1_CHILD_WORKSPACE_KEYS_CANDIDATE=Object.freeze(["operation_id_storage","operation_id_value","mutation_id_storage","mutation_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","kind_storage","kind_value","candidate_generation_storage","candidate_generation_value","expected_manifest_id_storage","expected_manifest_id_value","expected_workspace_revision_storage","expected_workspace_revision_value","principal_kind_storage","principal_kind_value","principal_id_storage","principal_id_value","trace_id_storage","trace_id_value","target_route_id_storage","target_route_id_value","retirement_id_storage","retirement_id_value","restore_destination_root_storage","restore_destination_root_value","restore_staging_root_storage","restore_staging_root_value","scope_kind_storage","scope_kind_value","batch_kind_storage","batch_kind_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_id_storage","batch_id_value","batch_member_ordinal_storage","batch_member_ordinal_value","route_generation_storage","route_generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","config_version_storage","config_version_value","configuration_digest_storage","configuration_digest_value","resolved_bundle_digest_storage","resolved_bundle_digest_value","startup_deployment_epoch_storage","startup_deployment_epoch_value","session_lazy_startup_id_storage","session_lazy_startup_id_value","failed_recovery_operation_id_storage","failed_recovery_operation_id_value","rotate_operation_id_storage","rotate_operation_id_value","rotate_step_ordinal_storage","rotate_step_ordinal_value","rotate_scope_claim_id_storage","rotate_scope_claim_id_value","rotate_scope_claim_epoch_storage","rotate_scope_claim_epoch_value","rotate_scope_id_storage","rotate_scope_id_value","rotate_scope_claim_kind_storage","rotate_scope_claim_kind_value","rotate_scope_claim_shape_storage","rotate_scope_claim_shape_value","rotate_immutable_request_digest_storage","rotate_immutable_request_digest_value","rotate_child_kind_storage","rotate_child_kind_value","rotate_child_authority_id_storage","rotate_child_authority_id_value","rotate_creator_executor_epoch_storage","rotate_creator_executor_epoch_value","rotate_creator_deployment_epoch_storage","rotate_creator_deployment_epoch_value","rotate_immutable_child_digest_storage","rotate_immutable_child_digest_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_WORKSPACE_LAYOUT_CANDIDATE=[["operation_id","TEXT",false,16384],["mutation_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["kind","TEXT",false,16384],["candidate_generation","INTEGER",true,16384],["expected_manifest_id","TEXT",true,16384],["expected_workspace_revision","INTEGER",false,16384],["principal_kind","TEXT",false,16384],["principal_id","TEXT",false,16384],["trace_id","TEXT",false,16384],["target_route_id","TEXT",true,16384],["retirement_id","TEXT",true,16384],["restore_destination_root","TEXT",true,16384],["restore_staging_root","TEXT",true,16384],["scope_kind","TEXT",true,16384],["batch_kind","TEXT",true,16384],["scope_id","TEXT",true,16384],["scope_epoch","INTEGER",true,16384],["batch_id","TEXT",true,16384],["batch_member_ordinal","INTEGER",true,16384],["route_generation","INTEGER",true,16384],["sandbox_instance_id","TEXT",true,16384],["config_version","INTEGER",true,16384],["configuration_digest","TEXT",true,16384],["resolved_bundle_digest","TEXT",true,16384],["startup_deployment_epoch","INTEGER",true,16384],["session_lazy_startup_id","TEXT",true,16384],["failed_recovery_operation_id","TEXT",true,16384],["rotate_operation_id","TEXT",true,16384],["rotate_step_ordinal","INTEGER",true,16384],["rotate_scope_claim_id","TEXT",true,16384],["rotate_scope_claim_epoch","INTEGER",true,16384],["rotate_scope_id","TEXT",true,16384],["rotate_scope_claim_kind","TEXT",true,16384],["rotate_scope_claim_shape","TEXT",true,16384],["rotate_immutable_request_digest","TEXT",true,16384],["rotate_child_kind","TEXT",true,16384],["rotate_child_authority_id","TEXT",true,16384],["rotate_creator_executor_epoch","INTEGER",true,16384],["rotate_creator_deployment_epoch","INTEGER",true,16384],["rotate_immutable_child_digest","TEXT",true,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_WORKSPACE_TUPLE_CANDIDATE=["operation_id","mutation_id","org_id","agent_id","session_id","kind","candidate_generation","expected_manifest_id","expected_workspace_revision","principal_kind","principal_id","trace_id","target_route_id","retirement_id","restore_destination_root","restore_staging_root","scope_kind","batch_kind","scope_id","scope_epoch","batch_id","batch_member_ordinal","route_generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest","startup_deployment_epoch","session_lazy_startup_id","failed_recovery_operation_id","rotate_operation_id","rotate_step_ordinal","rotate_scope_claim_id","rotate_scope_claim_epoch","rotate_scope_id","rotate_scope_claim_kind","rotate_scope_claim_shape","rotate_immutable_request_digest","rotate_child_kind","rotate_child_authority_id","rotate_creator_executor_epoch","rotate_creator_deployment_epoch","rotate_immutable_child_digest"] as const;
const B1_CHILD_WORKSPACE_DOMAIN_CANDIDATE="agent-platform/workspace-operation/v2";

const B1_CHILD_CLEANUP_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(service_principal_id) AS service_principal_id_storage,\n  CAST(service_principal_id AS BLOB) AS service_principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(reason) AS reason_storage,\n  CAST(reason AS BLOB) AS reason_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(terminal_restore_set_digest) AS terminal_restore_set_digest_storage,\n  CAST(terminal_restore_set_digest AS BLOB) AS terminal_restore_set_digest_value,\n  typeof(rotate_operation_id) AS rotate_operation_id_storage,\n  CAST(rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(rotate_step_ordinal) AS rotate_step_ordinal_storage,\n  rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(rotate_scope_claim_id) AS rotate_scope_claim_id_storage,\n  CAST(rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage,\n  rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(rotate_scope_id) AS rotate_scope_id_storage,\n  CAST(rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(rotate_scope_claim_kind) AS rotate_scope_claim_kind_storage,\n  CAST(rotate_scope_claim_kind AS BLOB) AS rotate_scope_claim_kind_value,\n  typeof(rotate_scope_claim_shape) AS rotate_scope_claim_shape_storage,\n  CAST(rotate_scope_claim_shape AS BLOB) AS rotate_scope_claim_shape_value,\n  typeof(rotate_immutable_request_digest) AS rotate_immutable_request_digest_storage,\n  CAST(rotate_immutable_request_digest AS BLOB) AS rotate_immutable_request_digest_value,\n  typeof(rotate_child_kind) AS rotate_child_kind_storage,\n  CAST(rotate_child_kind AS BLOB) AS rotate_child_kind_value,\n  typeof(rotate_child_authority_id) AS rotate_child_authority_id_storage,\n  CAST(rotate_child_authority_id AS BLOB) AS rotate_child_authority_id_value,\n  typeof(rotate_creator_executor_epoch) AS rotate_creator_executor_epoch_storage,\n  rotate_creator_executor_epoch AS rotate_creator_executor_epoch_value,\n  typeof(rotate_creator_deployment_epoch) AS rotate_creator_deployment_epoch_storage,\n  rotate_creator_deployment_epoch AS rotate_creator_deployment_epoch_value,\n  typeof(rotate_immutable_child_digest) AS rotate_immutable_child_digest_storage,\n  CAST(rotate_immutable_child_digest AS BLOB) AS rotate_immutable_child_digest_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.prepared_route_startup_cleanup_operations";
const B1_CHILD_CLEANUP_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","service_principal_id_storage","service_principal_id_value","trace_id_storage","trace_id_value","reason_storage","reason_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_id_storage","batch_id_value","terminal_restore_set_digest_storage","terminal_restore_set_digest_value","rotate_operation_id_storage","rotate_operation_id_value","rotate_step_ordinal_storage","rotate_step_ordinal_value","rotate_scope_claim_id_storage","rotate_scope_claim_id_value","rotate_scope_claim_epoch_storage","rotate_scope_claim_epoch_value","rotate_scope_id_storage","rotate_scope_id_value","rotate_scope_claim_kind_storage","rotate_scope_claim_kind_value","rotate_scope_claim_shape_storage","rotate_scope_claim_shape_value","rotate_immutable_request_digest_storage","rotate_immutable_request_digest_value","rotate_child_kind_storage","rotate_child_kind_value","rotate_child_authority_id_storage","rotate_child_authority_id_value","rotate_creator_executor_epoch_storage","rotate_creator_executor_epoch_value","rotate_creator_deployment_epoch_storage","rotate_creator_deployment_epoch_value","rotate_immutable_child_digest_storage","rotate_immutable_child_digest_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_CLEANUP_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["service_principal_id","TEXT",false,16384],["trace_id","TEXT",false,16384],["reason","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["batch_id","TEXT",false,16384],["terminal_restore_set_digest","TEXT",false,16384],["rotate_operation_id","TEXT",true,16384],["rotate_step_ordinal","INTEGER",true,16384],["rotate_scope_claim_id","TEXT",true,16384],["rotate_scope_claim_epoch","INTEGER",true,16384],["rotate_scope_id","TEXT",true,16384],["rotate_scope_claim_kind","TEXT",true,16384],["rotate_scope_claim_shape","TEXT",true,16384],["rotate_immutable_request_digest","TEXT",true,16384],["rotate_child_kind","TEXT",true,16384],["rotate_child_authority_id","TEXT",true,16384],["rotate_creator_executor_epoch","INTEGER",true,16384],["rotate_creator_deployment_epoch","INTEGER",true,16384],["rotate_immutable_child_digest","TEXT",true,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_CLEANUP_TUPLE_CANDIDATE=["recovery_operation_id","service_principal_id","trace_id","reason","scope_id","scope_epoch","batch_id","terminal_restore_set_digest","rotate_operation_id","rotate_step_ordinal","rotate_scope_claim_id","rotate_scope_claim_epoch","rotate_scope_id","rotate_scope_claim_kind","rotate_scope_claim_shape","rotate_immutable_request_digest","rotate_child_kind","rotate_child_authority_id","rotate_creator_executor_epoch","rotate_creator_deployment_epoch","rotate_immutable_child_digest"] as const;
const B1_CHILD_CLEANUP_DOMAIN_CANDIDATE="agent-platform/prepared-route-cleanup/v2";

const B1_CHILD_CLEANUP_ROUTE_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(deployment_epoch) AS deployment_epoch_storage,\n  deployment_epoch AS deployment_epoch_value,\n  typeof(workspace_manifest_id) AS workspace_manifest_id_storage,\n  CAST(workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(workspace_revision) AS workspace_revision_storage,\n  workspace_revision AS workspace_revision_value,\n  typeof(restore_operation_id) AS restore_operation_id_storage,\n  CAST(restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(restore_recovery_operation_id) AS restore_recovery_operation_id_storage,\n  CAST(restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(restore_terminal_result) AS restore_terminal_result_storage,\n  CAST(restore_terminal_result AS BLOB) AS restore_terminal_result_value,\n  typeof(image_digest) AS image_digest_storage,\n  CAST(image_digest AS BLOB) AS image_digest_value,\n  typeof(label_set_digest) AS label_set_digest_storage,\n  CAST(label_set_digest AS BLOB) AS label_set_digest_value,\n  typeof(transport) AS transport_storage,\n  CAST(transport AS BLOB) AS transport_value,\n  typeof(endpoint_ref) AS endpoint_ref_storage,\n  CAST(endpoint_ref AS BLOB) AS endpoint_ref_value,\n  typeof(bootstrap_mount_source) AS bootstrap_mount_source_storage,\n  CAST(bootstrap_mount_source AS BLOB) AS bootstrap_mount_source_value,\n  typeof(skills_mount_source) AS skills_mount_source_storage,\n  CAST(skills_mount_source AS BLOB) AS skills_mount_source_value,\n  typeof(workspace_mount_source) AS workspace_mount_source_storage,\n  CAST(workspace_mount_source AS BLOB) AS workspace_mount_source_value,\n  typeof(bootstrap_mount_destination) AS bootstrap_mount_destination_storage,\n  CAST(bootstrap_mount_destination AS BLOB) AS bootstrap_mount_destination_value,\n  typeof(skills_mount_destination) AS skills_mount_destination_storage,\n  CAST(skills_mount_destination AS BLOB) AS skills_mount_destination_value,\n  typeof(workspace_mount_destination) AS workspace_mount_destination_storage,\n  CAST(workspace_mount_destination AS BLOB) AS workspace_mount_destination_value,\n  typeof(bootstrap_mount_rw) AS bootstrap_mount_rw_storage,\n  bootstrap_mount_rw AS bootstrap_mount_rw_value,\n  typeof(skills_mount_rw) AS skills_mount_rw_storage,\n  skills_mount_rw AS skills_mount_rw_value,\n  typeof(workspace_mount_rw) AS workspace_mount_rw_storage,\n  workspace_mount_rw AS workspace_mount_rw_value,\n  typeof(known_container_name) AS known_container_name_storage,\n  CAST(known_container_name AS BLOB) AS known_container_name_value,\n  typeof(known_host_ip) AS known_host_ip_storage,\n  CAST(known_host_ip AS BLOB) AS known_host_ip_value,\n  typeof(known_host_port) AS known_host_port_storage,\n  known_host_port AS known_host_port_value,\n  typeof(known_guest_port) AS known_guest_port_storage,\n  known_guest_port AS known_guest_port_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(batch_member_ordinal) AS batch_member_ordinal_storage,\n  batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(ordinal) AS ordinal_storage,\n  ordinal AS ordinal_value\nFROM main.prepared_route_startup_cleanup_routes";
const B1_CHILD_CLEANUP_ROUTE_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","route_id_storage","route_id_value","generation_storage","generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","config_version_storage","config_version_value","configuration_digest_storage","configuration_digest_value","resolved_bundle_digest_storage","resolved_bundle_digest_value","deployment_epoch_storage","deployment_epoch_value","workspace_manifest_id_storage","workspace_manifest_id_value","workspace_revision_storage","workspace_revision_value","restore_operation_id_storage","restore_operation_id_value","restore_recovery_operation_id_storage","restore_recovery_operation_id_value","restore_terminal_result_storage","restore_terminal_result_value","image_digest_storage","image_digest_value","label_set_digest_storage","label_set_digest_value","transport_storage","transport_value","endpoint_ref_storage","endpoint_ref_value","bootstrap_mount_source_storage","bootstrap_mount_source_value","skills_mount_source_storage","skills_mount_source_value","workspace_mount_source_storage","workspace_mount_source_value","bootstrap_mount_destination_storage","bootstrap_mount_destination_value","skills_mount_destination_storage","skills_mount_destination_value","workspace_mount_destination_storage","workspace_mount_destination_value","bootstrap_mount_rw_storage","bootstrap_mount_rw_value","skills_mount_rw_storage","skills_mount_rw_value","workspace_mount_rw_storage","workspace_mount_rw_value","known_container_name_storage","known_container_name_value","known_host_ip_storage","known_host_ip_value","known_host_port_storage","known_host_port_value","known_guest_port_storage","known_guest_port_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_id_storage","batch_id_value","batch_member_ordinal_storage","batch_member_ordinal_value","ordinal_storage","ordinal_value"]);
const B1_CHILD_CLEANUP_ROUTE_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["route_id","TEXT",false,16384],["generation","INTEGER",false,16384],["sandbox_instance_id","TEXT",false,16384],["config_version","INTEGER",false,16384],["configuration_digest","TEXT",false,16384],["resolved_bundle_digest","TEXT",false,16384],["deployment_epoch","INTEGER",false,16384],["workspace_manifest_id","TEXT",true,16384],["workspace_revision","INTEGER",false,16384],["restore_operation_id","TEXT",true,16384],["restore_recovery_operation_id","TEXT",true,16384],["restore_terminal_result","TEXT",false,16384],["image_digest","TEXT",false,16384],["label_set_digest","TEXT",false,16384],["transport","TEXT",false,16384],["endpoint_ref","TEXT",false,16384],["bootstrap_mount_source","TEXT",false,16384],["skills_mount_source","TEXT",false,16384],["workspace_mount_source","TEXT",false,16384],["bootstrap_mount_destination","TEXT",false,16384],["skills_mount_destination","TEXT",false,16384],["workspace_mount_destination","TEXT",false,16384],["bootstrap_mount_rw","INTEGER",false,16384],["skills_mount_rw","INTEGER",false,16384],["workspace_mount_rw","INTEGER",false,16384],["known_container_name","TEXT",false,16384],["known_host_ip","TEXT",false,16384],["known_host_port","INTEGER",false,16384],["known_guest_port","INTEGER",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["batch_id","TEXT",false,16384],["batch_member_ordinal","INTEGER",false,16384],["ordinal","INTEGER",false,16384]] as const;
const B1_CHILD_CLEANUP_ROUTE_TUPLE_CANDIDATE=["recovery_operation_id","org_id","agent_id","session_id","route_id","generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest","deployment_epoch","workspace_manifest_id","workspace_revision","restore_operation_id","restore_recovery_operation_id","restore_terminal_result","image_digest","label_set_digest","transport","endpoint_ref","bootstrap_mount_source","skills_mount_source","workspace_mount_source","bootstrap_mount_destination","skills_mount_destination","workspace_mount_destination","bootstrap_mount_rw","skills_mount_rw","workspace_mount_rw","known_container_name","known_host_ip","known_host_port","known_guest_port"] as const;

const B1_CHILD_RESTORE_CRASH_SQL_CANDIDATE="SELECT\n  typeof(restore_recovery_operation_id) AS restore_recovery_operation_id_storage,\n  CAST(restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(service_principal_id) AS service_principal_id_storage,\n  CAST(service_principal_id AS BLOB) AS service_principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(reason) AS reason_storage,\n  CAST(reason AS BLOB) AS reason_value,\n  typeof(cleanup_cause) AS cleanup_cause_storage,\n  CAST(cleanup_cause AS BLOB) AS cleanup_cause_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(deployment_epoch) AS deployment_epoch_storage,\n  deployment_epoch AS deployment_epoch_value,\n  typeof(workspace_manifest_id) AS workspace_manifest_id_storage,\n  CAST(workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(workspace_revision) AS workspace_revision_storage,\n  workspace_revision AS workspace_revision_value,\n  typeof(restore_operation_id) AS restore_operation_id_storage,\n  CAST(restore_operation_id AS BLOB) AS restore_operation_id_value,\n  typeof(expected_restore_state) AS expected_restore_state_storage,\n  CAST(expected_restore_state AS BLOB) AS expected_restore_state_value,\n  typeof(rotate_operation_id) AS rotate_operation_id_storage,\n  CAST(rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(rotate_step_ordinal) AS rotate_step_ordinal_storage,\n  rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(rotate_scope_claim_id) AS rotate_scope_claim_id_storage,\n  CAST(rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage,\n  rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(rotate_scope_id) AS rotate_scope_id_storage,\n  CAST(rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(rotate_scope_claim_kind) AS rotate_scope_claim_kind_storage,\n  CAST(rotate_scope_claim_kind AS BLOB) AS rotate_scope_claim_kind_value,\n  typeof(rotate_scope_claim_shape) AS rotate_scope_claim_shape_storage,\n  CAST(rotate_scope_claim_shape AS BLOB) AS rotate_scope_claim_shape_value,\n  typeof(rotate_immutable_request_digest) AS rotate_immutable_request_digest_storage,\n  CAST(rotate_immutable_request_digest AS BLOB) AS rotate_immutable_request_digest_value,\n  typeof(rotate_child_kind) AS rotate_child_kind_storage,\n  CAST(rotate_child_kind AS BLOB) AS rotate_child_kind_value,\n  typeof(rotate_child_authority_id) AS rotate_child_authority_id_storage,\n  CAST(rotate_child_authority_id AS BLOB) AS rotate_child_authority_id_value,\n  typeof(rotate_creator_executor_epoch) AS rotate_creator_executor_epoch_storage,\n  rotate_creator_executor_epoch AS rotate_creator_executor_epoch_value,\n  typeof(rotate_creator_deployment_epoch) AS rotate_creator_deployment_epoch_storage,\n  rotate_creator_deployment_epoch AS rotate_creator_deployment_epoch_value,\n  typeof(rotate_immutable_child_digest) AS rotate_immutable_child_digest_storage,\n  CAST(rotate_immutable_child_digest AS BLOB) AS rotate_immutable_child_digest_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.prepared_restore_crash_recoveries";
const B1_CHILD_RESTORE_CRASH_KEYS_CANDIDATE=Object.freeze(["restore_recovery_operation_id_storage","restore_recovery_operation_id_value","service_principal_id_storage","service_principal_id_value","trace_id_storage","trace_id_value","reason_storage","reason_value","cleanup_cause_storage","cleanup_cause_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_id_storage","batch_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","route_id_storage","route_id_value","generation_storage","generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","config_version_storage","config_version_value","configuration_digest_storage","configuration_digest_value","resolved_bundle_digest_storage","resolved_bundle_digest_value","deployment_epoch_storage","deployment_epoch_value","workspace_manifest_id_storage","workspace_manifest_id_value","workspace_revision_storage","workspace_revision_value","restore_operation_id_storage","restore_operation_id_value","expected_restore_state_storage","expected_restore_state_value","rotate_operation_id_storage","rotate_operation_id_value","rotate_step_ordinal_storage","rotate_step_ordinal_value","rotate_scope_claim_id_storage","rotate_scope_claim_id_value","rotate_scope_claim_epoch_storage","rotate_scope_claim_epoch_value","rotate_scope_id_storage","rotate_scope_id_value","rotate_scope_claim_kind_storage","rotate_scope_claim_kind_value","rotate_scope_claim_shape_storage","rotate_scope_claim_shape_value","rotate_immutable_request_digest_storage","rotate_immutable_request_digest_value","rotate_child_kind_storage","rotate_child_kind_value","rotate_child_authority_id_storage","rotate_child_authority_id_value","rotate_creator_executor_epoch_storage","rotate_creator_executor_epoch_value","rotate_creator_deployment_epoch_storage","rotate_creator_deployment_epoch_value","rotate_immutable_child_digest_storage","rotate_immutable_child_digest_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_RESTORE_CRASH_LAYOUT_CANDIDATE=[["restore_recovery_operation_id","TEXT",false,16384],["service_principal_id","TEXT",false,16384],["trace_id","TEXT",false,16384],["reason","TEXT",false,16384],["cleanup_cause","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["batch_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["route_id","TEXT",false,16384],["generation","INTEGER",false,16384],["sandbox_instance_id","TEXT",false,16384],["config_version","INTEGER",false,16384],["configuration_digest","TEXT",false,16384],["resolved_bundle_digest","TEXT",false,16384],["deployment_epoch","INTEGER",false,16384],["workspace_manifest_id","TEXT",true,16384],["workspace_revision","INTEGER",false,16384],["restore_operation_id","TEXT",false,16384],["expected_restore_state","TEXT",false,16384],["rotate_operation_id","TEXT",true,16384],["rotate_step_ordinal","INTEGER",true,16384],["rotate_scope_claim_id","TEXT",true,16384],["rotate_scope_claim_epoch","INTEGER",true,16384],["rotate_scope_id","TEXT",true,16384],["rotate_scope_claim_kind","TEXT",true,16384],["rotate_scope_claim_shape","TEXT",true,16384],["rotate_immutable_request_digest","TEXT",true,16384],["rotate_child_kind","TEXT",true,16384],["rotate_child_authority_id","TEXT",true,16384],["rotate_creator_executor_epoch","INTEGER",true,16384],["rotate_creator_deployment_epoch","INTEGER",true,16384],["rotate_immutable_child_digest","TEXT",true,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_RESTORE_CRASH_TUPLE_CANDIDATE=["restore_recovery_operation_id","service_principal_id","trace_id","reason","cleanup_cause","scope_id","scope_epoch","batch_id","org_id","agent_id","session_id","route_id","generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest","deployment_epoch","workspace_manifest_id","workspace_revision","restore_operation_id","expected_restore_state","rotate_operation_id","rotate_step_ordinal","rotate_scope_claim_id","rotate_scope_claim_epoch","rotate_scope_id","rotate_scope_claim_kind","rotate_scope_claim_shape","rotate_immutable_request_digest","rotate_child_kind","rotate_child_authority_id","rotate_creator_executor_epoch","rotate_creator_deployment_epoch","rotate_immutable_child_digest"] as const;
const B1_CHILD_RESTORE_CRASH_DOMAIN_CANDIDATE="agent-platform/prepared-restore-crash-recovery/v2";

const B1_CHILD_ORPHAN_SQL_CANDIDATE="SELECT\n  typeof(orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage,\n  CAST(orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(service_principal_id) AS service_principal_id_storage,\n  CAST(service_principal_id AS BLOB) AS service_principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(reason) AS reason_storage,\n  CAST(reason AS BLOB) AS reason_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(expected_startup_binding_digest) AS expected_startup_binding_digest_storage,\n  CAST(expected_startup_binding_digest AS BLOB) AS expected_startup_binding_digest_value,\n  typeof(observed_container_id) AS observed_container_id_storage,\n  CAST(observed_container_id AS BLOB) AS observed_container_id_value,\n  typeof(observed_container_binding_digest) AS observed_container_binding_digest_storage,\n  CAST(observed_container_binding_digest AS BLOB) AS observed_container_binding_digest_value,\n  typeof(rotate_operation_id) AS rotate_operation_id_storage,\n  CAST(rotate_operation_id AS BLOB) AS rotate_operation_id_value,\n  typeof(rotate_step_ordinal) AS rotate_step_ordinal_storage,\n  rotate_step_ordinal AS rotate_step_ordinal_value,\n  typeof(rotate_scope_claim_id) AS rotate_scope_claim_id_storage,\n  CAST(rotate_scope_claim_id AS BLOB) AS rotate_scope_claim_id_value,\n  typeof(rotate_scope_claim_epoch) AS rotate_scope_claim_epoch_storage,\n  rotate_scope_claim_epoch AS rotate_scope_claim_epoch_value,\n  typeof(rotate_scope_id) AS rotate_scope_id_storage,\n  CAST(rotate_scope_id AS BLOB) AS rotate_scope_id_value,\n  typeof(rotate_scope_claim_kind) AS rotate_scope_claim_kind_storage,\n  CAST(rotate_scope_claim_kind AS BLOB) AS rotate_scope_claim_kind_value,\n  typeof(rotate_scope_claim_shape) AS rotate_scope_claim_shape_storage,\n  CAST(rotate_scope_claim_shape AS BLOB) AS rotate_scope_claim_shape_value,\n  typeof(rotate_immutable_request_digest) AS rotate_immutable_request_digest_storage,\n  CAST(rotate_immutable_request_digest AS BLOB) AS rotate_immutable_request_digest_value,\n  typeof(rotate_child_kind) AS rotate_child_kind_storage,\n  CAST(rotate_child_kind AS BLOB) AS rotate_child_kind_value,\n  typeof(rotate_child_authority_id) AS rotate_child_authority_id_storage,\n  CAST(rotate_child_authority_id AS BLOB) AS rotate_child_authority_id_value,\n  typeof(rotate_creator_executor_epoch) AS rotate_creator_executor_epoch_storage,\n  rotate_creator_executor_epoch AS rotate_creator_executor_epoch_value,\n  typeof(rotate_creator_deployment_epoch) AS rotate_creator_deployment_epoch_storage,\n  rotate_creator_deployment_epoch AS rotate_creator_deployment_epoch_value,\n  typeof(rotate_immutable_child_digest) AS rotate_immutable_child_digest_storage,\n  CAST(rotate_immutable_child_digest AS BLOB) AS rotate_immutable_child_digest_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.startup_orphan_recovery";
const B1_CHILD_ORPHAN_KEYS_CANDIDATE=Object.freeze(["orphan_recovery_operation_id_storage","orphan_recovery_operation_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","service_principal_id_storage","service_principal_id_value","trace_id_storage","trace_id_value","reason_storage","reason_value","route_id_storage","route_id_value","generation_storage","generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","batch_id_storage","batch_id_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","expected_startup_binding_digest_storage","expected_startup_binding_digest_value","observed_container_id_storage","observed_container_id_value","observed_container_binding_digest_storage","observed_container_binding_digest_value","rotate_operation_id_storage","rotate_operation_id_value","rotate_step_ordinal_storage","rotate_step_ordinal_value","rotate_scope_claim_id_storage","rotate_scope_claim_id_value","rotate_scope_claim_epoch_storage","rotate_scope_claim_epoch_value","rotate_scope_id_storage","rotate_scope_id_value","rotate_scope_claim_kind_storage","rotate_scope_claim_kind_value","rotate_scope_claim_shape_storage","rotate_scope_claim_shape_value","rotate_immutable_request_digest_storage","rotate_immutable_request_digest_value","rotate_child_kind_storage","rotate_child_kind_value","rotate_child_authority_id_storage","rotate_child_authority_id_value","rotate_creator_executor_epoch_storage","rotate_creator_executor_epoch_value","rotate_creator_deployment_epoch_storage","rotate_creator_deployment_epoch_value","rotate_immutable_child_digest_storage","rotate_immutable_child_digest_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_ORPHAN_LAYOUT_CANDIDATE=[["orphan_recovery_operation_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["service_principal_id","TEXT",false,16384],["trace_id","TEXT",false,16384],["reason","TEXT",false,16384],["route_id","TEXT",false,16384],["generation","INTEGER",false,16384],["sandbox_instance_id","TEXT",false,16384],["batch_id","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["expected_startup_binding_digest","TEXT",false,16384],["observed_container_id","TEXT",false,16384],["observed_container_binding_digest","TEXT",false,16384],["rotate_operation_id","TEXT",true,16384],["rotate_step_ordinal","INTEGER",true,16384],["rotate_scope_claim_id","TEXT",true,16384],["rotate_scope_claim_epoch","INTEGER",true,16384],["rotate_scope_id","TEXT",true,16384],["rotate_scope_claim_kind","TEXT",true,16384],["rotate_scope_claim_shape","TEXT",true,16384],["rotate_immutable_request_digest","TEXT",true,16384],["rotate_child_kind","TEXT",true,16384],["rotate_child_authority_id","TEXT",true,16384],["rotate_creator_executor_epoch","INTEGER",true,16384],["rotate_creator_deployment_epoch","INTEGER",true,16384],["rotate_immutable_child_digest","TEXT",true,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_ORPHAN_TUPLE_CANDIDATE=["orphan_recovery_operation_id","org_id","agent_id","session_id","service_principal_id","trace_id","reason","route_id","generation","sandbox_instance_id","batch_id","scope_id","scope_epoch","expected_startup_binding_digest","observed_container_id","observed_container_binding_digest","rotate_operation_id","rotate_step_ordinal","rotate_scope_claim_id","rotate_scope_claim_epoch","rotate_scope_id","rotate_scope_claim_kind","rotate_scope_claim_shape","rotate_immutable_request_digest","rotate_child_kind","rotate_child_authority_id","rotate_creator_executor_epoch","rotate_creator_deployment_epoch","rotate_immutable_child_digest"] as const;
const B1_CHILD_ORPHAN_DOMAIN_CANDIDATE="agent-platform/startup-orphan-recovery/v2";

const B1_CHILD_FAILED_RECOVERY_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(admin_operation_id) AS admin_operation_id_storage,\n  CAST(admin_operation_id AS BLOB) AS admin_operation_id_value,\n  typeof(expected_failed_row_version) AS expected_failed_row_version_storage,\n  expected_failed_row_version AS expected_failed_row_version_value,\n  typeof(expected_previous_reconciliation_id) AS expected_previous_reconciliation_id_storage,\n  CAST(expected_previous_reconciliation_id AS BLOB) AS expected_previous_reconciliation_id_value,\n  typeof(source_workspace_version) AS source_workspace_version_storage,\n  source_workspace_version AS source_workspace_version_value,\n  typeof(source_workspace_manifest_id) AS source_workspace_manifest_id_storage,\n  CAST(source_workspace_manifest_id AS BLOB) AS source_workspace_manifest_id_value,\n  typeof(source_cwd) AS source_cwd_storage,\n  CAST(source_cwd AS BLOB) AS source_cwd_value,\n  typeof(source_agent_env_json) AS source_agent_env_json_storage,\n  CAST(source_agent_env_json AS BLOB) AS source_agent_env_json_value,\n  typeof(source_context_digest) AS source_context_digest_storage,\n  CAST(source_context_digest AS BLOB) AS source_context_digest_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(sandbox_profile_id) AS sandbox_profile_id_storage,\n  CAST(sandbox_profile_id AS BLOB) AS sandbox_profile_id_value,\n  typeof(sandbox_profile_digest) AS sandbox_profile_digest_storage,\n  CAST(sandbox_profile_digest AS BLOB) AS sandbox_profile_digest_value,\n  typeof(base_image_digest) AS base_image_digest_storage,\n  CAST(base_image_digest AS BLOB) AS base_image_digest_value,\n  typeof(scope_kind) AS scope_kind_storage,\n  CAST(scope_kind AS BLOB) AS scope_kind_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_kind) AS batch_kind_storage,\n  CAST(batch_kind AS BLOB) AS batch_kind_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(declared_member_count) AS declared_member_count_storage,\n  declared_member_count AS declared_member_count_value,\n  typeof(batch_member_ordinal) AS batch_member_ordinal_storage,\n  batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(prepared_route_id) AS prepared_route_id_storage,\n  CAST(prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(route_generation) AS route_generation_storage,\n  route_generation AS route_generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(startup_deployment_epoch) AS startup_deployment_epoch_storage,\n  startup_deployment_epoch AS startup_deployment_epoch_value,\n  typeof(workspace_restore_operation_id) AS workspace_restore_operation_id_storage,\n  CAST(workspace_restore_operation_id AS BLOB) AS workspace_restore_operation_id_value,\n  typeof(service_principal_id) AS service_principal_id_storage,\n  CAST(service_principal_id AS BLOB) AS service_principal_id_value,\n  typeof(trace_id) AS trace_id_storage,\n  CAST(trace_id AS BLOB) AS trace_id_value,\n  typeof(reason) AS reason_storage,\n  CAST(reason AS BLOB) AS reason_value,\n  typeof(immutable_input_digest) AS immutable_input_digest_storage,\n  CAST(immutable_input_digest AS BLOB) AS immutable_input_digest_value\nFROM main.platform_session_lifecycle_recovery_operations";
const B1_CHILD_FAILED_RECOVERY_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","admin_operation_id_storage","admin_operation_id_value","expected_failed_row_version_storage","expected_failed_row_version_value","expected_previous_reconciliation_id_storage","expected_previous_reconciliation_id_value","source_workspace_version_storage","source_workspace_version_value","source_workspace_manifest_id_storage","source_workspace_manifest_id_value","source_cwd_storage","source_cwd_value","source_agent_env_json_storage","source_agent_env_json_value","source_context_digest_storage","source_context_digest_value","config_version_storage","config_version_value","configuration_digest_storage","configuration_digest_value","resolved_bundle_digest_storage","resolved_bundle_digest_value","sandbox_profile_id_storage","sandbox_profile_id_value","sandbox_profile_digest_storage","sandbox_profile_digest_value","base_image_digest_storage","base_image_digest_value","scope_kind_storage","scope_kind_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_kind_storage","batch_kind_value","batch_id_storage","batch_id_value","declared_member_count_storage","declared_member_count_value","batch_member_ordinal_storage","batch_member_ordinal_value","prepared_route_id_storage","prepared_route_id_value","route_generation_storage","route_generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","startup_deployment_epoch_storage","startup_deployment_epoch_value","workspace_restore_operation_id_storage","workspace_restore_operation_id_value","service_principal_id_storage","service_principal_id_value","trace_id_storage","trace_id_value","reason_storage","reason_value","immutable_input_digest_storage","immutable_input_digest_value"]);
const B1_CHILD_FAILED_RECOVERY_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["admin_operation_id","TEXT",false,16384],["expected_failed_row_version","INTEGER",false,16384],["expected_previous_reconciliation_id","TEXT",false,16384],["source_workspace_version","INTEGER",false,16384],["source_workspace_manifest_id","TEXT",true,16384],["source_cwd","TEXT",false,16384],["source_agent_env_json","TEXT",false,65536],["source_context_digest","TEXT",false,16384],["config_version","INTEGER",false,16384],["configuration_digest","TEXT",false,16384],["resolved_bundle_digest","TEXT",false,16384],["sandbox_profile_id","TEXT",false,16384],["sandbox_profile_digest","TEXT",false,16384],["base_image_digest","TEXT",false,16384],["scope_kind","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["batch_kind","TEXT",false,16384],["batch_id","TEXT",false,16384],["declared_member_count","INTEGER",false,16384],["batch_member_ordinal","INTEGER",false,16384],["prepared_route_id","TEXT",false,16384],["route_generation","INTEGER",false,16384],["sandbox_instance_id","TEXT",false,16384],["startup_deployment_epoch","INTEGER",false,16384],["workspace_restore_operation_id","TEXT",false,16384],["service_principal_id","TEXT",false,16384],["trace_id","TEXT",false,16384],["reason","TEXT",false,16384],["immutable_input_digest","TEXT",false,16384]] as const;
const B1_CHILD_FAILED_RECOVERY_TUPLE_CANDIDATE=["recovery_operation_id","org_id","agent_id","session_id","admin_operation_id","expected_failed_row_version","expected_previous_reconciliation_id","source_workspace_version","source_workspace_manifest_id","source_cwd","source_agent_env_json","source_context_digest","config_version","configuration_digest","resolved_bundle_digest","sandbox_profile_id","sandbox_profile_digest","base_image_digest","scope_kind","scope_id","scope_epoch","batch_kind","batch_id","declared_member_count","batch_member_ordinal","prepared_route_id","route_generation","sandbox_instance_id","startup_deployment_epoch","workspace_restore_operation_id","service_principal_id","trace_id","reason"] as const;
const B1_CHILD_FAILED_RECOVERY_DOMAIN_CANDIDATE="agent-platform/failed-session-recovery/v2";

const B1_CHILD_ROUTE_MEMBERSHIP_SQL_CANDIDATE="SELECT\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(batch_member_ordinal) AS batch_member_ordinal_storage,\n  batch_member_ordinal AS batch_member_ordinal_value,\n  typeof(generation) AS generation_storage,\n  generation AS generation_value,\n  typeof(sandbox_instance_id) AS sandbox_instance_id_storage,\n  CAST(sandbox_instance_id AS BLOB) AS sandbox_instance_id_value,\n  typeof(config_version) AS config_version_storage,\n  config_version AS config_version_value,\n  typeof(configuration_digest) AS configuration_digest_storage,\n  CAST(configuration_digest AS BLOB) AS configuration_digest_value,\n  typeof(resolved_bundle_digest) AS resolved_bundle_digest_storage,\n  CAST(resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value,\n  typeof(deployment_epoch) AS deployment_epoch_storage,\n  deployment_epoch AS deployment_epoch_value\nFROM main.route_generations";
const B1_CHILD_ROUTE_MEMBERSHIP_KEYS_CANDIDATE=Object.freeze(["route_id_storage","route_id_value","org_id_storage","org_id_value","agent_id_storage","agent_id_value","session_id_storage","session_id_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","batch_id_storage","batch_id_value","batch_member_ordinal_storage","batch_member_ordinal_value","generation_storage","generation_value","sandbox_instance_id_storage","sandbox_instance_id_value","config_version_storage","config_version_value","configuration_digest_storage","configuration_digest_value","resolved_bundle_digest_storage","resolved_bundle_digest_value","deployment_epoch_storage","deployment_epoch_value"]);
const B1_CHILD_ROUTE_MEMBERSHIP_LAYOUT_CANDIDATE=[["route_id","TEXT",false,16384],["org_id","TEXT",false,16384],["agent_id","TEXT",false,16384],["session_id","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["batch_id","TEXT",false,16384],["batch_member_ordinal","INTEGER",false,16384],["generation","INTEGER",false,16384],["sandbox_instance_id","TEXT",false,16384],["config_version","INTEGER",false,16384],["configuration_digest","TEXT",false,16384],["resolved_bundle_digest","TEXT",false,16384],["deployment_epoch","INTEGER",false,16384]] as const;
const B1_CHILD_ROUTE_MEMBERSHIP_TUPLE_CANDIDATE=["route_id","org_id","agent_id","session_id","scope_id","scope_epoch","batch_id","batch_member_ordinal","generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest","deployment_epoch"] as const;

const B1_CHILD_BATCH_MEMBERSHIP_SQL_CANDIDATE="SELECT\n  typeof(batch_id) AS batch_id_storage,\n  CAST(batch_id AS BLOB) AS batch_id_value,\n  typeof(scope_id) AS scope_id_storage,\n  CAST(scope_id AS BLOB) AS scope_id_value,\n  typeof(scope_epoch) AS scope_epoch_storage,\n  scope_epoch AS scope_epoch_value,\n  typeof(declared_member_count) AS declared_member_count_storage,\n  declared_member_count AS declared_member_count_value\nFROM main.route_batches";
const B1_CHILD_BATCH_MEMBERSHIP_KEYS_CANDIDATE=Object.freeze(["batch_id_storage","batch_id_value","scope_id_storage","scope_id_value","scope_epoch_storage","scope_epoch_value","declared_member_count_storage","declared_member_count_value"]);
const B1_CHILD_BATCH_MEMBERSHIP_LAYOUT_CANDIDATE=[["batch_id","TEXT",false,16384],["scope_id","TEXT",false,16384],["scope_epoch","INTEGER",false,16384],["declared_member_count","INTEGER",false,16384]] as const;
const B1_CHILD_BATCH_MEMBERSHIP_TUPLE_CANDIDATE=["batch_id","scope_id","scope_epoch","declared_member_count"] as const;

type B1ChildDigestScalarCandidate=null|string|bigint;
type B1ChildDigestRowCandidate=Record<string,B1ChildDigestScalarCandidate>;
// Private fixed-projection decoding. It is not an authority reader or a public codec.
function decodeB1ChildDigestRowsCandidate(values:readonly unknown[],keys:readonly string[],layout:readonly (readonly [string,'TEXT'|'INTEGER',boolean,number])[]):B1ChildDigestRowCandidate[]{
  return values.map(value=>{
    const row=b1WorkspaceRow(value,keys),decoded:B1ChildDigestRowCandidate=Object.create(null);
    for(const [field,type,nullable,maximum]of layout){
      decoded[field]=nullable&&b1WorkspaceNull(row,field)?null:type==='INTEGER'?b1WorkspaceInteger(row,field,0n):field==='immutable_input_digest'?b1WorkspaceDigest(row,field):b1WorkspaceText(row,field,maximum);
    }
    return decoded;
  });
}
function hashB1ChildDigestTupleCandidate(domain:string,tuple:readonly string[],row:B1ChildDigestRowCandidate):B1ReconciliationHashCandidate {
  const hash=b1ReconciliationCreateHashCandidate('sha256');hash.update(domain+'\0','ascii');
  for(const field of tuple)appendB1ReconciliationFieldCandidate(hash,row[field]);
  return hash;
}
function assertB1ChildDigestTupleCandidate(domain:string,tuple:readonly string[],rows:readonly B1ChildDigestRowCandidate[]):void {
  for(const row of rows)if(hashB1ChildDigestTupleCandidate(domain,tuple,row).digest('hex')!==row.immutable_input_digest)b1WorkspaceCorrupt();
}
function assertCompletedB1ChildDigestRowsCandidate(
  lazyRows:readonly unknown[],lazyRecoveryRows:readonly unknown[],startupRows:readonly unknown[],workspaceRows:readonly unknown[],
  cleanupRows:readonly unknown[],cleanupRouteRows:readonly unknown[],restoreCrashRows:readonly unknown[],orphanRows:readonly unknown[],failedRows:readonly unknown[],
  routeMembershipRows:readonly unknown[],batchMembershipRows:readonly unknown[],
):void {
  const lazy=decodeB1ChildDigestRowsCandidate(lazyRows,B1_CHILD_LAZY_STARTUP_KEYS_CANDIDATE,B1_CHILD_LAZY_STARTUP_LAYOUT_CANDIDATE);
  const lazyRecovery=decodeB1ChildDigestRowsCandidate(lazyRecoveryRows,B1_CHILD_LAZY_RECOVERY_KEYS_CANDIDATE,B1_CHILD_LAZY_RECOVERY_LAYOUT_CANDIDATE);
  const startups=decodeB1ChildDigestRowsCandidate(startupRows,B1_CHILD_ROUTE_STARTUP_KEYS_CANDIDATE,B1_CHILD_ROUTE_STARTUP_LAYOUT_CANDIDATE);
  const workspace=decodeB1ChildDigestRowsCandidate(workspaceRows,B1_CHILD_WORKSPACE_KEYS_CANDIDATE,B1_CHILD_WORKSPACE_LAYOUT_CANDIDATE);
  const cleanups=decodeB1ChildDigestRowsCandidate(cleanupRows,B1_CHILD_CLEANUP_KEYS_CANDIDATE,B1_CHILD_CLEANUP_LAYOUT_CANDIDATE);
  const children=decodeB1ChildDigestRowsCandidate(cleanupRouteRows,B1_CHILD_CLEANUP_ROUTE_KEYS_CANDIDATE,B1_CHILD_CLEANUP_ROUTE_LAYOUT_CANDIDATE);
  const restoreCrashes=decodeB1ChildDigestRowsCandidate(restoreCrashRows,B1_CHILD_RESTORE_CRASH_KEYS_CANDIDATE,B1_CHILD_RESTORE_CRASH_LAYOUT_CANDIDATE);
  const orphans=decodeB1ChildDigestRowsCandidate(orphanRows,B1_CHILD_ORPHAN_KEYS_CANDIDATE,B1_CHILD_ORPHAN_LAYOUT_CANDIDATE);
  const failed=decodeB1ChildDigestRowsCandidate(failedRows,B1_CHILD_FAILED_RECOVERY_KEYS_CANDIDATE,B1_CHILD_FAILED_RECOVERY_LAYOUT_CANDIDATE);
  const routeMembers=decodeB1ChildDigestRowsCandidate(routeMembershipRows,B1_CHILD_ROUTE_MEMBERSHIP_KEYS_CANDIDATE,B1_CHILD_ROUTE_MEMBERSHIP_LAYOUT_CANDIDATE);
  const batchMembers=decodeB1ChildDigestRowsCandidate(batchMembershipRows,B1_CHILD_BATCH_MEMBERSHIP_KEYS_CANDIDATE,B1_CHILD_BATCH_MEMBERSHIP_LAYOUT_CANDIDATE);
  assertB1ChildDigestTupleCandidate(B1_CHILD_LAZY_STARTUP_DOMAIN_CANDIDATE,B1_CHILD_LAZY_STARTUP_TUPLE_CANDIDATE,lazy);
  assertB1ChildDigestTupleCandidate(B1_CHILD_LAZY_RECOVERY_DOMAIN_CANDIDATE,B1_CHILD_LAZY_RECOVERY_TUPLE_CANDIDATE,lazyRecovery);
  assertB1ChildDigestTupleCandidate(B1_CHILD_ROUTE_STARTUP_DOMAIN_CANDIDATE,B1_CHILD_ROUTE_STARTUP_TUPLE_CANDIDATE,startups);
  assertB1ChildDigestTupleCandidate(B1_CHILD_WORKSPACE_DOMAIN_CANDIDATE,B1_CHILD_WORKSPACE_TUPLE_CANDIDATE,workspace);
  assertB1ChildDigestTupleCandidate(B1_CHILD_RESTORE_CRASH_DOMAIN_CANDIDATE,B1_CHILD_RESTORE_CRASH_TUPLE_CANDIDATE,restoreCrashes);
  assertB1ChildDigestTupleCandidate(B1_CHILD_ORPHAN_DOMAIN_CANDIDATE,B1_CHILD_ORPHAN_TUPLE_CANDIDATE,orphans);
  assertB1ChildDigestTupleCandidate(B1_CHILD_FAILED_RECOVERY_DOMAIN_CANDIDATE,B1_CHILD_FAILED_RECOVERY_TUPLE_CANDIDATE,failed);
  // Derive cleanup membership from all retained startups, not from the supplied child list.
  const sourceByRoute=new Map<string,B1ChildDigestRowCandidate>(),sourcesByBatch=new Map<string,B1ChildDigestRowCandidate[]>();
  for(const row of startups){
    const route=row.route_id as string,batch=row.batch_id as string;
    if(sourceByRoute.has(route))b1WorkspaceCorrupt();sourceByRoute.set(route,row);
    const group=sourcesByBatch.get(batch);if(group===undefined)sourcesByBatch.set(batch,[row]);else group.push(row);
  }
  const parents=new Map<string,B1ChildDigestRowCandidate>(),batches=new Set<string>(),childrenByParent=new Map<string,B1ChildDigestRowCandidate[]>(),seen=new Set<string>();
  const batchesById=new Map<string,B1ChildDigestRowCandidate>(),routesByBatch=new Map<string,B1ChildDigestRowCandidate[]>(),routeIds=new Set<string>();
  for(const row of batchMembers){const id=row.batch_id as string;if(batchesById.has(id))b1WorkspaceCorrupt();batchesById.set(id,row);}
  for(const row of routeMembers){
    const id=row.route_id as string,batch=row.batch_id as string;if(routeIds.has(id))b1WorkspaceCorrupt();routeIds.add(id);
    const group=routesByBatch.get(batch);if(group===undefined)routesByBatch.set(batch,[row]);else group.push(row);
  }
  for(const row of cleanups){
    const id=row.recovery_operation_id as string,batch=row.batch_id as string;
    if(parents.has(id)||batches.has(batch))b1WorkspaceCorrupt();parents.set(id,row);batches.add(batch);
    const declared=batchesById.get(batch),members=routesByBatch.get(batch)??[],startupMembers=sourcesByBatch.get(batch)??[];
    if(declared===undefined||declared.scope_id!==row.scope_id||declared.scope_epoch!==row.scope_epoch||declared.declared_member_count!==BigInt(members.length)||members.length===0||startupMembers.length!==members.length)b1WorkspaceCorrupt();
    const ordinals=new Set<bigint>();
    for(const member of members){
      const source=sourceByRoute.get(member.route_id as string);if(source===undefined)b1WorkspaceCorrupt();
      for(const field of B1_CHILD_ROUTE_MEMBERSHIP_TUPLE_CANDIDATE)if(member[field]!==source[field])b1WorkspaceCorrupt();
      const ordinal=member.batch_member_ordinal as bigint;if(ordinal>=BigInt(members.length)||ordinals.has(ordinal))b1WorkspaceCorrupt();ordinals.add(ordinal);
    }
  }
  for(const row of children){
    const id=row.recovery_operation_id as string,parent=parents.get(id),source=sourceByRoute.get(row.route_id as string);
    if(parent===undefined||source===undefined)b1WorkspaceCorrupt();
    for(const field of ['scope_id','scope_epoch','batch_id'])if(row[field]!==parent[field])b1WorkspaceCorrupt();
    for(const field of ['org_id','agent_id','session_id','route_id','scope_id','scope_epoch','batch_id','batch_member_ordinal','generation','sandbox_instance_id','config_version','configuration_digest','resolved_bundle_digest','deployment_epoch','workspace_manifest_id','workspace_revision','image_digest','label_set_digest','transport','bootstrap_mount_source','skills_mount_source','workspace_mount_source','bootstrap_mount_destination','skills_mount_destination','workspace_mount_destination','bootstrap_mount_rw','skills_mount_rw','workspace_mount_rw'])if(row[field]!==source[field])b1WorkspaceCorrupt();
    for(const [child,original]of [['known_container_name','container_name'],['known_host_ip','host_ip'],['known_host_port','host_port'],['known_guest_port','guest_port'],['ordinal','batch_member_ordinal']])if(row[child]!==source[original])b1WorkspaceCorrupt();
    const identity=JSON.stringify([id,row.route_id]);if(seen.has(identity))b1WorkspaceCorrupt();seen.add(identity);
    const group=childrenByParent.get(id);if(group===undefined)childrenByParent.set(id,[row]);else group.push(row);
  }
  for(const parent of cleanups){
    const id=parent.recovery_operation_id as string,actual=childrenByParent.get(id)??[],expected=sourcesByBatch.get(parent.batch_id as string)??[];
    if(actual.length!==expected.length||expected.some(row=>!seen.has(JSON.stringify([id,row.route_id]))))b1WorkspaceCorrupt();
    actual.sort((left,right)=>{for(const field of ['org_id','agent_id','session_id','route_id']){const result=Buffer.compare(Buffer.from(left[field] as string,'utf8'),Buffer.from(right[field] as string,'utf8'));if(result!==0)return result;}return 0;});
    const hash=hashB1ChildDigestTupleCandidate(B1_CHILD_CLEANUP_DOMAIN_CANDIDATE,B1_CHILD_CLEANUP_TUPLE_CANDIDATE,parent);
    appendB1ReconciliationFieldCandidate(hash,BigInt(actual.length));
    for(const row of actual)for(const field of B1_CHILD_CLEANUP_ROUTE_TUPLE_CANDIDATE)appendB1ReconciliationFieldCandidate(hash,row[field]);
    if(hash.digest('hex')!==parent.immutable_input_digest)b1WorkspaceCorrupt();
  }
}

const B1_CHILD_STATE_LAZY_STARTUP_SQL_CANDIDATE="SELECT\n  typeof(lazy_startup_id) AS lazy_startup_id_storage,\n  CAST(lazy_startup_id AS BLOB) AS lazy_startup_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(current_recovery_operation_id) AS current_recovery_operation_id_storage,\n  CAST(current_recovery_operation_id AS BLOB) AS current_recovery_operation_id_value\nFROM main.platform_session_lazy_startups";
const B1_CHILD_STATE_LAZY_STARTUP_KEYS_CANDIDATE=Object.freeze(["lazy_startup_id_storage","lazy_startup_id_value","state_storage","state_value","current_recovery_operation_id_storage","current_recovery_operation_id_value"]);
const B1_CHILD_STATE_LAZY_STARTUP_LAYOUT_CANDIDATE=[["lazy_startup_id","TEXT",false,16384],["state","TEXT",false,16384],["current_recovery_operation_id","TEXT",true,16384]] as const;

const B1_CHILD_STATE_LAZY_RECOVERY_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(outcome) AS outcome_storage,\n  CAST(outcome AS BLOB) AS outcome_value\nFROM main.platform_session_lazy_startup_recoveries";
const B1_CHILD_STATE_LAZY_RECOVERY_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","state_storage","state_value","outcome_storage","outcome_value"]);
const B1_CHILD_STATE_LAZY_RECOVERY_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["state","TEXT",false,16384],["outcome","TEXT",true,16384]] as const;

const B1_CHILD_STATE_ROUTE_STARTUP_SQL_CANDIDATE="SELECT\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(phase) AS phase_storage,\n  CAST(phase AS BLOB) AS phase_value\nFROM main.prepared_route_startups";
const B1_CHILD_STATE_ROUTE_STARTUP_KEYS_CANDIDATE=Object.freeze(["route_id_storage","route_id_value","phase_storage","phase_value"]);
const B1_CHILD_STATE_ROUTE_STARTUP_LAYOUT_CANDIDATE=[["route_id","TEXT",false,16384],["phase","TEXT",false,16384]] as const;

const B1_CHILD_STATE_WORKSPACE_SQL_CANDIDATE="SELECT\n  typeof(operation_id) AS operation_id_storage,\n  CAST(operation_id AS BLOB) AS operation_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value\nFROM main.workspace_operations";
const B1_CHILD_STATE_WORKSPACE_KEYS_CANDIDATE=Object.freeze(["operation_id_storage","operation_id_value","state_storage","state_value"]);
const B1_CHILD_STATE_WORKSPACE_LAYOUT_CANDIDATE=[["operation_id","TEXT",false,16384],["state","TEXT",false,16384]] as const;

const B1_CHILD_STATE_CLEANUP_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value\nFROM main.prepared_route_startup_cleanup_operations";
const B1_CHILD_STATE_CLEANUP_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","state_storage","state_value"]);
const B1_CHILD_STATE_CLEANUP_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["state","TEXT",false,16384]] as const;

const B1_CHILD_STATE_CLEANUP_ROUTE_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(route_id) AS route_id_storage,\n  CAST(route_id AS BLOB) AS route_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value\nFROM main.prepared_route_startup_cleanup_routes";
const B1_CHILD_STATE_CLEANUP_ROUTE_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","route_id_storage","route_id_value","state_storage","state_value"]);
const B1_CHILD_STATE_CLEANUP_ROUTE_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["route_id","TEXT",false,16384],["state","TEXT",false,16384]] as const;

const B1_CHILD_STATE_RESTORE_CRASH_SQL_CANDIDATE="SELECT\n  typeof(restore_recovery_operation_id) AS restore_recovery_operation_id_storage,\n  CAST(restore_recovery_operation_id AS BLOB) AS restore_recovery_operation_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(terminal_restore_result) AS terminal_restore_result_storage,\n  CAST(terminal_restore_result AS BLOB) AS terminal_restore_result_value\nFROM main.prepared_restore_crash_recoveries";
const B1_CHILD_STATE_RESTORE_CRASH_KEYS_CANDIDATE=Object.freeze(["restore_recovery_operation_id_storage","restore_recovery_operation_id_value","state_storage","state_value","terminal_restore_result_storage","terminal_restore_result_value"]);
const B1_CHILD_STATE_RESTORE_CRASH_LAYOUT_CANDIDATE=[["restore_recovery_operation_id","TEXT",false,16384],["state","TEXT",false,16384],["terminal_restore_result","TEXT",true,16384]] as const;

const B1_CHILD_STATE_ORPHAN_SQL_CANDIDATE="SELECT\n  typeof(orphan_recovery_operation_id) AS orphan_recovery_operation_id_storage,\n  CAST(orphan_recovery_operation_id AS BLOB) AS orphan_recovery_operation_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value\nFROM main.startup_orphan_recovery";
const B1_CHILD_STATE_ORPHAN_KEYS_CANDIDATE=Object.freeze(["orphan_recovery_operation_id_storage","orphan_recovery_operation_id_value","state_storage","state_value"]);
const B1_CHILD_STATE_ORPHAN_LAYOUT_CANDIDATE=[["orphan_recovery_operation_id","TEXT",false,16384],["state","TEXT",false,16384]] as const;

const B1_CHILD_STATE_FAILED_RECOVERY_SQL_CANDIDATE="SELECT\n  typeof(recovery_operation_id) AS recovery_operation_id_storage,\n  CAST(recovery_operation_id AS BLOB) AS recovery_operation_id_value,\n  typeof(state) AS state_storage,\n  CAST(state AS BLOB) AS state_value,\n  typeof(outcome) AS outcome_storage,\n  CAST(outcome AS BLOB) AS outcome_value\nFROM main.platform_session_lifecycle_recovery_operations";
const B1_CHILD_STATE_FAILED_RECOVERY_KEYS_CANDIDATE=Object.freeze(["recovery_operation_id_storage","recovery_operation_id_value","state_storage","state_value","outcome_storage","outcome_value"]);
const B1_CHILD_STATE_FAILED_RECOVERY_LAYOUT_CANDIDATE=[["recovery_operation_id","TEXT",false,16384],["state","TEXT",false,16384],["outcome","TEXT",true,16384]] as const;

const B1_RECONCILIATION_CHILD_FORMATS_CANDIDATE=[
  [B1_CHILD_LAZY_STARTUP_KEYS_CANDIDATE,B1_CHILD_LAZY_STARTUP_LAYOUT_CANDIDATE],
  [B1_CHILD_LAZY_RECOVERY_KEYS_CANDIDATE,B1_CHILD_LAZY_RECOVERY_LAYOUT_CANDIDATE],
  [B1_CHILD_ROUTE_STARTUP_KEYS_CANDIDATE,B1_CHILD_ROUTE_STARTUP_LAYOUT_CANDIDATE],
  [B1_CHILD_WORKSPACE_KEYS_CANDIDATE,B1_CHILD_WORKSPACE_LAYOUT_CANDIDATE],
  [B1_CHILD_CLEANUP_KEYS_CANDIDATE,B1_CHILD_CLEANUP_LAYOUT_CANDIDATE],
  [B1_CHILD_CLEANUP_ROUTE_KEYS_CANDIDATE,B1_CHILD_CLEANUP_ROUTE_LAYOUT_CANDIDATE],
  [B1_CHILD_RESTORE_CRASH_KEYS_CANDIDATE,B1_CHILD_RESTORE_CRASH_LAYOUT_CANDIDATE],
  [B1_CHILD_ORPHAN_KEYS_CANDIDATE,B1_CHILD_ORPHAN_LAYOUT_CANDIDATE],
  [B1_CHILD_FAILED_RECOVERY_KEYS_CANDIDATE,B1_CHILD_FAILED_RECOVERY_LAYOUT_CANDIDATE],
  [B1_CHILD_ROUTE_MEMBERSHIP_KEYS_CANDIDATE,B1_CHILD_ROUTE_MEMBERSHIP_LAYOUT_CANDIDATE],
  [B1_CHILD_BATCH_MEMBERSHIP_KEYS_CANDIDATE,B1_CHILD_BATCH_MEMBERSHIP_LAYOUT_CANDIDATE],
] as const;
const B1_RECONCILIATION_STATE_FORMATS_CANDIDATE=[
  [B1_CHILD_STATE_LAZY_STARTUP_KEYS_CANDIDATE,B1_CHILD_STATE_LAZY_STARTUP_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_LAZY_RECOVERY_KEYS_CANDIDATE,B1_CHILD_STATE_LAZY_RECOVERY_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_ROUTE_STARTUP_KEYS_CANDIDATE,B1_CHILD_STATE_ROUTE_STARTUP_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_WORKSPACE_KEYS_CANDIDATE,B1_CHILD_STATE_WORKSPACE_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_CLEANUP_KEYS_CANDIDATE,B1_CHILD_STATE_CLEANUP_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_CLEANUP_ROUTE_KEYS_CANDIDATE,B1_CHILD_STATE_CLEANUP_ROUTE_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_RESTORE_CRASH_KEYS_CANDIDATE,B1_CHILD_STATE_RESTORE_CRASH_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_ORPHAN_KEYS_CANDIDATE,B1_CHILD_STATE_ORPHAN_LAYOUT_CANDIDATE],
  [B1_CHILD_STATE_FAILED_RECOVERY_KEYS_CANDIDATE,B1_CHILD_STATE_FAILED_RECOVERY_LAYOUT_CANDIDATE],
] as const;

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
