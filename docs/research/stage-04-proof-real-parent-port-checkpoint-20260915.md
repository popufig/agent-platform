# Stage 4 — Proof-ledger real-parent port in progress

`[V]` Superseding complete-parent proof checkpoint:
`stage-04-proof-complete-parent-port-checkpoint-20260915.md`. Current proof r9
passes 75/75, aggregate r23 3,021/3,021, target r6 536/536 and audit r27 all seven
gates. Preservation r14 SHA-256
`e47128f665873c80d9890630dc620d70786d12867127124685a5444ed2ef3a9f`.
All jobs are terminal. Earlier partial-port results below are historical.


## Scope and current evidence

`[V]` Continue the original ACTIVE goal under Decisions #62/#67. This is private
isolated test work, not an additional material proposal, production publisher,
reviewed annex, formal implementation or Stage completion. The last complete
preservation checkpoint before this port is r12:
`fd96f8318607275c8d3259afd16bd18b864214a6e01c6b153d5e637beb2e1e0a`.
Only the two existing proof-ledger test files change after r12; no runtime schema,
authority, fixed API, fixture-parent DDL or production connection is changed.

`[R]` The old declaration assertion required six immediate foreign keys and seven
Workspace columns. The actual accepted table additionally declares the generated
`required_publication_status` and its deferred `(turn_id,status)` settlement key.
The corrected assertion requires exactly seven FKs, one specifically named
deferred settlement FK, and unchanged immediate/default-NO-ACTION ancestry FKs.
It checks the generated expression and virtual hidden-column flag explicitly.
`stage-04-proof-declaration-port-20260915.json` passes 1/1. This corrects stale
test expectations, not a runtime defect or an intended-reason security RED.

`[V]` Six additional two-driver cases build the complete real Fleet capture graph,
complete W/candidate/proof/PSE/M/retirement publication and commit before attacking
the retained rows. They exercise all six update/delete/replace/upsert families for
both genesis and published Workspace versions, with recursive triggers ON and OFF;
different-byte replacement; and publisher identity/deletion/status attacks. Each
target row exists, every rejected operation preserves the actual authority graph,
FK checks remain clean, and caller rollback retains the previously committed graph.
The seven publication fields exclude the generated column explicitly; `SELECT *`
is not misused as insertable-column evidence. All capture/host facts remain private
synthetic SQL evidence, not authenticated external effects.

`[R]` First private probe was 0/6 because the test compared driver-specific object
prototypes and assumed the fragment collision trigger ran before the complete
composition's current-publisher guard. The data projection now compares plain
records, and replacement attribution accepts only those two exact authorized
rejection reasons. Publisher identity failure is named explicitly. No runtime
constraint was altered and no setup failure counts as a successful attack.
Corrected `stage-04-proof-real-history-port-20260915-r2.json` passes 6/6.

`[V]` The four-file legacy selection r6 is **51/73, with 22 failures**: one original
declaration failure closes and six complete-graph cases are added. It is not 51/67
and not a passing proof port. All old cases remain, including the currently failing
abbreviated-parent cases. No test is skipped, removed or silently retitled as green.

## Remaining port map and adversarial obligations

`[U]` Preserve these distinct old obligations while replacing their setup:

1. Missing-parent/table attribution and caller DDL rollback. Keep trusted DDL
   corruption separate from ordinary writer authority; do not repair a missing
   parent by installing a fabricated composite key.
2. Unsafe `foreign_keys`, deferred-FK, ignored-CHECK and NOCASE demonstrations.
   These are explicitly unsafe negative connection/schema controls, never a way
   to make a positive full-graph case pass. Preserve the independent safe control.
3. Strict storage conversion and WITHOUT ROWID checks. Separate SQLite storage
   coercion from caller identifier validation; metadata alone is not input validation.
4. Real Transcript and Workspace genesis/history immutability, different-byte
   replacement, parent retention and selector/whole-transaction rollback. The new
   six cases cover only Workspace/publisher portions; real Transcript history,
   cross-Session/case substitution and the remaining parents still require porting.
5. Static ABSENT/EXPIRED table shapes are not authorized publication. Do not turn
   their former fixture-backed inserts into a claimed real EXPIRED lifecycle; that
   positive depends on the accepted expiry/retention implementation still ahead.

`[U]` The full test port remains open. Do not simply add columns to the old fixture
parents, disable FK enforcement for an integration success, delete attacks,
accept arbitrary SQLite errors, invent a proof parent or pull Stage-8/9 behavior
forward. Use existing complete R/P/A/B test composition and actual owner histories.

## Current verification and preservation

`[V]` All jobs are terminal. Aggregate r21 passes 2,976/2,976 (352,595.438 ms),
full COLD/replacement target r4 passes 536/536 (246,588.222 ms), and audit r25 passes
all seven gates. Real-parent proof target r2 passes 6/6; old proof r6 remains
51/73. All five receipts match the same unchanged 343-file candidate. The aggregate
is the retained 68-file selection, not a replacement for the separately failing
proof group. No external review is running.

`[V]` Preservation r13 verifies both test-only changes since r12, 29 changed/added
paths versus frozen r2, the unchanged repository/frozen r2 baselines, immutable
r1/r2 annexes, branch, HEAD and Git index. Candidate diff checks pass. Receipt:
`stage-04-session-local-preservation-20260915-r13.json`, SHA-256
`9a97e55231d6544132b3dd6b266591357219922dfdd12f269c28409495842bb0`.
Manifest, 652 installed objects / 87 tables and 261 prepared DML remain unchanged.
`docs/specs/durable-store.md` now explicitly reflects accepted #62 delegated SHA
acceptance and #67 Stage-4 physical authority while retaining Stage-8/9 behavior.

`[U]` Continue the old-proof port and accepted expiry/retention/EXPIRED histories
and counter reserves before the complete annex and formal gates. This is a
progress/preservation checkpoint, not a Stage completion receipt or Stage-5 handoff.
