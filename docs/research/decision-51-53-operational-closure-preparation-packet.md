# Decisions #51-#53 operational closure preparation packet

**Status:** `[U] RESEARCH-ONLY, SUCCESSOR-CROSS-PINNED SECOND-REVIEW REMEDIATION — DO NOT IMPLEMENT.` This packet derives the
smallest coherent reader/writer/reopen package for the accepted local Configuration-C and Agent-asset
schema/codec slices. It accepts no DDL, API, SQL literal, error mapping, route, initializer, marker, product
claim, or global-manifest input. It changes no production source, living decision, buildable spec, or package
script.

The recommended branch is deliberately fresh-only. It contains no migration, compatibility reader/view,
legacy alias, dual digest, old Registry facade, repair path, or fallback. The exact successor schema/API/SQL
annex may be written only after Boss resolves the choices in section 10 and every load-bearing input is
re-hashed.

Snapshot: 2026-08-14, intentionally dirty shared worktree. The observed inputs are:

| Input | SHA-256 | Use in this packet |
|---|---|---|
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | `[V]` accepted Decisions #34 and #51-#54 |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | `[V]` current authority/retry contract |
| Decision #52 confirmation packet | `7dd1e1e42853cd681297a7db501a8ae1e8882b40855cf7be9bf657d3b1e71cda` | `[V]` accepted Configuration-v2 semantics |
| Decision #53 exact confirmation packet | `5eeb82323ca762c07777196483b6328dbdf760f4846e5dabd46f4e2aab48b58c` | `[V]` hash-pinned asset acceptance |
| Decision #53 exact schema draft | `36e8ff1b13adbdfe4453bd5b87f91c94840d5127a5ff31207319da7ba797449a` | `[V]` pinned local SQL source |
| Decision #53 exact Tool draft | `b9048204f55b7bbe323984db37d87c32a2ae9c316fa65deba20f62be3fd4995c` | `[V]` pinned Tool-v2 source |
| Decision #53 exact Skill draft | `881fb0aa964d25c1a7ffcd6ed8a2398f3527c4059414d7da3abad43816d6c327` | `[V]` pinned Skill-v2 source |
| User capability completion matrix | `b760e8c805796f2545bb08b9f8e58ded4f7bdb11f359e073b7d8c2f5dfc0c573` | `[U]` product-gap inventory |
| First Admin vertical preparation | `58c9a3de636ad366554bbee84a7e27e397a80636bb243f2b53276e7ecfe7dcda` | `[U]` predecessor A/F/E analysis |
| Global publication preparation | `56d41ebee5b309ea141a4ef54be9bc18b0dc2789ced23418a30cd6975546b1b3` | `[U]` global prerequisites |
| Successor Registry/Admin preparation | `e750e279e5807005adafb41b60a763cf943e777835184df90624d6c053c6ce76` | `[U]` independently reviewed semantic/topology dependency for B1-B9 and O/A/E/F; not implementation authority |
| Configuration-C schema implementation | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | `[V]` current ten-object local implementation |
| Configuration-v2 codec implementation | `d091a658ede0822d2685912572f3d042c424f9390cdca3c0f763942de187b017` | `[V]` current pure codec |
| Agent-asset schema implementation | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | `[V]` current fourteen-object local implementation |
| Agent-asset-v2 codec implementation | `5bc76abac187115ea553b97d24f149606a53c4e65a3f1672ccba3cbb8a56c924` | `[V]` current pure Tool/Skill codec |

A changed byte invalidates the dependent column order, query projection, bind order, trigger, test vector, and
review hash. The successor packet is an unaccepted dependency, not authority; this packet cross-checks it so
the two preparations do not recommend mutually exclusive physical graphs.

## 1. Product invariant and authority boundary

The problem is to make one retained, attributable, recoverable transition answer all of these questions
without trusting caller projections:

1. Which current authenticated Actor and exact current administrator grant admitted the write?
2. Which retained grant revision and identity-subject issuance evidence explain that match after the grant
   later changes?
3. Which canonical bytes, complete C, Agent scope, asset kind/version, executor, trace, and database time were
   committed?
4. Did configuration-parent birth atomically advance the exact Agent pointer/counters?
5. Does every CONFIG/ASSET actor-fact assertion close through exactly one retained operation, typed audit,
   and fact in the same commit, with assertion-only COMMIT structurally impossible?
6. After an unknown native `COMMIT`, can the verified signed handle distinguish exact commit, exact rollback,
   content convergence, corruption, and still-unknown state even after reconnect, without consulting a
   mutable current pointer or current authorization during classification?

The boundary is:

```text
untrusted call
-> accept composition-private current-request identity provenance
   + factory-owned authenticated service-context provenance
-> defensively copy and pure-v2-canonicalize plain input
-> issue/accept the action-specific private or signed prepared-write handle
-> fixed writer over an exact-complete operational role
-> private fixed raw-byte integrity/classification reader
-> separately authorized scoped disclosure
```

The codec token proves only canonical bytes. It is not SQL or authorization capability. The existence of a
`platform_service_principals` row proves only retained vocabulary; it does not authenticate the executing
service. No caller supplies a digest, asset/config version, reference projection, assertion/audit/trace id,
service-principal spelling, database time, or SQL.

## 2. Inherited invariants; no semantic reopening

### 2.1 Configuration C

Decision #51 fixes child-first `platform_agent_config_asset_refs`, parent-last
`platform_agent_config_versions`, exact
`C = (org_id, agent_id, config_version, configuration_digest, resolved_bundle_digest)`, dense kind-specific
ordinals, exact retained five-column asset references, and unique creator assertion. Decision #52 fixes
canonical schema-v1 JSON under the v2 configuration and resolved-bundle digest domains.

The operational package must therefore:

- allocate `config_version` from the locked ACTIVE Agent's exact `next_config_version`;
- resolve Tool and Skill ids in configuration declaration order from fully reconstructed v2 assets;
- derive every reference digest from the retained five-column asset parent, never caller input;
- recompute `canonicalResolvedAgentConfigurationV2` from canonical configuration bytes and real references;
- insert references before the exact-C parent; and
- let the parent statement itself perform the sole exact Agent current/next/row-version CAS through the
  successor cross-authority trigger.

### 2.2 Tool and Skill assets

Decision #53 fixes the three local tables, Tool/Skill-v2 canonical codecs, Agent-scoped content key
`(org_id, agent_id, asset_kind, asset_digest)`, global `asset_version_id` uniqueness, exact `ASSET_PUBLISH`
assertion action, and parent service attribution.

The operational package must therefore:

- return an existing version for identical complete canonical content with zero retained O/A/E/F product DML,
  no second publication audit, and no commit creation-time sample; B7 prepare may already have minted
  ephemeral handle ids/trace and issue/expiry time;
- treat equal digest plus unequal complete bytes as fatal collision/corruption;
- permit a fresh random kind-specific id only when the full content key is absent;
- insert one Tool JSON child or dense canonical Skill-file children before the parent;
- isolate O, assertion, audit, children, and parent for each candidate in one savepoint; and
- retain one `ASSET_PUBLISHED` typed audit only for a newly born parent.

An idempotent hit is not proven by digest/parent equality alone. The private hit reader validates the complete
existing O/assertion/audit/fact/children graph, service attribution, grant-revision evidence, raw bytes, and
reverse edges before returning it.

### 2.3 Exact resolved-bundle semantics

The v2 resolver preserves Decision #34 semantics with these precise corrections:

- Tool names are unique **within the one resolved Agent bundle**, across configured built-ins followed by
  manifest Tools; there is no cross-Agent or installation-global Tool-name registry;
- Skill names are unique within that resolved bundle;
- every Skill `allowed-tools` entry, in retained declaration order, names a Tool already present in that
  bundle and can never add one;
- resolved bytes equal exact canonical configuration UTF-8 bytes plus the exact retained parent `byte_size`
  of every referenced Tool/Skill, accumulated without floating-point conversion and capped at 67,108,864;
- resolved Skill-file count is the sum of each parsed Skill's exact file count and is capped at 4,096;
- each Skill contributes its own directory set consisting of root sentinel `.` plus its nonempty path
  prefixes; the **sum of those per-Skill cardinalities**, not a union across Skills and not a set omitting
  `.`, is capped at 8,192; and
- ownership, kind, id, digest, declaration ordinal, reference counts, and parsed canonical bytes are exact.

The recommended deterministic resolver rejection order for the later literal annex is: reference
cardinality/scope/kind/id/digest in declaration order; 64-MiB total; 4,096-file total; per-Skill-root-aware
8,192-directory total; Tool-name collision in built-in-then-manifest order; then Skill-name and `allowed-tools`
checks in Skill/metadata declaration order. Exact `(code, path, first offending index)` vectors must freeze
this order. Historical v1 resolvers are test evidence only and may not be imported.

## 3. Successor-aligned assertion, audit, fact, and pointer topology

### 3.1 Selected recommended topology

This revision selects the successor packet's B2/B8 branch for recommendation:

- one strongly typed `platform_actor_audit_events` root with random `audit_event_id`, UNIQUE
  `actor_assertion_id`, closed nullable-field matrices, and no JSON authority;
- exact typed `ASSET_PUBLISHED` and `CONFIG_PUBLISHED` arms;
- a disjoint assertion-action partition: CONFIG/ASSET and every other actor-fact action must close in the
  same transaction, while only Decision #45's three consumable actions may retain assertion-only
  `ISSUED`/`EXPIRED_UNUSED` state;
- one typed retained completed-operation declaration O for each newly born actor fact, with deferred exact
  O/A/E/F edges and reverse guards; zero-effect asset content hits create none of O/A/E/F;
- no per-action audit tables and no configuration-publication completion table `S`; and
- one cross-authority `platform_agent_config_versions_publish_agent_current` `AFTER INSERT` trigger that
  performs the exact one-row Agent CAS or aborts the parent statement.

The real row order is:

```text
new asset candidate:
  locked auth/grant + absent content key
  -> SAVEPOINT candidate
  -> completed-operation declaration O
  -> actor assertion A
  -> typed audit E (deferred exact edge to future asset F)
  -> Tool child or Skill children
  -> asset parent F last (birth guards require exact O/A/E)
  -> RELEASE candidate

configuration:
  locked auth/grant + resolved token
  -> completed-operation declaration O
  -> actor assertion A
  -> Tool refs then Skill refs
  -> CONFIG_PUBLISHED audit E (deferred exact edge to future C parent)
  -> exact-C parent F last
     -> AFTER INSERT trigger performs sole Agent CAS or aborts F
  -> COMMIT
```

The asset O/A/E/children/F graph is inside one candidate savepoint. Any constraint first rolls that whole
savepoint back. A random identity may be classified as `ID_COLLISION` only by the private global full-graph
queries; the durable handle's bound identities never change during commit, so a retry uses a freshly prepared
handle rather than silently substituting ids.

SQLite has no deferred trigger, so insertion order alone is not closure. The literal successor annex must
provide real deferred FK/reverse-guard topology proving:

```text
O <-> exactly one actor-fact A
A <-> exactly one typed E and exactly one action-specific F
E <-> deferred exact F edge
F birth -> exact O/A/E already present
```

The independently reviewed successor preparation at
`e750e279e5807005adafb41b60a763cf943e777835184df90624d6c053c6ce76` closes the frozen-fact reverse edge
without adding columns to #51/#53:

- CONFIG O has an action-specific UNIQUE full-C + creator-assertion identity and deferred O->F/O->A/O->E
  edges; global `platform_agent_config_versions_actor_audit_exact` uses F's existing full C plus
  `created_by_actor_assertion_id` to require exactly one input-byte-equal O/A/E graph;
- ASSET O has the exact #53 five-column asset identity + creator assertion and deferred O->F/O->A/O->E
  edges; global `platform_agent_asset_versions_actor_audit_exact` performs the analogous F->O/A/E check; and
- the operation row retains the complete canonical request BLOB; its digest is derived/indexing evidence,
  never a replacement for request bytes.

These mechanisms are now cross-pinned semantic/topology dependencies. They remain unaccepted research: the
cross-pin does not freeze literal DDL, SQL, API, crypto, or initializer bytes for implementation.

For `CONFIG_PUBLISH` and `ASSET_PUBLISH`, omission of O, E, or F makes COMMIT fail; A-only is not an allowed
database state, even as preauthorization or after expiry. Those actions can never close through
`platform_actor_assertion_consumptions`. Only `SESSION_MESSAGE`, `SESSION_RESUME`, and
`SESSION_TREE_NAVIGATION` use the Decision-#45 one-use consumption branch and derive `ISSUED`,
`EXPIRED_UNUSED`, or `CONSUMED` from retained rows. Freezing the common assertion table still depends on that
consumption table's exact physical key/reverse signature.

For configuration, parent F plus its exact audit is durable proof that the B8 trigger's CAS succeeded at
birth. Later valid configurations may advance the current pointer again. No completion `S`, mutable pending
audit, current-pointer equality forever, or revision of Decision #51's ten local objects is needed.

### 3.2 Retained authorization explanation

Every A must retain, as exact immutable parents or exact copied keys:

- Decision #54 auth-session/Actor/issuer/installation tuple and subject-snapshot issuance evidence;
- authorization plane, action, and complete organization/Agent scope;
- deterministic matched `subject_kind`, `subject_issuer`, and `subject_id` (ACTOR before GROUP before ROLE,
  then smallest BINARY issuer/id tuple);
- full grant-selector identity and its selected positive revision;
- the exact immutable grant-revision parent, including its actor-audit or initializer-service seed XOR; and
- expected mutable selector/Agent CAS snapshots, operation trace, expiry, and database birth time.

E has a unique exact edge to A and its birth guard byte-compares the relevant actor, action, scope, trace,
time, and typed fact projection. The audit reader joins the retained A and immutable grant revision so the
audit explanation includes the exact matched subject, grant identity/revision, and issuance evidence. These
facts may not be reconstructed from the current grant selector after it advances. Duplicating the same
columns into E is a literal B2 schema choice for the exact annex, not permission to omit their retained
parentage.

Historical revocation does not corrupt old issuance. Current authorization is revalidated separately for
each new write, scoped result disclosure, and accepted Admin configuration projection.

### 3.3 Authenticated executor and time are different authorities

Every operational factory accepts a non-serializable, factory-owned authenticated service-context capability
before service-id text, semantic selector validation, id/random/time, or SQL. The capability owns the
executor service-principal id and is constructed only by trusted composition after service authentication.
Under the transaction lock, a fixed raw query checks that id byte-equals the sole retained deployment-global
namespace seed; the parent has no ACTIVE/status semantics, and row existence alone cannot mint or substitute
the capability.

For assets, A/E/F must all agree on the Actor/trace/time fields they share, and E/F must both equal the
capability-owned service-principal id required by Decision #53. A forged capability, a genuine capability
with a different id, or a caller string matching a namespace row rejects before product DML.

Database time is separate: after current locked commit authorization and only for a new write, take one
sample from the fixed expression `CAST(unixepoch('subsec') * 1000 AS INTEGER)` and bind that exact signed-64 value to
every operation row that owns creation time. The expression and one-sample rule are implementation details.
The prepare phase takes its own database issue/expiry time; it is not creation attribution.
Whether the CONFIG_PUBLISHED audit carries executor attribution is a Boss choice; it is not coupled to the
database-time decision.

The request capability supplies no authority-bearing caller trace id. The platform operation trace is minted
once after provenance acceptance and before first product DML, bound into the signed prepared handle, and
then only equality-checked on replay/reopen. It is not both caller-provided/revalidated and newly minted.

## 4. Raw signed-64 INTEGER and platform-id contract

Every authority INTEGER is read losslessly as a signed 64-bit value at the driver boundary:

- `node:sqlite`: call `StatementSync.setReadBigInts(true)` on every fixed statement returning INTEGER;
- `better-sqlite3`: call `safeIntegers(true)` on every fixed statement returning INTEGER;
- internal TypeScript records use `bigint` for configuration/revision/row versions, times, SQL counts,
  sizes, ordinals, and `changes()` until a field has passed an explicit narrow bound;
- bind authority integers as `bigint`; never round-trip them through JavaScript `number`, unary `+`, JSON
  number, or an unchecked `Number(...)`;
- counts/ordinals/sizes may convert to `number` only after exact `0n..acceptedMaximum` validation; and
- public JSON that exposes or accepts a 64-bit version uses one canonical unsigned decimal string (no sign,
  leading zero, exponent, whitespace, or numeric alternate), converted directly to/from `bigint`.

The mandatory cross-driver sentinel is stored INTEGER `9007199254740993`: the Node default path throws
`ERR_OUT_OF_RANGE` while the Better default path rounds, so both defaults are negative controls. Both bigint
paths must return exactly `9007199254740993n`. A corrupted out-of-domain value must be rejected after a
lossless read, not normalized.

Configuration publication checks `next_config_version` and `row_version` before any O/A/E/reference/F DML.
Either value at signed-64 maximum `9223372036854775807n`, or any addition that cannot produce the exact
positive successor, returns `VERSION_EXHAUSTED` with zero product DML. It is not `INVALID_INPUT`, generic
conflict, floating-point overflow, or SQLite arithmetic coercion.

Decision #37's exact platform-id prefix/22-base64url grammar remains inherited. The later annex must pin the
shared CSPRNG generator and all prefixes for assertion/audit/trace and asset ids. An asset candidate uses the
accepted kind prefix and independent entropy; it is never derived from content. A prepared handle's O/A/E/F
identities are immutable. Any independently proven random occupation returns the one unified `ID_COLLISION`
code and requires a fresh handle; there is no separate exhausted code, silent id substitution, unbounded
loop, compatibility behavior, or caller-selected collision policy.

## 5. Fixed reader and query inventory

### 5.1 Raw representation rules

Every semantic TEXT/JSON projection includes both
`CAST(typeof(column) AS BLOB) AS column_storage_class_bytes` and
`CAST(column AS BLOB) AS column_value_bytes`. The reader first requires storage class ASCII `text`, then
copies, fatal-decodes, exact-re-encodes, and validates the accepted lexical/structural grammar. Every BLOB
projection likewise carries a raw `typeof` projection and requires `blob`; every INTEGER carries raw
`typeof` and requires `integer` before section 4's bigint/domain checks. This prevents `CAST` from hiding a
wrong original storage class. Frozen records expose owned byte copies/fresh getters, never driver-owned
buffers.

No query accepts a dynamic table/column, optional scope predicate, caller-built `IN`, order fragment, raw
database, generic executor, transaction callback, or historical facade. The literal annex must pin every
SELECT byte, projection order, bind order, query plan/index owner, zero-or-one/many cardinality, and error
precedence.

### 5.2 Private integrity, scoped results, and the sole accepted Admin projection

These are different capabilities and modules:

| Reader | Authority | Scope/result |
|---|---|---|
| private integrity/reopen | module-private exact-complete role; no browser/API export | may scan all organizations and return corruption detail internally |
| private unknown-COMMIT classifier | closure-private verified comparison record including complete canonical bytes plus exact-complete role; deliberately no current authorization | may compare only exact O/A/E/F/C and returns a non-disclosing outcome |
| scoped writer result | exact operation/handle plus the Boss-selected post-classification disclosure gate | returns only that operation's typed result, never a general asset/config selector |
| accepted Admin configuration projection | current request identity plus organization `ADMIN_AGENT_READ` | fixed `readAdminAgentBootstrap`/current-C projection only; zero DML and no cross-tenant oracle |

There is no public/admin asset reader or asset list in this package: no accepted read action authorizes one.
Adding it requires a separately Boss-confirmed action/grant/audit/API matrix. The configuration integrity
reader also remains private; only the already accepted `ADMIN_AGENT_READ` facade may project the fixed current
Agent bootstrap/configuration view. A global-id lookup, creator-assertion lookup, collision classifier, or
corruption detail must never be exported.

### 5.3 Asset fixed-query purposes

The exact query set must include:

1. private writer content key `(org, agent, kind, digest)`, projecting the full parent and then full
   O/A/E/F/children/service/
   retained-grant graph;
2. private exact `(org, agent, kind, asset_version_id)` for writer result/config resolution, with the same
   full verification;
3. **global** `asset_version_id` collision lookup with no caller scope predicate, projecting raw
   `org_id`, `agent_id`, id, kind, digest, counts/sizes, Actor/assertion/service/trace/time and then all
   candidate-kind children plus O/A/E/revision parents under the returned scope;
4. Tool child by returned exact parent key;
5. Skill children by returned exact parent key ordered by raw bigint ordinal; and
6. **global** operation, assertion, and audit ids/by-assertion queries projecting their complete
   action/scope/fact/matched-grant fields plus O's raw canonical-request BLOB/digest, so absent is
   distinguishable from occupied-under-other-scope.

After a candidate savepoint rollback, fixed global queries inspect all four attempted random identities: O,
asset id, A, and E. An occupied O/asset/E must lead to its complete valid graph. An occupied A must be either
a complete actor-fact graph or a valid Decision-#45 consumable action state; CONFIG/ASSET A-only is always
impossible. A full-valid foreign occupation returns unified `ID_COLLISION` and the bound handle is not
mutated. A child/audit fragment, impossible A row, or contradictory graph is `CORRUPT_STORED_STATE`. If all
random ids are absent, the full content-key query alone may classify exact semantic convergence or digest
collision; otherwise the constraint is unclassified. No UNIQUE spelling is evidence by itself.

### 5.4 Configuration fixed-query purposes

The exact query set must include:

1. ACTIVE Agent prestate by exact authorized `(org, agent)` with raw bigint current/next/row versions;
2. exact C parent by `(org, agent, config_version)` plus ordered kind-specific refs;
3. **global unique creator assertion** lookup, projecting the parent and its full raw C/scope/attribution;
4. global operation/assertion/audit-by-assertion queries with complete typed/grant evidence and O's raw
   canonical-request BLOB/digest;
5. Tool and Skill refs ordered by raw bigint ordinal and each target through the private one-asset integrity
   reader; and
6. current-C lookup only behind the accepted organization `ADMIN_AGENT_READ` bootstrap projection.

Writer success, exact replay, and post-COMMIT recovery use the minted creator assertion and exact C (or final
asset id/assertion) in purposes 2-4. They never use purpose 6. A later configuration can legitimately become
current before a prior writer's response is reconstructed.

## 6. Trusted writer protocols

### 6.1 Common preparation and admission

The successor B7 prepare/commit split executes this precedence:

1. the named prepare entry first accepts private current-request identity and authenticated service-context
   provenance; invalid provenance is `UNAUTHENTICATED` with zero selector parsing, entropy, time, SQL, or DML;
2. it defensively copies and pure-v2-canonicalizes the action-specific input, performs fixed current
   authorization/prestate reads, takes the separate database issue/expiry time, pre-mints O/target/A/E/trace
   ids, and returns a signed action/scope/input/id-bound handle with zero DML. Its MAC directly
   length-frames the complete canonical input bytes; the retained digest is an index/correlation field, never
   a substitute for byte equality;
3. the named commit entry again accepts request/service provenance **before** parsing the handle, defensively
   re-canonicalizes the body, then verifies the MAC over those complete bytes plus route, request identity,
   action, exact scope, ids, issue time, and expiry; digest equality alone never admits the request;
4. it enters through an exact-complete existing-only writer role with FKs on, WAL verified, synchronous FULL,
   extensions disabled, and no raw alias, then under `BEGIN IMMEDIATE` revalidates current Decision #54
   identity, deterministic administrator grant/revision, ACTIVE Agent, service namespace seed, and expected
   prestate;
5. handle MAC/body/route/request/scope/id mismatch is `INVALID_INPUT` before SQL and never an operation-id
   lookup oracle. After that gate, fixed global queries resolve every current-handle random id against every
   owner/reverse-binding position and apply four mutually exclusive, exhaustive sets in order: (1) **clean
   absent**, where every id and the exact current graph are absent; (2) **exact current completion**, where
   retained O bytes/claims and every bound id are exact and O/A/E/F is complete/reverse-total, yielding
   zero-DML replay after current authorization; (3) **complete foreign collision**, where set 2 did not match,
   at least one id collides, and every colliding id belongs to a complete internally valid foreign graph,
   yielding `ID_COLLISION` and a new handle without disclosure regardless of foreign bytes or claims; or (4)
   **corrupt stored state**, every remaining partial, mixed, swapped, impossible, or differently correlated
   presence, yielding `CORRUPT_STORED_STATE`; and
6. only set 1 plus a current handle and still-current original preconditions may start work. The commit takes one
   new database creation-time sample shared by A/E/F and every O field that semantically owns commit time;
   prepare issue/expiry time is a different authority value and is never reused as fact creation time.

Internal unknown-COMMIT classification is deliberately not step 5; section 8 runs that non-disclosing
classifier without current authorization, then applies a separate disclosure/retry gate. No product/UI
success exists before known outcome and the selected disclosure rule.

### 6.2 Content-idempotent Tool/Skill publication

```text
signed handle binding canonical Tool/Skill input + O/asset/A/E/trace ids
-> provenance/handle equality + locked current ASSET_PUBLISH authorization
-> full content-key integrity read
   exact complete bytes/graph -> semantic existing result, zero new O/A/E/F DML or creation time
   same digest/different bytes -> CONTENT_DIGEST_COLLISION
   absent -> continue
-> sample one commit creation time
-> SAVEPOINT fixed_candidate
-> INSERT completed-operation declaration O
-> INSERT actor-fact A with exact retained auth/grant evidence and deferred closure
-> INSERT typed ASSET_PUBLISHED E with deferred exact F edge
-> INSERT one Tool child or canonical dense Skill children
-> INSERT asset parent F last with exact service-context id and O/A/E reverse guard
-> RELEASE fixed_candidate
   on constraint: ROLLBACK TO + RELEASE first, then fixed global O/asset/A/E/content classification
     full-valid foreign random identity -> ID_COLLISION; handle remains unchanged
     exact content convergence -> semantic existing result under the asset receipt choice
     impossible subset -> CORRUPT_STORED_STATE
     anything else -> exact typed failure/propagated driver error
-> COMMIT
-> exact scoped result read by O + minted assertion + asset identity; never a general/public asset lookup
```

A failure after O/A/E/child/F rolls back the whole candidate. CONFIG/ASSET assertion-only cannot survive the
savepoint or COMMIT. Because the signed handle binds every identity, collision recovery never mints a
replacement inside commit; the caller needs a new prepare handle. An exact content hit creates no causal O,
which is why asset semantic convergence versus causal receipt is a Boss choice in section 10.

### 6.3 Configuration resolution/publication

```text
signed handle binding canonical configuration input + expected Agent prestate + O/A/E/trace ids
-> provenance/handle equality + locked current CONFIG_PUBLISH authorization
-> read exact Agent prestate as bigint
-> fail VERSION_EXHAUSTED before product DML if next/row version cannot advance exactly
-> resolve Tool ids then Skill ids in declaration order through private full asset verifier
-> apply section 2.3 exact cross-asset/error-vector rules
-> canonicalResolvedAgentConfigurationV2(real retained references)
-> freeze exact C and Agent pre/post CAS values
-> sample one commit creation time
-> SAVEPOINT fixed_config_attempt
-> INSERT completed-operation declaration O
-> INSERT actor-fact A with retained auth/grant evidence and deferred closure
-> INSERT Tool refs, then Skill refs, ascending ordinal
-> INSERT CONFIG_PUBLISHED E with exact C; A retains the expected transition snapshot
-> INSERT exact-C F last
   -> B8 AFTER INSERT trigger performs sole exact Agent CAS or aborts F
-> RELEASE fixed_config_attempt
   on constraint: ROLLBACK TO + RELEASE first, then fixed global O/A/E/C classification
     any complete-valid foreign collision among current-handle random ids -> ID_COLLISION; new handle
     any remaining partial/mixed/impossible current-handle-id presence -> CORRUPT_STORED_STATE
     only when every current-handle random id is clean-absent, inspect config_version:
       same version owned by another fully valid operation, whether the same C bytes with different O/A/E
         or a different C -> REVISION_CONFLICT; local attempt lost
       occupied by any partial/mixed/impossible operation graph -> CORRUPT_STORED_STATE
       anything else -> exact typed failure/propagated driver error
-> COMMIT
-> exact scoped result read by O + minted A + exact C; never the current-C reader
```

Each rolled-back attempt leaves no O/A/E/ref/F row. Only after every current-handle random id is proven clean-
absent may a fully valid foreign operation at the expected version prove that the local attempt lost the CAS,
whether its C bytes equal the local C but its O/A/E identity differs or its C itself differs. It is then
`REVISION_CONFLICT`, never corruption, id retry, or the local operation's result; a foreign random-id
collision or corrupt presence takes precedence. The trigger's CAS predicate includes exact org/Agent,
ACTIVE status, prior current pointer, exact
`next_config_version`, expected row version, and values whose one-step increments were prechecked as signed-64
bigints. Its trigger program aborts if the internal UPDATE affects anything other than exactly one Agent row.
The application performs no second Agent UPDATE and inserts no completion S.

A cross-asset name/allowed-tool conflict or aggregate bound found after SQL reads but before product DML is
`RESOLUTION_REJECTED`, not caller `INVALID_INPUT`. A changed Agent/grant selector or B8 CAS loss is
`REVISION_CONFLICT`. Whether a new intent with byte-identical configuration creates a new version or is a
content no-op is a Boss choice; exact replay of the same signed handle/O is always zero-DML when its
full retained graph is input-equal.

### 6.4 Phase-separated semantic errors

The relevant successor writer-error subset is:

```text
INVALID_INPUT  UNAUTHENTICATED  FORBIDDEN  NOT_FOUND  INACTIVE_PARENT
REVISION_CONFLICT  ID_COLLISION  IDEMPOTENCY_EXPIRED
CORRUPT_STORED_STATE  COMMIT_OUTCOME_UNKNOWN  UNAVAILABLE
```

This slice recommends these closed specializations for the literal annex:

```text
CONTENT_DIGEST_COLLISION
RESOLUTION_REJECTED
VERSION_EXHAUSTED
```

All independently proven random platform-id occupations use the successor base `ID_COLLISION`; there is no
second exhausted spelling.

`INVALID_INPUT` is reserved for pure request/handle rejection before SQL, including invalid MAC or
body/route/request/scope/id binding. `RESOLUTION_REJECTED` covers a semantically valid canonical request that
conflicts with retained assets or aggregate bundle limits after fixed SQL reads and before product DML.
`VERSION_EXHAUSTED` has the exact zero-DML meaning in section 4. Stored impossible bytes/graphs are
`CORRUPT_STORED_STATE`, never denial or invalid caller input.

Known SQLite contention/I/O may become `UNAVAILABLE`. Raw programming, assertion, driver, and unclassified
SQLite errors are not coerced. `SQLITE_CONSTRAINT` is not automatically an id or revision collision.
`RESPONSE_LOST` belongs to the transport layer and is intentionally absent from the SQL operational family.
The literal annex must freeze error precedence and whether internal specializations map to coarser public
statuses; no compatibility aliases are allowed.

## 7. Complete reopen and module ownership

The dependency graph is intentionally acyclic:

```text
raw typeof/value verifier
  -> #54 identity + service-namespace verifier
  -> grant selector/revision/issuance verifier
       -> common O/A/E action-partition verifier

raw asset content verifier + common O/A/E verifier
  -> verify one asset publication -> assert all asset publications
       -> configuration reference/resolver verifier + common O/A/E verifier
            -> assert all configuration publications
                 -> global reverse-totality reopen in fixed order
```

The asset reopen owns only asset parent/children, its O/A/E, retained authorization/grant evidence, Actor,
Agent-at-birth, service principal, trace, time, content key, and reverse edges. It **does not scan
configuration references** and does not import the configuration module.

Configuration reopen owns its outgoing refs and proves each five-column edge by calling the lower-level
private one-asset verifier (or by consuming the already completed asset scan in the final global orchestrator).
It reconstructs canonical configuration/resolved bytes, exact counts/digests, section 2.3 semantics, O/A/E/F,
and the dense historical publication sequence. This removes the former asset<->configuration ownership cycle.

The successor assertion/audit owner performs the global action-closure scan after action-specific facts are
verified. For these two actions it proves:

```text
one asset O <-> one ASSET_PUBLISH A <-> one ASSET_PUBLISHED E <-> one asset F
one config O <-> one CONFIG_PUBLISH A <-> one CONFIG_PUBLISHED E <-> one exact-C F
```

It also proves that every A's exact matched grant revision and auth-session subject issuance parent exists,
every E uses that A, every asset E/F service id is the required authenticated executor identity, and every
fact reverses to one E. Configuration service attribution follows the Boss-selected audit arm and never
pretends frozen #51 F contains a service field. CONFIG/ASSET A-only is corruption and must already have failed
COMMIT. Only the three Decision-#45 actions may derive assertion-only `ISSUED`/`EXPIRED_UNUSED`; the final
actor-fact-audit versus consumable-action XOR remains globally owned.

The reverse scan uses section 3.1's candidate: O's action-specific UNIQUE/deferred full-C or exact
five-column+creator key in the forward direction, then the named external #51/#53 trigger in the fact-birth
direction. It also raw-byte-compares O's retained canonical request BLOB. This becomes authoritative here
only after the successor's final reviewed hash is cross-pinned; no transient mechanism is silently accepted.

Configuration pointer history is validated from the dense ordered union of all accepted Agent
pointer/row-version-changing actions. `CONFIG_PUBLISHED` contributes its B8-guaranteed transition, but final
global reopen cannot claim current-row totality until rollback/update/archive actions are frozen or
structurally absent.

Every reopen query is fixed, all-scope, raw-type/raw-byte/bigint, zero-DML, and available only after
existing-only exact-complete opening. Missing/extra/swapped O/A/E/F, wrong scope/action/service/time/grant revision, malformed
UTF-8, noncanonical JSON, invalid i64/domain, orphan child/ref, and later-valid pointer transitions all have
independent negative vectors.

## 8. Durable handle, auth-free outcome classification, and separate disclosure

The signed B7 handle retains authenticated, tamper-evident claims for canonical-input digest, exact
identity/action/scope, expected prestate, O/target/A/E/trace ids, issue/expiry, and action-specific result
identity. Its MAC also directly length-frames the complete canonical input bytes supplied to prepare/commit;
the digest alone proves nothing. A committed O retains the complete canonical request BLOB plus its derived
digest and typed correlation; the fact reader byte-compares O request bytes with stored canonical fact bytes.
The opaque handle can survive a process or browser reconnect without
becoming a grant; its MAC key remains factory-private.

Before COMMIT dispatch, trusted code freezes a closure-private comparison record containing those complete
canonical bytes and verified handle claims. A reconnect can reproduce that record only from the same signed
handle plus defensively recanonicalized byte-identical body. The classifier never accepts a handle digest by
itself; if the complete comparison record cannot be produced, no exact outcome is claimed.

After native `COMMIT` is dispatched without a trustworthy result, the **internal outcome classifier always
runs without current Actor/grant authorization**:

1. never reuse the connection;
2. verify the frozen handle claims cryptographically, but do not authorize disclosure;
3. open a fresh existing-only exact-complete role;
4. query globally by O/A/E and exact asset/C identities, never by mutable current C; and
5. first apply the same ordered, exhaustive random-id partition: clean absent; exact current completion;
   complete internally valid foreign collision regardless of foreign bytes/claims; every remaining partial,
   mixed, or impossible presence as corruption; and
6. only from the clean-absent set inspect the action-specific config-version or asset-content selector as
   clean absent, complete-valid foreign terminal, or corrupt stored graph, then return a non-disclosing
   internal outcome.

| Fresh full observation | Internal outcome | Meaning before disclosure |
|---|---|---|
| Exact current-handle O/A/E/F graph with byte/claim equality; configuration F has B8-guaranteed birth transition and every later C is a valid dense O/A/E/F successor | `EXACT_COMMITTED` | local operation committed even if a later C is current; zero DML |
| Set 2 did not match; at least one current-handle random id collides and every colliding id belongs to a complete internally valid foreign graph, regardless of foreign bytes/claims | `ROLLED_BACK_ID_COLLISION` | local operation did not commit; maps to unified `ID_COLLISION` and requires a new handle |
| Any current-handle-id presence not covered by exact completion or complete foreign collision: CONFIG/ASSET A-only, a strict O/A/E/F subset, mixed/swapped rows, impossible id state, or wrong stored correlation | `CORRUPT_STORED_STATE` | collision and corruption take precedence over action-specific selector outcomes; fail closed |
| Every current-handle random id is clean-absent, but the expected config version belongs to another fully valid operation: either the same C bytes under different O/A/E or a different C | `ROLLED_BACK_REVISION_LOST` | local operation rolled back and lost; maps to `REVISION_CONFLICT`, never corruption or same-handle retry |
| Every current-handle random id is clean-absent, while the asset content key belongs to another complete byte-identical publication graph | `CONTENT_CONVERGED_NO_CAUSAL_PROOF` | semantic content exists, but this handle did not prove it created that parent |
| Every current-handle random id is clean-absent, but the action-specific config-version or asset-content selector is occupied by a partial, mixed, or impossible graph | `CORRUPT_STORED_STATE` | selector corruption cannot be laundered as revision loss, convergence, rollback, or a driver error |
| Every current-handle random id and action-specific selector is clean-absent | `EXACT_ROLLED_BACK` | local operation did not commit; zero DML |
| Fresh exact-complete open/classification cannot finish | `COMMIT_OUTCOME_UNKNOWN` | freeze; expose no success and do not retry |

Only after classification does a separate gate run:

- disclosure/replay reaccepts request provenance and revalidates current identity and exact grant before
  returning any scoped O result or Admin projection;
- retry after `EXACT_ROLLED_BACK` separately requires a still-current unexpired handle, current authorization,
  and unchanged preconditions;
- `ROLLED_BACK_REVISION_LOST` returns authenticated `REVISION_CONFLICT` and never adopts the foreign C;
- `ROLLED_BACK_ID_COLLISION` requires a new prepare handle;
- asset content convergence returns a semantic existing result only if Boss selects that receipt contract,
  and never says “this request created/published it”; and
- corruption/unknown outcomes disclose no cross-tenant row detail.

An exact committed configuration may no longer be current; O/A/E/exact C remains the result source. There is
no general current-C or asset reader in outcome recovery. Expired-handle replay/absence behavior belongs to
successor B7's exact protocol: an exact committed O may disclose its scoped result only after current
authorization, while exact absence returns `IDEMPOTENCY_EXPIRED` and cannot start work.

## 9. Independent-review remediation ledger

All ten prior P1 design findings are closed in this preparation as follows:

| Finding | Closure in this revision | Required RED evidence |
|---|---|---|
| 1. false A<->E topology/savepoint | common audit root plus real actor-fact O/A/E/F deferred closure; asset whole graph shares one savepoint; CONFIG/ASSET A-only cannot commit | omit/fail/collision after each statement and raw assertion-only COMMIT |
| 2. result read through mutable current pointer | asset result uses scoped O/id/A; config result uses O/unique A/exact C globally | advance config again before first result read |
| 3. cross-driver 64-bit drift | all INTEGER reads use bigint mode; canonical decimal public boundary; exact overflow rules | `9007199254740993` divergent defaults and exact bigint positives |
| 4. namespace row mistaken for service auth | factory-owned authenticated service-context capability is mandatory and first; E/F equality enforced | valid row without capability and mismatched genuine capability |
| 5. scoped collision query hides global occupation | global O/asset/assertion/audit queries project raw full scope and complete graph | collision under another org/Agent and wrong-scope O/assertion occupation |
| 6. integrity reader exposed as public read | all asset/config integrity readers private; only accepted `ADMIN_AGENT_READ` config projection and scoped writer result | import/source-owner and cross-tenant oracle negatives |
| 7. in-memory retry presented as durable | successor B7 signed handle + committed O survives process/browser reconnect | unknown COMMIT before/after process kill and handle expiry |
| 8. post-SQL semantic failure mislabeled input | `RESOLUTION_REJECTED` and exact `VERSION_EXHAUSTED`; phase-separated family | retained cross-asset conflict/limit and signed-64 maximum before DML |
| 9. asset/config reopen ownership cycle | assets own no incoming config refs; config/global owns outgoing ref validation | static import DAG plus one-sided corruption injection |
| 10. current grant mistaken for historical evidence | A retains matched subject, selector/revision and issuance parents; O/E/fact guards and reopen join them | advance/revoke grant, swap valid revisions/subjects/issuers |

The former P3 defects are also corrected: Tool-name uniqueness is bundle-local; trace mint/equality semantics
are no longer contradictory; an asset content hit verifies full O/A/E/F/children authority; resolver accounting
includes each Skill's root sentinel and per-Skill directory cardinality, exact 64-MiB bigint accumulation, and
deterministic rejection vectors. `RESPONSE_LOST` is transport-only, table/module/query names are proposed
mechanics, and this packet claims no literal SQL acceptance.

Second-review closures are explicit:

| Finding | Closure |
|---|---|
| actor-fact A-only ambiguity | CONFIG/ASSET use mandatory O/A/E/F deferred closure; only the three Decision-#45 actions admit `ISSUED`/`EXPIRED_UNUSED` |
| authorization coupled to outcome classification | internal unknown-COMMIT classifier has no current-auth dependency and discloses nothing; authorization runs afterward |
| foreign configuration winner mislabeled | a fully valid foreign operation at the expected version, with either the same C bytes and different O/A/E or a different C, is local rollback + `REVISION_CONFLICT`/lost |
| unaccepted asset read API | removed; asset/config integrity is private, accepted Admin read exposes only its fixed config projection, writer result is O-scoped |
| CAST hides storage-class corruption | every fixed projection includes raw `typeof` plus raw value before decode/bigint validation |
| incomplete reopen DAG | identity/service + grant revision/issuance + common O/A/E verifiers now precede asset/config action graphs |
| duplicate collision errors | one `ID_COLLISION` code; no exhausted spelling or silent id replacement |
| provenance-order contradiction | both the boundary diagram and prepare/commit protocol accept provenance before input/handle parsing |
| retry/receipt choice conflation | configuration durable B7 correlation and asset causal/semantic receipt are separate Boss choices |
| transient successor hash | independently reviewed successor semantic/topology bytes are cross-pinned at `e750e279e5807005adafb41b60a763cf943e777835184df90624d6c053c6ce76`; literal implementation authority remains open |

## 10. Boss choices versus fixed implementation consequences

### 10.1 Unavoidable Boss choices

These choices materially alter retained authority or public behavior:

1. **Audit-carrier topology (successor B2).** Accepted invariant, not a choice: every
   actor-fact A, typed E, and F close with same-transaction reverse totality, while only Decision #45's three
   consumable actions admit assertion-only state; CONFIG/ASSET A-only COMMIT is forbidden. The topology
   choice is one common strongly typed audit root versus per-action typed audit carriers; recommend the
   common root. Generic JSON/status rows remain rejected. Whether to add B7's retained O belongs solely to
   durable-retry choice 8. Once Boss selects those topologies, their dependency-safe insert order is an annex
   mechanic, not another product choice.
2. **Configuration pointer closure (successor B8 / former S question).** Recommended: no S and no revision of
   Decision #51 local objects; use the cross-authority parent `AFTER INSERT` exact CAS trigger.
3. **ASSET_PUBLISH grant issuance.** Recommended: exact Agent-admin grant only, not seeded by Decision #52;
   expose no product route until an explicit current grant/revision writer exists.
4. **`ASSET_PUBLISHED` typed arm.** Accepted invariant, not a choice: an exact #53 content hit creates no
   second asset version and no O/A/E/F or audit. Remaining choice: recommend one `ASSET_PUBLISHED` typed arm
   for either Tool or Skill on new parent birth; separate kind-specific arms change the retained vocabulary.
5. **Same-content configuration intent.** Recommended: same prepared operation is replay; a distinct
   intentional publish creates a new immutable version even for equal canonical bytes.
6. **Public configuration CAS precondition.** Recommended: require expected Agent row version as canonical
   decimal string; the server freezes the remaining prestate under lock.
7. **Configuration executor attribution.** Recommended: capability-owned service principal on the
   `CONFIG_PUBLISHED` audit only; do not change frozen #51 F. Alternative changes the audit arm matrix.
8. **Configuration durable retry and retained O (successor B7).** This is unaccepted, not an inherited
   invariant. Recommended: select the installation-bound signed handle plus retained typed O before exposing
   any public configuration writer; exact O/A/E/C replay survives reconnect, while a foreign winner is
   `REVISION_CONFLICT`. Declining B7 keeps the public configuration writer absent rather than inventing an
   in-memory compatibility retry.
9. **Asset causal versus semantic receipt.** Recommended: a newly born asset requires O/A/E/F and can produce
   a causal scoped receipt; an exact content hit/convergence creates zero retained O/A/E and may return only
   “byte-identical content exists,” never “this request published it.” If the product requires causal proof,
   convergence is not a successful receipt.
10. **Post-classification disclosure.** Recommended: the auth-free internal classifier returns no payload;
    every receipt/result, including a minimal one, requires fresh current authorization. Allowing an original
    assertion to disclose after revocation is the alternative and changes replay leakage semantics.

The successor packet's remaining B1/B3-B6/B9 choices are inherited prerequisites where their tables/facades
intersect this slice; this packet neither reopens nor silently resolves them.

### 10.2 Not Boss choices

Once section 10.1 is selected, these are exact-annex/test mechanics rather than product-design votes:

- unified global random-id collision classification and the one `ID_COLLISION` code;
- fixed database-time expressions and the distinct prepare issue/expiry versus commit creation samples;
- raw-type/raw-BLOB/bigint reads and checked conversions;
- exact-O/A/exact-C post-COMMIT result lookup;
- fixed table/module/query/trigger spellings and bind/projection order;
- factory-private facades and the raw database/generic SQL ban; and
- no compatibility/migration/repair branch.

They still require literal hash-pinning and adversarial tests; “implementation detail” does not mean
implementer discretion after the annex is frozen.

## 11. RED-first dependency and landing order

```text
0. Boss resolves section 10 and the intersecting successor B1-B9 branch.
1. Freeze successor O/assertion/common-audit/grant-revision/Agent/service-principal parents, request-handle
   crypto/API, authenticated service-context factory, and #45 closure key.
2. Freeze actor-fact O/A/E/F deferred/reverse closure, ASSET_PUBLISHED arm, asset/config external birth
   guards, and B8 Agent CAS trigger; no S.
3. RED/GREEN the two-driver raw-type + raw-BLOB + raw-bigint common grant/O/A/E and asset verifiers.
4. RED/GREEN private asset all-scope reopen, accepted Admin config projection isolation, and source ownership.
5. RED/GREEN content-idempotent Tool/Skill writer, whole-graph savepoint, signed handle/O, global collision
   classifier, and auth-free unknown-COMMIT classifier plus separate disclosure.
6. RED/GREEN the v2 resolver with exact root/count/64-MiB/name/allowed-tools rejection vectors.
7. RED/GREEN raw-type/raw-bigint configuration/C/ref integrity and accepted Admin projection.
8. RED/GREEN O/A/refs/E/F configuration writer with B8 trigger and exact-O/A/C result/recovery.
9. RED/GREEN acyclic common-verifier -> asset -> config -> global reopen and actor-fact reverse totality.
10. Run combined two-driver, fault, race, process-kill, source-owner, typecheck, current-byte, Fable, and
    independent P0-P3 review gates.
11. Revalidate the cross-pinned successor hash before review and again before any exact annex; only after
    Boss acceptance and literal freezing may globally complete fragments enter the final initializer/manifest
    and later HTTP/UI.
```

### 11.1 Mandatory reader/integer gates

- malformed UTF-8, BOM, NUL, noncanonical JSON, uppercase digest, wrong storage class, detached/shared/
  resizable/proxied views, and driver string-decoding bypass for every semantic column; every case asserts
  both raw `typeof` and raw value projections rather than accepting CAST normalization;
- raw bigint on every INTEGER projection; default-driver divergence at `9007199254740993`; signed-64 min/max,
  domain-negative, and checked narrow conversion vectors;
- missing/extra/reordered/duplicate Tool/Skill children and configuration refs;
- every parent/O/A/E/grant/service/time scalar mutation and valid-row swap;
- source graph proves no asset read/list export, private integrity cannot escape, and only accepted
  `ADMIN_AGENT_READ` config projection/scoped O result can disclose; and
- global collision queries that distinguish absent, valid occupied any-scope, wrong-scope assertion occupied,
  and corrupt partial graph.

### 11.2 Mandatory writer/fault/race gates

- identity and service provenance failures before input parsing, entropy, time, SQL, or DML;
- handle MAC goldens prove direct length-framed canonical-byte binding; a stubbed same-digest/different-byte
  pair, reordered framing, truncation, and body/handle swap all fail before SQL/DML;
- current denial, grant revision/subject/issuer swap, revoke while waiting for lock, inactive Agent, stale
  public CAS, and version exhaustion with zero product DML;
- asset exact hit validates the complete old graph and creates no retained O/assertion/audit/fact or commit
  creation time, while acknowledging prepare's ephemeral ids/issue time;
- faults after O, A, E, each child/ref, F/trigger, COMMIT dispatch, COMMIT return, and delivery;
- raw actor-fact A-only/O+A/O+A+E COMMIT failures, paired with positive Decision-#45 consumable
  `ISSUED`/`EXPIRED_UNUSED` controls and rejection of CONFIG/ASSET consumption;
- O/asset/A/E cross-scope collisions, unrelated constraint spelling, whole-savepoint rollback residue,
  immutable handle ids, and unified `ID_COLLISION`;
- ordered classifier positives for clean absence, exact current completion, complete-valid foreign collision
  despite different bytes/claims, and remainder corruption; config revision loss is reachable only when all
  current-handle random ids are clean-absent, with collision, random-id corruption, and action-selector
  corruption precedence controls;
- same-content/different-content asset races and same-Agent/config CAS races, including a foreign winner
  with the same C bytes but different O/A/E and one with a different C;
- OR IGNORE/REPLACE/UPSERT/direct UPDATE/DELETE attacks with recursive triggers on/off; and
- snapshots proving every known rollback restores all bytes/counters.

### 11.3 Mandatory recovery/reopen gates

- every strict O/A/E/F subset, swapped valid nodes, wrong action/scope/C/service/time/grant revision and raw
  CONFIG/ASSET assertion-only COMMIT failure;
- exact C1 committed result after valid dense C2/C3 successors have become current, plus gap/swapped/foreign
  successor corruption controls;
- auth poison/expiry/revocation changes no internal outcome classification or SQL trace, but independently
  denies subsequent disclosure/retry;
- exact absent, content converged without causal proof, valid foreign config winner under clean-absent random
  ids, overriding foreign-id collision/corruption controls, opener unavailable, live-process retry, and
  process-kill/reconnect with retained signed correlation;
- each Skill root sentinel and per-Skill directory double-count vectors, exact 67,108,864/67,108,865 bytes,
  4,096/4,097 files, 8,192/8,193 directories, and deterministic first-error vectors;
- asset scan never observes config refs; config/global alone catches a corrupted outgoing reference; and
- byte digest before/after every successful/rejected reopen proves zero DML.

## 12. Adversarial P0-P3 disposition

### P0 — external prerequisites before exact-byte implementation

1. Boss has not accepted section 10 or the intersecting successor B1-B9 branch.
2. The successor research topology and frozen-fact-to-O reverse mechanism are independently reviewed and
   cross-pinned above, but its request-profile/O/assertion/common-audit/grant-revision/Agent/service-principal
   literal DDL, authenticated service-context factory/API, exact ASSET arm, B8 trigger, and fixed queries are
   not accepted or frozen implementation authority.
3. ASSET_PUBLISH grant issuance and product authorization do not exist.
4. Decision #45's assertion-consumption physical key/XOR and the complete Agent pointer/row-version action
   union remain open.
5. The final exact-complete opener/manifest, real identity/service authentication composition, durable B7
   HTTP retry, routes, and UI remain absent.

### P1 — authority/recovery defects in this preparation

0 known after the ten closures in section 9. Independent re-review is still mandatory; a new P1 prevents the
packet from advancing to a hash-pinned confirmation annex.

### P2 — exact-annex work

1. Freeze literal column/check/FK/trigger/query/bind/projection/API/error/status bytes and their hashes.
2. Freeze the full deterministic resolver `(code,path,index)` vectors and public decimal-version grammar.
3. If Boss selects successor B7, freeze its separate request-root crypto, signed handle, typed O, expiry,
   auth-free classification, and post-classification disclosure bytes; otherwise keep public writes absent.
4. Freeze all source-owner/replacement exclusions and the aggregate test/Fable review commands.

### P3 — later product polish only

1. Asset/configuration management screens, progress/empty states, and audit display.
2. Pagination/cursor UX and richer non-authoritative display metadata.
3. Bulk orchestration over separately atomic action writes, without claiming cross-write atomicity.

The adversarial pass attacked: actor-fact assertion-only COMMIT, false deferred-trigger closure,
authorization-coupled outcome reads, mutable-current results, valid foreign-C winners, 53-bit rounding,
service-row impersonation, cross-scope collision hiding, unaccepted asset reads, CAST storage coercion,
process-restart intent loss, duplicate collision codes, post-SQL error laundering, reopen import cycles,
historical grant erasure, bundle-global wording, trace dual ownership, incomplete idempotent reads, and
root/directory/size accounting. Each now has a stated owner and a negative test; the successor semantic/
topology cross-hash is closed, while every literal implementation annex remains intentionally open.

**Verdict:** `SECOND-REVIEW SEMANTIC REMEDIATIONS APPLIED / SUCCESSOR e750e27 CROSS-PINNED / READY FOR
INDEPENDENT RE-REVIEW / NOT IMPLEMENTATION-AUTHORIZED / NOT GLOBAL-PUBLICATION-READY`.
