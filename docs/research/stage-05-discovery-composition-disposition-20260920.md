# Stage5 discovery composition: input provenance and remaining authority

## Status and exact evidence

[V] Stage4 remains complete; Stage5 remains full-packet preparation. The prior
combined run completed, despite the interrupted conversation output. Receipt
`stage-05-discovery-composition-boundary-20260919.json`, SHA-256
`12bcde9ffb5666138e8e312c45ab7c191fa784f795b22b64d88752f0d6d7c9e6`,
records 390/390 passing research records: five targeted (four native cases and
one authority-source check), 385 adjacent; zero failures/cancellations/skips/todo.
All 126 receipt input hashes were rechecked on this continuation. This is not a
new run of 390 tests, a formal Stage5 gate, or an external review.

[V] Input audit `stage-05-discovery-composition-inputs-20260919.json`, SHA-256
`b0045a9845dd08a32f9af2212487c169a5378208513dd1308e845e0e40aa8673`,
retains the exact Decision #71 text and the source hashes behind the first five
edges below. The passing tests demonstrate two specific input dependencies;
they do not prove that every alternative design requires a new recipient.

[V] Product goal `01a062c5-41af-7450-9d72-399d28075ad8` now returns
`usageLimited`. Earlier ACTIVE/BLOCKED observations are historical. No new goal
was created; no resume or automatic continuation is claimed. Boss's current
continuation authorizes this preparation independently of that product state.

## Invariant and authority cut

[V] Selection must retain every relevant source position and its independently
observed required parent in one admitted snapshot. The source owner retains
SQL, native observations and provenance. A missing parent cannot erase its
source through a JOIN. Selection is not an authorization or semantic verdict.
The semantic order remains PS -> PP -> A(+PM) -> AST -> CFG -> B1 -> B2 -> B3
-> PSE -> R-local/final join. Discovery does not move those decisions earlier.

[V] #69 permits PSE/R semantic recipients; #70 adds CFG's minimum AST semantic
summaries; #71 adds minimum AST/CFG discovery recipients. None names A or B peers
as new locator recipients. The root research runner's possession of both query
families is not production authority. A logical key is still decoded information;
calling it a locator does not exempt it from recipient restrictions.

## Concrete input edges, not selected interfaces

[V] In this table S means the exact `(org_id, agent_id, session_id)` tuple. Query
names refer to the immutable research literal modules already pinned by the
390-record receipt. Entries marked source-audited are not new runtime tests.
The fields describe an observed data dependency, not a selected public DTO.

| Edge | Source and required coordinate | Actual receiving predicate | Evidence / authority status |
|---|---|---|---|
| K01 B1 -> A | ROTATE `deployment_binding_id`, `deployment_binding_digest`, `deployment_binding_publication_epoch`; route binding triple is separate | `membersByBinding`: exact binding ID/digest/publication epoch, then retain all member siblings | [V] Both-driver ROTATE trace counterexample: B1 finds one operation, A's same-trace query finds none, binding-key query finds the member. [U] New peer reader not selected. |
| K02 B2 -> B3 | Selected mutation S + `turn_id` | `candidatesByMutation` and `workspaceByPublisher`; separately the B3 attempt/first-plan/entry/producer/effect mutation predicates | [V] Both-driver retained capture trace finds a mutation and its candidate/proof while Action-origin selection is empty. Only candidate/proof arms are the new counterexample. [U] New peer reader not selected. |
| K03 B3 -> B2 | Attempt/entry/producer/effect S + owner mutation; first plan S + first owner; Action S + event's four source coordinates or navigation Request ID | B2 exact mutation/C, `eventByKey`, `attemptsByRequest` | [V] Source-audited in `.stage-05-b3-discovery-checks-20260918.ts`; source event is seven coordinates including S, not a Registry conversation key. [U] New peer reader not selected. |
| K04 B1 -> B2 | Lifecycle/recovery S + original, abandoned, capture, terminal or replacement Admin ID, each independently present | Exact `mutations__config_version` selection; missing/wrong-correlated mutation remains distinct from the B1 source | [V] Source-audited route/startup/cleanup hooks; no reconstruction of original C from replacement C. [U] New peer reader not selected. |
| K05 B1 -> B3 | S + Workspace operation ID; S + Transcript/Workspace version; S + capture candidate generation where present | `workspaceOperationByKey`, `transcriptByKey`, `workspaceByKey`, `captureCandidateByKey` | [V] Source-audited startup/recovery hooks. Proof version, manifest ID and candidate generation are not interchangeable. [U] New peer reader not selected. |
| K06 A -> B1 | Binding member's independently retained S | `sessionByKey`; retain Session birth and missing-Session observation separately from A member/C | [V] Source-audited `.stage-05-b1-a-discovery-checks-20260919.ts:64`. [U] New peer reader not selected. |
| K07 B2 -> B3 | Mutation S + `transcript_base_version`, `workspace_base_version`; separate expected head/manifest comparisons | `transcriptByKey`, `workspaceByKey`; typed base-reference lookups where required | [V] `mutationBasesByKey` is in the proof research module but reads B2's `mutations`. A module filename does not transfer SQL ownership to B3. [U] New peer reader not selected. |

[V] These seven rows consolidate already printed paths; they are not an
exhaustive cross-owner ABI or a claim of seven methods. K02 and K07 may share
construction provenance but have different necessary-field/consumer proofs.
Existing C/asset edges to AST/CFG remain within #71's scope, subject to their
still-required exact minimum-field, authentication and totality proofs.

### Do not infer ownership from a table or helper filename

[V] `pseRouteByKey` reads only S and B1 X02 route/generation/reconciliation
coordinates of `platform_session_execution`. `sessionSelectorsByKey` reads S
and B3 X04/X07 Transcript/Workspace selectors. Accepted carrier/order sections
6–7 already assign B1/B2/B3 their own PSE projections. The field ledger in
`stage-05-pse-field-and-disclosure-proposal-20260917.md` records that split.
These are not automatically new PSE -> B peer reader edges merely because the
table is named PSE; do not request broader PSE access on that inference.

[A] Final source should place each such fixed query with its accepted predicate
owner and prove the precise shared-key/projection disposition in F16/F18. Never
forward the separate 46-coordinate PSE residual projection, give B1 the complete
B3 selector semantics, or use B1's genesis-only proof duty as general proof
authority. The research module grouping is not a production import graph.

## Recommended composition direction, still unselected

[A] Recommend fixed, named minimum locator handoffs only for input edges that
the final route program proves necessary. Each issuer retains its own SQL and
observations; the named recipient reads only its required typed key/projection
after checking issuer/factory/recipient/operation/phase/F04 identity. Transport
through provider/root remains opaque. Do not export rows, request bytes, SQL,
driver handles, lease verifiers, general decoders or caller-chosen query keys.

[A] Bundle any required additional recipient choice with the existing complete
F01–F18 material proposal and Fleet/domain/pure-protocol questions. Print the
exact supersession of #71's AST/CFG-only locator-recipient sentence and the
carrier/order section 7 crossing ban for those named edges only. Preserve #69,
#70, shared invalidation, independent later PSE/R use and all semantic order.
No Decision #72, accepted scope, new runtime reader or implementation follows
from this recommendation. Do not ask again for #71's already accepted scope.

[U] This is not yet a finite all-route program. In particular, writing the
owner names in a topological order does not resolve K02/K03/K07 or K01/K06.
Neither two passes nor "until stable" is an established closure argument.

### Finite-program proof obligations

1. [A] Print the finite selection stages separately from semantic dispatch.
   Every stage names its closed source family, actual input origin, local query,
   exact output key and later consumer. Do not start a stage with an unexplained
   "selected mutations" or "selected Sessions" set supplied by the test oracle.
2. [A] Separate route seeds (all eleven routes, including B-only common trace)
   from required-parent keys. A parent lookup must not recursively become a new
   attempted-ID collision seed by accident; conversely this distinction cannot
   omit an accepted foreign/reverse obligation. Prove each relevance rule.
3. [V] Route spec sections 2.5.1A–2.5.3 allow cross-owner Action reuse only for
   navigation; each Admin binds one Request, and all attempts preserve its base.
   [A] A proposed bounded B2/B3 closure may use those invariants only after their
   required stored predicates are established. Corrupt retained rows cannot be
   filtered out merely because they violate the invariant used in that proof.
4. [A] B3-local entry ancestry must retain every typed reference, missing target
   and cycle witness without an arbitrary depth cap. A two-entry positive does
   not establish arbitrary history closure. It must not cause an unbounded
   cross-owner fixed-point traversal or duplicate complete semantic validation.
5. [A] Enumerate all malformed/read-failed/authentication-failed cuts. Complete
   native malformed-source observation remains stored-state evidence; inability
   to finish a read or authenticate a handoff preserves UNKNOWN/no class and the
   exact primary. Missing parent differs from missing source. Preserve ordering
   of invalidation, conditional rollback, close and subordinate cleanup errors.

## Adversarial disposition and next artifact

- [V] Evidence inflation: revalidated hashes are not a new 390-test execution;
  the four native counterexamples do not prove all-route semantics or authority.
- [V] Ownership laundering: B2 mutation and B-owned PSE projection duties remain
  distinct even when a research helper imports both. No new PSE blanket reader.
- [V] Permission laundering: #71 does not authorize K01–K07 by implication;
  recommended peer handoffs remain unselected, not a recorded accepted decision.
- [U] Closure: cycles, arbitrary ancestry and complete corruption/failure
  precedence still need a literal proof; bounded positive fixtures do not close
  these gaps. Do not replace this work with another physical census/test count.
- [V] Preservation: 345 frozen runtime files, branch, HEAD, index hash and 140
  runtime status records match the pinned handoff. No runtime edits, reset,
  clean, staging, commit, later-stage behavior or external review occurred.

[A] Next produce the complete finite source/recipient/import/failure vector and
its F01–F18 material recommendation, using K01–K07 and the accepted projection
split above. Freeze the complete source/test annex before its single applicable
Opus review, delegated byte selection and formal intended RED/GREEN. This file
is a preparation checkpoint, not a Stage5 completion receipt or Stage5→6 handoff.

## Current-continuation verification

[V] A separate targeted rerun completed after the documentation update:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --import ./skeleton/runtime/node_modules/tsx/dist/loader.mjs --test --test-reporter=spec docs/research/.stage-05-discovery-composition-boundary-20260919.test.ts
```

[V] Exit 0; 5 tests, 5 pass, zero fail/cancelled/skipped/todo; duration
2104.508084 ms. Both native-driver counterexample pairs and the authority-source
check passed. This rerun does not replace the historical 390-record receipt or
add five to its aggregate count.

[V] A read-only source assertion also compared each non-key `pseRouteByKey`
field against B1:X02 and each non-key `sessionSelectorsByKey` field against
B3:X04/X07 in the pinned PSE ledger. Both query keys are exactly S. It checked
that `mutationBasesByKey` selects `mutations` with S + `turn_id`, and that the
accepted carrier explicitly retains B1/B2/B3-owned PSE projections. All passed;
this is source-only ownership evidence, not production authentication.

[V] `git diff --check` passed. The disposition plus seven live documents were
checked for final LF, no trailing whitespace, current receipt identity and
explicit `usageLimited` status. No tests, typecheck, review or stage gates beyond
the precisely named research checks are claimed.
