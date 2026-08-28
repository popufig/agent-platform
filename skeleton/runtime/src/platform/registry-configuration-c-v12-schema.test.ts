import assert from "node:assert/strict";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import * as schemaModule from "./registry-configuration-c-v12-schema.ts";

const {
  assertRegistryConfigurationCV12Schema,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS,
  RegistryConfigurationCV12SchemaError,
} = schemaModule;

const ORG_ID = "org-A";
const AGENT_ID = `agt_${"A".repeat(22)}`;
const OTHER_AGENT_ID = `agt_${"Z".repeat(22)}`;
const ACTOR_ID = `act_${"B".repeat(22)}`;
const OTHER_ACTOR_ID = `act_${"Y".repeat(22)}`;
const ASSERTION_ID = `asn_${"C".repeat(22)}`;
const TRACE_ID = `trc_${"D".repeat(22)}`;
const OTHER_TRACE_ID = `trc_${"X".repeat(22)}`;
const TOOL_ID = `tmv_${"E".repeat(22)}`;
const OTHER_TOOL_ID = `tmv_${"G".repeat(22)}`;
const SKILL_ID = `skv_${"F".repeat(22)}`;
const CONFIGURATION_DIGEST = "a".repeat(64);
const RESOLVED_BUNDLE_DIGEST = "b".repeat(64);
const TOOL_DIGEST = "c".repeat(64);
const OTHER_TOOL_DIGEST = "d".repeat(64);
const SKILL_DIGEST = "e".repeat(64);

interface ParentRow {
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: number;
  readonly schemaVersion: number;
  readonly configurationDigest: string;
  readonly configurationJson: string;
  readonly toolCount: number;
  readonly skillCount: number;
  readonly resolvedBundleDigest: string;
  readonly actorId: string;
  readonly assertionId: string;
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
      assert.equal(database.isTransaction, true, "configuration-C DDL must remain caller-owned");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "configuration-C DDL may not end the transaction");
      afterExecute(sql);
    },
    withSavepoint<Result>(): Result {
      assert.fail("configuration-C installation must not request a savepoint");
    },
  };
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT.install(facade);
}

/**
 * Test-only, unowned BINARY parent interfaces. These fixtures give this local
 * slice zero ownership or global-manifest credit for the future Agent, actor,
 * assertion, and exact immutable asset-version parent fragments.
 */
function createParentFixtures(database: DatabaseSync): void {
  database.exec(`
    CREATE TABLE platform_agents (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      status TEXT COLLATE BINARY NOT NULL,
      next_config_version INTEGER NOT NULL,
      PRIMARY KEY (org_id, agent_id)
    ) STRICT, WITHOUT ROWID;

    CREATE TABLE platform_actor_assertions (
      assertion_id TEXT COLLATE BINARY PRIMARY KEY,
      org_id TEXT COLLATE BINARY NOT NULL,
      actor_id TEXT COLLATE BINARY NOT NULL,
      action TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      session_id TEXT COLLATE BINARY,
      trace_id TEXT COLLATE BINARY NOT NULL
    ) STRICT, WITHOUT ROWID;

    CREATE TABLE platform_agent_asset_versions (
      org_id TEXT COLLATE BINARY NOT NULL,
      agent_id TEXT COLLATE BINARY NOT NULL,
      asset_version_id TEXT COLLATE BINARY NOT NULL,
      asset_kind TEXT COLLATE BINARY NOT NULL,
      asset_digest TEXT COLLATE BINARY NOT NULL,
      PRIMARY KEY (org_id, agent_id, asset_version_id),
      UNIQUE (org_id, agent_id, asset_version_id, asset_kind, asset_digest)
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

function seedAssertion(
  database: DatabaseSync,
  options: {
    readonly assertionId?: string;
    readonly orgId?: string;
    readonly actorId?: string;
    readonly action?: string;
    readonly agentId?: string;
    readonly sessionId?: string | null;
    readonly traceId?: string;
  } = {},
): void {
  database.prepare(`INSERT INTO platform_actor_assertions(
    assertion_id, org_id, actor_id, action, agent_id, session_id, trace_id
  ) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
    options.assertionId ?? ASSERTION_ID,
    options.orgId ?? ORG_ID,
    options.actorId ?? ACTOR_ID,
    options.action ?? "CONFIG_PUBLISH",
    options.agentId ?? AGENT_ID,
    options.sessionId ?? null,
    options.traceId ?? TRACE_ID,
  );
}

function seedCreatorScope(database: DatabaseSync): void {
  seedAgent(database);
  seedAssertion(database);
}

function seedAssetParents(database: DatabaseSync): void {
  const insert = database.prepare(`INSERT INTO platform_agent_asset_versions(
    org_id, agent_id, asset_version_id, asset_kind, asset_digest
  ) VALUES (?, ?, ?, ?, ?)`);
  insert.run(ORG_ID, AGENT_ID, TOOL_ID, "TOOL_MANIFEST", TOOL_DIGEST);
  insert.run(ORG_ID, AGENT_ID, OTHER_TOOL_ID, "TOOL_MANIFEST", OTHER_TOOL_DIGEST);
  insert.run(ORG_ID, AGENT_ID, SKILL_ID, "SKILL", SKILL_DIGEST);
}

function parentRow(overrides: Partial<ParentRow> = {}): ParentRow {
  return {
    orgId: ORG_ID,
    agentId: AGENT_ID,
    configVersion: 1,
    schemaVersion: 1,
    configurationDigest: CONFIGURATION_DIGEST,
    configurationJson: "{}",
    toolCount: 0,
    skillCount: 0,
    resolvedBundleDigest: RESOLVED_BUNDLE_DIGEST,
    actorId: ACTOR_ID,
    assertionId: ASSERTION_ID,
    traceId: TRACE_ID,
    createdAtMs: 1,
    ...overrides,
  };
}

function insertParent(database: DatabaseSync, row = parentRow()): void {
  database.prepare(`INSERT INTO platform_agent_config_versions(
    org_id, agent_id, config_version, schema_version,
    configuration_digest, configuration_json,
    tool_manifest_ref_count, skill_ref_count, resolved_bundle_digest,
    created_by_actor_id, created_by_actor_assertion_id,
    created_trace_id, created_at_ms
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    row.orgId,
    row.agentId,
    row.configVersion,
    row.schemaVersion,
    row.configurationDigest,
    row.configurationJson,
    row.toolCount,
    row.skillCount,
    row.resolvedBundleDigest,
    row.actorId,
    row.assertionId,
    row.traceId,
    row.createdAtMs,
  );
}

function insertReference(
  database: DatabaseSync,
  kind: "TOOL_MANIFEST" | "SKILL",
  ordinal: number,
  assetVersionId: string,
  assetDigest: string,
): void {
  database.prepare(`INSERT INTO platform_agent_config_asset_refs(
    org_id, agent_id, config_version, asset_kind,
    asset_ordinal, asset_version_id, asset_digest
  ) VALUES (?, ?, 1, ?, ?, ?, ?)`).run(
    ORG_ID,
    AGENT_ID,
    kind,
    ordinal,
    assetVersionId,
    assetDigest,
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

function ownedSchemaBytes(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
    FROM main.sqlite_schema
    WHERE sql IS NOT NULL
      AND (
        name COLLATE NOCASE IN (
          ${REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.map(() => "?").join(", ")}
        )
        OR tbl_name COLLATE NOCASE IN (
          'platform_agent_config_asset_refs',
          'platform_agent_config_versions'
        )
      )
    ORDER BY type COLLATE BINARY, name COLLATE BINARY`).all(
      ...REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.map(({ name }) => name),
    ) as Record<string, unknown>[]).map((row) => ({ ...row }));
}

function expectedSchemaBytes(): readonly Record<string, unknown>[] {
  return [...REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS]
    .sort((left, right) => {
      if (left.type !== right.type) return left.type < right.type ? -1 : 1;
      return left.name < right.name ? -1 : left.name > right.name ? 1 : 0;
    })
    .map((object) => ({
      type: object.type,
      name: object.name,
      tbl_name: object.table,
      sql_hex: Buffer.from(object.sql, "utf8").toString("hex").toUpperCase(),
    }));
}

test("fragment freezes the exact ten objects, SQL bytes, install order, and caller transaction", () => {
  assert.deepEqual(
    REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.map(({ type, name, table }) => ({
      type,
      name,
      table,
    })),
    [
      ["table", "platform_agent_config_asset_refs", "platform_agent_config_asset_refs"],
      ["table", "platform_agent_config_versions", "platform_agent_config_versions"],
      ["trigger", "platform_agent_config_asset_refs_no_replace", "platform_agent_config_asset_refs"],
      ["trigger", "platform_agent_config_asset_refs_immutable", "platform_agent_config_asset_refs"],
      ["trigger", "platform_agent_config_asset_refs_retained", "platform_agent_config_asset_refs"],
      ["trigger", "platform_agent_config_versions_no_replace", "platform_agent_config_versions"],
      ["trigger", "platform_agent_config_versions_immutable", "platform_agent_config_versions"],
      ["trigger", "platform_agent_config_versions_retained", "platform_agent_config_versions"],
      ["trigger", "platform_agent_config_versions_creator_scope", "platform_agent_config_versions"],
      ["trigger", "platform_agent_config_versions_references_complete", "platform_agent_config_versions"],
    ].map(([type, name, table]) => ({ type, name, table })),
  );
  assert.equal(Object.isFrozen(REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS), true);
  for (const object of REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS) {
    assert.equal(Object.isFrozen(object), true);
  }
  const parentNoReplace = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.find(
    ({ name }) => name === "platform_agent_config_versions_no_replace",
  );
  assert.ok(parentNoReplace);
  assert.equal(
    parentNoReplace.sql.match(/existing\.config_version IS NEW\.config_version/gu)?.length,
    2,
    "the redundant exact-C UNIQUE domain must remain an explicit no-replace arm",
  );
  assert.match(
    parentNoReplace.sql,
    /existing\.configuration_digest COLLATE BINARY\s+= NEW\.configuration_digest COLLATE BINARY[\s\S]*existing\.resolved_bundle_digest COLLATE BINARY\s+= NEW\.resolved_bundle_digest COLLATE BINARY/u,
  );

  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    database.exec("BEGIN IMMEDIATE");
    const installed: string[] = [];
    installSchema(database, (sql) => {
      const object = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.find(
        (candidate) => candidate.sql === sql,
      );
      assert.ok(object);
      installed.push(object.name);
    });
    assert.deepEqual(
      installed,
      REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS.map(({ name }) => name),
    );
    assertRegistryConfigurationCV12Schema(readFacade(database));
    assert.deepEqual(ownedSchemaBytes(database), expectedSchemaBytes());
    database.exec("ROLLBACK");
    assert.deepEqual(ownedSchemaBytes(database), []);
  } finally {
    closeDatabase(database);
  }
});

test("caller rollback removes every successful ten-object installation prefix", () => {
  for (let failAfter = 1; failAfter <= 10; failAfter += 1) {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      database.exec("BEGIN IMMEDIATE");
      let installed = 0;
      assert.throws(
        () => installSchema(database, () => {
          installed += 1;
          if (installed === failAfter) throw new Error(`injected failure ${failAfter}`);
        }),
        /injected failure/iu,
      );
      assert.equal(ownedSchemaBytes(database).length, failAfter);
      database.exec("ROLLBACK");
      assert.deepEqual(ownedSchemaBytes(database), []);
    } finally {
      closeDatabase(database);
    }
  }
});

test("both tables freeze exact xinfo columns, STRICT WITHOUT ROWID storage, and no explicit index", () => {
  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    const xinfo = (table: string): readonly unknown[][] =>
      (database.prepare(`PRAGMA table_xinfo(${table})`).all() as Array<{
        readonly name: string;
        readonly type: string;
        readonly notnull: number;
        readonly dflt_value: string | null;
        readonly pk: number;
        readonly hidden: number;
      }>).map(({ name, type, notnull, dflt_value, pk, hidden }) => [
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      ]);
    assert.deepEqual(xinfo("platform_agent_config_versions"), [
      ["org_id", "TEXT", 1, null, 1, 0],
      ["agent_id", "TEXT", 1, null, 2, 0],
      ["config_version", "INTEGER", 1, null, 3, 0],
      ["schema_version", "INTEGER", 1, null, 0, 0],
      ["configuration_digest", "TEXT", 1, null, 0, 0],
      ["configuration_json", "TEXT", 1, null, 0, 0],
      ["tool_manifest_ref_count", "INTEGER", 1, null, 0, 0],
      ["skill_ref_count", "INTEGER", 1, null, 0, 0],
      ["resolved_bundle_digest", "TEXT", 1, null, 0, 0],
      ["created_by_actor_id", "TEXT", 1, null, 0, 0],
      ["created_by_actor_assertion_id", "TEXT", 1, null, 0, 0],
      ["created_trace_id", "TEXT", 1, null, 0, 0],
      ["created_at_ms", "INTEGER", 1, null, 0, 0],
    ]);
    assert.deepEqual(xinfo("platform_agent_config_asset_refs"), [
      ["org_id", "TEXT", 1, null, 1, 0],
      ["agent_id", "TEXT", 1, null, 2, 0],
      ["config_version", "INTEGER", 1, null, 3, 0],
      ["asset_kind", "TEXT", 1, null, 4, 0],
      ["asset_ordinal", "INTEGER", 1, null, 5, 0],
      ["asset_version_id", "TEXT", 1, null, 0, 0],
      ["asset_digest", "TEXT", 1, null, 0, 0],
    ]);

    const tables = database.prepare("PRAGMA table_list").all() as Array<{
      readonly schema: string;
      readonly name: string;
      readonly wr: number;
      readonly strict: number;
    }>;
    assert.deepEqual(
      tables
        .filter(({ schema, name }) => schema === "main" && name.startsWith("platform_agent_config_"))
        .map(({ name, wr, strict }) => ({ name, wr, strict }))
        .sort((left, right) => left.name.localeCompare(right.name)),
      [
        { name: "platform_agent_config_asset_refs", wr: 1, strict: 1 },
        { name: "platform_agent_config_versions", wr: 1, strict: 1 },
      ],
    );
    assert.deepEqual(
      database.prepare(`SELECT name FROM main.sqlite_schema
        WHERE type = 'index'
          AND tbl_name IN (
            'platform_agent_config_versions',
            'platform_agent_config_asset_refs'
          )
          AND sql IS NOT NULL`).all(),
      [],
    );
    for (const table of [
      "platform_agent_config_versions",
      "platform_agent_config_asset_refs",
    ]) {
      for (const alias of ["rowid", "_rowid_", "oid"]) {
        assert.throws(() => database.prepare(`SELECT ${alias} FROM ${table}`).all());
      }
    }
  } finally {
    closeDatabase(database);
  }
});

test("autoindexes freeze the parent PK, assertion, exact-C and child PK, alternate conflict domains", () => {
  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    const domains = (table: string): readonly Readonly<{
      origin: string;
      columns: readonly string[];
    }>[] => {
      const indexes = database.prepare(`PRAGMA index_list(${table})`).all() as Array<{
        readonly name: string;
        readonly unique: number;
        readonly origin: string;
        readonly partial: number;
      }>;
      return indexes.map(({ name, unique, origin, partial }) => {
        assert.equal(unique, 1);
        assert.equal(partial, 0);
        assert.match(name, /^sqlite_autoindex_/u);
        const columns = (database.prepare(`PRAGMA index_xinfo(${name})`).all() as Array<{
          readonly name: string;
          readonly coll: string;
          readonly desc: number;
          readonly key: number;
        }>).filter(({ key }) => key === 1).map(({ name: column, coll, desc }) => {
          assert.equal(coll, "BINARY");
          assert.equal(desc, 0);
          return column;
        });
        return { origin, columns };
      });
    };
    assert.deepEqual(domains("platform_agent_config_versions"), [
      {
        origin: "u",
        columns: [
          "org_id",
          "agent_id",
          "config_version",
          "configuration_digest",
          "resolved_bundle_digest",
        ],
      },
      { origin: "u", columns: ["created_by_actor_assertion_id"] },
      { origin: "pk", columns: ["org_id", "agent_id", "config_version"] },
    ]);
    assert.deepEqual(domains("platform_agent_config_asset_refs"), [
      {
        origin: "u",
        columns: [
          "org_id",
          "agent_id",
          "config_version",
          "asset_kind",
          "asset_version_id",
        ],
      },
      {
        origin: "pk",
        columns: [
          "org_id",
          "agent_id",
          "config_version",
          "asset_kind",
          "asset_ordinal",
        ],
      },
    ]);
  } finally {
    closeDatabase(database);
  }
});

test("foreign-key tuples and parent identities are exact while DDL freezes immediate and deferred timing", () => {
  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    type ForeignKeyRow = {
      readonly id: number;
      readonly seq: number;
      readonly table: string;
      readonly from: string;
      readonly to: string;
      readonly on_update: string;
      readonly on_delete: string;
      readonly match: string;
    };
    const foreignKeys = (table: string): readonly Readonly<{
      parent: string;
      from: readonly string[];
      to: readonly string[];
    }>[] => {
      const rows = database.prepare(`PRAGMA foreign_key_list(${table})`).all() as ForeignKeyRow[];
      const groups = new Map<number, ForeignKeyRow[]>();
      for (const row of rows) {
        assert.equal(row.on_update, "NO ACTION");
        assert.equal(row.on_delete, "NO ACTION");
        assert.equal(row.match, "NONE");
        const group = groups.get(row.id) ?? [];
        group.push(row);
        groups.set(row.id, group);
      }
      return [...groups.values()].map((group) => {
        const ordered = group.sort((left, right) => left.seq - right.seq);
        return {
          parent: ordered[0]!.table,
          from: ordered.map((row) => row.from),
          to: ordered.map((row) => row.to),
        };
      }).sort((left, right) => left.parent.localeCompare(right.parent));
    };
    assert.deepEqual(foreignKeys("platform_agent_config_versions"), [
      {
        parent: "platform_actor_assertions",
        from: ["created_by_actor_assertion_id"],
        to: ["assertion_id"],
      },
      {
        parent: "platform_agents",
        from: ["org_id", "agent_id"],
        to: ["org_id", "agent_id"],
      },
    ]);
    assert.deepEqual(foreignKeys("platform_agent_config_asset_refs"), [
      {
        parent: "platform_agent_asset_versions",
        from: ["org_id", "agent_id", "asset_version_id", "asset_kind", "asset_digest"],
        to: ["org_id", "agent_id", "asset_version_id", "asset_kind", "asset_digest"],
      },
      {
        parent: "platform_agent_config_versions",
        from: ["org_id", "agent_id", "config_version"],
        to: ["org_id", "agent_id", "config_version"],
      },
    ]);

    const parentSql = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS[1].sql;
    const childSql = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS[0].sql;
    const parentAgentFk = parentSql.match(
      /FOREIGN KEY \(org_id, agent_id\)[\s\S]*?(?=,\n  FOREIGN KEY \(created_by_actor_assertion_id\))/u,
    )?.[0];
    const childAssetFk = childSql.match(
      /FOREIGN KEY \(org_id, agent_id, asset_version_id, asset_kind, asset_digest\)[\s\S]*?(?=\n\) STRICT)/u,
    )?.[0];
    assert.ok(parentAgentFk);
    assert.ok(childAssetFk);
    assert.doesNotMatch(parentAgentFk, /DEFERRABLE/iu);
    assert.doesNotMatch(childAssetFk, /DEFERRABLE/iu);
    assert.match(parentSql, /FOREIGN KEY \(created_by_actor_assertion_id\)[\s\S]*?DEFERRABLE INITIALLY DEFERRED/u);
    assert.match(childSql, /FOREIGN KEY \(org_id, agent_id, config_version\)[\s\S]*?DEFERRABLE INITIALLY DEFERRED/u);
  } finally {
    closeDatabase(database);
  }
});

test("exact local assertion rejects missing, altered, extra, case-varied, TEMP, attached, and database-list shadows", async (t) => {
  const attacks = [
    {
      name: "missing object",
      tamper(database: DatabaseSync): void {
        database.exec("DROP TRIGGER platform_agent_config_versions_retained");
      },
    },
    {
      name: "altered SQL",
      tamper(database: DatabaseSync): void {
        database.exec(`
          DROP TRIGGER platform_agent_config_versions_immutable;
          CREATE TRIGGER platform_agent_config_versions_immutable
          BEFORE UPDATE ON platform_agent_config_versions BEGIN SELECT 1; END;
        `);
      },
    },
    {
      name: "extra index",
      tamper(database: DatabaseSync): void {
        database.exec(`CREATE INDEX unexpected_configuration_index
          ON platform_agent_config_versions(created_at_ms)`);
      },
    },
    {
      name: "case-varied object",
      tamper(database: DatabaseSync): void {
        database.exec(`
          DROP TRIGGER platform_agent_config_versions_retained;
          CREATE TRIGGER PLATFORM_AGENT_CONFIG_VERSIONS_RETAINED
          BEFORE DELETE ON platform_agent_config_versions
          BEGIN SELECT RAISE(ABORT, 'configuration rows are retained'); END;
        `);
      },
    },
    {
      name: "TEMP shadow",
      tamper(database: DatabaseSync): void {
        database.exec(`CREATE TEMP TRIGGER temp_configuration_guard
          BEFORE INSERT ON main.platform_agent_config_versions BEGIN SELECT 1; END`);
      },
    },
    {
      name: "attached schema",
      tamper(database: DatabaseSync): void {
        database.exec("ATTACH ':memory:' AS auxiliary");
      },
    },
    {
      name: "TEMP database-list shadow cannot hide an attachment",
      tamper(database: DatabaseSync): void {
        database.exec(`
          ATTACH ':memory:' AS auxiliary;
          CREATE TEMP TABLE pragma_database_list(seq INTEGER, name TEXT, file TEXT);
          INSERT INTO temp.pragma_database_list(seq, name, file)
          VALUES (0, 'main', '/forged/main.sqlite'), (1, 'temp', '');
        `);
      },
    },
    {
      name: "main FTS database-list shadow fails closed",
      tamper(database: DatabaseSync): void {
        database.exec(`
          ATTACH ':memory:' AS auxiliary;
          CREATE VIRTUAL TABLE main.pragma_database_list USING fts5(seq, name, file);
          INSERT INTO main.pragma_database_list(seq, name, file)
          VALUES (0, 'main', '/forged/main.sqlite'), (1, 'temp', '');
        `);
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
        const failure = captureFailure(() =>
          assertRegistryConfigurationCV12Schema(readFacade(database))
        );
        assert.ok(failure instanceof RegistryConfigurationCV12SchemaError);
      } finally {
        closeDatabase(database);
      }
    });
  }
});

test("creator scope accepts an ACTIVE Agent's exact next version and matching CONFIG_PUBLISH assertion with zero references", () => {
  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    seedCreatorScope(database);
    insertParent(database);
    assert.deepEqual(
      (database.prepare(`SELECT
        org_id, agent_id, config_version,
        tool_manifest_ref_count, skill_ref_count,
        created_by_actor_assertion_id
      FROM platform_agent_config_versions`).all() as Record<string, unknown>[])
        .map((row) => ({ ...row })),
      [{
        org_id: ORG_ID,
        agent_id: AGENT_ID,
        config_version: 1,
        tool_manifest_ref_count: 0,
        skill_ref_count: 0,
        created_by_actor_assertion_id: ASSERTION_ID,
      }],
    );
    database.exec("COMMIT");
  } finally {
    closeDatabase(database);
  }
});

test("creator scope rejects every Agent and CONFIG_PUBLISH identity mismatch", async (t) => {
  const cases: readonly Readonly<{
    name: string;
    seed(database: DatabaseSync): void;
    row?: Partial<ParentRow>;
  }>[] = [
    {
      name: "missing Agent",
      seed(database) {
        seedAssertion(database);
      },
    },
    {
      name: "Agent status",
      seed(database) {
        seedAgent(database, { status: "INACTIVE" });
        seedAssertion(database);
      },
    },
    {
      name: "Agent next_config_version",
      seed(database) {
        seedAgent(database, { nextConfigVersion: 2 });
        seedAssertion(database);
      },
    },
    {
      name: "assertion org",
      seed(database) {
        seedAgent(database);
        seedAssertion(database, { orgId: "org-B" });
      },
    },
    {
      name: "assertion actor",
      seed(database) {
        seedAgent(database);
        seedAssertion(database, { actorId: OTHER_ACTOR_ID });
      },
    },
    {
      name: "assertion action",
      seed(database) {
        seedAgent(database);
        seedAssertion(database, { action: "CONFIG_READ" });
      },
    },
    {
      name: "assertion Agent",
      seed(database) {
        seedAgent(database);
        seedAssertion(database, { agentId: OTHER_AGENT_ID });
      },
    },
    {
      name: "assertion session must be null",
      seed(database) {
        seedAgent(database);
        seedAssertion(database, { sessionId: "session-A" });
      },
    },
    {
      name: "assertion trace",
      seed(database) {
        seedAgent(database);
        seedAssertion(database, { traceId: OTHER_TRACE_ID });
      },
    },
    {
      name: "row actor",
      seed(database) {
        seedCreatorScope(database);
      },
      row: { actorId: OTHER_ACTOR_ID },
    },
    {
      name: "row trace",
      seed(database) {
        seedCreatorScope(database);
      },
      row: { traceId: OTHER_TRACE_ID },
    },
  ];

  for (const entry of cases) {
    await t.test(entry.name, () => {
      const database = configuredDatabase();
      try {
        createParentFixtures(database);
        beginInstalled(database);
        entry.seed(database);
        assert.throws(
          () => insertParent(database, parentRow(entry.row)),
          /creator scope mismatch/iu,
        );
        assert.equal(
          database.prepare("SELECT COUNT(*) AS count FROM platform_agent_config_versions")
            .get()!.count,
          0,
        );
      } finally {
        closeDatabase(database);
      }
    });
  }
});

test("child-first references with one TOOL_MANIFEST and one SKILL seal only under exact complete counts", () => {
  const database = configuredDatabase();
  try {
    createParentFixtures(database);
    beginInstalled(database);
    seedCreatorScope(database);
    seedAssetParents(database);
    insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST);
    insertReference(database, "SKILL", 0, SKILL_ID, SKILL_DIGEST);
    insertParent(database, parentRow({ toolCount: 1, skillCount: 1 }));
    assert.deepEqual(
      (database.prepare(`SELECT asset_kind, asset_ordinal, asset_version_id
        FROM platform_agent_config_asset_refs
        ORDER BY asset_kind COLLATE BINARY, asset_ordinal`).all() as Record<string, unknown>[])
        .map((row) => ({ ...row })),
      [
        { asset_kind: "SKILL", asset_ordinal: 0, asset_version_id: SKILL_ID },
        { asset_kind: "TOOL_MANIFEST", asset_ordinal: 0, asset_version_id: TOOL_ID },
      ],
    );
    database.exec("COMMIT");
  } finally {
    closeDatabase(database);
  }
});

test("reference completeness rejects missing, hole, extra, wrong-kind, and wrong-count seals", async (t) => {
  const cases: readonly Readonly<{
    name: string;
    seed(database: DatabaseSync): void;
    counts: Readonly<{ toolCount: number; skillCount: number }>;
  }>[] = [
    {
      name: "missing TOOL_MANIFEST reference",
      seed() {},
      counts: { toolCount: 1, skillCount: 0 },
    },
    {
      name: "TOOL_MANIFEST starts at ordinal one",
      seed(database) {
        insertReference(database, "TOOL_MANIFEST", 1, TOOL_ID, TOOL_DIGEST);
      },
      counts: { toolCount: 1, skillCount: 0 },
    },
    {
      name: "TOOL_MANIFEST has a 0-to-2 hole despite count two",
      seed(database) {
        insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST);
        insertReference(database, "TOOL_MANIFEST", 2, OTHER_TOOL_ID, OTHER_TOOL_DIGEST);
      },
      counts: { toolCount: 2, skillCount: 0 },
    },
    {
      name: "SKILL starts at ordinal one",
      seed(database) {
        insertReference(database, "SKILL", 1, SKILL_ID, SKILL_DIGEST);
      },
      counts: { toolCount: 0, skillCount: 1 },
    },
    {
      name: "extra TOOL_MANIFEST when declared zero",
      seed(database) {
        insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST);
      },
      counts: { toolCount: 0, skillCount: 0 },
    },
    {
      name: "TOOL_MANIFEST cannot satisfy the SKILL count",
      seed(database) {
        insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST);
      },
      counts: { toolCount: 0, skillCount: 1 },
    },
    {
      name: "declared TOOL_MANIFEST count exceeds exact rows",
      seed(database) {
        insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST);
      },
      counts: { toolCount: 2, skillCount: 0 },
    },
  ];

  for (const entry of cases) {
    await t.test(entry.name, () => {
      const database = configuredDatabase();
      try {
        createParentFixtures(database);
        beginInstalled(database);
        seedCreatorScope(database);
        seedAssetParents(database);
        entry.seed(database);
        assert.throws(
          () => insertParent(database, parentRow(entry.counts)),
          /references are incomplete/iu,
        );
        assert.equal(
          database.prepare("SELECT COUNT(*) AS count FROM platform_agent_config_versions")
            .get()!.count,
          0,
        );
      } finally {
        closeDatabase(database);
      }
    });
  }
});

test("configuration parent is deferred, exact asset parent is immediate, and a sealed parent rejects late children", async (t) => {
  await t.test("missing deferred configuration parent fails at COMMIT", () => {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      beginInstalled(database);
      seedAssetParents(database);
      insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST);
      assert.throws(() => database.exec("COMMIT"), /FOREIGN KEY constraint failed/iu);
      assert.equal(database.isTransaction, true);
    } finally {
      closeDatabase(database);
    }
  });

  await t.test("missing exact asset parent fails at child birth", () => {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      beginInstalled(database);
      assert.throws(
        () => insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST),
        /FOREIGN KEY constraint failed/iu,
      );
      assert.equal(
        database.prepare("SELECT COUNT(*) AS count FROM platform_agent_config_asset_refs")
          .get()!.count,
        0,
      );
    } finally {
      closeDatabase(database);
    }
  });

  await t.test("zero-reference parent seals against every late child", () => {
    const database = configuredDatabase();
    try {
      createParentFixtures(database);
      beginInstalled(database);
      seedCreatorScope(database);
      seedAssetParents(database);
      insertParent(database);
      assert.throws(
        () => insertReference(database, "TOOL_MANIFEST", 0, TOOL_ID, TOOL_DIGEST),
        /references are sealed/iu,
      );
      assert.equal(
        database.prepare("SELECT COUNT(*) AS count FROM platform_agent_config_asset_refs")
          .get()!.count,
        0,
      );
    } finally {
      closeDatabase(database);
    }
  });
});

test("local fragment exposes no writer, digest codec, marker, legacy-core import, or global composition claim", () => {
  assert.deepEqual(Object.keys(schemaModule).sort(), [
    "REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT",
    "REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS",
    "RegistryConfigurationCV12SchemaError",
    "assertRegistryConfigurationCV12Schema",
  ].sort());
  assert.deepEqual(
    Reflect.ownKeys(REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT).sort(),
    ["install", "name"],
  );

  const manifest = REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS
    .map(({ sql }) => sql)
    .join("\n");
  assert.doesNotMatch(
    manifest,
    /platform_schema_migrations|platform_final_schema|CREATE (?:UNIQUE )?INDEX|resolvedAgentConfigurationDigest|legacy/iu,
  );

  const source = fs.readFileSync(
    fileURLToPath(new URL("./registry-configuration-c-v12-schema.ts", import.meta.url)),
    "utf8",
  );
  assert.doesNotMatch(
    source,
    /from ["']\.\/registry-v7-core-schema\.ts["']|from ["']\.\.\/resolved-agent-assets\.ts["']/u,
  );
  assert.deepEqual(
    [...source.matchAll(/from ["']([^"']+)["']/gu)].map((match) => match[1]),
    [
      "../sqlite-schema-sql.ts",
      "./control-plane-publication-kernel.ts",
      "./registry-v7-schema-primitives.ts",
    ],
  );
});
