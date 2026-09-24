# Stage-4 scope adjacent replacement mapping

**Status:** `[V]` the legacy 25 scope test intents are mapped to current real-parent evidence;
`[U]` Stage 4 and the separate 55-case rotate/recovery adjacent suite remain incomplete.

`[V]` This is an isolated test replacement, not an implementation receipt. The repository's
original `skeleton/runtime/src/scope-command-authority-schema-v12.test.ts` remains unchanged.
Its 2,175-line body and original pins remain in earlier preserved sources/checkpoints. Only the
active drafting isolate replaces that path with the real-parent behavioral tests. Declaration
attacks remain in `src/scope-command-authority-v12-real-parent-declaration.test.ts`; the temporary
duplicate `scope-command-authority-v12-real-parent-behavior.test.ts` is removed from the isolate.
No compatibility entrypoint or imported test alias is added.

## Current evidence

`[V]` Current aggregate r43 **2,007/2,007 across 51 files**, typecheck r40 PASS, 320 identical pins;
archive r38 SHA-256 `8f608e01cd62a9fc31dc0908f16b60fefc7523703cbe4c2209911534a6eaaac4`. The mapped
scope behavior stays green after correction of four existing scope-recovery guard bodies. Actual
retention/NULL-transition/PK/rowid/UNIQUE and fresh-successor evidence now maps old rotate id 51;
no-effect release drift/actual-Admin mapping remains. See the current scope-recovery checkpoint.
Inventory r22 and regenerated manifest r7 supersede the older unchanged-source statements below.

`[V]` Latest subsequent scope-recovery evidence: aggregate r42 **1,965/1,965 across 50 files**,
typecheck r39 PASS, 319 identical pins; archive r37 SHA-256
`bfe10860d6487b52b1d2bfe30cc88194d7b0fa9e44f7a3c81d503f763739ba22`. The original scope mapping
remains green. New real-parent recovery matrices close old rotate ids 44/45/47 as explicitly mapped
in `stage-04-scope-recovery-real-parent-checkpoint-20260912.md`; transition/retention/history remain
open. Owner and manifest bytes are unchanged. Subsequent earlier figures are historical.

`[V]` Latest test-only continuation: aggregate r41 **1,940/1,940 across 49 files**, typecheck
r38 PASS, 318 identical pins; archive r36 SHA-256
`719a2de24121a54255f650a3ae2b8817d95ac8a2d7d39fd21024e63bd54815c2`. Eight new shared-parent
ROTATE schedules preserve the mapped scope checks and cover all nine shared kinds on complete
parents. Production owners and manifest are unchanged. Exact limits and next sources are in
`stage-04-rotate-real-parent-checkpoint-20260912.md`; the remaining rotate/recovery mapping is open.
All subsequent earlier aggregate identities in this section are historical checkpoints.

`[V]` Current subsequent checkpoint: aggregate r40 **1,932/1,932 across 49 files**, typecheck
r37 PASS, 317 identical pins; archive r35 SHA-256
`c253dd9fd505f731fd7a1dc276b957543fc687947a5e0e20a5dcc8b80f7b0a00`.
Scope's complete mapping remains green. Sixteen core ROTATE retention counterexamples are repaired
with three reject-only guards and two rowid comparisons; the rotate taxonomy is now 52/46.
The full rotate behavior/recovery mapping is still incomplete. Current evidence and next work:
`stage-04-rotate-real-parent-checkpoint-20260912.md`. Prior checkpoint figures below are historical.

`[V]` Subsequent rotate declaration/composition checkpoint: aggregate r38 **1,874/1,874 across
48 files**, typecheck r35 PASS, 316 unchanged pins; archive r34 SHA-256
`f6edcc16a280e99e2139f9f9bd70172ee9f651b680621d2c3001ba3ea817651f`.
Scope's mapped behavior remains green. Rotate's 502 new declaration/composition checks do not
yet close its 55 old behavior intents. The explicit Session assertion mode corrects a local
composition mismatch without changing physical SQL. Current continuation:
`stage-04-rotate-real-parent-checkpoint-20260912.md`. Older numbers below remain historical.

`[V]` `stage-04-scope-real-parent-mapping-drafting-result-20260912-r2.json` passes **488/488**:
48 scope declaration checks, 246 scope behavior checks and 194 actual ROTATE lifecycle checks.
The new common-ordinal variant supplies the cross-kind positive/negative trajectory. Strict
targeted typecheck r2 passes. The first targeted run also passed 488/488; its paired typecheck
caught a test-only conditional-object union inferred with undefined members. An explicit Row
annotation corrected it without SQL or runtime changes; this is not an authority RED.

`[V]` Aggregate r36 passes **1,372/1,372 across 46 files**, strict typecheck r33 passes, and
all **314** input/output pins agree. Archive r33: 314 pins / 45 complete postimages,
**5,439,578 bytes**, SHA-256 `3a7dbf7c5fcc67c6fc7c32a54b36598742b96a71731ae765b638cc3eccad471d`.
All checks finished. Branch/HEAD/index, 261 repository runtime files and previous isolates remain
preserved. Inventory r19's 23 production source pins and the complete current physical manifest
are unchanged. No production owner, new opener/provider or Stage-8/9 operation was added.

## Exact old-to-current mapping

`[V]` Old line numbers refer to the preserved 2,175-line source, not the replacement. “Declaration”
means the sibling real-parent declaration suite; “behavior” means the replaced original path;
“ROTATE lifecycle” means `platform/session-fleet-rotate-v12-drain.test.ts`. Refusal reasons are
checked explicitly. Earlier guards are not credited as execution of later CHECK/FK guards.

| Old test / line | Current evidence and intentional correction |
| --- | --- |
| 1: connection/writer, 542 | Declaration: all six pragma drifts, assertion drift and installer refusal before writes; transient defer_foreign_keys held in a transaction. |
| 2: attached STRICT namesake, 598 | Declaration: attached namespace refused first; after DETACH the non-STRICT actual main parent is independently refused. |
| 3: quoted identifier FK decoy, 630 | Declaration: mutate actual complete batch DDL; exact branch rejection before the narrower deferred-FK check. |
| 4: single-quoted FK decoy, 668 | Same complete-owner mutation with literal decoy and unchanged schema/total_changes on refusal. |
| 5: bare-CR comment decoy, 706 | Actual stored SQL retains CR/comment payload; exact branch rejection and no installer residue. |
| 6: unlisted auxiliary objects, 752 | Declaration: both owned tables, indexes, triggers and uppercase target spelling; real SQLite autoindexes retained. |
| 7: TEMP shadow/attachment, 785 | Declaration: uppercase TEMP table and TEMP trigger on main owner refused. |
| 8: NOCASE key plus BINARY index, 804 | Both actual batch/drain owners corrupted; batch exact-branch or drain ordered-key refusal, not fixture-parent credit. |
| 9: lowercase terminal child states, 842 | Behavior: actual complete parents reject lowercase ACTIVE/RETIRED before release; incomplete children cannot release claims. Caller-defined NOCASE parent state is no longer an accepted positive parent contract. This is stronger real-parent rejection, not a claim that a mutated NOCASE drain passed exact composition. |
| 10: lifecycle mutation key, 913 | Declaration: actual key removed, reordered or made NOCASE; each reaches exact ordered-BINARY-key refusal. |
| 11: five committed shapes, 954 | Behavior: complete UP_FROM_IDLE, UP_ENSURE, DOWN_DRAIN, DOWN_WAIT and ROTATE graphs; actual BLOB proof and FK-valid COMMIT. |
| 12: embedded NUL, 1083 | Behavior: claim/command/digest, scope and accepted batch, immediate child and rotate child digest; exact CHECK or earlier snapshot refusal. |
| 13: invalid shape combinations, 1230 | Behavior: DOWN from actual IDLE, UP waiting mode, ROTATE waiting mode, wrong kind, partial rotate ownership; all preserve rows. |
| 14: mandatory nullable fields, 1289 | Behavior: three immediate-child fields, both no-child modes and all 13 ROTATE fields independently null-poisoned. |
| 15: singly populated rotate columns, 1391 | Behavior: every field individually populated on both no-child and both immediate ordinary shapes. |
| 16: birth/time, 1435 | Behavior: born RELEASED rejected, negative/expired deadlines rejected by current-time guard, released_at before actual created_at rejected before valid release. |
| 17: ROTATE all-or-none, 1497 | Behavior pre-birth probe: exact 13-field count, each omitted field rejected, intact tuple then commits with real X child. |
| 18: deferred cycles, 1541 | Behavior: claim without mandatory child and common child without batch fail actual COMMIT; complete batch rejects missing claim before insert; child rejects missing parent. ROTATE request/deadline/child-digest mismatch reaches exact current concrete/parent refusal, with actual operation tuple FK violations where applicable and failed COMMIT; corrected intact graph commits. |
| 19: common ordinal across kinds, 1680 | ROTATE lifecycle `common-ordinal-collision`: real retired DRAIN ordinal 3 remains; new STARTUP_BATCH cannot reuse 3; valid complete successor at 5 commits alongside it. Preflight/retirement consume intervening X ordinals in the current real graph. |
| 20: attachment after release, 1777 | Behavior: released DOWN_WAIT rejects a new complete common-child row; no fabricated drain parent or deleted history. |
| 21: identity/retention, 1817 | Behavior: claim identity, child immutability, batch/drain claim links, deletes, premature release and released freeze; exact snapshots and zero row changes. |
| 22: one RUNNING claim, 1929 | Behavior: allocated next epoch rejected while previous claim lives; valid release and next allocation permit the new claim; retained epoch history inspected. |
| 23: REPLACE/UPSERT forms, 1965 | Behavior: explicit writable projections, all present current/historical rows, REPLACE/INSERT OR REPLACE both pragma modes, UPDATE OR REPLACE and UPSERT claim/child forms; earlier historical-parent refusals distinguished. |
| 24: recursive-OFF bypass control, 2111 | Behavior: current explicit no-replace rejects recursive-OFF replacement; only a sacrificial graph with that trigger removed accepts replacement. Old delete-trigger-only conclusion is refuted, not retained as a valid current positive. |
| 25: mid-install rollback, 2140 | Declaration: real parent owners retained; nested scope fragments roll back, caller's marker and outer transaction survive collision and COMMIT. |

`[V]` The pre-birth and pre-batch probes are private optional test callbacks on existing complete
graph builders. They do not replace the actual writer, return fabricated rows, disable constraints,
or alter the ordinary builder path. After each deliberately unresolved or rejected prefix, the same
builder completes the real graph and checks FK-valid COMMIT. Sacrificial schema corruption tests are
closed without feeding other tests or publication. The old 25 setup failures are closed by replacement
for the above actual intents, not retrospectively relabeled as intended security REDs.

## Next scope: rotate adjacent, not a new Stage

`[V]` Unmodified current-byte baseline `stage-04-rotate-adjacent-preserved-baseline-20260912-r1.json`
passes 3 and fails 52 of 55 tests. Failures stop at trusted_schema=0 enforcement or an old expected
error that does not match that earlier guard. All 314 input/output pins remain identical. This
run is complete and is a setup baseline, not an authority RED.

`[V]` All **4,327 lines** of `src/rotate-authority-schema-v12.test.ts`, including **55 top-level
tests**, have now been read. No edit to that old rotate file has occurred. Its historical setup
uses binding v3, eight abbreviated shared parents and a mutation stub, arbitrary clock/owner
states, v1 terminal JSON and 48/42 object/trigger expectations. Several old positives are outside
the accepted complete-owner contract: deleting ordinary retained rows, renewing already expired
leases, arbitrary terminal success without actual final children and opening old deployment claims
against a newer A singleton. These require explicit corrected evidence, not weaker constraints.

`[U]` Preserve all 55 intents while using actual owners and legal trajectories. Declaration work
includes exact full/rotate-only composition, all pragma/namespace/STRICT controls, eight complete
13-column parent contracts and lexical decoys, late-install rollback, every actual trigger/object
mutation and recovery markerlessness. Behavioral work includes operation/key/claim/X cycles, 8-MiB
actual request bound, verifier/UUID/NUL matrices, paired renewal, preflight states, eleven concrete
child types with order/FK/mixed-null/immutability/retention controls, v2 terminal positives and all
top-level malformed variants, expiry/restored recovery snapshots and dual-CAS rollback, all replacement
forms, the four ordinary scope recovery shapes and 144 action/state/outcome/owner/lease/time cases.
Existing 194 lifecycle and 26 recovery checks may be reused only with exact current assertion mapping.

`[U]` Complete the remaining Stage-4 semantic/codec/private-predicate/read-port/carrier/referral,
member/recovery/fault/layout and retained predecessor gates after adjacent closure. The single high
claude-opus-5 full-annex review remains unused. No Stage-4 completion receipt, Stage-5 handoff or
formal repository implementation is claimed; keep the original full Stages 1–16 goal active.
