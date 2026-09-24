/** Real-parent replacement of legacy scope behavior; declaration attacks live in the sibling declaration test.
 * Private data writers only, never Stage-8 operation providers or abbreviated physical parents. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { createFleetIntentGraphV12, type ScopeClaimBirthProbeV12 } from "./platform/session-claim-purpose-v12-fleet-test-support.ts";
import { createFleetActiveGraphV12, createFleetCaptureGraphV12, TEST_NOW as NOW } from "./platform/session-claim-purpose-v12-capture-test-support.ts";
import { createFleetRotateGraphForTestV12 } from "./platform/session-fleet-rotate-v12-test-support.ts";
type H = Awaited<ReturnType<typeof createFleetActiveGraphV12>>;
type SqlContext = Pick<H, "db" | "all">;
type Row = Record<string, string | number | bigint | Uint8Array | null>;
function columns(h: H, table: string) {
  return h.all(`PRAGMA table_xinfo(${JSON.stringify(table)})`).filter(r => r.hidden === 0n).map(r => String(r.name));
}
function snapshot(h: SqlContext) {
  return ["route_scopes", "route_batches", "fleet_scope_command_claim", "fleet_scope_lifecycle_child_ref",
    "scope_drains", "route_generations", "platform_session_execution", "mutations", "workspace_operations",
    "route_retirements", "fleet_rotate_operation", "fleet_rotate_child_ref"].map(table => {
    const withoutRowid = h.all("SELECT wr FROM pragma_table_list WHERE schema='main' AND name=?", [table])[0]!.wr === 1n;
    const order = withoutRowid ? h.all(`PRAGMA table_xinfo(${JSON.stringify(table)})`)
      .filter(r => Number(r.pk) > 0).sort((a, b) => Number(a.pk) - Number(b.pk))
      .map(r => JSON.stringify(r.name)).join(",") : "rowid";
    return { table, rows: h.all(`SELECT ${withoutRowid ? "" : "rowid,"}* FROM ${table} ORDER BY ${order}`) };
  });
}
function reject(h: H, fn: () => unknown, reason: RegExp) {
  const before = snapshot(h), changes = h.all("SELECT total_changes() AS n");
  assert.throws(fn, reason);
  assert.deepEqual(snapshot(h), before);
  assert.deepEqual(h.all("SELECT total_changes() AS n"), changes);
  assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
}
function noChild(h: H, kind: "UP" | "DOWN", epoch = 2): Row {
  return { claim_id: randomUUID(), scope_id: h.scope, claim_epoch: epoch, kind,
    claim_shape: kind === "UP" ? "UP_ACTIVE_ENSURE" : "DOWN_ACTIVE_WAIT", command_id: randomUUID(),
    immutable_request_digest: "a".repeat(64), accepted_scope_state: "ACTIVE", accepted_scope_epoch: 1,
    accepted_batch_id: h.batchId, no_lifecycle_child_mode: kind === "UP" ? "ACTIVE_ENSURE" : "WAITING_FOR_MUTATIONS",
    initial_child_ordinal: null, initial_child_kind: null, initial_child_authority_id: null,
    created_deployment_epoch: 1, owner_epoch: 1, owner_deployment_epoch: 1,
    close_turn_admission: 1, close_non_lifecycle_admin_admission: 1, lease_owner_id: "real-scope-owner",
    lease_verifier: Buffer.alloc(32, 5), lease_deadline_at_ms: 0, state: "RUNNING", release_reason: null,
    created_at_ms: 0, released_at_ms: null };
}
function insertClaim(h: SqlContext, row: Readonly<Row>, verb = "INSERT", clocks: Record<string, string> = {
  created_at_ms: NOW, lease_deadline_at_ms: NOW + "+60000",
}) {
  const names = Object.keys(row);
  h.db.prepare(`${verb} INTO fleet_scope_command_claim (${names.join(",")}) VALUES (${names.map(k => clocks[k] ?? "?").join(",")})`)
    .run(...names.filter(k => !clocks[k]).map(k => row[k]!));
}
function allocate(h: H, epoch: number) {
  h.db.prepare("UPDATE route_scopes SET next_command_claim_epoch=? WHERE scope_id=?").run(epoch + 1, h.scope);
}
function transaction(h: H, fn: () => void) {
  h.db.exec("BEGIN IMMEDIATE");
  try { fn(); assert.deepEqual(h.all("PRAGMA foreign_key_check"), []); h.db.exec("COMMIT"); }
  catch (error) { h.db.exec("ROLLBACK"); throw error; }
}
function insertRow(h: SqlContext, table: string, row: Readonly<Row>) {
  const keys = Object.keys(row);
  h.db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(() => "?").join(",")})`).run(...keys.map(k => row[k]!));
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const shape of ["UP_FROM_IDLE", "DOWN_ACTIVE_DRAIN", "ROTATE_ACTIVE"] as const) {
    test(`${driver}: ${shape} exact pre-birth mutants and deferred missing-child COMMIT`, async t => {
      let probes = 0;
      const probe: ScopeClaimBirthProbeV12 = (h, claim) => {
        assert.equal(claim.claim_shape, shape); probes++;
        const clocks = { created_at_ms: NOW, lease_deadline_at_ms: shape === "ROTATE_ACTIVE" ?
          `(SELECT executor_lease_deadline_at_ms FROM fleet_rotate_operation WHERE operation_id='${claim.command_id}')` : NOW + "+60000" };
        const before = snapshot(h);
        const nullFields = shape === "ROTATE_ACTIVE" ? Object.keys(claim).filter(k => k.startsWith("rotate_")) :
          ["initial_child_ordinal", "initial_child_kind", "initial_child_authority_id"];
        assert.equal(nullFields.length, shape === "ROTATE_ACTIVE" ? 13 : 3);
        for (const field of nullFields) {
          assert.throws(() => insertClaim(h, { ...claim, [field]: null }, "INSERT", clocks),
            /CHECK constraint failed/, `${shape} ${field} is mandatory`);
          assert.deepEqual(snapshot(h), before);
        }
        const byteField = shape === "ROTATE_ACTIVE" ? "rotate_immutable_child_digest" : "initial_child_authority_id";
        assert.throws(() => insertClaim(h, { ...claim, [byteField]: String(claim[byteField]) + "\0suffix" }, "INSERT", clocks), /CHECK constraint failed/);
        assert.deepEqual(snapshot(h), before);
        if (shape === "ROTATE_ACTIVE") {
          assert.throws(() => insertClaim(h, { ...claim, no_lifecycle_child_mode: "WAITING_FOR_MUTATIONS" }, "INSERT", clocks), /CHECK constraint failed/);
          for (const mismatch of ["request", "deadline", "child digest"] as const) {
            h.db.exec("SAVEPOINT mismatched_rotate");
            const delta: Row = mismatch === "request" ? { immutable_request_digest: "f".repeat(64), rotate_immutable_request_digest: "f".repeat(64) } :
              mismatch === "child digest" ? { rotate_immutable_child_digest: "f".repeat(64) } : {};
            insertClaim(h, { ...claim, ...delta }, "INSERT", mismatch === "deadline" ?
              { ...clocks, lease_deadline_at_ms: clocks.lease_deadline_at_ms + "+1" } : clocks);
            const child: Row = { operation_id: claim.rotate_operation_id!, scope_claim_id: claim.claim_id!,
              scope_claim_epoch: claim.claim_epoch!, scope_id: claim.scope_id!, scope_claim_kind: "ROTATE",
              scope_claim_shape: "ROTATE_ACTIVE", step_ordinal: 1, child_kind: "SCOPE_CLAIM",
              child_authority_id: claim.claim_id!, lifecycle_ref_authority_id: null,
              creator_executor_epoch: 1, creator_deployment_epoch: 1,
              immutable_request_digest: claim.immutable_request_digest!,
              immutable_child_digest: claim.rotate_immutable_child_digest!, created_at_ms: Date.now() };
            assert.throws(() => insertRow(h, "fleet_rotate_child_ref", child), mismatch === "deadline" ?
              /rotate child parent is not running/ : /rotate concrete child missing or mismatched/, mismatch);
            if (mismatch !== "child digest") assert.ok(h.all("PRAGMA foreign_key_check").some(r =>
              r.table === "fleet_scope_command_claim" && r.parent === "fleet_rotate_operation"), "actual mismatched operation tuple FK");
            assert.throws(() => h.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
            h.db.exec("ROLLBACK TO mismatched_rotate; RELEASE mismatched_rotate");
            assert.deepEqual(snapshot(h), before);
          }
        } else {
          const rotate: Row = { rotate_operation_id: randomUUID(), rotate_step_ordinal: 1,
            rotate_scope_claim_id: claim.claim_id!, rotate_scope_claim_epoch: claim.claim_epoch!, rotate_scope_id: claim.scope_id!,
            rotate_scope_claim_kind: "ROTATE", rotate_scope_claim_shape: "ROTATE_ACTIVE",
            rotate_immutable_request_digest: claim.immutable_request_digest!, rotate_child_kind: "SCOPE_CLAIM",
            rotate_child_authority_id: claim.claim_id!, rotate_creator_executor_epoch: 1,
            rotate_creator_deployment_epoch: 1, rotate_immutable_child_digest: "b".repeat(64) };
          for (const [field, value] of Object.entries(rotate)) {
            assert.throws(() => insertClaim(h, { ...claim, [field]: value }, "INSERT", clocks), /CHECK constraint failed/, field);
            assert.deepEqual(snapshot(h), before);
          }
          if (shape === "UP_FROM_IDLE") assert.throws(() => insertClaim(h, { ...claim, kind: "DOWN",
            claim_shape: "DOWN_ACTIVE_WAIT", no_lifecycle_child_mode: "WAITING_FOR_MUTATIONS",
            initial_child_ordinal: null, initial_child_kind: null, initial_child_authority_id: null }, "INSERT", clocks), /CHECK constraint failed/);
          const childKind = shape === "UP_FROM_IDLE" ? "STARTUP_BATCH" : "DRAIN";
          assert.throws(() => insertRow(h, "fleet_scope_lifecycle_child_ref", {
            scope_claim_id: claim.claim_id!, scope_claim_epoch: claim.claim_epoch!, scope_id: claim.scope_id!,
            scope_claim_kind: claim.kind!, scope_claim_shape: shape, child_ordinal: 1, child_kind: childKind,
            child_authority_id: claim.initial_child_authority_id!,
            batch_id: childKind === "STARTUP_BATCH" ? claim.initial_child_authority_id! : null,
            drain_id: childKind === "DRAIN" ? claim.initial_child_authority_id! : null,
            created_at_ms: Date.now(),
          }), /lifecycle child parent claim is not running/);
          assert.deepEqual(snapshot(h), before);
        }
        h.db.exec("SAVEPOINT missing_child");
        insertClaim(h, claim, "INSERT", clocks);
        const parent = shape === "ROTATE_ACTIVE" ? "fleet_rotate_child_ref" : "fleet_scope_lifecycle_child_ref";
        assert.ok(h.all("PRAGMA foreign_key_check").some(r => r.table === "fleet_scope_command_claim" && r.parent === parent),
          "the intended absent child edge is a real unresolved FK");
        assert.throws(() => h.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
        h.db.exec("ROLLBACK TO missing_child; RELEASE missing_child");
        assert.deepEqual(snapshot(h), before);
      };
      const h = shape === "UP_FROM_IDLE" ? await createFleetIntentGraphV12(t, driver, 1, probe) :
        shape === "DOWN_ACTIVE_DRAIN" ? await createFleetCaptureGraphV12(t, driver, undefined, probe) :
          await createFleetRotateGraphForTestV12(t, driver, probe);
      try {
        assert.equal(probes, 1);
        // The same intact row and complete children now commit using the ordinary real graph builder.
        assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
        assert.equal(h.all("SELECT count(*) AS n FROM fleet_scope_command_claim WHERE claim_shape=? AND state='RUNNING'", [shape])[0]!.n, 1n);
      } finally { h.db.close(); }
    });
  }
  test(`${driver}: actual common child cannot COMMIT before batch and batch rejects absent claim`, async t => {
    let probes = 0;
    const h = await createFleetIntentGraphV12(t, driver, 1, undefined, (h, batch) => {
      probes++;
      const before = snapshot(h), changes = h.all("SELECT total_changes() AS n");
      assert.throws(() => insertRow(h, "route_batches", { ...batch, scope_claim_id: randomUUID() }), /Fleet batch requires a current exact claim/);
      assert.deepEqual(snapshot(h), before); assert.deepEqual(h.all("SELECT total_changes() AS n"), changes);
      assert.ok(h.all("PRAGMA foreign_key_check").some(r => r.table === "fleet_scope_lifecycle_child_ref" && r.parent === "route_batches"));
      assert.throws(() => h.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
      assert.deepEqual(snapshot(h), before);
    });
    try { assert.equal(probes, 1); assert.deepEqual(h.all("PRAGMA foreign_key_check"), []); }
    finally { h.db.close(); }
  });
  for (const kind of ["UP", "DOWN"] as const) {
    test(`${driver}: ${kind} no-child claim commits, retains BLOB proof, and admits next allocated epoch only after release`, async t => {
      const h = await createFleetActiveGraphV12(t, driver);
      try {
        const first = noChild(h, kind);
        transaction(h, () => { allocate(h, 2); insertClaim(h, first); });
        assert.equal(h.all("SELECT typeof(lease_verifier) AS type FROM fleet_scope_command_claim WHERE claim_id=?", [first.claim_id!])[0]!.type, "blob");
        const second = noChild(h, kind === "UP" ? "DOWN" : "UP", 3);
        allocate(h, 3);
        reject(h, () => insertClaim(h, second), /scope claim replacement is forbidden/);
        reject(h, () => h.db.prepare("UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='SUCCEEDED',released_at_ms=created_at_ms-1 WHERE claim_id=?").run(first.claim_id!), /CHECK constraint failed/);
        h.db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason='SUCCEEDED',released_at_ms=${NOW} WHERE claim_id=?`).run(first.claim_id!);
        reject(h, () => h.db.prepare("UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=lease_deadline_at_ms+1 WHERE claim_id=?").run(first.claim_id!), /scope claim owner transition lacks recovery/);
        reject(h, () => h.db.prepare("UPDATE fleet_scope_command_claim SET state=state WHERE claim_id=?").run(first.claim_id!), /released scope claim is frozen/);
        if (kind === "DOWN") {
          const drain = randomUUID();
          reject(h, () => insertRow(h, "fleet_scope_lifecycle_child_ref", { scope_claim_id: first.claim_id!,
            scope_claim_epoch: 2, scope_id: h.scope, scope_claim_kind: "DOWN", scope_claim_shape: "DOWN_ACTIVE_WAIT",
            child_ordinal: 1, child_kind: "DRAIN", child_authority_id: drain, drain_id: drain, created_at_ms: Date.now() }),
            /lifecycle child parent claim is not running/);
        }
        transaction(h, () => insertClaim(h, second));
        assert.deepEqual(h.all("SELECT claim_epoch,state FROM fleet_scope_command_claim WHERE scope_id=? ORDER BY claim_epoch", [h.scope])
          .map(r => [r.claim_epoch, r.state]), [[1n, "RELEASED"], [2n, "RELEASED"], [3n, "RUNNING"]]);
      } finally { h.db.close(); }
    });
  }
  test(`${driver}: ordinary claim invalid bytes, null shape mode and individually populated rotate fields fail without DML`, async t => {
    const h = await createFleetActiveGraphV12(t, driver);
    try {
      allocate(h, 2);
      for (const kind of ["UP", "DOWN"] as const) {
        const good = noChild(h, kind);
        // Statement/FK control only; the tests above separately prove complete COMMIT.
        h.db.exec("SAVEPOINT control"); insertClaim(h, good);
        assert.deepEqual(h.all("PRAGMA foreign_key_check"), []); h.db.exec("ROLLBACK TO control; RELEASE control");
        for (const field of ["claim_id", "command_id", "immutable_request_digest"]) {
          await t.test(`${kind} embedded NUL in ${field}`, () => reject(h,
            () => insertClaim(h, { ...good, [field]: String(good[field]) + "\0suffix" }), /CHECK constraint failed/));
        }
        for (const [field, value] of [
          ["scope_id", h.scope + "\0suffix"], ["accepted_batch_id", h.batchId + "\0suffix"],
        ] as const) await t.test(`${kind} embedded NUL in ${field}`, () => reject(h,
          () => insertClaim(h, { ...good, [field]: value }), /scope claim birth authority is not exact/));
        for (const [label, delta, expected] of [
          ["null mode", { no_lifecycle_child_mode: null }, /CHECK constraint failed/],
          ["wrong mode", { no_lifecycle_child_mode: kind === "UP" ? "WAITING_FOR_MUTATIONS" : "ACTIVE_ENSURE" }, /CHECK constraint failed/],
          ["TEXT verifier", { lease_verifier: "x".repeat(32) }, /cannot store TEXT value/],
          ["short verifier", { lease_verifier: Buffer.alloc(31) }, /CHECK constraint failed/],
          ["wrong kind", { kind: kind === "UP" ? "DOWN" : "UP" }, /CHECK constraint failed/],
          ["born released", { state: "RELEASED", release_reason: "SUCCEEDED", released_at_ms: Date.now() }, /scope claim must begin running/],
        ] as const) await t.test(`${kind} ${label}`, () => reject(h, () => insertClaim(h, { ...good, ...delta }), expected));
        const rotate: Row = { rotate_operation_id: randomUUID(), rotate_step_ordinal: 1,
          rotate_scope_claim_id: good.claim_id!, rotate_scope_claim_epoch: 2, rotate_scope_id: h.scope,
          rotate_scope_claim_kind: "ROTATE", rotate_scope_claim_shape: "ROTATE_ACTIVE",
          rotate_immutable_request_digest: "a".repeat(64), rotate_child_kind: "SCOPE_CLAIM",
          rotate_child_authority_id: good.claim_id!, rotate_creator_executor_epoch: 1,
          rotate_creator_deployment_epoch: 1, rotate_immutable_child_digest: "b".repeat(64) };
        for (const [field, value] of Object.entries(rotate)) await t.test(`${kind} rejects only ${field}`, () =>
          reject(h, () => insertClaim(h, { ...good, [field]: value }), /CHECK constraint failed/));
      }
      for (const clock of ["-1", "0", NOW]) await t.test(`nonlive deadline ${clock}`, () => reject(h,
        () => insertClaim(h, noChild(h, "UP"), "INSERT", { created_at_ms: NOW, lease_deadline_at_ms: clock }),
        /scope claim birth authority is not exact/));
    } finally { h.db.close(); }
  });
  for (const shape of ["UP_FROM_IDLE", "DOWN_ACTIVE_DRAIN", "ROTATE_ACTIVE"] as const) {
    test(`${driver}: ${shape} actual committed graph preserves claim/child/batch/drain authority against replacements`, async t => {
      const h = shape === "UP_FROM_IDLE" ? await createFleetIntentGraphV12(t, driver) :
        shape === "DOWN_ACTIVE_DRAIN" ? await createFleetCaptureGraphV12(t, driver) :
          await createFleetRotateGraphForTestV12(t, driver);
      try {
        assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
        const running = h.all("SELECT claim_id,claim_shape FROM fleet_scope_command_claim WHERE state='RUNNING'");
        assert.equal(running.length, 1); assert.equal(running[0]!.claim_shape, shape);
        const claim = String(running[0]!.claim_id);
        reject(h, () => h.db.prepare("UPDATE fleet_scope_command_claim SET command_id=? WHERE claim_id=?").run(randomUUID(), claim), /identity is immutable/);
        reject(h, () => h.db.prepare("UPDATE OR REPLACE fleet_scope_command_claim SET command_id=? WHERE claim_id=?").run(randomUUID(), claim), /identity is immutable/);
        reject(h, () => h.db.prepare("DELETE FROM fleet_scope_command_claim WHERE claim_id=?").run(claim), /scope claim is retained/);
        reject(h, () => h.db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason=?,released_at_ms=${NOW} WHERE claim_id=?`)
          .run(shape === "ROTATE_ACTIVE" ? "SUCCEEDED" : "CHILD_TERMINAL", claim),
          shape === "ROTATE_ACTIVE" ? /rotate claim release lacks terminal operation/ : /linked lifecycle child is not terminal/);
        const tables = ["fleet_scope_command_claim", "fleet_scope_lifecycle_child_ref", "route_batches", "scope_drains"];
        for (const recursive of [1, 0]) {
          h.db.exec(`PRAGMA recursive_triggers=${recursive}`);
          for (const table of tables) {
            const names = columns(h, table).join(",");
            for (const row of h.all(`SELECT rowid,* FROM ${table} ORDER BY rowid`)) {
              const parentRunning = table === "fleet_scope_lifecycle_child_ref" && h.all(
                "SELECT state FROM fleet_scope_command_claim WHERE claim_id=?", [row.scope_claim_id!])[0]!.state === "RUNNING";
              // Preserve the exact earlier reason for historical rows; do not credit it as no-replace execution.
              const reason = table === "fleet_scope_command_claim" ? /scope claim replacement is forbidden/ :
                table === "fleet_scope_lifecycle_child_ref" ? parentRunning ? /scope lifecycle child replacement is forbidden/ : /lifecycle child parent claim is not running/ :
                  table === "route_batches" ? shape === "UP_FROM_IDLE" ? /batch occupied identity cannot be replaced/ : /Fleet batch requires a current exact claim/ :
                    /retirement occupied identity cannot be replaced/;
              for (const verb of ["REPLACE", "INSERT OR REPLACE"]) await t.test(`${table} row ${row.rowid} ${verb} recursive=${recursive}`, () =>
                reject(h, () => h.db.prepare(`${verb} INTO ${table} (${names}) SELECT ${names} FROM ${table} WHERE rowid=?`).run(row.rowid!), reason));
              if (recursive === 1 && (table === "fleet_scope_command_claim" || table === "fleet_scope_lifecycle_child_ref")) {
                const conflict = table === "fleet_scope_command_claim" ? "claim_id" : "scope_claim_id,scope_claim_epoch,child_ordinal";
                const assignment = table === "fleet_scope_command_claim" ? "command_id='" + randomUUID() + "'" : "created_at_ms=excluded.created_at_ms";
                await t.test(`${table} row ${row.rowid} UPSERT retains authority`, () => reject(h,
                  () => h.db.prepare(`INSERT INTO ${table} (${names}) SELECT ${names} FROM ${table} WHERE rowid=? ON CONFLICT(${conflict}) DO UPDATE SET ${assignment}`).run(row.rowid!), reason));
              }
            }
          }
          h.db.exec("PRAGMA recursive_triggers=ON");
        }
        if (shape !== "ROTATE_ACTIVE") {
          const table = shape === "UP_FROM_IDLE" ? "route_batches" : "scope_drains";
          reject(h, () => h.db.prepare(`UPDATE ${table} SET scope_claim_epoch=99 WHERE scope_claim_id=?`).run(claim), /claim link is immutable/);
          reject(h, () => h.db.prepare(`DELETE FROM ${table} WHERE scope_claim_id=?`).run(claim), /are retained/);
          reject(h, () => h.db.prepare("UPDATE OR REPLACE fleet_scope_lifecycle_child_ref SET created_at_ms=created_at_ms WHERE scope_claim_id=?").run(claim), /child ref is immutable/);
          reject(h, () => h.db.prepare("DELETE FROM fleet_scope_lifecycle_child_ref WHERE scope_claim_id=?").run(claim), /child ref is retained/);
          // Actual parents reject lowercase terminal states before they could authorize claim release.
          reject(h, () => h.db.prepare(`UPDATE ${table} SET state=? WHERE scope_claim_id=?`).run(table === "route_batches" ? "active" : "retired", claim),
            table === "route_batches" ? /Fleet selected preparation cannot lose its batch blocker/ : /scope drain cannot change after terminal state/);
        }
      } finally { h.db.close(); }
    });
  }
  test(`${driver}: explicit claim no-replace is necessary even when recursive delete triggers are disabled`, async t => {
    const h = await createFleetActiveGraphV12(t, driver);
    try {
      const claim = noChild(h, "UP"); transaction(h, () => { allocate(h, 2); insertClaim(h, claim); });
      h.db.exec("PRAGMA recursive_triggers=OFF");
      reject(h, () => insertClaim(h, claim, "INSERT OR REPLACE"), /scope claim replacement is forbidden/);
      // Sacrificial negative control only; never feeds another test or a complete-graph receipt.
      h.db.exec("DROP TRIGGER fleet_scope_command_claim_no_replace");
      insertClaim(h, claim, "INSERT OR REPLACE");
      assert.equal(h.all("SELECT count(*) AS n FROM fleet_scope_command_claim WHERE claim_id=?", [claim.claim_id!])[0]!.n, 1n);
      assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    } finally { h.db.close(); }
  });
}
