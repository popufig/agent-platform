# Successor Registry/Admin literal-exact annex draft

**Status:** `[U] RESEARCH-ONLY CURRENT-BYTE COMPLETION WORKING POSTIMAGE / ACCEPTED C1-C9 INPUT /
NOT FROZEN / NO CROSS-PIN / DO NOT IMPLEMENT`.

This file is the sole proposed literal R-schema/API/B7 successor to the accepted coupled-choice and
Alternative-N correction packets. It creates no production, test, package, generated, catalog, initializer,
opener, route, UI, CLI, Connection, token-adapter, whitelist, deployment, compatibility, or product authority.
The three future source paths remain candidates only:

```text
skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts
skeleton/runtime/src/platform/registry-admin-policy-v12.ts
skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts
```

The shared constraint grammar correction and the coupled literal-completion branch are accepted, receipt-
pinned research authority. This file still deliberately has no final file hash, no realized shared digest,
and no downstream cross-pin until all three complete source preimages, their derived hashes, and the required
dual-driver/crypto evidence pass independent current-byte review. The SQL and source below remain one local
candidate whose bytes may change only through explicit rehash, semantic diff, review, and confirmation.

## 1. Authority pins and invalidation

Snapshot: 2026-08-20, intentionally dirty shared worktree.

| Input | SHA-256 | Role |
|---|---|---|
| prerequisite umbrella | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | accepted research drafting authority |
| umbrella acceptance receipt | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | acceptance evidence |
| shared interface/source-owner exact draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | conditional 15-group/71-slot predecessor grammar |
| successor Registry/Admin exact draft | `5151d8424c58849d4a02e61e4a19e1ecc8eff60f4a0b5b570d799fdd5249db01` | selected 17-table/71-family/API/B7 predecessor |
| operational exact draft | `2b98e0e0eecce3eaff1817f8a66ed29f8ac645f15b7b26ae3de29bb720d3a226` | conditional operation semantics and fixed SQL |
| accepted coupled-choice packet | `f4e6b56f8466109bdae78ae6969b8cd9a79a16c7549315f7b0923833aca3555a` | selected paths and next research outputs |
| coupled-choice receipt | `402a0e04e36eab487845ca52a1c2e44607a35617f8b9cc8c97334a9400fb0f61` | acceptance evidence |
| corrected Alternative-N packet | `18f5d3286806368571f8647e0dc9b99b7beac0537d5f418ef7e1fee36db59c32` | accepted corrected whole branch |
| corrected acceptance receipt | `282417bd671a08866c6ae4d2c7cdfc629538d91bae1610eec427a7533b024eca` | correction acceptance evidence |
| accepted CHECK_PREDICATE grammar packet | `720e053132de32167b3308990de4687d2c7a7ddcb24e84df8c4287d472879cc2` | accepted closed grammar correction |
| CHECK_PREDICATE acceptance receipt | `0b5354db3651a1276150c2508a46656b5066a9124217050423a5602730f12fca` | acceptance evidence |
| accepted literal-completion choice packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | accepted coupled C1-C9 research drafting authority |
| literal-completion acceptance receipt | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | acceptance evidence and ordered-continuation authority |
| accepted #51 configuration-C source | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | unchanged external parent bytes |
| accepted #53 Agent-asset source | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | unchanged external parent bytes |
| accepted #54 identity-ingress source | `cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd` | retained request/auth-session/Actor provenance |

Authority order remains core principles -> latest accepted decision -> non-conflicting live route spec ->
falsified exclusions -> accepted prerequisite/coupled/correction/completion packets plus receipts -> hash-
pinned non-conflicting detail -> a later separately confirmed literal postimage. Any load-bearing drift
invalidates only its dependents; the response is rehash, semantic diff, independent review, and staged
reconfirmation, never compatibility code.

## 2. Exact local object and shared-boundary inventory

The local schema object stream is exactly 89 objects: 17 tables, one index, then 71 triggers. Every table is
`STRICT, WITHOUT ROWID`. There is no view, virtual table, implicit marker, seed row, completion S, generic
closure table, extra index, or fourth cross-guard.

The table order is exactly:

```text
01 web_registry_request_key_profiles
02 web_registry_write_operations
03 platform_actor_assertions
04 platform_actor_audit_events
05 platform_org_admin_action_grants
06 platform_org_admin_action_grant_revisions
07 platform_agents
08 platform_agent_admin_action_grants
09 platform_agent_admin_action_grant_revisions
10 web_conversations
11 web_conversation_revisions
12 web_conversation_agents
13 web_conversation_agent_revisions
14 web_interaction_action_grants
15 web_interaction_action_grant_revisions
16 platform_sessions
17 web_session_bindings
```

Object 18 is the sole application index
`web_session_bindings_conversation_agent_list` over the exact ascending BINARY key
`(org_id, application_id, installation_id, conversation_id, agent_id, session_id)`.

### 2.1 Corrected assertion projection and CHECK_PREDICATE records

The exact assertion projection is:

```text
assertion_id,
org_id, application_id?, installation_id?, auth_session_id, actor_id,
write_operation_id?, action, authorization_plane, authorizing_action,
agent_id?, session_id?, conversation_id?,
matched_subject_kind, matched_subject_issuer, matched_subject_id,
authorization_revision,
conversation_revision?, conversation_agent_revision?, interaction_grant_revision?,
expected_target_revision?, expected_agent_row_version?,
trace_id, expires_at_ms, created_at_ms
```

The corresponding shared projection records are exact and use zero-based ordinal order:

| Ordinal | Column | Affinity | Collation | Nullability |
|---:|---|---|---|---|
| 0 | `assertion_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 1 | `org_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 2 | `application_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 3 | `installation_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 4 | `auth_session_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 5 | `actor_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 6 | `write_operation_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 7 | `action` | `TEXT` | `BINARY` | `NOT_NULL` |
| 8 | `authorization_plane` | `TEXT` | `BINARY` | `NOT_NULL` |
| 9 | `authorizing_action` | `TEXT` | `BINARY` | `NOT_NULL` |
| 10 | `agent_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 11 | `session_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 12 | `conversation_id` | `TEXT` | `BINARY` | `NULLABLE` |
| 13 | `matched_subject_kind` | `TEXT` | `BINARY` | `NOT_NULL` |
| 14 | `matched_subject_issuer` | `TEXT` | `BINARY` | `NOT_NULL` |
| 15 | `matched_subject_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 16 | `authorization_revision` | `INTEGER` | empty | `NOT_NULL` |
| 17 | `conversation_revision` | `INTEGER` | empty | `NULLABLE` |
| 18 | `conversation_agent_revision` | `INTEGER` | empty | `NULLABLE` |
| 19 | `interaction_grant_revision` | `INTEGER` | empty | `NULLABLE` |
| 20 | `expected_target_revision` | `INTEGER` | empty | `NULLABLE` |
| 21 | `expected_agent_row_version` | `INTEGER` | empty | `NULLABLE` |
| 22 | `trace_id` | `TEXT` | `BINARY` | `NOT_NULL` |
| 23 | `expires_at_ms` | `INTEGER` | empty | `NOT_NULL` |
| 24 | `created_at_ms` | `INTEGER` | empty | `NOT_NULL` |

The future `R_ASSERTION_PARTITION.constraint_signatures` complete candidate has eight entries. The currently
lawful structural baseline is six: primary key, nullable unique write-operation id, and the four corrected
FKs. The accepted grammar-repair direction adds exactly these two independent narrow predicates:

| Ordinal | Exact constraint id | Kind | Ordered local columns | Remote / timing |
|---:|---|---|---|---|
| 0 | `platform_actor_assertions_pk` | `PRIMARY_KEY` | `assertion_id` | empty / `NONE` |
| 1 | `platform_actor_assertions_write_operation_id_uq` | `UNIQUE` | `write_operation_id` | empty / `NONE` |
| 2 | `platform_actor_assertions_auth_session_fk` | `FOREIGN_KEY` | `auth_session_id` | `web_auth_sessions(auth_session_id)` / `IMMEDIATE` |
| 3 | `platform_actor_assertions_actor_fk` | `FOREIGN_KEY` | `org_id, actor_id` | `platform_actor_identities(org_id, actor_id)` / `IMMEDIATE` |
| 4 | `platform_actor_assertions_installation_scope_fk` | `FOREIGN_KEY` | `org_id, application_id, installation_id` | `web_application_installations(org_id, application_id, installation_id)` / `IMMEDIATE` |
| 5 | `platform_actor_assertions_conversation_scope_fk` | `FOREIGN_KEY` | `org_id, application_id, installation_id, conversation_id` | `web_conversations(org_id, application_id, installation_id, conversation_id)` / `DEFERRED` |
| 6 | `platform_actor_assertions_action_target_scope_matrix` | `CHECK_PREDICATE` | `application_id, installation_id, action, authorization_plane, conversation_id` | empty / `NONE` |
| 7 | `platform_actor_assertions_retained_policy_revision_matrix` | `CHECK_PREDICATE` | `action, conversation_revision, conversation_agent_revision, interaction_grant_revision` | empty / `NONE` |

Every entry has local table `platform_actor_assertions`. Ordinals 0-5 have empty semantic arm and predicate
hash; ordinals 6-7 have the exact semantic arms and current candidate predicate hashes below. This is the
complete base-six-plus-two order: a ninth entry, a reordered base signature, or a second representation in
`R_ASSERTION_PARENT` is invalid.

| constraint id | semantic arm | ordered local columns | exact predicate bytes | candidate SHA-256 |
|---|---|---|---:|---|
| `platform_actor_assertions_action_target_scope_matrix` | `ASSERTION_ACTION_TARGET_SCOPE_MATRIX` | `application_id, installation_id, action, authorization_plane, conversation_id` | 1,843 | `5930d8a65a4d6d87dd97ad077ee869959418b0b254a9f4a7faf3d268f61df515` |
| `platform_actor_assertions_retained_policy_revision_matrix` | `ASSERTION_RETAINED_POLICY_REVISION_MATRIX` | `action, conversation_revision, conversation_agent_revision, interaction_grant_revision` | 1,888 | `1e7263d4c80550516574e49dfd5672071f5f01796a4c0923a04e71c794777373` |

Both have empty remote projections and timing `NONE`. The displayed working hashes cover exactly the raw
UTF-8 span after each named `CHECK (` through the byte before its balanced closing `)`—including the leading
LF and trailing LF plus two spaces, excluding the name and outer parentheses. They were captured with the
selected closed five-state lexer and independently require revalidation after grammar-packet acceptance.
`CHECK_XOR` remains B2-only and is not widened or reused. The first predicate represents
the accepted twelve conceptual action/fact rows; its two `INTERACTION_POLICY_MANAGE` fact rows deliberately
share one physical scope shape and are distinguished by the second predicate plus the actor-fact closure arm.

The corrected projection and two added constraint signatures change the surrounding partition record but
not its kind-specific owned payload. That exact accepted preimage remains 1,309 bytes and its SHA-256 is:

```text
R_ASSERTION_PARTITION.owned_payload_sha256 =
80d37559e78712307d1cadb5d54039ae24b6a8c47d8707f51d31848ad6f0c447
```

Independent Node and Python encoders reproduced it from the fixed domain, raw 32-byte action-partition hash,
the canonical nine-kind vector, canonical nine-audit-action vector, and canonical nine closure-arm vector.
This value is neither the future partition-record digest nor the parent schema-object payload or source hash.

The exact closure-arm vector used above remains byte-sorted by `(action, fact_kind, audit_action)` and is:

```text
AGENT_ADMIN_GRANT_MANAGE|AGENT_GRANT_REVISION|AGENT_ADMIN_GRANT_CHANGED|O_A_E_F
AGENT_CREATE|AGENT|AGENT_CREATED|O_A_E_F
ASSET_PUBLISH|ASSET|ASSET_PUBLISHED|O_A_E_F
CONFIG_PUBLISH|CONFIGURATION|CONFIG_PUBLISHED|O_A_E_F
CONVERSATION_MANAGE|CONVERSATION_REVISION|CONVERSATION_CHANGED|O_A_E_F
INTERACTION_POLICY_MANAGE|CONVERSATION_AGENT_REVISION|CONVERSATION_AGENT_CHANGED|O_A_E_F
INTERACTION_POLICY_MANAGE|INTERACTION_GRANT_REVISION|INTERACTION_GRANT_CHANGED|O_A_E_F
ORG_ADMIN_GRANT_MANAGE|ORG_GRANT_REVISION|ORG_ADMIN_GRANT_CHANGED|O_A_E_F
SESSION_CREATE|SESSION_BINDING|SESSION_CREATED|O_A_E_F
```

Each encoded arm is four separately framed text fields; the visible separators above are display-only. The
four schema-module canonical arrays in section 6.1 use the same accepted literal-byte order rather than
writer-flow order. Their actor-fact plus consumable action arrays independently reproduce the 302-byte
action-partition preimage and exact `2532d876...a046` hash.

The corrected FK signatures are:

```text
auth_session_id
  -> web_auth_sessions(auth_session_id) IMMEDIATE
org_id, actor_id
  -> platform_actor_identities(org_id, actor_id) IMMEDIATE
org_id, application_id, installation_id
  -> web_application_installations(org_id, application_id, installation_id) IMMEDIATE nullable
org_id, application_id, installation_id, conversation_id
  -> web_conversations(org_id, application_id, installation_id, conversation_id) DEFERRED nullable
```

The assertion uses the single-column auth-session parent; request application/installation provenance stays
in retained #54 and non-null O. No assertion column duplicates request provenance.

### 2.2 Conditional peer imports

The six joint R/B2 records, joint id, and action-partition hash remain exactly:

```text
R_ASSERTION_B2_CONSUMPTION_V1
R_ASSERTION_PARTITION
B2_CONSUMPTION_TABLE
B2_REVERSE_RESUME_MUTATION
B2_REVERSE_STEERING_EVENT
B2_REVERSE_TREE_MUTATION
B2_REVERSE_TURN_MUTATION
2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046
```

The future B2 and B1 owner paths/source bytes are not guessed here. R owns no B2 consumption DML or reverse
trigger and no B1 Session-genesis DML, transaction, classifier, transcript/workspace/PSE/allocator SQL, or
binding-last cross-SCC guard. The three external operation cross-guards stay solely owned by
`skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts`; their SQL/source hashes are
not copied into this file.

## 3. Seventeen literal table candidates and one index

Each fenced payload in this section is the exact JavaScript SQL-string value candidate: the fence markers and
the terminating Markdown line break are excluded. Install order is fence order.

### 3.1 `web_registry_request_key_profiles`

```sql
CREATE TABLE web_registry_request_key_profiles (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  registry_request_key_verifier BLOB NOT NULL CHECK (typeof(registry_request_key_verifier) = 'blob' AND length(registry_request_key_verifier) = 32),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_by_service_principal_id") = 'text' AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("created_by_service_principal_id", char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_trace_id") = 'text' AND length(CAST("created_trace_id" AS BLOB)) = 26 AND instr("created_trace_id", char(0)) = 0 AND substr("created_trace_id", 1, 4) = 'trc_' AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT, WITHOUT ROWID
```

### 3.2 `web_registry_write_operations`

```sql
CREATE TABLE web_registry_write_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("operation_id") = 'text' AND length(CAST("operation_id" AS BLOB)) = 26 AND instr("operation_id", char(0)) = 0 AND substr("operation_id", 1, 4) = 'rwo_' AND substr("operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("actor_id") = 'text' AND length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  fact_kind TEXT COLLATE BINARY NOT NULL CHECK (fact_kind IN ('AGENT','ORG_GRANT_REVISION','AGENT_GRANT_REVISION','CONFIGURATION','ASSET','CONVERSATION_REVISION','CONVERSATION_AGENT_REVISION','INTERACTION_GRANT_REVISION','SESSION_BINDING')),
  canonical_request_bytes BLOB NOT NULL CHECK (typeof(canonical_request_bytes) = 'blob' AND length(canonical_request_bytes) BETWEEN 1 AND 67108864),
  canonical_request_digest BLOB NOT NULL CHECK (typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32),
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("assertion_id" AS BLOB)) = 26 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("executor_service_principal_id") = 'text' AND length(CAST("executor_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("executor_service_principal_id", char(0)) = 0),
  issued_at_ms INTEGER NOT NULL CHECK (typeof(issued_at_ms) = 'integer' AND issued_at_ms BETWEEN 0 AND 9223372036854775807),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  committed_at_ms INTEGER NOT NULL CHECK (typeof(committed_at_ms) = 'integer' AND committed_at_ms BETWEEN 0 AND 9223372036854775807),
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  target_admin_action TEXT COLLATE BINARY,
  target_interaction_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  desired_status TEXT COLLATE BINARY CHECK (desired_status IS NULL OR desired_status IN ('ACTIVE','REVOKED')),
  expected_revision INTEGER CHECK (expected_revision IS NULL OR (typeof(expected_revision) = 'integer' AND expected_revision BETWEEN 1 AND 9223372036854775807)),
  resulting_revision INTEGER CHECK (resulting_revision IS NULL OR (typeof(resulting_revision) = 'integer' AND resulting_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_current_config_version INTEGER CHECK (expected_agent_current_config_version IS NULL OR (typeof(expected_agent_current_config_version) = 'integer' AND expected_agent_current_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_next_config_version INTEGER CHECK (expected_agent_next_config_version IS NULL OR (typeof(expected_agent_next_config_version) = 'integer' AND expected_agent_next_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_display_name TEXT COLLATE BINARY,
  expected_agent_status TEXT COLLATE BINARY CHECK (expected_agent_status IS NULL OR expected_agent_status = 'ACTIVE'),
  expected_agent_creator_actor_id TEXT COLLATE BINARY,
  expected_agent_creator_assertion_id TEXT COLLATE BINARY,
  expected_agent_creator_trace_id TEXT COLLATE BINARY,
  expected_agent_created_at_ms INTEGER CHECK (expected_agent_created_at_ms IS NULL OR (typeof(expected_agent_created_at_ms) = 'integer' AND expected_agent_created_at_ms BETWEEN 0 AND 9223372036854775807)),
  expected_agent_updated_at_ms INTEGER CHECK (expected_agent_updated_at_ms IS NULL OR (typeof(expected_agent_updated_at_ms) = 'integer' AND expected_agent_updated_at_ms BETWEEN 0 AND 9223372036854775807)),
  config_version INTEGER CHECK (config_version IS NULL OR (typeof(config_version) = 'integer' AND config_version BETWEEN 1 AND 9223372036854775807)),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY CHECK (asset_digest IS NULL OR (length(CAST(asset_digest AS BLOB)) = 64 AND instr(asset_digest, char(0)) = 0 AND asset_digest NOT GLOB '*[^0-9a-f]*')),
  agent_fact_assertion_id TEXT COLLATE BINARY,
  org_grant_fact_operation_id TEXT COLLATE BINARY,
  agent_grant_fact_operation_id TEXT COLLATE BINARY,
  config_fact_assertion_id TEXT COLLATE BINARY,
  asset_fact_assertion_id TEXT COLLATE BINARY,
  conversation_fact_operation_id TEXT COLLATE BINARY,
  conversation_agent_fact_operation_id TEXT COLLATE BINARY,
  interaction_grant_fact_operation_id TEXT COLLATE BINARY,
  session_binding_fact_operation_id TEXT COLLATE BINARY,
  PRIMARY KEY (operation_id),
  UNIQUE (assertion_id),
  UNIQUE (audit_event_id),
  UNIQUE (agent_fact_assertion_id),
  UNIQUE (org_grant_fact_operation_id),
  UNIQUE (agent_grant_fact_operation_id),
  UNIQUE (config_fact_assertion_id),
  UNIQUE (asset_fact_assertion_id),
  UNIQUE (conversation_fact_operation_id),
  UNIQUE (conversation_agent_fact_operation_id),
  UNIQUE (interaction_grant_fact_operation_id),
  UNIQUE (session_binding_fact_operation_id),
  FOREIGN KEY (org_id, application_id, installation_id, auth_session_id, actor_id) REFERENCES web_auth_sessions(org_id, application_id, installation_id, auth_session_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (assertion_id) REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_fact_assertion_id) REFERENCES platform_agents(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_grant_fact_operation_id) REFERENCES platform_org_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_grant_fact_operation_id) REFERENCES platform_agent_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (config_fact_assertion_id) REFERENCES platform_agent_config_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (asset_fact_assertion_id) REFERENCES platform_agent_asset_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_fact_operation_id) REFERENCES web_conversation_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_agent_fact_operation_id) REFERENCES web_conversation_agent_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (interaction_grant_fact_operation_id) REFERENCES web_interaction_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (session_binding_fact_operation_id) REFERENCES web_session_bindings(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (issued_at_ms <= committed_at_ms AND committed_at_ms < expires_at_ms AND expires_at_ms - issued_at_ms BETWEEN 1 AND 300000),
  CHECK (instr(actor_id, char(0)) = 0 AND instr(assertion_id, char(0)) = 0 AND instr(audit_event_id, char(0)) = 0 AND instr(trace_id, char(0)) = 0 AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0)),
  CHECK (((subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL) OR (subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND typeof(subject_issuer) = 'text' AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND typeof(subject_id) = 'text' AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0)) IS TRUE),
  CHECK (
    (fact_kind = 'AGENT' AND authorizing_action = 'AGENT_CREATE' AND agent_id IS NOT NULL AND agent_fact_assertion_id IS NOT NULL AND agent_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ORG_GRANT_REVISION' AND authorizing_action = 'ORG_ADMIN_GRANT_MANAGE' AND org_grant_fact_operation_id IS NOT NULL AND org_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'AGENT_GRANT_REVISION' AND authorizing_action = 'AGENT_ADMIN_GRANT_MANAGE' AND agent_grant_fact_operation_id IS NOT NULL AND agent_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONFIGURATION' AND authorizing_action = 'CONFIG_PUBLISH' AND config_fact_assertion_id IS NOT NULL AND config_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ASSET' AND authorizing_action = 'ASSET_PUBLISH' AND asset_fact_assertion_id IS NOT NULL AND asset_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_REVISION' AND authorizing_action = 'CONVERSATION_MANAGE' AND conversation_fact_operation_id IS NOT NULL AND conversation_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_AGENT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND conversation_agent_fact_operation_id IS NOT NULL AND conversation_agent_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'INTERACTION_GRANT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND interaction_grant_fact_operation_id IS NOT NULL AND interaction_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'SESSION_BINDING' AND authorizing_action = 'SESSION_CREATE' AND session_binding_fact_operation_id IS NOT NULL AND session_binding_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL)
  )
) STRICT, WITHOUT ROWID
```

### 3.3 `platform_actor_assertions`

```sql
CREATE TABLE platform_actor_assertions (
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("assertion_id") = 'text' AND length(CAST("assertion_id" AS BLOB)) = 26 AND instr("assertion_id", char(0)) = 0 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY CHECK (application_id IS NULL OR (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0)),
  installation_id TEXT COLLATE BINARY CHECK (installation_id IS NULL OR (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY CHECK (write_operation_id IS NULL OR (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  authorization_plane TEXT COLLATE BINARY NOT NULL CHECK (authorization_plane IN ('ORG_ADMIN','AGENT_ADMIN','INTERACTION')),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  matched_subject_kind TEXT COLLATE BINARY NOT NULL CHECK (matched_subject_kind IN ('ACTOR','GROUP','ROLE')),
  matched_subject_issuer TEXT COLLATE BINARY NOT NULL,
  matched_subject_id TEXT COLLATE BINARY NOT NULL,
  authorization_revision INTEGER NOT NULL CHECK (typeof(authorization_revision) = 'integer' AND authorization_revision BETWEEN 1 AND 9223372036854775807),
  conversation_revision INTEGER CHECK (conversation_revision IS NULL OR (typeof(conversation_revision) = 'integer' AND conversation_revision BETWEEN 1 AND 9223372036854775807)),
  conversation_agent_revision INTEGER CHECK (conversation_agent_revision IS NULL OR (typeof(conversation_agent_revision) = 'integer' AND conversation_agent_revision BETWEEN 1 AND 9223372036854775807)),
  interaction_grant_revision INTEGER CHECK (interaction_grant_revision IS NULL OR (typeof(interaction_grant_revision) = 'integer' AND interaction_grant_revision BETWEEN 1 AND 9223372036854775807)),
  expected_target_revision INTEGER CHECK (expected_target_revision IS NULL OR (typeof(expected_target_revision) = 'integer' AND expected_target_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (auth_session_id) REFERENCES web_auth_sessions(auth_session_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (instr(actor_id, char(0)) = 0 AND (installation_id IS NULL OR instr(installation_id, char(0)) = 0) AND (write_operation_id IS NULL OR instr(write_operation_id, char(0)) = 0) AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0) AND instr(trace_id, char(0)) = 0),
  CHECK (created_at_ms < expires_at_ms AND expires_at_ms - created_at_ms BETWEEN 1 AND 300000),
  CHECK ((matched_subject_kind = 'ACTOR' AND matched_subject_issuer = '' AND matched_subject_id = actor_id) OR (matched_subject_kind IN ('GROUP','ROLE') AND typeof(matched_subject_issuer) = 'text' AND length(CAST(matched_subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_issuer, char(0)) = 0 AND typeof(matched_subject_id) = 'text' AND length(CAST(matched_subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_id, char(0)) = 0)),
  CHECK ((action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE') AND write_operation_id IS NOT NULL) OR (action IN ('SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND write_operation_id IS NULL)),
  CONSTRAINT platform_actor_assertions_action_target_scope_matrix CHECK (
    (action = 'AGENT_CREATE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ASSET_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_CREATE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
  ),
  CONSTRAINT platform_actor_assertions_retained_policy_revision_matrix CHECK (
    (action = 'AGENT_CREATE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ASSET_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NULL)
    OR (action = 'SESSION_CREATE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
  ),
  CHECK (
    (action IN ('AGENT_CREATE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND agent_id IS NOT NULL)
    OR (action IN ('ORG_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE') AND agent_id IS NULL)
  ),
  CHECK ((action IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NOT NULL) OR (action NOT IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NULL)),
  CHECK ((action IN ('ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE')) OR expected_target_revision IS NULL),
  CHECK ((action = 'CONFIG_PUBLISH' AND expected_agent_row_version IS NOT NULL) OR (action <> 'CONFIG_PUBLISH' AND expected_agent_row_version IS NULL)),
  CHECK (authorizing_action = action)
) STRICT, WITHOUT ROWID
```

### 3.4 `platform_actor_audit_events`

```sql
CREATE TABLE platform_actor_audit_events (
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_assertion_id" AS BLOB)) = 26 AND substr("actor_assertion_id", 1, 4) = 'asn_' AND substr("actor_assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_action TEXT COLLATE BINARY NOT NULL CHECK (audit_action IN ('AGENT_CREATED','ORG_ADMIN_GRANT_CHANGED','AGENT_ADMIN_GRANT_CHANGED','CONFIG_PUBLISHED','ASSET_PUBLISHED','CONVERSATION_CHANGED','CONVERSATION_AGENT_CHANGED','INTERACTION_GRANT_CHANGED','SESSION_CREATED')),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  actor_id TEXT COLLATE BINARY NOT NULL,
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  fact_revision INTEGER CHECK (fact_revision IS NULL OR (typeof(fact_revision) = 'integer' AND fact_revision BETWEEN 1 AND 9223372036854775807)),
  application_id TEXT COLLATE BINARY,
  installation_id TEXT COLLATE BINARY,
  conversation_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version BETWEEN 1 AND 9223372036854775807),
  configuration_digest TEXT COLLATE BINARY,
  resolved_bundle_digest TEXT COLLATE BINARY,
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY,
  policy_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  resulting_status TEXT COLLATE BINARY CHECK (resulting_status IS NULL OR resulting_status IN ('ACTIVE','REVOKED')),
  PRIMARY KEY (audit_event_id),
  UNIQUE (actor_assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK (instr(audit_event_id, char(0)) = 0 AND instr(actor_assertion_id, char(0)) = 0 AND instr(write_operation_id, char(0)) = 0),
  CHECK (
    (audit_action = 'AGENT_CREATED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ORG_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'AGENT_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONFIG_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ASSET_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NOT NULL AND asset_kind IS NOT NULL AND asset_digest IS NOT NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'CONVERSATION_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONVERSATION_AGENT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'INTERACTION_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'SESSION_CREATED' AND fact_revision IS NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
  )
) STRICT, WITHOUT ROWID
```

### 3.5-3.15 policy, Agent, and Web history tables

```sql
CREATE TABLE platform_org_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('ADMIN_AGENT_LIST','ADMIN_AGENT_READ','AGENT_CREATE','CONVERSATION_MANAGE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_org_admin_action_grant_revisions(org_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE platform_org_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY,
  changed_by_actor_id TEXT COLLATE BINARY,
  changed_by_actor_assertion_id TEXT COLLATE BINARY,
  changed_by_audit_event_id TEXT COLLATE BINARY,
  seeded_by_service_principal_id TEXT COLLATE BINARY,
  change_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("change_trace_id") = 'text' AND length(CAST("change_trace_id" AS BLOB)) = 26 AND instr("change_trace_id", char(0)) = 0 AND substr("change_trace_id", 1, 4) = 'trc_' AND substr("change_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_org_admin_action_grants(org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id),
  FOREIGN KEY (seeded_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK ((revision = 1 AND status = 'ACTIVE' AND write_operation_id IS NULL AND changed_by_actor_id IS NULL AND changed_by_actor_assertion_id IS NULL AND changed_by_audit_event_id IS NULL AND seeded_by_service_principal_id IS NOT NULL) OR (write_operation_id IS NOT NULL AND changed_by_actor_id IS NOT NULL AND changed_by_actor_assertion_id IS NOT NULL AND changed_by_audit_event_id IS NOT NULL AND seeded_by_service_principal_id IS NULL))
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE platform_agents (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  display_name TEXT COLLATE BINARY NOT NULL CHECK (typeof("display_name") = 'text' AND length(CAST("display_name" AS BLOB)) BETWEEN 1 AND 256 AND instr("display_name", char(0)) = 0),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  current_config_version INTEGER CHECK (current_config_version IS NULL OR (typeof(current_config_version) = 'integer' AND current_config_version BETWEEN 1 AND 9223372036854775807)),
  next_config_version INTEGER NOT NULL CHECK (typeof(next_config_version) = 'integer' AND next_config_version BETWEEN 1 AND 9223372036854775807),
  row_version INTEGER NOT NULL CHECK (typeof(row_version) = 'integer' AND row_version BETWEEN 1 AND 9223372036854775807),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_by_write_operation_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  updated_at_ms INTEGER NOT NULL CHECK (typeof(updated_at_ms) = 'integer' AND updated_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (created_by_write_operation_id),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (created_by_write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, agent_id, current_config_version) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((current_config_version IS NULL AND next_config_version = 1 AND row_version = 1 AND updated_at_ms = created_at_ms) OR (current_config_version IS NOT NULL AND next_config_version = current_config_version + 1 AND row_version > 1 AND updated_at_ms >= created_at_ms))
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE platform_agent_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('CONFIG_PUBLISH','INTERACTION_POLICY_MANAGE','ASSET_PUBLISH')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_agent_admin_action_grant_revisions(org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE platform_agent_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_agent_admin_action_grants(org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE web_conversations (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("conversation_id" AS BLOB)) = 26 AND instr("conversation_id", char(0)) = 0 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, current_revision) REFERENCES web_conversation_revisions(org_id, application_id, installation_id, conversation_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE web_conversation_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE web_conversation_agents (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, current_revision) REFERENCES web_conversation_agent_revisions(org_id, application_id, installation_id, conversation_id, agent_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE web_conversation_agent_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE web_interaction_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_SELECT','SESSION_CREATE','SESSION_LIST','SESSION_OPEN','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES web_interaction_action_grant_revisions(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID
```

```sql
CREATE TABLE web_interaction_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES web_interaction_action_grants(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID
```

### 3.16 `platform_sessions`

```sql
CREATE TABLE platform_sessions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  session_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("session_id" AS BLOB)) = 26 AND instr("session_id", char(0)) = 0 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  title TEXT COLLATE BINARY CHECK (title IS NULL OR (typeof("title") = 'text' AND length(CAST("title" AS BLOB)) BETWEEN 1 AND 512 AND instr("title", char(0)) = 0)),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  created_config_version INTEGER NOT NULL CHECK (created_config_version BETWEEN 1 AND 9223372036854775807),
  created_configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_configuration_digest AS BLOB)) = 64 AND instr(created_configuration_digest, char(0)) = 0 AND created_configuration_digest NOT GLOB '*[^0-9a-f]*'),
  created_resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_resolved_bundle_digest AS BLOB)) = 64 AND instr(created_resolved_bundle_digest, char(0)) = 0 AND created_resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (created_by_actor_assertion_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, created_config_version, created_configuration_digest, created_resolved_bundle_digest) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES web_session_bindings(org_id, agent_id, session_id) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID
```

### 3.17 `web_session_bindings`

```sql
CREATE TABLE web_session_bindings (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id)
) STRICT, WITHOUT ROWID
```

### 3.18 sole index

```sql
CREATE INDEX web_session_bindings_conversation_agent_list
ON web_session_bindings(
  org_id COLLATE BINARY ASC,
  application_id COLLATE BINARY ASC,
  installation_id COLLATE BINARY ASC,
  conversation_id COLLATE BINARY ASC,
  agent_id COLLATE BINARY ASC,
  session_id COLLATE BINARY ASC
)
```

### 3.19 Mechanical structural cross-check

The section-3 SQL remains the normative spelling and declaration order. An independent depth-aware
table-body scan extracted every physical column, primary/unique key, FK target/timing token, and CHECK from
those exact bytes; both drivers then reproduced the same column/key/FK/check totals from the installed
catalog. `U` excludes the primary key. `I/D` is the number of immediate/deferred FK signatures in source
declaration order:

| table | columns | exact primary key | U | FK I/D | CHECK |
|---|---:|---|---:|---:|---:|
| `web_registry_request_key_profiles` | 7 | `org_id,application_id,installation_id` | 0 | 2/0 | 7 |
| `web_registry_write_operations` | 53 | `operation_id` | 11 | 2/11 | 38 |
| `platform_actor_assertions` | 25 | `assertion_id` | 1 | 3/1 | 33 |
| `platform_actor_audit_events` | 26 | `audit_event_id` | 2 | 4/0 | 13 |
| `platform_org_admin_action_grants` | 6 | `org_id,action,subject_kind,subject_issuer,subject_id` | 0 | 0/1 | 5 |
| `platform_org_admin_action_grant_revisions` | 14 | `org_id,action,subject_kind,subject_issuer,subject_id,revision` | 3 | 6/0 | 5 |
| `platform_agents` | 13 | `org_id,agent_id` | 2 | 3/1 | 10 |
| `platform_agent_admin_action_grants` | 7 | `org_id,agent_id,action,subject_kind,subject_issuer,subject_id` | 0 | 1/1 | 4 |
| `platform_agent_admin_action_grant_revisions` | 14 | `org_id,agent_id,action,subject_kind,subject_issuer,subject_id,revision` | 3 | 5/0 | 3 |
| `web_conversations` | 5 | `org_id,application_id,installation_id,conversation_id` | 0 | 1/1 | 2 |
| `web_conversation_revisions` | 12 | `org_id,application_id,installation_id,conversation_id,revision` | 3 | 5/0 | 3 |
| `web_conversation_agents` | 6 | `org_id,application_id,installation_id,conversation_id,agent_id` | 0 | 2/1 | 1 |
| `web_conversation_agent_revisions` | 13 | `org_id,application_id,installation_id,conversation_id,agent_id,revision` | 3 | 5/0 | 3 |
| `web_interaction_action_grants` | 10 | `org_id,application_id,installation_id,conversation_id,agent_id,action,subject_kind,subject_issuer,subject_id` | 0 | 1/1 | 4 |
| `web_interaction_action_grant_revisions` | 17 | `org_id,application_id,installation_id,conversation_id,agent_id,action,subject_kind,subject_issuer,subject_id,revision` | 3 | 5/0 | 3 |
| `platform_sessions` | 12 | `org_id,agent_id,session_id` | 1 | 4/1 | 8 |
| `web_session_bindings` | 7 | `org_id,agent_id,session_id` | 1 | 3/0 | 0 |

The totals are exactly 247 ordered columns, 17 primary keys, 33 additional UNIQUE signatures, 71 FK
signatures over 170 local FK-column positions, and 142 CHECK occurrences. The parser compared its 17 ordered
column vectors byte-for-byte with `PRAGMA table_info`, its 33 UNIQUE signatures with the `origin='u'`
autoindexes, and its 71 FK signatures/170 column positions with `PRAGMA foreign_key_list`; Node
`DatabaseSync` and `better-sqlite3` agreed. FK timing remains source-bound because SQLite's FK pragma does not
report deferrability; transaction/COMMIT vectors separately exercise every deferred family.

## 4. Exact 71-trigger local stream

All 71 triggers are ordinary main-schema triggers and omit `FOR EACH ROW` because SQLite row-trigger semantics
are the default. Persistent table names inside trigger programs are unqualified because SQLite forbids
qualified DML target names in a non-TEMP trigger; local assertion and the final global gate reject TEMP or
attached-schema shadows. The event/timing/`UPDATE OF`/WHEN/program/RAISE bytes below are the complete local
candidate. Install order is fence order.

### 4.1 Profile, O, A, and E families — 18 triggers

```sql
CREATE TRIGGER web_registry_request_key_profiles_birth_exact
BEFORE INSERT ON web_registry_request_key_profiles
WHEN NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.created_by_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profile birth is not exact');
END
```

```sql
CREATE TRIGGER web_registry_request_key_profiles_no_replace
BEFORE INSERT ON web_registry_request_key_profiles
WHEN EXISTS (
  SELECT 1 FROM web_registry_request_key_profiles AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles cannot be replaced');
END
```

```sql
CREATE TRIGGER web_registry_request_key_profiles_immutable
BEFORE UPDATE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are immutable');
END
```

```sql
CREATE TRIGGER web_registry_request_key_profiles_retained
BEFORE DELETE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are retained');
END
```

```sql
CREATE TRIGGER web_registry_write_operations_birth_exact
BEFORE INSERT ON web_registry_write_operations
WHEN NEW.committed_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.committed_at_ms
    AND NEW.committed_at_ms < auth.expires_at_ms
    AND NEW.committed_at_ms < auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation birth is not exact');
END
```

```sql
CREATE TRIGGER web_registry_write_operations_complete_exact
BEFORE INSERT ON web_registry_write_operations
WHEN (
  (NEW.fact_kind = 'AGENT'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ORG_GRANT_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'AGENT_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONFIGURATION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND ((NEW.expected_agent_current_config_version IS NULL
          AND NEW.expected_agent_next_config_version = 1)
      OR (NEW.expected_agent_current_config_version IS NOT NULL
          AND NEW.expected_agent_current_config_version < 9223372036854775807
          AND NEW.expected_agent_next_config_version = NEW.expected_agent_current_config_version + 1))
    AND NEW.expected_agent_next_config_version IS NOT NULL
    AND NEW.expected_agent_row_version IS NOT NULL
    AND NEW.expected_agent_display_name IS NOT NULL
    AND NEW.expected_agent_status = 'ACTIVE'
    AND NEW.expected_agent_creator_actor_id IS NOT NULL
    AND NEW.expected_agent_creator_assertion_id IS NOT NULL
    AND NEW.expected_agent_creator_trace_id IS NOT NULL
    AND NEW.expected_agent_created_at_ms IS NOT NULL
    AND NEW.expected_agent_updated_at_ms IS NOT NULL
    AND NEW.config_version = NEW.expected_agent_next_config_version
    AND NEW.configuration_digest IS NOT NULL AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ASSET'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NOT NULL AND NEW.asset_kind IS NOT NULL AND NEW.asset_digest IS NOT NULL)
  OR (NEW.fact_kind = 'CONVERSATION_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IN ('ACTIVE','REVOKED')
    AND ((NEW.desired_status = 'ACTIVE'
          AND NEW.expected_revision IS NULL
          AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
          AND NEW.expected_revision < 9223372036854775807
          AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NOT NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'SESSION_BINDING'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NOT NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NOT NULL AND NEW.configuration_digest IS NOT NULL
    AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
) IS NOT TRUE
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation arm is not complete');
END
```

```sql
CREATE TRIGGER web_registry_write_operations_no_replace
BEFORE INSERT ON web_registry_write_operations
WHEN EXISTS (
  SELECT 1 FROM web_registry_write_operations AS existing
  WHERE existing.operation_id COLLATE BINARY = NEW.operation_id COLLATE BINARY
     OR existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR (NEW.agent_fact_assertion_id IS NOT NULL AND existing.agent_fact_assertion_id COLLATE BINARY = NEW.agent_fact_assertion_id COLLATE BINARY)
     OR (NEW.org_grant_fact_operation_id IS NOT NULL AND existing.org_grant_fact_operation_id COLLATE BINARY = NEW.org_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.agent_grant_fact_operation_id IS NOT NULL AND existing.agent_grant_fact_operation_id COLLATE BINARY = NEW.agent_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.config_fact_assertion_id IS NOT NULL AND existing.config_fact_assertion_id COLLATE BINARY = NEW.config_fact_assertion_id COLLATE BINARY)
     OR (NEW.asset_fact_assertion_id IS NOT NULL AND existing.asset_fact_assertion_id COLLATE BINARY = NEW.asset_fact_assertion_id COLLATE BINARY)
     OR (NEW.conversation_fact_operation_id IS NOT NULL AND existing.conversation_fact_operation_id COLLATE BINARY = NEW.conversation_fact_operation_id COLLATE BINARY)
     OR (NEW.conversation_agent_fact_operation_id IS NOT NULL AND existing.conversation_agent_fact_operation_id COLLATE BINARY = NEW.conversation_agent_fact_operation_id COLLATE BINARY)
     OR (NEW.interaction_grant_fact_operation_id IS NOT NULL AND existing.interaction_grant_fact_operation_id COLLATE BINARY = NEW.interaction_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.session_binding_fact_operation_id IS NOT NULL AND existing.session_binding_fact_operation_id COLLATE BINARY = NEW.session_binding_fact_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations cannot be replaced');
END
```

```sql
CREATE TRIGGER web_registry_write_operations_immutable
BEFORE UPDATE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are immutable');
END
```

```sql
CREATE TRIGGER web_registry_write_operations_retained
BEFORE DELETE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are retained');
END
```

```sql
CREATE TRIGGER platform_actor_assertions_birth_exact
BEFORE INSERT ON platform_actor_assertions
WHEN (NEW.write_operation_id IS NULL
  AND NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER))
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.created_at_ms
    AND NEW.created_at_ms < auth.expires_at_ms
    AND NEW.created_at_ms < auth.provider_expires_at_ms
    AND NEW.expires_at_ms <= auth.expires_at_ms
    AND NEW.expires_at_ms <= auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    AND (
      (NEW.application_id IS NULL AND NEW.installation_id IS NULL)
      OR (auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY)
    )
    AND (
      NEW.matched_subject_kind = 'ACTOR'
      OR EXISTS (
        SELECT 1 FROM web_auth_session_subjects AS subject
        WHERE subject.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
          AND subject.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
          AND subject.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
          AND subject.auth_session_id COLLATE BINARY = auth.auth_session_id COLLATE BINARY
          AND subject.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
          AND subject.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
          AND NEW.matched_subject_issuer COLLATE BINARY = auth.issuer COLLATE BINARY
      )
    )
)
OR NOT (
  (NEW.authorization_plane = 'ORG_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_org_admin_action_grants AS selector
    JOIN platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'AGENT_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_agent_admin_action_grants AS selector
    JOIN platform_agent_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'INTERACTION' AND EXISTS (
    SELECT 1
    FROM web_interaction_action_grants AS selector
    JOIN web_interaction_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
      AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
      AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
)
OR (NEW.conversation_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND conversation.current_revision = NEW.conversation_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.conversation_agent_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND membership.current_revision = NEW.conversation_agent_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.interaction_grant_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_interaction_action_grants AS grant_selector
  JOIN web_interaction_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = grant_selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = grant_selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = grant_selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = grant_selector.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = grant_selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = grant_selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = grant_selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = grant_selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = grant_selector.subject_id COLLATE BINARY
   AND revision.revision = grant_selector.current_revision
  WHERE grant_selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND grant_selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND grant_selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND grant_selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND grant_selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND grant_selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND grant_selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
    AND grant_selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
    AND grant_selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
    AND grant_selector.current_revision = NEW.interaction_grant_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertion birth is not exact');
END
```

```sql
CREATE TRIGGER platform_actor_assertions_actor_fact_close_exact
BEFORE INSERT ON platform_actor_assertions
WHEN NEW.write_operation_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN web_auth_sessions AS auth
    ON auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    AND operation.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
    AND operation.authorizing_action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
    AND operation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND operation.expected_revision IS NEW.expected_target_revision
    AND operation.expected_agent_row_version IS NEW.expected_agent_row_version
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.expires_at_ms = NEW.expires_at_ms
    AND operation.committed_at_ms = NEW.created_at_ms
    AND ((NEW.application_id IS NULL AND NEW.installation_id IS NULL AND NEW.conversation_id IS NULL)
      OR (operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
          AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY))
    AND (
      (operation.fact_kind = 'AGENT' AND NEW.action = 'AGENT_CREATE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION' AND NEW.action = 'ORG_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION' AND NEW.action = 'AGENT_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONFIGURATION' AND NEW.action = 'CONFIG_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ASSET' AND NEW.action = 'ASSET_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_REVISION' AND NEW.action = 'CONVERSATION_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'SESSION_BINDING' AND NEW.action = 'SESSION_CREATE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NOT NULL)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor-fact assertion closure is not exact');
END
```

```sql
CREATE TRIGGER platform_actor_assertions_no_replace
BEFORE INSERT ON platform_actor_assertions
WHEN EXISTS (
  SELECT 1 FROM platform_actor_assertions AS existing
  WHERE existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_actor_assertions_immutable
BEFORE UPDATE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are immutable');
END
```

```sql
CREATE TRIGGER platform_actor_assertions_retained
BEFORE DELETE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are retained');
END
```

```sql
CREATE TRIGGER platform_actor_audit_events_birth_exact
BEFORE INSERT ON platform_actor_audit_events
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.executor_service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND assertion.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND (
      (operation.fact_kind = 'AGENT'
        AND NEW.audit_action = 'AGENT_CREATED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION'
        AND NEW.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION'
        AND NEW.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONFIGURATION'
        AND NEW.audit_action = 'CONFIG_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
      OR (operation.fact_kind = 'ASSET'
        AND NEW.audit_action = 'ASSET_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.asset_version_id COLLATE BINARY = operation.asset_version_id COLLATE BINARY
        AND NEW.asset_kind COLLATE BINARY = operation.asset_kind COLLATE BINARY
        AND NEW.asset_digest COLLATE BINARY = operation.asset_digest COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_REVISION'
        AND NEW.audit_action = 'CONVERSATION_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
        AND NEW.audit_action = 'CONVERSATION_AGENT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION'
        AND NEW.audit_action = 'INTERACTION_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_interaction_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'SESSION_BINDING'
        AND NEW.audit_action = 'SESSION_CREATED'
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit birth is not exact');
END
```

```sql
CREATE TRIGGER platform_actor_audit_events_no_replace
BEFORE INSERT ON platform_actor_audit_events
WHEN EXISTS (
  SELECT 1 FROM platform_actor_audit_events AS existing
  WHERE existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR existing.actor_assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
     OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_actor_audit_events_immutable
BEFORE UPDATE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are immutable');
END
```

```sql
CREATE TRIGGER platform_actor_audit_events_retained
BEFORE DELETE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are retained');
END
```

### 4.2 Five selector families — 20 triggers

```sql
CREATE TRIGGER platform_org_admin_action_grants_birth_exact
BEFORE INSERT ON platform_org_admin_action_grants
WHEN NEW.current_revision <> 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector birth is not revision one');
END
```

```sql
CREATE TRIGGER platform_org_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_org_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector revision is not exact');
END
```

```sql
CREATE TRIGGER platform_org_admin_action_grants_no_replace
BEFORE INSERT ON platform_org_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_org_admin_action_grants_retained
BEFORE DELETE ON platform_org_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors are retained');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grants_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM platform_agents AS agent
  WHERE agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector birth is not exact');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_agent_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector revision is not exact');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grants_no_replace
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grants_retained
BEFORE DELETE ON platform_agent_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors are retained');
END
```

```sql
CREATE TRIGGER web_conversations_birth_exact
BEFORE INSERT ON web_conversations
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector birth is not exact');
END
```

```sql
CREATE TRIGGER web_conversations_select_revision_exact
BEFORE UPDATE ON web_conversations
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector revision is not exact');
END
```

```sql
CREATE TRIGGER web_conversations_no_replace
BEFORE INSERT ON web_conversations
WHEN EXISTS (
  SELECT 1 FROM web_conversations AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors cannot be replaced');
END
```

```sql
CREATE TRIGGER web_conversations_retained
BEFORE DELETE ON web_conversations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors are retained');
END
```

```sql
CREATE TRIGGER web_conversation_agents_birth_exact
BEFORE INSERT ON web_conversation_agents
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  JOIN platform_agents AS agent
    ON agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector birth is not exact');
END
```

```sql
CREATE TRIGGER web_conversation_agents_select_revision_exact
BEFORE UPDATE ON web_conversation_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector revision is not exact');
END
```

```sql
CREATE TRIGGER web_conversation_agents_no_replace
BEFORE INSERT ON web_conversation_agents
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agents AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors cannot be replaced');
END
```

```sql
CREATE TRIGGER web_conversation_agents_retained
BEFORE DELETE ON web_conversation_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors are retained');
END
```

```sql
CREATE TRIGGER web_interaction_action_grants_birth_exact
BEFORE INSERT ON web_interaction_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector birth is not exact');
END
```

```sql
CREATE TRIGGER web_interaction_action_grants_select_revision_exact
BEFORE UPDATE ON web_interaction_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector revision is not exact');
END
```

```sql
CREATE TRIGGER web_interaction_action_grants_no_replace
BEFORE INSERT ON web_interaction_action_grants
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors cannot be replaced');
END
```

```sql
CREATE TRIGGER web_interaction_action_grants_retained
BEFORE DELETE ON web_interaction_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors are retained');
END
```

### 4.3 Five immutable revision families — 20 triggers

```sql
CREATE TRIGGER platform_org_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT (
  (NEW.seeded_by_service_principal_id IS NOT NULL
    AND NEW.revision = 1 AND NEW.status = 'ACTIVE'
    AND EXISTS (SELECT 1 FROM platform_service_principals AS service WHERE service.service_principal_id COLLATE BINARY = NEW.seeded_by_service_principal_id COLLATE BINARY))
  OR (NEW.seeded_by_service_principal_id IS NULL
    AND EXISTS (
      SELECT 1
      FROM web_registry_write_operations AS operation
      JOIN platform_actor_assertions AS assertion
        ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
      JOIN platform_actor_audit_events AS audit
        ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
      WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND operation.fact_kind = 'ORG_GRANT_REVISION'
        AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
        AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND operation.resulting_revision = NEW.revision
        AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
        AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
        AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
        AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
        AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
        AND operation.committed_at_ms = NEW.changed_at_ms
        AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND assertion.action = 'ORG_ADMIN_GRANT_MANAGE'
        AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND audit.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND audit.fact_revision = NEW.revision
    )
    AND (NEW.revision = 1 OR EXISTS (
      SELECT 1 FROM platform_org_admin_action_grant_revisions AS prior
      WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
        AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND prior.revision = NEW.revision - 1
        AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
    )))
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revision birth is not exact');
END
```

```sql
CREATE TRIGGER platform_org_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
    OR (NEW.changed_by_actor_assertion_id IS NOT NULL AND existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY)
    OR (NEW.changed_by_audit_event_id IS NOT NULL AND existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_org_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are immutable');
END
```

```sql
CREATE TRIGGER platform_org_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are retained');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_ADMIN_GRANT_MANAGE'
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revision birth is not exact');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are immutable');
END
```

```sql
CREATE TRIGGER platform_agent_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are retained');
END
```

```sql
CREATE TRIGGER web_conversation_revisions_birth_exact
BEFORE INSERT ON web_conversation_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversations AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'CONVERSATION_MANAGE'
    AND audit.audit_action = 'CONVERSATION_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revision birth is not exact');
END
```

```sql
CREATE TRIGGER web_conversation_revisions_no_replace
BEFORE INSERT ON web_conversation_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions cannot be replaced');
END
```

```sql
CREATE TRIGGER web_conversation_revisions_immutable
BEFORE UPDATE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are immutable');
END
```

```sql
CREATE TRIGGER web_conversation_revisions_retained
BEFORE DELETE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are retained');
END
```

```sql
CREATE TRIGGER web_conversation_agent_revisions_birth_exact
BEFORE INSERT ON web_conversation_agent_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversation_agents AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'CONVERSATION_AGENT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revision birth is not exact');
END
```

```sql
CREATE TRIGGER web_conversation_agent_revisions_no_replace
BEFORE INSERT ON web_conversation_agent_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions cannot be replaced');
END
```

```sql
CREATE TRIGGER web_conversation_agent_revisions_immutable
BEFORE UPDATE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are immutable');
END
```

```sql
CREATE TRIGGER web_conversation_agent_revisions_retained
BEFORE DELETE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are retained');
END
```

```sql
CREATE TRIGGER web_interaction_action_grant_revisions_birth_exact
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_interaction_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'INTERACTION_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revision birth is not exact');
END
```

```sql
CREATE TRIGGER web_interaction_action_grant_revisions_no_replace
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions cannot be replaced');
END
```

```sql
CREATE TRIGGER web_interaction_action_grant_revisions_immutable
BEFORE UPDATE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are immutable');
END
```

```sql
CREATE TRIGGER web_interaction_action_grant_revisions_retained
BEFORE DELETE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are retained');
END
```

### 4.4 Agent, Session, and binding families — 13 triggers

```sql
CREATE TRIGGER platform_agents_birth_exact
BEFORE INSERT ON platform_agents
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT'
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = audit.audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.application_id IS NULL
    AND assertion.installation_id IS NULL
    AND assertion.conversation_id IS NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND audit.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_CREATED'
    AND audit.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND audit.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND audit.created_at_ms = NEW.created_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent birth is not exact');
END
```

```sql
CREATE TRIGGER platform_agents_update_exact
BEFORE UPDATE ON platform_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.display_name COLLATE BINARY IS NOT OLD.display_name COLLATE BINARY
OR NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
OR NEW.created_by_actor_id COLLATE BINARY IS NOT OLD.created_by_actor_id COLLATE BINARY
OR NEW.created_by_actor_assertion_id COLLATE BINARY IS NOT OLD.created_by_actor_assertion_id COLLATE BINARY
OR NEW.created_by_write_operation_id COLLATE BINARY IS NOT OLD.created_by_write_operation_id COLLATE BINARY
OR NEW.created_trace_id COLLATE BINARY IS NOT OLD.created_trace_id COLLATE BINARY
OR NEW.created_at_ms IS NOT OLD.created_at_ms
OR OLD.next_config_version = 9223372036854775807
OR OLD.row_version = 9223372036854775807
OR NEW.current_config_version IS NOT OLD.next_config_version
OR NEW.next_config_version <> OLD.next_config_version + 1
OR NEW.row_version <> OLD.row_version + 1
OR NEW.updated_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM platform_agent_config_versions AS configuration
  WHERE configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND configuration.config_version = NEW.current_config_version
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent update is not the exact configuration CAS');
END
```

```sql
CREATE TRIGGER platform_agents_no_replace
BEFORE INSERT ON platform_agents
WHEN EXISTS (
  SELECT 1 FROM platform_agents AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    OR existing.created_by_write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_agents_retained
BEFORE DELETE ON platform_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents are retained');
END
```

```sql
CREATE TRIGGER platform_sessions_birth_exact
BEFORE INSERT ON platform_sessions
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_agent_config_versions AS configuration
    ON configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
   AND configuration.config_version = NEW.created_config_version
  WHERE operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.config_version = NEW.created_config_version
    AND operation.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND operation.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND configuration.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND configuration.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session birth is not exact');
END
```

```sql
CREATE TRIGGER platform_sessions_update_exact
BEFORE UPDATE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are immutable in the birth-only slice');
END
```

```sql
CREATE TRIGGER platform_sessions_no_replace
BEFORE INSERT ON platform_sessions
WHEN EXISTS (
  SELECT 1 FROM platform_sessions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions cannot be replaced');
END
```

```sql
CREATE TRIGGER platform_sessions_retained
BEFORE DELETE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are retained');
END
```

```sql
CREATE TRIGGER web_session_bindings_birth_exact
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM platform_sessions AS session
  JOIN web_conversation_revisions AS conversation_revision
    ON conversation_revision.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND conversation_revision.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND conversation_revision.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND conversation_revision.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
  JOIN web_conversations AS conversation
    ON conversation.org_id COLLATE BINARY = conversation_revision.org_id COLLATE BINARY
   AND conversation.application_id COLLATE BINARY = conversation_revision.application_id COLLATE BINARY
   AND conversation.installation_id COLLATE BINARY = conversation_revision.installation_id COLLATE BINARY
   AND conversation.conversation_id COLLATE BINARY = conversation_revision.conversation_id COLLATE BINARY
   AND conversation.current_revision = conversation_revision.revision
  JOIN web_conversation_agents AS membership
    ON membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
   AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  JOIN web_conversation_agent_revisions AS membership_revision
    ON membership_revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND membership_revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND membership_revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND membership_revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND membership_revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND membership_revision.revision = membership.current_revision
  WHERE session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND conversation_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND membership_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session binding birth is not exact');
END
```

```sql
CREATE TRIGGER web_session_bindings_no_replace
BEFORE INSERT ON web_session_bindings
WHEN EXISTS (
  SELECT 1 FROM web_session_bindings AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings cannot be replaced');
END
```

```sql
CREATE TRIGGER web_session_bindings_immutable
BEFORE UPDATE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are immutable');
END
```

```sql
CREATE TRIGGER web_session_bindings_retained
BEFORE DELETE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are retained');
END
```

```sql
CREATE TRIGGER web_session_bindings_session_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
  JOIN platform_sessions AS session
    ON session.created_by_actor_assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND assertion.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND assertion.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'SESSION_CREATED'
    AND audit.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND audit.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND audit.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.created_by_actor_id COLLATE BINARY = assertion.actor_id COLLATE BINARY
    AND session.created_trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
    AND session.created_at_ms = operation.committed_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session authority graph is incomplete');
END
```


## 5. Mechanical trigger manifest

The SQL fences in section 4 are the normative body bytes and are installed in their displayed order. The
following independently extracted manifest makes timing, event, `UPDATE OF`, WHEN-presence, RAISE text, and
object ordinal reviewable without inferring semantics from a suffix. Every trigger has exactly one
`RAISE(ABORT, ...)`; every `UPDATE OF` list is deliberately absent, so same-value and unlisted-column UPDATE
attacks cannot bypass an update guard. `FOR EACH ROW` is SQLite's implicit default and is not emitted as a
source token.

| object | trigger | timing/event | `UPDATE OF` | WHEN | sole RAISE text |
|---:|---|---|---|:---:|---|
| 19 | `web_registry_request_key_profiles_birth_exact` | `BEFORE INSERT` | none | yes | `Registry request-key profile birth is not exact` |
| 20 | `web_registry_request_key_profiles_no_replace` | `BEFORE INSERT` | none | yes | `Registry request-key profiles cannot be replaced` |
| 21 | `web_registry_request_key_profiles_immutable` | `BEFORE UPDATE` | none | no | `Registry request-key profiles are immutable` |
| 22 | `web_registry_request_key_profiles_retained` | `BEFORE DELETE` | none | no | `Registry request-key profiles are retained` |
| 23 | `web_registry_write_operations_birth_exact` | `BEFORE INSERT` | none | yes | `Registry write-operation birth is not exact` |
| 24 | `web_registry_write_operations_complete_exact` | `BEFORE INSERT` | none | yes | `Registry write-operation arm is not complete` |
| 25 | `web_registry_write_operations_no_replace` | `BEFORE INSERT` | none | yes | `Registry write operations cannot be replaced` |
| 26 | `web_registry_write_operations_immutable` | `BEFORE UPDATE` | none | no | `Registry write operations are immutable` |
| 27 | `web_registry_write_operations_retained` | `BEFORE DELETE` | none | no | `Registry write operations are retained` |
| 28 | `platform_actor_assertions_birth_exact` | `BEFORE INSERT` | none | yes | `Registry actor assertion birth is not exact` |
| 29 | `platform_actor_assertions_actor_fact_close_exact` | `BEFORE INSERT` | none | yes | `Registry actor-fact assertion closure is not exact` |
| 30 | `platform_actor_assertions_no_replace` | `BEFORE INSERT` | none | yes | `Registry actor assertions cannot be replaced` |
| 31 | `platform_actor_assertions_immutable` | `BEFORE UPDATE` | none | no | `Registry actor assertions are immutable` |
| 32 | `platform_actor_assertions_retained` | `BEFORE DELETE` | none | no | `Registry actor assertions are retained` |
| 33 | `platform_actor_audit_events_birth_exact` | `BEFORE INSERT` | none | yes | `Registry actor audit birth is not exact` |
| 34 | `platform_actor_audit_events_no_replace` | `BEFORE INSERT` | none | yes | `Registry actor audit events cannot be replaced` |
| 35 | `platform_actor_audit_events_immutable` | `BEFORE UPDATE` | none | no | `Registry actor audit events are immutable` |
| 36 | `platform_actor_audit_events_retained` | `BEFORE DELETE` | none | no | `Registry actor audit events are retained` |
| 37 | `platform_org_admin_action_grants_birth_exact` | `BEFORE INSERT` | none | yes | `Registry organization-admin grant selector birth is not revision one` |
| 38 | `platform_org_admin_action_grants_select_revision_exact` | `BEFORE UPDATE` | none | yes | `Registry organization-admin grant selector revision is not exact` |
| 39 | `platform_org_admin_action_grants_no_replace` | `BEFORE INSERT` | none | yes | `Registry organization-admin grant selectors cannot be replaced` |
| 40 | `platform_org_admin_action_grants_retained` | `BEFORE DELETE` | none | no | `Registry organization-admin grant selectors are retained` |
| 41 | `platform_agent_admin_action_grants_birth_exact` | `BEFORE INSERT` | none | yes | `Registry Agent-admin grant selector birth is not exact` |
| 42 | `platform_agent_admin_action_grants_select_revision_exact` | `BEFORE UPDATE` | none | yes | `Registry Agent-admin grant selector revision is not exact` |
| 43 | `platform_agent_admin_action_grants_no_replace` | `BEFORE INSERT` | none | yes | `Registry Agent-admin grant selectors cannot be replaced` |
| 44 | `platform_agent_admin_action_grants_retained` | `BEFORE DELETE` | none | no | `Registry Agent-admin grant selectors are retained` |
| 45 | `web_conversations_birth_exact` | `BEFORE INSERT` | none | yes | `Registry Web conversation selector birth is not exact` |
| 46 | `web_conversations_select_revision_exact` | `BEFORE UPDATE` | none | yes | `Registry Web conversation selector revision is not exact` |
| 47 | `web_conversations_no_replace` | `BEFORE INSERT` | none | yes | `Registry Web conversation selectors cannot be replaced` |
| 48 | `web_conversations_retained` | `BEFORE DELETE` | none | no | `Registry Web conversation selectors are retained` |
| 49 | `web_conversation_agents_birth_exact` | `BEFORE INSERT` | none | yes | `Registry conversation-Agent selector birth is not exact` |
| 50 | `web_conversation_agents_select_revision_exact` | `BEFORE UPDATE` | none | yes | `Registry conversation-Agent selector revision is not exact` |
| 51 | `web_conversation_agents_no_replace` | `BEFORE INSERT` | none | yes | `Registry conversation-Agent selectors cannot be replaced` |
| 52 | `web_conversation_agents_retained` | `BEFORE DELETE` | none | no | `Registry conversation-Agent selectors are retained` |
| 53 | `web_interaction_action_grants_birth_exact` | `BEFORE INSERT` | none | yes | `Registry interaction-grant selector birth is not exact` |
| 54 | `web_interaction_action_grants_select_revision_exact` | `BEFORE UPDATE` | none | yes | `Registry interaction-grant selector revision is not exact` |
| 55 | `web_interaction_action_grants_no_replace` | `BEFORE INSERT` | none | yes | `Registry interaction-grant selectors cannot be replaced` |
| 56 | `web_interaction_action_grants_retained` | `BEFORE DELETE` | none | no | `Registry interaction-grant selectors are retained` |
| 57 | `platform_org_admin_action_grant_revisions_birth_exact` | `BEFORE INSERT` | none | yes | `Registry organization-admin grant revision birth is not exact` |
| 58 | `platform_org_admin_action_grant_revisions_no_replace` | `BEFORE INSERT` | none | yes | `Registry organization-admin grant revisions cannot be replaced` |
| 59 | `platform_org_admin_action_grant_revisions_immutable` | `BEFORE UPDATE` | none | no | `Registry organization-admin grant revisions are immutable` |
| 60 | `platform_org_admin_action_grant_revisions_retained` | `BEFORE DELETE` | none | no | `Registry organization-admin grant revisions are retained` |
| 61 | `platform_agent_admin_action_grant_revisions_birth_exact` | `BEFORE INSERT` | none | yes | `Registry Agent-admin grant revision birth is not exact` |
| 62 | `platform_agent_admin_action_grant_revisions_no_replace` | `BEFORE INSERT` | none | yes | `Registry Agent-admin grant revisions cannot be replaced` |
| 63 | `platform_agent_admin_action_grant_revisions_immutable` | `BEFORE UPDATE` | none | no | `Registry Agent-admin grant revisions are immutable` |
| 64 | `platform_agent_admin_action_grant_revisions_retained` | `BEFORE DELETE` | none | no | `Registry Agent-admin grant revisions are retained` |
| 65 | `web_conversation_revisions_birth_exact` | `BEFORE INSERT` | none | yes | `Registry Web conversation revision birth is not exact` |
| 66 | `web_conversation_revisions_no_replace` | `BEFORE INSERT` | none | yes | `Registry Web conversation revisions cannot be replaced` |
| 67 | `web_conversation_revisions_immutable` | `BEFORE UPDATE` | none | no | `Registry Web conversation revisions are immutable` |
| 68 | `web_conversation_revisions_retained` | `BEFORE DELETE` | none | no | `Registry Web conversation revisions are retained` |
| 69 | `web_conversation_agent_revisions_birth_exact` | `BEFORE INSERT` | none | yes | `Registry conversation-Agent revision birth is not exact` |
| 70 | `web_conversation_agent_revisions_no_replace` | `BEFORE INSERT` | none | yes | `Registry conversation-Agent revisions cannot be replaced` |
| 71 | `web_conversation_agent_revisions_immutable` | `BEFORE UPDATE` | none | no | `Registry conversation-Agent revisions are immutable` |
| 72 | `web_conversation_agent_revisions_retained` | `BEFORE DELETE` | none | no | `Registry conversation-Agent revisions are retained` |
| 73 | `web_interaction_action_grant_revisions_birth_exact` | `BEFORE INSERT` | none | yes | `Registry interaction-grant revision birth is not exact` |
| 74 | `web_interaction_action_grant_revisions_no_replace` | `BEFORE INSERT` | none | yes | `Registry interaction-grant revisions cannot be replaced` |
| 75 | `web_interaction_action_grant_revisions_immutable` | `BEFORE UPDATE` | none | no | `Registry interaction-grant revisions are immutable` |
| 76 | `web_interaction_action_grant_revisions_retained` | `BEFORE DELETE` | none | no | `Registry interaction-grant revisions are retained` |
| 77 | `platform_agents_birth_exact` | `BEFORE INSERT` | none | yes | `Registry Agent birth is not exact` |
| 78 | `platform_agents_update_exact` | `BEFORE UPDATE` | none | yes | `Registry Agent update is not the exact configuration CAS` |
| 79 | `platform_agents_no_replace` | `BEFORE INSERT` | none | yes | `Registry Agents cannot be replaced` |
| 80 | `platform_agents_retained` | `BEFORE DELETE` | none | no | `Registry Agents are retained` |
| 81 | `platform_sessions_birth_exact` | `BEFORE INSERT` | none | yes | `Registry Session birth is not exact` |
| 82 | `platform_sessions_update_exact` | `BEFORE UPDATE` | none | no | `Registry Sessions are immutable in the birth-only slice` |
| 83 | `platform_sessions_no_replace` | `BEFORE INSERT` | none | yes | `Registry Sessions cannot be replaced` |
| 84 | `platform_sessions_retained` | `BEFORE DELETE` | none | no | `Registry Sessions are retained` |
| 85 | `web_session_bindings_birth_exact` | `BEFORE INSERT` | none | yes | `Registry Session binding birth is not exact` |
| 86 | `web_session_bindings_no_replace` | `BEFORE INSERT` | none | yes | `Registry Session bindings cannot be replaced` |
| 87 | `web_session_bindings_immutable` | `BEFORE UPDATE` | none | no | `Registry Session bindings are immutable` |
| 88 | `web_session_bindings_retained` | `BEFORE DELETE` | none | no | `Registry Session bindings are retained` |
| 89 | `web_session_bindings_session_authority_complete` | `BEFORE INSERT` | none | yes | `Registry Session authority graph is incomplete` |

Mechanical totals: `BEFORE INSERT=37`, `BEFORE UPDATE=17`, `BEFORE DELETE=17`, `AFTER=0`, `UPDATE OF=0`,
`WHEN present=43`, and `RAISE count=71`. These totals plus the 17 tables and one index close the exact local
object stream at ordinal 89.

## 6. Schema-module surface, install, assertion, and rollback

### 6.1 Exact imports and exports

The candidate schema module has exactly these imports, in this order:

```ts
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";
```

It has no import from the R API module, #51, #53, #54, B1, B2, either purpose-operation module, the
cross-guard module, a driver package, a database opener, a root adapter, or a barrel. SQL parent names do not
create TypeScript ownership or an import edge.

The public declaration order is exactly the accepted closed order:

```ts
export interface RegistryAdminPolicyV12SchemaObject {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export type RegistryAdminPolicyV12ObjectInventory =
  readonly RegistryAdminPolicyV12SchemaObject[];

export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS;
export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT;
export class RegistryAdminPolicyV12SchemaError;
export function assertRegistryAdminPolicyV12Schema;

export type RegistryActorFactActionV12;
export type RegistryConsumableAssertionActionV12;
export type RegistryAssertionActionV12;
export type RegistryActorFactKindV12;
export type RegistryActorAuditActionV12;
export const REGISTRY_ACTOR_FACT_ACTIONS_V12;
export const REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12;
export const REGISTRY_ACTOR_FACT_KINDS_V12;
export const REGISTRY_ACTOR_AUDIT_ACTIONS_V12;
export const REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12;
```

The semicolon-only lines above are an export-order manifest, not substitute implementation bytes. The exact
literal values are:

```ts
export const REGISTRY_ACTOR_FACT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_MANAGE",
  "AGENT_CREATE",
  "ASSET_PUBLISH",
  "CONFIG_PUBLISH",
  "CONVERSATION_MANAGE",
  "INTERACTION_POLICY_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "SESSION_CREATE",
] as const);

export type RegistryActorFactActionV12 =
  (typeof REGISTRY_ACTOR_FACT_ACTIONS_V12)[number];

export const REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12 = Object.freeze([
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
] as const);

export type RegistryConsumableAssertionActionV12 =
  (typeof REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12)[number];

export type RegistryAssertionActionV12 =
  | RegistryActorFactActionV12
  | RegistryConsumableAssertionActionV12;

export const REGISTRY_ACTOR_FACT_KINDS_V12 = Object.freeze([
  "AGENT",
  "AGENT_GRANT_REVISION",
  "ASSET",
  "CONFIGURATION",
  "CONVERSATION_AGENT_REVISION",
  "CONVERSATION_REVISION",
  "INTERACTION_GRANT_REVISION",
  "ORG_GRANT_REVISION",
  "SESSION_BINDING",
] as const);

export type RegistryActorFactKindV12 =
  (typeof REGISTRY_ACTOR_FACT_KINDS_V12)[number];

export const REGISTRY_ACTOR_AUDIT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_CHANGED",
  "AGENT_CREATED",
  "ASSET_PUBLISHED",
  "CONFIG_PUBLISHED",
  "CONVERSATION_AGENT_CHANGED",
  "CONVERSATION_CHANGED",
  "INTERACTION_GRANT_CHANGED",
  "ORG_ADMIN_GRANT_CHANGED",
  "SESSION_CREATED",
] as const);

export type RegistryActorAuditActionV12 =
  (typeof REGISTRY_ACTOR_AUDIT_ACTIONS_V12)[number];

export const REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12 =
  "2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046";
```

No default export, raw standalone SQL export, generic installer, database type, marker, seed, migration,
compatibility enum, alias, re-export, or historical Registry facade is present.

### 6.2 Exact object records and installation

Each section-3/4 SQL fence maps one-to-one to a frozen null-prototype object with properties in exact order
`type, name, table, sql`. Ordinals 1-17 use `type="table"` and `table=name`; ordinal 18 uses
`type="index"`, name `web_session_bindings_conversation_agent_list`, and table `web_session_bindings`;
ordinals 19-89 use `type="trigger"`, the section-5 name, and the exact `ON` target table. The frozen array is
`REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS`; its length must be exactly 89 and its element order is normative.

The fragment contract is exactly:

```ts
export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-admin-policy-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });
```

It calls `execute` exactly once per ordinal and emits no `BEGIN`, `COMMIT`, `ROLLBACK`, savepoint, PRAGMA,
DML, assertion query, retry, `IF NOT EXISTS`, cleanup, or error translation. #54, service-principal, #51,
#53, and any already-frozen B1/B2 parents must be installed first in the same `main` schema; the three
cross-guards install later under their sole external owner.

### 6.3 Exact local schema assertion

`RegistryAdminPolicyV12SchemaError` has constructor arity one, exact public name
`RegistryAdminPolicyV12SchemaError`, and no public code/detail fields. The one-argument
`assertRegistryAdminPolicyV12Schema(read: PublicationReadSql): void` is read-only and checks, in this exact
order:

1. no case variant of `pragma_database_list` exists in `main.sqlite_schema`;
2. the exact owned-name scope query against `sqlite_temp_schema` returns zero rows, initializing this
   assertion-owned read-only TEMP catalog before the database-list check;
3. `main.pragma_database_list()` ordered by `seq` then contains only `main` and `temp`;
4. the case-insensitive main owned-name scope query returns no unexpected case variant;
5. every returned row has exact storage classes `type/name/tbl_name/sql = text`;
6. each case-folded owned name occurs once, but its actual name is case-exact;
7. each row has the exact expected type and target table;
8. `normalizeSqlStructure(row.sql) = normalizeSqlStructure(object.sql)` and, for the two named assertion
   predicates, the closed five-state lexer independently captures the exact raw source predicate bytes and
   hashes in section 2.1;
9. no owned ordinal is missing; and
10. the function has executed zero mutation and returns only `void`.

The scope query includes exactly all 89 owned names and deliberately does not select every object by the 17
target/owner table names: later B1/B2 cross-owner guards may legally target an R table under their own slots,
and their still-conditional names/bytes are not guessed here. The later global catalog gate rejects every
extra/copy outside this local name scope and proves the closed cross-owner inventory.

The assertion never installs, repairs, drops, renames, rewrites, reopens product facts, reads a current user,
or uses a RAISE/error message as classification. A missing, extra, renamed, case-folded, wrong-type,
wrong-target, normalized-SQL-different, named-predicate-byte-different, TEMP-shadowed, or attached-schema
state throws `RegistryAdminPolicyV12SchemaError`.

### 6.4 Rollback cutline

There is deliberately no exported R rollback function: adding one would violate the closed schema-module
surface. Installation runs only inside the caller's fresh outer publication transaction. If execute ordinal
`n` fails for any `1 <= n <= 89`, the fragment propagates the raw failure and the caller rolls back the
whole outer transaction; exact postcondition is zero R objects and unchanged previously installed parents.
No local savepoint, partial cleanup, retry, or compatibility branch exists.

Product-write rollback is owned by the API/purpose/B1 transaction boundary, not the schema fragment. Known
statement or deferred-COMMIT failure closes the transaction before any classifier read; ambiguous COMMIT
permanently discards the connection and classifies only on a fresh existing-only connection. No error text
or `SQLITE_CONSTRAINT` category alone selects a semantic result.

## 7. API-module imports, types, capabilities, and method order

### 7.1 Exact import declarations and ownership

The candidate API module begins with exactly these static imports, in this order, followed immediately by
the displayed captured-intrinsic declarations used by its post-import mutation fence:

```ts
import {
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type {
  RegistryActorFactActionV12,
  RegistryActorFactKindV12,
} from "./registry-admin-policy-v12-schema.ts";

const objectCreate = Object.create;
const objectDefineProperty = Object.defineProperty;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetOwnPropertyDescriptors = Object.getOwnPropertyDescriptors;
const objectGetPrototypeOf = Object.getPrototypeOf;
const objectIsFrozen = Object.isFrozen;
const reflectApply = Reflect.apply;
const reflectOwnKeys = Reflect.ownKeys;
const numberIsInteger = Number.isInteger;
const bigintFrom = BigInt;

const arrayPush = Array.prototype.push;
const arraySome = Array.prototype.some;
const setHas = Set.prototype.has;
const stringCharCodeAt = String.prototype.charCodeAt;
const stringIncludes = String.prototype.includes;
const stringStartsWith = String.prototype.startsWith;
const stringSlice = String.prototype.slice;
const stringIndexOf = String.prototype.indexOf;
const stringLastIndexOf = String.prototype.lastIndexOf;
const regExpTest = RegExp.prototype.test;

const intrinsicWeakMap = WeakMap;
const weakMapGet = intrinsicWeakMap.prototype.get;
const weakMapSet = intrinsicWeakMap.prototype.set;

const intrinsicUint8Array = Uint8Array;
const intrinsicUint8ArrayPrototype = intrinsicUint8Array.prototype;
const intrinsicArrayBufferPrototype = ArrayBuffer.prototype;
const intrinsicDataView = DataView;
const dataViewGetUint32 = intrinsicDataView.prototype.getUint32;
const dataViewGetBigUint64 = intrinsicDataView.prototype.getBigUint64;
const dataViewSetUint32 = intrinsicDataView.prototype.setUint32;
const dataViewSetBigUint64 = intrinsicDataView.prototype.setBigUint64;
const uint8ArrayOf = intrinsicUint8Array.of;
const uint8ArraySet = intrinsicUint8ArrayPrototype.set;

const intrinsicBuffer = Buffer;
const bufferFrom = intrinsicBuffer.from;
const bufferIsBuffer = intrinsicBuffer.isBuffer;
const bufferToString = intrinsicBuffer.prototype.toString;

const intrinsicTextEncoder = TextEncoder;
const textEncoderEncode = intrinsicTextEncoder.prototype.encode;
const intrinsicTextDecoder = TextDecoder;
const textDecoderDecode = intrinsicTextDecoder.prototype.decode;

const createHashIntrinsic = createHash;
const createHmacIntrinsic = createHmac;
const hkdfSyncIntrinsic = hkdfSync;
const randomBytesIntrinsic = randomBytes;
const timingSafeEqualIntrinsic = timingSafeEqual;
```

The R API has no static, dynamic, value, or type import from either purpose-operation path. Purpose input and
writer signatures remain solely owned there; this module neither aliases, re-exports, structurally copies,
nor delegates them. There is no import from B1, B2, a cross-guard, #51/#53/#54 source, a database driver, a
connection factory, a secret adapter, UI/CLI/Connection/token/whitelist code, or a barrel. B1 consumes the
capability interfaces below by direct type-only import after its own path/source bytes exist; R does not guess
that path.

### 7.2 Closed shared results, outcomes, and error order

These exact declarations and property order remain the sole R API-owner bytes:

```ts
export type RegistryWriterErrorCodeV12 =
  | "INVALID_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INACTIVE_PARENT"
  | "REVISION_CONFLICT"
  | "ID_COLLISION"
  | "IDEMPOTENCY_EXPIRED"
  | "INVALID_CURSOR"
  | "CURSOR_EXPIRED"
  | "CONTENT_DIGEST_COLLISION"
  | "RESOLUTION_REJECTED"
  | "VERSION_EXHAUSTED"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN"
  | "UNAVAILABLE";

export type RegistryAssetCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "CONTENT_CONVERGED_NO_CAUSAL_PROOF"
  | "ROLLED_BACK_CONTENT_DIGEST_COLLISION"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryConfigurationCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "ROLLED_BACK_REVISION_LOST"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryAssetPublishResultV12 =
  | Readonly<{
      readonly kind: "PUBLISHED" | "REPLAYED";
      readonly operationId: string;
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: true;
    }>
  | Readonly<{
      readonly kind: "CONTENT_EXISTS";
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: false;
    }>;

export type RegistryConfigurationPublishResultV12 = Readonly<{
  readonly kind: "PUBLISHED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly agentRowVersion: string;
}>;

export type RegistryPreparedWriteResultV12 = Readonly<{
  readonly operationHandle: string;
  readonly expiresAtMs: string;
}>;

export type RegistrySessionGenesisResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export class RegistryWriterErrorV12 extends Error {
  readonly name: "RegistryWriterErrorV12";
  readonly code: RegistryWriterErrorCodeV12;
  constructor(code: RegistryWriterErrorCodeV12, message: string);
}
```

`RegistryWriterErrorV12` exposes exactly `name` then `code`; message is inherited and non-normative. Raw
driver/programming/unclassified SQLite failures are not coerced. Public positive versions/revisions are
canonical `[1-9][0-9]*`, public nonnegative time is `0|[1-9][0-9]*`, and public digests are lowercase
`[0-9a-f]{64}`. The opaque handle has no public decoder or claim view.

The error decision order is exact and applies before family-specific mapping:

```text
capability/provenance
canonical input or handle
current authentication
current authorization
retained prestate, collision, or corruption
action-specific conflict
locked write and COMMIT outcome
```

The auth-free, non-disclosing cross-family classifier disposition order is exact but is not an exported
merged type:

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

### 7.3 Exact stored-fact and provenance capability shapes

```ts
export type RegistryStoredAssetPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly assetVersionId: string;
  readonly assetKind: "TOOL_MANIFEST" | "SKILL";
  readonly assetDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdByServicePrincipalId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export type RegistryStoredConfigurationPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly expectedAgentRowVersion: bigint;
  readonly agentRowVersion: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export interface RegistryAuthenticatedRequestContextV12 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly providerIssuer: string;
  readonly expiresAtMs: bigint;
}

export interface RegistryAuthenticatedRequestAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedRequestContextV12;
}

export interface RegistryAuthenticatedServiceContextV12 {
  readonly servicePrincipalId: string;
}

export interface RegistryAuthenticatedServiceAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedServiceContextV12;
}

export interface RegistryVerifiedWriteHandleComparisonV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssueRequestV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssuerV12 {
  issue(input: RegistryWriteHandleIssueRequestV12): RegistryPreparedWriteResultV12;
}

export interface RegistryVerifiedWriteHandleAcceptorV12 {
  accept(
    value: unknown,
    requestCanonicalBytes: Uint8Array,
  ): RegistryVerifiedWriteHandleComparisonV12;
}

export interface RegistryActorFactIntegrityPortV12 {
  assertExactActorFact(
    comparison: RegistryVerifiedWriteHandleComparisonV12,
  ): void;
}

export interface RegistryStoredActorFactIntegrityPortV12 {
  assertStoredAssetPublication(fact: RegistryStoredAssetPublicationFactV12): void;
  assertStoredConfigurationPublication(
    fact: RegistryStoredConfigurationPublicationFactV12,
  ): void;
}

export interface RegistryAdminPolicyLocalReopenPortV12 {
  assertAllRegistryAdminPolicyFactsExact(): void;
}

export interface RegistryStoredActorFactAggregateReopenPortV12 {
  assertAllStoredActorFactsExact(): void;
}

export interface RegistrySessionGenesisRequestV12 {
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly operation: RegistryVerifiedWriteHandleComparisonV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly title: string | null;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
}

export interface RegistrySessionGenesisRequestIssuerV12 {
  issue(input: RegistrySessionGenesisRequestV12): unknown;
}

export interface RegistrySessionGenesisRequestAcceptorV12 {
  accept(value: unknown): RegistrySessionGenesisRequestV12;
}

export interface RegistrySessionGenesisPortV12 {
  createSessionGenesis(
    requestCapability: unknown,
  ): Promise<RegistrySessionGenesisResultV12>;
}
```

Every accepted/returned structured record is a frozen null-prototype object; byte arrays are owned copies
and getters return fresh copies. Contexts, accepted comparisons, ports, and Session request roles are
factory-private `WeakSet` capabilities. `RegistryWriteHandleIssueRequestV12` alone is a strict frozen
null-prototype plain transfer value constructed directly by the named preparer; its three byte views are
private owned DATA properties, synchronously cap-checked and copied exactly once by the matching route-fixed
issuer, and are never reread. It is not a capability and does not use a public-shape provenance claim.
Copy/proxy/JSON/cross-realm/cross-factory/reconstruction of every genuine capability rejects before ids,
time, SQL, or DML. Issuer and acceptor are distinct reusable objects; a verified comparison is never a
signing grant, and a durable operation-handle string is copyable/reusable for exact retry, replay, reconnect,
and unknown-COMMIT classification. No raw key, signer, SQL/driver/connection, pair id, public brand,
serializer, generic reader, or capability enumerator escapes.

### 7.4 Exact live-reader DTOs and method order

All DTOs are frozen null-prototype values. Arrays and their elements are frozen. Public integer authority is
canonical decimal and public digest text is lowercase 64-hex.

```ts
export type RegistryLivePageInputV12 = Readonly<{
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryLivePageResultV12<T> = Readonly<{
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly pageSize: number;
  readonly consistency: "LIVE";
}>;

export type RegistryReadAdminAgentBootstrapInputV12 = Readonly<{
  readonly agentId: string;
  readonly conversationId: string | null;
}>;

export type RegistryListSelectableAgentsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryListSessionsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryOpenSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
}>;

export type RegistryAdminAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly status: "ACTIVE";
  readonly currentConfigVersion: string | null;
  readonly nextConfigVersion: string;
  readonly rowVersion: string;
}>;

export type RegistryCurrentConfigurationIdentityV12 = Readonly<{
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistryAgentAdminGrantProjectionV12 = Readonly<{
  readonly targetAction: "CONFIG_PUBLISH" | "INTERACTION_POLICY_MANAGE" | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistryInteractionGrantProjectionV12 = Readonly<{
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistrySelectedConversationPolicyV12 = Readonly<{
  readonly conversationId: string;
  readonly conversationStatus: "ACTIVE" | "REVOKED";
  readonly conversationRevision: string;
  readonly membershipStatus: "ACTIVE" | "REVOKED" | null;
  readonly membershipRevision: string | null;
  readonly interactionGrants: readonly RegistryInteractionGrantProjectionV12[];
}>;

export type RegistryAdminAgentBootstrapV12 = Readonly<{
  readonly agent: RegistryAdminAgentListItemV12;
  readonly currentConfiguration: RegistryCurrentConfigurationIdentityV12 | null;
  readonly currentAgentAdminGrants: readonly RegistryAgentAdminGrantProjectionV12[];
  readonly selectedConversation: RegistrySelectedConversationPolicyV12 | null;
}>;

export type RegistrySelectableAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly currentConfigVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistrySessionListItemV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
}>;

export type RegistryOpenSessionResultV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
}>;

export interface RegistryAdminPolicyReaderV12 {
  listAdminAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryLivePageInputV12,
  ): RegistryLivePageResultV12<RegistryAdminAgentListItemV12>;
  readAdminAgentBootstrap(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryReadAdminAgentBootstrapInputV12,
  ): RegistryAdminAgentBootstrapV12;
  listSelectableAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSelectableAgentsInputV12,
  ): RegistryLivePageResultV12<RegistrySelectableAgentListItemV12>;
  listSessionsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSessionsInputV12,
  ): RegistryLivePageResultV12<RegistrySessionListItemV12>;
  openSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryOpenSessionInputV12,
  ): RegistryOpenSessionResultV12;
}
```

`pageSize` is null for default/bound reuse or integer 1..100. First-page null means 50. Cursor-page null
reuses its authenticated value and non-null must equal it. Lists use ascending BINARY keyset, fetch
`pageSize + 1`, return at most `pageSize`, and emit a cursor only after the last returned key when one extra
row exists. All five reads reaccept current request provenance, reauthorize in one fresh read transaction,
mint no id/assertion/audit, and perform zero DML.

### 7.5 Exact local inputs, results, and named writer methods

```ts
export type RegistryCreateAgentInputV12 = Readonly<{
  readonly displayName: string;
}>;

export type RegistrySetOrgAdminActionGrantInputV12 = Readonly<{
  readonly targetAction:
    | "ADMIN_AGENT_LIST"
    | "ADMIN_AGENT_READ"
    | "AGENT_CREATE"
    | "CONVERSATION_MANAGE"
    | "ORG_ADMIN_GRANT_MANAGE"
    | "AGENT_ADMIN_GRANT_MANAGE";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetAgentAdminActionGrantInputV12 = Readonly<{
  readonly agentId: string;
  readonly targetAction:
    | "CONFIG_PUBLISH"
    | "INTERACTION_POLICY_MANAGE"
    | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateWebConversationInputV12 = Readonly<Record<never, never>>;

export type RegistrySetWebConversationStatusInputV12 = Readonly<{
  readonly conversationId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string;
}>;

export type RegistrySetConversationAgentMembershipInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetInteractionActionGrantInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly title: string | null;
}>;

export type RegistryAgentCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly currentConfigVersion: null;
  readonly nextConfigVersion: "1";
  readonly rowVersion: "1";
}>;

export type RegistryConversationCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly revision: "1";
  readonly status: "ACTIVE";
}>;

export type RegistryPolicyChangeResultV12 =
  | Readonly<{
      readonly kind: "CHANGED" | "REPLAYED";
      readonly operationId: string;
      readonly revision: string;
    }>
  | Readonly<{
      readonly kind: "UNCHANGED";
      readonly currentRevision: string;
    }>;
```

The empty conversation input must be a frozen null-prototype object with zero own keys; `{}` with inherited
or symbol keys is invalid. Prepare generates its target random id internally and returns no id claim. Every
revision string input is canonical positive decimal or null before entropy/time/SQL.

The writer method order and signatures are exactly:

```ts
export interface RegistryAdminPolicyWriterV12 {
  prepareCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
    operationHandle: string,
  ): RegistryAgentCreateResultV12;
  prepareSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
    operationHandle: string,
  ): RegistryConversationCreateResultV12;
  prepareSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
    operationHandle: string,
  ): Promise<RegistrySessionGenesisResultV12>;
}
```

Every R-local prepare accepts request, service, input in that order, performs zero DML, and returns only
opaque handle then expiry. Every R-local commit accepts request, service, identical input, handle in that
order. The three purpose families remain solely on their type-owned writers and are absent from this facade.
Session commit reaccepts both provenances,
recanonicalizes, accepts/compares the handle, reauthorizes, creates one fresh exact Session request, issues
one single-use private capability, and immediately calls B1 once. First attempted B1 call consumes it even on
synchronous throw, rejection, or unknown COMMIT; a retry repeats all current gates and mints a fresh object.

## 8. B7 pure crypto, framing, canonical requests, and fixed vectors

### 8.1 Primitive framing and closed request encoders

All text below is well-formed Unicode-scalar UTF-8 with no normalization. Lengths are byte lengths and every
integer accepted here is restricted to SQLite signed-64 range:

```text
F(text)   = u32be(UTF8(text).length) || UTF8(text)
B(bytes)  = u32be(bytes.length) || bytes
U64(n)    = unsigned 8-byte big-endian n, restricted to 0..INT64_MAX
O64(null) = 00
O64(n)    = 01 || U64(n)
T(null)   = 00
T(text)   = 01 || F(text)
```

The eleven named preparers, never a generic action dispatcher, own these exact canonical request bytes:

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

set_conversation_status_request =
  ASCII("agent-platform/registry-request/set-conversation-status/v1") || 00 ||
  F(conversation_id) || F(desired_status) || U64(expected_revision)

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

Display is 1..256 UTF-8 bytes; title is null or 1..512; configuration canonical JSON is at most 1,048,576;
the complete Tool-v2/Skill-v2 framed message remains its accepted purpose-owner bytes and the aggregate B7
request cap is 67,108,864. ACTOR subject issuer is exact empty text; GROUP/ROLE issuer/id are 1..1,024 bytes
and must be obtained from the private current-session subject capability.

### 8.2 Random-id encoder, route tags, and semantic claims

The R API owns one pure closed random-id encoder. It accepts an exact built-in, non-detached, non-shared,
non-resizable 16-byte `Uint8Array`, copies it before encoding, and returns exactly 26 ASCII bytes:

```text
WRITE_OPERATION       -> rwo_
ACTOR_ASSERTION       -> asn_
ACTOR_AUDIT_EVENT     -> aud_
TRACE                 -> trc_
AGENT                 -> agt_
CONVERSATION          -> cnv_
SESSION               -> ses_
TOOL_MANIFEST_VERSION -> tmv_
SKILL_VERSION         -> skv_
```

Each named prepare performs provenance, input, authorization, exact-prestate, and issue/expiry sampling
before its independent `randomBytes(16)` calls. There is no retry, substitution, database entropy, reused
draw, or fallback. Exact draw order and budget are:

| Tag | Named route | Draw order | Bytes |
|---:|---|---|---:|
| `01` | create Agent | `WRITE_OPERATION, AGENT, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 80 |
| `02` | set organization-admin grant | `WRITE_OPERATION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 64 |
| `03` | set Agent-admin grant | `WRITE_OPERATION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 64 |
| `04` | publish configuration | `WRITE_OPERATION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 64 |
| `05` | publish Tool manifest | `WRITE_OPERATION, TOOL_MANIFEST_VERSION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 80 |
| `06` | publish Skill version | `WRITE_OPERATION, SKILL_VERSION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 80 |
| `07` | create conversation | `WRITE_OPERATION, CONVERSATION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 80 |
| `08` | set conversation status | `WRITE_OPERATION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 64 |
| `09` | set conversation-Agent membership | `WRITE_OPERATION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 64 |
| `0a` | set interaction grant | `WRITE_OPERATION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 64 |
| `0b` | create Session | `WRITE_OPERATION, SESSION, ACTOR_ASSERTION, ACTOR_AUDIT_EVENT, TRACE` | 80 |

The eleven route-fixed reusable issuer capabilities carry the tags above. The issue transfer value carries
no signing authority. Its exact claims are:

```text
canonical_claims =
  01 || route_tag ||
  F(action) || F(operation_id) || F(assertion_id) || F(audit_event_id) ||
  F(fact_kind) || F(org_id) || F(actor_id) || F(auth_session_id) ||
  T(application_id) || T(installation_id) || T(conversation_id) ||
  T(agent_id) || T(session_id) ||
  B(fact_identity_canonical_bytes) || B(request_digest_raw32) ||
  F(trace_id) || U64(issued_at_ms) || U64(expires_at_ms)
```

`request_digest_raw32` is exactly `SHA256(canonical_request_bytes)`. It never substitutes for the full
request bytes in the write HMAC. The exact fact identity is:

```text
fact_identity_canonical_bytes =
  ASCII("agent-platform/registry-fact-identity/v1") || 00 ||
  F(service_principal_id) || F(request_application_id) || F(request_installation_id) ||
  F(authorizing_action) || F(matched_subject_kind) ||
  F(matched_subject_issuer) || F(matched_subject_id) ||
  U64(authorization_revision) ||
  O64(conversation_revision) || O64(conversation_agent_revision) ||
  O64(interaction_grant_revision) || O64(expected_target_revision) ||
  O64(expected_agent_row_version) || B(route_target)
```

Route targets are exact and have no unknown tail:

```text
route_target[01] = 01||F(agent_id)
route_target[02] = 02||F(target_action)||F(subject_kind)||F(subject_issuer)||F(subject_id)||
                   F(desired_status)||O64(expected_revision)
route_target[03] = 03||F(agent_id)||F(target_action)||F(subject_kind)||F(subject_issuer)||
                   F(subject_id)||F(desired_status)||O64(expected_revision)
route_target[04] = 04||F(agent_id)||U64(expected_agent_row_version)||U64(config_version)||
                   B(configuration_digest_raw32)||B(resolved_bundle_digest_raw32)
route_target[05] = 05||F(agent_id)||F(asset_version_id)||F("TOOL_MANIFEST")||B(asset_digest_raw32)
route_target[06] = 06||F(agent_id)||F(asset_version_id)||F("SKILL")||B(asset_digest_raw32)
route_target[07] = 07||F(conversation_id)
route_target[08] = 08||F(conversation_id)||F(desired_status)||U64(expected_revision)
route_target[09] = 09||F(conversation_id)||F(agent_id)||F(desired_status)||O64(expected_revision)
route_target[0a] = 0a||F(conversation_id)||F(agent_id)||F(target_action)||F(subject_kind)||
                   F(subject_issuer)||F(subject_id)||F(desired_status)||O64(expected_revision)
route_target[0b] = 0b||F(conversation_id)||F(agent_id)||F(session_id)||T(title)||U64(config_version)||
                   B(configuration_digest_raw32)||B(resolved_bundle_digest_raw32)
```

For routes `04/05/06`, R validates and re-encodes only its outer domain, field order, framing, caps, and
absence of trailing bytes. The purpose-canonical inner bytes remain opaque to R. Each purpose owner imports
`{ createHash, randomBytes }` in that order, hashes the complete outer request with direct SHA-256, constructs
the strict issue value itself, and passes it to its route-fixed issuer. R never imports a purpose codec.

### 8.3 Root schedule, verifier, write handle, and cursor

Let `K` be exactly 32 bytes captured once from an unselected Registry-request root adapter. It is independent
of #54 and OIDC roots. Derive three 32-byte RFC-5869 HKDF-SHA256 keys with exact ASCII and no terminal NUL:

```text
salt = agent-platform/registry-request-key-schedule/v1

info[verifier] = agent-platform/registry-request-key-verifier-key/v1
info[write]    = agent-platform/registry-write-handle-mac-key/v1
info[cursor]   = agent-platform/registry-live-page-cursor-mac-key/v1
```

SQLite stores only this installation-bound raw32 verifier HMAC:

```text
verifier_message =
  ASCII("agent-platform/registry-request-root-key-verifier/v1") || 00 ||
  F(org_id) || F(application_id) || F(installation_id)

registry_request_key_verifier = HMAC-SHA256(K_verifier, verifier_message)
```

The root and derived keys never enter SQLite. Alpha has no key id, previous key, fallback, online rotation,
cleanup, repair, or second root. Root length 31/33 and verifier mismatch fail before any browser-authenticated
role escapes.

```text
write_message =
  ASCII("agent-platform/registry-write-handle/v1") || 00 ||
  B(canonical_claims_bytes) || B(canonical_request_bytes)

write_token =
  rwh1_ || base64url_unpadded(canonical_claims_bytes) || "." ||
  base64url_unpadded(HMAC-SHA256(K_write, write_message))

cursor_message =
  ASCII("agent-platform/registry-live-page-cursor/v1") || 00 ||
  B(canonical_cursor_claims_bytes)

cursor_token =
  rcu1_ || base64url_unpadded(canonical_cursor_claims_bytes) || "." ||
  base64url_unpadded(HMAC-SHA256(K_cursor, cursor_message))
```

Claims are nonempty and at most 32,768 bytes. Request bytes are nonempty and at most 67,108,864. Each token
has exactly one ASCII dot and a 43-character base64url MAC body; both bodies decode and re-encode byte-
exactly. Handle acceptance requires the recanonicalized request bytes, so a digest-only comparison is
invalid. O stores the exact owned request bytes and separately derived raw32 SHA-256 lookup digest.

`RegistryVerifiedWriteHandleAcceptorV12.accept(value, requestCanonicalBytes)` preflights before every copy,
base64 decode, or size-proportional allocation. The handle must be an ASCII `rwh1_` string of total length
51..43,740, with claims segment length 2..43,691 and MAC segment length exactly 43. The request must be an
exact built-in non-detached, non-shared, non-resizable `Uint8Array` view of length 1..67,108,864 and pass its
route-specific outer/framing cap with no unknown tail. Only then may the acceptor own one request copy, decode
bounded claims/MAC, and require:

```text
claims.route_tag
= fact_identity.route_target leading tag
= route derived from exact request-domain bytes
```

It verifies claim canonicality, route action/fact/scope, raw request digest, and the MAC over claims plus the
supplied complete request. It validates expiry field grammar/range/binding but does not reject based on wall
time before durable classification. After fresh authentication and authorization, exact committed completion
is `REPLAYED` even after expiry; clean absence or exact rollback may work/retry only while unexpired and is
otherwise `IDEMPOTENCY_EXPIRED`; complete foreign occupation is `ID_COLLISION`; every partial/mixed/impossible
graph is corruption. The handle is a durable copyable/serializable string, never a one-use capability.

The semantic handle-claim codec has version byte `01` and the eleven closed route tags above. No untyped map
or caller-selected action dispatcher is admitted. Cursor claims are exact:

```text
01 ADMIN_AGENT_LIST
02 AGENT_SELECT
03 SESSION_LIST

canonical_cursor_claims =
  01 || list_tag ||
  F(org_id) || F(application_id) || F(installation_id) ||
  F(auth_session_id) || F(actor_id) || B(list_scope) ||
  U64(page_size) || F(last_binary_id) ||
  U64(issued_at_ms) || U64(expires_at_ms)

list_scope[01] = empty bytes
list_scope[02] = F(conversation_id)
list_scope[03] = F(conversation_id) || F(agent_id)
```

`last_binary_id` is `agent_id` for tags 01/02 and `session_id` for tag 03. Page size is 1..100, default 50.
Cursor expiry is
`min(database_issue+900000, current auth/provider expiry)`; write first-use expiry is
`min(database_issue+300000, current auth/provider expiry)`. Bad grammar/MAC/binding is `INVALID_CURSOR` or
`INVALID_INPUT`; valid cursor expiry is `CURSOR_EXPIRED`; clean-absent expired handle is
`IDEMPOTENCY_EXPIRED`. Exact committed replay still requires fresh current authorization but may be disclosed
after handle expiry.

### 8.4 Independent golden vector A

```text
root = 000102030405060708090a0b0c0d0e0f101112131415161718191a1b1c1d1e1f
org = org-alpha
application = app-console
installation = ins_AAAAAAAAAAAAAAAAAAAAAA
claims = ASCII("registry-write-claims-vector-a")
request = UTF8({"displayName":"Agent α"})
cursor_claims = ASCII("registry-cursor-claims-vector-a")
```

Derived verifier/write/cursor keys, in that order:

```text
b50934171ef1301b159a5b9800f8d98fc0a0716657b9d4ff83eae6d1911eb1c5
da8ec3b443ae116c641d135208d667835bb033d7f14386e604b87b87dd2e98dd
e2be800f741aefc1b6ed9eacd178ca807fa3b47dd5aba92e59553afa489688ea
```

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

### 8.5 Independent golden vector B

Vector B uses root `fffefdfcfbfaf9f8f7f6f5f4f3f2f1f0efeeedecebeae9e8e7e6e5e4e3e2e1e0`,
`org-é`, NFD `app-e\u0301`, installation `ins_CCCCCCCCCCCCCCCCCCCCCC`, binary write claims
`00010203fffefdfc0072656769737472792d77726974652d62`, request
`UTF8({"displayName":"\uFEFF代理😀"})`, and cursor claims `ff00aa55637572736f722d62`. Here `\u0301` and
`\uFEFF` denote their single Unicode scalars, not six ASCII escape characters.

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

Python standard-library RFC-5869/HMAC/u32 framing and an independent Node manual-HKDF encoder must reproduce
both vectors byte-for-byte. These vectors freeze only pure B7 key/framing/token bytes; they do not select a
root adapter, authenticate a Web request, freeze the still-conditional semantic claim codec, or authorize a
product token surface.

## 9. Fixed reader, writer, classifier, and reopen order

### 9.1 Statement rules and ownership cutline

Every statement is fixed text, `main.`-qualified, uses anonymous `?` binds, and has one frozen bind and
projection order. INTEGER authority values use driver bigint mode; TEXT/BLOB projections include raw
`typeof(column)` immediately before the value unless the expression is a fixed literal. There is no
`SELECT *`, dynamic identifier, dynamic `IN`, caller-selected order, offset, total count, generic repository,
raw database, or current-pointer reconstruction of a historical receipt.

This annex owns only R-local statements. The six purpose-operation roles retain the exact operational-owner
SQL at pinned SHA `2b98e0e0...a226`; B1 owns Session-genesis DML/classification/reopen; B2 owns assertion
consumption/reverse positions. They are conditional capability imports and are not copied, guessed, or
assigned a path/hash here. The three cross-guards own no reader or writer statement.

The closed statement-group order is:

```text
01 authentication/currentness
02 authorization
03 global random-id classification
04 policy/current facts
05 R-local actor-fact writes
06 conditional purpose-operation roles
07 live reads
08 completed reopen
```

### 9.2 Authentication and authorization readers

| Order | Exact statement name | Bind order | Result order |
|---:|---|---|---|
| 1 | `select_current_auth_session_actor` | `org_id, application_id, installation_id, auth_session_id, actor_id, now_ms` | auth `org_id, application_id, installation_id, auth_session_id, actor_id, issuer, expires_at_ms, provider_expires_at_ms, status`; Actor `issuer, status, row_version` |
| 2 | `select_current_auth_session_subjects` | `org_id, application_id, installation_id, auth_session_id` | `subject_kind, subject_id`, ordered BINARY by both |
| 3 | `select_authenticated_service_principal` | `service_principal_id` | `service_principal_id` |
| 4 | `select_current_org_admin_grant_revision` | `org_id, action, matched_subject_kind, matched_subject_issuer, matched_subject_id` | selector `current_revision`; revision `status` |
| 5 | `select_current_agent_admin_grant_revision` | `org_id, agent_id, action, matched_subject_kind, matched_subject_issuer, matched_subject_id` | Agent `status`; selector `current_revision`; revision `status` |
| 6 | `select_current_conversation_a_and_interaction_b_revision` | `org_id, application_id, installation_id, conversation_id, agent_id, interaction_action, matched_subject_kind, matched_subject_issuer, matched_subject_id` | conversation `current_revision,status`; A `current_revision,status`; B `current_revision,status` |

The six payloads are exact semantic single-row readers: each selector joins its immutable row at
`current_revision`; all required statuses equal `ACTIVE`; zero rows is denial/not-found according to the
already-completed parent-existence gate; more than one row is corruption. Subject selection occurs before
these statements and is deterministic `ACTOR`, then `GROUP`, then `ROLE`, each BINARY issuer/id; the exact
winning triple is retained in A and cannot be replaced by a caller spelling.

### 9.3 Random-id classifier and local owner positions

The classifier statement names remain exactly, in order:

```text
select_operation_id_any_scope
select_assertion_id_any_scope
select_audit_event_id_any_scope
select_trace_id_any_scope
select_agent_id_any_scope
select_conversation_id_any_scope
select_asset_version_id_any_scope
select_session_id_any_scope
```

Each accepts one canonical id bind and returns zero or more rows ordered by `owner_tag COLLATE BINARY,
owner_key COLLATE BINARY`. A row projection is exactly `owner_tag, owner_key`; `owner_key` is a length-framed
canonical concatenation of the owning PK, not a lossy delimiter join. The R-local search positions are exact:

| ID domain | R-local owner/reverse columns, in scan order |
|---|---|
| operation | `web_registry_write_operations.operation_id`; `platform_actor_assertions.write_operation_id`; `platform_actor_audit_events.write_operation_id`; five revision-table `write_operation_id` columns in table order; `platform_agents.created_by_write_operation_id`; `web_session_bindings.write_operation_id` |
| assertion | `web_registry_write_operations.assertion_id`; `platform_actor_assertions.assertion_id`; `platform_actor_audit_events.actor_assertion_id`; five revision-table `changed_by_actor_assertion_id` columns; `platform_agents.created_by_actor_assertion_id`; `platform_sessions.created_by_actor_assertion_id` |
| audit | `web_registry_write_operations.audit_event_id`; `platform_actor_audit_events.audit_event_id`; five revision-table `changed_by_audit_event_id` columns |
| trace | profile `created_trace_id`; O/A/E `trace_id`; five revision-table `change_trace_id` columns; Agent `created_trace_id`; Session `created_trace_id` |
| Agent | every R `agent_id` owner/reverse column in section-3 table/column order, excluding NULL rows |
| conversation | every R `conversation_id` owner/reverse column in section-3 table/column order, excluding NULL rows |
| asset version | O/E `asset_version_id` local reverse columns; purpose-owner parent/content positions are conditional |
| Session | O/A/E `session_id`; `platform_sessions.session_id`; `web_session_bindings.session_id` |

Purpose/B1/B2 scanners contribute their own closed positions through private classifier roles only after
their exact sources exist. R never infers their table paths. Classification order is: all current ids clean
absent; exact complete current graph; any collision whose every position belongs to complete internally valid
foreign graphs is `ID_COLLISION`; every other partial/mixed/impossible presence is corruption. Only after
clean absence may configuration inspect a valid version winner or asset inspect its content key. Trace is a
first-class random id and follows the same precedence.

### 9.4 Current-fact readers

| Order | Exact statement | Bind order | Result order |
|---:|---|---|---|
| 1 | `select_org_grant_selector_and_revision` | `org_id, action, subject_kind, subject_issuer, subject_id` | selector `current_revision`; revision `status, write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id, changed_by_audit_event_id, seeded_by_service_principal_id, change_trace_id, changed_at_ms` |
| 2 | `select_agent_grant_selector_and_revision` | `org_id, agent_id, action, subject_kind, subject_issuer, subject_id` | selector `current_revision`; revision `status, write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id, changed_by_audit_event_id, change_trace_id, changed_at_ms` |
| 3 | `select_conversation_selector_and_revision` | `org_id, application_id, installation_id, conversation_id` | selector `current_revision`; revision `status, write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id, changed_by_audit_event_id, change_trace_id, changed_at_ms` |
| 4 | `select_conversation_agent_selector_and_revision` | `org_id, application_id, installation_id, conversation_id, agent_id` | selector `current_revision`; revision `status, write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id, changed_by_audit_event_id, change_trace_id, changed_at_ms` |
| 5 | `select_interaction_grant_selector_and_revision` | `org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id` | selector `current_revision`; revision `status, write_operation_id, changed_by_actor_id, changed_by_actor_assertion_id, changed_by_audit_event_id, change_trace_id, changed_at_ms` |
| 6 | `select_agent_prestate` | `org_id, agent_id` | `display_name, status, current_config_version, next_config_version, row_version, created_by_actor_id, created_by_actor_assertion_id, created_by_write_operation_id, created_trace_id, created_at_ms, updated_at_ms` |

Every selector query joins the exact immutable selected row, returns at most one row, rejects raw type/codec
mismatch as corruption, and never silently substitutes a current row for the immutable handle-bound fact.

### 9.5 R-local DML payload order

The exact prepared DML-name order is:

```text
insert_registry_write_operation
insert_actor_assertion
insert_actor_audit_event
insert_agent
insert_org_grant_selector
update_org_grant_selector
insert_org_grant_revision
insert_agent_grant_selector
update_agent_grant_selector
insert_agent_grant_revision
insert_conversation_selector
update_conversation_selector
insert_conversation_revision
insert_conversation_agent_selector
update_conversation_agent_selector
insert_conversation_agent_revision
insert_interaction_grant_selector
update_interaction_grant_selector
insert_interaction_grant_revision
```

Every insert names all table columns in exact physical section-3 order. `insert_registry_write_operation`
uses the exact expression `CAST(unixepoch('subsec') * 1000 AS INTEGER)` instead of a bind at physical column
`committed_at_ms` and ends with `RETURNING committed_at_ms`; SQLite's one-step stable time value is then the
sole sample bound into A/E/F. Every other R-local insert has one anonymous bind per named column in physical
order. The five update statements set only `current_revision = ?`; their WHERE binds are
the selector PK columns in physical order followed by `current_revision = ?`, so bind order is
`new_revision, PK..., expected_current_revision`. Success requires `changes() = 1` immediately after the
statement; zero is revision loss and any other value is corruption. No `RETURNING`, UPSERT, REPLACE,
OR IGNORE, dynamic column, or caller-provided SQL is admitted, except the single exact O time `RETURNING`
just specified. Profile capture likewise writes `created_at_ms` with the same in-statement database
expression and returns no product authority.

The family row orders are exact:

```text
Agent:                  O -> A -> E -> Agent F last
organization grant:    O -> A -> E -> selector INSERT/UPDATE -> revision F last
Agent grant:           O -> A -> E -> selector INSERT/UPDATE -> revision F last
conversation birth:    O -> A -> E -> selector INSERT -> revision F last
conversation CAS:      O -> A -> E -> selector UPDATE -> revision F last
conversation-Agent A:  O -> A -> E -> selector INSERT/UPDATE -> revision F last
interaction grant B:   O -> A -> E -> selector INSERT/UPDATE -> revision F last
configuration:         O -> A -> refs -> E -> imported #51 F last; external cross-guard owns sole Agent CAS
asset:                 O -> A -> E -> imported children -> imported #53 F last
Session:               B1 alone owns O -> A -> Session -> transcript -> workspace -> PSE -> SESSION_LAZY
                       -> allocator -> E -> binding F last
```

R does not prepare Session/Transcript/Workspace/PSE/allocator/binding DML and does not prepare #51/#53 child
or parent DML. The normal local transaction owns one outer `BEGIN IMMEDIATE`; purpose modules use their exact
accepted savepoint protocol; B1 owns the whole Session transaction. There is no completion S.

### 9.6 Conditional purpose roles, live reads, and completed reopen

The six conditional operation roles retain this exact order:

```text
ASSET_PUBLICATION_WRITE
ASSET_PUBLICATION_STORED_FACT_READ
ASSET_PUBLICATION_REOPEN
CONFIGURATION_PUBLICATION_WRITE
CONFIGURATION_PUBLICATION_STORED_FACT_READ
CONFIGURATION_PUBLICATION_REOPEN
```

The five live reader names/order are exact:

```text
list_admin_agents_after_id
read_admin_agent_bootstrap
list_selectable_agents_after_id
list_sessions_after_id
open_session_exact
```

All live reads reaccept current request provenance and current authorization, mint no assertion, perform zero
DML, and disclose no total count. Lists use BINARY keyset `id > last_id`, page size 1..100/default 50, fetch
`limit+1`, return at most limit, and mint a cursor only from the last returned row. Admin list projects Agent
`agent_id, display_name, status, current_config_version, next_config_version, row_version`; bootstrap adds the
exact current configuration identity only after #51/private resolver validation. Selectable Agent list binds
the exact active conversation and projects the same Agent fields. Session list projects
`session_id, agent_id, title, status, created_config_version, created_configuration_digest,
created_resolved_bundle_digest, created_at_ms`; open projects the same row plus exact
`application_id, installation_id, conversation_id`. All public integer fields are canonical decimal strings.

Completed reopen has exactly these seven orchestration calls, in order:

```text
assert_registry_request_profile
assert_all_org_grant_histories
assert_all_agents_and_agent_grant_histories
assert_all_conversation_a_b_histories
assert_all_actor_fact_operations_assertions_audits
assert_all_trace_id_owner_and_reverse_positions
assert_all_session_binding_last_graphs
```

It scans every scope/PK in BINARY order, validates raw types/codecs/dense revisions/status alternation, exact
O/A/E/F reverse totality, Alternative-N request-vs-action scope, retained historical #54 birth provenance,
B8 descendants, and Session binding-last completeness. It performs zero DML and returns only `void`.
Current auth/session/Actor/grant selector status is deliberately not re-applied as historical validity: a
later revocation denies fresh disclosure/retry but does not corrupt an exact birth-time retained graph.
The aggregate glue closes over the asset, configuration, and R-local reopen ports after exact composition and
exports one aggregate-only port. B4 receives and calls only that one-method aggregate port; it never receives
the three underlying reopen roles, single-row fact methods, SQL, a database, or rows.

## 10. Dual-driver extraction, rollback, adversarial, and RED-first evidence

All executed evidence uses the exact current section-3/4 runtime SQL strings extracted independently from
this document. It is research evidence only; no test or production file was created or edited.

### 10.1 Current mechanical controls

| Control | Node `DatabaseSync` | `better-sqlite3` | State |
|---|---:|---:|---|
| extracted SQL payloads | 89 | 89 | `[V]` |
| installed tables/indexes/triggers | 17 / 1 / 71 | 17 / 1 / 71 | `[V]` |
| raw `sqlite_schema.sql` equals extracted input | 89 / 89 | 89 / 89 | `[V]` |
| pinned service/#54/#51/#53 streams plus R co-install | 27 tables / 1 index / 107 triggers; FK check empty | same | `[V]` |
| pinned-parent Agent O/A/E/F positive | exact service + #54 birth rows; 1/1/1/1; FK check empty | same | `[V]` |
| tables report STRICT and WITHOUT ROWID | 17 / 17 | 17 / 17 | `[V]` |
| columns / PK / extra UNIQUE | 247 / 17 / 33 | same | `[V]` |
| FK signatures / local column positions / CHECKs | 71 / 170 / 142 | same | `[V]` |
| sole index key | six BINARY ASC columns | same | `[V]` |
| injected execute failure + caller rollback | ordinals 1..89 leave zero R objects | same | `[V]` |
| closed named-CHECK lexer positive spans | 1,843 and 1,888 bytes, exact hashes | driver-independent raw scan | `[V]` |
| independent named-CHECK reference-lexer negatives | 29 / 29 rejected; escaped/nested positive accepted | driver-independent raw scan | `[V]` |
| source scanner exact-envelope / G5 attacks | 31 / 31 rejected; escaped/nested positive accepted | fresh extracted source | `[V]` |
| raw assertion-table exterior tamper through actual schema assert | 10 / 10 rejected | 10 / 10 rejected | `[V]` |
| normalization-equal interior predicate tamper through actual schema assert | named-CHECK mismatch rejected | same | `[V]` |
| untouched fresh-connection schema assert | initial database list `main`; assert passes; final `main,temp`; zero DML | same | `[V]` |
| exact/mixed-case TEMP table/trigger/view before and after install | 12 / 12 rejected; zero DML | 12 / 12 rejected; zero DML | `[V]` |
| complete-89 attached schema / main database-list shadow | attached 2 / 2 and shadow 4 / 4 rejected; zero DML | same | `[V]` |
| Alternative-N conceptual positive rows | 12 / 12 | 12 / 12 | `[V]` |
| wrong plane or N/P scope shape rejected | 253 / 253 enumerated negatives | same | `[V]` |
| wrong retained-revision shape rejected | 76 / 76 enumerated negatives | same | `[V]` |
| full-valid O/A/E/F arm manifest, recursive OFF/ON | 2 / 2 commits; O/E/F 9/9/9, A 12 conceptual shapes | same | `[V]` |
| O P/N arm-column flips / required sole-F nulls / wrong birth authority | 486 / 486; 18 / 18; 2 / 2 rejected | same | `[V]` |
| E P/N arm-column flips | 306 / 306 table-CHECK rejects | same | `[V]` |
| full-graph O/A/E/F changed-byte correlation | 26 / 50 / 120 / 18 expected outcomes | same | `[V]` |
| complete AGENT O/A/E/F positive graph | exactly 1/1/1/1 committed | same | `[V]` |
| missing sole-F edge after two-valued CHECK fix | 9 / 9 rejected at O INSERT; zero partial rows | same | `[V]` |
| nullable O-arm comparison after `IS NOT TRUE` fix | 4 / 4 rejected with exact completeness RAISE | same | `[V]` |
| O subject-tuple CHECK after `IS TRUE` fix | 3 partial tuples rejected; 3 closed tuples accepted | same | `[V]` |
| organization-grant revisions 1 then 2 | selector current 2 / `REVOKED`; O/A/E each 2 | same | `[V]` |
| all five selector/revision families + Agent | 10 complete O/A/E graphs; all FKs clean | same | `[V]` |
| complete Session binding-last graph | O/A/Session/E/binding each one; all FKs clean | same | `[V]` |
| policy fact-discriminator swaps | PPN-for-A and PNN-for-B both rejected | same | `[V]` |
| revision-one `REVOKED` attacks | four actor-writable F births rejected; conversation rejected at O first | same | `[V]` |
| revoked retained-parent attacks | fresh Session/interaction-policy assertions both rejected | same | `[V]` |
| every trigger's sole RAISE reached independently | 71-trigger manifest exact; 88 / 88 DML attacks | same | `[V]` |
| 17-table `OR REPLACE` / `OR IGNORE` conflicts | 17/17 rejected with recursive OFF and ON | same | `[V]` |
| 17-table same-value UPDATE / DELETE | 17/17 rejected with recursive OFF and ON | same | `[V]` |
| integrated retained-table trigger matrix | 136 / 136 rejected; all 17 retained counts unchanged | same | `[V]` |
| formal conditional/unconditional trigger-outcome grid | 228 / 228 cells | same | `[V]` |
| changed UPDATE / UPSERT | 34 / 34; 34 / 34 rejected | same | `[V]` |
| PK plus 33 extra-UNIQUE conflicts | 100 / 100 rejected; 98 no-replace, 2 binding-authority | same | `[V]` |
| 19 deferred-FK COMMIT families | 38 / 38 COMMIT rejects | same | `[V]` |
| signed-64 selector / Agent guards | 10 / 10; 4 / 4 exact rejects | same | `[V]` |
| five selector-family birth / CAS-update matrix | 10 / 10 births; 30 / 30 CAS/update cases | same | `[V]` |
| five revision-family invariant matrix | 25 / 25 revision-one/dense/opposite/same/gap cases | same | `[V]` |
| B7 vectors A/B | independent Node manual HKDF exact | independent Python stdlib exact | `[V]` |
| canonical enum arrays / action-partition preimage | four arrays byte-sorted; 302 bytes / `2532d876...a046` | independent literal framing exact | `[V]` |
| 1,309-byte assertion-partition owned payload | `80d37559...c447` | independent Python framing exact | `[V]` |

The scope enumeration is 11 actions x 3 planes x 8 three-column N/P shapes = 264 cases, exactly eleven
accepted and 253 rejected. The revision enumeration is 11 actions x 8 three-revision N/P shapes = 88 cases,
exactly twelve accepted (including both policy shapes) and 76 rejected. The twelve conceptual positive run
includes the two identical policy scope tuples with their distinct `PNN` and `PPN` revision states.

The independent focused raw-lexer negatives cover NUL; line and block comments; id/prefix spoofs in all four quote
states; doubled `]]`; unnamed-equivalent plus prefix spoof; zero, two, and named-plus-spoof duplicates;
different constraint spacing; a token after the CHECK close; semicolon, trailing whitespace/token, and an
appended second CREATE; every unclosed quote state and an unclosed parenthesis; an empty element; wrong
predicate bytes/hash; and hashes over the outer CHECK, full named clause, or table. All 29 reject. A separate
positive with nested parentheses plus escaped single-, double-, and backtick-quote bytes and a bracketed
identifier accepts. After the source scanner was corrected to the accepted byte-zero-prefix, first-body,
depth-1-element, five-state, exact-suffix/EOF algorithm, a fresh extraction rejected all 27 G5 attack families
and accepted the same nested/escaped positive. The current runtime spans independently reproduce the two
section-2.1 byte counts and hashes.

The correction closed one independently reproduced P1. Before the correction, the actual schema assertion on
both drivers accepted ten raw `platform_actor_assertions` catalog mutations that normalization erased: a
leading SP, HTAB, LF, or BOM; a trailing SP, HTAB, LF, or form feed; a terminal semicolon; and a semicolon
followed by whitespace. The corrected source rejects all ten on each driver while the exact baseline passes.
Its scanner additionally requires the exact table prefix at byte zero; exactly one raw id and named prefix;
one executable depth-1 element; no NORMAL-state comment; balanced nested parentheses; single-, double-, and
backtick-doubling only; first-`]` bracket close with doubled-`]` rejection; only HTAB/LF/CR/SP element
whitespace; and the exact `) STRICT, WITHOUT ROWID` suffix followed by immediate EOF.

A second independently reproduced P1 was in schema-assertion query order. A genuinely untouched connection
lists only `main`; the prior source required `main,temp` before its first TEMP-catalog read and therefore
depended on caller pre-initialization. The corrected assertion now checks the main
`pragma_database_list` shadow, performs its exact read-only owned-name query against `sqlite_temp_schema`,
rejects any collision, and only then requires `main.pragma_database_list()` to contain exactly `main,temp`.
On both drivers an untouched connection moved from `main` to `main,temp`, passed the exact 89-object baseline,
and left `total_changes()` stable. Case-variant TEMP tables, triggers, and views created before or after main
installation were safe in all twelve exact/mixed-case phase/type combinations per driver; the pre-install
view poison failed installation and caller rollback left zero R objects, while assertion-reachable poisons
rejected with zero DML. A complete 89-object attached database and main database-list shadows also rejected.

The positive Agent graph uses exact #54/service/#51/#53 structural stubs only as non-owner parents, seeds the
exact current `AGENT_CREATE` organization grant, inserts O with the in-statement database-time expression,
then A, E, and Agent F, and commits under `foreign_keys=ON`. It proves syntax plus one real trigger/FK cycle;
the four-setting full-valid arm matrix in section 13.6 supplies the remaining arm credit.

The organization-grant positive runs `ADMIN_AGENT_READ` from absent selector/history through actor-written
revision 1 `ACTIVE`, then an exact expected-revision 1 selector CAS plus dense revision 2 `REVOKED`. Each
transaction closes one O/A/E graph and commits under `foreign_keys=ON`; the final selector points to revision
2 and exactly two revisions, operations, assertions, and audit rows remain. The two drivers produced the same
result. This proves both branches of the corrected expected/resulting revision arithmetic for one grant
family. Section 13.6 supplies the other schema-family and signed-64 guard credit; writer races remain held.

The wider positive sequence commits Agent creation; the organization grant above; Agent-admin grant revisions
1/2; Web-conversation revision 1; conversation-Agent revisions 1/2; interaction-grant revisions 1/2; and the
binding-last Session graph. Before later revocations, Session creation inserts O, A, Session, E, then binding,
using one exact configuration parent and current conversation, membership, and interaction revision 1. Both
drivers end with eleven complete O/A/E graphs, one Session/binding pair, and an empty
`PRAGMA foreign_key_check`. That earlier wider sequence exercised only Conversation birth and therefore
supplies no status-CAS credit. Accepted C1 adds the distinct status-CAS writer pair; section 13.4 separately
exercises its schema transaction and stale-selector invariant without choosing the still-held DB-role SQL
placement.

The four current pinned external schema-object streams were also installed ahead of these exact R bytes,
without substituting stubs: service-principal namespace, #54 identity ingress, #51 configuration C, and #53
Agent assets. Both drivers produced 27 tables, the sole R index, 107 triggers, and an empty FK check. This
co-install proves object-name and DDL compatibility. A second run created an exact service-principal row,
#54 installation, active Actor, and active zero-subject auth session through their real birth triggers, then
committed one Agent O/A/E/F graph through R; both drivers ended at 1/1/1/1 with an empty FK check. The wider
eleven-graph sequence above continues to use minimal structural parents so that no external owner trigger is
silently treated as R-owned evidence.

Two locally legal policy assertion shapes were deliberately cross-paired with the wrong O fact kind. PPN for
`CONVERSATION_AGENT_REVISION` and PNN for `INTERACTION_GRANT_REVISION` both reach and fail the exact
`actor_fact_close_exact` discriminator. Separately, one retained row in every table was attacked using
`INSERT OR REPLACE`, `INSERT OR IGNORE`, same-value UPDATE, and DELETE with recursive triggers both OFF and ON.
All 136 attempts aborted and savepoint rollback preserved the complete graph. Section 13.6 separately closes
changed UPDATE, UPSERT, every PK/extra-UNIQUE spelling, and the formal exact-RAISE attribution grid without
treating RAISE text as an API result.

The sole-F-edge regression independently removed each of the nine selected edge values while retaining its
otherwise valid O arm. All nine now fail the table CHECK at O INSERT on each driver, so no partial row reaches
COMMIT. Four separately reproduced null-valued comparisons in the CONFIGURATION and CONVERSATION_REVISION O
arms now reach `complete_exact` and fail with exactly `Registry write-operation arm is not complete` on both
drivers. A complete Agent O/A/E/F graph still commits as 1/1/1/1 with an empty foreign-key check.

The table-only subject-tuple regression separately rejects `ACTOR/null/valid-id`, `ACTOR/empty/null`, and
`null/empty/valid-id`, while accepting the all-null, exact ACTOR, and exact GROUP shapes on both drivers. A
static sweep of every other nullable CHECK and every conditional trigger found no remaining accepting-null
path: nullable branches are explicit `IS NULL`/`IS NOT NULL`, full-arm `IS TRUE`/`IS NOT TRUE`, or fail-closed
`EXISTS`/`NOT EXISTS`; bare comparisons apply only to NOT NULL columns.

Nine focused post-fix attacks were replayed identically on both drivers. Actor-written revision-one
`REVOKED` rows for organization grant, Agent-admin grant, conversation-Agent membership, and interaction
grant reached their F birth and aborted; a `REVOKED` Web-conversation birth was rejected earlier by the
birth-only O arm. The two policy-shape swaps aborted at actor-fact closure. After exact revision-two
revocations, a fresh Session assertion naming the revoked current interaction grant and a fresh policy
assertion naming the revoked current membership both aborted at assertion birth. Every failed savepoint left
the eleven positive O/A/E graphs and retained history unchanged.

### 10.2 R-freeze and downstream literal RED matrix

`[R-FREEZE]` marks evidence required before this R annex can freeze. `[DOWNSTREAM]` marks evidence that
requires a later selected purpose/B1/composition/root postimage and therefore cannot be made a circular
precondition of the R source hash. A mixed marker requires only its explicitly R-owned portion here; its
cross-owner portion remains a later one-way gate.

- `[R-FREEZE]` Independently parse all 17 table column orders, PK/UNIQUE/FK signatures and timing; compare against the
  declared inventory without importing a future production constant.
- `[R-FREEZE]` Recompute all 89 raw UTF-8 byte counts, bare SHA-256 values, framed object-vector payload, both exact
  predicate spans/hashes, `R_ASSERTION_PARENT` owned payload, and the eight-signature
  `R_ASSERTION_PARTITION` owned-payload vector through two independent encoders. The final shared record,
  including stable owner-source and importer/root fields, is downstream and is not an R-freeze prerequisite.
- `[R-FREEZE]` Run the accepted closed lexer against comments, every quote state, nested parentheses, duplicate/unnamed/
  differently spaced constraints, trailing element tokens, wrong spans, and exact positive nested bytes.
- `[R-FREEZE]` Exercise every O nine-arm and E nine-arm P/N column, field substitution, sole F-edge, request application/
  installation/auth-session, nullable A application/installation/conversation scope, Agent/Session/target/
  prestate, service, trace, fact-time, and exact O/A/E/F reverse edge.
- `[R-FREEZE]` Match then swap `CONVERSATION_AGENT_REVISION/PNN` and `INTERACTION_GRANT_REVISION/PPN`; each locally valid
  swapped pair must fail only through `actor_fact_close_exact` plus its exact F closure.
- `[R-FREEZE]` Exercise all five selector births/CASes, all five revision births/dense successors/status alternation,
  six seed actions, revision/row signed-64 exhaustion, same-state writes, missing prior rows, and direct
  selector-only or revision-only COMMIT.
- `[R-FREEZE]` For all 71 triggers on both drivers with recursive triggers OFF and ON, run positive and negative DML,
  same-value UPDATE, changed UPDATE, DELETE, INSERT OR REPLACE/IGNORE, UPSERT, PK/each UNIQUE conflict,
  deferred-COMMIT failure, and exact RAISE-text observation without treating text as an API code.
- `[R-FREEZE]` Poison same-name/case-variant TEMP tables/triggers/views before and after install, attach complete plausible
  schemas, shadow `pragma_database_list`, and prove local assert rejects with zero mutation.
- `[R-FREEZE + DOWNSTREAM]` For every R-owned writer family, fault after each R-local statement, RELEASE,
  COMMIT dispatch, durable COMMIT, reply, and first receipt read; prove rollback/connection-discard/classifier
  order and no failed-transaction lookup before R freeze. Imported purpose/B1 child/ref and cross-owner fault
  positions remain downstream.
- `[DOWNSTREAM]` Race Node/Node, Better/Better, and mixed writer/observer pairs under the one future accepted lock/journal
  profile; prove at most one selector/Agent CAS winner and no partial retained graph.
- `[R-FREEZE + DOWNSTREAM]` Forge/copy/proxy/serialize/cross-realm/cross-factory/reuse every R-owned capability;
  mutate/fold/pad/truncate handles and cursors; test size boundaries, Unicode NFD/BOM, base64url canonicality,
  one-dot grammar, expiry, and constant-time MAC comparison before R freeze. Exact-root lengths 31/32/33,
  cross-root/cross-installation, and composition object-identity/dataflow gates remain downstream.
- `[DOWNSTREAM]` Reopen complete and every strict-subset/cross-spliced graph after auth/Actor/grant revocation; exact retained
  history remains valid while fresh retry/disclosure is denied. Run all seven scans twice and prove zero DML,
  stable file bytes, stable `total_changes()`, and deterministic first corruption.

No positive-only, one-driver, prepare-only, schema-install-only, normalized-SQL-only, production-constant-as-
oracle, or RAISE-substring test earns boundary credit.

## 11. Conditional records, freeze gate, and adversarial disposition

### 11.1 Joint and cross-owner records remain conditional

The six joint R/B2 records, one R-to-B1 Session capability, six purpose-operation slots, and three external
cross-guards may import this R annex only after its stable freeze. This file does not pin a peer draft,
invent a B1/B2 path, copy a cross-guard SQL body, or emit a circular annex hash. The assertion partition
remains exact base-six-plus-two; the action-partition digest remains
`2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046`; the 15 groups and 71 shared slots do
not change.

### 11.2 Exact freeze gate

This working postimage must not be called frozen or supplied for cross-pin until all of the following occur:

1. the accepted `CHECK_PREDICATE` and literal-completion packets plus both receipts remain byte-exact under
   the authority-pin recheck;
2. every section-10.2 `[R-FREEZE]` requirement and the R-owned portion of each mixed requirement passes on
   both drivers or an explicit nonzero finding is resolved; no `[DOWNSTREAM]` item is a circular R-freeze gate;
3. every 89-object byte count/hash, both predicate hashes, framed parent payload, exact eight-constraint
   owned-payload vector, all three schema/API/aggregate-glue candidate source bytes/hashes, and each complete
   import/export order are mechanically emitted with no placeholder;
4. file UTF-8 SHA-256, line count, byte count, scoped diff, authority-pin rehash, and zero other-file edit are
   independently reproduced;
5. an independent reviewer attacks current bytes P0-P3 and issues `SHIP` or exact findings; and
6. Boss accepts or rejects the complete research postimage before any RED/implementation request.

Until then the deliberately absent values are absent, not zero hashes or prose-derived guesses. The realized
root inventory, final root-dependent `R_ASSERTION_PARTITION` shared record, final 71-record shared digest,
P/A-local/B1-B4 owner bytes, initializer/opener, and product surfaces remain outside this file. After R
freezes, downstream composition supplies the stable owner-source/importer/root fields and materializes that
record exactly once; the record never feeds back into the R source hash.

### 11.3 Current self-adversarial findings

1. **Alternative-N request scope was accidentally rejoined to A action scope.** Closed: O retains non-null
   request application/installation and A uses all-N/all-P action scope; O->A uses `auth_session_id` and #54,
   comparing O application/installation to A only for P target arms.
2. **The two policy facts were locally indistinguishable.** Closed conjunctively: eleven distinct scope
   tuples, revision `PNN|PPN`, and `actor_fact_close_exact` joins O.fact_kind; no fake local discriminator.
3. **O/A/E explanatory columns could cross-splice.** Closed in current SQL by exhaustive O nullable groups,
   O-to-A Agent/Session/prestate comparisons, E's nine full typed comparisons, and F-specific reverse guards.
4. **Each statement sampled wall time independently.** Closed: O uses one in-statement stable database time,
   A/E/F reuse it; only consumable A samples its own birth time, and B8 alone samples Agent update time.
5. **Partial DDL survived injected installation failure.** Closed by caller-owned outer transaction at every
   ordinal on both drivers; the fragment exports no competing cleanup path.
6. **Local assertion could reject future legitimate peer guards by target table.** Closed: it scopes by the
   exact 89 owned names only; the final catalog closes cross-owner extras.
7. **A normalized schema match could pretend to bind a named CHECK or an illegal table exterior.** Closed by
   the byte-zero, first-body, depth-1-element, five-state, exact-suffix/EOF source lexer/hash plus complete
   parent payload; installed normalized SQL remains only the local SQLite shape gate. Ten normalization-equal
   exterior mutants now reject through the actual dual-driver schema assertion.
8. **Research bytes could be mistaken for product completion.** Status and freeze gate grant no implementation,
   UI, CLI, Connection, token, whitelist, deployment, compatibility, or completion credit.
9. **A missing selector could be born directly as revision-one `REVOKED`.** Closed twice: each revision birth
   requires revision one `ACTIVE`, while the selected conversation writer rejects `REVOKED` even earlier in
   O. Four reachable F attacks plus the conversation O attack failed identically on both drivers.
10. **A selector revision number could stay current while its immutable row was revoked.** Closed by joining
    and requiring `ACTIVE` on the selected conversation, membership, and interaction revision rows. Fresh
    assertions against revoked current membership and interaction rows both failed after retained history
    remained valid.
11. **Nullable sole-F edges passed the O table CHECK under SQLite three-valued logic.** Closed by requiring
    every selected edge non-null and comparing it byte-exactly under `BINARY`; all nine missing-edge variants
    must now fail before a partial O/A/E graph can commit.
12. **A nullable comparison could make the O completeness trigger `WHEN NOT (...)` evaluate to null.** Closed
    by testing the full nine-arm expression with `IS NOT TRUE`; both false and null arm results now abort.
13. **A partial O subject tuple could make the subject CHECK evaluate to null.** Closed independently of the
    completeness trigger by requiring the entire null/ACTOR/GROUP-or-ROLE union to evaluate `IS TRUE`.
14. **Conversation lifecycle was simultaneously birth-only and CAS-capable.** Closed at the authority and
    schema/API-contract layers by accepted C1: birth remains `ACTIVE/NULL/1`, status CAS is a distinct route,
    and O/A/target claims bind its non-null expected revision. Full executable writer/CAS evidence is still a
    freeze gate, not presumed from this closure.
15. **The owner source preimages were only declaration fragments.** Partially closed: schema and aggregate
    glue are complete source candidates and independently extract/typecheck; the API source remains explicitly
    incomplete at the held four-DB-role / R-local-SQL ownership boundary and therefore has no source hash.
16. **R-local query signatures are not yet literal.** Open: fixed names plus bind/result/DML order do not
    substitute for exact reader, classifier, writer, live-read, and reopen SQL bytes or their SQL/bind/row
    hashes. No shared READER/WRITER/REOPEN record may be emitted from prose.
17. **The semantic B7 codecs and factory topology are not yet executable-complete.** The accepted packet now
    selects eleven route tags, three cursor tags, reader DTO order, dependency topology, and two-argument
    acceptance. The working API has the DB-independent framing, semantic parsers/encoders, matrix, key
    schedule, cursor-claim codec, and a zero-copy route-framing/cap preflight before the issuer's three owned
    copies. Complete issuer/acceptor roles, DB integration, acceptor preflight, and exhaustive semantic
    goldens remain open.
18. **A fresh connection was required to list `temp` before the assertion had initialized TEMP.** Closed by
    moving the exact read-only TEMP owned-scope query immediately after the main pragma-shadow check and before
    the exact `main,temp` database-list gate. Untouched fresh connections pass on both drivers; TEMP
    table/trigger/view poisons, a complete attached schema, and the main shadow all reject with zero DML.
19. **A module-global aggregate receiver set allowed a method from one factory to run with another factory's
    genuine receiver.** Closed by one closure-private receiver set per aggregate factory. Detached, copied,
    proxied, and genuine cross-factory receivers now reject before any purpose/R reopen call; exact composition
    still owns foreign-port object identity and source/dataflow provenance.

Current working disposition, not an independent verdict:

```text
P0: 0 known principle/authority contradiction in the current local branch
P1: 0 known executable authority contradictions in the selected local branch
P2: 2 current completion boundaries — four DB-role/R-local-SQL ownership is held for upstream adjudication;
    conditional B1/B2/composition/production-root bytes remain outside this local annex
P3: 1 local completion stream — full source/query/semantic-codec bytes, complete adversarial matrix, freeze,
    and independent review remain
```

**Working verdict:** `LOCAL 17/1/71/89 SCHEMA + AGGREGATE CANDIDATES / API/B7 INCOMPLETE AT EXPLICIT HOLD /
SECTION-10.2 EVIDENCE AND INDEPENDENT REVIEW STILL REQUIRED / NOT FROZEN / NO CROSS-PIN / DO NOT IMPLEMENT`.

## 12. Owner-source preimage workstream (working bytes; not frozen)

The fenced bytes in sections 12.1-12.3 are working raw regular-file preimages. Extraction starts
immediately after each opening-fence LF and ends immediately before its closing-fence bytes; the final LF
belongs to the source file. No Markdown indentation, decoding, normalization, generation, or omitted
helper applies. Section 12.1 is a complete schema-source candidate and section 12.3 is a complete
aggregate-glue candidate. Section 12.2 is deliberately incomplete while the four DB-role implementation
ownership / R-local-SQL byte-location boundary remains on explicit HOLD; its present fence contains only
the selected public declarations and DB-role-independent B7 primitives. Nothing in this section is frozen,
implementation-authorized, or eligible for a cross-pin until the API preimage closes and the complete
three-source set passes the required evidence and independent review.

The three path identities are already mechanical and do not depend on unfinished source bytes. Independent
Node and Python implementations of
`SHA256(ASCII("agent-platform/final-v12/source-owner-id/v1") || 0x00 || u32be(path_bytes.length) || path_bytes)`,
truncated to the first 24 lowercase hexadecimal characters and prefixed with `owner-`, agreed exactly:

| Exact UTF-8 path | Path bytes | Derived owner id |
|---|---:|---|
| `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` | 65 | `owner-249e1c9dabec42d0e232cadb` |
| `skeleton/runtime/src/platform/registry-admin-policy-v12.ts` | 58 | `owner-aa3d32509d77c8ffeb013873` |
| `skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts` | 75 | `owner-19d86312165f26d26c3dbf98` |

These values bind paths only. They neither supply nor stand in for any unfinished owner-source SHA-256.

All three currently displayed fences pass independent esbuild TypeScript syntax transformation. A TypeScript
7 virtual-filesystem project with `strict` and `noUncheckedIndexedAccess` enabled, exact local import paths,
and minimal type-only stubs for the selected external owners reports zero syntactic, bind, global, program,
or semantic diagnostics. This is a working-source check only; it does not make the incomplete API a complete
preimage.

### 12.1 `skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts`

<!-- SOURCE_PREIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts -->
```ts
/**
 * Markerless fresh-v12 Registry/Admin policy schema fragment.
 *
 * This source owns exactly seventeen STRICT WITHOUT ROWID tables, one index,
 * seventy-one triggers, the local assertion grammar, and the closed action
 * vocabularies. It owns no opener, root adapter, product route, or peer guard.
 */
import { normalizeSqlStructure } from "../sqlite-schema-sql.ts";
import type {
  PublicationFragment,
  PublicationMutationSql,
  PublicationReadSql,
} from "./control-plane-publication-kernel.ts";

export interface RegistryAdminPolicyV12SchemaObject {
  readonly type: "table" | "index" | "trigger";
  readonly name: string;
  readonly table: string;
  readonly sql: string;
}

export type RegistryAdminPolicyV12ObjectInventory =
  readonly RegistryAdminPolicyV12SchemaObject[];

function schemaObject(
  type: RegistryAdminPolicyV12SchemaObject["type"],
  name: string,
  table: string,
  sql: string,
): RegistryAdminPolicyV12SchemaObject {
  const value = Object.create(null) as RegistryAdminPolicyV12SchemaObject;
  Object.defineProperties(value, {
    type: { value: type, enumerable: true },
    name: { value: name, enumerable: true },
    table: { value: table, enumerable: true },
    sql: { value: sql, enumerable: true },
  });
  return Object.freeze(value);
}

const OBJECT_001 = schemaObject(
  "table",
  "web_registry_request_key_profiles",
  "web_registry_request_key_profiles",
  `CREATE TABLE web_registry_request_key_profiles (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  registry_request_key_verifier BLOB NOT NULL CHECK (typeof(registry_request_key_verifier) = 'blob' AND length(registry_request_key_verifier) = 32),
  created_by_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_by_service_principal_id") = 'text' AND length(CAST("created_by_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("created_by_service_principal_id", char(0)) = 0),
  created_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("created_trace_id") = 'text' AND length(CAST("created_trace_id" AS BLOB)) = 26 AND instr("created_trace_id", char(0)) = 0 AND substr("created_trace_id", 1, 4) = 'trc_' AND substr("created_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (created_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_002 = schemaObject(
  "table",
  "web_registry_write_operations",
  "web_registry_write_operations",
  `CREATE TABLE web_registry_write_operations (
  operation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("operation_id") = 'text' AND length(CAST("operation_id" AS BLOB)) = 26 AND instr("operation_id", char(0)) = 0 AND substr("operation_id", 1, 4) = 'rwo_' AND substr("operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0),
  installation_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND instr("installation_id", char(0)) = 0 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("actor_id") = 'text' AND length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  fact_kind TEXT COLLATE BINARY NOT NULL CHECK (fact_kind IN ('AGENT','ORG_GRANT_REVISION','AGENT_GRANT_REVISION','CONFIGURATION','ASSET','CONVERSATION_REVISION','CONVERSATION_AGENT_REVISION','INTERACTION_GRANT_REVISION','SESSION_BINDING')),
  canonical_request_bytes BLOB NOT NULL CHECK (typeof(canonical_request_bytes) = 'blob' AND length(canonical_request_bytes) BETWEEN 1 AND 67108864),
  canonical_request_digest BLOB NOT NULL CHECK (typeof(canonical_request_digest) = 'blob' AND length(canonical_request_digest) = 32),
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("assertion_id" AS BLOB)) = 26 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("executor_service_principal_id") = 'text' AND length(CAST("executor_service_principal_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("executor_service_principal_id", char(0)) = 0),
  issued_at_ms INTEGER NOT NULL CHECK (typeof(issued_at_ms) = 'integer' AND issued_at_ms BETWEEN 0 AND 9223372036854775807),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  committed_at_ms INTEGER NOT NULL CHECK (typeof(committed_at_ms) = 'integer' AND committed_at_ms BETWEEN 0 AND 9223372036854775807),
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  target_admin_action TEXT COLLATE BINARY,
  target_interaction_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  desired_status TEXT COLLATE BINARY CHECK (desired_status IS NULL OR desired_status IN ('ACTIVE','REVOKED')),
  expected_revision INTEGER CHECK (expected_revision IS NULL OR (typeof(expected_revision) = 'integer' AND expected_revision BETWEEN 1 AND 9223372036854775807)),
  resulting_revision INTEGER CHECK (resulting_revision IS NULL OR (typeof(resulting_revision) = 'integer' AND resulting_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_current_config_version INTEGER CHECK (expected_agent_current_config_version IS NULL OR (typeof(expected_agent_current_config_version) = 'integer' AND expected_agent_current_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_next_config_version INTEGER CHECK (expected_agent_next_config_version IS NULL OR (typeof(expected_agent_next_config_version) = 'integer' AND expected_agent_next_config_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  expected_agent_display_name TEXT COLLATE BINARY,
  expected_agent_status TEXT COLLATE BINARY CHECK (expected_agent_status IS NULL OR expected_agent_status = 'ACTIVE'),
  expected_agent_creator_actor_id TEXT COLLATE BINARY,
  expected_agent_creator_assertion_id TEXT COLLATE BINARY,
  expected_agent_creator_trace_id TEXT COLLATE BINARY,
  expected_agent_created_at_ms INTEGER CHECK (expected_agent_created_at_ms IS NULL OR (typeof(expected_agent_created_at_ms) = 'integer' AND expected_agent_created_at_ms BETWEEN 0 AND 9223372036854775807)),
  expected_agent_updated_at_ms INTEGER CHECK (expected_agent_updated_at_ms IS NULL OR (typeof(expected_agent_updated_at_ms) = 'integer' AND expected_agent_updated_at_ms BETWEEN 0 AND 9223372036854775807)),
  config_version INTEGER CHECK (config_version IS NULL OR (typeof(config_version) = 'integer' AND config_version BETWEEN 1 AND 9223372036854775807)),
  configuration_digest TEXT COLLATE BINARY CHECK (configuration_digest IS NULL OR (length(CAST(configuration_digest AS BLOB)) = 64 AND instr(configuration_digest, char(0)) = 0 AND configuration_digest NOT GLOB '*[^0-9a-f]*')),
  resolved_bundle_digest TEXT COLLATE BINARY CHECK (resolved_bundle_digest IS NULL OR (length(CAST(resolved_bundle_digest AS BLOB)) = 64 AND instr(resolved_bundle_digest, char(0)) = 0 AND resolved_bundle_digest NOT GLOB '*[^0-9a-f]*')),
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY CHECK (asset_digest IS NULL OR (length(CAST(asset_digest AS BLOB)) = 64 AND instr(asset_digest, char(0)) = 0 AND asset_digest NOT GLOB '*[^0-9a-f]*')),
  agent_fact_assertion_id TEXT COLLATE BINARY,
  org_grant_fact_operation_id TEXT COLLATE BINARY,
  agent_grant_fact_operation_id TEXT COLLATE BINARY,
  config_fact_assertion_id TEXT COLLATE BINARY,
  asset_fact_assertion_id TEXT COLLATE BINARY,
  conversation_fact_operation_id TEXT COLLATE BINARY,
  conversation_agent_fact_operation_id TEXT COLLATE BINARY,
  interaction_grant_fact_operation_id TEXT COLLATE BINARY,
  session_binding_fact_operation_id TEXT COLLATE BINARY,
  PRIMARY KEY (operation_id),
  UNIQUE (assertion_id),
  UNIQUE (audit_event_id),
  UNIQUE (agent_fact_assertion_id),
  UNIQUE (org_grant_fact_operation_id),
  UNIQUE (agent_grant_fact_operation_id),
  UNIQUE (config_fact_assertion_id),
  UNIQUE (asset_fact_assertion_id),
  UNIQUE (conversation_fact_operation_id),
  UNIQUE (conversation_agent_fact_operation_id),
  UNIQUE (interaction_grant_fact_operation_id),
  UNIQUE (session_binding_fact_operation_id),
  FOREIGN KEY (org_id, application_id, installation_id, auth_session_id, actor_id) REFERENCES web_auth_sessions(org_id, application_id, installation_id, auth_session_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  FOREIGN KEY (assertion_id) REFERENCES platform_actor_assertions(assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_fact_assertion_id) REFERENCES platform_agents(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (org_grant_fact_operation_id) REFERENCES platform_org_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (agent_grant_fact_operation_id) REFERENCES platform_agent_admin_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (config_fact_assertion_id) REFERENCES platform_agent_config_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (asset_fact_assertion_id) REFERENCES platform_agent_asset_versions(created_by_actor_assertion_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_fact_operation_id) REFERENCES web_conversation_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (conversation_agent_fact_operation_id) REFERENCES web_conversation_agent_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (interaction_grant_fact_operation_id) REFERENCES web_interaction_action_grant_revisions(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  FOREIGN KEY (session_binding_fact_operation_id) REFERENCES web_session_bindings(write_operation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (issued_at_ms <= committed_at_ms AND committed_at_ms < expires_at_ms AND expires_at_ms - issued_at_ms BETWEEN 1 AND 300000),
  CHECK (instr(actor_id, char(0)) = 0 AND instr(assertion_id, char(0)) = 0 AND instr(audit_event_id, char(0)) = 0 AND instr(trace_id, char(0)) = 0 AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0)),
  CHECK (((subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL) OR (subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND typeof(subject_issuer) = 'text' AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND typeof(subject_id) = 'text' AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0)) IS TRUE),
  CHECK (
    (fact_kind = 'AGENT' AND authorizing_action = 'AGENT_CREATE' AND agent_id IS NOT NULL AND agent_fact_assertion_id IS NOT NULL AND agent_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ORG_GRANT_REVISION' AND authorizing_action = 'ORG_ADMIN_GRANT_MANAGE' AND org_grant_fact_operation_id IS NOT NULL AND org_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'AGENT_GRANT_REVISION' AND authorizing_action = 'AGENT_ADMIN_GRANT_MANAGE' AND agent_grant_fact_operation_id IS NOT NULL AND agent_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONFIGURATION' AND authorizing_action = 'CONFIG_PUBLISH' AND config_fact_assertion_id IS NOT NULL AND config_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'ASSET' AND authorizing_action = 'ASSET_PUBLISH' AND asset_fact_assertion_id IS NOT NULL AND asset_fact_assertion_id COLLATE BINARY = assertion_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_REVISION' AND authorizing_action = 'CONVERSATION_MANAGE' AND conversation_fact_operation_id IS NOT NULL AND conversation_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'CONVERSATION_AGENT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND conversation_agent_fact_operation_id IS NOT NULL AND conversation_agent_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'INTERACTION_GRANT_REVISION' AND authorizing_action = 'INTERACTION_POLICY_MANAGE' AND interaction_grant_fact_operation_id IS NOT NULL AND interaction_grant_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND session_binding_fact_operation_id IS NULL)
    OR (fact_kind = 'SESSION_BINDING' AND authorizing_action = 'SESSION_CREATE' AND session_binding_fact_operation_id IS NOT NULL AND session_binding_fact_operation_id COLLATE BINARY = operation_id COLLATE BINARY AND agent_fact_assertion_id IS NULL AND org_grant_fact_operation_id IS NULL AND agent_grant_fact_operation_id IS NULL AND config_fact_assertion_id IS NULL AND asset_fact_assertion_id IS NULL AND conversation_fact_operation_id IS NULL AND conversation_agent_fact_operation_id IS NULL AND interaction_grant_fact_operation_id IS NULL)
  )
) STRICT, WITHOUT ROWID`,
);

const OBJECT_003 = schemaObject(
  "table",
  "platform_actor_assertions",
  "platform_actor_assertions",
  `CREATE TABLE platform_actor_assertions (
  assertion_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("assertion_id") = 'text' AND length(CAST("assertion_id" AS BLOB)) = 26 AND instr("assertion_id", char(0)) = 0 AND substr("assertion_id", 1, 4) = 'asn_' AND substr("assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  application_id TEXT COLLATE BINARY CHECK (application_id IS NULL OR (typeof("application_id") = 'text' AND length(CAST("application_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("application_id", char(0)) = 0)),
  installation_id TEXT COLLATE BINARY CHECK (installation_id IS NULL OR (typeof("installation_id") = 'text' AND length(CAST("installation_id" AS BLOB)) = 26 AND substr("installation_id", 1, 4) = 'ins_' AND substr("installation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  auth_session_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("auth_session_id") = 'text' AND length(CAST("auth_session_id" AS BLOB)) = 26 AND instr("auth_session_id", char(0)) = 0 AND substr("auth_session_id", 1, 4) = 'was_' AND substr("auth_session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_id" AS BLOB)) = 26 AND substr("actor_id", 1, 4) = 'act_' AND substr("actor_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY CHECK (write_operation_id IS NULL OR (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  authorization_plane TEXT COLLATE BINARY NOT NULL CHECK (authorization_plane IN ('ORG_ADMIN','AGENT_ADMIN','INTERACTION')),
  authorizing_action TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY CHECK (agent_id IS NULL OR (length(CAST("agent_id" AS BLOB)) = 26 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  session_id TEXT COLLATE BINARY CHECK (session_id IS NULL OR (length(CAST("session_id" AS BLOB)) = 26 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  conversation_id TEXT COLLATE BINARY CHECK (conversation_id IS NULL OR (length(CAST("conversation_id" AS BLOB)) = 26 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*')),
  matched_subject_kind TEXT COLLATE BINARY NOT NULL CHECK (matched_subject_kind IN ('ACTOR','GROUP','ROLE')),
  matched_subject_issuer TEXT COLLATE BINARY NOT NULL,
  matched_subject_id TEXT COLLATE BINARY NOT NULL,
  authorization_revision INTEGER NOT NULL CHECK (typeof(authorization_revision) = 'integer' AND authorization_revision BETWEEN 1 AND 9223372036854775807),
  conversation_revision INTEGER CHECK (conversation_revision IS NULL OR (typeof(conversation_revision) = 'integer' AND conversation_revision BETWEEN 1 AND 9223372036854775807)),
  conversation_agent_revision INTEGER CHECK (conversation_agent_revision IS NULL OR (typeof(conversation_agent_revision) = 'integer' AND conversation_agent_revision BETWEEN 1 AND 9223372036854775807)),
  interaction_grant_revision INTEGER CHECK (interaction_grant_revision IS NULL OR (typeof(interaction_grant_revision) = 'integer' AND interaction_grant_revision BETWEEN 1 AND 9223372036854775807)),
  expected_target_revision INTEGER CHECK (expected_target_revision IS NULL OR (typeof(expected_target_revision) = 'integer' AND expected_target_revision BETWEEN 1 AND 9223372036854775807)),
  expected_agent_row_version INTEGER CHECK (expected_agent_row_version IS NULL OR (typeof(expected_agent_row_version) = 'integer' AND expected_agent_row_version BETWEEN 1 AND 9223372036854775807)),
  trace_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("trace_id" AS BLOB)) = 26 AND substr("trace_id", 1, 4) = 'trc_' AND substr("trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  expires_at_ms INTEGER NOT NULL CHECK (typeof(expires_at_ms) = 'integer' AND expires_at_ms BETWEEN 0 AND 9223372036854775807),
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (auth_session_id) REFERENCES web_auth_sessions(auth_session_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id) DEFERRABLE INITIALLY DEFERRED,
  CHECK (instr(actor_id, char(0)) = 0 AND (installation_id IS NULL OR instr(installation_id, char(0)) = 0) AND (write_operation_id IS NULL OR instr(write_operation_id, char(0)) = 0) AND (agent_id IS NULL OR instr(agent_id, char(0)) = 0) AND (session_id IS NULL OR instr(session_id, char(0)) = 0) AND (conversation_id IS NULL OR instr(conversation_id, char(0)) = 0) AND instr(trace_id, char(0)) = 0),
  CHECK (created_at_ms < expires_at_ms AND expires_at_ms - created_at_ms BETWEEN 1 AND 300000),
  CHECK ((matched_subject_kind = 'ACTOR' AND matched_subject_issuer = '' AND matched_subject_id = actor_id) OR (matched_subject_kind IN ('GROUP','ROLE') AND typeof(matched_subject_issuer) = 'text' AND length(CAST(matched_subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_issuer, char(0)) = 0 AND typeof(matched_subject_id) = 'text' AND length(CAST(matched_subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(matched_subject_id, char(0)) = 0)),
  CHECK ((action IN ('AGENT_CREATE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE','SESSION_CREATE') AND write_operation_id IS NOT NULL) OR (action IN ('SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND write_operation_id IS NULL)),
  CONSTRAINT platform_actor_assertions_action_target_scope_matrix CHECK (
    (action = 'AGENT_CREATE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'ASSET_PUBLISH' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND authorization_plane = 'ORG_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND authorization_plane = 'AGENT_ADMIN' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_CREATE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND authorization_plane = 'INTERACTION' AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL)
  ),
  CONSTRAINT platform_actor_assertions_retained_policy_revision_matrix CHECK (
    (action = 'AGENT_CREATE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ORG_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'AGENT_ADMIN_GRANT_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONFIG_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'ASSET_PUBLISH' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'CONVERSATION_MANAGE' AND conversation_revision IS NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NULL AND interaction_grant_revision IS NULL)
    OR (action = 'INTERACTION_POLICY_MANAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NULL)
    OR (action = 'SESSION_CREATE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_MESSAGE' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_RESUME' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
    OR (action = 'SESSION_TREE_NAVIGATION' AND conversation_revision IS NOT NULL AND conversation_agent_revision IS NOT NULL AND interaction_grant_revision IS NOT NULL)
  ),
  CHECK (
    (action IN ('AGENT_CREATE','AGENT_ADMIN_GRANT_MANAGE','CONFIG_PUBLISH','ASSET_PUBLISH','INTERACTION_POLICY_MANAGE','SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND agent_id IS NOT NULL)
    OR (action IN ('ORG_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE') AND agent_id IS NULL)
  ),
  CHECK ((action IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NOT NULL) OR (action NOT IN ('SESSION_CREATE','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION') AND session_id IS NULL)),
  CHECK ((action IN ('ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE','CONVERSATION_MANAGE','INTERACTION_POLICY_MANAGE')) OR expected_target_revision IS NULL),
  CHECK ((action = 'CONFIG_PUBLISH' AND expected_agent_row_version IS NOT NULL) OR (action <> 'CONFIG_PUBLISH' AND expected_agent_row_version IS NULL)),
  CHECK (authorizing_action = action)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_004 = schemaObject(
  "table",
  "platform_actor_audit_events",
  "platform_actor_audit_events",
  `CREATE TABLE platform_actor_audit_events (
  audit_event_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("audit_event_id" AS BLOB)) = 26 AND substr("audit_event_id", 1, 4) = 'aud_' AND substr("audit_event_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  actor_assertion_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("actor_assertion_id" AS BLOB)) = 26 AND substr("actor_assertion_id", 1, 4) = 'asn_' AND substr("actor_assertion_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  write_operation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("write_operation_id" AS BLOB)) = 26 AND substr("write_operation_id", 1, 4) = 'rwo_' AND substr("write_operation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  audit_action TEXT COLLATE BINARY NOT NULL CHECK (audit_action IN ('AGENT_CREATED','ORG_ADMIN_GRANT_CHANGED','AGENT_ADMIN_GRANT_CHANGED','CONFIG_PUBLISHED','ASSET_PUBLISHED','CONVERSATION_CHANGED','CONVERSATION_AGENT_CHANGED','INTERACTION_GRANT_CHANGED','SESSION_CREATED')),
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  actor_id TEXT COLLATE BINARY NOT NULL,
  executor_service_principal_id TEXT COLLATE BINARY NOT NULL,
  trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  fact_revision INTEGER CHECK (fact_revision IS NULL OR (typeof(fact_revision) = 'integer' AND fact_revision BETWEEN 1 AND 9223372036854775807)),
  application_id TEXT COLLATE BINARY,
  installation_id TEXT COLLATE BINARY,
  conversation_id TEXT COLLATE BINARY,
  agent_id TEXT COLLATE BINARY,
  session_id TEXT COLLATE BINARY,
  config_version INTEGER CHECK (config_version IS NULL OR config_version BETWEEN 1 AND 9223372036854775807),
  configuration_digest TEXT COLLATE BINARY,
  resolved_bundle_digest TEXT COLLATE BINARY,
  asset_version_id TEXT COLLATE BINARY,
  asset_kind TEXT COLLATE BINARY CHECK (asset_kind IS NULL OR asset_kind IN ('TOOL_MANIFEST','SKILL')),
  asset_digest TEXT COLLATE BINARY,
  policy_action TEXT COLLATE BINARY,
  subject_kind TEXT COLLATE BINARY CHECK (subject_kind IS NULL OR subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY,
  subject_id TEXT COLLATE BINARY,
  resulting_status TEXT COLLATE BINARY CHECK (resulting_status IS NULL OR resulting_status IN ('ACTIVE','REVOKED')),
  PRIMARY KEY (audit_event_id),
  UNIQUE (actor_assertion_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (executor_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK (instr(audit_event_id, char(0)) = 0 AND instr(actor_assertion_id, char(0)) = 0 AND instr(write_operation_id, char(0)) = 0),
  CHECK (
    (audit_action = 'AGENT_CREATED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ORG_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'AGENT_ADMIN_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONFIG_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'ASSET_PUBLISHED' AND fact_revision IS NULL AND application_id IS NULL AND installation_id IS NULL AND conversation_id IS NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NOT NULL AND asset_kind IS NOT NULL AND asset_digest IS NOT NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
    OR (audit_action = 'CONVERSATION_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'CONVERSATION_AGENT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'INTERACTION_GRANT_CHANGED' AND fact_revision IS NOT NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NULL AND config_version IS NULL AND configuration_digest IS NULL AND resolved_bundle_digest IS NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NOT NULL AND subject_kind IS NOT NULL AND subject_issuer IS NOT NULL AND subject_id IS NOT NULL AND resulting_status IS NOT NULL)
    OR (audit_action = 'SESSION_CREATED' AND fact_revision IS NULL AND application_id IS NOT NULL AND installation_id IS NOT NULL AND conversation_id IS NOT NULL AND agent_id IS NOT NULL AND session_id IS NOT NULL AND config_version IS NOT NULL AND configuration_digest IS NOT NULL AND resolved_bundle_digest IS NOT NULL AND asset_version_id IS NULL AND asset_kind IS NULL AND asset_digest IS NULL AND policy_action IS NULL AND subject_kind IS NULL AND subject_issuer IS NULL AND subject_id IS NULL AND resulting_status IS NULL)
  )
) STRICT, WITHOUT ROWID`,
);

const OBJECT_005 = schemaObject(
  "table",
  "platform_org_admin_action_grants",
  "platform_org_admin_action_grants",
  `CREATE TABLE platform_org_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('ADMIN_AGENT_LIST','ADMIN_AGENT_READ','AGENT_CREATE','CONVERSATION_MANAGE','ORG_ADMIN_GRANT_MANAGE','AGENT_ADMIN_GRANT_MANAGE')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_org_admin_action_grant_revisions(org_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_006 = schemaObject(
  "table",
  "platform_org_admin_action_grant_revisions",
  "platform_org_admin_action_grant_revisions",
  `CREATE TABLE platform_org_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY,
  changed_by_actor_id TEXT COLLATE BINARY,
  changed_by_actor_assertion_id TEXT COLLATE BINARY,
  changed_by_audit_event_id TEXT COLLATE BINARY,
  seeded_by_service_principal_id TEXT COLLATE BINARY,
  change_trace_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("change_trace_id") = 'text' AND length(CAST("change_trace_id" AS BLOB)) = 26 AND instr("change_trace_id", char(0)) = 0 AND substr("change_trace_id", 1, 4) = 'trc_' AND substr("change_trace_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_org_admin_action_grants(org_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id),
  FOREIGN KEY (seeded_by_service_principal_id) REFERENCES platform_service_principals(service_principal_id),
  CHECK ((revision = 1 AND status = 'ACTIVE' AND write_operation_id IS NULL AND changed_by_actor_id IS NULL AND changed_by_actor_assertion_id IS NULL AND changed_by_audit_event_id IS NULL AND seeded_by_service_principal_id IS NOT NULL) OR (write_operation_id IS NOT NULL AND changed_by_actor_id IS NOT NULL AND changed_by_actor_assertion_id IS NOT NULL AND changed_by_audit_event_id IS NOT NULL AND seeded_by_service_principal_id IS NULL))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_007 = schemaObject(
  "table",
  "platform_agents",
  "platform_agents",
  `CREATE TABLE platform_agents (
  org_id TEXT COLLATE BINARY NOT NULL CHECK (typeof("org_id") = 'text' AND length(CAST("org_id" AS BLOB)) BETWEEN 1 AND 1024 AND instr("org_id", char(0)) = 0),
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  display_name TEXT COLLATE BINARY NOT NULL CHECK (typeof("display_name") = 'text' AND length(CAST("display_name" AS BLOB)) BETWEEN 1 AND 256 AND instr("display_name", char(0)) = 0),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  current_config_version INTEGER CHECK (current_config_version IS NULL OR (typeof(current_config_version) = 'integer' AND current_config_version BETWEEN 1 AND 9223372036854775807)),
  next_config_version INTEGER NOT NULL CHECK (typeof(next_config_version) = 'integer' AND next_config_version BETWEEN 1 AND 9223372036854775807),
  row_version INTEGER NOT NULL CHECK (typeof(row_version) = 'integer' AND row_version BETWEEN 1 AND 9223372036854775807),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_by_write_operation_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (typeof(created_at_ms) = 'integer' AND created_at_ms BETWEEN 0 AND 9223372036854775807),
  updated_at_ms INTEGER NOT NULL CHECK (typeof(updated_at_ms) = 'integer' AND updated_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id),
  UNIQUE (created_by_actor_assertion_id),
  UNIQUE (created_by_write_operation_id),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (created_by_write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, agent_id, current_config_version) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((current_config_version IS NULL AND next_config_version = 1 AND row_version = 1 AND updated_at_ms = created_at_ms) OR (current_config_version IS NOT NULL AND next_config_version = current_config_version + 1 AND row_version > 1 AND updated_at_ms >= created_at_ms))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_008 = schemaObject(
  "table",
  "platform_agent_admin_action_grants",
  "platform_agent_admin_action_grants",
  `CREATE TABLE platform_agent_admin_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('CONFIG_PUBLISH','INTERACTION_POLICY_MANAGE','ASSET_PUBLISH')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES platform_agent_admin_action_grant_revisions(org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_009 = schemaObject(
  "table",
  "platform_agent_admin_action_grant_revisions",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TABLE platform_agent_admin_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (typeof(revision) = 'integer' AND revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (typeof(changed_at_ms) = 'integer' AND changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id),
  UNIQUE (changed_by_actor_assertion_id),
  UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES platform_agent_admin_action_grants(org_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_010 = schemaObject(
  "table",
  "web_conversations",
  "web_conversations",
  `CREATE TABLE web_conversations (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("conversation_id" AS BLOB)) = 26 AND instr("conversation_id", char(0)) = 0 AND substr("conversation_id", 1, 4) = 'cnv_' AND substr("conversation_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  current_revision INTEGER NOT NULL CHECK (typeof(current_revision) = 'integer' AND current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, application_id, installation_id) REFERENCES web_application_installations(org_id, application_id, installation_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, current_revision) REFERENCES web_conversation_revisions(org_id, application_id, installation_id, conversation_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_011 = schemaObject(
  "table",
  "web_conversation_revisions",
  "web_conversation_revisions",
  `CREATE TABLE web_conversation_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_012 = schemaObject(
  "table",
  "web_conversation_agents",
  "web_conversation_agents",
  `CREATE TABLE web_conversation_agents (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES web_conversations(org_id, application_id, installation_id, conversation_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, current_revision) REFERENCES web_conversation_agent_revisions(org_id, application_id, installation_id, conversation_id, agent_id, revision) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_013 = schemaObject(
  "table",
  "web_conversation_agent_revisions",
  "web_conversation_agent_revisions",
  `CREATE TABLE web_conversation_agent_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_014 = schemaObject(
  "table",
  "web_interaction_action_grants",
  "web_interaction_action_grants",
  `CREATE TABLE web_interaction_action_grants (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL CHECK (action IN ('AGENT_SELECT','SESSION_CREATE','SESSION_LIST','SESSION_OPEN','SESSION_MESSAGE','SESSION_RESUME','SESSION_TREE_NAVIGATION')),
  subject_kind TEXT COLLATE BINARY NOT NULL CHECK (subject_kind IN ('ACTOR','GROUP','ROLE')),
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision BETWEEN 1 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, current_revision) REFERENCES web_interaction_action_grant_revisions(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision) DEFERRABLE INITIALLY DEFERRED,
  CHECK ((subject_kind = 'ACTOR' AND subject_issuer = '' AND length(CAST(subject_id AS BLOB)) = 26 AND instr(subject_id, char(0)) = 0 AND substr(subject_id, 1, 4) = 'act_' AND substr(subject_id, 5) NOT GLOB '*[^A-Za-z0-9_-]*') OR (subject_kind IN ('GROUP','ROLE') AND length(CAST(subject_issuer AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_issuer, char(0)) = 0 AND length(CAST(subject_id AS BLOB)) BETWEEN 1 AND 1024 AND instr(subject_id, char(0)) = 0))
) STRICT, WITHOUT ROWID`,
);

const OBJECT_015 = schemaObject(
  "table",
  "web_interaction_action_grant_revisions",
  "web_interaction_action_grant_revisions",
  `CREATE TABLE web_interaction_action_grant_revisions (
  org_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  action TEXT COLLATE BINARY NOT NULL,
  subject_kind TEXT COLLATE BINARY NOT NULL,
  subject_issuer TEXT COLLATE BINARY NOT NULL,
  subject_id TEXT COLLATE BINARY NOT NULL,
  revision INTEGER NOT NULL CHECK (revision BETWEEN 1 AND 9223372036854775807),
  status TEXT COLLATE BINARY NOT NULL CHECK (status IN ('ACTIVE','REVOKED')),
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_id TEXT COLLATE BINARY NOT NULL,
  changed_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  changed_by_audit_event_id TEXT COLLATE BINARY NOT NULL,
  change_trace_id TEXT COLLATE BINARY NOT NULL,
  changed_at_ms INTEGER NOT NULL CHECK (changed_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id, revision),
  UNIQUE (write_operation_id), UNIQUE (changed_by_actor_assertion_id), UNIQUE (changed_by_audit_event_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id) REFERENCES web_interaction_action_grants(org_id, application_id, installation_id, conversation_id, agent_id, action, subject_kind, subject_issuer, subject_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id),
  FOREIGN KEY (org_id, changed_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (changed_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (changed_by_audit_event_id) REFERENCES platform_actor_audit_events(audit_event_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_016 = schemaObject(
  "table",
  "platform_sessions",
  "platform_sessions",
  `CREATE TABLE platform_sessions (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("agent_id" AS BLOB)) = 26 AND instr("agent_id", char(0)) = 0 AND substr("agent_id", 1, 4) = 'agt_' AND substr("agent_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  session_id TEXT COLLATE BINARY NOT NULL CHECK (length(CAST("session_id" AS BLOB)) = 26 AND instr("session_id", char(0)) = 0 AND substr("session_id", 1, 4) = 'ses_' AND substr("session_id", 5) NOT GLOB '*[^A-Za-z0-9_-]*'),
  title TEXT COLLATE BINARY CHECK (title IS NULL OR (typeof("title") = 'text' AND length(CAST("title" AS BLOB)) BETWEEN 1 AND 512 AND instr("title", char(0)) = 0)),
  status TEXT COLLATE BINARY NOT NULL CHECK (status = 'ACTIVE'),
  created_config_version INTEGER NOT NULL CHECK (created_config_version BETWEEN 1 AND 9223372036854775807),
  created_configuration_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_configuration_digest AS BLOB)) = 64 AND instr(created_configuration_digest, char(0)) = 0 AND created_configuration_digest NOT GLOB '*[^0-9a-f]*'),
  created_resolved_bundle_digest TEXT COLLATE BINARY NOT NULL CHECK (length(CAST(created_resolved_bundle_digest AS BLOB)) = 64 AND instr(created_resolved_bundle_digest, char(0)) = 0 AND created_resolved_bundle_digest NOT GLOB '*[^0-9a-f]*'),
  created_by_actor_id TEXT COLLATE BINARY NOT NULL,
  created_by_actor_assertion_id TEXT COLLATE BINARY NOT NULL,
  created_trace_id TEXT COLLATE BINARY NOT NULL,
  created_at_ms INTEGER NOT NULL CHECK (created_at_ms BETWEEN 0 AND 9223372036854775807),
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (created_by_actor_assertion_id),
  FOREIGN KEY (org_id, agent_id) REFERENCES platform_agents(org_id, agent_id),
  FOREIGN KEY (org_id, agent_id, created_config_version, created_configuration_digest, created_resolved_bundle_digest) REFERENCES platform_agent_config_versions(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest),
  FOREIGN KEY (org_id, created_by_actor_id) REFERENCES platform_actor_identities(org_id, actor_id),
  FOREIGN KEY (created_by_actor_assertion_id) REFERENCES platform_actor_assertions(assertion_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES web_session_bindings(org_id, agent_id, session_id) DEFERRABLE INITIALLY DEFERRED
) STRICT, WITHOUT ROWID`,
);

const OBJECT_017 = schemaObject(
  "table",
  "web_session_bindings",
  "web_session_bindings",
  `CREATE TABLE web_session_bindings (
  org_id TEXT COLLATE BINARY NOT NULL,
  agent_id TEXT COLLATE BINARY NOT NULL,
  session_id TEXT COLLATE BINARY NOT NULL,
  application_id TEXT COLLATE BINARY NOT NULL,
  installation_id TEXT COLLATE BINARY NOT NULL,
  conversation_id TEXT COLLATE BINARY NOT NULL,
  write_operation_id TEXT COLLATE BINARY NOT NULL,
  PRIMARY KEY (org_id, agent_id, session_id),
  UNIQUE (write_operation_id),
  FOREIGN KEY (org_id, agent_id, session_id) REFERENCES platform_sessions(org_id, agent_id, session_id),
  FOREIGN KEY (org_id, application_id, installation_id, conversation_id, agent_id) REFERENCES web_conversation_agents(org_id, application_id, installation_id, conversation_id, agent_id),
  FOREIGN KEY (write_operation_id) REFERENCES web_registry_write_operations(operation_id)
) STRICT, WITHOUT ROWID`,
);

const OBJECT_018 = schemaObject(
  "index",
  "web_session_bindings_conversation_agent_list",
  "web_session_bindings",
  `CREATE INDEX web_session_bindings_conversation_agent_list
ON web_session_bindings(
  org_id COLLATE BINARY ASC,
  application_id COLLATE BINARY ASC,
  installation_id COLLATE BINARY ASC,
  conversation_id COLLATE BINARY ASC,
  agent_id COLLATE BINARY ASC,
  session_id COLLATE BINARY ASC
)`,
);

const OBJECT_019 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_birth_exact",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_birth_exact
BEFORE INSERT ON web_registry_request_key_profiles
WHEN NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.created_by_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profile birth is not exact');
END`,
);

const OBJECT_020 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_no_replace",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_no_replace
BEFORE INSERT ON web_registry_request_key_profiles
WHEN EXISTS (
  SELECT 1 FROM web_registry_request_key_profiles AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles cannot be replaced');
END`,
);

const OBJECT_021 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_immutable",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_immutable
BEFORE UPDATE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are immutable');
END`,
);

const OBJECT_022 = schemaObject(
  "trigger",
  "web_registry_request_key_profiles_retained",
  "web_registry_request_key_profiles",
  `CREATE TRIGGER web_registry_request_key_profiles_retained
BEFORE DELETE ON web_registry_request_key_profiles
BEGIN
  SELECT RAISE(ABORT, 'Registry request-key profiles are retained');
END`,
);

const OBJECT_023 = schemaObject(
  "trigger",
  "web_registry_write_operations_birth_exact",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_birth_exact
BEFORE INSERT ON web_registry_write_operations
WHEN NEW.committed_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.committed_at_ms
    AND NEW.committed_at_ms < auth.expires_at_ms
    AND NEW.committed_at_ms < auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
)
OR NOT EXISTS (
  SELECT 1 FROM platform_service_principals AS service
  WHERE service.service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation birth is not exact');
END`,
);

const OBJECT_024 = schemaObject(
  "trigger",
  "web_registry_write_operations_complete_exact",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_complete_exact
BEFORE INSERT ON web_registry_write_operations
WHEN (
  (NEW.fact_kind = 'AGENT'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ORG_GRANT_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'AGENT_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NOT NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONFIGURATION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND ((NEW.expected_agent_current_config_version IS NULL
          AND NEW.expected_agent_next_config_version = 1)
      OR (NEW.expected_agent_current_config_version IS NOT NULL
          AND NEW.expected_agent_current_config_version < 9223372036854775807
          AND NEW.expected_agent_next_config_version = NEW.expected_agent_current_config_version + 1))
    AND NEW.expected_agent_next_config_version IS NOT NULL
    AND NEW.expected_agent_row_version IS NOT NULL
    AND NEW.expected_agent_display_name IS NOT NULL
    AND NEW.expected_agent_status = 'ACTIVE'
    AND NEW.expected_agent_creator_actor_id IS NOT NULL
    AND NEW.expected_agent_creator_assertion_id IS NOT NULL
    AND NEW.expected_agent_creator_trace_id IS NOT NULL
    AND NEW.expected_agent_created_at_ms IS NOT NULL
    AND NEW.expected_agent_updated_at_ms IS NOT NULL
    AND NEW.config_version = NEW.expected_agent_next_config_version
    AND NEW.configuration_digest IS NOT NULL AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'ASSET'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NOT NULL AND NEW.asset_kind IS NOT NULL AND NEW.asset_digest IS NOT NULL)
  OR (NEW.fact_kind = 'CONVERSATION_REVISION'
    AND NEW.agent_id IS NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IN ('ACTIVE','REVOKED')
    AND ((NEW.desired_status = 'ACTIVE'
          AND NEW.expected_revision IS NULL
          AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
          AND NEW.expected_revision < 9223372036854775807
          AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NOT NULL
    AND NEW.subject_kind IS NOT NULL AND NEW.subject_issuer IS NOT NULL AND NEW.subject_id IS NOT NULL
    AND NEW.desired_status IS NOT NULL
    AND NEW.resulting_revision IS NOT NULL
    AND ((NEW.expected_revision IS NULL AND NEW.resulting_revision = 1)
      OR (NEW.expected_revision IS NOT NULL
        AND NEW.expected_revision < 9223372036854775807
        AND NEW.resulting_revision = NEW.expected_revision + 1))
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NULL AND NEW.configuration_digest IS NULL
    AND NEW.resolved_bundle_digest IS NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
  OR (NEW.fact_kind = 'SESSION_BINDING'
    AND NEW.agent_id IS NOT NULL AND NEW.session_id IS NOT NULL AND NEW.conversation_id IS NOT NULL
    AND NEW.target_admin_action IS NULL AND NEW.target_interaction_action IS NULL
    AND NEW.subject_kind IS NULL AND NEW.subject_issuer IS NULL AND NEW.subject_id IS NULL
    AND NEW.desired_status IS NULL
    AND NEW.expected_revision IS NULL AND NEW.resulting_revision IS NULL
    AND NEW.expected_agent_current_config_version IS NULL
    AND NEW.expected_agent_next_config_version IS NULL
    AND NEW.expected_agent_row_version IS NULL
    AND NEW.expected_agent_display_name IS NULL
    AND NEW.expected_agent_status IS NULL
    AND NEW.expected_agent_creator_actor_id IS NULL
    AND NEW.expected_agent_creator_assertion_id IS NULL
    AND NEW.expected_agent_creator_trace_id IS NULL
    AND NEW.expected_agent_created_at_ms IS NULL
    AND NEW.expected_agent_updated_at_ms IS NULL
    AND NEW.config_version IS NOT NULL AND NEW.configuration_digest IS NOT NULL
    AND NEW.resolved_bundle_digest IS NOT NULL
    AND NEW.asset_version_id IS NULL AND NEW.asset_kind IS NULL AND NEW.asset_digest IS NULL)
) IS NOT TRUE
BEGIN
  SELECT RAISE(ABORT, 'Registry write-operation arm is not complete');
END`,
);

const OBJECT_025 = schemaObject(
  "trigger",
  "web_registry_write_operations_no_replace",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_no_replace
BEFORE INSERT ON web_registry_write_operations
WHEN EXISTS (
  SELECT 1 FROM web_registry_write_operations AS existing
  WHERE existing.operation_id COLLATE BINARY = NEW.operation_id COLLATE BINARY
     OR existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR (NEW.agent_fact_assertion_id IS NOT NULL AND existing.agent_fact_assertion_id COLLATE BINARY = NEW.agent_fact_assertion_id COLLATE BINARY)
     OR (NEW.org_grant_fact_operation_id IS NOT NULL AND existing.org_grant_fact_operation_id COLLATE BINARY = NEW.org_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.agent_grant_fact_operation_id IS NOT NULL AND existing.agent_grant_fact_operation_id COLLATE BINARY = NEW.agent_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.config_fact_assertion_id IS NOT NULL AND existing.config_fact_assertion_id COLLATE BINARY = NEW.config_fact_assertion_id COLLATE BINARY)
     OR (NEW.asset_fact_assertion_id IS NOT NULL AND existing.asset_fact_assertion_id COLLATE BINARY = NEW.asset_fact_assertion_id COLLATE BINARY)
     OR (NEW.conversation_fact_operation_id IS NOT NULL AND existing.conversation_fact_operation_id COLLATE BINARY = NEW.conversation_fact_operation_id COLLATE BINARY)
     OR (NEW.conversation_agent_fact_operation_id IS NOT NULL AND existing.conversation_agent_fact_operation_id COLLATE BINARY = NEW.conversation_agent_fact_operation_id COLLATE BINARY)
     OR (NEW.interaction_grant_fact_operation_id IS NOT NULL AND existing.interaction_grant_fact_operation_id COLLATE BINARY = NEW.interaction_grant_fact_operation_id COLLATE BINARY)
     OR (NEW.session_binding_fact_operation_id IS NOT NULL AND existing.session_binding_fact_operation_id COLLATE BINARY = NEW.session_binding_fact_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations cannot be replaced');
END`,
);

const OBJECT_026 = schemaObject(
  "trigger",
  "web_registry_write_operations_immutable",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_immutable
BEFORE UPDATE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are immutable');
END`,
);

const OBJECT_027 = schemaObject(
  "trigger",
  "web_registry_write_operations_retained",
  "web_registry_write_operations",
  `CREATE TRIGGER web_registry_write_operations_retained
BEFORE DELETE ON web_registry_write_operations
BEGIN
  SELECT RAISE(ABORT, 'Registry write operations are retained');
END`,
);

const OBJECT_028 = schemaObject(
  "trigger",
  "platform_actor_assertions_birth_exact",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_birth_exact
BEFORE INSERT ON platform_actor_assertions
WHEN (NEW.write_operation_id IS NULL
  AND NEW.created_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER))
OR NOT EXISTS (
  SELECT 1
  FROM web_auth_sessions AS auth
  JOIN platform_actor_identities AS actor
    ON actor.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
   AND actor.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
  WHERE auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND auth.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND auth.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND auth.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND auth.created_at_ms <= NEW.created_at_ms
    AND NEW.created_at_ms < auth.expires_at_ms
    AND NEW.created_at_ms < auth.provider_expires_at_ms
    AND NEW.expires_at_ms <= auth.expires_at_ms
    AND NEW.expires_at_ms <= auth.provider_expires_at_ms
    AND actor.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND actor.issuer COLLATE BINARY = auth.issuer COLLATE BINARY
    AND (
      (NEW.application_id IS NULL AND NEW.installation_id IS NULL)
      OR (auth.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND auth.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY)
    )
    AND (
      NEW.matched_subject_kind = 'ACTOR'
      OR EXISTS (
        SELECT 1 FROM web_auth_session_subjects AS subject
        WHERE subject.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
          AND subject.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
          AND subject.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
          AND subject.auth_session_id COLLATE BINARY = auth.auth_session_id COLLATE BINARY
          AND subject.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
          AND subject.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
          AND NEW.matched_subject_issuer COLLATE BINARY = auth.issuer COLLATE BINARY
      )
    )
)
OR NOT (
  (NEW.authorization_plane = 'ORG_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_org_admin_action_grants AS selector
    JOIN platform_org_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'AGENT_ADMIN' AND EXISTS (
    SELECT 1
    FROM platform_agent_admin_action_grants AS selector
    JOIN platform_agent_admin_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
  OR (NEW.authorization_plane = 'INTERACTION' AND EXISTS (
    SELECT 1
    FROM web_interaction_action_grants AS selector
    JOIN web_interaction_action_grant_revisions AS revision
      ON revision.org_id COLLATE BINARY = selector.org_id COLLATE BINARY
     AND revision.application_id COLLATE BINARY = selector.application_id COLLATE BINARY
     AND revision.installation_id COLLATE BINARY = selector.installation_id COLLATE BINARY
     AND revision.conversation_id COLLATE BINARY = selector.conversation_id COLLATE BINARY
     AND revision.agent_id COLLATE BINARY = selector.agent_id COLLATE BINARY
     AND revision.action COLLATE BINARY = selector.action COLLATE BINARY
     AND revision.subject_kind COLLATE BINARY = selector.subject_kind COLLATE BINARY
     AND revision.subject_issuer COLLATE BINARY = selector.subject_issuer COLLATE BINARY
     AND revision.subject_id COLLATE BINARY = selector.subject_id COLLATE BINARY
     AND revision.revision = selector.current_revision
    WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
      AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
      AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
      AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
      AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
      AND selector.action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
      AND selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
      AND selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
      AND selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
      AND selector.current_revision = NEW.authorization_revision
      AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
  ))
)
OR (NEW.conversation_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND conversation.current_revision = NEW.conversation_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.conversation_agent_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND membership.current_revision = NEW.conversation_agent_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
OR (NEW.interaction_grant_revision IS NOT NULL AND NOT EXISTS (
  SELECT 1
  FROM web_interaction_action_grants AS grant_selector
  JOIN web_interaction_action_grant_revisions AS revision
    ON revision.org_id COLLATE BINARY = grant_selector.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = grant_selector.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = grant_selector.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = grant_selector.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = grant_selector.agent_id COLLATE BINARY
   AND revision.action COLLATE BINARY = grant_selector.action COLLATE BINARY
   AND revision.subject_kind COLLATE BINARY = grant_selector.subject_kind COLLATE BINARY
   AND revision.subject_issuer COLLATE BINARY = grant_selector.subject_issuer COLLATE BINARY
   AND revision.subject_id COLLATE BINARY = grant_selector.subject_id COLLATE BINARY
   AND revision.revision = grant_selector.current_revision
  WHERE grant_selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND grant_selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND grant_selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND grant_selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND grant_selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND grant_selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND grant_selector.subject_kind COLLATE BINARY = NEW.matched_subject_kind COLLATE BINARY
    AND grant_selector.subject_issuer COLLATE BINARY = NEW.matched_subject_issuer COLLATE BINARY
    AND grant_selector.subject_id COLLATE BINARY = NEW.matched_subject_id COLLATE BINARY
    AND grant_selector.current_revision = NEW.interaction_grant_revision
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertion birth is not exact');
END`,
);

const OBJECT_029 = schemaObject(
  "trigger",
  "platform_actor_assertions_actor_fact_close_exact",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_actor_fact_close_exact
BEFORE INSERT ON platform_actor_assertions
WHEN NEW.write_operation_id IS NOT NULL
AND NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN web_auth_sessions AS auth
    ON auth.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = auth.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = auth.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = auth.installation_id COLLATE BINARY
    AND operation.auth_session_id COLLATE BINARY = NEW.auth_session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = auth.actor_id COLLATE BINARY
    AND operation.authorizing_action COLLATE BINARY = NEW.authorizing_action COLLATE BINARY
    AND operation.agent_id COLLATE BINARY IS NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY IS NEW.session_id COLLATE BINARY
    AND operation.expected_revision IS NEW.expected_target_revision
    AND operation.expected_agent_row_version IS NEW.expected_agent_row_version
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.expires_at_ms = NEW.expires_at_ms
    AND operation.committed_at_ms = NEW.created_at_ms
    AND ((NEW.application_id IS NULL AND NEW.installation_id IS NULL AND NEW.conversation_id IS NULL)
      OR (operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
          AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
          AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY))
    AND (
      (operation.fact_kind = 'AGENT' AND NEW.action = 'AGENT_CREATE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION' AND NEW.action = 'ORG_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION' AND NEW.action = 'AGENT_ADMIN_GRANT_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONFIGURATION' AND NEW.action = 'CONFIG_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'ASSET' AND NEW.action = 'ASSET_PUBLISH' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_REVISION' AND NEW.action = 'CONVERSATION_MANAGE' AND NEW.conversation_revision IS NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION' AND NEW.action = 'INTERACTION_POLICY_MANAGE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NULL)
      OR (operation.fact_kind = 'SESSION_BINDING' AND NEW.action = 'SESSION_CREATE' AND NEW.conversation_revision IS NOT NULL AND NEW.conversation_agent_revision IS NOT NULL AND NEW.interaction_grant_revision IS NOT NULL)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor-fact assertion closure is not exact');
END`,
);

const OBJECT_030 = schemaObject(
  "trigger",
  "platform_actor_assertions_no_replace",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_no_replace
BEFORE INSERT ON platform_actor_assertions
WHEN EXISTS (
  SELECT 1 FROM platform_actor_assertions AS existing
  WHERE existing.assertion_id COLLATE BINARY = NEW.assertion_id COLLATE BINARY
     OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions cannot be replaced');
END`,
);

const OBJECT_031 = schemaObject(
  "trigger",
  "platform_actor_assertions_immutable",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_immutable
BEFORE UPDATE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are immutable');
END`,
);

const OBJECT_032 = schemaObject(
  "trigger",
  "platform_actor_assertions_retained",
  "platform_actor_assertions",
  `CREATE TRIGGER platform_actor_assertions_retained
BEFORE DELETE ON platform_actor_assertions
BEGIN
  SELECT RAISE(ABORT, 'Registry actor assertions are retained');
END`,
);

const OBJECT_033 = schemaObject(
  "trigger",
  "platform_actor_audit_events_birth_exact",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_birth_exact
BEFORE INSERT ON platform_actor_audit_events
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND operation.executor_service_principal_id COLLATE BINARY = NEW.executor_service_principal_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.actor_id COLLATE BINARY
    AND assertion.trace_id COLLATE BINARY = NEW.trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND (
      (operation.fact_kind = 'AGENT'
        AND NEW.audit_action = 'AGENT_CREATED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY)
      OR (operation.fact_kind = 'ORG_GRANT_REVISION'
        AND NEW.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'AGENT_GRANT_REVISION'
        AND NEW.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_admin_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONFIGURATION'
        AND NEW.audit_action = 'CONFIG_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
      OR (operation.fact_kind = 'ASSET'
        AND NEW.audit_action = 'ASSET_PUBLISHED'
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.asset_version_id COLLATE BINARY = operation.asset_version_id COLLATE BINARY
        AND NEW.asset_kind COLLATE BINARY = operation.asset_kind COLLATE BINARY
        AND NEW.asset_digest COLLATE BINARY = operation.asset_digest COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_REVISION'
        AND NEW.audit_action = 'CONVERSATION_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
        AND NEW.audit_action = 'CONVERSATION_AGENT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'INTERACTION_GRANT_REVISION'
        AND NEW.audit_action = 'INTERACTION_GRANT_CHANGED'
        AND NEW.fact_revision = operation.resulting_revision
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.policy_action COLLATE BINARY = operation.target_interaction_action COLLATE BINARY
        AND NEW.subject_kind COLLATE BINARY = operation.subject_kind COLLATE BINARY
        AND NEW.subject_issuer COLLATE BINARY = operation.subject_issuer COLLATE BINARY
        AND NEW.subject_id COLLATE BINARY = operation.subject_id COLLATE BINARY
        AND NEW.resulting_status COLLATE BINARY = operation.desired_status COLLATE BINARY)
      OR (operation.fact_kind = 'SESSION_BINDING'
        AND NEW.audit_action = 'SESSION_CREATED'
        AND NEW.application_id COLLATE BINARY = operation.application_id COLLATE BINARY
        AND NEW.installation_id COLLATE BINARY = operation.installation_id COLLATE BINARY
        AND NEW.conversation_id COLLATE BINARY = operation.conversation_id COLLATE BINARY
        AND NEW.agent_id COLLATE BINARY = operation.agent_id COLLATE BINARY
        AND NEW.session_id COLLATE BINARY = operation.session_id COLLATE BINARY
        AND NEW.config_version = operation.config_version
        AND NEW.configuration_digest COLLATE BINARY = operation.configuration_digest COLLATE BINARY
        AND NEW.resolved_bundle_digest COLLATE BINARY = operation.resolved_bundle_digest COLLATE BINARY)
    )
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit birth is not exact');
END`,
);

const OBJECT_034 = schemaObject(
  "trigger",
  "platform_actor_audit_events_no_replace",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_no_replace
BEFORE INSERT ON platform_actor_audit_events
WHEN EXISTS (
  SELECT 1 FROM platform_actor_audit_events AS existing
  WHERE existing.audit_event_id COLLATE BINARY = NEW.audit_event_id COLLATE BINARY
     OR existing.actor_assertion_id COLLATE BINARY = NEW.actor_assertion_id COLLATE BINARY
     OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events cannot be replaced');
END`,
);

const OBJECT_035 = schemaObject(
  "trigger",
  "platform_actor_audit_events_immutable",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_immutable
BEFORE UPDATE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are immutable');
END`,
);

const OBJECT_036 = schemaObject(
  "trigger",
  "platform_actor_audit_events_retained",
  "platform_actor_audit_events",
  `CREATE TRIGGER platform_actor_audit_events_retained
BEFORE DELETE ON platform_actor_audit_events
BEGIN
  SELECT RAISE(ABORT, 'Registry actor audit events are retained');
END`,
);

const OBJECT_037 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_birth_exact",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_birth_exact
BEFORE INSERT ON platform_org_admin_action_grants
WHEN NEW.current_revision <> 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector birth is not revision one');
END`,
);

const OBJECT_038 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_select_revision_exact",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_org_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selector revision is not exact');
END`,
);

const OBJECT_039 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_no_replace",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_no_replace
BEFORE INSERT ON platform_org_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors cannot be replaced');
END`,
);

const OBJECT_040 = schemaObject(
  "trigger",
  "platform_org_admin_action_grants_retained",
  "platform_org_admin_action_grants",
  `CREATE TRIGGER platform_org_admin_action_grants_retained
BEFORE DELETE ON platform_org_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant selectors are retained');
END`,
);

const OBJECT_041 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_birth_exact",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM platform_agents AS agent
  WHERE agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector birth is not exact');
END`,
);

const OBJECT_042 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_select_revision_exact",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_select_revision_exact
BEFORE UPDATE ON platform_agent_admin_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selector revision is not exact');
END`,
);

const OBJECT_043 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_no_replace",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_no_replace
BEFORE INSERT ON platform_agent_admin_action_grants
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors cannot be replaced');
END`,
);

const OBJECT_044 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grants_retained",
  "platform_agent_admin_action_grants",
  `CREATE TRIGGER platform_agent_admin_action_grants_retained
BEFORE DELETE ON platform_agent_admin_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant selectors are retained');
END`,
);

const OBJECT_045 = schemaObject(
  "trigger",
  "web_conversations_birth_exact",
  "web_conversations",
  `CREATE TRIGGER web_conversations_birth_exact
BEFORE INSERT ON web_conversations
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1 FROM web_application_installations AS installation
  WHERE installation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND installation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND installation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector birth is not exact');
END`,
);

const OBJECT_046 = schemaObject(
  "trigger",
  "web_conversations_select_revision_exact",
  "web_conversations",
  `CREATE TRIGGER web_conversations_select_revision_exact
BEFORE UPDATE ON web_conversations
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selector revision is not exact');
END`,
);

const OBJECT_047 = schemaObject(
  "trigger",
  "web_conversations_no_replace",
  "web_conversations",
  `CREATE TRIGGER web_conversations_no_replace
BEFORE INSERT ON web_conversations
WHEN EXISTS (
  SELECT 1 FROM web_conversations AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors cannot be replaced');
END`,
);

const OBJECT_048 = schemaObject(
  "trigger",
  "web_conversations_retained",
  "web_conversations",
  `CREATE TRIGGER web_conversations_retained
BEFORE DELETE ON web_conversations
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation selectors are retained');
END`,
);

const OBJECT_049 = schemaObject(
  "trigger",
  "web_conversation_agents_birth_exact",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_birth_exact
BEFORE INSERT ON web_conversation_agents
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversations AS conversation
  JOIN web_conversation_revisions AS revision
    ON revision.org_id COLLATE BINARY = conversation.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = conversation.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = conversation.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = conversation.conversation_id COLLATE BINARY
   AND revision.revision = conversation.current_revision
  JOIN platform_agents AS agent
    ON agent.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND agent.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  WHERE conversation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND conversation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND conversation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND conversation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND agent.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector birth is not exact');
END`,
);

const OBJECT_050 = schemaObject(
  "trigger",
  "web_conversation_agents_select_revision_exact",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_select_revision_exact
BEFORE UPDATE ON web_conversation_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selector revision is not exact');
END`,
);

const OBJECT_051 = schemaObject(
  "trigger",
  "web_conversation_agents_no_replace",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_no_replace
BEFORE INSERT ON web_conversation_agents
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agents AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors cannot be replaced');
END`,
);

const OBJECT_052 = schemaObject(
  "trigger",
  "web_conversation_agents_retained",
  "web_conversation_agents",
  `CREATE TRIGGER web_conversation_agents_retained
BEFORE DELETE ON web_conversation_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent selectors are retained');
END`,
);

const OBJECT_053 = schemaObject(
  "trigger",
  "web_interaction_action_grants_birth_exact",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_birth_exact
BEFORE INSERT ON web_interaction_action_grants
WHEN NEW.current_revision <> 1
OR NOT EXISTS (
  SELECT 1
  FROM web_conversation_agents AS membership
  JOIN web_conversation_agent_revisions AS revision
    ON revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND revision.revision = membership.current_revision
  WHERE membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector birth is not exact');
END`,
);

const OBJECT_054 = schemaObject(
  "trigger",
  "web_interaction_action_grants_select_revision_exact",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_select_revision_exact
BEFORE UPDATE ON web_interaction_action_grants
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.application_id COLLATE BINARY IS NOT OLD.application_id COLLATE BINARY
OR NEW.installation_id COLLATE BINARY IS NOT OLD.installation_id COLLATE BINARY
OR NEW.conversation_id COLLATE BINARY IS NOT OLD.conversation_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.action COLLATE BINARY IS NOT OLD.action COLLATE BINARY
OR NEW.subject_kind COLLATE BINARY IS NOT OLD.subject_kind COLLATE BINARY
OR NEW.subject_issuer COLLATE BINARY IS NOT OLD.subject_issuer COLLATE BINARY
OR NEW.subject_id COLLATE BINARY IS NOT OLD.subject_id COLLATE BINARY
OR OLD.current_revision = 9223372036854775807
OR NEW.current_revision <> OLD.current_revision + 1
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selector revision is not exact');
END`,
);

const OBJECT_055 = schemaObject(
  "trigger",
  "web_interaction_action_grants_no_replace",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_no_replace
BEFORE INSERT ON web_interaction_action_grants
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS existing
  WHERE existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors cannot be replaced');
END`,
);

const OBJECT_056 = schemaObject(
  "trigger",
  "web_interaction_action_grants_retained",
  "web_interaction_action_grants",
  `CREATE TRIGGER web_interaction_action_grants_retained
BEFORE DELETE ON web_interaction_action_grants
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant selectors are retained');
END`,
);

const OBJECT_057 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_birth_exact",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_org_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT (
  (NEW.seeded_by_service_principal_id IS NOT NULL
    AND NEW.revision = 1 AND NEW.status = 'ACTIVE'
    AND EXISTS (SELECT 1 FROM platform_service_principals AS service WHERE service.service_principal_id COLLATE BINARY = NEW.seeded_by_service_principal_id COLLATE BINARY))
  OR (NEW.seeded_by_service_principal_id IS NULL
    AND EXISTS (
      SELECT 1
      FROM web_registry_write_operations AS operation
      JOIN platform_actor_assertions AS assertion
        ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
      JOIN platform_actor_audit_events AS audit
        ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
      WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND operation.fact_kind = 'ORG_GRANT_REVISION'
        AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
        AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND operation.resulting_revision = NEW.revision
        AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
        AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
        AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
        AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
        AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
        AND operation.committed_at_ms = NEW.changed_at_ms
        AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND assertion.action = 'ORG_ADMIN_GRANT_MANAGE'
        AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
        AND audit.audit_action = 'ORG_ADMIN_GRANT_CHANGED'
        AND audit.fact_revision = NEW.revision
    )
    AND (NEW.revision = 1 OR EXISTS (
      SELECT 1 FROM platform_org_admin_action_grant_revisions AS prior
      WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
        AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
        AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
        AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
        AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
        AND prior.revision = NEW.revision - 1
        AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
    )))
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revision birth is not exact');
END`,
);

const OBJECT_058 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_no_replace",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_org_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_org_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR (NEW.write_operation_id IS NOT NULL AND existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY)
    OR (NEW.changed_by_actor_assertion_id IS NOT NULL AND existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY)
    OR (NEW.changed_by_audit_event_id IS NOT NULL AND existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY)
)
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions cannot be replaced');
END`,
);

const OBJECT_059 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_immutable",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are immutable');
END`,
);

const OBJECT_060 = schemaObject(
  "trigger",
  "platform_org_admin_action_grant_revisions_retained",
  "platform_org_admin_action_grant_revisions",
  `CREATE TRIGGER platform_org_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_org_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry organization-admin grant revisions are retained');
END`,
);

const OBJECT_061 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_birth_exact",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_birth_exact
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_admin_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_ADMIN_GRANT_MANAGE'
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_ADMIN_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revision birth is not exact');
END`,
);

const OBJECT_062 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_no_replace",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_no_replace
BEFORE INSERT ON platform_agent_admin_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM platform_agent_admin_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions cannot be replaced');
END`,
);

const OBJECT_063 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_immutable",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_immutable
BEFORE UPDATE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are immutable');
END`,
);

const OBJECT_064 = schemaObject(
  "trigger",
  "platform_agent_admin_action_grant_revisions_retained",
  "platform_agent_admin_action_grant_revisions",
  `CREATE TRIGGER platform_agent_admin_action_grant_revisions_retained
BEFORE DELETE ON platform_agent_admin_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent-admin grant revisions are retained');
END`,
);

const OBJECT_065 = schemaObject(
  "trigger",
  "web_conversation_revisions_birth_exact",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_birth_exact
BEFORE INSERT ON web_conversation_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversations AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'CONVERSATION_MANAGE'
    AND audit.audit_action = 'CONVERSATION_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revision birth is not exact');
END`,
);

const OBJECT_066 = schemaObject(
  "trigger",
  "web_conversation_revisions_no_replace",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_no_replace
BEFORE INSERT ON web_conversation_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions cannot be replaced');
END`,
);

const OBJECT_067 = schemaObject(
  "trigger",
  "web_conversation_revisions_immutable",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_immutable
BEFORE UPDATE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are immutable');
END`,
);

const OBJECT_068 = schemaObject(
  "trigger",
  "web_conversation_revisions_retained",
  "web_conversation_revisions",
  `CREATE TRIGGER web_conversation_revisions_retained
BEFORE DELETE ON web_conversation_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry Web conversation revisions are retained');
END`,
);

const OBJECT_069 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_birth_exact",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_birth_exact
BEFORE INSERT ON web_conversation_agent_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_conversation_agents AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'CONVERSATION_AGENT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'CONVERSATION_AGENT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revision birth is not exact');
END`,
);

const OBJECT_070 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_no_replace",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_no_replace
BEFORE INSERT ON web_conversation_agent_revisions
WHEN EXISTS (
  SELECT 1 FROM web_conversation_agent_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions cannot be replaced');
END`,
);

const OBJECT_071 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_immutable",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_immutable
BEFORE UPDATE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are immutable');
END`,
);

const OBJECT_072 = schemaObject(
  "trigger",
  "web_conversation_agent_revisions_retained",
  "web_conversation_agent_revisions",
  `CREATE TRIGGER web_conversation_agent_revisions_retained
BEFORE DELETE ON web_conversation_agent_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry conversation-Agent revisions are retained');
END`,
);

const OBJECT_073 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_birth_exact",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_birth_exact
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grants AS selector
  WHERE selector.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND selector.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND selector.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND selector.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND selector.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND selector.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND selector.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND selector.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND selector.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND selector.current_revision = NEW.revision
)
OR (NEW.revision = 1 AND NEW.status <> 'ACTIVE')
OR NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion ON assertion.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit ON audit.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'INTERACTION_GRANT_REVISION'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.target_interaction_action COLLATE BINARY = NEW.action COLLATE BINARY
    AND operation.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND operation.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND operation.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND operation.resulting_revision = NEW.revision
    AND operation.desired_status COLLATE BINARY = NEW.status COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.changed_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.change_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.changed_at_ms
    AND assertion.action = 'INTERACTION_POLICY_MANAGE'
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NULL
    AND audit.audit_action = 'INTERACTION_GRANT_CHANGED'
    AND audit.fact_revision = NEW.revision
)
OR (NEW.revision > 1 AND NOT EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS prior
  WHERE prior.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND prior.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND prior.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND prior.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND prior.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND prior.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND prior.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND prior.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND prior.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND prior.revision = NEW.revision - 1
    AND prior.status COLLATE BINARY <> NEW.status COLLATE BINARY
))
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revision birth is not exact');
END`,
);

const OBJECT_074 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_no_replace",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_no_replace
BEFORE INSERT ON web_interaction_action_grant_revisions
WHEN EXISTS (
  SELECT 1 FROM web_interaction_action_grant_revisions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND existing.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND existing.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.action COLLATE BINARY = NEW.action COLLATE BINARY
    AND existing.subject_kind COLLATE BINARY = NEW.subject_kind COLLATE BINARY
    AND existing.subject_issuer COLLATE BINARY = NEW.subject_issuer COLLATE BINARY
    AND existing.subject_id COLLATE BINARY = NEW.subject_id COLLATE BINARY
    AND existing.revision = NEW.revision)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    OR existing.changed_by_actor_assertion_id COLLATE BINARY = NEW.changed_by_actor_assertion_id COLLATE BINARY
    OR existing.changed_by_audit_event_id COLLATE BINARY = NEW.changed_by_audit_event_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions cannot be replaced');
END`,
);

const OBJECT_075 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_immutable",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_immutable
BEFORE UPDATE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are immutable');
END`,
);

const OBJECT_076 = schemaObject(
  "trigger",
  "web_interaction_action_grant_revisions_retained",
  "web_interaction_action_grant_revisions",
  `CREATE TRIGGER web_interaction_action_grant_revisions_retained
BEFORE DELETE ON web_interaction_action_grant_revisions
BEGIN
  SELECT RAISE(ABORT, 'Registry interaction-grant revisions are retained');
END`,
);

const OBJECT_077 = schemaObject(
  "trigger",
  "platform_agents_birth_exact",
  "platform_agents",
  `CREATE TRIGGER platform_agents_birth_exact
BEFORE INSERT ON platform_agents
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'AGENT'
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.audit_event_id COLLATE BINARY = audit.audit_event_id COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND assertion.action = 'AGENT_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.application_id IS NULL
    AND assertion.installation_id IS NULL
    AND assertion.conversation_id IS NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND audit.write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
    AND audit.audit_action = 'AGENT_CREATED'
    AND audit.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND audit.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND audit.created_at_ms = NEW.created_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent birth is not exact');
END`,
);

const OBJECT_078 = schemaObject(
  "trigger",
  "platform_agents_update_exact",
  "platform_agents",
  `CREATE TRIGGER platform_agents_update_exact
BEFORE UPDATE ON platform_agents
WHEN NEW.org_id COLLATE BINARY IS NOT OLD.org_id COLLATE BINARY
OR NEW.agent_id COLLATE BINARY IS NOT OLD.agent_id COLLATE BINARY
OR NEW.display_name COLLATE BINARY IS NOT OLD.display_name COLLATE BINARY
OR NEW.status COLLATE BINARY IS NOT OLD.status COLLATE BINARY
OR NEW.created_by_actor_id COLLATE BINARY IS NOT OLD.created_by_actor_id COLLATE BINARY
OR NEW.created_by_actor_assertion_id COLLATE BINARY IS NOT OLD.created_by_actor_assertion_id COLLATE BINARY
OR NEW.created_by_write_operation_id COLLATE BINARY IS NOT OLD.created_by_write_operation_id COLLATE BINARY
OR NEW.created_trace_id COLLATE BINARY IS NOT OLD.created_trace_id COLLATE BINARY
OR NEW.created_at_ms IS NOT OLD.created_at_ms
OR OLD.next_config_version = 9223372036854775807
OR OLD.row_version = 9223372036854775807
OR NEW.current_config_version IS NOT OLD.next_config_version
OR NEW.next_config_version <> OLD.next_config_version + 1
OR NEW.row_version <> OLD.row_version + 1
OR NEW.updated_at_ms IS NOT CAST(unixepoch('subsec') * 1000 AS INTEGER)
OR NOT EXISTS (
  SELECT 1 FROM platform_agent_config_versions AS configuration
  WHERE configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND configuration.config_version = NEW.current_config_version
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agent update is not the exact configuration CAS');
END`,
);

const OBJECT_079 = schemaObject(
  "trigger",
  "platform_agents_no_replace",
  "platform_agents",
  `CREATE TRIGGER platform_agents_no_replace
BEFORE INSERT ON platform_agents
WHEN EXISTS (
  SELECT 1 FROM platform_agents AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    OR existing.created_by_write_operation_id COLLATE BINARY = NEW.created_by_write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents cannot be replaced');
END`,
);

const OBJECT_080 = schemaObject(
  "trigger",
  "platform_agents_retained",
  "platform_agents",
  `CREATE TRIGGER platform_agents_retained
BEFORE DELETE ON platform_agents
BEGIN
  SELECT RAISE(ABORT, 'Registry Agents are retained');
END`,
);

const OBJECT_081 = schemaObject(
  "trigger",
  "platform_sessions_birth_exact",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_birth_exact
BEFORE INSERT ON platform_sessions
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
  JOIN platform_agent_config_versions AS configuration
    ON configuration.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND configuration.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
   AND configuration.config_version = NEW.created_config_version
  WHERE operation.assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND operation.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND operation.config_version = NEW.created_config_version
    AND operation.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND operation.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
    AND operation.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND operation.committed_at_ms = NEW.created_at_ms
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.actor_id COLLATE BINARY = NEW.created_by_actor_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND assertion.trace_id COLLATE BINARY = NEW.created_trace_id COLLATE BINARY
    AND assertion.created_at_ms = NEW.created_at_ms
    AND configuration.configuration_digest COLLATE BINARY = NEW.created_configuration_digest COLLATE BINARY
    AND configuration.resolved_bundle_digest COLLATE BINARY = NEW.created_resolved_bundle_digest COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session birth is not exact');
END`,
);

const OBJECT_082 = schemaObject(
  "trigger",
  "platform_sessions_update_exact",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_update_exact
BEFORE UPDATE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are immutable in the birth-only slice');
END`,
);

const OBJECT_083 = schemaObject(
  "trigger",
  "platform_sessions_no_replace",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_no_replace
BEFORE INSERT ON platform_sessions
WHEN EXISTS (
  SELECT 1 FROM platform_sessions AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.created_by_actor_assertion_id COLLATE BINARY = NEW.created_by_actor_assertion_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions cannot be replaced');
END`,
);

const OBJECT_084 = schemaObject(
  "trigger",
  "platform_sessions_retained",
  "platform_sessions",
  `CREATE TRIGGER platform_sessions_retained
BEFORE DELETE ON platform_sessions
BEGIN
  SELECT RAISE(ABORT, 'Registry Sessions are retained');
END`,
);

const OBJECT_085 = schemaObject(
  "trigger",
  "web_session_bindings_birth_exact",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_birth_exact
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM platform_sessions AS session
  JOIN web_conversation_revisions AS conversation_revision
    ON conversation_revision.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND conversation_revision.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND conversation_revision.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND conversation_revision.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
  JOIN web_conversations AS conversation
    ON conversation.org_id COLLATE BINARY = conversation_revision.org_id COLLATE BINARY
   AND conversation.application_id COLLATE BINARY = conversation_revision.application_id COLLATE BINARY
   AND conversation.installation_id COLLATE BINARY = conversation_revision.installation_id COLLATE BINARY
   AND conversation.conversation_id COLLATE BINARY = conversation_revision.conversation_id COLLATE BINARY
   AND conversation.current_revision = conversation_revision.revision
  JOIN web_conversation_agents AS membership
    ON membership.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
   AND membership.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
   AND membership.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
   AND membership.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
   AND membership.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
  JOIN web_conversation_agent_revisions AS membership_revision
    ON membership_revision.org_id COLLATE BINARY = membership.org_id COLLATE BINARY
   AND membership_revision.application_id COLLATE BINARY = membership.application_id COLLATE BINARY
   AND membership_revision.installation_id COLLATE BINARY = membership.installation_id COLLATE BINARY
   AND membership_revision.conversation_id COLLATE BINARY = membership.conversation_id COLLATE BINARY
   AND membership_revision.agent_id COLLATE BINARY = membership.agent_id COLLATE BINARY
   AND membership_revision.revision = membership.current_revision
  WHERE session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND conversation_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
    AND membership_revision.status COLLATE BINARY = 'ACTIVE' COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session binding birth is not exact');
END`,
);

const OBJECT_086 = schemaObject(
  "trigger",
  "web_session_bindings_no_replace",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_no_replace
BEFORE INSERT ON web_session_bindings
WHEN EXISTS (
  SELECT 1 FROM web_session_bindings AS existing
  WHERE (existing.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND existing.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND existing.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY)
    OR existing.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings cannot be replaced');
END`,
);

const OBJECT_087 = schemaObject(
  "trigger",
  "web_session_bindings_immutable",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_immutable
BEFORE UPDATE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are immutable');
END`,
);

const OBJECT_088 = schemaObject(
  "trigger",
  "web_session_bindings_retained",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_retained
BEFORE DELETE ON web_session_bindings
BEGIN
  SELECT RAISE(ABORT, 'Registry Session bindings are retained');
END`,
);

const OBJECT_089 = schemaObject(
  "trigger",
  "web_session_bindings_session_authority_complete",
  "web_session_bindings",
  `CREATE TRIGGER web_session_bindings_session_authority_complete
BEFORE INSERT ON web_session_bindings
WHEN NOT EXISTS (
  SELECT 1
  FROM web_registry_write_operations AS operation
  JOIN platform_actor_assertions AS assertion
    ON assertion.assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  JOIN platform_actor_audit_events AS audit
    ON audit.audit_event_id COLLATE BINARY = operation.audit_event_id COLLATE BINARY
  JOIN platform_sessions AS session
    ON session.created_by_actor_assertion_id COLLATE BINARY = operation.assertion_id COLLATE BINARY
  WHERE operation.operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.session_binding_fact_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND operation.fact_kind = 'SESSION_BINDING'
    AND operation.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND operation.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND operation.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND operation.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND operation.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND operation.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND assertion.action = 'SESSION_CREATE'
    AND assertion.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND assertion.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND assertion.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND assertion.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND assertion.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND assertion.conversation_revision IS NOT NULL
    AND assertion.conversation_agent_revision IS NOT NULL
    AND assertion.interaction_grant_revision IS NOT NULL
    AND audit.write_operation_id COLLATE BINARY = NEW.write_operation_id COLLATE BINARY
    AND audit.audit_action = 'SESSION_CREATED'
    AND audit.application_id COLLATE BINARY = NEW.application_id COLLATE BINARY
    AND audit.installation_id COLLATE BINARY = NEW.installation_id COLLATE BINARY
    AND audit.conversation_id COLLATE BINARY = NEW.conversation_id COLLATE BINARY
    AND audit.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND audit.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.org_id COLLATE BINARY = NEW.org_id COLLATE BINARY
    AND session.agent_id COLLATE BINARY = NEW.agent_id COLLATE BINARY
    AND session.session_id COLLATE BINARY = NEW.session_id COLLATE BINARY
    AND session.created_by_actor_id COLLATE BINARY = assertion.actor_id COLLATE BINARY
    AND session.created_trace_id COLLATE BINARY = operation.trace_id COLLATE BINARY
    AND session.created_at_ms = operation.committed_at_ms
)
BEGIN
  SELECT RAISE(ABORT, 'Registry Session authority graph is incomplete');
END`,
);

export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS = Object.freeze([
  OBJECT_001,
  OBJECT_002,
  OBJECT_003,
  OBJECT_004,
  OBJECT_005,
  OBJECT_006,
  OBJECT_007,
  OBJECT_008,
  OBJECT_009,
  OBJECT_010,
  OBJECT_011,
  OBJECT_012,
  OBJECT_013,
  OBJECT_014,
  OBJECT_015,
  OBJECT_016,
  OBJECT_017,
  OBJECT_018,
  OBJECT_019,
  OBJECT_020,
  OBJECT_021,
  OBJECT_022,
  OBJECT_023,
  OBJECT_024,
  OBJECT_025,
  OBJECT_026,
  OBJECT_027,
  OBJECT_028,
  OBJECT_029,
  OBJECT_030,
  OBJECT_031,
  OBJECT_032,
  OBJECT_033,
  OBJECT_034,
  OBJECT_035,
  OBJECT_036,
  OBJECT_037,
  OBJECT_038,
  OBJECT_039,
  OBJECT_040,
  OBJECT_041,
  OBJECT_042,
  OBJECT_043,
  OBJECT_044,
  OBJECT_045,
  OBJECT_046,
  OBJECT_047,
  OBJECT_048,
  OBJECT_049,
  OBJECT_050,
  OBJECT_051,
  OBJECT_052,
  OBJECT_053,
  OBJECT_054,
  OBJECT_055,
  OBJECT_056,
  OBJECT_057,
  OBJECT_058,
  OBJECT_059,
  OBJECT_060,
  OBJECT_061,
  OBJECT_062,
  OBJECT_063,
  OBJECT_064,
  OBJECT_065,
  OBJECT_066,
  OBJECT_067,
  OBJECT_068,
  OBJECT_069,
  OBJECT_070,
  OBJECT_071,
  OBJECT_072,
  OBJECT_073,
  OBJECT_074,
  OBJECT_075,
  OBJECT_076,
  OBJECT_077,
  OBJECT_078,
  OBJECT_079,
  OBJECT_080,
  OBJECT_081,
  OBJECT_082,
  OBJECT_083,
  OBJECT_084,
  OBJECT_085,
  OBJECT_086,
  OBJECT_087,
  OBJECT_088,
  OBJECT_089,
]) satisfies RegistryAdminPolicyV12ObjectInventory;

if (REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.length !== 89) {
  throw new Error("Registry/Admin policy schema inventory must contain 89 objects");
}

export const REGISTRY_ADMIN_POLICY_V12_SCHEMA_FRAGMENT: PublicationFragment =
  Object.freeze({
    name: "registry-admin-policy-v12-schema",
    install(sql: PublicationMutationSql): void {
      for (const object of REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS) {
        sql.execute(object.sql);
      }
    },
  });

export class RegistryAdminPolicyV12SchemaError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RegistryAdminPolicyV12SchemaError";
  }
}

interface SqliteSchemaRow {
  readonly type: unknown;
  readonly name: unknown;
  readonly tbl_name: unknown;
  readonly sql: unknown;
}

function requireSchemaRow(row: SqliteSchemaRow): asserts row is {
  readonly type: string;
  readonly name: string;
  readonly tbl_name: string;
  readonly sql: string;
} {
  if (
    typeof row.type !== "string" ||
    typeof row.name !== "string" ||
    typeof row.tbl_name !== "string" ||
    typeof row.sql !== "string"
  ) {
    throw new RegistryAdminPolicyV12SchemaError(
      "Registry/Admin sqlite_schema row has a non-TEXT projection",
    );
  }
}

function schemaScopeQuery(
  schemaTable: "sqlite_schema" | "sqlite_temp_schema",
): { readonly sql: string; readonly bindings: readonly string[] } {
  const names = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map(
    (object) => object.name,
  );
  const placeholders = names.map(() => "?").join(", ");
  return Object.freeze({
    sql: `SELECT type, name, tbl_name, sql
FROM ${schemaTable}
WHERE sql IS NOT NULL
  AND name NOT GLOB 'sqlite_*'
  AND name COLLATE NOCASE IN (${placeholders})
ORDER BY type COLLATE BINARY, name COLLATE BINARY`,
    bindings: Object.freeze([...names]),
  });
}

type QuoteState = "NORMAL" | "SINGLE" | "DOUBLE" | "BACKTICK" | "BRACKET";

const ASSERTION_TABLE_PREFIX =
  "CREATE TABLE platform_actor_assertions (";
const ASSERTION_TABLE_SUFFIX = ") STRICT, WITHOUT ROWID";

function isTableWhitespace(character: string | undefined): boolean {
  return (
    character === "\t" ||
    character === "\n" ||
    character === "\r" ||
    character === " "
  );
}

function countRawOccurrences(value: string, needle: string): number {
  let count = 0;
  let offset = 0;
  while (offset <= value.length - needle.length) {
    const found = value.indexOf(needle, offset);
    if (found === -1) break;
    count += 1;
    offset = found + needle.length;
  }
  return count;
}

function captureBalancedCheckPredicate(
  sql: string,
  predicateStart: number,
  elementEnd: number,
  name: string,
): { readonly predicate: string; readonly close: number } {
  let state: QuoteState = "NORMAL";
  let depth = 1;
  for (let index = predicateStart; index < elementEnd; index += 1) {
    const character = sql[index];
    const next = sql[index + 1];
    if (state === "NORMAL") {
      if (
        (character === "-" && next === "-") ||
        (character === "/" && next === "*")
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} source contains a comment`,
        );
      }
      if (character === "'") state = "SINGLE";
      else if (character === "\"") state = "DOUBLE";
      else if (character === "`") state = "BACKTICK";
      else if (character === "[") state = "BRACKET";
      else if (character === "(") depth += 1;
      else if (character === ")") {
        depth -= 1;
        if (depth === 0) {
          return Object.freeze({
            predicate: sql.slice(predicateStart, index),
            close: index,
          });
        }
      }
      continue;
    }
    if (state === "BRACKET") {
      if (character === "]") {
        if (next === "]") {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} source contains doubled bracket close`,
          );
        }
        state = "NORMAL";
      }
      continue;
    }
    const terminal =
      state === "SINGLE" ? "'" : state === "DOUBLE" ? "\"" : "`";
    if (character === terminal) {
      if (next === terminal) index += 1;
      else state = "NORMAL";
    }
  }
  throw new RegistryAdminPolicyV12SchemaError(
    `named CHECK ${name} has an unclosed predicate`,
  );
}

function captureNamedCheckPredicate(sql: string, name: string): string {
  if (sql.includes("\0")) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} contains a forbidden NUL byte`,
    );
  }
  if (!sql.startsWith(ASSERTION_TABLE_PREFIX)) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} table prefix is not exact`,
    );
  }
  const needle = `CONSTRAINT ${name} CHECK (`;
  if (
    countRawOccurrences(sql, name) !== 1 ||
    countRawOccurrences(sql, needle) !== 1
  ) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} occurrence count is not exact`,
    );
  }

  let state: QuoteState = "NORMAL";
  let depth = 1;
  let elementStart = ASSERTION_TABLE_PREFIX.length;
  let predicate: string | undefined;
  let bodyClosed = false;

  const closeElement = (elementEnd: number): void => {
    let contentStart = elementStart;
    while (isTableWhitespace(sql[contentStart])) contentStart += 1;
    let contentEnd = elementEnd;
    while (
      contentEnd > contentStart &&
      isTableWhitespace(sql[contentEnd - 1])
    ) {
      contentEnd -= 1;
    }
    if (contentStart === contentEnd) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} table contains an empty element`,
      );
    }
    if (!sql.startsWith(needle, contentStart)) return;
    if (predicate !== undefined) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} occurs more than once`,
      );
    }
    const captured = captureBalancedCheckPredicate(
      sql,
      contentStart + needle.length,
      contentEnd,
      name,
    );
    if (captured.predicate.length === 0) {
      throw new RegistryAdminPolicyV12SchemaError(
        `named CHECK ${name} predicate is empty`,
      );
    }
    for (let index = captured.close + 1; index < contentEnd; index += 1) {
      if (!isTableWhitespace(sql[index])) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} has a trailing element token`,
        );
      }
    }
    predicate = captured.predicate;
  };

  for (
    let index = ASSERTION_TABLE_PREFIX.length;
    index < sql.length;
    index += 1
  ) {
    const character = sql[index];
    const next = sql[index + 1];
    if (state === "NORMAL") {
      if (
        (character === "-" && next === "-") ||
        (character === "/" && next === "*")
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          `named CHECK ${name} source contains a comment`,
        );
      }
      if (character === "'") state = "SINGLE";
      else if (character === "\"") state = "DOUBLE";
      else if (character === "`") state = "BACKTICK";
      else if (character === "[") state = "BRACKET";
      else if (character === "(") depth += 1;
      else if (character === ")") {
        depth -= 1;
        if (depth < 0) {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} table body has negative depth`,
          );
        }
        if (depth === 0) {
          closeElement(index);
          if (sql.slice(index) !== ASSERTION_TABLE_SUFFIX) {
            throw new RegistryAdminPolicyV12SchemaError(
              `named CHECK ${name} table suffix or EOF is not exact`,
            );
          }
          bodyClosed = true;
          break;
        }
      } else if (character === "," && depth === 1) {
        closeElement(index);
        elementStart = index + 1;
      }
      continue;
    }
    if (state === "BRACKET") {
      if (character === "]") {
        if (next === "]") {
          throw new RegistryAdminPolicyV12SchemaError(
            `named CHECK ${name} source contains doubled bracket close`,
          );
        }
        state = "NORMAL";
      }
      continue;
    }
    const terminal =
      state === "SINGLE" ? "'" : state === "DOUBLE" ? "\"" : "`";
    if (character === terminal) {
      if (next === terminal) index += 1;
      else state = "NORMAL";
    }
  }
  if (!bodyClosed || state !== "NORMAL" || predicate === undefined) {
    throw new RegistryAdminPolicyV12SchemaError(
      `named CHECK ${name} table body is malformed or missing`,
    );
  }
  return predicate;
}

const ASSERTION_TABLE = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.find(
  (object) => object.name === "platform_actor_assertions",
);
if (ASSERTION_TABLE === undefined) {
  throw new Error("platform_actor_assertions is absent from the R manifest");
}
const ACTION_SCOPE_CHECK =
  "platform_actor_assertions_action_target_scope_matrix";
const REVISION_SCOPE_CHECK =
  "platform_actor_assertions_retained_policy_revision_matrix";
const EXPECTED_ACTION_SCOPE_PREDICATE = captureNamedCheckPredicate(
  ASSERTION_TABLE.sql,
  ACTION_SCOPE_CHECK,
);
const EXPECTED_REVISION_SCOPE_PREDICATE = captureNamedCheckPredicate(
  ASSERTION_TABLE.sql,
  REVISION_SCOPE_CHECK,
);

/** Assert only this fragment's exact installation-phase bytes. */
export function assertRegistryAdminPolicyV12Schema(
  read: PublicationReadSql,
): void {
  const databaseListShadow = read.queryOne<{ readonly name: unknown }>(
    `SELECT name
       FROM main.sqlite_schema
      WHERE name COLLATE NOCASE = 'pragma_database_list' COLLATE NOCASE
      LIMIT 1`,
  );
  if (databaseListShadow !== undefined) {
    throw new RegistryAdminPolicyV12SchemaError(
      "main schema shadows the database-list authority",
    );
  }
  const tempQuery = schemaScopeQuery("sqlite_temp_schema");
  const temporary = read.queryAll<SqliteSchemaRow>(
    tempQuery.sql,
    tempQuery.bindings,
  );
  if (temporary.length !== 0) {
    throw new RegistryAdminPolicyV12SchemaError(
      "TEMP schema shadows Registry/Admin policy ownership",
    );
  }
  const databases = read.queryAll<{ readonly name: unknown }>(
    "SELECT name FROM main.pragma_database_list() ORDER BY seq",
  );
  if (
    databases.length !== 2 ||
    databases[0]?.name !== "main" ||
    databases[1]?.name !== "temp"
  ) {
    throw new RegistryAdminPolicyV12SchemaError(
      "Registry/Admin policy requires exactly main and temp schemas",
    );
  }

  const mainQuery = schemaScopeQuery("sqlite_schema");
  const rows = read.queryAll<SqliteSchemaRow>(
    mainQuery.sql,
    mainQuery.bindings,
  );
  const expectedByFoldedName = new Map(
    REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS.map((object) => [
      object.name.toLowerCase(),
      object,
    ]),
  );
  const seen = new Set<string>();
  for (const row of rows) {
    requireSchemaRow(row);
    const foldedName = row.name.toLowerCase();
    const expected = expectedByFoldedName.get(foldedName);
    if (expected === undefined || seen.has(foldedName)) {
      throw new RegistryAdminPolicyV12SchemaError(
        `unexpected or duplicate Registry/Admin object ${JSON.stringify(row.name)}`,
      );
    }
    seen.add(foldedName);
    if (
      row.type !== expected.type ||
      row.name !== expected.name ||
      row.tbl_name !== expected.table ||
      normalizeSqlStructure(row.sql) !== normalizeSqlStructure(expected.sql)
    ) {
      throw new RegistryAdminPolicyV12SchemaError(
        `Registry/Admin object differs from the manifest: ${expected.name}`,
      );
    }
    if (expected.name === "platform_actor_assertions") {
      if (
        captureNamedCheckPredicate(row.sql, ACTION_SCOPE_CHECK) !==
          EXPECTED_ACTION_SCOPE_PREDICATE ||
        captureNamedCheckPredicate(row.sql, REVISION_SCOPE_CHECK) !==
          EXPECTED_REVISION_SCOPE_PREDICATE
      ) {
        throw new RegistryAdminPolicyV12SchemaError(
          "platform_actor_assertions named CHECK bytes differ",
        );
      }
    }
  }
  const missing = REGISTRY_ADMIN_POLICY_V12_SCHEMA_OBJECTS
    .filter((object) => !seen.has(object.name.toLowerCase()))
    .map((object) => object.name);
  if (missing.length !== 0) {
    throw new RegistryAdminPolicyV12SchemaError(
      `missing Registry/Admin objects: ${missing.join(", ")}`,
    );
  }
}

export const REGISTRY_ACTOR_FACT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_MANAGE",
  "AGENT_CREATE",
  "ASSET_PUBLISH",
  "CONFIG_PUBLISH",
  "CONVERSATION_MANAGE",
  "INTERACTION_POLICY_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "SESSION_CREATE",
] as const);

export type RegistryActorFactActionV12 =
  (typeof REGISTRY_ACTOR_FACT_ACTIONS_V12)[number];

export const REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12 = Object.freeze([
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
] as const);

export type RegistryConsumableAssertionActionV12 =
  (typeof REGISTRY_CONSUMABLE_ASSERTION_ACTIONS_V12)[number];

export type RegistryAssertionActionV12 =
  | RegistryActorFactActionV12
  | RegistryConsumableAssertionActionV12;

export const REGISTRY_ACTOR_FACT_KINDS_V12 = Object.freeze([
  "AGENT",
  "AGENT_GRANT_REVISION",
  "ASSET",
  "CONFIGURATION",
  "CONVERSATION_AGENT_REVISION",
  "CONVERSATION_REVISION",
  "INTERACTION_GRANT_REVISION",
  "ORG_GRANT_REVISION",
  "SESSION_BINDING",
] as const);

export type RegistryActorFactKindV12 =
  (typeof REGISTRY_ACTOR_FACT_KINDS_V12)[number];

export const REGISTRY_ACTOR_AUDIT_ACTIONS_V12 = Object.freeze([
  "AGENT_ADMIN_GRANT_CHANGED",
  "AGENT_CREATED",
  "ASSET_PUBLISHED",
  "CONFIG_PUBLISHED",
  "CONVERSATION_AGENT_CHANGED",
  "CONVERSATION_CHANGED",
  "INTERACTION_GRANT_CHANGED",
  "ORG_ADMIN_GRANT_CHANGED",
  "SESSION_CREATED",
] as const);

export type RegistryActorAuditActionV12 =
  (typeof REGISTRY_ACTOR_AUDIT_ACTIONS_V12)[number];

export const REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12 =
  "2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046";

```

### 12.2 `skeleton/runtime/src/platform/registry-admin-policy-v12.ts`

<!-- SOURCE_PREIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12.ts -->
```ts
import {
  createHash,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type {
  RegistryActorFactActionV12,
  RegistryActorFactKindV12,
} from "./registry-admin-policy-v12-schema.ts";

const objectCreate = Object.create;
const objectDefineProperty = Object.defineProperty;
const objectFreeze = Object.freeze;
const objectGetOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
const objectGetOwnPropertyDescriptors = Object.getOwnPropertyDescriptors;
const objectGetPrototypeOf = Object.getPrototypeOf;
const objectIsFrozen = Object.isFrozen;
const reflectApply = Reflect.apply;
const reflectOwnKeys = Reflect.ownKeys;
const numberIsInteger = Number.isInteger;
const bigintFrom = BigInt;

const arrayPush = Array.prototype.push;
const arraySome = Array.prototype.some;
const setHas = Set.prototype.has;
const stringCharCodeAt = String.prototype.charCodeAt;
const stringIncludes = String.prototype.includes;
const stringStartsWith = String.prototype.startsWith;
const stringSlice = String.prototype.slice;
const stringIndexOf = String.prototype.indexOf;
const stringLastIndexOf = String.prototype.lastIndexOf;
const regExpTest = RegExp.prototype.test;

const intrinsicWeakMap = WeakMap;
const weakMapGet = intrinsicWeakMap.prototype.get;
const weakMapSet = intrinsicWeakMap.prototype.set;

const intrinsicUint8Array = Uint8Array;
const intrinsicUint8ArrayPrototype = intrinsicUint8Array.prototype;
const intrinsicArrayBufferPrototype = ArrayBuffer.prototype;
const intrinsicDataView = DataView;
const dataViewGetUint32 = intrinsicDataView.prototype.getUint32;
const dataViewGetBigUint64 = intrinsicDataView.prototype.getBigUint64;
const dataViewSetUint32 = intrinsicDataView.prototype.setUint32;
const dataViewSetBigUint64 = intrinsicDataView.prototype.setBigUint64;
const uint8ArrayOf = intrinsicUint8Array.of;
const uint8ArraySet = intrinsicUint8ArrayPrototype.set;

const intrinsicBuffer = Buffer;
const bufferFrom = intrinsicBuffer.from;
const bufferIsBuffer = intrinsicBuffer.isBuffer;
const bufferToString = intrinsicBuffer.prototype.toString;

const intrinsicTextEncoder = TextEncoder;
const textEncoderEncode = intrinsicTextEncoder.prototype.encode;
const intrinsicTextDecoder = TextDecoder;
const textDecoderDecode = intrinsicTextDecoder.prototype.decode;

const createHashIntrinsic = createHash;
const createHmacIntrinsic = createHmac;
const hkdfSyncIntrinsic = hkdfSync;
const randomBytesIntrinsic = randomBytes;
const timingSafeEqualIntrinsic = timingSafeEqual;

export type RegistryWriterErrorCodeV12 =
  | "INVALID_INPUT"
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "INACTIVE_PARENT"
  | "REVISION_CONFLICT"
  | "ID_COLLISION"
  | "IDEMPOTENCY_EXPIRED"
  | "INVALID_CURSOR"
  | "CURSOR_EXPIRED"
  | "CONTENT_DIGEST_COLLISION"
  | "RESOLUTION_REJECTED"
  | "VERSION_EXHAUSTED"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN"
  | "UNAVAILABLE";

const writerErrorMetadata = new intrinsicWeakMap<
  object,
  Readonly<{ readonly code: RegistryWriterErrorCodeV12; readonly message: string }>
>();

export type RegistryAssetCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "CONTENT_CONVERGED_NO_CAUSAL_PROOF"
  | "ROLLED_BACK_CONTENT_DIGEST_COLLISION"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryConfigurationCommitOutcomeV12 =
  | "EXACT_COMMITTED"
  | "ROLLED_BACK_ID_COLLISION"
  | "ROLLED_BACK_REVISION_LOST"
  | "EXACT_ROLLED_BACK"
  | "CORRUPT_STORED_STATE"
  | "COMMIT_OUTCOME_UNKNOWN";

export type RegistryAssetPublishResultV12 =
  | Readonly<{
      readonly kind: "PUBLISHED" | "REPLAYED";
      readonly operationId: string;
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: true;
    }>
  | Readonly<{
      readonly kind: "CONTENT_EXISTS";
      readonly orgId: string;
      readonly agentId: string;
      readonly assetVersionId: string;
      readonly assetKind: "TOOL_MANIFEST" | "SKILL";
      readonly assetDigest: string;
      readonly causal: false;
    }>;

export type RegistryConfigurationPublishResultV12 = Readonly<{
  readonly kind: "PUBLISHED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly agentRowVersion: string;
}>;

export type RegistryPreparedWriteResultV12 = Readonly<{
  readonly operationHandle: string;
  readonly expiresAtMs: string;
}>;

export type RegistrySessionGenesisResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export class RegistryWriterErrorV12 extends Error {
  readonly name = "RegistryWriterErrorV12" as const;
  readonly code: RegistryWriterErrorCodeV12;
  constructor(code: RegistryWriterErrorCodeV12, message: string) {
    super(message);
    this.code = code;
    reflectApply(weakMapSet, writerErrorMetadata, [
      this,
      objectFreeze({ code, message }),
    ]);
  }
}

export type RegistryStoredAssetPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly assetVersionId: string;
  readonly assetKind: "TOOL_MANIFEST" | "SKILL";
  readonly assetDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdByServicePrincipalId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export type RegistryStoredConfigurationPublicationFactV12 = Readonly<{
  readonly orgId: string;
  readonly agentId: string;
  readonly configVersion: bigint;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
  readonly createdByActorId: string;
  readonly createdByActorAssertionId: string;
  readonly createdTraceId: string;
  readonly createdAtMs: bigint;
  readonly expectedAgentRowVersion: bigint;
  readonly agentRowVersion: bigint;
  readonly requestCanonicalBytes: Uint8Array;
}>;

export interface RegistryAuthenticatedRequestContextV12 {
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly providerIssuer: string;
  readonly expiresAtMs: bigint;
}

export interface RegistryAuthenticatedRequestAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedRequestContextV12;
}

export interface RegistryAuthenticatedServiceContextV12 {
  readonly servicePrincipalId: string;
}

export interface RegistryAuthenticatedServiceAcceptorV12 {
  accept(value: unknown): RegistryAuthenticatedServiceContextV12;
}

export interface RegistryVerifiedWriteHandleComparisonV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssueRequestV12 {
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}

export interface RegistryWriteHandleIssuerV12 {
  issue(input: RegistryWriteHandleIssueRequestV12): RegistryPreparedWriteResultV12;
}

export interface RegistryVerifiedWriteHandleAcceptorV12 {
  accept(
    value: unknown,
    requestCanonicalBytes: Uint8Array,
  ): RegistryVerifiedWriteHandleComparisonV12;
}

export interface RegistryActorFactIntegrityPortV12 {
  assertExactActorFact(
    comparison: RegistryVerifiedWriteHandleComparisonV12,
  ): void;
}

export interface RegistryStoredActorFactIntegrityPortV12 {
  assertStoredAssetPublication(fact: RegistryStoredAssetPublicationFactV12): void;
  assertStoredConfigurationPublication(
    fact: RegistryStoredConfigurationPublicationFactV12,
  ): void;
}

export interface RegistryAdminPolicyLocalReopenPortV12 {
  assertAllRegistryAdminPolicyFactsExact(): void;
}

export interface RegistryStoredActorFactAggregateReopenPortV12 {
  assertAllStoredActorFactsExact(): void;
}

export interface RegistrySessionGenesisRequestV12 {
  readonly request: RegistryAuthenticatedRequestContextV12;
  readonly operation: RegistryVerifiedWriteHandleComparisonV12;
  readonly orgId: string;
  readonly agentId: string;
  readonly sessionId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly title: string | null;
  readonly configVersion: bigint;
  readonly configurationDigest: Uint8Array;
  readonly resolvedBundleDigest: Uint8Array;
}

export interface RegistrySessionGenesisRequestIssuerV12 {
  issue(input: RegistrySessionGenesisRequestV12): unknown;
}

export interface RegistrySessionGenesisRequestAcceptorV12 {
  accept(value: unknown): RegistrySessionGenesisRequestV12;
}

export interface RegistrySessionGenesisPortV12 {
  createSessionGenesis(
    requestCapability: unknown,
  ): Promise<RegistrySessionGenesisResultV12>;
}

export type RegistryLivePageInputV12 = Readonly<{
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryLivePageResultV12<T> = Readonly<{
  readonly items: readonly T[];
  readonly nextCursor: string | null;
  readonly pageSize: number;
  readonly consistency: "LIVE";
}>;

export type RegistryReadAdminAgentBootstrapInputV12 = Readonly<{
  readonly agentId: string;
  readonly conversationId: string | null;
}>;

export type RegistryListSelectableAgentsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryListSessionsInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly pageSize: number | null;
  readonly cursor: string | null;
}>;

export type RegistryOpenSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly sessionId: string;
}>;

export type RegistryAdminAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly status: "ACTIVE";
  readonly currentConfigVersion: string | null;
  readonly nextConfigVersion: string;
  readonly rowVersion: string;
}>;

export type RegistryCurrentConfigurationIdentityV12 = Readonly<{
  readonly configVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistryAgentAdminGrantProjectionV12 = Readonly<{
  readonly targetAction: "CONFIG_PUBLISH" | "INTERACTION_POLICY_MANAGE" | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistryInteractionGrantProjectionV12 = Readonly<{
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly status: "ACTIVE" | "REVOKED";
  readonly revision: string;
}>;

export type RegistrySelectedConversationPolicyV12 = Readonly<{
  readonly conversationId: string;
  readonly conversationStatus: "ACTIVE" | "REVOKED";
  readonly conversationRevision: string;
  readonly membershipStatus: "ACTIVE" | "REVOKED" | null;
  readonly membershipRevision: string | null;
  readonly interactionGrants: readonly RegistryInteractionGrantProjectionV12[];
}>;

export type RegistryAdminAgentBootstrapV12 = Readonly<{
  readonly agent: RegistryAdminAgentListItemV12;
  readonly currentConfiguration: RegistryCurrentConfigurationIdentityV12 | null;
  readonly currentAgentAdminGrants: readonly RegistryAgentAdminGrantProjectionV12[];
  readonly selectedConversation: RegistrySelectedConversationPolicyV12 | null;
}>;

export type RegistrySelectableAgentListItemV12 = Readonly<{
  readonly agentId: string;
  readonly displayName: string;
  readonly currentConfigVersion: string;
  readonly configurationDigest: string;
  readonly resolvedBundleDigest: string;
}>;

export type RegistrySessionListItemV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
}>;

export type RegistryOpenSessionResultV12 = Readonly<{
  readonly sessionId: string;
  readonly agentId: string;
  readonly title: string | null;
  readonly status: "ACTIVE";
  readonly createdConfigVersion: string;
  readonly createdConfigurationDigest: string;
  readonly createdResolvedBundleDigest: string;
  readonly createdAtMs: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
}>;

export interface RegistryAdminPolicyReaderV12 {
  listAdminAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryLivePageInputV12,
  ): RegistryLivePageResultV12<RegistryAdminAgentListItemV12>;
  readAdminAgentBootstrap(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryReadAdminAgentBootstrapInputV12,
  ): RegistryAdminAgentBootstrapV12;
  listSelectableAgentsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSelectableAgentsInputV12,
  ): RegistryLivePageResultV12<RegistrySelectableAgentListItemV12>;
  listSessionsPage(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryListSessionsInputV12,
  ): RegistryLivePageResultV12<RegistrySessionListItemV12>;
  openSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    input: RegistryOpenSessionInputV12,
  ): RegistryOpenSessionResultV12;
}

export type RegistryCreateAgentInputV12 = Readonly<{
  readonly displayName: string;
}>;

export type RegistrySetOrgAdminActionGrantInputV12 = Readonly<{
  readonly targetAction:
    | "ADMIN_AGENT_LIST"
    | "ADMIN_AGENT_READ"
    | "AGENT_CREATE"
    | "CONVERSATION_MANAGE"
    | "ORG_ADMIN_GRANT_MANAGE"
    | "AGENT_ADMIN_GRANT_MANAGE";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetAgentAdminActionGrantInputV12 = Readonly<{
  readonly agentId: string;
  readonly targetAction:
    | "CONFIG_PUBLISH"
    | "INTERACTION_POLICY_MANAGE"
    | "ASSET_PUBLISH";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateWebConversationInputV12 = Readonly<Record<never, never>>;

export type RegistrySetWebConversationStatusInputV12 = Readonly<{
  readonly conversationId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string;
}>;

export type RegistrySetConversationAgentMembershipInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistrySetInteractionActionGrantInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly targetAction:
    | "AGENT_SELECT"
    | "SESSION_CREATE"
    | "SESSION_LIST"
    | "SESSION_OPEN"
    | "SESSION_MESSAGE"
    | "SESSION_RESUME"
    | "SESSION_TREE_NAVIGATION";
  readonly subjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly subjectIssuer: string;
  readonly subjectId: string;
  readonly desiredStatus: "ACTIVE" | "REVOKED";
  readonly expectedRevision: string | null;
}>;

export type RegistryCreateSessionInputV12 = Readonly<{
  readonly conversationId: string;
  readonly agentId: string;
  readonly title: string | null;
}>;

export type RegistryAgentCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly agentId: string;
  readonly currentConfigVersion: null;
  readonly nextConfigVersion: "1";
  readonly rowVersion: "1";
}>;

export type RegistryConversationCreateResultV12 = Readonly<{
  readonly kind: "CREATED" | "REPLAYED";
  readonly operationId: string;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly conversationId: string;
  readonly revision: "1";
  readonly status: "ACTIVE";
}>;

export type RegistryPolicyChangeResultV12 =
  | Readonly<{
      readonly kind: "CHANGED" | "REPLAYED";
      readonly operationId: string;
      readonly revision: string;
    }>
  | Readonly<{
      readonly kind: "UNCHANGED";
      readonly currentRevision: string;
    }>;

export interface RegistryAdminPolicyWriterV12 {
  prepareCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateAgent(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateAgentInputV12,
    operationHandle: string,
  ): RegistryAgentCreateResultV12;
  prepareSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetOrgAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetOrgAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetAgentAdminActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetAgentAdminActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateWebConversation(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateWebConversationInputV12,
    operationHandle: string,
  ): RegistryConversationCreateResultV12;
  prepareSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetWebConversationStatus(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetWebConversationStatusInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetConversationAgentMembership(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetConversationAgentMembershipInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
  ): RegistryPreparedWriteResultV12;
  commitSetInteractionActionGrant(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistrySetInteractionActionGrantInputV12,
    operationHandle: string,
  ): RegistryPolicyChangeResultV12;
  prepareCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
  ): RegistryPreparedWriteResultV12;
  commitCreateSession(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryCreateSessionInputV12,
    operationHandle: string,
  ): Promise<RegistrySessionGenesisResultV12>;
}

type RegistryRouteTagV12 =
  | 0x01
  | 0x02
  | 0x03
  | 0x04
  | 0x05
  | 0x06
  | 0x07
  | 0x08
  | 0x09
  | 0x0a
  | 0x0b;

type RegistryCursorTagV12 = 0x01 | 0x02 | 0x03;

const INT64_MAX = 9_223_372_036_854_775_807n;
const MAX_REQUEST_BYTES = 67_108_864;
const MAX_CLAIMS_BYTES = 32_768;
const MAX_CURSOR_CLAIMS_BYTES = 2_266;
const MAX_CURSOR_CLAIMS_BASE64URL = 3_022;
const MAX_CURSOR_TOKEN_CHARACTERS = 3_071;
const textEncoder = new intrinsicTextEncoder();
const fatalTextDecoder = new intrinsicTextDecoder(
  "utf-8",
  { fatal: true, ignoreBOM: true },
);

function requireIntrinsicGetter(
  value: (() => unknown) | undefined,
  name: string,
): () => unknown {
  if (value === undefined) throw new Error(`required ${name} intrinsic is unavailable`);
  return value;
}

const typedArrayPrototype = objectGetPrototypeOf(intrinsicUint8ArrayPrototype) as object;
const typedArrayBufferGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "buffer")?.get,
  "TypedArray buffer getter",
);
const typedArrayByteLengthGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "byteLength")?.get,
  "TypedArray byteLength getter",
);
const typedArrayByteOffsetGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(typedArrayPrototype, "byteOffset")?.get,
  "TypedArray byteOffset getter",
);
const arrayBufferByteLengthGetter = requireIntrinsicGetter(
  objectGetOwnPropertyDescriptor(intrinsicArrayBufferPrototype, "byteLength")?.get,
  "ArrayBuffer byteLength getter",
);
const arrayBufferResizableGetter = objectGetOwnPropertyDescriptor(
  intrinsicArrayBufferPrototype,
  "resizable",
)?.get;

const hashProbe = createHashIntrinsic("sha256");
const hashUpdate = hashProbe.update;
const hashDigest = hashProbe.digest;
reflectApply(hashDigest, hashProbe, []);
const hmacProbe = createHmacIntrinsic("sha256", new intrinsicUint8Array(0));
const hmacUpdate = hmacProbe.update;
const hmacDigest = hmacProbe.digest;
reflectApply(hmacDigest, hmacProbe, []);

function writerError(
  code: RegistryWriterErrorCodeV12,
  message: string,
): never {
  throw new RegistryWriterErrorV12(code, message);
}

function bytesOf(...values: number[]): Uint8Array {
  return reflectApply(uint8ArrayOf, intrinsicUint8Array, values) as Uint8Array;
}

function byteLengthOf(value: Uint8Array): number {
  return reflectApply(typedArrayByteLengthGetter, value, []) as number;
}

function pushValues<T>(target: T[], ...values: T[]): void {
  reflectApply(arrayPush, target, values);
}

function someValue<T>(
  values: readonly T[],
  predicate: (value: T, index: number) => boolean,
): boolean {
  return reflectApply(arraySome, values, [predicate]) as boolean;
}

function setContains<T>(values: ReadonlySet<T>, value: unknown): boolean {
  return reflectApply(setHas, values, [value]) as boolean;
}

function matches(pattern: RegExp, value: string): boolean {
  return reflectApply(regExpTest, pattern, [value]) as boolean;
}

function hasUnicodeScalarText(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const unit = reflectApply(stringCharCodeAt, value, [index]) as number;
    if (unit >= 0xd800 && unit <= 0xdbff) {
      const next = reflectApply(stringCharCodeAt, value, [index + 1]) as number;
      if (!(next >= 0xdc00 && next <= 0xdfff)) return false;
      index += 1;
    } else if (unit >= 0xdc00 && unit <= 0xdfff) {
      return false;
    }
  }
  return true;
}

function utf8(value: string): Uint8Array {
  if (!hasUnicodeScalarText(value)) {
    writerError("INVALID_INPUT", "text contains a non-scalar surrogate");
  }
  return reflectApply(textEncoderEncode, textEncoder, [value]) as Uint8Array;
}

function requireBoundedText(
  value: unknown,
  minimum: number,
  maximum: number,
  allowNul = false,
): string {
  if (
    typeof value !== "string" ||
    value.length > maximum ||
    !hasUnicodeScalarText(value)
  ) {
    writerError("INVALID_INPUT", "text input is not canonical Unicode-scalar text");
  }
  const bytes = reflectApply(textEncoderEncode, textEncoder, [value]) as Uint8Array;
  if (
    byteLengthOf(bytes) < minimum ||
    byteLengthOf(bytes) > maximum ||
    (!allowNul && (reflectApply(stringIncludes, value, ["\0"]) as boolean))
  ) {
    writerError("INVALID_INPUT", "text input is outside its byte domain");
  }
  return value;
}

function requireUint8ArrayView(
  value: unknown,
  minimum: number,
  maximum: number,
  allowNodeBuffer: boolean,
): asserts value is Uint8Array {
  if (typeof value !== "object" || value === null) {
    writerError("INVALID_INPUT", "byte input is not an exact Uint8Array view");
  }
  let byteLength: number;
  let byteOffset: number;
  let buffer: ArrayBuffer;
  let backingByteLength: number;
  let resizable = false;
  try {
    byteLength = reflectApply(typedArrayByteLengthGetter, value, []) as number;
    byteOffset = reflectApply(typedArrayByteOffsetGetter, value, []) as number;
    buffer = reflectApply(typedArrayBufferGetter, value, []) as ArrayBuffer;
    backingByteLength = reflectApply(arrayBufferByteLengthGetter, buffer, []) as number;
    if (arrayBufferResizableGetter !== undefined) {
      resizable = reflectApply(arrayBufferResizableGetter, buffer, []) as boolean;
    }
  } catch {
    writerError("INVALID_INPUT", "byte input is detached, shared, or not a built-in view");
  }
  const exactPrototype = objectGetPrototypeOf(value) === intrinsicUint8ArrayPrototype;
  if (
    (!exactPrototype && (!allowNodeBuffer || !bufferIsBuffer(value))) ||
    objectGetPrototypeOf(buffer) !== intrinsicArrayBufferPrototype ||
    resizable ||
    byteOffset > backingByteLength ||
    byteLength > backingByteLength - byteOffset ||
    byteLength < minimum ||
    byteLength > maximum
  ) {
    writerError("INVALID_INPUT", "byte input has an invalid backing store or length");
  }
}

function exactUint8ArrayView(
  value: unknown,
  minimum: number,
  maximum: number,
): asserts value is Uint8Array {
  requireUint8ArrayView(value, minimum, maximum, false);
}

function exactOrNodeBufferView(
  value: unknown,
  minimum: number,
  maximum: number,
): asserts value is Uint8Array {
  requireUint8ArrayView(value, minimum, maximum, true);
}

function copyExactUint8ArrayUnchecked(value: Uint8Array): Uint8Array {
  try {
    const byteLength = reflectApply(
      typedArrayByteLengthGetter,
      value,
      [],
    ) as number;
    const result = new intrinsicUint8Array(byteLength);
    reflectApply(uint8ArraySet, result, [value]);
    return result;
  } catch {
    writerError("INVALID_INPUT", "byte input detached during capture");
  }
}

function exactUint8ArraySpan(
  value: Uint8Array,
  start: number,
  end?: number,
): Uint8Array {
  let byteLength: number;
  let buffer: ArrayBuffer;
  let byteOffset: number;
  try {
    byteLength = reflectApply(
      typedArrayByteLengthGetter,
      value,
      [],
    ) as number;
    buffer = reflectApply(typedArrayBufferGetter, value, []) as ArrayBuffer;
    byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      value,
      [],
    ) as number;
  } catch {
    writerError("INVALID_INPUT", "byte input detached during span creation");
  }
  const spanEnd = end ?? byteLength;
  if (
      !numberIsInteger(start) ||
      !numberIsInteger(spanEnd) ||
    start < 0 ||
    spanEnd < start ||
    spanEnd > byteLength
  ) {
    writerError("INVALID_INPUT", "byte span is outside the captured view");
  }
  try {
    return new intrinsicUint8Array(buffer, byteOffset + start, spanEnd - start);
  } catch {
    writerError("INVALID_INPUT", "byte input detached during span creation");
  }
}

function ownBytes(value: unknown, minimum: number, maximum: number): Uint8Array {
  exactUint8ArrayView(value, minimum, maximum);
  return copyExactUint8ArrayUnchecked(value);
}

function ownBytesOrNodeBuffer(
  value: unknown,
  minimum: number,
  maximum: number,
): Uint8Array {
  exactOrNodeBufferView(value, minimum, maximum);
  return copyExactUint8ArrayUnchecked(value);
}

function equalBytes(left: Uint8Array, right: Uint8Array): boolean {
  const leftLength = byteLengthOf(left);
  if (leftLength !== byteLengthOf(right)) return false;
  let difference = 0;
  for (let index = 0; index < leftLength; index += 1) {
    difference |= left[index]! ^ right[index]!;
  }
  return difference === 0;
}

function u32(value: number): Uint8Array {
  if (!numberIsInteger(value) || value < 0 || value > 0xffff_ffff) {
    writerError("INVALID_INPUT", "u32 value is outside range");
  }
  const result = new intrinsicUint8Array(4);
  const buffer = reflectApply(typedArrayBufferGetter, result, []) as ArrayBuffer;
  const view = new intrinsicDataView(buffer);
  reflectApply(dataViewSetUint32, view, [0, value, false]);
  return result;
}

function u64(value: bigint): Uint8Array {
  if (value < 0n || value > INT64_MAX) {
    writerError("INVALID_INPUT", "u64 value is outside signed-64 authority range");
  }
  const result = new intrinsicUint8Array(8);
  const buffer = reflectApply(typedArrayBufferGetter, result, []) as ArrayBuffer;
  const view = new intrinsicDataView(buffer);
  reflectApply(dataViewSetBigUint64, view, [0, value, false]);
  return result;
}

function concatBytes(parts: readonly Uint8Array[]): Uint8Array {
  let length = 0;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]!;
    const partLength = byteLengthOf(part);
    if (length > MAX_REQUEST_BYTES + MAX_CLAIMS_BYTES + 65_536 - partLength) {
      writerError("INVALID_INPUT", "framed byte sequence is too large");
    }
    length += partLength;
  }
  const result = new intrinsicUint8Array(length);
  let offset = 0;
  for (let index = 0; index < parts.length; index += 1) {
    const part = parts[index]!;
    reflectApply(uint8ArraySet, result, [part, offset]);
    offset += byteLengthOf(part);
  }
  return result;
}

function frameText(value: string): Uint8Array {
  const bytes = utf8(value);
  return concatBytes([u32(byteLengthOf(bytes)), bytes]);
}

function frameBytes(value: Uint8Array): Uint8Array {
  return concatBytes([u32(byteLengthOf(value)), value]);
}

function optionalText(value: string | null): Uint8Array {
  return value === null
    ? bytesOf(0)
    : concatBytes([bytesOf(1), frameText(value)]);
}

function optionalU64(value: bigint | null): Uint8Array {
  return value === null
    ? bytesOf(0)
    : concatBytes([bytesOf(1), u64(value)]);
}

function domain(value: string): Uint8Array {
  return concatBytes([utf8(value), bytesOf(0)]);
}

function exactDataRecord(
  entries: readonly (readonly [string, unknown])[],
): Readonly<Record<string, unknown>> {
  const result = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < entries.length; index += 1) {
    const entry = entries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, {
      value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return objectFreeze(result);
}

function captureExactDataRecord(
  value: unknown,
  keys: readonly string[],
): Readonly<Record<string, unknown>> {
  if (
    typeof value !== "object" ||
    value === null ||
    objectGetPrototypeOf(value) !== null
  ) {
    writerError("INVALID_INPUT", "input must be a null-prototype data record");
  }
  if (!objectIsFrozen(value)) {
    writerError("INVALID_INPUT", "input data record must be frozen");
  }
  const descriptors = objectGetOwnPropertyDescriptors(value);
  const ownKeys = reflectOwnKeys(descriptors);
  if (
    ownKeys.length !== keys.length ||
    someValue(
      ownKeys,
      (key, index) => typeof key !== "string" || key !== keys[index],
    )
  ) {
    writerError("INVALID_INPUT", "input property order or set is invalid");
  }
  const captured = objectCreate(null) as Record<string, unknown>;
  for (let index = 0; index < keys.length; index += 1) {
    const key = keys[index]!;
    const descriptor = descriptors[key];
    if (
      descriptor === undefined ||
      !("value" in descriptor) ||
      descriptor.enumerable !== true ||
      descriptor.configurable !== false ||
      descriptor.writable !== false
    ) {
      writerError("INVALID_INPUT", "input property descriptor is invalid");
    }
    objectDefineProperty(captured, key, {
      value: descriptor.value,
      enumerable: true,
      configurable: false,
      writable: false,
    });
  }
  return objectFreeze(captured);
}

function requireCanonicalPositiveDecimal(value: unknown): bigint {
  if (
    typeof value !== "string" ||
    value.length < 1 ||
    value.length > 19 ||
    !matches(/^[1-9][0-9]*$/, value)
  ) {
    writerError("INVALID_INPUT", "positive decimal input is not canonical");
  }
  const parsed = bigintFrom(value);
  if (parsed > INT64_MAX) writerError("INVALID_INPUT", "positive decimal exceeds int64");
  return parsed;
}

function requireOptionalCanonicalPositiveDecimal(value: unknown): bigint | null {
  return value === null ? null : requireCanonicalPositiveDecimal(value);
}

function requireInt64(
  value: unknown,
  minimum: bigint,
  description: string,
): bigint {
  if (typeof value !== "bigint" || value < minimum || value > INT64_MAX) {
    writerError("INVALID_INPUT", `${description} is outside the signed-64 range`);
  }
  return value;
}

function requireNullableBoundedText(
  value: unknown,
  minimum: number,
  maximum: number,
): string | null {
  return value === null ? null : requireBoundedText(value, minimum, maximum);
}

function requireNullablePlatformId(
  value: unknown,
  prefix: "agt_" | "cnv_" | "ins_" | "ses_",
): string | null {
  return value === null ? null : requirePlatformId(value, prefix);
}

function requirePlatformId(
  value: unknown,
  prefix:
    | "act_"
    | "agt_"
    | "asn_"
    | "aud_"
    | "cnv_"
    | "ins_"
    | "rwo_"
    | "ses_"
    | "skv_"
    | "tmv_"
    | "trc_"
    | "was_",
): string {
  if (
    typeof value !== "string" ||
    value.length !== 26 ||
    !(reflectApply(stringStartsWith, value, [prefix]) as boolean) ||
    !matches(
      /^[A-Za-z0-9_-]{22}$/,
      reflectApply(stringSlice, value, [4]) as string,
    )
  ) {
    writerError("INVALID_INPUT", "platform id is not canonical");
  }
  return value;
}

function requireDigestHex(value: unknown): string {
  if (
    typeof value !== "string" ||
    !matches(/^[0-9a-f]{64}$/, value)
  ) {
    writerError("INVALID_INPUT", "digest text is not canonical lowercase SHA-256");
  }
  return value;
}

function decodeDigestHex(value: string): Uint8Array {
  requireDigestHex(value);
  return new intrinsicUint8Array(
    reflectApply(bufferFrom, intrinsicBuffer, [value, "hex"]) as Uint8Array,
  );
}

function sha256(value: Uint8Array): Uint8Array {
  const hash = createHashIntrinsic("sha256");
  reflectApply(hashUpdate, hash, [value]);
  return new intrinsicUint8Array(
    reflectApply(hashDigest, hash, []) as Uint8Array,
  );
}

function base64url(value: Uint8Array): string {
  const encoded = reflectApply(
    bufferFrom,
    intrinsicBuffer,
    [value],
  ) as Uint8Array;
  return reflectApply(bufferToString, encoded, ["base64url"]) as string;
}

function isAscii(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    if ((reflectApply(stringCharCodeAt, value, [index]) as number) > 0x7f) {
      return false;
    }
  }
  return true;
}

function decodeCanonicalBase64url(
  value: string,
  minimumBytes: number,
  maximumBytes: number,
): Uint8Array {
  if (!matches(/^[A-Za-z0-9_-]+$/, value) || value.length % 4 === 1) {
    writerError("INVALID_INPUT", "base64url segment grammar is invalid");
  }
  const decoded = new intrinsicUint8Array(
    reflectApply(bufferFrom, intrinsicBuffer, [value, "base64url"]) as Uint8Array,
  );
  const decodedLength = byteLengthOf(decoded);
  if (
    decodedLength < minimumBytes ||
    decodedLength > maximumBytes ||
    base64url(decoded) !== value
  ) {
    writerError("INVALID_INPUT", "base64url segment is not canonical or bounded");
  }
  return decoded;
}

export function encodeRegistryRandomIdV12(
  kind:
    | "WRITE_OPERATION"
    | "ACTOR_ASSERTION"
    | "ACTOR_AUDIT_EVENT"
    | "TRACE"
    | "AGENT"
    | "CONVERSATION"
    | "SESSION"
    | "TOOL_MANIFEST_VERSION"
    | "SKILL_VERSION",
  raw16: Uint8Array,
): string {
  let prefix: string;
  switch (kind as unknown) {
    case "WRITE_OPERATION": prefix = "rwo_"; break;
    case "ACTOR_ASSERTION": prefix = "asn_"; break;
    case "ACTOR_AUDIT_EVENT": prefix = "aud_"; break;
    case "TRACE": prefix = "trc_"; break;
    case "AGENT": prefix = "agt_"; break;
    case "CONVERSATION": prefix = "cnv_"; break;
    case "SESSION": prefix = "ses_"; break;
    case "TOOL_MANIFEST_VERSION": prefix = "tmv_"; break;
    case "SKILL_VERSION": prefix = "skv_"; break;
    default:
      writerError("INVALID_INPUT", "random-id kind is outside the closed set");
  }
  const bytes = ownBytesOrNodeBuffer(raw16, 16, 16);
  const result = prefix + base64url(bytes);
  if (result.length !== 26) writerError("INVALID_INPUT", "random-id encoding failed");
  return result;
}

class ByteReader {
  readonly bytes: Uint8Array;
  offset = 0;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
  }

  readByte(): number {
    if (this.offset >= byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated bytes");
    }
    return this.bytes[this.offset++]!;
  }

  readU32(): number {
    if (this.offset + 4 > byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated u32");
    }
    const buffer = reflectApply(
      typedArrayBufferGetter,
      this.bytes,
      [],
    ) as ArrayBuffer;
    const byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      this.bytes,
      [],
    ) as number;
    const view = new intrinsicDataView(
      buffer,
      byteOffset + this.offset,
      4,
    );
    const value = reflectApply(dataViewGetUint32, view, [0, false]) as number;
    this.offset += 4;
    return value;
  }

  readU64(): bigint {
    if (this.offset + 8 > byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "truncated u64");
    }
    const buffer = reflectApply(
      typedArrayBufferGetter,
      this.bytes,
      [],
    ) as ArrayBuffer;
    const byteOffset = reflectApply(
      typedArrayByteOffsetGetter,
      this.bytes,
      [],
    ) as number;
    const view = new intrinsicDataView(
      buffer,
      byteOffset + this.offset,
      8,
    );
    const value = reflectApply(dataViewGetBigUint64, view, [0, false]) as bigint;
    this.offset += 8;
    if (value > INT64_MAX) writerError("INVALID_INPUT", "u64 exceeds int64");
    return value;
  }

  readPositiveU64(): bigint {
    const value = this.readU64();
    if (value === 0n) writerError("INVALID_INPUT", "revision/version u64 must be positive");
    return value;
  }

  readView(length: number): Uint8Array {
    if (
      !numberIsInteger(length) ||
      length < 0 ||
      this.offset + length > byteLengthOf(this.bytes)
    ) {
      writerError("INVALID_INPUT", "truncated framed bytes");
    }
    const result = exactUint8ArraySpan(
      this.bytes,
      this.offset,
      this.offset + length,
    );
    this.offset += length;
    return result;
  }

  readFrame(maximum = MAX_REQUEST_BYTES): Uint8Array {
    const length = this.readU32();
    if (length > maximum) writerError("INVALID_INPUT", "framed bytes exceed route cap");
    return this.readView(length);
  }

  readText(maximum = 1_024, minimum = 0): string {
    const bytes = this.readFrame(maximum);
    if (byteLengthOf(bytes) < minimum) {
      writerError("INVALID_INPUT", "framed text is too short");
    }
    let value: string;
    try {
      value = reflectApply(
        textDecoderDecode,
        fatalTextDecoder,
        [bytes],
      ) as string;
    } catch {
      writerError("INVALID_INPUT", "framed text is not UTF-8");
    }
    if (
      !hasUnicodeScalarText(value) ||
      (reflectApply(stringIncludes, value, ["\0"]) as boolean) ||
      !equalBytes(utf8(value), bytes)
    ) {
      writerError("INVALID_INPUT", "framed text is not canonical");
    }
    return value;
  }

  readOptionalText(maximum = 1_024, minimum = 0): string | null {
    const tag = this.readByte();
    if (tag === 0) return null;
    if (tag !== 1) writerError("INVALID_INPUT", "optional text tag is invalid");
    return this.readText(maximum, minimum);
  }

  readOptionalU64(): bigint | null {
    const tag = this.readByte();
    if (tag === 0) return null;
    if (tag !== 1) writerError("INVALID_INPUT", "optional u64 tag is invalid");
    return this.readU64();
  }

  readOptionalPositiveU64(): bigint | null {
    const value = this.readOptionalU64();
    if (value === 0n) writerError("INVALID_INPUT", "optional revision u64 must be positive");
    return value;
  }

  requireEnd(): void {
    if (this.offset !== byteLengthOf(this.bytes)) {
      writerError("INVALID_INPUT", "canonical bytes contain an unknown tail");
    }
  }
}

type ParsedRouteTargetV12 = Readonly<{
  readonly tag: RegistryRouteTagV12;
  readonly values: readonly unknown[];
}>;

type ParsedRequestV12 = Readonly<{
  readonly tag: RegistryRouteTagV12;
  readonly values: readonly unknown[];
  readonly encoded: Uint8Array;
}>;

type ParsedFactIdentityV12 = Readonly<{
  readonly servicePrincipalId: string;
  readonly requestApplicationId: string;
  readonly requestInstallationId: string;
  readonly authorizingAction: RegistryActorFactActionV12;
  readonly matchedSubjectKind: "ACTOR" | "GROUP" | "ROLE";
  readonly matchedSubjectIssuer: string;
  readonly matchedSubjectId: string;
  readonly authorizationRevision: bigint;
  readonly conversationRevision: bigint | null;
  readonly conversationAgentRevision: bigint | null;
  readonly interactionGrantRevision: bigint | null;
  readonly expectedTargetRevision: bigint | null;
  readonly expectedAgentRowVersion: bigint | null;
  readonly routeTarget: ParsedRouteTargetV12;
}>;

type ParsedClaimsV12 = Readonly<{
  readonly routeTag: RegistryRouteTagV12;
  readonly action: RegistryActorFactActionV12;
  readonly operationId: string;
  readonly assertionId: string;
  readonly auditEventId: string;
  readonly factKind: RegistryActorFactKindV12;
  readonly orgId: string;
  readonly actorId: string;
  readonly authSessionId: string;
  readonly applicationId: string | null;
  readonly installationId: string | null;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly sessionId: string | null;
  readonly factIdentityCanonicalBytes: Uint8Array;
  readonly requestDigest: Uint8Array;
  readonly traceId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}>;

const actorFactActions = new Set<RegistryActorFactActionV12>([
  "AGENT_CREATE",
  "ORG_ADMIN_GRANT_MANAGE",
  "AGENT_ADMIN_GRANT_MANAGE",
  "CONFIG_PUBLISH",
  "ASSET_PUBLISH",
  "CONVERSATION_MANAGE",
  "INTERACTION_POLICY_MANAGE",
  "SESSION_CREATE",
]);

const actorFactKinds = new Set<RegistryActorFactKindV12>([
  "AGENT",
  "ORG_GRANT_REVISION",
  "AGENT_GRANT_REVISION",
  "CONFIGURATION",
  "ASSET",
  "CONVERSATION_REVISION",
  "CONVERSATION_AGENT_REVISION",
  "INTERACTION_GRANT_REVISION",
  "SESSION_BINDING",
]);

const orgAdminGrantTargetActions = new Set([
  "ADMIN_AGENT_LIST",
  "ADMIN_AGENT_READ",
  "AGENT_CREATE",
  "CONVERSATION_MANAGE",
  "ORG_ADMIN_GRANT_MANAGE",
  "AGENT_ADMIN_GRANT_MANAGE",
]);

const agentAdminGrantTargetActions = new Set([
  "CONFIG_PUBLISH",
  "INTERACTION_POLICY_MANAGE",
  "ASSET_PUBLISH",
]);

const interactionGrantTargetActions = new Set([
  "AGENT_SELECT",
  "SESSION_CREATE",
  "SESSION_LIST",
  "SESSION_OPEN",
  "SESSION_MESSAGE",
  "SESSION_RESUME",
  "SESSION_TREE_NAVIGATION",
]);

function requireClosedText(
  value: unknown,
  allowed: ReadonlySet<string>,
  description: string,
): string {
  if (typeof value !== "string" || !setContains(allowed, value)) {
    writerError("INVALID_INPUT", `${description} is outside the closed set`);
  }
  return value;
}

function requireDesiredStatus(value: unknown): "ACTIVE" | "REVOKED" {
  if (value !== "ACTIVE" && value !== "REVOKED") {
    writerError("INVALID_INPUT", "desired status is outside the closed set");
  }
  return value;
}

function requireSubject(
  kind: unknown,
  issuer: unknown,
  id: unknown,
): void {
  if (kind !== "ACTOR" && kind !== "GROUP" && kind !== "ROLE") {
    writerError("INVALID_INPUT", "subject kind is outside the closed set");
  }
  if (kind === "ACTOR") {
    if (issuer !== "") writerError("INVALID_INPUT", "ACTOR subject issuer must be empty");
    requirePlatformId(id, "act_");
    return;
  }
  requireBoundedText(issuer, 1, 1_024);
  requireBoundedText(id, 1, 1_024);
}

function validateRouteTarget(target: ParsedRouteTargetV12): void {
  const values = target.values;
  switch (target.tag) {
    case 0x02:
      requireClosedText(values[0], orgAdminGrantTargetActions, "organization-admin target action");
      requireSubject(values[1], values[2], values[3]);
      requireDesiredStatus(values[4]);
      break;
    case 0x03:
      requireClosedText(values[1], agentAdminGrantTargetActions, "Agent-admin target action");
      requireSubject(values[2], values[3], values[4]);
      requireDesiredStatus(values[5]);
      break;
    case 0x05:
      if (values[2] !== "TOOL_MANIFEST") {
        writerError("INVALID_INPUT", "Tool route target kind is invalid");
      }
      break;
    case 0x06:
      if (values[2] !== "SKILL") {
        writerError("INVALID_INPUT", "Skill route target kind is invalid");
      }
      break;
    case 0x08:
      requireDesiredStatus(values[1]);
      break;
    case 0x09:
      requireDesiredStatus(values[2]);
      break;
    case 0x0a:
      requireClosedText(values[2], interactionGrantTargetActions, "interaction target action");
      requireSubject(values[3], values[4], values[5]);
      requireDesiredStatus(values[6]);
      break;
    default:
      break;
  }
}

function parseRouteTarget(bytes: Uint8Array): ParsedRouteTargetV12 {
  const reader = new ByteReader(bytes);
  const tag = reader.readByte() as RegistryRouteTagV12;
  const values: unknown[] = [];
  switch (tag) {
    case 0x01:
      pushValues(values, requirePlatformId(reader.readText(26, 26), "agt_"));
      break;
    case 0x02:
      pushValues(
        values,
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x03:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x04:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readPositiveU64(),
        reader.readPositiveU64(),
        ownBytes(reader.readFrame(32), 32, 32),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    case 0x05:
    case 0x06:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "agt_"),
        requirePlatformId(
          reader.readText(26, 26),
          tag === 0x05 ? "tmv_" : "skv_",
        ),
        reader.readText(16, 1),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    case 0x07:
      pushValues(values, requirePlatformId(reader.readText(26, 26), "cnv_"));
      break;
    case 0x08:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        reader.readText(8, 1),
        reader.readPositiveU64(),
      );
      break;
    case 0x09:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x0a:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        reader.readText(1_024, 1),
        reader.readText(16, 1),
        reader.readText(1_024),
        reader.readText(1_024, 1),
        reader.readText(8, 1),
        reader.readOptionalPositiveU64(),
      );
      break;
    case 0x0b:
      pushValues(
        values,
        requirePlatformId(reader.readText(26, 26), "cnv_"),
        requirePlatformId(reader.readText(26, 26), "agt_"),
        requirePlatformId(reader.readText(26, 26), "ses_"),
        reader.readOptionalText(512, 1),
        reader.readPositiveU64(),
        ownBytes(reader.readFrame(32), 32, 32),
        ownBytes(reader.readFrame(32), 32, 32),
      );
      break;
    default:
      writerError("INVALID_INPUT", "route target tag is outside the closed set");
  }
  reader.requireEnd();
  const target = objectFreeze({ tag, values: objectFreeze(values) });
  validateRouteTarget(target);
  return target;
}

function parseFactIdentity(bytes: Uint8Array): ParsedFactIdentityV12 {
  const prefix = domain("agent-platform/registry-fact-identity/v1");
  const prefixLength = byteLengthOf(prefix);
  if (
    byteLengthOf(bytes) < prefixLength ||
    !equalBytes(exactUint8ArraySpan(bytes, 0, prefixLength), prefix)
  ) {
    writerError("INVALID_INPUT", "fact identity domain is invalid");
  }
  const reader = new ByteReader(exactUint8ArraySpan(bytes, prefixLength));
  const servicePrincipalId = reader.readText(1_024, 1);
  const requestApplicationId = reader.readText(1_024, 1);
  const requestInstallationId = requirePlatformId(reader.readText(26, 26), "ins_");
  const authorizingAction = reader.readText(1_024, 1) as RegistryActorFactActionV12;
  if (!setContains(actorFactActions, authorizingAction)) {
    writerError("INVALID_INPUT", "fact identity action is invalid");
  }
  const matchedSubjectKind = reader.readText(16, 1) as "ACTOR" | "GROUP" | "ROLE";
  if (
    matchedSubjectKind !== "ACTOR" &&
    matchedSubjectKind !== "GROUP" &&
    matchedSubjectKind !== "ROLE"
  ) {
    writerError("INVALID_INPUT", "fact identity subject kind is invalid");
  }
  const matchedSubjectIssuer = reader.readText(1_024);
  const matchedSubjectId = reader.readText(1_024, 1);
  requireSubject(matchedSubjectKind, matchedSubjectIssuer, matchedSubjectId);
  const authorizationRevision = reader.readPositiveU64();
  const conversationRevision = reader.readOptionalPositiveU64();
  const conversationAgentRevision = reader.readOptionalPositiveU64();
  const interactionGrantRevision = reader.readOptionalPositiveU64();
  const expectedTargetRevision = reader.readOptionalPositiveU64();
  const expectedAgentRowVersion = reader.readOptionalPositiveU64();
  const routeTarget = parseRouteTarget(reader.readFrame(MAX_CLAIMS_BYTES));
  reader.requireEnd();
  return objectFreeze({
    servicePrincipalId,
    requestApplicationId,
    requestInstallationId,
    authorizingAction,
    matchedSubjectKind,
    matchedSubjectIssuer,
    matchedSubjectId,
    authorizationRevision,
    conversationRevision,
    conversationAgentRevision,
    interactionGrantRevision,
    expectedTargetRevision,
    expectedAgentRowVersion,
    routeTarget,
  });
}

function encodeFactIdentity(input: ParsedFactIdentityV12): Uint8Array {
  const target = encodeRouteTarget(input.routeTarget);
  return concatBytes([
    domain("agent-platform/registry-fact-identity/v1"),
    frameText(input.servicePrincipalId),
    frameText(input.requestApplicationId),
    frameText(input.requestInstallationId),
    frameText(input.authorizingAction),
    frameText(input.matchedSubjectKind),
    frameText(input.matchedSubjectIssuer),
    frameText(input.matchedSubjectId),
    u64(input.authorizationRevision),
    optionalU64(input.conversationRevision),
    optionalU64(input.conversationAgentRevision),
    optionalU64(input.interactionGrantRevision),
    optionalU64(input.expectedTargetRevision),
    optionalU64(input.expectedAgentRowVersion),
    frameBytes(target),
  ]);
}

function encodeRouteTarget(target: ParsedRouteTargetV12): Uint8Array {
  const value = target.values;
  const parts: Uint8Array[] = [bytesOf(target.tag)];
  const text = (index: number): Uint8Array => frameText(value[index] as string);
  const integer = (index: number): Uint8Array => u64(value[index] as bigint);
  const optionalInteger = (index: number): Uint8Array => optionalU64(value[index] as bigint | null);
  const bytes = (index: number): Uint8Array => frameBytes(value[index] as Uint8Array);
  switch (target.tag) {
    case 0x01: pushValues(parts, text(0)); break;
    case 0x02: pushValues(parts, text(0), text(1), text(2), text(3), text(4), optionalInteger(5)); break;
    case 0x03: pushValues(parts, text(0), text(1), text(2), text(3), text(4), text(5), optionalInteger(6)); break;
    case 0x04: pushValues(parts, text(0), integer(1), integer(2), bytes(3), bytes(4)); break;
    case 0x05:
    case 0x06: pushValues(parts, text(0), text(1), text(2), bytes(3)); break;
    case 0x07: pushValues(parts, text(0)); break;
    case 0x08: pushValues(parts, text(0), text(1), integer(2)); break;
    case 0x09: pushValues(parts, text(0), text(1), text(2), optionalInteger(3)); break;
    case 0x0a: pushValues(parts, text(0), text(1), text(2), text(3), text(4), text(5), text(6), optionalInteger(7)); break;
    case 0x0b:
      pushValues(
        parts,
        text(0),
        text(1),
        text(2),
        value[3] === null
          ? bytesOf(0)
          : concatBytes([bytesOf(1), frameText(value[3] as string)]),
        integer(4),
        bytes(5),
        bytes(6),
      );
      break;
  }
  return concatBytes(parts);
}

function parseClaims(bytes: Uint8Array): ParsedClaimsV12 {
  const reader = new ByteReader(bytes);
  if (reader.readByte() !== 1) writerError("INVALID_INPUT", "claims version is invalid");
  const routeTag = reader.readByte() as RegistryRouteTagV12;
  if (routeTag < 0x01 || routeTag > 0x0b) writerError("INVALID_INPUT", "claims route tag is invalid");
  const action = reader.readText(1_024, 1) as RegistryActorFactActionV12;
  if (!setContains(actorFactActions, action)) {
    writerError("INVALID_INPUT", "claims action is invalid");
  }
  const operationId = requirePlatformId(reader.readText(26, 26), "rwo_");
  const assertionId = requirePlatformId(reader.readText(26, 26), "asn_");
  const auditEventId = requirePlatformId(reader.readText(26, 26), "aud_");
  const factKind = reader.readText(64, 1) as RegistryActorFactKindV12;
  if (!setContains(actorFactKinds, factKind)) {
    writerError("INVALID_INPUT", "claims fact kind is invalid");
  }
  const orgId = reader.readText(1_024, 1);
  const actorId = requirePlatformId(reader.readText(26, 26), "act_");
  const authSessionId = requirePlatformId(reader.readText(26, 26), "was_");
  const applicationId = reader.readOptionalText(1_024, 1);
  const installationId = reader.readOptionalText(26, 26);
  const conversationId = reader.readOptionalText(26, 26);
  const agentId = reader.readOptionalText(26, 26);
  const sessionId = reader.readOptionalText(26, 26);
  if (conversationId !== null) requirePlatformId(conversationId, "cnv_");
  if (installationId !== null) requirePlatformId(installationId, "ins_");
  if (agentId !== null) requirePlatformId(agentId, "agt_");
  if (sessionId !== null) requirePlatformId(sessionId, "ses_");
  const factIdentityCanonicalBytes = ownBytes(reader.readFrame(MAX_CLAIMS_BYTES), 1, MAX_CLAIMS_BYTES);
  const requestDigest = ownBytes(reader.readFrame(32), 32, 32);
  const traceId = requirePlatformId(reader.readText(26, 26), "trc_");
  const issuedAtMs = reader.readU64();
  const expiresAtMs = reader.readU64();
  reader.requireEnd();
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 300_000n) {
    writerError("INVALID_INPUT", "claims expiry interval is invalid");
  }
  return objectFreeze({
    routeTag,
    action,
    operationId,
    assertionId,
    auditEventId,
    factKind,
    orgId,
    actorId,
    authSessionId,
    applicationId,
    installationId,
    conversationId,
    agentId,
    sessionId,
    factIdentityCanonicalBytes,
    requestDigest,
    traceId,
    issuedAtMs,
    expiresAtMs,
  });
}

function encodeClaims(input: ParsedClaimsV12): Uint8Array {
  return concatBytes([
    bytesOf(1, input.routeTag),
    frameText(input.action),
    frameText(input.operationId),
    frameText(input.assertionId),
    frameText(input.auditEventId),
    frameText(input.factKind),
    frameText(input.orgId),
    frameText(input.actorId),
    frameText(input.authSessionId),
    optionalText(input.applicationId),
    optionalText(input.installationId),
    optionalText(input.conversationId),
    optionalText(input.agentId),
    optionalText(input.sessionId),
    frameBytes(input.factIdentityCanonicalBytes),
    frameBytes(input.requestDigest),
    frameText(input.traceId),
    u64(input.issuedAtMs),
    u64(input.expiresAtMs),
  ]);
}

function encodeCreateAgentRequest(
  input: RegistryCreateAgentInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/create-agent/v1"),
    frameText(requireBoundedText(input.displayName, 1, 256)),
  ]);
}

function encodeSetOrgAdminGrantRequest(
  input: RegistrySetOrgAdminActionGrantInputV12,
): Uint8Array {
  const targetAction = requireClosedText(
    input.targetAction,
    orgAdminGrantTargetActions,
    "organization-admin target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  const expectedRevision = requireOptionalCanonicalPositiveDecimal(input.expectedRevision);
  return concatBytes([
    domain("agent-platform/registry-request/set-org-admin-grant/v1"),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(expectedRevision),
  ]);
}

function encodeSetAgentAdminGrantRequest(
  input: RegistrySetAgentAdminActionGrantInputV12,
): Uint8Array {
  const agentId = requirePlatformId(input.agentId, "agt_");
  const targetAction = requireClosedText(
    input.targetAction,
    agentAdminGrantTargetActions,
    "Agent-admin target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  const expectedRevision = requireOptionalCanonicalPositiveDecimal(input.expectedRevision);
  return concatBytes([
    domain("agent-platform/registry-request/set-agent-admin-grant/v1"),
    frameText(agentId),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(expectedRevision),
  ]);
}

function encodeCreateConversationRequest(): Uint8Array {
  return domain("agent-platform/registry-request/create-conversation/v1");
}

function encodeSetConversationStatusRequest(
  input: RegistrySetWebConversationStatusInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/set-conversation-status/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requireDesiredStatus(input.desiredStatus)),
    u64(requireCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeSetConversationAgentRequest(
  input: RegistrySetConversationAgentMembershipInputV12,
): Uint8Array {
  return concatBytes([
    domain("agent-platform/registry-request/set-conversation-agent/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(requireOptionalCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeSetInteractionGrantRequest(
  input: RegistrySetInteractionActionGrantInputV12,
): Uint8Array {
  const targetAction = requireClosedText(
    input.targetAction,
    interactionGrantTargetActions,
    "interaction target action",
  );
  requireSubject(input.subjectKind, input.subjectIssuer, input.subjectId);
  return concatBytes([
    domain("agent-platform/registry-request/set-interaction-grant/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    frameText(targetAction),
    frameText(input.subjectKind),
    frameText(input.subjectIssuer),
    frameText(input.subjectId),
    frameText(requireDesiredStatus(input.desiredStatus)),
    optionalU64(requireOptionalCanonicalPositiveDecimal(input.expectedRevision)),
  ]);
}

function encodeCreateSessionRequest(
  input: RegistryCreateSessionInputV12,
): Uint8Array {
  const title = input.title === null
    ? null
    : requireBoundedText(input.title, 1, 512);
  return concatBytes([
    domain("agent-platform/registry-request/create-session/v1"),
    frameText(requirePlatformId(input.conversationId, "cnv_")),
    frameText(requirePlatformId(input.agentId, "agt_")),
    optionalText(title),
  ]);
}

const requestDomains = objectFreeze([
  "agent-platform/registry-request/create-agent/v1",
  "agent-platform/registry-request/set-org-admin-grant/v1",
  "agent-platform/registry-request/set-agent-admin-grant/v1",
  "agent-platform/registry-request/publish-configuration/v1",
  "agent-platform/registry-request/publish-tool-manifest/v2",
  "agent-platform/registry-request/publish-skill-version/v2",
  "agent-platform/registry-request/create-conversation/v1",
  "agent-platform/registry-request/set-conversation-status/v1",
  "agent-platform/registry-request/set-conversation-agent/v1",
  "agent-platform/registry-request/set-interaction-grant/v1",
  "agent-platform/registry-request/create-session/v1",
] as const);

function routeTagFromRequest(bytes: Uint8Array): RegistryRouteTagV12 {
  for (let index = 0; index < requestDomains.length; index += 1) {
    const prefix = domain(requestDomains[index]!);
    const prefixLength = byteLengthOf(prefix);
    if (
      byteLengthOf(bytes) >= prefixLength &&
      equalBytes(exactUint8ArraySpan(bytes, 0, prefixLength), prefix)
    ) {
      return (index + 1) as RegistryRouteTagV12;
    }
  }
  writerError("INVALID_INPUT", "request domain is outside the closed route set");
}

function preflightRequestCaps(
  bytes: Uint8Array,
  expectedTag: RegistryRouteTagV12,
): void {
  const tag = routeTagFromRequest(bytes);
  if (tag !== expectedTag) {
    writerError("INVALID_INPUT", "issue request does not belong to this route issuer");
  }
  const prefix = domain(requestDomains[tag - 1]!);
  const reader = new ByteReader(exactUint8ArraySpan(bytes, byteLengthOf(prefix)));
  const textFrame = (maximum: number, minimum = 0): void => {
    const value = reader.readFrame(maximum);
    if (byteLengthOf(value) < minimum) {
      writerError("INVALID_INPUT", "framed text is too short");
    }
  };
  switch (tag) {
    case 0x01: textFrame(256, 1); break;
    case 0x02:
      textFrame(1_024, 1); textFrame(16, 1); textFrame(1_024); textFrame(1_024, 1);
      textFrame(8, 1); reader.readOptionalPositiveU64();
      break;
    case 0x03:
      textFrame(26, 26); textFrame(1_024, 1); textFrame(16, 1); textFrame(1_024);
      textFrame(1_024, 1); textFrame(8, 1); reader.readOptionalPositiveU64();
      break;
    case 0x04:
      textFrame(26, 26); reader.readPositiveU64(); reader.readFrame(1_048_576);
      break;
    case 0x05:
      textFrame(26, 26); reader.readFrame(1_048_612);
      break;
    case 0x06:
      textFrame(26, 26); reader.readFrame(17_842_212);
      break;
    case 0x07:
      break;
    case 0x08:
      textFrame(26, 26); textFrame(8, 1); reader.readPositiveU64();
      break;
    case 0x09:
      textFrame(26, 26); textFrame(26, 26); textFrame(8, 1);
      reader.readOptionalPositiveU64();
      break;
    case 0x0a:
      textFrame(26, 26); textFrame(26, 26); textFrame(1_024, 1); textFrame(16, 1);
      textFrame(1_024); textFrame(1_024, 1); textFrame(8, 1);
      reader.readOptionalPositiveU64();
      break;
    case 0x0b: {
      textFrame(26, 26); textFrame(26, 26);
      const optionalTitleTag = reader.readByte();
      if (optionalTitleTag === 1) textFrame(512, 1);
      else if (optionalTitleTag !== 0) {
        writerError("INVALID_INPUT", "optional text tag is invalid");
      }
      break;
    }
  }
  reader.requireEnd();
}

function parseAndReencodeRequest(bytes: Uint8Array): ParsedRequestV12 {
  const tag = routeTagFromRequest(bytes);
  const prefix = domain(requestDomains[tag - 1]!);
  const prefixLength = byteLengthOf(prefix);
  const reader = new ByteReader(exactUint8ArraySpan(bytes, prefixLength));
  let canonicalOffset = 0;
  const requireCanonicalPart = (part: Uint8Array): void => {
    const partLength = byteLengthOf(part);
    if (
      partLength > byteLengthOf(bytes) - canonicalOffset ||
      !equalBytes(
        part,
        exactUint8ArraySpan(
          bytes,
          canonicalOffset,
          canonicalOffset + partLength,
        ),
      )
    ) {
      writerError("INVALID_INPUT", "request is not canonical");
    }
    canonicalOffset += partLength;
  };
  requireCanonicalPart(prefix);
  const values: unknown[] = [];
  const addText = (maximum: number, minimum = 0): string => {
    const value = reader.readText(maximum, minimum);
    requireCanonicalPart(frameText(value));
    pushValues(values, value);
    return value;
  };
  const addPositiveU64 = (): bigint => {
    const value = reader.readPositiveU64();
    requireCanonicalPart(u64(value));
    pushValues(values, value);
    return value;
  };
  const addOptionalPositiveU64 = (): bigint | null => {
    const value = reader.readOptionalPositiveU64();
    requireCanonicalPart(optionalU64(value));
    pushValues(values, value);
    return value;
  };
  const addBytes = (maximum: number): Uint8Array => {
    const value = reader.readFrame(maximum);
    const valueLength = byteLengthOf(value);
    requireCanonicalPart(u32(valueLength));
    canonicalOffset += valueLength;
    pushValues(values, value);
    return value;
  };
  switch (tag) {
    case 0x01: addText(256, 1); break;
    case 0x02:
      addText(1_024, 1); addText(16, 1); addText(1_024); addText(1_024, 1);
      addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x03:
      addText(26, 26); addText(1_024, 1); addText(16, 1); addText(1_024);
      addText(1_024, 1); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x04:
      addText(26, 26); addPositiveU64(); addBytes(1_048_576);
      break;
    case 0x05:
      addText(26, 26); addBytes(1_048_612);
      break;
    case 0x06:
      addText(26, 26); addBytes(17_842_212);
      break;
    case 0x07:
      break;
    case 0x08:
      addText(26, 26); addText(8, 1); addPositiveU64();
      break;
    case 0x09:
      addText(26, 26); addText(26, 26); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x0a:
      addText(26, 26); addText(26, 26); addText(1_024, 1); addText(16, 1);
      addText(1_024); addText(1_024, 1); addText(8, 1); addOptionalPositiveU64();
      break;
    case 0x0b:
      addText(26, 26); addText(26, 26);
      const title = reader.readOptionalText(512, 1);
      requireCanonicalPart(optionalText(title));
      pushValues(values, title);
      break;
  }
  reader.requireEnd();
  if (canonicalOffset !== byteLengthOf(bytes)) {
    writerError("INVALID_INPUT", "request is not canonical");
  }
  const parsed = objectFreeze({
    tag,
    values: objectFreeze(values),
    encoded: bytes,
  });
  validateParsedRequest(parsed);
  return parsed;
}

function validateParsedRequest(request: ParsedRequestV12): void {
  const values = request.values;
  switch (request.tag) {
    case 0x01:
      break;
    case 0x02:
      requireClosedText(values[0], orgAdminGrantTargetActions, "organization-admin target action");
      requireSubject(values[1], values[2], values[3]);
      requireDesiredStatus(values[4]);
      break;
    case 0x03:
      requirePlatformId(values[0], "agt_");
      requireClosedText(values[1], agentAdminGrantTargetActions, "Agent-admin target action");
      requireSubject(values[2], values[3], values[4]);
      requireDesiredStatus(values[5]);
      break;
    case 0x04:
    case 0x05:
    case 0x06:
      requirePlatformId(values[0], "agt_");
      break;
    case 0x07:
      break;
    case 0x08:
      requirePlatformId(values[0], "cnv_");
      requireDesiredStatus(values[1]);
      break;
    case 0x09:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      requireDesiredStatus(values[2]);
      break;
    case 0x0a:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      requireClosedText(values[2], interactionGrantTargetActions, "interaction target action");
      requireSubject(values[3], values[4], values[5]);
      requireDesiredStatus(values[6]);
      break;
    case 0x0b:
      requirePlatformId(values[0], "cnv_");
      requirePlatformId(values[1], "agt_");
      break;
  }
}

const routeActionFacts = [
    ["AGENT_CREATE", "AGENT"],
    ["ORG_ADMIN_GRANT_MANAGE", "ORG_GRANT_REVISION"],
    ["AGENT_ADMIN_GRANT_MANAGE", "AGENT_GRANT_REVISION"],
    ["CONFIG_PUBLISH", "CONFIGURATION"],
    ["ASSET_PUBLISH", "ASSET"],
    ["ASSET_PUBLISH", "ASSET"],
    ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
    ["CONVERSATION_MANAGE", "CONVERSATION_REVISION"],
    ["INTERACTION_POLICY_MANAGE", "CONVERSATION_AGENT_REVISION"],
    ["INTERACTION_POLICY_MANAGE", "INTERACTION_GRANT_REVISION"],
    ["SESSION_CREATE", "SESSION_BINDING"],
  ] as const satisfies readonly (
    readonly [RegistryActorFactActionV12, RegistryActorFactKindV12]
  )[];

function routeActionFact(
  tag: RegistryRouteTagV12,
): readonly [RegistryActorFactActionV12, RegistryActorFactKindV12] {
  return routeActionFacts[tag - 1]!;
}

function validateClaimsMatrix(
  claims: ParsedClaimsV12,
  fact: ParsedFactIdentityV12,
  request: ParsedRequestV12,
): void {
  const actionFact = routeActionFact(claims.routeTag);
  const action = actionFact[0];
  const factKind = actionFact[1];
  if (
    claims.routeTag !== request.tag ||
    claims.routeTag !== fact.routeTarget.tag ||
    claims.action !== action ||
    claims.factKind !== factKind ||
    fact.authorizingAction !== action
  ) {
    writerError("INVALID_INPUT", "route, action, fact, and target tags disagree");
  }
  const webScoped = claims.routeTag >= 0x07;
  if (
    (webScoped && (claims.applicationId === null || claims.installationId === null || claims.conversationId === null)) ||
    (!webScoped && (claims.applicationId !== null || claims.installationId !== null || claims.conversationId !== null))
  ) {
    writerError("INVALID_INPUT", "claims Web scope is invalid for the route");
  }
  if (
    webScoped &&
    (
      fact.requestApplicationId !== claims.applicationId ||
      fact.requestInstallationId !== claims.installationId
    )
  ) {
    writerError("INVALID_INPUT", "claims Web provenance does not equal the fact identity");
  }
  const agentScoped =
    claims.routeTag !== 0x02 &&
    claims.routeTag !== 0x07 &&
    claims.routeTag !== 0x08;
  if ((agentScoped && claims.agentId === null) || (!agentScoped && claims.agentId !== null)) {
    writerError("INVALID_INPUT", "claims Agent scope is invalid for the route");
  }
  if ((claims.routeTag === 0x0b) !== (claims.sessionId !== null)) {
    writerError("INVALID_INPUT", "claims Session scope is invalid for the route");
  }
  if (
    fact.matchedSubjectKind === "ACTOR" &&
    fact.matchedSubjectId !== claims.actorId
  ) {
    writerError("INVALID_INPUT", "matched ACTOR subject does not equal the claims Actor");
  }
  const revisions = [
    fact.conversationRevision !== null,
    fact.conversationAgentRevision !== null,
    fact.interactionGrantRevision !== null,
  ];
  const expectedRevisionShapes: Record<number, readonly boolean[]> = {
    0x01: [false, false, false], 0x02: [false, false, false],
    0x03: [false, false, false], 0x04: [false, false, false],
    0x05: [false, false, false], 0x06: [false, false, false],
    0x07: [false, false, false], 0x08: [false, false, false],
    0x09: [true, false, false], 0x0a: [true, true, false],
    0x0b: [true, true, true],
  };
  const expectedRevisionShape = expectedRevisionShapes[claims.routeTag];
  if (
    expectedRevisionShape === undefined ||
    someValue(
      revisions,
      (present, index) => present !== expectedRevisionShape[index],
    )
  ) {
    writerError("INVALID_INPUT", "retained policy revision shape is invalid");
  }
  if ((claims.routeTag === 0x04) !== (fact.expectedAgentRowVersion !== null)) {
    writerError("INVALID_INPUT", "expected Agent row-version shape is invalid");
  }
  const targetValues = fact.routeTarget.values;
  const expectedTargetRevision = claims.routeTag === 0x02
    ? targetValues[5]
    : claims.routeTag === 0x03
      ? targetValues[6]
      : claims.routeTag === 0x08
        ? targetValues[2]
        : claims.routeTag === 0x09
          ? targetValues[3]
          : claims.routeTag === 0x0a
            ? targetValues[7]
            : null;
  if (fact.expectedTargetRevision !== expectedTargetRevision) {
    writerError("INVALID_INPUT", "expected target revision does not equal the route target");
  }
  const expectedAgentRowVersion = claims.routeTag === 0x04
    ? targetValues[1]
    : null;
  if (fact.expectedAgentRowVersion !== expectedAgentRowVersion) {
    writerError("INVALID_INPUT", "expected Agent row version does not equal the route target");
  }

  const targetScope: readonly [unknown, unknown, unknown] = claims.routeTag === 0x01
    ? [null, targetValues[0], null]
    : claims.routeTag === 0x02
      ? [null, null, null]
      : claims.routeTag >= 0x03 && claims.routeTag <= 0x06
        ? [null, targetValues[0], null]
        : claims.routeTag === 0x07 || claims.routeTag === 0x08
          ? [targetValues[0], null, null]
          : claims.routeTag === 0x09 || claims.routeTag === 0x0a
            ? [targetValues[0], targetValues[1], null]
            : [targetValues[0], targetValues[1], targetValues[2]];
  if (
    claims.conversationId !== targetScope[0] ||
    claims.agentId !== targetScope[1] ||
    claims.sessionId !== targetScope[2]
  ) {
    writerError("INVALID_INPUT", "claims scope does not equal the route target");
  }

  const requestValues = request.values;
  const equalFieldPairs: readonly (readonly [number, number])[] = claims.routeTag === 0x02
    ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]]
    : claims.routeTag === 0x03
      ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6]]
      : claims.routeTag === 0x04
        ? [[0, 0], [2, 1]]
        : claims.routeTag === 0x05 || claims.routeTag === 0x06
          ? [[0, 0]]
          : claims.routeTag === 0x08
            ? [[0, 0], [1, 1], [2, 2]]
            : claims.routeTag === 0x09
              ? [[0, 0], [1, 1], [2, 2], [3, 3]]
              : claims.routeTag === 0x0a
                ? [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [6, 6], [7, 7]]
                : claims.routeTag === 0x0b
                  ? [[0, 0], [1, 1], [3, 2]]
                  : [];
  for (let index = 0; index < equalFieldPairs.length; index += 1) {
    const pair = equalFieldPairs[index]!;
    const targetIndex = pair[0];
    const requestIndex = pair[1];
    if (targetValues[targetIndex] !== requestValues[requestIndex]) {
      writerError("INVALID_INPUT", "request field does not equal the route target");
    }
  }
  if (!equalBytes(encodeFactIdentity(fact), claims.factIdentityCanonicalBytes)) {
    writerError("INVALID_INPUT", "fact identity is not canonically encoded");
  }
}

type ParsedCursorClaimsV12 = Readonly<{
  readonly tag: RegistryCursorTagV12;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly pageSize: bigint;
  readonly lastBinaryId: string;
  readonly issuedAtMs: bigint;
  readonly expiresAtMs: bigint;
}>;

function validateCursorClaims(input: ParsedCursorClaimsV12): void {
  if (input.tag !== 0x01 && input.tag !== 0x02 && input.tag !== 0x03) {
    writerError("INVALID_INPUT", "cursor tag is invalid");
  }
  requireBoundedText(input.orgId, 1, 1_024);
  requireBoundedText(input.applicationId, 1, 1_024);
  requirePlatformId(input.installationId, "ins_");
  requirePlatformId(input.authSessionId, "was_");
  requirePlatformId(input.actorId, "act_");
  if (input.tag === 0x01) {
    if (input.conversationId !== null || input.agentId !== null) {
      writerError("INVALID_INPUT", "admin-Agent cursor scope must be empty");
    }
  } else {
    requirePlatformId(input.conversationId, "cnv_");
    if (input.tag === 0x02) {
      if (input.agentId !== null) {
        writerError("INVALID_INPUT", "Agent-select cursor cannot carry an Agent scope");
      }
    } else {
      requirePlatformId(input.agentId, "agt_");
    }
  }
  const pageSize = requireInt64(input.pageSize, 1n, "cursor page size");
  if (pageSize > 100n) {
    writerError("INVALID_INPUT", "cursor page size is outside 1..100");
  }
  requirePlatformId(input.lastBinaryId, input.tag === 0x03 ? "ses_" : "agt_");
  requireInt64(input.issuedAtMs, 0n, "cursor issue time");
  requireInt64(input.expiresAtMs, 0n, "cursor expiry time");
  if (
    input.issuedAtMs >= input.expiresAtMs ||
    input.expiresAtMs - input.issuedAtMs > 900_000n
  ) {
    writerError("INVALID_INPUT", "cursor expiry interval is invalid");
  }
}

function encodeCursorListScope(input: ParsedCursorClaimsV12): Uint8Array {
  switch (input.tag) {
    case 0x01:
      return new intrinsicUint8Array(0);
    case 0x02:
      return frameText(input.conversationId as string);
    case 0x03:
      return concatBytes([
        frameText(input.conversationId as string),
        frameText(input.agentId as string),
      ]);
  }
}

function encodeCursorClaims(input: ParsedCursorClaimsV12): Uint8Array {
  validateCursorClaims(input);
  const encoded = concatBytes([
    bytesOf(1, input.tag),
    frameText(input.orgId),
    frameText(input.applicationId),
    frameText(input.installationId),
    frameText(input.authSessionId),
    frameText(input.actorId),
    frameBytes(encodeCursorListScope(input)),
    u64(input.pageSize),
    frameText(input.lastBinaryId),
    u64(input.issuedAtMs),
    u64(input.expiresAtMs),
  ]);
  if (byteLengthOf(encoded) > MAX_CURSOR_CLAIMS_BYTES) {
    writerError("INVALID_INPUT", "cursor claims exceed their exact structural cap");
  }
  return encoded;
}

function parseCursorClaims(bytes: Uint8Array): ParsedCursorClaimsV12 {
  const reader = new ByteReader(bytes);
  if (reader.readByte() !== 1) writerError("INVALID_INPUT", "cursor version is invalid");
  const tag = reader.readByte() as RegistryCursorTagV12;
  if (tag < 0x01 || tag > 0x03) writerError("INVALID_INPUT", "cursor tag is invalid");
  const orgId = reader.readText(1_024, 1);
  const applicationId = reader.readText(1_024, 1);
  const installationId = requirePlatformId(reader.readText(26, 26), "ins_");
  const authSessionId = requirePlatformId(reader.readText(26, 26), "was_");
  const actorId = requirePlatformId(reader.readText(26, 26), "act_");
  const scope = new ByteReader(reader.readFrame(60));
  let conversationId: string | null = null;
  let agentId: string | null = null;
  if (tag === 0x01) {
    scope.requireEnd();
  } else {
    conversationId = requirePlatformId(scope.readText(26, 26), "cnv_");
    if (tag === 0x03) {
      agentId = requirePlatformId(scope.readText(26, 26), "agt_");
    }
    scope.requireEnd();
  }
  const pageSize = reader.readPositiveU64();
  if (pageSize > 100n) writerError("INVALID_INPUT", "cursor page size is outside 1..100");
  const lastBinaryId = requirePlatformId(
    reader.readText(26, 26),
    tag === 0x03 ? "ses_" : "agt_",
  );
  const issuedAtMs = reader.readU64();
  const expiresAtMs = reader.readU64();
  reader.requireEnd();
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 900_000n) {
    writerError("INVALID_INPUT", "cursor expiry interval is invalid");
  }
  const claims = objectFreeze({
    tag,
    orgId,
    applicationId,
    installationId,
    authSessionId,
    actorId,
    conversationId,
    agentId,
    pageSize,
    lastBinaryId,
    issuedAtMs,
    expiresAtMs,
  });
  validateCursorClaims(claims);
  if (!equalBytes(encodeCursorClaims(claims), bytes)) {
    writerError("INVALID_INPUT", "cursor claims are not canonical");
  }
  return claims;
}

function hmac(key: Uint8Array, parts: readonly Uint8Array[]): Uint8Array {
  const mac = createHmacIntrinsic("sha256", key);
  for (let index = 0; index < parts.length; index += 1) {
    reflectApply(hmacUpdate, mac, [parts[index]!]);
  }
  return new intrinsicUint8Array(
    reflectApply(hmacDigest, mac, []) as Uint8Array,
  );
}

type RegistryRequestKeysV12 = Readonly<{
  readonly verifier: Uint8Array;
  readonly write: Uint8Array;
  readonly cursor: Uint8Array;
}>;

function deriveRegistryRequestKeys(
  registryRequestRoot: Uint8Array,
): RegistryRequestKeysV12 {
  const root = ownBytes(registryRequestRoot, 32, 32);
  const salt = utf8("agent-platform/registry-request-key-schedule/v1");
  const derive = (info: string): Uint8Array => new intrinsicUint8Array(
    hkdfSyncIntrinsic("sha256", root, salt, utf8(info), 32),
  );
  return objectFreeze({
    verifier: derive("agent-platform/registry-request-key-verifier-key/v1"),
    write: derive("agent-platform/registry-write-handle-mac-key/v1"),
    cursor: derive("agent-platform/registry-live-page-cursor-mac-key/v1"),
  });
}

function registryRequestRootVerifier(
  verifierKey: Uint8Array,
  orgId: string,
  applicationId: string,
  installationId: string,
): Uint8Array {
  requireBoundedText(orgId, 1, 1_024);
  requireBoundedText(applicationId, 1, 1_024);
  requirePlatformId(installationId, "ins_");
  return hmac(verifierKey, [
    domain("agent-platform/registry-request-root-key-verifier/v1"),
    frameText(orgId),
    frameText(applicationId),
    frameText(installationId),
  ]);
}

function writeMac(
  key: Uint8Array,
  claims: Uint8Array,
  request: Uint8Array,
): Uint8Array {
  return hmac(key, [
    domain("agent-platform/registry-write-handle/v1"),
    frameBytes(claims),
    frameBytes(request),
  ]);
}

function cursorMac(key: Uint8Array, claims: Uint8Array): Uint8Array {
  return hmac(key, [
    domain("agent-platform/registry-live-page-cursor/v1"),
    frameBytes(claims),
  ]);
}

function makeWriteHandleToken(
  writeKey: Uint8Array,
  claims: Uint8Array,
  request: Uint8Array,
): string {
  return `rwh1_${base64url(claims)}.${base64url(writeMac(writeKey, claims, request))}`;
}

function makeCursorToken(
  cursorKey: Uint8Array,
  claims: Uint8Array,
): string {
  return `rcu1_${base64url(claims)}.${base64url(cursorMac(cursorKey, claims))}`;
}

type RegistryCursorBindingV12 = Readonly<{
  readonly tag: RegistryCursorTagV12;
  readonly orgId: string;
  readonly applicationId: string;
  readonly installationId: string;
  readonly authSessionId: string;
  readonly actorId: string;
  readonly conversationId: string | null;
  readonly agentId: string | null;
  readonly pageSize: bigint;
}>;

function asInvalidCursor<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    const metadata = typeof error === "object" && error !== null
      ? reflectApply(weakMapGet, writerErrorMetadata, [error]) as
          | Readonly<{
              readonly code: RegistryWriterErrorCodeV12;
              readonly message: string;
            }>
          | undefined
      : undefined;
    if (metadata?.code === "INVALID_INPUT") {
      writerError("INVALID_CURSOR", metadata.message);
    }
    throw error;
  }
}

function issueCursorToken(
  cursorKey: Uint8Array,
  claims: ParsedCursorClaimsV12,
): string {
  const canonicalClaims = encodeCursorClaims(claims);
  return makeCursorToken(cursorKey, canonicalClaims);
}

function acceptCursorToken(
  cursorKey: Uint8Array,
  value: unknown,
  binding: RegistryCursorBindingV12,
  nowMs: bigint,
): ParsedCursorClaimsV12 {
  const claims = asInvalidCursor((): ParsedCursorClaimsV12 => {
    if (
      typeof value !== "string" ||
      value.length < 51 ||
      value.length > MAX_CURSOR_TOKEN_CHARACTERS ||
      !(reflectApply(stringStartsWith, value, ["rcu1_"]) as boolean) ||
      !isAscii(value)
    ) {
      writerError("INVALID_INPUT", "cursor token preflight failed");
    }
    const dot = reflectApply(stringIndexOf, value, [".", 5]) as number;
    if (
      dot < 0 ||
      dot !== (reflectApply(stringLastIndexOf, value, ["."]) as number)
    ) {
      writerError("INVALID_INPUT", "cursor token must contain exactly one dot");
    }
    const claimsText = reflectApply(stringSlice, value, [5, dot]) as string;
    const macText = reflectApply(stringSlice, value, [dot + 1]) as string;
    if (
      claimsText.length < 2 ||
      claimsText.length > MAX_CURSOR_CLAIMS_BASE64URL ||
      macText.length !== 43
    ) {
      writerError("INVALID_INPUT", "cursor token segments are outside their caps");
    }
    const canonicalClaims = decodeCanonicalBase64url(
      claimsText,
      1,
      MAX_CURSOR_CLAIMS_BYTES,
    );
    const suppliedMac = decodeCanonicalBase64url(macText, 32, 32);
    const expectedMac = cursorMac(cursorKey, canonicalClaims);
    if (!timingSafeEqualIntrinsic(suppliedMac, expectedMac)) {
      writerError("INVALID_INPUT", "cursor MAC is invalid");
    }
    const parsed = parseCursorClaims(canonicalClaims);
    if (
      parsed.tag !== binding.tag ||
      parsed.orgId !== binding.orgId ||
      parsed.applicationId !== binding.applicationId ||
      parsed.installationId !== binding.installationId ||
      parsed.authSessionId !== binding.authSessionId ||
      parsed.actorId !== binding.actorId ||
      parsed.conversationId !== binding.conversationId ||
      parsed.agentId !== binding.agentId ||
      parsed.pageSize !== binding.pageSize
    ) {
      writerError("INVALID_INPUT", "cursor binding does not match the current list request");
    }
    return parsed;
  });
  requireInt64(nowMs, 0n, "cursor comparison time");
  if (nowMs >= claims.expiresAtMs) {
    writerError("CURSOR_EXPIRED", "cursor has expired");
  }
  return claims;
}

type CapturedIssueRequestV12 = Readonly<{
  readonly claims: ParsedClaimsV12;
  readonly request: ParsedRequestV12;
}>;

function captureIssueRequest(
  input: RegistryWriteHandleIssueRequestV12,
  routeTag: RegistryRouteTagV12,
): CapturedIssueRequestV12 {
  const keys = [
    "action", "operationId", "assertionId", "auditEventId", "factKind",
    "orgId", "actorId", "authSessionId", "applicationId", "installationId",
    "conversationId", "agentId", "sessionId", "factIdentityCanonicalBytes",
    "requestCanonicalBytes", "requestDigest", "traceId", "issuedAtMs", "expiresAtMs",
  ] as const;
  const record = captureExactDataRecord(input, keys);
  const action = record.action as RegistryActorFactActionV12;
  const factKind = record.factKind as RegistryActorFactKindV12;
  if (!setContains(actorFactActions, action)) {
    writerError("INVALID_INPUT", "issue action is invalid");
  }
  if (!setContains(actorFactKinds, factKind)) {
    writerError("INVALID_INPUT", "issue fact kind is invalid");
  }
  const operationId = requirePlatformId(record.operationId, "rwo_");
  const assertionId = requirePlatformId(record.assertionId, "asn_");
  const auditEventId = requirePlatformId(record.auditEventId, "aud_");
  const orgId = requireBoundedText(record.orgId, 1, 1_024);
  const actorId = requirePlatformId(record.actorId, "act_");
  const authSessionId = requirePlatformId(record.authSessionId, "was_");
  const applicationId = requireNullableBoundedText(record.applicationId, 1, 1_024);
  const installationId = requireNullablePlatformId(record.installationId, "ins_");
  const conversationId = requireNullablePlatformId(record.conversationId, "cnv_");
  const agentId = requireNullablePlatformId(record.agentId, "agt_");
  const sessionId = requireNullablePlatformId(record.sessionId, "ses_");
  const traceId = requirePlatformId(record.traceId, "trc_");
  const issuedAtMs = requireInt64(record.issuedAtMs, 0n, "issue time");
  const expiresAtMs = requireInt64(record.expiresAtMs, 0n, "expiry time");
  if (issuedAtMs >= expiresAtMs || expiresAtMs - issuedAtMs > 300_000n) {
    writerError("INVALID_INPUT", "issue expiry interval is invalid");
  }
  const factIdentityView = record.factIdentityCanonicalBytes;
  const requestView = record.requestCanonicalBytes;
  const requestDigestView = record.requestDigest;
  exactUint8ArrayView(factIdentityView, 1, MAX_CLAIMS_BYTES);
  exactUint8ArrayView(requestView, 1, MAX_REQUEST_BYTES);
  exactOrNodeBufferView(requestDigestView, 32, 32);
  preflightRequestCaps(requestView, routeTag);
  const factIdentityCanonicalBytes = copyExactUint8ArrayUnchecked(factIdentityView);
  const requestCanonicalBytes = copyExactUint8ArrayUnchecked(requestView);
  const requestDigest = copyExactUint8ArrayUnchecked(requestDigestView);
  if (!equalBytes(sha256(requestCanonicalBytes), requestDigest)) {
    writerError("INVALID_INPUT", "request digest does not match complete request bytes");
  }
  const request = parseAndReencodeRequest(requestCanonicalBytes);
  if (request.tag !== routeTag) {
    writerError("INVALID_INPUT", "issue request does not belong to this route issuer");
  }
  const fact = parseFactIdentity(factIdentityCanonicalBytes);
  const claims = objectFreeze({
    routeTag,
    action,
    operationId,
    assertionId,
    auditEventId,
    factKind,
    orgId,
    actorId,
    authSessionId,
    applicationId,
    installationId,
    conversationId,
    agentId,
    sessionId,
    factIdentityCanonicalBytes,
    requestDigest,
    traceId,
    issuedAtMs,
    expiresAtMs,
  });
  validateClaimsMatrix(claims, fact, request);
  const canonicalClaims = encodeClaims(claims);
  if (byteLengthOf(canonicalClaims) > MAX_CLAIMS_BYTES) {
    writerError("INVALID_INPUT", "canonical claims exceed the bounded token envelope");
  }
  return objectFreeze({ claims, request });
}

type ComparisonMetadataV12 = Readonly<{
  readonly routeTag: RegistryRouteTagV12;
  readonly factIdentity: ParsedFactIdentityV12;
  readonly requestCanonicalBytes: Uint8Array;
}>;

function makeComparisonRecord(
  claims: ParsedClaimsV12,
  requestCanonicalBytes: Uint8Array,
): RegistryVerifiedWriteHandleComparisonV12 {
  const result = objectCreate(null) as RegistryVerifiedWriteHandleComparisonV12;
  const scalarEntries: readonly (readonly [string, unknown])[] = [
    ["action", claims.action], ["operationId", claims.operationId],
    ["assertionId", claims.assertionId], ["auditEventId", claims.auditEventId],
    ["factKind", claims.factKind], ["orgId", claims.orgId], ["actorId", claims.actorId],
    ["authSessionId", claims.authSessionId], ["applicationId", claims.applicationId],
    ["installationId", claims.installationId], ["conversationId", claims.conversationId],
    ["agentId", claims.agentId], ["sessionId", claims.sessionId],
  ];
  for (let index = 0; index < scalarEntries.length; index += 1) {
    const entry = scalarEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, { value, enumerable: true });
  }
  const byteEntries: readonly (readonly [string, Uint8Array])[] = [
    ["factIdentityCanonicalBytes", claims.factIdentityCanonicalBytes],
    ["requestCanonicalBytes", requestCanonicalBytes],
    ["requestDigest", claims.requestDigest],
  ];
  for (let index = 0; index < byteEntries.length; index += 1) {
    const entry = byteEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    const owned = copyExactUint8ArrayUnchecked(value);
    objectDefineProperty(result, key, {
      enumerable: true,
      get(): Uint8Array { return copyExactUint8ArrayUnchecked(owned); },
    });
  }
  const trailingEntries = [
    ["traceId", claims.traceId], ["issuedAtMs", claims.issuedAtMs],
    ["expiresAtMs", claims.expiresAtMs],
  ] as const;
  for (let index = 0; index < trailingEntries.length; index += 1) {
    const entry = trailingEntries[index]!;
    const key = entry[0];
    const value = entry[1];
    objectDefineProperty(result, key, { value, enumerable: true });
  }
  return objectFreeze(result);
}


```

### 12.3 `skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts`

<!-- SOURCE_PREIMAGE:skeleton/runtime/src/platform/registry-admin-policy-v12-aggregate-reopen.ts -->
```ts
import type {
  RegistryAgentAssetReopenPortV12,
} from "./registry-agent-assets-v12-operations.ts";
import type {
  RegistryAgentConfigurationReopenPortV12,
} from "./registry-agent-configuration-v12-operations.ts";
import type {
  RegistryAdminPolicyLocalReopenPortV12,
  RegistryStoredActorFactAggregateReopenPortV12,
} from "./registry-admin-policy-v12.ts";

export interface RegistryStoredActorFactAggregateReopenFactoryInputV12 {
  readonly assetReopen: RegistryAgentAssetReopenPortV12;
  readonly configurationReopen: RegistryAgentConfigurationReopenPortV12;
  readonly registryAdminPolicyReopen: RegistryAdminPolicyLocalReopenPortV12;
}

function requirePlainMethod(
  value: unknown,
  name: string,
  methodName: string,
): asserts value is Record<string, (...arguments_: readonly never[]) => unknown> {
  if (typeof value !== "object" || value === null) {
    throw new TypeError(`${name} must be an object`);
  }
  const descriptor = Object.getOwnPropertyDescriptor(value, methodName);
  if (
    descriptor === undefined ||
    !("value" in descriptor) ||
    typeof descriptor.value !== "function"
  ) {
    throw new TypeError(`${name}.${methodName} must be an own data method`);
  }
}

export function createRegistryStoredActorFactAggregateReopenPortV12(
  input: RegistryStoredActorFactAggregateReopenFactoryInputV12,
): RegistryStoredActorFactAggregateReopenPortV12 {
  if (typeof input !== "object" || input === null) {
    throw new TypeError("aggregate reopen input must be an object");
  }
  requirePlainMethod(
    input.assetReopen,
    "assetReopen",
    "assertAllAssetPublicationsExact",
  );
  requirePlainMethod(
    input.configurationReopen,
    "configurationReopen",
    "assertAllConfigurationPublicationsExact",
  );
  requirePlainMethod(
    input.registryAdminPolicyReopen,
    "registryAdminPolicyReopen",
    "assertAllRegistryAdminPolicyFactsExact",
  );

  const assetReopen = input.assetReopen;
  const configurationReopen = input.configurationReopen;
  const registryAdminPolicyReopen = input.registryAdminPolicyReopen;
  const aggregatePorts = new WeakSet<object>();
  const aggregate = Object.create(null) as RegistryStoredActorFactAggregateReopenPortV12;
  Object.defineProperty(aggregate, "assertAllStoredActorFactsExact", {
    enumerable: true,
    value: function assertAllStoredActorFactsExact(): void {
      if (!aggregatePorts.has(this as object)) {
        throw new TypeError("invalid aggregate reopen receiver");
      }
      assetReopen.assertAllAssetPublicationsExact();
      configurationReopen.assertAllConfigurationPublicationsExact();
      registryAdminPolicyReopen.assertAllRegistryAdminPolicyFactsExact();
    },
  });
  aggregatePorts.add(aggregate as object);
  return Object.freeze(aggregate);
}
```


## 13. Schema-source derived evidence (working; schema bytes only)

This section derives only from the complete section-12.1 schema-source fence. It does not claim that the
incomplete API preimage, the three-source set, or the annex is frozen. The deterministic extractor matches
each literal `OBJECT_NNN = schemaObject(type, name, table, \`sql\`)` call in source order and hashes the raw
UTF-8 `sql` template contents, excluding the TypeScript backticks and source indentation outside the
template. Extraction observed consecutive ordinals 1..89 with no unmatched object.

### 13.1 Exact 89-object runtime SQL manifest

| Ordinal | Type | Name | Table | SQL bytes | Raw SQL SHA-256 |
|---:|---|---|---|---:|---|
| 1 | table | `web_registry_request_key_profiles` | `web_registry_request_key_profiles` | 1848 | `b781efb4d363a255527b68b7a1cf4082c33057490730ca2769a23e6900623871` |
| 2 | table | `web_registry_write_operations` | `web_registry_write_operations` | 15744 | `4efcda8fb36681ddc1a6711d445d05a46a545e769f96d7fb72108216806528c1` |
| 3 | table | `platform_actor_assertions` | `platform_actor_assertions` | 11211 | `fdaa29791384f7f07fbdc8f6634196bf29ae13d6cded7c36dd2d59f810dbe29c` |
| 4 | table | `platform_actor_audit_events` | `platform_actor_audit_events` | 7789 | `0eb358a8818e0479467b1aee785f73a15e14c05c1531473fc5822ad7efb31928` |
| 5 | table | `platform_org_admin_action_grants` | `platform_org_admin_action_grants` | 1511 | `a73b6a9c6c378e6944a611be0b5530fc14866d8aed322f69623cbf21257d828a` |
| 6 | table | `platform_org_admin_action_grant_revisions` | `platform_org_admin_action_grant_revisions` | 2448 | `80683c572b05bc8b266f1b28c6c7b66cba8c77ec23003da059e920ec84af2d51` |
| 7 | table | `platform_agents` | `platform_agents` | 2462 | `d325453bb6fdfce24b623e881b70511bf19a133b4a55cd71972015ad2340bff2` |
| 8 | table | `platform_agent_admin_action_grants` | `platform_agent_admin_action_grants` | 1478 | `3d9ebd4f37e56266da6717602624f619067aa67fd7d64fd9332f9e15fd1ab9d6` |
| 9 | table | `platform_agent_admin_action_grant_revisions` | `platform_agent_admin_action_grant_revisions` | 1715 | `23c29e39b7efb7ddbd3af0b013d7efd281277d638f8979d94551ade01a74acc7` |
| 10 | table | `web_conversations` | `web_conversations` | 1016 | `90711cb288a9178381a23ab2430ef0af92e45e2fe4baca79a7b2f34df6698ce0` |
| 11 | table | `web_conversation_revisions` | `web_conversation_revisions` | 1504 | `675be18d8f9f44cb1ff9ebd40d43cc072c106b9802242c06a0d7d445504d034c` |
| 12 | table | `web_conversation_agents` | `web_conversation_agents` | 958 | `36c87546a8355057293d7951d4c0079ae0910c578d38a205ab54936c3c0d42ef` |
| 13 | table | `web_conversation_agent_revisions` | `web_conversation_agent_revisions` | 1587 | `475b4cb98e8852bba76cc6fc2dc7bcc9edffeaa2924a08c1dbf3607717034cfd` |
| 14 | table | `web_interaction_action_grants` | `web_interaction_action_grants` | 1890 | `2c6af6a8e3da5b1425cc3c8643ebd1e844fc22900e2c0ac7932e635c4b6b97ee` |
| 15 | table | `web_interaction_action_grant_revisions` | `web_interaction_action_grant_revisions` | 1923 | `12327dfe74c5cd5aa186fb17e8b2a09c4bd8c70d3d8c7d6a76a413e7dd837ebc` |
| 16 | table | `platform_sessions` | `platform_sessions` | 2344 | `3b641b8ce2d1c6d099d49d7c08e2e27cf0ad8c5955e8291a5de2ce4d09520393` |
| 17 | table | `web_session_bindings` | `web_session_bindings` | 835 | `16ccb7d8d385e269bc6ba0cce9ff5cfdcd38fa15a4dcc378aa175585a6ff8209` |
| 18 | index | `web_session_bindings_conversation_agent_list` | `web_session_bindings` | 289 | `3dad825d2fcf6abdad72ffa3e3711ffafc5ad8f1b89516fc7866fc1adb113e7d` |
| 19 | trigger | `web_registry_request_key_profiles_birth_exact` | `web_registry_request_key_profiles` | 774 | `a4ed960b6ccf804b9a682c65a732e480b66714a346eddf28ebfbc09d4b8965fd` |
| 20 | trigger | `web_registry_request_key_profiles_no_replace` | `web_registry_request_key_profiles` | 508 | `c829cf77dd4a1a8e3e096b82526edee07ed626a4234fba27b9c049b1d4d57934` |
| 21 | trigger | `web_registry_request_key_profiles_immutable` | `web_registry_request_key_profiles` | 189 | `b9492e2720f398c08ff8e2149cb805fa37a0868524110ad68c721fcb6dcb1b84` |
| 22 | trigger | `web_registry_request_key_profiles_retained` | `web_registry_request_key_profiles` | 187 | `28d94e0a2a403387a36ced290183804e177932c13e3ed80398a2f2f166abf79d` |
| 23 | trigger | `web_registry_write_operations_birth_exact` | `web_registry_write_operations` | 1387 | `f00994d9d7bdc2e601f5523e92e4c4c0d0603344e392517e340328ffc9d0f8d6` |
| 24 | trigger | `web_registry_write_operations_complete_exact` | `web_registry_write_operations` | 11937 | `e5482d3a88b565f6178d34badc12628218cdad76c19aabb9faa4aaab88a7d93a` |
| 25 | trigger | `web_registry_write_operations_no_replace` | `web_registry_write_operations` | 1980 | `f2b679ec078074d24a0053c1b9c2b38ebdcf80e273320c77561f7e71be690b42` |
| 26 | trigger | `web_registry_write_operations_immutable` | `web_registry_write_operations` | 177 | `d563005328c138c545396d79466a8a8c94c8450433bc2e72ea43f3283894c3e5` |
| 27 | trigger | `web_registry_write_operations_retained` | `web_registry_write_operations` | 175 | `39da25d3a3734543575827a4fe0e4a52b22610efeb480ed25f6ca0997ba0bcb6` |
| 28 | trigger | `platform_actor_assertions_birth_exact` | `platform_actor_assertions` | 10783 | `b93e00f9b5f4e125c4fadced2edac175315afd80b5f11b87099f5308923d4fe5` |
| 29 | trigger | `platform_actor_assertions_actor_fact_close_exact` | `platform_actor_assertions` | 4057 | `13b0b8d9125f29c993f429f174747c4bb996be1698e3ca90795003f40c5f5935` |
| 30 | trigger | `platform_actor_assertions_no_replace` | `platform_actor_assertions` | 456 | `9e9caa17ccde800a52aae51859f3fdcbe033f4da877020704f5dfc5370b0a708` |
| 31 | trigger | `platform_actor_assertions_immutable` | `platform_actor_assertions` | 169 | `fa9b2782cd242375c0dc0198b4cb2c1668f02fc75386e54d46f0ca23bdcbf87e` |
| 32 | trigger | `platform_actor_assertions_retained` | `platform_actor_assertions` | 167 | `b24de1931b2a8fab5091b6b37830276e6607bd335b89b93e04aa6cfb64cf9e17` |
| 33 | trigger | `platform_actor_audit_events_birth_exact` | `platform_actor_audit_events` | 6607 | `868272f57b6949a18fe3708c5b139eb0b941c1fcf5f799f9d13d24853f1d4d8f` |
| 34 | trigger | `platform_actor_audit_events_no_replace` | `platform_actor_audit_events` | 518 | `410c0bb260cbb4805826bec2df5a997820195ed3e848727e9a26d02772c20659` |
| 35 | trigger | `platform_actor_audit_events_immutable` | `platform_actor_audit_events` | 175 | `a8c427634aae2f17b2daa856e1dd4657668726449b1b59806f07e8eac9f7d691` |
| 36 | trigger | `platform_actor_audit_events_retained` | `platform_actor_audit_events` | 173 | `1b6f6fdb420d820b145496403e131647bf448294e9f946a9be7314324b2f5410` |
| 37 | trigger | `platform_org_admin_action_grants_birth_exact` | `platform_org_admin_action_grants` | 245 | `26ec6b006ef76f67ef33391560bdf973fc3d81ae5f36ba61e3fa061cd65de811` |
| 38 | trigger | `platform_org_admin_action_grants_select_revision_exact` | `platform_org_admin_action_grants` | 666 | `31f899cd6cc906dead4354e0741371b9f3c4603e2f0b98d7ab8fdefde25b2e9a` |
| 39 | trigger | `platform_org_admin_action_grants_no_replace` | `platform_org_admin_action_grants` | 655 | `65103e5fae41d94025d39e47d47f6d0611f76801379188254a52b6b35910e040` |
| 40 | trigger | `platform_org_admin_action_grants_retained` | `platform_org_admin_action_grants` | 199 | `93e0989a66ca360cac52b2212b5615d6be8c5a93830690dfe3b64bb06d18fb5b` |
| 41 | trigger | `platform_agent_admin_action_grants_birth_exact` | `platform_agent_admin_action_grants` | 488 | `fb0f5d1f18c4c5870d0482f7a559768a2c21b9fcffa8e761d9eb5364daa085e3` |
| 42 | trigger | `platform_agent_admin_action_grants_select_revision_exact` | `platform_agent_admin_action_grants` | 729 | `88a65d2265a5613b6a247a3fcf475de27e791ab3f8aa735db49824f8d4252dbd` |
| 43 | trigger | `platform_agent_admin_action_grants_no_replace` | `platform_agent_admin_action_grants` | 725 | `7b04c2dccb9918bcec97ebbe0ee3779f92c423437c7041234c960457c100181f` |
| 44 | trigger | `platform_agent_admin_action_grants_retained` | `platform_agent_admin_action_grants` | 196 | `2d369ecd106f19df0653c3772bd249573b7285180c3d35a840522baffbba5090` |
| 45 | trigger | `web_conversations_birth_exact` | `web_conversations` | 527 | `43718fc33d660e4650edaac8c29b0ee64c644c0221d926e4ece2d8c814a8c13c` |
| 46 | trigger | `web_conversations_select_revision_exact` | `web_conversations` | 582 | `8b831ec85db2b12eac4206db6a28175e225982a7274c4265e91198bcfe48bb4c` |
| 47 | trigger | `web_conversations_no_replace` | `web_conversations` | 551 | `570b7badddd1b4d72a72345f7a8fad852edccdbcb54558827c3526d1fadc4adc` |
| 48 | trigger | `web_conversations_retained` | `web_conversations` | 161 | `b6508162603988af93437e8d071b8642d71c9aeac18bd8c57c8fe2a63f6552dd` |
| 49 | trigger | `web_conversation_agents_birth_exact` | `web_conversation_agents` | 1364 | `7b0c2ca016d6ea4e38f4383f5e223ed7d9973fb14527a7eafd57c32ab7fccff1` |
| 50 | trigger | `web_conversation_agents_select_revision_exact` | `web_conversation_agents` | 662 | `ce7efea5a7e23f650ac53d925b8d42288d22fd4659d44122b92c7bd7a998aa7e` |
| 51 | trigger | `web_conversation_agents_no_replace` | `web_conversation_agents` | 642 | `067025be2b211428db8d57a8dfb63a0099f1989df854f7d74d52251eae98b6a3` |
| 52 | trigger | `web_conversation_agents_retained` | `web_conversation_agents` | 175 | `3bb13b0025ed575d1d39a7d55d1fc4fa9549019f38df580891bf6e1fb2efd7b4` |
| 53 | trigger | `web_interaction_action_grants_birth_exact` | `web_interaction_action_grants` | 1293 | `39361121e08dde170c59635de139d53ef30029bfc689b78b60586ff3b8db8596` |
| 54 | trigger | `web_interaction_action_grants_select_revision_exact` | `web_interaction_action_grants` | 957 | `3af783e040974cced851fb6ad0241030442340c29e2e412c27180eae6bfad1b6` |
| 55 | trigger | `web_interaction_action_grants_no_replace` | `web_interaction_action_grants` | 963 | `5fcd69dc5c34a91f81e943b73f515474f7a38bb47b44e72a24aa85de8b532ee3` |
| 56 | trigger | `web_interaction_action_grants_retained` | `web_interaction_action_grants` | 186 | `0a2a2261a10ddcd65cf81645451176d8dc74a34967e7edd00ae16b108c7584da` |
| 57 | trigger | `platform_org_admin_action_grant_revisions_birth_exact` | `platform_org_admin_action_grant_revisions` | 3569 | `fe35e62dcae98861ecb75e52a89ae242558f928ec69bcaedd35b97a8a130cf0a` |
| 58 | trigger | `platform_org_admin_action_grant_revisions_no_replace` | `platform_org_admin_action_grant_revisions` | 1172 | `66573f9f40ee1af4fd9986e58415cb12fd6cf5f87cff1cfb3783c83a2da1b49a` |
| 59 | trigger | `platform_org_admin_action_grant_revisions_immutable` | `platform_org_admin_action_grant_revisions` | 219 | `97644d5577ae48496dfbd6ad585ec2cc788a60d14f35640e49d1218f4a6744e4` |
| 60 | trigger | `platform_org_admin_action_grant_revisions_retained` | `platform_org_admin_action_grant_revisions` | 217 | `c23fdd9a0f89d151865042227180bffcccfda91f9bcf8ded03aed035f716cf85` |
| 61 | trigger | `platform_agent_admin_action_grant_revisions_birth_exact` | `platform_agent_admin_action_grant_revisions` | 3303 | `b452ec3328e5b818cce9483bf17e4f8357fb947d34a9d5bbe0cdbfadbb81335b` |
| 62 | trigger | `platform_agent_admin_action_grant_revisions_no_replace` | `platform_agent_admin_action_grant_revisions` | 1101 | `7cccad50f1026b47ab1ed8d5c6c7dad40f3b92afa97511879408ea549149bdbe` |
| 63 | trigger | `platform_agent_admin_action_grant_revisions_immutable` | `platform_agent_admin_action_grant_revisions` | 216 | `dee5ca2ea6b89edf1bdf40da3107c1a3385b860731e428dfcec552149b3898a0` |
| 64 | trigger | `platform_agent_admin_action_grant_revisions_retained` | `platform_agent_admin_action_grant_revisions` | 214 | `51e93f25f7907a8f683c724955147f34e61f75886f2a40e6f7d1f04aa9fa4274` |
| 65 | trigger | `web_conversation_revisions_birth_exact` | `web_conversation_revisions` | 2670 | `a7e0c2afecfc8ee2dfabe910ae555445d8b65b523a415a18460ce1d8917aaa3e` |
| 66 | trigger | `web_conversation_revisions_no_replace` | `web_conversation_revisions` | 927 | `1021e3198f741d35431b6018283cf4268f08c7a41607d8041bb21bd73b6fa617` |
| 67 | trigger | `web_conversation_revisions_immutable` | `web_conversation_revisions` | 181 | `596a139bbc0c74f3a2b67474f791523242e81ff14e4b3105870056e64267400a` |
| 68 | trigger | `web_conversation_revisions_retained` | `web_conversation_revisions` | 179 | `80265080ef4611d85fb09e510beda24720abe2a8f7f716db6794fa8c14deab84` |
| 69 | trigger | `web_conversation_agent_revisions_birth_exact` | `web_conversation_agent_revisions` | 3084 | `09d339655e2a0fe2598ca8b3ded025099ddc03f89556b6d410bdc4b7bea37c8e` |
| 70 | trigger | `web_conversation_agent_revisions_no_replace` | `web_conversation_agent_revisions` | 1018 | `5d78f2e2908b912a9817315a41d46a7e0ae355101776268363aa33594d91bc85` |
| 71 | trigger | `web_conversation_agent_revisions_immutable` | `web_conversation_agent_revisions` | 195 | `38e0c7d62075712bb8acf4b8d2a075700741616dbe75c9093f0c5d0217a6429c` |
| 72 | trigger | `web_conversation_agent_revisions_retained` | `web_conversation_agent_revisions` | 193 | `847b0c50b8b23abb295f378b83342d7cc2b4ef49286ec1232bceae6d8f60cfc3` |
| 73 | trigger | `web_interaction_action_grant_revisions_birth_exact` | `web_interaction_action_grant_revisions` | 4032 | `9b8fffd24dc3dbac1268201e28c149ae1a7768b568acb960335fc542447f312d` |
| 74 | trigger | `web_interaction_action_grant_revisions_no_replace` | `web_interaction_action_grant_revisions` | 1339 | `d0712871f7b89a5bcf552fd98a98699028b696ff826608319fb61434e18d9f52` |
| 75 | trigger | `web_interaction_action_grant_revisions_immutable` | `web_interaction_action_grant_revisions` | 206 | `071c399f20c2de13cd152fa522fd982a1cbe73f6b27be183fa9ad0e9479ac04e` |
| 76 | trigger | `web_interaction_action_grant_revisions_retained` | `web_interaction_action_grant_revisions` | 204 | `06830eb62d8320d31a40a385448fb328a43cb74de1329f270e68ef7a45f6e546` |
| 77 | trigger | `platform_agents_birth_exact` | `platform_agents` | 2289 | `dbd04a2ea49dd7e3d24c9b4eafaff291c043f7afcc7428334066a9533218dc23` |
| 78 | trigger | `platform_agents_update_exact` | `platform_agents` | 1486 | `e4a28ec8e036e86b87cf20f8fec5f67a292d348f4893897b6ec818cc6fa06f3a` |
| 79 | trigger | `platform_agents_no_replace` | `platform_agents` | 569 | `1e9c20c2345ab3fa50b9746878859ded4f57158272a820dc0dd5470fa01013b5` |
| 80 | trigger | `platform_agents_retained` | `platform_agents` | 137 | `60417dd560eb6bf45f2e63fdc3836292c8d399f036f2d93885473e79b39ecbff` |
| 81 | trigger | `platform_sessions_birth_exact` | `platform_sessions` | 2354 | `8a968ea6432968b31048e26c1af8c93d7a0256965b93c8d591b64452c1e1a51a` |
| 82 | trigger | `platform_sessions_update_exact` | `platform_sessions` | 172 | `878a6470cb21860419f07376f8145429d16b031ea84f226aab56823238bc4c37` |
| 83 | trigger | `platform_sessions_no_replace` | `platform_sessions` | 540 | `1c437779d972c106801a3805fc3f94c181fc625d59dea9d5147c4a4daa4157d0` |
| 84 | trigger | `platform_sessions_retained` | `platform_sessions` | 143 | `c4400878a90c50fdbfbf90f6602f732dc36516b8d4fa6df6464877ccf625c114` |
| 85 | trigger | `web_session_bindings_birth_exact` | `web_session_bindings` | 2648 | `9a68ff7a6e85e881e8c2892b1e74b7a16f79ea637afc95bd3d69be0b7e8c30cc` |
| 86 | trigger | `web_session_bindings_no_replace` | `web_session_bindings` | 535 | `d406e5a2c125debd3e1df09ee8a41d446374062baf4b075be240725c500751ba` |
| 87 | trigger | `web_session_bindings_immutable` | `web_session_bindings` | 159 | `d1e95dbc8283dfc056c816d27922325ea02ca3e002e54048533265b31fcdeef7` |
| 88 | trigger | `web_session_bindings_retained` | `web_session_bindings` | 157 | `3dcf945caa04e3c135e644d2a473d81fce23623b1e5543b852f99f8ef6239cd2` |
| 89 | trigger | `web_session_bindings_session_authority_complete` | `web_session_bindings` | 3038 | `6ce5cd7acb65e5f0afc52a5fa655be89909239fa56ef1bf2f1b497df388c0b6a` |

A fresh independent Python extractor parsed the current source fence rather than this table, recovered exact
ordinals 1..89, and compared each `(ordinal,type,name,table,UTF8-byte-count,bare-SHA-256)` tuple with the 89
displayed rows. It reported `objects=89 manifest_rows=89 mismatches=0`; the existing Node extractor independently
reported the same complete vector.

### 13.2 Dual-driver raw installation result

The same independently extracted 89 strings were executed in ordinal order in fresh in-memory databases with
`PRAGMA foreign_keys = ON` and one `BEGIN IMMEDIATE` / `COMMIT` transaction. The comparison was exact
string equality over `(type, name, tbl_name, sql)`, not normalized SQL:

```text
DatabaseSync:  objects=89 tables=17 indexes=1 triggers=71 sqlite_rows=89 raw_exact=89 mismatches=[]
better-sqlite3: objects=89 tables=17 indexes=1 triggers=71 sqlite_rows=89 raw_exact=89 mismatches=[]
first=web_registry_request_key_profiles
last=web_session_bindings_session_authority_complete
```

Each driver was then rerun in 89 fresh databases. A caller-owned sentinel table and row were committed before
the fragment transaction; run `n` executed objects 1..`n`, injected a throw immediately after ordinal `n`,
and rolled back. Every run left zero of the 89 R objects and preserved the caller sentinel:

```text
DatabaseSync:  injected_after_ordinals=89 zero_R_objects=true caller_parent_preserved=true
better-sqlite3: injected_after_ordinals=89 zero_R_objects=true caller_parent_preserved=true
```

This proves clean installation, exact SQLite preservation, and caller-transaction rollback behavior for the
displayed schema bytes. Semantic row matrices and reopen remain separate required gates.

### 13.3 Named CHECK spans and assertion-parent singleton payload

Let `S` be object 3's exact raw SQL bytes. The source's closed quote-state scanner and an independent Python
five-state scanner both found exactly one balanced occurrence of each selected named CHECK, rejected comments
during scanning, and hashed the bytes after `CHECK (` through the byte before its balanced closing `)`.
They independently reproduced:

| Item | Bytes | SHA-256 |
|---|---:|---|
| `S = platform_actor_assertions.sql` | 11,211 | `fdaa29791384f7f07fbdc8f6634196bf29ae13d6cded7c36dd2d59f810dbe29c` |
| `platform_actor_assertions_action_target_scope_matrix` predicate | 1,843 | `5930d8a65a4d6d87dd97ad077ee869959418b0b254a9f4a7faf3d268f61df515` |
| `platform_actor_assertions_retained_policy_revision_matrix` predicate | 1,888 | `1e7263d4c80550516574e49dfd5672071f5f01796a4c0923a04e71c794777373` |
| `V = vector([text("table") || text(name) || text(table) || frame(S)])` | 11,290 | `bf4c187e148364a6123409fdd65af3ce0a8af165af05f164291efac1a94a9880` |

For `V`, both encoders used unsigned u32 big-endian lengths, `text(x) = frame(UTF8(x))`, and
`vector(items) = u32be(items.length) || frame(items[0]) || ...`. The observed length satisfies the selected
identity exactly: `11,290 = 79 + 11,211`. The bound parent-key record remains the singleton physical key
`platform_actor_assertions_pk` over `assertion_id / TEXT / BINARY / NOT_NULL`, timing `IMMEDIATE`.

Two encoders with separately hard-coded literals also encoded the accepted base-six-plus-two constraint
signature vector in exact field order. Node and Python agreed on `count=8` and `bytes=1,903`; their complete
bytes and diagnostic SHA-256 were identical. This diagnostic binds the working eight-signature vector only:
it is not a future `R_ASSERTION_PARTITION` record digest, which cannot exist before the required stable source
and root fields exist.

A fresh post-correction extraction executed the displayed `assertRegistryAdminPolicyV12Schema` rather than a
look-alike scanner. The exact installed baseline passed on both drivers. With `writable_schema` used only by
the research harness to replace the assertion table's raw catalog SQL, every normalization-equal illegal
exterior rejected and no mutation of an R data row occurred:

```text
DatabaseSync:  baseline=true leading_SP/HTAB/LF/BOM=4/4_reject trailing_SP/HTAB/LF/FF=4/4_reject semicolon/semicolon_ws=2/2_reject
better-sqlite3: baseline=true leading_SP/HTAB/LF/BOM=4/4_reject trailing_SP/HTAB/LF/FF=4/4_reject semicolon/semicolon_ws=2/2_reject
```

The same freshly extracted source scanner, exposed by the harness without changing its logic, rejected 31 of
31 accepted-G5 attack families: NORMAL-state line/block comments; name or complete-prefix spoofs in each
quote state; doubled `]]`; unnamed, zero, duplicate, and differently spaced named elements; a token after the
CHECK close; every unclosed quote/comment/parenthesis shape; an empty element; leading, trailing, semicolon,
NUL-tail, and appended-second-CREATE exteriors. One positive containing nested
parentheses, escaped single/double/backtick bytes, bracket quoting, and comment-like inert quoted bytes was
accepted. The two baseline captures remained byte-identical at 1,843 and 1,888 bytes with their displayed
hashes. Separately, the actual schema assertion rejected a normalization-equal interior-whitespace mutation
because its captured named-CHECK predicate differed. The scanner correction therefore changed only the
executable-parent binding, not either baseline predicate.

The post-ordering-fix harness then opened each driver without any prior TEMP object or
`sqlite_temp_schema` read. Before installation `main.pragma_database_list()` returned only `main`; after the
89 objects were installed, the actual schema assertion passed, materialized only the read-only TEMP catalog,
and returned with exactly `main,temp`. `total_changes()` was identical before and after the assertion. The
same extracted function produced these fail-closed results:

```text
DatabaseSync:  fresh_main_only_pass=true final_main_temp=true zero_dml=true temp_exact_mixed_phase_type=12/12_safe complete_aux=2/2_reject main_shadow=4/4_reject
better-sqlite3: fresh_main_only_pass=true final_main_temp=true zero_dml=true temp_exact_mixed_phase_type=12/12_safe complete_aux=2/2_reject main_shadow=4/4_reject
```

The before-install TEMP cases deliberately ran the assertion before main installation: TEMP collision must
win deterministically over the later missing-object result. The after-install cases used the complete exact
main inventory. In both positions, case-varied owned table, trigger, and view names rejected at the first TEMP
scope read. In the full publication-order replay, a pre-install view poison made trigger installation fail and
the caller rolled back all R objects; it did not bypass the assertion. The complete attached database rejected
only after the TEMP read had established `main,temp,plausible`, while main
`pragma_database_list` shadow variants rejected before any table-valued pragma call. No assertion path
installed, repaired, or removed an object.

### 13.4 Conversation birth and selector-CAS semantics

A DB-role-neutral fixture installed the displayed 89 schema objects over minimal external parent tables, enabled
foreign keys, and exercised the complete Conversation graph in one `BEGIN IMMEDIATE` transaction at each step.
This fixture validates schema behavior only: it does not select an owner for any DB role, freeze an
implementation statement, or claim the future role's SQL byte placement.

The birth transaction inserted one mutually closing write operation, actor assertion, audit event, selector,
and revision. The accepted selector/revision was exactly `ACTIVE / 1`. A second transaction carried
`expected_revision = 1`, selected revision 2 once, and inserted the opposite status `REVOKED`. A simulated
stale contender retained `expected_revision = 1`; its selector compare-and-swap affected zero rows and the
whole graph transaction was rolled back. Finally, a revision-3 transaction attempted to retain `REVOKED`;
the revision trigger rejected the non-transition and rollback restored selector revision 2. Both drivers
produced the same result:

```text
DatabaseSync:  birth=ACTIVE/1 cas_changes=1 current=2 stale_changes=0 same_status="Registry Web conversation revision birth is not exact" revisions=2 operations=2 fk_violations=0
better-sqlite3: birth=ACTIVE/1 cas_changes=1 current=2 stale_changes=0 same_status="Registry Web conversation revision birth is not exact" revisions=2 operations=2 fk_violations=0
```

The retained counts prove that neither failed contender leaked its operation/assertion/audit prefix. The
zero-row stale result is evidence for the required selector CAS invariant, not evidence that a particular
future writer statement or role boundary has already been chosen.

### 13.5 Trigger, selector, and revision schema-only adversarial matrix

A separate current-byte harness enumerated the exact 71-trigger manifest. To isolate trigger reachability, it
deliberately disabled foreign-key enforcement and enabled `ignore_check_constraints` only while injecting
minimal typed prestate rows; those rows are not claimed to be complete valid graphs. Both drivers rejected all
88 DML attack cases and observed the exact displayed RAISE text for attribution only; neither harness nor
annex treats that text as an API result or classifier input:

```text
DatabaseSync:  trigger_manifest=71/71 exact sole_RAISE_reached=71/71 DML_attacks=88/88_reject
better-sqlite3: trigger_manifest=71/71 exact sole_RAISE_reached=71/71 DML_attacks=88/88_reject
```

The integrated retention replay injected one typed prestate row in every R table under the same deliberate
FK/CHECK prestate bypasses, then repeated four trigger attacks against all seventeen targets with
`recursive_triggers=OFF` and `ON`: `INSERT OR REPLACE`, `INSERT OR IGNORE`, same-value `UPDATE`, and `DELETE`.
All `17 * 4 * 2 = 136` attempts per driver aborted, and every retained-table count stayed byte-for-byte at its
pre-attack value after savepoint rollback. These two matrices prove trigger reachability and retention only;
the separate foreign-key-on complete-graph fixtures in sections 10.1 and 13.4 supply validity evidence.

Finally, a family-generated schema fixture exercised the five selector/revision pairs without selecting a DB
role or freezing future writer SQL. Per driver, ten of ten selector births and thirty of thirty selector
CAS/update cases produced the required current-revision invariant. Twenty-five of twenty-five immutable
revision cases covered revision-one birth, dense successor, opposite-status transition, same-status rejection,
and skipped/gap rejection across all five families. These tests close the displayed schema arithmetic and
trigger invariants only. Section 13.6 separately closes the lifecycle-neutral signed-64 guards; future writer
fault cutlines, races, and role-owned SQL remain separate gates.

### 13.6 Full-valid arms and lifecycle-neutral exhaustive mutation matrices

A fresh fixture committed the current source under `foreign_keys=ON` and CHECK enforcement on both drivers
with `recursive_triggers=OFF` and `ON`. Each of the four settings contained all seventeen R tables, represented
all nine distinct O arms, all nine matching E kinds, and all nine sole-F kinds, and ended with an empty
`PRAGMA foreign_key_check`. The committed graph had fourteen O rows, fourteen E rows, and seventeen A rows.
Those A rows covered all twelve accepted conceptual shapes: ten non-policy actions plus both
`INTERACTION_POLICY_MANAGE` retained-revision shapes, `PNN` and `PPN`. The three non-write actions were a
subset of those committed rows. This is the positive full-valid credit; none of the bypass-injected
isolation fixtures below substitutes for it.

Separate exact shape enumerators ran in the same four driver/recursive settings. The A scope matrix ran
`264 * 4 = 1,056` cells: eleven accepts and 253 rejects per setting, or 44 accepts and 1,012 rejects total.
The retained-revision matrix ran `88 * 4 = 352` cells: twelve accepts and 76 rejects per setting, or 48 accepts
and 304 rejects total. The O arm matrix flipped each of 27 nullable arm columns across all nine fact kinds:
`9 * 27 * 4 = 972` of 972 mutations reached the exact incomplete-arm RAISE. Required sole-F nulling rejected
`9 * 4 = 36` of 36 at the table CHECK, and four of four wrong-authority O births rejected. The E arm matrix
flipped each of seventeen nullable arm columns across all nine audit kinds: `9 * 17 * 4 = 612` of 612 rejected
at the table CHECK with real referenced-key stubs. The 612 E cases are table-arm evidence only and receive no
trigger-attribution credit.

The broader changed-byte correlation replay began from the actual committed full graph and preserved it after
every savepoint rollback. It completed 428 of 428 expected outcomes across the four settings:

```text
O=52/52  A=100/100  E=240/240  F=36/36  total=428/428
```

For O, each setting changed thirteen envelope fields. Wrong `org_id`, `application_id`, `installation_id`,
`auth_session_id`, `actor_id`, executor service, and committed time gave seven exact birth rejects; wrong
`fact_kind` gave one completeness reject; wrong authorizing action, issued time, and expiry gave three CHECK
rejects. Changing only `canonical_request_bytes`, then only `canonical_request_digest`, produced the two
intentional statement accepts per setting: the R schema retains those values opaquely. Each fresh O lacked its
deferred A/E/F children and was rolled back before outer closure, so the eight opaque accepts prove statement
opacity only, not a complete-graph commit.

For A, 25 changes per setting all rejected: seventeen O-to-A reverse-id, scope, auth-session, action,
Agent/Session/conversation, prestate, trace, or time mismatches reached the exact actor-fact-closure RAISE;
eight authorization-plane, matched-subject, authorization-revision, or retained-revision mismatches reached
the exact assertion-birth RAISE. For E, all sixty changes per setting reached the exact audit-birth RAISE:
nine common reverse-id/action/org/actor/service/trace/time correlations plus 51 required arm values across the
nine audit kinds. Each E case first created a fresh valid O and A under FK/CHECK enforcement.

For F, seven of the nine wrong reverse ids per setting targeted R-owned final rows and reached their exact
birth or authority guard. Configuration and asset versions are external parents: changing those two external
parent reverse ids is intentionally not guarded by an R trigger. Their statements succeeded, the corresponding
O deferred foreign key failed at outer `RELEASE`/`COMMIT`, and rollback restored the graph. The latter eight
statement accepts therefore receive deferred-closure credit, not R-trigger credit.

The formal trigger grid covered all 43 conditional triggers with one positive and one negative outcome and all
28 unconditional triggers with a negative outcome: `(43 * 2 + 28) * 2 drivers * 2 recursive settings = 456`
of 456 cells. The targeted-birth subset was eighteen negative INSERTs per setting, or 72 total; its candidate
INSERTs ran with FK/CHECK enforcement on, while support rows needed to isolate otherwise shadowed birth guards
were bypass-injected. The final 24 positives were the five selector increments and one Agent configuration CAS
across the four settings. Their attempted UPDATEs also ran with enforcement on and observed the new values
before rollback, but their supporting revision/closure prestate was bypass-injected. These 96 cells are
trigger-level evidence only, not full-valid committed-graph credit.

On the separate full-valid committed graph, changed UPDATE rejected 68 of 68 cases and UPSERT rejected 68 of
68. The seventeen primary-key plus 33 extra-UNIQUE spellings produced `50 * 4 = 200` of 200 rejects with no
row changed. Of those, 196 reached the table's exact no-replace RAISE. The four
`web_session_bindings(write_operation_id)` cells instead reached
`Registry Session authority graph is incomplete`: retaining the unique write operation while changing the
binding primary key breaks the exact O/A/E/Session authority graph, and that authority trigger executes first
on both SQLite versions. The result is rejection credit, not 200 no-replace-attribution credit.

An independent table/index-only isolation replay covered all nineteen exact `DEFERRABLE INITIALLY DEFERRED`
signatures: eleven O-to-A/E/F edges, assertion-to-conversation, five selector-to-revision edges,
Agent-to-configuration, and Session-to-binding. In each of the four settings, the candidate INSERT succeeded
with FK/CHECK enforcement on, every other non-null child reference matched injected support, only the selected
parent key was absent, and `COMMIT` failed the FK. The resulting 76 of 76 failures are deferred-FK evidence
only; the support prestate was bypass-injected and the tables/indexes-only fixture grants no trigger credit.

Finally, all five selector maximum-revision guards rejected in twenty of twenty driver/recursive cells. The
Agent next-configuration maximum and row-version maximum guards rejected in eight of eight cells after
disclosed prestate injection, with enforcement on for the attempted update. A natural `OLD.next + 1` at the
signed-64 maximum becomes a REAL value and STRICT typing rejects before the BEFORE trigger; exact Agent-RAISE
credit is therefore limited to integer-valued updates that actually reach the explicit `OLD = max` guard.
These matrices close only lifecycle-neutral schema behavior. Writer fault cutlines, races, reopen behavior,
provider lifecycle, DB-role ownership/SQL placement, and the held 04/05/06 caps remain uncredited.

## 14. Aggregate-glue derived evidence (working; glue bytes only)

The section-12.3 source was independently extracted, transformed as TypeScript, and executed without source
substitution. Stub providers exposed only their selected own data methods. The observed result was:

```text
null_prototype=true frozen=true keys=[assertAllStoredActorFactsExact]
success_order=asset>config>R
detached_receiver_rejects=true copied_receiver_rejects=true proxied_receiver_rejects=true
cross_factory_receiver_rejects=true
inherited_surface_rejects=true fail_fast_after_asset_then_config=true
strict_TypeScript_diagnostics=0
```

The per-factory private receiver set rejects a genuine aggregate receiver created by a different factory;
module-global provenance is insufficient. The public input-surface rejection is deliberately only a
programming-error check and does not authenticate any foreign provider. Object-identical asset/configuration/
R-local injection, no wrapper/proxy/alias mediation, and B4's single aggregate-only call remain obligations
of the future exact-composition source and are not claimed by this local execution.

## 15. DB-independent B7 derived evidence (working; not the complete B7 gate)

The current section-12.2 key schedule, verifier, write-MAC, and cursor-MAC functions reproduce every byte of
the pre-existing vectors A and B in sections 8.4-8.5, including all six derived keys, both verifier HMACs,
both write HMACs/tokens, and both cursor HMACs/tokens. This is only a regression baseline; those arbitrary
claim vectors do not substitute for semantic route/cursor vectors.

### 15.1 Three semantic cursor positives

The following vectors use root A, `org-alpha`, `app-console`, `ins_` plus 22 `A`, `was_` plus 22 `B`,
`act_` plus 22 `C`, issue time `1700000000000`, and expiry `1700000900000`. Node executed the extracted
source codec; an independent Python stdlib u32/u64/HKDF/HMAC encoder reproduced each byte, hash, and token.

```text
tag 01 ADMIN_AGENT_LIST
scope = empty; page_size = 50; last_binary_id = agt_ + 22 D
claims[178] sha256=b21a8955de9d13635646191399e6d596e04389520d3ffa593fec79afc5f7f42a
rcu1_AQEAAAAJb3JnLWFscGhhAAAAC2FwcC1jb25zb2xlAAAAGmluc19BQUFBQUFBQUFBQUFBQUFBQUFBQUFBAAAAGndhc19CQkJCQkJCQkJCQkJCQkJCQkJCQkJCAAAAGmFjdF9DQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDAAAAAAAAAAAAAAAyAAAAGmFndF9EREREREREREREREREREREREREREREAAABi8_laAAAAAGLz_MjoA.PprJiZmQIcm4788n5CpbudmDtZ41C7btLVYWEfZ0BLU

tag 02 AGENT_SELECT
scope = F(cnv_ + 22 E); page_size = 1; last_binary_id = agt_ + 22 F
claims[208] sha256=fc508b5ca47b2e9db3e371e10c7da8c1733274c9a1b72b1fda9bdb880ab5312f
rcu1_AQIAAAAJb3JnLWFscGhhAAAAC2FwcC1jb25zb2xlAAAAGmluc19BQUFBQUFBQUFBQUFBQUFBQUFBQUFBAAAAGndhc19CQkJCQkJCQkJCQkJCQkJCQkJCQkJCAAAAGmFjdF9DQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDAAAAHgAAABpjbnZfRUVFRUVFRUVFRUVFRUVFRUVFRUVFRQAAAAAAAAABAAAAGmFndF9GRkZGRkZGRkZGRkZGRkZGRkZGRkZGAAABi8_laAAAAAGLz_MjoA.XZ1LZ-ddkpYmQidj_UwVfdahkFXJnd7EsTnOngw4Fso

tag 03 SESSION_LIST
scope = F(cnv_ + 22 E) || F(agt_ + 22 G); page_size = 100; last_binary_id = ses_ + 22 H
claims[238] sha256=6859fa288dcff619f4bb309c2a31bd156798efc27f41980897d9b1be3684d07e
rcu1_AQMAAAAJb3JnLWFscGhhAAAAC2FwcC1jb25zb2xlAAAAGmluc19BQUFBQUFBQUFBQUFBQUFBQUFBQUFBAAAAGndhc19CQkJCQkJCQkJCQkJCQkJCQkJCQkJCAAAAGmFjdF9DQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDQ0NDAAAAPAAAABpjbnZfRUVFRUVFRUVFRUVFRUVFRUVFRUVFRQAAABphZ3RfR0dHR0dHR0dHR0dHR0dHR0dHR0dHRwAAAAAAAABkAAAAGnNlc19ISEhISEhISEhISEhISEhISEhISEhIAAABi8_laAAAAAGLz_MjoA.VYUDSKeui8WirT9vcJ4j0nbkQDCvihNmmEMLiuyQgDA
```

All three tokens accepted twice under identical bindings. For every tag, exact-expiry, wrong scope, wrong
page size, cross-root MAC, a canonical MAC-segment character change, truncation, and unknown tail produced respectively
`CURSOR_EXPIRED` or `INVALID_CURSOR`. The derived maximum semantic claim uses 1,024-byte org/application
ids plus tag-03 scope: `claims=2,266`, claims base64url `=3,022`, complete token `=3,071`; it accepted, while
one extra token character failed preflight as `INVALID_CURSOR`. Current-authorization loss and reader DML/
keyset behavior remain reader-integration gates.

### 15.2 Captured-input, Unicode, and random-id boundaries

The extracted section-12.2 bytes were transformed as TypeScript and exercised directly. The byte-view tests
used an exact built-in view, an ordinary subclass, a Node-crypto `Buffer`, shared and resizable backing stores,
and a view detached through a transfer. The descriptor tests used frozen null-prototype DATA records plus an
extensible record with otherwise exact descriptors, accessor, extra-key, reverse-order, and ordinary-prototype
variants. A hostile exact-prototype view supplied its own `constructor[Symbol.species]` that returned the
producer view; the intrinsic-constructor/intrinsic-`set` copier ignored it. The observed result was:

```text
copy_before_use=true species_copy_isolated=true id=rwo_AAECAwQFBgcICQoLDA0ODw
node_crypto_buffer_normalized=true subclass_reject=true shared_reject=true resizable_reject=true detached_reject=true wrong_length_reject=true unknown_kind_reject=true kind_coercion_callbacks=0
descriptor_exact=true extensible_reject=true accessor_reject=true extra_reject=true order_reject=true prototype_reject=true
nfc_nfd_distinct=true bom_preserved=true lone_surrogate_reject=true nul_reject=true unknown_tail_reject=true
root31_reject=1 root32_accept=true root33_reject=1 post_capture_root_mutation_isolated=true verifier_binding_changes=true
```

The Node-crypto exception is boundary-local: `randomBytes(16)` and the purpose-owner raw32 `digest()` result
are normalized immediately to exact owned `Uint8Array` storage with no Species dispatch; ordinary subclasses
remain rejected, and the public two-argument acceptor request view remains exact-only. The composed/decomposed
pair proves that the codec does not normalize Unicode; BOM preservation and strict surrogate rejection prove
the selected scalar UTF-8 behavior. These checks cover local primitive boundaries only. The root check proves
captured-length/copy behavior and that changing the bound organization changes the verifier; it does not
select or expose a production root adapter. These checks do not replace the still-required eleven-issuer/
one-acceptor provenance, preflight, MAC, and semantic-route evidence.

### 15.3 Eleven positive request/fact/claims codec triplets

Node executed the extracted source encoders/parsers and `validateClaimsMatrix`; an independent Python stdlib
implementation encoded the same primitive grammar without importing or translating the TypeScript. Both used
`org-alpha`, `app-console`, `service-registry`, canonical 26-byte ids filled by their kind letter, actor subject
`ACTOR / "" / act_A...`, authorization revision 1, issue `1700000000000`, and expiry `1700000300000`.
Routes 09/0a/0b carried respectively the required one/two/three retained policy revisions. The purpose-route
opaque inner samples were `{}`, `01 02 03`, and `04 05 06`; this proves only R's outer framing and expressly
does not claim purpose-owner inner canonicality.

Every Node triplet parsed, re-encoded byte-identically, and passed the three-way route/action/fact/scope/
revision matrix. Python independently reproduced every byte count and SHA-256:

| Tag | Request bytes / SHA-256 | Fact-identity bytes / SHA-256 | Claims bytes / SHA-256 |
|---:|---|---|---|
| `01` | 61 / `59fbf6a931f7bc35ec5e655fd4f157123651df82d9f524eae83727e12836f631` | 213 / `0715e64f0860b53dd7385c34ea2bb902b6d920581f211b3ba896c9fa0035757b` | 524 / `d6d481365e5948d20e84858c849e00bbb5fa1840355d75d874680b3c514ac0d9` |
| `02` | 125 / `5136d1a36229a9f4053047e9b9f6f518455578ad4fa118bb980ba384164d5b53` | 263 / `5f498c6b720908cb06688e67908098723fae2252edef667a873133549c77a269` | 567 / `1382c5a1a4ce376d1a1902e0a2386e16891b2d77404e890ffbb74e05fb6b4dc1` |
| `03` | 159 / `d35ff63e218bfa557ddc9744d790ce7cac6449e3605aec67ac82e11379015a7e` | 297 / `a578390ab645d696c861d76219c2a2f0ae65d818391e20791684f7eb6b5e5d49` | 635 / `08298b3543f8901522e4a4b8bd88792c73c65c3955dc774776973c97339089fa` |
| `04` | 101 / `92e0629cf1d24b5a18ad73adcbcf96a53f8c32bd349148673510e584d9f56957` | 311 / `9df995e599592f8c9547daa6bb2fe88179a902c853a30247b97dab66ec30ce0f` | 632 / `cd9dc4fe7813a84189291b83b3cb6c3a62300003e3e049b3db477fb27cf3eb48` |
| `05` | 94 / `6947d670db301e6f339b54c410d74c587939f26fab963d3788dbb99e789b280f` | 297 / `34381fd89f6f40c3b590c4fd61713d518f9b8c3be6b582d2eadaf9890b202f1f` | 609 / `ef3c732a2d1504930fa8addf044a3bc08a4bcc2b4563deded59d1756df43755e` |
| `06` | 94 / `0a411c895e212c991001d6dcbabe73f4fb92eabe4562ac3dc3a0fa65b00eb967` | 289 / `0b6a3b004e3ab2cd104ce280f99c55d00ff78d9ea29e72ecbe85a0db61ce8f63` | 601 / `db2f5c02c411bb94263eee7c8e42816b8fc2292a82b59cf744d7bc10784dd020` |
| `07` | 55 / `e45e479d79ca783a1f4d12ea5067f19a2b3a9175433f4afb466f70576af3bebb` | 220 / `2a73f8004fb8ba997151525050982aded6e91799f5fa5542f278e75d8ac765bb` | 599 / `1f4b91fb18db8cb7b4077ea7caf9c0a861259ce1e1f4f7dc49522a3c8394c2e0` |
| `08` | 108 / `ebd57d14c2f8ac0a819ec568d1aeda893147120694cf5e50f18ec30fd96d4a38` | 247 / `4a02e4d168c195f1f0b9c29efa09fb8aad509462c534f3248df67151b9f9732a` | 626 / `9d10df3010c636e1050e9561871386bfd4e4d94db99f9a1450a3109d4b019902` |
| `09` | 129 / `6742963a1c90aec7d88705118ccbe13a74f54d05bdb5437efe10d6231f7adf76` | 275 / `840ada580e9c50961729098dad9f516585d261602d5862fd0799946392ed7e31` | 696 / `464718a7da7ef963c31a243cf3883f1a81c53f5115a8ed6348a6cb84ed0ffe5e` |
| `0a` | 189 / `89aa23c4255d11932a8ec054be0d2e10bf6ddc1f661bb26aeb09a88a9c34f8c1` | 344 / `31a864c7cd2c9198bba4bf2d719bb2262ef9a550541bfa33c17a2edac8d8f249` | 764 / `5d7528f3e5c4ffdd0e07db0d22d7409bb22ab5c5919b5f70fcbfd26efd782f5d` |
| `0b` | 120 / `d41a597f922bc9987a45a99744e64037bcde009cf23ebaaaf6e39a60bdcf4865` | 389 / `14befd0e693bb5075656391b97d40ea1f92f6440ea2bced6d4d223b166566806` | 817 / `e4396fe59b075f3b1f4ef6a4effd6a4475805fe55c9f934b302d679dc0be52ad` |

Using vector-A root bytes `00..1f`, the extracted HKDF/write-token helpers and the independent Python
RFC-5869/HMAC implementation also agreed on each semantic triplet's complete handle. The token SHA is over
its ASCII `rwh1_...` bytes:

| Tag | Write MAC (hex) | Token chars | Token SHA-256 |
|---:|---|---:|---|
| `01` | `2dbfb5698b3cc88ea5165f4842cb4b5663be1574cda076c7b49b312560d8a226` | 748 | `6f1cac61676a842116aac2311a38c65eb3433495e8fe2086026bbe2f8ab7e5c6` |
| `02` | `3be7243ac15f87723e040810b6ba89a32c90cdae8ed5d900d538cc35dc87f83d` | 805 | `f8e7c2ec7f37350dcda289091eb33d0356e132ee896a63338e44be281ccdab73` |
| `03` | `71cbc557ff9fb8adc6b75b3ffc9e1726979b0b393beadef79184ace217957d6f` | 896 | `9fb32e4ec7cf00427c584bea71bc67f349d5cacf486e677ce4595eb1d4bb7c0b` |
| `04` | `c87b9ee7dfd19d6b8fd748551317400bd8bad6e745513079c89dbbc385825573` | 892 | `cd29f5a3941b020366d0f5690a8c824a2aa299c963e19d392fdf0c216018941d` |
| `05` | `4c7aec554e34b04c28eafa0cb75be83af7f3424e53279bc43ab0b0628372f269` | 861 | `046ed4824c42f3bab3c098cd021c8baa15520b6684c159aa2128a60bb4a80780` |
| `06` | `dfb64fcb9367ace051bb586cc55e0d69ab7c0641ecade9bc265f5cd1eb7f5c21` | 851 | `d151cc2fe4013f51f6a3400eea2e87be59664c3ac55b0bf2c6d3abc8afaafb4b` |
| `07` | `6706c053e5f4d3aea36c4b793250812da5645762b7cbd9df670d903b6a78080d` | 848 | `75699a9a9adc1ca8d90ec49824f10a17145aa3693a40222c493f7439ea38d0d6` |
| `08` | `b9e9083759029e8d69a724d8c36b43797e14142c36a4a5778f9ea27250b310fd` | 884 | `de7c58748bde3b9e341e5e627537f5f731e44b3b0c2a84b828b71661a0fac414` |
| `09` | `2c7c05b4f128441cf0f762bf80d83e7de77d4b3ad49d11d46040ae70c28373b5` | 977 | `5f497a2a7f0126cc390a5fe24067e1dc26dae805085245f6b15eaa5bd2b33299` |
| `0a` | `b2f14dd706b860b5679d860dce85a194322e3de6adcc428ca54ee3f36562b8c1` | 1,068 | `14e3869c15f84759314787d3b3c9c0518e6170a35910172c17b635d89b57300a` |
| `0b` | `68aea5dcbfd741ab0075988d9d08946d7b94c7784e8318329bf26d26bdcb432b` | 1,139 | `ac77491099045be2f89b7a5af1056fc0f811253feccfd516557c9924f012ecc8` |

These are codec and pure signed-token positives, not end-to-end issuer/acceptor positives. Boundary,
mutation, MAC-rejection, closure-fixed issuer, reusable acceptor, and producer-to-issuer dataflow gates remain
open until the API preimage is complete.

### 15.4 Matrix mutations and issue-record capture isolation

Each section-15.3 positive was then attacked independently at the parsed-matrix and raw-codec boundaries.
Changing the claims route tag, toggling the required Agent scope, or toggling the first retained-policy
revision rejected for all eleven tags. Removing the final byte or appending one unknown byte independently to
the request, claims, or fact identity also rejected for all eleven:

```text
route=11/11 scope=11/11 revision=11/11
request_truncated=11/11 request_tail=11/11
claims_truncated=11/11 claims_tail=11/11
fact_truncated=11/11 fact_tail=11/11
```

A second harness constructed the exact frozen null-prototype issue-record property set and invoked the
closure-tagged capture function directly. All eleven positives captured and validated; a one-bit request-
digest change and a different closure route both rejected for all eleven. After a successful return the
harness overwrote every producer-owned fact/request/digest view; all captured values remained unchanged:

```text
capture_positive=11/11 wrong_digest_reject=11/11 closure_route_reject=11/11 post_capture_producer_mutation_isolated=11/11
```

The follow-up adversarial harness rejected Web fact/claims application and installation mismatches before
canonical-fact comparison, rejected a non-frozen issue record with otherwise exact DATA descriptors, and
rejected runtime `NaN` cursor tags and numeric (non-`bigint`) page sizes as `INVALID_INPUT`. It also patched
`Uint8Array.prototype.slice` after module initialization and used a hostile own Species constructor; comparison
byte getters still returned distinct exact copies and producer mutation remained isolated. The request parser
retained the sole issuer-owned complete request as `parsed.encoded`; for an opaque purpose payload the payload
view shared that one buffer and no second complete re-encoded request survived:

```text
web_fact_claim_provenance_mismatch_reject=true frozen_issue_record_enforced=true
cursor_runtime_tag_and_page_types_reject=true species_and_slice_patch_isolated=true
route04_row_version_7_config_version_11_accept=true wrong_request_config_version_7_reject=true
post_import_set_and_subarray_mutation_isolated=true own_species_span_isolated=true
post_import_object_reflect_typedarray_dataview_text_buffer_crypto_mutation_isolated=true
post_import_array_set_string_regexp_number_bigint_weakmap_mutation_isolated=true
request_complete_owned_identities=1 parsed_encoded_identity=true opaque_payload_same_buffer=true
preflight_positive=11/11 preflight_tail_reject=11/11 preflight_wrong_route_reject=11/11
route04_inner_max=1048576 outer_max=1048675 copies_after_cap=3 plus_one_reject_before_copy=true
route05_inner_max=1048612 outer_max=1048703 copies_after_cap=3 plus_one_reject_before_copy=true
route06_inner_max=17842212 outer_max=17842303 copies_after_cap=3 plus_one_reject_before_copy=true
```

This proves the currently displayed scalar/view capture, Species-independent copy isolation, digest check,
canonical scan/re-encoding, semantic matrix on small bounded inputs, and the exact `04/05/06` purpose-envelope
maxima. A fresh current-source harness accepted all eleven canonical framing shapes and rejected all eleven
unknown tails and closure-route mismatches during preflight. The cap harness counted calls to the sole owned-byte copier: each exact maximum passed the no-copy
framing scan and reached all three copies before its deliberately wrong digest stopped later work; each
inner/outer plus-one failed with zero copies. The preflight uses bounded views only and performs no payload
slice, decode, hashing, signing, or SQL. This does not yet prove general allocation spies, factory-private
comparison provenance, closure signing authority, or generic acceptor behavior; those remain deliberately
open until the complete API factory scope exists.
