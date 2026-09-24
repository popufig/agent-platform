# Stage 4 — Dedicated startup cleanup and honest source return

## Current successor — 2026-09-16

`[V]` Later cleanup, fresh startup reuse, retained container identity and explicit
capture-failure recovery are verified at preservation r11: target 508/508, aggregate
r18 2,948/2,948 and seven audit-r22 gates. See
`stage-04-session-local-startup-reuse-checkpoint-20260915.md`. The original goal is
ACTIVE; all jobs are terminal. Earlier incomplete/running descriptions below are
historical snapshot context, not current status. Other source histories, expiry/
retention, proof port, full annex review and formal Stage-4 closure remain open.


## Authority and current scope

`[V]` Continue original ACTIVE goal `01a062c5-41af-7450-9d72-399d28075ad8`
under Decision #67. The previous turn completed recovery admission with 202/202,
2,820/2,820 and audit r18 at preservation r9; it was progress, not a blocked audit.
This successor adds actual cleanup entry, observations and terminal source return
to that same isolated candidate. No additional scope/SHA response is requested.

`[V]` Candidate:
`/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
Repository runtime and frozen r1/r2 remain unapplied. No Stage-8/9 dispatcher,
provider, external cleanup or authenticated-host evidence is claimed. Every
observation in these tests is a private synthetic SQL receipt.

## Generated physical transaction cut

`[V]` Q extends RUNNING with CLEANING, OBSERVED and COMPLETE; ABORTED/EXPIRED
remain retained failed-owner results. A generated owner-state maps its three live
phases to M RUNNING and COMPLETE to M COMMITTED. S retains its original abandoned
creator, selects Q and requires that exact live or committed result. Success is
S RETURNED_SOURCE, not S ACTIVE, Session FAILED or resurrection of the old M/W.

`[V]` Cleanup entry is B CLEANING -> prepared startup CLEANUP_REQUIRED ->
Q CLEANING/DB-clock start -> COMMIT. Exact SESSION_ADMIN-only reverse FKs require
the selected live Q's cleanup binding; Q requires the matching B/prepared phase.
Other Fleet/lazy/FAILED cleanup FKs retain their existing owners. Current Q/M/A,
lease and original source are checked at entry; the original startup M cannot
authorize this cleanup phase. Repeated recovery of an already-entered cleanup
keeps that B/prepared phase rather than replaying allocation or Health.

`[V]` Q OBSERVED records ABSENT/REMOVED, the exact container name, workspace,
bootstrap and restore staging roots, image/label/mount digests, stopped state,
DB-clock observation and residue checks, all three residue-free flags and their
binding digests. A known prepared container identity must match. Before an
allocation receipt, ABSENT retains null identity; REMOVED records the actual late
container identity. Collision with a different prepared container is rejected.
An observation cannot activate compute or change Workspace/Transcript/context.
Unknown ownership remains a live typed blocker, not an optimistic result.

`[V]` Terminal order is PSE recorded stable source/no prepared route (owner kept)
-> G FAILED -> prepared startup FAILED -> B ABORTED -> scope IDLE/next epoch
-> S RETURNED_SOURCE -> Q COMPLETE -> M COMMITTED -> PSE owner clearance -> COMMIT.
Whole-graph guards and reverse keys require both directions. Terminal history
retains original route/W/Q facts without permanently pinning the current Session
or scope epoch. Exact source, current A and lease are rechecked at result,
mutation commit and release. Post-release context still requires a new owner.

## Actual counterexamples and targeted evidence

`[V]` Evidence under `docs/research/` is append-only:

- `stage-04-session-local-startup-cleanup-entry-red-20260915.json`: 2 complete
  recovery controls pass; both legitimate cleanup paths fail at the old prepared
  startup owner guard. No absent-table/column error is counted. First GREEN: 4/4.
- `stage-04-session-local-startup-recovery-scope-red-20260915.json`: both drivers
  COMMIT an early scope release while Q/S/PSE remain in recovery. Two controls
  pass and two actual missing-exception assertions fail. A live S now requires
  its exact current scope/batch/epoch through an ordered reverse key. That key
  disarms only for terminal S history, allowing later legitimate scope reuse.
  Scope GREEN: 6/6, including actual cleanup entry.
- `stage-04-session-local-startup-cleanup-terminal-red-20260915.json`: 6 passing
  admission/cleanup/observation controls and 2 legitimate source-return failures
  at the former PSE startup-source guard. Terminal GREEN: 8/8 on both drivers.
- `stage-04-session-local-startup-cleanup-matrix-20260915.json`: 72/74. Both
  failures are omitted-PSE-return attacks correctly rejected by the earlier
  `selected route cannot lose its live state` guard, outside the test's expected
  message. The expectation now includes that exact guard; no runtime constraint
  was weakened. This first matrix explicitly excludes the actual expiry case.

`[V]` The full birth-file matrix passes 258/258 (192,873.488709 ms) in
`stage-04-session-local-startup-cleanup-matrix-20260915-r2.json`. Both drivers
waited for the actual database lease, rejected the expired observation, admitted
a fresh EXPIRED recovery takeover and completed cleanup. The added entry-member
omissions, missing observation and terminal-retention matrix passes 12/12 in
`stage-04-session-local-startup-cleanup-entry-closure-20260915.json`.

`[V]` First current-pin two-file target is 284/288: all 268 birth-file cases pass,
but four old member-FK declaration tests merge rows from two different FK ids.
Full aggregate r15 is 2,900/2,906: the same four failures plus two scope tests
that still expect five indexes rather than the six including the new reverse key.
The member test now groups by FK id, requires the full ordered member key and
separate exact terminal key, and verifies the cleanup key/timing independently.
The scope test requires the new exact BINARY key as well as its count. Original
lazy/FAILED/Fleet checks remain. The corrected two-file declaration target passes
28/28 in `stage-04-session-local-startup-cleanup-declaration-green-20260915.json`.
No runtime constraint was weakened; these expectation failures are not RED credit.

`[V]` The regenerated manifest has 1,814 positions, 648 manifested physical objects
and 6,667,710 bytes, SHA-256
`316234c5f9cf1608dff6fa3f381621ad05da54cf2df0f464fc2c1e4b9d81b9ac`.
Audit r19 passes seven gates before the two declaration-test repairs. Candidate
installation has 652 objects / 87 tables; the source composition is unchanged
by those repairs. Both repository/frozen baselines and the Git index reverified
unchanged. Earlier r9 gates are not current-byte cleanup credit.

`[V]` Audit r20 passes all seven gates. Three-file target is 295/296 and aggregate
r16 is 2,904/2,906. Their remaining failures expose a test waiting assumption:
a monotonic timer's elapsed duration did not establish that the database wall
clock had reached the stored lease. The startup test fails its pre-expiry assertion;
the older retirement recovery test consequently observes before actual expiry.
No production lease predicate is changed or credited as failed by those outcomes.

`[V]` The private test helper now polls database NOW with one-second-or-shorter
waits and a monotonic timeout bound. It verifies the original 60,000-ms lease and
unchanged stored deadline, then emits actual initial/deadline/observed timestamps
and poll count. It neither substitutes a clock nor rewrites M. Both retirement
wait sites and startup recovery use it. Manifest regeneration remains byte-identical.

`[V]` Final four-file target r2 passes 444/444 (305,673.98275 ms); aggregate r17
passes 2,906/2,906 (346,113.855417 ms); audit r21 passes all seven gates. Each test
receipt includes six real database-expiry diagnostics. All receipts pin the same
343 files before and after execution. All jobs are terminal; no external review
is running. Preservation r10 has SHA-256
`cd79545ebbdf899fe60352cd4629365f8808dcc64b7189a933f6f8172f9e2dd2`:
25 changed/added paths versus r2, all diff checks clean, repository/frozen runtime
baselines and original branch/HEAD/index/annexes unchanged. Artifact names retain
the 20260915 packet family; actual UTC timestamps record the executions.

`[V]` The separate old proof selection r2 still passes only 44/67 at those same
pins. Its stale-parent/declaration failures remain an explicit porting obligation,
not security RED credit and not erased by the 68-file aggregate.

## Remaining work, not a permission gate

`[U]` Continue the full goal from the preserved current gates. Stage 4 remains
incomplete. Dedicated-table existence and a NEW success path do not establish
the full lifecycle objective.

1. Prove subsequent fresh startup after returned source, and actual COLD/EXPIRED
   and ROUTE_REPLACE histories. Retain the complete physical source rather than
   inventing proof or lifecycle parents. Refactor the real ordinary graph for
   reuse if needed without dropping existing negative cases.
2. Execute both temporal directions of late-container identity conflicts: Q
   observation against existing prepared ownership, and later prepared allocation
   against retained Q observation. The current observation guard checks prepared
   identities; a full two-startup history is still required before claiming those
   temporal collision domains closed.
3. Complete the retirement-W-FAILED source follow-up, counter-reserve boundaries,
   explicit expiry/retention semantics and old proof-test port. No broader review
   or Stage-completion credit is implied by this cleanup matrix.
4. Freeze complete source AND test annex, close the applicable single-model review
   and formal intended-RED/smallest-fresh-GREEN/application gates. Only then write
   the actual Stage-4 receipt and Stage-5 handoff and advance the same goal.
