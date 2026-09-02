# Implementation stage execution plan

- **Rebased and dependency-corrected:** 2026-09-02
- **Branch / implementation HEAD:** `feat/assistant-ui-agent-messaging` /
  `96c58ca27f76a09da3f522cdd62cf1cf167eb092`
- **Status:** `[V] BOSS-CONFIRMED STAGE 0–16 EXECUTION ORDER / DECISIONS #57–#58`
- **Purpose:** define stages by dependency-complete, executable vertical outcomes rather than by progress-report
  categories
- **Compatibility:** none; this plan never authorizes a legacy reader, alias, migration, fallback or dual path

This document is the canonical stage model after Boss confirmed D0 S01–S12 and then selected the reviewed
stage-order dependency-cycle correction. It supersedes the old broad Stage-0–9 grouping and the interim
Stage-0–15 ordering as execution authority. The detailed inventories in
`docs/remaining-implementation-plan.md` and `docs/remaining-plan-handoff.md` remain work-package inputs, but
their historical stage numbers are not current dependency authority.

## 1. Rebaseline authority and exact boundary

The stage rebaseline follows Boss's 2026-09-02 direction: stage boundaries must primarily express reasonable
granularity and dependency order, not progress disclosure.

| Input | SHA-256 | LF / bytes | Role |
|---|---|---:|---|
| D0 successor packet | `a16ebb21fc1dc968602e60f964a9e39d99ea7fc9adebe3808bb537308f61fd91` | 414 / 33,307 | selected S01–S12 topology and continuation |
| D0 independent review | `cfeecfc8d710ef7781fed6c99a47ccf37f7da153bbc17890855a426be5a148eb` | 92 / 5,772 | exact Opus/Fable zero-finding review record |
| D0 acceptance receipt | `962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d` | 61 / 3,355 | explicit whole-SHA S01–S12 selection |
| stage-order correction packet | `5db50e3388f6f85141260346dc4c6b20afbc4c1aba9e39bfae88ab4f53631d12` | 509 / 50,361 | Boss-selected SO01–SO10 dependency correction |
| stage-order correction review | `e72e2d39d97fbb3234a380b754dbc0cb0cbdb65f52ae388d205ebd00ea706a75` | 128 / 8,717 | terminal Opus/Fable zero-finding review |
| stage-order correction receipt | `818b27479dea45de7eb4b9652919a9c5b8fc6ee5bacbe45ec72569672d91b11c` | 85 / 4,936 | explicit complete-SHA SO01–SO10 selection |
| pre-rebaseline implementation plan | `17275080c60d583387770e43b5c4bcb86e3ac92aff06464c5f762096ce51d441` | 583 / 47,106 | `[U]` acceptance-time untracked preimage is irrecoverable; historical broad Stage-0–9 description only |
| pre-rebaseline handoff | `ae1cf966178374af7663fdadb44238997879d82fb0158c785bb2a499a2d1a7b9` | 914 / 72,498 | `[U]` overwritten working-tree preimage is irrecoverable; historical G0–G10/WP description only |

`[V]` This is a planning re-partition, not a D0 topology change. It preserves S01–S12, every accepted
whole-SHA stop, current code identities and all no-compatibility constraints. It corrects the dependency order
so a Stage can deliver only a coherent capability whose physical inputs already exist.

`[U]` The two pre-rebaseline working-tree preimages were never retained as repository objects, so their exact
bytes cannot be machine-reproduced. The topology-preservation claim is instead falsified against the retained
D0 packet/review/receipt and current accepted decisions; no missing preimage is fabricated as evidence.

**Naming namespace:** `[V]` within the post-D0 execution plan, implementation inventory, remaining-plan
handoff and transition handoffs, `Stage N` means an execution Stage. Those documents translate Internal
Alpha's older “Stage 04” spelling to **milestone slice 4** so it cannot be confused with execution Stage 4.
Accepted normative and historical source documents retain their original wording; this is not a
repository-wide retroactive rename.

Evidence markers retain the repository meanings:

- `[V]`: verified current fact or accepted authority;
- `[R]`: refuted claim with the corrected form stated;
- `[A]`: material choice requiring Boss confirmation;
- `[U]`: unavailable evidence that blocks the associated completion claim.

## 2. What constitutes a Stage

A Stage must satisfy all five properties:

1. **One vertical outcome.** It ends in a capability that can be executed and falsified, not merely a set of
   reviewed documents.
2. **Stable dependency output.** The next Stage consumes a frozen interface/postimage rather than a moving
   research draft.
3. **Bounded authority surface.** One owner or tightly coupled owner cut controls the Stage; unrelated product
   layers do not enter early.
4. **Internal gates stay internal.** Whole-SHA confirmation, F01–F18 decisions, RED, GREEN and review are
   checkpoints inside the owning Stage, not standalone Stages.
5. **Frozen-postimage handoff boundary.** Completion produces an exact receipt and handoff before Decision
   #58's persistent roadmap goal advances. A retained Boss stop, including whole-SHA and material-choice/input
   gates, emits an exact checkpoint handoff without becoming a Stage; a fresh conversation may resume from
   that checkpoint without weakening the one-goal roadmap or changing Stage granularity.

`[R]` “Everything before the first production slice belongs in Stage 0” is rejected. That rule created an
unbounded preparation Stage containing R, B2, Operations, A-local and the first physical implementation.

## 3. Canonical dependency chain

```text
Stage 0  authority/tooling/security baseline
  -> Stage 1  R schema + canonical/pure authority API core
  -> Stage 2  Operations + Configuration + Assets + cross-guards
  -> Stage 3  P parent + A-local v4 durability
  -> Stage 4  B1/B2/B3 physical parents and position manifest
  -> Stage 5  joint session + configured provider + global classifier seam
  -> Stage 6  core publisher/initializer/reopen + seed/root/shared/post-D closure
  -> Stage 7  identity/OIDC/authorization/admin owner slice
  -> Stage 8  Action + Transcript + Navigation + full Turn/O12 owner slice
  -> Stage 9  Workspace + Fleet + lifecycle/resource owner slice
  -> Stage 10 Web product + exact product composition + fresh root/shared/Docker integration
  -> Stage 11 Firecracker/O10 Internal Alpha
  -> Stage 12 production credential/egress/effect broker
  -> Stage 13 production object CAS + physical GC
  -> Stage 14 production/off-host backup + restore
  -> Stage 15 Postgres O12 + cross-host recovery
  -> Stage 16 measured scale + production promotion
```

The chain has seventeen Stages numbered 0–16. Stage 0 is complete. Corrected Stage 1 is next and has not
started. The extra Stage is a dependency boundary: complete global-classifier declarations require the
physical outputs of Stages 1–4, while root/shared publication remains a separate Stage-6 choice surface.

## 4. Stage definitions

### Stage 0 — Authority, tooling and security baseline

**Problem solved:** downstream implementation has one current authority snapshot, one supported runtime and no
ambiguous D0 topology.

**Ordered work:**

1. confirm S0-00–S0-12 and Decision #56;
2. close Tool owner, helper/seed/raw-preview ownership and exact Node/package roots;
3. bind current #39/#40/#49/#50/#51/#53 bytes and close S0-08/S0-09;
4. create/review the local Stage-0 evidence commit;
5. repair durable-store to v4-only and review the refreshed umbrella ledger; and
6. draft, review and whole-SHA confirm the D0 successor.

**Executable evidence:** exact owner/Node/package gates, S0-08/S0-09 gates and adjacent aggregates; local
commit `96c58ca27f76a09da3f522cdd62cf1cf167eb092` preserves the authorized step-7 evidence paths.

**Exit:** `[V] COMPLETE` only as the conjunction of Tool owner 6/6, codec owner 19/19, S0-08 11/11, the
uncommitted exact S0-09 working-tree postimage through Registry/Admin mainline 160/160, exact selected-Node
host/Linux Gate-2 evidence, current-byte Opus/Fable reviews and D0 receipt
`962eebf471d2210cc4e4c300dbf470ce16bcbe2c977b547d1667ed15d614fd0d`, as assembled by
`docs/reviews/internal-alpha/execution-stage-00-completion-20260902.md`.

**Not delivered:** no R/joint-B2 implementation, global manifest, publisher, product or milestone slice 4
credit. Gate 1 remains `[U] HISTORICAL EFFORT UNRECOVERABLE`; Decision #56 supplies only the explicit
process/risk exception and never relabels that historical effort complete.

### Stage 1 — R schema and canonical/pure authority API core

**Problem solved:** the R owner has one exact dual-driver schema and canonical/pure authority API core. Schema
installation/validation, random-id and canonical-request codecs, pure capability/provenance rules and fixed
public semantic contracts are executable and falsifiable without pretending the later physical graph exists.

**Prerequisite:** completed Stage 0, selected D0 S01–S12 and accepted Decision #57.

**Internal order:**

1. inventory the exact schema/pure-API production and test surface, separating already-green current evidence
   from missing exact schema, codec, provenance, error-order and dual-driver negatives;
2. render complete raw UTF-8 postimages for `registry-admin-policy-v12-schema.ts` and
   `registry-admin-policy-v12.ts` plus the exact intended-reason RED test/package bytes;
3. bind SHA-256/LF/bytes, source/import ownership and an explicit absence ledger for PI-A-R, concrete
   writer/reader/reopen/assembly/openers, configured dispatch, B parents, F01–F18, roots/shared records and
   publication;
4. freeze current B1 Session-genesis/tag-`0b` semantic declarations as Stage-1 inputs under Decision #57's
   bidirectional supersession/rerun rule;
5. obtain independent Opus 5/high and Fable 5/high review, repair every reproduced P0/P1/P2 and cheap P3, emit
   `docs/handoffs/stage-01-checkpoint-YYYYMMDD.md` and stop for Boss's explicit whole-SHA literal-postimage
   confirmation;
6. after confirmation, resume from that checkpoint, write/run the intended-reason RED against the frozen
   pre-GREEN bytes and preserve its exact failure reason;
7. implement the smallest fresh-only schema/pure-API postimage; and
8. run targeted schema/codec/canonical/provenance/error tests, schema execution on both SQLite drivers,
   adjacent semantic/typecheck/diff gates and exact current-byte Opus/Fable review.

**Vertical deliverable:** the exact two-file R schema/API generation is implemented and reusable by later
Stages without a guessed classifier, physical owner, opener or publisher.

**Exit:** RED failed for the intended reason; every named GREEN/negative, dual-driver schema, adjacent
semantic and typecheck gate passes with zero skip/todo; reviews have no unresolved P0/P1/P2; an exact
completion receipt and Stage-1-to-Stage-2 handoff exist.

**Must not include:** a concrete writer, reader, reopen implementation, assembly, production opener,
cross-owner aggregate reopen, configured/global classifier, PI-A-R, B1/B2/B3 physical parent, F01–F18,
global root/shared record, publisher, product route or compatibility path. Database opens remain test-only
adapters and earn no production-opener credit.

### Stage 2 — Operations, Configuration, Assets and cross-guards

**Problem solved:** stable R contracts are consumed by complete owner-specific Operations, Configuration and
Assets APIs, cross-guards and the exact cross-owner aggregate-reopen glue without creating production opener
or publisher authority.

**Prerequisite:** Stage 1 exact implementation postimage.

**Internal order:**

1. render the complete step-2 annex against the frozen Stage-1 schema/API contracts;
2. freeze asset/configuration/operation APIs, SQL, codecs, nonproduction driver adapters and cross-guards;
3. render the full `registry-admin-policy-v12-aggregate-reopen.ts` postimage only after the exact Asset and
   Configuration reopen ports exist;
4. retain `HOLD-OP-01` shared digest and `HOLD-OP-04` deployable-root/direct-importer inventory as external P2
   boundaries until Stage 6 owns one complete configured/core-publication snapshot;
5. independently review the complete step-2 annex, emit the §6 checkpoint and stop for Boss whole-SHA
   confirmation;
6. run intended-reason REDs for conflict/replay/cross-owner/opening failures; and
7. implement and run owner, aggregate-reopen, dual-driver, adjacent and typecheck gates.

**Vertical deliverable:** executable owner-level Operations/Configuration/Assets APIs and exact
Asset/Configuration/R aggregate-reopen glue whose cross-owner facts are exact against Stage 1.

**Exit:** the complete step-2 postimage passes its exact gates and reviews; OP-01/OP-04 remain explicitly
deferred to Stage 6 and later changed-snapshot recomputations, not guessed or silently treated as closed.

**Must not include:** production R assembly/opener, configured/global classifier, publisher, global root or
shared-record closure. Exact test driver adapters receive no production-opener credit.

### Stage 3 — P parent and A-local v4 durability

**Problem solved:** the exact sandbox/model-profile parent exists and A-local owns one v4-only durable binding,
codec and repair-safe backup/restore path.

**Prerequisite:** frozen Stages 1–2.

**Retained Boss gates:** the exact P sandbox-profile/model-profile parent postimage, including codecs,
model/provider fields, retained DDL, same-source client provenance, owners, importers, roots and shared
records, must be confirmed before A-local implementation.

**Internal order:**

1. close and exact-pin the P sandbox-profile/model-profile parent source;
2. present and select the material A-local physical/API alternative;
3. render complete v4 DDL, API, SQL, codec, ports, file-repair and TDD bytes;
4. independently review the complete A-local postimage, emit the §6 checkpoint, stop for Boss whole-SHA
   confirmation, then resume the persistent roadmap goal from that exact checkpoint; and
5. implement intended RED/GREEN plus backup/restore/crash/corruption gates.

**Vertical deliverable:** fresh-v12 A-local state can be created, validated, backed up and restored against the
exact P/R inputs.

**Exit:** V3/V2 are rejected, no migration or fallback exists, cross-driver and fault-injection gates pass,
and the exact postimage is reviewed.

**Must not include:** Package-B physical parents, the global classifier, a production opener or publisher, or
root/shared closure. Those remain owned by Stages 4–6 in dependency order.

### Stage 4 — B1/B2/B3 physical parents and ACTIVE position manifest

**Problem solved:** every ACTIVE route has real B1/B2/B3 parent/signature/predicate bytes and one exhaustive
physical position manifest; no fixture, historical fragment or semantic lower bound is credited as physical
closure.

**Prerequisite:** Stages 1–3 stable.

**Retained Boss gates:** Navigation stale-base disposition and the separately reviewed complete Package-B
physical parent-interface whole-SHA annex.

**Internal order:**

1. draft the coupled Package-B parent-interface annex against the exact Stage-1–3 postimages;
2. independently review that annex, emit the §6 checkpoint and stop for Boss's explicit whole-SHA
   confirmation;
3. freeze and implement real B1/B2/B3 parent owners, including exact B2 assertion-consumption and reverse
   parent/signature/predicate physical bytes;
4. reject fixture, historical and five-key-stub parent credit;
5. enumerate the complete R/CFG/AST/B1/B2/B3/A/P position set, exact relations/constraints/guards/source
   owners and B3 `entry_plan_digest` inputs in one same-snapshot carrier;
6. close every physical owner/position negative control and dual-driver DDL/codec gate needed by the manifest;
   and
7. freeze that exact physical position generation for Stage 5 under Decision #57's bidirectional
   supersession/rerun rule.

**Vertical deliverable:** real B1/B2/B3 parent owners plus one exhaustive ACTIVE physical position manifest
whose complete physical inputs are available to the later global classifier.

**Exit:** the Package-B annex has independent review and explicit whole-SHA Boss receipt; exact
DDL/codec/position-manifest gates and negative controls pass; every physical position has one owner and no
local fragment is misreported as global publication.

**Must not include:** the five root-bound B2 shared-record encodings or root-hash fields, F15/F18/PI-A-R,
configured/global classifier, publisher, root/shared digest, OP-01/OP-04 closure or compatibility.

### Stage 5 — Joint provider and global classifier seam

**Problem solved:** one joint Session/configured-provider slice reaches R-owned fixed statements through the
selected method-specific static-dispatch topology, with complete physical provenance and no raw/statement
escape.

**Prerequisite:** exact Stage-1 schema/API, Stage-2 cross-owner APIs/reopen glue, Stage-3 P/A owners and
Stage-4 exhaustive physical position manifest.

**Retained Boss gates:** one complete F01–F18/C3 declaration choice and literal postimage, including every
owner-contract row, final signature/import proof, R API extension, publication contribution, assembly, seven
SQLite providers, exact PI-A-R and D0 RED/AST/runtime bytes, must receive independent review and explicit
whole-SHA confirmation before implementation.

**Internal order:**

1. resolve every F01–F18 owner-contract row against the exact Stage-1–4 sources and position manifest;
2. freeze the C3 §5.2 assembly/configured-role block, R final-join surface, atomic F18 vector, F15
   referral/evidence arity and exact PI-A-R;
3. render the complete R API-extension, publication-contribution, assembly and all seven SQLite-provider
   postimages plus every retained/changed/added/removed R file in this generation;
4. assign and close ACTIVE-audit section-8 items 7–9: exact final-join/evidence order, dual-driver interleaving
   fixtures and unknown-COMMIT failure schedules;
5. independently review the complete literal packet, emit the §6 checkpoint and stop for Boss's explicit
   whole-SHA confirmation;
6. exercise all D0 §8 twelve intended-reason RED gates with mandatory AST and runtime evidence; and
7. implement the smallest configured-provider/static-dispatch vertical slice and close targeted,
   dual-driver, adjacent, aggregate, typecheck, diff and current-byte review gates.

**Vertical deliverable:** one joint Session, one configured provider, one route-bound PI-A-R raw-taking inner
and method-specific configured-to-R static dispatch/final join across the complete R concrete generation.

**Exit:** F01–F18, PI-A-R, C3 declarations and all R generation bytes are exact; every D0 RED failed for the
intended reason; GREEN/negative/AST/runtime/dual-driver/aggregate gates pass with zero skip/todo; Opus/Fable
reviews have no unresolved P0/P1/P2; an exact completion receipt and handoff exist.

**Must not include:** a second configured-role zero-argument mint, a second PI-A-R raw-taking inner, a generic
dispatcher, core publisher/root/shared closure, product root, production filesystem-path opener or
compatibility path.

### Stage 6 — Core publisher, initializer, exact reopen and root/shared closure

**Problem solved:** one unique transaction publishes the complete core graph and every core owner reopens the
same exact committed snapshot without repair, implicit creation or a second opener.

**Prerequisite:** complete Stages 1–5 plus Boss-confirmed configured-admission and first-administrator GROUP
inputs, deployment organization/application inputs and sealed root-secret source.

**Retained Boss gates:**

- initializer parent-directory ownership, `O_CREAT`-to-`fchmod` contention,
  `CONTENDED_WAL_PREFLIGHT` retry policy and non-retryable `INSECURE_STATE_PATH` disposition;
- one independently reviewed whole-SHA selection of the complete root-catalog RG1–RG7 branch; and
- a separate independently reviewed whole-SHA RG8 target/probe-helper packet.

**Internal order:**

1. freeze exact GROUP seeds, sealed root-secret capture and secure state-path/WAL preflight;
2. freeze the complete source/import/package/launch catalog under the confirmed RG grammar and independently
   discover every direct importer and launch surface;
3. compute `root_inventory_sha256`, materialize all root-bound B2/shared records in accepted order and have two
   independent encoders reproduce shared digest D;
4. render/hash the zero-import digest artifact, freeze exactly the confirmed support roles/gate/helper and
   produce the post-D source-closure receipt/final manifest;
5. implement the unique `initializeControlPlaneV12`, schema/seed/marker publication and exact-complete
   existing-only reopen through the production runtime and sole filesystem-backed local-kernel opener;
6. close `HOLD-OP-01` and `HOLD-OP-04` on this first complete core snapshot; and
7. run concurrent initializer, unknown-COMMIT, crash, root/shared mismatch and post-marker zero-write
   schedules on both SQLite drivers.

**Vertical deliverable:** one complete core publication containing the exact configured-admission/GROUP
seeds, root-secret, root/shared/post-D artifacts, unique initializer and exact existing-only reopen.

**Exit:** incomplete/extra/mismatched state fails closed; every RG/root/shared/digest identity is exact; fault
injection covers every durable boundary; OP-01/OP-04 close on the same snapshot; no write can be prepared or
executed after the authority marker. Preview/mainline support is explicitly nonproduction and outside every
product root.

### Stage 7 — Real identity, OIDC, authorization and administration

**Problem solved:** a real authenticated actor reaches one audited product administration path.

**Prerequisite:** Stage 6 publisher/reopen and its exact confirmed OIDC/group/root-secret inputs.

**Retained Boss gates:** exact scope/grant/assertion/fact/audit/success/denial matrices for every
Agent/configuration/asset/Session administration action in this Stage.

**Internal order:** OIDC provider/callback/cookie and revalidation; Actor/AuthSession mint/revoke; shared
assertion consumption and action audit; authorization matrices; Agent/config/asset/Session administration;
CLI/Connections/token surfaces.

**Vertical deliverable:** real HTTP identity and dual-gate product administration with durable attribution.

**Exit:** login/revocation/denial/retry/no-preview-reachability tests and Registry/audit aggregates pass; no
synthetic Actor adapter, boot bearer or developer-preview authority is reachable from product
identity/authorization composition. The bounded preview may survive only as a separately invoked non-product
harness, with an executable negative reachability control. If this Stage changes a frozen source/import/root
byte, every affected earlier generation is explicitly superseded/rerun and the confirmed Stage-6 construction
sequence is recomputed from the earliest changed step before fresh publication.

### Stage 8 — Action, Transcript, Navigation and full Turn/O12

**Problem solved:** one product interaction becomes one durable, generation-fenced Action/attempt/Entry and
full Turn with exact Transcript/navigation authority.

**Prerequisite:** Stage 7 identity/authorization and Stage 6 durable publication.

**Retained Boss gates:** exact per-action authorization matrices; product message codec/domain and one-use
delivery handle; Navigation stale-base disposition/physical source graph; and the SessionStorage/ExecutionEnv
development-time separation mechanism.

**Internal order:** first compose final-v12 binding v4, Fleet route ownership, Session/Workspace parents, proof
ledger and exact existing-only openers; then interaction event; ownerless Action; typed mutation/purpose; plan
and attempt seals; Transcript Entry; Navigation Request/Binding/Result; private pi seam; Runtime
route/generation fencing; abort, rotate, drain, retry and unknown-COMMIT schedules.

**Vertical deliverable:** current `turn-authority` path passes on final-v12 bytes and a stale Turn can never
publish current state.

**Exit:** full Turn/O12, binding-v4/lease, owner-first PSE CAS, SessionStorage misuse, Transcript atomicity and
navigation gates pass with current review evidence. Parallel Tool execution has a positive control only on an
explicitly provisioned eligible Sandbox/route; otherwise it is structurally rejected. M2 remains zero-DML
through Internal Alpha. Any frozen source/import/root change explicitly supersedes/reruns affected earlier
generations and produces a fresh publication before exit.

### Stage 9 — Workspace, Fleet, lifecycle and resources

**Problem solved:** full-Turn authority survives Workspace publication, lifecycle transitions, controller
recovery and finite resource admission on one node.

**Prerequisite:** Stage 8.

**Retained Boss gates:** finite Session, Sandbox, Turn, model-call, Runtime-slot, queue and one-node load caps
must be confirmed before resource-admission code or qualification.

**Internal order:** Workspace candidate/manifest durability; lifecycle activation/hibernate/resume/restore;
Fleet ownership and ABA recovery; quotas and bounded queues; process cancellation/reap; final owner aggregates.

**Vertical deliverable:** complete single-node control plane with current Workspace/Fleet/lifecycle behavior.

**Exit:** lifecycle/Fleet/restore/resource/crash schedules pass; 30-day Workspace expiry preserves the full
Transcript and has an explicit expired/clean-filesystem disposition. Any frozen source/import/root change
explicitly supersedes/reruns affected earlier generations and produces a fresh publication before exit.

### Stage 10 — Complete Web product, exact composition and Docker functional preview

**Problem solved:** the final authority path is usable through the real product Web journey on the Docker
validation engine.

**Prerequisite:** Stage 9 exact owner slice.

**Retained Boss gates:** O4 expiry warning/pinning UX, every product-route authorization matrix, and the exact
Docker deployment/load profile.

**Internal order:** disposition the complete existing audited-nonproduct set—R dev preview, model-only
preview, Web message service and `web.ts`—plus the Web-server consumer and SHA oracle through exact
retain/delete/supersession postimages; replace Decision #55 synthetic composition only in the sole product
composition; complete Admin/interaction/lifecycle UX; recompute every affected catalog/root/shared/post-D
descendant from the earliest changed step; fresh-publish the exact product database; run same-origin/Tailnet
browser journeys, security headers, expiry/denial UX, integrated milestone slice 4 review, Docker
backup/restore and bounded load qualification.

**Vertical deliverable:** truthful Docker functional preview of the complete product path.

**Exit:** real-browser and Docker journeys pass without preview identity, sidecar Transcript or compatibility
fallback; product negative reachability and the updated four-member oracle pass; the exact product root/shared
closure and fresh publication are reproduced; integrated milestone slice 4 is exact-zero P0/P1/P2/P3; the GC
grace interval is greater than the maximum measured backup duration and recovery verifies that inequality. No
Firecracker or production label is claimed.

### Stage 11 — Firecracker/O10 Internal Alpha

**Problem solved:** the validated product path runs inside Firecracker+jailer with a proved tenant/daemon
transport boundary.

**Prerequisite:** Stage 10 and explicit O10 choice.

**Retained Boss gates:** O7 shared DAX/virtio-pmem disposition or explicit no-DAX carve-out; real Linux/KVM
host shape; and exact Alpha load profile/cap.

**Internal order:** freeze Firecracker successor schema; recompute every changed source/root/shared descendant
and repeat fresh publication/reopen; implement
Firecracker engine/jailer/vsock topology; prove O10 by dial-out or tenant AF_VSOCK denial; run E1–E5,
containment, recovery and density journeys on real Linux/KVM.

**Vertical deliverable:** Internal Alpha security and engine qualification.

**Exit:** no Docker fallback when Firecracker proof fails; exact Alpha load/host shape and all security gates
pass; a `DOCKER_PREVIEW` receipt is never reused as the Firecracker publication receipt.

### Stage 12 — Production credential, egress and effect broker

**Problem solved:** a production effect crosses the tenant boundary through one policy-selected broker with
least-privilege credentials, stable idempotency and honest unknown outcomes.

**Prerequisite:** Stage 11.

**Retained Boss gates:** effect parent, synchronous/deferred effect classification, credential projection,
brokered egress, provider idempotency and every associated failure-topology choice.

**Internal order:** freeze the effect authority graph; implement short-lived credential projection and
policy-selected egress; persist intent/outbox before dispatch; append immutable result audit; prove abort,
expiry, replay and unknown-outcome schedules.

**Vertical deliverable:** independently executable production effect broker with no guest master credential.

**Exit:** provider and broker matrices pass without claiming generic exactly-once remote effects; late or
unknown outcomes append evidence but cannot change current Session authority.

### Stage 13 — Production object CAS and physical GC

**Problem solved:** production object bytes have one Postgres-owned CAS graph and recoverable physical-GC
path under concurrent ingest.

**Prerequisite:** Stage 12.

**Retained Boss gates:** production object adapter, restore shape, packing/indexing policy, live-byte
accounting and old-pack grace interval.

**Internal order:** publish the object ownership graph; enforce bytes-before-manifest; implement mixed-pack
mark/sweep/repack; atomically switch indexes; retain old packs through the confirmed grace; exercise every
crash point with concurrent ingest.

**Vertical deliverable:** production CAS whose logical ownership and physical reclamation are independently
falsifiable.

**Exit:** the 100,000-manifest mixed live/dead pack schedule and recovery matrix pass with no dual object
reader/writer or Alpha-store production relabel.

### Stage 14 — Production/off-host backup and restore

**Problem solved:** attributed schema-v12 state can be backed up off host and restored through the production
object/Postgres adapters under an external trust anchor.

**Prerequisite:** Stage 13.

**Retained Boss gates:** off-host destination, external trust anchor, credential boundary, retention policy
and the exact production restore point.

**Internal order:** extend attributed restore semantics to the production adapters; implement off-host
backup; bind manifests to the external trust anchor; prove corrupt, partial, stale and interrupted restore
schedules without reviving the historical restore API.

**Vertical deliverable:** operational production backup/restore with independently verified provenance.

**Exit:** backup, restore and disaster-recovery runbooks pass on exact production bytes, including rejection
of corrupt or unattributed state.

### Stage 15 — Postgres O12 and cross-host recovery

**Problem solved:** full Turn/O12 authority and all production stores survive controller and Runtime movement
across hosts on one fresh Postgres publication.

**Prerequisite:** Stage 14.

**Retained Boss gates:** fresh Postgres graph/publication, DB-time lease and row-lock/CAS semantics,
host-owned endpoint allocation, failover topology and every publication/abort crash disposition.

**Internal order:** prove typed semantic parity with SQLite; recompute every Postgres-changed source/root/shared
descendant and publish one fresh Postgres graph with no dual reader or online migration; run two independent
Runtime/controllers; implement endpoint ownership and failover; replay all publication/abort crash points
against Transcript, Workspace and effect stores.

**Vertical deliverable:** cross-host production control plane with current O12 fencing.

**Exit:** Postgres parity, two-controller, failover and cross-host recovery matrices pass; stale owners cannot
publish current state and local mechanisms are not relabeled production.

### Stage 16 — Measured scale and production promotion

**Problem solved:** the complete production path has measured capacity, recovery and operational headroom at
the accepted workload distribution.

**Prerequisite:** Stage 15.

**Retained Boss gates:** O5 workload/lifecycle/Workspace rate distributions; the Stage-11 O7 disposition
remeasured for the production memory plan; 100,000 durable Session and 5,000 HOT Sandbox targets; separate
Runtime/model concurrency; GC cadence; host-drain policy; and required CPU/memory/storage/network headroom.

**Internal order:** measure O5 inputs; freeze finite production caps; qualify 100,000 durable Sessions and
5,000 HOT Sandboxes including full E3/E5 density/route gates; exercise GC cadence, host drain, recovery and
capacity exhaustion; close per-stream runbooks and the final production review.

**Vertical deliverable:** deployable production control plane with measured recovery and scale evidence.

**Exit:** every production stream has an explicit owner, failure topology, runbook and measured gate; all
accepted capacity and recovery targets pass; no Alpha or local mechanism is relabeled production by analogy.

## 5. Per-Stage delivery protocol

Every Stage uses this order:

1. read the current stage input identities and accepted decisions;
2. close only material choices needed by the first slice;
3. freeze and independently review any required whole-SHA annex;
4. obtain Boss confirmation at explicitly retained gates;
5. write an intended-reason RED before production GREEN;
6. implement the smallest fresh-only vertical mechanism;
7. run targeted, adjacent, aggregate, typecheck, diff and platform gates;
8. run Opus 5/high adversarial review and mandatory independent Fable 5/high review;
9. correct every reproduced P0/P1/P2 and cheap P3, then rerun affected evidence;
10. write `docs/reviews/internal-alpha/execution-stage-XX-completion-YYYYMMDD.md` as the Stage completion
    receipt and write the next-stage handoff.

No Stage closes because documents are reviewed or a happy path is green. Its vertical output and negative
controls must be executable on the exact reviewed bytes.

## 6. Persistent roadmap-goal and handoff protocol

Decision #58 assigns corrected Stages 1–16 to one new persistent roadmap `/goal`. Each Stage still owns one
bounded executable postimage, exact exit conjunction, completion receipt and handoff; Stage completion
advances the roadmap goal but does not complete or replace it. Ordinary implementation/review issues use the
documented recommendation without waiting for another choice. Only a retained explicit Boss gate, a genuine
new material design fork or an external authority requirement may pause the goal for input.

At any in-Stage Boss stop, including a whole-SHA or material-choice/input gate:

1. write `docs/handoffs/stage-XX-checkpoint-YYYYMMDD.md` using the same evidence inventory as a Stage handoff;
2. record the exact annex SHA/counts when applicable, or the exact options/inputs and pending decision text;
   also record review sessions/results, the goal objective and all dirty inputs;
3. stop for Boss confirmation; and
4. after confirmation, reverify the checkpoint and resume the same roadmap goal at the same Stage; use a fresh
   conversation when Boss requests one or recovery/context isolation requires it.

At Stage completion:

1. update this plan's Stage status and exact evidence links;
2. update `docs/remaining-plan-handoff.md` current state and dependency chain;
3. create `docs/reviews/internal-alpha/execution-stage-XX-completion-YYYYMMDD.md`, then create
   `docs/handoffs/stage-XX-to-stage-YY-YYYYMMDD.md` from the template below;
4. record branch/HEAD, relevant commit/tree/blob identities, worktree/index/remote state and every untracked or
   dirty input consumed;
5. list exact accepted decisions, review sessions/results, test commands/results and retained non-authority;
6. state the next Stage's first intended-reason RED and stop gates; and
7. update the persistent roadmap goal's current Stage only when the completed Stage's exit criteria are
   actually satisfied, then continue to the next Stage without a routine approval stop.

New roadmap-goal or recovery-conversation bootstrap:

```text
Read completely, in order:
1. AGENTS.md
2. docs/core-principles.md
3. docs/implementation-stage-execution-plan.md
4. docs/remaining-plan-handoff.md
5. the latest docs/handoffs/stage-XX-to-stage-YY-YYYYMMDD.md

Verify every exact identity named by the handoff before editing.
Create or resume the one Decision-#58 roadmap /goal for corrected Stages 1–16.
Start with the handoff's first intended-reason RED or required whole-SHA research gate.
Do not infer authority from an earlier Stage, historical test count or dirty worktree path.
```

## 7. Stage handoff template

```markdown
# Stage XX -> Stage YY handoff

- Stage XX status and exact `docs/reviews/internal-alpha/execution-stage-XX-completion-YYYYMMDD.md` receipt
- Branch / HEAD / local-only commits / remote containment
- Clean, dirty and untracked path inventory
- Accepted decisions and whole-SHA receipts
- Implemented vertical capability
- Targeted, adjacent and aggregate gate results
- Opus/Fable sessions, results and residual findings
- Refuted shortcuts and compatibility exclusions
- Stage YY exact prerequisites
- Stage YY first material choice or intended-reason RED
- Explicit stop conditions requiring Boss confirmation
- Commands to reproduce current evidence
```

An in-Stage checkpoint uses the same fields, replaces the title with `Stage XX checkpoint`, and additionally
records the pending whole-SHA annex identity and exact Boss confirmation text required to continue.

## 8. Current transition

- **Completed:** Stage 0.
- **Completed planning correction:** Decision #57 / SO01–SO10, with receipt
  `818b27479dea45de7eb4b9652919a9c5b8fc6ee5bacbe45ec72569672d91b11c`.
- **Next:** Stage 1 — R schema and canonical/pure authority API core; implementation has not started.
- **First action:** inventory and render the complete two-file Stage-1 schema/API generation plus intended-
  reason RED bytes; do not edit production source until that literal packet reaches its retained whole-SHA
  implementation gate.
- **Current `/goal` service state:** `[V]` the goal service reports the previous broad roadmap goal as `blocked`
  but still unfinished. The service exposes no agent-side resume operation and rejects creating a
  replacement goal. Boss must clear/reset that record from the product-side `/goal` control in the new
  conversation before creating Decision #58's persistent roadmap goal. Preserve the old objective and reset
  event; do not falsely mark it complete.

Exact persistent roadmap `/goal` objective:

```text
Complete corrected Stages 1–16 in docs/implementation-stage-execution-plan.md in dependency order under
Decisions #57–#58. For every Stage: consume only frozen predecessor outputs; honor every retained material and
whole-SHA Boss gate; freeze and independently review required literal postimages before implementation; prove
the intended-reason RED before the smallest fresh-only GREEN; close targeted, negative, dual-driver where
applicable, adjacent, aggregate, typecheck, diff, Opus and Fable gates; write the exact completion receipt,
update all live plans and write the next handoff before advancing. Resolve ordinary implementation/review
issues using the documented recommendation without pausing; stop only for an explicit retained Boss gate, a
genuine new material design fork or required external authority. Begin with corrected Stage 1's complete
two-file R schema/canonical-pure-API generation and do not pull later Stage work forward. Add no compatibility,
alias, migration, fallback, predecessor digest, fixture parent, second opener or partial publisher.
```
