import assert from "node:assert/strict";
import { spawn, type ChildProcess } from "node:child_process";
import fsDefault, * as fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import * as os from "node:os";
import * as nodePath from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";

import BetterSqlite3 from "better-sqlite3";

import {
  classifyEligibleEmptyPublicationDatabase,
  type ControlPlanePublicationBootstrapReadSql,
  ControlPlanePublicationBootstrapError,
  prepareControlPlanePublicationConnection,
} from "./control-plane-publication-bootstrap.ts";
import {
  disposeConfiguredPublicationConnection,
} from "./control-plane-publication-kernel.ts";
import { SqliteControlPlaneError } from "./sqlite-control-plane.ts";

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

function fixtureRoot(): string {
  const root = fs.mkdtempSync(nodePath.join(os.tmpdir(), "publication-bootstrap-"));
  fs.chmodSync(root, 0o700);
  return root;
}

function databasePath(root: string): string {
  return nodePath.join(root, "authority.sqlite");
}

function mode(path: string): number {
  return fs.lstatSync(path).mode & 0o7777;
}

function pragma(database: BetterSqlite3.Database, name: string): number | string {
  const value = database.pragma(name, { simple: true });
  assert.ok(typeof value === "number" || typeof value === "string");
  return value;
}

function readFacade(
  database: BetterSqlite3.Database,
): ControlPlanePublicationBootstrapReadSql {
  return Object.freeze({
    readDatabaseList() {
      return database.pragma("database_list") as Array<{
        readonly name: unknown;
        readonly file: unknown;
      }>;
    },
    queryOne<Row extends object>(sql: string, bindings = []): Row | undefined {
      const statement = database.prepare(sql);
      assert.equal(statement.readonly, true);
      return statement.get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(sql: string, bindings = []): readonly Row[] {
      const statement = database.prepare(sql);
      assert.equal(statement.readonly, true);
      return statement.all(...bindings) as Row[];
    },
  });
}

function createEmptyFile(path: string, fileMode = 0o600): void {
  const descriptor = fs.openSync(
    path,
    fs.constants.O_CREAT |
      fs.constants.O_EXCL |
      fs.constants.O_RDWR |
      fs.constants.O_NOFOLLOW,
    fileMode,
  );
  fs.closeSync(descriptor);
}

function assertInsecurePath(run: () => unknown): void {
  assert.throws(run, (error: unknown) =>
    error instanceof SqliteControlPlaneError && error.code === "INSECURE_STATE_PATH"
  );
}

function inspect(path: string): BetterSqlite3.Database {
  return new BetterSqlite3(path, { fileMustExist: true });
}

test("fresh bootstrap creates only a secure main file and returns an opaque configured handle", (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);

  const connection = prepareControlPlanePublicationConnection(path);
  assert.equal(fs.existsSync(path), true);
  assert.equal(mode(root), 0o700);
  assert.equal(mode(path), 0o600);
  assert.equal(fs.lstatSync(path).isFile(), true);
  assert.equal(fs.lstatSync(path).isSymbolicLink(), false);
  assert.equal(fs.lstatSync(path).nlink, 1);
  if (typeof process.getuid === "function") {
    assert.equal(fs.lstatSync(root).uid, process.getuid());
    assert.equal(fs.lstatSync(path).uid, process.getuid());
  }
  // No WAL write transaction has run yet; under the pinned driver, the
  // readback/adoption checks leave transient -wal/-shm sidecars absent here.
  assert.deepEqual(fs.readdirSync(root), ["authority.sqlite"]);

  disposeConfiguredPublicationConnection(connection);
  const database = inspect(path);
  try {
    assert.equal(String(pragma(database, "journal_mode")).toLowerCase(), "wal");
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(database)),
      { kind: "ELIGIBLE_EMPTY", shape: "ROLLED_BACK_HEADER" },
    );
    assert.deepEqual(
      database.prepare("SELECT name FROM main.sqlite_schema WHERE sql IS NOT NULL").all(),
      [],
    );
  } finally {
    database.close();
  }
});

test("eligible-empty classification admits only zero-page and exact WAL header residue", (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const zeroPath = databasePath(root);
  createEmptyFile(zeroPath);

  const zero = inspect(zeroPath);
  try {
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(zero)),
      { kind: "ELIGIBLE_EMPTY", shape: "ZERO_PAGE" },
    );
  } finally {
    zero.close();
  }

  const connection = prepareControlPlanePublicationConnection(zeroPath);
  disposeConfiguredPublicationConnection(connection);
  const residue = inspect(zeroPath);
  try {
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(residue)),
      { kind: "ELIGIBLE_EMPTY", shape: "ROLLED_BACK_HEADER" },
    );
  } finally {
    residue.close();
  }
});

test("an existing rolled-back WAL header is adopted without another WAL assignment", { concurrency: false }, (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  const initial = prepareControlPlanePublicationConnection(path);
  disposeConfiguredPublicationConnection(initial);
  const bytesBefore = fs.readFileSync(path);
  const nativePragma = BetterSqlite3.prototype.pragma;
  let transitionAttempts = 0;
  BetterSqlite3.prototype.pragma = function (
    this: BetterSqlite3.Database,
    ...args: Parameters<typeof nativePragma>
  ) {
    if (args[0] === "journal_mode = WAL") transitionAttempts += 1;
    return Reflect.apply(nativePragma, this, args);
  } as typeof nativePragma;
  try {
    const reopened = prepareControlPlanePublicationConnection(path);
    disposeConfiguredPublicationConnection(reopened);
  } finally {
    BetterSqlite3.prototype.pragma = nativePragma;
  }
  assert.equal(transitionAttempts, 0);
  assert.deepEqual(fs.readFileSync(path), bytesBefore);
});

test("every frozen eligible-empty header dimension is independently load-bearing", async (t) => {
  const exactHeader = Object.freeze({
    schema_version: 0,
    user_version: 0,
    application_id: 0,
    page_count: 0,
    freelist_count: 0,
    page_size: 4096,
    auto_vacuum: 0,
    encoding: "UTF-8",
    journal_mode: "delete",
  });
  const cases: readonly [string, Readonly<Record<string, unknown>>][] = [
    ["schema cookie", { schema_version: 1 }],
    ["user cookie", { user_version: 1 }],
    ["application cookie", { application_id: 1 }],
    ["page count", { page_count: 2 }],
    ["freelist", { freelist_count: 1 }],
    ["page size", { page_size: 8192 }],
    ["auto vacuum", { auto_vacuum: 1 }],
    ["encoding", { encoding: "UTF-16le" }],
    ["one-page non-WAL residue", { page_count: 1, journal_mode: "delete" }],
  ];

  for (const [name, mutation] of cases) {
    await t.test(name, () => {
      let queryOneCall = 0;
      const read: ControlPlanePublicationBootstrapReadSql = Object.freeze({
        readDatabaseList() {
          return [{ name: "main", file: "/secure/authority.sqlite" }];
        },
        queryOne<Row extends object>(): Row | undefined {
          queryOneCall += 1;
          if (queryOneCall === 1) {
            return { ...exactHeader, ...mutation } as Row;
          }
          return undefined;
        },
        queryAll<Row extends object>(): readonly Row[] {
          return [] as Row[];
        },
      });
      assert.deepEqual(
        classifyEligibleEmptyPublicationDatabase(read),
        { kind: "NONEMPTY" },
      );
      assert.equal(queryOneCall, 3, "classifier must still close main and TEMP object state");
    });
  }
});

test("real SQLite header residues stay nonempty, non-WAL, and byte-identical on refusal", async (t) => {
  const cases = [
    {
      name: "user_version",
      setup(database: BetterSqlite3.Database): void {
        database.pragma("user_version = 1");
      },
      assertHeader(database: BetterSqlite3.Database): void {
        assert.equal(pragma(database, "user_version"), 1);
      },
    },
    {
      name: "application_id",
      setup(database: BetterSqlite3.Database): void {
        database.pragma("application_id = 1");
      },
      assertHeader(database: BetterSqlite3.Database): void {
        assert.equal(pragma(database, "application_id"), 1);
      },
    },
    {
      name: "8192-byte page size",
      setup(database: BetterSqlite3.Database): void {
        database.pragma("page_size = 8192");
        database.pragma("user_version = 1");
        database.pragma("user_version = 0");
      },
      assertHeader(database: BetterSqlite3.Database): void {
        assert.equal(pragma(database, "page_size"), 8192);
      },
    },
    {
      name: "full auto-vacuum",
      setup(database: BetterSqlite3.Database): void {
        database.pragma("auto_vacuum = FULL");
        database.pragma("user_version = 1");
        database.pragma("user_version = 0");
      },
      assertHeader(database: BetterSqlite3.Database): void {
        assert.equal(pragma(database, "auto_vacuum"), 1);
      },
    },
    {
      name: "UTF-16le encoding",
      setup(database: BetterSqlite3.Database): void {
        database.pragma("encoding = 'UTF-16le'");
        database.exec("CREATE TABLE encoding_anchor (value TEXT); DROP TABLE encoding_anchor;");
      },
      assertHeader(database: BetterSqlite3.Database): void {
        assert.equal(pragma(database, "encoding"), "UTF-16le");
      },
    },
    {
      name: "one-page DELETE residue",
      setup(database: BetterSqlite3.Database): void {
        database.pragma("user_version = 1");
        database.pragma("user_version = 0");
      },
      assertHeader(database: BetterSqlite3.Database): void {
        assert.equal(pragma(database, "page_count"), 1);
        assert.equal(pragma(database, "schema_version"), 0);
      },
    },
    {
      name: "freelist-page residue",
      setup(database: BetterSqlite3.Database): void {
        database.exec(`
          CREATE TABLE discarded (value BLOB);
          INSERT INTO discarded(value) VALUES (zeroblob(32768));
          DROP TABLE discarded;
        `);
      },
      assertHeader(database: BetterSqlite3.Database): void {
        const count = pragma(database, "freelist_count");
        assert.ok(typeof count === "number" && count > 0);
      },
    },
  ] as const;

  for (const fixture of cases) {
    await t.test(fixture.name, (subtest) => {
      const root = fixtureRoot();
      subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
      const path = databasePath(root);
      createEmptyFile(path);
      const setup = inspect(path);
      fixture.setup(setup);
      fixture.assertHeader(setup);
      assert.equal(String(pragma(setup, "journal_mode")).toLowerCase(), "delete");
      assert.deepEqual(
        classifyEligibleEmptyPublicationDatabase(readFacade(setup)),
        { kind: "NONEMPTY" },
      );
      setup.close();
      const bytesBefore = fs.readFileSync(path);

      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof ControlPlanePublicationBootstrapError &&
          error.code === "NON_WAL_NONEMPTY_DATABASE",
      );
      assert.deepEqual(fs.readFileSync(path), bytesBefore);
      const reopened = inspect(path);
      try {
        fixture.assertHeader(reopened);
        assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "delete");
        assert.deepEqual(
          classifyEligibleEmptyPublicationDatabase(readFacade(reopened)),
          { kind: "NONEMPTY" },
        );
      } finally {
        reopened.close();
      }
    });
  }
});

test("empty-looking create/drop residue is not eligible and is never changed to WAL", (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  createEmptyFile(path);
  const setup = inspect(path);
  setup.exec("CREATE TABLE residue (value TEXT); DROP TABLE residue;");
  assert.deepEqual(setup.prepare("SELECT name FROM main.sqlite_schema").all(), []);
  assert.notEqual(pragma(setup, "schema_version"), 0);
  setup.close();

  assert.throws(
    () => prepareControlPlanePublicationConnection(path),
    (error: unknown) =>
      error instanceof ControlPlanePublicationBootstrapError &&
      error.code === "NON_WAL_NONEMPTY_DATABASE",
  );
  const reopened = inspect(path);
  try {
    assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "delete");
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(reopened)),
      { kind: "NONEMPTY" },
    );
  } finally {
    reopened.close();
  }
});

test("nonempty WAL reaches only the opaque configured-handle boundary", (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  createEmptyFile(path);
  const setup = inspect(path);
  setup.pragma("journal_mode = WAL");
  setup.exec(`
    CREATE TABLE partial_v12_decoy (value TEXT) STRICT;
    INSERT INTO partial_v12_decoy(value) VALUES ('retained-before-bootstrap');
  `);
  setup.close();
  const mainBytesBefore = fs.readFileSync(path);

  const connection = prepareControlPlanePublicationConnection(path);
  disposeConfiguredPublicationConnection(connection);
  assert.deepEqual(
    fs.readFileSync(path),
    mainBytesBefore,
    "preflight/configuration must not rewrite nonempty WAL main bytes",
  );

  const reopened = inspect(path);
  try {
    assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "wal");
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(reopened)),
      { kind: "NONEMPTY" },
    );
    assert.deepEqual(
      reopened.prepare(
        `SELECT name, sql FROM main.sqlite_schema
          WHERE type = 'table' ORDER BY name COLLATE BINARY`,
      ).all(),
      [{
        name: "partial_v12_decoy",
        sql: "CREATE TABLE partial_v12_decoy (value TEXT) STRICT",
      }],
      "bootstrap must not classify, repair, or publish a nonempty WAL database",
    );
    assert.deepEqual(
      reopened.prepare("SELECT value FROM partial_v12_decoy").all(),
      [{ value: "retained-before-bootstrap" }],
    );
  } finally {
    reopened.close();
  }
});

test("classifier refuses TEMP objects and raw auxiliary attachments despite a shadowing attached table", (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  createEmptyFile(path);
  const database = inspect(path);
  try {
    database.exec("CREATE TEMP TABLE shadow (value TEXT)");
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(database)),
      { kind: "NONEMPTY" },
    );
    database.exec("DROP TABLE temp.shadow");
    database.exec("ATTACH ':memory:' AS auxiliary");
    database.exec(`
      CREATE TABLE auxiliary.pragma_database_list (
        seq INTEGER,
        name TEXT,
        file TEXT
      );
      INSERT INTO auxiliary.pragma_database_list(seq, name, file)
      VALUES
        (0, 'main', '/forged/main.sqlite'),
        (1, 'temp', '');
    `);
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(database)),
      { kind: "NONEMPTY" },
    );
  } finally {
    database.close();
  }
});

test("bootstrap rejects noncanonical, insecure-mode, symlink, and hardlinked paths without repair", (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  assertInsecurePath(() => prepareControlPlanePublicationConnection("relative/authority.sqlite"));
  assertInsecurePath(() =>
    prepareControlPlanePublicationConnection(
      `${root}${nodePath.sep}..${nodePath.sep}${nodePath.basename(root)}${nodePath.sep}authority.sqlite`,
    )
  );

  const missingParent = nodePath.join(root, "missing-parent");
  assertInsecurePath(() =>
    prepareControlPlanePublicationConnection(nodePath.join(missingParent, "authority.sqlite"))
  );
  assert.equal(fs.existsSync(missingParent), false);

  const looseParent = nodePath.join(root, "loose-parent");
  fs.mkdirSync(looseParent, { mode: 0o755 });
  assertInsecurePath(() =>
    prepareControlPlanePublicationConnection(nodePath.join(looseParent, "authority.sqlite"))
  );
  assert.equal(mode(looseParent), 0o755);
  assert.equal(
    fs.existsSync(nodePath.join(looseParent, "authority.sqlite")),
    false,
    "an insecure parent must be rejected before O_CREAT",
  );

  const wrongModePath = nodePath.join(root, "wrong-mode.sqlite");
  createEmptyFile(wrongModePath, 0o644);
  assertInsecurePath(() => prepareControlPlanePublicationConnection(wrongModePath));
  assert.equal(mode(wrongModePath), 0o644);

  const inaccessibleModePath = nodePath.join(root, "mode-zero.sqlite");
  createEmptyFile(inaccessibleModePath, 0o600);
  fs.chmodSync(inaccessibleModePath, 0o000);
  assertInsecurePath(() => prepareControlPlanePublicationConnection(inaccessibleModePath));
  assert.equal(mode(inaccessibleModePath), 0o000, "an existing file is never chmodded or repaired");

  const targetPath = nodePath.join(root, "target.sqlite");
  createEmptyFile(targetPath);
  const symlinkPath = nodePath.join(root, "symlink.sqlite");
  fs.symlinkSync(targetPath, symlinkPath);
  assertInsecurePath(() => prepareControlPlanePublicationConnection(symlinkPath));
  assert.equal(fs.lstatSync(symlinkPath).isSymbolicLink(), true);

  const linkedPath = nodePath.join(root, "linked.sqlite");
  fs.linkSync(targetPath, linkedPath);
  assert.equal(fs.lstatSync(targetPath).nlink, 2);
  assertInsecurePath(() => prepareControlPlanePublicationConnection(targetPath));
  assertInsecurePath(() => prepareControlPlanePublicationConnection(linkedPath));
  assert.equal(fs.lstatSync(targetPath).nlink, 2);

  const symlinkParent = nodePath.join(root, "parent-link");
  const realParent = nodePath.join(root, "real-parent");
  fs.mkdirSync(realParent, { mode: 0o700 });
  fs.symlinkSync(realParent, symlinkParent);
  assertInsecurePath(() =>
    prepareControlPlanePublicationConnection(nodePath.join(symlinkParent, "authority.sqlite"))
  );
  assert.equal(
    fs.existsSync(nodePath.join(realParent, "authority.sqlite")),
    false,
    "a symlinked parent must be rejected before creating through it",
  );
});

test("fresh exclusive creation establishes exact mode 0600 despite ambient umask", { concurrency: false }, (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  const previousUmask = process.umask(0o777);
  let connection: ReturnType<typeof prepareControlPlanePublicationConnection> | undefined;
  try {
    connection = prepareControlPlanePublicationConnection(path);
  } finally {
    process.umask(previousUmask);
  }
  assert.ok(connection);
  disposeConfiguredPublicationConnection(connection);
  assert.equal(mode(path), 0o600);
  assert.equal(fs.lstatSync(path).nlink, 1);
});

test("a contender that sees the pre-hardened inode fails closed and a later full retry succeeds", { concurrency: false }, (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  const nativeFchmod = fsDefault.fchmodSync;
  const previousUmask = process.umask(0o777);
  let contenderFailure: unknown;
  let observedPreHardenMode: number | undefined;
  let intercepted = false;
  fsDefault.fchmodSync = (descriptor, fileMode) => {
    if (!intercepted) {
      intercepted = true;
      observedPreHardenMode = mode(path);
      try {
        prepareControlPlanePublicationConnection(path);
      } catch (error) {
        contenderFailure = error;
      }
    }
    nativeFchmod(descriptor, fileMode);
  };
  syncBuiltinESMExports();
  let winner: ReturnType<typeof prepareControlPlanePublicationConnection> | undefined;
  try {
    winner = prepareControlPlanePublicationConnection(path);
  } finally {
    fsDefault.fchmodSync = nativeFchmod;
    syncBuiltinESMExports();
    process.umask(previousUmask);
  }
  assert.ok(winner);
  assert.equal(
    observedPreHardenMode,
    0o000,
    "the contender must observe the umask-filtered inode before descriptor hardening",
  );
  assert.ok(contenderFailure instanceof SqliteControlPlaneError);
  assert.equal(contenderFailure.code, "INSECURE_STATE_PATH");
  disposeConfiguredPublicationConnection(winner);
  assert.equal(mode(path), 0o600);

  const retry = prepareControlPlanePublicationConnection(path);
  disposeConfiguredPublicationConnection(retry);
});

test("new-file descriptor cleanup preserves hardening failures and closes exactly once", { concurrency: false }, async (t) => {
  await t.test("raw fchmod primary plus close failure", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativeFchmod = fsDefault.fchmodSync;
    const nativeClose = fsDefault.closeSync;
    const hardeningFailure = Object.assign(
      new Error("injected descriptor fchmod failure"),
      { code: "EIO" },
    );
    const closeFailure = new Error("injected descriptor close failure");
    let closeAttempts = 0;
    fsDefault.fchmodSync = () => {
      throw hardeningFailure;
    };
    fsDefault.closeSync = (descriptor) => {
      closeAttempts += 1;
      nativeClose(descriptor);
      throw closeFailure;
    };
    syncBuiltinESMExports();
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) => {
          if (!(error instanceof SqliteControlPlaneError) ||
              error.code !== "INSECURE_STATE_PATH") {
            return false;
          }
          assert.ok(error.cause instanceof AggregateError);
          assert.equal(error.cause.message, "publication bootstrap cleanup failure");
          assert.equal(error.cause.errors.length, 2);
          const wrappedHardening = error.cause.errors[0];
          assert.ok(wrappedHardening instanceof SqliteControlPlaneError);
          assert.equal(wrappedHardening.code, "INSECURE_STATE_PATH");
          assert.match(wrappedHardening.message, /fchmod.*EIO/u);
          assert.equal(wrappedHardening.cause, hardeningFailure);
          assert.equal(error.cause.errors[1], closeFailure);
          return true;
        },
      );
    } finally {
      fsDefault.fchmodSync = nativeFchmod;
      fsDefault.closeSync = nativeClose;
      syncBuiltinESMExports();
    }
    assert.equal(closeAttempts, 1);
    assert.equal(fs.existsSync(path), true);
    assert.equal(mode(path), 0o600);
  });

  await t.test("raw fstat failure", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativeFstat = fsDefault.fstatSync;
    const nativeClose = fsDefault.closeSync;
    const hardeningFailure = Object.assign(
      new Error("injected descriptor fstat failure"),
      { code: "EIO" },
    );
    let closeAttempts = 0;
    fsDefault.fstatSync = () => {
      throw hardeningFailure;
    };
    fsDefault.closeSync = (descriptor) => {
      closeAttempts += 1;
      nativeClose(descriptor);
    };
    syncBuiltinESMExports();
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof SqliteControlPlaneError &&
          error.code === "INSECURE_STATE_PATH" &&
          /fstat.*EIO/u.test(error.message) &&
          error.cause === hardeningFailure,
      );
    } finally {
      fsDefault.fstatSync = nativeFstat;
      fsDefault.closeSync = nativeClose;
      syncBuiltinESMExports();
    }
    assert.equal(closeAttempts, 1);
    assert.equal(fs.existsSync(path), true);
    assert.equal(mode(path), 0o600);
  });

  await t.test("close failure without a hardening primary", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativeClose = fsDefault.closeSync;
    const closeFailure = new Error("injected descriptor-only close failure");
    let closeAttempts = 0;
    fsDefault.closeSync = (descriptor) => {
      closeAttempts += 1;
      nativeClose(descriptor);
      throw closeFailure;
    };
    syncBuiltinESMExports();
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof ControlPlanePublicationBootstrapError &&
          error.code === "CLEANUP_FAILED" &&
          error.cause === closeFailure,
      );
    } finally {
      fsDefault.closeSync = nativeClose;
      syncBuiltinESMExports();
    }
    assert.equal(closeAttempts, 1);
    assert.equal(fs.existsSync(path), true);
    assert.equal(mode(path), 0o600);
  });
});

test("path identity replacement during connection setup fails closed and preserves both files", { concurrency: false }, (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  const displaced = nodePath.join(root, "displaced.sqlite");
  createEmptyFile(path);

  const nativePragma = BetterSqlite3.prototype.pragma;
  let swapped = false;
  BetterSqlite3.prototype.pragma = function (
    this: BetterSqlite3.Database,
    ...args: Parameters<typeof nativePragma>
  ) {
    if (!swapped) {
      swapped = true;
      fs.renameSync(path, displaced);
      createEmptyFile(path);
    }
    return Reflect.apply(nativePragma, this, args);
  } as typeof nativePragma;
  try {
    assertInsecurePath(() => prepareControlPlanePublicationConnection(path));
  } finally {
    BetterSqlite3.prototype.pragma = nativePragma;
  }

  assert.equal(swapped, true);
  assert.equal(fs.existsSync(path), true);
  assert.equal(fs.existsSync(displaced), true);
  assert.notEqual(fs.lstatSync(path).ino, fs.lstatSync(displaced).ino);
  assert.equal(mode(path), 0o600);
  assert.equal(mode(displaced), 0o600);
});

test("failure after secure creation leaves recoverable empty artifacts and never deletes them", { concurrency: false }, (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);

  const nativePragma = BetterSqlite3.prototype.pragma;
  BetterSqlite3.prototype.pragma = function (
    this: BetterSqlite3.Database,
    ...args: Parameters<typeof nativePragma>
  ) {
    if (args[0] === "synchronous = FULL") throw new Error("injected FULL failure");
    return Reflect.apply(nativePragma, this, args);
  } as typeof nativePragma;
  try {
    assert.throws(
      () => prepareControlPlanePublicationConnection(path),
      /injected FULL failure/u,
    );
  } finally {
    BetterSqlite3.prototype.pragma = nativePragma;
  }

  assert.equal(fs.existsSync(path), true);
  assert.equal(mode(path), 0o600);
  const reopened = inspect(path);
  try {
    assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "wal");
    assert.deepEqual(
      classifyEligibleEmptyPublicationDatabase(readFacade(reopened)),
      { kind: "ELIGIBLE_EMPTY", shape: "ROLLED_BACK_HEADER" },
    );
  } finally {
    reopened.close();
  }
});

test("bootstrap cleanup preserves the primary typed outcome and attempts close exactly once", { concurrency: false }, (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const path = databasePath(root);
  createEmptyFile(path);
  const setup = inspect(path);
  setup.exec("CREATE TABLE residue (value TEXT); DROP TABLE residue;");
  setup.close();

  const nativeClose = BetterSqlite3.prototype.close;
  const closeFailure = new Error("injected bootstrap close failure");
  let closeAttempts = 0;
  BetterSqlite3.prototype.close = function (this: BetterSqlite3.Database): BetterSqlite3.Database {
    closeAttempts += 1;
    Reflect.apply(nativeClose, this, []);
    throw closeFailure;
  };
  try {
    assert.throws(
      () => prepareControlPlanePublicationConnection(path),
      (error: unknown) => {
        if (!(error instanceof ControlPlanePublicationBootstrapError) ||
            error.code !== "NON_WAL_NONEMPTY_DATABASE") {
          return false;
        }
        assert.ok(error.cause instanceof AggregateError);
        assert.equal(error.cause.message, "publication bootstrap cleanup failure");
        assert.equal(error.cause.errors.length, 2);
        assert.ok(error.cause.errors[0] instanceof ControlPlanePublicationBootstrapError);
        assert.equal(error.cause.errors[0].code, "NON_WAL_NONEMPTY_DATABASE");
        assert.equal(error.cause.errors[1], closeFailure);
        return true;
      },
    );
  } finally {
    BetterSqlite3.prototype.close = nativeClose;
  }
  assert.equal(closeAttempts, 1);

  const reopened = inspect(path);
  reopened.close();
});

test("eligible-empty WAL transition retries only frozen contention outcomes", { concurrency: false }, async (t) => {
  await t.test("rolled-back WAL header plus a non-WAL direct read fails without a transition", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const initial = prepareControlPlanePublicationConnection(path);
    disposeConfiguredPublicationConnection(initial);
    const bytesBefore = fs.readFileSync(path);
    const nativePragma = BetterSqlite3.prototype.pragma;
    let transitionAttempts = 0;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode") return "delete";
      if (args[0] === "journal_mode = WAL") transitionAttempts += 1;
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof ControlPlanePublicationBootstrapError &&
          error.code === "PREFLIGHT_CONTRACT",
      );
    } finally {
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 0);
    assert.deepEqual(fs.readFileSync(path), bytesBefore);
    const reopened = inspect(path);
    assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "wal");
    reopened.close();
  });

  await t.test("transient SQLITE_BUSY reclassifies and then succeeds", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativePragma = BetterSqlite3.prototype.pragma;
    const nativePrepare = BetterSqlite3.prototype.prepare;
    let transitionAttempts = 0;
    let classifierRounds = 0;
    BetterSqlite3.prototype.prepare = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePrepare>
    ) {
      if (String(args[0]).includes("FROM pragma_schema_version")) classifierRounds += 1;
      return Reflect.apply(nativePrepare, this, args);
    } as typeof nativePrepare;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL" && transitionAttempts++ < 2) {
        throw Object.assign(new Error("injected busy WAL transition"), { code: "SQLITE_BUSY" });
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      const connection = prepareControlPlanePublicationConnection(path);
      disposeConfiguredPublicationConnection(connection);
    } finally {
      BetterSqlite3.prototype.prepare = nativePrepare;
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 3);
    assert.equal(classifierRounds, 3);
  });

  await t.test("a competing successful WAL transition is observed without a second write", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativePragma = BetterSqlite3.prototype.pragma;
    const nativeNowDescriptor = Object.getOwnPropertyDescriptor(performance, "now");
    let transitionAttempts = 0;
    let nowCalls = 0;
    Object.defineProperty(performance, "now", {
      configurable: true,
      value: () => nowCalls++ === 0 ? 1_000 : 6_000,
    });
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL") {
        transitionAttempts += 1;
        Reflect.apply(nativePragma, this, args);
        throw Object.assign(new Error("busy response after peer success"), { code: "SQLITE_BUSY" });
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      const connection = prepareControlPlanePublicationConnection(path);
      disposeConfiguredPublicationConnection(connection);
    } finally {
      if (nativeNowDescriptor) {
        Object.defineProperty(performance, "now", nativeNowDescriptor);
      } else {
        delete (performance as { now?: () => number }).now;
      }
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 1);
    const reopened = inspect(path);
    assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "wal");
    reopened.close();
  });

  await t.test("NONEMPTY plus non-WAL after contention is refused without repair", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativePragma = BetterSqlite3.prototype.pragma;
    let transitionAttempts = 0;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL") {
        transitionAttempts += 1;
        this.exec("CREATE TABLE competing_residue (value TEXT)");
        throw Object.assign(new Error("busy after competing write"), { code: "SQLITE_LOCKED" });
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof ControlPlanePublicationBootstrapError &&
          error.code === "NON_WAL_NONEMPTY_DATABASE",
      );
    } finally {
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 1);
    const reopened = inspect(path);
    try {
      assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "delete");
      assert.deepEqual(reopened.prepare("SELECT name FROM main.sqlite_schema").all(), [
        { name: "competing_residue" },
      ]);
    } finally {
      reopened.close();
    }
  });

  await t.test("path replacement during contention fails before retry SQL", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const displaced = nodePath.join(root, "displaced-during-retry.sqlite");
    const nativePragma = BetterSqlite3.prototype.pragma;
    let transitionAttempts = 0;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL") {
        transitionAttempts += 1;
        fs.renameSync(path, displaced);
        createEmptyFile(path);
        throw Object.assign(new Error("busy during path replacement"), { code: "SQLITE_BUSY" });
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      assertInsecurePath(() => prepareControlPlanePublicationConnection(path));
    } finally {
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 1);
    assert.equal(fs.existsSync(path), true);
    assert.equal(fs.existsSync(displaced), true);
  });

  await t.test("an active transaction on a retry fails the preflight contract", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativePragma = BetterSqlite3.prototype.pragma;
    let transitionAttempts = 0;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL") {
        transitionAttempts += 1;
        this.exec("BEGIN");
        throw Object.assign(new Error("busy with active transaction"), { code: "SQLITE_BUSY" });
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof ControlPlanePublicationBootstrapError &&
          error.code === "PREFLIGHT_CONTRACT",
      );
    } finally {
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 1);
  });

  await t.test("deadline permits one final readonly reclassification but no second WAL write", { concurrency: false }, (subtest) => {
      const root = fixtureRoot();
      subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
      const path = databasePath(root);
      const nativePragma = BetterSqlite3.prototype.pragma;
      const nativePrepare = BetterSqlite3.prototype.prepare;
      const nativeNowDescriptor = Object.getOwnPropertyDescriptor(performance, "now");
      const contention = Object.assign(new Error("injected terminal contention"), {
        code: "SQLITE_BUSY",
      });
      let nowCalls = 0;
      let transitionAttempts = 0;
      let classifierRounds = 0;
      Object.defineProperty(performance, "now", {
        configurable: true,
        value: () => nowCalls++ === 0 ? 1_000 : 6_000,
      });
      BetterSqlite3.prototype.prepare = function (
        this: BetterSqlite3.Database,
        ...args: Parameters<typeof nativePrepare>
      ) {
        if (String(args[0]).includes("FROM pragma_schema_version")) classifierRounds += 1;
        return Reflect.apply(nativePrepare, this, args);
      } as typeof nativePrepare;
      BetterSqlite3.prototype.pragma = function (
        this: BetterSqlite3.Database,
        ...args: Parameters<typeof nativePragma>
      ) {
        if (args[0] === "journal_mode = WAL") {
          transitionAttempts += 1;
          throw contention;
        }
        return Reflect.apply(nativePragma, this, args);
      } as typeof nativePragma;
      try {
        assert.throws(
          () => prepareControlPlanePublicationConnection(path),
          (error: unknown) => {
            if (!(error instanceof ControlPlanePublicationBootstrapError) ||
                error.code !== "CONTENDED_WAL_PREFLIGHT") {
              return false;
            }
            assert.equal(
              error.message,
              "publication bootstrap started no new WAL transition after 5000ms of contention",
            );
            assert.equal(error.cause, contention);
            return true;
          },
        );
      } finally {
        if (nativeNowDescriptor) {
          Object.defineProperty(performance, "now", nativeNowDescriptor);
        } else {
          delete (performance as { now?: () => number }).now;
        }
        BetterSqlite3.prototype.prepare = nativePrepare;
        BetterSqlite3.prototype.pragma = nativePragma;
      }
      assert.equal(transitionAttempts, 1);
      assert.equal(classifierRounds, 2);
      assert.equal(fs.existsSync(path), true);
      assert.equal(mode(path), 0o600);
      const reopened = inspect(path);
      assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "delete");
      reopened.close();
  });

  await t.test("a non-WAL normal return becomes bounded synthetic contention", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativePragma = BetterSqlite3.prototype.pragma;
    const nativePrepare = BetterSqlite3.prototype.prepare;
    const nativeNowDescriptor = Object.getOwnPropertyDescriptor(performance, "now");
    let transitionAttempts = 0;
    let classifierRounds = 0;
    let nowCalls = 0;
    Object.defineProperty(performance, "now", {
      configurable: true,
      value: () => nowCalls++ === 0 ? 1_000 : 6_000,
    });
    BetterSqlite3.prototype.prepare = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePrepare>
    ) {
      if (String(args[0]).includes("FROM pragma_schema_version")) classifierRounds += 1;
      return Reflect.apply(nativePrepare, this, args);
    } as typeof nativePrepare;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL") {
        transitionAttempts += 1;
        return "delete";
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof ControlPlanePublicationBootstrapError &&
          error.code === "CONTENDED_WAL_PREFLIGHT" &&
          error.cause instanceof Error &&
          /non-WAL/u.test(error.cause.message),
      );
    } finally {
      if (nativeNowDescriptor) {
        Object.defineProperty(performance, "now", nativeNowDescriptor);
      } else {
        delete (performance as { now?: () => number }).now;
      }
      BetterSqlite3.prototype.prepare = nativePrepare;
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 1);
    assert.equal(classifierRounds, 2);
  });

  await t.test("a non-WAL normal return reclassifies before a later successful transition", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativePragma = BetterSqlite3.prototype.pragma;
    const nativePrepare = BetterSqlite3.prototype.prepare;
    let transitionAttempts = 0;
    let classifierRounds = 0;
    BetterSqlite3.prototype.prepare = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePrepare>
    ) {
      if (String(args[0]).includes("FROM pragma_schema_version")) classifierRounds += 1;
      return Reflect.apply(nativePrepare, this, args);
    } as typeof nativePrepare;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL") {
        transitionAttempts += 1;
        if (transitionAttempts === 1) return "delete";
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      const connection = prepareControlPlanePublicationConnection(path);
      disposeConfiguredPublicationConnection(connection);
    } finally {
      BetterSqlite3.prototype.prepare = nativePrepare;
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 2);
    assert.equal(classifierRounds, 2);
    const reopened = inspect(path);
    assert.equal(String(pragma(reopened, "journal_mode")).toLowerCase(), "wal");
    reopened.close();
  });

  await t.test("a non-text WAL assignment result is a preflight contract failure", { concurrency: false }, (subtest) => {
    const root = fixtureRoot();
    subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const path = databasePath(root);
    const nativePragma = BetterSqlite3.prototype.pragma;
    let transitionAttempts = 0;
    BetterSqlite3.prototype.pragma = function (
      this: BetterSqlite3.Database,
      ...args: Parameters<typeof nativePragma>
    ) {
      if (args[0] === "journal_mode = WAL") {
        transitionAttempts += 1;
        return undefined;
      }
      return Reflect.apply(nativePragma, this, args);
    } as typeof nativePragma;
    try {
      assert.throws(
        () => prepareControlPlanePublicationConnection(path),
        (error: unknown) =>
          error instanceof ControlPlanePublicationBootstrapError &&
          error.code === "PREFLIGHT_CONTRACT" &&
          /must return text/u.test(error.message),
      );
    } finally {
      BetterSqlite3.prototype.pragma = nativePragma;
    }
    assert.equal(transitionAttempts, 1);
  });

  for (const code of ["SQLITE_IOERR", undefined] as const) {
    await t.test(`locked text with ${code ?? "no code"} is not retried`, { concurrency: false }, (subtest) => {
      const root = fixtureRoot();
      subtest.after(() => fs.rmSync(root, { recursive: true, force: true }));
      const path = databasePath(root);
      const nativePragma = BetterSqlite3.prototype.pragma;
      const failure = Object.assign(
        new Error("database is locked"),
        code === undefined ? {} : { code },
      );
      let transitionAttempts = 0;
      BetterSqlite3.prototype.pragma = function (
        this: BetterSqlite3.Database,
        ...args: Parameters<typeof nativePragma>
      ) {
        if (args[0] === "journal_mode = WAL") {
          transitionAttempts += 1;
          throw failure;
        }
        return Reflect.apply(nativePragma, this, args);
      } as typeof nativePragma;
      try {
        assert.throws(
          () => prepareControlPlanePublicationConnection(path),
          (error: unknown) => error === failure,
        );
      } finally {
        BetterSqlite3.prototype.pragma = nativePragma;
      }
      assert.equal(transitionAttempts, 1);
    });
  }
});

interface RaceChild {
  readonly child: ChildProcess;
  readonly output: { value: string };
  readonly exit: Promise<{ code: number | null; signal: NodeJS.Signals | null }>;
}

function spawnRaceChild(path: string, barrierPrefix: string, contenderId: number): RaceChild {
  const output = { value: "" };
  const here = nodePath.dirname(fileURLToPath(import.meta.url));
  const moduleUrl = pathToFileURL(
    nodePath.join(here, "control-plane-publication-bootstrap.ts"),
  ).href;
  const source = `
    import * as fs from "node:fs";
    import BetterSqlite3 from "better-sqlite3";
    import { prepareControlPlanePublicationConnection } from ${JSON.stringify(moduleUrl)};
    import { disposeConfiguredPublicationConnection } from ${JSON.stringify(
      pathToFileURL(nodePath.join(here, "control-plane-publication-kernel.ts")).href,
    )};
    const nativePragma = BetterSqlite3.prototype.pragma;
    const barrierWait = new Int32Array(new SharedArrayBuffer(4));
    let reachedTransition = false;
    BetterSqlite3.prototype.pragma = function (...args) {
      if (!reachedTransition && args[0] === "journal_mode = WAL") {
        reachedTransition = true;
        const readyPath = process.argv[2] + "." + process.argv[3] + ".ready";
        const descriptor = fs.openSync(readyPath, "wx", 0o600);
        fs.closeSync(descriptor);
        process.send?.({ type: "transition-ready" });
        const releasePath = process.argv[2] + ".release";
        while (!fs.existsSync(releasePath)) Atomics.wait(barrierWait, 0, 0, 10);
      }
      return Reflect.apply(nativePragma, this, args);
    };
    process.send?.({ type: "ready" });
    process.on("message", (message) => {
      if (message !== "start") return;
      try {
        const handle = prepareControlPlanePublicationConnection(process.argv[1]);
        disposeConfiguredPublicationConnection(handle);
        process.send?.({ type: "done" });
        process.disconnect?.();
      } catch (error) {
        process.send?.({ type: "error", message: error instanceof Error ? error.stack : String(error) });
        process.disconnect?.();
        process.exitCode = 1;
      }
    });
  `;
  const child = spawn(process.execPath, [
    "--import",
    "tsx",
    "--input-type=module",
    "--eval",
    source,
    path,
    barrierPrefix,
    String(contenderId),
  ], {
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  child.stdout?.on("data", (chunk) => { output.value += chunk.toString(); });
  child.stderr?.on("data", (chunk) => { output.value += chunk.toString(); });
  const exit = new Promise<{ code: number | null; signal: NodeJS.Signals | null }>((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) => resolve({ code, signal }));
  });
  return { child, output, exit };
}

function nextChildMessage(child: RaceChild): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`bootstrap race child timeout: ${child.output.value}`)),
      10_000,
    );
    child.child.once("message", (message: unknown) => {
      clearTimeout(timer);
      if (typeof message !== "object" || message === null) {
        reject(new Error(`invalid bootstrap race child message: ${String(message)}`));
        return;
      }
      resolve(message as Record<string, unknown>);
    });
  });
}

test("three processes racing from a true barrier converge across repeated fresh files", async (t) => {
  const root = fixtureRoot();
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const children: RaceChild[] = [];
  t.after(() => {
    for (const contender of children) {
      if (contender.child.exitCode === null) contender.child.kill("SIGKILL");
    }
  });

  for (let round = 0; round < 5; round += 1) {
    const path = nodePath.join(root, `authority-${round}.sqlite`);
    const barrierPrefix = nodePath.join(root, `wal-transition-${round}`);
    const contenders = [
      spawnRaceChild(path, barrierPrefix, 0),
      spawnRaceChild(path, barrierPrefix, 1),
      spawnRaceChild(path, barrierPrefix, 2),
    ];
    children.push(...contenders);
    const readyMessages = contenders.map((contender) => nextChildMessage(contender));
    assert.deepEqual(
      await Promise.all(readyMessages),
      contenders.map(() => ({ type: "ready" })),
    );
    const transitionMessages = contenders.map((contender) => nextChildMessage(contender));
    for (const contender of contenders) contender.child.send("start");
    assert.deepEqual(
      await Promise.all(transitionMessages),
      contenders.map(() => ({ type: "transition-ready" })),
    );
    assert.deepEqual(
      contenders.map((_, contenderId) =>
        fs.existsSync(`${barrierPrefix}.${contenderId}.ready`)
      ),
      [true, true, true],
    );
    const doneMessages = contenders.map((contender) => nextChildMessage(contender));
    createEmptyFile(`${barrierPrefix}.release`);
    const completed = await Promise.all(doneMessages);
    assert.deepEqual(
      completed,
      contenders.map(() => ({ type: "done" })),
      contenders.map((contender) => contender.output.value).join("\n"),
    );
    const exits = await Promise.all(contenders.map((contender) => contender.exit));
    assert.deepEqual(
      exits,
      contenders.map(() => ({ code: 0, signal: null })),
      contenders.map((contender) => contender.output.value).join("\n"),
    );

    assert.equal(mode(path), 0o600);
    assert.equal(fs.lstatSync(path).nlink, 1);
    const database = inspect(path);
    try {
      assert.equal(String(pragma(database, "journal_mode")).toLowerCase(), "wal");
      assert.deepEqual(
        classifyEligibleEmptyPublicationDatabase(readFacade(database)),
        { kind: "ELIGIBLE_EMPTY", shape: "ROLLED_BACK_HEADER" },
      );
      assert.deepEqual(database.prepare("SELECT name FROM main.sqlite_schema").all(), []);
    } finally {
      database.close();
    }
  }
});

test("bootstrap leaves schema, seed, and marker ownership entirely unimplemented", () => {
  const source = fs.readFileSync(
    new URL("./control-plane-publication-bootstrap.ts", import.meta.url),
    "utf8",
  );
  assert.doesNotMatch(source, /runAtomicPublication/u);
  assert.doesNotMatch(source, /CREATE\s+(?:TABLE|INDEX|TRIGGER|VIEW)/iu);
  assert.doesNotMatch(source, /INSERT\s+INTO/iu);
  assert.doesNotMatch(source, /platform_schema_migrations/u);
  assert.doesNotMatch(source, /fleet/u);
});
