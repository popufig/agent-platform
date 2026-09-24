# Stage 4 — First exact Workspace expiry cut

## Current successor checkpoint

[V] Current source-pin verification is preservation r18 and
stage-04-pse-real-parent-port-checkpoint-20260915.md: 345 files, PSE 74/74,
74-file aggregate 3,153/3,153, seven audit gates and separate expiry/retention
110/110. Evidence below remains historical; it does not complete Stage 4.

[V] Superseded for current pins by stage-04-ordinary-real-parent-port-checkpoint-20260915.md and preservation r17. The r16 evidence below remains historical and unchanged in meaning.

## Authority and status

`[V]` Original goal `01a062c5-41af-7450-9d72-399d28075ad8` remains ACTIVE under
Decisions #62/#67. Boss's dedicated Session-local parent acceptance is recorded in
#67; no additional material choice or routine SHA reply is required for this cut.
Work remains inside `/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
No repository runtime postimage, Stage-8/9 scheduler/dispatcher/byte deletion,
compatibility path, second opener, partial publisher or new review is introduced.

`[V]` The predecessor is `stage-04-retention-first-green-checkpoint-20260915.md`
and preservation r15. Its aggregate/target receipts remain historical, not current
pins after these edits. The isolated expiry work below is not formal reviewed
RED/GREEN, an implementation-ready annex, external review PASS or Stage completion.

## Intended failures and isolated repair

`[R]` Current-owner RED r2 records four actual missing rejections: both drivers
commit ownerless COLD-to-EXPIRED state while retaining PRESENT Workspace, and both
commit a new EXPIRED proof/selector/orphan through a current COMPACTION mutation.
The latter attack changes its admission mode to DRAINING before publishing.
Four complete-history and ordinary COMPACTION controls pass. In r1, the wrong-
purpose branch hit an existing admission-mode guard; those two failures are not
intended RED. Preserve both receipts and literal child sources separately.

`[V]` The ordinary carrier now appends the two selected expected-retention fields,
requiring them only for the eighth WORKSPACE_EXPIRE purpose, with an immediate
same-Session last-use M FK. Other seven purposes retain null/null snapshots.
The existing parent/root DRAINING matrices include expiry; the existing local
five-object inventory and composite PK are unchanged. Post-admission row version
reserves two further CAS increments; Workspace base version must permit +1.

`[V]` The expiry root/proof guards require the exact ordinary SERVICE owner,
null route/claim, COLD/DRAINING source, ACTIVE product/Agent, current C and A,
unexpired database lease, exact retained snapshot, PRESENT proof/READY candidate,
no RUNNING Fleet claim and integer database-clock due time at exact 30-day equality.
Neither old publishers nor another ordinary purpose can create non-PRESENT proof.
PSE lifecycle EXPIRED must select EXPIRED proof; honest recovery returns may retain
their existing proof and still require their existing typed recovery graph.

`[V]` Success orders new EXPIRED proof, detached EXPIRED PSE, exact base candidate
orphan, M COMMITTED, then PSE owner clear/OPEN in one transaction. The existing
running-owner FKs close owner release; a new bounded generated committed-expiry
version/state projection references the immutable proof's exact Session/version/
publisher/state UNIQUE key. Proof still requires its publisher COMMITTED at COMMIT.
Terminal guards require selected proof and orphan; abort/expiry cleanup requires
unchanged COLD/PRESENT source. Retained history does not permanently FK candidate
ORPHANED or PSE EXPIRED, so later lifecycle/GC is not deliberately state-pinned.
Actual later-history positives remain an explicit open gate below.

`[R]` Atomic r1 passed 42/42 under fixed child time. An added advancing-time positive
then correctly exposed an over-strict implementation: M settlement compared the
candidate's earlier orphan time to a later statement's database time. Atomic r2 is
42/44, with exactly those two legitimate schedules rejected. The corrected guard
checks database time when orphaning, and checks the retained state/identity at M
settlement. It does not require separate statements to share one millisecond.
Atomic r3 passes 44/44; r4 adds actual A-local epoch fencing/re-admission and forged
orphan-time rejection, passing 48/48. No retry or production clock change hides this.

## Current verification and precise exclusions

`[V]` Current-pin expiry-owner r5 is 8/8; atomic r6 is 48/48. The latter includes
exact due admission/success, both incomplete admission prefixes, every success
prefix, each omitted write, orphan-before-detach, wrong retained snapshots,
premature expiry, expired lease, backwards time, advancing statement time, abort/
expired cleanup with fresh re-admission, restored A rejection/current-A admission,
and forged orphan time. Every negative transaction is rolled back and checked
against the retained real source; admitted owner and old candidate remain intact.

`[V]` Retained-history r1 adds two complete expiry-history controls, one per driver.
After success, with recursive triggers OFF, each checks deletion, identity UPDATE,
REPLACE, INSERT OR REPLACE and UPSERT against the actual expiry M, ordinary parent
and EXPIRED proof: 30 rejected attacks total, with exact retained bytes and clean
FK checks after rollback. These 2/2 cases do not yet cover every nullable-helper
attack or the later restore/publication/GC histories.

`[V]` Current retained-history r2 repeats 2/2 on the final cleanup-test-port bytes.

`[V]` Four current retention reruns pass 10/10 + 26/26 + 4/4 + 12/12 (52).
These 52 and the separate 58 expiry tests are not already part of the 70-file
aggregate. Literal child scripts/runners and the C private-clock shim must join
the final annex if retained. The shim changes only explicit private child realtime;
unchanged authority SQL observes its own clock. SQL host/Health/capture/cleanup/
restore observations remain synthetic receipts, not authenticated external effects.

`[V]` Adjacent r1 is 74/75 due solely to the old Workspace UNIQUE-count assertion.
The corrected exact declaration checks both complete BINARY keys, not a relaxed
count; adjacent r2 passes 75/75, as does current r3. Audit r31 passes all seven gates, including both
complete TypeScript projects, byte-identical manifest regeneration, independent
AST contract exhaustion, dual-driver physical inventory/261 prepared DML and
retained Stages 1–3. Audit r30 passed on the earlier test-declaration bytes.

`[V]` Manifest: 1,823 positions / 656 physical objects / 38 schema contracts /
337 owner contracts / 147 fixed methods; 6,739,097 bytes; SHA-256
`0637cceaa4481ac2dcc5839b0e8f7d72221138cffcd4def8178a195cdcf2c601`.
Both drivers install 660 objects / 87 tables and prepare 261 DML statements.
Group counts: 33,31,28,307,305,186,15,104,20,16,12,501,24,49,173,19.

`[R]` Aggregate r26 is 3,017/3,021. Four existing Fleet cleanup forgery tests tried
to write EXPIRED against a retained ABSENT proof outside their rejection assertion;
the new PSE guard correctly refuses that earlier statement. The attacks are kept
at their actual rejection boundary, assert unchanged transaction state, and then
complete honest NEW cleanup. Both full cleanup files pass 60/60; audit r32 passes
all seven gates. No runtime guard changed in this repair.

`[V]` Current 70-file aggregate r27 passes 3,021/3,021 (378,438.837 ms).
Preservation r16 pins aggregate r27, audit r32, adjacent r3 (75), cleanup (60),
expiry-owner r5 (8), atomic r6 (48), retained-history r2 (2), retention postimage
r5 (10), adversarial r4 (26), HOT admission r4 (4), terminal/restore r3 (12), and
the explicitly failing ordinary leaf r2 (11/58) to the same unchanged 343 files.
It measures 11 changed paths since r15 and 41 changed/added paths since frozen r2.
SHA-256: `5581eb7686e00089700ad69216e04192417178b6f70eebf91121ceb289c63bb2`.
All jobs are terminal; no external review is running. The 261 repository runtime
files, branch/HEAD/index, 338-file r2 and both frozen annexes remain unchanged.

`[R]` Expanded preservation inspection found the historical r1 temporary directory
contains only 70 of its indexed 330 files: 260 are absent, zero present files
differ. Cause is unverified; it is not assumed to be a sparse original because
the freeze script indexed a complete directory. No missing file was reconstructed
or any existing byte overwritten. Both annex hashes and all 95 r1 / 104 r2 literal
bodies verify. Every one of r1's 330 candidate hashes is also reproduced read-only
from its exact immutable annex plus the verified unchanged repository baseline.
The authoritative frozen bytes remain available; current r2/candidate work is not
blocked. r16 explicitly records the missing paths instead of claiming the old
temporary directory is intact. Do not use that incomplete directory for new tests.

`[R]` The separately executed ordinary leaf tests expose another required port:
frozen r2 is 58/58; current r2 is 11/58 (47 failures). Their 19-column declaration
and abbreviated PSE/mutation fixtures cannot express the accepted 21-column
carrier and real retained-use parents. Preserve those results; do not add fields
to counterfeit fixture parents, delete attacks, skip files or call these failures
security RED. Port all retained obligations to complete real-parent histories and
exact full-DDL corruption probes. The old PSE leaf port remains separately open:
r15 was 13/72 versus frozen r2 43/72, not rerun in this cut.

## Next execution, no ordinary pause

`[U]` Complete expiry's current-C/service/Session/Agent/claim/concurrency matrices,
actual EXPIRED startup and honest failure return, later publication/repeated expiry/
candidate GC, immutable history/nullable projection attacks, and all bounded counter
reserves. Port the ordinary and PSE leaf obligations; include both in the final
aggregate/typecheck/annex. The unreachable TURN ABORTED use-event alternative is
removed; FAILED remains the valid current failure and reaper outcomes are non-use.

`[U]` Then freeze the complete literal source AND test/tooling annex, perform its
applicable single-model review, formal intended RED/smallest fresh GREEN/application
and all final gates. The one completed expiry scope review is not repeated and is
not literal-annex PASS. Prior unexplained intermittent failures remain retained.
Only actual closure permits Stage-4 completion receipt, updated plans, Stage-5
handoff and advancement of the same full Stages 1–16 goal.
