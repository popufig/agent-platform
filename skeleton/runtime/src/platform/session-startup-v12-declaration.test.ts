/** Isolated declaration/expression evidence, not full-parent row-DML or publication credit. */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import BetterSqlite from "better-sqlite3";
import { SESSION_EXECUTION_V12_SCHEMA_OBJECTS } from "./session-execution-v12-schema.ts";
import { SESSION_ROUTE_V12_SCHEMA_OBJECTS } from "./session-route-v12-schema.ts";
import { SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS } from "./session-lifecycle-v12-schema.ts";

type Obj = Readonly<{type: string; name: string; table: string; sql: string}>;
const modulePath = "./session-startup-v12-schema.ts";
let objects: readonly Obj[] = [];
try { objects = (await import(modulePath)).SESSION_STARTUP_V12_SCHEMA_OBJECTS; }
catch (error) { if ((error as {code?: string}).code !== "ERR_MODULE_NOT_FOUND") throw error; }
const S = ["org_id", "agent_id", "session_id"];
const tables = ["prepared_route_startups", "prepared_restore_crash_recoveries",
  "prepared_route_startup_cleanup_operations", "prepared_route_startup_cleanup_routes", "startup_orphan_recovery"];
const ids = ["route_id", "restore_recovery_operation_id", "recovery_operation_id", "recovery_operation_id", "orphan_recovery_operation_id"];
function declared(table: string) {
  const o = objects.find(o => o.type === "table" && o.name === table);
  assert.ok(o, `missing complete startup owner: ${table}`); return o;
}
function checks(sql: string): string[] {
  const result: string[] = [];
  for (let start = 0; (start = sql.indexOf("CHECK (", start)) >= 0;) {
    const from = start + 6; let depth = 0, end = from, quoted = false;
    for (; end < sql.length; end++) {
      const c = sql[end];
      if (c === "'") { if (quoted && sql[end+1] === "'") {end++;continue;} quoted = !quoted; }
      else if (!quoted) {if (c === "(") depth++; else if (c === ")" && --depth === 0) break;}
    }
    assert.ok(end < sql.length); result.push(sql.slice(from,end+1)); start = end+1;
  }
  return result;
}
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  function open() {
    const db = driver === "node:sqlite" ? new DatabaseSync(":memory:") : new BetterSqlite(":memory:");
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF");
    for (const o of [...SESSION_EXECUTION_V12_SCHEMA_OBJECTS,...SESSION_ROUTE_V12_SCHEMA_OBJECTS, ...SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS, ...objects]) db.exec(o.sql);
    return db;
  }
  for (const [i, table] of tables.entries()) test(`${driver}: ${table} complete strict shape, keys and retention`, () => {
    const source = declared(table).sql; const db = open();
    try {
      assert.deepEqual({...db.prepare("SELECT wr,strict FROM pragma_table_list WHERE schema='main' AND name=?").get(table) as object},
        {wr: i === 3 ? 1 : 0, strict: 1});
      const cols = db.prepare("SELECT name,[notnull],dflt_value FROM pragma_table_xinfo(?) ORDER BY cid").all(table) as
        Array<{name:string;notnull:number;dflt_value:unknown}>;
      for (const c of [ids[i]!, ...(i === 2 ? [] : S)]) assert.equal(cols.find(x => x.name === c)?.notnull, 1, c);
      assert.ok(cols.every(c => c.dflt_value === null));
      assert.doesNotMatch(source, /\b(?:config_revision|bootstrap_ref|expected_workspace_revision|expected_workspace_manifest_id|health_ttl_ms)\b/u);
      const keys = (db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index =>
        (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string;coll:string}>).map(c => {
          assert.equal(c.coll, "BINARY"); return c.name;
        }));
      const expected = i === 2 ? [ids[i]!] : i === 3 ? [...S, ids[i]!, "route_id"] : [...S, ids[i]!];
      assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(expected)), "same-Session complete candidate");
      for (const suffix of ["no_replace", "identity_immutable", "retained"])
        assert.ok(objects.some(o => o.name === `${table}_${suffix}`), `${table}_${suffix}`);
      assert.equal((db.prepare("SELECT total_changes() AS n").get() as {n:number}).n, 0);
    } finally {db.close();}
  });
  test(`${driver}: startup typed 17-column cycles use real route/lifecycle keys and exact timing`, () => {
    const source = declared(tables[0]!).sql; const db = open();
    try {
      const rows = db.prepare("SELECT id,seq,[table],[from],[to] FROM pragma_foreign_key_list(?) ORDER BY id,seq").all(tables[0]!) as
        Array<{id:number;seq:number;table:string;from:string;to:string}>;
      for (const [parent, suffix, deferred] of [
        ["platform_session_lazy_startups","lazy_startup_id",true],
        ["platform_session_lifecycle_recovery_operations","recovery_operation_id",false],
      ] as const) {
        const edge = rows.filter(r => r.table === parent); assert.equal(edge.length,17);
        const keys = (db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(parent) as Array<{name:string}>).map(index =>
          (db.prepare("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string}>).map(c => c.name));
        assert.ok(keys.some(k => JSON.stringify(k) === JSON.stringify(edge.map(r => r.to))));
        assert.equal(edge.at(-1)?.to,suffix);
        const match = source.match(new RegExp(`REFERENCES ${parent}\\([^)]*\\)(\\s+DEFERRABLE INITIALLY DEFERRED)?`,"u"));
        assert.ok(match); assert.equal(Boolean(match[1]), deferred);
      }
      const identity=[...S,"scope_kind","scope_id","scope_epoch","batch_kind","batch_id","batch_member_ordinal",
        "route_id","generation","sandbox_instance_id","config_version","configuration_digest","resolved_bundle_digest","deployment_epoch"];
      const forward=rows.filter(r=>r.table==="route_generations");
      assert.deepEqual(forward.map(r=>r.from),identity);assert.deepEqual(forward.map(r=>r.to),identity);
      assert.doesNotMatch(source,/REFERENCES route_generations\([^)]*\)\s+DEFERRABLE/u,"startup sees its already-born exact route");
      const reverse=db.prepare("SELECT [from],[to] FROM pragma_foreign_key_list('route_generations') WHERE [table]='prepared_route_startups' ORDER BY seq").all() as Array<{from:string;to:string}>;
      assert.deepEqual(reverse.map(r=>r.from),identity);assert.deepEqual(reverse.map(r=>r.to),identity);
      const routeSource=SESSION_ROUTE_V12_SCHEMA_OBJECTS.find(o=>o.type==="table"&&o.name==="route_generations")!.sql;
      assert.match(routeSource,/REFERENCES prepared_route_startups\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u,"route precedes batch seal and startup");
      for(const table of ["route_generations","prepared_route_startups"]){
        const cols=db.prepare("SELECT name,[notnull] AS required FROM pragma_table_xinfo(?)").all(table) as Array<{name:string;required:number}>;
        for(const name of identity)assert.equal(cols.find(c=>c.name===name)?.required,1,table+":"+name+" cannot disable the cycle through MATCH SIMPLE");
        const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index=>
          (db.prepare("SELECT name,coll FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string;coll:string}>));
        const key=keys.find(k=>JSON.stringify(k.map(c=>c.name))===JSON.stringify(identity));assert.ok(key);
        assert.ok(key.every(c=>c.coll==="BINARY"));
      }
    } finally {db.close();}
  });
  test(`${driver}: four X fragments have exact deferred owner edge; cleanup child has none`, () => {
    const db = open();
    try {
      for (const [i, table] of tables.entries()) {
        const source = declared(table).sql;
        const cols = db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*'").all(table);
        assert.equal(cols.length, i === 3 ? 0 : 13);
        assert.ok(!objects.some(o => o.table === table && /_rotate_(ownership_immutable|owned_retained)$/u.test(o.name)), "rotate owner alone emits X guards");
        if (i !== 3) assert.match(source, /REFERENCES fleet_rotate_child_ref\([^)]*\)\s+DEFERRABLE INITIALLY DEFERRED/u);
      }
    } finally {db.close();}
  });
  test(`${driver}: cleanup parent is deferred and all optional restore references are Session-scoped`, () => {
    const source = declared(tables[3]!).sql;
    assert.match(source, /REFERENCES prepared_route_startup_cleanup_operations\(recovery_operation_id\)\s+DEFERRABLE INITIALLY DEFERRED/u);
    const db = open();
    try {
      for (const [table,parent] of [[tables[1]!,"workspace_operations"],[tables[3]!,"workspace_operations"],
        [tables[3]!,"prepared_restore_crash_recoveries"],[tables[4]!,"prepared_route_startups"]]) {
        const rows = db.prepare("SELECT [from] FROM pragma_foreign_key_list(?) WHERE [table]=? ORDER BY id,seq").all(table!,parent!) as Array<{from:string}>;
        assert.deepEqual(rows.slice(0,3).map(r => r.from),S);
      }
    } finally {db.close();}
  });
  test(`${driver}: cleanup terminal restore matrix rejects NULL bypass and unrelated recovery selectors`, () => {
    const expr = checks(declared(tables[3]!).sql).find(c => c.includes("restore_terminal_result = 'NONE'")); assert.ok(expr);
    const db = open();
    try {
      const q=db.prepare(`WITH proposed(restore_terminal_result,restore_operation_id,restore_recovery_operation_id) AS (VALUES (?,?,?))
        SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
      for(const [result,operation,recovery,accepted] of [
        ["NONE",null,null,1],["FINISHED","w",null,1],["FINISHED","w","r",1],["TRUSTED_ABORTED","w","r",1],
        ["NONE","w",null,0],["NONE",null,"r",0],["FINISHED",null,"r",0],
        ["TRUSTED_ABORTED","w",null,0],["TRUSTED_ABORTED",null,null,0],[null,"w","r",0],["UNKNOWN","w","r",0],
      ] as const) assert.equal((q.get(result,operation,recovery) as {accepted:number}).accepted,accepted);
    } finally {db.close();}
  });
  test(`${driver}: receipt observations cannot appear during cleanup or change after their phase`, () => {
    declared(tables[0]!);
    const o=objects.find(o=>o.name==="prepared_route_startups_observation_phase"); assert.ok(o);
    const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
    const fields=[...new Set([...predicate.matchAll(/(?:NEW|OLD)\.([a-z_]+)/gu)].map(m=>m[1]!))];
    const db=open();
    try {
      const q=db.prepare(`WITH old_values(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")})),
        new_values(${fields.join(",")}) AS (VALUES (${fields.map(()=>"?").join(",")}))
        SELECT (${predicate}) AS reject FROM old_values AS OLD, new_values AS NEW`);
      for(const [from,to,field,allow] of [["INTENDED","ALLOCATED","container_id",true],
        ["INTENDED","CLEANUP_REQUIRED","container_id",false],["ALLOCATED","HEALTHY","health_authenticated",true],
        ["ALLOCATED","CLEANUP_REQUIRED","health_authenticated",false],["HEALTHY","ACTIVE","health_observed_at_ms",false]] as const) {
        const before=fields.map(f=>f==="phase"?from:null);
        const after=fields.map(f=>f==="phase"?to:f===field?"new-observation":null);
        assert.equal((q.get(...before,...after) as {reject:number}).reject,allow?0:1,`${from}->${to}: ${field}`);
      }
    } finally {db.close();}
  });
  test(`${driver}: X CHECKs reject all 8190 partial ownership masks per shared table`, () => {
    const db=open();
    try {
      for(const [i,table] of tables.entries()) {
        if(i===3) continue;
        const expr=checks(declared(table).sql).find(c=>c.includes("rotate_operation_id IS NULL")); assert.ok(expr);
        const names=(db.prepare("SELECT name FROM pragma_table_xinfo(?) WHERE name GLOB 'rotate_*' ORDER BY cid").all(table) as Array<{name:string}>).map(c=>c.name);
        const kind=["STARTUP_ROUTE","RESTORE_RECOVERY","PREPARED_CLEANUP","","STARTUP_ORPHAN_RECOVERY"][i]!;
        const full=names.map(n=>n==="rotate_scope_claim_kind"?"ROTATE":n==="rotate_scope_claim_shape"?"ROTATE_ACTIVE":n==="rotate_child_kind"?kind:n==="rotate_child_authority_id"?"owner":"value");
        const q=db.prepare(`WITH proposed(${ids[i]},${names.join(",")}) AS (VALUES (?,${names.map(()=>"?").join(",")}))
          SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        for(let mask=0;mask<8192;mask++) assert.equal((q.get("owner",...full.map((v,j)=>mask&(1<<j)?v:null)) as {accepted:number}).accepted,
          mask===0||mask===8191?1:0,`${table} mask ${mask}`);
        assert.equal((q.get("OTHER",...full) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
  test(`${driver}: no-replace predicates cover every unique candidate and explicit rowid`, () => {
    const db=open();
    try {
      for(const [i,table] of tables.entries()) {
        declared(table);
        const o=objects.find(o=>o.name===`${table}_no_replace`); assert.ok(o);
        const predicate=o.sql.slice(o.sql.indexOf("WHEN ")+5,o.sql.indexOf("\nBEGIN"));
        const keys=(db.prepare("SELECT name FROM pragma_index_list(?) WHERE [unique]=1 AND partial=0").all(table) as Array<{name:string}>).map(index =>
          (db.prepare("SELECT name FROM pragma_index_xinfo(?) WHERE [key]=1 ORDER BY seqno").all(index.name) as Array<{name:string}>).map(c=>c.name));
        if(i!==3) keys.push(["rowid"]);
        const cols=[...new Set(keys.flat())];
        const q=db.prepare(`WITH ${table}(${cols.join(",")}) AS (VALUES (${cols.map(()=>"?").join(",")})),
          proposed(${cols.join(",")}) AS (VALUES (${cols.map(()=>"?").join(",")}))
          SELECT (${predicate}) AS reject FROM proposed AS NEW`);
        const old=cols.map(c=>`old-${c}`);
        assert.equal((q.get(...old,...cols.map(c=>`fresh-${c}`)) as {reject:number}).reject,0);
        for(const key of keys) assert.equal((q.get(...old,...cols.map(c=>key.includes(c)?`old-${c}`:`fresh-${c}`)) as {reject:number}).reject,1,`${table}:${key}`);
      }
    } finally {db.close();}
  });
  test(`${driver}: independent origin UUID/digest checks reject embedded NUL, case, width and suffix`, () => {
    const source=declared(tables[1]!).sql; const db=open();
    try {
      for(const [field,good] of [["restore_recovery_operation_id","12345678-1234-1234-1234-123456789abc"],["immutable_input_digest","a".repeat(64)]]) {
        const expr=checks(source).find(c=>c.includes(`CAST(${field} AS BLOB)`)); assert.ok(expr);
        const q=db.prepare(`WITH proposed(${field}) AS (VALUES (?)) SELECT ((${expr}) IS NOT 0) AS accepted FROM proposed`);
        assert.equal((q.get(good!) as {accepted:number}).accepted,1);
        for(const bad of [good!.toUpperCase(),good!.slice(1),good!+"a",good!+"\0",good!+"\0suffix","g".repeat(good!.length)])
          assert.equal((q.get(bad) as {accepted:number}).accepted,0);
      }
    } finally {db.close();}
  });
}
