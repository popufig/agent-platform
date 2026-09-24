# Stage 4 — Dedicated ordinary startup admission and NEW activation

## Current successor — 2026-09-16

`[V]` Later cleanup, fresh startup reuse, retained container identity and explicit
capture-failure recovery are verified at preservation r11: target 508/508, aggregate
r18 2,948/2,948 and seven audit-r22 gates. See
`stage-04-session-local-startup-reuse-checkpoint-20260915.md`. The original goal is
ACTIVE; all jobs are terminal. Earlier incomplete/running descriptions below are
historical snapshot context, not current status. Other source histories, expiry/
retention, proof port, full annex review and formal Stage-4 closure remain open.


## Superseding recovery-admission checkpoint

`[V]` Subsequent startup recovery admission now passes 202/202 targeted and
2,820/2,820 aggregate plus audit r18, with all four dedicated table declarations.
See `stage-04-session-local-startup-recovery-checkpoint-20260915.md`. The NEW
activation evidence below is retained snapshot history, not current completeness
status; recovery cleanup, stable return and full Stage-4 closure remain open.

## Scope and current status

`[V]` Decision #67 authorizes this isolated successor work under original goal
`01a062c5-41af-7450-9d72-399d28075ad8`. The previous goal turn was progress:
retirement recovery passed its aggregate and ordinary startup obtained two actual
parentless-RESTORE REDs. This turn adds the dedicated startup relation, its exact
secondary ancestry and executable NEW admission/activation. It is further
implementation/evidence progress, not a blocked audit or new permission gate.

`[V]` The working runtime remains
`/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
Three of the four authorized new relations now exist: retirement, retirement
recovery and `platform_session_route_startups`. The dedicated startup-recovery
relation is still absent. No repository runtime application, new complete annex,
external review PASS, Stage-4 receipt or Stage-5 handoff is claimed.

`[U]` This checkpoint proves the NEW admission and activation paths described
below, not complete ordinary lifecycle functionality. COLD/EXPIRED positive
histories, ROUTE_REPLACE's old-to-new history, repeated startup recovery and
subsequent reuse remain required, together with expiry/retention, the old proof
test port and final full-annex gates. No Stage-8/9 dispatcher or external effect
is provided. Keep the complete Stages 1–16 objective intact.

## Implemented physical cut

`[V]` `platform_session_route_startups` is STRICT WITHOUT ROWID with a UUID-v4
PK, unique original M/route/batch/restore W and one live startup per Session.
It retains original ordinary purpose, optional typed retirement ancestry,
stable source/lifecycle/row/reconciliation/Workspace/Transcript/context,
current target C/profile/image/A, service/trace/input and the complete planned
count-one local graph. It uses the existing ordinary purpose parent rather than
adding another mutation-root topology. Occupied identities reject replacement
even with recursive triggers OFF; source and terminal history are retained.

`[V]` Existing route G, batch, prepared startup and W each gain one exact
`session_admin_startup_id` link and the closed SESSION_ADMIN arm. This arm has
one member at ordinal zero and no Fleet binding/claim/rotate, lazy or FAILED
selector. Other arms require this new selector to be null. Full Session/C/scope/
epoch/route/generation/sandbox/deployment FKs link the physical children to the
same S. S's deferred reverse keys require every planned child at COMMIT, and its
live keys require current M RUNNING, PSE RESTORING and the exact prepared route.

`[V]` Admission order is PSE pending ordinary Admin/DRAINING -> ordinary purpose
parent -> dedicated S -> M -> G -> count-one batch -> prepared startup -> real
RESTORE W -> local scope PREPARING -> PSE RESTORING/prepared/next-generation ->
COMMIT. M's immutable expected snapshot is the stable pending source at its
INSERT; later RESTORING does not rewrite that history. Immediate source checks
and current-A/database-lease checks complement the deferred cycles. Missing any
child or the scope/PSE selection cannot commit. A purpose-only RESTORE is rejected.

`[V]` W success leaves S INTENDED/PSE RESTORING. Allocation uses the existing
database-clock minimum of batch preparation expiry and Health-policy deadline;
it does not extend that deadline from a later test timestamp. W result and
prepared-startup observations require the exact current S/M/A/lease and frozen
source. Tests use private synthetic SQL receipts, not authenticated host effects.

`[V]` Activation order is G ACTIVE -> PSE HOT/current -> prepared startup ACTIVE
-> batch ACTIVE -> scope ACTIVE -> S ACTIVE -> M COMMITTED -> PSE owner clearance
-> COMMIT. S validates the whole terminal graph; M revalidates it under current
A/lease, and release validates the committed result and unchanged source. S's
live PSE keys disarm for terminal history; its terminal M status remains retained.
PSE's existing deferred running-Admin FK requires actual owner release, without
permanently pinning the Session to an ownerless state. Future history must still
be exercised by actual reuse tests before claiming that requirement complete.

`[V]` Context changes after ownerless completed startup are rejected. A completed
startup does not grant context-write authority. Profile/image consistency also
uses the frozen immutable A profile selector, G/prepared-startup current-profile
checks and the exact immutable profile triple; inspecting those actual owners
did not establish a mutable-profile substitution path. No redundant profile
selector or platform-authority fallback was added.

## Executed evidence and corrections

`[V]` Append-only evidence in `docs/research/`:

- `stage-04-session-local-startup-parent-red-20260915[-r2].json`: 2 actual
  missing-exception failures at ordinary M INSERT/COMMIT. Filtered controls are
  2/4; the full old birth file is 20/22. No missing-table/loader RED is counted.
- `stage-04-session-local-startup-admission-20260915.json`: first construction
  exposed missing exact reverse parent keys on tables with inline primary keys.
  Those setup failures are not RED; exact complete UNIQUE/FK declarations were
  added to the real G/batch owners, with no abbreviated parent or disabled FK.
- Admission r2 is 52/56: four omitted-parent attacks correctly rejected earlier
  than their expected message. Only their precise message expectations changed.
- Admission r3 and first targeted typecheck exposed a test regex delimiter error;
  it was repaired and is not runtime/security evidence. Typecheck r2 passes.
- Admission r4 is 72/74: two positive allocation controls proposed a deadline
  later than the batch bound. The test now uses the existing exact minimum;
  production deadline/clock constraints were not relaxed.
- `stage-04-session-local-startup-admission-green-20260915.json`: 74/74. Includes
  complete real NEW admission, parentless-root rejection, wrong Session/source/
  profile/A/purpose/UUID/digest/trace, omitted children, immutable/retained rows,
  restore success, allocation, old-A effects and premature owner/terminal writes.
- `stage-04-session-local-startup-activation-red-20260915.json`: both complete
  positive activation histories reach the admitted graph and fail at the former
  RESTORING-only source guard. Its first GREEN is 2/2.
- `stage-04-session-local-startup-activation-matrix-20260915.json`: 100/100,
  including every omitted terminal component, context injection, actual restored-A
  before S and M terminalization, rollback equality and post-release context.

`[V]` Audit r17 passes all seven checks: both full TypeScript projects, patch-free
network-free byte-identical manifest regeneration, independent AST/12 negative
controls, dual-driver installation/preparation, Stage-1/2 225/225 and Stage-3
115/115. Both drivers install 638 objects / 86 tables and compile 258 statements,
with no missing edges or parent-key gaps. Manifest: 1,800 positions, 634 manifested
physical objects, 38 schema / 337 public / 147 fixed contracts, 6,479,402 bytes,
SHA-256 `c4b840bb433403bfada13fb76507ca0789793105eaf70038200f19855556d651`.

`[V]` Aggregate r12 is 2,730/2,738. Eight older route-member declaration cases
omitted the new exact parent key or the fourth selector from their CHECK-expression
vectors. The test now requires the new ordered UNIQUE/FK tuple, verifies its
deferred timing, evaluates the separate ordinary-selector XOR along with the
branch CHECK, and exhausts all four kinds' presence masks. Original Fleet/lazy/
FAILED masks and scope-timing controls remain. Its own 20/20 rerun passes in
`stage-04-session-local-startup-member-contract-green-20260915.json`. No physical
constraint was weakened and those old test-contract failures are not RED credit.

`[V]` Full aggregate r13 passes 2,738/2,738 across 68 files (340,235.811 ms),
with zero skips/todos. The current-pin two-file startup target
`stage-04-session-local-startup-admission-activation-green-20260915.json`
passes 120/120 (31,470 ms). Both and audit r17 match all 343 current candidate
files. All jobs are terminal; no external review is running.

`[V]` Preservation r8 has SHA-256
`d86fa6a6898765da28996c73bbc1629e3def0d83b5ecf20a64a87c473368184b`:
343 candidate files, 24 changed/added paths versus r2, unchanged repository 261
and frozen r2 338, unchanged r1/r2 annexes, branch, HEAD and index. No repository
runtime application, reset, clean, staging or commit occurred.

## Next work — continue without an ordinary pause

1. Close any ordinary aggregate/test-contract issues without changing accepted
   functionality or fabricating physical parents. Preserve this exact checkpoint.
2. Extract reusable real ordinary startup construction for COLD/EXPIRED,
   ROUTE_REPLACE and follow-on admission/reuse controls, retaining all current
   attacks and the full source/target tuple rather than adapting a lazy/Fleet owner.
3. Add `platform_session_route_startup_recoveries` with increasing selected
   ownership, original source/creator/W retention, current A/database lease and
   exact prepared-attempt cleanup. Unknown external ownership remains blocked
   on the typed transition; it is not FAILED or fabricated successful activation.
   Honest return to EXPIRED keeps its historical proof, not new expiry authority.
4. Complete remaining lifecycle/expiry/retention and old proof-test port, then
   freeze the full source-and-test annex, satisfy its applicable single-model
   review and formal intended-RED/smallest-GREEN/application gates. Write the
   actual Stage-4 receipt and Stage-5 handoff before advancing the same goal.
