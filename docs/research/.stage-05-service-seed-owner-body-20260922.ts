// Fixed completed seed-read construction proposal. Only the initializer-side
// composition may supply the #50 token to the no-database creator; the ordinary
// per-session construction accepts the resulting factory, never that token.
// This is not the complete P_SERVICE attribution-parent/F15 evidence closure.
import { createRequire } from 'node:module';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import { assertRegistryJointDatabaseSessionLifetimePairActiveV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
import type { RegistryJointDatabaseSessionLifetimeV12,RegistryJointDatabaseSessionLifetimeAcceptorV12 } from './.stage-05-frame-auth-literal-draft-20260921.ts';
const ServiceSeedBetterCandidate=createRequire(import.meta.url)('../../skeleton/runtime/node_modules/better-sqlite3') as typeof BetterSqlite;
const serviceSeedPrepareCandidate=ServiceSeedBetterCandidate.prototype.prepare;

export interface CompletedServiceSeedRoleCandidate {
  assertExactServiceSeedInJointSession(): void;
}
export interface CompletedServiceSeedConstructionCandidate {
  createCompletedServiceSeedRole(lifetime: RegistryJointDatabaseSessionLifetimeV12,acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,raw: BetterSqlite.Database): CompletedServiceSeedRoleCandidate;
  assertCompletedServiceSeedRole(role: CompletedServiceSeedRoleCandidate,lifetime: RegistryJointDatabaseSessionLifetimeV12,acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12): void;
}
interface CompletedServiceSeedRecordCandidate {
  readonly factory: CompletedServiceSeedConstructionCandidate;
  readonly lifetime: RegistryJointDatabaseSessionLifetimeV12;
  readonly acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12;
  readonly expected: CapturedSeedRecord;
  readonly statement: BetterSqlite.Statement;
}
const completedServiceSeedRolesCandidate=new WeakMap<object,CompletedServiceSeedRecordCandidate>();
function requireCompletedServiceSeedRoleCandidate(role: CompletedServiceSeedRoleCandidate): CompletedServiceSeedRecordCandidate {
  const record=completedServiceSeedRolesCandidate.get(role);
  if(record===undefined)throw new TypeError('Completed service-seed role is not genuine');
  assertRegistryJointDatabaseSessionLifetimePairActiveV12(record.lifetime,record.acceptor);
  return record;
}
function publishCompletedServiceSeedRoleCandidate(record: CompletedServiceSeedRecordCandidate): CompletedServiceSeedRoleCandidate {
  const role: CompletedServiceSeedRoleCandidate=Object.freeze({
    assertExactServiceSeedInJointSession(this: CompletedServiceSeedRoleCandidate): void {
      const own=requireCompletedServiceSeedRoleCandidate(this);
      if(this!==role||own!==record)throw new TypeError('Completed service-seed method receiver');
      // Exactly the #50 unconditional raw-BLOB projection and existing decoder.
      // No generic read facade, second query or seed equality WHERE is introduced.
      assertCapturedServiceSeedRowsCandidate(own.statement.all(),own.expected);
    },
  });completedServiceSeedRolesCandidate.set(role,record);return role;
}
export function createCompletedServiceSeedConstructionCandidate(
  seed: PlatformServicePrincipalSeed,
): CompletedServiceSeedConstructionCandidate {
  // The same sole owner's existing private map authenticates origin; the public
  // servicePrincipalId property is never read as authority. No DB work occurs.
  const expected=capturedSeedRecord(seed);
  const factory: CompletedServiceSeedConstructionCandidate=Object.freeze({
    createCompletedServiceSeedRole(this: CompletedServiceSeedConstructionCandidate,lifetime: RegistryJointDatabaseSessionLifetimeV12,acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,raw: BetterSqlite.Database): CompletedServiceSeedRoleCandidate {
      if(this!==factory)throw new TypeError('Completed service-seed factory receiver');
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      if(typeof raw!=='object'||raw===null||utilTypes.isProxy(raw)||!(raw instanceof ServiceSeedBetterCandidate))throw new TypeError('Completed service-seed native driver');
      const statement=Reflect.apply(serviceSeedPrepareCandidate,raw,[ASSERT_SQL]) as BetterSqlite.Statement;
      assertRegistryJointDatabaseSessionLifetimePairActiveV12(lifetime,acceptor);
      const record: CompletedServiceSeedRecordCandidate=Object.freeze({factory,lifetime,acceptor,expected,statement});
      return publishCompletedServiceSeedRoleCandidate(record);
    },
    assertCompletedServiceSeedRole(this: CompletedServiceSeedConstructionCandidate,role: CompletedServiceSeedRoleCandidate,lifetime: RegistryJointDatabaseSessionLifetimeV12,acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12): void {
      if(this!==factory)throw new TypeError('Completed service-seed factory receiver');
      const record=requireCompletedServiceSeedRoleCandidate(role);
      if(record.factory!==factory||record.lifetime!==lifetime||record.acceptor!==acceptor)throw new TypeError('Completed service-seed expected factory/session');
    },
  });return factory;
}
