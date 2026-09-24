# Stage 3 bounded C-projection correction — implementation completion receipt

**Date:** 2026-09-10
**Status:** `[V] DECISION-61 BOUNDED FOUR-PATH CORRECTION COMPLETE / [U] EXPLICIT A-LOCAL LIMITS RETAINED.`

## Authority and exact scope

`[V]` Boss explicitly confirmed packet
[stage-03-c-projection-correction-literal-packet-20260910.md](../../research/stage-03-c-projection-correction-literal-packet-20260910.md)
at SHA-256 `c69b5c3be6cea01d330a62387489fa817a4546f6b41d2662efc953bddc5ebc37`,
1,587 LF / 112,481 bytes, accepted its explicit limits, and authorized Decision #61, intended RED,
smallest fresh-only GREEN and the four-file implementation. Decision #61 was recorded before test/source
application. The accepted packet and sole review artifacts remain byte-identical.

`[V]` The four exact postimages are now applied. Canonical v4 bytes remain the sole content authority;
both C database digests use the existing strict bare conversion. Member no-replace covers all three UNIQUE
domains and rejects late birth after sealing. Actual ordered member/parent raw bytes are checked before
publication and in complete reads/replay. FK enforcement is checked read-only on every operation; failed
BEGIN does not roll back somebody else's transaction. Complete real R/P fixtures replace simplified parents.

`[V]` No runtime path was added/deleted, no package/tsconfig changed, and no R/P/codec/file/repair/Stage-4
source changed. This receipt closes only the accepted bounded correction, **not every Stage-3 normative
gap or Stage-4/product/O12/roadmap completion**. The immutable original receipt's local 21/21 remains
historical; it is not retroactively labelled a real-parent integration result.

## Frozen postimages and previous identities

| Runtime-relative path | Previous SHA-256 | Applied SHA-256 | LF / bytes |
|---|---|---|---:|
| src/deployment-binding-authority-v4-schema.ts | 655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f | fb2dcb9c2d78e0af95b0f125f7a0aa68af4712e40c26623601e221204b5d58f3 | 81 / 15,745 |
| src/deployment-binding-v4-authority.ts | 5b04de0d7acb4e03082be8c890d7711bac5b910028349a5bc47c8b2884cf6bb2 | 52497eab1646e2de6b5e5063b8ed079e499bb04e8e36db001042c7e271693c6a | 184 / 14,047 |
| src/deployment-binding-authority-v4-schema.test.ts | 52e754e7c7b78d248633cd6c346e3c691d9cb66a8c7ad3a276df644c127ffbd8 | 2e00862b2cce303d355422add691149a51159eb14789d23a9c1c11d86e76b064 | 54 / 4,503 |
| src/deployment-binding-v4-authority.test.ts | 03e752ca435e748e41ed3bcc4c3d143c8f89b1f4e239080eac4a450c276f2210 | 050b8985366e510a98367c164f0b6c0a52dff08b3c761e3a9505493f0dfc9914 | 1,038 / 59,296 |

## Formal RED before GREEN

`[V]` Both exact test postimages were applied first. The production schema/writer still matched the two
previous hashes above. From `skeleton/runtime`:

```sh
npm exec --yes --package=node@24.15.0 -- node --import tsx --test --test-name-pattern='unbacked|real R/P binding|complete real-parent schema|independently closes|foreign-key enforcement' src/deployment-binding-v4-authority.test.ts src/deployment-binding-authority-v4-schema.test.ts
```

`[V]` Exit 1; **10 tests, 0 pass, 10 intended failures, 0 skip/todo**. The actual reasons were:
two separate missing no-replace declaration clauses; two member 64-vs-71 domain assertions; two missing
FK-disabled rejection exceptions; two missing unsupported-envelope/member-count exceptions; and two actual
nonempty publication FK failures (Node errcode 787; Better SQLITE_CONSTRAINT_FOREIGNKEY). There was no
loader, type or fixture error. The formal RED was recorded before applying either production postimage.

`[V]` Only then were the two exact source postimages applied. No transient compatibility or intermediate
schema/writer format was chosen. The two test files and production files all match the accepted literal
hashes, LF counts and byte lengths.

## Formal GREEN and affected gates

`[V]` All commands below were run in the actual repository `skeleton/runtime`, not the isolated draft,
using prefix `npm exec --yes --package=node@24.15.0 --`. Installed driver/dependency state is unchanged:
Node v24.15.0, node:sqlite SQLite 3.51.3 and better-sqlite3 13.0.3 / SQLite 3.53.4. No install/relock is claimed.

| Command after prefix | Actual result |
|---|---:|
| npm run stage-03-material | 44/44, exit 0 |
| npm run typecheck | Both TypeScript projects, exit 0 |
| npm run registry-admin-policy-v12-stage-1 | 29/29, exit 0 |
| node --import tsx --test src/platform/registry-agent-configuration-v12-operations.test.ts src/platform/registry-agent-assets-v12-operations.test.ts src/platform/registry-admin-policy-v12-aggregate-reopen.test.ts | 24/24, exit 0 |
| npm run registry-admin-policy-v12-publication-contribution | Separate retained gate 16/16, exit 0 |
| npm run platform-registry | 94/94, exit 0 |
| npm run sqlite-publication-foundation | 68/68, exit 0 |
| node --import tsx --test src/platform/registry-configuration-c-v12-schema.test.ts src/platform/registry-configuration-c-v12-schema-cross-driver.test.ts src/platform/registry-operations-cross-guards-v12-schema.test.ts | 64/64, exit 0 |
| node --import tsx --test src/scope-command-authority-schema-v12.test.ts src/rotate-authority-schema-v12.test.ts | 80/80, exit 0 |
| npm run stage-04-material | Named diagnostic RED: 11/13, exit 1; zero completion credit |

`[V]` Every passing test group has zero fail/skip/todo. The material gate covers both native A-local drivers,
real nonempty same-Agent/two-Session membership, FK timing, exact raw field matrices, zero-DML forgery/FK-off
rejection, parent/member fault rollback, unchanged pointer/epoch, exact retry, stale pointer/reactivation,
outer-transaction preservation, sealed birth, replacement/mutation/deletion and exact object inventory.
R seeding uses the real Node writer; this is not dual-driver R seeding or production authentication proof.

`[V]` Stage-4's unchanged diagnostic generation now first fails **A_BINDING_SCHEMA** at
`final-v12-active-position-manifest.test.ts:37`, exactly as predicted. Its Node B3 test still fails
null-prototype deep equality at `session-transcript-action-v12.test.ts:129`. A separate full scan confirms
A_BINDING_SCHEMA plus A_DATABASE_PORT/A_FILE_PORT/A_REPAIR_PORT have stale preimage pins; file/repair still
map incorrectly to the writer. B1_GENESIS_REOPEN also remains stale (stored e9202b6f… versus actual
85bb5f2605e15b14be507a8dbabe15ee51c30842d9b599f3d9e78a377764011f), but the test now stops at A first.
The prior 11/13 baseline stopped at B1, not A. No Stage-4 file was changed or unrun slot reported as a
separate test failure. The confirmed packet explicitly assigns these repairs to the complete Stage-4 annex.

## Independent review and local adversarial closure

`[V]` The sole review remains
[stage-03-c-projection-correction-review-20260910.md](stage-03-c-projection-correction-review-20260910.md).
Opus session `01e5d0ff-60dc-4f68-b5f4-ebd066c95e3c`, result
`f78e0d53-ae8e-4ddf-a8f4-31fead17ad44`, reviewed input
`aaa8551ff2e7759530a0b2c3e9913a4ad5d52e9c4aedef151835aa7bbe1e840b`.
NOT PASS P0:1/P1:3/P2:3/P3:9 received all sixteen recorded local dispositions. Boss then confirmed the
repaired final bytes. No second external/implementation/Fable review was run for this same correction.
The prior receipt discloses auxiliary CLI Haiku usage; repaired bytes are not an external zero-finding PASS.

`[V]` Final local attacks checked five failure classes: real parent completeness; disabled FKs/partial
writes; raw-byte and ordered-member ambiguity; all member replacement domains/late birth; and hidden
predecessor surface changes. Exact postimage/input verification, unchanged Stage-1 inventory, the formal
RED reasons and all applicable reruns close the bounded correction. Remaining normative gaps below are
not silently declared fixed. `git diff --check` passes; all four postimages have exact confirmed LF/bytes.

## Preservation and durable evidence

`[V]` Branch `feat/assistant-ui-agent-messaging`; HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`; tree `75b2511b64465a867b94f29af500c57d0ca193a2`;
parent `96c58ca27f76a09da3f522cdd62cf1cf167eb092`. The local branch and
`refs/remotes/origin/feat/assistant-ui-agent-messaging` both contain HEAD at that exact id; no fetch or
remote-server freshness is claimed. No new commit, stage, reset or clean occurred.

`[V]` [Machine evidence](stage-03-c-projection-correction-implementation-evidence-20260910.json), SHA
`7e659ebf46c07d539c7e115746c5187eeafc0674e9195670bb8b4af329383196`, contains the complete initial
dirty/untracked path status and 261 runtime-file preimage hashes, formal RED log identity, actual command
exit codes, final changed-path inventory and every formal log hash. Logs are in
`/tmp/agent-platform-stage3-c-correction-20260910/implementation-*.log`; they are evidence, not runtime inputs.

`[V]` Runtime aggregate uses sorted repository-relative path + NUL + raw bytes, excluding node_modules/dist:
before `b6c05d49f1ea6a9688c6e06ec0440090f6f011c3934961d995435386def712d5`;
after `22271a05e9e186b04a650ea042f0c589b6269c05e5212ea5a5d28765482247e0`.
261 paths remain; exactly the four accepted files changed, with no added/deleted runtime path.
Index remains `405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`, with no staged diff.
All other pre-existing runtime changes and untracked files were preserved, including Stage-4 drafts.

`[V]` Original Stage-3 packet 6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff,
receipt ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6, handoff
246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d and accepted Stage-4 scope
61c399f53259b8eab10555d1b9be6449645acf7385e2f991dab37291a465dedd remain immutable.
The old 24-file Stage-4 annex remains 07b7b2b254649652c6abf5471d1e40f95a7ca182505e168d8ddba732c4316d1c.

## Retained non-authority and next handoff

`[U]` ACTIVE/current sealed-C revalidation and spec-required trigger-owned pointer publication still need
separately confirmed A-local correction before Stage-6 publisher/product credit. Restore/singleton
no-replace/delete-retention closure needs separately confirmed predecessor bytes before complete Stage-4
B1 restore credit and Stage-6 publication. Decision #61 accepts these explicit limits, not a normative
waiver or authority to add unconfirmed triggers. Other P client, restore UUID, deployment/service policy and
unknown-COMMIT requirements remain with their accepted owners.

`[V]` No compatibility, alias, migration, fallback, fixture parent, predecessor digest input, second opener,
partial publisher, root/shared generation or Stage-8/9 behavior was added. The corrected handoff is
`docs/handoffs/stage-03-c-correction-to-stage-04-20260910.md`. Live plans and the Stage-4 checkpoint now
consume this bounded receipt without changing historical receipts. Continue authorized Stage-4 preparation,
retaining its complete-annex review/whole-SHA and explicit predecessor gates; do not stop merely at the
handoff boundary or falsely resume/complete the product goal.

Reproduction from repository root:

```sh
node docs/research/.verify-stage-03-c-correction.mjs --postimages
git diff --check
```
