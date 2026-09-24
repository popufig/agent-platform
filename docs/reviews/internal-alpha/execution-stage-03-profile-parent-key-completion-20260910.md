# Stage-3 sandbox-profile parent-key correction — completion receipt

**Date:** 2026-09-10
**Status:** [V] BOUNDED PREDECESSOR CORRECTION COMPLETE / [U] STAGE-4 ANNEX AND LATER STAGES

## Authority and exact completed capability

[V] Decisions #62/#64 authorize this ordinary correction to the already normative triple profile key,
with exact literal review, tests-first RED/GREEN and predecessor supersession. No new Boss digest reply
is required. Fresh P installation now supports the required id/digest/base-image FK interface without
changing canonical bytes, public API, singleton selector, retained guards or the table's columns/form.
The production difference is exactly one 74-byte UNIQUE line. No migration or alternate owner exists.

[V] Final packet `docs/research/stage-03-profile-parent-key-literal-packet-20260910.md`, SHA
`6d04854a64d5b6ec86215fd593834a5b7ca58204e8de8e61b92760ce19f3161f` (1,468 LF / 78,033 bytes),
contains 49 frozen inputs and three complete existing-file replacements:

| Runtime-relative path | Applied SHA-256 | LF / bytes |
|---|---|---:|
| src/platform/sandbox-profile-v1.ts | 7c124cfabcc1ebc46dfb54e824cdb3f52115b4c42cd4efa0acacf89ea728293e | 593 / 26,270 |
| src/platform/final-v12-p-parent-schema.test.ts | fb6546546d7333fe36b962f4c46c17caef679b0c923ec65e010c12291bd9b65e | 217 / 14,504 |
| src/platform/sandbox-profile-v1.test.ts | e136693e1b6910c2b756db98237edb22604f99e0d771392aae7f512b3bd15a86 | 436 / 17,285 |

[V] The packet manifest preserves exact old hashes. The first test replaces miniature parents with whole
R/P/A owners, retains both Node P installers, asserts six P triggers and the complete combined explicit
object-name inventory, and verifies both engines' BINARY candidate keys/autoindex mapping. The second
test mechanically changes old removed API/error spellings to current ones, preserving all goldens/cases.
No package, tsconfig, runtime path addition/deletion or other production source changed.

## Actual repository tests-first RED and GREEN

[V] Both test postimages were applied while P was still
`b1ff483f68a65c159d5ffe19bb3e153a1d03fee69c0645de56c16890fe4f2d1a`. The actual repository command
`npm exec --yes --package=node@24.15.0 -- node --import tsx --test src/platform/final-v12-p-parent-schema.test.ts`
ran 19 tests: ten intended failures, nine retained controls, zero skip/todo, exit 1. Each driver showed
missing third autoindex, private child INSERT FK mismatch, and unresolved triple ON CONFLICT target.
Rollback/retry and file-reopen schedules failed at that same missing-key prerequisite, not separate
independent mechanisms. No loader/typecheck failure was credited as key RED.

[V] RED receipt `stage-03-profile-parent-key-formal-red-20260910.json`, SHA
`d013abf95dc015476a82f5bb75de531c49a3e80080725ee1e163fddf74d79ca2`, pins preimage, exact tests,
command and log. Only after it was recorded was the sole UNIQUE line applied.

[V] Actual Node v24.15.0, node:sqlite 3.51.3 and better-sqlite3 3.53.4 were queried directly. All passing
groups have zero fail/skip/todo. Commands run from skeleton/runtime with pinned Node prefix:

| Gate | Actual result |
|---|---|
| stage-03-material, including both native profile contracts | 103/103, exit 0 |
| fresh-v12-schema-root, including restored complete canonical tests | 43/43, exit 0 |
| registry-admin-policy-v12-stage-1 | 29/29, exit 0 |
| configuration/assets/aggregate-reopen tests | 24/24, exit 0 |
| registry-admin-policy-v12-publication-contribution | 16/16, exit 0 |
| platform-registry | 94/94, exit 0 |
| sqlite-publication-foundation | 68/68, exit 0 |
| configuration-C and operations cross-guards | 64/64, exit 0 |
| scope-command and rotate/recovery adjacent tests | 80/80, exit 0 |
| npm run typecheck | both projects, exit 0 |
| restored canonical test standalone strict/noUncheckedIndexedAccess typecheck | exit 0 |
| stage-04-material | diagnostic 11/13, exit 1, no Stage-4 completion credit |
| literal/predecessor-substitution verifier and git diff --check | pass |

[V] Complete commands, exit codes and log hashes are in
`stage-03-profile-parent-key-implementation-evidence-20260910.json`, SHA
`f8f82bc5e3d80ecf15f54686a26faa172c96a1427469ac8028265ce238b5c2ba`.
The Stage-4 first stale pin is now exactly P_PROFILE_CODEC (old b1ff... versus new 7c12...); A/B1
staleness is masked, not repaired. The independent B3 Node null-prototype comparison remains red.
No diagnostic manifest/source was modified. Its complete regeneration stays in the Stage-4 annex.

## Single external review and adversarial closure

[V] Exactly one high read-only Opus review: preserved input
`cb7aff75345ea41ae2dce66e39ba9a8cefc4d4d651d02127ae58fa2ee2cb6f2c`, session
`01369ec6-195f-4a55-b3b2-7e2537c1aa6e`, result `f6ec77c3-f704-4662-af35-dcfeec7be849`,
NOT PASS P0:0/P1:2/P2:4/P3:6. All twelve dispositions are in
`stage-03-profile-parent-key-review-20260910.md`, SHA
`d5ff50c6681b27f0dae718f4226d0e0a563956b38d488b52281bfa3ba7ee2dc2`.
Raw output, original input and transport metadata are preserved. The unavailable Write attempt failed;
automatic auxiliary Haiku usage is disclosed. No second substantive review/Fable was requested.
Locally repaired bytes, including the third mechanical test postimage, are not externally reviewed PASS.

[V] Adversarial checks addressed five likely failure points: incomplete fixture-parent evidence; silently
dropped installer coverage; old API loader failures masking canonical checks; REPLACE/NULL/recursion
evidence overclaims; and a new P pin hiding old A drift. A one-defect installer-loop removal in isolation
failed precisely at the six-trigger inventory, proving restored coverage sensitivity. Retention tests
preempt every tested REPLACE form before conflict resolution; recursion OFF remains unsupported-mode
negative control. No raw DDL, full lifecycle or cryptographic SQL-row guarantee is inferred.

## Preservation and next dependency boundary

[V] Branch feat/assistant-ui-agent-messaging; HEAD 0d6c56d9bf17a468300880ee98086d32f1b72a3d,
tree 75b2511b64465a867b94f29af500c57d0ca193a2, parent 96c58ca27f76a09da3f522cdd62cf1cf167eb092.
Index remains 405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b. No commit,
staging, reset, clean or unrelated-file overwrite. Baseline
`stage-03-profile-parent-key-baseline-20260910.json` retains the dirty inventory and all 261 runtime hashes.
Runtime aggregate (sorted repository-relative path + NUL + raw bytes, excluding node_modules/dist) changes
from 5c8107abeea614b1c0e5dc7572f91aaebb7c5ae277d20dd0f1b1319557807d36 to
4b4dd72cd9084d17d414d6d88c6ca78bac79bbb5f7ce037fffcd43ee559ee939, still 261 files, exactly the three
listed replacements and no additions/deletions.

[V] `node docs/research/.verify-stage-03-profile-parent-key.mjs --postimages` verifies all 49 current inputs,
three literal/live postimages, the exact one-line source delta, all 27 unchanged inputs from the historical
restore packet and all four unchanged A postimages. Its sole P input is explicitly superseded by #64.
Do not run the old all-input verifier and mislabel its expected old-P failure as PASS. Historical packets,
receipts and handoffs remain byte-identical.

[U] Continue Stage 4 with the new frozen P and existing A generation only after this receipt, live-plan
updates and next handoff. Re-run the full isolated route/lifecycle inventory to close the two P key gaps,
then finish startup/workspace/retirement/cross-guard owners, complete physical annex and layout/real-parent
evidence. Its single annex review remains unused. Current-C/ACTIVE, binding publication/current-pointer
guards and model selector immutability remain Stage-6 prerequisites; Stage 9 owns operational restore/
lifecycle behavior. Stages 4–16 remain incomplete; the same roadmap goal continues without a routine stop.
