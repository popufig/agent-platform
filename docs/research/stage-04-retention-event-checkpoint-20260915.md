# Stage 4 — Real-parent retention-event RED and private time control

`[V]` Latest successor: `stage-04-retention-first-green-checkpoint-20260915.md`.
First retention cut and HOT route closure now have current full selected gates and
52 separate retention controls; preservation r15 SHA
`22990e535bd1ad9af5182d42400df7bccc0b74fbb23c775cac5d93a0e4bf873e`.
Old PSE 13/72, expiry/EXPIRED, counter and final annex gates remain open.
All jobs are terminal; earlier status below is historical.


## Authority and current state

`[V]` Continue original ACTIVE goal `01a062c5-41af-7450-9d72-399d28075ad8` under
Decisions #62/#67. Boss's dedicated Session-local parent authority remains accepted;
there is no new material gate, routine SHA reply or second scope-model review. The
previous goal turn made progress and this continuation is not a blocked audit.

`[V]` Complete-parent proof port and current existing gates are preserved at r14:
`e47128f665873c80d9890630dc620d70786d12867127124685a5444ed2ef3a9f`.
The same 343 candidate files remain unchanged. Existing 70-file aggregate r23 is
3,021/3,021; COLD/replacement target r6 is 536/536; proof r9 is 75/75; audit r27
passes all seven gates. Those selections do **not** include the new ten-case
retention probe below. A green earlier aggregate does not close the new RED.

`[V]` `docs/specs/durable-store.md` §4.2.1 now records the accepted five use events,
named non-use events, exact mutation attribution, F-8 honest paired-clock rule,
eighth ordinary expiry arm, snapshot/claim exclusion and atomic expiry ordering.
This is accepted target documentation, not a claim that its physical fields or
finalizer are implemented. Frozen scope/review input bytes remain unchanged.

## Private time-control feasibility, not production clock replacement

`[V]` `stage-04-private-realtime-feasibility-20260915.json`, SHA-256
`ea909df496402f74f4e7cdeb2ea2acdb8e1111914997065c236b3b78448756ef`, records a
terminal successful macOS-only private child probe. A small native library is
explicitly injected into that child, interposing only libc realtime reads. Unset
control delegates to libc; malformed input aborts. Monotonic time is untouched.
The parent process uses ordinary time and records a 1,067 ms elapsed interval.
No command changes the system clock. No production file imports this library,
and no production clock binding, SQLite extension, function override or PRAGMA
relaxation is introduced.

`[V]` Both native SQLite drivers execute the unchanged authority expression
`CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)`. They agree at the
selected exact-millisecond points, repeated same time, backward movement and an
exact 2,592,000,000 ms advance. Removing child control returns ordinary time.
This proves feasibility in the measured private macOS process, not universal
interposition support, deployment clock quality or production monotonicity.

`[V]` Source and tooling are explicit future literal-annex inputs if retained:

| Path | SHA-256 |
|---|---|
| `.stage-04-private-realtime-probe-20260915.c` | `79464d2a6eb548602414bfcfddd9d678eb6bd11ef6f5702c4628321871a22e72` |
| `.stage-04-private-realtime-probe-20260915.mjs` | `04fcc301df051621c5e380ddc1868ffc15c4d521ec5fff12ed58a989d275b903` |
| `.stage-04-retention-event-red-probe-20260915.mjs` | `c4afda1d95e662337b68aae640b8189fb11a2f6b52afcda001b7854cbdf516c4` |

`[V]` The compiled test-only library lives at
`/tmp/agent-platform-stage4-clock-probe-20260915.6MSXoI/private-realtime.dylib`;
its measured hash and compiler result are in the feasibility receipt. The RED
runner verifies both that hash and the C source hash before spawning its child.
It pins all candidate files before/after and writes the result append-only.

## Intended missing-retention regression

`[V]` `stage-04-retention-event-intended-draft-red-20260915.json`, SHA-256
`a535c502267df8453b3c4286f05b5643096e0b5eb75db17af57b2ff1493d36da`, is terminal:
**10 tests / 2 pass / 8 intended assertion failures / zero skipped, cancelled or
TODO**, 3,423.365 ms, child exit 1, unchanged 343 candidate input/output pins.
Its eight failures are `ERR_ASSERTION` with `MISSING_RETENTION_EVENT`, not SQL
syntax, missing-table/column queries, import or FK setup errors. `SELECT *`
observes the actual PSE; the expected pair is absent, not manufactured by a fixture.

`[V]` Both driver positives construct actual R/P/A/B Session genesis, a current
lazy Turn, complete canonical Transcript publication and ordinary capture/retirement,
and COMMIT before advancing only child time by exactly thirty days. PSE remains
COLD with its real PRESENT/READY Workspace and retained Transcript/head; all FKs
remain clean and no old row changes. This is honest source-history/time feasibility,
**not** a completed expiry positive or fabricated old-use timestamp.

`[V]` Four regression obligations fail on each driver, only after the real source
graph and exact prerequisite state checks succeed:

1. Complete current lazy attachment must persist its own database-time/Turn pair.
2. Current route-attached Turn terminal must refresh that pair under its own M.
3. Selected successful ordinary capture must record its exact committed publisher.
4. Later completed cleanup must retain that publication pair, not count cleanup as use.

`[V]` Publication/terminal probes run after their complete writes and clean deferred
FK check but before COMMIT; their intended assertion then rolls that transaction
back. Separate complete-history positives actually COMMIT those graphs. The lazy
attachment and final cleanup assertions observe committed histories. This ordering
is explicit and must not be generalized into a passed expiry COMMIT/omission gate.

`[V]` The actual authority expression can round a requested millisecond down by one
at some timestamps: the +1,000/+2,000/+3,000 ms probes observe +999/+1,999/+2,999.
Expected event times read the actual SQL clock, not `Date.now()` or the requested
test value. The exact thirty-day control uses measured points with exact equality.
No runtime clock expression is altered to make a test pass.

## Adversarial limits and next cut

`[U]` Five explicit remaining risks: (1) missing or overbroad use-event admission,
especially already-HOT Turns and Fleet per-member restore attribution; (2) a
standalone time/id edit or omission of a mandatory event; (3) a future timestamp
paired with a different new M after clock rollback; (4) partial expiry COMMIT,
stale A/C/lease or competing Fleet claim; (5) retained history blocking later
EXPIRED restore, repeated publication or GC. None is discharged by this probe.

`[U]` Next implement the selected PSE pair, exact B1 raw decoding, payload/event
guards and all qualifying existing private test writers together; expand the
real-parent matrix to all five events, all non-events, same-ms/backwards-clock
and omitted/forged changes. The ordinary expected pair and WORKSPACE_EXPIRE root,
proof/PSE/candidate/M bidirectional settlement follow in this same Stage-4 cut.
Keep database time and exact existing typed owners; add no test-only production
clock, automatic data-changing trigger or Fleet authority relaxation.

`[U]` Then prove actual EXPIRED startup/return/reuse and integer reserves, regenerate
and independently check the complete manifest, freeze complete source **and** test
postimages, perform the applicable one-model literal review and formal RED/GREEN/
application gates, and only then write Stage-4 completion receipt plus Stage-5
handoff and advance the same full goal. Earlier intermittent failures remain
preserved, not declared fixed. All present jobs are terminal; no external review
is running. No stage completion, external effects or Stage-8/9 behavior are claimed.
