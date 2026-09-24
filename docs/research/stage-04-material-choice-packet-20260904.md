# Corrected Stage 4 material-choice packet — Package-B physical parents and ACTIVE position manifest

**Status:** `[U] MATERIAL POSTIMAGE REVIEWED ONCE; WHOLE-SHA BOSS CONFIRMATION PENDING.`

This packet is a material choice, not implementation authority. It selects one indivisible physical
Package-B parent/interface and position-manifest postimage for corrected Stage 4. No source, package,
schema, root, shared digest, initializer, opener, provider, or product surface may change before Boss
confirms this packet's exact whole SHA. No Stage-5 or root-bound shared records are selected here.

## 1. Frozen authority and predecessor outputs

Authority order is core principles, every latest accepted living decision (including #42–#58), buildable specifications, falsified
mechanisms, frozen Stage 1–3 receipts, then this packet. The branch is
`feat/assistant-ui-agent-messaging`; the frozen predecessor commit is
`0d6c56d9bf17a468300880ee98086d32f1b72a3d`.

| Input | SHA-256 | Use |
|---|---|---|
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | ownership, trust and fail-closed rules |
| `docs/decisions.md` | `08ee91fc5afcc7f93cbf1eeb7edfa9febb52109c224da512e6fed6ac475ada57` | accepted current mechanisms and Stage order |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | rejected partial/fixture/dual-owner mechanisms |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | Session genesis, B2 consumption, Action/entry and parent timing |
| `docs/reviews/internal-alpha/execution-stage-01-completion-20260903.md` | `47283b7413a3831ebfa15a1924f71bff9d80a0d4d610ca93ca5d1b9411c62cc9` (239 / 20,938) | frozen R schema/API predecessor |
| `docs/reviews/internal-alpha/execution-stage-02-completion-20260904.md` | `4f316e1f79d4f4e6f691885d12408ed73ec36af0f03c51728a29e7ec73e91809` (87 / 7,627) | frozen Operations/Configuration/Assets predecessor |
| `docs/reviews/internal-alpha/execution-stage-03-completion-20260904.md` | `ac490f290469dbc6bbd8755471c18db4fe56a7e1e1d2e2b76a4744b7a485ccd6` (89 / 5,951) | frozen P parents/A-local v4 predecessor |
| `docs/handoffs/stage-03-to-stage-04-20260904.md` | `246448715f2daac7e5a2d74bcb4c2952997105076eba79547111117c4039db8d` (46 / 2,840) | Stage-4 retained-gate scope and forbidden carry-forward |
| `docs/research/final-v12-b1-session-genesis-ten-node-fixed-semantics-independent-oracle-gap-preparation.md` | `6d2c56ee041cbf053b453830cec9ae4dac754c1b977f7caf3269cac86bc2e079` | independent B1 ten-node semantics oracle |
| `docs/research/final-v12-b2-assertion-consumption-fixed-semantics-oracle-preparation.md` | `bdff157ca6f4d87d29e7617f9e5425493b09a0e2aeed11f2c11d587a0fa91df8` | independent B2 four-arm/constraint oracle |
| `docs/research/final-v12-b3-physical-direction-confirmation-packet.md` | `9ee10f115cf409a2806dd928d9a3556234e62db59547ae6baf234bad60df111e` (280 / 15,956) | B3 physical-direction candidate; its own confirmed prerequisites remain separate |
| `docs/research/final-v12-cross-owner-carrier-order-and-terminal-semantics-confirmation-packet.md` | `99ae57ca91013bca789a96c40a319d6288449fb96185e2209aa381a2cf2bd92e` (874 / 62,421) | confirmed ACTIVE ten-owner order and opaque referrals |
| `docs/research/final-v12-physical-source-b3-root-prerequisite-confirmation-packet.md` | `80f261cd98c0da1bbd92284ddf739bbdb07b8b485a4527bfc1847c34db2665c6` (569 / 35,039) | confirmed B3/root prerequisite branch |
| `docs/research/final-v12-b3-entry-plan-digest-physical-preimage-choice-preparation.md` | `9a16f1dc36d97c265d596f009eaf3ce43547dae507cd7b3bfb576a24c266f920` (599 / 37,678) | selected entry-plan framing preparation |
| `docs/research/final-v12-shared-interface-owner-gate-exact-draft.md` | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | conditional 15-group/71-slot grammar baseline |

The Stage-3 material packet is independently confirmed by Boss at
`6cd9d655e2832874564163df165469eaebcea2328279020b7d30d5351fe0efff` (754 LF / 52,120 bytes). Its exact
completion receipt is the sole Stage-3 implementation input here. Existing research files remain
research-only; their diagnostic hashes are never copied into source, owned-payload, root or shared fields.

## 2. Product invariant and trust boundary

Every ACTIVE route must have real Package-B parent rows and exactly one owner for each physical position.
R owns public authentication/authorization and its Session/C/asset parent rows. B1 owns the complete
Session-genesis transaction, classifier and reopen; B2 owns assertion consumption and its four reverse
guards; B3 owns Action/Transcript/effect rows and its observation/reopen contribution. No owner receives a
raw database handle, SQL executor, caller-selected position, fixture parent or digest-only substitute.

The selected Stage-4 mechanism is one private same-snapshot carrier. It transports only sealed owner
contributions and exact position facts to the later classifier; it does not perform SQL, open a database,
choose a provider, create a root, or publish a product route.

## 3. Atomic physical-owner selection

`[C]` The following tuple is one indivisible choice. Any change to a path, table, trigger, key, position, source
owner, or carrier invalidates this packet and requires a new review and Boss confirmation.

```text
B1_PATH + B2_PATH + B3_PATH
+ PARENT_LAYOUT1 + STRICT_SCOPE1 + FK_TIMING1 + GUARD_FAMILY1
+ CARRIER1 + POSITION_MANIFEST1 + NAV_STALE_BASE1
```

### 3.1 Owner source paths

`[C]` The fresh Stage-4 owner paths are:

```text
skeleton/runtime/src/platform/session-genesis-v12.ts
skeleton/runtime/src/platform/assertion-consumption-v12.ts
skeleton/runtime/src/platform/session-transcript-action-v12-schema.ts
skeleton/runtime/src/platform/session-transcript-action-v12-codec.ts
skeleton/runtime/src/platform/session-transcript-action-v12-operations.ts
skeleton/runtime/src/platform/session-effect-outbox-v12-operations.ts
skeleton/runtime/src/platform/session-runtime-producer-v12-bridge.ts
skeleton/runtime/src/platform/registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts
```

`[C]` `session-genesis-v12.ts` is the sole B1 writer/reopen/role owner. Its lazy-scope parent is exactly one
same-Session `SESSION_LAZY` row in `IDLE` at epoch 0, and its Workspace allocator begins at generation 1.
`assertion-consumption-v12.ts` is the
sole B2 table/reverse-guard owner. The five B3 paths are the accepted physical-direction split: schema,
codec, operations, effect/audit operations and the producer bridge. No barrel or re-export is permitted.

### 3.2 Physical relation set

The selected fresh Package-B relation declarations are exactly. Every `STRICT, WITHOUT ROWID` declaration
is conditional on the required two-driver install/reopen/FK benchmark; if any declaration fails, the packet
fails closed and no rowid fallback is permitted without a new independently reviewed Boss-confirmed packet.

| Owner | Relation | Shape | Primary physical responsibility |
|---|---|---|---|
| B1 | `platform_session_lazy_scopes` | `STRICT, WITHOUT ROWID` | one exact Session-local lazy scope at epoch 0 |
| B1 | `platform_workspace_generation_allocators` | `STRICT, WITHOUT ROWID` | one exact Session allocator beginning at generation 1 |
| B2 | `platform_actor_assertion_consumptions` | `STRICT, WITHOUT ROWID` | eleven-column one-use consumption projection |
| B3 | `platform_transcript_actions` | `STRICT, WITHOUT ROWID` | ownerless Action identity and first-plan selector |
| B3 | `platform_transcript_action_first_plans` | `STRICT, WITHOUT ROWID` | immutable complete first-plan seal |
| B3 | `platform_transcript_action_attempts` | `STRICT, WITHOUT ROWID` | per-attempt seal and retry identity |
| B3 | `platform_transcript_entries` | ordinary `STRICT` | immutable typed entry/body bytes |
| B3 | `platform_transcript_runtime_producers` | `STRICT, WITHOUT ROWID` | producer attribution and lifecycle |
| B3 | `platform_effect_intents` | `STRICT, WITHOUT ROWID` | closed effect state machine |
| B3 | `platform_effect_audit_events` | `STRICT, WITHOUT ROWID` | dense positive per-effect audit order |

The R-owned `platform_sessions` and `web_session_bindings` rows remain R tables; B1 inserts only through
its private genesis port and the binding is inserted last. No B2 shared-record encoding or root hash is
selected here.

### 3.3 Closed B2 projection and arm

`platform_actor_assertion_consumptions` has exactly these eleven columns, in order:

```text
assertion_id, org_id, agent_id, session_id, consumer_kind,
consumer_mutation_id, consumer_source_application_id,
consumer_source_installation_id, consumer_source_conversation_id,
consumer_source_event_id, consumed_at_ms
```

Its physical constraints are exactly: primary key `assertion_id`; unique
`(org_id,agent_id,session_id,consumer_mutation_id)`; unique
`(org_id,agent_id,session_id,consumer_source_application_id,consumer_source_installation_id,consumer_source_conversation_id,consumer_source_event_id)`;
closed `MUTATION|STEERING_EVENT` XOR; immediate assertion/Session and mutation FKs; deferred provider-event
FK. The four reverse positions are owner-local guards on the B2-owned mutation/event rows; they are not
additional tables or relations. Each guard has one exact arm and immutable/retained/no-replace coverage.
No generic consumer id, actor/trace duplicate, mutable status or nullable partial tuple is accepted.

### 3.4 B1 ten-node genesis and binding-last guard

`[C]` The only accepted transaction order is:

```text
O -> A -> platform_sessions
 -> Transcript genesis T0 -> Workspace genesis W0 -> fresh PSE X0
 -> SESSION_LAZY L0 -> Workspace allocator G0 -> SESSION_CREATED audit E
 -> web_session_bindings F (last)
```

`[C]` B1 revalidates the current request, service principal, Agent C, Session scope and P parents under one
writer lock, writes children in this order, and commits only when every exact correlation and the binding-last
guard pass. Known failures roll back to clean absence. Unknown commit outcome is classified only by the
complete reopen; no latest-row inference, repair or retry on a partial prefix exists.

### 3.5 B3 physical guards and `entry_plan_digest`

`[C]` B3 uses the accepted seven-table physical direction and the confirmed v1 plan preimage: ordinal-sensitive
positive item count, explicit 8-byte big-endian framing, tagged local/external references, and rejection of
same-plan physical ids in canonical bodies. Attempt-seal birth precedes first-plan header birth. First-plan
and per-attempt seals are separate, immutable and byte-complete. The candidate effect state vocabulary is
`PENDING`, `DISPATCHABLE`, `DISPATCHING`, `SUCCEEDED`, `FAILED`, `UNKNOWN`, and `CANCELLED`; exact legal
transitions remain unselected until the physical B3 annex is confirmed. Audit ordinals are positive and dense.

## 4. Guard and carrier postimage

`[C]` Every selected relation gets exactly one birth/no-replace guard, one immutable guard and one retained-delete
guard. Mutable B3 effect state additionally gets only its named legal-transition guard. Cross-table guards
are named by owner and target; no generic executor or catch-all trigger exists. Immediate/deferred timing is
the timing in §3.3 and the B1 ten-node order above.

`CARRIER1` is owned by the selected source path
`skeleton/runtime/src/platform/registry-admin-policy-v12-unknown-commit-classifier-temporal-carrier.ts`.
It is a closure-private sealed contribution carrier with exactly three owner referrals (B1, B2, B3) and one
same-snapshot observation method. Each referral is owner-minted, identity-bound, consumed once,
and cannot expose rows, SQL, connection, position vector, digest-only evidence or classifier result. The
carrier is not a fourth semantic owner and has no database/file authority.

`[C] NAV_STALE_BASE1` selects the candidate logical disposition for Boss confirmation: a navigation Request
with a stale head fails as `STALE_BASE`, performs no entry/Workspace publication and leaves no sequence hole.
This is not previously accepted; the retained Stage-4 gate explicitly asks Boss to choose/confirm it. The
physical Request/Binding/Result rows remain B3-owned and are not inferred from a digest. The historical
`TRANSCRIPT_HEAD_CONFLICT` test outcome is not imported as authority for this candidate.

## 5. Exhaustive ACTIVE position manifest

`[C]` The manifest is the accepted 15-group, 71-position vector below, in exact shared-group order and then
ascending literal UTF-8 `slot_id`. This serialization order is not the ACTIVE execution order: ACTIVE remains
`P_SERVICE -> P_PROFILE -> A(+P_MODEL) -> AST -> CFG -> B1 -> B2 -> B3 -> PSE ACTIVE -> R`.
It is not a lower bound. Every listed slot is present exactly once; no
invented group, split reverse table, or B3 candidate lower-bound slot is admitted.

| Group ordinal | Exact owner group | Exact annex id | Count |
|---:|---|---|---:|
| 0 | `P_PROFILE` | `P_PROFILE_V1` | 2 |
| 1 | `P_MODEL` | `P_MODEL_V1` | 2 |
| 2 | `P_SERVICE` | `P_SERVICE_V1` | 2 |
| 3 | `R_SESSION_WEB_C_ASSET` | `R_SESSION_WEB_C_ASSET_V1` | 10 |
| 4 | `R_ASSERTION_ACTION_OPERATION_AUDIT` | `R_ASSERTION_ACTION_OPERATION_AUDIT_V1` | 24 |
| 5 | `R_OPERATIONS` | `R_OPERATIONS_V1` | 6 |
| 6 | `R_OPERATIONS_CROSS_GUARDS` | `R_OPERATIONS_CROSS_GUARDS_V1` | 3 |
| 7 | `A_LOCAL` | `A_LOCAL_V1` | 5 |
| 8 | `IMPORTED_PSE` | `IMPORTED_PSE_V1` | 1 |
| 9 | `IMPORTED_PROOF` | `IMPORTED_PROOF_V1` | 1 |
| 10 | `IMPORTED_ORDINARY` | `IMPORTED_ORDINARY_V1` | 1 |
| 11 | `B2_ASSERTION_CONSUMPTION` | `B2_ASSERTION_CONSUMPTION_V1` | 5 |
| 12 | `B1` | `B1_SESSION_GENESIS_V1` | 3 |
| 13 | `B3` | `B3_ACTION_TRANSCRIPT_EFFECT_V1` | 4 |
| 14 | `B4` | `B4_CATALOG_REOPEN_V1` | 2 |

`[C]` The exact 71 slot ids and operations are:

```text
P_PROFILE_CODEC | P_PROFILE | P_PROFILE_V1 | CODEC | CanonicalFinalV12SandboxProfile
P_PROFILE_PARENT | P_PROFILE | P_PROFILE_V1 | SCHEMA_PARENT | platform_sandbox_profiles
P_MODEL_CODEC | P_MODEL | P_MODEL_V1 | CODEC | CanonicalFinalV12ModelProfile
P_MODEL_PARENT | P_MODEL | P_MODEL_V1 | SCHEMA_PARENT | platform_authority_state_model_profile
P_SERVICE_NAMESPACE | P_SERVICE | P_SERVICE_V1 | SCHEMA_PARENT | SERVICE_PRINCIPAL_NAMESPACE_V12_SCHEMA_FRAGMENT
P_SERVICE_SEED_WRITE | P_SERVICE | P_SERVICE_V1 | WRITER | writeFreshPlatformServicePrincipalSeed
R_ASSET_PARENT | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | SCHEMA_PARENT | REGISTRY_AGENT_ASSETS_V12_SCHEMA_FRAGMENT
R_CONFIG_CODEC | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | CODEC | canonicalResolvedAgentConfigurationV2
R_CONFIG_PARENT | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | SCHEMA_PARENT | REGISTRY_CONFIGURATION_C_V12_SCHEMA_FRAGMENT
R_IDENTITY_PARENT | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | SCHEMA_PARENT | REGISTRY_IDENTITY_INGRESS_V12_SCHEMA_FRAGMENT
R_IDENTITY_REQUEST_ROLE | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | ROLE_CAPABILITY | IdentityIngressRequestCryptoV2
R_SESSION_PARENT | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | SCHEMA_PARENT | platform_sessions
R_SKILL_CODEC | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | CODEC | canonicalSkillVersionV2
R_TOOL_CODEC | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | CODEC | canonicalToolManifestV2
R_WEB_BINDING_PARENT | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | SCHEMA_PARENT | web_session_bindings
R_WEB_CONVERSATION_PARENT | R_SESSION_WEB_C_ASSET | R_SESSION_WEB_C_ASSET_V1 | SCHEMA_PARENT | web_conversations
R_ASSERTION_PARENT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | SCHEMA_PARENT | platform_actor_assertions
R_ASSERTION_PARTITION | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ASSERTION_PARTITION | RegistryAssertionActionPartitionV12
R_ASSET_OUTCOME | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryAssetCommitOutcomeV12
R_ASSET_RESULT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryAssetPublishResultV12
R_AUDIT_PARENT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | SCHEMA_PARENT | platform_actor_audit_events
R_AUTH_REQUEST_ACCEPTOR | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistryAuthenticatedRequestAcceptorV12
R_AUTH_SERVICE_ACCEPTOR | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistryAuthenticatedServiceAcceptorV12
R_CONFIG_OUTCOME | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryConfigurationCommitOutcomeV12
R_CONFIG_RESULT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryConfigurationPublishResultV12
R_HANDLE_ACCEPTOR | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistryVerifiedWriteHandleAcceptorV12
R_HANDLE_ISSUER | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistryWriteHandleIssuerV12
R_HANDLE_ISSUE_REQUEST | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryWriteHandleIssueRequestV12
R_INTEGRITY_PORT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistryActorFactIntegrityPortV12
R_OPERATION_PARENT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | SCHEMA_PARENT | web_registry_write_operations
R_PREPARED_WRITE_RESULT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryPreparedWriteResultV12
R_SESSION_GENESIS_PORT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistrySessionGenesisPortV12
R_SESSION_REQUEST_ACCEPTOR | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistrySessionGenesisRequestAcceptorV12
R_SESSION_REQUEST_ISSUER | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistrySessionGenesisRequestIssuerV12
R_SESSION_RESULT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistrySessionGenesisResultV12
R_STORED_AGGREGATE_REOPEN_PORT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistryStoredActorFactAggregateReopenPortV12
R_STORED_ASSET_FACT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryStoredAssetPublicationFactV12
R_STORED_CONFIG_FACT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryStoredConfigurationPublicationFactV12
R_STORED_FACT_PORT | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | ROLE_CAPABILITY | RegistryStoredActorFactIntegrityPortV12
R_WRITER_ERRORS | R_ASSERTION_ACTION_OPERATION_AUDIT | R_ASSERTION_ACTION_OPERATION_AUDIT_V1 | CODEC | RegistryWriterErrorCodeV12
R_OP_ASSET_READ | R_OPERATIONS | R_OPERATIONS_V1 | READER | ASSET_PUBLICATION_STORED_FACT_READ
R_OP_ASSET_REOPEN | R_OPERATIONS | R_OPERATIONS_V1 | REOPEN | ASSET_PUBLICATION_REOPEN
R_OP_ASSET_WRITE | R_OPERATIONS | R_OPERATIONS_V1 | WRITER | ASSET_PUBLICATION_WRITE
R_OP_CONFIG_READ | R_OPERATIONS | R_OPERATIONS_V1 | READER | CONFIGURATION_PUBLICATION_STORED_FACT_READ
R_OP_CONFIG_REOPEN | R_OPERATIONS | R_OPERATIONS_V1 | REOPEN | CONFIGURATION_PUBLICATION_REOPEN
R_OP_CONFIG_WRITE | R_OPERATIONS | R_OPERATIONS_V1 | WRITER | CONFIGURATION_PUBLICATION_WRITE
R_CROSS_ASSET_AUDIT | R_OPERATIONS_CROSS_GUARDS | R_OPERATIONS_CROSS_GUARDS_V1 | CROSS_GUARD | platform_agent_asset_versions_actor_audit_exact
R_CROSS_CONFIG_AUDIT | R_OPERATIONS_CROSS_GUARDS | R_OPERATIONS_CROSS_GUARDS_V1 | CROSS_GUARD | platform_agent_config_versions_actor_audit_exact
R_CROSS_CONFIG_CURRENT | R_OPERATIONS_CROSS_GUARDS | R_OPERATIONS_CROSS_GUARDS_V1 | CROSS_GUARD | platform_agent_config_versions_publish_agent_current
A_BINDING_CODEC | A_LOCAL | A_LOCAL_V1 | CODEC | CanonicalBindingV4
A_BINDING_SCHEMA | A_LOCAL | A_LOCAL_V1 | SCHEMA_PARENT | A_LOCAL_BINDING_V4_SCHEMA_FRAGMENT
A_DATABASE_PORT | A_LOCAL | A_LOCAL_V1 | ROLE_CAPABILITY | ALocalDatabasePublicationPortV1
A_FILE_PORT | A_LOCAL | A_LOCAL_V1 | ROLE_CAPABILITY | ALocalFilePublicationPortV1
A_REPAIR_PORT | A_LOCAL | A_LOCAL_V1 | ROLE_CAPABILITY | ALocalRepairProvenancePortV1
IMPORTED_PSE_SCHEMA | IMPORTED_PSE | IMPORTED_PSE_V1 | SCHEMA_PARENT | SESSION_EXECUTION_V12_SCHEMA_FRAGMENT
IMPORTED_PROOF_SCHEMA | IMPORTED_PROOF | IMPORTED_PROOF_V1 | SCHEMA_PARENT | SESSION_PROOF_LEDGER_V12_SCHEMA_FRAGMENT
IMPORTED_ORDINARY_SCHEMA | IMPORTED_ORDINARY | IMPORTED_ORDINARY_V1 | SCHEMA_PARENT | ORDINARY_ADMIN_MUTATION_PURPOSES_V12_SCHEMA_FRAGMENT
B2_CONSUMPTION_TABLE | B2_ASSERTION_CONSUMPTION | B2_ASSERTION_CONSUMPTION_V1 | CONSUMPTION_TABLE | platform_actor_assertion_consumptions
B2_REVERSE_RESUME_MUTATION | B2_ASSERTION_CONSUMPTION | B2_ASSERTION_CONSUMPTION_V1 | CONSUMPTION_REVERSE | SESSION_RESUME_MUTATION_REVERSE
B2_REVERSE_STEERING_EVENT | B2_ASSERTION_CONSUMPTION | B2_ASSERTION_CONSUMPTION_V1 | CONSUMPTION_REVERSE | SESSION_MESSAGE_STEERING_EVENT_REVERSE
B2_REVERSE_TREE_MUTATION | B2_ASSERTION_CONSUMPTION | B2_ASSERTION_CONSUMPTION_V1 | CONSUMPTION_REVERSE | SESSION_TREE_NAVIGATION_MUTATION_REVERSE
B2_REVERSE_TURN_MUTATION | B2_ASSERTION_CONSUMPTION | B2_ASSERTION_CONSUMPTION_V1 | CONSUMPTION_REVERSE | SESSION_MESSAGE_TURN_MUTATION_REVERSE
B1_GENESIS_REOPEN | B1 | B1_SESSION_GENESIS_V1 | REOPEN | classifySessionGenesisV12
B1_GENESIS_ROLE | B1 | B1_SESSION_GENESIS_V1 | ROLE_CAPABILITY | B1SessionGenesisRoleV12
B1_GENESIS_WRITE | B1 | B1_SESSION_GENESIS_V1 | WRITER | writeSessionGenesisV12
B3_ACTION_WRITE | B3 | B3_ACTION_TRANSCRIPT_EFFECT_V1 | WRITER | writeActionAttemptV12
B3_EFFECT_WRITE | B3 | B3_ACTION_TRANSCRIPT_EFFECT_V1 | WRITER | writeEffectIntentV12
B3_REOPEN | B3 | B3_ACTION_TRANSCRIPT_EFFECT_V1 | REOPEN | classifyActionTranscriptEffectV12
B3_TRANSCRIPT_WRITE | B3 | B3_ACTION_TRANSCRIPT_EFFECT_V1 | WRITER | writeTranscriptEntryV12
B4_AGGREGATE_REOPEN | B4 | B4_CATALOG_REOPEN_V1 | REOPEN | assertFinalV12AggregateReopen
B4_CATALOG_ROLE | B4 | B4_CATALOG_REOPEN_V1 | ROLE_CAPABILITY | FinalV12ReadOnlyCatalogRole
```

`[C]` Every position record has the exact shared fields `slot_id`, `owner_group`, `annex_id`, `module_path`,
`owned_export_or_operation`, `record_kind`, `projection_columns`, `parent_keys`, `constraint_signatures`,
`codec_domain`, `codec_version`, `sql_statements`, `source_sha256`, `owned_payload_sha256`, `root_sha256`,
`record_digest`. Stage 4 freezes all fields except root/shared hashes, which remain empty by rule; no position
is owned twice and no position is omitted as “only a trigger”, “only a codec” or “only a referral”.

`[C]` Index/post-D closure is explicit: primary keys and declared UNIQUE constraints are the only indexes
for B1/B2; B3 has only the accepted `web_session_bindings_conversation_agent_list` application index on
the R binding table. There are no views, generated columns, AUTOINCREMENT tables, `sqlite_sequence`, TEMP
objects or hidden completion tables. Stage 4 contributes no root/shared hash and no post-D declaration; those
fields are empty and remain owned by Stage 6.

`[C]` The direct source-owner/importer vector is fixed for this packet: the Stage-4 B1/B2/B3 modules import
only the frozen R/PSE/proof/configuration/asset interfaces and the injected same-snapshot carrier; R imports
no B1/B2/B3 implementation; the carrier imports no semantic owner. A later source gate must enumerate every
direct importer and launch root and reject any reverse edge, barrel, raw SQL/handle, fixture parent or
historical implementation import. No source hash is guessed before implementation; each position's
`source_sha256` is filled only by the exact postimage generated after Boss confirmation.

## 6. Required RED/GREEN and gates after confirmation

`[U]` The intended RED must fail before implementation for: fixture/historical/five-key parent substitution;
missing/swapped B1 nodes; B2 partial XOR/reverse tuples; B3 mutable-plan or physical-id remint; wrong owner,
foreign Session, stale navigation head; duplicate/reordered position; carrier forgery/replay; and any
raw-handle/SQL/file capability escape. The smallest fresh-only GREEN then proves the selected postimage.

After Boss confirmation, Stage 4 must close targeted, negative, dual-driver DDL/codec, adjacent and aggregate
position-manifest gates, typecheck, diff and one current-byte `claude-opus-5` review. Fable is intentionally
not run because Boss selected one Claude review only. No Stage-5 provider/classifier, root catalog, shared
digest, opener, publisher or compatibility path may be pulled forward.

## 7. Review/confirmation gate

Run one read-only high-effort Claude Code review with `--model claude-opus-5`; record the canonical model,
session, findings and any mechanical repair list without claiming repaired bytes were re-reviewed. After a
clean review, stop for Boss's explicit whole-SHA confirmation. This packet is not implementation authority
until that confirmation is recorded.
