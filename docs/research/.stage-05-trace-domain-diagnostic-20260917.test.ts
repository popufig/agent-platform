// Research against complete frozen parents; no production lifecycle behavior.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createLazyRecoveryGraphForTestV12} from '../../skeleton/runtime/src/platform/session-lifecycle-v12-real-parent-test-support.ts';

for(const driver of ['node:sqlite','better-sqlite3'] as const){
  test(`${driver}: trace grammar and retained provenance are distinct`,async t=>{
    const h=await createLazyRecoveryGraphForTestV12(t,driver);
    try {
      await t.test('profile attribution preserves bounded non-Registry spelling',()=>{
        for(const table of ['platform_sandbox_profiles','platform_authority_state_model_profile']){
          const rows=h.all(`SELECT created_trace_id FROM ${table}`);
          assert.equal(rows.length,1);assert.equal(rows[0]!.created_trace_id,'seed');
          assert.equal(/^trc_[A-Za-z0-9_-]{22}$/.test(String(rows[0]!.created_trace_id)),false);
        }
      });
      await t.test('service recovery and its mutation retain bounded trace, not a fresh Registry trace',()=>{
        const recovery=h.all('SELECT trace_id,admin_operation_id FROM platform_session_lazy_startup_recoveries WHERE recovery_operation_id=?',[h.recoveryId]);
        const mutation=h.all('SELECT trace_id,actor_assertion_id,service_principal_id FROM mutations WHERE turn_id=?',[h.adminId]);
        assert.equal(recovery.length,1);assert.equal(mutation.length,1);
        assert.equal(recovery[0]!.trace_id,'lazy-recovery-test');assert.equal(recovery[0]!.admin_operation_id,h.adminId);
        assert.equal(mutation[0]!.trace_id,'lazy-recovery-test');assert.equal(mutation[0]!.actor_assertion_id,null);
        assert.equal(mutation[0]!.service_principal_id,h.c.servicePrincipalId);
      });
      await t.test('actor ingress projection retains its assertion trace',()=>{
        const rows=h.all(`SELECT a.trace_id AS assertion_trace,m.trace_id AS mutation_trace,e.origin_trace_id AS event_trace
          FROM mutations m JOIN platform_actor_assertions a ON a.assertion_id=m.actor_assertion_id
          JOIN platform_interaction_events e ON e.accepted_owner_mutation_id=m.turn_id
          WHERE m.turn_id=?`,[h.turnId]);
        assert.equal(rows.length,1);const r=rows[0]!;
        assert.match(String(r.assertion_trace),/^trc_[A-Za-z0-9_-]{22}$/);
        assert.equal(r.mutation_trace,r.assertion_trace);assert.equal(r.event_trace,r.assertion_trace);
      });
      await t.test('configuration prestate preserves Agent birth trace, distinct from publication trace',()=>{
        const rows=h.all(`SELECT o.trace_id AS publication_trace,o.expected_agent_creator_trace_id AS retained_trace,
          a.created_trace_id AS birth_trace,o.expected_agent_creator_assertion_id AS retained_assertion,
          a.created_by_actor_assertion_id AS birth_assertion,o.assertion_id AS publication_assertion
          FROM web_registry_write_operations o JOIN platform_agents a ON a.org_id=o.org_id AND a.agent_id=o.agent_id
          WHERE o.fact_kind='CONFIGURATION'`);
        assert.ok(rows.length>0);
        for(const r of rows){assert.equal(r.retained_trace,r.birth_trace);assert.equal(r.retained_assertion,r.birth_assertion);
          assert.notEqual(r.publication_trace,r.birth_trace);assert.notEqual(r.publication_assertion,r.birth_assertion);}
      });
      await t.test('Registry audit correlation is exact for nonempty retained operations',()=>{
        const rows=h.all(`SELECT o.trace_id AS operation_trace,a.trace_id AS assertion_trace,e.trace_id AS audit_trace
          FROM web_registry_write_operations o JOIN platform_actor_assertions a ON a.assertion_id=o.assertion_id
          JOIN platform_actor_audit_events e ON e.audit_event_id=o.audit_event_id`);
        assert.ok(rows.length>0);
        for(const r of rows){assert.match(String(r.operation_trace),/^trc_[A-Za-z0-9_-]{22}$/);
          assert.equal(r.assertion_trace,r.operation_trace);assert.equal(r.audit_trace,r.operation_trace);}
      });
      await t.test('immutable trace substitution rejects and leaves real graph intact',()=>{
        const before=h.all('SELECT * FROM platform_session_lazy_startup_recoveries');
        assert.throws(()=>h.db.prepare('UPDATE platform_session_lazy_startup_recoveries SET trace_id=? WHERE recovery_operation_id=?')
          .run('other-bounded-trace',h.recoveryId),/immutable/i);
        assert.deepEqual(h.all('SELECT * FROM platform_session_lazy_startup_recoveries'),before);
        assert.deepEqual(h.all('PRAGMA foreign_key_check'),[]);
      });
    } finally {h.db.close();}
  });
}
