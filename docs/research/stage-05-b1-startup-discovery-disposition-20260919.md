# Stage5 ordinary-startup and capture-recovery locator preparation

## Result and frozen inputs

[V] Receipt `stage-05-b1-startup-discovery-20260919.json`, SHA-256
`25199b02b2721d98482e4a6df84b2a16c783a9640768e25f3e5c7cbf0ae5bd9b`, records
339/339 passing research records: 33 targeted (eight fixture wrappers, 24 nested
checks and one statement-coverage check) plus 306 adjacent. All 114 input pins
and 345 frozen runtime files are verified. No formal Stage5 gate is claimed.

[V] `.stage-05-b1-startup-discovery-literals-20260919.mjs`, SHA-256
`0dcd62dfed15bd408676c7a6a26c2d8f2557e74a289ca5dfcd5b1e77f3c72e70`, adds 28
fixed native SELECTs for ordinary startup, startup recovery, capture recovery
and an exact candidate-generation key. Every statement has nonempty controls
on both final drivers, with full-coordinate negatives and NULL controls.

[V] The fixture renderer pins both original test sources, extracts the complete
ordinary-startup test block and retains the complete capture-recovery body.
Only imports/registration/positive-flow selection/read-only hooks change. It
selects ordinary activation, repeated startup recovery, replacement startup
recovery and aborted Fleet capture recovery. Original guards, complete parents
and source assertions remain intact; no shortened substitute DDL exists.

## Measured relations

[V] Startup independently reaches original Admin/C, prepared route, generation,
batch/scope, source Workspace/Transcript proofs, restore operation and optional
retirement/reconciliation/recovery parents. Source proof fields are compared
to their actual fixed-query projections. Route and mutation C do not replace
the startup's own C.

[V] The repeated-recovery history retains two distinct recovery records, with
the newer previous_recovery_id pointing to the first and its abandoned Admin
equal to the preceding recovery owner. Separate exact mutation-C queries retain
both original and replacement owners. The replacement-startup fixture retains
two startup histories and one non-null Session-local retirement link; it also
exercises actual non-genesis Workspace history from the frozen retirement flow.

[V] Aborted capture recovery retains its original capture Admin, Workspace
operation, Fleet retirement and exact candidate generation after that candidate
becomes ORPHANED. The new generation-keyed selection explicitly compares
manifest_generation, capture_operation_id, mutation_id and base proof coordinates
to the recovery/operation rows before separately observing candidate C.
This is a distinct measured relation from the preceding cleanup disposition's
manifest-key/generation-key assertion limit; that old receipt remains unchanged.

## Adversarial review and limits

1. [V] Retained original and replacement owners are observed independently,
   not inferred from only the selected startup/recovery or current PSE pointer.
2. [V] Candidate generation and manifest identity are separate native positions;
   the candidate lookup now binds the actual generation coordinate. [U] No
   stored-disagreement mutant is included in these positive histories.
3. [V] Each observation uses one transaction with unchanged total_changes and
   sqlite_schema, clean FK checks and quick_check. Whole-table witness queries
   are test oracles only. No private credential projection or parent JOIN exists.
4. [U] Fixtures retain zero asset references and synthetic physical receipts.
   No new startup, capture, recovery, GC or Stage8/9 behavior is implemented.
   Capture recovery's successful publication and candidate-GC arms are untested
   here; aborted recovery keeps Workspace version 0.
5. [U] Positive key/C relations do not prove provider/native provenance,
   recipient authentication, mixed foreign graphs, malformed-parent disposition
   or complete semantic/finite-route failure precedence.

[V] The initial hook incorrectly read head_entry_id instead of the printed
committed_transcript_head. Six nested checks and six wrappers failed, while
21 records passed. Correcting only the hook's field name yielded targeted33
and combined339 PASS. This is a preparation defect, not intended-reason RED.

[V] Branch `feat/assistant-ui-agent-messaging`, HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`, index SHA
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b` and runtime
status SHA `2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d`
remain unchanged. No reset/clean/staging/runtime edits or frozen-input overwrite.

[A] Next handle independent serialized ROTATE request/terminal positions and
compose the finite all-route source program with F15/F16/F18 recipient/import/
fault closure. Do not repeat completed physical census or these bounded positive
fixtures instead. The full literal annex precedes the single applicable Claude
review, formal RED/GREEN and implementation. Original goal remains ACTIVE; no
external review is running and no new Boss authority input is needed.
