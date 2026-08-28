# User capability completion matrix

**Status:** research-only current-worktree audit. This file does not accept a decision, expand an
implementation scope, or grant product, Stage 04, O12, Functional Preview, or Internal Alpha credit.

**Snapshot:** 2026-08-14, repository `HEAD` `1c8f675f5443bd48f4b37bea404a2e9e7d90ebad`, with an intentionally
dirty shared worktree. Claims below distinguish current executable bytes, accepted target semantics, and
unfrozen work. They must be rechecked after overlapping files change.

## 1. Status language and the product test

| Marker | Meaning in this matrix |
|---|---|
| `[V]` | Present in current bytes or recorded by an active document as a passing bounded gate. The row states the exact boundary; `[V] rig-only` is not final-v12 product credit. |
| `accepted-but-unbuilt` | The user outcome or semantic invariant is accepted in a living decision/milestone, but the final writer, reader, composition, API, UI, or operational path is absent. |
| `[U]` | The exact contract, action matrix, physical carrier, product surface, or required Boss choice is still open. Existing historical or local helper code cannot fill that gap. |

The product test is deliberately strict: a schema fragment, codec, TypeScript interface, test fixture,
synthetic authorization callback, or legacy Registry method is **not** a user capability. A capability is
product-usable only when its current authority graph, trusted reader/writer, audit closure, global publication,
operational opener, authorization, API/CLI, and UI are composed as applicable. This follows the repository's
explicit rule that no UI route may precede its final writer and that local Decision #52/#53/#54 slices earn
zero product credit (`docs/decisions.md:5430-5447`, `docs/decisions.md:5569-5580`,
`docs/decisions.md:5599-5717`).

## 2. What can be experienced in the current Web shell

The checked-in Web entry is a loopback Docker-validation console protected by random boot-scoped operator
tokens. It is not the invited-user Web product and has no real login or product authorization composition.

| Current experience | Status | Exact current behavior and evidence | Boundary that must not be overstated |
|---|---|---|---|
| Fleet tab strip over provisioned Session slots | `[V] rig-only` | `fleet.html` fetches `/agents`, creates one cross-origin iframe per fixed slot, and displays Agent/Session/generation/model/tool/Skill/authority metadata (`skeleton/runtime/src/fleet.html:117-178`; `skeleton/runtime/src/fleet-server.ts:1388-1463`). | Slots come from `demo/fleet.json` plus owner-only rig provisioning. This is not Agent discovery, Agent creation, or Session administration. |
| Per-Session status and diagnostics | `[V] rig-only` | The pane renders live daemon state, transport, Workspace path, Skill mount, diagnostics, configured Tools, and resolved Skills (`skeleton/runtime/src/ui.html:353-399`). | It reports one already-running validation slot, not the accepted lifecycle/checkpoint/status product. |
| Read-only Workspace browsing and file viewing | `[V] rig-only` | The UI calls `/fs` and `/file` and renders sandbox-chosen paths with DOM-safe construction (`skeleton/runtime/src/ui.html:401-454`; server routes at `skeleton/runtime/src/fleet-server.ts:1555-1608`). | There is no upload, download response, editor, durable manifest browser, or product authorization on these routes. |
| SSE rendering of messages, thinking, tool calls, usage, commit/abort, and poison state | `[V] UI mechanism` | The page consumes `/events` and renders the named frames (`skeleton/runtime/src/ui.html:224-326`). | The replay is explicitly a bounded in-memory UI cache, not the durable Transcript (`skeleton/runtime/src/ui.html:228-232`). |
| Prompt composer and Stop controls are rendered | `[V] UI controls only` | `/prompt` and `/abort` calls are wired (`skeleton/runtime/src/ui.html:332-350`). | The checked-in `web.ts` supplies no `authorizeTurn`; `/prompt` therefore returns 503 before mutation/model admission (`skeleton/runtime/src/fleet-server.ts:1168-1179`, `1816-1821`; `skeleton/README.md:98-102`). A default user cannot complete a Web Turn. |
| Trusted reload control | `[V] test/operator seam only` | The route exists but returns 404 unless an explicit trusted `authorizeReload` callback is supplied (`skeleton/runtime/src/fleet-server.ts:1180-1190`, `1616-1631`). | The product entry supplies no callback and the UI hides the control. It is not configuration publication. |
| Boot-scoped route protection and loopback binding | `[V] rig-only` | Data/mutation routes require the per-shell/per-pane token, and listeners bind `127.0.0.1` (`skeleton/runtime/src/fleet-server.ts:1889-1933`). | These tokens are validation transport capabilities, not Web login sessions, PATs, connection secrets, or a token-management product. |

The honest hands-on sequence is therefore `make fleet-provision`, `make fleet-up`, then `make web`, with the
deployment model-profile environment present. It currently yields a status/read-only shell. The Makefile
itself states that prompt admission is disabled and that this is not an interactive product demo
(`skeleton/Makefile:223-235`). `make console` and `make agent` remain separate developer experiences, not Web
or authenticated product flows (`skeleton/Makefile:215-221`).

## 3. Requested Agent-administration capability matrix

### 3.1 Agent and configuration

| Capability | Product status | Verified or accepted foundation | Missing dependency / closure |
|---|---|---|---|
| List/read Agents for an administrator | `accepted-but-unbuilt` | Decision #52 accepts `ADMIN_AGENT_LIST` and `ADMIN_AGENT_READ` with organization-admin authorization (`docs/decisions.md:5218-5225`, `5280-5285`). | Final identity/policy parents, authorized reader, complete reopen, same-origin API, and Admin UI. Historical `registry.ts` facades are superseded composition evidence only. |
| Create an Agent | `accepted-but-unbuilt` | `AGENT_CREATE` scope, assertion, Agent fact, and actor audit semantics are accepted (`docs/decisions.md:5270-5278`). | Final Agent/identity/grant/audit DDL and writer, global publication, operational opener, `/api/v1` endpoint, UI, and end-to-end denial controls. |
| Update or archive an Agent | `[U]` | The milestone requires a persistent Agent registry, but Decision #52 explicitly leaves Agent update/archive for a later action matrix (`docs/decisions.md:5287-5289`). | Boss-confirmed actions, revision/retention/audit semantics, reader/writer, API, UI, and recovery behavior. |
| Edit/publish prompt | `accepted-but-unbuilt` | Prompt is part of immutable Agent configuration (`docs/core-principles.md:35-44`); `CONFIG_PUBLISH` semantics and canonical configuration-v2 bytes are accepted. The pure codec gate is recorded as 19/19 (`docs/decisions.md:5274`, `5291-5304`, `5436-5447`). | Trusted final-v12 preparation writer, asset resolution, pointer/audit closure, SQL reader, global publication/reopen, API, editor UI, validation feedback, and version history UI. |
| Select built-in Tools and immutable Tool-manifest references | `accepted-but-unbuilt` for configuration; `[U]` for asset-management product | Configuration-v2 fixes `tools.builtins` and ordered `tools.manifests`; Decision #53's local Tool schema/codec gates are `[V]` 294/294 and 73/73 (`docs/decisions.md:5291-5298`, `5569-5580`). | Tool publication remains a later action matrix. Missing trusted writer/reader, content-idempotency transaction, audit reverse edge, config integration, API/UI, and Runtime final-v12 consumption. |
| Select immutable Skill versions | `accepted-but-unbuilt` for configuration; `[U]` for Skill-management product | Configuration-v2 fixes ordered `skills`; Decision #53 locally verifies exact Skill bytes/frontmatter/digest (`docs/decisions.md:5291-5298`, `5544-5558`). | Skill publish/import/update UX and action matrix, SQL writer/reader, audit, global publication, config version publication, Runtime consumption, and Admin UI. |
| Edit Agent policy | `accepted-but-unbuilt`, fail-closed-only | The four fields exist in configuration v1/v2, but Alpha requires all four to be exactly `none` (`skeleton/runtime/src/platform/agent-config-v1.ts:20-32`, `203-227`). | The first UI may only show them as disabled/fixed. Enabling egress, credentials, privileged effects, or Agent invocation needs later brokers, effect authority, action matrices, and new decisions. |
| Choose model/provider/base URL per Agent | `[U]` requested product surface; excluded from accepted Alpha | The accepted Alpha model profile is one deployment-owned fixed profile; provider credentials remain outside Agent configuration and every sandbox (`docs/milestones/internal-alpha.md:239-250`). | A per-Agent model/connection surface would change the accepted scope and requires a new Boss decision. Current environment variables are deployment startup inputs, not Agent UI state. |
| Choose sandbox image/profile per Agent | `[U]` requested product surface; excluded from accepted Alpha | The deployment supplies one immutable sandbox profile; callers cannot override or rotate it online (`docs/milestones/internal-alpha.md:243-250`). | A user-facing selector is outside the current Alpha contract. Firecracker publication requires a later physical schema. |

### 3.2 Skills and the third whitelist

| Capability | Product status | Exact semantics already fixed | Missing dependency / closure |
|---|---|---|---|
| Multi-file Skill asset with executable scripts | `accepted-but-unbuilt` product; `[V]` local codec | Skills are immutable Agent-owned assets, mounted as a verified read-only layer; tenant scripts execute only inside the Session sandbox. Decision #53 freezes multi-file bytes, paths, modes, frontmatter, and digest. | Publication action/authorization, fixed SQL writer/read, audit reverse totality, global publish/reopen, config attachment, Runtime final-v12 reader, and UI upload/editor/version view. |
| Skill `allowed-tools` metadata | `accepted-but-unbuilt` product; `[V]` parse/codec boundary | It preserves declaration order, rejects duplicates, and may name only Tools already present in the Agent's configured Tool set (`docs/decisions.md:1732-1735`, `5551-5558`; current legacy cross-asset check at `skeleton/runtime/src/resolved-agent-assets.ts:247-258`). Absence preauthorizes no Tool. | Product writer/read/UI and an approval broker. Alpha has no broker through which this metadata grants a capability. It can **only narrow/preapprove within** the Agent Tool ceiling and can never add a Tool. |
| Skill invocation visibility (`disable-model-invocation`) | `accepted-but-unbuilt` product; `[V]` codec | Decision #53 freezes exact absent/false/true byte semantics (`docs/decisions.md:5551-5558`). | Product asset publication and Runtime integration. This is prompt/UX metadata, never confidentiality or a security boundary. |

### 3.3 CLI has two distinct meanings

| Meaning | Status | Current evidence | Required next decision/work |
|---|---|---|---|
| Operator validation CLI | `[V] rig-only` | `fleet.ts` exposes `provision`, `up`, `down`, and `status`; `rotate` deliberately refuses because durable rotation is unimplemented (`skeleton/runtime/src/fleet.ts:3337-3387`; `skeleton/Makefile:97-122`). | This remains a developer rig and has no remote authentication, stable product API, or user tenancy. |
| Authenticated product/admin CLI | `[U]` | Decision #52 states that CLI authentication is a separate future PAT/service-account protocol (`docs/decisions.md:5250-5255`). | PAT/service-account identity, scope/actions, issuance/revocation/expiry, secret display-once rules, audit, HTTP API, CLI UX, secure local storage, and recovery. |
| Per-Agent “CLI config” consumed inside a sandbox | `[U]` | Architecture says CLI config is per-Agent/versioned, but the accepted `AgentConfigurationV1` has no distinct CLI-config field; today a narrow command can be represented as a Tool manifest or packaged in a Skill. | Boss must first confirm whether this means declarative Tool manifests, Skill-shipped executables, environment/config files projected into the sandbox, or another asset kind. These choices have different authority and secret boundaries. |

### 3.4 Connections, Vault, and tokens

| Capability | Status | Current/accepted boundary | Missing dependency / closure |
|---|---|---|---|
| Agent Connections catalog (external services/connectors) | `[U]` | Decision #52 lists Connections as later actions. Alpha structurally disables Slack, Teams, general tenant egress, and privileged external effects (`docs/decisions.md:5287-5289`; `docs/milestones/internal-alpha.md:71-85`). | Connection type schema, ownership, scopes, validation/test flow, brokered egress/effects, idempotency/outbox, audit, API/UI, revoke/rotate behavior, and per-Agent attachment semantics. |
| Vault/secret store and credential sources | `[U]` | Control-plane ownership and “never expose master credentials to tenant code” are normative, but the exact credential-projection mechanism remains open (`docs/core-principles.md:65-83`). | Concrete Vault/KMS/protected-source adapter, encryption/key lifecycle, broker/projection policy, capability TTL/scope, redaction, audit, backup/recovery, API/UI, and negative persistence/exfiltration gates. |
| Model-provider credential | `[V] deployment input only` | `web.ts` requires `CRS_API_KEY` from the process environment and never reads it from the repository (`skeleton/runtime/src/web.ts:40-50`). | It is intentionally not an Agent token. Operational secret delivery/rotation remains outside the current Web product. |
| Web login/session token and CSRF | `accepted-but-unbuilt` product path; `[V]` local foundation | Decision #52 accepts the OIDC/cookie/Origin semantics. Decision #54 now accepts and locally implements only the exact four-table/eighteen-object identity schema plus pure crypto/owner gates; its 32/32, 27/27, and 21/21 results earn zero login/UI credit (`docs/decisions.md:5209-5255`, `5599-5717`). | Concrete secret-source adapter, SQL writer/reader, initializer/reopen, real OIDC provider and transaction, routes, cookies, revocation, global publication, authorization, and UI. |
| PAT/service-account tokens for CLI | `[U]` | Explicitly deferred by Decision #52. | Separate authentication and authorization contract; must not reuse browser sessions or rig control tokens. |
| Connection credentials/API tokens managed per Agent | `[U]` | No accepted data model, action matrix, store, broker, reader/writer, or UI exists. Agent credential scope must be safe for every actor allowed to reach that Agent (`docs/core-principles.md:124-126`). | Connection/Vault contract first; separate Agents when scopes are not safe for the same authorized population. |
| Rig RPC/route/operator tokens | `[V] rig-only` | Per-generation daemon and Web control tokens fence current local routes. | They are internal ephemeral capabilities and must never be relabeled or exposed as user-managed tokens. |

## 4. The three requested whitelist layers

“Whitelist” is overloaded. The product must expose three separately named controls, not one generic list.

| Layer | Owner and question answered | Status | Exact invariant | UI/product gap |
|---|---|---|---|---|
| **A. External conversation -> Agent allowlist** | Interaction application: “May this Agent receive events from this exact Web conversation/channel/chat/thread/DM?” | `accepted-but-unbuilt` | Every interaction and resume requires current ACTIVE membership. Installation, channel membership, visibility, or mention is insufficient (`docs/core-principles.md:102-119`; `docs/decisions.md:5257-5268`). | Final conversation/installation schema, policy CAS writer/read, audit, global publication, Admin API/UI, and per-request composition are absent. Historical `setConversationAgentAllowlist` code is pre-final-v12 evidence only. |
| **B. Conversation actor/group/role entitlement** | Interaction application: “May this authenticated ACTOR/GROUP/ROLE perform this exact action on that Agent in this conversation?” | `accepted-but-unbuilt` | A and B must pass independently in one database snapshot/transaction. Any exact ACTIVE ACTOR/GROUP/ROLE match authorizes; retained explanation order is ACTOR, GROUP, ROLE (`docs/decisions.md:5257-5268`). | Final grant/revision/audit schema and writer/read, provider group/role snapshot, API/UI, and revalidation on every action are absent. |
| **C. Skill `allowed-tools` subset metadata** | Agent configuration: “Which already-configured Tools may this Skill preapprove?” | `accepted-but-unbuilt` product; `[V]` codec | It cannot widen the Agent Tool set. A reference to an unavailable Tool rejects; absence preapproves none. There is no Alpha approval/effect broker (`docs/decisions.md:1732-1735`). | Asset publication/read/config UI and approval broker are absent. It is not a replacement for A or B and is not sandbox containment. |

Organization- and Agent-scoped administrator grants are a separate authorization substrate, **not a fourth
whitelist**. Administration never reuses conversation entitlement, and there is no generic `ADMIN` action
(`docs/decisions.md:5263-5289`). Their semantics are accepted-but-unbuilt; their final DDL, writer/read, audit,
API, and UI are absent.

There is one terminology drift to repair only when live-document edits are in scope: the research backlog says
“three allowlist management surfaces” without naming them (`docs/research/decision-52-confirmation-packet.md:458-461`).
This matrix names the user-requested three as A/B/C above; it does not reinterpret administrator grants as a
whitelist.

## 5. Full Web Internal Alpha journey matrix

| User-visible capability | Status | Foundation/evidence | Remaining final-product work |
|---|---|---|---|
| OIDC login/logout and invited-user session | `accepted-but-unbuilt`; local identity foundation `[V]` | Authorization Code + PKCE, cookie, CSRF, freshness, admission/admin groups, and fail-closed semantics are accepted; Decision #54's local identity schema/crypto/owner slices are implemented (`docs/decisions.md:5209-5255`, `5599-5717`). | Real provider adapter, login transaction store, callback/logout routes, secret adapter, writer/read/reopen, global publication, authorization, UI, and negative controls. |
| Agent selection | `accepted-but-unbuilt` | Decision #52 accepts `AGENT_SELECT` with both A/B gates. | Final policy/Agent reader and product route/UI. Current fleet tabs are static rig slots. |
| Session create/list/open | `accepted-but-unbuilt` | Decision #52 accepts `SESSION_CREATE`, `SESSION_LIST`, and `SESSION_OPEN`, including binding-last creation (`docs/decisions.md:5278-5285`). | Final Session parents/binding, writer/read/reopen, global publication, API/UI, and current Web composition. |
| Session message / real model Turn | `[U]` final interaction contract | The milestone outcome is accepted; historical local HTTP/Harness mechanics exist. Decision #52 deliberately defers the per-delivery event capability and `SESSION_MESSAGE` request codec (`docs/decisions.md:5194-5207`, `5234-5241`). | Accept message action/event/one-use delivery contract; complete final-v12 mutation/Transcript graph, authorize route, model composition, UI, and end-to-end gates. |
| Model-only Turn without sandbox | `accepted-but-unbuilt` lifecycle outcome | Required by the Alpha milestone (`docs/milestones/internal-alpha.md:63-67`). | Final Turn/service/runtime composition and admission limits. |
| Lazy first sandbox-bound Tool call | `accepted-but-unbuilt` | Exact `SESSION_LAZY` lifecycle semantics are accepted in the milestone and route-authority spec. | Final #45-#47 DDL/writers/controllers, final binding, lifecycle/resource controller, recovery, Runtime integration, and later Firecracker repetition. |
| Upload/download/create Workspace files | `[U]` product actions | The milestone requires them; current UI only browses/reads already-present files. Decision #52 leaves upload/download action matrices for later. | Authorized APIs, streaming/bounds/content handling, durable candidate publication, audit, UI, and failure/recovery semantics. |
| Durable Transcript replay | `accepted-but-unbuilt` final recomposition | Historical local Transcript fencing exists; the current SSE cache explicitly is not it. | Final-v12 entry/action/proof writer/read, complete reopen, authorized query/API/UI, restart evidence, and search scope. |
| Abort, resume, restore, archive, and lifecycle/status UX | `[U]` product actions | Bounded-abort and durability mechanisms have historical/local evidence; the milestone requires the UX. Decision #52 leaves these action matrices for later (`docs/decisions.md:5287-5289`). | Separate accepted action matrices, final writers/readers, authorization/audit, controllers, API/UI, and current-byte recovery gates. |
| Durable Workspace across Runtime/sandbox restart | `accepted-but-unbuilt` final recomposition | Stage 03 recorded local bundle/capture/hydrate/backup evidence, explicitly historical after #45 (`docs/milestones/internal-alpha.md:280-283`). | Final authority binding/recovery composition, product routes, current gates, operatorized store, and Firecracker repetition. |
| Audit/status views and audit export | `[U]` product surface | Action-specific attribution/audit semantics exist for the accepted first action matrix; milestone requires structured audit/status (`docs/milestones/internal-alpha.md:576-594`). | Complete audit carriers/reverse totality, reader/filter/export authorization, API/UI, retention and redaction decisions. |
| Quotas/resource/admission refusal UX | `accepted-but-unbuilt`, with `[U]` concrete Alpha defaults | Finite limits are required by the milestone. | Boss-confirmed caps, lifecycle/resource controller, metrics/status UI, and overload/failure gates. |
| Docker Functional Preview checkpoint | `accepted-but-unbuilt` | Several bounded Docker mechanisms are `[V]` or historical, but no release checkpoint has passed (`docs/milestones/internal-alpha.md:1-11`, `275-283`). | Complete final-v12 product journey, current aggregate gates, identity/UI/ops, and qualification. |
| Firecracker Internal Alpha checkpoint | `accepted-but-unbuilt`, blocked by `[U]` O10 | Firecracker+jailer is the accepted engine. | Sandbox host, production guest/rootfs, AF_VSOCK decision and proof, quotas, operations, Linux/KVM evidence, and the full adversarial journey. |

## 6. Cross-cutting dependency matrix for the requested administration surfaces

`--` means not applicable. A local `[V]` codec/schema is mentioned only as evidence that does **not** satisfy
the product dependency named by the column.

| Surface | UI | HTTP/API | Product CLI | Secret store | SQL reader/writer | Audit closure | Global publish/reopen | Runtime/product composition |
|---|---|---|---|---|---|---|---|---|
| Agent create/read + zero-ref config | `[U]` | `[U]`; action semantics are `accepted-but-unbuilt` | `[U]` | `--` | `accepted-but-unbuilt` semantics; complete path `[U]` | `accepted-but-unbuilt` semantics; complete path `[U]` | `[U]` incomplete graph | `accepted-but-unbuilt` composition |
| Prompt + Tool/Skill references | `[U]` | `[U]` exact surface | `[U]` | `--` | `[U]`; local schema/codec `[V]` earns no reader/writer credit | `[U]` | `[U]` | `[U]` final-v12 |
| Tool/Skill asset publication | `[U]` | `[U]` | `[U]` | `--` | `[U]`; local schema/codec `[V]` earns no operational credit | `[U]` | `[U]` | `[U]` |
| A: conversation -> Agent allowlist | `[U]` | `[U]`; action semantics are `accepted-but-unbuilt` | `[U]` | `--` | `accepted-but-unbuilt` semantics; final physical path `[U]` | `accepted-but-unbuilt` semantics; complete path `[U]` | `[U]` | `[U]` on every route |
| B: ACTOR/GROUP/ROLE entitlement | `[U]` | `[U]`; action semantics are `accepted-but-unbuilt` | `[U]` | `--` | `accepted-but-unbuilt` semantics; final physical path `[U]` | `accepted-but-unbuilt` semantics; complete path `[U]` | `[U]` | `[U]` on every route |
| C: Skill `allowed-tools` | `[U]` | `[U]` | `[U]` | `--` | `[U]`; local codec `[V]` earns no product reader/writer credit | `[U]` | `[U]` | Approval broker `[U]` |
| Organization/Agent administrator grants | `[U]` | `[U]`; action semantics are `accepted-but-unbuilt` | `[U]` | `--` | `accepted-but-unbuilt` semantics; final path `[U]` | `accepted-but-unbuilt` semantics; complete path `[U]` | `[U]` | `[U]` authorizer |
| Connections/Vault | `[U]` | `[U]` | `[U]` | `[U]` | `[U]` | `[U]` | `[U]` | Broker/egress/effect `[U]` |
| Browser/session tokens | Login UI `[U]` | `accepted-but-unbuilt` semantics; local #54 carrier/crypto `[V]` | `--` | `[U]` adapter | Operational reader/writer `[U]`; local #54 schema/crypto `[V]` | `[U]` | `[U]` | `[U]` |
| PAT/service-account tokens | `[U]` | `[U]` | `[U]` | `[U]` | `[U]` | `[U]` | `[U]` | `[U]` |
| Audit/status/export | `[U]` | `[U]` | `[U]` | redaction policy `[U]` | partial semantic parents only | `[U]` | `[U]` | `[U]` |

The common critical path is therefore not “build the forms.” It is:

```text
complete authority graph
-> exact global manifest + initializer + COMPLETE/reopen
-> trusted authorization + reader/writer + audit closure
-> product API/CLI
-> UI
```

## 7. Recommended strict delivery order and minimum experience per stage

This ordering preserves current accepted dependencies and minimizes throwaway UI. It is a recommendation,
not acceptance of any `[U]` package.

| Stage | Required closure | Minimum honest experience at the end |
|---|---|---|
| **0. Preserve the current rig boundary** | Keep the existing loopback status shell usable while final-v12 work lands; do not add product claims to it. | A developer can inspect the fixed Docker fleet, Tools, Skills, diagnostics, and Workspace files. Prompt remains visibly unavailable in the default composition. |
| **1. Preserve the completed bounded identity-ingress foundation** | Decision #54 is accepted and its local crypto/schema/owner gates are implemented and independently reviewed. Keep that boundary intact while later operational pieces are designed. | No new user feature. The honest result is a tested local identity primitive, not login. |
| **2. Complete final-v12 publication and operational ownership** | Freeze/install every remaining accepted authority parent/guard, exact global manifests and seed plan; implement trusted writers/readers, initializer, unknown-COMMIT classification, COMPLETE reopen, and existing-only openers. | An operator can initialize once, restart, and prove the complete database opens without legacy fallback. Still no public UI route. |
| **3. Compose real Web identity and first administration chain** | Real OIDC provider, secret-source adapter, login/logout/session/CSRF routes, administrator authorizer, Agent birth, initial Agent-admin grant, zero-reference config publication, A/B policy writers, Session create/list/open, and audit closure. Only then expose the first same-origin `/api/v1` routes and page. | First genuinely useful UI: invited admin logs in, creates a prompt-only Agent, grants administration, allows it in one Web conversation, grants one actor/group/role, selects it, and creates/opens an empty Session. |
| **4. Tool/Skill and Agent configuration product surface** | Separately confirm asset-publication action/API/UI contracts; implement fixed SQL readers/writers, idempotency/audit, immutable version listing, config attachment, and final Runtime resolution. Include C as subset metadata only. | Admin uploads one Skill and one declarative Tool, sees validation errors, publishes a new immutable Agent config, and opens a Session that displays the exact config/version/assets. |
| **5. Complete access-management UX** | Add dedicated A, B, and administrator-grant pages with revision CAS, explanation, revocation, and negative controls; show C in the Skill editor without implying capability expansion. | Admin can answer separately: where the Agent is reachable, who may perform each action there, which configured Tools a Skill preapproves, and who may administer the Agent. |
| **6. Complete the core Session journey** | Confirm later action matrices and event codec; implement message, model-only Turn, lazy sandbox Tool Turn, upload/download, durable Transcript replay, abort, status, resume/restore/archive, final Workspace publication, and recovery UI. | Authorized user completes the milestone journey through Docker: create Session without compute, message, upload, invoke a sandbox Tool, inspect committed Transcript/Workspace, abort, restart, and resume. |
| **7. Connections/Vault and product tokens** | First freeze Connection ownership/types and secret lifecycle; then build secret adapter/store, brokered egress/effects, scoped projection or mediation, idempotency/outbox, rotation/revocation, audit, API/UI. PAT/service accounts are a separate token contract. | Admin creates one Connection without revealing its secret, attaches it to one safe Agent scope, tests it through a broker, revokes it, and observes the audit; no master secret enters the sandbox. |
| **8. Authenticated CLI** | Reuse stable product APIs only after accepting PAT/service-account semantics, action scopes, issuance/revocation/expiry, display-once, local storage, and audit. Resolve separately what “per-Agent CLI config” means. | User logs in or provisions a narrowly scoped service account, lists Agents/Sessions, publishes an allowed configuration, and receives the same authorization/refusal semantics as Web. |
| **9. Operations and qualification** | Audit/status/export, checkpoint/engine UI, health/readiness, quotas, metrics/logs, backup/restore, drain/reconcile, incident/upgrade runbooks, and aggregate adversarial gates. | Trusted developers can pass the Docker Functional Preview without fixtures or hand-edited routes. |
| **10. Firecracker Internal Alpha** | Build the sandbox host/guest path, close O10, repeat security/route/storage/failure/load gates on dedicated Linux/KVM, and pass the final journey. | Invited internal users can use approved data and tenant-authored commands under the declared Internal Alpha boundary. |

Connections/Vault, external effects, Slack/Teams, and tenant egress intentionally follow the core Web journey:
the current Alpha contract requires them to fail closed until a broker and effect/outbox evidence exist. Building
their UI earlier would create controls with no safe authority path.

## 8. Goal wording derived from this matrix

Recommended goal update for the active work tracker:

> Deliver the accepted single-node Web Internal Alpha through evidence-ordered final-v12 composition: first a
> real authenticated Agent/Session administration vertical, then immutable prompt/Tool/Skill configuration,
> the three distinct access controls (conversation-to-Agent allowlist, per-conversation ACTOR/GROUP/ROLE
> entitlements, and Skill `allowed-tools` constrained by the Agent Tool set), the durable Session/model/tool/
> Workspace/Transcript journey, and finally separately confirmed Connections/Vault, token, and authenticated
> CLI surfaces. Track UI, API/CLI, secret-store, trusted reader/writer, audit, global publication/reopen, and
> Runtime integration independently; never count a local codec/schema/test seam as a product feature, and do
> not claim Functional Preview or Internal Alpha until their complete executable gates pass.

## 9. Adversarial review

The matrix was attacked against the most likely status-inflation failures:

1. **Rendered control mistaken for usable flow:** the prompt and abort controls exist, but default prompt
   authorization is absent and fails 503; the matrix does not call Web chat usable.
2. **Historical Registry API mistaken for final product:** pre-Decision-#45 Agent/policy methods remain in the
   tree, but accepted documents give them zero final-v12 composition credit.
3. **Codec/schema mistaken for administration:** Decision #52/#53 local gates are shown only as foundations;
   missing writer/read/audit/global-publish/API/UI dependencies remain explicit.
4. **One generic “whitelist” hiding different owners:** A, B, and C are separately scoped; administrator grants
   are not mislabeled as a whitelist, and C cannot widen the Agent Tool set.
5. **Connections UI smuggling unsafe credentials into Alpha:** the required secret store, broker, effect/outbox,
   egress, rotation, and persistence/exfiltration gates remain `[U]`; the matrix does not infer them from the
   deployment model key or environment projection.
6. **Decision #54 local foundation mislabeled as login:** Decision #54 is accepted and its bounded local
   crypto/schema/owner slices are implemented, but they still provide zero login/UI/product credit by
   themselves.
7. **Docker evidence mislabeled release/security evidence:** the current shell is rig-only, no release checkpoint
   has passed, and Firecracker/O10/Linux-KVM qualification remains separate.

Disposition: `MATRIX_READY — CURRENT WEB EXPERIENCE IS RIG-ONLY; FIRST PRODUCT VERTICAL AND REQUESTED ADMIN
SURFACES REMAIN UNBUILT OR UNFROZEN AS CLASSIFIED ABOVE`.
