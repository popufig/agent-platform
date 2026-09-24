# Stage 4 — Session-local atomic capture publication

## Superseding continuation

`[V]` Successful fresh-owner cleanup and retirement are now covered by the current
252-case targeted / 2,562-case aggregate / seven-check audit-r13 checkpoint in
`stage-04-session-local-cleanup-checkpoint-20260915.md`. The earlier publication
results and next-work statements below are retained history. The same goal is
ACTIVE; no external review runs and no ordinary permission request is pending.

## Active status

`[V]` Continue the same original ACTIVE goal under Decision #67. The preceding
goal turn was implementation/evidence progress, not a no-progress turn or a
material gate. No new goal, routine SHA confirmation or repeated scope review
is required. The working candidate remains
`/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.

`[U]` This is isolated draft progress, not formal repository application, a
complete lifecycle, final literal-review PASS, Stage-4 completion receipt or
permission to enter Stage 5. The complete source-and-test annex remains pending.

## Implemented publication boundary

`[V]` The dedicated retirement now admits CAPTURING→CAPTURED with retained
`captured_workspace_version`, `captured_manifest_id` and `captured_at_ms`.
The tuple is all-null or all-present; initial phases cannot invent it. Its exact
same-Session proof FK retains publication identity, not candidate READY forever.
The transition requires the exact next PRESENT proof, same-M successful W and
READY candidate, frozen image, unchanged Transcript/cwd/env and selected PSE.
The old freeze receipt and any populated publication result remain immutable.

`[V]` Transaction order is W SUCCEEDED → candidate READY → next proof → PSE
selection → R CAPTURED → publishing M COMMITTED → PSE owner clearance. R's live
RUNNING-M obligation ends at CAPTURED; the proof's existing deferred COMMITTED-M
key then requires terminal publication at the same COMMIT. The publishing M's
new exact terminal guard checks the selected R result and current A/lease again.
It cannot COMMIT before R, after owner clearance or after an authority restore.

`[V]` Ordinary HIBERNATE, ROUTE_RETIRE and ROUTE_REPLACE all have successful
capture-publication controls. They retain the same context and therefore keep
M.committed_context_digest null as the existing ordinary-purpose contract
requires; they do not impersonate WORKSPACE_CAPTURE or add its digest permission.
ROUTE_REPLACE's complete target C remains in its retained ordinary parent, with
new R birth enforcement of its presence. No duplicate target C is added to R/M.

`[V]` After publication R is the explicit between-step blocker: CAPTURING with
the exact current route/proof, unchanged context/Transcript and no Turn. Its
source guard rejects historical-Turn splice and context changes after M ended.
G/batch/scope live obligations remain. Current code does not yet admit a fresh
cleanup M; that is the next required implementation, not an accepted final
functionality restriction. No external capture/removal or Stage-8/9 API is added.

## Executed evidence

`[V]` All receipts below are append-only in `docs/research/`:

- `stage-04-session-local-publication-red-20260915.json`: 42 controls plus two
  positive histories blocked by the prior closed retirement transition. This is
  intended missing-functionality RED, not an exploit/missing-table claim.
- `stage-04-session-local-publication-green-20260915.json`: 44/44.
- `stage-04-session-local-published-blocker-red-20260915.json`: 44 controls and
  six intended actual-COMMIT failures for cwd/env/old-Turn drift; GREEN 50/50.
- `stage-04-session-local-publication-matrix-20260915.json`: 78/78, including
  absent/unfinished W/candidate/proof/result/selector/owner settlement, wrong
  result/version/clock/freeze and partial-COMMIT rejection with rollback evidence.
- `stage-04-session-local-replacement-target-red-20260915.json`: two intended
  missing-target failures and one unrelated test-setup scope-timestamp rejection.
  The latter does not count as RED. The test-only lifecycle helper now preserves
  monotonic scope timestamps; the schema is not relaxed. GREEN 84/84.
- `stage-04-session-local-publication-authority-20260915.json`: 90/90. Actual
  existing A-local restore receipts advance deployment epoch without changing
  the old M or relying on its lease expiration. Proof birth, R publication and
  M COMMIT each reject the stale owner. No raw epoch setter or external restore.

`[V]` Audit r11 passes all seven checks, including both complete typechecks,
independent AST checks, byte-identical manifest regeneration and retained
Stage-1/2 225/225 plus Stage-3 115/115. Both drivers install 599 objects / 84
tables and compile 252 DML preparations without missing edges or parent-key
gaps. The 1,761-position manifest is 6,087,129 bytes, SHA-256
`fa13a08b732de431b103d5359ddeaced416a4b78b0dedd5ea1649977e98a926a`.

`[V]` Current-byte aggregate `stage-04-session-local-aggregate-20260915-r7.json`
passes 2,474/2,474 across 68 files, including the 90-case capture/publication matrix
and 74-case admission/freeze matrix. Audit r11 and aggregate output pins both
exactly match all 342 current candidate files. Both jobs are terminal; no source
changed after those checks. The original goal was freshly observed ACTIVE.

`[V]` Complete inventory, 20 changed/added paths versus r2 and per-path diff checks
are in `stage-04-session-local-preservation-20260915-r4.json`, SHA-256
`9c7cccd77f22d9844657bea493d4cc397eec4a787463d5cf1076306c8c67e874`.
The 261-file repository baseline, 338-file r2, both complete annexes, branch,
HEAD and Git index reverify unchanged. The separate old proof-fixture port
remains open and is not credited by this aggregate. No external review runs now.

## Next exact work — ordinary continuation

1. Admit a fresh, distinct ROUTE_RETIRE cleanup M through the existing ordinary
   purpose parent and exact R secondary parent. Do not resurrect or reuse the
   publishing M. Preserve creator identity, target-C ancestry and captured proof.
2. Persist the exact removal intent/receipt and close final R/G/PSE/batch/scope/M
   settlement atomically. Release mutable live keys only at complete terminal
   settlement; historical proof/R identity must not pin later PSE, READY or scope.
3. Complete compute-loss and dedicated retirement recovery. In particular, the
   current draft's non-INTENDED freeze-required CHECK must become the complete
   closed phase matrix: loss before freeze must not fabricate a paused-container
   receipt or unpublished durability. Keep the last honest durable checkpoint.
4. Complete ordinary startup/recovery with the distinct SESSION_ADMIN batch arm,
   honest source returns, full restore and preserved ROUTE_REPLACE target C.
5. Finish accepted expiry/retention and remaining real-composition proof tests,
   freeze the complete source AND test annex and obtain its applicable one-model
   review. Then satisfy formal RED/GREEN/application/completion gates, update all
   live plans and write the Stage-5 handoff. Stage 4 is not complete before that.

`[U]` For cleanup admission, preserve parent-first order: the existing ordinary
purpose parent needs PSE's pending new owner first. Extend the current CAPTURED
PSE blocker only with a fresh/nonexistent pending owner whose actual M INSERT
requires the complete matching typed cleanup R state. PSE's deferred RUNNING-M
key and R's exact reverse keys must close the cycle at COMMIT. A fresh id or a
null claim alone grants no write authority. Do not silently make CAPTURED OPEN
admit generic work in order to insert the new cleanup parent.
