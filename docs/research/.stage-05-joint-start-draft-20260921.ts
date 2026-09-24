// Provider-private start bodies. These are views of the existing cleanup state,
// not new public raw inputs, admission tokens or a second operation state machine.
import type { DatabaseSync } from 'node:sqlite';
import type BetterSqlite from '../../skeleton/runtime/node_modules/@types/better-sqlite3/index.d.ts';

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
