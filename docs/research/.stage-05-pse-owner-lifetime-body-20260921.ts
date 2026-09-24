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

interface CompletedPSEIntrinsicRoleCandidate {
  assertCompletedPSEIntrinsic(): void;
}
interface CompletedPSEIntrinsicFactoryCandidate {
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

function createCompletedPSEIntrinsicFactoryCandidate(): CompletedPSEIntrinsicFactoryCandidate {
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
