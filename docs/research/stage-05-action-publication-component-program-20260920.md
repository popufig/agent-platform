# Stage5 Action/publication components and historical dependency order

## Result, authority and evidence

[V] The prior AB00–AB07 audit removed invalid reuse choices but did not order
Action history. This continuation resolves one specific proposed ordering
problem: a navigation Action's first owner's Workspace base is not its history
bound. The accepted Request's frozen Transcript base, complete attempt set and
unique publishing attempt provide the applicable anchor instead.

[V] Recorded abstract-model result: 6/6 tests, zero fail/cancelled/skipped/todo,
receipt `stage-05-navigation-anchor-model-20260920.json`, SHA-256
`c541f01a0e1fafe4f6550c5be0195112dd7dab6432cb82cdbbd2a88ddec0fc21`.
The receipt retains five normative paragraphs, six input hashes, raw output and
pre/post preservation checks of all 345 runtime files. The first interactive
run and recorded run are not summed. These are necessary-condition arithmetic
models, not native valid histories, full semantic checks or formal Stage5 gates.

[V] Decisions #68–#71, original semantic order, one admitted snapshot, opaque
provider/root transport and all unselected material questions remain unchanged.
The program below is a recommendation for the full F01–F18 package, not a new
accepted traversal, peer-reader grant, retry writer or production implementation.

## 1. The accepted facts supplying the anchor

| Fact | Source and consequence |
|---|---|
| Frozen Request base | [V] `route-turn-authority.md:6713–6719,6785–6792`: every eligible navigation retry preserves Transcript version, physical head and semantic leaf. Workspace version is not one of those three frozen Request coordinates. |
| Binding before physical Action attempt | [V] §2.5.1A permits the first Action to be created by an eligible later attempt if an earlier attempt failed before Action birth. The earlier NS00–NS05 diagnostic finds a later binding before its Action attempt exists. |
| Only navigation reuses an Action across owners | [V] §2.5.2: other Action kinds do not acquire another physical owner attempt. Complete plans and invariant bytes remain required for every retained navigation attempt. |
| Unique publishing attempt | [V] §2.5.2: after any attempt commits, no different owner may publish that Action. Earlier attempts must be fully ABORTED with the required nonpublishing owner outcomes; no exact retry-eligible Admin outcome matrix is selected by this document. |
| Exact publication parent | [V] §2.5.3 and proof-ledger rules require the exact owner, full selected attempt membership and current-plus-one Transcript version. A publication version is not an arbitrary timestamp or MAX selector. |
| Plan-local order | [V] `session-transcript-action-v12-codec.ts:121–126,480–482` requires PLAN_LOCAL references to earlier ordinals. Same-owner contributor order is separately checked by `session-transcript-action-v12-operations.ts:712`; sequence alone cannot order different owners. |

[V] The current staging/replay function still requires the current PENDING
attempt. It is not a historical COMMITTED validator. The new anchor argument
does not change that earlier exclusion or implement a future retry protocol.

## 2. Necessary-condition anchoring algorithm

[A] Keep Request bindings and physical Action attempts as independent retained
sets. Complete the exact Request/base/target/source observations, all bindings,
the Action/first-plan header, every physical attempt, complete entry plan and
the exact owner of every binding/attempt. A binding with no Action attempt must
not disappear. The first Request binding and first physical Action owner need
not be the same owner; their distinct source/plan obligations remain visible.

[A] For an Action with a committed physical attempt:

1. Identify the sole publishing attempt by its actual retained visibility and
   proof relation, not highest owner, latest time, largest Workspace base or
   first-plan owner. Retain and reject conflicting complete observations; do
   not filter them into a guessed winner.
2. Let its exact Transcript publication version be `v > 0`. Establish its
   owner's base `T = v - 1` and exact proof/membership/terminal correlations.
3. For navigation, establish every binding owner's base T equals the Request's
   immutable base T, and that this equals `v - 1`. Require the complete retained
   prior-attempt state/plan relations, not just these integer equalities.
4. Keep each owner's W base independently. An earlier owner is not a universal
   W ceiling, and the arithmetic proof cannot replace chronological/context
   coherence or the owner's publication eligibility predicates.

[A] For an unpublished root Request or Action, there is no publishing proof to
invent. Enumerate its complete binding/attempt set once as a finite root
component, retaining each exact base pair separately. For the mathematical
proof only, use a Transcript budget `requestBaseT + 1` (or the sole non-navigation
owner's base T + 1). This is a ghost measure, never a synthesized proof/version
row, query key, PSE update or authority fact.

[V] At SQLite's maximum T, that mathematical budget can be
`9223372036854775808`. The model handles it with bigint while leaving the stored
publication null. No publication above the SQLite version domain is admitted.
No overflow check is removed from the eventual native decoder/writer.

## 3. Proposed closed components, not repeated owner passes

[A] The full program should use these named owner-specific obligations. Each
component observes finite exact keyed sets and preserves individual edge
origins. A component is not a semantic-success cache and does not publish an
early classifier verdict. A/B peer fields still require the full material ABI.

| Component | Local observations before following historical dependencies | Outgoing historical obligations |
|---|---|---|
| CP-T Transcript publication | Exact S/version proof; exact publisher; all entries of that version; complete publishing Action attempts/first plans; their Request/source and retained attempt components; any co-published W relation. | Exact publisher/attempt-owner base proofs; earlier committed external entry/Action publications; same-owner earlier Action/plan relations. |
| CP-W Workspace publication | Exact S/version proof; publisher; candidate/manifest/operation and expected-base correlations; complete allowed co-publication component where applicable. | Exact publisher's pre-publication T/W bases and independently required candidate/operation bases. Each must have its own contextual edge proof. |
| CP-A Action attempt component | Exact Action/source/first plan, every attempt and complete plan; do not call current-owner staging admission. Navigation includes its complete Request binding star, including bindings without attempts. | Each owner's exact base proofs; earlier committed references; same-owner complete preceding contributor Actions and tool-call/visible-history requirements. |
| CP-R unpublished Request root | Complete Request and all retained bindings, independently selected Action/attempt children or their observed absence. | Each binding's base proofs and Request target/base references; no invented publication or absent-attempt substitution. |
| CP-M mutation parent | Exact mutation kind/purpose, source/consumption/C, retained base pointers/versions and typed purpose parent. | Exact T/W base obligations. Publication outputs needed by the requiring CP-T/CP-W/operation predicate stay part of that named component, not an unconditional reverse-operation seed. |

[A] A reference back to the exact publisher or exact Action already being
enumerated within one component is a local relation check, not another recursive
invocation of all its sibling queries. This is not a rule that any visited key
is valid: every reference, source relation and context still needs validation.
An incompatible key or additional independently selected operation root retains
its own requirement; do not silently merge different component obligations.

[U] The exact source statements, complete component membership/corruption cuts
and new peer-recipient signatures remain to be printed in the full annex.
The table is a proposed fixed grammar, not permission for a public
`resolve(kind, key)`, generic dispatch table, all-store traversal or repeated
cross-owner rescan until no keys change.

### 3.1 PRESENT Workspace capture is an identity component

[V] The frozen `platform_session_workspace_version_present_capture` guard in
`session-authority-v12-cross-guards.ts:551–571` supplies an exact local component:

```text
PRESENT proof(S, Wv, manifest, publisher M)
  candidate(S, manifest, generation G, mutation M, capture O)
  CAPTURE operation(S, O, mutation M, candidate_generation G)
  publisher mutation(S, M)
```

[V] The guard requires candidate base version/manifest and capture expected
revision/manifest to equal M's Workspace base. The corresponding candidate
identity fields are immutable (`session-workspace-v12-schema.ts:286–319`).
Thus these three base references are independently observed equality obligations
to the same retained base, not three unrelated historical branches or an
unbounded candidate-to-capture-to-mutation recursion. Candidate generation,
Workspace version and manifest ID remain different identity domains.

[A] For a valid positive W publication at v, the exact publisher base W is v-1.
After checking each independent coordinate above, candidate/capture base-proof
dependencies use that same smaller W context. Do not replace the three source
observations with a joined result that suppresses a mismatched coordinate.
Malformed component equalities remain stored witnesses; the proposed historical
edge only follows after its actual source requirement is identified.

[V] There is an important retained-state exception to naive guard reuse:
PRESENT-proof birth requires candidate READY, but the proof is immutable and
retained while a later exact publication may detach that candidate. The source
permits READY -> ORPHANED -> DELETING -> DELETED and retains the candidate
tombstone (`session-workspace-v12-schema.ts:320–327`;
`route-turn-authority.md:1523–1542,7200–7207`). Therefore a historical PRESENT
proof does not imply its candidate is still READY now. Current selection still
requires READY; post-detachment retained history needs its distinct state and
transition evidence. Replaying the proof birth guard against current state
would reject legal retained history.

[A] Genesis W0 and positive ABSENT/EXPIRED null-manifest arms do not manufacture
a candidate. Their exact publisher/base and purpose-specific expiry/removal
requirements remain. An independently selected RESTORE operation is also not
a CAPTURE: its expected-proof, startup/route and recovery parents must follow
their own typed obligations. This capture-component result does not close those
B1/lifecycle edges, nor does it authorize fetching old object bytes after their
accepted retention/GC lifetime.

## 4. Conditional composed historical order

[A] Assume each followed edge satisfies the specific retained relations above
and has complete native observations. These are obligations to prove in the
eventual classifier, not facts inferred from successful FK/quick checks.

[V] For a committed external entry referenced from an attempt based at T=b,
its applicable visible publication v satisfies `0 < v <= b`. The referenced
Action's exact publisher has base T=`v-1`. Therefore its Action budget v is
strictly less than the source attempt's budget `b+1`. For navigation, all its
retained attempt owners share that lower T base even though their W bases may
differ. Enumerating all those attempts cannot increase the Transcript budget
back to that of the referring Action. This closes the first-owner-W anchoring
objection for this edge family, conditional on the complete relations.

[V] Inside one exact mutation, a preceding complete Action interval `[f,n)`
with `f<n<=current.first` has `f<current.first`. Inside one plan, a permitted
PLAN_LOCAL reference lowers ordinal. These are local finite-order arguments;
they do not compare sequence values of different mutations. Local edges cannot
be used to jump to an arbitrary owner under the same Session.

[A] Compose the historical proof portion using lexicographic natural-number
order on `(Tcap,Wcap)`, keeping local finite component work separate:

- A T-proof at v<=Tcap has publisher base T=`v-1<Tcap`; all navigation owners
  of its published Action have the same lower T. Each retained W base remains
  a finite exact coordinate, so a differing W does not defeat this T decrease.
- A W-proof at v<=Wcap has publisher base W=`v-1<Wcap`; the independently
  required contextual relation `publisher.baseT<=Tcap` makes that edge strictly
  smaller lexicographically. A co-published T arm must lie within the same
  validated context; a mixed cut is not accepted merely because one inequality
  passes.
- Same-component sibling references do not start another historical descent.
  Same-owner preceding-Action/plan work has its own finite sequence/ordinal
  decrease, and external committed references use the T decrease above.

[V] Lexicographic order on pairs of natural numbers is well founded, including
when the second coordinate grows after a strict first-coordinate decrease.
Finite branching with those strict historical descents and finite local
component work yields a finite dependency tree for the covered grammar.
The earlier stronger contextual-sum lemma remains valid where both-coordinate
bounds are available; it is not falsely claimed to cover navigation owner
changes that violate its premises. No arbitrary history-depth cap follows.

[U] This is NOT an all-owner termination theorem. The PRESENT capture base edge
now has the conditional component argument in §3.1; independent RESTORE,
expiry/purpose and B1 lifecycle/recovery edges and the AB06 mutable-parent
boundary must still receive their own proved edge rule before being admitted
to this grammar. They cannot borrow T/W or mutation-sequence monotonicity by
name. Pure message/navigation/effect protocol decisions also remain open.
Do not report this conditional theorem as full F15 closure.

## 5. Stored contradictions, read failures and scheduling

[A] Discovery may observe a malformed, missing, duplicate or non-descending
required edge. Keep that exact source and target observation as a later
owner-local contradiction witness; never fabricate an empty successful set or
silently choose the branch that fits the rank. The complete proposal must
specify which descendants cease to be justified and preserve all independent
roots and required endpoint observations. Discovery itself emits no class.

[V] Native read/protocol/authentication failure is different: it leaves no
complete evidence, retains the exact primary and follows shared invalidation,
conditional one-shot rollback and close. A known contradiction elsewhere does
not waive a later required failed read. No read-session COMMIT, retry, second
opener or generic UNAVAILABLE wrapper is introduced.

[A] An explicit implementation of the fixed grammar must also avoid host call
stack overflow on long retained history. If iterative frames are proposed,
their closed owner-specific states, payloads and allowed transitions must be
literalized and reviewed. A generic graph engine hidden behind those names
would still violate #71. This document neither selects that implementation nor
supplies permission for new generic/fixed-point machinery.

## 6. Remaining whole-packet work and limits

[A] Map PA00–PA14 into these components and explicit outward frontiers:
PA01–PA04 and PA11 to CP-A/CP-R; PA05–PA07 to local complete Action/history
relations; PA08/PA12 to CP-M and historical proof edges; PA09 to CP-T/CP-W;
PA10 to the PRESENT capture component plus remaining operation frontier; PA13 to retained
effect/producer ownership and its separate protocol gate. PA00 root selection
and PA14 semantic sealing remain outside the historical recursion. This mapping
does not remove any previously identified obligation.

[A] The next integrated step is to close those remaining RESTORE/expiry/purpose
and B1 frontiers and print the concrete recipient/source/import vector together
with the already prepared F01–F14 recommendations and F16–F18 dispositions.
Do not ask for #71 again or execute another D0 review. Any truly necessary
additional peer/traversal/protocol authority belongs in that complete material
recommendation before source implementation.

[V] Model coverage is deliberately narrow: retained binding without an Action,
later-owner Workspace growth, necessary unique publication/base conditions,
strict older-publication arithmetic, local sequence/ordinal distinctions and
maximum bigint ghost budget. It does not establish exact retry eligibility,
canonical source bytes, native publication completeness, authenticated minimum
readers or the full failure matrix. All frozen runtime bytes are unchanged.
The original goal stays ACTIVE, with no external review running.
