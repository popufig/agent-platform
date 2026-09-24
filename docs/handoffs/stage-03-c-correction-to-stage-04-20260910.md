# Stage 3 bounded C correction -> Stage 4 handoff

**Date:** 2026-09-10
**Status:** `[V] DECISION-61 CORRECTION COMPLETE / [U] STAGE-4 ANNEX AND RETAINED PREDECESSOR GATES.`

## Exact completed output

`[V]` [Completion receipt](../reviews/internal-alpha/execution-stage-03-c-projection-correction-completion-20260910.md)
SHA `543e10eda3082005fb68a1451f435073cef19f95d6cefd35acc1e826fc123ba1`,
153 LF / 11,227 bytes. It completes the bounded four-path C correction only, not every A-local normative
requirement. Boss accepted packet `c69b5c3be6cea01d330a62387489fa817a4546f6b41d2662efc953bddc5ebc37`
(1,587 LF / 112,481 bytes) and explicit retained limits; Decision #61 records that acceptance.

`[V]` Frozen applied files under skeleton/runtime/src/:

| File | SHA-256 | LF / bytes |
|---|---|---:|
| deployment-binding-authority-v4-schema.ts | fb2dcb9c2d78e0af95b0f125f7a0aa68af4712e40c26623601e221204b5d58f3 | 81 / 15,745 |
| deployment-binding-v4-authority.ts | 52497eab1646e2de6b5e5063b8ed079e499bb04e8e36db001042c7e271693c6a | 184 / 14,047 |
| deployment-binding-authority-v4-schema.test.ts | 2e00862b2cce303d355422add691149a51159eb14789d23a9c1c11d86e76b064 | 54 / 4,503 |
| deployment-binding-v4-authority.test.ts | 050b8985366e510a98367c164f0b6c0a52dff08b3c761e3a9505493f0dfc9914 | 1,038 / 59,296 |

`[V]` The receipt/packet binds every former preimage. R, P, pure v4 codec, file/repair ports and all other
runtime files remain unchanged. No new runtime path, deletion, package or tsconfig edit. The implementation
derives the same C from canonical v4 content, proves real-parent membership, compares parent/member bytes
and rejects FK-off use without configuring or opening a connection.

## State and preservation

`[V]` Branch feat/assistant-ui-agent-messaging; HEAD 0d6c56d9bf17a468300880ee98086d32f1b72a3d;
tree 75b2511b64465a867b94f29af500c57d0ca193a2; parent 96c58ca27f76a09da3f522cdd62cf1cf167eb092.
Local origin/feat/assistant-ui-agent-messaging also points to HEAD; no fetch/remote freshness claim.
No new commit, staged diff, reset or clean.

`[V]` Index SHA 405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b.
Runtime aggregate 22271a05e9e186b04a650ea042f0c589b6269c05e5212ea5a5d28765482247e0, 261 files,
sorted repository-relative path + NUL + raw bytes, excluding node_modules/dist.
[Machine evidence](../reviews/internal-alpha/stage-03-c-projection-correction-implementation-evidence-20260910.json)
SHA 7e659ebf46c07d539c7e115746c5187eeafc0674e9195670bb8b4af329383196 contains the complete
initial dirty/untracked inventory, all 261 initial runtime hashes, exact four changed paths and log hashes.
The four files remain untracked relative to HEAD because this workflow does not stage/commit them.
All unrelated dirty/untracked runtime work is preserved.

`[V]` Original Stage-3 receipt ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6 and
handoff 246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d remain immutable historical
evidence, not the current four owner hashes. The old 24-file Stage-4 annex remains
07b7b2b254649652c6abf5471d1e40f95a7ca182505e168d8ddba732c4316d1c and is incomplete/unreviewed.

## Tests and sole review

`[V]` Exact tests first: 10/10 intended failures against old sources, no loader/fixture/type masking.
Exact sources next: material 44/44, both typechecks, Stage-1 29/29, Stage-2 24/24 plus separate publication
16/16, Registry 94/94, SQLite foundation 68/68, C/cross-guards 64/64, scope/rotate/recovery 80/80.
Every passing test group has zero fail/skip/todo; diff and exact applied-byte checks pass.

`[V]` Stage-4 diagnostic 11/13 remains explicitly uncredited: the first source-pin mismatch is now
A_BINDING_SCHEMA; Node B3 null-prototype equality still fails. Independent scanning proves all four A slots
stale and the prior B1_GENESIS_REOPEN mismatch still present. File/repair mapping repairs belong to the
complete Stage-4 annex. No Stage-4 source was modified to hide these failures.

`[V]` Sole high Opus review: session 01e5d0ff-60dc-4f68-b5f4-ebd066c95e3c, result
f78e0d53-ae8e-4ddf-a8f4-31fead17ad44, reviewed input
aaa8551ff2e7759530a0b2c3e9913a4ad5d52e9c4aedef151835aa7bbe1e840b.
All 16 dispositions and CLI auxiliary-model metadata are preserved in the review receipt. No second
review/Fable pass, and no external PASS claim on repaired bytes.

## Next exact boundary and continuation

`[V]` Decisions #57–#61 govern the dependency order. Decision #60 supplemental scope
61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd is confirmed; do not reopen it.
Continue its complete isolated Stage-4 source-and-test annex from the corrected frozen C owners, never the
old temporary nine-path C draft or stale 24-file Stage-4 closure. Prior schema-facade recovery evidence
remains preparation-only, not full-parent credit.

`[U]` The next A-local prerequisite is the explicitly retained restore/singleton history closure:
restore PK + expected-deployment-epoch UNIQUE no-replace, singleton PK no-replace and singleton unconditional
delete retention. It needs separately confirmed exact predecessor correction bytes before full Stage-4
B1 restore qualification. Do not add those triggers under Decision #61 or relabel their missing coverage as
complete. ACTIVE/current sealed-C checks and trigger-owned pointer publication likewise need separate
confirmed A-local closure before Stage-6 publisher credit. Neither preparation nor a later Stage-4 packet
silently authorizes changing frozen Stage-3 owners.

`[A]` Prepare only the next necessary literal/material gate under its accepted owner contract; no routine
handoff approval is required. Complete Stage-4 annex review remains unused and must wait for its complete
physical input closure. After that review and ordinary repairs, retain Boss's distinct annex whole-SHA
confirmation, exact tests-first independent RED families and smallest fresh-only GREEN. No Stage-8/9
behavior, new publisher/opener/classifier/root/shared bytes, alias, compatibility, migration, fallback,
fixture parent or predecessor runtime digest is authorized.

`[V]` The same Decision-#58 roadmap objective remains Stages 1–16. Product thread
01a062c5-41af-7450-9d72-399d28075ad8 last reports blocked; tool state is not falsely resumed/completed.
No second goal or automatic completion is created. This handoff is recoverability evidence, not a routine stop.

```sh
# From repository root
node docs/research/.verify-stage-03-c-correction.mjs --postimages
git diff --check
# Formal test commands and exact logs: completion receipt and machine evidence above.
```
