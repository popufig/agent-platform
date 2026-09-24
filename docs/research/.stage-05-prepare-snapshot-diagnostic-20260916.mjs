// Research-only SQLite mechanics. No platform parent, owner role or admission proof.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

assert.equal(process.versions.node, '24.15.0');
const source = fileURLToPath(import.meta.url);
const repo = resolve(dirname(source), '../..');
const runtime = join(repo, 'skeleton/runtime');
const require = createRequire(join(runtime, 'package.json'));
const Better = require('better-sqlite3');

if (process.argv[2] === '--writer') {
  const db = new DatabaseSync(process.argv[3]);
  db.exec('PRAGMA busy_timeout=0');
  db.exec('BEGIN IMMEDIATE');
  db.exec('UPDATE diagnostic_sentinel SET value=2 WHERE id=1');
  if (process.argv[4] === 'alter') db.exec('ALTER TABLE diagnostic_sentinel ADD COLUMN extra TEXT');
  if (process.argv[4] === 'drop') db.exec('DROP TABLE diagnostic_sentinel');
  db.exec('COMMIT');
  db.close();
  console.log(JSON.stringify({ committed: true, action: process.argv[4] }));
  process.exit(0);
}

const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const pins = () => execFileSync('rg', ['--files', '--hidden', '-g', '!node_modules', '-g', '!dist'],
  { cwd: runtime, encoding: 'utf8' }).trim().split('\n').sort()
  .map(path => ({ path, sha256: sha(readFileSync(join(runtime, path))) }));
const inputPins = pins();
const indexPath = execFileSync('git', ['rev-parse', '--git-path', 'index'], { cwd: repo, encoding: 'utf8' }).trim();
const indexBefore = sha(readFileSync(resolve(repo, indexPath)));
const sourceSha256 = sha(readFileSync(source));
const root = mkdtempSync(join(tmpdir(), 'agent-platform-stage5-snapshot-'));
const cases = [], startedAt = new Date().toISOString();
let ordinal = 0;
const initialize = () => {
  const path = join(root, `${++ordinal}.sqlite`);
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=0');
  db.exec('CREATE TABLE diagnostic_sentinel(id INTEGER PRIMARY KEY, value INTEGER NOT NULL) STRICT');
  db.exec('INSERT INTO diagnostic_sentinel VALUES(1,1)');
  db.close();
  return path;
};
const open = (driver, path) => {
  const db = driver === 'node:sqlite' ? new DatabaseSync(path, { readOnly: true })
    : new Better(path, { readonly: true, fileMustExist: true, timeout: 0 });
  db.exec('PRAGMA query_only=ON; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=0');
  assert.equal(Number(db.prepare('PRAGMA query_only').get().query_only), 1);
  assert.equal(Number(db.prepare('PRAGMA foreign_keys').get().foreign_keys), 1);
  assert.equal(Number(db.prepare('PRAGMA busy_timeout').get().timeout), 0);
  return db;
};
const active = (driver, db) => driver === 'node:sqlite' ? db.isTransaction : db.inTransaction;
const writer = (path, action) => {
  const child = spawnSync(process.execPath, ['--no-warnings', source, '--writer', path, action],
    { encoding: 'utf8', timeout: 10000 });
  assert.equal(child.status, 0, child.stderr);
  assert.equal(child.error, undefined);
  return JSON.parse(child.stdout);
};
const read = statement => {
  try { return { value: Number(statement.get().value) }; }
  catch (error) { return { error: { name: error.name, message: error.message, code: error.code,
    errcode: error.errcode, errstr: error.errstr } }; }
};
const drivers = ['node:sqlite', 'better-sqlite3'];
const versions = [];
for (const driver of drivers) {
  const db = open(driver, initialize());
  versions.push({ driver, sqlite: db.prepare('SELECT sqlite_version() AS version').get().version });
  db.close();
  // No first read between BEGIN/prepare and the external commit: prepare is not a snapshot fence.
  for (const begin of [false, true]) {
    const path = initialize(), db = open(driver, path);
    if (begin) db.exec('BEGIN');
    const statement = db.prepare('SELECT value FROM diagnostic_sentinel WHERE id=1');
    assert.equal(active(driver, db), begin);
    const committed = writer(path, 'data');
    const observed = read(statement);
    assert.deepEqual(observed, { value: 2 });
    if (begin) db.exec('ROLLBACK');
    assert.equal(active(driver, db), false);
    db.close();
    cases.push({ kind: 'prepare-without-first-read', driver, begin, committed, observed });
  }
  for (const cut of ['before-BEGIN', 'after-BEGIN-before-read', 'after-first-read']) {
    for (const gate of ['material-read', 'schema-read']) {
      for (const action of ['data', 'alter', 'drop']) {
        const path = initialize(), db = open(driver, path), trace = [];
        let statement;
        const prepare = () => {
          statement = db.prepare('SELECT value FROM diagnostic_sentinel WHERE id=1');
          trace.push({ event: 'prepare', transaction: active(driver, db) });
        };
        if (cut === 'before-BEGIN') prepare();
        db.exec('BEGIN');
        trace.push({ event: 'BEGIN', transaction: active(driver, db) });
        if (cut === 'after-BEGIN-before-read') prepare();
        const first = gate === 'material-read'
          ? db.prepare('SELECT value FROM diagnostic_sentinel WHERE id=1').get().value
          : db.prepare("SELECT count(*) AS value FROM sqlite_schema WHERE name='diagnostic_sentinel'").get().value;
        assert.equal(Number(first), 1);
        trace.push({ event: gate, transaction: active(driver, db), value: Number(first) });
        const committed = writer(path, action);
        if (cut === 'after-first-read') prepare();
        const observed = read(statement);
        assert.deepEqual(observed, { value: 1 });
        db.exec('ROLLBACK');
        assert.equal(active(driver, db), false);
        const afterEnd = read(statement);
        if (action === 'drop') assert.match(afterEnd.error.message, /no such table/u);
        else assert.deepEqual(afterEnd, { value: 2 });
        db.close();
        cases.push({ kind: 'interleaved-committed-writer', driver, cut, gate, action, trace,
          committed, observed, afterEnd });
      }
    }
  }
  // Three diagnostic constructor indices, not the future platform acquisition vector.
  for (const cut of ['before-BEGIN', 'after-BEGIN-before-read', 'after-first-read']) {
    for (const failAt of [0, 1, 2]) {
      const db = open(driver, initialize()), trace = [];
      if (cut !== 'before-BEGIN') db.exec('BEGIN');
      if (cut === 'after-first-read') db.prepare('SELECT value FROM diagnostic_sentinel').get();
      let primary;
      try {
        for (let i = 0; i < 3; i++) {
          trace.push(`prepare:${i}`);
          db.prepare(i === failAt ? 'SELECT value FROM diagnostic_missing_table'
            : 'SELECT value FROM diagnostic_sentinel');
        }
      } catch (error) { primary = error; }
      assert.match(primary.message, /no such table/u);
      assert.equal(trace.length, failAt + 1);
      const activeAfterFailure = active(driver, db);
      assert.equal(activeAfterFailure, cut !== 'before-BEGIN');
      // This marker models required ordering only; no F04 capability is implemented here.
      trace.push('diagnostic-invalidation-marker');
      if (activeAfterFailure) { db.exec('ROLLBACK'); trace.push('ROLLBACK'); }
      assert.equal(active(driver, db), false);
      db.close(); trace.push('close');
      cases.push({ kind: 'prepare-failure-cleanup', driver, cut, failAt, activeAfterFailure, trace,
        primary: { name: primary.name, message: primary.message, code: primary.code, errcode: primary.errcode } });
    }
  }
}
const outputPins = pins();
assert.deepEqual(outputPins, inputPins);
assert.equal(sha(readFileSync(resolve(repo, indexPath))), indexBefore);
assert.equal(sha(readFileSync(source)), sourceSha256);
assert.equal(cases.length, 58);
console.log(JSON.stringify({ status: 'PASS: research mechanics only; no F07 selection or Stage5 RED/GREEN',
  startedAt, finishedAt: new Date().toISOString(), source, sourceSha256,
  node: process.execPath, nodeVersion: process.versions.node, versions, databaseDirectory: root,
  inputPins, outputPins, inputsUnchanged: true, indexSha256: indexBefore,
  cases, qualification: '58 diagnostic cases: 4 prepare-only, 36 external-process data/schema interleavings, '
    + '18 three-index prepare failures. Synthetic sentinel tables are not platform authority fixtures. '
    + 'Schema/material reads here are not a selected production native admission gate. '
    + 'No all-owner index, role provenance, F04 invalidation, injected cleanup fault, unknown-COMMIT, '
    + 'concurrent mixed-driver writer or external lifecycle claim. Temporary databases are retained.' }, null, 2));
