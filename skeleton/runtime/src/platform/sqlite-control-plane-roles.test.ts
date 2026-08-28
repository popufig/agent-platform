import assert from "node:assert/strict";
import * as fs from "node:fs";
import { createRequire, syncBuiltinESMExports } from "node:module";
import * as os from "node:os";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import test from "node:test";
import {
  assertPlatformSessionExecutionSchema,
  createPlatformSessionExecutionSchema,
  openControlPlaneLiveWalReaderDatabase,
  openControlPlaneOnlineBackupSourceDatabase,
  openControlPlaneQueryOnlyDatabase,
  openControlPlaneStagedRestoreDatabase,
  openControlPlaneWriterDatabase,
  SqliteControlPlaneError,
} from "./sqlite-control-plane.ts";

type DatabaseOpener = (databasePath: string) => DatabaseSync;

const ORDINARY_WRITERS: ReadonlyArray<readonly [string, DatabaseOpener]> = [
  ["writer", openControlPlaneWriterDatabase],
];

const READERS: ReadonlyArray<readonly [string, DatabaseOpener]> = [
  ["live-WAL reader", openControlPlaneLiveWalReaderDatabase],
  ["query-only reader", openControlPlaneQueryOnlyDatabase],
  ["online-backup source", openControlPlaneOnlineBackupSourceDatabase],
];

const LIVE_WAL_OPENERS: ReadonlyArray<readonly [string, DatabaseOpener]> = [
  ...ORDINARY_WRITERS,
  ...READERS,
];

const EXISTING_ONLY_OPENERS: ReadonlyArray<readonly [string, DatabaseOpener]> = [
  ...ORDINARY_WRITERS,
  ...READERS,
  ["staged-restore writer", openControlPlaneStagedRestoreDatabase],
];

function fixtureRoot(): string {
  const directory = fs.mkdtempSync(nodePath.join(os.tmpdir(), "agent-platform-sqlite-roles-"));
  fs.chmodSync(directory, 0o700);
  return directory;
}

function mode(path: string): number {
  return fs.lstatSync(path).mode & 0o7777;
}

function pragma(database: DatabaseSync, name: string): number | string {
  const row = database.prepare(`PRAGMA ${name}`).get() as Record<string, unknown> | undefined;
  const value = row?.[name];
  assert.ok(typeof value === "number" || typeof value === "string", `missing PRAGMA ${name}`);
  return value;
}

function assertPragmas(database: DatabaseSync, queryOnly: 0 | 1): void {
  assert.equal(pragma(database, "foreign_keys"), 1);
  assert.equal(pragma(database, "recursive_triggers"), 1);
  assert.equal(pragma(database, "ignore_check_constraints"), 0);
  assert.equal(pragma(database, "defer_foreign_keys"), 0);
  assert.equal(pragma(database, "trusted_schema"), 0);
  assert.equal(pragma(database, "query_only"), queryOnly);
}

function assertInsecurePath(operation: () => unknown): void {
  assert.throws(operation, (error: unknown) => {
    assert.ok(error instanceof SqliteControlPlaneError);
    assert.equal(error.code, "INSECURE_STATE_PATH");
    return true;
  });
}

function createWalDatabase(databasePath: string): DatabaseSync {
  const parent = nodePath.dirname(databasePath);
  fs.mkdirSync(parent, { recursive: true, mode: 0o700 });
  fs.chmodSync(parent, 0o700);
  const writer = new DatabaseSync(databasePath, {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  fs.chmodSync(databasePath, 0o600);
  writer.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    PRAGMA wal_autocheckpoint = 0;
    CREATE TABLE authority_probe (id INTEGER PRIMARY KEY, value TEXT NOT NULL) STRICT;
    INSERT INTO authority_probe (id, value) VALUES (1, 'first');
  `);
  return writer;
}

const PLATFORM_EXECUTION_CHECK_FRAGMENTS = Object.freeze([
  "check((prepared_route_idisnullandprepared_route_expires_at_msisnull)" +
    "or(prepared_route_idisnotnullandprepared_route_expires_at_msisnotnull))",
  "check((current_route_idisnullandcurrent_generationisnull" +
    "andcurrent_route_expires_at_msisnull)or(current_route_idisnotnull" +
    "andcurrent_generationisnotnullandcurrent_generation>0" +
    "andcurrent_route_expires_at_msisnotnull))",
  "check((running_mutation_idisnullandrunning_mutation_expires_at_msisnull)" +
    "or(running_mutation_idisnotnullandrunning_mutation_expires_at_msisnotnull))",
  "check(prepared_route_idisnullorprepared_route_id<>current_route_id)",
  "check(current_generationisnullornext_generation>current_generation)",
  "check(next_generation>0)",
  "check(revision>=0)",
]);

function openPlatformExecutionDecoy(constraints: string): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    CREATE TABLE platform_sessions (
      org_id TEXT NOT NULL,
      agent_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      PRIMARY KEY (org_id, agent_id, session_id)
    ) STRICT;
    CREATE TABLE platform_session_execution (
      org_id TEXT NOT NULL,
      agent_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      prepared_route_id TEXT,
      prepared_route_expires_at_ms INTEGER,
      current_route_id TEXT,
      current_generation INTEGER,
      current_route_expires_at_ms INTEGER,
      running_mutation_id TEXT,
      running_mutation_expires_at_ms INTEGER,
      next_generation INTEGER NOT NULL DEFAULT 1,
      committed_leaf_id TEXT,
      workspace_manifest_id TEXT,
      revision INTEGER NOT NULL DEFAULT 0,
      updated_at_ms INTEGER NOT NULL,
      PRIMARY KEY (org_id, agent_id, session_id),
      FOREIGN KEY (org_id, agent_id, session_id)
        REFERENCES platform_sessions(org_id, agent_id, session_id) ON DELETE RESTRICT,
      ${constraints}
    ) STRICT;
  `);
  return database;
}

function openPlatformExecutionFixture(): DatabaseSync {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  database.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA recursive_triggers = ON;
    CREATE TABLE platform_sessions (
      org_id TEXT NOT NULL,
      agent_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      PRIMARY KEY (org_id, agent_id, session_id)
    ) STRICT;
  `);
  createPlatformSessionExecutionSchema(database);
  return database;
}

function openPlatformExecutionVariant(mutate: (schemaSql: string) => string): DatabaseSync {
  const database = openPlatformExecutionFixture();
  const row = database.prepare(
    "SELECT sql FROM sqlite_schema WHERE type = 'table' AND name = 'platform_session_execution'",
  ).get() as { readonly sql: string };
  const mutated = mutate(row.sql);
  assert.notEqual(mutated, row.sql, "the schema mutation must alter the canonical DDL");
  database.exec("DROP TABLE platform_session_execution");
  database.exec(mutated);
  return database;
}

test("ordinary writer roles never create a missing parent or database", () => {
  const root = fixtureRoot();
  try {
    for (const [name, open] of ORDINARY_WRITERS) {
      const parent = nodePath.join(root, name.replaceAll(" ", "-"));
      const databasePath = nodePath.join(parent, "authority.sqlite");
      assert.equal(fs.existsSync(parent), false);

      let unexpectedDatabase: DatabaseSync | undefined;
      let openError: unknown;
      try {
        unexpectedDatabase = open(databasePath);
      } catch (error) {
        openError = error;
      } finally {
        unexpectedDatabase?.close();
      }

      assert.ok(openError instanceof SqliteControlPlaneError, `${name} must reject a missing path`);
      assert.equal(openError.code, "INSECURE_STATE_PATH");
      assert.equal(fs.existsSync(parent), false, `${name} must not create the parent`);
      assert.equal(fs.existsSync(databasePath), false, `${name} must not create the database`);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("ordinary writer roles remain writable on an existing secure WAL database", () => {
  const root = fixtureRoot();
  try {
    for (const [name, open] of ORDINARY_WRITERS) {
      const parent = nodePath.join(root, name.replaceAll(" ", "-"));
      const databasePath = nodePath.join(parent, "authority.sqlite");
      const setup = createWalDatabase(databasePath);
      setup.close();
      const beforeEntries = fs.readdirSync(parent).sort();

      const database = open(databasePath);
      try {
        assertPragmas(database, 0);
        assert.equal(String(pragma(database, "journal_mode")).toLowerCase(), "wal");
        assert.equal(pragma(database, "synchronous"), 2, `${name} must run at synchronous=FULL`);
        database.exec("INSERT INTO authority_probe (id, value) VALUES (2, 'writer')");
        assert.equal(
          database.prepare("SELECT count(*) AS count FROM authority_probe").get()!.count,
          2,
        );
      } finally {
        database.close();
      }

      assert.equal(mode(parent), 0o700, `${name} parent mode`);
      assert.equal(mode(databasePath), 0o600, `${name} database mode`);
      assert.deepEqual(fs.readdirSync(parent).sort(), beforeEntries, `${name} must not add path entries`);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test(
  "the authority connection contract is the first externally visible SQL operation",
  { concurrency: false },
  (t) => {
    const root = fixtureRoot();
    const databasePath = nodePath.join(root, "authority.sqlite");
    const setup = createWalDatabase(databasePath);
    setup.close();

    type ObservedSql = {
      readonly method: "exec" | "prepare";
      readonly sql: string;
    };
    type ExecMethod = DatabaseSync["exec"];
    type PrepareMethod = DatabaseSync["prepare"];

    const observed: ObservedSql[] = [];
    const nativeExec: ExecMethod = DatabaseSync.prototype.exec;
    const nativePrepare: PrepareMethod = DatabaseSync.prototype.prepare;

    t.mock.method(
      DatabaseSync.prototype,
      "exec",
      function (
        this: DatabaseSync,
        ...args: Parameters<ExecMethod>
      ): ReturnType<ExecMethod> {
        observed.push({ method: "exec", sql: args[0] });
        return nativeExec.apply(this, args);
      },
    );
    t.mock.method(
      DatabaseSync.prototype,
      "prepare",
      function (
        this: DatabaseSync,
        ...args: Parameters<PrepareMethod>
      ): ReturnType<PrepareMethod> {
        observed.push({ method: "prepare", sql: args[0] });
        return nativePrepare.apply(this, args);
      },
    );

    let database: DatabaseSync | undefined;
    try {
      database = openControlPlaneWriterDatabase(databasePath);
      assert.ok(observed.length > 1);
      assert.deepEqual(observed[0], {
        method: "exec",
        sql:
          "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; " +
          "PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; " +
          "PRAGMA trusted_schema = OFF;",
      });
      assert.deepEqual(observed[1], {
        method: "prepare",
        sql: "PRAGMA foreign_keys",
      });
    } finally {
      database?.close();
      t.mock.restoreAll();
      fs.rmSync(root, { recursive: true, force: true });
    }
  },
);

test("no operational writable opener can recreate a database unlinked after its fingerprint", () => {
  const root = fixtureRoot();
  const require = createRequire(import.meta.url);
  const mutableFs = require("node:fs") as { lstatSync: typeof fs.lstatSync };
  const realLstatSync = mutableFs.lstatSync;
  const writableOpeners: ReadonlyArray<readonly [string, DatabaseOpener]> = [
    ...ORDINARY_WRITERS,
    ["staged-restore writer", openControlPlaneStagedRestoreDatabase],
  ];

  try {
    for (const [name, open] of writableOpeners) {
      const parent = nodePath.join(root, name.replaceAll(" ", "-"));
      const databasePath = nodePath.join(parent, "authority.sqlite");
      const setup = createWalDatabase(databasePath);
      setup.close();
      let injectedRace = false;
      mutableFs.lstatSync = ((...args: unknown[]) => {
        const stat = (realLstatSync as (...values: unknown[]) => fs.Stats)(...args);
        const stack = new Error().stack ?? "";
        if (
          !injectedRace &&
          args[0] === databasePath &&
          stack.includes("assertExistingSecureControlPlaneDatabasePath")
        ) {
          fs.unlinkSync(databasePath);
          injectedRace = true;
        }
        return stat;
      }) as typeof fs.lstatSync;
      syncBuiltinESMExports();

      try {
        assert.throws(
          () => open(databasePath),
          (error: unknown) => {
            if (error instanceof SqliteControlPlaneError) {
              return error.code === "INSECURE_STATE_PATH";
            }
            const sqliteFailure = error as {
              readonly code?: unknown;
              readonly errcode?: unknown;
              readonly errstr?: unknown;
            };
            return error instanceof Error &&
              sqliteFailure.code === "ERR_SQLITE_ERROR" &&
              sqliteFailure.errcode === 14 &&
              sqliteFailure.errstr === "unable to open database file";
          },
          `${name} must fail the unlink race with the path-security classification`,
        );
        assert.equal(
          injectedRace,
          true,
          `${name} control must remove the file after the opener's fingerprint read`,
        );
        assert.equal(
          fs.existsSync(databasePath),
          false,
          `${name} must use SQLITE_OPEN_READWRITE without recreating the authority database`,
        );
      } finally {
        mutableFs.lstatSync = realLstatSync;
        syncBuiltinESMExports();
      }
    }
  } finally {
    mutableFs.lstatSync = realLstatSync;
    syncBuiltinESMExports();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("defer_foreign_keys is a load-bearing connection invariant", () => {
  const database = new DatabaseSync(":memory:", {
    allowExtension: false,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    database.exec(`
      PRAGMA foreign_keys = ON;
      CREATE TABLE authority_parent (id INTEGER PRIMARY KEY) STRICT;
      CREATE TABLE authority_child (
        id INTEGER PRIMARY KEY,
        parent_id INTEGER NOT NULL REFERENCES authority_parent(id)
      ) STRICT;
      BEGIN IMMEDIATE;
      PRAGMA defer_foreign_keys = ON;
    `);
    assert.equal(pragma(database, "defer_foreign_keys"), 1);
    database.exec("INSERT INTO authority_child (id, parent_id) VALUES (1, 99)");
    assert.deepEqual(
      database.prepare("PRAGMA foreign_key_check").all().map((row) => ({ ...row })),
      [{ table: "authority_child", rowid: 1, parent: "authority_parent", fkid: 0 }],
    );
    assert.throws(() => database.exec("COMMIT"), /foreign key constraint failed/i);
    database.exec("ROLLBACK");
    assert.equal(
      database.prepare("SELECT count(*) AS count FROM authority_child").get()!.count,
      0,
    );
  } finally {
    if (database.isTransaction) database.exec("ROLLBACK");
    database.close();
  }
});

test("all reader roles are native read-only, query-only, and observe live WAL commits", () => {
  const root = fixtureRoot();
  const databasePath = nodePath.join(root, "authority.sqlite");
  const writer = createWalDatabase(databasePath);
  const readers: DatabaseSync[] = [];
  try {
    for (const [name, open] of READERS) {
      const reader = open(databasePath);
      readers.push(reader);
      assertPragmas(reader, 1);
      assert.equal(String(pragma(reader, "journal_mode")).toLowerCase(), "wal");
      assert.deepEqual(
        reader.prepare("SELECT id, value FROM authority_probe ORDER BY id").all()
          .map((row) => ({ ...row })),
        [{ id: 1, value: "first" }],
      );
      assert.throws(
        () => reader.exec("INSERT INTO authority_probe (id, value) VALUES (99, 'forbidden')"),
        /read-?only/i,
        `${name} must refuse writes`,
      );
    }

    writer.exec("INSERT INTO authority_probe (id, value) VALUES (2, 'uncheckpointed')");
    for (const reader of readers) {
      assert.deepEqual(
        reader.prepare("SELECT id, value FROM authority_probe ORDER BY id").all()
          .map((row) => ({ ...row })),
        [
          { id: 1, value: "first" },
          { id: 2, value: "uncheckpointed" },
        ],
      );
    }
  } finally {
    for (const reader of readers) reader.close();
    writer.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("the staged-restore role opens only an existing secure database and remains a writer", () => {
  const root = fixtureRoot();
  const databasePath = nodePath.join(root, "staged.sqlite");
  const setup = new DatabaseSync(databasePath);
  setup.exec("CREATE TABLE restore_probe (id INTEGER PRIMARY KEY) STRICT;");
  setup.close();
  fs.chmodSync(databasePath, 0o600);
  const beforeEntries = fs.readdirSync(root).sort();
  try {
    const database = openControlPlaneStagedRestoreDatabase(databasePath);
    try {
      assertPragmas(database, 0);
      assert.equal(String(pragma(database, "journal_mode")).toLowerCase(), "delete");
      assert.deepEqual(fs.readdirSync(root).sort(), beforeEntries);
      database.exec("INSERT INTO restore_probe (id) VALUES (1)");
      assert.deepEqual(
        database.prepare("SELECT id FROM restore_probe").all().map((row) => ({ ...row })),
        [{ id: 1 }],
      );
    } finally {
      database.close();
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("live writer and reader roles reject a non-WAL database without changing it", () => {
  const root = fixtureRoot();
  const databasePath = nodePath.join(root, "delete-journal.sqlite");
  const setup = new DatabaseSync(databasePath);
  setup.exec(`
    PRAGMA user_version = 73;
    CREATE TABLE journal_probe (id INTEGER PRIMARY KEY, value TEXT NOT NULL) STRICT;
    INSERT INTO journal_probe (id, value) VALUES (1, 'unchanged');
  `);
  setup.close();
  fs.chmodSync(databasePath, 0o600);
  try {
    for (const [name, open] of LIVE_WAL_OPENERS) {
      let unexpectedDatabase: DatabaseSync | undefined;
      try {
        assert.throws(
          () => {
            unexpectedDatabase = open(databasePath);
          },
          /requires an initialized live WAL database/,
          name,
        );
      } finally {
        unexpectedDatabase?.close();
      }
      const audit = new DatabaseSync(databasePath, { readOnly: true });
      try {
        assert.equal(String(pragma(audit, "journal_mode")).toLowerCase(), "delete");
        assert.equal(pragma(audit, "user_version"), 73);
        assert.deepEqual(
          audit.prepare("SELECT id, value FROM journal_probe").all().map((row) => ({ ...row })),
          [{ id: 1, value: "unchanged" }],
        );
      } finally {
        audit.close();
      }
      assert.deepEqual(fs.readdirSync(root).sort(), ["delete-journal.sqlite"]);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("existing-only roles reject missing, noncanonical, root-parent, and symlink paths", () => {
  const root = fixtureRoot();
  const databasePath = nodePath.join(root, "authority.sqlite");
  const writer = createWalDatabase(databasePath);
  writer.close();
  const missingPath = nodePath.join(root, "missing.sqlite");
  const noncanonicalPath = `${root}${nodePath.sep}nested${nodePath.sep}..${nodePath.sep}authority.sqlite`;
  const rootParentPath = nodePath.join(nodePath.parse(root).root, "agent-platform-authority.sqlite");
  const symlinkPath = nodePath.join(root, "authority-link.sqlite");
  fs.symlinkSync(databasePath, symlinkPath);
  const realAncestor = nodePath.join(root, "real-ancestor");
  const realParent = nodePath.join(realAncestor, "nested");
  fs.mkdirSync(realParent, { recursive: true, mode: 0o700 });
  fs.chmodSync(realAncestor, 0o700);
  fs.chmodSync(realParent, 0o700);
  const ancestorDatabasePath = nodePath.join(realParent, "authority.sqlite");
  const ancestorWriter = createWalDatabase(ancestorDatabasePath);
  ancestorWriter.close();
  const aliasAncestor = nodePath.join(root, "alias-ancestor");
  fs.symlinkSync(realAncestor, aliasAncestor);
  const ancestorSymlinkPath = nodePath.join(aliasAncestor, "nested", "authority.sqlite");
  const missingBelowAncestorSymlink = nodePath.join(aliasAncestor, "creating-writer", "authority.sqlite");
  try {
    for (const [name, open] of EXISTING_ONLY_OPENERS) {
      assertInsecurePath(() => open(missingPath));
      assert.equal(fs.existsSync(missingPath), false, `${name} must not create a missing database`);
      assertInsecurePath(() => open(noncanonicalPath));
      assertInsecurePath(() => open(rootParentPath));
      assertInsecurePath(() => open(symlinkPath));
      assertInsecurePath(() => open(ancestorSymlinkPath));
      assert.equal(fs.lstatSync(symlinkPath).isSymbolicLink(), true);
      assert.equal(fs.lstatSync(aliasAncestor).isSymbolicLink(), true);
    }
    for (const [name, open] of ORDINARY_WRITERS) {
      assertInsecurePath(() => open(missingBelowAncestorSymlink));
      assert.equal(
        fs.existsSync(nodePath.join(realAncestor, "creating-writer")),
        false,
        `${name} must reject an untrusted ancestor symlink before creating directories`,
      );
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("existing-only roles reject insecure ownership or modes without repairing them", () => {
  const root = fixtureRoot();
  const databasePath = nodePath.join(root, "authority.sqlite");
  const writer = createWalDatabase(databasePath);
  writer.close();
  try {
    fs.chmodSync(databasePath, 0o640);
    for (const [name, open] of EXISTING_ONLY_OPENERS) {
      assertInsecurePath(() => open(databasePath));
      assert.equal(mode(databasePath), 0o640, `${name} must not chmod the database`);
    }
    fs.chmodSync(databasePath, 0o600);

    fs.chmodSync(root, 0o750);
    for (const [name, open] of EXISTING_ONLY_OPENERS) {
      assertInsecurePath(() => open(databasePath));
      assert.equal(mode(root), 0o750, `${name} must not chmod the parent`);
    }
    fs.chmodSync(root, 0o700);

    const hardlinkPath = nodePath.join(root, "authority-hardlink.sqlite");
    fs.linkSync(databasePath, hardlinkPath);
    try {
      for (const [name, open] of EXISTING_ONLY_OPENERS) {
        assertInsecurePath(() => open(databasePath));
        assert.equal(fs.lstatSync(databasePath).nlink, 2, `${name} must not accept or repair a hard-linked DB`);
      }
    } finally {
      fs.unlinkSync(hardlinkPath);
    }

    if (typeof process.getuid === "function") {
      const getuid = process.getuid;
      Object.defineProperty(process, "getuid", {
        configurable: true,
        enumerable: true,
        writable: true,
        value: () => getuid() + 1,
      });
      try {
        for (const [, open] of EXISTING_ONLY_OPENERS) assertInsecurePath(() => open(databasePath));
      } finally {
        Object.defineProperty(process, "getuid", {
          configurable: true,
          enumerable: true,
          writable: true,
          value: getuid,
        });
      }
      assert.equal(mode(root), 0o700);
      assert.equal(mode(databasePath), 0o600);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("the product/O12 assertion rejects comment and quoted-constraint CHECK decoys", () => {
  const variants = [
    PLATFORM_EXECUTION_CHECK_FRAGMENTS.map((fragment) => `/* ${fragment} */`).join("\n") +
      "\nCHECK (1)",
    PLATFORM_EXECUTION_CHECK_FRAGMENTS
      .map((fragment) => `CONSTRAINT "${fragment}" CHECK (1)`)
      .join(",\n"),
  ];
  for (const constraints of variants) {
    const database = openPlatformExecutionDecoy(constraints);
    try {
      assert.throws(
        () => assertPlatformSessionExecutionSchema(database),
        /does not match the required product\/O12 contract/,
      );
    } finally {
      database.close();
    }
  }
});

test("the product/O12 assertion rejects TEMP shadows and attached triggers", () => {
  for (const statement of [
    "CREATE TEMP TABLE PLATFORM_SESSION_EXECUTION (org_id TEXT)",
    `CREATE TEMP TRIGGER unexpected_temp_product_execution_trigger
       BEFORE UPDATE ON main.platform_session_execution BEGIN SELECT 1; END`,
  ]) {
    const database = new DatabaseSync(":memory:", {
      allowExtension: false,
      enableDoubleQuotedStringLiterals: false,
    });
    try {
      database.exec("PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON");
      database.exec(`
        CREATE TABLE platform_sessions (
          org_id TEXT NOT NULL,
          agent_id TEXT NOT NULL,
          session_id TEXT NOT NULL,
          PRIMARY KEY (org_id, agent_id, session_id)
        ) STRICT;
      `);
      createPlatformSessionExecutionSchema(database);
      database.exec(statement);
      assert.throws(
        () => assertPlatformSessionExecutionSchema(database),
        /rejects TEMP objects/,
      );
    } finally {
      database.close();
    }
  }
});

test("the product/O12 assertion rejects every structural widening of its table", () => {
  const variants: ReadonlyArray<readonly [string, (sql: string) => string]> = [
    ["non-STRICT table", (sql) => sql.replace(/\) STRICT$/, ")")],
    ["NOCASE identity", (sql) => sql.replace(
      "org_id TEXT NOT NULL",
      "org_id TEXT COLLATE NOCASE NOT NULL",
    )],
    ["extra UNIQUE", (sql) => sql.replace(
      "PRIMARY KEY (org_id, agent_id, session_id),",
      "UNIQUE (updated_at_ms),\n      PRIMARY KEY (org_id, agent_id, session_id),",
    )],
    ["extra CHECK", (sql) => sql.replace(
      "PRIMARY KEY (org_id, agent_id, session_id),",
      "CHECK (updated_at_ms >= 0),\n      PRIMARY KEY (org_id, agent_id, session_id),",
    )],
    ["ON UPDATE CASCADE", (sql) => sql.replace(
      "ON DELETE RESTRICT,",
      "ON UPDATE CASCADE ON DELETE RESTRICT,",
    )],
    ["deferred parent FK", (sql) => sql.replace(
      "ON DELETE RESTRICT,",
      "ON DELETE RESTRICT DEFERRABLE INITIALLY DEFERRED,",
    )],
    ["next-generation default", (sql) => sql.replace(
      "next_generation INTEGER NOT NULL DEFAULT 1",
      "next_generation INTEGER NOT NULL DEFAULT 2",
    )],
    ["revision default", (sql) => sql.replace(
      "revision INTEGER NOT NULL DEFAULT 0",
      "revision INTEGER NOT NULL DEFAULT 1",
    )],
  ];
  for (const [name, mutate] of variants) {
    const database = openPlatformExecutionVariant(mutate);
    try {
      assert.throws(
        () => assertPlatformSessionExecutionSchema(database),
        /does not match the required product\/O12 contract/,
        name,
      );
    } finally {
      database.close();
    }
  }
});

test("the product/O12 assertion independently rejects every weakened CHECK", () => {
  const checks: ReadonlyArray<readonly [string, string]> = [
    ["CHECK (next_generation > 0)", "CHECK (1)"],
    ["CHECK (revision >= 0)", "CHECK (1)"],
    ["(prepared_route_id IS NULL AND prepared_route_expires_at_ms IS NULL)", "(1)"],
    [
      "(current_route_id IS NULL AND current_generation IS NULL AND current_route_expires_at_ms IS NULL)",
      "(1)",
    ],
    ["(running_mutation_id IS NULL AND running_mutation_expires_at_ms IS NULL)", "(1)"],
    ["CHECK (prepared_route_id IS NULL OR prepared_route_id <> current_route_id)", "CHECK (1)"],
    ["CHECK (current_generation IS NULL OR next_generation > current_generation)", "CHECK (1)"],
  ];
  for (const [check, replacement] of checks) {
    const database = openPlatformExecutionVariant((sql) => sql.replace(check, replacement));
    try {
      assert.throws(
        () => assertPlatformSessionExecutionSchema(database),
        /does not match the required product\/O12 contract/,
        check,
      );
    } finally {
      database.close();
    }
  }
});

test("the product/O12 assertion rejects persistent auxiliaries with case-varied targets", () => {
  const database = openPlatformExecutionFixture();
  try {
    database.exec(`
      CREATE TRIGGER unexpected_uppercase_execution_trigger
      BEFORE UPDATE ON PLATFORM_SESSION_EXECUTION BEGIN SELECT 1; END;
    `);
    assert.throws(
      () => assertPlatformSessionExecutionSchema(database),
      /does not match the required product\/O12 contract/,
    );
  } finally {
    database.close();
  }
});
