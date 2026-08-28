import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import * as schemaModule from "./registry-agent-assets-v12-schema.ts";

const {
  assertRegistryAgentAssetsV12Schema,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS,
  RegistryAgentAssetsV12SchemaError,
} = schemaModule;

const EXPECTED_OBJECTS = [
  ["table", "platform_tool_manifest_version_content", "platform_tool_manifest_version_content", 1_436, "ecbf82c7676f893b9fce453005138e375e5f0c5e2ac62699372159de8d357a5a"],
  ["table", "platform_skill_version_files", "platform_skill_version_files", 1_679, "f5d106ce6b71373bf11cb0ecb056f38b310e6c210158eac99903d81ba8fd772f"],
  ["table", "platform_agent_asset_versions", "platform_agent_asset_versions", 3_751, "cb73383ec082b926dc773c117cf4230c90566cfddc1bdf0e7f5595159dcb4b26"],
  ["trigger", "platform_tool_manifest_version_content_no_replace", "platform_tool_manifest_version_content", 913, "b842c72131cfc1482d705857fa8cda5e399e6af007d2d136425cb0914db846c4"],
  ["trigger", "platform_tool_manifest_version_content_immutable", "platform_tool_manifest_version_content", 199, "048fefe20c8dd93425d9deba460b0ca2e482b3b4bd65eabc16c9693e2ca83552"],
  ["trigger", "platform_tool_manifest_version_content_retained", "platform_tool_manifest_version_content", 197, "2cf4fbdca615c09cf4792baa59899a370dc9bd9a60c908f22aba86bb7561e48e"],
  ["trigger", "platform_skill_version_files_no_replace", "platform_skill_version_files", 1_249, "3dbc33e33594588daf794607713cbcbeb00c7af17b4ef7355c6dfb2a4af4b038"],
  ["trigger", "platform_skill_version_files_immutable", "platform_skill_version_files", 170, "009f8f6b7c72724df4fb5530de9b45bd7c2dcf69f1eda4a5b05b42a39c9b0b05"],
  ["trigger", "platform_skill_version_files_retained", "platform_skill_version_files", 168, "726d9f82070bc82370723f057b9d106f84451662728b14fbefbfdc4258286602"],
  ["trigger", "platform_agent_asset_versions_no_replace", "platform_agent_asset_versions", 1_728, "161b300af822e798f65e84959043bf86de058a7a16b7b89eeef702d55e6c5757"],
  ["trigger", "platform_agent_asset_versions_immutable", "platform_agent_asset_versions", 181, "0fd13170a6ebf94d3f04ff2ed788b18beef15b9e47bff73d7ac9bd068c663af1"],
  ["trigger", "platform_agent_asset_versions_retained", "platform_agent_asset_versions", 179, "13e9cdbd67211152a1b90d26196e86387341a24089eb01ef9ccac67ce73d2050"],
  ["trigger", "platform_agent_asset_versions_creator_scope", "platform_agent_asset_versions", 1_177, "91b42ca26c9f709035d1ef9ba5dc9e5e0e0a09564d535e4f262283f63e3027b4"],
  ["trigger", "platform_agent_asset_versions_content_complete", "platform_agent_asset_versions", 3_037, "48ef2380a2eb12cb99ca22df4bcae09e7968da70f3864cf61eb7f58f686a6709"],
] as const;

const OWNED_TABLES = [
  "platform_tool_manifest_version_content",
  "platform_skill_version_files",
  "platform_agent_asset_versions",
] as const;

const ORG_ID = "org-A";
const OTHER_ORG_ID = "org-B";
const AGENT_ID = `agt_${"A".repeat(22)}`;
const OTHER_AGENT_ID = `agt_${"Z".repeat(22)}`;
const ACTOR_ID = `act_${"B".repeat(22)}`;
const OTHER_ACTOR_ID = `act_${"Y".repeat(22)}`;
const ASSERTION_ID = `asn_${"C".repeat(22)}`;
const SECOND_ASSERTION_ID = `asn_${"D".repeat(22)}`;
const THIRD_ASSERTION_ID = `asn_${"E".repeat(22)}`;
const DECOY_ASSERTION_ID = `asn_${"F".repeat(22)}`;
const TRACE_ID = `trc_${"G".repeat(22)}`;
const OTHER_TRACE_ID = `trc_${"X".repeat(22)}`;
const TOOL_ID = `tmv_${"H".repeat(22)}`;
const SECOND_TOOL_ID = `tmv_${"I".repeat(22)}`;
const THIRD_TOOL_ID = `tmv_${"J".repeat(22)}`;
const SKILL_ID = `skv_${"K".repeat(22)}`;
const SECOND_SKILL_ID = `skv_${"L".repeat(22)}`;
const SERVICE_ID = "service/control-plane";
const TOOL_DIGEST = "a".repeat(64);
const SECOND_TOOL_DIGEST = "b".repeat(64);
const SKILL_DIGEST = "c".repeat(64);

type AssetKind = "TOOL_MANIFEST" | "SKILL";

interface AssetParentRow {
  readonly orgId: string;
  readonly agentId: string;
  readonly assetVersionId: string;
  readonly assetKind: AssetKind;
  readonly assetDigest: string;
  readonly fileCount: number;
  readonly byteSize: number;
  readonly actorId: string;
  readonly assertionId: string;
  readonly serviceId: string;
  readonly traceId: string;
  readonly createdAtMs: number;
}

function configuredDatabase(recursiveTriggers = true): DatabaseSync {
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
  return database;
}

function readFacade(database: DatabaseSync): PublicationReadSql {
  return {
    queryOne<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
  };
}

function installSchema(
  database: DatabaseSync,
  afterExecute: (sql: string) => void = () => {},
): void {
  const facade: PublicationMutationSql = {
    ...readFacade(database),
    execute(sql: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true, "asset DDL must remain caller-owned");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "asset DDL may not end the transaction");
      afterExecute(sql);
    },
    withSavepoint<Result>(): Result {
      assert.fail("asset installation must not request a savepoint");
    },
  };
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT.install(facade);
}

/** Test-only external parent interfaces; these fixtures earn zero ownership credit. */
function createParentFixtures(
  database: DatabaseSync,
  parentCollation: "BINARY" | "NOCASE" = "BINARY",
): void {
  database.exec(`
    CREATE TABLE platform_agents (
      org_id TEXT COLLATE ${parentCollation} NOT NULL,
      agent_id TEXT COLLATE ${parentCollation} NOT NULL,
      status TEXT COLLATE BINARY NOT NULL,
      next_config_version INTEGER NOT NULL DEFAULT 1,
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
  `);
}

function beginInstalled(database: DatabaseSync): void {
  database.exec("BEGIN IMMEDIATE");
  installSchema(database);
}

function closeDatabase(database: DatabaseSync): void {
  if (database.isTransaction) database.exec("ROLLBACK");
  database.close();
}

function seedAgent(
  database: DatabaseSync,
  options: {
    readonly orgId?: string;
    readonly agentId?: string;
    readonly status?: string;
    readonly nextConfigVersion?: number;
  } = {},
): void {
  database.prepare(`INSERT INTO platform_agents(
    org_id, agent_id, status, next_config_version
  ) VALUES (?, ?, ?, ?)`).run(
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    options.status ?? "ACTIVE",
    options.nextConfigVersion ?? 1,
  );
}

function seedService(database: DatabaseSync, serviceId = SERVICE_ID): void {
  database.prepare(
    "INSERT INTO platform_service_principals(service_principal_id) VALUES (?)",
  ).run(serviceId);
}

function seedAssertion(
  database: DatabaseSync,
  options: {
    readonly assertionId?: string;
    readonly orgId?: string;
    readonly actorId?: string;
    readonly action?: string;
    readonly agentId?: string;
    readonly sessionId?: string | null;
    readonly applicationId?: string | null;
    readonly conversationId?: string | null;
    readonly traceId?: string;
  } = {},
): void {
  database.prepare(`INSERT INTO platform_actor_assertions(
    assertion_id, org_id, actor_id, action, agent_id,
    session_id, application_id, conversation_id, trace_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    options.assertionId ?? ASSERTION_ID,
    options.orgId ?? ORG_ID,
    options.actorId ?? ACTOR_ID,
    options.action ?? "ASSET_PUBLISH",
    options.agentId ?? AGENT_ID,
    options.sessionId ?? null,
    options.applicationId ?? null,
    options.conversationId ?? null,
    options.traceId ?? TRACE_ID,
  );
}

function parentRow(overrides: Partial<AssetParentRow> = {}): AssetParentRow {
  return {
    orgId: ORG_ID,
    agentId: AGENT_ID,
    assetVersionId: TOOL_ID,
    assetKind: "TOOL_MANIFEST",
    assetDigest: TOOL_DIGEST,
    fileCount: 1,
    byteSize: 2,
    actorId: ACTOR_ID,
    assertionId: ASSERTION_ID,
    serviceId: SERVICE_ID,
    traceId: TRACE_ID,
    createdAtMs: 1,
    ...overrides,
  };
}

function insertParent(
  database: DatabaseSync,
  row = parentRow(),
  prefix = "INSERT",
  suffix = "",
): void {
  database.prepare(`${prefix} INTO platform_agent_asset_versions(
    org_id, agent_id, asset_version_id, asset_kind, asset_digest,
    file_count, byte_size, created_by_actor_id,
    created_by_actor_assertion_id, created_by_service_principal_id,
    created_trace_id, created_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ${suffix}`).run(
    row.orgId,
    row.agentId,
    row.assetVersionId,
    row.assetKind,
    row.assetDigest,
    row.fileCount,
    row.byteSize,
    row.actorId,
    row.assertionId,
    row.serviceId,
    row.traceId,
    row.createdAtMs,
  );
}

function insertToolContent(
  database: DatabaseSync,
  options: {
    readonly orgId?: string;
    readonly agentId?: string;
    readonly assetVersionId?: string;
    readonly manifestJson?: string;
  } = {},
  prefix = "INSERT",
  suffix = "",
): void {
  database.prepare(`${prefix} INTO platform_tool_manifest_version_content(
    org_id, agent_id, asset_version_id, asset_kind, manifest_json
  ) VALUES (?, ?, ?, 'TOOL_MANIFEST', ?) ${suffix}`).run(
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    options.assetVersionId ?? TOOL_ID,
    options.manifestJson ?? "{}",
  );
}

function insertSkillFile(
  database: DatabaseSync,
  options: {
    readonly orgId?: string;
    readonly agentId?: string;
    readonly assetVersionId?: string;
    readonly ordinal?: number;
    readonly path?: string;
    readonly mode?: number;
    readonly content?: Uint8Array;
  } = {},
  prefix = "INSERT",
  suffix = "",
): void {
  database.prepare(`${prefix} INTO platform_skill_version_files(
    org_id, agent_id, asset_version_id, asset_kind,
    file_ordinal, file_path, file_mode, file_content
  ) VALUES (?, ?, ?, 'SKILL', ?, ?, ?, ?) ${suffix}`).run(
    options.orgId ?? ORG_ID,
    options.agentId ?? AGENT_ID,
    options.assetVersionId ?? SKILL_ID,
    options.ordinal ?? 0,
    options.path ?? "SKILL.md",
    options.mode ?? 292,
    options.content ?? Buffer.from("abc"),
  );
}

function captureFailure(run: () => void): Error {
  try {
    run();
  } catch (error) {
    assert.ok(error instanceof Error);
    return error;
  }
  assert.fail("expected operation to fail");
}

function ownedRows(database: DatabaseSync): readonly Record<string, unknown>[] {
  const names = EXPECTED_OBJECTS.map((entry) => entry[1]);
  return (database.prepare(`SELECT rowid, type, name, tbl_name, hex(sql) AS sql_hex
    FROM main.sqlite_schema
    WHERE sql IS NOT NULL
      AND (
        name COLLATE NOCASE IN (${names.map(() => "?").join(", ")})
        OR tbl_name COLLATE NOCASE IN (${OWNED_TABLES.map(() => "?").join(", ")})
      )
    ORDER BY rowid`).all(...names, ...OWNED_TABLES) as Record<string, unknown>[])
    .map((row) => ({ ...row }));
}

function tableSnapshot(database: DatabaseSync, table: string): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT * FROM ${table} ORDER BY 1, 2, 3, 4`).all() as Record<string, unknown>[])
    .map((row) => ({ ...row }));
}

test("public surface, fourteen-object inventory, fixed SQL bytes, and import boundary are exact", () => {
  assert.deepEqual(Object.keys(schemaModule).sort(), [
    "REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT",
    "REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS",
    "RegistryAgentAssetsV12SchemaError",
    "assertRegistryAgentAssetsV12Schema",
  ]);
  assert.equal(REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT.name, "registry-agent-assets-v12-schema");
  assert.ok(Object.isFrozen(REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT));
  assert.ok(Object.isFrozen(REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS));
  assert.deepEqual(
    REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS.map((object) => [
      object.type,
      object.name,
      object.table,
      Buffer.byteLength(object.sql, "utf8"),
      createHash("sha256").update(object.sql, "utf8").digest("hex"),
    ]),
    EXPECTED_OBJECTS,
  );
  for (const object of REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS) {
    assert.ok(Object.isFrozen(object));
    assert.equal(object.sql.startsWith("\n"), false);
    assert.equal(object.sql.endsWith("\n"), false);
    assert.equal(object.sql.endsWith(";"), false);
  }

  const source = fs.readFileSync(fileURLToPath(new URL("./registry-agent-assets-v12-schema.ts", import.meta.url)), "utf8");
  assert.deepEqual(
    [...source.matchAll(/from\s+"([^"]+)"/gu)].map((match) => match[1]),
    ["../sqlite-schema-sql.ts", "./control-plane-publication-kernel.ts"],
  );
  assert.doesNotMatch(
    source,
    /sql\.execute\(\s*["'`](?:BEGIN|COMMIT|ROLLBACK|SAVEPOINT)\b/gu,
  );
});

test("fragment installs exact bytes in order and every injected prefix rolls back to zero owned objects", () => {
  for (let failAfter = 1; failAfter <= EXPECTED_OBJECTS.length; failAfter += 1) {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      database.exec("BEGIN IMMEDIATE");
      let count = 0;
      const failure = captureFailure(() => installSchema(database, () => {
        count += 1;
        if (count === failAfter) throw new Error(`injected-${failAfter}`);
      }));
      assert.equal(failure.message, `injected-${failAfter}`);
      assert.deepEqual(
        ownedRows(database).map((row) => [row.type, row.name, row.tbl_name]),
        EXPECTED_OBJECTS.slice(0, failAfter).map((entry) => entry.slice(0, 3)),
      );
      database.exec("ROLLBACK");
      assert.deepEqual(ownedRows(database), []);
    } finally {
      closeDatabase(database);
    }
  }

  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    assert.equal(database.isTransaction, true);
    assert.deepEqual(
      ownedRows(database).map((row) => [
        row.type,
        row.name,
        row.tbl_name,
        Buffer.from(String(row.sql_hex), "hex").length,
      ]),
      EXPECTED_OBJECTS.map((entry) => [entry[0], entry[1], entry[2], entry[3]]),
    );
    assert.doesNotThrow(() => assertRegistryAgentAssetsV12Schema(readFacade(database)));
    database.exec("ROLLBACK");
    assert.deepEqual(ownedRows(database), []);
  } finally {
    closeDatabase(database);
  }
});

test("table_xinfo, STRICT/WITHOUT ROWID shape, autoindex domains, and absence of explicit indexes are exact", () => {
  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);

    const expectedColumns = new Map<string, readonly (readonly [string, string, number])[]>([
      [OWNED_TABLES[0], [
        ["org_id", "TEXT", 1], ["agent_id", "TEXT", 2], ["asset_version_id", "TEXT", 3],
        ["asset_kind", "TEXT", 0], ["manifest_json", "TEXT", 0],
      ]],
      [OWNED_TABLES[1], [
        ["org_id", "TEXT", 1], ["agent_id", "TEXT", 2], ["asset_version_id", "TEXT", 3],
        ["asset_kind", "TEXT", 0], ["file_ordinal", "INTEGER", 4], ["file_path", "TEXT", 0],
        ["file_mode", "INTEGER", 0], ["file_content", "BLOB", 0],
      ]],
      [OWNED_TABLES[2], [
        ["org_id", "TEXT", 1], ["agent_id", "TEXT", 2], ["asset_version_id", "TEXT", 3],
        ["asset_kind", "TEXT", 0], ["asset_digest", "TEXT", 0], ["file_count", "INTEGER", 0],
        ["byte_size", "INTEGER", 0], ["created_by_actor_id", "TEXT", 0],
        ["created_by_actor_assertion_id", "TEXT", 0],
        ["created_by_service_principal_id", "TEXT", 0], ["created_trace_id", "TEXT", 0],
        ["created_at_ms", "INTEGER", 0],
      ]],
    ]);

    for (const table of OWNED_TABLES) {
      const xinfo = database.prepare(`PRAGMA table_xinfo('${table}')`).all() as Record<string, unknown>[];
      assert.deepEqual(
        xinfo.map((column) => [column.name, column.type, column.pk]),
        expectedColumns.get(table),
      );
      for (const column of xinfo) {
        assert.equal(column.notnull, 1);
        assert.equal(column.dflt_value, null);
        assert.equal(column.hidden, 0);
      }
      const tableList = database.prepare("PRAGMA table_list").all()
        .find((row) => (row as Record<string, unknown>).name === table) as Record<string, unknown>;
      assert.equal(tableList.strict, 1);
      assert.equal(tableList.wr, 1);
      for (const alias of ["rowid", "_rowid_", "oid"]) {
        assert.throws(() => database.prepare(`SELECT ${alias} FROM ${table}`).all(), /no such column/iu);
      }
    }

    const explicitIndexes = database.prepare(`SELECT name FROM sqlite_schema
      WHERE type = 'index' AND sql IS NOT NULL
        AND tbl_name IN (?, ?, ?)`).all(...OWNED_TABLES);
    assert.deepEqual(explicitIndexes, []);

    const expectedIndexDomains = new Map<string, readonly string[]>([
      [OWNED_TABLES[0], ["pk:org_id,agent_id,asset_version_id"]],
      [OWNED_TABLES[1], [
        "pk:org_id,agent_id,asset_version_id,file_ordinal",
        "u:org_id,agent_id,asset_version_id,file_path",
      ]],
      [OWNED_TABLES[2], [
        "pk:org_id,agent_id,asset_version_id",
        "u:asset_version_id",
        "u:created_by_actor_assertion_id",
        "u:org_id,agent_id,asset_kind,asset_digest",
        "u:org_id,agent_id,asset_version_id,asset_kind",
        "u:org_id,agent_id,asset_version_id,asset_kind,asset_digest",
      ]],
    ]);
    for (const table of OWNED_TABLES) {
      const domains: string[] = [];
      const indexes = database.prepare(`PRAGMA index_list('${table}')`).all() as Record<string, unknown>[];
      for (const index of indexes) {
        assert.equal(index.unique, 1);
        assert.equal(index.partial, 0);
        assert.ok(index.origin === "pk" || index.origin === "u");
        const columns = (database.prepare(`PRAGMA index_xinfo('${String(index.name)}')`).all() as Record<string, unknown>[])
          .filter((column) => column.key === 1);
        for (const column of columns) {
          assert.equal(column.coll, "BINARY");
          assert.equal(column.desc, 0);
        }
        domains.push(`${String(index.origin)}:${columns.map((column) => column.name).join(",")}`);
      }
      assert.deepEqual(domains.sort(), [...(expectedIndexDomains.get(table) ?? [])].sort());
    }
  } finally {
    closeDatabase(database);
  }
});

test("foreign-key tuples, timing, child-first visibility, immediate parents, and COMMIT failure are exact", () => {
  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    const grouped = (table: string): readonly Record<string, unknown>[] => {
      const rows = database.prepare(`PRAGMA foreign_key_list('${table}')`).all() as Record<string, unknown>[];
      const byId = new Map<number, Record<string, unknown>[]>();
      for (const row of rows) {
        const id = Number(row.id);
        const group = byId.get(id) ?? [];
        group.push(row);
        byId.set(id, group);
      }
      return [...byId.values()].map((group) => ({
        table: group[0]?.table,
        from: group.sort((left, right) => Number(left.seq) - Number(right.seq)).map((row) => row.from),
        to: group.map((row) => row.to),
        onUpdate: group[0]?.on_update,
        onDelete: group[0]?.on_delete,
        match: group[0]?.match,
      })).sort((left, right) => String(left.table).localeCompare(String(right.table)));
    };

    for (const child of OWNED_TABLES.slice(0, 2)) {
      assert.deepEqual(grouped(child), [{
        table: OWNED_TABLES[2],
        from: ["org_id", "agent_id", "asset_version_id", "asset_kind"],
        to: ["org_id", "agent_id", "asset_version_id", "asset_kind"],
        onUpdate: "NO ACTION",
        onDelete: "NO ACTION",
        match: "NONE",
      }]);
    }
    assert.deepEqual(grouped(OWNED_TABLES[2]), [
      {
        table: "platform_actor_assertions",
        from: ["created_by_actor_assertion_id"], to: ["assertion_id"],
        onUpdate: "NO ACTION", onDelete: "NO ACTION", match: "NONE",
      },
      {
        table: "platform_agents",
        from: ["org_id", "agent_id"], to: ["org_id", "agent_id"],
        onUpdate: "NO ACTION", onDelete: "NO ACTION", match: "NONE",
      },
      {
        table: "platform_service_principals",
        from: ["created_by_service_principal_id"], to: ["service_principal_id"],
        onUpdate: "NO ACTION", onDelete: "NO ACTION", match: "NONE",
      },
    ]);
    assert.match(REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[0].sql, /DEFERRABLE INITIALLY DEFERRED/u);
    assert.match(REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[1].sql, /DEFERRABLE INITIALLY DEFERRED/u);
    assert.doesNotMatch(REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[2].sql, /DEFERRABLE/iu);

    insertToolContent(database);
    assert.throws(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/iu);
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");

    database.exec("BEGIN IMMEDIATE");
    installSchema(database);
    seedAgent(database);
    seedAssertion(database);
    insertToolContent(database);
    assert.throws(() => insertParent(database), /FOREIGN KEY constraint failed/iu);
    assert.equal(database.prepare("SELECT COUNT(*) AS n FROM platform_agent_asset_versions").get()!.n, 0);
  } finally {
    closeDatabase(database);
  }
});

test("creator scope accepts only the exact ACTIVE Agent, ASSET_PUBLISH assertion, null application scope, trace, and service parent", async (t) => {
  const cases: readonly Readonly<{
    name: string;
    seedAgent?: Readonly<{ orgId?: string; agentId?: string; status?: string }> | false;
    assertion?: Parameters<typeof seedAssertion>[1] | false;
    row?: Partial<AssetParentRow>;
  }>[] = [
    { name: "missing Agent", seedAgent: false },
    { name: "inactive Agent", seedAgent: { status: "INACTIVE" } },
    { name: "wrong Agent", seedAgent: { agentId: OTHER_AGENT_ID } },
    { name: "missing assertion", assertion: false },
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
    { name: "BINARY action", assertion: { action: "asset_publish" } },
  ];

  for (const entry of cases) {
    await t.test(entry.name, () => {
      const database = configuredDatabase();
      try {
        createParentFixtures(database);
        beginInstalled(database);
        if (entry.seedAgent !== false) seedAgent(database, entry.seedAgent);
        seedService(database);
        seedAssertion(database, { assertionId: DECOY_ASSERTION_ID });
        if (entry.assertion !== false) seedAssertion(database, entry.assertion);
        insertToolContent(database);
        assert.throws(
          () => insertParent(database, parentRow(entry.row)),
          /Registry Agent asset creator scope mismatch/u,
        );
        assert.equal(database.prepare("SELECT COUNT(*) AS n FROM platform_agent_asset_versions").get()!.n, 0);
      } finally {
        closeDatabase(database);
      }
    });
  }

  await t.test("exact positive and service FK", () => {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      beginInstalled(database);
      seedAgent(database);
      seedService(database);
      seedAssertion(database);
      insertToolContent(database);
      insertParent(database);
      assert.equal(database.prepare("SELECT COUNT(*) AS n FROM platform_agent_asset_versions").get()!.n, 1);
      database.exec("COMMIT");
    } finally {
      closeDatabase(database);
    }
  });
});

test("Tool parent-last completeness uses exact raw JSON bytes and seals all later content", async (t) => {
  const failures = [
    { name: "missing content", seed() {}, byteSize: 2 },
    { name: "byte undercount", seed(database: DatabaseSync) { insertToolContent(database); }, byteSize: 1 },
    { name: "byte overcount", seed(database: DatabaseSync) { insertToolContent(database); }, byteSize: 3 },
    { name: "other-scope content is ignored", seed(database: DatabaseSync) {
      insertToolContent(database, { assetVersionId: SECOND_TOOL_ID });
    }, byteSize: 2 },
  ] as const;
  for (const entry of failures) {
    await t.test(entry.name, () => {
      const database = configuredDatabase();
      try {
        createParentFixtures(database);
        beginInstalled(database);
        seedAgent(database);
        seedService(database);
        seedAssertion(database);
        entry.seed(database);
        assert.throws(
          () => insertParent(database, parentRow({ byteSize: entry.byteSize })),
          /Registry Agent asset content is incomplete/u,
        );
      } finally {
        closeDatabase(database);
      }
    });
  }

  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    seedAgent(database);
    seedService(database);
    seedAssertion(database);
    insertToolContent(database, { manifestJson: "{\"x\":\"😀\"}" });
    const byteSize = Buffer.byteLength("{\"x\":\"😀\"}", "utf8");
    insertParent(database, parentRow({ byteSize }));
    assert.throws(
      () => insertToolContent(database, { assetVersionId: TOOL_ID, manifestJson: "{\"late\":true}" }),
      /Registry Tool-manifest content is sealed or cannot be replaced/u,
    );
    database.exec("COMMIT");
  } finally {
    closeDatabase(database);
  }
});

test("Skill parent-last completeness proves exact count, raw BLOB sum, and dense zero-based ordinals", async (t) => {
  const failures: readonly Readonly<{
    name: string;
    seed(database: DatabaseSync): void;
    fileCount: number;
    byteSize: number;
  }>[] = [
    { name: "parent only", seed() {}, fileCount: 1, byteSize: 1 },
    { name: "count understatement", seed(database) {
      insertSkillFile(database, { ordinal: 0, path: "SKILL.md", content: Buffer.from("a") });
      insertSkillFile(database, { ordinal: 1, path: "notes.md", content: Buffer.from("b") });
    }, fileCount: 1, byteSize: 2 },
    { name: "count overstatement", seed(database) {
      insertSkillFile(database, { ordinal: 0, content: Buffer.from("a") });
    }, fileCount: 2, byteSize: 1 },
    { name: "shifted ordinals", seed(database) {
      insertSkillFile(database, { ordinal: 1, content: Buffer.from("a") });
    }, fileCount: 1, byteSize: 1 },
    { name: "gapped ordinals", seed(database) {
      insertSkillFile(database, { ordinal: 0, path: "SKILL.md", content: Buffer.from("a") });
      insertSkillFile(database, { ordinal: 2, path: "notes.md", content: Buffer.from("b") });
    }, fileCount: 2, byteSize: 2 },
    { name: "aggregate mismatch", seed(database) {
      insertSkillFile(database, { ordinal: 0, content: Buffer.from("abc") });
    }, fileCount: 1, byteSize: 2 },
    { name: "different asset id is ignored", seed(database) {
      insertSkillFile(database, { assetVersionId: SECOND_SKILL_ID, content: Buffer.from("a") });
    }, fileCount: 1, byteSize: 1 },
  ];
  for (const entry of failures) {
    await t.test(entry.name, () => {
      const database = configuredDatabase();
      try {
        createParentFixtures(database);
        beginInstalled(database);
        seedAgent(database);
        seedService(database);
        seedAssertion(database);
        entry.seed(database);
        assert.throws(() => insertParent(database, parentRow({
          assetVersionId: SKILL_ID,
          assetKind: "SKILL",
          assetDigest: SKILL_DIGEST,
          fileCount: entry.fileCount,
          byteSize: entry.byteSize,
        })), /Registry Agent asset content is incomplete/u);
      } finally {
        closeDatabase(database);
      }
    });
  }

  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    seedAgent(database);
    seedService(database);
    seedAssertion(database);
    insertSkillFile(database, { ordinal: 0, path: "SKILL.md", mode: 292, content: Buffer.from("abc") });
    insertSkillFile(database, { ordinal: 1, path: "scripts/run.sh", mode: 365, content: new Uint8Array() });
    insertParent(database, parentRow({
      assetVersionId: SKILL_ID,
      assetKind: "SKILL",
      assetDigest: SKILL_DIGEST,
      fileCount: 2,
      byteSize: 3,
    }));
    assert.throws(
      () => insertSkillFile(database, { ordinal: 2, path: "late.txt", content: Buffer.from("x") }),
      /Registry Skill files are sealed or cannot be replaced/u,
    );
    database.exec("COMMIT");
  } finally {
    closeDatabase(database);
  }
});

test("SQL representation checks reject kind/id/digest/count/type/NUL/JSON/path/mode/time boundary violations", async (t) => {
  const attacks: readonly Readonly<{ name: string; run(database: DatabaseSync): void }>[] = [
    { name: "Tool invalid JSON", run(database) { insertToolContent(database, { manifestJson: "{" }); } },
    { name: "Tool empty JSON", run(database) { insertToolContent(database, { manifestJson: "" }); } },
    { name: "Tool NUL", run(database) { insertToolContent(database, { manifestJson: "\u0000" }); } },
    { name: "Tool wrong id prefix", run(database) { insertToolContent(database, { assetVersionId: `skv_${"H".repeat(22)}` }); } },
    { name: "Skill ordinal below", run(database) { insertSkillFile(database, { ordinal: -1 }); } },
    { name: "Skill ordinal above", run(database) { insertSkillFile(database, { ordinal: 1024 }); } },
    { name: "Skill empty path", run(database) { insertSkillFile(database, { path: "" }); } },
    { name: "Skill NUL path", run(database) { insertSkillFile(database, { path: "a\u0000b" }); } },
    { name: "Skill wrong mode", run(database) { insertSkillFile(database, { mode: 420 }); } },
    { name: "Skill TEXT content", run(database) {
      database.prepare(`INSERT INTO platform_skill_version_files(
        org_id, agent_id, asset_version_id, asset_kind,
        file_ordinal, file_path, file_mode, file_content
      ) VALUES (?, ?, ?, 'SKILL', 0, 'SKILL.md', 292, 'text')`).run(ORG_ID, AGENT_ID, SKILL_ID);
    } },
    { name: "parent uppercase digest", run(database) { insertParent(database, parentRow({ assetDigest: "A".repeat(64) })); } },
    { name: "parent wrong Tool count", run(database) { insertParent(database, parentRow({ fileCount: 2 })); } },
    { name: "parent wrong kind/id pairing", run(database) { insertParent(database, parentRow({ assetKind: "SKILL" })); } },
    { name: "parent negative time", run(database) { insertParent(database, parentRow({ createdAtMs: -1 })); } },
    { name: "service NUL", run(database) { insertParent(database, parentRow({ serviceId: "bad\u0000service" })); } },
  ];
  for (const attack of attacks) {
    await t.test(attack.name, () => {
      const database = configuredDatabase();
      try {
        createParentFixtures(database);
        beginInstalled(database);
        seedAgent(database);
        seedService(database);
        seedAssertion(database);
        if (attack.name.startsWith("parent")) insertToolContent(database);
        assert.throws(() => attack.run(database), /constraint|incomplete|cannot store/iu);
      } finally {
        closeDatabase(database);
      }
    });
  }
});

const INSERT_FORMS = [
  { name: "plain", prefix: "INSERT", suffix: "" },
  { name: "OR ABORT", prefix: "INSERT OR ABORT", suffix: "" },
  { name: "OR FAIL", prefix: "INSERT OR FAIL", suffix: "" },
  { name: "OR IGNORE", prefix: "INSERT OR IGNORE", suffix: "" },
  { name: "OR REPLACE", prefix: "INSERT OR REPLACE", suffix: "" },
  { name: "REPLACE INTO", prefix: "REPLACE", suffix: "" },
] as const;

test("every child conflict, history write, and late insert preserves exact old bytes with recursive triggers ON and OFF", async (t) => {
  for (const recursive of [true, false]) {
    await t.test(`recursive_triggers=${recursive ? "ON" : "OFF"}`, () => {
      const database = configuredDatabase(recursive);
      try {
        createParentFixtures(database);
        beginInstalled(database);
        seedAgent(database);
        seedService(database);
        seedAssertion(database);
        seedAssertion(database, { assertionId: SECOND_ASSERTION_ID });

        insertToolContent(database);
        insertSkillFile(database, { ordinal: 0, path: "SKILL.md", content: Buffer.from("abc") });
        const beforeTool = tableSnapshot(database, OWNED_TABLES[0]);
        const beforeSkill = tableSnapshot(database, OWNED_TABLES[1]);

        for (const form of INSERT_FORMS) {
          assert.throws(
            () => insertToolContent(database, { manifestJson: "{\"replacement\":true}" }, form.prefix),
            /Registry Tool-manifest content is sealed or cannot be replaced/u,
          );
          assert.throws(
            () => insertSkillFile(database, { ordinal: 0, path: "other.md", content: Buffer.from("replacement") }, form.prefix),
            /Registry Skill files are sealed or cannot be replaced/u,
          );
          assert.throws(
            () => insertSkillFile(database, { ordinal: 1, path: "SKILL.md", content: Buffer.from("replacement") }, form.prefix),
            /Registry Skill files are sealed or cannot be replaced/u,
          );
        }
        assert.throws(
          () => insertToolContent(database, { manifestJson: "{\"replacement\":true}" }, "INSERT", "ON CONFLICT(org_id, agent_id, asset_version_id) DO NOTHING"),
          /cannot be replaced/u,
        );
        assert.throws(
          () => insertToolContent(database, { manifestJson: "{\"replacement\":true}" }, "INSERT", "ON CONFLICT(org_id, agent_id, asset_version_id) DO UPDATE SET manifest_json=excluded.manifest_json"),
          /cannot be replaced/u,
        );
        assert.throws(
          () => insertSkillFile(database, { ordinal: 1, path: "SKILL.md" }, "INSERT", "ON CONFLICT(org_id, agent_id, asset_version_id, file_path) DO NOTHING"),
          /cannot be replaced/u,
        );
        assert.throws(
          () => insertSkillFile(database, { ordinal: 1, path: "SKILL.md" }, "INSERT", "ON CONFLICT(org_id, agent_id, asset_version_id, file_path) DO UPDATE SET file_mode=excluded.file_mode"),
          /cannot be replaced/u,
        );
        assert.deepEqual(tableSnapshot(database, OWNED_TABLES[0]), beforeTool);
        assert.deepEqual(tableSnapshot(database, OWNED_TABLES[1]), beforeSkill);

        insertParent(database);
        insertParent(database, parentRow({
          assetVersionId: SKILL_ID,
          assetKind: "SKILL",
          assetDigest: SKILL_DIGEST,
          fileCount: 1,
          byteSize: 3,
          assertionId: SECOND_ASSERTION_ID,
        }));

        for (const table of OWNED_TABLES) {
          const before = tableSnapshot(database, table);
          const columns = table === OWNED_TABLES[0]
            ? ["org_id", "agent_id", "asset_version_id", "asset_kind", "manifest_json"]
            : table === OWNED_TABLES[1]
              ? ["org_id", "agent_id", "asset_version_id", "asset_kind", "file_ordinal", "file_path", "file_mode", "file_content"]
              : ["org_id", "agent_id", "asset_version_id", "asset_kind", "asset_digest", "file_count", "byte_size", "created_by_actor_id", "created_by_actor_assertion_id", "created_by_service_principal_id", "created_trace_id", "created_at_ms"];
          const message = table === OWNED_TABLES[0]
            ? /Tool-manifest content is immutable/u
            : table === OWNED_TABLES[1]
              ? /Skill files are immutable/u
              : /Agent asset versions are immutable/u;
          for (const column of columns) {
            assert.throws(() => database.exec(`UPDATE ${table} SET ${column} = ${column}`), message);
            assert.throws(() => database.exec(`UPDATE OR REPLACE ${table} SET ${column} = ${column}`), message);
          }
          const deleteMessage = table === OWNED_TABLES[0]
            ? /Tool-manifest content is retained/u
            : table === OWNED_TABLES[1]
              ? /Skill files are retained/u
              : /Agent asset versions are retained/u;
          assert.throws(() => database.exec(`DELETE FROM ${table}`), deleteMessage);
          assert.deepEqual(tableSnapshot(database, table), before);
        }

        assert.throws(() => insertToolContent(database, { assetVersionId: TOOL_ID, manifestJson: "{\"late\":true}" }), /cannot be replaced/u);
        assert.throws(() => insertSkillFile(database, { ordinal: 1, path: "late.txt" }), /cannot be replaced/u);
      } finally {
        closeDatabase(database);
      }
    });
  }
});

test("all constructible parent conflicts and every INSERT spelling preserve the original under recursive triggers ON and OFF", async (t) => {
  const domains = [
    {
      name: "primary/four-column/five-column overlap",
      row: () => parentRow({ createdAtMs: 2 }),
      target: "(org_id, agent_id, asset_version_id)",
      seed() {},
    },
    {
      name: "global asset_version_id",
      row: () => parentRow({
        orgId: OTHER_ORG_ID, agentId: OTHER_AGENT_ID, assertionId: SECOND_ASSERTION_ID,
      }),
      target: "(asset_version_id)",
      seed(database: DatabaseSync) {
        seedAgent(database, { orgId: OTHER_ORG_ID, agentId: OTHER_AGENT_ID });
        seedAssertion(database, {
          assertionId: SECOND_ASSERTION_ID, orgId: OTHER_ORG_ID,
          agentId: OTHER_AGENT_ID,
        });
        insertToolContent(database, { orgId: OTHER_ORG_ID, agentId: OTHER_AGENT_ID });
      },
    },
    {
      name: "creator assertion",
      row: () => parentRow({ assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }),
      target: "(created_by_actor_assertion_id)",
      seed(database: DatabaseSync) {
        insertToolContent(database, { assetVersionId: SECOND_TOOL_ID });
      },
    },
    {
      name: "content identity",
      row: () => parentRow({ assetVersionId: THIRD_TOOL_ID, assertionId: THIRD_ASSERTION_ID }),
      target: "(org_id, agent_id, asset_kind, asset_digest)",
      seed(database: DatabaseSync) {
        seedAssertion(database, { assertionId: THIRD_ASSERTION_ID });
        insertToolContent(database, { assetVersionId: THIRD_TOOL_ID });
      },
    },
  ] as const;

  for (const recursive of [true, false]) {
    for (const domain of domains) {
      await t.test(`${recursive ? "ON" : "OFF"}: ${domain.name}`, () => {
        const database = configuredDatabase(recursive);
        try {
          createParentFixtures(database);
          beginInstalled(database);
          seedAgent(database);
          seedService(database);
          seedAssertion(database);
          insertToolContent(database);
          insertParent(database);
          domain.seed(database);
          const before = tableSnapshot(database, OWNED_TABLES[2]);
          for (const form of INSERT_FORMS) {
            assert.throws(
              () => insertParent(database, domain.row(), form.prefix),
              /Registry Agent asset versions cannot be replaced/u,
              form.name,
            );
          }
          assert.throws(
            () => insertParent(database, domain.row(), "INSERT", `ON CONFLICT ${domain.target} DO NOTHING`),
            /cannot be replaced/u,
          );
          assert.throws(
            () => insertParent(database, domain.row(), "INSERT", `ON CONFLICT ${domain.target} DO UPDATE SET created_at_ms=excluded.created_at_ms`),
            /cannot be replaced/u,
          );
          assert.deepEqual(tableSnapshot(database, OWNED_TABLES[2]), before);
        } finally {
          closeDatabase(database);
        }
      });
    }
  }

  const sql = REGISTRY_AGENT_ASSETS_V12_SCHEMA_OBJECTS[9].sql;
  for (const critical of [
    "existing.asset_version_id COLLATE BINARY",
    "existing.created_by_actor_assertion_id COLLATE BINARY",
    "existing.asset_kind COLLATE BINARY = NEW.asset_kind COLLATE BINARY",
    "existing.asset_digest COLLATE BINARY = NEW.asset_digest COLLATE BINARY",
  ]) assert.match(sql, new RegExp(critical.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), "u"));
});

test("local assertion rejects missing, altered, extra, case-varied, TEMP, attached, and database-list shadow attacks", async (t) => {
  const attacks = [
    {
      name: "missing object",
      tamper(database: DatabaseSync) { database.exec("DROP TRIGGER platform_agent_asset_versions_retained"); },
    },
    {
      name: "altered SQL",
      tamper(database: DatabaseSync) {
        database.exec(`DROP TRIGGER platform_agent_asset_versions_immutable;
          CREATE TRIGGER platform_agent_asset_versions_immutable
          BEFORE UPDATE ON platform_agent_asset_versions BEGIN SELECT 1; END;`);
      },
    },
    {
      name: "extra explicit index",
      tamper(database: DatabaseSync) {
        database.exec("CREATE INDEX unexpected_asset_index ON platform_agent_asset_versions(created_at_ms)");
      },
    },
    {
      name: "case-varied object",
      tamper(database: DatabaseSync) {
        database.exec(`DROP TRIGGER platform_agent_asset_versions_retained;
          CREATE TRIGGER PLATFORM_AGENT_ASSET_VERSIONS_RETAINED
          BEFORE DELETE ON platform_agent_asset_versions BEGIN SELECT 1; END;`);
      },
    },
    {
      name: "TEMP protected name",
      tamper(database: DatabaseSync) {
        database.exec("CREATE TEMP TABLE platform_agent_asset_versions(x INTEGER)");
      },
    },
    {
      name: "TEMP trigger targeting owned main table",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TEMP TRIGGER unexpected_asset_temp_guard
          BEFORE INSERT ON main.platform_agent_asset_versions BEGIN SELECT 1; END`);
      },
    },
    {
      name: "attached schema",
      tamper(database: DatabaseSync) { database.exec("ATTACH ':memory:' AS auxiliary"); },
    },
    {
      name: "TEMP database-list shadow cannot hide attachment",
      tamper(database: DatabaseSync) {
        database.exec(`ATTACH ':memory:' AS auxiliary;
          CREATE TEMP TABLE pragma_database_list(seq INTEGER, name TEXT, file TEXT);
          INSERT INTO temp.pragma_database_list VALUES (0, 'main', ''), (1, 'temp', '');`);
      },
    },
    {
      name: "main database-list shadow fails before pragma invocation",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE VIRTUAL TABLE main.pragma_database_list USING fts5(seq, name, file);
          INSERT INTO main.pragma_database_list VALUES (0, 'main', ''), (1, 'temp', '');`);
      },
    },
  ] as const;

  for (const attack of attacks) {
    await t.test(attack.name, () => {
      const database = configuredDatabase();
      try {
        createParentFixtures(database);
        beginInstalled(database);
        attack.tamper(database);
        const failure = captureFailure(() => assertRegistryAgentAssetsV12Schema(readFacade(database)));
        assert.ok(failure instanceof RegistryAgentAssetsV12SchemaError);
      } finally {
        closeDatabase(database);
      }
    });
  }
});

test("unsafe connection pragmas are negative controls and foreign_key_check is only a secondary diagnostic", async (t) => {
  await t.test("foreign_keys OFF admits deferred orphan", () => {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      beginInstalled(database);
      database.exec("COMMIT");
      database.exec("PRAGMA foreign_keys = OFF; BEGIN IMMEDIATE");
      insertToolContent(database);
      database.exec("COMMIT");
      assert.equal(database.prepare("PRAGMA foreign_key_check").all().length, 1);
    } finally {
      closeDatabase(database);
    }
  });

  await t.test("ignore_check_constraints ON admits invalid representation", () => {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      beginInstalled(database);
      database.exec("PRAGMA ignore_check_constraints = ON");
      insertToolContent(database, { assetVersionId: `bad_${"H".repeat(22)}`, manifestJson: "{" });
      assert.equal(database.prepare("SELECT COUNT(*) AS n FROM platform_tool_manifest_version_content").get()!.n, 1);
    } finally {
      closeDatabase(database);
    }
  });

  await t.test("defer_foreign_keys ON moves an immediate external-parent failure to COMMIT", () => {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      beginInstalled(database);
      database.exec("PRAGMA defer_foreign_keys = ON");
      seedAgent(database);
      seedAssertion(database);
      insertToolContent(database);
      insertParent(database);
      assert.equal(database.prepare("SELECT COUNT(*) AS n FROM platform_agent_asset_versions").get()!.n, 1);
      assert.throws(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/iu);
    } finally {
      closeDatabase(database);
    }
  });
});
