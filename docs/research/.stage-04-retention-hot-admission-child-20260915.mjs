// Exact current-route admission closure, over actual retained parents only.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
const root = process.env.STAGE4_PRIVATE_CANDIDATE_ROOT;
const { createAttachedLazyGraphForTestV12, LIFECYCLE_TEST_NOW: NOW } = await import(root + '/src/platform/session-lifecycle-v12-real-parent-test-support.ts');
const { insertInteractionAssertionForTest, insertInteractionClockRow } = await import(root + '/src/platform/session-interaction-v12-real-parent-test-support.ts');
const BASE = 1789473600000n;
const current = h => h.all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(h.S))[0];
for (const driver of ['node:sqlite', 'better-sqlite3']) for (const variant of ['complete', 'omitted-route']) {
  test(driver + ': actual HOT Turn admission ' + variant, async t => {
    process.env.STAGE4_PRIVATE_REALTIME_MS = String(BASE);
    const h = await createAttachedLazyGraphForTestV12(t, driver), { db, all, S } = h;
    try {
      db.exec('BEGIN IMMEDIATE'); h.activate(); db.exec('COMMIT');
      const original = all('SELECT * FROM mutations WHERE turn_id=?', [h.turnId])[0];
      const ingress = all('SELECT * FROM platform_interaction_events WHERE accepted_owner_mutation_id=?', [h.turnId])[0];
      db.exec('BEGIN IMMEDIATE');
      db.prepare(`UPDATE mutations SET status='FAILED',ended_at_ms=${NOW} WHERE turn_id=?`).run(h.turnId);
      db.prepare(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,
        updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
      assert.deepEqual(all('PRAGMA foreign_key_check'), []); db.exec('COMMIT');
      const before = current(h); assert.equal(before.lifecycle_state, 'HOT'); assert.equal(before.current_turn_id, null);
      process.env.STAGE4_PRIVATE_REALTIME_MS = String(BASE + 1000n);
      const fresh = randomUUID(), eventId = 'retention-admission-' + fresh;
      const columns = all("SELECT name FROM pragma_table_xinfo('mutations') WHERE hidden=0 ORDER BY cid").map(c => c.name);
      const perform = () => {
        db.exec('BEGIN IMMEDIATE');
        const assertion = insertInteractionAssertionForTest(h, 'SESSION_MESSAGE');
        db.prepare(`UPDATE platform_session_execution SET current_turn_id=?,row_version=row_version+1,
          updated_at_ms=max(updated_at_ms,${NOW}),workspace_last_used_at_ms=${NOW},workspace_last_use_mutation_id=?
          WHERE org_id=? AND agent_id=? AND session_id=?`).run(fresh, fresh, ...Object.values(S));
        const mutation = Object.fromEntries(columns.map(column => [column, original[column]]));
        Object.assign(mutation, { mutation_storage_row_id: original.mutation_storage_row_id + 1n, turn_id: fresh,
          actor_assertion_id: assertion.assertionId, trace_id: assertion.traceId, ingress_source_event_id: eventId,
          status: 'RUNNING', next_sequence: 1n, started_at_ms: 0, ended_at_ms: null, committed_context_digest: null,
          lease_deadline_at_ms: 0, lease_verifier: Buffer.alloc(32, 6) });
        if (variant === 'omitted-route') Object.assign(mutation, {
          route_id: null, generation: null, sandbox_instance_id: null, route_deployment_epoch: null });
        insertInteractionClockRow(h, 'mutations', mutation, { started_at_ms: NOW, lease_deadline_at_ms: NOW + '+60000' });
        insertInteractionClockRow(h, 'platform_actor_assertion_consumptions', { ...S, assertion_id: assertion.assertionId,
          consumer_kind: 'MUTATION', consumer_mutation_id: fresh, consumer_source_application_id: null,
          consumer_source_installation_id: null, consumer_source_conversation_id: null, consumer_source_event_id: null,
          consumed_at_ms: 0 }, { consumed_at_ms: NOW });
        insertInteractionClockRow(h, 'platform_interaction_events', { ...ingress, source_event_id: eventId,
          accepted_owner_mutation_id: fresh, origin_actor_id: assertion.actorId, origin_actor_assertion_id: assertion.assertionId,
          origin_trace_id: assertion.traceId, delivery_state: 'ACCEPTED', accepted_at_ms: 0 }, { accepted_at_ms: NOW });
        assert.deepEqual(all('PRAGMA foreign_key_check'), []); db.exec('COMMIT');
      };
      if (variant === 'complete') {
        perform(); const p = current(h), m = all('SELECT * FROM mutations WHERE turn_id=?', [fresh])[0];
        assert.equal(m.route_id, p.current_route_id); assert.equal(m.generation, p.current_generation);
        assert.equal(p.workspace_last_use_mutation_id, fresh); assert.deepEqual(all('PRAGMA foreign_key_check'), []);
      } else {
        assert.throws(perform, /Turn admission requires its exact current route snapshot/, 'MISSING_HOT_ROUTE_CLOSURE: a HOT admission cannot record attached use while committing a route-less Turn');
        if ('isTransaction' in db ? db.isTransaction : db.inTransaction) db.exec('ROLLBACK');
        assert.deepEqual(current(h), before);
      }
    } finally { if ('isTransaction' in db ? db.isTransaction : db.inTransaction) db.exec('ROLLBACK'); db.close(); }
  });
}
