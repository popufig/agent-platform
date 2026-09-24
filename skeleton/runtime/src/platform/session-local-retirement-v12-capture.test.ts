/** Actual local lifecycle parents; capture and freeze receipts are private synthetic SQL facts. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test, { type TestContext } from "node:test";
import { createAttachedLazyGraphForTestV12, LIFECYCLE_TEST_NOW as NOW } from "./session-lifecycle-v12-real-parent-test-support.ts";
import { createRetirementRecoveryForTestV12 } from "./session-local-retirement-v12-recovery-test-support.ts";
import { insertInteractionClockRow } from "./session-interaction-v12-real-parent-test-support.ts";

async function frozen(t: TestContext, driver: "node:sqlite" | "better-sqlite3",
  purpose: "HIBERNATE" | "ROUTE_RETIRE" | "ROUTE_REPLACE" = "HIBERNATE", omitTarget = false) {
  const h = await createAttachedLazyGraphForTestV12(t, driver), { db, all, insert, S, C } = h;
  const adminId = randomUUID(), retirementId = randomUUID(), captureId = randomUUID();
  try {
    db.exec("BEGIN IMMEDIATE"); h.activate(); db.exec("COMMIT");
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW} WHERE turn_id=?`).run(h.turnId);
    db.prepare(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,
      updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
    db.exec("COMMIT");
    db.exec("BEGIN IMMEDIATE");
    db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',
      row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(adminId, ...Object.values(S));
    const p = all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", Object.values(S))[0]!;
    const g = all("SELECT * FROM route_generations WHERE route_id=?", [h.routeId])[0]!;
    insert("platform_ordinary_admin_mutation_purposes", { ...S, ...C, admin_operation_id: adminId, purpose,
      admission_deployment_epoch: 1, expected_lifecycle_state: "HOT", expected_row_version: p.row_version!,
      expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!, route_id: h.routeId,
      generation: g.generation!, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1,
      target_config_version: purpose === "ROUTE_REPLACE" && !omitTarget ? C.config_version : null,
      target_configuration_digest: purpose === "ROUTE_REPLACE" && !omitTarget ? C.configuration_digest : null,
      target_resolved_bundle_digest: purpose === "ROUTE_REPLACE" && !omitTarget ? C.resolved_bundle_digest : null });
    insertInteractionClockRow(h, "platform_session_route_retirements", { ...S, ...C, retirement_id: retirementId,
      capture_admin_operation_id: adminId, capture_operation_id: captureId, capture_purpose: purpose, created_deployment_epoch: 1,
      source_row_version: p.row_version!, source_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!,
      route_id: h.routeId, generation: g.generation!, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1,
      scope_kind: g.scope_kind!, scope_id: g.scope_id!, scope_epoch: g.scope_epoch!, batch_id: g.batch_id!, batch_kind: g.batch_kind!,
      base_workspace_version: p.workspace_version!, base_workspace_manifest_id: p.workspace_manifest_id!,
      base_transcript_version: p.transcript_version!, base_transcript_head: p.committed_transcript_head!,
      source_cwd: p.cwd!, source_agent_env_json: p.agent_env_json!, source_context_digest: "a".repeat(64),
      service_principal_id: h.c.servicePrincipalId, trace_id: "local-capture-test", immutable_input_digest: "b".repeat(64),
      state: "INTENDED", created_at_ms: 0, updated_at_ms: 0 }, { created_at_ms: NOW, updated_at_ms: NOW });
    insertInteractionClockRow(h, "mutations", { ...S, ...C,
      mutation_storage_row_id: Number(all("SELECT max(mutation_storage_row_id)+1 AS n FROM mutations")[0]!.n), turn_id: adminId,
      kind: "ADMIN", purpose, lease_verifier: Buffer.alloc(32, 9), admission_deployment_epoch: 1,
      service_principal_id: h.c.servicePrincipalId, actor_assertion_id: null, trace_id: "local-capture-test", model_profile_digest: null,
      route_id: h.routeId, generation: g.generation!, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1,
      expected_lifecycle_state: "HOT", expected_row_version: p.row_version!, expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!,
      status: "RUNNING", phase: "EXCLUSIVE", lease_deadline_at_ms: 0, transcript_base_head: p.committed_transcript_head!,
      transcript_base_version: p.transcript_version!, workspace_base_manifest_id: p.workspace_manifest_id!,
      workspace_base_version: p.workspace_version!, next_sequence: 1, committed_context_digest: null, started_at_ms: 0, ended_at_ms: null },
    { started_at_ms: NOW, lease_deadline_at_ms: NOW + "+60000" });
    db.exec("COMMIT");
    const startup = all("SELECT * FROM prepared_route_startups WHERE route_id=?", [h.routeId])[0]!;
    db.exec("BEGIN IMMEDIATE");
    db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(h.routeId);
    db.prepare(`UPDATE platform_session_route_retirements SET state='FROZEN',frozen_container_id=?,frozen_workspace_root=?,
      frozen_base_image_digest=?,frozen_running=1,frozen_paused=1,freeze_observed_at_ms=${NOW},freeze_binding_digest=?,
      updated_at_ms=${NOW} WHERE retirement_id=?`).run(startup.container_id!, startup.workspace_mount_source!, startup.image_digest!, "e".repeat(64), retirementId);
    assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
    return { ...h, adminId, retirementId, captureId, p };
  } catch (error) {
    if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK");
    db.close(); throw error;
  }
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: ROUTE_REPLACE retirement cannot discard its target C`, async t => {
    await assert.rejects(async () => {
      const h = await frozen(t, driver, "ROUTE_REPLACE", true);
      h.db.close();
    }, /Session-local retirement birth requires its exact pending ordinary owner and local source/u);
  });
  for (const unowned of ['drain','retire','release-scope'] as const)
  test(`${driver}: unowned Session-local route cannot ${unowned}`, async t => {
    const h = await createAttachedLazyGraphForTestV12(t, driver), { db, all, S } = h;
    try {
      db.exec("BEGIN IMMEDIATE"); h.activate(); db.exec("COMMIT");
      db.exec("BEGIN IMMEDIATE");
      db.prepare(`UPDATE mutations SET status='ABORTED_CRASH',ended_at_ms=${NOW} WHERE turn_id=?`).run(h.turnId);
      db.prepare(`UPDATE platform_session_execution SET current_turn_id=NULL,row_version=row_version+1,
        updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
      assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
      const before = all("SELECT * FROM route_generations");
      db.exec("BEGIN IMMEDIATE");
      assert.throws(() => {
        if (unowned === 'drain') db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(h.routeId);
        else if (unowned === 'release-scope') db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(h.scopeId);
        else {
          db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',current_route_id=NULL,current_generation=NULL,
            row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
          db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(h.routeId);
          db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(h.batchId);
          db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(h.scopeId);
        }
        db.exec("COMMIT");
      }, unowned === 'drain' ? /Session-local route drain requires its exact live retirement owner/u : unowned === 'release-scope' ? /FOREIGN KEY constraint failed/u : /Session-local route terminalization requires its exact removal owner/u);
      db.exec("ROLLBACK"); assert.deepEqual(all("SELECT * FROM route_generations"), before);
    } finally {
      if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK");
      db.close();
    }
  });
  for (const variant of ['complete','pse-only','without-pse','without-phase','without-workspace','without-candidate',
    'early-workspace','foreign-workspace-id','foreign-principal','foreign-trace','foreign-base','foreign-session','fleet-parent',
    'foreign-image','rewrite-freeze','terminal-owner','detach-owner','terminal-workspace','terminal-batch','detach-scope',
    'publish-complete','publish-route-retire','publish-route-replace','publish-cwd-drift','publish-env-drift','publish-turn-splice',
    'publish-running-w','publish-building','publish-no-proof','publish-no-selector','publish-no-result',
    'publish-no-owner-terminal','publish-retain-owner','publish-early-owner-clear','publish-proof-version',
    'publish-result-version','publish-result-manifest','publish-clock','publish-rewrite-freeze','publish-split-w',
    'publish-stale-proof','publish-stale-phase','publish-stale-commit','publish-cleanup-admit',
    'publish-cleanup-pse-only','publish-cleanup-no-purpose','publish-cleanup-no-phase','publish-cleanup-no-root',
    'publish-cleanup-wrong-purpose','publish-cleanup-wrong-trace','publish-cleanup-wrong-base','publish-cleanup-stale-phase',
    'publish-cleanup-stale-root','publish-cleanup-current-epoch','publish-cleanup-rewrite-header','publish-cleanup-clear-owner',
    'publish-cleanup-terminal-root','publish-cleanup-fleet-claim','publish-cleanup-removed','publish-cleanup-complete',
    'publish-cleanup-removed-no-receipt','publish-cleanup-removed-foreign-container','publish-cleanup-removed-wrong-clock','publish-cleanup-removed-stale-owner','publish-cleanup-removed-rewrite-freeze','publish-cleanup-complete-no-pse','publish-cleanup-complete-no-generation','publish-cleanup-complete-no-batch','publish-cleanup-complete-no-scope','publish-cleanup-complete-no-result','publish-cleanup-complete-no-mutation','publish-cleanup-complete-no-clear','publish-cleanup-complete-split-pse','publish-cleanup-complete-split-generation','publish-cleanup-complete-split-batch','publish-cleanup-complete-split-scope','publish-cleanup-complete-split-result','publish-cleanup-complete-wrong-clock','publish-cleanup-complete-no-residue-digest','publish-cleanup-complete-stale-result','publish-cleanup-complete-stale-mutation','publish-cleanup-complete-stale-clear','publish-cleanup-complete-release-cwd','publish-cleanup-complete-late-cwd','publish-cleanup-complete-post-release-cwd',
    'recover-frozen-hot','recover-frozen-cold','recover-frozen-draining-hot','recover-capturing-hot','recover-capturing-cold','recover-capturing-mismatched-w',
    'recover-capturing-failed-hot','recover-capturing-failed-cold',
    'recover-capturing-failed-repeat-hot','recover-capturing-failed-repeat-cold',
    'recover-capturing-failed-retained','recover-capturing-failed-no-candidate','recover-capturing-failed-split',
    'publish-cleanup-recover-hot','publish-cleanup-recover-cold','publish-cleanup-recover-removed-cold','publish-cleanup-recover-removed-hot-denied'] as const)
  test(`${driver}: Session-local capture entry ${variant}`, async t => {
    const h = await frozen(t, driver, variant === 'publish-route-retire' ? 'ROUTE_RETIRE' : variant === 'publish-route-replace' ? 'ROUTE_REPLACE' : 'HIBERNATE'),
      { db, all, S, C, p, adminId, retirementId, captureId } = h;
    try {
      const snapshot = () => ['platform_session_execution','platform_session_route_retirements','mutations','workspace_operations',
        'platform_session_workspace_versions','platform_workspace_manifest_candidates','platform_workspace_generation_allocators','route_generations','route_batches','route_scopes',
        'platform_authority_state','local_workspace_restore_operations','platform_ordinary_admin_mutation_purposes'].map(table => all(`SELECT * FROM ${table}`));
      if(variant.startsWith('recover-frozen-')) {
        if(variant==='recover-frozen-draining-hot') {
          db.exec('BEGIN IMMEDIATE'); db.prepare("UPDATE route_batches SET state='DRAINING' WHERE batch_id=?").run(h.batchId);
          db.prepare(`UPDATE route_scopes SET state='DRAINING',updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(h.scopeId); db.exec('COMMIT');
        }
        const q=createRetirementRecoveryForTestV12(h,retirementId,variant.endsWith('-hot')?'HOT':'COLD');
        q.admit(); q.observe(); q.finish(); return;
      }
      const before = snapshot();
      const workspace = () => insertInteractionClockRow(h, "workspace_operations", { ...S,
        session_id: variant === 'foreign-session' ? String(all('SELECT session_id FROM platform_sessions WHERE org_id=? AND agent_id=? AND session_id<>? LIMIT 1', Object.values(S))[0]!.session_id) : S.session_id,
        operation_id: variant === 'foreign-workspace-id' ? randomUUID() : captureId, mutation_id: adminId,
        kind: "CAPTURE", state: "RUNNING", candidate_generation: 1, expected_manifest_id: p.workspace_manifest_id!,
        expected_workspace_revision: variant === 'foreign-base' ? 1 : p.workspace_version!, principal_kind: "SERVICE",
        principal_id: variant === 'foreign-principal' ? 'foreign-service' : h.c.servicePrincipalId,
        trace_id: variant === 'foreign-trace' ? 'foreign-trace' : 'local-capture-test',
        retirement_id: variant === 'fleet-parent' ? retirementId : null,
        immutable_input_digest: "c".repeat(64), started_at_ms: 0 }, { started_at_ms: NOW });
      db.exec("BEGIN IMMEDIATE");
      const enter = () => {
      if (variant === 'early-workspace') { workspace(); return; }
      if (variant !== 'without-pse') db.prepare(`UPDATE platform_session_execution SET lifecycle_state='CAPTURING',row_version=row_version+1,
        updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
      if (variant === 'pse-only') { db.exec('COMMIT'); return; }
      if (variant !== 'without-phase') db.prepare(`UPDATE platform_session_route_retirements SET state='CAPTURING',
        freeze_binding_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(variant === 'rewrite-freeze' ? 'f'.repeat(64) : 'e'.repeat(64), retirementId);
      if (variant === 'without-workspace') { db.exec('COMMIT'); return; }
      workspace();
      if (variant === 'without-candidate') { db.exec('COMMIT'); return; }
      const objectKey = `org/${Buffer.from(S.org_id).toString("hex")}/agent/${Buffer.from(S.agent_id).toString("hex")}/session/${Buffer.from(S.session_id).toString("hex")}/manifest-generation/1/${"d".repeat(64)}`;
      insertInteractionClockRow(h, "platform_workspace_manifest_candidates", { ...S, ...C, manifest_generation: 1,
        manifest_id: "local-candidate", mutation_id: adminId, capture_operation_id: captureId, deployment_epoch: 1,
        route_id: h.routeId, route_generation: h.generation, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1,
        base_manifest_id: p.workspace_manifest_id!, base_workspace_version: p.workspace_version!, object_key: objectKey,
        bundle_digest: "d".repeat(64), bundle_byte_size: 0, file_count: 0, directory_count: 0, base_image_digest: variant === "foreign-image" ? "9".repeat(64) : h.sandbox.baseImageDigest,
        state: "BUILDING", claim_secret_hash: Buffer.alloc(32, 3), claim_expires_at_ms: 0, created_at_ms: 0 },
      { created_at_ms: NOW, claim_expires_at_ms: `(SELECT lease_deadline_at_ms FROM mutations WHERE turn_id='${adminId}')` });
      if (variant === 'terminal-owner') db.prepare(`UPDATE mutations SET status='ABORTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
      if (variant === 'detach-owner') db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,
        admission_state='OPEN',row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
      if (variant === 'terminal-workspace') db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureId);
      if (variant === 'terminal-batch') db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(h.batchId);
      if (variant === 'detach-scope') db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=${NOW} WHERE scope_id=?`).run(h.scopeId);
      db.exec("COMMIT");
      };
      if (variant !== 'complete' && !variant.startsWith('publish-') && !variant.startsWith('recover-')) {
        const reason = variant === 'without-pse' || variant === 'rewrite-freeze' ? /complete phase graph/u
          : ['without-phase','early-workspace','foreign-workspace-id','foreign-principal','foreign-trace','foreign-base','foreign-session','fleet-parent'].includes(variant)
            ? /ordinary capture requires its exact Session-local CAPTURING parent/u
            : variant === 'foreign-image' ? /Workspace candidate lacks its exact current allocation owner/u
            : /FOREIGN KEY constraint failed/u;
        assert.throws(enter, reason);
        db.exec('ROLLBACK'); assert.deepEqual(snapshot(), before); return;
      }
      enter(); assert.deepEqual(all('PRAGMA foreign_key_check'), []);
      assert.equal(all("SELECT state FROM platform_session_route_retirements")[0]!.state, "CAPTURING");
      if (variant.startsWith('recover-capturing-')) {
        const q=createRetirementRecoveryForTestV12(h,retirementId,variant.endsWith('-hot')?'HOT':'COLD');
        if(variant==='recover-capturing-mismatched-w') {
          const before=q.snapshot();assert.throws(()=>q.admit('none',{}, {},'EXPIRED'),/recovery birth requires its exact abandoned source and fresh ordinary owner/u);
          db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),before);return;
        }
        if(variant==='recover-capturing-failed-no-candidate') {
          const before=q.snapshot();
          assert.throws(()=>q.admit('candidate',{}, {},'FAILED'),/recovery birth requires its exact abandoned source and fresh ordinary owner/u);
          db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),before);return;
        }
        if(variant==='recover-capturing-failed-split') {
          const before=q.snapshot();db.exec('BEGIN IMMEDIATE');
          db.prepare(`UPDATE workspace_operations SET state='FAILED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureId);
          assert.throws(()=>db.exec('COMMIT'),/FOREIGN KEY constraint failed/u);
          db.exec('ROLLBACK');assert.deepEqual(q.snapshot(),before);
        }
        q.admit('none',{}, {},variant.startsWith('recover-capturing-failed-')?'FAILED':'ABORTED');
        const failedBefore=all('SELECT * FROM workspace_operations WHERE operation_id=?',[captureId]);
        if(variant.startsWith('recover-capturing-failed-repeat-')) {
          q.observe();
          const next=createRetirementRecoveryForTestV12(h,retirementId,variant.endsWith('-hot')?'HOT':'COLD');
          next.admit();next.observe();next.finish();
        } else {q.observe();q.finish();}
        assert.deepEqual(all('SELECT * FROM workspace_operations WHERE operation_id=?',[captureId]),failedBefore,'recovery retains the original terminal capture result');
        assert.equal(failedBefore[0]!.state,variant.startsWith('recover-capturing-failed-')?'FAILED':'ABORTED');
        if(variant==='recover-capturing-failed-retained') {
          const before=q.snapshot();
          assert.throws(()=>db.prepare("UPDATE workspace_operations SET state='SUCCEEDED',error_code=NULL,error_detail=NULL WHERE operation_id=?").run(captureId),/Workspace operation cannot reopen a terminal result/u);
          assert.throws(()=>db.prepare('DELETE FROM workspace_operations WHERE operation_id=?').run(captureId),/Workspace authority tombstones are retained/u);
          assert.deepEqual(q.snapshot(),before);
        }
        return;
      }
      if (variant.startsWith('publish-')) {
        const restoreEpoch = () => {
          // Private SQL receipt through the existing A-local owner; no direct epoch setter or external restore.
          const owner = all('SELECT * FROM mutations WHERE turn_id=?', [adminId]);
          insertInteractionClockRow(h, 'local_workspace_restore_operations', { restore_operation_id: randomUUID(),
            service_principal_id: h.c.servicePrincipalId, trace_id: 'local-capture-restore-fence', reason: 'private SQL restore receipt',
            canonical_backup_root: '/test/backup', canonical_target_root: '/test/restored', canonical_fleet_spec_path: '/test/fleet.json',
            limits_digest: 'sha256:' + 'a'.repeat(64), immutable_input_digest: 'sha256:' + 'b'.repeat(64),
            expected_deployment_epoch: 1, claimed_deployment_epoch: 2, created_at_ms: 0 }, { created_at_ms: NOW });
          assert.equal(all('SELECT deployment_epoch FROM platform_authority_state')[0]!.deployment_epoch, 2n);
          assert.deepEqual(all('SELECT * FROM mutations WHERE turn_id=?', [adminId]), owner);
          assert.ok(Number(owner[0]!.lease_deadline_at_ms) > Number(all(`SELECT ${NOW} AS now`)[0]!.now), 'epoch fencing must not rely on lease expiration');
        };
        if (variant === 'publish-stale-proof') restoreEpoch();
        const capturing = snapshot();
        db.exec('BEGIN IMMEDIATE');
        const clearOwner = () => db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=NULL,admission_state='OPEN',
          row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
        const publish = () => {
          if (variant !== 'publish-running-w') db.prepare(`UPDATE workspace_operations SET state='SUCCEEDED',finished_at_ms=${NOW} WHERE operation_id=?`).run(captureId);
          if (variant === 'publish-split-w') { db.exec('COMMIT'); return; }
          if (variant !== 'publish-building') db.prepare(`UPDATE platform_workspace_manifest_candidates SET state='READY',claim_secret_hash=NULL,
            claim_expires_at_ms=NULL,ready_at_ms=${NOW} WHERE capture_operation_id=?`).run(captureId);
          if (variant !== 'publish-no-proof') h.insert('platform_session_workspace_versions', { ...S,
            workspace_version: variant === 'publish-proof-version' ? 2 : 1, workspace_manifest_id: 'local-candidate',
            workspace_state: 'PRESENT', publication_mutation_id: adminId });
          if (variant !== 'publish-no-selector') db.prepare(`UPDATE platform_session_execution SET workspace_last_used_at_ms=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN ${NOW} ELSE workspace_last_used_at_ms END,workspace_last_use_mutation_id=CASE WHEN workspace_last_used_at_ms IS NULL OR workspace_last_used_at_ms<=${NOW} THEN current_admin_operation_id ELSE workspace_last_use_mutation_id END,workspace_version=1,workspace_manifest_id='local-candidate',
            row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
          if (variant === 'publish-stale-phase') restoreEpoch();
          const beforeResult=all(`SELECT ${NOW} AS now`)[0]!.now;
          try {if (variant !== 'publish-no-result') db.prepare(`UPDATE platform_session_route_retirements SET state='CAPTURED',captured_workspace_version=?,
            captured_manifest_id=?,captured_at_ms=${NOW}${variant === 'publish-clock' ? '+1' : ''},freeze_binding_digest=?,
            updated_at_ms=${NOW} WHERE retirement_id=?`).run(variant === 'publish-result-version' ? 2 : 1,
              variant === 'publish-result-manifest' ? 'foreign-candidate' : 'local-candidate',
              variant === 'publish-rewrite-freeze' ? 'f'.repeat(64) : 'e'.repeat(64), retirementId);
          }catch(error){
            if(completed)t.diagnostic(JSON.stringify({phase:'positive retirement publication',beforeResult,after:all(`SELECT ${NOW} AS now`)[0]!.now,
              retirement:all('SELECT * FROM platform_session_route_retirements WHERE retirement_id=?',[retirementId]),
              pse:all('SELECT * FROM platform_session_execution WHERE session_id=?',[S.session_id]),
              mutation:all('SELECT * FROM mutations WHERE turn_id=?',[adminId]),workspace:all('SELECT * FROM workspace_operations WHERE operation_id=?',[captureId]),
              candidate:all('SELECT * FROM platform_workspace_manifest_candidates WHERE capture_operation_id=?',[captureId]),
              proof:all('SELECT * FROM platform_session_workspace_versions WHERE session_id=?',[S.session_id]),
              error:error instanceof Error?error.message:String(error)},(_key,value)=>typeof value==='bigint'?value.toString():value));
            throw error;
          }
          if (variant === 'publish-stale-commit') restoreEpoch();
          if (variant === 'publish-early-owner-clear') clearOwner();
          if (variant !== 'publish-no-owner-terminal') db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(adminId);
          if (variant !== 'publish-retain-owner') clearOwner();
          db.exec('COMMIT');
        };
        const completed = ['publish-complete','publish-route-retire','publish-route-replace','publish-cwd-drift','publish-env-drift','publish-turn-splice'].includes(variant) || variant.startsWith('publish-cleanup-');
        if (!completed) {
          const reason = ['publish-running-w','publish-building'].includes(variant) ? /Workspace PRESENT proof requires the publisher's successful READY capture/u
            : variant === 'publish-no-proof' ? /Workspace selector requires its exact next proof and previous owner/u
            : ['publish-proof-version','publish-stale-proof'].includes(variant) ? /Workspace proof birth requires its exact current publisher/u
            : ['publish-no-selector','publish-result-version','publish-result-manifest','publish-clock','publish-rewrite-freeze','publish-stale-phase'].includes(variant)
              ? /complete phase graph/u
              : ['publish-no-result','publish-early-owner-clear','publish-stale-commit'].includes(variant)
                ? /ordinary capture commit requires its exact selected retirement publication/u : /FOREIGN KEY constraint failed/u;
          assert.throws(publish, reason);
          db.exec('ROLLBACK'); assert.deepEqual(snapshot(), capturing); return;
        }
        publish(); assert.deepEqual(all('PRAGMA foreign_key_check'), []);
        const result = all('SELECT * FROM platform_session_route_retirements')[0]!;
        assert.equal(result.state, 'CAPTURED'); assert.equal(result.captured_workspace_version, 1n);
        assert.equal(result.captured_manifest_id, 'local-candidate'); assert.equal(result.source_cwd, p.cwd);
        if (variant === 'publish-route-replace') {
          const purpose = all('SELECT target_config_version,target_configuration_digest,target_resolved_bundle_digest FROM platform_ordinary_admin_mutation_purposes WHERE admin_operation_id=?', [adminId])[0]!;
          assert.deepEqual(Object.values(purpose), Object.values(C));
          assert.equal(Object.hasOwn(result, 'target_config_version'), false, 'target C remains in its existing retained ordinary parent');
        }
        const owner = all('SELECT status,committed_context_digest FROM mutations WHERE turn_id=?', [adminId])[0]!;
        assert.equal(owner.status, 'COMMITTED'); assert.equal(owner.committed_context_digest, null, 'ordinary retirement retains context; it is not WORKSPACE_CAPTURE');
        const selected = all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(S))[0]!;
        assert.equal(selected.current_admin_operation_id, null); assert.equal(selected.current_turn_id, null);
        assert.equal(selected.lifecycle_state, 'CAPTURING'); assert.equal(selected.admission_state, 'OPEN');
        assert.equal(selected.cwd, p.cwd); assert.equal(selected.agent_env_json, p.agent_env_json);
        assert.equal(selected.transcript_version, p.transcript_version); assert.equal(selected.committed_transcript_head, p.committed_transcript_head);
        if (variant.startsWith('publish-cleanup-')) {
          if (variant === 'publish-cleanup-current-epoch') restoreEpoch();
          const terminalId = randomUUID(), epoch = variant === 'publish-cleanup-current-epoch' ? 2 : 1;
          const published = snapshot();
          const admit = () => {
          db.exec('BEGIN IMMEDIATE');
          db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,admission_state='DRAINING',
            row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(terminalId, ...Object.values(S));
          const pending = all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(S))[0]!;
          if (variant === 'publish-cleanup-pse-only') { db.exec('COMMIT'); return; }
          if (variant !== 'publish-cleanup-no-purpose') h.insert('platform_ordinary_admin_mutation_purposes', { ...S, ...C, admin_operation_id: terminalId, purpose: variant === 'publish-cleanup-wrong-purpose' ? 'HIBERNATE' : 'ROUTE_RETIRE',
            admission_deployment_epoch: epoch, expected_lifecycle_state: 'CAPTURING', expected_row_version: pending.row_version!,
            expected_previous_reconciliation_id: pending.last_lifecycle_reconciliation_id!, route_id: h.routeId,
            generation: h.generation, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1 });
          if (variant === 'publish-cleanup-stale-phase') restoreEpoch();
          if (variant !== 'publish-cleanup-no-phase') db.prepare(`UPDATE platform_session_route_retirements SET state='REMOVING',terminal_admin_operation_id=?,terminal_deployment_epoch=?,
            terminal_source_row_version=?,terminal_service_principal_id=?,terminal_trace_id='local-retirement-cleanup',
            terminal_input_digest=?,terminal_intended_at_ms=${NOW},updated_at_ms=${NOW} WHERE retirement_id=?`).run(terminalId, epoch,
              pending.row_version!, h.c.servicePrincipalId, 'f'.repeat(64), retirementId);
          if (variant === 'publish-cleanup-no-root') { db.exec('COMMIT'); return; }
          if (variant === 'publish-cleanup-stale-root') restoreEpoch();
          insertInteractionClockRow(h, 'mutations', { ...S, ...C,
            mutation_storage_row_id: Number(all('SELECT max(mutation_storage_row_id)+1 AS n FROM mutations')[0]!.n), turn_id: terminalId,
            kind: 'ADMIN', purpose: 'ROUTE_RETIRE', lease_verifier: Buffer.alloc(32, 10), admission_deployment_epoch: epoch,
            scope_claim_id: variant === 'publish-cleanup-fleet-claim' ? randomUUID() : null,
            service_principal_id: h.c.servicePrincipalId, actor_assertion_id: null, trace_id: variant === 'publish-cleanup-wrong-trace' ? 'foreign-cleanup' : 'local-retirement-cleanup', model_profile_digest: null,
            route_id: h.routeId, generation: h.generation, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1,
            expected_lifecycle_state: 'CAPTURING', expected_row_version: pending.row_version!,
            expected_previous_reconciliation_id: pending.last_lifecycle_reconciliation_id!, status: 'RUNNING', phase: 'EXCLUSIVE',
            lease_deadline_at_ms: 0, transcript_base_head: pending.committed_transcript_head!, transcript_base_version: pending.transcript_version!,
            workspace_base_manifest_id: pending.workspace_manifest_id!, workspace_base_version: variant === 'publish-cleanup-wrong-base' ? 0 : pending.workspace_version!, next_sequence: 1,
            committed_context_digest: null, started_at_ms: 0, ended_at_ms: null }, { started_at_ms: NOW, lease_deadline_at_ms: NOW + '+60000' });
          assert.deepEqual(all('PRAGMA foreign_key_check'), []); db.exec('COMMIT');
          };
          if (!['publish-cleanup-admit','publish-cleanup-current-epoch','publish-cleanup-rewrite-header',
            'publish-cleanup-clear-owner','publish-cleanup-terminal-root','publish-cleanup-removed','publish-cleanup-complete'].includes(variant)
            && !variant.startsWith('publish-cleanup-removed-') && !variant.startsWith('publish-cleanup-complete-') && !variant.startsWith('publish-cleanup-recover-')) {
            const reason = ['publish-cleanup-pse-only','publish-cleanup-no-root'].includes(variant) ? /FOREIGN KEY constraint failed/u
              : ['publish-cleanup-no-purpose','publish-cleanup-wrong-purpose','publish-cleanup-stale-phase'].includes(variant)
                ? /Session-local cleanup requires its exact fresh pending terminal owner/u
                : /live Session-local retirement requires its exact typed mutation owner/u;
            assert.throws(admit, reason);
            db.exec('ROLLBACK'); assert.deepEqual(snapshot(), published); return;
          }
          admit();
          assert.notEqual(terminalId, adminId);
          assert.equal(all('SELECT status FROM mutations WHERE turn_id=?', [adminId])[0]!.status, 'COMMITTED');
          assert.equal(all('SELECT state FROM platform_session_route_retirements')[0]!.state, 'REMOVING');
          assert.equal(all('SELECT admission_deployment_epoch FROM mutations WHERE turn_id=?', [terminalId])[0]!.admission_deployment_epoch, BigInt(epoch));
          if (variant.startsWith('publish-cleanup-recover-')) {
            if(variant.includes('-removed-')) db.prepare(`UPDATE platform_session_route_retirements SET state='REMOVED',removed_container_id=frozen_container_id,
              compute_absent_at_ms=${NOW},removal_binding_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run('7'.repeat(64),retirementId);
            const q=createRetirementRecoveryForTestV12(h,retirementId,variant.includes('-hot')?'HOT':'COLD');
            q.admit();
            if(variant.endsWith('-denied')) {
              const before=q.snapshot(); assert.throws(()=>q.observe(),/recovery observation requires its exact honest source and current owner/u);
              assert.deepEqual(q.snapshot(),before); return;
            }
            q.observe(); q.finish(); return;
          }
          if (variant.startsWith('publish-cleanup-removed') || variant.startsWith('publish-cleanup-complete')) {
            if (variant === 'publish-cleanup-removed-stale-owner') restoreEpoch();
            const admitted = snapshot();
            const remove = () => {
              db.exec('BEGIN IMMEDIATE');
              db.prepare(`UPDATE platform_session_route_retirements SET state='REMOVED',removed_container_id=?,compute_absent_at_ms=${NOW}+
                ${variant === 'publish-cleanup-removed-wrong-clock' ? 1 : 0},removal_binding_digest=?,
                freeze_binding_digest=?,updated_at_ms=${NOW} WHERE retirement_id=?`).run(
                  variant === 'publish-cleanup-removed-foreign-container' ? '9'.repeat(64) : result.frozen_container_id!,
                  variant === 'publish-cleanup-removed-no-receipt' ? null : '7'.repeat(64),
                  variant === 'publish-cleanup-removed-rewrite-freeze' ? 'f'.repeat(64) : result.freeze_binding_digest!, retirementId);
              assert.deepEqual(all('PRAGMA foreign_key_check'), []); db.exec('COMMIT');
            };
            if (variant.startsWith('publish-cleanup-removed-')) {
              assert.throws(remove, variant === 'publish-cleanup-removed-no-receipt' ? /CHECK constraint failed/u
                : variant === 'publish-cleanup-removed-rewrite-freeze' ? /complete phase graph/u
                : /Session-local removal requires its exact current owner and absence receipt/u);
              db.exec('ROLLBACK'); assert.deepEqual(snapshot(), admitted); return;
            }
            remove(); assert.equal(all('SELECT state FROM platform_session_route_retirements')[0]!.state, 'REMOVED');
            if (variant.startsWith('publish-cleanup-complete')) {
              const removed = snapshot();
              const finish = () => {
                db.exec('BEGIN IMMEDIATE');
                if (variant !== 'publish-cleanup-complete-no-pse') db.prepare(`UPDATE platform_session_execution SET lifecycle_state='COLD',current_route_id=NULL,current_generation=NULL,
                  row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
                if (variant === 'publish-cleanup-complete-split-pse') { db.exec('COMMIT'); return; }
                if (variant !== 'publish-cleanup-complete-no-generation') db.prepare(`UPDATE route_generations SET state='RETIRED',retired_at_ms=${NOW} WHERE route_id=?`).run(h.routeId);
                if (variant === 'publish-cleanup-complete-split-generation') { db.exec('COMMIT'); return; }
                if (variant !== 'publish-cleanup-complete-no-batch') db.prepare("UPDATE route_batches SET state='RETIRED' WHERE batch_id=?").run(h.batchId);
                if (variant === 'publish-cleanup-complete-split-batch') { db.exec('COMMIT'); return; }
                if (variant !== 'publish-cleanup-complete-no-scope') db.prepare(`UPDATE route_scopes SET state='IDLE',epoch=epoch+1,current_batch_id=NULL,updated_at_ms=max(updated_at_ms,${NOW}) WHERE scope_id=?`).run(h.scopeId);
                if (variant === 'publish-cleanup-complete-split-scope') { db.exec('COMMIT'); return; }
                if (variant === 'publish-cleanup-complete-stale-result') restoreEpoch();
                if (variant !== 'publish-cleanup-complete-no-result') db.prepare(`UPDATE platform_session_route_retirements SET state='COMPLETED',residue_cleaned_at_ms=${NOW},residue_binding_digest=?,
                  completed_at_ms=${NOW}+${variant === 'publish-cleanup-complete-wrong-clock' ? 1 : 0},updated_at_ms=${NOW} WHERE retirement_id=?`).run(
                    variant === 'publish-cleanup-complete-no-residue-digest' ? null : '8'.repeat(64), retirementId);
                if (variant === 'publish-cleanup-complete-split-result') { db.exec('COMMIT'); return; }
                if (variant === 'publish-cleanup-complete-stale-mutation') restoreEpoch();
                if (variant === 'publish-cleanup-complete-late-cwd') db.prepare(`UPDATE platform_session_execution SET cwd='/workspace/foreign',
                  row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
                if (variant !== 'publish-cleanup-complete-no-mutation') db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(terminalId);
                if (variant === 'publish-cleanup-complete-stale-clear') restoreEpoch();
                if (variant === 'publish-cleanup-complete-release-cwd') db.prepare(`UPDATE platform_session_execution SET cwd='/workspace/foreign',
                  current_admin_operation_id=NULL,admission_state='OPEN',row_version=row_version+1,
                  updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S));
                else if (variant !== 'publish-cleanup-complete-no-clear') clearOwner();
                if (variant === 'publish-cleanup-complete-post-release-cwd') {
                  assert.throws(() => db.prepare(`UPDATE platform_session_execution SET cwd='/workspace/foreign',row_version=row_version+1,
                    updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(...Object.values(S)),
                    /retired Session context changes require a new current owner/u);
                }
                db.exec('COMMIT');
              };
              if (!['publish-cleanup-complete','publish-cleanup-complete-post-release-cwd'].includes(variant)) {
                const reason = variant === 'publish-cleanup-complete-no-pse' ? /selected route cannot lose its live state/u : ['publish-cleanup-complete-no-generation','publish-cleanup-complete-no-batch',
                  'publish-cleanup-complete-no-scope','publish-cleanup-complete-wrong-clock','publish-cleanup-complete-stale-result'].includes(variant)
                    ? /Session-local completion requires its exact complete terminal graph/u
                    : ['publish-cleanup-complete-no-result','publish-cleanup-complete-stale-mutation'].includes(variant)
                      ? /Session-local terminal owner requires its exact completed retirement/u
                      : variant === 'publish-cleanup-complete-no-residue-digest' ? /CHECK constraint failed/u
                      : ['publish-cleanup-complete-no-mutation','publish-cleanup-complete-stale-clear','publish-cleanup-complete-release-cwd','publish-cleanup-complete-late-cwd'].includes(variant)
                        ? /Session-local terminal release retains its exact completed result/u : /FOREIGN KEY constraint failed/u;
                assert.throws(finish, reason); db.exec('ROLLBACK'); assert.deepEqual(snapshot(), removed); return;
              }
              finish(); assert.deepEqual(all('PRAGMA foreign_key_check'), []);
              const cold = all('SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?', Object.values(S))[0]!;
              assert.equal(cold.lifecycle_state,'COLD'); assert.equal(cold.current_admin_operation_id,null);
              assert.equal(cold.workspace_manifest_id,'local-candidate'); assert.equal(cold.cwd,p.cwd);
              assert.equal(cold.agent_env_json,p.agent_env_json); assert.equal(cold.transcript_version,p.transcript_version);
              assert.equal(all('SELECT state FROM platform_session_route_retirements')[0]!.state,'COMPLETED');
              assert.equal(all('SELECT status FROM mutations WHERE turn_id=?',[terminalId])[0]!.status,'COMMITTED');
            }
          }
          if (['publish-cleanup-rewrite-header','publish-cleanup-clear-owner','publish-cleanup-terminal-root'].includes(variant)) {
            const admitted = snapshot(); db.exec('BEGIN IMMEDIATE');
            assert.throws(() => {
              if (variant === 'publish-cleanup-rewrite-header') db.prepare(`UPDATE platform_session_route_retirements SET terminal_trace_id='rewritten',updated_at_ms=${NOW} WHERE retirement_id=?`).run(retirementId);
              if (variant === 'publish-cleanup-clear-owner') clearOwner();
              if (variant === 'publish-cleanup-terminal-root') db.prepare(`UPDATE mutations SET status='COMMITTED',ended_at_ms=${NOW} WHERE turn_id=?`).run(terminalId);
              db.exec('COMMIT');
            }, variant === 'publish-cleanup-rewrite-header' ? /complete phase graph|exact fresh pending terminal owner/u
              : variant === 'publish-cleanup-clear-owner' ? /retains its exact frozen source and published blocker/u : /Session-local terminal owner requires its exact completed retirement/u);
            db.exec('ROLLBACK'); assert.deepEqual(snapshot(), admitted);
          }
        }
        if (['publish-cwd-drift','publish-env-drift','publish-turn-splice'].includes(variant)) {
          const published = snapshot();
          db.exec('BEGIN IMMEDIATE');
          assert.throws(() => {
            const field = variant === 'publish-cwd-drift' ? 'cwd' : variant === 'publish-env-drift' ? 'agent_env_json' : 'current_turn_id';
            const value = variant === 'publish-cwd-drift' ? '/workspace/foreign' : variant === 'publish-env-drift' ? '{"X":"foreign"}' : h.turnId;
            db.prepare(`UPDATE platform_session_execution SET ${field}=?,row_version=row_version+1,
              updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`).run(value, ...Object.values(S));
            db.exec('COMMIT');
          }, /Session-local retirement retains its exact frozen source and published blocker/u);
          db.exec('ROLLBACK'); assert.deepEqual(snapshot(), published);
        }
      }
    } finally {
      if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK");
      db.close();
    }
  });
}
