import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import {
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT,
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS,
} from "./control-plane-publication-catalog-v12.ts";
import type { PublicationMutationSql } from "./control-plane-publication-kernel.ts";

function configuredDatabase(): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(
    "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; " +
      "PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; " +
      "PRAGMA trusted_schema = OFF;",
  );
  return database;
}

function installCatalog(
  database: DatabaseSync,
  afterExecute: () => void = () => {},
): void {
  const facade: PublicationMutationSql = {
    execute(sql: string): void {
      assert.equal(database.isTransaction, true, "catalog DDL must remain in the caller's outer transaction");
      database.prepare(sql).run();
      assert.equal(database.isTransaction, true, "catalog DDL may not end the caller's outer transaction");
      afterExecute();
    },
    queryOne<Row extends object>(): Row | undefined {
      assert.fail("the catalog fragment must not read publication state");
    },
    queryAll<Row extends object>(): readonly Row[] {
      assert.fail("the catalog fragment must not read publication state");
    },
    withSavepoint<Result>(): Result {
      assert.fail("the catalog fragment must leave savepoint ownership to the publisher");
    },
  };
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT.install(facade);
}

function binaryCompare(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

test("global publication catalog installs four exact compile-time objects inside one outer transaction", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCatalog(database);
    const actual = database.prepare(
      `SELECT type, name, tbl_name, sql
         FROM sqlite_schema
        WHERE sql IS NOT NULL
        ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    ).all() as Array<{
      readonly type: string;
      readonly name: string;
      readonly tbl_name: string;
      readonly sql: string;
    }>;
    const expected = [...CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS]
      .sort((left, right) => binaryCompare(left.type, right.type) || binaryCompare(left.name, right.name));
    assert.equal(actual.length, expected.length);
    assert.deepEqual(
      actual.map((object) => ({
        type: object.type,
        name: object.name,
        table: object.tbl_name,
        sql: normalizeSqlStructure(object.sql),
      })),
      expected.map((object) => ({
        type: object.type,
        name: object.name,
        table: object.table,
        sql: normalizeSqlStructure(object.sql),
      })),
    );
    assert.equal(
      database.prepare("SELECT COUNT(*) AS count FROM platform_schema_migrations").get()!.count,
      0,
      "installing the global catalog must not publish either component marker",
    );
    assert.throws(
      () => database.prepare("SELECT rowid FROM platform_schema_migrations").all(),
      /no such column: rowid/iu,
      "the global component key must be the physical key; a replacement rowid is forbidden",
    );
    assert.equal(database.isTransaction, true);
    database.exec("ROLLBACK");
    assert.deepEqual(
      database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(),
      [],
    );
  } finally {
    database.close();
  }
});

test("caller rollback removes every partially installed catalog prefix", () => {
  for (let failAfter = 1; failAfter <= CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS.length; failAfter += 1) {
    const database = configuredDatabase();
    try {
      database.exec("BEGIN IMMEDIATE");
      let executed = 0;
      assert.throws(
        () => installCatalog(database, () => {
          executed += 1;
          if (executed === failAfter) {
            throw new Error(`injected catalog failure after object ${failAfter}`);
          }
        }),
        /injected catalog failure/iu,
      );
      assert.equal(database.isTransaction, true);
      database.exec("ROLLBACK");
      assert.deepEqual(
        database.prepare("SELECT name FROM sqlite_schema WHERE sql IS NOT NULL").all(),
        [],
      );
    } finally {
      database.close();
    }
  }
});

test("catalog represents exactly the Registry-v7 and authority-v12 marker pair", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCatalog(database);
    const insert = database.prepare(
      `INSERT INTO platform_schema_migrations(component, version, applied_at_ms)
       VALUES (?, ?, ?)`,
    );
    insert.run("registry", 7, 100);
    assert.deepEqual(
      (database.prepare(
        "SELECT component, version, applied_at_ms FROM platform_schema_migrations ORDER BY component",
      ).all() as Array<Record<string, unknown>>).map((row) => ({ ...row })),
      [{ component: "registry", version: 7, applied_at_ms: 100 }],
    );
    insert.run("route-turn-authority", 12, 101);
    assert.deepEqual(
      (database.prepare(
        "SELECT component, version, applied_at_ms FROM platform_schema_migrations ORDER BY component",
      ).all() as Array<Record<string, unknown>>).map((row) => ({ ...row })),
      [
        { component: "registry", version: 7, applied_at_ms: 100 },
        { component: "route-turn-authority", version: 12, applied_at_ms: 101 },
      ],
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("catalog rejects unknown, historical, malformed-time, and duplicate markers", async (t) => {
  const cases = [
    ["registry", 6, 0],
    ["registry", 8, 0],
    ["route-turn-authority", 11, 0],
    ["route-turn-authority", 13, 0],
    ["unknown", 1, 0],
    ["registry\0suffix", 7, 0],
    ["registry", 7, -1],
    ["registry", 7, 1.5],
  ] as const;
  for (const [component, version, appliedAtMs] of cases) {
    await t.test(`${component}:${version}:${appliedAtMs}`, () => {
      const database = configuredDatabase();
      try {
        database.exec("BEGIN IMMEDIATE");
        installCatalog(database);
        assert.throws(
          () => database.prepare(
            `INSERT INTO platform_schema_migrations(component, version, applied_at_ms)
             VALUES (?, ?, ?)`,
          ).run(component, version, appliedAtMs),
          /constraint failed|cannot store REAL value in INTEGER column/iu,
        );
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }

  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCatalog(database);
    database.prepare(
      `INSERT INTO platform_schema_migrations(component, version, applied_at_ms)
       VALUES ('registry', 7, 0)`,
    ).run();
    assert.throws(
      () => database.prepare(
        `INSERT OR REPLACE INTO platform_schema_migrations(component, version, applied_at_ms)
         VALUES ('registry', 7, 1)`,
      ).run(),
      /cannot be replaced/iu,
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("published markers cannot be updated, deleted, or replaced", () => {
  const database = configuredDatabase();
  try {
    database.exec("BEGIN IMMEDIATE");
    installCatalog(database);
    database.prepare(
      `INSERT INTO platform_schema_migrations(component, version, applied_at_ms)
       VALUES ('registry', 7, 0)`,
    ).run();
    assert.throws(
      () => database.exec(
        "UPDATE platform_schema_migrations SET applied_at_ms = 1 WHERE component = 'registry'",
      ),
      /immutable/iu,
    );
    assert.throws(
      () => database.exec(
        "DELETE FROM platform_schema_migrations WHERE component = 'registry'",
      ),
      /retained/iu,
    );
    assert.throws(
      () => database.exec(
        `INSERT OR REPLACE INTO platform_schema_migrations(component, version, applied_at_ms)
         VALUES ('registry', 7, 1)`,
      ),
      /cannot be replaced/iu,
    );
    assert.deepEqual(
      (database.prepare(
        "SELECT component, version, applied_at_ms FROM platform_schema_migrations",
      ).all() as Array<Record<string, unknown>>).map((row) => ({ ...row })),
      [{ component: "registry", version: 7, applied_at_ms: 0 }],
    );
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("catalog is globally owned and contains no registry self-fingerprint", () => {
  assert.equal(
    CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT.name,
    "control-plane-publication-catalog-v12",
  );
  assert.equal(
    JSON.stringify(CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS).includes("registry_schema_fingerprint"),
    false,
  );
  assert.equal(Object.isFrozen(CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS), true);
  for (const object of CONTROL_PLANE_PUBLICATION_CATALOG_V12_OBJECTS) {
    assert.equal(Object.isFrozen(object), true);
  }
});
