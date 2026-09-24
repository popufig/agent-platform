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
  databaseAttempted:boolean;
  databasePassed:boolean;
  fileAttempted:boolean;
}
interface AU13PrivateCorrelationFactoryCandidate {
  createOperation():AU13OperationCandidate;
  seal(operation:AU13OperationCandidate,binding:CanonicalBindingV4,publicationEpoch:bigint,restore:AU13RestoreInputCandidate):AU13CorrelationCandidate;
  assertDatabase(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate,stateRows:readonly unknown[],bindingRows:readonly unknown[],restoreRows:readonly unknown[]):void;
  claimFinalFile(correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):CanonicalBindingV4;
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
  const operations=new WeakMap<object,{sealed:boolean}>(),records=new WeakMap<object,AU13SealRecordCandidate>();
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
      const record:AU13SealRecordCandidate={operation,correlation,binding,envelope:aBytesCandidate(binding.envelopeBytes,12*1024*1024),publicationEpoch:epoch,restore:captured,databaseAttempted:false,databasePassed:false,fileAttempted:false};
      records.set(correlation,record);state.sealed=true;return correlation;
    },
    assertDatabase(this:AU13PrivateCorrelationFactoryCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate,stateRows:readonly unknown[],bindingRows:readonly unknown[],restoreRows:readonly unknown[]):void {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation);
      if(record.databaseAttempted)throw new TypeError('A U13 database correlation already used');
      record.databaseAttempted=true;
      assertAU13DatabaseCorrelationCandidate(record,stateRows,bindingRows,restoreRows);
      record.databasePassed=true;
    },
    claimFinalFile(this:AU13PrivateCorrelationFactoryCandidate,correlation:AU13CorrelationCandidate,operation:AU13OperationCandidate):CanonicalBindingV4 {
      if(this!==factory)throw new TypeError('A U13 factory receiver');const record=requireRecord(correlation,operation);
      if(!record.databasePassed||record.fileAttempted)throw new TypeError('A U13 final file correlation unavailable');
      record.fileAttempted=true;return record.binding;
    },
  });return factory;
}
