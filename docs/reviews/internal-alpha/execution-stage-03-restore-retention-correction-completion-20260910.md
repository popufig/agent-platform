# Stage-3 A-local restore/retention correction — completion receipt

**Date:** 2026-09-10
**Status:** `[V] BOUNDED CORRECTION COMPLETE / [U] STAGE-4 ANNEX AND OTHER RETAINED PREDECESSOR GATES`

## Authority and completed capability

`[V]` Boss authorized the complete restore/retention correction and one Opus review. Decision #62
subsequently delegated routine whole-SHA acceptance. Decision #63 records the exact reviewed/repaired
generation; no placeholder or direct Boss SHA reply is represented as acceptance.

`[V]` Final packet: `docs/research/stage-03-restore-retention-literal-packet-20260910.md`, SHA
`28b7a2dc88f4defcd06d12c447139b583dafaac8bcd5d1ef5771b46fa972a58b`, 1,819 LF / 133,029 bytes.
All 28 frozen inputs and four applied postimages verify. The literal packet's preparation-time labels
remain historical; this receipt records formal completion without editing the frozen artifact.

`[V]` Fresh A-local schema accepts canonical lowercase UUID restores and couples each new restore row to
exactly one +1 deployment-epoch CAS. Restore history and singleton identity survive direct mutation,
REPLACE/UPSERT and physical-rowid attacks under both native drivers with recursive triggers ON and OFF.
Nonpositive history rowids cannot persist. Fresh binding publication records current creator epoch;
later restore/replay preserves the original creator epoch. No restore filesystem workflow is claimed.

## Exact frozen output

`[V]` All four paths are existing files under `skeleton/runtime/src/`:

| Path | Applied SHA-256 | LF / bytes |
|---|---|---:|
| deployment-binding-authority-v4-schema.ts | 606aaa4409b41f4f59cd1449bb91c722ac95050bf56d09e8933bffc74ebcf6c3 | 89 / 17,172 |
| deployment-binding-v4-authority.ts | 35bfdc44ee24c149db3950ca7293b7b571cef433f65f35aa216db5f1e2b4508a | 186 / 14,319 |
| deployment-binding-authority-v4-schema.test.ts | 492fccd17253ff47307421a58979a3d64f7842fed2395364758a5ce0b2a4f8ad | 82 / 7,001 |
| deployment-binding-v4-authority.test.ts | 7cfb3413b0902615c7c160f3b7a70a8ea2cc6dc2e859b7b8878ef42216280aa1 | 1,272 / 78,504 |

`[V]` The packet manifest records each Decision-61 preimage. Four tables retain their forms, columns,
PKs/UNIQUEs and FKs; the object inventory is exactly 24 (four tables, twenty triggers). No package,
tsconfig, public API, R/P owner, v4 codec, file/repair port, new runtime path or deletion.

## Tests-first implementation and independent RED

`[V]` Before any production-source edit, exact test postimages were applied to the actual repository.
Both production preimages remained `fb2dcb9c...f3` and `52497eab...6a`, as recorded in
`stage-03-restore-retention-formal-red-20260910.json`, SHA
`0c3143de5415575ffe355e0cf2f775e13ae8d0f7e4c66251ebe312a1ddb61e98`.

```sh
# Actual runtime cwd, using pinned Node 24.15.0:
npm exec --yes --package=node@24.15.0 -- node --import tsx --test \
  --test-name-pattern='retention correction:' \
  src/deployment-binding-v4-authority.test.ts src/deployment-binding-authority-v4-schema.test.ts
```

`[V]` Repository RED: 42 tests, 38 failures, four already-protected binding/member logical controls pass,
zero skip/todo, exit 1. Reasons include the missing physical predicate, accepted non-one singleton birth,
unvalidated epoch boundary, accepted singleton DELETE/standalone epoch updates and the malformed UUID CHECK.
The UUID-dependent failures are not miscredited as independent retention-guard proofs.

`[V]` A separately pinned isolated old-source control corrects **only** the UUID GLOB. With the same final
tests it yields 42 tests, 34 failures, eight passes, exit 1: UUID/attribution positives now succeed, but
nonpositive rowids, restore REPLACE, missing epoch/singleton guards and explicit pre-conflict rejection
still fail. In recursion-OFF REPLACE, an occupied restore rowid is actually admitted; recursion-ON instead
reaches the retained DELETE error, proving the required BEFORE guard is still absent. Full real R/P
parents and all remaining old source bytes are preserved. This is controlled fault injection, not a fixture
parent or a runtime application. The formal-red artifact pins both control-source hashes and log identities.

`[V]` An additional final-candidate control removes only the singleton identity guard. It fails all four
driver/recursion cases because CHECK, rather than the named identity guard, rejects the change. This is
evidence of the missing independent guard, not a claim that CHECK previously admitted identity corruption.
Its log SHA is `1c3da2a8a2d524cff41de0d5e1727a1b55e655409a91580b24600c4e19798408`.
Earlier reviewed-input one-defect-at-a-time sensitivity controls additionally recorded 34/34 failures.

`[V]` Only after these RED results were recorded did the two exact source postimages replace their
preimages. The full final literal verifier and diff check then passed.

## Actual repository GREEN and diagnostic gates

`[V]` Commands below execute from `skeleton/runtime` with the prefix
`npm exec --yes --package=node@24.15.0 --`. All passing groups have zero failure/skip/todo.

`[V]` Direct version query at verification time: Node v24.15.0; node:sqlite engine 3.51.3;
better-sqlite3 engine 3.53.4. Both native A-local engines ran all recursion-ON/OFF schedules.

| Command / family | Result |
|---|---|
| npm run stage-03-material | 86/86, exit 0 |
| npm run typecheck | both TypeScript projects, exit 0 |
| npm run registry-admin-policy-v12-stage-1 | 29/29, exit 0 |
| configuration/assets/aggregate-reopen test files | 24/24, exit 0 |
| npm run registry-admin-policy-v12-publication-contribution | 16/16, exit 0 |
| npm run platform-registry | 94/94, exit 0 |
| npm run sqlite-publication-foundation | 68/68, exit 0 |
| configuration-C schema, cross-driver and operations-cross-guards tests | 64/64, exit 0 |
| scope-command-authority-schema-v12.test.ts + rotate-authority-schema-v12.test.ts | 80/80, exit 0 |
| npm run stage-04-material | diagnostic 11/13, exit 1; no Stage-4 credit |
| literal verifier --postimages and git diff --check | pass |

`[V]` Exact commands, exit codes and all log SHA-256 values are in
`stage-03-restore-retention-implementation-evidence-20260910.json`, SHA
`f38b018e647205d1f0e61959b9a4fbecd44f2ddb5b0efef8b3969b0942a78fb2`.
Logs are under `/tmp/agent-platform-stage3-retention-20260910.t0lSGm/formal-*.log`.
The Stage-4 diagnostic first fails A_BINDING_SCHEMA's stale source pin and independently the old Node B3
null-prototype comparison. Other stale A positions and the old B1 pin remain Stage-4 annex work, not waived
failures. No Stage-4 source was changed. The wrong-depth isolated diagnostic was corrected and earns no credit.

## Sole review and adversarial closure

`[V]` Sole Opus 5/high session `ea2b9e03-35f8-4a9f-bc2d-ce8160f81502`, result
`ddc2ea9a-3f05-4fc6-afd3-d4ce5df573a9`, returned NOT PASS P0:0/P1:2/P2:4/P3:5 on preserved input
`85774a8f16dd90d4d92f1acb6a30f75066be567a21c0eb3802ad19f07784e382`. All eleven dispositions,
disabled ExitPlanMode attempt and auxiliary CLI-model usage are disclosed in
`stage-03-restore-retention-review-20260910.md`. No second substantive reviewer/Fable pass was requested.
Repaired bytes were validated locally and are not externally re-reviewed PASS.

`[V]` Adversarial checks specifically address: (1) bad UUID rejection masking every restore schedule;
(2) implicit rowid and default-off recursive triggers bypassing history protection; (3) raw CHECK rejection
being overstated as an explicit identity-guard proof; (4) restore/replay rewriting creator attribution or
rounding >2^53 values; and (5) temporary layout failures being misreported as repository regressions.
The evidence separates each claim and its limits rather than relying on a combined green count.

## Preservation and next boundary

`[V]` Branch `feat/assistant-ui-agent-messaging`; HEAD `0d6c56d9bf17a468300880ee98086d32f1b72a3d`;
tree `75b2511b64465a867b94f29af500c57d0ca193a2`; parent `96c58ca27f76a09da3f522cdd62cf1cf167eb092`.
Local origin feature ref equals HEAD; no fetch or remote-freshness claim. No commit, staging, reset or clean.
Index remains `405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`.
Runtime aggregate is `5c8107abeea614b1c0e5dc7572f91aaebb7c5ae277d20dd0f1b1319557807d36`, 261 files,
sorted repository-relative path + NUL + raw bytes excluding node_modules/dist. Exactly four paths changed;
no runtime additions/deletions. Initial dirty/untracked inventory and 261 hashes are preserved in
`stage-03-restore-retention-baseline-20260910.json`, SHA
`e99e28c040df7e6c54fe7a111a2d5c4383c680b51b3bbbc7e3c52df328d93754`.

`[U]` Stage 4 must consume these frozen outputs and finish its complete physical-parent annex. Before
Stage-6 publisher credit, separately close current-C/ACTIVE, the three named binding publication/pointer
guards and model-profile selector immutability. Creator epoch equality remains writer-owned, not a new
schema equality constraint. Stage 9 owns real restore filesystem/retry behavior. No compatibility, alias,
migration, fallback, fixture parent, second opener, partial publisher or Stage-8/9 behavior was added.
Stages 4–16 are not complete. Continue the same roadmap under Decisions #57–#63 without another digest reply.
