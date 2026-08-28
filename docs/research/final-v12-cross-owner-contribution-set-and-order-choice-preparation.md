# Final-v12 cross-owner contribution-set and order choice preparation

Status: research-only / decision-neutral C-fork preparation / no implementation authority / STOPPED after
independent review handoff.

`[M]` This preparation separates two questions that must not be collapsed: the completed-reopen database
conjunction and an ACTIVE operation's current-handle/collision-domain classification. It derives the semantic
contribution lower bound and the dependency partial order for each. It does not select a carrier spelling,
SQL, statement inventory, result structure, implementation path, source owner, composition root, source hash,
shared-record realization, or implementation.

`[M]` "Database conjunction" is deliberate. Accepted U13 gives B1 a larger completed-restore obligation:
completed retained-database reopen plus binding-file byte verification before an operational capability may
escape. This file derives the joint database contribution set; it does not treat database success as binding-
file success or claim to close the whole completed operation.

`[M]` Only `[M]`, `[C]`, and `[A]` are evidence labels in this file. `[M]` means accepted authority or a
mechanical fact from the pinned bytes; `[C]` means a candidate family or minimum recommendation that still
requires later confirmation; `[A]` means an inference, unresolved membership/order/evidence choice, or future
gate. A symbolic node used below is analysis notation, never a proposed program identifier.

## 1. First-principles result

`[M]` A cross-owner durable verdict is correct only if every fact needed by that verdict is observed from one
complete material database state, every semantic owner remains responsible for its own facts, and no
sequencer gains authority merely by ordering calls. A list order, source dependency, digest order, matching
count, or sequence of independent fresh reads is not a snapshot proof.

`[M]` The completed-reopen question is a conjunction over all required owner integrity predicates. The ACTIVE
question is operation-specific classification over the current operation, all positions in its collision
domain, and every reverse obligation needed to prove those positions complete. The latter is not a global
"run every owner" operation.

`[M]` Four mandatory joint contributors are derivable at the present C-fork boundary:

1. the atomic R-owned inner composite of asset, configuration, and R-common verification;
2. the B1-owned settled graph verifier;
3. the B2-owned mutation, assertion-consumption, interaction-event, navigation, and consumer-reverse verifier;
   and
4. the B3-owned Action, Transcript, proof/producer, and effect-state verifier.

`[A]` Those four are the mandatory **C-scope database** contributors. They are not proof that the whole store
has only four semantic owners or that U13's cross-medium completion is closed. A-local database facts, the
explicit `P_PROFILE`/`P_MODEL`/`P_SERVICE` predecessor obligations, other imported obligations, and B1's
separately owned
binding-file recheck all require complete coverage before whole completed-operation success. Current C
authority does not decide whether each database obligation enters the joint session independently or is
discharged behind an accepted owner verifier; the binding-file recheck must remain outside the native database
session under its accepted B1 owner. These are explicit Boss forks in section 11. "Four contributors" never
means "whole store complete."

`[M]` The accepted C9 runtime subsequence is exactly asset before configuration before R-common. This file
denotes the outwardly indivisible composite as `R*`. The symbol is local mathematical notation. Provider,
B4, composition, and the database opener are lifecycle or wiring responsibilities, not fifth semantic
predicates.

`[M]` Current authority supplies no outer runtime edge among `R*`, B1, B2, and B3. Durable foreign-key,
birth, publication, source, import, drafting, shared-serialization, and digest dependencies are not read-only
invocation-order authority. Therefore no unique outer total order is mechanically derivable.

`[C]` The unique minimum recommendation that does follow from first principles is structural: one later
confirmation must freeze a finite, compile-time manifest; invoke each required session-bound contribution
synchronously and exactly once; preserve `R*` as one atomic node; collect all required evidence before the
semantic join; and reject caller-selected lists, dynamic registration, parallel dispatch, retry, and hot
replacement. This does not recommend one permutation.

## 2. Current-byte authority pins and status discipline

`[M]` Snapshot date: 2026-08-21, intentionally dirty shared worktree. The following are documentation-input
identities only. They do not select any future implementation path, source, root, or source hash. A
load-bearing byte change invalidates the dependent analysis.

| Label | Input | SHA-256 | LF / bytes | Use here |
|---|---|---|---:|---|
| `[M]` | `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | 67 / 4,381 | process, confirmation, no-compatibility, adversarial-review rules |
| `[M]` | `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | 215 / 15,577 | trust, owner, lifecycle, and evidence boundaries |
| `[M]` | `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | 5,737 / 444,845 | latest accepted living decisions |
| `[M]` | `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | 1,261 / 109,576 | rejected shortcuts and negative evidence |
| `[M]` | `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | 9,872 / 699,124 | current route, mutation, consumer, and recovery semantics |
| `[M]` | `docs/research/final-v12-prerequisite-semantic-confirmation-packet.md` | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | 649 / 48,916 | accepted umbrella semantics |
| `[M]` | `docs/research/final-v12-prerequisite-semantic-acceptance-receipt.md` | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | 46 / 3,595 | umbrella acceptance boundary |
| `[M]` | `docs/research/final-v12-exact-annex-coupled-choice-confirmation-packet.md` | `f4e6b56f8466109bdae78ae6969b8cd9a79a16c7549315f7b0923833aca3555a` | 198 / 12,029 | accepted packet selecting the complete conditional shared grammar at its pinned SHA |
| `[M]` | `docs/research/final-v12-exact-annex-coupled-choice-acceptance-receipt.md` | `402a0e04e36eab487845ca52a1c2e44607a35617f8b9cc8c97334a9400fb0f61` | 43 / 2,893 | exact acceptance scope and exclusions |
| `[M]` | `docs/research/final-v12-shared-interface-owner-gate-exact-draft.md` | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | 2,648 / 188,654 | accepted conditional complete research grammar through `f4e6...`/`402a...`; no independent implementation authority |
| `[M]` | `docs/research/successor-registry-admin-literal-completion-choice-packet.md` | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | 1,351 / 82,844 | accepted C9 owner/call overlay |
| `[M]` | `docs/research/successor-registry-admin-literal-completion-choice-acceptance-receipt.md` | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | 69 / 3,791 | C9 whole-branch acceptance |
| `[A]` | `docs/research/final-v12-r-profile-and-four-way-classifier-independent-oracle-preparation.md` | `75865b9db1b5b22647e2e8b32313a4716194af237186a5a5a6ce54c3ec0d0215` | 640 / 37,108 | reviewed four-class semantic oracle and owner firewall |
| `[A]` | `docs/research/final-v12-b1-session-genesis-ten-node-fixed-semantics-independent-oracle-gap-preparation.md` | `6d2c56ee041cbf053b453830cec9ae4dac754c1b977f7caf3269cac86bc2e079` | 490 / 31,768 | reviewed B1 semantic oracle; no physical carrier |
| `[A]` | `docs/research/final-v12-b2-assertion-consumption-fixed-semantics-oracle-preparation.md` | `bdff157ca6f4d87d29e7617f9e5425493b09a0e2aeed11f2c11d587a0fa91df8` | 592 / 33,331 | reviewed B2 semantic oracle; no physical carrier |
| `[A]` | `docs/research/final-v12-b3-transcript-action-plan-fixed-semantics-independent-oracle-gap-preparation.md` | `9623fe5268c95d5c874a77906b70784f62e02682574c3d56e57f48bc2f3843f3` | 812 / 51,793 | reviewed B3 semantic oracle; material semantic bytes remain open |
| `[A]` | `docs/research/mutation-route-final-v12-prerequisite-sequencing-packet.md` | `fff3b43f965c72f7b101dd94fa898de551e6be619a873a26bba5bfe23f7e7c6c` | 721 / 61,459 | accepted-subordinate package/SCC detail; not runtime-call order |
| `[A]` | `docs/research/decision-51-53-operational-exact-annex-draft.md` | `2b98e0e0eecce3eaff1817f8a66ed29f8ac645f15b7b26ae3de29bb720d3a226` | 1,607 / 99,085 | purpose predecessor and consumer detail; conditional draft only |
| `[A]` | `docs/research/final-v12-joint-source-owner-completion-preparation.md` | `08f1fe6ae9e498c0d4e6f7386f34767f8e4fa751856229c0bfcd1227c1df269f` | 456 / 36,964 | reviewed owner/source gap ledger |
| `[A]` | `docs/research/final-v12-cross-owner-classifier-reopen-snapshot-topology-choice-preparation.md` | `b54449298130b786c4a79502fb3211db9c7200043d00bca606c59526b1192d13` | 580 / 45,045 | reviewed topology alternatives; no C-fork selection |
| `[A]` | `docs/research/final-v12-cross-owner-same-snapshot-provider-feasibility-preparation.md` | `85a8313d032c0938d2bbf7ed23183cc85e23c25d87e63c76c8c0e823070efde7` | 431 / 33,456 | reviewed snapshot feasibility; no C-fork selection |
| `[A]` | `docs/research/final-v12-cross-owner-snapshot-owner-dag-gap-audit.md` | `5be67f4cd93a99505a26ae9f87dbdab93c86c9acf71930c31d9d019ab1a88350` | 487 / 38,203 | reviewed owner/DAG/carrier gap audit |
| `[A]` | `docs/research/final-v12-cross-owner-native-snapshot-topology-confirmation-packet.md` | `f1adc3f79701d869d9ded823aba67166c8a74368e96953f64881990ac405d2cd` | 530 / 43,449 | unaccepted conditional analysis input only; current superseding bytes retain no acceptance receipt |

`[M]` The shared-draft status must be read precisely. The accepted coupled packet selects the **complete
conditional research grammar** at exact SHA `2243...` in its lines 42-47, including the ordered owner groups,
ordered slots, joint framing, one-way capability, shared ownership grammar, aggregate-only reopen boundary,
encoders, target allowmap, evidence matrix, and no-realized-digest cut. Its receipt accepts that packet only
within the research boundary at lines 5-21. The shared draft's own lines 3-12 grant no independent
implementation authority and instantiate no future root or digest. Thus `2243...` is an accepted conditional
grammar input, while its missing physical B1/B2/B3 sources, realized records/digest, future roots, and
implementation remain unaccepted. Neither half of that status may be erased.

`[C]` Any full synchronous same-stack, lazy-session, or terminal provider lifecycle remains conditional on a
later independently reviewed and Boss-accepted T1 or stable correction. This file uses no unaccepted
lifecycle packet, provider/API signature, or spelling as authority.

`[M]` The current topology-confirmation packet has no acceptance receipt. Its candidate provider topology, carrier placement,
lifecycle sequence, and error policy are not selected facts here. Where it sharpened a question, this file
re-derives the answer from accepted authority or labels the result `[A]`.

`[M]` Load-bearing semantic coordinates are: umbrella U2 at lines 153-179, U6 at lines 238-267, U11 at
lines 337-358, U12 at lines 360-376, U13 at lines 378-390, and U14 at lines 392-438; accepted C9 at
completion-packet lines
527-583; Package-B B1/B2/B3 boundaries at sequencing-packet lines 260-403; R owner firewall and unresolved
classifier manifest at R-oracle lines 500-559; B1 completeness/classifier evidence at B1-oracle lines
52-108, 209-241, and 343-373; B2 ownership, four arms, and reverse faults at B2-oracle lines 44-64,
159-187, 212-266, and 354-372; and B3 plan/effect/reopen gaps at B3-oracle lines 464-550 and 628-705.

## 3. Vocabulary and graph model

`[M]` A **semantic obligation** is one durable invariant assigned to its accepted owner.

`[C]` For this option analysis, a future **joint contribution** would be one fixed, session-bound invocation
that discharges a closed set of obligations without exposing foreign implementation authority. Several
obligation atoms may belong to one contribution. No such future carrier is selected by this definition.

`[M]` A **runtime dependency edge** `x < y` means `x` must finish before `y` may run in the same invocation.
A durable graph edge does not automatically imply a runtime edge between two read-only verifiers. A
**topological candidate** is a total order consistent with all currently proved runtime edges. Candidate does
not mean selected, implemented, or tested safe.

`[M]` The document-local completed nodes are:

```text
R*  atomic inner composite: asset < configuration < R-common
B1  complete B1-owned settled-state contribution
B2  complete B2-owned mutation/consumption/event/navigation contribution
B3  complete B3-owned Action/Transcript/proof/effect contribution
Jc  completed-reopen conjunction, after every required contribution
```

`[M]` The document-local ACTIVE model for an operation `o` is:

```text
W(o)   writer finalization boundary for an ambiguous completion
M(o)   finite, exact owner-contribution manifest for o's current and collision positions
E_i    one contribution in M(o)
Ja(o)  the operation-specific semantic classifier join
```

`[A]` Those symbols choose no identifier, field, result type, error, source, or call surface. The exact
membership of `M(o)` and its evidence representation are unresolved.

## 4. Completed-reopen semantic closure

### 4.1 Mandatory C-scope contribution table

| Label | Contribution | Complete semantic obligations | Accepted owner boundary | Minimum evidence cut |
|---|---|---|---|---|
| `[M]` | `R*` | all asset-publication facts; all configuration and asset-reference facts; then R-common actor-fact reverse totality | asset owner retains asset semantics, configuration owner retains configuration/ref semantics, R retains common reverse semantics; C9 alone owns the inner orchestration | one outwardly atomic, exactly-once integrity contribution; no row, SQL, callback, or generic scanner leaves an owner |
| `[M]` | B1 | complete Session genesis including the accepted ten-node binding-last graph; route, lifecycle, recovery, claims, startup, residue, and staged-restore database obligations assigned to B1 | B1 owns its transactions, readers, classifiers, and reopen; R owns public preparation and parent facts but no B1 SQL or raw database authority | B1 proves every actual B1-owned graph complete and correlated, or rejects; strict subset, prefix, cross-splice, wrong binding, and partial recovery cannot pass |
| `[M]` | B2 | mutation roots; assertion consumption; interaction events; navigation request/binding/result; the closed turn, resume, navigation, and steering consumer arms; one-use and all forward/reverse obligations | B2 is the current semantic owner of consumption plus mutation/event/navigation reverse closure; there is no accepted independent generic consumer owner | B2 proves the whole applicable consumption-plus-consumer relation; an isolated consumption, event, mutation, or navigation row is insufficient |
| `[M]` | B3 | Action identity/source/contributor/round; first-plan and per-attempt seals; Transcript entries and canonical bytes; proof/selector and producer attribution; effect intent/audit/outbox legal state | B3 retains these semantics, codecs, readers, classifiers, and effect-state decisions; provider and B2 may not reinterpret them | B3 proves complete correlated semantic state from original stored values; a count, digest alone, one seal, or one table's presence cannot pass |

`[M]` C9 makes `R*` an atomic contribution at the outer boundary. It does not merge the three inner semantic
owners, authorize provider reordering, or turn B4 into a statement owner. B4 still receives only its accepted
aggregate outward edge and invokes it once under the accepted overlay.

`[M]` "Consumer" is a semantic-obligation category, not a fifth accepted runtime owner. The accepted umbrella
assigns assertion consumption plus mutation/interaction-event reverse guards to B2, and the Package-B
sequencing boundary assigns mutation, event, and navigation relations to B2. B3 separately proves its own
source links. A future physical source split may create another contribution only through an explicit owner
and authority overlay; this preparation does not pre-create one.

`[A]` B1 and B3 have material physical and semantic-detail gaps. B1's global selector and final owner-facing
carrier do not exist. B3's complete plan preimage, exact classifier graph, and final evidence boundary do not
exist. Their mandatory semantic ownership is known; their completed physical contribution is not.

`[M]` B1's accepted U13 responsibility is broader than its row in the joint database table. For staged
offline restore, B1 alone coordinates completed retained-database verification and the binding-file byte
recheck; A-local supplies its owned file helper but does not claim completion. Filesystem I/O cannot be folded
into a native database snapshot contribution or delegated to the lifecycle provider.

### 4.2 Imported and predecessor obligations

`[M]` B1, B2, and B3 reference accepted parent facts outside their own local tables. A complete contribution
must validate the correlation it owns without copying another owner's implementation or treating mere parent
presence as proof.

`[M]` The accepted conditional grammar names `P_PROFILE`, `P_MODEL`, and `P_SERVICE` predecessor groups used
by later Package-AB and binding obligations. Naming only a generic "imported predecessor" bucket would not
prove those three families covered.

`[A]` Each predecessor group must be decomposed by evidence kind before runtime ordering: database-facing
parent/seed obligations, if applicable, require an exact same-snapshot coverage owner; codec, source,
interface, and build-closure obligations remain outside the runtime database manifest. A shared grammar group
cannot be inserted wholesale as one runtime contribution merely because its name is ordered in the grammar.

`[A]` A-local database state; the explicit `P_PROFILE`, `P_MODEL`, and `P_SERVICE` obligations; other imported
fragments; and any future separately owned consumer state form an unresolved database coverage set around the
four mandatory C-scope contributions. Before a whole completed-operation verdict can succeed, a later packet
must map every database obligation to exactly one of:

1. an already accepted owner verifier that discharges it inside one mandatory contribution; or
2. a separately owned, fixed joint contribution added to the manifest.

`[A]` The same packet must map B1's binding-file recheck as a separate B1-owned cross-medium completion stage,
with its accepted file-helper boundary and no filesystem work inside the database transaction. It is not a
fifth database contribution and cannot be hidden behind lifecycle-provider success.

`[M]` U13's accepted staged-restore phase boundary remains intact: filesystem verification or repair occurs
outside its database transaction, and completed database-plus-file reopen finishes before any operational
capability escapes. The 24 candidates in section 6 order only joint database contributions; they neither place
the file recheck inside that transaction nor choose a new cross-medium order.

`[A]` Omission, duplicate ownership, or "validated elsewhere" without a pinned verifier edge fails closed.
This preparation neither adds an A-local/predecessor database node, declares those facts covered, nor claims
that the joint database conjunction completes U13's file obligation.

### 4.3 Completed evidence lower bound

`[C]` If each owner contribution can internally prove all obligations assigned to it while preserving SQL
ownership, the minimum outward evidence is terminal success or failure only. The completed conjunction needs
no outward rows, counts, digests, foreign identities, or partial verdicts.

`[A]` A cross-owner edge that no single owner can prove without violating another owner's SQL boundary may
require construction-private, session-bound closed evidence to the semantic edge owner. That is an evidence
shape fork, not permission to expose a row or let the provider interpret semantics. Exact fields, encoding,
cardinality, and result representation remain unselected.

## 5. Completed-reopen runtime partial order

`[M]` The proved graph at the four-node C boundary is:

```text
asset < configuration < R-common
              \___________/
                    R*

R* -> Jc
B1 -> Jc
B2 -> Jc
B3 -> Jc
```

`[M]` There is no proved outer edge among `R*`, B1, B2, and B3. In particular:

- B1's durable birth sequence orders B1 writes, not B1 versus B2/B3 reopen invocation;
- assertion before consumption and mutation/event/navigation closure order durable B2 state, not the B2
  verifier versus another verifier;
- B2 and B3 form cross-referenced semantic dependencies, not a one-way runtime call order;
- B3 plan ordinal, entry sequence, seal, proof, and effect order are internal B3 semantics;
- shared slot/serialization/digest order is not runtime call order;
- source/import/factory/declaration/drafting order is not runtime call order; and
- C9 fixes only `R*`'s internal order.

`[A]` Absence of an outer edge does not prove that arbitrary runtime order is safe. It means accepted
authority does not choose among the candidates. Safety still depends on one real snapshot, self-contained
owner evidence, fixed failure semantics, and a later selected sequence.

## 6. Completed finite topological candidates

`[M]` At the mandatory four-node C boundary, the partial order has exactly the permutations below. `Jc`
follows every listed sequence and is omitted from each line. These are a complete enumeration of
partial-order candidates, not a recommendation to accept any order at runtime.

| Label | First node | Six candidate suffixes |
|---|---|---|
| `[C]` | `R*` | `R*,B1,B2,B3`; `R*,B1,B3,B2`; `R*,B2,B1,B3`; `R*,B2,B3,B1`; `R*,B3,B1,B2`; `R*,B3,B2,B1` |
| `[C]` | B1 | `B1,R*,B2,B3`; `B1,R*,B3,B2`; `B1,B2,R*,B3`; `B1,B2,B3,R*`; `B1,B3,R*,B2`; `B1,B3,B2,R*` |
| `[C]` | B2 | `B2,R*,B1,B3`; `B2,R*,B3,B1`; `B2,B1,R*,B3`; `B2,B1,B3,R*`; `B2,B3,R*,B1`; `B2,B3,B1,R*` |
| `[C]` | B3 | `B3,R*,B1,B2`; `B3,R*,B2,B1`; `B3,B1,R*,B2`; `B3,B1,B2,R*`; `B3,B2,R*,B1`; `B3,B2,B1,R*` |

`[A]` No authority or first-principles simplicity argument distinguishes one of these 24 candidates after
owner boundaries and snapshot identity are held constant. Boss must select one fixed total order in a later
confirmation. Deriving it from shared serialization, source order, import order, or writer birth order would
be invention.

`[A]` If the coverage audit in section 4.2 adds an independent A-local, predecessor, or future consumer node,
this 24-candidate enumeration becomes obsolete. The later packet must rebuild the graph and enumerate the
new topological candidates; it may not append the node casually to one convenient position.

`[A]` The same invalidation applies if a later evidence design adds any genuine directed runtime dependency
between existing nodes. The 24 candidates are complete only for the **current** four-node, outer-edge-free
semantic DAG. New evidence-flow edges require a rebuilt DAG and the linear extensions of that DAG; the old 24
cannot be carried forward as permanently interchangeable orders.

## 7. ACTIVE operation-specific semantic closure

### 7.1 Closed-set rule

`[M]` The accepted Registry-operation classifier handles one operation only. It does not classify global
publication, binding publication, staged restore, route/lifecycle recovery, or effect-broker outcomes, and
those owners retain separately typed state machines.

`[M]` Therefore the complete ACTIVE contribution set is a rule, not one universal list. For operation `o`,
`M(o)` must contain exactly:

1. the semantic owner's current-operation position verifier;
2. every owner verifier for a position that can share `o`'s handle collision domain;
3. every owner verifier needed to prove each included position's complete forward and reverse closure; and
4. no unrelated owner.

`[M]` The known semantic pool includes R-local operation facts, asset-purpose facts, configuration-purpose
facts, B1 Session-genesis facts, and B2 consumption plus applicable consumer facts. B3 belongs to a particular
`M(o)` only if a future accepted position manifest proves that B3 positions share that operation's collision
domain or are required reverse closure. B3 is not included merely because B3 exists.

`[M]` The four consumer arms remain B2-owned obligations under current authority. A particular arm enters
`M(o)` when it proves the current position or a collision position complete. There is no generic
"all consumers" contribution and no accepted independent consumer carrier.

`[A]` The exact operation-to-position manifest, collision-domain partition, B3 participation, and imported
predecessor coverage are unselected. Defaulting every ACTIVE invocation to B1+B2+B3, or defaulting B3 out,
would both invent semantics.

`[M]` The owner/evidence membership rule can be audited without selecting its future representation:

| Label | Potential ACTIVE contribution | Membership predicate for `M(o)` | Semantic owner | Minimum evidence cut |
|---|---|---|---|---|
| `[M]` | current-operation contribution | always present for `o` | the transaction module that owns `o` and its unknown-outcome classifier | exact operation-specific clean prestate, complete poststate, and corrupt/indeterminate distinctions from one complete snapshot |
| `[M]` | R-local position contribution | present when the current or a collision position is R-owned | R | complete R-local operation and reverse-position observation; no caller boolean or foreign detail |
| `[M]` | asset-purpose position contribution | present when an asset-purpose position is current, colliding, or required closure | asset purpose owner | complete purpose-local publication state and correlations; no asset statement or row escapes |
| `[M]` | configuration-purpose position contribution | present when a configuration-purpose position is current, colliding, or required closure | configuration purpose owner | complete configuration/reference state correlated to accepted asset facts; no configuration statement or row escapes |
| `[M]` | B1 position contribution | present only for a B1 current/collision position or required closure | B1 | complete B1 operation graph, including binding-last correlation where applicable; strict subset and cross-splice remain corrupt |
| `[M]` | B2 plus consumer contribution | present only for a B2 current/collision position or required consumer closure | B2 under current authority | complete consumption plus the applicable mutation/event/navigation consumer graph and reverse obligations; isolated local validity cannot pass |
| `[A]` | B3 position contribution | present only after an accepted manifest assigns a B3 current/collision position or required closure | B3 | complete B3 operation-specific graph; current incomplete plan/classifier semantics cannot be replaced by a digest or another owner's result vocabulary |
| `[A]` | imported/predecessor contribution | present only if the coverage map cannot discharge the obligation behind one contribution above | the separately accepted durable owner | complete owner-private evidence; no inferred owner or duplicate coverage |

### 7.2 ACTIVE state distinctions and evidence cut

`[M]` The reviewed R current-handle classifier must keep these cases distinct: no complete snapshot; clean
absence across the entire required position set; one exact complete current graph; complete internally valid
foreign collision; and every partial, mixed, duplicated, swapped, wrongly correlated, or impossible state.
Authorization may not change the internal durable-state class, and a foreign identity or graph detail must not
leak outward.

`[M]` That R state partition is not a universal result vocabulary. B1, B2, B3, restore, route/lifecycle, and
effect owners retain their separately typed state machines. Their contribution evidence may establish a
collision position for R without reusing or being coerced into an R result spelling.

`[M]` Terminal success/failure-only evidence is insufficient for ACTIVE classification. Independent local
"valid" booleans can hide current-plus-foreign mixtures, incomplete foreign graphs, or absence caused by an
incomplete read. Count-only and digest-only evidence have the same defect.

`[C]` The unique evidence-family lower bound is owner-specific, factory-private, session-bound, complete
state evidence from the same snapshot, consumed only by the operation's true semantic classifier owner. The
session/lifecycle owner may transport and sequence that evidence but may not interpret, normalize, merge, or
rewrite owner semantics. Where correlation requires it, a later exact choice may admit closed scalar or
owned-byte identity, scope, request, or graph-grouping evidence solely inside this sealed owner-to-classifier
channel.

`[A]` Exact scalar/owned-byte fields, grouping representation, result shape, error shape, and evidence count
remain Boss choices. Raw database handles, statements, SQL, rows, generic callbacks, dynamic maps/lists,
caller-supplied booleans, and diagnostic hashes are inadmissible.

`[M]` B3's not-yet-frozen plan digest cannot serve as ACTIVE authority. B3 must first close its complete
semantic preimage and classifier graph, and even then may contribute only when `M(o)` requires B3.

### 7.3 R-composite applicability

`[M]` C9 selects `R*` for completed reopen. It does not automatically make `R*` an ACTIVE classifier
operation.

`[C]` If one future ACTIVE manifest requires asset, configuration, and R-common observations together and a
Boss-confirmed carrier reuses their accepted relation, they must remain one atomic `R*` node with the same
inner order. If the manifest requires only a strict subset, this file does not add the omitted observations
or manufacture a different atomic composite.

`[A]` Whether an ACTIVE-specific `R*` carrier exists is a material manifest/carrier fork. The completed C9
composite cannot be transplanted by analogy.

## 8. ACTIVE runtime partial order and finite order families

`[M]` The proved operation-level graph is:

```text
W(o) -> E_i       for every E_i in M(o)
E_i  -> Ja(o)     for every E_i in M(o)
```

`[M]` The writer's ambiguous completion must be finalized before durable classification.

`[C]` A full synchronous same-stack classification carve-out is conditional on a later independently reviewed
and Boss-accepted T1 or stable correction; no such lifecycle behavior is accepted by this preparation.

`[M]` Every required contribution must complete before the semantic join. If `R*` is present, its internal
asset-before-configuration-before-R-common order is preserved.

`[M]` No accepted authority supplies an outer edge between two distinct members of `M(o)`. Durable graph
dependencies constrain the evidence each member must prove; they do not choose the order in which complete
same-snapshot observations are requested.

`[C]` For a future frozen manifest `M(o) = {E_1, ..., E_m}` **whose accepted evidence design adds no outer
runtime edge**, the current finite topological family is:

```text
T(o) = { W(o), permutation(E_1 ... E_m), Ja(o) }
```

`[C]` Equivalently, the candidates form `m` first-contribution families, one per member of `M(o)`; each family
contains every permutation of the remaining `m - 1` members. An atomic `R*`, if present, counts as one member
and never expands into three outer placements.

`[A]` A concrete ACTIVE list or numeric candidate count cannot be truthfully enumerated before the exact
operation/position manifest is accepted. The symbolic family above is complete for each finite manifest only
under the stated current no-outer-edge condition and does not invent membership. After Boss selects `M(o)`,
the next packet must freeze the evidence DAG, expand the applicable generator into finite concrete candidates,
and select one fixed total order.

`[A]` If the selected evidence design adds a genuine directed runtime edge between two members of `M(o)`, the
permutation generator above is no longer complete or legal. The next packet must first rebuild the runtime DAG
and then enumerate only its linear extensions. Current absence of an authority edge is not permanent
exchangeability.

`[A]` There is no unique minimum total order today. A fixed deterministic sequence is uniquely preferable to
dynamic registration or caller order, but which deterministic permutation is best depends on the evidence
flow, failure precedence, and exact manifest that remain open.

## 9. Owner firewall and authority matrix

| Label | Actor | May own | Must not own or receive |
|---|---|---|---|
| `[M]` | R inner aggregate | the accepted `R*` orchestration and inner relative order | B1/B2/B3 SQL, peer semantic interpretation, raw session, caller-selected contributions |
| `[M]` | asset/configuration/B1/B2/B3 owner | its fixed statements, decoding, correlations, and semantic decision | another owner's statement text, global lifecycle, generic repository, foreign rows |
| `[C]` | future session/lifecycle owner | one material snapshot scope, fixed manifest placement, terminal cleanup, closed evidence transport | owner semantics, SQL selection, row interpretation, manifest mutation, hot replacement |
| `[M]` | B4 | accepted catalog/aggregate boundary and one outward aggregate invocation | guard/statement ownership, raw database authority, direct purpose ports under C9, invented peer ports |
| `[C]` | future exact composition | fixed object-identity construction and transfer only within later accepted bytes | contribution selection at runtime, semantic evidence interpretation, owner SQL, native-session use |
| `[C]` | future caller | invoke only a later confirmed sealed operation allowed by its owner | raw handle, contribution list, order choice, evidence, foreign identity, retry classifier |

`[C]` Any future contribution carrier admitted by this C fork must be construction-private and session-bound.
It cannot be retained after the session, called on a foreign receiver, detached, proxied into a generic
callback, replayed, or used across sessions. An owner may not close or replace a shared native session it does
not own. This is a candidate lower bound, not a claim that the carrier already exists.

`[A]` Whether the future construction-private carrier changes any shared-interface accounting must be decided
by the shared owner gate after its exact retention and consumer surface are known. This file selects no
shared cardinality and derives no runtime order from the accepted grammar.

## 10. Adversarial oracle matrix

### 10.1 Exact-set and owner-boundary oracles

| Label | Adversary | Required result |
|---|---|---|
| `[C]` | omit any mandatory completed contribution | fail before completed success; no partial completion credit |
| `[C]` | invoke any completed contribution twice or add an unrelated one | fail; no second native work and no duplicate semantic credit |
| `[C]` | split `R*`, reverse asset/configuration, or run R-common early | fail; B4 still observes one aggregate invocation |
| `[C]` | replace B1/B2/B3 with a proxy, wrong factory, wrong receiver, or foreign session | fail before owner statements run |
| `[C]` | treat one B2 consumer arm as an independent generic owner | fail the accepted B2 ownership map unless a later explicit overlay exists |
| `[C]` | claim completed-operation success while A-local, predecessor profile/model/service, or other imported database coverage is unmapped | fail closed; four C-scope contributors are not whole-store proof |
| `[C]` | claim U13 completion after database success but before B1's required binding-file recheck | fail closed; no operational capability escapes and the lifecycle provider performs no filesystem work |
| `[C]` | include or exclude B3 from ACTIVE without position-manifest authority | fail before classification |
| `[C]` | use a caller-selected list, registrar, map, loop input, or service locator | reject before database acquisition |

### 10.2 Semantic completeness oracles

| Label | Owner | Required adversarial coverage |
|---|---|---|
| `[C]` | B1 | clean prestate, exact binding-last poststate, strict subsets, ordered prefixes, every cross-splice family, wrong correlation, valid foreign graph, current-plus-foreign, and no-complete-snapshot control |
| `[C]` | B2 | all four consumer arms; consumption without consumer; consumer without consumption; wrong assertion/Actor/trace/scope; duplicate use; swapped owner; partial reverse closure; valid foreign and mixed controls |
| `[C]` | B3 | stored-value decode/re-encode mismatch; incomplete entries; missing first-plan or attempt seal; interval gap/overlap; wrong source/producer/proof; illegal intent/audit/outbox combination; partial current and foreign controls |
| `[C]` | `R*` | asset fault; configuration/ref fault; R-common reverse fault; each fault with all peer contributions otherwise valid |
| `[C]` | ACTIVE join | clean absence, exact current, complete foreign, multiple complete foreign candidates, current-plus-foreign, incomplete foreign, same-position mix, cross-position mix, and no-complete-snapshot distinction |

### 10.3 Order and mixed-state oracles

`[C]` Before a total order is selected, a pure graph oracle must accept exactly the candidates generated in
sections 6 and 8 and reject every order that violates a proved edge. It must not execute production database
work or claim that all candidates are operationally safe.

`[C]` After Boss selects one order and a later independently reviewed T1 or stable correction selects the
synchronous lifecycle, the implementation RED oracle must reject every adjacent swap, skip, double run, late
call, parallel start, and detached continuation. The selected order must run synchronously and exactly once;
unselected topological candidates become negative controls.

`[C]` A concurrent commit inserted between any two owner observations must never yield completed success or an
ACTIVE state class assembled from mixed states. A valid carrier must produce one complete old state or one
complete new state, or fail because a complete snapshot was unavailable. Matching values or counts from two
snapshots are not evidence.

`[C]` Fault acquisition and every material read boundary. No owner predicate may run before complete session
acquisition; no incomplete read may become absence, collision, or corruption; and cleanup failure may suppress
success but may not rewrite the already observed durable-state class. Exact cleanup taxonomy belongs to the
separate D fork.

### 10.4 Evidence-leak oracles

`[C]` Reject raw connection, statement, SQL, row, generic callback, dynamic collection, count-only, digest-
only, caller boolean, diagnostic hash, and every **unauthorized or outwardly leaked** foreign identity, scope,
request, or graph detail. A later exact sealed owner-to-classifier scalar/owned-byte correlation record is not
an outward leak when its necessity, exact owner, same-session lifetime, fixed consumer, and non-retention are
proved. The lifecycle owner may transport only its opaque sealed carrier; B4, composition, lifecycle owner,
caller, public result, and error surfaces receive no inspectable correlation content.

`[C]` Reject evidence created from a different session, retained past invalidation, copied across a factory,
replayed after terminal failure, or interpreted by the lifecycle owner. ACTIVE classification remains
auth-free and non-disclosing internally; later disclosure/retry authority is separate.

## 11. Boss forks and minimum confirmation scope

### 11.1 Fork C1 — completed-operation coverage

`[A]` Boss must select the exact database coverage map for A-local; the `P_PROFILE`, `P_MODEL`, and
`P_SERVICE` obligations; and every other imported obligation: folded behind an already accepted owner
verifier, or one
separately owned joint contribution. The selection must prove exact-once coverage and no duplicate semantic
owner. It must also preserve B1's separate binding-file recheck and accepted file-helper boundary before whole
completed-operation success. No default is safe.

### 11.2 Fork C2 — completed outer total order

`[A]` Boss must select one of the 24 current four-node candidates only after C1 confirms that the node set is
complete and C4 confirms that evidence flow adds no outer edge. If C1 adds a node or C4 adds an edge, the
runtime DAG and its linear extensions must be regenerated. No current authority uniquely recommends a
permutation.

### 11.3 Fork C3 — ACTIVE operation/position manifests

`[A]` Boss must select a finite manifest for every ACTIVE operation family, including collision-domain
positions, reverse-closure owners, B3 inclusion/exclusion, consumer-arm applicability, and whether all three
R sub-observations form an ACTIVE `R*`. No current authority uniquely closes these manifests.

### 11.4 Fork C4 — ACTIVE evidence and outer order

`[A]` Boss must select owner-private complete evidence sufficient for the required state partition, the true
semantic join owner, and one total order generated from each selected manifest. Evidence shape and order are
coupled: an order cannot be selected from source or digest order while the evidence dependency is unknown.

`[C]` The smallest safe confirmation packet for these forks contains semantic choices only:

1. two separate closed membership tables, completed and ACTIVE;
2. an exact obligation-to-owner-to-contribution coverage matrix, including A-local/imported treatment;
3. the runtime dependency DAG after evidence-flow edges are known, with durable-only edges explicitly
   excluded;
4. the full finite topological candidates after membership is fixed and one selected order per invocation;
5. the owner-firewall and evidence sufficiency proof without representation bytes;
6. exact-set, skip/double/reorder, mixed-state, receiver/provenance, and no-leak oracle requirements; and
7. explicit statements that carrier spelling, SQL, result structures, paths, sources, roots, hashes, shared
   realization, lifecycle-error bytes, and implementation remain held.

`[A]` That semantic packet must receive independent current-byte review and Boss confirmation before a later
literal packet may choose any representation or implementation byte. The unaccepted topology-confirmation packet cannot
serve as that confirmation.

## 12. Rejected derivations

`[M]` The following mechanisms are rejected because they add no missing semantic or snapshot proof:

1. using shared slot, serialization, or digest order as runtime order;
2. using schema declaration, foreign-key, source import, factory construction, or drafting order as runtime
   order;
3. treating four owner-local successes from independent snapshots as a completed conjunction;
4. treating B2 consumption presence as proof that its consumer graph is complete;
5. creating a generic consumer contribution with no accepted owner;
6. running every owner for every ACTIVE operation;
7. omitting B3 from every ACTIVE operation before the collision manifest exists;
8. reusing the completed `R*` composite as an ACTIVE classifier without an explicit manifest/carrier choice;
9. letting provider, B4, composition, or caller interpret owner evidence;
10. returning raw rows, counts, digests, diagnostics, or generic callbacks to solve cross-owner semantics;
11. banning a sealed owner-private scalar/owned-byte correlation record merely because it contains identity or
    grouping evidence, while still banning every unauthorized/outward leak; and
12. calling the four mandatory C-scope contributors a complete whole-store set while A-local, explicit
    predecessor, imported, or U13 binding-file coverage is unresolved.

## 13. Self-adversarial review

`[M]` The preparation was attacked against these likely failure modes:

1. **Authority promotion or demotion.** The complete grammar at `2243...` is accepted as conditional research
   authority through `f4e6...`/`402a...`, while missing physical realization and implementation remain
   unaccepted; every full synchronous same-stack, lazy-session, or terminal provider lifecycle remains `[C]`
   pending a later accepted T1 or stable correction; the topology-confirmation packet remains conditional only.
2. **Invented consumer owner.** The four consumer arms remain obligations inside B2 under current authority;
   a future physical split requires an explicit overlay.
3. **Durable order laundered into runtime order.** B1 write order, B2/B3 SCC edges, shared order, import order,
   and digest order are all excluded from the runtime DAG.
4. **Completed composite transplanted into ACTIVE.** `R*` is mandatory for completed reopen and only
   conditional for an ACTIVE manifest that requires all three observations.
5. **C-scope sold as whole-store completeness.** A-local, explicit predecessor, imported, and U13 binding-file
   coverage are explicit Boss gates and fail-closed oracles.
6. **Partial evidence or leak sold as classification.** ACTIVE requires complete owner-private evidence;
   void, caller booleans, counts, digests, rows, diagnostic hashes, and outward correlation detail are
   rejected, while a later proven sealed scalar/owned-byte correlation channel is not precluded.
7. **Topological candidate sold as safe order.** The 24 completed candidates and symbolic ACTIVE families are
   current-edge-set decision inputs only; any later evidence-flow edge rebuilds the DAG before one fixed order
   and operational proof can be confirmed.
8. **Future carrier sold as current fact.** Construction-private/session-bound joint contribution rules remain
   `[C]` lower bounds; no missing carrier, API, shared record, or implementation is described as existing.

`[M]` Self-review artifact-integrity disposition: P0: 0 known; P1: 0 known; P2: 0 known; P3: 0 known. The four
Boss forks in section 11 are explicit decision gates, not silently closed findings. No implementation credit
is claimed.

`[M]` Freeze disposition: STOPPED / READY FOR INDEPENDENT CURRENT-BYTE REVIEW / DECISION-NEUTRAL C-FORK ONLY /
NO API / NO SQL / NO RESULT-STRUCTURE BYTES / NO IMPLEMENTATION PATH OR SOURCE / NO ROOT OR SOURCE HASH /
NO SHARED REALIZATION / NO IMPLEMENTATION.

`[M]` The final raw-file SHA-256, LF count, and byte count are reported externally after the last byte is
frozen. They are not embedded because a whole-file hash would be self-referential.
