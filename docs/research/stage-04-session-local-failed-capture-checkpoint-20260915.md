# Stage 4 — Preserve explicit capture failure through local recovery

## Boundary and prior checkpoint

`[V]` Continue Decision #67 and original ACTIVE goal from preservation r10
(`cd79545ebbdf899fe60352cd4629365f8808dcc64b7189a933f6f8172f9e2dd2`).
The prior cleanup cut passed 444/444 targeted, 2,906/2,906 aggregate and seven
audit-r21 gates. Those are prior pins, not automatic credit for this successor.
Candidate remains `/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`;
repository runtime and frozen r1/r2 are not changed or applied.

`[V]` Product invariant: a failed capture attempt does not erase its exact durable
checkpoint or authorize Session FAILED. The ordinary Session capture owner records
W FAILED while current; the same transaction abandons that owner, orphans the
unpublished candidate and selects the fresh dedicated recovery owner. A later
synthetic observation may establish honest HOT or unchanged-checkpoint COLD, never
invent capture success, grant Fleet authority or implement Stage-8/9 behavior.

## Evidence and smallest correction

`[R]` Initial `stage-04-session-local-retirement-failed-capture-red-20260915.json`
passed 10/10 but did not exercise FAILED: the branch edit landed in the preceding
FROZEN helper path. It is discarded as FAILED-path evidence, not counted as RED or
GREEN. The test branch was corrected before changing runtime constraints.

`[R]` Corrected RED r2 passes six controls and fails four legitimate FAILED-to-HOT/
COLD recovery histories across both drivers, specifically at `Session-local recovery
birth requires its exact abandoned source and fresh ordinary owner`. Actual W FAILED
was accepted under its current original owner; no missing parent/column/setup error
is credited. The old recovery predicate only allowed W ABORTED/EXPIRED equal to M.

`[V]` The smallest runtime correction extends that existing predicate to retained
W FAILED with the original capture M terminal ABORTED/EXPIRED. Existing exact W/R/M,
orphaned-candidate/base, source/context, current A, fresh owner and reason checks
remain. ABORTED/EXPIRED W still requires its matching original M result, not a later
recovery M result. No table, field, publisher or data-changing trigger is added.
First corrected GREEN passes 10/10 in
`stage-04-session-local-retirement-failed-capture-green-20260915.json`.

`[V]` Expanded full capture-file matrix passes 212/212 (72,515.806375 ms) in
`stage-04-session-local-retirement-failed-capture-matrix-20260915.json`. It includes
repeated HOT/COLD recovery, retained failure history, missing orphan settlement and
forbidden split W-result COMMIT, retaining all earlier capture cases.

`[V]` Successor current-byte verification now passes target 508/508, aggregate r18
2,948/2,948 and seven audit-r22 gates, all at preservation r11. See
`stage-04-session-local-startup-reuse-checkpoint-20260915.md`. No external review
or new permission gate is running. These are isolated gates, not a Stage receipt.
