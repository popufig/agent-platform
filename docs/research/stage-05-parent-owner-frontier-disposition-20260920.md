# Stage5 parent-owner frontier: singleton addressability versus selected graph dependencies

## Result and authority

[V] Source-only audit `stage-05-parent-owner-frontier-audit-20260920.json`,
SHA-256 `2090dcaa52fc7dc4bf8ca43fa0e762bac58bb943419ef2011504acf8d02eeedf`,
retains the exact singleton/retention SQL, native FK coordinates and selected
correlation guards. It verifies three parent families, 37 direct FK relations
(47 column positions), and three previously known service-attribution positions
without a direct PS FK. Both frozen census observations agree on these relations.
This reuses the existing census; it is not another DDL replay, native-driver
test suite, full semantic census, or Stage5 gate.

[V] The same check verifies all 345 frozen runtime files, branch
`feat/assistant-ui-agent-messaging`, HEAD
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`, index SHA-256
`405d0726be9022292b92b80d2011275f31d1c9e963b72e771c790010a209428b`;
140 runtime status records retain SHA-256
`2cb6c025e4b5cc0e5837e72bdb57a3c613ccba8f44be13537c84617c8a1ff78d`.
No runtime file, index, decision, or accepted scope is changed by this audit.

[V] Stage4 remains complete; Stage5 remains full-packet preparation under the
same ACTIVE goal. #69 permits minimum semantic evidence to PSE/R, #70 permits
minimum AST summaries to CFG, and #71 permits minimum discovery locators to
AST/CFG only. The following matrix covers all ten semantic owners as a planning
frontier, not as a declaration that their predicates or source annex are complete.

## Three parent families do not imply three new locator recipients

| Parent | Frozen source fact | Consequence and retained limitation |
|---|---|---|
| PS | [V] `service-principal-namespace-v12-schema.ts:69` rejects insertion when ANY row exists or the exact Registry marker exists; update/delete are prohibited. `service-principal-seed-v1.ts:22,314` reads all seed bytes without a supplied key and checks exact-one/canonical-byte equality. | [A] No incoming foreign-service key is needed merely to find the sole namespace row. This existing publication seam is not itself the new ACTIVE role. Every selected child's service correlation, including non-FK positions, still needs a named validator. |
| PP | [V] `sandbox-profile-v1.ts:585` rejects insertion when ANY profile exists or A is already born; update/delete are prohibited. | [A] Do not treat PP as an arbitrary profile catalog requiring late A/B keys to select one row. An owner-private unfiltered observation can retain absence, multiplicity and unexpected values. This does not prove trace/profile occupancy, canonical content or any child's correlation. |
| PM inside A | [V] `canonical-final-v12-model-profile.ts:231` rejects insertion when ANY model profile exists; update/delete are prohibited. Accepted carrier §7 still says conditional PM inside A. | [A] Separate addressability from activation. A known table does not authorize an unconditional PM semantic pass. Exact selected-source activation, digest comparisons and early-read failure precedence remain explicit full-packet obligations. PM is not an eleventh owner. |

[R] "A later owner references PS/PP/PM, therefore it must disclose a locator to
that earlier owner" is not established by the source. Singleton addressability
provides a smaller alternative for PS/PP and addresses only one part of PM.
No new PS/PP recipient grant is recommended solely on these FK edges.

[V] At-most-one is not exact-one. These triggers do not prove that a completed
store contains a parent, that corrupted bytes are valid, or that an offline-
modified store obeys guarded history. An unconditional observation must not
silently take the first row, use LIMIT 1, or filter out a different valid ID.
The existing PS reader demonstrates that distinction, not a completed Stage5
classifier. The falsified #49/#50 alternatives remain applicable.

[V] PP has six direct child relations, not six independent profile selections:
A's selected pair; lazy startup, lifecycle recovery and route startup triples;
prepared startup's `(sandbox_profile_id,sandbox_profile_digest,image_digest)`
mapping to PP's `(sandbox_profile_id,sandbox_profile_digest,base_image_digest)`;
and route generation's pair. PM has two: A's selected digest and mutation digest.
The exact spelling difference for prepared startup must survive the field map.

[V] The frozen mutation birth guard compares TURN's model digest with A's
selected digest, whereas ADMIN's field is null. The SESSION_LAZY route birth
guard compares the route's profile pair with A's selected pair. These are
write-time source facts, not sufficient reopen/corruption checks. A successful
FK check alone is not an exact semantic relation proof.

[V] The 29 direct PS relations are not the complete service-parent obligation:
`fleet_rotate_operation`, `fleet_rotate_recovery` and
`fleet_scope_claim_recovery` retain `service_principal_id` without a direct PS
FK. Do not promote these observations into valid Fleet attribution or new actor
privilege. B3's `producer_service_identity` is a different domain; matching a
column-name substring cannot assign it to the PS namespace.

## All-owner frontier and exact rights disposition

| Owner / semantic position | How its required input can be addressed | Remaining proof or material boundary |
|---|---|---|
| PS / 1 | [V] Singleton namespace; existing unconditional seed read. | [U] Full ACTIVE parent/selected-child correlation ledger. No newly inferred PS locator reader. |
| PP / 2 | [V] Singleton profile, independently observed before A/B semantics. | [U] Trace/profile relevance, canonical validation and each selected child relation. No newly inferred PP locator reader. |
| A (+PM) / 3 | [V] A-local operation/reverse selection plus singleton authority; K01 requires a B1 binding triple for the demonstrated member lookup. | [U] A binding graph is NOT singleton merely because authority/PM are. K01 peer authority and conditional PM activation remain unselected. Serialized payload, envelope and normalized member positions remain independent. |
| AST / 4 | [V] Own current/reverse positions plus A/C/B-derived exact asset coordinates within #71's locator scope. | [U] Preserve every representation and kind/id/digest, including nonzero refs; source owner retains bytes and SQL. Complete typed reader/authentication/import proof still required. |
| CFG / 5 | [V] Own current/reverse positions plus source-specific scoped C within #71; #70 supplies AST minimum semantic summaries. | [U] Current Agent C, Session birth C, mutation C, target C and serialized exact C remain distinct. No new A/B reverse reader of full CFG evidence is inferred. |
| B1 / 6 | [V] Own operation/reverse positions; K06 carries independently retained A-member Session coordinates to the proposed B1 lookup. B1 owns its X02 PSE projection. | [U] Exact A-to-B1 peer right and finite binding/member/Session program. Do not infer a full PSE-to-B1 reader from the physical table name. |
| B2 / 7 | [V] Own mutation/consumer/event/Request positions; K03/K04 supply proposed parent-only owner mutations and event/Request keys from B3/B1. | [U] Minimum B1/B3-to-B2 peer rights and malformed correlation stops. Every original/replacement/first-plan owner is independent. B2 retains its own PSE predicates. |
| B3 / 8 | [V] Own Action/entry/proof/effect positions; K02/K05/K07 and the Request-to-Action edge address non-Action-origin parents and histories. B3 owns its X04/X07 PSE selectors. | [U] Minimum B1/B2-to-B3 peer rights, parent-only Action/mutation/proof semantics and finite composition. The entry-only worklist is not permission for an all-owner fixed-point scanner. |
| PSE / 9 | [V] Accepted #69 B1/B2/B3 semantic referrals; residual scope stays separate from B-owned projections. | [U] Exact field-totality/authentication and residual predicate proof; no forwarding of the private 46-coordinate native projection to peers/root. |
| R / 10 | [V] Own local positions and #69's authenticated minimum final-join evidence; last in the semantic sequence. | [U] All child-parent correlations need an assigned validator. A one-scalar-per-owner proposal is insufficient unless those relations are already proved before sealing. Provider success flags cannot fill this gap. |

[V] K01–K07 are defined in
`stage-05-discovery-composition-disposition-20260920.md`; the additional typed
Request key and NS00–NS05 schedule are in
`stage-05-navigation-source-disposition-20260920.md`. They remain source/input
edges, not seven selected methods or an exhaustive ABI. In particular, a
research helper importing B2 and B3 does not confer production peer authority.

## Consolidated recommendation for the full packet, not new selection

[A] Keep two categories explicit in F15/F16/F18:

1. Parent addressability with no new locator right: PS and PP, plus PM's
   addressability only. Preserve owner-private exact cardinality/content work.
   Do not export whole parent rows or add PS/PP recipient interfaces just to
   mirror every FK. Map selected-source correlation separately to an existing
   owner predicate or the exact authenticated #69 R join.
2. Non-singleton peer source-key dependencies: K01–K07 plus B2 Request-to-B3
   Action. Recommend only the named minimum tuples the finite route program
   proves necessary. The exact required fields, recipient binding and clause
   supersessions belong together with the retained full F01–F18 choices, not
   another piecemeal acceptance. No new accepted Decision or reader follows.

[U] PM conditional activation is a separate obligation, not an automatically
approved eighth edge. A complete selected TURN can require model validation
even when A's own trace/reverse seeds find no binding. The full proposal must
state the trigger using actual selected source positions, preserve malformed
kind/digest observations, and name where parent correlation is checked. Before
recommending B2-to-A access, show why existing A-local selection and authorized
R joining cannot meet the retained order. Conversely, never conceal a needed
condition by validating every PM unconditionally or making R run A's decoder.

[A] Minimum-locator keys retain exact native scope: S is the complete
`(org_id,agent_id,session_id)` tuple; a binding is ID/digest/publication epoch;
a proof is S/type/version, not manifest ID or candidate generation. Each typed
source keeps its role/reason and malformed/missing-target witness. Do not merge
all of them into a generic tagged dependency resolver. De-duplicating reads
does not erase different source relations or turn a parent-only row into an
operation collision seed.

[A] If an exact child-parent equality must be checked at R under #69, extend
the owner-specific minimum projection only by the necessary coordinates and
record that comparison explicitly. Do not declare the earlier ER01–ER09 scalar
proposal selected or sufficient by convention. This is a field-proof obligation,
not a grant to R to rescan owner tables, reconstruct full canonical content,
perform owner-local validation, or reveal evidence to orchestration.

## Failure cuts that the source/recipient vector must retain

| Cut | Required later behavior |
|---|---|
| Structural failure | [V] No discovery or owner semantics. |
| Required source read or byte-protocol execution fails | [V] No invented database class; preserve the exact operational primary and accepted cleanup order. Singleton knowledge does not authorize skipping a failed read. |
| Complete observation sees zero/multiple/malformed parent rows | [A] Keep the observation for the assigned semantic owner; do not hide it with a supplied-key filter, JOIN or first-row pick. Prove the stored-state branch without changing no-evidence precedence. |
| PM activation is not established | [U] No unconditional semantic validation by convenience; the literal activation and corrupt-source branch must be supplied in the full packet. |
| Parent coordinate disagrees with its child | [A] Retain both independent observations and name the owner/R comparison; locally successful unrelated parents cannot become a complete foreign graph. |
| Locator token has wrong recipient/operation/phase/F04 or copied provenance | [A] Reject before subsequent SQL/decoder/writer work; source proof must keep provider/root unreadable. |
| Later failure after some successful discovery | [V] Earlier observations are not sealed semantic success. Shared invalidation precedes conditional rollback and close; no retry, new opener, read-session COMMIT or cleanup-primary replacement. |

## Adversarial verification and next deliverable

- [V] Cardinality shortcut: the report distinguishes at-most-one from exact-one;
  the actual PS query is asserted byte-for-byte unfiltered. No LIMIT/JOIN rewrite.
- [V] Physical-to-semantic laundering: 37 FK relations are not 37 recipients;
  three known non-FK service positions are retained, not called exhaustive.
- [V] Scope creep: PM stays inside A and conditional; A's binding graph does
  not inherit singleton status. No PS/PP grant or extra semantic node is added.
- [V] Ownership laundering: B-owned PSE projections and B2 mutation queries
  retain their predicate owners despite research module/table names.
- [U] Closure/false confidence: no new valid/corrupt graph test or complete
  source/recipient/failure proof is claimed; all ten owners listed is not all
  their predicates implemented.

[V] Reproduction (source-only, including runtime/index preservation):

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node docs/research/.stage-05-parent-owner-frontier-audit-20260920.mjs --check
git diff --check
```

[A] Next write the coherent finite source/recipient/import/failure proposal
across all F01–F18 rows, using the reduced singleton frontier and the retained
non-singleton edges. Complete parent-only Action/mutation/proof and PM-activation
dispositions rather than repeating physical census or bounded positive fixtures.
Full literal source/test annex, the applicable single Opus review and retained
material selection still precede Stage5 intended RED/GREEN and implementation.
No review is running; this is neither Stage5 completion nor a Stage5→6 handoff.
