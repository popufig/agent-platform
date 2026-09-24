// PSE intrinsic native-query draft, NOT the whole residual or a runtime postimage.
import { types as nativeTypes } from 'node:util';

const PSE_SCOPED_SQL = "SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(lifecycle_state) AS lifecycle_state_storage,\n  CAST(lifecycle_state AS BLOB) AS lifecycle_state_value,\n  typeof(prepared_route_id) AS prepared_route_id_storage,\n  CAST(prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(current_route_id) AS current_route_id_storage,\n  CAST(current_route_id AS BLOB) AS current_route_id_value,\n  typeof(current_generation) AS current_generation_storage,\n  current_generation AS current_generation_value,\n  typeof(next_generation) AS next_generation_storage,\n  next_generation AS next_generation_value,\n  typeof(admission_state) AS admission_state_storage,\n  CAST(admission_state AS BLOB) AS admission_state_value,\n  typeof(last_lifecycle_reconciliation_id) AS last_lifecycle_reconciliation_id_storage,\n  CAST(last_lifecycle_reconciliation_id AS BLOB) AS last_lifecycle_reconciliation_id_value,\n  typeof(current_turn_id) AS current_turn_id_storage,\n  CAST(current_turn_id AS BLOB) AS current_turn_id_value,\n  typeof(current_admin_operation_id) AS current_admin_operation_id_storage,\n  CAST(current_admin_operation_id AS BLOB) AS current_admin_operation_id_value,\n  typeof(committed_transcript_head) AS committed_transcript_head_storage,\n  CAST(committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(transcript_version) AS transcript_version_storage,\n  transcript_version AS transcript_version_value,\n  typeof(workspace_manifest_id) AS workspace_manifest_id_storage,\n  CAST(workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(workspace_version) AS workspace_version_storage,\n  workspace_version AS workspace_version_value,\n  typeof(cwd) AS cwd_storage,\n  CAST(cwd AS BLOB) AS cwd_value,\n  typeof(agent_env_json) AS agent_env_json_storage,\n  CAST(agent_env_json AS BLOB) AS agent_env_json_value,\n  typeof(row_version) AS row_version_storage,\n  row_version AS row_version_value,\n  typeof(updated_at_ms) AS updated_at_ms_storage,\n  updated_at_ms AS updated_at_ms_value,\n  typeof(ownerless_restoring_session_id) AS ownerless_restoring_session_id_storage,\n  CAST(ownerless_restoring_session_id AS BLOB) AS ownerless_restoring_session_id_value,\n  typeof(workspace_last_used_at_ms) AS workspace_last_used_at_ms_storage,\n  workspace_last_used_at_ms AS workspace_last_used_at_ms_value,\n  typeof(workspace_last_use_mutation_id) AS workspace_last_use_mutation_id_storage,\n  CAST(workspace_last_use_mutation_id AS BLOB) AS workspace_last_use_mutation_id_value\nFROM platform_session_execution\nWHERE CAST(org_id AS BLOB) = ?\n  AND CAST(agent_id AS BLOB) = ?\n  AND CAST(session_id AS BLOB) = ?";
const PSE_ALL_SQL = "SELECT\n  typeof(org_id) AS org_id_storage,\n  CAST(org_id AS BLOB) AS org_id_value,\n  typeof(agent_id) AS agent_id_storage,\n  CAST(agent_id AS BLOB) AS agent_id_value,\n  typeof(session_id) AS session_id_storage,\n  CAST(session_id AS BLOB) AS session_id_value,\n  typeof(lifecycle_state) AS lifecycle_state_storage,\n  CAST(lifecycle_state AS BLOB) AS lifecycle_state_value,\n  typeof(prepared_route_id) AS prepared_route_id_storage,\n  CAST(prepared_route_id AS BLOB) AS prepared_route_id_value,\n  typeof(current_route_id) AS current_route_id_storage,\n  CAST(current_route_id AS BLOB) AS current_route_id_value,\n  typeof(current_generation) AS current_generation_storage,\n  current_generation AS current_generation_value,\n  typeof(next_generation) AS next_generation_storage,\n  next_generation AS next_generation_value,\n  typeof(admission_state) AS admission_state_storage,\n  CAST(admission_state AS BLOB) AS admission_state_value,\n  typeof(last_lifecycle_reconciliation_id) AS last_lifecycle_reconciliation_id_storage,\n  CAST(last_lifecycle_reconciliation_id AS BLOB) AS last_lifecycle_reconciliation_id_value,\n  typeof(current_turn_id) AS current_turn_id_storage,\n  CAST(current_turn_id AS BLOB) AS current_turn_id_value,\n  typeof(current_admin_operation_id) AS current_admin_operation_id_storage,\n  CAST(current_admin_operation_id AS BLOB) AS current_admin_operation_id_value,\n  typeof(committed_transcript_head) AS committed_transcript_head_storage,\n  CAST(committed_transcript_head AS BLOB) AS committed_transcript_head_value,\n  typeof(transcript_version) AS transcript_version_storage,\n  transcript_version AS transcript_version_value,\n  typeof(workspace_manifest_id) AS workspace_manifest_id_storage,\n  CAST(workspace_manifest_id AS BLOB) AS workspace_manifest_id_value,\n  typeof(workspace_version) AS workspace_version_storage,\n  workspace_version AS workspace_version_value,\n  typeof(cwd) AS cwd_storage,\n  CAST(cwd AS BLOB) AS cwd_value,\n  typeof(agent_env_json) AS agent_env_json_storage,\n  CAST(agent_env_json AS BLOB) AS agent_env_json_value,\n  typeof(row_version) AS row_version_storage,\n  row_version AS row_version_value,\n  typeof(updated_at_ms) AS updated_at_ms_storage,\n  updated_at_ms AS updated_at_ms_value,\n  typeof(ownerless_restoring_session_id) AS ownerless_restoring_session_id_storage,\n  CAST(ownerless_restoring_session_id AS BLOB) AS ownerless_restoring_session_id_value,\n  typeof(workspace_last_used_at_ms) AS workspace_last_used_at_ms_storage,\n  workspace_last_used_at_ms AS workspace_last_used_at_ms_value,\n  typeof(workspace_last_use_mutation_id) AS workspace_last_use_mutation_id_storage,\n  CAST(workspace_last_use_mutation_id AS BLOB) AS workspace_last_use_mutation_id_value\nFROM platform_session_execution\nORDER BY CAST(org_id AS BLOB), CAST(agent_id AS BLOB), CAST(session_id AS BLOB)";
const PSE_PROJECTION_KEYS = Object.freeze([
  "org_id_storage",
  "org_id_value",
  "agent_id_storage",
  "agent_id_value",
  "session_id_storage",
  "session_id_value",
  "lifecycle_state_storage",
  "lifecycle_state_value",
  "prepared_route_id_storage",
  "prepared_route_id_value",
  "current_route_id_storage",
  "current_route_id_value",
  "current_generation_storage",
  "current_generation_value",
  "next_generation_storage",
  "next_generation_value",
  "admission_state_storage",
  "admission_state_value",
  "last_lifecycle_reconciliation_id_storage",
  "last_lifecycle_reconciliation_id_value",
  "current_turn_id_storage",
  "current_turn_id_value",
  "current_admin_operation_id_storage",
  "current_admin_operation_id_value",
  "committed_transcript_head_storage",
  "committed_transcript_head_value",
  "transcript_version_storage",
  "transcript_version_value",
  "workspace_manifest_id_storage",
  "workspace_manifest_id_value",
  "workspace_version_storage",
  "workspace_version_value",
  "cwd_storage",
  "cwd_value",
  "agent_env_json_storage",
  "agent_env_json_value",
  "row_version_storage",
  "row_version_value",
  "updated_at_ms_storage",
  "updated_at_ms_value",
  "ownerless_restoring_session_id_storage",
  "ownerless_restoring_session_id_value",
  "workspace_last_used_at_ms_storage",
  "workspace_last_used_at_ms_value",
  "workspace_last_use_mutation_id_storage",
  "workspace_last_use_mutation_id_value"
]);
function decodePSENativeCandidate(input:unknown){
 const row=projectionRecord(input);
 return Object.freeze({
  org_id:textCell(row,"org_id",1),
  agent_id:textCell(row,"agent_id",1),
  session_id:textCell(row,"session_id",1),
  lifecycle_state:textCell(row,"lifecycle_state"),
  prepared_route_id:nullableTextCell(row,"prepared_route_id"),
  current_route_id:nullableTextCell(row,"current_route_id"),
  current_generation:nullableIntegerCell(row,"current_generation"),
  next_generation:integerCell(row,"next_generation"),
  admission_state:textCell(row,"admission_state"),
  last_lifecycle_reconciliation_id:nullableTextCell(row,"last_lifecycle_reconciliation_id"),
  current_turn_id:nullableTextCell(row,"current_turn_id"),
  current_admin_operation_id:nullableTextCell(row,"current_admin_operation_id"),
  committed_transcript_head:nullableTextCell(row,"committed_transcript_head"),
  transcript_version:integerCell(row,"transcript_version"),
  workspace_manifest_id:nullableTextCell(row,"workspace_manifest_id"),
  workspace_version:integerCell(row,"workspace_version"),
  cwd:textCell(row,"cwd",1,4096),
  agent_env_json:textCell(row,"agent_env_json",2,65536),
  row_version:integerCell(row,"row_version"),
  updated_at_ms:integerCell(row,"updated_at_ms"),
  ownerless_restoring_session_id:nullableTextCell(row,"ownerless_restoring_session_id"),
  workspace_last_used_at_ms:nullableIntegerCell(row,"workspace_last_used_at_ms"),
  workspace_last_use_mutation_id:nullableTextCell(row,"workspace_last_use_mutation_id"),
 });
}
// PSE-local candidate intrinsic checks. B-owned canonical/lifecycle/proof
// predicates and the joint structural prerequisite are deliberately separate.
class PSEStoredCorruptionCandidate extends Error {
 constructor(){super('candidate PSE stored intrinsic corruption');}
}
function storedPSECorruption():never{throw new PSEStoredCorruptionCandidate();}
const utf8Decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const typedArrayPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const bufferGetter=Object.getOwnPropertyDescriptor(typedArrayPrototype,'buffer')!.get!;
const offsetGetter=Object.getOwnPropertyDescriptor(typedArrayPrototype,'byteOffset')!.get!;
const lengthGetter=Object.getOwnPropertyDescriptor(typedArrayPrototype,'byteLength')!.get!;
const resizableGetter=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')?.get;
function ownNativeBytes(value:unknown):Uint8Array {
 if(typeof value!=='object'||value===null||nativeTypes.isProxy(value)||!nativeTypes.isUint8Array(value)||
  ![Uint8Array.prototype,Buffer.prototype].includes(Object.getPrototypeOf(value)))throw new TypeError('PSE native byte projection contract');
 const buffer=Reflect.apply(bufferGetter,value,[]);
 if(!nativeTypes.isArrayBuffer(buffer)||nativeTypes.isSharedArrayBuffer(buffer)||
  resizableGetter&&Reflect.apply(resizableGetter,buffer,[]))throw new TypeError('PSE fixed byte backing contract');
 return new Uint8Array(new Uint8Array(buffer,Reflect.apply(offsetGetter,value,[]),Reflect.apply(lengthGetter,value,[])));
}
function projectionRecord(input:unknown):Record<string,unknown>{
 if(typeof input!=='object'||input===null||nativeTypes.isProxy(input)||
  ![Object.prototype,null].includes(Object.getPrototypeOf(input)))throw new TypeError('PSE native row projection contract');
 const keys=Reflect.ownKeys(input);
 if(keys.length!==PSE_PROJECTION_KEYS.length||keys.some((k,i)=>k!==PSE_PROJECTION_KEYS[i]))throw new TypeError('PSE exact projection columns');
 for(const key of keys){const d=Object.getOwnPropertyDescriptor(input,key)!;if(!('value'in d)||!d.enumerable)throw new TypeError('PSE projection accessor');}
 return input as Record<string,unknown>;
}
function nativeCell(row:Record<string,unknown>,name:string):readonly [string,unknown]{
 const kind=row[name+'_storage'];
 if(kind!=='null'&&kind!=='integer'&&kind!=='real'&&kind!=='text'&&kind!=='blob')throw new TypeError('PSE storage observation contract');
 return [kind,row[name+'_value']];
}
function textCell(row:Record<string,unknown>,name:string,minimum=0,maximum=Number.MAX_SAFE_INTEGER):string {
 const [kind,value]=nativeCell(row,name);if(kind!=='text')storedPSECorruption();
 const bytes=ownNativeBytes(value);
 if(bytes.length<minimum||bytes.length>maximum)storedPSECorruption();
 let text:string;try{text=utf8Decoder.decode(bytes);}catch(error){if(error instanceof TypeError)storedPSECorruption();throw error;}
 if(!Buffer.from(text,'utf8').equals(bytes)||text.includes('\0'))storedPSECorruption();return text;
}
function nullableTextCell(row:Record<string,unknown>,name:string):string|null {
 const [kind,value]=nativeCell(row,name);if(kind==='null'){if(value!==null)throw new TypeError('PSE null projection contract');return null;}
 return textCell(row,name);
}
function integerCell(row:Record<string,unknown>,name:string):bigint {
 const [kind,value]=nativeCell(row,name);if(kind!=='integer')storedPSECorruption();
 if(typeof value!=='bigint'||value<-(1n<<63n)||value>=(1n<<63n))throw new TypeError('PSE lossless signed-64 projection contract');return value;
}
function nullableIntegerCell(row:Record<string,unknown>,name:string):bigint|null {
 const [kind,value]=nativeCell(row,name);if(kind==='null'){if(value!==null)throw new TypeError('PSE null projection contract');return null;}
 return integerCell(row,name);
}
// decodePSENativeCandidate is rendered with all 23 named coordinates above.
function validatePSEIntrinsicCandidate(input:unknown):ReturnType<typeof decodePSENativeCandidate>{
 const row=decodePSENativeCandidate(input);
 if(row.row_version<0n||row.updated_at_ms<0n)storedPSECorruption();
 const ownerless=row.lifecycle_state==='RESTORING'&&row.current_turn_id===null&&
  row.current_admin_operation_id===null&&row.admission_state==='OPEN'?row.session_id:null;
 if(row.ownerless_restoring_session_id!==ownerless)storedPSECorruption();
 if(row.workspace_last_used_at_ms===null){if(row.workspace_last_use_mutation_id!==null)storedPSECorruption();}
 else if(row.workspace_last_used_at_ms<0n||row.workspace_last_use_mutation_id===null||
  !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(row.workspace_last_use_mutation_id))storedPSECorruption();
 return row;
}
// Both bodies exhaust every required supplied observation after stored corruption.
// A later native/iteration/projection-contract failure escapes unchanged instead
// of manufacturing a successful CORRUPT verdict from an incomplete observation.
function validatePSEAllIntrinsicCandidate(rows:Iterable<unknown>):void {
 const identities=new Map<string,Map<string,Set<string>>>();let corrupt=false;
 for(const input of rows){
  try{
   const row=validatePSEIntrinsicCandidate(input);
   let agents=identities.get(row.org_id);if(!agents){agents=new Map();identities.set(row.org_id,agents);}
   let sessions=agents.get(row.agent_id);if(!sessions){sessions=new Set();agents.set(row.agent_id,sessions);}
   if(sessions.has(row.session_id))storedPSECorruption();sessions.add(row.session_id);
  }catch(error){if(error instanceof PSEStoredCorruptionCandidate)corrupt=true;else throw error;}
 }
 if(corrupt)storedPSECorruption();
}
function validatePSEScopedIntrinsicCandidate(rows:Iterable<unknown>,scope:Readonly<{orgId:string;agentId:string;sessionId:string}>):void {
 let seen=false,corrupt=false;
 for(const input of rows){
  if(seen)corrupt=true;seen=true;
  try{const row=validatePSEIntrinsicCandidate(input);if(row.org_id!==scope.orgId||row.agent_id!==scope.agentId||row.session_id!==scope.sessionId)corrupt=true;}
  catch(error){if(error instanceof PSEStoredCorruptionCandidate)corrupt=true;else throw error;}
 }
 if(!seen||corrupt)storedPSECorruption();
}

// Literal-generation continuation: concrete completed Better PSE construction,
// assertion and intrinsic use. Not the complete F14/F15 semantic disposition.
// The provider's native admission and structural/B-owner prerequisites remain
// mandatory; this owner does not reopen, install, classify, end or close a DB.
import { createRequire } from 'node:module';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import { assertRegistryJointDatabaseSessionLifetimePairActiveV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type {
  RegistryJointDatabaseSessionLifetimeV12,
  RegistryJointDatabaseSessionLifetimeAcceptorV12,
} from './.stage-05-frame-auth-literal-draft-20260921.ts';

// Research import spelling only. F18 must replace it with the single pinned
// production driver import; no connection is allocated by loading this module.
const PSEBetterDriverCandidate = createRequire(import.meta.url)(
  '../../skeleton/runtime/node_modules/better-sqlite3',
) as typeof BetterSqlite;
const pseBetterPrepareCandidate = PSEBetterDriverCandidate.prototype.prepare;

export interface CompletedPSEIntrinsicRoleCandidate {
  assertCompletedPSEIntrinsic(): void;
}
export interface CompletedPSEIntrinsicFactoryCandidate {
  createCompletedPSEIntrinsic(
    lifetime: RegistryJointDatabaseSessionLifetimeV12,
    acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
    raw: BetterSqlite.Database,
  ): CompletedPSEIntrinsicRoleCandidate;
  assertCompletedPSEIntrinsicRole(
    role: CompletedPSEIntrinsicRoleCandidate,
    lifetime: RegistryJointDatabaseSessionLifetimeV12,
    acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
  ): void;
}
interface CompletedPSEIntrinsicRecordCandidate {
  readonly factory: CompletedPSEIntrinsicFactoryCandidate;
  readonly phase: 'COMPLETED';
  readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly statement: BetterSqlite.Statement;
}
const completedPSERolesCandidate = new WeakMap<object, CompletedPSEIntrinsicRecordCandidate>();

function requireCompletedPSEIntrinsicRoleCandidate(
  role: CompletedPSEIntrinsicRoleCandidate,
): CompletedPSEIntrinsicRecordCandidate {
  const record = completedPSERolesCandidate.get(role);
  if (record === undefined || record.phase !== 'COMPLETED') {
    throw new TypeError('PSE completed role is not genuine');
  }
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime, record.acceptor);
  return record;
}

// This allocator has no raw parameter or constructor closure. The only native
// capability retained by the owner record is its private fixed statement.
function publishCompletedPSEIntrinsicRoleCandidate(
  record: CompletedPSEIntrinsicRecordCandidate,
): CompletedPSEIntrinsicRoleCandidate {
  const role: CompletedPSEIntrinsicRoleCandidate = Object.freeze({
    assertCompletedPSEIntrinsic(this: CompletedPSEIntrinsicRoleCandidate): void {
      const own = requireCompletedPSEIntrinsicRoleCandidate(this);
      if (this !== role || own !== record) throw new TypeError('PSE completed method receiver');
      validatePSEAllIntrinsicCandidate(own.statement.iterate());
    },
  });
  completedPSERolesCandidate.set(role, record);
  return role;
}

export function createCompletedPSEIntrinsicFactoryCandidate(): CompletedPSEIntrinsicFactoryCandidate {
  const factory: CompletedPSEIntrinsicFactoryCandidate = Object.freeze({
    createCompletedPSEIntrinsic(
      this: CompletedPSEIntrinsicFactoryCandidate,
      lifetime: RegistryJointDatabaseSessionLifetimeV12,
      acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
      raw: BetterSqlite.Database,
    ): CompletedPSEIntrinsicRoleCandidate {
      if (this !== factory) throw new TypeError('PSE completed factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime, acceptor);
      // Necessary local driver/Proxy rejection, not sufficient proof of the
      // provider's first native origin, readonly flags, target or snapshot.
      if (typeof raw !== 'object' || raw === null || nativeTypes.isProxy(raw) ||
          !(raw instanceof PSEBetterDriverCandidate)) throw new TypeError('PSE completed native driver');
      const statement = Reflect.apply(pseBetterPrepareCandidate, raw, [PSE_ALL_SQL]) as BetterSqlite.Statement;
      statement.safeIntegers(true);
      // Revalidate after fallible preparation; an invalidated operation must
      // never publish a role, even when invalidation occurred during preparation.
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime, acceptor);
      const record: CompletedPSEIntrinsicRecordCandidate = Object.freeze({
        factory, phase: 'COMPLETED', lifetime, acceptor, statement,
      });
      return publishCompletedPSEIntrinsicRoleCandidate(record);
    },
    assertCompletedPSEIntrinsicRole(
      this: CompletedPSEIntrinsicFactoryCandidate,
      role: CompletedPSEIntrinsicRoleCandidate,
      lifetime: RegistryJointDatabaseSessionLifetimeV12,
      acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
    ): void {
      if (this !== factory) throw new TypeError('PSE completed factory receiver');
      const record = requireCompletedPSEIntrinsicRoleCandidate(role);
      if (record.factory !== factory || record.lifetime !== lifetime || record.acceptor !== acceptor) {
        throw new TypeError('PSE completed expected factory/session mismatch');
      }
      // Repeatable read-only F03 acceptance: no extra ACCEPTED state or mint.
    },
  });
  return factory;
}
