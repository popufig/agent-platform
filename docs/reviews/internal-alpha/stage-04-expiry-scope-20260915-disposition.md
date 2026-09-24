# Stage-4 expiry scope — sole review and local disposition

## Verified review receipt

`[V]` Native claude-opus-5/high session 8fa06f88-bc99-4919-9f2e-85b4f39c13bf ran once,
2026-09-15 03:19:33 UTC to terminal success, duration 655,991 ms. Process exit 0;
all pinned scope/context, 261 baseline files, 338 candidate files, Git index and r2 annex
unchanged. Exact input/result/raw transport are the sibling -input.md, -start.json,
-result.json and -raw.ndjson files. Input scope SHA:
fa63a2a9a3cd4e2c78b2953bd0c21b08a29e9fca35f4b933145e6440b542221d.

`[V]` Verdict: REQUEST CHANGES, P0:3 / P1:5 / P2:5 / P3:4, seventeen findings.
These are the reviewer's severity/count labels, not seventeen independently reproduced
code defects. No second scope review or model vote was run. The raw assistant messages
name only claude-opus-5. CLI billing additionally reports Haiku 4.5 auxiliary usage
(1,821 input / 17 output tokens); it is not a second substantive review. No claim that
every CLI token used Opus is made. Total reported model cost: USD 6.2494375.

`[V]` All 48 actual tool calls are Read/Glob/Grep and their explicit file/path arguments
resolve inside the repository or named frozen isolate. Seventeen distinct paths were
read; several only partially. No Bash/write/MCP/agent tool was available or invoked.
This verifies observed behavior, not an OS-enforced filesystem sandbox claim.

`[V]` The reviewer read the scope, AGENTS/core, old gap/probe and three relevant candidate
owners fully. Decisions/specs and other owners were partial. It did not read falsified.md,
the r2 index, tests, generated manifest or all candidate files. Those limitations are
retained verbatim in result.result; this is neither complete literal-annex review nor
an externally re-reviewed PASS. The new proof-forgery probe was produced after review
start and is independent local evidence, not attributed to the reviewer.

## Dispositions — review is advice, not design authority

| Finding | Disposition and exact consequence |
|---|---|
| F-1, whole-drain coupling | PARTLY VALID, recommended relaxation NOT accepted. Admission needs an explicit executable exclusion; the scope's wording was underspecified. route-turn-authority.md:6505–6508 and :7882–7896 already forbid competing ordinary admission while a scope claim closes it; :2105–2112 selects the conservative global predicate for archive. The proposed expiry may explicitly select that conservative global predicate; there is no need to claim it is already installed. With exclusion, review step 4 is not a legal schedule. Do not remove the accepted whole-drain live-PSE checks merely to permit that schedule. A same-transaction cross-admission test remains required. |
| F-2, proof birth | CONFIRMED missing accepted enforcement. The new local two-driver probe actually commits EXPIRED proof/PSE selection using a historical COMMITTED ROUTE_RETIRE M. route-turn-authority.md:1504–1521 supplies current publisher, exact next version, actual state/pointer change, READY candidate and selector reverse requirements. Add the full proof-birth/selector enforcement, not an expiry-label patch. Do NOT permanently FK retained PRESENT proofs to candidate READY state: that would prohibit later legal orphan/GC. Put the live READY obligation on the selected PSE projection plus birth/selector guards, retaining ordinary historical candidate identity FKs. |
| F-3, retention-only edits | ACCEPT explicit payload-list inclusion and a positive reject-only event guard. The original scope already required the guard, but had not enumerated its physical objects. A row-version bump alone never authorizes a time update. The pair is a current retention watermark, not a reconstructed per-event audit ledger. |
| F-4, honest EXPIRED return | ACCEPT positive coverage for RESTORING -> retained EXPIRED without new proof/publisher. A PSE-to-EXPIRED-proof state key is useful but insufficient alone: direct COLD -> EXPIRED still requires the exact current expiry owner and a new proof. The existing honest-return owner graph remains mandatory. Never key all entry to EXPIRED to a fresh expiry M. |
| F-5, conditional parent snapshot | ACCEPT: the two expected-retention comparisons apply only to WORKSPACE_EXPIRE; the other seven purposes keep null snapshot columns even after actual use. |
| F-6, admission matrices | ACCEPT: update both the ordinary-parent and mutation-root OPEN/DRAINING matrices, not just the enums; expiry is DRAINING. |
| F-7, absent ordinary owners | CONFIRMED completeness gap, NOT fixed by deleting retention events. Candidate capture and W RESTORE graphs do not admit ordinary HIBERNATE/RESTORE/ROUTE_REPLACE. Explicit Session-local lifecycle ownership requires a consolidated material scope; a purpose label or one extra W column does not close retirement and recovery. |
| F-8, clock/attribution pairing | ACCEPT the honest paired form in the recommendation: when database-now >= old time, store (now,current M); otherwise preserve both old fields. Same-millisecond replacement is honest because its timestamp equals database-now. Never carry a later old time with an unrelated new attribution while calling it actual event time. |
| F-9, proof owner inventory | ACCEPT: list session-proof-ledger-v12-schema.ts itself, its tests/assertion and explicit #40 key/object supersession, not only cross-guards. |
| F-10, current C | ACCEPT expiry-specific root admission and terminal current-C checks. Existing ADMIN birth only proves source-C existence/snapshot; do not retroactively add the new condition to all seven other ordinary purposes. |
| F-11, implicit undelete | ACCEPT required current READY publication and exact publisher/selector closure. Reject a permanent historical-proof -> READY key for the reason in F-2. Test legal orphan/GC as well as false resurrection. |
| F-12, capture recovery safety net | ACCEPT: preserve the existing CLAIMED capture-recovery -> CAPTURING PSE deferred FK and its exact PSE UNIQUE. This independently blocks expiry with unsettled recovery; it does not replace scope exclusion. |
| F-13, WARM | QUALIFY: Decision #31 and lifecycle.md:189–194 already allow Alpha to omit WARM. No new material permission is needed merely to use that option. Do not claim raw-SQL unreachability or a completed WARM positive path without proof. Optional optimization remains omitted; required lifecycle/Workspace authority is not deferred. |
| F-14, citations | ACCEPT correction: W timestamps are :52–53, Workspace table :121–158, candidate reverse guard :401–411 in the frozen source. |
| F-15, identity evidence | REJECT downgrade to assumption. The implementation agent measured these identities; review -start/-result and r2 preservation artifact bind them. Cite those measurements explicitly. A reviewer without execution tools cannot recompute them, but that does not erase measured evidence. |
| F-16, ordinary inventory | ACCEPT an explicit admission-present versus complete-positive-owner column and no implication that enum presence is implementation. |
| F-17, exact objects | ACCEPT requirement before the literal freeze. Reject promising a final object count while the newly exposed Session-local lifecycle topology is unselected. Exact names/counts must be frozen for the complete selected cut, not only the expiry subset. |

`[V]` The original scope is retained unchanged. These are local dispositions and a
recommendation, not accepted new mechanisms or source changes. No unresolved finding
is silently labeled fixed because a table above says ACCEPT.

## Review's M1–M4 proposals

`[A]` M1 recommendation retained in principle: actual route-attached work/publication/
successful restore counts; a model-only conversation without Workspace access does not.
Do not silently reduce the first proposal to only initial activation: subsequent already-
HOT route-attached work must have a declared use rule. The recommended paired clock fix
does not require a new clock framework or data-changing trigger.

`[R]` M2's suggested HIBERNATE changes are not a complete physical solution. The existing
retirement requires drain_id (retirement owner:149–153); that drain requires a non-null
Fleet claim and only FLEET scope. Adding a candidate-birth branch and ordinary W pointer
does not supply ordinary freeze/retirement, between-step ownership, failure recovery,
or all-or-none retirement. Its claim of a complete no-new-table path is unsupported.
Keep the accepted durability barrier. Do not pretend the missing graph is a literal typo.

`[U]` M3 proposes redefining ordinary RESTORE/ROUTE_REPLACE to perform no byte restore.
That is a functional/material choice, not a necessary correction implied by the evidence.
No such reduction is selected. Preserve the existing full lifecycle intent and recommend
dedicated Session-local physical operation/recovery relations instead of relabeling an
ordinary operation as Fleet/lazy or removing restore behavior.

`[R]` M4's forced choice between relaxing whole-drain checks and permanent deadlock is
false when ordinary admission is correctly excluded until whole-claim completion.
Do not weaken #65 A4. Retained historical rows must permit subsequent legal reuse *after*
whole completion; this is different from reopening a member mid-drain. A real observed
deadlock under all accepted admission predicates would require its own reproduced trace.

## Current consolidated material boundary

`[A]` Recommend one complete extension: (1) named expiry ordinary arm; (2) explicit
route-attached-use retention policy with paired authority time; (3) complete dedicated
Session-local retirement/startup and recovery physical relations for ordinary HIBERNATE,
RESTORE, ROUTE_REPLACE and ROUTE_RETIRE, preserving their functionality; (4) explicit
conservative expiry/scope exclusion and unchanged whole-drain safety. Keep ordinary
Session operations disjoint from Fleet-claim authority and lazy/FAILED recovery. New
relations belong to existing Stage-4 retirement/startup/workspace schema owners, not a
new generic purpose carrier, second opener, partial publisher or Stage-9 schema owner.

`[U]` Item (3) expands the previous no-new-table cut and selects a new Session-local
operation/recovery topology. Boss's existing permission prepared and reviewed the expiry
recommendation; it did not select these newly exposed dedicated relations. This is the
remaining material choice, not a routine digest or request for a second model review.
Before implementation, the chosen cut must have exact columns/keys/lease and recovery
rules, transaction order, full literal source/tests and complete positive/negative gates.
No new ACCEPTED decision, implementation-ready disposition or Stage-4 receipt is written.
