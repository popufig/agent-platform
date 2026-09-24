// Completed P_PROFILE generation. The preceding structural and PS gates prove
// exact schema/FK integrity and the sole service parent in this same snapshot.
// This owner proves the profile row and its canonical duplicated content, not
// A's active selector, B1's route snapshots or an ACTIVE operation verdict.
import { createRequire } from 'node:module';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import { assertRegistryJointDatabaseSessionLifetimePairActiveV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type { RegistryJointDatabaseSessionLifetimeV12,RegistryJointDatabaseSessionLifetimeAcceptorV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
const ProfileBetterCandidate=createRequire(import.meta.url)('../../skeleton/runtime/node_modules/better-sqlite3') as typeof BetterSqlite;
const profilePrepareCandidate=ProfileBetterCandidate.prototype.prepare;
const profileArrayPrototype=Object.getPrototypeOf(Uint8Array.prototype);
const profileBufferGetter=Object.getOwnPropertyDescriptor(profileArrayPrototype,'buffer')!.get!;
const profileOffsetGetter=Object.getOwnPropertyDescriptor(profileArrayPrototype,'byteOffset')!.get!;
const profileLengthGetter=Object.getOwnPropertyDescriptor(profileArrayPrototype,'byteLength')!.get!;
const profileResizableGetter=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resizable')!.get!;
const profileDecoderCandidate=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
class ProfileStoredCorruptionCandidate extends Error {
  constructor(){super('candidate stored sandbox profile corruption');}
}
function profileCorruptCandidate():never{throw new ProfileStoredCorruptionCandidate();}
function profileNativeBytesCandidate(value:unknown,maximum:number):Uint8Array {
  if(typeof value!=='object'||value===null||utilTypes.isProxy(value)||!utilTypes.isUint8Array(value)||
    (Object.getPrototypeOf(value)!==Uint8Array.prototype&&Object.getPrototypeOf(value)!==Buffer.prototype))throw new TypeError('Profile native bytes contract');
  const backing=Reflect.apply(profileBufferGetter,value,[]);
  if(!utilTypes.isArrayBuffer(backing)||Reflect.apply(profileResizableGetter,backing,[])!==false)throw new TypeError('Profile fixed byte backing contract');
  const length=Reflect.apply(profileLengthGetter,value,[]) as number;
  if(length<1||length>maximum)profileCorruptCandidate();
  return new Uint8Array(new Uint8Array(backing,Reflect.apply(profileOffsetGetter,value,[]),length));
}
function profileProjectionCandidate(input:unknown):Record<string,unknown> {
  if(typeof input!=='object'||input===null||utilTypes.isProxy(input)||
    (Object.getPrototypeOf(input)!==Object.prototype&&Object.getPrototypeOf(input)!==null))throw new TypeError('Profile native row contract');
  const keys=Reflect.ownKeys(input);
  if(keys.length!==PROFILE_PROJECTION_KEYS_CANDIDATE.length||keys.some((key,i)=>key!==PROFILE_PROJECTION_KEYS_CANDIDATE[i]))throw new TypeError('Profile projection columns');
  for(const key of keys){const descriptor=Object.getOwnPropertyDescriptor(input,key)!;if(!('value'in descriptor)||!descriptor.enumerable)throw new TypeError('Profile projection accessor');}
  return input as Record<string,unknown>;
}
function profileStorageCandidate(row:Record<string,unknown>,column:string,required:string):unknown {
  const kind=row[column+'_storage'];
  if(kind!=='null'&&kind!=='integer'&&kind!=='real'&&kind!=='text'&&kind!=='blob')throw new TypeError('Profile storage observation contract');
  if(kind!==required)profileCorruptCandidate();return row[column+'_value'];
}
function profileTextCandidate(row:Record<string,unknown>,column:string,maximum:number):string {
  const bytes=profileNativeBytesCandidate(profileStorageCandidate(row,column,'text'),maximum);
  let text:string;try{text=profileDecoderCandidate.decode(bytes);}catch(error){if(error instanceof TypeError)profileCorruptCandidate();throw error;}
  if(text.includes('\0')||!Buffer.from(text,'utf8').equals(bytes))profileCorruptCandidate();return text;
}
function assertCompletedProfileRowsCandidate(rows:readonly unknown[]):void {
  if(rows.length!==1)profileCorruptCandidate();
  const row=profileProjectionCandidate(rows[0]);
  const id=profileTextCandidate(row,'sandbox_profile_id',68);
  const digest=profileTextCandidate(row,'sandbox_profile_digest',64);
  const adapter=profileTextCandidate(row,'adapter_kind',14);
  const image=profileTextCandidate(row,'configured_image_reference',327);
  const base=profileTextCandidate(row,'base_image_digest',64);
  const resource=profileTextCandidate(row,'resource_limits_digest',64);
  const network=profileTextCandidate(row,'network_policy_digest',64);
  const guest=profileTextCandidate(row,'guest_contract_digest',64);
  const bytes=profileNativeBytesCandidate(profileStorageCandidate(row,'canonical_profile_bytes','blob'),8192);
  profileTextCandidate(row,'created_by_service_principal_id',1024);
  profileTextCandidate(row,'created_trace_id',1024);
  profileTextCandidate(row,'created_reason',1024);
  const time=profileStorageCandidate(row,'created_at_ms','integer');
  if(typeof time!=='bigint'||time<-(1n<<63n)||time>=(1n<<63n))throw new TypeError('Profile lossless signed-64 contract');
  if(time<0n)profileCorruptCandidate();
  let profile:CanonicalSandboxProfileV1;
  try{profile=parseCanonicalFinalV12SandboxProfile(bytes);}
  catch(error){if(error instanceof SandboxProfileV1ValidationError)profileCorruptCandidate();throw error;}
  if(id!==profile.sandboxProfileId||digest!==profile.sandboxProfileDigest||adapter!==profile.adapterKind||
    image!==profile.configuredImageReference||base!==profile.baseImageDigest||resource!==profile.resourceLimitsDigest||
    network!==profile.networkPolicyDigest||guest!==profile.guestContractDigest)profileCorruptCandidate();
}

export interface CompletedProfileRoleCandidate { assertCompletedProfileInJointSession():void }
export interface CompletedProfileConstructionCandidate {
  createCompletedProfileRole(lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedProfileRoleCandidate;
  assertCompletedProfileRole(role:CompletedProfileRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void;
}
interface CompletedProfileRecordCandidate {
  readonly factory:CompletedProfileConstructionCandidate;
  readonly lifetime:RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly statement:BetterSqlite.Statement;
}
const completedProfileRecordsCandidate=new WeakMap<object,CompletedProfileRecordCandidate>();
function requireCompletedProfileCandidate(role:CompletedProfileRoleCandidate):CompletedProfileRecordCandidate {
  const record=completedProfileRecordsCandidate.get(role);
  if(record===undefined)throw new TypeError('Completed profile role is not genuine');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);return record;
}
function publishCompletedProfileCandidate(record:CompletedProfileRecordCandidate):CompletedProfileRoleCandidate {
  const role:CompletedProfileRoleCandidate=Object.freeze({
    assertCompletedProfileInJointSession(this:CompletedProfileRoleCandidate):void {
      const own=requireCompletedProfileCandidate(this);
      if(this!==role||own!==record)throw new TypeError('Completed profile method receiver');
      assertCompletedProfileRowsCandidate(own.statement.all());
    },
  });completedProfileRecordsCandidate.set(role,record);return role;
}
export function createCompletedProfileConstructionCandidate():CompletedProfileConstructionCandidate {
  const factory:CompletedProfileConstructionCandidate=Object.freeze({
    createCompletedProfileRole(this:CompletedProfileConstructionCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,raw:BetterSqlite.Database):CompletedProfileRoleCandidate {
      if(this!==factory)throw new TypeError('Completed profile factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(typeof raw!=='object'||raw===null||utilTypes.isProxy(raw)||!(raw instanceof ProfileBetterCandidate))throw new TypeError('Completed profile native driver');
      const statement=Reflect.apply(profilePrepareCandidate,raw,[PROFILE_ALL_SQL_CANDIDATE]) as BetterSqlite.Statement;
      statement.safeIntegers(true);
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      return publishCompletedProfileCandidate(Object.freeze({factory,lifetime,acceptor,statement}));
    },
    assertCompletedProfileRole(this:CompletedProfileConstructionCandidate,role:CompletedProfileRoleCandidate,lifetime:RegistryJointDatabaseSessionLifetimeV12,acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12):void {
      if(this!==factory)throw new TypeError('Completed profile factory receiver');const record=requireCompletedProfileCandidate(role);
      if(record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor)throw new TypeError('Completed profile expected factory/session');
    },
  });return factory;
}
