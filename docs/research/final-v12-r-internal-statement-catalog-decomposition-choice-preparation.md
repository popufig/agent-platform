# Final-v12 R internal fixed-statement catalog/decomposition choice preparation

Status: research-only / do-not-implement / decision-neutral / explicit Boss choice required / no SQL, API,
internal DTO, final statement count, implementation source, or source hash selected.

This preparation answers one narrow question: given the accepted R semantics and the current 89-object R
candidate schema, what semantic database operations and proof obligations must a later fixed-statement
catalog cover, and what strategy archetypes and unresolved per-obligation assignments remain? It does not
select a branch. Automatic goal continuation is not a Boss choice.

Labels are closed in this file:

- `[M]` means mechanically forced by accepted semantics, or a conditional consequence that follows once the
  current 89-object candidate is held fixed;
- `[C]` means a genuine coupled choice that still needs explicit Boss confirmation; and
- `[A]` means current diagnostic evidence, a candidate, a downstream realization item, or a review result with
  no implementation authority.

## 1. Conflict report and exact choice boundary

`[A]` No conflict was found between the core principles, the accepted completion packet and receipt, and the
semantic requirements used below. The fundamental invariant is that database authority remains behind
owner-private, non-substitutable capabilities; raw SQL, raw connections, statement identifiers, callbacks,
and driver results never cross into semantic callers.

`[C]` One upstream HOLD remains load-bearing. The configured-provider correction at
`4c1115bcd056165223ee90f713905bcac2e99da9fdb4c73bea805e07df75747b` selected lazy-provider and lifetime
semantics, but its complete identifier/signature/declaration spelling has not received explicit Boss
confirmation. This preparation neither confirms that spelling nor assumes that automatic continuation did.

`[A]` The architecture preparation at
`2bf3424c4d698a88a78204f9520364a54157256b9f9021f69f5aff7db85f9389` recommends scoped fixed-statement
roles, but that recommendation is unaccepted. This file uses only the inherited observable requirements:
one-snapshot reads, one fixed statement per eventual data method, no raw database escape, and distinct owner
roles. It does not choose the provider realization.

`[A]` The current R annex at
`82af22928bf741551a9c62edf92420994b6e94e57e6c86203860489a9337f5c5` is an incomplete working candidate.
Its 89 local schema objects are usable as a conditional mechanical input; its diagnostic logical names,
method order, SQL-shaped catalog, orchestration labels, source preimages, and counts are not accepted
authority.

`[C]` A separate material-topology HOLD precedes any cross-owner same-snapshot catalog choice. Current R has
no R-facing B1 exact-reopen oracle, no B2 classifier/reopen contribution port, and no accepted carrier that
places purpose-, B1-, or B2-private evidence in the same snapshot as R observations. Adding such a port or
changing a snapshot carrier would be a material fork and requires a separate explicit Boss choice. This file
records the need; it does not invent the fork.

`[M]` The exact boundary is:

| Layer | What is fixed here | What is not fixed here |
|---|---|---|
| mechanically fixed | accepted semantic operation obligations; logical bind identities; information that must be projected; observable cardinality; snapshot and transaction adjacency; owner firewall | no literal or declaration bytes; no claim that an absent cross-owner carrier already exists |
| genuine choice | per-facade and per-obligation decomposition assignments; relation between read families; cross-owner same-snapshot material topology; exact internal cardinality carrier; affected-row proof carrier; native transaction handoff | requires an explicit later Boss choice |
| downstream | statement text; parameter and projection order; aliases; internal data types; method names/order; final statement count; driver adapter bytes; errors; implementation path; extraction/hash/root | cannot be inferred from this preparation |

`[M]` Purpose-owned configuration and asset operations keep every payload and all-scope scan owned by the
purpose modules. Session-genesis DML/classification/reopen stays with B1. The assertion-consumption table/row,
four reverse-closure obligations, and their verification contribution stay with B2; mutation/event rows and
their transactions stay with the existing consumer owners, while the physical consumption owner/role remains
unselected. This file specifies only R-visible observations and the semantic need for a future handoff at
those boundaries; it does not claim that a same-snapshot handoff currently exists. Textual reuse cannot move
ownership, and R cannot presently claim a complete cross-owner classifier or reopen verifier.

`[M]` There is no backward-compatible alias, fallback executor, legacy reader, dual write, repair path,
current-pointer reconstruction of history, or hidden generic repository in scope.

## 2. Governing current-byte snapshot

`[M]` The following exact bytes were read before deriving the catalog. A change to any load-bearing input
invalidates this preparation rather than silently changing its meaning.

| Input | SHA-256 | Role in this preparation |
|---|---|---|
| `AGENTS.md` | `221464c9a68f41822f349799cddcd8f5b044525ba1633d9f54eaae277f5e738d` | process, confirmation, no-compatibility, first-principles, adversarial review |
| `docs/core-principles.md` | `bae5def9dd80e73792765070136057bcb931070f6cb5059e2d3699cf18e89f10` | highest substantive trust and ownership rules |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | current accepted decision context |
| `docs/falsified.md` | `28ceaef52b96c80f51dfa83653a67c16fe1b26298722a7cc11ddfbdd195fd4af` | rejected raw-handle, stale-cardinality, unsafe-reopen, and compatibility mechanisms |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | non-conflicting current authority behavior |
| accepted completion packet | `fe3216075bb286f51ad3cdbc259ccea84fc0de771463a9fd7e8badd6c86ec6e6` | accepted R public semantics, routes, provenance, ownership, live, replay, reopen |
| completion acceptance receipt | `0bc15b00ea585df1cda83e9bc6fb64436d7e95f007416c2ec3ec5ad7ab224aba` | explicit acceptance boundary |
| configured-provider correction | `4c1115bcd056165223ee90f713905bcac2e99da9fdb4c73bea805e07df75747b` | selected lifecycle meaning; complete spelling remains held |
| architecture choice preparation | `2bf3424c4d698a88a78204f9520364a54157256b9f9021f69f5aff7db85f9389` | unconfirmed option; diagnostic only |
| SQL-closure preparation | `ef1abeae2d614bf615c77c5f3cbe5ec5acfe34e8c5cb23218c53b903682a5510` | non-additive semantic lower-bound ledger |
| dual-driver RED preparation | `52805fafe1e10f06ad3826d7103685943d11a0f19aadaff8355c3ce39641836a` | selection-independent failure/snapshot oracle |
| native primitive feasibility | `254539e38347081944b1067179fa04b5001f295dfb69b01bcf804cc9d517a176` | transaction, affected-row, close, bigint, and time observations |
| profile/classifier oracle | `75865b9db1b5b22647e2e8b32313a4716194af237186a5a5a6ce54c3ec0d0215` | profile and four-way complete-snapshot partitions |
| live/reopen decomposition feasibility | `534c138b82b027f9643dea56ccc5309dd4ecf3cd0e94d75903459e42926b9eba` | accepted live/reopen obligations and feasible families |
| B2 assertion-consumption semantics oracle | `bdff157ca6f4d87d29e7617f9e5425493b09a0e2aeed11f2c11d587a0fa91df8` | consumable assertion one-use, locked revalidation, four consumer arms, consumption/reverse verification, and reopen contribution |
| current R annex | `82af22928bf741551a9c62edf92420994b6e94e57e6c86203860489a9337f5c5` | candidate 89-object physical topology only |
| purpose operational predecessor | `2b98e0e0eecce3eaff1817f8a66ed29f8ac645f15b7b26ae3de29bb720d3a226` | owner firewall and purpose-private payload evidence |

## 3. First-principles derivation rules

`[M]` A semantic operation exists only when some accepted outcome would otherwise be indistinguishable from
another accepted outcome. A table, public facade, or anomaly label does not by itself imply one statement.
Conversely, one public method does not imply one statement.

`[M]` Every eventual database data method binds exactly one fixed statement. A trusted orchestrator may call
several such methods in a fixed sequence inside one scoped snapshot. No method may conceal an arbitrary
caller-directed query sequence.

`[M]` Logical bind sets in this file are sets, not parameter order. Projection descriptions name required
information, not aliases, property order, a row shape, or an internal data declaration. Exact order and
carrier bytes remain `[C]`.

`[M]` Cardinality is observed before aggregation can hide it. The reusable semantic lattice is:

- exact scalar: zero, one, or more-than-one remain distinguishable;
- optional scalar: zero is a permitted arm, one is present, and more-than-one is corruption;
- ordered collection: every row is stepped, raw cardinality is complete, duplicates remain visible, and the
  order is deterministic BINARY order over the eventual canonical key;
- page stream: zero through the requested bound plus one sentinel row remain distinguishable;
- exact affected row: only one changed row succeeds; zero and more-than-one are distinct failures; and
- complete observation: open/prepare/bind/step failure produces no database-state verdict, while a completely
  stepped malformed, duplicate, partial, or impossible observation is stored corruption.

`[M]` A required close failure after complete stepping does not retroactively turn the observed rows into
absence, corruption, or no-complete-snapshot. It preserves the internal database-state observation but
suppresses outward success under the later stable cleanup contract.

`[M]` Every authority INTEGER is transported without JavaScript-number rounding and checked in the accepted
signed-64 domain. Every semantic TEXT/BLOB projection carries original storage-class evidence and the original
value needed for fatal UTF-8/exact re-encoding or bounded owned-byte validation before semantic use. The exact
projection pairing and order remain `[C]`.

`[M]` All persistent relations are from the main database namespace; all ordering and identity comparison is
byte-exact BINARY. No temporary object, attached database, ambient wall time, caller ordering, dynamic
identifier, dynamic list expansion, offset page, first-row shortcut, or total-count shortcut can satisfy an
obligation below.

## 4. Conditional relation coverage from the 89-object candidate

`[A]` The current candidate contains seventeen strict, without-rowid tables, one explicit list index, and
seventy-one guards. The depth-aware structural record in the annex reports 247 ordered columns, seventeen
primary keys, thirty-three additional unique signatures, seventy-one foreign-key signatures over 170 local
positions, and 142 checks. These are current-candidate facts, not accepted final schema bytes.

`[M]` Conditional on retaining that candidate, every row family below must have an R-owned operation or an
explicit owner-private handoff that covers each listed semantic use. “All rows” always means a complete
deterministically ordered observation, not a public row stream.

| Candidate relation family | Candidate relation name(s) | Mechanically required semantic uses | Ownership consequence |
|---|---|---|---|
| installation request-key profile | `web_registry_request_key_profiles` | exact installation-domain observation; first retained birth; immediate same-verifier assertion; completed-reopen validation; trace position | R-local |
| write operation root | `web_registry_write_operations` | R-route append; handle-bound current/historical graph hydration; operation/id/trace/target reverse positions; completed-reopen totality | R-local only for R-owned routes |
| actor assertion | `platform_actor_assertions` | two disjoint semantic uses: actor-fact A has non-null `write_operation_id` and closes through O/A/E/F; consumable assertion-only A has null `write_operation_id`, one of `SESSION_MESSAGE`, `SESSION_RESUME`, or `SESSION_TREE_NAVIGATION`, its own birth time, locked-currentness revalidation, B2 handoff/classification, and split reopen | R owns both assertion births and R-side raw verification; B2 owns the consumption table/row and four reverse-closure obligations/verification contribution, not the consumer rows or transaction; assertion-statement sharing and the physical consumption owner/role are both unselected |
| actor audit event | `platform_actor_audit_events` | R-route append; exact result reconstruction; audit/assertion/operation/trace/target reverse positions; completed-reopen totality | R-local only for R-owned routes |
| organization-grant selector and immutable revisions | `platform_org_admin_action_grants`; `platform_org_admin_action_grant_revisions` | current authorization; target prestate; selector insert/CAS and actor revision append; seeded-arm history; replay; reopen | R-local |
| Agent row | `platform_agents` | current prestate; Agent birth; live Agent roots; configuration-pointer correlation; id/assertion/operation/trace positions; reopen | R-local row birth/read; configuration CAS remains external |
| Agent-grant selector and immutable revisions | `platform_agent_admin_action_grants`; `platform_agent_admin_action_grant_revisions` | current authorization; target prestate; selector insert/CAS and revision append; replay; live bootstrap; reopen | R-local |
| conversation selector and immutable revisions | `web_conversations`; `web_conversation_revisions` | current authorization/prestate; birth/CAS and revision append; replay; live disclosure; reopen | R-local |
| conversation-Agent selector and immutable revisions | `web_conversation_agents`; `web_conversation_agent_revisions` | current membership authorization/prestate; selector insert/CAS and revision append; replay; live disclosure; reopen | R-local |
| interaction-grant selector and immutable revisions | `web_interaction_action_grants`; `web_interaction_action_grant_revisions` | current interaction authorization/prestate; selector insert/CAS and revision append; replay; live disclosure; reopen | R-local |
| Session row and Web binding | `platform_sessions`; `web_session_bindings` | R prepare validation plus R-visible live list/open and raw Session/Web observations | Session-genesis DML, exact classifier, and exact reopen stay B1-private and compose only at B1/B4; no R-facing oracle or contribution port is currently accepted |

`[M]` The sole explicit candidate index, `web_session_bindings_conversation_agent_list`, mechanically supports
the Web-namespace/conversation/Agent/Session BINARY list order. It does not select a query plan, statement, or
facade decomposition.

`[M]` The guards constrain writes but do not replace operational read proof. A successful insert does not prove
that a later complete snapshot has exact cardinality, raw representation, reverse totality, dense history,
or correct cross-owner composition.

`[M]` This table provides physical table-name coverage for the current candidate because every one of the
seventeen tables appears exactly once. It is not an exhaustive semantic-operation catalog: one physical
relation can carry disjoint obligations, as the two assertion arms do, and owner-private topology is still
open. It deliberately does not turn the current annex's diagnostic logical-name inventory into a selected
catalog.

## 5. Mechanical operation and boundary inventory

`[A]` The identifiers in this section are document coordinates only. They are not proposed statement names,
method names, declaration order, source symbols, or a countable implementation manifest.

### 5.1 Profile, time, snapshot, and transaction primitives

| Coordinate | Semantic operation | Logical bind identity | Required projection/evidence | Cardinality and adjacency |
|---|---|---|---|---|
| P-connection-policy | validate an adopted writer or fresh reader before semantic work | expected path/fingerprint and fixed owner/driver policy from its closure, never caller options | existing-only identity; main-only attachment set; required journaling/durability/foreign-key/trigger/trusted/query/TEMP/bigint/driver evidence | complete exact policy observation before role use; failure closes/discards and exposes no semantic role |
| P-local-schema-gate | conditionally assert the current local schema candidate before treating its relations as authority | no caller-selected object or SQL | exact name/type/target/normalized-definition evidence for every local candidate object and absence of extra local authority objects | complete catalog observation; not a substitute for the later global manifest/root gate |
| P-profile-observe | observe the complete profile authority domain for one installation | organization, application, installation | every profile field; raw type/value evidence; exact installation and retained parent evidence; expected-verifier comparison remains outside storage | zero/one/more; unfiltered within the exact domain; malformed sole row precedes mismatch |
| P-profile-birth | append the one retained profile after clean absence | installation tuple, expected verifier, creating service, fresh trace | no secret/root; database-owned birth time and exact inserted attribution must become observable | only inside an atomic first-birth boundary; never replacement or repair |
| P-profile-assert | immediately assert the complete stored profile after a birth attempt | installation tuple, independently expected verifier | same evidence as profile observation | birth or concurrent-winner handling cannot expose a role before same-verifier success |
| P-org-seed | create the closed initial organization-action selector/revision seed set when fresh publication owns that transition | organization; closed action set; initial administrator subject; seeding service; fresh trace/time attribution | exact selector keys at first revision and the distinct service-seeded revision arm with no O/A/E/Actor attribution | one selector and one seed revision per required action inside the publisher's atomic boundary; no ordinary actor replay arm |
| P-authority-time | sample database authority time | none | one raw integer authority value | exact scalar; per-execution sample; issue/expiry use cannot borrow a purpose-owner sample |
| P-write-boundary | enter, durably finish, or roll back one R outer write boundary | no product bind | native dispatch/return/state evidence sufficient to preserve known rollback, known commit, and ambiguity | exact command adjacency remains a choice; no generic callback |
| P-read-boundary | hold one live or R-common R-local snapshot, or one classifier snapshot after material topology is selected | no request-selected SQL | no database rows escape merely by opening/ending the snapshot | every material invocation is internally consistent; cleanup precedes outward success; this does not create a cross-owner carrier |
| P-change-proof | prove the immediately preceding selector mutation changed exactly one row | connection-local predecessor identity, not caller data | one non-rounded affected-row fact or another equally narrow owner-private proof | must be adjacent in source and trace; no intervening database operation; zero and excess fail |

`[M]` Profile outcomes are mutually exclusive: clean absence, one valid same verifier, one valid different
verifier, and every other complete observation as corruption. Lack of a complete snapshot is outside that
partition. Profile birth is a transition from clean absence, not another read outcome.

`[M]` The organization seed arm is physically and semantically distinct from an actor-authored grant change:
it has service provenance, first revision and active status, no O/A/E/Actor provenance, and no compatibility
conversion. The closed action set is inherited and not reopened here; exact publisher composition remains
downstream root work. This operation does not make the unconfirmed provider lifecycle an initializer choice.

`[M]` A normal return from the called commit primitive is the trustworthy known-commit boundary. A failure
after native commit but before that call returns is ambiguous; a later response failure after normal return
is known committed. This chronology is an adjacency obligation, not an API or adapter selection.

### 5.2 Current provenance, authorization, and prestate

| Coordinate | Semantic operation | Logical bind identity | Required projection/evidence | Cardinality and use |
|---|---|---|---|---|
| A-current-request | re-establish current auth-session and Actor in the exact Web installation | scope tuple, auth session, Actor, database authority time | bound tuple; issuer/current statuses; session/provider expiries; Actor issuer/status/version; raw types | exact scalar; zero is unauthenticated/denial according to accepted precedence; excess is corruption |
| A-current-subjects | enumerate current subject identities for that auth session | scope tuple, auth session | kind, issuer, subject id, with ACTOR then GROUP then ROLE and BINARY tie order | complete ordered collection; winning subject is selected deterministically, never caller-supplied |
| A-current-service | re-establish the authenticated executor service | service-principal identity | exact retained service identity and required current evidence | exact scalar |
| A-org-action | prove one current organization action for the winning subject | organization, action, winning subject triple | selector pointer and exact selected revision/status, including subject correlation | exact scalar success; zero denial; excess corruption |
| A-agent-action | prove one current Agent-admin action | organization, Agent, action, winning subject triple | active Agent evidence plus selector pointer and selected revision/status | exact scalar success; zero denial/not-found by accepted precedence; excess corruption |
| A-interaction-action | prove current conversation, membership A, and interaction grant B | Web scope, conversation, Agent, interaction action, winning subject triple | each selector pointer and exact selected revision/status | every required scalar is independently 0/1/more observable before composition |
| A-agent-prestate | read the complete current Agent prestate | organization, Agent | all Agent state, current configuration pointer/counters, immutable creation provenance, row version, times | optional or exact according to route; excess corruption |
| A-selector-prestate | read one target selector with its exact selected immutable revision | the physical selector key for the relevant grant/conversation/membership/interaction family | pointer plus every selected-revision field and provenance arm | optional scalar for birth-capable routes; exact scalar for required CAS routes |
| A-current-configuration | validate the exact configuration identity named by an Agent pointer | organization, Agent, selected configuration version | exact configuration identity and resolver-owned validity evidence, no body widening | null pointer is a distinct permitted arm where accepted; present pointer is 0/1/more and requires one |

`[M]` Prepare performs provenance acceptance, input canonicalization, current authorization, exact prestate,
and issue/expiry sampling before entropy. It performs zero DML. Commit repeats provenance, canonical input,
handle comparison, current authorization, and locked prestate; prepare observations never authorize commit.

`[M]` Organization administration never substitutes interaction membership. Interaction authority never
substitutes an organization grant. Historical facts never substitute for these current selectors.

### 5.3 Consumable assertion-only obligations

`[M]` A consumable assertion is an independent R-owned immutable A row, not an actor-fact A with a missing
tail. Its action is exactly one of `SESSION_MESSAGE`, `SESSION_RESUME`, or `SESSION_TREE_NAVIGATION`; its
`write_operation_id` is null; it has no O, E, route F, or actor-fact audit arm; and it samples its own R-owned
database birth time. The B2 semantic package fixes the one-use consumption-row and four-reverse-closure
verification contribution; the existing consuming-writer owner retains its consumer rows, locks, and
transaction.

| Coordinate | Semantic operation or boundary | Logical bind identity | Required projection/evidence | Cardinality and adjacency |
|---|---|---|---|---|
| U-birth-authority | prove authority for a new consumable assertion | genuine current request; exact interaction action; Web installation, conversation, Agent, and Session scope; Actor and winning subject | current auth session and Actor; exact current action grant; exact current conversation, membership A, and interaction-grant B revisions; expiry and raw representation | every scalar independently 0/1/more before composition; precedes assertion time and append; when combined with consumption it follows the consuming-writer owner's locks/source re-resolution; zero DML on denial |
| U-assertion-only-birth | append the complete immutable assertion-only A | fresh assertion and trace identities; verified scope/Actor/subject; exact three-action member; retained revision values; expiry | every physical R assertion field; null `write_operation_id`; R-owned database `created_at_ms`; absence of O/E/F and audit correlation | exactly one retained A; if first persisted in a consuming-writer owner's transaction, it precedes the owner-composed consumption/consumer graph and rolls back with that graph |
| U-assertion-only-existing | byte-exactly verify a pre-existing issued assertion instead of duplicating it | frozen assertion/action/Actor/Web/Agent/Session/subject/revision/trace/expiry identity | the original full A and raw representation, including null `write_operation_id` and original birth time | 0/1/more before semantic equality; zero DML; equality does not replace the separate locked-currentness recheck |
| U-locked-currentness | revalidate the frozen assertion immediately before one consumption attempt | assertion id plus exact frozen action, scope, Actor, Session, subject, root trace, and source/operation identity | original complete A; current auth session and Actor; exact current grant/conversation/membership revisions and Web binding; locked Session/scope/PSE state and every selected Session row version; exact source re-resolution; current database time/expiry; unconsumed evidence from the B2-defined consumption relation only through a future owner contribution | original A is 0/1/more; every current scalar is independently 0/1/more; no consumer write may precede full success |
| U-B2-handoff | carry the locked assertion verdict into the exact B2 consumer arm | frozen assertion identity and the one accepted TURN, RESUME Admin, TREE-NAVIGATION Admin, or steering-event source | only narrow owner-private evidence sufficient to preserve assertion/action/Actor/trace/Session equality and B2 one-use; never B2 rows, SQL, or raw connection | must be adjacent inside the consuming-writer owner's transaction; B2 contributes consumption-row/four-reverse verification, but no physical owner/role or R-facing same-snapshot port/carrier is selected |
| U-classifier-obligation | distinguish durable assertion-only outcomes after ordinary or unknown completion | frozen assertion and consumer-source identity | R-owned assertion birth, B2 consumption-row/four-reverse verification contribution, and the existing consumer owner's mutation/event evidence | valid unconsumed issued, valid expired-unused, exact complete consumed graph, clean absence where applicable, and every partial/mixed/swapped/duplicate graph remain distinguishable; current topology cannot realize a complete cross-owner verdict |
| U-reopen-split | verify retained assertion-only history without moving ownership | no request-selected key for the all-scope pass | R verifies every R-owned assertion birth/action/scope/revision/time/raw row; B2 contributes consumption-row and four-reverse verification; existing consumer owners verify mutation/event rows | each owner completely steps its own rows; B4 composition and a same-snapshot carrier remain unresolved |

`[M]` The future handoff must preserve the closed B2 consumer partition without selecting its interface:
TURN mutation consumes `SESSION_MESSAGE`; RESUME-event Admin mutation consumes `SESSION_RESUME`;
TREE-NAVIGATION Admin mutation consumes `SESSION_TREE_NAVIGATION`; and an accepted steering event consumes
`SESSION_MESSAGE`. Each assertion has one durable consumption at most. Every other action/consumer pairing is
invalid rather than an alias or fallback.

`[C]` Whether actor-fact A and assertion-only A use the same eventual fixed insertion statement/data method or
separate ones is a real decomposition choice. Their shared physical table and current annex wording do not
select that choice, and the coordinates above are not statement counts.

`[M]` Known full rollback leaves both the consumption and its complete owner-composed consumer graph absent. The same
byte-identical assertion may be resubmitted for only the same frozen operation/source and only after locked
currentness, authorization, expiry, scope, and unconsumed checks pass again. Unknown COMMIT requires
classification of the complete owner-composed consumer graph, clean absence under the exact prestate, or corruption;
consumption-row presence alone is never a completion oracle.

### 5.4 R-owned actor-fact route obligations

`[M]` The table below describes semantic rows, not statements. Common O/A/E means the route's immutable write
operation, actor assertion, and actor audit facts. F means the route's final retained fact. Purpose routes are
absent because their SQL remains purpose-owned. Session birth is shown only to make the R-to-B1 boundary
explicit.

| R route | Prepare/current read set | Locked commit read set and classification | R-local new-fact adjacency | Historical completion/replay evidence |
|---|---|---|---|---|
| create Agent | current request/subjects/service; organization create authorization | same current facts; four-way classification; target Agent absence only on the new-fact arm | after clean absence only: O, A, E, then Agent F last | exact O/A/E/Agent graph and immutable creation provenance |
| set organization grant | current request/subjects/service; organization grant-management authorization; optional target selector/revision | same current facts; exact expected target prestate; four-way classification | after clean absence only: O, A, E; selector birth or selector CAS; revision F last; CAS immediately proven exact-one | exact O/A/E/revision graph, including actor-authored versus seeded history distinction |
| set Agent grant | current request/subjects/service; organization Agent-grant-management authorization; active Agent; optional target selector/revision | same current facts; exact Agent and expected target prestate; four-way classification | after clean absence only: O, A, E; selector birth or selector CAS; revision F last; CAS immediately proven exact-one | exact O/A/E/revision graph scoped to the immutable Agent |
| create conversation | current request/subjects/service; organization conversation-management authorization | same current facts; four-way classification; conversation absence only on the new-fact arm | after clean absence only: O, A, E; conversation selector birth; revision F last | exact O/A/E/conversation-revision graph; no later selector substitution |
| set conversation status | current request/subjects/service; organization conversation-management authorization; exact current conversation revision | same current facts; expected revision/status; four-way classification | after clean absence only: O, A, E; selector CAS; immediate exact-one proof; successor revision F last | exact O/A/E/revision graph even after later status changes |
| set conversation-Agent membership | current request/subjects/service; Agent-admin interaction-policy authorization; active conversation and Agent; optional membership | same current facts; exact expected membership prestate; four-way classification | after clean absence only: O, A, E; selector birth or selector CAS; revision F last; CAS immediately proven exact-one | exact O/A/E/membership-revision graph |
| set interaction grant | current request/subjects/service; Agent-admin interaction-policy authorization; active conversation/membership; optional target grant | same current facts; exact expected grant prestate; four-way classification | after clean absence only: O, A, E; selector birth or selector CAS; revision F last; CAS immediately proven exact-one | exact O/A/E/interaction-revision graph |
| create Session | current request/subjects/service; active conversation/A; current Session-create B; active configured Agent and exact C identity | revalidated current facts and handle comparison before handoff | no R DML; B1 alone owns the complete Session-genesis transaction, classification, and binding-last F | R receives only the accepted B1 semantic result/observation; no B1 rows or SQL are re-created here |

`[M]` For a birth-capable selector route, clean absence plus an absent expected revision permits the birth arm;
an existing exact prestate permits only the accepted successor arm. Same desired state, not-found, stale
revision, denial, expiry after clean absence, and version exhaustion are zero-product-DML exits. If an outer
transaction is already active, it must be proven rolled back before the semantic result escapes.

`[M]` A new R fact samples commit creation time only after every zero-DML convergence/prestate exit has been
excluded, and reuses that database-owned sample across the route's O/A/E/F facts. Profile birth has its own
database-owned time. No ambient or purpose-owner time value satisfies either obligation.

`[C]` Whether selector mutation proof is returned by the mutation operation, obtained by a separate fixed
read, or supplied by another narrow provider-private adapter remains a coupled choice. The proof must preserve
one-method/one-fixed-statement and no-native-result constraints. A change-count expression embedded in the
same DML projection is not a viable current-DML proof under the native evidence.

#### 5.4.1 Current row-operation semantic coverage

`[M]` Conditional on the current tables, the following row-operation classes provide current physical-row
effect coverage. They are semantic classes, not proposed method or statement names, and they do not prove an
exhaustive method surface. The seeded organization arm uses the same selector/revision physical families
through its publisher-private capability but never the ordinary actor route.

`[A]` The current annex's nineteen DML-shaped diagnostic logical names are only a count of its present
physical naming draft. That number is not a semantic-operation total, statement lower bound, selected catalog,
or final count. In particular, one current assertion-table diagnostic name does not decide whether the two A
arms below share an eventual insertion statement/data method.

| Row-operation class | Logical bind set | Required semantic effect/evidence | Required adjacency |
|---|---|---|---|
| operation-root append | every physical O field fixed by the verified route/request/ids/scope/prestate, except the database-owned commit-time observation | exactly one new immutable route root; exact committed-time evidence becomes the sole O/A/E/F sample | first R product row after new-fact eligibility; before A/E/F; no dynamic arm |
| actor-fact assertion append | every physical A field fixed by O, current auth/authorization/prestate, trace, expiry and shared time, including non-null `write_operation_id` | exactly one immutable actor-fact A correlated to O and eligible only for its O/A/E/F closure arm | after O; before E/F |
| consumable assertion-only append | every physical A field fixed by current interaction authority, frozen Web/Agent/Session scope, exact consumable action, trace, expiry and its own database time, including null `write_operation_id` | exactly one immutable assertion-only A; no O, E, route F, or actor-fact audit correlation | outside the O/A/E/F spine; for a transaction-local birth, after the consuming-writer owner's locks/source re-resolution and locked authority, then before the owner-composed consumption/consumer graph; a retained pre-existing A is exact-verified instead of reinserted |
| actor-audit append | every physical E field fixed by O/A, exact route result, actor/service/scope/trace and shared time | exactly one immutable E correlated to O/A/F | after A; before selector/F |
| Agent fact append | complete Agent birth row, creator O/A/Actor/trace and shared time | exactly one immutable Agent birth row | final F for Agent creation |
| organization selector birth | complete organization/action/subject key and first revision | exactly one selector naming the future first revision | after O/A/E on actor route, or inside the distinct seed publisher; before its revision row |
| organization selector CAS | new revision, complete selector key, expected current revision | exact-one changed-row proof | after O/A/E; proof immediately adjacent; before revision F |
| organization revision append | complete selector key, successor revision/status and either actor O/A/E or the exclusive seed service arm, plus trace/time | exactly one immutable revision | actor route: F last; seed publisher: terminal revision after its selector; always selected by the already-existing selector |
| Agent-grant selector birth | complete organization/Agent/action/subject key and first revision | exactly one selector naming the future first revision | after O/A/E; before revision F |
| Agent-grant selector CAS | new revision, complete selector key, expected current revision | exact-one changed-row proof | after O/A/E; proof immediately adjacent; before revision F |
| Agent-grant revision append | complete selector key, successor revision/status, O/A/E/Actor/trace/shared time | exactly one immutable revision | F last; selected by the already-existing selector |
| conversation selector birth | complete Web scope/conversation key and first revision | exactly one selector naming the future first revision | after O/A/E; before revision F |
| conversation selector CAS | new revision, complete selector key, expected current revision | exact-one changed-row proof | after O/A/E; proof immediately adjacent; before revision F |
| conversation revision append | complete selector key, successor revision/status, O/A/E/Actor/trace/shared time | exactly one immutable revision | F last; selected by the already-existing selector |
| membership selector birth | complete Web scope/conversation/Agent key and first revision | exactly one selector naming the future first revision | after O/A/E; before revision F |
| membership selector CAS | new revision, complete selector key, expected current revision | exact-one changed-row proof | after O/A/E; proof immediately adjacent; before revision F |
| membership revision append | complete selector key, successor revision/status, O/A/E/Actor/trace/shared time | exactly one immutable revision | F last; selected by the already-existing selector |
| interaction selector birth | complete Web scope/conversation/Agent/action/subject key and first revision | exactly one selector naming the future first revision | after O/A/E; before revision F |
| interaction selector CAS | new revision, complete selector key, expected current revision | exact-one changed-row proof | after O/A/E; proof immediately adjacent; before revision F |
| interaction revision append | complete selector key, successor revision/status, O/A/E/Actor/trace/shared time | exactly one immutable revision | F last; selected by the already-existing selector |

`[M]` The displayed classes cover the current candidate's R-visible mutable physical row families: profile
birth and seed publication are isolated in section 5.1; ordinary actor-fact routes use the common O/A/E spine
plus one displayed F family; assertion-only birth uses A without O/E/F; the five selector families expose
birth/CAS/revision effects; Session writes stay with B1; asset and configuration writes stay with their
purpose owners. This coverage neither chooses physical statement sharing nor claims a final operation count.
No delete, replacement, repair, ordinary Agent update, Session update, or second configuration CAS is
authorized.

### 5.5 Current-handle classifier and historical replay

| Coordinate | Semantic operation | Logical bind identity | Required projection/evidence | Cardinality and boundary |
|---|---|---|---|---|
| C-position-inventory | enumerate every owner and reverse position for one handle-bound id in each accepted random-id domain | one canonical id at a time | owner domain and losslessly framed owner key; enough raw identity to preserve duplicates/mixed owners | complete ordered collection; position presence alone never proves a graph |
| C-current-root | obtain the expected immutable operation root bound by the verified handle/request | operation id plus expected scope/route/request identity | every operation field, canonical request bytes and digest, chronology, exact route arm, reverse ids | 0/1/more before joins or aggregation |
| C-current-A | obtain the exact actor-fact assertion of the expected operation | expected assertion/operation/Actor/scope identities | every assertion field, non-null `write_operation_id`, and authorization/prestate provenance | 0/1/more |
| C-consumable-A | obtain and classify one assertion-only A on its R-owned side | expected assertion/action/Actor/Web/Agent/Session/trace identities | every assertion field; null `write_operation_id`; exact three-action membership; retained revisions, expiry, birth time, and raw representation | 0/1/more; valid issued/unconsumed and expired-unused remain distinct from a complete owner-composed consumption graph |
| C-current-E | obtain the exact audit event of the expected operation | expected audit/assertion/operation identities | every audit field and result correlation | 0/1/more |
| C-current-F | obtain the exact route-final fact | route-specific immutable target identity and operation | every final-fact field, reverse keys, chronology, and route result fields | 0/1/more; current selector position is not historical authority |
| C-foreign-root | identify each foreign graph named by an occupied position | owner domain plus framed owner key | exact foreign root identity without disclosure to the public caller | every named graph is independently hydrated and validated |
| C-foreign-graph | prove one foreign graph internally complete | foreign root/key and owner-private contribution evidence if a future topology supplies it | complete O/A/E/F, valid assertion-only unconsumed graph or consumed graph composed from B2 verification plus consumer-owner evidence, valid retained profile-birth graph, valid seeded arm, or exact owner-private graph; all applicable reverse edges; chronology; no current contribution | exact graph or corruption; partial validity cannot be averaged across graphs; current R cannot realize all owner-private arms |
| C-historical-result | reconstruct the immutable result of an exact current completion | verified handle/request plus immutable graph identity | route-specific historical result fields from O/A/E/F; no current authorization or selector substituted into history | only after complete-current graph; public disclosure still requires its separate fresh gate |
| C-owner-contribution | future incorporation of purpose/B1/B2 position and graph evidence | exact bind depends on a separately selected owner-private port and snapshot carrier | only closed owner evidence sufficient for the fixed partition; never SQL, raw rows, or a database | semantic requirement only: no accepted R-facing B1 reopen oracle, B2 contribution port, or shared-snapshot carrier currently exists |

`[M]` The R-visible position inventory covers operation, assertion, audit, trace, Agent, conversation, asset
version, and Session id domains across R owner/reverse columns in the candidate. Purpose, B1, and B2
contributions remain semantic requirements behind their owners; they are not currently available to one R
snapshot. Those domain names are coverage coordinates, not one-statement-per-domain selection.

`[M]` If a later accepted topology supplies one complete fresh observation across every required owner,
classification order is exactly:

1. every position absent: clean absence;
2. every occupied position exclusively belongs to the exact current graph and that graph is complete:
   exact current completion;
3. zero current/partial/mixed position and every occupied position exclusively belongs to one or more
   independently complete foreign graphs: complete foreign collision; and
4. every other complete observation: stored corruption.

`[M]` No complete snapshot is not another database-state class. After an ambiguously dispatched commit it
leaves the durable outcome unknown. A complete current graph plus any foreign contribution, two mixed graphs
at one position, a strict subset, duplicate, wrong reverse, invalid seeded arm, cross-scope row, or impossible
chronology is corruption rather than collision.

`[M]` The classifier is existing-only, auth-free, non-disclosing, and fresh. Exact completion permits a
historical replay only after the applicable fresh disclosure gate. Clean absence reaches the work-expiry and
prestate branch; collision reveals no foreign identity; corruption reveals no row detail.

`[C]` The partition semantics are fixed, but a complete cross-owner classifier is not presently realizable by
R alone. Selecting a new B1/B2 contribution port or changing which owner holds the snapshot is a material
topology decision for Boss before catalog decomposition; it cannot be smuggled in as a statement split.

### 5.6 Five live disclosure surfaces

`[M]` Accepted public facade names below are quoted only to identify already-fixed product semantics. This
file creates no API or internal data declaration.

| Accepted facade | Logical binds | Current authority and product observation in one snapshot | Raw cardinality obligation |
|---|---|---|---|
| `listAdminAgentsPage` | genuine request provenance; page size; optional cursor key | current request/subjects; one active organization list authorization; active Agent page fields | product stream through one extra sentinel; BINARY Agent key; no total |
| `readAdminAgentBootstrap` | genuine request provenance; Agent; nullable conversation | current organization read authorization; exact Agent; nullable exact C; ordered current Agent grants; optional exact conversation, membership, and current subject interaction grants | root 0/1/more; C null or 0/1/more; each requested scalar 0/1/more; grant collections complete and ordered |
| `listSelectableAgentsPage` | genuine request provenance; conversation; page size; optional cursor key | current active conversation; for each disclosed configured active Agent, active membership and exact active select grant for current subjects; exact C identity | bounded page plus sentinel; per-row authority cannot be multiplied or hidden |
| `listSessionsPage` | genuine request provenance; conversation; Agent; page size; optional cursor key | current active conversation/A and exact active list grant; exact Web binding; immutable Session creation-C projection | bounded page plus sentinel in the sole candidate index order; no current-C rewrite |
| `openSession` | genuine request provenance; conversation; Agent; Session | current active conversation/A and exact active open grant; exact Session and exact retained Web binding | Session root and binding each 0/1/more before composition; only one exact bound Session succeeds |

`[M]` All five invocations accept provenance before cursor/selector interpretation that can reach database
work, sample current expiry from database authority, perform zero DML, mint no id/assertion/audit, disclose no
total count, and release no partial product if a later component or required cleanup fails.

`[M]` A list page is internally consistent only within that page. A later page is a fresh snapshot. The
cursor is minted only from the last returned row when the sentinel exists; caller-selected ordering, offset,
snapshot identifiers, and cross-page transaction retention are excluded.

`[M]` Bootstrap preserves the raw lattice before assembly. A wide join must prove repeated roots and child
multiplication; streams must prove they share a snapshot; a hybrid must prove both. The Agent's current C
identity is validated by its owner-private boundary and cannot widen to configuration content or copy purpose
SQL into R.

### 5.7 R-common slice of completed reopen

`[M]` The accepted aggregate order calls asset reopen, then configuration reopen, then R-common exactly once.
R-common has no request context, current authorization, caller time, selector, repair option, SQL input,
callback, or public row/count result. Its own obligation is limited to R-owned and R-visible rows in one fresh
query-only snapshot; it performs zero DML and returns only success as void or the accepted fatal failure path.
That order does not itself create a common database snapshot or import B1/B2 private evidence.

`[M]` Conditional on the current candidate, R-common must cover these R-local or R-visible semantic streams or
their graph-equivalent decomposition:

| Reopen family | Required R-side proof |
|---|---|
| profile | exact installation tuple, retained parents, verifier shape, creation service/trace/time, raw representation, cardinality |
| organization grants | every selector and every revision; exact selected pointer; dense history; status alternation; distinct valid seeded first arm; actor-authored arms and reverse edges |
| Agents and Agent grants | every Agent creation edge; every selector/revision history; exact current pointer/counter relations; configuration descendant correlation through owner-private evidence |
| conversations | every selector/revision history; dense chronology; creation/CAS O/A/E/F and reverse totality |
| memberships | every conversation-Agent selector/revision history; exact parents; dense chronology; O/A/E/F and reverse totality |
| interaction grants | every selector/revision history; exact subject/action scope; dense chronology; O/A/E/F and reverse totality |
| actor-fact graph | every R-owned O, actor-fact A with non-null `write_operation_id`, and E consumed by exactly one valid route graph; canonical request bytes/digest; action/fact/scope/result/chronology; every R route F and reverse edge |
| consumable assertion R side | every assertion-only A with null `write_operation_id`; exact three-action membership; auth/Actor/Web/Agent/Session scope; retained revisions; expiry, birth time, trace, and raw representation; no O/E/F substitution |
| random ids | every R owner and reverse position for every id domain, including trace as first-class; no orphan, duplicate, mixed owner, or unconsumed position |
| Sessions and bindings | only R-visible raw Session creation-C and Web-binding observations required by accepted R live/replay semantics; no claim of B1 exact completion or reopen closure |

`[M]` Historical validity is judged against retained birth-time facts. Reopen-time current auth-session,
Actor, grant status, or expiry cannot retroactively corrupt an exact historical graph. Current selectors are
verified as current pointers but never used to reconstruct a historical receipt.

`[M]` Every R-owned or R-visible row discovered by R-common must be accounted for exactly once in its applicable
R-side semantic graph. Strict subsets, extra rows, duplicates, swaps, R-side orphans, missing/wrong R reverse
edges, invalid seed arms, non-dense R histories, cross-scope correlations, and raw-representation defects must
remain detectable. A digest or aggregate total cannot replace the required raw observation.

`[M]` B1 exact Session-genesis classifier/reopen remains B1/B4 work. B2's assertion-consumption-row and four
reverse-closure verification remains its contribution to B4; existing consumer owners retain mutation/event
row verification. R-common can establish only its assertion-birth and Session/Web side; it cannot call either
absent oracle or truthfully claim cross-owner totality.

`[C]` Composing those owner-private passes into one material snapshot topology is an explicit prerequisite,
not an already accepted R carrier. A new contribution port or a change of snapshot owner is a material fork
that must be put separately to Boss before any fixed-statement catalog can be called cross-owner safe.

## 6. Transaction and adjacency obligation graph

`[M]` The following sequence is fixed semantically even though transaction-command statements, role methods,
native state carriers, and cleanup spellings remain unselected:

```text
prepare:
  provenance -> input canonicalization -> current auth/authz/prestate -> issue time
  -> entropy/ids -> handle issue -> zero DML

R commit before product DML:
  provenance -> request/handle equality -> enter outer write boundary
  -> locked current auth/authz/service/prestate -> required id classification
  -> if clean absent, work-expiry/prestate/content decision
  -> new-fact time -> O -> A -> E -> selector birth/CAS -> F last
  -> durable finish

consumable assertion-only issuance when it durably precedes a consumer:
  provenance -> canonical frozen interaction scope/action -> current auth/authz/A/B
  -> assertion birth time -> assertion-only A with null write_operation_id
  -> durable finish; no O/E/F or actor-fact audit arm

consuming-writer owner's transaction with a retained or transaction-local assertion birth:
  consuming-writer owner locks -> source re-resolution -> frozen assertion/source equality
  -> locked currentness/auth/expiry/scope/Web-binding/Session-version/unconsumed recheck
  -> persist or byte-exactly verify assertion-only A
  -> mutation arm: exact consumer mutation -> consumption -> deferred reverse closure at COMMIT
  -> steering arm: consumption -> exact steering event -> deferred forward closure at COMMIT

selector CAS edge:
  selector mutation -> exact-one proof, with no intervening database operation -> F last

ambiguous durable finish:
  no rollback guess -> terminally discard writer -> attempt close
  -> same synchronous stack opens fresh existing-only classifier -> four-way result

read invocation:
  fresh existing-only open -> one scoped snapshot -> completely step every required row
  -> semantic assembly/verification -> end/close -> only then outward success
```

`[M]` The R commit spine above applies to R-owned new-fact routes. Session creation stops at the accepted
validated handoff and B1 owns its corresponding transaction/classifier/binding-last spine; purpose routes use
their owner-private spines. Neither is expanded into R operations here.

`[M]` R owns assertion-only birth and exact verification, but ownership does not decide transaction placement.
A retained A may already exist, or it may first be persisted in the consuming-writer owner's transaction
after that owner's locks and source re-resolution; on known rollback that transaction-local birth rolls back
with the owner-composed graph. The B2 semantic package owns only the consumption table/row, four reverse-
closure obligations, and their verification contribution; mutation/event rows, locks, and transaction remain
with their existing consumer owners. The physical consumption owner/role is not selected. The current
architecture has no selected carrier that makes this R/B2 adjacency one material transaction/snapshot without
moving ownership.

`[M]` A semantic zero-DML result discovered after entering the write boundary requires a successful rollback
and closed native transaction before return. A pre-commit database/validation failure keeps its primary
identity; cleanup failure is subordinate evidence but suppresses success. A failed transaction is never
queried for classification.

`[M]` A recognized deferred-parent rejection while the native transaction remains open requires rollback to a
known-closed state before a fresh classifier. Any other failure after commit dispatch without trustworthy
return is ambiguous: no rollback is attempted on that connection.

`[M]` The ambiguous path is attempt-all. A writer-close failure cannot suppress the one fresh same-stack
classifier attempt or its required close; a classifier open/step failure keeps the durable outcome unknown;
and a required classifier-close failure suppresses outward success without rewriting a completely observed
database-state class. No step is retried.

`[M]` Required cleanup is attempt-all in the accepted order and never retries native close. Driver divergence
on a second close means idempotence, cached-failure behavior, and owner-slot accounting must be provided by
the later adapter, not inferred from the driver.

`[M]` A read-only statement between selector mutation and a later connection-local affected-row observation
can leave the numeric value unchanged, so numeric equality alone does not prove adjacency. Later source and
trace evidence must prove the exact predecessor relation.

`[C]` The later choice must still bind these semantics to fixed transaction/read-boundary operations, native
state observation, exact affected-row transport, commit ambiguity handoff, and cleanup carriers without
exposing a raw connection or generic transaction callback.

## 7. Non-exhaustive decomposition-strategy comparison

`[M]` The write adjacency obligations in section 6 apply regardless of read decomposition. Textual equality
never makes owner roles substitutable, and physical statement sharing remains a later choice even where two
semantic operations touch the same table.

`[C]` The real decomposition choice is an assignment vector over individual obligations, not one three-axis
tuple. Each live facade may independently use a joined, normalized, or root-plus-child shape. Profile,
current-graph, foreign-graph, historical replay, actor-fact, and assertion-only classifier obligations may
each receive different assignments. Each R-common relation/graph/reverse family may likewise receive its own
stream, inventory, or hydration assignment. Mixed per-facade and per-obligation vectors are first-class
choices, not an accidental fourth family.

`[C]` Provider policy, local-schema observation, transaction/change-proof transport, profile birth/seed
publication, actor-fact versus assertion-only insertion sharing, and cross-owner snapshot topology are further
coupled dimensions. None is chosen by the strategy archetypes below.

### 7.1 G archetypes — profile, classifier, and historical graph reads

| Member | Uniform-strategy comparator | Required safeguards | Distinguishing exclusion for this comparator |
|---|---|---|---|
| G1 graph-shaped fixed streams | apply a graph-rooted joined stream uniformly to the compared profile/current/foreign/history obligations | explicit repeated-root accounting; per-logical-node 0/1/more; independent reverse/orphan inventory | no per-root point hydration and no host merge of relation-family streams in that compared subset |
| G2 normalized relation streams | expose ordered profile, parent, position, O/A/E/F, assertion-only, and history streams separately for trusted host merge | one snapshot within each material owner; raw types before merge; duplicate-preserving merge; every observed row consumed once | no graph-wide denormalized stream and no data-dependent per-root calls in that compared subset |
| G3 roots plus fixed hydration | use complete position/root inventories followed by fixed key-bound hydrators for each compared graph and profile parent | explicit per-root cardinality; final reverse inventory; bounded fault/close behavior; one material snapshot where required | no whole-graph wide join and no all-relation merge as the primary proof in that compared subset |

`[M]` G1 cannot omit a reverse inventory merely because roots look complete. G2 cannot collapse rows into a map
before duplicate detection. G3 cannot let a healthy-looking root suppress an anomalous reverse row or leave
data-dependent work unbounded. These constraints also apply when only one obligation uses an archetype.

### 7.2 L archetypes — five live facades

| Member | Uniform-strategy comparator | Required safeguards | Distinguishing exclusion for this comparator |
|---|---|---|---|
| L1 facade-rooted joins | use fixed authorization/product graph streams for every compared facade after provenance/subject acquisition | raw root cardinality, row-multiplication proof, BINARY page order, one snapshot per invocation | no normalized component assembly or root-plus-child split for a facade assigned L1 |
| L2 ordered normalized streams | read auth, authorization, product roots/pages, and repeatable components as relation-normalized streams | one scoped snapshot; deterministic order; no partial disclosure; explicit zero/one/many mapping | no facade-wide graph stream, multi-relation scalar root, or per-root hydration for a facade assigned L2 |
| L3 scalar root plus child streams | use one scalar root that may join exact-to-one relations plus separate streams for repeatable/cardinality-sensitive children | root cardinality, child order, one snapshot, complete child accounting | no denormalized child join and no fully normalized relation-only assembly for a facade assigned L3 |

`[M]` L1, L2, and L3 must preserve identical accepted public semantics. A facade name is not evidence for one
internal statement, and a normalized sequence is not permission for caller-selected orchestration.

### 7.3 R archetypes — R-common reopen obligations

| Member | Uniform-strategy comparator | Required safeguards | Distinguishing exclusion for this comparator |
|---|---|---|---|
| R1 relation-family ordered streams | merge complete raw R-local relation/history/position streams in one trusted verifier | every assigned R-visible relation covered; one R snapshot; discovered/consumed exact accounting | no graph-root point hydration or anomaly-only shortcut for an obligation assigned R1 |
| R2 graph roots plus fixed hydration | drive fixed key-bound graph hydration from complete graph-root streams, then check a reverse inventory | root duplicates preserved; per-root 0/1/more; R-side orphan/reverse positions closed | no relation-family merge as primary verifier for an obligation assigned R2 |
| R3 canonical inventories plus selective hydration | establish identity/pointer/reverse positions with a complete inventory and hydrate omitted semantic bytes/chronology | inventory remains complete for its declared scope; hydration shares its material snapshot; anomaly never suppresses a row | no digest/count-only inventory, facade-wide graph join, or all-relation payload duplication for an obligation assigned R3 |

`[M]` Every chosen R-common assignment must detect the same accepted anomaly set for its declared R-visible
scope and preserve outward void/fatal behavior. It cannot claim B1/B2 exact reopen without the separate
material topology choice.

### 7.4 Uniform comparison subset and absence of a recommendation

`[A]` Applying one G archetype uniformly, one L archetype uniformly, and one R archetype uniformly yields the
diagnostic `3 x 3 x 3 = 27` comparison tuples. Those tuples are only a convenient uniform-policy subset. They
are not exhaustive decomposition families, not a selected catalog, and not evidence that hybrid assignment
vectors are invalid.

`[A]` No cost function has been defined or proved over fault edges, statement/method surface, host merge
authority, cardinality proof, snapshot carriers, performance, or source bytes. Therefore this preparation
names no minimum, smallest-safe, safest, or recommended tuple. `G2 + L2 + R1` has no privileged status here.

`[C]` A later Boss packet must expose the full per-obligation assignment vector together with the material
cross-owner topology and its evidence. Only then can candidates be compared; this file does not choose one.

## 8. What the later coupled choice must freeze

`[C]` A later explicit packet must choose together:

1. the material cross-owner same-snapshot topology, including whether any new purpose/B1/B2 contribution port
   or snapshot-owner change is proposed for separate Boss confirmation;
2. the full per-facade and per-obligation assignment vector, using section 7 only as a comparison vocabulary;
3. the profile birth/read owner and atomic first-birth protocol;
4. whether actor-fact A and assertion-only A share or split a fixed insertion operation, plus the exact fixed
   data-method surfaces and declaration order for writer, classifier, live, and reopen roles;
5. write/read transaction operations, native-state evidence, affected-row proof, cleanup, and ambiguous-commit
   handoff;
6. every logical bind order, projection alias/order, raw storage carrier, cardinality union, and error
   precedence;
7. complete-current, complete-foreign, corruption, no-complete-snapshot, seeded, and historical result
   carriers;
8. exact owner-preserving classifier/reopen composition without SQL or row ownership transfer; and
9. only then the literal statements, final catalog size, implementation location/order, independent
   extraction, hashes, and root records.

`[M]` A later selection must account for every displayed coordinate and relation family in sections 4-6 plus
any operation introduced by the chosen topology. No obligation may be discharged by prose, a public facade,
a driver result, a purpose payload, a trigger, or an existing diagnostic name.

`[A]` This preparation intentionally supplies none of the artifacts in item 9. Mechanical generation from
candidate columns could assist a later diagnostic, but generated text remains non-authoritative until one
complete source postimage is independently extracted, executed on both drivers, faulted, reviewed, and
explicitly confirmed.

## 9. Mechanical evidence and adversarial review

`[A]` Read-only extraction of the current annex reproduced the ordered seventeen table fences, one index
fence, and seventy-one trigger fences. Its structural cross-check reports the exact conditional totals in
section 4; the trigger manifest spans object ordinals through 89 with no omitted table family.

`[A]` A read-only surface/import scan of the current configured-role correction records that the R API imports
no B1 or B2 and lists dormant database paths only for R-local reopen/stored-fact verification plus the purpose
owners. The B2 oracle separately fixes its consumption table/row, four reverse-closure obligations, and
verification contribution while leaving physical owner/role unselected and existing consumer ownership
unchanged. Thus the missing B1 reopen oracle/B2 contribution port is a current-topology fact, not a proposed
interface conclusion.

`[A]` The annex count audit remains exactly
`auth=6 / classifier=8 / facts=6 / DML=19 / live=5 / SQL-shaped=44 / reopen=7 / total=51`. These are counts of
the current diagnostic names only. In particular, `19` is the present physical DML naming count; its single
generic assertion-insert name does not decide whether actor-fact A and assertion-only A eventually share an
insertion statement/data method. The added semantic obligation therefore authorizes neither `+1` nor any
other catalog arithmetic.

`[A]` This document's heterogeneous display audit is `P=10`, `A=9`, `U=7`, actor-fact routes `=8`, row-effect
classes `=20`, classifier coordinates `=10`, live facades `=5`, and R-common families `=10`. These overlapping
rows mix prerequisites, route matrices, semantic effects, reads, owner boundaries, and public-semantic
surfaces; they must not be summed into a statement count or treated as an exhaustive operation manifest.

`[A]` R-side coverage was checked in both directions:

- each accepted actor-fact R prepare/commit pair has current provenance, authorization, prestate, time,
  required classification, zero-DML, new-fact, replay, and error/cleanup obligations;
- assertion-only A separately has birth authority, own time and append, locked currentness, B2 handoff,
  classifier, known-rollback/unknown-COMMIT, and split-reopen obligations;
- each R-visible mutable physical row family is reached by a route, assertion-only birth, or profile
  transition without treating a semantic class as a statement count;
- every immutable R-owned relation has R-side classifier/replay and R-common observation obligations;
- every selector has current read, optional/exact prestate, birth/CAS where applicable, immediate exact-one
  proof for its update arm, revision-last history, and reopen coverage; and
- Session, purpose, and B2 edges terminate at explicit owner-private boundaries; their absent same-snapshot
  ports are recorded as a material choice rather than silently imported.

`[A]` The independent review of the prior `c37033f7...bb18` bytes was dispositioned as follows:

| Severity | Prior finding | Correction in this revision |
|---|---|---|
| P0 (0) | no authority-moving defect found | preserved; still research-only and decision-neutral |
| P1 (1 of 2) | consumable assertion-only A was missing behind an actor-fact-only inventory | split the two A arms and added birth, locked-currentness, B2 handoff, classifier, rollback/unknown-COMMIT, and reopen obligations |
| P1 (2 of 2) | cross-owner same-snapshot evidence and B1/B2 ports were assumed to exist | made material topology a prerequisite; limited R-common to R-owned/R-visible evidence; retained B1 exact reopen at B1/B4 and B2 consumption/reverse verification as a B4 contribution alongside consumer-owner evidence |
| P2 (1) | the 27 uniform tuples were promoted to an exhaustive family and an unproved minimum candidate | reduced them to a comparison subset, admitted per-facade/per-obligation hybrid vectors, and removed every recommendation |
| P3 (1) | two review conclusions used mechanical labels and completion wording overclaimed closure | changed both conclusions to `[A]` and narrowed stable-stop/coverage language |

`[A]` The subsequent independent review of `1f14c924...3628d` found one P2: those bytes incorrectly promoted
B2 from consumption/reverse semantic owner into owner of locks, the consuming transaction, and mutation/event
graph. This revision assigns locks, transaction, and consumer rows back to each existing consuming-writer
owner; limits B2 to its table/row, four reverse-closure obligations, and verification contribution; and leaves
the physical consumption owner/role unselected. Post-change narrow independent rereview remains pending.

`[A]` The most likely failure modes were attacked before delivery:

1. **Diagnostic inventory promoted to authority.** Control: no diagnostic logical-name total appears as a
   selected catalog; nineteen is identified only as the current physical diagnostic naming count, and
   document coordinates are expressly non-source and non-countable.
2. **Position presence mistaken for graph completeness.** Control: every classifier family separately requires
   root hydration, actor-fact O/A/E/F or an owner-composed assertion-only graph with B2 verification as
   applicable, chronology, and reverse totality; absent owner ports remain explicit.
3. **Current selector substituted for historical replay.** Control: current authorization/prestate and
   immutable handle-bound reconstruction are distinct operation groups and appear in distinct adjacency
   stages.
4. **Purpose/B1/B2 SQL or consumer ownership laundered into R/B2.** Control: the relation and route matrices
   stop at owner-private semantic requirements; B2 does not acquire consumer rows, locks, or transaction; no
   foreign statement, row, payload, connection, physical role, or currently nonexistent port is claimed.
5. **Uniform comparator mistaken for the decision space.** Control: the 27 tuples are expressly a subset;
   hybrid assignment vectors and topology dimensions remain genuine choices; no minimum or recommendation is
   stated.

`[A]` Self-review severity disposition is:

| Severity | Adversarial question | Open findings |
|---|---|---:|
| P0 | Did the file move authority, select held lifecycle/decomposition bytes, or authorize implementation? | 0 |
| P1 | Is a required candidate relation, route, classifier class, live surface, reopen family, or adjacency edge omitted or contradictory? | 0 |
| P2 | Is conditional/diagnostic evidence promoted, cardinality hidden, or ownership/snapshot qualification missing? | 0 |
| P3 | Is the label set, table shape, stable-stop language, or reproducible file hygiene defective? | 0 |

`[A]` The current-byte self-review verdict after those corrections is `P0:0 / P1:0 / P2:0 / P3:0`. It covers
only this research preparation's internal consistency and boundary discipline. It is not the requested
post-change independent rereview, SQL evidence, driver evidence, implementation evidence, or completion
credit.

## 10. Stable stop

`[A]` This revision addresses the identified preparation defects and records current R-side operation,
bind/projection/cardinality, and adjacency obligations. It intentionally leaves the material cross-owner
topology, full per-obligation assignment vector, and physical statement sharing unresolved; it is not a
complete or safe design claim.

`[A]` No SQL, new API, internal DTO, final statement count, implementation source/path/order, source hash,
provider spelling, or decomposition selection was made. No existing file was edited.

`[A]` STOPPED — awaiting explicit Boss direction first on the upstream lifecycle spelling and material
cross-owner topology, and only later on a full per-facade/per-obligation assignment vector. Do not implement
from this document.
