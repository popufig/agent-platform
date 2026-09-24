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
function publishAStandardCandidate(record:CompletedAStandardRecordCandidate):CompletedALocalIntrinsicRoleCandidate {
  const role:CompletedALocalIntrinsicRoleCandidate=Object.freeze({
    assertCompletedALocalIntrinsicInJointSession(this:CompletedALocalIntrinsicRoleCandidate):void {
      const own=requireAStandardCandidate(this);
      if(this!==role||own!==record)throw new TypeError('Completed A method receiver');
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
