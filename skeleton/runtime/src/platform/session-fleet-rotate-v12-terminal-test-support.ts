/** Complete-graph terminal probes; raw SQL controls never claim trusted codec/API evidence. */
import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { TEST_NOW as NOW } from "./session-claim-purpose-v12-capture-test-support.ts";
import type { createFleetRotateGraphForTestV12 } from "./session-fleet-rotate-v12-test-support.ts";
type H = Awaited<ReturnType<typeof createFleetRotateGraphForTestV12>>;
type Status = "SUCCEEDED" | "FAILED";
export function probeRotateTerminalForTestV12(h: H, original: Buffer, state: Status, mode: string) {
  const { db, all, op, claim } = h;
  const tables = ["fleet_rotate_operation_key", "fleet_rotate_operation", "fleet_scope_command_claim", "fleet_rotate_child_ref",
    "fleet_scope_lifecycle_child_ref", "fleet_rotate_preflight_filesystem", "fleet_rotate_recovery", "route_scopes", "route_batches",
    "route_generations", "scope_drains", "route_retirements", "prepared_route_startups", "workspace_operations", "mutations",
    "platform_session_execution"];
  const queries = tables.map(table => {
    const wr = all("SELECT wr FROM pragma_table_list WHERE schema='main' AND name=?", [table])[0]!.wr === 1n;
    const order = wr ? all(`PRAGMA table_xinfo(${table})`).filter(r => Number(r.pk) > 0)
      .sort((a, b) => Number(a.pk) - Number(b.pk)).map(r => String(r.name)).join(",") : "rowid";
    return `SELECT ${wr ? "" : "rowid,"}* FROM ${table} ORDER BY ${order}`;
  });
  const snapshot = () => queries.map(sql => all(sql));
  const refuse = (run: () => unknown, expected: RegExp, label: string) => {
    const before = snapshot(); db.exec("BEGIN IMMEDIATE");
    assert.throws(() => { run(); db.exec("COMMIT"); }, expected, label);
    assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true, label);
    assert.deepEqual(snapshot(), before, label + ": no retained row changes");
    assert.deepEqual(all("PRAGMA foreign_key_check"), []); db.exec("ROLLBACK");
  };
  const finish = (bytes: Buffer | string, digest = createHash("sha256").update(bytes).digest("hex")) =>
    db.prepare(`UPDATE fleet_rotate_operation SET state=?,terminal_result_bytes=?,terminal_result_digest=?,completed_at_ms=${NOW} WHERE operation_id=?`)
      .run(state, bytes, digest, op);
  const valid = JSON.parse(original.toString()) as Record<string, unknown>;
  assert.equal(valid.schema_version, 2); assert.equal(valid.status, state);
  const encode = (change: Record<string, unknown>) => Buffer.from(JSON.stringify({ ...valid, ...change }));
  const faults: Array<[string, Buffer | string]> = [
    ["TEXT storage", original.toString()], ["malformed JSON", Buffer.from("{")],
    ["invalid UTF-8 JSON", Buffer.from([0xff])], ["array root", Buffer.from("[]")], ["null root", Buffer.from("null")],
    ["duplicate top-level key", Buffer.from(original.toString().replace("{", '{"schema_version":2,'))],
    ["extra top-level key", encode({ extra: true })],
    ...Object.keys(valid).map(key => ["missing " + key, Buffer.from(JSON.stringify(Object.fromEntries(Object.entries(valid).filter(([k]) => k !== key))))] as [string, Buffer]),
    ["old schema version", encode({ schema_version: 1 })], ["string schema version", encode({ schema_version: "2" })],
    ["wrong operation", encode({ operation_id: randomUUID() })], ["wrong request", encode({ request_digest: "f".repeat(64) })],
    ["wrong status", encode({ status: state === "SUCCEEDED" ? "FAILED" : "SUCCEEDED" })],
    ["wrong failure nullability", encode({ failure: state === "SUCCEEDED" ? {} : null })],
    ["scope array", encode({ scope: [] })], ["scope null", encode({ scope: null })],
    ["routes object", encode({ routes: {} })], ["routes text", encode({ routes: "not-json" })],
    ["route text", encode({ routes: ["not-json"] })], ["route null", encode({ routes: [null] })],
  ];
  const engineErrors: string[] = [], beforeFaults = snapshot();
  for (const [label, bytes] of faults) {
    try {
      refuse(() => finish(bytes),
        /rotate terminal result schema\/identity mismatch|rotate completion requires its current settled scope and child graph|cannot store TEXT value in BLOB column|illegal rotate terminal transition/,
        `${state}: ${label}`);
    } catch (error) {
      // Collect only the known parser-error contract violation, without hiding acceptance or
      // other assertion failures. Every failed statement must still preserve the intact graph.
      const actual = (error as { actual?: unknown }).actual;
      if (!(actual instanceof Error) || !/^malformed JSON$/.test(actual.message)) throw error;
      assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true);
      assert.deepEqual(snapshot(), beforeFaults); assert.deepEqual(all("PRAGMA foreign_key_check"), []);
      db.exec("ROLLBACK"); engineErrors.push(label + ": " + actual.message);
    }
  }
  assert.deepEqual(engineErrors, [], state + ": invalid result bytes must not leak JSON engine errors");
  refuse(() => db.prepare(`UPDATE fleet_scope_command_claim SET state='RELEASED',release_reason=?,released_at_ms=${NOW} WHERE claim_id=?`)
    .run(state, claim), /rotate claim release lacks terminal operation/, "raw terminal release lacks its operation");

  const bytes = mode === "noncanonical" ? Buffer.from(JSON.stringify(Object.fromEntries(Object.entries(valid).reverse()), null, 2) + "\n") : original;
  const digest = mode === "digest-only" ? "0".repeat(64) : createHash("sha256").update(bytes).digest("hex");
  if (mode === "noncanonical") { assert.notDeepEqual(bytes, original); assert.deepEqual(JSON.parse(bytes.toString()), valid); }
  if (mode === "digest-only") assert.notEqual(digest, createHash("sha256").update(bytes).digest("hex"));
  const before = snapshot();
  const after = () => {
    assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, false, "terminal statement actually committed");
    assert.deepEqual(all("PRAGMA foreign_key_check"), []);
    const operation = all("SELECT * FROM fleet_rotate_operation WHERE operation_id=?", [op])[0]!;
    const released = all("SELECT * FROM fleet_scope_command_claim WHERE claim_id=?", [claim])[0]!;
    assert.equal(operation.state, state); assert.deepEqual(Buffer.from(operation.terminal_result_bytes as Uint8Array), bytes);
    assert.equal(operation.terminal_result_digest, digest); assert.equal(released.state, "RELEASED");
    assert.equal(released.release_reason, state); assert.equal(released.released_at_ms, operation.completed_at_ms);
    const current = snapshot();
    for (let i = 0; i < tables.length; i++) if (!["fleet_rotate_operation", "fleet_scope_command_claim"].includes(tables[i]!))
      assert.deepEqual(current[i], before[i], tables[i] + ": terminalization changes no child or Session");
    refuse(() => db.prepare("UPDATE fleet_rotate_operation SET completed_at_ms=completed_at_ms WHERE operation_id=?").run(op),
      /terminal rotate operation is frozen/, "terminal operation no-op update is frozen");
    refuse(() => db.prepare("DELETE FROM fleet_rotate_operation WHERE operation_id=?").run(op), /rotate operation is retained/, "terminal operation retained");
    refuse(() => db.prepare("UPDATE fleet_scope_command_claim SET state='RUNNING',release_reason=NULL,released_at_ms=NULL WHERE claim_id=?").run(claim),
      /released scope claim is frozen/, "released claim cannot become live");
    const ordinal = Number(all("SELECT max(step_ordinal)+1 AS next FROM fleet_rotate_child_ref WHERE operation_id=?", [op])[0]!.next);
    const id = randomUUID(), stable = snapshot();
    db.exec("BEGIN IMMEDIATE");
    h.clockInsert("fleet_rotate_preflight_filesystem", { ...h.ownership(ordinal, "PREFLIGHT_FILESYSTEM", id), preflight_id: id,
      deployment_binding_digest: h.binding.binding_digest!, canonical_roots_and_projections_json: '{"root":"/test/late"}',
      immutable_input_digest: "e".repeat(64), state: "INTENDED", created_at_ms: 0 }, { created_at_ms: NOW });
    // The complete concrete proposal exists. The sole missing edge is its new X, not a fake parent.
    const pending = all("PRAGMA foreign_key_check");
    assert.equal(pending.length, 1); assert.equal(pending[0]!.table, "fleet_rotate_preflight_filesystem");
    assert.equal(pending[0]!.parent, "fleet_rotate_child_ref");
    assert.throws(() => { h.ref(ordinal, "PREFLIGHT_FILESYSTEM", id); db.exec("COMMIT"); }, /rotate child parent is not running/);
    assert.equal("isTransaction" in db ? db.isTransaction : db.inTransaction, true);
    assert.deepEqual(all("PRAGMA foreign_key_check"), pending); db.exec("ROLLBACK");
    assert.deepEqual(snapshot(), stable);
  };
  return { bytes, digest, after, faults: faults.length };
}
