// Preparation-only discovery over complete imported owners, never publication or final closure credit.
// Run with pinned Node/tsx and an isolated runtime; draft flags add whole owners cumulatively.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const runtime = realpathSync(process.argv[2]);
assert.match(runtime, /^\/.*\/skeleton\/runtime$/u, "explicit runtime required; discovery installs only in memory");
assert.ok(process.argv.length === 3 || (process.argv.length === 4 &&
  ["--route-draft", "--lifecycle-draft", "--startup-draft", "--workspace-draft", "--retirement-draft", "--cross-guards-draft"].includes(process.argv[3])));
const require = createRequire(pathToFileURL(resolve(runtime, "package.json")));
const BetterSqlite = require("better-sqlite3");
const sources = [];
async function owner(path) {
  const absolute = resolve(runtime, "src", path);
  const bytes = readFileSync(absolute);
  sources.push({ path: "src/" + path, sha256: createHash("sha256").update(bytes).digest("hex") });
  return import(pathToFileURL(absolute).href);
}
const registry = await owner("platform/registry-admin-policy-v12-publication-contribution.ts");
const sandbox = await owner("platform/sandbox-profile-v1.ts");
const model = await owner("platform/canonical-final-v12-model-profile.ts");
const binding = await owner("deployment-binding-authority-v4-schema.ts");
const fragments = [...registry.REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS];
for (const [path, exported] of [
  ["platform/session-proof-ledger-v12-schema.ts", "SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT"],
  ["platform/session-execution-v12-schema.ts", "SESSION_EXECUTION_V12_SCHEMA_FRAGMENT"],
  ["platform/session-genesis-v12.ts", "B1_SESSION_GENESIS_V12_SCHEMA_FRAGMENT"],
  ["platform/session-mutation-v12-schema.ts", "SESSION_MUTATION_V12_SCHEMA_FRAGMENT"],
  ["platform/session-interaction-event-v12-schema.ts", "SESSION_INTERACTION_EVENT_V12_SCHEMA_FRAGMENT"],
  ["platform/session-tree-navigation-v12-schema.ts", "SESSION_TREE_NAVIGATION_V12_SCHEMA_FRAGMENT"],
  ["platform/session-transcript-action-v12-schema.ts", "SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_FRAGMENT"],
  ["platform/assertion-consumption-v12.ts", "ASSERTION_CONSUMPTION_V12_SCHEMA_FRAGMENT"],
  ["platform/ordinary-admin-mutation-purposes-v12-schema.ts", "ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT"],
]) fragments.push((await owner(path))[exported]);
if (["--route-draft", "--lifecycle-draft", "--startup-draft", "--workspace-draft", "--retirement-draft", "--cross-guards-draft"].includes(process.argv[3])) {
  fragments.push((await owner("platform/session-route-v12-schema.ts")).SESSION_ROUTE_V12_SCHEMA_FRAGMENT);
}
if (["--lifecycle-draft", "--startup-draft", "--workspace-draft", "--retirement-draft", "--cross-guards-draft"].includes(process.argv[3])) {
  fragments.push((await owner("platform/session-lifecycle-v12-schema.ts")).SESSION_LIFECYCLE_V12_SCHEMA_FRAGMENT);
}
if (["--startup-draft", "--workspace-draft", "--retirement-draft", "--cross-guards-draft"].includes(process.argv[3])) {
  fragments.push((await owner("platform/session-startup-v12-schema.ts")).SESSION_STARTUP_V12_SCHEMA_FRAGMENT);
}
if (["--workspace-draft", "--retirement-draft", "--cross-guards-draft"].includes(process.argv[3])) {
  fragments.push((await owner("platform/session-workspace-v12-schema.ts")).SESSION_WORKSPACE_V12_SCHEMA_FRAGMENT);
}
let rotateOwner, recoveryOwner;
if (["--retirement-draft", "--cross-guards-draft"].includes(process.argv[3])) {
  fragments.push((await owner("platform/session-retirement-v12-schema.ts")).SESSION_RETIREMENT_V12_SCHEMA_FRAGMENT);
  rotateOwner = await owner("rotate-authority-schema-v12.ts");
  recoveryOwner = await owner("scope-claim-recovery-authority-schema-v12.ts");
  await owner("scope-command-authority-schema-v12.ts");
  await owner("scope-command-rotate-composition-schema-v12.ts");
}

const crossGuards = process.argv[3] === "--cross-guards-draft"
  ? await owner("platform/session-authority-v12-cross-guards.ts") : undefined;

const outcomes = [];
for (const [driver, db] of [
  ["node:sqlite", new DatabaseSync(":memory:")],
  ["better-sqlite3", new BetterSqlite(":memory:")],
]) {
  try {
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; " +
      "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; PRAGMA query_only=OFF");
    const facade = Object.freeze({
      execute(sql, bindings = []) { assert.deepEqual(bindings, []); db.exec(sql); },
      queryOne() { assert.fail("no installation-time data-read fiction"); },
      queryAll() { assert.fail("no installation-time data-read fiction"); },
      withSavepoint() { assert.fail("no installation-time transaction fiction"); },
    });
    db.exec("BEGIN IMMEDIATE");
    for (const fragment of fragments) fragment.install(facade);
    for (const sql of [
      sandbox.PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL,
      ...sandbox.PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
      model.PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL,
      ...model.PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,
      ...binding.A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT,
    ]) db.exec(sql);
    db.exec("COMMIT");

    let compositionAttempt = null;
    if (rotateOwner && recoveryOwner) {
      const completed = [];
      const installFacade = Object.freeze({
        exec(sql) { db.exec(sql); },
        prepare(sql) {
          const statement = db.prepare(sql);
          return Object.freeze({
            all(...bindings) { return statement.all(...bindings).map(row => ({ ...row })); },
            get(...bindings) { const row = statement.get(...bindings); return row && { ...row }; },
          });
        },
      });
      db.exec("SAVEPOINT diagnostic_complete_composition");
      try {
        rotateOwner.installRotateAuthoritySchemaV12(installFacade);
        completed.push("rotate+nested-scope");
        recoveryOwner.installScopeClaimRecoveryAuthoritySchemaV12(installFacade);
        completed.push("scope-recovery+composition");
        if (crossGuards) {
          crossGuards.SESSION_AUTHORITY_V12_CROSS_GUARD_FRAGMENT.install(facade);
          completed.push("cross-owner-guards");
        }
        db.exec("RELEASE diagnostic_complete_composition");
        compositionAttempt = { status: "INSTALLED", completed };
      } catch (error) {
        db.exec("ROLLBACK TO diagnostic_complete_composition");
        db.exec("RELEASE diagnostic_complete_composition");
        compositionAttempt = { status: "REJECTED_AND_ROLLED_BACK", completed,
          code: error.code ?? null, message: error.message };
      }
    }

    const objects = db.prepare("SELECT type,name,tbl_name,sql FROM main.sqlite_schema " +
      "WHERE sql IS NOT NULL ORDER BY type COLLATE BINARY,name COLLATE BINARY").all().map(row => ({ ...row }));
    const tables = objects.filter(row => row.type === "table").map(row => row.name);
    const present = new Set(tables);
    const readableRelations = new Set(objects.filter(row => row.type === "table" || row.type === "view")
      .map(row => row.name));
    const ledger = tables.map(table => {
      const foreignKeys = db.prepare("SELECT * FROM pragma_foreign_key_list(?) ORDER BY id,seq")
        .all(table).map(row => ({ ...row }));
      const indexes = db.prepare("SELECT * FROM pragma_index_list(?) ORDER BY name COLLATE BINARY")
        .all(table).map(row => ({ ...row, columns: db.prepare("SELECT * FROM pragma_index_xinfo(?) ORDER BY seqno")
          .all(row.name).map(column => ({ ...column })) }));
      return { table, columns: db.prepare("SELECT * FROM pragma_table_xinfo(?) ORDER BY cid")
        .all(table).map(row => ({ ...row })), foreignKeys, indexes };
    });
    const missingEdges = ledger.flatMap(({ table, foreignKeys }) => {
      const groups = new Map();
      for (const edge of foreignKeys) {
        if (present.has(edge.table)) continue;
        if (!groups.has(edge.id)) groups.set(edge.id, { child: table, parent: edge.table, id: edge.id,
          sourceColumns: [], targetColumns: [], onUpdate: edge.on_update, onDelete: edge.on_delete });
        const group = groups.get(edge.id);
        group.sourceColumns.push(edge.from);
        group.targetColumns.push(edge.to);
      }
      return [...groups.values()];
    });
    const presentParentKeyGaps = ledger.flatMap(({ table, foreignKeys }) => {
      const groups = new Map();
      for (const edge of foreignKeys) {
        if (!present.has(edge.table)) continue;
        if (!groups.has(edge.id)) groups.set(edge.id, { child: table, parent: edge.table, id: edge.id,
          sourceColumns: [], targetColumns: [] });
        const group = groups.get(edge.id);
        group.sourceColumns.push(edge.from);
        group.targetColumns.push(edge.to);
      }
      return [...groups.values()].filter(edge => {
        const parent = ledger.find(row => row.table === edge.parent);
        const keys = parent.indexes.filter(index => index.unique === 1 && index.partial === 0)
          .map(index => index.columns.filter(column => column.key === 1));
        const indexed = keys.some(key => key.length === edge.targetColumns.length &&
          key.every((column, offset) => column.name === edge.targetColumns[offset] && column.coll === "BINARY"));
        // An INTEGER PRIMARY KEY rowid alias has no separate index.
        const pk = parent.columns.filter(column => column.pk > 0).sort((a,b) => a.pk-b.pk);
        const integerPrimary = pk.length === 1 && pk[0].type === "INTEGER" && edge.targetColumns.length === 1 &&
          pk[0].name === edge.targetColumns[0];
        return !indexed && !integerPrimary;
      });
    });
    // This is a lexical discovery aid only. Triggers/views still need actual prepare and execution.
    const lexicalMissingReferences = objects.flatMap(object => {
      const withoutLiterals = object.sql.replace(/'(?:''|[^'])*'/gu, "''");
      const references = [...withoutLiterals.matchAll(/\b(?:REFERENCES|FROM|JOIN|UPDATE|INTO)\s+(?:main\.)?([a-z_][a-z0-9_]*)/giu)]
        .map(match => match[1].toLowerCase());
      return [...new Set(references)].filter(name => !readableRelations.has(name) &&
        !["on", "of", "set", "sqlite_schema"].includes(name))
        .map(name => ({ object: object.name, possibleMissingRelation: name }));
    });
    const rowChanges = db.prepare("SELECT total_changes() AS n").get().n;
    assert.equal(rowChanges, 0);
    let profileParentPrepare = null;
    if (["--lifecycle-draft", "--startup-draft", "--workspace-draft", "--retirement-draft", "--cross-guards-draft"].includes(process.argv[3])) {
      try {
        // EXPLAIN compiles bytecode only: no DELETE, trigger body or authority row is executed.
        const rows = db.prepare("EXPLAIN DELETE FROM main.platform_sandbox_profiles WHERE 0").all();
        profileParentPrepare = { status: "COMPILED", bytecodeRows: rows.length };
      } catch (error) {
        profileParentPrepare = { status: "REJECTED", code: error.code ?? null, message: error.message };
      }
      assert.equal(db.prepare("SELECT total_changes() AS n").get().n, 0);
    }
    const statementPreparation = [];
    if (["--retirement-draft", "--cross-guards-draft"].includes(process.argv[3]) && compositionAttempt?.status === "INSTALLED") {
      for (const { table, columns } of ledger) {
        const quoted = JSON.stringify(table);
        const assignments = columns.filter(column => column.hidden === 0)
          .map(column => `${JSON.stringify(column.name)} = ${JSON.stringify(column.name)}`).join(", ");
        for (const [operation, sql] of [
          ["INSERT", `EXPLAIN INSERT INTO main.${quoted} DEFAULT VALUES`],
          ["UPDATE", `EXPLAIN UPDATE main.${quoted} SET ${assignments} WHERE 0`],
          ["DELETE", `EXPLAIN DELETE FROM main.${quoted} WHERE 0`],
        ]) {
          try {
            const rows = db.prepare(sql).all();
            statementPreparation.push({ table, operation, status: "COMPILED", bytecodeRows: rows.length });
          } catch (error) {
            statementPreparation.push({ table, operation, status: "REJECTED", code: error.code ?? null,
              message: error.message });
          }
        }
      }
      assert.equal(db.prepare("SELECT total_changes() AS n").get().n, 0);
    }
    outcomes.push({ driver, sqlite: db.prepare("SELECT sqlite_version() AS v").get().v,
      objectCount: objects.length, tableCount: tables.length, rowChanges,
      objects: objects.map(({ type, name, tbl_name, sql }) => ({ type, name, table: tbl_name,
        sqlSha256: createHash("sha256").update(sql).digest("hex") })),
      ledger, missingEdges, presentParentKeyGaps, profileParentPrepare, compositionAttempt, lexicalMissingReferences,
      statementPreparation });
  } finally { db.close(); }
}
assert.deepEqual(outcomes[0].ledger, outcomes[1].ledger);
assert.deepEqual(outcomes[0].objects, outcomes[1].objects);
assert.deepEqual(outcomes[0].missingEdges, outcomes[1].missingEdges);
assert.deepEqual(outcomes[0].presentParentKeyGaps, outcomes[1].presentParentKeyGaps);
assert.deepEqual(outcomes[0].compositionAttempt, outcomes[1].compositionAttempt);
console.log(JSON.stringify({ status: "INCOMPLETE_DRAFT_DISCOVERY_ONLY", runtime, sources,
  limits: ["No final schema closure", "No scope/rotate/recovery installer credit",
    "No real-parent row transaction credit", "No final layout benchmark", "No reviewed annex",
    "Schema composition alone does not prove B1 binding-last graph or operational writer/reopen behavior"], outcomes }, null, 2));
