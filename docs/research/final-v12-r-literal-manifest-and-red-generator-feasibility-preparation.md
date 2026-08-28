# Final v12 R literal-manifest and RED-generator feasibility preparation

## 1. Status, scope, and non-selection boundary

[C] A post-confirmation generator is mechanically feasible. Once a Boss-confirmed packet supplies the exact
R statement inventory and its semantic expectations, one generator can derive raw source spans and hashes,
lexical bind vectors, prepared-statement projection evidence, declared-cardinality checks, the two-driver
per-statement fault matrix, `changes()` adjacency checks, snapshot interleavings, and close-once identity
checks. This conclusion does not mean that the present R literal boundary is complete.

[M] The current R annex still says that the reader, classifier, writer, live-read, and reopen query
signatures are not literal. It also holds the four DB-role / R-local-SQL ownership boundary for upstream
adjudication. No exact R statement set is therefore available to feed a final generator today.

[A] This preparation selects no production path, test path, API, role topology, SQL text, source-literal
placement, manifest serialization, manifest schema, database profile, live-read decomposition, reopen
decomposition, or close-method spelling. The in-memory toy records and marker comments used by the
prototype are disposable test scaffolding, not candidate contract bytes.

[M] No production or test file was created or edited. The prototype ran only from stdin, used in-memory
databases or dedicated operating-system temporary directories, and removed every dedicated temporary
directory. This document is the sole task-owned file.

## 2. Evidence ledger

[M] The authority and preparation bytes were rehashed immediately before this file was written:

| Kind | Evidence | SHA-256 |
|---|---|---|
| [M] | `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` |
| [M] | `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` |
| [M] | `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` |
| [M] | `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` |
| [M] | `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` |
| [M] | literal-completion choice packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` |
| [M] | configured-role correction packet | `4c1115bcd056165223ee90f713905bcac2e99da9fdb4c73bea805e07df75747b` |
| [M] | DB-role literal-surface choice preparation | `2bf3424c4d698a88a78204f9520364a54157256b9f9021f69f5aff7db85f9389` |
| [M] | DB-role literal SQL-closure preparation | `ef1abeae2d614bf615c77c5f3cbe5ec5acfe34e8c5cb23218c53b903682a5510` |
| [M] | dual-driver RED-oracle preparation | `52805fafe1e10f06ad3826d7103685943d11a0f19aadaff8355c3ce39641836a` |
| [M] | native transaction-primitive preparation | `254539e38347081944b1067179fa04b5001f295dfb69b01bcf804cc9d517a176` |
| [M] | profile and four-way-classifier preparation | `75865b9db1b5b22647e2e8b32313a4716194af237186a5a5a6ce54c3ec0d0215` |
| [M] | live and reopen decomposition preparation | `534c138b82b027f9643dea56ccc5309dd4ecf3cd0e94d75903459e42926b9eba` |
| [M] | current R exact-annex draft | `82af22928bf741551a9c62edf92420994b6e94e57e6c86203860489a9337f5c5` |

[M] The current annex's diagnostic prose lists 44 SQL-shaped operations and seven reopen orchestration
calls, but also expressly denies that these are complete literal DB-role source bytes. This preparation does
not promote either diagnostic count into a generator input or a final statement count.

[C] The accepted authority chain requires exact raw bytes, fixed bind and projection order, raw storage
class checks, bigint preservation, marker-last closure, immediate `changes()` observation, a single read
snapshot, exact empty-or-complete classification after ambiguous commit, and exactly one native close
attempt. Those are generator invariants. Their concrete statements, roles, and lifecycle owners remain
selection inputs.

## 3. First-principles feasibility model

[C] A generator cannot manufacture semantic authority from SQL. Its safe job is narrower: preserve and
cross-check authority that a confirmed packet already supplies, and enumerate executions without silently
dropping a statement or cutline.

[C] The minimum conceptual inputs are a stable statement identity and order, an unambiguous location in the
authoritative raw source bytes, the exact expected bind sequence, the exact expected projection sequence,
the declared row-cardinality rule, and any transaction or marker relationship needed by the RED oracle.
These are information requirements only. They do not select property names, a file format, a schema, a
serialization, or a storage location.

[C] The mechanically derived evidence can remain separate from the semantic declarations:

1. Raw UTF-8 start and end offsets select the exact source byte slice; line and column are only diagnostics.
2. Two independent SHA-256 implementations hash that slice without newline or Unicode normalization.
3. A SQLite-aware lexical scan reports bind tokens and their byte offsets while ignoring inert quoted and
   commented bytes.
4. Both drivers prepare the same statement against the same fixture and expose ordered result-column
   metadata; row stepping separately validates storage classes and values.
5. The generator reads a confirmed cardinality declaration and attacks it with zero-row, exact-row, and
   overfull fixtures. It does not infer semantic cardinality from SQL text.
6. The confirmed statement order expands mechanically into the RED schedules and trace assertions below.

[A] The final extractor must fail closed on a missing or duplicate source location, hash mismatch, malformed
SQLite lexical state, bind mismatch, projection mismatch, cardinality mismatch, duplicate statement
identity, non-consecutive required order, or an unrepresented statement. It must never repair, normalize,
or reinterpret the source.

## 4. Stdin-only prototype and observed results

### 4.1 Runtime and disposal

[M] The successful runs used Node `v24.15.0`; Node `DatabaseSync` reported SQLite `3.51.3`; package
`better-sqlite3` `13.0.3` reported SQLite `3.53.4`. All scripts were passed directly to
`node --input-type=module` on stdin. No harness file was persisted.

[M] The first combined run stopped on an incorrect assumption that both drivers reject a missing anonymous
bind. It exited before its outer cleanup and left one empty, dedicated temporary directory. That exact
directory was located, removed, and verified absent before the corrected split runs. A final prefix search
found no prototype directory. The failed run earns no positive evidence.

### 4.2 Raw span, hash, bind, projection, and cardinality extraction

[M] A disposable source buffer contained a non-ASCII preface and one toy SQL slice. Independent byte search
found exactly one start and end boundary. The full source was 231 bytes; the SQL slice was byte range
`34..213` with the end excluded, length 179. Node hash and WebCrypto hash independently produced
`1b87c30463703d3b909a5f5a91596d2ab2dd961ed67d01ac249a0020f08140a2`.

[M] The quote/comment-state scanner extracted one real anonymous bind from the executable toy slice and
ignored its inert lookalikes. A separate hostile string contained four real tokens and eight lookalikes
distributed across single quotes, double quotes, backticks, bracket quoting, a line comment, and a block
comment; the scanner returned only `?1`, `:b`, `@c`, and `$d`.

[M] Both drivers prepared the same toy reader and reported the same ordered aliases:
`bait, id_type, id_value, value_type, value_value`. Exact binding returned one row in both. Both rejected an
extra positional value.

[M] A real driver divergence appeared for a missing anonymous bind: Node `DatabaseSync` did not throw and
yielded zero rows, while `better-sqlite3` threw `RangeError`.

[C] Bind count and order therefore require a generator-owned structural preflight before either driver is
called. Driver arity exceptions cannot be the common oracle.

[M] The identical 179-byte SQL and identical hash returned one row against a populated fixture and zero rows
against an empty fixture on both drivers. The toy declaration said exactly one row.

[C] Semantic cardinality is not independently derivable from SQL bytes. The generator can extract a
Boss-confirmed declaration and falsify it by row stepping; it cannot invent whether zero means not found,
denial, expected absence, corruption, or a valid empty result.

### 4.3 Generated statement-side and commit cutlines

[M] A disposable three-statement transaction used two ordinary writes followed by one completion marker.
The generic Cartesian expansion produced exactly
`2 drivers * 3 statements * 2 sides = 12` cells. For each driver and each statement, one fault ran before
native dispatch and one after normal statement return. Every cell rolled back to zero work rows, zero marker
rows, and no open transaction. A no-fault control committed the expected work value and exactly one marker.

[C] For a confirmed statement set `S` and the two required drivers, the base statement-side RED population
is exactly `4 * |S|`. The generator must derive `S` from the exact selected inventory, not from a prose count
or a hard-coded current diagnostic.

[M] Six additional commit-boundary cells ran, three per driver, on disposable file databases:

| Cutline | Caller knowledge | Fresh observation on both drivers |
|---|---|---|
| [M] before COMMIT dispatch | no commit return | exact absence |
| [M] after native COMMIT, before wrapper return | no commit return | exact completion |
| [M] after wrapper return, before reply | commit return known | exact completion |

[C] The middle injection reproduces the epistemic boundary but not a real operating-system or driver I/O
failure. It proves that a fresh observer can classify a deliberately committed marker-last graph after the
writer loses the return. It does not prove every empty/complete arm, crash durability, or the final R
classifier.

[A] Transaction primitive, savepoint or release, COMMIT-dispatch, durable-COMMIT, reply-loss, and first-
receipt-read cutlines remain additional generated families. They must not be collapsed into the
per-statement `4 * |S|` base cells, and their exact presence depends on the Boss-confirmed transaction shape.

### 4.4 `changes()` adjacency

[M] On both drivers an exact update followed by standalone `SELECT changes()` returned `1`. An explicit
read-only decoy between the two calls still preserved `1`, while an explicit zero-row DML decoy changed the
result to `0`. The prototype distinguished those cases only with logical labels appended manually around
the harness calls.

[C] Numeric `changes()` equality alone is unsound: a read-only decoy creates a demonstrated false pass. The
manual labels did not observe driver-boundary prepare, dispatch, or return events, helper-internal queries,
or any unrecorded interposition. The prototype therefore proves only the numeric false-pass and explicit-
decoy logic; it earns no final adjacency credit.

[A] Final adjacency evidence requires an exhaustive driver-boundary trace oracle that observes every
prepare, actual dispatch, return, and helper-internal query, then proves that the exact target DML dispatch
is followed immediately by the standalone count dispatch with no intervening event. The instrumentation
mechanism remains unselected.

[A] The generator must reject `DML RETURNING changes()` as a substitute. The native preparation already
demonstrates that the returned count can describe prior work; only a standalone adjacent observation earns
credit.

### 4.5 Snapshot interleaving

[M] Each driver ran this file-backed WAL interleaving: reader `BEGIN`, reader read A, writer
`BEGIN IMMEDIATE`, writer update, writer `COMMIT`, reader read B, reader `COMMIT`, fresh read. Both observed
`10, 10, 20`: one reader snapshot saw the complete old state twice, and a fresh connection saw the complete
new state.

[C] The interleaving schedule is generator-neutral, but the profile and query decomposition are not. This
run demonstrates feasibility under one disposable profile only; it does not select WAL, a product profile,
reader statement grouping, live DTO composition, or reopen scan decomposition.

[A] After Boss selects the profile and exact reader/reopen statements, the same schedule must be rerun over
the full selected projection and must reject old/new mixing. A single-row toy observation supplies no credit
for multi-query live reads, all seven reopen responsibilities, strict-subset corruption, or deterministic
first-corruption order.

### 4.6 Close-once and failure identity

[M] Native repeat-close behavior diverged exactly as the prior preparation predicted: a second Node
`DatabaseSync.close()` threw `Error: database is not open`; a second `better-sqlite3.close()` returned.

[M] A driver-neutral owner harness then called the native close at most once. The success path tolerated a
second owner-level request without another native attempt. The injected failure-after-native-close path
cached the first error object; the second owner-level request threw the identical object by reference and
made no second native call. Both drivers reported one native attempt and exact error identity.

[C] Exactly-once native close and stable first-failure identity are implementation-independent invariants.
The public method name, lifecycle owner, state representation, and whether a successful repeat request is
exposed remain Boss-gated API decisions.

[A] This run did not prove statement finalization because neither tested binding exposes an equivalent
statement-close surface. Final evidence must distinguish connection ownership from statement lifetime and
must not claim an unobservable finalize call.

## 5. Generator structure that does not select a manifest schema

[C] The generator can be decomposed into six conceptual stages without deciding how their inputs are stored:

1. An authority adapter returns the exact selected source bytes and confirmed statement identities.
2. A raw extractor proves unique byte spans, hashes, lexical binds, and declared expectations.
3. A dual-driver preparer compares ordered column metadata and runs raw row/type/cardinality probes.
4. A schedule expander forms every driver, statement, and side cell plus separately selected transaction and
   response-loss cells.
5. An execution recorder captures dispatch identity, transaction state, marker state, fresh-observer state,
   and close attempts without using error strings as semantic results.
6. An oracle accepts only the exact expected terminal state and emits a complete coverage ledger.

[A] The six stages are a reasoning decomposition, not modules, class names, files, methods, serialized
records, or a proposed API. Their eventual placement and spelling require Boss confirmation.

[C] Coverage accounting must be set equality, not a success counter. The expected set is generated first;
the observed set must contain each expected identity exactly once and no unknown identity. This prevents a
duplicate passing cell from hiding an omitted statement or cutline.

[C] Every mutating cell requires isolated prestate. Every ambiguous-commit classifier cell requires a fresh
existing-only observer. The failed writer is discarded before classification. A no-complete-snapshot result
is a transport or observation failure, not stored corruption. Only a complete raw snapshot may enter the
four-way stored-state classifier.

[C] Projection metadata is necessary but insufficient. Metadata proves alias/order agreement; runtime rows
must still prove raw SQLite storage classes, exact BLOB bytes, signed-64 bigint values, nullability, and
cardinality. DTO property order and semantic meaning remain declared authority, not metadata inference.

## 6. Selection-independent mechanics versus Boss-gated material

| Selection-independent after exact inputs exist | Must wait for Boss-confirmed material |
|---|---|
| [C] raw UTF-8 slicing and independent hashing | exact production and test paths |
| [C] quote/comment-aware bind-token extraction | source-literal placement and extraction adapter |
| [C] dual-driver projection comparison | exact statement text, identity, inventory, and order |
| [C] structural bind-tuple preflight | role/provider/lifecycle topology and method surface |
| [C] `D x S x pre/post` Cartesian expansion | transaction, savepoint, release, and COMMIT ownership |
| [C] trace-based `changes()` adjacency assertion | concrete DML and adjacent count statements |
| [C] old/old/new interleaving pattern | journal, lock, timeout, and durability profile |
| [C] fresh-observer empty/complete discipline | exact classifier SQL, fixture graph, and terminal mapping |
| [C] one native close attempt and cached failure identity | close owner, public behavior, and API spelling |
| [C] expected-set versus observed-set coverage accounting | manifest format, schema, serialization, and location |
| [C] temporary-resource leak check | live-reader and reopen query decomposition |

[C] The mechanics are portable only after the right-hand authority exists. They do not justify choosing a
right-hand item by convenience.

## 7. Adversarial review and corrections

[M] Attack 1: assume both drivers reject a short bind tuple. The first run disproved the assumption. The
safe design now performs generator-owned bind arity/order preflight before driver execution.

[M] Attack 2: infer exactly-one cardinality from the query spelling. The same bytes produced one and zero
rows under two valid fixtures. The safe design treats cardinality as declared semantics plus adversarial
row-step evidence.

[M] Attack 3: accept `changes() = 1` or a hand-labeled call sequence as adjacency proof. A read-only decoy
preserved `1`, while the manual labels could not see prepare, helper-internal query, actual dispatch, return,
or unrecorded interposition. The correction withdraws final adjacency credit and requires a future exhaustive
driver-boundary trace oracle.

[M] Attack 4: delegate repeat-close behavior to the native driver. The drivers diverged. The safe invariant
is one owner-issued native attempt with cached first-failure identity, independent of native repeat behavior.

[M] Attack 5: generalize the WAL old/old/new toy result into a product profile or full reopen proof. The
scope was reduced explicitly: this is one feasible interleaving, not a profile, SQL, live-read, or reopen
selection.

## 8. Future readiness ledger — not an artifact-integrity verdict

[M] Current artifact-integrity self-review after the narrow P2 correction is separately
`P0/P1/P2/P3 = 0/0/0/0`. That result means only that this artifact truthfully reports its evidence,
limitations, non-selections, and hygiene; it is not an implementation-readiness verdict.

[C] The future readiness ledger is `P0/P1/P2/P3 = 0/1/4/5` and must not be merged with the artifact-integrity
self-review.

[C] Future P0: zero known principle or authority contradictions were introduced by this preparation. It preserves
raw-byte authority, marker-last closure, fresh classification after ambiguity, and the no-selection hold.

[C] Future P1: one concrete cross-driver hazard was found: a missing anonymous bind does not fail uniformly. The
corrected feasibility design contains it with generator-owned structural preflight, but no final generator
exists, so this is a required gate rather than implementation credit. Any future generator that omits the
preflight retains the P1 finding.

[C] Future P2: four material selection boundaries remain: DB-role/provider/lifecycle ownership; exact R statement
bytes and source placement; profile plus live/reopen decomposition; and the production/test/API plus manifest
format/schema/location choices. This preparation is not authorized to close any of them.

[C] Future P3: five evidence streams remain after confirmation: exact-R extraction and the full dual-driver
matrix including a complete prepare/dispatch/return and helper-query trace oracle; complete SQLite lexical/
parser negatives; real crash/I/O and both empty/complete unknown-COMMIT outcomes; writer races and mixed-
driver observers; and full live/reopen strict-subset/cross-splice/zero-DML stability. The stdin harness itself
is intentionally unpinned because persisting it would have violated this task's no-test-code boundary.

## 9. Post-confirmation handoff and stop condition

[A] After Boss explicitly confirms the held role/provider/lifecycle choice, a separate literal packet must
close the exact source bytes, statement inventory/order, binds, projections, cardinalities, transaction
relationships, marker positions, profile, and live/reopen decomposition. This preparation cannot substitute
for that packet.

[A] Only then may an implementation task choose paths, API shapes, a manifest representation, extraction
technology, fixtures, and trace hooks; generate the full expected-set ledger; run both drivers; and return
the exact results for independent P0-P3 review.

[A] Until those selections exist: no exact R generator implementation, no production code, no test code, no
SQL literal, no API surface, no manifest schema, no cross-pin, and no freeze. **STOPPED.**
