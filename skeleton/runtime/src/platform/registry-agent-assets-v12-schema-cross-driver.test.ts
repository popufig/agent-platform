import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
} from "./registry-configuration-c-v12-schema.ts";
import {
  assertRegistryAgentAssetsV12Schema,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS,
  RegistryAgentAssetsV12SchemaError,
} from "./registry-agent-assets-v12-schema.ts";

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  executeScript(sql: string): void;
  queryOne<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): Row | undefined;
  queryAll<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): readonly Row[];
  begin(): void;
  commit(): void;
  rollback(): void;
  close(): void;
}

function configureBetter(recursiveTriggers = true): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma(`recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"}`);
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  return {
    label: "better-sqlite3",
    get inTransaction() { return database.inTransaction; },
    execute(sql, bindings = []) { database.prepare(sql).run(...bindings); },
    executeScript(sql) { database.exec(sql); },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() { database.exec("BEGIN IMMEDIATE"); },
    commit() { database.exec("COMMIT"); },
    rollback() { database.exec("ROLLBACK"); },
    close() { database.close(); },
  };
}

function configureNode(recursiveTriggers = true): Driver {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ${recursiveTriggers ? "ON" : "OFF"};
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return {
    label: "node:sqlite",
    get inTransaction() { return database.isTransaction; },
    execute(sql, bindings = []) { database.prepare(sql).run(...bindings); },
    executeScript(sql) { database.exec(sql); },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() { database.exec("BEGIN IMMEDIATE"); },
    commit() { database.exec("COMMIT"); },
    rollback() { database.exec("ROLLBACK"); },
    close() { database.close(); },
  };
}

const DRIVER_FACTORIES = [
  ["better-sqlite3", configureBetter],
  ["node:sqlite", configureNode],
] as const;

function mutationFacade(
  driver: Driver,
  onExecute: (sql: string) => void = () => {},
): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true, `${driver.label}: DDL must stay caller-owned`);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true, `${driver.label}: DDL may not end caller transaction`);
      onExecute(sql);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("asset fragment must not request a savepoint");
    },
  };
}

function readFacade(driver: Driver): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
  };
}

const ORG_ID = "org-A";
const OTHER_ORG_ID = "org-B";
const AGENT_ID = `agt_${"A".repeat(22)}`;
const OTHER_AGENT_ID = `agt_${"Z".repeat(22)}`;
const ACTOR_ID = `act_${"B".repeat(22)}`;
const ASSET_ASSERTION_ID = `asn_${"C".repeat(22)}`;
const SECOND_ASSET_ASSERTION_ID = `asn_${"D".repeat(22)}`;
const CONFIG_ASSERTION_ID = `asn_${"E".repeat(22)}`;
const THIRD_ASSET_ASSERTION_ID = `asn_${"J".repeat(22)}`;
const DECOY_ASSERTION_ID = `asn_${"K".repeat(22)}`;
const TRACE_ID = `trc_${"F".repeat(22)}`;
const OTHER_TRACE_ID = `trc_${"L".repeat(22)}`;
const TOOL_ID = `tmv_${"G".repeat(22)}`;
const SECOND_TOOL_ID = `tmv_${"H".repeat(22)}`;
const THIRD_TOOL_ID = `tmv_${"N".repeat(22)}`;
const SKILL_ID = `skv_${"I".repeat(22)}`;
const SERVICE_ID = "service/control-plane";
const OTHER_ACTOR_ID = `act_${"M".repeat(22)}`;
const TOOL_DIGEST = "a".repeat(64);
const SECOND_TOOL_DIGEST = "b".repeat(64);
const SKILL_DIGEST = "c".repeat(64);
const CONFIGURATION_DIGEST = "d".repeat(64);
const RESOLVED_BUNDLE_DIGEST = "e".repeat(64);

function parentFixtureSql(
  parentCollation: "BINARY" | "NOCASE" = "BINARY",
): string {
  return `
CREATE TABLE platform_agents (
  org_id TEXT COLLATE ${parentCollation} NOT NULL,
  agent_id TEXT COLLATE ${parentCollation} NOT NULL,
  status TEXT COLLATE BINARY NOT NULL,
  next_config_version INTEGER NOT NULL,
  PRIMARY KEY (org_id, agent_id)
) STRICT, WITHOUT ROWID;

CREATE TABLE platform_actor_assertions (
  assertion_id TEXT COLLATE ${parentCollation} PRIMARY KEY,
  org_id TEXT COLLATE BINARY NOT NULL,
  actor_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY,
  application_id TEXT COLLATE BINARY,
  conversation_id TEXT COLLATE BINARY,
  trace_id TEXT COLLATE BINARY NOT NULL
) STRICT, WITHOUT ROWID;

CREATE TABLE platform_service_principals (
  service_principal_id TEXT COLLATE ${parentCollation} PRIMARY KEY
) STRICT, WITHOUT ROWID;
`;
}

function installAssets(
  driver: Driver,
  parentCollation: "BINARY" | "NOCASE" = "BINARY",
  onExecute: (sql: string) => void = () => {},
): void {
  driver.executeScript(parentFixtureSql(parentCollation));
  driver.begin();
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver, onExecute));
}

function seedAgent(driver: Driver, orgId = ORG_ID, agentId = AGENT_ID): void {
  driver.execute(`INSERT INTO platform_agents(
    org_id, agent_id, status, next_config_version
  ) VALUES (?, ?, 'ACTIVE', 1)`, [orgId, agentId]);
}

function seedAgentWithStatus(
  driver: Driver,
  options: {
    readonly orgId?: string;
    readonly agentId?: string;
    readonly status?: string;
  } = {},
): void {
  driver.execute(`INSERT INTO platform_agents(
    org_id, agent_id, status, next_config_version
  ) VALUES (?, ?, ?, 1)`, [
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    options.status ?? "ACTIVE",
  ]);
}

function seedService(driver: Driver, serviceId = SERVICE_ID): void {
  driver.execute(
    "INSERT INTO platform_service_principals(service_principal_id) VALUES (?)",
    [serviceId],
  );
}

function seedAssertion(
  driver: Driver,
  options: {
    readonly assertionId?: string;
    readonly action?: string;
    readonly orgId?: string;
    readonly agentId?: string;
    readonly actorId?: string;
    readonly sessionId?: string | null;
    readonly applicationId?: string | null;
    readonly conversationId?: string | null;
    readonly traceId?: string;
  } = {},
): void {
  driver.execute(`INSERT INTO platform_actor_assertions(
    assertion_id, org_id, actor_id, action, agent_id,
    session_id, application_id, conversation_id, trace_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
    options.assertionId ?? ASSET_ASSERTION_ID,
    options.orgId ?? ORG_ID,
    options.actorId ?? ACTOR_ID,
    options.action ?? "ASSET_PUBLISH",
    options.agentId ?? AGENT_ID,
    options.sessionId ?? null,
    options.applicationId ?? null,
    options.conversationId ?? null,
    options.traceId ?? TRACE_ID,
  ]);
}

function seedScope(driver: Driver): void {
  seedAgent(driver);
  seedService(driver);
  seedAssertion(driver);
}

function insertTool(
  driver: Driver,
  options: {
    readonly orgId?: string;
    readonly agentId?: string;
    readonly assetVersionId?: string;
    readonly assetKind?: string;
    readonly manifestJson?: string;
  } = {},
  prefix = "INSERT",
  suffix = "",
): void {
  driver.execute(`${prefix} INTO platform_tool_manifest_version_content(
    org_id, agent_id, asset_version_id, asset_kind, manifest_json
  ) VALUES (?, ?, ?, ?, ?) ${suffix}`, [
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    options.assetVersionId ?? TOOL_ID,
    options.assetKind ?? "TOOL_MANIFEST",
    options.manifestJson ?? "{}",
  ]);
}

function insertSkill(
  driver: Driver,
  options: {
    readonly orgId?: string;
    readonly agentId?: string;
    readonly assetVersionId?: string;
    readonly assetKind?: string;
    readonly ordinal?: number;
    readonly path?: string;
    readonly mode?: number;
    readonly content?: Uint8Array;
  } = {},
  prefix = "INSERT",
  suffix = "",
): void {
  driver.execute(`${prefix} INTO platform_skill_version_files(
    org_id, agent_id, asset_version_id, asset_kind,
    file_ordinal, file_path, file_mode, file_content
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ${suffix}`, [
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    options.assetVersionId ?? SKILL_ID,
    options.assetKind ?? "SKILL",
    options.ordinal ?? 0,
    options.path ?? "SKILL.md",
    options.mode ?? 292,
    options.content ?? Buffer.from("abc"),
  ]);
}

function insertParent(
  driver: Driver,
  options: {
    readonly orgId?: string;
    readonly agentId?: string;
    readonly assetVersionId?: string;
    readonly assetKind?: string;
    readonly assetDigest?: string;
    readonly fileCount?: number;
    readonly byteSize?: number;
    readonly actorId?: string;
    readonly assertionId?: string;
    readonly serviceId?: string;
    readonly traceId?: string;
    readonly createdAtMs?: number;
  } = {},
  prefix = "INSERT",
  suffix = "",
): void {
  driver.execute(`${prefix} INTO platform_agent_asset_versions(
    org_id, agent_id, asset_version_id, asset_kind, asset_digest,
    file_count, byte_size, created_by_actor_id,
    created_by_actor_assertion_id, created_by_service_principal_id,
    created_trace_id, created_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ${suffix}`, [
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    options.assetVersionId ?? TOOL_ID,
    options.assetKind ?? "TOOL_MANIFEST",
    options.assetDigest ?? TOOL_DIGEST,
    options.fileCount ?? 1,
    options.byteSize ?? 2,
    options.actorId ?? ACTOR_ID,
    options.assertionId ?? ASSET_ASSERTION_ID,
    options.serviceId ?? SERVICE_ID,
    options.traceId ?? TRACE_ID,
    options.createdAtMs ?? 1,
  ]);
}

function captureFailure(run: () => void): Error {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof Error);
    return error;
  }
  assert.fail("expected SQLite operation to fail");
}

function snapshot(driver: Driver, table: string): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(
    `SELECT * FROM ${table} ORDER BY 1, 2, 3, 4`,
  ).map((row) => ({ ...row }));
}

function expectUnchanged(
  driver: Driver,
  table: string,
  run: () => void,
  message: RegExp,
): void {
  const before = snapshot(driver, table);
  const failure = captureFailure(run);
  assert.match(failure.message, message);
  assert.deepEqual(snapshot(driver, table), before);
  assert.equal(driver.inTransaction, true);
}

function installTablesOnly(
  driver: Driver,
  parentCollation: "BINARY" | "NOCASE" = "BINARY",
): void {
  driver.executeScript(parentFixtureSql(parentCollation));
  driver.begin();
  for (const object of REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.slice(0, 3)) {
    driver.execute(object.sql);
  }
}

function installWithObjectSql(
  driver: Driver,
  objectSql: (sql: string, ordinal: number) => string | undefined,
): void {
  driver.executeScript(parentFixtureSql());
  driver.begin();
  for (const [ordinal, object] of REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.entries()) {
    const sql = objectSql(object.sql, ordinal);
    if (sql !== undefined) driver.execute(sql);
  }
}

function assertConfiguredPragmas(driver: Driver): void {
  assert.equal(driver.queryOne<{ readonly value: number }>(
    "SELECT foreign_keys AS value FROM pragma_foreign_keys()",
  )?.value, 1);
  assert.equal(driver.queryOne<{ readonly value: number }>(
    "SELECT recursive_triggers AS value FROM pragma_recursive_triggers()",
  )?.value, 1);
  assert.equal(driver.queryOne<{ readonly value: number }>(
    "SELECT ignore_check_constraints AS value FROM pragma_ignore_check_constraints()",
  )?.value, 0);
  assert.equal(driver.queryOne<{ readonly value: number }>(
    "SELECT defer_foreign_keys AS value FROM pragma_defer_foreign_keys()",
  )?.value, 0);
}

test("both SQLite drivers install the exact fourteen SQL bytes and roll back every injected prefix", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      const versionProbe = create();
      try {
        const version = versionProbe.queryOne<{ readonly version: string }>(
          "SELECT sqlite_version() AS version",
        );
        assert.match(version?.version ?? "", /^3\./u);
        t.diagnostic(`${label} SQLite ${version?.version ?? "unknown"}`);
      } finally {
        versionProbe.close();
      }

      for (let failAfter = 1; failAfter <= 14; failAfter += 1) {
        const driver = create();
        try {
          let count = 0;
          const failure = captureFailure(() => installAssets(driver, "BINARY", () => {
            count += 1;
            if (count === failAfter) throw new Error(`injected-${failAfter}`);
          }));
          assert.equal(failure.message, `injected-${failAfter}`);
          assert.deepEqual(
            driver.queryAll<Record<string, unknown>>(`SELECT type, name, tbl_name
              FROM main.sqlite_schema
              WHERE sql IS NOT NULL
                AND tbl_name IN (
                  'platform_tool_manifest_version_content',
                  'platform_skill_version_files',
                  'platform_agent_asset_versions'
                )
              ORDER BY rowid`).map((row) => ({ ...row })),
            REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.slice(0, failAfter).map((object) => ({
              type: object.type,
              name: object.name,
              tbl_name: object.table,
            })),
          );
          driver.rollback();
          assert.deepEqual(
            driver.queryAll(`SELECT name FROM main.sqlite_schema
              WHERE tbl_name IN (
                'platform_tool_manifest_version_content',
                'platform_skill_version_files',
                'platform_agent_asset_versions'
              )`),
            [],
          );
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      }

      const driver = create();
      try {
        installAssets(driver);
        assertRegistryAgentAssetsV12Schema(readFacade(driver));
        assert.deepEqual(
          driver.queryAll<Record<string, unknown>>(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
            FROM main.sqlite_schema
            WHERE sql IS NOT NULL
              AND tbl_name IN (
                'platform_tool_manifest_version_content',
                'platform_skill_version_files',
                'platform_agent_asset_versions'
              )
            ORDER BY rowid`).map((row) => ({ ...row })),
          REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.map((object) => ({
            type: object.type,
            name: object.name,
            tbl_name: object.table,
            sql_hex: Buffer.from(object.sql).toString("hex").toUpperCase(),
          })),
        );
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });
  }
});

test("both drivers expose the exact STRICT/WITHOUT ROWID columns, conflict domains, and FK mappings", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      const driver = create();
      try {
        installAssets(driver);
        const expectedColumns = new Map<string, readonly (readonly [string, string, number])[]>([
          ["platform_tool_manifest_version_content", [
            ["org_id", "TEXT", 1],
            ["agent_id", "TEXT", 2],
            ["asset_version_id", "TEXT", 3],
            ["asset_kind", "TEXT", 0],
            ["manifest_json", "TEXT", 0],
          ]],
          ["platform_skill_version_files", [
            ["org_id", "TEXT", 1],
            ["agent_id", "TEXT", 2],
            ["asset_version_id", "TEXT", 3],
            ["asset_kind", "TEXT", 0],
            ["file_ordinal", "INTEGER", 4],
            ["file_path", "TEXT", 0],
            ["file_mode", "INTEGER", 0],
            ["file_content", "BLOB", 0],
          ]],
          ["platform_agent_asset_versions", [
            ["org_id", "TEXT", 1],
            ["agent_id", "TEXT", 2],
            ["asset_version_id", "TEXT", 3],
            ["asset_kind", "TEXT", 0],
            ["asset_digest", "TEXT", 0],
            ["file_count", "INTEGER", 0],
            ["byte_size", "INTEGER", 0],
            ["created_by_actor_id", "TEXT", 0],
            ["created_by_actor_assertion_id", "TEXT", 0],
            ["created_by_service_principal_id", "TEXT", 0],
            ["created_trace_id", "TEXT", 0],
            ["created_at_ms", "INTEGER", 0],
          ]],
        ]);
        for (const [table, expected] of expectedColumns) {
          const xinfo = driver.queryAll<Record<string, unknown>>(`PRAGMA table_xinfo('${table}')`);
          assert.deepEqual(
            xinfo.map((column) => [column.name, column.type, column.pk]),
            expected,
          );
          for (const column of xinfo) {
            assert.equal(column.notnull, 1);
            assert.equal(column.dflt_value, null);
            assert.equal(column.hidden, 0);
          }
          const shape = driver.queryAll<Record<string, unknown>>("PRAGMA table_list")
            .find((row) => row.name === table);
          assert.equal(shape?.strict, 1);
          assert.equal(shape?.wr, 1);
          for (const alias of ["rowid", "_rowid_", "oid"]) {
            assert.throws(() => driver.queryAll(`SELECT ${alias} FROM ${table}`), /no such column/iu);
          }
        }
        assert.deepEqual(
          driver.queryAll(`SELECT name FROM sqlite_schema
            WHERE type = 'index' AND sql IS NOT NULL
              AND tbl_name IN (
                'platform_tool_manifest_version_content',
                'platform_skill_version_files',
                'platform_agent_asset_versions'
              )`),
          [],
        );
        const expectedDomains = new Map<string, readonly string[]>([
          ["platform_tool_manifest_version_content", [
            "pk:org_id,agent_id,asset_version_id",
          ]],
          ["platform_skill_version_files", [
            "pk:org_id,agent_id,asset_version_id,file_ordinal",
            "u:org_id,agent_id,asset_version_id,file_path",
          ]],
          ["platform_agent_asset_versions", [
            "pk:org_id,agent_id,asset_version_id",
            "u:asset_version_id",
            "u:created_by_actor_assertion_id",
            "u:org_id,agent_id,asset_kind,asset_digest",
            "u:org_id,agent_id,asset_version_id,asset_kind",
            "u:org_id,agent_id,asset_version_id,asset_kind,asset_digest",
          ]],
        ]);
        for (const [table, expected] of expectedDomains) {
          const domains: string[] = [];
          const indexes = driver.queryAll<Record<string, unknown>>(`PRAGMA index_list('${table}')`);
          for (const index of indexes) {
            assert.equal(index.unique, 1);
            assert.equal(index.partial, 0);
            assert.ok(index.origin === "pk" || index.origin === "u");
            const columns = driver.queryAll<Record<string, unknown>>(
              `PRAGMA index_xinfo('${String(index.name)}')`,
            ).filter((column) => column.key === 1);
            for (const column of columns) {
              assert.equal(column.coll, "BINARY");
              assert.equal(column.desc, 0);
            }
            domains.push(`${String(index.origin)}:${columns.map((column) => column.name).join(",")}`);
          }
          assert.deepEqual(domains.sort(), [...expected].sort());
        }

        const groupedForeignKeys = (table: string): readonly Record<string, unknown>[] => {
          const rows = driver.queryAll<Record<string, unknown>>(`PRAGMA foreign_key_list('${table}')`);
          const groups = new Map<number, Record<string, unknown>[]>();
          for (const row of rows) {
            const id = Number(row.id);
            const group = groups.get(id) ?? [];
            group.push(row);
            groups.set(id, group);
          }
          return [...groups.values()].map((group) => {
            group.sort((left, right) => Number(left.seq) - Number(right.seq));
            return {
              table: group[0]?.table,
              from: group.map((row) => row.from),
              to: group.map((row) => row.to),
              onUpdate: group[0]?.on_update,
              onDelete: group[0]?.on_delete,
              match: group[0]?.match,
            };
          }).sort((left, right) => String(left.table).localeCompare(String(right.table)));
        };
        for (const child of [
          "platform_tool_manifest_version_content",
          "platform_skill_version_files",
        ]) {
          assert.deepEqual(groupedForeignKeys(child), [{
            table: "platform_agent_asset_versions",
            from: ["org_id", "agent_id", "asset_version_id", "asset_kind"],
            to: ["org_id", "agent_id", "asset_version_id", "asset_kind"],
            onUpdate: "NO ACTION",
            onDelete: "NO ACTION",
            match: "NONE",
          }]);
        }
        assert.deepEqual(groupedForeignKeys("platform_agent_asset_versions"), [
          {
            table: "platform_actor_assertions",
            from: ["created_by_actor_assertion_id"],
            to: ["assertion_id"],
            onUpdate: "NO ACTION",
            onDelete: "NO ACTION",
            match: "NONE",
          },
          {
            table: "platform_agents",
            from: ["org_id", "agent_id"],
            to: ["org_id", "agent_id"],
            onUpdate: "NO ACTION",
            onDelete: "NO ACTION",
            match: "NONE",
          },
          {
            table: "platform_service_principals",
            from: ["created_by_service_principal_id"],
            to: ["service_principal_id"],
            onUpdate: "NO ACTION",
            onDelete: "NO ACTION",
            match: "NONE",
          },
        ]);
        assert.match(REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[0].sql, /DEFERRABLE INITIALLY DEFERRED/u);
        assert.match(REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[1].sql, /DEFERRABLE INITIALLY DEFERRED/u);
        assert.doesNotMatch(REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[2].sql, /DEFERRABLE/iu);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });
  }
});

test("both drivers enforce every Tool/Skill child representation boundary", async (t) => {
  const maximumJson = `"${"a".repeat(1_048_574)}"`;
  const oversizedJson = `"${"a".repeat(1_048_575)}"`;
  const maximumBlob = Buffer.alloc(1_048_576);
  const oversizedBlob = Buffer.alloc(1_048_577);
  const cases: readonly Readonly<{
    name: string;
    valid: boolean;
    run(driver: Driver): void;
  }>[] = [
    { name: "Tool organization one byte", valid: true, run(driver) { insertTool(driver, { orgId: "o" }); } },
    { name: "Tool organization 1024 bytes", valid: true, run(driver) { insertTool(driver, { orgId: "o".repeat(1_024) }); } },
    { name: "Tool organization empty", valid: false, run(driver) { insertTool(driver, { orgId: "" }); } },
    { name: "Tool organization 1025 bytes", valid: false, run(driver) { insertTool(driver, { orgId: "o".repeat(1_025) }); } },
    { name: "Tool organization NUL", valid: false, run(driver) { insertTool(driver, { orgId: "o\u0000x" }); } },
    { name: "Tool Agent id exact", valid: true, run(driver) { insertTool(driver); } },
    { name: "Tool Agent id full base64url alphabet", valid: true, run(driver) { insertTool(driver, { agentId: `agt_${"aZ0_-".repeat(4)}aZ` }); } },
    { name: "Tool Agent id short", valid: false, run(driver) { insertTool(driver, { agentId: `agt_${"A".repeat(21)}` }); } },
    { name: "Tool Agent id long", valid: false, run(driver) { insertTool(driver, { agentId: `agt_${"A".repeat(23)}` }); } },
    { name: "Tool Agent id wrong prefix", valid: false, run(driver) { insertTool(driver, { agentId: `AGT_${"A".repeat(22)}` }); } },
    { name: "Tool Agent id forbidden byte", valid: false, run(driver) { insertTool(driver, { agentId: `agt_${"A".repeat(21)}$` }); } },
    { name: "Tool Agent id NUL", valid: false, run(driver) { insertTool(driver, { agentId: `agt_${"A".repeat(20)}\u0000A` }); } },
    { name: "Tool version id exact", valid: true, run(driver) { insertTool(driver); } },
    { name: "Tool version id full base64url alphabet", valid: true, run(driver) { insertTool(driver, { assetVersionId: `tmv_${"aZ0_-".repeat(4)}aZ` }); } },
    { name: "Tool version id short", valid: false, run(driver) { insertTool(driver, { assetVersionId: `tmv_${"G".repeat(21)}` }); } },
    { name: "Tool version id long", valid: false, run(driver) { insertTool(driver, { assetVersionId: `tmv_${"G".repeat(23)}` }); } },
    { name: "Tool version id wrong prefix", valid: false, run(driver) { insertTool(driver, { assetVersionId: `skv_${"G".repeat(22)}` }); } },
    { name: "Tool version id forbidden byte", valid: false, run(driver) { insertTool(driver, { assetVersionId: `tmv_${"G".repeat(21)}$` }); } },
    { name: "Tool version id NUL", valid: false, run(driver) { insertTool(driver, { assetVersionId: `tmv_${"G".repeat(20)}\u0000G` }); } },
    { name: "Tool wrong kind", valid: false, run(driver) { insertTool(driver, { assetKind: "SKILL" }); } },
    { name: "Tool JSON one byte", valid: true, run(driver) { insertTool(driver, { manifestJson: "0" }); } },
    { name: "Tool JSON maximum bytes", valid: true, run(driver) { insertTool(driver, { manifestJson: maximumJson }); } },
    { name: "Tool JSON empty", valid: false, run(driver) { insertTool(driver, { manifestJson: "" }); } },
    { name: "Tool JSON oversized", valid: false, run(driver) { insertTool(driver, { manifestJson: oversizedJson }); } },
    { name: "Tool JSON malformed", valid: false, run(driver) { insertTool(driver, { manifestJson: "{" }); } },
    { name: "Tool JSON NUL", valid: false, run(driver) { insertTool(driver, { manifestJson: "\"a\u0000b\"" }); } },
    { name: "Tool JSON BLOB storage", valid: false, run(driver) {
      driver.execute(`INSERT INTO platform_tool_manifest_version_content(
        org_id, agent_id, asset_version_id, asset_kind, manifest_json
      ) VALUES (?, ?, ?, 'TOOL_MANIFEST', ?)`, [ORG_ID, AGENT_ID, TOOL_ID, Buffer.from("{}")]);
    } },
    { name: "Skill organization one byte", valid: true, run(driver) { insertSkill(driver, { orgId: "o" }); } },
    { name: "Skill organization maximum bytes", valid: true, run(driver) { insertSkill(driver, { orgId: "o".repeat(1_024) }); } },
    { name: "Skill organization empty", valid: false, run(driver) { insertSkill(driver, { orgId: "" }); } },
    { name: "Skill organization oversized", valid: false, run(driver) { insertSkill(driver, { orgId: "o".repeat(1_025) }); } },
    { name: "Skill organization NUL", valid: false, run(driver) { insertSkill(driver, { orgId: "o\u0000x" }); } },
    { name: "Skill Agent id exact", valid: true, run(driver) { insertSkill(driver); } },
    { name: "Skill Agent id short", valid: false, run(driver) { insertSkill(driver, { agentId: `agt_${"A".repeat(21)}` }); } },
    { name: "Skill Agent id long", valid: false, run(driver) { insertSkill(driver, { agentId: `agt_${"A".repeat(23)}` }); } },
    { name: "Skill Agent id wrong prefix", valid: false, run(driver) { insertSkill(driver, { agentId: `AGT_${"A".repeat(22)}` }); } },
    { name: "Skill Agent id forbidden byte", valid: false, run(driver) { insertSkill(driver, { agentId: `agt_${"A".repeat(21)}$` }); } },
    { name: "Skill Agent id NUL", valid: false, run(driver) { insertSkill(driver, { agentId: `agt_${"A".repeat(20)}\u0000A` }); } },
    { name: "Skill version id exact", valid: true, run(driver) { insertSkill(driver); } },
    { name: "Skill version id full base64url alphabet", valid: true, run(driver) { insertSkill(driver, { assetVersionId: `skv_${"aZ0_-".repeat(4)}aZ` }); } },
    { name: "Skill version id short", valid: false, run(driver) { insertSkill(driver, { assetVersionId: `skv_${"I".repeat(21)}` }); } },
    { name: "Skill version id long", valid: false, run(driver) { insertSkill(driver, { assetVersionId: `skv_${"I".repeat(23)}` }); } },
    { name: "Skill version id wrong prefix", valid: false, run(driver) { insertSkill(driver, { assetVersionId: `tmv_${"I".repeat(22)}` }); } },
    { name: "Skill version id forbidden byte", valid: false, run(driver) { insertSkill(driver, { assetVersionId: `skv_${"I".repeat(21)}$` }); } },
    { name: "Skill version id NUL", valid: false, run(driver) { insertSkill(driver, { assetVersionId: `skv_${"I".repeat(20)}\u0000I` }); } },
    { name: "Skill wrong kind", valid: false, run(driver) { insertSkill(driver, { assetKind: "TOOL_MANIFEST" }); } },
    { name: "Skill ordinal zero", valid: true, run(driver) { insertSkill(driver, { ordinal: 0 }); } },
    { name: "Skill ordinal maximum", valid: true, run(driver) { insertSkill(driver, { ordinal: 1_023 }); } },
    { name: "Skill ordinal below", valid: false, run(driver) { insertSkill(driver, { ordinal: -1 }); } },
    { name: "Skill ordinal above", valid: false, run(driver) { insertSkill(driver, { ordinal: 1_024 }); } },
    { name: "Skill ordinal noninteger", valid: false, run(driver) { insertSkill(driver, { ordinal: 0.5 }); } },
    { name: "Skill path one byte", valid: true, run(driver) { insertSkill(driver, { path: "x" }); } },
    { name: "Skill path maximum bytes", valid: true, run(driver) { insertSkill(driver, { path: "x".repeat(1_024) }); } },
    { name: "Skill path empty", valid: false, run(driver) { insertSkill(driver, { path: "" }); } },
    { name: "Skill path oversized", valid: false, run(driver) { insertSkill(driver, { path: "x".repeat(1_025) }); } },
    { name: "Skill path NUL", valid: false, run(driver) { insertSkill(driver, { path: "a\u0000b" }); } },
    { name: "Skill path BLOB storage", valid: false, run(driver) {
      driver.execute(`INSERT INTO platform_skill_version_files(
        org_id, agent_id, asset_version_id, asset_kind,
        file_ordinal, file_path, file_mode, file_content
      ) VALUES (?, ?, ?, 'SKILL', 0, ?, 292, ?)`, [
        ORG_ID, AGENT_ID, SKILL_ID, Buffer.from("SKILL.md"), Buffer.from("x"),
      ]);
    } },
    { name: "Skill mode 0444", valid: true, run(driver) { insertSkill(driver, { mode: 292 }); } },
    { name: "Skill mode 0555", valid: true, run(driver) { insertSkill(driver, { mode: 365 }); } },
    { name: "Skill mode other", valid: false, run(driver) { insertSkill(driver, { mode: 420 }); } },
    { name: "Skill empty BLOB", valid: true, run(driver) { insertSkill(driver, { content: new Uint8Array() }); } },
    { name: "Skill maximum BLOB", valid: true, run(driver) { insertSkill(driver, { content: maximumBlob }); } },
    { name: "Skill oversized BLOB", valid: false, run(driver) { insertSkill(driver, { content: oversizedBlob }); } },
    { name: "Skill TEXT storage", valid: false, run(driver) {
      driver.execute(`INSERT INTO platform_skill_version_files(
        org_id, agent_id, asset_version_id, asset_kind,
        file_ordinal, file_path, file_mode, file_content
      ) VALUES (?, ?, ?, 'SKILL', 0, 'SKILL.md', 292, 'text')`, [ORG_ID, AGENT_ID, SKILL_ID]);
    } },
  ];

  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      for (const entry of cases) {
        const driver = create();
        try {
          installTablesOnly(driver);
          if (entry.valid) {
            assert.doesNotThrow(() => entry.run(driver), entry.name);
          } else {
            assert.throws(() => entry.run(driver), /constraint|cannot store/iu, entry.name);
          }
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      }
    });
  }
});

test("both drivers enforce every parent identifier, digest, kind/count/byte, service, and time boundary", async (t) => {
  interface ParentBoundaryCase {
    readonly name: string;
    readonly valid: boolean;
    readonly row?: Parameters<typeof insertParent>[1];
  }
  const cases: readonly ParentBoundaryCase[] = [
    { name: "Tool minimum bytes", valid: true, row: { byteSize: 1 } },
    { name: "Tool maximum bytes", valid: true, row: { byteSize: 1_048_576 } },
    { name: "Tool zero bytes", valid: false, row: { byteSize: 0 } },
    { name: "Tool oversized bytes", valid: false, row: { byteSize: 1_048_577 } },
    { name: "Tool count zero", valid: false, row: { fileCount: 0 } },
    { name: "Tool count two", valid: false, row: { fileCount: 2 } },
    { name: "Tool count noninteger", valid: false, row: { fileCount: 1.5 } },
    { name: "Tool bytes noninteger", valid: false, row: { byteSize: 1.5 } },
    { name: "Skill minimum", valid: true, row: { assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST, fileCount: 1, byteSize: 1 } },
    { name: "Skill maximum", valid: true, row: { assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST, fileCount: 1_024, byteSize: 16_777_216 } },
    { name: "Skill count zero", valid: false, row: { assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST, fileCount: 0, byteSize: 1 } },
    { name: "Skill count above", valid: false, row: { assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST, fileCount: 1_025, byteSize: 1 } },
    { name: "Skill zero bytes", valid: false, row: { assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST, fileCount: 1, byteSize: 0 } },
    { name: "Skill oversized total", valid: false, row: { assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST, fileCount: 17, byteSize: 16_777_217 } },
    { name: "unknown kind", valid: false, row: { assetKind: "UNKNOWN" } },
    { name: "kind/id mismatch", valid: false, row: { assetKind: "SKILL" } },
    { name: "Tool id short", valid: false, row: { assetVersionId: `tmv_${"G".repeat(21)}` } },
    { name: "Tool id long", valid: false, row: { assetVersionId: `tmv_${"G".repeat(23)}` } },
    { name: "Tool id forbidden byte", valid: false, row: { assetVersionId: `tmv_${"G".repeat(21)}$` } },
    { name: "Tool id NUL", valid: false, row: { assetVersionId: `tmv_${"G".repeat(20)}\u0000G` } },
    { name: "Skill id wrong prefix", valid: false, row: { assetVersionId: TOOL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST } },
    { name: "digest lowercase exact", valid: true },
    { name: "digest short", valid: false, row: { assetDigest: "a".repeat(63) } },
    { name: "digest long", valid: false, row: { assetDigest: "a".repeat(65) } },
    { name: "digest uppercase", valid: false, row: { assetDigest: "A".repeat(64) } },
    { name: "digest forbidden byte", valid: false, row: { assetDigest: `${"a".repeat(63)}g` } },
    { name: "digest NUL", valid: false, row: { assetDigest: `${"a".repeat(62)}\u0000a` } },
    { name: "organization one byte", valid: true, row: { orgId: "o" } },
    { name: "organization maximum bytes", valid: true, row: { orgId: "o".repeat(1_024) } },
    { name: "organization empty", valid: false, row: { orgId: "" } },
    { name: "organization oversized", valid: false, row: { orgId: "o".repeat(1_025) } },
    { name: "organization NUL", valid: false, row: { orgId: "o\u0000x" } },
    { name: "Agent wrong prefix", valid: false, row: { agentId: `AGT_${"A".repeat(22)}` } },
    { name: "Agent short", valid: false, row: { agentId: `agt_${"A".repeat(21)}` } },
    { name: "Agent long", valid: false, row: { agentId: `agt_${"A".repeat(23)}` } },
    { name: "Agent forbidden byte", valid: false, row: { agentId: `agt_${"A".repeat(21)}$` } },
    { name: "Agent NUL", valid: false, row: { agentId: `agt_${"A".repeat(20)}\u0000A` } },
    { name: "actor wrong prefix", valid: false, row: { actorId: `usr_${"B".repeat(22)}` } },
    { name: "actor short", valid: false, row: { actorId: `act_${"B".repeat(21)}` } },
    { name: "actor long", valid: false, row: { actorId: `act_${"B".repeat(23)}` } },
    { name: "actor forbidden byte", valid: false, row: { actorId: `act_${"B".repeat(21)}$` } },
    { name: "actor NUL", valid: false, row: { actorId: `act_${"B".repeat(20)}\u0000B` } },
    { name: "assertion wrong prefix", valid: false, row: { assertionId: `ast_${"C".repeat(22)}` } },
    { name: "assertion short", valid: false, row: { assertionId: `asn_${"C".repeat(21)}` } },
    { name: "assertion long", valid: false, row: { assertionId: `asn_${"C".repeat(23)}` } },
    { name: "assertion forbidden byte", valid: false, row: { assertionId: `asn_${"C".repeat(21)}$` } },
    { name: "assertion NUL", valid: false, row: { assertionId: `asn_${"C".repeat(20)}\u0000C` } },
    { name: "trace wrong prefix", valid: false, row: { traceId: `TRC_${"F".repeat(22)}` } },
    { name: "trace short", valid: false, row: { traceId: `trc_${"F".repeat(21)}` } },
    { name: "trace long", valid: false, row: { traceId: `trc_${"F".repeat(23)}` } },
    { name: "trace forbidden byte", valid: false, row: { traceId: `trc_${"F".repeat(21)}$` } },
    { name: "trace NUL", valid: false, row: { traceId: `trc_${"F".repeat(20)}\u0000F` } },
    { name: "service one byte", valid: true, row: { serviceId: "s" } },
    { name: "service maximum bytes", valid: true, row: { serviceId: "s".repeat(1_024) } },
    { name: "service empty", valid: false, row: { serviceId: "" } },
    { name: "service oversized", valid: false, row: { serviceId: "s".repeat(1_025) } },
    { name: "service NUL", valid: false, row: { serviceId: "s\u0000x" } },
    { name: "time zero", valid: true, row: { createdAtMs: 0 } },
    { name: "time maximum safe integer", valid: true, row: { createdAtMs: Number.MAX_SAFE_INTEGER } },
    { name: "time negative", valid: false, row: { createdAtMs: -1 } },
    { name: "time noninteger", valid: false, row: { createdAtMs: 1.5 } },
  ];

  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      for (const entry of cases) {
        const driver = create();
        try {
          installTablesOnly(driver);
          const row = entry.row ?? {};
          const orgId = row.orgId ?? ORG_ID;
          const agentId = row.agentId ?? AGENT_ID;
          const actorId = row.actorId ?? ACTOR_ID;
          const assertionId = row.assertionId ?? ASSET_ASSERTION_ID;
          const serviceId = row.serviceId ?? SERVICE_ID;
          const traceId = row.traceId ?? TRACE_ID;
          seedAgent(driver, orgId, agentId);
          seedService(driver, serviceId);
          seedAssertion(driver, {
            assertionId,
            orgId,
            agentId,
            actorId,
            traceId,
          });
          if (entry.valid) {
            assert.doesNotThrow(() => insertParent(driver, row), entry.name);
          } else {
            assert.throws(() => insertParent(driver, row), /constraint|cannot store/iu, entry.name);
          }
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      }
    });
  }
});

test("both drivers vary every creator-scope predicate independently beside a correctly scoped decoy", async (t) => {
  const cases: readonly Readonly<{
    name: string;
    agent?: Readonly<{ orgId?: string; agentId?: string; status?: string }> | false;
    assertion?: Parameters<typeof seedAssertion>[1] | false;
    row?: Parameters<typeof insertParent>[1];
  }>[] = [
    { name: "missing Agent", agent: false },
    { name: "inactive Agent", agent: { status: "INACTIVE" } },
    { name: "wrong Agent", agent: { agentId: OTHER_AGENT_ID } },
    { name: "missing assertion", assertion: false },
    {
      name: "assertion id",
      assertion: { assertionId: SECOND_ASSET_ASSERTION_ID },
    },
    { name: "assertion organization", assertion: { orgId: OTHER_ORG_ID } },
    { name: "assertion actor", assertion: { actorId: OTHER_ACTOR_ID } },
    { name: "assertion action", assertion: { action: "CONFIG_PUBLISH" } },
    { name: "assertion Agent", assertion: { agentId: OTHER_AGENT_ID } },
    { name: "assertion Session", assertion: { sessionId: "session-A" } },
    { name: "assertion application", assertion: { applicationId: "web" } },
    { name: "assertion conversation", assertion: { conversationId: "conversation-A" } },
    { name: "assertion trace", assertion: { traceId: OTHER_TRACE_ID } },
    { name: "row actor", row: { actorId: OTHER_ACTOR_ID } },
    { name: "row trace", row: { traceId: OTHER_TRACE_ID } },
    { name: "BINARY action comparison", assertion: { action: "asset_publish" } },
  ];

  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, async (driverTest) => {
      for (const entry of cases) {
        await driverTest.test(entry.name, () => {
          const driver = create();
          try {
            installAssets(driver);
            if (entry.agent !== false) seedAgentWithStatus(driver, entry.agent);
            seedService(driver);
            seedAssertion(driver, { assertionId: DECOY_ASSERTION_ID });
            if (entry.assertion !== false) seedAssertion(driver, entry.assertion);
            insertTool(driver);
            assert.throws(
              () => insertParent(driver, entry.row),
              /Registry Agent asset creator scope mismatch/u,
            );
            assert.equal(driver.queryOne<{ readonly n: number }>(
              "SELECT COUNT(*) AS n FROM platform_agent_asset_versions",
            )?.n, 0);
          } finally {
            if (driver.inTransaction) driver.rollback();
            driver.close();
          }
        });
      }

      await driverTest.test("exact positive with decoy", () => {
        const driver = create();
        try {
          installAssets(driver);
          seedAgent(driver);
          seedService(driver);
          seedAssertion(driver, { assertionId: DECOY_ASSERTION_ID });
          seedAssertion(driver);
          insertTool(driver, { manifestJson: "{\"creator\":true}" });
          insertParent(driver, { byteSize: Buffer.byteLength("{\"creator\":true}") });
          assert.equal(driver.queryOne<{ readonly n: number }>(
            "SELECT COUNT(*) AS n FROM platform_agent_asset_versions",
          )?.n, 1);
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      for (const entry of [
        { name: "missing immediate service parent", seedExpected: false, serviceId: SERVICE_ID },
        { name: "wrong immediate service parent", seedExpected: true, serviceId: "service/other" },
      ] as const) {
        await driverTest.test(entry.name, () => {
          const driver = create();
          try {
            installAssets(driver);
            seedAgent(driver);
            if (entry.seedExpected) seedService(driver);
            seedAssertion(driver, { assertionId: DECOY_ASSERTION_ID });
            seedAssertion(driver);
            insertTool(driver);
            assert.throws(
              () => insertParent(driver, { serviceId: entry.serviceId }),
              /FOREIGN KEY constraint failed/iu,
            );
            assert.equal(driver.queryOne<{ readonly n: number }>(
              "SELECT COUNT(*) AS n FROM platform_agent_asset_versions",
            )?.n, 0);
          } finally {
            if (driver.inTransaction) driver.rollback();
            driver.close();
          }
        });
      }
    });
  }
});

test("both drivers enforce the complete Tool parent-last and raw-byte completeness matrix", async (t) => {
  const failures: readonly Readonly<{
    name: string;
    seed(driver: Driver): void;
    byteSize: number;
  }>[] = [
    { name: "zero target children", seed() {}, byteSize: 2 },
    { name: "raw-byte undercount", seed(driver) { insertTool(driver); }, byteSize: 1 },
    { name: "raw-byte overcount", seed(driver) { insertTool(driver); }, byteSize: 3 },
    { name: "wrong organization child", seed(driver) { insertTool(driver, { orgId: OTHER_ORG_ID }); }, byteSize: 2 },
    { name: "wrong Agent child", seed(driver) { insertTool(driver, { agentId: OTHER_AGENT_ID }); }, byteSize: 2 },
    { name: "wrong asset id child", seed(driver) { insertTool(driver, { assetVersionId: SECOND_TOOL_ID }); }, byteSize: 2 },
  ];

  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, async (driverTest) => {
      for (const entry of failures) {
        await driverTest.test(entry.name, () => {
          const driver = create();
          try {
            installAssets(driver);
            seedScope(driver);
            entry.seed(driver);
            assert.throws(
              () => insertParent(driver, { byteSize: entry.byteSize }),
              /Registry Agent asset content is incomplete/u,
            );
            assert.equal(driver.queryOne<{ readonly n: number }>(
              "SELECT COUNT(*) AS n FROM platform_agent_asset_versions",
            )?.n, 0);
          } finally {
            if (driver.inTransaction) driver.rollback();
            driver.close();
          }
        });
      }

      await driverTest.test("exact UTF-8 bytes; canonicality and digest correspondence remain out of SQL", () => {
        const driver = create();
        const deliberatelyNoncanonicalJson = "{ \"z\": \"😀\", \"a\": 1 }";
        try {
          installAssets(driver);
          seedScope(driver);
          insertTool(driver, { manifestJson: deliberatelyNoncanonicalJson });
          insertParent(driver, {
            assetDigest: "f".repeat(64),
            byteSize: Buffer.byteLength(deliberatelyNoncanonicalJson, "utf8"),
          });
          assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("a second Tool child is rejected before it can falsify file_count=1", () => {
        const driver = create();
        try {
          installAssets(driver);
          seedScope(driver);
          insertTool(driver);
          expectUnchanged(
            driver,
            "platform_tool_manifest_version_content",
            () => insertTool(driver, { manifestJson: "{\"second\":true}" }),
            /Registry Tool-manifest content is sealed or cannot be replaced/u,
          );
          insertParent(driver);
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });
    });
  }
});

test("both drivers enforce the complete Skill dense-ordinal, raw-BLOB, and maximum-endpoint matrix", async (t) => {
  const failures: readonly Readonly<{
    name: string;
    seed(driver: Driver): void;
    fileCount: number;
    byteSize: number;
  }>[] = [
    { name: "parent only", seed() {}, fileCount: 1, byteSize: 1 },
    { name: "count understatement", seed(driver) {
      insertSkill(driver, { ordinal: 0, path: "a", content: Buffer.from("a") });
      insertSkill(driver, { ordinal: 1, path: "b", content: Buffer.from("b") });
    }, fileCount: 1, byteSize: 2 },
    { name: "count overstatement", seed(driver) {
      insertSkill(driver, { content: Buffer.from("a") });
    }, fileCount: 2, byteSize: 1 },
    { name: "shifted ordinal", seed(driver) {
      insertSkill(driver, { ordinal: 1, content: Buffer.from("a") });
    }, fileCount: 1, byteSize: 1 },
    { name: "gapped ordinals", seed(driver) {
      insertSkill(driver, { ordinal: 0, path: "a", content: Buffer.from("a") });
      insertSkill(driver, { ordinal: 2, path: "b", content: Buffer.from("b") });
    }, fileCount: 2, byteSize: 2 },
    { name: "aggregate-byte mismatch", seed(driver) {
      insertSkill(driver, { content: Buffer.from("abc") });
    }, fileCount: 1, byteSize: 2 },
    { name: "wrong organization", seed(driver) {
      insertSkill(driver, { orgId: OTHER_ORG_ID, content: Buffer.from("a") });
    }, fileCount: 1, byteSize: 1 },
    { name: "wrong Agent", seed(driver) {
      insertSkill(driver, { agentId: OTHER_AGENT_ID, content: Buffer.from("a") });
    }, fileCount: 1, byteSize: 1 },
    { name: "wrong asset id", seed(driver) {
      insertSkill(driver, { assetVersionId: `skv_${"O".repeat(22)}`, content: Buffer.from("a") });
    }, fileCount: 1, byteSize: 1 },
    { name: "wrong kind table", seed(driver) {
      insertTool(driver);
    }, fileCount: 1, byteSize: 2 },
  ];

  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, async (driverTest) => {
      for (const entry of failures) {
        await driverTest.test(entry.name, () => {
          const driver = create();
          try {
            installAssets(driver);
            seedScope(driver);
            entry.seed(driver);
            assert.throws(() => insertParent(driver, {
              assetVersionId: SKILL_ID,
              assetKind: "SKILL",
              assetDigest: SKILL_DIGEST,
              fileCount: entry.fileCount,
              byteSize: entry.byteSize,
            }), /Registry Agent asset content is incomplete/u);
          } finally {
            if (driver.inTransaction) driver.rollback();
            driver.close();
          }
        });
      }

      await driverTest.test("one file", () => {
        const driver = create();
        try {
          installAssets(driver);
          seedScope(driver);
          insertSkill(driver, { content: Buffer.from("a") });
          insertParent(driver, {
            assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST,
            fileCount: 1, byteSize: 1,
          });
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("multiple files, empty non-root content, both modes, and opaque semantics", () => {
        const driver = create();
        try {
          installAssets(driver);
          seedScope(driver);
          insertSkill(driver, {
            ordinal: 0, path: "../not-normalized\\SKILL.md", mode: 292,
            content: Buffer.from([0xff]),
          });
          insertSkill(driver, {
            ordinal: 1, path: "scripts/run.sh", mode: 365,
            content: new Uint8Array(),
          });
          insertParent(driver, {
            assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST,
            fileCount: 2, byteSize: 1,
          });
          assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("maximum file count 1024", () => {
        const driver = create();
        try {
          installAssets(driver);
          seedScope(driver);
          for (let ordinal = 0; ordinal < 1_024; ordinal += 1) {
            insertSkill(driver, {
              ordinal,
              path: `files/${ordinal}`,
              mode: ordinal % 2 === 0 ? 292 : 365,
              content: Buffer.from("x"),
            });
          }
          insertParent(driver, {
            assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST,
            fileCount: 1_024, byteSize: 1_024,
          });
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("maximum aggregate 16 MiB", () => {
        const driver = create();
        const oneMiB = Buffer.alloc(1_048_576);
        try {
          installAssets(driver);
          seedScope(driver);
          for (let ordinal = 0; ordinal < 16; ordinal += 1) {
            insertSkill(driver, { ordinal, path: `files/${ordinal}`, content: oneMiB });
          }
          insertParent(driver, {
            assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST,
            fileCount: 16, byteSize: 16_777_216,
          });
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("aggregate over 16 MiB cannot seal", () => {
        const driver = create();
        const oneMiB = Buffer.alloc(1_048_576);
        try {
          installAssets(driver);
          seedScope(driver);
          for (let ordinal = 0; ordinal < 17; ordinal += 1) {
            insertSkill(driver, { ordinal, path: `files/${ordinal}`, content: oneMiB });
          }
          assert.throws(() => insertParent(driver, {
            assetVersionId: SKILL_ID, assetKind: "SKILL", assetDigest: SKILL_DIGEST,
            fileCount: 17, byteSize: 16_777_216,
          }), /Registry Agent asset content is incomplete/u);
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("duplicate ordinal and path are stopped before completeness", () => {
        const driver = create();
        try {
          installAssets(driver);
          seedScope(driver);
          insertSkill(driver, { ordinal: 0, path: "SKILL.md", content: Buffer.from("a") });
          expectUnchanged(
            driver,
            "platform_skill_version_files",
            () => insertSkill(driver, { ordinal: 0, path: "other.md", content: Buffer.from("b") }),
            /Registry Skill files are sealed or cannot be replaced/u,
          );
          expectUnchanged(
            driver,
            "platform_skill_version_files",
            () => insertSkill(driver, { ordinal: 1, path: "SKILL.md", content: Buffer.from("b") }),
            /Registry Skill files are sealed or cannot be replaced/u,
          );
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });
    });
  }
});

test("both drivers close creator scope, Tool/Skill parent-last completeness, late-child, and deferred-orphan boundaries", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      const positive = create();
      try {
        installAssets(positive);
        seedScope(positive);
        seedAssertion(positive, { assertionId: SECOND_ASSET_ASSERTION_ID });
        insertTool(positive, { manifestJson: "{\"tool\":true}" });
        insertSkill(positive, { ordinal: 0, path: "SKILL.md", content: Buffer.from("abc") });
        insertSkill(positive, { ordinal: 1, path: "scripts/run.sh", mode: 365, content: new Uint8Array() });
        insertParent(positive, { byteSize: Buffer.byteLength("{\"tool\":true}") });
        insertParent(positive, {
          assetVersionId: SKILL_ID,
          assetKind: "SKILL",
          assetDigest: SKILL_DIGEST,
          fileCount: 2,
          byteSize: 3,
          assertionId: SECOND_ASSET_ASSERTION_ID,
        });
        expectUnchanged(
          positive,
          "platform_tool_manifest_version_content",
          () => insertTool(positive, { manifestJson: "{\"late\":true}" }),
          /Tool-manifest content is sealed or cannot be replaced/u,
        );
        expectUnchanged(
          positive,
          "platform_skill_version_files",
          () => insertSkill(positive, { ordinal: 2, path: "late.txt" }),
          /Skill files are sealed or cannot be replaced/u,
        );
        assert.deepEqual(positive.queryAll("PRAGMA foreign_key_check"), []);
        positive.commit();
      } finally {
        if (positive.inTransaction) positive.rollback();
        positive.close();
      }

      const incomplete = create();
      try {
        installAssets(incomplete);
        seedScope(incomplete);
        insertTool(incomplete);
        assert.throws(() => insertParent(incomplete, { byteSize: 3 }), /content is incomplete/u);
        assert.equal(incomplete.queryOne<{ readonly n: number }>(
          "SELECT COUNT(*) AS n FROM platform_agent_asset_versions",
        )?.n, 0);
      } finally {
        if (incomplete.inTransaction) incomplete.rollback();
        incomplete.close();
      }

      const scopeMismatch = create();
      try {
        installAssets(scopeMismatch);
        seedAgent(scopeMismatch);
        seedService(scopeMismatch);
        seedAssertion(scopeMismatch, { action: "CONFIG_PUBLISH" });
        insertTool(scopeMismatch);
        assert.throws(() => insertParent(scopeMismatch), /creator scope mismatch/u);
      } finally {
        if (scopeMismatch.inTransaction) scopeMismatch.rollback();
        scopeMismatch.close();
      }

      const orphan = create();
      try {
        installAssets(orphan);
        insertTool(orphan);
        assert.throws(() => orphan.commit(), /FOREIGN KEY constraint failed/iu);
        assert.equal(orphan.inTransaction, true);
      } finally {
        if (orphan.inTransaction) orphan.rollback();
        orphan.close();
      }
    });
  }
});

const INSERT_ATTACKS = [
  { name: "plain", prefix: "INSERT", suffix: "" },
  { name: "OR ABORT", prefix: "INSERT OR ABORT", suffix: "" },
  { name: "OR FAIL", prefix: "INSERT OR FAIL", suffix: "" },
  { name: "OR IGNORE", prefix: "INSERT OR IGNORE", suffix: "" },
  { name: "OR REPLACE", prefix: "INSERT OR REPLACE", suffix: "" },
  { name: "REPLACE INTO", prefix: "REPLACE", suffix: "" },
] as const;

test("both drivers close every child conflict and every history write with recursive triggers ON and OFF", async (t) => {
  for (const recursiveTriggers of [true, false]) {
    for (const [label, create] of DRIVER_FACTORIES) {
      await t.test(`${label}; recursive=${recursiveTriggers ? "ON" : "OFF"}`, () => {
        const driver = create(recursiveTriggers);
        try {
          installAssets(driver);
          seedScope(driver);
          seedAssertion(driver, { assertionId: SECOND_ASSET_ASSERTION_ID });
          seedAssertion(driver, { assertionId: THIRD_ASSET_ASSERTION_ID });
          insertTool(driver);
          insertSkill(driver);

          for (const attack of INSERT_ATTACKS) {
            expectUnchanged(
              driver,
              "platform_tool_manifest_version_content",
              () => insertTool(driver, { manifestJson: "{\"replacement\":true}" }, attack.prefix, attack.suffix),
              /cannot be replaced/u,
            );
            expectUnchanged(
              driver,
              "platform_skill_version_files",
              () => insertSkill(driver, { ordinal: 0, path: "replacement.md" }, attack.prefix, attack.suffix),
              /cannot be replaced/u,
            );
            expectUnchanged(
              driver,
              "platform_skill_version_files",
              () => insertSkill(driver, { ordinal: 1, path: "SKILL.md" }, attack.prefix, attack.suffix),
              /cannot be replaced/u,
            );
          }

          for (const suffix of [
            "ON CONFLICT(org_id, agent_id, asset_version_id) DO NOTHING",
            "ON CONFLICT(org_id, agent_id, asset_version_id) DO UPDATE SET manifest_json=excluded.manifest_json",
          ]) {
            expectUnchanged(
              driver,
              "platform_tool_manifest_version_content",
              () => insertTool(driver, { manifestJson: "{\"replacement\":true}" }, "INSERT", suffix),
              /Registry Tool-manifest content is sealed or cannot be replaced/u,
            );
          }
          for (const attack of [
            {
              options: { ordinal: 0, path: "other.md", content: Buffer.from("replacement") },
              target: "(org_id, agent_id, asset_version_id, file_ordinal)",
            },
            {
              options: { ordinal: 1, path: "SKILL.md", content: Buffer.from("replacement") },
              target: "(org_id, agent_id, asset_version_id, file_path)",
            },
          ] as const) {
            for (const action of [
              "DO NOTHING",
              "DO UPDATE SET file_mode=excluded.file_mode",
            ]) {
              expectUnchanged(
                driver,
                "platform_skill_version_files",
                () => insertSkill(driver, attack.options, "INSERT", `ON CONFLICT${attack.target} ${action}`),
                /Registry Skill files are sealed or cannot be replaced/u,
              );
            }
          }

          insertSkill(driver, { ordinal: 1, path: "notes.md", content: Buffer.from("d") });
          insertTool(driver, { assetVersionId: SECOND_TOOL_ID });
          insertParent(driver);
          insertParent(driver, {
            assetVersionId: SKILL_ID,
            assetKind: "SKILL",
            assetDigest: SKILL_DIGEST,
            fileCount: 2,
            byteSize: 4,
            assertionId: SECOND_ASSET_ASSERTION_ID,
          });
          insertParent(driver, {
            assetVersionId: SECOND_TOOL_ID,
            assetDigest: SECOND_TOOL_DIGEST,
            assertionId: THIRD_ASSET_ASSERTION_ID,
          });

          expectUnchanged(
            driver,
            "platform_tool_manifest_version_content",
            () => insertTool(driver, { manifestJson: "{\"late\":true}" }),
            /Registry Tool-manifest content is sealed or cannot be replaced/u,
          );
          expectUnchanged(
            driver,
            "platform_skill_version_files",
            () => insertSkill(driver, { ordinal: 2, path: "late.txt", content: Buffer.from("x") }),
            /Registry Skill files are sealed or cannot be replaced/u,
          );

          const tableColumns = new Map<string, readonly string[]>([
            ["platform_tool_manifest_version_content", [
              "org_id", "agent_id", "asset_version_id", "asset_kind", "manifest_json",
            ]],
            ["platform_skill_version_files", [
              "org_id", "agent_id", "asset_version_id", "asset_kind", "file_ordinal",
              "file_path", "file_mode", "file_content",
            ]],
            ["platform_agent_asset_versions", [
              "org_id", "agent_id", "asset_version_id", "asset_kind", "asset_digest",
              "file_count", "byte_size", "created_by_actor_id",
              "created_by_actor_assertion_id", "created_by_service_principal_id",
              "created_trace_id", "created_at_ms",
            ]],
          ]);
          for (const [table, columns] of tableColumns) {
            for (const column of columns) {
              expectUnchanged(
                driver,
                table,
                () => driver.execute(`UPDATE ${table} SET ${column} = ${column}`),
                /immutable/u,
              );
              expectUnchanged(
                driver,
                table,
                () => driver.execute(`UPDATE OR REPLACE ${table} SET ${column} = ${column}`),
                /immutable/u,
              );
            }
            expectUnchanged(
              driver,
              table,
              () => driver.execute(`DELETE FROM ${table}`),
              /retained/u,
            );
          }

          for (const prefix of ["UPDATE", "UPDATE OR REPLACE"]) {
            expectUnchanged(
              driver,
              "platform_tool_manifest_version_content",
              () => driver.execute(`${prefix} platform_tool_manifest_version_content
                SET asset_version_id = ? WHERE asset_version_id = ?`, [SECOND_TOOL_ID, TOOL_ID]),
              /immutable/u,
            );
            expectUnchanged(
              driver,
              "platform_skill_version_files",
              () => driver.execute(`${prefix} platform_skill_version_files
                SET file_path = 'notes.md' WHERE file_ordinal = 0`),
              /immutable/u,
            );
            expectUnchanged(
              driver,
              "platform_agent_asset_versions",
              () => driver.execute(`${prefix} platform_agent_asset_versions
                SET asset_version_id = ? WHERE asset_version_id = ?`, [SECOND_TOOL_ID, TOOL_ID]),
              /immutable/u,
            );
          }
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });
    }
  }
});

test("both drivers attack all six parent conflict domains with every INSERT spelling under recursive triggers ON and OFF", async (t) => {
  const domains: readonly Readonly<{
    name: string;
    target: string;
    seed(driver: Driver): void;
    row(): Parameters<typeof insertParent>[1];
  }>[] = [
    {
      name: "primary key",
      target: "(org_id, agent_id, asset_version_id)",
      seed() {},
      row: () => ({ createdAtMs: 2 }),
    },
    {
      name: "global asset_version_id UNIQUE",
      target: "(asset_version_id)",
      seed(driver) {
        seedAgent(driver, OTHER_ORG_ID, OTHER_AGENT_ID);
        seedAssertion(driver, {
          assertionId: SECOND_ASSET_ASSERTION_ID,
          orgId: OTHER_ORG_ID,
          agentId: OTHER_AGENT_ID,
        });
        insertTool(driver, { orgId: OTHER_ORG_ID, agentId: OTHER_AGENT_ID });
      },
      row: () => ({
        orgId: OTHER_ORG_ID,
        agentId: OTHER_AGENT_ID,
        assertionId: SECOND_ASSET_ASSERTION_ID,
      }),
    },
    {
      name: "creator assertion UNIQUE",
      target: "(created_by_actor_assertion_id)",
      seed(driver) { insertTool(driver, { assetVersionId: SECOND_TOOL_ID }); },
      row: () => ({ assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }),
    },
    {
      name: "four-column identity UNIQUE",
      target: "(org_id, agent_id, asset_version_id, asset_kind)",
      seed() {},
      row: () => ({ createdAtMs: 2 }),
    },
    {
      name: "five-column Decision #51 identity UNIQUE",
      target: "(org_id, agent_id, asset_version_id, asset_kind, asset_digest)",
      seed() {},
      row: () => ({ createdAtMs: 2 }),
    },
    {
      name: "content identity UNIQUE",
      target: "(org_id, agent_id, asset_kind, asset_digest)",
      seed(driver) {
        seedAssertion(driver, { assertionId: THIRD_ASSET_ASSERTION_ID });
        insertTool(driver, { assetVersionId: THIRD_TOOL_ID });
      },
      row: () => ({
        assetVersionId: THIRD_TOOL_ID,
        assertionId: THIRD_ASSET_ASSERTION_ID,
      }),
    },
  ];

  for (const recursiveTriggers of [true, false]) {
    for (const [label, create] of DRIVER_FACTORIES) {
      await t.test(`${label}; recursive=${recursiveTriggers ? "ON" : "OFF"}`, async (driverTest) => {
        for (const domain of domains) {
          await driverTest.test(domain.name, () => {
            const driver = create(recursiveTriggers);
            try {
              installAssets(driver);
              seedScope(driver);
              insertTool(driver);
              insertParent(driver);
              domain.seed(driver);
              for (const attack of INSERT_ATTACKS) {
                expectUnchanged(
                  driver,
                  "platform_agent_asset_versions",
                  () => insertParent(driver, domain.row(), attack.prefix),
                  /Registry Agent asset versions cannot be replaced/u,
                );
              }
              for (const action of [
                "DO NOTHING",
                "DO UPDATE SET created_at_ms=excluded.created_at_ms",
              ]) {
                expectUnchanged(
                  driver,
                  "platform_agent_asset_versions",
                  () => insertParent(
                    driver,
                    domain.row(),
                    "INSERT",
                    `ON CONFLICT${domain.target} ${action}`,
                  ),
                  /Registry Agent asset versions cannot be replaced/u,
                );
              }
            } finally {
              if (driver.inTransaction) driver.rollback();
              driver.close();
            }
          });
        }
      });
    }
  }

  const noReplaceSql = REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[9].sql;
  for (const requiredArm of [
    "existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY",
    "existing.asset_version_id COLLATE BINARY\n       = NEW.asset_version_id COLLATE BINARY",
    "existing.created_by_actor_assertion_id COLLATE BINARY\n       = NEW.created_by_actor_assertion_id COLLATE BINARY",
    "existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY",
    "existing.asset_digest COLLATE BINARY = NEW.asset_digest COLLATE BINARY",
  ]) {
    assert.ok(noReplaceSql.includes(requiredArm), requiredArm);
  }
});

test("a sacrificial seventh parent UNIQUE is detected although no_replace has only the accepted six arms", async (t) => {
  const acceptedParentSql = REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[2].sql;
  const sacrificialParentSql = acceptedParentSql.replace(
    "  UNIQUE (created_by_actor_assertion_id),",
    "  UNIQUE (created_by_actor_assertion_id),\n  UNIQUE (created_trace_id),",
  );
  assert.notEqual(sacrificialParentSql, acceptedParentSql);
  assert.doesNotMatch(
    REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[9].sql,
    /existing\.created_trace_id/iu,
  );

  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      const driver = create();
      try {
        installWithObjectSql(driver, (sql, ordinal) => (
          ordinal === 2 ? sacrificialParentSql : sql
        ));
        assert.equal(
          driver.queryAll("PRAGMA index_list('platform_agent_asset_versions')").length,
          7,
        );
        const failure = captureFailure(() => (
          assertRegistryAgentAssetsV12Schema(readFacade(driver))
        ));
        assert.ok(failure instanceof RegistryAgentAssetsV12SchemaError);
        assert.match(failure.message, /platform_agent_asset_versions/u);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });
  }
});

test("both drivers reject the complete assertion tamper and table-substitution matrix", async (t) => {
  interface AssertionAttack {
    readonly name: string;
    setup(driver: Driver): void;
  }
  const installThen = (tamper: (driver: Driver) => void): AssertionAttack["setup"] => (
    (driver) => {
      installAssets(driver);
      tamper(driver);
    }
  );
  const mutateObject = (
    ordinal: number,
    mutate: (sql: string) => string,
  ): AssertionAttack["setup"] => ((driver) => {
    installWithObjectSql(driver, (sql, current) => (
      current === ordinal ? mutate(sql) : sql
    ));
  });
  const attacks: readonly AssertionAttack[] = [
    {
      name: "missing object",
      setup(driver) {
        installWithObjectSql(driver, (sql, ordinal) => ordinal === 13 ? undefined : sql);
      },
    },
    {
      name: "changed trigger SQL",
      setup: mutateObject(10, (sql) => sql.replace(
        "Registry Agent asset versions are immutable",
        "changed immutable message",
      )),
    },
    {
      name: "extra owned trigger",
      setup: installThen((driver) => driver.execute(`CREATE TRIGGER unexpected_asset_guard
        BEFORE INSERT ON platform_agent_asset_versions BEGIN SELECT 1; END`)),
    },
    {
      name: "case-varied protected name",
      setup: mutateObject(11, (sql) => sql.replace(
        "platform_agent_asset_versions_retained",
        "PLATFORM_AGENT_ASSET_VERSIONS_RETAINED",
      )),
    },
    {
      name: "explicit application-owned index",
      setup: installThen((driver) => driver.execute(
        "CREATE INDEX unexpected_asset_index ON platform_agent_asset_versions(created_at_ms)",
      )),
    },
    {
      name: "protected trigger on wrong target",
      setup: mutateObject(10, (sql) => sql.replace(
        "BEFORE UPDATE ON platform_agent_asset_versions",
        "BEFORE UPDATE ON platform_tool_manifest_version_content",
      )),
    },
    {
      name: "rowid table substitution",
      setup: mutateObject(0, (sql) => sql.replace(
        ") STRICT, WITHOUT ROWID",
        ") STRICT",
      )),
    },
    {
      name: "ordinary non-STRICT table substitution",
      setup: mutateObject(0, (sql) => sql.replace(
        ") STRICT, WITHOUT ROWID",
        ")",
      )),
    },
    {
      name: "NOCASE table substitution",
      setup: mutateObject(0, (sql) => sql.replace(
        "org_id TEXT COLLATE BINARY",
        "org_id TEXT COLLATE NOCASE",
      )),
    },
    {
      name: "altered CHECK bound",
      setup: mutateObject(0, (sql) => sql.replace(
        "BETWEEN 1 AND 1048576",
        "BETWEEN 1 AND 1048575",
      )),
    },
    {
      name: "altered child FK timing",
      setup: mutateObject(0, (sql) => sql.replace(
        "\n    DEFERRABLE INITIALLY DEFERRED",
        "",
      )),
    },
    {
      name: "altered immediate external-parent FK timing",
      setup: mutateObject(2, (sql) => sql.replace(
        "REFERENCES platform_service_principals(service_principal_id),",
        "REFERENCES platform_service_principals(service_principal_id)\n    DEFERRABLE INITIALLY DEFERRED,",
      )),
    },
    {
      name: "TEMP protected name",
      setup: installThen((driver) => driver.execute(
        "CREATE TEMP TABLE platform_agent_asset_versions(x INTEGER)",
      )),
    },
    {
      name: "TEMP trigger on owned main table",
      setup: installThen((driver) => driver.execute(`CREATE TEMP TRIGGER unexpected_asset_temp_guard
        BEFORE INSERT ON main.platform_agent_asset_versions BEGIN SELECT 1; END`)),
    },
    {
      name: "attached schema",
      setup: installThen((driver) => driver.executeScript("ATTACH ':memory:' AS auxiliary")),
    },
    {
      name: "TEMP database-list shadow cannot hide attachment",
      setup: installThen((driver) => driver.executeScript(`ATTACH ':memory:' AS auxiliary;
        CREATE TEMP TABLE pragma_database_list(seq INTEGER, name TEXT, file TEXT);
        INSERT INTO temp.pragma_database_list VALUES (0, 'main', ''), (1, 'temp', '');`)),
    },
    {
      name: "main database-list shadow fails closed",
      setup: installThen((driver) => driver.executeScript(`
        CREATE VIRTUAL TABLE main.pragma_database_list USING fts5(seq, name, file);
        INSERT INTO main.pragma_database_list VALUES (0, 'main', ''), (1, 'temp', '');
      `)),
    },
  ];

  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, async (driverTest) => {
      for (const attack of attacks) {
        await driverTest.test(attack.name, () => {
          const driver = create();
          try {
            attack.setup(driver);
            const failure = captureFailure(() => (
              assertRegistryAgentAssetsV12Schema(readFacade(driver))
            ));
            assert.ok(failure instanceof RegistryAgentAssetsV12SchemaError);
          } finally {
            if (driver.inTransaction) driver.rollback();
            driver.close();
          }
        });
      }
    });
  }
});

test("both drivers prove configured PRAGMAs and the three unsafe-connection negative controls", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, async (driverTest) => {
      await driverTest.test("configured positive", () => {
        const driver = create();
        try {
          installAssets(driver);
          assertConfiguredPragmas(driver);
          assertRegistryAgentAssetsV12Schema(readFacade(driver));
          seedScope(driver);
          insertTool(driver);
          insertParent(driver);
          assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
          driver.commit();
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("foreign_keys OFF admits a deferred orphan", () => {
        const driver = create();
        try {
          driver.executeScript("PRAGMA foreign_keys = OFF");
          installAssets(driver);
          assert.equal(driver.queryOne<{ readonly value: number }>(
            "SELECT foreign_keys AS value FROM pragma_foreign_keys()",
          )?.value, 0);
          insertTool(driver);
          driver.commit();
          assert.equal(driver.queryAll("PRAGMA foreign_key_check").length, 1);
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("ignore_check_constraints ON admits invalid representation", () => {
        const driver = create();
        try {
          installAssets(driver);
          driver.executeScript("PRAGMA ignore_check_constraints = ON");
          assert.equal(driver.queryOne<{ readonly value: number }>(
            "SELECT ignore_check_constraints AS value FROM pragma_ignore_check_constraints()",
          )?.value, 1);
          insertTool(driver, {
            assetVersionId: `bad_${"H".repeat(22)}`,
            manifestJson: "{",
          });
          assert.equal(driver.queryOne<{ readonly n: number }>(
            "SELECT COUNT(*) AS n FROM platform_tool_manifest_version_content",
          )?.n, 1);
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("defer_foreign_keys ON moves an immediate service failure to COMMIT", () => {
        const driver = create();
        try {
          installAssets(driver);
          driver.executeScript("PRAGMA defer_foreign_keys = ON");
          assert.equal(driver.queryOne<{ readonly value: number }>(
            "SELECT defer_foreign_keys AS value FROM pragma_defer_foreign_keys()",
          )?.value, 1);
          seedAgent(driver);
          seedAssertion(driver);
          insertTool(driver);
          insertParent(driver);
          assert.equal(driver.queryOne<{ readonly n: number }>(
            "SELECT COUNT(*) AS n FROM platform_agent_asset_versions",
          )?.n, 1);
          assert.throws(() => driver.commit(), /FOREIGN KEY constraint failed/iu);
          assert.equal(driver.inTransaction, true);
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });

      await driverTest.test("NOCASE external parent key is an unsupported bypass control", () => {
        const driver = create();
        try {
          installAssets(driver, "NOCASE");
          seedAgent(driver);
          seedService(driver, "SERVICE/control-plane");
          seedAssertion(driver);
          insertTool(driver);
          insertParent(driver);
          assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });
    });
  }
});

function installConfigurationC(driver: Driver): void {
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
}

function insertConfigurationReference(
  driver: Driver,
  kind: "TOOL_MANIFEST" | "SKILL",
  ordinal: number,
  assetVersionId: string,
  digest: string,
  options: { readonly orgId?: string; readonly agentId?: string } = {},
): void {
  driver.execute(`INSERT INTO platform_agent_config_asset_refs(
    org_id, agent_id, config_version, asset_kind,
    asset_ordinal, asset_version_id, asset_digest
  ) VALUES (?, ?, 1, ?, ?, ?, ?)`, [
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    kind,
    ordinal,
    assetVersionId,
    digest,
  ]);
}

function insertConfigurationParent(
  driver: Driver,
  toolCount: number,
  skillCount: number,
): void {
  driver.execute(`INSERT INTO platform_agent_config_versions(
    org_id, agent_id, config_version, schema_version,
    configuration_digest, configuration_json,
    tool_manifest_ref_count, skill_ref_count, resolved_bundle_digest,
    created_by_actor_id, created_by_actor_assertion_id,
    created_trace_id, created_at_ms
  ) VALUES (?, ?, 1, 1, ?, '{}', ?, ?, ?, ?, ?, ?, 1)`, [
    ORG_ID,
    AGENT_ID,
    CONFIGURATION_DIGEST,
    toolCount,
    skillCount,
    RESOLVED_BUNDLE_DIGEST,
    ACTOR_ID,
    CONFIG_ASSERTION_ID,
    TRACE_ID,
  ]);
}

function installRealAssetAndConfigurationGraph(driver: Driver): void {
  installAssets(driver);
  installConfigurationC(driver);
  seedAgent(driver);
  seedService(driver);
  seedAssertion(driver);
  seedAssertion(driver, { assertionId: SECOND_ASSET_ASSERTION_ID });
  seedAssertion(driver, { assertionId: CONFIG_ASSERTION_ID, action: "CONFIG_PUBLISH" });
  insertTool(driver);
  insertSkill(driver);
  insertParent(driver);
  insertParent(driver, {
    assetVersionId: SKILL_ID,
    assetKind: "SKILL",
    assetDigest: SKILL_DIGEST,
    byteSize: 3,
    assertionId: SECOND_ASSET_ASSERTION_ID,
  });
}

test("Decision #51 zero/nonzero references bind only to this exact five-column BINARY asset parent in both drivers", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(`${label}: zero references require no asset`, () => {
      const driver = create();
      try {
        installAssets(driver);
        installConfigurationC(driver);
        seedAgent(driver);
        seedAssertion(driver, {
          assertionId: CONFIG_ASSERTION_ID,
          action: "CONFIG_PUBLISH",
        });
        insertConfigurationParent(driver, 0, 0);
        assert.equal(driver.queryOne<{ readonly n: number }>(
          "SELECT COUNT(*) AS n FROM platform_agent_asset_versions",
        )?.n, 0);
        assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
        driver.commit();
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });

    await t.test(`${label}: positive Tool plus Skill`, () => {
      const driver = create();
      try {
        installRealAssetAndConfigurationGraph(driver);
        insertConfigurationReference(driver, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST);
        insertConfigurationReference(driver, "SKILL", 0, SKILL_ID, SKILL_DIGEST);
        insertConfigurationParent(driver, 1, 1);
        assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
        driver.commit();
        assert.equal(driver.queryOne<{ readonly n: number }>(
          "SELECT COUNT(*) AS n FROM platform_agent_config_versions",
        )?.n, 1);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });

    for (const attack of [
      {
        name: "wrong kind",
        insert(driver: Driver) { insertConfigurationReference(driver, "SKILL", 0, TOOL_ID, TOOL_DIGEST); },
      },
      {
        name: "wrong digest",
        insert(driver: Driver) { insertConfigurationReference(driver, "TOOL_MANIFEST", 0, TOOL_ID, SECOND_TOOL_DIGEST); },
      },
      {
        name: "missing id",
        insert(driver: Driver) { insertConfigurationReference(driver, "TOOL_MANIFEST", 0, SECOND_TOOL_ID, TOOL_DIGEST); },
      },
      {
        name: "wrong organization",
        insert(driver: Driver) { insertConfigurationReference(driver, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST, { orgId: OTHER_ORG_ID }); },
      },
      {
        name: "wrong Agent",
        insert(driver: Driver) { insertConfigurationReference(driver, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST, { agentId: OTHER_AGENT_ID }); },
      },
      {
        name: "invalid ordinal",
        insert(driver: Driver) { insertConfigurationReference(driver, "TOOL_MANIFEST", -1, TOOL_ID, TOOL_DIGEST); },
      },
    ]) {
      await t.test(`${label}: ${attack.name}`, () => {
        const driver = create();
        try {
          installRealAssetAndConfigurationGraph(driver);
          assert.throws(() => attack.insert(driver), /constraint|FOREIGN KEY/iu);
          assert.equal(driver.queryOne<{ readonly n: number }>(
            "SELECT COUNT(*) AS n FROM platform_agent_config_asset_refs",
          )?.n, 0);
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      });
    }

    await t.test(`${label}: gapped/reordered ordinal set cannot seal`, () => {
      const driver = create();
      try {
        installRealAssetAndConfigurationGraph(driver);
        insertConfigurationReference(driver, "TOOL_MANIFEST", 1, TOOL_ID, TOOL_DIGEST);
        assert.throws(() => insertConfigurationParent(driver, 1, 0), /references are incomplete/u);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });

    await t.test(`${label}: NOCASE asset-parent substitution fails the exact-schema prerequisite`, () => {
      const driver = create();
      try {
        installWithObjectSql(driver, (sql, ordinal) => (
          ordinal === 2 ? sql.replaceAll("COLLATE BINARY", "COLLATE NOCASE") : sql
        ));
        installConfigurationC(driver);
        const failure = captureFailure(() => (
          assertRegistryAgentAssetsV12Schema(readFacade(driver))
        ));
        assert.ok(failure instanceof RegistryAgentAssetsV12SchemaError);
        assert.match(failure.message, /platform_agent_asset_versions/u);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });
  }
});
