# Corrected Stage 04 material-scope fork packet

**Status:** `[U] REVIEWED ONCE / REVIEW REPAIRS APPLIED / WHOLE-SHA BOSS CONFIRMATION REQUIRED.`

## 1. Authority snapshot and verified contradiction

The scope review used this complete pre-confirmation authority snapshot. Line and byte counts are LF / raw
bytes.

| Authority | SHA-256 | LF / bytes | Role |
|---|---|---:|---|
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 | normative platform boundaries |
| `docs/decisions.md` | `08ee91fc5afcc7f93cbf1eeb7edfa9febb52109c224da512e6fed6ac475ada57` | 6,165 / 481,060 | accepted Decisions #57–#58 and retained semantic decisions |
| `docs/research/stage-02-operations-configuration-assets-literal-postimage-20260903.md` | `4e5c1fedf110cc2bffc19d88d448e9120fe2dcc739ffe71f2f22f51b873afd6e` | 270 / 17,964 | frozen Stage-2 material |
| `docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md` | `4f316e1f79d4f4e6f691885d12408ed73ec36af0f03c51728a29e7ec73e91809` | 87 / 7,627 | Stage-2 receipt, subject only to section 6's immutable erratum |
| `docs/handoffs/stage-02-to-stage-03-20260904.md` | `c28b3d62b9ebbe366e48a987b127c9da9aa6c190d96fbdc2cff66ad60989c875` | 140 / 9,025 | frozen Stage-2 handoff |
| `docs/research/stage-03-material-choice-packet-20260904.md` | `6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` | 754 / 52,120 | Boss-confirmed Stage-3 material |
| `docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md` | `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` | 89 / 5,951 | frozen Stage-3 receipt |
| `docs/handoffs/stage-03-to-stage-04-20260904.md` | `246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` | 46 / 2,840 | frozen Stage-3 handoff |
| `docs/research/stage-04-material-choice-packet-20260904.md` | `755ebf7b3df64c5e89f29f3fcf14835972d06b5459d1956da6a03877af3ec862` | 309 / 25,311 | original Boss-confirmed Stage-4 tuple |
| `docs/reviews/internal-alpha/stage-04-material-choice-review-20260904.md` | `432c1f8c529867b29d3559e38b656fa259c40bbce6728875a83608e183547e35` | 62 / 3,766 | original packet's single-model review receipt |
| `docs/reviews/internal-alpha/stage-04-implementation-review-20260905.md` | `1ea060e0fb8eb758dbcfd6dc0c747c0e8df6836d1e1caa8073f3ee5a2c75914a` | 60 / 3,852 | current-byte implementation review that exposed this fork |

`[V]` The repository branch is `feat/assistant-ui-agent-messaging`; current HEAD and the frozen predecessor
handoff commit are `0d6c56d9bf17a468300880ee98086d32f1b72a3d`. The worktree remains intentionally dirty with tracked and
untracked Stage-1–4 material; no reset, clean, checkout, local commit or destructive overwrite is part of this
fork.

`[V]` Boss confirmed the original Stage-4 packet at the exact hash above and authorized RED/GREEN. The sole
current-byte `claude-opus-5` implementation review then proved that its atomic tuple cannot be implemented
honestly (`stage-04-implementation-review-20260905.md:19-38`).

`[R]` The original packet simultaneously requires real, non-fixture B1/B2/B3 physical parents, an exhaustive
15-group/71-position manifest with no codec/referral omission, eight fresh Stage-4 source paths, no Stage-5+
physical work, and a concrete B3 effect state machine whose exact edges it leaves unselected. No frozen
Stage-1–3 owner creates the required fresh `mutations`, interaction-event or navigation-source parents; four
mandatory Stage-4 sources have no source-position slot; two B4 slots and one R slot name nonexistent or
misowned exports. Fixtures, a historical mutation table, empty metadata or a guessed graph would violate
Decision #56 S0-12 (`docs/decisions.md:6017-6019`) and Decision #57's retained Package-B whole-SHA gate
(`docs/decisions.md:6092-6097`).

`[V]` The first implementation attempt therefore has no Stage-4 completion credit. Its files remain an
uncommitted diagnostic draft; this fork neither deletes/reset those bytes nor presents them as accepted
postimages.

## 2. Options and selected recommendation

### Option A — expand Stage 4 at the physical dependency cut (**selected and recommended**)

Supersede only the defective Stage-4 atomic tuple. Keep Stages 1–3 frozen and keep Stage 5 and later in their
existing order. Stage 4 first owns the exact fresh mutation, interaction-event and navigation Request/attempt
binding parent schemas needed by B2/B3, then owns B1/B2/B3, their fixed-port contracts, the temporal carrier
and corrected exhaustive position/source-closure generation. Stage 8 later adds navigation Result and product
dispatchers/full Turn-navigation operations; it does not redefine these Stage-4 bytes.

`[C]` This is the smallest dependency-complete repair. It changes Decision #57's Stage-4/Stage-8 content
boundary, but not its dependency order. After Boss confirms this packet, a new accepted Decision #59 and all
live plans must record that bounded supersession before the literal annex is rendered.

### Option B — move the Stage-8 physical parent slice before Stage 4

Split and reorder Stage 8 so its parent slice precedes Stage 4, then move its remaining product operations
back to the old Stage-8 position. `[R]` This invalidates more handoffs and creates a second stage-order
correction without solving more of the dependency cut.

### Option C — retain fixture or interface-only parents

Keep the current 71 rows and prove B2/B3 against hand-written parent tables or declarations. `[R]` This is
the fixture/five-key-stub credit explicitly forbidden by S0-12.

### Option D — shrink Stage 4 and defer B2/B3 to Stage 8

Leave only B1/manifest fragments in Stage 4. `[R]` Stage 5 and Stage 6 require the complete Stage-4 physical
position closure, so deferring B2/B3 beyond them recreates the pre-Stage-6 dependency cycle that Decision #57
was accepted to remove (`docs/decisions.md:6039-6082`).

## 3. Exact correction boundary selected by Option A

### 3.1 Fresh physical parent paths and relation ownership

The complete literal annex must add exactly these fresh owners:

```text
skeleton/runtime/src/platform/session-mutation-v12-schema.ts
skeleton/runtime/src/platform/session-interaction-event-v12-schema.ts
skeleton/runtime/src/platform/session-tree-navigation-v12-schema.ts
```

They map to exactly four Stage-4 parent relations:

```text
session-mutation-v12-schema.ts          -> mutations
session-interaction-event-v12-schema.ts -> platform_interaction_events
session-tree-navigation-v12-schema.ts   -> platform_tree_navigation_requests
session-tree-navigation-v12-schema.ts   -> platform_tree_navigation_attempt_bindings
```

`platform_tree_navigation_results` is not a Stage-4 relation. Stage 8 owns that Result and the full product
navigation operation slice. The Request and attempt binding alone provide the retained source/attempt parent
needed by Stage-4 B3 without pulling Result dispatch forward.

`[C]` The unified physical name remains `mutations`, as selected by Decision #43 and the live route/Turn
spec (`docs/decisions.md:3980-4022`; `docs/specs/route-turn-authority.md:5686-5701`). The fresh final
composition structurally excludes the historical `control-plane-authority.ts`; identical spelling gives the
historical relation zero parent or implementation credit and creates no dual installation. No rename, alias,
migration or compatibility surface is added.

The interaction relation spelling is exactly `platform_interaction_events`; the draft spelling
`web_interaction_events` is rejected and receives no alias. `platform_tree_navigation_requests` and
`platform_tree_navigation_attempt_bindings` are the only fresh-v12 navigation spellings in Stage 4.

At scope level, interaction event semantics are exactly `event_kind IN ('INGRESS', 'STEERING')`. The annex
must select the complete literal column order, affinity, collation and CHECK bytes; this semantic selection is
not permission to treat the current diagnostic draft as the pre-reviewed literal postimage.

### 3.2 Exact Stage-4 freeze surface

The annex must freeze the complete postimages for all ten existing B1/B2/B3 owner relations (B1 two, B2 one,
B3 seven), all four fresh parent relations, every owner API and codec, every fixed statement-port contract,
the Runtime-producer bridge, the temporal carrier and every manifest record/generator/test. It must freeze
every column/order/affinity/collation, key and conflict domain, immediate/deferred FK, CHECK, trigger, SQL
statement, API signature, closed result/error union, import and negative control. Partial owner or test-only
postimages are not sufficient.

Stage 4 defines the production fixed-port interfaces used by B1/B2/B3 but no concrete production provider,
database opener or port minter. Its dual-driver tests must use exact inline test-only adapters that mint those
fixed ports over `node:sqlite` and `better-sqlite3`. Those adapters are evidence only: they receive no
production-parent, provider or manifest-position credit. Stage 5 owns the concrete production provider and
opener.

### 3.3 B2 correction

The B2 table remains the confirmed eleven-column table and two-arm XOR. Its mutation FK remains immediate;
its event FK targets `platform_interaction_events` and remains deferred. Mutation birth precedes MUTATION
consumption, so the final mutation parent embeds the deferred reverse-totality edge to the exact B2 consumer
identity. STEERING consumption precedes event birth, so event birth is guarded by `event_kind = 'STEERING'`
and proves the complete provider tuple plus origin assertion/actor/trace. INGRESS does not require assertion
consumption. The four semantic reverse positions remain guards/constraints, never tables.

No generic SQL executor enters the B2 runtime owner. Its provider-minted fixed statement port is bound to one
provider identity and one exact Session and exposes only the frozen consume and read/reopen methods.

### 3.4 B3 correction

The seven confirmed B3 relations remain. Action birth gains exact immediate source-parent edges to
`platform_interaction_events`, Runtime-producer evidence or the retained navigation Request according to the
closed four-kind matrix. Runtime-producer evidence is inserted before its Action and matches exact Session,
Action, mutation and service identity. Navigation stale-base compares the Request's retained base triple with
one provider-read current PSE/proof/semantic-leaf triple; only the expected retained Request value crosses the
caller boundary. Mismatch is `STALE_BASE`, zero DML and zero sequence allocation.

Runtime B3 owners receive only provider-minted fixed statement ports. `PublicationMutationSql` remains
permitted solely for publication-time schema-fragment installation and is forbidden as a runtime B1/B2/B3
role input.

`[C]` The exact effect transition graph is:

```text
PENDING      -> DISPATCHABLE | SUCCEEDED | FAILED | UNKNOWN | CANCELLED
DISPATCHABLE -> DISPATCHING | CANCELLED
DISPATCHING  -> SUCCEEDED | FAILED | UNKNOWN
UNKNOWN      -> SUCCEEDED | FAILED
SUCCEEDED | FAILED | CANCELLED -> no transition
```

`PENDING -> SUCCEEDED|FAILED|UNKNOWN` is synchronous completion. `PENDING -> CANCELLED` proves no dispatch.
`DISPATCHABLE -> CANCELLED` lets the undispatched broker path cancel without entering `DISPATCHING`.
`PENDING -> DISPATCHABLE -> DISPATCHING` is the deferred broker path. An honest late provider result may
refine `UNKNOWN` only to `SUCCEEDED` or `FAILED`; it never returns to a dispatchable state. No same-state
update is legal.

### 3.5 B1 and unknown-COMMIT correction

B1 keeps the ten-node binding-last order. Its provider observation returns a sealed exact-current-graph
classification, not ten uncorrelated caller-interpretable booleans. A COMPLETE replay result is rebuilt from
fully stepped stored rows and byte-compared with every request correlation before return. The fixed COMMIT
port returns exactly `COMMITTED`, `KNOWN_ROLLBACK` or `UNKNOWN` and guarantees the transaction-bearing
connection is closed/discarded on every outcome. `UNKNOWN` never retries; only a fresh reopen can classify.

The Workspace allocator birth remains one, but Stage 4 freezes identity only. Any increment protocol is
owned by the later Workspace candidate transaction and is absent here; the diagnostic draft's arbitrary
monotonic jump receives no credit.

### 3.6 Temporal carrier correction

The credited source path is exactly:

```text
skeleton/runtime/src/platform/final-v12-unknown-commit-temporal-carrier.ts
```

The diagnostic R-prefixed path
`registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts` remains uncredited until annex
confirmation. The literal annex must list its removal and exact replacement; implementation applies that
removal/addition with `apply_patch`, with no alias or re-export.

The carrier is not a fourth semantic owner. It has no database/file/classifier authority and performs no
semantic arbitration. It enforces only fixed B1 -> B2 -> B3 temporal composition inside one provider-private
same-snapshot frame. Each owner first validates its owner-minted referral without consumption; after all three
validations succeed, each consumes once and attaches only an opaque owner-sealed contribution. The carrier
invokes one fixed downstream seal method and returns `void`. It exposes no row, SQL, handle, id vector, count,
digest-only evidence or classifier result. Forgery, wrong owner/provider/Session, reordered use, partial
validation, replay or owner failure invalidates the frame before cleanup; no frame is reusable.

## 4. Corrected exhaustive manifest rule

The numeric value 71 is withdrawn rather than preserved dishonestly. The literal annex recomputes and freezes
the count only after every dependency-complete owner export exists.

`[C]` Serialization uses exactly these sixteen groups in this exact order:

```text
P_PROFILE
P_MODEL
P_SERVICE
R_SESSION_WEB_C_ASSET
R_ASSERTION_ACTION_OPERATION_AUDIT
R_OPERATIONS
R_OPERATIONS_CROSS_GUARDS
A_LOCAL
IMPORTED_PSE
IMPORTED_PROOF
IMPORTED_ORDINARY
B0_SESSION_SOURCE_PARENTS
B2_ASSERTION_CONSUMPTION
B1
B3
TEMPORAL_CARRIER
```

The annex must map every owned export/operation/constraint/guard/API/codec/bridge/carrier position across the
ten B1/B2/B3 relations and four new parent relations; no owner or codec may be omitted merely to preserve a
count. The two nonexistent B4 rows move back to Stage 6. The R assertion partition position remains and names
the existing `REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12` export from
`registry-admin-policy-v12-schema.ts`; Stage 4 does not invent `RegistryAssertionActionPartitionV12` or
modify the frozen Stage-1 API. A-local file and repair positions map to
`deployment-binding-file-v4.ts` and `deployment-binding-repair-v4.ts`. R schema-parent positions map to
`registry-admin-policy-v12-schema.ts`, never the pure API file.

Each record has the confirmed shared fields plus `source_closure`, an ordered list limited to the exact
primary owner and its direct production-source inputs, with each path's raw SHA-256. It excludes tests,
importers and launch roots. Stage 5 owns later configured-provider input closure; Stage 6 owns importer,
launch-root and publisher/root closure. `module_path` remains the primary owner only.

For every array-valued inapplicable field the exact typed marker is `["NOT_APPLICABLE"]`; for every
scalar-valued inapplicable field it is `"NOT_APPLICABLE"`. This supersedes the diagnostic draft's empty
metadata convention. `root_sha256` alone remains the empty string until Stage 6. The generator fails closed
when an owned export/operation is absent from its mapped module, a source hash is stale, group/position order
drifts, or an unlisted direct production input reaches the position.

No final count, record digest or source hash is guessed in this scope packet. Those are literal-annex outputs
and require that annex's one-model review and whole-SHA Boss confirmation.

## 5. Existing draft disposition

The current diagnostic draft remains byte-preserved until the literal annex is confirmed; it receives no
completion credit and its now-stale manifest hashes are expected. After annex confirmation, apply the exact
test postimages first to the same paths and run them against the uncredited draft plus missing new owners.
Record each intended-reason failure. Only then apply the exact source postimages to those same paths, add the
new owners and remove the superseded carrier path. This is an auditable RED/GREEN transition, not a reset,
clean, bulk overwrite or retroactive claim about the original two existence tests.

## 6. Immutable Stage-2 receipt erratum

`[V]` Stage-2 receipt line 28 records
`registry-agent-assets-v12-operations.test.ts` as SHA-256
`601127d24b56260af99a5ea6e48ba1752b37d45bb3a5e7d94a03fb3558963f0b`, 1,369 LF / 54,918 bytes. The
hash was measured immediately before a one-byte trailing-space repair; the frozen receipt reused the stale
pre-repair measurement. The intended current post-repair file is SHA-256
`349ec39543148dcc103324e6bc0e28febc6d82779823de28fcfaae48e3a6945a`, 1,369 LF / 54,917 bytes.

`[C]` Boss confirmation of this packet immutably supersedes only that one Stage-2 receipt row. The frozen
Stage-2 receipt is not edited because the Stage-3 authority chain already hashes it. No other Stage-1–3 hash
or completion claim changes. Before Stage-4 completion, rerun the complete Stage-2 targeted/aggregate gates,
including `npm run registry-admin-policy-v12-publication-contribution` at 16/16, and record this erratum in
the Stage-4 completion receipt.

## 7. Exact annex, RED and GREEN order

After Boss confirms this scope packet, execute this order without variation:

1. Record accepted Decision #59 and update every live plan with Option A's bounded Stage-4/Stage-8 content
   supersession and section 6's one-row Stage-2 erratum.
2. Render, outside the repository postimage paths, one complete literal annex containing the exact source
   **and test** postimages for the entire section 3/4 freeze surface. Rendering does not implement them.
3. Run exactly one independent, read-only current-byte `claude-opus-5` review of that complete annex and its
   frozen authority bundle. Apply only ordinary review repairs to the annex and record the review receipt; do
   not run Fable or a second Claude model.
4. Stop at the retained gate for Boss to confirm the repaired annex's exact whole SHA/LF/bytes.
5. Apply only the annex's exact test postimages first. Against the preserved uncredited draft and missing new
   parent owners, prove independent intended-reason REDs for all families below.
6. Apply the annex's exact source postimages, including new owners and the carrier path replacement, then run
   the smallest fresh-only GREEN.

The RED suite must independently fail for: real-parent absence; B1 graph/correlation and all unknown-COMMIT
classes; B2 XOR plus all four reverse-totality arms; B3 H1/totality/physical-id remint/producer/source/
stale-base/effect transitions; manifest omission/reorder/export/source drift; carrier forgery/replay/partial
failure; and raw SQL/handle escape. One import-resolution failure may not mask other families. The original
two file-existence failures remain honest historical evidence only and are not relabelled as this RED proof.

The corrected GREEN must close both SQLite drivers, exact persistent/TEMP/index inventory, all negative and
fault schedules, isolated Stage-3/4 typecheck, Stage-1 and Stage-3 retained gates, complete Stage-2 gates,
Registry and publication aggregates, diff check and exactly one current-byte `claude-opus-5` implementation
review. No Fable or second Claude review is run.

## 8. Boss gate

Boss confirmation of this packet selects Option A and authorizes only Decision #59/live-plan repair and the
complete literal source+test annex through its single independent review. It does not authorize applying the
annex postimages before the annex's own whole-SHA confirmation. Ordinary annex-review findings use the
documented recommendation without another choice; a change to selected paths, relation spellings, effect
edges, port boundary, carrier topology, manifest rule or Stage-2 erratum is another material fork.
