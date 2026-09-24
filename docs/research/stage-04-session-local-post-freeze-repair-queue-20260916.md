# Stage 4 — post-freeze ordinary repair queue

## Superseding disposition

[V] The review is terminal. The standing command repair and all eighteen external
findings are dispositioned in the final review-disposition file. Complete locally
repaired annex r2 has SHA-256
eb105305f987f7a5ea2f52e73ec8ea343ec110e9ea3cb036412306787681f643.
Its 74-file aggregate passes 3156/3156 and its seven audit gates pass. Exact test
then source postimages are now applied; formal RED has 28 intended assertions and
smallest GREEN 36/36. Historical failure limitations below remain unchanged.

## Historical pre-disposition queue

[V] The single independent review of the 2026-09-16 r1 annex is running with
its source/context bytes frozen. This queue is separate from those review inputs;
it is not a review verdict or permission to apply runtime postimages.

## Local finding: standing material command omits ten passing aggregate files

[V] Direct comparison of candidate package.json scripts.stage-04-material with
stage-04-session-local-aggregate-20260915-r30.json.args finds 64 standing paths
versus 74 actually executed aggregate paths. No aggregate path is absent from
the candidate/annex; the command is stale, not the recorded execution count.

[U] After the review is terminal, update the existing literal command to the
complete current 74-file set and verify exact set equality. This is an ordinary
test-entry correction inside the accepted scope, not a new mechanism or Boss gate.
Do not edit the candidate while review is running. Include the changed package
postimage in the final locally repaired annex; do not call it externally
re-reviewed PASS.

The ten paths, relative to skeleton/runtime:

- src/platform/session-local-retirement-v12-birth.test.ts
- src/platform/session-local-retirement-v12-capture.test.ts
- src/platform/session-proof-ledger-v12-schema-cross-driver.test.ts
- src/platform/session-proof-ledger-v12-schema.test.ts
- src/platform/session-workspace-v12-proof-authority.test.ts
- src/platform/session-workspace-v12-proof-settlement.test.ts
- src/platform/ordinary-admin-mutation-purposes-v12-schema.test.ts
- src/platform/ordinary-admin-mutation-purposes-v12-schema-cross-driver.test.ts
- src/platform/session-execution-v12-schema.test.ts
- src/platform/session-execution-v12-schema-cross-driver.test.ts

[V] No source/configuration edit or rerun was performed for this finding yet.
The complete 74-file aggregate remains 3,153/3,153 at the reviewed bytes.

## Historical intermittent failures stay disclosed

[R] Preservation r20 retains two prior unexplained executions:
stage-04-session-local-cold-replace-current-target-20260915.json and
stage-04-session-local-aggregate-20260915-r19.json. The first rejected a positive
retirement CAPTURED transition. The second rejected two Session-create setup
handles as outside their commit interval and one positive lazy recovery renewal.
Those observed failures are not intended security REDs. Later passing runs do
not establish their cause or erase them.

[V] Current helpers contain diagnostic snapshots for these paths. No new failure
with those diagnostics occurred in r30. [U] Preserve the original records and
state the remaining causal uncertainty in the review disposition/receipt; do
not add retries, widen production leases or weaken guards to hide a test failure.
