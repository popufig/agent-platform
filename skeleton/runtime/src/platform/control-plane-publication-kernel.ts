/**
 * Generic atomic-publication transaction kernel.
 *
 * This module deliberately knows no production schema component, version, or
 * marker value. It proves only the transaction protocol used by a future
 * publisher. The publisher must securely create the database file and
 * configure WAL/FULL plus the mandatory constraint PRAGMAs on the exact
 * connection transferred here. The complete schema manifest and production
 * seed validation remain outside this generic foundation.
 *
 * The adopter and every plan callback are trusted publisher code. JavaScript
 * cannot revoke a raw Database alias retained before adoption, so the concrete
 * initializer must open, configure, adopt, and immediately run publication in
 * one scope that does not capture or pass that raw alias to its fixed plan.
 */
import Database from "better-sqlite3";

export type PublicationSqlValue =
  | null
  | number
  | bigint
  | string
  | Uint8Array;

export type PublicationBindings = readonly PublicationSqlValue[];

export type PublicationFaultPoint =
  | "after-begin-immediate"
  | `after-fragment:${string}`
  | "after-fresh-seed"
  | "after-registry-marker"
  | "after-global-assertion"
  | "after-final-marker"
  | "before-commit"
  | "after-commit-before-return";

export type LockedPublicationState =
  | { readonly kind: "EMPTY" }
  | { readonly kind: "COMPLETE" }
  | { readonly kind: "REJECT"; readonly reason: string };

export interface PublicationReadSql {
  queryOne<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): Row | undefined;

  queryAll<Row extends object>(
    sql: string,
    bindings?: PublicationBindings,
  ): readonly Row[];
}

export interface PublicationMutationSql extends PublicationReadSql {
  /** Execute exactly one statement that SQLite classifies as non-readonly. */
  execute(sql: string, bindings?: PublicationBindings): void;

  /**
   * Run work in a subordinate savepoint. The callback receives another scoped
   * facade, never the connection or a prepared statement.
   */
  withSavepoint<Result>(
    label: string,
    body: (sql: PublicationMutationSql) => Result,
  ): Result;
}

export interface PublicationSingleWriteSql {
  /** Execute the sole write owned by this capability. */
  execute(sql: string, bindings?: PublicationBindings): void;
}

export interface PublicationFragment {
  readonly name: string;
  install(sql: PublicationMutationSql): unknown;
}

export interface AtomicPublicationPlan<Seed, FreshAttribution> {
  /** Order is authority: the kernel copies and executes this list once. */
  readonly fragments: readonly PublicationFragment[];

  /**
   * Exact ordered SQL inventory available after the final marker. The kernel
   * freezes it before BEGIN IMMEDIATE, permits only SELECT/WITH, and
   * requires the assertion callback to consume every entry exactly once.
   */
  readonly finalVerificationSql: readonly string[];

  classifyLocked(read: PublicationReadSql): LockedPublicationState;

  assertExactComplete(read: PublicationReadSql, seed: Seed): void;

  writeFreshSeed(
    sql: PublicationMutationSql,
    seed: Seed,
    attribution: FreshAttribution,
  ): void;

  writeRegistryMarker(sql: PublicationSingleWriteSql): void;

  assertBeforeFinalMarker(read: PublicationReadSql, seed: Seed): void;

  writeFinalMarker(sql: PublicationSingleWriteSql): void;

  assertFinalComplete(read: PublicationReadSql, seed: Seed): void;
}

export interface UnsafePublicationKernelTestHooks {
  /** Fault/observation hook. It intentionally receives no database capability. */
  readonly at?: (point: PublicationFaultPoint) => void;

  /**
   * Test seam for the COMMIT response boundary. Production omits it. The hook
   * receives only a one-shot COMMIT function, never the database.
   */
  readonly attemptCommit?: (commit: () => void) => void;
}

export interface AtomicPublicationInput<Seed, FreshAttribution> {
  /**
   * One-shot ownership handle for an already configured publication
   * connection. The kernel consumes and closes it on every exit path.
   */
  readonly connection: ConfiguredPublicationConnection;
  readonly seed: Seed;
  readonly freshAttribution?: FreshAttribution;
  readonly plan: AtomicPublicationPlan<Seed, FreshAttribution>;
}

export type AtomicPublicationResult =
  | { readonly status: "PUBLISHED" }
  | { readonly status: "EXACT_COMPLETE" };

export class PublicationKernelError extends Error {
  constructor(
    readonly code:
      | "INVALID_PLAN"
      | "CONNECTION_CONTRACT"
      | "CLEANUP_FAILED"
      | "PUBLICATION_REJECTED"
      | "SQL_POLICY_VIOLATION"
      | "TRANSACTION_INVARIANT"
      | "COMMIT_OUTCOME_UNKNOWN"
      | "RESPONSE_LOST",
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "PublicationKernelError";
  }
}

export class PublicationRejectedError extends PublicationKernelError {
  constructor(message: string, options?: ErrorOptions) {
    super("PUBLICATION_REJECTED", message, options);
    this.name = "PublicationRejectedError";
  }
}

export class PublicationCommitOutcomeUnknownError extends PublicationKernelError {
  constructor(cause: unknown) {
    super(
      "COMMIT_OUTCOME_UNKNOWN",
      "publication COMMIT outcome is unknown; reopen with an exact classifier",
      { cause },
    );
    this.name = "PublicationCommitOutcomeUnknownError";
  }
}

export class PublicationResponseLostError extends PublicationKernelError {
  constructor(cause: unknown) {
    super(
      "RESPONSE_LOST",
      "publication committed but the caller response was lost",
      { cause },
    );
    this.name = "PublicationResponseLostError";
  }
}

/**
 * Opaque one-shot ownership handle. It deliberately exposes no SQL or
 * connection method to publication plans.
 */
declare const configuredPublicationConnectionBrand: unique symbol;
export interface ConfiguredPublicationConnection {
  readonly [configuredPublicationConnectionBrand]: true;
}

const configuredPublicationDatabases = new WeakMap<
  ConfiguredPublicationConnection,
  Database.Database
>();
const configuredPublicationHandles = new WeakSet<ConfiguredPublicationConnection>();
const publicationDatabaseOwnershipMarker = Symbol(
  "agent-platform.publication-database-ownership",
);

function reservePublicationDatabaseIdentity(database: Database.Database): void {
  let existing: PropertyDescriptor | undefined;
  try {
    existing = Object.getOwnPropertyDescriptor(
      database,
      publicationDatabaseOwnershipMarker,
    );
  } catch (cause) {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "publication connection identity could not be inspected",
      { cause },
    );
  }
  if (existing !== undefined) {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "publication connection is being adopted or was already adopted",
    );
  }

  // This must be a fresh value per attempt. Proxy invariants require a
  // successful non-configurable definition to reach the underlying target;
  // a second wrapper around that target therefore cannot reserve it again.
  const reservation = Object.freeze({});
  try {
    Object.defineProperty(database, publicationDatabaseOwnershipMarker, {
      configurable: false,
      enumerable: false,
      value: reservation,
      writable: false,
    });
  } catch (cause) {
    // No ownership transfer is claimed when the reservation itself fails.
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "publication connection identity could not be reserved",
      { cause },
    );
  }
}

function pragmaSimple(database: Database.Database, name: string): unknown {
  return database.pragma(name, { simple: true });
}

function assertPublicationNamespaceClosure(
  database: Database.Database,
  code: "CONNECTION_CONTRACT" | "SQL_POLICY_VIOLATION",
): void {
  const temporaryObjectStatement = database.prepare<[], {
    readonly type: string;
    readonly name: string;
    readonly tbl_name: string;
  }>(`SELECT type, name, tbl_name
        FROM temp.sqlite_schema
       ORDER BY type COLLATE BINARY, name COLLATE BINARY
       LIMIT 1`);
  if (!temporaryObjectStatement.readonly) {
    throw new PublicationKernelError(
      "TRANSACTION_INVARIANT",
      "publication TEMP-schema inspection must be SQLite-readonly",
    );
  }
  if (temporaryObjectStatement.get() !== undefined) {
    throw new PublicationKernelError(
      code,
      "publication requires an empty TEMP schema",
    );
  }

  const databaseListStatement = database.prepare<[], {
    readonly name: string;
    readonly file: string;
  }>("PRAGMA database_list");
  if (!databaseListStatement.readonly) {
    throw new PublicationKernelError(
      "TRANSACTION_INVARIANT",
      "publication namespace inspection must be SQLite-readonly",
    );
  }
  const databases = databaseListStatement.all();
  const mainDatabases = databases.filter((entry) => entry.name === "main");
  const temporaryDatabases = databases.filter((entry) => entry.name === "temp");
  const attachedDatabases = databases.filter(
    (entry) => entry.name !== "main" && entry.name !== "temp",
  );
  if (mainDatabases.length !== 1 ||
      mainDatabases[0]?.file.length === 0 ||
      temporaryDatabases.length > 1 ||
      temporaryDatabases.some((entry) => entry.file.length !== 0) ||
      attachedDatabases.length !== 0) {
    throw new PublicationKernelError(
      code,
      code === "CONNECTION_CONTRACT"
        ? "publication connection requires one file-backed main, an empty TEMP schema, and no attachment"
        : "publication SQL may not create TEMP objects or attach an auxiliary schema",
    );
  }
}

function assertConfiguredPublicationDatabase(database: Database.Database): void {
  if (!database.open || database.memory || database.readonly || database.inTransaction) {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "publication requires an open writable file database outside a transaction",
    );
  }

  const journalMode = pragmaSimple(database, "journal_mode");
  if (typeof journalMode !== "string" || journalMode.toLowerCase() !== "wal") {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "publication connection must already use WAL",
    );
  }

  assertPublicationNamespaceClosure(database, "CONNECTION_CONTRACT");

  const requiredIntegers = Object.freeze([
    ["synchronous", 2],
    ["foreign_keys", 1],
    ["recursive_triggers", 1],
    ["ignore_check_constraints", 0],
    ["defer_foreign_keys", 0],
    ["query_only", 0],
    ["trusted_schema", 0],
  ] as const);
  for (const [name, expected] of requiredIntegers) {
    if (pragmaSimple(database, name) !== expected) {
      throw new PublicationKernelError(
        "CONNECTION_CONTRACT",
        `publication connection requires PRAGMA ${name} = ${expected}`,
      );
    }
  }
}

/**
 * Transfer one already configured better-sqlite3 connection to the kernel.
 *
 * The caller must have opened an existing securely bootstrapped file with
 * `fileMustExist: true`, established WAL/FULL and the mandatory constraint
 * PRAGMAs on this exact connection, and must not use its raw reference after
 * successful return. Failure before the target-identity reservation leaves
 * ownership and cleanup with the caller. After reservation, contract rejection
 * attempts to close before it throws; if that cleanup also fails, the caller
 * still holds the raw reference and is responsible for emergency cleanup.
 * Ownership transfers to the returned handle only on success.
 */
export function adoptConfiguredPublicationConnection(
  database: Database.Database,
): ConfiguredPublicationConnection {
  if (!(database instanceof Database)) {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "publication connection must be a better-sqlite3 Database instance",
    );
  }
  reservePublicationDatabaseIdentity(database);
  try {
    assertConfiguredPublicationDatabase(database);
    const handle = Object.freeze({}) as ConfiguredPublicationConnection;
    configuredPublicationHandles.add(handle);
    configuredPublicationDatabases.set(handle, database);
    return handle;
  } catch (error) {
    let closeError: unknown;
    try {
      if (database.open) database.close();
    } catch (candidate) {
      closeError = candidate;
    }
    if (closeError !== undefined) {
      throw new PublicationKernelError(
        "CONNECTION_CONTRACT",
        "publication connection contract failed and close was incomplete",
        {
          cause: new AggregateError(
            [error, closeError],
            "publication connection adoption failed",
          ),
        },
      );
    }
    throw error;
  }
}

/**
 * Close a successfully adopted connection if publication has not consumed it.
 * This makes the narrow adopt-to-run exception window deterministic without
 * exposing SQL. Disposal is idempotent for a genuine handle; a forged handle
 * is rejected.
 */
export function disposeConfiguredPublicationConnection(
  handle: ConfiguredPublicationConnection,
): void {
  if (!configuredPublicationHandles.has(handle)) {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "configured publication connection handle is invalid",
    );
  }
  const database = configuredPublicationDatabases.get(handle);
  if (!database) return;
  configuredPublicationDatabases.delete(handle);
  try {
    if (database.open) database.close();
  } catch (cause) {
    throw new PublicationKernelError(
      "CLEANUP_FAILED",
      "unused configured publication connection could not close",
      { cause },
    );
  }
}

function consumeConfiguredPublicationConnection(
  handle: ConfiguredPublicationConnection,
): Database.Database {
  if (!configuredPublicationHandles.has(handle)) {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "configured publication connection handle is invalid",
    );
  }
  const database = configuredPublicationDatabases.get(handle);
  if (!database) {
    throw new PublicationKernelError(
      "CONNECTION_CONTRACT",
      "publication connection is invalid or was already consumed",
    );
  }
  configuredPublicationDatabases.delete(handle);
  return database;
}

type KernelPhase =
  | "LOCKED_CLASSIFICATION"
  | "COMPLETE_ASSERTION"
  | "FRAGMENT_INSTALL"
  | "FRESH_SEED"
  | "REGISTRY_MARKER"
  | "PRE_FINAL_ASSERTION"
  | "FINAL_MARKER"
  | "SEALED_ASSERTION"
  | "COMMITTING"
  | "CLOSED";

const FORBIDDEN_STATEMENT_KEYWORDS = new Set([
  "ANALYZE",
  "ATTACH",
  "BEGIN",
  "COMMIT",
  "DETACH",
  "END",
  "PRAGMA",
  "REINDEX",
  "RELEASE",
  "ROLLBACK",
  "SAVEPOINT",
  "VACUUM",
]);

function skipSqlTrivia(sql: string, initialOffset = 0): number {
  let offset = initialOffset;
  while (offset < sql.length) {
    const character = sql[offset];
    if (character === ";" || /\s/u.test(character ?? "")) {
      offset += 1;
      continue;
    }
    if (sql.startsWith("--", offset)) {
      const newline = sql.indexOf("\n", offset + 2);
      return newline === -1 ? sql.length : skipSqlTrivia(sql, newline + 1);
    }
    if (sql.startsWith("/*", offset)) {
      const end = sql.indexOf("*/", offset + 2);
      if (end === -1) {
        throw new PublicationKernelError(
          "SQL_POLICY_VIOLATION",
          "unterminated SQL block comment",
        );
      }
      offset = end + 2;
      continue;
    }
    break;
  }
  return offset;
}

function readSqlIdentifier(sql: string, initialOffset: number): {
  readonly identifier: string;
  readonly nextOffset: number;
} {
  const offset = skipSqlTrivia(sql, initialOffset);
  const match = /^[A-Za-z_][A-Za-z0-9_]*/u.exec(sql.slice(offset));
  if (!match) {
    throw new PublicationKernelError(
      "SQL_POLICY_VIOLATION",
      "SQL statement must begin with an ASCII keyword",
    );
  }
  return Object.freeze({
    identifier: match[0].toUpperCase(),
    nextOffset: offset + match[0].length,
  });
}

function firstSqlKeyword(sql: string): string {
  return readSqlIdentifier(sql, 0).identifier;
}

function assertStatementPolicy(sql: string): void {
  const first = readSqlIdentifier(sql, 0);
  const keyword = first.identifier;
  if (FORBIDDEN_STATEMENT_KEYWORDS.has(keyword)) {
    throw new PublicationKernelError(
      "SQL_POLICY_VIOLATION",
      `${keyword} is owned by the publication kernel`,
    );
  }
  if (keyword === "CREATE") {
    const second = readSqlIdentifier(sql, first.nextOffset).identifier;
    if (second === "TEMP" || second === "TEMPORARY" || second === "VIRTUAL") {
      throw new PublicationKernelError(
        "SQL_POLICY_VIOLATION",
        `CREATE ${second} is forbidden inside publication`,
      );
    }
  }
}

function assertReadStatementPolicy(sql: string): void {
  assertStatementPolicy(sql);
  const keyword = firstSqlKeyword(sql);
  if (keyword !== "SELECT" && keyword !== "WITH") {
    throw new PublicationKernelError(
      "SQL_POLICY_VIOLATION",
      `read facade refuses ${keyword}`,
    );
  }
}

function assertSynchronousResult(value: unknown, context: string): void {
  if ((typeof value === "object" || typeof value === "function") &&
      value !== null &&
      typeof (value as { readonly then?: unknown }).then === "function") {
    throw new PublicationKernelError(
      "INVALID_PLAN",
      `${context} returned a Promise; publication callbacks must be synchronous`,
    );
  }
}

class PublicationEngine {
  readonly #database: Database.Database;
  #phase: KernelPhase = "CLOSED";
  #savepointSequence = 0;

  constructor(database: Database.Database) {
    this.#database = database;
  }

  get open(): boolean {
    return this.#database.open;
  }

  get inTransaction(): boolean {
    return this.#database.inTransaction;
  }

  get phase(): KernelPhase {
    return this.#phase;
  }

  setPhase(phase: KernelPhase): void {
    this.#phase = phase;
  }

  beginImmediate(): void {
    if (this.#phase !== "CLOSED" || this.#database.inTransaction) {
      throw new PublicationKernelError(
        "TRANSACTION_INVARIANT",
        "publication must begin outside a transaction",
      );
    }
    this.#database.exec("BEGIN IMMEDIATE");
    if (!this.#database.inTransaction) {
      throw new PublicationKernelError(
        "TRANSACTION_INVARIANT",
        "BEGIN IMMEDIATE did not acquire the outer transaction",
      );
    }
    this.#phase = "LOCKED_CLASSIFICATION";
  }

  assertOuterTransaction(context: string): void {
    if (!this.#database.inTransaction) {
      throw new PublicationKernelError(
        "TRANSACTION_INVARIANT",
        `outer publication transaction was lost ${context}`,
      );
    }
  }

  queryOne<Row extends object>(
    expectedPhase: KernelPhase,
    sql: string,
    bindings: PublicationBindings,
  ): Row | undefined {
    const statement = this.#prepareReadonly(expectedPhase, sql);
    return statement.get(...bindings) as Row | undefined;
  }

  queryAll<Row extends object>(
    expectedPhase: KernelPhase,
    sql: string,
    bindings: PublicationBindings,
  ): readonly Row[] {
    const statement = this.#prepareReadonly(expectedPhase, sql);
    return Object.freeze(statement.all(...bindings) as Row[]);
  }

  executeWrite(
    expectedPhase: KernelPhase,
    sql: string,
    bindings: PublicationBindings,
    onDispatch?: () => void,
  ): void {
    this.#assertPhase(expectedPhase);
    this.assertOuterTransaction(`before ${expectedPhase} write`);
    assertPublicationNamespaceClosure(this.#database, "SQL_POLICY_VIOLATION");
    assertStatementPolicy(sql);
    const statement = this.#database.prepare(sql);
    if (statement.readonly) {
      throw new PublicationKernelError(
        "SQL_POLICY_VIOLATION",
        "write facade requires sqlite3_stmt_readonly = false",
      );
    }
    const fixedBindings = Object.freeze([...bindings]);
    onDispatch?.();
    statement.run(...fixedBindings);
    assertPublicationNamespaceClosure(this.#database, "SQL_POLICY_VIOLATION");
    this.assertOuterTransaction(`after ${expectedPhase} write`);
  }

  withSavepoint<Result>(
    expectedPhase: KernelPhase,
    label: string,
    body: () => Result,
  ): Result {
    this.#assertPhase(expectedPhase);
    this.assertOuterTransaction(`before savepoint ${label}`);
    if (!/^[a-z][a-z0-9_-]{0,63}$/u.test(label)) {
      throw new PublicationKernelError(
        "INVALID_PLAN",
        `invalid savepoint label ${JSON.stringify(label)}`,
      );
    }
    this.#savepointSequence += 1;
    const name = `publication_${this.#savepointSequence}`;
    this.#database.exec(`SAVEPOINT ${name}`);
    try {
      const result = body();
      assertSynchronousResult(result, `savepoint ${label}`);
      this.assertOuterTransaction(`before releasing savepoint ${label}`);
      this.#database.exec(`RELEASE ${name}`);
      this.assertOuterTransaction(`after releasing savepoint ${label}`);
      return result;
    } catch (error) {
      if (this.#database.inTransaction) {
        try {
          this.#database.exec(`ROLLBACK TO ${name}`);
          this.#database.exec(`RELEASE ${name}`);
        } catch {
          // Preserve the original failure. The outer handler will roll back or
          // classify the connection as unusable.
        }
      }
      throw error;
    }
  }

  commit(onDispatch: () => void): void {
    this.#assertPhase("COMMITTING");
    this.assertOuterTransaction("before COMMIT");
    onDispatch();
    this.#database.exec("COMMIT");
    if (this.#database.inTransaction) {
      throw new PublicationKernelError(
        "TRANSACTION_INVARIANT",
        "COMMIT returned while the outer publication transaction remained active",
      );
    }
  }

  rollback(): void {
    if (this.#database.open && this.#database.inTransaction) {
      this.#database.exec("ROLLBACK");
    }
  }

  close(): void {
    try {
      if (this.#database.open) this.#database.close();
    } finally {
      this.#phase = "CLOSED";
    }
  }

  #prepareReadonly(expectedPhase: KernelPhase, sql: string): Database.Statement {
    this.#assertPhase(expectedPhase);
    this.assertOuterTransaction(`before ${expectedPhase} read`);
    assertPublicationNamespaceClosure(this.#database, "SQL_POLICY_VIOLATION");
    assertReadStatementPolicy(sql);
    const statement = this.#database.prepare(sql);
    if (!statement.readonly) {
      throw new PublicationKernelError(
        "SQL_POLICY_VIOLATION",
        "read facade requires sqlite3_stmt_readonly = true before execution",
      );
    }
    return statement;
  }

  #assertPhase(expectedPhase: KernelPhase): void {
    if (this.#phase !== expectedPhase) {
      throw new PublicationKernelError(
        "SQL_POLICY_VIOLATION",
        `SQL capability for ${expectedPhase} is inactive during ${this.#phase}`,
      );
    }
  }
}

const activePublicationFacades = new WeakSet<object>();
const usedSingleWriteFacades = new WeakSet<object>();
const inFlightSingleWriteFacades = new WeakSet<object>();
const frozenReadStates = new WeakMap<
  object,
  { cursor: number; inFlight: boolean; readonly inventory: readonly string[] }
>();

function activatePublicationFacade(facade: object): void {
  activePublicationFacades.add(facade);
}

function assertActivePublicationFacade(facade: object): void {
  if (!activePublicationFacades.has(facade)) {
    throw new PublicationKernelError(
      "SQL_POLICY_VIOLATION",
      "publication SQL capability escaped its callback scope",
    );
  }
}

function deactivatePublicationFacade(facade: object): void {
  activePublicationFacades.delete(facade);
}

abstract class ScopedReadFacade implements PublicationReadSql {
  readonly #engine: PublicationEngine;
  readonly #expectedPhase: KernelPhase;

  constructor(
    engine: PublicationEngine,
    expectedPhase: KernelPhase,
  ) {
    this.#engine = engine;
    this.#expectedPhase = expectedPhase;
    activatePublicationFacade(this);
  }

  queryOne<Row extends object>(
    sql: string,
    bindings: PublicationBindings = [],
  ): Row | undefined {
    assertActivePublicationFacade(this);
    return this.#engine.queryOne<Row>(this.#expectedPhase, sql, bindings);
  }

  queryAll<Row extends object>(
    sql: string,
    bindings: PublicationBindings = [],
  ): readonly Row[] {
    assertActivePublicationFacade(this);
    return this.#engine.queryAll<Row>(this.#expectedPhase, sql, bindings);
  }

  protected assertActive(): void {
    assertActivePublicationFacade(this);
  }
}

class ReadFacade extends ScopedReadFacade {}

class FrozenOrderedReadFacade extends ScopedReadFacade {
  constructor(
    engine: PublicationEngine,
    expectedPhase: KernelPhase,
    inventory: readonly string[],
  ) {
    super(engine, expectedPhase);
    frozenReadStates.set(this, { cursor: 0, inFlight: false, inventory });
  }

  override queryOne<Row extends object>(
    sql: string,
    bindings: PublicationBindings = [],
  ): Row | undefined {
    this.assertActive();
    const state = this.#assertNext(sql);
    try {
      const result = super.queryOne<Row>(sql, bindings);
      state.cursor += 1;
      return result;
    } finally {
      state.inFlight = false;
    }
  }

  override queryAll<Row extends object>(
    sql: string,
    bindings: PublicationBindings = [],
  ): readonly Row[] {
    this.assertActive();
    const state = this.#assertNext(sql);
    try {
      const result = super.queryAll<Row>(sql, bindings);
      state.cursor += 1;
      return result;
    } finally {
      state.inFlight = false;
    }
  }

  #assertNext(sql: string): {
    cursor: number;
    inFlight: boolean;
    readonly inventory: readonly string[];
  } {
    const state = frozenReadStates.get(this);
    if (!state) {
      throw new PublicationKernelError(
        "TRANSACTION_INVARIANT",
        "sealed verification state is unavailable",
      );
    }
    if (state.inFlight) {
      throw new PublicationKernelError(
        "SQL_POLICY_VIOLATION",
        "sealed verification statements may not execute reentrantly",
      );
    }
    const expected = state.inventory[state.cursor];
    if (expected === undefined || sql !== expected) {
      throw new PublicationKernelError(
        "SQL_POLICY_VIOLATION",
        "sealed verification SQL is absent from or out of order in the frozen inventory",
      );
    }
    state.inFlight = true;
    return state;
  }
}

function finishFrozenReadFacade(facade: FrozenOrderedReadFacade): void {
  const state = frozenReadStates.get(facade);
  if (!state) {
    throw new PublicationKernelError(
      "TRANSACTION_INVARIANT",
      "sealed verification state is unavailable",
    );
  }
  if (state.cursor !== state.inventory.length) {
    throw new PublicationKernelError(
      "INVALID_PLAN",
      `sealed verification consumed ${state.cursor} of ${state.inventory.length} frozen statements`,
    );
  }
}

class MutationFacade implements PublicationMutationSql {
  readonly #engine: PublicationEngine;
  readonly #expectedPhase: KernelPhase;

  constructor(engine: PublicationEngine, expectedPhase: KernelPhase) {
    this.#engine = engine;
    this.#expectedPhase = expectedPhase;
    activatePublicationFacade(this);
  }

  queryOne<Row extends object>(
    sql: string,
    bindings: PublicationBindings = [],
  ): Row | undefined {
    assertActivePublicationFacade(this);
    return this.#engine.queryOne<Row>(this.#expectedPhase, sql, bindings);
  }

  queryAll<Row extends object>(
    sql: string,
    bindings: PublicationBindings = [],
  ): readonly Row[] {
    assertActivePublicationFacade(this);
    return this.#engine.queryAll<Row>(this.#expectedPhase, sql, bindings);
  }

  execute(sql: string, bindings: PublicationBindings = []): void {
    assertActivePublicationFacade(this);
    this.#engine.executeWrite(this.#expectedPhase, sql, bindings);
  }

  withSavepoint<Result>(
    label: string,
    body: (sql: PublicationMutationSql) => Result,
  ): Result {
    assertActivePublicationFacade(this);
    return this.#engine.withSavepoint(this.#expectedPhase, label, () => {
      const nested = new MutationFacade(this.#engine, this.#expectedPhase);
      try {
        return body(nested);
      } finally {
        deactivatePublicationFacade(nested);
      }
    });
  }
}

class SingleWriteFacade implements PublicationSingleWriteSql {
  readonly #engine: PublicationEngine;
  readonly #expectedPhase: KernelPhase;

  constructor(
    engine: PublicationEngine,
    expectedPhase: KernelPhase,
  ) {
    this.#engine = engine;
    this.#expectedPhase = expectedPhase;
    activatePublicationFacade(this);
  }

  execute(sql: string, bindings: PublicationBindings = []): void {
    assertActivePublicationFacade(this);
    if (usedSingleWriteFacades.has(this) || inFlightSingleWriteFacades.has(this)) {
      throw new PublicationKernelError(
        "SQL_POLICY_VIOLATION",
        "single-write capability is in flight or was already consumed",
      );
    }
    inFlightSingleWriteFacades.add(this);
    try {
      this.#engine.executeWrite(this.#expectedPhase, sql, bindings, () => {
        usedSingleWriteFacades.add(this);
      });
    } finally {
      inFlightSingleWriteFacades.delete(this);
    }
  }
}

function finishSingleWriteFacade(facade: SingleWriteFacade): void {
  if (!usedSingleWriteFacades.has(facade)) {
    throw new PublicationKernelError(
      "INVALID_PLAN",
      "marker callback did not consume its one-shot write capability",
    );
  }
}

function useReadFacade<Result>(
  engine: PublicationEngine,
  phase: KernelPhase,
  callback: (read: PublicationReadSql) => Result,
): Result {
  engine.setPhase(phase);
  const facade = new ReadFacade(engine, phase);
  let result: Result;
  try {
    result = callback(facade);
  } finally {
    deactivatePublicationFacade(facade);
  }
  assertSynchronousResult(result, `${phase} callback`);
  return result;
}

function useFrozenReadFacade(
  engine: PublicationEngine,
  inventory: readonly string[],
  callback: (read: PublicationReadSql) => void,
): void {
  engine.setPhase("SEALED_ASSERTION");
  const facade = new FrozenOrderedReadFacade(
    engine,
    "SEALED_ASSERTION",
    inventory,
  );
  let result: unknown;
  try {
    result = callback(facade);
  } finally {
    deactivatePublicationFacade(facade);
  }
  assertSynchronousResult(result, "sealed assertion callback");
  finishFrozenReadFacade(facade);
}

function useMutationFacade(
  engine: PublicationEngine,
  phase: KernelPhase,
  callback: (sql: PublicationMutationSql) => unknown,
): void {
  engine.setPhase(phase);
  const facade = new MutationFacade(engine, phase);
  let result: unknown;
  try {
    result = callback(facade);
  } finally {
    deactivatePublicationFacade(facade);
  }
  assertSynchronousResult(result, `${phase} callback`);
}

function useSingleWriteFacade(
  engine: PublicationEngine,
  phase: "REGISTRY_MARKER" | "FINAL_MARKER",
  callback: (sql: PublicationSingleWriteSql) => void,
): void {
  engine.setPhase(phase);
  const facade = new SingleWriteFacade(engine, phase);
  let result: unknown;
  try {
    result = callback(facade);
  } finally {
    deactivatePublicationFacade(facade);
  }
  assertSynchronousResult(result, `${phase} callback`);
  finishSingleWriteFacade(facade);
}

function validateFragments(fragments: readonly PublicationFragment[]): readonly PublicationFragment[] {
  const copy = [...fragments];
  const validated: PublicationFragment[] = [];
  const names = new Set<string>();
  for (const fragment of copy) {
    const name = fragment.name;
    const install = fragment.install;
    if (!/^[a-z][a-z0-9_-]{0,63}$/u.test(name)) {
      throw new PublicationKernelError(
        "INVALID_PLAN",
        `invalid publication fragment name ${JSON.stringify(name)}`,
      );
    }
    if (typeof install !== "function") {
      throw new PublicationKernelError(
        "INVALID_PLAN",
        `publication fragment ${name} has no installer function`,
      );
    }
    if (names.has(name)) {
      throw new PublicationKernelError(
        "INVALID_PLAN",
        `duplicate publication fragment ${name}`,
      );
    }
    names.add(name);
    validated.push(Object.freeze({
      name,
      install(sql: PublicationMutationSql): unknown {
        return Reflect.apply(install, fragment, [sql]);
      },
    }));
  }
  return Object.freeze(validated);
}

function freezeFinalVerificationSql(sql: readonly string[]): readonly string[] {
  const copy = [...sql];
  for (const [index, statement] of copy.entries()) {
    if (statement.length === 0) {
      throw new PublicationKernelError(
        "INVALID_PLAN",
        `sealed verification statement ${index} is empty`,
      );
    }
    assertReadStatementPolicy(statement);
  }
  return Object.freeze(copy);
}

function capturePublicationCallback<Arguments extends unknown[], Result>(
  owner: object,
  name: string,
  value: unknown,
): (...args: Arguments) => Result {
  if (typeof value !== "function") {
    throw new PublicationKernelError(
      "INVALID_PLAN",
      `publication plan callback ${name} must be a function`,
    );
  }
  return Object.freeze((...args: Arguments): Result =>
    Reflect.apply(value, owner, args) as Result);
}

function freezeAtomicPublicationPlan<Seed, FreshAttribution>(
  source: AtomicPublicationPlan<Seed, FreshAttribution>,
): AtomicPublicationPlan<Seed, FreshAttribution> {
  if ((typeof source !== "object" && typeof source !== "function") || source === null) {
    throw new PublicationKernelError(
      "INVALID_PLAN",
      "publication plan must be an object",
    );
  }
  return Object.freeze({
    fragments: validateFragments(source.fragments),
    finalVerificationSql: freezeFinalVerificationSql(source.finalVerificationSql),
    classifyLocked: capturePublicationCallback<
      [PublicationReadSql],
      LockedPublicationState
    >(source, "classifyLocked", source.classifyLocked),
    assertExactComplete: capturePublicationCallback<
      [PublicationReadSql, Seed],
      void
    >(source, "assertExactComplete", source.assertExactComplete),
    writeFreshSeed: capturePublicationCallback<
      [PublicationMutationSql, Seed, FreshAttribution],
      void
    >(source, "writeFreshSeed", source.writeFreshSeed),
    writeRegistryMarker: capturePublicationCallback<
      [PublicationSingleWriteSql],
      void
    >(source, "writeRegistryMarker", source.writeRegistryMarker),
    assertBeforeFinalMarker: capturePublicationCallback<
      [PublicationReadSql, Seed],
      void
    >(source, "assertBeforeFinalMarker", source.assertBeforeFinalMarker),
    writeFinalMarker: capturePublicationCallback<
      [PublicationSingleWriteSql],
      void
    >(source, "writeFinalMarker", source.writeFinalMarker),
    assertFinalComplete: capturePublicationCallback<
      [PublicationReadSql, Seed],
      void
    >(source, "assertFinalComplete", source.assertFinalComplete),
  });
}

function normalizeLockedPublicationState(value: unknown): LockedPublicationState {
  if ((typeof value !== "object" && typeof value !== "function") || value === null) {
    throw new PublicationKernelError(
      "INVALID_PLAN",
      "locked classifier must return a state object",
    );
  }
  const kind = Reflect.get(value, "kind") as unknown;
  if (kind === "EMPTY" || kind === "COMPLETE") {
    return Object.freeze({ kind });
  }
  if (kind === "REJECT") {
    const reason = Reflect.get(value, "reason") as unknown;
    if (typeof reason !== "string") {
      throw new PublicationKernelError(
        "INVALID_PLAN",
        "locked REJECT state must contain a string reason",
      );
    }
    return Object.freeze({ kind, reason });
  }
  throw new PublicationKernelError(
    "INVALID_PLAN",
    "locked classifier returned an unknown state",
  );
}

function collectCleanupErrors(
  engine: PublicationEngine,
  rollback: boolean,
): readonly unknown[] {
  const errors: unknown[] = [];
  if (rollback) {
    try {
      engine.rollback();
    } catch (error) {
      errors.push(error);
    }
  }
  try {
    engine.close();
  } catch (error) {
    errors.push(error);
  }
  return Object.freeze(errors);
}

function outcomeCause(
  primary: unknown,
  cleanupErrors: readonly unknown[],
  message: string,
): unknown {
  return cleanupErrors.length === 0
    ? primary
    : new AggregateError([primary, ...cleanupErrors], message);
}

function transactionIsProvablyActive(engine: PublicationEngine): boolean {
  try {
    return engine.open && engine.inTransaction;
  } catch {
    return false;
  }
}

function runHook(
  hook: ((point: PublicationFaultPoint) => void) | undefined,
  point: PublicationFaultPoint,
): void {
  if (!hook) return;
  const result: unknown = hook(point);
  assertSynchronousResult(result, `hook ${point}`);
}

/**
 * Run one generic atomic publication or verify an exact completed publication.
 *
 * The function is synchronous because the SQLite driver and every callback are
 * synchronous. No callback receives the raw database or a prepared statement.
 */
function runAtomicPublicationInternal<Seed, FreshAttribution>(
  input: AtomicPublicationInput<Seed, FreshAttribution>,
  unsafeTestHooks: UnsafePublicationKernelTestHooks | undefined,
): AtomicPublicationResult {
  const database = consumeConfiguredPublicationConnection(input.connection);
  const engine = new PublicationEngine(database);
  let transactionBegan = false;
  let commitInvoked = false;
  let commitDispatched = false;
  let commitReturned = false;
  let closeAttempted = false;

  const closeOnce = (): void => {
    if (closeAttempted) return;
    closeAttempted = true;
    engine.close();
  };

  try {
    const sourcePlan = input.plan;
    const seed = input.seed;
    const freshAttribution = input.freshAttribution;
    const plan = freezeAtomicPublicationPlan(sourcePlan);

    // Adoption transfers ownership, but JavaScript cannot revoke a trusted
    // caller's retained raw alias. Recheck immediately before BEGIN so an
    // accidental post-adoption PRAGMA change fails closed.
    assertConfiguredPublicationDatabase(database);
    engine.beginImmediate();
    transactionBegan = true;
    runHook(unsafeTestHooks?.at, "after-begin-immediate");

    const state = normalizeLockedPublicationState(useReadFacade(
      engine,
      "LOCKED_CLASSIFICATION",
      (read) => plan.classifyLocked(read),
    ));

    if (state.kind === "REJECT") {
      throw new PublicationRejectedError(state.reason);
    }

    if (state.kind === "COMPLETE") {
      useReadFacade(
        engine,
        "COMPLETE_ASSERTION",
        (read) => plan.assertExactComplete(read, seed),
      );
    } else {
      if (freshAttribution === undefined) {
        throw new PublicationRejectedError(
          "fresh publication requires explicit creation attribution",
        );
      }

      for (const fragment of plan.fragments) {
        engine.setPhase("FRAGMENT_INSTALL");
        engine.assertOuterTransaction(`before fragment ${fragment.name}`);
        engine.withSavepoint("FRAGMENT_INSTALL", fragment.name, () => {
          useMutationFacade(engine, "FRAGMENT_INSTALL", (sql) => fragment.install(sql));
        });
        engine.assertOuterTransaction(`after fragment ${fragment.name}`);
        runHook(unsafeTestHooks?.at, `after-fragment:${fragment.name}`);
      }

      useMutationFacade(
        engine,
        "FRESH_SEED",
        (sql) => plan.writeFreshSeed(
          sql,
          seed,
          freshAttribution,
        ),
      );
      runHook(unsafeTestHooks?.at, "after-fresh-seed");

      useSingleWriteFacade(
        engine,
        "REGISTRY_MARKER",
        (sql) => plan.writeRegistryMarker(sql),
      );
      runHook(unsafeTestHooks?.at, "after-registry-marker");

      useReadFacade(
        engine,
        "PRE_FINAL_ASSERTION",
        (read) => plan.assertBeforeFinalMarker(read, seed),
      );
      runHook(unsafeTestHooks?.at, "after-global-assertion");

      useSingleWriteFacade(
        engine,
        "FINAL_MARKER",
        (sql) => plan.writeFinalMarker(sql),
      );
      runHook(unsafeTestHooks?.at, "after-final-marker");

      useFrozenReadFacade(
        engine,
        plan.finalVerificationSql,
        (read) => plan.assertFinalComplete(read, seed),
      );
    }

    runHook(unsafeTestHooks?.at, "before-commit");
    engine.setPhase("COMMITTING");

    let commitCapabilityActive = true;
    const commit = (): void => {
      if (!commitCapabilityActive) {
        throw new PublicationKernelError(
          "TRANSACTION_INVARIANT",
          "COMMIT capability escaped its callback scope",
        );
      }
      if (commitInvoked) {
        throw new PublicationKernelError(
          "TRANSACTION_INVARIANT",
          "COMMIT capability was already consumed",
        );
      }
      commitInvoked = true;
      engine.commit(() => {
        commitDispatched = true;
      });
      commitReturned = true;
    };

    try {
      if (unsafeTestHooks?.attemptCommit) {
        const result: unknown = unsafeTestHooks.attemptCommit(commit);
        assertSynchronousResult(result, "COMMIT attempt hook");
      } else commit();
      if (!commitInvoked || !commitReturned || engine.inTransaction) {
        throw new PublicationKernelError(
          "TRANSACTION_INVARIANT",
          "COMMIT attempt returned without committing the outer transaction",
        );
      }
    } finally {
      commitCapabilityActive = false;
    }

    runHook(unsafeTestHooks?.at, "after-commit-before-return");

    closeOnce();
    return Object.freeze({
      status: state.kind === "COMPLETE" ? "EXACT_COMPLETE" : "PUBLISHED",
    });
  } catch (primary) {
    const activeTransaction = transactionIsProvablyActive(engine);

    if (commitReturned) {
      const cleanupErrors = closeAttempted
        ? Object.freeze([])
        : collectCleanupErrors(engine, false);
      throw new PublicationResponseLostError(outcomeCause(
        primary,
        cleanupErrors,
        "publication committed and connection cleanup also failed",
      ));
    }

    if (commitDispatched && !activeTransaction) {
      const cleanupErrors = collectCleanupErrors(engine, false);
      throw new PublicationCommitOutcomeUnknownError(outcomeCause(
        primary,
        cleanupErrors,
        "publication outcome is unknown and connection cleanup also failed",
      ));
    }

    const cleanupErrors = collectCleanupErrors(engine, activeTransaction);
    if (cleanupErrors.length > 0) {
      throw new PublicationKernelError(
        "CLEANUP_FAILED",
        "publication failed before a known COMMIT and cleanup was incomplete",
        {
          cause: new AggregateError(
            [primary, ...cleanupErrors],
            "publication failure and cleanup failures",
          ),
        },
      );
    }
    throw primary;
  }
}

export function runAtomicPublication<Seed, FreshAttribution>(
  input: AtomicPublicationInput<Seed, FreshAttribution>,
): AtomicPublicationResult {
  return runAtomicPublicationInternal(input, undefined);
}

/** @internal Test-only fault injection; production callers use runAtomicPublication. */
export function runAtomicPublicationWithUnsafeTestHooks<Seed, FreshAttribution>(
  input: AtomicPublicationInput<Seed, FreshAttribution>,
  hooks: UnsafePublicationKernelTestHooks,
): AtomicPublicationResult {
  return runAtomicPublicationInternal(input, hooks);
}
