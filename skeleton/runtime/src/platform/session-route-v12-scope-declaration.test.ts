/** Declaration/expression evidence only; complete-parent INSERT/COMMIT proof is separate. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

const columns = ["scope_id", "scope_kind", "org_id", "agent_id", "session_id", "epoch", "state",
  "current_batch_id", "next_command_claim_epoch", "created_at_ms", "updated_at_ms"] as const;
type Value = null | string | number | bigint;
type Scope = Record<typeof columns[number], Value>;
const fleet: Scope = { scope_id: "a".repeat(32), scope_kind: "FLEET", org_id: null, agent_id: null,
  session_id: null, epoch: 0, state: "IDLE", current_batch_id: null,
  next_command_claim_epoch: 1, created_at_ms: 1, updated_at_ms: 1 };
function local(org: string, agent: string, session: string): Scope {
  const hex = (s: string) => Buffer.from(s, "utf8").toString("hex").toUpperCase();
  return { ...fleet, scope_id: `session-lazy:${hex(org)}:${hex(agent)}:${hex(session)}`,
    scope_kind: "SESSION_LAZY", org_id: org, agent_id: agent, session_id: session };
}
const table = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === "route_scopes")!;
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6;
    let depth = 0;
    let quoted = false;
    let end = from;
    for (; end < sql.length; end++) {
      const c = sql[end];
      if (c === "'") {
        if (quoted && sql[end + 1] === "'") { end++; continue; }
        quoted = !quoted;
      } else if (!quoted) {
        if (c === "(") depth++;
        else if (c === ")" && --depth === 0) break;
      }
    }
    assert.ok(end < sql.length, "complete balanced CHECK expression");
    result.push(sql.slice(from, end + 1));
    start = end + 1;
  }
  return result;
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; " +
      "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF");
    for (const o of SESSION_ROUTE_V12_SCHEMA_OBJECTS) db.exec(o.sql);
    return db;
  }
  test(`${driver}: scope is STRICT rowid, explicit identities and exact owner keys`, () => {
    const db = open();
    try {
      const info = db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name='route_scopes'").get();
      assert.deepEqual({ ...info as object }, { wr: 0, strict: 1 });
      const shape = db.prepare("SELECT name,type,[notnull],dflt_value,hidden FROM pragma_table_xinfo('route_scopes') ORDER BY cid")
        .all() as Array<{ name: string; type: string; notnull: number; dflt_value: unknown; hidden: number }>;
      assert.deepEqual(shape.map(row => row.name), [...columns, "published_batch_id"]);
      assert.deepEqual(shape.filter(row => row.hidden !== 0).map(row => [row.name,row.hidden]), [["published_batch_id",2]]);
      assert.ok(shape.every(row => row.dflt_value === null));
      assert.equal(shape.find(row => row.name === "scope_id")!.notnull, 1);
      const indexes = db.prepare("SELECT name,partial FROM pragma_index_list('route_scopes') WHERE [unique]=1")
        .all() as Array<{ name: string; partial: number }>;
      const keys = indexes.map(index => ({ partial: index.partial,
        columns: (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno")
          .all(index.name) as Array<{ name: string; coll: string }>).map(column => {
            assert.equal(column.coll, "BINARY"); return column.name;
          }) }));
      for (const key of [["scope_id"], ["scope_id", "scope_kind"],
        ["scope_id", "scope_kind", "org_id", "agent_id", "session_id"], ["scope_id", "epoch", "published_batch_id"],
        ["scope_id", "epoch", "current_batch_id"]]) {
        assert.equal(keys.filter(k => k.partial === 0 && JSON.stringify(k.columns) === JSON.stringify(key)).length, 1);
      }
      assert.deepEqual(keys.filter(k => k.partial === 1), [{ partial: 1, columns: ["org_id", "agent_id", "session_id"] }]);
      assert.equal(indexes.length, 6);
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as { n: number }).n, 0);
    } finally { db.close(); }
  });
  test(`${driver}: scope Session parent and future exact batch have ordered FK signatures`, () => {
    const db = open();
    try {
      for (const [parent, from, to] of [
        ["platform_session_execution", ["org_id", "agent_id", "session_id"], ["org_id", "agent_id", "session_id"]],
        ["route_batches", ["scope_id", "scope_kind", "epoch", "current_batch_id"],
          ["scope_id", "scope_kind", "scope_epoch", "batch_id"]],
      ] as const) {
        const rows = db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_scopes') WHERE [table]=? ORDER BY seq")
          .all(parent) as Array<{ from: string; to: string }>;
        assert.deepEqual(rows.map(row => row.from), from);
        assert.deepEqual(rows.map(row => row.to), to);
      }
      assert.match(table.sql, /REFERENCES route_batches\(scope_id, scope_kind, scope_epoch, batch_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    } finally { db.close(); }
  });
  test(`${driver}: exact CHECK expressions close all Session-null arms and byte-framed scope ids`, () => {
    const db = open();
    try {
      const expressions = checks(table.sql);
      assert.equal(expressions.length, 9);
      const accepted = (scope: Scope) => {
        const row = db.prepare(`WITH proposed(${columns.join(",")}) AS (VALUES (${columns.map(() => "?").join(",")}))
          SELECT ${expressions.map((sql, i) => `((${sql}) IS NOT 0) AS c${i}`).join(",")} FROM proposed`)
          .get(...columns.map(column => scope[column])) as Record<string, number>;
        return Object.values(row).every(value => value === 1);
      };
      assert.ok(accepted(fleet));
      const session = local("org:é", "agt_aaaaaaaaaaaaaaaaaaaaaa", "ses_aaaaaaaaaaaaaaaaaaaaaa");
      assert.ok(accepted(session));
      for (let mask = 0; mask < 8; mask++) {
        const tuple = { org_id: mask & 1 ? session.org_id : null,
          agent_id: mask & 2 ? session.agent_id : null, session_id: mask & 4 ? session.session_id : null };
        assert.equal(accepted({ ...fleet, ...tuple }), mask === 0);
        assert.equal(accepted({ ...session, ...tuple }), mask === 7);
      }
      for (const delta of [{ scope_id: "a".repeat(32) }, { scope_id: session.scope_id + ":" },
        { scope_kind: "session_lazy" }, { next_command_claim_epoch: 2 }, { next_command_claim_epoch: 0 },
        { state: "ACTIVE", current_batch_id: null }, { state: "IDLE", current_batch_id: "batch" }]) {
        assert.equal(accepted({ ...session, ...delta }), false);
      }
      const variants = [local("a:b", "c", "d"), local("a", "b:c", "d"), local("a", "b", "c:d"),
        local("é", "a", "b"), local("e\u0301", "a", "b")];
      assert.equal(new Set(variants.map(row => row.scope_id)).size, variants.length);
      // Scalar local checks intentionally do not assert Session-id representation inherited through the FK.
      for (const scope of variants) assert.ok(accepted(scope));
    } finally { db.close(); }
  });
  test(`${driver}: exact state/epoch guard expression rejects skips, reused epochs and pointer rewrites`, async t => {
    // Resolve every unshadowed relation against the complete real composition. These CTE
    // vectors remain expression evidence, not physical-parent or terminal-COMMIT proof.
    const { db } = await createRealSessionGraphV12(t, driver);
    try {
      const sql = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === "route_scopes_state_epoch_exact")!.sql;
      const condition = sql.slice(sql.indexOf("WHEN ") + 5, sql.lastIndexOf("\nBEGIN"));
      const rejected = (old: Scope, next: Scope) => {
        const params = columns.map(() => "?").join(",");
        const row = db.prepare(`WITH old(${columns.join(",")}) AS (VALUES (${params})),
          new(${columns.join(",")}) AS (VALUES (${params})) SELECT (${condition}) AS rejected FROM old,new`)
          .get(...columns.map(column => old[column]), ...columns.map(column => next[column])) as { rejected: number };
        return row.rejected;
      };
      const preparing = { ...fleet, state: "PREPARING", epoch: 1, current_batch_id: "batch" };
      const active = { ...preparing, state: "ACTIVE" };
      assert.equal(rejected(fleet, preparing), 0);
      assert.equal(rejected(preparing, active), 0);
      assert.equal(rejected(active, { ...active, state: "DRAINING" }), 0);
      for (const state of ["PREPARING", "ACTIVE", "DRAINING"]) {
        assert.equal(rejected({ ...preparing, state }, { ...fleet, epoch: 2 }), 0);
        assert.equal(rejected({ ...preparing, state }, { ...fleet, epoch: 1 }), 1);
      }
      assert.equal(rejected(fleet, { ...preparing, epoch: 2 }), 1);
      assert.equal(rejected(fleet, active), 1);
      assert.equal(rejected(active, { ...active, current_batch_id: "other" }), 1);
      assert.equal(rejected({ ...fleet, epoch: 9223372036854775807n },
        { ...preparing, epoch: 9223372036854775807n }), 1);
    } finally { db.close(); }
  });
}
