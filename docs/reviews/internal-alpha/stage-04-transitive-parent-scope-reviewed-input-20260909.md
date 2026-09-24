# Corrected Stage 04 — transitive physical-parent supplemental scope packet

**Status:** `[V] PREPARATION AUTHORIZED / [A] RECOMMENDED SCOPE / [U] NOT REVIEWED OR CONFIRMED.`

## 1. Authority, invariant, and precise permission

`[V]` On 2026-09-09 Boss authorized preparing this supplemental scope packet, exhaustively tracing Stage-4
transitive parents, leaving Stage-8/9 behavior implementation in place and retaining whole-SHA confirmation
before implementation. That instruction does not accept this packet, a new decision, DDL, or postimages.

`[V]` Branch is `feat/assistant-ui-agent-messaging`; HEAD and the original handoff commit remain
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`. The index/worktree contain existing Stage-1–4 work. This packet
does not reset, clean, switch, stage, commit, remove, or overwrite any implementation or untracked file.

`[V]` Decisions #57–#59 remain accepted. The earlier immutable scope packet remains
`7b585c06263a3d5a6ab7fd9c9a0552cc009f6a9be3457ca17301fcb5dc9c46ac` (312 LF / 20,229 bytes).
The working annex remains `07b7b2b254649652c6abf5471d1e40f95a7ca182505e168d8ddba732c4316d1c`
(7,849 LF / 431,831 bytes). Its 24 blocks are not a complete, reviewed, or authorized implementation.

`[V]` The product invariant is one control-plane-owned, same-Agent/Session authority graph: B1 genesis must
actually execute against complete physical parents; B2/B3 cannot accept an orphan, foreign owner, stale
route, or fabricated purpose. Workspace bytes and sandbox compute remain separate from that authority.
Neither sandbox state nor a Runtime caller can mint a route, claim, publication, or recovery decision.

`[R]` Five missing FK edges are not five independent optional features. NULL genesis selectors still require
their named parents at SQLite statement preparation. The existing evidence note is
`docs/research/stage-04-transitive-parent-gap-evidence-20260908.md`, SHA-256
`6c99736e5b2a87646b305dea70a3b1cb672daef8d95ab73943a7b75df223a004`. Its dual-driver diagnostic is
`.stage-04-transitive-parent-probe.mts`, SHA-256
`71016955b13288e2ca8c631c02390e9aef977f502e35c6537a5126f8d3f845b1`. Both drivers reported the same five
edges, failed PSE/Workspace-genesis preparation, and made zero row changes. The 124/124 isolated drafting
tests do not contradict that failure and have no real-parent/completion credit.

### Pinned analysis inputs

`[V]` These are raw-file SHA-256 values, not predecessor digests accepted by any runtime reader.
Analysis pins do not confer implementation credit on an uncomposed structural fragment.

| Input | SHA-256 | LF / bytes |
|---|---|---:|
| `docs/decisions.md` | `98c13b633ebfba527856246ca9e28c79ebf45ae72e7b141d48b9f9b68d5b48a8` | 6,281 / 489,073 |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | 334 / 23,399 |
| `session-execution-v12-schema.ts` | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` | 488 / 18,015 |
| `session-proof-ledger-v12-schema.ts` | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` | 333 / 11,572 |
| `ordinary-admin-mutation-purposes-v12-schema.ts` | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` | 402 / 14,347 |
| `deployment-binding-authority-v4-schema.ts` | `655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f` | 81 / 15,446 |
| `scope-command-authority-schema-v12.ts` | `80a718ba1a1bd7b113b25969d9a531f6a665fb6a26efd187d69fcc4cdb536b4a` | 1,014 / 43,100 |
| `rotate-authority-schema-v12.ts` | `51867d4322e53944b9867de1c01c0cb96648bb31f5bbd5658eafe0d0039c46e7` | 1,622 / 75,041 |
| `scope-claim-recovery-authority-schema-v12.ts` | `046872d9c890967afe48760c36394c0b9188792138eeacbfbd36474ed94b5466` | 602 / 25,277 |
| `scope-command-rotate-composition-schema-v12.ts` | `20c8109da98f21d6f882566a518856bf1280d2b9cccb017c408eeae120b50be9` | 120 / 5,705 |

## 2. Recommendation and exact stage boundary

`[A]` Recommended: expand the Stage-4 **physical schema and fixed-reader dependency cut** to the closed
relation families in section 3. Preserve the accepted Stage order. Complete schemas include their real
columns, parent keys, constraints, retained-history guards, typed totality guards, views and trigger-body
dependencies; they are not reduced empty parent tables. Stage 4 still implements only its accepted B1/B2/B3
operations. The additional families gain no public or internal operational writer, daemon/controller,
dispatcher, CLI, HTTP surface, timer, background job, external-effect adapter, or production port minter.

`[A]` A physical schema can include SQL that rejects or atomically constrains a transition without exposing
an application that performs that transition. This distinction must be explicit in the next literal annex:
every trigger that performs DML must have an enumerated target and a structural proof obligation. In
particular, existing rotate/scope-recovery CAS triggers and candidate/allocator coupling are not described as
passive tables. Their literal inclusion needs the scope and annex gates below; no trigger is implemented by
the present preparation permission. Product recovery and candidate-allocation APIs remain Stage 9.

`[A]` Stage 5 retains the configured production provider, port minter and global classifier. Stage 6 retains
the one publisher, root/shared generation and final marker. Stage 8 retains message dispatch, navigation
Result, Turn orchestration, Runtime/pi composition and route fencing behavior. Stage 9 retains candidate
allocation/capture/PUT verification/publication/expiry/GC, lazy activation, hibernate/resume/restore,
Fleet UP/DOWN/ROTATE/recovery, Docker/resource/queue behavior and all their external effects.

`[R]` Reordering Stages, removing FKs, nullable-placeholder parents, loading the historical control plane,
claiming a fixture as final DDL, omitting reverse guards, and running a partial publisher do not solve this
cut. Moving full Stage-8/9 operation implementations forward is neither needed nor authorized.

## 3. Exhaustive semantic closure inventory

`[V]` The starting edges are PSE -> route (prepared and current), PSE -> reconciliation, Workspace proof ->
candidate, and ordinary purpose -> route/reconciliation. Their exact source anchors are PSE lines 167–189,
proof line 138 and ordinary-purpose lines 109–123. Candidate mutation DDL additionally omits accepted
route/claim/reconciliation root interfaces; absence from a diagnostic draft is not permission to omit them.
See route/Turn spec §§2.3–2.4, especially lines 5888–5904 and 6290–6409.

`[A]` The proposed closure below has 25 named relations, **not 25 new implementations**. Seventeen have no
complete fresh standalone owner in the selected input set; eight have existing structural source candidates
that must be consumed or explicitly replaced as complete reviewed literal owners, never credited through
their reduced fixtures. One of the seventeen replaces the uncredited B1 lazy-scope relation as specified in
section 5. This is a relation inventory, not an object/position count or proof that SQL is executable.

Notation: `S` = exact `(org_id, agent_id, session_id)`; `C` = full configuration key including org/Agent;
`G` = same-Session route/generation/sandbox/deployment/C identity; `L` = full typed Session-local
scope/batch/member/route/C/deployment owner tuple; `X` = all thirteen rotate-ownership fields in spec §2.1B.
These are prose abbreviations only. Literal SQL must expand every field, with no short-key substitution.
Dependencies include FKs **and** required same-database guards, views, seals and fixed reads.

### 3.1 Route and lifecycle spine — eight relations

| Relation | Required outward dependencies and closure | Source |
|---|---|---|
| `route_scopes` | PSE for the Session-local branch; selected current batch in `route_batches`; claim guards through `fleet_scope_command_claim`. Exactly one Session-local scope; FLEET branch has NULL Session fields. | spec §2.1A, lines 1080–1188; section 5 below |
| `route_batches` | Scope; Fleet binding; common lifecycle child ref; lazy startup or FAILED-recovery owner; complete member set in `route_generations`; rotate ref X. All three branch matrices and exact declared-member seal. | spec lines 1103–1208, 2900–2912, 3558–3709 |
| `route_generations` | PSE; scope/batch; exact C; complete binding triple/member for FLEET, selected profile and typed L parent for Session-local branches; retained startup/current-pointer comparisons. No partial Fleet selector or short route parent. | spec §2.2, lines 2078–2209 |
| `platform_session_lazy_startups` | M; route; PSE source; C/profile; Workspace proof; exact batch/route/startup L forward/reverse graph; Workspace restore operation; selected lazy recovery. | spec §2.1A, lines 917–1080, 1173–1330 |
| `platform_session_lazy_startup_recoveries` | Same-Session lazy startup, terminal source Turn, future Admin, prepared route/startup/batch, source C/proof/PSE and service principal. Exact current owner tuple and terminal reverse guard. | spec lines 1023–1080, 1330–1353, 6075–6080 |
| `platform_session_lifecycle_reconciliations` | Previous same-Session reconciliation; exact publisher M including source lifecycle/row version; complete ordered refs; PSE nullable selector and boundary edge. | spec §2.1B, lines 1537–1632 |
| `platform_session_lifecycle_reconciliation_refs` | Aggregate plus **all nine** concrete arms in section 4.1. Child-first, aggregate-last exact-set seal; no generic type/id or digest-only parent. | spec lines 1581–1737 |
| `platform_session_lifecycle_recovery_operations` | Previous reconciliation; PSE failed snapshot; future Admin; C/profile/proof; exact scope/batch/route/startup L; Workspace restore operation; service principal. | spec lines 1739–1850; §5.0B |

### 3.2 Startup, Workspace and retirement — nine relations

| Relation | Required outward dependencies and closure | Source |
|---|---|---|
| `prepared_route_startups` | Same-Session G; batch/scope; profile or Fleet binding; proof-selected Workspace source; typed lazy/FAILED-recovery L; X. Complete Docker intent/observation fields, not external Docker calls. | spec §2.2.1, lines 2210–2441 |
| `workspace_operations` | Same-Session M; PSE/proof; candidate when selected; target G; retirement when selected; RESTORE batch/scope/L and C; actor/service attribution; X with separate CAPTURE/RESTORE discriminators. | spec lines 1676–1686, 2299–2353; §2.6 |
| `platform_workspace_manifest_candidates` | Same-Session allocator, capture M and Workspace operation; source proof/base manifest, current G/C/deployment when present; exact generation-owned object key. No `workspace_session_state` selector duplication. | spec §2.6; durable-store §4.2 |
| `prepared_restore_crash_recoveries` | Exact Workspace restore, route/startup, Session/proof/C, scope/batch, service principal and X. Unique restore claim, retained terminal receipt. | spec §2.2.2, lines 2453–2497 |
| `prepared_route_startup_cleanup_operations` | Scope/batch; complete cleanup-route set; terminal restore/recovery receipts; service principal; X. Parent seals the exact ordered children. | spec lines 2499–2565, 1687–1699 |
| `prepared_route_startup_cleanup_routes` | Cleanup parent, Session/G/startup, Workspace proof, optional restore operation and restore-crash recovery, exact terminal-restore matrix. | spec lines 2514–2565 |
| `startup_orphan_recovery` | Same-Session startup/G, terminal batch/scope snapshot, noncurrent compute ownership read, service principal and X; unique route/container pair. | spec §2.2.3, lines 2567–2616 |
| `scope_drains` | Scope/batch, exact common lifecycle child ref, service principal/current deployment, complete retirement set, X. | spec lines 2913–2974, 3558–3709, 5414–5425 |
| `route_retirements` | Drain, same-Session G/PSE, source and captured Workspace proof/candidate, capture operation when applicable, service principal and X. | spec lines 3558–3641; historical non-authoritative shape at `control-plane-authority.ts:1598–1746` |

`[A]` References such as candidate-to-capture-operation and retirement-to-capture-operation are proposed
exact typed closure obligations, not claims that the spec already freezes their FK bytes/timing. The annex
must make each selected direction explicit, preserve the accepted birth order, and demonstrate legal
positive transactions. Historical columns/lease spellings are evidence for an audit, not final tokens.

### 3.3 Fleet common-child and rotate closure — eight existing structural relations

| Relation | Required outward dependencies and closure | Source |
|---|---|---|
| `fleet_scope_command_claim` | Scope; initial lifecycle ref; operation/claim identity and mutable-owner cycles; rotate ref; current singleton; both recovery tables through reverse guards. | scope-command source lines 30–273; composition source lines 38–120 |
| `fleet_scope_lifecycle_child_ref` | Claim; exact batch OR drain; rotate ref for rotate ownership. Dense shared ordinal and concrete-first deferred reverse closure. | scope-command source lines 275–353; spec lines 2930–2974 |
| `fleet_scope_claim_recovery` | Exact claim snapshot; current singleton; route scope; lifecycle-ref absence and matching M absence for no-effect release; rotate recovery through owner reverse guard. | recovery source lines 48–291; spec lines 3290–3320 |
| `fleet_rotate_operation_key` | Deferred exact operation. | rotate source lines 66–73 |
| `fleet_rotate_operation` | Operation key, binding triple, claim identity/current-owner cycles, initial claim ref, recovery and all concrete child evidence through guards/view. | rotate source lines 75–184, 548–813 |
| `fleet_rotate_preflight_filesystem` | Exact rotate ref and immutable request/binding snapshot. Physical intent/evidence only; no filesystem traversal. | rotate source lines 186–233 |
| `fleet_rotate_child_ref` | Operation, common lifecycle ref where applicable, exhaustive concrete-child view below; no late ownership attach. | rotate source lines 235–297, 879–991 |
| `fleet_rotate_recovery` | Operation and claim; singleton deployment; exact dual-owner CAS plus eligibility/reverse guards. | rotate source lines 299–409, 421–681 |

`[V]` `fleet_rotate_concrete_child` is a **view**, not a twenty-sixth relation in the table count. Its source
at rotate lines 993–1080 reads ten concrete tables for eleven child kinds: claim, preflight, drain,
retirement, Workspace operations (CAPTURE and RESTORE), batch, startup, restore recovery, prepared cleanup
operation and orphan recovery. All are above. The eight shared concrete tables also require the full X
columns/CHECK/deferred FK and their sixteen owned triggers (spec lines 3507–3709).

`[V]` The recovery closure cannot stop at that view: scope owner reverse guards read **both**
`fleet_scope_claim_recovery` and `fleet_rotate_recovery`; recovery CAS reads/writes the authority singleton,
claim and operation, and no-effect release also reads scope, common children and mutations. Thus installing
only the claim/rotate tables silently leaves trigger-time dependencies unresolved. The existing structural
owners are audit inputs; their Node-specific installer signatures are not Stage-4 B ports or a second opener.

### 3.4 Already owned boundary leaves — retain, do not recreate

`[V]` The seven complete R publication fragments own their 28 tables and cross-guards
(`registry-admin-policy-v12-publication-contribution.ts:64–92`). They close Session/Agent, exact C/assets,
identity/assertion, service namespace, operation/audit and Web binding dependencies. Read/install the whole
frozen contribution, not a selected table copy. PSE, both proof ledgers and ordinary-purpose local owners
remain byte-pinned; their late guards are separate objects, not edits hidden in those local fragments.

`[V]` Stage 3 owns the complete sandbox/model parents and A-local v4's `fleet_deployment_bindings`,
`fleet_deployment_binding_members`, `local_workspace_restore_operations` and `platform_authority_state`.
Binding members point to Session/C and their binding; binding and restore attribution point to service;
the singleton points to the frozen model/profile and active binding. Include all those owners unchanged,
including the restore row reached by epoch guards; do not use the probe's model-only subset as a full P/A cut.
Stage-3 receipt `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` and handoff
`246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` remain unchanged.

`[A]` The remaining leaves are the already-required Stage-4 M/event/navigation/B1/B2/B3 owners: allocator,
assertion consumption, interaction events, Navigation Request/attempt binding, Action/plan/attempt/Entry and
effect evidence. They must retain all reverse edges and full source bytes. No new navigation Result table
is introduced to satisfy a source-read shortcut.

## 4. Cross-edge completeness and failure schedules

### 4.1 Reconciliation's nine concrete arms

`[V]` Spec §2.1B fixes this exhaustive mapping; nullable arms cannot reduce it to only the arm used by a test.

| Evidence kind | Concrete parent |
|---|---|
| `LAZY_STARTUP` | `platform_session_lazy_startups` |
| `LAZY_RECOVERY` | `platform_session_lazy_startup_recoveries` |
| `ROUTE_STARTUP` | `prepared_route_startups` |
| `WORKSPACE_RESTORE` | `workspace_operations`, RESTORE |
| `WORKSPACE_CAPTURE` | `workspace_operations`, CAPTURE |
| `PREPARED_CLEANUP_ROUTE` | `prepared_route_startup_cleanup_routes` plus its parent operation |
| `RESTORE_CRASH_RECOVERY` | `prepared_restore_crash_recoveries` |
| `STARTUP_ORPHAN_TOMBSTONE` | `startup_orphan_recovery` |
| `FAILED_RECOVERY` | `platform_session_lifecycle_recovery_operations` |

`[A]` For each arm freeze the full Session-scoped key, NULL matrix, allowed entry/exit state, role and
source-digest comparison; reject duplicate/gapped/post-seal refs, wrong kind/Session, invalid digest bytes,
missing parents and invalid FAILED-edge states. Reconstruct the full child tuple on reads, not only digests.

### 4.2 Parent-key and cycle ledger required in the literal annex

`[A]` The annex must list every outgoing FK separately with ordered source/target columns, parent owner and
exact BINARY non-partial key, timing, actions, NULL rule, birth order and reverse/seal owner. Minimum closed
cycles are:

1. PSE owner CAS -> purpose -> M; PSE reconciliation selector -> refs/aggregate -> publisher M snapshot.
2. Lazy child <-> batch/route/startup/Workspace restore, with the accepted lazy deferred cycle.
3. FAILED recovery R first -> route -> batch seal -> startup -> Admin M -> Workspace restore W last;
   R's forward totality is deferred, child-to-R edges immediate. No M-first rewrite.
4. Claim <-> common child <-> batch/drain, and operation <-> claim <-> rotate ref/concrete child.
5. Rotate owner/claim symmetric mutable-owner FKs, with recovery reverse guards and equal successor tuples.
6. Workspace candidate/operation/source proof and allocator coupling; reconciliation aggregate/refs and
   cleanup parent/children are sealed complete sets, not simple one-way FK trees.

`[A]` A topological CREATE TABLE ordering cannot remove these legitimate cycles. Install full tables first,
then local guards/assertions at their declared phase, then cross-guards/views after every target exists.
Preserve rotate-before-scope-recovery installation and the frozen local PSE/proof assertion boundaries.
Only test-only adapters execute the combined diagnostic composition at Stage 4; no marker/publisher is added.

### 4.3 Dependencies that are not FKs

`[A]` The exact dependency ledger must also enumerate every trigger target, trigger-body SELECT/UPDATE/
INSERT/DELETE, view branch, and B1/B2/B3 fixed reader/writer table. Enumerate raw read columns, storage classes,
row cardinality, full stepping, snapshot provenance and owner sealing. Include singleton deployment/profile,
current C/product state, scope claim admission, source/target route and Workspace/proof comparisons, typed
purpose XOR, source event/assertion, both Action seals, and exact-complete/foreign-collision classification.
Do not let a callback-reported boolean or a passing `foreign_key_check` stand in for any of these.

`[A]` A lexical scan is a discovery aid only. SQLite-prepare every frozen fixed statement on both drivers,
including all branches and trigger/view expansion, then execute positive and intended-negative transactions.
An empty-table scan or preparation of just B1's NULL genesis statements is insufficient closure evidence.

## 5. Necessary bounded supersessions proposed, not silently selected

### 5.1 One scope authority, not a second lazy registry

`[V]` The confirmed original Stage-4 packet names `platform_session_lazy_scopes`. The uncredited candidate
declares only Session identity, `SESSION_LAZY`, `IDLE`, epoch 0 and creation time, and rejects every UPDATE
(`session-genesis-v12.ts` candidate lines 37–94). It lacks `scope_id`, current batch and the real scope
parent signatures. The accepted route graph uses one `route_scopes` branch (spec lines 1080–1102).

`[A]` Recommended explicit supersession: the final fresh table is `route_scopes`; B1 owns creation and
verification of its one same-Session `SESSION_LAZY / IDLE / epoch 0` row, while a dedicated physical schema
owner owns the complete table. No separate `platform_session_lazy_scopes`, alias, view, migration or dual
scope row survives. The B1 ten-node semantic graph and binding-last order remain ten nodes: L0 denotes the
real scope row, not an additional node. Exact scope-id encoding and frozen read projection belong in the
literal annex and may not be supplied by a caller. Current candidate/test/manifest references are replaced
only after annex whole-SHA authorization. No Stage-1–3 source is changed by this proposal.

### 5.2 Allocator identity versus future allocation behavior

`[V]` Decision #59 keeps allocator birth at one and defers its increment protocol. Full candidate semantics
in durable-store §4.2 and route §2.6 require BUILDING birth at the exact counter and the one increment to be
coupled; an unconstrained monotonic increment is not accepted.

`[A]` Recommended bounded clarification for the new material decision: Stage 4 freezes and tests the complete
**schema constraint** for that coupling, including any explicitly listed database-local CAS trigger, but
does not implement or expose candidate allocation/capture operations. Stage 9 still owns the transactional
operation API and external workflow. This changes #59's identity-only physical freeze; it cannot be inferred
from the permission to prepare this packet. If this distinction is not selected, the packet cannot claim a
complete final candidate schema merely by omitting its mandatory guards.

### 5.3 Source owners and manifest accounting

`[A]` Proposed new schema-owner files under `skeleton/runtime/src/platform/`:

| Owner | Complete relations |
|---|---|
| `session-route-v12-schema.ts` | `route_scopes`, `route_batches`, `route_generations` |
| `session-lifecycle-v12-schema.ts` | lazy startup, lazy recovery, reconciliation, refs, FAILED-recovery operation (the five exact names in §3.1) |
| `session-startup-v12-schema.ts` | startup, restore-crash recovery, cleanup operation, cleanup routes, orphan recovery |
| `session-workspace-v12-schema.ts` | `platform_workspace_manifest_candidates`, `workspace_operations` |
| `session-retirement-v12-schema.ts` | `scope_drains`, `route_retirements` |
| `session-authority-v12-cross-guards.ts` | no tables; exact cross-owner guards not owned by imported local fragments |

`[A]` Retain the existing four scope/rotate source paths in the pin table as the eight-relation structural
owners, or freeze complete replacement postimages at those same paths when their final contract requires
repair. Their fixtures, generic driver handles and historical installation composition are never imported
as production parent evidence. The annex must show each required replacement, direct import and guard owner;
this scope does not bless present bytes as final. No fresh historical-control-plane wrapper is allowed.

`[A]` Keep Decision #59's sixteen manifest groups/order; extend `B0_SESSION_SOURCE_PARENTS` for the additional
physical owners and their direct inputs, and keep B1's operation/reader/allocator ownership explicit.
Every source, local/cross guard, view, fixed port and test-required export gets its exact appropriate position;
no magic group carries an opaque unenumerated bundle. Recompute the exact count after all literal exports
exist. Neither 71 nor the incomplete draft's 100 is a target. `source_closure` remains owner + direct
production inputs only; root fields remain empty until Stage 6. All changes remain whole-SHA gated.

## 6. Explicit exclusions and why they do not extend the closure today

`[A]` The inventory follows authority dependencies, not every later application that may touch these tables.
The following are excluded from the proposed Stage-4 physical cut unless an exact required FK/guard/port
demonstrates an edge; discovery of such an edge requires a revised packet before its gate, never an implicit
addition after confirmation:

| Excluded item | Disposition |
|---|---|
| Historical `workspace_session_state`, `workspace_manifest_candidates`, `workspace_publications` | PSE + immutable proof + allocator + final prefixed candidate are the selected authorities; no old selector or mirror is retained. |
| Historical `prepared_workspace_restores` | No new helper parent is selected; the full typed Workspace RESTORE operation/L edge supplies authority. No historical convenience relation is imported. |
| Historical `route_compute_failures`, `controller_crash_route_recoveries` | Not reached by the accepted nine-arm reconciliation or eleven-kind rotate graph. Later recovery behavior cannot gain credit from them; any new required retained authority is a separate explicit cut. |
| `workspace_maintenance_lease`, `workspace_backup_runs` | Backup/GC workflow state, not current B1/B2/B3 or listed schema-guard parents. Do not pull their operation implementations forward. Existing A-local restore record remains included. |
| `platform_tree_navigation_results` | Still Stage 8. Stage-4 source/attempt validation must not add a hidden Result dependency. |
| Historical mutation-link fragment, old binding v3, old Transcript/outbox | Replaced final owners only, no parallel install or alias. |
| Docker/Firecracker, object storage/CAS, broker, OIDC, Runtime dispatcher, external APIs | Not schema parents; no side effects, production wiring or completion claims. |

`[U]` Final literal closure is not yet verified: the spec deliberately leaves full DDL/codec/statement bytes
unfrozen. The 25-relation inventory closes the identified semantic families; only the exact full-source
dependency ledger plus dual-driver execution can prove there are no remaining physical dependencies. No
future newly discovered dependency may be hidden in an uncounted stub or asserted as already authorized.

## 7. Review, confirmation, implementation and exit sequence

`[A]` The required sequence is:

1. Complete this packet's adversarial self-audit; one independent read-only `claude-opus-5` scope review,
   ordinary documented repairs, exact review receipt and updated live plans. Do not spend the separate
   annex review on an incomplete scope. No Fable, alternate model or second pass on repaired bytes.
2. Boss confirms the repaired **scope packet whole SHA** and its explicit §5 supersessions. Only then record
   the next accepted material decision (not before) and update affected live spec/plan boundaries.
3. Render a replacement **complete source-and-test literal annex** in isolation, preserving repository
   postimages. Include every owner, SQL object, codec, fixed port, source/edge ledger, test adapter and
   negative control. Finish all remaining B1/B2/B3 graph/replay/carrier repairs; dependency work does not
   erase those obligations. Review that annex exactly once with `claude-opus-5` and repair ordinary findings.
4. Stop for Boss's **separate annex whole SHA**. Scope confirmation does not authorize test/source writes.
5. Apply exact tests first; prove independent intended-reason RED families against preserved diagnostic
   sources/missing owners. Then the smallest exact fresh-only GREEN; no masked import failure, retroactive
   RED, or source-first implementation.
6. Close full schema/table/key/FK/trigger/view/port inventories; both drivers; positive/negative/fault and
   real-parent transactions; retained Stage-1–3/Stage-2 gates; adjacent/aggregate/typecheck/diff and the
   required single-model implementation review. Freeze exact receipt and next handoff before Stage 5.

`[A]` New closure-specific executable gates must cover:

- Complete unmodified frozen R/P/A/PSE/proof/ordinary inputs plus every selected new owner; reject an omitted
  parent, NOCASE/reordered/partial key, extra schema object, TEMP/attached shadow and wrong driver result.
- B1 real genesis with NULL selectors: prepare **and commit** positive; each missing-parent and missing-late-
  guard control must fail for its intended reason. Repeat with all relevant connection PRAGMAs verified.
- All nine reconciliation arms and eleven rotate kinds, wrong Session/route/C/profile/binding/claim/epoch,
  wrong NULL arm, every PK/UNIQUE/partial-UNIQUE replacement conflict and sealed-child omission/addition.
- Legal lazy and FAILED-recovery insertion orders versus M-first, missing final W, one-sided owner transfer,
  stale snapshot, post-birth attachment, wrong terminal state and both recovery-table omissions.
- Scope L0 substitution/duplicate/foreign Session; candidate/allocator skip/reuse/direct increment and
  malformed proof/base tuple; structural tests do not call Stage-9 product workflows or external services.
- Explicit negative reachability: Stage-4 production exports cannot open SQL connections, mint production
  ports, call later dispatch/allocation/recovery APIs, start timers, access object storage or run compute.

## 8. Adversarial preparation review and honest handoff

`[V]` The preparation audit identified five likely false-closure mechanisms and addressed them in this
proposal: stopping at the first three parents (§3); treating the reconciliation aggregate as a leaf (§4.1);
missing rotate-view/recovery-trigger dependencies (§3.3); duplicating the lazy scope or omitting allocator
coupling (§5); and importing historical helpers or claiming schema tests as product behavior (§§2,6,7).

`[U]` No new accepted decision, runtime edit, source/test postimage application, Stage-4 completion receipt,
Stage-5 handoff or external-review PASS is produced by this packet. The historical goal-block observation
is not evidence of current review activity. Preparation permission is fulfilled by producing this packet;
the next work is its one-model review and exact scope checkpoint, followed by the two separate gates above.
