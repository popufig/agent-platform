# Claim-purpose scope — local adversarial observations during the sole review

**Status:** `[V] SOURCE AUDIT / [U] DISPOSITION PENDING / NO IMPLEMENTATION`.

`[V]` These observations were made after freezing scope input
`0f1fb3406a8f35eee8feb5571218595235818acf287816d3c24764b4fea15d8b` and launching the sole review.
They do not alter that input, ask for another review, or select a new mechanism.

## L1 — cleanup-child FK timing is misdescribed

`[V]` Scope §3 item 4 says the referenced cleanup route immediately references its batch cleanup
operation. Actual isolated `session-startup-v12-schema.ts:650–652` declares that edge
`DEFERRABLE INITIALLY DEFERRED`. The binding's own proposed FK to the existing route can remain
immediate. Distinguish its immediate selected parent from the parent's already accepted internal
deferred construction edge. A pre-existing committed cleanup graph closes that edge before Admin
admission; the ordinary scope repair must not change existing cleanup timing.

## L2 — separate RESTORE/STARTUP terminal schedule lacks a legal intermediate owner shape

`[V]` `route-turn-authority.md:900–911` requires an ownerless stable row OPEN and permits only the
specific ownerless RESTORING/RECOVERY_REQUIRED lazy exception; `lifecycle.md:147–165` enumerates the
four disjoint RESTORING owners/blockers. Scope §4 instead lets RESTORE M succeed without HOT publication,
then requires its terminal M before a fresh STARTUP M. The scenario is:

```text
claim RESTORE M owns RESTORING/DRAINING -> W succeeds -> RESTORE M terminal and PSE owner clear
-> no legal stable source or lazy recovery blocker supplied -> later STARTUP M admission
```

`[R]` The proposed separate-success sequence is not demonstrated legal. Keeping the expired/terminal
RESTORE M as current owner does not fix it, and overlapping two M owners violates Session serialization.
`[U]` Final scope must select a complete lifecycle/ownership schedule for all six purposes, including
aborts, expiry, multi-member activation and the no-owner intervals, or explicitly identify the remaining
material decision. Do not invent a new ownerless transition exception or call this ordinary SQL repair.

## L3 — six-table minimality needs an authority distinction, not repeated state predicates

`[V]` The proposed drain and retire bindings have identical key/header and identical two specific
columns; their only difference is the permitted purpose/state matrix. `falsified.md:901–906` explicitly
rejects multiplying ordinary carriers without a new authority distinction, while preserving distinct
typed topologies. The principle does not prove that every claim table can be merged, but a six-label
count alone cannot prove six tables minimal.

`[U]` Review/disposition must compare narrowly typed retirement versus startup/Workspace/cleanup
families. Any proposed grouping must retain a closed discriminator, complete non-null branch keys,
exact root purpose equality and distinct topology; never use an ordinary or all-topology mega-table.

## L4 — successful terminalization cannot be an arbitrary committed prefix

`[V]` Packet §6 correctly labels complete terminal statement order unverified. Its §4 success rows
must not be represented as a completed design until their PSE route/lifecycle/owner shapes and
cross-owner guards can all coexist. Capture/retire and per-member startup/whole-batch activation need
the same explicit analysis as L2. Prior passing graph tests do not involve these proposed typed parents.

`[U]` Read-only source analysis and a schema-key ledger are evidence of inputs, not execution of this
proposal. No RED/GREEN, full-annex review, Stage-4 completion or Stage-5 advancement is claimed here.
