import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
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
  ServicePrincipalNamespaceV12SchemaError,
} from "./service-principal-namespace-v12-schema.ts";

const SERVICE_PRINCIPAL_ID = "runtime-service";
const OTHER_SERVICE_PRINCIPAL_ID = "admin-service";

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
    queryOne<Row extends object>(sql: string, bindings: PublicationBindings = []): Row | undefined {
      return database.prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings: PublicationBindings = []): readonly Row[] {
      return database.prepare(sql).all(...bindings) as Row[];
    },
  };
}

function mutationFacade(
  database: DatabaseSync,
  afterExecute: (sql: string) => void = () => {},
): PublicationMutationSql {
  return {
    ...readFacade(database),
    execute(sql: string, bindings: PublicationBindings = []): void {
      assert.equal(database.isTransaction, true, "namespace DDL must remain caller-owned");
      database.prepare(sql).run(...bindings);
      assert.equal(database.isTransaction, true, "namespace DDL may not end the transaction");
      afterExecute(sql);
    },
    withSavepoint<Result>(): Result {
      assert.fail("service-principal namespace installation must not request a savepoint");
    },
  };
}

function beginInstalled(
  database: DatabaseSync,
  afterNamespaceExecute: (sql: string) => void = () => {},
): void {
  database.exec("BEGIN IMMEDIATE");
  CONTROL_PLANE_PUBLICATION_CATALOG_V12_FRAGMENT.install(mutationFacade(database));
  SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT.install(
    mutationFacade(database, afterNamespaceExecute),
  );
}

function insertPrincipal(database: DatabaseSync, id = SERVICE_PRINCIPAL_ID): void {
  database.prepare(
    "INSERT INTO platform_service_principals(service_principal_id) VALUES (?)",
  ).run(id);
}

function insertRegistryMarker(database: DatabaseSync): void {
  database.prepare(`INSERT INTO platform_schema_migrations(
    component, version, applied_at_ms
  ) VALUES ('registry', 7, 0)`).run();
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

function principalBytes(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT
    typeof(service_principal_id) AS storage_type,
    hex(CAST(service_principal_id AS BLOB)) AS id_hex
  FROM platform_service_principals
  ORDER BY service_principal_id COLLATE BINARY`).all() as Record<string, unknown>[])
    .map((row) => ({ ...row }));
}

function ownedSchemaBytes(database: DatabaseSync): readonly Record<string, unknown>[] {
  return (database.prepare(`SELECT type, name, tbl_name, hex(sql) AS sql_hex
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
    ORDER BY type COLLATE BINARY, name COLLATE BINARY`).all() as Record<string, unknown>[])
    .map((row) => ({ ...row }));
}

function expectedSchemaBytes(): readonly Record<string, unknown>[] {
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

test("fragment owns exactly the frozen four objects in caller-controlled order", () => {
  assert.deepEqual(
    SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS.map(({ type, name, table }) => ({
      type,
      name,
      table,
    })),
    [
      ["table", "platform_service_principals"],
      ["trigger", "platform_service_principals_no_replace"],
      ["trigger", "platform_service_principals_immutable"],
      ["trigger", "platform_service_principals_retained"],
    ].map(([type, name]) => ({ type, name, table: "platform_service_principals" })),
  );
  assert.equal(Object.isFrozen(SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS), true);
  for (const object of SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS) {
    assert.equal(Object.isFrozen(object), true);
  }

  const database = configuredDatabase();
  try {
    const installed: string[] = [];
    beginInstalled(database, (sql) => {
      const object = SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS.find(
        (candidate) => candidate.sql === sql,
      );
      assert.ok(object);
      installed.push(object.name);
    });
    assert.deepEqual(
      installed,
      SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS.map(({ name }) => name),
    );
    assertServicePrincipalNamespaceV12Schema(readFacade(database));
    assert.deepEqual(ownedSchemaBytes(database), expectedSchemaBytes());

    const manifest = SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS
      .map(({ sql }) => sql)
      .join("\n");
    assert.equal((manifest.match(/CREATE TABLE/gu) ?? []).length, 1);
    assert.equal((manifest.match(/CREATE TRIGGER/gu) ?? []).length, 3);
    assert.equal((manifest.match(/platform_schema_migrations/gu) ?? []).length, 1);
    assert.match(manifest, /STRICT, WITHOUT ROWID/u);
    assert.doesNotMatch(
      manifest,
      /CREATE (?:UNIQUE )?INDEX|FOREIGN KEY|DEFAULT|GENERATED|AUTOINCREMENT|org_id|status|role|credential|display|epoch/iu,
    );
    database.exec("ROLLBACK");
    assert.deepEqual(ownedSchemaBytes(database), []);
  } finally {
    database.close();
  }
});

test("table freezes one BINARY TEXT primary key, stored-byte bounds, and no rowid or secondary index", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    const columns = database.prepare(
      "PRAGMA table_xinfo(platform_service_principals)",
    ).all() as Array<{
      readonly name: string;
      readonly type: string;
      readonly notnull: number;
      readonly dflt_value: string | null;
      readonly pk: number;
      readonly hidden: number;
    }>;
    assert.deepEqual(
      columns.map(({ name, type, notnull, dflt_value, pk, hidden }) => [
        name,
        type,
        notnull,
        dflt_value,
        pk,
        hidden,
      ]),
      [["service_principal_id", "TEXT", 1, null, 1, 0]],
    );
    const indexes = database.prepare(
      "PRAGMA index_list(platform_service_principals)",
    ).all() as Array<{
      readonly unique: number;
      readonly origin: string;
      readonly partial: number;
    }>;
    assert.deepEqual(
      indexes.map(({ unique, origin, partial }) => ({ unique, origin, partial })),
      [{ unique: 1, origin: "pk", partial: 0 }],
    );
    for (const alias of ["rowid", "_rowid_", "oid"]) {
      assert.throws(
        () => database.prepare(`SELECT ${alias} FROM platform_service_principals`).all(),
        new RegExp(`no such column: ${alias}`, "iu"),
      );
    }
    const tableSql = SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS[0]!.sql;
    assert.match(tableSql, /service_principal_id TEXT COLLATE BINARY PRIMARY KEY/u);
    assert.match(tableSql, /length\(CAST\(service_principal_id AS BLOB\)\) BETWEEN 1 AND 1024/u);
    assert.match(tableSql, /instr\(service_principal_id, char\(0\)\) = 0/u);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("caller rollback removes every successful namespace-installation prefix", () => {
  for (
    let failAfter = 1;
    failAfter <= SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS.length;
    failAfter += 1
  ) {
    const database = configuredDatabase();
    try {
      let installed = 0;
      assert.throws(
        () => beginInstalled(database, () => {
          installed += 1;
          if (installed === failAfter) throw new Error(`injected failure ${failAfter}`);
        }),
        /injected failure/iu,
      );
      assert.equal(ownedSchemaBytes(database).length, failAfter);
      database.exec("ROLLBACK");
      assert.deepEqual(ownedSchemaBytes(database), []);
    } finally {
      database.close();
    }
  }
});

test("exact local assertion rejects missing, altered, extra, case-varied, TEMP, attached, and database-list shadow objects", async (t) => {
  const attacks = [
    {
      name: "missing",
      tamper(database: DatabaseSync) {
        database.exec("DROP TRIGGER platform_service_principals_retained");
      },
    },
    {
      name: "altered",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_service_principals_immutable;
          CREATE TRIGGER platform_service_principals_immutable
          BEFORE UPDATE ON platform_service_principals BEGIN SELECT 1; END;
        `);
      },
    },
    {
      name: "extra index",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE INDEX unexpected_service_principal_index
          ON platform_service_principals(service_principal_id)`);
      },
    },
    {
      name: "case varied",
      tamper(database: DatabaseSync) {
        database.exec(`
          DROP TRIGGER platform_service_principals_retained;
          CREATE TRIGGER PLATFORM_SERVICE_PRINCIPALS_RETAINED
          BEFORE DELETE ON platform_service_principals
          BEGIN SELECT RAISE(ABORT, 'service-principal namespace rows are retained'); END;
        `);
      },
    },
    {
      name: "TEMP trigger",
      tamper(database: DatabaseSync) {
        database.exec(`CREATE TEMP TRIGGER temp_service_principal_guard
          BEFORE INSERT ON main.platform_service_principals BEGIN SELECT 1; END`);
      },
    },
    {
      name: "TEMP database-list shadow cannot hide an attached schema",
      tamper(database: DatabaseSync) {
        database.exec(`
          ATTACH ':memory:' AS auxiliary;
          CREATE TEMP TABLE pragma_database_list(seq INTEGER, name TEXT, file TEXT);
          INSERT INTO temp.pragma_database_list(seq, name, file)
          VALUES (0, 'main', '/forged/main.sqlite'), (1, 'temp', '');
        `);
      },
    },
    {
      name: "main FTS database-list shadow fails closed before it can hide an attached schema",
      tamper(database: DatabaseSync) {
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
        beginInstalled(database);
        attack.tamper(database);
        const failure = captureFailure(() =>
          assertServicePrincipalNamespaceV12Schema(readFacade(database))
        );
        assert.ok(failure instanceof ServicePrincipalNamespaceV12SchemaError);
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }
});

test("stored TEXT byte domain is 1..1024 bytes with no NUL", async (t) => {
  const cases: readonly [string, string, boolean][] = [
    ["one byte", "x", true],
    ["1024 ASCII bytes", "x".repeat(1024), true],
    ["1024 multibyte bytes", "é".repeat(512), true],
    ["empty", "", false],
    ["1025 ASCII bytes", "x".repeat(1025), false],
    ["1026 multibyte bytes", "é".repeat(513), false],
    ["embedded NUL", "before\0after", false],
  ];
  for (const [name, id, accepted] of cases) {
    await t.test(name, () => {
      const database = configuredDatabase();
      try {
        beginInstalled(database);
        if (accepted) {
          insertPrincipal(database, id);
          const stored = database.prepare(`SELECT
            typeof(service_principal_id) AS storage_type,
            length(CAST(service_principal_id AS BLOB)) AS byte_length
          FROM platform_service_principals`).get() as {
            readonly storage_type: string;
            readonly byte_length: number;
          };
          assert.equal(stored.storage_type, "text");
          assert.equal(stored.byte_length, Buffer.byteLength(id, "utf8"));
        } else {
          const failure = captureFailure(() => insertPrincipal(database, id));
          assert.match(failure.message, /constraint failed/iu);
          assert.deepEqual(principalBytes(database), []);
        }
        database.exec("ROLLBACK");
      } finally {
        database.close();
      }
    });
  }
});

test("WITHOUT ROWID primary-key nullability rejects NULL", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    const failure = captureFailure(() =>
      database.exec(`INSERT INTO platform_service_principals(service_principal_id)
        VALUES (NULL)`)
    );
    assert.match(failure.message, /NOT NULL constraint failed/iu);
    assert.deepEqual(principalBytes(database), []);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("STRICT storage rejects BLOB while lossless INTEGER affinity is retained as TEXT", async (t) => {
  await t.test("BLOB is rejected", () => {
    const database = configuredDatabase();
    try {
      beginInstalled(database);
      const failure = captureFailure(() =>
        database.exec(`INSERT INTO platform_service_principals(service_principal_id)
          VALUES (X'78')`)
      );
      assert.match(failure.message, /cannot store BLOB|constraint failed/iu);
      assert.deepEqual(principalBytes(database), []);
      database.exec("ROLLBACK");
    } finally {
      database.close();
    }
  });

  await t.test("INTEGER is losslessly stored as TEXT", () => {
    const database = configuredDatabase();
    try {
      beginInstalled(database);
      database.exec(`INSERT INTO platform_service_principals(service_principal_id)
        VALUES (7)`);
      assert.deepEqual(principalBytes(database), [
        { storage_type: "text", id_hex: "37" },
      ]);
      database.exec("ROLLBACK");
    } finally {
      database.close();
    }
  });
});

test("malformed UTF-8 remains a positive schema-boundary control for the future fatal codec", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    database.exec(`INSERT INTO platform_service_principals(service_principal_id)
      VALUES (CAST(X'80' AS TEXT))`);
    assert.deepEqual(principalBytes(database), [
      { storage_type: "text", id_hex: "80" },
    ]);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("a non-registry marker does not seal the empty namespace", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    database.exec(`INSERT INTO platform_schema_migrations(
      component, version, applied_at_ms
    ) VALUES ('route-turn-authority', 12, 0)`);
    insertPrincipal(database);
    assert.deepEqual(principalBytes(database), [
      {
        storage_type: "text",
        id_hex: Buffer.from(SERVICE_PRINCIPAL_ID).toString("hex").toUpperCase(),
      },
    ]);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

test("registry:7 seals even an empty marker-first namespace", () => {
  const database = configuredDatabase();
  try {
    beginInstalled(database);
    insertRegistryMarker(database);
    const failure = captureFailure(() => insertPrincipal(database));
    assert.match(failure.message, /sealed or already populated/iu);
    assert.deepEqual(principalBytes(database), []);
    database.exec("ROLLBACK");
  } finally {
    database.close();
  }
});

for (const recursiveTriggers of [true, false]) {
  test(`multi-row insertion aborts the whole statement from an empty namespace with recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`, () => {
    const database = configuredDatabase(recursiveTriggers);
    try {
      beginInstalled(database);
      const attacks = [
        `INSERT INTO platform_service_principals(service_principal_id)
         VALUES ('service-a'), ('service-b')`,
        `INSERT OR IGNORE INTO platform_service_principals(service_principal_id)
         VALUES ('service-a'), ('service-b')`,
        `REPLACE INTO platform_service_principals(service_principal_id)
         VALUES ('service-a'), ('service-b')`,
        `INSERT INTO platform_service_principals(service_principal_id)
         SELECT value FROM (
           SELECT 'service-a' AS value UNION ALL SELECT 'service-b'
         )`,
      ];
      for (const sql of attacks) {
        const failure = captureFailure(() => database.exec(sql));
        assert.match(failure.message, /sealed or already populated/iu);
        assert.deepEqual(principalBytes(database), []);
      }
      database.exec("ROLLBACK");
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  });
}

for (const recursiveTriggers of [true, false]) {
  test(`a populated namespace rejects same-key and distinct inserts before the marker with recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`, () => {
    const database = configuredDatabase(recursiveTriggers);
    try {
      beginInstalled(database);
      insertPrincipal(database);
      const before = principalBytes(database);
      const attacks = [
        `INSERT INTO platform_service_principals(service_principal_id)
         VALUES ('${OTHER_SERVICE_PRINCIPAL_ID}')`,
        `INSERT INTO platform_service_principals(service_principal_id)
         VALUES ('Runtime-Service')`,
        `INSERT OR IGNORE INTO platform_service_principals(service_principal_id)
         VALUES ('${SERVICE_PRINCIPAL_ID}')`,
        `REPLACE INTO platform_service_principals(service_principal_id)
         VALUES ('${SERVICE_PRINCIPAL_ID}')`,
        `REPLACE INTO platform_service_principals(service_principal_id)
         VALUES ('${OTHER_SERVICE_PRINCIPAL_ID}')`,
        `INSERT OR REPLACE INTO platform_service_principals(service_principal_id)
         VALUES ('${OTHER_SERVICE_PRINCIPAL_ID}')`,
        `INSERT INTO platform_service_principals(service_principal_id)
         VALUES ('${SERVICE_PRINCIPAL_ID}')
         ON CONFLICT(service_principal_id)
         DO UPDATE SET service_principal_id = excluded.service_principal_id`,
        `INSERT INTO platform_service_principals(service_principal_id)
         VALUES ('${SERVICE_PRINCIPAL_ID}')
         ON CONFLICT(service_principal_id) DO NOTHING`,
        `INSERT INTO platform_service_principals(service_principal_id)
         VALUES ('${OTHER_SERVICE_PRINCIPAL_ID}')
         ON CONFLICT(service_principal_id) DO NOTHING`,
      ];
      for (const sql of attacks) {
        const failure = captureFailure(() => database.exec(sql));
        assert.match(failure.message, /sealed or already populated/iu);
        assert.deepEqual(principalBytes(database), before);
      }
      for (const [sql, expected] of [
        [
          "UPDATE platform_service_principals SET service_principal_id = service_principal_id",
          /immutable/iu,
        ],
        [
          `UPDATE OR REPLACE platform_service_principals
           SET service_principal_id = '${OTHER_SERVICE_PRINCIPAL_ID}'`,
          /immutable/iu,
        ],
        ["DELETE FROM platform_service_principals", /retained/iu],
      ] as const) {
        const failure = captureFailure(() => database.exec(sql));
        assert.match(failure.message, expected);
        assert.deepEqual(principalBytes(database), before);
      }
      database.exec("ROLLBACK");
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  });

  test(`sealed populated namespace and retained bytes resist every write form with recursive_triggers=${recursiveTriggers ? "ON" : "OFF"}`, () => {
    const database = configuredDatabase(recursiveTriggers);
    try {
      beginInstalled(database);
      insertPrincipal(database);
      insertRegistryMarker(database);
      const before = principalBytes(database);
      const attacks: readonly [string, RegExp][] = [
        [
          `INSERT INTO platform_service_principals(service_principal_id)
           VALUES ('${OTHER_SERVICE_PRINCIPAL_ID}')`,
          /sealed or already populated/iu,
        ],
        [
          `INSERT OR IGNORE INTO platform_service_principals(service_principal_id)
           VALUES ('${SERVICE_PRINCIPAL_ID}')`,
          /sealed or already populated/iu,
        ],
        [
          `REPLACE INTO platform_service_principals(service_principal_id)
           VALUES ('${SERVICE_PRINCIPAL_ID}')`,
          /sealed or already populated/iu,
        ],
        [
          `REPLACE INTO platform_service_principals(service_principal_id)
           VALUES ('${OTHER_SERVICE_PRINCIPAL_ID}')`,
          /sealed or already populated/iu,
        ],
        [
          `INSERT OR REPLACE INTO platform_service_principals(service_principal_id)
           VALUES ('${SERVICE_PRINCIPAL_ID}')`,
          /sealed or already populated/iu,
        ],
        [
          `INSERT OR REPLACE INTO platform_service_principals(service_principal_id)
           VALUES ('${OTHER_SERVICE_PRINCIPAL_ID}')`,
          /sealed or already populated/iu,
        ],
        [
          `INSERT INTO platform_service_principals(service_principal_id)
           VALUES ('${SERVICE_PRINCIPAL_ID}')
           ON CONFLICT(service_principal_id)
           DO UPDATE SET service_principal_id = excluded.service_principal_id`,
          /sealed or already populated/iu,
        ],
        [
          `INSERT INTO platform_service_principals(service_principal_id)
           VALUES ('${SERVICE_PRINCIPAL_ID}')
           ON CONFLICT(service_principal_id) DO NOTHING`,
          /sealed or already populated/iu,
        ],
        [
          "UPDATE platform_service_principals SET service_principal_id = service_principal_id",
          /immutable/iu,
        ],
        [
          `UPDATE OR REPLACE platform_service_principals
           SET service_principal_id = '${OTHER_SERVICE_PRINCIPAL_ID}'`,
          /immutable/iu,
        ],
        ["DELETE FROM platform_service_principals", /retained/iu],
      ];
      for (const [sql, expected] of attacks) {
        const failure = captureFailure(() => database.exec(sql));
        assert.match(failure.message, expected);
        assert.deepEqual(principalBytes(database), before);
      }
      database.exec("ROLLBACK");
    } finally {
      if (database.isTransaction) database.exec("ROLLBACK");
      database.close();
    }
  });
}

test("local seam exposes no initializer, seed writer, consumer, marker writer, or global manifest", () => {
  const source = SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS
    .map(({ sql }) => sql)
    .join("\n");
  for (const forbidden of [
    "INSERT INTO platform_schema_migrations",
    "INSERT INTO platform_service_principals",
    "platform_sessions",
    "mutations",
    "CREATE VIEW",
    "CREATE INDEX",
    "FOREIGN KEY",
  ]) {
    assert.doesNotMatch(source, new RegExp(forbidden, "iu"));
  }
  assert.equal(
    normalizeSqlStructure(SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_OBJECTS[0]!.sql)
      .includes("platform_service_principals"),
    true,
  );
});
