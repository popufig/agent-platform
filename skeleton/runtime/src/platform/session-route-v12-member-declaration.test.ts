/** Isolated declaration evidence, not real-parent transactions or final Stage-4 RED/GREEN. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";

const S = ["org_id", "agent_id", "session_id"];
const C = ["config_version", "configuration_digest", "resolved_bundle_digest"];
const batchPrefix = [...S, "scope_kind", "scope_id", "scope_epoch", "batch_kind", "batch_id", "declared_member_count"];
const memberPrefix = [...S, "scope_kind", "scope_id", "scope_epoch", "batch_kind", "batch_id", "batch_member_ordinal",
  "route_id", "generation", "sandbox_instance_id", ...C, "deployment_epoch"];
const X = ["rotate_operation_id", "rotate_step_ordinal", "rotate_scope_claim_id", "rotate_scope_claim_epoch",
  "rotate_scope_id", "rotate_scope_claim_kind", "rotate_scope_claim_shape", "rotate_immutable_request_digest",
  "rotate_child_kind", "rotate_child_authority_id", "rotate_creator_executor_epoch", "rotate_creator_deployment_epoch",
  "rotate_immutable_child_digest"];
const Xparent = ["operation_id", "scope_claim_id", "scope_claim_epoch", "scope_id", "scope_claim_kind", "scope_claim_shape",
  "step_ordinal", "child_kind", "child_authority_id", "immutable_request_digest", "creator_executor_epoch",
  "creator_deployment_epoch", "immutable_child_digest"];

function declaration(name: string) {
  const entry = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.type === "table" && o.name === name);
  assert.ok(entry, `missing complete route-owner declaration: ${name}`);
  return entry;
}
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6;
    let depth = 0, end = from;
    let quoted = false;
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
    assert.ok(end < sql.length);
    result.push(sql.slice(from, end + 1)); start = end + 1;
  }
  return result;
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  const open = () => {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for (const entry of SESSION_ROUTE_V12_SCHEMA_OBJECTS) db.exec(entry.sql);
    return db;
  };
  for (const table of ["route_batches", "route_generations"]) {
    test(`${driver}: ${table} exact non-partial BINARY parents and STRICT rowid storage`, () => {
      declaration(table);
      const db = open();
      try {
        assert.deepEqual({ ...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object },
          { wr: 0, strict: 1 });
        const expected = table === "route_batches" ? [
          ["batch_id"], ["batch_id", "state"], ["published_batch_id"], ["scope_id", "scope_epoch"], ["scope_id", "scope_kind", "scope_epoch", "batch_id"],
          [...S, "batch_id"], [...batchPrefix, "session_lazy_startup_id"], [...batchPrefix, "failed_recovery_operation_id"],
          [...batchPrefix, "session_admin_startup_id"],
          ["batch_id", "scope_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_kind", "scope_claim_shape",
            "scope_claim_child_ordinal", "scope_claim_child_kind"],
        ] : [
          ["route_id"], ["route_id", "state"], [...S, "route_id"], [...S, "route_id", "generation"], [...S, "generation"],
          [...S, "route_id", "generation", "sandbox_instance_id", "deployment_epoch", ...C],
          [...memberPrefix],
          [...memberPrefix, "session_lazy_startup_id"], [...memberPrefix, "failed_recovery_operation_id"],
          [...memberPrefix, "session_admin_startup_id"],
          ["sandbox_instance_id"], ["host_id", "host_boot_id", "endpoint_ref"], ["batch_id", "batch_member_ordinal"],
        ];
        const indexes = db.prepare("SELECT name,partial FROM pragma_index_list(?) WHERE [unique]=1").all(table) as
          Array<{name: string; partial: number}>;
        const actual = indexes.filter(i => i.partial === 0).map(i =>
          (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as
            Array<{name: string; coll: string}>).map(c => { assert.equal(c.coll, "BINARY"); return c.name; }));
        assert.deepEqual(actual.map(k => k.join(",")).sort(), expected.map(k => k.join(",")).sort());
        const columns = db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?)").all(table) as
          Array<{name: string; notnull: number; dflt_value: unknown}>;
        assert.equal(columns.find(c => c.name === (table === "route_batches" ? "batch_id" : "route_id"))!.notnull, 1);
        assert.ok(columns.every(c => c.dflt_value === null));
        assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n: number}).n, 0);
      } finally { db.close(); }
    });
    test(`${driver}: ${table} typed lazy, ordinary and FAILED recovery FKs have exact timing`, () => {
      const source = declaration(table).sql;
      const db = open();
      try {
        const prefix = table === "route_batches" ? batchPrefix : memberPrefix;
        for (const [parent, owner, parentOwner] of [
          ["platform_session_lazy_startups", "session_lazy_startup_id", "lazy_startup_id"],
          ["platform_session_lifecycle_recovery_operations", "failed_recovery_operation_id", "recovery_operation_id"],
          ["platform_session_route_startups", "session_admin_startup_id", "startup_id"],
        ] as const) {
          const allRows = db.prepare("SELECT id,[from],[to],on_update,on_delete FROM pragma_foreign_key_list(?) WHERE [table]=? ORDER BY id,seq")
            .all(table, parent) as Array<{id: number; from: string; to: string; on_update: string; on_delete: string}>;
          const ids = [...new Set(allRows.map(row => row.id))];
          const groups = ids.map(id => allRows.filter(row => row.id === id));
          assert.equal(groups.length, parentOwner === "startup_id" ? 2 : 1);
          const members = groups.filter(rows => rows.map(row => row.from).join(",") === [...prefix, owner].join(","));
          assert.equal(members.length, 1, "one exact member FK, not rows merged across different FK ids");
          const rows = members[0]!;
          assert.deepEqual(rows.map(r => r.from), [...prefix, owner]);
          const target = [...prefix, parentOwner].map(c => parentOwner === "recovery_operation_id" && table === "route_generations"
            ? ({route_id: "prepared_route_id", generation: "route_generation", deployment_epoch: "startup_deployment_epoch"} as Record<string,string>)[c] ?? c : c);
          assert.deepEqual(rows.map(r => r.to), target);
          assert.ok(rows.every(r => r.on_update === "NO ACTION" && r.on_delete === "NO ACTION"));
          const normalized = source.replace(/\s+/gu, "");
          const reference = `REFERENCES${parent}(${target.join(",")})`;
          assert.ok(normalized.includes(reference));
          const after = normalized.slice(normalized.indexOf(reference) + reference.length);
          assert.equal(after.startsWith("DEFERRABLEINITIALLYDEFERRED"), parentOwner !== "recovery_operation_id");
          if (parentOwner === "startup_id") {
            const terminal = groups.filter(group => group !== rows);
            assert.equal(terminal.length, 1);
            assert.deepEqual(terminal[0]!.map(row => row.from), ["session_admin_startup_id", "required_session_return_state"]);
            assert.deepEqual(terminal[0]!.map(row => row.to), ["startup_id", "state"]);
            assert.ok(terminal[0]!.every(row => row.on_update === "NO ACTION" && row.on_delete === "NO ACTION"));
            assert.ok(normalized.includes("FOREIGNKEY(session_admin_startup_id,required_session_return_state)REFERENCESplatform_session_route_startups(startup_id,state)DEFERRABLEINITIALLYDEFERRED"));
          }
        }
        if (table === "route_batches") {
          const cleanup = db.prepare("SELECT [from],[to],on_update,on_delete FROM pragma_foreign_key_list(?) WHERE [table]='platform_session_route_startup_recoveries' ORDER BY id,seq")
            .all(table) as Array<{from: string; to: string; on_update: string; on_delete: string}>;
          assert.deepEqual(cleanup.map(row => row.from), ["session_admin_startup_id", "required_session_cleanup_state"]);
          assert.deepEqual(cleanup.map(row => row.to), ["live_startup_id", "cleanup_binding_state"]);
          assert.ok(cleanup.every(row => row.on_update === "NO ACTION" && row.on_delete === "NO ACTION"));
          assert.ok(source.replace(/\s+/gu, "").includes("FOREIGNKEY(session_admin_startup_id,required_session_cleanup_state)REFERENCESplatform_session_route_startup_recoveries(live_startup_id,cleanup_binding_state)DEFERRABLEINITIALLYDEFERRED"));
        }
        if (table === "route_generations") {
          assert.match(source, /REFERENCES route_batches\(scope_id, scope_kind, scope_epoch, batch_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
        }
      } finally { db.close(); }
    });
  }
  test(`${driver}: batch X CHECK rejects every partial null mask and preserves exact discriminator bytes`, () => {
    const source = declaration("route_batches").sql;
    const expression = checks(source).find(c => c.includes("rotate_operation_id IS NULL") && c.includes("CAST(batch_id AS BLOB)"));
    assert.ok(expression, "complete rotate-owned shared-table CHECK must be embedded");
    const db = open();
    try {
      const query = db.prepare(`WITH proposed(${[...X, "batch_id"].join(",")}) AS (VALUES (${[...X,"batch_id"].map(() => "?").join(",")}))
        SELECT ((${expression}) IS NOT 0) AS accepted FROM proposed`);
      const full = ["operation", 1, "claim", 1, "scope", "ROTATE", "ROTATE_ACTIVE", "digest", "STARTUP_BATCH", "batch", 1, 1, "digest"];
      for (let mask = 0; mask < 8192; mask++) {
        const values = full.map((v, i) => mask & (1 << i) ? v : null);
        assert.equal((query.get(...values, "batch") as {accepted: number}).accepted, mask === 0 || mask === 8191 ? 1 : 0, `mask=${mask}`);
      }
      for (const [index, value] of [[5,"rotate"], [6,"rotate_active"], [8,"startup_batch"], [9,"BATCH"]] as const) {
        const values = [...full]; values[index] = value;
        assert.equal((query.get(...values,"batch") as {accepted: number}).accepted, 0);
      }
      const fk = db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_batches') WHERE [table]='fleet_rotate_child_ref' ORDER BY seq")
        .all() as Array<{from: string; to: string}>;
      assert.deepEqual(fk.map(r => r.to), Xparent);
      assert.deepEqual(fk.map(r => r.from), [X[0], X[2], X[3], X[4], X[5], X[6], X[1], X[8], X[9], X[7], X[10], X[11], X[12]]);
      assert.equal(SESSION_ROUTE_V12_SCHEMA_OBJECTS.some(o => o.name === "route_batches_rotate_ownership_immutable"), false);
      assert.equal(SESSION_ROUTE_V12_SCHEMA_OBJECTS.some(o => o.name === "route_batches_retained"), false);
    } finally { db.close(); }
  });
  test(`${driver}: route Fleet Session identity must not reference a Fleet scope's NULL Session tuple`, () => {
    declaration("route_generations");
    const db = open();
    try {
      const rows = db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_generations') WHERE [table]='route_scopes' ORDER BY seq")
        .all() as Array<{from: string; to: string}>;
      assert.deepEqual(rows.map(r => r.from), ["scope_id", "scope_kind"]);
      assert.deepEqual(rows.map(r => r.to), ["scope_id", "scope_kind"]);
      const birth = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === "route_generations_birth_exact")!.sql;
      for (const column of S) assert.ok(birth.includes(`s.${column} IS NEW.${column}`));
    } finally { db.close(); }
  });
  for (const table of ["route_batches", "route_generations"]) {
    test(`${driver}: ${table} four branch CHECKs reject every selector presence mismatch`, () => {
      const source = declaration(table).sql;
      const branch = checks(source).find(c => c.includes("scope_kind = 'FLEET' AND batch_kind = 'FLEET'"));
      assert.ok(branch);
      const ordinaryXor = checks(source).find(c => c.includes("batch_kind IS 'SESSION_ADMIN'"));
      assert.ok(ordinaryXor, "the separate ordinary-selector XOR is part of the complete branch contract");
      const db = open();
      try {
        const fields = table === "route_batches"
          ? [...S, "session_lazy_startup_id", "failed_recovery_operation_id", "session_admin_startup_id", "binding_id", "binding_digest", "binding_publication_epoch"]
          : ["session_lazy_startup_id", "failed_recovery_operation_id", "session_admin_startup_id", "sandbox_profile_id", "sandbox_profile_digest",
            "binding_id", "binding_digest", "binding_publication_epoch", "binding_member_ordinal"];
        const names = [...fields, "scope_kind", "batch_kind", "declared_member_count", "batch_member_ordinal"];
        const q = db.prepare(`WITH proposed(${names.join(",")}) AS (VALUES (${names.map(() => "?").join(",")}))
          SELECT (((${branch}) IS NOT 0) AND ((${ordinaryXor}) IS NOT 0)) AS accepted FROM proposed`);
        const present = fields.map(f => f.endsWith("epoch") ? 1 : f.endsWith("ordinal") ? 0 : f);
        for (const kind of ["FLEET", "SESSION_LAZY", "FAILED_RECOVERY", "SESSION_ADMIN"]) {
          const localOwner = kind === "SESSION_LAZY" ? "session_lazy_startup_id"
            : kind === "SESSION_ADMIN" ? "session_admin_startup_id" : "failed_recovery_operation_id";
          const required = table === "route_batches" ? (kind === "FLEET"
            ? ["binding_id", "binding_digest", "binding_publication_epoch"]
            : [...S, localOwner])
            : (kind === "FLEET" ? ["binding_id", "binding_digest", "binding_publication_epoch", "binding_member_ordinal"]
              : [localOwner, "sandbox_profile_id", "sandbox_profile_digest"]);
          const expectedMask = fields.reduce((mask, field, i) => required.includes(field) ? mask | (1 << i) : mask, 0);
          for (let mask = 0; mask < (1 << fields.length); mask++) {
            const args = present.map((value, i) => mask & (1 << i) ? value : null);
            const scope = kind === "FLEET" ? "FLEET" : "SESSION_LAZY";
            assert.equal((q.get(...args, scope, kind, 1, 0) as {accepted: number}).accepted,
              mask === expectedMask ? 1 : 0, `${kind} mask=${mask}`);
          }
          const args = present.map((value,i) => expectedMask & (1 << i) ? value : null);
          assert.equal((q.get(...args, "UNKNOWN", kind, 1, 0) as {accepted: number}).accepted, 0);
          if (kind !== "FLEET") {
            assert.equal((q.get(...args, "SESSION_LAZY", kind, table === "route_batches" ? 2 : 1,
              table === "route_generations" ? 1 : 0) as {accepted: number}).accepted, 0);
          }
        }
      } finally { db.close(); }
    });
    test(`${driver}: ${table} scope admission preserves lazy child-first versus recovery CAS-first order`, () => {
      const name = table === "route_batches" ? "route_batches_birth_exact" : "route_generations_birth_exact";
      const sql = SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o => o.name === name)!.sql;
      const begin = sql.indexOf("NOT EXISTS (SELECT 1 FROM route_scopes AS s");
      assert.ok(begin >= 0);
      let depth = 0, end = sql.indexOf("(",begin), quoted = false;
      for (; end < sql.length; end++) {
        const c = sql[end];
        if (c === "'") { quoted = !quoted; }
        else if (!quoted) { if (c === "(") depth++; else if (c === ")" && --depth === 0) break; }
      }
      const expression = sql.slice(begin,end+1);
      const db = open();
      try {
        const q = db.prepare(`WITH route_scopes(scope_id,scope_kind,epoch,state,current_batch_id,org_id,agent_id,session_id)
          AS (VALUES ('scope','SESSION_LAZY',?,?,?,'org','agent','session')),
          new(scope_id,scope_kind,scope_epoch,batch_kind,batch_id,org_id,agent_id,session_id)
          AS (VALUES ('scope','SESSION_LAZY',?,?,'batch','org','agent','session'))
          SELECT (${expression}) AS rejected FROM new`);
        const rejected = (epoch:number|bigint,state:string,batch:string|null,nextEpoch:number|bigint,kind:string) =>
          (q.get(epoch,state,batch,nextEpoch,kind) as {rejected:number}).rejected;
        assert.equal(rejected(0,"IDLE",null,1,"SESSION_LAZY"),0);
        assert.equal(rejected(1,"PREPARING","batch",1,"SESSION_LAZY"),1);
        assert.equal(rejected(0,"IDLE",null,1,"SESSION_ADMIN"),0);
        assert.equal(rejected(1,"PREPARING","batch",1,"SESSION_ADMIN"),1);
        assert.equal(rejected(0,"IDLE",null,2,"SESSION_ADMIN"),1);
        assert.equal(rejected(0,"IDLE",null,1,"FAILED_RECOVERY"),1);
        assert.equal(rejected(1,"PREPARING","batch",1,"FAILED_RECOVERY"),0);
        assert.equal(rejected(0,"IDLE",null,2,"SESSION_LAZY"),1);
        assert.equal(rejected(1,"PREPARING","wrong",1,"FAILED_RECOVERY"),1);
        assert.equal(rejected(9223372036854775807n,"IDLE",null,9223372036854775807n,"SESSION_LAZY"),1);
      } finally { db.close(); }
    });
  }
}
