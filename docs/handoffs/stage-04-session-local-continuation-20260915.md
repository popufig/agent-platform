# Stage 4 — Session-local authorization and first proof-closure checkpoint

## Current boundary — Stage4 COMPLETE; Stage5 next, 2026-09-16

[V] Corrected Stage4 physical-owner/API generation is COMPLETE. Receipt:
docs/reviews/internal-alpha/execution-stage-04-completion-20260916.md,
SHA-256 c26d25cb1277739cc145c3d36a2c11d20d9bd3b0aa37953defc0606cf3a412fa.
Next handoff: docs/handoffs/stage-04-to-stage-05-20260916.md,
SHA-256 716e913961030fa2d47101385360ca4b5acac0065568991600d8ede7df9201a0.
These current records supersede earlier in-progress/blocked/review-unused snapshots
below, which remain preserved historical evidence.

[V] Final annex r2 SHA-256:
eb105305f987f7a5ea2f52e73ec8ea343ec110e9ea3cb036412306787681f643.
All 345 repository runtime files equal the selected generation. Formal RED has
28 intended assertions and no unexpected/loader errors; smallest GREEN 36/36;
repository aggregate r2 3156/3156, 74 files; repository audit all seven gates,
including retained Stage1/2 225 and Stage3 115. Current-byte private selections
pass 230/230. Completion evidence SHA-256:
25fe490a6454461b0f3ddae9890bf27405c16aa04cc6aca8efc098c491c036cb.

[R] First formal aggregate's three unexpected failures and diagnostic 750/750
remain retained; subsequent PASS is not causal repair. Historical mixed-native
writer and intermittent-failure limitations, configured-project typecheck scope,
synthetic SQL observations and omitted WARM optimization carry forward verbatim.
No external lifecycle/restore/GC effect or O12/global publication is claimed.

[V] Original goal 01a062c5-41af-7450-9d72-399d28075ad8 stays ACTIVE for Stage5–16.
Stage5 consumes only the exact frozen predecessor/handoff, then resolves its full
F01–F18/C3/PI-A-R generation before literal review and intended RED/GREEN. No
routine SHA reply or ordinary transition pause; new material/external-authority
gates remain. Stage8/9 behavior is not pulled forward. No second-model review.
Reviewed pre-completion spec/parent context is preserved byte-for-byte in
docs/research/stage-04-reviewed-context-before-completion-20260916.json.

## Current state

`[V]` Boss approved dedicated Session lifecycle and recovery parents with complete
functionality, isolated Fleet authority and no Stage-8/9 behavior. Decision #67 records
the approval. The former new-table material gate is closed; no repeated scope review
or ordinary whole-SHA reply is required. Continue ordinary design and implementation
issues inside this scope without asking Boss again.

`[V]` The original goal remains 01a062c5-41af-7450-9d72-399d28075ad8. Latest product query
still returns BLOCKED, independently of the now-closed scope gate. It was not replaced,
completed or re-marked blocked in this turn. In-turn work continued. Product automatic
continuation requires the user-facing `/goal resume` command; available goal tools expose
no resume setter. Do not represent the goal as ACTIVE without a fresh product query.

`[U]` Stage 4 is NOT complete. The four dedicated parent tables are not yet installed in
the draft; their exact integration is current work in
`../research/stage-04-session-local-parent-contract-20260915.md`. No new complete annex,
literal-review PASS, formal repository RED/GREEN, completion receipt or Stage-5 handoff
exists. No external review/test process is still running at this handoff.

## Exact working copy and preservation

`[V]` Continue only in the new isolated successor:
`/tmp/agent-platform-stage4-session-local-20260915/skeleton/runtime`.
It contains 340 files and 12 changed/added paths relative to the frozen 338-file r2.
The full inventory, each changed file's preimage/postimage, whitespace checks and Git
status snapshot are retained in
`../research/stage-04-session-local-preservation-20260915.json`, SHA-256
`d93056080fe85b3dcda8ecc94dce843a9a9efcb0ab1e3e646d9233bbdf925174`.

`[V]` All 261 repository runtime files and all 338 r2 files reverified byte-identical.
Branch `feat/assistant-ui-agent-messaging`; HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`; Git index SHA-256
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`.
r1 and r2 annexes remain unchanged. Repository `git diff --check` passes. No reset,
clean, staging, commit, repository runtime application or unrelated deletion occurred.

## Actual draft changes and evidence

`[V]` New proof authority/settlement tests use complete actual Fleet capture/retirement
ancestry and both SQLite drivers. Synthetic SQL capture/removal receipts are test facts,
not authenticated external effects. The first RED has 8 tests: 2 controls pass and 6
historical-publisher attacks fail for missing rejection. Its first guard yields 60/60.
The second RED has 12 tests: 2 complete controls pass and 10 attacks fail for missing
rejection of unfinished capture or partial publication COMMIT. Its first GREEN yields
72/72 across four files. Original RED/GREEN artifacts remain unchanged.

`[V]` Four new reject-only guards enforce current exact publisher/next version/real
change, PRESENT's same-publisher successful READY capture, PSE next-proof/previous-owner
selection, and selection before publisher terminalization. The proof's new generated
`required_publication_status` has a deferred FK to the actual immutable M terminal key;
genesis remains null. Existing same-Session publisher/candidate identity FKs remain.
No permanent historical-proof-to-READY or PSE-current-version FK is introduced.

`[V]` B1 complete-graph reading now requires the generated genesis field to be null,
with its corresponding complete raw observation contract. New tests are explicitly in
the Stage-3/4 project and excluded from the Stage-1/2 retained project. No fixture parent,
compatibility path, new operational method or seventh data-changing trigger was added.

`[V]` First successor aggregate: 2,304/2,310. Six failures identified literal manifest
counts, physical object counts and B1's missing generated-field contract; these were
repaired. Latest `stage-04-session-local-aggregate-20260915-r2.json` passes **2,310/2,310**,
66 files, no skips/todos, input pins unchanged. Its only subsequent candidate edit was
the retained Stage-1 surface test's exact exclusion count, 167 -> 169; the latest audit
below tests that file at the final current bytes. No aggregate rerun after that one
out-of-aggregate test-only change is claimed.

`[V]` `stage-04-final-candidate-audit-20260914-r5.json` passes all seven checks at current
pins: both complete TypeScript projects; patch-free/network-free byte-identical manifest
regeneration; independent AST exhaustiveness with 12 negative controls; both-driver
physical inventory/statement preparation; retained Stage-1/2 225/225; Stage-3 115/115.
Inventory remains an empty-schema structural check, not operational authority credit.
Manifest: 1,751 positions, 585 manifested physical objects, 38 schema / 337 public /
147 fixed / 589 private contracts. Full installed inventory includes the four metadata
objects: 589 objects and 83 tables. The four dedicated new tables are still absent.

`[V]` Manifest SHA-256:
`27717df08b3dea4fc051af5aac30a54064a48ffe6947a5bac3308300557f19df`,
5,973,410 bytes. This is a draft identity, not a request for Boss confirmation.

## Do not hide the remaining failures

`[R]` Separate old proof-seam tests are NOT green. The same four-file historical adjacent
selection passes 65/67 on immutable r2 and 44/67 on this successor. Two PSE fixture-key
failures predate this turn; new failures expose the changed proof layout/deferred terminal
key and old synthetic parent schemas. See both `stage-04-workspace-proof-adjacent` JSON
receipts. These are not intended security RED and are outside the 66-file aggregate.
Do not amend fake parent tables or delete failing coverage merely to produce a green
number. Port their affected contracts to real parents before the final annex freeze.

`[U]` The current slice also does not yet close purpose-specific EXPIRED/ABSENT birth,
retention event attribution, expiry exclusion/settlement, or legal historical orphan/GC
and honest EXPIRED-return positives. Four parent families still need complete literal
columns/keys/states/source/lease/recovery and both COMMIT directions, with full ordinary
HIBERNATE/RESTORE/ROUTE_REPLACE/ROUTE_RETIRE histories and Fleet-overlap rejection.

## Continue from here

`[U]` Finish the accepted four-family integration and expiry/retention cut in this
successor, using the preserved seventeen scope-review dispositions. Preserve full
functionality, whole-Fleet gates and immutable prior review material. Do not rerun the
old scope review; freeze the new complete source AND tests before its applicable single
claude-opus-5 review. Then close formal intended RED/smallest fresh-only GREEN and every
retained exit, update live plans, write the actual receipt and next-stage handoff, and
continue the same Stages 1–16 goal. None of the remaining ordinary tasks above requires
another Boss scope selection. Never edit candidate/tooling while a job pins its inputs.
