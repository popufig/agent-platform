/** Real Session-local activation and ordinary admission; synthetic Health facts only. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createAttachedLazyGraphForTestV12, LIFECYCLE_TEST_NOW as NOW } from "./session-lifecycle-v12-real-parent-test-support.ts";
import { insertInteractionClockRow } from "./session-interaction-v12-real-parent-test-support.ts";
import { createRetirementRecoveryForTestV12, advanceRetirementEpochForTestV12, waitForDatabaseLeaseExpiryForTestV12 } from "./session-local-retirement-v12-recovery-test-support.ts";
import { createFleetActiveGraphV12 } from "./session-claim-purpose-v12-capture-test-support.ts";

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const variant of ["quiescent-control", "missing-local-parent", "complete", "fleet-source", "wrong-session",
    "wrong-route", "wrong-config", "wrong-workspace", "wrong-transcript", "wrong-cwd", "wrong-env", "wrong-epoch", "wrong-capture-operation",
    "wrong-time", "context-nul", "input-nul", "born-completed", "omit-root", "root-trace", "detach-owner", "premature-terminal", "route-without-freeze", "retained",
    "freeze-complete", "freeze-without-route", "freeze-container", "freeze-workspace", "freeze-image", "freeze-running", "freeze-paused",
    "freeze-time", "freeze-digest-nul", "freeze-input", "freeze-expired", "freeze-detach", "freeze-terminal", "freeze-retained",
    "recovery-source-return", "recovery-compute-loss",
    "recovery-no-abandon", "recovery-no-purpose", "recovery-no-record", "recovery-no-selector", "recovery-no-root", "recovery-wrong-session", "recovery-wrong-retirement", "recovery-wrong-epoch", "recovery-wrong-sequence", "recovery-wrong-source", "recovery-wrong-base", "recovery-root-trace", "recovery-root-claim", "recovery-digest-nul", "recovery-uuid", "recovery-observe-container", "recovery-observe-image", "recovery-observe-paused-null", "recovery-observe-clock", "recovery-repeat", "recovery-repeat-cold-denies-hot", "recovery-repeat-old-writer", "recovery-cold-final-pse", "recovery-cold-final-generation", "recovery-cold-final-batch", "recovery-cold-final-scope", "recovery-cold-final-retirement", "recovery-cold-final-recovery", "recovery-cold-final-mutation", "recovery-cold-final-clear", "recovery-restored-admission", "recovery-stale-observe", "recovery-stale-finish", "recovery-expired-replacement", "recovery-retained"] as const) {
    test(`${driver}: Session-local retirement birth ${variant}`, async t => {
      const h = variant === "fleet-source" ? await createFleetActiveGraphV12(t, driver)
        : await createAttachedLazyGraphForTestV12(t, driver);
      const { db, all, insert, S, C } = h;
      try {
        if ("activate" in h) {
          db.exec("BEGIN IMMEDIATE"); h.activate(); db.exec("COMMIT");
          db.exec("BEGIN IMMEDIATE");
          db.prepare(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW} WHERE turn_id=?`).run(h.turnId);
          db.prepare(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,
            updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
        }
        if (variant === "quiescent-control") return;
        const before = all("SELECT * FROM platform_session_execution");
        const adminId = randomUUID();
        const g = all("SELECT * FROM route_generations WHERE route_id=?", [h.routeId])[0]!;
        db.exec("BEGIN IMMEDIATE");
        db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',
          row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
          .run(adminId, ...Object.values(S));
        const p = all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", Object.values(S))[0]!;
        const source = { ...S, ...C, admin_operation_id: adminId, purpose: "HIBERNATE", admission_deployment_epoch: 1,
          expected_lifecycle_state: "HOT", expected_row_version: p.row_version!, expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!,
          route_id: h.routeId, generation: g.generation!, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1 };
        insert("platform_ordinary_admin_mutation_purposes", source);
        const intent = { ...S, ...C, retirement_id: randomUUID(), capture_admin_operation_id: adminId,
          capture_operation_id: String(randomUUID()), capture_purpose: "HIBERNATE", created_deployment_epoch: 1, source_row_version: p.row_version!,
          source_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!, route_id: h.routeId, generation: g.generation!,
          sandbox_instance_id: h.instanceId, route_deployment_epoch: 1, scope_kind: g.scope_kind!, scope_id: g.scope_id!,
          scope_epoch: g.scope_epoch!, batch_id: g.batch_id!, batch_kind: g.batch_kind!, base_workspace_version: p.workspace_version!,
          base_workspace_manifest_id: p.workspace_manifest_id!, base_transcript_version: p.transcript_version!,
          base_transcript_head: p.committed_transcript_head!, source_cwd: p.cwd!, source_agent_env_json: p.agent_env_json!,
          source_context_digest: "a".repeat(64), service_principal_id: h.c.servicePrincipalId, trace_id: "local-retirement-test",
          immutable_input_digest: "b".repeat(64), state: "INTENDED", created_at_ms: 0, updated_at_ms: 0 };
        if (variant === "wrong-session") {
          const other = all("SELECT session_id FROM platform_sessions WHERE org_id=? AND agent_id=? AND session_id<>? LIMIT 1", Object.values(S))[0];
          assert.ok(other, "cross-Session control must use another retained actual Session");
          intent.session_id = String(other.session_id);
        }
        if (variant === "wrong-route") intent.route_id = randomUUID();
        if (variant === "wrong-capture-operation") intent.capture_operation_id = String(all("SELECT operation_id FROM workspace_operations LIMIT 1")[0]!.operation_id);
        if (variant === "wrong-config") intent.config_version = 99n;
        if (variant === "wrong-workspace") intent.base_workspace_version = 1n;
        if (variant === "wrong-transcript") intent.base_transcript_head = "foreign-head";
        if (variant === "wrong-cwd") intent.source_cwd = "/foreign";
        if (variant === "wrong-env") intent.source_agent_env_json = '{"X":"foreign"}';
        if (variant === "wrong-epoch") intent.created_deployment_epoch = 2;
        if (variant === "born-completed") intent.state = "COMPLETED";
        if (variant === "context-nul") intent.source_context_digest = "a\0" + "a".repeat(62);
        if (variant === "input-nul") intent.immutable_input_digest = "b\0" + "b".repeat(62);
        const insertIntent = () => insertInteractionClockRow(h, "platform_session_route_retirements", intent,
          { created_at_ms: variant === "wrong-time" ? NOW + "+1" : NOW, updated_at_ms: NOW });
        if (variant === "context-nul" || variant === "input-nul") {
          assert.throws(insertIntent, /CHECK constraint failed/u, "bare SHA-256 cannot contain NUL bytes");
          db.exec("ROLLBACK"); assert.deepEqual(all("SELECT * FROM platform_session_execution"), before); return;
        }
        if (variant.startsWith("wrong-") || variant === "fleet-source" || variant === "born-completed") {
          assert.throws(insertIntent, /Session-local retirement birth requires its exact pending ordinary owner and local source/u);
          db.exec("ROLLBACK"); assert.deepEqual(all("SELECT * FROM platform_session_execution"), before); return;
        }
        if (variant !== "missing-local-parent") insertIntent();
        const insertRoot = () => {
          insertInteractionClockRow(h, "mutations", { ...S, ...C,
            mutation_storage_row_id: Number(all("SELECT max(mutation_storage_row_id)+1 AS n FROM mutations")[0]!.n), turn_id: adminId,
            kind: "ADMIN", purpose: "HIBERNATE", lease_verifier: Buffer.alloc(32, 9), admission_deployment_epoch: 1,
            service_principal_id: h.c.servicePrincipalId, actor_assertion_id: null, trace_id: variant === "root-trace" ? "foreign-trace" : "local-retirement-test",
            model_profile_digest: null, route_id: h.routeId, generation: g.generation!, sandbox_instance_id: h.instanceId,
            route_deployment_epoch: 1, expected_lifecycle_state: "HOT", expected_row_version: p.row_version!,
            expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!, status: "RUNNING", phase: "EXCLUSIVE",
            lease_deadline_at_ms: 0, transcript_base_head: p.committed_transcript_head!, transcript_base_version: p.transcript_version!,
            workspace_base_manifest_id: p.workspace_manifest_id!, workspace_base_version: p.workspace_version!, next_sequence: 1,
            committed_context_digest: null, started_at_ms: 0, ended_at_ms: null },
          { started_at_ms: NOW, lease_deadline_at_ms: NOW + "+60000" });
        };
        if (variant === "missing-local-parent" || variant === "root-trace") {
          assert.throws(() => { insertRoot(); db.exec("COMMIT"); }, /ordinary retirement requires its exact Session-local intent/u);
        } else {
          if (variant !== "omit-root") insertRoot();
          if (variant === "detach-owner") db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,
            admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
          if (variant === "premature-terminal") db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
          if (variant === "omit-root" || variant === "detach-owner" || variant === "premature-terminal") {
            assert.throws(() => db.exec("COMMIT"), /FOREIGN KEY constraint failed/u);
          } else {
            assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
            assert.equal(all("SELECT state FROM platform_session_route_retirements")[0]!.state, "INTENDED");
            if (variant.startsWith("recovery-")) {
              const outcome=variant==='recovery-compute-loss'||variant.startsWith('recovery-cold-final-')||variant==='recovery-repeat-cold-denies-hot'?'COLD':'HOT';
              if(variant==='recovery-restored-admission') advanceRetirementEpochForTestV12(h);
              const q=createRetirementRecoveryForTestV12(h,intent.retirement_id,outcome,variant==='recovery-restored-admission'?'DEPLOYMENT_RESTORED':'OWNER_ABORTED');
              const admittedSnapshot=q.snapshot();
              if(variant.startsWith('recovery-no-')) {
                const omit=variant.slice('recovery-no-'.length) as 'abandon'|'purpose'|'record'|'selector'|'root';
                assert.throws(()=>q.admit(omit),omit==='root'?/FOREIGN KEY constraint failed/u
                  :omit==='record'?/recovery selection requires its exact fresh recovery parent/u
                  :omit==='selector'?/ordinary retirement requires its exact Session-local intent/u
                  :/recovery birth requires its exact abandoned source and fresh ordinary owner/u);
                db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),admittedSnapshot);return;
              }
              const wrong:Record<string,string|number|bigint|null>={};
              if(variant==='recovery-wrong-session') wrong.session_id=String(all('SELECT session_id FROM platform_sessions WHERE org_id=? AND agent_id=? AND session_id<>? LIMIT 1',Object.values(S))[0]!.session_id);
              if(variant==='recovery-wrong-retirement') wrong.retirement_id=randomUUID();
              if(variant==='recovery-wrong-epoch') wrong.creator_deployment_epoch=2;
              if(variant==='recovery-wrong-sequence') wrong.recovery_epoch=2;
              if(variant==='recovery-wrong-source') wrong.source_retirement_state='FROZEN';
              if(variant==='recovery-wrong-base') wrong.source_workspace_version=1;
              if(variant==='recovery-digest-nul') wrong.immutable_input_digest='c\0'+'c'.repeat(62);
              if(variant==='recovery-uuid') wrong.recovery_operation_id='not-a-uuid';
              if(Object.keys(wrong).length) {
                assert.throws(()=>q.admit('none',wrong),['recovery-digest-nul','recovery-uuid'].includes(variant)?/CHECK constraint failed/u:/recovery birth requires its exact abandoned source and fresh ordinary owner/u);
                db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),admittedSnapshot);return;
              }
              if(variant==='recovery-root-trace'||variant==='recovery-root-claim') {
                assert.throws(()=>q.admit('none',{},variant==='recovery-root-trace'?{trace_id:'foreign'}:{scope_claim_id:randomUUID()}),/live Session-local retirement requires its exact typed mutation owner/u);
                db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),admittedSnapshot);return;
              }
              q.admit();
              if(variant==='recovery-retained') {
                const before=q.snapshot(),table='platform_session_route_retirement_recoveries';
                const layout=all(`SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name='${table}'`)[0]!;
                assert.equal(layout.wr,1n);assert.equal(layout.strict,1n);
                assert.throws(()=>db.prepare(`SELECT rowid FROM ${table}`).all(),/no such column/u);
                db.exec('PRAGMA recursive_triggers=OFF');
                assert.throws(()=>db.prepare(`DELETE FROM ${table}`).run(),/recovery history is retained/u);
                const keys=all(`PRAGMA table_xinfo(${table})`).filter(row=>row.hidden===0n).map(row=>String(row.name));
                assert.throws(()=>db.prepare(`INSERT OR REPLACE INTO ${table} (${keys.join(',')}) SELECT ${keys.join(',')} FROM ${table} WHERE recovery_operation_id=?`).run(q.recoveryId),/recovery identity and epoch are retained|recovery birth requires/u);
                const current=all(`SELECT source_row_version FROM ${table} WHERE recovery_operation_id=?`,[q.recoveryId])[0]!;
                assert.throws(()=>q.observe({source_row_version:Number(current.source_row_version)+1}),/recovery source, observation and terminal history are immutable/u);
                assert.deepEqual(q.snapshot(),before);
              }
              if(variant==='recovery-stale-observe') {
                advanceRetirementEpochForTestV12(h);const before=q.snapshot();
                assert.ok(Number(all(`SELECT lease_deadline_at_ms-${NOW} AS remaining FROM mutations WHERE turn_id=?`,[q.adminId])[0]!.remaining)>0);
                assert.throws(()=>q.observe(),/recovery observation requires its exact honest source and current owner/u);
                assert.deepEqual(q.snapshot(),before);return;
              }
              if(variant==='recovery-expired-replacement') {
                await waitForDatabaseLeaseExpiryForTestV12(h, q.adminId, message => t.diagnostic(message));
                const before=q.snapshot();assert.throws(()=>q.observe(),/recovery observation requires its exact honest source and current owner/u);assert.deepEqual(q.snapshot(),before);
                const next=createRetirementRecoveryForTestV12(h,intent.retirement_id,'HOT','DB_LEASE_EXPIRED');next.admit();next.observe();next.finish();
                assert.equal(all('SELECT state FROM platform_session_route_retirement_recoveries WHERE recovery_operation_id=?',[q.recoveryId])[0]!.state,'EXPIRED');return;
              }
              if(variant.startsWith('recovery-observe-')) {
                const before=q.snapshot(), actualContainer=all('SELECT container_id FROM prepared_route_startups WHERE route_id=?',[h.routeId])[0]!.container_id;
                const change:Record<string,string|number|null>=variant==='recovery-observe-container'?{observed_container_id:actualContainer==='0'.repeat(64)?'1'.repeat(64):'0'.repeat(64)}
                  :variant==='recovery-observe-image'?{observed_base_image_digest:'f'.repeat(64)}
                  :variant==='recovery-observe-paused-null'?{observed_paused:null}:{};
                assert.throws(()=>q.observe(change,variant==='recovery-observe-clock'?1:0),variant==='recovery-observe-paused-null'?/CHECK constraint failed/u:/recovery observation requires its exact honest source and current owner/u);
                assert.deepEqual(q.snapshot(),before);return;
              }
              if(variant.startsWith('recovery-repeat')) {
                if(variant==='recovery-repeat-cold-denies-hot') q.observe();
                const next=createRetirementRecoveryForTestV12(h,intent.retirement_id,'HOT');next.admit();
                assert.equal(all('SELECT recovery_epoch FROM platform_session_route_retirements')[0]!.recovery_epoch,2n);
                assert.equal(all('SELECT state FROM platform_session_route_retirement_recoveries WHERE recovery_operation_id=?',[q.recoveryId])[0]!.state,'ABORTED');
                if(variant==='recovery-repeat-old-writer') {
                  const before=next.snapshot();assert.throws(()=>q.observe(),/recovery observation requires its exact honest source and current owner|recovery source, observation and terminal history are immutable/u);assert.deepEqual(next.snapshot(),before);
                }
                if(variant==='recovery-repeat-cold-denies-hot') {
                  const before=next.snapshot();assert.throws(()=>next.observe(),/recovery observation requires its exact honest source and current owner/u);assert.deepEqual(next.snapshot(),before);return;
                }
                next.observe();next.finish();return;
              }
              q.observe();
              if(variant==='recovery-stale-finish') {
                advanceRetirementEpochForTestV12(h);const before=q.snapshot();
                assert.ok(Number(all(`SELECT lease_deadline_at_ms-${NOW} AS remaining FROM mutations WHERE turn_id=?`,[q.adminId])[0]!.remaining)>0);
                assert.throws(()=>q.finish(),/recovered retirement requires its exact observed terminal graph/u);
                db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),before);return;
              }
              if(variant.startsWith('recovery-cold-final-')) {
                const omit=variant.slice('recovery-cold-final-'.length) as 'pse'|'generation'|'batch'|'scope'|'retirement'|'recovery'|'mutation'|'clear';
                const before=q.snapshot();
                assert.throws(()=>q.finish(omit),omit==='pse'?/selected route cannot lose its live state/u
                  :['generation','batch','scope'].includes(omit)?/recovered retirement requires its exact observed terminal graph/u
                  :omit==='retirement'?/recovery completion requires its complete terminal result and cleanup/u
                  :omit==='recovery'?/recovery mutation requires its exact completed result/u
                  :omit==='mutation'?/recovery release requires its exact committed result/u:/FOREIGN KEY constraint failed/u);
                db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),before);return;
              }
              q.finish();
              if(variant==='recovery-source-return') {
                const snapshot=q.snapshot();
                assert.throws(()=>db.prepare(`UPDATE platform_session_execution SET cwd='/workspace/foreign',row_version=row_version+1,
                  updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S)),
                  /retired Session context changes require a new current owner/u);
                assert.deepEqual(q.snapshot(),snapshot);
              }
              const retired=all('SELECT * FROM platform_session_route_retirements')[0]!;
              assert.equal(retired.frozen_container_id,null,'recovery never invents pre-freeze quiescence');
              assert.equal(retired.captured_workspace_version,null,'recovery never invents unpublished durability');
              return;
            }
            if (variant.startsWith("freeze-")) {
              const snapshot = () => ["platform_session_execution", "route_generations", "mutations", "platform_session_route_retirements"]
                .map(table => all(`SELECT * FROM ${table}`));
              const admitted = snapshot();
              const startup = all("SELECT * FROM prepared_route_startups WHERE route_id=?", [h.routeId])[0]!;
              if (variant === "freeze-expired") {
                // Wait for the actual database-clock lease; never enable trusted_schema or replace a clock function.
                await waitForDatabaseLeaseExpiryForTestV12(h, adminId, message => t.diagnostic(message));
              }
              db.exec("BEGIN IMMEDIATE");
              if (variant !== "freeze-without-route" && variant !== "freeze-expired") db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(h.routeId);
              const freeze = () => {
                if (variant === "freeze-expired") db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(h.routeId);
                return db.prepare(`UPDATE platform_session_route_retirements SET state='FROZEN',
                frozen_container_id=?,frozen_workspace_root=?,frozen_base_image_digest=?,frozen_running=?,frozen_paused=?,
                freeze_observed_at_ms=${NOW}${variant === "freeze-time" ? "+1" : ""},freeze_binding_digest=?,
                immutable_input_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`)
                .run(variant === "freeze-container" ? "c".repeat(64) : startup.container_id!,
                  variant === "freeze-workspace" ? "/foreign" : startup.workspace_mount_source!,
                  variant === "freeze-image" ? "d".repeat(64) : startup.image_digest!,
                  variant === "freeze-running" ? 0 : 1, variant === "freeze-paused" ? 0 : 1,
                  variant === "freeze-digest-nul" ? "e\0" + "e".repeat(62) : "e".repeat(64),
                  variant === "freeze-input" ? "f".repeat(64) : intent.immutable_input_digest, intent.retirement_id);
              };
              if (!["freeze-complete", "freeze-detach", "freeze-terminal", "freeze-retained"].includes(variant)) {
                assert.throws(freeze, /complete phase graph|CHECK constraint failed|Session-local route drain requires its exact live retirement owner/u);
                db.exec("ROLLBACK"); assert.deepEqual(snapshot(), admitted); return;
              }
              freeze();
              if (variant === "freeze-detach") db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,
                admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW})
                WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
              if (variant === "freeze-terminal") db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
              if (variant === "freeze-detach" || variant === "freeze-terminal") {
                assert.throws(() => db.exec("COMMIT"), /FOREIGN KEY constraint failed/u);
                db.exec("ROLLBACK"); assert.deepEqual(snapshot(), admitted); return;
              }
              assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
              assert.equal(all("SELECT state FROM platform_session_route_retirements")[0]!.state, "FROZEN");
              assert.equal(all("SELECT state FROM route_generations WHERE route_id=?", [h.routeId])[0]!.state, "DRAINING");
              if (variant === "freeze-retained") {
                const frozen = snapshot();
                assert.throws(() => db.prepare("UPDATE platform_session_route_retirements SET freeze_binding_digest=?").run("f".repeat(64)), /complete phase graph/u);
                assert.throws(() => db.prepare("UPDATE platform_session_route_retirements SET state='INTENDED'").run(), /complete phase graph/u);
                assert.deepEqual(snapshot(), frozen);
              }
              return;
            }
            if (variant === "route-without-freeze") {
              db.exec("BEGIN IMMEDIATE");
              assert.throws(() => {
                db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(h.routeId);
                db.exec("COMMIT");
              }, /FOREIGN KEY constraint failed/u, "route phase must not commit without the exact retirement freeze");
              db.exec("ROLLBACK");
              assert.equal(all("SELECT state FROM route_generations WHERE route_id=?", [h.routeId])[0]!.state, "ACTIVE");
            }
            if (variant === "retained") {
              const old = all("SELECT * FROM platform_session_route_retirements");
              const layout = all("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name='platform_session_route_retirements'")[0]!;
              assert.equal(layout.wr, 1n); assert.equal(layout.strict, 1n);
              assert.throws(() => db.prepare("SELECT rowid FROM platform_session_route_retirements").all(), /no such column/u);
              db.exec("PRAGMA recursive_triggers=OFF");
              assert.throws(() => db.prepare("DELETE FROM platform_session_route_retirements").run(), /history is retained/u);
              assert.throws(() => db.prepare("UPDATE platform_session_route_retirements SET state='COMPLETED'").run(), /Session-local completion requires its exact complete terminal graph/u);
              const columns = Object.keys(intent);
              assert.throws(() => db.prepare(`INSERT OR REPLACE INTO platform_session_route_retirements (${columns.join(",")})
                SELECT ${columns.join(",")} FROM platform_session_route_retirements`).run(), /Session-local retirement birth/u);
              assert.deepEqual(all("SELECT * FROM platform_session_route_retirements"), old);
            }
            return;
          }
        }
        db.exec("ROLLBACK"); assert.deepEqual(all("SELECT * FROM platform_session_execution"), before);
      } finally {
        if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK");
        db.close();
      }
    });
  }
}
