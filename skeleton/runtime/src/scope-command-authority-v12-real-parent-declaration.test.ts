/** Complete-owner declaration/corruption checks. No abbreviated parent DDL or publication credit. */
import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { createRealSessionGraphV12 } from "./platform/session-authority-v12-real-session-test-support.ts";
import {
  assertScopeCommandAuthoritySchemaV12,
  installScopeCommandAuthoritySchemaV12,
  SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES,
  type AuthoritySchemaSqlV12,
} from "./scope-command-authority-schema-v12.ts";

type Driver = "node:sqlite" | "better-sqlite3";
type H = Awaited<ReturnType<typeof createRealSessionGraphV12>>;
type Row = Record<string, null | number | bigint | string | Uint8Array>;
function facade(h: H): AuthoritySchemaSqlV12 {
  return { exec(sql) { h.db.exec(sql); }, prepare(sql) {
    const q = h.db.prepare(sql);
    return { all(...args) { return q.all(...args) as Row[]; },
      get(...args) { return q.get(...args) as Row | undefined; } };
  } };
}
function schema(h: H) {
  return h.all("SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY type,name");
}
function absent(h: H) {
  assert.deepEqual(h.all("SELECT name FROM sqlite_schema WHERE name='fleet_scope_command_claim'"), []);
}
async function complete(t: TestContext, driver: Driver) {
  const h = await createRealSessionGraphV12(t, driver);
  try {
    assertScopeCommandAuthoritySchemaV12(facade(h), "full");
    assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
    return h;
  } catch (error) { h.db.close(); throw error; }
}
/** Sacrificial installer probe only: preserve every actual parent, remove only this fragment. */
function removeScopeFragment(h: H) {
  const names = new Set<string>(SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES);
  const owned = schema(h).filter(row => names.has(String(row.name)));
  assert.equal(owned.length, names.size);
  h.db.exec("PRAGMA foreign_keys=OFF");
  try {
    for (const type of ["trigger", "index", "table"]) {
      for (const row of owned.filter(row => row.type === type)) {
        h.db.exec(`DROP ${type} ${JSON.stringify(row.name)}`);
      }
    }
  } finally { h.db.exec("PRAGMA foreign_keys=ON"); }
  absent(h);
}
/** Explicit negative corruption of a complete real table, never a positive fixture parent. */
function corrupt(h: H, table: string, transform: (sql: string) => string) {
  const rows = h.all("SELECT sql FROM sqlite_schema WHERE type='table' AND name=?", [table]);
  assert.equal(rows.length, 1);
  const original = String(rows[0]!.sql), replacement = transform(original);
  assert.notEqual(replacement, original, "the negative control must alter actual owner DDL");
  h.db.exec("PRAGMA foreign_keys=OFF");
  try { h.db.exec(`DROP TABLE ${JSON.stringify(table)}`); h.db.exec(replacement); }
  finally { h.db.exec("PRAGMA foreign_keys=ON"); }
  assert.equal(h.all("PRAGMA foreign_keys")[0]!.foreign_keys, 1n);
}
function refusedWithoutSchemaWrites(h: H, expected: RegExp) {
  const before = schema(h), changes = h.all("SELECT total_changes() AS n");
  assert.throws(() => installScopeCommandAuthoritySchemaV12(facade(h)), expected);
  assert.deepEqual(schema(h), before);
  assert.deepEqual(h.all("SELECT total_changes() AS n"), changes);
  absent(h);
}

const parentLink = /FOREIGN KEY\s*\(\s*scope_claim_id,\s*scope_claim_epoch,\s*scope_id,\s*scope_claim_kind,\s*scope_claim_shape,\s*scope_claim_child_ordinal,\s*scope_claim_child_kind,\s*batch_id\s*\)\s*REFERENCES fleet_scope_lifecycle_child_ref\s*\(\s*scope_claim_id,\s*scope_claim_epoch,\s*scope_id,\s*scope_claim_kind,\s*scope_claim_shape,\s*child_ordinal,\s*child_kind,\s*child_authority_id\s*\)\s*DEFERRABLE INITIALLY DEFERRED/u;
for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: complete scope composition and standalone fragment retain real parents`, async t => {
    const h = await complete(t, driver);
    try {
      const parents = schema(h).filter(row => row.type === "table" &&
        !SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES.includes(row.name as never));
      removeScopeFragment(h);
      installScopeCommandAuthoritySchemaV12(facade(h));
      assertScopeCommandAuthoritySchemaV12(facade(h));
      assert.deepEqual(schema(h).filter(row => parents.some(p => p.name === row.name)), parents);
      assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
      // This deliberately incomplete composition is never published or counted as a full reopen.
    } finally { h.db.close(); }
  });
  for (const [pragma, value, expected] of [
    ["foreign_keys", 0, /foreign_keys = 1/], ["recursive_triggers", 0, /recursive_triggers = 1/],
    ["ignore_check_constraints", 1, /ignore_check_constraints = 0/],
    ["defer_foreign_keys", 1, /defer_foreign_keys = 0/],
    ["trusted_schema", 1, /trusted_schema = 0/], ["query_only", 1, /requires a writer/],
  ] as const) {
    test(`${driver}: scope installer refuses ${pragma} drift before writes`, async t => {
      const h = await complete(t, driver);
      try {
        if (pragma !== "query_only") {
          h.db.exec(`PRAGMA ${pragma}=${value}`);
          assert.throws(() => assertScopeCommandAuthoritySchemaV12(facade(h), "full"), expected);
          h.db.exec(`PRAGMA ${pragma}=${value === 1 ? 0 : 1}`);
        }
        removeScopeFragment(h);
        if (pragma === "defer_foreign_keys") h.db.exec("BEGIN IMMEDIATE");
        h.db.exec(`PRAGMA ${pragma}=${value}`);
        // defer_foreign_keys resets at implicit transaction boundaries; inspect before any DDL.
        refusedWithoutSchemaWrites(h, expected);
      } finally {
        if ("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec("ROLLBACK");
        h.db.close();
      }
    });
  }
  test(`${driver}: attached STRICT namesake cannot rescue non-STRICT real main parent`, async t => {
    const h = await complete(t, driver);
    try {
      removeScopeFragment(h);
      corrupt(h, "route_scopes", sql => sql.replace(/\) STRICT$/u, ")"));
      h.db.exec("ATTACH DATABASE ':memory:' AS parent_decoy");
      // The decoy is only a negative attached namespace, never a parent of the main graph.
      h.db.exec("CREATE TABLE parent_decoy.route_scopes(sentinel TEXT) STRICT");
      refusedWithoutSchemaWrites(h, /rejects attached databases/);
      h.db.exec("DETACH DATABASE parent_decoy");
      refusedWithoutSchemaWrites(h, /parent route_scopes must be STRICT/);
    } finally { h.db.close(); }
  });
  for (const mode of ["quoted identifier", "single-quoted literal", "bare-CR comment"] as const) {
    test(`${driver}: ${mode} cannot counterfeit real deferred parent FK`, async t => {
      const h = await complete(t, driver);
      try {
        removeScopeFragment(h);
        corrupt(h, "route_batches", sql => {
          const match = sql.match(parentLink);
          assert.ok(match, "exact actual parent FK anchor");
          const literal = match[0].replace(/\s+/gu, "");
          const decoy = mode === "quoted identifier" ? `"${literal}" TEXT,` :
            mode === "single-quoted literal" ? `deferred_fk_decoy TEXT DEFAULT '${literal}',` :
              `-- deferred FK decoy\r${match[0].replace(/\s+/gu, " ")}\n`;
          const changed = sql.replace(parentLink, () => match[0].replace(" DEFERRABLE INITIALLY DEFERRED", ""));
          assert.notEqual(changed, sql);
          return changed.replace("CREATE TABLE route_batches (", () => `CREATE TABLE route_batches (\n${decoy}`);
        });
        if (mode === "bare-CR comment") assert.match(String(h.all(
          "SELECT sql FROM sqlite_schema WHERE name='route_batches'")[0]!.sql), /\rFOREIGN KEY/u);
        // The complete owner now rejects the altered branch before the narrower deferred-FK check.
        refusedWithoutSchemaWrites(h, /route batch branch contract is not exact/);
      } finally { h.db.close(); }
    });
  }
  for (const sql of [
    "CREATE INDEX unexpected_scope_claim_state_index ON fleet_scope_command_claim(state)",
    "CREATE INDEX unexpected_scope_child_kind_index ON fleet_scope_lifecycle_child_ref(child_kind)",
    "CREATE TRIGGER unexpected_scope_claim_trigger BEFORE UPDATE ON fleet_scope_command_claim BEGIN SELECT 1; END",
    "CREATE TRIGGER unexpected_scope_child_trigger BEFORE UPDATE ON fleet_scope_lifecycle_child_ref BEGIN SELECT 1; END",
    "CREATE TRIGGER unexpected_case_varied_scope_trigger BEFORE UPDATE ON FLEET_SCOPE_COMMAND_CLAIM BEGIN SELECT 1; END",
    "CREATE TEMP TABLE FLEET_SCOPE_COMMAND_CLAIM(claim_id TEXT)",
    "CREATE TEMP TRIGGER unexpected_temp_scope_trigger BEFORE UPDATE ON main.fleet_scope_lifecycle_child_ref BEGIN SELECT 1; END",
  ]) {
    test(`${driver}: exact scope assertion refuses ${sql.split(" ").slice(0, 4).join(" ")}`, async t => {
      const h = await complete(t, driver);
      try {
        assert.ok(h.all("SELECT name FROM sqlite_schema WHERE type='index' AND sql IS NULL AND tbl_name='fleet_scope_command_claim'").length > 0);
        h.db.exec(sql);
        assert.throws(() => assertScopeCommandAuthoritySchemaV12(facade(h), "full"),
          sql.includes("TEMP") ? /rejects TEMP objects/ : /unexpected owned auxiliary objects/);
      } finally { h.db.close(); }
    });
  }
  for (const [table, id] of [["route_batches", "batch_id"], ["scope_drains", "drain_id"]] as const) {
    test(`${driver}: real ${table} NOCASE plus extra BINARY key cannot spoof identity`, async t => {
      const h = await complete(t, driver);
      try {
        removeScopeFragment(h);
        corrupt(h, table, sql => sql.replace(`${id} TEXT COLLATE BINARY`, `${id} TEXT COLLATE NOCASE`));
        h.db.exec(`CREATE UNIQUE INDEX attacker_extra_binary_${id} ON ${table}(${[
          id, "scope_id", "scope_claim_id", "scope_claim_epoch", "scope_claim_kind", "scope_claim_shape",
          "scope_claim_child_ordinal", "scope_claim_child_kind"].map(column => column + " COLLATE BINARY").join(",")})`);
        refusedWithoutSchemaWrites(h, table === "route_batches" ? /route batch branch contract is not exact/ :
          new RegExp(`lacks unique \\(${id}, scope_id`));
      } finally { h.db.close(); }
    });
  }
  for (const mutant of ["missing", "wrong order", "NOCASE"] as const) {
    test(`${driver}: real lifecycle mutation key rejects ${mutant}`, async t => {
      const h = await complete(t, driver);
      try {
        const key = "UNIQUE (scope_claim_id, scope_claim_epoch, scope_id, child_ordinal)";
        corrupt(h, "fleet_scope_lifecycle_child_ref", sql => mutant === "missing" ?
          sql.replace(`,\n    ${key}`, "") : mutant === "wrong order" ?
            sql.replace(key, "UNIQUE (scope_claim_id, scope_id, scope_claim_epoch, child_ordinal)") :
            sql.replace("scope_id TEXT NOT NULL,", "scope_id TEXT COLLATE NOCASE NOT NULL,"));
        assert.throws(() => assertScopeCommandAuthoritySchemaV12(facade(h), "full"),
          /fleet_scope_lifecycle_child_ref lacks unique \(scope_claim_id, scope_claim_epoch, scope_id, child_ordinal\)/);
      } finally { h.db.close(); }
    });
  }
  test(`${driver}: scope mid-install collision preserves outer transaction and actual parents`, async t => {
    const h = await complete(t, driver);
    try {
      removeScopeFragment(h);
      const before = schema(h);
      h.db.exec("CREATE TABLE fleet_scope_lifecycle_child_ref(sentinel INTEGER) STRICT; CREATE TABLE outer_marker(value TEXT PRIMARY KEY) STRICT; BEGIN IMMEDIATE; INSERT INTO outer_marker VALUES ('survives')");
      assert.throws(() => installScopeCommandAuthoritySchemaV12(facade(h)), /fleet_scope_lifecycle_child_ref already exists/i);
      assert.equal("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction, true);
      absent(h);
      assert.deepEqual(h.all("SELECT value FROM outer_marker").map(row => row.value), ["survives"]);
      assert.deepEqual(schema(h).filter(row => before.some(p => p.name === row.name)), before);
      h.db.exec("COMMIT");
      assert.deepEqual(h.all("SELECT value FROM outer_marker").map(row => row.value), ["survives"]);
    } finally {
      if ("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec("ROLLBACK");
      h.db.close();
    }
  });
}
