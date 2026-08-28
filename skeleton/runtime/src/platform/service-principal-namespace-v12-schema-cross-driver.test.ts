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
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT,
} from "./control-plane-publication-catalog-v12.ts";
import {
  assertServicePrincipalNamespaceV12Schema,
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT,
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS,
} from "./service-principal-namespace-v12-schema.ts";

interface Driver {
  readonly label: string;
  readonly inTransaction: boolean;
  execute(sql: string, bindings?: PublicationBindings): void;
  executeScript(sql: string): void;
  queryAll<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): readonly Row[];
  begin(): void;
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
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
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
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return database.prepare(sql).all(...bindings) as Row[];
    },
    begin() {
      database.exec("BEGIN IMMEDIATE");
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
      return driver.queryAll<Row>(sql, bindings)[0];
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
    withSavepoint<Result>(): Result {
      assert.fail("service-principal namespace fragment must not request a savepoint");
    },
  };
}

function readFacade(driver: Driver): PublicationReadSql {
  return {
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings)[0];
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []) {
      return driver.queryAll<Row>(sql, bindings);
    },
  };
}

function beginInstalled(driver: Driver): void {
  driver.begin();
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT.install(mutationFacade(driver));
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT.install(mutationFacade(driver));
}

function insertPrincipal(driver: Driver, id = "runtime-service"): void {
  driver.execute(
    "INSERT INTO platform_service_principals(service_principal_id) VALUES (?)",
    [id],
  );
}

function insertRegistryMarker(driver: Driver): void {
  driver.execute(`INSERT INTO platform_schema_migrations(
    component, version, applied_at_ms
  ) VALUES ('registry', 7, 0)`);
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

function schemaBytes(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT
    type, name, tbl_name, hex(sql) AS sql_hex
  FROM sqlite_schema
  WHERE sql IS NOT NULL
    AND (
      name COLLATE NOCASE IN (
        'platform_service_principals',
        'platform_service_principals_no_replace',
        'platform_service_principals_immutable',
        'platform_service_principals_retained'
      )
      OR tbl_name COLLATE NOCASE IS 'platform_service_principals' COLLATE NOCASE
    )
  ORDER BY type COLLATE BINARY, name COLLATE BINARY`)
    .map((row) => ({ ...row }));
}

function manifestBytes(): readonly Record<string, unknown>[] {
  return [...SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS]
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

function principalBytes(driver: Driver): readonly Record<string, unknown>[] {
  return driver.queryAll<Record<string, unknown>>(`SELECT
    typeof(service_principal_id) AS storage_type,
    hex(CAST(service_principal_id AS BLOB)) AS id_hex
  FROM platform_service_principals
  ORDER BY service_principal_id COLLATE BINARY`)
    .map((row) => ({ ...row }));
}

test("both SQLite drivers install identical exact four-object bytes after the catalog and roll them back", () => {
  const drivers = DRIVER_FACTORIES.map(([, configure]) => configure());
  try {
    const snapshots: Array<readonly Record<string, unknown>[]> = [];
    for (const driver of drivers) {
      beginInstalled(driver);
      assertServicePrincipalNamespaceV12Schema(readFacade(driver));
      const snapshot = schemaBytes(driver);
      assert.deepEqual(snapshot, manifestBytes());
      snapshots.push(snapshot);
      driver.rollback();
      assert.deepEqual(schemaBytes(driver), []);
    }
    assert.deepEqual(snapshots[0], snapshots[1]);
  } finally {
    for (const driver of drivers) {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  }
});

for (const [label, configure] of DRIVER_FACTORIES) {
  test(`${label} enforces byte bounds and exposes malformed UTF-8 as a future-codec boundary`, () => {
    const valid = configure();
    try {
      beginInstalled(valid);
      insertPrincipal(valid, "é".repeat(512));
      assert.equal(
        valid.queryAll<{ readonly byte_length: number }>(`SELECT
          length(CAST(service_principal_id AS BLOB)) AS byte_length
        FROM platform_service_principals`)[0]?.byte_length,
        1024,
      );
    } finally {
      if (valid.inTransaction) valid.rollback();
      valid.close();
    }

    for (const [name, sql] of [
      ["empty", "VALUES ('')"],
      ["too long", `VALUES ('${"x".repeat(1025)}')`],
      ["NUL", "VALUES ('before' || char(0) || 'after')"],
      ["BLOB", "VALUES (X'78')"],
      ["NULL", "VALUES (NULL)"],
    ] as const) {
      const invalid = configure();
      try {
        beginInstalled(invalid);
        const failure = captureFailure(() => invalid.executeScript(
          `INSERT INTO platform_service_principals(service_principal_id) ${sql}`,
        ));
        assert.match(failure.message, /constraint failed|cannot store BLOB/iu, name);
        assert.deepEqual(principalBytes(invalid), [], name);
      } finally {
        if (invalid.inTransaction) invalid.rollback();
        invalid.close();
      }
    }

    const malformed = configure();
    try {
      beginInstalled(malformed);
      malformed.executeScript(`INSERT INTO platform_service_principals(service_principal_id)
        VALUES (CAST(X'80' AS TEXT))`);
      assert.deepEqual(principalBytes(malformed), [
        { storage_type: "text", id_hex: "80" },
      ]);
    } finally {
      if (malformed.inTransaction) malformed.rollback();
      malformed.close();
    }
  });

  test(`${label} rejects a marker-first insertion into an empty namespace`, () => {
    const driver = configure();
    try {
      beginInstalled(driver);
      insertRegistryMarker(driver);
      const failure = captureFailure(() => insertPrincipal(driver));
      assert.match(failure.message, /sealed or already populated/iu);
      assert.deepEqual(principalBytes(driver), []);
    } finally {
      if (driver.inTransaction) driver.rollback();
      driver.close();
    }
  });

  for (const recursiveTriggers of [true, false]) {
    test(`${label} rejects populated-namespace insertion conflicts before the marker with recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`, () => {
      const emptyBatch = configure(recursiveTriggers);
      try {
        beginInstalled(emptyBatch);
        for (const sql of [
          "INSERT INTO platform_service_principals VALUES ('service-a'), ('service-b')",
          "INSERT OR IGNORE INTO platform_service_principals VALUES ('service-a'), ('service-b')",
          "REPLACE INTO platform_service_principals VALUES ('service-a'), ('service-b')",
          `INSERT INTO platform_service_principals
           SELECT value FROM (
             SELECT 'service-a' AS value UNION ALL SELECT 'service-b'
           )`,
        ]) {
          const failure = captureFailure(() => emptyBatch.executeScript(sql));
          assert.match(failure.message, /sealed or already populated/iu);
          assert.deepEqual(principalBytes(emptyBatch), []);
        }
      } finally {
        if (emptyBatch.inTransaction) emptyBatch.rollback();
        emptyBatch.close();
      }

      const driver = configure(recursiveTriggers);
      try {
        beginInstalled(driver);
        insertPrincipal(driver);
        const before = principalBytes(driver);
        const attacks = [
          "INSERT INTO platform_service_principals VALUES ('admin-service')",
          "INSERT OR IGNORE INTO platform_service_principals VALUES ('runtime-service')",
          "REPLACE INTO platform_service_principals VALUES ('runtime-service')",
          "REPLACE INTO platform_service_principals VALUES ('admin-service')",
          "INSERT OR REPLACE INTO platform_service_principals VALUES ('admin-service')",
          `INSERT INTO platform_service_principals VALUES ('runtime-service')
           ON CONFLICT(service_principal_id)
           DO UPDATE SET service_principal_id = excluded.service_principal_id`,
          `INSERT INTO platform_service_principals VALUES ('runtime-service')
           ON CONFLICT(service_principal_id) DO NOTHING`,
          `INSERT INTO platform_service_principals VALUES ('admin-service')
           ON CONFLICT(service_principal_id) DO NOTHING`,
        ];
        for (const sql of attacks) {
          const failure = captureFailure(() => driver.executeScript(sql));
          assert.match(failure.message, /sealed or already populated/iu);
          assert.deepEqual(principalBytes(driver), before);
        }
        for (const [sql, expected] of [
          [
            "UPDATE platform_service_principals SET service_principal_id = service_principal_id",
            /immutable/iu,
          ],
          [
            "UPDATE OR REPLACE platform_service_principals SET service_principal_id = 'admin-service'",
            /immutable/iu,
          ],
          ["DELETE FROM platform_service_principals", /retained/iu],
        ] as const) {
          const failure = captureFailure(() => driver.executeScript(sql));
          assert.match(failure.message, expected);
          assert.deepEqual(principalBytes(driver), before);
        }
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });

    test(`${label} rejects sealed replacement, UPSERT, update, and delete with recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`, () => {
      const driver = configure(recursiveTriggers);
      try {
        beginInstalled(driver);
        insertPrincipal(driver);
        insertRegistryMarker(driver);
        const before = principalBytes(driver);
        const attacks: readonly [string, RegExp][] = [
          ["REPLACE INTO platform_service_principals VALUES ('runtime-service')", /sealed or already populated/iu],
          ["REPLACE INTO platform_service_principals VALUES ('admin-service')", /sealed or already populated/iu],
          ["INSERT OR REPLACE INTO platform_service_principals VALUES ('admin-service')", /sealed or already populated/iu],
          [
            `INSERT INTO platform_service_principals VALUES ('runtime-service')
             ON CONFLICT(service_principal_id)
             DO UPDATE SET service_principal_id = excluded.service_principal_id`,
            /sealed or already populated/iu,
          ],
          [
            `INSERT INTO platform_service_principals VALUES ('runtime-service')
             ON CONFLICT(service_principal_id) DO NOTHING`,
            /sealed or already populated/iu,
          ],
          ["UPDATE platform_service_principals SET service_principal_id = service_principal_id", /immutable/iu],
          ["UPDATE OR REPLACE platform_service_principals SET service_principal_id = 'admin-service'", /immutable/iu],
          ["DELETE FROM platform_service_principals", /retained/iu],
        ];
        for (const [sql, expected] of attacks) {
          const failure = captureFailure(() => driver.executeScript(sql));
          assert.match(failure.message, expected);
          assert.deepEqual(principalBytes(driver), before);
        }
      } finally {
        if (driver.inTransaction) driver.rollback();
        driver.close();
      }
    });
  }
}
