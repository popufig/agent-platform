# Stage5 contextual proof descent — a bounded candidate, not whole-graph closure

## Result and authority

[V] The previous B3 source audit changed the next action: a Request star and
entry-only traversal do not cover complete Action/mutation/proof history. This
continuation supplies a conditional well-founded argument for the proof-to-
publisher-base subgraph, plus executable arithmetic counterexamples to simpler
rank assumptions. It does not select a new production traversal or peer reader.

[V] Receipt `stage-05-proof-descent-model-20260920.json`, SHA-256
`472cae86d1f038ec4070fb07fd97d50079282082792acd41462afc3eeefcf297`,
records 6/6 abstract research tests, zero failures/cancellations/skips/todo.
One test enumerates 21,845 event histories of lengths zero through seven and
checks 563,124 contextual proof edges. These are model cases inside six test
records, NOT native SQLite tests, production histories or additional Stage5
aggregate records. The first interactive run and recorded rerun are not summed.

[V] Before and after the recorded run, the pinned source audit verifies all
345 runtime files and unchanged branch/HEAD/index/runtime status. No runtime,
schema, accepted decision or scope changes. The original goal remains ACTIVE;
Stage4 is complete and Stage5 remains full-packet preparation. No external
review is running.

## 1. Facts and assumptions must not be interchanged

| Input | Status and meaning |
|---|---|
| PSE version order | [V] Route spec §2.1 requires both selected versions to be nondecreasing. Frozen `session-execution-v12-schema.ts:317–318` contains both local comparisons. |
| Mutation base capture | [V] Frozen `session-mutation-v12-schema.ts:258–279` compares both base versions/pointers with the selected Session authority at mutation birth. This is a write-time source condition, not proof that arbitrary retained rows are valid. |
| Proof birth | [V] Accepted route spec's proof-ledger section requires current-plus-one and exact publishing owner; §5.5 permits a Turn to publish T and optionally W atomically. Workspace's frozen current-publisher guard checks next W and exact M base W. The eight-object ledger alone expressly does not provide all birth/semantic checks. |
| Historical ordering | [A] The mathematical argument applies to a history satisfying those accepted publication/ownership rules. A classifier must establish the relevant retained relations; it cannot assume every physically readable row came from such a history. |
| Snapshot and observations | [V] #71 requires the same admitted snapshot and owner-private discovery. [A] The proposed arithmetic cut follows complete independent source/publisher observations, never a JOIN that removes the bad source. |
| Navigation reuse | [V] Accepted Request retry retains the Transcript version/head/semantic leaf, not a single cross-history Workspace bound. Only navigation permits multiple Action owners. No future retry writer is implemented here. |

[V] The source receipt preserves exact spec paragraphs and source hashes.
Neither a frozen SQL FK nor the abstract model proves the whole target proof-
birth/finalizer implementation. The full Stage5 classifier must validate its
accepted retained-state contract without claiming Stage8's writer is built.

## 2. Contextual pair and conditional descent theorem

[A] For one exact S, let a required historical context carry the nonnegative
integer pair `C = (Tcap, Wcap)`. It is an observation/requirement tied to its
actual source, not the maximum versions in the store, a caller-chosen global
bound, or permission to classify every row below it. The exact source of the
context must be printed: a mutation base, a Request's properly anchored graph,
or the retained proof/Action component that requires it.

[A] For a required Transcript proof at version `v > 0`, after independently
observing its exact publisher M and native base pair `B = (Mt, Mw)`, require:

```text
v <= Tcap
Mt + 1 = v
Mw <= Wcap
```

[A] For a required Workspace proof at `v > 0`, the symmetric requirements are:

```text
v <= Wcap
Mw + 1 = v
Mt <= Tcap
```

[V] Mathematical consequence, conditional on those premises: with
`rank(C) = Tcap + Wcap`, every such proof-to-base edge has
`rank(B) < rank(C)`. For T, `Mt = v - 1 < Tcap` and `Mw <= Wcap`; for W the
roles are reversed. Both coordinates remain natural numbers. A chain of these
edges therefore cannot be infinite. Branching into the two nonzero base proofs
is finite at each step; rank zero contains only the explicit genesis base case.
This argument applies to arbitrary finite ranks, not only the enumerated length.

[V] The ranking sum must use exact integer arithmetic. Each SQLite version can
reach `9223372036854775807`; the sum can reach `18446744073709551614`. The model
uses bigint throughout and rejects Number, negative and out-of-domain coordinates.
It does not accept a rounded number, normalize a storage class or substitute zero
for a malformed/missing value. Production driver decoding remains a separate
required literal contract.

[V] Genesis is not a synthetic publisher: exact version zero has its selected
null/state shape, no publisher-base descent. Its Session/initialization and
parent semantics remain required at the assigned owner.

### Why one-axis checks fail

[V] The tested corrupt arithmetic graph is:

```text
T1 publisher base = (T0, W1)
W1 publisher base = (T1, W0)
```

[V] Each own-axis predecessor equality passes. Starting at `(1,1)`, following
T1 yields `(0,1)`, where W1's publisher demands T1 and violates the contextual
other-axis bound. The reverse starting direction fails symmetrically. This is
an arithmetic countermodel, not a committed native database exploit. It shows
why separate `T decreases`/`W decreases` assertions are insufficient.

[V] `max(T,W)` is also not a strict rank: `(2,100) -> (1,100)` is a legitimate
decreasing-pair edge while that maximum is unchanged. Requiring both coordinates
to strictly decrease would incorrectly reject the same permitted edge.

## 3. Co-publication is a local component, not a dependency cycle

[V] A Turn may publish T and W in the same transaction. Both proofs refer to
the publisher's PRE-publication base pair. They are not each other's base proof.
The model checks a shared publisher at base `(1,1)` producing selected pair
`(2,2)`; both downward edges return to `(1,1)`.

[A] In the proposed native program, observe all T/W proofs by that exact
publisher independently, retain their source rows and prove the permitted
zero/one-per-kind publication component. Compare each generated version with
the publisher's corresponding base-plus-one and all required head/manifest/
member/terminal facts. Do not manufacture a proof for an absent optional W arm.

[A] A context containing one proof of an atomic T+W publication must not pretend
its co-published sibling was still absent or beyond the cut. That relation is
part of the finite component check, not another recursive descent into its
sibling. For example, the pair `(T2,W1)` cannot be accepted as a post-publication
cut of the same atomic component that publishes `(T2,W2)`.

[U] The six arithmetic tests do not execute this entire native co-publication
component, missing/duplicate publisher sets or the mixed-cut negative. Complete
source/test literals must add those cases and establish context coherence; the
ranking inequality alone cannot make independently valid but mismatched T/W
rows into a valid historical cut.

## 4. Integrating Action order without inventing a global sequence

[V] The existing B3 contributor validator requires a preceding ACTOR attempt's
complete positive interval to finish no later than the output's first sequence.
For one exact mutation, a positive interval `[first,next)` with
`next <= output.first` implies `first < output.first`. This provides a separate
same-mutation ordering fact, not a global order over different mutation IDs.

[A] Keep a complete Action/first-plan/all-attempt component local while validating
its closed kind and owner matrix. Within one valid attempt, PLAN_LOCAL references
and entry ordinals refer to the already enumerated plan; do not treat them as
new arbitrary Action roots. External committed references require their exact
earlier-visible proof context. Prior same-mutation Actions require their own
complete earlier intervals. Malformed duplicate/mixed-owner observations remain
explicit stored witnesses, not edges silently assumed to be ordered.

[A] A prospective composite rank may distinguish a proof/base descent from a
same-mutation sequence descent, with a fixed phase ordering for local component
work. The full declarations must prove every transition against the actual
caller/recipient relation, including callbacks prohibited by #71. Do not claim
that `T+W` alone orders Action/Request/lifecycle work: it does not.

### Navigation needs component anchoring, not first-owner bounds

[V] The abstract retry case keeps Transcript version `3` while Workspace moves
from `1` to `2`. The later owner's base rank is larger than the first owner's.
Using the first owner as the immutable bound for every later retained attempt
would reject that base pattern. This model case is not evidence that the future
cross-owner retry writer exists or that every physical retry graph is valid.

[A] For a committed historical navigation Action, its exact publishing component
and complete retained Request/attempt graph must supply the context. For an
unpublished operation-root Request, determine its complete binding/owner context
before assigning a historical descent bound; never select the last Action
attempt as a substitute for all Request bindings. The existing source-star
diagnostic already proves a later binding can exist before its Action attempt.

[U] The exact unpublished/retry component anchoring and all corrupt-history
branches remain unproved. This candidate does not authorize an unchecked MAX,
using an arbitrary latest owner as authority, increasing a contextual bound on
demand, or taking malformed retained bytes as a validated upper bound.

## 5. Observation and failure cut

[A] The following ordered responsibility is required if this candidate is
adopted in the full material proposal:

1. Authenticate the fixed source/recipient/operation/phase/F04 relation before
   obtaining its permitted minimum. Provider/root stay unable to inspect it.
2. Observe the original source, exact scoped proof and exact publisher base
   independently with native storage classes and cardinalities preserved.
3. Retain missing/malformed/wrong-key/co-publication/rank observations. The
   discovery step may schedule only a justified downward dependency; it issues
   no current/foreign/corrupt/durable verdict and never erases the source.
4. Required native/protocol failures preserve the exact operational primary
   and produce no class. A complete observed contradiction is not a catch-all
   read failure; the assigned later semantic owner must adjudicate it.
5. Continue all independently required root/owner work in the fixed order.
   A bad edge does not authorize silently discarding another operation root,
   skipping a required read or manufacturing a successful evidence slot.
6. After complete owner semantics, use only the authenticated minimum PSE/R
   facts and the accepted final join. Preserve shared invalidation, conditional
   one-shot rollback and close; no retry, second opener or read-session COMMIT.

[U] This is a proposed scheduling cut, not selected code. Its precise malformed-
edge stopping rule and early-error precedence need the complete literal proof;
a rank guard cannot be smuggled in as an extra early semantic classifier.

[A] A cached success under one context cannot be reused as success under another.
For instance, T1's publisher base `(0,5)` is below `(1,5)` but violates `(1,4)`.
The proof ID is the same. If future source uses owner-private observation reuse
in the admitted snapshot, every source relation and contextual bound must still
be checked independently. No global all-store ACTIVE success cache or context-
free semantic memoization follows from this proposal.

## 6. Minimum ownership integration and remaining whole-program obligations

[A] B3 keeps exact proof/member/candidate SQL and stored publication content.
B2 keeps mutation SQL and base observations. The proposed K03/K07 crossings
need only the exact source-bound S/M and T/W base/pointer facts their receiving
predicate requires; no whole mutation, lease verifier, body or driver escapes.
They remain unselected A/B peer cuts outside #71's AST/CFG-only locator grant.
R receives only the correlations necessary for its accepted join under #69.

[A] Use this proof for PA08/PA09/PA12's historical proof portion, not as a global
solver. The composed program still must close:

- all eleven operation-root and foreign/reverse selections;
- complete Action and navigation component anchoring, contributor/body-history
  visibility and exact malformed-source stops;
- A binding/member, B1 route/lifecycle/recovery/Fleet and their independent
  generations/epochs/Session parents;
- AST/CFG exact-C and nonzero asset dependencies and conditional PM activation;
- PSE residual/referral and R's complete final correlation vector;
- fixed source/import/recipient identities, failure order and F16/F18 accounting.

[V] A well-founded proof for one relation is not permission to install a generic
graph resolver or repeatedly scan owner sets until no new key appears. #71's
prohibition remains. Whether the complete fixed typed program fits that scope
must be demonstrated in the full F01–F18 recommendation; any necessary material
change is explicit and requires Boss, not a renamed hidden mechanism.

## 7. Executed checks and adversarial disposition

| Attack | Result and limit |
|---|---|
| Own-axis-only circular history | [V] Both directions fail the other-axis bound in the abstract model. Not a database corruption test. |
| Both axes must strictly decrease / use maximum | [V] Equal other-axis positive and unchanged-maximum counterexample pass the proper sum rule. |
| Number overflow | [V] Bigint maximum-pair sum is exact; Number, negative and out-of-range inputs reject. Not a native decoder test. |
| Co-published sibling recursion | [V] Both same-publisher outputs descend to their pre-publication base. [U] Full native component and mixed-cut negatives remain. |
| First navigation owner as universal bound | [V] Abstract later-W retry violates that shortcut. [U] Actual component anchoring still needs proof. |
| Sequence ordering across unrelated owners | [V] Same-mutation interval inequality is checked; equal sequence numbers in different owners do not form one order. |

[V] Reproduction:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node --test --test-reporter=spec docs/research/.stage-05-proof-descent-model-20260920.test.mjs
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node docs/research/.stage-05-b3-parent-obligation-audit-20260920.mjs --check
git diff --check
```

[A] Next integrate the proven conditional pair-descent lemma with the still-
required Action/navigation component ordering and A/B1 boundaries in the full
finite source/recipient/import/failure proposal. Do not rerun the bounded model
as a substitute for those proofs or label the six research records as Stage5
RED/GREEN, dual-driver, aggregate, typecheck, review or completion evidence.
