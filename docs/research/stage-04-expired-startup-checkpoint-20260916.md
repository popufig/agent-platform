# Stage 4 — Actual EXPIRED startup, history and concurrency evidence

## Current authority and preserved candidate

[V] Original goal 01a062c5-41af-7450-9d72-399d28075ad8 remains ACTIVE. Decisions
#62/#67 continue to authorize this work without routine SHA input. Dedicated
Session parents retain full functionality and separate Fleet ownership. This turn
adds private real-parent evidence only; it changes no candidate runtime file.

[V] Preservation r19 pins the same 345 files as r18, zero changed since r18 and
47 changed since frozen r2. Receipt SHA-256:
930b5c8db7ade292a9a80b0a800152d9ddff833fd5d05cfd8ec2bf355944cc99.
Candidate: /tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime.
The unchanged 74-file aggregate r29 remains 3,153/3,153, PSE r5 remains 74/74,
audit r41 retains all seven PASS gates and prior private-clock selections retain
110/110. These were reverified by exact input/output/source pins, not rerun or
relabeled as new test executions. The predecessor checkpoint is
stage-04-pse-real-parent-port-checkpoint-20260915.md.

## Actual expiry, restore, failure return and later history

[V] Expired-startup r2 passes 20/20 across both native drivers. Every case starts
with complete real Session, attributed Transcript, attached Turn, successful
capture and COLD history. It then admits the exact WORKSPACE_EXPIRE owner at the
30-day boundary and commits proof/PSE/orphan/M/owner release. The starting state
is genuinely EXPIRED with Workspace proof 2/null, not a relabeled COLD fixture.

[V] The startup transaction body is emitted from the existing complete
session-lifecycle-v12-birth-authority.test.ts run helper; all retained statements
and typed parents remain. Cases prove successful EXPIRED-to-RESTORING-to-HOT,
failed startup cleanup returning to the same EXPIRED proof, repeated recovery,
reuse after successful cleanup, and omitted activation/return/owner-release
steps rejecting. Failed attempts preserve the prior retention pair; successful
activation records the exact COMMITTED RESTORE owner at its DB-clock event.

[V] Later capture publishes PRESENT proof 3, then a second due expiry publishes
EXPIRED proof 4. The retained sequence is 0/ABSENT, 1/PRESENT, 2/EXPIRED,
3/PRESENT, 4/EXPIRED. Prior expiry owner/carrier, proofs, Transcript and old
candidate history remain unchanged until the candidate's own legal GC metadata
transition. Both orphan candidates may progress to DELETING with their required
deletion claim and then retained DELETED tombstones without rewriting PSE/proofs.

[R] Expired-startup r1 was 18/20: its GC statements omitted the mandatory
deletion-secret/lease tuple and failed the existing CHECK. R2 preserves that
omission as an explicit rejected statement with unchanged bytes before the full
positive transition. The runtime guard did not change. R1 and its child/runner
remain immutable; this was test repair, not production security RED.

[V] These are synthetic SQL startup, Health, capture, cleanup and deletion facts.
No guest restore, object removal, authenticated host receipt, dispatcher or
Stage-8/9 operational behavior is claimed.

## Exact admission and real Fleet fencing

[V] Expiry-fences r1 passes 34/34: seventeen variants on both drivers, each with
a complete positive expiry control after exact rollback. The history contains two
actual immutable configurations and two actual Sessions. Checks reject old C,
mixed configuration/bundle digests, other-Session parent/root ownership, null or
unknown service, actor substitution/double attribution, wrong lifecycle,
stale row-version, wrong previous selector, borrowed retired route, a claim-owned
tuple, historical/foreign Workspace and wrong A epoch. The current-C positive
uses configuration 2 and commits the exact SERVICE expiry owner. These are
admission facts, not yet a post-admission configuration-change proof.

[V] Expiry-fleet-claim r1 passes 6/6. A complete real Fleet UP claim, binding,
scope, batch, prepared route and child references concern the other actual
Session. This is not a fake claim row or scope alias. Expiry rejects when the
claim precedes admission, when the still-RUNNING claim has exceeded its lease,
and when the claim arrives after expiry admission but before publication.
The latter rechecks the claim at the mutation's effect boundary. Exact snapshots
remain unchanged after rejection, with separate complete expiry success controls.

## Concurrency evidence and retained counterexample

[V] Cross-process concurrency r3 passes all four combinations of node:sqlite and
better-sqlite3. A separate worker cannot admit under another BEGIN IMMEDIATE,
cannot replace a committed current expiry owner, and cannot reuse the old COLD
snapshot after expiry commits. One owner and one EXPIRED proof remain. The worker
is separately hash-pinned and uses actual configured native connections to the
same complete test database, not a production opener or fabricated read.

[R] Same-process concurrency r1 was 2/4 because mixed-driver row objects differed
in prototype. R2 compares row values and still reports 2/4: both mixed native
writer pairs unexpectedly commit admission despite another connection's BEGIN
IMMEDIATE. Same-driver cells reject correctly. This is a genuine observed lock
boundary counterexample, not fixed by the separate-process PASS. Its underlying
cause remains unverified; source/receipts are preserved and docs/falsified.md
records the limit.

[V] The retained Registry runtime uses node:sqlite configured writers and closes
startup Better snapshots before activating them; Better reopen is read-only.
Source inspection is not a proof of every future process composition. Preserve
the sequential driver handoff and configured writer ownership. Do not add mixed
native writers, a driver fallback or broad cross-driver same-process lock claims.

## Verification, preservation and adversarial review

[V] Four new positive selections add 64 passing cases (20 + 34 + 6 + 4), separate
from the unchanged aggregate and prior 110 private-clock cases. Preservation r19
binds fourteen passing receipts and the explicit same-process 2/4 counterexample
to the same 345-file candidate. All runs are terminal. No external review ran.
Literal child/worker/runner bodies must join the final source-and-test annex.

[V] Branch feat/assistant-ui-agent-messaging, HEAD
0d6c56d9bf17a468300880ee98086d32f1b72a3d and index SHA-256
405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b are unchanged.
All 261 repository runtime files, complete frozen r2 and both annexes verify.
Historical r1 temp storage remains 70 present unchanged / 260 missing, with all
330 hashes reproducible read-only from annex plus baseline; nothing was restored.
Manifest remains 1,823 positions / 656 physical objects / 660 installed objects /
87 tables, SHA-256
0637cceaa4481ac2dcc5839b0e8f7d72221138cffcd4def8178a195cdcf2c601.
No reset/clean/staging/commit or runtime application occurred.

[V] Self-review attacked five overclaims: EXPIRED relabeled as COLD; recovery
silently refreshing retention; old proofs pinning mutable candidate states;
fabricated Fleet ancestry; and independent-driver tests mistaken for shared-lock
evidence. Complete histories, preserved attribution and proof bytes, real claim
graphs and the explicit same-process counterexample address the evidence scope.
This self-review does not replace independent literal-annex review.

## Next execution — same goal

[U] Finish ACTIVE Agent/Session status and post-admission current-C fencing,
remaining nullable-key and bounded-counter matrices, then complete literal
source AND test/tooling annex generation and the applicable single-model review.
Retain all observed counterexamples and the process/driver boundary qualification.
Formal intended RED/smallest fresh GREEN/application and final gates still follow.
Only actual Stage-4 closure permits its completion receipt, all-plan updates and
Stage-5 handoff. The same Stages 1–16 goal continues without ordinary pauses.
