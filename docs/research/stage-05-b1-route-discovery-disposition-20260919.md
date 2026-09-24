# Stage5 B1 route/lifecycle dependency preparation

## Result and authority

[V] Decision #71 preparation continues under the original ACTIVE goal. The
accepted cross-owner carrier packet section 6 assigns Session route/lifecycle/
recovery to B1 even where physical manifest slots use B0. No semantic owner or
semantic execution order changes. Provider/root remain unreadable.

[V] Receipt `stage-05-b1-route-discovery-20260919.json`, SHA-256
`78bf7a1b4a3433ebc715ea1b7fadc7a8c9cf1b1bcfbe5a709caf7da80347842b`, records
273/273 passing research records: 74 B1 records and 199 adjacent records. The
74 include two driver wrappers, fourteen fixture wrappers, 56 nested checks
and two statement-coverage checks. All 65 statements have nonempty positive
controls on each native driver. The receipt retains exact command/output,
88 input pins, literal replay and unchanged 345-file runtime baseline.

[V] Candidate `.stage-05-b1-route-discovery-literals-20260919.mjs`, SHA-256
`31c26de0762da8b790cd9282550668ac845fe172f38392aa96b7596dda1b1150`, prints fixed
source-owned native storage/value projections and complete predicate binds.
The offline renderer validates explicit field definitions against frozen table
metadata; it is not a runtime query generator or a new domain inference rule.

## Concrete observations

[V] Seven complete-parent fixture variants run on both node:sqlite and
better-sqlite3: published/retired, lazy recovery, failed recovery with a retained
previous reconciliation, retirement recovery, two-member prepared Fleet,
active Fleet and the frozen two-child ROTATE prefix. Original frozen helpers
remain unchanged. Each observation runs in one transaction with unchanged
total_changes and sqlite_schema, clean foreign_key_check and quick_check.

[V] Fleet scope and batch Session coordinates are null. Direct Agent selection
does not discover them. Concrete route -> batch/scope selections recover those
rows and declared sibling routes; exact binding coordinates independently read
A members. Scope/claim/lifecycle-child and ROTATE/claim/preflight/child references
are retained. The ROTATE fixture has only SCOPE_CLAIM and PREFLIGHT_FILESYSTEM
children, not a completed rotation.

[V] Retirement clears current PSE route and scope batch pointers without erasing
historical route/batch evidence. Fixed queries retain that history without a
current-state filter. Lazy, failed and retirement recovery paths retain original
and replacement owner coordinates, source proof keys, previous reconciliations
and independent own-C positions. A route C is not substituted for a recovery,
retirement, prepared-startup or mutation C.

## Adversarial review and limits

1. [V] Null Fleet Session coordinates are exercised, not assumed away. Exact
   source lookup and sibling traversal do not rely on a parent JOIN.
2. [V] Cleared current pointers do not hide retained rows. No MAX/LIMIT/state/
   visibility/rowid filter appears in these fixed queries.
3. [V] Every statement has positive and null/changed-key negative controls;
   same-snapshot reads do no DML. [U] This does not prove recipient authentication
   or a production row decoder. Whole-table fixture witness reads are test
   oracles only, not proposed runtime discovery queries.
4. [U] Zero-asset lifecycle fixtures and synthetic physical receipts do not prove
   nonzero asset closure, actual capture/removal authority or full semantics.
5. [U] Cleanup/orphan/restore-crash references are projected but not all resolved.
   Ordinary startup, Fleet DOWN/drain/capture/recovery and serialized ROTATE
   request dependencies still require source paths. Corrupt parents, mixed
   foreign graphs and composed route failure precedence remain open.

[V] No formal Stage5 intended RED/GREEN, aggregate, typecheck, independent review
or completion is claimed. No runtime postimage is installed. Branch
`feat/assistant-ui-agent-messaging`, HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`, index SHA
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b` and runtime
status SHA `2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d`
match the frozen baseline. No reset, clean, staging or overwritten prior input.

[A] Next finish the remaining B1 source relations above, compose the finite
all-route discovery program and complete F15/F16/F18/source/test/fault closure
before the single applicable Claude review. No new Boss scope input or routine
SHA confirmation is needed. No external review is currently running.
