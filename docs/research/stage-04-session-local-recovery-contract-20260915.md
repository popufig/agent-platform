# Stage 4 — Dedicated Session retirement recovery contract

`[V]` Decision #67 authorizes this integration in the existing retirement owner.
The previous goal turn completed the successful removal path (252 targeted /
2,562 aggregate / audit r13); recovery is not yet complete. The new four-case
entry RED reaches actual INTENDED retirements on both drivers and fails at the
old closed phase guard, not at a missing table or fixture parent. Receipt:
`stage-04-session-local-recovery-entry-red-20260915.json`.

## Selected ordinary design within the accepted scope

`[U]` Add `platform_session_route_retirement_recoveries`, STRICT WITHOUT ROWID,
UUID-v4 identity and immutable source/attribution. Each R has a monotonically
increasing recovery epoch, an exact selected recovery id and the original
interrupted successful phase. A later recovery preserves that original phase;
it records the immediately abandoned recovery/M rather than resurrecting either.
These are retained recovery identities, not predecessor publication digests.

`[U]` Direct takeover is atomic: terminalize the abandoned M (and any unpublished
capture W/candidate), set PSE's fresh pending owner, insert the existing ordinary
ROUTE_RETIRE parent, insert the new recovery parent, select it in R RECOVERING,
insert the new M, then COMMIT. Repeated takeover also terminalizes the prior
recovery row. Exact deferred keys close both directions. No generic ownerless
recovery detour is needed: before takeover the original operation/expired owner
is still the blocker. CAPTURED with its already-COMMITTED publisher instead uses
the existing fresh cleanup admission; it does not invent a failed publisher.

`[U]` Admission reasons are explicit owner abort at current A, actual database
lease expiry, or restored deployment epoch. The old M must be terminal with the
matching reason; the new M has current A, its own exact ordinary parent, service /
trace and database-clock lease, no actor or Fleet claim. Source phases are
INTENDED, FROZEN, CAPTURING, REMOVING and REMOVED. An interrupted CAPTURING attempt
retains its base proof, terminalizes its W and orphans its unpublished candidate;
it never promotes those bytes to durable state. An interrupted cleanup retains
the already-selected capture proof. Neither branch changes Transcript/cwd/env.

`[U]` Recovery has RUNNING -> OBSERVED -> COMPLETED, with ABORTED/EXPIRED only for
a fenced subsequent takeover. OBSERVED stores exact source container/workspace /
image, database observation time and a binding digest. HOT requires a truthful
running, unpaused source and cannot follow a retained removal receipt. COLD
requires attributed compute absence; no paused/frozen receipt is fabricated for
loss before freeze. Observation and cleanup facts in Stage-4 tests are private
synthetic SQL receipts, not external effect/authentication credit.

`[U]` After observation, HOT settlement preserves the exact route/proof/context,
reactivates only its recovered DRAINING generation when needed, and leaves its
original local batch/scope active. COLD settlement detaches the route, retires
the local generation/batch, and advances the scope to IDLE. Then R records
RETURNED_SOURCE (HOT) or COMPLETED (COLD), recovery records its exact cleanup and
terminal result, new M becomes COMMITTED, and PSE clears the owner. All terminal
facts must share COMMIT. Historical results retain immutable proof/identity, not
permanent PSE pointers, candidate READY state or the current scope epoch.

`[U]` Existing successful capture/removal fields stay immutable. Recovery obtains
explicit conditional arms; do not erase their guards, reuse Fleet recovery,
borrow lazy/FAILED authority, add a seventh data-changing trigger, or add Stage-9
external behavior. Missing source honesty or cleanup remains the exact typed
blocker. Both outcomes, repeated fencing, every omitted parent/terminal fact and
the full aggregate/audit gates must pass before this becomes completion credit.
