# Stage5 non-FK source disposition — generated and embedded identity positions

## Boundary and measured progress

[V] Same goal remains ACTIVE; Stage4 complete, Stage5 preparation only. Decision
#68 and the single-applicable-Opus rule are unchanged. This continuation consumes
the frozen 345-file runtime generation without changing its sources, tests,
packages, index or earlier evidence. No new material mechanism is selected.

[V] Source extraction now retains all 1,908 exact column declaration literals,
976 table-level constraints and 87 generated expressions from the 86 owner
tables. Its quote/comment/parenthesis-aware extraction is checked against every
column in the two-driver census. Table-constraint token references are lexical,
not SQL name resolution or semantic authority. Evidence:
`stage-05-column-ddl-extract-20260917.json`, SHA-256
`43c47f712957612d31e03850dde32ab4d49f68660804dc95507fa229df6b7bb2`.

[V] All 66 disconnected candidates now retain their exact declarations rather
than only names. Three have proved conditional Session projection identity;
16 have an explicit expected Registry prefix in their column CHECK; 47 require
other source/domain context. Neither prefix grammar nor generated identity closes
the complete stored-graph predicate. The original 66/63 worklists remain
historical reproducible inputs, not silently overwritten evidence.

## 1. Three conditional Session projections

| Position | Exact non-null condition | Identity source |
|---|---|---|
| `platform_session_execution.ownerless_restoring_session_id` | `lifecycle_state='RESTORING'`, both owners NULL, `admission_state='OPEN'` | same-row `session_id` |
| `platform_session_lazy_startups.required_ownerless_restoring_session_id` | `state='RECOVERY_REQUIRED'` | same-row `session_id` |
| `platform_session_route_startups.live_session_id` | `state IN ('INTENDED','RECOVERING')` | same-row `session_id` |

[V] Source CASE bodies return only the indicated Session ID or NULL, never an
independently minted identity. Both pinned SQLite drivers agree on 148 component
combinations each (296 total), including every declared state, both Session
values and each PSE owner/admission combination. Each driver additionally
detects six wrong-source/lost-condition diagnostic mutants. Evidence:
`stage-05-session-projection-probe-20260917.json`, SHA-256
`48f973d9eee327a524d47dab48fc8df504325b5ea7190d55be5a1bde0df9a23b`.

[V] These are pure SELECT evaluations: zero schema objects, no fabricated parent,
no production transaction/lifecycle implementation. Component combinations need
not be legal complete stored rows. WARM appearing in an inherited CHECK does not
enable WARM behavior. Diagnostic mutants are not formal Stage5 intended RED.

[A] Carry these three positions as conditional projections in the complete
manifest; do not add new random domains or independent positive observations.
Their source state, native representation and exact parent/owner correlations
remain mandatory. The other 84 generated expressions are not waived or silently
assigned the same rule. No compatibility alias or runtime source was added.

## 2. Explicit prefix evidence for sixteen disconnected columns

[V] The following exact declarations contain their expected accepted random-ID
prefix and length/character checks; that is stronger than a name hint but weaker
than a complete semantic/current/foreign classification:

| Source table | Columns and grammar domain |
|---|---|
| `platform_actor_assertions` | `write_operation_id` → `rwo_`; `agent_id` → `agt_`; `session_id` → `ses_`; `trace_id` → `trc_` |
| `platform_actor_identities` | `created_trace_id`, `revoked_trace_id` → `trc_` |
| `platform_agent_asset_versions` | `created_trace_id` → `trc_` |
| `platform_agent_config_versions` | `created_trace_id` → `trc_` |
| `platform_org_admin_action_grant_revisions` | `change_trace_id` → `trc_` |
| `web_application_installations` | `created_trace_id` → `trc_` |
| `web_auth_sessions` | `created_trace_id`, `revoked_trace_id` → `trc_` |
| `web_registry_request_key_profiles` | `created_trace_id` → `trc_` |
| `web_registry_write_operations` | `agent_id` → `agt_`; `session_id` → `ses_`; `conversation_id` → `cnv_` |

[A] Nullable branch legality, retained actor-fact/consumable partition, complete
operation/fact/audit correlations, target prestate and foreign graph closure are
still separate predicates. SQL prefix/character checks do not prove the pure
encoder's canonical base64url tail or private handle authority. Do not classify
clean absence or collision merely because all sixteen have a known prefix.

[U] The remaining 47 include bounded trace attribution, copied/prestate fields,
source-conversation tuples, asset-kind-dependent IDs, Fleet's nullable assertion
and the B3 effect-audit namespace question. Bounded free text is not evidence
that a Registry trace can be excluded; identical bytes are not evidence that two
semantically distinct audit namespaces must be merged. The prior real-parent
92/92 overlap diagnostic remains evidence of admitted bytes, not a new policy.

## 3. A-local embedded identity positions

[V] `deployment-binding-v4.ts` was read fully, including strict typed member/
asset validation, canonical payload/envelope creation and reparse. Its existing
reader in `deployment-binding-v4-authority.ts:43–115` binds retained payload,
envelope and the complete ordered member/asset projection. The following paths
are source-backed positions, not generic BLOB substring matches:

| Physical bytes | Typed path | Identity meaning |
|---|---|---|
| `fleet_deployment_bindings.canonical_payload_bytes` | `product_members[*].agent_id` | Agent member identity |
| same | `product_members[*].session_id` | Session member identity |
| same | `product_members[*].assets[*].asset_version_id` | Tool/Skill version, with exact `asset_kind` and ordinal |
| `fleet_deployment_bindings.canonical_envelope_bytes` | canonical `payload_base64` → decoded canonical payload → those paths | redundant encoding of the same facts, not new identities |
| `fleet_deployment_binding_members.assets_canonical_bytes` | `[*].asset_version_id` with kind/ordinal | exact corresponding member-assets projection |

[V] The existing codec passes seven diagnostic checks: Agent/Session round-trip,
typed Tool/Skill order, raw-envelope false negative, ordinary-image-text false
positive, kind/prefix mismatch rejection, ordinal mismatch rejection and changed
embedded-ID/envelope inconsistency rejection. Evidence:
`stage-05-binding-embedded-id-probe-20260917.json`, SHA-256
`3064f90fa4e6a928b24b1db99b089b956646540e66ea6718eb3bd9c340d668f3`.

[R] UTF-8 substring search over stored bytes is neither complete nor sound:
the actual Tool ID exists only inside base64 in the envelope, while a decoy Skill
ID can occur in `configured_image_reference` without being any asset reference.
The selected typed decoder distinguishes both. [U] This pure codec test does not
execute the stored-row reader or prove database corruption/real-parent closure.

[A] A owns this decoding and correspondence proof. The complete joint-session
postimage must use its fixed, session-bound statements and opaque contribution;
do not make R/provider decode A's bytes or return public rows/IDs. The current
publication port is not automatically an authorized Stage5 factory: its lifecycle,
transactions, reader semantics and private construction require their complete
F18/owner-contract disposition. No second opener or writer is added here.

## 4. Remaining work and adversarial limits

[A] Next inspect the 47 context-dependent candidates, and match the sixteen
grammar-proved coordinates to complete owner predicates. Carry the three Session
projections and A's embedded paths into the complete route/owner/position ledger.
Continue all other non-table/serialized positions; never turn this source pass
into a claim that all 1,823 manifest slots or 1,908 columns are semantically closed.

[A] F15 arity/evidence, F07/F08 admission/acquisition, full C3/API/provider
postimages, atomic F18/import/source vector and private/shared proofs remain the
complete packet. Preserve one applicable review, material choices, literal freeze
and intended RED before fresh-only implementation; no Stage6/8/9 work.

- [V] Prefix grammar, generated identity, typed embedded paths and full stored
  semantics have distinct evidence statuses; no count adds them as formal tests.
- [V] All three projection cases keep their exact condition and NULL branch.
- [V] Envelope and member projection describe the same facts without duplicate
  owner authority; decoder negatives catch plausible byte-search shortcuts.
- [U] No new classifier, owner role, literal packet or Stage5 completion exists.
  Same goal stays ACTIVE; there is no new blocking condition.
