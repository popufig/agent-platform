/** Actual scope recovery on retained complete parents; no fixture parent or operational recovery API. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { beginClaimAdminForTestV12, createFleetActiveGraphV12, createFleetCaptureGraphV12, TEST_NOW as NOW } from "./platform/session-claim-purpose-v12-capture-test-support.ts";
import { createFleetIntentGraphV12 } from "./platform/session-claim-purpose-v12-fleet-test-support.ts";
import { grantInteractionForTest, insertInteractionAssertionForTest, insertInteractionMutationForTest,
  insertInteractionClockRow } from "./platform/session-interaction-v12-real-parent-test-support.ts";
type H = Awaited<ReturnType<typeof createFleetActiveGraphV12>>;
type SqlContext = Pick<H, "db" | "all">;
type Row = Record<string, string | number | bigint | Uint8Array | null>;
function insert(h: SqlContext, table: string, row: Readonly<Row>, clocks: Readonly<Record<string, string>> = {}) {
  const keys = Object.keys(row);
  h.db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(k => clocks[k] ?? "?").join(",")})`)
    .run(...keys.filter(k => !clocks[k]).map(k => row[k]!));
}
function snapshot(h: SqlContext) {
  return ["fleet_scope_claim_recovery", "fleet_scope_command_claim", "fleet_scope_lifecycle_child_ref",
    "route_scopes", "route_batches", "route_generations", "scope_drains", "route_retirements",
    "prepared_route_startups", "workspace_operations", "mutations", "platform_session_execution",
    "fleet_rotate_operation", "fleet_rotate_child_ref"].map(table => {
    const wr = h.all("SELECT wr FROM pragma_table_list WHERE schema='main' AND name=?", [table])[0]!.wr === 1n;
    const order = wr ? h.all(`PRAGMA table_xinfo(${table})`).filter(r => Number(r.pk) > 0)
      .sort((a, b) => Number(a.pk) - Number(b.pk)).map(r => String(r.name)).join(",") : "rowid";
    return { table, rows: h.all(`SELECT ${wr ? "" : "rowid,"}* FROM ${table} ORDER BY ${order}`) };
  });
}
function recoverySource(h: Pick<H, "c">, claim: Row): Row {
  return { recovery_operation_id: randomUUID(), scope_claim_id: claim.claim_id!,
    expected_claim_epoch: claim.claim_epoch!, expected_kind: claim.kind!, expected_claim_shape: claim.claim_shape!,
    expected_command_id: claim.command_id!, expected_request_digest: claim.immutable_request_digest!,
    expected_accepted_scope_state: claim.accepted_scope_state!, expected_accepted_scope_epoch: claim.accepted_scope_epoch!,
    expected_accepted_batch_id: claim.accepted_batch_id!, expected_no_lifecycle_child_mode: claim.no_lifecycle_child_mode!,
    expected_owner_epoch: claim.owner_epoch!, expected_owner_deployment_epoch: claim.owner_deployment_epoch!,
    expected_lease_owner_id: claim.lease_owner_id!, expected_lease_verifier: claim.lease_verifier!,
    expected_lease_deadline_at_ms: claim.lease_deadline_at_ms!, service_principal_id: h.c.servicePrincipalId,
    trace_id: "real-scope-recovery-matrix", reason: "database-observed expiry of a previously live no-effect claim",
    immutable_input_digest: "b".repeat(64), created_at_ms: 0 };
}

function admitNoChild(h: H, kind: "UP" | "DOWN", ttlMs: number): Row {
  const { db, all } = h;
  const claimId = randomUUID();
  db.exec("BEGIN IMMEDIATE");
  db.prepare("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id=?").run(h.scope);
  insert(h, "fleet_scope_command_claim", { claim_id: claimId, scope_id: h.scope, claim_epoch: 2, kind,
    claim_shape: kind === "UP" ? "UP_ACTIVE_ENSURE" : "DOWN_ACTIVE_WAIT", command_id: randomUUID(),
    immutable_request_digest: "a".repeat(64), accepted_scope_state: "ACTIVE", accepted_scope_epoch: 1,
    accepted_batch_id: h.batchId, no_lifecycle_child_mode: kind === "UP" ? "ACTIVE_ENSURE" : "WAITING_FOR_MUTATIONS",
    initial_child_ordinal: null, initial_child_kind: null, initial_child_authority_id: null,
    created_deployment_epoch: 1, owner_epoch: 1, owner_deployment_epoch: 1,
    close_turn_admission: 1, close_non_lifecycle_admin_admission: 1, lease_owner_id: "matrix-original-owner",
    lease_verifier: Buffer.alloc(32, 5), lease_deadline_at_ms: 0, state: "RUNNING", created_at_ms: 0 },
  { created_at_ms: NOW, lease_deadline_at_ms: NOW + "+" + ttlMs });
  assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
  const claim = all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!;
  return claim;
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const)
  for (const variant of ["unchanged", "ordinary-admin", "ordinary-turn", "up-scope-state", "down-scope-state", "child", "admin"] as const)
    test(`${driver}: no-effect release actual ${variant} after A-local restore`, async t => {
      const h = await createFleetActiveGraphV12(t, driver), { db, all } = h;
      try {
        if (variant === "ordinary-turn") {
          grantInteractionForTest(h,"SESSION_MESSAGE");db.exec("BEGIN IMMEDIATE");
          const assertion=insertInteractionAssertionForTest(h,"SESSION_MESSAGE"),id=randomUUID();
          const turn=insertInteractionMutationForTest(h,id,3,assertion,"INTERACTION_TURN");
          insertInteractionClockRow(h,"platform_actor_assertion_consumptions",{...h.S,assertion_id:assertion.assertionId,
            consumer_kind:"MUTATION",consumer_mutation_id:id,consumer_source_application_id:null,
            consumer_source_installation_id:null,consumer_source_conversation_id:null,consumer_source_event_id:null,
            consumed_at_ms:0},{consumed_at_ms:NOW});
          insertInteractionClockRow(h,"platform_interaction_events",{...h.S,source_application_id:h.r.applicationId,
            source_installation_id:h.r.installationId,source_conversation_id:h.r.conversationId,source_event_id:turn.eventId,
            event_kind:"INGRESS",canonical_request_bytes:Buffer.from("{}"),canonical_request_digest:turn.digest,
            accepted_owner_mutation_id:id,queue_ordinal:null,origin_actor_id:assertion.actorId,
            origin_actor_assertion_id:assertion.assertionId,origin_trace_id:assertion.traceId,delivery_state:"ACCEPTED",accepted_at_ms:0},
          {accepted_at_ms:NOW});
          assert.deepEqual(all("PRAGMA foreign_key_check"),[]);db.exec("COMMIT");
        }
        if (variant === "ordinary-admin") {
          const id = randomUUID();
          db.exec("BEGIN IMMEDIATE");
          db.prepare(`UPDATE platform_session_execution SET current_admin_operation_id=?,row_version=row_version+1,updated_at_ms=max(updated_at_ms,${NOW}) WHERE org_id=? AND agent_id=? AND session_id=?`)
            .run(id, h.S.org_id, h.S.agent_id, h.S.session_id);
          const p = all("SELECT * FROM platform_session_execution WHERE org_id=? AND agent_id=? AND session_id=?", [h.S.org_id, h.S.agent_id, h.S.session_id])[0]!;
          const route = { route_id: h.routeId, generation: 1, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1 };
          insert(h, "platform_ordinary_admin_mutation_purposes", { ...h.S, ...h.C, ...route, admin_operation_id: id, purpose: "COMPACTION",
            admission_deployment_epoch: 1, expected_lifecycle_state: "HOT", expected_row_version: p.row_version!,
            expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!, target_config_version: null,
            target_configuration_digest: null, target_resolved_bundle_digest: null });
          insert(h, "mutations", { ...h.S, ...h.C, ...route, mutation_storage_row_id: 3, turn_id: id, kind: "ADMIN", purpose: "COMPACTION",
            lease_verifier: Buffer.alloc(32, 3), admission_deployment_epoch: 1, service_principal_id: h.c.servicePrincipalId,
            actor_assertion_id: null, trace_id: "ordinary-admin-before-waiting-claim", model_profile_digest: null,
            expected_lifecycle_state: "HOT", expected_row_version: p.row_version!, expected_previous_reconciliation_id: p.last_lifecycle_reconciliation_id!,
            scope_claim_id: null, scope_claim_epoch: null, scope_claim_scope_id: null, scope_claim_child_ordinal: null,
            ingress_source_application_id: null, ingress_source_installation_id: null, ingress_source_conversation_id: null,
            ingress_source_event_id: null, ingress_digest: null, status: "RUNNING", phase: "EXCLUSIVE", lease_deadline_at_ms: 0,
            transcript_base_head: p.committed_transcript_head!, transcript_base_version: p.transcript_version!,
            workspace_base_manifest_id: p.workspace_manifest_id!, workspace_base_version: p.workspace_version!,
            next_sequence: 1, committed_context_digest: null, started_at_ms: 0, ended_at_ms: null },
          { started_at_ms: NOW, lease_deadline_at_ms: NOW + "+60000" });
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
        }
        let claim = admitNoChild(h, variant === "up-scope-state" ? "UP" : "DOWN", 60000);
        const claimId = String(claim.claim_id), drainId = randomUUID(), retirementId = randomUUID(), adminId = randomUUID();
        const beforeRenewal = snapshot(h);
        db.exec("BEGIN IMMEDIATE");
        assert.throws(() => { db.prepare("UPDATE fleet_scope_command_claim SET owner_epoch=owner_epoch+1 WHERE claim_id=?").run(claimId); db.exec("COMMIT"); },
          /scope claim owner transition lacks recovery/);
        assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true);
        assert.deepEqual(snapshot(h), beforeRenewal); db.exec("ROLLBACK");
        db.exec("BEGIN IMMEDIATE");
        db.prepare("UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=lease_deadline_at_ms+1000 WHERE claim_id=?").run(claimId);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
        const renewed = all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!;
        assert.ok(typeof claim.lease_deadline_at_ms === "bigint");
        assert.equal(renewed.lease_deadline_at_ms, claim.lease_deadline_at_ms + 1000n);
        for (const key of Object.keys(claim)) if (key !== "lease_deadline_at_ms") assert.deepEqual(renewed[key], claim[key]);
        claim = renewed;
        const history = all("SELECT * FROM mutations WHERE mutation_storage_row_id<=2 ORDER BY mutation_storage_row_id");
        assert.equal(history.length, 2);
        assert.ok(history.every(m => m.kind === "ADMIN" && m.status === "COMMITTED" && m.scope_claim_id !== claimId),
          "earlier completed Fleet Admins belong to the previous claim, not ordinary unclaimed work");
        if (variant === "child" || variant === "admin") {
          db.exec("BEGIN IMMEDIATE");
          insert(h, "fleet_scope_lifecycle_child_ref", { scope_claim_id: claimId, scope_claim_epoch: 2,
            scope_id: h.scope, scope_claim_kind: "DOWN", scope_claim_shape: "DOWN_ACTIVE_WAIT",
            child_ordinal: 1, child_kind: "DRAIN", child_authority_id: drainId, drain_id: drainId, created_at_ms: 0 },
          { created_at_ms: NOW });
          insert(h, "scope_drains", { drain_id: drainId, scope_id: h.scope, scope_kind: "FLEET", scope_epoch: 1,
            batch_id: h.batchId, deployment_epoch: 1, state: "DRAINING", service_principal_id: h.c.servicePrincipalId,
            trace_id: "waiting-claim-real-drain", lease_verifier: Buffer.alloc(32, 5), lease_deadline_at_ms: 0,
            started_at_ms: 0, scope_claim_id: claimId, scope_claim_epoch: 2, scope_claim_kind: "DOWN",
            scope_claim_shape: "DOWN_ACTIVE_WAIT", scope_claim_child_ordinal: 1, scope_claim_child_kind: "DRAIN" },
          { started_at_ms: NOW, lease_deadline_at_ms: NOW + "+60000" });
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
          assert.equal(all("SELECT state FROM route_scopes WHERE scope_id=?", [h.scope])[0]!.state, "ACTIVE",
            "child-only blocker preserves the exact accepted scope snapshot");
        }
        if (variant.endsWith("scope-state") || variant === "admin") {
          db.exec("BEGIN IMMEDIATE");
          db.prepare(`UPDATE route_scopes SET state='DRAINING',updated_at_ms=${NOW} WHERE scope_id=?`).run(h.scope);
          if (variant === "admin") {
            db.prepare("UPDATE route_generations SET state='DRAINING' WHERE route_id=?").run(h.routeId);
            insert(h, "route_retirements", { ...h.S, ...h.C, retirement_id: retirementId, drain_id: drainId,
              scope_id: h.scope, scope_epoch: 1, batch_id: h.batchId, deployment_epoch: 1, route_id: h.routeId,
              generation: 1, sandbox_instance_id: h.instanceId, route_deployment_epoch: 1, state: "DRAINING",
              expected_manifest_id: null, expected_workspace_revision: 0, source_cwd: "/workspace", source_agent_env_json: "{}",
              service_principal_id: h.c.servicePrincipalId, trace_id: "waiting-claim-retirement",
              lease_verifier: Buffer.alloc(32, 5), lease_deadline_at_ms: 0, created_at_ms: 0, updated_at_ms: 0 },
            { created_at_ms: NOW, updated_at_ms: NOW, lease_deadline_at_ms: NOW + "+60000" });
          }
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
        }
        if (variant === "admin") {
          beginClaimAdminForTestV12(h, adminId, "SCOPE_DRAIN", 3, "HOT",
            { retirement_id: retirementId, expected_retirement_state: "DRAINING" });
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
          assert.equal(all("SELECT count(*) AS n FROM platform_claim_scope_drain_mutation_purposes WHERE admin_operation_id=?", [adminId])[0]!.n, 1n);
          assert.equal(all("SELECT count(*) AS n FROM mutations WHERE turn_id=? AND kind='ADMIN' AND scope_claim_id=? AND scope_claim_epoch=2", [adminId, claimId])[0]!.n, 1n);
        }
        const retainedGraph = snapshot(h);
        db.exec("BEGIN IMMEDIATE");
        insert(h, "local_workspace_restore_operations", { restore_operation_id: randomUUID(), service_principal_id: h.c.servicePrincipalId,
          trace_id: "no-effect-offline-restore", reason: "private SQL restore receipt", canonical_backup_root: "/test/backup",
          canonical_target_root: "/test/restored", canonical_fleet_spec_path: "/test/fleet.json",
          limits_digest: "sha256:" + "a".repeat(64), immutable_input_digest: "sha256:" + "b".repeat(64),
          expected_deployment_epoch: 1, claimed_deployment_epoch: 2, created_at_ms: 0 }, { created_at_ms: NOW });
        assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
        assert.equal(all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch, 2n);
        assert.deepEqual(snapshot(h), retainedGraph, "restore changes no watched Session/claim/child/Admin source");
        assert.ok(Number(claim.lease_deadline_at_ms) > Number(all(`SELECT ${NOW} AS now`)[0]!.now),
          "eligibility is the actual deployment restore, not elapsed lease time");
        const row: Row = { ...recoverySource(h, claim), reason: "actual A-local restore with retained scope effects",
          action: "RELEASE_EXPIRED_NO_EFFECT", claimed_owner_epoch: null, claimed_owner_deployment_epoch: null,
          claimed_lease_owner_id: null, claimed_lease_verifier: null, claimed_lease_deadline_at_ms: null,
          state: "COMPLETED", outcome: "RELEASED_NO_EFFECT", completed_at_ms: 0 };
        const stableAuthority = all("SELECT * FROM platform_authority_state");
        const stableRestore = all("SELECT * FROM local_workspace_restore_operations");
        const stablePurpose = all("SELECT * FROM platform_claim_scope_drain_mutation_purposes");
        const stableOrdinaryPurpose = all("SELECT * FROM platform_ordinary_admin_mutation_purposes");
        db.exec("BEGIN IMMEDIATE");
        if (variant === "unchanged" || variant === "ordinary-admin" || variant === "ordinary-turn") {
          insert(h, "fleet_scope_claim_recovery", row, { created_at_ms: NOW, completed_at_ms: NOW });
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
          assert.equal(all("SELECT release_reason FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!.release_reason, "EXPIRED_NO_EFFECT");
        } else {
          assert.throws(() => { insert(h, "fleet_scope_claim_recovery", row, { created_at_ms: NOW, completed_at_ms: NOW }); db.exec("COMMIT"); },
            /scope claim no-effect release CAS lost/);
          assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true);
          assert.deepEqual(snapshot(h), retainedGraph); assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("ROLLBACK");
          // Recovery of ownership remains legal; it grants no execution or completion of old effects.
          db.exec("BEGIN IMMEDIATE");
          insert(h, "fleet_scope_claim_recovery", { ...row, action: "RESUME", state: "CLAIMED", outcome: null,
            completed_at_ms: null, claimed_owner_epoch: 2, claimed_owner_deployment_epoch: 2,
            claimed_lease_owner_id: "retained-effects-recovery", claimed_lease_verifier: Buffer.alloc(32, 9), claimed_lease_deadline_at_ms: 0 },
          { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" });
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
          assert.equal(all("SELECT owner_epoch FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!.owner_epoch, 2n);
          db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`)
            .run(row.recovery_operation_id!);
        }
        const changed = new Set(["fleet_scope_claim_recovery", "fleet_scope_command_claim"]);
        assert.deepEqual(snapshot(h).filter(x => !changed.has(x.table)), retainedGraph.filter(x => !changed.has(x.table)));
        assert.deepEqual(all("SELECT * FROM mutations WHERE mutation_storage_row_id<=2 ORDER BY mutation_storage_row_id"), history);
        assert.deepEqual(all("SELECT * FROM platform_authority_state"), stableAuthority);
        assert.deepEqual(all("SELECT * FROM local_workspace_restore_operations"), stableRestore);
        assert.deepEqual(all("SELECT * FROM platform_claim_scope_drain_mutation_purposes"), stablePurpose);
        assert.deepEqual(all("SELECT * FROM platform_ordinary_admin_mutation_purposes"), stableOrdinaryPurpose);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []);
      } finally { if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK"); db.close(); }
    });

for (const driver of ["node:sqlite", "better-sqlite3"] as const)
  for (const kind of ["UP", "DOWN"] as const)
    for (const action of ["RESUME", "RELEASE_EXPIRED_NO_EFFECT"] as const)
      test(`${driver}: ${kind} real expired recovery ${action} 72 initial combinations`, async t => {
        const h = await createFleetActiveGraphV12(t, driver), { db, all } = h;
        try {
          const claim = admitNoChild(h, kind, 250), claimId = String(claim.claim_id);
          assert.ok(Number(claim.lease_deadline_at_ms) > Number(claim.created_at_ms), "claim was born with a live lease");
          const waiting = snapshot(h), deadline = Number(claim.lease_deadline_at_ms), began = Date.now();
          while (Number(all(`SELECT ${NOW} AS now`)[0]!.now) <= deadline) {
            assert.ok(Date.now() - began < 10000, "actual database expiry must arrive"); await delay(10);
          }
          assert.deepEqual(snapshot(h), waiting, "waiting never rewrites the claim or its parents");
          const base = recoverySource(h, claim), before = snapshot(h);
          assert.deepEqual(all("SELECT * FROM fleet_scope_lifecycle_child_ref WHERE scope_claim_id=?", [claimId]), []);
          assert.deepEqual(all("SELECT * FROM mutations WHERE scope_claim_id=?", [claimId]), []);
          const cases: Array<{ row: Row; clocks: Record<string, string>; legal: boolean; label: string }> = [];
          for (const state of ["CLAIMED", "COMPLETED", "SUPERSEDED"] as const)
            for (const outcome of [null, "RESUMED", "RELEASED_NO_EFFECT"] as const)
              for (const ownerPresent of [false, true])
                for (const leasePresent of [false, true])
                  for (const completedPresent of [false, true]) {
                    const row: Row = { ...base, action, state, outcome,
                      claimed_owner_epoch: ownerPresent ? 2 : null,
                      claimed_owner_deployment_epoch: ownerPresent ? 1 : null,
                      claimed_lease_owner_id: leasePresent ? "matrix-new-owner" : null,
                      claimed_lease_verifier: leasePresent ? Buffer.alloc(32, 6) : null,
                      claimed_lease_deadline_at_ms: leasePresent ? 0 : null, completed_at_ms: completedPresent ? 0 : null };
                    const clocks = { created_at_ms: NOW, ...(leasePresent ? { claimed_lease_deadline_at_ms: NOW + "+60000" } : {}),
                      ...(completedPresent ? { completed_at_ms: NOW } : {}) };
                    const legal = action === "RESUME" ? state === "CLAIMED" && outcome === null && ownerPresent && leasePresent && !completedPresent :
                      state === "COMPLETED" && outcome === "RELEASED_NO_EFFECT" && !ownerPresent && !leasePresent && completedPresent;
                    cases.push({ row, clocks, legal, label: `${action}/${state}/${outcome}/owner=${ownerPresent}/lease=${leasePresent}/completed=${completedPresent}` });
                  }
          assert.equal(cases.length, 72); assert.equal(cases.filter(c => c.legal).length, 1);
          const rejectRow = (row: Row, clocks: Record<string, string>, reason: RegExp, label: string) => {
            db.exec("BEGIN IMMEDIATE");
            // A missed rejection must reach real COMMIT, not be hidden by a voluntary rollback.
            assert.throws(() => { insert(h, "fleet_scope_claim_recovery", row, clocks); db.exec("COMMIT"); }, reason, label);
            assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true, label);
            assert.deepEqual(snapshot(h), before, label + ": statement rollback retains the complete graph");
            assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("ROLLBACK");
          };
          let rejected = 0;
          for (const c of cases.filter(c => !c.legal)) {
            rejectRow(c.row, c.clocks,
              /CHECK constraint failed|illegal scope claim recovery initial state|scope claim recovery resume CAS lost|scope claim no-effect release CAS lost|scope claim release lacks recovery/,
              c.label);
            rejected++;
          }
          assert.equal(rejected, 71);
          const legal = cases.find(c => c.legal)!;
          if (action === "RELEASE_EXPIRED_NO_EFFECT") {
            for (const [sql, reason] of [
              [`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='EXPIRED_NO_EFFECT',released_at_ms=${NOW} WHERE claim_id=?`, /scope claim release lacks recovery/],
              ["UPDATE route_scopes SET epoch=epoch+1 WHERE scope_id=(SELECT scope_id FROM fleet_scope_command_claim WHERE claim_id=?)", /scope state epoch or batch transition is not exact/],
              ["UPDATE route_scopes SET current_batch_id=NULL WHERE scope_id=(SELECT scope_id FROM fleet_scope_command_claim WHERE claim_id=?)", /scope state epoch or batch transition is not exact/],
            ] as const) {
              db.exec("BEGIN IMMEDIATE");
              assert.throws(() => { db.prepare(sql).run(claimId); db.exec("COMMIT"); }, reason);
              assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true);
              assert.deepEqual(snapshot(h), before); assert.deepEqual(all("PRAGMA foreign_key_check"), []);
              db.exec("ROLLBACK");
            }
          }
          const snapshotMutants: Row = { scope_claim_id: randomUUID(), expected_claim_epoch: 3,
            expected_kind: kind === "UP" ? "DOWN" : "UP", expected_claim_shape: kind === "UP" ? "UP_FROM_IDLE" : "DOWN_ACTIVE_DRAIN",
            expected_command_id: randomUUID(), expected_request_digest: "c".repeat(64), expected_accepted_scope_state: "IDLE",
            expected_accepted_scope_epoch: 2, expected_accepted_batch_id: randomUUID(), expected_no_lifecycle_child_mode: null,
            expected_owner_epoch: 2, expected_owner_deployment_epoch: 2, expected_lease_owner_id: "not-the-source-owner",
            expected_lease_verifier: Buffer.alloc(32, 7), expected_lease_deadline_at_ms: Number(claim.lease_deadline_at_ms) + 1 };
          assert.equal(Object.keys(snapshotMutants).length, 15);
          for (const [field, value] of Object.entries(snapshotMutants)) {
            assert.notDeepEqual(value, legal.row[field]);
            rejectRow({ ...legal.row, [field]: value }, legal.clocks, /scope claim recovery snapshot mismatch/, field);
          }
          const invalidBytes: ReadonlyArray<readonly [string, Row[string], RegExp]> = [
            ["recovery_operation_id", null, /NOT NULL constraint failed/],
            ["recovery_operation_id", "not-a-uuid", /CHECK constraint failed/],
            ["recovery_operation_id", String(base.recovery_operation_id) + "\0", /CHECK constraint failed/],
            ["trace_id", "", /CHECK constraint failed/], ["trace_id", "trace\0suffix", /CHECK constraint failed/],
            ["reason", "reason\0suffix", /CHECK constraint failed/],
            ["immutable_input_digest", "f".repeat(64) + "\0", /CHECK constraint failed/],
          ];
          for (const [field, value, reason] of invalidBytes)
            rejectRow({ ...legal.row, [field]: value }, legal.clocks, reason, `invalid ${field}`);
          if (action === "RESUME") {
            const claimedMutants: ReadonlyArray<readonly [string, Row[string], RegExp]> = [
              ["claimed_owner_epoch", 3, /CHECK constraint failed/],
              ["claimed_owner_deployment_epoch", 2, /scope claim recovery resume CAS lost/],
              ["claimed_lease_owner_id", "", /CHECK constraint failed/],
              ["claimed_lease_owner_id", "owner\0suffix", /CHECK constraint failed/],
              ...[Buffer.alloc(0), Buffer.alloc(31), Buffer.alloc(33)].map(value =>
                ["claimed_lease_verifier", value, /CHECK constraint failed/] as const),
              ["claimed_lease_verifier", "6".repeat(64), /cannot store TEXT value in BLOB column/],
              ["claimed_lease_deadline_at_ms", 0, /scope claim recovery resume CAS lost/],
            ];
            for (const [field, value, reason] of claimedMutants) {
              const clocks = { ...legal.clocks }; delete clocks[field];
              rejectRow({ ...legal.row, [field]: value }, clocks, reason, `invalid ${field}`);
            }
          }
          for (const rowid of [0, -1, -2])
            rejectRow({ ...legal.row, rowid }, legal.clocks, /scope claim recovery private rowid must be positive/, `private rowid ${rowid}`);
          db.exec("BEGIN IMMEDIATE"); insert(h, "fleet_scope_claim_recovery", legal.row, legal.clocks);
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
          const retained = all("SELECT * FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?", [base.recovery_operation_id!])[0]!;
          assert.equal(retained.action, action); assert.equal(retained.state, legal.row.state);
          assert.equal(retained.outcome, legal.row.outcome);
          for (const [key, value] of Object.entries(base)) if (key !== "created_at_ms") assert.deepEqual(retained[key], value, key);
          const current = all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!;
          if (action === "RESUME") {
            assert.equal(current.state, "RUNNING"); assert.equal(current.owner_epoch, 2n);
            assert.equal(current.owner_deployment_epoch, 1n); assert.equal(current.lease_owner_id, "matrix-new-owner");
            assert.ok(current.lease_verifier instanceof Uint8Array);
            assert.equal(all("SELECT typeof(lease_verifier) AS type FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!.type, "blob");
            assert.deepEqual(Buffer.from(current.lease_verifier), Buffer.alloc(32, 6));
            assert.equal(current.lease_deadline_at_ms, retained.claimed_lease_deadline_at_ms);
            assert.ok(Number(current.lease_deadline_at_ms) > Number(all(`SELECT ${NOW} AS now`)[0]!.now));
            db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`)
              .run(base.recovery_operation_id!);
            assert.equal(all("SELECT state FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?", [base.recovery_operation_id!])[0]!.state, "COMPLETED");
          } else {
            assert.equal(current.state, "RELEASED"); assert.equal(current.release_reason, "EXPIRED_NO_EFFECT");
            assert.equal(current.released_at_ms, retained.completed_at_ms);
            assert.equal(claim.released_claim_id, null); assert.equal(current.released_claim_id, claimId);
            for (const key of ["owner_epoch", "owner_deployment_epoch", "lease_owner_id", "lease_verifier", "lease_deadline_at_ms"])
              assert.deepEqual(current[key], claim[key], key);
          }
          const changedFields = new Set(action === "RESUME" ? ["owner_epoch", "owner_deployment_epoch", "lease_owner_id", "lease_verifier", "lease_deadline_at_ms"] :
            ["state", "release_reason", "released_at_ms", "released_claim_id"]);
          for (const key of Object.keys(claim)) if (!changedFields.has(key)) assert.deepEqual(current[key], claim[key], `retained claim ${key}`);
          assert.deepEqual(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId]), [current], "recovery completion does not mutate its claim again");
          assert.deepEqual(all("SELECT rowid,* FROM fleet_scope_command_claim WHERE claim_id<>? ORDER BY rowid", [claimId]),
            before.find(x => x.table === "fleet_scope_command_claim")!.rows.filter(row => row.claim_id !== claimId),
            "earlier released claim remains unchanged");
          const allowed = new Set(["fleet_scope_claim_recovery", "fleet_scope_command_claim"]);
          assert.deepEqual(snapshot(h).filter(x => !allowed.has(x.table)), before.filter(x => !allowed.has(x.table)),
            "recovery changes no Session, route, Workspace, mutation, child or ROTATE owner");
          assert.deepEqual(all("PRAGMA foreign_key_check"), []);
          t.diagnostic(`${kind}/${action}: 72 complete-parent cases; 71 rejected with unchanged rows, one actual COMMIT`);
        } finally { if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK"); db.close(); }
      });

test("complete four-shape scope RESUME eligibility", { concurrency: 8 }, async t => {
  const shapes = ["UP_FROM_IDLE", "UP_ACTIVE_ENSURE", "DOWN_ACTIVE_DRAIN", "DOWN_ACTIVE_WAIT"] as const;
  await Promise.all((["node:sqlite", "better-sqlite3"] as const).flatMap(driver => shapes.flatMap(shape =>
    (["expiry", "restore"] as const).map(eligibility => t.test(`${driver}: ${shape} ${eligibility}`, async child => {
      const h = await (async () => {
        if (shape === "UP_FROM_IDLE") return createFleetIntentGraphV12(child, driver);
        if (shape === "DOWN_ACTIVE_DRAIN") return createFleetCaptureGraphV12(child, driver);
        const active = await createFleetActiveGraphV12(child, driver);
        admitNoChild(active, shape === "UP_ACTIVE_ENSURE" ? "UP" : "DOWN", eligibility === "expiry" ? 10000 : 60000);
        return active;
      })();
      const { db, all } = h;
      try {
        const claims = all("SELECT * FROM fleet_scope_command_claim WHERE claim_shape=? AND state='RUNNING'", [shape]);
        assert.equal(claims.length, 1); const claim = claims[0]!, claimId = String(claim.claim_id);
        const original = snapshot(h), base = recoverySource(h, claim);
        const row: Row = { ...base, action: "RESUME", state: "CLAIMED", outcome: null, completed_at_ms: null,
          reason: eligibility === "expiry" ? "database lease expiry" : "attributed A-local restore",
          claimed_owner_epoch: Number(claim.owner_epoch) + 1, claimed_owner_deployment_epoch: 1,
          claimed_lease_owner_id: "shape-recovery-owner", claimed_lease_verifier: Buffer.alloc(32, 9), claimed_lease_deadline_at_ms: 0 };
        const clocks = { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" };
        const refuse = (attempt: () => void, reason: RegExp, label: string) => {
          const before = snapshot(h);
          assert.throws(attempt, reason, label); assert.deepEqual(snapshot(h), before, label);
          assert.deepEqual(all("PRAGMA foreign_key_check"), []);
        };
        assert.ok(Number(claim.lease_deadline_at_ms) > Number(all(`SELECT ${NOW} AS now`)[0]!.now), "live-source control must precede eligibility");
        refuse(() => insert(h, "fleet_scope_claim_recovery", row, clocks), /scope claim recovery resume CAS lost/, "live current claim cannot be taken over");
        for (const wrongShape of shapes.filter(x => x !== shape))
          refuse(() => insert(h, "fleet_scope_claim_recovery", { ...row, expected_claim_shape: wrongShape }, clocks),
            /scope claim recovery snapshot mismatch/, "cannot recover another shape");
        refuse(() => db.prepare("UPDATE fleet_scope_command_claim SET owner_epoch=owner_epoch+1 WHERE claim_id=?").run(claimId),
          /scope claim owner transition lacks recovery/, "raw owner takeover has no recovery");
        const epoch = eligibility === "restore" ? 2 : 1;
        if (eligibility === "restore") {
          // Only the frozen A-local owner performs the authority epoch transition.
          insert(h, "local_workspace_restore_operations", { restore_operation_id: randomUUID(), service_principal_id: h.c.servicePrincipalId,
            trace_id: "four-shape-offline-restore", reason: "private SQL restore receipt", canonical_backup_root: "/test/backup",
            canonical_target_root: "/test/restored", canonical_fleet_spec_path: "/test/fleet.json",
            limits_digest: "sha256:" + "a".repeat(64), immutable_input_digest: "sha256:" + "b".repeat(64),
            expected_deployment_epoch: 1, claimed_deployment_epoch: 2, created_at_ms: 0 }, { created_at_ms: NOW });
          assert.equal(all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch, 2n);
          assert.ok(Number(claim.lease_deadline_at_ms) > Number(all(`SELECT ${NOW} AS now`)[0]!.now), "restore is not an accidental expiry test");
        } else {
          const began = Date.now();
          while (Number(all(`SELECT ${NOW} AS now`)[0]!.now) <= Number(claim.lease_deadline_at_ms)) {
            assert.ok(Date.now() - began < 75000, "real lease expiry must arrive"); await delay(250);
          }
          assert.equal(all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch, 1n);
        }
        assert.deepEqual(snapshot(h), original, "eligibility preserves source claim, children, Session and Admin evidence");
        refuse(() => db.prepare(`UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=${NOW}+60000 WHERE claim_id=?`).run(claimId),
          /scope claim owner transition lacks recovery/, "expired or restored source cannot renew itself");
        refuse(() => insert(h, "fleet_scope_claim_recovery", { ...row, claimed_owner_deployment_epoch: epoch + 1 }, clocks),
          /scope claim recovery resume CAS lost/, "future deployment cannot acquire the claim");
        if (eligibility === "restore")
          refuse(() => insert(h, "fleet_scope_claim_recovery", row, clocks), /scope claim recovery resume CAS lost/, "old deployment cannot recover after restore");
        if (shape === "UP_FROM_IDLE" || shape === "DOWN_ACTIVE_DRAIN") {
          assert.ok(all("SELECT * FROM fleet_scope_lifecycle_child_ref WHERE scope_claim_id=?", [claimId]).length > 0);
          refuse(() => insert(h, "fleet_scope_claim_recovery", { ...base, action: "RELEASE_EXPIRED_NO_EFFECT", state: "COMPLETED",
            outcome: "RELEASED_NO_EFFECT", claimed_owner_epoch: null, claimed_owner_deployment_epoch: null,
            claimed_lease_owner_id: null, claimed_lease_verifier: null, claimed_lease_deadline_at_ms: null, completed_at_ms: 0 },
          { created_at_ms: NOW, completed_at_ms: NOW }), /CHECK constraint failed|scope claim no-effect release CAS lost|scope claim release lacks recovery/,
          "lifecycle-bearing claim cannot claim no effects");
        }
        db.exec("BEGIN IMMEDIATE"); insert(h, "fleet_scope_claim_recovery", { ...row, claimed_owner_deployment_epoch: epoch }, clocks);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
        const recovered = all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!;
        assert.equal(recovered.owner_epoch, BigInt(Number(claim.owner_epoch) + 1));
        assert.equal(recovered.owner_deployment_epoch, BigInt(epoch)); assert.equal(recovered.state, "RUNNING");
        assert.equal(recovered.lease_owner_id, "shape-recovery-owner"); assert.ok(recovered.lease_verifier instanceof Uint8Array);
        assert.deepEqual(Buffer.from(recovered.lease_verifier), Buffer.alloc(32, 9));
        const retained = all("SELECT * FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?", [base.recovery_operation_id!])[0]!;
        assert.equal(recovered.lease_deadline_at_ms, retained.claimed_lease_deadline_at_ms);
        for (const [key, value] of Object.entries(base)) if (key.startsWith("expected_") || key === "scope_claim_id") assert.deepEqual(retained[key], value, key);
        const ownerFields = new Set(["owner_epoch", "owner_deployment_epoch", "lease_owner_id", "lease_verifier", "lease_deadline_at_ms"]);
        for (const key of Object.keys(claim)) if (!ownerFields.has(key)) assert.deepEqual(recovered[key], claim[key], key);
        db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`)
          .run(base.recovery_operation_id!);
        assert.deepEqual(all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId]), [recovered]);
        const changed = new Set(["fleet_scope_command_claim", "fleet_scope_claim_recovery"]);
        assert.deepEqual(snapshot(h).filter(x => !changed.has(x.table)), original.filter(x => !changed.has(x.table)));
        assert.deepEqual(all("SELECT rowid,* FROM fleet_scope_command_claim WHERE claim_id<>? ORDER BY rowid", [claimId]),
          original.find(x => x.table === "fleet_scope_command_claim")!.rows.filter(r => r.claim_id !== claimId));
        assert.deepEqual(all("PRAGMA foreign_key_check"), []);
      } finally { if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK"); db.close(); }
    })))));
});
