import * as fs from "node:fs";
import * as nodePath from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";

import {
  assertNoTemporaryAuthorityObjects,
  normalizeSqlStructure,
} from "../sqlite-schema-sql.ts";

export const SQLITE_NOW_MS = "CAST(unixepoch('subsec') * 1000 AS INTEGER)";
export const PLATFORM_REGISTRY_COMPONENT_VERSION = 6;

export class SqliteControlPlaneError extends Error {
  constructor(
    readonly code: "INSECURE_STATE_PATH" | "UNAVAILABLE",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "SqliteControlPlaneError";
  }
}

type SqlRow = Record<string, null | number | bigint | string | Uint8Array>;

/** @internal Shared with the initializer-only publication bootstrap. */
export interface ControlPlaneDatabaseFingerprint {
  readonly device: bigint;
  readonly inode: bigint;
}

const controlPlaneDatabaseFingerprints = new WeakSet<object>();

interface ControlPlaneDatabaseOpenOptions {
  readonly timeoutMs?: number;
}

interface AuthorityConnectionRole {
  readonly label: string;
  readonly readOnly: boolean;
  readonly requireWal: boolean;
  readonly requireFullSynchronous: boolean;
}

const WRITER_ROLE: AuthorityConnectionRole = Object.freeze({
  label: "writer",
  readOnly: false,
  requireWal: true,
  requireFullSynchronous: true,
});

const LIVE_WAL_READER_ROLE: AuthorityConnectionRole = Object.freeze({
  label: "live-WAL reader",
  readOnly: true,
  requireWal: true,
  requireFullSynchronous: false,
});

const QUERY_ONLY_READER_ROLE: AuthorityConnectionRole = Object.freeze({
  label: "query-only reader",
  readOnly: true,
  requireWal: true,
  requireFullSynchronous: false,
});

const ONLINE_BACKUP_SOURCE_ROLE: AuthorityConnectionRole = Object.freeze({
  label: "online-backup source",
  readOnly: true,
  requireWal: true,
  requireFullSynchronous: false,
});

const STAGED_RESTORE_WRITER_ROLE: AuthorityConnectionRole = Object.freeze({
  label: "staged-restore writer",
  readOnly: false,
  requireWal: false,
  requireFullSynchronous: false,
});

export function sqliteInteger(row: SqlRow, name: string): number {
  const value = row[name];
  if (typeof value !== "number" || !Number.isSafeInteger(value)) {
    throw new Error(`corrupt control-plane row: ${name} is not an integer`);
  }
  return value;
}

/** @internal Shared with the initializer-only publication bootstrap. */
export function assertCanonicalControlPlaneDatabasePath(databasePath: string): void {
  const root = nodePath.parse(databasePath).root;
  if (
    !nodePath.isAbsolute(databasePath) ||
    databasePath === root ||
    nodePath.dirname(databasePath) === root ||
    nodePath.resolve(databasePath) !== databasePath
  ) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database path must be a canonical absolute file path below a non-root directory",
    );
  }
}

function modeBits(mode: bigint): bigint {
  return mode & 0o7777n;
}

function lstatSecurePath(path: string, description: string): fs.BigIntStats {
  try {
    return fs.lstatSync(path, { bigint: true });
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      `${description} is unavailable${code ? ` (${code})` : ""}`,
    );
  }
}

function assertCurrentUid(stat: fs.BigIntStats, description: string): void {
  if (
    typeof process.getuid === "function" &&
    stat.uid !== BigInt(process.getuid())
  ) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      `${description} must be owned by the current uid`,
    );
  }
}

function assertNoUntrustedSymbolicLinkTraversal(
  path: string,
  description: string,
): void {
  const root = nodePath.parse(path).root;
  const components = nodePath.relative(root, path).split(nodePath.sep).filter(Boolean);
  let current = root;

  for (const component of components) {
    current = nodePath.join(current, component);
    let stat: fs.BigIntStats;
    try {
      stat = fs.lstatSync(current, { bigint: true });
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      throw new SqliteControlPlaneError(
        "INSECURE_STATE_PATH",
        `${description} cannot be resolved${code ? ` (${code})` : ""}`,
      );
    }
    if (!stat.isSymbolicLink()) continue;

    const linkParent = nodePath.dirname(current);
    const linkParentStat = lstatSecurePath(linkParent, `${description} symbolic-link parent`);
    const trustedSystemRootAlias =
      linkParent === root &&
      stat.uid === 0n &&
      linkParentStat.uid === 0n &&
      (modeBits(linkParentStat.mode) & 0o022n) === 0n;
    if (!trustedSystemRootAlias) {
      throw new SqliteControlPlaneError(
        "INSECURE_STATE_PATH",
        `${description} path must not traverse untrusted symbolic links`,
      );
    }
  }

  try {
    fs.realpathSync(path);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      `${description} cannot be resolved${code ? ` (${code})` : ""}`,
    );
  }
}

/** @internal Shared with the initializer-only publication bootstrap. */
export function assertSecureControlPlaneDatabaseParent(databasePath: string): void {
  assertCanonicalControlPlaneDatabasePath(databasePath);

  const parent = nodePath.dirname(databasePath);
  const parentStat = lstatSecurePath(parent, "control-plane database parent");
  if (!parentStat.isDirectory() || parentStat.isSymbolicLink()) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database parent must be a real directory",
    );
  }
  assertCurrentUid(parentStat, "control-plane database parent");
  if (modeBits(parentStat.mode) !== 0o700n) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database parent must have mode 0700",
    );
  }
  assertNoUntrustedSymbolicLinkTraversal(parent, "control-plane database parent");
}

/** @internal Shared with the initializer-only publication bootstrap. */
export function assertExistingSecureControlPlaneDatabasePath(
  databasePath: string,
): ControlPlaneDatabaseFingerprint {
  assertSecureControlPlaneDatabaseParent(databasePath);

  const databaseStat = lstatSecurePath(databasePath, "control-plane database");
  if (!databaseStat.isFile() || databaseStat.isSymbolicLink()) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database must be a regular file, not a symlink",
    );
  }
  assertCurrentUid(databaseStat, "control-plane database");
  if (modeBits(databaseStat.mode) !== 0o600n) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database must have mode 0600",
    );
  }
  if (databaseStat.nlink !== 1n) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database must have exactly one filesystem link",
    );
  }
  const fingerprint = Object.freeze({
    device: databaseStat.dev,
    inode: databaseStat.ino,
  });
  controlPlaneDatabaseFingerprints.add(fingerprint);
  return fingerprint;
}

/** @internal Shared with the initializer-only publication bootstrap. */
export function assertUnchangedControlPlaneDatabasePath(
  databasePath: string,
  expected: ControlPlaneDatabaseFingerprint,
): void {
  if (
    typeof expected !== "object" || expected === null ||
    !controlPlaneDatabaseFingerprints.has(expected)
  ) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database fingerprint is not an issued path identity",
    );
  }
  const actual = assertExistingSecureControlPlaneDatabasePath(databasePath);
  if (actual.device !== expected.device || actual.inode !== expected.inode) {
    throw new SqliteControlPlaneError(
      "INSECURE_STATE_PATH",
      "control-plane database changed while its connection was opening",
    );
  }
}

function pragmaInteger(database: DatabaseSync, name: string): number {
  const row = database.prepare(`PRAGMA ${name}`).get() as SqlRow | undefined;
  if (!row) throw new Error(`control-plane database did not return PRAGMA ${name}`);
  return sqliteInteger(row, name);
}

function establishAuthorityConnectionContract(database: DatabaseSync, role: AuthorityConnectionRole): void {
  // This must remain the first database operation on every authority connection.
  // Defaults and state from another connection are never authority.
  database.exec(
    "PRAGMA foreign_keys = ON; PRAGMA recursive_triggers = ON; " +
      "PRAGMA ignore_check_constraints = OFF; PRAGMA defer_foreign_keys = OFF; " +
      "PRAGMA trusted_schema = OFF;",
  );
  if (pragmaInteger(database, "foreign_keys") !== 1) {
    throw new Error(`control-plane ${role.label} refused foreign key enforcement`);
  }
  if (pragmaInteger(database, "recursive_triggers") !== 1) {
    throw new Error(`control-plane ${role.label} refused recursive trigger enforcement`);
  }
  if (pragmaInteger(database, "ignore_check_constraints") !== 0) {
    throw new Error(`control-plane ${role.label} refused CHECK constraint enforcement`);
  }
  if (pragmaInteger(database, "defer_foreign_keys") !== 0) {
    throw new Error(`control-plane ${role.label} refused defer_foreign_keys = OFF`);
  }
  if (pragmaInteger(database, "trusted_schema") !== 0) {
    throw new Error(`control-plane ${role.label} refused trusted_schema = OFF`);
  }

  if (role.readOnly) {
    database.exec("PRAGMA query_only = ON;");
    if (pragmaInteger(database, "query_only") !== 1) {
      throw new Error(`control-plane ${role.label} refused query-only mode`);
    }
  } else if (pragmaInteger(database, "query_only") !== 0) {
    throw new Error(`control-plane ${role.label} is unexpectedly query-only`);
  }
}

function sqliteJournalMode(database: DatabaseSync): string {
  const row = database.prepare("PRAGMA journal_mode").get() as SqlRow | undefined;
  const mode = row?.journal_mode;
  if (typeof mode !== "string") {
    throw new Error("control-plane database did not return its journal mode");
  }
  return mode.toLowerCase();
}

function openAuthorityConnection(
  databasePath: string,
  role: AuthorityConnectionRole,
  options: ControlPlaneDatabaseOpenOptions,
): DatabaseSync {
  // The 0700 parent and same-uid ownership are the startup trust boundary: no
  // other trusted host process may rename authority paths concurrently with an
  // open. Node's SQLite wrapper does not expose the opened file descriptor, so
  // the before/after fingerprint detects ordinary path replacement but does not
  // claim to defeat a malicious same-uid A→B→A swap.
  assertCanonicalControlPlaneDatabasePath(databasePath);
  const safePath = databasePath;
  const fingerprint = assertExistingSecureControlPlaneDatabasePath(safePath);
  const sqliteLocation = !role.readOnly
    ? (() => {
      const existingOnlyUrl = pathToFileURL(safePath);
      existingOnlyUrl.searchParams.set("mode", "rw");
      return existingOnlyUrl;
    })()
    : safePath;
  const database = new DatabaseSync(sqliteLocation, {
    timeout: options.timeoutMs ?? 5_000,
    readOnly: role.readOnly,
    allowExtension: false,
    enableForeignKeyConstraints: true,
    enableDoubleQuotedStringLiterals: false,
  });
  try {
    establishAuthorityConnectionContract(database, role);
    assertUnchangedControlPlaneDatabasePath(safePath, fingerprint);

    if (role.requireWal && sqliteJournalMode(database) !== "wal") {
      throw new Error(`control-plane ${role.label} requires an initialized live WAL database`);
    }

    if (role.requireFullSynchronous) {
      database.exec("PRAGMA synchronous = FULL;");
      if (pragmaInteger(database, "synchronous") !== 2) {
        throw new Error(`control-plane ${role.label} refused synchronous = FULL`);
      }
    }

    assertUnchangedControlPlaneDatabasePath(safePath, fingerprint);
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

/** Opens an existing live-WAL authority database as a writable FULL-synchronous connection. */
export function openControlPlaneWriterDatabase(
  databasePath: string,
  options: ControlPlaneDatabaseOpenOptions = {},
): DatabaseSync {
  return openAuthorityConnection(databasePath, WRITER_ROLE, options);
}

/** Opens an existing live-WAL authority database as a native read-only, query-only connection. */
export function openControlPlaneLiveWalReaderDatabase(
  databasePath: string,
  options: ControlPlaneDatabaseOpenOptions = {},
): DatabaseSync {
  return openAuthorityConnection(databasePath, LIVE_WAL_READER_ROLE, options);
}

/** Opens an existing live-WAL authority database for fixed query-only/authorizer facades. */
export function openControlPlaneQueryOnlyDatabase(
  databasePath: string,
  options: ControlPlaneDatabaseOpenOptions = {},
): DatabaseSync {
  return openAuthorityConnection(databasePath, QUERY_ONLY_READER_ROLE, options);
}

/** Opens an existing live-WAL authority database as the online-backup source. */
export function openControlPlaneOnlineBackupSourceDatabase(
  databasePath: string,
  options: ControlPlaneDatabaseOpenOptions = {},
): DatabaseSync {
  return openAuthorityConnection(databasePath, ONLINE_BACKUP_SOURCE_ROLE, options);
}

/** Opens an existing staged restore database for repair/publication without creating or chmodding it. */
export function openControlPlaneStagedRestoreDatabase(
  databasePath: string,
  options: ControlPlaneDatabaseOpenOptions = {},
): DatabaseSync {
  return openAuthorityConnection(databasePath, STAGED_RESTORE_WRITER_ROLE, options);
}

export function isSqliteUnavailable(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const record = error as Error & { readonly errcode?: number; readonly code?: string };
  return (
    record.errcode === 5 ||
    record.errcode === 6 ||
    record.code === "SQLITE_BUSY" ||
    record.code === "SQLITE_LOCKED" ||
    /database (?:is locked|is busy)/i.test(record.message)
  );
}

export function sqliteNow(database: DatabaseSync): number {
  const row = database.prepare(`SELECT ${SQLITE_NOW_MS} AS now_ms`).get() as SqlRow | undefined;
  if (!row) throw new Error("SQLite control-plane clock unavailable");
  return sqliteInteger(row, "now_ms");
}

/**
 * Shared product/authority seam. The product Session is the parent; O12 owns only
 * this one-to-one execution projection. Keeping the live markers here lets the
 * registry reject archive without depending on whether the rest of the O12 schema
 * has been installed yet.
 */
const PLATFORM_SESSION_EXECUTION_SCHEMA_BODY = `(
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
      next_generation INTEGER NOT NULL DEFAULT 1 CHECK (next_generation > 0),
      committed_leaf_id TEXT,
      workspace_manifest_id TEXT,
      revision INTEGER NOT NULL DEFAULT 0 CHECK (revision >= 0),
      updated_at_ms INTEGER NOT NULL,
      PRIMARY KEY (org_id, agent_id, session_id),
      FOREIGN KEY (org_id, agent_id, session_id)
        REFERENCES platform_sessions(org_id, agent_id, session_id) ON DELETE RESTRICT,
      CHECK (
        (prepared_route_id IS NULL AND prepared_route_expires_at_ms IS NULL)
        OR (prepared_route_id IS NOT NULL AND prepared_route_expires_at_ms IS NOT NULL)
      ),
      CHECK (
        (current_route_id IS NULL AND current_generation IS NULL AND current_route_expires_at_ms IS NULL)
        OR (current_route_id IS NOT NULL AND current_generation IS NOT NULL
            AND current_generation > 0 AND current_route_expires_at_ms IS NOT NULL)
      ),
      CHECK (
        (running_mutation_id IS NULL AND running_mutation_expires_at_ms IS NULL)
        OR (running_mutation_id IS NOT NULL AND running_mutation_expires_at_ms IS NOT NULL)
      ),
      CHECK (prepared_route_id IS NULL OR prepared_route_id <> current_route_id),
      CHECK (current_generation IS NULL OR next_generation > current_generation)
    ) STRICT`;

const PLATFORM_SESSION_EXECUTION_SCHEMA_SQL =
  `CREATE TABLE platform_session_execution ${PLATFORM_SESSION_EXECUTION_SCHEMA_BODY}`;

export function createPlatformSessionExecutionSchema(database: DatabaseSync): void {
  database.exec(
    `CREATE TABLE IF NOT EXISTS platform_session_execution ${PLATFORM_SESSION_EXECUTION_SCHEMA_BODY}`,
  );
  assertPlatformSessionExecutionSchema(database);
}

/** Fail closed if an opener encounters a table with the integration name but a different shape. */
export function assertPlatformSessionExecutionSchema(database: DatabaseSync): void {
  assertNoTemporaryAuthorityObjects(
    database,
    ["platform_session_execution"],
    "platform_session_execution product/O12 contract",
  );
  const unexpectedAuxiliaries = database.prepare(
    `SELECT type, name FROM sqlite_master
     WHERE tbl_name COLLATE NOCASE = 'platform_session_execution'
       AND type IN ('trigger', 'index') AND sql IS NOT NULL
     ORDER BY type, name`,
  ).all() as Array<{ readonly type: string; readonly name: string }>;
  const columns = database.prepare("PRAGMA table_info(platform_session_execution)").all() as Array<{
    readonly name: string;
    readonly type: string;
    readonly notnull: number;
    readonly pk: number;
    readonly dflt_value: string | null;
  }>;
  const expected = [
    ["org_id", "TEXT", 1, 1, null],
    ["agent_id", "TEXT", 1, 2, null],
    ["session_id", "TEXT", 1, 3, null],
    ["prepared_route_id", "TEXT", 0, 0, null],
    ["prepared_route_expires_at_ms", "INTEGER", 0, 0, null],
    ["current_route_id", "TEXT", 0, 0, null],
    ["current_generation", "INTEGER", 0, 0, null],
    ["current_route_expires_at_ms", "INTEGER", 0, 0, null],
    ["running_mutation_id", "TEXT", 0, 0, null],
    ["running_mutation_expires_at_ms", "INTEGER", 0, 0, null],
    ["next_generation", "INTEGER", 1, 0, "1"],
    ["committed_leaf_id", "TEXT", 0, 0, null],
    ["workspace_manifest_id", "TEXT", 0, 0, null],
    ["revision", "INTEGER", 1, 0, "0"],
    ["updated_at_ms", "INTEGER", 1, 0, null],
  ] as const;
  const matches = columns.length === expected.length && columns.every((column, index) => {
    const wanted = expected[index]!;
    return column.name === wanted[0] && column.type.toUpperCase() === wanted[1] &&
      column.notnull === wanted[2] && column.pk === wanted[3] &&
      column.dflt_value === wanted[4];
  });
  const foreignKeys = database.prepare("PRAGMA foreign_key_list(platform_session_execution)").all() as Array<{
    readonly id: number;
    readonly seq: number;
    readonly table: string;
    readonly from: string;
    readonly to: string;
    readonly on_update: string;
    readonly on_delete: string;
    readonly match: string;
  }>;
  const orderedForeignKeys = [...foreignKeys].sort((left, right) => left.seq - right.seq);
  const expectedForeignKeyColumns = ["org_id", "agent_id", "session_id"];
  const exactParentForeignKey = orderedForeignKeys.length === expectedForeignKeyColumns.length &&
    orderedForeignKeys.every((entry, index) =>
      entry.id === orderedForeignKeys[0]!.id &&
      entry.seq === index &&
      entry.table === "platform_sessions" &&
      entry.from === expectedForeignKeyColumns[index] &&
      entry.to === expectedForeignKeyColumns[index] &&
      entry.on_update === "NO ACTION" &&
      entry.on_delete === "RESTRICT" &&
      entry.match === "NONE"
    );
  const schemaRow = database
    .prepare("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'platform_session_execution'")
    .get() as { readonly sql?: unknown } | undefined;
  const tableListRow = database.prepare(
    "SELECT strict FROM pragma_table_list WHERE name = 'platform_session_execution' AND schema = 'main'",
  ).get() as { readonly strict?: unknown } | undefined;
  const primaryKeyIndex = database.prepare(
    `SELECT name FROM pragma_index_list('platform_session_execution')
     WHERE origin = 'pk' AND "unique" = 1`,
  ).get() as { readonly name?: unknown } | undefined;
  const primaryKeyColumns = typeof primaryKeyIndex?.name === "string"
    ? database.prepare(`PRAGMA index_xinfo(${JSON.stringify(primaryKeyIndex.name)})`).all() as Array<{
      readonly seqno: number;
      readonly cid: number;
      readonly name: string | null;
      readonly coll: string | null;
      readonly key: number;
    }>
    : [];
  const expectedPrimaryKeyColumns = ["org_id", "agent_id", "session_id"];
  const exactPrimaryKey = primaryKeyColumns
    .filter((column) => column.key === 1)
    .sort((left, right) => left.seqno - right.seqno)
    .every((column, index) =>
      index < expectedPrimaryKeyColumns.length &&
      column.name === expectedPrimaryKeyColumns[index] &&
      column.coll?.toUpperCase() === "BINARY"
    ) && primaryKeyColumns.filter((column) => column.key === 1).length ===
      expectedPrimaryKeyColumns.length;
  if (
    !matches ||
    unexpectedAuxiliaries.length !== 0 ||
    !exactParentForeignKey ||
    tableListRow?.strict !== 1 ||
    !exactPrimaryKey ||
    typeof schemaRow?.sql !== "string" ||
    normalizeSqlStructure(schemaRow.sql) !==
      normalizeSqlStructure(PLATFORM_SESSION_EXECUTION_SCHEMA_SQL)
  ) {
    throw new Error("platform_session_execution schema does not match the required product/O12 contract");
  }
}
