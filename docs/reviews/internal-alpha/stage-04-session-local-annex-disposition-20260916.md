# Stage 4 Session-local complete-annex review — final local disposition

STATUS: READY FOR FORMAL RED/GREEN

[V] Formal source is applied. The fresh uninstrumented repository aggregate r2
passes 3156/3156 (74 files, unchanged input/output pins, zero skip/todo/cancelled),
and the seven-entry repository audit and smallest GREEN 36/36 pass. Completion
evidence/receipt/handoff are the remaining administrative steps, not another review.

[R] The first repository 74-file aggregate failed 3 of 3156 cases (3153 pass), with unchanged runtime pins:
ROTATE result-route-generation failed normal setup's startup monotonic-time guard;
ordinary-startup wrong-root-trace failed real Registry admission; retirement
removed-wrong-clock failed its prior normal REMOVING admission. These are not
intended negative-case failures. The immutable formal aggregate receipt is retained.
A private read-only diagnostic rerun passed 750/750; short tight-loop and 60-second
scheduled clock samples observed no backwards time. Causal uncertainty remains;
neither diagnostic PASS nor the later full PASS is labeled a repair. No production
constraint, lease, automatic retry or source postimage changed between these runs.
Carry this reproducibility limitation explicitly in the receipt and next handoff.

[V] Decision #62 delegated selection: final complete annex
docs/research/stage-04-complete-source-and-test-annex-20260916-r2.md,
SHA-256 eb105305f987f7a5ea2f52e73ec8ea343ec110e9ea3cb036412306787681f643,
111,743 LF / 9,728,831 bytes, 160 literal bodies; index SHA-256
e74c581e22be1519b4bc6d4161ad4b79a32c759a3fb85cc8a03b99787f357eac.
The index verifies all 345 candidate files, 261 preserved baseline files and
eighteen passing current-pin receipts. This local selection closes ordinary
findings; it does not relabel the original REQUEST CHANGES or assert a second
external review. SOURCE-ABSENCE RED IS NOT BEHAVIORAL CREDIT.

[V] Final aggregate passes 3,156/3,156 across all 74 standing files; all seven
audit entries pass, including retained 225 Stage1/2 and 115 Stage3 tests.
Current private selections pass 230/230 (192 real-parent, 38 scalar/declaration).
Receipts: reviewed-repair aggregate/audit r1, fourteen *-reviewed-repair r1
private receipts, concurrency r5 and recovery-observation r4, all dated 20260916.
The freeze tool checked full input/output pin equality and zero fail/skip/todo/
cancelled cases; no candidate/evidence execution remains live at selection.

[V] Local adversarial checks focused on five likely failure points: backdated
recovery observations; generic SQL boundary regex false negatives; forged/replayed
carrier receivers and failed frame opening; omitted source/import/manifest inputs;
and command/contender-path drift. The respective behavioral/oracle negatives and
current aggregate/audit controls pass. Targeted startup recovery source inspection
confirmed retained owner/epoch/lease, immutable-history and post-cleanup observation
ordering; this is not a claim of exhaustive additional external reading.

## Verified sole review and immutable input

[V] One native claude-opus-5/high review completed in session
941a7832-885a-461e-a4c6-417da1c0ab0a, duration 1,146,470 ms, exit 0 and all
source/context/baseline/Git pins unchanged. Annex SHA-256:
c9675c1a46563d916fa7fe369c4db8f5e3c9a760a7b223a38ab0bdc6daf70285
(154 bodies, 111,046 LF, 9,678,201 bytes).

[V] Result SHA-256:
37efe015c2da79c2cbca477d1561ef1f5ef4d6ef15450eeb0745099d4b4ab45a;
raw transport SHA-256:
9d7f83504bc27b520d58fd1fb494c63232555468290cd7194d3d63323003fb64;
reviewed prompt SHA-256:
2e1bdc457ff72d143afb8452dafa152afc7cc5e9001eaee2459539c1b70bf740.
The sibling result/raw/input files retain the full report and read-extent
disclosure. No scope rerun, second substantive model or second review was run.

[V] Raw transport records 88 calls using only Read/Grep/Glob, referencing 41
distinct explicit paths, all inside the repository or named candidate. All
assistant messages name claude-opus-5. Billing also lists Haiku 4.5 auxiliary
usage (2,408 input / 23 output tokens); it is not a second substantive vote.
Observed tool restrictions are not an OS-enforced filesystem sandbox claim.

[V] Verdict REQUEST CHANGES: P0:0 / P1:2 / P2:7 / P3:9, **18 enumerated
findings**. The report's last paragraph says nineteen, an arithmetic mismatch;
retain the raw report and use its enumerated sections/counts. The reviewer
explicitly read only part of the startup schema and left many tests/tooling
unread. Complete literal availability is not exhaustive reviewer coverage.

[V] Ordinary repairs are selected as the exact successor above. Repaired bytes
are not externally re-reviewed PASS. Formal application and repository exit gates
remain distinct from these completed isolated checks.
Original goal 01a062c5-41af-7450-9d72-399d28075ad8 stays ACTIVE.

## Preserved review candidate and fresh repair isolate

[V] All 345 reviewed files were copied byte-identically through apply_patch to
/tmp/agent-platform-stage4-session-local-repaired-20260916/skeleton/runtime.
The original /tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime
and the reviewed annex remain unchanged. No repository runtime postimage has
been applied. Dependencies use the existing repository node_modules symlink;
there is no alternate production opener or new installed dependency.

## Ordinary finding ledger

| Finding | Local disposition and verification status |
|---|---|
| P1-1 recovery observation | PARTLY VALID; the missing temporal relationship is reproduced and repaired using the review's option (b), detailed below. A still-paused observation correctly remains blocked already. Both full retirement adjacent files pass 360/360; final current-byte aggregate/private gates remain. |
| P1-2 SQL-call regex | CONFIRMED test-oracle defect, no existing production SQL escape. A literal prepare call evades the old trailing-boundary regex. A shared corrected pattern and literal/variable/spaced self-controls pass. Do not adopt the suggested blanket ban on `.get/.all/.run`, which also names non-SQL collections without proving a driver capability. |
| P2-1 stale execution-order export | CLOSED: removed the unused export in the successor generator and regenerated manifest. Independent regeneration and both configured typechecks pass. No accepted consumer or spec reference was found; the sixteen physical groups are not relabeled as a publisher execution order. |
| P2-2 named absence RED | Robustness repair applied: read() now asserts the exact owner path before reading. The review's example missing B1 file is not the actual preserved repository baseline (old B1 source exists); do not claim that exact ENOENT was reproduced. Formal repository RED remains unrun. |
| P2-3 contender paths | CLOSED: successor runner passes explicit absolute worker/loader paths, deriving the worker from the runner module URL. The child runs via `-e`, so its own module URL is not used. Receipt concurrency r5 passes all four driver pairs with unchanged current pins. |
| P2-4 catalogue universe | CLOSED: independent checker scans all 326 TS/TSX source paths and requires disjoint classification into 44 selected owners and 282 explicit, reasoned exclusions. Negative controls reject an unclassified addition and selected/excluded omissions. AST member-set and installed physical inventory remain separate checks. This proves a closed selected-generation inventory, not that every existing preview module is a production owner. |
| P2-5 forge/replay oracles | CONFIRMED. Split exact messages and test a forged receiver on a fresh carrier before legitimate use. The receiver is checked before consumption; fresh refusal leaves the real carrier usable. Targeted/real-parent selection passes 30/30. |
| P2-6 spanning source regexes | CLOSED as source-oracle repair, subject to current aggregate: min-ordinal check is statement-bounded; B3 calls are scoped to writeActionAttemptV12 with actual seal/first-plan/sequence order. Carrier calls are scoped to its method's try body, with attachment substitution and missing validation negative controls. These checks are explicitly not behavioral evidence; actual carrier tests remain required. |
| P2-7 textual import closure | CLOSED: removed regex import-membership inference from the hash test; independent pinned TS5.9.3 AST checker verifies every position's owner-plus-direct-import closure and omission/addition controls. No dependency, PATH lookup or fallback parser added. |
| P3-1 omitted WARM edges | CLOSED qualification: Decision #31 and lifecycle.md:91–95, 136–137, 203–207 retain shared WARM labels/edges while permitting Alpha to omit the local-snapshot optimization. This cut claims no successful CAPTURING→WARM, WARM→COLD optimization or raw-SQL unreachability proof. Exact route/source/Workspace owner-key dependencies remain required for any retained edge. No label deletion or invented WARM parent is used. |
| P3-2 sibling integer bounds | Measured domains are already explicit and covered. Retain them rather than invent a new common range or ask Boss for routine reapproval. Re-evaluate only if an actual accepted-path counterexample is reproduced. No new range mechanism is selected. |
| P3-3 OPEN plus Admin | CLOSED: ordinary-admin-mutation-purposes-v12-schema.ts:185–224 explicitly permits CONFIG_RELOAD/COMPACTION/RESUME_EVENT under OPEN, and HIBERNATE/RESTORE/ROUTE_REPLACE/ROUTE_RETIRE/WORKSPACE_EXPIRE under DRAINING; both require no current Turn and the exact current Admin. A global OPEN⇒no-Admin constraint would reject the retained matrix. |
| P3-4 old C for three purposes | Retained boundary, not permission to extend expiry-specific current-C rules to every ordinary purpose. Scope review F-10 explicitly limits that correction. Later operational admission remains separately gated. |
| P3-5 ACTIVE-only status | ACCEPT wording: current R forbids inactive states; future R status extensions require new admission/settlement negative controls. No archive feature or inactive fixture is added. |
| P3-6 literal manifest count | CLOSED: regenerated module asserts literalPositions.length equals FINAL_V12_ACTIVE_POSITION_COUNT at initialization. Count remains 1823; no fixed predecessor count or digest is added. |
| P3-7 TypeScript wording | ACCEPT clarification: both configured projects ran completely, not the whole source tree. The pre-existing 49-path exclusion gap is not changed-file typecheck credit. Do not expand predecessor scope merely to improve wording. |
| P3-8 B0 catalogue comment | CLOSED: checker comment now distinguishes thirteen fresh B0 schema owners from imported PSE/proof/ordinary OWNER_CONTRACT classification. No contract reclassification merely to match the old comment. |
| P3-9 frame open failure | CONFIRMED observable unnecessary sink invalidation. A failed opener now invalidates owner referrals but does not invent a frame. A returned invalid frame still follows sink invalidation; the original failure stays authoritative. Targeted tests pass. |

## P1-1 — actual counterexample, minimal correction and physical truth limit

[R] Private real-parent probe r1 failed its two attack cases before reaching the
intended assertion: SQLite's Julian-day integer conversion rounded the injected
millisecond down by one. That is a test-clock expectation error, not security RED.
The immutable r2 uses measured ordering instead. Both drivers then commit an
OBSERVED recovery dated before its retained freeze: four positive controls pass,
two expected refusals fail for **Missing expected exception**. Receipt:
docs/research/stage-04-recovery-observation-20260916-r2.json.

[V] The full real frozen retirement is retained at time BASE+10. The child-only
clock creates its recovery record earlier, then advances for selected-recovery
admission, then moves backward for observation. No row, parent, production clock
expression or host clock is fabricated. The prior guard checks the recovery's
own birth but not the later selected parent/freeze boundary, admitting this
backdated observation under the actual current owner.

[V] The existing observe guard now additionally requires observation >= selected
retirement.updated_at_ms and, if a freeze exists, observation >= freeze time.
The same probe r3 passes 6/6 with unchanged run pins. It includes the existing
still-paused refusal, unchanged complete snapshot after refusal, and a complete
later unpaused observation/HOT recovery. No new table, field, DML path or effect
dispatcher was required.

[V] The review's alternative (b) matches the retained mechanism: OBSERVED is a
post-repair/result boundary, not arbitrary intermediate telemetry. A still-frozen
instance is represented by the retained freeze while recovery stays RUNNING and
blocked. HOT needs exact post-repair running/unpaused observation; COLD can be
honest already-absent compute, not necessarily removal by this recovery. The
suggested mandatory UNPAUSED/REMOVED action enum would incorrectly exclude
legitimate INTENDED/HOT recovery requiring no unpause and already-absent COLD.
The source comment now states these semantics. Synthetic SQL cannot authenticate
the factual truth of any physical observation; Stage8/9 must supply that boundary.

## Other executed repair evidence

[V] boundary-carrier-red records 5 controls / 3 intended failures. One is the
regex oracle miss, one is the combined error-message oracle, and one is unwanted
frame invalidation after open failure; do not call all three authorization holes.
The first repaired targeted plus real-parent selection passes 30/30. Subsequent
source-absence/source-window selections pass 36/36. All are isolated repair
evidence, not formal repository RED/GREEN or a final aggregate.

[V] The ordinary local queue also found 64 standing material paths versus the
74 actually executed paths in aggregate r30. The repaired package command now
enumerates all 74 exactly. None of the ten missing command entries was missing
from the old candidate/annex or omitted from that recorded aggregate execution.

[V] Two-file retirement adjacent execution completed 360/360 with unchanged pins
(stage-04-review-retirement-adjacent-20260916.json). The successor audit
stage-04-reviewed-repair-audit-20260916-r1.json passes all seven checks with
unchanged current pins: both complete configured TypeScript projects, byte-exact
regeneration, independent AST/source-universe checks, both-driver physical
inventory, and retained Stages 1/2 and 3 selections. This is not whole-tree
typecheck coverage; the existing 49-path exclusion gap is unchanged.

[V] Current-byte aggregate/private reruns and final exact annex are complete as
recorded at the top. [U] Formal repository application/exit gates are still open.
Historical intermittent failures
and the same-process mixed-library 2/4 counterexample remain disclosed, not fixed
by later passing counts. No Stage-4 receipt or Stage-5 handoff is authorized yet.
