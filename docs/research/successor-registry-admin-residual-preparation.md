# Successor final-v12 Registry and first Admin/Session vertical preparation

**Status:** `[U] RESEARCH-ONLY PREPARATION — DO NOT IMPLEMENT.` This packet derives the smallest honest
confirmation surface for the successor Registry facts needed by the first real Agent/Session administration
vertical. It is not an accepted decision, literal DDL, an API contract, implementation authorization, a
global-manifest input, or product credit. It deliberately does not edit production source, package scripts,
living decisions, or buildable specs.

**Snapshot:** 2026-08-14, repository `HEAD` `1c8f675f5443bd48f4b37bea404a2e9e7d90ebad`;
`docs/decisions.md` SHA-256
`3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079`;
`docs/core-principles.md` SHA-256
`bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10`;
first-Admin preparation SHA-256
`58c9a3de636ad366554bbee84a7e27e397a80636bb243f2b53276e7ecfe7dcda`; and
global-publication preparation SHA-256
`56d41ebee5b309ea141a4ef54be9bc18b0dc2789ced23418a30cd6975546b1b3`.
Current source baselines are: historical core
`255f313b04d99b2983745b06d9194c7fc8f034f4b92fd760c65c99f43aeb81e4`, historical facade
`f4bf385885fa7a7478e426bdde1432eb7132f297a71f0edb16d76c19ac4eef1d`, #51 C fragment
`43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc`, #53 asset fragment
`85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444`, #54 identity fragment
`cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd`, #54 crypto
`3984206f62e14a4b9be47ecb697f99415dbf1ba181f652124cbe79010e1743da`, #54 replacement/source-owner gate
`c1b60ff5b09d493f84aff3ac745b67b9c452e7488104bf0c903f3bbe7afb187b`, and current interaction capability
`6cd8f94f175cea4f2a9f2e338155b91d27a2e81a79b21fe7867b75b16f08db97`.
The shared worktree is intentionally dirty. Every hash and source claim must be rechecked before an exact
confirmation packet is generated.

## 1. Product invariant and authority boundary

The problem is not to preserve the historical Registry facade. It is to make one retained database answer,
without browser or sandbox input becoming authority:

1. who the current authenticated Actor is;
2. whether that Actor may administer the organization or exact Agent;
3. whether one exact Web conversation currently admits one exact Agent (**A**);
4. whether one exact ACTOR, GROUP, or ROLE may perform one exact interaction action there (**B**);
5. which current, immutable configuration the Agent and a new Session use; and
6. whether every accepted write has one exact current assertion, durable fact, and retained actor audit.

`[V]` The hard platform boundary is `(org_id, agent_id)`, while conversation/session visibility belongs to the
interaction application; A and B are independent and must be re-evaluated for every interaction
(`docs/core-principles.md:89-126`). Administration is a separate authorization plane and never reuses A or B
(`docs/decisions.md:5257-5268`). The sandbox owns none of these facts.

The recommended first vertical, subject to B4, is:

```text
current OIDC-admitted administrator
-> Agent birth
-> two initial Agent-admin action grants
-> one prompt-only, zero-asset configuration
-> explicit Web conversation birth
-> A becomes ACTIVE
-> four B actions become ACTIVE
-> selectable-Agent read
-> complete binding-last Session birth
-> Session list/open reads
```

No message, model, upload, restore, navigation, asset publication, Connection, token, CLI, archive, or
generic audit-export route is implied.

## 2. Accepted semantics that are not choices here

The exact confirmation packet must preserve these already accepted rules.

| Surface | Accepted invariant | Consequence for the successor package |
|---|---|---|
| Installation and current identity | Decision #54 owns `web_application_installations`, `platform_actor_identities`, `web_auth_session_subjects`, and `web_auth_sessions`, including exact installation, Actor, issuer, expiry, revocation, token, CSRF, and subject-snapshot semantics (`docs/decisions.md:5599-5717`). | The successor owns no second installation, Actor, auth-session, subject-snapshot, secret, or HMAC table. Every current-identity reader uses the #54 parents and rechecks ACTIVE/expiry/issuer. |
| Web namespace | Exact namespace is `(org_id, application_id, installation_id, conversation_id)`; organization/application are deployment constants, installation is database-owned, and conversation id is server-generated (`docs/decisions.md:5209-5237`). | Every conversation, A, B, binding, assertion, reader, and writer carries the installation id atomically. No optional installation id or old two-field payload exists. |
| Administrator bootstrap | Admission GROUP and administrator GROUP are distinct; the first administrator matches both. The seeded organization grant has exactly six actions (`docs/decisions.md:5218-5225`). | Service-principal membership cannot authorize a human. The initializer creates six selectors + six revision rows but no Actor/session/subject; the later admitted human must present both current GROUP subjects. |
| A and B | Interaction requires an ACTIVE conversation/Agent membership and one ACTIVE exact ACTOR, GROUP, or ROLE grant for the requested action in one snapshot. Match explanation is ACTOR, GROUP, ROLE, then smallest UTF-8 spelling (`docs/decisions.md:5257-5261`). | A and B remain separate facts, tables, writer APIs, reader results, UI concepts, and audit actions. |
| Administration | Organization/Agent administrator grants authorize administration. Reads mint no assertion; writes mint one current assertion and close it through one fact plus one action-specific actor audit in the same transaction (`docs/decisions.md:5263-5279`). | No generic `ADMIN`, generic policy writer, service-secret Web facade, or read-side assertion is permitted. |
| Agent birth | Agent is born ACTIVE, with null current config, `next_config_version = 1`, `row_version = 1`, and equal creation/update time; creation identity never changes (`docs/decisions.md:2575-2586`). | Agent creation needs exact assertion/fact/audit reverse closure. A creation-scope trigger alone is insufficient. |
| Configuration | Exact C is `(org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)`; refs are child-first and parent-last. Zero Tool/Skill refs are valid (`docs/decisions.md:4972-5105`, `5291-5409`). | The first vertical calls the final configuration-v2 preparation/writer; it never uses v1 bytes, caller digests, or a side proof. |
| Session birth | Exact order is assertion, product Session, Transcript genesis, Workspace genesis, execution row, lazy scope, Workspace allocator, `SESSION_CREATED` audit, binding last (`docs/decisions.md:3174-3207`). | The binding is the sole final birth gate and must prove every exact child and audit correlation. A product Session row alone is unusable. |
| Retry and denial | Denial has zero product effect. Exact replay may be read-only; unknown COMMIT accepts only exact absence or exact complete post-state (`docs/decisions.md:5263-5268`; `docs/specs/route-turn-authority.md:8497-8520`). | Every write needs a stable operation selector and an exact reopen classifier. Browser retry cannot be inferred from an in-process transaction helper. |
| Compatibility | Final v12 is fresh-only. Historical tables, settings, actions, digests, views, aliases, and dual readers are rejected (`docs/decisions.md:5429-5454`, `5707-5717`). | The historical 76-object core and `registry.ts` never enter a successor bundle or operational facade. |

## 3. Verified historical surfaces that must be replaced, not trimmed

`[V]` `registry-v7-core-schema.ts` currently owns 20 tables, two indexes, and 54 triggers, exactly 76 objects
(`skeleton/runtime/src/platform/registry-v7-core-schema.ts:42-1029`). Directly relevant historical tables are:

```text
platform_registry_settings                 reject; #54 raw32 capabilities supersede it
platform_agents                            replace
platform_sessions                          replace
platform_audit_events                      replace
web_conversations                          replace; missing installation_id and actor audit
web_conversation_agents                    replace; missing installation_id and actor audit
web_session_bindings                       replace; missing installation_id and complete final parents
web_interaction_action_grants               replace; old actions, subject and attribution
platform_org_admin_action_grants            replace; only AGENT_CREATE
platform_agent_admin_action_grants          replace; old action set
platform_actor_assertions                   replace; old namespace/actions and read assertions
platform_administration_audit_events        reject; service audit is not human actor audit
```

Five same-named configuration/asset interfaces must not be mislabeled as merely "old tables." Decision #51
currently owns the successor-local `platform_agent_config_versions` and
`platform_agent_config_asset_refs`; Decision #53 currently owns the successor-local
`platform_agent_asset_versions`, `platform_tool_manifest_version_content`, and
`platform_skill_version_files`. The residual imports those **five current parents** only through their
hash-pinned fragments and final external guards. Their historical 76-object-core definitions, SQL copies,
trigger semantics, codecs, writers, readers, and aliases receive zero credit and must be absent from the
deployable closure. Decision #54 likewise replaces the four historical identity definitions. Removing only
direct name collisions still leaves old actions, settings, service-id fields, the two-field Web namespace,
generic JSON audit payloads, and old readers alive.

`[V][R]` The historical Web methods mint actor assertions during `AGENT_SELECT`, `SESSION_LIST`, and
`SESSION_OPEN` (`skeleton/runtime/src/platform/registry.ts:2691-2868`). Decision #52 requires all three reads
to be zero-assertion, zero-DML operations. The current facade therefore cannot be wrapped or renamed into the
final surface. The administration facade is service-secret-owned and explicitly says it must never be handed
to Web routes (`skeleton/runtime/src/platform/registry.ts:5504-5537`).

## 4. Recommended coupled branch

Everything in this section is `[A] RECOMMENDED, BOSS CONFIRMATION REQUIRED`. Names describe the proposed
authority owner; no literal SQL/API bytes are accepted here.

### 4.1 One per-action versioned fact, not one mutable action set

Use one current selector plus immutable retained revisions for each exact `(scope, action, subject)` grant.
Conversation and A use the same selector-plus-revisions pattern. Do not add an action-set JSON/BLOB, bitmask,
mutable child collection, or generic `ADMIN` row.

This selects the **eleven-write** first bootstrap:

```text
W1 Agent
W2a/W2b Agent-admin CONFIG_PUBLISH and INTERACTION_POLICY_MANAGE
W3 zero-reference configuration
W4 conversation
W5 A
W6a..W6d B for AGENT_SELECT, SESSION_CREATE, SESSION_LIST, SESSION_OPEN
W7 Session
```

Why this is the smallest safe branch:

- every selector CAS, immutable revision, audit, retry, and UI recovery unit has one exact action;
- no new action-set completeness seal, child mutation protocol, or cross-action audit cardinality is needed;
- partial progress is a set of committed server facts, not browser wizard state; and
- later actions can be added only through a new accepted action enum, without treating an old generic set as
  authority.

The cost is four B transactions and two initial Agent-admin transactions. A bulk HTTP operation may later
orchestrate them, but it cannot merge their SQL authority or report all-or-nothing success.

An in-place mutable policy row is not sufficient. After its second update, an old assertion's retained
`grant_row_version` would no longer have an exact parent. A generic audit event pointing only to the current
row identity would not restore that fact. Every revision therefore remains an immutable FK-addressable row;
the selector alone moves monotonically.

### 4.2 Exact proposed table ownership

Decision #54 remains the sole owner of installation/Actor/auth-session/subject-snapshot tables. The
recommended successor residual owns exactly these semantic tables:

| Table | Exact semantic projection and keys | Required local guards |
|---|---|---|
| `platform_actor_assertions` | Primary identity `assertion_id`; exact #54 auth-session/Actor tuple; closed write `action`; actor-fact arm carries exact `write_operation_id`; nullable action-specific Agent/Session/conversation scope and expected CAS snapshots; deterministic matched ACTOR/GROUP/ROLE; exact current conversation/A/grant revision parents; trace, expiry, and database birth time. The action partitions exactly into actor-fact actions and Decision-#45 consumable actions. | `birth_exact`, `actor_fact_close_exact`, `no_replace`, `immutable`, `retained`. Actor-fact birth immediately byte-compares O/action/identity/scope/id while O has the deferred A edge; consumable actions keep operation id null. Birth rechecks current auth, ACTIVE Actor, exact issuer, expiry, subject membership, exact current grant, and interaction A+B in one snapshot. |
| `platform_actor_audit_events` | Primary `audit_event_id`; UNIQUE `actor_assertion_id`; actor-fact rows carry exact `write_operation_id`; closed audit action; executor service principal; exact actor/assertion/trace/time; typed nullable fact projection and an arm-specific positive fact revision only where the fact has one. No generic JSON payload. | `birth_exact`, `no_replace`, `immutable`, `retained`. Each action byte-compares O/A/action/scope/fact key, has a complete all-null/all-present matrix and deferred exact fact edge; O has the deferred E edge. |
| `platform_org_admin_action_grants` | PK `(org_id, action, subject_kind, subject_issuer, subject_id)`; exact positive `current_revision`; action is exactly the six accepted bootstrap actions. | `birth_exact`, `select_revision_exact`, `no_replace`, `retained`. Selector birth/CAS occurs before the future revision through a deferred exact FK. |
| `platform_org_admin_action_grant_revisions` | Grant-selector key plus positive `revision`; immutable `ACTIVE | REVOKED`; exact bootstrap-service XOR actor/O/A/E creation arm and authority time. | `birth_exact`, `no_replace`, `immutable`, `retained`. Only the six revision-1 GROUP seed rows use the no-O bootstrap arm; every other revision requires unique input-equal `ORG_ADMIN_GRANT_MANAGE` O/A/E and must already be selected. |
| `platform_agents` | PK `(org_id, agent_id)`; UNIQUE creator assertion and write operation; display name; status; current config version; next config version; row version; immutable creator actor/assertion/trace/time and update time. | `birth_exact`, `update_exact`, `no_replace`, `retained`. Birth requires exact `AGENT_CREATE` O/A/E. Configuration-pointer CAS is the only update in this first package. |
| `platform_agent_admin_action_grants` | PK `(org_id, agent_id, action, subject_kind, subject_issuer, subject_id)` and exact positive `current_revision`; closed vocabulary `CONFIG_PUBLISH | INTERACTION_POLICY_MANAGE | ASSET_PUBLISH`, while the first vertical seeds only the first two. | `birth_exact`, `select_revision_exact`, `no_replace`, `retained`. Selector-first CAS points through a deferred exact FK to the future immutable revision. #53 consumes `ASSET_PUBLISH` only after its separately authorized grant exists. |
| `platform_agent_admin_action_grant_revisions` | Selector key plus positive revision; immutable status, write operation, managing actor/assertion/audit/trace and database time. | `birth_exact`, `no_replace`, `immutable`, `retained`. Birth requires the selector already name this revision and exact input-equal `AGENT_ADMIN_GRANT_MANAGE` O/A/E. |
| `web_conversations` | PK exact `(org_id, application_id, installation_id, conversation_id)` plus exact positive `current_revision`; immediate exact installation parent. | `birth_exact`, `select_revision_exact`, `no_replace`, `retained`. Selector-first birth/CAS points to the future immutable revision. |
| `web_conversation_revisions` | Namespace plus positive revision; immutable status and exact write-operation/managing actor/assertion/audit/trace/time. | `birth_exact`, `no_replace`, `immutable`, `retained`. Requires the selector already name this revision and exact input-equal `CONVERSATION_MANAGE` O/A/E. |
| `web_conversation_agents` | PK exact Web namespace plus `agent_id`, with positive `current_revision`; immediate conversation and Agent parents. This is A only. | `birth_exact`, `select_revision_exact`, `no_replace`, `retained`. Selector-first birth/CAS points to the future A revision. |
| `web_conversation_agent_revisions` | A selector key plus positive revision; immutable status and write-operation/managing actor/assertion/audit/trace/time. | `birth_exact`, `no_replace`, `immutable`, `retained`. Requires the selector already name this revision and exact input-equal `INTERACTION_POLICY_MANAGE / CONVERSATION_AGENT_REVISION` O/A/E. |
| `web_interaction_action_grants` | PK exact Web namespace, Agent, action, and subject tuple, with positive `current_revision`; closed interface vocabulary `AGENT_SELECT | SESSION_CREATE | SESSION_LIST | SESSION_OPEN | SESSION_MESSAGE | SESSION_RESUME | SESSION_TREE_NAVIGATION`, while the first vertical creates only the first four. Immediate A parent. This is B only. | `birth_exact`, `select_revision_exact`, `no_replace`, `retained`. Selector-first birth/CAS points to the future B revision. The last three actions are unavailable until the Decision-#45 consumer package is physically frozen and installed. |
| `web_interaction_action_grant_revisions` | B selector key plus positive revision; immutable status and write-operation/managing actor/assertion/audit/trace/time. | `birth_exact`, `no_replace`, `immutable`, `retained`. Requires the selector already name this revision and exact input-equal `INTERACTION_POLICY_MANAGE / INTERACTION_GRANT_REVISION` O/A/E. |
| `platform_sessions` | PK `(org_id, agent_id, session_id)`; UNIQUE creator assertion; nullable title; status exactly `ACTIVE`; immutable created configuration version and creator actor/assertion/trace/time; deferred exact binding edge. | `birth_exact`, `update_exact`, `no_replace`, `retained`. Birth requires exact current Agent C and `SESSION_CREATE` assertion. `update_exact` rejects every UPDATE, including same-value forms; archive remains a later table/action-matrix dependency. It does not claim complete Session birth by itself. |
| `web_session_bindings` | PK `(org_id, agent_id, session_id)`; UNIQUE write operation; exact application/installation/conversation namespace; exact Session, conversation, and A parents; one application-owned list index ordered by namespace, Agent, Session. | `birth_exact`, `no_replace`, `immutable`, `retained`, including `web_session_bindings_session_authority_complete`. Inserted last, it proves unique input-equal SESSION_CREATE O/A/E and the complete genesis graph. |
| `web_registry_request_key_profiles` | PK exact `(org_id, application_id, installation_id)`; immediate #54 installation parent; one raw BLOB32 verifier for a separately captured Registry-request root. No raw root or derived key is stored. | `birth_exact`, `no_replace`, `immutable`, `retained`. Exact-empty publication creates one row; completed reopen byte-compares it through the private verifier capability. It is not a credential, Actor, or grant. |
| `web_registry_write_operations` | O primary `operation_id`; exact #54 request identity tuple, actor, actor-fact action and fact-kind discriminator, typed stable target scope, authoritative bounded canonical request bytes as BLOB, optional derived digest, all pre-minted F/A/E/trace ids, handle issue/expiry times, and typed completed-result projection. UNIQUE A, E, and each action-specific F identity. | `birth_exact`, `complete_exact`, `no_replace`, `immutable`, `retained`. O is inserted inside the product transaction; O→A/E and the exact action-specific O→F edge are deferred, while every residual A/E/F immediately points and byte-compares back to O. Frozen #51/#53 F uses an added external trigger on its existing creator/key columns. No partial or multiply claimed operation can commit. |

Every semantic TEXT key is BINARY, byte-bounded, NUL-free, and read back through raw-BLOB/fatal UTF-8 code.
The recommended residual therefore owns exactly **17 semantic tables**: the prior 15 authority tables plus
the B7 key-profile and completed-operation tables. All 17 are `STRICT, WITHOUT ROWID`; no
AUTOINCREMENT/`sqlite_sequence` owner is needed. The five accepted #51/#53 parent tables and four #54 identity
tables are imported owners and are not double-counted as residual tables. Decision #45's
`platform_actor_assertion_consumptions` remains mutation/event-package-owned and is likewise an external
global table, not an eighteenth residual table.
Every primary/UNIQUE domain participates in explicit no-replace closure under both recursive-trigger
settings. These recommendations do not freeze exact column order, CHECK expression order, FK timing, SQL,
RAISE text, autoindex order, or the final object count.

The recommended trigger-name/owner scope is closed even though literal bytes are not:

```text
platform_actor_assertions_{birth_exact,actor_fact_close_exact,no_replace,immutable,retained}
platform_actor_audit_events_{birth_exact,no_replace,immutable,retained}
web_registry_request_key_profiles_{birth_exact,no_replace,immutable,retained}
web_registry_write_operations_{birth_exact,complete_exact,no_replace,immutable,retained}

for each of the five selector tables:
  <selector>_{birth_exact,select_revision_exact,no_replace,retained}
for each of the five revision tables:
  <revision>_{birth_exact,no_replace,immutable,retained}

platform_agents_{birth_exact,update_exact,no_replace,retained}
platform_sessions_{birth_exact,update_exact,no_replace,retained}
web_session_bindings_{birth_exact,no_replace,immutable,retained}
web_session_bindings_session_authority_complete

platform_agent_config_versions_actor_audit_exact
platform_agent_config_versions_publish_agent_current
platform_agent_asset_versions_actor_audit_exact
```

The sole proposed application index is `web_session_bindings_conversation_agent_list`. Seventeen tables and
one application index are the closed semantic/table inventory for this recommended branch; literal trigger,
autoindex, and total-object counts still belong to the hash-pinned annex. Combining two named roles into one
trigger or adding an index is not implementer discretion and must be visible in that annex.

The assertion lifecycle is explicit rather than accidental:

| Assertion action partition | May an assertion-only transaction commit? | Derived retained state and closure |
|---|---:|---|
| `AGENT_CREATE | AGENT_ADMIN_GRANT_MANAGE | CONFIG_PUBLISH | CONVERSATION_MANAGE | INTERACTION_POLICY_MANAGE | ORG_ADMIN_GRANT_MANAGE | SESSION_CREATE | ASSET_PUBLISH` | **No.** | The deferred actor-audit/fact reverse edge makes the same transaction close as `CLOSED_ACTOR_FACT`; missing operation/audit/fact fails COMMIT. |
| `SESSION_MESSAGE | SESSION_RESUME | SESSION_TREE_NAVIGATION` | **Yes, deliberately.** | No consumption and current expiry is `ISSUED`; no consumption after expiry is `EXPIRED_UNUSED`; the exact Decision-#45 row is `CONSUMED`. The assertion grants no durable action until the named consumer revalidates current authority under lock. |

There is no mutable status column and no generic closure table. Row existence derives the state. Every
assertion and its closure are retained in Alpha; expired unused assertions are not deleted or recycled.
Assertion expiry is an immutable database-time value no later than its #54 auth session/provider claim and
the accepted 15-minute Alpha cap (`docs/decisions.md:1622-1631`). A #45 issuer binds the exact auth session,
Actor, action, Web namespace, Agent/Session, source/frozen operation, matched B revision, trace, and expiry;
consumption revalidates all current identity/A/B/session facts under lock. Clean rollback may reuse only that
same still-fresh assertion for the same frozen source; changed input/scope, expiry, or revocation requires a
new assertion. There is no assertion refresh, unexpire, reassignment, delete, or cleanup writer.
Decision #45 already fixes `platform_actor_assertion_consumptions.assertion_id` as the one-use primary key,
the `MUTATION | STEERING_EVENT` XOR, exact Session scope, immediate assertion parent, and consumer reverse
totality (`docs/decisions.md:4237-4278`). The successor assertion table must provide that exact parent key and
action/scope projection; the final literal assertion DDL and global manifest therefore depend on the still-
unfrozen physical consumption bytes. Decision #53 instead consumes the actor-fact `ASSET_PUBLISH` arm and
`ASSET_PUBLISHED` audit arm; it never enters the #45 consumption relation. These disjoint action enums are
the final interface cutline—no assertion may have both an actor audit and a #45 consumption.

### 4.3 Strongly typed audit arms and write order

The proposed audit enum is exactly:

```text
AGENT_CREATED
ORG_ADMIN_GRANT_CHANGED
AGENT_ADMIN_GRANT_CHANGED
CONFIG_PUBLISHED
ASSET_PUBLISHED
CONVERSATION_CHANGED
CONVERSATION_AGENT_CHANGED
INTERACTION_GRANT_CHANGED
SESSION_CREATED
```

`ASSET_PUBLISHED` is present solely to freeze the already accepted #53 interface: exact Agent-admin
`ASSET_PUBLISH` authorization, one Tool-or-Skill typed parent arm, and content-hit zero-DML semantics. The
first Admin/Session UI exposes no asset publication route. The packet excludes Agent update/archive, Session
archive, message, upload, restore, navigation, Connection, and token audit actions; #45 message/resume/
navigation close through consumption rather than actor audit.

Each audit row uses typed columns, not caller JSON:

```text
common: audit_event_id, audit_action, org_id, actor_id, actor_assertion_id, write_operation_id,
        executor_service_principal_id, trace_id, created_at_ms
revisioned arms: fact_revision
namespace: application_id, installation_id, conversation_id
Agent/Session: agent_id, session_id
C: config_version, configuration_digest, resolved_bundle_digest
asset: asset_version_id, asset_kind, asset_digest
policy: policy_action, subject_kind, subject_issuer, subject_id, resulting_status
```

For reverse-totality notation below, O is `web_registry_write_operations`, A is the actor assertion, E is the
typed actor audit, and F is the action's final durable fact/seal. O has UNIQUE A id, UNIQUE E id, and a closed
`fact_kind` arm whose exact all-non-null F key is UNIQUE; O→A/E/F FKs are deferred so O may be inserted first.
A and E immediately reference O and byte-compare operation/action/Actor/trace/scope/ids. Every residual F
stores or immediately resolves that same operation id. The action-specific reverse owner is exact:

| O authorizing action / `fact_kind` | Exact F and O→F key | F→O reverse owner |
|---|---|---|
| `AGENT_CREATE / AGENT` | `platform_agents`, exact org/Agent creator key | `platform_agents_birth_exact` requires the unique O/A/E tuple. |
| `ORG_ADMIN_GRANT_MANAGE / ORG_GRANT_REVISION` | `platform_org_admin_action_grant_revisions`, full selector + revision | revision `birth_exact` requires the unique O/A/E tuple; the six service-seed revisions are the closed no-O XOR. |
| `AGENT_ADMIN_GRANT_MANAGE / AGENT_GRANT_REVISION` | `platform_agent_admin_action_grant_revisions`, full Agent selector + revision | revision `birth_exact` requires the unique O/A/E tuple. |
| `CONFIG_PUBLISH / CONFIGURATION` | frozen #51 `platform_agent_config_versions`, exact full C | external `platform_agent_config_versions_actor_audit_exact` on the existing C/creator-assertion columns requires unique input-equal O/A/E and B8 CAS; #51's ten local objects are unchanged. |
| `ASSET_PUBLISH / ASSET` | frozen #53 `platform_agent_asset_versions`, exact five-column asset identity | external `platform_agent_asset_versions_actor_audit_exact` on the existing asset/creator-assertion columns requires unique input-equal O/A/E; #53's fourteen local objects are unchanged. |
| `CONVERSATION_MANAGE / CONVERSATION_REVISION` | `web_conversation_revisions`, namespace + revision | revision `birth_exact` requires the unique O/A/E tuple. |
| `INTERACTION_POLICY_MANAGE / CONVERSATION_AGENT_REVISION` | `web_conversation_agent_revisions`, A selector + revision | A-revision `birth_exact` requires the unique O/A/E tuple. |
| `INTERACTION_POLICY_MANAGE / INTERACTION_GRANT_REVISION` | `web_interaction_action_grant_revisions`, B selector + revision | B-revision `birth_exact` requires the unique O/A/E tuple; target B action is data, never the authorizer. |
| `SESSION_CREATE / SESSION_BINDING` | `web_session_bindings`, exact Session plus full Web namespace/Agent binding | `web_session_bindings_session_authority_complete` is binding-last and proves unique O/A/E plus every accepted genesis parent. |

The O action/fact-kind matrix is a closed CHECK, not a nullable generic foreign key: no O may name two F
arms, no F may be claimed by two O rows, and an otherwise valid A, E, or F from another operation cannot close
COMMIT. Same-state policy and #53 content-hit reads create none of O/A/E/F.
The CONFIGURATION O arm additionally freezes the old Agent status/display/creator/current-config/next-config/
row-version/update-time projection used by B8 recovery. Those bytes are immutable recovery input, not a
second current selector; the Agent row remains current authority.

Irrelevant fields are null and every arm has an explicit all-null/all-present CHECK. The audit row has a
deferred exact edge to its future immutable revision/fact. A policy selector is then born or CASed to the
future revision through its own deferred edge. The revision is inserted last, requires the selector already
name it, and byte-compares the already-existing audit. Therefore a normal policy write is:

```text
current auth/grant locks -> completed-operation declaration -> assertion -> audit
-> selector birth or current_revision CAS -> immutable revision last -> COMMIT
```

Omitting the revision fails the selector's deferred FK. Inserting an unselected revision fails its birth
guard. Omitting or swapping the audit fails revision birth. Old revisions remain exact parents of old
assertion snapshots after the selector advances.

Configuration is:

```text
canonical token before BEGIN
-> locks/grant -> completed-operation declaration -> assertion -> zero refs -> CONFIG_PUBLISHED audit
-> sealed C parent whose exact AFTER-INSERT guard performs the sole Agent
   current/next/row-version CAS -> COMMIT
```

The final configuration-parent birth guard must see the audit already present; its deferred audit-to-C edge
closes at parent birth. The recommended cross-authority AFTER-INSERT guard advances the Agent pointer with an
exact one-row CAS or aborts the parent INSERT. This closes the otherwise possible `C + audit` but stale Agent
pointer commit. It is a later global trigger, not a change to Decision #51's frozen ten local objects, and is
a material Boss choice in section 7.

The B8 Agent UPDATE matrix has exactly one accepted row and every omitted row is rejection:

| Attempted `platform_agents` transition | Result |
|---|---|
| The #51 parent's AFTER-INSERT statement changes only `current_config_version`, `next_config_version`, `row_version`, and `updated_at_ms`; Agent is ACTIVE; new current version equals old next version and the just-inserted exact C; next and row version each equal old plus one; update time equals the statement's monotonic database-time expression; `WHERE` byte-compares org/Agent, expected old row version, expected old next version, and expected old current version. | Allowed exactly once. The trigger requires `changes() = 1`; zero or more aborts the parent INSERT and whole transaction. |
| Same-value UPDATE; display/status/creator/id change; nulling or skipping/backtracking a config version; direct row-version/time change; arbitrary direct DML; second CAS for the same C. | Reject before commit. There is no no-op UPDATE branch. |

`platform_agents_update_exact` independently proves the allowed field matrix for a top-level UPDATE. The C
AFTER trigger also embeds the full one-row CAS and `changes()` assertion, so correctness does not depend on a
nested Agent trigger firing when `recursive_triggers = OFF`. Operational open mandates and reads back
`recursive_triggers = ON`, while the replacement-attack suite runs both settings. Direct SQL cannot prepare
an unused valid C: parent birth itself performs the sole CAS, after which `next_config_version` has advanced.
An exact CAS loss maps to `REVISION_CONFLICT` only from the named trigger's pinned RAISE signature; unrelated
constraint/driver failures are never coerced.

B8 unknown-COMMIT recovery selects the monotone-descendant branch. Let C1/F1 be the attempted exact C at
version `v`, O1/A1/E1 its exact operation/assertion/audit, and `r` O1's captured old Agent row version. C1 is
still a successful committed operation when the reopen snapshot proves all of the following, even if a later
publisher has already advanced the Agent:

```text
O1/A1/E1/F1 are byte-exact and reverse-total;
O1.expected_next_config_version = v and O1.expected_current_config_version is null iff v = 1,
  otherwise exactly v - 1;
Agent.current_config_version = n for some n >= v;
Agent.next_config_version = n + 1;
Agent.row_version = r + (n - v + 1);
every configuration k in v..n exists densely and is a valid exact C;
every later Ck has its own unique input-equal Ok/Ak/Ek/Fk and B8 external closure;
Agent identity/status/creator/display fields remain equal to O1's captured prestate;
the final update time is a valid monotone database-time descendant.
```

Reopen returns C1's immutable receipt, never relabels Cn as C1, and a later authorization recheck governs
disclosure. Exact B7 clean absence of **every** handle-bound random id from every owner and reverse-binding
position and of the exact current-handle graph, plus O1's unchanged captured Agent prestate, is clean
rollback. A differently claimed configuration under noncolliding foreign ids is not the current-handle graph.
Only while every current-handle random id is clean-absent may a different complete configuration winner
advance the Agent and resolve the frozen handle as
`REVISION_CONFLICT`; C1 is then known rolled back and is not retried into the new version. If any handle-bound
random id is present, the B7 ordered classifier takes precedence: when every colliding id belongs to a
complete internally valid foreign graph the result is `ID_COLLISION`, while any partial, mixed, or impossible
graph is `CORRUPT_STORED_STATE`. Independently, C1 with no pointer descendant, a gap, wrong later O/A/E/F,
wrong row-version arithmetic, backward/current-pointer
mismatch, or unrelated Agent field drift is `CORRUPT_STORED_STATE`. The classifier never requires the Agent
pointer to remain exactly at C1 and never trusts an exception string.

The #53 cutline is equally exact. A new Tool/Skill parent uses Agent-admin `ASSET_PUBLISH`, one actor-fact
assertion, one `ASSET_PUBLISHED` audit whose typed arm fixes asset kind/version/digest, one B7 operation, the
already accepted child-first/#53-parent-last graph, and a later global
`platform_agent_asset_versions_actor_audit_exact` guard. An exact content-identity hit is a zero-DML result:
it creates no operation/assertion/audit and does not claim a new publication. The first Admin/Session facade
does not export this writer. The accepted #53 table bytes remain unchanged; only that named external guard,
common assertion/audit/API signatures, and final manifest composition are dependencies. `ASSET_PUBLISH` can
never close through `platform_actor_assertion_consumptions`.

Session remains the accepted exception:

```text
completed-operation declaration -> assertion -> Session -> all genesis children
-> SESSION_CREATED audit -> binding last -> COMMIT
```

The binding's exact completeness guard is the reverse-totality boundary. Another valid assertion, audit,
configuration, Session, namespace, proof, scope, or allocator cannot satisfy it.

For this first vertical, `platform_sessions_update_exact` is an unconditional rejection trigger: same-value,
title, status, creator/configuration, timestamp, and every other UPDATE all abort under recursive triggers ON
and OFF; DELETE/REPLACE/UPSERT remain separately closed. Session archive is **not** smuggled into that body.
The final global Session table still depends on a later accepted archive action/authorization/quiescence/
audit/retry matrix; until then the only accepted physical status is `ACTIVE` and this local table cannot earn
global-manifest credit.

For a versioned policy fact at current revision `r`, birth requires revision 1 and update requires exactly
`r + 1`. Every immutable revision has exactly one retained audit except the six initializer-seeded
organization-grant revision-1 rows, whose exact service-seed arm is separately closed. Completed reopen proves
the exact dense revision set, selector maximum, and audit/seed XOR. A later CAS therefore cannot erase the
historical parent named by an earlier actor assertion.

Policy same-state semantics are exact. A missing selector may be born only by an `ACTIVE` request with
`expectedRevision = null`; asking to revoke an absent selector returns `NOT_FOUND` with zero DML. For an
existing selector, compare the caller's positive expected revision before comparing state. A mismatch is
`REVISION_CONFLICT`. If the revision matches and requested state already equals the selected revision,
return `{ kind: "UNCHANGED", currentRevision: r }` with no operation row, assertion, audit, selector UPDATE,
or revision INSERT. This repeatable read-only outcome survives response loss. A different state creates
exactly revision `r + 1`. Replaying an already committed operation returns `{ kind: "REPLAYED", revision }`
after fresh authorization even if a later operation has advanced the selector; it never pretends the replayed
revision is still current.

### 4.4 Subject source and deterministic matching

The first product writer accepts no free-text subject. It receives a private, non-serializable subject
selection produced only from the current #54 auth-session snapshot:

- ACTOR is the exact current Actor id and uses the closed empty-string issuer sentinel;
- GROUP or ROLE is an exact retained current auth-session subject and carries the auth-session issuer; and
- the subject value is copied byte-for-byte without normalization.

This is sufficient to grant the seeded administrator GROUP during the first vertical and lets the UI choose
the current Actor or one of that Actor's verified GROUP/ROLE subjects. A future directory-backed grant to a
subject not present in the administrator's session requires a separately verified subject capability, not a
free-text compatibility branch.

The initializer's organization-administrator seed is exactly **12 physical rows**, not “six rows”: six
selectors followed by six immutable revision-1 rows in this deterministic action order:

```text
ADMIN_AGENT_LIST
ADMIN_AGENT_READ
AGENT_CREATE
CONVERSATION_MANAGE
ORG_ADMIN_GRANT_MANAGE
AGENT_ADMIN_GRANT_MANAGE
```

Every selector names revision 1; every revision is `ACTIVE`, has the exact seeded administrator GROUP and
issuer, uses the closed service-seed attribution arm, and has no actor assertion/audit. Deferred selector-to-
revision edges permit the six-selectors-then-six-revisions order; COMMIT and completed reopen require exactly
all 12 rows and no other revision-1 bootstrap arm. The admission GROUP remains distinct and grants none of
these actions.

The two initial Agent-admin grants and all four initial B grants target that **same seeded administrator
GROUP and issuer**, never whichever ACTOR happened to click the UI. This is the first B subject choice: it
keeps initial interaction access aligned with the administrator group while still requiring current #54
GROUP membership. Later ACTOR/GROUP/ROLE changes remain independent one-action policy writes.

“Seeded administrator GROUP” does not mean a seeded human. After publication, the first OIDC callback must
admit the human through the distinct admission GROUP and retain both the admission and administrator GROUP
subjects in that Actor's current #54 auth-session snapshot. The bootstrap facade accepts the administrator-
GROUP subject only from that private snapshot and byte-compares issuer/id to the 12-row seed; otherwise it
returns `FORBIDDEN` and creates no Agent or policy fact. No initializer-created Actor/session/subject row may
stand in for this admitted administrator.

The empty ACTOR issuer is a closed branch value, not normalization or fallback. Grant identities are
`WITHOUT ROWID` primary keys, whose columns are non-null; a nullable issuer inside that primary key is not an
available physical shape. GROUP/ROLE always retain their exact non-empty auth-session issuer.

Every authorizer executes fixed queries in one transaction. It tries exact ACTOR first, then GROUP, then ROLE;
within GROUP or ROLE it chooses the smallest BINARY UTF-8 issuer/id tuple. The returned explanation includes
the exact matched kind/id and grant revision. It is audit explanation, not a reusable capability.

### 4.5 Exact internal facade scope

Recommended module split, still `[A]`:

```text
registry-admin-policy-v12-schema.ts       seventeen-table markerless residual + local assertion
registry-admin-policy-v12.ts              private preparers, fixed readers/writers, typed errors
session-genesis-v12.ts                    complete binding-last Session writer/reopen classifier
```

No module returns a raw SQLite handle or generic SQL executor. The production composition receives only
private role-specific facades after exact-complete open.

The first Admin facade owns exactly:

```text
listAdminAgentsPage
readAdminAgentBootstrap
createAgent
setAgentAdminActionGrant             # one action
publishAgentConfigurationV2          # first composition supplies zero asset refs
createWebConversation
setConversationAgentMembership       # A
setInteractionActionGrant            # one B action
```

The first interaction facade owns exactly:

```text
listSelectableAgentsPage
createSession
listSessionsPage
openSession
```

`setOrgAdminActionGrant` is schema-supported but not exposed until the separately tested
`ORG_ADMIN_GRANT_MANAGE` product route is accepted. When exposed, its authorizing grant is organization
`ORG_ADMIN_GRANT_MANAGE`; its target is the distinct organization-admin action + exact subject + desired
state + expected revision, with `ORG_ADMIN_GRANT_CHANGED` audit. Asset publication, Agent/Session archive,
message and all other actions are absent rather than stubbed.

The facade-to-authority mapping distinguishes the **grant authorizing the operation** from the **exact fact
target being changed or read**. A target policy action is typed audit/fact data and can never authorize its
own management:

| Operation | Current authorizing grant | Exact action target scope | Assertion/audit |
|---|---|---|---|
| `listAdminAgentsPage` | organization `ADMIN_AGENT_LIST` | current organization page after cursor | none |
| `readAdminAgentBootstrap` | organization `ADMIN_AGENT_READ` | one exact Agent plus one exact Web namespace and fixed config/policy/grant projection | none |
| `createAgent` | organization `AGENT_CREATE` | pre-minted exact Agent id + canonical display input | `AGENT_CREATE` / `AGENT_CREATED` |
| `setAgentAdminActionGrant` | organization `AGENT_ADMIN_GRANT_MANAGE` | exact Agent + target Agent-admin action + exact subject + desired state + expected revision | same authorizing assertion action / `AGENT_ADMIN_GRANT_CHANGED` |
| `publishAgentConfigurationV2` | exact Agent `CONFIG_PUBLISH` | exact Agent + expected Agent row/config version + canonical C | same / `CONFIG_PUBLISHED` |
| `createWebConversation` | organization `CONVERSATION_MANAGE` | exact application/installation + pre-minted conversation id + initial ACTIVE revision | same / `CONVERSATION_CHANGED` |
| `setConversationAgentMembership` | exact Agent `INTERACTION_POLICY_MANAGE` | exact Web namespace + target Agent + desired A state + expected A revision | same / `CONVERSATION_AGENT_CHANGED` |
| `setInteractionActionGrant` | exact Agent `INTERACTION_POLICY_MANAGE` | exact Web namespace + target Agent + target B action + exact subject + desired state + expected B revision | same / `INTERACTION_GRANT_CHANGED` |
| `listSelectableAgentsPage` | current A + B `AGENT_SELECT` | current Web namespace page after cursor | none |
| `createSession` | current A + B `SESSION_CREATE` | exact Web namespace + Agent + pre-minted Session id + title + exact C | `SESSION_CREATE` / `SESSION_CREATED` |
| `listSessionsPage` | current A + B `SESSION_LIST` | exact Web namespace + Agent page after cursor | none |
| `openSession` | current A + B `SESSION_OPEN` | exact Web namespace + Agent + Session | none |

No operation accepts another row's action as a substitute.

Every facade call accepts a composition-private current-request identity capability. Interaction calls also
accept the installation-aware interaction capability. Provenance acceptance is the first operation; invalid
provenance returns `UNAUTHENTICATED` with an empty SQL trace, before selector/input parsing, id generation,
or SQL.

Executor attribution is not a facade or `openExisting` argument. A sealed deployment adapter first creates a
factory-private authenticated service capability; the opener factory captures it, and exact-complete open
byte-compares its principal to the one seeded `platform_service_principals` row before deriving the same-
instance writer context. The composition closes over that context when it constructs writers. Web request
data, tests outside the designated fixture factory, and exported callers can supply neither a service-
principal spelling nor a forged context. The separately captured B7 signer/verifier capabilities are factory-
private in the same way. Current user-identity provenance is still accepted first; the private service
context supplies executor attribution only and grants no human action.

The same exact landing replaces the current two-field interaction payload with only
`{ applicationId, installationId, conversationId }` in `verified-web-interaction.ts` and every consumer.
There is no optional installation, overloaded factory, legacy acceptor, or dual payload. Source-owner tests
must prove that no deployable entry retains the predecessor interface.

Pagination is live keyset pagination, not a hidden long-lived snapshot:

- Admin and selectable Agent pages use BINARY `agent_id`; Session pages use BINARY `session_id`. Page size is
  an integer 1..100, defaults to 50, and is signed into the cursor. Rows are ascending; the reader fetches at
  most `pageSize + 1`, returns at most `pageSize`, and emits a cursor after the last returned key only when the
  extra row exists in that page snapshot. `openSession` remains exact-key only.
- Every page opens a new read transaction and repeats current identity plus its exact Admin or A+B grant.
  There is no retained snapshot id, total count, offset, or cross-page read transaction.
- The opaque cursor is a versioned, MAC-authenticated private-codec token under a cursor-only subkey of the B7
  request root. It binds list kind, auth-session/Actor, org/application/installation, conversation/Agent where
  applicable, page size, last BINARY id, issue time, and expiry. Literal prefix/framing/domain bytes belong to
  the same hash-pinned crypto annex and cannot reuse the write-handle MAC domain.
- Recommended cursor expiry is the earlier of 15 minutes from the authority database-time sample used by the
  read and the bound #54 auth-session/provider expiry. Bad structure/MAC/binding is `INVALID_CURSOR`; a valid cursor
  past expiry is `CURSOR_EXPIRED`; current authorization loss is `FORBIDDEN`. Every failure returns no items
  and performs zero DML. Recommended HTTP mapping is respectively 400, 410, and 403; missing/invalid current
  authentication remains 401. Error bodies expose only `{ error: { code } }`, never decoded cursor claims.
- The exact response is `{ items, nextCursor, pageSize, consistency: "LIVE" }`, where `nextCursor` is string
  or null and no total is reported. Inserts with a key above the prior boundary may appear; inserts below it
  may be missed; immutable ids prevent duplicates from key movement. Revocation before a later page stops
  that page rather than serving an old snapshot.

All reads mint no id/assertion/audit, execute zero DML, and return only fixed projections. Browser selectors
can only narrow the current server-derived organization/application/installation/conversation scope.
The fixed item shapes are intentionally narrow: Admin Agent list returns Agent id/display/status/current and
next config versions/row version; Admin bootstrap returns that Agent, its current C identity, current
Agent-admin grant revisions whose subject is the current Actor or one of the exact current-session subjects,
and the selected conversation/A/B statuses and revisions for those same selectable subjects;
selectable Agent list returns Agent id/display/current C identity; Session list/open returns Session id/title/
status/created C identity and exact binding namespace. No row returns a service principal, auth-session token/
CSRF digest, prompt/config body, audit JSON, another subject's hidden grant, or a raw database value. The
literal property order and nullable shapes remain annex bytes, but adding a projection is an API change, not
an implementation optimization.

### 4.6 Typed error and retry boundary

Recommended internal error codes are exactly:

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
CORRUPT_STORED_STATE
COMMIT_OUTCOME_UNKNOWN
UNAVAILABLE
```

`UNAUTHENTICATED` precedes all selector/input/SQL work. Plain caller-domain failures are `INVALID_INPUT`.
Current denial is `FORBIDDEN`; a stale caller CAS is `REVISION_CONFLICT`; a structurally impossible retained
row is never hidden as denial and becomes `CORRUPT_STORED_STATE`. Known SQLite contention/I/O may become
`UNAVAILABLE`; raw programming/driver failures are not coerced into semantic errors.

### 4.7 B7 durable HTTP idempotency protocol

B7 is a complete recommended topology, not an “assertion or maybe another table” placeholder:

1. Publication separately captures one exact 32-byte **Registry request root**. It is not Decision #54's
   identity-ingress root: that key schedule has exactly verifier/provider/token/CSRF domains and cannot be
   extended by implication. A private crypto factory derives disjoint key-verifier, write-handle, and cursor
   MAC subkeys. `web_registry_request_key_profiles` retains only the installation-bound raw32 verifier.
   The write MAC length-frames, in fixed order, every stable identity/action/scope/id/time field and then the
   **exact bounded canonical request bytes themselves**. It never authenticates only a digest. Exact HKDF
   salt/info, HMAC framing/domain strings, token prefixes, token length, per-action byte bounds, and goldens must be
   Boss-confirmed and hash-pinned in the crypto annex before code; no implementer may choose them.
2. Each exposed named writer has its own same-origin `prepare` endpoint; there is no generic caller-supplied
   action dispatcher. The route fixes the action, first accepts current #54 request provenance, Origin, and
   CSRF, validates and canonicalizes that action's exact input into one owned immutable byte sequence, repeats current authorization, pre-mints operation, target,
   assertion, audit, trace, and action-specific fact ids; and returns
   `{ operationHandle, expiresAtMs }` with **zero SQL DML**. The opaque MAC-authenticated handle binds version,
   operation id, org/application/installation/auth-session/Actor, authorizing action, exact typed target scope,
   every pre-minted id, issued-at, expiry, and those exact canonical request bytes through the direct framed
   MAC input. It is not a grant and contains no secret key. A derived SHA-256 may be carried as a lookup/
   diagnostics value, but it is neither signature input substitution nor equality authority.
3. The recommended first-use lifetime is the earlier of five minutes from authority database time and the
   bound #54 auth-session/provider expiry. This deliberately leaves a bounded interval in which a completed
   five-minute handle can still be replayed under the same current auth session. The matching named commit
   endpoint accepts request provenance before the handle, independently canonicalizes the received body,
   verifies canonical structure plus the MAC over the stable fields and those bytes, then requires exact raw-
   byte route/request/body/scope/id equality before it begins a transaction and revalidates current identity
   plus the exact grant under lock.
   Prepare-time authorization never substitutes for this check.
4. If no operation exists and the handle is current, the locked writer first resolves the action's exact
   zero-effect terminal (`UNCHANGED` policy or #53 content hit); that branch returns with no operation or
   actor-fact rows. Otherwise it inserts its immutable `web_registry_write_operations` declaration before the
   actor-fact assertion. O stores the complete canonical request BLOB; every replay raw-byte compares it after
   canonical parsing. Action-specific CHECK arms
   type the target and result (Agent, configuration, asset, conversation, A, B, or Session), desired policy
   status/target action/subject/expected revision, authoritative canonical bytes, optional derived digest, and all exact ids; irrelevant
   columns are null. Deferred exact edges require the assertion, one typed audit, and one exact completed fact.
   The assertion/audit/fact has the reverse operation identity. Ordinary revision facts remain revision-last;
   Session's binding remains the final product/transaction seal. Thus a committed operation row is always a
   complete success and an uncommitted stateless handle leaves no database residue.
5. Every retry repeats current authorization before disclosure. A body or stable scope changed under the same
   handle fails MAC/binding as `INVALID_INPUT` before SQL. After that pre-SQL gate, resolve every random id
   bound by the current handle against every owner and reverse-binding position and apply these mutually
   exclusive sets in order:

   1. **Clean absent:** every current-handle random id is absent from every owner/reverse-binding position and
      the exact current-handle O/A/E/F/product graph is absent. A differently claimed fact under noncolliding
      foreign ids is not the current-handle graph. A current handle may enter its one accepted writer; an
      expired handle returns `IDEMPOTENCY_EXPIRED` and may not start work.
   2. **Exact current-handle completion:** the retained O canonical bytes and stable claims exactly equal the
      current handle, every bound id resolves exactly, and its O/A/E/F graph is complete, reverse-total, and
      internally valid. Return `{ kind: "REPLAYED", operationId, result }` with zero DML; an expired but validly
      signed handle may also disclose this result after current authorization.
   3. **Complete foreign collision:** set 2 did not match, at least one current-handle random id collides, and
      each colliding id belongs to a complete internally valid foreign graph. Return `ID_COLLISION`, require a
      newly prepared handle, and disclose none of the foreign graph, regardless of its canonical bytes or
      claims differing from the current handle.
   4. **Corrupt stored state:** every other presence is partial, mixed, or impossible and returns
      `CORRUPT_STORED_STATE`, even when derived digests match.

   Invalid MAC/binding is `INVALID_INPUT`, never an operation lookup oracle.
6. A native unknown COMMIT freezes the same handle and performs a fresh fixed reopen through that same ordered
   classifier. Exact current-handle completion is committed; clean absence is rolled back and may retry while
   unexpired; a complete foreign collision is `ID_COLLISION`; and every remaining presence is corruption.
   Only a native outcome that cannot yet be reopened is `COMMIT_OUTCOME_UNKNOWN`.
7. Cleanup is closed: unused handles are stateless and expire without rows; every committed operation, key
   profile, assertion, audit, and fact is retained for Alpha and rejects DELETE/replacement. There is no
   `ISSUED`, mutable status, lease, background cleanup, token table, or TTL deletion race. Future archival is
   a new accepted protocol, not hidden GC. The Alpha also has no request-root rotation branch; changing that
   root requires a new accepted reprovisioning protocol rather than accepting both old and new MAC domains.

The durable classifier is therefore:

| Observation under fresh current authorization | Result | DML |
|---|---|---:|
| Every current-handle random id and exact current-handle graph clean-absent; signed handle current | perform the one accepted writer | yes |
| Every current-handle random id and exact current-handle graph clean-absent; handle expired | `IDEMPOTENCY_EXPIRED` | zero |
| Exact current-handle canonical bytes/claims/ids and complete internally valid O/A/E/F graph | `COMMITTED` or `REPLAYED` exact result | zero on replay |
| At least one current-handle random id collides and each colliding id belongs to a complete internally valid foreign graph, regardless of differing bytes/claims | `ID_COLLISION`; prepare a new handle | zero |
| Any other presence is partial, mixed, or impossible | `CORRUPT_STORED_STATE` | zero |
| Native COMMIT unresolved after fixed reopen | `COMMIT_OUTCOME_UNKNOWN` | zero after reopen |

For `CONFIG_PUBLISH`, “complete graph” includes the B8 monotone-descendant classifier above; it does not mean
the Agent pointer must still equal the attempted C1 when a later fully closed configuration exists.

## 5. First vertical dependency and transaction order

The smallest dependency-safe order is:

```text
0  Keep #49/#50 service seed, #51 C, #53 asset parents, and #54 identity local slices byte-exact.
1  Boss confirms B1-B9, including the separate Registry-request root and 5-minute write/15-minute cursor caps.
2  Freeze #45 consumption physical parent/reverse signatures and the final assertion action partition.
3  Hash-pin request-crypto framing/goldens, the 17-table literal residual, trigger/index inventory, and APIs.
4  Close deployable source ownership; then install all markerless fragments inside the one outer publisher.
5  Within this Registry/identity/admin slice, exact-empty publication inserts exactly one service principal,
   the one unique #54 Web installation, its one request-key profile, and the 12 organization-authorization
   rows (six selectors + six revisions); other accepted global seeds remain with their own owners. This slice seeds
   zero Actor identities, auth sessions, auth-session subjects, assertions, audits, operations, Agents, or
   conversations. Completed reopen accepts only the byte-exact same service/installation/root verifier/
   profile/authorization seed and writes nothing.
6  Add cross-authority #53 asset and #51 configuration audit guards, B8 Agent CAS, and Session binding late guard.
7  Implement raw/fatal readers plus current identity/Admin/A+B authorizers and exact live cursor codec.
8  Implement B7 prepare/accept/reopen, then W1, W2a/W2b, W4, W5, W6a..W6d.
9  Implement final zero-reference configuration preparation/write/read (W3).
10 Complete every real Session-genesis parent, then implement operation-first/binding-last W7.
11 Implement zero-DML Admin/Agent/Session reads and HTTP status/response mapping.
12 Pass local/cross-driver/race/crash/kill/current-byte/source-owner review gates.
13 Freeze the later Agent/Session archive matrices; only then may the final residual enter the global manifest.
14 Only exact-complete operational open may compose OIDC, same-origin HTTP, and browser UI facades.
```

The user-visible bootstrap state is always reconstructed from SQL facts:

```text
Agent exists
+ both Agent-admin action facts ACTIVE
+ current exact C exists
+ conversation ACTIVE
+ A ACTIVE
+ four named B facts ACTIVE
= Session creation enabled
```

No browser-local wizard flag participates.

## 6. Minimum RED -> GREEN evidence package

### G1 — schema and source ownership

G1 does not paraphrase or replace #54's gate. It first runs the exact current
`registry-v7-replacement-exclusion.test.ts` bytes at SHA-256
`c1b60ff5b09d493f84aff3ac745b67b9c452e7488104bf0c903f3bbe7afb187b` unchanged, including every RED control,
hash map, allowlist, raw signature, and mixed-install test. A separate successor gate then applies the same
every-entry/inode/AST/raw-byte algorithms to the additive owners/signatures below; it never substitutes for
the unchanged prerequisite, and a weaker successor algorithm earns zero credit. The inherited-and-extended
closure is exactly:

- every `.ts/.tsx/.mts/.cts/.js/.jsx/.mjs/.cjs` file is an esbuild entry with `treeShaking: false` and external
  packages; every closure and direct importer is compared by realpath `dev:ino`, including extension
  substitution, percent/file-URL spelling, symlink, hardlink, generated sibling, self-owner, and transitive
  bundle identity. Production closures reach no test or three byte-pinned non-product child/helper files;
- recursive raw-file enumeration follows directory identities, rejects every symlink escape outside the
  runtime root, and scans every regular deployable byte—not only parsed source—including JSON, HTML, native,
  worker, generated, fixture, and other asset payloads. Every authority signature must appear in its exact
  non-empty owner-inode set and nowhere else;
- every `package.json` keeps `imports` and `exports` absent; every `tsconfig.json`/`jsconfig.json` keeps
  `baseUrl` and `paths` absent; `#`, absolute, `file:` and production alias specifiers reject. Bare `module`
  rejects. Every bare package realpath stays inside the installed `node_modules`; the production allowlist
  remains exactly `@earendil-works/pi-agent-core`, `@earendil-works/pi-ai`,
  `@earendil-works/pi-ai/api/openai-responses.lazy`, `@grpc/grpc-js`, `@grpc/proto-loader`,
  `better-sqlite3`, and `yaml`, while `@earendil-works/pi-agent-core/node` rejects. Successor authority owners
  get exact direct-importer and transitive host-capable-dependency allowlists; any new network/process/
  filesystem/native-capable dependency or changed realpath rejects;
- production imports/exports/import-equals reject `module`, `node:module`, programmatic `node:test`,
  `node:cluster`, `node:repl`, `node:inspector`, `node:inspector/promises`, `node:vm`,
  `node:worker_threads`, and every `tsx/` loader. Non-`node:` synthetic schemes reject. Dynamic import and
  CommonJS `require` must be literal and pass the same module audit; nonliteral CJS/dynamic loading rejects;
- CJS/module internals and registration are closed: `module.require`, `process.mainModule.require`,
  `Module._load`, `Module.runMain`, `module.register`, `module.registerHooks`, `module.createRequire`, and
  aliases/calls reached through `process.getBuiltinModule` reject. `process.dlopen`, `process.binding`,
  `process._linkedBinding`, `process.execve`, `process.chdir`, and `process.loadEnvFile` reject;
- code generation/alternate execution rejects `eval`, `Function`, `AsyncFunction`, `GeneratorFunction`,
  `.constructor`, `Worker`, aliases, and new expressions. The sole existing `manifest-check.ts` Function
  anchor and `ui.html` escape expression retain their exact #54 byte/hash seals; no successor exception is
  added;
- `node:child_process`/`child_process` is legal only in the exact SHA-pinned current TCB files
  `docker-workspace-controller.ts`, `fleet.ts`, `fleet-crash-matrix.ts`, `fleet-isolation.ts`,
  `fleet-lifecycle-check.ts`, `fleet-route-rotation.ts`, and `manifest-check.ts`. The current non-product
  `fleet-server-http-test-support.ts`, `fleet-server-shutdown-child.ts`, and
  `fleet-hard-loss-runtime-child.ts` hashes/reachability remain exact. Successor owners add no child-process
  importer;
- parent environment is checked before the audit and rejects own keys `NODE_OPTIONS`, `NODE_PATH`,
  `NODE_PRESERVE_SYMLINKS`, `NODE_REPL_EXTERNAL_MODULE`, and `TSX_TSCONFIG_PATH`. Direct/aliased assignment,
  compound assignment, deletion, `Object.assign`, `Object.defineProperty`, `Object.defineProperties`, and
  `Reflect.defineProperty` mutation of `process.env` or an alias rejects;
- every SQLite constructor alias has literal options with no spread/computed escape; Node `allowExtension`
  is absent or literal false; better-sqlite3 `nativeBinding` option/property rejects; `loadExtension`,
  `enableLoadExtension`, SQL `load_extension`, raw generic opener/SQL/database handles, writable attached
  databases, and TEMP authority objects reject. Only the exact final production publisher/existing-only
  opener constructs a driver, reads back required PRAGMAs/extension-disabled state/path fingerprint/manifest,
  and returns role facades;
- successor raw signatures extend the inherited set with every new 17-table DDL name/unique trigger phrase,
  request-root HKDF/HMAC domain and API token brand, O/A/E/F action/fact-kind matrix, installation-aware
  interaction capability, fixed reader/writer/facade/error/cursor signatures, and old two-field payload/API
  negations. Historical 76-object SQL/settings/audits/actions/digests/factories and all five same-named old
  configuration/asset definitions remain confined to their exact historical inode owners; the current five
  names are accepted only from the pinned #51/#53 owner inodes, never copied bytes; and
- independent exact object/column/key/collation/FK/autoindex/trigger oracles run on both SQLite drivers, with
  missing/extra/reordered/changed/case/TEMP/attached/database-list-shadow and every PK/UNIQUE conflict form
  under recursive triggers ON/OFF. Both historical/successor install orders, fail-after-each-object, nested
  savepoint, caller outer rollback, completed reopen, and mixed-owner attempts leave zero partial seed/marker;
  the markerless residual installer itself leaves the caller transaction active and writes no seed/marker.

`[V]` On this snapshot, `npm run --silent registry-v7-replacement-exclusion` passed the unchanged prerequisite
21/21. That proves only the current #54 gate bytes; the additive successor owners/signatures above do not yet
exist and receive zero implementation credit.

### G2 — identity, assertion, and authorization

- provenance-first empty-SQL negatives;
- current #54 session/Actor expiry, revocation, issuer, installation, subject-count and subject-snapshot
  rechecks;
- this slice of exact-empty publication has one service principal + one unique #54 installation + one request-
  key profile + six organization selectors + six seed revisions and zero Actor/session/subject/assertion/
  audit/operation row; other global seed owners are neither counted nor reopened here;
- exact 12-physical-row organization bootstrap (six selectors plus six revisions), both-group first-admin,
  admitted human's current snapshot contains both distinct admission/administrator GROUPs, the latter is
  byte-equal to the seed and targets the two first Agent grants/four first B grants, and service-principal-not-
  human controls;
- ACTOR/GROUP/ROLE positives, deterministic precedence and byte order;
- missing A, missing exact B action, wrong admin plane, cross-org/app/install/conversation/Agent/Session,
  subject swap, revision swap, and revoke-while-lock-waiting negatives; and
- authorized reads prove zero assertion/audit/DML.

### G3 — fact/audit reverse totality

- actor-fact assertion-only COMMIT fails; only the three #45 actions admit retained ISSUED/EXPIRED_UNUSED
  assertion-only state, and each accepts at most one exact consumption. Audit without fact, fact/revision without audit,
  different valid assertion/audit, wrong action, wrong fact revision, partial nullable arm, and cross-scope
  substitutions all fail;
- for each nine action/fact-kind rows, omit/swap/duplicate O, A, E, or F; collide the O action-specific UNIQUE
  fact identity; cross fact-kind/action/scope; and require statement/COMMIT failure in both insert orders. #51/
  #53 stay byte-identical while their external existing-key triggers prove F→O; Session binding-last proves
  its O/A/E plus genesis graph;
- dense revision history, current audit correlation, retained old audits, exact database time and executor
  service parent pass;
- fail before/after every assertion/audit/fact/CAS statement leaves the whole action absent; and
- exact current-handle replay is zero-DML; a changed handle/body rejects before SQL, a complete foreign
  random-id graph is `ID_COLLISION`, and only partial/mixed/impossible stored state is corruption.

### G4 — W1 through W6

- canonical Agent birth and immutable creator fields;
- two separately recoverable Agent-admin actions;
- prompt-only zero-ref configuration with v2 codec, exact C, Agent pointer/counter CAS, typed audit and
  raw/fatal reopen;
- server-owned conversation id and installation parent;
- separate A and four exact B action facts; and
- concurrent same/different desired state, stale CAS, denial, known rollback, response loss, unknown COMMIT,
  close/reopen, and process-kill schedules; same expected revision + same state is zero-DML `UNCHANGED`, while
  stale expected revision wins as `REVISION_CONFLICT`; and
- B8 direct-DML, all disallowed field matrices, CAS-zero, C/audit swap, second-CAS, unrelated-trigger-error,
  and recursive-triggers ON/OFF controls prove no audited C can retain a stale Agent pointer; and
- unknown-COMMIT schedules reopen C1 while current, after valid C2..Cn, after another-operation advance with
  every current-handle random id clean-absent, and after every gap/wrong O/A/E/F/row-version/current-next/
  immutable-field mutation: exact C1 or its dense monotone descendant succeeds; only clean-absent ids plus a
  foreign configuration winner conflict; complete foreign-id collisions precede that conflict; every partial
  descendant is corruption.

### G5 — W7 and reads

- omit/swap/change every one of the nine accepted Session-birth nodes and require statement/COMMIT failure;
- cross-Agent/config/conversation/installation/assertion/audit/proof/scope/allocator negatives;
- no model, sandbox, non-genesis Transcript entry, materialized Workspace, or external effect;
- list/select/open rerun the exact current authorization in one snapshot and never reuse a prior selection;
- keyset boundary, concurrent insert/revoke, leakage, malformed UTF-8 and raw stored corruption controls; and
- exact replay/unknown-COMMIT recovery returns only an exact complete Session summary;
- every `platform_sessions` UPDATE form, including same-value, fails under recursive triggers ON/OFF; and
- live pagination cursor MAC/scope/session/page-size/boundary/TTL errors, insert-above/insert-below behavior,
  revoke-between-pages denial, fixed response keys, null terminal cursor, and absence of total/snapshot state.

### G6 — B7 crypto, retry, and retention

- independent root/key-verifier/write/cursor domain separation and golden vectors; #54 root/token/CSRF values
  cannot validate a Registry handle or cursor and vice versa;
- per-action goldens prove the write MAC's fixed length framing includes every stable scope field and the exact
  canonical request bytes directly; for the current handle, same digest/different request bytes, same
  semantics/noncanonical bytes, truncation/concatenation, field-boundary shift, and digest-only substitution
  all reject before SQL;
- forged, truncated, noncanonical, cross-Actor/session/org/app/install/action/scope/body/id, expired-new-work, and
  token-replay controls; provenance/Origin/CSRF/current authorization are repeated in the specified order;
- exact operation graph after fail/kill before and after every statement and COMMIT response loss exercises
  the ordered partition: all current-handle ids/graph absent, exact byte/claim-equal completion, every
  colliding random id in a complete internally valid foreign graph despite different bytes/claims, and every
  partial/mixed/impossible remainder. Completed replay after expiry is read-only, absent expiry is
  `IDEMPOTENCY_EXPIRED`, and CONFIG foreign-winner conflict is reachable only from all-random-id clean absence;
- unused prepare produces zero rows; committed operations and profiles reject every delete/replace/update/
  upsert spelling; and no cleanup worker, token table, mutable status, or dangling prepared operation exists.

### G7 — aggregate

Run every #49-#54 local gate, session proof/execution gates, configuration-v2/C gates, publication foundation,
source-owner exclusion, typecheck, diff check, independent current-byte P0-P3 review, and mandatory Fable
review after the last byte change. Local green remains zero global/product credit until the exact final
manifest, initializer, reopen, OIDC, HTTP, and browser gates pass.

## 7. Minimal explicit Boss choices

These choices materially change SQL, transaction count, recovery, or public behavior. The recommended branch
above is one coupled answer; implementation must not select them silently.

| ID | Recommended choice | Alternative impact |
|---|---|---|
| **B1 — grant cardinality** | One action-specific selector plus immutable retained revisions per exact subject/scope; eleven first-bootstrap writes. | A sealed multi-action revision needs action children, completeness seals, different audit cardinality, bulk retry and a seven-write bootstrap. An in-place row loses exact historical grant parents. |
| **B2 — assertion/audit shape/order** | Disjoint actor-fact and #45-consumable assertion actions; actor-fact cannot commit alone; one typed audit table including #53; O has unique/deferred action-specific A/E/F edges; every residual F points back, frozen #51/#53 use external existing-key triggers, Session binding closes last; no JSON authority. | A generic closure/status table duplicates #45; per-action audit tables increase inventory; a one-way nullable O pointer permits orphan/swapped success; modifying frozen #51/#53 reopens accepted local bytes. |
| **B3 — subject source and first subject** | Policy UI may select only current Actor and exact GROUP/ROLE subjects in the current #54 snapshot. Both first Agent grants and all four first B grants target the exact seeded administrator GROUP/issuer. | Directory search/grant requires a new verified subject source and retention contract; per-click Actor would silently narrow bootstrap access; free text is rejected. |
| **B4 — conversation and initial inputs** | Explicit `CONVERSATION_MANAGE`; server CSPRNG conversation id; Agent display 1..256 UTF-8 bytes; optional Session title 1..512; prompt-only config up to the accepted 65,536-byte bound, zero built-ins/assets, policy all `none`. | Deterministic/implicit conversation birth merges actions; fixed Vector 1 or built-in selection changes product input and C. Exact conversation-id prefix/grammar still needs to be pinned in the byte packet. |
| **B5 — policy lifecycle** | ACTIVE/REVOKED alternate only through exact `current_revision + 1` immutable revisions; expected-revision mismatch wins; same revision+state is zero-DML `UNCHANGED`; absent+REVOKED is `NOT_FOUND`; no delete/deny row. | Writing an audit/revision for same-state creates false change history; terminal revocation prevents correction; in-place update/delete destroys historical parents. |
| **B6 — pagination** | Per-page live read transaction; BINARY-id keyset; default 50/max 100; private MAC cursor expiring by min(database time + 15 minutes, auth expiry), bound to request identity, exact scope, list kind, page size and last key; fixed LIVE response and errors. | Snapshot paging requires a retained snapshot/TTL/cleanup owner and different consistency contract; unsigned cursor permits ambiguous tamper errors; offset/unbounded reads are rejected. |
| **B7 — durable HTTP retry** | Separate Registry-request root/verifier; stateless prepare; the MAC fixed-length-frames stable claims plus exact canonical request bytes directly; O retains those bytes and raw equality is authoritative, digest only derived; first use by min(database time + 5 minutes, auth expiry); current-auth replay, expired-complete replay, absent-expired rejection, permanent retention. Residual count is 17 tables. | Digest-only MAC/equality admits collision/substitution ambiguity; reusing #54 domains violates #54; an in-memory handle loses restart retry; durable ISSUED rows add cleanup/reconciliation; assertion-only retry cannot bind every F. |
| **B8 — configuration pointer closure** | `CONFIG_PUBLISHED` audit precedes #51 C; the external C AFTER-INSERT trigger owns exact Agent CAS/`changes()=1`; Agent guard is safe with recursion OFF. Unknown-COMMIT accepts exact C1 O/A/E/F plus current C1 or a dense fully closed later-C/Agent row-version descendant; only all-handle-id clean absence plus a foreign configuration winner conflicts, while complete foreign-id collision and corruption take precedence; every partial/gapped descendant is corruption. | Requiring pointer==C1 reports false failure after valid C2; accepting merely pointer>=C1 accepts gaps/swaps; relying only on recursive Agent guard fails with recursion off; a seal table changes authority shape. |
| **B9 — Agent/Session mutable cutline** | Agent admits birth plus the B8 CAS only. `platform_sessions_update_exact` rejects every UPDATE, including same-state. Agent edit/archive and Session archive remain disabled and block final global publication until separately accepted matrices exist. | Adding archive now requires action, grant, field, quiescence, audit, operation and recovery semantics; permitting generic/same-value UPDATE creates an unowned lifecycle branch. |

The smallest valid Boss confirmation is therefore not “use the historical Registry.” It is: accept or reject
the complete recommended B1-B9 branch, then hash-pin one literal schema annex, one API/writer/reader annex,
and one independent TDD/owner annex. B9 means this branch can earn a local vertical foundation but cannot by
itself close the complete successor residual for global publication.

## 8. P0-P3 readiness findings

### P0 — blocks exact DDL, API, or product implementation

1. B1-B9 are not accepted. Exact SQL/API bytes would silently choose material design without Boss.
2. Decision #45's semantic consumption carrier is accepted, but its literal table/key/FK/reverse-guard bytes
   remain unfrozen. The final assertion table cannot be independently hash-pinned or globally published.
3. Agent/Session edit/archive action matrices remain open. Under recommended B9, this local package is not
   final-manifest-ready.
4. The separate B7 Registry-request root capture, key schedule/token/cursor bytes, verifier profile seed, and
   goldens are proposed but unaccepted; #54's root cannot substitute.
5. The exact OIDC/deployment-profile/admin-seed parent, real identity writer/reader, and concrete root/secret
   adapter are absent. #54 local bytes are not current Web authentication.
6. Configuration preparation/write/read, Agent pointer/audit/#53 cross-guards, B8 CAS, and exact completed reopen are
   absent even though #51/#52 local codec/schema foundations are green.
7. The complete Session genesis parents, operation edge, and binding late guard are not one installed, reviewed writer graph.
8. The final source-owner allowlist/closure, global manifest, initializer/reopen, HTTP status/Origin/CSRF
   composition, and UI do not exist. Internal SQL retry or local schema gates cannot substitute for them.

### P1 — likely authority or recovery failures

1. Evaluating A and B in separate statements/snapshots, or reusing `AGENT_SELECT` for another action, widens
   interaction authority.
2. A generic audit JSON, audit-after-response, or fact without a reverse edge permits valid-looking swapped
   rows and false success.
3. A mutable grant row, even with dense audit events, makes old assertion snapshots lack an exact retained
   grant parent after the next CAS. Selector-plus-immutable-revision closure is required.
4. Free-text GROUP/ROLE input turns browser spelling into policy authority.
5. Returning a completed retry before rechecking current authorization leaks a now-forbidden result.
6. Optional installation id, old interaction capability, or historical facade creates a compatibility path.
7. Letting actor-fact assertions commit alone, or giving a #45 action an actor-audit arm, creates two success
   classifiers for one assertion.
8. Reusing #54 crypto, persisting unclosed intent rows, deleting expired operations, or allowing expired
   handles to start new work breaks B7 binding/recovery.
9. Depending on recursive Agent triggers or mapping arbitrary constraint failures to CAS conflict can retain a
   false C pointer result or hide corruption.
10. Digest-only handle/O equality can accept a request the signer never framed; exact canonical bytes must be
    direct MAC input, retained, reparsed, and raw-compared.
11. One-way O→F or F→O linkage lets a valid assertion/audit/fact from another operation close success; every
    action/fact-kind needs the named two-way owner, including external #51/#53 triggers and binding-last Session.
12. Requiring `Agent.current_config_version = C1` during reopen creates false unknown-COMMIT failure after a
    valid C2; accepting any larger version without dense O/A/E/F and row-version proof hides corruption.
13. Reimplementing a subset of #54's loader/source audit misses programmatic/CJS/native/environment/raw-asset
    escapes; the pinned current gate must run wholesale before the additive successor signatures.

### P2 — product correctness and operability

1. Exact conversation/operation-id grammar, every per-action canonical request envelope/property order/byte
   bound, HTTP status/body bytes, request-crypto prefix/framing/domains, cursor bytes, and error/status mapping
   must be pinned in the next annex; their semantics are selected above.
2. Partial eleven-write bootstrap needs server-fact progress projection and explicit retry UX; it must report
   the exact 12-row organization seed separately from the eleven post-login writes.
3. Display/title escaping and raw UTF-8 corruption must be covered at SQL reader, API serialization, and DOM
   rendering boundaries.
4. Current-session-only subject selection is intentionally narrow; directory-backed grants remain later.
5. Live paging intentionally may miss a concurrent insertion below the prior key; UI copy must not call it a
   stable snapshot or display a total.

### P3 — non-blocking after the vertical is exact

1. Wizard versus separate pages, copy, empty-state polish, and richer display metadata.
2. Read-only correlation display for assertion/audit ids; full audit export is a later action.
3. Bulk orchestration over independent action writes, provided it never claims atomicity it does not have.

## 9. Adversarial review disposition

The packet was attacked against the most likely failure paths:

1. **Historical-core subtraction:** rejected because differently named settings, actions, triggers and facades
   remain authoritative even after direct table collisions are removed.
2. **One generic whitelist:** rejected; A, B, Skill `allowed-tools`, and administrator grants retain different
   owners and questions.
3. **Read authorization creating history:** the historical behavior is explicitly replaced; all four first
   reads are zero-DML.
4. **One action set hiding partial grants:** the recommendation chooses per-action selectors/revisions and
   makes eleven recoverable writes explicit.
5. **Audit as an afterthought:** audit is a typed pre-parent in every ordinary write and a mandatory child of
   Session binding-last birth.
6. **Current row plus audit mistaken for retained revision authority:** rejected during this review. A later
   CAS removes the exact grant row version even if an audit remains. The correction uses a selector-first,
   immutable-revision-last graph; audit and revision are both retained and exact-linked.
7. **Free-text policy subject:** rejected in favor of a private capability from current retained identity
   subjects.
8. **Schema fragment presented as product:** P0 retains identity/global opener/HTTP/UI and complete Session
   blockers; no product or global credit is claimed.
9. **In-process retry presented as browser idempotency:** rejected. B7 now has a separate root/verifier
   profile, stateless signed prepare handle, typed retained completion row, expiry/replay/unknown-COMMIT
   classifier, and closed no-cleanup retention rule; public writes remain blocked until its exact bytes exist.
10. **Assertion-only ambiguity:** rejected. Actor-fact assertion-only COMMIT fails; only the three accepted #45
    actions have durable ISSUED/EXPIRED_UNUSED state and close through the one-use consumption carrier.
11. **Authorization action confused with managed action:** rejected. Every facade separately names its current
    authorizing grant and typed target policy action/scope.
12. **Recursive-trigger dependence:** rejected. B8 duplicates the exact CAS/row-count proof in the C trigger,
    and Session UPDATE rejects unconditionally; both recursion settings are required tests.
13. **Same-named tables called legacy:** corrected. The five #51/#53 successor tables are current imported
    parents; only the 76-object-core definitions/copies/semantics are rejected.
14. **Birth-only package presented as final residual:** B9 explicitly keeps it outside the final global
    manifest until Agent/Session edit/archive matrices close.
15. **Digest mistaken for request equality:** rejected. The write MAC directly length-frames canonical request
    bytes, O retains them, replay reparses/raw-compares them, and the digest is derived only.
16. **C1 success tied to a stale pointer snapshot:** rejected. B8 reopen accepts C1 through an exact dense
    O/A/E/F descendant chain and row-version arithmetic, while every partial/gapped chain is corruption.
17. **Generic operation pointer called reverse totality:** rejected. The packet names all nine action/fact-
    kind O↔A/E/F owners, external frozen-#51/#53 F→O triggers, and Session binding-last closure.
18. **A summarized loader audit called #54-equivalent:** rejected. G1 executes the SHA-pinned current #54 gate
    wholesale and only then adds successor signatures/importer sets, including every-entry/inode/raw-asset,
    programmatic/CJS/native/environment/TCB/package surfaces.
19. **Seeded human identity:** rejected. Publication seeds only service principal, installation, key profile,
    and 12 authorization rows; the first human must later be OIDC-admitted and carry both distinct GROUPs.

**Verdict:**
`PREPARATION_READY_FOR_INDEPENDENT_RE-REVIEW — RECOMMENDED B1-B9 BRANCH IS CLOSED AT THE SEMANTIC/TOPOLOGY LEVEL; NOT BOSS-CONFIRMED, NOT BYTE-READY, NOT GLOBAL-MANIFEST-READY, AND NOT IMPLEMENTATION-AUTHORIZED.`
