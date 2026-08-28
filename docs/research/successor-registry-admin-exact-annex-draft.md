# Successor Registry/Admin exact-annex draft

**Status:** `[U] RESEARCH-ONLY PARTIAL EXACT CANDIDATE — DO NOT IMPLEMENT.` Boss accepted the umbrella
semantic postimage at
`108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5`, but that acceptance authorizes
only literal-annex drafting and review. This file is not a living decision, a complete literal SQL postimage,
implementation or test authorization, a package change, a global-manifest input, an initializer/opener, or
product/Fable/Stage-04/O12 credit.

This draft freezes a complete recommended **candidate** where the accepted branch and first principles make
that safe, and marks every byte that still depends on a jointly owned physical interface or a Boss-unselected
owner as `CONDITIONAL` or `BLOCKED`. Candidate spellings are `[A]` until this file's eventual complete
postimage, all load-bearing pins, and an independent review are separately accepted by Boss. There is no
compatibility, migration, alias, fallback, historical Registry import, or repair branch.

## 1. Load-bearing pins and invalidation

Snapshot: 2026-08-14, intentionally dirty shared worktree.

| Input | SHA-256 | Authority in this draft |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process and evidence rules. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Normative product/trust boundary. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Latest living accepted mechanisms through Decision #54. |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | Closed negative branches. |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Live route, Session-genesis, C, publication, and reopen contract. |
| `docs/specs/lifecycle.md` | `a8d95b40e1200174450ef3f4372f2f447bd8d4abd412c00d73421767655e4f05` | Live Session lifecycle/status boundary. |
| `docs/specs/durable-store.md` | `04b96f761ae2c370dc1023edf90ab17babe7a4de13d35d978d9400fd77693450` | Live Transcript/Workspace durability parent. |
| `docs/specs/resume-taint-attribution.md` | `08e696cbf10920562a74cf489c60826e0a48cb8b6434081ba51924058c6fa205` | Live resume/taint/attribution boundary. |
| umbrella semantic packet | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | Accepted U1-U8/U12 semantic branch; draft-only authority. |
| umbrella acceptance receipt | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | Evidence that Boss replied `按推荐继续`; not living mechanism authority. |
| successor semantic packet | `e750e279e5807005adafb41b60a763cf943e777835184df90624d6c053c6ce76` | Detailed 17-table/B1-B9 topology. |
| #51-#53 operational packet | `d9aaded98ee709bd6fc085856541b4186c6e22507e42b4a871c41a511b7d329e` | Configuration/asset reader-writer-reopen dependency. |
| mutation/route sequencing packet | `fff3b43f965c72f7b101dd94fa898de551e6be619a873a26bba5bfe23f7e7c6c` | R/B1 and R/B2 joint-interface dependency. |
| shared-interface owner-gate exact draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | Frozen 15-group/71-slot research alignment evidence; no realized final digest or implementation authority. |
| current #51 schema owner | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | Imported current C local bytes; never copied here. |
| current #52 configuration codec | `d091a658ede0822d2685912572f3d042c424f9390cdca3c0f763942de187b017` | Imported canonical configuration-v2 bytes. |
| current #53 schema owner | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | Imported current asset local bytes; never copied here. |
| current #53 codec owner | `5bc76abac187115ea553b97d24f149606a53c4e65a3f1672ccba3cbb8a56c924` | Imported Tool/Skill-v2 bytes. |
| current #54 schema owner | `cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd` | Imported installation/Actor/auth-session parent bytes. |
| current #54 crypto owner | `3984206f62e14a4b9be47ecb697f99415dbf1ba181f652124cbe79010e1743da` | Distinct predecessor key schedule; never reused or extended. |
| current #54 replacement gate | `c1b60ff5b09d493f84aff3ac745b67b9c452e7488104bf0c903f3bbe7afb187b` | Pre-integration owner/source negative evidence, subject to U15 replacement. |

Every dependent byte is invalid if a pin changes. Drift requires a semantic diff, new pins, independent
review, and staged Boss reconfirmation. A passing test cannot repair a stale pin.

## 2. Authority boundary and conditional shared interfaces

The hard boundary remains `(org_id, agent_id)`. Administration, conversation membership A, and interaction
grant B are three separate authorization planes. The browser, sandbox, model, caller-selected ids, and a
service-principal spelling own none of them. Every write accepts current-request and authenticated-service
provenance before input parsing, entropy, time, SQL, or DML. Reads mint no assertion.

### 2.1 Pinned shared-interface candidate contract

The following names and inventory identities are pinned to the stable shared-interface/owner research
postimage above. They remain `CONDITIONAL` on exact owner sources, the realized final shared digest, independent
review, and Boss confirmation; this cross-pin supplies no implementation authority:

```text
R owner modules:
  skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts
  skeleton/runtime/src/platform/registry-admin-policy-v12.ts

conditional purpose-operation owner modules:
  skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts
  skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts

conditional purpose-operation-owned exports consumed here:
  RegistryPublishToolManifestInputV12
  RegistryPublishSkillVersionInputV12
  RegistryPublishAgentConfigurationInputV12
  RegistryAgentAssetReopenPortV12
  RegistryAgentConfigurationReopenPortV12

pinned shared exports consumed here:
  RegistryActorFactActionV12
  RegistryConsumableAssertionActionV12
  RegistryActorFactKindV12
  RegistryActorFactIntegrityPortV12
  RegistryStoredActorFactIntegrityPortV12
  RegistryStoredActorFactAggregateReopenPortV12
  RegistryVerifiedWriteHandleComparisonV12
  RegistryVerifiedWriteHandleAcceptorV12
  RegistryWriteHandleIssueRequestV12
  RegistryWriteHandleIssuerV12
  RegistryAuthenticatedRequestContextV12
  RegistryAuthenticatedRequestAcceptorV12
  RegistryAuthenticatedServiceContextV12
  RegistryAuthenticatedServiceAcceptorV12
  RegistrySessionGenesisRequestV12
  RegistrySessionGenesisRequestIssuerV12
  RegistrySessionGenesisRequestAcceptorV12
  RegistrySessionGenesisPortV12
  RegistrySessionGenesisResultV12
  RegistryAssetPublishResultV12
  RegistryConfigurationPublishResultV12
  RegistryAssetCommitOutcomeV12
  RegistryConfigurationCommitOutcomeV12
  RegistryStoredAssetPublicationFactV12
  RegistryStoredConfigurationPublicationFactV12
  RegistryPreparedWriteResultV12
  RegistryWriterErrorCodeV12
  RegistryWriterErrorV12

joint R/B2 exact slots:
  R_ASSERTION_PARTITION
  B2_CONSUMPTION_TABLE
  B2_REVERSE_RESUME_MUTATION
  B2_REVERSE_STEERING_EVENT
  B2_REVERSE_TREE_MUTATION
  B2_REVERSE_TURN_MUTATION

joint interface id:
  R_ASSERTION_B2_CONSUMPTION_V1

joint action-partition export/value:
  REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12
  2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046

shared research inventory:
  15 owner groups / 71 exact slots
  R_OPERATIONS / R_OPERATIONS_V1 / 6 slots
  R_OPERATIONS_CROSS_GUARDS / R_OPERATIONS_CROSS_GUARDS_V1 / 3 slots
  B1 / B1_SESSION_GENESIS_V1 / 3 slots

uninstantiated final digest export:
  FINAL_V12_SHARED_INTERFACE_DIGEST_V1
```

The shared alignment-draft hash in section 1 freezes the types, roles, exact 15-group/71-slot research plan,
joint identities, and outcome order consumed below. It does not instantiate the final digest, settle any
blocked physical owner, or turn that draft into living authority. Drift invalidates the aligned portions of
this candidate and requires a new review. The downstream operational annex imports this shared owner and
must cross-pin the eventual stable SHA of this successor draft; pinning that downstream draft here would
create a circular hash dependency.

R owns the assertion row, actor-fact/consumable action partition, O/A/E/grant interfaces, public
authentication/authorization/prepare facade, and Session/Web/C/asset schema parents. B2 owns assertion
consumption plus mutation/event reverse guards. Neither partition can receive independent final confirmation.
R calls one private B1 Session-genesis port. Only a Session commit that has reaccepted request/service
provenance, recanonicalized the input, exactly verified the durable handle, and re-established current
authorization may freshly mint its single-use request capability and immediately make that call. B1 alone
owns Session-genesis SQL, transaction, lock order, unknown-outcome classification, completed reopen, and
binding-last cross-SCC guard. B1 never calls R's public facade and neither side exports a raw database handle.

### 2.2 Explicitly blocked owner inputs

These items remain `BLOCKED`, not placeholders an implementer may fill:

1. the source-relative module path and exact body of the sole R/Operations cross-guard annex owning
   `platform_agent_config_versions_actor_audit_exact`,
   `platform_agent_config_versions_publish_agent_current`, and
   `platform_agent_asset_versions_actor_audit_exact`;
2. the final canonical deployable-root allowlist and its one shared hash;
3. the realized B2 assertion-consumption/reverse owner source paths and hashes for the six joint records;
4. the exact private B1 Session-genesis capability bytes and binding-last guard signature; and
5. concrete secret adapters for #54 identity ingress, this draft's B7 root, and OIDC.

This draft neither selects Agent/Session archive, capacity limits, a separate login-audit carrier, OIDC,
HTTP/UI/CLI, global object count, final manifest, marker, initializer, nor an operational opener.

## 3. Candidate literal domains and canonical request envelopes

This section is one `[A]` candidate for the later exact-hash confirmation. It does not change accepted
platform-id domains. Every platform id is exact ASCII prefix plus 22 unpadded base64url characters:

```text
Agent agt_  Session ses_  assertion asn_  audit aud_  trace trc_
Tool tmv_  Skill skv_  Registry operation rwo_  conversation cnv_
```

`rwo_` and `cnv_` are new candidate prefixes and therefore Boss-visible choices. IDs are independent
16-byte CSPRNG values; none is derived from content, a subject, a request, or another id. Collision never
causes an in-commit substitution.

All authority INTEGER values are signed-64 `bigint`. Nonnegative time is `0..9223372036854775807`; positive
versions/revisions are `1..9223372036854775807`. Public versions use canonical unsigned decimal with no sign,
leading zero except literal `0`, exponent, whitespace, or JSON-number alternate. Opaque TEXT is BINARY,
well-formed Unicode-scalar UTF-8, NUL-free, and byte-bounded; SQL checks storage class/bytes/NUL while writers
and readers own fatal decode plus exact re-encode.

Define exact framing primitives:

```text
F(text)   = u32be(UTF8(text).length) || UTF8(text)
B(bytes)  = u32be(bytes.length) || bytes
U64(n)    = unsigned 8-byte big-endian n, restricted to 0..INT64_MAX
O64(null) = 00
O64(n)    = 01 || U64(n)
T(null)   = 00
T(text)   = 01 || F(text)
```

The named preparers, never a generic action dispatcher, own these canonical request bytes:

```text
create_agent_request =
  ASCII("agent-platform/registry-request/create-agent/v1") || 00 ||
  F(display_name)

set_org_admin_grant_request =
  ASCII("agent-platform/registry-request/set-org-admin-grant/v1") || 00 ||
  F(target_action) || F(subject_kind) || F(subject_issuer) || F(subject_id) ||
  F(desired_status) || O64(expected_revision)

set_agent_admin_grant_request =
  ASCII("agent-platform/registry-request/set-agent-admin-grant/v1") || 00 ||
  F(agent_id) || F(target_action) || F(subject_kind) || F(subject_issuer) || F(subject_id) ||
  F(desired_status) || O64(expected_revision)

publish_configuration_request =
  ASCII("agent-platform/registry-request/publish-configuration/v1") || 00 ||
  F(agent_id) || U64(expected_agent_row_version) || B(canonical_configuration_json_utf8)

publish_tool_manifest_request =
  ASCII("agent-platform/registry-request/publish-tool-manifest/v2") || 00 ||
  F(agent_id) || B(canonical_tool_manifest_v2_message)

publish_skill_version_request =
  ASCII("agent-platform/registry-request/publish-skill-version/v2") || 00 ||
  F(agent_id) || B(canonical_skill_version_v2_message)

create_conversation_request =
  ASCII("agent-platform/registry-request/create-conversation/v1") || 00

set_conversation_agent_request =
  ASCII("agent-platform/registry-request/set-conversation-agent/v1") || 00 ||
  F(conversation_id) || F(agent_id) || F(desired_status) || O64(expected_revision)

set_interaction_grant_request =
  ASCII("agent-platform/registry-request/set-interaction-grant/v1") || 00 ||
  F(conversation_id) || F(agent_id) || F(target_action) || F(subject_kind) ||
  F(subject_issuer) || F(subject_id) || F(desired_status) || O64(expected_revision)

create_session_request =
  ASCII("agent-platform/registry-request/create-session/v1") || 00 ||
  F(conversation_id) || F(agent_id) || T(title)
```

Display is 1..256 UTF-8 bytes. Session title is null or 1..512. Configuration input is the accepted
schema-v1/v2-codec canonical JSON and at most 1,048,576 bytes. Asset input is the accepted complete Tool-v2
or Skill-v2 framed message; the B7 aggregate cap is 67,108,864 bytes. Subject ACTOR has exact empty issuer;
GROUP/ROLE issuer/id are 1..1,024 bytes and must come from the private current-session subject capability.

## 4. Seventeen-table candidate physical inventory

### 4.1 Exact candidate table order

The candidate residual has exactly these 17 `STRICT, WITHOUT ROWID` tables, in this order, and one
application index. The order is Boss-visible because forward/deferred interfaces and manifest bytes change
with it:

| # | Table | Owner |
|---:|---|---|
| 1 | `web_registry_request_key_profiles` | R/B7 profile carrier |
| 2 | `web_registry_write_operations` | R/B7 completed O |
| 3 | `platform_actor_assertions` | R, joint physical interface with B2 |
| 4 | `platform_actor_audit_events` | R common typed E |
| 5 | `platform_org_admin_action_grants` | R selector |
| 6 | `platform_org_admin_action_grant_revisions` | R immutable revision |
| 7 | `platform_agents` | R product Agent |
| 8 | `platform_agent_admin_action_grants` | R selector |
| 9 | `platform_agent_admin_action_grant_revisions` | R immutable revision |
| 10 | `web_conversations` | R selector |
| 11 | `web_conversation_revisions` | R immutable revision |
| 12 | `web_conversation_agents` | R A selector |
| 13 | `web_conversation_agent_revisions` | R immutable A revision |
| 14 | `web_interaction_action_grants` | R B selector |
| 15 | `web_interaction_action_grant_revisions` | R immutable B revision |
| 16 | `platform_sessions` | R product Session parent; B1 owns genesis DML |
| 17 | `web_session_bindings` | R binding table; B1 owns genesis DML/cross-SCC guard |

The sole candidate application index is
`web_session_bindings_conversation_agent_list` on
`(org_id, application_id, installation_id, conversation_id, agent_id, session_id)`, all ascending BINARY.
No other explicit index, view, generated column, default, AUTOINCREMENT, `sqlite_sequence`, rowid alias,
completion S, ISSUED-operation table, cleanup table, or compatibility object belongs to R.

### 4.2 Candidate exact column order

The following lists are exact candidate physical order. `?` means SQL NULL is allowed only in the closed
typed arm named below; it is not an implementer-selectable optional field.

```text
web_registry_request_key_profiles
  org_id, application_id, installation_id,
  registry_request_key_verifier,
  created_by_service_principal_id, created_trace_id, created_at_ms

web_registry_write_operations
  operation_id,
  org_id, application_id, installation_id, auth_session_id, actor_id,
  authorizing_action, fact_kind,
  canonical_request_bytes, canonical_request_digest,
  assertion_id, audit_event_id, trace_id, executor_service_principal_id,
  issued_at_ms, expires_at_ms, committed_at_ms,
  agent_id?, session_id?, conversation_id?,
  target_admin_action?, target_interaction_action?,
  subject_kind?, subject_issuer?, subject_id?, desired_status?,
  expected_revision?, resulting_revision?,
  expected_agent_current_config_version?, expected_agent_next_config_version?,
  expected_agent_row_version?, expected_agent_display_name?, expected_agent_status?,
  expected_agent_creator_actor_id?, expected_agent_creator_assertion_id?,
  expected_agent_creator_trace_id?, expected_agent_created_at_ms?, expected_agent_updated_at_ms?,
  config_version?, configuration_digest?, resolved_bundle_digest?,
  asset_version_id?, asset_kind?, asset_digest?,
  agent_fact_assertion_id?, org_grant_fact_operation_id?, agent_grant_fact_operation_id?,
  config_fact_assertion_id?, asset_fact_assertion_id?, conversation_fact_operation_id?,
  conversation_agent_fact_operation_id?, interaction_grant_fact_operation_id?,
  session_binding_fact_operation_id?

platform_actor_assertions
  assertion_id,
  org_id, application_id, installation_id, auth_session_id, actor_id,
  write_operation_id?, action, authorization_plane, authorizing_action,
  agent_id?, session_id?, conversation_id?,
  matched_subject_kind, matched_subject_issuer, matched_subject_id,
  authorization_revision,
  conversation_revision?, conversation_agent_revision?, interaction_grant_revision?,
  expected_target_revision?, expected_agent_row_version?,
  trace_id, expires_at_ms, created_at_ms

platform_actor_audit_events
  audit_event_id, actor_assertion_id, write_operation_id,
  audit_action, org_id, actor_id, executor_service_principal_id, trace_id, created_at_ms,
  fact_revision?, application_id?, installation_id?, conversation_id?, agent_id?, session_id?,
  config_version?, configuration_digest?, resolved_bundle_digest?,
  asset_version_id?, asset_kind?, asset_digest?,
  policy_action?, subject_kind?, subject_issuer?, subject_id?, resulting_status?

platform_org_admin_action_grants
  org_id, action, subject_kind, subject_issuer, subject_id, current_revision

platform_org_admin_action_grant_revisions
  org_id, action, subject_kind, subject_issuer, subject_id, revision, status,
  write_operation_id?, changed_by_actor_id?, changed_by_actor_assertion_id?,
  changed_by_audit_event_id?, seeded_by_service_principal_id?, change_trace_id, changed_at_ms

platform_agents
  org_id, agent_id, display_name, status,
  current_config_version?, next_config_version, row_version,
  created_by_actor_id, created_by_actor_assertion_id, created_by_write_operation_id,
  created_trace_id, created_at_ms, updated_at_ms

platform_agent_admin_action_grants
  org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision

platform_agent_admin_action_grant_revisions
  org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, change_trace_id, changed_at_ms

web_conversations
  org_id, application_id, installation_id, conversation_id, current_revision

web_conversation_revisions
  org_id, application_id, installation_id, conversation_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, change_trace_id, changed_at_ms

web_conversation_agents
  org_id, application_id, installation_id, conversation_id, agent_id, current_revision

web_conversation_agent_revisions
  org_id, application_id, installation_id, conversation_id, agent_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, change_trace_id, changed_at_ms

web_interaction_action_grants
  org_id, application_id, installation_id, conversation_id, agent_id, action,
  subject_kind, subject_issuer, subject_id, current_revision

web_interaction_action_grant_revisions
  org_id, application_id, installation_id, conversation_id, agent_id, action,
  subject_kind, subject_issuer, subject_id, revision, status,
  write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id,
  changed_by_audit_event_id, change_trace_id, changed_at_ms

platform_sessions
  org_id, agent_id, session_id, title?, status,
  created_config_version, created_configuration_digest, created_resolved_bundle_digest,
  created_by_actor_id, created_by_actor_assertion_id, created_trace_id, created_at_ms

web_session_bindings
  org_id, agent_id, session_id,
  application_id, installation_id, conversation_id,
  write_operation_id
```

### 4.3 Keys, candidates, and FK timing

All key TEXT columns are BINARY. The exact candidate key set is:

- profile PK `(org_id, application_id, installation_id)`;
- O PK `operation_id`; UNIQUE `assertion_id`, `audit_event_id`, and each non-null action-specific fact-edge
  column listed at the end of O;
- assertion PK `assertion_id`; UNIQUE non-null `write_operation_id` for actor-fact assertions only;
- audit PK `audit_event_id`; UNIQUE `actor_assertion_id` and `write_operation_id`;
- every selector PK is its scope/action/subject tuple without revision;
- every revision PK is the selector PK plus positive `revision`; actor-written revisions additionally have
  UNIQUE `write_operation_id`, `changed_by_actor_assertion_id`, and `changed_by_audit_event_id`; the org seed
  arm is the sole nullable-XOR exception;
- Agent PK `(org_id, agent_id)`; UNIQUE creator assertion and creator write operation;
- Session PK `(org_id, agent_id, session_id)`; UNIQUE creator assertion;
- binding PK `(org_id, agent_id, session_id)`; UNIQUE `write_operation_id`.

Immediate parents are #54 installation, #54 auth-session/Actor tuple, service namespace, existing selector
prestate, Agent, conversation/A, immutable grant revision, and every already-born O/A/E row. Deferred parents
are used only for intentional forward closure:

1. selector -> future selected immutable revision;
2. O -> future A, E, and action-specific F;
3. E -> future F;
4. Agent/config/asset/Session fact cycles explicitly named by the shared interface;
5. Session -> future Web binding; and
6. the joint assertion -> future B2 consumption edge for the three consumable actions.

The exact child column tuples for item 6 and B1's binding-last cross-SCC parents are `CONDITIONAL` on the
shared-interface annex. No `MATCH SIMPLE` nullable tuple is accepted without a separate all-null/all-present
CHECK and reverse guard.

### 4.4 Closed vocabularies and arm matrices

```text
actor-fact assertion actions:
  AGENT_CREATE
  ORG_ADMIN_GRANT_MANAGE
  AGENT_ADMIN_GRANT_MANAGE
  CONFIG_PUBLISH
  ASSET_PUBLISH
  CONVERSATION_MANAGE
  INTERACTION_POLICY_MANAGE
  SESSION_CREATE

consumable assertion actions:
  SESSION_MESSAGE
  SESSION_RESUME
  SESSION_TREE_NAVIGATION

fact kinds:
  AGENT
  ORG_GRANT_REVISION
  AGENT_GRANT_REVISION
  CONFIGURATION
  ASSET
  CONVERSATION_REVISION
  CONVERSATION_AGENT_REVISION
  INTERACTION_GRANT_REVISION
  SESSION_BINDING

organization-admin grant actions, in seed order:
  ADMIN_AGENT_LIST
  ADMIN_AGENT_READ
  AGENT_CREATE
  CONVERSATION_MANAGE
  ORG_ADMIN_GRANT_MANAGE
  AGENT_ADMIN_GRANT_MANAGE

Agent-admin grant actions:
  CONFIG_PUBLISH
  INTERACTION_POLICY_MANAGE
  ASSET_PUBLISH

interaction grant actions:
  AGENT_SELECT
  SESSION_CREATE
  SESSION_LIST
  SESSION_OPEN
  SESSION_MESSAGE
  SESSION_RESUME
  SESSION_TREE_NAVIGATION

subject kinds: ACTOR | GROUP | ROLE

audit actions:
  AGENT_CREATED
  ORG_ADMIN_GRANT_CHANGED
  AGENT_ADMIN_GRANT_CHANGED
  CONFIG_PUBLISHED
  ASSET_PUBLISHED
  CONVERSATION_CHANGED
  CONVERSATION_AGENT_CHANGED
  INTERACTION_GRANT_CHANGED
  SESSION_CREATED

policy status: ACTIVE | REVOKED
Agent status in this local candidate: ACTIVE
Session status in this local candidate: ACTIVE
```

Each O action/fact-kind arm sets exactly the target columns and one matching fact-edge column required for
that arm; every irrelevant typed column is NULL. Each E arm has the same all-present/all-null discipline.
`ASSET_PUBLISHED` requires exactly one `TOOL_MANIFEST | SKILL` arm. `INTERACTION_POLICY_MANAGE` is split by
fact kind, not by a second authorizing action.

The following mechanical matrix closes every nullable O field listed in section 4.2. `P` means every field
in the named group is SQL non-null; `N` means every field is SQL NULL. There is no wildcard:

```text
OA   = {agent_id}
OS   = {session_id}
OC   = {conversation_id}
OTA  = {target_admin_action}
OTI  = {target_interaction_action}
OSUB = {subject_kind, subject_issuer, subject_id}
ODS  = {desired_status}
OER  = {expected_revision}
ORR  = {resulting_revision}
OCC  = {expected_agent_current_config_version}
OAP  = {expected_agent_next_config_version, expected_agent_row_version,
        expected_agent_display_name, expected_agent_status,
        expected_agent_creator_actor_id, expected_agent_creator_assertion_id,
        expected_agent_creator_trace_id, expected_agent_created_at_ms,
        expected_agent_updated_at_ms}
OCFG = {config_version, configuration_digest, resolved_bundle_digest}
OAST = {asset_version_id, asset_kind, asset_digest}
```

`R0` is the exact policy-request sub-arm where `expected_revision` is NULL; `R1` is the sub-arm where it is
positive, present in the canonical request, and byte-equal to the locked comparison. `C0` is CONFIGURATION
birth from an Agent whose current configuration is NULL; `C1` requires a positive current version. Thus
`R0 | R1` and `C0 | C1` name two closed CHECK alternatives, not optional implementation behavior.
Every revision birth has `ORR=1`; every revision CAS has `ORR=locked current_revision+1`. `C0` requires
expected next version 1; `C1` requires expected next version exactly expected current + 1; both require
`config_version=expected_agent_next_config_version` and byte-exact locked equality for every OAP field.

| O action / fact kind | OA | OS | OC | OTA | OTI | OSUB | ODS | OER | ORR | OCC | OAP | OCFG | OAST | Sole present F-edge column |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|
| `AGENT_CREATE / AGENT` | P | N | N | N | N | N | N | N | N | N | N | N | N | `agent_fact_assertion_id` |
| `ORG_ADMIN_GRANT_MANAGE / ORG_GRANT_REVISION` | N | N | N | P | N | P | P | R0 \| R1 | P | N | N | N | N | `org_grant_fact_operation_id` |
| `AGENT_ADMIN_GRANT_MANAGE / AGENT_GRANT_REVISION` | P | N | N | P | N | P | P | R0 \| R1 | P | N | N | N | N | `agent_grant_fact_operation_id` |
| `CONFIG_PUBLISH / CONFIGURATION` | P | N | N | N | N | N | N | N | N | C0 \| C1 | P | P | N | `config_fact_assertion_id` |
| `ASSET_PUBLISH / ASSET` | P | N | N | N | N | N | N | N | N | N | N | N | P | `asset_fact_assertion_id` |
| `CONVERSATION_MANAGE / CONVERSATION_REVISION` | N | N | P | N | N | N | P | N | P | N | N | N | N | `conversation_fact_operation_id` |
| `INTERACTION_POLICY_MANAGE / CONVERSATION_AGENT_REVISION` | P | N | P | N | N | N | P | R0 \| R1 | P | N | N | N | N | `conversation_agent_fact_operation_id` |
| `INTERACTION_POLICY_MANAGE / INTERACTION_GRANT_REVISION` | P | N | P | N | P | P | P | R0 \| R1 | P | N | N | N | N | `interaction_grant_fact_operation_id` |
| `SESSION_CREATE / SESSION_BINDING` | P | P | P | N | N | N | N | N | N | N | N | P | N | `session_binding_fact_operation_id` |

Exactly the named F-edge column is non-null and the other eight F-edge columns are NULL. The three
`*_fact_assertion_id` values equal O's common `assertion_id`; the six `*_fact_operation_id` values equal O's
common `operation_id`. The exact F target is, in row order: Agent creator key; full organization-grant
selector plus resulting revision; full Agent-grant selector plus resulting revision; full imported C;
five-column imported asset identity; conversation revision; A revision; B revision; or full Session binding.
O's common identity/request/A/E/trace/service/time columns are non-null in every row and are not repeated in
the matrix.

The E matrix covers every nullable E field:

```text
ER   = {fact_revision}
EW   = {application_id, installation_id}
EC   = {conversation_id}
EA   = {agent_id}
ES   = {session_id}
ECFG = {config_version, configuration_digest, resolved_bundle_digest}
EAST = {asset_version_id, asset_kind, asset_digest}
EPA  = {policy_action}
ESUB = {subject_kind, subject_issuer, subject_id}
ERS  = {resulting_status}
```

| E audit action / O fact kind | ER | EW | EC | EA | ES | ECFG | EAST | EPA | ESUB | ERS | Deferred exact F edge |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|
| `AGENT_CREATED / AGENT` | N | N | N | P | N | N | N | N | N | N | Agent creator key |
| `ORG_ADMIN_GRANT_CHANGED / ORG_GRANT_REVISION` | P | N | N | N | N | N | N | P | P | P | organization-grant selector + ER |
| `AGENT_ADMIN_GRANT_CHANGED / AGENT_GRANT_REVISION` | P | N | N | P | N | N | N | P | P | P | Agent-grant selector + ER |
| `CONFIG_PUBLISHED / CONFIGURATION` | N | N | N | P | N | P | N | N | N | N | imported full C |
| `ASSET_PUBLISHED / ASSET` | N | N | N | P | N | N | P | N | N | N | imported five-column asset identity |
| `CONVERSATION_CHANGED / CONVERSATION_REVISION` | P | P | P | N | N | N | N | N | N | P | conversation revision + ER |
| `CONVERSATION_AGENT_CHANGED / CONVERSATION_AGENT_REVISION` | P | P | P | P | N | N | N | N | N | P | A revision + ER |
| `INTERACTION_GRANT_CHANGED / INTERACTION_GRANT_REVISION` | P | P | P | P | N | N | N | P | P | P | B revision + ER |
| `SESSION_CREATED / SESSION_BINDING` | N | P | P | P | P | P | N | N | N | N | full Session binding |

Every E row also requires its common audit/assertion/O/Actor/executor/trace/time fields. Its deferred F edge
uses the displayed all-present typed key and byte-compares the matching O arm; all other typed fields are
NULL. `ER=O.ORR`, `ERS=O.ODS`, grant `EPA=O.OTA`, interaction `EPA=O.OTI`, and every present E subject/scope/
configuration/asset field byte-equals the corresponding O field. The nine O predicates and nine E
predicates are pairwise exclusive. In particular, the two
`INTERACTION_POLICY_MANAGE` rows are separated by fact kind and cannot close one another. The literal CHECK
expression/event order remains `CONDITIONAL` on the final shared-interface postimage, but an eventual SQL
rendering may not weaken or merge this candidate matrix.

Org bootstrap uses the sole service-seed XOR: exactly revision 1, status ACTIVE, null O/Actor/assertion/audit,
non-null seeded service/trace/time, and one of the six actions in this order:

```text
ADMIN_AGENT_LIST
ADMIN_AGENT_READ
AGENT_CREATE
CONVERSATION_MANAGE
ORG_ADMIN_GRANT_MANAGE
AGENT_ADMIN_GRANT_MANAGE
```

Every non-seed revision requires non-null O/Actor/assertion/audit, null seed service, exact selected revision,
and one database-time sample. No same-state write creates a revision.

## 5. Candidate trigger/object inventory and B8 cutline

The residual candidate proposes 71 local trigger **names and owner families** after its 17 tables, in this
order. This is not a complete trigger inventory: except for the separately inherited B8 `AFTER INSERT`
cutline below, the exact `BEFORE | AFTER`, `INSERT | UPDATE | DELETE`, `UPDATE OF` list, `FOR EACH ROW`, WHEN,
body, and RAISE text are not literalized. Those bytes must be rendered only after the conditional parent
tuples are frozen and may not be inferred from a suffix.

```text
web_registry_request_key_profiles_{birth_exact,no_replace,immutable,retained}
web_registry_write_operations_{birth_exact,complete_exact,no_replace,immutable,retained}
platform_actor_assertions_{birth_exact,actor_fact_close_exact,no_replace,immutable,retained}
platform_actor_audit_events_{birth_exact,no_replace,immutable,retained}

for each selector, in table order:
  <selector>_{birth_exact,select_revision_exact,no_replace,retained}

for each revision, in table order:
  <revision>_{birth_exact,no_replace,immutable,retained}

platform_agents_{birth_exact,update_exact,no_replace,retained}
platform_sessions_{birth_exact,update_exact,no_replace,retained}
web_session_bindings_{birth_exact,no_replace,immutable,retained}
web_session_bindings_session_authority_complete
```

The mechanically reproducible local count is
`4 profile + 5 O + 5 assertion + 4 audit + (5 selectors * 4) + (5 revisions * 4) + 4 Agent + 4 Session +
5 binding = 71`. The later complete annex must independently reproduce that count from its literal inventory.
This draft claims no global object count or digest: the three external cross-guard triggers and every imported
owner remain outside this local count.

The required candidate semantic predicates, without unfrozen event/timing claims, are:

- every `no_replace` checks **all** PK/UNIQUE conflict domains before SQLite conflict handling and preserves
  old bytes under recursive triggers ON and OFF;
- every immutable trigger rejects same-value UPDATE as well as changed values; every retained trigger rejects
  DELETE; selector `select_revision_exact` is the sole update exception;
- selector birth is revision 1 and selector CAS is exact current + 1 with signed-64 exhaustion rejection;
  each points to the future revision through a deferred exact FK;
- revision birth requires the selector already name it, exact O/A/E correlation, and exact prior revision
  state alternation, except the closed six-row seed arm;
- actor-fact assertion birth requires current #54 auth session/Actor/issuer/expiry/subject, exact current
  authorizing grant revision, and action-specific current A+B/prestate in one locked snapshot; it immediately
  byte-compares O; its deferred E/F edges make assertion-only COMMIT impossible;
- consumable assertion birth has null O and audit/fact arms and is closable only through the joint B2
  consumption interface;
- E birth byte-compares O/A/action/scope/fact/Actor/trace/time; its exact F edge is deferred;
- Agent birth is ACTIVE, null current C, next version 1, row version 1, equal created/updated time, and exact
  AGENT_CREATE O/A/E; Agent `update_exact` admits only the B8 field matrix;
- Session birth is ACTIVE and exact-C/SESSION_CREATE scoped but earns no completeness until binding last;
  `platform_sessions_update_exact` rejects every UPDATE, including same-value forms; and
- binding birth requires exact conversation/A plus O/A/E and the complete B1 genesis graph; it is inserted
  last and every strict subset is corruption.

The three external triggers remain one sole cross-guard owner's bytes and are **not** part of R's local
trigger count:

```text
platform_agent_config_versions_actor_audit_exact
platform_agent_config_versions_publish_agent_current
platform_agent_asset_versions_actor_audit_exact
```

For B8, the second trigger is `AFTER INSERT ON platform_agent_config_versions` and performs the sole Agent
UPDATE. Its exact one-row CAS compares org/Agent, ACTIVE, expected old current (using `IS`), expected old next,
and expected old row version; sets only current C version, next version + 1, row version + 1, and the sampled
database update time; and aborts unless `changes() = 1`. The application performs no second Agent UPDATE and
there is no S. Its literal module path/body/RAISE text remain `BLOCKED` by the sole-owner choice.

## 6. B7 exact crypto candidate

### 6.1 Root schedule and retained profile

Let `K` be one exact 32-byte Registry-request root from an unselected concrete adapter. It is independent of
#54 and OIDC roots. Derive three 32-byte RFC-5869 HKDF-SHA256 keys using exact ASCII, without terminal NUL:

```text
salt = agent-platform/registry-request-key-schedule/v1

info[verifier] = agent-platform/registry-request-key-verifier-key/v1
info[write]    = agent-platform/registry-write-handle-mac-key/v1
info[cursor]   = agent-platform/registry-live-page-cursor-mac-key/v1
```

SQLite retains only the raw 32-byte installation-bound verifier:

```text
verifier_message =
  ASCII("agent-platform/registry-request-root-key-verifier/v1") || 00 ||
  F(org_id) || F(application_id) || F(installation_id)
```

The profile stores `HMAC-SHA256(K_verifier, verifier_message)`. The root and three derived keys never enter
SQLite. Capture is one-use; Alpha has no key id, previous key, fallback, online rotation, cleanup, or repair.
A mismatch fails before a browser-authenticating role escapes.

### 6.2 Signed write handle and live cursor

The write MAC is exact:

```text
write_message =
  ASCII("agent-platform/registry-write-handle/v1") || 00 ||
  B(canonical_claims_bytes) || B(canonical_request_bytes)
```

The token is:

```text
rwh1_ || base64url_unpadded(canonical_claims_bytes) || "." ||
        base64url_unpadded(HMAC-SHA256(K_write, write_message))
```

Claims are nonempty and at most 32,768 bytes; request bytes are nonempty and at most 67,108,864. There is
exactly one ASCII dot and the MAC body is exactly 43 base64url characters. Both payloads must decode and
re-encode byte-exactly. The claims are tamper-evident, not confidential or public API. The MAC cannot be
verified without the recanonicalized request body; therefore it authenticates the exact bytes directly and
not only a digest. The O row retains those request bytes plus a derived raw32 SHA-256 lookup value.

The claim codec is owned by named R preparers and is `CONDITIONAL` on the shared-interface postimage. Its
outer candidate is version byte `01`, one closed route tag, common identity/service/O/A/E/trace ids, database
issue/expiry i64 values, and one length-framed route-specific target claim. It must bind every stable claim
listed by U6; no caller action dispatcher or untyped map is admitted.

The cursor MAC is exact:

```text
cursor_message =
  ASCII("agent-platform/registry-live-page-cursor/v1") || 00 ||
  B(canonical_cursor_claims_bytes)

token = rcu1_ || base64url_unpadded(canonical_cursor_claims_bytes) || "." ||
                base64url_unpadded(HMAC-SHA256(K_cursor, cursor_message))
```

Cursor claims are nonempty and at most 32,768 bytes and bind version, list kind, #54 auth session/Actor,
org/application/installation, exact conversation/Agent scope where applicable, page size, last BINARY id,
database issue time, and expiry. List tags are candidate bytes `01 ADMIN_AGENT_LIST`, `02 AGENT_SELECT`, and
`03 SESSION_LIST`. Page size is 1..100, default 50. Expiry is min(database issue + 900,000 ms, current
auth/provider expiry). A valid expired cursor is `CURSOR_EXPIRED`; bad grammar/MAC/binding is
`INVALID_CURSOR`; current authorization loss is `FORBIDDEN`. No decoded claim is returned in an error.

Write first use expires at min(database issue + 300,000 ms, current auth/provider expiry). Exact committed
replay may be disclosed after handle expiry only after fresh current authorization. Exact clean absence after
expiry cannot start work and is `IDEMPOTENCY_EXPIRED`.

### 6.3 Independently reproduced B7 goldens

Two independent encoders—Python standard library RFC-5869/HMAC/u32 framing and Node `createHmac` with an
independent manual HKDF expansion—produced the same bytes.

Vector A inputs:

```text
root = 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f
org = org-alpha
application = app-console
installation = ins_AAAAAAAAAAAAAAAAAAAAAA
claims = ASCII("registry-write-claims-vector-a")
request = UTF8({"displayName":"Agent α"})
cursor_claims = ASCII("registry-cursor-claims-vector-a")
```

Derived verifier/write/cursor keys:

```text
b50934171ef1301b159a5b9800f8d98fc0a0716657b9d4ff83eae6d1911eb1c5
da8ec3b443ae116c641d135208d667835bb033d7f14386e604b87b87dd2e98dd
e2be800f741aefc1b6ed9eacd178ca807fa3b47dd5aba92e59553afa489688ea
```

Messages and HMACs:

```text
verifier[111] = 6167656e742d706c6174666f726d2f72656769737472792d726571756573742d726f6f742d6b65792d76657269666965722f763100000000096f72672d616c7068610000000b6170702d636f6e736f6c650000001a696e735f41414141414141414141414141414141414141414141
  HMAC = 7501e82374da96c19146839ffacf8dd4dd2cd9a0a886806223ae878c0280a5e1
write[104] = 6167656e742d706c6174666f726d2f72656769737472792d77726974652d68616e646c652f7631000000001e72656769737472792d77726974652d636c61696d732d766563746f722d610000001a7b22646973706c61794e616d65223a224167656e7420ceb1227d
  HMAC = 17b960597a50590d251253805e66890bd28a75b62b7383e0d65c88e44932e98a
cursor[79] = 6167656e742d706c6174666f726d2f72656769737472792d6c6976652d706167652d637572736f722f7631000000001f72656769737472792d637572736f722d636c61696d732d766563746f722d61
  HMAC = a97c5c186b03820dacfecc632286af2110150dbc94dc54aaa8bae0f220b853fb
```

```text
rwh1_cmVnaXN0cnktd3JpdGUtY2xhaW1zLXZlY3Rvci1h.F7lgWXpQWQ0lElOAXmaJC9KKdbYrc4Pg1lyI5Eky6Yo
rcu1_cmVnaXN0cnktY3Vyc29yLWNsYWltcy12ZWN0b3ItYQ.qXxcGGsDgg2s_sxjIoavIRAVDbyU3FSqqLrg8iC4U_s
```

Vector B uses root `fffefdfcfbfaf9f8f7f6f5f4f3f2f1f0efeeedecebeae9e8e7e6e5e4e3e2e1e0`,
`org-é`, NFD `app-e\u0301`, installation `ins_CCCCCCCCCCCCCCCCCCCCCC`, binary write claims
`00010203fffefdfc0072656769737472792d77726974652d62`, request
`UTF8({"displayName":"\uFEFF代理😀"})`, and cursor claims `ff00aa55637572736f722d62`.
Here `\u0301` and `\uFEFF` denote their single Unicode scalars, not six ASCII escape characters.

```text
keys:
6bdef34aa06111d4ae608f80feb2a5555e72b854dedaca77a19b692f119a96ed
67778c1816c4e33801d11bc33ffae13dad5fdd1e43fdf23a6b871790b0374448
5553a3573d941fda294db0a69a3c784fc4282886c50b611155928d21de485008

messages:
verifier[104] = 6167656e742d706c6174666f726d2f72656769737472792d726571756573742d726f6f742d6b65792d76657269666965722f763100000000066f72672dc3a9000000076170702d65cc810000001a696e735f43434343434343434343434343434343434343434343
write[104] = 6167656e742d706c6174666f726d2f72656769737472792d77726974652d68616e646c652f7631000000001900010203fffefdfc0072656769737472792d77726974652d620000001f7b22646973706c61794e616d65223a22efbbbfe4bba3e79086f09f9880227d
cursor[60] = 6167656e742d706c6174666f726d2f72656769737472792d6c6976652d706167652d637572736f722f7631000000000cff00aa55637572736f722d62

HMACs:
cff470e67da4b22a164e4e1998891cd7705fd96ae548779cba75503d965bf2e6
75f84f2acf0e5659953b15067f08a22baf434b0ebec79d82aed35b0cabafe6ea
063a03c849214f21f980b8f77faabe139b109079e3b9d4bd3a4ac0ff0d80c2d4

rwh1_AAECA__-_fwAcmVnaXN0cnktd3JpdGUtYg.dfhPKs8OVlmVOxUGfwiiK69DSw6-x52CrtNbDKuv5uo
rcu1__wCqVWN1cnNvci1i.BjoDyEkhTyH5gLj3f6q-E5sQkHnjudS9OkrA_w2AwtQ
```

These goldens freeze the pure key/framing/token candidate only. They do not freeze the still-conditional
semantic claim codec, authenticate a Web request, or select a concrete root adapter.

## 7. Candidate private API, results, and errors

Every named writer has distinct `prepareX` and `commitX` methods. The candidate API uses no public generic
dispatcher:

```text
prepareCreateAgent / commitCreateAgent
prepareSetOrgAdminActionGrant / commitSetOrgAdminActionGrant
prepareSetAgentAdminActionGrant / commitSetAgentAdminActionGrant
preparePublishAgentConfigurationV2 / commitPublishAgentConfigurationV2
preparePublishToolManifestV2 / commitPublishToolManifestV2
preparePublishSkillVersionV2 / commitPublishSkillVersionV2
prepareCreateWebConversation / commitCreateWebConversation
prepareSetConversationAgentMembership / commitSetConversationAgentMembership
prepareSetInteractionActionGrant / commitSetInteractionActionGrant
prepareCreateSession / commitCreateSession
```

Every prepare accepts `(RegistryAuthenticatedRequestContextV12,
RegistryAuthenticatedServiceContextV12, exact plain input)` in that order and returns exactly
the type-only imported `RegistryPreparedWriteResultV12`; no local alias/redeclaration is permitted. It
executes zero DML and returns only the durable opaque handle result. In particular, `prepareCreateSession`
does not construct, retain, transfer, serialize, or return a `RegistrySessionGenesisRequestV12` or its
factory-private capability. Every commit's exact argument order is `(RegistryAuthenticatedRequestContextV12,
RegistryAuthenticatedServiceContextV12, exact plain input, operationHandle)`: provenance first and opaque
handle last.

`commitCreateSession` must complete, in order, request/service provenance acceptance, exact input
recanonicalization, exact handle acceptance/comparison, and current authorization. Only then does R construct
one fresh exact `RegistrySessionGenesisRequestV12`, pass it once to the injected
`RegistrySessionGenesisRequestIssuerV12`, and immediately pass the resulting opaque factory-private
capability to `RegistrySessionGenesisPortV12.createSessionGenesis`. The request and capability are never
returned to any public caller, serialized, persisted, exposed to R as an inspectable capability, retained for
retry, or reused. R does not inspect the opaque capability. The shared acceptor may transiently return the
exact `RegistrySessionGenesisRequestV12` to private B1, and B1 must inspect its fields for locked revalidation
and DML; the issuer, acceptor, and B1 may transiently validate, return, or read only as their private contract
requires. The first attempted port call consumes and invalidates the capability even if it throws
synchronously, rejects, or leaves COMMIT outcome unknown. A later commit attempt must repeat every current
gate and mint a different fresh capability; it cannot replay the failed capability.

For the three purpose-operation owner methods, `exact plain input` is respectively the type-only imported
`RegistryPublishToolManifestInputV12`, `RegistryPublishSkillVersionInputV12`, and
`RegistryPublishAgentConfigurationInputV12` in the method order above. Their structures remain solely owned
by those purpose modules; this annex neither restates nor aliases their properties. Tool and Skill commits
return the shared `RegistryAssetPublishResultV12`; configuration commit returns the shared
`RegistryConfigurationPublishResultV12`.

The candidate result records below are closed and property order is normative. There is no `result` bag or
“exact fact identity” placeholder. These are fresh-authorized scoped semantic DTOs: ids and enums use their
canonical strings, revisions/versions/row versions use canonical positive decimal strings, and digests use
lowercase 64-hex strings. They never expose raw stored buffers, driver rows, or decoded handle claims.

```text
Agent create:
  { kind: "CREATED", operationId, orgId, agentId,
    currentConfigVersion, nextConfigVersion, rowVersion }
  { kind: "REPLAYED", operationId, orgId, agentId,
    currentConfigVersion, nextConfigVersion, rowVersion }
  where birth is exactly currentConfigVersion=null, nextConfigVersion="1", rowVersion="1"

conversation create:
  { kind: "CREATED", operationId, orgId, applicationId, installationId,
    conversationId, revision, status }
  { kind: "REPLAYED", operationId, orgId, applicationId, installationId,
    conversationId, revision, status }
  where birth is exactly revision="1", status="ACTIVE"

Session create:
  type-only import RegistrySessionGenesisResultV12 from the shared R API owner;
  no local structural alias, re-export, or redeclaration is permitted

policy facts (organization grant, Agent grant, A, and B):
  { kind: "CHANGED", operationId, revision }
  { kind: "UNCHANGED", currentRevision }
  { kind: "REPLAYED", operationId, revision }

asset facts:
  type-only import RegistryAssetPublishResultV12 from the shared R API owner;
  causal PUBLISHED/REPLAYED and noncausal CONTENT_EXISTS are its only variants;
  no local structural alias, re-export, or redeclaration is permitted

configuration facts:
  type-only import RegistryConfigurationPublishResultV12 from the shared R API owner;
  PUBLISHED and REPLAYED are its only variants;
  no local structural alias, re-export, or redeclaration is permitted
```

`CONTENT_EXISTS` never claims that the current handle published the asset. A caller requiring causal proof
does not treat it as a publication receipt. A distinct intentional configuration publish creates the next
immutable version even when canonical bytes equal a prior version; only exact handle replay is zero DML.

Candidate internal writer errors are exactly:

```text
INVALID_INPUT
UNAUTHENTICATED
FORBIDDEN
NOT_FOUND
INACTIVE_PARENT
REVISION_CONFLICT
ID_COLLISION
IDEMPOTENCY_EXPIRED
INVALID_CURSOR
CURSOR_EXPIRED
CONTENT_DIGEST_COLLISION
RESOLUTION_REJECTED
VERSION_EXHAUSTED
CORRUPT_STORED_STATE
COMMIT_OUTCOME_UNKNOWN
UNAVAILABLE
```

The shared `RegistryWriterErrorCodeV12` spelling remains conditional. Raw programming, assertion, driver,
and unclassified SQLite errors are not coerced. `SQLITE_CONSTRAINT` is not automatically a semantic
collision/conflict. No `RETRY_MISMATCH`, `RESPONSE_LOST`, collision-exhausted alias, or compatibility code is
permitted.

The private unknown-COMMIT classifiers are auth-free and non-disclosing. For exhaustive cross-family review,
use this closed **non-type** disposition order:

```text
EXACT_COMMITTED
EXACT_ROLLED_BACK
ROLLED_BACK_ID_COLLISION
ROLLED_BACK_REVISION_LOST
ROLLED_BACK_CONTENT_DIGEST_COLLISION
CONTENT_CONVERGED_NO_CAUSAL_PROOF
CORRUPT_STORED_STATE
COMMIT_OUTCOME_UNKNOWN
```

There is no merged/exported `RegistryInternalOutcomeV12`, structural alias, or object wrapper. Asset and
configuration purpose modules type-import only `RegistryAssetCommitOutcomeV12` and
`RegistryConfigurationCommitOutcomeV12` from the shared R API owner; each owns the exact applicable subset
and literal order frozen there. The cross-family order above exists only to make this annex's result/error/
retry matrix exhaustive and places `ROLLED_BACK_CONTENT_DIGEST_COLLISION` immediately after
`ROLLED_BACK_REVISION_LOST` as required by this review.

For an asset handle, and only after **operation, target, assertion, audit, trace,
and every other handle-bound random id** are clean-absent from every owner/reverse position, inspect the
content-key partition. A complete internally valid graph with the same digest/content key but different
canonical bytes is `ROLLED_BACK_CONTENT_DIGEST_COLLISION`. It is not convergence, corruption, success, or a
retryable rollback. It reveals nothing by itself; only a later fresh-authenticated and currently authorized
gate maps it to public `CONTENT_DIGEST_COLLISION`. Byte-identical complete content is instead
`CONTENT_CONVERGED_NO_CAUSAL_PROOF`.

Use these writer-family codes in the exhaustive mapping below: `A` Agent create, `OG` organization grant,
`AG` Agent grant, `C` configuration, `AT` Tool-manifest publication, `AK` Skill-version publication, `CV`
conversation create, `AM` conversation-Agent membership, `IG` interaction grant, and `S` Session create.
`AT` and `AK` share the one `ASSET_PUBLISH / ASSET` fact arm but never a generic caller-selected asset route.

| Internal classifier outcome | Applicable families | Fresh-authenticated/currently-authorized public mapping | Same-handle retry |
|---|---|---|---|
| `EXACT_COMMITTED` | A, OG, AG, C, AT, AK, CV, AM, IG, S | The family's exact `REPLAYED` record above, reconstructed from O/A/exact F; never from a current pointer. | No DML; receipt disclosure only, including after handle expiry. |
| `EXACT_ROLLED_BACK` | A, OG, AG, C, AT, AK, CV, AM, IG, S | No success record. Re-run the family's current parent/prestate gate; its exact public error wins if changed. | Permitted only for the same unexpired handle, clean ids, unchanged preconditions, and current authorization; expired clean absence is `IDEMPOTENCY_EXPIRED`. |
| `ROLLED_BACK_ID_COLLISION` | A, OG, AG, C, AT, AK, CV, AM, IG, S | `ID_COLLISION`, with no foreign id, scope, bytes, or graph detail. | Never with the old handle; a newly authorized prepare may mint an independent handle. |
| `ROLLED_BACK_REVISION_LOST` | C only | `REVISION_CONFLICT`. | Never with the old handle. An impossible family/outcome pairing is stored-state corruption, not an alias. |
| `ROLLED_BACK_CONTENT_DIGEST_COLLISION` | AT, AK only | `CONTENT_DIGEST_COLLISION`, with no conflicting bytes or owner detail. | Never with the old handle. |
| `CONTENT_CONVERGED_NO_CAUSAL_PROOF` | AT, AK only | Exact `CONTENT_EXISTS`; it is explicitly not a publication receipt. | No publication retry and no causal success claim. |
| `CORRUPT_STORED_STATE` | A, OG, AG, C, AT, AK, CV, AM, IG, S | `CORRUPT_STORED_STATE`, without row/claim/graph detail. | Never. |
| `COMMIT_OUTCOME_UNKNOWN` | A, OG, AG, C, AT, AK, CV, AM, IG, S | `COMMIT_OUTCOME_UNKNOWN`, without guessing committed or rolled back. | Never until a later fresh classifier obtains a different exact outcome. |

The `EXACT_ROLLED_BACK` row has this closed retry/disclosure sub-order after fresh provenance: missing/expired
identity is `UNAUTHENTICATED`; current grant denial is `FORBIDDEN`; expired clean absence is
`IDEMPOTENCY_EXPIRED`; missing/inactive exact parent is `NOT_FOUND | INACTIVE_PARENT`; changed policy
revision, conversation/A/B revision, or Agent/config prestate is `REVISION_CONFLICT`; invalid immutable
configuration resolution is `RESOLUTION_REJECTED`; signed-64 successor exhaustion is `VERSION_EXHAUSTED`;
stored malformed/partial state is `CORRUPT_STORED_STATE`. Only if none applies may the same unexpired handle
retry. The asset content-key outcomes have already left `EXACT_ROLLED_BACK` as convergence or digest collision,
so this gate cannot relabel them.

For a known, trustworthy commit return, A/CV/S return `CREATED`, OG/AG/AM/IG return `CHANGED`, C/AT/AK return
`PUBLISHED`; exact completed reopen returns the corresponding `REPLAYED` record. The only pre-O zero-DML
terminal results are policy `UNCHANGED` and asset `CONTENT_EXISTS`. Same-digest/different canonical asset
bytes are always `CONTENT_DIGEST_COLLISION`, never `CONTENT_EXISTS`. Configuration byte equality is not a
zero-DML terminal: a distinct intentional handle publishes the next version.

Every row in the mapping is gated by newly accepted request/service provenance and current authorization.
Failure there returns `UNAUTHENTICATED` or `FORBIDDEN` and discloses no internal outcome. Authorization never
changes the stored internal outcome, and original authorization never permits disclosure after revocation.

## 8. Fixed reader/writer/reopen candidate

Every query is main-qualified, fixed text with fixed bind/projection/order, raw `typeof` plus raw value for
TEXT/BLOB, and bigint mode for INTEGER. There is no `SELECT *`, dynamic table/column/order/IN clause, raw
database, generic repository, current-pointer result lookup, offset, total count, or public integrity reader.

The minimum statement catalog is:

```text
authentication/currentness:
  select_current_auth_session_actor
  select_current_auth_session_subjects
  select_authenticated_service_principal

authorization:
  select_current_org_admin_grant_revision
  select_current_agent_admin_grant_revision
  select_current_conversation_a_and_interaction_b_revision

global handle classification:
  select_operation_id_any_scope
  select_assertion_id_any_scope
  select_audit_event_id_any_scope
  select_trace_id_any_scope
  select_agent_id_any_scope
  select_conversation_id_any_scope
  select_asset_version_id_any_scope
  select_session_id_any_scope

policy/current facts:
  select_org_grant_selector_and_revision
  select_agent_grant_selector_and_revision
  select_conversation_selector_and_revision
  select_conversation_agent_selector_and_revision
  select_interaction_grant_selector_and_revision
  select_agent_prestate

conditional purpose-operation roles:
  ASSET_PUBLICATION_WRITE
  ASSET_PUBLICATION_STORED_FACT_READ
  ASSET_PUBLICATION_REOPEN
  CONFIGURATION_PUBLICATION_WRITE
  CONFIGURATION_PUBLICATION_STORED_FACT_READ
  CONFIGURATION_PUBLICATION_REOPEN

live reads:
  list_admin_agents_after_id
  read_admin_agent_bootstrap
  list_selectable_agents_after_id
  list_sessions_after_id
  open_session_exact

completed reopen:
  assert_registry_request_profile
  assert_all_org_grant_histories
  assert_all_agents_and_agent_grant_histories
  assert_all_conversation_a_b_histories
  assert_all_actor_fact_operations_assertions_audits
  assert_all_trace_id_owner_and_reverse_positions
  assert_all_session_binding_last_graphs
```

Literal SQL/projection/bind bytes are not yet safe to freeze because the shared O/A/E/grant interface, B2
consumption tuple, B1 genesis tuple, and cross-guard owner path are conditional. Their absence blocks this
draft from exact-hash confirmation; it is not permission to choose SQL during implementation.

Normal actor-fact order is O -> A -> E -> selector CAS -> revision F last. Agent is O -> A -> E -> Agent F.
Asset is O -> A -> E -> children -> #53 F last inside one candidate savepoint. Configuration is O -> A ->
refs -> E -> #51 C/F last, whose external AFTER trigger performs the sole Agent CAS. Session is the special
O -> A -> Session -> Transcript genesis -> Workspace genesis -> PSE -> SESSION_LAZY -> allocator -> E ->
binding F last order, wholly executed by B1.

The ordered random-id classifier is mandatory and exhaustive. Its set is every handle-pre-minted random id:
operation, action-specific target/F identity, assertion, audit, **trace**, and any route-specific random id.
Each fixed global query examines every owner column and every reverse-binding position for that id domain;
`trace_id` is not merely compared inside an otherwise selected graph.

1. all current-handle ids clean absent;
2. exact current-handle complete graph;
3. any colliding id, with every collision belonging to complete internally valid foreign graphs, is
   `ID_COLLISION` regardless of foreign bytes/claims; and
4. every remaining partial/mixed/impossible presence is corruption.

Only after set 1 may configuration inspect a valid foreign version winner as revision loss or assets inspect
byte-identical/same-digest-different-byte content. A trace collision in a complete internally valid foreign
graph is `ID_COLLISION`; a trace present in a partial, mixed, or impossible owner/reverse graph is corruption.
Both precede revision/content classification. Invalid MAC/binding fails before SQL as `INVALID_INPUT` and is
never a lookup oracle.

Current-handle verification and historical stored-fact verification are non-interchangeable. The two
purpose-operation modules type-import `RegistryStoredAssetPublicationFactV12`,
`RegistryStoredConfigurationPublicationFactV12`, and the single-row
`RegistryStoredActorFactIntegrityPortV12` directly from the shared R API owner; this annex does not alias or
redeclare their members. Historical content hits, configuration resolution, and the purpose owners' private
reopen paths submit complete stored facts through that port. They never synthesize a signed current handle,
call `RegistryActorFactIntegrityPortV12` as a substitute, or expose a purpose scanner.

At exact-complete composition, B4 receives exactly the type-only roles
`RegistryStoredActorFactAggregateReopenPortV12`, `RegistryAgentAssetReopenPortV12`, and
`RegistryAgentConfigurationReopenPortV12`. Their one void assertion methods remain their shared/operational
sole-owner bytes and are not structurally redeclared here. B4 receives neither
`RegistryStoredActorFactIntegrityPortV12` nor either single-row stored-fact method, purpose scanner, purpose
SQL, database handle, or result row. R's aggregate-only port closes over the two factory-private purpose
scanners only at exact-complete composition.

Completed reopen scans all scopes, validates raw bytes/bigints/codecs/dense revision history/O-A-E-F reverse
totality/B8 descendants/Session binding-last completeness, and executes zero DML. Asset reopen owns no
incoming configuration refs; configuration/global reopen owns outgoing refs, preserving an acyclic verifier
DAG. It returns no public query capability.

## 9. Complete RED-first evidence matrix

No test or package edit is authorized by this draft. A later confirmed annex must require these gates with
zero skip/todo on Node `DatabaseSync` and `better-sqlite3`:

### 9.1 Physical/schema and owner gates

- exact 17-table/column/key/FK/check/trigger/index SQL bytes, order, normalized SQL, autoindex domains,
  BINARY collations, `STRICT, WITHOUT ROWID`, no extra object, and rollback after every install ordinal;
- missing/extra/reordered/case/TEMP/attached/database-list-shadow/rowid/default/generated/index/FK-timing/
  CHECK/trigger-target mutations;
- every PK/UNIQUE conflict spelling and every same-value/changing UPDATE/DELETE under recursive triggers ON
  and OFF, with original bytes preserved;
- #54 current gate wholesale plus the later same-strength expanded importer/root gate; exact exclusion of
  historical Registry/schema/codec/facade, copied bytes, alias/dynamic/CJS/Worker/VM/child/native/data loader,
  extension, raw opener, generic SQL, and incompatible driver paths; and
- exact joint R/B2 interface digest, private one-way R->B1 port, sole cross-guard owner, and one canonical
  deployable-root inventory hash.

### 9.2 B7 crypto and capability gates

- two independent encoders reproduce both vectors' keys, full messages, HMACs, and tokens without production
  constants/helpers;
- root 31/32/33, one-use/forged/cross-module/cross-factory, changed root, #54/OIDC cross-root negatives, and
  no inspectable root/derived key;
- claims/request truncation, concatenation, boundary shift, byte change with same stub digest,
  noncanonical base64url, alternate pad bits, extra dot, wrong prefix/domain/key, request/handle swap, and
  claims reordering or trace-id substitution all fail before SQL;
- exact 32,768/32,769 claim and 67,108,864/67,108,865 request boundaries with bounded-before-copy behavior;
- cursor list/scope/session/Actor/page-size/boundary/time mutation, 15-minute expiry, auth-expiry minimum,
  wrong-domain write/cursor swap, and no decoded-claim error leakage; and
- frozen null-prototype/factory-private capabilities, token forgery/replay/cross-factory/detached calls, fresh
  byte copies, and post-import intrinsic mutation controls.

### 9.3 Authorization, writers, races, and recovery

- request/service provenance rejection before parsing, entropy, time, SQL, or DML;
- `prepareCreateSession` performs zero DML and returns only `RegistryPreparedWriteResultV12`; spies prove it
  never constructs, issues, retains, transfers, serializes, or returns a Session-genesis request/capability;
- `commitCreateSession` invokes the Session request issuer zero times before provenance, recanonicalization,
  exact handle verification, and current authorization all succeed; then it invokes the issuer exactly once
  and the B1 port exactly once, in that order, without exposing or retaining either object;
- copied/serialized/reconstructed/cross-factory/reused Session request capabilities reject before B1 SQL;
  the first port-call attempt consumes the capability on success, synchronous throw, rejection, and unknown
  outcome, while any later commit repeats all current gates and mints a distinct fresh capability;
- current #54 session/Actor/issuer/expiry/revocation/subject checks; ACTOR/GROUP/ROLE deterministic precedence;
  distinct admission/admin groups and service-principal-not-human controls;
- all nine O/A/E/F arms: omit/swap/duplicate each node, wrong action/fact kind/scope/id/revision/service/time,
  actor-fact A-only COMMIT failure, and positive three-action B2 consumable controls;
- flip each of the 36 nullable O and 17 nullable E fields independently from its matrix P/N requirement,
  exercise both `R0/R1` and `C0/C1` sub-arms, select zero/two/wrong F-edge columns, and attempt both
  `INTERACTION_POLICY_MANAGE` cross-arm closures;
- eleven independently recoverable bootstrap writes, zero browser wizard authority, and exact seed 12-row
  distinction;
- policy absent+REVOKED NOT_FOUND, expected-revision mismatch precedence, same revision/state zero-DML
  UNCHANGED, exact `r+1`, dense histories, and replay after later revision;
- B8 recursive-trigger ON/OFF, CAS-zero, second CAS, every forbidden Agent field update, C/E swap, dense
  C1->Cn descendant success, gap/swap/wrong arithmetic/immutable drift corruption, and clean-id foreign winner;
- asset exact hit zero O/A/E/F/commit-time DML, new causal publication, same/different-content races,
  convergence without causal proof, and clean-random-id same-digest/different-canonical-byte classification
  as `ROLLED_BACK_CONTENT_DIGEST_COLLISION` followed only after fresh authorization by
  `CONTENT_DIGEST_COLLISION`, with no old-handle retry;
- every one of the eight internal outcomes across every applicable writer family, every impossible
  family/outcome pair, expired/current handle, unchanged/changed precondition, revoked disclosure, and exact
  public record property order from section 7;
- fault/kill before/after every O/A/E/selector/revision/child/ref/F/CAS/binding/COMMIT/delivery boundary;
  exact rollback or exact complete graph only; and
- real-process collisions for O/target/A/E/trace and every owner/reverse-binding position, with complete
  foreign trace occupation winning `ID_COLLISION` and partial trace occupation winning corruption before
  revision/content inspection; revoke while lock waits, stale CAS, bigint sentinel
  `9007199254740993`, INT64 exhaustion, unknown COMMIT, process restart, expired complete replay, absent expired
  refusal, and auth-free classification followed by independently denied disclosure.

### 9.4 Reads, pagination, reopen, and review

- every semantic column's wrong storage class, malformed UTF-8, BOM, NUL, noncanonical JSON/digest/id, shared/
  resizable/detached/proxied view, and bigint-domain corruption;
- ascending BINARY keyset pages, 1/default-50/100/101, at most `pageSize+1`, insert above/below boundary,
  revoke between pages, null terminal cursor, `consistency: "LIVE"`, and no offset/total/snapshot state;
- fixed projection/no-leakage tests: only `ADMIN_AGENT_READ` current-config bootstrap is public; no asset
  reader/list or global collision/corruption oracle escapes;
- all-scope reopen detects every strict subset, swapped valid graph, orphan, invalid seed XOR, non-dense
  history, B8 pointer chain, and Session genesis defect while before/after database hashes prove zero DML; and
- after the final byte: every #49-#54 gate, PSE/proof/route prerequisites, typecheck, scoped diff, current-byte
  source-owner review, independent P0-P3 review, and mandatory Fable review.

## 10. Boss-visible exact choices and current blockers

The next complete annex/confirmation must surface these choices as one coupled exact-byte branch:

1. accept or revise the candidate `rwo_` and `cnv_` id domains;
2. accept or revise the 17-table order and every candidate column order in section 4;
3. accept or revise profile creation-attribution fields;
4. accept or revise O's typed prestate/result columns, raw32 derived digest, 64-MiB request cap, fact-edge
   columns, and per-arm uniqueness mechanism;
5. accept or revise assertion/audit duplicated explanation columns versus parent-only joins;
6. accept or revise the org seed-vs-actor physical XOR columns;
7. accept or revise Agent/Session local status as ACTIVE-only while archive matrices remain disabled;
8. accept the full-C triple on Session birth rather than version alone;
9. accept or revise the 71 trigger names/families and then freeze every event/timing/`UPDATE OF`/WHEN/body/
   RAISE byte; only the inherited B8 `AFTER INSERT` cutline is currently event-literal;
10. accept the B7 v1 HKDF infos/domains, `rwh1_`/`rcu1_` grammar, caps, vectors, and action/cursor claim codecs;
11. accept the canonical request envelope domains/property order and closed result/error property order;
12. realize and pin the six joint R/B2 owner records/source hashes and final digest postimage;
13. pin the one-way R->B1 capability/result and binding-last guard postimage;
14. select and pin the sole three-trigger cross-guard module path/body; and
15. select and pin the one canonical deployable-root inventory/hash.

Items 12-15 are external blockers. This draft must not be presented for exact-hash acceptance until their
pins exist and the complete literal SQL/query/API bytes replace the conditional descriptions. Concrete
secret adapters, archive, capacity, login audit, OIDC, HTTP/UI/CLI, global manifest/initializer/opener, Docker
product preview, and Firecracker remain outside even that later confirmation.

## 11. Adversarial review disposition

The draft attacks the likeliest failures before handoff:

1. **Invented independence:** joint R/B2, R/B1, cross-guard, and root-catalog bytes are explicitly
   conditional/blocked rather than silently owned here.
2. **Digest-only retry:** write HMAC directly frames exact canonical request bytes; O retains them and replay
   raw-compares them. Digest is derived lookup evidence only.
3. **Durable intent cleanup race:** prepare is stateless and returns only the durable handle; it retains no
   Session request/capability. O exists only inside the product transaction, completed operations are
   permanent for Alpha, and there is no ISSUED row or cleanup worker.
4. **Current pointer as result:** results use O/A/exact F; B8 accepts dense later descendants and never
   requires C1 to remain current.
5. **Actor assertion dual closure:** actor-fact actions cannot commit without O/E/F; only the three joint B2
   actions may remain assertion-only before consumption.
6. **Service spelling as authentication:** every entry requires factory-private authenticated service
   context; the retained namespace row supplies vocabulary only.
7. **Session dual writer/lifetime leak:** R owns public auth/prepare and table parents; prepare returns no
   genesis object. After every current commit gate, R freshly issues one single-use capability and immediately
   calls private B1; the first attempted call invalidates it on every result. B1 alone owns genesis DML,
   unknown outcome, reopen, and binding-last cross-SCC guard.
8. **Asset convergence/collision collapse:** `CONTENT_EXISTS` never claims this operation published it, while
   same digest with unequal canonical bytes has its own non-retryable internal/public error path.
9. **Trace treated as decoration:** trace is in the global random-id partition, fixed query/reopen catalog,
   collision precedence, reverse-position scan, and RED matrix.
10. **Nullable cross-arm closure:** the two complete nine-row O/E matrices assign every nullable typed field
    and exactly one F edge; the two interaction-policy fact kinds cannot close each other.
11. **Result placeholder drift:** Agent and conversation create/replay records have exact local fields and
    property order; Session, asset, and configuration records are type-only shared-owner imports, and every
    internal outcome has an exhaustive authorized mapping.
12. **Trigger exactness bluff:** 71 freezes only names/count/families; unfrozen event/timing/body bytes are
    explicitly excluded except the inherited B8 `AFTER INSERT` cutline.
13. **Manifest-count bluff:** the 71-trigger local inventory is mechanically shown, while external/imported
   owners remain excluded and no global object count or digest is claimed.
14. **Research sold as product:** status, exclusions, missing literal SQL, and staged confirmation gates keep
    this at zero implementation/global/OIDC/UI/Fable/product credit.

Current author disposition:

```text
PARTIAL_EXACT_CANDIDATE_READY_FOR_INDEPENDENT_RE_REVIEW
P0: 0 known principle conflicts
P1: 4 external closure blockers (joint R/B2, R/B1, cross-guard owner, deployable-root catalog)
P2: 11 candidate literal-choice groups still requiring exact-byte review/Boss confirmation
P3: 0 known editorial-only defects after self-review
```

This is not the final exact-hash packet and must not authorize RED or implementation.
