# Stage 3 C-projection correction — sole review and preparation receipt

**Date:** 2026-09-10
**Status:** `[V] ONE REVIEW COMPLETE / ORDINARY REPAIRS VERIFIED; [A] FINAL WHOLE-SHA APPLICATION GATE.`

## Outcome and authority

`[V]` This is a preparation/review receipt, **not** an implementation completion receipt. Boss authorized
the bounded predecessor-correction preparation by “continue”. No final application acceptance, Decision #61,
formal implementation RED/GREEN, corrected predecessor completion, Stage-4 completion or Stage-5 handoff is
claimed. Decisions #57–#60 and the already accepted supplemental scope remain unchanged.

`[V]` Final [complete four-path packet](../../research/stage-03-c-projection-correction-literal-packet-20260910.md):
SHA-256 `c69b5c3be6cea01d330a62387489fa817a4546f6b41d2662efc953bddc5ebc37`,
**1,587 LF / 112,481 bytes**. It replaces only the two A-local source files and their two existing test files.
The verifier checks all 22 frozen input pins, four preimages and four complete literal postimage hashes/
lengths. Repaired bytes were locally verified; they were **not externally re-reviewed** and are not an
external zero-finding PASS.

`[V]` Immutable [reviewed input](stage-03-c-projection-correction-reviewed-input-20260910.md):
`aaa8551ff2e7759530a0b2c3e9913a4ad5d52e9c4aedef151835aa7bbe1e840b`,
1,713 LF / 119,250 bytes; nine initial paths. [Raw review](stage-03-c-projection-correction-raw-review-20260910.md):
`bbada6ecd9a4524cf9dd07101af85b4bb1453bbd9015fcb91545400cb9636b9b`, 163 LF / 21,955 bytes.
Original reviewer language is retained verbatim for audit; this receipt supplies English dispositions.

## Exact review execution and model usage

`[V]` The acpx skill's isolated/read-only, traceable review workflow was followed through the previously
established native-CLI fallback for the exact requested model. Claude CLI 2.1.236 accepted this invocation
from the repository root; no second review or Fable pass was requested:

```sh
claude -p --model claude-opus-5 --effort high --safe-mode --permission-mode plan \
  --tools 'Read,Grep,Glob' --allowedTools 'Read,Grep,Glob' \
  --strict-mcp-config --mcp-config '{"mcpServers":{}}' \
  --disable-slash-commands --output-format stream-json --verbose \
  < docs/research/.stage-03-c-correction-review-prompt.md \
  > /tmp/agent-platform-stage3-c-correction-20260910/opus-review.jsonl \
  2> /tmp/agent-platform-stage3-c-correction-20260910/opus-review.stderr
```

`[V]` Process exit 0, result success/end_turn, 62 turns, 1,203,860 ms wall and 1,203,576 ms API duration.
Session `01e5d0ff-60dc-4f68-b5f4-ebd066c95e3c`; review message
`a7213f3b-ca30-402d-9c51-2dc8af415727`; result `f78e0d53-ae8e-4ddf-a8f4-31fead17ad44`.
Observed tools were exactly Read/Grep/Glob, no permission denials; stderr was empty. The reviewer stated
it read all 1,713 packet lines and all nine complete postimages. It did not execute hashes/tests; those
are local verification below. Full trace SHA:
`12afe18eca059587be66a3e5821ced7e0abe347db0c8a0543c5445436dc2d3cf`.

`[V]` Durable [transport result](stage-03-c-projection-correction-review-transport-20260910.json),
SHA `3e84630bf9386b1e600753169a8b55973ab5d893cb9c0d4113f8d8ffd6e98e0f`, preserves metadata
excluding the separately retained result text. Canonical substantive model `claude-opus-5`: 114 input,
84,947 output (66,369 thinking), 254,347 cache-created and 9,584,997 cache-read tokens; cost $9.4602135.
The CLI also reports auxiliary `claude-haiku-4-5-20251001` (canonical `claude-haiku-4-5`), 1,485 input /
17 output tokens, $0.00157; its internal purpose is not established. Total $9.461783500000001. Thus the
raw review's “no second model” cannot mean every internal call was Opus. There was one requested
substantive reviewer, not two independent model reviews.

## All 16 findings and dispositions

`[V]` Original verdict NOT PASS: **P0 1 / P1 3 / P2 3 / P3 9**. Locations below refer to immutable
reviewed-input lines unless an explicit repository path is named. “Retained” is a disclosure/gate
disposition, not a claim the underlying runtime defect is fixed.

| Finding | Original location | Exact disposition / verification |
|---|---|---|
| P0-1 source inventory | Packet 164–174; Stage-1 surface test 171–231 | Removed three new paths and all package/tsconfig edits from the candidate; merged one fixture plus controls into existing authority test. Schema test has no shared-fixture dependency. No duplicate setup or cross-test import. Stage-1 29/29 with unchanged 242/77/165 inventory. Broader 11-path Stage-1 supersession is unnecessary. |
| P1-1 stale Stage-4 pins | Manifest 64–67,101–102; manifest test 37 | Retained Stage-4 files; name all four affected A slots and expected diagnostic RED. Regeneration/file-repair mapping belongs to the authorized complete Stage-4 annex. Baseline and independent four-slot scan below; no silent hash patch. |
| P1-2 ACTIVE/current C | Packet 384–419; route spec 3854–3856,3881–3882 | Explicit retained A-local gap. Separately confirmed predecessor closure required before Stage-6 publisher/product credit; Stage-9 lifecycle preserves it. INACTIVE example is invalid under frozen R ACTIVE-only CHECKs; non-current sealed-C existence remains a valid gap. Normative requirement is not relaxed. |
| P1-3 FK off | Packet 292–308,384–390 | Private read-only PRAGMA check on every operation before BEGIN. FK-off publish/read fail with UNAVAILABLE and zero DML; no connection configuration. Both-driver disable/re-enable/disable controls pass. Better default-OFF claim refuted by measured version defaults below. |
| P2-1 parent readback | Packet 414–419 | Call existing readStored after parent INSERT and before pointer CAS. Both-driver corrupted parent payload injection yields exact mismatch, rollback, zero rows/unchanged pointer+epoch, then successful retry. |
| P2-2 pointer mechanism drift | Packet 416; route spec 3894–3896 | Explicit pre-existing application UPDATE vs required AFTER INSERT trigger drift. Do not alter spec or trigger design here. Separately confirmed A-local correction must close before Stage-6 publisher integration. |
| P2-3 retained-history gaps | Packet 224–256; Decision #45 | Explicit restore PK/expected-epoch UNIQUE and singleton PK/no-delete gaps. A-local retained-history correction, separately confirmed, is prerequisite to full Stage-4 B1 restore and Stage-6 publication credit. No new triggers/object-count changes here. |
| P3-1 unused imports/constants | Packet 713,879–914 | Remove unused constants, canonical asset imports and unused error-code type. Merged test now legitimately uses test and EMPTY; retain used values. Both typechecks pass. |
| P3-2 dead fixture options | Packet 1453–1462 | Remove eight unused options and conditional branches. Fixed real-R test harness only; no new fixture DDL. Material 44/44. |
| P3-3 weak parent fault | Packet 640 | Assert UNAVAILABLE and exact field mismatch; malformed envelope alone expects exact closed read error. Both-driver field mutation matrix passes. |
| P3-4 ordinal source | Packet 412 | INSERT uses entries() index for member_ordinal, retaining codec slot-order invariant and exact projection assertions. |
| P3-5 pointer/epoch assertions | Former authority test 34–35 | Explicit four-field singleton comparison against returned active triple and publicationEpoch+1 on real nonempty publication, both drivers. |
| P3-6 empty FK label | Packet 489 | Label schema-only FK check; committed two-member controls independently prove relational integration. |
| P3-7 spec pin | Input table 136–159 | Pin route-turn-authority.md at a2e575e73ea3e5b3fca65f4c917d4e15ff0e573390d0973abf93b28552f363c4; cite 472–473. Verifier checks bytes and length. No spec edit. |
| P3-8 fixture provenance | Packet 873–1583 | Source test SHA 5117fdc5fd14e6dd442b30a1d2ef30f71c4a77ab7898c553687ddec78f3fd2a1 pinned in packet/inline comment/this receipt, checked by input verifier. Stage-2 source unchanged. |
| P3-9 object completeness | Packet 479–484 | Compare complete sqlite_schema SQL inventory before/after; pre-existing objects unchanged and exactly declared 16 new objects, both drivers. |

## Isolated verification and reproducibility

`[V]` Final `compact/` contains all 242 source TS/TSX paths, original package and both original tsconfigs;
only four existing paths differ from repository bytes. It is a 255-file test subset of the 261-file runtime:
omitted unchanged infrastructure is .node-version, .npmrc, package-lock.json and the three scripts under
scripts/. No omission is a proposed deletion. node_modules is a symlink to the repository's installed
dependencies; this is not a new clean dependency installation. Node v24.15.0, node:sqlite SQLite 3.51.3,
better-sqlite3 13.0.3 / SQLite 3.53.4. Both fresh connections measured foreign_keys=1; tests explicitly
toggle it off and reject that state on every call.

`[V]` Commands below use `npm exec --yes --package=node@24.15.0 --` from compact/ unless otherwise
noted. Every passing test group has zero failures/skips/todos. Typecheck invokes both projects.
The retained review input is in runtime/; it is not the final candidate. The red/ copy contains old
production owners and exact final two test files; leftover unused initial test-support files there are
not included by the explicit RED command and confer no source-inventory credit.

| Gate / exact command after Node prefix | Result |
|---|---:|
| npm run stage-03-material | 44/44 |
| npm run typecheck | Both projects PASS |
| npm run registry-admin-policy-v12-stage-1 | 29/29 |
| node --import tsx --test src/platform/registry-agent-configuration-v12-operations.test.ts src/platform/registry-agent-assets-v12-operations.test.ts src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts src/platform/registry-admin-policy-v12-publication-contribution.test.ts | 40/40 = 24 operations/assets/reopen + 16 publication contribution |
| npm run platform-registry | 94/94 |
| npm run sqlite-publication-foundation | 68/68 |
| node --import tsx --test src/platform/registry-configuration-c-v12-schema.test.ts src/platform/registry-configuration-c-v12-schema-cross-driver.test.ts src/platform/registry-operations-cross-guards-v12-schema.test.ts | 64/64 |
| node --import tsx --test src/scope-command-authority-schema-v12.test.ts src/rotate-authority-schema-v12.test.ts | 80/80, including scope-claim recovery controls |
| Packet's explicit intended-RED command, red/ cwd | 10 expected failures, 0 pass/skip/todo |
| npm run stage-04-material, unchanged repository runtime cwd | 11/13; two pre-existing diagnostic failures, NOT Stage-4 credit |

`[V]` The ten RED failures are two independent guard-declaration mismatches, two 64-vs-71 schema
assertions, two FK-disabled missing expected exceptions, two unsupported-envelope missing expected
exceptions, and two real nonempty publication FK failures (Node errcode 787; Better
SQLITE_CONSTRAINT_FOREIGNKEY). Old schema SHA 655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f
and writer SHA 5b04de0d7acb4e03082be8c890d7711bac5b910028349a5bc47c8b2884cf6bb2 were reverified.
Early root-cwd loader failure, unsupported assertion overload and rejected scratch-file patch attempts
were corrected locally and receive no intended-RED or implementation credit.

`[V]` The unchanged Stage-4 manifest test first fails B1_GENESIS_REOPEN at line 37 (stored
e9202b6fce38c774e1639b719c8e41a359700f1d6b0459078f2b25e14eab41de).
The Node B3 test fails deep equality at session-transcript-action-v12.test.ts:128 because node:sqlite rows
have null prototypes. Neither is fixed here. Independent candidate hash scan proves all four A positions
will be stale: A_BINDING_SCHEMA must no longer use 655c1f75…; A_DATABASE_PORT/A_FILE_PORT/A_REPAIR_PORT
currently all map to the writer 5b04de0d…. Final candidate hashes are schema
fb2dcb9c2d78e0af95b0f125f7a0aa68af4712e40c26623601e221204b5d58f3 and writer
52497eab1646e2de6b5e5063b8ed079e499bb04e8e36db001042c7e271693c6a.
The runner did not reach all four slots; this scan is not represented as four separate test failures.
The file/repair path mapping defect is already Decision-#59 territory.

`[V]` Raw test logs remain under /tmp/agent-platform-stage3-c-correction-20260910/; exact measured
identities below preserve which run is claimed. They are ephemeral diagnostics, not required runtime inputs.

| Log | SHA-256 |
|---|---|
| final-material.log | 8768f30f3bab25798bce1439f3a4fd8a512931bcf2ebb1cd39596e6913cfcf33 |
| final-typecheck.log | 8dcf5f8db4c184ebde778588c827f399a2cbbdaf623bd06c3aec6cdd0d84c50c |
| final-stage1.log | 04db0dcd7999e2653522470e646ebd88af0aaf5fbbe81d255abf0d9676a5464a |
| final-stage2.log | 3c0157863e4520a1df8ddce8463e15eb00542d4cae33c59e4e25bbaabb262ee0 |
| final-platform.log | 86e96fab9b3b18dcb04c7b58c0b12b6f0bee775451071a4b4f75a15a2f0d9b38 |
| final-foundation.log | 03fc5e08afe11b49365494457dae0f1d9f4c19d3824fa4f6a8a858adab0f18cd |
| final-c-cross.log | f0f229226e411311622cb13daaec3b5f59ff5b0e911e88e7efa79e1a8a3ab273 |
| final-adjacent.log | 10839d082939dc8274320eb0fe6a0635024e05017abe635f915d1e137a007c02 |
| final-red.log | cba517062eac759e76addbaa234317560a221f11675d25159a2fd3c1e9e52cf9 |
| final-stage4-baseline.log | 272dd698c849b6e937b26f9a3e4a91a843b5648727a6cfb0cd2c74ae89882ae8 |

## Adversarial final audit and preserved state

`[V]` Five likely failure points were attacked: (1) fake-parent evidence via complete unchanged R/P and
committed two-member controls; (2) disabled FK/partial writes via per-call checks, fault injection and
rollback/epoch assertions; (3) one-way comparison via every raw field and parent readback; (4) sealed-history
replacement via all three member UNIQUE domains and late-birth rejection; (5) hidden predecessor/regression
scope via unchanged Stage-1 inventory, all affected reruns and named unclosed normative gaps. The latter
are retained gates, not falsely certified. No runtime path was edited in the repository.

`[V]` Branch feat/assistant-ui-agent-messaging; HEAD 0d6c56d9bf17a468300880ee98086d32f1b72a3d.
Index SHA 405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b; no staged diff.
261-file runtime aggregate (sorted repository-relative path + NUL + raw bytes, excluding node_modules/dist)
b6c05d49f1ea6a9688c6e06ec0440090f6f011c3934961d995435386def712d5. Existing dirty/untracked work is preserved.
No reset, clean, stage or commit. Historical Stage-3 receipt ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6
and handoff 246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d remain byte-identical.
The product goal was reread on 2026-09-10 and still reports blocked; no resumption is claimed.
`[V]` Final `git diff --check` and LF/final-newline/trailing-whitespace checks on all new correction
artifacts pass. Final packet/input/preimage verification and runtime/index digests above were reproduced
after updating all three live plans and the Stage-4 checkpoint.

## Next retained input

`[A]` Boss must confirm the final packet SHA above to authorize Decision #61 and exact tests-first intended
RED / two-source fresh-only GREEN. Do not rerun an external correction review. After authorized application,
close all applicable gates, write its exact implementation completion receipt and corrected Stage-3-to-4
handoff, update every live plan, then continue Stage-4 preparation from frozen outputs. Its own complete-annex
review and later whole-SHA application gate remain separate and unused.
