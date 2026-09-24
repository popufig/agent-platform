# Stage5 committed proof/reference discovery preparation

## Status and exact evidence

[V] Decision #71 remains the accepted scope. These are preparation literals,
not applied runtime postimages, a classifier result or an authorization surface.
The same original goal remains ACTIVE. Stage4 is complete; Stage5 is incomplete.

[V] Fixed 16-query candidate:
`.stage-05-proof-discovery-literals-20260919.mjs`, SHA-256
`79578e8e041bfa93e9bc28769dbc94d844a409a68bdd9c1f42ba76d018e5baab`.
`.stage-05-proof-discovery-render-20260919.mjs` reproduces these exact literals;
its SQL builder is research-only, not proposed production code.

[V] Complete-parent two-driver checks:
`.stage-05-proof-discovery-20260919.test.ts`, SHA-256
`f2f4b703cbae9599a051b9c65377af07b2931767ecd2f9761bca47f6d24cb1ab`.
The targeted run has 12 records (two outer tests, ten nested checks), not 12
distinct dependency families. Together with 151 adjacent records, 163/163 pass,
with zero failures/cancellations/skips/todos. Commands, raw output, 64 input pins
and preservation results are in `stage-05-proof-discovery-20260919.json`, SHA-256
`4361846a193361f2efa8a43773e352eafbc0ce34092cbd251989244400203f6a`.

## Product invariant and ownership

[V] `docs/specs/route-turn-authority.md` section 2.1A and frozen
`session-proof-ledger-v12-schema.ts:44,121` require exact scoped version proofs.
The PSE selector owns the current view; neither maximum version nor a retained
proof by itself selects it. Genesis retains null publisher/reference branches.
The frozen `createPublishedProofHistoryForTestV12` helper actually commits a
Transcript v1 entry/proof and Workspace v1 candidate/proof, while retaining v0.
Its second Session remains at v0. Mutation bases distinguish Turn (T0/W0),
capture Admin (T1/W0) and terminal Admin (T1/W1).

[A] Each statement stays with its source owner when integrated: proof/entry
observations do not grant that owner the PSE, mutation or Workspace operation
reader. This research module groups literals for checking only. The complete
F18 vector must allocate their bodies and fixed recipient identities explicitly.
Provider/root receive neither these native rows nor decoded keys. This adds no
generic resolver, fixed-point engine, second opener or semantic success cache.

| Source relation | Fixed selections | Required separate dependency |
|---|---|---|
| Transcript proof | exact version, publisher, head, Agent, Session | exact publisher; physical head; all entries in the publication |
| Workspace proof | exact version, publisher, manifest, Agent, Session | exact publisher; manifest candidate when non-null |
| Entry | scoped publication version | exact Action/attempt/first-plan and owner mutation; typed references retained |
| Candidate | scoped manifest; scoped publisher mutation | own generation-keyed C, publisher mutation, capture operation, base proof |
| Workspace operation | scoped operation ID | mutation; own nullable C arm; candidate generation and expected proof |
| Mutation | scoped mutation ID | exact base versions and their independently stored pointers |
| PSE | full Session key | its exact selected T/W versions, not a global latest row |

[V] All 16 SELECTs have nonempty controls on both final native graph drivers,
explicit storage/value pairs, bigint version/generation observations, every-bind
negative controls, NULL-bind controls and no JOIN/LIMIT/MAX/storage-rowid. The
read phase uses one transaction on the fixture connection, makes no DML changes,
and leaves the exact schema, foreign-key check and quick_check unchanged.

[V] Candidate generation is retained so its independently stored C can be read
using the already frozen exact-C locator. The publisher's C is not a substitute.
The capture operation has a null own-C arm; the restore operation has non-null
own-C and a null candidate-generation arm. Both are measured separately. A
capture's publisher and candidate still carry their own required C relations.
This corrects the first unpinned 15-query draft, which lacked candidate generation
and the Workspace operation edge. That draft passed its narrower checks; the
correction is preparation repair, not intended RED/GREEN or a changed decision.

## Adversarial checks and explicit limits

1. [V] Wrong-current shortcut: exact PSE versions resolve correctly for both
   Sessions; retained genesis remains independently readable and future version
   2 is absent. There is no MAX/LIMIT query. [U] Non-genesis retained-vs-current
   publication histories and expired/absent non-genesis proofs remain untested.
2. [V] Collapsed independent references: candidate C, publisher C and operation
   C are observed separately after the draft repair. [U] This fixture does not
   contain disagreements between these fields or prove their final semantics.
3. [V] Scope bypass: every key coordinate and cross-Session proof/candidate lookup
   rejects a missing key. [U] This is not production recipient authentication or
   an exhaustive foreign-organization classifier proof.
4. [V] Parent disappearance by JOIN: source and required parent lookups remain
   separate. [U] No malformed/missing-parent storage mutant or composed native
   read/cleanup failure schedule is executed here; the accepted discovery
   failure disposition still governs the future full program.
5. [V] Coverage inflation: the actual committed Transcript fixture contains one
   entry with null parent/leaf/label/compaction references and zero asset refs.
   It does not close non-null ancestry, multi-owner B3 retry, nonzero asset
   transitivity or complete route totality. Lifecycle/retirement physical receipts
   and inherited bootstrap doubles remain synthetic test facts, not production
   capture, Health or removal authority.

## Continuation

[V] All 345 frozen runtime files, the branch, HEAD, index and 140-record runtime
status hash match the predecessor pins; `git diff --check` passes. No Stage5
runtime file is implemented, no native Claude review is running, and no formal
RED/GREEN, aggregate, typecheck or completion credit is claimed.

[A] Integrate these exact paths with existing B1/A/B2/B3 candidates; complete
non-null entry references, multi-owner retry and remaining B1 lifecycle/Fleet
dependencies. Then close the finite all-route selection program and the full
F15/F16/F18 owner/recipient/source/test vector under the accepted semantic order.
No repeated discovery-scope or routine SHA confirmation is needed. The single
applicable Claude review remains a gate on the complete literal package, not on
each bounded preparation artifact.
