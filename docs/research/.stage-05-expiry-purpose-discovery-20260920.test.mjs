// Private-clock native selection research; synthetic SQL observations, no scheduler.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { createPublishedProofHistoryForTestV12 } from '../../skeleton/runtime/src/platform/session-local-retirement-v12-recovery-test-support.ts';
import { insertInteractionClockRow, INTERACTION_TEST_NOW as NOW } from '../../skeleton/runtime/src/platform/session-interaction-v12-real-parent-test-support.ts';
import { ordinaryPurposeParentsByKey } from './.stage-05-ordinary-purpose-discovery-literals-20260920.mjs';
import { mutationSeed, mutationPurposeByKey } from './.stage-05-b2-discovery-literals-20260918.mjs';
import { mutationBasesByKey, workspaceByKey } from './.stage-05-proof-discovery-literals-20260919.mjs';

const BASE = 1789473600000n, DUE = BASE + 2592000000n;
const bytes = value => Buffer.from(value, 'utf8');
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);

// Same complete-parent admission pattern as the pinned Stage4 retained-history
// child. Test-only SQL; no product API, new purpose, weakened clock or fake DDL.
function admitExpiry(h) {
  const p = current(h), id = randomUUID();
  const old = h.all('SELECT * FROM mutations WHERE turn_id=?', [h.retirement.terminalId])[0];
  const parent = h.all('SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?', [h.retirement.terminalId])[0];
  const columns = h.all("SELECT name FROM pragma_table_xinfo('mutations') WHERE hidden=0 ORDER BY cid").map(row => row.name);
  const m = Object.fromEntries(columns.map(column => [column, old[column]]));
  const route = { route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null };
  h.db.exec('BEGIN IMMEDIATE');
  h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(id, ...Object.values(h.S));
  h.insert('platform_ordinary_admin_mutation_purposes', { ...parent, ...route, admin_operation_id: id, purpose: 'WORKSPACE_EXPIRE',
    expected_lifecycle_state: 'COLD', expected_row_version: p.row_version + 1n,
    target_config_version: null, target_configuration_digest: null, target_resolved_bundle_digest: null,
    expected_workspace_last_used_at_ms: p.workspace_last_used_at_ms,
    expected_workspace_last_use_mutation_id: p.workspace_last_use_mutation_id });
  Object.assign(m, route, { mutation_storage_row_id: h.all('SELECT max(mutation_storage_row_id)+1 AS id FROM mutations')[0].id,
    turn_id: id, purpose: 'WORKSPACE_EXPIRE', trace_id: 'stage5-expiry-parent-selection', expected_lifecycle_state: 'COLD',
    expected_row_version: p.row_version + 1n, expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id,
    workspace_base_version: p.workspace_version, workspace_base_manifest_id: p.workspace_manifest_id,
    transcript_base_version: p.transcript_version, transcript_base_head: p.committed_transcript_head,
    status: 'RUNNING', started_at_ms: 0, ended_at_ms: null, lease_deadline_at_ms: 0,
    lease_verifier: Buffer.alloc(32, 9), committed_context_digest: null });
  insertInteractionClockRow(h, 'mutations', m, { started_at_ms: NOW, lease_deadline_at_ms: NOW + '+60000' });
  clean(h); h.db.exec('COMMIT'); return id;
}

for (const driver of ['node:sqlite', 'better-sqlite3']) {
  test(driver + ': expiry purpose preserves its last-use owner independently of trace and proof publisher', async t => {
    process.env.STAGE4_PRIVATE_REALTIME_MS = String(BASE);
    const h = await createPublishedProofHistoryForTestV12(t, driver), { db, all } = h;
    try {
      const source = current(h);
      assert.equal(source.lifecycle_state, 'COLD');
      assert.equal(source.workspace_version, 1n);
      assert.equal(source.workspace_last_used_at_ms, BASE, 'the interposed child clock must actually be active');
      assert.ok(source.workspace_last_use_mutation_id);
      process.env.STAGE4_PRIVATE_REALTIME_MS = String(DUE);
      assert.equal(all(`SELECT ${NOW} AS now`)[0].now, DUE);
      const id = admitExpiry(h);
      const before = all('SELECT total_changes() AS n')[0].n;
      db.exec('BEGIN');
      const roots = all(mutationSeed.sql, [bytes('absent-assertion'), bytes('stage5-expiry-parent-selection')]);
      assert.equal(roots.length, 1);
      assert.equal(Buffer.from(roots[0].turn_id_value).toString(), id);
      assert.notEqual(id, source.workspace_last_use_mutation_id);
      const scope = Object.values(h.S).map(bytes), key = [...scope, bytes(id)];
      const parents = all(ordinaryPurposeParentsByKey.sql, key);
      assert.equal(parents.length, 1);
      assert.equal(parents[0].purpose_storage, 'text');
      assert.equal(Buffer.from(parents[0].purpose_value).toString(), 'WORKSPACE_EXPIRE');
      assert.equal(parents[0].expected_workspace_last_use_mutation_id_storage, 'text');
      const useId = parents[0].expected_workspace_last_use_mutation_id_value;
      assert.equal(Buffer.from(useId).toString(), source.workspace_last_use_mutation_id);
      const owner = all(mutationPurposeByKey.sql, [...scope, useId]);
      assert.equal(owner.length, 1);
      assert.notEqual(Buffer.from(owner[0].purpose_value).toString(), 'WORKSPACE_EXPIRE');
      assert.equal(all(mutationBasesByKey.sql, [...scope, useId]).length, 1);
      // Missing or wrong-scoped purpose stays absent; never broaden to id-only.
      assert.deepEqual(all(ordinaryPurposeParentsByKey.sql, [bytes('different-org'), ...key.slice(1)]), []);
      assert.deepEqual(all(ordinaryPurposeParentsByKey.sql, [...scope, bytes('absent-owner')]), []);
      assert.equal(all('SELECT total_changes() AS n')[0].n, before);
      clean(h); assert.equal(all('PRAGMA quick_check')[0].quick_check, 'ok');
      db.exec('ROLLBACK');

      // Corrupt retained-source probe, NOT a valid expiry history. Restore the
      // exact schema before observing it; ordinary writes are first shown denied.
      const replacement = h.retirement.terminalId;
      assert.notEqual(replacement, source.workspace_last_use_mutation_id);
      assert.throws(() => db.prepare('UPDATE platform_ordinary_admin_mutation_purposes SET expected_workspace_last_use_mutation_id=? WHERE admin_operation_id=?')
        .run(replacement, id), /ordinary Admin mutation purposes are immutable/);
      const schema = all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name');
      const guard = schema.find(row => row.name === 'platform_ordinary_admin_mutation_purposes_immutable');
      assert.equal(typeof guard.sql, 'string');
      db.exec('BEGIN IMMEDIATE');
      db.exec('DROP TRIGGER platform_ordinary_admin_mutation_purposes_immutable');
      db.prepare('UPDATE platform_ordinary_admin_mutation_purposes SET expected_workspace_last_use_mutation_id=? WHERE admin_operation_id=?').run(replacement, id);
      db.exec(guard.sql); clean(h); db.exec('COMMIT');
      assert.deepEqual(all('SELECT type,name,tbl_name,sql FROM sqlite_schema ORDER BY type,name'), schema);
      const mutantBefore = all('SELECT total_changes() AS n')[0].n;
      db.exec('BEGIN');
      const mutant = all(ordinaryPurposeParentsByKey.sql, key);
      assert.equal(mutant.length, 1);
      assert.equal(Buffer.from(mutant[0].expected_workspace_last_use_mutation_id_value).toString(), replacement);
      const proof = all(workspaceByKey.sql, [...scope, source.workspace_version]);
      assert.equal(proof.length, 1);
      assert.notEqual(Buffer.from(proof[0].publication_mutation_id_value).toString(), replacement,
        'proof-publisher substitution would erase the independently stored purpose edge');
      assert.equal(all(mutationPurposeByKey.sql, [...scope, mutant[0].expected_workspace_last_use_mutation_id_value]).length, 1);
      assert.equal(current(h).workspace_last_use_mutation_id, source.workspace_last_use_mutation_id,
        'the purpose/PSE disagreement is retained, not rewritten into a positive');
      assert.equal(all('SELECT total_changes() AS n')[0].n, mutantBefore);
      clean(h); assert.equal(all('PRAGMA quick_check')[0].quick_check, 'ok');
      db.exec('ROLLBACK');
    } finally {
      if ('isTransaction' in db ? db.isTransaction : db.inTransaction) db.exec('ROLLBACK');
      db.close(); delete process.env.STAGE4_PRIVATE_REALTIME_MS;
    }
  });
}
