// Real retained COLD history; no fabricated old-use time, proof parent or authority.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
const root = process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const { createPublishedProofHistoryForTestV12 } = await import(root + '/src/platform/session-local-retirement-v12-recovery-test-support.ts');
const { insertInteractionClockRow, INTERACTION_TEST_NOW: NOW } = await import(root + '/src/platform/session-interaction-v12-real-parent-test-support.ts');
const BASE = 1789473600000n, RETENTION = 2592000000n;
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
function admitCompaction(h) {
  const id = randomUUID(), p = current(h);
  assert.equal(p.lifecycle_state, 'COLD'); assert.equal(p.current_admin_operation_id, null);
  const old = h.all('SELECT * FROM mutations WHERE turn_id=?', [h.retirement.terminalId])[0];
  const parent = h.all('SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?', [h.retirement.terminalId])[0];
  const columns = h.all("SELECT name FROM pragma_table_xinfo('mutations') WHERE hidden=0 ORDER BY cid").map(row => row.name);
  const row = Object.fromEntries(columns.map(column => [column, old[column]]));
  h.db.exec('BEGIN IMMEDIATE');
  h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(id, ...Object.values(h.S));
  const pending = current(h);
  const route = { route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null };
  h.insert('platform_ordinary_admin_mutation_purposes', { ...parent, ...route, admin_operation_id: id, purpose: 'COMPACTION',
    expected_lifecycle_state: 'COLD', expected_row_version: pending.row_version,
    target_config_version: null, target_configuration_digest: null, target_resolved_bundle_digest: null });
  Object.assign(row, route, { mutation_storage_row_id: old.mutation_storage_row_id + 1n, turn_id: id,
    purpose: 'COMPACTION', trace_id: 'expiry-negative-compaction', expected_lifecycle_state: 'COLD',
    expected_row_version: pending.row_version, status: 'RUNNING', started_at_ms: 0, ended_at_ms: null,
    lease_deadline_at_ms: 0, lease_verifier: Buffer.alloc(32, 7), committed_context_digest: null });
  insertInteractionClockRow(h, 'mutations', row, { started_at_ms: NOW, lease_deadline_at_ms: NOW + '+60000' });
  clean(h); h.db.exec('COMMIT'); return id;
}
function settle(h, id) {
  h.db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(id);
  h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S));
}
for (const driver of ['node:sqlite', 'better-sqlite3']) for (const variant of ['history-control', 'compaction-control', 'ownerless-state', 'wrong-purpose-proof']) {
  test(driver + ': current expiry owner boundary ' + variant, async t => {
    process.env.STAGE4_PRIVATE_REALTIME_MS = String(BASE);
    const h = await createPublishedProofHistoryForTestV12(t, driver), { db, all, S } = h;
    try {
      const source = current(h); assert.equal(source.lifecycle_state, 'COLD');
      assert.equal(source.workspace_last_used_at_ms, BASE); assert.equal(source.workspace_version, 1n);
      assert.equal(source.transcript_version, 1n); clean(h);
      process.env.STAGE4_PRIVATE_REALTIME_MS = String(BASE + RETENTION);
      assert.equal(all('SELECT ' + NOW + '-? AS elapsed', [source.workspace_last_used_at_ms])[0].elapsed, RETENTION);
      if (variant === 'history-control') { assert.deepEqual(current(h), source); return; }
      const id = variant === 'ownerless-state' ? null : admitCompaction(h);
      if (variant === 'compaction-control') {
        db.exec('BEGIN IMMEDIATE'); settle(h, id); clean(h); db.exec('COMMIT');
        assert.equal(current(h).workspace_manifest_id, source.workspace_manifest_id);
        assert.equal(current(h).workspace_last_used_at_ms, source.workspace_last_used_at_ms); return;
      }
      const before = current(h);
      assert.throws(() => {
        db.exec('BEGIN IMMEDIATE');
        if (variant === 'wrong-purpose-proof') {
          db.prepare(`UPDATE platform_session_execution SET admission_state='DRAINING',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
          h.insert('platform_session_workspace_versions', { ...S, workspace_version: 2n, workspace_manifest_id: null,
            workspace_state: 'EXPIRED', publication_mutation_id: id });
          db.prepare(`UPDATE platform_session_execution SET lifecycle_state='EXPIRED',workspace_version=2,workspace_manifest_id=NULL,
            row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
          db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',orphaned_at_ms=${NOW} WHERE manifest_id=?`).run(source.workspace_manifest_id);
          settle(h, id);
        } else db.prepare(`UPDATE platform_session_execution SET lifecycle_state='EXPIRED',row_version=row_version+1,
          updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
        clean(h); db.exec('COMMIT');
      }, error => { t.diagnostic(error.message); return /Workspace expiry requires its exact ordinary owner and due snapshot/.test(error.message); },
      'MISSING_EXPIRY_OWNER: only the exact due WORKSPACE_EXPIRE owner may create/select fresh EXPIRED state');
      if ('isTransaction' in db ? db.isTransaction : db.inTransaction) db.exec('ROLLBACK');
      assert.deepEqual(current(h), before); clean(h);
    } finally { if ('isTransaction' in db ? db.isTransaction : db.inTransaction) db.exec('ROLLBACK'); db.close(); }
  });
}
