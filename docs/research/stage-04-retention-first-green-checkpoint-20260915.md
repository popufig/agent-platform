# Stage 4 — First retention implementation and exact HOT admission

`[V]` Successor: `stage-04-expiry-first-green-checkpoint-20260915.md`. This retained
r15 checkpoint is historical evidence, not a current-byte pin after the expiry cut.

## Authority and preserved history

`[V]` Continue original ACTIVE goal `01a062c5-41af-7450-9d72-399d28075ad8` under
Decisions #62/#67. The previous turn produced new real-parent RED and a verified
private clock probe; it was progress, not a blocked audit. The repository runtime,
branch/HEAD/index, frozen r1/r2 isolates and annexes remain preserved. Work remains
inside `/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
No formal postimage is applied, external review started or Stage-8/9 behavior added.

`[V]` Previous complete preservation is r14. Its 343 files were reverified before
this cut; its hash is `e47128f665873c80d9890630dc620d70786d12867127124685a5444ed2ef3a9f`.
It remains historical evidence, not a pin for the newly changed schema below.
The predecessor checkpoint is `stage-04-retention-event-checkpoint-20260915.md`.

## Implemented isolated first cut

`[V]` PSE now appends the selected nullable last-use time and mutation pair, exact
UUID-v4/BINARY/same-Session ancestry, deferred future-M timing, null/null genesis,
non-erasure/monotonicity, PRESENT non-null requirement, and payload-CAS inclusion.
B1 exact RAW1 decoding and its pure raw-graph test include the pair. No additional
selector, expiry mirror, default, table, index or operational writer is introduced.

`[V]` One reject-only cross-owner guard requires the retention effect of actual
route-attached admission, current valid terminal, publication or successful
restore/activation. Lazy attachment is the Turn-owned activation arm. The guard
does not authorize those transitions: existing exact typed ownership and deferred
activation/publication graphs remain mandatory. The distinct actual event owner
set must have zero or one member; ambiguous different owners fail closed.
With no qualifying event, the pair is preserved. A qualifying event writes the actual SQL database
time and its exact M, except that a backwards clock preserves **both** old fields.

`[V]` Fleet activation follows the exact member W/RESTORE M, typed restore binding,
batch claim and current live claim lease/epoch. It does not treat a global claim,
STARTUP M, historical arbitrary M or another member as the retention owner.
Ordinary/lazy/FAILED activation retains its own typed current owner. Private
positive test writers now include the required pair in the same existing PSE CAS;
they do not publish through a production helper or manufacture parent keys.

`[R]` The first postimage probe failed 0/10 because the new Fleet subquery mistakenly
looked for claim columns on the typed RESTORE parent. Those columns belong to M
and the batch/common claim graph. Repairing that join gives 10/10 in postimage r2;
this syntax/schema-attribution failure is not intended security RED. The original
receipt remains retained. Current same-test postimage r3 is also 10/10.

`[V]` A second independent real-parent attack exposed missing HOT Turn route
snapshot closure. Retention hot-admission r1 is 2/4 with two actual missing
rejections; the exact-current-route positives commit. Mutation birth now requires
the current HOT ACTIVE route/generation/sandbox/deployment/C, or the all-null
tuple for NEW/WARM/COLD/EXPIRED. The identical r2 probe passes 4/4. No new parent,
compatibility arm or lazy-attach alias is added.

## Current targeted evidence and exact limits

`[V]` These private probes match the current candidate and use the unchanged
authority SQL expression in explicit child-only realtime control. They do not
modify host time, production connection policy, schema guards or stored ancestry:

| Receipt | Result and obligation |
|---|---|
| `stage-04-retention-event-postimage-20260915-r3.json` | 10/10: complete committed history, lazy attachment, current terminal, publication and cleanup retention |
| `stage-04-retention-event-adversarial-20260915-r2.json` | 26/26: omitted/wrong/erased pair, standalone edits, exact same-ms ownership, backwards-clock paired retention and publication omission |
| `stage-04-retention-hot-admission-20260915-r2.json` | 4/4: complete current-route positive versus route-less HOT birth rejection |
| `stage-04-retention-terminal-restore-20260915-r1.json` | 12/12: current FAILED terminal, crash/expired cleanup and renewal non-use, FAILED restore owner and per-member Fleet restore attribution |

`[V]` The 52 cases above are separate targeted selections, not 52 tests already
included in the 70-file aggregate. Scripts, literal child tests and the private C
clock shim must join the final source/test/tooling annex if retained. No partial
scope review is literal-annex PASS. Child time can differ by one millisecond from
the julianday-derived authority time; tests observe the actual SQL value.

`[V]` The first adjacent run passes 202/202 across B1, both proof files, FAILED
recovery and Fleet activation. The first strict typecheck passes. Audit r28 passes
all seven gates on its earlier 1,815-position candidate. The later root-closure
candidate's audit r29 again passes all seven, including both complete TypeScript
projects, independent manifest/AST/dual-driver inventory and retained Stages 1–3.

`[R]` Aggregate r24 is 2,661/3,021, not GREEN. Two failures are the stale physical
object count (652 versus 653); the other 358 are one incorrect test-port rule:
three existing ABORTED_CRASH clear sites were made to refresh use. Crash cleanup
is a non-use event, so those added assignments were removed, leaving the original
clear semantics and new runtime guard intact. The exact layout count now includes
both new triggers. The 14-case quiescent/layout/retirement repair selection passes.
No runtime constraint was relaxed, and these setup regressions are not RED credit.

`[V]` Current manifest: 1,816 positions / 650 physical objects / 38 schema contracts /
337 owner contracts / 147 fixed methods, 6,686,201 bytes, SHA-256
`22defa28d1c9d5f5c63316c3725f0d9d18d16ce844579eacc11d856cfd2db863`.
Both drivers install 654 objects / 87 tables and prepare 261 DML statements.
The 16 group counts are 33,31,28,307,305,186,15,104,20,16,12,494,24,49,173,19.
TypeScript remains 324 total / 173 later-stage excluded / 151 retained.

`[V]` Current aggregate r25 passes 3,021/3,021 (359,690.474 ms); full
COLD/replacement target r7 passes 536/536 (254,267.328 ms); current proof r10
passes 75/75 (10,315.241 ms). All jobs are terminal. Preservation r15 verifies
all latest passing selections, seven audit gates and the explicitly failing PSE
selection against the same unchanged 343 files. It measures 22 changed paths
since r14 and 38 changed/added paths versus frozen r2, with unchanged 261-file
repository baseline, 338-file frozen r2, branch/HEAD/index and both annexes.
SHA-256: `22990e535bd1ad9af5182d42400df7bccc0b74fbb23c775cac5d93a0e4bf873e`.

## Explicit additional adjacent gap and remaining work

`[R]` Two old PSE leaf-test files were not part of the 70-file selection. Executing
them separately against immutable r2 gives 43/72, with 29 pre-existing failures
from abbreviated mutation parent keys and an already-stale 20-column declaration.
The current retention candidate is 13/72, with 59 failures. Both complete receipts
are `stage-04-retention-pse-adjacent-{baseline,current}-20260915.json`. The latest
current-pin rerun, `stage-04-retention-pse-adjacent-current-20260915-r2.json`, again
reports 13/72, with all 59 failures retained. Do not repair
their fake parent tables or count these as intended RED. Port their retained
obligations to complete real parent histories and exact full-DDL corruption probes,
as done for proof tests; include the port in the final aggregate/typecheck/annex.

`[U]` Complete explicit all-event/non-event/fencing/omission coverage, the eighth
WORKSPACE_EXPIRE ordinary parent/root plus expected-retention snapshot, current
due proof/candidate settlement and reverse COMMIT closure. Actual EXPIRED startup,
failure return, later reuse/publication/GC, exact counter reserves and the old PSE
test port remain. The new terminal event query currently contains an unreachable
TURN `ABORTED` alternative (the table permits current failure as `FAILED`); trim
that dead alternative in the next schema cut, without admitting reaper outcomes.

`[U]` Finish the complete literal source/test annex and its applicable single-model
review, formal intended RED/smallest fresh GREEN/application and every final gate.
Only then write Stage-4 completion receipt, update plans and Stage-5 handoff and
advance the same full goal. Prior unexplained intermittent failures remain retained.
There is no new material-authority gate, routine digest reply or permission request.
