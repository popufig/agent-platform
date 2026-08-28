# Decisions #51-#53 operational exact SQL/API/reopen/TDD annex draft

**Status:** `[U] RESEARCH-ONLY CONDITIONAL EXACT DRAFT — PARTIALLY BYTE-CLOSED / HOLD ON FOUR CONDITIONAL
CLOSURES: R/B7 PHYSICAL INTERFACE, CROSS-GUARD OWNER PATH, THREE CROSS-GUARD BODIES, AND DEPLOYABLE-ROOT/
IMPORTER INVENTORY / DO NOT IMPLEMENT.` Boss accepted the umbrella semantic packet at
SHA-256 `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5`; the acceptance receipt is
`82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21`. That acceptance authorizes this
research draft and independent review only. It does not accept this file's literal bytes, authorize RED or
production/test edits, select a cross-guard module path, create a manifest, expose a route/UI, or earn
initializer, reopen, product, Stage 04, O12, Fable, or global-publication credit.

This annex freezes, in one reviewable place, every operational byte that follows uniquely from the accepted
#51/#52/#53 local tables and codecs plus umbrella U2/U6-U9/U11. It deliberately does **not** invent the
not-yet-frozen successor R/O/A/E/grant/request-handle physical interface. Statements that touch only accepted
#51/#53 objects are literal candidates below. Statements or trigger programs that require the successor
physical postimage are closed semantic/interface obligations marked `HOLD`; replacing a HOLD with guessed
columns, SQL, module paths, or adapters is forbidden.

Notation is exact: `[V]` means inherited/recomputed current-byte evidence, `[A]` means the smallest new
literal candidate presented for the next exact-hash Boss accept/reject (not inherited and not yet accepted),
and `HOLD` means no safe literal candidate exists yet. All new module/API names, statement names, result/issue
TypeScript spellings, projection order, bind order, and protocol literals in sections 2.2-14 are `[A]` unless the text
explicitly identifies an accepted #51/#52/#53 byte.

The branch is fresh-only. It contains no migration, historical Registry reader/writer, v1 digest, alias,
compatibility overload, repair path, dual error spelling, fallback, or caller-selected SQL.

## 1. Exact snapshot pins and invalidation

Snapshot: 2026-08-14, intentionally dirty shared worktree.

| Input | SHA-256 | Authority in this draft |
|---|---|---|
| umbrella semantic packet | `108a14ae1b5a86f459f281291bcc93b8c61e0cf3312e47a2f451333e08a118a5` | accepted U2/U6-U9/U11 branch and drafting boundary |
| umbrella acceptance receipt | `82f7a6cffdabd4073541f76d46cbb44421023a42aa79107c6bd78ef56daf8c21` | research-only acceptance evidence, not living decision authority |
| operational semantic packet | `d9aaded98ee709bd6fc085856541b4186c6e22507e42b4a871c41a511b7d329e` | detailed reader/writer/reopen semantics |
| successor semantic packet | `e750e279e5807005adafb41b60a763cf943e777835184df90624d6c053c6ce76` | conditional R/O/A/E/grant/B7/B8 topology |
| successor Registry/Admin exact-annex draft | `5151d8424c58849d4a02e61e4a19e1ecc8eff60f4a0b5b570d799fdd5249db01` | stable research-only R physical/API/TDD alignment candidate; it pins the shared draft below and its external closure blockers remain |
| shared-interface/source-owner exact draft | `2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa` | stable 15-group/71-slot research alignment candidate; its realized digest, cross-guard path, and root entries remain HOLD |
| `docs/decisions.md` | `3b9b20968237a7d122f567b36897c7a65cc4db0d4346039042c8669cfa288079` | accepted #51-#53 mechanism and local-byte pins |
| `docs/specs/route-turn-authority.md` | `133a5d2d4f90f013a3f91de5e713fedd0b3e9b1d897801ebf203ef333c41fc66` | live exact-C/asset boundary |
| #52 confirmation packet | `7dd1e1e42853cd681297a7db501a8ae1e8882b40855cf7be9bf657d3b1e71cda` | accepted configuration-v2 source |
| #53 exact confirmation packet | `5eeb82323ca762c07777196483b6328dbdf760f4846e5dabd46f4e2aab48b58c` | accepted schema/Tool/Skill source |
| #53 schema draft | `36e8ff1b13adbdfe4453bd5b87f91c94840d5127a5ff31207319da7ba797449a` | normative fourteen-object local SQL |
| #53 Tool draft | `b9048204f55b7bbe323984db37d87c32a2ae9c316fa65deba20f62be3fd4995c` | normative Tool-v2 bytes/API |
| #53 Skill draft | `881fb0aa964d25c1a7ffcd6ed8a2398f3527c4059414d7da3abad43816d6c327` | normative Skill-v2 bytes/API |
| configuration-C implementation | `43cb86f47b9d4733a54b1c92c9911669823386ee6431265cbc5feb49628f49cc` | accepted ten-object current production bytes |
| configuration-v2 implementation | `d091a658ede0822d2685912572f3d042c424f9390cdca3c0f763942de187b017` | accepted pure-codec current production bytes |
| Agent-asset schema implementation | `85c638cf5e83f543bb1147cc74e8537538e4dc944f1c1419fc691bb6ee12d444` | accepted fourteen-object current production bytes |
| Agent-asset-v2 implementation | `5bc76abac187115ea553b97d24f149606a53c4e65a3f1672ccba3cbb8a56c924` | accepted pure-codec current production bytes |

Any changed load-bearing byte invalidates the dependent projection, bind order, query plan, imported
capability, guard, test vector, and this annex postimage. Drift requires a semantic diff, new pins, independent
review, and a new Boss confirmation. A compatibility branch is not a response to drift.

## 2. Closed scope, conditional imports, and HOLD ledger

### 2.1 Owned operational roles

The eventual operational package owns exactly these purpose roles:

```text
asset prepare/commit + scoped result
asset fixed local-row readers and complete private verifier
configuration prepare/commit + scoped exact-C result
configuration fixed local-row readers and complete private verifier
configuration-v2 resolver
asset/config auth-free unknown-COMMIT classifiers
asset -> configuration -> aggregate reopen contributions
```

It resolves/creates no database path and exports no raw handle, generic SQL executor, transaction callback,
arbitrary selector, asset list/read facade, or corruption oracle. The final exact opener alone injects a
closure-private configured connection/fresh-role closure. The common R package retains sole ownership of
identity, authorization, grant revisions, O/A/E,
B7 handle crypto/verification, and common actor-fact closure. The sole R/Operations cross-guard annex owns the
three named external triggers; B4 may only catalog them.

### 2.2 Exact operation modules, factory cutline, and capability surface

The `[A]` operation-owner paths are exactly:

```text
skeleton/runtime/src/platform/registry-agent-assets-v12-operations.ts
skeleton/runtime/src/platform/registry-agent-configuration-v12-operations.ts
```

The asset module alone owns its SQL, state machine, complete local verifier, unknown-COMMIT classifier, and
three disjoint factory-private capabilities. The configuration module alone owns its SQL, resolver, complete
configuration verifier/classifier, and two disjoint capabilities. Neither module re-exports a shared R type.
The shared owner is the sole type owner for `RegistryPreparedWriteResultV12`,
`RegistryAssetPublishResultV12`, `RegistryConfigurationPublishResultV12`,
`RegistryAssetCommitOutcomeV12`, and `RegistryConfigurationCommitOutcomeV12`; this annex only uses type-only
imports and contains no structural alias of them.

The exact asset-owned TypeScript surface is:

```ts
export type RegistryPublishToolManifestInputV12 = Readonly<{
  readonly agentId: string;
  readonly toolManifest: RegistryToolManifestV2;
}>;

export type RegistryPublishSkillVersionInputV12 = Readonly<{
  readonly agentId: string;
  readonly files: readonly RegistrySkillFileV2Input[];
}>;

export interface RegistryAgentAssetWriterV12 {
  preparePublishToolManifestV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishToolManifestInputV12,
  ): RegistryPreparedWriteResultV12;
  commitPublishToolManifestV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishToolManifestInputV12,
    operationHandle: string,
  ): RegistryAssetPublishResultV12;
  preparePublishSkillVersionV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishSkillVersionInputV12,
  ): RegistryPreparedWriteResultV12;
  commitPublishSkillVersionV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishSkillVersionInputV12,
    operationHandle: string,
  ): RegistryAssetPublishResultV12;
}

export interface RegistryAgentAssetResolverPortV12 {
  resolveToolManifestReference(
    orgId: string,
    agentId: string,
    assetVersionId: string,
  ): CanonicalToolManifestV2;
  resolveSkillVersionReference(
    orgId: string,
    agentId: string,
    assetVersionId: string,
  ): CanonicalSkillVersionV2;
}

export interface RegistryAgentAssetReopenPortV12 {
  assertAllAssetPublicationsExact(): void;
}

export interface RegistryAgentAssetOperationsV12 {
  readonly writer: RegistryAgentAssetWriterV12;
  readonly resolver: RegistryAgentAssetResolverPortV12;
  readonly reopen: RegistryAgentAssetReopenPortV12;
}

export interface RegistryAgentAssetOperationsFactoryInputV12 {
  readonly configuredWriterConnection: unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshReopenConnection: () => unknown;
  readonly requestContextAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceContextAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly writeHandleIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrityPort: RegistryActorFactIntegrityPortV12;
  readonly storedActorFactIntegrityPort: RegistryStoredActorFactIntegrityPortV12;
}

export function createRegistryAgentAssetOperationsV12(
  input: RegistryAgentAssetOperationsFactoryInputV12,
): RegistryAgentAssetOperationsV12;
```

The exact configuration-owned surface is:

```ts
export type RegistryPublishAgentConfigurationInputV12 = Readonly<{
  readonly agentId: string;
  readonly expectedAgentRowVersion: string;
  readonly configuration: AgentConfigurationV1;
}>;

export interface RegistryAgentConfigurationWriterV12 {
  preparePublishAgentConfigurationV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishAgentConfigurationInputV12,
  ): RegistryPreparedWriteResultV12;
  commitPublishAgentConfigurationV2(
    requestContext: RegistryAuthenticatedRequestContextV12,
    serviceContext: RegistryAuthenticatedServiceContextV12,
    input: RegistryPublishAgentConfigurationInputV12,
    operationHandle: string,
  ): RegistryConfigurationPublishResultV12;
}

export interface RegistryAgentConfigurationReopenPortV12 {
  assertAllConfigurationPublicationsExact(): void;
}

export interface RegistryAgentConfigurationOperationsV12 {
  readonly writer: RegistryAgentConfigurationWriterV12;
  readonly reopen: RegistryAgentConfigurationReopenPortV12;
}

export interface RegistryAgentConfigurationOperationsFactoryInputV12 {
  readonly configuredWriterConnection: unknown;
  readonly openFreshClassifierConnection: () => unknown;
  readonly openFreshReopenConnection: () => unknown;
  readonly requestContextAcceptor: RegistryAuthenticatedRequestAcceptorV12;
  readonly serviceContextAcceptor: RegistryAuthenticatedServiceAcceptorV12;
  readonly writeHandleIssuer: RegistryWriteHandleIssuerV12;
  readonly writeHandleAcceptor: RegistryVerifiedWriteHandleAcceptorV12;
  readonly actorFactIntegrityPort: RegistryActorFactIntegrityPortV12;
  readonly storedActorFactIntegrityPort: RegistryStoredActorFactIntegrityPortV12;
  readonly assetResolverPort: RegistryAgentAssetResolverPortV12;
}

export function createRegistryAgentConfigurationOperationsV12(
  input: RegistryAgentConfigurationOperationsFactoryInputV12,
): RegistryAgentConfigurationOperationsV12;
```

The factory input is an exact-composition ingress, not a capability returned to Web/Admin callers. The final
opener alone supplies already-configured writer connections and the two fresh existing-only connection
closures; these `unknown` values are accepted only as the exact Node/Better driver instances, copied into
module-private closures, and never returned. Selecting the concrete opener remains outside this annex. Each
returned writer/resolver/reopen object is a frozen null-prototype, factory-private `WeakSet` capability;
copied, proxied, structurally reconstructed, cross-factory, or detached-method use rejects before input,
time, SQL, or DML. Web/Admin composition receives only `writer`; configuration composition receives only the
asset `resolver`; B4 receives the two purpose `reopen` ports plus only the dedicated shared
`RegistryStoredActorFactAggregateReopenPortV12`. B4 never receives `RegistryStoredActorFactIntegrityPortV12`,
either single-row stored-fact record, or either single-row assertion method. No consumer receives the
encompassing operations record, factory input, connection closure, raw row, arbitrary selector, or generic
reader.

The method order and argument order above are normative. Provenance acceptors run before any read of `input`
or `operationHandle`; every commit accepts the complete plain input before the handle argument, recanonicalizes
it, and never accepts a precomputed digest/token substitute. Methods are synchronous because both selected
authority drivers and every accepted local codec are synchronous; no callback, transaction closure, optional
argument, overload, generic action string, or compatibility spelling exists.

The source-owner/export matrix is closed:

| Owner path | Exact exports | Sole allowed downstream capability use |
|---|---|---|
| `registry-agent-assets-v12-operations.ts` | `RegistryPublishToolManifestInputV12`, `RegistryPublishSkillVersionInputV12`, `RegistryAgentAssetWriterV12`, `RegistryAgentAssetResolverPortV12`, `RegistryAgentAssetReopenPortV12`, `RegistryAgentAssetOperationsV12`, `RegistryAgentAssetOperationsFactoryInputV12`, `createRegistryAgentAssetOperationsV12`, in that order | exact composition calls the factory; Web/Admin receives `writer`; configuration receives `resolver`; B4 receives `reopen` |
| `registry-agent-configuration-v12-operations.ts` | `RegistryPublishAgentConfigurationInputV12`, `RegistryAgentConfigurationWriterV12`, `RegistryAgentConfigurationReopenPortV12`, `RegistryAgentConfigurationOperationsV12`, `RegistryAgentConfigurationOperationsFactoryInputV12`, `createRegistryAgentConfigurationOperationsV12`, in that order | exact composition calls the factory; Web/Admin receives `writer`; B4 receives `reopen` |
| shared `registry-admin-policy-v12.ts` | shared contexts/acceptors, B7 issuer/acceptor, current-handle comparison, full stored-fact integrity, aggregate-only reopen, prepare/result/outcome/error types | operational modules use type/capability imports only and never re-export them; B4 may receive only the aggregate-only reopen capability |

No omitted generic asset input is authorized. No index/barrel module may re-export an operational capability,
and no second source may reproduce a listed interface structurally.

### 2.3 Conditional imported interface

The reviewed shared-interface **draft** is conditionally pinned, but is not Boss-confirmed implementation
authority and intentionally publishes no realized framed digest while physical owners are absent:

```text
CONDITIONAL_IMPORT_DRAFT_SHA256 = 2243b2667e568c6e7e4c2c6c128356ab8ae34e3c40729b9bdeb722c0401be1fa
REALIZED_FINAL_V12_SHARED_INTERFACE_DIGEST_V1 = HOLD
```

That conditional draft recommends owner modules
`skeleton/runtime/src/platform/registry-admin-policy-v12-schema.ts` and
`skeleton/runtime/src/platform/registry-admin-policy-v12.ts`; record owners `R_ASSERTION_PARTITION` and
`B2_ASSERTION_CONSUMPTION`; their common link id `R_ASSERTION_B2_CONSUMPTION_V1`; digest constant
`FINAL_V12_SHARED_INTERFACE_DIGEST_V1`; and conditional type
names `RegistryActorFactActionV12`, `RegistryConsumableAssertionActionV12`,
`RegistryActorFactKindV12`, `RegistryActorFactIntegrityPortV12`,
`RegistryStoredActorFactIntegrityPortV12`, `RegistryStoredAssetPublicationFactV12`,
`RegistryStoredConfigurationPublicationFactV12`, `RegistryStoredActorFactAggregateReopenPortV12`,
`RegistryVerifiedWriteHandleComparisonV12`,
`RegistryVerifiedWriteHandleAcceptorV12`, `RegistryWriteHandleIssueRequestV12`,
`RegistryWriteHandleIssuerV12`, `RegistryAuthenticatedRequestContextV12`,
`RegistryAuthenticatedRequestAcceptorV12`, `RegistryAuthenticatedServiceContextV12`,
`RegistryAuthenticatedServiceAcceptorV12`, `RegistryPreparedWriteResultV12`,
`RegistryAssetPublishResultV12`, `RegistryConfigurationPublishResultV12`,
`RegistryAssetCommitOutcomeV12`, `RegistryConfigurationCommitOutcomeV12`,
`RegistrySessionGenesisRequestV12`, `RegistrySessionGenesisPortV12`,
`RegistrySessionGenesisResultV12`, `RegistryWriterErrorCodeV12`, and `RegistryWriterErrorV12`. It closes
`ROLLED_BACK_CONTENT_DIGEST_COLLISION` only in the distinct asset outcome union; no merged internal-outcome
alias exists. The shared inventory fixes `R_OPERATIONS/R_OPERATIONS_V1` at six read/write/reopen slots and
`R_OPERATIONS_CROSS_GUARDS/R_OPERATIONS_CROSS_GUARDS_V1` at the three named trigger slots. None is
implementation-authorized until its exact physical postimage and later realized digest receive their staged
confirmations.

The final imported API provides request/service acceptors, the B7 issue/accept pair, current-handle actor-fact
integrity, the distinct historical stored-fact port, the separate aggregate-only reopen port, and sole-owner
prepare/result/outcome/error types under the shared inventory above, without exposing SQL or a raw database.
The purpose module—not an imported
port—owns its exact O/A/E insert, global-id classification, authorization, disclosure, and local reopen SQL
once the R columns are frozen. This matches umbrella U11 and avoids turning R into a generic repository.
Literal method/property order and capability names are pinned to the shared draft above; brands, physical
owner-source hashes, and the realized shared digest remain unimplemented.

### 2.4 Explicit HOLD ledger; no silent default

| HOLD | Why literal bytes cannot yet be frozen | Required closure |
|---|---|---|
| `HOLD-OP-01` realized R/O/A/E/grant/B7 physical interface | the conditional shared draft is pinned, but exact tables, columns, prepared statements, brands/source hashes, and `FINAL_V12_SHARED_INTERFACE_DIGEST_V1` value do not yet exist | fill every framed entry, independently reproduce the digest, review, and obtain staged confirmation |
| `HOLD-OP-02` cross-guard source-relative module path | shared fixes only `R_OPERATIONS_CROSS_GUARDS/R_OPERATIONS_CROSS_GUARDS_V1` and its three slots; it explicitly leaves the physical owner path unselected | Boss selects one exact path in a later exact-hash annex; every other owner/importer remains excluded |
| `HOLD-OP-03` three trigger SQL bodies and hashes | bodies require the exact R O/A/E and `platform_agents` columns/FKs plus the selected sole-owner path | derive literal SQL only after `HOLD-OP-01/-02`, then dual-driver review |
| `HOLD-OP-04` deployable root/importer inventory | U15 requires one later Boss-confirmed canonical inventory | reference, never fork, the shared owner-gate postimage |

Concrete secret adapters, request-root capture, capacity limits, Agent/Session archive, login audit, OIDC,
HTTP status/wire bodies, UI, CLI, Connections/Vault/tokens, final manifest, initializer, marker, and opener are
excluded rather than HOLDs inside this annex. This annex must not select them.

## 3. Exact representation and bigint contract

Every fixed row statement follows one projection grammar:

- semantic TEXT/JSON column `x` projects `CAST(typeof(x) AS BLOB)` immediately followed by
  `CAST(x AS BLOB)`;
- semantic BLOB `x` projects `CAST(typeof(x) AS BLOB)` immediately followed by `x`;
- authority INTEGER `x` projects `CAST(typeof(x) AS BLOB)` immediately followed by `x`;
- the verifier first byte-compares the type BLOB with ASCII `text`, `blob`, or `integer`, then copies the
  value; TEXT is fatal UTF-8 decoded and exact re-encoded before lexical/semantic validation;
- no driver-decoded string establishes stored TEXT integrity; no `CAST` result is trusted without its
  original `typeof`; and every returned byte view is copied before the next statement step.

`node:sqlite` calls `StatementSync.setReadBigInts(true)` on **every** statement that can return INTEGER.
`better-sqlite3` calls `safeIntegers(true)` on every such statement. Internal time, version, revision, count,
ordinal, byte-size, and `changes()` values remain `bigint`. A bounded count/ordinal converts to `number` only
after exact `0n <= value <= acceptedMaximum` validation. Binds use `bigint`; JavaScript number, JSON number,
unary `+`, and unchecked `Number(...)` are forbidden.

The mandatory cross-driver control stores INTEGER `9007199254740993`. Default Node throws
`ERR_OUT_OF_RANGE`; default Better rounds; both configured statements return exactly `9007199254740993n`.
Every INTEGER projection additionally rejects a non-`integer` storage class and values outside its accepted
signed-64/domain range. Public positive versions use only `/^[1-9][0-9]{0,18}$/`, parse directly to bigint,
and require `1n..9223372036854775807n`; zero, sign, leading zero, exponent, whitespace, or numeric JSON rejects.

Frozen authority-time statements are:

```sql
SELECT CAST(unixepoch('subsec') * 1000 AS INTEGER) AS authority_time_ms
```

Prepare issue/expiry sampling and commit creation-time sampling are separate statement executions. A content
hit never executes the commit-creation sample. A new fact samples once and binds that one signed-64 value to
every O/A/E/F field that semantically owns fact creation time.

`[V]` Successor packet `e750e2...` section 4.3 separately selects B8 Agent `updated_at_ms` from the AFTER-
INSERT statement's monotonic database-time expression. Operational sections 3.3/6.3 enumerate the shared
commit sample only across O/A/E/F and do not include Agent. There is therefore no accepted-text conflict and
no additional Boss choice: the trigger-local expression candidate is exactly
`CAST(unixepoch('subsec') * 1000 AS INTEGER)`. The complete trigger SQL still remains `HOLD-OP-03` until its R
and Agent columns are physical.

## 4. Literal local-row prepared statement catalog

This section's SQL touches only accepted #51/#53 tables and is `FROZEN-CANDIDATE` in this draft. Each statement
is prepared once per role; all binds are positional in the listed order; callers cannot change SQL, order,
collation, table, projection, or cardinality. The final exact annex must mechanically extract and hash each
fence payload in statement-name order.

Every bind marker is the cross-driver anonymous positional token `?`. Numbered `?NNN`, named `$x`/`:x`/`@x`,
object binds, and mixed forms are forbidden. The adapter supplies one positional argument array in the exact
documented left-to-right order; Node `StatementSync` receives it as spread anonymous arguments and Better
receives the same values in the same order. Every persistent authority table is explicitly `main.`-qualified;
TEMP or attached-database shadow resolution is never accepted.

### 4.1 Asset parent queries

`asset_parent_by_content_key`, binds `(org_id, agent_id, asset_kind, asset_digest)`, cardinality zero-or-one,
uses the accepted UNIQUE `(org_id,agent_id,asset_kind,asset_digest)`:

```sql
SELECT
  CAST(typeof(p.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(p.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(p.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(p.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(p.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(p.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(p.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(p.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(p.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(p.asset_digest AS BLOB) AS asset_digest_value_bytes,
  CAST(typeof(p.file_count) AS BLOB) AS file_count_storage_class_bytes,
  p.file_count AS file_count_value,
  CAST(typeof(p.byte_size) AS BLOB) AS byte_size_storage_class_bytes,
  p.byte_size AS byte_size_value,
  CAST(typeof(p.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(p.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(p.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(p.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(p.created_by_service_principal_id) AS BLOB) AS created_by_service_principal_id_storage_class_bytes,
  CAST(p.created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value_bytes,
  CAST(typeof(p.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(p.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(p.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  p.created_at_ms AS created_at_ms_value
FROM main.platform_agent_asset_versions AS p
WHERE p.org_id COLLATE BINARY = ? COLLATE BINARY
  AND p.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND p.asset_kind COLLATE BINARY = ? COLLATE BINARY
  AND p.asset_digest COLLATE BINARY = ? COLLATE BINARY
```

`asset_parent_by_global_version_id`, bind `(asset_version_id)`, cardinality zero-or-one, uses global UNIQUE:

```sql
SELECT
  CAST(typeof(p.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(p.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(p.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(p.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(p.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(p.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(p.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(p.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(p.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(p.asset_digest AS BLOB) AS asset_digest_value_bytes,
  CAST(typeof(p.file_count) AS BLOB) AS file_count_storage_class_bytes,
  p.file_count AS file_count_value,
  CAST(typeof(p.byte_size) AS BLOB) AS byte_size_storage_class_bytes,
  p.byte_size AS byte_size_value,
  CAST(typeof(p.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(p.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(p.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(p.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(p.created_by_service_principal_id) AS BLOB) AS created_by_service_principal_id_storage_class_bytes,
  CAST(p.created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value_bytes,
  CAST(typeof(p.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(p.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(p.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  p.created_at_ms AS created_at_ms_value
FROM main.platform_agent_asset_versions AS p
WHERE p.asset_version_id COLLATE BINARY = ? COLLATE BINARY
```

`asset_parent_by_creator_assertion`, bind `(created_by_actor_assertion_id)`, cardinality zero-or-one:

```sql
SELECT
  CAST(typeof(p.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(p.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(p.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(p.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(p.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(p.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(p.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(p.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(p.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(p.asset_digest AS BLOB) AS asset_digest_value_bytes,
  CAST(typeof(p.file_count) AS BLOB) AS file_count_storage_class_bytes,
  p.file_count AS file_count_value,
  CAST(typeof(p.byte_size) AS BLOB) AS byte_size_storage_class_bytes,
  p.byte_size AS byte_size_value,
  CAST(typeof(p.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(p.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(p.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(p.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(p.created_by_service_principal_id) AS BLOB) AS created_by_service_principal_id_storage_class_bytes,
  CAST(p.created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value_bytes,
  CAST(typeof(p.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(p.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(p.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  p.created_at_ms AS created_at_ms_value
FROM main.platform_agent_asset_versions AS p
WHERE p.created_by_actor_assertion_id COLLATE BINARY = ? COLLATE BINARY
```

### 4.2 Asset child queries

`tool_child_by_parent`, binds `(org_id, agent_id, asset_version_id)`, cardinality exactly one after a Tool
parent is accepted:

```sql
SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(c.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(c.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(c.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(c.manifest_json) AS BLOB) AS manifest_json_storage_class_bytes,
  CAST(c.manifest_json AS BLOB) AS manifest_json_value_bytes
FROM main.platform_tool_manifest_version_content AS c
WHERE c.org_id COLLATE BINARY = ? COLLATE BINARY
  AND c.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND c.asset_version_id COLLATE BINARY = ? COLLATE BINARY
```

`skill_children_by_parent`, binds `(org_id, agent_id, asset_version_id)`, cardinality exactly the parent
`file_count`, ordered by raw INTEGER ordinal:

```sql
SELECT
  CAST(typeof(f.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(f.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(f.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(f.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(f.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(f.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(f.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(f.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(f.file_ordinal) AS BLOB) AS file_ordinal_storage_class_bytes,
  f.file_ordinal AS file_ordinal_value,
  CAST(typeof(f.file_path) AS BLOB) AS file_path_storage_class_bytes,
  CAST(f.file_path AS BLOB) AS file_path_value_bytes,
  CAST(typeof(f.file_mode) AS BLOB) AS file_mode_storage_class_bytes,
  f.file_mode AS file_mode_value,
  CAST(typeof(f.file_content) AS BLOB) AS file_content_storage_class_bytes,
  f.file_content AS file_content_value_bytes
FROM main.platform_skill_version_files AS f
WHERE f.org_id COLLATE BINARY = ? COLLATE BINARY
  AND f.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND f.asset_version_id COLLATE BINARY = ? COLLATE BINARY
ORDER BY f.file_ordinal ASC
```

### 4.3 Configuration parent/ref queries

`configuration_parent_by_version`, binds `(org_id, agent_id, config_version)`, zero-or-one:

```sql
SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.config_version) AS BLOB) AS config_version_storage_class_bytes,
  c.config_version AS config_version_value,
  CAST(typeof(c.schema_version) AS BLOB) AS schema_version_storage_class_bytes,
  c.schema_version AS schema_version_value,
  CAST(typeof(c.configuration_digest) AS BLOB) AS configuration_digest_storage_class_bytes,
  CAST(c.configuration_digest AS BLOB) AS configuration_digest_value_bytes,
  CAST(typeof(c.configuration_json) AS BLOB) AS configuration_json_storage_class_bytes,
  CAST(c.configuration_json AS BLOB) AS configuration_json_value_bytes,
  CAST(typeof(c.tool_manifest_ref_count) AS BLOB) AS tool_manifest_ref_count_storage_class_bytes,
  c.tool_manifest_ref_count AS tool_manifest_ref_count_value,
  CAST(typeof(c.skill_ref_count) AS BLOB) AS skill_ref_count_storage_class_bytes,
  c.skill_ref_count AS skill_ref_count_value,
  CAST(typeof(c.resolved_bundle_digest) AS BLOB) AS resolved_bundle_digest_storage_class_bytes,
  CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value_bytes,
  CAST(typeof(c.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(c.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(c.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(c.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(c.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(c.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(c.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  c.created_at_ms AS created_at_ms_value
FROM main.platform_agent_config_versions AS c
WHERE c.org_id COLLATE BINARY = ? COLLATE BINARY
  AND c.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND c.config_version = ?
```

`configuration_parent_by_creator_assertion`, bind `(created_by_actor_assertion_id)`, zero-or-one:

```sql
SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.config_version) AS BLOB) AS config_version_storage_class_bytes,
  c.config_version AS config_version_value,
  CAST(typeof(c.schema_version) AS BLOB) AS schema_version_storage_class_bytes,
  c.schema_version AS schema_version_value,
  CAST(typeof(c.configuration_digest) AS BLOB) AS configuration_digest_storage_class_bytes,
  CAST(c.configuration_digest AS BLOB) AS configuration_digest_value_bytes,
  CAST(typeof(c.configuration_json) AS BLOB) AS configuration_json_storage_class_bytes,
  CAST(c.configuration_json AS BLOB) AS configuration_json_value_bytes,
  CAST(typeof(c.tool_manifest_ref_count) AS BLOB) AS tool_manifest_ref_count_storage_class_bytes,
  c.tool_manifest_ref_count AS tool_manifest_ref_count_value,
  CAST(typeof(c.skill_ref_count) AS BLOB) AS skill_ref_count_storage_class_bytes,
  c.skill_ref_count AS skill_ref_count_value,
  CAST(typeof(c.resolved_bundle_digest) AS BLOB) AS resolved_bundle_digest_storage_class_bytes,
  CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value_bytes,
  CAST(typeof(c.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(c.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(c.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(c.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(c.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(c.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(c.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  c.created_at_ms AS created_at_ms_value
FROM main.platform_agent_config_versions AS c
WHERE c.created_by_actor_assertion_id COLLATE BINARY = ? COLLATE BINARY
```

`configuration_refs_by_kind`, binds `(org_id, agent_id, config_version, asset_kind)`, returns the declared
kind-specific count in ascending ordinal:

```sql
SELECT
  CAST(typeof(r.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(r.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(r.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(r.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(r.config_version) AS BLOB) AS config_version_storage_class_bytes,
  r.config_version AS config_version_value,
  CAST(typeof(r.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(r.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(r.asset_ordinal) AS BLOB) AS asset_ordinal_storage_class_bytes,
  r.asset_ordinal AS asset_ordinal_value,
  CAST(typeof(r.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(r.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(r.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(r.asset_digest AS BLOB) AS asset_digest_value_bytes
FROM main.platform_agent_config_asset_refs AS r
WHERE r.org_id COLLATE BINARY = ? COLLATE BINARY
  AND r.agent_id COLLATE BINARY = ? COLLATE BINARY
  AND r.config_version = ?
  AND r.asset_kind COLLATE BINARY = ? COLLATE BINARY
ORDER BY r.asset_ordinal ASC
```

### 4.4 Purpose-owned all-scope reopen scans

These five statements are the complete local all-scope scan catalog. Asset operations owns the first three;
configuration operations owns the last two. They are zero-bind, raw-representation readers and preserve an
acyclic reopen boundary: the asset scan does not inspect configuration refs, while the configuration scan
may invoke the already-completed asset verifier. B4 imports only the two purpose completed-reopen
capabilities plus the shared aggregate-only reopen capability; it never receives the full stored-fact port
and owns, copies, prepares, or executes none of these SQL bytes.

`scan_all_asset_parents`, zero binds, one row per retained asset parent in exact order:

```sql
SELECT
  CAST(typeof(p.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(p.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(p.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(p.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(p.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(p.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(p.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(p.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(p.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(p.asset_digest AS BLOB) AS asset_digest_value_bytes,
  CAST(typeof(p.file_count) AS BLOB) AS file_count_storage_class_bytes,
  p.file_count AS file_count_value,
  CAST(typeof(p.byte_size) AS BLOB) AS byte_size_storage_class_bytes,
  p.byte_size AS byte_size_value,
  CAST(typeof(p.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(p.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(p.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(p.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(p.created_by_service_principal_id) AS BLOB) AS created_by_service_principal_id_storage_class_bytes,
  CAST(p.created_by_service_principal_id AS BLOB) AS created_by_service_principal_id_value_bytes,
  CAST(typeof(p.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(p.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(p.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  p.created_at_ms AS created_at_ms_value
FROM main.platform_agent_asset_versions AS p
ORDER BY
  p.org_id COLLATE BINARY ASC,
  p.agent_id COLLATE BINARY ASC,
  p.asset_version_id COLLATE BINARY ASC
```

`scan_all_tool_children`, zero binds, one row per retained Tool child in exact order:

```sql
SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(c.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(c.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(c.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(c.manifest_json) AS BLOB) AS manifest_json_storage_class_bytes,
  CAST(c.manifest_json AS BLOB) AS manifest_json_value_bytes
FROM main.platform_tool_manifest_version_content AS c
ORDER BY
  c.org_id COLLATE BINARY ASC,
  c.agent_id COLLATE BINARY ASC,
  c.asset_version_id COLLATE BINARY ASC
```

`scan_all_skill_children`, zero binds, one row per retained Skill child in exact order:

```sql
SELECT
  CAST(typeof(f.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(f.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(f.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(f.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(f.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(f.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(f.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(f.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(f.file_ordinal) AS BLOB) AS file_ordinal_storage_class_bytes,
  f.file_ordinal AS file_ordinal_value,
  CAST(typeof(f.file_path) AS BLOB) AS file_path_storage_class_bytes,
  CAST(f.file_path AS BLOB) AS file_path_value_bytes,
  CAST(typeof(f.file_mode) AS BLOB) AS file_mode_storage_class_bytes,
  f.file_mode AS file_mode_value,
  CAST(typeof(f.file_content) AS BLOB) AS file_content_storage_class_bytes,
  f.file_content AS file_content_value_bytes
FROM main.platform_skill_version_files AS f
ORDER BY
  f.org_id COLLATE BINARY ASC,
  f.agent_id COLLATE BINARY ASC,
  f.asset_version_id COLLATE BINARY ASC,
  f.file_ordinal ASC
```

`scan_all_configuration_parents`, zero binds, one row per retained configuration parent in exact order:

```sql
SELECT
  CAST(typeof(c.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(c.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(c.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(c.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(c.config_version) AS BLOB) AS config_version_storage_class_bytes,
  c.config_version AS config_version_value,
  CAST(typeof(c.schema_version) AS BLOB) AS schema_version_storage_class_bytes,
  c.schema_version AS schema_version_value,
  CAST(typeof(c.configuration_digest) AS BLOB) AS configuration_digest_storage_class_bytes,
  CAST(c.configuration_digest AS BLOB) AS configuration_digest_value_bytes,
  CAST(typeof(c.configuration_json) AS BLOB) AS configuration_json_storage_class_bytes,
  CAST(c.configuration_json AS BLOB) AS configuration_json_value_bytes,
  CAST(typeof(c.tool_manifest_ref_count) AS BLOB) AS tool_manifest_ref_count_storage_class_bytes,
  c.tool_manifest_ref_count AS tool_manifest_ref_count_value,
  CAST(typeof(c.skill_ref_count) AS BLOB) AS skill_ref_count_storage_class_bytes,
  c.skill_ref_count AS skill_ref_count_value,
  CAST(typeof(c.resolved_bundle_digest) AS BLOB) AS resolved_bundle_digest_storage_class_bytes,
  CAST(c.resolved_bundle_digest AS BLOB) AS resolved_bundle_digest_value_bytes,
  CAST(typeof(c.created_by_actor_id) AS BLOB) AS created_by_actor_id_storage_class_bytes,
  CAST(c.created_by_actor_id AS BLOB) AS created_by_actor_id_value_bytes,
  CAST(typeof(c.created_by_actor_assertion_id) AS BLOB) AS created_by_actor_assertion_id_storage_class_bytes,
  CAST(c.created_by_actor_assertion_id AS BLOB) AS created_by_actor_assertion_id_value_bytes,
  CAST(typeof(c.created_trace_id) AS BLOB) AS created_trace_id_storage_class_bytes,
  CAST(c.created_trace_id AS BLOB) AS created_trace_id_value_bytes,
  CAST(typeof(c.created_at_ms) AS BLOB) AS created_at_ms_storage_class_bytes,
  c.created_at_ms AS created_at_ms_value
FROM main.platform_agent_config_versions AS c
ORDER BY
  c.org_id COLLATE BINARY ASC,
  c.agent_id COLLATE BINARY ASC,
  c.config_version ASC
```

`scan_all_configuration_refs`, zero binds, one row per retained configuration ref in exact order:

```sql
SELECT
  CAST(typeof(r.org_id) AS BLOB) AS org_id_storage_class_bytes,
  CAST(r.org_id AS BLOB) AS org_id_value_bytes,
  CAST(typeof(r.agent_id) AS BLOB) AS agent_id_storage_class_bytes,
  CAST(r.agent_id AS BLOB) AS agent_id_value_bytes,
  CAST(typeof(r.config_version) AS BLOB) AS config_version_storage_class_bytes,
  r.config_version AS config_version_value,
  CAST(typeof(r.asset_kind) AS BLOB) AS asset_kind_storage_class_bytes,
  CAST(r.asset_kind AS BLOB) AS asset_kind_value_bytes,
  CAST(typeof(r.asset_ordinal) AS BLOB) AS asset_ordinal_storage_class_bytes,
  r.asset_ordinal AS asset_ordinal_value,
  CAST(typeof(r.asset_version_id) AS BLOB) AS asset_version_id_storage_class_bytes,
  CAST(r.asset_version_id AS BLOB) AS asset_version_id_value_bytes,
  CAST(typeof(r.asset_digest) AS BLOB) AS asset_digest_storage_class_bytes,
  CAST(r.asset_digest AS BLOB) AS asset_digest_value_bytes
FROM main.platform_agent_config_asset_refs AS r
ORDER BY
  r.org_id COLLATE BINARY ASC,
  r.agent_id COLLATE BINARY ASC,
  r.config_version ASC,
  r.asset_kind COLLATE BINARY ASC,
  r.asset_ordinal ASC
```

Each scan is consumed as a merge-checked stream. The verifier rejects duplicates, missing parent/child/ref
membership, or any departure from the listed order; it never materializes an unbounded caller-visible list.

### 4.5 Literal insert statements

`insert_tool_child`, bind order exactly the column order:

```sql
INSERT INTO main.platform_tool_manifest_version_content (
  org_id, agent_id, asset_version_id, asset_kind, manifest_json
) VALUES (?, ?, ?, ?, ?)
```

`insert_skill_child`, bind order exactly the column order and executed once per canonical ordinal:

```sql
INSERT INTO main.platform_skill_version_files (
  org_id, agent_id, asset_version_id, asset_kind,
  file_ordinal, file_path, file_mode, file_content
) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
```

`insert_asset_parent`, bind order exactly the accepted twelve columns:

```sql
INSERT INTO main.platform_agent_asset_versions (
  org_id, agent_id, asset_version_id, asset_kind, asset_digest,
  file_count, byte_size, created_by_actor_id,
  created_by_actor_assertion_id, created_by_service_principal_id,
  created_trace_id, created_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
```

`insert_configuration_ref`, executed Tool refs then Skill refs, ascending ordinal:

```sql
INSERT INTO main.platform_agent_config_asset_refs (
  org_id, agent_id, config_version, asset_kind,
  asset_ordinal, asset_version_id, asset_digest
) VALUES (?, ?, ?, ?, ?, ?, ?)
```

`insert_configuration_parent`, bind order exactly the accepted thirteen columns:

```sql
INSERT INTO main.platform_agent_config_versions (
  org_id, agent_id, config_version, schema_version,
  configuration_digest, configuration_json,
  tool_manifest_ref_count, skill_ref_count, resolved_bundle_digest,
  created_by_actor_id, created_by_actor_assertion_id,
  created_trace_id, created_at_ms
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
```

There is no `OR IGNORE`, `OR REPLACE`, UPSERT, dynamic batch SQL, application Agent UPDATE, completion-S
INSERT, or second configuration-parent statement.

### 4.6 Current literal SQL payload inventory

`[V]` A direct UTF-8 extraction of the 28 SQL fence payloads above and in sections 7-8 produced this current
candidate inventory. The payload excludes the Markdown fences and their terminating document line break.
Any later SQL edit must update the affected row before exact-postimage review.

| Prepared name | UTF-8 bytes | Bare SHA-256 |
|---|---:|---|
| `authority_time_ms` | 71 | `e6929bdd9730d86cd9f9c3635ebe558487bcf68b7b85f1892d854b067625778f` |
| `asset_parent_by_content_key` | 1970 | `52bc32b37f1dd7c4710e75e9e2f5bba27840bd41cf5ce494c9e8990ec99a1004` |
| `asset_parent_by_global_version_id` | 1821 | `e110a715ffaf37f5bb24925bf8f2dd29249f19110ac88c97bee00e0f3cc85344` |
| `asset_parent_by_creator_assertion` | 1834 | `9dda78189d1974312ffb94924321cd4f8a094a3446d8d4bf71b3a0be6206d34b` |
| `tool_child_by_parent` | 870 | `0509a2f5431b4426f0fed71bae242008bb051fed051864386b4a4a477631a459` |
| `skill_children_by_parent` | 1214 | `83b52106b9290a9cf9d0bdaec1c05006fe6eba9c5d855c0abe0fc48b2391f76a` |
| `configuration_parent_by_version` | 2090 | `bb7b4f20183271367fac9c866d9536ac85860cfd8341f94d7ff82ed2d1aaa5de` |
| `configuration_parent_by_creator_assertion` | 2035 | `9a7393af12edf596120f11a368ffde745d64bd2cb3d9ce9776bfb3b6d2079cd1` |
| `configuration_refs_by_kind` | 1154 | `ee12e95ed4f4bc479368985903c8f235f0a87c532147f98b0106a178d0ae3e23` |
| `scan_all_asset_parents` | 1875 | `41f9043290debec3ad789157876bf9a7af8a43c1e81b546056e712f1530741cf` |
| `scan_all_tool_children` | 824 | `ae90972db3d336093dc6919636a267d22a492ba4c2fb92212adc0baded0732ad` |
| `scan_all_skill_children` | 1162 | `4f9598f3f92371311a2049bc2801d1ab088edb7ada53b6e6db0717fda25e59ca` |
| `scan_all_configuration_parents` | 2059 | `34049954aea6d873a9a0cc0ca3959479f1737d741715380b085069bdc1eb0995` |
| `scan_all_configuration_refs` | 1099 | `7957aeb08842f6ad7a348a1af45055afc5f941c37d1b992b6a31052fb599f7a8` |
| `insert_tool_child` | 146 | `cca002fc2f172aa0cb3f9368b192883a80f54f242a5a96f2d46e312718084a5c` |
| `insert_skill_child` | 182 | `8703eb212ed8af7ddcd5ca3273e2cbd7d2dc4729bc2c853febd293cb0a84c2ad` |
| `insert_asset_parent` | 304 | `f0d30fd383348f975c8fa6bdf99b0822beeeee0b2d715edca493d87efb1b20ea` |
| `insert_configuration_ref` | 178 | `1810e01859a60578dd43e2df47c1ec0e112aa976c1ced05222981e91709a84e7` |
| `insert_configuration_parent` | 350 | `674937ffdf6fa0914fe94469dd0fe55fc7d5581c55f6c46cabad0001c540d1aa` |
| `begin_immediate` | 15 | `930a7770399087898ae6ac96ce5375048117486e06b21da4523d2c3c75113c32` |
| `savepoint_fixed_asset_candidate` | 31 | `46a364d1aac3b782d7667bdb08081a9b1fe206170405b2d26eb425d7c4259af7` |
| `rollback_to_fixed_asset_candidate` | 43 | `d2b009191f8e9920e3746a86d93cf29f60876369322963ba06b774dec5c4694e` |
| `release_fixed_asset_candidate` | 39 | `4edd1ddaa9592af13653ce520d7b9d06fa32c0f7f0b7c91873d25db5e04ba256` |
| `commit` | 6 | `79663c1d3b43ceaf9ee728e501c64b57ae2e4d6cb36ff5c65eddcda1de27342f` |
| `rollback` | 8 | `587fa628a9fe4642ac0e22825a97e81d388af674f7251a9fb699f96901dcb710` |
| `savepoint_fixed_config_attempt` | 30 | `339c2460b1824e9bdb57a239708642a59db8d6d16767701ef0dddf8afb541391` |
| `rollback_to_fixed_config_attempt` | 42 | `d756767930068b42832da1fa8c61194f24bde90e59deef45a420cdd02385f39c` |
| `release_fixed_config_attempt` | 38 | `075711cab990b40a39012d4e144b62febc4d799245c85f993879120376fdef64` |

### 4.7 Dual-driver execution evidence

`[V]` On 2026-08-14 one read-only harness extracted the 28 fence payloads directly from this file, installed
the accepted fourteen-object #53 asset fragment and ten-object #51 configuration fragment over the minimal
valid external Agent/assertion/service parents, created same-name TEMP poison tables, and **executed** every
distinct statement. SELECT/scans used `.all(...)`, INSERTs used `.run(...)`, and transaction/savepoint
statements used `.exec(...)`; no row was established by prepare-only success.

| Driver | Distinct payloads executed | SELECT/time/scans | INSERT names | transaction names | Bound selector rows | all-scope rows `(asset,tool,skill,config,ref)` | TEMP-shadow rows |
|---|---:|---:|---:|---:|---:|---|---:|
| Node `DatabaseSync` | 28 | 14 | 5 | 9 | 8 | `(2,1,1,1,1)` | 0 |
| `better-sqlite3` | 28 | 14 | 5 | 9 | 8 | `(2,1,1,1,1)` | 0 |

Both drivers bound the same left-to-right arrays through anonymous `?`; Node called `setReadBigInts(true)`
and Better called `safeIntegers(true)` before integer-returning reads. Tool child+parent, Skill child+parent,
and config ref+parent transactions committed under the accepted local triggers/FKs; both fixed savepoint
triples and standalone rollback executed afterward. Every main-qualified operation ignored all five TEMP
shadows. This evidence proves current payload syntax, bind arity/order, main selection, and local accepted-
schema executability only; it gives zero evidence or implementation credit for `HOLD-OP-01/-02/-03/-04`.

A separate extraction audit reproduced all 28 inventory byte counts/hashes, all 28 bind counts, zero numbered
or named binds, and `main.` qualification in all eighteen persistent SELECT/INSERT/scan statements.

## 5. Private complete readers

### 5.1 One asset

The closure-private verifier starts from exactly one of section 4.1's selectors, then:

1. validates every raw parent representation and exact accepted domain;
2. for Tool, requires `file_count = 1`, reads exactly one Tool child, passes its raw manifest bytes and parent
   size/digest to `parseStoredToolManifestV2`, and byte-compares the resulting token to every parent scalar;
3. for Skill, reads the exact dense ordered children, converts ordinals/modes/counts only after bigint bounds,
   passes raw path/content bytes plus parent count/size/digest to `parseStoredSkillVersionV2`, and compares all
   token aggregates;
4. calls only `RegistryStoredActorFactIntegrityPortV12.assertStoredAssetPublication` with the exact
   `RegistryStoredAssetPublicationFactV12` reconstructed from those verified local bytes plus the rederived
   canonical publish request; the port proves exact ASSET O/A/E/F, retained matched-grant revision, #54
   issuance evidence, Actor, service-principal, trace, time, and all reverse edges; and
5. returns a closure-private frozen record with owned bytes. It never returns a driver row or public DTO.

Content-key success requires this complete verification. Parent/digest equality alone is insufficient. Equal
digest with different complete bytes is `CONTENT_DIGEST_COLLISION`. A malformed parent, child, codec value,
grant edge, O/A/E/F edge, service attribution, or reverse edge is `CORRUPT_STORED_STATE`.

### 5.2 One configuration

The closure-private configuration verifier reads the exact parent, then Tool refs followed by Skill refs. It
requires exact declared counts, dense ordinals, kind/id grammar, and calls the private one-asset verifier for
every five-column reference. It calls `parseCanonicalResolvedAgentConfigurationV2` with raw configuration
JSON bytes and reconstructed references, then byte-compares schema version, configuration digest, resolved
digest, counts, and C. It then calls only
`RegistryStoredActorFactIntegrityPortV12.assertStoredConfigurationPublication` with the exact
`RegistryStoredConfigurationPublicationFactV12` reconstructed from verified C bytes, dense history, B8
arithmetic, and the canonical publish request.

The verifier never follows `platform_agents.current_config_version` to establish an immutable result. A
writer result is selected by O + minted assertion + exact C. The current-C path exists only inside the
accepted `ADMIN_AGENT_READ` bootstrap facade after fresh authorization.

Historical content hits, configuration reference verification, all-scope reopen, and fresh recovery never
manufacture a `RegistryVerifiedWriteHandleComparisonV12`. That comparison is accepted only from the current
opaque handle. Stored graphs use the distinct stored-fact port above, whose methods return only `void` and
collapse every mismatch to corruption; they expose no existence bit, operation row, assertion row, raw SQL,
database handle, or generic selector.

### 5.3 No public asset reader

The eventual module export graph MUST prove:

```text
private integrity/reopen readers       closure-private capability only
unknown-COMMIT comparison readers      closure-private, auth-free, non-disclosing
scoped writer result                    operation-bound + fresh disclosure authorization
Admin configuration projection          only readAdminAgentBootstrap + ADMIN_AGENT_READ
public/admin asset get/list/search       absent
raw global-id/assertion/audit lookup     absent
```

Adding any asset read/list route requires a new accepted action/grant/audit/API matrix. This annex creates no
temporary route or hidden internal HTTP endpoint.

## 6. Exact resolver contract

The resolver accepts only a genuine `CanonicalAgentConfigurationV2`, the exact authorized `(org,agent)`, and
the private one-asset verifier. It processes configuration `tools.manifests` in declaration order, then
`skills` in declaration order. Every referenced global asset id must resolve to a complete parent in that
same `(org,agent)`, with exact kind/prefix/id; otherwise the non-disclosing result is `NOT_FOUND`. Corrupt or
kind-contradictory stored state is `CORRUPT_STORED_STATE`.

Before aggregate/name checks, the exact reference pass is Tool declarations then Skill declarations, each
ascending ordinal. It requires token cardinality equal to declaration cardinality; then for each ordinal
checks returned row presence, org/Agent scope, kind, version id, and the digest rederived by the complete
asset codec in that order. Missing or foreign-scope presence maps to non-disclosing `NOT_FOUND`; a
kind/id/digest contradiction in an otherwise returned retained graph is `CORRUPT_STORED_STATE`. No later
aggregate/name error can outrank an earlier reference failure.

After exact assets are reconstructed, deterministic rejection order continues:

1. total bytes: exact canonical configuration JSON byte length plus each retained parent `byte_size`, using
   checked bigint addition; `67,108,864n` accepts and `67,108,865n` rejects;
2. Skill files: sum each Skill's exact file count; `4,096n` accepts and `4,097n` rejects;
3. Skill directories: for each Skill independently count root sentinel `.` plus every distinct nonempty path
   prefix, then sum those per-Skill cardinalities; `8,192n` accepts and `8,193n` rejects;
4. Tool-name collision: configured built-ins first in their declaration order, then manifest Tools in manifest
   declaration order; uniqueness is only within this one resolved Agent bundle;
5. Skill-name collision in Skill declaration order; and
6. each Skill's `allowedTools` in Skill order then retained metadata declaration order; every name must already
   exist in the resolved Tool set and can never add one.

The exact internal resolution rejection record is:

```ts
type RegistryConfigurationResolutionIssue =
  | Readonly<{ code: "RESOLVED_BYTE_LIMIT"; path: "#"; index: null }>
  | Readonly<{ code: "SKILL_FILE_LIMIT"; path: "#/skills"; index: number }>
  | Readonly<{ code: "SKILL_DIRECTORY_LIMIT"; path: "#/skills"; index: number }>
  | Readonly<{ code: "TOOL_NAME_COLLISION"; path: "#/tools/builtins" | "#/tools/manifests"; index: number }>
  | Readonly<{ code: "SKILL_NAME_COLLISION"; path: "#/skills"; index: number }>
  | Readonly<{ code: "SKILL_ALLOWED_TOOL_NOT_FOUND"; path: "#/skills"; index: number }>;
```

For the two aggregate Skill limits, `index` is the first Skill declaration whose addition crosses the cap.
For name collisions it is the later conflicting declaration index in that path. For allowed Tool failure it
is the failing Skill declaration index; closure-private diagnostics additionally retain the allowed-tool
ordinal but the outward operational issue does not. The writer maps every one of these to
`RESOLUTION_REJECTED` after SQL reads and before product DML. It never maps them to `INVALID_INPUT`.

On success the resolver calls `canonicalResolvedAgentConfigurationV2` with exact real parent references and
returns a genuine resolved token plus the complete verified asset records. No caller digest, byte-size,
reference ordinal, name projection, or directory count participates.

## 7. Trusted asset publication protocol

### 7.1 Prepare

Each Tool and Skill action has a named prepare facade, not a generic action string. It performs, in order:

```text
accept current-request identity provenance
-> accept authenticated service-context provenance
-> canonicalize/copy Tool or Skill input with the accepted v2 codec
-> fixed current ASSET_PUBLISH authorization and ACTIVE Agent read
-> database issue/expiry sample
-> pre-mint O, asset id, A, E, and trace ids
-> imported B7 signer returns opaque handle
```

It executes zero DML. Invalid provenance is `UNAUTHENTICATED` before input inspection, entropy, time, or SQL.
The handle MAC directly frames the complete canonical Tool JSON bytes or exact ordered Skill file bytes plus
stable claims; a digest is never a substitute. Exact crypto/token framing remains owned by the imported B7
annex and this file must not copy it.

### 7.2 Commit and row order

Commit again accepts request/service provenance before parsing the handle, recanonicalizes/copies the body,
and uses the imported verifier to prove route/request/action/scope/body/id/time equality before SQL. Under the
injected exact-complete role:

```text
BEGIN IMMEDIATE
-> locked identity/grant/ACTIVE-Agent/service-prestate revalidation
-> ordered global random-id partition
-> complete content-key read
   exact complete bytes -> CONTENT_EXISTS, zero O/A/E/F, zero commit-time sample
   same digest/different bytes -> CONTENT_DIGEST_COLLISION
   absent -> continue
-> commit creation-time sample exactly once
-> SAVEPOINT fixed_asset_candidate
-> purpose-owned INSERT O (literal SQL waits on HOLD-OP-01)
-> purpose-owned INSERT ASSET_PUBLISH A (literal SQL waits on HOLD-OP-01)
-> purpose-owned INSERT ASSET_PUBLISHED E (literal SQL waits on HOLD-OP-01)
-> insert Tool child once OR Skill children in canonical ordinal order
-> insert accepted #53 asset parent F last
-> RELEASE SAVEPOINT fixed_asset_candidate
-> COMMIT
-> fresh authorized scoped result read by O/A/exact asset identity
```

The fixed transaction/savepoint statements are exactly:

```sql
BEGIN IMMEDIATE
```

```sql
SAVEPOINT fixed_asset_candidate
```

```sql
ROLLBACK TO SAVEPOINT fixed_asset_candidate
```

```sql
RELEASE SAVEPOINT fixed_asset_candidate
```

```sql
COMMIT
```

```sql
ROLLBACK
```

Any candidate statement/constraint failure first executes rollback-to, release, and the outer rollback under
section 8.3. Only after the outer transaction is proven closed may a fresh existing-only role run the fixed
global classifier over O/asset/A/E and the content selector. A valid foreign random-id graph is
`ID_COLLISION` regardless of foreign bytes/claims, and the signed handle's ids never change. A
partial/mixed/impossible graph is `CORRUPT_STORED_STATE`. Only if all random ids are clean absent may exact
complete content convergence return `CONTENT_EXISTS`; same digest/different complete bytes is
`CONTENT_DIGEST_COLLISION`. Otherwise the original driver error propagates. There is no constraint-message
inference, loop, new id inside commit, assertion reuse, or query on the failed transaction.

The return type is solely the type-only imported `RegistryAssetPublishResultV12`; this module declares no
alias, structural duplicate, or re-export. The shared owner fixes its three arms and property order. This
writer fills the causal `PUBLISHED`/`REPLAYED` order as
`kind,operationId,orgId,agentId,assetVersionId,assetKind,assetDigest,causal`, and the noncausal
`CONTENT_EXISTS` order as `kind,orgId,agentId,assetVersionId,assetKind,assetDigest,causal`, with canonical
strings and literal `true`/`false` exactly as the imported owner requires.

`CONTENT_EXISTS` never says the current handle published the asset. A caller requiring causal proof treats it
as a non-receipt. No public wire shape is selected here.

## 8. Trusted configuration publication protocol

### 8.1 Prepare and precondition

The named prepare facade accepts provenance first, canonicalizes the configuration, parses the public
`expectedAgentRowVersion` positive-decimal string, performs fixed current authorization/prestate reads,
resolves all referenced immutable assets, samples issue/expiry time, pre-mints O/A/E/trace, and signs the B7
handle with zero DML. The handle binds canonical configuration bytes, expected row version, exact captured
Agent prestate, action/scope/ids/time, and the derived complete-C result fields required by the imported
interface. Commit recanonicalizes and re-resolves; the two results must byte-equal.

Before product DML, exact bigint checks require positive `next_config_version`, positive `row_version`, and
exact successors no greater than `9223372036854775807n`. Exhaustion returns `VERSION_EXHAUSTED`; it is not
input invalidity, generic conflict, or SQLite arithmetic.

### 8.2 Commit and row order

```text
BEGIN IMMEDIATE
-> locked current identity/CONFIG_PUBLISH grant/ACTIVE Agent/service/prestate revalidation
-> ordered global current-handle-id partition
-> bigint version-exhaustion checks
-> exact Tool-then-Skill resolver and complete private asset verification
-> freeze exact C and Agent pre/post values
-> commit creation-time sample exactly once
-> SAVEPOINT fixed_config_attempt
-> purpose-owned INSERT O (literal SQL waits on HOLD-OP-01)
-> purpose-owned INSERT CONFIG_PUBLISH A (literal SQL waits on HOLD-OP-01)
-> insert Tool refs ascending ordinal
-> insert Skill refs ascending ordinal
-> purpose-owned INSERT CONFIG_PUBLISHED E (literal SQL waits on HOLD-OP-01)
-> insert accepted #51 exact-C parent F last
   -> external B8 AFTER INSERT trigger performs sole Agent CAS
-> RELEASE SAVEPOINT fixed_config_attempt
-> COMMIT
-> fresh authorized result read by O/A/exact C
```

Fixed configuration savepoint statements are:

```sql
SAVEPOINT fixed_config_attempt
```

```sql
ROLLBACK TO SAVEPOINT fixed_config_attempt
```

```sql
RELEASE SAVEPOINT fixed_config_attempt
```

On any statement/constraint failure, rollback-to, release, and the outer rollback occur under section 8.3
before observation on a fresh existing-only role. Random-id classification precedes the config-version
selector. Exact current completion is replay. Any complete foreign random-id graph is `ID_COLLISION`; every
partial/mixed/impossible presence is corruption. Only with every current-handle random id clean absent may
the expected config version be examined: a complete valid foreign operation means `REVISION_CONFLICT`
whether its C bytes equal or differ from the local C; a partial graph is corruption. Unclassified driver errors
propagate. The application never performs an Agent UPDATE and never inserts S.

Distinct intentional byte-identical configuration publication creates a new immutable version. Exact replay
of one O/handle is zero DML. The return type is solely the type-only imported
`RegistryConfigurationPublishResultV12`; this module declares no alias, structural duplicate, or re-export.
It fills the shared owner's exact property order
`kind,operationId,orgId,agentId,configVersion,configurationDigest,resolvedBundleDigest,agentRowVersion`.
`configVersion` and `agentRowVersion` are canonical positive decimal strings; both digests are lowercase
64-hex strings. Result reconstruction never reads mutable current C.

### 8.3 Exhaustive outer-transaction state machine

The asset and configuration writers share this exact connection-state machine; neither purpose may invent a
shorter cleanup path. The normative state labels are:

```text
OUTSIDE_REUSABLE
BEGIN_DISPATCHED
ACTIVE_OUTER
ACTIVE_ASSET_SAVEPOINT
ACTIVE_CONFIG_SAVEPOINT
ACTIVE_AFTER_RELEASE
COMMIT_DISPATCHED
DISCARDED
```

`OUTSIDE_REUSABLE` is the only pool-return state. Node's native transaction-open observation and Better's
native `inTransaction` observation must both be false, every stepped statement must be reset/finalized by its
fixed adapter, and no savepoint name may remain. `DISCARDED` is terminal: the role removes the connection
from its pool/factory, finalizes its statements, and closes it; close is cleanup, never evidence that a
transaction did or did not commit.

The transition table is exhaustive:

| Start/event | Required statements and next state | Allowed observation/return |
|---|---|---|
| before `BEGIN`: provenance, canonical input, handle, or unlocked semantic rejection | no transaction; remain `OUTSIDE_REUSABLE` | exact pre-SQL/zero-DML error only |
| `BEGIN_DISPATCHED` returns success | `ACTIVE_OUTER` and native transaction-open must be true | continue; false/unknown native state is `DISCARDED` and raw invariant failure |
| `BEGIN_DISPATCHED` returns a recognized BUSY/LOCKED rejection while native transaction-open is false | `OUTSIDE_REUSABLE` | `UNAVAILABLE` |
| any other `BEGIN` failure or a failure with true/unknown native transaction state | best-effort close without issuing product SQL; `DISCARDED` | recognized I/O may be `UNAVAILABLE`; otherwise the original raw error propagates |
| replay, complete asset content hit, denial, inactive parent, revision/prestate loss, version exhaustion, resolution rejection, or any other semantic exit in `ACTIVE_OUTER` before product DML | execute outer `ROLLBACK`; require native transaction-open false; `OUTSIDE_REUSABLE` | only after rollback succeeds, return the exact result/error already proven; a result additionally passes the fresh disclosure gate |
| any locked identity/grant/prestate/global-id/content/resolver read, raw-representation check, authority-time statement, adapter step, or other non-semantic operation fails in `ACTIVE_OUTER` before `SAVEPOINT` dispatch | if native transaction-open is true, execute outer `ROLLBACK` and require false before `OUTSIDE_REUSABLE`; false or unknown native state is a contradiction and enters `DISCARDED` | no classifier and no semantic constraint mapping; after successful rollback propagate the original recognized/raw error, while rollback failure follows the terminal cleanup-failure row |
| `SAVEPOINT` returns success | `ACTIVE_ASSET_SAVEPOINT` or `ACTIVE_CONFIG_SAVEPOINT` | execute only that purpose's fixed DML sequence |
| `SAVEPOINT` dispatch fails or returns without trustworthy savepoint state | if native transaction-open is true, execute outer `ROLLBACK` to clear the outer transaction and any possibly created savepoint, then require false before `OUTSIDE_REUSABLE`; false or unknown native state is a contradiction and enters `DISCARDED` | original raw/recognized error only after successful rollback; no classifier or semantic constraint mapping, and no assumption that the savepoint was never created |
| a product statement or `RELEASE` fails after savepoint creation | attempt, in order, the matching `ROLLBACK TO`, matching `RELEASE`, then outer `ROLLBACK`; no lookup is allowed between them | if all cleanup statements succeed and native state is false, enter `OUTSIDE_REUSABLE` then classify on a fresh existing-only role; any cleanup failure is terminal `DISCARDED` and suppresses semantic success/conflict |
| matching `RELEASE` succeeds | `ACTIVE_AFTER_RELEASE` | execute exactly one outer `COMMIT`; no result read or other SQL intervenes |
| `COMMIT_DISPATCHED` returns success and native transaction-open is false | `OUTSIDE_REUSABLE` | the trustworthy original path alone returns fresh-authorized `PUBLISHED` from immutable O/A/E/F; no classifier is needed |
| `COMMIT` returns an unmistakable deferred-FK rejection and native transaction-open remains true | execute outer `ROLLBACK`; require native transaction-open false; then `OUTSIDE_REUSABLE` | classify on a fresh existing-only role; never query the rejected transaction |
| `COMMIT` throws/returns without a trustworthy durable result, its error is not the preceding known-rejection case, or native transaction state contradicts the returned status | issue no `ROLLBACK`, immediately `DISCARDED` | fresh auth-free unknown-COMMIT classification only |
| any required outer `ROLLBACK` fails, or succeeds while native transaction-open is true/unknown | best-effort close; `DISCARDED` | no replay/content/conflict/success result; recognized cleanup I/O is `UNAVAILABLE` before COMMIT, while an ambiguously dispatched COMMIT remains `COMMIT_OUTCOME_UNKNOWN` unless the fresh classifier closes it |

After successful rollback-to, release, and outer rollback, a constraint classifier always uses a newly opened
existing-only role, not the cleaned writer connection; this prevents a stale snapshot or failed statement
from becoming evidence. Failure of rollback-to or release is a cleanup failure even when the later outer
rollback succeeds: the connection is discarded and the cleanup error is not rewritten as a product conflict.

The only known rejected-COMMIT adapter case is extended SQLite
`SQLITE_CONSTRAINT_FOREIGNKEY`: Node requires own `code === "ERR_SQLITE_ERROR"`, integer
`errcode === 787`, and `database.isTransaction === true`; Better requires
`code === "SQLITE_CONSTRAINT_FOREIGNKEY"` and `database.inTransaction === true`. The current dual-driver
control reproduced those exact properties. Message/`errstr` text is ignored. Any missing property, different
extended code, or false/unknown transaction flag takes the ambiguous-COMMIT branch.

The non-disclosing classifier-to-API map is exact and occurs only after its separate current-auth/current-
authorization disclosure gate:

| Internal outcome | Asset API mapping | Configuration API mapping |
|---|---|---|
| `EXACT_COMMITTED` | `REPLAYED` after every classifier/reconnect, including recovery of an ambiguous original COMMIT | `REPLAYED` after every classifier/reconnect, including recovery of an ambiguous original COMMIT |
| `ROLLED_BACK_ID_COLLISION` | `ID_COLLISION` | `ID_COLLISION` |
| `CONTENT_CONVERGED_NO_CAUSAL_PROOF` | noncausal `CONTENT_EXISTS` | impossible; treat as `CORRUPT_STORED_STATE` |
| `ROLLED_BACK_CONTENT_DIGEST_COLLISION` | `CONTENT_DIGEST_COLLISION` | impossible; treat as `CORRUPT_STORED_STATE` |
| `ROLLED_BACK_REVISION_LOST` | impossible; treat as `CORRUPT_STORED_STATE` | `REVISION_CONFLICT` |
| `EXACT_ROLLED_BACK` | no success receipt; after fresh admission an unexpired unchanged handle may be called again, otherwise `IDEMPOTENCY_EXPIRED`, current auth error, or `UNAVAILABLE` | same rule |
| `CORRUPT_STORED_STATE` | `CORRUPT_STORED_STATE` | `CORRUPT_STORED_STATE` |
| `COMMIT_OUTCOME_UNKNOWN` | `COMMIT_OUTCOME_UNKNOWN` | `COMMIT_OUTCOME_UNKNOWN` |

If a fresh classifier cannot open/read after an ambiguously dispatched COMMIT, the only allowed result is
`COMMIT_OUTCOME_UNKNOWN`; after a transaction proven rolled back or a known rejected COMMIT, the same
availability/cleanup failure is `UNAVAILABLE` when its adapter class is recognized and otherwise propagates
raw. `EXACT_COMMITTED` after a pre-COMMIT statement failure or a known rejected COMMIT is an
impossible chronology and therefore corruption. Raw programming, adapter, or unclassified driver failures
still propagate; error-message substring inference never establishes a state transition.

## 9. B7 ordered classifier and unknown-COMMIT protocol

The imported B7 comparison record must contain verified claims plus the complete recanonicalized request
bytes. Digest-only comparison is forbidden. For ordinary commit admission and for fresh-connection recovery,
random ids are classified in this exact order:

1. `CLEAN_ABSENT`: every handle-bound random id is absent from every owner/reverse-binding position and the
   exact current graph is absent;
2. `EXACT_CURRENT_COMPLETION`: O bytes/claims and every bound identity are exact and the whole O/A/E/F graph
   is complete/reverse-total;
3. `COMPLETE_FOREIGN_COLLISION`: set 2 did not match, at least one bound id collides, and every colliding id
   belongs to a complete internally valid foreign graph, regardless of foreign bytes/claims; or
4. `CORRUPT_STORED_STATE`: every remaining partial, mixed, swapped, impossible, or differently correlated
   presence.

There is no `RETRY_MISMATCH`. Invalid MAC/body/route/request/scope/id binding is pre-SQL `INVALID_INPUT` and
never an id lookup oracle.

After native `COMMIT` dispatch without a trustworthy result:

```text
discard the connection permanently
-> verify frozen comparison record cryptographically, without current authorization
-> open fresh existing-only exact-complete classifier role
-> execute global fixed queries by O/A/E and asset/C identity
-> apply the four-set random-id partition
-> only from CLEAN_ABSENT inspect content key or config version
-> return one non-disclosing internal outcome
-> separately reaccept provenance/current authorization for disclosure or retry
```

Once any classifier/reconnect path begins, `PUBLISHED` is unreachable. Its `EXACT_COMMITTED` outcome maps
only to the exact `REPLAYED` record after the fresh disclosure gate. `PUBLISHED` is reserved for the original
writer invocation whose native COMMIT returned trustworthy success before any response ambiguity.

Exact internal outcomes are solely the shared-owner type-only imports
`RegistryAssetCommitOutcomeV12` and `RegistryConfigurationCommitOutcomeV12`; this module defines no local
union, alias, superset, or re-export. The asset classifier can emit only `EXACT_COMMITTED`,
`ROLLED_BACK_ID_COLLISION`, `CONTENT_CONVERGED_NO_CAUSAL_PROOF`,
`ROLLED_BACK_CONTENT_DIGEST_COLLISION`, `EXACT_ROLLED_BACK`, `CORRUPT_STORED_STATE`, or
`COMMIT_OUTCOME_UNKNOWN`. The configuration classifier can emit only `EXACT_COMMITTED`,
`ROLLED_BACK_ID_COLLISION`, `ROLLED_BACK_REVISION_LOST`, `EXACT_ROLLED_BACK`,
`CORRUPT_STORED_STATE`, or `COMMIT_OUTCOME_UNKNOWN`, in the shared owner's normative union order.

For configuration `EXACT_COMMITTED`, C1's exact O/A/E/F remains replay success after dense fully closed C2..Cn
descendants. The classifier proves exact Agent row-version arithmetic and unchanged immutable Agent fields;
pointer equality with C1 is not required. A gap, wrong descendant O/A/E/F, wrong arithmetic, or unrelated
Agent drift is corruption. `ROLLED_BACK_REVISION_LOST` is reachable only when all handle random ids are clean
absent and another complete operation owns the expected version.

For asset clean absence, an exact complete byte-identical content graph yields
`CONTENT_CONVERGED_NO_CAUSAL_PROOF`; a complete internally valid same-digest/different-bytes graph yields
`ROLLED_BACK_CONTENT_DIGEST_COLLISION` and maps to `CONTENT_DIGEST_COLLISION` only at the later authenticated
operation gate; corrupt selector state remains corruption. Exact clean absence yields `EXACT_ROLLED_BACK` and
may retry only while the same handle is unexpired, authorization is current, and all preconditions are
unchanged. Expired exact completion may disclose after current authorization; expired absence is
`IDEMPOTENCY_EXPIRED` and cannot start work.

Current auth poison, expiry, or revocation MUST NOT change classifier SQL trace or internal outcome. It only
changes the later disclosure/retry gate. Corruption and unknown outcomes disclose no row detail.

## 10. Three-trigger cross-guard contract

The sole R/Operations cross-guard annex must install exactly these three trigger names and no fourth helper,
completion table, or copied owner:

```text
platform_agent_config_versions_actor_audit_exact
platform_agent_config_versions_publish_agent_current
platform_agent_asset_versions_actor_audit_exact
```

Their literal SQL remains `HOLD-OP-03`. The final bodies MUST prove:

### Configuration actor/audit exact

- fires on accepted #51 parent birth;
- finds exactly one CONFIGURATION O by full C plus creator assertion;
- byte-compares O/A/E action, Actor, org/Agent, assertion/audit/trace/time, canonical request bytes,
  configuration digest, resolved digest, and exact creator identity;
- requires E action `CONFIG_PUBLISHED`, its capability-owned executor service id, and the exact imported
  immutable matched-grant/issuance graph; and
- aborts the parent statement on missing, extra, swapped, wrong-arm, wrong-scope, or nonexact linkage.

### Configuration B8 pointer CAS

- is `AFTER INSERT ON platform_agent_config_versions`;
- reads O's captured old Agent current/next/row-version and immutable prestate;
- updates only current config version, next config version, row version, and update time;
- requires exact org/Agent, ACTIVE status, expected old current (including null for version one), expected
  next, expected row version, and prechecked exact `+1` successors;
- performs exactly one UPDATE and aborts unless `changes() = 1` inside its own program, safe with recursive
  triggers OFF;
- gives the application no second Agent UPDATE and creates no completion S; and
- sets `updated_at_ms` from the trigger-local exact expression
  `CAST(unixepoch('subsec') * 1000 AS INTEGER)` rather than reusing the O/A/E/F commit sample.

### Asset actor/audit exact

- fires on accepted #53 parent birth;
- finds exactly one ASSET O by the exact five-column asset identity plus creator assertion;
- byte-compares O/A/E action, Actor, org/Agent, id/kind/digest, assertion/audit/trace/time, exact canonical
  request bytes, and E/F executor service id;
- requires E action `ASSET_PUBLISHED` with exactly one Tool-or-Skill arm and exact retained authorization
  evidence; and
- aborts every missing, extra, swapped, wrong-kind, wrong-scope, or nonexact graph.

These triggers attach global closure without changing the accepted #51 ten objects or #53 fourteen objects.
B4 only asserts their already-owned SQL; it cannot install or copy them.

## 11. Completed reopen DAG

The operational verifier graph is acyclic and exact:

```text
raw typeof/value/bigint verifier
-> #54 current identity + authenticated service-namespace verifier
-> immutable grant revision + issuance verifier
-> common R O/A/E/action-partition verifier
-> one asset publication verifier
-> all asset publications scan
-> one configuration/ref/resolver verifier
-> all configuration publications scan
-> common actor-fact reverse-totality scan
-> final global aggregate reopen
```

Asset verification owns no incoming configuration-ref scan and imports no configuration module. Configuration
owns outgoing refs and invokes the lower-level asset verifier. Global reopen may memoize already verified
immutable asset identities internally, but memoization never replaces byte comparison and is not an exported
cache.

Reopen verifies every parent and child raw type/value, bigint/domain, codec canonicality, digest, count,
ordinal, service, Actor, trace, time, grant revision, issuance evidence, O/A/E/F edge, and reverse edge.
Configuration additionally proves dense publication history and B8 transition arithmetic for every accepted
pointer-changing action. Until lifecycle archive/rollback actions are either frozen or structurally absent,
this local reopen cannot claim final current-row totality or global-publication readiness.

All local reopen reads are exactly section 4.4's five fixed, all-scope, zero-DML scans and are reachable only
through an existing-only exact-complete role. The asset reopen port consumes the parent/Tool/Skill streams
and calls `assertStoredAssetPublication`; the configuration reopen port consumes the parent/ref streams,
calls the asset resolver capability for each exact outgoing reference, and then calls
`assertStoredConfigurationPublication`. Only after both complete does aggregate B4 call
`RegistryStoredActorFactAggregateReopenPortV12.assertAllStoredActorFactsExact()` for common reverse-totality.
Shared/R composition alone owns and mints that frozen single-method capability. B4 receives the two completed
purpose reopen ports plus this aggregate-only port; it never receives
`RegistryStoredActorFactIntegrityPortV12`, either single-row fact record/method, or any SQL. Before/after
database file hashes and SQLite total-change counters must prove zero mutation on success and every rejection.

## 12. Closed operational error family and precedence

The internal writer error family uses only the shared-owner type-only import
`RegistryWriterErrorCodeV12` and value import `RegistryWriterErrorV12`; operational modules declare no local
union, error subclass, alias, re-export, or alternate spelling. The operation-reachable codes are exactly:

```text
INVALID_INPUT
UNAUTHENTICATED
FORBIDDEN
NOT_FOUND
INACTIVE_PARENT
REVISION_CONFLICT
ID_COLLISION
IDEMPOTENCY_EXPIRED
CONTENT_DIGEST_COLLISION
RESOLUTION_REJECTED
VERSION_EXHAUSTED
CORRUPT_STORED_STATE
COMMIT_OUTCOME_UNKNOWN
UNAVAILABLE
```

Precedence is:

```text
provenance -> pure canonical input -> handle MAC/binding -> current identity/authorization
-> ordered random-id partition -> parent/prestate/version -> complete content/resolution
-> product DML -> native outcome classification -> fresh-authorized disclosure
```

`INVALID_INPUT` is pre-SQL request/handle rejection. `RESOLUTION_REJECTED` is a canonical request rejected
after retained asset reads and before product DML. `VERSION_EXHAUSTED` is exact zero-product-DML signed-64
exhaustion. `CONTENT_DIGEST_COLLISION` means same content key digest but unequal complete bytes.
`REVISION_CONFLICT` includes B8 CAS loss or a clean-random-id foreign config winner. `ID_COLLISION` is the sole
random platform-id occupation code. Stored impossible bytes/graphs are corruption. Known contention/I/O may
map to `UNAVAILABLE`; raw programming, assertion, unclassified constraint, and driver errors propagate.
`RESPONSE_LOST` is transport-only and absent. No compatibility alias or coarser internal spelling exists.

This annex does not freeze HTTP status codes or public error bodies.

## 13. RED-first dual-driver, fault, race, crash, and owner matrix

Every gate runs against Node `DatabaseSync` and `better-sqlite3`; no driver may be skipped. Test assertions
must be independently authored and may not derive all expected SQL/projection bytes from production constants.

### 13.1 Representation/read RED

- every semantic TEXT/JSON/BLOB/INTEGER column: wrong storage class, malformed UTF-8, BOM, NUL, noncanonical
  JSON, uppercase digest, raw/re-encode drift, driver-owned/mutated buffer, and bigint domain failure;
- default-driver divergence at `9007199254740993`, exact configured bigint success, signed-64 extrema, and
  checked conversion boundaries;
- missing/extra/reordered/duplicate Tool child, Skill file, config ref, count, ordinal, path, digest, and kind;
- mutate or swap every O/A/E/F/grant/issuance/service/time/trace scalar with another individually valid row;
- prove private readers cannot be imported by deployable public modules, no asset read/list export exists,
  and only scoped O result or accepted Admin config projection can disclose; and
- fixed-query plan checks prove only accepted PK/UNIQUE owners are used and no automatic/application index is
  silently added.

### 13.2 Resolver RED

- exact `67,108,864/67,108,865` bytes, `4,096/4,097` files, and `8,192/8,193` per-Skill-root-aware directory
  totals with the first crossing Skill index;
- two Skills with identical internal directory names count their roots/prefixes independently;
- Tool-name collision across built-ins then manifests, Skill-name collision, ordered allowed-tools missing,
  and same names on different Agents as a positive isolation control;
- reference missing/cross-org/cross-Agent/wrong kind/id/prefix/digest, complete asset corruption, and
  deterministic first error across multiple simultaneous defects; and
- zero product DML and exact typed issue record for every rejection.

### 13.3 Writer/fault RED

- identity/service provenance failure before input read, entropy, time, SQL, or DML;
- handle goldens prove complete-byte direct framing; same-digest/different-body, field-boundary shift,
  truncation, concatenation, route/body/Actor/session/scope/id swap reject before SQL;
- authorization revoke/change while waiting for `BEGIN IMMEDIATE`, wrong service capability, inactive Agent,
  stale public row-version precondition, and signed-64 exhaustion;
- asset content hit validates complete prior graph and performs no O/A/E/F DML or commit-time sampling;
- fault after O, A, E, every Tool/Skill child, every config ref, F, B8 internal UPDATE, COMMIT dispatch,
  COMMIT return, and response delivery;
- replay/content hit and every other locked pre-DML semantic exit execute outer rollback before returning;
  injected rollback failure suppresses the semantic result, discards the connection, and never returns it to
  the pool;
- every locked identity/grant/prestate/global-id/content/resolver read, raw-representation check,
  authority-time statement, adapter step, and `SAVEPOINT` dispatch boundary injects a non-semantic failure;
  native-open true requires successful outer rollback before propagating the original error, while
  false/unknown state or rollback failure discards the connection with zero classifier/result leakage;
- statement failure after each successful savepoint proves exact rollback-to -> release -> outer-rollback
  order; savepoint-create failure takes only the outer rollback; every rollback-to/release/outer-rollback
  failure is injected independently and proves poison/discard plus no failed-transaction lookup;
- deferred-FK/known COMMIT rejection proves native transaction-open then outer rollback and fresh-role
  classification; ambiguous COMMIT proves no rollback attempt, permanent discard, and fresh classification;
  contradictory native transaction state is ambiguous rather than inferred from message text;
- raw CONFIG/ASSET A-only, O+A, and O+A+E COMMIT failure; positive #45 consumable assertion-only controls;
- O/asset/A/E cross-scope/global collisions, every unrelated constraint spelling, savepoint residue, immutable
  handle ids, and one `ID_COLLISION` code;
- OR IGNORE/REPLACE/UPSERT/direct UPDATE/DELETE attacks under recursive triggers ON/OFF; and
- every known rollback restores exact bytes, Agent counters/pointer, and total changes.

### 13.4 Race RED

- same-content asset race: one new parent at most, loser returns noncausal content existence only after full
  verification; different content with stubbed same digest is fatal;
- random O/asset/A/E collisions under another org/Agent take precedence over content convergence;
- same Agent/config prestate race with foreign same-C and different-C winners; both are revision conflict only
  when all current-handle ids are clean absent;
- foreign random-id collision and partial random-id corruption override revision loss; selector corruption
  overrides convergence/revision loss; and
- later valid C2/C3 commits before C1's first result read; C1 still returns its exact immutable O/A/C result.

### 13.5 Unknown-COMMIT/process-kill RED

- kill/reconnect before and after every product statement, COMMIT dispatch, durable COMMIT, and reply;
- exact clean absence, exact current completion, complete-valid foreign collision with different bytes/claims,
  and every partial/mixed/impossible random-id state;
- every `EXACT_COMMITTED` reached through classifier/reconnect returns `REPLAYED`, including ambiguous-COMMIT
  recovery; `PUBLISHED` appears only on a trustworthy original COMMIT-success path and never in classifier
  code;
- asset content convergence without causal proof; config foreign winner under clean random ids; exact rollback;
- C1 current, dense valid C2..Cn descendant, gap, swapped later O/A/E/F, wrong row arithmetic, immutable Agent
  drift, and unavailable opener;
- current auth expiry/revocation poison leaves classifier result and SQL trace identical but separately denies
  disclosure/retry; and
- expired exact completion can disclose only after current authorization; expired absence is
  `IDEMPOTENCY_EXPIRED`.

### 13.6 Completed reopen/source owner RED

- asset scan never reads config refs; config/global alone detects corrupted outgoing refs;
- execute all five section 4.4 scans on both drivers with same-name TEMP shadows and attached-database
  shadows; assert exact raw projection/order and merge-detect missing/extra/orphan rows; B4's source has none
  of the five SQL payload hashes or prepared names;
- every strict O/A/E/F subset, assertion-only actor-fact, valid-row swap, wrong grant revision/issuer/subject,
  service/time/action/scope mismatch, and reverse orphan;
- import DAG proves raw -> identity/grant/common -> asset -> config -> aggregate with no cycle;
- same-strength successor owner gate preserves every accepted #54 loader/inode/realpath/programmatic/CJS/
  native/environment/TCB negative and replaces the predecessor importer map only after its own Boss-confirmed
  postimage;
- literal statement inventory/hash, bind/projection order, prepared-name, module export, and source-owner
  checks require `main.` on every persistent table and anonymous positional `?`, execute all 28 payloads on
  both drivers, and reject copy/alias/alternate-loader/historical Registry bytes; and
- exact export graph permits only the two section 2.2 module paths and their named factory outputs; shared
  results/outcomes/prepare-result/stored-fact types are type-only imports with no alias/re-export, Web receives
  writer only, configuration receives asset resolver only, and B4 receives only the two purpose reopen ports
  plus the aggregate-only shared reopen port—never the full stored-fact port or single-row methods; and
- file digest plus `total_changes()` before/after every successful/rejected reopen proves zero DML.

## 14. Dependency and confirmation order

```text
1  Boss reviews/confirms the conditionally pinned shared-interface draft candidate
2  realize every R/O/A/E/grant/B7 physical entry and replace HOLD-OP-01 after independent digest reproduction
3  Boss closes HOLD-OP-02 by selecting one cross-guard owner path
4  derive the three literal trigger bodies; extract/hash every SQL fence and API/source-owner byte
5  replace HOLD-OP-04 with the one Boss-confirmed canonical deployable-root inventory/hash
6  run independent P0-P3 review until all severities are zero
7  publish exact postimage SHA plus all load-bearing hashes and commands
8  obtain separate Boss exact-byte confirmation
9  rehash again before RED and before the first implementation edit
10 implement only the confirmed postimage through real RED -> GREEN
```

No production/test/package/live-doc edit is authorized by this draft. The #51/#53 accepted local
implementations remain unchanged. A local operational green result would still have zero global manifest,
initializer, opener, OIDC, HTTP/UI, CLI, product, Stage 04, O12, or Fable credit.

## 15. Self-adversarial review

The draft was attacked against the most likely failures:

1. **Pretending imported R bytes are known.** Closed by `HOLD-OP-01`: O/A/E/grant/B7 SQL and literal export
   names are not invented; locally derivable #51/#53 SQL is isolated and literal.
2. **CAST laundering storage corruption.** Every semantic value is paired with raw `typeof` before decoding
   or bigint validation.
3. **Mutable-current result.** Configuration result and recovery use O/A/exact C; current C is limited to the
   fresh-authorized Admin bootstrap projection.
4. **Digest/content shortcut.** Asset hit reconstructs full children, codec bytes, O/A/E/F, grant, service,
   and reverse edges; digest equality alone never succeeds.
5. **Foreign collision leakage.** Global id classification returns one non-disclosing `ID_COLLISION`
   regardless of foreign bytes/claims and precedes content/version selectors.
6. **Unknown-COMMIT coupled to current auth.** Classifier is auth-free and returns no payload; disclosure and
   retry are later gates.
7. **B8 double update or false S.** Parent F is last, the external AFTER trigger owns the only Agent CAS, and
   neither application UPDATE nor S exists.
8. **Asset/config reopen cycle.** Assets own no incoming refs; configuration/global owns outgoing ref checks.
9. **53-bit drift.** All authority integers are driver-bigint reads/binds with exact sentinel and conversion
   gates.
10. **Public asset reader smuggled through writer needs.** Integrity/global queries remain private; only an
    operation-scoped result may leave the closure after fresh authorization.
11. **Cross-guard co-ownership.** All three names have one R/Operations owner; B4 only catalogs them; the still-
    unselected path and SQL are explicit HOLDs.
12. **Two time authorities collapsed.** The O/A/E/F fact sample stays shared, while B8 uses the separately
    selected trigger-local database expression; tests must prove neither is silently substituted for the
    other.
13. **TEMP/attached authority shadow or driver-specific bind syntax.** Every persistent table reference is
    `main.`-qualified and every bind is anonymous positional `?`; all 28 payloads executed on both drivers
    with same-name TEMP poison tables.
14. **Failed transaction returned to the pool or queried.** Section 8.3 permits reuse only from
    `OUTSIDE_REUSABLE`, requires rollback-to/release/outer-rollback before a fresh-role classifier, and
    permanently discards every cleanup failure or ambiguous COMMIT connection.
15. **Historical rows disguised as a current handle.** Historical content/config/reopen calls the distinct
    non-disclosing stored-fact port; only a cryptographically accepted current handle can produce
    `RegistryVerifiedWriteHandleComparisonV12`.
16. **Reopen omitted or co-owned an orphan scan.** Five purpose-owned all-scope statements cover every local
    parent/child/ref table in fixed order; B4 receives two completed purpose ports plus the aggregate-only
    shared port, never the full stored-fact port, and owns none of their SQL.
17. **Recovered commit mislabeled as first publication.** Every classifier/reconnect `EXACT_COMMITTED` maps
    to `REPLAYED`; only the original trustworthy COMMIT-success path can emit `PUBLISHED`.
18. **Pre-savepoint failure strands an outer transaction.** Every locked non-semantic failure and uncertain
    `SAVEPOINT` dispatch has an explicit native-state branch, outer rollback proof, raw-error rule, and
    discard path; none may return a connection or invoke a classifier from an uncertain state.

Current disposition:

- **P0: 0** known contradiction inside the byte-closed local #51/#53 operational portion after the independent
  review fixes; all current conditional draft pins match, while the four section-2.4 closures remain open.
- **P1: 0** known authority/recovery defect in the proposed protocols after the eighteen attacks; same-reviewer
  re-review remains required.
- **P2: 4 explicit HOLDs**, all enumerated in section 2.4; they prevent an
  implementation-authorizing exact postimage.
- **P3: 0** known editorial defect before independent review; mechanical fence/hash and reference checks
  remain required after the conditional imports and trigger bodies are filled.

**Draft verdict:** `CONDITIONAL OPERATIONAL ANNEX READY FOR SHARED-INTERFACE/CROSS-GUARD COMPLETION AND
INDEPENDENT REVIEW / NOT EXACT-POSTIMAGE READY / DO NOT IMPLEMENT`.
