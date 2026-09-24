# Stage 4 — Dedicated startup recovery admission checkpoint

## Current successor — 2026-09-16

`[V]` Later cleanup, fresh startup reuse, retained container identity and explicit
capture-failure recovery are verified at preservation r11: target 508/508, aggregate
r18 2,948/2,948 and seven audit-r22 gates. See
`stage-04-session-local-startup-reuse-checkpoint-20260915.md`. The original goal is
ACTIVE; all jobs are terminal. Earlier incomplete/running descriptions below are
historical snapshot context, not current status. Other source histories, expiry/
retention, proof port, full annex review and formal Stage-4 closure remain open.


## Authority, boundary and honest status

`[V]` Decision #67 authorizes the fourth dedicated Session relation. The original
goal `01a062c5-41af-7450-9d72-399d28075ad8` remains ACTIVE. This is ordinary
implementation work in the isolated successor, not another material gate or a
request for a routine SHA response. No Stage-8/9 behavior is pulled forward.

`[V]` The candidate is
`/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`. All four
dedicated tables now have declarations. The new
`platform_session_route_startup_recoveries` currently implements first and
repeated recovery admission, not cleanup or complete stable-source settlement.
It stays in the existing startup schema owner and uses a fresh ordinary RESTORE
Admin. It does not borrow Fleet, lazy-Turn or FAILED-recovery identity.

`[U]` Stage 4 is NOT complete. No full revised annex, independent-review PASS,
formal repository application, Stage-4 receipt or Stage-5 handoff is claimed.
The complete Stages 1–16 objective and full lifecycle functionality remain required.

## Generated admission cut

`[V]` The new Q is UUID-v4, STRICT WITHOUT ROWID, with immutable scoped startup,
increasing recovery epoch, previous recovery, fresh/abandoned Admin, abandoned
result, current creator A, pending PSE row version, actual prepared phase and
already-terminal restore result, service/trace/input and reason. Its current
closed states are RUNNING/ABORTED/EXPIRED; cleanup and completion states have not
yet been generated. Retained identity and conflict guards reject replacement
with recursive triggers OFF. The source startup retains original creator/input
and its first abandoned result, and selects the increasing Q without rewriting
its original source or planned route graph.

`[V]` Admission order is abandoned M terminal -> terminalize W only if RUNNING
-> terminalize a previous Q if present -> PSE fresh pending owner/next row version
-> ordinary purpose -> Q -> startup RECOVERING/selected Q/next epoch -> fresh M
-> COMMIT. In the test implementation a previous Q is terminalized before the
conditional W step; W is already terminal for every repeated admission. Both
orders preserve the same complete graph. Already-terminal SUCCEEDED/FAILED W
rows are byte-identical after recovery admission; no W or old M is resurrected.

`[V]` Current-A abort, database-expiry reason and restored-A reason have disjoint
birth predicates. Fresh M requires the exact Q/S/source/service/trace tuple and
existing database-clock lease contract. Q's deferred keys require current M,
PSE owner/RESTORING/exact row version and selection by S; S requires that selected
Q to remain RUNNING at COMMIT. The PSE owner gains the exact ordered scoped
row-version UNIQUE key required by that FK, rather than dropping the obligation.

`[V]` Unrelated roots, missing abandonment/W/purpose/Q/selection/M, source or
attribution substitutions, early M commit, owner clearance/context mutation and
old-owner allocation/result writes fail. Partial G/batch/scope/startup activation
cannot commit during recovery. Pending recovery remains a blocker, not success.

## Executed evidence

`[V]` Append-only evidence under `docs/research/`:

- `stage-04-session-local-startup-recovery-prefix-red-20260915.json`: 2 complete
  source controls pass; 6 legitimate recovery-prefix assertions fail at the old
  PSE startup-source guard. No absent-table/loader error is counted as RED. This
  is necessary-prefix functionality evidence, not full terminal-transaction RED.
- First prefix GREEN attempt: declaration syntax error from a generated column
  following a table constraint. Second: missing exact PSE row-version parent key.
  These are setup defects, not security RED. Both were corrected in their owners.
- Prefix r3: source guard still rejected 6 prefixes because different statements
  incorrectly required identical database milliseconds. Birth/terminal writes
  still use database NOW; subsequent statements require those retained times not
  to be in the future. The clock is not caller-supplied or transaction-frozen.
- `stage-04-session-local-startup-recovery-prefix-green-20260915-r4.json`: 8/8.
- `stage-04-session-local-startup-recovery-admission-20260915.json`: only the same
  8 prefix/control cases ran after a patch-construction syntax error. It is NOT
  complete admission evidence despite the filename; the failed patch made no edit.
- Admission r2: 66/66, including complete RUNNING/SUCCEEDED/FAILED restore,
  INTENDED/ALLOCATED/HEALTHY prepared sources, first/repeated recovery and attacks.
- Admission r3: the entire birth file passes 182/182 (49,059.21775 ms), retaining
  original lazy, NEW admission/activation and all recovery-prefix cases. It adds
  actual A-local restore on RUNNING W and repeated recovery, premature expiry
  reason rejection, wrong epoch/abandoned owner and partial-publication rollback.

`[V]` Audit r18 passes all seven checks, including both full TypeScript projects,
patch-free network-free manifest regeneration, independent AST negative controls,
both-driver complete installation/preparation and retained Stages 1/2 225/225 and
Stage 3 115/115. The manifest has 1,807 positions / 641 physical objects; installation
adds the four metadata objects for 645 objects / 87 tables. Each driver compiles
261 DML preparations with zero missing edges or parent-key gaps. Its 6,552,957 bytes hash
to `d57c8bb2cea76cb139ce147fbcffb8129116c921da38dc1d53da82b25616ed62`.

`[V]` The current-pin two-file target
`stage-04-session-local-startup-recovery-current-target-20260915.json` passes
202/202 (74,389.495625 ms). It includes the complete 182-case birth file and
20 exact route-member declaration cases, on the same pins as audit r18.

`[V]` Full aggregate r14 passes 2,820/2,820 across 68 files (344,136.084 ms),
with no skips/todos. Target 202/202, aggregate r14 and audit r18 match every one
of the same 343 candidate files. All jobs are terminal; no external review is
running. The earlier 182-test receipt predates only manifest regeneration and
two count-test updates; the current target and aggregate include those changes.

`[V]` Preservation r9 has SHA-256
`edcc231e51b657c93c0d41b6eceedd07094a458a87976596f90ffddf9a014ea7`:
343 candidate files, 25 changed/added paths versus r2, unchanged repository 261
and frozen-r2 338 files, r1/r2 annexes, branch, HEAD and index. All changed candidate
paths pass whitespace checks. No reset, clean, staging, commit or repository runtime
application occurred. The fresh product query returns ACTIVE; this progress turn
is not a blocked-goal audit or a Stage-completion claim.

## Next implementation cut — cleanup, then honest return

`[U]` Continue immediately inside the accepted scope; no new Boss reply is needed.
Q admission must not be mistaken for full recovery. Replace the current explicit
commit blocker only when the complete cleanup/result transaction is generated
and proved, never by allowing a bare Q/M success.

1. Extend Q with durable cleanup entry, exact attempted-container/name/workspace/
   image/labels/mount identity, absence/removal and final residue receipts under
   the current selected Q/M/A/database lease. Unknown physical ownership remains
   RECOVERING/RESTORING, not FAILED or ownerless stable state. Test receipts are
   private synthetic SQL facts, not authenticated host effects.
2. Add an explicit SESSION_ADMIN branch to prepared-startup cleanup, batch
   CLEANING and G FAILED ancestry. The existing generic cleanup-operation/route
   FKs must remain unchanged for other arms. Dedicated Q/S keys supply this arm;
   do not insert pretend generic cleanup parents or disable a FK. A complete
   cleanup-entry transaction must select Q's cleanup phase, B CLEANING and
   prepared-startup CLEANUP_REQUIRED together before external cleanup.
3. Preserve original startup identity and every terminal W/previous Q receipt
   across takeover during cleanup. Repeated admission after cleanup entry must
   retain the actual already-entered prepared/B phase; it must not replay an
   INTENDED or allocation/Health transition. Revalidate observations under the
   new current owner instead of treating an old receipt as current authority.
4. After exact cleanup, close PSE honest source/no prepared route, G FAILED,
   prepared-startup FAILED, B ABORTED, scope IDLE/next epoch, S RETURNED_SOURCE,
   Q COMPLETE, M COMMITTED and PSE owner clearance in one exact proved terminal
   transaction. Preserve Workspace/Transcript/context/reconciliation history.
   Honest return to prior EXPIRED is not a new WORKSPACE_EXPIRE publication.
5. Prove actual lease expiry (not just an invalid reason), current-A fencing at
   every external-result boundary, each omitted COMMIT member, all source phases,
   recovery-of-recovery and subsequent fresh startup/reuse. Then close the other
   COLD/EXPIRED/ROUTE_REPLACE histories, retirement-W-FAILED follow-up,
   counter reserves, expiry/retention and the old proof-test port before final
   literal freeze, applicable single-model review and formal application gates.
