# Stage5 provider and retained-fact context disposition

## Authority and scope

[V] Decision #68 remains accepted; the original goal is ACTIVE. This is continued
Stage5 preparation, not another D0 review, a new material selection, implementation
or completion. Stage4's frozen runtime generation remains the input. Historical
D0/Stage0 evidence loss and the original review qualifications remain unchanged.

[V] The reproducible context ledger contains all 47 previously unclassified
non-generated, non-prefix candidates, exactly once:
`stage-05-context-position-ledger-20260917.json`, SHA-256
`f09cbaf07334ee89aabcd32cd64c248bf3afd6a9de5ea0d174e26d6acddf6bc1`.
Each row retains its exact declaration, physical source/hash, manifest slot and
table SQL hash. It separates four provider components, six source-backed Registry
contexts, 35 trace coordinates and two specifically held questions. This is not
a claim that the last 37 lack all evidence, or that the first ten have complete
classifier coverage. No count denotes a formal Stage5 gate.

## 1. Provider conversation is not Registry conversation

[V] `docs/specs/route-turn-authority.md:6589–6640` defines the indivisible event
source tuple as provider application, installation, conversation and event, with
original spelling, bounded well-formed UTF-8, no NUL and no normalization.
The tuple is Session-scoped. Provider verification and current application
authorization must precede routing; neither the provider label nor this test
grants authority. The Registry `cnv_` identity is a different direct domain.

| Physical position | Current stored role |
|---|---|
| `mutations.ingress_source_conversation_id` | accepted ingress source on mutation |
| `platform_interaction_events.source_conversation_id` | retained ingress/steering event source |
| `platform_actor_assertion_consumptions.consumer_source_conversation_id` | exact steering-consumption source |
| `platform_transcript_actions.source_conversation_id` | retained Action source |

[V] A research copy of the frozen complete-real-parent B3 test changes only the
provider-source tuple to `provider-application`, `provider-installation` and
`provider-conversation-42`. Actual Registry assertion/conversation authorization
and Web Session binding remain unchanged. The new provider conversation has no
row in `web_conversations` and no `web_session_bindings` row. Ingress mutation,
event, committed Action and steering consumption retain the provider value;
foreign-key checks are empty. Original nested negative controls still execute.

[V] Both pinned drivers pass **94/94**, zero failed/skipped/todo, exit 0. Evidence:
`stage-05-provider-source-domain-probe-20260917.json`, SHA-256
`fd964ae2ed9aca24da4f18f4e4338282a8d31f8ff0524e5f13918dd4ad40a952`.
This is the original 90 test records plus four added records, not 94 new checks.
The sibling dot-prefixed generator and generated diagnostic retain exact inputs,
replacements, commands, complete TAP output and 345-file preservation evidence.

[R] Tests that happen to reuse a Registry conversation string as a provider
label cannot prove the namespaces are identical. [A] Exclude these four fields
from *direct* Registry CONVERSATION identity enumeration, but retain their exact
source tuple, Session/Agent parents, mutation/event/Action/consumption joins and
mandatory B2/B3 route-07 reverse/foreign graph work. The source tuple is not a
new Registry ID, optional branch or provider-inspectable contribution.

[U] This is not production provider authentication, OIDC, real ingress, cross-
Session deduplication, a classifier implementation or intended RED/GREEN.

## 2. Six Registry contexts require complete branch predicates

[V] Frozen source supplies the following relationships, including fields whose
inline column declaration alone does not carry the expected ID prefix:

| Position | Relationship and evidence |
|---|---|
| `platform_actor_audit_events.conversation_id` | Registry target compared with policy fact (`registry-admin-policy-v12-conversation-policy-sqlite.ts:1923`) and Session operation (`registry-admin-policy-v12-session-create-sqlite.ts:795`); never substitute provider source |
| `platform_actor_audit_events.agent_id` | action-specific Agent target, e.g. stored asset/configuration audit (`registry-admin-policy-v12-stored-fact-integrity-sqlite.ts:1564`) |
| `platform_actor_audit_events.session_id` | SESSION_CREATED operation target (`registry-admin-policy-v12-session-create-sqlite.ts:797`); other audit arms require NULL |
| `platform_actor_audit_events.asset_version_id` | ASSET_PUBLISHED typed asset fact/operation/audit relationship (`registry-admin-policy-v12-stored-fact-integrity-sqlite.ts:1527–1575`) |
| `web_registry_write_operations.asset_version_id` | ASSET operation equals typed fact, including `asset_kind` and digest (`registry-admin-policy-v12-stored-fact-integrity-sqlite.ts:1014–1047`) |
| `web_registry_write_operations.expected_agent_creator_assertion_id` | CONFIGURATION prestate equals retained Agent birth assertion (`registry-admin-policy-v12-stored-fact-integrity-sqlite.ts:1719–1731`), not this configuration operation's assertion |

[A] Include these contexts in their existing owner's semantic work. Preserve
the action/fact discriminant, exact NULL arms, organization/Agent scope, asset
kind and historical/current distinction. Tool and Skill sharing a physical
column is not a merged random domain. A retained creator assertion or trace is
not evidence of the current operation's fresh assertion or trace.

[U] These source relationships do not prove the full eleven-route current,
foreign, corrupt, clean-absence and reverse predicates. The complete packet must
carry the exact owner SQL/decoders and per-branch corruption controls; existing
independent opener paths are still subject to #68 replacement, not reused as a
second classifier authority.

## 3. Explicitly retained questions, not silently chosen mechanisms

[V] `fleet_rotate_operation.actor_assertion_id` is shown as NULL in the target
spec (`route-turn-authority.md:3073`), whereas the frozen physical declaration
allows NULL or bounded nonempty text (`rotate-authority-schema-v12.ts:80–82`).
The existing fixture inserts NULL (`rotate-authority-schema-v12.test.ts:378–400`).
That fixture does not prove the non-NULL arm is unreachable or rejected.
[U] Reconcile the accepted semantic owner and physical preimage before selecting
an inclusion/rejection rule. This observation is not permission to add Registry
assertion authority to Fleet, change frozen DDL or implement Stage8/9 behavior.

[V] B3 effect audit accepts Registry-shaped audit bytes in the prior complete
real-parent 92/92 diagnostic. [U] The direct namespace decision remains held:
overlap neither proves domain identity nor permits dropping B3 reverse checks.
The complete F15 proposal must state its owner-backed inclusion or exclusion.

[V] All 35 remaining trace coordinates have exact physical coordinates in the
ledger. One already has a direct retained-prestate comparison:
`web_registry_write_operations.expected_agent_creator_trace_id` equals
`platform_agents.created_trace_id` in the configuration prestate, not the
configuration operation trace. [U] The complete trace manifest still needs each
birth/copy relationship, correlation root, NULL/state branch, random-domain
membership and current/foreign/corrupt/absence predicate. No trace is excluded
merely for lacking an FK or prefix constraint.

## 4. Next complete-plan work and adversarial limits

[A] Resolve the 35 trace contexts and two held namespace/target questions from
accepted owner contracts, then finish all non-table/generated/embedded positions.
Carry the sixteen prefix positions and three conditional Session projections
forward without losing their earlier qualifications. Do not claim that these
47 candidates exhaust the 1,908 physical columns or 1,823 manifest positions.

[A] Finish F15 referral totality and evidence recommendation, F07/F08 acquisition
and fault precedence, atomic F18, complete C3/API/provider/publication contribution
and consumer postimages. Present genuinely material choices as one coherent
complete proposal; do not request routine SHA or spelling choices. Required
literal freeze, the applicable single Opus review and intended RED precede
fresh-only implementation. No Stage6/8/9 work is pulled forward.

- [V] Different provider identities are exercised with real parents, not fake
  Registry rows or weakened authorization fixtures.
- [V] Direct namespace distinction does not remove mandatory graph closure.
- [V] Historical creator identities are distinguished from fresh operation IDs.
- [V] Fleet's target/preimage difference remains visible; no silent DDL fix.
- [U] No complete Stage5 packet, external review, implementation or completion
  is claimed. Keep the original goal ACTIVE.
