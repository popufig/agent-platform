# Internal Alpha review record: stage 04 single-node Runtime authority

**Stage:** 04 — replacement ordering, parallel action ordering, bounded abort, and Runtime hard-loss recovery
**Implementation status:** IN PROGRESS
**Review status:** NOT PASS — pre-#45 structural PASSes are historical; #45 final DDL, runtime/controller and integrated review remain open
**Reviewed on:** 2026-08-14
**Current publication-foundation evidence rerun:** 2026-08-11
**Decision #45 semantic-contract review:** 2026-08-11
**Decision #49 local-fragment contract accepted:** 2026-08-12
**Decision #50 local seed-seam contract accepted:** 2026-08-12
**Decision #51 local configuration-C replacement contract accepted:** 2026-08-12
**Decision #53 exact Agent-asset schema/codec contract accepted:** 2026-08-13
**Decision #54 exact identity-ingress schema/crypto contract accepted:** 2026-08-14
**Repository mutation by reviewers:** none

This record is deliberately non-closing. It records each read-only review and its corrections so a green
local test run cannot silently become release evidence. The Docker functional-preview and Internal Alpha
checkpoints remain open.

The predecessor Stage 03 close-out remains historical evidence only: 38/38 route/Turn authority, 49/49
local Workspace durability, and 7/7 Docker durability passed, followed by an exact Fable 5/high PASS with no
unresolved P0/P1/P2. Those numbers and that verdict do not apply to the expanded Stage 04 snapshot.

## 1. Current local evidence

The current record contains executable evidence for the following local fragments and historical pre-#45
mechanism/schedule slices. The latter receive zero final-target composition or Stage 04 credit under the
boundary below:

- old-first route replacement: a `RUNNING` mutation or non-`IDLE` scope rejects replacement with
  `SESSION_BUSY` and no generation/batch/route/mutation/Transcript side effects; explicit finish or durable
  abort must win before drain, retirement, and replacement;
- an all-parallel pi tool batch completing out of source order while durable Transcript rows retain source
  order, continuous unique turn/session sequence, and exact admitted Actor/trace attribution;
- a stale-head negative control in which two concurrent stages share one observed head, exactly one wins,
  and the other fails with `TRANSCRIPT_HEAD_CONFLICT` without leaving sequence holes or pending residue;
- abort-wins HTTP/SSE behaviour against a provider that never settles: SQLite abort commits first,
  first/duplicate/late-duplicate requests return without provider unwind, the Slot becomes non-reusable,
  background cleanup starts once, and Transcript/Workspace/outbox publication remains empty; and
- hard loss after a committed Turn and with no `RUNNING` mutation: real Runtime `SIGKILL` plus exact Docker
  container deletion retires old compute and restores only the last committed Workspace manifest and
  Transcript in a fresh generation, never live-only bytes; and
- the corrected local controller paths: compute loss refuses a `RUNNING` capture without mutation, records
  globally unique hard-loss operation identity, protects immutable loss receipts, preserves accounted
  partial hydrate staging across failure, and prevents a retired parent scope from accepting child
  retirement updates; and
- the exact markerless Session proof-ledger local fragment: two `STRICT, WITHOUT ROWID` proof tables and six
  history guards pass 37/37, including both SQLite drivers, real-PSE composition, rollback, and the PRAGMA,
  collation, parent-action, DDL, TEMP, and read-facade boundaries recorded in section 5.25; and
- the Decision-#48 markerless ordinary-Admin-purpose fragment: one `STRICT, WITHOUT ROWID` table plus four
  local guards pass 58/58 across Node `DatabaseSync` and `better-sqlite3`, including exact manifest/DDL,
  parent/null-matrix/birth/history semantics, rollback/COMMIT schedules, conflict forms, and schema/TEMP/
  attached-database tamper controls. Section 5.30 records the narrower evidence boundary; and
- the Decision-#49 markerless service-principal namespace fragment: one single-column `STRICT, WITHOUT
  ROWID` table plus three local guards pass 46/46 across both SQLite drivers, including exact manifest/DDL,
  rollback, byte/NUL and malformed-UTF-8 boundary controls, marker states, multi-form insert/history attacks,
  both recursive-trigger settings, and schema/TEMP/attached-database tamper. Section 5.31 records the narrower
  evidence boundary; and
- the Decision-#50 zero-schema-object local service-seed seam: immutable reusable same-module token
  provenance, exact scalar/UTF-8 capture, fixed write -> immediate raw-BLOB assertion, typed semantic errors,
  and both-driver retained-byte/write/read plus marker-first refusal controls pass 24/24. Section 5.32 records
  the narrower evidence boundary; and
- the Decision-#54 markerless identity-ingress carrier and pure crypto: four `STRICT, WITHOUT ROWID` tables
  plus fourteen guards pass 32/32, the one-use root/HKDF/HMAC/private-capability crypto passes 27/27, and the
  exact source-owner/historical-replacement gate passes 21/21. Publication foundation 199/199 and all named
  adjacent regressions are green with zero skip/todo. Section 5.36 records the narrower evidence boundary.

Previously recorded owner-run aggregate evidence against the 2026-08-06 then-corrected snapshot was:

```text
typecheck                         PASS
platform-registry                57/57 PASS
turn-authority                   64/64 PASS
web-authority-local              10/10 PASS
web-authority-daemon             4/4 PASS
workspace-durability-local       62/62 PASS
workspace-durability-docker      11/11 PASS
fleet crash matrix               PASS (four named SIGKILL windows)
full fleet-gate                  PASS
```

The current-tree comparison is:

```text
turn-authority (2026-08-10 rerun)  2/64 PASS; 62 setup FAIL — AGGREGATE NOT PASS
```

Those counts are historical, not a claim that every current aggregate remains green. Existing-only opener
enforcement has since made the old Registry fixtures fail closed instead of implicitly creating a database;
the unqualified `platform-registry` command remains red until those fixtures use the real fresh initializer.
Section 5.21 records the separate current 178/178 initializer-only publication foundation gate without
treating its markerless secure path/classifier/configured-connection handoff or demo schema as Registry or
authority publication evidence.

`[V]` A 2026-08-10 current-tree `make turn-authority` rerun enumerated 64 tests but passed only 2; the other
62 failed before authority assertions because the same Registry opener rejected nonexistent fixture paths as
`ENOENT` / `INSECURE_STATE_PATH`. The historical 64/64 row above therefore supplies no current Stage 04
credit. Restoring this aggregate through the real initializer/fixture contract remains required.

These are local SQLite/Docker gates. Decision #45 subsequently changed the final Registry/config/service/
assertion/event/binding/mutation/route/recovery interfaces. The pre-#45 Registry-v7 46/46, deployment-
binding-v3 18/18/canonical bytes, predecessor mutation-link 41/41/157/157, and affected route/rotate results
remain accurate historical records but provide zero final-target implementation or Stage 04 credit. Section
5.27 records the accepted semantic contract and its pre-confirmation Fable packet review without treating a disposable 17-case
design probe as `[V]`. This record still does not claim durable explicit Fleet rotation, its controller/API/
CLI, full v12 publication, a final integrated Stage 04 Fable PASS, production
process-supervisor/reap or daemon-RPC cancellation semantics, endpoint allocation across hosts,
Firecracker, Postgres, production object storage, or scale evidence.

`[R]` Unless a later subsection says otherwise, every pre-Decision-#45 PASS in sections 2–5.9 is retained
only as historical mechanism/schedule evidence for its exact bytes. Decision #45 replaced affected service,
configuration, assertion, event, binding, mutation, route, and recovery interfaces. Those earlier PASSes
therefore provide zero final-target composition or Stage 04 credit until the final parent/writer/opener graph
is implemented and the schedules are rerun through it.

## 2. Parallel action-order review

The first direct, host-authenticated review used the exact requested configuration:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 364907 ms (363520 ms API)
reviewer turns         = 29
total cost             = USD 4.656525
permission denials     = none
initial verdict        = NOT PASS
initial blockers       = 1 P2
```

The reviewer confirmed real parallel execution, out-of-order completion, source-ordered pi persistence and
atomic sequence allocation. Its P2 found that the final stale/concurrent-head backstop had no negative gate.
That correction now forces two concurrent appends to share one head, requires one
`TRANSCRIPT_HEAD_CONFLICT`, and verifies only the winner publishes with continuous sequences. Four P3s were
also corrected or bounded: attribution now equals the lease values, the sequential-tool exception is
explicit, failure cleanup awaits the started Turn, and the package-range evidence states exactly which pi
behaviour this gate accepts.

The exact re-review completed with:

```text
duration               = 294276 ms (293259 ms API)
reviewer turns         = 34
total cost             = USD 3.943828
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

It verified the shared-head barrier, rollback position, residue/sequence controls, exact attribution,
parallel-mode precondition, failure cleanup and dependency boundary line by line. Its only new P3 was two
stale `40`-test references in the O12 spec; both were corrected at that review point to the then-current
41-test focused parallel-authority suite. That is a historical review-time count, not the current
`turn-authority` aggregate; section 1 records the later 2026-08-10 result as 2/64 with 62 setup failures.

## 3. Bounded-abort review

The second direct read-only review also used exact `claude-fable-5` / `high` with only Read, Grep and Glob:

```text
duration               = 512988 ms (510550 ms API)
reviewer turns         = 26
total cost             = USD 6.823785
permission denials     = none
initial verdict        = NOT PASS
initial blockers       = 2 P2
```

The reviewer confirmed the abort-wins linearization, duplicate response, durable fencing, terminal SSE,
shutdown and replacement evidence. It found two blockers: stale documents still denied the now-bounded gate,
and an abort arriving after authority commit but before Workspace release could incorrectly poison committed
work and permit terminal events after `POISONED`. Both are corrected. A deterministic barrier now holds
release after authority commit: first and duplicate abort requests return `COMMITTED/alreadyCommitted`, do
not call abort or cleanup, preserve committed Transcript/Workspace, and the Slot reaches healthy `idle` only
after release. The three P3s are also corrected: renewal contention is event-barrier driven, shutdown's
expected deadline rejection is asserted, and background cleanup failures use the existing log seam. Owner
rerun: typecheck PASS and `web-authority-local` 8/8 PASS.

The first exact re-review completed with:

```text
duration               = 387992 ms (385823 ms API)
reviewer turns         = 37
total cost             = USD 7.603974
permission denials     = none
verdict                = NOT PASS
unresolved blockers    = 1 P2
```

It verified the finish-first code/gate and all three original P3 corrections, but found the same stale
six-test/unbounded wording still present in both living READMEs. It also found two non-blocking P3s: a
mutation-less poisoned Slot reported `IDLE`, and a future publisher that violates the synchronous
`onCommitted` contract would benefit from a durable COMMITTED reread before poison. The READMEs now describe
the narrow eight-test evidence, and the no-active response now reports `POISONED`; the future-publisher
hardening remains tracked because every in-repo publisher satisfies the synchronous contract.

The final narrow exact re-review completed with:

```text
duration               = 105312 ms (105265 ms API)
reviewer turns         = 21
total cost             = USD 1.526971
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

It confirmed repo-wide removal of the stale six-test/unbounded current claims, exact correspondence between
the eight test declarations and the package target, honest local-evidence qualifiers, and truthful
`POISONED` reporting. Bounded abort is therefore closed at its declared local node:http/SSE + SQLite +
faux-provider boundary; it does not prove process reap, daemon-RPC cancellation, or containment.

## 4. Old-first replacement review

The replacement slice received its own exact read-only review after owner-run typecheck and the 41/41
authority gate passed:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 497062 ms (496020 ms API)
reviewer turns         = 38
total cost             = USD 8.082536
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

The reviewer verified IDLE-only allocation, rollback-clean non-IDLE refusal, the genuine two-process
snapshot gate, RUNNING drain refusal, abort-before-cancel, finish-first preservation, PREPARING refusal and
expiry, marker/epoch hygiene, and absence of a replacement-wins controller path. Four non-blocking P3s were
corrected: supersession wording, product/config validation error precedence, the advisory epoch returned by
a rolled-back reconciliation, and a present-tense Stage 03 count.

The hard-loss implementation edited other regions of `control-plane-authority.ts` during this review. The
reviewer reread `prepareRouteBatch` and confirmed its executable body did not change, but future mandatory
reviews must keep every reviewed file snapshot-stable.

This is a historical PASS for the exact pre-#45 local SQLite old-first replacement bytes. It remains
mechanism/schedule evidence only and provides zero final-target composition or Stage 04 credit. It does not
prove Runtime process reap, controller crash-point completion, endpoint ABA, Postgres, Firecracker, or scale.

## 5. Committed-state hard-loss reviews

The first integrated hard-loss review was manually stopped after it produced no verdict within a bounded
window. It is recorded as an incomplete attempt and provides no acceptance evidence:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 940786 ms (860216 ms API)
reviewer turns         = 31
total cost             = USD 5.368277
terminal reason        = aborted_streaming
verdict                = none
```

The same exact model and read-only restrictions were then split into two narrower reviews.

### 5.1 Compute identity, retirement, TOCTOU, and ABA

```text
duration               = 427907 ms (427827 ms API)
reviewer turns         = 24
total cost             = USD 3.510926
permission denials     = none
verdict                = NOT PASS
unresolved blockers    = 1 P2
```

The reviewer verified exact-current-route CAS, replay/ABA safety, check-to-retire controller locking,
fail-closed Docker errors, duplicate-label refusal, generation-disjoint cleanup, and the main test's
negative controls. It found one blocker: if route TTL expires before controller recovery, authority first
classifies the route `EXPIRED`; the active-only hard-loss scanner and retired-only residue cleanup then skip
that generation, leaving host residue and potentially bricking later `up/down` when its container remains.

Three P3s from this review were corrected: reconciliation now cross-checks the authority-recorded immutable
STARTED container ID, Docker list parsing consumes only validated stdout IDs, and a peer retirement winner is
treated as idempotent only after rereading that exact route as non-ACTIVE. At that historical focused review
point, the Docker durability suite reported 10/10 with copied-label and peer-race gates; the later dated aggregate
recorded 11/11. Neither count is a current final-#45 aggregate or Stage 04 credit. The EXPIRED recovery blocker remains open pending the explicit
trusted recovery/audit contract.

### 5.2 Recovery data integrity and test false positives

```text
duration               = 397164 ms (395868 ms API)
reviewer turns         = 27
total cost             = USD 4.109751
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

This review verified real SIGKILL, durable committed-head observation, post-commit live-only bytes, no hidden
capture/candidate, ABORTED/ORPHANED non-adoption, exact Transcript/manifest preservation, fresh-generation
hydrate, copied-label survival, replay idempotency, and audit/count false-positive resistance. It explicitly
does not close the EXPIRED-route blocker. Two mechanical P3s—container-specific Docker inspection and a
non-skippable pre-kill liveness assertion—are being corrected. Its RUNNING-mutation `SESSION_BUSY` liveness
observation is part of the separately pending crash-time trusted recovery transaction.

### 5.3 Trusted controller crash-recovery authority

The authority-only recovery slice now has executable coverage for exact ACTIVE, PREPARED, DRAINING and
EXPIRED identities. A trusted controller recovery event has its own immutable `recoveryOperationId`, service
principal and trace; it can abort only the exact crash-left `RUNNING` mutation, converts its pending
Transcript rows to `ABORTED`, orphans unpublished Workspace candidates, and never changes a committed
Transcript or Workspace head. Distinct events can recover two successive PREPARED restores or DRAINING
captures on the same route, while replay of the first event cannot consume the second mutation. An old
unclaimed EXPIRED container may be claimed after a newer generation becomes ACTIVE and starts a mutation;
the gate proves the newer execution, pending Transcript and Workspace candidate remain byte-for-byte
unchanged.

Owner-run gates before review:

```text
typecheck                         PASS
turn-authority                    45/45 PASS
workspace-durability-local        56/56 PASS
git diff --check                  PASS
```

The first exact review attempt was stopped while it was still making read-only tool calls and therefore
provides no verdict:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 516958 ms (447878 ms API)
reviewer turns         = 39
total cost             = USD 6.385917
permission denials     = none
terminal reason        = aborted_streaming
verdict                = none
```

The same exact model then completed a line-bounded review:

```text
duration               = 282160 ms (280807 ms API)
reviewer turns         = 20
total cost             = USD 2.871915
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

It verified schema-v9 immutability and uniqueness, full replay identity, route/scope/batch/deployment/
generation fencing, exact mutation shape, rollback, repeated crashes on one route, committed-head
preservation and newer-generation safety. Its three P3 follow-ups are carried into the next authority
slice: persist the complete attributed recovery request before its first call, distinguish an operation-id
collision from a stale route identity, and add an explicit PREPARED-expiry/crash-left-restore gate. Physical
container/root cleanup and controller orchestration remain outside this authority-only PASS.

### 5.4 Fleet mutation-lock ABA review

The first PID/start-identity stale-file implementation passed six focused tests and the 56-test local
durability target, but owner adversarial review found an uncovered stale-recovery race. The exact requested
review configuration confirmed it:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 185619 ms (185582 ms API)
reviewer turns         = 12
total cost             = USD 1.095104
permission denials     = none
verdict                = NOT PASS
blockers               = 1 P0, 2 P2
```

The P0 interleaving is concrete: contenders A and B both classify owner S as stale; B renames S and creates
its live lock; A then renames and deletes the path now naming B's lock. Both A and B can consequently enter
the lifecycle critical section. The initialization-age heuristic has the same check/rename flaw, and the
six tests did not race two real stale-lock recoverers. The implementation is being replaced rather than
patched: a dedicated per-fleet SQLite database will hold `BEGIN IMMEDIATE` on an open connection for the
critical section, so the kernel releases the lock on process exit or SIGKILL and no PID/stale-file recovery
protocol exists. At that point the subsection remained NOT PASS pending a concurrent-process gate and exact
re-review.

The replacement then passed five owner-run focused gates: strict owner-only schema, bounded typed refusal
of a live peer, unknown-version refusal without migration, real SIGKILL release, and a barrier-driven race
between two real child processes in which exactly one acquires. The exact re-review completed with:

```text
duration               = 166626 ms (165842 ms API)
reviewer turns         = 15
total cost             = USD 1.561838
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

It confirmed the old PID/start-identity module and every stale-file production path are absent; ownership is
now the open connection's kernel-backed SQLite write lock, first-open/schema initialization is serialized in
the transaction, every failure closes the connection, and the concurrent-process gate exercises the former
ABA shape. Its three P3 hardening notes—mask extended SQLite result codes, preserve both operation and
release errors, and guard/document the invariant that production never unlinks the lock database—are
carried into the later Fleet integration review. The mutation-lock subsection is a historical PASS at its
exact pre-#45 local single-node boundary; it provides no final-target composition or Stage 04 credit.

### 5.5 Decision #36 governing-contract review

The durable-startup and authenticated-Health contract was reviewed before its executable authority and
controller implementation was accepted. The first exact review exhausted its bounded tool-call budget and
therefore supplies no verdict:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 314719 ms (314525 ms API)
reviewer turns         = 17
total cost             = USD 2.942519
permission denials     = none
terminal reason        = max_turns
verdict                = none
```

The same exact model then completed a line-bounded review of Decision #36, the corresponding authority
specification, and the governing core principles:

```text
duration               = 252011 ms (251968 ms API)
reviewer turns         = 11
total cost             = USD 1.643912
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

It verified `INTENDED → ALLOCATED → HEALTHY → ACTIVE`, stopped-container receipt before start, the
exact three-bind/loopback-port/platform-label identity, route-authenticated bounded Health plus immutable
re-inspection, durable authority-first cleanup intent, terminal cleanup, no capture after compute removal,
typed recovery conflicts, `fleet up` ensure semantics, explicit replacement, and honest `[U]` evidence
labels. Its five P3 precision follow-ups are being folded into the same governing contract: make the ensure
probe explicitly Health-before-reinspection, define how a live PREPARING batch becomes abandoned, bind and
remove a zombie controller's late create without adopting a failed route, persist the Health deadline no
later than ALLOCATED, and expose whole-batch rather than single-route activation.

After those five corrections and Boss's acceptance of mandatory caller-supplied rotate operation IDs, the
same exact model completed a second line-bounded review:

```text
duration               = 140284 ms (140255 ms API)
reviewer turns         = 9
total cost             = USD 1.244410
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
```

It confirmed all five corrections and the canonical UUID, request-before-work, running/terminal replay,
conflict and no-alias rotate contract. It raised two non-blocking P3 follow-ups: define trusted recovery for
an orphan `RUNNING` rotate executor instead of leaving it permanently in progress, and clarify that an
operation ID is never reused **for a different request**. Both are being folded into the contract before its
executable rotate slice begins.

The final governing-contract re-review examined only those two follow-ups:

```text
duration               = 96848 ms (96829 ms API)
reviewer turns         = 10
total cost             = USD 0.731966
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

It verified the database-time executor lease and epoch fence, child-authority journal before external
effects, separately attributed recovery record, recovery-of-recovery, no inference from lease expiry or a
missing receipt, complete child reconciliation before terminal freeze, original-operation replay, conflict
semantics, and all four crash families. The Decision #36 governing-contract review is therefore frozen at
zero unresolved findings; executable startup, cleanup and rotate mechanisms still require their own gates.

### 5.6 Schema-v10 findings and schema-v11 corrective authority reviews

The first exact review of the combined authority implementation exhausted its tool-call budget. It has no
verdict and supplies no acceptance evidence:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 401037 ms (399226 ms API)
reviewer turns         = 29
total cost             = USD 8.037432
permission denials     = none
terminal reason        = max_turns
verdict                = none
```

Owner adversarial review and two narrower exact reviews then found substantive gaps despite the initial
40/40 focused test result. The startup/Health/activation review completed with:

```text
duration               = 404824 ms (404764 ms API)
reviewer turns         = 18
total cost             = USD 3.054225
permission denials     = none
verdict                = NOT PASS
blockers               = 1 P1, 1 P2
```

It found that exact ALLOCATED and HEALTHY receipts were still replayed after the startup entered
`CLEANUP_REQUIRED` or `FAILED`. Its P3s also identified filtered rather than complete batch membership,
incomplete trigger protection, a fabricated `INTENDED` fallback for corrupt missing state, typed-result
drift and missing negative gates.

The cleanup/recovery review completed with:

```text
duration               = 381080 ms (377611 ms API)
reviewer turns         = 22
total cost             = USD 3.653817
permission denials     = none
verdict                = NOT PASS
blockers               = 1 P0
```

Its P0 confirmed the owner finding that mid-cleanup container binding was mislabeled as late-zombie
coverage: after terminal cleanup, a delayed `docker create` had no separate attributed
`startup_orphan_recovery` authority path. The corrective slice also covers the owner's exact-label,
durable-observation, cleanup-state, route-generation trigger, affected-row and test-false-positive findings,
plus Fable's restore-admission window, cleanup-cause, terminal-replay and typed-result P3s. This subsection
remained NOT PASS pending owner gates and exact re-reviews of the corrected implementation.

The incompatible corrective schema-v11 slice then passed owner-run focused and compile gates:

```text
control-plane-authority.test.ts   44/44 PASS
scoped TypeScript compile         PASS
authority.ts SHA256               24793cc99badf02603167b91817b9b36b62bced2a078d002ef5231cc60fade8d
authority.test.ts SHA256          1137811e5c538362993b6b5ce50cd3521d61bdd80a81e454ec623b3996712791
```

An independent owner re-review found no P0/P1/P2. Two split exact corrective reviews completed against the
same frozen authority snapshot:

```text
review                  startup / Health / activation
duration                262572 ms (261411 ms API)
reviewer turns          19
total cost              USD 3.040307
permission denials      none
verdict                 PASS
unresolved P0/P1/P2     none
P3                      2

review                  cleanup / orphan / recovery
duration                281844 ms (281399 ms API)
reviewer turns          19
total cost              USD 3.346753
permission denials      none
verdict                 PASS
unresolved P0/P1/P2     none
P3                      2
```

The startup review verified terminal receipt refusal, the exact authority-derived label set, durable
physical observations, route-generation tombstones, complete ordered activation, frozen Workspace restore
identity, deadlines, affected-row checks and restart rehydration. The cleanup review verified the separate
post-terminal orphan authority, full attribution before removal, current-compute exclusion, newer-generation
safety, typed cleanup causes, exact terminal replay, restore fencing, affected-row checks and no capture.

All four P3s were then corrected: irrelevant non-platform labels are filtered before validation; cleanup
requires an explicit current running/stopped observation or definite absence; the route-generation pre-active
state is consistently `PREPARED`; and crash-left restores use a separate attributed recovery stage before
the complete prepared-cleanup intent. A final exact closure review completed with:

```text
duration               = 140601 ms (140502 ms API)
reviewer turns         = 24
total cost             = USD 1.615255
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

This authority subsection is a historical PASS for its exact pre-#45 local SQLite bytes. It provides no
final-target composition or Stage 04 credit and does not prove Docker create/start, real authenticated Health,
controller process crash orchestration, Web binding, Firecracker, Postgres or multi-host recovery.

### 5.7 Schema-v11 authority caller migration

The shared test activation helper and five authority-only caller suites were migrated away from
caller-owned physical identity and the removed STARTED phase. An owner run with explicit ephemeral test
state passed 43/43. The first exact review exhausted its tool-call budget and has no verdict:

```text
duration               = 203192 ms (202720 ms API)
reviewer turns         = 21
total cost             = USD 3.895677
permission denials     = none
terminal reason        = max_turns
verdict                = none
```

A line-bounded review of the actual migration regions completed with:

```text
duration               = 103839 ms (103813 ms API)
reviewer turns         = 13
total cost             = USD 1.084958
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2    = none
P3                      = 2
```

It verified authority-frozen Workspace restore, stopped ALLOCATED, authenticated five-claim Health,
running/unpaused re-inspection, byte-identical receipt replay and complete ordered activation. It also
verified that replacement tests durably retire the exact old route rather than prepare over ACTIVE. Its two
P3s were corrected: a structural test now forbids production imports of the authority-only activation helper,
and the mid-model Harness test uses fully attributed public controller-crash recovery rather than raw SQL.
The owner suite then passed 44/44, and the exact P3 closure review completed with:

```text
duration               = 105857 ms (105816 ms API)
reviewer turns         = 13
total cost             = USD 0.943267
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

This caller-migration subsection is a historical PASS for its exact pre-#45 fixture/local-authority bytes.
It provides no final-target composition or Stage 04 credit and is not Docker or controller-process integration
evidence.

### 5.8 Fleet/controller integration and crash recovery

The historical schema-v11 Fleet integration implemented the normal startup order
`create → stopped inspection → ALLOCATED → start → authenticated bounded Health → running inspection →
HEALTHY → whole-batch ACTIVE`. Owner-run gates passed the full TypeScript build, the lifecycle gate, the
eight mutation-lock tests and eleven real-Docker workspace-durability tests. Repeated exact `fleet up`
preserves active identities, desired-state drift is refused without replacement, and the old implicit
second-up rotation path is no longer accepted.

The first exact Fleet integration review completed with:

```text
duration               = 531797 ms (531700 ms API)
reviewer turns         = 33
total cost             = USD 4.724639
permission denials     = none
verdict                = NOT PASS
unresolved             = 1 P1, 2 P2, 4 P3
```

It found that the static happy-path ordering was sound but the controller-process evidence was incomplete:
there were no true SIGKILL gates for `docker create` before the ALLOCATED receipt or for start before
Health; the cleanup test asserted only the terminal state rather than proving the cleanup claim was durable
before the first Docker inspect/remove; and the ensure path lacked no-mutation, post-Health tamper and
Health-before-inspect negative controls. It also found that `STARTUP_IN_PROGRESS` discarded the
database-time expiry detail, terminal orphan deletion rechecked only existence instead of the full immutable
binding, two stale `STARTED` references remained, and the down summary and container diagnostic identity
were imprecise.

An independent read-only owner audit also returned NOT PASS. It identified additional recovery blockers:
restore failure could delete a generation Workspace before recording cleanup authority; a missing compute
instance before CAPTURED could leave a scope permanently DRAINING; an orphan recovery crash after physical
removal but before its terminal receipt could leave the record permanently BOUND; the crash-left restore
intent did not yet carry the complete accepted attribution; and the network-isolation gate still looked up
the removed stable container name. It confirmed that explicit durable `fleet rotate --operation-id
<canonical-lowercase-UUID>` remains unimplemented and that the current rotation/ABA evidence text therefore
overstates what is tested.

This subsection remains NOT PASS. Closure requires correcting those paths, adding the real controller
SIGKILL and ordering/negative gates, rerunning the owner aggregate tests, and obtaining an exact corrective
Fable PASS. Durable explicit rotation is tracked as the next separate authority slice and cannot be replaced
by restoring implicit rotation to `fleet up`.

The controller corrections subsequently added the real SIGKILL windows and authority-before-effect checks,
and the owner aggregate gates listed in section 1 passed in the dated 2026-08-06 pre-#45 snapshot. An exact
read-only authority re-review of that then-current correction completed with:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 427983 ms (426720 ms API)
reviewer turns         = 29
total cost             = USD 5.181076
permission denials     = none
verdict                = NOT PASS
unresolved             = 3 P2, 2 P3
```

The three P2 findings were missing negative evidence for compute loss during a `RUNNING` capture, hard-loss
operation-ID uniqueness across two retirements, and raw-SQL immutability of the loss receipt. The two P3
findings were untested mid-hydration preservation and a parent `RETIRED` scope that could still accept a
child retirement update, including an offline-forged update. The corrected snapshot now has executable
controls for all five findings: the busy capture leaves authority unchanged, hard-loss IDs are globally
unique, a trigger rejects receipt mutation, deterministic accounted staging survives a real partial hydrate
failure until durable cleanup, and retired-parent child updates are rejected. The owner aggregate gates were
rerun after those corrections and were green in that dated pre-#45 snapshot. They do not remain a current
aggregate claim: section 1 records the 2026-08-10 `turn-authority` rerun as 2/64.

This is correction evidence, not a replacement verdict. The corrected authority snapshot has not yet
received its exact Fable re-review, and the final integrated Stage 04 review remains pending; this subsection
therefore remains `NOT PASS`.

### 5.9 Web-to-sandbox route binding

The Web integration was migrated to exact schema-v11 authority. Before any sandbox RPC it now requires an
exact current ACTIVE+HEALTHY Route, performs bounded token-authenticated Health with all five claims, checks
the immutable Docker id/name/image/canonical labels/three binds/one loopback port, and performs a second
current-Route CAS. Model/tool replacement remains refused until a durable abort, TURN and ADMIN admissions
are fenced again after an authorization wait crosses shutdown, and the SIGTERM/SIGKILL gates preserve the
authority-first no-live-residue contract.

Owner evidence passed the full TypeScript build, 10/10 local Web tests, 6/6 focused binding/workspace tests,
60/60 local workspace-durability tests and 4/4 real-Docker daemon tests. An independent adversarial review
found no remaining P0-P3. The exact final review completed with:

```text
duration               = 433140 ms (430123 ms API)
reviewer turns         = 41
total cost             = USD 10.842422
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

It verified both CAS points, bounded five-claim Health, complete physical binding and negative controls,
the distinction between Web liveness and the startup Health receipt, durable-abort replacement refusal,
post-authorization shutdown fencing, and both signal paths. This subsection is a historical PASS for the
exact pre-#45 local SQLite, Docker-validation and faux-provider bytes. It provides zero final-target
composition or Stage 04 credit and is not Firecracker, Postgres, cross-host, credential-projection or
production-controller evidence.

### 5.10 Durable explicit rotation design

`[R]` This subsection records the design and evidence as they stood before Decision #45. The accepted
complete configuration key `C`, removal of persisted `config_revision`, canonical-binding/member-projection
split, service/assertion/event parents, route-owner totality, and recovery-first FAILED transaction change the
final route/rotate interfaces and digest domains. Every count and verdict below is historical and provides
zero final-target route/rotate implementation or Stage 04 credit.

The executable `fleet rotate --operation-id <canonical-lowercase-UUID>` slice is still unimplemented. Its
expanded schema/claim/recovery design received an exact read-only review with:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 611499 ms (609852 ms API)
reviewer turns         = 9
total cost             = USD 4.692641
permission denials     = none
verdict                = NOT PASS
unresolved             = 1 P2, 4 P3
```

The P2 found a contradictory non-rotate claim-release path that could permanently wedge a scope. The four
P3s found that the pure loader allowlist omitted the global deployment epoch, the `UP`/`DOWN` claim-to-child
schema was incomplete, Turn admission was closed while Admin admission could still starve the claim, and a
preflight requirement demanded a 20 GiB probe before the first durable child record could exist. Corrections
are being made in the governing design; a subsequent independent owner audit also found that the legal
claim/recovery state matrices and the exact scope/kind/ordinal linkage to one unified child ledger still
needed executable schema enforcement.

Neither the design correction nor the future implementation has an exact corrective PASS. Durable explicit
rotation therefore remains an open Stage 04 gate and cannot be inferred from the green ensure, crash-matrix,
or full-fleet local gates.

The expanded correction was then reviewed in three further exact passes. The first found three P2 and two
P3 issues: terminal parents could still accept late child/Admin rows; one-sided claim/operation deadline
renewal could strand recovery; the deployment epoch could be rolled back; terminal JSON could contradict
the operation row; and one cleanup table name was inconsistent. The design now requires parent-`RUNNING`
insert guards, reciprocal deferred composite lease foreign keys, an attributed exact-`+1` deployment-epoch
CAS, closed terminal JSON identity/shape, and the physical
`prepared_route_startup_cleanup_operations` / `prepared_route_startup_cleanup_routes` names.

The second pass found one P2: SQLite replacement statements can suppress retained-row delete triggers while
`recursive_triggers` remains at its default off value. The connection contract now requires every schema-v12
authority role to set and read back both `foreign_keys=1` and `recursive_triggers=1` before any schema read,
query or write, followed by role-correct `query_only`; its gates cover `REPLACE`, `INSERT OR REPLACE`, real
UPSERT and a red/green control. The third pass found one current-evidence P2 and two design-gate P3s: the
schema-v11 common writer had not yet enabled recursive triggers, the ledger count blurred eleven kind/table
shapes into ten physical tables, and `UPDATE OR REPLACE` was absent. All three were corrected. In particular,
the current common authority writer now asserts and reads back `foreign_keys=1`, `recursive_triggers=1` and
`query_only=0` before schema or authority access. Its executable negative gate uses that real writer and
attacks retained referenced and proven-unreferenced rows with `REPLACE`, `INSERT OR REPLACE` and
`UPDATE OR REPLACE`, then proves exact row preservation and an empty `foreign_key_check`.

That schema-v11 evidence is deliberately scoped to the platform authority connection contract and its
owner-only database boundary. It is not a claim that an arbitrary file-owner process which deliberately
opens SQLite with `recursive_triggers=OFF` cannot bypass a delete trigger. The role-aware live-WAL,
query-only, backup and staged-restore openers remain schema-v12 implementation work.

Owner-run evidence for this correction was:

```text
typecheck                              PASS
platform-registry                     54/54 PASS
turn-authority                        62/62 PASS
control-plane-authority.test.ts       49/49 PASS
deployment-binding-v3.test.ts         18/18 PASS
```

The final exact design/evidence re-review used the requested read-only configuration against the frozen
documents and corrected writer/test snapshot:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 380221 ms (379288 ms API)
reviewer turns         = 42
total cost             = USD 5.504979
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

It verified all six connection roles, the replacement bypass controls, eleven kind/table shapes over ten
physical child tables with separate Workspace `CAPTURE` and `RESTORE` evidence, reciprocal rotate-claim
lease identity, terminal-parent guards, epoch anti-rollback, terminal JSON identity, and cleanup table names.
It explicitly concluded, for those pre-#45 bytes, that schema v12 and durable rotation could be implemented
without changing that frozen design. Decision #45 supersedes that conclusion for the final target. Durable
explicit rotation remains unimplemented, its final DDL and gates must be rebuilt and reviewed, and Stage 04
remains `NOT PASS`.

### 5.11 Deployment binding v3 codec and immutable file

`[R]` Decision #45 changes the canonical binding payload and content identities by removing persisted
`config_revision`, carrying complete configuration key `C`, and making normalized members a reconstructed,
byte-compared projection of the retained canonical bytes. The 18/18 suite, reviewed v3 bytes, and existing
canonical/golden values below remain historical evidence only and provide zero final-target binding, route/
rotate, or Stage 04 credit. There is no compatibility reader, dual write, or migration credit.

The standalone v3 codec and immutable owner-only file protocol passed 18 focused tests and the full
TypeScript build. The slice covers strict canonical payload/envelope bytes, both content identities, closed
aggregate Agent/Session/asset invariants, pre-copy and pre-parse size bounds, Proxy/typed-array traps,
no-replace concurrent installation, typed non-regular-file refusal, and cleanup after an injected first-write
failure. Database publication and the schema-v12 active pointer are deliberately not part of this slice.

Its exact implementation review completed with:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 361190 ms (359900 ms API)
reviewer turns         = 10
total cost             = USD 2.804145
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

The reviewer verified canonical UTF-8/JSON and digest domains, primitive-only digest conversion, bounded copy
before parse, untrappable `Buffer`/plain-`Uint8Array` handling, composite Agent and Session identity, exact
ordered product membership, no-symlink owner/mode checks, nonblocking FIFO refusal, file/directory fsync
ordering, inode-preserving no-replace publication, exact concurrent reuse and failure cleanup. The managed
macOS sandbox refused Unix-socket creation with `EPERM`; the test reports that diagnostic rather than claiming
the socket branch ran. The executed FIFO gate covers the same non-regular-file branch and the only blocking
open hazard, so the reviewer treated a later Linux socket run as confirmatory rather than blocking.

This subsection was PASS for its recorded pre-#45 bytes; those bytes may not be integrated unchanged into the
final target. The replacement codec/goldens, retained database binding row, projection seal, publication
epoch, active pointer, provision integration and rotate loading all remain open implementation slices.

### 5.12 Schema-v12 SQLite roles and isolated binding/restore authority

`[R]` Decision #45 does not revoke the generic SQLite connection-role invariant, but it supersedes this
subsection's binding/restore object shape and affected route/rotate composition. Role evidence below remains
scoped to the exact historical role bytes; binding/restore counts provide zero final-target authority credit.

At that historical review point, two independently runnable foundations passed their focused gates without changing the live schema-v11
authority. The first adds explicit migration, writer, live-WAL reader, query-only reader, online-backup source
and staged-restore SQLite roles. Every role establishes and reads back `foreign_keys=1` and
`recursive_triggers=1` before authority work, then verifies role-correct `query_only`. Existing-only roles do
not create, chmod or change journal mode; live readers observe uncheckpointed WAL commits. Creating roles
secure the parent/file, reject user-controlled ancestor symlinks before creating a missing path, and reject
database hardlinks. A root-owned, root-directory, non-group/world-writable root-level system alias such as
macOS `/var -> /private/var` is inside the declared startup trust boundary. The owner-only parent and same-uid
model still does not claim to defeat a malicious same-uid A-to-B-to-A rename while `DatabaseSync` exposes no
opened file descriptor.

The second foundation installs only the exact schema-v12 deployment-binding/offline-restore fragment around
an exact `platform_authority_state` parent definition. The parent comparison is full normalized-DDL equality,
so CHECK text hidden in comments, missing columns, non-STRICT tables and deferred-FK variants fail closed.
The gates cover exact binding publication epochs, pointer/counter monotonicity, retained immutable binding and
restore rows, epoch `+1` CAS, every replacement spelling, both mandatory `recursive_triggers=OFF` sacrificial
red controls, incompatible/query-only parents, savepoint rollback inside an outer transaction, and unexpected
owned objects. This remains an isolated fragment: it is not the full claim graph, a publication API or a live
schema-version switch.

Owner evidence on the final reviewed bytes was:

```text
typecheck                                           PASS
sqlite-control-plane-roles.test.ts                  6/6 PASS
control-plane-authority.test.ts (v11 regression)   49/49 PASS
deployment-binding-authority-schema-v12.test.ts    12/12 PASS
whitespace checks                                   PASS
```

The exact final implementation review bound itself to these SHA-256 values:

```text
sqlite-control-plane.ts                         f8baaabc527566dd5a22346802d33423c306c75c84d590b288808d2220c8d58e
sqlite-control-plane-roles.test.ts              957f933e80eb469d974abd36882098f376e592c6196e59776cae5db686bd7ab8
deployment-binding-authority-schema-v12.ts      d1a9beb7b40c281cbffcc4356cc051c2ed7b18441e36659aa9f8ed149194e27c
deployment-binding-authority-schema-v12.test.ts 269fa4934e91216da26a5711b88cfa8884a100d54c9fe9c8440e80d8dd087ca3
```

It completed with:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 475015 ms (474069 ms API)
reviewer turns         = 27
total cost             = USD 4.408096
permission denials     = none
verdict                = PASS for both slices
unresolved P0/P1/P2/P3 = none
```

The reviewer independently checked the role ordering, native/read-only plus query-only behavior, WAL and
staged-restore non-mutation, pre-create path rejection, the stated TOCTOU boundary, exact parent DDL, both
replacement red controls, pointer/counter and restore-epoch attack matrices, rollback behavior and complete
owned-object assertion. The connection-role mechanisms remain reusable only after the final #45 schema is
re-asserted; the pre-#45 binding/restore fragment itself is historical and cannot make durable explicit
rotation usable.

### 5.13 Schema-v12 deployment-binding publication authority

`[R]` This facade publishes the superseded pre-#45 binding-v3 shape. Decision #45 changes its canonical bytes,
identity/digest domains, complete configuration key, member projection, parent keys and reopen comparison.
The results below are historical and provide zero final-target binding/publication/route/rotate credit.

The isolated database publication facade now parses exact v3 envelope bytes, revalidates every current
Registry product fact under `BEGIN IMMEDIATE`, and publishes one retained binding row through the
schema-owned pointer/epoch CAS. Exact active retry keeps the first attribution, an inactive retained binding
cannot be reactivated, a stale observed pointer leaves no row or counter gap, and rollback failure permanently
poisons the facade. Registry revalidation covers canonical Tool and Skill content ordering rather than only
aggregate digests. The authority neither installs nor repairs files and is not wired into the live v11 fleet.

Owner evidence on the final reviewed bytes was:

```text
typecheck                                             PASS
deployment-binding authority/schema/v3 tests         55/55 PASS
```

The exact corrective review bound itself to:

```text
deployment-binding-authority-v12.ts       7bf8325ccdcc3bf138517aaa318619987fb6d3332c21c290c4d93aa09f367afa
deployment-binding-authority-v12.test.ts  af793868e4bf967307ca7f30e7fb864e900d1b642adb426fdb8cf3bb9e8f4800
```

It completed with:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 298434 ms (296653 ms API)
reviewer turns         = 18
total cost             = USD 3.614899
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

The corrective pass verified that native SQLite assertion failures are `UNAVAILABLE` while plain structural
mismatches remain `UNSUPPORTED_SCHEMA`, without parsing assertion messages. It also verified a real stored
pointer-triple corruption whose digest is well formed but disagrees with the binding-id suffix, separate from
the publication-counter corruption control. The earlier internal evidence gap and the exact review's earlier
error-classification P3 were closed for those bytes. This subsection is a historical PASS only for the
superseded isolated publication facade; it is not final provision, loader, fleet or rotate integration
evidence.

### 5.14 Schema-v12 scope-command structural fragment

`[R]` The generic NULL-totality and retention attacks remain useful mechanisms, but Decision #45 changes the
configuration, binding, mutation, route-owner and FAILED-recovery interfaces consumed by this fragment. Its
counts are historical and provide zero final-target scope/route/rotate composition credit.

The isolated scope-command fragment now structurally represents the five accepted UP, DOWN and ROTATE claim
shapes, their common lifecycle-child namespace, declared deferred parent/child links, one RUNNING claim per
scope, retained identity, and release freezing. Every nullable discriminator is NULL-closed. ROTATE ownership
is exactly all-null or all-non-null across all thirteen columns; ordinary claims reject every singly populated
ownership column. Claims must be inserted RUNNING, database deadlines are nonnegative, and release time
cannot precede creation time. The literal SQL and decision text were corrected with the implementation.

Owner evidence on the final reviewed bytes was:

```text
typecheck                                             PASS
scope-command-authority-schema-v12.test.ts            15/15 PASS
```

The exact corrective review bound itself to:

```text
scope-command-authority-schema-v12.ts       8686f021469aba5b71c9844281759ed20d8f35d86d8c1721ee37a17c2ec20be9
scope-command-authority-schema-v12.test.ts  8c7dcbb0fa4e4e37cebf876b02b6562b71e42855d05a4835a8287bb6a964ec42
route-turn-authority.md                     935bc440e4c1def045947eba52a8102360e2d6828bd4397b077a36464271114e
decisions.md                                17bf7ae6248da2e21c70e5a374b1c730911f1d7dd4f344cb976cfbc3d6e1936d
```

It completed with:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 285876 ms (285011 ms API)
reviewer turns         = 16
total cost             = USD 3.787195
permission denials     = none
verdict                = PASS
unresolved P0/P1/P2/P3 = none
```

The previous exact review had found a real SQLite `CHECK(NULL)` plus MATCH-SIMPLE FK bypass, missing NULL
controls, born-RELEASED insertion and inconsistent time bounds. The correction adds executable controls for
all five shapes, both directions of the thirteen-column ownership matrix, insertion state and time ordering.
This subsection remains a historical structural-fragment PASS only. Final-#45 claim recovery, mutation-
admission guards, full rotate parent/child authority, concrete child ownership and live v12 integration are
still unimplemented.

### 5.15 Historical pre-#45 rotate structural-slice design

`[R]` “Frozen” in this subsection describes the former review point, not the current target. Decision #45
supersedes the affected configuration/binding/route/recovery interfaces and digest inputs. The design review
below supplies zero final-target rotate implementation or Stage 04 credit.

At that pre-#45 review point, the isolated rotate schema design was frozen for implementation. It owned exactly five tables, one view,
and 42 triggers. Recovery structure is part of the slice even though the recovery command and controller are
not. The eight shared concrete-child tables remain caller-owned final-v12 tables; the slice exact-asserts
their complete thirteen-column ownership fragment and installs sixteen literally named NULL-safe
immutability/conditional-retention triggers. The claim table has its complete self-mirroring ownership tuple,
preflight binding identity is tied to the immutable parent operation, Workspace capture and restore are
independent branches, and every lease verifier is an exact 32-byte BLOB.

The frozen documents and hashes were:

```text
route-turn-authority.md  25ab9b94456e47ec5a944fce4f2dcc8cbeb47ea3b376116f91941f39234a7538
decisions.md             e5080d591e3de37d698bb59e462a0072bdab10201f518f4c8e05749da4020137
```

The final requested read-only review completed with:

```text
model                  = claude-fable-5
effort                 = high
tools                  = Read, Grep, Glob only
duration               = 261328 ms (259031 ms API)
reviewer turns         = 24
total cost             = USD 6.046731
permission denials     = none
verdict                = GO for isolated structural-slice implementation
unresolved P0/P1/P2/P3 = none
```

An independent local adversarial review also returned `P0=0 P1=0 P2=0 P3=0` for those bytes. Both reviews
excluded live usability and schema-v12 publication, and Decision #45 now makes the result historical. Final
migration-free reprovision DDL, exact schema assertions, executable failure gates, controller/CLI recovery,
persistence and live fleet wiring remain required evidence.

### 5.16 Composed schema-v12 structural implementation and corrective close-out

`[R]` This composed implementation predates Decision #45. Its connection/lexer mechanisms remain historical
input, but its binding, scope, rotate, recovery and mutation-linked object bytes are not the final target.
All affected counts and PASS verdicts below provide zero final-target route/rotate implementation or Stage 04
credit and must be rerun against checked-in final DDL.

The frozen binding, scope-command and rotate designs now have one composed, independently runnable SQLite
structural implementation. It adds a shared narrow schema-SQL lexer, exact object assertions, a strict
product/O12 execution seam, standalone-versus-rotate scope composition, five rotate-owned tables, one
rotate-owned view, 42 rotate triggers and the frozen shared reverse guard. The implementation closes owned
auxiliary objects case-insensitively in both `main` and `temp`, including arbitrary-name `INSTEAD OF`
triggers attached to the owned view. It does not write a schema-v12 migration marker.

Owner evidence on the final bytes was:

```text
focused schema/lexer suite                 97/97 PASS
  sqlite-schema-sql.test.ts                 8/8 PASS
  sqlite-control-plane-roles.test.ts       11/11 PASS
  deployment-binding schema tests         16/16 PASS
  scope-command schema tests              22/22 PASS
  rotate schema tests                     40/40 PASS
typecheck                                      PASS
git diff --check                               PASS
turn-authority                             62/62 PASS
platform-registry                          54/54 PASS
workspace-durability-local (host)          62/62 PASS
```

The final exact implementation hashes were:

```text
sqlite-schema-sql.ts                              e8793c4a7aa0eb2f01794a3b4a7ec09cefe9ff6799fb3d87b7198abbf337c8aa
sqlite-schema-sql.test.ts                         0533f17c983e369e08690dea3bd3286b6deb41938779467ade245dfe613b9d48
platform/sqlite-control-plane.ts                  e41de8781cb22d967efb23617fdc18cb2d61bbc7f14594079d4c63b87dcef4e5
platform/sqlite-control-plane-roles.test.ts       e590402a800101785bbedc26d77f657a99957c8cc9a5a2cdd4695d953bf730c6
deployment-binding-authority-schema-v12.ts        2e0847f892209b4ebf36620c7dcb50fd11a3bb43546943c57d14bc646748a923
deployment-binding-authority-schema-v12.test.ts   114c2ffb04955e1b17f8a84e32e3a6814d4a8b58a2375e5bc44df09ecea179f5
scope-command-authority-schema-v12.ts             ef4423f4a3b7a4e79a72d6c0b0a3a34050a04e0c5dcbfe28f2978cee5969da49
scope-command-authority-schema-v12.test.ts        5d7ed436c33a2dbf784aa17112355c517d83a794873670c15062ddc21a543825
scope-command-rotate-composition-schema-v12.ts    faedee1f04e943d8f4f9e4a025b792f640e8332d42fcb3aba402c53e4c9caa3d
rotate-authority-schema-v12.ts                    d82e1dee2359fa1cdbc8ce0f56fce3737bdcbefd90d3f8179f0244668bda4fcf
rotate-authority-schema-v12.test.ts               6440cb027455fa58766ae26400671bb5b2f1b922cab2faf0cf5cd04437220dd6
```

The corrective review sequence was deliberately retained rather than collapsing failed reviews into the
final PASS:

| Review | Result | Findings | API duration | Turns | Cost | Denials |
|---|---|---|---:|---:|---:|---:|
| Initial composed-slice correction | FAIL | P0=0, P1=0, P2=1, P3=5 | 694323 ms | 36 | USD 14.04943 | 0 |
| Lexer/platform/view correction | FAIL | P0=0, P1=0, P2=0, P3=3 | 762427 ms | 39 | USD 11.87477 | 0 |
| Full candidate review | FAIL | P0=0, P1=1, P2=0, P3=0 | 739860 ms | 41 | USD 9.416032 | 0 |
| Final corrective review | **PASS** | **P0=0, P1=0, P2=0, P3=0** | 382944 ms | 45 | USD 8.497947 | 0 |

The corrections include exact owned-object closure, executable literal/comment/quoted-identifier controls,
bounded restore paths and rotate requests, one shared SQL compactor, LF-only line-comment handling, token
fusion and composite-operator controls, SQLite BOM/VT precision, preservation of non-SQLite whitespace,
case-insensitive TEMP and persistent-trigger closure, exact `platform_session_execution` DDL, a real bare-CR
red control, and arbitrary-name/case-varied view triggers. Independent local reviews of the final lexer and
owned-auxiliary closure also returned `P0=0 P1=0 P2=0 P3=0`.

The final Fable review explicitly limited this PASS to the then-current isolated structural bytes. Decision
#45 makes the affected object bytes historical. Full final-#45 publication, the recovery-owner slice,
mutation-admission guards, begin/inspect/renew/finish/recover APIs,
inspect-first rotate/recovery controller and CLI, live state-root/fleet wiring, offline restore repair,
Firecracker and release-scale evidence remain open. This review also found an analogous, out-of-scope
case-varied persistent-trigger gap in the live schema-v11 Registry assertion (`platform/registry.ts`). That
Registry defect was subsequently corrected with persistent and TEMP red controls, complete assertion error
classification, a historical focused 57/57 Registry gate, and an exact Fable 5/high PASS with
P0=P1=P2=P3=0; the evidence is in section 7 of the Stage 02 review record. That result closed the named defect
for those reviewed bytes only. The unqualified current `platform-registry` aggregate is red under existing-
only opener enforcement, so 57/57 is neither a current aggregate nor Stage 04 completion credit.

### 5.17 Corrected schema-v11 ordering and recovery evidence gates

`[R]` This entire subsection is historical pre-#45 evidence for the 2026-08-06 reviewed bytes. Its 64/64
aggregate below must be read with section 1's 2026-08-10 current-tree rerun: 2/64 passed and 62 fixtures failed
before authority assertions. Decision #45 also supersedes the affected parent/composition interfaces, so no
result in this subsection supplies final-target or current Stage 04 credit.

The three remaining evidence gaps in the live schema-v11 authority suite are now executable rather than
descriptive. A route-less `WORKSPACE_RESTORE` or `WORKSPACE_UPLOAD` Admin mutation holds Session authority
while a separate OS process attempts preparation; the attempt returns exact `SESSION_BUSY`, and a canonical
snapshot of the complete main schema, every table cell including BLOB bytes, `application_id`, and
`user_version` remains identical. After the Admin mutation becomes terminal, each case completes exact
restore, `ALLOCATED`, authenticated `HEALTHY`, and activation.

The former sequential finish/drain check is replaced by a two-stage IPC writer barrier. Both child processes
initialize independently and announce that their authority calls are in flight while the parent still holds
`BEGIN IMMEDIATE`; one commit releases both. Only the two legal database serializations are admitted, and
both finish and abort variants continue through old-first drain and replacement. A separate gate commits
Transcript and Workspace together, then proves their exact retained state survives restore and activation of
the next generation.

Historical owner-run evidence on the 2026-08-06 reviewed bytes was:

```text
focused control-plane-authority tests                 51/51 PASS
turn-authority aggregate                              64/64 PASS
two-stage IPC race repeated                           20/20 PASS
route-less and simultaneous-finish gates repeated     10/10 each PASS
typecheck                                                    PASS
git diff --check                                             PASS
```

The reviewed hashes are:

```text
control-plane-authority.test.ts             a5d6a2e6be6a4fb3da0d68fea8e7f883cd433a8e6fbb2c21b2b37412e65d3834
control-plane-authority-ordering-child.ts   348394ed6afe87242608c51dce3135110ad43d17ea84d02e1cf56c08f11ad979
```

The Herdr-launched read-only `claude-fable-5` / `high` review returned:

```text
verdict                PASS
unresolved P0/P1/P2/P3 0/0/0/0
```

An earlier independent review found that the first one-stage barrier did not prove both calls were
simultaneously waiting at the writer boundary. The corrected two-stage protocol registers result listeners
before release, requires both `calling` receipts, positively asserts the parent write transaction is still
held, and only then commits. That P2 is closed. This evidence repairs the claimed v11 test surface; it does
not implement durable rotate or publish schema v12.

### 5.18 Schema-v12 scope-claim-recovery structural slice

`[R]` This is a pre-Decision-#45 recovery-owner fragment. Decision #45 replaces the final FAILED-recovery
admission order with PSE/Scope CAS, recovery parent, route child, binding-last batch seal, startup, Admin,
Workspace and COMMIT; it also requires the recovery birth guard to see the named Admin absent and closes the
new parent selectors. The counts below are historical and provide zero final-target recovery/route/rotate or
Stage 04 credit.

The recovery-owner structural slice now installs strictly after the exact rotate composition. It owns exactly
one retained `fleet_scope_claim_recovery` table and eight triggers in the frozen order: snapshot, initial
state, resume CAS, release CAS, transition, retention, owner reverse guard, and release reverse guard. It uses
a savepoint, exact object and FK comparison, fixed `standalone | rotate | full` scope composition, fixed
`rotate | full` rotate composition, and publishes no migration marker, API, command, or controller claim.

The corrective implementation added explicit `main` qualification to every parent column/index/FK PRAGMA
and requires the `STRICT` row itself to have `schema = 'main'`; an attached same-name STRICT table can no
longer bless a non-STRICT main authority parent. The gates compare the exported 1+8 order without sorting,
exercise a full 144-case initial action/state/outcome/owner/lease/completion matrix with exactly two legal
birth shapes, cover both legal terminal RESUME transitions and all four UP/DOWN claim shapes, and prove
scope drift, lifecycle-child, and claim-owned-Admin no-effect-release blockers. Current-snapshot
`REPLACE`/`INSERT OR REPLACE` reaches the retention trigger, while `UPDATE OR REPLACE` and real UPSERT hit
the immutable transition guard; equivalent child-ref controls are present.

Owner-run evidence on the final reviewed bytes is:

```text
deployment + scope + rotate schema tests              94/94 PASS
full schema/lexer/role focused aggregate             113/113 PASS
  sqlite-schema-sql                                     8/8 PASS
  sqlite-control-plane roles                           11/11 PASS
  deployment-binding schema                           16/16 PASS
  scope-command schema                                 23/23 PASS
  rotate + scope-recovery schema                       55/55 PASS
typecheck                                                    PASS
git diff --check                                             PASS
```

The exact final hashes are:

```text
scope-claim-recovery-authority-schema-v12.ts   046872d9c890967afe48760c36394c0b9188792138eeacbfbd36474ed94b5466
scope-command-authority-schema-v12.ts          c64437c90d3bce1947401bffcd253ceebf6eb891e018979b81bf33c0c3ccea44
scope-command-rotate-composition-schema-v12.ts 20c8109da98f21d6f882566a518856bf1280d2b9cccb017c408eeae120b50be9
rotate-authority-schema-v12.ts                 9da8ebf6c84d0e4d9beae31fe24427faeecd25f7b95168420ef920cb0e6dfd19
scope-command-authority-schema-v12.test.ts     e6496081f4aa3036b1919272da0b05e76ffe14f9b7826d03e6cb3ca7f0329247
rotate-authority-schema-v12.test.ts            824f18e56819c3996b84217bb779dc53f700f9270d64711785ef9422cc985733
route-turn-authority.md                        4f6c5973cee47db79802e10ceb1def6be9a00e8724dba7df9d0b9e7275b33c69
decisions.md                                   14b280244699b5f0c4e51dcd2d54f6c3796af0ba003d3b106e32a7e4a55b2265
```

The first Fable implementation review returned Slice A PASS with one P3 evidence-form gap and Slice B PASS.
An independent adversarial pass additionally found the attached-schema STRICT substitution, incomplete
matrix/replacement evidence, and a sorted order assertion. After correction, the Herdr-launched exact
read-only `claude-fable-5` / `high` re-review returned:

```text
scope-claim recovery verdict  PASS
v11 evidence-gate verdict     PASS
unresolved P0/P1/P2/P3        0/0/0/0 for each slice
```

This was a non-publishable structural PASS for the recorded bytes. Its isolated `mutations` table is
fixture-only and is not the Decision-#45 mutation root; the final caller-owned mutation fragment, exact
lifecycle-child/Session binding, final recovery graph, global manifest, publisher and marker remain later
authority. No recovery application method or executable handle is created here.

### 5.19 Historical predecessor mutation-link closure and SQLite connection invariant

`[R]` Decision #45 reclassifies this whole predecessor slice, in addition to the Decisions #43–#44
supersession below. Every count and verdict in this subsection is historical for its exact bytes and supplies
zero final mutation-root/link, parent-graph, route/rotate, or Stage 04 credit.

At that review point, the predecessor mutation-link fragment exact-asserted its then-target contiguous mutation authority columns and `CHECK`,
the immediate lifecycle-child/Session/route foreign keys, the exact BINARY parent key sets, and the
caller-owned one-RUNNING index. It installs exactly six triggers, in frozen order: claim-owned birth,
claim-parent immutability, conditional retention, claim-owned terminal-status immutability, authority-identity
immutability, and phase monotonicity. Decisions #43–#44 later superseded its physical key, phase, and sixth
trigger, so this paragraph is historical rather than a current final-v12 contract. It still creates no table,
API, publisher, or schema marker.

The sixth trigger closes a concrete resurrection attack. A claim-owned row may move from `RUNNING` to exactly
one of `COMMITTED`, `ABORTED`, or `EXPIRED`, and a same-value write is harmless. Once terminal, raw UPDATE,
`UPDATE OR REPLACE`, and conflict-update UPSERT cannot return it to `RUNNING` or select another terminal
state. The guard reads `OLD.scope_claim_id` and uses explicit BINARY status comparisons, so clearing the
incoming claim tuple or supplying an ordinary TURN as the UPSERT insert half cannot bypass it. Ordinary
null-claim mutations remain outside this claim-specific status rule.

The behavioral controls include all three terminal states, terminal-to-terminal rewrites, ordinary-incoming
UPSERT and replacement forms, exact before/after snapshots, and a sacrificial attack. In that attack the
Session `row_version` first advances, the terminal trigger is dropped, and an ordinary-incoming UPSERT really
resurrects the retained claim-linked row as `RUNNING` while its frozen `expected_row_version` remains stale.
This proves the trigger is a load-bearing birth-snapshot fence rather than an error-message assertion.

Two adjacent collation gaps were corrected in the same closure pass. Parent-key assertions now enumerate
every non-partial UNIQUE candidate over the same column set in any index order and reject the graph if any
candidate uses non-BINARY collation; finding one extra BINARY index can no longer wash a NOCASE parent key.
Scope, rotate, recovery, and mutation authority comparisons that cross caller-owned TEXT use explicit BINARY,
with executable lowercase-state and case-alias red controls.

Every SQLite authority role now establishes and reads back this four-pragma structural contract before any
schema inspection or use:

```text
foreign_keys            = ON
recursive_triggers      = ON
ignore_check_constraints = OFF
defer_foreign_keys      = OFF
```

Read-only roles set and verify `query_only = ON` only after those four checks; writer roles verify it remains
off. A bare SQLite red control proves that `defer_foreign_keys = ON` postpones an otherwise immediate FK until
COMMIT, that `foreign_key_check` sees the pending orphan, COMMIT fails, and rollback leaves no residue.
Failure to open a non-WAL database through a reader role preserves journal mode, user version, rows, and the
absence of WAL artifacts.

Historical owner evidence on that predecessor slice's final recorded bytes was:

```text
mutation-link focused suite                              41/41 PASS
SQLite control-plane role suite                          12/12 PASS
schema/role/binding/scope/rotate/recovery/mutation      157/157 PASS
typecheck                                                      PASS
git diff --check                                               PASS
```

`[R]` Decisions #43–#44 subsequently superseded that mutation-link slice's `turn_id` physical primary key,
`DRAINING` mutation phase, and `mutations_phase_monotonic`. Decision #45 also supersedes the remaining
service/config/assertion/event/recovery parent interfaces and affected route/rotate composition. The 41/41
and 157/157 historical results provide zero evidence for the final mutation root/link or route/rotate target
and do not count toward current Stage 04 closure.

The exact hashes are:

```text
mutation-link-authority-schema-v12.ts             500ec5c61287448ca19f393ad3ff0b2a17ffd244e6f5ea95c589ca374a95d8a5
mutation-link-authority-schema-v12.test.ts        3cd2260cad0f5cc3058bd9a70f90aa15c1d517512f8a914c9279b71999f5f4af
platform/sqlite-control-plane.ts                  a04504eb7927f69beb17b5f86a51eba19d4819e2d70b4358cd8054bdc844e628
platform/sqlite-control-plane-roles.test.ts       31eeb55751e9d0ea597c6481d21a008e1d03b1c1364ad37ee51d4e59ecda0131
scope-command-authority-schema-v12.ts             80a718ba1a1bd7b113b25969d9a531f6a665fb6a26efd187d69fcc4cdb536b4a
scope-command-authority-schema-v12.test.ts        c9aec6e9dffe1d5901e7ba654937caec18e30eceb98f9832db9040e6b8a4a9e3
rotate-authority-schema-v12.ts                    51867d4322e53944b9867de1c01c0cb96648bb31f5bbd5658eafe0d0039c46e7
rotate-authority-schema-v12.test.ts               fcea9a11746f69f9c8fe2df31e1b813a7a4b8e8f600428a3993bb5608387aa8b
route-turn-authority.md                           f09d486cc84f5db8e22a5725e7db34b24cb6898b74fc52bb6dd9828809ceea4d
decisions.md                                      ec2dd8b65b105962d9d29a18a27b4397dc4de2e6965cbcdf1fd46809ec21369c
```

The initial mutation-link review returned `FAIL` with `P0/P1/P2/P3 = 0/1/1/1`. The BINARY parent-key and
caller-owned-comparison corrections then received exact PASS verdicts. The SQLite connection-role review
returned `PASS, 0/0/0/0`. Finally, the Herdr-launched Fable 5/high corrective review of the terminal-status
trigger returned `PASS, 0/0/0/0`; after the ordinary-incoming UPSERT and stale-row-version attack evidence
was strengthened, a second read-only final-byte review again returned:

```text
FINAL F-M1 VERDICT       PASS
residual P0/P1/P2/P3     0/0/0/0
```

This historically closed the isolated predecessor mutation-link and connection-invariant slices only. The
connection invariant remains required, but Decision #45 requires a new mutation root/link and parent graph.
A fresh-v12 publisher, final caller-owned Session/mutation tables, Registry/application cutover, purpose-
specific lifecycle APIs, controller/CLI, and the schema marker are still absent; no production-v12 usability
is claimed.

### 5.20 Fresh Registry-v7/v12 Session and publisher contract

`[R]` Decision #45 supersedes the parent/config/assertion/event/binding/mutation/route/recovery target described
by this earlier contract. Sections 5.21–5.25 retain exact local fragment evidence only where stated; none
implements the accepted #45 graph or earns final-target composition or Stage 04 credit.

```text
status                  = PRE-#45 TARGET SUPERSEDED / PARTIAL LOCAL FRAGMENTS / NOT PASS
implementation evidence = schema root + Registry core + PSE local seam + context codec only
```

Decision #37 and `specs/route-turn-authority.md` now freeze the next implementation boundary: one final
`platform_session_execution` authority row with closed lifecycle/archive semantics, exact route and deferred
mutation-owner parents, retained Transcript/Workspace version proofs, real `row_version`, bounded committed
cwd/env, and product-`ACTIVE` admission. They also freeze `initializeControlPlaneV12` as the only atomic
Registry-v7/authority-v12 publisher, the exact two-marker publication point, a compile-time global schema
manifest, logical rollback semantics, and existing-only operational openers.

The contract began as documentation-only evidence. Sections 5.22 through 5.24 now record partial local
implementation for the markerless schema root, Registry-v7 core, Session-execution seam, and trusted context
codec. The slice remains NOT PASS until the remaining caller-owned DDL/late guards, atomic initializer,
opener/application cutover, application CAS and lifecycle methods, injected-failure/concurrency matrix,
owner-run aggregate gates, and mandatory exact Fable 5/high slice and integrated reviews all pass. No earlier fragment aggregate or these
markerless local seams can publish the marker or claim this closure by inheritance.

### 5.21 Initializer-only SQLite and atomic-publication foundation

`[R]` The foundation's exact current local gates remain evidence for its generic driver/path/connection bytes,
but Decision #45's complete parent graph, global manifest, seed/seal, writer/reader/reopen and product path are
not implemented. This subsection supplies zero final-target composition or Stage 04 credit.

```text
local foundation gates  = 178/178 PASS
production initializer  = NOT PASS
Stage 04                = IN_PROGRESS / NOT PASS
```

Decision #38 is now executable at its driver/protocol boundary. `better-sqlite3` 13.0.3 and its 9.6.0 types
are exact dependencies used only by the publication foundation; operational roles remain on `node:sqlite`.
The cross-driver gates deliberately assert behaviour rather than bundled SQLite version equality. They cover
WAL/FULL, authority connection PRAGMAs including `trusted_schema = OFF`, STRICT/CHECK/FK/deferred-FK,
recursive-trigger replacement defence, JSON, BLOB, safe 64-bit INTEGER handling, compile capabilities,
publish-close-operational-write-close-reopen ordering, and missing-file refusal.

The generic kernel consumes a one-shot opaque handle for an existing configured Better connection. Adoption
and the immediate pre-BEGIN recheck require one writable file-backed `main`, an empty TEMP schema, no
auxiliary attachment or transaction, WAL, FULL, `query_only = OFF`, and every required constraint/trust
PRAGMA. A genuine handle also has an idempotent no-SQL disposer for the narrow adopt-before-run exception
window; once the kernel consumes it, finally-disposal is a no-op. Fragment and assertion callbacks
receive only scoped façades. Their Engine and phase are ECMAScript runtime-private, while activation, marker
consumption, and frozen-inventory cursors live in module-private Weak collections that callback shadow
properties cannot replace. Marker writes reject reentrant binding access and are one-shot; COMMIT records
capability invocation, native dispatch, and successful return separately. Final verification is a frozen
ordered SELECT/WITH inventory, and every prepared final statement—including the kernel's TEMP/attachment
closure checks—must report `Statement.readonly = true` before execution. Production input exposes no fault
hook; a source allowlist confines the named unsafe test entry to this kernel and its test.

The adversarial pass first falsified a green 49-test implementation: TypeScript-only `private/protected`
properties exposed the Engine, allowing both early partial COMMIT and a post-final-marker write. The first
field-only fix then exposed a second attack: a TypeScript `protected` write helper inherited by the sealed
read façade was still callable through its prototype. Callback-owned `deactivate`/`finish` shadow properties
could also have replaced kernel lifecycle dispatch. It also found that the kernel opened/created its own
unconfigured database, misclassified `commit(); throw` as unknown, and let rollback/close errors erase the
durable-outcome class. The corrected tests replay those attacks and inject driver failures before native
COMMIT, after native COMMIT but before return, during ROLLBACK, and before/after native close.
`commitInvoked`, `commitDispatched`, and `commitReturned` are separate facts; known commit, an actually
dispatched unknown outcome, pre-dispatch transaction loss, known rollback, and incomplete cleanup no longer
collapse into one error path. Close is attempted exactly once on every terminal branch.

A later hostile review found five more JavaScript reentrancy windows despite the then-green gate: adoption
could be re-entered before the raw connection was registered; a marker whose write dispatched but whose
postcondition failed could be retried; plan callbacks could be replaced after BEGIN; a state getter could
return different classifications across reads; and a callback return-value `then` getter ran while its SQL
capability was still live. The kernel now reserves raw connections before invoking any overrideable driver
method, consumes marker authority at statement dispatch, captures the entire plan plus seed and attribution
before BEGIN, normalizes classifier state from one property read, and revokes every façade before inspecting
the callback result. Exact regression schedules pin all five repairs; asynchronous fragment installation is
also rejected without escaping the synchronous transaction.

That reservation first used only Proxy-wrapper identity and was still too weak: two transparent Proxy
objects over one native Database could receive two handles. Adoption now defines one module-private,
non-configurable and non-writable reservation with a fresh per-attempt value. ECMAScript Proxy invariants
force a successful definition onto the common target, so a second wrapper observes the same permanent
ownership reservation. A two-wrapper red control proves the first handle remains the sole owner and that
rejecting the duplicate does not close its connection.

The operational `sqlite-control-plane` module now exports no creation-capable migration opener or generic
path-creation helper: every remaining connection role is existing-only. This is not yet the production
cutover—legacy Registry-v6 and authority-v11 constructors can still execute migration/DDL against an
existing database and must lose that capability when the concrete fresh initializer replaces them. A
prototype-level call-order gate proves the combined constraint/trust PRAGMA contract is the first
JavaScript-visible SQL operation on an operational connection. A separate source allowlist prevents
`better-sqlite3` from drifting into normal operational modules.

The current markerless secure-bootstrap layer validates or creates only the exact secure state path, classifies
an eligible-empty physical database, establishes WAL where the frozen empty-state contract permits it, sets
FULL durability and the remaining connection invariants, and hands one opaque configured connection to the
kernel. It installs no production schema, seed, global manifest, or marker. It does not implement
`initializeControlPlaneV12`, make Fleet/Web/Session usable, or earn Stage 04 credit. Its exact three-process,
five-fresh-file WAL-transition barrier completed 20 consecutive owner reruns.

The evidence does not make classify-then-journal assignment atomic. It is valid only while every writer obeys
the unique-initializer/existing-only-opener protocol; a foreign same-uid writer changing the database in that
window is outside this slice, and production still requires global publisher/opener closure. The bootstrap
also does not promise that every contender succeeds while the exclusive creator is between `O_CREAT` and
descriptor-only `fchmod`. The focused gate proves the extreme-umask schedule: the contender fails closed with
exact `INSECURE_STATE_PATH`, the winner hardens successfully, and a later full retry succeeds. `[U]` With no
production caller, ownership of mode-0700 parent creation and automatic retry/disposition for that fail-closed
result and `CONTENDED_WAL_PREFLIGHT` remain open. `INSECURE_STATE_PATH` is not generically retryable. The Opus
5 report for the reviewed bootstrap returned `SHIP` after requiring these evidence
boundaries; no P0/P1/P2/P3 tuple is inferred, and this is not the integrated Stage 04 review.

Owner-run evidence on the 2026-08-11 current local bytes is:

```text
npm run typecheck                         PASS
npm run sqlite-publication-foundation     178/178 PASS
bootstrap focused test file               49/49 PASS
npm run fresh-v12-schema-root             43/43 PASS
npm run registry-v7-core-schema           46/46 PASS (historical pre-#45; zero final-target credit)
npm run session-execution-v12-schema      72/72 PASS
npm run session-proof-ledger-v12-schema   37/37 PASS
npm run platform-registry                 34/72 PASS, 38 FAIL — aggregate NOT PASS
git diff --check                          PASS
```

The earlier 129-test driver/protocol snapshot received an exact read-only re-review from Claude Fable 5 at
high effort in the retained Herdr
`publication_kernel_review` panel (`wH:p4`). It started from the then-current files after explicitly invalidating
both earlier SHIP verdicts, re-read the kernel, all four foundation gate surfaces, the operational opener,
and the three evidence documents at that historical review point, and independently checked all six corrected
ownership/reentrancy schedules. It used read/search tools only and treated that snapshot's 129/129 owner-run
count as supplied evidence; the review took 7m56s. Its final verdict was:

```text
SHIP_FOUNDATION — P0: 0, P1: 0, P2: 0, P3: 0
```

This historical verdict closes only that generic initializer-driver/protocol snapshot. It does not cover the
later secure-bootstrap layer, change either production status line above, or stand in for the final integrated
Stage 04 review.

This remains deliberately non-production evidence. The demo tables and marker values are unrelated to
Registry v7/authority v12. The cross-driver test is explicitly a demo driver handoff with a frozen SQLite-
readonly SELECT inventory, exact schema/header/row comparison, and BLOB checks in both driver directions; it
does not call or stand in for the production initializer. JavaScript cannot revoke a raw Database alias retained
before adoption; the secure bootstrap now opens, configures, adopts, and hands off the opaque connection, but
the future concrete initializer must immediately execute one fixed plan in a trusted scope that never captures
that alias. Registry-v7 DDL, the global manifest, real seeds/verifiers, the two real
markers, exact-complete production reopen, concurrent initializers, process-kill unknown-COMMIT recovery,
and operational cutover are still absent. No Stage 04 or O12 completion credit follows from this subsection.

### 5.22 Markerless fresh-v12 schema root

`[R]` This markerless representation/catalog fragment remains current local evidence only for its exact
objects. It does not contain Decision #45's accepted parents or complete manifest and supplies zero final-
target composition, initializer, product-usability, or Stage 04 credit.

```text
foundation status       = FOUNDATION PASS / EXACT FABLE CORRECTIVE RE-REVIEW PASS
production initializer  = NOT PASS
Stage 04                = IN_PROGRESS / NOT PASS
```

The first production-named schema-root slice now separates publication identity from every authority
fragment. The global `platform_schema_migrations` catalog accepts exactly Registry version 7 and
route/Turn authority version 12, is `STRICT, WITHOUT ROWID`, and rejects update, replacement, and deletion.
The fragment installs only that catalog DDL: it cannot write a marker, publish a partial database, or claim
that either schema exists. A future concrete initializer remains the sole owner of the outer transaction,
the compile-time global manifest, fragment installation, seeds/verifiers, final assertions, and the two real
marker writes.

Registry-v7 representation helpers now define the ten closed platform-ID domains, exact 22-character
base64url bodies with case preserved, bare SHA-256 values, full `sha256:` digests, and sandbox-profile
identity. Their SQLite checks use exact UTF-8 byte length, explicit NUL rejection, and closed character
sets. Executable negative controls include malformed SQLite `TEXT`, Unicode, wrong case, wrong domain,
wrong length, and exact-total-length NUL payloads; these prove that SQLite `GLOB` truncation cannot silently
accept a poisoned identifier or digest.

The Sandbox Profile v1 codec accepts one strict two-field seed and derives immutable component/profile
digests plus the `sbp_` identity from byte-for-byte canonical JSON. Its configured image reference requires
an explicit lowercase DNS registry, optionally followed by a canonical decimal port, a Docker Distribution
repository path, and an exact lowercase `@sha256:` digest. Raw IPv4/IPv6, implicit/default registries, tags,
second `@` delimiters, non-canonical ports, path traversal, empty components, whitespace, and alternate JSON
spellings are rejected. The profile is configuration identity, not mutable sandbox state, and no schema
fingerprint is introduced.

The internal adversarial pass first found that suffix-only image validation admitted invalid registries and
paths, that a rowid remained a hidden replacement identity in the catalog, and that malformed-UTF-8 and
exact-length-NUL evidence was incomplete. The grammar was closed, the catalog moved to
`WITHOUT ROWID`, and executable red controls were added. A direct whitespace scan replaced a vacuous
`git diff --check` claim for the still-untracked delivery files. The final internal review returned
`P0/P1/P2/P3 = 0/0/0/0`.

Owner-run evidence on the corrected bytes is:

```text
npm run typecheck -- --pretty false       PASS
npm run fresh-v12-schema-root             43/43 PASS
npm run sqlite-publication-foundation     178/178 PASS
direct trailing-whitespace scan           PASS (all six untracked delivery files)
```

A disposable read-only cross-driver probe also found identical catalog schema bytes and constraint
behaviour under Better SQLite 3.53.4 and `node:sqlite` 3.51.3, then passed Better publish → Node operational
write → Better reopen with `quick_check = ok` and an empty `foreign_key_check`. This is supplementary
foundation evidence; it is not a production handoff or initializer acceptance test.

The retained Herdr `fresh_v12_root_review` panel (`wH:p5`) launched Claude Code with
`--model claude-fable-5 --effort high --permission-mode plan`; its startup and live UI both identified Fable
5 with high effort. The first read-only review returned `P3:2`: exact-length NUL vectors were missing, and
the whitespace proof did not cover untracked files. After both findings were corrected, the same panel
re-read the current bytes, reran typecheck and the 43-test gate, and issued the replacement verdict:

```text
FINAL FRESH-V12 SCHEMA-ROOT VERDICT
SHIP_SCHEMA_ROOT - P0:0 P1:0 P2:0 P3:0
Production initializer remains NOT PASS; no real schema marker is authorized.
```

This closes only the markerless catalog/representation/profile root. The separately reviewed Registry-v7
core is recorded in section 5.23; the authority-aware Session seam and late guards, the global object
manifest, real seeds/verifiers, concrete atomic initializer, two-marker publication, exact operational
reopen, concurrency and crash recovery, operational Registry/application cutover, and the final integrated
review remain absent. No real marker may be written and no Stage 04 or production-usability credit follows
from this subsection.

### 5.23 Historical pre-Decision-#45 markerless Registry-v7 core

```text
Registry-v7 core       = HISTORICAL LOCAL + FABLE PASS / ZERO FINAL-TARGET CREDIT
production initializer = NOT PASS
Stage 04               = IN_PROGRESS / NOT PASS
```

`[R]` Decision #45 changes the final Registry/config/service/assertion graph: one sealed deployment service
principal, complete configuration key `C` and sealed config membership, one-use assertion consumption across
mutation and steering, provider-event/navigation identity, binding members and their cross-authority parent
keys. The 46/46 result and reviews below remain accurate for the pre-#45 76-object bytes, but provide zero
final-target Registry implementation or Stage 04 credit.

The Registry-owned core is now a caller-transaction fragment with an exact installation-phase manifest of
76 explicit objects: 20 `STRICT` tables, two indexes, and 54 triggers. It creates no migration catalog,
writes no marker or setting row, contains no schema fingerprint, and deliberately omits the final Session
execution seam and authority-aware late guards. Its local assertion is valid only before later fragments
attach cross-authority triggers; the future completed database remains governed by one global compile-time
manifest.

The core preserves the ten fixed platform-ID domains, bare SHA-256 representations, immutable configuration
and Tool/Skill assets, stable Agent/Session identity, verified Web identity/policy records, and retained audit
rows. A frozen executable provenance catalog covers 69 domain/digest obligations over 67 physical columns.
It independently discovers candidate columns, proves every origin has the exact local check or an exact
direct one-hop FK to a locally checked parent, closes composite-FK nullability, and binds conditional
Tool/Skill and ACTOR domains to their discriminators. This prevents the previously found two-hop
`web_interaction_action_grants.agent_id` inheritance from returning unnoticed.

Tool and Skill publication is now child-first. The parent-birth guard rejects an empty or mismatched immutable
parent, proves Tool content count and stored bytes, and proves Skill count, total bytes, and contiguous
zero-based ordinals before sealing the child namespace. Configuration asset ordinals are bounded to
`0..127`, giving at most 128 references per kind. Parent-only, missing-parent-at-COMMIT, wrong-byte, gapped-
ordinal, alternate-unique REPLACE, late-child, and valid child-first paths have executable controls.

Agent rows now have two independent structural guards. Birth is exactly `ACTIVE`, with a null current
configuration, `next_config_version = 1`, `row_version = 1`, and equal creation/update timestamps. Update
freezes organization, Agent id, creating actor/assertion/trace/time, allows status to remain unchanged, and
allows only the one-way terminal transition `ACTIVE -> ARCHIVED`. Five malformed-birth controls, six frozen-
field controls, and an archived-to-active resurrection control fail; valid display-name mutation, archive,
and first configuration publication remain possible. These triggers freeze identity and terminality only;
they do not yet claim full mutable-field CAS or archive authorization.

The representation boundary is intentionally narrow. SQLite DDL proves stored `TEXT` bytes, bounds, and NUL
absence; JSON1 proves syntax, not well-formed UTF-8, canonical object shape, or digest correspondence.
Distinct malformed bytes can collapse to U+FFFD in both JavaScript drivers. The future operational writer
must reject lone surrogates and emit valid UTF-8, while operational readers and exact-complete reopen must
read original BLOB bytes and use fatal decoding before identity, policy, or semantic use. Those are cutover
gates, not capabilities credited to this markerless fragment.

The corrective internal review found and closed: committable parent-only assets, a two-hop Agent-ID proof,
the missing 128-reference bound, positive-only deferred-cycle evidence, a vacuous TEMP-trigger case, false
UTF-8/JSON wording, the missing automated cross-driver gate, and the closed-import allowlist entry required by
that new test. A second provenance audit found one P3 future-regression gap; the 69-obligation executable
catalog closed it. The final adversarial pass then found two test-only P3s: direct inheritance did not yet
prove BINARY exact parent keys, and Skill `COUNT`/`SUM` branches lacked isolated negatives. The catalog now
requires an exact non-partial UNIQUE/PRIMARY parent key, non-null key legs, and BINARY collation; dedicated
Skill cases independently hit `COUNT` and `SUM`. The pre-Fable replacement internal verdict was:

```text
SHIP_REGISTRY_V7_CORE — P0: 0, P1: 0, P2: 0, P3: 0
```

The first dedicated Fable review invalidated that verdict and returned
`HOLD_REGISTRY_V7_CORE - P0:0 P1:0 P2:1 P3:1`. Its P2 showed that a matched creation assertion alone neither
defined Agent birth nor froze creation identity/status updates. Its P3 showed that the checked-in suite did
not contain the claimed post-parent late-child control. The two Agent triggers and their negative/positive
matrix now close the P2; the checked-in Skill path now tries and rejects a child after the immutable parent
has committed. The first corrective origin audit then returned one test-only P3 because creation-assertion
scope and Agent replacement paths were proven only by disposable probes. The checked-in matrix now isolates
all six assertion predicates, proves the referenced assertion cannot borrow scope from a separate matching
decoy, and rejects Agent `INSERT OR REPLACE`, UPSERT, DELETE, ordinary resurrection, and
`UPDATE OR REPLACE` resurrection with trigger-specific errors. Its replacement internal verdict is
`SHIP_REGISTRY_V7_CORE — P0: 0, P1: 0, P2: 0, P3: 0`.

Owner-run evidence on those pre-#45 bytes was:

```text
npm run typecheck -- --pretty false       PASS
npm run registry-v7-core-schema           46/46 PASS (historical pre-#45; zero final-target credit)
npm run fresh-v12-schema-root             43/43 PASS
npm run sqlite-publication-foundation     178/178 PASS
git diff --check + direct whitespace scan PASS
```

A disposable supplementary probe used Better SQLite 3.53.4 (`better-sqlite3` 13.0.3) and node SQLite 3.51.3
(Node v24.15.0). Both installed the same 76 source-exact schema SQL byte strings, retained the caller's outer
transaction, and rolled back to zero objects. The probe also passed parent completeness, the full 128-reference
boundary, malformed fixed-ID negatives, all Agent birth/update guards, first configuration publication,
deferred missing-parent rollback, `quick_check`, empty `foreign_key_check`, and a real-file Better -> Node ->
Better handoff. It deliberately demonstrated rather than hid the opaque malformed-UTF-8 boundary. This is
core-fragment evidence, not the concrete production initializer handoff required by Decision #38.

The 2026-08-11 Decision-#44 delta changes exactly three existing Registry-v7 object SQL definitions without
changing the 20-table/two-index/54-trigger manifest: interaction grants and actor assertions now admit the
single exact `SESSION_TREE_NAVIGATION` literal, and the Web Session-binding trigger scopes it like every other
Session action. The 46/46 owner gate includes a local positive plus wrong or null application, wrong or null
conversation, wrong or null Session, alias, and admin-grant-domain negatives, and a Better/node SQLite
exact-behavior control. This was schema vocabulary and local guard evidence only. Decision #45 subsequently
changed the final parent interfaces and does not treat 46/46 as final-target coverage. There is still no fresh-v7 operational authorizer,
writer/facade, current-assertion revalidator, completed-database reopen, global manifest, or navigation graph;
the operational Registry-v6 predecessor is deliberately unchanged and is not compatibility evidence.

The exact then-current-byte read-only review at that historical pre-#45 point used Claude Code with `--model claude-fable-5 --effort high
--permission-mode plan` and only `Read,Grep,Glob`. The first pass (session
`5ce6115f-73b9-4357-bc60-e055b0167acf`, result UUID
`82e696bf-e2fa-4b11-96d1-b05fb8be078f`) returned `PASS — P0:0 P1:0 P2:0 P3:1`; its sole P3 was that the
new action had no dedicated null-application/null-conversation negative controls. Those two cases were
added without changing the 46-test count. The pinpoint re-review (session
`3de7e18d-37c3-4f28-aeb4-9de21d6da0ac`, result UUID
`02d68a04-17d3-4d8a-8f08-e9d4c3a0c2e1`) verified that the nullable columns are rejected by the navigation-
specific action matrix and Session-binding guard, while admin-action nullability remains a positive control.
Its final verdict was:

```text
SHIP — P0:0 P1:0 P2:0 P3:0
```

The exact corrective review ran read-only in the retained Herdr `registry_v7_core_review` pane with Claude
Fable 5 at high effort and plan mode. At that historical review point, it re-read the then-current source,
tests, decisions, specification, and this record; reran typecheck plus the then-snapshot 44/44 Registry,
43/43 root, and 129/129 foundation owner gates; and independently attacked assertion
correlation, replacement conflict paths, late-child sealing, driver parity, and rollback. A disposable
zero-repository-write probe also proved that a Session born `ARCHIVED` cannot commit: Session-first cannot
create the required ACTIVE-only Web binding and fails the deferred FK at COMMIT, while binding-first is
rejected before the Session exists. The exact final verdict was:

```text
SHIP_REGISTRY_V7_CORE - P0:0 P1:0 P2:0 P3:0
```

This historical PASS is limited to the pre-#45 markerless Registry-v7 core. It authorizes no final Registry
credit, marker, production initializer, Stage 04 credit, or production-usability claim; the replacement
Registry/config/service/assertion objects, publication, mutable-field authority, UTF-8 operational, late-
guard, and cutover gates remain open.

### 5.24 Markerless Session-execution seam and canonical Session context v1

`[R]` These PSE/codec bytes remain current local fragment evidence, but Decision #45 changes their required
parents, configuration/route relations and completed writer/reopen composition. Their Opus result is
supplementary; the mandatory Fable slice review and final #45 graph remain absent, with zero Stage 04 credit.

```text
Session-execution local seam        = INTERNAL + EXACT OPUS PASS (SUPPLEMENTARY)
Session-context v1 codec            = LOCAL + DUAL-DRIVER + EXACT OPUS PASS (SUPPLEMENTARY)
mandatory Fable 5/high slice review = PENDING
production Session creation         = NOT PASS
Stage 04                            = IN_PROGRESS / NOT PASS
```

The markerless Session-execution fragment now installs exactly one `STRICT, WITHOUT ROWID` table and four
local triggers in its caller's transaction. It writes no marker and owns no parent authority. Its exact
20-column row, ten foreign keys, seven immediate dependencies, three deferred selectors, fresh-birth shape,
single-row CAS, database-time derivation, FAILED-boundary selector shape, retention, no-replace behavior, and
five-object schema bytes have executable positive and negative controls under both SQLite drivers. Birth and
update also require the selected nullable Transcript head and Workspace manifest pointers to match their exact
same-Session version proofs with `IS`, closing both SQLite `MATCH SIMPLE` null bypasses. Update rejects proof-
version rollback, while the later proof-birth and cross-authority guards still own exact `OLD + 1`, publisher,
retained-entry/candidate, and current-owner rules.

The Agent-environment SQL guard is deliberately only structural defense in depth. A guaranteed-lazy `CASE`
rejects non-TEXT, raw NUL, and bytes outside `2..65,536` before any JSON1 call; unchanged bytes skip JSON1.
Changed bytes must be an object with at most 256 flat string entries, valid ASCII environment keys, no decoded
NUL in keys or values, and no duplicate decoded key bytes. SQLite does not claim valid UTF-8, source order,
whitespace, frozen escaping, or digest correspondence. An earlier JSON1 reserialization attempt was removed
after the executable `\u000a -> \n` counterexample proved that it implemented SQLite's serializer rather
than the frozen codec.

`canonicalSessionContextV1` and `parseCanonicalSessionContextV1` now implement the trusted byte boundary.
They accept only exact plain data records, never invoke accessors, Proxy traps, coercion, or `toJSON`, retain
well-formed Unicode scalar strings without normalization, sort environment keys by bytes, emit the frozen
minimal JSON encoding, enforce the exact cwd/env/count limits, and derive the domain-separated SHA-256 context
digest. Returned semantics are frozen null-prototype snapshots and every byte getter is a defensive copy. The
raw parser accepts only genuine Uint8Array views with one of the two exact accepted local prototypes and
fixed-length, non-shared `ArrayBuffer` backing,
rejects SharedArrayBuffer and resizable ArrayBuffer backing through captured intrinsic getters, copies before
inspection, decodes UTF-8 fatally, re-encodes, and compares both retained byte arrays exactly before returning
semantic values.

The internal adversarial loop found and closed the SQL object-shape tautology, decoded-NUL key bypass,
Transcript and Workspace nullable-pointer bypasses, proof-version rollback, reconciliation selector-to-NULL
exit, JSON1-before-size resource ordering,
driver-boundary evidence gap, oversized-cwd preallocation, codec/SQL limit drift, and the shared/resizable
byte-backing contract. Checked-in codec controls
also close a mutable-result-prototype and externally reusable constructor forgery by freezing the class
prototype and requiring a module-private construction capability. Checked-in codec controls
now include two golden digests, all C0 escaping, exact byte/count/path boundaries, 160 deterministic randomized
round trips with two insertion-order variants per case, prototype-shaped inert keys, accessor/Proxy/non-enumerable negatives,
the malformed UTF-8 class matrix, fixed non-shared byte backing with spoofed-getter controls, error non-disclosure, both SQLite TEXT-to-BLOB round trips, noncanonical SQL
TEXT rejection, and malformed bytes injected through `CAST(? AS TEXT)`. The new test-only addon import is
listed explicitly in the closed publication-foundation allowlist; no operational module gained addon access.

Owner-run evidence on the current local bytes is:

```text
npm run typecheck                         PASS
npm run session-execution-v12-schema      72/72 PASS
npm run session-context-v1                26/26 PASS
npm run sqlite-publication-foundation     178/178 PASS
npm run fresh-v12-schema-root             43/43 PASS
npm run registry-v7-core-schema           46/46 PASS (historical pre-#45; zero final-target credit)
git diff --check                          PASS
```

The exact-byte corrective Claude Opus 5/high slice review independently attacked the PSE's five-object
boundary, proof selectors and rollback rules, both SQLite byte paths, codec prototype/constructor surfaces,
shared/resizable/detached backing, real pooled Buffer offsets, accepted-prototype rebasing, spoofed getters,
fatal decoding, and status wording. Its verdict is `SHIP — P0:0 P1:0 P2:0 P3:0`. This is supplementary
evidence only; it does not satisfy the milestone's mandatory Fable 5/high slice review, which remains pending.

This is still not a usable Session-creation path. The trusted codec is not yet composed into every writer,
operational BLOB reader, or exact-complete reopen. The final route activation/transition guard,
lifecycle-reconciliation selector chain, remaining parent schemas, binding-last completeness guard, complete
Session writer, global manifest, concrete two-marker initializer, operational cutover, crash/concurrency
publication gates, and final integrated Stage 04 review remain absent. No real marker may be written and no
Stage 04 or production-usability credit follows from this subsection.

### 5.25 Markerless Session proof-ledger v12

`[R]` This proof-ledger remains current local fragment evidence for exactly its eight markerless objects.
Decision #45's real parents, proof-birth/current-owner/visibility rules, writer/reader/reopen, manifest and
initializer are not implemented; the fragment and its supplementary Opus review earn zero product or Stage 04
credit pending the mandatory Fable slice review.

```text
Session proof-ledger local fragment = EXACT OPUS PASS (SUPPLEMENTARY)
mandatory Fable 5/high slice review = PENDING
production proof publication       = NOT PASS
production Session creation        = NOT PASS
Stage 04                           = IN_PROGRESS / NOT PASS
```

The markerless local fragment owns exactly eight application schema objects in frozen install order: the
`platform_session_transcript_versions` table and its `immutable`, `retained`, and `no_replace` triggers,
followed by the `platform_session_workspace_versions` table and the same three guards. Both tables are
`STRICT, WITHOUT ROWID`; every TEXT child column is BINARY, their composite primary keys are table storage,
and each pointer-inclusive UNIQUE supplies the separate exact PSE parent key. The six child-declared foreign
keys are immediate/default-`NO ACTION` under the accepted connection PRAGMAs.

This slice proves the static genesis/non-genesis row shapes, exact local bytes and install order,
installation-phase assertion, caller rollback, safe/unsafe PRAGMA dependence, BINARY-parent collation
requirement, parent actions, top-level history mutation refusal even with recursive triggers off, DDL/TEMP
ownership boundary, read-facade failure behavior, and composition with the real five-object PSE fragment. Its
assertion remains local to the two tables and six triggers; final global TEMP-shadow closure is not inferred.

Historical owner-run evidence on the bytes covered by the proof-ledger review was:

```text
npm run session-proof-ledger-v12-schema   37/37 PASS
npm run session-execution-v12-schema      72/72 PASS
npm run session-context-v1                26/26 PASS
npm run sqlite-publication-foundation     129/129 PASS (historical review snapshot; later local gate 178/178)
npm run fresh-v12-schema-root             43/43 PASS
npm run registry-v7-core-schema           44/44 PASS (historical pre-#45 snapshot; later 46/46 is also zero final credit)
npm run typecheck                         PASS
git diff --check                          PASS
```

The read-only Claude Opus 5/high review attacked the fragment across four passes. It closed all 23
findings raised—2 P1, 5 P2, and 16 P3—and returned:

```text
SHIP_PROOF_LEDGER_LOCAL — P0:0 P1:0 P2:0 P3:0
```

The verdict is supplementary evidence scoped to these eight markerless local objects and their checked-in
tests; it does not satisfy the mandatory Fable 5/high slice review. There are no real
`platform_sessions`, `mutations`, `platform_transcript_entries`, or
`platform_workspace_manifest_candidates` parent implementations in this slice. Proof birth (`OLD + 1`),
exact current-owner publication, Transcript-entry visibility/validated-chain-tip rules, Workspace-candidate
`READY`/transition rules, four-parent TEMP-shadow rejection, trusted writer/readers, the global manifest,
real marker, initializer, and operational cutover remain absent. It therefore supplies no Session-creation,
Session-usability, Stage 04, O12, or product credit.

### 5.26 Decisions #43–#44 mutation identity, purpose, and attribution contract

```text
semantic decision packet         = EXACT FABLE PASS
final mutation DDL/parents       = NOT IMPLEMENTED
production Session/Web path      = NOT PASS
Stage 04                         = IN_PROGRESS / NOT PASS
```

On 2026-08-11, Decisions #43–#44 selected the fresh-v12 mutation storage direction and closed the mutation
purpose/attribution/takeover semantics. The accepted direction uses a canonical UUIDv4 semantic mutation id,
an ordinary `STRICT` table with a named positive integer storage id, five caller-owned root guards, one closed
`INTERACTION_TURN` purpose, thirteen closed Admin purposes, authenticated service attribution, actor assertion
trace equality and semantic single use, one 32-byte BLOB lease verifier, and same-operation recovery takeover.
The exact service/config/route/event/navigation/recovery parents, assertion single-use physical proof, final
DDL, writers/readers, manifest, initializer, and application cutover remain `[U]` or unimplemented.

The adversarial correction chain closed these material findings before the final review:

- the named `INTEGER PRIMARY KEY` initially remained mutable through SQLite's `rowid`, `_rowid_`, and `oid`
  aliases because the draft trigger used `UPDATE OF mutation_storage_row_id`; the target trigger is now an
  unfiltered `BEFORE UPDATE ON mutations`, and a two-driver in-memory probe blocked all four names while
  preserving both rows byte-for-byte;
- Admin service identity/trace now come only from the trusted named writer's authenticated service context;
  actor-enabled root traces equal the fresh assertion trace, while the exact physical single-use proof and
  fully rolled-back resubmission/remint rule remain explicit gates;
- the mutation root retains first-creator service identity/trace, whereas the recovery row alone retains
  service principal/trace/reason; takeover changes only the current recovery-owner tuple and linked Admin
  verifier/deadline;
- the predecessor mutation-link source and test now carry superseded/zero-final-evidence banners, and every
  overview/milestone/review reference treats its 157/157 result as historical with zero final root/link credit;
  and
- the repository-path benchmark report is included in this change without calling it committed or version-
  controlled; its temporary script/raw results and final-shape rerun remain explicit evidence limits.

The final read-only executable command was:

```sh
REVIEW_PROMPT=$(cat <<'PROMPT'
Perform a concise final-byte read-only re-review after the prior Fable PASS. Read AGENTS.md,
docs/core-principles.md, then the current relevant sections of docs/decisions.md Decisions #43/#44,
docs/specs/route-turn-authority.md, README.md, docs/system-overview.html,
docs/milestones/internal-alpha.md, docs/reviews/internal-alpha/stage-04-runtime-authority.md,
docs/reviews/internal-alpha/mutation-layout-benchmark-20260811.md, and both
skeleton/runtime/src/mutation-link-authority-schema-v12.ts and .test.ts. Do not edit.

The prior review found no P0/P1/P2 and three P3 notes. Verify the CURRENT bytes close the actionable P3s:
- source and test both have historical/superseded/zero-final-evidence banners;
- the spec says Admin mutation status RUNNING while Session admission is DRAINING, not ambiguous
  RUNNING/DRAINING;
- active v11 WEB_PROMPT remains explicitly historical/live-v11 and is not a fresh-v12 compatibility alias.
Also verify no regression in: unfiltered BEFORE UPDATE ON mutations blocks named storage id plus
rowid/_rowid_/oid aliases; assertion physical single-use enforcement stays [U] with no relation selected;
fully rolled-back assertion retry policy is listed [U]; authorizedActorContext is one opaque authorizer
result; rollback preserves pre-existing exact-verified assertion; recovery root vs row reason ownership;
repository-path benchmark is not claimed version-controlled before commit; all predecessor 157/157 evidence
gives zero final root/link credit.

Return P0/P1/P2/P3 and exact final PASS or HOLD, with brief line evidence.
PROMPT
)
/opt/homebrew/bin/claude -p "$REVIEW_PROMPT" \
  --model claude-fable-5 --effort high --permission-mode plan \
  --tools Read,Grep,Glob --no-session-persistence --output-format json
```

`REVIEW_PROMPT` was the final current-byte Decision #43/#44 adversarial prompt. It required a P0–P3 audit of
the two decisions, living spec, falsified mechanisms,
README/overview/milestone evidence, this Stage 04 record, the repository-path benchmark report, and both
predecessor mutation-link files. It explicitly attacked the four SQLite rowid aliases, REPLACE/UPSERT,
purpose/topology substitution, assertion reuse/rollback/revocation, caller service/trace injection, recovery
field ownership, Registry navigation fail-closed behavior, predecessor evidence credit, untracked-report
wording, and implementation overclaim. Claude Code `2.1.220` reported only canonical model
`claude-fable-5`, no permission denials, terminal reason `completed`, session
`4e026406-c43d-4331-890c-841f0a059670`, and result UUID
`25eccf06-13f9-4eea-ac7e-a74f04054adf`. Its final current-byte verdict was:

```text
PASS — P0:0 P1:0 P2:0 P3:0
```

Local closeout evidence on the same semantic bytes was:

```text
npm run typecheck                          PASS
git diff --check                           PASS
Markdown fence / HTML paired-tag checks    PASS
rowid-alias probe, node:sqlite 3.51.3       4/4 blocked
rowid-alias probe, better-sqlite3 3.53.4    4/4 blocked
```

This verdict closes only the Decisions #43–#44 semantic packet. It is not final mutation schema, Registry
navigation action, parent implementation, Session creation, initializer, Web usability, Stage 04, or O12
credit.

### 5.27 Decision #45 final authority-parent semantic contract

```text
semantic decision packet         = ACCEPTED
Decision-#45 target implementation = NOT IMPLEMENTED
pre-confirmation packet review   = FABLE SHIP_TO_BOSS_CONFIRMATION
accepted current documentation   = FABLE SHIP AFTER P3 CLOSURE (P0/P1/P2/P3 = 0/0/0/0)
checked-in final DDL/writers      = NOT IMPLEMENTED
production Session/Fleet/Web path = NOT PASS
Stage 04                          = IN_PROGRESS / NOT PASS
```

On 2026-08-11, Boss accepted Decision #45 in full with no compatibility layer. It closes the parent-interface
choices left open by Decisions #43–#44 without claiming that those parents now exist. Every bullet below is a
normative target requirement, not a statement that its final DDL, writer, reader, opener or product path is
implemented:

- each database has exactly one initializer-seeded, immutable and sealed service principal from trusted
  deployment input; row existence is attribution namespace only and supplies neither authentication nor an
  owner fence;
- one global assertion-consumption authority has a closed consumer XOR for mutation and steering, exact
  reverse ownership, one-use identities, fully rolled-back exact resubmission rules, and retained-row unknown-
  COMMIT classification;
- interaction events use the exact Session-scoped provider tuple, while a trusted adapter persists a random
  `tnr_` Request id before navigation transport. On navigation ordinal one, the Request origin
  actor/assertion/trace is byte-identical to the first Admin attempt and its assertion consumption. Every
  eligible later contiguous ordinal preserves that origin actor, requires its own fresh current
  `SESSION_TREE_NAVIGATION` assertion/trace for the new Admin, and may differ from the historical
  assertion/trace; a different actor must receive a new independently random Request and never takes over the
  old one;
- M2 fails with zero DML until a retained dispatch/effect authority exists;
- Registry configuration parents seal complete Tool/Skill membership and resolved-bundle digest into the
  complete configuration key `C`; retained canonical binding bytes are the sole content authority and ordered
  member rows are a reconstructed, byte-compared child-first/binding-last projection;
- persisted `config_revision` is removed from fresh v12. Every mutation stores source/admission `C`; only an
  exact purpose-specific parent may own target `C`. Binding ids, digest domains, golden bytes and consumers
  are reprovisioned, with no old reader, alias, dual write, migration or fallback;
- every route carries exact `C` and a total owner relation. A route-less Turn may attach exactly one route only
  under the same `C`. An ordinary TURN/ADMIN mutation may renew only the same mutation in the current
  deployment with its exact 32-byte verifier while unexpired; if route-bound, route/generation/`C` remain
  exact, and only the bounded database-time deadline advances; and
- only `SESSION_LAZY_RECOVERY` and FAILED-recovery `RESTORE` are takeover-capable. Their same-owner renewal
  additionally requires the exact current `owner_epoch`, owner deployment epoch, lease owner id and verifier
  while unexpired, and advances only the recovery plus linked Admin deadline. Expiry leaves the same
  recovery and linked Admin `RUNNING`; eligible takeover increments `owner_epoch` by exactly one, replaces the
  recovery row's owner deployment epoch, lease owner id, 32-byte verifier and database-time deadline, and
  atomically mirrors only verifier/deadline onto the same Admin. Recovery/Admin ids, immutable input, source
  `C`, first-creator service principal/trace and recovery reason remain byte-identical; no second recovery,
  Admin or per-takeover attribution row is created; and
- FAILED recovery supersedes the old mutation-first ordering. Its transaction is PSE CAS, Scope CAS, recovery
  parent, route child, binding-last batch seal, startup, Admin mutation, Workspace restore, then COMMIT. The
  recovery birth guard requires its named Admin absent, every selector is total, and no external effect starts
  before known COMMIT or exact-complete reopen.

The final pre-confirmation pinpoint used Claude Code `claude-fable-5` at high effort in read-only plan mode.
Earlier reviews exposed and drove corrections to the Admin-absent recovery edge, local-owner configuration
totality, trusted navigation-id issuer, consumption XOR/reverse edges, service-principal consumer inventory,
replacement-domain closure, binding single-authority wording, unknown-outcome wording, retry freshness and
the explicit supersession of the former mutation-first order. It reviewed the proposed packet before Boss
accepted it and before the accepted documentation bytes were written. Its packet result was:

```text
session       b17bc4aa-410b-418e-bf89-d5945d1e5721
model/effort  claude-fable-5 / high
verdict       SHIP_TO_BOSS_CONFIRMATION
findings      P0:0 P1:0 P2:0 P3:2 (non-blocking textual landing requirements)
```

The two P3 dispositions are durable here:

1. The accepted contract preserves database-time-only expiry and the rule that renewal cannot resurrect an
   expired owner. The completed current-byte Fable review verified both anchors; the final implementation must
   preserve them.
2. The Registry-v7 46/46 and binding-v3/golden results are recorded below using the existing `[R]` historical
   evidence convention and receive zero final-target credit.

That pre-confirmation verdict is a review of the proposed semantic packet, not the subsequently accepted
documentation bytes, an implementation review, or Stage 04 credit. The required Fable 5/high review of the
actual current documentation bytes is now complete:

```text
session                 7fc814f5-48f8-4b2c-98a0-54a5aa071987
model/effort            claude-fable-5 / high
full-review result      e66b8b89-028a-4837-a747-25f92a627fac
full-review verdict     SHIP — P0:0 P1:0 P2:0 P3:5
post-fix pinpoint       6cf252b2-0883-44e8-9ab2-ec00d91b529c
final pinpoint verdict  P0:0 P1:0 P2:0 P3:0 — SHIP
```

All five non-blocking evidence/wording P3s were corrected without changing the accepted semantics. This
verdict is semantic-documentation evidence only: it is not final DDL, writer/reader/reopen, initializer,
Session/Fleet/Web usability, O12, or Stage 04 credit. Evidence is reclassified without changing any
historical date or count:

| Earlier evidence | Decision-#45 boundary |
|---|---|
| Registry-v7 core 46/46 and its exact Fable PASS | Historical pre-#45 vocabulary/local-guard evidence; zero final-target Registry credit |
| deployment-binding-v3 18/18, reviewed canonical bytes and existing goldens | Historical pre-#45 codec evidence; zero final binding/config/route/rotate credit |
| predecessor mutation-link 41/41 and six-slice 157/157 aggregate | Historical pre-#43–#45 evidence; zero final mutation-root/link or parent-graph credit |
| behavioral PASSes in sections 2–5.9 | Historical pre-#45 mechanism/schedule evidence; zero final-target composition or Stage 04 credit until rerun through the final graph |
| binding/route/rotate/recovery portions of sections 5.10–5.18 | Historical mechanisms only; zero final-target composition or Stage 04 credit |
| section 5.19 predecessor mutation-link/connection slice | Historical pre-#43–#45 bytes only; zero final mutation-root/link, parent-graph, route/rotate or Stage 04 credit |
| sections 5.20–5.25 and 5.30–5.33 contract/foundation/root/Registry/PSE/codec/proof/ordinary-purpose/service/config fragments | Mixed exact local-fragment, in-progress-contract, and historical evidence only as individually labelled; none implements the final #45 parent/writer/reader/opener graph or earns product-usability or Stage 04 credit |

A disposable, non-repository dual-driver probe exercised 17 recovery/FK transaction cases while testing the
selected ordering. Its SQL and harness were not retained, it did not instantiate the final DDL, and it is not
labelled `[V]`; it supplies zero implementation, O12 or Stage 04 credit. Final checked-in evidence must rerun
the complete transaction, FK timing, selector totality, replacement/UPSERT, unknown-COMMIT and exact-reopen
matrix against the final schema under both drivers.

Still unimplemented are the final service/config/assertion/event/binding/mutation/route/recovery DDL; exact
object manifest and publication markers; initializer seed/seal and completed-database reopen; trusted writers,
readers, revalidators and unknown-outcome recovery; revised binding codec/goldens and reprovision; navigation
preparation/commit-then-notify; M2 effect authority; final route/rotate controller/API/CLI; production Registry
cutover; usable Session/Fleet/Web product paths; aggregate gates; and the final integrated Fable 5/high review.
Stage 04 and O12 therefore remain `NOT PASS`.

### 5.28 Decision #46 unified mutation-root semantic package

Decision #46 is **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE PINPOINT BLOCKED**. It freezes these six logical
root authorities without claiming their physical realization:

1. TURN stores one immutable deployment-sealed `model_profile_digest`; ADMIN stores null, and no profile id or
   id-plus-digest alternative exists.
2. Every root freezes source `C`; its optional route is the complete Session-scoped route/generation/sandbox/
   route-deployment/`C` projection, separate from the immutable admission deployment epoch.
3. TURN carries the exact first-ingress provider tuple and raw 32-byte digest and closes against the same
   `INGRESS + ACCEPTED` event arm; ADMIN carries none of those fields.
4. TURN and ADMIN share `next_sequence = 1` at birth and one bidirectionally coupled contiguous allocator.
5. Both kinds use database-time lease/start/end semantics and the same admission-deployment fence; only the
   two declared recovery topologies may take over across it.
6. Every ADMIN has exactly one compatible purpose relation inserted before root M, with reverse closure and
   the accepted parent-first lazy and FAILED recovery orders; TURN has no such relation.

Decision #36's existing four-field `scope_claim_*` link remains mandatory for claim-owned roots and is not
replaced by the purpose XOR. The ingress event-to-root cycle and the sole route-less RUNNING TURN attachment
are not ADMIN purpose-parent exceptions. Fresh v12 rejects the superseded profile-id, short-route,
packed/digest-only ingress, TURN-only allocation, old lease-name and post-birth purpose-parent shapes; there is
no migration, alias, dual read/write or fallback.

The final columns/order, DDL, indexes, FKs/triggers, complete guard/object inventory, codecs, writers/readers/
reopen, initializer and cross-driver/race/crash gates remain `[U]`. Every pre-#46 test count and review remains
evidence only for its exact historical bytes and provides zero #46 final-target implementation, product or
Stage credit. The current-byte Fable 5/high review used session
`332e5ff7-5950-4349-9f05-61bc93e5404f`; full-review result
`5fc69789-1945-4c26-80e9-df6b37bf519f` returned `HOLD — P0:0 P1:0 P2:1 P3:1`. Its two
documentation-only findings—an old two-field mutation-link SQL excerpt missing an `[R]` label and an
identity-freeze sentence missing the TURN route-attachment carveout—were mechanically corrected. A
same-session pinpoint read the corrected bytes and reported both fixes plus full cross-reference verification
complete, but API/Fable quota ended before it returned a formal P0–P3/SHIP verdict. The resulting error record
is `427b02db-c1fb-4710-865a-054fb4ac459c`; it is not SHIP evidence. The current-byte pinpoint is therefore
blocked, and Stage 04 and O12 remain `NOT PASS`.

### 5.29 Decision #47 selected mutation-root physical-direction package

Decision #47 is **ACCEPTED / NOT IMPLEMENTED / CURRENT-BYTE FABLE PENDING**. It selects exactly these five
physical directions without claiming final DDL or executable authority:

1. The existing `platform_authority_state(singleton = 1)` row owns the exact sealed `model_profile_digest`.
   TURN roots have the direct parent FK; ADMIN roots require null. There is no second profile-authority table.
2. One narrow retained parent covers the closed seven ordinary ADMIN purposes. Navigation, recovery and
   claim-owned topologies retain their separate typed parents; there is no seven-table ordinary split or
   nullable polymorphic mega-parent.
3. Action allocation closes through two immutable layers: one Action-scoped first-plan totality seal and one
   per-(Session, Action, owner mutation) attempt totality seal. Every plan has a positive entry count and exact
   range; a zero-entry Action, bare root-sequence advance, partial attempt, same-attempt retry reallocation,
   first-plan entry after the first-plan seal, or attempt entry after that exact attempt's seal is invalid.
   An otherwise eligible cross-owner navigation retry creates its own entries, attempt seal, and range under
   the separately accepted retry predicates.
4. TURN and ADMIN mutation roots use the same physical route names: `route_id`, `generation`,
   `sandbox_instance_id`, and `route_deployment_epoch`. There are no `expected_*` compatibility aliases.
5. The non-test Internal Alpha composition fixes the mutation lease at 60,000 ms and Runtime renewal attempts
   at a 15,000 ms cadence, both unavailable to callers. Deadlines, renewal eligibility, and expiry use
   authority-database time; the 15-second value controls only trusted Runtime scheduling. Its exact
   physical timing carrier remains `[U]`; production-scale timing remains `[U]`, and these Alpha values are
   not production evidence.

Fresh v12 has no migration, alias, fallback, dual-read or dual-write path. Every new primary or UNIQUE
conflict domain required by #47 must participate in Decision #45's global immutable, retained and no-replace
closure and exact global manifest, under both recursive-trigger settings and every accepted conflict-write
form. This section freezes only the physical direction. Exact final column order and affinities,
manifest/object counts, FK/trigger/index SQL,
canonical bytes, codecs, writers/readers/reopen, initializer, operational composition and executable gates
remain `[U]`.

No current test or historical PASS exercises the #47 target. All earlier counts provide zero #47
implementation, product, O12 or Stage 04 credit. Its mandatory current-byte Fable 5/high review remains
pending; Decision #46's separately recorded pinpoint remains blocked, the broader integrated Fable gate is
unchanged, and Stage 04 and O12 remain `NOT PASS`.

### 5.30 Decision #48 exact ordinary-Admin-purpose local fragment

Decision #48 is
**ACCEPTED / LOCAL FIVE-OBJECT SLICE IMPLEMENTED (58/58) / CURRENT-BYTE FABLE PENDING**. It authorizes one
exact markerless local slice, not the complete mutation topology. The sole table is
`platform_ordinary_admin_mutation_purposes`, declared `STRICT, WITHOUT ROWID`, with this exact nineteen-column
order:

```text
org_id, agent_id, session_id, admin_operation_id, purpose,
admission_deployment_epoch,
expected_lifecycle_state, expected_row_version,
expected_previous_reconciliation_id,
config_version, configuration_digest, resolved_bundle_digest,
route_id, generation, sandbox_instance_id, route_deployment_epoch,
target_config_version, target_configuration_digest,
target_resolved_bundle_digest
```

Its only key/conflict domain is
`PRIMARY KEY (org_id, agent_id, session_id, admin_operation_id)`. The accepted slice contains no secondary
`UNIQUE` or index, default, generated column, integer rowid alias, or hidden rowid. `purpose` is the closed
seven-member ordinary enum. The required identity, purpose, admission/lifecycle/row-version and source-C
fields are non-null; previous reconciliation is nullable. Route is explicitly all-null or all-present and,
when present, joins the same Session and source C. Target C is explicitly all-null or all-present; only
`CONFIG_RELOAD` and `ROUTE_REPLACE` may carry it, the other five purposes require it absent, and this slice
does not require either permitted purpose to carry target C.

The Session, source C, present route+C, present target C, and present previous-reconciliation FKs are
immediate. The sole deferred FK is the exact Session-scoped edge from the purpose identity to the pre-minted
future mutation identity, declared `DEFERRABLE INITIALLY DEFERRED`. Explicit null matrices, not SQLite
`MATCH SIMPLE`, prove route/target tuple totality. The exact local object list and order are:

```text
platform_ordinary_admin_mutation_purposes
platform_ordinary_admin_mutation_purposes_birth_exact
platform_ordinary_admin_mutation_purposes_no_replace
platform_ordinary_admin_mutation_purposes_immutable
platform_ordinary_admin_mutation_purposes_retained
```

The `BEFORE INSERT` birth guard requires the exact post-CAS PSE owner and immutable lifecycle state, row
version, nullable previous reconciliation, ordinary admission state, and nullable current route id/generation
snapshot. It also requires the positive admission deployment epoch to equal the current authority singleton
and proves global `mutations.turn_id` absence rather than checking only the Session composite. The required
transaction order is `PSE owner CAS -> ordinary relation -> mutation root -> COMMIT`; the deferred edge makes
a standalone committed parent fail, while the birth guard makes mutation-first or late attachment fail. The
three history guards reject every sole-key replacement/conflict INSERT, every UPDATE including same-value,
and every DELETE, without depending on recursive DELETE-trigger dispatch.

This local five-object inventory does not include or prove the mutation-root bounded `UNION ALL` purpose XOR,
reverse totality, separately typed navigation/recovery/claim parents, purpose-specific finalizers, canonical
global manifest, marker, codecs, trusted writer/reader/reopen, initializer, or operational Session/Fleet/Web
composition. Exact SQL expression/order and `RAISE` bytes remain unfrozen. A new UNIQUE/conflict domain or
non-unique index requires a later decision and revised inventory; it is not inferred as an implementation
detail.

`[V]` On 2026-08-11, the independently rerun
`npm run --silent ordinary-admin-mutation-purposes-v12-schema` gate passed 58/58 across Node `DatabaseSync`
and `better-sqlite3`. Its two checked-in suites exercise exact SQL/manifest bytes, both drivers, installation
transaction ownership and rollback, the nineteen-column/sole-key/no-index shape, immediate and deferred
parents, explicit route/target totality plus representative partial-null attacks, all seven purpose/admission rows, exact PSE/singleton/global-turn-id
birth predicates, orphan-COMMIT refusal, conflict/history attacks with recursive triggers on and off, and
schema/TEMP/attached-database/database-list-shadow tamper refusal. Publication foundation 178/178, typecheck,
and diff checks also pass as regression and compile/diff evidence. The earlier whole-slice internal review
applies to its predecessor bytes. The later database-list hardening was independently reviewed on the
changed bytes with P0/P1 zero without relabeling the predecessor verdict; mandatory current-byte Fable
remains pending.

This 58/58 result is evidence only for the exact markerless local five-object fragment. It does not implement
or prove the mutation-root bounded `UNION ALL` purpose XOR/reverse totality, separately typed navigation/
recovery/claim parents, purpose-specific finalizers, canonical global manifest, marker, trusted writer/
reader/reopen, initializer, or Session/Fleet/Web composition. All tests and reviews recorded before #48
remain zero-credit historical evidence; the local result grants no product, O12, or Stage 04 credit. Decision
#46's pinpoint remains blocked, Decision #47's Fable review remains pending, the broader integrated Fable gate
is unchanged, and Stage 04 and O12 remain `NOT PASS`.

### 5.31 Decision #49 exact service-principal namespace local fragment

Decision #49 is
**ACCEPTED / LOCAL FOUR-OBJECT SLICE IMPLEMENTED (46/46) / CURRENT-BYTE FABLE PENDING**. It authorizes one markerless local
fragment with this exact object list and order:

```text
platform_service_principals
platform_service_principals_no_replace
platform_service_principals_immutable
platform_service_principals_retained
```

The sole table is `STRICT, WITHOUT ROWID` and contains exactly
`service_principal_id TEXT COLLATE BINARY PRIMARY KEY`. That primary key is its sole identity/conflict domain;
the fragment has no organization/status/role/credential/display/epoch field, secondary `UNIQUE` or index,
default, generated column, integer rowid alias, or hidden rowid. Its local SQL bounds the TEXT value at
1..1,024 bytes and rejects NUL without normalization or a platform prefix.

The `BEFORE INSERT` `platform_service_principals_no_replace` guard rejects when any row already exists or
when the separately installed global publication catalog contains exact
`component = 'registry' AND version = 7`. The any-row arm closes same-key and different-key second inserts,
REPLACE-family forms, `OR IGNORE`, and conflict-update UPSERT without depending on recursive DELETE-trigger
dispatch. The marker arm closes an empty marker-first database followed by late-seed repair. The immutable
guard rejects every UPDATE including same-value writes, and the retained guard rejects every DELETE.

This local inventory proves at most one structurally valid row, only before the exact marker, with immutable
retained history. It does not prove that one row exists. SQLite `STRICT` TEXT affinity, byte length, and NUL
checks are not a well-formed-UTF-8 validator; trusted pre-insert validation and byte-preserving fatal reopen
remain outside this fragment. The slice includes no seed or writer, consumer FK, service authentication,
reader/reopen, initializer, marker write, or canonical global manifest. The publication catalog is a required
earlier dependency but is not a fifth object owned here.

`[V]` On 2026-08-12, the named `service-principal-namespace-v12-schema` gate passed 46/46 across Node
`DatabaseSync` and `better-sqlite3`. It covers exact four-object SQL/manifest assertion, caller-owned install
rollback, one-column/sole-conflict-domain/no-index shape, byte/NUL domain plus malformed UTF-8 as an explicit
future-codec boundary, absent/non-Registry/exact-Registry marker states, same-key/different-key/multi-row/NULL
insert attacks, conflict-write/history forms with recursive triggers on and off, and missing/altered/extra/
case-varied/TEMP/attached-schema/database-list-shadow tamper. Kernel-owner 110/110, publication foundation 178/178, fresh-v12 root
43/43, ordinary-purpose 58/58, typecheck, and diff checks also pass as regression and compile/diff evidence.
The earlier whole-slice internal adversarial verdict
`SHIP_DECISION_49_LOCAL — P0:0 P1:0 P2:0 P3:0` applies to its predecessor bytes. The later database-list
hardening was independently reviewed on the changed bytes with P0/P1 zero without relabeling that verdict;
mandatory current-byte Fable remains pending.

This local pass cannot earn exact-one Registry composition, product, O12, or Stage 04 credit without trusted
seed -> consumers -> global assertions -> `registry:7` publication and completed exact reopen. The mandatory
current-byte Fable 5/high review and the broader integrated gate remain pending; Stage 04 and O12 remain
`NOT PASS`.

### 5.32 Decision #50 initializer-owned local service-seed seam

Decision #50 is
**ACCEPTED / LOCAL ZERO-SCHEMA-OBJECT SEAM IMPLEMENTED (24/24) / CURRENT-BYTE FABLE PENDING**. It freezes a zero-schema-object local
codec/write/assertion seam for the future `initializeControlPlaneV12` owner; it does not implement that
initializer or its transaction.

Before the future outer `BEGIN`, the trusted capture factory accepts only a JavaScript primitive string,
rejects lone surrogates before encoding, and enforces an exact Unicode-scalar UTF-8 value of 1..1,024 bytes
with no U+0000. It does not coerce, trim, normalize, case-fold, or require a prefix. Valid whitespace, line
breaks, U+FEFF, and byte-distinct NFC/NFD forms remain unchanged. Successful capture yields an immutable,
reusable opaque object identity backed by an owned exact-byte copy in a module-private `WeakMap`; look-alike
objects and structural casts do not prove capture. The token proves only same-module runtime capture
provenance, not service/caller authentication, and its raw bytes are not stored in a visible property.

The fresh write helper, under a caller-owned transaction, executes one fixed parameterized plain `INSERT`
into `main.platform_service_principals(service_principal_id)`. If prepare/bind/constraint/driver execution
fails, that error remains raw and no assertion query runs. After a successful insert, the helper immediately
invokes the same exact assertion within that transaction. Each assertion performs one unconditional,
unfiltered raw-BLOB `queryAll`, requires exactly one byte value, decodes with fatal UTF-8 and
`ignoreBOM: true`, proves byte-exact re-encoding and the stored domain, and then compares the retained bytes
with the token bytes. The immutable token remains reusable for later assertions.

The seam's semantic errors are exactly `INVALID_INPUT`, `CORRUPT_STORED_SEED`, and `SEED_MISMATCH`.
Prepare/bind/constraint/driver failures are not mapped into that taxonomy. It accepts no caller SQL or
conflict-policy spelling and owns no `BEGIN`/`COMMIT`/rollback, state/COMPLETE classifier, unknown-`COMMIT`
disposition, marker, consumer, global manifest, service authentication, Registry, or product composition.

`[V]` On 2026-08-12, the named `service-principal-seed-v1` gate passed 24/24. It covers frozen reusable token
and cross-module provenance, primitive/domain boundaries, exact fixed INSERT -> immediate assertion order,
raw SQL identity, exact unconditional query/cardinality/own-data-row/genuine-byte-view shapes, malformed
UTF-8/BOM/domain/mismatch classification, both SQLite drivers, repeated insert, and marker-first refusal.
Kernel owner 110/110, publication foundation 178/178, namespace 46/46, ordinary purpose 58/58, fresh-v12 root
43/43, typecheck, and diff checks passed. Independent adversarial review returned
`SHIP_DECISION_50_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary and does not replace the mandatory
current-byte Fable review.

No current gate can claim the future capture-before-`BEGIN` call order, initializer integration, exact-one
completed namespace, Registry/product, O12, or Stage 04. Mandatory current-byte Fable 5/high review and the
broader integrated gate remain pending; Stage 04 and O12 remain `NOT PASS`.

### 5.33 Decision #51 exact configuration-C replacement local fragment

Decision #51 is
**ACCEPTED / LOCAL TEN-OBJECT SLICE IMPLEMENTED (55/55) / CURRENT-BYTE FABLE PENDING**. The named dual-driver
gate passes 55/55. The independent current-byte internal verdict is exact
`SHIP_DECISION_51_LOCAL — P0:0 P1:0 P2:0 P3:0`; it is supplementary, and mandatory current-byte Fable
remains pending.

The markerless replacement inventory is exact and ordered: child `platform_agent_config_asset_refs` table,
parent `platform_agent_config_versions` table, child `no_replace`/`immutable`/`retained`, then parent
`no_replace`/`immutable`/`retained`/`creator_scope`/`references_complete`. Both tables are
`STRICT, WITHOUT ROWID` with no explicit index, default, generated column, or rowid. The child column order is
exactly `org_id, agent_id, config_version, asset_kind, asset_ordinal, asset_version_id, asset_digest`; its
conflict domains are the `(org_id, agent_id, config_version, asset_kind, asset_ordinal)` primary key and
per-kind asset-version UNIQUE. The parent order is exactly `org_id, agent_id, config_version, schema_version,
configuration_digest, configuration_json, tool_manifest_ref_count, skill_ref_count,
resolved_bundle_digest, created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms`;
its conflict domains are its three-column primary key, creator-assertion UNIQUE, and exact-C UNIQUE.

The exact five-column child-side asset FK interface and Agent FK are immediate. The child-to-future-parent FK and parent-to-
assertion FK are `DEFERRABLE INITIALLY DEFERRED`; nevertheless `creator_scope` requires the matching
assertion already exist and requires the exact Agent be `ACTIVE` with `next_config_version` equal to the new
version. The assertion must match organization, actor, `CONFIG_PUBLISH`, Agent, null Session, and trace.
`references_complete` checks each closed kind's actual count against its declaration and proves an empty set
for zero or min zero/max `n - 1` for a positive count; the child key makes the positive set contiguous. Child
`no_replace` additionally forbids late birth after the parent seal, and both `no_replace` guards enumerate
every primary/UNIQUE conflict domain before SQLite conflict handling. Every UPDATE and DELETE is refused.

SQLite FK equality uses the parent key's collations. This fragment therefore does not itself prove a byte-
exact asset parent: that requires the final asset relation's BINARY five-column UNIQUE and exact global
manifest. Local #51 tests exercise only unowned BINARY parent fixtures and earn zero parent-implementation,
retention, collation, or manifest credit.

This local SQL structure does not compute either semantic digest. “Reference child first” and “service seed
before consumers” mean row-birth order, not DDL order; the slice does not select or revise a kernel phase.
It replaces and cannot coexist with the old 76-object Registry core, with no migration, view, alias, fallback,
or dual read/write. The legacy resolved-configuration v1 codec and goldens cannot be reused; Decision #52's
19/19 pure-codec gate now implements v2 codec/golden semantics, while trusted writer, fixed read, and
completed control-plane reopen remain pending.

`[V]` The 55/55 suites cover exact ten-object order/SQL/rollback and physical shape, FK tuples/timing,
creator scope, zero/nonzero completeness, late-child and conflict/history closure, and local tamper including
TEMP, attached, and database-list shadows. Typecheck, diff checks, publication foundation 178/178, and
fresh-root 43/43 are green. This local gate does not prove current pointer/audit, global assertion consumption, remaining
service consumers or Registry, canonical global manifest, marker, initializer/unknown-`COMMIT` handling,
product composition, O12, or Stage 04. The mandatory current-byte Fable review and broader integrated gate
remain pending; Stage 04 and O12 remain `NOT PASS`.

### 5.34 Decision #52 Web identity/policy and configuration-v2 semantic contract

Decision #52 is **ACCEPTED / LOCAL CAPABILITY + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE
PENDING**. `[V]` The named capability gate passes 26/26 and the named pure-codec gate passes 19/19.

The current public identity/interaction boundary constructors and module-global provenance sets are replaced
by two independent same-realm pairs. Each factory owns one closure-private `WeakSet`; provider/application
code receives only its issuer, the narrow identity callback receives the matching identity acceptor, and Web
authority consumers receive the matching interaction acceptor. Pair and methods are frozen and expose no
brand, pair id, raw token, or serializable authority. Global constructors/acceptors are deleted with no
compatibility alias. The immediate migration retains the current identity and reusable
`(application_id, conversation_id)` payloads; an installation-aware payload is later and atomic, with no
optional field or dual protocol. Per-delivery event evidence remains a separate, later capability.

Identity acceptance precedes HMAC, id generation, and SQL. Interaction acceptance precedes selector checks,
trace/id generation, and SQL for the exact twelve current consumers named in Decision #52. Any cross-pair,
cross-kind, forged, copied, or foreign-module input must return `UNAUTHENTICATED`, execute zero SQL, and
leave zero DML.

The accepted final Web topology is OIDC Authorization Code + PKCE `S256`; one deployment organization and
application; one random database-owned installation retained on fresh publication and adopted only after
exact completed reopen; distinct configured admission and administrator OIDC GROUPs, with both required for
the initial administrator; single-use bounded server login transactions; a fresh Strict product cookie;
exact Origin plus session-bound CSRF; and immediate logout/local/actor/provider-expiry authority checks.
The browser never selects organization or installation authority. Conversations are server-created and
retained under `(org_id, application_id, installation_id, conversation_id)`.

Every interaction operation revalidates, in one snapshot/transaction, the ACTIVE Agent/conversation
allowlist plus an ACTIVE exact ACTOR/GROUP/ROLE action grant. Explanation order is ACTOR, then GROUP, then
ROLE, then smallest UTF-8 spelling, with no deny row. Administration never uses conversation entitlement; it
uses separately scoped organization/Agent grants and the fixed first-slice action vocabulary. Reads mint no
assertion. Each write mints one current actor assertion and closes one exact durable fact plus its action-
specific retained actor audit in the same transaction. Denial has no product side effect.

Configuration semantic schema remains one while the canonical and resolved domains become v2. Decision #52
fixes JSON key order and escaping, Unicode/no-normalization behavior, exact u32be framing, ordered Tool/Skill
reference records, lowercase SHA-256 output, content-only resolved hashing, closure-private canonical-token
provenance, owned frozen snapshots, byte-exact fatal stored reopen, four typed error codes, the exact API, and
three independent golden values. Caller capture occurs before `BEGIN`; transactional preparation accepts
only the proven token and real asset parents. No caller digest or resolved projection is authority.

Decision #52's accepted asset portion was direction only: future BINARY `STRICT, WITHOUT ROWID` parent/children,
authenticated service context plus actor/audit closure, child-first/deferred-parent content birth, parent-
last completeness, Decision #51's five-column parent key, content idempotency, and collision-fatal behavior.
Decisions #53 and #54 now separately freeze their exact local asset and identity-ingress schema/codec/crypto
contracts. Neither decision freezes an initializer, marker, operational route, or UI.

The accepted contract has no migration, legacy reader, alias, fallback, dual write, or repair path. The
26/26 evidence closes only Choice A's immediate provenance implementation over the current identity and
reusable `(application_id, conversation_id)` payload. The 19/19 evidence closes only Choice D's zero-SQL
pure codec, including the independent hard-coded goldens; it does not claim a Registry writer or completed
control-plane reopen. Independent current-byte internal verdicts are exact
`SHIP_DECISION_52_CAPABILITY_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_52_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`; they are supplementary, while mandatory current-byte
Fable remains pending. `platform-registry` 93/93, publication foundation 185/185, configuration-C 55/55,
typecheck, and diff checks pass as regression evidence.

Remaining Choice B/C identity-policy/OIDC operational schema and writers, installation-aware payloads,
product routes/UI, global manifest, marker pair, initializer, and completed control-plane reopen remain unimplemented. Decision
#53's local fourteen-object schema and pure-codec slices now pass 294/294 and 73/73 with independent
P0/P1/P2/P3-zero verdicts; their SQL reader/writer, audit reverse edge, publication, initializer, Runtime,
and UI surfaces remain `[U]`. Decision #54's local identity schema, pure crypto, and owner/replacement gates
now pass 32/32, 27/27, and 21/21 with exact integrated verdict
`SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0`; all of its operational/product surfaces remain
`[U]`. Mandatory current-byte Fable remains pending.
No real marker may be written and no product route may be exposed before its complete final graph exists.
These local slices earn zero product, O12, or Stage 04 credit; Stage 04 and O12 remain `NOT PASS`.

### 5.35 Decision #53 exact Agent-asset schema and Tool/Skill-v2 codec contract

Decision #53 is **ACCEPTED / LOCAL FOURTEEN-OBJECT SCHEMA + PURE CODEC SLICES IMPLEMENTED / CURRENT-BYTE FABLE PENDING**.
Boss accepted the
hash-pinned exact branch on 2026-08-13; the former preparation packet is `[R]` and superseded. This status is
a contract statement, not implementation or review evidence.

The accepted local schema is exactly three `STRICT, WITHOUT ROWID` tables followed by eleven guards, with no
application-owned index. Tool content and Skill file children are inserted through deferred parent edges;
the Agent-asset parent is inserted last and seals the exact direct byte total plus one Tool row or the dense
zero-based Skill file set. The parent freezes all primary/UNIQUE conflict domains, the BINARY Decision-#51
five-column interface, the per-Agent/kind content-idempotency selector, actor/assertion/executor attribution,
and exact `ASSET_PUBLISH` creator scope. No-replace/update/delete guards preserve all three histories. The
local creator guard does not authenticate the executor service and is not actor-audit reverse totality;
Agent/assertion/service parents and global collation/manifest closure remain external.

The accepted codec is one shared pure module with one typed `RegistryAgentAssetV2Error` contract and two
disjoint private provenance maps. Tool-v2 freezes its versioned scalar-only shape, canonical JSON and strict
`{{name}}` grammar, deterministic diagnostic precedence, exact aggregate-byte preflight, byte-exact stored
re-emission, and T1–T5 framed digests. Skill-v2 freezes raw stored path bytes, NFC/path/U+FEFF/mode topology,
closed scalar frontmatter, untrimmed body, ordered nonduplicate allowed-tools, no redundant per-file size,
byte-exact stored parsing, and S1–S7 framed digests. Pure stored parsers are not SQL readers, and neither
codec is a Runtime invocation/loader contract.

`[V]` The named schema gate passes 294/294 across Node `DatabaseSync` and `better-sqlite3`; the named pure-
codec gate passes 73/73. Independent current-byte internal verdicts are exact
`SHIP_DECISION_53_SCHEMA_LOCAL — P0:0 P1:0 P2:0 P3:0` and
`SHIP_DECISION_53_CODEC_LOCAL — P0:0 P1:0 P2:0 P3:0`. Configuration-v2 19/19, `platform-registry` 93/93,
publication foundation 185/185, typecheck, and diff checks pass as regressions. These verdicts are
supplementary; mandatory current-byte Fable remains pending. Fixed SQL reader/writer, content-idempotency
transaction, actor-audit carrier/reverse completeness, authorization, id/time minting, global manifest,
marker, initializer, completed reopen, configuration integration, Session/Runtime invocation, Admin API/UI,
Stage 04, and O12 remain `[U]`, unimplemented, and zero credit. Fresh v12 has no historical asset table,
v1 digest, migration, alias, dual reader/write, fallback, or repair path.

### 5.36 Decision #54 exact identity-ingress schema and pure-crypto contract

Decision #54 is **ACCEPTED / LOCAL FOUR-TABLE/EIGHTEEN-OBJECT IDENTITY SCHEMA + PURE CRYPTO SLICES
IMPLEMENTED / CURRENT-BYTE FABLE PENDING**. Boss accepted the hash-pinned exact branch on 2026-08-14; the
former preparation packet is `[R]` and superseded. The local markerless fragment is exactly four `STRICT,
WITHOUT ROWID` tables followed by fourteen no-replace/revoke-only/immutable/retained/scope/completeness
guards. It retains the one-installation verifier, HMAC-v2 Actor/provider lookup, terminal revoke-only Actor
state, child-first GROUP/ROLE subjects, and parent-last auth-session token/CSRF and subject seal. It stores
no raw provider subject, browser secret, root/derived key, or text digest alias.

The pure module owns a one-use exact 32-byte root capture, four RFC 5869 HKDF-SHA256 domains, the six-way
installation/callback/request capability-material split, factory-private provenance, canonical `was2_` and
`csrf2_` credentials, bounded-before-encode fields, constant-time verifier/CSRF comparison, owned mutable
scratch clearing, and the two pinned independent vectors. It imports no SQL, Registry, OIDC, HTTP,
filesystem, process, network, Runtime, dynamic loader, or compatibility surface.

`[V]` The named schema, pure-crypto, and source-owner/historical-replacement gates pass 32/32, 27/27, and
21/21. Publication foundation 199/199, fresh-root 43/43, service namespace 46/46, seed 24/24,
configuration-C 55/55, configuration-v2 19/19, Agent assets 294/294 + 73/73, Web capability 26/26,
`platform-registry` 93/93, typecheck, and diff checks are green with zero skip/todo. Independent crypto,
schema, and integrated code/test reviews report P0/P1/P2/P3 zero; the exact integrated verdict is
`SHIP_DECISION_54_CODE_AND_TEST_BYTES — P0:0 P1:0 P2:0 P3:0`. This is supplementary evidence; mandatory
current-byte Fable remains pending.

This local evidence proves no SQL reader/writer; installation, Actor, or session minting transaction;
OIDC/provider/login/callback/route/cookie; concrete secret adapter; initializer/reopen/global manifest;
policy/grant/allowlist graph; Agent/config/asset Admin UI; CLI/Connections/tokens; Runtime integration; Stage
04; or O12. All remain `[U]`, unimplemented, and zero credit. A valid local HMAC is not authentication or
authorization, and a markerless fragment is not a published control plane. Fresh v12 has no historical
identity-ingress migration, alias, dual read/write, fallback, or repair path.

## 6. Closure rule

This record may change to `PASS` only after owner-run aggregate gates pass, every reviewer P0-P3 is corrected,
each new or corrected slice receives an exact read-only Claude Code `claude-fable-5` / high review, and a final
integrated Fable 5/high review finds no unresolved P0/P1/P2/P3. Historical Fable 5/high verdicts remain valid
evidence only for the exact bytes they reviewed. Opus reviews are supplementary evidence and are not
relabeled as mandatory Fable reviews. Passing this Stage 04 record will still not pass either release
checkpoint by itself.
