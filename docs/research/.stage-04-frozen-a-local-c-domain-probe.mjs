// Read-only source diagnosis. All SQL runs against disposable in-memory databases.
// This is not a final-parent fixture, a repaired postimage or Stage-4 RED/GREEN credit.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS } from "../../skeleton/runtime/src/platform/registry-admin-policy-v12-publication-contribution.ts";
import { REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS } from "../../skeleton/runtime/src/platform/registry-configuration-c-v12-schema.ts";
import { A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT } from "../../skeleton/runtime/src/deployment-binding-authority-v4-schema.ts";
import { PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS } from "../../skeleton/runtime/src/platform/sandbox-profile-v1.ts";
import { PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS } from "../../skeleton/runtime/src/platform/canonical-final-v12-model-profile.ts";

const require = createRequire(new URL("../../skeleton/runtime/package.json", import.meta.url));
const BetterSqlite = require("better-sqlite3");
const pins = [
  ["skeleton/runtime/src/deployment-binding-authority-v4-schema.ts", "655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f"],
  ["skeleton/runtime/src/deployment-binding-v4-authority.ts", "5b04de0d7acb4e03082be8c890d7711bac5b910028349a5bc47c8b2884cf6bb2"],
  ["docs/research/stage-04-transitive-parent-supplemental-scope-packet-20260909.md", "61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd"],
];
for (const [path, expected] of pins) {
  const bytes = readFileSync(new URL("../../" + path, import.meta.url));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), expected, path);
}

function columnCheck(sql, column) {
  const declaration = new RegExp(`\\n +${column} TEXT COLLATE BINARY NOT NULL CHECK `, "u").exec(sql);
  assert.ok(declaration, `exact NOT NULL BINARY declaration for ${column}`);
  const start = declaration.index + declaration[0].length;
  assert.equal(sql[start], "(");
  let depth = 0;
  let quote = null;
  for (let i = start; i < sql.length; i++) {
    const c = sql[i];
    if (quote !== null) {
      if (c === quote && sql[i + 1] === quote) i++;
      else if (c === quote) quote = null;
    } else if (c === "'" || c === '"') quote = c;
    else if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return sql.slice(start, i + 1);
  }
  assert.fail("unterminated exact CHECK");
}

const parentSql = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.find(
  (object) => object.type === "table" && object.name === "platform_agent_config_versions",
).sql;
const childSql = A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT.find(
  (sql) => sql.startsWith("CREATE TABLE fleet_deployment_binding_members "),
);
const parentCheck = columnCheck(parentSql, "resolved_bundle_digest");
const childCheck = columnCheck(childSql, "resolved_bundle_digest");
// Necessary length conjuncts provide the universal disjointness argument, not merely sampled values.
assert.match(parentCheck, /length\(CAST\("resolved_bundle_digest" AS BLOB\)\) = 64/u);
assert.match(childCheck, /length\(CAST\(resolved_bundle_digest AS BLOB\)\) = 71/u);

for (const [driver, db] of [
  ["node:sqlite", new DatabaseSync(":memory:")],
  ["better-sqlite3", new BetterSqlite(":memory:")],
]) {
  try {
    db.exec("PRAGMA foreign_keys=ON; PRAGMA recursive_triggers=ON; PRAGMA trusted_schema=OFF; " +
      "PRAGMA ignore_check_constraints=OFF; PRAGMA defer_foreign_keys=OFF; PRAGMA query_only=OFF");
    const sql = {
      execute(statement, bindings = []) {
        assert.deepEqual(bindings, [], "schema-only installation");
        db.exec(statement);
      },
      queryOne() { assert.fail("no row read callback during fragment installation"); },
      queryAll() { assert.fail("no row read callback during fragment installation"); },
      withSavepoint() { assert.fail("no nested callback during fragment installation"); },
    };
    db.exec("BEGIN IMMEDIATE");
    for (const fragment of REGISTRY_ADMIN_POLICY_V12_PUBLICATION_FRAGMENTS) fragment.install(sql);
    for (const statement of [
      PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL, ...PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS,
      PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL, ...PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS,
      ...A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT,
    ]) db.exec(statement);
    db.exec("COMMIT");
    for (const [name, expected] of [
      ["platform_agent_config_versions", parentSql], ["fleet_deployment_binding_members", childSql],
    ]) assert.equal(db.prepare("SELECT sql FROM main.sqlite_schema WHERE name=?").get(name).sql, expected);

    const fk = db.prepare("PRAGMA main.foreign_key_list(fleet_deployment_binding_members)").all()
      .filter((row) => row.table === "platform_agent_config_versions").sort((a, b) => a.seq - b.seq);
    const columns = ["org_id", "agent_id", "config_version", "configuration_digest", "resolved_bundle_digest"];
    assert.deepEqual(fk.map((row) => [row.from, row.to]), columns.map((name) => [name, name]));
    const matrix = ["a".repeat(64), "sha256:" + "a".repeat(64)].map((value) => {
      const row = db.prepare(`WITH proposed(resolved_bundle_digest) AS (VALUES (?))
        SELECT length(CAST(resolved_bundle_digest AS BLOB)) AS bytes,
          ${parentCheck} AS parent_accepts, ${childCheck} AS child_accepts FROM proposed`).get(value);
      return { ...row };
    });
    assert.deepEqual(matrix, [
      { bytes: 64, parent_accepts: 1, child_accepts: 0 },
      { bytes: 71, parent_accepts: 0, child_accepts: 1 },
    ]);
    assert.equal(db.prepare("SELECT total_changes() AS n").get().n, 0);
    console.log(JSON.stringify({
      driver, sqlite: db.prepare("SELECT sqlite_version() AS version").get().version,
      exactFrozenTables: true, foreignKeys: db.prepare("PRAGMA foreign_keys").get().foreign_keys,
      exactSameNamedFiveColumnForeignKey: true, matrix, rowChanges: 0,
      conclusion: "NON_NULL_BINARY_PARENT_CHILD_DOMAINS_DISJOINT_64_VS_71",
    }));
  } finally { db.close(); }
}
