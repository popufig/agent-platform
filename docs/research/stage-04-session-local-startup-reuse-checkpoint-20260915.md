# Stage 4 — Fresh startup reuse and retained container identity

`[V]` Continue Decision #67 and the original ACTIVE goal, after cleanup preservation
r10 and the explicit capture-failure correction. This is isolated source/test work,
not reviewed annex application or Stage completion. No Stage-8/9 behavior or
authenticated container-observation credit is claimed.

## Real reusable histories

`[V]` The existing birth test now runs its complete ordinary graph repeatedly on
one real database, with actual next mutation-storage id, fresh route endpoint and
host port. No abbreviated parent DDL or directly fabricated lifecycle/proof row is
introduced. Existing negative variants remain. After ordinary cleanup returns NEW,
a second fresh admission, restore, allocation, Health and activation reaches HOT
at the next generation while the whole previous terminal graph stays byte-equal.
The initial reuse/activation/cleanup selection passes 6/6 in
`stage-04-session-local-startup-reuse-probe-20260915.json`.

## Temporal conflict counterexamples

`[R]` `stage-04-session-local-startup-container-temporal-red-20260915.json`
passes eight controls and fails four missing-exception assertions: after late
container removal was retained only in Q, a later prepared allocation could claim
that same container id, in the same Session or another Session. The existing
prepared-to-prepared conflict guard did not include the Q history. The opposite
direction (Q observation against an existing prepared allocation) already rejects.

`[V]` The existing prepared allocation reject-only guard now includes retained Q
observations from another route. No new field/table/data-changing trigger is added.
Temporal GREEN passes 12/12, retaining valid distinct-id and full startup controls.

`[R]` `stage-04-session-local-startup-container-history-red-20260915.json`
passes six controls and fails four missing-exception assertions: a different
startup's Q could adopt the first startup's retained late container id, both across
Sessions and sequentially in one Session. The observation predicate now rejects
another startup's retained non-null identity. Same-attempt reobservation remains
legal; no global UNIQUE that would prevent legitimate repeated recovery is added.
Combined late-container/reuse GREEN passes 24/24 in
`stage-04-session-local-startup-container-history-green-20260915.json`.

`[R]` Same-attempt repeat RED passes two controls and fails six assertions: both
drivers allow changing or forgetting a retained late identity, and reject honest
ABSENT with that already-known id. Exact evidence is
`stage-04-session-local-startup-container-repeat-red-20260915.json`. The existing
observation predicate now requires every prior non-null identity for the same
startup to match, while accepting ABSENT with that retained identity. Null remains
legal only when no prior identity was learned. This is not an alternative owner or
an alias; the original attempt and each recovery record remain immutable.

`[V]` Combined repeat/history/prepared/reuse selection now passes 30/30 in
`stage-04-session-local-startup-container-repeat-green-20260915.json`.

`[V]` Current two-file target passes 508/508 (238,171.963834 ms), with no skipped,
cancelled or TODO cases, in `stage-04-session-local-reuse-failure-current-target-20260915.json`.
Audit r22 passes all seven gates on the same candidate. The regenerated manifest
retains 1,814 positions and 648 physical objects, with 6,669,544 bytes and SHA-256
`ca305c0bf7908c33fe6b90c105f5c8852238d8a1e88b353c9d4c11794ef0a77f`.
Both drivers install 652 objects / 87 tables, prepare all 261 DML statements and
report no missing edges or parent-key gaps.

`[V]` Full aggregate r18 passes 2,948/2,948 (356,377.835792 ms), with no skipped,
cancelled or TODO cases. All 343 input/output pins match current target and audit.
Preservation r11 SHA-256 is
`9a7a039095d32a8f436d47d3db2b0b615daa5f2489fbe45fe56a99f016594dac`.
It records unchanged repository/frozen baselines, original branch/HEAD/index,
immutable r1/r2 annexes and clean diffs across 25 changed/added paths versus r2.
All jobs are terminal. No external review is running; original goal remains ACTIVE.

`[U]` Old proof selection r3 remains 44/67 at these same pins, explicitly open.
Next close actual COLD/EXPIRED/ROUTE_REPLACE startup histories and exact Workspace
ancestry, counter reserves, expiry/retention, proof port and complete annex/formal
gates. Stage 4 remains incomplete; no Stage-4 receipt or Stage-5 handoff is claimed.
