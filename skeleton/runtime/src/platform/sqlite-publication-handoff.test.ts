import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

import { openControlPlaneWriterDatabase } from "./sqlite-control-plane.ts";

type SqlValue = null | number | bigint | string | Uint8Array;
type SqlRow = Record<string, SqlValue>;

function withTemporaryDirectory(run: (directory: string) => void): void {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "agent-platform-sqlite-handoff-"));
  fs.chmodSync(directory, 0o700);
  try {
    run(directory);
  } finally {
    fs.rmSync(directory, { force: true, recursive: true });
  }
}

function createSecureEmptyFixtureDatabase(databasePath: string): void {
  const descriptor = fs.openSync(
    databasePath,
    fs.constants.O_CREAT |
      fs.constants.O_EXCL |
      fs.constants.O_RDWR |
      fs.constants.O_NOFOLLOW,
    0o600,
  );
  fs.closeSync(descriptor);
  fs.chmodSync(databasePath, 0o600);
}

function betterPragmaInteger(database: BetterSqlite3.Database, name: string): number {
  const value = database.pragma(name, { simple: true });
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`PRAGMA ${name} must return a safe integer`);
  }
  return value;
}

function betterPragmaText(database: BetterSqlite3.Database, name: string): string {
  const value = database.pragma(name, { simple: true });
  if (typeof value !== "string") throw new Error(`PRAGMA ${name} must return text`);
  return value;
}

function nodePragmaInteger(database: DatabaseSync, name: string): number {
  const row = database.prepare(`PRAGMA ${name}`).get() as SqlRow | undefined;
  assert.ok(row, `PRAGMA ${name} must return a row`);
  const value = row[name];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`PRAGMA ${name} must return a safe integer`);
  }
  return value;
}

function establishPublicationConnectionContract(database: BetterSqlite3.Database): void {
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("trusted_schema = OFF");
  assert.equal(betterPragmaInteger(database, "foreign_keys"), 1);
  assert.equal(betterPragmaInteger(database, "recursive_triggers"), 1);
  assert.equal(betterPragmaInteger(database, "ignore_check_constraints"), 0);
  assert.equal(betterPragmaInteger(database, "defer_foreign_keys"), 0);
  assert.equal(betterPragmaInteger(database, "trusted_schema"), 0);
}

function requireWalAndFull(database: BetterSqlite3.Database): void {
  assert.equal(betterPragmaText(database, "journal_mode").toLowerCase(), "wal");
  database.pragma("synchronous = FULL");
  assert.equal(betterPragmaInteger(database, "synchronous"), 2);
}

function sqliteVersion(database: BetterSqlite3.Database): string {
  const row = database.prepare<[], { version: string }>("SELECT sqlite_version() AS version").get();
  assert.ok(row);
  return row.version;
}

test("the publication driver refuses a missing database instead of creating it", () => {
  withTemporaryDirectory((directory) => {
    const databasePath = path.join(directory, "missing.sqlite");
    assert.throws(
      () => new BetterSqlite3(databasePath, { fileMustExist: true }),
      /does not exist|directory does not exist|unable to open database file/i,
    );
    assert.equal(fs.existsSync(databasePath), false);
  });
});

test("the demo driver handoff closes Better, writes through node:sqlite, and reopens with a frozen read inventory", () => {
  withTemporaryDirectory((directory) => {
    const databasePath = path.join(directory, "authority.sqlite");
    createSecureEmptyFixtureDatabase(databasePath);

    const publicationTrace: string[] = [];
    const publisher = new BetterSqlite3(databasePath, {
      fileMustExist: true,
      timeout: 5_000,
      verbose: (sql) => publicationTrace.push(String(sql)),
    });
    establishPublicationConnectionContract(publisher);
    assert.equal(betterPragmaText(publisher, "journal_mode = WAL").toLowerCase(), "wal");
    publisher.pragma("wal_autocheckpoint = 1000");
    publisher.pragma("synchronous = FULL");
    assert.equal(betterPragmaInteger(publisher, "synchronous"), 2);

    const publisherVersion = sqliteVersion(publisher);
    const publisherCompileOptions = publisher
      .prepare<[], { compile_options: string }>("PRAGMA compile_options")
      .all()
      .map((row) => row.compile_options);
    assert.equal(publisherCompileOptions.some((option) => option.startsWith("THREADSAFE=")), true);
    assert.equal(publisherCompileOptions.includes("OMIT_FOREIGN_KEY"), false);
    assert.equal(publisherCompileOptions.includes("OMIT_TRIGGER"), false);

    publisher.exec("BEGIN IMMEDIATE");
    try {
      publisher.exec(`
        CREATE TABLE handoff_parent (
          parent_id TEXT PRIMARY KEY COLLATE BINARY,
          json_payload TEXT NOT NULL CHECK (json_valid(json_payload)),
          bounded_integer INTEGER NOT NULL
            CHECK (bounded_integer BETWEEN 0 AND 9007199254740991)
        ) STRICT;

        CREATE TABLE handoff_child (
          parent_id TEXT NOT NULL COLLATE BINARY,
          ordinal INTEGER NOT NULL CHECK (ordinal >= 0),
          payload BLOB NOT NULL,
          PRIMARY KEY (parent_id, ordinal),
          FOREIGN KEY (parent_id) REFERENCES handoff_parent(parent_id)
            ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED
        ) STRICT;

        CREATE TABLE handoff_audit (
          singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
          child_count INTEGER NOT NULL CHECK (child_count >= 0)
        ) STRICT;

        CREATE TABLE handoff_recursive_probe (
          singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
          value INTEGER NOT NULL CHECK (value BETWEEN 0 AND 3)
        ) STRICT;

        CREATE TRIGGER handoff_child_audit
        AFTER INSERT ON handoff_child
        BEGIN
          UPDATE handoff_audit SET child_count = child_count + 1 WHERE singleton = 1;
        END;

        CREATE TRIGGER handoff_recursive_advance
        AFTER UPDATE OF value ON handoff_recursive_probe
        WHEN NEW.value < 3
        BEGIN
          UPDATE handoff_recursive_probe SET value = NEW.value + 1 WHERE singleton = 1;
        END;

        INSERT INTO handoff_audit(singleton, child_count) VALUES (1, 0);
        INSERT INTO handoff_recursive_probe(singleton, value) VALUES (1, 0);
      `);

      const insertChild = publisher.prepare<[string, number, Buffer]>(
        "INSERT INTO handoff_child(parent_id, ordinal, payload) VALUES (?, ?, ?)",
      );
      assert.equal(insertChild.readonly, false);
      insertChild.run("publisher-parent", 0, Buffer.from([0x00, 0x7f, 0x80, 0xff]));
      publisher
        .prepare<[string, string, number]>(
          "INSERT INTO handoff_parent(parent_id, json_payload, bounded_integer) VALUES (?, ?, ?)",
        )
        .run("publisher-parent", '{"driver":"better-sqlite3"}', Number.MAX_SAFE_INTEGER);
      publisher.exec("COMMIT");
    } catch (error) {
      if (publisher.inTransaction) publisher.exec("ROLLBACK");
      throw error;
    }
    publisher.close();
    assert.equal(publisher.open, false, "publication connection must close before operational handoff");

    const writer = openControlPlaneWriterDatabase(databasePath);
    assert.equal(nodePragmaInteger(writer, "foreign_keys"), 1);
    assert.equal(nodePragmaInteger(writer, "recursive_triggers"), 1);
    assert.equal(nodePragmaInteger(writer, "ignore_check_constraints"), 0);
    assert.equal(nodePragmaInteger(writer, "defer_foreign_keys"), 0);
    assert.equal(nodePragmaInteger(writer, "trusted_schema"), 0);
    assert.equal(nodePragmaInteger(writer, "synchronous"), 2);
    const nodeJournal = writer.prepare("PRAGMA journal_mode").get() as SqlRow | undefined;
    assert.equal(String(nodeJournal?.journal_mode).toLowerCase(), "wal");

    const published = writer
      .prepare("SELECT json_payload, bounded_integer FROM handoff_parent WHERE parent_id = ?")
      .get("publisher-parent") as SqlRow | undefined;
    assert.deepEqual(published, Object.assign(Object.create(null), {
      json_payload: '{"driver":"better-sqlite3"}',
      bounded_integer: Number.MAX_SAFE_INTEGER,
    }));
    const publishedBlob = writer
      .prepare("SELECT payload FROM handoff_child WHERE parent_id = ? AND ordinal = 0")
      .get("publisher-parent") as SqlRow | undefined;
    assert.deepEqual(Array.from(publishedBlob?.payload as Uint8Array), [0x00, 0x7f, 0x80, 0xff]);
    assert.equal(
      (writer.prepare("SELECT child_count FROM handoff_audit WHERE singleton = 1").get() as SqlRow)
        .child_count,
      1,
    );

    assert.throws(
      () => writer
        .prepare("INSERT INTO handoff_parent VALUES (?, ?, ?)")
        .run("bad-json", "not-json", 1),
      /constraint/i,
    );
    assert.throws(
      () => writer
        .prepare("INSERT INTO handoff_parent VALUES (?, ?, ?)")
        .run("bad-integer", "{}", "not-an-integer"),
      /constraint|datatype|cannot store/i,
    );
    assert.throws(
      () => writer
        .prepare("INSERT INTO handoff_child VALUES (?, ?, ?)")
        .run("missing-parent", 0, Buffer.from("orphan")),
      /constraint/i,
    );
    assert.throws(() => writer.prepare('SELECT "not_a_string_literal"').get(), /column/i);

    writer.exec("BEGIN IMMEDIATE");
    try {
      writer
        .prepare("INSERT INTO handoff_child(parent_id, ordinal, payload) VALUES (?, ?, ?)")
        .run("node-parent", 0, Buffer.from("node"));
      writer
        .prepare(
          "INSERT INTO handoff_parent(parent_id, json_payload, bounded_integer) VALUES (?, ?, ?)",
        )
        .run("node-parent", '{"driver":"node:sqlite"}', 2_147_483_647);
      writer.exec("COMMIT");
    } catch (error) {
      writer.exec("ROLLBACK");
      throw error;
    }
    writer.prepare("UPDATE handoff_recursive_probe SET value = 1 WHERE singleton = 1").run();
    assert.equal(
      (writer.prepare("SELECT value FROM handoff_recursive_probe WHERE singleton = 1").get() as SqlRow)
        .value,
      3,
      "recursive trigger behaviour must survive the driver handoff",
    );
    const nodeVersionRow = writer.prepare("SELECT sqlite_version() AS version").get() as SqlRow;
    const nodeVersion = nodeVersionRow.version;
    if (typeof nodeVersion !== "string") throw new Error("node:sqlite did not return sqlite_version()");
    const schemaSql = `SELECT type, name, tbl_name, rootpage, sql
                         FROM main.sqlite_schema
                        ORDER BY type COLLATE BINARY,
                                 name COLLATE BINARY,
                                 tbl_name COLLATE BINARY`;
    const headerSql = `SELECT schema_version, user_version, application_id
                         FROM pragma_schema_version
                         CROSS JOIN pragma_user_version
                         CROSS JOIN pragma_application_id`;
    const nodeSchema = writer.prepare(schemaSql).all().map((row) => ({ ...row }));
    const nodeHeader = writer.prepare(headerSql).all().map((row) => ({ ...row }));
    writer.close();

    const reopenTrace: string[] = [];
    const completedReopen = new BetterSqlite3(databasePath, {
      fileMustExist: true,
      timeout: 5_000,
      verbose: (sql) => reopenTrace.push(String(sql)),
    });
    establishPublicationConnectionContract(completedReopen);
    requireWalAndFull(completedReopen);
    const completedReadTraceStart = reopenTrace.length;
    const parentSql = `SELECT parent_id, json_payload, bounded_integer
                         FROM handoff_parent
                        ORDER BY parent_id COLLATE BINARY`;
    const childSql = `SELECT parent_id, ordinal, typeof(payload) AS payload_type,
                             length(payload) AS payload_length, hex(payload) AS payload_hex
                        FROM handoff_child
                       ORDER BY parent_id COLLATE BINARY, ordinal`;
    const foreignKeyCheckSql = "SELECT * FROM pragma_foreign_key_check";
    const quickCheckSql = "SELECT quick_check FROM pragma_quick_check";
    const auditSql = "SELECT child_count FROM handoff_audit WHERE singleton = 1";
    const recursiveSql = "SELECT value FROM handoff_recursive_probe WHERE singleton = 1";
    const journalSql = "SELECT journal_mode FROM pragma_journal_mode";
    const totalChangesSql = "SELECT total_changes() AS changes";
    const completedReadInventory = Object.freeze([
      totalChangesSql,
      headerSql,
      journalSql,
      schemaSql,
      parentSql,
      childSql,
      foreignKeyCheckSql,
      quickCheckSql,
      auditSql,
      recursiveSql,
      totalChangesSql,
    ]);
    let completedReadCursor = 0;
    const readAll = <Row extends object>(sql: string): readonly Row[] => {
      assert.equal(
        sql,
        completedReadInventory[completedReadCursor],
        "completed demo reopen must consume its frozen read inventory in order",
      );
      assert.match(sql.trimStart(), /^(?:SELECT|WITH)\b/u);
      const statement = completedReopen.prepare<[], Row>(sql);
      assert.equal(statement.readonly, true, "completed demo reopen statements must be SQLite-readonly");
      const rows = Object.freeze(statement.all());
      completedReadCursor += 1;
      return rows;
    };

    assert.deepEqual(readAll<{ changes: number }>(totalChangesSql), [{ changes: 0 }]);
    assert.deepEqual(readAll(headerSql), nodeHeader);
    assert.deepEqual(readAll<{ journal_mode: string }>(journalSql), [{ journal_mode: "wal" }]);
    assert.deepEqual(readAll(schemaSql), nodeSchema);
    assert.deepEqual(readAll(parentSql), [
      {
        parent_id: "node-parent",
        json_payload: '{"driver":"node:sqlite"}',
        bounded_integer: 2_147_483_647,
      },
      {
        parent_id: "publisher-parent",
        json_payload: '{"driver":"better-sqlite3"}',
        bounded_integer: Number.MAX_SAFE_INTEGER,
      },
    ]);
    assert.deepEqual(readAll(childSql), [
      {
        parent_id: "node-parent",
        ordinal: 0,
        payload_type: "blob",
        payload_length: 4,
        payload_hex: "6E6F6465",
      },
      {
        parent_id: "publisher-parent",
        ordinal: 0,
        payload_type: "blob",
        payload_length: 4,
        payload_hex: "007F80FF",
      },
    ]);
    assert.deepEqual(readAll(foreignKeyCheckSql), []);
    assert.deepEqual(readAll(quickCheckSql), [{ quick_check: "ok" }]);
    assert.deepEqual(readAll(auditSql), [{ child_count: 2 }]);
    assert.deepEqual(readAll(recursiveSql), [{ value: 3 }]);
    assert.deepEqual(
      readAll<{ changes: number }>(totalChangesSql),
      [{ changes: 0 }],
      "completed demo reopen must make zero logical row changes",
    );
    assert.equal(completedReadCursor, completedReadInventory.length);
    completedReopen.close();

    assert.match(publisherVersion, /^3\.\d+\.\d+$/);
    assert.match(nodeVersion, /^3\.\d+\.\d+$/);
    // Equality and inequality are both allowed: the behavioural assertions above,
    // not bundled patch-version coincidence, are the handoff evidence.
    assert.equal(publicationTrace.some((sql) => /BEGIN IMMEDIATE/i.test(sql)), true);
    assert.deepEqual(
      reopenTrace.slice(completedReadTraceStart).map((sql) => sql.replace(/\s+/gu, " ").trim()),
      completedReadInventory.map((sql) => sql.replace(/\s+/gu, " ").trim()),
      "the completed demo phase must execute exactly its frozen SELECT inventory",
    );
    assert.equal(fs.statSync(databasePath).mode & 0o7777, 0o600);
  });
});
