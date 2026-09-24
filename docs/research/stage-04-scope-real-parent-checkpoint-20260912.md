# Stage-4 scope real-parent adjacent drafting checkpoint

**Status:** `[V]` subsequent scope mapping/replacement is complete; `[U]` rotate and Stage-4 exits
remain unfinished. The partial checkpoint below is historical.

`[V]` Decisions #59/#60/#65/#66 retain control-plane ownership of claims, lifecycle identity,
Session execution and recovery. This continuation adds two isolated tests and optional pre-claim
probes to three existing private graph builders. Every probe uses the same actual database and
complete parent graph; no new opener, provider, parent DDL, production behavior or authority owner.
The default builder path is unchanged. No repository runtime postimage is applied.

## Latest scope mapping checkpoint

`[V]` Latest isolated aggregate r36 passes **1,372/1,372 across 46 files**; strict typecheck
r33 passes with all 314 input/output pins identical. Archive r33: 314 pins / 45 complete postimages,
5,439,578 bytes, SHA-256 `3a7dbf7c5fcc67c6fc7c32a54b36598742b96a71731ae765b638cc3eccad471d`.
All jobs finished; branch/HEAD/index, repository runtime and earlier isolates remain preserved.

`[V]` The old 25-case scope suite is now replaced in the active isolate with fully mapped real-parent
behavior. The repository original remains unchanged. Targeted checks pass 488/488: 48 declaration,
246 scope behavior and 194 ROTATE lifecycle checks. Reciprocal missing-child COMMIT failures,
request/lease/child mismatches, release/retention/UPSERT and the cross-kind ordinal collision with
a complete valid successor are covered. Exact mapping: `docs/research/stage-04-scope-adjacent-complete-mapping-20260912.md`.

`[V]` All 4,327 lines / 55 tests of the old rotate adjacent suite have been read. Its preserved
current-byte baseline is 3 PASS / 52 FAIL, stopping on connection setup or the corresponding
wrong expected error; it is not authority RED. Beyond trusted_schema, v3 binding, abbreviated
parents, old time/retention assumptions and v1 terminal JSON require real-parent replacement.
Evidence: `docs/research/stage-04-rotate-adjacent-preserved-baseline-20260912-r1.json`.

`[V]` Only test sources/private graph probes changed. Inventory r19 retains all 23 production
source pins; the 1,119-position physical manifest is unchanged. Earlier B2/B3 repair remains green.

`[U]` Next repair the complete rotate/recovery adjacent matrix, then remaining semantic/codec/
private-predicate/read-port/carrier/referral/member/recovery/fault/layout and retained predecessor
gates. Original goal active; no Boss input pending. The single complete-annex Opus review is unused
and no review is running. No formal repository implementation, Stage-4 completion or Stage-5 handoff.

## Prior partial checkpoint bytes

`[V]` Aggregate r35: **1,350/1,350 across 46 files**; strict typecheck r32: PASS across the
same 46 entry points. All **315** input/output pins match. Archive r32 contains 315 pins and
45 complete changed postimages, **5,431,166 bytes**, SHA-256
`fcf0e1004545a8f9fadeb58a61ee85d4f93c55f18fbc4a003605ff3928105706`.
All jobs finished. Branch/HEAD/index, all 261 repository runtime files and the previous isolated
draft remain preserved. Inventory r19's 23 production source pins and the 1,119-position manifest
are byte-identical; no production schema/manifest regeneration was needed for these test changes.

`[V]` Exact artifacts:

- `stage-04-scope-real-parent-declaration-drafting-result-20260912-r2.json`: 48/48.
- `stage-04-scope-real-parent-declaration-typecheck-drafting-result-20260912-r1.json`: PASS.
- `stage-04-scope-real-parent-behavior-drafting-result-20260912-r4.json`: 226/226.
- `stage-04-scope-real-parent-behavior-typecheck-drafting-result-20260912-r2.json`: PASS.
- `stage-04-commit-keys-aggregate-drafting-result-20260912-r35.json`: 1,350/1,350.
- `stage-04-commit-keys-typecheck-drafting-result-20260912-r32.json`: PASS.
- `stage-04-commit-keys-draft-archive-20260912-r32.json`: complete current draft checkpoint.

## What the new checks actually establish

`[V]` `scope-command-authority-v12-real-parent-declaration.test.ts` starts with the complete
real R/P/A/B Session graph and successfully asserts the full scope composition on both drivers.
Installer-only probes then remove only the scope fragment while retaining actual parent owners.
These deliberately partial installer probes are never published or called a full reopen. Explicit
sacrificial corruption covers non-STRICT main parents/attached STRICT decoys, quoted identifiers,
single-quoted literals, bare-CR comments, NOCASE keys with extra BINARY indexes, missing/reordered
lifecycle mutation keys, unexpected owned auxiliary objects, TEMP shadows and outer-savepoint
collision preservation. Every refused installer leaves schema and total_changes unchanged.

`[R]` The real batch owner rejects altered branch SQL before the narrower old deferred-FK check.
That earlier exact-branch refusal is recorded rather than falsely credited as execution of the
later check. Attached databases are rejected before inspecting the non-STRICT parent; after
DETACH the non-STRICT main owner is independently rejected. defer_foreign_keys drift is held in
an actual transaction because schema reads outside a transaction can reset that transient pragma.

`[V]` `scope-command-authority-v12-real-parent-behavior.test.ts` commits all five shapes through
the actual Fleet builders or a no-child claim over the actual ACTIVE Fleet. Mandatory-null fields
include all 13 ROTATE fields and all three immediate-child fields. Embedded-NUL, mode/kind, BLOB
verifier, birth-state, expired deadline and singly populated rotate-field attacks are rejected.
For UP_FROM_IDLE, DOWN_ACTIVE_DRAIN and ROTATE_ACTIVE, the exact real pre-birth row can be inserted,
its required child edge appears in foreign_key_check, and COMMIT fails until the complete graph
exists. The same intact row later commits with actual children. No voluntary rollback alone is
called COMMIT enforcement.

`[V]` UP_ENSURE and DOWN_WAIT release permit the next explicitly allocated epoch; a second live
claim is refused. Released-owner renewal is rejected by the earlier recovery guard, and even a
no-op state update independently reaches the released-frozen guard. Claim/child/batch/drain
identity, delete retention, nonterminal release and lowercase terminal-state probes retain exact
failure reasons. All present current and historical rows are tested with REPLACE and INSERT OR
REPLACE under recursive triggers ON and OFF, using only actual writable columns (not generated
columns). Snapshots include actual rowid or ordered WITHOUT ROWID keys as appropriate. Refused
statements preserve snapshots, total_changes and FK validity.

`[R]` The old claim that recursive_triggers=OFF necessarily bypasses retention is superseded by
the current explicit no-replace trigger. The actual full graph rejects the replacement with that
trigger present; only an isolated sacrificial control that removes it accepts replacement. That
corrupted graph is closed immediately and supplies no complete-composition credit. Historical
children may be refused earlier because their parent claim is no longer RUNNING, and historical
batches because they lack a current claim; these are not mislabeled as no-replace executions.

`[R]` Intermediate results are retained, not authority RED: declaration r1 passed 36/48 with
wrong anchor/earlier-reason/transient-pragma expectations; behavior r1 failed on a snapshot helper
assuming every owner had rowid; behavior r2 passed 138/196 with stale expected guard messages.
Corrected behavior r3 passed 220/220; r4 adds the six pre-birth/deferred graph cases for 226/226.
No production guard was loosened or changed to make these runs pass. Aggregate r34/TC r31
first passed at archive r31; a final comment correction distinguishes statement/FK savepoint
checks from COMMIT. Aggregate r35/TC r32 rebind all final bytes in archive r32.

## Exact continuation boundary

`[V]` The complete 2,175-line `scope-command-authority-schema-v12.test.ts` has now been read.
It remains byte-preserved, with its old 25 setup failures explicitly outside the green aggregate.
The two new tests replace substantial intents but are not yet declared a complete 25-case mapping.
Do not silently delete the old suite or treat the 274 new checks as all legacy exits closed.

`[U]` Finish the old-to-new mapping and outstanding exact controls, particularly: reciprocal
batch/common-child absence; ROTATE request/owner/child-digest mismatch with actual concrete X
children (distinguish earlier guards from deferred failure); common ordinal collision across
DRAIN/STARTUP_BATCH with a valid distinct-ordinal successor; child attachment after release;
UPSERT and UPDATE OR REPLACE variants not already matched by exact checks; and any remaining
shape-specific malformed combinations. Existing real ROTATE lifecycle tests may supply positive
trajectories, but cite exact current assertions rather than assuming equivalent coverage.

`[U]` Then read the full 4,327-line `rotate-authority-schema-v12.test.ts` and repair its real
parents and stale 48-object/42-trigger assumptions. Current rotate owner is 49 objects: five
tables, one view and 43 triggers; no seventh data-changing trigger is authorized. Complete the
remaining semantic codec/private-predicate/read-port/carrier/referral, recovery/member/fault,
layout and retained Stage-1–3 reruns before freezing the complete literal annex. The single high
claude-opus-5 full-annex review remains unused; no external review is running. Formal repository
RED/GREEN, Stage-4 receipt and Stage-5 handoff remain unstarted. Original goal stays active;
no routine Boss input or repeated SHA acceptance is required.

`[V]` Adversarial delivery checks attacked false-positive fixture setup, earlier-error credit,
generated/rowid snapshot assumptions, failed-transaction preservation and sacrificial-control
leakage. Both drivers, current-byte aggregate/typecheck and immutable input/archive checks pass.
