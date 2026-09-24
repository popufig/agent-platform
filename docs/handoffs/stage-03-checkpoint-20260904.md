# Stage 03 checkpoint — material and whole-SHA gate

Status: `[V] WHOLE-SHA CONFIRMED / STAGE-3 IMPLEMENTATION COMPLETE`

Stage 2 is complete at receipt
`docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md` (SHA-256
`4f316e1f79d4f4e6f691885d12408ed73ec36af0f03c51728a29e7ec73e91809`) and handoff
`docs/handoffs/stage-02-to-stage-03-20260904.md` (SHA-256
`c28b3d62b9ebbe366e48a987b127c9da9aa6c190d96fbdc2cff66ad60989c875`). Stage 3 may consume those frozen
outputs and the accepted decisions only.

Branch is `feat/assistant-ui-agent-messaging`; current HEAD and the confirmed Stage-2 handoff commit are
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`. No reset, clean, checkout, commit or overwrite has been used.

## Current research inputs (not implementation authority)

| Input | SHA-256 | LF / bytes | Disposition |
|---|---|---:|---|
| `docs/research/final-v12-p-sandbox-model-profile-independent-golden-gap-preparation.md` | `1ee2f22dcafa1f950489686e143f42e772c6418342c2633cb1ad661b7feefdb2` | 595 / 36,825 | independently reproduced current sandbox/model goldens; explicitly research-only |
| `docs/research/final-v12-a-local-v4-choice-gap-and-rejection-corpus-preparation.md` | `6edc78720934bb751d4b2d82192ce7cdb32d525f8afdbd424d2f032032caf01f` | 515 / 40,925 | A-local v4 responsibility/gap corpus; explicitly prechoice and do-not-implement |
| `docs/research/final-v12-shared-interface-owner-gate-exact-draft.md` | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | 2,648 / 188,654 | recommended slot grammar only; P and A paths remain blocked |
| `docs/research/final-v12-joint-source-owner-completion-preparation.md` | `08f1fe6ae9e498c0d4e6f7386f34767f8e4fa751856229c0bfcd1227c1df269f` | 456 / 36,964 | source-owner inventory; no literal postimage authority |
| `docs/research/stage-03-material-choice-packet-20260904.md` | `6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` | 754 / 52,120 | recommended P/A literal material postimage; reviewed once and confirmed by Boss |
| `docs/reviews/internal-alpha/stage-03-material-choice-review-20260904.md` | pending after packet receipt | one `claude-opus-5` review receipt; no Fable/second pass |

The P/A research preparations remain subordinate gap evidence. The new material packet selects the final
owner/API/DDL/capability alternatives and records the exact literal postimage. Its pre-repair Opus review
returned `FINDINGS P0:1 P1:6 P2:5 P3:4`; all findings were repaired mechanically in the packet and are listed
in the review receipt. Per Boss's standing single-review rule, the repaired bytes were not re-reviewed.

## Pending whole-SHA Boss gate

The selected material is the packet's isolation-first recommendation: trusted single-read P loaders with
module-private provenance; fixed `crs`/`openai-responses` model literals; P profile/model immutable parents;
v4-only `CanonicalBindingV4`; split codec/schema/database/file/repair owners; child-first/member-parent-last
sealing; file-before-DB publication; and a closure-private single-use repair permit. A-local does not import or
own B1 restore authority.

Boss confirmed the packet's exact whole SHA-256
`6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` (`754` LF / `52,120` bytes). The packet
was rehashed before and after implementation and remains byte-identical. This confirmation authorized the
intended RED, smallest fresh-only GREEN and Stage-3 implementation.

## Forbidden scope at this checkpoint

Do not implement or pull forward B1/B2/B3 physical parents, configured/global classifier, R concrete provider,
production opener, publisher, root/shared/post-D closure, product route, compatibility alias, migration,
fallback, fixture parent, second opener or partial publisher. The product `/goal` service currently reports the
attachment-backed objective as `blocked`; this retained material gate is independent of that external
administrative state and remains the only required input here.

## Required next action

Stage 3 completion receipt [`docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md`](../reviews/internal-alpha/execution-stage-03-completion-20260904.md)
records the exact RED/GREEN, implementation postimages and gate matrix. Continue the same persistent goal at
Stage 4 via [`stage-03-to-stage-04-20260904.md`](stage-03-to-stage-04-20260904.md); Stage 4's retained
Package-B physical parent-interface whole-SHA gate is the next permitted stop.

## Additional predecessor evidence

On 2026-09-04 with the selected Node `24.15.0` runtime, the current predecessor suites were rerun without
changing any source: `src/platform/sandbox-profile-v1.test.ts` passed 12/12 and
`src/deployment-model-profile.test.ts` passed 3/3. These runs re-confirm only the current sandbox/model
predecessor behavior and do not select final P owner paths, exports, model fields, DDL, or A-local bytes.
