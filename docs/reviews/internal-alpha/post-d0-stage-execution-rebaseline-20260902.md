# Post-D0 execution-stage rebaseline review

- **Date:** 2026-09-02
- **Scope:** canonical Stage 0–15 plan, updated implementation inventory, updated remaining-plan handoff,
  Stage 0→1 transition handoff and exact dirty-state inventory
- **Method:** mechanical identity/diff checks plus read-only Claude Opus 5/high and independent Fable 5/high
- **Status:** `[V] FINAL OPUS/FABLE REVIEW PASS`
- **Implementation HEAD:** `96c58ca27f76a09da3f522cdd62cf1cf167eb092` (local only; not pushed)

## 1. Initial target identities

| File | Initial SHA-256 | LF / bytes |
|---|---|---:|
| `docs/implementation-stage-execution-plan.md` | `23ecc959545948fad3535d190565a8c111925816ec4533a82dd3c83c79604f05` | 401 / 19,963 |
| `docs/remaining-implementation-plan.md` | `21f944b02da911d19b1d263a29f440b01c1a447f24e89568c1806b805f0e978c` | 601 / 47,507 |
| `docs/remaining-plan-handoff.md` | `2025df81932978cd743793739ab7f8015d55c560215141c0a9de5869b5194ffd` | 944 / 73,225 |
| `docs/handoffs/stage-00-to-stage-01-20260902.md` | `995dab8505a490c594fd89f8488ce405e540e631c22fd285bab56f2db442a45d` | 130 / 7,233 |

All four initial identities were mechanically reproduced before the first external review. `git diff --check`
passed and the index was empty.

## 2. Initial Opus 5 / high review

- **CLI:** Claude Code 2.1.236
- **Canonical model / effort:** `claude-opus-5` / `high`
- **Permission mode:** `plan`; read-only `Read,Bash,Glob,Grep`; no permission denials
- **Session:** `2af02bd4-1255-4370-a3f0-ad43bc3b4732`
- **Result:** `3d35c900-5942-4cb3-9578-b9205d40dd2a`
- **Verdict:** `STAGE_REBASELINE_OPUS — P0:0 P1:3 P2:11 P3:5 — NOT PASS`

The reproduced findings were:

1. P1 — Stage 4 omitted the accepted Package-B independent review/whole-SHA stop.
2. P1 — Stage 5–11 prerequisites omitted retained Boss gates and placed Stage-5 root-secret/group inputs
   downstream in Stage 6.
3. P1 — the transition handoff lacked exact dirty/untracked paths and current-plan identities.
4. P2 — execution Stage 4 and historical “Stage 04” occupied an ambiguous namespace.
5. P2 — irrecoverable pre-rebaseline working-tree preimages were presented without `[U]` qualification.
6. P2 — OP-01/OP-04 had no owning current Stage after their accepted deferral.
7. P2 — Stage 6 could be read as deleting the separately invoked #55 non-product harness.
8. P2 — Stage 7 lost the owner-substrate-before-Turn order and parallel-execution rejection boundary.
9. P2 — handoff verification counts mixed the #55 and Stage-0 evidence checkpoints.
10. P2 — a Stage-internal Boss stop had no checkpoint/new-conversation protocol.
11. P2 — the transition handoff required a not-yet-existing rebaseline review record.
12. P2 — the historical evidence table used bare 0–9 labels despite claiming L0–L9.
13. P2 — Stage 1's B2 “parent/interface” wording could authorize a Stage-4 parent early.
14. P2 — four accepted exit invariants were stranded in superseded legacy text.
15. P3 — Stage 0 exit named only a receipt; the secondary dependency sketch lacked an explicit non-authority
    label; `/goal` current-service exception lacked an exact preservation rule; Stage 1 did not cite D0 §8's
    twelve RED lower bounds; and Stage 11 did not explicitly require a fresh Postgres publication cut.

## 3. Corrections applied

The successor target:

- restores the Package-B review/whole-SHA gate and maps accepted umbrella step 6 to Stage 4 OP-01/OP-04
  recomputation;
- copies retained Boss prerequisites into Stages 5–11 and repairs root-secret/group ordering;
- reserves “Stage N” for execution and calls the historical delivery gate “milestone slice 4”;
- narrows Stage 1 to the B2 physical interface and explicitly excludes B parents;
- restores Stage-7 substrate-first order, structural parallel rejection and M2 zero-DML;
- preserves the #55 harness only as a separately invoked non-product harness;
- restores Workspace expiry, backup/GC, Firecracker receipt and fresh Postgres publication exit invariants;
- adds in-Stage checkpoint handoffs for asynchronous whole-SHA stops;
- distinguishes #55 versus Stage-0 test-count checkpoints; and
- records exact worktree paths plus current plan identities in the transition handoff/inventory.

## 4. Final exact target and verdicts

The first correction re-review used Opus session `c98c4589-4217-49fe-aee2-202874660f51`, result
`93740798-be6c-4140-9980-5fe1762132f1`, and returned
`STAGE_REBASELINE_OPUS_CORRECTED — P0:0 P1:0 P2:6 P3:6 — NOT PASS`. It found partial-replacement drift in
legacy labels/counts, an unanchored inventory self-hash, a missing deployment-input phrase and smaller
numbering/gate-wording issues. Its twelve findings are retained exactly by topic:

1. P2 — inventory self-integrity had no external SHA anchor.
2. P2 — current HEAD/worktree script/source counts were stale 770cc66 measurements.
3. P2 — three legacy prose references used current `Stage N` names instead of L labels.
4. P2 — the historical progress table still used `Stage` plus bare 0–9 rows.
5. P2 — one handoff state retained the ambiguous historical `Stage 03/04` spelling.
6. P2 — Decision-#55 159/94 counts were still called current in two summary locations.
7. P3 — two mechanical replacements produced duplicate “milestone”/“historical” words.
8. P3 — the Stage-1 ordered list skipped 7 and its bootstrap placed “and” before two remaining items.
9. P3 — Stage 5 omitted deployment organization/application inputs from its prerequisite wording.
10. P3 — the milestone-slice naming translation was written too broadly instead of scoped to post-D0
    execution documents.
11. P3 — Stages 3/4/7 did not restate the P-parent and Navigation retained Boss gates.
12. P3 — a legacy Gate-2 sentence still allowed a “Boss-accepted fallback” despite the exact no-fallback Node
    decision.

All twelve reproduced findings were corrected before the next review.

The next full review used Opus session `80fd7a7a-5abf-4d7f-90dc-11724d1c810c`, result
`2ebb446a-37fc-4f0f-b390-be4058fcddcb`, and returned
`STAGE_REBASELINE_OPUS_FINAL — P0:0 P1:0 P2:2 P3:4 — NOT PASS`. It found remaining unbound “current” claims
for the three Web gates and these six exact findings:

1. P2 — Web/preview counts still had unbound “current” claims outside §10.1.
2. P2 — `turn-authority` 2/64 was simultaneously current/fail-closed and dated/non-qualifying.
3. P3 — the transition handoff retained an ambiguous two-digit `Stage 01` spelling.
4. P3 — legacy L0/L1 prose still used current execution `Stage 0/1` names.
5. P3 — the second-round finding list was summarized rather than preserved item-by-item.
6. P3 — Stage 11 omitted the O7 production-memory carry-forward gate.

The successor bound Web evidence to `770cc66`, withheld `96c58ca` credit, aligned `turn-authority` to `[U]`,
fixed the labels, preserved the findings and carried O7 into Stage 11.

The subsequent final-zero review used Opus session `aa201c39-7ad5-4d29-8876-beaf72137023`, result
`4e2ecdc6-07e6-426d-9a16-5a55fe812e1b`, and returned
`STAGE_REBASELINE_OPUS_ZERO — P0:0 P1:0 P2:2 P3:3 — NOT PASS`. Its five exact findings were:

1. P2 — one #55 summary still claimed unbound “current bytes”.
2. P2 — the transition reproduction command omitted `--untracked-files=all` and collapsed 60 paths to 59.
3. P3 — Stage 0 omitted the permanent Gate-1 `[U]` residual/risk-exception boundary.
4. P3 — this review record had not itemized the preceding six findings.
5. P3 — the checkpoint protocol covered whole-SHA stops but not other retained Boss choice/input gates.

The current successor corrects all five before the exact final review below.

The next exact-zero review used Opus session `590f0360-043b-4776-8a59-9069744dac21`, result
`84e34674-d1b2-41eb-a985-52d1a910c370`, and returned
`STAGE_REBASELINE_OPUS_EXACT_ZERO — P0:0 P1:0 P2:1 P3:1 — NOT PASS`. Its final two findings were one
unbound #55 current-byte claim in the source-map table and a Stage-definition checkpoint sentence still
narrower than the normative any-Boss-stop protocol. Both are corrected in the exact successor below.

The following pinpoint used Opus session `cd1fb2d5-d044-41e1-8df0-2c3c23faaecc`, result
`c0ddf163-48f5-42c5-b5e7-bb1dde9f6a5a`, and returned
`STAGE_REBASELINE_OPUS_FINAL_ZERO — P0:0 P1:0 P2:1 P3:1 — NOT PASS`. It found that 160/160 belongs to the
uncommitted S0-09 postimages rather than local commit `96c58ca`, and that the transition handoff did not
distinguish committed S0-08 from uncommitted S0-09. The successor now binds `96c58ca` to 159/159, the exact
S0-09 working-tree postimages to 160/160, and states both commit boundaries explicitly.

Opus session `49d9f604-ff16-423b-854d-800daf96120e`, result
`0efe8793-f2ed-48e7-8ede-1eb1aecd0dcb`, then returned
`STAGE_REBASELINE_OPUS_PASS — P0:0 P1:0 P2:0 P3:1 — PASS`. Its sole P3 asked the implementation inventory
to restate the same committed-S0-08/uncommitted-S0-09 boundary inline. That cheap clarification is applied in
the final exact target below before independent Fable review.

Independent Fable session `a2d31bd3-beba-4eda-bcf4-2cf07fa7e997`, result
`26695c4c-647a-4119-ae52-bf3fedc69121`, returned
`STAGE_REBASELINE_FABLE — P0:0 P1:0 P2:0 P3:1 — PASS`. Its sole P3 found that the handoff's primary-source
index stopped at Decision #55 although accepted Decision #56 owns Stage-0 G1/N24/O8. The cheap navigation
repair to `#37–#56` is applied in the exact successor below.

Opus pinpoint session `7f364b12-e371-4264-9d08-46824319e990`, result
`349571d0-777e-4f8c-a4e2-773522f9ca29`, then returned
`STAGE_REBASELINE_OPUS_PIN — P0:0 P1:0 P2:0 P3:1 — PASS`. It verified both cheap semantic clarifications and
found only two overlong lines in the implementation inventory.

The next exact review used Opus session `13d51fcc-6a47-4c0c-b7c9-dfcf004fd4a4`, result
`6e25c429-0085-4b91-b61d-037d5b6ab8ea`, and returned
`STAGE_REBASELINE_OPUS_FINAL_PIN — P0:0 P1:0 P2:0 P3:8 — PASS`. Its eight P3 findings were corrected: the
production promotion was split into five independently reviewable execution Stages; the completion receipt
received an exact path; the Stage-0 uncommitted qualification and transition evidence commands were made
explicit; the Gate-2 summary, blocked-goal disposition and generic Stage protocol were aligned; and narrative
line wrapping was normalized.

The successor exact review used Opus session `2fb92e27-f4d7-4182-ad2a-9ae93ddbf3e7`, result
`34d5caf3-e44a-43fb-b765-cf6b08ca65c7`, and returned
`STAGE_REBASELINE_OPUS_EXACT_FINAL — P0:0 P1:1 P2:6 P3:6 — NOT PASS`. It found the following remaining
closure problems, all corrected before the new exact target below:

1. P1 — the inventory's external anchor still pinned its predecessor SHA; this table now pins the successor.
2. P2 — one Stage-range summary still said 0–11; it now says 0–15.
3. P2 — Stage 0 lacked the newly required completion receipt; the exact receipt is now an input below.
4. P2 — `stage-XX-completion` collided with historical milestone filenames; the namespace is now
   `execution-stage-XX-completion`.
5. P2 — the planning-base short identity used a false `...685` suffix; it now uses the true `...272a` suffix.
6. P2 — the transition reproduction block omitted several Stage-0 conjuncts and expected counts; it now covers
   every named owner/publication/runtime gate and distinguishes committed 159/159 from uncommitted 160/160.
7. P2 — the bootstrap required an obsolete version of this record; the current table and chronology below
   explicitly supersede the predecessor target.
8. P3 — the cited narrative reflow, dependency-chain spelling, Stage-1 objective modality, Gate-2 summary,
   completion-receipt protocol and one-time old-goal handling were normalized.

Opus zero-final session `2ffd1da1-986f-47a3-8030-ecc70dbc5e80`, result
`5a8e4ade-9531-4a43-b000-7a9a234b9400`, then returned
`STAGE_REBASELINE_OPUS_ZERO_FINAL — P0:0 P1:0 P2:2 P3:2 — NOT PASS`. Its two remaining P2 findings were a
stale 60-path claim in the transition handoff and a composite `135b83...f0d22` abbreviation that joined the
umbrella prefix to the durable-store suffix. Both are corrected to 61 paths and `135b83...940e`. Its two P3
findings are also corrected: the reproduction block now includes the S0-08 11/11 and S0-09 7/7 commands and
expected counts, and the cited narrative wrapping is normalized.

Opus pinpoint-final session `070bb98e-3869-4f0e-bb42-dcb151ffa712`, result
`fafbf03a-4928-4563-867a-27b04e68613b`, then returned
`STAGE_REBASELINE_OPUS_PINPOINT_FINAL — P0:0 P1:0 P2:0 P3:2 — PASS`. Its two cheap P3 findings were fixed:
all `770cc66` and S0-08 abbreviations now use consistent true suffix widths, and the combined #53–#54 link is
split into two exact decision anchors.

Independent Fable session `338f898f-0e1e-4fbb-b817-eea345ef5755`, result
`5fda8d6a-0fcb-4915-950b-42de79712bf9`, returned
`STAGE_REBASELINE_FABLE_EXACT_FINAL — P0:0 P1:0 P2:0 P3:2 — PASS`. Its two cheap P3 findings were fixed:
the S0-09 short identities now use the same true eight-character prefix/six-character suffix, and the
inventory now describes the review record as the only post-capture-updated path rather than as a single
content update. The review record's terminal SHA is intentionally pinned outside itself at delivery.

Opus terminal-byte session `eca22c19-8125-44a8-a258-1a358bee62ba`, result
`6eb8033c-24e5-464a-9edf-a33c10278c99`, returned
`STAGE_REBASELINE_OPUS_TERMINAL_BYTES — P0:0 P1:0 P2:0 P3:1 — PASS`. It caught the final suffix-width
detail: the S0-09 test identity now uses the true six-character suffix `0b64c2`, and the remaining historical
inventory row now uses the same eight-character prefix/six-character suffix convention for both postimages.

| Final review input | SHA-256 | LF / bytes |
|---|---|---:|
| `docs/implementation-stage-execution-plan.md` | `678d6dad5e9e6d6678c23c57ac475027f0d9b4bb8c8398d1ab484230c81d6611` | 567 / 31,531 |
| `docs/remaining-implementation-plan.md` | `ffbfbe97bc5a12a846706910200c827746e4ddebfa94fbe3f8b6ca50eba9df4b` | 613 / 48,687 |
| `docs/remaining-plan-handoff.md` | `25070d2c0d253c11e4711c4804e1dea6773eb8ee5b85f911ee0750eed448e826` | 998 / 77,275 |
| `docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md` | `d2e1ed49711b677d1e05da852539cf5bebf8c35ec71b31c7562cbd6c91b6872a` | 84 / 5,921 |
| `docs/handoffs/stage-00-to-stage-01-20260902.md` | `dc8598a94f41ad62bcfd81bea0c72017959b49c5376bad1e19970aabacf0ee66` | 184 / 10,754 |
| `docs/handoffs/stage-00-to-stage-01-worktree-inventory-20260902.md` | `56c22178cd20ceac2b6143e24240f2f2783ce0f96b8fca28d004475692120c03` | 91 / 12,339 |

The inventory SHA above is its external self-integrity anchor. Its review-record row intentionally binds this
file's pre-result state; the review record is a result receipt and is not part of its own reviewed-input hash
set. This table supersedes every earlier target table in this chronological record.

Final Opus and independent Fable identities/verdicts are appended only after both review this one unchanged
target.

## 5. Terminal exact-byte verdict

Final Opus session `8f57fc2a-c64c-4428-b889-168f62313966`, result
`8380544c-79c2-4647-8f7f-359b2abed695`, returned
`STAGE_REBASELINE_OPUS_FINAL_EXACT — P0:0 P1:0 P2:0 P3:2 — PASS` on the exact six-file target above. Its two
P3 observations have concrete non-change dispositions:

1. `exact uniform` describes the selected S0-08 dual-driver postimage pair, not a display-width convention;
   both shortened identities resolve uniquely to their exact full bytes.
2. The transition deliberately says expected counts `include`; `node-package-root-agreement` is an explicit
   reproducible command and selected-Node prerequisite, while its local test-file count is not a Stage-0 exit
   conjunct that needs a separate summary claim.

Independent final Fable session `89926851-b75d-4afc-aa77-58cfdf21cb8a`, result
`b8ecd6b7-1310-4959-baee-261823739d4f`, returned
`STAGE_REBASELINE_FABLE_FINAL_EXACT — P0:0 P1:0 P2:0 P3:0 — PASS` on the same exact target.

**Final status:** `[V] PASS`. Both independent terminal reviews have zero P0/P1/P2. Fable is P3-zero; Opus's
two non-authority P3 observations are dispositioned above. This mutable result record remains outside its own
reviewed-input set; its terminal SHA-256 is pinned externally at delivery as required by the inventory.
