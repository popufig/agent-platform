/** Actual complete Fleet/Session owners and native COMMIT checks; no fixture-parent shortcuts. */
import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { createFleetRotateGraphForTestV12, type RotateOperationBirthProbeV12 } from "./platform/session-fleet-rotate-v12-test-support.ts";
import { TEST_NOW as NOW } from "./platform/session-claim-purpose-v12-capture-test-support.ts";
type H = Pick<Parameters<RotateOperationBirthProbeV12>[0], "db" | "all">;
type Row = Record<string, string | number | bigint | Uint8Array | null>;
const watched = [
  ["fleet_rotate_operation_key", "operation_id"], ["fleet_rotate_operation", "operation_id"],
  ["fleet_scope_command_claim", "claim_id"], ["fleet_rotate_child_ref", "operation_id,step_ordinal"],
  ["fleet_rotate_preflight_filesystem", "preflight_id"], ["fleet_rotate_recovery", "recovery_operation_id"],
  ["route_scopes", "scope_id"], ["route_batches", "batch_id"], ["scope_drains", "drain_id"],
  ["route_generations", "route_id"], ["mutations", "mutation_storage_row_id"],
  ["platform_session_execution", "org_id,agent_id,session_id"],
] as const;
function snapshot(h: H) { return watched.map(([table, order]) => [table, h.all(`SELECT * FROM ${table} ORDER BY ${order}`)]); }
function reject(h: H, run: () => unknown, expected: RegExp, label = "statement refusal") {
  const before = snapshot(h), changes = h.all("SELECT total_changes() AS n");
  assert.throws(run, expected, label);
  assert.deepEqual(snapshot(h), before, label + ": unchanged rows");
  assert.deepEqual(h.all("SELECT total_changes() AS n"), changes, label + ": zero writes");
}
function insert(h: H, table: string, row: Readonly<Row>, clocks: Record<string, string> = {}) {
  const keys = Object.keys(row);
  h.db.prepare(`INSERT INTO ${table} (${keys.join(",")}) VALUES (${keys.map(k => clocks[k] ?? "?").join(",")})`)
    .run(...keys.filter(k => !clocks[k]).map(k => row[k]!));
}
function operation(h: H, row: Readonly<Row>, literalClock?: string) {
  const clocks: Record<string, string> = { created_at_ms: NOW, executor_lease_deadline_at_ms: NOW + "+60000" };
  if (literalClock) delete clocks[literalClock];
  insert(h, "fleet_rotate_operation", row, clocks);
}
function claim(h: H, row: Readonly<Row>) {
  insert(h, "fleet_scope_command_claim", row, { created_at_ms: NOW,
    lease_deadline_at_ms: `(SELECT executor_lease_deadline_at_ms FROM fleet_rotate_operation WHERE operation_id='${row.command_id}')` });
}
function claimRef(row: Readonly<Row>): Row {
  return { operation_id: row.command_id!, scope_claim_id: row.claim_id!, scope_claim_epoch: row.claim_epoch!,
    scope_id: row.scope_id!, scope_claim_kind: "ROTATE", scope_claim_shape: "ROTATE_ACTIVE", step_ordinal: 1,
    child_kind: "SCOPE_CLAIM", child_authority_id: row.claim_id!, lifecycle_ref_authority_id: null,
    creator_executor_epoch: 1, creator_deployment_epoch: 1, immutable_request_digest: row.immutable_request_digest!,
    immutable_child_digest: row.rotate_immutable_child_digest!, created_at_ms: 0 };
}
function ref(h: H, row: Readonly<Row>) { insert(h, "fleet_rotate_child_ref", row, { created_at_ms: NOW }); }
function savepoint(h: H, work: () => void) {
  const before = snapshot(h);
  h.db.exec("SAVEPOINT real_prefix");
  try { work(); } finally { h.db.exec("ROLLBACK TO real_prefix; RELEASE real_prefix"); }
  assert.deepEqual(snapshot(h), before);
}
function rollback(h: H) {
  if ("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec("ROLLBACK");
}
function intact(h: H) { assert.deepEqual(h.all("PRAGMA foreign_key_check"), []); }
const verifierMutants = [null, "x".repeat(32), Buffer.alloc(0), Buffer.alloc(31), Buffer.alloc(33)] as const;

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: complete operation birth rejects malformed fields and proves actual missing-claim COMMIT`, async t => {
    let checked = 0;
    const h = await createFleetRotateGraphForTestV12(t, driver, undefined, (base, row) => {
      const fields: Array<[string, Row[string]]> = [
        ["operation_id", "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA"], ["operation_id", "malformed"],
        ["operation_id", String(row.operation_id) + "\0suffix"], ["scope_id", String(row.scope_id) + "\0suffix"],
        ["immutable_request_digest", String(row.immutable_request_digest) + "\0suffix"],
        ["deployment_binding_digest", String(row.deployment_binding_digest) + "\0suffix"],
        ["service_principal_id", ""], ["trace_id", ""], ["reason", ""],
        ["expected_scope_state", "IDLE"], ["expected_scope_epoch", -1], ["expected_old_batch_id", "not-a-uuid"],
        ["scope_claim_epoch", 0], ["scope_claim_kind", "UP"], ["scope_claim_shape", "UP_ENSURE"],
        ["scope_claim_ref_ordinal", 2], ["scope_claim_ref_kind", "DRAIN"], ["scope_claim_ref_authority_id", randomUUID()],
        ["created_deployment_epoch", 0], ["executor_deployment_epoch", 0], ["deployment_binding_publication_epoch", 0],
        ["executor_epoch", 0], ["executor_lease_owner_id", ""],
        ["created_at_ms", -1], ["executor_lease_deadline_at_ms", -1],
        ["ordered_desired_fleet_bytes", Buffer.alloc(0)], ["ordered_desired_fleet_bytes", Buffer.alloc(8388609)],
        ...verifierMutants.map(v => ["executor_lease_verifier", v] as [string, Row[string]]),
      ];
      for (const [field, value] of fields) {
        reject(base, () => operation(base, { ...row, [field]: value }, field),
          /CHECK constraint failed|NOT NULL constraint failed|cannot store TEXT value in BLOB column/, field);
        checked++;
      }
      for (const state of ["SUCCEEDED", "FAILED"]) {
        reject(base, () => operation(base, { ...row, state }), /rotate operation must start running/, state); checked++;
      }
      reject(base, () => insert(base, "fleet_rotate_operation_key", { operation_id: randomUUID() + "\0suffix", created_at_ms: 0 }),
        /CHECK constraint failed/, "key NUL"); checked++;
      const before = base.all("PRAGMA foreign_key_check");
      assert.deepEqual(before.map(r => [r.table, r.parent]), [["fleet_rotate_operation_key", "fleet_rotate_operation"]]);
      assert.throws(() => base.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
      savepoint(base, () => {
        operation(base, row);
        const pending = base.all("PRAGMA foreign_key_check");
        assert.equal(pending.length, 3);
        assert.ok(pending.every(r => r.table === "fleet_rotate_operation"));
        assert.deepEqual([...new Set(pending.map(r => r.parent))].sort(), ["fleet_rotate_child_ref", "fleet_scope_command_claim"]);
        assert.throws(() => base.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
      });
      // Length-only SQL boundary, not canonical-request or complete-COMMIT credit.
      savepoint(base, () => {
        const bytes = Buffer.concat([Buffer.from(row.ordered_desired_fleet_bytes as Uint8Array),
          Buffer.alloc(8388608 - (row.ordered_desired_fleet_bytes as Uint8Array).length, 0x20)]);
        assert.equal(bytes.length, 8388608);
        assert.deepEqual(JSON.parse(bytes.toString()), JSON.parse(Buffer.from(row.ordered_desired_fleet_bytes as Uint8Array).toString()));
        operation(base, { ...row, ordered_desired_fleet_bytes: bytes });
        assert.equal(base.all("SELECT length(ordered_desired_fleet_bytes) AS n FROM fleet_rotate_operation WHERE operation_id=?", [row.operation_id!])[0]!.n, 8388608n);
        assert.throws(() => base.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
      });
    });
    try {
      assert.equal(checked, 35); intact(h);
      assert.deepEqual(h.all("SELECT child_kind FROM fleet_rotate_child_ref WHERE operation_id=? ORDER BY step_ordinal", [h.op]).map(r => r.child_kind),
        ["SCOPE_CLAIM", "PREFLIGHT_FILESYSTEM"]);
      const stored = h.all("SELECT typeof(executor_lease_verifier) AS t,length(executor_lease_verifier) AS n FROM fleet_rotate_operation WHERE operation_id=?", [h.op])[0]!;
      assert.equal(stored.t, "blob"); assert.equal(stored.n, 32n);
    } finally { h.db.close(); }
  });
  test(`${driver}: exact 8 MiB ordered request SQL boundary commits with all real owners`, async t => {
    const h=await createFleetRotateGraphForTestV12(t,driver,undefined,undefined,8388608);
    try {
      assert.equal("isTransaction" in h.db?h.db.isTransaction:h.db.inTransaction,false);
      assert.equal(h.bytes.length,8388608);
      assert.equal(h.all("SELECT length(ordered_desired_fleet_bytes) AS n FROM fleet_rotate_operation WHERE operation_id=?",[h.op])[0]!.n,8388608n);
      assert.equal(h.all("SELECT count(*) AS n FROM fleet_rotate_child_ref WHERE operation_id=?",[h.op])[0]!.n,2n);
      intact(h);
      // Whitespace padding proves only the SQL storage limit, not trusted canonical-codec acceptance.
    }finally{h.db.close();}
  });
  test(`${driver}: claim/X birth requires distinct exact BLOB verifiers and complete deferred cycle`, async t => {
    let reached = false;
    const h = await createFleetRotateGraphForTestV12(t, driver, (base, row) => {
      const x = claimRef(row);
      reject(base, () => ref(base, x), /rotate concrete child missing or mismatched/, "ref before concrete claim");
      for (const value of verifierMutants) reject(base, () => claim(base, { ...row, lease_verifier: value }),
        /CHECK constraint failed|NOT NULL constraint failed|cannot store TEXT value in BLOB column/, "claim verifier");
      for (const equal of [false, true]) savepoint(base, () => {
        const verifier = base.all("SELECT executor_lease_verifier FROM fleet_rotate_operation WHERE operation_id=?", [row.command_id!])[0]!.executor_lease_verifier!;
        claim(base, { ...row, lease_verifier: equal ? verifier : row.lease_verifier! });
        if (equal) reject(base, () => ref(base, x), /rotate child parent is not running/, "equal independent verifiers");
        const pending = base.all("PRAGMA foreign_key_check");
        assert.ok(pending.length >= 2);
        assert.ok(pending.every(r => r.parent === "fleet_rotate_child_ref"));
        assert.throws(() => base.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
      });
      reached = true;
    });
    try { assert.equal(reached, true); intact(h); }
    finally { h.db.close(); }
  });
  for (const mode of ["operation-first", "claim-first", "operation-only", "claim-only", "different-deadlines"] as const) {
    test(`${driver}: actual live paired lease renewal ${mode}`, async t => {
      const h = await createFleetRotateGraphForTestV12(t, driver);
      try {
        const before = snapshot(h), previous = h.all("SELECT executor_lease_deadline_at_ms AS deadline FROM fleet_rotate_operation WHERE operation_id=?", [h.op])[0]!.deadline as bigint;
        const deadline = previous + 10000n;
        h.db.exec("BEGIN IMMEDIATE");
        const renewOperation = () => h.db.prepare("UPDATE fleet_rotate_operation SET executor_lease_deadline_at_ms=? WHERE operation_id=?").run(deadline, h.op);
        const renewClaim = () => h.db.prepare("UPDATE fleet_scope_command_claim SET lease_deadline_at_ms=? WHERE claim_id=?").run(mode === "different-deadlines" ? deadline + 1n : deadline, h.claim);
        if (mode === "claim-first") { renewClaim(); renewOperation(); }
        else { if (mode !== "claim-only") renewOperation(); if (mode !== "operation-only") renewClaim(); }
        if (mode === "operation-first" || mode === "claim-first") {
          intact(h); h.db.exec("COMMIT");
          const pair = h.all("SELECT o.executor_lease_deadline_at_ms AS o,c.lease_deadline_at_ms AS c FROM fleet_rotate_operation o JOIN fleet_scope_command_claim c ON c.claim_id=o.scope_claim_id WHERE o.operation_id=?", [h.op])[0]!;
          assert.equal(pair.o, deadline); assert.equal(pair.c, deadline);
        } else {
          const pending = h.all("PRAGMA foreign_key_check");
          assert.ok(pending.some(r => r.table === "fleet_rotate_operation" && r.parent === "fleet_scope_command_claim"));
          assert.ok(pending.some(r => r.table === "fleet_scope_command_claim" && r.parent === "fleet_rotate_operation"));
          assert.throws(() => h.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
          h.db.exec("ROLLBACK"); assert.deepEqual(snapshot(h), before);
        }
        intact(h);
      } finally { rollback(h); h.db.close(); }
    });
  }
  test(`${driver}: actual preflight births, ref ordering, exact input and retained immutable history`, async t => {
    const h = await createFleetRotateGraphForTestV12(t, driver);
    try {
      const original = h.all("SELECT * FROM fleet_rotate_preflight_filesystem WHERE preflight_id=?", [h.preflight])[0]!;
      const id = randomUUID(), row: Row = { ...original, ...h.ownership(3, "PREFLIGHT_FILESYSTEM", id), preflight_id: id };
      const x: Row = { ...h.all("SELECT * FROM fleet_rotate_child_ref WHERE operation_id=? AND step_ordinal=2", [h.op])[0]!,
        step_ordinal: 3, child_authority_id: id };
      reject(h, () => ref(h, x), /rotate concrete child missing or mismatched/, "ref before preflight");
      for (const [field, value, expected] of [
        ["state", "VERIFIED", /rotate preflight must start intended/],
        ["state", "FAILED", /rotate preflight must start intended/],
        ["rotate_child_kind", "DRAIN", /CHECK constraint failed/],
        ["rotate_child_authority_id", randomUUID(), /CHECK constraint failed/],
        ["rotate_creator_executor_epoch", null, /NOT NULL constraint failed/],
        ["preflight_id", id + "\0suffix", /CHECK constraint failed/],
        ["rotate_immutable_child_digest", "e".repeat(64) + "\0suffix", /CHECK constraint failed/],
      ] as const) reject(h, () => insert(h, "fleet_rotate_preflight_filesystem", { ...row, [field]: value }, { created_at_ms: NOW }), expected, field);
      for (const wrongBinding of [false, true]) {
        const before = snapshot(h); h.db.exec("BEGIN IMMEDIATE");
        insert(h, "fleet_rotate_preflight_filesystem", { ...row,
          deployment_binding_digest: wrongBinding ? "sha256:" + "a".repeat(64) : row.deployment_binding_digest! }, { created_at_ms: NOW });
        if (wrongBinding) reject(h, () => ref(h, x), /rotate child parent is not running/, "preflight binding identity");
        const pending = h.all("PRAGMA foreign_key_check");
        assert.equal(pending.length, 1); assert.equal(pending[0]!.table, "fleet_rotate_preflight_filesystem");
        assert.equal(pending[0]!.parent, "fleet_rotate_child_ref");
        assert.throws(() => h.db.exec("COMMIT"), /FOREIGN KEY constraint failed/);
        h.db.exec("ROLLBACK"); assert.deepEqual(snapshot(h), before);
      }
      h.db.exec("BEGIN IMMEDIATE"); insert(h, "fleet_rotate_preflight_filesystem", row, { created_at_ms: NOW });
      reject(h, () => insert(h, "fleet_rotate_child_ref", { ...x, created_at_ms: null }), /NOT NULL constraint failed/, "child timestamp");
      for (const field of ["child_authority_id", "immutable_child_digest"]) {
        reject(h, () => ref(h, { ...x, [field]: String(x[field]) + "\0suffix" }),
          /rotate concrete child missing or mismatched/, "malformed child tuple is rejected by its real concrete parent");
      }
      ref(h, x); intact(h); h.db.exec("COMMIT");
      reject(h, () => ref(h, x), /rotate child ordinal must increase/, "retained ordinal cannot repeat");
      for (const field of Object.keys(h.ownership(3, "PREFLIGHT_FILESYSTEM", id))) {
        const value = row[field];
        const replacement = typeof value === "number" || typeof value === "bigint" ? Number(value) + 1 : String(value) + "changed";
        reject(h, () => h.db.prepare(`UPDATE fleet_rotate_preflight_filesystem SET ${field}=?,state='VERIFIED',completed_at_ms=${NOW} WHERE preflight_id=?`).run(replacement, id),
          /rotate preflight ownership is immutable/, field);
      }
      for (const field of ["preflight_id", "deployment_binding_digest", "canonical_roots_and_projections_json", "immutable_input_digest", "created_at_ms"]) {
        const replacement = field === "created_at_ms" ? Number(h.all("SELECT created_at_ms FROM fleet_rotate_preflight_filesystem WHERE preflight_id=?", [id])[0]!.created_at_ms) + 1 :
          field === "preflight_id" ? randomUUID() : field === "deployment_binding_digest" ? "sha256:" + "b".repeat(64) :
            field === "immutable_input_digest" ? "b".repeat(64) : '{"changed":true}';
        reject(h, () => h.db.prepare(`UPDATE fleet_rotate_preflight_filesystem SET ${field}=?,state='VERIFIED',completed_at_ms=${NOW} WHERE preflight_id=?`).run(replacement, id),
          /illegal rotate preflight transition/, field);
      }
      reject(h, () => h.db.prepare("DELETE FROM fleet_rotate_preflight_filesystem WHERE preflight_id=?").run(id), /rotate preflight is retained/);
      h.db.prepare(`UPDATE fleet_rotate_preflight_filesystem SET state='VERIFIED',completed_at_ms=${NOW} WHERE preflight_id=?`).run(id);
      reject(h, () => h.db.prepare(`UPDATE fleet_rotate_preflight_filesystem SET state='FAILED',completed_at_ms=${NOW} WHERE preflight_id=?`).run(id), /illegal rotate preflight transition/);
      reject(h, () => h.db.prepare("UPDATE fleet_rotate_child_ref SET created_at_ms=created_at_ms WHERE operation_id=?").run(h.op), /rotate child ref is immutable/);
      reject(h, () => h.db.prepare("DELETE FROM fleet_rotate_child_ref WHERE operation_id=?").run(h.op), /rotate child ref is retained/);
      intact(h);
    } finally { rollback(h); h.db.close(); }
  });
  for (const [table, idColumn, changedColumn] of [
    ["fleet_rotate_operation_key", "operation_id", "created_at_ms"],
    ["fleet_rotate_operation", "operation_id", "reason"],
    ["fleet_rotate_preflight_filesystem", "preflight_id", "canonical_roots_and_projections_json"],
  ] as const) for (const recursive of [0, 1]) for (const syntax of ["REPLACE", "INSERT OR REPLACE"]) {
    test(`${driver}: retained ${table} rejects ${syntax}, recursive_triggers=${recursive}`, async t => {
      const h = await createFleetRotateGraphForTestV12(t, driver);
      try {
        intact(h);
        const id = table === "fleet_rotate_preflight_filesystem" ? h.preflight : h.op;
        const row = h.all(`SELECT * FROM ${table} WHERE ${idColumn}=?`, [id])[0]!;
        const columns = h.all(`PRAGMA table_xinfo(${table})`).filter(c => c.hidden === 0n).map(c => String(c.name));
        const replacement: Row = { ...row, [changedColumn]: changedColumn === "created_at_ms" ? Number(row.created_at_ms) + 1 :
          changedColumn === "reason" ? "rewritten retained attribution" : '{"rewritten":true}' };
        const before = snapshot(h);
        h.db.exec(`PRAGMA recursive_triggers=${recursive}; BEGIN IMMEDIATE`);
        assert.throws(() => {
          h.db.prepare(`${syntax} INTO ${table} (${columns.join(",")}) VALUES (${columns.map(() => "?").join(",")})`)
            .run(...columns.map(c => replacement[c]!));
          h.db.exec("COMMIT");
        }, recursive === 0 ? /rotate (operation key|operation|preflight) replacement is forbidden/ :
          /rotate (operation key|operation|preflight) (replacement is forbidden|is retained)/);
        rollback(h); assert.deepEqual(snapshot(h), before); intact(h);
      } finally { rollback(h); h.db.close(); }
    });
  }
  for (const table of ["fleet_rotate_operation", "fleet_rotate_preflight_filesystem"] as const) {
    test(`${driver}: ${table} physical rowid cannot be rewritten during an otherwise legal update`, async t => {
      const h = await createFleetRotateGraphForTestV12(t, driver);
      try {
        const before = snapshot(h);
        h.db.exec("BEGIN IMMEDIATE");
        assert.throws(() => {
          h.db.exec(table === "fleet_rotate_operation" ?
            "UPDATE fleet_rotate_operation SET rowid=rowid+100000" :
            `UPDATE fleet_rotate_preflight_filesystem SET rowid=rowid+100000,state='VERIFIED',completed_at_ms=${NOW}`);
          h.db.exec("COMMIT");
        }, table === "fleet_rotate_operation" ? /rotate operation identity is immutable/ : /illegal rotate preflight transition/);
        rollback(h); assert.deepEqual(snapshot(h), before); intact(h);
      } finally { rollback(h); h.db.close(); }
    });
  }
  test(`${driver}: independent rowid/claim conflicts, UPSERT and UPDATE OR REPLACE cannot rewrite core history`, async t => {
    const h = await createFleetRotateGraphForTestV12(t, driver);
    try {
      h.db.exec("PRAGMA recursive_triggers=OFF");
      for (const [table, idColumn, changedColumn] of [
        ["fleet_rotate_operation_key", "operation_id", "created_at_ms"],
        ["fleet_rotate_operation", "operation_id", "reason"],
        ["fleet_rotate_preflight_filesystem", "preflight_id", "canonical_roots_and_projections_json"],
      ] as const) {
        const id = table === "fleet_rotate_preflight_filesystem" ? h.preflight : h.op;
        const row = h.all(`SELECT * FROM ${table} WHERE ${idColumn}=?`, [id])[0]!;
        const rowid = h.all(`SELECT rowid AS physical_id FROM ${table} WHERE ${idColumn}=?`, [id])[0]!.physical_id!;
        const columns = h.all(`PRAGMA table_xinfo(${table})`).filter(c => c.hidden === 0n).map(c => String(c.name));
        const replacement: Row = { ...row, [idColumn]: randomUUID() };
        if (table === "fleet_rotate_preflight_filesystem") replacement.rotate_child_authority_id = replacement.preflight_id!;
        if (table === "fleet_rotate_operation") {
          replacement.scope_claim_id = randomUUID();
          replacement.scope_claim_ref_authority_id = replacement.scope_claim_id;
        }
        reject(h, () => h.db.prepare(`INSERT OR REPLACE INTO ${table} (rowid,${columns.join(",")}) VALUES (?,${columns.map(() => "?").join(",")})`)
          .run(rowid, ...columns.map(c => replacement[c]!)), /replacement is forbidden/, table + ": independent rowid conflict");
        if (table === "fleet_rotate_operation") {
          const claimConflict: Row = { ...replacement, scope_claim_id: row.scope_claim_id!, scope_claim_ref_authority_id: row.scope_claim_id! };
          reject(h, () => insert(h, table, Object.fromEntries(columns.map(c => [c, claimConflict[c]!]))),
            /rotate operation replacement is forbidden/, "independent scope_claim_id UNIQUE conflict");
        }
        reject(h, () => h.db.prepare(`INSERT INTO ${table} (${columns.join(",")}) VALUES (${columns.map(() => "?").join(",")})
          ON CONFLICT(${idColumn}) DO UPDATE SET ${changedColumn}=excluded.${changedColumn}`)
          .run(...columns.map(c => row[c]!)), /replacement is forbidden/, table + ": UPSERT");
        reject(h, () => h.db.prepare(`UPDATE OR REPLACE ${table} SET ${idColumn}=? WHERE ${idColumn}=?`).run(randomUUID(), id),
          table === "fleet_rotate_operation_key" ? /rotate operation key is immutable/ : table === "fleet_rotate_operation" ?
            /rotate operation identity is immutable/ : /illegal rotate preflight transition/, table + ": UPDATE OR REPLACE");
        assert.equal(h.all(`SELECT rowid AS physical_id FROM ${table} WHERE ${idColumn}=?`, [id])[0]!.physical_id, rowid);
      }
      intact(h);
    } finally { h.db.close(); }
  });
}
