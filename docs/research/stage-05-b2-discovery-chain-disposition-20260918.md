# Stage5 fixed B2-local dependency discovery — literal preparation

## Status and exact evidence

[V] Decision #71 remains accepted and the original goal remains ACTIVE. This
adds fixed query bytes and measured finite source paths to the full Stage5
package. It is not a production role, recipient ABI, reviewed postimage or
permission to implement a partial classifier. Provider/root remain unreadable.

[V] Literal input `.stage-05-b2-discovery-literals-20260918.mjs`, SHA-256
`241064fb9c2dcd8c37ef69341436740130ebbca07fa2da0c95b33134927c8f1c`,
contains 18 complete SELECTs, explicit bind order and native projection fields.
Test source `.stage-05-b2-discovery-chain-20260918.test.ts`, SHA-256
`708af35f5f2f88c79682b474beb5c6386b5efb5db9234f557f8535661f80107a`,
executes 14/14 targeted checks on both graph drivers. The same run retains
10/10 adjacent nonzero A checks and 2/2 prior B2-only dependency-gap checks:
26/26, zero fail/cancelled/skipped/todo. Exact commands/output/input pins and
limits: `stage-05-b2-discovery-chain-20260918.json`. This r1 evidence is retained
unchanged; its inverse navigation coverage was incomplete.

[V] Current r2 adds two fixed inverse SELECTs in
`.stage-05-b2-navigation-closure-literals-20260918.mjs`, SHA-256
`38429e1c591aa50d06f0dddd8feb8f297571fc2886764c56e2a0d53849ea6a51`.
Revised test `.stage-05-b2-discovery-chain-20260918-r2.test.ts`, SHA-256
`027cb1888f463324ad0c8f38d1881dd022099f3fa5292d8865801c028c38951f`,
exercises all 20 SELECTs and the inverse paths: 14 targeted plus 12 adjacent
checks, 26/26, zero fail/cancelled/skipped/todo. Exact receipt:
`stage-05-b2-discovery-chain-20260918-r2.json`, SHA-256
`706faf80c06f8ea8f39b5a1633cc0e9b48335fa01b18ba56df5a223752231e0d`.
Both r1 input files and its receipt remain byte-identical.

## Source owner and minimum private observations

[V] The source keys and parent directions are read from these frozen tables:

| Source | Direct common seed positions | Private locator projection needed for the next step |
|---|---|---|
| `mutations` | `actor_assertion_id`, `trace_id` | org/Agent/Session/turn logical key; never storage rowid |
| `platform_actor_assertion_consumptions` | `assertion_id` | assertion, scope, consumer discriminant and its mutation or four-part event source |
| `platform_interaction_events` | `origin_actor_assertion_id`, `origin_trace_id` | seven-part scoped event key and accepted owner mutation |
| `platform_tree_navigation_requests` | `origin_actor_assertion_id`, `origin_trace_id` | scoped navigation Request key |
| `platform_tree_navigation_attempt_bindings` | `actor_assertion_id`, `origin_trace_id` | scoped Request key, attempt ordinal and Admin mutation |

[V] Every family has separate fixed assertion/trace, Agent and Session SELECTs
(consumption has only its actual assertion position). The additional three
SELECTs are `eventByKey`, `attemptsByRequest`, and `mutationPurposeByKey`.
R2 adds `requestByKey` and `attemptsByMutation`, each with all four scope/key
coordinates, to recover the original Request from a later attempt or mutation.
The latter retains kind/purpose without filtering an invalid arm out of view.
Every query executes against the complete real schema; all 20 have real-row
positive use in the targeted run. Agent/Session extras also retain other-Session
negative controls. These are source-local observations, not cross-owner exports.

[A] Final source keeps these reads/decoders/private provenance with B2. AST/CFG
may receive only #71's authenticated necessary C/asset locators, not these event
keys, request rows, mutation purpose, actor payloads or generic query entrypoints.
Do not copy the research test's `native` helper into provider/root or treat its
metadata-driven test access as a selected production API. Exact reader/factory/
F04 declarations and atomic F18 ownership remain required.

## Finite program for the printed B2-local paths

[A] The following is the explicit full-packet input program, not a generic graph
engine or final eleven-route classifier. Source observations stay separate from
dependent parent reads, preserving an observable missing required parent.

1. Run the five fixed common queries: `mutationSeed(assertion,trace)`,
   `consumptionSeed(assertion)`, `eventSeed(assertion,trace)`,
   `requestSeed(assertion,trace)`, `attemptSeed(assertion,trace)`.
2. Add the five fixed Agent queries for route 01; add the five fixed Session
   queries for route 0b. Do not add an organization filter from the caller.
3. For each selected consumption retain its discriminant and exact source:
   MUTATION identifies its scoped mutation; STEERING_EVENT uses the complete
   seven-coordinate `eventByKey`, then that event's accepted owner mutation.
   Unknown or partial arms remain failed/malformed observations, never empty
   successful discovery. Do not apply the MUTATION branch to steering.
4. For each selected event retain its source row and scoped accepted mutation.
   For each selected mutation use `attemptsByMutation` to retain any navigation
   binding. For each selected attempt use `requestByKey`, independently retaining
   a missing-parent observation. Merge these Request keys with directly selected
   Requests, then run `attemptsByRequest` for ALL retained ordinals. Each attempt
   identifies its scoped Admin mutation. A direct later-attempt seed therefore
   retains its original Request and sibling attempts even when the Request's
   assertion/trace does not match the seed. Preserve source relations on merge.
5. Read the selected mutation independently, including `mutationPurposeByKey`
   and the existing `mutations__config_version` exact-C literal. For the selected
   ordinary CONFIG_RELOAD/ROUTE_REPLACE arm, retain the separate ordinary target
   relation and its purpose/NULL rules; never substitute current C for target C.
6. Each exact C feeds CFG-owned reference selection, which retains all Tool and
   Skill siblings before AST/CFG semantics. B2 keeps each originating relation;
   repeated content identity does not erase distinct event/attempt/Session proof.

[V] Printed paths include consumption → exact event → mutation → C → reference
siblings, and selected mutation → navigation binding → exact Request → all
attempts → mutations → C → siblings. The frozen navigation schema's
`UNIQUE (org_id, agent_id, session_id, admin_mutation_id)` permits at most one
Request binding per scoped mutation; the Request FK keeps all enumerated
attempts under that Request. Thus enumerating those siblings cannot introduce
another Request via the same mutation in a structurally valid store. This is a
bounded navigation argument, not totality for other imported owners or corrupt
stores. Missing/invalid relations remain observations for the final policy.
There is no recursion/fixed-point loop, JOIN to a parent, LIMIT, rowid locator,
singleton foreign-graph cap or semantic class in these 20 SELECTs.

| Route scope | Status of this B2-local program |
|---|---|
| All 01–0b | [V] Accepted common assertion/trace obligation; printed direct/consumer paths are exercised, not eleven instantiated R classifiers |
| 01 | [V] Explicit Agent lookup for all five source families; full cross-owner closure remains separate |
| 0b | [V] Explicit Session lookup for all five source families; full B1/PSE/current Session closure remains separate |
| 07 | [U] Additional conversation-domain/source-parent disposition remains required; arbitrary provider conversation text is not silently made Registry identity |
| 02/03/04/08/09/0a | [V] No additional random target domain; route-specific prestate is not waived by this local program |
| 05/06 | [V] Typed asset reverse duties remain AST/CFG/A work; this program does not resolve those by reading peer SQL |

## What the executed paths establish

[V] Two different Session Admin roots share the attempted trace while R common
operation and direct C seed selectors return zero. `mutationSeed` returns both
logical keys. Each retains current C v2 and distinct target C v1. This is physical
carrier selection, not authority to activate the older target or a completed
foreign-graph verdict. No current-request scope is needed to find both rows.

[V] A second actor's steering assertion/trace has zero direct mutation matches.
Both its event path and its consumption-to-event path reach the first actor's
Turn and its nonempty C containing Tool and Skill. Each of the seven event-key
coordinates independently excludes a wrong key without removing the source
consumption observation. A mutation-only seed scan misses this measured path.

[V] A navigation Request retains two attempts with different assertion/trace
pairs and different Admin mutations. The initial Request seed directly matches
only attempt 1; `attemptsByRequest` returns ordinals 1 and 2 and both mutations'
nonzero C siblings. A later-attempt seed has no Request-origin match but still
matches its own attempt. Every Request key coordinate is required. Selecting
only the first or directly seed-matching attempt loses retained dependencies.
R2 also measures later attempt → original Request → both attempts and later
mutation → binding → original Request. Wrong coordinates in each inverse key
produce no match. R1 alone did not establish these reverse edges.

[V] Initial navigation setup used ABORTED_CRASH, which is a Turn transition,
for an Admin mutation. Both drivers rejected it with `mutation status transition
is not legal`; the test now uses the existing Admin ABORTED transition. No guard
changed and this setup failure is not formal intended RED.

## Remaining whole-package work and adversarial limits

[U] This does not prove B2 semantic completeness, every malformed/orphan arm,
imported B1/B3/A dependency closure, route07 conversation interpretation, missing
read/cleanup schedules, authenticated recipient non-escape or F15/F16/F18. The
next step is to join the remaining named source-owner dependency paths into the
finite full-route program and freeze complete source/test postimages. Do not
repeat the 20-query preparation count instead of doing that work.

[V] Nonzero setup still uses Node AST/CFG writers and inherited identity/handle/
bootstrap test doubles; the final B2 graph checks use both drivers. No mixed-
writer lock claim or full R canonical/authorization proof follows. The 26-test
run is bounded research evidence, not the formal Stage5 aggregate or review.

[V] Adversarial review addressed: direct-root-only omission; steering/owner
attribution conflation; first-attempt/inverse-navigation truncation; scope-key loss; and current-C/
target-C substitution. Missing imported dependencies and recipient authority
are explicitly open rather than hidden under these passing controls.

[V] All 345 runtime pins, branch/HEAD/index and 140-record runtime status remain
unchanged. No implementation, reset, clean, staging, commit, external review,
second opener, compatibility path or later-stage behavior was introduced.
