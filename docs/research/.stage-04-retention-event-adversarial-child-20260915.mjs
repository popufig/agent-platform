// Private real-parent tests; only the explicit parent runner controls child realtime.
import assert from 'node:assert/strict';
import test from 'node:test';
const root = process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const { createAttachedLazyGraphForTestV12, LIFECYCLE_TEST_NOW: NOW } = await import(root + '/src/platform/session-lifecycle-v12-real-parent-test-support.ts');
const { createPublishedProofHistoryForTestV12 } = await import(root + '/src/platform/session-local-retirement-v12-recovery-test-support.ts');
const BASE = 1789473600000n;
const setTime = value => { process.env.STAGE4_PRIVATE_REALTIME_MS = String(value); };
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const pair = p => ({ time: p.workspace_last_used_at_ms, mutation: p.workspace_last_use_mutation_id });
const now = h => h.all('SELECT ' + NOW + ' AS n')[0].n;
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
const close = h => { if ('isTransaction' in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec('ROLLBACK'); h.db.close(); };
const rejected = /Workspace retention pair requires its exact qualifying use event|platform Session execution update shape mismatch/;

for (const driver of ['node:sqlite', 'better-sqlite3']) {
  for (const attack of ['omit', 'future-time', 'past-time', 'erase-id', 'wrong-id']) {
    test(driver + ': lazy activation rejects retention ' + attack + ' then commits its exact positive', async t => {
      setTime(BASE); const h = await createAttachedLazyGraphForTestV12(t, driver);
      try {
        setTime(BASE + 1000n); h.db.exec('BEGIN IMMEDIATE'); let reached = false;
        h.activate(point => {
          if (point !== 'route') return;
          const before = current(h); let assignments = ''; const bindings = [h.routeId, h.generation];
          if (attack !== 'omit') {
            assignments = ',workspace_last_used_at_ms=?,workspace_last_use_mutation_id=?';
            bindings.push(attack === 'future-time' ? now(h) + 1n : attack === 'past-time' ? now(h) - 1n : now(h));
            bindings.push(attack === 'erase-id' ? null : attack === 'wrong-id' ? '11111111-1111-4111-8111-111111111111' : h.turnId);
          }
          assert.throws(() => h.db.prepare(`UPDATE platform_session_execution SET lifecycle_state='HOT',prepared_route_id=NULL,
            current_route_id=?,current_generation=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})${assignments}
            WHERE org_id=? AND agent_id=? AND session_id=?`).run(...bindings, ...Object.values(h.S)), rejected);
          assert.deepEqual(current(h), before); reached = true;
        });
        assert(reached); clean(h); h.db.exec('COMMIT'); clean(h);
        assert.deepEqual(pair(current(h)), { time: now(h), mutation: h.turnId });
      } finally { close(h); }
    });
  }
  for (const attack of ['erase-pair', 'future-time', 'replace-attribution', 'time-only', 'same-row-version']) {
    test(driver + ': committed COLD history rejects standalone retention ' + attack, async t => {
      setTime(BASE); const h = await createPublishedProofHistoryForTestV12(t, driver);
      try {
        const before = current(h); clean(h); setTime(BASE + 1000n);
        let time = before.workspace_last_used_at_ms, id = before.workspace_last_use_mutation_id;
        if (attack === 'erase-pair') { time = null; id = null; }
        if (attack === 'future-time' || attack === 'time-only' || attack === 'same-row-version') time = now(h);
        if (attack === 'replace-attribution') id = h.retirement.terminalId;
        h.db.exec('BEGIN IMMEDIATE');
        assert.throws(() => h.db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=?,
          workspace_last_use_mutation_id=?,row_version=row_version+${attack === 'same-row-version' ? '0' : '1'},
          updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
          .run(time, id, ...Object.values(h.S)), rejected);
        assert.deepEqual(current(h), before); clean(h); h.db.exec('ROLLBACK');
      } finally { close(h); }
    });
  }
  test(driver + ': same-millisecond publication changes only honest use attribution', async t => {
    setTime(BASE); let earlier;
    const h = await createPublishedProofHistoryForTestV12(t, driver, {
      transcript(point, h) { if (point === 'commit') earlier = pair(current(h)); },
      workspace(point, h) {
        if (point !== 'commit') return;
        const selected = h.all('SELECT * FROM platform_session_workspace_versions WHERE org_id=? AND agent_id=? AND session_id=? AND workspace_version=?', [...Object.values(h.S), current(h).workspace_version])[0];
        assert.equal(earlier.time, BASE); assert.equal(earlier.mutation, h.turnId);
        assert.equal(current(h).workspace_last_used_at_ms, BASE);
        assert.equal(current(h).workspace_last_use_mutation_id, selected.publication_mutation_id);
        assert.notEqual(selected.publication_mutation_id, earlier.mutation); clean(h);
      },
    });
    try { assert.equal(pair(current(h)).mutation, h.retirement.adminId); clean(h); } finally { close(h); }
  });
  test(driver + ': backwards clock preserves both retained fields across a different successful publisher', async t => {
    setTime(BASE); let retained;
    const h = await createPublishedProofHistoryForTestV12(t, driver, {
      transcript(point, h) {
        if (point === 'before') setTime(BASE + 1000n);
        else { retained = pair(current(h)); assert.equal(retained.mutation, h.turnId); setTime(BASE + 500n); }
      },
      workspace(point, h) {
        if (point !== 'commit') return;
        assert(retained.time > now(h)); assert.deepEqual(pair(current(h)), retained); clean(h);
      },
    });
    try {
      assert.equal(current(h).lifecycle_state, 'COLD'); assert.equal(current(h).workspace_version, 1n);
      assert.notEqual(h.retirement.adminId, retained.mutation); assert.deepEqual(pair(current(h)), retained); clean(h);
    } finally { close(h); }
  });
  test(driver + ': complete successful capture rejects omitted retention before the exact publisher succeeds', async t => {
    setTime(BASE); let reached = false;
    const h = await createPublishedProofHistoryForTestV12(t, driver, { workspace(point, h) {
      if (point !== 'before') return;
      setTime(BASE + 2000n); const before = current(h), m = before.current_admin_operation_id;
      const candidate = h.all('SELECT * FROM platform_workspace_manifest_candidates WHERE mutation_id=?', [m])[0];
      assert.equal(candidate.state, 'BUILDING'); h.db.exec('BEGIN IMMEDIATE');
      h.db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(candidate.capture_operation_id);
      h.db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='READY',claim_secret_hash=NULL,claim_expires_at_ms=NULL,
        ready_at_ms=${NOW} WHERE manifest_id=?`).run(candidate.manifest_id);
      h.insert('platform_session_workspace_versions', { ...h.S, workspace_version: before.workspace_version + 1n,
        workspace_manifest_id: candidate.manifest_id, workspace_state: 'PRESENT', publication_mutation_id: m });
      assert.throws(() => h.db.prepare(`UPDATE platform_session_execution SET workspace_version=workspace_version+1,
        workspace_manifest_id=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
        WHERE org_id=? AND agent_id=? AND session_id=?`).run(candidate.manifest_id, ...Object.values(h.S)), rejected);
      assert.deepEqual(current(h), before); h.db.exec('ROLLBACK'); clean(h); reached = true;
    } });
    try { assert(reached); assert.equal(current(h).workspace_last_use_mutation_id, h.retirement.adminId); clean(h); }
    finally { close(h); }
  });
}
