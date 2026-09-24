/** Draft-only full declaration checks. No synthetic parents and no authority row DML. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";

type Obj = Readonly<{type: string; name: string; table: string; sql: string}>;
// Missing-owner RED is independent per case, not a single file-import error masking every interface.
const modulePath = "./session-lifecycle-v12-schema.ts";
let objects: readonly Obj[] = [];
try { objects = (await import(modulePath)).SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS; }
catch (error) { if ((error as {code?: string}).code !== "ERR_MODULE_NOT_FOUND") throw error; }
const S = ["org_id", "agent_id", "session_id"];
const tables = ["platform_session_lazy_startups", "platform_session_lazy_startup_recoveries",
  "platform_session_lifecycle_reconciliations", "platform_session_lifecycle_reconciliation_refs",
  "platform_session_lifecycle_recovery_operations"] as const;
function declared(table: string) {
  const object = objects.find(o => o.type === "table" && o.name === table);
  assert.ok(object, `missing complete lifecycle owner: ${table}`); return object;
}
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6;
    let depth = 0, end = from, quoted = false;
    for (; end < sql.length; end++) {
      const c = sql[end];
      if (c === "'") {
        if (quoted && sql[end+1] === "'") {end++;continue;} quoted = !quoted;
      } else if (!quoted) {if (c === "(") depth++; else if (c === ")" && --depth === 0) break;}
    }
    assert.ok(end < sql.length); result.push(sql.slice(from,end+1)); start=end+1;
  }
  return result;
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for (const object of [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS,...SESSION_ROUTE_V12_SCHEMA_OBJECTS, ...objects]) db.exec(object.sql);
    return db;
  }
  for (const table of tables) test(`${driver}: ${table} complete strict shape and Session-scoped parent`, () => {
    declared(table);
    const db = open();
    try {
      const shape = db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table);
      assert.deepEqual({...shape as object}, {wr: table.endsWith("_refs") ? 1 : 0, strict: 1});
      const columns = db.prepare("SELECT name,type,[notnull],dflt_value FROM pragma_table_xinfo(?) ORDER BY cid").all(table) as
        Array<{name: string; type: string; notnull: number; dflt_value: unknown}>;
      assert.ok(columns.every(c => c.dflt_value === null));
      for (const s of S) assert.equal(columns.find(c => c.name === s)!.notnull, 1);
      const primary = table.endsWith("_refs") ? [...S,"reconciliation_id","ordinal"] : [...S,
        table.endsWith("reconciliations") ? "reconciliation_id" : table.endsWith("lazy_startups") ? "lazy_startup_id" : "recovery_operation_id"];
      const indexes = db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>;
      const keys = indexes.map(i => (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as
        Array<{name:string;coll:string}>).map(c => {assert.equal(c.coll,"BINARY");return c.name;}));
      assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(primary)), "exact Session candidate, not global id alone");
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n,0);
    } finally { db.close(); }
  });
  test(`${driver}: both complete typed batch/member cycles match actual route parent keys`, () => {
    for (const table of [tables[0]!, tables[4]!]) declared(table);
    const db = open();
    try {
      for (const table of [tables[0]!,tables[4]!]) for (const parent of ["route_batches","route_generations"]) {
        const fks = db.prepare("SELECT id,seq,[from],[to] FROM pragma_foreign_key_list(?) WHERE [table]=? ORDER BY id,seq")
          .all(table,parent) as Array<{id:number;seq:number;from:string;to:string}>;
        const width = parent === "route_batches" ? 10 : 17;
        const group = fks.filter(r => fks.filter(s => s.id === r.id).length === width);
        assert.equal(group.length,width);
        const keys = (db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(parent) as Array<{name:string}>)
          .map(i => (db.prepare("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(i.name) as Array<{name:string}>).map(c => c.name));
        assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(group.map(r => r.to))));
        assert.match(declared(table).sql, new RegExp(`REFERENCES ${parent}\\([^)]*${table===tables[0]?"session_lazy_startup_id":"failed_recovery_operation_id"}\\)\\s+DEFERRABLE INITIALLY DEFERRED`,"u"));
      }
    } finally { db.close(); }
  });
  test(`${driver}: reconciliation refs expose every one of nine concrete arms, never a generic id parent`, () => {
    const source = declared(tables[3]!).sql;
    const db = open();
    try {
      const rows = db.prepare("SELECT id,[table],[from],[to] FROM pragma_foreign_key_list(?) ORDER BY id,seq").all(tables[3]) as
        Array<{id:number;table:string;from:string;to:string}>;
      const expected = [
        ["platform_session_lazy_startups", "lazy_startup_id"],
        ["platform_session_lazy_startup_recoveries", "lazy_recovery_operation_id"],
        ["prepared_route_startups", "route_startup_route_id"],
        ["workspace_operations", "workspace_operation_id"],
        ["prepared_route_startup_cleanup_routes", "prepared_cleanup_route_id"],
        ["prepared_restore_crash_recoveries", "restore_crash_recovery_operation_id"],
        ["startup_orphan_recovery", "startup_orphan_recovery_operation_id"],
        ["platform_session_lifecycle_recovery_operations", "failed_recovery_operation_id"],
      ];
      for (const [parent,selector] of expected) {
        const edge = rows.find(r => r.table === parent && r.from === selector);
        assert.ok(edge, `${parent} must have its concrete FK`);
        assert.deepEqual(rows.filter(r => r.id === edge.id).slice(0,3).map(r => r.from),S);
      }
      for (const kind of ["LAZY_STARTUP","LAZY_RECOVERY","ROUTE_STARTUP","WORKSPACE_RESTORE","WORKSPACE_CAPTURE",
        "PREPARED_CLEANUP_ROUTE","RESTORE_CRASH_RECOVERY","STARTUP_ORPHAN_TOMBSTONE","FAILED_RECOVERY"])
        assert.ok(source.includes(`evidence_kind = '${kind}'`),kind);
    } finally {db.close();}
  });
  test(`${driver}: reconciliation exact nine-arm CHECK rejects every partial or extra selector`, () => {
    const expression = checks(declared(tables[3]!).sql).find(c => c.includes("evidence_kind = 'LAZY_STARTUP'"));
    assert.ok(expression);
    const selectors = ["lazy_startup_id", "lazy_recovery_operation_id", "route_startup_route_id", "workspace_operation_id",
      "prepared_cleanup_operation_id", "prepared_cleanup_route_id", "restore_crash_recovery_operation_id",
      "startup_orphan_recovery_operation_id", "failed_recovery_operation_id"];
    const arms: Array<[string,string,[string,...string[]],number[]]> = [
      ["LAZY_STARTUP","ATTEMPT",["RECONCILED_FAILED"],[0]],
      ["LAZY_RECOVERY","RECOVERY",["COMPLETED:RECONCILED_FAILED"],[1]],
      ["ROUTE_STARTUP","ATTEMPT",["FAILED","INTENDED"],[2]],
      ["WORKSPACE_RESTORE","RESTORE",["SUCCEEDED","FAILED","EXPIRED","ABORTED","RUNNING"],[3]],
      ["WORKSPACE_CAPTURE","CAPTURE",["SUCCEEDED"],[3]],
      ["PREPARED_CLEANUP_ROUTE","CLEANUP",["COMPLETED"],[4,5]],
      ["RESTORE_CRASH_RECOVERY","RECOVERY",["COMPLETED:FINISHED","COMPLETED:TRUSTED_ABORTED"],[6]],
      ["STARTUP_ORPHAN_TOMBSTONE","ORPHAN",["REMOVED","ABSENT"],[7]],
      ["FAILED_RECOVERY","RECOVERY",["RUNNING"],[8]],
    ];
    const db = open();
    try {
      const fields = ["evidence_kind","observed_role","observed_state",...selectors];
      const q = db.prepare(`WITH proposed(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")}))
        SELECT ((${expression}) IS NOT 0) AS accepted FROM proposed`);
      for (const [kind,role,states,positions] of arms) {
        const expected = positions.reduce((mask,i)=>mask|(1<<i),0);
        for (let mask=0; mask<512;mask++) {
          const ids=selectors.map((_,i)=>mask&(1<<i)?`id-${i}`:null);
          assert.equal((q.get(kind,role,states[0],...ids) as {accepted:number}).accepted,mask===expected?1:0,`${kind} mask=${mask}`);
        }
        const ids=selectors.map((_,i)=>expected&(1<<i)?`id-${i}`:null);
        for (const state of states) assert.equal((q.get(kind,role,state,...ids) as {accepted:number}).accepted,1);
        for (const [badKind,badRole,badState] of [[kind.toLowerCase(),role,states[0]], [kind,"SOURCE",states[0]], [kind,role,"UNKNOWN"]])
          assert.equal((q.get(badKind!,badRole!,badState!,...ids) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
  test(`${driver}: recovery terminal CHECK cannot pass through SQL NULL and version arithmetic cannot overflow`, () => {
    const db=open();
    try {
      for(const table of [tables[1]!,tables[4]!]) {
        const expr=checks(declared(table).sql).find(c=>c.includes("state = 'RUNNING' AND outcome IS NULL"))!;
        assert.ok(expr);
        const q=db.prepare(`WITH proposed(state,outcome,completed_at_ms) AS (VALUES (?,?,?))
          SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        const outcome=table===tables[1]?"RECOVERED_SOURCE":"RESTORED_HOT";
        assert.equal((q.get("RUNNING",null,null) as {accepted:number}).accepted,1);
        assert.equal((q.get("COMPLETED",outcome,2) as {accepted:number}).accepted,1);
        assert.equal((q.get("COMPLETED",null,2) as {accepted:number}).accepted,0);
        assert.equal((q.get("COMPLETED",outcome,null) as {accepted:number}).accepted,0);
        assert.equal((q.get("RUNNING",outcome,null) as {accepted:number}).accepted,0);
      }
      for(const [table,target] of [[tables[0]!,"restoring_row_version"],[tables[2]!,"target_row_version"]]) {
        const expr=checks(declared(table!).sql).find(c=>c.includes("source_row_version < 9223372036854775807"))!;
        const q=db.prepare(`WITH proposed(source_row_version,${target}) AS (VALUES (?,?))
          SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        assert.equal((q.get(0,1) as {accepted:number}).accepted,1);
        assert.equal((q.get(0,2) as {accepted:number}).accepted,0);
        assert.equal((q.get(9223372036854775807n,9223372036854775807n) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
}
