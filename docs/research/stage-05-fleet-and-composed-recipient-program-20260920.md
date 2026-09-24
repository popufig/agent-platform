# Stage5 Fleet components and composed recipient obligations

## Status, invariant and evidence

[V] This is preparation of the complete material recommendation, not an accepted
ABI, complete F01–F18 packet, runtime postimage or Stage5 exit receipt. Decisions
#68–#71 remain the current authority. The original goal remains ACTIVE. No new
recipient or recursive scanner is implemented and no external review is running.

[V] Source receipt `stage-05-fleet-component-source-audit-20260920.json`, SHA-256
`d3d628f0cb40d9107ad01bdb78640ed0ba777399a5a28be417abcea899889e8a`,
captures sixteen source cuts, eleven existing locator projections, two normative
blocks and eleven input pins. All 345 frozen runtime files and repository pins
are preserved. This source-only audit runs no native database tests and adds
nothing to earlier test counts. Template cuts preserve source interpolation;
they are not independently expanded installed SQL.

[V] The state belongs to control-plane authority: a Fleet claim owns a command,
a batch owns a complete route-member set, a Session owns its route generation
and durable checkpoint, and A owns canonical binding content. A trace match,
retained parent or expired lease is not permission to execute. Discovery preserves
required observations; owners validate semantics in the unchanged order; R joins
minimum authenticated evidence. Provider/root cannot interpret either layer.

## 1. Fleet relationships that cannot be collapsed

| Relationship | Verified source | Consequence for the proposed complete program |
|---|---|---|
| Batch to binding | [V] `route_batches_fleet_binding_exact` is BEFORE INSERT and compares all three binding coordinates to A's active pointer. `route_batches_identity_immutable` freezes those coordinates. | [A] Observe the retained exact binding, not today's active binding substituted for it. Keep a separately required current-publication check explicit. |
| Route to member | [V] `route_generations_fleet_member_exact` compares binding triple plus member ordinal, S and exact C. | [A] Preserve independent route/member coordinates and complete siblings. Matching one Session or a member count cannot close the batch. |
| Batch members | [V] `route_batches_birth_exact` requires exact count, ordinals from zero through count-minus-one, and route/batch/source correspondence at birth. | [A] Retained complete membership remains distinct from birth state PREPARED and from current activation permission. Do not require historical routes to remain PREPARED. |
| Claim accepted source | [V] `fleet_scope_command_claim_birth_authority` checks current scope state/epoch/batch and allocated claim epoch at birth; its immutable guard retains the source snapshot. | [A] Compare an accepted historical batch against the retained snapshot. Today's scope may name a later batch; it does not replace the old accepted source. |
| Claim children | [V] The fixed locator selects exact claim ID/epoch/scope and retains concrete child identity; the claim and ROTATE rows also retain independent reverse references. | [A] Observe common and concrete rows independently. A missing concrete child must not disappear through an inner JOIN. |
| ROTATE children | [V] `fleet_rotate_child_ref_strictly_increasing` rejects a new ordinal no greater than an existing ordinal for that operation. | [A] Increasing is not contiguous. Do not manufacture missing ordinal numbers from this guard; validate the actual protocol's kind/order separately. |
| ROTATE recovery | [V] The recovery table has unique operation/expected-executor epoch and claimed executor = expected executor + 1, aligned with claim-owner epochs. | [A] A recovery chain is local to the exact operation/claim. It is not a publication, Session-generation or global graph rank. |
| Claim no-effect release | [V] `fleet_scope_claim_recovery_release_cas` requires exact retained source/current scope and absence of lifecycle children AND Admin mutations. | [A] RELEASED_NO_EFFECT cannot be inferred merely from the absence of a route or a terminal claim label. Preserve both negative sets. |

[V] Frozen source locations and exact fragments are in the receipt, including
`platform/session-route-v12-schema.ts:22,389,415,685,713`,
`scope-command-authority-schema-v12.ts:380,468`,
`scope-claim-recovery-authority-schema-v12.ts:162,245` and
`rotate-authority-schema-v12.ts:312,1078`. These are source observations, not
proof that every proposed historical semantic predicate already exists.

## 2. Fixed Fleet component proposal

[A] FL00–FL08 compose with AB00–AB07, CP-T/W/A/R/M, PA00–PA14 and LP00–LP08.
They name responsibilities, not exported handlers or a dynamic contributor list.

| Step | Required exact observation | Boundary and next relation |
|---|---|---|
| FL00 roots | Existing B1 assertion/trace/Agent/Session/serialized reverse hits, retaining each source position. | Do not replace independently encoded occupants with the current scope or active binding. Parent discovery does not create a new operation collision root. |
| FL01 batch star | Exact batch, all `generationsByBatch` siblings and all `preparedByBatch` siblings; each row's independently stored scope, binding and owner coordinates. | Retain extra, missing and differently scoped children for later owner predicates. Do not pre-filter to only expected valid members. |
| FL02 claim star | Exact claim, common `claimChildrenByClaim`, each named concrete child, exact accepted batch, claim-recovery set. | Original accepted source, current scope pointer and newly created batch are different edges. Known-row observation is not a re-run of all claims in the scope. |
| FL03 ROTATE star | Exact operation/key, preflight, complete child refs, named concrete children and exact operation recovery rows. | Preserve serialized request and terminal coordinates independently, as in the existing ROTATE source evidence. Recovery, child sequence and terminal result are separate obligations. |
| FL04 binding content | Each independently named binding triple and complete normalized/payload/envelope member representations. | K01 stays the proposed B1-to-A minimum locator cut. A validates canonical content; B1 retains route-to-member equality. No current-pointer substitution. |
| FL05 member product | Exact S and exact member C, plus independently required Session-birth and current-product coordinates. | AB03–AB06 remain separate. A member is not an instruction to enumerate every route ever owned by S. A required current PSE predicate cannot be omitted on that basis either. |
| FL06 retirement/durability | Exact drain and all `fleetRetirementsByDrain`; exact capture/restore operations, candidate identities, source/result proof pairs and mutation owners. | Reuse LP's captured-or-base distinction and CP's publication/base relation. Fleet claim ownership does not turn ordinary Session-local recovery into a Fleet child. |
| FL07 mutable relationships | Current scope/claim/batch and PSE pointers only where a named predicate requires them; retain expired/stale blockers without execution authority. | Currentness is a separate obligation, not a universal equality between every historical row and today's selectors. Product status/current-C requirements remain held as described below. |
| FL08 seal/join | B1 validates its complete local relation set; B2/B3/A/CFG/AST retain their own predicates; PSE/R receive only necessary authenticated evidence. | No early durable verdict, duplicate full semantic pass, provider-visible observation bag or new opener. |

[V] The current research locators are deliberately smaller than those future
semantic observations. `scopeClaimByKey` omits `accepted_scope_epoch`;
`claimRecoveriesByClaim` omits `expected_owner_epoch`. The receipt checks both
omissions. Their existing passing discovery tests cannot prove the epoch
relations in FL02/FL03. Add any necessary owner-private fields explicitly to the
literal proposal; do not silently derive them from current scope or row order.

### Ordering result and remaining closure proof

[A] Within an exact claim/operation component, common/concrete reverse references
are finite identity relations. Observe their complete named child sets once and
validate both directions; do not recursively restart the same whole component.
For a claim's independently retained accepted-batch ancestry, a possible strict
order is the predecessor batch creator's claim epoch below the selecting claim's
epoch in the SAME scope. This requires explicit retained-field checks and proof
for every command shape; the birth allocator source alone does not prove it for
arbitrary reopened bytes. No new global epoch is proposed.

[U] This conditional claim-order argument does not close current PSE-to-batch,
cross-binding member relationships or the combined B1/B2/B3/A graph. In particular,
binding publication epoch is not Session route generation, recovery owner epoch
is not claim epoch, and a current pointer can point forward relative to an old
history row. The complete source program must retain those edges and prove its
actual termination. A hidden work queue, arbitrary depth cap, fixed pass count
or "repeat until stable" would not satisfy #71 by being renamed a component.

## 3. Current-product obligations are not silently waived

[V] `route-turn-authority.md:3935–3941` requires current Agent status/config,
current Session status and committed immutable product rows on binding insert
and again on read. The frozen v4 public port lacks those product reads, as already
recorded in the A/B1 audit and Decision #61. Its canonical/projection checks and
its active-pointer CAS are not substitutes. Stage5 does not close the retained
pre-Stage6 publisher/port correction by adding a classifier read.

[A] The complete predicate ledger must distinguish canonical retained binding
content from any required current-product eligibility and route/claim executable
authority. Preserve all three rather than relabeling a failed currentness check
as canonical corruption or treating correct canonical content as executable.
Specify the actual accepted classifier outcome and ownership for each case;
do not invent an eligibility exception for old bindings merely because their
content is immutable. Any needed alteration to the quoted read requirement is
an explicit material supersession in the full packet, not a local optimization.

[A] R owns its product Agent/Session/status facts; A owns binding content; B1
owns route/claim correspondence. Prefer #69's minimum final-join facts for an
R-owned comparison over granting A an unrestricted semantic reader. This is not
yet a proof of sufficient fields or a selection of a new R discovery recipient.
Birth C, member C and current Agent C must all remain independently addressable
before AST/CFG semantics. The complete packet must name who discovers each one.

## 4. Composed minimum-recipient recommendation

[A] This matrix consolidates the source obligations already demonstrated. It is
not an exhaustive ABI or authority to implement its new rows. S is the exact
org/Agent/Session tuple. Every crossed key retains its source-position reason;
byte equality with another key does not erase an independent relation.

| Source → recipient | Minimum proposed information and purpose | Authority disposition |
|---|---|---|
| Named discovery issuers → AST/CFG | Exact source-scoped C coordinates and serialized asset kind/id/digest needed for their own selection. | [V] #71 accepts scope; exact fields/authentication/source still required. |
| AST → CFG | Necessary asset resolution summaries; no paths, body or whole asset. | [V] #70 accepts scope; exact minimum summary is a separate semantic referral. |
| B1/B2/B3 → PSE | Only correlations required by PSE residual predicates, retaining independent later R use. | [V] #69 accepts scope; no complete native PSE projection crosses back. |
| Owner evidence → R | Necessary local facts and independently observed coordinates for named final-join comparisons. | [V] #69 accepts scope; scalar flags alone cannot prove unchecked cross-owner equality. |
| B1 → A (K01) | Exact binding ID/digest/publication epoch from route/batch/ROTATE sources. | [A] New named locator recipient in the full material tuple, not implied by #71. |
| A → B1 (K06) | Independently retained member S, for the exact B1 parent obligation actually assigned in the full predicate ledger. | [A] New named locator recipient; do not transfer all R product predicates to B1 because a research query reads `platform_sessions`. |
| B1/B3 → B2 (K03/K04) | S plus each distinct mutation owner; Action source-event coordinates or navigation Request ID where required. | [A] New named locator cuts. Original, abandoned, capture, terminal, first-plan and replacement owners cannot substitute for one another. |
| B2 → B3 (K02/K07 and Request edge) | S plus mutation, typed proof version, or exact navigation Request/Action coordinate, separately by source relation. | [A] New named locator cuts. T/W versions, manifest ID, candidate generation and Action ID are distinct domains. |
| B1 → B3 (K05) | S plus exact Workspace operation, T/W proof version or candidate generation. | [A] New named locator cuts; no callback or arbitrary key lookup. |
| B2 → B1 (LP03) | S plus independently retained previous reconciliation ID. | [A] Newly explicit minimum locator obligation; K01–K07 were not exhaustive. Complete reconciliation refs remain B1-owned. |
| B2 → A conditional PM activation | Whether the complete selected mutation set contains a TURN whose graph requires the model parent. | [A] Recommend a narrow source-bound activation fact, NOT model bytes/rows or a verdict. This additional recipient scope is unselected. |

[A] For the PM row, B2's own discovery sees mutations required by B1/B3 as well
as direct seeds. A selected native TURN discriminant requires the model parent
even when its retained digest is malformed or missing; B2 later validates its
own discriminant/digest arm and R performs the assigned exact correlation.
An invalid ADMIN model field cannot gain Turn authority. Preserve every selected
source witness owner-privately; do not discard malformed rows or use a false
activation fact as evidence that B2 is valid. The minimum fact is useful only
after completeness of the selected mutation set is proved.

[V] The lower-bound audit names PM specifically when a selected foreign
mutation/Action graph needs its Turn model parent; the accepted carrier places
that conditional check inside A. [A] The proposed B2-to-A activation fact meets
that ordering need without an unconditional PM pass, a duplicate PM owner or R
running A's codec. Compare it against existing A-local discovery in the full
packet; neither this recommendation nor a boolean alone proves totality.

[A] All new rows require exact factory/issuer/recipient/invocation/phase/F04
authentication before reads, no row/content/raw escape, and explicit F16 slot
and F18 source/import disposition. Granting one locator does not grant the
same recipient semantic evidence or arbitrary reverse reads. Preserve the
#69–#71 rights independently; provider/root/configured/temporal/product stay
unable to read. Record only the necessary recipient-clause supersessions, with
no new accepted Decision until the coherent material tuple is selected.

## 5. Failure schedule and required adversarial cases

[A] Structural success must precede every FL/LP/CP discovery read. Within each
printed source stage, perform the fixed native observation before issuing its
opaque capability; receiver authentication precedes dependent reads. Missing,
extra, wrong-correlated and malformed stored rows remain distinguishable from
an inability to complete the observation. Discovery never writes a class.
Any operational read/decoder/provenance failure preserves original UNKNOWN
and the exact primary under the existing cleanup policy: invalidate, conditional
one-shot rollback, close; no retry, read-session COMMIT or successful partial seal.
The full literal packet still must print the exact cross-stage failure order.

[A] Required annex cases now have these concrete distinctions:

1. A retained batch under an older binding plus a different active pointer;
   independently test content, required current-product predicates and execution
   authority. Do not assert a complete valid foreign outcome before those
   normative predicates are resolved.
2. Complete multi-member batch versus one missing/extra/mis-scoped member;
   normalized/payload/envelope disagreements must all remain selected.
3. Advanced current scope versus old claim accepted-batch snapshot, then wrong
   snapshot/source and recovery epoch substitutions in the same exact scope.
4. RELEASED_NO_EFFECT with an otherwise hidden Admin or lifecycle child;
   neither may disappear through a successful route-only check.
5. Increasing ROTATE child ordinals with a gap; judge by the full protocol,
   not a fabricated contiguous rule inferred from the ordering guard.
6. Selected B3-only Turn owner activates PM; unrelated PM and malformed
   TURN/ADMIN arms exercise conditionality without granting authority.
7. Each new locator/activation recipient rejects copied, wrong-recipient,
   wrong-operation, cross-phase and invalidated evidence before SQL; independent
   later PSE/R use remains possible.

[V] These are required future tests, not results of this source audit. The
adversarial pass specifically rejected active-pointer substitution, contiguous-
ordinal inference, reuse of mutable birth predicates, and implicit peer-reader
authority. Full combined termination/currentness/field sufficiency remains
unproved, not hidden behind a source-only PASS.

## 6. Full-packet assembly boundary

[A] Use this concrete FL program and composed recipient matrix in F15, carry
the new activation/locator surfaces into F16, and print their exact value/type
owners and import cuts atomically in F18 with the existing F01–F14 choices.
Resolve the full source program and current-product disposition in that same
material recommendation, together with the retained Fleet attribution and
Stage8/12 pure-protocol questions. Do not ask Boss to select another isolated
method spelling or already accepted #69/#70/#71 scope.

[U] This artifact does not close F15 totality, F16 D01–D20, F18, literal source/
test generation or review. The next work is the integrated declaration and
material tuple, not another physical census or another abstract rank test.
Full source/test postimages, the one applicable Opus review, exact delegated
selection and intended RED precede any runtime GREEN. Stage5 remains incomplete;
there is no Stage5→6 handoff or completion claim.
