import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";

import BetterSqlite3 from "better-sqlite3";

import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT,
} from "./registry-admin-policy-v12-schema.ts";
import {
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT,
} from "./registry-agent-assets-v12-schema.ts";
import {
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
} from "./registry-configuration-c-v12-schema.ts";
import {
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
} from "./registry-identity-ingress-v12-schema.ts";
import type {
  RegistryOperationsCrossGuardsV12ObjectInventory,
  RegistryOperationsCrossGuardsV12SchemaObject,
} from "./registry-operations-cross-guards-v12-schema.ts";
import * as crossGuardsModule from "./registry-operations-cross-guards-v12-schema.ts";
import {
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT,
} from "./service-principal-namespace-v12-schema.ts";

const {
  assertRegistryOperationsCrossGuardsV12Schema,
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT,
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS,
  RegistryOperationsCrossGuardsV12SchemaError,
} = crossGuardsModule;

const EXPECTED_EXPORTS = [
  "REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT",
  "REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS",
  "RegistryOperationsCrossGuardsV12SchemaError",
  "assertRegistryOperationsCrossGuardsV12Schema",
] as const;

const EXPECTED_SOURCE_EXPORTS = [
  "RegistryOperationsCrossGuardsV12SchemaObject",
  "RegistryOperationsCrossGuardsV12ObjectInventory",
  "REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS",
  "REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT",
  "RegistryOperationsCrossGuardsV12SchemaError",
  "assertRegistryOperationsCrossGuardsV12Schema",
] as const;

const EXPECTED_IMPORT_BLOCK = `import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";`;

const EXPECTED_OBJECTS = [
  [
    "platform_agent_config_versions_actor_audit_exact",
    "platform_agent_config_versions",
    9701,
    "97572bbf2f391522ba0f27e860071a57d8c17c33f5c682321cf5b7bf9f9b2150",
  ],
  [
    "platform_agent_config_versions_publish_agent_current",
    "platform_agent_config_versions",
    3595,
    "df45a3f5dd2001ef4dd75f72122a2f6411c35d2132d4f0fad6de0f8120b788e8",
  ],
  [
    "platform_agent_asset_versions_actor_audit_exact",
    "platform_agent_asset_versions",
    9788,
    "45097017e7e7c6a60d1449d4a87091a2c161ac11dd0b2a867e5ce13c0ce17a0d",
  ],
] as const;

const INVENTORY_TYPE_COMPILES: RegistryOperationsCrossGuardsV12ObjectInventory =
  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS;

type TypesAreExactlyEqual<Left, Right> =
  (<Value>() => Value extends Left ? 1 : 2) extends
    (<Value>() => Value extends Right ? 1 : 2)
    ? (<Value>() => Value extends Right ? 1 : 2) extends
        (<Value>() => Value extends Left ? 1 : 2)
      ? true
      : false
    : false;

const INVENTORY_TYPE_IS_EXACT: TypesAreExactlyEqual<
  RegistryOperationsCrossGuardsV12ObjectInventory,
  readonly RegistryOperationsCrossGuardsV12SchemaObject[]
> = true;

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  queryOne<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): Row | undefined;
  queryAll<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): readonly Row[];
  begin(): void;
  rollback(): void;
  close(): void;
}

function nodeDriver(): Driver {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA ignore_check_constraints = OFF;
    PRAGMA defer_foreign_keys = OFF;
    PRAGMA trusted_schema = OFF;
  `);
  return {
    label: "node:sqlite",
    get inTransaction() { return database.isTransaction; },
    execute(sql, bindings = []) { database.prepare(sql).run(...bindings); },
    queryOne<Row extends object>(sql: string, bindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() { database.exec("BEGIN IMMEDIATE"); },
    rollback() { database.exec("ROLLBACK"); },
    close() { database.close(); },
  };
}

function betterDriver(): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  return {
    label: "better-sqlite3",
    get inTransaction() { return database.inTransaction; },
    execute(sql, bindings = []) { database.prepare(sql).run(...bindings); },
    queryOne<Row extends object>(sql: string, bindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() { database.exec("BEGIN IMMEDIATE"); },
    rollback() { database.exec("ROLLBACK"); },
    close() { database.close(); },
  };
}

const DRIVER_FACTORIES = [
  ["node:sqlite", nodeDriver],
  ["better-sqlite3", betterDriver],
] as const;

function mutationFacade(
  driver: Driver,
  beforeExecute: (sql: string) => void = () => {},
  afterExecute: (sql: string) => void = () => {},
): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true, `${driver.label}: caller transaction missing`);
      beforeExecute(sql);
      driver.execute(sql, bindings);
      afterExecute(sql);
      assert.equal(driver.inTransaction, true, `${driver.label}: fragment ended transaction`);
    },
    queryOne<Row extends object>(sql: string, bindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("schema fragments must not request savepoints");
    },
  };
}

function readFacade(driver: Driver): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
  };
}

interface SchemaProjectionRow {
  readonly type: unknown;
  readonly name: unknown;
  readonly tbl_name: unknown;
  readonly sql: unknown;
}

function readWithMainSchemaTransform(
  driver: Driver,
  transform: (
    rows: readonly SchemaProjectionRow[],
  ) => readonly SchemaProjectionRow[],
): PublicationReadSql {
  const base = readFacade(driver);
  return {
    queryOne<Row extends object>(sql: string, bindings = []) {
      return base.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
      const rows = base.queryAll<SchemaProjectionRow>(sql, bindings);
      if (!/\bFROM sqlite_schema\b/u.test(sql)) {
        return rows as unknown as readonly Row[];
      }
      return transform(rows) as unknown as readonly Row[];
    },
  };
}

function readWithMainSchemaMutation(
  driver: Driver,
  targetName: string,
  mutate: (row: SchemaProjectionRow) => SchemaProjectionRow,
): PublicationReadSql {
  return readWithMainSchemaTransform(driver, (rows) =>
    rows.map((row) => row.name === targetName ? mutate(row) : row)
  );
}

function assertionSnapshot(driver: Driver): Readonly<{
  totalChanges: number | undefined;
  inTransaction: boolean;
  databases: readonly Readonly<Record<string, unknown>>[];
  mainSchema: readonly Readonly<Record<string, unknown>>[];
  tempSchema: readonly Readonly<Record<string, unknown>>[];
  pragmas: readonly Readonly<{
    name: string;
    row: Readonly<Record<string, unknown>> | undefined;
  }>[];
}> {
  const schemaRows = (schema: "main" | "temp") =>
    driver.queryAll<Record<string, unknown>>(`SELECT type, name, tbl_name, sql
FROM ${schema}.sqlite_schema
WHERE name NOT GLOB 'sqlite_*'
ORDER BY type COLLATE BINARY, name COLLATE BINARY`).map((row) => ({ ...row }));
  const tempSchema = schemaRows("temp");
  const mainSchema = schemaRows("main");
  const pragmas = [
    "foreign_keys",
    "recursive_triggers",
    "ignore_check_constraints",
    "defer_foreign_keys",
    "trusted_schema",
    "user_version",
    "application_id",
    "schema_version",
  ].map((name) => {
    const row = driver.queryOne<Record<string, unknown>>(`PRAGMA ${name}`);
    return Object.freeze({
      name,
      row: row === undefined ? undefined : Object.freeze({ ...row }),
    });
  });
  return Object.freeze({
    totalChanges: driver.queryOne<{ readonly count: number }>(
      "SELECT total_changes() AS count",
    )?.count,
    inTransaction: driver.inTransaction,
    databases: driver.queryAll<Record<string, unknown>>(
      "PRAGMA database_list",
    ).map((row) => ({ ...row })),
    mainSchema,
    tempSchema,
    pragmas: Object.freeze(pragmas),
  });
}

const PARENT_FRAGMENTS = Object.freeze([
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT,
  REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT,
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT,
  REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT,
  REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT,
]);

function installParents(driver: Driver): void {
  const sql = mutationFacade(driver);
  for (const fragment of PARENT_FRAGMENTS) fragment.install(sql);
}

test("cross-guard public surface and ordered inventory are exact", () => {
  assert.deepEqual(Object.keys(crossGuardsModule).sort(), [...EXPECTED_EXPORTS].sort());
  assert.equal(
    INVENTORY_TYPE_COMPILES,
    REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS,
  );
  assert.equal(INVENTORY_TYPE_IS_EXACT, true);
  assert.equal(Object.isFrozen(REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS), true);
  assert.equal(Object.isFrozen(REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT), true);
  assert.equal(
    REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT.name,
    "registry-operations-cross-guards-v12-schema",
  );
  assert.deepEqual(
    Reflect.ownKeys(REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT),
    ["name", "install"],
  );
  for (const descriptor of Object.values(
    Object.getOwnPropertyDescriptors(
      REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT,
    ),
  )) {
    assert.deepEqual(
      {
        writable: descriptor.writable,
        enumerable: descriptor.enumerable,
        configurable: descriptor.configurable,
      },
      { writable: false, enumerable: true, configurable: false },
    );
  }
  assert.equal(REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.length, 3);
  assert.deepEqual(
    REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.map(
      ({ type, name, table }) => [type, name, table],
    ),
    EXPECTED_OBJECTS.map(([name, table]) => ["trigger", name, table]),
  );

  for (const [ordinal, object] of
    REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.entries()) {
    const [, , byteLength, digest] = EXPECTED_OBJECTS[ordinal]!;
    assert.equal(Object.isFrozen(object), true, `object ${ordinal + 1} frozen`);
    assert.equal(Object.getPrototypeOf(object), null, `object ${ordinal + 1} null prototype`);
    assert.deepEqual(
      Reflect.ownKeys(object),
      ["type", "name", "table", "sql"],
      `object ${ordinal + 1} key order`,
    );
    for (const key of ["type", "name", "table", "sql"] as const) {
      assert.deepEqual(
        Object.getOwnPropertyDescriptor(object, key),
        {
          value: object[key],
          writable: false,
          enumerable: true,
          configurable: false,
        },
        `object ${ordinal + 1} ${key} descriptor`,
      );
    }
    assert.equal(Buffer.byteLength(object.sql, "utf8"), byteLength);
    assert.equal(createHash("sha256").update(object.sql).digest("hex"), digest);
  }
});

test("cross-guard production imports and source export order are closed", () => {
  const sourcePath = fileURLToPath(
    new URL("./registry-operations-cross-guards-v12-schema.ts", import.meta.url),
  );
  const source = fs.readFileSync(sourcePath, "utf8");
  const importStart = source.indexOf(
    'import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";',
  );
  const firstExport = source.indexOf(
    "export interface RegistryOperationsCrossGuardsV12SchemaObject",
  );
  assert.notEqual(importStart, -1);
  assert.notEqual(firstExport, -1);
  assert.equal(source.slice(importStart, firstExport).trim(), EXPECTED_IMPORT_BLOCK);
  assert.equal(source.match(/^import /gmu)?.length, 2);
  assert.equal(source.includes("import("), false);
  assert.deepEqual(
    [...source.matchAll(
      /^export (?:interface|type|const|class|function) ([A-Za-z0-9_]+)/gmu,
    )].map((match) => match[1]),
    EXPECTED_SOURCE_EXPORTS,
  );
  assert.equal((source.match(/^export /gmu) ?? []).length, EXPECTED_SOURCE_EXPORTS.length);
});

test("cross-guard fragment executes exactly three raw statements and stops on raw error", () => {
  const calls: Array<{
    readonly sql: string;
    readonly bindings: PublicationBindings | undefined;
    readonly arity: number;
  }> = [];
  let queryOneCalls = 0;
  let queryAllCalls = 0;
  let savepointCalls = 0;
  const recorder: PublicationMutationSql = {
    execute(sql, bindings) {
      calls.push({ sql, bindings, arity: arguments.length });
    },
    queryOne<Row extends object>(): Row | undefined {
      queryOneCalls += 1;
      return undefined;
    },
    queryAll<Row extends object>(): readonly Row[] {
      queryAllCalls += 1;
      return [];
    },
    withSavepoint<Result>(): Result {
      savepointCalls += 1;
      return assert.fail("cross-guard installation must not request a savepoint");
    },
  };

  REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT.install(recorder);
  assert.deepEqual(
    calls.map(({ sql }) => sql),
    REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.map(({ sql }) => sql),
  );
  assert.equal(
    calls.every(({ bindings, arity }) => bindings === undefined && arity === 1),
    true,
  );
  assert.deepEqual(
    { queryOneCalls, queryAllCalls, savepointCalls },
    { queryOneCalls: 0, queryAllCalls: 0, savepointCalls: 0 },
  );

  for (let cut = 1; cut <= 3; cut += 1) {
    const injected = new Error(`injected-${cut}`);
    let attempts = 0;
    const failing: PublicationMutationSql = {
      execute() {
        attempts += 1;
        if (attempts === cut) throw injected;
      },
      queryOne<Row extends object>(): Row | undefined {
        return assert.fail("cross-guard installation queried after an execute failure");
      },
      queryAll<Row extends object>(): readonly Row[] {
        return assert.fail("cross-guard installation queried after an execute failure");
      },
      withSavepoint<Result>(): Result {
        return assert.fail("cross-guard installation requested a savepoint after failure");
      },
    };
    assert.throws(
      () => REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT.install(failing),
      (error: unknown) => error === injected,
    );
    assert.equal(attempts, cut);
  }
});

for (const [driverLabel, createDriver] of DRIVER_FACTORIES) {
  test(`${driverLabel}: cross guards install into the real 135-object parent graph`, () => {
    const driver = createDriver();
    try {
      driver.begin();
      installParents(driver);
      REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT.install(
        mutationFacade(driver),
      );
      assertRegistryOperationsCrossGuardsV12Schema(readFacade(driver));
      const installed = driver.queryAll<{
        readonly type: string;
        readonly name: string;
        readonly tbl_name: string;
        readonly sql: string;
      }>(`SELECT type, name, tbl_name, sql
FROM main.sqlite_schema
WHERE name IN (?, ?, ?)
ORDER BY rowid`, EXPECTED_OBJECTS.map(([name]) => name));
      assert.deepEqual(
        installed.map(({ type, name, tbl_name, sql }) => ({ type, name, tbl_name, sql })),
        REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_OBJECTS.map((object) => ({
          type: object.type,
          name: object.name,
          tbl_name: object.table,
          sql: object.sql,
        })),
      );
      assert.equal(
        driver.queryOne<{ readonly count: number }>(
          "SELECT COUNT(*) AS count FROM main.sqlite_schema WHERE sql IS NOT NULL",
        )?.count,
        138,
      );
      assert.deepEqual(driver.queryAll("PRAGMA foreign_key_check"), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  test(`${driverLabel}: every cross-guard pre/post cut rolls the publication back`, () => {
    for (const side of ["before", "after"] as const) {
      for (let cut = 1; cut <= 3; cut += 1) {
        const driver = createDriver();
        try {
          driver.execute(
            "CREATE TABLE caller_sentinel(id INTEGER PRIMARY KEY, value TEXT NOT NULL) STRICT",
          );
          driver.execute(
            "INSERT INTO caller_sentinel(id, value) VALUES (?, ?)",
            [1, "keep"],
          );
          driver.begin();
          installParents(driver);
          let ordinal = 0;
          const injected = new Error(`${side}-${cut}`);
          const hook = () => {
            ordinal += 1;
            if (ordinal === cut) throw injected;
          };
          assert.throws(
            () => REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT.install(
              mutationFacade(
                driver,
                side === "before" ? hook : () => {},
                side === "after" ? hook : () => {},
              ),
            ),
            (error: unknown) => error === injected,
          );
          assert.equal(ordinal, cut);
          assert.equal(driver.inTransaction, true);
          driver.rollback();
          assert.deepEqual(
            driver.queryAll<{ readonly name: string }>(
              "SELECT name FROM main.sqlite_schema WHERE sql IS NOT NULL ORDER BY name",
            ).map(({ name }) => name),
            ["caller_sentinel"],
          );
          const sentinel = driver.queryOne<{
            readonly id: number;
            readonly value: string;
          }>(
            "SELECT id, value FROM caller_sentinel",
          );
          assert.equal(sentinel?.id, 1);
          assert.equal(sentinel?.value, "keep");
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      }
    }
  });
}

for (const [driverLabel, createDriver] of DRIVER_FACTORIES) {
  test(`${driverLabel}: cross-guard assertion is local, exact, fail-closed, and read-only`, () => {
    const targetName = "platform_agent_config_versions_actor_audit_exact";
    const cases: readonly Readonly<{
      name: string;
      prepare?: (driver: Driver) => void;
      read?: (driver: Driver) => PublicationReadSql;
      rejects: boolean;
      message?: RegExp;
    }>[] = [
      { name: "baseline", rejects: false },
      {
        name: "unrelated-extra-is-outside-local-scope",
        prepare(driver) {
          driver.execute("CREATE TABLE unrelated_local_object(id INTEGER PRIMARY KEY) STRICT");
        },
        rejects: false,
      },
      {
        name: "missing",
        prepare(driver) {
          driver.execute("DROP TRIGGER platform_agent_asset_versions_actor_audit_exact");
        },
        rejects: true,
        message: /missing Registry operation cross guards/u,
      },
      {
        name: "temp-case-shadow",
        prepare(driver) {
          driver.execute(`CREATE TEMP TRIGGER PLATFORM_AGENT_CONFIG_VERSIONS_ACTOR_AUDIT_EXACT
BEFORE INSERT ON main.platform_agent_config_versions BEGIN SELECT 1; END`);
        },
        rejects: true,
        message: /TEMP schema shadows/u,
      },
      {
        name: "attachment",
        prepare(driver) {
          driver.execute("ATTACH ':memory:' AS plausible");
        },
        rejects: true,
        message: /require exactly main and temp schemas/u,
      },
      {
        name: "temp-database-list-shadow-cannot-hide-attachment",
        prepare(driver) {
          driver.execute("ATTACH ':memory:' AS plausible");
          driver.execute(
            "CREATE TEMP TABLE pragma_database_list(seq INTEGER, name TEXT, file TEXT) STRICT",
          );
        },
        rejects: true,
        message: /require exactly main and temp schemas/u,
      },
      {
        name: "main-database-list-shadow",
        prepare(driver) {
          driver.execute(
            "CREATE TABLE main.PrAgMa_DaTaBaSe_LiSt(value INTEGER) STRICT",
          );
        },
        rejects: true,
        message: /main schema shadows the database-list authority/u,
      },
      {
        name: "case-variant",
        read(driver) {
          return readWithMainSchemaMutation(driver, targetName, (row) => ({
            ...row,
            name: targetName.toUpperCase(),
          }));
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
      {
        name: "duplicate",
        read(driver) {
          return readWithMainSchemaTransform(driver, (rows) => {
            const target = rows.find((row) => row.name === targetName);
            assert.notEqual(target, undefined);
            return [...rows, { ...target! }];
          });
        },
        rejects: true,
        message: /unexpected or duplicate/u,
      },
      {
        name: "wrong-type",
        read(driver) {
          return readWithMainSchemaMutation(driver, targetName, (row) => ({
            ...row,
            type: "view",
          }));
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
      {
        name: "non-text-projection",
        read(driver) {
          return readWithMainSchemaMutation(driver, targetName, (row) => ({
            ...row,
            sql: 1,
          }));
        },
        rejects: true,
        message: /non-TEXT projection/u,
      },
      {
        name: "wrong-target",
        read(driver) {
          return readWithMainSchemaMutation(driver, targetName, (row) => ({
            ...row,
            tbl_name: "platform_agent_asset_versions",
          }));
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
      {
        name: "wrong-sql",
        read(driver) {
          return readWithMainSchemaMutation(driver, targetName, (row) => {
            const original = String(row.sql);
            const changed = original.replace("BEFORE INSERT", "AFTER INSERT");
            assert.notEqual(changed, original);
            return { ...row, sql: changed };
          });
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
    ];

    const observed = new Set<string>();
    for (const testCase of cases) {
      const cell = `${driverLabel}:${testCase.name}`;
      const driver = createDriver();
      try {
        driver.begin();
        installParents(driver);
        REGISTRY_OPERATIONS_CROSS_GUARDS_V12_SCHEMA_FRAGMENT.install(
          mutationFacade(driver),
        );
        testCase.prepare?.(driver);
        const before = assertionSnapshot(driver);
        const read = testCase.read?.(driver) ?? readFacade(driver);
        if (testCase.rejects) {
          assert.throws(
            () => assertRegistryOperationsCrossGuardsV12Schema(read),
            (error: unknown) =>
              error instanceof RegistryOperationsCrossGuardsV12SchemaError &&
              (testCase.message?.test(error.message) ?? true),
            cell,
          );
        } else {
          assert.doesNotThrow(
            () => assertRegistryOperationsCrossGuardsV12Schema(read),
            cell,
          );
        }
        assert.deepEqual(
          assertionSnapshot(driver),
          before,
          `${cell}: assertion must perform zero mutation`,
        );
        observed.add(cell);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    }
    assert.equal(observed.size, cases.length);
  });
}
