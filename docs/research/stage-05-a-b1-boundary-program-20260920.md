# Stage5 A/member/Session boundary in the composed dependency proposal

## Authority and verified inputs

[V] Source-only receipt `stage-05-a-b1-boundary-audit-20260920.json`, SHA-256
`0b3d68f5a64092b607931b1f0354bdd95061a62a37134c657bb3dab50acc27ff`,
captures five functions, four table/trigger literals, two normative blocks and
two locator projections. Its recursive preservation check verifies all 345
frozen runtime files and branch/HEAD/index/runtime-status pins. No native test,
new production reader, formal RED/GREEN or external review ran in this audit.

[V] Decisions #69–#71 grant their named minimum evidence/locator recipients,
not new A/B peer access. K01 (B1 to A) and K06 (A to B1) remain recommendations
for the complete material packet. No Decision #72 is inferred. The invariant
is control-plane-owned, exact Agent/Session/configuration attribution; a
parent observation must neither widen operation occupancy nor grant authority.

## Three different questions, not one Session lookup

| Question | Required facts | What cannot answer it |
|---|---|---|
| Binding content correspondence | [V] A v4 canonical envelope/payload, digests and complete ordered member projection must agree in both directions. | [V] One member count, one representation or a matching aggregate digest. |
| Product identity and birth attribution | [V] The exact Session row has Agent, immutable birth C, actor, assertion and Web-binding parents. The Session birth and Web-binding guards additionally correlate operation/audit/trace/actor/C. | [V] `sessionByKey` returns only `(org_id,agent_id,session_id)`; existence is not this proof. |
| Current execution or current publication eligibility | [V] Current Agent C/status, Session status and the applicable PSE/route/proof/owner conditions are separate predicates. | [V] Either canonical binding equality or successful historical birth attribution alone. |

[V] Inspected sources: `deployment-binding-v4-authority.ts:70,87,168`,
`deployment-binding-authority-v4-schema.ts:5`,
`platform/registry-admin-policy-v12-schema.ts:566,2374,2542`, and
`platform/session-genesis-v12.ts:268`. Exact source fragments and hashes are
in the receipt; these line references describe the captured frozen generation.

[V] The Registry Session table's five direct FK targets are Agent, configuration,
actor identity, actor assertion and Web Session binding. There is no direct
Session-to-route-history FK. The member's three direct targets are binding,
Session and configuration. This is physical source evidence only: it does not
waive cross-guards, complete-parent requirements or PSE semantics.

## Reuse exclusions now fixed by evidence

1. [R] Do not call the public v4 `readCompleteBinding` inside the joint snapshot.
   It opens BEGIN and commits its own read transaction. Its private `readStored`
   validates canonical bytes/projection, not Registry product facts. Stage5's
   owner-local read body must use the already admitted connection and preserve
   the classifier's error/cleanup contract; a wrapper around the old port is
   not a solution. Reuse of pure codecs is a separate, narrower possibility.
2. [R] Do not reuse `validateCompleteGraph` unchanged for a progressed Session.
   The genesis function requires NEW PSE, T0/W0, row_version 0, next_generation 1,
   IDLE lazy scope and allocator generation 1. Those birth values are deliberate
   writer-time checks, not required values of immutable birth evidence after
   execution. Requiring them again would reject a legitimately progressed
   Session. This finding does not authorize ignoring the current PSE graph.
3. [R] Do not borrow the older `deployment-binding-authority-v12.ts` product
   reader as a v4 adapter. Its historical document-v3 contract is not the
   current canonical-v4 content contract. No compatibility reader is selected.
4. [V] Decision #61 explicitly retains the v4 public port's current sealed-C
   revalidation and publication-trigger gaps until separately completed
   predecessor correction before Stage6 publisher credit. This audit does not
   fix them or waive them. Full Stage5 A semantics must identify which required
   predicates its new owner-local body actually implements, while keeping the
   existing public writer/port correction responsibility visible. Do not mark
   that predecessor gate closed merely because a classifier gains a read.

## Proposed bounded responsibility program

[A] AB00–AB07 are the proposed responsibility and edge-reason split for the
complete F15/F16/F18 packet. They are not an accepted recipient ABI, executable
all-owner traversal or proof of a fixed global pass count.

| Step | Fixed work and retained edge reason | Boundary |
|---|---|---|
| AB00 independent operation roots | Preserve all existing direct/reverse/serialized source hits. Record the exact source position, not only S or binding ID. | A newly found parent is not an additional operation/assertion/trace root. Directly selected rows remain roots even if also reached as parents. |
| AB01 exact B1 binding parent | A route/batch/member reference retains its binding triple and ordinal. Missing parent and a parent under a wrong triple remain observable separately. | K01 is the proposed minimum locator crossing; B1 SQL and route predicates stay B1-owned. No broad lookup by Session. |
| AB02 complete A content | A selects normalized members, payload and envelope occupants independently, then validates complete correspondence using its private semantic observations. | All mismatched occupants remain visible until their owning predicates run; canonical authority is not permission to omit a corrupt projection's selection. |
| AB03 member product obligations | For each independently selected member S, retain exact product Session identity, birth-attribution obligation and exact member C/assets. | K06 does not expose the full Session or authorize PSE/history scanning by A. Complete private fields exceed the locator's three keys. |
| AB04 immutable birth component | Preserve Session, Web binding, birth operation/assertion/audit/actor and exact birth C as a correlated retained component. Validate each independently observed position and the complete component relation. | A corrupt or missing component is not silently replaced by genesis defaults, current Agent C, a current actor assertion or a JOIN that drops the bad arm. |
| AB05 distinct configuration obligations | Preserve member C, Session birth C and any required current Agent C as separate exact requirements, with source owner and reason. | A Session created under C1 may be named by a later binding under C2. Do not substitute one for another or call their difference alone corruption. Current-publication eligibility is checked separately. |
| AB06 explicit mutable obligations | If a selected predicate requires PSE, route, proof, allocator or lifecycle facts, print its exact obligation and parent edges in the same full packet. | Neither S existence nor AB04 discharges it. Conversely, S is not by itself a mandate to enumerate every historical route, Action and mutation as fresh operation roots. |
| AB07 owner evidence closure | A, B1, CFG/AST, PSE and R retain their respective semantic predicates and fixed order. Minimum evidence retains any unchecked cross-owner relation until its owner validates it. | No provider/root decoded reader, early discovery verdict, success cache or duplicate full semantic pass. |

[A] AB04's Session/Web-binding/operation/assertion/audit mutual references are
a retained identity component, not chronological recursion. Its exact row set
must be closed and checked before treating the component as valid. This does
not prove every upstream Registry policy/revision dependency finite; those
remain part of their owning R predicates and the full program.

## The exact termination result and remaining fork

[V] A physical S parent edge alone does not select a route-history edge. The
source audit therefore refutes the argument “A contains S, so repeat all B1
operation discovery for S.” It does NOT establish the stronger claim that A/B1
needs no mutable Session evidence.

[A] The full proof must distinguish these cases explicitly:

- Immutable product-parent obligations terminate at their complete retained
  birth/configuration/attribution components, without turning parent keys into
  new operation roots.
- An independently required current PSE/route obligation remains exact and
  typed. If it points back to the same binding component, that back-edge is a
  relation to validate, not permission for repeated whole-Session rescans.
- If a necessary predicate reaches a different binding/component, the full
  program must show its exact source, read domain and termination rule. The
  T/W descent lemma cannot justify this edge: binding epochs, route generations
  and proof versions are distinct domains and no cross-domain monotonicity has
  been established here.

[U] Thus AB00–AB07 narrows the unresolved all-owner selection proof; it does not
close it by deleting inconvenient dependencies. A genuinely necessary typed
recursive component traversal or additional peer-recipient scope must be stated
as a material recommendation in the complete F01–F18 package. Neither a hidden
work queue nor a repeated “until stable” loop becomes allowed by renaming it.

## Required annex negatives and failure disposition

[A] The source/test annex must include complete-parent positives for a progressed
Session and distinct birth/member/current C, then separate faults for missing
Session, wrong Agent scope, wrong birth assertion/audit/Web binding, mismatched
member/payload/envelope, missing exact C and stale publication eligibility.
Each fault must identify whether it is a stored-state relation or an operational
read/protocol failure; these cases are not executed by this source audit.

[A] Include a parent-only Session with unrelated valid history and an independently
selected corrupt history position. The former must not create false operation
occupancy; the latter must not disappear merely because a parent was seen before.
This pair guards both over-expansion and under-validation. Include required
mutable-parent relations explicitly, rather than using this pair to waive them.

[V] No-evidence/UNKNOWN and exact primary/cleanup ordering remain unchanged.
In particular, the old v4 port's generic UNAVAILABLE wrapper is not the Stage5
classifier's malformed-stored-state versus execution-failure boundary. A failed
read cannot produce either a clean absence or a durable foreign-graph verdict.

## Integration and verification

[A] Incorporate AB00–AB07 alongside PA00–PA14, NS00–NS05 and the conditional
T/W rank in one full source/recipient/import/failure program. The next work is
the concrete composed program and remaining F01–F18 declarations, not another
physical census, another birth-only fixture or another piecemeal scope question.
The current proposal remains preparatory; full literal annex and its one native
Opus review still precede implementation.

[V] Reproduction of this source-only receipt:

```sh
/Users/simon/.npm/_npx/6df8ce73668884d8/node_modules/node/bin/node docs/research/.stage-05-a-b1-boundary-audit-20260920.mjs --check
git diff --check
```

[V] Adversarial review addressed four likely mistakes: confusing parent lookup
with operation discovery; reusing genesis-time mutable values; mistaking v4
canonical equality for current-C authority; and invoking a transaction-owning
port inside the admitted snapshot. The all-owner termination and material ABI
remain unproved rather than being hidden behind those local source results.
