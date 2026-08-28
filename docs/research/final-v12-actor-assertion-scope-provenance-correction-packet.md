# Final-v12 actor-assertion scope/provenance correction packet

**Status:** `[U] READY FOR BOSS EXACT CONFIRMATION / CORRECTED WHOLE RESEARCH BRANCH / DO NOT
IMPLEMENT`.

This packet stops the literal successor Registry/Admin annex because two Boss-accepted inputs cannot both
be satisfied. It presents one corrected whole research branch. Boss may accept or reject this packet's exact
postimage; there is no partial acceptance, silent default, implementation inference, or compatibility path.

Acceptance would supersede the coupled branch as current drafting authority. Its acceptance was recorded by
`final-v12-exact-annex-coupled-choice-acceptance-receipt.md` at SHA-256
`402a0e04e36eab487845ca52a1c2e44607a35617f8b9cc8c97334a9400fb0f61`. The old packet and receipt remain
immutable historical evidence. The corrected branch carries the old coupled branch in full except for the
exact actor-assertion physical replacement and its necessary Web-scope semantic correction in section 4
below. It still authorizes research drafting and independent review only.

## 1. Exact inputs, precedence, and invalidation

Snapshot: 2026-08-15, intentionally dirty shared worktree.

| Input | SHA-256 | Role |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | Process, confirmation, adversarial-review, and no-compatibility rules. |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | Normative authority, attribution, and application-boundary rules. |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | Latest accepted Decisions #49-#54. |
| accepted #53 exact schema draft | `36e8ff1b13adbdfe4453bd5b87f91c94840d5127a5ff31207319da7ba797449a` | Normative exact asset-parent SQL input. |
| current #53 schema owner | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | Implemented exact fourteen-object asset slice. |
| current #54 schema owner | `cc4607b99cd7501e3f20954c5fb1ab598acbb40b748055e07656ed7d06eb1ddd` | Implemented exact auth-session parent and key domains. |
| successor semantic packet | `e750e279e5807005adafb41b60a763cf943e777835184df90624d6c053c6ce76` | Accepted-topology subordinate detail. |
| successor exact candidate | `5151d8424c58849d4a02e61e4a19e1ecc8eff60f4a0b5b570d799fdd5249db01` | Candidate physical list selected by the prior coupled packet. |
| shared-interface/source-owner draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | 15-group/71-slot grammar and joint-interface identities. |
| accepted coupled-choice packet | `f4e6b56f8466109bdae78ae6969b8cd9a79a16c7549315f7b0923833aca3555a` | Current atomic research drafting branch. |
| coupled-choice receipt | `402a0e04e36eab487845ca52a1c2e44607a35617f8b9cc8c97334a9400fb0f61` | Evidence of Boss acceptance; superseded as current drafting authority only if this packet is accepted. |

Authority remains: core principles -> latest accepted decision -> non-conflicting live spec -> falsified
exclusions -> accepted research confirmation. A lower research packet cannot override accepted #53 SQL.
Any changed load-bearing byte requires a semantic diff, new pins, independent current-byte review, and a new
Boss confirmation. It never creates a compatibility branch.

## 2. Proven P1 contradiction

### 2.1 The successor candidate selected non-null columns

`[V]` The successor exact candidate defines `?` to mean SQL NULL is allowed and says the listed column order
is exact (`successor-registry-admin-exact-annex-draft.md:280-283`). Its actor-assertion projection then lists
`application_id, installation_id` without `?` (`:313-322`). Under that document's own grammar, both columns
are non-null in every assertion row.

`[V]` The accepted coupled packet selects the complete successor candidate branch, including every section-4
candidate column order and the duplicated assertion/audit explanation columns
(`final-v12-exact-annex-coupled-choice-confirmation-packet.md:72-96`). Boss's receipt records atomic
acceptance of those eleven groups (`final-v12-exact-annex-coupled-choice-acceptance-receipt.md:5-20`).

That choice does not say that the explanation columns duplicate request provenance. Under accepted #52,
retained explanation is the matched selector plus the action/fact authorization scope and revisions. The
selected assertion column order contains no separate `request_application_id` or
`request_installation_id`; interpreting choice 2.2(5) as if it selected those absent columns would add a
twelfth, unconfirmed physical choice.

### 2.2 Accepted #53 requires SQL NULL

`[V]` The exact accepted #53 trigger
`platform_agent_asset_versions_creator_scope` succeeds only when its `ASSET_PUBLISH` assertion has:

```text
session_id IS NULL
application_id IS NULL
conversation_id IS NULL
```

Those are literal trigger predicates in the accepted exact schema draft
(`decision-53-exact-schema-draft.md:441-469`) and current schema owner. The draft also explicitly says the
asset slice does not assume an installation column on the future assertion parent (`:437-438`). Decision #53
pins those SQL bytes as normative and requires an exact Agent-scoped `ASSET_PUBLISH` assertion.

### 2.3 Authority closure for the residual-preparation overstatement

`[V]` The subordinate successor semantic packet says that every assertion carries installation atomically
and has no optional installation (`successor-registry-admin-residual-preparation.md:65-80`, especially line
72). Read literally across every action, that sentence conflicts with accepted #52's scope partition and the
only #53-compatible normalized physical model.

Accepted #52 is more specific and higher authority:

- it makes organization administration organization-scoped and Agent administration Agent-scoped, never
  conversation-entitled (`docs/decisions.md:5258-5279`);
- it calls only `CONVERSATION_MANAGE`, `INTERACTION_POLICY_MANAGE`, and `SESSION_CREATE` exact Web-namespace
  actions in the accepted administration matrix (`:5271-5279`); and
- its no-optional-installation rule governs the installation-aware interaction payload and exact Web
  namespace (`:5194-5200`, `:5230-5242`), not organization/Agent-scoped assertion facts.

Therefore line 72 is a subordinate overstatement, not a mandate to duplicate request provenance into every
assertion. If this whole correction is accepted, its exact corrected consequence is:

> All conversations, A facts, B facts, and bindings carry the exact Web namespace. Every assertion, reader,
> or writer that is Web-namespace-scoped carries `application_id`, `installation_id`, and `conversation_id`
> atomically; an organization- or Agent-scoped assertion carries none of the three. No optional installation
> id or old two-field payload exists within a Web namespace.

This correction does not make installation optional inside a Web namespace. It says that an organization-
or Agent-scoped assertion has no Web namespace at all. #53 alone does not require assertion
`installation_id IS NULL`; accepted #52's action-scope partition plus selected Alternative N below does.

### 2.4 Why no literal annex can repair this locally

For an `ASSET_PUBLISH` row, `application_id` cannot be both SQL `NOT NULL` and SQL `NULL`. A trigger order,
deferred FK, sentinel, empty string, view, alias, extra cross-guard, or application-side validation cannot
make the conjunction satisfiable. Changing #53 would reopen an already implemented and accepted fourteen-
object owner. Ignoring #53 would create an asset route that can never publish a parent.

**P1 disposition:** the requested literal R DDL, 71-trigger body inventory, R/Operations cross-guards, and
dependent operational annex are `HOLD`. No transient R hash or guessed SQL is stable input to a sibling
annex.

## 3. Smallest coherent physical alternatives

Alternatives N, S, and H preserve fresh-only final v12, the selected R owner paths, the 17 table names/order,
the action partition, the exact #53 source bytes, and no implementation authority. Alternative R documents
the wider rejected branch that would instead reopen #53.

### 3.1 Alternative N — normalized auth-session provenance, nullable action scope (recommended)

Keep the existing `platform_actor_assertions` column names and order. Change only
`application_id` and `installation_id` from non-null to arm-typed nullable columns; `conversation_id` remains
arm-typed nullable. Keep `auth_session_id` non-null.

Request provenance is not lost or reconstructed from caller input. The exact #54 parent already retains an
auth-session row whose identity/provenance fields remain immutable across its sole terminal revocation, and
declares `UNIQUE (auth_session_id)` plus the complete unique
`(org_id, application_id, installation_id, auth_session_id, actor_id)` tuple
(`registry-identity-ingress-v12-schema.ts:376-387`). The assertion therefore uses an immediate FK from its
non-null `auth_session_id` to that exact BINARY unique key. Its birth guard reselects the retained row and
byte-compares organization, Actor, issuer/currentness, and action-scope values as specified in section 4.

This is the smallest mechanism because it stores each fact once:

- #54 auth session owns request application/installation provenance;
- the assertion owns only the action's durable target/authorization scope; and
- O retains the complete request application/installation for actor-fact writes.

No second provenance spelling, new id, table, key, route, or public type is added.

### 3.2 Alternative S — split request provenance and action scope (rejected)

Add non-null `request_application_id, request_installation_id` columns, use the full #54 composite parent,
and separately make `application_id, installation_id, conversation_id` nullable action-scope columns. The
minimum resulting prefix would be:

```text
assertion_id,
org_id, request_application_id, request_installation_id, auth_session_id, actor_id,
write_operation_id?, action, authorization_plane, authorizing_action,
agent_id?, session_id?, application_id?, installation_id?, conversation_id?,
...
```

This is coherent but duplicates immutable provenance already retained by #54, changes column count and
ordinals, widens every O/A reader and shared projection, and adds two corruption comparisons. Neither
coupled choice 2.2(5) nor accepted #52 selects the two new columns. S therefore requires an additional
unconfirmed physical choice and is not the smallest correction.

### 3.3 Alternative H — installation-only hybrid (rejected)

Make `application_id` and `conversation_id` nullable but keep `installation_id` non-null in every assertion,
treating the lone installation value as duplicated request provenance for organization/Agent-scoped arms.
This is physically coherent with #53 because #53 does not inspect an installation column.

H is nevertheless not the accepted semantic model. A database-owned installation identifies an application
installation, not an organization/Agent authorization scope. Keeping it alone in an N arm creates a
half-present Web tuple, overloads one action-scope column with a different provenance meaning, and repeats a
fact already selected by the non-null #54 auth-session FK and O. It derives only from the superseded broad
reading of residual-preparation line 72, not from accepted #52's exact action scopes.

### 3.4 Alternative R — reopen #53 (rejected)

Keep the successor columns non-null and revise the #53 creator trigger to stop requiring
`application_id IS NULL`, or replace its consumed field with another scope column. This changes an accepted
source hash, exact object hash, fourteen-object manifest, local gate, operation cross-guard assumptions, and
later catalog inputs. It adds no authority property that Alternatives N or S lack.

There is no coherent alternative that leaves both the prior non-null candidate and accepted #53 bytes
unchanged.

## 4. One corrected whole branch recommended for acceptance

Acceptance selects **all** of sections 4.1-4.7 together as Alternative N, plus every unaffected choice, path,
boundary, HOLD, and research output in accepted packet SHA `f4e6b56f...3555a`. This is a replacement whole
branch, not a partial amendment to an independently active atomic branch.

### 4.1 Exact assertion column order and nullability correction

The exact `platform_actor_assertions` column order remains:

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

Only the two newly displayed `?` markers differ from the prior candidate. They mean SQL NULL is permitted
only by the closed matrix below. They do not create caller optionality. All other 16 table column lists,
their order, the one application index, and the `rwo_`/`cnv_` domains remain exactly selected by the old
coupled packet.

### 4.2 Exact application/installation/conversation arm matrix

`N` means all three columns are SQL NULL. `P` means all three are SQL non-null, byte-valid, and exact parents.
There is no partial tuple and no fourth state.

| Assertion action / fact arm | authorization plane | `application_id, installation_id, conversation_id` |
|---|---|:---:|
| `AGENT_CREATE / AGENT` | `ORG_ADMIN` | N |
| `ORG_ADMIN_GRANT_MANAGE / ORG_GRANT_REVISION` | `ORG_ADMIN` | N |
| `AGENT_ADMIN_GRANT_MANAGE / AGENT_GRANT_REVISION` | `ORG_ADMIN` | N |
| `CONFIG_PUBLISH / CONFIGURATION` | `AGENT_ADMIN` | N |
| `ASSET_PUBLISH / ASSET` | `AGENT_ADMIN` | N |
| `CONVERSATION_MANAGE / CONVERSATION_REVISION` | `ORG_ADMIN` | P |
| `INTERACTION_POLICY_MANAGE / CONVERSATION_AGENT_REVISION` | `AGENT_ADMIN` | P |
| `INTERACTION_POLICY_MANAGE / INTERACTION_GRANT_REVISION` | `AGENT_ADMIN` | P |
| `SESSION_CREATE / SESSION_BINDING` | `INTERACTION` | P |
| `SESSION_MESSAGE` | `INTERACTION` | P |
| `SESSION_RESUME` | `INTERACTION` | P |
| `SESSION_TREE_NAVIGATION` | `INTERACTION` | P |

`CONVERSATION_MANAGE` is P because its durable fact target is one exact Web namespace even though its
authorizer is an organization-admin grant. P therefore describes the target scope; it does not reuse A/B as
administration authority. The five N actor-fact arms are organization/Agent facts and satisfy the exact #53
asset predicate. `installation_id` is explicitly N for `ASSET_PUBLISH`; #53's silence about that future
column is not itself a NULL requirement. The NULL follows from accepted #52's Agent-scoped action semantics
and Alternative N's normalized scope model; retaining a lone installation would select rejected hybrid H.

For the nine actor-fact arms, the related retained-policy parent projection is independently exact. `N`
means SQL NULL and `P` means a positive exact selected revision:

| Actor-fact arm | `conversation_revision` | `conversation_agent_revision` | `interaction_grant_revision` |
|---|:---:|:---:|:---:|
| `AGENT_CREATE / AGENT` | N | N | N |
| `ORG_ADMIN_GRANT_MANAGE / ORG_GRANT_REVISION` | N | N | N |
| `AGENT_ADMIN_GRANT_MANAGE / AGENT_GRANT_REVISION` | N | N | N |
| `CONFIG_PUBLISH / CONFIGURATION` | N | N | N |
| `ASSET_PUBLISH / ASSET` | N | N | N |
| `CONVERSATION_MANAGE / CONVERSATION_REVISION` | N | N | N |
| `INTERACTION_POLICY_MANAGE / CONVERSATION_AGENT_REVISION` | P | N | N |
| `INTERACTION_POLICY_MANAGE / INTERACTION_GRANT_REVISION` | P | P | N |
| `SESSION_CREATE / SESSION_BINDING` | P | P | P |

The three consumable actions also require all three positive current revisions. A policy writer's nullable
`expected_target_revision` remains the request-CAS prestate and does not turn the future target B revision
into `interaction_grant_revision`; for the interaction-grant-management actor-fact arm that latter column is
therefore N. This correction does not alter the separately selected expected-target/result revision fields.

### 4.3 Exact FK cutline

The later literal assertion DDL must use all of these relations:

1. immediate `FOREIGN KEY (auth_session_id) REFERENCES web_auth_sessions(auth_session_id)`;
2. immediate `FOREIGN KEY (org_id, actor_id) REFERENCES platform_actor_identities(org_id, actor_id)`;
3. immediate nullable `FOREIGN KEY (org_id, application_id, installation_id) REFERENCES
   web_application_installations(org_id, application_id, installation_id)`; and
4. deferred nullable `FOREIGN KEY (org_id, application_id, installation_id, conversation_id) REFERENCES
   web_conversations(org_id, application_id, installation_id, conversation_id)`.

The explicit N/P CHECK prevents SQLite `MATCH SIMPLE` from accepting a partial nullable tuple. The deferred
conversation edge permits `CONVERSATION_MANAGE` to name the conversation born later in the same transaction;
all interaction arms require an already-existing current conversation through their authorization guard.
No caller-selected application/installation is accepted as provenance.

### 4.4 Exact birth and O/A closure predicate impacts

`platform_actor_assertions_birth_exact` must, before accepting a row:

1. select exactly one retained #54 auth session by `NEW.auth_session_id`;
2. byte-compare that row's `org_id` and `actor_id` to NEW, require session `ACTIVE`, require the session and
   provider bounds current at the one database-time sample, and require its exact Actor parent ACTIVE with
   byte-equal issuer;
3. validate matched ACTOR/GROUP/ROLE subject provenance from that same retained auth-session snapshot;
4. enforce the exact N/P/action/plane matrix above;
5. for P arms, byte-compare NEW application/installation to the selected auth session and validate the exact
   current conversation/A/B or conversation-target prestate required by that action; and
6. for N arms, require all three action-scope columns SQL NULL while retaining provenance through the selected
   auth session.

For actor-fact rows, `platform_actor_assertions_actor_fact_close_exact` must additionally require O's
non-null request `org_id, application_id, installation_id, auth_session_id, actor_id` to byte-equal the
selected #54 auth session and the assertion's organization/session/Actor. It compares A's action-scope
application/installation/conversation to O only for P arms; it requires A's scope triple NULL for N arms.
For the three consumable actions, O remains null and the P scope is the exact R/B2 Session/Web cutline.

Birth currentness and historical reopen are different predicates. Assertion birth requires the #54 auth
session and Actor to be ACTIVE/current at the single birth-time sample. After commit, later auth-session or
Actor revocation or expiry does not make an already closed A/B2 or actor-fact aggregate corrupt. Aggregate
reopen proves the retained immutable identity/provenance fields and the recorded birth-time bounds; it does
not reapply present-day ACTIVE/currentness as historical validity. Exact retry/result disclosure and every
new consumption remain separate present-tense authority events and require fresh authentication and
authorization before disclosure or effect.

The other three assertion trigger roles—`no_replace`, `immutable`, and `retained`—keep their selected names
and meanings. Literal event/timing/WHEN/body/RAISE bytes still belong to the resumed literal annex and require
its later exact-hash confirmation.

### 4.5 #51/#53 and cross-guard impacts

The accepted #51 and #53 local sources remain byte-identical.

- `CONFIG_PUBLISH` and `ASSET_PUBLISH` assertions have N scope. The accepted #53
  `application_id IS NULL` predicate is now reachable; R's own matrix additionally proves
  `installation_id IS NULL`.
- O still retains non-null request application/installation. The future configuration/asset cross-guards
  compare O's request tuple to the #54 auth session selected by A, not to A's nullable action-scope tuple.
- The future `platform_agent_asset_versions_actor_audit_exact` must require the N assertion arm. The future
  `platform_agent_config_versions_actor_audit_exact` must do the same. The B8
  `platform_agent_config_versions_publish_agent_current` predicate is otherwise unchanged.

The selected sole cross-guard owner path remains
`skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts`. Its three literal bodies are
still research output, not selected here.

### 4.6 Shared 71-slot and joint-interface impacts

The shared group count, slot count, slot ids, action arrays, closure arms, and joint id remain exact:

```text
15 owner groups
71 exact slots
R_ASSERTION_B2_CONSUMPTION_V1
R_ASSERTION_PARTITION
B2_CONSUMPTION_TABLE
B2_REVERSE_RESUME_MUTATION
B2_REVERSE_STEERING_EVENT
B2_REVERSE_TREE_MUTATION
B2_REVERSE_TURN_MUTATION
```

The action-partition preimage and
`REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12 =
2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046` do not change because no action enum
changes.

The actor-assertion physical projection changes at zero-based ordinals 2 and 3 from `NOT_NULL` to `NULLABLE`.
That changes the `R_ASSERTION_PARENT` schema-parent record and the projection/constraint frames surrounding
`R_ASSERTION_PARTITION`; those frames must encode the exact FK and N/P matrix above. The future R owner source
hash and eventual shared digest therefore change.

The `R_ASSERTION_PARTITION` owned-payload preimage does **not** change: it contains only the unchanged action-
partition hash plus the fact-kind, audit-action, and closure-arm vectors. Its future encoder must reproduce
the same owned-payload value and the same
`REGISTRY_ASSERTION_ACTION_PARTITION_SHA256_V12 =
2532d87697be87ac70fb256318093ecec5750116d7d221c6671229c388a5a046`, while the surrounding record reflects
the corrected projection/constraints and R source hash. The five B2 records, slot names, eleven-column B2
projection, joint id, and partition-hash input do not change; no B2 record embeds an R record digest. No
realized `FINAL_V12_SHARED_INTERFACE_DIGEST_V1` exists, so no published value is invalidated.

The 71 local trigger names/families remain selected. This correction changes the future bodies of
`platform_actor_assertions_birth_exact` and
`platform_actor_assertions_actor_fact_close_exact`; it neither invents B1's binding-last body nor the three
external cross-guards. R/B1 request/result/capability names and direction remain unchanged.

### 4.7 Source/API/root and whole-branch carry-forward

The selected source paths remain:

```text
skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts
skeleton/runtime/src/platform/registry-admin-policy-v12.ts
skeleton/runtime/src/platform/registry-operations-cross-guards-v12-schema.ts
skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts
skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts
skeleton/runtime/final-v12-deployable-root-inventory-v1.json
```

`RegistryAuthenticatedRequestContextV12` continues to carry non-null request application/installation.
`RegistryVerifiedWriteHandleComparisonV12` and `RegistryWriteHandleIssueRequestV12` keep their already
nullable action-scope application/installation fields. Session-genesis request/result types remain non-null
for Web namespace. No shared public type, B7 domain/vector, result/outcome/error, O/E table projection,
operational SQL, owner path, root-catalog path, or old coupled exclusion changes.

Every other choice and every deliberately open item from accepted packet SHA `f4e6b56f...3555a` is carried
forward as part of this corrected whole branch. In particular, P/A-local/B1-B4 literal owners, joint B1/B2
bytes, secret adapters, archive/capacity/login audit, final roots/catalog hash, realized shared digest,
initializer/opener, OIDC/HTTP/UI/CLI/Runtime, Stage 04, O12, Fable, deployment, security, and product credit
remain unresolved or prohibited exactly as before.

The sole semantic carry-forward correction is the residual-preparation line-72 consequence quoted in section
2.3: atomic application/installation/conversation applies to Web-namespace-scoped assertions, not every
organization/Agent-scoped assertion. The residual packet remains immutable historical evidence; its broader
sentence is superseded as drafting authority only if Boss accepts this corrected whole branch.

## 5. Confirmation effect and resumed research order

If Boss accepts this packet's exact SHA-256:

1. create a separate research acceptance receipt; do not edit this packet or a living decision;
2. treat the prior coupled branch as superseded current drafting authority while retaining its packet and
   receipt as immutable history/evidence;
3. resume only the six research outputs from old packet section 2.4 under the corrected whole branch;
4. freeze the literal R DDL/API/B7 annex against section 4, then independently review it;
5. freeze joint R/B2 and R/B1 records without guessing peer source hashes;
6. freeze the three cross-guards against the accepted #51/#53 bytes and corrected R postimage; and
7. issue a later coupled current-byte packet before any RED or implementation request.

Every literal annex still requires a separate exact-hash Boss confirmation. Acceptance of this correction
does **not** authorize production/test/package/live-document edits, schema installation, catalog creation,
root entry, secret adapter, or product route.

If Boss rejects or revises this branch, no part is selected. The currently accepted coupled branch remains
the last accepted research branch but is mechanically blocked from literalization by section 2's P1
contradiction. Revise, rehash, independently review, and ask again.

## 6. Mechanical verification requirements

Before presenting this packet for confirmation:

1. rehash every section-1 pin from current raw bytes;
2. verify the exact #53 trigger contains all three displayed NULL predicates;
3. verify #54 owns BINARY `UNIQUE (auth_session_id)` and the complete unique auth-session/Actor tuple;
4. compile a sacrificial `STRICT, WITHOUT ROWID` assertion parent using Alternative N's immediate
   `auth_session_id` FK against the real #54 parent under Node `DatabaseSync` and `better-sqlite3`;
5. prove an unknown non-null auth-session id fails FK enforcement rather than `foreign key mismatch`;
6. prove the N/P CHECK rejects each partial application/installation/conversation tuple; and
7. run Markdown fence, hash, line-ending, and scoped-diff checks.

This probe proves only that the proposed parent key and nullable tuple are physically coherent. It is not
DDL acceptance, a writer test, or implementation evidence.

`[V]` On 2026-08-15, independent executions against the exact current #54 table SQL passed under Node
`DatabaseSync` and `better-sqlite3`: each driver exposed exactly one resolved
`auth_session_id -> web_auth_sessions(auth_session_id)` FK row; an unknown non-null parent produced
`FOREIGN KEY constraint failed` and not `foreign key mismatch`; each of the six partial three-field tuples
failed the explicit CHECK; and both complete N and P tuple shapes reached normal resolved-parent FK
enforcement. This is the bounded coherence probe described above, not schema implementation evidence.

`[V]` The same current-byte audit matched all 11 section-1 pins, counted exactly 12 scope rows with state
sequence `NNNNNPPPPPPP`, and counted the nine revision rows as
`NNN,NNN,NNN,NNN,NNN,NNN,PNN,PPN,PPP`. This packet contains zero SQL fences, so its extracted SQL-fence/hash
inventory is empty by design; its five text fences are paired with five closing fences. CR bytes, trailing
whitespace findings, and scoped whitespace-diff diagnostics were all zero. The packet's raw-byte SHA-256 is
reported externally after freeze rather than embedded self-referentially.

## 7. Adversarial P0-P3 review

### P0 — principle or authority failures attacked

1. **Browser scope becomes provenance:** prevented by selecting the retained #54 auth session before using
   any nullable action-scope field.
2. **Administration reuses conversation entitlement:** the matrix labels authorization plane separately;
   `CONVERSATION_MANAGE` carries a Web target but remains organization-admin authorized.
3. **Accepted #53 bytes silently changed:** #53 remains byte-identical and its NULL predicate becomes
   reachable.
4. **Atomic packet partially amended:** acceptance selects the corrected branch plus the old branch's entire
   unaffected remainder and supersedes the prior coupled branch as current drafting authority; its packet
   and receipt remain immutable history/evidence.
5. **Residual line 72 silently ignored:** section 2.3 quotes its exact corrected consequence, proves the
   higher-authority #52 scope partition, and makes supersession conditional on whole-branch acceptance.

### P1 — likely physical/recovery failures attacked

1. **Nullable composite FK bypass:** an explicit all-N/all-P matrix rejects every partial tuple before
   relying on `MATCH SIMPLE`.
2. **Auth-session id cross-scope substitution:** the birth guard byte-compares org/Actor/currentness and, for
   P arms, application/installation; O repeats the request tuple comparison for actor-fact rows.
3. **Lost provenance for N arms:** the non-null FK to immutable retained #54 auth-session identity remains;
   actor-fact O also retains exact request application/installation.
4. **Conversation birth impossible:** the Web namespace edge is deferred for `CONVERSATION_MANAGE`, while
   current interaction arms require existing current A/B under lock.
5. **B2 or B1 guessed locally:** slot names/direction remain fixed, but peer physical bytes and owner hashes
   remain later jointly reviewed outputs.
6. **Later revocation corrupts history:** aggregate reopen validates immutable provenance and birth-time
   bounds, not present-day ACTIVE/currentness; retry, disclosure, and new consumption still fresh-reauthorize.

### P2 — exactness/operability risks

1. The later literal annex must independently demonstrate that every one of the 12 rows in the matrix maps
   to exactly one CHECK arm and that no two arms overlap.
2. Cross-guards must join O -> A -> #54 auth session for N arms; comparing nullable A application directly
   with non-null O application would reintroduce an impossible predicate.
3. Only the R assertion projection/constraint record, R owner source hash, and eventual shared digest may
   reflect the ordinal-2/3 change. The partition owned-payload/action hash and five B2 records must reproduce
   their unchanged values; rehashing them from altered semantics would be invalid.

### P3 — deferred without weakening this correction

Exact trigger SQL/RAISE bytes, B2/B1 physical bytes, root adapters/catalog entries, archive, capacities,
OIDC, HTTP/UI/CLI, and product composition remain in their existing later gates.

**Self-review verdict before independent review:**
`READY_FOR_INDEPENDENT_CURRENT-BYTE REVIEW — P0:0 P1:0 P2:0 P3:0 / P2 EXECUTION OBLIGATIONS EXPLICIT /
SOLE BOSS ACCEPT-OR-REJECT AFTER REVIEW / DO NOT IMPLEMENT`.

## 8. Sole confirmation choice

Boss may accept or reject only this complete corrected postimage. Acceptance selects Alternative N and the
entire corrected whole branch in section 4. It selects neither Alternative S, H, nor R. Any requested change
requires a revised packet, new hash, and new independent review.
