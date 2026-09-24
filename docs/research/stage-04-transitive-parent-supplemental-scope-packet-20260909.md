# Corrected Stage 04 — transitive physical-parent supplemental scope packet

**Status:** `[V] REVIEWED ONCE / ORDINARY REPAIRS APPLIED / [A] RECOMMENDED SCOPE / [U] WHOLE-SHA CONFIRMATION REQUIRED.`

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
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 |
| `docs/implementation-stage-execution-plan.md` (review-time status snapshot) | `76ec4a043f82bc0178bb4d8a8ab09e154af9af2755ebfb2110306b8fd6c6d8a7` | 685 / 44,514 |
| `docs/decisions.md` | `98c13b633ebfba527856246ca9e28c79ebf45ae72e7b141d48b9f9b68d5b48a8` | 6,281 / 489,073 |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | 334 / 23,399 |
| `skeleton/runtime/src/platform/session-execution-v12-schema.ts` | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` | 488 / 18,015 |
| `skeleton/runtime/src/platform/session-proof-ledger-v12-schema.ts` | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` | 333 / 11,572 |
| `skeleton/runtime/src/platform/ordinary-admin-mutation-purposes-v12-schema.ts` | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` | 402 / 14,347 |
| `skeleton/runtime/src/deployment-binding-authority-v4-schema.ts` | `655c1f75b6505da6ffc0420ad75dc98ce7b06bcf9a5403d484ba6d37f21a477f` | 81 / 15,446 |
| `skeleton/runtime/src/scope-command-authority-schema-v12.ts` | `80a718ba1a1bd7b113b25969d9a531f6a665fb6a26efd187d69fcc4cdb536b4a` | 1,014 / 43,100 |
| `skeleton/runtime/src/rotate-authority-schema-v12.ts` | `51867d4322e53944b9867de1c01c0cb96648bb31f5bbd5658eafe0d0039c46e7` | 1,622 / 75,041 |
| `skeleton/runtime/src/scope-claim-recovery-authority-schema-v12.ts` | `046872d9c890967afe48760c36394c0b9188792138eeacbfbd36474ed94b5466` | 602 / 25,277 |
| `skeleton/runtime/src/scope-command-rotate-composition-schema-v12.ts` | `20c8109da98f21d6f882566a518856bf1280d2b9cccb017c408eeae120b50be9` | 120 / 5,705 |

`[V]` The execution-plan pin is the status-only snapshot read during review, before recording this review's
result. Subsequent status updates do not change accepted Stage boundaries; its historical pin is not a
requirement to overwrite the live plan. Every source/spec/decision pin remains current at this checkpoint.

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

`[A]` This explicitly proposes removing the physical-parent construction clause from Stage 8's current
internal order (`implementation-stage-execution-plan.md:385`): that Stage consumes, rather than recreates,
Stage-4 Fleet-route and Session/Workspace parents, while still composing the behavior and existing-only
openers. Stage 9's candidate/manifest durability clause at line 409 retains operation/workflow qualification,
not a second schema owner. These boundary edits occur only after scope confirmation, never as review-status
updates. The already completed Stage-3 binding bytes are consumed unchanged.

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
section 5. Of those seventeen, eight already have partial X-fragment ownership and two also have named
scope-command guards; section 5.4 assigns each object exactly once. Thus the split is full standalone
structural owners versus missing complete owners, not "eight owned, seventeen wholly unowned".
This is a relation inventory, not an object/position count or proof that SQL is executable.

Notation: `S` = exact `(org_id, agent_id, session_id)`; `C` = full configuration key including org/Agent;
`G` = same-Session route/generation/sandbox/deployment/C identity; `L` = full typed Session-local
scope/batch/member/route/C/deployment owner tuple; `X` = all thirteen rotate-ownership fields in spec §2.1B.
These are prose abbreviations only. Literal SQL must expand every field, with no short-key substitution.
Dependencies include FKs **and** required same-database guards, views, seals and fixed reads. The Source
column identifies evidence for a proposed obligation; it does not claim that each full physical shape or
direction is already accepted SQL.

### 3.0 Unselected physical base shapes and table forms

`[V]` Eleven of the seventeen missing complete owners have an exact-name historical full DDL baseline in
`skeleton/runtime/src/control-plane-authority.ts`. That excluded baseline is not final authority. Several
have substantial logical projections in the spec, but none thereby has frozen complete final SQL. The
candidate additionally has a differently named historical predecessor. The five remaining lifecycle
relations have logical declarations only. This is the actual size of the physical-selection surface.

`[A]` Recommended table forms are below: R means `STRICT` with rowid, W means `STRICT, WITHOUT ROWID`.
Every logical identity column is explicitly NOT NULL except the selected nullable arms; a rowid table's
TEXT primary key cannot inherit SQLite's nullable-PK loophole. The eight existing full structural relations
retain their current STRICT rowid form. The choices below are proposals, not measured performance claims;
the retained physical-layout benchmark gate still precedes final literal freeze.
An adverse benchmark does not silently select another table form; a material form change reopens the gate.

| Missing complete relation | Logical authority available | Excluded historical DDL line | Form |
|---|---|---:|---|
| `route_scopes` | additions/branch/keys at spec 1080–1102; claim counter at 5383–5384 | 1390 | R |
| `route_batches` | additions at spec 1103–1208 and 2896–2912 | 1398 | R |
| `route_generations` | logical projection at spec 2078–2209, not full final SQL | 1411 | R |
| `platform_session_lazy_startups` | logical declaration at spec 917–1021 | none | R |
| `platform_session_lazy_startup_recoveries` | logical declaration at spec 1023–1057 | none | R |
| `platform_session_lifecycle_reconciliations` | logical declaration at spec 1548–1579 | none | R |
| `platform_session_lifecycle_reconciliation_refs` | logical declaration at spec 1581–1632 | none | W |
| `platform_session_lifecycle_recovery_operations` | logical declaration at spec 1743–1848 | none | R |
| `prepared_route_startups` | substantial logical projection at spec 2216–2301 plus X | 2128 | R |
| `workspace_operations` | additions at spec 2308–2353 plus digest field sequence at 1676–1686 | 2066 | R |
| `platform_workspace_manifest_candidates` | semantic/key/claim requirements at spec 1447–1469, 7040–7089 and durable-store §4.2 | 1992, different unprefixed name | W |
| `prepared_restore_crash_recoveries` | logical projection at spec 2453–2484 plus X | 1817 | R |
| `prepared_route_startup_cleanup_operations` | logical projection at spec 2500–2512 plus X | 2295 | R |
| `prepared_route_startup_cleanup_routes` | logical projection at spec 2514–2543 | 2352 | W |
| `startup_orphan_recovery` | logical projection at spec 2578–2597 plus X | 2493 | R |
| `scope_drains` | additions at spec 2913–2928 plus X/retirement semantics | 1543 | R |
| `route_retirements` | typed child/X and capture/compute-loss semantics | 1598 | R |

`[A]` The final base columns, names/types/order, conflict domains, guard split and SQL are explicit annex
selections, not inferred from scope acceptance or copied from historical DDL. Each baseline column gets an
accepted-target retain/replace/exclude disposition. Missing accepted semantics or a genuinely new mechanism
is a material fork; ordinary selection of exact bytes within the accepted contract is annex work and still
requires the separate annex whole SHA. Do not import the historical fragment to implement this table.

### 3.1 Route and lifecycle spine — eight relations

| Relation | Required outward dependencies and closure | Source |
|---|---|---|
| `route_scopes` | PSE for the Session-local branch; selected current batch in `route_batches`; claim guards through `fleet_scope_command_claim`; positive NOT NULL `next_command_claim_epoch`. Exactly one Session-local scope; FLEET branch has NULL Session fields. | spec §2.1A, lines 1080–1188, 5383–5384; scope-command source 749–752; section 5 below |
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
| `platform_workspace_manifest_candidates` | Same-Session allocator, capture M and Workspace operation; source proof/base manifest, current G/C/deployment when present; exact generation-owned object key; BINARY `UNIQUE (org_id, agent_id, session_id, manifest_id)` distinct from generation PK; current-proof READY reverse guard. No `workspace_session_state` selector duplication. | spec §2.1A lines 1447–1469 and §2.6; durable-store §4.2 |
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
| `fleet_rotate_operation` | Operation key, binding triple, claim identity/current-owner cycles, initial claim ref, recovery and all concrete child evidence through guards/view. | rotate source 75–184; `fleet_rotate_operation_recovery_reverse_guard`, `fleet_rotate_operation_recovery_eligibility_guard`, `fleet_rotate_operation_terminal_release_claim` |
| `fleet_rotate_preflight_filesystem` | Exact rotate ref and immutable request/binding snapshot. Physical intent/evidence only; no filesystem traversal. | rotate source lines 186–233 |
| `fleet_rotate_child_ref` | Operation, common lifecycle ref where applicable, exhaustive concrete-child view below; no late ownership attach. | rotate source lines 235–297, 879–991 |
| `fleet_rotate_recovery` | Operation and claim; singleton deployment; exact dual-owner CAS plus eligibility/reverse guards. | rotate source 299–409; `fleet_rotate_recovery_snapshot_exact`, `fleet_rotate_recovery_dual_owner_cas`, `fleet_rotate_recovery_transition` |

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
frozen contribution, not a selected table copy. PSE, the two proof relations in one pinned owner, and the ordinary-purpose local owner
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

`[V]` The existing installer chain is more specific than "tables then guards":
`installRotateAuthoritySchemaV12` first asserts its binding parent and all eight complete shared concrete
tables, including X columns/CHECK/FK; within its savepoint it creates the five rotate tables, invokes the
nested scope-command installer, creates the concrete-child view, installs its base/shared triggers, asserts
and releases. Only then can scope-claim recovery assert rotate and install its table/triggers/composition.
See rotate source 1572–1601 and scope-claim recovery source 555–585. Its current binding assertion is also
the historical binding-schema import, not automatic evidence for the frozen Stage-3 v4 parent.

`[A]` Preserve that chain in the driver-neutral replacement selected in §5.3: complete fresh R/P/A v4 and
shared concrete table contracts -> rotate tables -> nested scope-command objects -> view/rotate guards ->
scope-recovery/composition -> remaining explicitly ordered cross-guards. Preserve the local PSE/proof
installation-only assertion phases. No early PSE or owner DML is permitted before all dependencies exist.
The annex must replace the historical binding assertion/import with the exact frozen A-local v4 contract,
not weaken it or add a v3 fallback. A topological table list cannot remove the valid deferred cycles.
Only inline test-only adapters execute the combined Stage-4 diagnostic composition; no marker/publisher is
added, and no raw driver surface crosses into B1/B2/B3.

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

### 4.4 Enumerated data-changing schema paths and the no-operation boundary

`[V]` The first five rows below are named retained trigger contracts; the sixth is the accepted candidate
allocation coupling. `[A]` The proposed annex must account for exactly these additional data-changing
paths, with the explicitly proposed split name for the candidate AFTER INSERT below. Additional DML in a
guard cannot be smuggled in as a harmless validation helper. Existing B1/B2/B3 and frozen R/P/A triggers keep
their own complete inventory; this table does not rename them or claim to enumerate their internal DML.

| Trigger | Subject -> DML target | Exact structural effect / why it is not an exposed workflow |
|---|---|---|
| `platform_session_lifecycle_reconciliation_enter_terminalize_admin` | AFTER INSERT reconciliation -> UPDATE `mutations` | The sealed exact entry-boundary aggregate alone terminalizes the displaced RUNNING lazy-recovery Admin by exact CAS; no free-standing finish API. Spec 1955–1957, 1970–1979. |
| `fleet_scope_claim_recovery_resume_cas` | AFTER INSERT claim recovery -> UPDATE `fleet_scope_command_claim` | The retained exact eligible recovery snapshot installs its declared successor owner; no controller/timer is created. Recovery source 202–239. |
| `fleet_scope_claim_recovery_release_cas` | AFTER INSERT claim recovery -> UPDATE `fleet_scope_command_claim` | Exact no-effect release requires scope snapshot, no lifecycle child and no claim-owned M; no expiry scheduler. Recovery source 240–291. |
| `fleet_rotate_recovery_dual_owner_cas` | AFTER INSERT rotate recovery -> UPDATE `fleet_rotate_operation` and `fleet_scope_command_claim` | Both successor owners change atomically under exact recovery authority; not an application takeover entry point. Rotate source 499–545. |
| `fleet_rotate_operation_terminal_release_claim` | AFTER UPDATE operation -> UPDATE `fleet_scope_command_claim` | Exact operation terminalization releases its own matching claim; there is no Stage-4 rotate executor. Rotate source 788–811. |
| `workspace_candidate_generation_advance` (proposed literal name) | AFTER INSERT `platform_workspace_manifest_candidates` -> UPDATE `platform_workspace_generation_allocators` | The successful guarded BUILDING birth consumes exactly the old counter and advances it once; no allocation/capture/PUT API is exposed. Spec 7070–7089; durable-store 186–193. |

`[A]` The paired `workspace_candidate_generation_birth` BEFORE INSERT guard and allocator monotonic guard
prove the exact current capture owner and consumed old value. The separate proposed
`workspace_candidate_current_proof_reverse_guard` is reject-only: BEFORE UPDATE of candidate state, reject
departure from READY while selected by the current Workspace proof. It performs **no detach, proof INSERT,
pointer UPDATE or publication**; spec 1467–1469 requires the already completed proof detach to precede it.

`[A]` Stage-4 production B1/B2/B3 exports cannot initiate these lifecycle/claim/rotate/candidate workflows.
No Stage-4 export may terminalize the displaced Admin directly; the only schema path is exact sealed
refs/aggregate insertion, exercised by private structural test transactions. The aggregate's exact-set and
publisher guards must reject incomplete/fabricated authority even from raw SQL tests. Later Stage-9 writers
and their trusted authorization are still required to make any such workflow operational. Structural
trigger tests have no lifecycle-product or external-effect completion credit.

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

`[A]` The complete scope must expose all three BINARY parent candidates: `(scope_id)`,
`(scope_id, scope_kind)` and `(scope_id, scope_kind, org_id, agent_id, session_id)`, plus the exact partial
Session-local uniqueness from spec 1090–1094. The explicitly accepted scope-id-only claim FK is valid;
"no short-key substitution" forbids replacing a required Session composite, not this separate interface.
The old B1 unconditional lazy-scope UPDATE prohibition does not transfer to the new table. The route schema
owner freezes immutable identity plus the full state/epoch/current-batch and counter guard matrix. The
no-effect recovery fixed read must see exact `scope_id`, `state`, `epoch`, `current_batch_id`
(scope-recovery source 270–275; spec 4565–4569), not a B1 epoch-zero proxy.

### 5.2 Allocator identity versus future allocation behavior

`[V]` Decision #59's confirmed correction packet §3.5, lines 180–182, keeps allocator birth at one and defers
its increment protocol. Full candidate semantics
in durable-store §4.2 and route §2.6 require BUILDING birth at the exact counter and the one increment to be
coupled; an unconstrained monotonic increment is not accepted.

`[A]` Recommended bounded clarification for the new material decision: Stage 4 freezes and tests the complete
**schema constraint** for that coupling, including any explicitly listed database-local CAS trigger, but
does not implement or expose candidate allocation/capture operations. Stage 9 still owns the transactional
operation API and external workflow. This changes #59's identity-only physical freeze; it cannot be inferred
from the permission to prepare this packet. If this distinction is not selected, the packet cannot claim a
complete final candidate schema merely by omitting its mandatory guards.

`[A]` There is also a distinct scope claim allocator: `route_scopes.next_command_claim_epoch` is positive
INTEGER NOT NULL (scope-command source 749–752; spec 5383–5384). B1 explicitly inserts literal `1`, with
no schema default, no caller override, and no `MAX()` recovery. Scope epoch is independently `0` at L0;
current batch is NULL. The schema owner freezes claim-counter monotonic/no-reuse and exact consumption
guards, but Stage-9 Fleet admission owns allocation/advance transactions. A Session-local scope cannot
admit a Fleet claim or advance this Fleet claim counter. The extra field belongs to the existing L0 node,
not a new B1 authority row.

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

`[A]` Select the reviewer-recommended driver-neutral replacement direction, at the four existing scope/rotate
source paths in the pin table. The three installer/assertion owners must freeze one minimal schema-install
read/write facade sufficient for their fixed installation/assertion sequence, with exact inline test-only
adapters over both drivers. The dependency-free composition module retains sole SQL-object ownership and
is included as a complete literal postimage; it does not acquire a driver or opener. No structural cast of
better-sqlite3 to `DatabaseSync`, duplicated SQL installer or generic handle passed to B roles is accepted.
The annex freezes complete signatures, methods and implementations, not an unbounded escape facade. It
must replace historical binding assertions with the exact v4 parents, preserve X/common-child contracts,
and rerun every retained scope-command/rotate/recovery and adjacent gate after changing these owners.
This choice changes no Stage-1–3 bytes and grants none of the current structural fragments completion credit.

`[A]` Replacement assertions must test the accepted final branch matrix, not retain an incompatible blanket
fixture shape. For example, the current scope-command parent assertion expects NOT NULL claim fields on
`route_batches` (source 756 onward), whereas the complete Session-local batch arms have no Fleet claim.
The replacement proves full non-null exact common-child linkage for FLEET and an exact absent Fleet arm
plus typed L owner for Session-local batches. It neither requires a fabricated claim nor weakens the FLEET
branch. Both branches need positive and negative structural controls.

`[A]` Existing reduced-parent suites (scope-command test lines 28–73; rotate test lines 286–292) remain
explicitly non-crediting historical/local controls unless their complete test postimages are rewritten to
use the final owners. Passing them is regression evidence only; a separate full-real-parent suite on both
drivers is mandatory and cannot be substituted by their test counts. No historical-control-plane wrapper,
fixture parent, runtime opener or provider is introduced.

`[A]` Keep Decision #59's sixteen manifest groups/order; extend `B0_SESSION_SOURCE_PARENTS` for the additional
physical owners and their direct inputs, and keep B1's operation/reader/allocator ownership explicit.
Every source, local/cross guard, view, fixed port and test-required export gets its exact appropriate position;
no magic group carries an opaque unenumerated bundle. Recompute the exact count after all literal exports
exist. Neither 71 nor the incomplete draft's 100 is a target. `source_closure` remains owner + direct
production inputs only; root fields remain empty until Stage 6. All changes remain whole-SHA gated.

### 5.4 Unique object ownership for shared tables and binding-last completeness

`[A]` The owner in the second column emits the full table exactly once, including its thirteen X columns,
exhaustive branch CHECK and direct deferred X FK. The rotate owner asserts that exact embedded fragment
and alone emits the two named X guards in the third column. Embedding a fragment in its caller-owned full
table is not two competing table owners. The six new schema files must not independently emit those guards.

| Shared concrete table | Full table owner | Rotate-owned guards (exact suffixes on table name) | Additional scope-command-owned guards |
|---|---|---|---|
| `scope_drains` | `session-retirement-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | `scope_drains_scope_claim_link_immutable`, `scope_drains_retained` |
| `route_retirements` | `session-retirement-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `workspace_operations` | `session-workspace-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `route_batches` | `session-route-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | `route_batches_scope_claim_link_immutable`, `route_batches_retained` |
| `prepared_route_startups` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `prepared_restore_crash_recoveries` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `prepared_route_startup_cleanup_operations` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |
| `startup_orphan_recovery` | `session-startup-v12-schema.ts` | `_rotate_ownership_immutable`, `_rotate_owned_retained` | none |

`[A]` Other local guards belong to the full table owner; genuinely cross-owner guards belong to
`session-authority-v12-cross-guards.ts` only when no retained fragment already owns them. Global inventory
rejects duplicate names/emission and missing guards. In particular the new route/retirement owners do not
re-emit `route_batches_retained` or `scope_drains_retained`. Conditional rotate-retention guards remain
separate named objects even where unconditional retention is also required; do not silently merge the
selected structural inventory.

`[V]` Frozen R object 089, `web_session_bindings_session_authority_complete`, presently proves the R-local
operation/assertion/audit/Session graph (`registry-admin-policy-v12-schema.ts:2539–2590`), not the full B1
ten-node graph. `[A]` Select a separately named additional BEFORE INSERT trigger,
`web_session_bindings_b1_genesis_authority_complete`, owned only by
`session-authority-v12-cross-guards.ts`. It independently proves both genesis proofs, exact PSE, one real
SESSION_LAZY scope at its explicit birth values, allocator-at-one and SESSION_CREATED audit. It depends on
no relative firing order with R object 089. Both must pass before the binding seals the graph. R object 089
is not edited, replaced, disabled or shadowed. Replacing it instead would change the frozen Stage-1 pin and
require explicit predecessor supersession plus Stage-1/2 reruns; that alternative is not selected here.

### 5.5 Content changes to already accepted Stage-4 relations

`[A]` This supplement is not merely additive table installation:

- B1 replaces the diagnostic lazy relation with the real scope node and its expanded raw projection; its
  allocator gains only the explicitly selected schema coupling in §4.4, not an exposed allocation API.
- The complete `mutations` postimage must include its four claim-link fields and FK to
  `fleet_scope_lifecycle_child_ref`, full ten-column Session/route/sandbox/deployment/C FK, previous-
  reconciliation FK, and BINARY `UNIQUE (org_id, agent_id, session_id, turn_id,
  expected_lifecycle_state, expected_row_version)`. Scope no-effect release reads its exact claim id/epoch.
- The six claim-link guards are `mutations_claim_owned_parent_running`,
  `mutations_scope_claim_parent_immutable`, `mutations_claim_owned_retained`,
  `mutations_claim_owned_status_terminal`, `mutations_authority_identity_immutable`, and
  `mutations_phase_exclusive_immutable`. Their exact cross-table reads and purpose XOR/reverse guards
  belong in the same complete mutation/cross-guard annex; the historical mutation-link owner is excluded.
- B2/B3 readers, test adapters, source/position manifests and cross-guards must use the complete new parent
  signatures without a short-key or count-only substitute. No new Action kind, navigation Result, dispatcher
  or effect-transition graph is selected; Decision #59's effect edges remain exact.

`[V]` These obligations follow the already accepted root semantics at spec 5889–5903, 6293–6294 and
6325–6335, but their full physical integration is still `[U]`. The new scope records the changed physical
content explicitly rather than claiming the abbreviated draft already fulfilled those interfaces.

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
   ordinary documented repairs, exact review receipt and **status-only** live-plan updates. Do not spend the separate
   annex review on an incomplete scope. No Fable, alternate model or second pass on repaired bytes.
2. Boss confirms the repaired **scope packet whole SHA** and its explicit §5 supersessions. Only then record
   the next accepted material decision (not before) and update affected live spec/plan boundaries, including
   the Stage-8 parent-construction and Stage-9 candidate-schema clauses named in §2. No such boundary edit
   occurs at step 1.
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
  guard control must fail for its intended reason. Verify `foreign_keys=1`, `recursive_triggers=1`,
  `ignore_check_constraints=0`, `defer_foreign_keys=0`, `trusted_schema=0`, and the role's exact query-only
  state before every authority transaction. A sacrificial `defer_foreign_keys=1` control must demonstrate
  that nominally immediate edges would otherwise be deferred, not count as a passing supported driver mode.
- All nine reconciliation arms and eleven rotate kinds, wrong Session/route/C/profile/binding/claim/epoch,
  wrong NULL arm, every PK/UNIQUE/partial-UNIQUE replacement conflict and sealed-child omission/addition.
- Legal lazy and FAILED-recovery insertion orders versus M-first, missing final W, one-sided owner transfer,
  stale snapshot, post-birth attachment, wrong terminal state and both recovery-table omissions.
- Scope L0 substitution/duplicate/foreign Session; candidate/allocator skip/reuse/direct increment and
  malformed proof/base tuple; structural tests do not call Stage-9 product workflows or external services.
- Explicit negative reachability: Stage-4 production exports cannot open SQL connections, mint production
  ports, call later dispatch/allocation/recovery APIs, start timers, access object storage or run compute.
  Include the Admin-terminalizing path in §4.4: no direct terminalization or facade bypass outside the exact
  sealed reconciliation insert; no Stage-4 operational route exposes that insert workflow.

## 8. Adversarial preparation review and honest handoff

`[V]` The preparation audit identified five likely false-closure mechanisms and addressed them in this
proposal: stopping at the first three parents (§3); treating the reconciliation aggregate as a leaf (§4.1);
missing rotate-view/recovery-trigger dependencies (§3.3); duplicating the lazy scope or omitting allocator
coupling (§5); and importing historical helpers or claiming schema tests as product behavior (§§2,6,7).

`[U]` No new accepted decision, runtime edit, source/test postimage application, Stage-4 completion receipt,
Stage-5 handoff or external-review PASS is produced by this packet. The historical goal-block observation
is not evidence of current review activity.

`[V]` One read-only `claude-opus-5` scope review completed on pre-repair packet
`9cde0fe9d4e12783570d0b40cbbbdcc4b3151f68fbdc0c9108639c14e4f40d6a` (356 LF / 31,282 bytes), session
`3fe287c6-951e-40b4-83bc-7b79170af8d0`, result `a6a3e7fc-6623-4a44-a9b3-9859c5165215`, with
`P0:2 P1:5 P2:8 P3:4`. Its nineteen findings are dispositioned in
`docs/reviews/internal-alpha/stage-04-transitive-parent-scope-review-20260909.md`. The reviewer accepted
the 25/17/8 inventory and found no hidden Stage-8/9 operation; it required the disclosures/ownership and
gate repairs now present. The repaired packet was not re-reviewed; no second substantive review or Fable
review was requested. The receipt separately records CLI-reported auxiliary-model usage, rather than
claiming every internal CLI call used Opus. This is not a zero-finding PASS on repaired bytes.

`[U]` Preparation and the one scope review are complete. The next retained input is Boss's exact repaired
scope whole SHA selecting these proposals and authorizing the next accepted decision plus isolated complete
annex preparation/review. The later annex whole-SHA gate remains independent and still forbids application
of every test/source postimage. No fresh annex render occurs before the scope gate.
