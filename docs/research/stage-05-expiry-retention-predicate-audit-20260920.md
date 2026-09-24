# Stage5 expiry retention: retained predicates versus transition evidence

## Boundary and inputs

[V] This audit consumes the frozen Stage4 schemas, Decision #67 and
`docs/specs/durable-store.md:214–266`. PSE owns the current retained use pair;
B2 owns the ordinary-purpose snapshot and mutation identities. The accepted
PSE/R recipient exceptions do not authorize a new peer reader. This research
adds neither a physical column/table nor an event issuer, scheduler or writer.

[V] The source contract explicitly calls the pair a current retention watermark,
not a reconstructed per-event audit ledger. Its event SQL reads OLD/NEW PSE
values as well as then-current route, lease, claim, startup and candidate state
(`session-authority-v12-cross-guards.ts:10–85,209–232`). Those OLD images are
not columns in the retained ordinary-purpose or mutation rows. Today's state
is not that historical transition. This is a bounded storage/source observation,
not a claim that every other project artifact was exhaustively searched.

## Literalized necessary B2 relation

[V] `.stage-05-expiry-b2-literal-draft-20260920.ts` implements one private
comparison over two seven-field decoded collections. Ordinary purpose supplies
S, Admin ID, purpose and both retention snapshot coordinates. Mutation supplies
S, mutation ID, kind, purpose and immutable `started_at_ms`. All fourteen field
positions map to real retained columns. There is no new R/PSE projection,
source-event flag, reader, SQL query or partial evidence publisher.

[V] For every observed ordinary purpose, the exact independent owner must be
a same-S Admin with the matching purpose. Non-expiry snapshots must be null/null.
Expiry requires a nonnegative, non-null pair, a distinct existing same-S source
mutation, and an admission start at least 2,592,000,000 ms after the retained
time. Mutation and purpose duplicates reject. Complete native grammar, enum,
selection and owner semantic checks remain prerequisites, not implemented here.

[V] The due inequality is justified by two guards on the SAME mutation birth:
`mutations_birth_exact` fixes NEW.started_at_ms to the SQL database clock;
`mutations_workspace_expiry_birth_exact` invokes `expiryOwnerSql("NEW")`, which
checks that same clock against the copied PSE pair. `mutations_identity_immutable`
retains started_at_ms. The tests inspect the actual expressions and guard paths.
This is not a claim that separate statements share a timestamp. The terminal
or orphan statement samples its own clock, as the earlier Stage4 repair requires.

[V] The draft uses bigint subtraction and permits equality at the 30-day
boundary. It never compares the source mutation's start/end with the use time,
samples today's clock, or requires historical expiry to equal today's PSE pair.
The source mutation can have multiple distinct admitted use transitions; its
start is not their timestamp. The source fixture with a later start checks that
the heuristic is absent; it is NOT a native backward-clock history test.

## Historical obligations that identity cannot prove

| Frozen event arm | Independently retained useful facts | Transition facts not supplied by the seven-field identity |
|---|---|---|
| HOT Turn admission | Exact M identity and retained route; native owner/route closure. | PSE OLD owner was null, admission was OPEN/HOT, and the exact pair was sampled by that admission. Later aborted/expired status does not erase an earlier valid admission. |
| Route-attached Turn terminal | Exact M, final status and ended_at_ms; retained route identity. | OLD/NEW owner clearance, then-current ACTIVE route/epoch and unexpired lease. An event-free stale cleanup is not a refresh. |
| PRESENT publication | Exact immutable proof, publisher/base, candidate and successful capture; prior readiness can survive candidate GC. | PSE selected this next proof at this statement's clock; candidate and owner were then current. Proof/candidate time is not automatically the PSE use time. |
| Successful restore/activation, including lazy and Fleet | Exact successful RESTORE, route/startup/batch and typed owner/claim parents. | Actual RESTORING-to-HOT transition and then-current exact member authority. SUCCEEDED operation alone is not activation. |

[V] The closed event set uses UNION by mutation identity. Multiple qualifying
arms naming one M in the same statement do not invent separate owners. On
database-clock rollback the trigger preserves BOTH old fields; equal time may
replace attribution. Inferring the latest owner from a timestamp maximum or
lexical UUID would contradict these rules. Expiry, cleanup, GC, renewal and
failed capture are not independent use events.

[U] Exact parent presence, even with a plausible kind/purpose, does not prove
that this historical timestamp was sampled at a qualifying event, was the
latest retained pair at admission, or that no intervening use was omitted.
The complete semantic ledger must state which historical predicates are
reconstructible from retained state and which are not. Do not silently downgrade
the full classifier, accept a caller `validUse` flag, replay current guards
against old rows, or add an event table under the guise of a local repair.
If complete Stage5 requirements demand otherwise unavailable history, its
precise scope/limitation belongs in the existing whole-packet material selection
before implementation. No new decision or waiver is asserted by this audit.

[U] Current RUNNING expiry has a different obligation: its independently
authenticated current PSE pair must match the purpose snapshot, with complete
owner/base/current-authority and applicable read-phase predicates. Historical
COMMITTED/ABORTED/EXPIRED owners must not pin later legal restore, publication
or GC. B3 EXPIRED proof/publisher closure and full last-use source semantics
remain separate from this B2-local necessary condition.

## Adversarial checks and remaining work

[V] The targeted tests attack five risks: foreign/missing/self source identity;
one-millisecond early expiry and unsafe numeric conversion; null-pair leakage to
other purposes; borrowing today's clock/PSE or a source start as historical use;
and treating a bounded relation as complete semantic evidence. Nine deliberate
omission mutants run within one test record. A deliberately unproved COMPACTION
source passes this bounded identity relation, exposing rather than concealing
the missing event predicate. It MUST NOT become a full classifier positive.

[U] The full Stage5 source/test annex, exact authenticated source selection,
current PSE/R reconciliation, remaining local Action/lifecycle semantics,
finite composed discovery, F15/F16/F18 and retained material choices remain.
No native valid history, formal RED/GREEN, runtime change, external review or
Stage5 completion is claimed. Use the successor receipt for exact test counts
and preservation, not this audit alone.
