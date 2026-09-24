// Private-clock, complete real history. SQL receipts are synthetic, never external effects.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
const root = process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const { createPublishedProofHistoryForTestV12, advanceRetirementEpochForTestV12 } = await import(root + '/src/platform/session-local-retirement-v12-recovery-test-support.ts');
const { insertInteractionClockRow, INTERACTION_TEST_NOW: NOW } = await import(root + '/src/platform/session-interaction-v12-real-parent-test-support.ts');
const BASE = 1789473600000n, DUE = BASE + 2592000000n;
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
const clean = h => assert.deepEqual(h.all('PRAGMA foreign_key_check'), []);
const rollback = h => { if ('isTransaction' in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec('ROLLBACK'); };
function admission(h, options = {}) {
  const p = current(h), id = randomUUID();
  const old = h.all('SELECT * FROM mutations WHERE turn_id=?', [h.retirement.terminalId])[0];
  const parent = h.all('SELECT * FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?', [h.retirement.terminalId])[0];
  const columns = h.all("SELECT name FROM pragma_table_xinfo('mutations') WHERE hidden=0 ORDER BY cid").map(row => row.name);
  const m = Object.fromEntries(columns.map(column => [column, old[column]]));
  const route = { route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null };
  h.db.exec('BEGIN IMMEDIATE');
  h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',row_version=row_version+1,
    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(id, ...Object.values(h.S));
  if (options.prefix === 1) { h.db.exec('COMMIT'); return id; }
  h.insert('platform_ordinary_admin_mutation_purposes', { ...parent, ...route, admin_operation_id: id, purpose: 'WORKSPACE_EXPIRE',
    expected_lifecycle_state: 'COLD', expected_row_version: p.row_version + 1n,
    target_config_version: null, target_configuration_digest: null, target_resolved_bundle_digest: null,
    expected_workspace_last_used_at_ms: p.workspace_last_used_at_ms,
    expected_workspace_last_use_mutation_id: p.workspace_last_use_mutation_id, ...options.parent });
  if (options.prefix === 2) { h.db.exec('COMMIT'); return id; }
  Object.assign(m, route, { mutation_storage_row_id: h.all('SELECT max(mutation_storage_row_id)+1 AS id FROM mutations')[0].id,
    turn_id: id, purpose: 'WORKSPACE_EXPIRE', trace_id: 'expiry-atomic-positive', expected_lifecycle_state: 'COLD',
    expected_row_version: p.row_version + 1n, expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id,
    workspace_base_version: p.workspace_version, workspace_base_manifest_id: p.workspace_manifest_id,
    transcript_base_version: p.transcript_version, transcript_base_head: p.committed_transcript_head,
    status: 'RUNNING', started_at_ms: 0, ended_at_ms: null, lease_deadline_at_ms: 0,
    lease_verifier: Buffer.alloc(32, 9), committed_context_digest: null, ...options.mutation });
  insertInteractionClockRow(h, 'mutations', m, { started_at_ms: NOW, lease_deadline_at_ms: NOW + '+60000' });
  clean(h); h.db.exec('COMMIT'); return id;
}
function writes(h, id, source) {
  return [
    () => h.insert('platform_session_workspace_versions', { ...h.S, workspace_version: source.workspace_version + 1n,
      workspace_manifest_id: null, workspace_state: 'EXPIRED', publication_mutation_id: id }),
    () => h.db.prepare(`UPDATE platform_session_execution SET lifecycle_state='EXPIRED',workspace_version=workspace_version+1,
      workspace_manifest_id=NULL,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
      WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S)),
    () => h.db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='ORPHANED',orphaned_at_ms=${NOW}
      WHERE manifest_id=?`).run(source.workspace_manifest_id),
    () => h.db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(id),
    () => h.db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',
      row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(h.S)),
  ];
}
const variants = ['success'];
for (const driver of ['node:sqlite','better-sqlite3']) for (const variant of variants) {
  test(driver + ': atomic expiry ' + variant, async t => {
    process.env.STAGE4_PRIVATE_REALTIME_MS = String(BASE);
    const h = await createPublishedProofHistoryForTestV12(t, driver), { db, all } = h;
    try {
      const initial = current(h);
      assert.equal(initial.lifecycle_state, 'COLD'); assert.equal(initial.workspace_version, 1n);
      assert.equal(initial.transcript_version, 1n); assert.equal(initial.workspace_last_used_at_ms, BASE); clean(h);
      process.env.STAGE4_PRIVATE_REALTIME_MS = String(variant === 'premature' ? DUE - 1n : DUE);
      const options = variant.startsWith('admit-prefix-') ? { prefix: Number(variant.at(-1)) }
        : variant === 'snapshot-time' ? { parent: { expected_workspace_last_used_at_ms: BASE - 1n } }
        : variant === 'snapshot-id' ? { parent: { expected_workspace_last_use_mutation_id: h.retirement.terminalId } } : {};
      if (variant.startsWith('admit-prefix-') || ['premature','snapshot-time','snapshot-id'].includes(variant)) {
        assert.throws(() => admission(h, options), /FOREIGN KEY|ordinary Admin mutation purpose birth is not exact|Workspace expiry requires its exact ordinary owner and due snapshot/);
        rollback(h); assert.deepEqual(current(h), initial); clean(h);
        process.env.STAGE4_PRIVATE_REALTIME_MS = String(DUE);
        admission(h); clean(h); return;
      }
      const id = admission(h), admitted = current(h);
      assert.equal(admitted.current_admin_operation_id, id); assert.equal(admitted.admission_state, 'DRAINING');
      assert.equal(admitted.workspace_last_used_at_ms, initial.workspace_last_used_at_ms);
      if (variant === 'admission') return;
      if (variant === 'abort' || variant === 'expire-cleanup') {
        if (variant === 'expire-cleanup') process.env.STAGE4_PRIVATE_REALTIME_MS = String(DUE + 60001n);
        db.exec('BEGIN IMMEDIATE');
        db.prepare(`UPDATE mutations SET status=?,ended_at_ms=${NOW} WHERE turn_id=?`).run(variant === 'abort' ? 'ABORTED' : 'EXPIRED', id);
        writes(h, id, initial)[4](); clean(h); db.exec('COMMIT');
        const p = current(h); assert.equal(p.lifecycle_state, 'COLD'); assert.equal(p.workspace_manifest_id, initial.workspace_manifest_id);
        assert.equal(p.workspace_last_used_at_ms, initial.workspace_last_used_at_ms);
        assert.equal(p.workspace_last_use_mutation_id, initial.workspace_last_use_mutation_id);
        assert.equal(all('SELECT state FROM platform_workspace_manifest_candidates WHERE manifest_id=?',[initial.workspace_manifest_id])[0].state,'READY');
        assert.equal(all('SELECT count(*) AS n FROM platform_session_workspace_versions WHERE publication_mutation_id=?',[id])[0].n,0n);
        admission(h); clean(h); return;
      }
      if (variant === 'lease-expired') process.env.STAGE4_PRIVATE_REALTIME_MS = String(DUE + 60001n);
      if (variant === 'clock-backwards') process.env.STAGE4_PRIVATE_REALTIME_MS = String(BASE);
      if (variant === 'restored-epoch') advanceRetirementEpochForTestV12(h);
      const steps = writes(h, id, initial);
      const transaction = () => {
        db.exec('BEGIN IMMEDIATE');
        if (variant === 'orphan-first') steps[2]();
        const count = variant.startsWith('prefix-') ? Number(variant.at(-1)) : 5;
        for (let index=0; index<count; index++) { if (variant === 'success-tick') process.env.STAGE4_PRIVATE_REALTIME_MS = String(DUE + BigInt(index)*10n); if (variant === 'orphan-backdated' && index === 2) db.prepare('UPDATE platform_workspace_manifest_candidates SET state=\'ORPHANED\',orphaned_at_ms=? WHERE manifest_id=?').run(BASE,initial.workspace_manifest_id); else if (variant !== 'omit-' + index) steps[index](); }
        db.exec('COMMIT');
      };
      if (!['success','success-tick'].includes(variant)) {
        assert.throws(transaction, /FOREIGN KEY|expiry|Workspace|workspace|proof|candidate/i);
        rollback(h); assert.deepEqual(current(h), admitted); clean(h);
        assert.equal(all('SELECT state FROM platform_workspace_manifest_candidates WHERE manifest_id=?',[initial.workspace_manifest_id])[0].state,'READY');
        assert.equal(all('SELECT count(*) AS n FROM platform_session_workspace_versions WHERE publication_mutation_id=?',[id])[0].n,0n);
        if (variant === 'restored-epoch') {
          db.exec('BEGIN IMMEDIATE');
          db.prepare(`UPDATE mutations SET status='EXPIRED',ended_at_ms=${NOW} WHERE turn_id=?`).run(id);
          steps[4](); clean(h); db.exec('COMMIT');
          const epoch=all('SELECT deployment_epoch FROM platform_authority_state')[0].deployment_epoch;
          admission(h,{parent:{admission_deployment_epoch:epoch},mutation:{admission_deployment_epoch:epoch}}); clean(h); return;
        }
        if (variant === 'lease-expired') return;
        process.env.STAGE4_PRIVATE_REALTIME_MS = String(DUE);
        db.exec('BEGIN IMMEDIATE'); for (const step of steps) step(); clean(h); db.exec('COMMIT');
      } else transaction();
      clean(h); const p = current(h);
      assert.equal(p.lifecycle_state,'EXPIRED'); assert.equal(p.workspace_version,2n); assert.equal(p.workspace_manifest_id,null);
      assert.equal(p.current_admin_operation_id,null); assert.equal(p.admission_state,'OPEN');
      for (const key of ['workspace_last_used_at_ms','workspace_last_use_mutation_id','transcript_version','committed_transcript_head','cwd','agent_env_json']) assert.equal(p[key],initial[key],key);
      assert.equal(all('SELECT state FROM platform_workspace_manifest_candidates WHERE manifest_id=?',[initial.workspace_manifest_id])[0].state,'ORPHANED');
      assert.equal(all('SELECT status FROM mutations WHERE turn_id=?',[id])[0].status,'COMMITTED');
      db.exec("PRAGMA recursive_triggers=OFF");
      for (const [table,key,value,assignment] of [
        ["mutations","turn_id",id,"mutation_storage_row_id=mutation_storage_row_id+100"],
        ["platform_ordinary_admin_mutation_purposes","admin_operation_id",id,"expected_row_version=expected_row_version+1"],
        ["platform_session_workspace_versions","publication_mutation_id",id,"workspace_version=workspace_version+1"],
      ]) {
        const before=all("SELECT * FROM "+table+" WHERE "+key+"=?",[value]); assert.equal(before.length,1);
        const columns=all("SELECT name FROM pragma_table_xinfo(?) WHERE hidden=0 ORDER BY cid",[table]).map(c=>c.name).join(",");
        for (const sql of [
          "DELETE FROM "+table+" WHERE "+key+"=?",
          "UPDATE "+table+" SET "+assignment+" WHERE "+key+"=?",
          "REPLACE INTO "+table+" ("+columns+") SELECT "+columns+" FROM "+table+" WHERE "+key+"=?",
          "INSERT OR REPLACE INTO "+table+" ("+columns+") SELECT "+columns+" FROM "+table+" WHERE "+key+"=?",
          "INSERT INTO "+table+" ("+columns+") SELECT "+columns+" FROM "+table+" WHERE "+key+"=? ON CONFLICT DO UPDATE SET "+assignment,
        ]) {
          assert.throws(()=>{db.exec("BEGIN IMMEDIATE");db.prepare(sql).run(value);db.exec("COMMIT");},/immutable|retained|replac|identity|exact|FOREIGN KEY/i);
          rollback(h);assert.deepEqual(all("SELECT * FROM "+table+" WHERE "+key+"=?",[value]),before);clean(h);
        }
      }

    } finally { rollback(h); db.close(); }
  });
}
