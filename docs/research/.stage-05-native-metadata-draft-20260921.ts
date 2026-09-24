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
