// Research-only native prefix composition. Frozen private bodies below are
// copied unchanged except duplicate type imports; no public provider is exported.

// Provider-private cleanup bodies only; not complete provider construction or
// native admission. The provider owns every operand; no public API is exported.
import type { DatabaseSync } from 'node:sqlite';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';
import type { RegistryJointDatabaseSessionLifetimeInvalidatorV12 } from './.stage-05-f04-literal-draft-20260920.ts';

interface NodeCleanupStateCandidate {
  raw: DatabaseSync | null;
  invalidator: RegistryJointDatabaseSessionLifetimeInvalidatorV12 | null;
  startDispatched: boolean;
  cleanupStarted: boolean;
  invalidationAttempted: boolean;
  endAttempted: boolean;
  closeAttempted: boolean;
}
interface BetterCleanupStateCandidate {
  raw: BetterSqlite.Database | null;
  invalidator: RegistryJointDatabaseSessionLifetimeInvalidatorV12 | null;
  startDispatched: boolean;
  cleanupStarted: boolean;
  invalidationAttempted: boolean;
  endAttempted: boolean;
  closeAttempted: boolean;
}

function cleanupNodeJointSessionCandidate(s: NodeCleanupStateCandidate): readonly unknown[] {
  if (s.cleanupStarted) throw new TypeError('Joint cleanup was already started');
  s.cleanupStarted = true;
  const failures: unknown[] = [];
  // No ownership transfer occurred. The provider must not act on an opener's
  // unreturned connection. Pair allocation belongs after successful adoption.
  if (s.raw === null) return Object.freeze(failures);
  if (s.invalidator !== null) {
    s.invalidationAttempted = true;
    try { s.invalidator.invalidateJointSession(); } catch (error) { failures.push(error); }
  }
  if (s.startDispatched) {
    let endRequired = true;
    try {
      const active = s.raw.isTransaction;
      if (typeof active !== 'boolean') throw new TypeError('Node transaction state unavailable');
      endRequired = active;
    } catch (error) { failures.push(error); }
    if (endRequired) {
      s.endAttempted = true;
      try {
        s.raw.exec('ROLLBACK');
        const active = s.raw.isTransaction;
        if (typeof active !== 'boolean') throw new TypeError('Node post-end state unavailable');
        if (active) throw new Error('Node transaction remained active after ROLLBACK');
      } catch (error) { failures.push(error); }
    }
  }
  s.closeAttempted = true;
  try { s.raw.close(); } catch (error) { failures.push(error); }
  return Object.freeze(failures);
}

function cleanupBetterJointSessionCandidate(s: BetterCleanupStateCandidate): readonly unknown[] {
  if (s.cleanupStarted) throw new TypeError('Joint cleanup was already started');
  s.cleanupStarted = true;
  const failures: unknown[] = [];
  if (s.raw === null) return Object.freeze(failures);
  if (s.invalidator !== null) {
    s.invalidationAttempted = true;
    try { s.invalidator.invalidateJointSession(); } catch (error) { failures.push(error); }
  }
  if (s.startDispatched) {
    let endRequired = true;
    try {
      const active = s.raw.inTransaction;
      if (typeof active !== 'boolean') throw new TypeError('Better transaction state unavailable');
      endRequired = active;
    } catch (error) { failures.push(error); }
    if (endRequired) {
      s.endAttempted = true;
      try {
        s.raw.exec('ROLLBACK');
        const active = s.raw.inTransaction;
        if (typeof active !== 'boolean') throw new TypeError('Better post-end state unavailable');
        if (active) throw new Error('Better transaction remained active after ROLLBACK');
      } catch (error) { failures.push(error); }
    }
  }
  s.closeAttempted = true;
  try { s.raw.close(); } catch (error) { failures.push(error); }
  return Object.freeze(failures);
}

// Provider-private start bodies. These are views of the existing cleanup state,
// not new public raw inputs, admission tokens or a second operation state machine.

interface NodeStartStateCandidate {
  raw: DatabaseSync | null;
  startDispatched: boolean;
  cleanupStarted: boolean;
}
interface BetterStartStateCandidate {
  raw: BetterSqlite.Database | null;
  startDispatched: boolean;
  cleanupStarted: boolean;
}

function startNodeJointSessionCandidate(s: NodeStartStateCandidate): void {
  if (s.raw === null || s.cleanupStarted || s.startDispatched) {
    throw new TypeError('Node joint start is not available');
  }
  // Incoming true or unavailable is not provider-owned transaction state.
  // On rejection cleanup closes the adopted raw without issuing end SQL.
  const incoming = s.raw.isTransaction;
  if (incoming !== false) throw new TypeError('Node incoming transaction state must be false');
  s.startDispatched = true;
  s.raw.exec('BEGIN');
  if (s.raw.isTransaction !== true) throw new TypeError('Node transaction did not start');
}

function startBetterJointSessionCandidate(s: BetterStartStateCandidate): void {
  if (s.raw === null || s.cleanupStarted || s.startDispatched) {
    throw new TypeError('Better joint start is not available');
  }
  const incoming = s.raw.inTransaction;
  if (incoming !== false) throw new TypeError('Better incoming transaction state must be false');
  s.startDispatched = true;
  s.raw.exec('BEGIN');
  if (s.raw.inTransaction !== true) throw new TypeError('Better transaction did not start');
}

// Provider-private metadata predicate candidate. Not native receiver, opener,
// target-file identity or F04 authentication; no production export is selected.
import { types as nativeTypes } from 'node:util';

const JOINT_NATIVE_METADATA_SQL = Object.freeze([
  'PRAGMA database_list',
  'PRAGMA query_only',
  'PRAGMA busy_timeout',
  'PRAGMA foreign_keys',
  'PRAGMA recursive_triggers',
  'PRAGMA ignore_check_constraints',
  'PRAGMA defer_foreign_keys',
  'PRAGMA trusted_schema',
  'PRAGMA journal_mode',
  'PRAGMA synchronous',
] as const);

function metadataRecord(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || nativeTypes.isProxy(value) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(value))) {
    throw new TypeError('Joint metadata native record contract');
  }
  const actual = Reflect.ownKeys(value);
  if (actual.length !== keys.length || actual.some((key, i) => key !== keys[i])) {
    throw new TypeError('Joint metadata exact projection contract');
  }
  for (const key of keys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key)!;
    if (!('value' in descriptor) || !descriptor.enumerable) {
      throw new TypeError('Joint metadata data projection contract');
    }
  }
  return value as Record<string, unknown>;
}

function oneMetadataRow(value: unknown, keys: readonly string[]): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || nativeTypes.isProxy(value) ||
      !Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) {
    throw new TypeError('Joint metadata native rows contract');
  }
  // Exact all()-result shape also rejects missing/extra attachments, sparse
  // arrays and injected accessors without invoking caller-controlled code.
  const names = Reflect.ownKeys(value);
  const length = Object.getOwnPropertyDescriptor(value, 'length');
  const first = Object.getOwnPropertyDescriptor(value, '0');
  if (names.length !== 2 || names[0] !== '0' || names[1] !== 'length' ||
      length?.value !== 1 || !first || !('value' in first) || !first.enumerable) {
    throw new TypeError('Joint metadata expected exactly one row');
  }
  return metadataRecord(first.value, keys);
}

// Fixed observations captured from the ten literal statements above. This is
// an internal body operand, never a provider/owner public input or admission
// token. A fabricated matching object does not prove any real native policy.
function assertJointNativeMetadataCandidate(observations: unknown): void {
  const o = metadataRecord(observations, [
    'databases', 'queryOnly', 'busyTimeout', 'foreignKeys', 'recursiveTriggers',
    'ignoreChecks', 'deferForeignKeys', 'trustedSchema', 'journalMode', 'synchronous',
  ]);
  const database = oneMetadataRow(o.databases, ['seq', 'name', 'file']);
  if (database.seq !== 0n || database.name !== 'main' ||
      typeof database.file !== 'string' || database.file.length === 0 || database.file.includes('\0')) {
    throw new TypeError('Joint metadata requires one file-backed main database');
  }
  if (oneMetadataRow(o.queryOnly, ['query_only']).query_only !== 1n) throw new TypeError('Joint query_only must be enabled');
  if (oneMetadataRow(o.busyTimeout, ['timeout']).timeout !== 0n) throw new TypeError('Joint busy_timeout must be zero');
  if (oneMetadataRow(o.foreignKeys, ['foreign_keys']).foreign_keys !== 1n) throw new TypeError('Joint foreign_keys must be enabled');
  if (oneMetadataRow(o.recursiveTriggers, ['recursive_triggers']).recursive_triggers !== 1n) throw new TypeError('Joint recursive_triggers must be enabled');
  if (oneMetadataRow(o.ignoreChecks, ['ignore_check_constraints']).ignore_check_constraints !== 0n) throw new TypeError('Joint CHECK enforcement must be enabled');
  if (oneMetadataRow(o.deferForeignKeys, ['defer_foreign_keys']).defer_foreign_keys !== 0n) throw new TypeError('Joint global FK deferral must be disabled');
  if (oneMetadataRow(o.trustedSchema, ['trusted_schema']).trusted_schema !== 0n) throw new TypeError('Joint trusted_schema must be disabled');
  if (oneMetadataRow(o.journalMode, ['journal_mode']).journal_mode !== 'wal') throw new TypeError('Joint journal_mode must be WAL');
  if (oneMetadataRow(o.synchronous, ['synchronous']).synchronous !== 2n) throw new TypeError('Joint synchronous must be FULL');
}

// Own connection policy, BEGIN and metadata gate only. Owner acquisition follows
// in the future full provider. No table/marker read or semantic callback here.
function prepareNodeJointNativePrefixCandidate(s: NodeCleanupStateCandidate): void {
  if (s.raw === null || s.cleanupStarted || s.startDispatched) throw new TypeError('Node native prefix is not available');
  const raw = s.raw;
  const incoming = raw.isTransaction;
  if (incoming !== false) throw new TypeError('Node incoming transaction state must be false');
  raw.exec('PRAGMA query_only=ON');
  raw.exec('PRAGMA busy_timeout=0');
  raw.exec('PRAGMA foreign_keys=ON');
  raw.exec('PRAGMA recursive_triggers=ON');
  raw.exec('PRAGMA ignore_check_constraints=OFF');
  raw.exec('PRAGMA defer_foreign_keys=OFF');
  raw.exec('PRAGMA trusted_schema=OFF');
  raw.exec('PRAGMA synchronous=FULL');
  startNodeJointSessionCandidate(s);
  const databasesStatement = raw.prepare('PRAGMA database_list');
  databasesStatement.setReadBigInts(true);
  const databases = databasesStatement.all();
  const queryOnlyStatement = raw.prepare('PRAGMA query_only');
  queryOnlyStatement.setReadBigInts(true);
  const queryOnly = queryOnlyStatement.all();
  const busyTimeoutStatement = raw.prepare('PRAGMA busy_timeout');
  busyTimeoutStatement.setReadBigInts(true);
  const busyTimeout = busyTimeoutStatement.all();
  const foreignKeysStatement = raw.prepare('PRAGMA foreign_keys');
  foreignKeysStatement.setReadBigInts(true);
  const foreignKeys = foreignKeysStatement.all();
  const recursiveTriggersStatement = raw.prepare('PRAGMA recursive_triggers');
  recursiveTriggersStatement.setReadBigInts(true);
  const recursiveTriggers = recursiveTriggersStatement.all();
  const ignoreChecksStatement = raw.prepare('PRAGMA ignore_check_constraints');
  ignoreChecksStatement.setReadBigInts(true);
  const ignoreChecks = ignoreChecksStatement.all();
  const deferForeignKeysStatement = raw.prepare('PRAGMA defer_foreign_keys');
  deferForeignKeysStatement.setReadBigInts(true);
  const deferForeignKeys = deferForeignKeysStatement.all();
  const trustedSchemaStatement = raw.prepare('PRAGMA trusted_schema');
  trustedSchemaStatement.setReadBigInts(true);
  const trustedSchema = trustedSchemaStatement.all();
  const journalModeStatement = raw.prepare('PRAGMA journal_mode');
  journalModeStatement.setReadBigInts(true);
  const journalMode = journalModeStatement.all();
  const synchronousStatement = raw.prepare('PRAGMA synchronous');
  synchronousStatement.setReadBigInts(true);
  const synchronous = synchronousStatement.all();
  assertJointNativeMetadataCandidate({
    databases, queryOnly, busyTimeout, foreignKeys, recursiveTriggers, ignoreChecks, deferForeignKeys, trustedSchema, journalMode, synchronous
  });
}

// Own connection policy, BEGIN and metadata gate only. Owner acquisition follows
// in the future full provider. No table/marker read or semantic callback here.
function prepareBetterJointNativePrefixCandidate(s: BetterCleanupStateCandidate): void {
  if (s.raw === null || s.cleanupStarted || s.startDispatched) throw new TypeError('Better native prefix is not available');
  const raw = s.raw;
  const incoming = raw.inTransaction;
  if (incoming !== false) throw new TypeError('Better incoming transaction state must be false');
  raw.exec('PRAGMA query_only=ON');
  raw.exec('PRAGMA busy_timeout=0');
  raw.exec('PRAGMA foreign_keys=ON');
  raw.exec('PRAGMA recursive_triggers=ON');
  raw.exec('PRAGMA ignore_check_constraints=OFF');
  raw.exec('PRAGMA defer_foreign_keys=OFF');
  raw.exec('PRAGMA trusted_schema=OFF');
  raw.exec('PRAGMA synchronous=FULL');
  startBetterJointSessionCandidate(s);
  const databasesStatement = raw.prepare('PRAGMA database_list');
  databasesStatement.safeIntegers(true);
  const databases = databasesStatement.all();
  const queryOnlyStatement = raw.prepare('PRAGMA query_only');
  queryOnlyStatement.safeIntegers(true);
  const queryOnly = queryOnlyStatement.all();
  const busyTimeoutStatement = raw.prepare('PRAGMA busy_timeout');
  busyTimeoutStatement.safeIntegers(true);
  const busyTimeout = busyTimeoutStatement.all();
  const foreignKeysStatement = raw.prepare('PRAGMA foreign_keys');
  foreignKeysStatement.safeIntegers(true);
  const foreignKeys = foreignKeysStatement.all();
  const recursiveTriggersStatement = raw.prepare('PRAGMA recursive_triggers');
  recursiveTriggersStatement.safeIntegers(true);
  const recursiveTriggers = recursiveTriggersStatement.all();
  const ignoreChecksStatement = raw.prepare('PRAGMA ignore_check_constraints');
  ignoreChecksStatement.safeIntegers(true);
  const ignoreChecks = ignoreChecksStatement.all();
  const deferForeignKeysStatement = raw.prepare('PRAGMA defer_foreign_keys');
  deferForeignKeysStatement.safeIntegers(true);
  const deferForeignKeys = deferForeignKeysStatement.all();
  const trustedSchemaStatement = raw.prepare('PRAGMA trusted_schema');
  trustedSchemaStatement.safeIntegers(true);
  const trustedSchema = trustedSchemaStatement.all();
  const journalModeStatement = raw.prepare('PRAGMA journal_mode');
  journalModeStatement.safeIntegers(true);
  const journalMode = journalModeStatement.all();
  const synchronousStatement = raw.prepare('PRAGMA synchronous');
  synchronousStatement.safeIntegers(true);
  const synchronous = synchronousStatement.all();
  assertJointNativeMetadataCandidate({
    databases, queryOnly, busyTimeout, foreignKeys, recursiveTriggers, ignoreChecks, deferForeignKeys, trustedSchema, journalMode, synchronous
  });
}

// Provider-private mechanical failure disposition, never a semantic class DTO.
// Inputs come from the provider's own catch flag and its completed cleanup body.
interface JointMechanicalOutcomeCandidate {
  readonly failed: boolean;
  readonly primary: unknown;
  readonly subordinates: readonly unknown[];
}

function freezeJointMechanicalOutcomeCandidate(
  operationFailed: boolean,
  operationError: unknown,
  cleanupFailures: readonly unknown[],
): JointMechanicalOutcomeCandidate {
  // Do not test the error's truthiness or inspect its code/message/prototype.
  // A thrown undefined is still a failure; a successful operation may leave an
  // unused variable containing anything without making that value an error.
  if (operationFailed) {
    return Object.freeze({
      failed: true,
      primary: operationError,
      subordinates: Object.freeze([...cleanupFailures]),
    });
  }
  if (cleanupFailures.length !== 0) {
    return Object.freeze({
      failed: true,
      primary: cleanupFailures[0],
      subordinates: Object.freeze(cleanupFailures.slice(1)),
    });
  }
  return Object.freeze({ failed: false, primary: undefined, subordinates: Object.freeze([]) });
}

function returnOrThrowJointMechanicalOutcomeCandidate(outcome: JointMechanicalOutcomeCandidate): void {
  if (outcome.failed) throw outcome.primary;
}

// Concrete C08 provider splice only. This private function performs neither
// semantic dispatch nor lifecycle minting; the complete C01-C12 sequence must
// call it after native admission and before any owner's semantic method.
import type {
  CompletedPSEIntrinsicFactoryCandidate,
  CompletedPSEIntrinsicRoleCandidate,
} from './.stage-05-pse-acquisition-owner-20260921.ts';
import type {
  RegistryJointDatabaseSessionLifetimeV12,
  RegistryJointDatabaseSessionLifetimeAcceptorV12,
} from './.stage-05-frame-auth-literal-draft-20260921.ts';

interface CompletedPSEAcquisitionLedgerCandidate {
  pse: CompletedPSEIntrinsicRoleCandidate | null;
}

function acquireCompletedPSEIntrinsicCandidate(
  state: BetterCleanupStateCandidate,
  ledger: CompletedPSEAcquisitionLedgerCandidate,
  factory: CompletedPSEIntrinsicFactoryCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if (state.raw === null || state.cleanupStarted || !state.startDispatched || ledger.pse !== null) {
    throw new TypeError('Completed PSE acquisition is unavailable');
  }
  const pse = factory.createCompletedPSEIntrinsic(lifetime, acceptor, state.raw);
  factory.assertCompletedPSEIntrinsicRole(pse, lifetime, acceptor);
  ledger.pse = pse;
}

// Fixed C01 and A02 splices for the later complete acquisition vectors.
// Neither splice dispatches structural semantics or proves that omitted owner
// positions have run. The complete provider still owns the all-owner barrier.
import type {
  CompletedStructuralConstructionCandidate,
  ActiveStructuralConstructionCandidate,
  ControlPlanePublicationStructuralSessionRoleV12,
} from './.stage-05-structural-owner-draft-20260922-r2.ts';

interface StructuralAcquisitionLedgerCandidate {
  structural: ControlPlanePublicationStructuralSessionRoleV12 | null;
}
function acquireCompletedStructuralCandidate(
  state: BetterCleanupStateCandidate,
  ledger: StructuralAcquisitionLedgerCandidate,
  factory: CompletedStructuralConstructionCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.structural!==null) {
    throw new TypeError('Completed structural acquisition unavailable');
  }
  const structural=factory.createCompletedStructuralRole(lifetime,acceptor,state.raw);
  factory.assertCompletedStructuralRole(structural,lifetime,acceptor);
  ledger.structural=structural;
}
function acquireActiveStructuralCandidate(
  state: NodeCleanupStateCandidate,
  ledger: StructuralAcquisitionLedgerCandidate,
  factory: ActiveStructuralConstructionCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.structural!==null) {
    throw new TypeError('Active structural acquisition unavailable');
  }
  const structural=factory.createActiveStructuralRole(lifetime,acceptor,state.raw);
  factory.assertActiveStructuralRole(structural,lifetime,acceptor);
  ledger.structural=structural;
}

// Fixed completed C02 acquisition. P_SERVICE proves its sole parent row;
// child attribution correlations remain with the child semantic owners.
// This splice does no semantic work and receives a factory, not a seed token.
import type {
  CompletedServiceSeedConstructionCandidate,
  CompletedServiceSeedRoleCandidate,
} from './.stage-05-service-seed-owner-draft-20260922.ts';

interface ServiceSeedAcquisitionLedgerCandidate {
  serviceSeed: CompletedServiceSeedRoleCandidate | null;
}
function acquireCompletedServiceSeedCandidate(
  state: BetterCleanupStateCandidate,
  ledger: ServiceSeedAcquisitionLedgerCandidate,
  factory: CompletedServiceSeedConstructionCandidate,
  lifetime: RegistryJointDatabaseSessionLifetimeV12,
  acceptor: RegistryJointDatabaseSessionLifetimeAcceptorV12,
): void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.serviceSeed!==null) {
    throw new TypeError('Completed service-seed acquisition unavailable');
  }
  const serviceSeed=factory.createCompletedServiceSeedRole(lifetime,acceptor,state.raw);
  factory.assertCompletedServiceSeedRole(serviceSeed,lifetime,acceptor);
  ledger.serviceSeed=serviceSeed;
}

// Fixed completed C03 acquisition; no profile SQL or semantic dispatch here.
import type { CompletedProfileConstructionCandidate,CompletedProfileRoleCandidate } from './.stage-05-profile-owner-draft-20260922.ts';
interface ProfileAcquisitionLedgerCandidate { profile:CompletedProfileRoleCandidate|null }
function acquireCompletedProfileCandidate(
  state:BetterCleanupStateCandidate,
  ledger:ProfileAcquisitionLedgerCandidate,
  factory:CompletedProfileConstructionCandidate,
  lifetime:RegistryJointDatabaseSessionLifetimeV12,
  acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,
):void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.profile!==null)throw new TypeError('Completed profile acquisition unavailable');
  const profile=factory.createCompletedProfileRole(lifetime,acceptor,state.raw);
  factory.assertCompletedProfileRole(profile,lifetime,acceptor);
  ledger.profile=profile;
}

// Fixed standard C04 intrinsic acquisition candidate; U13 is a separate input.
import type { CompletedAStandardConstructionCandidate,CompletedALocalIntrinsicRoleCandidate } from './.stage-05-a-standard-draft-20260922.ts';
interface AStandardAcquisitionLedgerCandidate { aLocal:CompletedALocalIntrinsicRoleCandidate|null }
function acquireCompletedAStandardCandidate(
  state:BetterCleanupStateCandidate,
  ledger:AStandardAcquisitionLedgerCandidate,
  factory:CompletedAStandardConstructionCandidate,
  lifetime:RegistryJointDatabaseSessionLifetimeV12,
  acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,
):void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.aLocal!==null)throw new TypeError('Completed A acquisition unavailable');
  const aLocal=factory.createCompletedALocalIntrinsicRole(lifetime,acceptor,state.raw);
  factory.assertCompletedALocalIntrinsicRole(aLocal,lifetime,acceptor);
  ledger.aLocal=aLocal;
}

// U13 uses the same C04 ledger position, with one distinct opaque A construction.
import type { CompletedAU13DatabaseConstructionCandidate,CompletedAU13DatabaseRoleCandidate } from './.stage-05-a-u13-database-draft-20260922.ts';
interface AU13AcquisitionLedgerCandidate { aLocal:CompletedAU13DatabaseRoleCandidate|null }
function acquireCompletedAU13Candidate(
  state:BetterCleanupStateCandidate,
  ledger:AU13AcquisitionLedgerCandidate,
  factory:CompletedAU13DatabaseConstructionCandidate,
  lifetime:RegistryJointDatabaseSessionLifetimeV12,
  acceptor:RegistryJointDatabaseSessionLifetimeAcceptorV12,
):void {
  if(state.raw===null||state.cleanupStarted||!state.startDispatched||ledger.aLocal!==null)throw new TypeError('Completed U13 A acquisition unavailable');
  const aLocal=factory.createCompletedAU13DatabaseRole(lifetime,acceptor,state.raw);
  factory.assertCompletedAU13DatabaseRole(aLocal,lifetime,acceptor);
  ledger.aLocal=aLocal;
}
