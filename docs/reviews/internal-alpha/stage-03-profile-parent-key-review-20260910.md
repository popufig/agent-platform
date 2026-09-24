# Stage-3 profile parent-key correction — single review and local dispositions

**Status:** [V] SINGLE REVIEW TERMINAL / LOCAL REPAIRS VERIFIED / [U] FORMAL IMPLEMENTATION GATES

[V] The single high `claude-opus-5` review consumed immutable input
`cb7aff75345ea41ae2dce66e39ba9a8cefc4d4d651d02127ae58fa2ee2cb6f2c` (967 LF / 55,421 bytes),
session `01369ec6-195f-4a55-b3b2-7e2537c1aa6e`, result `f6ec77c3-f704-4662-af35-dcfeec7be849`.
Terminal result: NOT PASS P0:0/P1:2/P2:4/P3:6, both full postimages read, no new material fork.
The reviewed-input, raw-review and review-transport siblings preserve exact input, original output and
terminal metadata. No repaired-byte external PASS is claimed and no second substantive review is run.

[V] Native Claude CLI 2.1.236 used safe mode, plan permission mode, Read/Grep/Glob only, empty strict MCP,
disabled slash commands and stream-json. Its attempted Write was unavailable and rejected; no review file
was written by that tool. `permission_denials=[]` alone is not used to deny that explicit tool error.
The CLI reported Opus usage plus an automatic auxiliary `claude-haiku-4-5-20251001` call (1,524 input /
20 output tokens), not a requested second substantive review. Raw transport discloses both, despite the
review text's narrower claim that no second model was used.

## All twelve dispositions

| Finding | Verified disposition |
|---|---|
| P1-1 stale canonical test API | [V] Reproduced on actual repository: fresh-v12-schema-root 31 pass / one loader failure. Rather than leave a mandatory gate as a diagnostic indefinitely, the final packet explicitly adds a third complete existing-file test postimage. It mechanically renames only the two calls/imports and current error-path strings, preserving all cases/goldens. No production compatibility export. Isolated 43/43 and standalone strict/noUncheckedIndexedAccess typecheck pass. This post-review ordinary consumer repair is local, not externally reviewed; the two-file review input remains immutable. |
| P1-2 lost installer coverage | [V] Complete real-parent setup now calls both existing Node-typed P installers on Node and constants on Better without a cast. Both verify exactly six P triggers. The canonical preimage case is retained; the miniature-parent case is replaced, not silently removed. Removing the sandbox installer loop in isolation makes the exact metadata test fail at the missing three-trigger list; the real loop is restored before final freeze. |
| P2-1 real-child RED overclaim | [V] Formal sequence now names the private three-column child interface probe's INSERT preparation. Full lifecycle integration remains Stage 4. |
| P2-2 conflict attribution | [V] Prose now states all tested REPLACE forms are preempted by the singleton BEFORE guard, not separate observed conflict-resolution mechanisms. |
| P2-3 masking stale A pins | [V] Packet predicts first diagnostic mismatch moves from A_BINDING_SCHEMA to P_PROFILE. The old A/B1 drift is masked, not fixed. Formal result must be recorded, not inferred. |
| P2-4 manifest input unpinned | [V] Both manifest source and test are additional frozen read-only inputs. The review's claimed original input count 46 is an off-by-one: the literal verifier measures 47 original rows; final has 49. |
| P3-1 recursion OFF | [V] Test comment and packet explicitly label OFF unsupported-mode negative control; supported operation still requires ON. |
| P3-2 rollback error | [R] BEGIN was outside the try, so the stated BEGIN-failure counterexample does not reach the catch. [V] Nonetheless cleanup now catches only a secondary ROLLBACK error and rethrows the original setup error, also covering automatic-abort conditions. No runtime transaction mechanism changed. |
| P3-3 NULL attribution | [V] Packet expressly limits the NOT NULL case to the private probe declaration; no parent-key or real lifecycle MATCH SIMPLE closure credit. |
| P3-4 named discovery child | [V] Packet separates two inventory-derived key edges from the one FAILED-recovery child actually named by native EXPLAIN errors. |
| P3-5 autoindex mapping | [V] Both native tests pin names _1/_2/_3 and exact columns per ordinal; prior mappings remain and the triple key is appended. |
| P3-6 R cardinality | [V] Setup now asserts the complete combined R/P/A explicit-name inventory as well as every raw R SQL string. R's standalone cardinal assertion is not misused with foreign P/A objects. |

## Verification boundary

[V] Locally repaired full Stage-3 material is 103/103, both project typechecks pass, corrected canonical
aggregate is 43/43 and its standalone matching strict compiler options pass. Repository runtime remains
unmodified while these isolated tests execute. The installer sensitivity mutation is a private preparation
fault, not a source supersession or production postimage; its restored source still differs from old P
by exactly the single required UNIQUE line.

[U] Final packet verification, formal tests-first RED, exact source GREEN, all affected regressions,
explicit predecessor supersession and receipt/plans/handoff still precede descendant credit. Stage-6
current-C/publication/selector and Stage-9 workflow limits are unchanged. A single bounded correction
does not complete Stage 4 or the Stages 1–16 goal.
