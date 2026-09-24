// Append-only real-parent draft regression; never formal implementation credit.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';

const runtime = '/tmp/agent-platform-stage4-session-local-repaired-20260916/skeleton/runtime';
const revision = process.argv[2];
assert.match(revision ?? "", /^r[1-9][0-9]*$/u);
const destination = `docs/research/stage-04-retention-event-postimage-reviewed-repair-20260916-${revision}.json`;
const library = '/tmp/agent-platform-stage4-clock-probe-20260915.6MSXoI/private-realtime.dylib';
const node = '/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node';
const loader = '/Users/simon/Documents/code/agent-platform/skeleton/runtime/node_modules/tsx/dist/loader.mjs';
assert.equal(existsSync(destination), false);
const digest = path => createHash('sha256').update(readFileSync(path)).digest('hex');
const pins = () => execFileSync('rg', ['--files', '--hidden', '-g', '!node_modules', '-g', '!dist'], { cwd: runtime, encoding: 'utf8' })
  .trim().split('\n').sort().map(path => ({ path, sha256: digest(runtime + '/' + path) }));
const clock = JSON.parse(readFileSync('docs/research/stage-04-private-realtime-feasibility-20260915.json', 'utf8'));
assert.equal(clock.child.exitCode, 0);
assert.equal(digest(library), clock.librarySha256);
assert.equal(digest(clock.source), clock.sourceSha256);
const program = String.raw`
import assert from 'node:assert/strict';
import test from 'node:test';
const root = process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const { createAttachedLazyGraphForTestV12, LIFECYCLE_TEST_NOW: NOW } = await import(root + '/src/platform/session-lifecycle-v12-real-parent-test-support.ts');
const { createPublishedProofHistoryForTestV12 } = await import(root + '/src/platform/session-local-retirement-v12-recovery-test-support.ts');
const BASE = 1789473600000n;
const setTime = time => { process.env.STAGE4_PRIVATE_REALTIME_MS = String(time); };
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const now = h => h.all('SELECT ' + NOW + ' AS n')[0].n;
const pair = p => ({ time: p.workspace_last_used_at_ms, mutation: p.workspace_last_use_mutation_id });
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
const close = h => { if ('isTransaction' in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec('ROLLBACK'); h.db.close(); };
for (const driver of ['node:sqlite', 'better-sqlite3']) {
  test(driver + ': positive complete committed history survives child-only exact 30-day time advance', async t => {
    setTime(BASE);
    const h = await createPublishedProofHistoryForTestV12(t, driver);
    try {
      clean(h); const before = current(h);
      assert.equal(before.lifecycle_state, 'COLD'); assert.equal(before.workspace_version, 1n);
      assert.equal(before.transcript_version, 1n); assert.equal(before.committed_transcript_head, h.entryId);
      assert.equal(h.all('SELECT state FROM platform_workspace_manifest_candidates WHERE manifest_id=?', [h.retirement.manifestId])[0].state, 'READY');
      const previous = now(h); assert.equal(previous, BASE); setTime(BASE + 2592000000n);
      assert.equal(now(h) - previous, 2592000000n); assert.deepEqual(current(h), before); clean(h);
      t.diagnostic('Real R/P/A/B + Turn/Transcript + ordinary capture/retirement committed; only child clock advanced, no old row or FK changed. This is not yet an expiry positive.');
    } finally { close(h); }
  });
  test(driver + ': current lazy route attachment must record its exact use pair', async t => {
    setTime(BASE); const h = await createAttachedLazyGraphForTestV12(t, driver);
    try {
      assert.equal(current(h).lifecycle_state, 'RESTORING'); setTime(BASE + 1000n);
      h.db.exec('BEGIN IMMEDIATE'); h.activate(); h.db.exec('COMMIT'); clean(h);
      const p = current(h); assert.equal(p.lifecycle_state, 'HOT'); assert.equal(p.current_turn_id, h.turnId);
      assert.equal(h.all('SELECT route_id FROM mutations WHERE turn_id=?', [h.turnId])[0].route_id, p.current_route_id);
      assert.deepEqual(pair(p), { time: now(h), mutation: h.turnId }, 'MISSING_RETENTION_EVENT: complete current lazy attachment must persist its own database-time/use attribution');
    } finally { close(h); }
  });
  test(driver + ': current route-attached Turn terminal must refresh its exact use pair', async t => {
    setTime(BASE); let reached = false;
    const h = await createPublishedProofHistoryForTestV12(t, driver, { transcript(point, h) {
      if (point === 'before') { assert.equal(current(h).lifecycle_state, 'HOT'); setTime(BASE + 2000n); return; }
      clean(h); const p = current(h); assert.equal(p.current_turn_id, null); assert.equal(p.transcript_version, 1n);
      assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?', [h.turnId])[0].status, 'COMMITTED'); reached = true;
      assert.deepEqual(pair(p), { time: now(h), mutation: h.turnId }, 'MISSING_RETENTION_EVENT: complete current route-attached terminal must refresh its exact use pair');
    } });
    try { assert(reached); } finally { close(h); }
  });
  test(driver + ': selected successful ordinary capture must record its own publication use pair', async t => {
    setTime(BASE); let reached = false;
    const h = await createPublishedProofHistoryForTestV12(t, driver, { workspace(point, h) {
      if (point === 'before') { setTime(BASE + 3000n); return; }
      clean(h); const p = current(h);
      const proof = h.all('SELECT * FROM platform_session_workspace_versions WHERE org_id=? AND agent_id=? AND session_id=? AND workspace_version=?', [...Object.values(h.S), p.workspace_version])[0];
      assert.equal(proof.workspace_state, 'PRESENT'); assert.equal(proof.workspace_manifest_id, p.workspace_manifest_id);
      assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?', [proof.publication_mutation_id])[0].status, 'COMMITTED'); reached = true;
      assert.deepEqual(pair(p), { time: now(h), mutation: proof.publication_mutation_id }, 'MISSING_RETENTION_EVENT: selected READY publication must record its exact committed publisher');
    } });
    try { assert(reached); } finally { close(h); }
  });
  test(driver + ': later cleanup must retain publication attribution instead of inventing new use', async t => {
    setTime(BASE);
    const h = await createPublishedProofHistoryForTestV12(t, driver, { workspace(point) { if (point === 'commit') setTime(BASE + 4000n); } });
    try {
      clean(h); const p = current(h); assert.equal(p.lifecycle_state, 'COLD');
      assert.notEqual(h.retirement.adminId, h.retirement.terminalId);
      assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?', [h.retirement.terminalId])[0].status, 'COMMITTED');
      assert.deepEqual(pair(p), { time: BASE, mutation: h.retirement.adminId }, 'MISSING_RETENTION_EVENT: complete cleanup must preserve the preceding publication pair without attributing cleanup as use');
    } finally { close(h); }
  });
}
`;
const inputPins = pins(), startedAt = new Date().toISOString();
const env = { ...process.env, DYLD_INSERT_LIBRARIES: library, STAGE4_PRIVATE_CANDIDATE_ROOT: runtime };
delete env.STAGE4_PRIVATE_REALTIME_MS;
const result = spawnSync(node, ['--no-warnings', '--import', loader, '--input-type=module', '-e', program], { encoding: 'utf8', env, timeout: 60000, maxBuffer: 8 * 1024 * 1024 });
const outputPins = pins();
const artifact = {
  status: 'ISOLATED REAL-PARENT RETENTION EVENT REGRESSION; NOT FORMAL RED/GREEN OR COMPLETE EXPIRY CREDIT',
  runtime, startedAt, finishedAt: new Date().toISOString(), inputPins, outputPins,
  inputsUnchanged: JSON.stringify(inputPins) === JSON.stringify(outputPins),
  testSource: 'docs/research/.stage-04-retention-event-postimage-reviewed-repair-probe-20260916.mjs',
  testSourceSha256: digest('docs/research/.stage-04-retention-event-postimage-reviewed-repair-probe-20260916.mjs'),
  clockSource: clock.source, clockSourceSha256: clock.sourceSha256, library, librarySha256: clock.librarySha256,
  exitCode: result.status, signal: result.signal, stdout: result.stdout, stderr: result.stderr,
  qualification: 'Original authority SQL and complete real parent graph; only explicit private child realtime is controlled. No production clock adapter, host clock mutation, weakened pragma, fake retention rows, expiry owner or external-effect claim. Event snapshots assert absence only after their actual prerequisite transition/commit and FK controls. Formal reviewed RED remains later.',
};
const bytes = JSON.stringify(artifact, null, 2) + '\n';
const patch = spawnSync('apply_patch', [], { input: '*** Begin Patch\n*** Add File: ' + destination + '\n' + bytes.trimEnd().split('\n').map(line => '+' + line).join('\n') + '\n*** End Patch\n', encoding: 'utf8' });
assert.equal(patch.status, 0, patch.stderr);
console.log(JSON.stringify({ destination, exitCode: result.status, inputsUnchanged: artifact.inputsUnchanged }));
console.log(result.stdout.split('\n').filter(line => /^# (tests|pass|fail|duration)|^not ok|^  error:/.test(line)).join('\n'));
if (result.stderr) console.log(result.stderr);
