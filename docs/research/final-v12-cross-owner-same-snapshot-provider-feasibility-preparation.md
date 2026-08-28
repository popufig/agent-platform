# Final-v12 cross-owner same-snapshot provider feasibility preparation

`[A]` Status: research-only / decision-neutral / no implementation authority / no production API, module
path, SQL text, statement identifier, DTO, driver adapter, or source hash selected / explicit Boss choice
required before any topology change.

`[A]` This preparation answers one narrow feasibility question: under the current `node:sqlite`
`DatabaseSync` and `better-sqlite3` runtimes, can fixed statements belonging to several semantic owners
observe one real database snapshot without exposing a raw database object or duplicating owner SQL? It also
checks whether the accepted R, B1, B2, purpose-owner, and B4 aggregate-only topology can carry that mechanism
unchanged. It does not choose a mechanism or interpret automatic continuation as Boss confirmation.

`[A]` Labels are closed in this file:

- `[M]` means a mechanically reproduced runtime fact or a consequence forced by current accepted bytes;
- `[C]` means a conditional construction or material choice that still requires explicit Boss confirmation;
  and
- `[A]` means diagnostic evidence, an inference, a rejected/non-authoritative branch, an audit result, or an
  unresolved downstream item.

## 1. Executive result

`[M]` Several owner-specific fixed-statement views can share one actual SQLite read snapshot when every view
executes on one native connection inside one outer read transaction. The snapshot is connection-scoped and
is established by the first successful read, not by a deferred transaction begin alone. Preparing a later
owner's fixed statement after a concurrent commit does not change the already established snapshot.

`[M]` Separate WAL connections do not share a snapshot merely because each began a deferred read
transaction. If connection A performs its first read, a writer commits, and connection B then performs its
first read, A continues to see the old version while B sees the new version. A JavaScript provider token can
prove receiver provenance and lifecycle; it cannot couple those SQLite snapshots.

`[M]` Neither tested JavaScript driver exposes a snapshot-get/snapshot-open surface, and neither embedded
SQLite library reports `ENABLE_SNAPSHOT`. Therefore this runtime has no tested supported route for exporting
a WAL snapshot from one connection and importing it into another.

`[C]` A second, weaker construction is conditionally feasible: a same-library, phase-exclusive writable
barrier can prevent any commit while fresh query-only owner readers run. Every reader then observes the same
committed database version even though the readers use distinct native transactions. This is a logical
same-version proof, not one shared SQLite read transaction. Whether accepted “same snapshot” permits that
equivalence is a semantic/topology choice for Boss; this preparation does not decide it. The conditional proof
also requires the barrier, every owner reader, and every possible writer to resolve to the same canonical main
database identity and lock domain rather than merely to similar path text.

`[M]` The accepted topology does not accommodate either construction unchanged. The accepted aggregate glue
directly calls asset then configuration then R-common, and no accepted R-facing B1 oracle, B2 contribution
port, common snapshot carrier, or writable barrier coordinator exists. A material topology/lifecycle choice
must precede implementation.

`[A]` For diagnostic comparison only, this audit uses a working premise in which each owner-role invocation
opens and closes one fresh query-only Better connection during a DORMANT phase before later Node activation.
No accepted parent selects that fresh-reader state machine. Under the premise, a commit can occur between
owner calls, so the premise does not provide one native snapshot.

`[C]` The B4 outward boundary can remain aggregate-only under either candidate only if all provider or
barrier ownership stays behind its existing one-method aggregate port. That conditional preservation does
not preserve the current aggregate factory inputs, internal owner lifecycles, root wiring, hashes, or
necessarily the accepted shared-record cardinality.

## 2. Governing current-byte snapshot

`[M]` The authority-bearing exact bytes below were read before this audit. A change to any load-bearing
accepted input invalidates the derived topology findings rather than silently updating them. `[A]`
Comparison-only rows remain diagnostic and confer no architecture authority.

| Classification | Input | SHA-256 | Load-bearing use |
|---|---|---|---|
| `[M]` | `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | confirmation boundary, first principles, no compatibility, adversarial review |
| `[M]` | `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | trust, ownership, and closed authority rules |
| `[M]` | `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | accepted driver, phase, and root context |
| `[M]` | `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | rejected raw-handle, generic callback, and unsafe reopen mechanisms |
| `[M]` | `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | fixed-select, one-read-transaction, no-raw-escape precedent |
| `[M]` | accepted completion packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | accepted R/purpose owner DAG and C9/B4 aggregate topology |
| `[M]` | completion acceptance receipt | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | explicit acceptance boundary |
| `[A]` | B1 semantics oracle | `6d2c56ee041cbf053b453830cec9ae4dac754c1b977f7caf3269cac86bc2e079` | fixed B1 semantics; physical owner/API/SQL/lifecycle unresolved |
| `[A]` | B2 semantics oracle | `bdff157ca6f4d87d29e7617f9e5425493b09a0e2aeed11f2c11d587a0fa91df8` | fixed B2 consumption/reverse semantics; physical carrier unresolved |

`[A]` The configured-provider correction and the earlier role-surface and R internal-catalog preparations
are deliberately excluded from this input ledger. Their identities and bytes confer no authority here.
Document-local references to owner views, a missing carrier, DORMANT readers, or activation are independent
diagnostic or conditional premises, not imported lifecycle or topology selections from those preparations.

## 3. First-principles feasibility boundary

`[M]` A database snapshot is a property of native database state, not a property of a JavaScript object
brand. A host-language token can prevent a role from being substituted, detached, forged, reentered, or used
after close. It cannot make two native connections choose the same WAL end mark.

`[M]` A shared-connection construction has one unavoidable preparation cut. SQLite statement preparation
requires the native connection and the fixed statement text to meet somewhere. If one provider alone owns
the connection while each semantic owner remains the sole source of its fixed text, a closed construction
seam must carry either the single-source owner catalog or a narrowly bounded preparation contribution into
that provider. If neither statement material nor any bounded preparation authority may cross that cut, the
construction is impossible without moving or copying SQL.

`[C]` A closed, finite, owner-specific construction seam could preserve all three essential invariants: one
literal source per owner, no raw connection escape, and no caller-directed query. That is technical
feasibility only. The accepted aggregate forbids outward rows, SQL, callbacks, registrars, generic scanners,
and raw objects; no exact internal seam has been selected, and this file selects none.

`[M]` A provider token placed over distinct connections is not such a seam and is not a snapshot mechanism.
Likewise, serial invocation order is not sufficient: a writer can commit between two fresh owner readers.

`[M]` A savepoint entered inside an already established outer read transaction retains that connection's
snapshot. It is not a second snapshot and it does not connect another native connection. A nested ordinary
transaction begin fails in both tested drivers. Consequently, owner roles cannot independently own nested
outer transactions if the aggregate is to own one material snapshot.

## 4. Executed runtime evidence

### 4.1 Environment and evidence hygiene

`[M]` All independent prototypes in this section were passed to Node over standard input. They created only
temporary databases and removed the temporary directories after each completed run. No repository source or
database was mutated by the prototypes.

| Classification | Runtime fact | Observed value |
|---|---|---|
| `[M]` | host | macOS 26.6.2, Darwin 25.6.0, arm64 |
| `[M]` | Node | v24.15.0 |
| `[M]` | `better-sqlite3` package | 13.0.3 |
| `[M]` | SQLite embedded by `node:sqlite` | 3.51.3 |
| `[M]` | SQLite embedded by `better-sqlite3` | 3.53.4 |
| `[M]` | snapshot compile option | absent in both embedded libraries |
| `[M]` | JavaScript snapshot-named surface | none found on either driver object's prototype chain |

`[A]` One early matrix harness failed during setup because it supplied invalid `DatabaseSync` constructor
options before creating a database. It executed zero matrix assertions and is excluded from every result
statement below. A later dependency-resolution invocation also failed before opening Better because its local
module search path was omitted; it likewise contributes no evidence. The corrected harnesses are the only
ones described as run diagnostics.

`[A]` The corrected standard-input harness bytes and their raw output bytes were not retained in a pinned
repository artifact. Consequently, the qualitative observations below are truthful run diagnostics but not
independently replayable evidence from this document alone. Exact internal assertion/case counters have been
removed and no source, output, or command hash is claimed.

### 4.2 Same connection versus separate connections

`[A]` The corrected main diagnostic reported PASS for all four reader/writer driver pairings: Node/Node,
Node/Better, Better/Node, and Better/Better. Because its harness/output bytes are unpinned, this is diagnostic
provenance rather than a reproducible assertion-count receipt.

| Classification | Executed interleaving | Reproduced result |
|---|---|---|
| `[M]` | one reader connection starts an outer read transaction; owner R reads version one; a second connection commits version two; B1, B2, and purpose views then read on the first connection | every owner view reads version one; a fresh reader reads version two |
| `[M]` | the later owner statements are prepared only after the writer committed | they still read version one, proving the connection transaction rather than preparation time owns the snapshot |
| `[M]` | two reader connections each begin before the writer; A first reads version one; writer commits version two; B performs its first read | A continues to read version one; B reads version two |
| `[M]` | query-only reader attempts a mutation | both drivers reject it; no change is made |
| `[M]` | nested ordinary begin inside the outer transaction | both drivers reject it as an already active transaction |
| `[M]` | savepoint inside the outer read transaction, with a writer commit between reads | the reader retains version one until the outer transaction ends |

`[M]` The separate-connection result falsifies the tempting claim that “all owners began before the writer,
therefore all owners share a snapshot.” Deferred begin alone did not pin anything; each connection pinned at
its own first read.

### 4.3 Provider-token, receiver, lifecycle, and fault probes

`[A]` A diagnostic provider wrapper held one raw connection and produced four owner-specific views. The
views exposed only one fixed read operation; they exposed no raw connection, prepare/execute primitive,
close primitive, native statement, or generic query. The diagnostic wrapper is evidence about enforceability,
not a proposed API or implementation source.

`[M]` Owner views from that one provider observed the same old version through a concurrent commit. A view
from a separate provider first used after the commit observed the new version. This again located the
snapshot in the native connection rather than in the role brand.

`[M]` Five receiver attacks were rejected by private membership evidence: using one owner's receiver for
another owner in the same factory, using a same-named receiver from another factory, calling a detached
method, using a fabricated object, and using a Proxy. No attack reached the database.

`[M]` A synthetic same-provider reentry attempt was rejected before database dispatch. When the diagnostic
hook caught that rejection, the original outer read continued. Calls after close were rejected, and a
double wrapper close attempted native close exactly once.

`[M]` The drivers themselves differ on a second native close: Node throws `ERR_INVALID_STATE`, while Better
returns normally. Therefore lifecycle idempotence cannot be delegated to matching native behavior; an owner
must fence and remember its own one native-close attempt.

`[M]` An injected diagnostic statement fault preserved the original error identity, entered the wrapper's
faulted terminal path, attempted transaction termination before native close, and attempted native close
once. A later lifetime close did not retry the native close.

`[M]` A separate real native-step probe used malformed stored JSON to trigger each driver's genuine statement
error. After that error, a WAL writer committed version two, but the failed reader still observed version one
until explicit transaction termination. A statement error therefore does not reliably end the read
transaction or release its retained snapshot; cleanup must do so explicitly.

### 4.4 Writable barrier probes

`[M]` Enabling query-only mode and then attempting an immediate write-reserving transaction failed as
read-only in both drivers. A query-only owner reader cannot itself supply the proposed write barrier.

`[M]` An independent same-process barrier/writer matrix produced this exact split:

| Classification | Barrier library | Concurrent writer library | Writer while barrier held | Version available to a later fresh reader |
|---|---|---|---|---|
| `[M]` | Node SQLite 3.51.3 | Node SQLite 3.51.3 | busy/rejected | old |
| `[M]` | Better SQLite 3.53.4 | Better SQLite 3.53.4 | busy/rejected | old |
| `[M]` | Node SQLite 3.51.3 | Better SQLite 3.53.4 | committed | new |
| `[M]` | Better SQLite 3.53.4 | Node SQLite 3.51.3 | committed | new |

`[A]` The likely explanation is per-process POSIX-lock bookkeeping in two independently embedded SQLite
library copies. The mechanical finding does not depend on that explanation: a barrier acquired through one
embedded library did not exclude an in-process writer using the other embedded library.

`[A]` A second unpinned process-isolated diagnostic crossed the two barrier drivers, two owner-reader drivers,
and two writer drivers. It reported the same qualitative sequence in every combination: the barrier acquired
first, owner A read the old version, the child-process writer was busy, owner B read the old version, the
barrier ended, the writer then committed, and a fresh reader observed the new version. No exact check count
or replayable output receipt is asserted.

`[A]` That eight-case result is labeled state-freeze feasibility, not shared-transaction feasibility. OS
process separation made either embedded library respect the other process's database lock. It does not cure
the same-process dual-library bypass demonstrated above.

`[C]` A barrier can prove that independent readers see the same committed version only under all of these
conditions: the barrier is acquired before any owner read; no permitted writer can commit until every owner
read completes; every in-process writer uses the same embedded SQLite library as the barrier; and external
writers honor the database locks. The barrier, every owner reader, and every possible writer must each prove
the exact same canonical database identity, the same main database attachment with no additional attached
authority database, and a mutually lock-compatible VFS, journal mode, and locking domain. Query-only readers
must not admit dirty/shared-cache reads. Any wrong database identity, wrong main attachment, extra authority
attachment, `nolock` mode, or incompatible VFS/journal/locking domain fails closed before an owner verdict.
The barrier must be terminated and closed on success and failure. `[M]` Decision #38 requires the accepted
initializer's Better publisher connection to close before an operational Node opener runs. `[A]` That narrow
handoff neither accepts this audit's DORMANT/fresh-reader/activation working premise nor closes the global
opener and target-policy inventory needed to establish the barrier conditions.

`[C]` The barrier connection would be a writable, no-DML coordinator. It would execute no owner statement
and receive no owner row. Its aggregate-scoped lifecycle would be acquire, run the closed owner verifiers,
then terminate and close with fail-fast outward semantics and attempt-all cleanup. Exact transaction bytes,
ownership, errors, API, path, and source remain unselected.

### 4.5 Independent corroboration versus this audit's evidence

`[A]` Root independently reproduced old/old on one reader and old/new on two deferred-begin readers for both
drivers. Root also expanded the same-process barrier test across barrier, reader, and writer driver choices:
four of eight combinations blocked the writer, exactly those whose barrier and writer used the same embedded
library; reader driver did not affect blocking. A separate topology auditor independently reproduced the
same snapshot split. These are corroboration only; they do not turn this audit's unpinned harness/output into
a reproducible receipt.

## 5. Candidate classification

| Classification | Candidate | Runtime status | Authority/topology status |
|---|---|---|---|
| `[C]` | one native connection, one outer read transaction, several non-substitutable owner views | technically feasible on each tested driver; one actual SQLite snapshot | material provider/catalog-construction/lifecycle choice; not accepted |
| `[M]` | separate connections plus deferred begin | falsified; first reads may pin different WAL versions | cannot satisfy same snapshot |
| `[A]` | separate connections plus native snapshot export/import | unavailable in both tested JavaScript surfaces and embedded builds | no supported candidate in current runtime |
| `[M]` | savepoints | preserve the already shared connection snapshot | helper inside one provider only; not cross-connection sharing |
| `[M]` | per-owner or per-factory token over separate connections | provenance/lifecycle enforcement only | cannot satisfy same snapshot |
| `[C]` | same-library, same-canonical-main/lock-domain, phase-exclusive writable barrier plus fresh query-only readers | conditionally proves one committed database version, not one native read transaction | requires a new coordinator, exact target/VFS/journal/locking proof, and Boss interpretation of “same snapshot” |
| `[A]` | mixed-library same-process barrier | falsified by both cross-library directions | unsafe even when reader calls are sequential |
| `[A]` | expose raw database to each owner | unnecessary for runtime feasibility | forbidden by accepted ownership boundary |
| `[A]` | duplicate or centralize owner SQL to make preparation convenient | unnecessary for runtime feasibility | forbidden unless a later explicit ownership decision changes the premise |

## 6. Minimal conditional invariant for a true shared read transaction

`[C]` If Boss later selects the one-native-connection family, its smallest mechanism-independent invariant
is the following. This list is not an API or module design.

1. `[C]` Exactly one aggregate-scoped provider owns the native connection and the outer read transaction.
   Raw connection, statement objects, generic query authority, and transaction authority never leave it.
2. `[C]` Each semantic owner receives only its own finite fixed-operation view. Receiver acceptance is bound
   to both the provider instance and the owner/factory provenance, so same-shaped, detached, forged,
   proxied, and cross-factory receivers do not substitute.
3. `[C]` Each fixed statement has one semantic owner and one literal source. A new closed construction seam
   is accepted explicitly so the provider can prepare owner statements without copying text or exporting the
   connection. No caller data can select a statement or identifier.
4. `[M]` The first successful read on the shared connection establishes the actual snapshot. Every owner read
   required by that aggregate completes before the outer transaction ends; owner methods do not start their
   own outer transaction.
5. `[C]` The aggregate returns only the accepted void success or stable failure. No rows, result object,
   partial verdict, SQL, statement identity, callback, registrar, provider token, or cleanup detail escapes
   through B4.
6. `[C]` Admission is fenced against reentry and use-after-finalization. On every success or fault, the
   provider attempts required transaction termination and native close exactly once, preserves primary
   failure precedence, and completes attempt-all cleanup before outward return or throw.

`[M]` Removing item one loses the native shared snapshot. Removing item two loses owner provenance. Removing
item three makes preparation impossible without raw connection exposure, SQL movement, or SQL duplication.
Removing item four permits split versions. Removing item five widens B4. Removing item six permits a leaked
snapshot or cross-invocation reuse.

## 7. Accepted owner/DAG audit

### 7.1 R and purpose owners

`[M]` The accepted R API does not import purpose owners, B1, or B2. Asset and configuration remain semantic
owners of their own payload and all-scope verification. The accepted third R-owned aggregate glue imports
only the three reopen port types and invokes asset, then configuration, then R-common synchronously and
fail-fast.

`[A]` Under this audit's unaccepted lifecycle premise, every DORMANT reopen role invocation opens one fresh
existing-only, query-only Better connection, verifies, closes before return, and retains no success bit. That
fresh-per-invocation premise admits a commit between owner calls and therefore does not mechanically provide
one snapshot. It is a diagnostic comparison, not current architecture authority.

`[C]` A true shared-connection provider would replace that per-invocation physical lifecycle with one
aggregate-scoped physical owner while preserving semantic owner views. This changes accepted internal
topology even if the asset, configuration, and R-common semantic methods and aggregate order remain
unchanged.

`[C]` A writable barrier could leave the three owner readers physically separate and query-only, but the
aggregate would need a fourth internal coordination dependency or equivalent root-owned scope around the
three calls. The current exact three-input aggregate factory does not contain it.

### 7.2 B1

`[M]` Accepted semantics keep Session-genesis DML, transaction, exact classifier, and exact reopen closure
with B1. The accepted completion packet selects no R-facing B1 exact-reopen oracle or common snapshot
carrier. `[A]` The B1 oracle deliberately leaves physical owner path, API, SQL, role/provider provenance,
and lifecycle unresolved.

`[C]` A later B1 source could contribute a finite B1 view to a selected common provider, or a B1 verifier
could run under a selected global barrier. Neither follows from fixed B1 semantics, and neither may expose
B1 rows, statements, raw connection, or classifier internals to R.

### 7.3 B2

`[M]` The assertion remains R-owned. B2 owns its consumption table/row and four reverse-closure obligations
and supplies a verification contribution; the consuming mutation/event owners retain their rows, locks, and
transactions. The accepted completion packet selects no B2 contribution port or shared-snapshot carrier.
`[A]` The B2 oracle leaves the physical owner/API/SQL/lifecycle unresolved.

`[C]` A selected same-snapshot topology must keep B2 as a bounded verification contributor rather than
laundering consumer rows or transaction ownership into B2 or R. A provider or barrier does not itself define
that missing semantic port.

### 7.4 B4 aggregate-only boundary

`[M]` B4 currently receives only the one-method aggregate reopen port and invokes it exactly once. It receives
no purpose port, row, SQL, callback, registrar, result, error detail, or generic scanner. This outward
aggregate-only boundary remains a hard constraint.

`[C]` Both technical families can be hidden behind the same outward void/fatal aggregate shape. Therefore a
B4-facing API change is not mechanically required. The internal C9 factory, root composition, provider
lifecycle, opener inventory, and aggregate implementation still change, so “B4 can remain aggregate-only”
must not be misreported as “the accepted topology already accommodates the mechanism.”

`[C]` Preserving B4's one-port boundary requires a material C9 sole-receipt/call overlay that selects one
sealed operation as the owner of the provider or barrier scope around the fixed owner sequence. External
composition may directly construct and transfer the resulting existing aggregate port by object identity;
it may not implement, redefine, wrap, or substitute that port or separately rerun any owner scan. This file
does not select the overlay's API, owner, or source bytes.

## 8. Lifecycle and failure implications

| Classification | Event | Required consequence if a common provider is later selected | Barrier-family consequence if later selected |
|---|---|---|---|
| `[M]` | construction | no opener may be invoked merely to wire roles | no barrier opener may be invoked merely to wire aggregate |
| `[C]` | aggregate admission | acquire one provider scope and fence reentry before owner dispatch | acquire the writable barrier before the first owner dispatch |
| `[M]` | first owner read | pins the actual shared connection snapshot | opens a reader snapshot at the already frozen committed version |
| `[M]` | owner statement fault | actual read transaction may remain active; aggregate cannot continue to a success verdict | barrier still remains held; later owner success cannot erase the primary failure |
| `[C]` | success | end the outer read transaction and close once before outward void success | terminate and close the barrier after all owner readers close |
| `[C]` | failure | preserve primary failure; attempt transaction termination then close; retain cleanup evidence according to later stable contract | preserve primary failure; attempt all reader cleanup, then barrier termination and close |
| `[M]` | repeated close | wrapper must not make a second native close attempt | coordinator must not make a second native close attempt |
| `[M]` | reentry or cross-factory receiver | reject before database dispatch | reject aggregate reentry before another barrier acquisition |

`[A]` This audit's working lifecycle premise uses fresh DORMANT readers before later Node activation; no
accepted parent selects that provider state machine. `[C]` A common provider or writable barrier would
introduce an aggregate-scoped resource not described by the premise. Reusing its state names without a new
accepted transition proof would be a hidden lifecycle choice.

`[C]` The barrier family additionally requires proof that all Better handles are closed before Node phase and
that no unlisted in-process opener can use the other embedded library while the barrier is held. It also
requires a closed target inventory proving the barrier, owner readers, and all possible writers share the
exact canonical main database identity and lock-compatible VFS/journal/locking domain; wrong targets,
attachments, `nolock`, and incompatible lock domains reject before dispatch. The current repository-wide
global opener and target-policy inventories are exact prerequisites; a naming convention, equal-looking path,
or expected phase is not proof.

## 9. Owner, source, slot, and hash consequences

`[M]` This preparation selects no implementation source and therefore cannot produce a valid provider,
barrier, B1, B2, aggregate-glue, root, or shared-root postimage hash.

| Classification | Conditional family | Mechanically affected ownership/hash surface |
|---|---|---|
| `[C]` | one shared native connection | new physical provider owner; owner-catalog construction seams; R/asset/configuration role-provider sources; later B1/B2 source hashes if included; aggregate-glue source; root composition and close graph; canonical opener inventory and derived root hashes |
| `[C]` | writable barrier with fresh readers | new barrier owner/provider; aggregate-glue factory/input and lifecycle; any later configured-provider lifecycle postimage; root composition/close graph; global opener inventory; aggregate/root hashes; owner SQL sources need not change solely to add the barrier |
| `[M]` | either family | current authority document hashes remain inputs, not postimage hashes; any accepted byte edit requires new receipts rather than silent replacement |

`[C]` No current shared-record cardinality can be assumed to survive. If a selected provider or barrier
changes a recorded owner source, catalog-role responsibility, aggregate-reopen record, or introduces a new
shared record, its slot set and shared digest must be re-derived. If all new machinery is deliberately kept
outside the shared-record grammar, that exclusion itself requires an explicit accepted proof; this file does
not choose it.

`[C]` B4's source hash need not change if its exact one-method aggregate input and call remain byte-identical.
The aggregate-glue source and root composition still change under either family. B1/B2 hashes cannot be
predicted because their physical owners are not selected.

`[A]` The final SHA-256 of this research artifact is intentionally reported out of band after the last byte.
Embedding its own raw-file hash would change the hashed bytes and would not be a stable self-description.

## 10. Adversarial review and severity ledger

`[A]` The review attacked the draft from snapshot timing, dual-driver locking, owner laundering, lifecycle,
and hash/cardinality angles. The final preparation retains one deliberate material-choice blocker and no
implementation authority.

| Severity | Count | Adversarial finding | Disposition |
|---|---:|---|---|
| P0 | 0 | no data-loss, authority-escalation, or production mutation finding | no implementation occurred |
| P1 | 1 controlled risk family | a mixed-library writer or mismatched database/VFS/journal/locking domain can escape the intended barrier | mixed-library failure was reproduced; feasibility additionally requires fail-closed canonical-main, attachment, lock-domain, phase, and global-opener proof |
| P2 | 1 | accepted topology lacks a same-snapshot carrier or barrier coordinator and lacks B1/B2 contribution ports | STOPPED for explicit Boss topology/meaning choice |
| P3 | 1 | standard-input harness and raw output bytes were not pinned, so the reported diagnostics cannot be independently replayed from this artifact | exact counters removed; runtime observations remain diagnostic/corroborated, not a completion receipt |

`[A]` The five most likely failure modes and their controls are:

1. `[M]` Treat deferred begin as snapshot pinning. Control: the old/new split was reproduced in every
   reader/writer pairing; first read is the demonstrated pin.
2. `[M]` Treat a token as native snapshot transfer. Control: same token discipline over a separate provider
   still observed the newer version.
3. `[M]` Treat a same-process barrier or equal-looking path as global exclusion. Control: both cross-library
   directions committed while the other library's barrier was held; the conditional gate also rejects every
   wrong canonical database, wrong main/extra attachment, `nolock`, or incompatible VFS/journal/lock domain.
4. `[M]` Assume a statement failure releases the snapshot. Control: genuine native errors retained the old
   snapshot through a later writer commit until explicit transaction termination.
5. `[C]` Preserve B4 outward shape and incorrectly declare all topology unchanged. Control: the audit lists
   the unavoidable new provider/barrier owner, construction seam or coordinator, aggregate/root lifecycle,
   opener inventory, and hash consequences.

## 11. STOPPED boundary

`[C]` STOPPED. The next step is not implementation. Boss must first choose whether “same snapshot” requires
one native read transaction or permits independently opened readers proven to observe one frozen committed
version, and then choose the corresponding material owner/lifecycle topology. That decision must also resolve
the closed owner-catalog construction cut or writable-barrier coordinator, the missing B1/B2 contribution
ports, C9 factory/root wiring, slot/cardinality treatment, and hash/receipt scope.

`[A]` Until that choice exists, no API name, module path, SQL text, statement set, barrier primitive spelling,
state spelling, source owner, slot count, source hash, or root hash in either family is authoritative.
