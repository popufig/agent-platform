# Stage-3 restore/retention correction -> Stage 4

**Date:** 2026-09-10
**Status:** `[V] CORRECTION COMPLETE / [U] STAGE-4 COMPLETE PHYSICAL ANNEX`

## Completed frozen predecessor

`[V]` Completion receipt:
`docs/reviews/internal-alpha/execution-stage-03-restore-retention-correction-completion-20260910.md`,
SHA `32b6913888cf016c6df58cca7537412dad1356d3e93ffd7d9c2170c0e8fd82ce`, 136 LF / 9,214 bytes.
Final literal packet `28b7a2dc88f4defcd06d12c447139b583dafaac8bcd5d1ef5771b46fa972a58b`
(1,819 LF / 133,029 bytes) is applied exactly under Decisions #62–#63. The old Decision-61 C packet,
receipt and handoff remain immutable history; this is the current four-file generation.

| Runtime path under src/ | SHA-256 |
|---|---|
| deployment-binding-authority-v4-schema.ts | 606aaa4409b41f4f59cd1449bb91c722ac95050bf56d09e8933bffc74ebcf6c3 |
| deployment-binding-v4-authority.ts | 35bfdc44ee24c149db3950ca7293b7b571cef433f65f35aa216db5f1e2b4508a |
| deployment-binding-authority-v4-schema.test.ts | 492fccd17253ff47307421a58979a3d64f7842fed2395364758a5ce0b2a4f8ad |
| deployment-binding-v4-authority.test.ts | 7cfb3413b0902615c7c160f3b7a70a8ea2cc6dc2e859b7b8878ef42216280aa1 |

`[V]` R/P, codec, file/repair ports and all other runtime bytes are unchanged. Canonical UUID restores,
logical/physical retained history, singleton birth/identity/deletion, restore-owned epoch CAS and writer
creator-epoch attribution now have dual-driver evidence. There is no new restore filesystem operation API.

## Actual verification

`[V]` Tests first against production preimages: 42 cases, 38 failures and four already-protected controls.
UUID-only isolated old-source control: 42 cases, 34 failures and eight controls. A separate identity-guard
control has four intended failures; no CHECK rejection is overstated as a proved identity-corruption exploit.
Only then were source postimages applied. Final material 86/86, Stage-1 29/29, Stage-2 24/24, separate
publication 16/16, Registry 94/94, SQLite foundation 68/68, C/cross 64/64, scope/rotate/recovery 80/80,
both TypeScript projects, diff and literal verification pass. Node v24.15.0; SQLite engines 3.51.3/3.53.4.

`[V]` Stage-4 diagnostic remains 11/13: stale A_BINDING_SCHEMA first-pin mismatch and old Node B3
row-prototype mismatch. Other A source slots and the prior B1 pin must be regenerated in the complete annex.
No Stage-4 source changed and no Stage-4 GREEN is claimed.

`[V]` Sole Opus high review: session `ea2b9e03-35f8-4a9f-bc2d-ce8160f81502`, result
`ddc2ea9a-3f05-4fc6-afd3-d4ce5df573a9`; input
`85774a8f16dd90d4d92f1acb6a30f75066be567a21c0eb3802ad19f07784e382`.
NOT PASS P0:0/P1:2/P2:4/P3:5; all eleven dispositions are recorded in
`stage-03-restore-retention-review-20260910.md`, SHA
`81b4516cc088fff143e85de85b8d5c74c34dcea05733d2297e39e58522d5dee8`, under internal-alpha reviews.
That record discloses the disabled ExitPlanMode attempt and auxiliary CLI-model usage. No second
substantive review or external repaired-byte PASS. The review process is terminal; do not restart it.

## Preservation

`[V]` Branch feat/assistant-ui-agent-messaging; HEAD 0d6c56d9bf17a468300880ee98086d32f1b72a3d;
tree 75b2511b64465a867b94f29af500c57d0ca193a2; parent 96c58ca27f76a09da3f522cdd62cf1cf167eb092.
Local origin feature ref equals HEAD; no fetch/remote-freshness claim, commit or staged change.
Index SHA `405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`.
Runtime aggregate `5c8107abeea614b1c0e5dc7572f91aaebb7c5ae277d20dd0f1b1319557807d36` (261 files;
sorted repository-relative path + NUL + raw bytes, excluding node_modules/dist).
Exactly the four named existing files changed, no runtime additions/deletions; they remain untracked
relative to HEAD. No reset, clean or overwrite of unrelated work.

`[V]` Machine evidence under `docs/reviews/internal-alpha/`:
baseline `stage-03-restore-retention-baseline-20260910.json`, SHA
`e99e28c040df7e6c54fe7a111a2d5c4383c680b51b3bbbc7e3c52df328d93754`, contains dirty/untracked inventory
and all 261 prior hashes; final `stage-03-restore-retention-implementation-evidence-20260910.json`, SHA
`f38b018e647205d1f0e61959b9a4fbecd44f2ddb5b0efef8b3969b0942a78fb2`, contains exact commands,
exits, changed paths and log hashes. Formal RED SHA and every applied byte are pinned by the receipt.

## Next Stage-4 work, not another approval stop

`[V]` Decisions #57–#63 govern. Decision #60 supplemental scope remains confirmed at
`61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd` (573 LF / 51,870 bytes).
Prepare its complete transitive physical-parent/source-and-test annex using the current frozen A outputs.
Read the accepted table-form/baseline-column/FK/trigger/view/fixed-statement inventories before drafting;
consume the existing schema-facade recovery artifact, not an unreviewed partial installer copied as final.
Preserve the old 24-file annex `07b7b2b254649652c6abf5471d1e40f95a7ca182505e168d8ddba732c4316d1c`
as incomplete history. Create a fresh isolated successor; do not overwrite old drafts or fabricate parents.

`[U]` Complete exact-layout benchmark, source/object/constraint inventory and real-parent two-driver
positive/negative/fault checks precede Stage-4 final literal freeze and its unused single Opus annex review.
Then resolve ordinary findings, freeze repaired bytes, prove independent tests-first RED and smallest
fresh-only GREEN under Decision #62; no further routine whole-SHA Boss reply. Update plans, completion
receipt and Stage-5 handoff before advancing. No Stage-8/9 workflow, provider, publisher, root/shared digest,
compatibility, alias, migration, fallback, fixture parent or second opener enters Stage 4.

`[U]` Before Stage 6, separately close current-C/ACTIVE, the three named binding publication/pointer
guards and model-profile selector immutability. Creator-epoch equality is writer-owned, not a new schema
invariant. These retained prerequisites are not Stage-4 completion credit or silent waivers.

`[V]` The original complete Stages 1–16 goal remains unfinished. Its product record last reports blocked;
available goal tools have no resume operation and computer use denies controlling Codex. Boss was asked
to restore the original goal through the product control; no replacement/false-completion or workaround.
This does not block authorized work in the current conversation. Only genuine material forks or required
external authority remain input stops; routine SHA copies and Stage transitions are not stops.

```sh
node docs/research/.verify-stage-03-restore-retention.mjs --postimages
git diff --check
```
