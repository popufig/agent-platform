# Remaining implementation execution plan

- **Initial snapshot:** 2026-08-29; execution status last advanced 2026-09-02
- **Working branch:** `feat/assistant-ui-agent-messaging`
- **Planning base:** `docs/remaining-plan-handoff` at `56e3685cd93cc494faa68c5fe3600d5c76c3272a`
- **Packet-preparation handoff worktree:** `docs/remaining-plan-handoff.md` at
  `87df40707111414ac03319559224bf853027c4697735045615872f68a54d56dc`, 887 LF / 67,114 bytes,
  modified and uncommitted at that checkpoint; later authorized status updates are not represented by this
  historical identity.
- **Current implementation head:** `96c58ca27f76a09da3f522cdd62cf1cf167eb092`
- **Purpose:** turn the remaining-plan handoff into a dependency-ordered implementation and verification sequence.
- **Scope boundary:** this document schedules accepted work; it does not accept a new architecture decision.
- **Current Stage authority:**
  [implementation-stage-execution-plan.md](implementation-stage-execution-plan.md) owns the post-D0 Stage
  0–16 boundaries, order, exit criteria and Decision-#58 persistent-goal/handoff protocol. The older
  Stage-0–9 grouping retained below is a historical work inventory, not the current stage model.

The normative source remains [core-principles.md](core-principles.md). The latest accepted entry in
[decisions.md](decisions.md) owns each mechanism, and
[remaining-plan-handoff.md](remaining-plan-handoff.md) owns the detailed work-package inventory. Research
packets are inputs only until their choices are accepted in `decisions.md`.

The confirmed Stage-0 packet binds this plan's preparation-time identity
`306841e9ac073b718c1c8b8967fef97014b953d4f5d359574f9e9250f6d05fd4` at 558 LF / 44,914 bytes. Packet
section 4 authorizes this execution ledger and the handoff/status documents to advance after each reviewed
slice; that table is an immutable confirmation input receipt, not a claim that the mutable plan retains its
pre-execution hash.

Boss subsequently confirmed the independently reviewed D0 successor at exact SHA-256
`a16ebb21fc1dc968602e60f964a9e39d99ea7fc9adebe3808bb537308f61fd91`; the immutable acceptance receipt is
`docs/research/final-v12-r-configured-classifier-static-dispatch-topology-acceptance-receipt-20260902.md` at
`962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d`. Boss then directed a stage
repartition based on executable dependency-complete outcomes rather than progress-report categories. Boss
then confirmed SO01–SO10 at packet
`5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12` and receipt
`818b27479dea45de7eb4b9652919a9c5b8fc6ee5bacbe45ec72569672d91b11c`; Decision #57 records the corrected
Stage 0–16 order. Decision #58 assigns Stages 1–16 to one new persistent roadmap goal while retaining exact
per-Stage receipts/handoffs and every Boss gate. Neither process decision reopens D0 S01–S12.

Evidence markers retain their repository meanings:

- `[V]` verified by current source, an executable result, or a cited measured record;
- `[R]` refuted mechanism or claim;
- `[A]` material choice requiring Boss confirmation;
- `[U]` unverified and blocking the associated completion claim.

## 1. Objective and first principles

The immediate product problem is not merely to make the Web UI exchange model text. It is to make one
authenticated product action travel through one authoritative, auditable and crash-safe path from ingress to
durable Transcript and, when applicable, Workspace publication.

Therefore the implementation order is determined by authority dependencies. The complete executable order is
owned only by [implementation-stage-execution-plan.md](implementation-stage-execution-plan.md). The following
is an authority-dependency sketch, not a second Stage chain:

```text
R schema/API core
  -> Operations/Configuration/Assets and aggregate reopen
  -> P/A plus B1/B2/B3 physical owners and position manifest
  -> configured provider/global classifier
  -> one core publisher, exact reopen and root/shared closure
  -> real identity, authorization and audit
  -> Action, Entry, Navigation and full Turn authority
  -> Workspace, Fleet, lifecycle and resource control
  -> product Web, fresh publication and Docker qualification
  -> Firecracker/O10 Internal Alpha
  -> production effects, stores, topology and scale
```

`[R]` The current Decision #55 assistant-ui feature is not the beginning of a second product authority path.
It is a bounded current-v12, zero-Tool/zero-Skill developer preview. Product composition must replace its
synthetic identity, boot bearer, disposable sidecar Transcript and preview Turn rather than wrap them in a
compatibility layer.

## 2. Current verified baseline

At this snapshot:

- `[V]` `docs/remaining-plan-handoff` exactly matches its fetched remote ref at `56e3685...272a`; the feature
  remote remains at `770cc66...5b28`, while local `feat/assistant-ui-agent-messaging` is one reviewed,
  unpushed evidence commit ahead at `96c58ca...b092`;
- `[V]` exact Decision-#55 commit `770cc66...5b28` records model-only preview gates at message `55/55`,
  React `25/25` and HTTP/Web `17/17`; `[U]` those three gates have not been rerun on local Stage-0 evidence
  commit `96c58ca...b092` after its source/toolchain changes;
- `[V]` committed S0-08 corrected the two-driver R-schema trigger-scope defect; the independently reviewed,
  uncommitted S0-09 working-tree postimages add the bounded current contribution/reopen assertion and make the
  working-tree Registry/Admin policy mainline pass `160/160`. Adjacent Registry aggregate and
  production-runtime gates pass `100/100` and `15/15` at their separately recorded boundaries;
- `[V]` S0-05 closes Decision #52's direct-consumer debt: the codec gate passes 19/19 at test SHA
  `4f7c22...ebc5e`; Operations remains the sole production publication consumer and the audited non-product
  Web service receives only the exact parser binding. Exact-byte Opus 5/high and fresh Fable 5/high reviews
  report P0/P1/P2 zero. Ordered step 7 subsequently implements Decision #54's
  `auditAllBareSpecifierResolution`, trusted package-root normalization, runner wiring and aggregate
  propagation. Literal aggregate totals remain bounded evidence rather than publication authority; see
  [the read-only plan review](reviews/internal-alpha/decision-52-54-owner-boundary-plan-20260829.md). That
  initial supplementary Opus review closed `P0:0 P1:3 P2:4 P3:2 — FAIL`; its findings were incorporated into
  [the selected successor proposal](research/decision-52-54-current-owner-correction-proposal.md), whose
  final supplementary Opus closure is `P0:0 P1:0 P2:0 P3:0 — PASS`. Boss's Stage-0 receipt selects the
  amended semantics, and the step-7 implementation/receipt reviews close the current-byte #54 integration;
- `[V]` Boss selected G1, exact Node `24.15.0` / `@types/node` `24.13.3`, and O8 through the immutable Stage-0
  packet/receipt; Decision #56 records the semantics. Gate 1 remains `[U] HISTORICAL EFFORT UNRECOVERABLE`
  under an explicit process/risk exception; `[V]` the Tool-owner gate passes 6/6 and its required aggregate
  passes 100/100, with exact-byte Opus 5/high and independent Fable 5/high implementation-review PASS records
  at `0fe59840...53aa`; ordered step 7 enforces exact Node/package identities and passes clean-install,
  typecheck, Web-build and host/Linux Gate-2 evidence. O8 remains documentation-only because no request
  surface or builder exists;
- `[V]` S0-08 is committed at `96c58ca...b092` with exact uniform `36cc6d...` source and `11ae323...` test
  postimages; its wrong-reason-protected dual-driver gate passes `11/11` and current-byte Opus/Fable reviews
  pass. `[V]` S0-09 remains an uncommitted, independently reviewed working-tree successor at the exact selected
  R-local reopen/global-assertion postimages: its wrong-reason-protected RED failed only for the missing
  exception; all named gates through Registry mainline 160/160 pass, and current-byte Opus/Fable report no
  P0/P1/P2; see the
  [S0-09 implementation review](reviews/internal-alpha/stage-0-s0-09-r-local-global-closure-20260901.md);
- `[V]` section 4 step 5 binds all nineteen current #39/#40/#49/#50/#51/#53 source/test identities exactly
  to the Stage-0 packet. Fresh Fable 5/high session `9d5837c1-3145-4352-9c8a-87306bb1daec`, result
  `f581f654-9cca-4223-a14e-6418090d052b`, returns P0/P1/P2 zero for all seven slices; #39/#40 retain one
  bounded local-versus-global assertion-scope P3 each, while #49/#50/#51/#53 are P3 zero. The seven named
  gates pass 72/72, 37/37, 46/46, 25/25, 55/55, 294/294 and 73/73 with zero skip/todo; see
  [the exact binding record](reviews/internal-alpha/stage-0-current-byte-fable-binding-20260901.md);
- `[V]` S0-07 phase 1 is implemented: the publication owner gate passes 112/112; independent sealed-source
  reachability and audited-preview semantic tests report before the named #54 failure; Gate 2 is the sole
  staged path at source SHA `22a904...1eaf`; and exact-byte Opus 5/high plus fresh Fable 5/high reviews return
  P0/P1/P2/P3 zero at publication-oracle SHA `4b4116...bc0a` and replacement-oracle SHA `eea335...fb5d`.
  Baseline value importers remain separate from explicit non-product helper/seed/opener exceptions, and the
  raw reader declaration is sealed at 762 bytes / `273d0e...e71`. The two runners, package/Make wiring and
  final seven-path evidence remain ordered after S0-03/S0-06 in section 4 step 7;
- `[V]` S0-05 is implemented: the former 18/19 intended RED is 19/19 with an AST/file-identity exact-consumer
  oracle, importer-aware bare resolution, exact codec surface, exact Web bundle inventory and independent
  REDs for loader/alias/test/symlink/hardlink escapes. Opus 5/high sign-off is
  `P0:0 P1:0 P2:0 P3:1 — PASS`; fresh independent Fable 5/high is
  `P0:0 P1:0 P2:0 P3:4 — PASS`. The bounded P3 residuals and ordered #54/runner dispositions are recorded in
  [the implementation review](reviews/internal-alpha/stage-0-s0-05-codec-consumer-owner-20260901.md);
- `[V]` the current physical-graph audit finds 160 explicit objects across Registry plus the three adjacent
  fragments, but 12 foreign keys still target five parent tables absent from every current final-v12
  `PublicationFragment`; the combined DDL postimage has 49 implicit indexes and 209 schema names, while the
  current Registry contribution assertion rejects it at `160` explicit versus expected `142`. The local
  ordinary-Admin, proof-ledger and Session-execution gates pass `58/58`, `37/37` and `72/72`, respectively,
  but provide no global-publication credit; see
  [the current physical authority graph audit][physical-audit];
- `[V]` the refreshed umbrella steps 1–4 ledger at
  `135b83bf32cfdb8a382921d6252400defdc8dc07a6bf17e5d1e6ed32dd24940e` passed current-byte Opus/Fable
  review. Its D0 successor at `a16ebb21fc1dc968602e60f964a9e39d99ea7fc9adebe3808bb537308f61fd91`
  then passed independent exact-byte review and Boss explicitly selected S01–S12 in receipt
  `962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d`. Decision #57 then corrects the
  impossible post-D0 timing and opens only corrected Stage 1's two-file schema/API drafting; it grants no
  future literal annex, concrete provider/classifier, publisher or product implementation authority;
- `[U]` the acceptance-time v7-oracle preimage remains irrecoverable from repository objects. The reviewed
  current replacement oracle and exact package-root/Node evidence make that historical risk explicit without
  fabricating predecessor bytes. Future literal postimages use the selected current D0 topology and retain
  their own independent review and whole-SHA confirmation gates;
- `[R]` the existing root-preparation snapshots of 34 package scripts and 137 sources are stale for this feature
  branch: committed `96c58ca...b092` and the current working tree both have 63 package scripts and 210 Runtime
  JavaScript/TypeScript-family files under `src`; both also contain the separately classified tracked
  `dist/registry-web/app.js` build artifact and have zero `FINAL_V12_DEPLOYABLE_KIND` declarations;
- `[V]` ordered step 7 records exact selected-Node typechecks and the Web build on the Stage-0 evidence bytes;
  that evidence remains bounded to the reviewed commit and is not product-preview completion credit;
- `[U]` retained `turn-authority` records place the `2/64` result on 2026-08-10. A supplementary plan review
  attributes a rerun to `770cc66` without command output, so there is no current-head credit; the known 62
  setup aborts were `ENOENT` / `INSECURE_STATE_PATH`, not fail-closed security evidence;
- `[U]` the real same-origin browser and second-machine Tailnet journeys for Decision #55 remain unrecorded.

The green preview is usable evidence for its bounded purpose. It supplies zero final-v12 product, milestone
slice 4 or O12 completion credit.

## 3. Delivery protocol for every slice

Every implementation slice MUST use the same protocol:

1. Identify one authority boundary and the accepted decision that owns it.
2. Record any unresolved material choice as `[A]` and obtain Boss confirmation before implementation.
3. Write an independent RED oracle, including rejection, replay, crash and concurrency cases relevant to the
   slice.
4. Implement the smallest fresh-only mechanism that makes that oracle pass. Across every stage, do not add a
   migration, alias, repair path, fallback, or dual reader/writer for a historical Registry, binding, mutation,
   codec or restore interface.
5. Run the targeted gate, adjacent owner gates and the applicable aggregate gate with zero skip/todo.
6. Inspect the worktree and generated artifacts; do not overwrite unrelated user changes.
7. Run an adversarial review against logic, authority provenance, failure atomicity and simpler alternatives.
8. Use Claude Code CLI with canonical `claude-opus-5` and `high` effort for a supplementary adversarial
   plan/code review when available. `[V]` The recorded Claude Code 2.1.236 JSON diagnostic invocation records
   `modelUsage.claude-opus-5.canonicalModel=claude-opus-5`, so `--model opus` is verified to resolve to
   `claude-opus-5`; record the canonical model returned by the invocation. This review does not replace the
   mandatory reviewer.
9. Run the mandatory read-only `claude-fable-5` / `high` review required by the milestone and record it under
   `docs/reviews/internal-alpha/` with the exact bytes, prompts, commands, findings, resolutions and verdict.
10. Correct substantiated findings and rerun the affected gates. No slice closes with an unresolved P0, P1 or
    P2. A P2 may instead become an explicitly accepted stage boundary and then be re-reviewed; P3 is fixed when
    cheap or recorded with a concrete disposition.

No slice is complete because its happy path works. Its negative controls and relevant aggregate must pass on
the exact reviewed bytes.

## 4. Dependency-ordered implementation stages

`[R]` The broad Stage-0–9 grouping below is superseded as an execution-stage model because it placed R/B2,
step-2 Operations, P/A-local and the first physical RED inside legacy group L0, then placed the rest of the
physical graph in one oversized legacy group L1. It remains here only as a detailed historical inventory and to
preserve exact predecessor evidence.

The current executable order is defined in
[implementation-stage-execution-plan.md](implementation-stage-execution-plan.md): Stage 0 authority/tooling
baseline is complete; corrected Stage 1 is the two-file R schema/canonical-pure-API core; Stages 2–16 follow
only after their named vertical predecessor exits. The global classifier is Stage 5 only after Stage-4
physical inputs, and core root/shared publication is Stage 6 only after the complete Stage-5 source cut.
Whole-SHA, F01–F18, RED/GREEN and reviews are internal gates, not standalone stages.

### Legacy group L0 — Truth, decision and gate preparation

**Goal:** make the next implementation decision-complete and independently falsifiable.

Work:

- apply S0-00's explicit continuation scope: unchanged selected semantics/identity, intended-reason RED before
  GREEN, named gates and current-byte Opus/Fable review permit mechanical continuation; changed digests,
  material forks and weakened invariants stop, while D0, step-2 and A-local always retain future whole-SHA
  confirmation;
- `[V]` repair the known live-document drift recorded by the current closure ledger: on 2026-09-01
  `docs/specs/durable-store.md` changed its stale V3/V2-only wording to v4-only with explicit V3/V2 rejection
  and no compatibility reader; `[A]` the separately named refreshed ledger is now under independent
  current-byte review before dependent drafting;
- preserve Gate 1 as exact `[U] HISTORICAL EFFORT UNRECOVERABLE`, apply Boss's accepted G1 process/risk
  exception, and preserve the reviewed exact Tool execution-surface owner gate without relabelling the historical
  effort `PASS`, `FAIL`, `measured`, or `retired uncertainty`; next rerun Gate 2 on selected exact Node
  `24.15.0` and record stable committed-byte evidence for all seven coupled paths: source, two runners,
  package scripts, Make target, publication-kernel owner oracle and v7 source-digest/importer oracle;
- consume G1/N24/O8 only from Decision #56 and the immutable Stage-0 packet/acceptance receipt; implement the
  Tool owner and exact-Node slices in packet order, and keep O8 documentation-only until a named request surface
  or Firecracker builder exists;
- obtain Boss's exact R-schema trigger-target correction receipt from the reviewed
  [postimage proposal](research/final-v12-r-schema-temp-trigger-correction-proposal.md), restore its local
  dual-driver gate to `11/11`, and repeat Opus plus mandatory Fable review on the selected bytes;
- complete the mandatory current-byte Fable reviews required by accepted decisions, including exact-SHA
  bindings for every consumed current #39/#40/#49/#50/#51/#53 source/test path; do not label clean #40/#53
  bytes as dirty postimages;
- obtain Boss's control-plane helper/seed-seam owner decision before changing the committed RED publication-
  kernel allowlist; bind and review that oracle together with the coupled v7 Gate-2 oracle rather than
  attributing the expansion to #52/#55;
- independently review the umbrella current-pin semantic revalidation and obtain Boss's staged confirmation
  that its accepted dependency order still governs current dependent drafts;
- after the standing-instruction scope and all applicable eight current gates are recorded, draft and
  independently review a new current-byte successor to the stale D0 R/configured static-dispatch packet;
  always obtain Boss's exact whole-SHA confirmation of that new identity under D0's own invalidation rule,
  regardless of the continuation-scope ruling, and never edit or confirm the old `604d4cf2...8d37` identity;
- close and exact-pin the P sandbox-profile/model-profile parent source before drafting step-3 A-local bytes;
- complete accepted umbrella steps 1–4 in order: draft step-1 R plus joint R/B2 interfaces, independently
  review and Boss-confirm their exact whole SHA, then freeze them; repeat that review/confirmation/freeze
  sequence for step-2 operational/cross-guard bytes against stable R, first obtaining Boss's explicit
  acceptance of OP-01/OP-04 as external P2 holds and then Boss-confirming the exact step-2 whole SHA without
  inventing digest/root values; choose and draft step-3 A-local exact bytes, then complete step-4 independent
  review, Boss confirmation and freeze;
- choose only the first final-v12 physical slice and promote its reviewed exact choice into `decisions.md`;
- write RED oracles for its exact DDL, postimage, replay/conflict and reopen contract;
- separately record the Decision #55 real-browser and Tailnet journeys when the required browser/network state
  is available; this does not advance product authority.

Exit criteria:

- no implementation input for the first slice remains `[A]` or research-only;
- Gate 1 remains exactly `[U] HISTORICAL EFFORT UNRECOVERABLE`, with Boss's G1 process/risk exception and
  prospective exact Tool inventory evidence recorded; it is never relabelled `PASS`, `FAIL`, `measured`, or
  `retired uncertainty`. Gate 2 must prove that the real Node dependency tree, permissions, gRPC and TLS
  coexist on exact Node `24.15.0`; there is no Node fallback. A Gate-2 failure pauses implementation and
  reopens the accepted architecture rather than becoming schedule variance;
- every accepted decision consumed by the next implementation slice has its mandatory current-byte Fable
  verdict recorded against the exact current SHA of every consumed source/test path, with no unresolved
  P0/P1/P2; supplementary Opus evidence cannot satisfy this condition;
- its independent RED gate fails for the intended reason on the current bytes;
- the durable-store binding text is v4-only, rejects V3/V2 and has been re-pinned in the umbrella drift audit;
- documentation does not claim later work packages as implemented.

### Legacy group L1 — Final-v12 physical authority graph

**Goal:** freeze and implement the complete local physical graph before any global publisher or product route.

Implement one authority slice at a time across:

- service namespace, installation seed and configuration;
- identity, Actor, AuthSession, grants, policy, conversation allowlist with revision CAS and audit attribution;
- Agent assets/configuration and Session genesis/current state;
- assertion consumption, events, Action, attempt and Entry;
- Navigation request/binding/result;
- Runtime route, mutation, recovery, Workspace and Fleet bindings;
- exact retained/global conflict guards and manifest contribution inventory.

Before treating the existing fragments as one slice, close the five absent parent relations identified by the
current physical-graph audit: `mutations`, `route_generations`,
`platform_session_lifecycle_reconciliations`, `platform_transcript_entries`, and
`platform_workspace_manifest_candidates`. The reviewed proposal interprets the accepted package boundaries
as B1 owning route/lifecycle/Workspace, B2 mutation and B3 Transcript, but the accepted packets do not
explicitly name all five current table identities; Boss confirmation of that interpretation and the physical
modules/literal postimages remain unavailable. Do not implement five parent-key stubs or promote fixtures;
follow [the five-parent closure routing proposal][five-parent-proposal]
only after the accepted umbrella's successor-R, Configuration/asset and A-local steps 1–4 close, then close
the coupled Package-B review boundary. Also separate contribution-local assertions from the one
future whole-control-plane exact assertion; the current Registry assertion intentionally rejects the adjacent
18 explicit objects and cannot be reused unchanged as the global manifest.

Each slice includes literal DDL, keys, collations, triggers, pure codec, writer, reader, replay/conflict behavior
and existing-only reopen.

Exit criteria:

- the complete root catalog and exact object inventory are frozen;
- every row has one authority owner and every conflict domain has negative coverage;
- the global manifest input set and deterministic order are exact;
- exact dual-driver DDL, manifest and codec gates pass with zero skip/todo;
- the current mandatory slice review has no unresolved P0/P1/P2.

### Legacy group L2 — One global publisher, initializer and reopen

**Goal:** publish and reopen one exact complete control plane, never a collection of locally green fragments.

Work:

- before `BEGIN`, privately capture the Boss-confirmed OIDC issuer/client/callback/group mapping, deployment
  organization/application inputs and sealed root-secret source required by initialization;
- make `initializeControlPlaneV12` own state-path creation/hardening and WAL/FULL configuration under the
  Boss-confirmed parent-directory, `O_CREAT`-to-`fchmod`, `CONTENDED_WAL_PREFLIGHT` and
  non-retryable-`INSECURE_STATE_PATH` disposition;
- implement the sealed root-secret adapter and initializer-only private capture;
- implement `initializeControlPlaneV12` as the unique fresh creation path;
- publish all schema objects, the database-owned installation seed, distinct configured admission and
  first-administrator GROUP identities with exact action bytes, manifest and completion markers in one
  transaction;
- implement exact-complete ordinary reopen with no implicit creation or repair;
- close concurrent initializer, crash-before/after-commit, unknown `COMMIT`, marker/manifest mismatch and busy
  cleanup schedules.

Exit criteria:

- incomplete, extra, mismatched or independently modified state fails closed;
- initialization is exactly-once in effect under races and uncertain commit outcomes;
- all existing-only product owners reopen the same verified snapshot and exact-compare every seed;
- a database published through either supported SQLite driver reopens zero-write through the other driver and
  every operational role;
- SQL tracing proves no write statement can be prepared or executed after the final authority marker, including
  through retained/reflected capabilities;
- fault injection and SIGKILL cover path creation, WAL handoff, every DDL group, seed, marker,
  before/after-`COMMIT` and response-loss windows.

### Legacy group L3 — Real identity, product authorization and administration

**Goal:** replace synthetic ingress with one real authenticated and audited product control path.

Work:

- implement Actor/AuthSession SQL writers, lookup, revalidation, expiry and revocation;
- implement OIDC authorization-code plus PKCE, callback validation, secure cookies and CSRF;
- consume the initializer-published provider/admission/first-administrator groups through the accepted policy;
- implement the accepted per-action authorization, assertion/fact consumption and reverse audit closure;
- recheck both current conversation-to-Agent allowance and current ACTOR/GROUP/ROLE entitlement in one database
  snapshot/transaction for every interaction; administrator actions remain separately scoped and there is no
  generic `ADMIN` action;
- complete only the accepted Agent create, grants, configuration publication, conversation policy and
  binding-last Session birth operations plus product Agent/Session create/list/open routes. Asset publication,
  Agent update/archive and every other later operation remain blocked on their individual Boss-confirmed
  authorization matrix;
- before activating the first product Agent/Session route, remove the synthetic boot bearer, dev-fixture
  identity and disposable model-only sidecar from that server composition. The bounded developer preview may
  remain only as a separately invoked non-product harness, never as a compatibility ingress.

Exit criteria:

- the production identity/auth composition contains no reachable synthetic Actor adapter or bearer fallback,
  even before product Web routes are activated;
- every interaction proves both independent authorization gates in one snapshot, and every accepted product
  mutation records its actor provenance at commit;
- the dual-gate negative matrix denies both asymmetric cases with zero platform DML, Transcript, model call,
  Sandbox, Workspace or effect;
- no product Agent/Session route is served by a composition that can also reach
  `registry-admin-policy-v12-dev-preview` or `registry-model-only-message-preview-v12` authority;
- revoked, expired, stale, replayed and cross-scope requests fail closed.

### Legacy group L4 — Transcript Action, Entry, Navigation and full Turn/O12

**Goal:** make one product message a durable, fenced full Turn rather than a sidecar provider task.

Work:

- before implementing the product message writer, obtain the accepted product message authorization matrix,
  exact request codec/domain and scope-bound one-use opaque delivery-handle contract; Decision #55's preview
  choices do not satisfy this prerequisite;
- compose final-v12 binding v4, Fleet route ownership, Session/Workspace parents, proof ledger and exact
  existing-only openers before the Turn path consumes them;
- implement the local-O12 route/rotation substrate: a rotate claim may close new admission but cannot change
  an existing RUNNING Turn/Admin, drain/prepare returns `SESSION_BUSY`, and replacement waits for the old Turn
  to finish or for durable abort to win;
- integrate the private pi seam without treating model output or ambient state as authority;
- implement Action, attempt seals, Entry codec and source-ordered publication;
- implement Navigation request/binding/result and commit-then-swap semantics;
- implement begin, renew, stage, finish, abort and reconcile;
- enforce binding v4, owner-first PSE CAS, the 60/15 Alpha lease policy and stale-generation rejection;
- run the parallel-tool positive control on an explicitly provisioned eligible Sandbox/route; if real parallel
  completion, durable source ordering and exact Action attribution cannot be proved through the final graph,
  structurally reject parallel execution. Legacy group L4 does not claim L5's first-tool lazy lifecycle;
- keep durable Transcript ownership in `SessionStorage` and compute ownership in `ExecutionEnv`; neither may
  silently substitute for the other. Add the Boss-confirmed development-time branded-type or
  resolved-type/import-graph lint guard plus a negative fixture that must fail compilation/lint when a sandbox
  `ExecutionEnv` is placed in the Session-storage slot; this guard prevents accidental composition but is not
  runtime authority or provenance;
- atomically publish Transcript and applicable Workspace results;
- implement exact cwd/env operational actions and fenced Workspace checkpoint/restore on the final parent and
  route substrate;
- restore the current `turn-authority` aggregate, including controller crash, ABA, abort, idempotency and
  out-of-order tool schedules.

Exit criteria:

- `turn-authority` is green with zero skip/todo on the exact final-v12 bytes;
- its two-phase rotate schedules cover persisted claim, closed admission, `SESSION_BUSY`, finish-preserves-
  commit and abort-before-replacement at every crash boundary;
- an old, aborted or lease-lost Turn cannot publish current state;
- the SessionStorage/ExecutionEnv misuse fixture fails at the development-time guard before runtime;
- restart/reopen evidence proves Transcript durability is independent of the disposable `ExecutionEnv`;
- M2 remains zero-DML until a separately accepted effect parent exists.

### Legacy group L5 — Workspace, Fleet, lifecycle and resource control

**Goal:** support bounded Tool-bearing Sessions without inheriting historical milestone-slice-3 credit.

Work:

- start `SESSION_LAZY` Sandbox authority only on the first Tool requirement;
- replace the historical restore interface with the attributed restore-operation-first schema-v12 path; do not
  retain a compatibility entry point;
- implement Workspace capture, eviction and recovery through that path;
- on the L4 route/rotation authority substrate, complete physical Fleet provisioning, durable explicit
  rotation application/controller/API/CLI, UP/DOWN scope claims, endpoint-generation uniqueness and
  conditional stale cleanup;
- recompose Fleet crash recovery, lifecycle drain and reconcile through final-v12;
- enforce finite CPU, memory, PID, disk, output, duration, active-Turn, model-call, Runtime-slot and admission
  limits;
- advance a controlled authority clock through the accepted 30-day Workspace expiry boundary, retain the full
  Transcript, reclaim only the eligible Workspace object and restore an explicit clean filesystem rather than
  presenting an empty healthy Session.

Exit criteria:

- model-only Sessions consume no Sandbox quota;
- Tool-bearing Sessions survive the specified crash/restore schedules without stale publication;
- Workspace expiry preserves the full Transcript and makes the expired/clean-filesystem disposition explicit;
- overload produces typed refusal or bounded queueing, never an unbounded resource claim.

### Legacy group L6 — Integrated milestone slice 4 closure

**Goal:** prove that the final authority owners compose, rather than merely pass in isolation.

Work:

- run current owner aggregates on the exact integrated bytes;
- execute the required crash, race, replay, ABA, expiry and recovery matrix;
- complete every mandatory current-byte slice review and the final integrated read-only
  `claude-fable-5` / `high` review; Opus/internal findings are supplementary and do not substitute;
- update the milestone slice 4 review using only reproducible current-byte evidence.

Exit criteria:

- milestone slice 4 is explicitly `PASS` with no historical or preview evidence substituted for final
  composition;
- the final integrated Fable verdict is exact `P0:0 P1:0 P2:0 P3:0`.

### Legacy group L7 — Product Web, operations and Docker functional preview

**Goal:** replace the developer preview with the complete authenticated product journey.

Work:

- connect assistant-ui to final Identity, Action, Transcript, Turn and Workspace APIs;
- implement the accepted message, file, status, resume, abort, restore and Navigation operations;
- complete Agent/configuration/Session administration and current audit/status surfaces;
- implement the Boss-accepted O4 Workspace-expiry warning/pinning UX and explicit
  expired/FAILED/recovering states;
- add health/readiness, metrics, supervisor behavior, backup/restore and operator runbooks;
- provide one private-ingress Docker deployment path with no hand-edited Actor, route or database fixture;
- coordinate backup under a maintenance lease, snapshot SQLite first, copy the versioned immutable bytes,
  verify every current-manifest and `READY` candidate reference before releasing the lease, restore into a clean
  deployment and pass the same resume journey; keep GC grace measured from `orphaned_at` longer than the
  maximum measured backup duration;
- validate loopback and second-machine private-network journeys in a real browser;
- qualify the accepted finite Docker load profile.

Exit criteria:

- one real user can authenticate, create/open a Session, send a message, use an allowed Tool, observe durable
  state, abort/resume/restore and inspect audit evidence;
- a composition negative control proves the product server cannot reach
  `registry-admin-policy-v12-dev-preview` or `registry-model-only-message-preview-v12` authority;
- deployment qualification uses no hand-edited authority fixture, and backup/GC tests prove the accepted grace
  inequality against the measured maximum backup duration;
- the Docker functional-preview checklist passes without claiming Firecracker isolation.

### Legacy group L8 — Firecracker/O10 Internal Alpha

**Goal:** promote the qualified engine-neutral product path to the accepted microVM isolation boundary.

Work:

- accept the fresh Firecracker successor physical schema and publication contract, repeat the L1/L2
  manifest, publisher and reopen closure for it, and fresh-publish a fully reprovisioned database;
- implement the Linux/KVM sandbox-host, jailer, kernel/rootfs, cgroups, seccomp and virtio-blk path;
- implement the accepted O10 AF_VSOCK topology with no Docker fallback;
- run E1–E5, density, failure, restore and adversarial tenant-boundary tests on the dedicated host;
- close the O7 DAX/no-DAX disposition or its explicit measured Alpha carve-out. Enforce Decision #56's closed
  O8 boundary: no virtio-fs or host-side guest-path resolver, no compatibility fallback, and structural builder
  gates when the Firecracker/storage surface exists.

Exit criteria:

- Firecracker receipts are fresh and cannot reuse `DOCKER_PREVIEW` evidence;
- the complete Internal Alpha milestone and measured load profile pass on the declared host shape.

### Legacy group L9 — Production promotion

**Goal:** add production-only external effects, durable topology and measured scale after Alpha.

Work is split into separately accepted streams for brokered credentials/effects/egress, production object
CAS/GC, off-host backup, Postgres O12, cross-host recovery and the 100,000-Session/5,000-HOT qualification.
Capacity and lifecycle thresholds derive from measured distributions, not inventory guesses.

Exit criteria are defined per accepted production stream; Internal Alpha does not imply production readiness.

## 5. Boss decision gates

The following choices MUST stop the named stage until Boss confirms the reviewed options:

| Choice/input | Needed by | Current disposition |
|---|---|---|
| ~~2026-08-20/27 continuation-instruction scope~~ | Stage 0 continuation | `[V]` closed by S0-00: its explicit conditions supersede any broader reading. Unchanged selected slices may continue only after intended-reason RED and named current-byte reviews; changed digests/material forks stop, and D0/step-2/A-local retain unconditional future whole-SHA confirmation. |
| G1 unrecoverable historical-evidence exception | Stage 0 continuation | `[V]` selected by the Stage-0 receipt and recorded in Decision #56. Historical effort remains `[U]`; proceeding is an explicit risk exception, and the required Tool execution-surface owner gate now passes 6/6 before surface expansion. |
| Exact supported Node pin | Stage 0 and Stage 1 continuation | `[V]` Decision #56 selects and ordered step 7 enforces exactly Node `24.15.0` plus exact `@types/node` `24.13.3` in both roots, with no Node 22 fallback. Both clean installs, typechecks, Web build, host/Linux selected-node reruns, and current-byte Opus/Fable review pass. |
| ~~Decision #52 second direct codec-consumer policy~~ | Stage 0 and Stage 1 continuation | `[V]` S0-05 selects Operations as the sole production publication consumer and the Web service as one audited non-product read-only consumer limited to the pure parser. The independent AST/file-identity owner oracle passes 19/19 at `4f7c22...ebc5e`, and exact-byte Opus/Fable reviews report P0/P1/P2 zero. |
| ~~Decision #54 trusted package-root policy~~ | Stage 0 and Stage 1 continuation | `[V]` S0-06 selects exactly the Runtime and committed Registry Web roots plus the pinned dependency/realpath/version rules, combined with N24. Ordered step 7 implements the manifest/lock/installed-root normalization and closes the owner/replacement gate at 25/25 plus publication foundation at 205/205. |
| ~~Control-plane helper and seed-seam owner allowlist~~ | Stage 0 and Stage 1 continuation | `[V]` S0-07 selects Option A and all six semantics; phase-1 independent reachability/audited-preview/direct-owner/raw-use gates and Gate-2 source tracking pass. Step 7 adds phase-2 runners/package/Make and selected-Node execution, rebinding the changed replacement-oracle path. Local evidence commit `96c58ca...b092` contains exactly 20 authorized paths and its commit/receipt Opus/Fable reviews are P0/P1/P2/P3-zero PASS; it is not pushed. |
| ~~Current umbrella dependent-draft pin revalidation~~ | Stage 0 and Stage 1 continuation | `[V]` step 9 applied the v4-only durable-store repair, and the refreshed ledger `135b83...940e` passed independent current-byte review. Its risk boundary remains explicit and it grants no later literal-postimage authority. |
| ~~Exact R local-schema trigger-target correction postimage~~ | Stage 0 and Stage 1 continuation | `[V]` S0-08 is implemented at exact source `36cc6d...` and test `11ae323...`: the independent preimage RED failed on both drivers for the intended missing exception, the named gate is 11/11, R mainline is 159/159, and exact-byte Opus/Fable reviews report no P0/P1. Credit is limited to local attachment/target ownership. |
| ~~R-local reopen complete Registry-contribution closure~~ | Stage 0 and Stage 1 continuation | `[V]` S0-09 is implemented at exact source `a38a4380...c5ffd9` and test `c32242ee...0b64c2`: intended RED, named gates through mainline 160/160, and current-byte Opus/Fable PASS. It reuses the 142-object assertion and remains bounded current-Registry evidence. |
| ~~Current-byte successor to stale D0 R/configured dispatch topology~~ | Stage 0 exit / Stage 5 implementation input | `[V]` successor `a16ebb...1fd91` passed independent review and Boss confirmed S01–S12 at receipt `962eeb...fd0d`. The old `604d4cf2...8d37` identity remains rejected. D0 topology is accepted; complete F01–F18/classifier source implementation remains a separate Stage-5 whole-SHA gate. |
| ~~Stage-order dependency-cycle correction~~ | Stage 1–16 execution order | `[V]` Decision #57 records Boss-confirmed SO01–SO10 at packet `5db50e33...31d12` and receipt `818b2747...1b11c`. It corrects timing only, preserves D0 S01–S12 and grants no later literal-postimage authority. |
| ~~OP-01/OP-04 staged deferral~~ | Stage 2 hold / Stage 6 first closure | `[V]` S0-11 accepts both as external P2 holds. Decision #57 moves their first honest recomputation to Stage 6 after the complete configured-provider/core-composition source exists; later changed snapshots recompute at their owning Stage. |
| Complete Stage-1 R schema/API literal postimage | Stage 1 | `[U]` render and independently review the whole `registry-admin-policy-v12-schema.ts` plus `registry-admin-policy-v12.ts` generation and intended-reason RED bytes; Boss must confirm its exact whole SHA before implementation. No concrete provider, classifier, PI-A-R or opener enters this packet. |
| Exact P sandbox-profile/model-profile parent postimage | Stage 3 | Current sandbox/model bytes are predecessor/golden evidence only. Exact codecs, model/provider fields, retained parent DDL, same-source client provenance, owner paths, importers, roots and shared records remain prechoice and must close before A-local. |
| Remaining exact final-v12 physical graph and literal postimages | Stages 4 and 5 | S0-12 confirms B1/B2/B3 semantic routing and rejects fixtures/historical/five-key stubs as closure. Stage 4 separately reviews/confirms the complete physical parent/position annex; Stage 5 separately reviews/confirms the complete F01–F18/configured-classifier generation. Root-bound B2 shared records remain absent until Stage 6. |
| Stage-6 root catalog and RG8 target contract | Stage 6 | `[U]` the research preparation is non-authority. RG1–RG7 require one independently reviewed whole-SHA branch selection and RG8 requires its own target/probe-helper packet before root/shared/post-D construction. |
| Navigation stale-base disposition and physical source graph | Stages 4 and 8 | Logical O13 is closed; exact physical implementation is not. |
| Per-action product authorization matrices | Stages 7, 8 and 10 | Each action needs separately accepted scope, grant, assertion/fact/audit, success/denial graph, codec and retry semantics. |
| Product message request codec/domain and one-use delivery handle | Stages 8 and 10 | Decision #55 closes only the synthetic sidecar preview; product semantics remain open. |
| OIDC issuer/client/callback/group mapping, deployment inputs and sealed root-secret source | Stages 6 and 7 | The Stage-6 initializer must publish and later exact-compare the group seeds before real Stage-7 OIDC composition. |
| Initializer state-path ownership and contention disposition | Stage 6 | Parent-directory ownership, `O_CREAT`-to-`fchmod` contention, `CONTENDED_WAL_PREFLIGHT` retry policy and non-retryable `INSECURE_STATE_PATH` must close before publisher code. |
| SessionStorage/ExecutionEnv development-time separation guard | Stage 8 | Boss must choose an accepted branded-type or resolved-type/import-graph lint mechanism; it prevents accidental composition but is not runtime authority. |
| Finite Docker/Alpha Session, Sandbox, Turn, model, Runtime and load caps | Stages 9, 10 and 11 | Do not infer them from the #55 sidecar or production inventory targets. |
| O10 guest dial-out versus proved tenant AF_VSOCK denial | Stage 11 | Must be proved on the real Firecracker path. |
| Firecracker successor schema and publication receipt | Stage 11 | Must recompute changed root/shared descendants, repeat fresh graph/publication closure and never reuse `DOCKER_PREVIEW`. |
| O4 expiry warning/pinning UX | Stage 10 | Must close before Docker functional-preview qualification. |
| O5 lifecycle/Workspace rates and distributions | Stage 16 | Must be measured; inventory counts do not provide rates. |
| O7 shared DAX/virtio-pmem or explicit no-DAX carve-out | Stages 11 and 16 | Close before Alpha or accept a measured lower Alpha cap. |
| ~~O8 no-virtio-fs escalation~~ | Future durability | `[V]` closed by Decision #56 with no current code branch. Direct sharing never auto-enables virtio-fs or a host-side guest-path resolver; weakening requires a new Boss decision explicitly superseding #17, a new threat model and executable adversarial evidence. |
| Production credential and effect topology | Stage 12 | M2 remains zero-DML through Internal Alpha. |
| Production object CAS and physical-GC topology | Stage 13 | No Alpha-store relabel or dual object reader/writer. |
| Production off-host backup and restore topology | Stage 14 | Preserve attributed schema-v12 restore semantics. |
| Postgres O12 and cross-host failure topology | Stage 15 | Use one fresh Postgres publication; no online migration or SQLite product digest reuse. |
| Production workload, recovery and capacity targets | Stage 16 | Promotion requires measured finite gates and headroom. |

Only the choice needed by the next bounded slice should normally be requested. O8 was the explicit exception
and is now closed by Decision #56. Later decisions must not be guessed merely to make the plan appear complete.

## 6. Historical review and verification inventory

The table below uses the superseded L0–L9 grouping. Current per-Stage evidence belongs in
`docs/implementation-stage-execution-plan.md` and the latest stage-transition handoff.

| Legacy group | Required primary evidence | Required adjacent evidence |
|---|---|---|
| L0 | G1 exception plus exact Tool-owner RED/GREEN, Gate 2 exact-pin rerun/review on selected Node, decision receipt | named durable-store drift repair, current baseline |
| L1 | exact dual-driver per-owner schema/codec/writer/reopen gate | owner aggregate, manifest contribution check, mandatory Fable review |
| L2 | state-path/WAL plus publisher/initializer/reopen crash-race and post-marker zero-write matrix | cross-driver and every existing-only owner opener |
| L3 | real HTTP OIDC, dual-gate conversation authorization, revocation and no-preview-reachability matrix | Registry/Admin and audit aggregates |
| L4 | full `turn-authority`, rotate/drain and SessionStorage misuse aggregates | pi seam, Transcript and Workspace atomicity/checkpoint gates |
| L5 | lifecycle/Fleet/schema-v12 restore/resource/30-day-expiry schedules | Turn and Registry aggregates |
| L6 | exact-zero-P0/P1/P2/P3 integrated Fable review | all current owner aggregates and slice reviews for milestone slice 4 |
| L7 | real-browser/Tailnet and Docker journey | no-preview-reachability, expiry UX, security headers, backup/restore, load evidence |
| L8 | E1–E5 and Firecracker Alpha journey | engine-neutral regression and density evidence |
| L9 | per-stream production qualification | cross-host recovery and measured scale |

Claude Code review prompts must ask for findings first, ordered by severity, with file/line evidence and a
specific falsification test. A review that only summarizes or approves the design is not sufficient evidence.

## 7. Historical pre-rebaseline progress snapshot

`[R]` This snapshot is retained to explain the predecessor plan. It must not be used to answer current Stage
status. Current status is Stage 0 complete / Decision-#57 correction complete / corrected Stage 1 next and not
started under the canonical execution plan.

| Legacy group | Historical status | Historical next action |
|---|---|---|
| L0 | `[R] RETIRED AS AN EXECUTION GROUP`; its completed baseline work is current Stage 0, while its unfinished R/Operations/P/A-local/global-classifier work is repartitioned into corrected Stages 1–5. D0 `a16ebb...1fd91` is reviewed and confirmed at receipt `962eeb...fd0d`; Gate 1 remains `[U] HISTORICAL EFFORT UNRECOVERABLE` under the accepted risk exception. | Start corrected Stage 1's two-file schema/API packet and do not revive this historical grouping. |
| L1 | `[U] PARTIAL LOCAL FRAGMENTS ONLY`; `[V] CURRENT GRAPH AUDITED`; `[A] FIVE-PARENT SEMANTIC ROUTING PROPOSED`; `[U] R/OPERATIONS WORKING, A-LOCAL PRECHOICE` | After corrected Stages 1–3 freeze their exact outputs, draft/review/confirm Stage 4's coupled B1/B2/B3 physical-parent/position postimage without fixture-parent credit; defer the global classifier to Stage 5 and root/shared records to Stage 6. |
| L2 | `[U] FOUNDATION ONLY` | Wait for the exact graph and manifest inventory. |
| L3 | `[U] LOCAL SCHEMA/CRYPTO ONLY` | Wait for publisher plus concrete OIDC inputs. |
| L4 | `[U] HISTORICAL MECHANISMS ONLY` | Wait for product identity/authorization and final Action graph. |
| L5 | `[U] RECOMPOSITION OPEN` | Wait for full Turn authority. |
| L6 | `[U] NOT PASS` | Wait for corrected Stages 1–10 and close milestone slice 4 inside Stage 10's exact product integration. |
| L7 | `[V] AUTOMATED #55 EVIDENCE ONLY`; `[U] #55 REAL-BROWSER/TAILNET`; `[U] PRODUCT PATH` | Disposition/replace the complete preview/Web consumer set only in corrected Stage 10's exact product composition. |
| L8 | `[U] NOT STARTED` | Wait for Docker qualification and accepted successor schema. |
| L9 | `[U] POST-ALPHA` | Keep out of the Alpha critical path. |

Update this ledger only after the exact completion evidence named above is available.

## 8. Adversarial completion checklist

Before claiming any stage complete, attack at least these failure modes:

1. **Local-green fallacy:** could passing local tables/codecs still leave no single atomic publication path?
2. **Preview/product confusion:** did synthetic identity, sidecar Transcript or preview Turn leak into product
   credit or become a compatibility path?
3. **Stale-authority publication:** can an old generation, expired assertion, revoked Actor, aborted Turn or
   recovered controller publish current state?
4. **Crash ambiguity:** can a crash or unknown commit outcome create a second authority, a partial graph or an
   unsafe retry?
5. **Unbounded resource claim:** can queued work, provider cancellation, subscribers, output, restore or
   lifecycle churn exceed a finite admitted bound?

Correct every reproduced issue, rerun the smallest falsifying gate and then rerun the relevant aggregate. A
plausible explanation without executable evidence is not completion.

[physical-audit]: research/final-v12-current-physical-authority-graph-audit-20260829.md
[five-parent-proposal]: research/final-v12-five-missing-parent-closure-routing-proposal.md
