// Private complete-parent terminal/non-use and per-Session restore attribution controls.
import assert from 'node:assert/strict';
import test from 'node:test';
const root = process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const { createAttachedLazyGraphForTestV12, createFailedRecoveryIntentForTestV12, LIFECYCLE_TEST_NOW: NOW } = await import(root + '/src/platform/session-lifecycle-v12-real-parent-test-support.ts');
const { createFleetActiveGraphV12 } = await import(root + '/src/platform/session-claim-purpose-v12-capture-test-support.ts');
const BASE = 1789473600000n;
const setTime = value => { process.env.STAGE4_PRIVATE_REALTIME_MS = String(value); };
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const pair = p => ({ time: p.workspace_last_used_at_ms, mutation: p.workspace_last_use_mutation_id });
const now = h => h.all('SELECT ' + NOW + ' AS n')[0].n;
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
const close = h => { if ('isTransaction' in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec('ROLLBACK'); h.db.close(); };
for (const driver of ['node:sqlite', 'better-sqlite3']) {
  for (const outcome of ['FAILED', 'ABORTED_CRASH', 'ABORTED_EXPIRED', 'RENEW']) {
    test(driver + ': attached Turn retention for ' + outcome, async t => {
      setTime(BASE); const h = await createAttachedLazyGraphForTestV12(t, driver);
      try {
        h.db.exec('BEGIN IMMEDIATE'); h.activate(); h.db.exec('COMMIT'); clean(h);
        const previous = pair(current(h)); assert.equal(previous.time, BASE); assert.equal(previous.mutation, h.turnId);
        setTime(BASE + (outcome === 'ABORTED_EXPIRED' ? 60001n : 1000n));
        h.db.exec('BEGIN IMMEDIATE');
        if (outcome === 'RENEW') h.db.prepare(`UPDATE mutations SET lease_deadline_at_ms=${NOW}+60000 WHERE turn_id=?`).run(h.turnId);
        else {
          h.db.prepare(`UPDATE mutations SET status=?,ended_at_ms=${NOW} WHERE turn_id=?`).run(outcome, h.turnId);
          const use = outcome === 'FAILED' ? `workspace_last_used_at_ms=${NOW},workspace_last_use_mutation_id=current_turn_id,` : '';
          h.db.prepare(`UPDATE platform_session_execution SET ${use}current_turn_id=NULL,row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S));
        }
        clean(h); h.db.exec('COMMIT'); clean(h);
        assert.deepEqual(pair(current(h)), outcome === 'FAILED' ? { time: now(h), mutation: h.turnId } : previous);
        if (outcome === 'RENEW') assert.equal(current(h).current_turn_id, h.turnId);
        else assert.equal(current(h).current_turn_id, null);
      } finally { close(h); }
    });
  }
  test(driver + ': successful FAILED recovery attributes its own restore mutation', async t => {
    setTime(BASE); const h = await createFailedRecoveryIntentForTestV12(t, driver);
    try {
      h.prepareHot(); setTime(BASE + 2000n); h.db.exec('BEGIN IMMEDIATE'); h.completeHot(); clean(h); h.db.exec('COMMIT'); clean(h);
      assert.equal(current(h).lifecycle_state, 'HOT');
      assert.equal(h.all('SELECT status FROM mutations WHERE turn_id=?', [h.failedAdminId])[0].status, 'COMMITTED');
      assert.deepEqual(pair(current(h)), { time: now(h), mutation: h.failedAdminId });
    } finally { close(h); }
  });
  test(driver + ': complete Fleet activation attributes the member restore, not STARTUP or global claim', async t => {
    setTime(BASE); const h = await createFleetActiveGraphV12(t, driver);
    try {
      clean(h); const p = current(h); assert.equal(p.lifecycle_state, 'HOT');
      const restore = h.all('SELECT m.* FROM workspace_operations w JOIN mutations m ON m.turn_id=w.mutation_id WHERE w.target_route_id=? AND w.kind=\'RESTORE\' AND w.state=\'SUCCEEDED\'', [p.current_route_id]);
      assert.equal(restore.length, 1); assert.equal(restore[0].status, 'COMMITTED'); assert.equal(restore[0].purpose, 'RESTORE');
      assert.notEqual(restore[0].scope_claim_id, null); assert.notEqual(restore[0].turn_id, h.claimId);
      const startup = h.all('SELECT turn_id FROM mutations WHERE purpose=\'STARTUP\' AND session_id=?', [h.S.session_id]);
      assert.equal(startup.length, 1); assert.notEqual(startup[0].turn_id, restore[0].turn_id);
      assert.deepEqual(pair(p), { time: BASE, mutation: restore[0].turn_id });
    } finally { close(h); }
  });
}
