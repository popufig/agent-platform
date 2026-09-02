# Stage 0 -> corrected Stage 1 handoff

- **Rendered:** 2026-09-02, Asia/Shanghai
- **Branch:** `feat/assistant-ui-agent-messaging`
- **Pre-delivery implementation HEAD:** `96c58ca27f76a09da3f522cdd62cf1cf167eb092`
- **HEAD tree / parent:** `b3e1a1d04512693dfe3b7b9a758615244498c696` /
  `770cc66c2b52f05ca60e256e60086404b5ce5b28`
- **Remote feature ref at rendering:** `770cc66c2b52f05ca60e256e60086404b5ce5b28`
- **Stage 0:** `[V] COMPLETE`
- **Stage-order correction:** `[V] COMPLETE / SO01–SO10 ACCEPTED`
- **Corrected Stage 1:** `[U] NEXT / NOT STARTED`
- **Goal state:** old goal blocked and unfinished; new Decision-#58 roadmap goal not yet created
- **Compatibility:** none selected or authorized

The delivery commit is the commit containing this handoff; resolve it with
`git log -1 --format=%H -- docs/handoffs/stage-00-to-corrected-stage-01-20260902.md`. The pre-delivery HEAD is
recorded above because a commit cannot contain its own identity without a fixed-point problem.

## 1. Completed boundary

Stage 0 remains complete at
`docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md`. The subsequent planning correction is
also complete: Boss explicitly confirmed the reviewed packet at SHA-256
`5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12` and selected SO01–SO10. Decision #57
records the dependency reasoning and exact reversal history; Decision #58 records Boss's later instruction to
use one new persistent goal for all remaining Stages.

No Stage-1 production/test/package/spec byte was implemented. This boundary updates planning authority only.

The earlier `docs/handoffs/stage-00-to-stage-01-20260902.md` at SHA-256
`dc8598a94f41ad62bcfd81bea0c72017959b49c5376bad1e19970aabacf0ee66` and
`docs/reviews/internal-alpha/post-d0-stage-execution-rebaseline-20260902.md` at SHA-256
`9c5e4c2f2ed9a24a47eb7d6b930f3a471b56f2079b9130b0eeff338a5333ba51` are historical predecessor evidence
only. Decision #57 supersedes their Stage 0–15 execution order, and neither document is a current bootstrap or
execution authority.

## 2. Exact accepted and updated documents

| Item | Repository-relative path | SHA-256 | LF / bytes |
|---|---|---|---:|
| selected correction packet | `docs/research/stage-order-dependency-cycle-correction-confirmation-packet-20260902.md` | `5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12` | 509 / 50,361 |
| terminal packet review | `docs/reviews/internal-alpha/stage-order-dependency-cycle-correction-20260902.md` | `e72e2d39d97fbb3234a380b754dbc0cb0cbdb65f52ae388d205ebd00ea706a75` | 128 / 8,717 |
| historical predecessor rebaseline review; superseded as execution authority | `docs/reviews/internal-alpha/post-d0-stage-execution-rebaseline-20260902.md` | `9c5e4c2f2ed9a24a47eb7d6b930f3a471b56f2079b9130b0eeff338a5333ba51` | 238 / 16,514 |
| immutable acceptance receipt | `docs/research/stage-order-dependency-cycle-correction-acceptance-receipt-20260902.md` | `818b27479dea45de7eb4b9652919a9c5b8fc6ee5bacbe45ec72569672d91b11c` | 85 / 4,936 |
| selection checkpoint | `docs/handoffs/stage-order-correction-selection-checkpoint-20260902.md` | `853fddd605719e41d35946b83f6a78cfa849ea9d1228f6c97aee4656bf0bbb46` | 185 / 11,998 |
| corrected canonical execution plan | `docs/implementation-stage-execution-plan.md` | `fcd3a2259cecee006877d1f55bebfa0018652362dd7d78281365f0ff0d037ec3` | 667 / 39,821 |
| corrected implementation inventory | `docs/remaining-implementation-plan.md` | `8611c7f50f0bedd4b9b75ed820c416244444a1cfeab27e4cd6e66dfe28806c11` | 627 / 51,013 |
| corrected remaining-plan handoff | `docs/remaining-plan-handoff.md` | `ad91da8e5b9e6437ef2502dc0ccb185795283eb0bc1a2268bfc1c52190c7e5a1` | 1,014 / 79,767 |
| accepted decision ledger through #58 | `docs/decisions.md` | `08ee91fc5afcc7f93cbf1eeb7edfa9febb52109c224da512e6fed6ac475ada57` | 6,165 / 481,060 |

The packet review terminal verdicts are:

- Opus 5/high session `467ecc41-0bb2-491d-ba0a-7a9850acf897`, result
  `26449e97-67f3-456e-8f82-fced638de596`: `PASS P0:0 P1:0 P2:0 P3:0`;
- independent Fable 5/high session `a167d5f9-0239-434d-bfa9-210a6fefb04e`, result
  `6f78a392-35ec-4d92-8a72-5c218a165651`: `PASS P0:0 P1:0 P2:0 P3:0`.

## 3. Corrected dependency chain

```text
Stage 0   authority/tooling/security baseline                         COMPLETE
  -> Stage 1   R schema + canonical/pure authority API core           NEXT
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

The extra Stage is a dependency cut, not progress disclosure. Stage 1 can honestly close schema/API without
later physical owners. Stage 5 cannot close F01–F18/global classification before Stages 1–4. Stage 6 cannot
close root/shared publication before Stage 5 supplies the complete source cut and Boss separately confirms
the RG choices.

## 4. Corrected Stage-1 boundary

Stage 1 solves only one problem: make the exact dual-driver R schema plus canonical/pure authority API core
executable and falsifiable. Its literal packet contains the complete raw UTF-8 postimages of:

- `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts`;
- `skeleton/runtime/src/platform/registry-admin-policy-v12.ts`; and
- exact intended-reason RED test/package bytes.

Ordered first work:

1. reproduce every identity in section 2 and the current worktree inventory before editing;
2. inventory the schema/API production and test surface and distinguish existing evidence from missing
   schema, codec, provenance, error-order and dual-driver negatives;
3. render the full two-file literal generation, RED bytes, SHA/LF/byte counts, source/import ownership and the
   explicit absence ledger;
4. obtain independent Opus 5/high and Fable 5/high current-byte review and repair every reproduced
   P0/P1/P2 and cheap P3;
5. write `docs/handoffs/stage-01-checkpoint-YYYYMMDD.md` and stop for the retained whole-SHA Boss confirmation;
6. only after confirmation, run the intended-reason RED, implement the smallest fresh-only schema/API core and
   close targeted/dual-driver/adjacent/typecheck/diff/review gates; and
7. write the Stage-1 completion receipt, update all live plans and write the Stage-1-to-Stage-2 handoff before
   advancing the roadmap goal.

Stage 1 must not include a concrete writer/reader/reopen/assembly/opener, cross-owner aggregate reopen,
configured/global classifier, PI-A-R, B physical parents, F01–F18, root/shared records, publisher, product
route or compatibility.

## 5. Retained stops through the roadmap

Decision #58 removes routine administrative pauses; it does not remove authority gates. The persistent goal
must stop for:

- Stage 1's complete schema/API/RED literal-postimage whole SHA;
- Stage 2's complete Operations/Configuration/Assets/aggregate-reopen generation;
- Stage 3's exact P parent and A-local v4 postimages;
- Stage 4's Package-B physical-parent/position annex;
- Stage 5's complete F01–F18/C3/concrete-R/global-classifier generation;
- Stage 6's independent RG1–RG7 branch and RG8 target/probe-helper packets;
- every later material product, Firecracker, production-source/root/publication or capacity choice named by
  the canonical plan; and
- any genuinely new material design fork or external authority requirement not already selected.

Ordinary implementation, test, review and repair findings are resolved using the documented recommendation
without waiting for Boss. Any byte change to a frozen input/export/direct-import rule triggers the exact
Decision-#57 supersession/rerun discipline before its descendant change.

## 6. Goal-service transition

`[V]` Existing goal thread `01a04c0e-2986-72a1-8664-8cbb5b4acad6` remains `blocked` and unfinished with its old
broad-roadmap objective. The agent-side tool cannot resume/reset it and rejects replacement creation while it
exists. Do not mark it complete.

Boss will open a new conversation. In that conversation, first use the product-side `/goal` control to
clear/reset the old record. If that conversation does not expose the old record, verify that the goal service
no longer reports an unfinished goal before creating one new persistent goal with this exact objective:

```text
Complete corrected Stages 1–16 in docs/implementation-stage-execution-plan.md in dependency order under
Decisions #57–#58. For every Stage: consume only frozen predecessor outputs; honor every retained material and
whole-SHA Boss gate; freeze and independently review required literal postimages before implementation; prove
the intended-reason RED before the smallest fresh-only GREEN; close targeted, negative, dual-driver where
applicable, adjacent, aggregate, typecheck, diff, Opus and Fable gates; write the exact completion receipt,
update all live plans and write the next handoff before advancing. Resolve ordinary implementation/review
issues using the documented recommendation without pausing; stop only for an explicit retained Boss gate, a
genuine new material design fork or required external authority. Begin with corrected Stage 1's complete
two-file R schema/canonical-pure-API generation and do not pull later Stage work forward. Add no compatibility,
alias, migration, fallback, predecessor digest, fixture parent, second opener or partial publisher.
```

The goal remains active across routine Stage boundaries. A Stage completion receipt/handoff is mandatory and
the goal advances only after the exact exit conjunction passes. A checkpoint at a retained Boss gate remains
mandatory even though the roadmap goal stays unfinished.

## 7. Worktree and commit containment

The historical pre-correction dirty-state anchor is
`docs/handoffs/stage-00-to-stage-01-worktree-inventory-20260902.md` at
`56c22178cd20ceac2b6143e24240f2f2783ce0f96b8fca28d004475692120c03`. Preserve every pre-existing dirty or
untracked path. Do not reset, clean or bulk-stage the repository.

At delivery, the Stage-0 completion receipt
`docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md` at SHA-256
`d2e1ed49711b677d1e05da852539cf5bebf8c35ec71b31c7562cbd6c91b6872a`, 84 LF / 5,921 bytes, the old handoff
and the worktree inventory remain untracked local evidence. They are intentionally outside this correction
commit and are not Git-persistent; preserve their exact local bytes for the next separately scoped evidence
commit.

The delivery commit for this correction must use an explicit documentation whitelist and must not include
the existing modified Runtime sources/tests, specs, milestone, falsified ledger, system overview or
`docs/reviews/internal-alpha/stage-04-runtime-authority.md`. The owned set before terminal delivery review is:

```text
docs/decisions.md
docs/implementation-stage-execution-plan.md
docs/remaining-implementation-plan.md
docs/remaining-plan-handoff.md
docs/research/stage-order-dependency-cycle-correction-confirmation-packet-20260902.md
docs/research/stage-order-dependency-cycle-correction-acceptance-receipt-20260902.md
docs/reviews/internal-alpha/stage-order-dependency-cycle-correction-20260902.md
docs/reviews/internal-alpha/post-d0-stage-execution-rebaseline-20260902.md
docs/handoffs/stage-order-correction-selection-checkpoint-20260902.md
docs/handoffs/stage-00-to-corrected-stage-01-20260902.md
```

The terminal delivery-review record written after the exact target set is independently reviewed is the only
permitted additional path. Before committing, inspect `git diff --cached --name-status` and reject every other
path outside that whitelist. After committing, record the containing commit externally and leave every
excluded worktree path untouched.

## 8. New-conversation bootstrap

Read completely, in order:

1. `AGENTS.md`;
2. `docs/core-principles.md`;
3. `docs/decisions.md` Decisions #57–#58;
4. `docs/implementation-stage-execution-plan.md`;
5. `docs/remaining-implementation-plan.md`;
6. `docs/remaining-plan-handoff.md`;
7. this handoff;
8. the correction packet, terminal review and acceptance receipt in section 2;
9. `docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md`; and
10. the historical Stage-0 handoff/worktree inventory before touching an existing dirty path.

Then verify the containing commit, every section-2 identity, branch/remote/index/worktree state and the old
goal disposition. Create the Decision-#58 roadmap goal using section 6, begin with Stage 1 section 4 and do not
edit production source before the separately reviewed and explicitly confirmed Stage-1 literal packet.
