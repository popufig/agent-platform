/** Private real-schema checks for the Stage-4 physical manifest, not global publication. */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { FINAL_V12_ACTIVE_POSITIONS, type FinalV12ActivePosition } from "./final-v12-active-position-manifest.ts";
import { createRealSessionGraphV12 } from "./session-authority-v12-real-session-test-support.ts";

const owners = [
  ["platform/session-mutation-v12-schema.ts", "SESSION_MUTATION_V12_SCHEMA_OBJECTS"],
  ["platform/session-interaction-event-v12-schema.ts", "SESSION_INTERACTION_EVENT_V12_SCHEMA_OBJECTS"],
  ["platform/session-tree-navigation-v12-schema.ts", "SESSION_TREE_NAVIGATION_V12_SCHEMA_OBJECTS"],
  ["platform/session-route-v12-schema.ts", "SESSION_ROUTE_V12_SCHEMA_OBJECTS"],
  ["platform/session-lifecycle-v12-schema.ts", "SESSION_LIFECYCLE_V12_SCHEMA_OBJECTS"],
  ["platform/session-startup-v12-schema.ts", "SESSION_STARTUP_V12_SCHEMA_OBJECTS"],
  ["platform/session-workspace-v12-schema.ts", "SESSION_WORKSPACE_V12_SCHEMA_OBJECTS"],
  ["platform/session-retirement-v12-schema.ts", "SESSION_RETIREMENT_V12_SCHEMA_OBJECTS"],
  ["platform/session-authority-v12-cross-guards.ts", "SESSION_AUTHORITY_V12_CROSS_GUARD_OBJECTS"],
  ["scope-command-authority-schema-v12.ts", "SCOPE_COMMAND_AUTHORITY_SCHEMA_V12_OBJECT_NAMES"],
  ["rotate-authority-schema-v12.ts", "ROTATE_AUTHORITY_SCHEMA_V12_OBJECT_NAMES"],
  ["scope-claim-recovery-authority-schema-v12.ts", "SCOPE_CLAIM_RECOVERY_AUTHORITY_SCHEMA_V12_OBJECT_NAMES"],
] as const;
const additionalOwners = [
  ["IMPORTED_PSE", "platform/session-execution-v12-schema.ts", "SESSION_EXECUTION_V12_SCHEMA_OBJECTS"],
  ["IMPORTED_PROOF", "platform/session-proof-ledger-v12-schema.ts", "SESSION_PROOF_LEDGER_V12_SCHEMA_OBJECTS"],
  ["IMPORTED_ORDINARY", "platform/ordinary-admin-mutation-purposes-v12-schema.ts", "ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_OBJECTS"],
  ["B1", "platform/session-genesis-v12.ts", "B1_SESSION_GENESIS_V12_SCHEMA_OBJECTS"],
  ["B2_ASSERTION_CONSUMPTION", "platform/assertion-consumption-v12.ts", "ASSERTION_CONSUMPTION_V12_SCHEMA_OBJECTS"],
  ["B3", "platform/session-transcript-action-v12-schema.ts", "SESSION_TRANSCRIPT_ACTION_V12_SCHEMA_OBJECTS"],
] as const;
const apiOwners = [
  ["B3", "platform/session-transcript-action-v12-codec.ts"],
  ["B3", "platform/session-transcript-action-v12-operations.ts"],
  ["B3", "platform/session-effect-outbox-v12-operations.ts"],
  ["B3", "platform/session-runtime-producer-v12-bridge.ts"],
] as const;
const selectedGroups = [["B0_SESSION_SOURCE_PARENTS", owners], ...additionalOwners.map(([g,p,e]) => [g,[[p,e]]] as const)] as const;
const stringify = (value: unknown) => JSON.stringify(value, (_, v: unknown) => typeof v === "bigint" ? Number(v) : v);
const sha = (sql: string) => createHash("sha256").update(sql).digest("hex");
const na = ["NOT_APPLICABLE"];

test("B0 explicitly positions each public schema declaration, including composition exports", () => {
  const paths = [...owners.map(([path]) => path), "scope-command-rotate-composition-schema-v12.ts"];
  const expected = paths.flatMap(path => {
    const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
    return [...source.matchAll(/^export\s+(?:const|function|interface|type|class)\s+([A-Za-z_][A-Za-z0-9_]*)/gmu)]
      .map(match => "skeleton/runtime/src/" + path + ":" + match[1]);
  }).sort();
  const verify = (positions: readonly FinalV12ActivePosition[]) => assert.deepEqual(positions
    .filter(p => p.owner_group === "B0_SESSION_SOURCE_PARENTS" && p.record_kind === "SCHEMA_CONTRACT")
    .map(p => p.module_path + ":" + p.owned_export_or_operation).sort(), expected);
  verify(FINAL_V12_ACTIVE_POSITIONS);
  const contract = FINAL_V12_ACTIVE_POSITIONS.find(p => p.record_kind === "SCHEMA_CONTRACT")!;
  assert.ok(contract);
  assert.throws(() => verify(FINAL_V12_ACTIVE_POSITIONS.filter(p => p !== contract)), assert.AssertionError);
  assert.throws(() => verify([...FINAL_V12_ACTIVE_POSITIONS, contract]), assert.AssertionError);
});

for (const driver of ["node:sqlite", "better-sqlite3"] as const) {
  for (const [group, groupOwners] of selectedGroups) test(`${driver}: every ${group} physical object has one exact source, projection, key and SQL position`, async t => {
    const h = await createRealSessionGraphV12(t, driver);
    const expected = new Map<string, string>();
    for (const [path, exported] of groupOwners) {
      const module = await import(new URL("../" + path, import.meta.url).href) as Record<string, readonly (string | { name: string })[]>;
      for (const object of module[exported]!) {
        const name = typeof object === "string" ? object : object.name;
        assert.equal(expected.has(name), false, "duplicate physical declaration: " + name);
        expected.set(name, "skeleton/runtime/src/" + path);
      }
    }
    const verify = (positions: readonly FinalV12ActivePosition[]) => {
      const physical = positions.filter(p => p.owner_group === group && p.record_kind.startsWith("PHYSICAL_"));
      assert.deepEqual(physical.map(p => p.owned_export_or_operation).sort(), [...expected.keys()].sort(), "complete " + group + " object set");
      for (const p of physical) {
        const name = p.owned_export_or_operation;
        assert.equal(p.module_path, expected.get(name), "physical owner: " + name);
        const object = h.all("SELECT type,name,tbl_name,sql FROM main.sqlite_schema WHERE name=?", [name])[0]!;
        assert.ok(object, name);
        const type = String(object.type), sql = String(object.sql);
        assert.equal(p.record_kind, "PHYSICAL_" + type.toUpperCase());
        const columns = type === "table" || type === "view"
          ? h.all("SELECT * FROM pragma_table_xinfo(?) ORDER BY cid", [name]) : [];
        assert.deepEqual(p.projection_columns, columns.length ? columns.map(c => String(c.name)) : na, name);
        const keys = type !== "table" ? na : [stringify({
          foreignKeys: h.all("SELECT * FROM pragma_foreign_key_list(?) ORDER BY id,seq", [name]),
          indexes: h.all("SELECT * FROM pragma_index_list(?) ORDER BY name COLLATE BINARY", [name]).map(i => ({
            ...i, columns: h.all("SELECT * FROM pragma_index_xinfo(?) ORDER BY seqno", [String(i.name)]),
          })),
        })];
        assert.deepEqual(p.parent_keys, keys, "exact keys: " + name);
        assert.deepEqual(p.constraint_signatures, [stringify({ table: object.tbl_name, columns, sql_sha256: sha(sql) })], name);
        assert.deepEqual(p.sql_statements, [sql], "literal SQL: " + name);
        assert.equal(p.codec_domain, "NOT_APPLICABLE");
        assert.equal(p.codec_version, "v12");
      }
    };
    verify(FINAL_V12_ACTIVE_POSITIONS);
    const target = FINAL_V12_ACTIVE_POSITIONS.find(p => p.owner_group === group && p.record_kind === "PHYSICAL_TABLE")!;
    assert.ok(target);
    assert.throws(() => verify(FINAL_V12_ACTIVE_POSITIONS.filter(p => p !== target)), /complete .* object set/u);
    assert.throws(() => verify([...FINAL_V12_ACTIVE_POSITIONS, target]), /complete .* object set/u);
    for (const mutation of [
      { module_path: "skeleton/runtime/src/platform/final-v12-active-position-manifest.ts" },
      { parent_keys: ["NOT_APPLICABLE"] },
      { projection_columns: target.projection_columns.slice(1) },
      { constraint_signatures: ["STRICT"] },
      { sql_statements: [target.sql_statements[0]!.replace("STRICT", "")] },
    ]) {
      assert.throws(() => verify(FINAL_V12_ACTIVE_POSITIONS.map(p => p === target ? { ...p, ...mutation } : p)), assert.AssertionError);
    }
    assert.deepEqual(h.all("PRAGMA foreign_key_check"), []);
  });
}

test("imported and B1/B2/B3 owners expose exact public declarations and fixed method signatures", () => {
  const paths = [...additionalOwners.map(([g,p]) => [g,p] as const), ...apiOwners];
  const expected = paths.flatMap(([group,path]) => {
    const source = readFileSync(new URL("../" + path, import.meta.url), "utf8");
    return [...source.matchAll(/^export\s+(const|function|interface|type|class)\s+([A-Za-z_][A-Za-z0-9_]*)/gmu)]
      .map(m => ({ group, path:"skeleton/runtime/src/"+path, name:m[2]!, kind:m[1]!, source }));
  });
  const expectedPaths=new Set(expected.map(p=>p.path));
  const actual=FINAL_V12_ACTIVE_POSITIONS.filter(p=>p.record_kind==="OWNER_CONTRACT"&&expectedPaths.has(p.module_path));
  assert.deepEqual(actual.map(p=>p.owner_group+":"+p.module_path+":"+p.owned_export_or_operation).sort(),
    expected.map(p=>p.group+":"+p.path+":"+p.name).sort());
  for(const item of expected){
    const p=actual.find(p=>p.module_path===item.path&&p.owned_export_or_operation===item.name)!;
    assert.ok(p.constraint_signatures[0]);
    assert.ok(item.source.includes(p.constraint_signatures[0]!),item.name);
    assert.deepEqual(p.sql_statements,["NOT_APPLICABLE"]);
  }
  for(const name of ["B1SessionGenesisDatabaseV12.observeExactGraph","B1SessionGenesisRoleV12.writeSessionGenesisV12",
    "AssertionConsumptionFixedStatementsV12.insertConsumption","B3ActionTranscriptFixedStatementsV12.readRetainedActionGraph",
    "B3EffectOutboxFixedStatementsV12.transitionEffectIntent","SessionRuntimeProducerBridgeV12.consumeRuntimeProducerReferralV12"]){
    const p=FINAL_V12_ACTIVE_POSITIONS.find(p=>p.record_kind==="FIXED_METHOD_CONTRACT"&&p.owned_export_or_operation===name);
    assert.ok(p,name);const [owner,method]=name.split(".");
    const signature=JSON.parse(p.constraint_signatures[0]!);
    assert.equal(signature.interface,owner);assert.ok(signature.signature.startsWith(method!+"("));
    assert.ok(readFileSync(new URL("../"+p.module_path.slice("skeleton/runtime/src/".length),import.meta.url),"utf8").includes(signature.signature));
  }
});

test("B3 RAW1 row positions freeze their actual ordered source projections", () => {
  const path = "skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts";
  const source = readFileSync(new URL("./session-transcript-action-v12-operations.ts", import.meta.url), "utf8");
  const aliases = [...source.matchAll(/export type (B3Raw\w+RowV12) = Readonly<Record<typeof (\w+)\[number\], B3RawSqlValueV12>>;/gu)];
  assert.equal(aliases.length, 7);
  const verify = (positions: readonly FinalV12ActivePosition[]) => {
    for (const [, name, columnsName] of aliases) {
      const array = new RegExp("const " + columnsName + " = \\[([\\s\\S]*?)\\] as const;").exec(source);
      assert.ok(array, columnsName);
      const columns = [...array[1]!.matchAll(/"([a-z0-9_]+)"/gu)].map(m => m[1]!);
      assert.ok(columns.length > 0);
      const position = positions.find(p => p.module_path === path && p.owned_export_or_operation === name && p.record_kind === "OWNER_CONTRACT");
      assert.ok(position, name);
      assert.deepEqual(position.projection_columns, columns, "RAW1 projection " + name);
    }
  };
  verify(FINAL_V12_ACTIVE_POSITIONS);
  const target = FINAL_V12_ACTIVE_POSITIONS.find(p => p.owned_export_or_operation === "B3RawEntryRowV12")!;
  for (const projection_columns of [["NOT_APPLICABLE"], target.projection_columns.slice(1), [...target.projection_columns].reverse()]) {
    assert.throws(() => verify(FINAL_V12_ACTIVE_POSITIONS.map(p => p === target ? { ...p, projection_columns } : p)), /RAW1 projection/u);
  }
});
