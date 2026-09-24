# Stage 4 — Session-local fresh-owner removal and atomic retirement

`[V]` Superseded for current status by
`stage-04-session-local-recovery-checkpoint-20260915.md`: dedicated retirement
recovery now has two-driver evidence and a 2,656/2,656 aggregate. This document's
counts and remaining-work statements are preserved as the earlier checkpoint.

## Active status

`[V]` Continue original goal `01a062c5-41af-7450-9d72-399d28075ad8` under
Decision #67. The latest product observation is ACTIVE. This is another turn of
actual implementation/evidence progress, not a blocked audit or material gate.
No new goal, routine SHA acceptance or repeated scope review is required.

`[V]` The only working runtime remains
`/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
Repository runtime, immutable r2 and the earlier reviewed annexes are not edited.
The preceding publication checkpoint is historical evidence; its two next tasks
(fresh cleanup admission and successful removal/terminal settlement) now have
executable positive and adversarial draft coverage.

`[U]` Stage 4 is not complete. Recovery, compute loss, the other three dedicated
parents, ordinary startup, expiry/retention and the complete source-and-test
annex/review/application gates remain. No Stage-5 handoff or completion receipt
is claimed. No external capture/remove/restore behavior is exported.

## Implemented boundary and ownership

`[V]` A published retirement retains CAPTURING, its exact current route and
durable proof/context, while the old publishing M stays COMMITTED. Cleanup uses
a distinct fresh ROUTE_RETIRE M. Admission order is PSE pending new owner ->
existing ordinary purpose parent -> R REMOVING with its exact terminal header ->
new M -> COMMIT. Deferred owner/status keys reject every incomplete cycle.
Root admission requires the full matching typed R and ordinary parent, current
A, exact source/base/service/trace and null Fleet ancestry; a fresh id alone is
not permission. A fresh current-A owner may clean a source created under an older
A, without changing or reviving its publishing M.

`[V]` The immutable terminal header records M id, deployment epoch, source row
version, service principal, trace, input digest and database-clock intention time.
REMOVING -> REMOVED records the exact frozen container's absence time and binding
digest under the current owner/lease. Missing, foreign, future-clock or stale-A
receipts are rejected. These are private synthetic SQL facts in tests, not
authenticated external removal or residue-cleanup effects.

`[V]` Successful final transaction order is PSE COLD/no route (owner retained) ->
G RETIRED -> batch RETIRED -> scope IDLE/epoch+1/no batch -> R COMPLETED with
residue receipt -> terminal M COMMITTED -> PSE owner clearance -> COMMIT.
The selected Workspace/Transcript proof, cwd and environment remain unchanged.
R validates the complete source/terminal graph; M validates it again at current
A/lease; owner clearance preserves the exact completed result. Both directions
of the live generated keys prevent partial COMMIT. Completed history retains
proof/identity and immutable retired G/batch, not a permanent PSE/current-scope
or candidate-READY requirement.

`[V]` Three actual bypasses were closed: an unowned local route cannot retire;
ownerless context cannot change after retirement release; every published batch
now requires its exact published scope, including Session-local batches. The
scope obligation ends for retired history. Existing Fleet terminal ownership,
whole-scope completion and claim-derived child graph remain unchanged.

## Executed evidence

`[V]` All JSON receipts below are append-only in `docs/research/`:

- `stage-04-session-local-cleanup-admission-red-20260915.json`: 90 controls and
  two positive histories rejected by the previous published blocker. First GREEN
  is 92/92. Expanded admission covers missing parent/phase/root, wrong purpose,
  trace/base, Fleet claim, stale A, a fresh current-A owner and immutable header.
- `stage-04-session-local-removal-red-20260915.json`: 120 controls and two
  positive removals blocked by the earlier closed phase graph; GREEN 122/122.
- `stage-04-session-local-retirement-terminal-red-20260915.json`: 122 controls
  and two complete histories blocked by the old published-state guard; GREEN
  124/124. These three REDs are missing-functionality evidence, not exploits or
  missing-schema errors.
- `stage-04-session-local-terminal-bypass-red-20260915.json`: 172 controls and
  four actual missing-exception attacks for unowned route retirement and context
  injection after owner release.
- `stage-04-session-local-scope-release-red-20260915.json`: two actual unowned
  scope-release failures plus two mismatched expected-error assertions. The latter
  still rejected at the selected-route guard and are not RED credit.
- `stage-04-session-local-cleanup-complete-green-20260915.json`: 178/178, including
  missing removal/residue evidence, omitted terminal components, split COMMITs,
  stale A at result/M/clear boundaries, and context injection before/during/after
  release. Both native drivers use actual complete parents.
- `stage-04-session-local-aggregate-20260915-r8.json`: 2,560/2,562. The two failures
  were older birth-retention tests expecting the former generic phase error for
  a direct INTENDED -> COMPLETED attack. The new exact completion guard correctly
  rejected both. Only that test's precise expected error was changed; no attack
  or implementation check was removed or relaxed.

`[V]` Current-byte audit r13 passes all seven checks: both complete TypeScript
projects, patch-free/network-free manifest regeneration, independent AST oracle
with 12 negative controls, both-driver physical inventory/statement preparation,
retained Stage-1/2 225/225 and Stage-3 115/115. Both drivers install 607 objects /
84 tables and compile 252 DML preparations, with zero missing edges or parent-key
gaps. Manifest: 1,769 positions, 603 manifested physical objects, 38 schema / 337
public / 147 fixed / 589 private contracts, 6,156,718 bytes, SHA-256
`35de9c11b3c4390e277512501b1f64aaf4c6ea6a9344619df648990a1b575cd9`.

`[V]` Final current-pin two-file targeted rerun passes 252/252 in
`stage-04-session-local-cleanup-complete-green-20260915-r2.json`. The 68-file
aggregate passes 2,562/2,562, zero skips/todos, in
`stage-04-session-local-aggregate-20260915-r9.json` (188,840 ms). Audit r13 and
both test receipts exactly match all 342 current candidate pins. All jobs are
terminal; no candidate source was edited while any of them held its pins.

`[V]` Full inventory, 20 changed/added paths versus r2, per-path whitespace checks
and all three matching evidence pointers are in
`stage-04-session-local-preservation-20260915-r5.json`, SHA-256
`743b343a3f23dce89a237e8d05f200834055a41904befee1aa57dc0728d39df8`.
The 261-file repository baseline, 338-file frozen r2, r1/r2 annex bytes and r2
annex index all reverified unchanged. Branch remains
`feat/assistant-ui-agent-messaging`, HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`, Git index SHA-256
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`.
No reset, clean, stage, commit, formal runtime application or external review was
performed. The original goal was freshly observed ACTIVE after the reruns began.

## Next exact work — same goal, no ordinary pause

1. Complete compute-loss and the dedicated retirement recovery parent. The current
   successful-capture branch requires frozen/captured receipts; do not apply that
   draft restriction to loss before freeze by fabricating quiescence or capture.
   Use explicit closed source/outcome arms retaining the last actual durable proof.
2. Fence abandoned capture/cleanup owners with actual current A, database-clock
   lease and increasing recovery ownership. Preserve original creator/input and
   never resurrect a terminal M. Honest return requires exact cleanup; unaccounted
   external ownership remains a typed blocker, not generic FAILED or elapsed-time
   proof. The present successful-phase keys/root guard must gain the complete
   recovery graph, not be weakened to admit an untyped replacement owner.
3. Complete ordinary startup and startup recovery in their dedicated parents,
   including the SESSION_ADMIN batch arm, full restore, honest source return and
   ROUTE_REPLACE's retained old-to-new/target-C ancestry. Do not borrow Fleet,
   lazy-Turn or FAILED-family authority.
4. Complete accepted expiry/retention and the outstanding old proof-fixture port.
   The latter is a separate unported selection, not covered or credited by this
   aggregate. Do not add fixture parents or delete its negative cases.
5. Freeze the complete source AND test annex, satisfy its applicable single-Claude
   model review and formal intended-RED/smallest-GREEN/application gates, write the
   exact Stage-4 receipt, update all live plans and write the Stage-5 handoff before
   advancing. No routine SHA reply or repeated scope review is needed.
