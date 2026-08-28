/**
 * Initializer-only filesystem and connection bootstrap.
 *
 * This module deliberately owns no schema, seed, marker, publication plan, or
 * product composition. It can create the secure empty main file, distinguish
 * the two eligible-empty physical shapes from every other database, and hand
 * an already configured Better connection to the generic publication kernel.
 * A nonempty WAL database crosses this boundary only for the future locked
 * complete/reject classifier; this module does not claim that it is complete.
 */
import * as fs from "node:fs";

import BetterSqlite3 from "better-sqlite3";

import {
  adoptConfiguredPublicationConnection,
  type ConfiguredPublicationConnection,
  type PublicationBindings,
  PublicationKernelError,
  type PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
import {
  assertCanonicalControlPlaneDatabasePath,
  assertExistingSecureControlPlaneDatabasePath,
  assertSecureControlPlaneDatabaseParent,
  assertUnchangedControlPlaneDatabasePath,
  type ControlPlaneDatabaseFingerprint,
  SqliteControlPlaneError,
} from "./sqlite-control-plane.ts";

export type EligibleEmptyPublicationDatabase =
  | { readonly kind: "ELIGIBLE_EMPTY"; readonly shape: "ZERO_PAGE" }
  | { readonly kind: "ELIGIBLE_EMPTY"; readonly shape: "ROLLED_BACK_HEADER" }
  | { readonly kind: "NONEMPTY" };

export interface ControlPlanePublicationBootstrapReadSql extends PublicationReadSql {
  /** Read through the owned raw connection, not a shadowable table-valued pragma name. */
  readDatabaseList(): readonly Readonly<{
    readonly name: unknown;
    readonly file: unknown;
  }>[];
}

export class ControlPlanePublicationBootstrapError extends Error {
  constructor(
    readonly code:
      | "NON_WAL_NONEMPTY_DATABASE"
      | "PREFLIGHT_CONTRACT"
      | "CONTENDED_WAL_PREFLIGHT"
      | "CLEANUP_FAILED",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "ControlPlanePublicationBootstrapError";
  }
}

type HeaderRow = {
  readonly schema_version: unknown;
  readonly user_version: unknown;
  readonly application_id: unknown;
  readonly page_count: unknown;
  readonly freelist_count: unknown;
  readonly page_size: unknown;
  readonly auto_vacuum: unknown;
  readonly encoding: unknown;
  readonly journal_mode: unknown;
};

const HEADER_SQL = `SELECT schema_version, user_version, application_id,
       page_count, freelist_count, page_size, auto_vacuum, encoding, journal_mode
  FROM pragma_schema_version
 CROSS JOIN pragma_user_version
 CROSS JOIN pragma_application_id
 CROSS JOIN pragma_page_count
 CROSS JOIN pragma_freelist_count
 CROSS JOIN pragma_page_size
 CROSS JOIN pragma_auto_vacuum
 CROSS JOIN pragma_encoding
 CROSS JOIN pragma_journal_mode`;

const MAIN_OBJECT_SQL = `SELECT type, name, tbl_name
  FROM main.sqlite_schema
 ORDER BY type COLLATE BINARY, name COLLATE BINARY
 LIMIT 1`;

const TEMP_OBJECT_SQL = `SELECT type, name, tbl_name
  FROM temp.sqlite_schema
 ORDER BY type COLLATE BINARY, name COLLATE BINARY
 LIMIT 1`;

const WAL_PREFLIGHT_DEADLINE_MS = 5_000;
const WAL_PREFLIGHT_RETRY_INTERVAL_MS = 10;
const WAL_PREFLIGHT_WAIT = new Int32Array(new SharedArrayBuffer(4));

function isExactInteger(value: unknown, expected: number): boolean {
  return typeof value === "number" && Number.isSafeInteger(value) && value === expected;
}

function securePathProofFailure(
  operation: "fchmod" | "fstat",
  error: unknown,
): SqliteControlPlaneError {
  if (error instanceof SqliteControlPlaneError) return error;
  const code = (error as NodeJS.ErrnoException | undefined)?.code;
  return new SqliteControlPlaneError(
    "INSECURE_STATE_PATH",
    `control-plane new-file ${operation} failed${code ? ` (${code})` : ""}`,
    { cause: error },
  );
}

/**
 * Classify only physical empty eligibility. NONEMPTY also includes malformed,
 * residue, attached, and otherwise ineligible empty-looking databases. Exact
 * completed-v12 classification belongs to the future locked publication plan.
 */
export function classifyEligibleEmptyPublicationDatabase(
  read: ControlPlanePublicationBootstrapReadSql,
): EligibleEmptyPublicationDatabase {
  const header = read.queryOne<HeaderRow>(HEADER_SQL);
  const mainObject = read.queryOne<Record<string, unknown>>(MAIN_OBJECT_SQL);
  const temporaryObject = read.queryOne<Record<string, unknown>>(TEMP_OBJECT_SQL);
  const databases = read.readDatabaseList();

  const mainDatabases = databases.filter((entry) => entry.name === "main");
  const temporaryDatabases = databases.filter((entry) => entry.name === "temp");
  const attachedDatabases = databases.filter(
    (entry) => entry.name !== "main" && entry.name !== "temp",
  );
  const namespaceClosed =
    mainDatabases.length === 1 &&
    typeof mainDatabases[0]?.file === "string" &&
    mainDatabases[0].file.length > 0 &&
    temporaryDatabases.length <= 1 &&
    temporaryDatabases.every((entry) => entry.file === "") &&
    attachedDatabases.length === 0 &&
    mainObject === undefined &&
    temporaryObject === undefined;

  if (
    !header ||
    !namespaceClosed ||
    !isExactInteger(header.schema_version, 0) ||
    !isExactInteger(header.user_version, 0) ||
    !isExactInteger(header.application_id, 0) ||
    !isExactInteger(header.freelist_count, 0) ||
    !isExactInteger(header.page_size, 4096) ||
    !isExactInteger(header.auto_vacuum, 0) ||
    header.encoding !== "UTF-8"
  ) {
    return Object.freeze({ kind: "NONEMPTY" });
  }

  if (isExactInteger(header.page_count, 0)) {
    return Object.freeze({ kind: "ELIGIBLE_EMPTY", shape: "ZERO_PAGE" });
  }
  if (
    isExactInteger(header.page_count, 1) &&
    typeof header.journal_mode === "string" &&
    header.journal_mode.toLowerCase() === "wal"
  ) {
    return Object.freeze({ kind: "ELIGIBLE_EMPTY", shape: "ROLLED_BACK_HEADER" });
  }
  return Object.freeze({ kind: "NONEMPTY" });
}

function createOrValidateSecureMainFile(
  databasePath: string,
): ControlPlaneDatabaseFingerprint {
  assertCanonicalControlPlaneDatabasePath(databasePath);
  assertSecureControlPlaneDatabaseParent(databasePath);

  let descriptor: number | undefined;
  try {
    descriptor = fs.openSync(
      databasePath,
      fs.constants.O_CREAT |
        fs.constants.O_EXCL |
        fs.constants.O_RDWR |
        fs.constants.O_NOFOLLOW,
      0o600,
    );
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
  }

  if (descriptor !== undefined) {
    let hardeningFailed = false;
    let hardeningFailure: unknown;
    try {
      // O_CREAT mode is filtered by the process umask. Only this call's
      // successful O_EXCL file may be hardened; an EEXIST path is never
      // chmodded or repaired.
      try {
        fs.fchmodSync(descriptor, 0o600);
      } catch (error) {
        throw securePathProofFailure("fchmod", error);
      }
      let stat: fs.Stats;
      try {
        stat = fs.fstatSync(descriptor);
      } catch (error) {
        throw securePathProofFailure("fstat", error);
      }
      if (
        !stat.isFile() ||
        (stat.mode & 0o7777) !== 0o600 ||
        stat.nlink !== 1 ||
        (typeof process.getuid === "function" && stat.uid !== process.getuid())
      ) {
        throw new SqliteControlPlaneError(
          "INSECURE_STATE_PATH",
          "new control-plane database did not retain exact owner-only file identity",
        );
      }
    } catch (error) {
      hardeningFailed = true;
      hardeningFailure = error;
    }

    let closeFailed = false;
    let closeFailure: unknown;
    try {
      fs.closeSync(descriptor);
    } catch (error) {
      closeFailed = true;
      closeFailure = error;
    }
    if (hardeningFailed && closeFailed) {
      throwBootstrapFailure(hardeningFailure, closeFailure);
    }
    if (hardeningFailed) throw hardeningFailure;
    if (closeFailed) {
      throw new ControlPlanePublicationBootstrapError(
        "CLEANUP_FAILED",
        "publication bootstrap could not close its new-file descriptor",
        { cause: closeFailure },
      );
    }
  }

  // Existing paths are never chmodded, repaired, replaced, or unlinked.
  return assertExistingSecureControlPlaneDatabasePath(databasePath);
}

function throwBootstrapFailure(primary: unknown, closeFailure: unknown): never {
  const cause = new AggregateError(
    [primary, closeFailure],
    "publication bootstrap cleanup failure",
  );
  if (primary instanceof ControlPlanePublicationBootstrapError) {
    throw new ControlPlanePublicationBootstrapError(
      primary.code,
      primary.message,
      { cause },
    );
  }
  if (primary instanceof SqliteControlPlaneError) {
    throw new SqliteControlPlaneError(primary.code, primary.message, { cause });
  }
  if (primary instanceof PublicationKernelError) {
    throw new PublicationKernelError(primary.code, primary.message, { cause });
  }
  throw new ControlPlanePublicationBootstrapError(
    "CLEANUP_FAILED",
    "publication bootstrap failed and cleanup was incomplete",
    { cause },
  );
}

function sqliteReadonlyFacade(
  database: BetterSqlite3.Database,
): ControlPlanePublicationBootstrapReadSql {
  const prepare = (sql: string): BetterSqlite3.Statement => {
    const statement = database.prepare(sql);
    if (!statement.readonly) {
      throw new ControlPlanePublicationBootstrapError(
        "PREFLIGHT_CONTRACT",
        "publication bootstrap preflight statement must be SQLite-readonly",
      );
    }
    return statement;
  };
  return Object.freeze({
    readDatabaseList(): readonly Readonly<{
      readonly name: unknown;
      readonly file: unknown;
    }>[] {
      return Object.freeze(
        database.pragma("database_list") as Array<{
          readonly name: unknown;
          readonly file: unknown;
        }>,
      );
    },
    queryOne<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): Row | undefined {
      return prepare(sql).get(...bindings) as Row | undefined;
    },
    queryAll<Row extends object>(
      sql: string,
      bindings: PublicationBindings = [],
    ): readonly Row[] {
      return Object.freeze(prepare(sql).all(...bindings) as Row[]);
    },
  });
}

function pragmaInteger(database: BetterSqlite3.Database, name: string): number {
  const value = database.pragma(name, { simple: true });
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new ControlPlanePublicationBootstrapError(
      "PREFLIGHT_CONTRACT",
      `publication bootstrap PRAGMA ${name} must return a safe integer`,
    );
  }
  return value;
}

function pragmaText(database: BetterSqlite3.Database, name: string): string {
  const value = database.pragma(name, { simple: true });
  if (typeof value !== "string") {
    throw new ControlPlanePublicationBootstrapError(
      "PREFLIGHT_CONTRACT",
      `publication bootstrap PRAGMA ${name} must return text`,
    );
  }
  return value;
}

function configureConstraintPragmas(database: BetterSqlite3.Database): void {
  database.pragma("foreign_keys = ON");
  database.pragma("recursive_triggers = ON");
  database.pragma("ignore_check_constraints = OFF");
  database.pragma("defer_foreign_keys = OFF");
  database.pragma("query_only = OFF");
  database.pragma("trusted_schema = OFF");
  const required = Object.freeze([
    ["foreign_keys", 1],
    ["recursive_triggers", 1],
    ["ignore_check_constraints", 0],
    ["defer_foreign_keys", 0],
    ["query_only", 0],
    ["trusted_schema", 0],
  ] as const);
  for (const [name, expected] of required) {
    if (pragmaInteger(database, name) !== expected) {
      throw new ControlPlanePublicationBootstrapError(
        "PREFLIGHT_CONTRACT",
        `publication bootstrap requires PRAGMA ${name} = ${expected}`,
      );
    }
  }
}

function isWalTransitionContention(error: unknown): boolean {
  const code = (error as { readonly code?: unknown } | undefined)?.code;
  return typeof code === "string" && /^SQLITE_(?:BUSY|LOCKED)(?:_|$)/u.test(code);
}

function assertBootstrapOutsideTransaction(database: BetterSqlite3.Database): void {
  if (database.inTransaction) {
    throw new ControlPlanePublicationBootstrapError(
      "PREFLIGHT_CONTRACT",
      "publication bootstrap WAL preflight must remain outside a transaction",
    );
  }
}

function establishWalForEligibleEmpty(
  database: BetterSqlite3.Database,
  databasePath: string,
  fingerprint: ControlPlaneDatabaseFingerprint,
): void {
  // The deadline controls whether another synchronous WAL attempt may start.
  // SQLite may finish an already-started call after it; such a call cannot be
  // interrupted safely by this synchronous initializer-only boundary.
  const deadline = performance.now() + WAL_PREFLIGHT_DEADLINE_MS;
  let contentionCause: unknown;
  for (;;) {
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
    assertBootstrapOutsideTransaction(database);
    const state = classifyEligibleEmptyPublicationDatabase(sqliteReadonlyFacade(database));
    const journalMode = pragmaText(database, "journal_mode").toLowerCase();
    if (journalMode === "wal") return;
    if (state.kind === "NONEMPTY") {
      throw new ControlPlanePublicationBootstrapError(
        "NON_WAL_NONEMPTY_DATABASE",
        "publication bootstrap refuses to change a nonempty database to WAL",
      );
    }
    if (state.shape === "ROLLED_BACK_HEADER") {
      throw new ControlPlanePublicationBootstrapError(
        "PREFLIGHT_CONTRACT",
        "publication bootstrap observed inconsistent WAL header and journal state",
      );
    }
    if (contentionCause !== undefined && performance.now() >= deadline) {
      throw new ControlPlanePublicationBootstrapError(
        "CONTENDED_WAL_PREFLIGHT",
        `publication bootstrap started no new WAL transition after ${WAL_PREFLIGHT_DEADLINE_MS}ms of contention`,
        { cause: contentionCause },
      );
    }

    try {
      const selected = database.pragma("journal_mode = WAL", { simple: true });
      if (typeof selected !== "string") {
        throw new ControlPlanePublicationBootstrapError(
          "PREFLIGHT_CONTRACT",
          "publication bootstrap PRAGMA journal_mode assignment must return text",
        );
      }
      if (selected.toLowerCase() === "wal") return;
      contentionCause = new Error(
        "eligible-empty SQLite WAL transition returned a non-WAL result",
      );
    } catch (error) {
      if (error instanceof ControlPlanePublicationBootstrapError) throw error;
      if (!isWalTransitionContention(error)) throw error;
      contentionCause = error;
    }
    const remainingMs = deadline - performance.now();
    if (remainingMs > 0) {
      Atomics.wait(
        WAL_PREFLIGHT_WAIT,
        0,
        0,
        Math.min(WAL_PREFLIGHT_RETRY_INTERVAL_MS, remainingMs),
      );
    }
  }
}

/**
 * Securely create/validate, preflight, configure, and adopt one publication
 * connection. The raw Better alias never leaves this trusted scope. The caller
 * must immediately pass the opaque result to the generic kernel or dispose it.
 */
export function prepareControlPlanePublicationConnection(
  databasePath: string,
): ConfiguredPublicationConnection {
  const fingerprint = createOrValidateSecureMainFile(databasePath);
  const database = new BetterSqlite3(databasePath, {
    fileMustExist: true,
    timeout: 5_000,
  });
  try {
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);
    configureConstraintPragmas(database);

    establishWalForEligibleEmpty(database, databasePath, fingerprint);

    database.pragma("synchronous = FULL");
    if (pragmaInteger(database, "synchronous") !== 2) {
      throw new ControlPlanePublicationBootstrapError(
        "PREFLIGHT_CONTRACT",
        "publication bootstrap requires PRAGMA synchronous = FULL",
      );
    }
    configureConstraintPragmas(database);
    if (pragmaText(database, "journal_mode").toLowerCase() !== "wal") {
      throw new ControlPlanePublicationBootstrapError(
        "PREFLIGHT_CONTRACT",
        "publication bootstrap requires WAL before adoption",
      );
    }
    assertUnchangedControlPlaneDatabasePath(databasePath, fingerprint);

    const connection = adoptConfiguredPublicationConnection(database);
    return connection;
  } catch (primary) {
    if (database.open) {
      try {
        database.close();
      } catch (closeFailure) {
        throwBootstrapFailure(primary, closeFailure);
      }
    }
    throw primary;
  }
}
