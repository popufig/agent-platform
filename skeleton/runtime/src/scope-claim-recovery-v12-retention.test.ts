/** Retained recovery history on complete real parents; every missing refusal reaches actual COMMIT. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test, { type TestContext } from "node:test";
import { createFleetActiveGraphV12, TEST_NOW as NOW } from "./platform/session-claim-purpose-v12-capture-test-support.ts";
type H = Awaited<ReturnType<typeof createFleetActiveGraphV12>>;
type Row = Record<string, string | number | bigint | Uint8Array | null>;
function insert(h: H, table: string, row: Row, verb = "INSERT", clocks: Record<string, string> = {}) {
  const keys = Object.keys(row);
  h.db.prepare(`${verb} INTO ${table} (${keys.join(",")}) VALUES (${keys.map(k => clocks[k] ?? "?").join(",")})`)
    .run(...keys.filter(k => !clocks[k]).map(k => row[k]!));
}
function restore(h: H, expected: number) {
  insert(h, "local_workspace_restore_operations", { restore_operation_id: randomUUID(), service_principal_id: h.c.servicePrincipalId,
    trace_id: "retention-offline-restore", reason: "private SQL restore receipt", canonical_backup_root: "/test/backup",
    canonical_target_root: "/test/restored", canonical_fleet_spec_path: "/test/fleet.json", limits_digest: "sha256:" + "a".repeat(64),
    immutable_input_digest: "sha256:" + "b".repeat(64), expected_deployment_epoch: expected, claimed_deployment_epoch: expected + 1,
    created_at_ms: 0 }, "INSERT", { created_at_ms: NOW });
  assert.equal(h.all("SELECT deployment_epoch FROM platform_authority_state")[0]!.deployment_epoch, BigInt(expected + 1));
}
function recovery(h: H, claimId: string, id: string, epoch: number): Row {
  const c = h.all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!;
  return { recovery_operation_id: id, scope_claim_id: claimId, expected_claim_epoch: c.claim_epoch!, expected_kind: c.kind!,
    expected_claim_shape: c.claim_shape!, expected_command_id: c.command_id!, expected_request_digest: c.immutable_request_digest!,
    expected_accepted_scope_state: c.accepted_scope_state!, expected_accepted_scope_epoch: c.accepted_scope_epoch!,
    expected_accepted_batch_id: c.accepted_batch_id!, expected_no_lifecycle_child_mode: c.no_lifecycle_child_mode!,
    expected_owner_epoch: c.owner_epoch!, expected_owner_deployment_epoch: c.owner_deployment_epoch!, expected_lease_owner_id: c.lease_owner_id!,
    expected_lease_verifier: c.lease_verifier!, expected_lease_deadline_at_ms: c.lease_deadline_at_ms!, action: "RESUME",
    service_principal_id: h.c.servicePrincipalId, trace_id: "retained-recovery", reason: "actual A-local deployment restore",
    claimed_owner_epoch: Number(c.owner_epoch) + 1, claimed_owner_deployment_epoch: epoch,
    claimed_lease_owner_id: "recovered-owner-" + epoch, claimed_lease_verifier: Buffer.alloc(32, epoch + 5),
    claimed_lease_deadline_at_ms: 0, immutable_input_digest: "c".repeat(64), state: "CLAIMED", outcome: null,
    created_at_ms: 0, completed_at_ms: null };
}
function snapshot(h: H) {
  return ["fleet_scope_claim_recovery", "fleet_scope_command_claim", "fleet_scope_lifecycle_child_ref", "route_scopes",
    "route_batches", "route_generations", "workspace_operations", "mutations", "platform_session_execution",
    "local_workspace_restore_operations", "platform_authority_state"].map(table => {
    const wr = h.all("SELECT wr FROM pragma_table_list WHERE schema='main' AND name=?", [table])[0]!.wr === 1n;
    const order = wr ? h.all(`PRAGMA table_xinfo(${table})`).filter(r => Number(r.pk) > 0)
      .sort((a, b) => Number(a.pk) - Number(b.pk)).map(r => String(r.name)).join(",") : "rowid";
    return { table, rows: h.all(`SELECT ${wr ? "" : "rowid,"}* FROM ${table} ORDER BY ${order}`) };
  });
}
async function firstRecovery(t: TestContext, driver: "node:sqlite" | "better-sqlite3") {
  const h = await createFleetActiveGraphV12(t, driver), claimId = randomUUID(), firstId = randomUUID();
  try {
    h.db.exec("BEGIN IMMEDIATE");
    h.db.prepare("UPDATE route_scopes SET next_command_claim_epoch=3 WHERE scope_id=?").run(h.scope);
    insert(h, "fleet_scope_command_claim", { claim_id: claimId, scope_id: h.scope, claim_epoch: 2, kind: "UP", claim_shape: "UP_ACTIVE_ENSURE",
      command_id: randomUUID(), immutable_request_digest: "a".repeat(64), accepted_scope_state: "ACTIVE", accepted_scope_epoch: 1,
      accepted_batch_id: h.batchId, no_lifecycle_child_mode: "ACTIVE_ENSURE", initial_child_ordinal: null, initial_child_kind: null,
      initial_child_authority_id: null, created_deployment_epoch: 1, owner_epoch: 1, owner_deployment_epoch: 1,
      close_turn_admission: 1, close_non_lifecycle_admin_admission: 1, lease_owner_id: "original-owner", lease_verifier: Buffer.alloc(32, 5),
      lease_deadline_at_ms: 0, state: "RUNNING", created_at_ms: 0 }, "INSERT", { created_at_ms: NOW, lease_deadline_at_ms: NOW + "+60000" });
    assert.deepEqual(h.all("PRAGMA foreign_key_check"), []); h.db.exec("COMMIT");
    restore(h, 1);
    const first = recovery(h, claimId, firstId, 2);
    // An unspecified rowid has a pre-insert sentinel; never retain a nonpositive private
    // storage key that could collide with that sentinel on a later ordinary fresh insert.
    for (const rowid of [0, -1, -2]) {
      const before = snapshot(h);
      assert.throws(() => insert(h, "fleet_scope_claim_recovery", { ...first, rowid }, "INSERT",
        { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" }), /scope claim recovery private rowid must be positive/);
      assert.deepEqual(snapshot(h), before);
    }
    insert(h, "fleet_scope_claim_recovery", first, "INSERT", { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" });
    assert.equal(h.all("SELECT owner_epoch FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!.owner_epoch, 2n);
    assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    return { ...h, claimId, firstId };
  } catch (error) { if ("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec("ROLLBACK"); h.db.close(); throw error; }
}
const variants = ["legal-completion", "legal-superseded", "rowid-completion", "null-outcome-completion", "missing-completion-time", "immutable-attribution",
  "retained-delete", "frozen-completion", "fresh-successor", "transition-matrix", "unique-conflict", "upsert", "update-or-replace", ...["REPLACE", "INSERT OR REPLACE"].flatMap(verb =>
    [0, 1].flatMap(recursive => ["pk", "rowid"].map(domain => `${verb}/${recursive}/${domain}`)))];
for (const driver of ["node:sqlite", "better-sqlite3"] as const)
  for (const variant of variants)
    test(`${driver}: scope recovery retention ${variant}`, async t => {
      const h = await firstRecovery(t, driver), { db, all, claimId, firstId } = h;
      try {
        const finish = (extra = "") => db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW}${extra} WHERE recovery_operation_id=?`).run(firstId);
        const refuse = (attempt: () => void, reason: RegExp) => {
          const before = snapshot(h); db.exec("BEGIN IMMEDIATE");
          assert.throws(() => { attempt(); assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT"); }, reason, variant);
          assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true);
          assert.deepEqual(snapshot(h), before); assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("ROLLBACK");
        };
        if (variant === "legal-superseded") {
          db.prepare(`UPDATE fleet_scope_claim_recovery SET state='SUPERSEDED',outcome=NULL,completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(firstId);
          assert.equal(all("SELECT state FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?", [firstId])[0]!.state, "SUPERSEDED");
          assert.deepEqual(all("PRAGMA foreign_key_check"), []); return;
        }
        if (variant === "rowid-completion") {
          for (const alias of ["rowid", "_rowid_", "oid"])
            refuse(() => finish(`,${alias}=${alias}+1000`), /illegal scope claim recovery transition/);
          finish(); return;
        }
        if (variant === "transition-matrix") {
          let refused = 0, legal = 0;
          for (const state of ["CLAIMED", "COMPLETED", "SUPERSEDED", null])
            for (const outcome of [null, "RESUMED", "RELEASED_NO_EFFECT"])
              for (const completed of [false, true]) {
                if (completed && (state === "COMPLETED" && outcome === "RESUMED" || state === "SUPERSEDED" && outcome === null)) { legal++; continue; }
                refuse(() => db.prepare(`UPDATE fleet_scope_claim_recovery SET state=?,outcome=?,completed_at_ms=${completed ? NOW : "NULL"} WHERE recovery_operation_id=?`)
                  .run(state, outcome, firstId), /illegal scope claim recovery transition|CHECK constraint failed|NOT NULL constraint failed/);
                refused++;
              }
          assert.equal(refused, 22); assert.equal(legal, 2); finish(); return;
        }
        if (variant === "update-or-replace") {
          refuse(() => db.prepare(`UPDATE OR REPLACE fleet_scope_claim_recovery SET rowid=rowid+1000,state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`)
            .run(firstId), /illegal scope claim recovery transition/); finish(); return;
        }
        if (variant === "null-outcome-completion") {
          refuse(() => db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome=NULL,completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(firstId),
            /illegal scope claim recovery transition|CHECK constraint failed/); finish(); return;
        }
        if (variant === "missing-completion-time") {
          refuse(() => db.prepare("UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=NULL WHERE recovery_operation_id=?").run(firstId),
            /illegal scope claim recovery transition/); finish(); return;
        }
        if (variant === "immutable-attribution") { refuse(() => finish(",reason='changed'"), /illegal scope claim recovery transition/); finish(); return; }
        if (variant === "retained-delete") {
          refuse(() => db.prepare("DELETE FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?").run(firstId), /scope claim recovery is retained/); finish(); return;
        }
        finish();
        const first = all("SELECT rowid,* FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?", [firstId]);
        assert.equal(first[0]!.state, "COMPLETED"); assert.equal(first[0]!.outcome, "RESUMED");
        if (variant === "legal-completion") return;
        if (variant === "frozen-completion") { refuse(() => finish(), /illegal scope claim recovery transition/); return; }
        restore(h, 2);
        const source = all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!;
        assert.equal(source.owner_epoch, 2n); assert.equal(source.owner_deployment_epoch, 2n);
        assert.ok(Number(source.lease_deadline_at_ms) > Number(all(`SELECT ${NOW} AS now`)[0]!.now), "second eligibility is restore, not expiry");
        const freshId = randomUUID(), fresh = recovery(h, claimId, freshId, 3);
        if (variant === "unique-conflict") {
          // Only the retained claim/expected-owner UNIQUE matches. Its old snapshot is not
          // otherwise executable; this is exact statement-guard evidence, not a fresh CAS proof.
          const conflicting = { ...fresh, expected_owner_epoch: first[0]!.expected_owner_epoch!, claimed_owner_epoch: first[0]!.claimed_owner_epoch! };
          refuse(() => insert(h, "fleet_scope_claim_recovery", conflicting, "INSERT",
            { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" }), /scope claim recovery replacement is forbidden/);
        } else if (variant === "upsert") {
          const conflicting: Row = { ...fresh, recovery_operation_id: firstId }, keys = Object.keys(conflicting);
          const clocks: Record<string, string> = { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" };
          refuse(() => db.prepare(`INSERT INTO fleet_scope_claim_recovery (${keys.join(",")}) VALUES (${keys.map(k => clocks[k] ?? "?").join(",")}) ON CONFLICT(recovery_operation_id) DO UPDATE SET reason=excluded.reason`)
            .run(...keys.filter(k => !clocks[k]).map(k => conflicting[k]!)), /scope claim recovery replacement is forbidden/);
        } else if (variant !== "fresh-successor") {
          const [verb, recursive, domain] = variant.split("/");
          assert.ok(verb && recursive && domain);
          const conflicting: Row = domain === "pk" ? { ...fresh, recovery_operation_id: firstId } : { ...fresh, rowid: first[0]!.rowid! };
          db.exec(`PRAGMA recursive_triggers=${recursive}`);
          try {
            refuse(() => insert(h, "fleet_scope_claim_recovery", conflicting, verb,
              { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" }),
            /scope claim recovery is retained|scope claim recovery replacement is forbidden/);
          } finally { db.exec("PRAGMA recursive_triggers=ON"); }
        }
        db.exec("BEGIN IMMEDIATE");
        insert(h, "fleet_scope_claim_recovery", fresh, "INSERT", { created_at_ms: NOW, claimed_lease_deadline_at_ms: NOW + "+60000" });
        assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("COMMIT");
        assert.deepEqual(all("SELECT rowid,* FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?", [firstId]), first);
        const current = all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claimId])[0]!;
        assert.equal(current.owner_epoch, 3n); assert.equal(current.owner_deployment_epoch, 3n);
        assert.equal(all("SELECT count(*) AS n FROM fleet_scope_claim_recovery WHERE scope_claim_id=?", [claimId])[0]!.n, 2n);
        const second = all("SELECT * FROM fleet_scope_claim_recovery WHERE recovery_operation_id=?", [freshId])[0]!;
        assert.equal(second.expected_owner_epoch, 2n); assert.equal(second.claimed_owner_epoch, 3n);
        db.prepare(`UPDATE fleet_scope_claim_recovery SET state='COMPLETED',outcome='RESUMED',completed_at_ms=${NOW} WHERE recovery_operation_id=?`).run(freshId);
        assert.deepEqual(all("PRAGMA foreign_key_check"), []);
      } finally { if ("isTransaction" in db ? db.isTransaction : db.inTransaction) db.exec("ROLLBACK"); db.close(); }
    });
