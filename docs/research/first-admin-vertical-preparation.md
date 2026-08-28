# First real Web Admin vertical after identity and global publication

**Status:** `[U] RESEARCH-ONLY PREPARATION — DO NOT IMPLEMENT.` This document derives the smallest honest
Admin-to-empty-Session product vertical from accepted Decisions #45–#53. It does not accept physical schema,
writer, reader, HTTP, UI, idempotency, or transaction-cardinality choices; it does not authorize edits to
production code, package scripts, or living decisions.

**Snapshot:** 2026-08-14, repository `HEAD` `1c8f675f5443bd48f4b37bea404a2e9e7d90ebad`;
`docs/decisions.md` SHA-256
`d2af284da253dca9958811c1f228e5f68f85ae798b9e354f31e7ca9b1a9c6c39`; capability matrix SHA-256
`c25922a7f22a5b4b8be4b341746a615800778c73195be3d3450b60ff4fb17a96`. The worktree is intentionally
dirty, so these claims must be rechecked if either authority changes.

## 1. Scope and assumed starting line

This preparation starts only after two prerequisites have genuinely passed:

1. `[A]` the final identity-ingress slice has been explicitly accepted, implemented, globally published,
   opened through the production existing-only opener, and composed with a real OIDC provider and secret
   source; and
2. `[A]` the complete fresh-v12 graph has one exact global manifest, final markers, initializer,
   unknown-`COMMIT` classifier, completed zero-write reopen, trusted SQL roles, and no historical fallback.

Neither assumption is a current repository fact. Decision #54 remains `[U]`, and Decision #52 explicitly
says that its identity/policy physical schema, routes/UI, global manifest, marker, initializer, and completed
reopen are unimplemented (`docs/decisions.md:5120-5125`, `5430-5447`). This document cannot be used to skip
either prerequisite.

The terminal user experience derived here is deliberately narrow:

```text
invited administrator logs in
-> creates one Agent
-> gives the seeded administrator GROUP the initial Agent grants
-> publishes one configuration with zero Tool/Skill asset references
-> creates or opens one Web conversation
-> activates A: conversation -> Agent membership
-> activates B: ACTOR/GROUP/ROLE grants required by select/create/list/open
-> selects the Agent
-> creates, lists, and opens one complete empty Session
```

The opened Session has no message composer, model Turn, upload, Tool execution, Connections, tokens, audit
export, restore, navigation, or archive action. Those routes remain disabled by the accepted boundary
(`docs/decisions.md:5127-5144`, `5287-5289`).

## 2. Accepted semantics versus missing product closure

| Step or invariant | Accepted semantic authority | Still `[U]` after the assumed prerequisites |
|---|---|---|
| Current administrator | OIDC admission and administrator GROUPs are distinct and the first administrator must match both. The seeded organization grant has exactly the six accepted actions (`docs/decisions.md:5218-5225`). | Human-admin authorizer/reader composition, exact product facade, route response, and UI projection. A service-principal spelling is never human authority. |
| Admin list/read | `ADMIN_AGENT_LIST` and `ADMIN_AGENT_READ` are organization-admin reads, mint no assertion, and `ADMIN_AGENT_READ` is limited to the selected Agent's config/policy/grant projection (`docs/decisions.md:5280-5285`). | Fixed SQL reads, stable API result/error/pagination contract, and Admin UI. |
| Agent create | `AGENT_CREATE` is organization-scoped. Birth is `ACTIVE`, has null current configuration, counters/row version at one, equal creation/update time, and immutable creator identity (`docs/decisions.md:2575-2583`, `5270-5273`). | Final Agent parent/audit schema integration, trusted writer/read, reverse-totality carrier, id/time minting, API, and UI. |
| Initial Agent-admin grant | An organization administrator uses `AGENT_ADMIN_GRANT_MANAGE` immediately after birth to grant the same seeded GROUP exactly `CONFIG_PUBLISH | INTERACTION_POLICY_MANAGE` (`docs/decisions.md:5273`, `5280-5282`). | Exact grant table/revision representation, action-set cardinality, writer/read, audit reverse closure, API, and UI. |
| Zero-reference config | `CONFIG_PUBLISH` requires Agent-admin authority. Configuration references are child-first and exact C is parent-last; zero references are valid. Agent current/next-version CAS and `CONFIG_PUBLISHED` audit are part of success (`docs/decisions.md:4972-5069`, `5274`). | Final SQL preparation/read writer, pointer/audit late guards, semantic C reconstruction, idempotency, global integration, API, and UI. The 19/19 pure codec is not a writer. |
| Web conversation | The namespace is exact `(org_id, application_id, installation_id, conversation_id)`. Organization/application are fixed, installation is database-owned, and conversation id is random/server-owned; browser values are selectors (`docs/decisions.md:5209-5232`). `CONVERSATION_MANAGE` is organization-admin scoped (`5275`). | Conversation physical carrier, birth/revision writer/read, mapping to the product page, policy audit closure, API, and UI. |
| A: conversation -> Agent | Every interaction requires an ACTIVE membership. `INTERACTION_POLICY_MANAGE` is Agent-admin scoped and changes the allowlist through revision CAS plus policy audit (`docs/decisions.md:5257-5276`). | Physical row/revision shape, writer/read, reverse closure, API, and UI. Historical `web_conversation_agents` is not final-v12 authority. |
| B: subject/action entitlement | In the same snapshot as A, one ACTIVE exact ACTOR, GROUP, or ROLE grant must match the requested action. Explanation order is ACTOR, GROUP, ROLE; there is no deny row (`docs/decisions.md:5257-5261`). | Physical subject/action/revision representation, provider subject lookup, writer/read, reverse closure, API, and UI. |
| Agent select | `AGENT_SELECT` reruns A and B and is read-only with no new actor assertion (`docs/decisions.md:5282-5285`). | Exact fixed query, stable projection/order/error contract, route, and UI. |
| Session create | `SESSION_CREATE` reruns A and B, then commits the accepted binding-last genesis graph and `SESSION_CREATED` audit (`docs/decisions.md:3174-3205`, `5278`). | Final integrated parents/late guard, trusted writer/read, API, UI, and crash/reopen evidence. |
| Session list/open | `SESSION_LIST` and `SESSION_OPEN` each rerun A and B, mint no assertion, and browser ids only narrow the authorized result (`docs/decisions.md:5230-5232`, `5282-5285`). | Fixed queries, bounded pagination/order, response projection, API, UI, and leakage negatives. |

Decision #51's 55/55 C schema gate and Decisions #52/#53's local capability/codec/schema gates are only
bounded foundations. They explicitly provide zero final writer/read/audit/global-publication/API/UI credit
(`docs/decisions.md:5436-5447`, `5569-5580`).

## 3. Trust and write invariants that every route inherits

These are already accepted and are not Boss choices:

1. **Two authorization planes remain separate.** Agent/conversation A and ACTOR/GROUP/ROLE B authorize
   interaction operations. They never authorize administration. Organization/Agent administrator grants
   authorize administration and are not a whitelist (`docs/decisions.md:5257-5268`).
2. **Selectors never become authority.** Browser organization, application, installation, conversation,
   Agent, Session, subject, row-version, and digest values may only narrow a server-derived scope.
3. **Provenance acceptance is first.** Identity acceptance precedes HMAC/id/SQL; interaction acceptance
   precedes selector validation, trace/id generation, and SQL. Wrong-pair input is `UNAUTHENTICATED`, with
   empty SQL trace and zero DML (`docs/decisions.md:5202-5207`).
4. **Every accepted first-slice write is atomic attribution.** It mints one current actor assertion and
   commits one exact durable fact/aggregate plus its action-specific retained actor audit in the same
   transaction. Exact reopen proves both directions. These facts are not new arms of Decision #45's
   mutation/steering consumption ledger (`docs/decisions.md:5263-5268`).
5. **Reads are read-only.** Accepted Admin and interaction reads mint no actor assertion. A read route cannot
   repair, seed, advance a revision, or materialize a policy row.
6. **Denial is zero product effect.** It creates no Agent, Session, Transcript, model request, sandbox,
   Workspace, or effect. Alpha has no platform denial-audit row.
7. **No route precedes its final writer.** No form, optimistic local success, or legacy facade is exposed
   before the corresponding fact/audit/reopen graph exists (`docs/decisions.md:5430-5434`).

For each write, let `A` be the fresh action-scoped actor assertion, `F` the exact durable fact or sealed
aggregate, and `E` the action-specific audit event. The minimum semantic COMMIT invariant is:

```text
current auth + exact current grant
-> A exists and exact-matches actor, action, scope, trace and current policy
-> F exists exactly once and byte-matches A/scope/trace
-> E exists exactly once and byte-matches A/F/scope/trace/action
-> F cannot exist without E, and E cannot exist without F
-> A cannot close a second accepted first-slice write
```

`[U]` Exact table names, FK direction, immediate/deferred timing, UNIQUE domains, trigger split, and whether
one retained seal closes a multi-row fact remain physical choices. A digest/count or a post-COMMIT audit
check is insufficient.

## 4. Shortest accepted semantic transaction graph

The following is the narrowest **semantic** sequence. Each numbered box is a separate accepted action and
should be a separate RED/GREEN writer unit until Boss explicitly accepts a composite product transaction.

### W1 — `AGENT_CREATE`

```text
accept current identity/auth session
-> lock and revalidate exact organization `AGENT_CREATE` administrator grant
-> mint Agent id, trace and fresh `AGENT_CREATE` assertion before first row
-> insert canonical Agent birth F
-> insert exact `AGENT_CREATED` actor audit E
-> COMMIT only with A <-> F <-> E reverse totality
```

The Agent is not yet selectable: it has no current configuration, no Agent-admin grant, and no A/B policy.

### W2 — `AGENT_ADMIN_GRANT_MANAGE`

```text
current auth + exact organization `AGENT_ADMIN_GRANT_MANAGE` grant
-> fresh assertion A
-> Agent-admin grant revision CAS F for the seeded GROUP
   with exactly `CONFIG_PUBLISH | INTERACTION_POLICY_MANAGE`
-> grant actor audit E
-> COMMIT with reverse totality
```

`[U]` Whether the two target actions are one sealed revision fact or two independently versioned facts is
not accepted. The UI may not silently decide this storage/transaction cardinality.

### W3 — `CONFIG_PUBLISH` with zero asset references

Caller configuration JSON is captured and canonicalized before `BEGIN`; callers provide no digest or
resolved projection (`docs/decisions.md:5398-5401`). Inside the writer transaction:

```text
current auth + exact Agent-admin `CONFIG_PUBLISH` grant
-> fresh assertion A
-> prove the Tool/Skill reference sets are empty; select no asset parent
-> insert zero child reference rows
-> insert completeness-sealed exact-C parent F
-> CAS Agent current_config_version / next_config_version / row_version
-> insert exact `CONFIG_PUBLISHED` actor audit E
-> COMMIT only if C, Agent pointer/counters, A and E reopen byte-exactly
```

Zero references does not yet choose the configuration JSON. The exact empty Vector 1, a prompt-only config,
and a config containing built-in Tools are different product inputs even though all have zero external asset
references.

### W4 — `CONVERSATION_MANAGE`

```text
current auth + exact organization `CONVERSATION_MANAGE` grant
-> mint random server-owned conversation id and fresh assertion A
-> create/activate exact Web namespace revision F
-> policy actor audit E
-> COMMIT with revision and reverse totality
```

The browser never chooses the organization/application/installation, and a submitted conversation id cannot
create or widen scope.

### W5 — `INTERACTION_POLICY_MANAGE` for A

```text
current auth + exact Agent-admin `INTERACTION_POLICY_MANAGE` grant
-> lock exact ACTIVE conversation and Agent
-> fresh assertion A
-> conversation/Agent allowlist revision CAS F -> ACTIVE
-> policy actor audit E
-> COMMIT with reverse totality
```

### W6 — `INTERACTION_POLICY_MANAGE` for B

The end-to-end vertical needs exact B coverage for four distinct requested actions:
`AGENT_SELECT`, `SESSION_CREATE`, `SESSION_LIST`, and `SESSION_OPEN`. There is no accepted generic
interaction action.

```text
current auth + exact Agent-admin `INTERACTION_POLICY_MANAGE` grant
-> lock the exact Web namespace, ACTIVE Agent and selected policy revision parents
-> validate one exact ACTOR, GROUP or ROLE subject under the future server-side subject contract
-> fresh assertion A
-> exact subject/action grant revision CAS F -> ACTIVE
-> policy actor audit E
-> COMMIT with reverse totality
```

`[U]` Whether one sealed grant revision may atomically contain all four actions or each `(subject, action)` is
one separately versioned fact is not accepted. Until frozen, neither a bulk route nor four routes may be
implemented.

### R1 — `AGENT_SELECT`

One read transaction accepts the interaction capability first, resolves the authenticated actor and exact
database-owned namespace, and evaluates ACTIVE A plus an ACTIVE B grant for `AGENT_SELECT` in the same
snapshot. It returns only authorized Agents, performs zero DML, and mints no assertion.

### W7 — `SESSION_CREATE`

The interaction acceptor runs before selector/id/trace/SQL. Then the writer revalidates current auth and A+B
for `SESSION_CREATE` in one transaction, mints every identity first, and follows the already accepted exact
order (`docs/decisions.md:3174-3196`):

```text
verified SESSION_CREATE actor assertion
-> product platform_sessions row with exact Agent, created configuration version and creator attribution
-> Transcript version-0 / null-head genesis proof
-> Workspace version-0 / ABSENT / null-manifest genesis proof
-> fresh platform_session_execution row
-> exact SESSION_LAZY scope in IDLE at epoch 0
-> Workspace-generation allocator with next_manifest_generation = 1
-> exact SESSION_CREATED platform audit event
-> web_session_bindings row naming the exact Web namespace LAST
-> COMMIT
```

The binding-last late guard must prove every exact child and audit correlation; omission, substitution,
cross-Agent/Session/conversation parentage, or a different valid assertion/audit fails COMMIT. No model,
sandbox, materialized Workspace/CAS object, or non-genesis Transcript entry is created; the required
version-zero `ABSENT` Workspace proof remains part of genesis.

### R2/R3 — `SESSION_LIST` and `SESSION_OPEN`

Each is a distinct read transaction. Each accepts interaction provenance before selectors, reruns current A
and B for its own exact action, constrains results to the same Agent and Web namespace, performs zero DML,
and returns only complete Sessions whose creation attribution, configuration reference, and binding reopen
exactly. An
Agent selection result is not a reusable authorization token for either read.

### Transaction-count warning

There are seven semantic write classes after login: W1–W7. If one grant revision may seal an action set, a
baseline implementation could use seven writer transactions. If facts are per `(subject, action)`, W2 needs
two and W6 needs four, producing eleven writer transactions. Collapsing these actions into one “create Agent”
transaction, auto-minting grants, or treating UI wizard state as a fact has no accepted authority. The next
confirmation packet must freeze fact cardinality and transaction boundaries before TDD begins.

## 5. Boss choices that gate implementation

All entries are `[U]`; the list is intentionally decision-complete rather than an invitation for an
implementer to choose convenient defaults.

| ID | Boss choice required | Why it materially changes the result |
|---|---|---|
| **C1** | Exact physical schemas/object inventories for organization grants, Agent grants, conversations, A, B, action audits, and every reverse-totality/retention/no-replace guard. | Local legacy tables do not include the final installation-aware namespace or accepted final audit closure. |
| **C2** | Grant fact cardinality: one sealed revision with an exact action child set versus one revision per `(subject, action)` for W2 and W6. | Changes transaction count, CAS domains, audit cardinality, retry behavior, and UI recovery. |
| **C3** | Conversation birth: explicit administrator-created product conversation versus a separately accepted deterministic product bootstrap step. | Fresh initialization seeds an installation, not a conversation. Implicit birth inside A would merge `CONVERSATION_MANAGE` with `INTERACTION_POLICY_MANAGE`. |
| **C4** | Initial zero-reference configuration input: fixed accepted Vector 1, editable prompt-only configuration, or a broader zero-asset config including built-ins. | Changes the first UI, input bounds, stored bytes/C, and what “Agent ready” means. Zero reference does not mean empty configuration. |
| **C5** | Initial B subject UX and authoritative subject source: current ACTOR, a verified GROUP/ROLE directory projection, or all three choices. | Raw browser subject strings cannot become identity authority; the choice changes provider integration and exposure scope. |
| **C6** | Stable writer/reader APIs, typed errors and precedence, SQL statement inventory/order, database-time and id-mint owners. | Current `registry.ts` methods are historical and cannot become final by being wrapped in HTTP. |
| **C7** | Network retry/unknown-`COMMIT` protocol for each write: server operation handle, request id, or exact state-based recovery endpoint. | A browser retry after a lost response must neither duplicate an Agent/grant/Session nor guess success. |
| **C8** | Exact HTTP resource paths, methods, request/response bytes, body limits, content types, status/error mapping, CSRF transport, cache policy, and row-version precondition carrier. | These are public contracts and security boundaries, not handler naming details. |
| **C9** | Agent and Session list ordering, cursor shape, page bounds, and snapshot semantics. | The target includes about 100 Agents and 100,000 Sessions; an unbounded list or unstable offset leaks/duplicates under concurrent writes. |
| **C10** | Same-origin product composition and deployment route ownership. | The current fleet shell uses cross-origin iframe panes and boot tokens; it is not compatible evidence for Strict product cookies and exact-Origin mutation routes. |
| **C11** | UI orchestration/recovery: resumable bootstrap wizard versus independently navigable pages, and which committed fact is the sole progress source. | Browser local state cannot claim a grant/config/policy commit; partial success must reopen from SQL facts. |
| **C12** | Exact display-name/session-title input rules and returned Admin/session projection. | Historical field bounds are not an accepted HTTP contract; over-broad projections can leak other Agents or conversations. |

The implementation packet should pin all selected SQL/API/vector bytes and explicitly state no compatibility
path. No choice above permits a legacy table, optional `installation_id`, dual reader/writer, or fallback.

## 6. Minimum route and UI inventory without freezing paths

These are semantic operations, not accepted URL or HTTP-verb names.

| Route operation | Authority and transaction | Minimum response |
|---|---|---|
| Current-user/bootstrap status | current Web auth session; read-only | actor display projection, both-group admin eligibility, CSRF bootstrap, no raw provider token |
| Admin Agent list/read | `ADMIN_AGENT_LIST` / `ADMIN_AGENT_READ`; organization-admin read | bounded Agent summaries; exact selected Agent config/policy/grant bootstrap status |
| Agent create | W1 | created Agent id, row version, committed bootstrap state |
| Initial Agent-grant manage/read | W2 plus authorized read | exact current grant revision/actions, never secret authority bytes |
| Configuration publish/read | W3 plus authorized read | exact C/display version, Agent row version, canonical validation errors |
| Conversation create/read | W4 plus authorized read | server-generated conversation selector and current revision/status |
| A manage/read | W5 plus authorized read | exact Agent membership revision/status |
| B manage/read | W6 plus authorized read | exact subject kind/id, exact actions, revisions/status; no inferred generic action |
| Selectable Agents | R1 | only Agents passing current A+B for `AGENT_SELECT` |
| Session create | W7 | complete Session summary only after binding-last COMMIT |
| Session list/open | R2/R3 | bounded summaries or one exact complete empty Session projection |

The minimum UI is five same-origin states:

1. **Login/identity landing:** redirects to OIDC and shows a fail-closed “not admitted/not administrator”
   result without exposing Admin navigation.
2. **Agents index:** bounded Agent list and a create form. No update/archive/asset/Connection/token controls.
3. **Agent bootstrap:** a server-derived checklist for initial grant, zero-reference config, conversation, A,
   and B. Each step submits its own accepted write and reloads committed progress after success or ambiguity.
4. **Agent access:** separately labels administrator grants, A conversation reachability, and B
   ACTOR/GROUP/ROLE action entitlement. It never calls them one generic whitelist.
5. **Sessions:** selectable-Agent view, create/list/open, and a metadata-only empty Session page. The page has
   no enabled Prompt, upload, restore, navigation, abort, Tool, Connection, or token control.

One visual wizard may render states 2–4, but it cannot merge their authority or persist progress only in the
browser. Audit export and a general audit viewer are not part of this first vertical; the underlying
action-specific audit rows are nevertheless mandatory commit facts.

## 7. RED -> GREEN TDD gates

Gate names below are descriptive only; package-script names are a C8/C6 decision.

| Order | RED evidence required before implementation | GREEN closure required |
|---|---|---|
| **G0 — prerequisite sentinel** | Current product composition cannot open an incomplete/partial/legacy graph; current #54/global-publication state remains a hard RED. | Run only after exact identity/global opener gates pass; a test fixture opener earns no credit. |
| **G1 — exact schema and manifest** | Missing/reordered/changed/extra table/index/trigger, wrong collation/FK timing, TEMP/attached shadow, new conflict domain, or legacy co-installation fails global assertion. | Both SQLite drivers install the exact accepted objects only through the initializer; complete reopen is zero-write. |
| **G2 — W1 Agent birth** | Wrong/revoked/cross-org grant, wrong assertion action/scope/actor/trace, archived/preconfigured/counter-skew birth, duplicate/replacement, or omitted/swapped audit fails with zero durable DML. | Exact A/F/E graph, canonical birth, known rollback, outcome-unknown reopen, cross-driver race, and no-replace/immutable/retained matrices pass. |
| **G3 — W2 grants** | Conversation entitlement/service principal/generic ADMIN cannot grant; stale CAS, missing/extra action, wrong GROUP, swapped assertion/audit, replacement and concurrent writers fail. | Exact selected cardinality, revision monotonicity, action set, attribution, retry and reverse totality pass. |
| **G4 — W3 zero-ref C** | Caller digest/projection, v1 domain, noncanonical JSON, missing/late/extra ref, forged codec token, stale Agent CAS, audit swap, or partial pointer fails. | Pre-BEGIN capture, zero child set, sealed C, exact Agent CAS, `CONFIG_PUBLISHED` audit, fixed read/reopen and all fault points pass. |
| **G5 — W4/W5/W6 policy** | Browser-selected org/install/conversation birth, inactive parent, missing either A or exact B action, raw unverified subject, stale CAS, cross-Agent/namespace, action alias, audit swap, and revoke/authorize race fail. | Server-owned namespace, exact revisions, separate Admin authority, A/B same-snapshot reads, deterministic match explanation, reverse totality and race gates pass. |
| **G6 — R1 and Admin reads** | Selector-before-provenance, cross-org/Agent/conversation leak, unbounded/unstable list, SQL write, assertion mint, or repair fails. | Fixed allowlisted SQL in one read transaction returns only exact projections with zero DML and deterministic bounded order. |
| **G7 — W7 Session genesis** | Every fault point and every omitted/extra/swapped/cross-scope genesis node, wrong C, stale A/B, assertion/audit swap, binding-before-child, missing final binding, or any model/sandbox effect fails. | The exact accepted binding-last order passes both drivers, concurrent create/retry, known rollback, unknown-COMMIT reopen, close/reopen, and zero-compute assertions. |
| **G8 — R2/R3 Session reads** | Reusing prior selection, checking A and B in different snapshots, wrong action grant, cross-conversation Session selector, incomplete binding, assertion/DML creation, or unbounded result fails. | Each read independently reruns A+B for its exact action and returns only complete scoped Sessions. |
| **G9 — real HTTP** | Missing/expired/revoked session, wrong Origin/CSRF, wrong content type/body size, cacheable sensitive response, selector smuggling, retry ambiguity, and boot-token/legacy-facade access fail before product writes. | Same-origin cookie-authenticated routes exercise the real trusted readers/writers and exact public bytes/errors. |
| **G10 — browser UI** | Direct navigation without auth, XSS payloads in every retained display field, stale CAS, network loss at every commit, refresh/back/retry, and partial bootstrap cannot show false success or expose disabled actions. | A real browser completes login -> W1–W7 -> R1–R3 and reconstructs progress only from committed server facts. |
| **G11 — aggregate restart/adversarial** | Kill/process loss before/after every statement/COMMIT/response, concurrent revoke/update, opener restart, and legacy/current-byte substitution never yield partial success. | Fresh initialize once, repeated existing-only reopen, full journey, typecheck, exact diff/import/source-owner gates, and independent current-byte review all pass. |

Every security gate needs a positive control, targeted negative, concurrency schedule, and recovery check. A
mocked HTTP handler over fixture tables is not G9, and a rendered form over a local codec is not G10.

## 8. P0–P3 implementation-readiness findings

### P0 — blockers; no production/API/UI work may start

1. `[U]` Current #54 identity-ingress and the complete global publication/reopen prerequisites have not
   passed. This document merely assumes their future completion.
2. `[U]` The final organization/Agent grant, conversation, A, B, action-audit, reverse-totality, trusted
   writer/read, and global-manifest physical package does not exist.
3. `[U]` C2 fact cardinality and transaction boundaries are unresolved; this changes seven versus eleven
   writer transactions and audit/CAS structure.
4. `[U]` The final integrated Session genesis parents/binding late guard/writer/reopen are absent even though
   their semantic order is accepted.
5. `[R]` Exposing current `registry.ts` methods would be a compatibility shortcut. Its Web facade contains
   historical Agent/Session methods (`skeleton/runtime/src/platform/registry.ts:5272-5365`), while its
   Administration facade is service-id-bound and explicitly not for Web routes
   (`skeleton/runtime/src/platform/registry.ts:5504-5537`). Neither is the accepted human-admin final-v12
   product surface.

### P1 — authority or recovery failures likely to create false success

1. Unknown-`COMMIT`/network retry semantics (C7) are unfrozen for every product write.
2. A/B can be accidentally evaluated in separate snapshots or one action grant reused for another action.
3. A cross-origin extension of the fleet iframe/token shell would conflict with the required same-origin
   product-session/Origin/CSRF composition.
4. Assertion/fact/audit rows can be locally valid but mutually swapped unless every action closes exact
   forward and reverse edges.
5. Pre-lock authorization can race grant/policy/session revocation; the writer must revalidate after its
   authoritative locks and leave zero DML on loss.

### P2 — product correctness and operability gaps

1. Pagination/order/cursor semantics, row-version conflict UX, and server-fact bootstrap recovery are open.
2. Subject discovery for GROUP/ROLE and the safe initial B subject are open; free-text authority would be
   unsafe.
3. The first zero-reference configuration input is open, so the UI cannot yet promise prompt editing or
   built-in Tool selection.
4. Exact API projections and redaction are open; reusing internal records could leak unrelated policy,
   provider, or audit data.

### P3 — non-blocking after the exact vertical is green

1. Wizard versus multi-page presentation, copy, empty-state polish, and optional display metadata.
2. Read-only visualization of the retained action correlation/audit identifiers; full audit export remains a
   later action matrix.
3. Broader Agent configuration, Tool/Skill asset management, Connections/Vault, tokens, product CLI, and
   message/Tool execution remain later verticals and must not be stubbed as working controls here.

## 9. Adversarial review disposition

The preparation was attacked against these likely failures:

1. **One wizard mistaken for one authority transaction:** corrected by retaining W1–W7 as distinct accepted
   actions and making C2 an explicit Boss choice.
2. **One B grant mistaken for the complete journey:** corrected by naming all four exact requested actions.
3. **Local C/asset codec mistaken for configuration publication:** corrected by requiring trusted SQL
   preparation, C seal, Agent CAS, audit, global reopen, API, and UI.
4. **Current Registry facade mistaken for the final API:** explicitly rejected as historical/no-compatibility
   evidence.
5. **A/B mistaken for administrator authority:** kept in a separate authorization plane at every step.
6. **A Session row mistaken for a Session:** W7 retains the full binding-last genesis graph and zero-compute
   proof.
7. **Browser progress or retry mistaken for commit classification:** only retained database facts and exact
   reopen may determine success.
8. **A research route inventory mistaken for a public contract:** exact paths/verbs/bytes/errors remain C8
   and no route implementation is authorized.

Disposition: `PREPARATION_READY — SEMANTIC CHAIN DERIVED; P0 PHYSICAL/TRANSACTION/API CHOICES REQUIRE BOSS
CONFIRMATION BEFORE RED TESTS OR IMPLEMENTATION.`
