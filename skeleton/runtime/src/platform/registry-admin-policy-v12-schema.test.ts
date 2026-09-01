import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import { fileURLToPath } from "node:url";

import BetterSqlite3 from "better-sqlite3";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationBindings,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import type {
  RegistryActorAuditActionV12,
  RegistryActorFactActionV12,
  RegistryActorFactKindV12,
  RegistryAdminPolicyV12ObjectInventory,
  RegistryAdminPolicyV12SchemaObject,
  RegistryAssertionActionV12,
  RegistryConsumableAssertionActionV12,
} from "./registry-admin-policy-v12-schema.ts";
import * as schemaModule from "./registry-admin-policy-v12-schema.ts";

const {
  assertRegistryAdminPolicyV12Schema,
  REGISTRY_ACTOR_AUDIT_ACTIONS_V12,
  REGISTRY_ACTOR_FACT_ACTIONS_V12,
  REGISTRY_ACTOR_FACT_KINDS_V12,
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT,
  REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS,
  REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12,
  REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12,
  RegistryAdminPolicyV12SchemaError,
} = schemaModule;

const EXPECTED_SOURCE_SHA256 =
  "36cc6de3fff6fce78b0020674c5e9e0c2c5cf718b813c306a98bc5515d80b07f";

const EXPECTED_IMPORT_BLOCK = `import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";`;

const EXPECTED_EXPORTS = [
  "REGISTRY_ACTOR_AUDIT_ACTIONS_V12",
  "REGISTRY_ACTOR_FACT_ACTIONS_V12",
  "REGISTRY_ACTOR_FACT_KINDS_V12",
  "REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT",
  "REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS",
  "REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12",
  "REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12",
  "RegistryAdminPolicyV12SchemaError",
  "assertRegistryAdminPolicyV12Schema",
] as const;

type SchemaTypeSurface = Readonly<{
  schemaObject: RegistryAdminPolicyV12SchemaObject;
  inventory: RegistryAdminPolicyV12ObjectInventory;
  actorFactAction: RegistryActorFactActionV12;
  consumableAction: RegistryConsumableAssertionActionV12;
  assertionAction: RegistryAssertionActionV12;
  actorFactKind: RegistryActorFactKindV12;
  auditAction: RegistryActorAuditActionV12;
}>;

const SCHEMA_TYPE_SURFACE_COMPILES: SchemaTypeSurface | undefined = undefined;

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
  commit(): void;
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
    get inTransaction() {
      return database.isTransaction;
    },
    execute(sql, bindings = []) {
      database.prepare(sql).run(...bindings);
    },
    queryOne<Row extends object>(sql: string, bindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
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

function betterDriver(): Driver {
  const database = new BetterSqlite3(":memory:");
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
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
    queryOne<Row extends object>(sql: string, bindings = []) {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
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

interface MutationHooks {
  readonly beforeExecute?: (sql: string) => void;
  readonly afterExecute?: (sql: string) => void;
}

function mutationFacade(driver: Driver, hooks: MutationHooks = {}): PublicationMutationSql {
  return {
    execute(sql, bindings = []) {
      assert.equal(driver.inTransaction, true, `${driver.label}: caller owns transaction`);
      hooks.beforeExecute?.(sql);
      driver.execute(sql, bindings);
      assert.equal(driver.inTransaction, true, `${driver.label}: fragment kept transaction open`);
      hooks.afterExecute?.(sql);
    },
    queryOne<Row extends object>(sql: string, bindings = []) {
      return driver.queryOne<Row>(sql, bindings);
    },
    queryAll<Row extends object>(sql: string, bindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("Registry/Admin schema installation must not request a savepoint");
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

function readWithMainSchemaMutation(
  driver: Driver,
  targetName: string,
  mutate: (row: SchemaProjectionRow) => SchemaProjectionRow,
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
      return rows.map((row) =>
        row.name === targetName ? mutate(row) : row,
      ) as unknown as readonly Row[];
    },
  };
}

function seedCallerSentinel(driver: Driver): void {
  driver.execute(
    "CREATE TABLE caller_sentinel (id INTEGER PRIMARY KEY, value TEXT NOT NULL) STRICT",
  );
  driver.execute("INSERT INTO caller_sentinel (id, value) VALUES (?, ?)", [1, "keep"]);
}

function assertCallerSentinelPreserved(driver: Driver, cell: string): void {
  const row = driver.queryOne<{ readonly id: number; readonly value: string }>(
    "SELECT id, value FROM caller_sentinel",
  );
  assert.notEqual(row, undefined, cell);
  assert.equal(row?.id, 1, cell);
  assert.equal(row?.value, "keep", cell);
}

const DRIVER_FACTORIES = [
  ["node:sqlite", nodeDriver],
  ["better-sqlite3", betterDriver],
] as const;

test("R schema source and public surface are byte-frozen", () => {
  assert.deepEqual(Object.keys(schemaModule).sort(), [...EXPECTED_EXPORTS].sort());
  assert.equal(SCHEMA_TYPE_SURFACE_COMPILES, undefined);
  const sourcePath = fileURLToPath(
    new URL("./registry-admin-policy-v12-schema.ts", import.meta.url),
  );
  const source = fs.readFileSync(sourcePath);
  const sourceText = source.toString("utf8");
  const digest = createHash("sha256").update(source).digest("hex");
  assert.equal(digest, EXPECTED_SOURCE_SHA256);
  const importStart = sourceText.indexOf(
    'import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";',
  );
  const firstExport = sourceText.indexOf("export interface RegistryAdminPolicyV12SchemaObject");
  assert.notEqual(importStart, -1);
  assert.notEqual(firstExport, -1);
  assert.equal(sourceText.slice(importStart, firstExport).trim(), EXPECTED_IMPORT_BLOCK);
  assert.equal(sourceText.match(/^import /gmu)?.length, 2);
  assert.equal(sourceText.includes("import("), false);
});

test("R schema owns the exact 17/1/71 ordered local inventory", () => {
  assert.equal(REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.length, 89);
  assert.deepEqual(
    REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.reduce(
      (counts, object) => ({ ...counts, [object.type]: counts[object.type] + 1 }),
      { table: 0, index: 0, trigger: 0 },
    ),
    { table: 17, index: 1, trigger: 71 },
  );
  assert.equal(
    REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS[0]?.name,
    "web_registry_request_key_profiles",
  );
  assert.equal(
    REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.at(-1)?.name,
    "web_session_bindings_session_authority_complete",
  );
  assert.equal(new Set(REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map(({ name }) => name)).size, 89);
});

test("R schema records and public values have the exact frozen shapes", () => {
  assert.equal(Object.isFrozen(REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS), true);
  for (const [ordinal, object] of REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.entries()) {
    assert.equal(Object.isFrozen(object), true, `object ${ordinal + 1} frozen`);
    assert.equal(Object.getPrototypeOf(object), null, `object ${ordinal + 1} null prototype`);
    assert.deepEqual(
      Reflect.ownKeys(object),
      ["type", "name", "table", "sql"],
      `object ${ordinal + 1} key order`,
    );
    for (const key of ["type", "name", "table", "sql"] as const) {
      const descriptor = Object.getOwnPropertyDescriptor(object, key);
      assert.notEqual(descriptor, undefined, `object ${ordinal + 1} ${key} descriptor`);
      assert.equal(descriptor?.enumerable, true);
      assert.equal(descriptor?.configurable, false);
      assert.equal(descriptor !== undefined && "writable" in descriptor, true);
      if (descriptor !== undefined && "writable" in descriptor) {
        assert.equal(descriptor.writable, false);
        assert.equal(descriptor.value, object[key]);
      }
    }
  }

  assert.equal(Object.isFrozen(REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT), true);
  assert.deepEqual(Reflect.ownKeys(REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT), ["name", "install"]);
  assert.equal(REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT.name, "registry-admin-policy-v12-schema");
  for (const values of [
    REGISTRY_ACTOR_FACT_ACTIONS_V12,
    REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12,
    REGISTRY_ACTOR_FACT_KINDS_V12,
    REGISTRY_ACTOR_AUDIT_ACTIONS_V12,
  ]) {
    assert.equal(Object.isFrozen(values), true);
  }

  assert.equal(RegistryAdminPolicyV12SchemaError.length, 1);
  const error = new RegistryAdminPolicyV12SchemaError("test");
  assert.equal(error.name, "RegistryAdminPolicyV12SchemaError");
  assert.equal("code" in error, false);
  assert.equal("detail" in error, false);
});

test("R schema fragment executes exactly the manifest and stops at the first error", () => {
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
      return assert.fail("Registry/Admin schema installation must not request a savepoint");
    },
  };

  REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT.install(recorder);
  assert.equal(calls.length, 89);
  assert.deepEqual(
    calls.map(({ sql }) => sql),
    REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map(({ sql }) => sql),
  );
  assert.equal(calls.every(({ bindings, arity }) => bindings === undefined && arity === 1), true);
  assert.deepEqual({ queryOneCalls, queryAllCalls, savepointCalls }, {
    queryOneCalls: 0,
    queryAllCalls: 0,
    savepointCalls: 0,
  });

  const injected = new Error("injected-first-error");
  let attempted = 0;
  const failing: PublicationMutationSql = {
    execute() {
      attempted += 1;
      if (attempted === 37) throw injected;
    },
    queryOne<Row extends object>(): Row | undefined {
      return assert.fail("installation queried after an execute failure");
    },
    queryAll<Row extends object>(): readonly Row[] {
      return assert.fail("installation queried after an execute failure");
    },
    withSavepoint<Result>(): Result {
      return assert.fail("installation requested a savepoint after an execute failure");
    },
  };
  assert.throws(
    () => REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT.install(failing),
    (error: unknown) => error === injected,
  );
  assert.equal(attempted, 37);
});

test("R schema freezes the accepted action partitions", () => {
  const actorFactActions = [
    "AGENT_ADMIN_GRANT_MANAGE",
    "AGENT_CREATE",
    "ASSET_PUBLISH",
    "CONFIG_PUBLISH",
    "CONVERSATION_MANAGE",
    "INTERACTION_POLICY_MANAGE",
    "ORG_ADMIN_GRANT_MANAGE",
    "SESSION_CREATE",
  ] as const;
  const consumableActions = [
    "SESSION_MESSAGE",
    "SESSION_RESUME",
    "SESSION_TREE_NAVIGATION",
  ] as const;
  assert.deepEqual(REGISTRY_ACTOR_FACT_ACTIONS_V12, actorFactActions);
  assert.deepEqual(REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12, consumableActions);
  assert.equal(REGISTRY_ACTOR_FACT_KINDS_V12.length, 9);
  assert.equal(REGISTRY_ACTOR_AUDIT_ACTIONS_V12.length, 9);

  const encodeU32 = (value: number): Buffer => {
    const encoded = Buffer.alloc(4);
    encoded.writeUInt32BE(value);
    return encoded;
  };
  const encodeStrings = (values: readonly string[]): readonly Buffer[] => [
    encodeU32(values.length),
    ...values.flatMap((value) => {
      const encoded = Buffer.from(value, "utf8");
      return [encodeU32(encoded.length), encoded];
    }),
  ];
  const preimage = Buffer.concat([
    Buffer.from("agent-platform/final-v12/assertion-action-partition/v1", "ascii"),
    Buffer.from([0]),
    ...encodeStrings(actorFactActions),
    ...encodeStrings(consumableActions),
  ]);
  assert.equal(preimage.length, 302);
  assert.equal(
    createHash("sha256").update(preimage).digest("hex"),
    "2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046",
  );
  assert.equal(
    REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12,
    createHash("sha256").update(preimage).digest("hex"),
  );
});

for (const [driverLabel, createDriver] of DRIVER_FACTORIES) {
  test(`${driverLabel}: R schema installs, asserts, and preserves exact SQL`, () => {
    const driver = createDriver();
    try {
      driver.begin();
      REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
      assertRegistryAdminPolicyV12Schema(readFacade(driver));
      const installed = driver.queryAll<{
        readonly type: string;
        readonly name: string;
        readonly tbl_name: string;
        readonly sql: string;
      }>(`SELECT type, name, tbl_name, sql
FROM main.sqlite_schema
WHERE sql IS NOT NULL
ORDER BY rowid`);
      assert.deepEqual(
        installed.map(({ type, name, tbl_name, sql }) => ({
          type,
          name,
          tbl_name,
          sql,
        })),
        REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map((object) => ({
          type: object.type,
          name: object.name,
          tbl_name: object.table,
          sql: object.sql,
        })),
      );
      driver.commit();
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });
}

for (const [driverLabel, createDriver] of DRIVER_FACTORIES) {
  test(`${driverLabel}: every before/after R installation cut preserves caller state`, () => {
    const expectedCells = new Set<string>();
    const observedCells = new Set<string>();
    for (const phase of ["before", "after"] as const) {
      for (let cut = 1; cut <= 89; cut += 1) {
        const cell = `${driverLabel}:${phase}:${cut}`;
        expectedCells.add(cell);
        const driver = createDriver();
        try {
          seedCallerSentinel(driver);
          driver.begin();
          let ordinal = 0;
          const injected = new Error(`injected-${phase}-${cut}`);
          assert.throws(
            () =>
              REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT.install(
                mutationFacade(driver, {
                  beforeExecute() {
                    ordinal += 1;
                    if (phase === "before" && ordinal === cut) throw injected;
                  },
                  afterExecute() {
                    if (phase === "after" && ordinal === cut) throw injected;
                  },
                }),
              ),
            (error: unknown) => error === injected,
            cell,
          );
          assert.equal(ordinal, cut, cell);
          assert.equal(driver.inTransaction, true, cell);
          driver.rollback();
          const remaining = driver.queryOne<{ readonly count: number }>(
            `SELECT COUNT(*) AS count
FROM main.sqlite_schema
WHERE sql IS NOT NULL
  AND name <> 'caller_sentinel'`,
          );
          assert.equal(remaining?.count, 0, cell);
          assertCallerSentinelPreserved(driver, cell);
          observedCells.add(cell);
        } finally {
          if (driver.inTransaction) driver.rollback();
          driver.close();
        }
      }
    }
    assert.deepEqual([...observedCells], [...expectedCells]);
    assert.equal(observedCells.size, 178);
  });
}

for (const [driverLabel, createDriver] of DRIVER_FACTORIES) {
  test(`${driverLabel}: R schema assertion scope and fail-closed matrix`, () => {
    const cases: readonly Readonly<{
      name: string;
      prepare?: (driver: Driver) => void;
      read?: (driver: Driver) => PublicationReadSql;
      rejects: boolean;
      message?: RegExp;
    }>[] = [
      { name: "baseline", rejects: false },
      {
        name: "missing",
        prepare(driver) {
          driver.execute("DROP TRIGGER web_session_bindings_session_authority_complete");
        },
        rejects: true,
        message: /missing Registry\/Admin objects/u,
      },
      {
        name: "temp-shadow",
        prepare(driver) {
          driver.execute("CREATE TEMP TABLE WEB_REGISTRY_REQUEST_KEY_PROFILES (value INTEGER) STRICT");
        },
        rejects: true,
        message: /TEMP schema shadows/u,
      },
      {
        name: "unrelated-temp-trigger-is-outside-local-scope",
        prepare(driver) {
          driver.execute(
            "CREATE TEMP TABLE r_unrelated_temp_table (value INTEGER) STRICT",
          );
          driver.execute(`CREATE TEMP TRIGGER r_unrelated_temp_trigger
BEFORE INSERT ON r_unrelated_temp_table
BEGIN
  SELECT 1;
END`);
        },
        rejects: false,
      },
      {
        name: "temp-trigger-on-owned-main-table",
        prepare(driver) {
          driver.execute(`CREATE TEMP TRIGGER r_test_temp_actor_assertions_ignore
BEFORE INSERT ON platform_actor_assertions
BEGIN
  SELECT RAISE(IGNORE);
END`);
        },
        rejects: true,
        message: /TEMP schema shadows/u,
      },
      {
        name: "temp-trigger-on-case-varied-owned-main-table",
        prepare(driver) {
          driver.execute(`CREATE TEMP TRIGGER r_test_temp_case_variant
BEFORE INSERT ON PLATFORM_ACTOR_ASSERTIONS
BEGIN
  SELECT 1;
END`);
        },
        rejects: true,
        message: /TEMP schema shadows/u,
      },
      {
        name: "main-trigger-on-owned-table",
        prepare(driver) {
          driver.execute(`CREATE TRIGGER r_test_main_actor_assertions_ignore
BEFORE INSERT ON platform_actor_assertions
BEGIN
  SELECT RAISE(IGNORE);
END`);
        },
        rejects: true,
        message: /unexpected or duplicate Registry\/Admin object/u,
      },
      {
        name: "attachment",
        prepare(driver) {
          driver.execute("ATTACH ':memory:' AS plausible");
        },
        rejects: true,
        message: /requires exactly main and temp schemas/u,
      },
      {
        name: "main-pragma-shadow",
        prepare(driver) {
          driver.execute("CREATE TABLE PrAgMa_DaTaBaSe_LiSt (value INTEGER) STRICT");
        },
        rejects: true,
        message: /main schema shadows the database-list authority/u,
      },
      {
        name: "case-variant",
        read(driver) {
          return readWithMainSchemaMutation(
            driver,
            "web_registry_request_key_profiles",
            (row) => ({ ...row, name: "WEB_REGISTRY_REQUEST_KEY_PROFILES" }),
          );
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
      {
        name: "wrong-type",
        read(driver) {
          return readWithMainSchemaMutation(
            driver,
            "web_registry_request_key_profiles",
            (row) => ({ ...row, type: "view" }),
          );
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
      {
        name: "non-text-type",
        read(driver) {
          return readWithMainSchemaMutation(
            driver,
            "web_registry_request_key_profiles",
            (row) => ({ ...row, type: 1 }),
          );
        },
        rejects: true,
        message: /non-TEXT projection/u,
      },
      {
        name: "wrong-target",
        read(driver) {
          return readWithMainSchemaMutation(
            driver,
            "web_session_bindings_retained",
            (row) => ({ ...row, tbl_name: "wrong_target" }),
          );
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
      {
        name: "wrong-sql",
        read(driver) {
          return readWithMainSchemaMutation(
            driver,
            "web_registry_request_key_profiles",
            (row) => ({
              ...row,
              sql: String(row.sql).replace(") STRICT, WITHOUT ROWID", ") STRICT"),
            }),
          );
        },
        rejects: true,
        message: /differs from the manifest/u,
      },
      {
        name: "named-check-raw-bytes",
        read(driver) {
          return readWithMainSchemaMutation(driver, "platform_actor_assertions", (row) => {
            const original = String(row.sql);
            const changed = original.replace(
              "    (action = 'AGENT_CREATE' AND authorization_plane",
              "    (action  = 'AGENT_CREATE' AND authorization_plane",
            );
            assert.notEqual(changed, original);
            assert.equal(normalizeSqlStructure(changed), normalizeSqlStructure(original));
            return { ...row, sql: changed };
          });
        },
        rejects: true,
        message: /named CHECK bytes differ/u,
      },
      {
        name: "unrelated-extra-is-outside-local-scope",
        prepare(driver) {
          driver.execute("CREATE TABLE unrelated_r_test (value INTEGER) STRICT");
        },
        rejects: false,
      },
    ];

    const observed = new Set<string>();
    for (const testCase of cases) {
      const cell = `${driverLabel}:${testCase.name}`;
      const driver = createDriver();
      try {
        driver.begin();
        REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
        testCase.prepare?.(driver);
        const before = driver.queryOne<{ readonly count: number }>(
          "SELECT total_changes() AS count",
        )?.count;
        const read = testCase.read?.(driver) ?? readFacade(driver);
        if (testCase.rejects) {
          assert.throws(
            () => assertRegistryAdminPolicyV12Schema(read),
            (error: unknown) =>
              error instanceof RegistryAdminPolicyV12SchemaError &&
              (testCase.message?.test(error.message) ?? true),
            cell,
          );
        } else {
          assert.doesNotThrow(() => assertRegistryAdminPolicyV12Schema(read), cell);
        }
        const after = driver.queryOne<{ readonly count: number }>(
          "SELECT total_changes() AS count",
        )?.count;
        assert.equal(after, before, `${cell}: assertion must perform zero DML`);
        observed.add(cell);
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    }
    assert.equal(observed.size, cases.length);
  });
}
