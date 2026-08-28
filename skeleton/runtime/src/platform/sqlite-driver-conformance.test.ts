import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

type SqlInput = null | number | bigint | string | Uint8Array;
type SqlValue = SqlInput;
type SqlRow = Record<string, SqlValue>;

interface ConformanceDriver {
  readonly label: string;
  readonly inTransaction: boolean;
  exec(sql: string): void;
  run(sql: string, parameters?: readonly SqlInput[]): void;
  get(sql: string, parameters?: readonly SqlInput[]): SqlRow | undefined;
  all(sql: string, parameters?: readonly SqlInput[]): readonly SqlRow[];
  getWithBigInts(sql: string, parameters?: readonly SqlInput[]): SqlRow | undefined;
  close(): void;
}

function asRow(value: unknown): SqlRow | undefined {
  if (value === undefined) return undefined;
  assert.equal(typeof value, "object");
  assert.notEqual(value, null);
  return value as SqlRow;
}

function asRows(value: readonly unknown[]): readonly SqlRow[] {
  return value.map((row) => {
    const normalized = asRow(row);
    assert.ok(normalized);
    return normalized;
  });
}

function betterDriver(): ConformanceDriver {
  const database = new BetterSqlite3(":memory:");
  return {
    label: "better-sqlite3 publication",
    get inTransaction() {
      return database.inTransaction;
    },
    exec(sql) {
      database.exec(sql);
    },
    run(sql, parameters = []) {
      database.prepare(sql).run(...parameters);
    },
    get(sql, parameters = []) {
      return asRow(database.prepare(sql).get(...parameters));
    },
    all(sql, parameters = []) {
      return asRows(database.prepare(sql).all(...parameters));
    },
    getWithBigInts(sql, parameters = []) {
      return asRow(database.prepare(sql).safeIntegers(true).get(...parameters));
    },
    close() {
      database.close();
    },
  };
}

function nodeDriver(): ConformanceDriver {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
    enableForeignKeyConstraints: true,
  });
  return {
    label: "node:sqlite operational",
    get inTransaction() {
      return database.isTransaction;
    },
    exec(sql) {
      database.exec(sql);
    },
    run(sql, parameters = []) {
      database.prepare(sql).run(...parameters);
    },
    get(sql, parameters = []) {
      return asRow(database.prepare(sql).get(...parameters));
    },
    all(sql, parameters = []) {
      return asRows(database.prepare(sql).all(...parameters));
    },
    getWithBigInts(sql, parameters = []) {
      const statement = database.prepare(sql);
      statement.setReadBigInts(true);
      return asRow(statement.get(...parameters));
    },
    close() {
      database.close();
    },
  };
}

type NormalizedSqliteFailure =
  | "CONSTRAINT_CHECK"
  | "CONSTRAINT_FOREIGN_KEY"
  | "CONSTRAINT_TRIGGER"
  | "CONSTRAINT_UNIQUE"
  | "DATATYPE_MISMATCH";

function normalizeSqliteFailure(error: unknown): NormalizedSqliteFailure | undefined {
  if (!(error instanceof Error)) return undefined;
  const record = error as Error & { readonly code?: string; readonly errcode?: number };
  if (record.code === "SQLITE_CONSTRAINT_FOREIGNKEY" || record.errcode === 787) {
    return "CONSTRAINT_FOREIGN_KEY";
  }
  if (record.code === "SQLITE_CONSTRAINT_CHECK" || record.errcode === 275) {
    return "CONSTRAINT_CHECK";
  }
  if (
    record.code === "SQLITE_CONSTRAINT_UNIQUE" ||
    record.code === "SQLITE_CONSTRAINT_PRIMARYKEY" ||
    record.errcode === 2067 ||
    record.errcode === 1555
  ) {
    return "CONSTRAINT_UNIQUE";
  }
  if (record.code === "SQLITE_CONSTRAINT_TRIGGER" || record.errcode === 1811) {
    return "CONSTRAINT_TRIGGER";
  }
  if (
    record.code === "SQLITE_CONSTRAINT_DATATYPE" ||
    record.errcode === 3091 ||
    /cannot store .* value in .* column/i.test(record.message)
  ) {
    return "DATATYPE_MISMATCH";
  }
  return undefined;
}

function captureFailure(run: () => void): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  assert.fail("expected SQLite operation to fail");
}

function pragmaInteger(driver: ConformanceDriver, name: string): number {
  const row = driver.get(`PRAGMA ${name}`);
  assert.ok(row, `${driver.label}: PRAGMA ${name} must return a row`);
  const value = row[name];
  assert.equal(typeof value, "number", `${driver.label}: PRAGMA ${name} must be an integer`);
  return value as number;
}

function parseCompileLimit(options: readonly string[], prefix: string): number {
  const option = options.find((candidate) => candidate.startsWith(`${prefix}=`));
  assert.ok(option, `missing SQLite compile limit ${prefix}`);
  const value = Number(option.slice(prefix.length + 1));
  assert.equal(Number.isSafeInteger(value), true, `invalid SQLite compile limit ${option}`);
  return value;
}

function assertMinimumSqliteVersion(version: string): void {
  const parts = version.split(".").map(Number);
  assert.equal(parts.length, 3);
  assert.equal(parts.every(Number.isSafeInteger), true);
  const [major = 0, minor = 0] = parts;
  assert.equal(
    major > 3 || (major === 3 && minor >= 42),
    true,
    `SQLite ${version} is too old for the frozen authority clock contract`,
  );
}

function runAuthorityCriticalConformance(driver: ConformanceDriver): void {
  try {
    driver.exec(
      "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; " +
        "PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; " +
        "PRAGMA trusted_schema = OFF;",
    );
    assert.equal(pragmaInteger(driver, "foreign_keys"), 1);
    assert.equal(pragmaInteger(driver, "recursive_triggers"), 1);
    assert.equal(pragmaInteger(driver, "ignore_check_constraints"), 0);
    assert.equal(pragmaInteger(driver, "defer_foreign_keys"), 0);
    assert.equal(pragmaInteger(driver, "trusted_schema"), 0);
    assert.equal(
      pragmaInteger(driver, "page_size"),
      4096,
      `${driver.label}: fresh-v12 eligible-empty classification requires 4096-byte pages`,
    );

    const version = driver.get("SELECT sqlite_version() AS version")?.version;
    assert.equal(typeof version, "string");
    assertMinimumSqliteVersion(version as string);
    const nowMs = driver.get("SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS now_ms")?.now_ms;
    assert.equal(typeof nowMs, "number");
    assert.equal(Number.isSafeInteger(nowMs), true);
    assert.equal((nowMs as number) >= 0, true);

    const compileOptions = driver
      .all("PRAGMA compile_options")
      .map((row) => String(row.compile_options));
    assert.equal(
      parseCompileLimit(compileOptions, "THREADSAFE") > 0,
      true,
      `${driver.label}: SQLite must expose a nonzero THREADSAFE mode`,
    );
    assert.equal(compileOptions.includes("OMIT_FOREIGN_KEY"), false);
    assert.equal(compileOptions.includes("OMIT_TRIGGER"), false);
    assert.equal(compileOptions.includes("OMIT_CHECK"), false);
    assert.equal(parseCompileLimit(compileOptions, "MAX_VARIABLE_NUMBER") >= 999, true);
    assert.equal(parseCompileLimit(compileOptions, "MAX_TRIGGER_DEPTH") >= 32, true);
    assert.throws(() => driver.get('SELECT "missing_identifier"'));

    driver.exec(`
      CREATE TABLE strict_values (
        value_id TEXT PRIMARY KEY COLLATE BINARY,
        checked_integer INTEGER NOT NULL CHECK (checked_integer > 0),
        text_payload TEXT NOT NULL,
        blob_payload BLOB NOT NULL,
        json_payload TEXT NOT NULL CHECK (json_valid(json_payload))
      ) STRICT;

      CREATE TABLE immediate_parent (
        parent_id TEXT PRIMARY KEY COLLATE BINARY
      ) STRICT;

      CREATE TABLE immediate_child (
        child_id TEXT PRIMARY KEY COLLATE BINARY,
        parent_id TEXT NOT NULL COLLATE BINARY,
        FOREIGN KEY (parent_id) REFERENCES immediate_parent(parent_id) ON DELETE RESTRICT
      ) STRICT;

      CREATE TABLE deferred_parent (
        parent_id TEXT PRIMARY KEY COLLATE BINARY
      ) STRICT;

      CREATE TABLE deferred_child (
        child_id TEXT PRIMARY KEY COLLATE BINARY,
        parent_id TEXT NOT NULL COLLATE BINARY,
        FOREIGN KEY (parent_id) REFERENCES deferred_parent(parent_id)
          ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
      ) STRICT;

      CREATE TABLE retained_rows (
        row_id TEXT PRIMARY KEY COLLATE BINARY,
        payload TEXT NOT NULL
      ) STRICT;

      CREATE TRIGGER retained_rows_no_delete
      BEFORE DELETE ON retained_rows
      BEGIN
        SELECT RAISE(ABORT, 'retained row');
      END;

      CREATE TABLE int64_values (
        value_id TEXT PRIMARY KEY COLLATE BINARY,
        integer_value INTEGER NOT NULL
      ) STRICT;
    `);

    driver.run(
      "INSERT INTO strict_values VALUES (?, ?, ?, ?, ?)",
      ["valid", Number.MAX_SAFE_INTEGER, "text", Uint8Array.from([0x00, 0x01, 0xff]),
        '{"driver":"conformance","items":[1,2],"nullable":null}'],
    );
    const storage = driver.get(`
      SELECT typeof(checked_integer) AS integer_type,
             typeof(text_payload) AS text_type,
             typeof(blob_payload) AS blob_type,
             length(blob_payload) AS blob_length,
             hex(blob_payload) AS blob_hex,
             json_extract(json_payload, '$.driver') AS driver,
             json_type(json_payload, '$.items') AS items_type,
             json_type(json_payload, '$.nullable') AS nullable_type
      FROM strict_values WHERE value_id = 'valid'
    `);
    assert.deepEqual(
      Object.fromEntries(Object.entries(storage ?? {})),
      {
        integer_type: "integer",
        text_type: "text",
        blob_type: "blob",
        blob_length: 3,
        blob_hex: "0001FF",
        driver: "conformance",
        items_type: "array",
        nullable_type: "null",
      },
      `${driver.label}: storage and JSON semantics drifted`,
    );
    assert.deepEqual(
      driver.all(
        "SELECT key, type, value FROM json_each(?) ORDER BY key COLLATE BINARY",
        ['{"a":1,"b":null}'],
      ).map((row) => Object.fromEntries(Object.entries(row))),
      [
        { key: "a", type: "integer", value: 1 },
        { key: "b", type: "null", value: null },
      ],
    );

    assert.equal(
      normalizeSqliteFailure(captureFailure(() => {
        driver.run("INSERT INTO strict_values VALUES (?, ?, ?, ?, ?)", [
          "bad-check", 0, "text", Uint8Array.from([1]), "{}",
        ]);
      })),
      "CONSTRAINT_CHECK",
    );
    assert.equal(
      normalizeSqliteFailure(captureFailure(() => {
        driver.run("INSERT INTO strict_values VALUES (?, ?, ?, ?, ?)", [
          "bad-type", 1.5, "text", Uint8Array.from([1]), "{}",
        ]);
      })),
      "DATATYPE_MISMATCH",
    );
    assert.equal(
      normalizeSqliteFailure(captureFailure(() => {
        driver.run("INSERT INTO strict_values VALUES (?, ?, ?, ?, ?)", [
          "bad-json", 1, "text", Uint8Array.from([1]), "not-json",
        ]);
      })),
      "CONSTRAINT_CHECK",
    );
    assert.equal(
      driver.get("SELECT COUNT(*) AS count FROM strict_values")?.count,
      1,
      `${driver.label}: rejected CHECK/STRICT writes must leave no residue`,
    );
    assert.equal(
      normalizeSqliteFailure(captureFailure(() => {
        driver.run("INSERT INTO immediate_child VALUES (?, ?)", ["orphan", "missing"]);
      })),
      "CONSTRAINT_FOREIGN_KEY",
    );
    assert.equal(driver.get("SELECT COUNT(*) AS count FROM immediate_child")?.count, 0);

    driver.exec("BEGIN IMMEDIATE");
    driver.run("INSERT INTO deferred_child VALUES (?, ?)", ["child-first", "parent-second"]);
    driver.run("INSERT INTO deferred_parent VALUES (?)", ["parent-second"]);
    driver.exec("COMMIT");
    assert.equal(driver.inTransaction, false);

    driver.exec("BEGIN IMMEDIATE");
    driver.run("INSERT INTO deferred_child VALUES (?, ?)", ["unresolved", "never-created"]);
    const deferredCommitFailure = captureFailure(() => driver.exec("COMMIT"));
    assert.equal(normalizeSqliteFailure(deferredCommitFailure), "CONSTRAINT_FOREIGN_KEY");
    assert.equal(driver.inTransaction, true, `${driver.label}: failed deferred COMMIT must remain active`);
    driver.exec("ROLLBACK");
    assert.equal(driver.inTransaction, false);
    assert.equal(
      driver.get("SELECT COUNT(*) AS count FROM deferred_child WHERE child_id = 'unresolved'")?.count,
      0,
    );

    driver.run("INSERT INTO retained_rows VALUES (?, ?)", ["retained", "original"]);
    assert.equal(
      normalizeSqliteFailure(captureFailure(() => {
        driver.run("INSERT OR REPLACE INTO retained_rows VALUES (?, ?)", ["retained", "rewritten"]);
      })),
      "CONSTRAINT_TRIGGER",
    );
    assert.equal(driver.get("SELECT payload FROM retained_rows WHERE row_id = 'retained'")?.payload, "original");

    driver.run("INSERT INTO immediate_parent VALUES (?)", ["unique"]);
    assert.equal(
      normalizeSqliteFailure(captureFailure(() => {
        driver.run("INSERT INTO immediate_parent VALUES (?)", ["unique"]);
      })),
      "CONSTRAINT_UNIQUE",
    );

    driver.run("INSERT INTO int64_values VALUES (?, ?)", ["min-safe", Number.MIN_SAFE_INTEGER]);
    driver.run("INSERT INTO int64_values VALUES (?, ?)", ["max-safe", Number.MAX_SAFE_INTEGER]);
    assert.equal(
      driver.get("SELECT integer_value FROM int64_values WHERE value_id = 'min-safe'")?.integer_value,
      Number.MIN_SAFE_INTEGER,
    );
    assert.equal(
      driver.get("SELECT integer_value FROM int64_values WHERE value_id = 'max-safe'")?.integer_value,
      Number.MAX_SAFE_INTEGER,
    );
    driver.run("INSERT INTO int64_values VALUES (?, ?)", ["int64-min", -9_223_372_036_854_775_808n]);
    driver.run("INSERT INTO int64_values VALUES (?, ?)", ["int64-max", 9_223_372_036_854_775_807n]);
    assert.equal(
      driver.getWithBigInts("SELECT integer_value FROM int64_values WHERE value_id = 'int64-min'")
        ?.integer_value,
      -9_223_372_036_854_775_808n,
    );
    assert.equal(
      driver.getWithBigInts("SELECT integer_value FROM int64_values WHERE value_id = 'int64-max'")
        ?.integer_value,
      9_223_372_036_854_775_807n,
    );

    assert.deepEqual(driver.all("PRAGMA foreign_key_check"), []);
    assert.deepEqual(
      driver.all("PRAGMA quick_check").map((row) => Object.values(row)[0]),
      ["ok"],
    );
  } finally {
    if (driver.inTransaction) driver.exec("ROLLBACK");
    driver.close();
  }
}

for (const [label, createDriver] of [
  ["better-sqlite3 publication", betterDriver],
  ["node:sqlite operational", nodeDriver],
] as const) {
  test(`${label} satisfies authority-critical SQLite behaviour`, () => {
    runAuthorityCriticalConformance(createDriver());
  });
}
