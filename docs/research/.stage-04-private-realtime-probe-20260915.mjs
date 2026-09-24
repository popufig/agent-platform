// Read-only private clock feasibility probe; no candidate schema/data mutation.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const [directory] = process.argv.slice(2);
assert.match(directory ?? '', /^\/tmp\/agent-platform-stage4-clock-probe-20260915\.[A-Za-z0-9]+$/u);
const source = 'docs/research/.stage-04-private-realtime-probe-20260915.c';
const destination = 'docs/research/stage-04-private-realtime-feasibility-20260915.json';
assert.equal(existsSync(destination), false);
const library = `${directory}/private-realtime.dylib`;
assert.equal(existsSync(library), false);
const node = '/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node';
const startedAt = new Date().toISOString();
const build = spawnSync('/usr/bin/clang', ['-dynamiclib', '-Wall', '-Wextra', '-Werror', '-O2', source, '-o', library], { encoding: 'utf8' });
assert.equal(build.status, 0, build.stderr);
const program = String.raw`
const assert = require('node:assert/strict');
const { DatabaseSync } = require('node:sqlite');
const BetterSqlite = require(process.cwd() + '/skeleton/runtime/node_modules/better-sqlite3');
const dbs = [['node:sqlite', new DatabaseSync(':memory:')], ['better-sqlite3', new BetterSqlite(':memory:')]];
const sample = () => ({ date: Date.now(), monotonic: process.hrtime.bigint().toString(), drivers: dbs.map(([driver, db]) => ({ driver, ...db.prepare("SELECT CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER) AS authority_now, unixepoch('now','subsec') AS unix_seconds").get() })) });
const delegated = sample();
assert(Math.abs(delegated.date - Number(process.env.STAGE4_PRIVATE_PARENT_NOW)) < 30000);
const requested = [1789473600000, 1789473600000, 1789473599000, 1792065600000, 1792065600001];
const rows = requested.map(milliseconds => { process.env.STAGE4_PRIVATE_REALTIME_MS = String(milliseconds); return { requested: milliseconds, ...sample() }; });
for (const row of rows) for (const d of row.drivers) {
  assert(Math.abs(d.authority_now - row.requested) <= 1, JSON.stringify(row));
  assert.equal(d.unix_seconds * 1000, row.requested);
}
for (let i = 1; i < rows.length; i++) assert(BigInt(rows[i].monotonic) > BigInt(rows[i - 1].monotonic));
assert.deepEqual(rows[0].drivers, rows[1].drivers);
assert(rows[2].drivers.every((d, i) => d.authority_now < rows[1].drivers[i].authority_now));
assert(rows[3].drivers.every((d, i) => d.authority_now - rows[0].drivers[i].authority_now === 2592000000));
delete process.env.STAGE4_PRIVATE_REALTIME_MS;
const restored = sample();
assert(Math.abs(restored.date - delegated.date) < 30000);
for (const d of restored.drivers) assert(Math.abs(d.authority_now - restored.date) < 1000);
for (const [, db] of dbs) db.close();
console.log(JSON.stringify({ delegated, rows, restored, hostClockUnchangedClaim: false, qualification: 'Only this explicit child is interposed; parent observations are recorded independently. No authority schema, fake parent, connection PRAGMA or production clock binding exists in this feasibility probe.' }));
`;
const before = Date.now();
const environment = { ...process.env, DYLD_INSERT_LIBRARIES: library, STAGE4_PRIVATE_PARENT_NOW: String(before) };
delete environment.STAGE4_PRIVATE_REALTIME_MS;
const child = spawnSync(node, ['--no-warnings', '-e', program], { encoding: 'utf8', env: environment, timeout: 30000 });
const after = Date.now();
const artifact = {
  status: 'PRIVATE MACOS TEST-PROCESS FEASIBILITY ONLY; NOT PRODUCTION CLOCK OR EXPIRY EVIDENCE',
  startedAt, finishedAt: new Date().toISOString(), source,
  sourceSha256: createHash('sha256').update(readFileSync(source)).digest('hex'),
  library, librarySha256: createHash('sha256').update(readFileSync(library)).digest('hex'),
  build: { exitCode: build.status, stdout: build.stdout, stderr: build.stderr },
  parent: { before, after, elapsed: after - before, controlEnvironmentUnset: process.env.STAGE4_PRIVATE_REALTIME_MS === undefined },
  child: { exitCode: child.status, signal: child.signal, stdout: child.stdout, stderr: child.stderr },
};
const bytes = JSON.stringify(artifact, null, 2) + '\n';
const patch = spawnSync('apply_patch', [], { input: '*** Begin Patch\n*** Add File: ' + destination + '\n' + bytes.trimEnd().split('\n').map(line => '+' + line).join('\n') + '\n*** End Patch\n', encoding: 'utf8' });
assert.equal(patch.status, 0, patch.stderr);
console.log(JSON.stringify({ destination, exitCode: child.status, parentElapsed: after - before, stdout: child.stdout, stderr: child.stderr }));
