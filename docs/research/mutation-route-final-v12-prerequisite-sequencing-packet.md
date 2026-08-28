# Mutation, route, and Transcript final-v12 prerequisite sequencing packet

**Status:** `[U] RESEARCH-ONLY CONFIRMATION PREPARATION — DO NOT IMPLEMENT.` This packet derives the
smallest safe confirmation and landing sequence for the remaining binding-v4, route/lifecycle/recovery,
mutation/event/navigation, Action/Transcript, and Internal-Alpha timing prerequisites before a final-v12
global manifest may be frozen. It is not an accepted decision, implementation authorization, final schema
manifest, object count, manifest digest, Stage 04 result, or O12 evidence.

This file changes no production source, living decision, buildable specification, package script, or product
status. Recommended physical names and APIs are intentionally not invented here. Any future exact packet must
pin its own complete bytes and receive Boss confirmation. Fresh v12 has no migration, compatibility view,
alias, dual reader/writer, legacy hash domain, compatibility/schema repair branch, or fallback. The separately
attributed byte-exact binding-cache rebuild during staged offline restore is operational recovery, not schema
or legacy repair.

Snapshot: 2026-08-14. The principal inputs read for this packet were:

- `docs/decisions.md`, SHA-256
  `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079`;
- `docs/specs/route-turn-authority.md`, SHA-256
  `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66`; and
- `docs/research/final-v12-global-publication-preparation-packet.md`, SHA-256
  `56d41ebee5b309ea141a4ef54be9bc18b0dc2789ced23418a30cd6975546b1b3`.

The global-publication preparation packet predates Decision #54 acceptance: it still labels #54 a proposal
and lists confirmation/implementation as steps 0–1. `[V]` Decision #54 is now accepted and its bounded local
schema/crypto/owner gates are implemented (`docs/decisions.md:5599-5713`). Therefore those two sequencing
steps are complete for dependency planning, while #54's SQL readers/writers, OIDC/product composition,
initializer, reopen, and global-manifest work remain absent. The older research packet remains historical
snapshot evidence, not current status authority. **For every binding/route/mutation/Transcript prerequisite
covered here, this packet explicitly supersedes the numbered landing order in that older packet's §6.** Its
mutation-before-binding and now-completed #54 steps must not be used as the current execution order.

## 1. Product invariant and trust boundary

The problem is not to accumulate tables until a marker can be written. It is to make one completed database
answer, without caller convention or repair, all of these questions:

1. which exact binding and C selected a route;
2. which route/recovery topology authorized a mutation;
3. which current assertion and provider or navigation source admitted it;
4. which complete Action plan and physical attempt consumed its sequence interval;
5. which exact entries and proofs became committed Session context;
6. which attributed effect intent became dispatchable and which append-only audit explains its remote outcome;
7. which offline-restore deployment epoch fenced every captured handle; and
8. which database-time policy fenced every current mutation.

`[V]` These are control-plane facts. Sandbox files, model output, caller ids, Runtime wall time, raw route
handles, and interaction text cannot publish or widen them (`docs/core-principles.md:65-83,147-163`).
`[V]` Attribution must exist before persistence or an external effect (`docs/core-principles.md:174-184`).

The sole publisher owns fresh physical creation and the two accepted markers. Existing-only operational
openers own zero schema or seed mutation and must expose no role capability until exact-complete validation
passes. Binding files are immutable byte handoffs/caches; the database's canonical binding bytes are the
content authority. A route is not authority without its complete Session, generation, sandbox, deployment,
and C parent. A mutation is write authority, not Action identity. An Action is attribution/idempotency
identity, not visibility. A Transcript proof is publication evidence, not the semantic leaf.

## 2. Verified current-byte baseline

### 2.1 Three exact local fragments may be retained only inside the coupled Package-B review SCC

The following current local gates were rerun in this research pass:

| Current local fragment | Current source SHA-256 | Rerun | Honest boundary |
|---|---|---:|---|
| Session execution | `953c2c53188afaedf4ebf64a49dcc817324c8f6fb0ed3a81e1f38a41ca91d470` | 72/72, zero skip/todo | Exact five local objects only; no parents, late guards, writer, marker, or global composition (`session-execution-v12-schema.ts:2-7,486-488`). |
| Session proof ledger | `52ad5c07e1dc5e86b8797064ee99d1e68a9e6b41ddd108117f6a3b43bdc94efc` | 37/37, zero skip/todo | Exact eight local objects only; no proof-birth, Action/entry, selector, reader, or reopen closure (`session-proof-ledger-v12-schema.ts:1-8,213-232`). |
| Ordinary Admin purpose carrier | `f33b6a46f4feb4da26519597b281fc1dea1c026ad7d6b87582f48d25e390ddab` | 58/58, zero skip/todo | Exact five-object Decision-#48 carrier only; no root XOR, typed parents, finalizer, writer, or reopen (`ordinary-admin-mutation-purposes-v12-schema.ts:1-8`). |

`[R]` These fragments are reusable only if the future exact Package B imports their current bytes as pinned
inputs, includes them in Package B's shared-interface digest and current-byte review, and proves every final
parent key uses the required BINARY identity. They are not upstream, independently completed prerequisites
for A and receive no separate acceptance, marker, product, Stage 04, or O12 credit. Reimplementing or copying
their SQL would create a second owner. Changing any byte invalidates the whole coupled review. No subtotal
above is a final-manifest count.

### 2.2 The similarly named historical cluster is not a final-v12 input

- `[V][R]` `deployment-binding-authority-schema-v12.ts` still requires
  `document_version = 3` (`:117`), and `deployment-binding-authority-v12.ts` imports and parses
  `DeploymentBindingV3*` throughout (`:3-11,303`). Its current source hashes are respectively
  `2e0847f892209b4ebf36620c7dcb50fd11a3bb43546943c57d14bc646748a923` and
  `7bf8325ccdcc3bf138517aaa318619987fb6d3332c21c290c4d93aa09f367afa`. The file names do not make their
  v3 payload, projection, Registry-v1 reads, or operational writer a v4 implementation.
- `[V][R]` `mutation-link-authority-schema-v12.ts` identifies itself as a historical #43–#44 predecessor
  on its first three lines. It retains the rejected `turn_id` primary-key, `expected_*` route vocabulary,
  and phase model. Its current hash is
  `a6735c2da1a3ff07cbc852df7af2a5221295467ec3aa8afd723bae7a2feea046`.
- `[V][R]` The current operational `control-plane-authority.ts` still declares `config_revision`,
  `turn_id TEXT PRIMARY KEY`, and `lease_expires_at_ms` (`:1423,1491-1515`), and allocates Transcript
  sequence with `MAX(sequence) + 1` (`:8679-8684`). Each directly contradicts Decisions #45–#47. It is
  historical functional-preview evidence only and cannot be wrapped by a final opener.
- `[V][R]` The current rotate, scope-command, and scope-recovery modules form an import chain rooted in the
  v3 binding schema. Their local recovery/claim mechanics may be used as test or design evidence, but their
  DDL and operational imports must not enter the final source graph unless a successor package re-derives and
  re-reviews every service-parent, C, binding-v4, verifier, mutation, and exact-reopen edge.
- `[V]` No `DeploymentBindingV4` or `deployment-binding-v4` implementation exists under
  `skeleton/runtime/src` in this snapshot. No final interaction-event, navigation-source, Action, Action-plan
  seal, attempt seal, or Action-aware Transcript implementation exists either.

The required direction is replacement, not subtraction. Filtering old tables or renaming an old module would
leave differently named legacy guards, codecs, queries, and conflict domains alive.

## 3. Why the remaining work is not a list of independent fragments

The physical dependency graph contains exact predecessor parent interfaces, one useful local binding annex,
and one final operational strongly connected review component. Package A is not independently usable:

```text
[P] service/model/sandbox-profile immutable parent interfaces
[R] successor Registry Session/C/assets interfaces + public authorizer facade
        |                                  |
        +----------------+-----------------+
                         v
[A-local] singleton + binding-v4 schema/codec/file/DB state machine
        |                                  ^
        v                                  |
[B0] one pinned PSE/proof/ordinary input catalog (inside AB review)
        |
        v
[B1] Session genesis + route/scope/startup/lifecycle/recovery
        ^                                               |
        |                                               v
[B2] mutation/consumption/event/navigation parents
        ^                                               |
        |                                               v
[B3] Action/seals/entries/proofs + effect intent/audit/outbox
        |                                               |
        +--------- finish/abort/late guards ------------+
        |
        v
[B4] catalog of operation-owned SQL/readers/reopen + pi + timing
        |
        +---- integrated rereview of A-local and all deployable sources
        |
        v
final-v12 global manifest and initializer packet
```

Examples of the cycle are load-bearing:

- PSE owner pointers reference mutation roots, while mutation birth requires the post-CAS PSE owner.
- Mutation routes reference exact route+C parents, while lazy/FAILED recovery route graphs name their
  current mutation and typed purpose owner.
- M1's event references its already-born mutation, while the mutation has a deferred reverse edge requiring
  the exact event.
- Navigation binding is a typed parent that must pre-exist the Admin root, while a Result may close only with
  the exact Admin, Action, entries, proof, and PSE finalizer.
- Entries reference an owner mutation and a not-yet-born attempt seal; the seal authorizes the same root's
  `next_sequence` advance; proof and PSE then publish those entries.
- Binding-v4 members require the successor product Session/C/assets, but a usable Session itself requires the
  PSE/proof fragments, SESSION_LAZY scope, allocator, creation audit, and binding-last Session genesis writer
  that Package B closes. A-local bytes can be tested against pinned parent interfaces, but their production
  writer is not usable before the coupled Session path exists.
- Binding monotonicity relies on the singleton deployment epoch and the staged offline-restore `+1` fence;
  restore classification in turn must reopen binding files and retained operational graphs.

Therefore the smallest honest default confirmation shape is:

1. freeze predecessor **P** service/model/profile and successor-Registry **R** Session/C/asset interfaces
   without giving this packet credit for their separate implementation;
2. optionally confirm **A-local** schema/codec/filesystem/transaction bytes as a zero-product-credit annex;
3. confirm one coupled **Package AB** review set containing A-local plus B1–B4 and their imported local
   fragments, writers/readers/reopen, source closure, and shared interface digest.

The A/B boundary is a real Boss choice in §8. Under the recommended `A-local then AB` branch, B1–B4 may be
implemented in separate TDD slices, but neither A-local nor a B annex receives independent product, marker,
Stage 04, or O12 credit. Package AB's confirmation pins every annex hash and one explicitly framed shared-
interface digest preimage. A changed input invalidates the whole AB review set.

## 4. A-local annex — shared singleton and binding-v4 authority

### 4.0 Required predecessor interfaces and A-owned boundary

A-local may not use fixtures, v3 shapes, or future promises as its final parent contract. Before its exact
bytes are confirmed, the predecessor owners must pin these successor physical interfaces:

| Owner | Minimum interface A-local consumes |
|---|---|
| Successor Registry R: Product Session | Exact `platform_sessions` BINARY key, ACTIVE/status and immutable creation/config fields needed by binding validation. The complete Session genesis transaction remains assigned to B1, not A-local or R's public facade. |
| Successor Registry R: Configuration C | Completeness-sealed configuration parent and child references, exact bare/full digest boundary, selected current-C reader, and raw canonical reconstruction. |
| Successor Registry R: Agent assets | Exact immutable Tool/Skill parents, ordinals, full digest conversion, complete canonical codecs, and current Agent/config selection. |
| Predecessor P only: profile/model/service | Exact immutable sandbox-profile parent and image/profile digest interface; exact service-principal attribution parent; and one deployment-owned model source/digest interface. P owns no authority selector, deployment epoch, Session, C, asset, binding, or restore operation. |
| A-local itself | The active sandbox-profile selector, model-profile selector/digest parent, deployment epoch, binding pointer/counter, and their complete singleton declaration. These are A-owned state, not P projections. |

The R and P rows are prerequisites to the A-local hash, not evidence that their operational writers or global
publication are complete. P's exact interface inventory and source-owner hash, plus R's corresponding
Session/C/asset inventory and owner hash, enter the shared AB digest preimage. Each must come from the named
successor source owner and exact current bytes; a historical Registry fixture, copied DDL, or permissive
parent shim is forbidden.

### 4.1 Exact scope to freeze together

A-local should freeze one complete `platform_authority_state` declaration used by all later packages,
including its deployment epoch, active binding triple and next publication epoch, exact immutable
`model_profile_digest` BINARY UNIQUE parent, sandbox-profile selector, timestamps, and every retained/
no-replace/update guard. Under the recommended timing choice in §8, it contains no TTL/cadence column.

The same package should freeze:

- the exact v4 canonical payload/envelope codec and full-to-bare digest converter;
- `fleet_deployment_bindings` as canonical-byte content authority;
- the child-first, binding-last `fleet_deployment_binding_members` projection, including exact columns,
  keys, ordinals, FK timing, counts, collations, conflict domains, and guards;
- active-pointer publication and no-reactivation transitions;
- first-creator service attribution and all immediate namespace/C/asset/Session parents;
- the immutable owner-only `.v4.json` file protocol as cache/handoff, never authority;
- the fixed live-WAL `readRotateRequestSnapshot` facade and pure no-DB-path loader;
- exact raw-BLOB read, fatal UTF-8/base64/JSON decode, canonical re-encode, byte comparison, and completed
  reopen assertions;
- only the offline-restore **local seam**: exact retained restore-attribution row, its local history/shape
  guards, the schema-valid relation that permits the singleton deployment epoch to advance exactly `+1`, and
  one A-owned closure-private repair-provenance mint/accept pair plus a narrow binding-file validation/rebuild
  helper. A exposes to composition one frozen B1-facing repair port whose mint method creates a permit and
  whose repair method closes over the private acceptor; composition injects that port one-way only into private
  B1. The A helper accepts only its own single-use permit plus already-authorized retained DB envelope bytes,
  operates only on the clean staged target, and never opens authority, inserts attribution, bumps an epoch,
  classifies handles, or rewrites
  first-creator audit. B1 owns the full cross-SCC restore transaction.

The current v3 modules are forbidden imports, fixtures, or fallback readers in A-local production code.
Their only valid use is as negative input demonstrating rejection.

### 4.2 Mandatory writer, reader, and reopen surfaces

| Surface | Fixed responsibility |
|---|---|
| Fresh publisher | Derive canonical v4 bytes from sealed Registry facts; create/verify the immutable file; insert derived member rows first; insert parent last; publish the singleton pointer by its guarded insert transaction; preserve first-creator audit on retry. |
| Current binding reader | Read the active triple, parent native BLOBs, and every member in one live-WAL snapshot; reconstruct parent and projection both directions; return a private frozen DTO only. |
| Rotate snapshot reader | Run only the fixed allowlisted SELECT set; include deployment/binding/product/scope facts; expose neither path nor raw SQL/connection. |
| Completed reopen | Verify singleton, model source digest, pointer monotonicity, v4 bytes, full member projection, service/C/asset parents, conflict closure, and absence of v3/v2 inputs with zero DML. |
| Publication retry/unknown-COMMIT classifier | The exact named file plus already committed product/config/asset parents, with zero target member/parent rows and no singleton pointer to the target, is a safe inactive state because the file is written before DB publication. If the singleton still equals the caller-observed pre-state, retry the one DB transaction; if another publication changed it, restart locked snapshot validation and normally return stale rather than treating the file as corruption. Also accept the exact complete active post-state; an exact complete retained target later superseded by a newer active pointer classifies as committed history and must not reactivate. Member-only, parent-without-complete-members, pointer-to-absent-target, mismatched bytes, or file-missing-after-committed-row is fatal outside the separately attributed restore/repair protocol. |
| Restore-row local seam | Install/assert only the exact retained restore row, local guards, and singleton `+1` structural edge; expose no full restore transaction or operational handle. |
| Binding-file repair helper | A's closure-private mint/accept pair issues one-use opaque permits. A gives composition one frozen `{mint, repair}`-shape port; composition injects it only into private B1, while `repair` closes over the unexported acceptor. Given that A-minted permit plus retained exact envelope bytes, verify/rebuild a missing file in the clean staged target; reject a conflicting existing file; never open SQLite or mutate authority. |

The repair permit is an interface invariant, not retained authority and not an additional Boss choice. A owns
both provenance closures and the repair method; B1 can use only the composition-injected frozen port and cannot
forge, inspect, replay, implement, or receive the raw acceptor. A imports no B1 type, token, source path, role
spelling, or provenance checker. The future exact packet must pin the one-use/error/owned-byte API and
negative tests.

### 4.3 A-local exit gate

A-local is locally complete only after dual-driver exact DDL/codec/history tests, every statement fault,
file/DB race and crash window (including exact file-only inactive retry), changed-input retry, restore-row local
shape/epoch-edge tests, pure repair-helper path/race tests, complete raw reopen, source/import-owner exclusion,
mint/accept forgery/replay/cross-factory tests, current-byte independent P0–P3 review, and mandatory Fable pass.
It does not implement or claim the full
offline-restore transaction, publish a final-v12 database, prove a usable Session writer, or escape Package
AB rereview.

## 5. Package B — coupled Session-to-route-to-effect authority annexes

Package B owns one root import catalog for the current PSE, proof-ledger, and ordinary-purpose fragment
hashes. B1 consumes the PSE/proof genesis interfaces, B2 consumes PSE/ordinary purpose, and B3 consumes the
proof ledger. Annexes reference that one catalog; they do not copy SQL, re-export a second owner, or pin
different instances. The catalog and every consumer edge are part of the Package-AB digest/review SCC.

### 5.1 Annex B1: route, lifecycle, recovery, and typed privileged parents

B1 freezes the final physical successor for the complete accepted Internal-Alpha graph, including:

- the complete Session genesis transaction and its fixed raw reopen, consuming the Package-B PSE/proof input
  interfaces: verified `SESSION_CREATE` assertion,
  product Session, Transcript version-zero/null-head proof, Workspace version-zero/null-manifest `ABSENT`
  proof, fresh PSE, exact `SESSION_LAZY` scope at `IDLE`/epoch zero, Workspace allocator at one,
  `SESSION_CREATED` audit, and `web_session_bindings` last as the completeness gate;
- route scopes, complete batches/members, route generations, prepared startups, and exact binding-v4 or
  Session-local C/profile ownership;
- Session-lazy startup and its takeover-capable recovery;
- FAILED-boundary reconciliation refs/aggregate and the recovery-first
  `PSE -> scope -> R -> route -> batch seal -> startup -> Admin -> Workspace` graph;
- Workspace generation allocator, candidates, restore operations, and proof-parent interfaces;
- preparation restore recovery, cleanup, orphan recovery, and exact residue receipts;
- one explicit Package-AB staged-offline-restore operation module. B1 is its sole transaction/SQL owner: it
  performs the exact three-phase restore sequence below, inserts A-local's restore attribution, advances
  A-local's singleton deployment epoch through the sole `+1` edge, fences captured B1–B3 handles, and
  classifies every retained operation;
- scope command, claim, rotate, executor, recovery, child-ref, and release authority; and
- every claim-owned/lazy/FAILED typed purpose-parent projection consumed by B2's root XOR.

Every final route must carry exact C. FLEET routes close through one binding-v4 member; `SESSION_LAZY` and
`FAILED_RECOVERY` routes close through their typed owner carrying the same C. B1 must replace, not import,
the v3 binding and pre-#45 mutation interfaces. Docker Preview is the only v12 execution receipt shape;
Firecracker requires a later freshly published schema version and receives no dormant literal or fallback.

Required fixed operations include route preparation/allocation/Health/complete-batch activation; binding
selection; lazy startup/attach/recovery/takeover; FAILED admission/selector publication/HOT completion;
cleanup/orphan reconciliation; rotate/scope-command accept/renew/recover/finish; and exact current route,
batch, startup, recovery, and residue readers. Every admission, effect-before-COMMIT boundary, lease takeover,
and unknown outcome must have an exact zero-write or complete-graph reopen classifier.

The Session genesis source owner and facade direction are unique. Successor Registry R owns the public
authentication/authorization facade and the Session/C/asset schema parents, but performs no Session-genesis
DML and receives no raw database handle. After constructing its factory-owned request capability, R calls
one private B1 `createSessionGenesis`-shape capability. B1 alone owns the cross-SCC transaction, locked
revalidation SQL, statement order, idempotent result, and exact reopen; it never calls back into R's public
facade. The future exact packet must freeze the actual names and capability bytes.

That B1 writer must fault after every statement and accept on reopen only the exact clean pre-state or the
complete binding-last graph. Session-only, proof-only, PSE-only, scope/allocator-only, audit-only, or missing/
falsely bound Web binding is fatal. Completed Session reopen reads native stored bytes, replays the context
codecs, proves exact creation assertion/Actor/trace/C/audit equality, and verifies all children and the
binding-last reverse edge before returning any Session capability.

The full offline-restore operation is likewise B1-owned but can land only after every B1–B3 retained handle,
intent/audit, and exact reopen interface exists. Its order is exact:

1. an existing-only preflight reads and validates the retained active binding/envelope and complete staged
   source identity, then closes that read scope; B1 obtains one A-minted permit and calls A's no-DB helper to
   verify or rebuild the exact named file in the clean staged target, including required file/directory fsync;
2. only after file success, one `BEGIN IMMEDIATE` database transaction revalidates the byte-identical binding,
   singleton pre-state, restore input, and complete B1–B3 graph; inserts the restore row; advances deployment
   epoch exactly `+1`; and fences/classifies every captured handle before one COMMIT; **no stat, open, read,
   write, rename, fsync, repair-helper call, or other filesystem I/O occurs inside this transaction**; and
3. after known COMMIT or exact post-state classification, completed reopen rechecks the file bytes and whole
   retained database before any operational role/capability is returned.

A-local supplies local DDL/guards, the provenance pair, and the no-DB file helper; it neither coordinates nor
claims restore completion. The B1 operation owns unknown-COMMIT classification, old-handle fencing, existing-
only role admission, complete post-restore reopen, and every request for/call to the A repair capability.

Crash classification is closed. Before file completion, DB state must remain the exact restore pre-state and
whole-operation retry starts from preflight. Exact file completion plus absent restore row/old epoch/unfenced
handles is a safe inactive pre-state. A lost/unknown DB COMMIT accepts only that exact pre-state or the exact
complete post-state: one matching restore row, epoch `old + 1`, and every required handle fence/classification.
The former revalidates file and retries the transaction; the latter proceeds to completed reopen. Any row-only,
epoch-only, partly fenced, duplicate/differently attributed, or post-COMMIT file mismatch is fatal and receives
no implicit second repair or logical completion.

### 5.2 Annex B2: mutation, assertion consumption, interaction event, and navigation source spine

B2 freezes:

- the Package-B catalog's exact PSE and ordinary-purpose inputs, together with every final parent key and late
  guard they explicitly do not own;
- the ordinary STRICT named-positive-rowid `mutations` table with exact final column order, all BINARY
  semantic keys, the one-RUNNING domain, unified route names, source C, TURN-only model parent, ingress tuple,
  raw BLOB32 verifier/digest, database-time fields, and shared `next_sequence`;
- the five caller-owned root history/status guards **plus** separately named route attachment, lease,
  ingress equality, sequence, purpose-XOR/reverse, recovery, and conflict-domain guards;
- `platform_actor_assertion_consumptions` with its exact MUTATION/STEERING XOR and reverse totality;
- `platform_interaction_events` with its four-field Session-scoped source, first-owner history, queue
  allocation, delivery transition, and complete consumer joins;
- three distinct retained navigation relations under the recommended branch: Request, per-attempt Binding,
  and at-most-one Result, rather than a nullable mega-row;
- the existing exact Decision-#48 ordinary-purpose fragment by pinned import, plus every B1/B2 typed purpose
  parent and the bounded root-birth `UNION ALL` exact-one check; and
- the singleton model parent and exact no-table Internal-Alpha timing consumption from B4.

Required fixed operations include locked current-assertion revalidation, M1, steering admission, ordinary and
typed Admin admission, navigation Request/attempt admission, renewal, takeover routing, exact event/source
inspection, atomic abort/reap, and all clean-rollback/unknown-COMMIT readers. M2 remains a locked zero-DML
result under accepted Decision #45; no placeholder dispatch/effect parent or dormant mutation arm is added.

### 5.3 Annex B3: Action, Transcript, effect, proof, and installed-pi attribution

B3 freezes:

- one ownerless retained Action table with the exact four first-day kinds, origin/source/contributor/round
  matrix, Action-input domains, and `tac_` id grammar;
- one distinct Action-scoped first-plan seal and one distinct seal per physical attempt;
- the ordinary STRICT named-rowid Transcript-entry table, all four logical UNIQUE interfaces, exact full
  column order, every conflict domain, visibility transitions, and raw BLOB codec fields;
- `TranscriptEntryV1`, Action-input, entry-content, and plan digest bytes with independent golden oracles;
- one narrow retained Runtime-producer evidence parent minted only after the accepted private single-use
  installed-pi frame is consumed; service-namespace membership alone is not producer evidence;
- the Package-B catalog's existing eight-object proof-ledger input, plus proof-birth, selector-reverse,
  selected-candidate, Workspace-candidate, Action/source, and entry-publication late guards;
- retained, fully attributed effect intents that are the transactional outbox authority, plus append-only
  effect-audit facts for dispatch attempts and terminal/late/unknown provider outcomes. Intent identity,
  provider idempotency key, owner mutation/Action/tool source, request digest, state, and audit ordering must
  be complete before dispatch; effect authority never comes from route lifetime or an in-memory queue; and
- the private Harness/Session facade, the exact one-method pi fork, independent authority phase, four-source
  dispatcher, committed/mutation-visible readers, and cached-Slot reopen/poison rules.

Under the recommended plan-carrier branch, the Action-scoped seal is a separate retained header created only
after the first complete physical attempt. It names that immutable first attempt as the sole retained source
of attempt-invariant plan bytes. It does not duplicate up to 16 MiB bodies into a second plan-entry store.
Later attempts reload and byte-compare the first complete attempt. The Action row itself remains ownerless;
the separate seal may identify the first attempt without turning Action into a mutation lifecycle.

Required fixed operations include `stageTranscriptAction`, effect-intent preparation, broker claim/dispatch/
audit, committed and mutation-visible semantic readers, Action/attempt replay resolution, `finishTurn`,
navigation applied/no-op finalization, atomic owner abort, and full Session reconstruction. `finishTurn` must
validate intent sequence and, in the same publication transaction as entries, proof, Workspace/context, PSE,
and root terminalization, change only eligible deferred intents `PENDING -> DISPATCHABLE`; synchronous intents
must already have an allowed terminal or explicitly `UNKNOWN` audit. Abort/expiry atomically makes every
undispatched owned pending intent nondispatchable, aborts pending entries, closes event state, clears the exact
PSE owner, and terminalizes the root. It never deletes intent/audit history, fabricates a provider result, or
cancels an already committed dispatchable intent. Reopen must select original native BLOBs, fatal-decode,
canonical re-encode, byte-compare, replay semantic leaf, prove both seals and complete intervals, reconcile
intent/audit/outbox state, and reject every pending/aborted/foreign-owner row outside the exact caller view.

This ordinary Turn effect authority does not satisfy M2. M2 remains zero-DML until a separately accepted
cross-owner dispatch/effect fence proves `NEVER_DISPATCHED` or exact idempotency-keyed terminal accounting.

### 5.4 Annex B4: cross-authority SQL catalog, timing, and exact reopen

All DML guards must land and pass in their declared source owner before B4 exists:

| Declared owner | Guards owned and landed before B4 cataloging |
|---|---|
| A-local | Complete singleton selector/epoch/history, binding member/parent/pointer/no-reactivation, and restore-row local shape/history/epoch-edge guards. |
| B1 | Session-genesis binding-last completeness; route/batch/startup/lifecycle/recovery/claim/restore-operation birth, transition, reverse-totality, and history guards. |
| B2 | Mutation root/lease/route/sequence/purpose-XOR, assertion-consumption, event, navigation Request/Binding/Result, and ordinary/typed-purpose cross guards. |
| B3 | Action/first-plan/attempt-seal, Transcript-entry/proof/selector, Runtime-producer, effect-intent/audit/outbox, and finish/abort guards. |
| B4 | **None.** B4 installs no guard and owns no prepared statement. |

A cross-table guard belongs to the operation/row owner whose write it authorizes; no annex may copy the same
trigger or SQL text under another name. B4 is not a generic repository layer and may not become a second SQL
owner. Subject to the Boss choice in §8, each purpose-specific transaction module owns its exact prepared SQL
and statement order, while B4 owns only the canonical catalog, cross-module digest, role facades, and
aggregate reopen composition. It pins:

1. every fixed prepared writer and reader statement in A-local and B1–B3, with one declared owning operation
   module and no copied central implementation;
2. the exact lock and statement order for each transaction in §§5.0–5.7 of the route-turn spec;
3. every already-landed cross-table late guard's owner, exact source hash, object name, and SQL hash;
4. one exact read-only completed-reopen query inventory and error taxonomy;
5. private role-specific writer/live-reader/query-only/backup/restore capabilities, never raw operational
   `DatabaseSync` exports;
6. under the recommended timing branch, exact 60,000 ms lease TTL and 15,000 ms renewal cadence as non-test
   composition-private constants, with no database object and no caller/initializer parameter; the alternate
   retained-carrier branch must replace this catalog entry with its exact DDL/guards/readers;
7. one canonical model source used both for the singleton digest and actual client construction;
8. source-owner closure excluding every deployable historical authority implementation, not only current
   v3/pre-#45 examples, across CLI/Web/Runtime/initializer/worker/child/VM/bundle/native-loader entry graphs;
   and
9. the aggregate two-driver, race, crash, WAL/size/query-plan, response-loss, import-owner, and current-byte
   review run.

Every package-specific local guard, writer, reader, and reopen must already exist before B4. B4 composes and
cross-checks them; it does not install a late guard, prepare duplicate SQL, or replace semantic raw-byte
readers with one marker check or one schema digest.

## 6. Strict landing order

This section is the current order for this prerequisite branch and explicitly supersedes §6 of
`final-v12-global-publication-preparation-packet.md`. The older packet's #54 proposal steps and its mutation-
before-binding sequence are research history, not an executable queue.

After Boss confirms the choices in §8, the dependency-safe order under the recommended `A-local then AB`
boundary is:

```text
0. Pin P profile/model/service and R Session/C/asset interface inventories plus both owner-source hashes.
1. Draft A-local singleton/binding-v4/restore-row schema, codecs, file state machine/repair helper, and TDD.
2. Boss confirms A-local hashes for local zero-credit work; land RED -> local implementation -> local review.
3. Draft B1–B4, framing P/R inventories+owner hashes and exact PSE/proof/ordinary/A-local bytes in AB preimage.
4. Boss confirms pinned P/R interfaces plus A-local+B1+B2+B3+B4 together; no local review substitutes for it.
5. Land B1 Session-genesis/route/lifecycle/recovery slices and every B1-owned guard except the full restore op.
6. Land B2 root/consumption/event/navigation slices and every B2-owned guard.
7. Land B3 pi/Action/entry/proof/effect-intent/audit/outbox/finish/abort and every B3-owned guard.
8. Land the B1-owned full offline-restore transaction now that all B1–B3 handle/reopen interfaces exist.
9. Land B4's read-only SQL/guard catalog, aggregate reopen, timing proof, role facades, and no new guard/SQL.
10. Run binding inactive-file retry and offline-restore epoch/fence/repair matrices on the completed B graph.
11. Recompute the framed AB interface digest and rerun every gate after the final byte change.
12. Perform independent current-byte and Fable reviews across every deployable entry/source graph.
13. Only then enumerate the final ordered object manifest and independently derive its manifest digest.
14. Draft the separate global publication/initializer/opener confirmation packet from those current bytes.
```

Steps 2 and 5–9 may use temporary unpublishable fixtures, but Package AB review must replace fixture parents
with exact successor bytes. No intermediate state receives a Registry or authority marker, no incomplete
Session or binding path is product-callable, and no product constructor may open it. Parallel research is
safe; parallel acceptance of mutually unaware bytes is not.

## 7. Fixed reader/writer/reopen minimum matrix

| Authority | Writer minimum | Reader minimum | Reopen minimum |
|---|---|---|---|
| Session genesis | verified assertion; Session, both genesis proofs, PSE, lazy scope, allocator, audit, Web binding last | complete immutable creation snapshot and current PSE/proof selectors | exact assertion/Actor/trace/C/audit equality and every genesis child; absent-or-complete unknown outcome |
| Binding-v4 | file-before-DB publication, members first, parent last, active-pointer CAS; exact file plus zero target binding rows and no target pointer is safe inactive state | active binding and pure rotate snapshot | native BLOB codec round trip, full projection equality, pointer/product closure; exact inactive-file pre-state, active post-state, or committed-then-superseded history |
| A-local singleton/restore seam | DDL/assertion accepts restore-row DML only from B1-owned SQL and exposes the sole structural deployment-epoch `+1` edge; A owns no restore writer/full transaction; pure authorized binding-file helper | singleton/binding/restore-row local assertion and helper result only | exact local DDL/guards/epoch edge and file bytes/path result; no claim of cross-SCC restore completion |
| B1 full offline restore | first validate/repair+fsync exact named binding through A-owned permit/helper with no DB transaction; then one no-filesystem-I/O transaction persists attribution, advances epoch, and fences every captured handle | exact staged graph, retained operations/intents/audits, current epoch, A-minted permit result, and pre/post classification | after COMMIT classification, complete reopen of DB+file; exact inactive pre-state or complete post-state only; no schema/marker creation or partial restore |
| Route/lifecycle | prepare, allocate, Health, complete activate, attach, retire | exact current/prepared route and owning batch/source | every route has one exact binding/local owner+C; no partial batch/startup/cleanup graph |
| Recovery/claims | authority-first intent, renew/takeover, reconcile, terminalize | current owner epoch/verifier/deadline and complete children | exact absent-or-complete unknown outcome; no timeout-made result or unowned effect |
| Mutation | M1/Admin birth, renew/attach, settle, abort/reap | current opaque handle and immutable root snapshot | kind/purpose/attribution/timing/C/route/consumer graph; no orphan owner or residual pending state |
| Event/navigation | steering consume/undeliver; Request/Binding admission; Result finalizer | exact source replay and retry eligibility | source bytes, assertion consumption, attempt ordinals, at-most-one Result, base and proof closure |
| Action/Transcript | Action plus complete entries and both seals; publish/abort | selected committed view plus exact owner's pending view | native BLOB codec, complete plans/ranges, source/producer attribution, proof/PSE selector and semantic replay |
| Effect intent/audit/outbox | create attributed PENDING intent before effect; finish makes eligible deferred intent DISPATCHABLE; abort makes only undispatched owned intent nondispatchable; append audit | broker claims only DISPATCHABLE; exact owner reads pending; user view sees allowed retained result/audit | intent/Action/mutation/request/idempotency equality, legal dispatch/audit sequence, honest terminal/late/UNKNOWN outcome, no lost or duplicate authority |
| Timing/model | no caller writer and, under recommendation, no row writer | private composition constants and one canonical model source | manifest-compatible sole private timing composition plus singleton model digest; only the retained-carrier alternative may claim a DB-stored timing comparison |

Every writer must fault after each statement, preserve clean rollback, and classify an unknown COMMIT from
exact retained graph state. The binding writer's file step is intentionally outside its DB transaction:
exact file plus zero target binding rows and no pointer to that target is the one additional safe inactive
pre-state, not partial publication. A changed unrelated active pointer requires fresh locked validation, not
automatic DB retry. Every reader uses fixed columns and qualified main-schema objects, rejects TEMP/attached/
database-list shadows, and never uses `SELECT *`, `MAX(version)`, `MAX(sequence)`, latest timestamp, or
projection-only authority. Ordinary completed reopen performs zero logical writes; staged offline restore is
a separate attributed mutation role and cannot be invoked through reopen.

## 8. Boss choices required before exact-byte drafting

These choices materially change schema, fixed SQL, or API bytes. They must be confirmed rather than selected
silently by an implementer.

1. **A/B confirmation boundary.** Recommended: `A-local then AB`. Boss may confirm A-local schema/codec,
   binding-file/publication-transaction, and restore-row/helper bytes early only for zero-credit work, but the
   final acceptance set must rehash and rereview A-local together with B1–B4 and exact predecessor interfaces.
   The alternative is one monolithic AB confirmation from the start. Treating A-local as independently usable
   is not an option because complete Session genesis, restore, and route consumers close only in B.
2. **Shared-interface digest preimage.** Recommended: one domain-separated, length-framed canonical byte
   sequence ordered by owner/annex id, then source-relative module path, owned export/operation name, exact
   parent-key columns with affinity/collation/nullability/FK timing, codec domain/version, prepared-statement
   name and SQL hash, closed result/error enum, and role-capability signature. The preimage begins with P's
   complete profile/model/service interface inventory plus P owner-source hash, followed by R's Session/C/
   asset interface inventory plus R owner-source hash; it then includes A-local and the imported PSE/proof/
   ordinary source hashes before B1–B4 entries. Exclude prose, filesystem absolute paths, test timing, and
   generated final object enumeration. A simpler concatenation of hashes or TypeScript type surface is not
   collision-unambiguous enough; a full-source tar hash creates irrelevant churn. Boss must confirm the
   framed field set and ordering before any annex hash is called an interface digest.
3. **B4 SQL ownership.** Recommended: each purpose-specific transaction module owns its exact SQL and lock/
   statement order; B4 owns a read-only canonical catalog, digest, role facades, and aggregate reopen only.
   Every A/B1–B3 guard lands in that declared owner before B4 catalogs its source/object/SQL hash. B4 owns
   zero guard and zero prepared statement; it may not become a deferred “late guard” bucket, copy SQL, or
   expose a generic repository/raw handle. The alternative central SQL owner would change import direction,
   transaction authority, source-owner gates, and review boundaries.
4. **Timing carrier and proof.** Recommended: retain no timing table/column, pin the exact non-test
   composition module hash in Package AB, make its private factory the sole producer of 60,000/15,000, prove
   no constructor/config/environment override in every deployable graph, and behavior-test writer deadlines
   against database time plus the exact constants. Under this branch completed reopen honestly proves marker/
   manifest compatibility and execution through that private composition; it does not claim the database
   stores a historical timing fact. The alternative retained singleton policy fields give DB-visible reopen
   comparison but add DDL, guards, restore semantics, and manifest entries.
5. **`bindings/` directory ownership.** Recommended: deployment/operator pre-creates and attests both the
   canonical mode-0700 state parent and exact real-owner/no-symlink mode-0700 `bindings/` child; initializer
   creates/hardens only its database file and the binding writer creates only exclusive temporary/final 0600
   files. If the binding writer creates the directory, its descriptor-relative no-symlink algorithm, race,
   crash, rollback, mode/owner hardening, and retry disposition require a separately pinned filesystem annex.
6. **Deployable historical-source closure.** Recommended: Boss confirms a closed allowlist of every
   production CLI, Web, Runtime, initializer, worker, child-process, VM, bundle, native-addon, dynamic-import,
   and data/programmatic-loader entry. Generate realpath-resolved transitive dependency/artifact closure from
   that list and reject every historical Registry, binding, mutation, route, Transcript, opener, copied DDL/
   codec signature, alias, and alternate loader. A denylist over the three currently observed historical
   modules or a grep-only test is insufficient. The exact deployable root list is part of the confirmation
   preimage and therefore requires Boss approval.
7. **Session-genesis owner and facade direction.** Recommended: successor Registry R owns the public
   authentication/authorization facade and Session/C/asset schema parents, then calls one private B1
   capability; B1 alone owns locked revalidation, every cross-SCC DML statement, the transaction, result, and
   reopen, and never calls back into R's public facade. R owns no Session-genesis SQL/raw handle and B1 exposes
   no public Web API. A Registry-owned transaction coordinator or bidirectional facade graph changes the trust
   and import boundary and requires an alternate packet.
8. **Ordinary target C.** Recommended: `CONFIG_RELOAD` requires a complete target C distinct from source C;
   `ROUTE_REPLACE` permits null target C for a same-C replacement and a complete non-null target C only for
   an explicitly combined configuration transition. Both finalizers must exact-check their selected branch.
9. **Navigation physical/result policy.** Recommended: three retained tables—Request, per-attempt Binding,
   at-most-one Result; stored terminal results exactly `APPLIED | NO_OP`; a stale base writes no Result and
   leaves the Request retained but permanently retry-ineligible. Retry is allowed only for `EXPIRED` and a
   separately closed retryable-infrastructure abort reason after atomic attempt abort and unchanged base;
   explicit actor/operator cancellation, policy loss, validation conflict, or any publication is not retryable.
10. **Action first-plan carrier.** Recommended: one separate Action-scoped header seal anchored to the first
   retained complete physical attempt, plus one separate seal per attempt. Do not duplicate canonical entry
   bodies into a second plan-entry table and do not embed an unprovable count/digest on the Action row.
11. **Runtime producer evidence.** Recommended: implement the accepted one-method installed-pi fork and mint
   one narrow retained producer-evidence parent in the same Action staging transaction only after the private
   frame is consumed. Do not infer provenance from role, AsyncLocalStorage, stack, mutation service text, or
   the service-principal namespace.
12. **Effect intent/audit/outbox physical split.** Recommended: one retained effect-intent relation is also
   the transactional outbox (`PENDING`, finish-authorized `DISPATCHABLE`, and closed nondispatchable/terminal
   states); separate append-only audit rows record every broker attempt and provider result including `UNKNOWN`
   and late outcomes. This avoids a second queue authority while preserving honest remote-world history.
   A third outbox relation or synchronous-only design changes identities, finish/abort SQL, broker claiming,
   retry, reverse guards, and reopen and therefore needs an alternate exact packet.

Decision #37's complete-graph scope and Decision #45's M2 zero-DML rule are already accepted semantics, not
new P2 choices. Expanding either requires a new decision; implementers may not silently shrink the graph or
add an effect-enabled M2 arm. The exact action/effect/navigation codec bytes, table/column order, indexes,
trigger split, error codes, and SQL text still require independent drafts and hash-pinned Boss confirmation.
They are not safe values to infer from the recommendations above.

## 9. Minimum executable gate set

### 9.1 Exact physical and conflict closure

- both pinned SQLite drivers install byte-identical declarations and reject every missing, changed, extra,
  case-varied, retargeted, TEMP, attached, database-list-shadow, collation, FK-timing, CHECK, key, index,
  autoindex, or trigger mutation;
- every PK/UNIQUE/partial-UNIQUE/rowid conflict participates in BEFORE-INSERT no-replace, unconditional
  identity/content immutability, and retained DELETE closure under recursive triggers ON and OFF;
- every optional tuple has explicit all-null/all-present closure rather than `MATCH SIMPLE` reliance; and
- the confirmed deployable-root allowlist produces one realpath/transitive source and artifact closure;
  source/import ownership rejects every historical Registry/binding/mutation/route/Transcript/opener,
  copied DDL/codec, alternate SQLite loader, extension, Worker/child/VM/data/programmatic path, and generic
  raw opener, including artifacts reachable without a static TypeScript import.

### 9.2 Transaction, race, and unknown-outcome closure

- fault before/after every statement in binding publication; M1; steering; ordinary/navigation/lazy/FAILED/
  claim-owned Admin admission; Action staging; Turn/navigation finish; abort; route activation; recovery;
  cleanup; rotate settlement; Session genesis; effect-intent prepare/claim/audit; and offline restore;
- kill after binding temp/file fsync, no-replace rename, directory fsync, before DB BEGIN, after each member,
  parent, pointer/epoch write, and at COMMIT response. Exact file plus zero target binding rows and no target
  pointer remains safe inactive; exact observed pointer permits DB retry, a changed pointer forces fresh
  validation/stale classification, any partial target DB graph is fatal, and committed-then-superseded
  history never reactivates;
- fault/kill offline restore before/after preflight read close, A permit mint, file verify/rebuild/write/fsync,
  DB `BEGIN IMMEDIATE`, each restore-row/epoch/fence statement, COMMIT dispatch/response, and completed reopen.
  Trace/poison every filesystem primitive and prove none is reachable while the DB transaction is active.
  Before DB BEGIN, the helper's pinned file state machine must classify absent file, exact durable final file,
  and every owner-only temporary residue; no DB write begins until the exact final bytes and directory fsync
  are proven, while a conflicting type/owner/mode/byte or unowned residue fails closed.
  Reopen accepts only exact file+DB pre-state or exact file+complete row/epoch/fence post-state; row-only,
  epoch-only, partial fencing, wrong attribution, duplicate row, and post-COMMIT byte drift are fatal;
- race each source id, assertion, PSE owner, purpose parent, route generation, Action id, attempt, sequence
  range, proof version, binding publication, effect id/dispatch claim, Session creation, recovery owner epoch,
  restore epoch, and complete-batch activation across real processes;
- kill before/inside/after COMMIT dispatch and accept only exact clean pre-state or complete post-state; and
- prove no model, tool, Docker, filesystem, provider, queue acknowledgement, or result release precedes the
  transaction that owns it.

### 9.3 Codec, reader, and capacity closure

- independent v4 binding, navigation, Action-input, contributor, TranscriptEntryV1, entry, and plan oracles;
- independent effect-request/result/audit and Session-context/genesis oracles, including honest `UNKNOWN` and
  late-provider results;
- raw native BLOB reads, fatal UTF-8, exact re-encode, and byte comparison at write, fixed read, publication,
  and completed reopen;
- final-shape mutation and wide-entry dual-driver performance, size, WAL, query-plan, cold/hot scan, and
  16-MiB boundary measurements; and
- private pi-frame identity/reuse/mutation/detached-child negatives, all direct mutator escapes, queue order,
  late flush, reopen/swap failure, poison permanence, no timing override in any confirmed deployable entry,
  exact database-time `+60,000` deadline/15,000 scheduling behavior, and A repair-permit cross-factory,
  forgery, mutation, reuse, leaked-acceptor, detached-call, and B1-owned-token negative controls.

### 9.4 Aggregate review

After the last byte changes, independently reproduce the framed AB interface preimage and digest, then rerun
every prerequisite named gate, publication foundation, typecheck, diff checks, deployable source/artifact-
owner gates, independent P0–P3 review, and mandatory Fable review with zero skip/todo. A local schema or codec
pass never substitutes for its writer, reader, reopen, and integrated race evidence.

## 10. Adversarial review

This packet was attacked against core principles, Decisions #37–#54, the complete route-turn specification,
the falsified-mechanism catalog, the global-publication preparation, and current source bytes.

1. **False `v12` naming:** current deployment binding and mutation-link names could be mistaken for final
   inputs. Direct source inspection proves v3/pre-#45 semantics, and a three-file denylist is insufficient.
   The confirmed deployable-root graph must exclude all historical implementations and copied artifacts.
2. **Fragment green inflation:** PSE, proof ledger, and ordinary purpose all pass, but each source header
   disclaims the late parents/writers/reopen required here. They are Package-B SCC inputs, never completed
   upstream authority or independent credits.
3. **False acyclic A:** binding members need successor Sessions/C/assets, and Session usability needs the
   Package-B genesis graph. A-local may reduce drafting risk, but only Package AB closes the operational cycle;
   its current bytes and prerequisite interfaces must be reviewed together.
4. **Binding file misclassification:** file-before-DB is intentional. Exact file plus zero target binding rows
   and no target pointer is safe inactive state, not corruption. The observed singleton pre-state permits DB
   retry; a changed pointer requires fresh validation/stale classification. Only partial target DB publication,
   byte mismatch, or a missing file behind a committed binding is fatal outside attributed restore/repair.
5. **Dual Session-genesis owner:** table fragments and a public Registry facade do not mint a complete Session.
   R owns authorization/API only; B1 uniquely owns the binding-last cross-SCC transaction and reopen, with a
   one-way R-to-B1 call and no raw-handle or public-facade cycle.
6. **Restore ownership inflation:** live monotonic pointer tests cannot prove snapshot recovery, but A-local
   also cannot claim a transaction that depends on B1–B3. A-local owns only restore-row/epoch-edge structure
   and the no-DB file helper; the B1-owned AB operation owns attribution, epoch advance, handle fencing,
   classification, helper authorization, and full reopen.
7. **Schema-only reopen:** a marker/object match cannot reconstruct binding bytes, navigation bases, Action
   plans, effect outcomes, or Transcript bodies. Every package carries its fixed raw reader and semantic
   reopen before global manifest generation.
8. **Effect disappearance:** Transcript publication without intent/outbox state could authorize content while
   losing or duplicating external effects. B3 now includes retained intent-as-outbox, append-only audit,
   finish/abort transitions, honest `UNKNOWN`, and broker read authority; it still does not enable M2.
9. **Plan duplication:** a separate normalized plan-entry store would double worst-case 16-MiB bodies and
   create another retained byte authority. The recommended header seal anchors the retained first physical
   attempt instead; Boss must confirm this tradeoff before exact DDL.
10. **Navigation retry widening:** “any aborted Admin” would replay actor cancellation or policy loss. The
   recommendation requires an exact closed retryable reason plus unchanged base and fully aborted attempts;
   all other outcomes are nonretryable.
11. **Dishonest timing reopen:** with no retained carrier, reopen cannot claim the DB stores timing history.
    The recommended proof instead pins the sole private composition, closes every override/source path, and
    behavior-tests database-time deadlines; a DB-visible proof requires the alternate retained-field branch.
12. **M2 placeholder:** ordinary Turn effect intent is not M2 dispatch fencing. A dormant nullable M2 parent
    could become a replay bypass, so M2 remains zero-DML until its separate effect contract is accepted.
13. **Producer impersonation:** service namespace, mutation attribution, role, or ambient prompt state cannot
   prove pi call site. The accepted private fork plus a retained frame-consumption fact remains mandatory.
14. **Manifest-first circularity:** a manifest cannot decide missing physical semantics. Object enumeration
    and digest generation occur only after Package AB current bytes, framed interface preimage, operational
    reopen, restore, effect, and deployable-source closure pass.
15. **Predecessor digest amputation:** hashing only A/B exports would let P's profile/model/service parent owner
    drift without changing the shared interface seal. P's complete interface inventory and owner-source hash,
    followed by R's corresponding inventory/owner hash, are mandatory framed preimage entries.
16. **B4 late-guard dumping:** a catalog that installs “leftover” guards becomes a second writer/owner and hides
    incomplete annexes. A and B1–B3 must land every declared guard first; B4 owns zero guard and zero prepared
    statement and only hashes/catalogs/aggregates their existing bytes.
17. **B1-minted repair provenance:** if A accepts a B1-defined token, A's file authority depends on an external
    role spelling/implementation and B1 can forge its own admission. A therefore owns a closure-private,
    single-use mint/accept pair and a repair method closing over acceptance; composition injects only the
    frozen B1-facing port, and the raw acceptor never leaves A.
18. **Filesystem I/O inside restore COMMIT:** repairing after `BEGIN IMMEDIATE` creates an unclassifiable lock/
    crash window and cannot roll filesystem state back. Exact named bytes complete first, one DB-only restore/
    epoch/fence transaction follows, and completed reopen is last; unknown COMMIT accepts only exact pre/post.

Current disposition:

- **P0: 0 known** conflicts with the normative platform principles in the recommended boundary.
- **P1: 8 blocking closure groups:** P/R parent interfaces, the R-to-B1 Session-genesis facade, and complete
  Session genesis; A-local singleton/binding/restore seam plus the B1 full restore/file classification;
  route/lifecycle/recovery; mutation/consumption/event/navigation; Action/Transcript/pi; effect intent/audit/
  outbox plus finish/abort; operation-
  owned readers/writers/reopen/timing/interface digest; aggregate cross-driver/race/crash/deployable-source/
  current-byte/Fable evidence.
- **P2: 12 explicit Boss choices** in §8. None is implementation-authorized here.
- **P3: 1 research-only status drift:** the earlier global-publication packet still labels Decision #54 a
  proposal and carries a now-superseded landing order. This packet corrects sequencing status without changing
  that historical research file; no living decision or production source relies on its stale label/order.

This is the packet author's current adversarial disposition only. Independent reviewer re-review of the prior
HOLD findings remains mandatory; no HOLD clearance is claimed here.

**Verdict:**
`READY_FOR_BOSS_CHOICE_CONFIRMATION / A_LOCAL_THEN_COUPLED_AB_REVIEW_RECOMMENDED /
NOT_READY_FOR_FINAL_MANIFEST / DO_NOT_IMPLEMENT`.

No final object count or manifest digest is claimed. The next exact packet should first confirm the §8
boundary and digest-preimage choices, then bind A-local's predecessor interfaces, schema, codec, binding-file/
DB protocol, restore-row local seam/helper, fixed reader/writer/reopen, and complete TDD hashes. Its bytes
must subsequently enter one coupled AB confirmation with B1–B4, imported local fragments, and the independently
reproduced shared-interface digest.
