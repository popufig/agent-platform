# Final-v12 R DB-role native transaction primitive feasibility preparation

**Status:** `[A] RESEARCH-ONLY, DECISION-NEUTRAL, EXECUTED DUAL-DRIVER EVIDENCE / NO R API,
SQL, ADAPTER, OR SOURCE AUTHORITY / INDEPENDENT REVIEW REQUIRED`.

This preparation answers one narrow question: which native SQLite/driver primitives are demonstrably available
to a later exact R literal packet, and where do the two drivers or the native cutlines force that later packet
to make an explicit choice? It does not choose a role method, DTO, SQL string, statement name, statement count,
bind order, projection order, transaction carrier, error carrier, cleanup API, database-time transport, source
declaration order, implementation, or test postimage. It creates no production or test file and grants no R
completion credit.

The evidence labels in this file are closed:

- `[M]` is a constraint already mechanically imposed by accepted authority;
- `[C]` is an API, SQL, adapter, or proof choice still requiring a later Boss-confirmed exact packet; and
- `[A]` is an observed diagnostic result, scratch candidate, negative control, or review statement with zero R
  literal/source authority.

No other evidence label is used. In particular, successful execution below proves feasibility or refutation of
a primitive only. It does not silently select that primitive for R.

## 1. First-principles boundary

`[M]` The later R owner needs fixed-statement, role-scoped database operations whose observable result cannot be
manufactured from a raw driver shape, an error message, a stale `changes()` register, a later current selector,
or database state observed after the native durable-outcome cutline.

`[M]` Existing-only opening, exact integer transport, storage-class preservation, transaction state, immediate
DML row-count proof, unknown-COMMIT classification, and resource shutdown must be evidenced independently for
both current driver families. Conformance on both drivers does not change the already selected production
driver assignment.

`[M]` That assignment is already fixed: operational writers, current-handle paths, live readers, and fresh
unknown-COMMIT classifiers use Node; completed-reopen work uses fresh existing-only, query-only Better
connections. A caller cannot choose or substitute the driver, and this feasibility probe does not reopen that
decision.

`[M]` Purpose-owned SQL remains purpose-owned. A scratch diagnostic that happens to contain the same text as a
purpose statement gains no R name, ordinal, byte, hash, count, or ownership credit.

`[M]` Normal return from the called commit primitive is already the trustworthy-success boundary. `[C]` A
later exact R packet must select the complete method/DTO/SQL/adapter bytes, including that primitive's
identifier, source position, and internal carrier bytes. This preparation narrows unsafe or non-portable
candidates but does not make those literal selections.

## 2. Governing snapshot and pins

Snapshot: 2026-08-21, intentionally dirty shared worktree. Counts are LF records and raw regular-file bytes.
The files were read at the exact postimages below before the probe was authored.

| Input | SHA-256 | LF / bytes | Role here |
|---|---|---:|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4,381 | process, confirmation, no-compatibility, adversarial review |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 | highest substantive principles |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | 5,737 / 444,845 | latest living decisions, including Decisions 37 and 38 |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 | rejected transaction, cleanup, and publication mechanisms |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 | non-conflicting live publication/opening/unknown-COMMIT rules |
| `docs/research/successor-registry-admin-literal-completion-choice-packet.md` | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | 1,351 / 82,844 | accepted R semantic obligations |
| `docs/research/successor-registry-admin-literal-completion-choice-acceptance-receipt.md` | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | 69 / 3,791 | accepted continuation evidence |
| `docs/research/successor-registry-admin-exact-annex-draft.md` | `5151d8424c58849d4a02e61e4a19e1ecc8eff60f4a0b5b570d799fdd5249db01` | 1,267 / 71,924 | selected semantic predecessor |
| `docs/research/final-v12-r-configured-role-provider-and-purpose-cap-correction-packet.md` | `4c1115bcd056165223ee90f713905bcac2e99da9fdb4c73bea805e07df75747b` | 880 / 57,915 | selected lifecycle semantics and naming hold |
| `docs/research/final-v12-r-db-role-literal-surface-choice-preparation.md` | `2bf3424c4d698a88a78204f9520364a54157256b9f9021f69f5aff7db85f9389` | 382 / 23,639 | pending architecture/name choice only |
| `docs/research/final-v12-r-db-role-literal-sql-closure-preparation.md` | `ef1abeae2d614bf615c77c5f3cbe5ec5acfe34e8c5cb23218c53b903682a5510` | 551 / 34,006 | pending SQL closure obligations only |
| `docs/research/final-v12-r-db-role-dual-driver-red-oracle-preparation.md` | `52805fafe1e10f06ad3826d7103685943d11a0f19aadaff8355c3ce39641836a` | 901 / 56,488 | selection-independent future oracle dimensions |
| `docs/research/successor-registry-admin-literal-exact-annex-draft.md` | `82af22928bf741551a9c62edf92420994b6e94e57e6c86203860489a9337f5c5` | 11,114 / 599,858 | current R literal working annex; diagnostic only |
| `docs/research/decision-51-53-operational-exact-annex-draft.md` | `2b98e0e0eecce3eaff1817f8a66ed29f8ac645f15b7b26ae3de29bb720d3a226` | 1,607 / 99,085 | purpose-only SQL and operational evidence |
| `skeleton/runtime/package.json` | `a7b2fbaee398e2245b33cbe8b8e728df869e9e2c34409f501d17288a287336c4` | 56 / 5,867 | diagnostic runtime command/dependency surface |
| `skeleton/runtime/package-lock.json` | `e23f17cfa8ce0509515e6650cd8a651fdc6f0007a948bde6fbc327bce90856d8` | 2,506 / 94,410 | diagnostic dependency lock |
| `skeleton/runtime/src/platform/sqlite-control-plane.ts` | `7c00be78d6acd04a2b14fec2059f131c1c3bcef8b45ea8e74cc04d67561b2d7e` | 557 / 21,069 | current diagnostic opener behavior |
| `skeleton/runtime/src/platform/sqlite-driver-conformance.test.ts` | `f6d55fa3ffe70c0b2f2bb74feb1f18189a11d0c88ebe42cbe77c93860e2dd29e` | 415 / 14,647 | current diagnostic adapter behavior |
| `skeleton/runtime/src/platform/control-plane-publication-kernel.ts` | `f8d1945eb65877ff433d68004363036113b61dcb813af947e2dd095e42967874` | 1,434 / 43,358 | current diagnostic native cutlines |
| `skeleton/runtime/src/platform/control-plane-publication-kernel.test.ts` | `69d7f3428c5e69ad475e98cea6590085919cc4dc0c9fd36d9e15a004a3b57863` | 2,381 / 79,074 | current diagnostic fault controls |

`[M]` Precedence remains core principles, latest accepted living decision, non-conflicting live specification,
falsified exclusions, accepted packet plus receipt, and only then a separately accepted exact source postimage.
Neither this file nor a successful scratch probe alters that order.

`[A]` The current Node writable existing-only diagnostic is accurately described as a canonical/fingerprint
check followed by `pathToFileURL(...)` with query parameter `mode=rw`, then a second fingerprint check. It is
not `readOnly: true`. The probe below isolates the native `mode=rw` behavior; it does not re-prove the current
source's parent-mode, ownership, canonical-path, or before/after fingerprint boundary.

## 3. Executed probe ledger

`[A]` After the merged narrow correction, the self-contained harness in section 11 ran twice from
`skeleton/runtime` with the real installed packages, real temporary on-disk SQLite files, and real in-memory
connections. Each run wrote only below a distinct operating-system temporary directory and removed that
directory in `finally`.

| Axis | Observed diagnostic value |
|---|---|
| Node runtime | `v24.15.0` |
| `node:sqlite` SQLite | `3.51.3` |
| `better-sqlite3` package | `13.0.3` |
| Better SQLite | `3.53.4` |
| environment cells | 1 |
| cells per driver | 29 |
| cells per execution | 59 |
| post-merge executions | 2 |
| aggregate post-merge cells | 118 |
| aggregate passed | 118 |
| aggregate failed | 0 |
| scratch directories removed | 2 / 2 |

The exact category arithmetic is closed for this probe only:

```text
1 shared environment
+ 2 drivers × (
    3 existing-only open
  + 3 bigint
  + 3 storage-class/byte ownership
  + 3 transaction state/deferred-FK
  + 4 changes adjacency/negative control
  + 3 COMMIT caller-observation cutline
  + 6 close/finalizer ordering
  + 4 database-time candidate
  )
= 59 cells
```

`[A]` This is not an R statement count or a future RED count. The harness includes synthetic fault points and
multiple diagnostic statements per cell, so laundering `59` into an R catalog or oracle cardinality would be
incorrect.

## 4. Existing-only open and exact integer transport

### 4.1 Existing-only open

`[A]` Each OPEN-01 writer cell contains two negative controls. With a missing parent, Node URL `mode=rw` failed
with own `code = "ERR_SQLITE_ERROR"` and integer `errcode = 14`; Better `fileMustExist: true` failed with a
`TypeError` and no own `code`/`errcode`. With an existing parent but missing file, Node again exposed the same
own code pair, while Better exposed constructor `SqliteError` with own `code = "SQLITE_CANTOPEN"` and no own
`errcode`. Neither sub-control created the database file, and the missing-parent controls created no parent.

`[A]` Each OPEN-02 read-only cell repeats both path topologies. Node `readOnly: true` and Better
`readonly: true, fileMustExist: true` rejected every missing file without creating it. Node exposed the same
own `ERR_SQLITE_ERROR`/`14` pair in both topologies. Better exposed the same missing-parent `TypeError` and the
same existing-parent `SqliteError`/`SQLITE_CANTOPEN` split as its writer cell.

`[A]` OPEN-03 is the positive control: a default open deliberately created and seeded the file; after close,
each driver's existing-only writable open succeeded, one new insert produced an exact row count of `2`, and the
file remained present.

`[M]` These primitives instantiate the fixed driver assignment: Node owns operational/current/live/classifier
paths and Better owns completed-reopen paths. `[C]` The remaining opener choices are exact owner-private API
identifiers, URL/path carrier bytes, secure-parent/fingerprint source bytes, and closed diagnostic mapping; the
later packet may not make driver selection caller-controlled.

### 4.2 Per-statement bigint

`[A]` The probe stored integer `9007199254740993`, one above the largest exactly representable JavaScript
integer. Node's default read threw a `RangeError` with own `code = "ERR_OUT_OF_RANGE"`. Better's default read
returned the rounded number `9007199254740992`.

`[A]` Configuring the individual Node statement with `setReadBigInts(true)` and the individual Better statement
with `safeIntegers(true)` returned the exact `9007199254740993n` on both. Thus per-statement exact integer
reads are available without changing unrelated statements.

`[A]` A configured Node DML statement returned native `run().changes = 1n`. A configured Better DML statement
returned native `run().changes = 1` with JavaScript type `number`; enabling
`defaultSafeIntegers(true)` in the same cell produced the same Better result on a second insert.

`[C]` This is a material narrowing result: directly exposing the two drivers' native DML result objects cannot
satisfy a strict cross-driver bigint carrier without an explicit adapter choice. A fixed, immediately adjacent
bigint `SELECT changes()` is feasible on both, but this preparation does not select it or its exact SQL/DTO.

## 5. Storage-class and owned-byte transport

`[A]` For one TEXT bind and one BLOB bind, both drivers returned raw bytes spelling `text` and `blob` from
`CAST(typeof(?) AS BLOB)`: hex `74657874` and `626c6f62`. This permits a later adapter to validate SQLite
storage-class text without trusting driver-decoded application strings.

`[A]` `CAST(X'80' AS TEXT)` decoded through both drivers as Unicode replacement character `U+FFFD`, while
casting that SQLite TEXT value back to BLOB returned the original raw byte `80`. The negative control proves
why lossy decoded text is not equivalent to raw storage bytes.

`[A]` Node returned a `Uint8Array` that was not a Node `Buffer`; Better returned a `Buffer`. Copying either value
into adapter-owned bytes before mutating the native view preserved owned hex `00ff80`, while the mutated native
view became `aaff80`; a fresh database read remained `00FF80` on both drivers.

`[C]` Raw storage-class and owned-byte transport are feasible on both drivers. The later packet still must
choose which projections require raw bytes, the exact copy boundary, maximum lengths, DTO representation,
comparison procedure, and malformed-input classification. This probe does not authorize native view escape.

## 6. Native transaction state and deferred-FK COMMIT rejection

`[A]` For both drivers, native state was false before `BEGIN IMMEDIATE`, true after begin, and false after a
successful `COMMIT`; the inserted row persisted. In the rollback control, state was true before `ROLLBACK`,
false afterward, and the inserted row was absent.

`[A]` A deferred foreign-key fixture then forced rejection at native `COMMIT`, not at the preceding insert. The
exact observed own-property/state tuples were:

| Driver | Own properties on the exact thrown object | Native state immediately after rejection | After explicit rollback |
|---|---|---|---|
| Node | constructor `Error`; `code = "ERR_SQLITE_ERROR"`; `errcode = 787`; `errstr = "constraint failed"` | `isTransaction = true` | state false; child rows `0` |
| Better | constructor `SqliteError`; `code = "SQLITE_CONSTRAINT_FOREIGNKEY"`; no own `errcode`; no own `errstr` | `inTransaction = true` | state false; child rows `0` |

`[A]` The displayed strings and fields are a current diagnostic tuple. The tuple happens to match text seen in
the purpose operational predecessor, but that textual match creates no R authority. Error messages and Better's
currently absent properties are not inferred inputs.

`[C]` A later R adapter may select a closed native tuple and transaction-state rule only through an exact
Boss-confirmed packet. This evidence establishes that the two drivers need distinct observed tuple branches
and that a rejected deferred-FK commit leaves rollback work open; it does not select the final branch set,
exception carrier, or error priority.

## 7. `changes()` adjacency and the `RETURNING changes()` negative control

`[A]` Immediately after a one-row DML statement, a bigint-configured `SELECT changes()` returned `1n` on both
drivers.

`[A]` Inserting a pure `SELECT` decoy between the DML and `SELECT changes()` left the register at `1n` on both.
This persistence is not permission to relax adjacency: it means a read-only interposition can be invisible to
the numerical result. A source/trace oracle must still require that the selected count statement be the next
driver statement.

`[A]` Inserting a zero-row DML decoy changed the register to `0n` on both. Any intervening DML can therefore
destroy current-statement exactly-one evidence.

`[A]` The decision-neutral negative/control set the register to `0n`, then executed a one-row DML whose
`RETURNING` projection contained `changes()`. Both drivers returned `0n` from that projection even though the
current statement inserted exactly one row; the immediately subsequent standalone `SELECT changes()` returned
`1n`. Therefore `DML ... RETURNING changes()` is refuted as proof of the current statement's change count in
this environment.

`[C]` The later packet must choose a fixed exactly-one proof and bind it to an exact adjacency/trace invariant.
The evidence removes `RETURNING changes()` from the viable current-statement proofs and shows why result-value
checks alone cannot prove adjacency. It does not choose standalone `SELECT changes()`, a native result adapter,
or another exact mechanism.

## 8. Known-success versus ambiguous COMMIT caller-observation cutline

The probe used real native transactions plus identity-preserving injected failures at three boundaries of one
called commit primitive. The relevant observation is whether that invocation returned normally to its caller;
there is no separately selected flag window after a normal return.

| Cutline | `[A]` Exact observation | `[A]` Diagnostic classification |
|---|---|---|
| called primitive throws before native `COMMIT` dispatch | dispatch false; `callReturned = false`; native transaction still open; rollback eligible; row absent after rollback | known not committed |
| called primitive completes real native `COMMIT`, then throws internally before returning to caller | dispatch true; `callReturned = false`; native state false; row persisted | ambiguous |
| called primitive completes native `COMMIT` and returns normally; a later response path throws | dispatch true; `callReturned = true`; native state false; row persisted | known committed with later response loss |

`[A]` The last two database states are intentionally identical, but the caller observations differ. Native
transaction state and persisted rows observed afterward cannot reconstruct whether the called invocation
returned normally.

`[M]` A normal return from the called commit primitive is itself the trustworthy success observation. A later
adapter may not create an artificial unknown interval by requiring a second, post-return “trusted” flag.

`[M]` Unknown-COMMIT handling must therefore preserve the exact same-stack observation cutline and use a fresh,
existing-only, auth-free, non-disclosing classifier where accepted semantics require classification. A later
current selector cannot manufacture the historical outcome.

`[C]` The later packet still must choose the primitive/API identifier, exact source position, native dispatch
bytes, and internal success/failure carrier bytes. The accepted state machine, rollback eligibility, terminal
discard, cleanup/classifier ordering, and the normal-return boundary itself are not reopened. This injected
control proves that a wrapper can expose an ambiguous pre-return failure after a real native commit; it does
not select the production primitive.

## 9. Close/finalizer surface and failure ordering

`[A]` A prepared Node statement and a prepared Better statement each exposed neither a callable `finalize`
method nor a callable `close` method. This preparation does not invent a native statement-finalizer API.
Connection `close()` is the visible native resource endpoint on both drivers.

`[A]` Closing a connection while retaining a statement closed the connection on both drivers. Later use of the
Node statement threw an object with own `code = "ERR_INVALID_STATE"`; later use of the Better statement threw a
`TypeError` without an own `code`. These are diagnostics, not public error choices.

`[A]` A second native Node connection close threw own `code = "ERR_INVALID_STATE"`; a second native Better
connection close returned normally. Native close idempotence is therefore not portable.

`[A]` An injected failure before native close preserved the exact injected object, made one close attempt, and
left the connection usable. An injected failure after native close also preserved the exact injected object and
made one attempt, but the connection was already unusable.

`[A]` A synthetic attempt-all adapter control invoked two non-SQL cleanup hooks followed by the real connection
close. Its trace was exactly `adapter-finalizer-1`, `adapter-finalizer-2`, `connection-close`; all three exact
injected error identities were retained in that order, and the native connection was closed. The first two
hooks are deliberately synthetic because neither statement API exposes a native finalizer.

`[M]` Accepted lifecycle semantics already fix terminal `DISCARDED`, attempt-all cleanup, exactly one native
close attempt per owned target, zero native retry, successful idempotent administrative close, cached
same-failure replay after failed close, and preservation of the primary operation/durable-outcome failure with
cleanup failures retained as subordinate evidence in attempt order.

`[C]` Only the exact owner-private API identifiers, exact source positions and safely owned cleanup-slot
identities, and internal failure/cause carrier bytes remain to be selected. The attempt-all control proves an
adapter collector is implementable; it grants no finalizer name, cleanup-slot identity, public API, or source
postimage credit and cannot reopen the fixed terminal/retry/primary-order rules.

## 10. Database-time candidate behavior

`[A]` The scratch candidate expression was `CAST(unixepoch('subsec') * 1000 AS INTEGER)`. It is labeled only as
a diagnostic candidate. Its text appears in the purpose-owned predecessor, so textual reuse here is explicitly
quarantined and gives no R byte/hash/name/count authority.

`[A]` Two occurrences in one `SELECT` were equal and bigint on both drivers. Separate executions after a
12-millisecond wait advanced on every recorded execution, with an overall observed envelope of 12-16
milliseconds. In post-merge run 1, Node's outside/inside deltas were 15/15 and Better's were 15/15; in run 2,
Node's were 14/16 and Better's were 15/15. The transaction did not freeze this candidate across statements.

`[A]` A DML `RETURNING` projection of the candidate equaled the value freshly read back from the inserted row
and was bigint on both drivers.

`[C]` These observations support same-statement equality and per-execution sampling for this candidate under the
current SQLite versions. They do not establish monotonicity, uniqueness, wall-clock trust, cross-connection
ordering, overflow policy, or a transaction-wide snapshot. The later packet must still choose standalone versus
DML-returned time, exact bytes, cardinality, range, rollback semantics, and the role allowed to observe it.

## 11. Self-contained reproducer

`[A]` Run the following exact command from the repository root. It creates no repository file and removes its
temporary database directory. It intentionally uses scratch SQL candidates; none is an R literal selection.

```sh
cd skeleton/runtime
node --input-type=module <<'NODE'
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import Better from "better-sqlite3";

const BIG = 9007199254740993n;
const TIME = "CAST(unixepoch('subsec') * 1000 AS INTEGER)";
const require = createRequire(join(process.cwd(), "r-native-primitives-probe.cjs"));
const betterPackageVersion = require("better-sqlite3/package.json").version;
const pause = (ms = 12) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const hex = (value) => Buffer.from(value).toString("hex");
const own = (value, key) => Object.hasOwn(value, key) ? value[key] : undefined;
const errorTuple = (error) => ({
  name: error?.constructor?.name,
  code: own(error, "code"),
  errcode: own(error, "errcode"),
  errstr: own(error, "errstr"),
});

const nodeDriver = {
  id: "node",
  open(location, options = {}) {
    let target = location;
    if (options.mustExist && !options.readOnly && location !== ":memory:") {
      target = pathToFileURL(location);
      target.searchParams.set("mode", "rw");
    }
    return new DatabaseSync(target, {
      readOnly: options.readOnly ?? false,
      enableForeignKeyConstraints: true,
    });
  },
  exec(db, sql) { db.exec(sql); },
  statement(db, sql, big = true) {
    const statement = db.prepare(sql);
    if (big) statement.setReadBigInts(true);
    return statement;
  },
  get(db, sql, parameters = [], big = true) {
    return this.statement(db, sql, big).get(...parameters);
  },
  all(db, sql, parameters = [], big = true) {
    return this.statement(db, sql, big).all(...parameters);
  },
  run(db, sql, parameters = [], big = true) {
    return this.statement(db, sql, big).run(...parameters);
  },
  inTransaction(db) { return db.isTransaction; },
  close(db) { db.close(); },
  version(db) { return this.get(db, "SELECT sqlite_version() AS v", [], false).v; },
};

const betterDriver = {
  id: "better",
  open(location, options = {}) {
    return new Better(location, {
      readonly: options.readOnly ?? false,
      fileMustExist: options.mustExist ?? false,
    });
  },
  exec(db, sql) { db.exec(sql); },
  statement(db, sql, big = true) {
    const statement = db.prepare(sql);
    return big ? statement.safeIntegers(true) : statement;
  },
  get(db, sql, parameters = [], big = true) {
    return this.statement(db, sql, big).get(...parameters);
  },
  all(db, sql, parameters = [], big = true) {
    return this.statement(db, sql, big).all(...parameters);
  },
  run(db, sql, parameters = [], big = true) {
    return this.statement(db, sql, big).run(...parameters);
  },
  inTransaction(db) { return db.inTransaction; },
  close(db) { db.close(); },
  version(db) { return this.get(db, "SELECT sqlite_version() AS v", [], false).v; },
};

const drivers = [nodeDriver, betterDriver];
const cells = [];
const facts = {};
const scratch = mkdtempSync(join(tmpdir(), "r-native-primitives-"));
let scratchRemoved = false;

function cell(driver, id, body) {
  try {
    body();
    cells.push({ driver, id, pass: true });
  } catch (error) {
    cells.push({ driver, id, pass: false, error: String(error?.stack ?? error) });
  }
}

function withMemory(driver, body) {
  const db = driver.open(":memory:");
  try { return body(db); } finally {
    try { if (driver.inTransaction(db)) driver.exec(db, "ROLLBACK"); } catch {}
    try { driver.close(db); } catch {}
  }
}

function expectThrow(body) {
  try { body(); } catch (error) { return error; }
  assert.fail("expected throw");
}

try {
  cell("shared", "ENV-01", () => {
    facts.runtime = { node: process.version, betterPackage: betterPackageVersion };
    for (const driver of drivers) {
      withMemory(driver, (db) => { facts.runtime[`${driver.id}Sqlite`] = driver.version(db); });
    }
  });

  for (const driver of drivers) {
    facts[driver.id] = {};

    cell(driver.id, "OPEN-01-writer-missing-topologies", () => {
      const missingParent = join(scratch, `${driver.id}-missing-writer-parent`);
      const missingParentPath = join(missingParent, "db.sqlite");
      const missingParentError = expectThrow(() => {
        driver.open(missingParentPath, { mustExist: true });
      });
      assert.equal(existsSync(missingParent), false);
      assert.equal(existsSync(missingParentPath), false);

      const existingParent = join(scratch, `${driver.id}-existing-writer-parent`);
      mkdirSync(existingParent);
      const existingParentPath = join(existingParent, "missing.sqlite");
      const existingParentError = expectThrow(() => {
        driver.open(existingParentPath, { mustExist: true });
      });
      assert.equal(existsSync(existingParent), true);
      assert.equal(existsSync(existingParentPath), false);

      if (driver.id === "node") {
        for (const error of [missingParentError, existingParentError]) {
          assert.equal(own(error, "code"), "ERR_SQLITE_ERROR");
          assert.equal(own(error, "errcode"), 14);
        }
      } else {
        assert.equal(missingParentError.constructor.name, "TypeError");
        assert.equal(Object.hasOwn(missingParentError, "code"), false);
        assert.equal(Object.hasOwn(missingParentError, "errcode"), false);
        assert.equal(existingParentError.constructor.name, "SqliteError");
        assert.equal(own(existingParentError, "code"), "SQLITE_CANTOPEN");
        assert.equal(Object.hasOwn(existingParentError, "errcode"), false);
      }
      facts[driver.id].missingWriter = {
        missingParent: errorTuple(missingParentError),
        existingParent: errorTuple(existingParentError),
      };
    });

    cell(driver.id, "OPEN-02-reader-missing-topologies", () => {
      const missingParent = join(scratch, `${driver.id}-missing-reader-parent`);
      const missingParentPath = join(missingParent, "db.sqlite");
      const missingParentError = expectThrow(() => {
        driver.open(missingParentPath, { mustExist: true, readOnly: true });
      });
      assert.equal(existsSync(missingParent), false);
      assert.equal(existsSync(missingParentPath), false);

      const existingParent = join(scratch, `${driver.id}-existing-reader-parent`);
      mkdirSync(existingParent);
      const existingParentPath = join(existingParent, "missing.sqlite");
      const existingParentError = expectThrow(() => {
        driver.open(existingParentPath, { mustExist: true, readOnly: true });
      });
      assert.equal(existsSync(existingParent), true);
      assert.equal(existsSync(existingParentPath), false);

      if (driver.id === "node") {
        for (const error of [missingParentError, existingParentError]) {
          assert.equal(own(error, "code"), "ERR_SQLITE_ERROR");
          assert.equal(own(error, "errcode"), 14);
        }
      } else {
        assert.equal(missingParentError.constructor.name, "TypeError");
        assert.equal(Object.hasOwn(missingParentError, "code"), false);
        assert.equal(Object.hasOwn(missingParentError, "errcode"), false);
        assert.equal(existingParentError.constructor.name, "SqliteError");
        assert.equal(own(existingParentError, "code"), "SQLITE_CANTOPEN");
        assert.equal(Object.hasOwn(existingParentError, "errcode"), false);
      }
      facts[driver.id].missingReader = {
        missingParent: errorTuple(missingParentError),
        existingParent: errorTuple(existingParentError),
      };
    });

    cell(driver.id, "OPEN-03-existing-writer", () => {
      const parent = join(scratch, `${driver.id}-existing-parent`);
      mkdirSync(parent);
      const path = join(parent, "db.sqlite");
      let db = driver.open(path);
      driver.exec(db, "CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (1);");
      driver.close(db);
      assert.equal(existsSync(path), true);
      db = driver.open(path, { mustExist: true });
      try {
        driver.run(db, "INSERT INTO t VALUES (2)");
        const rowCount = driver.get(db, "SELECT count(*) AS n FROM t").n;
        assert.equal(rowCount, 2n);
        assert.equal(existsSync(path), true);
        facts[driver.id].existingWriter = { rowCount: String(rowCount), filePresent: true };
      } finally { driver.close(db); }
    });

    cell(driver.id, "BIGINT-01-default-divergence", () => withMemory(driver, (db) => {
      driver.exec(db, `CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (${BIG});`);
      if (driver.id === "node") {
        const error = expectThrow(() => driver.get(db, "SELECT v FROM t", [], false));
        assert.equal(error.constructor.name, "RangeError");
        assert.equal(own(error, "code"), "ERR_OUT_OF_RANGE");
        facts[driver.id].defaultBigint = errorTuple(error);
      } else {
        const value = driver.get(db, "SELECT v FROM t", [], false).v;
        assert.equal(value, 9007199254740992);
        assert.equal(typeof value, "number");
        facts[driver.id].defaultBigint = { value, type: typeof value };
      }
    }));

    cell(driver.id, "BIGINT-02-per-statement-read", () => withMemory(driver, (db) => {
      driver.exec(db, `CREATE TABLE t(v INTEGER); INSERT INTO t VALUES (${BIG});`);
      const value = driver.get(db, "SELECT v FROM t").v;
      assert.equal(value, BIG);
      assert.equal(typeof value, "bigint");
    }));

    cell(driver.id, "BIGINT-03-dml-run-result", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      const value = driver.run(db, "INSERT INTO t VALUES (1)").changes;
      if (driver.id === "node") {
        assert.equal(value, 1n);
        assert.equal(typeof value, "bigint");
      } else {
        assert.equal(value, 1);
        assert.equal(typeof value, "number");
        db.defaultSafeIntegers(true);
        const defaultSafeValue = db.prepare("INSERT INTO t VALUES (2)").run().changes;
        assert.equal(defaultSafeValue, 1);
        assert.equal(typeof defaultSafeValue, "number");
      }
      facts[driver.id].nativeRunChanges = { value: String(value), type: typeof value };
    }));

    cell(driver.id, "STORAGE-01-type-bytes", () => withMemory(driver, (db) => {
      const row = driver.get(
        db,
        "SELECT CAST(typeof(?) AS BLOB) AS text_type, CAST(typeof(?) AS BLOB) AS blob_type",
        ["x", Uint8Array.from([0])],
      );
      assert.equal(hex(row.text_type), "74657874");
      assert.equal(hex(row.blob_type), "626c6f62");
    }));

    cell(driver.id, "STORAGE-02-malformed-text-raw", () => withMemory(driver, (db) => {
      const row = driver.get(
        db,
        "SELECT CAST(X'80' AS TEXT) AS decoded, CAST(CAST(X'80' AS TEXT) AS BLOB) AS raw",
      );
      assert.equal(row.decoded.codePointAt(0), 0xfffd);
      assert.equal(hex(row.raw), "80");
    }));

    cell(driver.id, "STORAGE-03-copy-before-escape", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v BLOB)");
      driver.run(db, "INSERT INTO t VALUES (?)", [Uint8Array.from([0x00, 0xff, 0x80])]);
      const native = driver.get(db, "SELECT v FROM t").v;
      const owned = Uint8Array.from(native);
      const nativeKind = Buffer.isBuffer(native) ? "Buffer" : native.constructor.name;
      native[0] = 0xaa;
      assert.equal(hex(owned), "00ff80");
      assert.equal(hex(native), "aaff80");
      assert.equal(hex(driver.get(db, "SELECT v FROM t").v), "00ff80");
      facts[driver.id].nativeBlobKind = nativeKind;
    }));

    cell(driver.id, "TX-01-begin-commit", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      assert.equal(driver.inTransaction(db), false);
      driver.exec(db, "BEGIN IMMEDIATE");
      assert.equal(driver.inTransaction(db), true);
      driver.run(db, "INSERT INTO t VALUES (1)");
      driver.exec(db, "COMMIT");
      assert.equal(driver.inTransaction(db), false);
      assert.equal(driver.get(db, "SELECT count(*) AS n FROM t").n, 1n);
    }));

    cell(driver.id, "TX-02-begin-rollback", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      driver.exec(db, "BEGIN IMMEDIATE");
      driver.run(db, "INSERT INTO t VALUES (1)");
      assert.equal(driver.inTransaction(db), true);
      driver.exec(db, "ROLLBACK");
      assert.equal(driver.inTransaction(db), false);
      assert.equal(driver.get(db, "SELECT count(*) AS n FROM t").n, 0n);
    }));

    cell(driver.id, "TX-03-deferred-fk-commit", () => withMemory(driver, (db) => {
      driver.exec(db, [
        "PRAGMA foreign_keys = ON;",
        "CREATE TABLE parent(id INTEGER PRIMARY KEY);",
        "CREATE TABLE child(parent_id INTEGER REFERENCES parent(id) DEFERRABLE INITIALLY DEFERRED);",
        "BEGIN IMMEDIATE;",
        "INSERT INTO child VALUES (1);",
      ].join("\n"));
      const error = expectThrow(() => driver.exec(db, "COMMIT"));
      assert.equal(driver.inTransaction(db), true);
      if (driver.id === "node") {
        assert.deepEqual(errorTuple(error), {
          name: error.constructor.name,
          code: "ERR_SQLITE_ERROR",
          errcode: 787,
          errstr: "constraint failed",
        });
      } else {
        assert.equal(own(error, "code"), "SQLITE_CONSTRAINT_FOREIGNKEY");
        assert.equal(Object.hasOwn(error, "errcode"), false);
        assert.equal(Object.hasOwn(error, "errstr"), false);
      }
      facts[driver.id].deferredCommit = errorTuple(error);
      driver.exec(db, "ROLLBACK");
      assert.equal(driver.inTransaction(db), false);
      assert.equal(driver.get(db, "SELECT count(*) AS n FROM child").n, 0n);
    }));

    cell(driver.id, "CHANGES-01-immediate", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      driver.run(db, "INSERT INTO t VALUES (1)");
      assert.equal(driver.get(db, "SELECT changes() AS n").n, 1n);
    }));

    cell(driver.id, "CHANGES-02-read-decoy", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      driver.run(db, "INSERT INTO t VALUES (1)");
      driver.get(db, "SELECT 42 AS decoy");
      assert.equal(driver.get(db, "SELECT changes() AS n").n, 1n);
    }));

    cell(driver.id, "CHANGES-03-dml-decoy", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      driver.run(db, "INSERT INTO t VALUES (1)");
      driver.run(db, "UPDATE t SET v = v WHERE 0");
      assert.equal(driver.get(db, "SELECT changes() AS n").n, 0n);
    }));

    cell(driver.id, "CHANGES-04-returning-is-previous", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      driver.run(db, "UPDATE t SET v = v WHERE 0");
      const returned = driver.get(db, "INSERT INTO t VALUES (1) RETURNING changes() AS n").n;
      const after = driver.get(db, "SELECT changes() AS n").n;
      assert.equal(returned, 0n);
      assert.equal(after, 1n);
      assert.equal(driver.get(db, "SELECT count(*) AS n FROM t").n, 1n);
      facts[driver.id].returningChanges = { returned: String(returned), after: String(after) };
    }));

    cell(driver.id, "CUTLINE-01-before-commit-dispatch", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER); BEGIN IMMEDIATE; INSERT INTO t VALUES (1);");
      const injected = new Error(`${driver.id}-pre-dispatch`);
      let dispatched = false;
      let callReturned = false;
      const commitPrimitive = () => { throw injected; };
      const seen = expectThrow(() => {
        commitPrimitive();
        callReturned = true;
      });
      assert.equal(seen, injected);
      assert.equal(dispatched, false);
      assert.equal(callReturned, false);
      assert.equal(driver.inTransaction(db), true);
      driver.exec(db, "ROLLBACK");
      assert.equal(driver.get(db, "SELECT count(*) AS n FROM t").n, 0n);
    }));

    cell(driver.id, "CUTLINE-02-native-commit-before-caller-return", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER); BEGIN IMMEDIATE; INSERT INTO t VALUES (1);");
      const injected = new Error(`${driver.id}-inside-primitive-before-return`);
      let dispatched = false;
      let callReturned = false;
      const commitPrimitive = () => {
        dispatched = true;
        driver.exec(db, "COMMIT");
        throw injected;
      };
      const seen = expectThrow(() => {
        commitPrimitive();
        callReturned = true;
      });
      assert.equal(seen, injected);
      assert.equal(dispatched, true);
      assert.equal(callReturned, false);
      assert.equal(driver.inTransaction(db), false);
      const rowCount = driver.get(db, "SELECT count(*) AS n FROM t").n;
      assert.equal(rowCount, 1n);
      facts[driver.id].ambiguousCommitCutline = {
        dispatched,
        callReturned,
        transactionOpen: driver.inTransaction(db),
        rowCount: String(rowCount),
      };
    }));

    cell(driver.id, "CUTLINE-03-normal-return-then-response-loss", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER); BEGIN IMMEDIATE; INSERT INTO t VALUES (1);");
      const injected = new Error(`${driver.id}-post-return-response-loss`);
      let dispatched = false;
      let callReturned = false;
      const commitPrimitive = () => {
        dispatched = true;
        driver.exec(db, "COMMIT");
      };
      const seen = expectThrow(() => {
        commitPrimitive();
        callReturned = true;
        throw injected;
      });
      assert.equal(seen, injected);
      assert.equal(dispatched, true);
      assert.equal(callReturned, true);
      assert.equal(driver.inTransaction(db), false);
      const rowCount = driver.get(db, "SELECT count(*) AS n FROM t").n;
      assert.equal(rowCount, 1n);
      facts[driver.id].knownCommitResponseLoss = {
        dispatched,
        callReturned,
        transactionOpen: driver.inTransaction(db),
        rowCount: String(rowCount),
      };
    }));

    cell(driver.id, "CLOSE-01-statement-surface", () => {
      const db = driver.open(":memory:");
      const statement = driver.statement(db, "SELECT 1 AS n");
      assert.equal(typeof statement.finalize, "undefined");
      assert.equal(typeof statement.close, "undefined");
      facts[driver.id].statementSurface = {
        finalize: typeof statement.finalize,
        close: typeof statement.close,
      };
      driver.close(db);
    });

    cell(driver.id, "CLOSE-02-retained-statement", () => {
      const db = driver.open(":memory:");
      const statement = driver.statement(db, "SELECT 1 AS n");
      driver.close(db);
      const error = expectThrow(() => statement.get());
      if (driver.id === "node") assert.equal(own(error, "code"), "ERR_INVALID_STATE");
      else {
        assert.equal(error.constructor.name, "TypeError");
        assert.equal(Object.hasOwn(error, "code"), false);
      }
      facts[driver.id].retainedStatement = errorTuple(error);
    });

    cell(driver.id, "CLOSE-03-second-close", () => {
      const db = driver.open(":memory:");
      driver.close(db);
      if (driver.id === "node") {
        const error = expectThrow(() => driver.close(db));
        assert.equal(own(error, "code"), "ERR_INVALID_STATE");
        facts[driver.id].secondClose = errorTuple(error);
      } else {
        assert.equal(driver.close(db), undefined);
        facts[driver.id].secondClose = { returned: true };
      }
    });

    cell(driver.id, "CLOSE-04-fault-before-native", () => {
      const db = driver.open(":memory:");
      const injected = new Error(`${driver.id}-close-before-native`);
      let attempts = 0;
      const seen = expectThrow(() => { attempts += 1; throw injected; });
      assert.equal(seen, injected);
      assert.equal(attempts, 1);
      assert.equal(driver.get(db, "SELECT 1 AS n").n, 1n);
      driver.close(db);
    });

    cell(driver.id, "CLOSE-05-fault-after-native", () => {
      const db = driver.open(":memory:");
      const injected = new Error(`${driver.id}-close-after-native`);
      let attempts = 0;
      const seen = expectThrow(() => {
        attempts += 1;
        driver.close(db);
        throw injected;
      });
      assert.equal(seen, injected);
      assert.equal(attempts, 1);
      expectThrow(() => driver.get(db, "SELECT 1 AS n"));
    });

    cell(driver.id, "CLOSE-06-attempt-all-order", () => {
      const db = driver.open(":memory:");
      const e1 = new Error(`${driver.id}-adapter-finalizer-1`);
      const e2 = new Error(`${driver.id}-adapter-finalizer-2`);
      const e3 = new Error(`${driver.id}-connection-close`);
      const trace = [];
      const failures = [];
      const attempt = (name, body) => {
        trace.push(name);
        try { body(); } catch (error) { failures.push(error); }
      };
      attempt("adapter-finalizer-1", () => { throw e1; });
      attempt("adapter-finalizer-2", () => { throw e2; });
      attempt("connection-close", () => { driver.close(db); throw e3; });
      assert.deepEqual(trace, ["adapter-finalizer-1", "adapter-finalizer-2", "connection-close"]);
      assert.deepEqual(failures, [e1, e2, e3]);
      expectThrow(() => driver.get(db, "SELECT 1 AS n"));
    });

    cell(driver.id, "TIME-01-one-statement-stable", () => withMemory(driver, (db) => {
      const row = driver.get(db, `SELECT ${TIME} AS a, ${TIME} AS b`);
      assert.equal(row.a, row.b);
      assert.equal(typeof row.a, "bigint");
    }));

    cell(driver.id, "TIME-02-separate-statements", () => withMemory(driver, (db) => {
      const a = driver.get(db, `SELECT ${TIME} AS v`).v;
      pause();
      const b = driver.get(db, `SELECT ${TIME} AS v`).v;
      assert.ok(b > a);
      facts[driver.id].separateTimeDeltaMs = String(b - a);
    }));

    cell(driver.id, "TIME-03-separate-in-transaction", () => withMemory(driver, (db) => {
      driver.exec(db, "BEGIN IMMEDIATE");
      const a = driver.get(db, `SELECT ${TIME} AS v`).v;
      pause();
      const b = driver.get(db, `SELECT ${TIME} AS v`).v;
      assert.ok(b > a);
      driver.exec(db, "ROLLBACK");
      facts[driver.id].transactionTimeDeltaMs = String(b - a);
    }));

    cell(driver.id, "TIME-04-dml-returning", () => withMemory(driver, (db) => {
      driver.exec(db, "CREATE TABLE t(v INTEGER)");
      const returned = driver.get(db, `INSERT INTO t VALUES (${TIME}) RETURNING v`).v;
      const stored = driver.get(db, "SELECT v FROM t").v;
      assert.equal(returned, stored);
      assert.equal(typeof returned, "bigint");
    }));
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
  scratchRemoved = !existsSync(scratch);
}

const failed = cells.filter((entry) => !entry.pass);
const result = {
  schema: "r-native-transaction-primitives-v1",
  categoryCounts: {
    shared: 1,
    perDriver: 29,
    drivers: 2,
  },
  total: cells.length,
  passed: cells.length - failed.length,
  failed: failed.length,
  scratchRemoved,
  facts,
  failures: failed,
};
console.log(JSON.stringify(result, (_key, value) => typeof value === "bigint" ? `${value}n` : value, 2));
assert.equal(result.total, 59);
assert.equal(result.passed, 59);
assert.equal(result.failed, 0);
assert.equal(result.scratchRemoved, true);
NODE
```

`[A]` The recorded run's time deltas are observations, not constants. A later execution may produce different
positive deltas while satisfying the candidate behavior. Runtime/package/SQLite versions must be recorded by
every independent rerun rather than assumed from this snapshot.

## 12. What the evidence narrows, and what it does not choose

| Evidence | `[A]` Narrowed conclusion | `[C]` Still unselected for Boss |
|---|---|---|
| existing-only opens | both drivers have a non-creating existing-only primitive | owner-private opener identifiers, secure-path checks, URL/path bytes, tuple mapping |
| per-statement bigint | exact reads are feasible; defaults are unsafe for large integers | exact statement-by-statement integer policy and DTO ranges |
| native DML result | Better `changes` remains a number while Node can return bigint | adapter/count transport; native result objects stay private |
| storage-class bytes | raw type spelling and owned byte copy are feasible | projection bytes, copy point, malformed-input classification |
| native transaction state | begin/success/rejection/rollback states are observable | transaction-control SQL/adapter bytes, API identifiers, native-state read points |
| deferred-FK rejection | current drivers expose distinct exact own-property tuples | accepted closed tuple set and fail-closed mapping |
| immediate `changes()` | standalone adjacent bigint read is feasible | exact SQL and trace/source adjacency proof |
| read/DML decoys | a read decoy can be numerically invisible; DML changes the register | selected adjacency enforcement mechanism |
| `RETURNING changes()` | refuted as current-DML exactly-one proof | alternative exact proof |
| COMMIT caller-observation cutline | database state cannot separate pre-return ambiguity from post-return response loss; caller observation can | primitive/API identifier, source position, and internal carrier bytes; normal return itself is already trustworthy |
| statement surface | neither driver exposes native statement `finalize`/`close` | exact safely owned cleanup-slot identities, API identifiers, and source positions |
| native connection close | endpoint exists; second-close behavior diverges | API identifiers, exact source/cleanup-slot identities, internal carrier bytes |
| time candidate | same-statement equality and per-execution advancement observed | final expression, standalone/DML transport, ranges and trust |

`[M]` The choice ledger does not reopen driver assignment: Node remains operational/current/live/classifier,
and Better remains completed-reopen. It also does not reopen terminal `DISCARDED`, attempt-all order, exactly
one native close attempt with zero retry, cached same-failure replay, or primary-before-subordinate failure
ordering.

`[M]` No row shape, error object, statement object, database object, or native result may cross the accepted
role boundary merely because it was useful in this probe.

`[C]` No recommendation in this table is an implicit “choose option A.” Within only the remaining choice cells,
a later exact packet must show the alternatives, identify the smallest safe choice, and receive explicit Boss
confirmation before source or RED implementation.

## 13. Purpose-owned SQL quarantine

`[M]` The purpose operational predecessor owns exactly 28 purpose SQL payloads. Its transaction, savepoint,
authority-time, read, and write bytes remain purpose-only.

`[A]` Every SQL string in section 11 is disposable diagnostic material. This includes the scratch transaction
tokens, `SELECT changes()`, storage-class casts, deferred-FK fixture, and database-time expression. Where text
is identical to purpose-owned text, the diagnostic is an independently executed candidate marked `[A]`; the
textual equality conveys zero R ownership or completion credit.

`[C]` A later R literal packet must independently select every R-owned SQL byte, raw UTF-8 hash, bind order,
projection order, cardinality, statement identity, and count. It may cite this file only for observed primitive
behavior or a refuted candidate, never as the R SQL owner.

## 14. Adversarial review and stable-stop gate

The author attacked the preparation at the following five likely failure points:

1. `[A]` **Existing-only misdescription.** Risk: claiming the current Node writer uses `readOnly: true` or that
   Node cannot open an existing writable file without creating it. Control: source lines 303-316 and the probe
   both establish URL `mode=rw`; every writer/reader cell covers missing-parent and existing-parent/missing-file
   refusal without creation, and the stronger fingerprint boundary is separately stated.
2. `[A]` **False cross-driver bigint parity.** Risk: assuming Better `run().changes` follows statement safe-
   integer mode. Control: the exact type/value divergence is retained, and only configured row reads are called
   portable.
3. `[A]` **Stale count accepted as current count.** Risk: accepting `RETURNING changes()` or a numerically stable
   read-decoy trace. Control: both negative controls are explicit; later source/trace adjacency remains required.
4. `[A]` **Artificial post-return unknown window.** Risk: calling a native `COMMIT`, observing its normal return,
   then treating a later flag assignment as the trustworthy cutline. Control: CUTLINE-02 throws inside the
   called primitive before that invocation returns; CUTLINE-03 treats normal return followed by response loss
   as known committed. No post-return trust flag exists.
5. `[A]` **Diagnostic surface promotion.** Risk: inventing native statement finalizers or laundering matching
   purpose transaction/time text into R. Control: the probe establishes no statement `finalize`/`close`, labels
   cleanup hooks synthetic, quarantines every scratch SQL string, and selects no R name/hash/count/slot.

Author severity ledger at the stable stop:

| Priority | Open author finding count | Meaning |
|---|---:|---|
| P0 | 0 | no known safety/authority contradiction |
| P1 | 0 | no known result-invalidating defect |
| P2 | 0 | no known material ambiguity within this preparation's scope |
| P3 | 0 | no known editorial/hygiene defect |

`[A]` Independent review is still pending and required. The reviewer should rerun section 11, recompute every
input and output pin, inspect the dirty-tree delta, verify that only this new research file belongs to this
task, search for evidence labels outside the closed set, and challenge the five risks above. The author stops
editing after the recorded stable snapshot; review findings must be reported before any later packet treats
this evidence as an input.

`[A]` The output file cannot truthfully contain its own SHA-256 without changing that SHA. Therefore the final
artifact SHA-256, LF count, byte count, terminal-LF check, CR count, trailing-whitespace check, and exact
task-owned diff are computed after the last byte and reported with the review request. They are handoff
evidence, not self-referential content.

The independent reviewer can reproduce that handoff evidence without writing a file:

```sh
target=docs/research/final-v12-r-db-role-native-transaction-primitive-feasibility-preparation.md
shasum -a 256 "$target"
wc -l -c "$target"
test "$(tail -c 1 "$target" | wc -l | tr -d ' ')" = 1
test "$(LC_ALL=C tr -cd '\r' < "$target" | wc -c | tr -d ' ')" = 0
test -z "$(rg -n '[[:blank:]]+$' "$target")"
rg -o '\[[A-Z]\]' "$target" | sort | uniq -c
git status --short -- "$target"
```

`[M]` No implementation, RED test, package edit, R annex edit, lifecycle-correction edit, purpose edit, or
accepted-source edit is authorized by this preparation.
