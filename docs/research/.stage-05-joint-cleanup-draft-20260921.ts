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
