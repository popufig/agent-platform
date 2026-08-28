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
  assertRegistryConfigurationCV12Schema,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS,
} from "./registry-configuration-c-v12-schema.ts";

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
    get inTransaction() {
      return database.inTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
    },
    executeScript(sql) {
      database.exec(sql);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
    },
    commit() {
      database.exec("COMMIT");
    },
    rollback() {
      database.exec("ROLLBACK");
    },
    close() {
      database.close();
    },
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
    get inTransaction() {
      return database.isTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
    },
    executeScript(sql) {
      database.exec(sql);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
    },
    commit() {
      database.exec("COMMIT");
    },
    rollback() {
      database.exec("ROLLBACK");
    },
    close() {
      database.close();
    },
  };
}

const DRIVER_FACTORIES = [
  ["better-sqlite3", configureBetter],
  ["node:sqlite", configureNode],
] as const;

function mutationFacade(driver: Driver): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true, `${driver.label} DDL must stay caller-owned`);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true, `${driver.label} DDL may not end the transaction`);
    },
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("configuration-C fragment must not request a savepoint");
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
const AGENT_ID = `agt_${"A".repeat(22)}`;
const ACTOR_ID = `act_${"B".repeat(22)}`;
const ASSERTION_ID = `asn_${"C".repeat(22)}`;
const SECOND_ASSERTION_ID = `asn_${"D".repeat(22)}`;
const TRACE_ID = `trc_${"E".repeat(22)}`;
const TOOL_ID = `tmv_${"F".repeat(22)}`;
const SECOND_TOOL_ID = `tmv_${"G".repeat(22)}`;
const TOOL_DIGEST = "a".repeat(64);
const SECOND_TOOL_DIGEST = "b".repeat(64);
const CONFIGURATION_DIGEST = "c".repeat(64);
const SECOND_CONFIGURATION_DIGEST = "d".repeat(64);
const RESOLVED_BUNDLE_DIGEST = "e".repeat(64);
const SECOND_RESOLVED_BUNDLE_DIGEST = "f".repeat(64);

function parentFixtureSql(assetCollation: "BINARY" | "NOCASE" = "BINARY"): string {
  return `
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
  org_id TEXT COLLATE ${assetCollation} NOT NULL,
  agent_id TEXT COLLATE ${assetCollation} NOT NULL,
  asset_version_id TEXT COLLATE ${assetCollation} NOT NULL,
  asset_kind TEXT COLLATE ${assetCollation} NOT NULL,
  asset_digest TEXT COLLATE ${assetCollation} NOT NULL,
  PRIMARY KEY (org_id, agent_id, asset_version_id),
  UNIQUE (org_id, agent_id, asset_version_id, asset_kind, asset_digest)
) STRICT, WITHOUT ROWID;
`;
}

function install(driver: Driver, assetCollation: "BINARY" | "NOCASE" = "BINARY"): void {
  driver.executeScript(parentFixtureSql(assetCollation));
  driver.begin();
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
}

function seedScope(driver: Driver): void {
  driver.execute(
    "INSERT INTO platform_agents(org_id, agent_id, status, next_config_version) VALUES (?, ?, 'ACTIVE', 1)",
    [ORG_ID, AGENT_ID],
  );
  const insertAssertion = `INSERT INTO platform_actor_assertions(
    assertion_id, org_id, actor_id, action, agent_id, session_id, trace_id
  ) VALUES (?, ?, ?, 'CONFIG_PUBLISH', ?, NULL, ?)`;
  driver.execute(insertAssertion, [ASSERTION_ID, ORG_ID, ACTOR_ID, AGENT_ID, TRACE_ID]);
  driver.execute(insertAssertion, [SECOND_ASSERTION_ID, ORG_ID, ACTOR_ID, AGENT_ID, TRACE_ID]);
}

function seedAssets(driver: Driver): void {
  const sql = `INSERT INTO platform_agent_asset_versions(
    org_id, agent_id, asset_version_id, asset_kind, asset_digest
  ) VALUES (?, ?, ?, 'TOOL_MANIFEST', ?)`;
  driver.execute(sql, [ORG_ID, AGENT_ID, TOOL_ID, TOOL_DIGEST]);
  driver.execute(sql, [ORG_ID, AGENT_ID, SECOND_TOOL_ID, SECOND_TOOL_DIGEST]);
}

function insertReference(
  driver: Driver,
  options: {
    readonly ordinal?: number;
    readonly assetVersionId?: string;
    readonly assetDigest?: string;
    readonly agentId?: string;
  } = {},
  prefix = "INSERT",
  suffix = "",
): void {
  driver.execute(`${prefix} INTO platform_agent_config_asset_refs(
    org_id, agent_id, config_version, asset_kind,
    asset_ordinal, asset_version_id, asset_digest
  ) VALUES (?, ?, 1, 'TOOL_MANIFEST', ?, ?, ?) ${suffix}`, [
    ORG_ID,
    options.agentId ?? AGENT_ID,
    options.ordinal ?? 0,
    options.assetVersionId ?? TOOL_ID,
    options.assetDigest ?? TOOL_DIGEST,
  ]);
}

function insertParent(
  driver: Driver,
  options: {
    readonly configVersion?: number;
    readonly assertionId?: string;
    readonly configurationDigest?: string;
    readonly resolvedBundleDigest?: string;
    readonly toolCount?: number;
  } = {},
  prefix = "INSERT",
  suffix = "",
): void {
  driver.execute(`${prefix} INTO platform_agent_config_versions(
    org_id, agent_id, config_version, schema_version,
    configuration_digest, configuration_json,
    tool_manifest_ref_count, skill_ref_count, resolved_bundle_digest,
    created_by_actor_id, created_by_actor_assertion_id,
    created_trace_id, created_at_ms
  ) VALUES (?, ?, ?, 1, ?, '{}', ?, 0, ?, ?, ?, ?, 1) ${suffix}`, [
    ORG_ID,
    AGENT_ID,
    options.configVersion ?? 1,
    options.configurationDigest ?? CONFIGURATION_DIGEST,
    options.toolCount ?? 0,
    options.resolvedBundleDigest ?? RESOLVED_BUNDLE_DIGEST,
    ACTOR_ID,
    options.assertionId ?? ASSERTION_ID,
    TRACE_ID,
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

function configurationRows(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT
    org_id, agent_id, config_version, schema_version,
    configuration_digest, configuration_json,
    tool_manifest_ref_count, skill_ref_count, resolved_bundle_digest,
    created_by_actor_id, created_by_actor_assertion_id,
    created_trace_id, created_at_ms
  FROM platform_agent_config_versions
  ORDER BY org_id, agent_id, config_version`).map((row) => ({ ...row }));
}

function referenceRows(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT
    org_id, agent_id, config_version, asset_kind,
    asset_ordinal, asset_version_id, asset_digest
  FROM platform_agent_config_asset_refs
  ORDER BY org_id, agent_id, config_version, asset_kind, asset_ordinal`).map(
    (row) => ({ ...row }),
  );
}

function expectUnchanged(
  driver: Driver,
  table: "platform_agent_config_versions" | "platform_agent_config_asset_refs",
  run: () => void,
  expectedError?: RegExp,
): void {
  const before = table === "platform_agent_config_versions"
    ? configurationRows(driver)
    : referenceRows(driver);
  const error = captureFailure(run);
  if (expectedError !== undefined) {
    assert.match(error.message, expectedError);
  }
  const after = table === "platform_agent_config_versions"
    ? configurationRows(driver)
    : referenceRows(driver);
  assert.deepEqual(after, before);
  assert.equal(driver.inTransaction, true);
}

test("both SQLite drivers install identical ten-object bytes and rollback every local object", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      const driver = create();
      try {
        install(driver);
        assertRegistryConfigurationCV12Schema(readFacade(driver));
        assert.deepEqual(
          driver.queryAll<Record<string, unknown>>(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
            FROM main.sqlite_schema
            WHERE sql IS NOT NULL
              AND tbl_name IN ('platform_agent_config_versions', 'platform_agent_config_asset_refs')
            ORDER BY type COLLATE BINARY, name COLLATE BINARY`).map((row) => ({ ...row })),
          [...REGISTRY_CONFIGURATION_C_V12_SCHEMA_OBJECTS]
            .sort((left, right) => left.type === right.type
              ? left.name.localeCompare(right.name)
              : left.type.localeCompare(right.type))
            .map((object) => ({
              type: object.type,
              name: object.name,
              tbl_name: object.table,
              sql_hex: Buffer.from(object.sql).toString("hex").toUpperCase(),
            })),
        );
        driver.rollback();
        assert.deepEqual(
          driver.queryAll(`SELECT name FROM main.sqlite_schema
            WHERE tbl_name IN ('platform_agent_config_versions', 'platform_agent_config_asset_refs')`),
          [],
        );
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });
  }
});

test("both drivers close child-first success, orphan COMMIT, immediate asset, and sealed-late-child boundaries", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      const driver = create();
      try {
        install(driver);
        seedScope(driver);
        seedAssets(driver);
        insertReference(driver);
        insertParent(driver, { toolCount: 1 });
        driver.commit();
        assert.equal(configurationRows(driver).length, 1);
        assert.equal(referenceRows(driver).length, 1);

        driver.begin();
        expectUnchanged(driver, "platform_agent_config_asset_refs", () =>
          insertReference(driver, { ordinal: 1, assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST })
        );
        driver.rollback();
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }

      const orphan = create();
      try {
        install(orphan);
        seedAssets(orphan);
        insertReference(orphan);
        captureFailure(() => orphan.commit());
        assert.equal(orphan.inTransaction, true);
        orphan.rollback();
      } finally {
        if (orphan.inTransaction) orphan.rollback();
        orphan.close();
      }

      const missingAsset = create();
      try {
        install(missingAsset);
        captureFailure(() => insertReference(missingAsset));
        assert.deepEqual(referenceRows(missingAsset), []);
      } finally {
        if (missingAsset.inTransaction) missingAsset.rollback();
        missingAsset.close();
      }
    });
  }
});

const CHILD_INSERT_ATTACKS: readonly Readonly<{
  name: string;
  domain: "pk" | "alternate";
  run(driver: Driver): void;
}>[] = [
  { name: "plain duplicate", domain: "pk", run: (driver) => insertReference(driver, { assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }) },
  { name: "OR IGNORE", domain: "pk", run: (driver) => insertReference(driver, { assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }, "INSERT OR IGNORE") },
  { name: "INSERT OR REPLACE", domain: "pk", run: (driver) => insertReference(driver, { assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }, "INSERT OR REPLACE") },
  { name: "REPLACE", domain: "pk", run: (driver) => insertReference(driver, { assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }, "REPLACE") },
  { name: "UPSERT PK update", domain: "pk", run: (driver) => insertReference(driver, { assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }, "INSERT", "ON CONFLICT(org_id, agent_id, config_version, asset_kind, asset_ordinal) DO UPDATE SET asset_version_id=excluded.asset_version_id, asset_digest=excluded.asset_digest") },
  { name: "UPSERT PK nothing", domain: "pk", run: (driver) => insertReference(driver, { assetVersionId: SECOND_TOOL_ID, assetDigest: SECOND_TOOL_DIGEST }, "INSERT", "ON CONFLICT(org_id, agent_id, config_version, asset_kind, asset_ordinal) DO NOTHING") },
  { name: "alternate duplicate", domain: "alternate", run: (driver) => insertReference(driver, { ordinal: 1 }) },
  { name: "alternate OR REPLACE", domain: "alternate", run: (driver) => insertReference(driver, { ordinal: 1 }, "INSERT OR REPLACE") },
  { name: "alternate UPSERT update", domain: "alternate", run: (driver) => insertReference(driver, { ordinal: 1 }, "INSERT", "ON CONFLICT(org_id, agent_id, config_version, asset_kind, asset_version_id) DO UPDATE SET asset_ordinal=excluded.asset_ordinal") },
  { name: "alternate UPSERT nothing", domain: "alternate", run: (driver) => insertReference(driver, { ordinal: 1 }, "INSERT", "ON CONFLICT(org_id, agent_id, config_version, asset_kind, asset_version_id) DO NOTHING") },
];

const PARENT_INSERT_ATTACKS: readonly Readonly<{
  name: string;
  nextConfigVersion: 1 | 2;
  run(driver: Driver): void;
}>[] = [
  { name: "plain PK", nextConfigVersion: 1, run: (driver) => insertParent(driver, { assertionId: SECOND_ASSERTION_ID, configurationDigest: SECOND_CONFIGURATION_DIGEST, resolvedBundleDigest: SECOND_RESOLVED_BUNDLE_DIGEST }) },
  { name: "PK OR IGNORE", nextConfigVersion: 1, run: (driver) => insertParent(driver, { assertionId: SECOND_ASSERTION_ID }, "INSERT OR IGNORE") },
  { name: "PK OR REPLACE", nextConfigVersion: 1, run: (driver) => insertParent(driver, { assertionId: SECOND_ASSERTION_ID }, "INSERT OR REPLACE") },
  { name: "PK REPLACE", nextConfigVersion: 1, run: (driver) => insertParent(driver, { assertionId: SECOND_ASSERTION_ID }, "REPLACE") },
  { name: "PK UPSERT update", nextConfigVersion: 1, run: (driver) => insertParent(driver, { assertionId: SECOND_ASSERTION_ID, configurationDigest: SECOND_CONFIGURATION_DIGEST }, "INSERT", "ON CONFLICT(org_id, agent_id, config_version) DO UPDATE SET configuration_digest=excluded.configuration_digest") },
  { name: "PK UPSERT nothing", nextConfigVersion: 1, run: (driver) => insertParent(driver, { assertionId: SECOND_ASSERTION_ID }, "INSERT", "ON CONFLICT(org_id, agent_id, config_version) DO NOTHING") },
  { name: "assertion UNIQUE", nextConfigVersion: 2, run: (driver) => insertParent(driver, { configVersion: 2 }) },
  { name: "assertion OR REPLACE", nextConfigVersion: 2, run: (driver) => insertParent(driver, { configVersion: 2 }, "INSERT OR REPLACE") },
  { name: "assertion UPSERT", nextConfigVersion: 2, run: (driver) => insertParent(driver, { configVersion: 2 }, "INSERT", "ON CONFLICT(created_by_actor_assertion_id) DO UPDATE SET config_version=excluded.config_version") },
  { name: "exact-C target", nextConfigVersion: 1, run: (driver) => insertParent(driver, { assertionId: SECOND_ASSERTION_ID }, "INSERT", "ON CONFLICT(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest) DO NOTHING") },
];

test("both drivers preserve child and parent history across every conflict domain with recursive triggers ON and OFF", async (t) => {
  for (const recursiveTriggers of [true, false]) {
    for (const [label, create] of DRIVER_FACTORIES) {
      await t.test(`${label}; recursive=${recursiveTriggers ? "ON" : "OFF"}`, () => {
        const child = create(recursiveTriggers);
        try {
          install(child);
          seedAssets(child);
          insertReference(child);
          for (const attack of CHILD_INSERT_ATTACKS) {
            expectUnchanged(
              child,
              "platform_agent_config_asset_refs",
              () => attack.run(child),
              /Registry configuration references are sealed or cannot be replaced/,
            );
          }
          expectUnchanged(
            child,
            "platform_agent_config_asset_refs",
            () => child.execute("UPDATE platform_agent_config_asset_refs SET asset_digest = asset_digest"),
            /Registry configuration references are immutable/,
          );
          expectUnchanged(
            child,
            "platform_agent_config_asset_refs",
            () => child.execute(
              "UPDATE OR REPLACE platform_agent_config_asset_refs SET asset_version_id = ?",
              [SECOND_TOOL_ID],
            ),
            /Registry configuration references are immutable/,
          );
          expectUnchanged(
            child,
            "platform_agent_config_asset_refs",
            () => child.execute("DELETE FROM platform_agent_config_asset_refs"),
            /Registry configuration references are retained/,
          );
        } finally {
          if (child.inTransaction) child.rollback();
          child.close();
        }

        for (const attack of PARENT_INSERT_ATTACKS) {
          const parent = create(recursiveTriggers);
          try {
            install(parent);
            seedScope(parent);
            insertParent(parent);
            if (attack.nextConfigVersion === 2) {
              parent.execute(
                "UPDATE platform_agents SET next_config_version = 2 WHERE org_id = ? AND agent_id = ?",
                [ORG_ID, AGENT_ID],
              );
            }
            expectUnchanged(
              parent,
              "platform_agent_config_versions",
              () => attack.run(parent),
              /Registry configuration versions cannot be replaced/,
            );
          } finally {
            if (parent.inTransaction) parent.rollback();
            parent.close();
          }
        }

        const parentHistory = create(recursiveTriggers);
        try {
          install(parentHistory);
          seedScope(parentHistory);
          insertParent(parentHistory);
          expectUnchanged(
            parentHistory,
            "platform_agent_config_versions",
            () => parentHistory.execute(
              "UPDATE platform_agent_config_versions SET configuration_json = configuration_json",
            ),
            /Registry configuration versions are immutable/,
          );
          expectUnchanged(
            parentHistory,
            "platform_agent_config_versions",
            () => parentHistory.execute(
              "UPDATE OR REPLACE platform_agent_config_versions SET configuration_digest = ?",
              [SECOND_CONFIGURATION_DIGEST],
            ),
            /Registry configuration versions are immutable/,
          );
          expectUnchanged(
            parentHistory,
            "platform_agent_config_versions",
            () => parentHistory.execute("DELETE FROM platform_agent_config_versions"),
            /Registry configuration versions are retained/,
          );
        } finally {
          if (parentHistory.inTransaction) parentHistory.rollback();
          parentHistory.close();
        }
      });
    }
  }
});

test("constraint PRAGMAs and future parent BINARY collations remain explicit global composition dependencies", async (t) => {
  for (const [label, create] of DRIVER_FACTORIES) {
    await t.test(label, () => {
      const noForeignKeys = create();
      try {
        noForeignKeys.executeScript("PRAGMA foreign_keys = OFF");
        install(noForeignKeys);
        insertReference(noForeignKeys);
        assert.equal(referenceRows(noForeignKeys).length, 1, "unsafe FK control must admit missing parents");
      } finally {
        if (noForeignKeys.inTransaction) noForeignKeys.rollback();
        noForeignKeys.close();
      }

      const noChecks = create();
      try {
        noChecks.executeScript("PRAGMA ignore_check_constraints = ON");
        install(noChecks);
        seedScope(noChecks);
        noChecks.execute(`INSERT INTO platform_agent_asset_versions(
          org_id, agent_id, asset_version_id, asset_kind, asset_digest
        ) VALUES (?, ?, ?, 'UNKNOWN', ?)`, [ORG_ID, AGENT_ID, TOOL_ID, TOOL_DIGEST]);
        noChecks.execute(`INSERT INTO platform_agent_config_asset_refs(
          org_id, agent_id, config_version, asset_kind,
          asset_ordinal, asset_version_id, asset_digest
        ) VALUES (?, ?, 1, 'UNKNOWN', 0, ?, ?)`, [ORG_ID, AGENT_ID, TOOL_ID, TOOL_DIGEST]);
        insertParent(noChecks);
        assert.equal(referenceRows(noChecks).length, 1, "unsafe CHECK control must admit an uncounted kind");
      } finally {
        if (noChecks.inTransaction) noChecks.rollback();
        noChecks.close();
      }

      const noCaseParent = create();
      try {
        install(noCaseParent, "NOCASE");
        seedAssets(noCaseParent);
        insertReference(noCaseParent, { assetVersionId: TOOL_ID.toLowerCase() });
        assert.equal(
          referenceRows(noCaseParent).length,
          1,
          "SQLite FK equality must expose its dependency on the future parent key's BINARY collation",
        );
      } finally {
        if (noCaseParent.inTransaction) noCaseParent.rollback();
        noCaseParent.close();
      }
    });
  }
});
