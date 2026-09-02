# Stage-order correction selection checkpoint

- **Rendered:** 2026-09-02, Asia/Shanghai
- **Branch:** `feat/assistant-ui-agent-messaging`
- **Implementation HEAD:** `96c58ca27f76a09da3f522cdd62cf1cf167eb092`
- **HEAD tree / parent:** `b3e1a1d04512693dfe3b7b9a758615244498c696` /
  `770cc66c2b52f05ca60e256e60086404b5ce5b28`
- **Remote feature ref:** `origin/feat/assistant-ui-agent-messaging` remains at
  `770cc66c2b52f05ca60e256e60086404b5ce5b28`; local HEAD is one unpushed commit ahead
- **Stage 0:** `[V] COMPLETE`
- **Corrected Stage 1:** `[U] NOT STARTED`
- **Current stop:** `[U] BOSS WHOLE-SHA CONFIRMATION REQUIRED`
- **Compatibility:** none selected or authorized

## 1. Why this checkpoint exists

The current accepted execution plan contains a real dependency cycle: its Stage 1 requires an exhaustive
ACTIVE physical manifest, F15, atomic F18 and exact PI-A-R before the A/P and B1/B2/B3 physical-owner bytes
scheduled in later Stages exist. The reviewed correction preserves Stage 0, splits R work into dependency-
complete generations and moves the joint-provider/global-classifier closure after its physical inputs.

This checkpoint does not select that correction. It carries the exact reviewed candidate to Boss's retained
whole-SHA stop and gives the next fresh conversation one unambiguous bootstrap. No production, test, package,
manifest, decision, spec or plan byte is authorized by the existence of this file.

## 2. Exact checkpoint inputs

| Item | Repository-relative path | SHA-256 | LF / bytes | Status |
|---|---|---|---:|---|
| reviewed correction packet | `docs/research/stage-order-dependency-cycle-correction-confirmation-packet-20260902.md` | `5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12` | 509 / 50,361 | `[C]` candidate; no receipt or authority |
| terminal review record | `docs/reviews/internal-alpha/stage-order-dependency-cycle-correction-20260902.md` | `e72e2d39d97fbb3234a380b754dbc0cb0cbdb65f52ae388d205ebd00ea706a75` | 128 / 8,717 | `[V]` Opus/Fable zero-finding PASS |
| accepted Stage-0 completion | `docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md` | `d2e1ed49711b677d1e05da852539cf5bebf8c35ec71b31c7562cbd6c91b6872a` | 84 / 5,921 | `[V]` complete baseline |
| historical Stage-0 -> Stage-1 handoff | `docs/handoffs/stage-00-to-stage-01-20260902.md` | `dc8598a94f41ad62bcfd81bea0c72017959b49c5376bad1e19970aabacf0ee66` | 184 / 10,754 | immutable historical objective; superseded only after confirmation |
| historical 61-path inventory | `docs/handoffs/stage-00-to-stage-01-worktree-inventory-20260902.md` | `56c22178cd20ceac2b6143e24240f2f2783ce0f96b8fca28d004475692120c03` | 91 / 12,339 | exact pre-correction dirty-state anchor |
| current execution-stage plan | `docs/implementation-stage-execution-plan.md` | `678d6dad5e9e6d6678c23c57ac475027f0d9b4bb8c8398d1ab484230c81d6611` | 567 / 31,531 | accepted Stage 0–15 plan; still authoritative until confirmation/update |
| current remaining implementation plan | `docs/remaining-implementation-plan.md` | `ffbfbe97bc5a12a846706910200c827746e4ddebfa94fbe3f8b6ca50eba9df4b` | 613 / 48,687 | live inventory awaiting confirmed rewrite |
| current remaining-plan handoff | `docs/remaining-plan-handoff.md` | `25070d2c0d253c11e4711c4804e1dea6773eb8ee5b85f911ee0750eed448e826` | 998 / 77,275 | live handoff awaiting confirmed rewrite |
| D0 packet / receipt | `docs/research/final-v12-r-configured-classifier-static-dispatch-topology-confirmation-packet-20260901.md` / `docs/research/final-v12-r-configured-classifier-static-dispatch-topology-acceptance-receipt-20260902.md` | `a16ebb21fc1dc968602e60f964a9e39d99ea7fc9adebe3808bb537308f61fd91` / `962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d` | 414 / 33,307; 61 / 3,355 | accepted S01–S12 topology; only timing is proposed for correction |

The terminal review identities are:

- Opus 5/high session `467ecc41-0bb2-491d-ba0a-7a9850acf897`, result
  `26449e97-67f3-456e-8f82-fced638de596`: `PASS P0:0 P1:0 P2:0 P3:0`;
- independent Fable 5/high session `a167d5f9-0239-434d-bfa9-210a6fefb04e`, result
  `6f78a392-35ec-4d92-8a72-5c218a165651`: `PASS P0:0 P1:0 P2:0 P3:0`.

## 3. Reviewed corrected stage chain

```text
Stage 0   authority/tooling/security baseline                         COMPLETE
  -> Stage 1   R schema + canonical/pure authority API core
  -> Stage 2   Operations + Configuration + Assets + cross-guards
  -> Stage 3   P parent + A-local v4 durability
  -> Stage 4   B1/B2/B3 physical parents and position manifest
  -> Stage 5   joint session + configured provider + global classifier seam
  -> Stage 6   core publisher/initializer/reopen + seed/root/shared/post-D closure
  -> Stage 7   identity/OIDC/authorization/admin owner slice
  -> Stage 8   Action + Transcript + Navigation + full Turn/O12 owner slice
  -> Stage 9   Workspace + Fleet + lifecycle/resource owner slice
  -> Stage 10  Web product + exact product composition + fresh root/shared/Docker integration
  -> Stage 11  Firecracker/O10 Internal Alpha
  -> Stage 12  production credential/egress/effect broker
  -> Stage 13  production object CAS + physical GC
  -> Stage 14  production/off-host backup + restore
  -> Stage 15  Postgres O12 + cross-host recovery
  -> Stage 16  measured scale + production promotion
```

The extra Stage is a dependency boundary, not progress-reporting granularity. Stage 5 cannot be honest before
Stages 1–4 supply its complete physical classifier inputs, and Stage 6 still has separate root-catalog/RG
choice gates after Stage 5 supplies the complete source cut.

## 4. Exact retained stop

Boss must confirm exactly this complete reviewed identity and indivisible tuple:

```text
Confirm the reviewed stage-order dependency-cycle correction packet at SHA-256
5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12.
Select SO01 through SO10 exactly as recommended. This confirms only the planning/order supersessions and the
corrected Stage-1 sequence. The Stage-1 schema/API literal postimage, Stage-2, A-local, Package-B, Stage-5 classifier and
Stage-6 root-catalog/RG8 packets plus all later source/postimage packets still require their own independent
review and explicit whole-SHA confirmation.
```

A prose approval, short hash, partial SO list or review PASS is not confirmation. Until the exact text above
or an unambiguous equivalent containing the complete SHA and SO01–SO10 is received, do not update the live
plans, write a receipt/decision, reset the goal or begin Stage-1 research/RED/source work.

## 5. Required post-confirmation sequence

In a fresh conversation after Boss confirms section 4:

1. read the bootstrap in section 8 completely and rehash every section-2 input before editing;
2. write
   `docs/research/stage-order-dependency-cycle-correction-acceptance-receipt-20260902.md`, recording Boss's
   exact complete-SHA confirmation without editing the packet;
3. append Decision #57 to `docs/decisions.md` with the dependency-cycle reasoning, packet and receipt
   identities, selected SO01–SO10 tuple and the preserved reversal of C2/C3's old one-annex timing;
4. apply the packet's supersession ledger completely to `docs/implementation-stage-execution-plan.md`,
   `docs/remaining-implementation-plan.md` and `docs/remaining-plan-handoff.md`; do not edit historical
   accepted packets or the old Stage-0 handoff;
5. write a new accepted-correction Stage-0 -> corrected-Stage-1 bootstrap that pins the updated plans and
   supersedes this selection checkpoint for execution;
6. Boss uses the product-side `/goal` control to resume or clear/reset the existing blocked record; the agent
   must request and record that event, must not invent completion and must not create a replacement while the
   old record remains unfinished;
7. establish the exact corrected Stage-1 goal in section 6; and
8. inventory and render the complete two-file Stage-1 schema/API plus intended-reason RED literal packet,
   obtain fresh Opus/Fable current-byte review, write a Stage-1 checkpoint and stop at its independent
   whole-SHA Boss confirmation before any implementation.

This sequence updates planning authority first. It does not turn the stage-order packet into the later
Stage-1 literal-postimage confirmation.

## 6. Exact corrected Stage-1 `/goal` objective

```text
Complete corrected Stage 1 from the Boss-confirmed stage-order dependency-cycle packet: freeze and review the
complete two-file Stage-1 R schema/canonical-pure-API generation and intended-reason RED bytes; stop at the
retained whole-SHA postimage confirmation; after confirmation implement only that fresh schema/pure-API core
and close targeted, dual-driver-schema, adjacent-semantic, typecheck, diff, Opus and Fable gates. Do not
implement a concrete writer/reader/reopen/assembly/opener, Stage 2, cross-owner aggregate reopen, configured/
global classifier, PI-A-R, B physical parents, F01–F18, global roots/shared records, publisher or compatibility.
```

`[V]` Goal thread `01a04c0e-2986-72a1-8664-8cbb5b4acad6` remains `blocked` and unfinished at checkpoint time.
The agent-side goal tool has no resume/reset operation and rejects a replacement while that record exists.
Do not call the old roadmap objective complete merely to unblock creation.

## 7. Worktree preservation

The exact historical baseline is the 61-path inventory in section 2. At this checkpoint, the same 61 paths
and status codes remain, with one permitted post-capture content evolution and exactly three attributed
untracked additions:

- `docs/reviews/internal-alpha/post-d0-stage-execution-rebaseline-20260902.md` evolved from its capture-time
  review-record state to current SHA-256
  `9c5e4c2f2ed9a24a47eb7d6b930f3a471b56f2079b9130b0eeff338a5333ba51`, 238 LF / 16,514 bytes;
- the reviewed correction packet in section 2;
- the terminal correction review record in section 2; and
- this selection checkpoint.

Therefore `git status --short --untracked-files=all` contains exactly 64 paths after this checkpoint is
written. The index remains empty. Preserve all paths; do not reset, clean, overwrite or bulk-stage them. The
three correction artifacts are untracked current-byte evidence and are not contained in `HEAD^{tree}`.

At the next conversation start, reproduce:

```sh
git status --short --untracked-files=all
git diff --cached --name-only
git rev-parse HEAD HEAD^{tree} HEAD^
git branch -vv
git ls-remote --heads origin feat/assistant-ui-agent-messaging docs/remaining-plan-handoff
shasum -a 256 \
  docs/research/stage-order-dependency-cycle-correction-confirmation-packet-20260902.md \
  docs/reviews/internal-alpha/stage-order-dependency-cycle-correction-20260902.md \
  docs/handoffs/stage-order-correction-selection-checkpoint-20260902.md
```

Expected remote refs at rendering time are feature `770cc66c2b52f05ca60e256e60086404b5ce5b28` and handoff
`56e3685cd93cc494faa68c5fe3600d5c76c3272a`. A changed remote ref is new evidence to record, not permission to
discard the local working tree.

## 8. Fresh-conversation bootstrap

Read completely, in order:

1. `AGENTS.md`;
2. `docs/core-principles.md`;
3. the correction packet pinned in section 2;
4. the terminal correction review pinned in section 2;
5. this checkpoint;
6. `docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md`;
7. `docs/handoffs/stage-00-to-stage-01-20260902.md` and its exact worktree inventory;
8. the current execution-stage plan, remaining implementation plan and remaining-plan handoff pinned in
   section 2;
9. the accepted D0 packet and receipt; and
10. the current tail of `docs/decisions.md` plus every source/spec referenced by the correction packet before
    changing that source/spec.

Then reproduce sections 2 and 7. If Boss has not yet confirmed the exact section-4 SHA and SO tuple, remain at
the stop. If confirmed, execute section 5 in order. No production code begins before the later reviewed and
explicitly confirmed Stage-1 literal-postimage packet.
