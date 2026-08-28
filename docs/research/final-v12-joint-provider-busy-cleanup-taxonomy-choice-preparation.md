# Final-v12 joint-provider BUSY and cleanup taxonomy choice preparation

**Status:** `[A] RESEARCH-ONLY / DECISION-NEUTRAL / NO NATIVE OPTION, ERROR, API, SQL, SOURCE,
PATH, HASH, DTO, TEST, OR IMPLEMENTATION AUTHORITY / STOPPED`.

`[M]` This preparation answers one bounded question: if a later Boss-confirmed topology introduces a joint
provider, what finite acquisition, transaction-end, cleanup, terminal-replay, shutdown, concurrency, and
reentry choices must the next exact packet close without losing primary outcome or resource ownership?

`[M]` The labels in this file are closed:

- `[M]` is a current-byte fact, an accepted input, or a direct mechanical consequence of one;
- `[C]` is a finite viable candidate or a mechanism-independent lower-bound recommendation that still needs
  later exact confirmation; and
- `[A]` is diagnostic evidence, an unsafe/rejected alternative, an unresolved exact choice, or a downstream
  evidence gate.

No other evidence label is used. A `[C]` lower bound is not an exact product selection. Silence, automatic
continuation, acceptance of an earlier packet, or a probe result selects no candidate in this file.

## 1. Authority snapshot, status, and precedence

`[M]` Snapshot date is 2026-08-21. Counts are raw LF counts and regular-file bytes.

| Input | SHA-256 | LF / bytes | Authority use |
|---|---|---:|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4,381 | Boss confirmation, first principles, no compatibility, adversarial review |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 | ownership, trusted state, and fail-closed boundaries |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | 5,737 / 444,845 | accepted native transaction, dual-driver handoff, and initializer-specific contention rules |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 | raw-alias, COMMIT-cutline, primary-outcome, and cleanup exclusions |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 | non-conflicting transaction, retry, and shutdown constraints |
| prerequisite semantic packet | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | 649 / 48,916 | accepted U6 fresh private classifier, U11 role/opener boundary, and U16 dual-driver handoff semantics |
| prerequisite semantic receipt | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | 46 / 3,595 | exact acceptance boundary for those research semantics; no literal or implementation authority |
| accepted literal-completion packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | 1,351 / 82,844 | accepted R owner and aggregate semantics; no joint-provider lifecycle bytes |
| literal-completion receipt | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | 69 / 3,791 | ordered continuation only within the accepted branch |
| native transaction feasibility | `254539e38347081944b1067179fa04b5001f295dfb69b01bcf804cc9d517a176` | 1,006 / 53,447 | research-only dual-driver primitive and close diagnostics |
| dual-driver RED preparation | `52805fafe1e10f06ad3826d7103685943d11a0f19aadaff8355c3ce39641836a` | 901 / 56,488 | research-only selection-independent state, fault, race, and cleanup oracle |
| topology choice preparation | `b54449298130b786c4a79502fb3211db9c7200043d00bca606c59526b1192d13` | 580 / 45,045 | reviewed finite topology analysis; no selected topology |
| provider feasibility preparation | `85a8313d032c0938d2bbf7ed23183cc85e23c25d87e63c76c8c0e823070efde7` | 431 / 33,456 | reviewed feasibility and lock-domain diagnostics; no lifecycle selection |
| owner/DAG gap audit | `5be67f4cd93a99505a26ae9f87dbdab93c86c9acf71930c31d9d019ab1a88350` | 487 / 38,203 | reviewed owner, temporal-cut, and composition constraints |
| task-supplied topology confirmation predecessor identity | `f3dd29d1782741ca366d988cab3e197f7494e6e7d4864c8ec9c439cac385015f` | 525 / 42,513 | reviewed but **unaccepted conditional analysis only**; not the current path bytes and not authority to instantiate a joint provider |
| last frozen T1 confirmation predecessor | `f1adc3f79701d869d9ded823aba67166c8a74368e96953f64881990ac405d2cd` | 530 / 43,449 | superseded unaccepted analysis with an independently found prohibited-input pin; diagnostic history only, not current-path authority |

`[M]` Precedence remains core principles, latest accepted living decision, non-conflicting buildable
specification, falsified exclusions, accepted packet plus receipt, and only then a later explicitly accepted
overlay. Research preparations and probes cannot upgrade themselves through agreement.

`[M]` Accepted parents fix only their stated subset: a fresh closure-private, auth-free, non-disclosing
unknown-`COMMIT` classifier; private role/opener ownership; no blind retry; and the Better-before-Node handoff.
They do not mechanically fix lazy configured-provider lifetime, terminal provider failure, attempt-all cleanup,
primary-before-subordinate cleanup ordering, the complete same-stack carve-out, or shutdown behavior for a new
joint provider. This preparation treats those additional properties only as `[C]` lower bounds or `[A]` forks.

`[A]` The task-supplied `f3dd29...` and frozen `f1adc3...` predecessors remain unaccepted. The current T1 path
has moving replacement bytes awaiting independent review and is deliberately not pinned here. This file may
conditionally analyze a proposed joint provider but cannot call that provider selected, release the
pre-existing complete-signature HOLD, or authorize implementation.

`[A]` Candidate compatibility is explicit: if Boss later accepts an independently reviewed T1 whole-SHA whose
branch selects B4-once, provider-terminal, never-retry, and reentry-reject lower bounds, that branch eliminates
completed-reopen `A2`, `A3`, and `A4` and narrows reentry to `R0`. `A2`-`A4`, `R1`, and `R2` cannot enter the
same exact packet as that accepted branch. Retaining any of them first requires rejection or separately
reviewed supersession of the conflicting topology lower bound.

## 2. First-principles problem and ownership ledger

`[M]` A cleanup policy is correct only if it answers four independent questions at every cut:

1. did the provider obtain ownership of a native target;
2. did the provider dispatch and thereby own a native transaction-start attempt, or did a target arrive with
   foreign/invalid transaction state;
3. did any semantic contribution run or establish a primary outcome; and
4. which cleanup actions remain safely owned and not yet attempted?

`[M]` BUSY is not a semantic verdict. It is one possible native acquisition disposition whose meaning depends
on driver, exact operation phase, ownership transfer, native transaction state, and the later-frozen error
tuple. Message text, elapsed time alone, or a generic catch branch cannot classify it.

`[C]` The next exact packet should carry an internal ownership ledger with at least these logical facts,
regardless of names or representation:

```text
opener dispatched / returned
native target ownership transferred / not transferred
provider transaction start not dispatched / dispatched / returned
native state false|true|unavailable and provider-start ownership
roles minted / invalidated
semantic contribution not started / started / terminal
transaction end not attempted / attempted
native close not attempted / attempted
terminal disposition retained
```

`[C]` The ledger is a proof obligation, not a DTO or API recommendation. It must not escape, and no caller may
set or infer its fields.

`[M]` Ownership cuts are distinct:

| Cut | Native ownership | Transaction possibility | Mechanically safe cleanup responsibility |
|---|---|---|---|
| opener throws before returning a target | none transferred | none through that target | provider must not invent a close |
| opener returns a target but adoption/transfer has not completed | still controlled by the later exact transfer protocol | no provider-owned transaction | provider must not close a possibly foreign target |
| clean-target ownership transfer completes; policy check or role preparation fails before provider start | provider-owned | observed false | provider invalidates any minted role, then closes once; no transaction end |
| incoming target is active or state-unavailable before provider start | depends on the later exact validation/transfer cut | foreign or invalid, not provider-started | admit no role/read; the exact transfer owner disposes once; joint provider does not end a transaction it did not start |
| transaction-start dispatch fails with observed state false | provider-owned | false | invalidate, omit native end, close once |
| transaction-start dispatch fails with state true | provider-owned | true | invalidate, attempt the selected nonpublishing failure-end once, then close once |
| transaction-start dispatch fails with state unavailable | provider-owned | uncertain after dispatch | invalidate, attempt the selected nonpublishing failure-end once, then close once |
| transaction-start returns but state is false or unavailable | provider-owned | false or contract-uncertain | admit no role use; invalidate, use the false/uncertain cleanup branch, then close once |
| transaction-start returns and state is active | provider-owned | true | all later exits require invalidate, explicit end attempt, then close |
| native close has been attempted | terminal regardless of throw/return | must not be recovered by a second close | cache terminal disposition; perform zero later native cleanup |

`[A]` Whether transfer occurs at opener return, at a separate adoption acceptance cut, or through another fixed
construction-only mechanism remains an exact carrier choice. The table prevents authority laundering across
that cut; it does not choose its spelling.

`[C]` For every returned target, the transfer protocol must name exactly one cleanup owner at every cut. A
target cannot have zero owners or two owners. Acceptance requires a clean outside-transaction target; finding
active or unavailable state before provider-start dispatch is an adoption-contract failure, not permission for
the joint provider to roll back a foreign transaction. The exact validation side and no-SQL disposer remain
later choices. If transfer-owner disposal fails, that exact failure must be retained after the adoption primary
rather than hidden or misreported as joint-provider native ownership.

## 3. Disposable dual-driver diagnostic ledger

`[A]` Three probe designs were exercised through five stdin-only Node process invocations. Two invocations
produced complete matrices. One exploratory assertion stopped on an unexpected result, one invocation failed
module resolution before creating scratch state, and one partial harness exposed an uncaught expected
query-only error; those three supplied no product credit. Every created OS-temporary directory and database
was removed in `finally`.

`[A]` The diagnostic runtime was Node v24.15.0, `node:sqlite` with SQLite 3.51.3, and the repository-pinned
`better-sqlite3` 13.0.3 with SQLite 3.53.4. Version equality is not an invariant.

`[A]` Complete observations were:

1. on existing OS-read-only targets, a plain deferred transaction start returned on both drivers, native
   transaction state became true, reads succeeded, and both explicit success-end and failure-end controls
   returned state to false;
2. while one writable connection held a strong writer acquisition, a second writable zero-wait contender
   failed on both drivers, but the tuples diverged: Node exposed `ERR_SQLITE_ERROR` plus numeric SQLite code 5,
   while Better exposed `SQLITE_BUSY` without the same own numeric fields;
3. under that writer schedule, existing OS-read-only connections could still start a deferred transaction and
   read on both drivers, so writer contention did not mechanically imply joint-reader acquisition BUSY;
4. closing an active read transaction returned on both drivers, but a second close threw on Node and returned
   on Better; this is a negative portability control, not a product second-close protocol;
5. on OS-read-only opens, the scratch strong transaction-start command returned on both drivers, a later DML
   control failed as read-only while native transaction state remained true, and explicit failure-end cleared
   it; and
6. on writable opens with connection-level `query_only` enabled, that same scratch strong start failed on both
   drivers and native transaction state stayed false.

`[A]` Items 5 and 6 prove that OS open mode, connection policy, and concrete transaction-start mechanism are
orthogonal. They do not select the scratch `BEGIN IMMEDIATE` command, any exact read-transaction start, any
connection option, or any outward error. In particular, a successful strong start on an OS-read-only target
does not prove that the mechanism has minimum lock authority, and a `query_only` rejection does not prove that
every read snapshot must use another exact command.

`[A]` Driver messages were recorded only to diagnose the harness. No candidate below branches on a message.
The divergent tuples require exact per-driver evidence before a BUSY family can be recognized.

`[A]` These were same-process disposable diagnostics, not production VFS, journal, canonical-target, opener-
inventory, cross-process, crash, or scheduler evidence. Their only credit is to falsify driver-tuple equality,
portable native close idempotence, and any claim that OS-read-only, `query_only`, and transaction-start mode
are interchangeable.

## 4. Finite acquisition and BUSY-policy choices

### 4.1 Where acquisition can fail

`[M]` Opener dispatch, target return, ownership transfer, connection-policy verification, fixed role
construction, transaction-start dispatch, and transaction-start return are separate failure cuts. A later
packet that reports only "begin failed" cannot prove ownership or cleanup.

`[C]` A BUSY policy may be applied only after the exact packet fixes all of these dimensions:

- the driver and exact native error tuple, without message inference;
- the precise operation and before/after-dispatch cut;
- whether a target is owned;
- observed native transaction state;
- whether any role, read, or semantic contribution ran; and
- the shutdown/admission state at the retry boundary.

### 4.2 Finite policy families

`[C]` The families below describe four finite axes: outer admission, one native call's wait behavior,
provider-local fresh-attempt retry, and a later wholly new logical invocation. They are not silently exclusive:
for example, `A2` must state whether each attempt is immediate or uses `A1`, and `A3` must state which policy
runs after dequeue. The next packet must freeze one coherent tuple and one total timing bound.

| ID | Candidate | Viability and authority cost |
|---|---|---|
| `A0` | immediate/zero-wait fail-closed acquisition failure; no provider-local retry | `[C]` Minimum scheduling authority. Exact native option and outward failure still need selection. |
| `A1` | one native wait/timeout policy on one acquisition call | `[C]` Viable only after exact driver option and blocking/shutdown behavior freeze; a synchronous call may outlive the nominal decision budget. |
| `A2` | bounded provider-local retry of the complete acquisition attempt | `[C]` Viable only for an exact-recognized structured contention disposition before role/read/contribution use; each failed owned target must fully clean up, and every retry uses a fresh target plus fixed monotonic budget and spacing. |
| `A3` | provider-external admission queue or serializer | `[C]` Mechanically possible but adds fairness, cancellation, queue lifetime, and shutdown authority; not a minimum lower bound. |
| `A4` | caller-visible retry of a wholly new logical invocation | `[C]` Possible only if a later accepted API defines new-invocation identity and authorization; it cannot reset or reuse a terminal physical session. |
| `A5` | resume or retry the same session after transaction state is uncertain, a read ran, or any semantic contribution began | `[A]` Reject: it permits mixed snapshots, double dispatch, stale roles, or a second close. |
| `A6` | retry any error whose message contains a contention phrase | `[A]` Reject: messages are not authority and the two drivers expose different structured tuples. |
| `A7` | copy the initializer's five-second/ten-millisecond loop | `[A]` Reject as a mechanical default: that accepted budget belongs to markerless WAL preflight and peer-convergence classification, not to this joint provider. |

`[C]` Phase applicability is finite and must be frozen independently of the outward error:

| Acquisition cut | Potential viable family | Cleanup/retry boundary |
|---|---|---|
| opener fails before target return | `A0`; `A1` if the exact opener call owns a native wait; `A2` with a later fixed budget | no provider-owned target to close before a fresh attempt |
| target returned but transfer incomplete | `A0`; any `A2` retry only through the exact transfer owner | joint provider cannot close or reuse the possibly foreign target |
| incoming target is active/state-unavailable before provider start | `A0` terminal for that target; later new invocation only under `A4` | exact transfer owner disposes once; joint provider issues no transaction end |
| provider owns target, transaction known false | `A0`; `A1` at a later acquisition call; `A2` only after invalidation and successful one close | cleanup failure makes the attempt terminal |
| transaction-start call/failure, native state false | `A1` may govern that one call; after failure use `A0`, or `A2` only after successful one close | no transaction end; fresh target on retry |
| transaction-start call/failure, state true or unavailable | `A1` may have governed that one call; after failure use `A0` terminal fail-closed | attempt one nonpublishing failure-end, then close; no retry because state is true/uncertain |
| any role use, read, or semantic contribution began | `A0` terminal fail-closed | no acquisition retry or resume under any family |
| whole logical invocation has terminalized before semantic work | `A4` only under a separately accepted new-invocation contract | no target, role, error, or success-bit reuse |

`[C]` Mechanism-independent acquisition lower bounds are:

1. unknown or unrecognized acquisition failure fails closed and is not retryable by default;
2. no retry may reuse a native target whose ownership, transaction state, or close outcome is uncertain;
3. no retry may occur after the first owner read, role use, or semantic contribution;
4. an owned failed attempt is invalidated and cleaned exactly once before any fresh attempt; retry is
   ineligible if any required cleanup failed or close did not return normally;
5. a fresh attempt cannot inherit roles, statements, snapshot state, or success bits from the prior one; an
   operation-private attempt ledger may retain prior provisional contention objects only under `A2`;
6. shutdown fencing is rechecked at the boundary between attempts; and
7. exact BUSY/LOCKED family membership, timeout, retry budget, spacing, clock, interruption semantics, outward
   error, and source location remain Boss choices.

`[C]` `A2` requires a separate provisional-attempt disposition. Only exact-recognized contention before any
role/read/contribution, followed by complete successful cleanup, may enter it. That object does not become the
outward operation primary and does not poison a later successful attempt, but it remains private evidence in
attempt order. An unknown tuple or any cleanup failure is immediately terminal. On exhaustion, `D-A` must
freeze which attempt failure becomes the operation primary and how every other retained attempt object remains
subordinate. Without that exact rule, `A2` is ineligible and the first acquisition failure is terminal.

`[A]` This preparation does not select an `A0`-`A4` tuple. The next exact packet must choose every applicable
axis, reject incoherent combinations, prove one total timing budget, or prove why the joint provider has no
BUSY-sensitive acquisition cut.

### 4.3 Conditional phase constraints on the candidate set

`[C]` This preparation recommends that the ACTIVE unknown-`COMMIT` carve-out permit no Promise turn,
microtask, timer, callback, queue, retry, later API, detached call, or shutdown path to reach classification.
Under that Boss-selected lower bound, `A2`, `A3`, and `A4` are not viable for ACTIVE. Its unresolved acquisition
set is limited to `A0` or one synchronous `A1` native-call wait that remains on the original stack; the exact
choice and bound are still open.

`[C]` For completed reopen, `A0`, synchronous `A1`, and pre-read fresh-attempt `A2` remain finite candidates;
`A3` or `A4` would add separate queue/new-invocation authority and require an explicit material choice. Root
does not gain aggregate-retry authority. Any phase difference must be fixed by construction and cannot be a
caller-selected mode on one public provider surface.

`[A]` The completed-reopen `A2`-`A4` candidates remain available while no accepted T1 topology rejects them.
Whole-SHA acceptance of an independently reviewed B4-once/provider-terminal/never-retry branch eliminates all
three; retaining any one then requires a new reviewed topology confirmation before any exact D packet. Under
that accepted branch, completed-reopen acquisition is limited to `A0` or one synchronous `A1` call.

## 5. Finite read-transaction end choices

`[M]` The accepted unknown-`COMMIT` rule forbids rollback on the ambiguous configured writer. Every end choice
in this section conditionally concerns only a distinct fresh joint **read** target, never that writer. Target
identity and call traces must prove the separation; shared wording such as "current connection" is
insufficient.

### 5.1 Success path

| ID | Candidate | Disposition |
|---|---|---|
| `S0` | explicit nonpublishing end on successful read session | `[C]` Viable if the exact primitive is proven read-only/nonpublishing and leaves native state false. |
| `S1` | explicit success-style end on successful read session | `[C]` Viable only after exact query-only and no-DML closure proves it cannot publish; normal return and state false are required. |
| `S2` | choose the end primitive from observed state at cleanup time | `[C]` Viable only with a frozen deterministic rule; it must not turn a prior semantic failure into a publishing path. |
| `S3` | omit explicit end and rely on connection close | `[A]` Reject: it hides the transaction-end cut, prevents independent fault/order evidence, and confuses close with transaction authority. |
| `S4` | invoke both end primitives or retry one after failure | `[A]` Reject: it introduces a second transaction command and can erase the first failure cut. |

### 5.2 Failure path

| Transaction state after failure | Required lower-bound behavior | Exact choice still open |
|---|---|---|
| observed false | skip native transaction end; proceed to close once | exact state access and assertion |
| observed true | attempt one frozen nonpublishing failure-end, then close once even if end fails | exact end primitive and error carrier |
| unavailable or ambiguous after transaction-start dispatch | fail closed; attempt one frozen nonpublishing failure-end, then close once | exact end primitive and state-access evidence carrier |
| end dispatch throws but state is false | retain end failure and still close once | whether state false changes error classification |
| end dispatch throws and state is true/unavailable | retain end failure and still close once; never issue a second end | exact terminal classification |
| end returns but state is true/unavailable | treat the end contract as failed and still close once; never issue a second end | exact state-mismatch classification |

`[C]` If native transaction state is unavailable after transaction-start dispatch, the minimum fail-closed
policy is `U0`: attempt the selected nonpublishing failure-end once and then close. `U1`, direct close without
an end attempt, and `U2`, retry state access or try both end paths, are rejected. This does not issue an end
when the ledger proves that transaction-start dispatch never occurred or native state is false.

`[C]` Mechanism-independent end lower bounds are:

1. invalidate every session role before any transaction-end attempt;
2. explicitly attempt exactly one selected nonpublishing failure-end whenever native state is active or
   unavailable after transaction-start dispatch; no state is inferred from an error message;
3. a semantic failure may not trigger an end path that can publish writes;
4. native state must be false after a normally returned end before outward success remains eligible;
5. end failure never suppresses the later one native close attempt; and
6. the exact success end, failure end, state accessor, command text, dispatch wrapper, and error mapping remain
   Boss/exact-packet choices.

`[A]` The probes show that both explicit end families can terminate one scratch read transaction. They do not
decide `S0`, `S1`, or `S2`, and they do not prove production no-DML closure.

## 6. Cleanup ordering and attempt semantics

`[C]` The minimum safe cleanup order is one-way and attempt-all:

```text
invalidate every minted session role
-> if transaction is active or uncertain after start dispatch, attempt the one selected transaction end
-> attempt native close once for the safely owned target
-> retain immutable terminal disposition
```

`[C]` This is a mechanism-independent order recommendation. It does not choose role representation,
statement finalization, transaction command, connection method, exception type, or outward close API.

`[C]` Capability invalidation has a non-fallible authority cut: every minted role is first irreversibly fenced
from further use by provider-private state. Only then may any fallible role-owned teardown run. A reported
"invalidation failure" below therefore means teardown evidence failed after the authority fence; it never
means the role remained callable.

`[C]` Required attempt rules are:

- mark a cleanup stage attempted before calling callback-capable or throwing native code;
- continue to the next safely owned stage after an earlier cleanup failure;
- call no invalidated role and run no semantic contribution during cleanup;
- issue no second transaction end and no second native close, even when the first throws before or after its
  underlying native effect;
- never hot-replace, pool, reopen, or return an uncertain target; and
- make the physical session terminal after close attempt, not after close success.

`[A]` Unsafe alternatives are end-before-invalidate, close-before-end, stop-on-first-cleanup-failure, parallel
cleanup, best-effort unobserved cleanup, and retry-after-throw. Native second-close divergence is evidence for
the exactly-once bound; it is not permission to add a product-level second-close branch.

`[A]` The observed statement bindings expose no portable statement finalizer surface. A later exact packet may
include only cleanup capabilities proven to exist and be safely owned; it cannot invent a statement-finalizer
slot to make the attempt list look symmetric.

## 7. Primary and subordinate failure taxonomy

### 7.1 Primary selection

`[C]` This preparation recommends preserving an existing operation or durable-outcome primary against cleanup
replacement. When a future joint classifier is entered from ambiguous `COMMIT`, its primary at entry remains
`COMMIT_OUTCOME_UNKNOWN`; classifier open, adoption, policy, start, query, and cleanup failures remain
subordinate diagnostic evidence. Only a complete exact classifier verdict may replace unknown; an unavailable
or incomplete classifier never does. Boss must select this lower bound before an exact joint-provider packet
may treat it as authority.

`[C]` The joint-provider lower bound should apply the following priority without fixing a public error shape:

1. if a semantic operation/durable-outcome primary exists, preserve that exact primary identity or exact
   accepted semantic classification;
2. otherwise, when no durable-outcome primary already exists, a terminal or exhausted
   opener/adoption/acquisition failure is the operation primary; an `A2` provisional contention disposition
   follows §4.2 instead and never silently becomes or disappears from the operation primary ledger;
3. otherwise, if all semantic work succeeded but required invalidation/end/close fails, outward success is
   suppressed and the termination failure becomes primary; and
4. every additional cleanup failure is subordinate in cleanup-attempt order.

`[C]` Every retained native or injected error object must retain identity inside the later-frozen private
carrier. Message concatenation, code normalization across drivers, or choosing the last failure loses
evidence.

### 7.2 Finite carrier families

| ID | Candidate carrier family | Disposition |
|---|---|---|
| `F0` | outward primary object/classification plus one private ordered cleanup collection | `[C]` Viable; exact attachment/cause mechanism remains open. |
| `F1` | one ordered aggregate whose first element is the primary and remaining elements are cleanup | `[C]` Viable only if it does not replace an accepted primary identity or outward semantic class. |
| `F2` | operation surface reports primary; administrative terminal surface separately replays retained cleanup failure | `[C]` Viable only after exact operation/close/shutdown surfaces freeze. |
| `F3` | first cleanup failure replaces semantic/acquisition primary | `[A]` Reject. |
| `F4` | last failure wins | `[A]` Reject. |
| `F5` | log or drop subordinate failures | `[A]` Reject: loses required identity/order evidence. |
| `F6` | flatten failures into one message or map both drivers by message | `[A]` Reject. |

`[A]` This preparation does not select `AggregateError`, `cause`, a DTO, a return union, a thrown class, or a
field order. Those are exact packet choices after the outward surface and terminal replay contract are fixed.

## 8. Terminal replay identity choices

| ID | Candidate | Viability |
|---|---|---|
| `T0` | cache and replay the same terminal failure object by object identity | `[C]` Strongest identity oracle and consistent with existing provider patterns, but not automatically selected for a new surface. |
| `T1` | cache one immutable terminal outcome record and reconstruct outward errors without native work | `[C]` Possible only if exact API deliberately does not promise outward object identity and the record preserves every underlying identity privately. |
| `T2` | retain one settled completion and make later callers join/observe it | `[C]` Possible for an asynchronous administrative surface; exact Promise/synchronous choice remains open. |
| `T3` | retry end/close or reopen in order to obtain a cleaner later result | `[A]` Reject. |
| `T4` | successful later close erases an earlier close failure | `[A]` Reject. |

`[C]` Mechanism-independent terminal lower bounds are:

- terminal means zero later opener, role, transaction, or close work;
- the first terminal disposition is immutable and cannot be healed by time or a later call;
- replay preserves semantic primary, underlying failure identities, and cleanup order;
- concurrent terminal observers cannot construct competing dispositions; and
- exact outward identity (`===` versus stable reconstructed carrier), synchronous/Promise completion, and
  close/shutdown surface remain Boss choices.

`[C]` Administrative replay and ordinary operation admission are separate. A successfully terminalized
administrative surface may later be an idempotent no-op if selected, while every later ordinary operation must
still reject without native work. After terminal failure, the exact packet must choose which retained failure
each surface observes; it cannot rerun cleanup to manufacture an answer.

## 9. Shutdown, concurrency, and reentry families

### 9.1 Physical-session concurrency

`[C]` One physical session may have at most one admitted semantic operation. No second call may share its raw
target, transaction, roles, snapshot, or cleanup ledger.

`[A]` Whether a future provider is one-shot, constructs one fresh physical session per logical invocation, or
is itself terminal after one call remains coupled to the unaccepted topology/lifecycle packet. None of those
provider-lifetime shapes changes the one-operation-per-physical-session lower bound.

### 9.2 Reentry

| ID | Candidate | Disposition |
|---|---|---|
| `R0` | reject nested/reentrant invocation before opener or native work | `[C]` Minimum-authority choice. Exact error remains open. |
| `R1` | join the already admitted operation | `[C]` Possible only for an exact same logical identity and an API that defines joining; adds retained-completion authority. |
| `R2` | queue nested work for a later fresh session | `[C]` Mechanically possible but adds queue and shutdown semantics. |
| `R3` | permit nested use of current roles/transaction | `[A]` Reject: breaks fixed contribution order and cleanup ownership. |
| `R4` | let a callback trigger close/shutdown underneath the current native call | `[A]` Reject. |

`[C]` This preparation recommends that the ACTIVE same-stack branch permit neither joining nor queuing, so only
`R0` remains viable there if Boss selects that lower bound. `[A]` For a non-ACTIVE future provider shape,
`R1`/`R2` remain decision-neutral candidates while no accepted T1 topology rejects them; whole-SHA acceptance
of an independently reviewed reentry-reject branch also narrows that provider to `R0`.

`[C]` Reentry detection must cover opener, ownership transfer, policy check, role construction/use,
invalidation, transaction end, native close, error aggregation, and terminal replay hooks. A rejected nested
call performs zero native work and cannot alter the outer ledger.

### 9.3 Shutdown cuts

`[C]` Mechanism-independent shutdown lower bounds are:

1. shutdown establishes one admission fence before observing active work;
2. an invocation linearized before the fence owns its normal invalidate/end/close sequence; shutdown may not
   close the target underneath it;
3. an invocation after the fence rejects before opener dispatch;
4. shutdown waits for or synchronously drains admitted work according to the later-frozen surface, then
   observes the one retained terminal disposition;
5. concurrent shutdown observers join/observe one disposition and never duplicate cleanup;
6. a synchronous native wait cannot be made safe by claiming that a JavaScript timeout interrupted it; and
7. post-terminal shutdown performs zero native work.

`[C]` If `A2` were later selected, an admitted operation may finish cleanup of its current failed attempt after
the shutdown fence, but it may not begin the next fresh acquisition attempt. Queued but not yet admitted work
is likewise outside the fence and cannot open a target.

`[A]` Exact lifecycle state names, lock/atomic mechanism, Promise use, cancellation behavior, busy wait,
shutdown method, root call order, and outward error remain later choices. Timeout alone never authorizes
forced close of an in-flight synchronous call.

## 10. Failure-state matrix

`[M]` The next exact packet and later RED must preserve these rows separately; combining them into a single
"cleanup failure" case loses ownership and transaction evidence.

| State/cut | Primary at entry | Owned target / txn | Required lower-bound attempts | Success eligibility / terminal replay |
|---|---|---|---|---|
| `D0` before opener | none | none / false | none | no success; no native replay |
| `D1` opener throws, no ownership | opener failure | none / false | retain primary; no close | terminal attempt; no invented cleanup |
| `D2` target returned, transfer not complete | adoption/transfer failure | governed by transfer protocol / false | provider closes nothing it does not own | no success; transfer owner remains explicit |
| `D3` owned target; checks or role mint fail; txn false | acquisition failure | owned / false | invalidate minted roles; close once | no success; retain cleanup subordinate |
| `D3a` incoming target active/state-unavailable before provider start | adoption-contract failure | exact transfer owner / foreign or invalid txn | admit no role/read; transfer owner disposes once; joint provider issues no end | no success; no ownership laundering |
| `D4` start dispatch fails; state false | start failure | owned / false | invalidate; close once | no success; no transaction end |
| `D5` start dispatch fails; state true | start failure | owned / true | invalidate; one failure-end; close once | no success; end/close subordinate |
| `D5a` start dispatch fails; state unavailable | start failure | owned / uncertain | invalidate; one nonpublishing failure-end; close once | no success; no state inference from text |
| `D5b` start returns; state false/unavailable | start-contract failure | owned / false or uncertain | admit no owner work; invalidate; false/uncertain branch; close once | no success; no retry |
| `D6` txn active; required manifest nonempty; no semantic contribution started | exact pre-use/termination primary remains a later choice | owned / true | invalidate; one selected end; close once | no outward success; zero contributions cannot complete a joint invocation |
| `D7` required contribution or classifier query fails | pre-existing `COMMIT_OUTCOME_UNKNOWN` for ACTIVE; otherwise semantic primary | owned / true | invalidate; one nonpublishing failure-end; close once | preserve unknown with classifier failure subordinate, or preserve the non-ACTIVE semantic primary; never resume |
| `D8` every member of the nonempty required manifest succeeds exactly once | none | owned / true | invalidate; one selected success end; close once | success only after state false and close success |
| `D9` role teardown fails after non-fallible authority invalidation | earlier primary or teardown failure | owned / start not dispatched, or state false, true, or uncertain after dispatch | authority fence remains; retain teardown failure; if start was not dispatched or state is false, skip end; only after start dispatch with true/uncertain state attempt one selected end; close once | every role stays fenced; teardown retained; success suppressed if it is first failure |
| `D10` transaction end fails; state false | earlier primary or end failure | owned / false | close once | no outward success; no second end |
| `D11` transaction end fails; state true/unavailable | earlier primary or end failure | owned / true or uncertain | close once | no outward success; no second end |
| `D11a` transaction end returns; state true/unavailable | earlier primary or end-contract failure | owned / true or uncertain | close once | no outward success; no second end |
| `D12` close throws before/after native effect is uncertain | earlier primary or close failure | close attempted / unknown | no second close; freeze terminal disposition | no success; later replay performs zero native work |
| `D13` invalidation + end + close all fail | earliest applicable primary | close attempted / unknown | all three attempted once in fixed order | preserve primary; retain cleanup identities in order |
| `D14` reentry at any pre-terminal cut | outer primary unchanged | according to outer ledger | nested call does zero native work; outer operation/cleanup continues | one terminal disposition only |
| `D14a` shutdown fences before operation admission | none | none / false | reject operation before opener; shutdown observes no session cleanup | exact shutdown completion chosen later |
| `D14b` shutdown fences after operation admission | outer primary unchanged | according to outer ledger | do not close underneath; outer operation owns cleanup; shutdown drains/observes | one terminal disposition only |
| `D15` any later call after terminal | retained terminal disposition | no reusable target / no reusable txn | zero native work | exact stable replay chosen later |

`[M]` `D2` and `D3` are intentionally separate. Returning a raw object is not by itself proof that the joint
provider owns it. `D4` and `D5` are separate because a thrown start operation does not mechanically establish
native state. `D7` is separate from cleanup-primary rows because cleanup may not rewrite semantic outcome.
For ACTIVE unknown-`COMMIT`, the acquisition failures named in `D1`-`D6` are classifier failures subordinate
to the already-existing unknown primary, just like `D7`; only a complete verdict replaces unknown.
No accepted joint invocation has a zero-contribution success case; only `D8` may pass the semantic success
gate. A future zero-contribution operation would require separate Boss confirmation and cannot be inferred
from `D6`.

## 11. Selection-independent RED oracle

`[C]` A later exact choice is testable only if both drivers pass the same semantic oracle while retaining their
native tuple differences.

### 11.1 Acquisition and BUSY

- inject before and after opener dispatch/return, ownership transfer, every connection check, role mint, start
  dispatch, and start return;
- cover exact recognized BUSY/LOCKED tuples, unknown structured tuples, missing fields, wrong-driver tuples,
  and message-only lookalikes;
- observe native transaction state and target ownership at every injected cut;
- deliver incoming targets with false, true, and unavailable state before provider start; prove exactly one
  transfer/disposal owner and zero joint-provider end commands for the invalid incoming cases;
- for each viable wait/retry family, prove budget boundaries, fresh-target identity, full prior cleanup,
  shutdown fence checks, zero owner reads before retry, and zero reuse after uncertain state;
- if `A2` is selected, cover recognized-contention-then-success, exhaustion, unknown tuple, and cleanup-failure
  schedules; compare every retained attempt object and the selected operation-primary/subordinate order;
- prove initializer-specific retry constants do not appear unless separately chosen; and
- race a writer at each first-read/start boundary without allowing a mixed old/new owner result.

### 11.2 End and cleanup

- run success and semantic-primary paths with native state false, true, and injected state-access failure;
- prove an empty required manifest or zero completed contributions cannot reach outward success;
- prove every failure-end target is the fresh joint reader and never the ambiguous configured writer;
- fault ACTIVE classifier open, adoption, policy, start, and query; preserve `COMMIT_OUTCOME_UNKNOWN` as primary
  and retain each classifier/cleanup failure only as subordinate evidence;
- fail role teardown before start dispatch while state access is unavailable; assert zero transaction-end
  command and one close attempt;
- fault immediately before and after role invalidation, end dispatch, end return, close dispatch, and close
  return;
- assert trace order is invalidate then optional end then close, with every safely owned stage attempted once;
- combine every invalidation/end/close failure subset and compare each exact injected object identity in
  attempt order;
- prove required cleanup failure suppresses outward success without replacing semantic/durable primary;
- prove no implicit-close-only path receives credit and no second end/close occurs; and
- retain Node/Better second-close divergence only as a negative control.

### 11.3 Replay, shutdown, concurrency, and reentry

- call every terminal administrative surface repeatedly and concurrently; assert zero new native work and the
  later-selected stable identity semantics;
- inject reentry from every callback-capable stage, including error-carrier construction; nested calls must
  perform zero opener/role/end/close work;
- prove ACTIVE rejects `R1`/`R2` if that conditional lower bound is selected, and if a later reviewed T1
  reentry-reject branch is accepted prove the selected provider rejects them in every phase;
- place shutdown before admission, after admission, inside every stage, during a native wait, during cleanup,
  and after terminalization;
- prove the fence rejects later admission, never closes underneath admitted work, and produces one retained
  terminal disposition; and
- if joining or queuing is selected, prove exact logical identity, fairness/cancellation boundaries, and no
  cross-session role or snapshot reuse.

`[A]` Required tests compare structured state, call counts, order, target identities, transaction state, and
exact injected object identity. They do not branch on messages. Exact fixture SQL, native options, error
classes, API names, source paths, generated RED count, and hashes wait for the exact packet.

## 12. Boss/exact-packet forks that remain open

`[A]` This preparation deliberately leaves these material choices unresolved:

| Fork | Finite decision still required |
|---|---|
| `D-A` acquisition | choose one coherent phase-fixed tuple across applicable `A0`-`A4` axes or a proved no-BUSY cut; selecting this preparation's ACTIVE same-stack lower bound excludes `A2`-`A4`; a later accepted T1 terminal/never-retry branch also excludes completed-reopen `A2`-`A4`; if `A2` remains after topology supersession, freeze provisional-attempt retention, exhaustion primary/subordinate order, transfer/clean-target validation, driver-specific structured tuple recognition, compound/total timing, and all wait/retry semantics |
| `D-B` transaction ending | choose one success end and one nonpublishing failure end; freeze native-state treatment and dispatch cut |
| `D-C` failure carrier | choose `F0`, `F1`, or `F2`; freeze primary/subordinate attachment without changing accepted outcome identity |
| `D-D` terminal replay | choose `T0`, `T1`, or `T2`; freeze outward identity and sync/async administrative behavior |
| `D-E` reentry/concurrency | select whether ACTIVE is reject-only; otherwise choose reject, exact join, or queue policy, freeze provider lifetime and one-operation admission, and reconcile any later accepted T1 reentry-reject branch before selecting `R1`/`R2` |
| `D-F` shutdown | freeze admission linearization, drain carrier, native-wait behavior, and root observation |
| `D-G` exact bytes | freeze every option, error, API, SQL, DTO, statement count, source path, import edge, declaration order, test count, and resulting hash only after `D-A` through `D-F` |

`[C]` Boss may safely recommend the lower bounds in §§2, 4.2, 5.2, 6, 7.1, 8, and 9 without choosing
`D-A` through `D-G`. They are the common safety intersection: explicit ownership, fail closed, no retry after
semantic work or uncertainty, invalidate-before-end-before-close, attempt-all exactly once, primary preserved,
cleanup ordered and retained, terminal zero-native replay, one physical-session operation, and shutdown that
never closes underneath admitted work.

`[A]` No option in this file is accepted merely because it is listed first, uses less code, matched a scratch
probe, or resembles an existing configured provider. The next exact packet needs explicit Boss confirmation
of the material fork set it closes.

## 13. Negative-authority ledger

`[A]` This file supplies no authority for:

- a selected joint-provider topology or acceptance of either frozen predecessor or the current moving T1 path;
- a connection opener, adoption signature, raw-identity exception, role/carrier, or provider lifetime;
- a public or private method/property/type/error/DTO spelling;
- a native option, timeout, retry constant, transaction command, PRAGMA, or SQL statement;
- driver-message classification or version-equality requirement;
- a statement finalizer, second close, rollback-after-unknown-`COMMIT`, hot replacement, or pooling path;
- joint-provider rollback/end authority over an incoming transaction that the joint provider did not start;
- a changed configured-role signature or release of the pre-existing section-3 HOLD;
- any B1/B2/B3/consumer contribution boundary or global order;
- a source postimage, path, import DAG, declaration order, statement count, generated test count, shared slot,
  root byte, hash, acceptance receipt, implementation, or product credit; or
- backward compatibility, fallback topology, dual authority, or migration code.

## 14. Adversarial self-review and STOPPED boundary

`[A]` The five highest-risk authority failures were attacked as follows:

1. **BUSY inferred from text.** Control: policy eligibility requires exact driver tuple, phase, ownership, and
   state; message-only matching is rejected.
2. **Returned raw object treated as owned.** Control: `D2` remains separate from adopted/owned `D3`; no close
   is invented before the exact transfer cut.
3. **Read-only sold as one transaction mechanism.** Control: OS-read-only, connection `query_only`, and exact
   start are orthogonal; strong-start diagnostics are quarantined and select nothing.
4. **Cleanup preserves resources but rewrites meaning.** Control: primary selection is separate from ordered
   attempt-all cleanup, and success is suppressed without letting cleanup replace semantic outcome.
5. **Driver second-close divergence sold as a product branch.** Control: the product lower bound is exactly
   one close attempt and immutable zero-native replay on both drivers.

`[A]` Self-review artifact findings on these bytes before independent review are:

```text
P0: 0
P1: 0
P2: 0
P3: 0
```

`[A]` The unresolved Boss forks `D-A` through `D-G` are deliberate staging, not artifact findings. Any
independent P0-P3 finding requires correction or explicit disposition followed by a new frozen identity.

`[A]` Hygiene requirements for the frozen artifact are LF-only, zero CR, zero BOM, zero trailing whitespace,
closed `[M]/[C]/[A]` labels, one new file only, exact SHA-256/LF/byte identity, and no modification to any
accepted or sibling file.

`[A]` **STOPPED — await independent byte-zero review and then a separate Boss decision on the next exact
BUSY/cleanup packet. Do not draft native options, errors, API, SQL, source paths, hashes, RED, receipt, or
implementation from this preparation.**
