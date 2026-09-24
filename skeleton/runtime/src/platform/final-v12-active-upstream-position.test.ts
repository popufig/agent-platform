/** Stage-4 metadata checks against frozen P/R/A owners; never publication credit. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FINAL_V12_ACTIVE_POSITIONS } from "./final-v12-active-position-manifest.ts";
import type { FinalV12ActivePosition } from "./final-v12-active-position-manifest.ts";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

const sources = [
  ["P_PROFILE", "platform/sandbox-profile-v1.ts", ["PLATFORM_SANDBOX_PROFILES_FINAL_V12_SQL", "PLATFORM_SANDBOX_PROFILES_FINAL_V12_TRIGGERS"]],
  ["P_MODEL", "platform/canonical-final-v12-model-profile.ts", ["PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_SQL", "PLATFORM_AUTHORITY_STATE_MODEL_PROFILE_V12_TRIGGERS"]],
  ["P_SERVICE", "platform/service-principal-namespace-v12-schema.ts", ["SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS"]],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-agent-assets-v12-schema.ts", ["REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS"]],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-configuration-c-v12-schema.ts", ["REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS"]],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-identity-ingress-v12-schema.ts", ["REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_OBJECTS"]],
  ["R_ASSERTION_ACTION_OPERATION_AUDIT", "platform/registry-admin-policy-v12-schema.ts", ["REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS"]],
  ["R_OPERATIONS_CROSS_GUARDS", "platform/registry-operations-cross-guards-v12-schema.ts", ["REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS"]],
  ["A_LOCAL", "deployment-binding-authority-v4-schema.ts", ["A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT"]],
] as const;
const stringify = (v: unknown) => JSON.stringify(v, (_, x: unknown) => typeof x === "bigint" ? Number(x) : x);
const na = ["NOT_APPLICABLE"];

const publicSources = [
  ...sources.map(([group, path]) => [group, path] as const),
  ["P_SERVICE", "platform/service-principal-seed-v1.ts"],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-configuration-v2.ts"],
  ["R_SESSION_WEB_C_ASSET", "platform/identity-ingress-crypto-v2.ts"],
  ["R_SESSION_WEB_C_ASSET", "platform/registry-agent-assets-v2.ts"],
  ["R_ASSERTION_ACTION_OPERATION_AUDIT", "platform/registry-admin-policy-v12.ts"],
  ["R_OPERATIONS", "platform/registry-agent-assets-v12-operations.ts"],
  ["R_OPERATIONS", "platform/registry-agent-configuration-v12-operations.ts"],
  ["A_LOCAL", "deployment-binding-v4.ts"],
  ["A_LOCAL", "deployment-binding-v4-authority.ts"],
  ["A_LOCAL", "deployment-binding-file-v4.ts"],
  ["A_LOCAL", "deployment-binding-repair-v4.ts"],
  ["TEMPORAL_CARRIER", "platform/final-v12-unknown-commit-temporal-carrier.ts"],
] as const;

for (const [group, path] of publicSources) {
  test(`upstream public declarations are complete and source-backed: ${path}`, () => {
    const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
    const declarations = [...source.matchAll(/^export\s+(?:async\s+)?(const|function|interface|type|class)\s+([A-Za-z_][A-Za-z0-9_]*)/gmu)];
    assert.ok(declarations.length > 0);
    const verify = (positions: readonly FinalV12ActivePosition[]) => {
      const actual = positions.filter(p => p.module_path === "skeleton/runtime/src/" + path && p.record_kind === "OWNER_CONTRACT");
      assert.deepEqual(actual.map(p => p.owned_export_or_operation).sort(), declarations.map(m => m[2]!).sort(), "exact public declaration set");
      for (const declaration of declarations) {
        const p = actual.find(p => p.owned_export_or_operation === declaration[2])!;
        assert.equal(p.owner_group, group, "public declaration owner");
        assert.equal(p.constraint_signatures.length, 1);
        const signature = p.constraint_signatures[0]!;
        assert.ok(signature.startsWith(declaration[1] === "const" ? declaration[2]! : declaration[0]!), "complete declaration prefix");
        assert.ok(signature.length > declaration[2]!.length && source.includes(signature), "complete source-backed declaration");
        assert.deepEqual(p.sql_statements, na);
      }
    };
    verify(FINAL_V12_ACTIVE_POSITIONS);
    const target = FINAL_V12_ACTIVE_POSITIONS.find(p => p.module_path === "skeleton/runtime/src/" + path && p.record_kind === "OWNER_CONTRACT")!;
    assert.throws(() => verify(FINAL_V12_ACTIVE_POSITIONS.filter(p => p !== target)), /exact public declaration set/u);
    assert.throws(() => verify([...FINAL_V12_ACTIVE_POSITIONS, target]), /exact public declaration set/u);
    assert.throws(() => verify(FINAL_V12_ACTIVE_POSITIONS.map(p => p === target ? { ...p, owner_group:"B3" } : p)), /public declaration owner/u);
    assert.throws(() => verify(FINAL_V12_ACTIVE_POSITIONS.map(p => p === target ? { ...p, constraint_signatures:[p.owned_export_or_operation] } : p)), /complete (?:declaration prefix|source-backed declaration)/u);
  });
}

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const [group, path, exports] of sources) {
    test(`${driver}: upstream physical positions for ${path}`, async t => {
      const h = await createRealSessionGraphV12(t, driver);
      const module = await import(new URL("../" + path, import.meta.url).href) as Record<string, unknown>;
      const declarations = exports.flatMap(key => {
        const value = module[key];
        return Array.isArray(value) ? value as unknown[] : [value];
      }).map(value => {
        if (typeof value !== "string") return value as { name: string; sql: string };
        const name = /^\s*CREATE (?:TABLE|TRIGGER|INDEX|VIEW) ([a-z_][a-z0-9_]*)\b/u.exec(value)?.[1];
        assert.ok(name, "exact unquoted declaration name"); return { name, sql: value };
      });
      const positions = FINAL_V12_ACTIVE_POSITIONS.filter(p => p.module_path === "skeleton/runtime/src/" + path && p.record_kind.startsWith("PHYSICAL_"));
      assert.deepEqual(positions.map(p => p.owned_export_or_operation).sort(), declarations.map(o => o.name).sort(), "exact upstream object set");
      for (const p of positions) {
        const name = p.owned_export_or_operation;
        const o = h.all("SELECT type,tbl_name,sql FROM main.sqlite_schema WHERE name=?", [name])[0]!;
        assert.ok(o, name);
        const expectedGroup = path === "platform/registry-admin-policy-v12-schema.ts" &&
          ["platform_sessions", "web_session_bindings", "web_conversations"].includes(String(o.tbl_name)) ? "R_SESSION_WEB_C_ASSET" : group;
        assert.equal(p.owner_group, expectedGroup, name);
        assert.equal(p.record_kind, "PHYSICAL_" + String(o.type).toUpperCase());
        const columns = o.type === "table" || o.type === "view" ? h.all("SELECT * FROM pragma_table_xinfo(?) ORDER BY cid", [name]) : [];
        assert.deepEqual(p.projection_columns, columns.length ? columns.map(c => String(c.name)) : na, name);
        const keys = o.type !== "table" ? na : [stringify({
          foreignKeys: h.all("SELECT * FROM pragma_foreign_key_list(?) ORDER BY id,seq", [name]),
          indexes: h.all("SELECT * FROM pragma_index_list(?) ORDER BY name COLLATE BINARY", [name]).map(i => ({
            ...i, columns: h.all("SELECT * FROM pragma_index_xinfo(?) ORDER BY seqno", [String(i.name)]),
          })),
        })];
        assert.deepEqual(p.parent_keys, keys, name);
        assert.deepEqual(p.constraint_signatures, [stringify({ table: o.tbl_name, columns, sql_sha256:createHash("sha256").update(String(o.sql)).digest("hex") })], name);
        assert.deepEqual(p.sql_statements, [o.sql], name);
      }
    });
  }
  test(`${driver}: all active physical objects are uniquely covered without the Stage-6 catalog`, async t => {
    const h = await createRealSessionGraphV12(t, driver);
    const later = new Set(["platform_schema_migrations", "platform_schema_migrations_no_update", "platform_schema_migrations_no_replace", "platform_schema_migrations_no_delete"]);
    const expected = h.all("SELECT name FROM main.sqlite_schema WHERE sql IS NOT NULL").map(r => String(r.name)).filter(n => !later.has(n)).sort();
    const actual = FINAL_V12_ACTIVE_POSITIONS.filter(p => p.record_kind.startsWith("PHYSICAL_")).map(p => p.owned_export_or_operation).sort();
    assert.deepEqual(actual, expected, "exhaustive actual physical object set");
    assert.equal(new Set(actual).size, actual.length);
    assert.equal(FINAL_V12_ACTIVE_POSITIONS.some(p => p.module_path.endsWith("control-plane-publication-catalog-v12.ts")), false);
    assert.ok(FINAL_V12_ACTIVE_POSITIONS.every(p => p.root_sha256 === ""));
  });
}
