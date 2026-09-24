# Stage 4 — Session-local parent integration draft

## Current boundary — Stage4 COMPLETE; Stage5 next, 2026-09-16

[V] Corrected Stage4 physical-owner/API generation is COMPLETE. Receipt:
docs/reviews/internal-alpha/execution-stage-04-completion-20260916.md,
SHA-256 c26d25cb1277739cc145c3d36a2c11d20d9bd3b0aa37953defc0606cf3a412fa.
Next handoff: docs/handoffs/stage-04-to-stage-05-20260916.md,
SHA-256 716e913961030fa2d47101385360ca4b5acac0065568991600d8ede7df9201a0.
These current records supersede earlier in-progress/blocked/review-unused snapshots
below, which remain preserved historical evidence.

[V] Final annex r2 SHA-256:
eb105305f987f7a5ea2f52e73ec8ea343ec110e9ea3cb036412306787681f643.
All 345 repository runtime files equal the selected generation. Formal RED has
28 intended assertions and no unexpected/loader errors; smallest GREEN 36/36;
repository aggregate r2 3156/3156, 74 files; repository audit all seven gates,
including retained Stage1/2 225 and Stage3 115. Current-byte private selections
pass 230/230. Completion evidence SHA-256:
25fe490a6454461b0f3ddae9890bf27405c16aa04cc6aca8efc098c491c036cb.

[R] First formal aggregate's three unexpected failures and diagnostic 750/750
remain retained; subsequent PASS is not causal repair. Historical mixed-native
writer and intermittent-failure limitations, configured-project typecheck scope,
synthetic SQL observations and omitted WARM optimization carry forward verbatim.
No external lifecycle/restore/GC effect or O12/global publication is claimed.

[V] Original goal 01a062c5-41af-7450-9d72-399d28075ad8 stays ACTIVE for Stage5–16.
Stage5 consumes only the exact frozen predecessor/handoff, then resolves its full
F01–F18/C3/PI-A-R generation before literal review and intended RED/GREEN. No
routine SHA reply or ordinary transition pause; new material/external-authority
gates remain. Stage8/9 behavior is not pulled forward. No second-model review.
Reviewed pre-completion spec/parent context is preserved byte-for-byte in
docs/research/stage-04-reviewed-context-before-completion-20260916.json.

## Status and authority

`[V]` Decision #67 records Boss's approval of dedicated Session-local lifecycle and
recovery parents. No further scope-selection reply is required for this cut. This file
is the integration working contract, not the complete literal annex, reviewed PASS,
formal implementation receipt or an additional material approval packet.

`[V]` Drafting uses `/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
The reviewed r1 and complete checkpoint r2 remain immutable. The old no-new-table
restriction is superseded only as recorded in #67. The control plane owns the Session,
route and Workspace decisions; neither a guest nor an interaction application receives
Fleet claims or lifecycle write authority.

## Concrete relation ownership

`[U]` Use the following four dedicated relation names when completing the literal cut.
These are ordinary design choices inside the authorized scope, not a request to Boss.
The full ordered columns, keys and statements are still being generated; this list
does not represent four already installed or independently reviewed tables.

| Existing physical owner | Dedicated relation | Responsibility |
|---|---|---|
| session-retirement-v12-schema.ts | platform_session_route_retirements | One exact Session-local source route, its frozen Workspace/context, capture/loss outcome and terminal removal provenance |
| session-retirement-v12-schema.ts | platform_session_route_retirement_recoveries | Fenced recovery of that exact retirement, preserving the original owner/result and honest source |
| session-startup-v12-schema.ts | platform_session_route_startups | One exact ordinary stable-source restore/prepared-route attempt, complete source/target C and physical restore/Health ancestry |
| session-startup-v12-schema.ts | platform_session_route_startup_recoveries | Fenced cleanup or honest-source return for that exact startup, without borrowing lazy or FAILED recovery authority |

`[V]` Existing `scope_drains` and `route_retirements` have mandatory Fleet ancestry.
Do not make those claim columns nullable to reuse them as ordinary authority. Existing
Session-local scope identity already hosts two distinct batch kinds, SESSION_LAZY and
FAILED_RECOVERY; that fact alone does not authorize ordinary startup. A separately named
ordinary batch arm and exact owner links must be explicit in route, startup and W shape
constraints. Do not infer the arm from a null claim or the word RESTORE.

`[U]` Retain the canonical one-Session local scope and add a distinct SESSION_ADMIN
batch arm for ordinary startup. Keep its complete tuple separate from SESSION_LAZY and
FAILED_RECOVERY, with exactly one member at ordinal zero. The arm has no Fleet claim,
binding or rotate references. A Session-local retirement cannot retire a Fleet-owned
generation, even after its UP claim has been released: Fleet membership is not a free
route merely because no command currently runs. Fleet uses its existing whole-scope
graph; ordinary Session work waits for the appropriate authority boundary.

## Mandatory transaction integration

`[U]` Preserve the existing ordinary purpose parent and parent-first M admission. New
operation/recovery links are typed secondary ancestry, not another generic mutation root
or a purpose-only dispatch. Root admission must see the complete matching typed graph
and must reject any Fleet, lazy or FAILED-family overlap. Every future-child cycle must
have an exact deferred key; a parent row or W attached after admission COMMIT is illegal.

`[U]` Retirement must retain an exact source route/generation/sandbox/deployment/C,
Workspace and Transcript versions/pointers, cwd/env, service/trace attribution, and the
current authority/lease. Capture begins only after the current Turn is terminal and
the exact route is frozen. Successful capture publishes the durable proof/context;
compute-loss settlement instead retains the previous durable checkpoint and attributes
loss without claiming unpublished bytes. Physical removal and final COLD settlement
must be backed by their exact retained result, not inferred from elapsed time.

`[V]` The new proof-settlement draft closes an important phase boundary: a newly born
Workspace proof requires its publishing M to be COMMITTED by the same transaction's
COMMIT. A lifecycle operation may span multiple external steps, but its proof cannot
be committed as an unselected or still-RUNNING publisher's promise. Therefore the
ordinary retirement design must not keep one publishing M RUNNING across durable
publication and later external removal. Preserve the operation as the explicit
between-step blocker and use the exact fresh terminal owner when removal is settled;
do not relax atomic publication or silently revive the old M to fit that sequence.

`[U]` Ordinary startup must persist source state/proof/context, exact target configuration
and sandbox profile, prepared G, count-one batch, startup and W RESTORE before external
effects. COLD hydrates the retained bundle; NEW/EXPIRED uses the declared clean source.
W success alone is not HOT: exact allocation/Health and all pointer/route/batch/operation
terminal facts must commit together. ROUTE_REPLACE must retain its complete old-to-new
ancestry and target C across retirement and startup; it cannot erase the old route or
pretend metadata-only RESTORE preserves the function.

`[U]` Recovery retains the original immutable operation/input and first creator. Current
A, database-clock lease and increasing recovery ownership fence abandoned writers; no
same-M resurrection, caller clock, generic FAILED reason or seventh data-changing
trigger is allowed. Each legal return proves an honest source and complete cleanup,
retains Workspace/Transcript/context, and atomically returns to the recorded stable
shape. Unaccounted external ownership retains the exact transition/blocker, not FAILED.
RESTORING-to-recorded-EXPIRED return keeps the old proof; fresh COLD-to-EXPIRED publication
is a different WORKSPACE_EXPIRE path and cannot be used as a recovery shortcut.

## First implemented draft slice and remaining verification

`[V]` The isolated draft currently adds current-publisher, successful-READY-capture,
next-selector/previous-owner and terminal-selection reject-only guards. The Workspace
proof table has a generated `required_publication_status` and a deferred FK to actual
`mutations(turn_id,status)`. Its existing same-Session publisher FK remains. Genesis has
no terminal-status obligation; retained history does not permanently pin candidate READY
or the current PSE version. No operational API, scheduler or publisher is added.

`[V]` `stage-04-workspace-proof-birth-red-20260915.json` records 6 intended failures,
then its first targeted/adjacent run passes 60/60. The independent settlement RED records
10 intended failures with 2 positive controls; its first GREEN passes 72/72 across four
files. Related strict typecheck passes. Each artifact pins inputs unchanged during its run.
These are draft checks, not the final formal RED/GREEN or an externally reviewed PASS.

`[R]` Broader historical proof-seam tests are not presently green. The same four-file
selection passes 65/67 against frozen r2 and 44/67 against the successor: two PSE fixture
key mismatches already existed; the successor exposes the old proof column/FK contract
and missing terminal-status key in its synthetic parents. Both complete outputs are in
`stage-04-workspace-proof-adjacent[-baseline]-20260915.json`. These setup failures are not
intended security RED. Do not extend fixture parents or weaken the new constraint to
hide them. Port affected coverage to the real composition and explicitly supersede the
old literal proof contract before final freeze; retain the original files/evidence in r2.

`[U]` Four-parent literal DDL/state/lease/recovery/COMMIT closure, all ordinary positive
histories, expiry/retention, live READY/GC and honest return controls, complete contract
test port, aggregate/inventory/typecheck, exact successor annex and its one-model review
remain open implementation work. There is no new Boss material choice in this list.
