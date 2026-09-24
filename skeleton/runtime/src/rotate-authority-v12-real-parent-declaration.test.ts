/** Sacrificial declaration attacks against complete real owners, never fixture parents or publication. */
import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { createRealSessionGraphV12 } from "./platform/session-authority-v12-real-session-test-support.ts";
import { SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS } from "./platform/session-authority-v12-cross-guards.ts";
import { assertRotateAuthoritySchemaV12, installRotateAuthoritySchemaV12,
  ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES as ROTATE } from "./rotate-authority-schema-v12.ts";
import { assertScopeCommandAuthoritySchemaV12, SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES as SCOPE,
  type AuthoritySchemaSqlV12 } from "./scope-command-authority-schema-v12.ts";
import { assertScopeClaimRecoveryAuthoritySchemaV12, installScopeClaimRecoveryAuthoritySchemaV12,
  SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES as RECOVERY } from "./scope-claim-recovery-authority-schema-v12.ts";

type Driver = "node:sqlite" | "better-sqlite3";
type H = Awaited<ReturnType<typeof createRealSessionGraphV12>>;
type Row = Record<string, null | number | bigint | string | Uint8Array>;
const ROTATE_CROSS = SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS.filter(row => row.table === "fleet_rotate_operation");
const PARENTS = ["scope_drains", "route_retirements", "workspace_operations", "route_batches",
  "prepared_route_startups", "prepared_restore_crash_recoveries",
  "prepared_route_startup_cleanup_operations", "startup_orphan_recovery"] as const;
const OWNERSHIP = ["rotate_operation_id", "rotate_step_ordinal", "rotate_scope_claim_id",
  "rotate_scope_claim_epoch", "rotate_scope_id", "rotate_scope_claim_kind", "rotate_scope_claim_shape",
  "rotate_immutable_request_digest", "rotate_child_kind", "rotate_child_authority_id",
  "rotate_creator_executor_epoch", "rotate_creator_deployment_epoch", "rotate_immutable_child_digest"] as const;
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
function full(h: H) {
  // Recovery's assertion composes rotate, scope and FK checks on this same native handle.
  assertScopeClaimRecoveryAuthoritySchemaV12(facade(h), "session");
}
async function complete(t: TestContext, driver: Driver) {
  assert.equal(ROTATE_CROSS.length, 1);
  const h = await createRealSessionGraphV12(t, driver);
  try { full(h); return h; } catch (error) { h.db.close(); throw error; }
}
function remove(h: H, names: readonly string[]) {
  // Reinstall probes return to the real pre-cross-guard subassembly, never a publishable graph.
  const unique = new Set([...names, ...ROTATE_CROSS.map(row => row.name)]);
  const owned = schema(h).filter(row => unique.has(String(row.name)));
  assert.equal(owned.length, unique.size);
  h.db.exec("PRAGMA foreign_keys=OFF");
  try {
    for (const type of ["trigger", "index", "view", "table"]) {
      for (const row of owned.filter(row => row.type === type)) h.db.exec(`DROP ${type} ${JSON.stringify(row.name)}`);
    }
  } finally { h.db.exec("PRAGMA foreign_keys=ON"); }
}
function bare(h: H) { remove(h, [...RECOVERY, ...ROTATE, ...SCOPE]); }
function corrupt(h: H, table: string, transform: (sql: string) => string) {
  const original = String(h.all("SELECT sql FROM sqlite_schema WHERE type='table' AND name=?", [table])[0]!.sql);
  const changed = transform(original);
  assert.notEqual(changed, original, "must mutate actual complete owner");
  h.db.exec("PRAGMA foreign_keys=OFF");
  try { h.db.exec(`DROP TABLE ${JSON.stringify(table)}`); h.db.exec(changed); }
  finally { h.db.exec("PRAGMA foreign_keys=ON"); }
}
function refused(h: H, expected: RegExp, recovery = false) {
  const before = schema(h), changes = h.all("SELECT total_changes() AS n");
  assert.throws(() => recovery ? installScopeClaimRecoveryAuthoritySchemaV12(facade(h)) :
    installRotateAuthoritySchemaV12(facade(h)), expected);
  assert.deepEqual(schema(h), before);
  assert.deepEqual(h.all("SELECT total_changes() AS n"), changes);
  assert.deepEqual(h.all("SELECT name FROM sqlite_schema WHERE name=?",
    [recovery ? "fleet_scope_claim_recovery" : "fleet_rotate_operation"]), []);
}
function rollback(h: H) {
  if ("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction) h.db.exec("ROLLBACK");
}
function rotateFk(sql: string) {
  const match = sql.match(/FOREIGN KEY\s*\([^)]*\)\s*REFERENCES fleet_rotate_child_ref\s*\([^)]*\)\s*DEFERRABLE INITIALLY DEFERRED/u);
  assert.ok(match, "actual complete 13-column FK"); return match[0];
}
function ownershipCheck(sql: string) {
  const match = /CHECK\s*\(\s*\(rotate_operation_id IS NULL/u.exec(sql);
  assert.ok(match, "actual all-null/all-present ownership CHECK");
  const start = match.index, open = sql.indexOf("(", start);
  let depth = 0;
  for (let i = open; i < sql.length; i++) {
    if (sql[i] === "(") depth++;
    if (sql[i] === ")" && --depth === 0) return sql.slice(start, i + 1);
  }
  assert.fail("unclosed actual CHECK");
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  test(`${driver}: exact 52 rotate / 9 recovery objects, full composition and read-only assertion`, async t => {
    const h = await complete(t, driver);
    try {
      assert.equal(ROTATE.length, 52); assert.equal(new Set(ROTATE).size, 52);
      assert.equal(RECOVERY.length, 9); assert.equal(new Set(RECOVERY).size, 9);
      const owned = schema(h).filter(row => ROTATE.includes(row.name as never));
      assert.equal(owned.filter(row => row.type === "table").length, 5);
      assert.equal(owned.filter(row => row.type === "view").length, 1);
      assert.equal(owned.filter(row => row.type === "trigger").length, 46);
      assert.throws(() => assertRotateAuthoritySchemaV12(facade(h)), /unexpected owned auxiliary/);
      assert.throws(() => assertScopeCommandAuthoritySchemaV12(facade(h)), /unexpected owned auxiliary/);
      const before = schema(h), changes = h.all("SELECT total_changes() AS n");
      h.db.exec("PRAGMA query_only=ON"); full(h);
      assert.deepEqual(schema(h), before); assert.deepEqual(h.all("SELECT total_changes() AS n"), changes);
    } finally { h.db.close(); }
  });
  test(`${driver}: isolated fragment reinstall retains actual parents and publishes no marker`, async t => {
    const h = await complete(t, driver);
    try {
      const excluded = new Set<string>([...ROTATE, ...RECOVERY, ...SCOPE, ...ROTATE_CROSS.map(row => row.name)]);
      const parents = schema(h).filter(row => !excluded.has(String(row.name)));
      const markerExists = h.all("SELECT name FROM sqlite_schema WHERE name='platform_schema_migrations'");
      const markers = markerExists.length ? h.all("SELECT * FROM platform_schema_migrations") : [];
      bare(h);
      refused(h, /scope-command parent fleet_rotate_operation\.operation_id is incompatible/, true);
      installRotateAuthoritySchemaV12(facade(h)); assertRotateAuthoritySchemaV12(facade(h));
      assert.throws(() => assertRotateAuthoritySchemaV12(facade(h), "full"), /missing/);
      installScopeClaimRecoveryAuthoritySchemaV12(facade(h));
      for (const object of ROTATE_CROSS) h.db.exec(object.sql);
      full(h);
      assert.deepEqual(schema(h).filter(row => !excluded.has(String(row.name))), parents);
      assert.deepEqual(h.all("SELECT name FROM sqlite_schema WHERE name='platform_schema_migrations'"), markerExists);
      if (markerExists.length) assert.deepEqual(h.all("SELECT * FROM platform_schema_migrations"), markers);
      // Same handle, actual parents, no initializer/reopen/publication credit.
    } finally { h.db.close(); }
  });
  for (const [pragma, value, expected] of [
    ["foreign_keys", 0, /foreign_keys = 1/], ["recursive_triggers", 0, /recursive_triggers = 1/],
    ["ignore_check_constraints", 1, /ignore_check_constraints = 0/],
    ["defer_foreign_keys", 1, /defer_foreign_keys = 0/], ["trusted_schema", 1, /trusted_schema = 0/],
    ["query_only", 1, /requires a writer/],
  ] as const) for (const recovery of [false, true]) {
    test(`${driver}: ${recovery ? "recovery" : "rotate"} ${pragma} drift is zero-write`, async t => {
      const h = await complete(t, driver);
      try {
        if (pragma !== "query_only") {
          h.db.exec(`PRAGMA ${pragma}=${value}`);
          assert.throws(() => recovery ? assertScopeClaimRecoveryAuthoritySchemaV12(facade(h), "session") :
            assertRotateAuthoritySchemaV12(facade(h), "session"), expected);
          h.db.exec(`PRAGMA ${pragma}=${value === 1 ? 0 : 1}`);
        }
        if (recovery) remove(h, RECOVERY); else bare(h);
        if (pragma === "defer_foreign_keys") h.db.exec("BEGIN IMMEDIATE");
        h.db.exec(`PRAGMA ${pragma}=${value}`); refused(h, expected, recovery);
      } finally { rollback(h); h.db.close(); }
    });
  }
  for (const table of PARENTS) {
    for (const mutant of ["type", "nullable", "CHECK", "deferred", "mapping"] as const) {
      test(`${driver}: actual ${table} rejects ${mutant} ownership contract`, async t => {
        const h = await complete(t, driver);
        try {
          bare(h);
          corrupt(h, table, sql => {
            if (mutant === "type") return sql.replace("rotate_step_ordinal INTEGER", "rotate_step_ordinal TEXT");
            if (mutant === "nullable") return sql.replace("rotate_step_ordinal INTEGER", "rotate_step_ordinal INTEGER NOT NULL");
            if (mutant === "CHECK") return sql.replace(ownershipCheck(sql), "CHECK (1)");
            const fk = rotateFk(sql);
            return sql.replace(fk, () => mutant === "deferred" ? fk.replace("DEFERRABLE INITIALLY DEFERRED", "") :
              fk.replace(/creator_deployment_epoch,\s*immutable_child_digest\)/u, "creator_executor_epoch, immutable_child_digest)"));
          });
          refused(h, mutant === "type" || mutant === "nullable" ? /rotate_step_ordinal is incompatible/ :
            mutant === "CHECK" ? /lacks its exact ownership CHECK/ : mutant === "deferred" ?
              /lacks its deferred concrete-child FK/ : /lacks its exact concrete-child FK/);
        } finally { h.db.close(); }
      });
    }
    test(`${driver}: ${table} NULL-safe ownership and conditional retention trigger pairs`, async t => {
      const h = await complete(t, driver);
      try {
        const sql = String(h.all("SELECT sql FROM sqlite_schema WHERE name=?", [`${table}_rotate_ownership_immutable`])[0]!.sql);
        for (const column of OWNERSHIP) {
          const integer = ["rotate_step_ordinal", "rotate_scope_claim_epoch", "rotate_creator_executor_epoch", "rotate_creator_deployment_epoch"].includes(column);
          assert.match(sql, new RegExp(integer ? `NEW\\.${column}\\s+IS NOT\\s+OLD\\.${column}` :
            `NEW\\.${column}\\s+COLLATE BINARY\\s+IS NOT\\s+OLD\\.${column}\\s+COLLATE BINARY`));
        }
        assert.doesNotMatch(sql, /<>/u);
        assert.match(String(h.all("SELECT sql FROM sqlite_schema WHERE name=?", [`${table}_rotate_owned_retained`])[0]!.sql),
          /WHEN OLD\.rotate_operation_id IS NOT NULL/u);
      } finally { h.db.close(); }
    });
  }
  for (const decoy of ["double", "backtick", "bracket", "literal", "bare-CR", "fused"] as const) {
    for (const target of ["CHECK", "FK"] as const) {
      test(`${driver}: real parent ${target} cannot be counterfeited by ${decoy}`, async t => {
        const h = await complete(t, driver);
        try {
          bare(h);
          corrupt(h, "scope_drains", sql => {
            const exact = target === "CHECK" ? ownershipCheck(sql) : rotateFk(sql);
            if (decoy === "fused" && target === "CHECK") {
              // Preserve the old one-token attack, not merely an unrelated bogus column.
              // Other complete-parent constraints remain; this is no partial-row authority credit.
              const allNull = exact.match(/\(rotate_operation_id IS NULL[\s\S]*?rotate_immutable_child_digest IS NULL\)/u);
              assert.ok(allNull);
              const identifier = allNull[0].slice(1, -1).replace(/\s+/gu, "").toLowerCase();
              const changed = sql.replace(allNull[0], () => `(${identifier})`);
              return changed.replace("CREATE TABLE scope_drains (", () => `CREATE TABLE scope_drains (\n${identifier} INTEGER,`);
            }
            const compact = exact.replace(/\s+/gu, "");
            const payload = decoy === "double" ? `"${compact}" TEXT,` : decoy === "backtick" ? `\`${compact}\` TEXT,` :
              decoy === "bracket" ? `[${compact}] TEXT,` : decoy === "literal" ? `decoy TEXT DEFAULT '${compact.replaceAll("'", "''")}',` :
                decoy === "bare-CR" ? `-- ignored\r${exact.replace(/\s+/gu, " ")}\n` : `fused${compact.replace(/[^a-zA-Z0-9_]/gu, "")}tail TEXT,`;
            const changed = sql.replace(exact, () => target === "CHECK" ? "CHECK (1)" : exact.replace("DEFERRABLE INITIALLY DEFERRED", ""));
            return changed.replace("CREATE TABLE scope_drains (", () => `CREATE TABLE scope_drains (\n${payload}`);
          });
          refused(h, target === "CHECK" ? /lacks its exact ownership CHECK/ : /lacks its deferred concrete-child FK/);
        } finally { h.db.close(); }
      });
    }
  }
  for (const recovery of [false, true]) {
    test(`${driver}: ${recovery ? "recovery" : "rotate"} attached STRICT decoy never blesses main`, async t => {
      const h = await complete(t, driver);
      const table = recovery ? "mutations" : "scope_drains";
      try {
        if (recovery) remove(h, RECOVERY); else bare(h);
        corrupt(h, table, sql => sql.replace(/\) STRICT(?:, WITHOUT ROWID)?$/u, ")"));
        h.db.exec(`ATTACH DATABASE ':memory:' AS decoy; CREATE TABLE decoy.${table}(sentinel TEXT) STRICT`);
        refused(h, /rejects attached databases/, recovery);
        h.db.exec("DETACH DATABASE decoy"); refused(h, new RegExp(`parent ${table} must be STRICT`), recovery);
      } finally { h.db.close(); }
    });
    for (const sql of recovery ? [
      "CREATE TEMP TABLE FLEET_SCOPE_CLAIM_RECOVERY(sentinel TEXT)",
      "CREATE TEMP TRIGGER decoy BEFORE UPDATE ON main.fleet_scope_command_claim BEGIN SELECT 1; END",
      "CREATE TRIGGER decoy BEFORE UPDATE ON FLEET_SCOPE_CLAIM_RECOVERY BEGIN SELECT 1; END",
      "CREATE INDEX decoy ON fleet_scope_claim_recovery(state)",
    ] : [
      "CREATE TEMP TABLE FLEET_ROTATE_OPERATION(sentinel TEXT)",
      "CREATE TEMP TRIGGER decoy BEFORE UPDATE ON main.workspace_operations BEGIN SELECT 1; END",
      "CREATE TRIGGER decoy BEFORE UPDATE ON FLEET_ROTATE_OPERATION BEGIN SELECT 1; END",
      "CREATE INDEX decoy ON fleet_rotate_operation(state)",
      "CREATE TRIGGER decoy INSTEAD OF INSERT ON fleet_rotate_concrete_child BEGIN SELECT 1; END",
      "CREATE TRIGGER decoy BEFORE UPDATE ON fleet_scope_command_claim BEGIN SELECT 1; END",
    ]) {
      test(`${driver}: exact ${recovery ? "recovery" : "rotate"} namespace refuses ${sql}`, async t => {
        const h = await complete(t, driver);
        try {
          h.db.exec(sql);
          assert.throws(() => recovery ? assertScopeClaimRecoveryAuthoritySchemaV12(facade(h), "session") :
            assertRotateAuthoritySchemaV12(facade(h), "session"),
          sql.includes("TEMP") ? /rejects TEMP objects/ : /unexpected owned auxiliary objects/);
        } finally { h.db.close(); }
      });
    }
    test(`${driver}: every ${recovery ? "recovery" : "rotate"} trigger is exact and mandatory`, async t => {
      const h = await complete(t, driver);
      try {
        const names: readonly string[] = recovery ? RECOVERY : ROTATE;
        const objects = schema(h).filter(row => row.type === "trigger" && names.includes(String(row.name)));
        assert.equal(objects.length, recovery ? 8 : 46);
        for (const row of objects) for (const mode of ["missing", "rewritten"] as const) {
          await t.test(`${row.name}: ${mode}`, () => {
            h.db.exec("SAVEPOINT negative_trigger");
            try {
              h.db.exec(`DROP TRIGGER ${JSON.stringify(row.name)}`);
              if (mode === "rewritten") h.db.exec(`CREATE TRIGGER ${JSON.stringify(row.name)} BEFORE UPDATE ON ${JSON.stringify(row.tbl_name)} BEGIN SELECT 1; END`);
              assert.throws(() => recovery ? assertScopeClaimRecoveryAuthoritySchemaV12(facade(h), "session") :
                assertRotateAuthoritySchemaV12(facade(h), "session"), /objects are missing|object mismatch|auxiliary object mismatch/);
            } finally { h.db.exec("ROLLBACK TO negative_trigger; RELEASE negative_trigger"); }
            full(h);
          });
        }
      } finally { h.db.close(); }
    });
    test(`${driver}: ${recovery ? "recovery" : "rotate"} late collision retains outer writes only`, async t => {
      const h = await complete(t, driver);
      try {
        if (recovery) remove(h, RECOVERY); else bare(h);
        const name = recovery ? RECOVERY[RECOVERY.length - 1]! : "startup_orphan_recovery_rotate_owned_retained";
        h.db.exec(`CREATE TRIGGER ${JSON.stringify(name)} BEFORE UPDATE ON mutations BEGIN SELECT 1; END`);
        h.db.exec("CREATE TABLE outer_marker(value TEXT PRIMARY KEY) STRICT; BEGIN IMMEDIATE; INSERT INTO outer_marker VALUES('survives')");
        refused(h, new RegExp(`${name} already exists`, "i"), recovery);
        assert.equal("isTransaction" in h.db ? h.db.isTransaction : h.db.inTransaction, true);
        h.db.exec("COMMIT");
        assert.deepEqual(h.all("SELECT value FROM outer_marker").map(row => row.value), ["survives"]);
      } finally { rollback(h); h.db.close(); }
    });
  }
  test(`${driver}: every shared trigger rejects independent target/name/NULL-safe/retention drift`, async t => {
    const h = await complete(t, driver);
    try {
      for (const [index, table] of PARENTS.entries()) {
        for (const mode of ["rename", "target", "null-safe", "omitted", "retention"] as const) {
          await t.test(`${table}: ${mode}`, () => {
            const name = `${table}_rotate_${mode === "retention" ? "owned_retained" : "ownership_immutable"}`;
            const original = String(h.all("SELECT sql FROM sqlite_schema WHERE name=?", [name])[0]!.sql);
            const changed = mode === "rename" ? original.replace(name, name + "_bad") : mode === "target" ?
              original.replace(`ON ${table}`, `ON ${PARENTS[(index + 1) % PARENTS.length]}`) : mode === "null-safe" ?
                original.replace(" IS NOT ", " <> ") : mode === "retention" ?
                  original.replace("WHEN OLD.rotate_operation_id IS NOT NULL", "WHEN 1") :
                  `CREATE TRIGGER ${name} BEFORE UPDATE OF rotate_operation_id ON ${table}
                    WHEN NEW.rotate_operation_id IS NOT OLD.rotate_operation_id
                    BEGIN SELECT RAISE(ABORT, 'omitted columns'); END`;
            assert.notEqual(changed, original);
            h.db.exec("SAVEPOINT shared_trigger_mutant");
            try {
              h.db.exec(`DROP TRIGGER ${name}`); h.db.exec(changed);
              assert.throws(() => assertRotateAuthoritySchemaV12(facade(h), "session"),
                mode === "rename" ? /objects are missing/ : /object mismatch/);
            } finally { h.db.exec("ROLLBACK TO shared_trigger_mutant; RELEASE shared_trigger_mutant"); }
            full(h);
          });
        }
      }
    } finally { h.db.close(); }
  });
  for (const mode of ["ownership column", "null mirror", "present mirror", "self id", "FK order"] as const) {
    test(`${driver}: actual complete claim DDL rejects ${mode} corruption on the same handle`, async t => {
      const h = await complete(t, driver);
      try {
        const auxiliaries = schema(h).filter(row => row.tbl_name === "fleet_scope_command_claim" && row.type !== "table");
        corrupt(h, "fleet_scope_command_claim", sql => mode === "ownership column" ?
          sql.replaceAll("rotate_immutable_child_digest", "rotate_immutable_child_digest_bad") : mode === "null mirror" ?
            sql.replace("AND rotate_immutable_child_digest IS NULL)", "AND 1)") : mode === "present mirror" ?
              sql.replace(/AND rotate_immutable_child_digest IS NOT NULL\s+AND rotate_step_ordinal = 1/u, "AND rotate_step_ordinal = 1") :
              mode === "self id" ? sql.replace("AND rotate_child_authority_id = claim_id", "AND 1") :
                sql.replace(/rotate_creator_executor_epoch, rotate_creator_deployment_epoch,\s+rotate_immutable_child_digest\s+\) REFERENCES fleet_rotate_child_ref/u,
                  "rotate_creator_deployment_epoch, rotate_creator_executor_epoch, rotate_immutable_child_digest) REFERENCES fleet_rotate_child_ref"));
        for (const row of auxiliaries) h.db.exec(String(row.sql));
        assert.throws(() => assertRotateAuthoritySchemaV12(facade(h), "session"),
          /scope-command authority object mismatch: fleet_scope_command_claim/);
      } finally { h.db.close(); }
    });
  }
  for (const object of [
    ["table", "fleet_rotate_operation_key"], ["table", "fleet_rotate_operation"],
    ["table", "fleet_rotate_preflight_filesystem"], ["table", "fleet_rotate_child_ref"],
    ["table", "fleet_rotate_recovery"], ["view", "fleet_rotate_concrete_child"],
    ["table", "fleet_scope_claim_recovery"],
  ] as const) {
    test(`${driver}: required ${object[0]} ${object[1]} cannot disappear`, async t => {
      const h = await complete(t, driver);
      try {
        h.db.exec(`DROP ${object[0]} ${object[1]}`);
        assert.throws(() => full(h), object[1] === "fleet_rotate_operation" || object[1] === "fleet_rotate_child_ref" ?
          new RegExp(`scope-command parent ${object[1]}\\.operation_id is incompatible`) : /objects are missing/);
      } finally { h.db.close(); }
    });
  }
}
