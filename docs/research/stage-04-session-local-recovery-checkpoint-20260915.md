# Stage 4 — Dedicated Session retirement recovery

`[V]` Current continuation after this verified cut is
`stage-04-session-local-startup-checkpoint-20260915.md`: two actual ordinary-startup
REDs are now preserved. Only the startup test matrix changed after the recovery
gates; this checkpoint's passing totals remain the preceding verified pins.

## Active status and scope

`[V]` Continue original goal `01a062c5-41af-7450-9d72-399d28075ad8` under
Decision #67. The preceding turn and this turn are actual implementation/evidence
progress, not blocked audits. The new relation is in the existing retirement
schema owner, in `/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
Repository runtime and both earlier complete annexes remain untouched.

`[V]` Two of the four authorized new tables now exist in the isolated draft:
`platform_session_route_retirements` and
`platform_session_route_retirement_recoveries`. Dedicated startup/startup-recovery,
expiry/retention, the separate old proof-fixture port and complete annex review /
formal application remain unfinished. Stage 4 is NOT complete. No Stage-5 handoff,
completion receipt, external effect or final literal-review PASS is claimed.

## Exact recovery ownership

`[V]` The recovery table is STRICT WITHOUT ROWID, with UUID-v4 PK, retained
Session/R identity, unique per-R recovery epoch and unique new Admin M. R retains
the selected recovery and original interrupted phase. Admission requires a fresh
ordinary ROUTE_RETIRE parent/M, exact source proof/context and current A. Reasons
are current-A owner abort, actual database lease expiry or restored deployment
epoch. Existing creator/M/input history stays immutable; no terminal writer is
revived, no Fleet claim is borrowed and no generic FAILED result is added.

`[V]` Admission is one transaction: terminalize the abandoned M and, when needed,
its failed capture W/unpublished candidate or previous recovery; set PSE's fresh
pending owner; insert ordinary purpose and recovery parents; select R RECOVERING;
insert the new M; COMMIT. Deferred keys close R/recovery/M/PSE in both directions.
Any live recovery not selected by its R is uncommittable. A second takeover uses
the next epoch and terminalizes the exact old recovery/M first. Its source phase
and original failed capture provenance remain unchanged.

`[V]` Recovery records RUNNING -> OBSERVED -> COMPLETED. Observation checks the
exact existing startup's container, workspace root and image, current M/A/lease,
and the unchanged source graph. HOT means an honest running/unpaused source;
COLD means exact compute absence. A retained removal or previous COLD observation
forbids later HOT resurrection. Observation and cleanup receipts in tests are
private synthetic SQL facts, not authenticated host/container effects.

| Interrupted source | Retained durable proof | Legal observed result |
|---|---|---|
| INTENDED, before freeze | Existing base proof; no invented capture | HOT or COLD |
| FROZEN | Existing base proof | HOT or COLD |
| CAPTURING | Existing base proof; old W terminal and unpublished candidate ORPHANED | HOT or COLD |
| REMOVING, after publication | Already-selected capture proof | HOT or COLD |
| REMOVED | Already-selected capture proof plus retained absence | COLD only |

`[V]` The table summarizes executed real-parent controls. CAPTURED with an already
COMMITTED publisher continues through the existing fresh cleanup admission; it
does not invent publisher failure. Recovery after an earlier recovery preserves
the original row in this matrix and fences the immediately abandoned recovery M.

`[V]` HOT settlement preserves the exact route/generation and original publication
time, reactivating only a recovered DRAINING local generation/batch/scope when
necessary. It does not pretend the route is PREPARED or perform another startup.
COLD detaches the route, retires generation/batch and advances scope to IDLE.
R then records RETURNED_SOURCE or COMPLETED, recovery records its exact cleanup,
new M becomes COMMITTED and PSE clears its owner, all at one COMMIT. If HOT was
already the source lifecycle, no fake no-op PSE row-version increment is made.
Otherwise the real lifecycle/pointer update advances row version once; release
advances once more. Workspace/Transcript/cwd/env are preserved throughout.

`[V]` Completed recovery retains identity/proof and terminal M, not future PSE
pointers, candidate READY state or the current scope epoch. Ownerless context
changes are rejected after both successful retirement and honest HOT return.
No extra opener, publisher, data-changing trigger or Stage-8/9 method was added.

## Evidence and adversarial repairs

`[V]` Append-only receipts in `docs/research/` distinguish actual REDs from invalid
test vectors:

- `stage-04-session-local-recovery-entry-red-20260915.json`: four positive
  recovery histories reach real INTENDED parents and fail at the previous closed
  phase guard. No missing-table error is counted as RED. Entry GREEN r2/r3 is 6/6.
- `stage-04-session-local-recovery-phases-red-20260915.json`: 10 controls pass;
  six honest HOT returns expose the PREPARED-only activation restriction.
- `stage-04-session-local-recovery-reactivation-red-20260915.json`: 16 controls
  pass; two honest local draining-batch returns require the dedicated batch/scope
  reactivation branch. Existing Fleet/new-startup activation guards are retained.
- `stage-04-session-local-recovery-release-red-20260915.json`: 20 controls pass;
  both drivers accept ownerless cwd injection after RETURNED_SOURCE. The retained
  context guard now covers that terminal arm too.
- `stage-04-session-local-recovery-matrix-20260915.json`: 78/82; two errors were
  expected-message mismatches, and two supposed foreign-container vectors equaled
  the actual fixture container. These four are NOT vulnerability RED credit.
  The corrected attack derives a definitely different container id.
- `stage-04-session-local-recovery-authority-20260915.json`: 90/90, including
  real database-clock lease expiry followed by a new recovery epoch and fresh
  owner, actual A-local restore fencing, missing parents/terminal facts, identity
  attacks, repeated takeover and rejection of an old writer. No mock clock,
  shortened initial lease or trusted_schema relaxation was used.
- `stage-04-session-local-recovery-capture-result-red-20260915.json`: 18 controls
  pass; two actual COMMITs accept mismatched failed W/original capture-M states.
  Birth now requires those two retained terminal results to agree, including on
  later recovery of a recovery; it does not compare W to the later recovery M.
- `stage-04-session-local-recovery-fast-green-20260915.json`: 92/92, explicitly
  excluding only the already-measured real expiry cases for this quick iteration.
  Includes the corrected capture-result attack, STRICT/rowid/retention checks,
  replacement with recursive triggers OFF and immutable observation/source checks.
- `stage-04-session-local-recovery-typecheck-20260915-r2.json`: targeted strict
  typecheck passes. The first typecheck exposed only a test-object union including
  undefined; its explicit scalar map was corrected without changing runtime checks.

`[V]` Audit r15 passes all seven checkpoint-byte checks: both complete TypeScript
projects, patch-free/network-free byte-identical manifest regeneration, independent
AST checks/12 negative controls, both-driver physical installation/preparation,
Stage-1/2 225/225 and Stage-3 115/115. Both drivers install 620 objects / 85 tables
and compile 255 DML preparations, with zero missing edges or parent-key gaps.
Manifest: 1,782 positions, 616 manifested physical objects, 6,293,113 bytes, SHA-256
`dd425be11df41cf9b477b95435a7324864a4094edc6353849a5dd0c93a65b679`.
There are still 38 schema, 337 public, 147 fixed and 589 private contracts.

`[V]` The unfiltered two-file target passes 346/346 in
`stage-04-session-local-recovery-complete-green-20260915.json` (298,956 ms).
Aggregate r10 initially passed 2,654/2,656: two old scope-expression tests installed
only route DDL and could not resolve the new recovery relation. Those are setup
failures, not intended RED. Their CTE vectors now run against the complete real
composition, with no fabricated parent or removed attack. That eight-test file
passes in `stage-04-session-local-scope-expression-green-20260915.json`.

`[V]` The final 68-file aggregate passes 2,656/2,656, zero skips/todos, in
`stage-04-session-local-aggregate-20260915-r11.json` (328,738 ms). It includes all
346 recovery cases. Aggregate r11, audit r15 and the eight-test scope receipt
match all 343 checkpoint pins. The earlier 346-test receipt differs only in the
subsequently repaired scope-expression test file; no recovery source/test changed.
All jobs are terminal. No pinned candidate/tooling was edited during any job.
No external review is running or claimed PASS.

`[V]` Preservation `stage-04-session-local-preservation-20260915-r6.json`, SHA-256
`a486eb0127cc5f5981d839f7a888dab9b543ef356f84ef4f62cc0db614d8bc35`,
records all 343 files, 22 changed/added paths against r2, clean per-path whitespace
checks and the explicit targeted-pin qualification above. The repository's 261
baseline files, frozen r2's 338 files, r1/r2 annexes and r2 annex index reverified
unchanged. Branch is `feat/assistant-ui-agent-messaging`; HEAD remains
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`; index SHA-256 remains
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`.
No reset, clean, stage, commit or formal runtime application occurred.

## Next exact work

1. Complete the dedicated ordinary startup/startup-recovery pair and SESSION_ADMIN
   one-member batch arm. Retain current target C, original source proof/context,
   real restore W and exact Health/activation. Preserve ROUTE_REPLACE ancestry
   through completed retirement, including recovered COLD settlement.
   The next construction order is recorded in
   `stage-04-session-local-startup-contract-20260915.md`; it is not built credit.
2. Exercise subsequent real admission/reuse after both recovered HOT and COLD,
   rather than claiming historical non-pinning solely from structural inspection.
   Add the required richer prior-PRESENT/unpublished-capture histories as that
   shared real-parent construction becomes available; do not substitute fixtures.
3. Complete expiry/retention and port the separately failing old proof selection
   onto the real composition without dropping its attacks or adding parent stubs.
4. Freeze the entire source-and-test annex and satisfy its applicable single-model
   review, formal intended-RED/smallest-GREEN/application and completion gates.
   Update live plans, write the Stage-4 receipt and Stage-5 handoff before advancing.
   Continue the original goal; no routine SHA reply or repeated scope review.
