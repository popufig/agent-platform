# Stage-4 scope recovery real-parent checkpoint

**Status:** `[V]` initial-state, eligibility, retention and real no-effect release controls checked
in the isolated draft; `[U]` remaining mapping, literal annex and Stage 4 unfinished.

## Latest no-effect release continuation

`[V]` Aggregate r44 passes **2,019/2,019 across 51 files**; strict typecheck r41 PASS. All
**320** input/output pins match archive r39: 320 pins / 52 complete postimages / **5,611,207 bytes**,
SHA-256 `1128396f1683e97cfa87cbe613654a5aa3c2b13033ced0a3f9cb140b9393e3d9`. All jobs finished.
Only `src/scope-claim-recovery-v12-real-parent-behavior.test.ts` differs from r38, now 37 checks.
No production schema or manifest change; inventory r22's 23 source pins remain exact and manifest
r7 retains SHA-256 `b91fe3f571613f729d68d27a554fc3b4ba2acb1a7f24147b6322898b2c9e9532`.
Branch/HEAD/index, all 261 repository runtime files and previous isolates remain preserved.

`[V]` Twelve added driver/variant checks use complete active Fleet parents, a newly admitted
still-live UP_ACTIVE_ENSURE or DOWN_ACTIVE_WAIT claim, exact live monotonic renewal, and the actual
frozen A-local restore insert to advance deployment 1 -> 2. Raw owner takeover is refused without
changes; renewal changes only the deadline. The retained claim is explicitly still unexpired after
restore, so these checks prove deployment-stale eligibility rather than silently relying on expiry.

| Actual committed pre-recovery graph | Verified release result |
| --- | --- |
| Unchanged scope, no child or current-claim Admin; prior completed Fleet Admins retained | RELEASED/EXPIRED_NO_EFFECT; previous claim Admins are not mislabeled ordinary work. |
| A real unclaimed COMPACTION Admin admitted before DOWN_ACTIVE_WAIT, with ordinary purpose parent and current PSE owner | Release succeeds without changing M, PSE, ordinary purpose or other retained history; no Admin execution/settlement credit. |
| Either no-child shape with scope ACTIVE -> DRAINING, same epoch/batch and no child/Admin for that claim | Exact no-effect CAS refusal on a committed FK-complete graph. |
| DOWN_ACTIVE_WAIT later receives actual common child + complete DRAIN while accepted scope stays ACTIVE | Exact no-effect CAS refusal with no current-claim Admin; child predicate is independently exercised. |
| Same waiting claim has complete DRAIN/retirement, DRAINING scope/route and real typed SCOPE_DRAIN M/PSE owner | Exact no-effect CAS refusal retaining all evidence. Child and scope blockers also coexist; not independent Admin-only predicate evidence. |

`[V]` Every blocked graph then commits the exact current-deployment RESUME and completes its
recovery receipt, while all Session/route/Workspace/Admin/child rows, restore authority and typed
purpose records remain unchanged. This transfers ownership only; it does not authorize executing or
settling the old effects. The ordinary Admin is a full actual row, not the old four-column fixture.
Its purpose parent and current PSE owner are both preserved through release.

`[V]` In the prior actual-expiry matrix, both no-child shapes now additionally refuse direct
EXPIRED_NO_EFFECT release with `scope claim release lacks recovery`. Epoch-only and null-batch
rewrites hit `scope state epoch or batch transition is not exact` before they can become authority.
Every missed-refusal assertion attempts actual COMMIT; refused statements leave the transaction
open, snapshots unchanged and no FK violations. The final legal recorded release still commits.
Thus the old epoch-only fixture is superseded by an earlier structural refusal, not copied back.

`[V]` Old id 49 is mapped to real live renewal, unrecorded takeover refusal, expired direct-release
refusal and the existing stale/expired renewal negatives. Its expired 0 -> 1 deadline positive is
not retained. Old id 48's exact-scope, child, actual Admin coexistence and ordinary Admin intents
are now represented. Current M has an immediate four-column common-child FK and a NULL-safe all-
or-none claim tuple (`session-mutation-v12-schema.ts`, FK at lines 114-115, CHECK at 154-159).
An intact claim-owned Admin without that child is not a valid independent graph; no child-deletion,
disabled FK or test-helper assertion is substituted for database evidence.

`[V]` Targeted `stage-04-scope-recovery-no-effect-drafting-result-20260912-r1.json` passes 35/35;
r2 passes 37/37. Target r1 typecheck passes; r2 typecheck reports one wide Row-union BigInt argument,
not a runtime or authority failure. Explicit bigint narrowing and the additional ordinary-parent
preservation check are verified by full aggregate r44/typecheck r41 on final archive r39 bytes.

`[U]` The old unclaimed TURN fixture still needs a real Turn positive (or an explicit structural
supersession); ordinary Admin is not Turn coverage. Continue finite old-id mapping without a new
opener, abbreviated parent or Stage-8 execution API. Next ROTATE sources inspected: old tests at
lines 2260-2470 cover late X, thirteen top-level JSON1 mutations, noncanonical SQL backstop and both
terminal states; current `session-fleet-rotate-v12-drain.test.ts` already supplies actual preflight
FAILED and whole-replacement SUCCEEDED graphs. Extend those actual terminal boundaries, preserving
v2 rather than old v1 bytes. No complete-annex review, formal implementation or Stage-4 completion.
Original goal active, no Boss input pending; next archive r40, aggregate r45, typecheck r42.

## Prior retained-history correction

`[V]` The r43/r38 identities and then-next no-effect work below are historical. The continuation
above supersedes them only for its explicitly verified scope; remaining implementation gates stay.

`[V]` Aggregate r43 passes **2,007/2,007 across 51 files**; strict typecheck r40 PASS. All
**320** input/output pins match archive r38: 320 pins / 52 complete postimages / **5,597,007 bytes**,
SHA-256 `8f608e01cd62a9fc31dc0908f16b60fefc7523703cbe4c2209911534a6eaaac4`. All jobs finished.
Branch/HEAD/index, the 261 repository runtime files and prior isolates remain preserved. No complete-
annex review or formal repository implementation. Next archive r39, aggregate r44, typecheck r41.

`[R]` The next concrete probes from the earlier checkpoint found twelve actual COMMIT counterexamples
on the complete native-handle graph: two rowid rewrites during legal completion, two COMPLETED rows
with NULL outcome, and eight REPLACE/INSERT OR REPLACE cases at recursive_triggers=OFF, split between
earlier PK and independent rowid collisions. Replacement used the newly current expected owner after
a second real A-local restore, not a stale source that would already fail snapshot validation.
The exact `stage-04-scope-recovery-retention-intended-drafting-red-20260912.json` records 12 failures /
20 controls PASS. The failures are twelve occurrences of the listed mechanisms, not twelve designs.

`[V]` The correction changes only four existing guard bodies in
`src/scope-claim-recovery-authority-schema-v12.ts`:

| Existing guard | Corrected responsibility |
| --- | --- |
| fleet_scope_claim_recovery_initial_state | First reject an occupied recovery PK, rowid or claim/expected-owner UNIQUE tuple; then retain the original initial-state refusal. This runs before replacement can delete a row. |
| fleet_scope_claim_recovery_resume_cas | Reject a nonpositive allocated private rowid before the existing claim CAS; preserve the exact original CAS thereafter. |
| fleet_scope_claim_recovery_release_cas | Same storage check before the existing no-effect release CAS. |
| fleet_scope_claim_recovery_transition | Freeze rowid and use NULL-safe positive action/state/outcome comparisons; retain every original immutable field and both legal completion forms. |

`[V]` There is still exactly one table/eight triggers in the same install order. Columns, keys, FKs,
table ledgers, logical UUIDs and the six data-changing paths are unchanged. Positive private storage
ensures no retained nonpositive row can collide with an omitted-rowid pre-insert placeholder. Both
actions reject explicit 0/-1/-2 without changing the claim, then ordinary implicit positive allocation
and a later fresh recovery remain legal. This is a fresh-only guard correction, not migration or
compatibility behavior. Decision #66 records the reasoning; the four live-spec SQL bodies match.

`[V]` New `src/scope-claim-recovery-v12-retention.test.ts` passes 42 checks. Initial target r1 with
the existing matrix passed 59/59 before the extra conflict/transition controls; strengthened target r2
passes **581/581** with both declaration/composition files (42 retention + 25 initial/eligibility +
514 declaration/composition). Targeted typecheck r3 passes. Every missed-refusal assertion attempts
real COMMIT; every successful refusal preserves snapshots and leaves the transaction open. The
positive later recovery proves that blocking replacement does not block fresh accepted history.

`[V]` Strengthened coverage includes rowid/_rowid_/oid during legal completion, UPDATE OR REPLACE,
retained DELETE, attribution mutation during a legal transition, terminal freeze, both REPLACE forms
on both recursive settings, explicit independent rowid with a new recovery PK, UPSERT and separate
claim/expected-owner UNIQUE collision. The 24 state/outcome/completion combinations include NULL state:
22 are refused, while COMPLETED/RESUMED and SUPERSEDED/NULL have separate committed positives. Prior
receipts retain exact rowid and fields through second eligibility, a fresh second receipt and its
completion. The old id 51 retention/replacement intent is now mapped to these actual histories.

`[U]` The separate UNIQUE collision uses a fresh PK but the retained older expected owner tuple.
That old snapshot is not otherwise executable; this is exact pre-insert conflict-guard evidence,
not an independently valid fresh-CAS counterexample. The PK/rowid REDs do use a genuinely current,
otherwise executable successor snapshot. Do not merge those distinct evidentiary claims.

`[V]` Inventory r22 SHA-256 `11a110154fb467cf3b17e9b558c8fde4f1317f5da163b21e29ce0f1b9828f8ea`
retains **570 objects / 83 tables / 249 compiled DML per driver**, zero missing FK edges/key gaps/row
changes. Exactly the four existing guard SQL hashes above differ from r21; every table ledger is
identical. Four lexical json_each mentions are unchanged built-in function references, not missing
physical tables. Manifest generation
`stage-04-active-physical-manifest-generation-20260912-r7.json` is byte-exact at **1,122 positions /
3,882,281 bytes**, SHA-256 `b91fe3f571613f729d68d27a554fc3b4ba2acb1a7f24147b6322898b2c9e9532`.
All sixteen group counts remain unchanged. Archive r37's production/manifest pins are historical.

`[V]` Four active-draft paths differ from r37: the recovery owner, its real-parent behavior test
(both-action storage probes), the new retention test and the regenerated manifest. Frozen R/P/A
and repository runtime are unchanged. The 55 separate semantic positions are still under audit.

`[U]` Next close direct expired no-effect release reverse, exact scope drift and actual-Admin blocker
mapping. Preserve the real typed-purpose/common-child topology; if an old stub case is structurally
impossible, record that stronger current refusal with evidence instead of reintroducing the stub.
Then remaining ROTATE concrete tuple/history/currentness, canonical result/size and recovery verifier/
dual-CAS work, followed by semantic/codec/private-predicate/read-port/carrier/referral/member/fault/
layout and retained predecessor gates. Original goal active, single complete-annex high Opus review
unused, no review running, no Boss input pending, no Stage-4 receipt or Stage-5 handoff.

## Prior initial-state and eligibility checkpoint

`[V]` Counts, source pins and next-probe hypotheses below record the preceding r42/r37 boundary.
The retained-history section above supersedes the first three hypotheses and old id 51's open status;
it does not claim closure of the fourth no-effect-release item or all remaining rotate intents.

`[V]` Aggregate r42 passes **1,965/1,965 across 50 files**; strict typecheck r39 PASS. All
**319** input/output pins match archive r37: 319 pins / 51 complete postimages / **5,580,058 bytes**,
SHA-256 `bfe10860d6487b52b1d2bfe30cc88194d7b0fa9e44f7a3c81d503f763739ba22`. All jobs finished.
Branch `feat/assistant-ui-agent-messaging`, HEAD `0d6c56d9bf17a468300880ee98086d32f1b72a3d`, index
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`, the 261 repository runtime
files and previous isolates are preserved. Next archive r38, aggregate r43, typecheck r40.

`[V]` The sole addition since archive r36 is
`src/scope-claim-recovery-v12-real-parent-behavior.test.ts`. No production source, private builder,
owner schema, manifest, opener, provider, alias or compatibility path changes. Inventory r21's
23 source pins remain exact, retaining 570 objects / 83 tables / 249 compiled DML per driver.
The manifest remains 1,122 positions / 3,881,575 bytes, SHA-256
`2ae81b71982abb80f88c63e860352eb496be5ec5f93a253fd8fee83f278d7c91`. No fresh inventory or manifest
generation is claimed for a test-only change.

## Complete initial-state matrix

`[V]` Every driver and each actual no-child shape (`UP_ACTIVE_ENSURE`, `DOWN_ACTIVE_WAIT`) run:
2 actions x 3 states x 3 outcomes x owner presence x lease presence x completion presence = 144.
The matrix is split into one real graph per action; the 71 illegal combinations run before that
action's sole legal birth. Each failed attempt must retain the same transaction and fourteen watched
tables with no pending FK. A missed rejection reaches actual COMMIT before the assertion fails;
voluntary rollback cannot conceal acceptance. The legal birth then commits, and its exact claim
changes, recovery fields and unaffected rows are checked. This is **576 internal combinations**
(568 refusals, eight legal births) across eight top-level tests, not 576 reported top-level tests.

`[V]` Each source claim is admitted on an actual active Fleet with its next allocated epoch and a
live 250-ms database lease. The test waits until SQLite's clock passes its retained deadline and
checks unchanged source rows. It never backdates birth, changes time, reduces an existing lease,
weakens connection pragmas or substitutes a stale-born fixture. Actual no-child graphs contain no
claim-owned mutation or lifecycle child; earlier completed Fleet work remains present.

`[V]` Additional controls independently alter fifteen expected source fields, including the nullable
no-child mode, accepted batch, both owner epochs, verifier and deadline. They reach exact snapshot
refusal. UUID/NULL/NUL/text/digest controls and malformed claimed verifier/deployment/deadline controls
reach the current ordered CHECK/NOT NULL/STRICT/CAS reasons. Correct RESUME changes only five owner
fields; no-effect release changes only state/reason/time and its exact generated released_claim_id.
Earlier released claims and all watched Session/route/Workspace/mutation/ROTATE rows remain intact.
The valid RESUME receipt then completes as RESUMED without a second mutation of the claim.

## Four real shapes, two eligibility reasons

`[V]` A concurrent parent contains sixteen driver x shape x eligibility subtests. The exact parents
are the complete Fleet intent for UP_FROM_IDLE, complete capture graph for DOWN_ACTIVE_DRAIN, and
complete active Fleet plus newly admitted no-child claim for the two other shapes. Each case first
proves its source lease is still live and refuses current live takeover, wrong-shape snapshots and
unrecorded owner takeover.

`[V]` The expiry arm waits for the actual retained deadline: existing immediate-child helpers keep
their original 60-second leases. No-child expiry controls use a 10-second live window in the final
aggregate to tolerate parallel load. The restore arm uses the frozen A-local restore table's exact
attributed insert and its existing epoch CAS, verifies authority epoch 2, and explicitly proves the
old lease is still live. No raw epoch setter, second opener or restore-marker forgery is used.

`[V]` Both arms retain their original graph, refuse old-owner renewal and future-deployment recovery;
the restore arm also refuses the former deployment. Lifecycle-bearing claims cannot use no-effect
release. The correct current-deployment RESUME commits and completes, with immutable source fields,
all existing children/Admin evidence, Session/Workspace/routes and previous claims unchanged.
This proves structural ownership recovery, not authenticated external cause selection or permission
to execute a stale route/preparation after recovery.

## Test repair history, not authority defects

`[R]` Targeted r1 had 6 PASS / 2 FAIL after legal RESUME because node:sqlite returns Uint8Array
instead of Buffer. The bytes were identical. Explicit BLOB type/Uint8Array validation followed by
byte comparison fixes the test without normalizing the actual database adapter.

`[R]` The stronger r2 failed four expected error checks because STRICT rejects a TEXT value in a
BLOB column before the CHECK, and four preservation checks because release legitimately populates
the current released_claim_id generated column. The expected ordered reason and exact derived
postvalue were corrected. No successful authority bypass or production repair occurred.

`[V]` R3 passes 8/8 with the complete initial matrix and extra source/type controls. R4 passes
25/25 including sixteen actual eligibility subtests plus their parent; targeted typecheck r1–r4
passes. Final aggregate r42/typecheck r39 additionally recheck the 10-second no-child live window
and minor test formatting against all final pins.

## Original 55-test mapping and next concrete work

`[V]` Old ids refer to the preserved 4,327-line `src/rotate-authority-schema-v12.test.ts`, never the
new file. The original abbreviated-parent source is still preserved and not included as green.

| Old id | New evidence / remaining limit |
| --- | --- |
| 44 | Genuine database expiry and genuine A-local deployment restore admit exact RESUME on real claims; live/current and wrong-deployment takeover refuse. |
| 45 | All four accepted UP/DOWN shapes have real complete-parent RESUME positives under both eligibility reasons and wrong-shape negatives on both drivers. |
| 46 | Fifteen expected-snapshot mutants plus UUID/NUL/type/verifier/current-deployment/deadline controls. Remaining history, time bounds and semantic retention are not inferred from these cases. |
| 47 | Complete 144 initial combinations repeated for both no-child shapes and both drivers; exactly two legal births per shape/driver, with actual postimages and commits. |
| 48 | Exact real no-child/no-Admin release positives and lifecycle-bearing release refusals. Full actual-Admin and altered-scope negative mapping remains; do not recreate the old mutation stub. |
| 49 | Live takeover/raw owner changes and expired/restored renewal refuse; proper recovery succeeds. Direct expired-release reverse control and the full historical sequence remain to map. The old expired monotonic-renewal positive stays refuted. |
| 51 | Not closed by initial-state coverage. Run complete post-birth transition, rowid, retention and PK/UNIQUE/REPLACE/UPSERT histories next. |

`[U]` The next adversarial targets are source-inspection hypotheses, not verified defects:

1. Pair a recovery rowid rewrite with an otherwise legal CLAIMED -> COMPLETED transition; the
   current recovery transition predicate does not visibly compare rowid. Require a real COMMIT
   counterexample before changing any source.
2. Mutate state/outcome/completion independently after legal birth, especially NULL outcome in
   a completed transition. Initial-state rejection is not a proof of transition NULL safety.
3. After a valid first recovery, create genuine second eligibility using the frozen A-local
   epoch transition. Attempt REPLACE/INSERT OR REPLACE against the earlier recovery PK and
   independent rowid/conflict domains on both recursive settings. Use the newly current source
   snapshot so an obsolete snapshot refusal cannot masquerade as retention protection. A fresh
   second recovery id must remain a legal positive.
4. Map actual no-effect release reverse and parent/claim-owned Admin blockers without fixtures;
   preserve the full same-Session relationship and distinguish impossible old stub topology.

`[U]` Then finish remaining ROTATE shared concrete-side tuple/history/currentness, canonical result/
size, verifier/recovery/dual-CAS gaps and the semantic/codec/private-predicate/read-port/carrier/
referral/member/fault/layout and frozen predecessor gates. Keep the original goal active. The single
high Opus complete-annex review remains unused, no external review is running, and no routine Boss
input is pending. No complete annex, formal repository implementation, Stage-4 completion receipt or
Stage-5 handoff is claimed.
